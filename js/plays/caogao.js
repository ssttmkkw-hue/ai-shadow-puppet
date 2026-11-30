/* 程式草稿验收：模型（tools/draft.js）按参数约定写的关键帧，原样渲染出来，人工看截图决定收不收进程式库。 */
if (typeof DRAFTS !== 'undefined' && DRAFTS.length) {
  for (const d of DRAFTS) DO['草稿·' + d.name] = draftProgram(d);
  const WHO = { 卧鱼: 'dan', 醉步: 'dan', 抖袖: 'dan', 拔剑: 'wu', 踢腿: 'wu', 云手: 'wu', 抱拳: 'wu', 叉腰: 'wu' };
  PLAYS.caogao = { title: '程式草稿', sub: '模型写的', build() {
    const S = [[{ who: 'sheng', do: '上场', to: '左中' }, { who: 'dan', do: '上场', to: '右中', delay: .3 }, { who: 'wu', do: '上场', to: '中', delay: .6 }]];
    for (const d of DRAFTS) S.push([{ do: '旁白', text: `草稿·${d.name}：${d.doc || ''}` }, { who: WHO[d.name] || 'sheng', do: '草稿·' + d.name, delay: .3 }]);
    return compilePlay({ title: '程式草稿', sub: '模型写的', scene: '厅堂',
      cast: { sheng: { role: '生', name: '生' }, dan: { role: '旦', name: '旦' }, wu: { role: '武生', name: '武生', prop: '剑' } }, script: S });
  } };
}
