IDEAL.push({
  title: '三岔口', sub: '摸黑', scene: '店房',
  cast: {
    // 行头颜色是在验证之后补的（一白一黑，黑暗里分得清）；动作部分一字未改
    ren: { role: '武生', name: '任堂惠', prop: '刀', robe: { top: '#ece6d6', bottom: '#ece6d6', trim: '#2a5392' }, hat: '#ece6d6' },
    liu: { role: '丑', name: '刘利华', prop: '刀', robe: { top: '#2a2420', bottom: '#2a2420', trim: '#c8281f' } },
    jiao: { role: '净', name: '焦赞', prop: '灯' },
  },
  script: [
    [{ do: '旁白', text: '三岔口小店，夜半三更，伸手不见五指。' }, { do: '灯光', state: '暗' }],
    { who: 'ren', do: '上场', to: '右中' },
    [{ who: 'liu', do: '上场', to: '左', from: '左' }, { who: 'ren', do: '摸黑', sec: 2 }],
    [{ who: 'liu', do: '摸黑', sec: 2 }, { who: 'ren', do: '摸黑', sec: 2 }],
    { who: 'liu', do: '撞', to: 'ren' },
    [{ who: 'ren', do: '惊' }, { who: 'liu', do: '惊' }],
    { who: 'liu', do: '对打', to: 'ren', n: 3 },
    { who: 'ren', do: '翻' },
    { who: 'liu', do: '扑空', to: 'ren' },
    { who: 'ren', do: '对打', to: 'liu', n: 2 },
    [{ who: 'jiao', do: '上场', to: '中', from: '右' }, { do: '灯光', state: '亮', delay: 1 }],
    [{ who: 'ren', do: '收势' }, { who: 'liu', do: '收势' }],
    { who: 'jiao', do: '说', text: '自家兄弟，休要动手！', mood: '急' },
    [{ who: 'ren', do: '作揖', to: 'liu' }, { who: 'liu', do: '作揖', to: 'ren' }],
    { who: 'liu', do: '笑' },
  ],
});
