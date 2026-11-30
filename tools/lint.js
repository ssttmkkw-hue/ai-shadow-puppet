// 不开浏览器，在 Node 里加载剧本系统：编译全部剧目，并对 tests/理想剧本/ 做覆盖率检查。
// 用法: node tools/lint.js            （全部）
//       node tools/lint.js 空城计       （只看名字含"空城计"的理想剧本）
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const srcs = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(s => !/audio|main|理想剧本|ideal|模型剧本|genplays|程式草稿|caogao/.test(s));
const ctx = vm.createContext({ console });
for (const s of srcs) vm.runInContext(fs.readFileSync(path.join(ROOT, s), 'utf8'), ctx, { filename: s });
const idealDir = path.join(ROOT, 'tests', '理想剧本');
const idealFiles = fs.existsSync(idealDir) ? fs.readdirSync(idealDir).filter(f => f.endsWith('.js')).sort() : [];
for (const f of idealFiles) vm.runInContext(fs.readFileSync(path.join(idealDir, f), 'utf8'), ctx, { filename: f });
const R = vm.runInContext(`(() => {
  const out = { plays: [], ideal: [] };
  for (const id in PLAYS) { try { const st = PLAYS[id].build(); out.plays.push([id, 'OK', st.dur.toFixed(1) + 's', st.warnings ? st.warnings.length : 0]); } catch (e) { out.plays.push([id, 'ERR', e.message]); } }
  for (const j of IDEAL) { const miss = lintPlay(j); let comp = 'OK'; if (!miss.length) { try { const st = compilePlay(j); comp = 'OK ' + st.dur.toFixed(1) + 's 警告' + st.warnings.length + (st.warnings.length ? '\\n    ' + [...new Set(st.warnings)].slice(0, 12).join('\\n    ') : ''); } catch (e) { comp = 'ERR ' + e.message; } } out.ideal.push({ title: j.title + '·' + j.sub, miss, comp }); }
  return JSON.stringify(out);
})()`, ctx);
const { plays, ideal } = JSON.parse(R);
console.log('== 剧目编译'); for (const p of plays) console.log('  ' + p.join('  '));
const filt = process.argv[2];
const tally = {};
for (const j of ideal) {
  if (filt && !j.title.includes(filt)) continue;
  console.log(`\n== 理想剧本《${j.title}》：缺 ${j.miss.length} 处` + (j.miss.length ? '' : `，编译 ${j.comp}`));
  const g = {}; for (const m of j.miss) (g[m.kind + '：' + m.name] = g[m.kind + '：' + m.name] || []).push(m.where);
  for (const k in g) { console.log(`  ${k}（${g[k].length}）`); tally[k] = (tally[k] || new Set()).add(j.title); }
}
if (!filt && ideal.length) {
  console.log('\n== 缺口汇总（按涉及剧目数排序）');
  Object.entries(tally).sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0])).forEach(([k, s]) => console.log(`  ${s.size}  ${k}  ← ${[...s].join('、')}`));
}
