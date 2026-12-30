"""PDF 素材抽取：原始嵌入图 + 清洗后的正文（含图引用标记）+ 页面参考图。

用法：python pdf_extract.py <pdf绝对路径> <输出目录>
输出：
  pages/pNNN.png              页面渲染图（整体布局参考）
  extracted/pNNN_iNN.<ext>    每页原始嵌入图（二维码 / APP 截图 / 单据 / 流程图原件）
  text.json                   [{page, text, images:[{path, ref, caption, bbox, width, height}],
                                page_image, needs_vision_clip, page_size}]
stdout 打印一行 JSON 摘要。

正文 text 在每张图原本所在位置插入 [[IMG:pNNN_iNN]] 引用标记，保住图文结构，
让下游文本模型知道「这里有一张图、是哪张、旁边讲了什么」，不会把图的位置弄丢。
"""
import hashlib
import json
import os
import re
import sys

try:
    import pymupdf as fitz
except ImportError:
    import fitz

DATE_RE = re.compile(r"^\d{4}[/-]\d{1,2}[/-]\d{1,2}(\s+\d{1,2}:\d{2})?$")
PAGE_RE = re.compile(r"^\d{1,3}\s*/\s*\d{1,3}$")
URL_RE = re.compile(r"https?://|mp\.weixin\.qq\.com", re.I)
NOISE_RE = re.compile(r"^[\s\-—_·•=*|]+$")


def clean_lines(lines):
    """折叠连续重复行 + 去空行 + 归一化空白。用于清除 PDF 重叠文字产生的乱码。"""
    out = []
    prev = None
    repeat = 0
    for raw in lines:
        s = re.sub(r"\s+", " ", str(raw)).strip()
        if not s or NOISE_RE.match(s):
            continue
        if s == prev:
            repeat += 1
            if repeat >= 2:
                continue
        else:
            prev = s
            repeat = 1
        out.append(s)
    return out


def is_header_footer(line, page_count, doc_freq):
    """跨页固定出现的页眉/页脚、日期、页码、URL 一律剔除。"""
    if DATE_RE.match(line) or PAGE_RE.match(line) or URL_RE.search(line):
        return True
    if doc_freq.get(line, 0) >= 2 and doc_freq[line] >= max(2, page_count * 0.5):
        return True
    return False


def block_text(block):
    """把一个 PyMuPDF text block 拼成一行文本。"""
    lines = []
    for ln in block.get("lines", []):
        s = "".join(sp.get("text", "") for sp in ln.get("spans", []))
        if s.strip():
            lines.append(s.strip())
    return " ".join(lines)


def make_text_with_image_refs(cleaned_lines, image_anchors, text_blocks):
    """按页面 y 坐标把正文行与图片引用标记交错排布，保住图文结构。"""
    # 清洗后的正文行按出现顺序与 text_blocks 的文本片段对齐，拿到 y 坐标
    queue = list(cleaned_lines)
    positioned = []
    for b in text_blocks:
        y0 = float(b.get("bbox", [0, 0, 0, 0])[1])
        for piece in re.split(r"(?<=[。！？；])\s*", block_text(b)):
            piece = piece.strip()
            if not piece:
                continue
            # 在清洗行里找匹配（允许块把多行并成一行，按前缀匹配）
            idx = None
            for k, cand in enumerate(queue):
                if cand == piece or cand.startswith(piece[:12]) or piece.startswith(cand[:12]):
                    idx = k
                    break
            if idx is not None:
                val = queue.pop(idx)
                positioned.append((y0, val))
    # 未匹配上的清洗行按页面顺序补在末尾
    if queue:
        bottom = max((y for y, _ in positioned), default=0) + 1
        for extra in queue:
            positioned.append((bottom, extra))
            bottom += 0.01

    merged = [(y, ("text", val)) for y, val in positioned]
    for anchor in image_anchors:
        y = float(anchor["bbox"][1]) if anchor.get("bbox") else 1e6
        merged.append((y, ("img", anchor["ref"])))
    merged.sort(key=lambda x: x[0])

    out = []
    for _y, (kind, val) in merged:
        if kind == "img":
            if out and out[-1] != "":
                out.append("")
            out.append(val)
            out.append("")
        else:
            out.append(val)
    return "\n".join(out).strip()


def nearby_caption(image_bbox, text_blocks, max_chars=160):
    """取图片 bbox 上下邻近的文字作为该图的说明（caption），供下游文本模型理解这图是干嘛的。"""
    if not image_bbox:
        return ""
    ix0, iy0, ix1, iy1 = image_bbox
    band = max(60.0, (iy1 - iy0) * 0.5)
    near = []
    for b in text_blocks:
        bx0, by0, bx1, by1 = b.get("bbox", [0, 0, 0, 0])
        if by1 < iy0 - band or by0 > iy1 + band:
            continue
        if bx1 < ix0 - 40 or bx0 > ix1 + 40:
            continue
        t = block_text(b)
        if t and not NOISE_RE.match(t):
            near.append((abs((by0 + by1) / 2 - (iy0 + iy1) / 2), t))
    near.sort(key=lambda x: x[0])
    return " ".join(t for _d, t in near)[:max_chars].strip()


def main():
    pdf_path = sys.argv[1]
    out_dir = sys.argv[2]
    pages_dir = os.path.join(out_dir, "pages")
    ext_dir = os.path.join(out_dir, "extracted")
    os.makedirs(pages_dir, exist_ok=True)
    os.makedirs(ext_dir, exist_ok=True)

    doc = fitz.open(pdf_path)
    page_count = len(doc)
    raw_pages = []
    text_blocks_by_page = []
    for i, page in enumerate(doc):
        pix = page.get_pixmap(matrix=fitz.Matrix(1.6, 1.6), alpha=False)
        pix.save(os.path.join(pages_dir, "p%03d.png" % (i + 1)))
        raw_pages.append(clean_lines(page.get_text("text").splitlines()))
        blocks = [b for b in page.get_text("dict").get("blocks", []) if b.get("type") == 0]
        text_blocks_by_page.append(blocks)

    doc_freq = {}
    for lines in raw_pages:
        for line in set(lines):
            doc_freq[line] = doc_freq.get(line, 0) + 1

    seen_hashes = {}
    result = []
    extracted_count = 0
    for i, page in enumerate(doc):
        pno = i + 1
        cleaned = [ln for ln in raw_pages[i] if not is_header_footer(ln, page_count, doc_freq)]
        found = []
        for im in page.get_images(full=True):
            xref = im[0]
            try:
                info = doc.extract_image(xref)
            except Exception:
                continue
            w, h = int(info.get("width", 0)), int(info.get("height", 0))
            blob = info.get("image") or b""
            # 过滤装饰性小图标 / 空图
            if w < 80 or h < 80 or len(blob) < 2048:
                continue
            digest = hashlib.sha256(blob).hexdigest()
            if digest in seen_hashes:
                # 跨页去重复用旧文件：引用标记必须指向真实存在的文件名，不能按当前页重编。
                img_rel = seen_hashes[digest]
                ref = "[[IMG:%s]]" % os.path.splitext(os.path.basename(img_rel))[0]
                dedup_reused = True
            else:
                ext = info.get("ext", "png").lower()
                if ext not in ("png", "jpg", "jpeg", "webp", "gif", "bmp"):
                    ext = "png"
                img_rel = "extracted/p%03d_i%02d.%s" % (pno, len(found) + 1, ext)
                with open(os.path.join(out_dir, img_rel), "wb") as f:
                    f.write(blob)
                seen_hashes[digest] = img_rel
                ref = "[[IMG:%s]]" % os.path.splitext(os.path.basename(img_rel))[0]
                dedup_reused = False
                extracted_count += 1
            rects = page.get_image_rects(xref) or []
            bbox = [round(rects[0].x0, 1), round(rects[0].y0, 1),
                    round(rects[0].x1, 1), round(rects[0].y1, 1)] if rects else None
            found.append({
                "path": img_rel, "ref": ref, "width": w, "height": h,
                "bbox": bbox, "xref": xref, "deduplicated": dedup_reused,
                "caption": nearby_caption(bbox, text_blocks_by_page[i]),
            })

        text_with_refs = make_text_with_image_refs(cleaned, found, text_blocks_by_page[i])

        # 没有嵌入图、但有大面积非文字区域（可能是「画在页面上的图」而非嵌入对象），
        # 交给视觉模型定位 bbox 后用 pdf_clip.py 裁出。
        page_rect = page.rect
        page_area = max(1.0, page_rect.width * page_rect.height)
        text_area = 0.0
        for b in text_blocks_by_page[i]:
            x0, y0, x1, y1 = b.get("bbox", [0, 0, 0, 0])
            text_area += max(0.0, x1 - x0) * max(0.0, y1 - y0)
        needs_vision_clip = (len(found) == 0 and text_area / page_area < 0.22 and len(cleaned) < 120)

        result.append({
            "page": pno,
            "text": text_with_refs,
            "plain_text": "\n".join(cleaned),
            "images": found,
            "page_image": "pages/p%03d.png" % pno,
            "needs_vision_clip": needs_vision_clip,
            "page_size": [round(page_rect.width, 1), round(page_rect.height, 1)],
        })

    with open(os.path.join(out_dir, "text.json"), "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print(json.dumps({
        "pages": page_count,
        "extracted_images": extracted_count,
        "total_text_chars": sum(len(p["text"]) for p in result),
        "vision_clip_pages": [p["page"] for p in result if p["needs_vision_clip"]],
        "text_json": "text.json",
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
