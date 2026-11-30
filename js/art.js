/* 美术：武松、老虎。全部是手写 SVG 路径，坐标为"木偶本地坐标"（脚底 y=0，面朝 +x，y 向下为正）。场景在 scenes.js。 */

/* ---------- 小工具 ---------- */
// 平移路径（仅支持 M L C Q Z 的绝对坐标）
function sh(d, dx, dy = 0) {
  const tk = d.match(/[A-Za-z]|-?\d*\.?\d+/g);
  let out = '', i = 0, n = 0;
  for (const t of tk) {
    if (/[A-Za-z]/.test(t)) { out += t + ' '; n = 0; continue; }
    const v = parseFloat(t);
    out += (n % 2 === 0 ? v + dx : v + dy) + ' ';
    n++;
  }
  return out;
}
const P = (d, cls, extra = '') => `<path class="${cls}" d="${d}" ${extra}/>`;
const circ = (cx, cy, r) => `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z `;
const dots = (x0, y0, x1, y1, n, r) => {
  let s = '';
  for (let i = 0; i < n; i++) { const u = n === 1 ? .5 : i / (n - 1); s += circ(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, r); }
  return s;
};
// 圆角管：从 (x0,y0) 到 (x1,y1)，两端宽 w0 w1
function tube(x0, y0, x1, y1, w0, w1) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const a1 = [x0 + nx * w0 / 2, y0 + ny * w0 / 2], a2 = [x0 - nx * w0 / 2, y0 - ny * w0 / 2];
  const b1 = [x1 + nx * w1 / 2, y1 + ny * w1 / 2], b2 = [x1 - nx * w1 / 2, y1 - ny * w1 / 2];
  const f = v => v.map(q => q.toFixed(1)).join(',');
  return `M${f(a1)} L${f(b1)} A${w1 / 2},${w1 / 2} 0 0 0 ${f(b2)} L${f(a2)} A${w0 / 2},${w0 / 2} 0 0 0 ${f(a1)} Z`;
}
// 松针团（扇贝边的平底圆顶）
function cluster(cx, cy, rx, ry, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)} `;
  for (let i = 1; i <= n; i++) {
    const [x, y] = pts[i], [px, py] = pts[i - 1], r = Math.hypot(x - px, y - py) * 0.62;
    d += `A${r.toFixed(1)},${r.toFixed(1)} 0 0 1 ${x.toFixed(1)},${y.toFixed(1)} `;
  }
  d += `Q${cx},${cy + ry * .55} ${cx - rx},${cy} Z`;
  return d;
}
function clusterDecor(cx, cy, rx, ry) {   // 针叶放射刻线
  let s = '';
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + Math.PI * (i + .5) / 9, x0 = cx + rx * .35 * Math.cos(a), y0 = cy + ry * .35 * Math.sin(a) + 6;
    s += `M${x0.toFixed(1)},${y0.toFixed(1)} L${(cx + rx * .8 * Math.cos(a)).toFixed(1)},${(cy + ry * .8 * Math.sin(a) + 3).toFixed(1)} `;
  }
  return P(s, 'ln1');
}

/* ====================================================================
   武松（短打、英雄巾，右手持哨棒）
==================================================================== */
const WU_PIVOT = {
  hipN: [3, -146], hipF: [-3, -146], kneeN: [3, -80], kneeF: [-3, -80], ankN: [3, -18], ankF: [-3, -18],
  neck: [0, -240], shoulder: [1, -228], elbow: [1, -172], wrist: [3, -110],
};
const thigh = dx => P(sh('M -11,-150 L 12,-150 C 14,-120 12,-98 10,-82 C 6,-72 -8,-72 -10,-82 C -12,-100 -12,-125 -11,-150 Z', dx), 'blu');
const shin = dx => P(sh('M -8,-82 C -8,-74 8,-74 8,-82 L 6,-24 L -5,-24 Z', dx), 'blu')
  + P(sh('M -7,-70 L 7,-66 M -7,-60 L 7,-56 M -6,-50 L 6,-46 M -6,-40 L 6,-36', dx), 'ln1');
const boot = dx => P(sh('M -7,-28 L 8,-28 L 8,-19 C 20,-17 31,-13 32,-5 L 32,0 L -10,0 L -10,-12 Z', dx), 'blk')
  + P(sh('M -7,-26 L 8,-26', dx), 'tr', 'style="stroke-width:2"');

const WU = [
  { id: 'legF', parent: 'root', pivot: WU_PIVOT.hipF, z: -4, far: 1, shapes: [thigh(-3)] },
  { id: 'shinF', parent: 'legF', pivot: WU_PIVOT.kneeF, z: 1, shapes: [shin(-3)] },
  { id: 'footF', parent: 'shinF', pivot: WU_PIVOT.ankF, z: 1, shapes: [boot(-3)] },
  { id: 'legN', parent: 'root', pivot: WU_PIVOT.hipN, z: -3, shapes: [thigh(3)] },
  { id: 'shinN', parent: 'legN', pivot: WU_PIVOT.kneeN, z: 1, shapes: [shin(3)] },
  { id: 'footN', parent: 'shinN', pivot: WU_PIVOT.ankN, z: 1, shapes: [boot(3)] },

  { id: 'torso', parent: 'root', pivot: [0, -146], z: 0, shapes: [
    P('M -8,-246 L 9,-246 L 12,-230 L -10,-230 Z', 'sk'),
    // 短打上衣
    P('M -16,-236 C -10,-241 8,-241 13,-236 L 22,-222 C 26,-200 23,-172 20,-150 L 32,-98 L 23,-93 L 11,-100 L 1,-91 L -12,-100 L -22,-92 L -31,-100 L -20,-150 C -24,-180 -26,-212 -16,-236 Z'
      + dots(1, -214, 8, -170, 5, 2.6) + dots(-22, -112, 26, -112, 6, 3.2), 'red'),
    P('M 13,-236 L 22,-222 C 26,-200 23,-172 20,-150', 'tr'),
    P('M 32,-98 L 23,-93 L 11,-100 L 1,-91 L -12,-100 L -22,-92 L -31,-100', 'tr', 'style="stroke-width:2.6"'),
    // 腰带与垂带
    P('M -21,-157 L 22,-157 L 23,-142 L -22,-142 Z', 'ylw'),
    P(circ(2, -149.5, 5), 'rd2'),
    P('M 13,-145 L 27,-116 L 21,-112 L 9,-141 Z', 'ylw'),
    P('M -2,-142 L 4,-118 L -2,-116 L -8,-141 Z', 'ylw'),
  ] },

  // 后手（亮相时作剑指）
  { id: 'armF', parent: 'torso', pivot: WU_PIVOT.shoulder, z: -1, far: 1, shapes: [
    P('M -8,-232 C 4,-238 15,-232 14,-220 L 12,-176 C 12,-168 -6,-168 -8,-176 Z', 'red'),
    P('M -6,-196 L 12,-196', 'tr') ] },
  { id: 'foreF', parent: 'armF', pivot: WU_PIVOT.elbow, z: 1, far: 1, shapes: [
    P('M -8,-176 C -8,-168 12,-168 12,-176 L 10,-132 L -6,-132 Z', 'red'),
    P('M -6,-138 L 10,-138 L 9,-124 L -5,-124 Z', 'grn'),
    P('M -5,-124 L 8,-124 C 14,-120 14,-104 8,-100 C 0,-97 -8,-102 -6,-112 Z', 'sk'),
    '<g class="fing">' + P('M 4,-100 L 6,-82 L 9,-82 L 9,-102', 'sk') + '</g>'   // 食指（亮相时才伸出，打拳时是拳头）
  ] },

  { id: 'head', parent: 'torso', pivot: WU_PIVOT.neck, z: 1, shapes: [
    P('M -20,-266 C -34,-276 -30,-300 -8,-302 L 10,-296 L -10,-276 Z', 'blk'),
    P('M -17,-283 C -8,-294 12,-294 18,-284 L 18,-277 L 16,-274 L 27,-263 L 21,-259 L 23,-254 L 19,-252 L 22,-248 L 18,-243 L 14,-238 L -3,-238 L -10,-244 L -17,-254 L -20,-268 Z'
      + 'M 3,-273 Q 8,-277.5 13,-274 Q 8,-269.5 3,-273 Z', 'sk'),
    P('M 1,-280 Q 9,-285 17,-280', 'ln3'),
    P('M -4,-268 C -10,-270 -11,-259 -5,-258', 'ln'),
    P('M 20,-252 L 14,-251.5', 'ln'),
    P('M 6,-244 C 2,-243 -2,-245 -5,-249', 'ln1'),
    // 英雄巾
    P('M 19,-285 L 17,-278 C 6,-283 -8,-281 -19,-269 L -23,-278 C -10,-291 6,-294 19,-285 Z', 'red'),
    P(circ(13, -284, 2.8), 'ylw'),
  ] },
  { id: 'tails', parent: 'head', pivot: [-22, -274], z: -1, shapes: [
    P('M -22,-276 C -34,-272 -46,-262 -58,-248 L -53,-243 C -43,-254 -32,-262 -20,-270 Z', 'red'),
    P('M -22,-274 C -36,-279 -50,-277 -64,-268 L -61,-262 C -48,-268 -36,-270 -20,-268 Z', 'rd2'),
    P(circ(-22, -273, 4), 'ylw'),
  ] },

  { id: 'armN', parent: 'torso', pivot: WU_PIVOT.shoulder, z: 2, shapes: [
    P('M -8,-232 C 4,-238 15,-232 14,-220 L 12,-176 C 12,-168 -6,-168 -8,-176 Z' + dots(3, -214, 3, -190, 3, 2.4), 'red'),
    P('M -6,-196 L 12,-196', 'tr') ] },
  { id: 'foreN', parent: 'armN', pivot: WU_PIVOT.elbow, z: 1, shapes: [
    P('M -8,-176 C -8,-168 12,-168 12,-176 L 10,-132 L -6,-132 Z', 'red'),
    P('M -6,-138 L 10,-138 L 9,-124 L -5,-124 Z', 'grn'),
    P('M -5,-124 L 8,-124 C 15,-120 15,-102 8,-98 C 0,-95 -8,-100 -6,-112 Z', 'sk'),
  ] },
  // 哨棒（可折断：A 为握持段，B 为上半截；两者都能脱离手臂在世界里飞/落）
  { id: 'staffA', parent: 'foreN', pivot: WU_PIVOT.wrist, z: -1, shapes: [
    P('M -1.5,-246 L 2,-250 L 3.5,-245 L 5,-252 L 7.5,-247 L 8,-8 L -2,-8 Z', 'wood'),
    P('M -2,-120 L 8,-120 M -2,-60 L 8,-60 M -2,-190 L 8,-190', 'ln1'),
  ] },
  { id: 'staffB', parent: 'foreN', pivot: WU_PIVOT.wrist, z: -1, shapes: [
    P('M -1.5,-304 L 7.5,-304 L 7.5,-247 L 5,-252 L 3.5,-245 L 2,-250 L -1.5,-246 Z', 'wood'),
    P('M -2,-290 L 8,-290', 'ln1'),
  ] },
];

/* ====================================================================
   老虎（面朝 +x）
==================================================================== */
const TG_BODY = 'M -148,-118 C -146,-142 -112,-152 -70,-148 C -30,-145 10,-150 50,-160 C 78,-166 100,-156 108,-134 C 112,-120 108,-104 98,-96 C 84,-86 60,-80 36,-82 C -4,-85 -50,-84 -96,-82 C -132,-82 -150,-98 -148,-118 Z';
function tigerStripes() {
  let s = '';
  for (const x of [-132, -108, -84, -58, -30, -2, 24, 50, 76]) {
    s += `M ${x - 5},-170 L ${x + 6},-170 C ${x + 2},-142 ${x - 10},-122 ${x - 17},-90 C ${x - 12},-118 ${x - 6},-142 ${x - 5},-170 Z `;
  }
  return s;
}
const foreUp = dx => P(sh('M 46,-114 C 58,-126 88,-122 86,-100 L 77,-58 C 74,-49 56,-49 53,-58 Z', dx), 'org')
  + P(sh('M 50,-98 L 63,-94 L 51,-90 Z M 52,-82 L 65,-78 L 53,-74 Z', dx), 'blk', 'style="stroke:none"');
const foreLo = dx => P(sh('M 55,-62 C 57,-52 74,-52 76,-62 L 73,-18 C 84,-16 92,-8 90,0 L 56,0 C 48,0 50,-10 56,-18 Z', dx), 'org')
  + P(sh('M 57,-46 L 68,-43 L 58,-39 Z M 57,-33 L 68,-30 L 58,-26 Z', dx), 'blk', 'style="stroke:none"')
  + P(sh('M 84,-6 L 94,-4 L 86,-1 Z M 78,-2 L 88,2 L 80,3 Z', dx), 'wht', 'style="stroke-width:.8"');
const hindUp = dx => P(sh('M -136,-120 C -120,-136 -84,-128 -90,-100 L -102,-58 C -106,-46 -126,-46 -128,-56 Z', dx), 'org')
  + P(sh('M -132,-108 L -118,-104 L -131,-98 Z M -131,-92 L -116,-88 L -129,-82 Z', dx), 'blk', 'style="stroke:none"');
const hindLo = dx => P(sh('M -127,-60 C -125,-48 -106,-48 -105,-58 L -103,-18 C -92,-16 -84,-8 -86,0 L -122,0 C -130,0 -128,-10 -122,-18 Z', dx), 'org')
  + P(sh('M -124,-46 L -112,-43 L -123,-39 Z', dx), 'blk', 'style="stroke:none"')
  + P(sh('M -88,-6 L -78,-4 L -86,-1 Z M -94,-2 L -84,2 L -92,3 Z', dx), 'wht', 'style="stroke-width:.8"');
function tailSeg(x0, y0, x1, y1, w0, w1, last) {
  let s = P(tube(x0, y0, x1, y1, w0, w1), last ? 'blk' : 'org');
  if (!last) {
    const dx = x1 - x0, dy = y1 - y0;
    for (let i = 1; i <= 3; i++) {
      const u = i / 4, cx = x0 + dx * u, cy = y0 + dy * u, w = lerp(w0, w1, u) / 2, nx = -dy / Math.hypot(dx, dy), ny = dx / Math.hypot(dx, dy);
      s += P(`M ${cx + nx * w},${cy + ny * w} L ${cx - nx * w},${cy - ny * w}`, 'ln3', 'style="stroke-width:4"');
    }
  }
  return s;
}

const TG = [
  { id: 'body', parent: 'root', pivot: [0, -115], z: 0, shapes: [
    P(TG_BODY, 'org', 'style="stroke:none"'),
    '<clipPath id="tgClip"><path d="' + TG_BODY + '"/></clipPath>',
    '<g clip-path="url(#tgClip)">'
      + P('M -150,-98 C -100,-92 -50,-90 0,-92 C 40,-92 80,-92 110,-104 L 110,-60 L -150,-60 Z', 'crm')
      + P(tigerStripes(), 'blk', 'style="fill-opacity:.88;stroke:none"')
      + P(dots(-120, -134, 30, -138, 7, 3), 'crm', 'style="fill-opacity:.0"')
    + '</g>',
    P(TG_BODY, 'ln', 'style="stroke-width:2.2"'),
  ] },
  { id: 'tail1', parent: 'body', pivot: [-144, -118], z: -5, shapes: [tailSeg(-144, -118, -184, -126, 15, 13)] },
  { id: 'tail2', parent: 'tail1', pivot: [-184, -126], z: 1, shapes: [tailSeg(-184, -126, -222, -130, 13, 11)] },
  { id: 'tail3', parent: 'tail2', pivot: [-222, -130], z: 1, shapes: [tailSeg(-222, -130, -256, -128, 11, 10, true)] },

  { id: 'hindF', parent: 'body', pivot: [-94, -104], z: -4, far: 1, shapes: [hindUp(16)] },
  { id: 'hindFl', parent: 'hindF', pivot: [-99, -52], z: 1, shapes: [hindLo(16)] },
  { id: 'foreF', parent: 'body', pivot: [82, -104], z: -3, far: 1, shapes: [foreUp(16)] },
  { id: 'foreFl', parent: 'foreF', pivot: [81, -56], z: 1, shapes: [foreLo(16)] },

  { id: 'jaw', parent: 'head', pivot: [94, -126], z: -1, shapes: [
    P('M 96,-128 L 166,-128 C 168,-118 160,-108 144,-106 L 112,-107 C 100,-110 94,-120 96,-128 Z', 'crm', 'style="stroke:#2b150c;stroke-width:1.8;fill-opacity:.95"'),
    P('M 104,-128 L 152,-128 C 146,-119 122,-116 104,-122 Z', 'red', 'style="stroke:none"'),
    P('M 150,-128 L 153,-140 L 157,-128 Z M 130,-128 L 132,-135 L 135,-128 Z', 'wht', 'style="stroke-width:.9"'),
  ] },
  { id: 'head', parent: 'body', pivot: [90, -126], z: 1, shapes: [
    P('M 82,-176 C 82,-190 106,-192 108,-176 C 108,-168 100,-164 92,-164 C 84,-166 82,-170 82,-176 Z', 'org'),
    P('M 80,-150 C 86,-176 120,-184 144,-168 L 170,-150 C 178,-144 178,-132 170,-128 L 128,-126 L 92,-126 C 80,-130 76,-142 80,-150 Z'
      + 'M 122,-152 Q 134,-160 148,-149 Q 134,-146 122,-152 Z', 'org'),
    P('M 80,-146 L 68,-140 L 80,-135 L 71,-129 L 84,-127 L 80,-121 L 95,-126 Z', 'org'),
    P('M 150,-127 L 154,-115 L 158,-127 Z M 134,-127 L 137,-119 L 140,-127 Z', 'wht', 'style="stroke-width:.9"'),
    P('M 164,-147 C 172,-147 177,-138 171,-134 C 164,-134 160,-141 164,-147 Z', 'blk'),
    P('M 105,-176 L 125,-178 M 107,-169 L 127,-171 M 105,-162 L 125,-164 M 115,-179 L 115,-160', 'ln3', 'style="stroke-width:3.2"'),
    P('M 128,-176 C 136,-181 146,-176 150,-169 M 100,-150 C 104,-143 110,-139 118,-138', 'ln3', 'style="stroke-width:2.6"'),
    P('M 150,-136 L 192,-148 M 150,-132 L 194,-133 M 150,-129 L 190,-119', 'ln1'),
  ] },
  { id: 'lid', parent: 'head', pivot: [135, -153], z: 2, shapes: [
    P('M 120,-153 Q 134,-163 150,-149 Q 134,-143 120,-153 Z', 'org', 'style="stroke-width:1.2"'),
    P('M 122,-152 Q 135,-146 148,-150', 'ln3', 'style="stroke-width:2.2"')
  ] },
  { id: 'hindN', parent: 'body', pivot: [-110, -104], z: 2, shapes: [hindUp(0)] },
  { id: 'hindNl', parent: 'hindN', pivot: [-115, -52], z: 1, shapes: [hindLo(0)] },
  { id: 'foreN', parent: 'body', pivot: [66, -104], z: 3, shapes: [foreUp(0)] },
  { id: 'foreNl', parent: 'foreN', pivot: [65, -56], z: 1, shapes: [foreLo(0)] },
];

/* ---------- 把骨骼表搭成嵌套 <g> ---------- */
function buildPuppet(parentEl, bones, name) {
  const root = S('g', { id: name }, parentEl);
  const gs = { root }, piv = { root: [0, 0] };
  const byParent = {};
  bones.forEach(b => (byParent[b.parent] = byParent[b.parent] || []).push(b));
  function make(b, host) {
    const g = S('g', { class: b.far ? 'far' : '' }, host);
    gs[b.id] = g; piv[b.id] = b.pivot;
    const kids = (byParent[b.id] || []).slice().sort((a, c) => a.z - c.z);
    kids.filter(k => k.z < 0).forEach(k => make(k, g));
    g.insertAdjacentHTML('beforeend', b.shapes.join(''));
    kids.filter(k => k.z >= 0).forEach(k => make(k, g));
    return g;
  }
  (byParent.root || []).sort((a, c) => a.z - c.z).forEach(b => make(b, root));
  return { root, gs, piv };
}

