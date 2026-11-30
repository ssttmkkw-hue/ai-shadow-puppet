/* ====================================================================
   现代角色：把 galgame 女主做成"皮影版"。
   人设、发型、服装、配色取自 galgame-image-gen 仓库 characters/<id>/character.md；
   画法仍是侧面关节剪影，与戏曲演员共用同一副骨架，所以程式库照样能用。
   和原立绘的区别（刻意的）：没有渐变上色、不是正面构图；保留的是发型轮廓、配色和"可爱"的神态
   （大眼、自动眨眼、腮红、眯眼笑）。
==================================================================== */

/* ---------- 动漫式侧脸：小鼻、小嘴、圆下巴，大眼 ---------- */
const FACE_A = 'M -17,-283 C -8,-294 12,-294 17,-284 L 18,-276 L 18,-272 L 21.5,-265 L 18,-262 L 18.5,-257.5 L 16.8,-255.5 L 17.6,-252.5 C 16.5,-246 12,-242 6,-240 L -3,-239 L -10,-244 L -17,-254 L -20,-268 Z';

function animeFace(c) {
  const iris = c.face.iris || '#7a4a30';
  return [
    F(FACE_A, c.face.skin, 'style="fill-opacity:.95;stroke-width:1.8"'),
    `<g class="blush" style="opacity:0">${F(ell(7, -256.5, 6.5, 2.8), '#f28c8c', 'style="stroke:none;fill-opacity:.85"')}${LN('M 3,-257 L 5,-255.5 M 7,-257 L 9,-255.5', '#e06a6a', 1)}</g>`,
    `<g class="eyeO">`
      + F('M 4.5,-272 C 9,-275.5 14,-275.5 17.2,-271.5 L 16.4,-263 C 12.5,-261.8 8,-262.8 5.8,-265.2 Z', '#fffaf2', 'style="stroke:none"')
      + F(ell(12.4, -267.4, 3.4, 4.6), iris, 'style="stroke:#2b150c;stroke-width:.8"')
      + F(ell(12.6, -266.4, 1.6, 2.4), '#2b150c', 'style="stroke:none;fill-opacity:.55"')
      + F(circ(11.3, -269.4, 1.3), '#ffffff', 'style="stroke:none"')
      + LN('M 3.5,-271 C 8,-276.5 14,-277 18,-272.2', '#2b150c', 2.8) + LN('M 15.5,-275.4 L 19.4,-277.4', '#2b150c', 1.5)
      + `</g>`,
    `<g class="eyeC" style="display:none">${LN('M 4.5,-268.5 C 8.5,-272.5 14,-272.5 17.6,-268.5', '#2b150c', 2.4)}${LN('M 15.5,-271 L 19,-273', '#2b150c', 1.3)}</g>`,
    LN('M 4,-280.5 Q 10.5,-284 16.5,-281.2', '#3a2418', 1.6),     // 眉
    LN('M 16.4,-253.8 L 18.2,-253.6', '#c0504a', 1.6),             // 嘴
    LN('M -4,-268 C -10,-270 -11,-259 -5,-258', '#2b150c', 1.6),   // 耳（多半被头发盖住）
  ];
}

/* ---------- 现代发型（形状 + 发丝刻线 + 一道高光；会摆的部分放在 tails / front） ---------- */
const hairShade = (h, d, w = 1.1) => LN(d, h.shadow, w, 'style="opacity:.75"');
const hairShine = (h, d) => LN(d, h.light, 2.4, 'style="opacity:.85"');
const BANGS = 'M 18.5,-285 L 20,-273 L 15.5,-277.5 L 14,-270.5 L 10.5,-277 L 7,-272.5 L 5,-280 Z';

Object.assign(HEADWEAR, {
  // 日向穗乃：栗铜高马尾、额前偏分、奶油发圈、嫩叶发卡
  ponytail: c => { const h = c.hair; return {
    shapes: [
      F('M 18,-283 C 14,-299 -2,-307 -17,-302 C -29,-297 -33,-282 -29,-264 C -27,-256 -23,-250 -19,-247 L -10,-250 C -12,-260 -10,-270 -4,-276 L 4,-280 C 10,-282 14,-280 18,-279 Z', h.base),
      F(BANGS, h.base, 'style="stroke-width:1.4"'),
      F('M 0,-277 C -4,-266 -3,-254 3,-245 L -3,-246 C -9,-255 -9,-268 -5,-278 Z', h.base, 'style="stroke-width:1.4"'),
      hairShade(h, 'M 10,-292 C 2,-286 -4,-278 -6,-268 M -2,-298 C -12,-290 -18,-276 -18,-260 M -14,-300 C -22,-290 -26,-276 -24,-258'),
      hairShine(h, 'M 8,-297 C 0,-300 -8,-300 -15,-296'),
      F(circ(-21, -301, 6.5) + circ(-15, -305, 4.5) + circ(-26, -306, 4.5), h.acc2 || '#f6ecd2', 'style="stroke-width:1.2"'),
      F('M 8,-289 C 10,-296 16,-297 18,-293 C 15,-290 11,-289 8,-289 Z M 8,-289 C 6,-295 1,-297 -1,-294 C 2,-291 5,-289 8,-289 Z', h.acc || '#7bb24a', 'style="stroke-width:1"'),
    ],
    tailPivot: [-21, -302],
    tails: [
      F('M -19,-308 C -38,-312 -52,-296 -51,-272 C -50,-252 -57,-232 -52,-210 C -50,-198 -42,-196 -40,-206 C -44,-218 -36,-238 -36,-256 C -36,-272 -30,-290 -17,-298 Z', h.base),
      hairShade(h, 'M -26,-302 C -40,-292 -44,-270 -44,-250 C -44,-232 -48,-220 -46,-206 M -22,-300 C -32,-284 -38,-264 -40,-244'),
      hairShine(h, 'M -30,-306 C -40,-302 -46,-292 -48,-280'),
    ],
  }; },
  // 汐见澪：蓝黑齐下颌短发，左侧内扣，银色双线夹
  bob: c => { const h = c.hair; return {
    shapes: [
      F('M 18,-283 C 14,-299 -4,-307 -18,-301 C -31,-293 -33,-276 -31,-258 C -30,-250 -28,-244 -23,-240 L -12,-242 C -14,-252 -12,-264 -6,-272 L 4,-279 C 10,-281 14,-280 18,-279 Z', h.base),
      F('M 18.5,-286 L 20.5,-271 L 15.5,-275.5 L 14,-266 L 9,-275 L 4,-280 Z', h.base, 'style="stroke-width:1.4"'),
      F('M 2,-277 C -2,-265 0,-252 7,-243 C 4,-240 0,-241 -2,-244 C -8,-252 -9,-266 -4,-279 Z', h.base, 'style="stroke-width:1.4"'),
      hairShade(h, 'M 12,-292 C 4,-286 -2,-276 -4,-262 M -4,-300 C -16,-290 -22,-272 -22,-252 M -18,-298 C -26,-286 -28,-270 -27,-252'),
      hairShine(h, 'M 8,-298 C 0,-301 -9,-301 -16,-297'),
      LN('M 4,-290 L 12,-293.5 M 5,-286.5 L 13,-290', h.acc || '#dfe4ec', 2),
    ],
    tailPivot: [-24, -262],
    tails: [F('M -31,-262 C -33,-250 -31,-242 -25,-237 L -18,-239 C -21,-247 -21,-255 -20,-262 Z', h.base, 'style="stroke-width:1.4"')],
  }; },
  // 藤丘琴叶：烟紫长发，右肩前垂粗辫，乳白花结
  braid: c => { const h = c.hair; let br = '', sh2 = '';
    // 胸前的粗辫：挂在躯干上（躯干坐标，未乘头部的 1.2 倍），画在近侧手臂之上
    const bx = 15, by = -238;
    for (let i = 0; i < 7; i++) { const y = by + i * 11, x = bx + (i % 2 ? -1.5 : 1.5); br += ell(x, y, 6.6 - i * .35, 6.6); sh2 += `M ${x - 4},${y - 4} L ${x + 4},${y + 4} `; }
    const ty = by + 7 * 11 - 4;
    return {
      shapes: [
        F('M 18,-283 C 14,-299 -4,-307 -18,-301 C -31,-293 -33,-276 -31,-256 L -20,-250 C -20,-262 -14,-272 -6,-277 L 4,-280 C 10,-282 14,-280 18,-279 Z', h.base),
        F(BANGS, h.base, 'style="stroke-width:1.4"'),
        F('M 1,-277 C -3,-266 -2,-256 2,-250 L -3,-250 C -8,-258 -8,-268 -4,-278 Z', h.base, 'style="stroke-width:1.4"'),
        hairShade(h, 'M 10,-292 C 2,-286 -4,-276 -6,-264 M -4,-300 C -16,-290 -22,-274 -22,-256'),
        hairShine(h, 'M 8,-297 C 0,-300 -8,-300 -15,-296'),
      ],
      front: { parent: 'torso', pivot: [bx - 4, by - 6], shapes: [
        F(`M ${bx - 8},${by - 10} C ${bx - 4},${by - 6} ${bx + 2},${by - 6} ${bx + 6},${by - 2} L ${bx + 4},${by + 4} L ${bx - 6},${by + 2} Z`, h.base, 'style="stroke-width:1.2"'),
        F(br, h.base, 'style="stroke-width:1.2"'), hairShade(h, sh2, 1),
        F(`M ${bx - 3},${ty} L ${bx - 6},${ty + 13} L ${bx},${ty + 9} L ${bx + 4},${ty + 14} L ${bx + 3},${ty} Z`, h.base, 'style="stroke-width:1"'),
        F(circ(bx - 5, ty - 2, 3.4) + circ(bx + 5, ty - 2, 3.4) + circ(bx, ty - 6, 3.4) + circ(bx, ty + 2, 3.4), h.acc || '#f3e6df', 'style="stroke-width:1"'),
        F(circ(bx, ty - 2, 1.9), '#e9c46a', 'style="stroke:none"'),
      ] },
      tailPivot: [-24, -284],
      tails: [F('M -30,-290 C -37,-268 -38,-230 -34,-196 L -20,-198 C -22,-232 -20,-262 -14,-286 Z', h.base),
        hairShade(h, 'M -28,-276 C -31,-250 -31,-224 -28,-202')],
      front: { pivot: [-3, -256], shapes: [
        F(br, h.base, 'style="stroke-width:1.2"'), hairShade(h, sh2, 1),
        F(ell(3, -180, 4, 3), h.base), F('M 0,-178 L -3,-166 L 3,-170 L 7,-165 L 6,-178 Z', h.base, 'style="stroke-width:1"'),
        F(circ(-2, -184, 3.6) + circ(8, -184, 3.6) + circ(3, -188, 3.6) + circ(3, -180, 3.6), h.acc || '#f3e6df', 'style="stroke-width:1"'),
        F(circ(3, -184, 2), '#e9c46a', 'style="stroke:none"'),
      ] },
    };
  },
});

/* ---------- 现代服装：无袖上衣 / 衬衫 / 连衣裙，短裤 / 百褶裙，凉鞋 ---------- */
function modernParts(c) {
  const sk = c.face.skin, T = c.top, B = c.bottom, line = '#2b150c';
  const thigh = dx => F(sh('M -8,-150 L 9,-150 C 10,-120 9,-98 7,-82 C 4,-75 -5,-75 -7,-82 C -9,-100 -9,-125 -8,-150 Z', dx), sk, 'style="stroke-width:1.8"')
    + (B.kind === 'shorts' ? F(sh('M -13,-154 L 14,-154 L 17,-110 L -14,-108 Z', dx), B.color) + LN(sh('M -13,-115 L 16,-117', dx), line, 1, 'style="opacity:.45"') : '');
  const shin = dx => F(sh('M -6,-84 C -6,-76 6,-76 6,-84 L 5,-16 L -4,-16 Z', dx), sk, 'style="stroke-width:1.8"');
  const shoe = dx => F(sh('M -5,-18 L 5,-18 C 11,-11 19,-8 22,-5 L 22,-3 L -6,-3 Z', dx), sk, 'style="stroke-width:1.5"')
    + F(sh('M -7,-4 L 24,-4 L 25,0 L -7,0 Z', dx), c.shoeColor, 'style="stroke-width:1.2"')
    + LN(sh('M 1,-14 L 9,-5 M 13,-8 L 9,-3 M -4,-15 L 5,-14', dx), c.shoeColor, 2.4);

  let skirtUp = '', hem = '';
  if (B.kind === 'shorts') {
    skirtUp = F('M -18,-168 L 18,-168 C 20,-156 21,-144 21,-134 L -20,-134 C -20,-146 -19,-158 -18,-168 Z', B.color)
      + LN('M -18,-160 L 19,-160', line, 1, 'style="opacity:.5"') + F(circ(15, -164, 2.2), B.button || '#e8d9b0', 'style="stroke-width:.8"');
  } else {   // 百褶裙 / 连衣裙：上段到膝，下段到底边（坐、跪时会折）
    const H = B.hem || -62;
    skirtUp = F('M -18,-170 L 18,-170 C 22,-142 26,-114 29,-86 L -27,-86 C -23,-114 -20,-142 -18,-170 Z', B.color)
      + LN('M -8,-166 L -12,-88 M 2,-166 L 1,-88 M 12,-166 L 15,-88', line, 1, 'style="opacity:.35"');
    hem = F(`M -28,-92 L 30,-92 L 34,${H} L -32,${H} Z`, B.color)
      + LN(`M -12,-92 L -15,${H} M 1,-92 L 1,${H} M 15,-92 L 18,${H}`, line, 1, 'style="opacity:.35"')
      + (B.band ? F(`M -31.4,${H - 7} L 33.4,${H - 7} L 34,${H} L -32,${H} Z`, B.band, 'style="stroke-width:1.2"') : '');
  }

  const top = [F('M -7,-247 L 8,-247 L 9,-232 L -7,-232 Z', sk, 'style="stroke-width:1.6"')];
  const body = 'M -13,-240 C -8,-243 6,-243 10,-240 L 15,-226 C 19,-206 18,-184 17,-166 L 18,-150 L -18,-150 L -17,-166 C -20,-188 -21,-214 -13,-240 Z';
  top.push(F(body, T.color));
  if (T.kind === 'tank') top.push(LN('M -9,-240 Q 2,-233 10,-240', T.trim, 2.6));
  if (T.kind === 'shirt') top.push(F('M -9,-243 L 9,-243 L 14,-233 L 5,-229 L 0,-236 L -5,-231 L -11,-236 Z', T.trim, 'style="stroke-width:1.2"'),
    F(dots(14.5, -224, 15.5, -172, 5, 1.5), T.trim, 'style="stroke-width:.6"'));
  if (T.kind === 'dress') top.push(LN('M 1,-240 L 1,-231 L 14,-231', T.trim, 2.4));
  if (B.kind === 'skirt') top.push(F('M -18,-166 L 18,-166 L 19,-150 L -19,-150 Z', B.color, 'style="stroke-width:1.4"'));   // 高腰裙头

  // 无袖：上臂、前臂都是皮肤；肩头一小块上衣
  const upper = F('M -7,-234 C 3,-238 12,-234 11,-222 L 9,-176 C 9,-169 -5,-169 -6,-176 Z', sk, 'style="stroke-width:1.8"')
    + F('M -8,-235 C 3,-240 13,-235 12,-226 L -7,-226 Z', T.color, 'style="stroke-width:1.4"');
  const fore = F('M -6,-178 C -6,-170 9,-170 9,-178 L 8,-124 L -4,-124 Z', sk, 'style="stroke-width:1.8"');
  // 纤细的手（戏曲演员的手放在细胳膊上像戴了手套）
  const handPaths = ['M -3,-125 L 7,-125 C 10.5,-120 10,-111 6.5,-107.5 C 3,-105 -3.5,-107 -3.5,-113 Z',
    'M -3,-125 L 7,-125 C 10,-120 10,-113 8,-109 L 8.5,-93 L 5.5,-93 L 4.5,-108 C -2,-108 -4,-114 -3,-125 Z',
    'M -4,-125 L 8,-125 C 12,-121 12,-111 7,-107.5 C 1,-105 -5,-108 -4,-116 Z'];
  return { hs: sk, thigh, shin, shoe, skirtUp, hem, top, upper, fore, sleeveShape: null, handPaths };
}

/* ---------- 行当预设：现代 ---------- */
ROLES.现代 = { s: 1.06, stride: 100, gait: .8, speed: 155, fem: 1, modern: 1, outfit: 'modern',
  face: { kind: 'anime', skin: '#f8dcc6', iris: '#7a4a30' }, head: 'ponytail',
  hair: { base: '#c98853', shadow: '#62372c', light: '#ffcc88' },
  top: { kind: 'tank', color: '#e79659', trim: '#f9db9e' }, bottom: { kind: 'shorts', color: '#747d59' }, shoeColor: '#f3e3c0',
  sleeve: null, prop: null, beard: null,
  rest: { lean: 0, head: 2, shN: 5, elN: 14, shF: 3, elF: 10, thN: 3, thF: -3, blush: .22 } };
