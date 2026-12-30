"""按视觉模型给出的 bbox 从 PDF 页面裁出图片（抽不到嵌入图时的兜底）。

用法：python pdf_clip.py <pdf绝对路径> <输出png绝对路径> <页码(1-based)> <x0> <y0> <x1> <y1> [zoom]
bbox 坐标是 PDF 页面坐标系（左上角原点，单位 pt），与 page.get_text("dict") 的 bbox 一致。
stdout 打印一行 JSON：{"path":..., "width":..., "height":...}
"""
import json
import os
import sys

try:
    import pymupdf as fitz
except ImportError:
    import fitz


def main():
    pdf_path, out_path = sys.argv[1], sys.argv[2]
    pno = int(sys.argv[3])
    x0, y0, x1, y1 = [float(v) for v in sys.argv[4:8]]
    zoom = float(sys.argv[8]) if len(sys.argv) > 8 else 2.0
    if x1 <= x0 or y1 <= y0:
        raise ValueError("bbox 宽高必须为正")
    doc = fitz.open(pdf_path)
    if pno < 1 or pno > len(doc):
        raise ValueError("页码越界")
    page = doc[pno - 1]
    rect = fitz.Rect(max(0, x0), max(0, y0), min(page.rect.width, x1), min(page.rect.height, y1))
    if rect.width < 10 or rect.height < 10:
        raise ValueError("bbox 裁出区域过小")
    pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), clip=rect, alpha=False)
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    pix.save(out_path)
    print(json.dumps({"path": out_path, "width": pix.width, "height": pix.height}, ensure_ascii=False))


if __name__ == "__main__":
    main()
