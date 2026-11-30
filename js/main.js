/* 引擎：时间 → 画面。动作是时间的纯函数，所以暂停/拖动/重播都很简单。 */
const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
if (qs.get('noui')) document.body.classList.add('noui');

const svg = $('#stage');
if (qs.get('vb')) svg.setAttribute('viewBox', qs.get('vb').split(',').join(' '));
const defs = S('defs', null, svg);
sceneDefs(defs);
S('rect', { width: 1280, height: 720, fill: 'url(#lamp)', x: 0, y: 0 }, svg);
S('rect', { width: 1280, height: 720, filter: 'url(#fibre)', opacity: .75 }, svg);
const cam = S('g', { id: 'cam' }, svg);
const L = {};
['far', 'tree', 'mid', 'ground', 'actors', 'fx', 'fg'].forEach(k => L[k] = S('g', { id: 'L_' + k }, cam));
buildScene(L);
const wuP = buildPuppet(L.actors, WU, 'wu');
wuP.fing = wuP.root.querySelector('.fing');
const tgP = buildPuppet(L.actors, TG, 'tg');
const vig = S('rect', { width: 1280, height: 720, fill: 'url(#vig)' }, svg);
const grain = S('rect', { width: 1280, height: 720, filter: 'url(#grain)', opacity: .5, style: 'mix-blend-mode:multiply' }, svg);

const el = { cap: $('#cap'), move: $('#move'), title: $('#title'), end: $('#end'), tm: $('#tm'), seek: $('#seek') };
const ST = STORY;
let T = 0, playing = false, lastT = 0;
const FREE = [];

function setup() {
  // 折断/脱手的哨棒：先把它在脱离一刻的世界位姿算出来，之后它就是个自由落体的刚体
  (ST.free || []).forEach(f => {
    const t0 = f.t - .001;
    rigWu(ST.wu.at(t0), t0, wuP);
    const M = L.actors.getCTM().inverse().multiply(wuP.gs[f.bone].getCTM());
    const g = S('g', { style: 'display:none' }, L.actors, wuP.gs[f.bone].innerHTML);
    const c = new DOMPoint(f.c[0], f.c[1]).matrixTransform(M);
    const ang0 = Math.atan2(M.d, M.c) * 180 / Math.PI;
    const rotTotal = f.dir > 0 ? 540 - ang0 : -540 - ang0;
    const floor = GROUND - 6, grav = 1500, vx = f.v[0], vy = f.v[1];
    const td = (-vy + Math.sqrt(vy * vy + 2 * grav * Math.max(1, floor - c.y))) / grav;
    FREE.push({ f, M, g, c, rotTotal, floor, grav, vx, vy, td });
  });
}

function render(t) {
  const Pw = ST.wu.at(t), Pt = ST.tg.at(t);
  rigWu(Pw, t, wuP); rigTg(Pt, t, tgP);
  FREE.forEach(o => { wuP.gs[o.f.bone].style.display = t >= o.f.t ? 'none' : ''; });
  // 风与树
  const wind = ST.wind ? ST.wind(t) : 0;
  $('#crown').setAttribute('transform', `rotate(${(.7 * Math.sin(t * .9) + wind * 2.2 * Math.sin(t * 3.1)).toFixed(2)} 140 300)`);
  let bsh = 0; if (ST.tHit != null && t > ST.tHit) { const d = t - ST.tHit; bsh = 6 * Math.exp(-d * 2.4) * Math.sin(d * 19); }
  $('#branch').setAttribute('transform', `rotate(${bsh.toFixed(2)} 150 250)`);
  $('#flag').setAttribute('transform', `rotate(${(2 + 1.5 * Math.sin(t * 2.2) + wind * 4 * Math.sin(t * 6)).toFixed(2)} 1168 306)`);
  [['cl1', 560, 120, 9], ['cl2', 1030, 250, 6], ['cl3', 300, 300, 12]].forEach(([id, x, y, v]) => {
    let nx = x - v * t * (1 + wind * 3); nx = ((nx + 260) % 1800 + 1800) % 1800 - 260;
    const g = $('#' + id); const s = g.getAttribute('transform').match(/scale\(([\d.]+)\)/)[1];
    g.setAttribute('transform', `translate(${nx.toFixed(1)} ${y}) scale(${s})`);
  });
  let dx = 0, dy = 0;
  for (const s of ST.shakes) if (t >= s.t) { const d = t - s.t, a = s.a * Math.exp(-d / (s.k || .22)); if (a > .05) { dx += a * Math.sin(d * 63); dy += a * .7 * Math.cos(d * 51); } }
  cam.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
  vig.setAttribute('opacity', (.92 + .08 * Math.sin(t * 7.3) * Math.sin(t * 2.9)).toFixed(3));
  FREE.forEach(o => {
    if (t < o.f.t) { o.g.style.display = 'none'; return; }
    const d = Math.min(t - o.f.t, o.td), M = o.M;
    const px = o.vx * d, py = o.vy * d + .5 * o.grav * d * d, rr = o.rotTotal * d / o.td;
    o.g.style.display = '';
    o.g.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${rr.toFixed(1)} ${o.c.x.toFixed(1)} ${o.c.y.toFixed(1)}) matrix(${M.a} ${M.b} ${M.c} ${M.d} ${M.e} ${M.f})`);
  });
  L.fx.innerHTML = ST.fxHTML ? ST.fxHTML(t) : '';
  ST.hud && ST.hud(t, el);
  el.tm.textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  el.seek.value = Math.round(1000 * t / ST.dur);
}

function frame(now) {
  if (playing) {
    const dt = Math.min(.05, (now - lastT) / 1000);
    const t0 = T; T = Math.min(ST.dur, T + dt);
    AUDIO.cues(ST, t0, T);
    if (T >= ST.dur) { playing = false; $('#btnPlay').textContent = '播放'; }
  }
  lastT = now;
  render(T);
  requestAnimationFrame(frame);
}

function seek(t) { T = clamp(t, 0, ST.dur); }
$('#btnPlay').onclick = () => { if (T >= ST.dur) T = 0; playing = !playing; $('#btnPlay').textContent = playing ? '暂停' : '播放'; };
$('#btnRe').onclick = () => { seek(0); playing = true; $('#btnPlay').textContent = '暂停'; };
$('#seek').oninput = e => { seek(ST.dur * e.target.value / 1000); };
$('#btnSnd').onclick = () => { const on = $('#btnSnd').textContent.endsWith('关'); $('#btnSnd').textContent = '声音 ' + (on ? '开' : '关'); AUDIO.mute(!on); };
$('#btnStart').onclick = () => { $('#start').style.display = 'none'; AUDIO.init(); seek(0); playing = true; };
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); $('#btnPlay').click(); } });

setup();
if (qs.get('t') != null) { T = parseFloat(qs.get('t')); $('#start').style.display = 'none'; }
if (qs.get('selftest')) {            // 开发用：逐帧渲染整片，确认没有异常
  let err = null, n = 0;
  try { for (let t = 0; t <= ST.dur; t += .25) { render(t); n++; AUDIO.cues(ST, t - .25, t); } } catch (e) { err = e.stack || String(e); }
  document.title = err ? 'ERR ' + err.split('\n').slice(0, 3).join(' | ') : 'OK ' + n;
} else requestAnimationFrame(frame);
