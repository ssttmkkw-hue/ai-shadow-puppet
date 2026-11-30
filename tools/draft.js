// 让模型按参数约定写"程式草稿"（关键帧序列），存到 tests/程式草稿/，并打包成 bundle.js 供 caogao 剧目渲染验收。
// 用法: NODE_USE_ENV_PROXY=1 node tools/draft.js 程式名,程式名,... [并发=4]
// 说明：这是开发阶段的实验——检验"模型直接写关节参数"的质量；运行时模型仍然只写剧本。
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const API = process.env.GEN_API || 'https://aliyun-quota-iwfqnbmisd.cn-hangzhou.fcapp.run/v1/chat/completions';
const MODEL = process.env.GEN_MODEL || 'qwen3.8-max-0902';
const OUT = path.join(ROOT, 'tests', '程式草稿');
fs.mkdirSync(OUT, { recursive: true });
const ctx = vm.createContext({ console });
for (const f of ['js/util.js', 'js/chengshi_draft.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
const PARAMS = vm.runInContext('DRAFT_PARAMS', ctx);

const SYSTEM = `你是戏曲身段设计师，也懂动画关键帧。我们有一副侧面的皮影关节木偶（面朝右，近侧=靠观众的那一侧肢体，远侧=另一侧），
用下面这些参数控制姿势（数值是"相对站立"的角度或距离，0 都是自然站立）：
${Object.entries(PARAMS).map(([k, [a, b, d]]) => `- ${k}：${d}，范围 ${a}~${b}`).join('\n')}

请为指定的戏曲程式写关键帧草稿。只输出一个 JSON 对象，不要解释、不要代码块：
{ "name": 程式名, "doc": 一句话说明, "need": "stand" 或 "on"(坐着跪着也能做),
  "steps": [ { "d": 本段时长秒(0.1~2.5), "pose": { 参数: 目标值 }, "ease": "io"|"out"|"in"|"lin"|"snap", "dx": 可选，前移像素(负=后退), "turn": 可选 true=转身, "cue": 可选 "gong"|"drum"|"clap"|"whoosh"|"thud" } ] }
- 每一段从上一段的姿势补间到 pose 里写的值；没写的参数保持不变。最后会自动回到站姿，不用写收势。
- 总时长 1.5~4 秒，4~10 段。要有戏曲的节奏：起势、过程、定住（亮住）、收。
- 示例（作揖）：{"name":"作揖","doc":"拱手作揖","need":"stand","steps":[{"d":0.4,"pose":{"shN":36,"elN":98,"shF":40,"elF":96,"hN":0,"hF":0,"lean":4}},{"d":0.45,"pose":{"lean":20,"head":12},"cue":"clap"},{"d":0.4,"pose":{}},{"d":0.4,"pose":{"lean":4,"head":0}}]}`;

async function call(messages) {
  for (let k = 0; k < 3; k++) {
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, messages, max_tokens: 3000, temperature: .6 }), signal: AbortSignal.timeout(180000) });
      const j = await r.json(); if (!r.ok || typeof j.reply !== 'string') throw new Error(JSON.stringify(j).slice(0, 200)); return j;
    } catch (e) { if (k === 2) throw e; await new Promise(r => setTimeout(r, 3000)); }
  }
}
const parse = t => { t = t.trim().replace(/^```(?:json)?/i, '').replace(/```\s*$/, ''); return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); };
function validate(dr) {
  const bad = [];
  if (!Array.isArray(dr.steps) || !dr.steps.length) bad.push('没有 steps');
  for (const [i, s] of (dr.steps || []).entries()) for (const [k, v] of Object.entries(s.pose || {})) {
    if (!PARAMS[k]) bad.push(`第${i + 1}段：没有参数 ${k}`);
    else if (v < PARAMS[k][0] || v > PARAMS[k][1]) bad.push(`第${i + 1}段：${k}=${v} 超出范围 ${PARAMS[k][0]}~${PARAMS[k][1]}`);
  }
  const T = (dr.steps || []).reduce((a, s) => a + (+s.d || 0), 0); if (T < 1 || T > 5) bad.push(`总时长 ${T.toFixed(1)} 秒不在 1.5~4 秒`);
  return bad;
}
async function one(name) {
  const messages = [{ role: 'system', content: SYSTEM }, { role: 'user', content: `程式：${name}` }];
  let dr = null, bad = [], tok = 0;
  for (let r = 0; r < 3; r++) {
    const j = await call(messages); tok += j.usage ? j.usage.total_tokens : 0; messages.push({ role: 'assistant', content: j.reply });
    try { dr = parse(j.reply); bad = validate(dr); } catch (e) { bad = ['不是合法 JSON：' + e.message]; }
    if (!bad.length) break;
    messages.push({ role: 'user', content: '有问题：\n' + bad.join('\n') + '\n请修正后输出完整 JSON。' });
  }
  if (dr) { dr.name = name; fs.writeFileSync(path.join(OUT, name + '.json'), JSON.stringify(dr, null, 1)); }
  console.log(`${name}  ${bad.length ? '仍有问题：' + bad.join('；') : 'OK'}  段数 ${dr && dr.steps ? dr.steps.length : 0}  tokens ${tok}`);
}
(async () => {
  const names = (process.argv[2] || '').split(/[,，]/).filter(Boolean), conc = +(process.argv[3] || 4);
  let k = 0; await Promise.all(Array.from({ length: conc }, async () => { while (k < names.length) await one(names[k++]); }));
  const all = fs.readdirSync(OUT).filter(f => f.endsWith('.json')).sort().map(f => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')));
  fs.writeFileSync(path.join(OUT, 'bundle.js'), '/* 由 tools/draft.js 生成：模型写的程式草稿 */\nvar DRAFTS = ' + JSON.stringify(all) + ';\n');
  console.log(`打包 ${all.length} 个草稿`);
})();
