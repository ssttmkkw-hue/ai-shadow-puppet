/* 理想剧本：按戏的需要写，不迁就现有程式库。tools/lint.js 会列出还缺什么。 */
IDEAL.push({
  title: '空城计', sub: '城楼', scene: '城楼',
  cast: {
    kongming: { role: '老生', name: '诸葛亮', head: '八卦巾', prop: '羽扇', beard: { kind: 'san', color: '#1d1512' } },
    tong: { role: '童子', name: '琴童' },
    sima: { role: '净', name: '司马懿', prop: '马鞭', face: { skin: '#f2eee4' } },
    b1: { role: '龙套', name: '魏兵' }, b2: { role: '龙套', name: '魏兵' }, b3: { role: '龙套', name: '魏兵' },
  },
  script: [
    [{ do: '旁白', text: '马谡失了街亭，司马懿大兵直逼西城，城中只剩老弱残兵。' }, { who: 'kongming', do: '上场', to: '城楼', delay: 1 }],
    { who: 'tong', do: '上场', to: '城楼左' },
    { who: 'kongming', do: '唱', text: '我正在城楼观山景，耳听得城外乱纷纷。' },
    { who: 'kongming', do: '坐', at: '琴台' },
    { who: 'kongming', do: '抚琴', sec: 3 },
    [{ who: 'sima', do: '骑马', to: '右中', from: '右' }, { who: ['b1', 'b2', 'b3'], do: '上场', to: '右', delay: .6 }],
    { who: 'sima', do: '勒马' },
    { who: 'sima', do: '望', to: 'kongming' },
    { who: 'sima', do: '说', text: '诸葛亮一生谨慎，从不弄险。城门大开，莫非有诈？' },
    { who: 'kongming', do: '抚琴', sec: 2 },
    { who: 'sima', do: '捋髯' },
    { who: 'sima', do: '说', text: '后队改作前队，退兵四十里！', mood: '急' },
    [{ who: 'sima', do: '下场', to: '右' }, { who: ['b1', 'b2', 'b3'], do: '下场', to: '右', delay: .3 }],
    { who: 'kongming', do: '起身' },
    { who: 'kongming', do: '擦汗' },
    { who: 'kongming', do: '笑' },
    { do: '旁白', text: '一座空城，退了十五万大军。' },
  ],
});
