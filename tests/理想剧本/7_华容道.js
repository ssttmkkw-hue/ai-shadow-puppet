/* 理想剧本：考"野外"——山路、上马下马、亮刀拦路 */
IDEAL.push({
  title: '华容道', sub: '释曹', scene: '山道',
  cast: {
    cao: { role: '净', name: '曹操', prop: '马鞭', face: { skin: '#f2eee4' } },
    guan: { role: '红生', name: '关羽', prop: '青龙偃月刀' },
    zc: { role: '武生', name: '周仓' },
    b1: { role: '龙套', name: '曹兵' }, b2: { role: '龙套', name: '曹兵' },
  },
  script: [
    [{ do: '锣鼓', kind: '急急风' }, { who: 'cao', do: '骑马', to: '右中', from: '右' }, { who: ['b1', 'b2'], do: '上场', to: '右', delay: .5 }],
    { who: 'cao', do: '勒马' },
    { who: 'cao', do: '笑' },
    { who: 'cao', do: '说', text: '都道诸葛亮足智多谋，此处若伏一军，我等休矣！' },
    [{ do: '锣鼓', kind: '四击头' }, { who: 'guan', do: '上场', to: '左中', from: '左' }, { who: 'zc', do: '上场', to: '左', from: '左', delay: .4 }],
    { who: 'guan', do: '亮相', name: '拦路' },
    { who: 'cao', do: '下马' },
    { who: 'cao', do: '跪', to: 'guan' },
    { who: 'cao', do: '说', text: '将军别来无恙？昔日过五关斩六将，曹某不曾相拦。', mood: '悲' },
    { who: 'guan', do: '捋髯' },
    { who: 'guan', do: '摇头' },
    { who: 'guan', do: '拂袖', turn: true },
    { who: 'cao', do: '起身' },
    { who: 'cao', do: '上马' },
    [{ who: 'cao', do: '下场', to: '右' }, { who: ['b1', 'b2'], do: '下场', to: '右', delay: .3 }],
    { who: 'zc', do: '摊手' },
    { who: 'guan', do: '说', text: '罢了！此番违了军令，愿回营领罪。' },
  ],
});
