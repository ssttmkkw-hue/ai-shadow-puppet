// 接模型：故事文字 → 模型写剧本 JSON → lintPlay / compilePlay 检查 → 有问题原样喂回让模型改（最多 N 轮）。
// 用法: NODE_USE_ENV_PROXY=1 node tools/gen.js [故事清单.json] [并发数=4] [只跑第几条，逗号分隔]
// 输出: tests/模型剧本/<编号>_<标题>.json（最后一版剧本）、tests/模型剧本/log/<编号>.json（每一轮的回复、问题、用量）
// 模型接口: GEN_API（默认是 zz 的阿里云 FC 代理，OpenAI 风格请求，返回 { reply, usage }）
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const API = process.env.GEN_API || 'https://aliyun-quota-iwfqnbmisd.cn-hangzhou.fcapp.run/v1/chat/completions';
const MODEL = process.env.GEN_MODEL || 'qwen3.8-max-0902';
const ROUNDS = +(process.env.GEN_ROUNDS || 4);
const OUT = path.join(ROOT, 'tests', '模型剧本'), LOG = path.join(OUT, 'log');
fs.mkdirSync(LOG, { recursive: true });

/* ---------- 在 Node 里加载剧本系统（同 lint.js） ---------- */
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const ctx = vm.createContext({ console });
for (const s of [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(s => !/audio|main|理想剧本|ideal|模型剧本|genplays|程式草稿|caogao/.test(s)))
  vm.runInContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), ctx, { filename: s });
const E = code => vm.runInContext(code, ctx);
const check = json => { ctx.__j = json; return JSON.parse(E(`(() => { const miss = lintPlay(__j); if (miss.length) return JSON.stringify({ miss }); try { const st = compilePlay(__j); return JSON.stringify({ ok: true, dur: st.dur, warnings: [...new Set(st.warnings)] }); } catch (e) { return JSON.stringify({ error: e.message }); } })()`)); };

/* ---------- 提示词 ---------- */
const FUJING = E('JSON.stringify(FUJING, null, 1)');
const info = JSON.parse(E(`JSON.stringify({
  roles: Object.keys(ROLES), roleAlias: ROLE_ALIAS, heads: Object.keys(HEAD_ALIAS), props: Object.keys(PROP_ALIAS), items: Object.keys(ITEMS),
  marks: Object.keys(MARKS), scenes: Object.fromEntries(Object.entries(SCENES).filter(([k]) => k !== '景阳冈').map(([k, v]) => [k, { 座位: Object.keys(v.seats || {}), 站位: Object.keys(v.marks || {}) }])),
  catalog: chengshiCatalog() })`));
const SYSTEM = `你是皮影戏（以京剧为蓝本）的编剧。你写的剧本会被程序直接编译成皮影动画：每个角色是一副关节木偶，只能做"程式库"里已经调好的动作。
你只负责编排：选角色、选场景、按顺序选程式、写念白。不要描述身段细节、不要写任何角度或坐标。

【输出】只输出一个 JSON 对象，不要任何解释，不要 markdown 代码块。格式：
{ "title": 剧名, "sub": 副题(2-4字), "scene": 场景名,
  "cast": { 角色id: { "role": 行当, "name": 显示名, 可选: "head" 头茬, "prop" 道具, "fem": 1(丑行女角), "face": {"skin":"#颜色"}(净/红生的脸色), "beard": {"kind":"san"|"man","color":"#xxxxxx"} 或 null, "robe": {"top":"#颜色","bottom":"#颜色"} } },
  "script": [ 步, 步, ... ] }
- 步 = 一个动作对象，或者一个数组（数组里的动作同时进行）。
- 动作 = { "who": 角色id, "do": 程式名, ...参数 }。who 也可以是角色id数组（群体同做，比如龙套）。
- 舞台指令不写 who：旁白、灯光、锣鼓、换场。
- 角色id 用拼音小写（如 "kongming"）。每个角色要先"上场"（或站班/骑马/偷看）才能做别的。
- 篇幅：15–28 步，演出约 60–100 秒。念白每句不超过 22 个字，可以文白相间，有戏曲味；关键处用"唱"。
- 下场、亮相、锣鼓用来给戏收尾和断句。

【行当】按人物身份选（也认这些别名：${Object.keys(info.roleAlias).join('、')}）：
- 生：年轻男子、书生、公子（默认文生巾、折扇）　- 旦：年轻女子（青衣、花旦、丫鬟、小姐）　- 老旦：老年妇女（老夫人、母亲）
- 老生：中老年男子、官员、谋士、老臣（带髯口）　- 红生：关羽一类的红脸英雄
- 净：刚烈威猛的男子——武将、豪杰、霸王，也演奸臣（画脸谱。脸色用 face.skin：红=忠勇，黑=刚直，白=奸诈如曹操、司马懿）
- 武生：年轻武将、侠客、好汉　- 帝王：皇帝、君王　- 丑：滑稽人物、小人物、跟班、衙役头；fem:1 是彩旦（媒婆、丑婆子）
- 童子：书童、琴童、小孩　- 龙套：兵卒、衙役、侍卫、家丁（一般成组出现，用 who 数组）
【头茬】${info.heads.join('、')}（不写就用行当默认）
【道具】(一直拿在手里的) ${info.props.join('、')}
【物件】(会换手：捧/递/丢/拾/举) ${info.items.join('、')}
【通用站位】${info.marks.join('、')}，或者写角色id（=走到他身边）
【场景】（每个场景自带的座位、站位）
${Object.entries(info.scenes).map(([k, v]) => `- ${k}：座位 ${v.座位.join('、') || '无'}；站位 ${v.站位.join('、') || '无'}`).join('\n')}
【程式库】（参数后面有 ? 的可省略）
${info.catalog}

【示例】《将相和·负荆请罪》：
${FUJING}`;

const userMsg = s => `请把下面的故事写成皮影戏剧本：\n${s.story}${s.note ? '\n要求：' + s.note : ''}`;

/* ---------- 调模型 ---------- */
async function call(messages, tries = 3) {
  for (let k = 0; k < tries; k++) {
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODEL, messages, max_tokens: 6000, temperature: .7 }), signal: AbortSignal.timeout(240000) });
      const j = await r.json();
      if (!r.ok || typeof j.reply !== 'string') throw new Error(`HTTP ${r.status} ${JSON.stringify(j).slice(0, 300)}`);
      return j;
    } catch (e) { if (k === tries - 1) throw e; await new Promise(r => setTimeout(r, 3000 * (k + 1))); }
  }
}
// 按括号栈修复错配（跳过字符串）：和栈顶不配的闭括号、会把根对象提前闭合的闭括号都当多余的删掉；末尾补齐缺的
function balance(t) {
  let out = '', st = [], inStr = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (inStr) { out += c; if (c === '\\') { out += t[++i] || ''; } else if (c === '"') inStr = false; continue; }
    if (c === '"') { inStr = true; out += c; continue; }
    if (c === '{' || c === '[') { st.push(c); out += c; continue; }
    if (c === '}' || c === ']') {
      const want = c === '}' ? '{' : '[';
      if (st[st.length - 1] === want && !(st.length === 1 && t.slice(i + 1).trim())) { st.pop(); out += c; continue; }
      continue;   // 和栈顶不配、或会把根对象提前闭合：当作多余的删掉
    }
    out += c;
  }
  while (st.length) out += st.pop() === '{' ? '}' : ']';
  return out.replace(/,\s*([}\]])/g, '$1');
}
function parseReply(text) {
  let t = text.trim().replace(/^```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('回复里没有 JSON 对象');
  t = t.slice(a, b + 1);
  try { return JSON.parse(t); } catch (e) {
    // 已知的固定错误：数组里的动作对象漏了开头的 "{"（…},"do":"锣鼓",… / …],"who":…）。"do"/"who" 键不可能合法地跟在 } 或 ] 后面
    let fixed = t.replace(/([}\]])\s*,\s*"(do|who)"\s*:/g, '$1,{"$2":');
    fixed = fixed.replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:/g, '$1"$2":');   // 键名没加引号
    fixed = balance(fixed);                                                     // 括号错配：多的删掉、缺的补上
    try { const j = JSON.parse(fixed); j.__repaired = true; return j; } catch (e2) {
      const m = /position (\d+)/.exec(e.message), p = m ? +m[1] : -1;
      throw new Error(e.message + (p >= 0 ? `；出错位置附近：…${t.slice(Math.max(0, p - 60), p)}⟦这里⟧${t.slice(p, p + 30)}…` : ''));
    }
  }
}
function feedback(res) {
  if (res.parseError) return `你的输出不是合法的 JSON：${res.parseError}。请只输出一个完整的 JSON 对象。`;
  if (res.miss) {
    const g = {}; for (const m of res.miss) (g[m.kind + '：' + m.name] = g[m.kind + '：' + m.name] || []).push(m.where);
    return `剧本里用到了框架没有的东西：\n${Object.entries(g).map(([k, w]) => `- ${k}（${w.join('、')}）`).join('\n')}\n请只用上面清单里的程式、行当、场景、站位、道具、物件改写，用相近的程式代替做不到的动作，不要删掉剧情。输出完整的新剧本 JSON。`;
  }
  if (res.error) return `编译报错：${res.error}\n请修正后输出完整的新剧本 JSON。`;
  const bad = (res.warnings || []).filter(w => /太近|自动补|随暗转下场/.test(w));
  if (bad.length) return `编译通过，但编译器替你补了一些东西或发现站位问题：\n${bad.slice(0, 8).join('\n')}\n请在剧本里写清楚（换场前让台上的人"下场"、角色先"上场"再做动作、别让两人挤在一起），输出完整的新剧本 JSON。`;
  return null;
}

async function runOne(s, idx) {
  const id = String(idx + 1).padStart(2, '0');
  const messages = [{ role: 'system', content: SYSTEM }, { role: 'user', content: userMsg(s) }];
  const log = { id, story: s, model: MODEL, rounds: [] };
  let json = null, res = null, best = null;   // best：编译通过、警告最少的一版
  for (let r = 0; r < ROUNDS; r++) {
    const t0 = Date.now(); let reply;
    try { reply = await call(messages); } catch (e) { log.rounds.push({ round: r + 1, callError: String(e) }); break; }
    messages.push({ role: 'assistant', content: reply.reply });
    try { json = parseReply(reply.reply); const rep = json.__repaired; delete json.__repaired; res = check(json); if (rep) res.repaired = true; } catch (e) { res = { parseError: e.message }; }
    if (res.ok && (!best || res.warnings.length < best.res.warnings.length)) best = { json, res, round: r + 1 };
    log.rounds.push({ round: r + 1, ms: Date.now() - t0, usage: reply.usage, usedModel: reply.usedModel, result: res, reply: reply.reply });
    const fb = feedback(res);
    if (!fb) break;
    messages.push({ role: 'user', content: fb });
  }
  if (best) { json = best.json; res = best.res; log.bestRound = best.round; }
  log.final = res; log.pass = !!(res && res.ok);
  const title = (json && json.title) || s.title || id;
  fs.writeFileSync(path.join(LOG, id + '.json'), JSON.stringify(log, null, 1));
  if (json) fs.writeFileSync(path.join(OUT, `${id}_${title.replace(/[\\/:*?"<>| ]/g, '')}.json`), JSON.stringify(json, null, 1));
  const tok = log.rounds.reduce((a, r) => a + (r.usage ? r.usage.total_tokens : 0), 0);
  console.log(`${id} ${title}  轮数 ${log.rounds.length}  ${log.pass ? '通过' : '未通过'}  首轮:${summ(log.rounds[0])}  tokens ${tok}`);
  return log;
}
const summ = r => !r ? '-' : r.callError ? '调用失败' : r.result.parseError ? 'JSON错' : r.result.miss ? `缺${r.result.miss.length}` : r.result.error ? '编译错' : r.result.warnings && r.result.warnings.length ? `OK(警告${r.result.warnings.length})` : 'OK';

(async () => {
  const list = JSON.parse(fs.readFileSync(process.argv[2] || path.join(ROOT, 'tests', '故事清单.json'), 'utf8'));
  const conc = +(process.argv[3] || 4), only = process.argv[4] ? process.argv[4].split(',').map(Number) : null;
  const jobs = list.map((s, i) => [s, i]).filter(([, i]) => !only || only.includes(i + 1));
  console.log(`模型 ${MODEL}，${jobs.length} 个故事，并发 ${conc}，最多 ${ROUNDS} 轮；系统提示约 ${SYSTEM.length} 字`);
  let k = 0; const logs = [];
  await Promise.all(Array.from({ length: conc }, async () => { while (k < jobs.length) { const [s, i] = jobs[k++]; logs.push(await runOne(s, i)); } }));
  const tok = logs.reduce((a, l) => a + l.rounds.reduce((b, r) => b + (r.usage ? r.usage.total_tokens : 0), 0), 0);
  console.log(`\n通过 ${logs.filter(l => l.pass).length}/${logs.length}；首轮直接通过 ${logs.filter(l => l.rounds[0] && l.rounds[0].result && l.rounds[0].result.ok).length}；总 tokens ${tok}`);
})();
