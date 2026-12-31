// 资产页「服装」区块（挂在实体页签内）与「声音」独立页签（统一资产大类，从 30-block-assets.js 拆出，保持业务文件 ≤300 行）。
function assetOutfitCard(ctx, e, o, key) {
  var jump = ctx.jump, forms = ctx.forms, onLightbox = ctx.props.onLightbox
  var anchors = Array.isArray(o.anchors) && o.anchors.length ? o.anchors
    : [o.makeup, o.hair, o.top, o.main, o.shoes, o.accessories].filter(Boolean).map(function (v) { return String(v) })
  var views = Array.isArray(o.views) && o.views.length ? o.views : ['正面', '侧面', '背面', '3/4']
  return h('div', { className: 'nm-card', key: key },
    h('div', { className: 'nm-row' },
      OptionChip({ label: e.canonical_name, onJump: function () { jump('实体', e.entity_id) } }),
      Badge({ tone: anchors.length >= 3 ? 'ok' : 'warn' }, anchors.length ? '锚点 ' + anchors.length + '/5' : '待补锚点'),
      h('div', { className: 'nm-spacer' }),
      Btn({ sm: true, onClick: function () { forms.editOutfit(e, o) } }, '✎ 编辑此套')),
    h('div', { style: { margin: '6px 0', fontSize: 13, fontWeight: 700 } }, o.label || '整套造型'),
    o.setting_image_path ? Thumb({ path: o.setting_image_path, title: (o.label || '') + ' 四角度 turnaround', onLightbox: onLightbox })
      : h('div', { className: 'nm-sub' }, '整套四角度 turnaround：待补（在「编辑此套」里从衍生图选择或由 L2 补图生成）'),
    h('div', { className: 'nm-row', style: { marginTop: 6 } },
      h('span', { className: 'nm-sub' }, '角度：'),
      views.map(function (v, i) { return Badge({ key: i, tone: 'accent' }, String(v)) })),
    h('div', { className: 'nm-field', style: { marginTop: 6 } },
      h('div', { className: 'nm-field-k' }, '整套外观锚点（3–5 条）'),
      h('div', { className: 'nm-field-v' }, anchors.length ? anchors.map(function (a, i) { return (i + 1) + '. ' + a }).join('\n') : '待补充')),
    h('div', { className: 'nm-sub', style: { marginTop: 6 } }, '换装不变项：' + (o.invariant || '脸型/五官/体型/发型锚点不变')))
}

function assetSoundBlock(ctx) {
  var props = ctx.props, opts = ctx.opts, audioRef = ctx.audioRef
  var voices = ctx.voices, entityFilter = ctx.entityFilter, voiceLabel = ctx.voiceLabel
  var filterBar = ctx.filterBar, forms = ctx.forms
  return h('div', null,
    h('div', { className: 'nm-card', style: { marginBottom: 10 } },
      h('div', { className: 'nm-row' },
        h('span', { className: 'nm-title', style: { fontSize: 14 } }, '声音'),
        h('span', { className: 'nm-sub' }, '统一资产大类，内部分「人物/动物音色」与「背景音/特效音」两类')),
      h('div', { className: 'nm-sub', style: { marginTop: 6 } },
        '说话/发声的角色音色绑到实体，环境音、动作音效与 BGM 不绑角色、走声景参考。')),
    h('div', { className: 'nm-title', style: { fontSize: 13, marginBottom: 6 } }, '① 人物/动物音色'),
    filterBar('按实体筛选音色'),
    (props.voices && props.voices.errors && props.voices.errors.length)
      ? h('div', { className: 'nm-card', style: { marginBottom: 8 } }, Badge({ tone: 'warn' }, '音色失败'),
        props.voices.errors.map(function (er, i) { return h('div', { key: i, className: 'nm-sub' }, ((opts.entityName || {})[er.entity_id] || er.entity_id) + '：' + er.error) }))
      : null,
    h('div', { className: 'nm-list', style: { marginBottom: 12 } }, voices.filter(function (v) { return !entityFilter || v.entity_id === entityFilter }).length
      ? voices.filter(function (v) { return !entityFilter || v.entity_id === entityFilter }).map(function (v) {
        return h('div', { className: 'nm-card' },
          h('div', { className: 'nm-row' },
            Badge({ tone: 'ok' }, voiceLabel(v.voice)),
            h('span', { style: { fontWeight: 600 } }, v.name || ''),
            h('div', { className: 'nm-spacer' }),
            v.duration_sec ? h('span', { className: 'nm-sub' }, fmtTime(v.duration_sec)) : null,
            Btn({ sm: true, onClick: function () { forms.editVoice(v) } }, '✎ 改音色')),
          h('div', { className: 'nm-row', style: { marginTop: 6 } },
            v.sample_path ? h('audio', { controls: true, src: mediaUrl(v.sample_path), style: { height: 30, maxWidth: 320 } }) : null,
            h('span', { className: 'nm-sub' }, v.text || '')))
      }) : EmptyState({ children: '尚无音色绑定' })),
    h('div', { className: 'nm-title', style: { fontSize: 13, marginBottom: 6 } }, '② 背景音/特效音'),
    h('div', { className: 'nm-card' },
      h('div', { className: 'nm-row' },
        h('span', { className: 'nm-title', style: { fontSize: 14 } }, '背景音效参考'),
        Badge({ tone: audioRef.source === 'provided' ? 'ok' : 'accent' },
          audioRef.source === 'provided' ? '按参考生成' : '按分镜描述生成'),
        h('div', { className: 'nm-spacer' }),
        Btn({ sm: true, primary: true, onClick: forms.editBackgroundAudio }, '✎ 设置参考')),
      h('div', { className: 'nm-sub', style: { marginTop: 8, lineHeight: 1.7 } },
        '材料/用户给了背景音效、环境音、特效音或 BGM 参考时优先参考；没给则在 L5 生成阶段按分镜画面与音效描述自动铺环境音与低音量配乐，对白始终最清楚。'),
      audioRef.source === 'provided' ? h('div', { className: 'nm-kv', style: { marginTop: 8 } },
        audioRef.description ? h('div', { className: 'nm-field' },
          h('div', { className: 'nm-field-k' }, '环境音参考'),
          h('div', { className: 'nm-field-v' }, audioRef.description)) : null,
        audioRef.bgm ? h('div', { className: 'nm-field' },
          h('div', { className: 'nm-field-k' }, '配乐风格参考'),
          h('div', { className: 'nm-field-v' }, audioRef.bgm)) : null,
        audioRef.path ? h('div', { className: 'nm-field' },
          h('div', { className: 'nm-field-k' }, '参考音频'),
          h('audio', { controls: true, src: mediaUrl(audioRef.path), style: { height: 30, maxWidth: 320 } })) : null) : null))
}
