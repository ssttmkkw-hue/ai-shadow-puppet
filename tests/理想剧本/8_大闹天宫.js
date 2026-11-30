/* 理想剧本：考"神怪"——猴王（猴脸、金箍棒、猴的身段）、天将、腾云 */
IDEAL.push({
  title: '大闹天宫', sub: '战天将', scene: '天宫',
  cast: {
    wukong: { role: '猴', name: '孙悟空', prop: '金箍棒' },
    ling: { role: '武生', name: '巨灵神', prop: '刀', robe: { top: '#2f5f7a', bottom: '#2f5f7a' } },
    t1: { role: '龙套', name: '天兵' }, t2: { role: '龙套', name: '天兵' },
  },
  script: [
    { who: 'wukong', do: '上场', to: '中', from: '左' },
    { who: 'wukong', do: '抓耳挠腮' },
    { who: 'wukong', do: '望', to: '右' },
    { who: 'wukong', do: '说', text: '嫌俺老孙官小，俺偏要坐一坐这天宫！', mood: '怒' },
    [{ who: ['t1', 't2'], do: '站班' }, { who: 'ling', do: '上场', to: '右中', from: '右', delay: .5 }],
    { who: 'ling', do: '说', text: '泼猴休走，吃我一刀！', mood: '怒' },
    { who: 'ling', do: '对打', to: 'wukong', n: 3 },
    { who: 'wukong', do: '翻' },
    { who: 'wukong', do: '耍棍' },
    { who: 'ling', do: '扑空', to: 'wukong' },
    { who: 'wukong', do: '打', to: 'ling' },
    { who: 'ling', do: '倒地' },
    { who: 'wukong', do: '笑' },
    { who: 'wukong', do: '亮相', name: '齐天' },
    { who: 'wukong', do: '腾云' },
  ],
});
