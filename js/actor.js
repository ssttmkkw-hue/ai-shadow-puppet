/* ====================================================================
   通用人形演员（"全能演员"）
   一副骨架 + 可换的头茬（脸、盔帽、髯口）+ 行头（袍、袖、靴）+ 道具。
   皮影的影人本来就是头茬和身子分开、插接替换的；这里照这个思路做成数据。
   坐标约定与武松相同：脚底 y=0，面朝 +x，y 向下。
==================================================================== */
const HU_PIVOT = WU_PIVOT;   // 与武松同一套比例：所有程式（动作）在所有人形演员上通用

const F = (d, fill, extra = '') => `<path class="pc" fill="${fill}" d="${d}" ${extra}/>`;
const FL = (d, fill, extra = '') => `<path class="pcl" fill="${fill}" d="${d}" ${extra}/>`;
const LN = (d, color = '#2b150c', w = 2, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ell = (cx, cy, rx, ry) => `M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0 Z `;

/* ---------- 头茬：脸 ---------- */
// 侧脸轮廓（男 / 女），从额头经鼻、唇到下巴，再绕回后脑
const FACE_M = 'M -17,-283 C -8,-294 12,-294 18,-284 L 18,-277 L 16,-274 L 26,-263 L 21,-259 L 22,-254 L 19,-252 L 21,-248 L 17,-243 L 13,-238 L -3,-238 L -10,-244 L -17,-254 L -20,-268 Z';
const FACE_F = 'M -17,-283 C -8,-294 12,-294 17,-284 L 18,-277 L 17,-273 L 23,-263 L 18,-260 L 19,-256 L 16,-254 L 18,-250 L 14,-245 L 8,-240 L -3,-239 L -10,-244 L -17,-254 L -20,-268 Z';
// 空脸只留下沿脸前缘的一条刻线
const PROFILE_M = 'M 18,-284 L 18,-277 L 16,-274 L 26,-263 L 21,-259 L 22,-254 L 19,-252 L 21,-248 L 17,-243 L 13,-238';
const PROFILE_F = 'M 17,-284 L 18,-277 L 17,-273 L 23,-263 L 18,-260 L 19,-256 L 16,-254 L 18,-250 L 14,-245 L 8,-240';

function faceShapes(c) {
  if (c.face.kind === 'anime') return animeFace(c);   // 现代角色（js/modern.js）
  const fem = c.fem, out = [];
  const outline = fem ? FACE_F : FACE_M, prof = fem ? PROFILE_F : PROFILE_M;
  if (c.face.kind === 'hollow') {
    // 空脸：生、旦。脸是镂空的，灯光透过来；只刻出轮廓、眉眼和唇。
    out.push(F(outline, c.face.skin, 'style="fill-opacity:.28;stroke:none"'));
    out.push(LN(prof, '#2b150c', 3.2));
    out.push(LN('M 13,-238 L -3,-238 L -10,-244', '#2b150c', 2));
    out.push(fem ? LN('M 3,-276 Q 10,-280 16,-277', '#2b150c', 1.8)                 // 柳叶眉
                 : LN('M 0,-277 Q 8,-283 17,-279', '#2b150c', 2.6));               // 剑眉
    out.push(fem ? LN('M 5,-270 Q 10,-273 15,-270 M 15,-270 L 17,-271', '#2b150c', 1.8)   // 凤眼
                 : LN('M 4,-270 Q 9,-273.5 14,-270.5', '#2b150c', 2.2));
    out.push(F(fem ? 'M 16,-255 L 19,-255 L 17,-252.5 Z' : 'M 18,-254.5 L 21,-254.5 L 19,-252 Z', '#c8281f', 'style="stroke-width:.8"'));
  } else {
    // 实脸：净。整张脸涂色，再画脸谱。
    out.push(F(outline, c.face.skin));
    const p = c.face.paint || {};
    if (p.eye) out.push(FL('M -2,-268 C 2,-280 16,-280 19,-272 L 19,-264 C 12,-262 2,-262 -2,-268 Z', p.eye));      // 眼窝
    out.push(F('M 5,-270 Q 10,-274 15,-270.5 Q 10,-267 5,-270 Z', '#f6ead0', 'style="stroke-width:1.2"'));
    out.push(F(circ(11, -270.3, 1.8), '#1a0c06', 'style="stroke:none"'));
    if (p.brow) out.push(FL('M -6,-280 C 0,-290 12,-292 19,-285 L 18,-280 C 12,-285 2,-284 -4,-276 Z', p.brow));     // 寿眉/立眉
    if (p.forehead) out.push(FL('M 8,-292 L 13,-292 L 12,-280 L 9,-280 Z', p.forehead));                              // 印堂
    if (p.cheek) out.push(LN('M -2,-258 C 4,-252 10,-250 16,-252', p.cheek, 2.2));
  }
  out.push(LN('M -4,-268 C -10,-270 -11,-259 -5,-258', '#2b150c', 2));                 // 耳
  return out;
}

/* ---------- 头茬：盔帽 / 发式 ---------- */
// 每种返回 { shapes: 头上的形状, tails: 会随重力摆的飘带/帽翅/发尾 }
const HEADWEAR = {
  // 文生巾：软巾，前低后高，脑后两条飘带
  jin: c => ({
    shapes: [
      F('M 18,-285 C 14,-298 -6,-306 -22,-298 L -34,-308 C -38,-298 -34,-284 -26,-268 L -18,-266 C -16,-277 -4,-283 18,-280 Z', c.hat),
      LN('M 17,-282 C 4,-285 -10,-282 -18,-270', '#e9b232', 2.4),
      F(circ(14, -285, 3), '#f6ead0', 'style="stroke-width:1"'),
      LN('M -22,-298 C -26,-290 -27,-280 -24,-270', '#2b150c', 1.1),
    ],
    tailPivot: [-24, -290],
    tails: [
      F('M -24,-292 C -34,-280 -40,-256 -44,-226 L -38,-224 C -34,-254 -28,-276 -20,-288 Z', c.hat),
      F('M -26,-290 C -40,-282 -50,-262 -58,-236 L -52,-232 C -46,-258 -36,-278 -22,-286 Z', c.hat2 || c.hat),
    ],
  }),
  // 旦：发髻、鬓、头面（一排泡子）、花；脑后长发尾
  dan: c => ({
    shapes: [
      F('M 17,-284 C 10,-297 -10,-303 -22,-295 C -31,-286 -31,-268 -23,-251 L -14,-253 C -16,-266 -12,-280 17,-280 Z', '#1c1210'),
      F(circ(-26, -299, 11), '#1c1210'),
      F('M -1,-273 C -6,-263 -5,-253 1,-246 L -3,-245 C -11,-253 -12,-266 -7,-275 Z', '#1c1210', 'style="stroke-width:1"'),
      F(dots(15, -283, -12, -293, 6, 2.4), '#e9e2d0', 'style="stroke-width:.8"'),
      F(circ(-10, -302, 6) + circ(-17, -306, 4.5), c.flower || '#e0548a', 'style="stroke-width:1"'),
      F(circ(-10, -302, 2), '#e9b232', 'style="stroke:none"'),
      LN('M -30,-300 L -44,-290', '#e9b232', 2.2), F(circ(-45, -289, 3), '#e9b232', 'style="stroke-width:.8"'),
    ],
    tailPivot: [-24, -272],
    tails: [F('M -26,-276 C -32,-250 -34,-210 -32,-168 L -24,-168 C -24,-210 -22,-250 -18,-272 Z', '#1c1210'),
      F(circ(-28, -196, 4.2), c.flower || '#e0548a', 'style="stroke-width:1"')],
  }),
  // 纱帽（官）：前低后高的乌纱，脑后一对帽翅
  shamao: c => ({
    shapes: [
      F('M 19,-283 C 17,-295 2,-299 -6,-297 L -8,-312 C -16,-320 -32,-316 -34,-302 L -34,-270 L -20,-266 C -18,-276 -4,-281 19,-277 Z', '#1d1512'),
      LN('M 18,-281 C 2,-286 -12,-283 -21,-271', '#e9b232', 2.6),
      F(dots(-12, -309, -28, -309, 3, 2), '#e9b232', 'style="stroke-width:.8"'),
    ],
    tailPivot: [-32, -300],
    tails: [LN('M -32,-300 L -70,-300', '#1d1512', 3), F(ell(-80, -300, 13, 7), '#1d1512'),
      LN('M -32,-298 L -60,-288', '#1d1512', 3), F(ell(-68, -285, 11, 6), '#1d1512', 'style="opacity:.75"')],
  }),
  // 扎巾（武）：硬扎巾，顶上一颗红绒球，脑后两片巾尾
  zajin: c => ({
    shapes: [
      F('M 19,-284 C 12,-300 -12,-309 -27,-298 C -33,-288 -31,-272 -23,-262 L -14,-264 C -14,-276 -4,-283 19,-279 Z', c.hat),
      LN('M 18,-281 C 4,-286 -10,-282 -18,-268', '#e9b232', 3),
      F(circ(-4, -309, 8), '#d0231a'),
      F(circ(13, -285, 3.4), '#e9b232', 'style="stroke-width:1"'),
    ],
    tailPivot: [-26, -288],
    tails: [F('M -26,-292 L -48,-262 L -40,-258 L -22,-284 Z', c.hat), F('M -28,-286 L -58,-270 L -54,-262 L -24,-278 Z', c.hat2 || c.hat)],
  }),
};

/* ---------- 髯口 ---------- */
const BEARD = {
  san: col => [F('M 13,-256 C 22,-255 25,-247 23,-236 C 22,-212 20,-192 17,-172 L 9,-176 C 10,-196 8,-220 4,-244 Z', col),
    LN('M 12,-240 L 14,-188 M 17,-238 L 18,-186', '#000', 1, 'style="opacity:.4"')],
  man: col => [F('M 22,-260 C 30,-252 30,-240 28,-228 C 26,-206 24,-186 20,-162 L -2,-170 C -2,-196 -6,-222 -6,-246 C 2,-253 12,-258 22,-260 Z', col),
    LN('M 6,-238 L 6,-180 M 14,-240 L 14,-176 M 21,-238 L 20,-172', '#000', 1, 'style="opacity:.35"')],
};

/* ---------- 道具（握在近手，绕腕转，参数 pr） ---------- */
const PROPS = {
  fan: [F('M 1,-108 L 8,-108 L 7,-46 L 3,-46 Z', '#f3e1b0'), LN('M 2,-100 L 7,-100 M 3,-60 L 7,-60', '#7a4a1c', 1.2), F(circ(5, -44, 2.5), '#c8281f', 'style="stroke-width:.8"')],
  sword: [F('M 0,-118 L 7,-118 L 7,-102 L 0,-102 Z', '#6a3b22'), F('M -6,-102 L 13,-102 L 13,-97 L -6,-97 Z', '#e9b232'),
    F('M 1.5,-97 L 5.5,-97 L 5.5,-12 L 3.5,-4 L 1.5,-12 Z', '#e8eef0'), LN('M 3.5,-118 C 0,-128 -6,-134 -8,-146', '#c8281f', 2.4)],
  whip: [F('M 1,-118 L 6,-118 L 5,-30 L 2,-30 Z', '#a8622e'), F('M 3.5,-82 L 10,-76 L 3.5,-70 L -3,-76 Z M 3.5,-60 L 10,-54 L 3.5,-48 L -3,-54 Z', '#d0231a', 'style="stroke-width:1"')],
};

/* ---------- 行当预设：身段（站姿/手位）、步幅、比例、默认行头 ---------- */
const ROLES = {
  生: { s: 1.12, stride: 120, gait: .8, speed: 170,
    face: { kind: 'hollow', skin: '#f2d2a0' }, head: 'jin', hat: '#2a5392', hat2: '#244a84',
    robe: { top: '#5a8fc8', bottom: '#5a8fc8', trim: '#e9b232', hem: -16, belt: 'sash', pattern: 'dots' }, sleeve: '#f6ead0', sleeveLen: 52,
    legs: '#2a2f45', shoe: 'boot', prop: 'fan', pr: -80,
    rest: { lean: 0, head: 0, shN: 22, elN: 74, shF: 6, elF: 22, thN: 2, thF: -2 } },
  旦: { s: 1.06, stride: 64, gait: .55, speed: 120, fem: 1,
    face: { kind: 'hollow', skin: '#f6dcb4' }, head: 'dan',
    robe: { top: '#d9607e', bottom: '#3f8f73', trim: '#f6ead0', hem: -4, belt: 'ribbon', pattern: 'tuan' }, sleeve: '#f6ead0', sleeveLen: 96,
    legs: '#d9607e', shoe: 'small', prop: null,
    rest: { lean: 3, head: 5, shN: 16, elN: 66, shF: 18, elF: 62 } },
  老生: { s: 1.14, stride: 110, gait: .75, speed: 150,
    face: { kind: 'hollow', skin: '#ecc897' }, head: 'shamao', beard: { kind: 'san', color: '#1d1512' },
    robe: { top: '#b52a22', bottom: '#b52a22', trim: '#e9b232', hem: -16, belt: 'yudai', pattern: 'buzi' }, sleeve: '#f6ead0', sleeveLen: 70,
    legs: '#1d1512', shoe: 'boot', prop: null,
    rest: { lean: -2, head: -2, shN: 10, elN: 42, shF: 6, elF: 20, thN: 3, thF: -3 } },
  净: { s: 1.2, stride: 140, gait: 1, speed: 160,
    face: { kind: 'solid', skin: '#2a2220', paint: { eye: '#f6ead0', brow: '#f6ead0', forehead: '#c8281f' } },
    head: 'zajin', hat: '#1d1512', hat2: '#3a2a22', beard: { kind: 'man', color: '#1d1512' },
    robe: { top: '#2f7d5a', bottom: '#2f7d5a', trim: '#e9b232', hem: -20, belt: 'yudai', pattern: 'tuan' }, sleeve: null,
    legs: '#1d1512', shoe: 'boot', prop: null,
    rest: { lean: -4, head: -3, shN: 8, elN: 50, shF: 12, elF: 46, thN: 8, knN: 6, thF: -10, knF: 6 } },
};

// 合并：行当预设 ← 角色覆盖（robe 等对象做一层浅合并）
function roleCfg(spec) {
  const base = ROLES[spec.role];
  if (!base) throw new Error(`未知行当 ${spec.role}（可用：${Object.keys(ROLES).join('、')}）`);
  const c = { ...base, ...spec };
  for (const k of ['robe', 'face', 'rest', 'hair', 'top', 'bottom']) if (base[k] || spec[k]) c[k] = { ...base[k], ...(spec[k] || {}) };
  if (spec.beard === null) c.beard = null;
  return c;
}

/* ---------- 把配置搭成骨骼表 ---------- */
function makeHumanBones(c) {
  return assembleBones(c, c.outfit === 'modern' ? modernParts(c) : robeParts(c));
}

// 戏服（袍、宽袖、靴）的各块皮
function robeParts(c) {
  const R = c.robe;
  const hs = c.handSkin || (c.face.kind === 'hollow' ? c.face.skin : '#ecc48f');   // 手、颈的肤色（实脸角色的脸是画的，手不是）
  const thigh = dx => F(sh('M -10,-150 L 11,-150 C 13,-120 11,-98 9,-82 C 6,-73 -7,-73 -9,-82 C -11,-100 -11,-125 -10,-150 Z', dx), c.legs);
  const shin = dx => F(sh('M -7,-84 C -7,-74 7,-74 7,-84 L 6,-22 L -5,-22 Z', dx), c.legs);
  const shoe = dx => c.shoe === 'boot'
    ? F(sh('M -8,-30 L 8,-30 L 9,-15 C 17,-14 25,-12 27,-8 L 27,-14 L -10,-14 Z', dx), '#1d1512') + F(sh('M -11,-14 L 28,-14 L 29,0 L -11,0 Z', dx), '#f6ead0', 'style="stroke-width:1.6"')
    : F(sh('M -6,-16 L 6,-16 C 14,-12 21,-7 23,0 L -7,0 Z', dx), c.legs) + F(circ(22 + dx, -4, 3.2), '#e9b232', 'style="stroke-width:.8"');

  // 下摆：上段（腰→膝）随大腿，下段（膝→底边）跪/坐时会折
  const H = R.hem, mid = -88;
  const holes = R.pattern === 'tuan' ? tuanhua(2, (mid + H) / 2 - 4, 12, 6) : R.pattern === 'dots' ? dots(-14, (mid + H) / 2, 18, (mid + H) / 2, 4, 2.6) : '';
  const skirtUp = F('M -23,-162 L 23,-162 C 25,-132 27,-108 29,-84 L -27,-84 C -25,-108 -24,-132 -23,-162 Z', R.bottom)
    + LN('M 20,-152 L 26,-86', '#1f0e07', 1.2, 'style="opacity:.6"');
  const hem = F(`M -28,-92 L 30,-92 C 32,-62 35,-36 37,${H} L -33,${H} C -32,-36 -30,-62 -28,-92 Z ${holes}`, R.bottom)
    + F(`M -32.6,${H - 9} L 36.6,${H - 9} L 37,${H} L -33,${H} Z`, R.trim, 'style="stroke-width:1.4"')
    + LN(`M 26,-90 L 32,${H - 10}`, '#1f0e07', 1.2, 'style="opacity:.6"');

  // 上身
  const top = [
    F('M -8,-246 L 9,-246 L 11,-230 L -9,-230 Z', hs),
    F('M -17,-237 C -10,-242 8,-242 14,-237 L 23,-222 C 27,-200 25,-178 23,-160 L 24,-148 L -24,-148 L -23,-160 C -26,-186 -27,-214 -17,-237 Z', R.top),
    F('M -10,-239 L 7,-242 L 11,-236 L -5,-232 Z', '#f6ead0', 'style="stroke-width:1.2"'),            // 护领
    LN('M -4,-236 C 2,-224 8,-212 17,-202', R.trim, 3.2),                                                // 交领
  ];
  if (R.pattern === 'buzi') top.push(F('M -14,-212 L 12,-212 L 12,-184 L -14,-184 Z ' + tuanhua(-1, -198, 9, 6), '#e9b232', 'style="stroke-width:1.4"'));   // 补子
  if (R.belt === 'yudai') top.push(F('M -28,-170 L 34,-176 L 36,-162 L -26,-156 Z', '#e9b232', 'style="stroke-width:1.6"'), F(dots(-18, -162.5, 28, -167.5, 6, 2.3), '#c8281f', 'style="stroke-width:.8"'));
  if (R.belt === 'sash') top.push(F('M -23,-163 L 24,-163 L 24,-155 L -23,-155 Z', R.trim, 'style="stroke-width:1.4"'));
  if (R.belt === 'ribbon') top.push(F('M -23,-164 L 23,-164 L 23,-154 L -23,-154 Z', R.trim, 'style="stroke-width:1.4"'));
  if (c.back === 'thorns') top.push(LN('M -22,-206 L 22,-196 M -22,-178 L 23,-170', '#7a5a2a', 3.2));   // 绑荆条的绳

  // 臂：宽袖
  const upper = F('M -10,-234 C 4,-240 17,-234 16,-220 L 16,-176 C 16,-166 -8,-166 -10,-176 Z', R.top);
  const fore = F('M -10,-178 C -10,-168 16,-168 16,-178 L 18,-128 L -12,-128 Z', R.top)
    + F('M -12,-133 L 18,-133 L 18,-123 L -12,-123 Z', c.sleeve ? '#f6ead0' : R.trim, 'style="stroke-width:1.4"');
  const sleeveShape = L => F(`M -12,-128 L 18,-128 C 20,-110 22,${-128 + L * .6} 20,${-128 + L} C 8,${-128 + L + 7} -4,${-128 + L + 4} -14,${-128 + L - 2} C -15,${-128 + L * .5} -13,-112 -12,-128 Z`, c.sleeve, 'style="fill-opacity:.82;stroke-width:1.4"')
    + LN(`M 2,-124 C 4,${-128 + L * .4} 3,${-128 + L * .7} 2,${-128 + L}`, '#7a6a50', 1, 'style="opacity:.5"');
  return { hs, thigh, shin, shoe, skirtUp, hem, top, upper, fore, sleeveShape };
}

// 组装：所有人形演员共用同一副骨架，只换每块皮的形状
const HANDS_BIG = ['M -4,-124 L 9,-124 C 14,-118 13,-106 8,-102 C 2,-99 -5,-103 -5,-112 Z',
  'M -4,-124 L 9,-124 C 13,-118 13,-110 10,-105 L 10,-86 L 6,-86 L 5,-104 C -3,-104 -6,-112 -4,-124 Z',
  'M -6,-124 L 10,-124 C 16,-120 16,-106 9,-102 C 1,-98 -7,-103 -6,-114 Z'];
function assembleBones(c, { hs, thigh, shin, shoe, skirtUp, hem, top, upper, fore, sleeveShape, handPaths }) {
  const PV = HU_PIVOT, HP = handPaths || HANDS_BIG;
  // 手有三种：0 自然、1 剑指、2 拳
  const hands = k => `<g class="h${k}0">${F(HP[0], hs)}</g>`
    + `<g class="h${k}1" style="display:none">${F(HP[1], hs)}</g>`
    + `<g class="h${k}2" style="display:none">${F(HP[2], hs)}${LN('M 2,-118 L 8,-118 M 2,-113 L 8,-113', '#2b150c', 1)}</g>`;
  const hw = HEADWEAR[c.head](c);
  const bones = [
    { id: 'legF', parent: 'root', pivot: PV.hipF, z: -5, far: 1, shapes: [thigh(-3)] },
    { id: 'shinF', parent: 'legF', pivot: PV.kneeF, z: 1, shapes: [shin(-3)] },
    { id: 'footF', parent: 'shinF', pivot: PV.ankF, z: 1, shapes: [shoe(-3)] },
    { id: 'legN', parent: 'root', pivot: PV.hipN, z: -4, shapes: [thigh(3)] },
    { id: 'shinN', parent: 'legN', pivot: PV.kneeN, z: 1, shapes: [shin(3)] },
    { id: 'footN', parent: 'shinN', pivot: PV.ankN, z: 1, shapes: [shoe(3)] },
    { id: 'skirt', parent: 'root', pivot: [0, -156], z: -2, shapes: [skirtUp] },
    { id: 'hem', parent: 'skirt', pivot: [0, -88], z: 1, shapes: [hem] },
    { id: 'torso', parent: 'root', pivot: [0, -146], z: 0, shapes: top },
    { id: 'armF', parent: 'torso', pivot: PV.shoulder, z: -2, far: 1, shapes: [upper] },
    { id: 'foreF', parent: 'armF', pivot: PV.elbow, z: 1, far: 1, shapes: [fore, hands('F')] },
    { id: 'head', parent: 'torso', pivot: PV.neck, z: 1, shapes: [...faceShapes(c), ...hw.shapes] },
    { id: 'tails', parent: 'head', pivot: hw.tailPivot, z: -1, shapes: hw.tails },
    { id: 'armN', parent: 'torso', pivot: PV.shoulder, z: 3, shapes: [upper] },
    { id: 'foreN', parent: 'armN', pivot: PV.elbow, z: 1, shapes: [fore, hands('N')] },
  ];
  if (hw.front) bones.push({ id: 'braid', parent: hw.front.parent || 'head', pivot: hw.front.pivot, z: 4, shapes: hw.front.shapes });   // 垂在胸前的辫子：画在近侧手臂之上
  if (c.sleeve) {
    bones.push({ id: 'sleeveF', parent: 'foreF', pivot: [3, -126], z: -1, far: 1, shapes: [sleeveShape(c.sleeveLen)] });
    bones.push({ id: 'sleeveN', parent: 'foreN', pivot: [3, -126], z: -1, shapes: [sleeveShape(c.sleeveLen)] });
  }
  if (c.beard) bones.push({ id: 'beard', parent: 'head', pivot: [17, -254], z: 2, shapes: BEARD[c.beard.kind](c.beard.color) });
  if (c.prop) bones.push({ id: 'prop', parent: 'foreN', pivot: PV.wrist, z: -2, shapes: PROPS[c.prop] });
  if (c.back === 'thorns') {
    let s = '';
    for (const [x0, y0, x1, y1] of [[-24, -150, -34, -300], [-18, -152, -14, -306], [-30, -156, -46, -286]]) {
      s += LN(`M${x0},${y0} L${x1},${y1}`, '#6b4a22', 5);
      for (let u = .15; u < .95; u += .14) { const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; s += LN(`M${x.toFixed(1)},${y.toFixed(1)} l-6,-5 M${x.toFixed(1)},${(y - 6).toFixed(1)} l6,-5`, '#6b4a22', 1.6); }
    }
    bones.push({ id: 'back', parent: 'torso', pivot: [-20, -200], z: -3, shapes: [s] });
  }
  return bones;
}

/* ---------- 参数（与武松同一套约定：肢体"向前为正"，躯干/头"前倾为正"） ---------- */
const HU_DEF = { x: -400, y: 0, face: 1, s: 1.12, walk: 0, lean: 0, head: 0,
  thN: 0, knN: 0, thF: 0, knF: 0, foot: 0, shN: 0, elN: 0, shF: 0, elF: 0,
  slN: 0, slF: 0, hN: 0, hF: 0, pr: 0, dip: 0, tilt: 0, talk: 0, shake: 0, eyes: 0, blush: 0 };

function initHuman(pp) {
  pp.hand = { N: [0, 1, 2].map(i => pp.root.querySelector('.hN' + i)), F: [0, 1, 2].map(i => pp.root.querySelector('.hF' + i)) };
  pp.handNow = { N: 0, F: 0 };
  pp.eyeO = pp.root.querySelector('.eyeO'); pp.eyeC = pp.root.querySelector('.eyeC'); pp.eyeShut = false;
  pp.blush = pp.root.querySelector('.blush');
}

const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

function rigHuman(P, t, pp, c) {
  const rot = rotator(pp), fs = P.face >= 0 ? 1 : -1, g = c.gait, seed = c.seed || 0;
  const ph = TAU * fs * P.x / c.stride, sn = Math.sin(ph), cs = Math.cos(ph);
  const w = P.walk * g, A = 24 * w, K = 40 * w;
  const thN = P.thN + A * sn, thF = P.thF - A * sn;
  const knN = P.knN + K * Math.max(0, cs) + 6 * w, knF = P.knF + K * Math.max(0, -cs) + 6 * w;
  rot('legN', -thN); rot('shinN', knN); rot('footN', thN - knN + P.foot - 10 * w * Math.max(0, cs));
  rot('legF', -thF); rot('shinF', knF); rot('footF', thF - knF + P.foot - 10 * w * Math.max(0, -cs));

  // 袍子下摆：上段跟大腿的平均角度走一半；下段在跪/坐时折到小腿方向
  const avTh = (thN + thF) / 2, avKn = (knN + knF) / 2;
  const skirtR = -.5 * avTh + .25 * (knN - knF) * .2;
  const fold = avKn - Math.max(0, avTh);
  const hemW = smooth(20, 70, fold) * fold * .22 + 2.5 * w * Math.sin(ph * 2) + .8 * Math.sin(TAU * .4 * t + seed);   // 跪时略向后折，其余被地面裁掉
  rot('skirt', skirtR); rot('hem', hemW - skirtR);

  const shk = P.shake * Math.sin(TAU * 7 * t), shk2 = P.shake * Math.sin(TAU * 5.3 * t + 1);
  const idle = .9 * Math.sin(TAU * .3 * t + seed);
  const tor = P.lean + 2 * w * sn + idle + 1.6 * shk;
  rot('torso', tor);
  const talk = P.talk * (2.4 * Math.sin(TAU * 2.3 * t + seed) + 1.5 * Math.sin(TAU * 1.13 * t + 1));
  const hd = P.head + talk + 1.2 * Math.sin(TAU * .27 * t + 1 + seed) + 2.2 * shk2;
  { const [hx, hy] = pp.piv.head;
    pp.gs.head.setAttribute('transform', `rotate(${hd.toFixed(2)} ${hx} ${hy}) translate(${hx} ${hy}) scale(1.2) translate(${-hx} ${-hy})`); }

  const sw = 7 * w * sn;
  const aN = -(P.shN + sw), aF = -(P.shF - sw);
  rot('armN', aN); rot('foreN', -P.elN); rot('armF', aF); rot('foreF', -P.elF);
  for (const k of ['N', 'F']) {
    const want = clamp(Math.round(P['h' + k]), 0, 2);
    if (pp.handNow[k] !== want) { pp.hand[k].forEach((e, i) => { if (e) e.style.display = i === want ? '' : 'none'; }); pp.handNow[k] = want; }
  }
  // 重力：水袖、髯口、飘带都想朝下垂（在木偶本地坐标里算，翻面不影响），再加一点滞后摆动
  const base = fs * P.tilt + tor;
  const gk = 1 - .85 * smooth(20, 80, Math.abs(P.tilt));      // 躺倒时不再强行下垂（否则会插进地里）
  const lagN = 5 * Math.sin(TAU * .7 * t + seed) + 6 * w * Math.cos(ph), lagF = 5 * Math.sin(TAU * .7 * t + 2 + seed) - 6 * w * Math.cos(ph);
  if (pp.gs.sleeveN) rot('sleeveN', -(base + aN - P.elN) * .92 * gk + lagN + P.slN);
  if (pp.gs.sleeveF) rot('sleeveF', -(base + aF - P.elF) * .92 * gk + lagF + P.slF);
  const headW = base + hd;
  rot('tails', -headW * .8 * gk + 4 * Math.sin(TAU * .9 * t + seed) + 8 * w * Math.sin(2 * ph));
  if (pp.gs.beard) rot('beard', -headW * .75 * gk + 2 * Math.sin(TAU * .6 * t + seed) + .6 * talk);
  if (pp.gs.braid) rot('braid', -base * .85 * gk + 2.5 * Math.sin(TAU * .5 * t + seed) + 5 * w * Math.sin(2 * ph));   // 挂在躯干上
  if (pp.gs.prop) rot('prop', P.pr);
  if (pp.eyeO) {   // 动漫脸：每 3.7 秒左右眨一次眼（仍是时间的纯函数）；eyes>0.5 时闭眼（眯眼笑）
    const shut = P.eyes > .5 || ((t + seed * .77) % 3.7) < .11;
    if (shut !== pp.eyeShut) { pp.eyeO.style.display = shut ? 'none' : ''; pp.eyeC.style.display = shut ? '' : 'none'; pp.eyeShut = shut; }
  }
  if (pp.blush) pp.blush.style.opacity = clamp(P.blush).toFixed(2);

  const by = P.y + P.dip - w * 3.5 * (.5 + .5 * Math.cos(2 * ph));
  pp.root.setAttribute('transform', `translate(${P.x.toFixed(1)} ${(GROUND + by).toFixed(1)}) rotate(${P.tilt.toFixed(2)}) scale(${(P.face * P.s).toFixed(3)} ${P.s})`);
}
