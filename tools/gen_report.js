// 汇总 tests/模型剧本/log/*.json：通过率、首轮问题类型、模型"自然想用但框架没有"的东西、token 用量。
const fs = require('fs'), path = require('path');
const DIR = path.resolve(__dirname, '..', 'tests', '模型剧本', 'log');
const logs = fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort().map(f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')));
const kind = r => !r ? '无' : r.callError ? '调用失败' : r.result.parseError ? 'JSON 错' : r.result.miss ? '缺框架' : r.result.error ? '编译错' : (r.result.warnings || []).length ? '通过(有警告)' : '通过';
const cnt = a => a.reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {});
const tok = l => l.rounds.reduce((a, r) => a + (r.usage ? r.usage.total_tokens : 0), 0);
console.log(`故事 ${logs.length}；最终通过 ${logs.filter(l => l.pass).length}；首轮编译通过 ${logs.filter(l => l.rounds[0] && l.rounds[0].result && l.rounds[0].result.ok).length}`);
console.log('首轮问题：', JSON.stringify(cnt(logs.map(l => kind(l.rounds[0])))));
console.log('所有轮次问题：', JSON.stringify(cnt(logs.flatMap(l => l.rounds.map(kind)))));
console.log('平均轮数：', (logs.reduce((a, l) => a + l.rounds.length, 0) / logs.length).toFixed(2), '；总 tokens：', logs.reduce((a, l) => a + tok(l), 0));
const gaps = {};
for (const l of logs) for (const r of l.rounds) if (r.result && r.result.miss) for (const m of r.result.miss) { const k = m.kind + '：' + m.name; (gaps[k] = gaps[k] || new Set()).add(l.id); }
console.log('\n模型想用、框架没有（按涉及故事数）：');
Object.entries(gaps).sort((a, b) => b[1].size - a[1].size).forEach(([k, s]) => console.log(`  ${s.size}  ${k}`));
const errs = {};
for (const l of logs) for (const r of l.rounds) if (r.result && r.result.error) { const k = r.result.error.replace(/第\d+步/, '第N步').replace(/（[^）]*）/, '').replace(/"[^"]*"/g, '"…"').slice(0, 60); (errs[k] = errs[k] || new Set()).add(l.id); }
console.log('\n编译错误类型：'); Object.entries(errs).sort((a, b) => b[1].size - a[1].size).forEach(([k, s]) => console.log(`  ${s.size}  ${k}`));
console.log('\n逐条：'); for (const l of logs) console.log(`  ${l.id} ${l.story.title}  ${l.pass ? '通过' : '未通过'}  轮次: ${l.rounds.map(kind).join(' → ')}  tokens ${tok(l)}`);
