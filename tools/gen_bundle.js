// 把 tests/模型剧本/*.json 打包成 tests/模型剧本/bundle.js（file:// 下浏览器不能 fetch JSON），由 js/plays/genplays.js 注册成剧目。
const fs = require('fs'), path = require('path');
const DIR = path.resolve(__dirname, '..', 'tests', '模型剧本', process.argv[2] || '');   // 可选参数：子目录（如 第1轮）
const OUTF = path.resolve(__dirname, '..', 'tests', '模型剧本', 'bundle.js');
const files = fs.readdirSync(DIR).filter(f => /^\d+_.*\.json$/.test(f)).sort();
const passed = id => { try { return JSON.parse(fs.readFileSync(path.join(DIR, 'log', id + '.json'), 'utf8')).pass; } catch (e) { return true; } };
const plays = files.filter(f => passed(f.split('_')[0])).map(f => ({ ...JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')), _id: f.split('_')[0] }));   // 只收最终编译通过的
fs.writeFileSync(OUTF, '/* 由 tools/gen_bundle.js 生成：模型写的剧本 */\nvar GENPLAYS = ' + JSON.stringify(plays) + ';\n');
console.log(`打包 ${plays.length} 个剧本`);
