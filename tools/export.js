// 导出视频：逐帧调用 render(t) 截图 → ffmpeg 合成 mp4，音轨用 OfflineAudioContext 离线渲染同一套锣鼓。
// 用法: node tools/export.js 剧目id [输出.mp4] [帧率=30] [宽=1280]
//       可选环境变量 FROM / TO（秒）只导出一段；GIF=1 另出一个 GIF（宽 640、12fps，适合放 README）
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const id = process.argv[2] || 'dahu', fps = +(process.argv[4] || 30), W = +(process.argv[5] || 1280), H = Math.round(W * 9 / 16);
const out = path.resolve(process.argv[3] || path.join(ROOT, 'exports', id + '.mp4'));
fs.mkdirSync(path.dirname(out), { recursive: true });
const run = (cmd, args, opt) => new Promise((ok, bad) => { const p = spawn(cmd, args, opt); p.on('exit', c => c ? bad(new Error(cmd + ' 退出码 ' + c)) : ok()); p.on('error', bad); return p; });

(async () => {
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto(`file://${ROOT}/index.html?noui=1&t=0&play=${id}`);
  await page.waitForTimeout(500);
  const info = await page.evaluate(() => ({ dur: ST.dur, title: ST.title + '·' + ST.sub }));
  const t0 = +(process.env.FROM || 0), t1 = Math.min(+(process.env.TO || info.dur), info.dur);
  console.log(`${info.title}：${t0}–${t1.toFixed(1)} 秒，${fps}fps，${W}×${H}`);

  // 音轨：离线渲染 → WAV
  const wav = path.join(path.dirname(out), id + '.wav');
  const b64 = await page.evaluate(async ([a, z]) => {
    const buf = await AUDIO.renderOffline(ST), sr = buf.sampleRate, s0 = Math.floor(a * sr), n = Math.floor((z - a) * sr);
    const L = buf.getChannelData(0), R = buf.getChannelData(1), dv = new DataView(new ArrayBuffer(44 + n * 4));
    const w = (o, str) => [...str].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { const l = Math.max(-1, Math.min(1, L[s0 + i] || 0)), r = Math.max(-1, Math.min(1, R[s0 + i] || 0)); dv.setInt16(44 + i * 4, l * 32767, true); dv.setInt16(46 + i * 4, r * 32767, true); }
    let s = ''; const u = new Uint8Array(dv.buffer); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }, [t0, t1]);
  fs.writeFileSync(wav, Buffer.from(b64, 'base64'));

  // 画面：逐帧截图，管道送给 ffmpeg
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-i', wav,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-c:a', 'aac', '-b:a', '160k', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((ok, bad) => ff.on('exit', c => c ? bad(new Error('ffmpeg ' + c)) : ok()));
  const N = Math.round((t1 - t0) * fps), T0 = Date.now();
  for (let i = 0; i < N; i++) {
    await page.evaluate(t => { T = t; render(t); }, t0 + i / fps);   // 同时设内部时间 T，否则页面自己的动画循环会按 T 重画
    const jpg = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(jpg)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % (fps * 10) === 0) process.stdout.write(`  ${(t0 + i / fps).toFixed(0)}s`);
  }
  ff.stdin.end(); await done; await b.close();
  console.log(`\n完成：${out}（${N} 帧，用时 ${((Date.now() - T0) / 1000).toFixed(0)} 秒）`);
  if (process.env.GIF) {
    const gif = out.replace(/\.mp4$/, '.gif');
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', out, '-vf', 'fps=12,scale=640:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', gif], { stdio: 'inherit' });
    console.log('GIF：' + gif);
  }
  fs.unlinkSync(wav);
})().catch(e => { console.error(e); process.exit(1); });
