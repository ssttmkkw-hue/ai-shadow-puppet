// 打印某个剧目编译时的警告、页面错误，以及每一步的开始时间（方便出联系表）。用法: node tools/warnings.js 剧目id
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('console', m => { if (['warning', 'error', 'info'].includes(m.type())) console.log(m.type(), m.text()); });
  p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?noui=1&t=0&steps=1&play=' + (process.argv[2] || 'dahu'));
  await p.waitForTimeout(300); await b.close();
})();
