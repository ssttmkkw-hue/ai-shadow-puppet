/* 引擎：时间 → 画面。动作是时间的纯函数，所以暂停/拖动/重播都很简单。
   剧目在 js/plays/ 里注册到 PLAYS，用 ?play=id 选择；每个剧目 build() 返回一个"剧本对象"：
   { title, sub, dur, scene, cast:[{id, bones, rig, pose, init?}], caps, moves, cues, shakes, fx, endAt, free?, extraFx?, ... } */
const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
if (qs.get('noui')) document.body.classList.add('noui');

const PLAY_ID = PLAYS[qs.get('play')] ? qs.get('play') : 'dahu';
let ST;
try { ST = PLAYS[PLAY_ID].build(); }
catch (e) { document.title = 'ERR 编译 ' + String(e.message || e); throw e; }
(ST.warnings || []).forEach(w => console.warn('[剧本]', w));
if (qs.get('steps')) (ST.steps || []).forEach(([t, s]) => console.info(`[步] ${t}s ${s}`));

/* ---------- 搭台 ---------- */
const svg = $('#stage');
if (qs.get('vb')) svg.setAttribute('viewBox', qs.get('vb').split(',').join(' '));
const defs = S('defs', null, svg);
stageDefs(defs);
S('rect', { width: 1280, height: 720, fill: 'url(#lamp)', x: 0, y: 0 }, svg);
S('rect', { width: 1280, height: 720, filter: 'url(#fibre)', opacity: .75 }, svg);
const cam = S('g', { id: 'cam' }, svg);
const L = {};
// 图层：high = 高处（城楼上）或桌后（坐正座）的人；wall = 挡在他们前面的垛口、桌子；actors = 台面上的人
['far', 'tree', 'mid', 'ground', 'high', 'wall', 'actors', 'fx', 'fg'].forEach(k => L[k] = S('g', { id: 'L_' + k }, cam));
let highClip = null;
if (ST.clipFloor) {   // 地面以下不画（跪、倒地时伸到地下的部分），等于皮影幕布的下沿
  S('clipPath', { id: 'floorClip' }, defs, `<rect x="-4000" y="-4000" width="9000" height="${4000 + GROUND + 6}"/>`);
  L.actors.setAttribute('clip-path', 'url(#floorClip)');
  highClip = S('clipPath', { id: 'highClip' }, defs, `<rect x="-4000" y="-4000" width="9000" height="${4000 + GROUND + 6}"/>`).firstChild;
  L.high.setAttribute('clip-path', 'url(#highClip)');
}
// 场景：一出戏可以换场。每个场景画在自己的一组子图层里，按时间显示其中一个
const SCENE_TL = ST.sceneTL || [[0, ST.scene || '景阳冈']];
const SC = {};
for (const [, name] of SCENE_TL) {
  if (SC[name]) continue;
  const spec = sceneOf(name); if (!spec) throw new Error('没有场景 ' + name);
  const sub = {}; for (const k of ['far', 'tree', 'mid', 'ground', 'wall', 'fg']) sub[k] = S('g', null, L[k]);
  const refs = spec.build(sub) || {};
  for (const k in sub) sub[k].querySelectorAll('[data-ref]').forEach(e => { refs[e.dataset.ref] = e; });
  SC[name] = { spec, sub, refs };
}
let shownScene = null;
function showScene(name) {
  if (shownScene === name) return; shownScene = name;
  for (const n in SC) for (const k in SC[n].sub) SC[n].sub[k].style.display = n === name ? '' : 'none';
  if (highClip) highClip.setAttribute('height', 4000 + (SC[name].spec.highClip || GROUND + 6));
}
const CAST = ST.cast.map(c => { const wrap = S('g', null, L.actors), pp = buildPuppet(wrap, c.bones, c.id); c.init && c.init(pp); return { ...c, pp, wrap }; });
const castById = Object.fromEntries(CAST.map(c => [c.id, c]));
const shade = S('rect', { width: 1280, height: 720, fill: '#070a18', opacity: 0 }, svg);   // 舞台灯光：暗场、换场时的暗转
const vig = S('rect', { width: 1280, height: 720, fill: 'url(#vig)' }, svg);
S('rect', { width: 1280, height: 720, filter: 'url(#grain)', opacity: .5, style: 'mix-blend-mode:multiply' }, svg);

/* ---------- 标题、菜单 ---------- */
const el = { cap: $('#cap'), move: $('#move'), title: $('#title'), end: $('#end'), tm: $('#tm'), seek: $('#seek') };
document.title = `${ST.title} · ${ST.sub} — 2D 皮影戏`;
// 竖排文字：每个字一个 <span>，由 CSS 从上往下排
function vtext(e, s) { e.replaceChildren(...[...s].map(c => { const sp = document.createElement('span'); sp.textContent = c; return sp; })); e.dataset.text = s; }
vtext($('#title .big'), ST.title); vtext($('#title .sub'), ST.sub);
$('#end .t').textContent = `${ST.title} · ${ST.sub}`;
$('#start .s').textContent = `${ST.title} · ${ST.sub}　约 ${Math.round(ST.dur)} 秒`;
const groups = {};
for (const id in PLAYS) {
  if (PLAYS[id].group) { (groups[PLAYS[id].group] = groups[PLAYS[id].group] || []).push(id); continue; }
  const a = document.createElement('a'); a.href = '?play=' + id; a.textContent = PLAYS[id].title + (PLAYS[id].sub ? '·' + PLAYS[id].sub : '');
  if (id === PLAY_ID) a.className = 'on';
  $('#plays').appendChild(a);
}
for (const g in groups) {   // 分组的剧目（比如模型写的戏）放进下拉框，免得菜单太长
  const sel = document.createElement('select'), o0 = document.createElement('option'); o0.textContent = `${g}（${groups[g].length}）`; o0.value = ''; sel.appendChild(o0);
  for (const id of groups[g]) { const o = document.createElement('option'); o.value = id; o.textContent = PLAYS[id].title + (PLAYS[id].sub ? '·' + PLAYS[id].sub : ''); if (id === PLAY_ID) o.selected = true; sel.appendChild(o); }
  sel.onchange = () => { if (sel.value) location.search = '?play=' + sel.value; };
  $('#plays').appendChild(sel);
}

let T = 0, playing = false, lastT = 0;
const FREE = [];

function setup() {
  // 脱手/折断的道具：先把它在脱离一刻的世界位姿算出来，之后它就是个自由落体的刚体
  (ST.free || []).forEach(f => {
    const c = castById[f.actor || CAST[0].id], t0 = f.t - .001;
    c.pose(c.rig.at(t0), t0, c.pp);
    const M = L.actors.getCTM().inverse().multiply(c.pp.gs[f.bone].getCTM());
    const g = S('g', { style: 'display:none' }, L.actors, c.pp.gs[f.bone].innerHTML);
    const p = new DOMPoint(f.c[0], f.c[1]).matrixTransform(M);
    const ang0 = Math.atan2(M.d, M.c) * 180 / Math.PI;
    const rotTotal = f.dir > 0 ? 540 - ang0 : -540 - ang0;
    const floor = GROUND - 6, grav = 1500, vx = f.v[0], vy = f.v[1];
    const td = (-vy + Math.sqrt(vy * vy + 2 * grav * Math.max(1, floor - p.y))) / grav;
    FREE.push({ f, c, M, g, p, rotTotal, floor, grav, vx, vy, td });
  });
}

/* ---------- 通用特效：尘土 / 打击 / 落叶 ---------- */
function drawFx(list, t) {
  let s = '';
  for (const e of list || []) {
    const d = t - e.t; if (d < 0) continue;
    if (e.k === 'dust' && d < 1.2) {
      const u = d / 1.2, sc = e.s || 1;
      for (let i = 0; i < 8; i++) {
        const dir = i < 4 ? -1 : 1, a = (i % 4) / 3, dx = dir * (30 + 120 * a) * EASE.out3(u) * sc, r = (12 + 22 * a) * (.6 + u) * sc;
        s += `<ellipse class="dust" cx="${(e.x + dx).toFixed(1)}" cy="${(e.y - 6 - 22 * u * (1 - a) - 6).toFixed(1)}" rx="${(r * 1.3).toFixed(1)}" ry="${(r * .8).toFixed(1)}" style="fill:#e6c48a;fill-opacity:${(.55 * (1 - u)).toFixed(2)}"/>`;
      }
    } else if (e.k === 'hit' && d < .38) {
      const u = d / .38, r0 = e.r * .25 + e.r * .5 * u, r1 = e.r * (.55 + .9 * u);
      let p = '';
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .3; p += `M${(e.x + r0 * Math.cos(a)).toFixed(1)},${(e.y + r0 * Math.sin(a)).toFixed(1)} L${(e.x + r1 * Math.cos(a)).toFixed(1)},${(e.y + r1 * Math.sin(a)).toFixed(1)} `; }
      s += `<path class="hit" d="${p}" style="stroke-width:${(5 * (1 - u) + 1).toFixed(1)};opacity:${(1 - u * .5).toFixed(2)}"/>`;
    } else if (e.k === 'leaves' && d < 4.5) {
      const GY = GROUND;
      for (let i = 0; i < e.n; i++) {
        const x0 = e.x - 70 + rnd(i * 3 + 1) * 160, y0 = e.y - 20 + rnd(i * 3 + 2) * 70, ph = rnd(i * 3 + 3) * TAU;
        const delay = rnd(i + 40) * .5, dd = d - delay; if (dd < 0) continue;
        let y = y0 + 40 * dd + 140 * dd * dd;
        const x = x0 + 30 * Math.sin(dd * 3 + ph) + (rnd(i + 9) - .3) * 60 * dd;
        if (y > GY + 30) y = GY + 30;
        const fade = y >= GY + 30 ? clamp(1 - (d - 3.2) / 1.3) : 1;
        s += `<path class="leaf" d="M0,0 Q4,-9 0,-20 Q-4,-9 0,0 Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(dd * 180 * (rnd(i + 5) - .5) + ph * 20).toFixed(0)})" style="opacity:${fade.toFixed(2)}"/>`;
      }
    }
  }
  return s;
}

/* ---------- 叠层：标题 / 字幕（带说话人）/ 招式名 / 终 ---------- */
let capKey = null;
function hud(t) {
  el.title.style.opacity = bump(t, .2, 1.4, 2.4, 3.6);
  let c = null; for (const k of ST.caps) if (t >= k[0] && t <= k[1]) c = k;
  if (c) {
    if (capKey !== c) {
      capKey = c; el.cap.replaceChildren();
      if (c[3]) { const w = document.createElement('span'); w.className = 'who'; w.textContent = c[3] + '：'; el.cap.appendChild(w); }
      el.cap.appendChild(document.createTextNode(c[2]));
    }
    el.cap.style.opacity = clamp(Math.min((t - c[0]) / .35, (c[1] - t) / .35));
  } else el.cap.style.opacity = 0;
  let m = null; for (const k of ST.moves) if (t >= k[0] && t <= k[1]) m = k;
  if (m) {
    if (el.move.dataset.text !== m[2]) vtext(el.move, m[2]);
    const u = (t - m[0]) / (m[1] - m[0]);
    el.move.style.opacity = clamp(Math.min(u / .08, (1 - u) / .2));
    el.move.style.transform = `scale(${(1 + .35 * (1 - EASE.out3(clamp(u / .12)))).toFixed(3)})`;
  } else el.move.style.opacity = 0;
  el.end.style.opacity = bump(t, ST.endAt, ST.endAt + 1.5, 1e8, 1e9);
}

function render(t) {
  const SP = ST.stage ? ST.stage.at(t) : null;
  let cur = SCENE_TL[0][1]; for (const [ts, n] of SCENE_TL) if (t >= ts) cur = n;
  showScene(cur);
  for (const c of CAST) {
    const P = c.rig.at(t); c.pose(P, t, c.pp);
    if (c.layer) { const want = L[c.layer(P)]; if (c.wrap.parentNode !== want) want.appendChild(c.wrap); }
  }
  FREE.forEach(o => { o.c.pp.gs[o.f.bone].style.display = t >= o.f.t ? 'none' : ''; });
  if (SC[cur].spec.animate) SC[cur].spec.animate(t, ST, SC[cur].refs, SP);
  shade.setAttribute('opacity', SP ? clamp((1 - SP.light) * .62 + SP.dark).toFixed(3) : 0);
  let dx = 0, dy = 0;
  for (const s of ST.shakes) if (t >= s.t) { const d = t - s.t, a = s.a * Math.exp(-d / (s.k || .22)); if (a > .05) { dx += a * Math.sin(d * 63); dy += a * .7 * Math.cos(d * 51); } }
  cam.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
  vig.setAttribute('opacity', (.92 + .08 * Math.sin(t * 7.3) * Math.sin(t * 2.9)).toFixed(3));
  FREE.forEach(o => {
    if (t < o.f.t) { o.g.style.display = 'none'; return; }
    const d = Math.min(t - o.f.t, o.td), M = o.M;
    const px = o.vx * d, py = o.vy * d + .5 * o.grav * d * d, rr = o.rotTotal * d / o.td;
    o.g.style.display = '';
    o.g.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${rr.toFixed(1)} ${o.p.x.toFixed(1)} ${o.p.y.toFixed(1)}) matrix(${M.a} ${M.b} ${M.c} ${M.d} ${M.e} ${M.f})`);
  });
  L.fx.innerHTML = drawFx(ST.fx, t) + (ST.extraFx ? ST.extraFx(t) : '');
  hud(t);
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
  document.title = err ? 'ERR ' + err.split('\n').slice(0, 3).join(' | ') : `OK ${n}` + (ST.warnings && ST.warnings.length ? ` 警告${ST.warnings.length}` : '');
} else requestAnimationFrame(frame);
