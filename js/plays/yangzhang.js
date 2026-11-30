/* 程式样张：四个行当的全能演员轮流把程式库里的每个动作演一遍。
   用途：验收程式库（每加一个程式，就在这里加一步，出联系表看效果）。 */
PLAYS.yangzhang = { title: '程式样张', sub: '四行当', build() {
  const S = [];
  const show = (who, d, extra = {}) => S.push({ who, do: d, ...extra }, { do: '旁白', text: '' });
  S.push([{ who: 'sheng', do: '上场', to: '左' }, { who: 'dan', do: '上场', to: '左中', delay: .4 },
          { who: 'lao', do: '上场', to: '右中', delay: .2 }, { who: 'jing', do: '上场', to: '右', delay: .6 }]);
  S.push({ do: '旁白', text: '生、旦、老生、净——同一副骨架，换头茬、换行头。' });
  S.push([{ who: 'sheng', do: '亮相', name: '生' }, { who: 'dan', do: '亮相', name: '旦', delay: .3 }, { who: 'lao', do: '亮相', delay: .6 }, { who: 'jing', do: '亮相', delay: .9 }]);
  S.push([{ who: 'sheng', do: '说', text: '小生这厢有礼了。', to: 'dan' }]);
  S.push([{ who: 'sheng', do: '作揖', to: 'dan' }, { who: 'dan', do: '作揖', to: 'sheng' }]);
  S.push([{ who: 'lao', do: '说', text: '老夫有一事不明。', to: 'jing' }, { who: 'jing', do: '点头', delay: 1 }]);
  S.push([{ who: 'lao', do: '指', to: 'jing' }, { who: 'jing', do: '怒' }]);
  S.push([{ who: 'jing', do: '笑' }, { who: 'lao', do: '摇头' }]);
  S.push([{ who: 'dan', do: '哭' }, { who: 'sheng', do: '惊' }]);
  S.push([{ who: 'dan', do: '害羞' }, { who: 'sheng', do: '挥手', to: 'dan' }]);
  S.push([{ who: 'jing', do: '拂袖' }, { who: 'lao', do: '跪', to: 'jing' }]);
  S.push({ who: 'jing', do: '扶', to: 'lao' });
  S.push({ who: 'dan', do: '走', to: '中' });
  S.push({ who: 'sheng', do: '坐', at: '左椅' });
  S.push({ who: 'sheng', do: '唱', text: '春风得意马蹄疾。', mood: '喜' });
  S.push({ who: 'sheng', do: '起身' });
  S.push({ who: 'dan', do: '走', to: '左' });
  S.push({ who: 'jing', do: '打', to: 'lao' });
  S.push({ who: 'lao', do: '倒地' });
  S.push({ who: 'dan', do: '惊' });
  S.push({ who: 'lao', do: '起身' });
  S.push([{ who: 'sheng', do: '下场' }, { who: 'dan', do: '下场', to: '左' }, { who: 'lao', do: '下场' }, { who: 'jing', do: '下场' }]);
  return compilePlay({ title: '程式样张', sub: '四行当', scene: 'hall',
    cast: { sheng: { role: '生', name: '生' }, dan: { role: '旦', name: '旦' }, lao: { role: '老生', name: '老生' }, jing: { role: '净', name: '净' } },
    script: S.filter(s => !(s.do === '旁白' && !s.text)) });
} };
