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

const lum = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255; };
function faceShapes(c) {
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
    // 谱式：按脸色自动选（剧本也可以写 face.pu）。粉白=白脸奸臣，整脸=红/黑脸（关羽、包公），三块瓦=额头加两颊分块
    const L0 = lum(c.face.skin), pu = c.face.pu || ((p.forehead || p.cheek) ? '三块瓦' : L0 > .8 ? '粉白' : (L0 < .2 || /^#[89ab]/i.test(c.face.skin) && L0 < .45) ? '整脸' : '三块瓦');
    if (pu === '粉白') {
      out.push(LN('M -1,-276 C 6,-284 14,-285 19,-280', '#1a0c06', 2), LN('M 4,-267 L 16,-266 M 2,-262 C 6,-258 8,-252 6,-246', '#1a0c06', 1.2), LN('M -4,-283 L 6,-288 M -2,-279 L 8,-284', '#1a0c06', .9, 'style="opacity:.6"'));   // 细眉、眼角纹、法令纹、额纹
      out.push(F('M 5,-270 Q 10,-273 15,-270.5 Q 10,-268 5,-270 Z', '#1a0c06', 'style="stroke:none"'));   // 三角眼
      return out.concat(LN('M -4,-268 C -10,-270 -11,-259 -5,-258', '#2b150c', 2));
    }
    if (pu === '整脸') {
      const ink = L0 < .2 ? '#f6ead0' : '#1a0c06';
      out.push(F('M -1,-276 C 5,-282 13,-283 19,-278 L 18,-275 C 12,-278 5,-277 1,-272 Z', ink, 'style="stroke:none"'));   // 卧蚕眉 / 白眉（压在帽沿下）
      out.push(F('M 4,-271 Q 11,-275 17,-270 Q 11,-268 4,-271 Z', '#f6ead0', 'style="stroke-width:1"'), F(circ(12, -271, 1.6), '#1a0c06', 'style="stroke:none"'));   // 丹凤眼
      if (L0 < .2) out.push(F('M 9,-294 C 13,-292 14,-286 11,-283 C 13,-287 12,-291 9,-294 Z', '#f6ead0', 'style="stroke:none"'));   // 额头月牙
      out.push(LN('M 0,-262 C 4,-256 6,-252 4,-247', ink, 1.4, 'style="opacity:.8"'));
      return out.concat(LN('M -4,-268 C -10,-270 -11,-259 -5,-258', '#2b150c', 2));
    }
    // 三块瓦：额头一块、两颊（侧面只见一颊）一块，白色分界
    out.push(F('M -2,-290 C 4,-294 14,-293 18,-286 L 17,-280 C 10,-283 3,-283 -2,-279 Z', p.forehead || '#c8281f', 'style="stroke:#f6ead0;stroke-width:1.6"'));
    out.push(F('M -6,-262 C 0,-264 10,-262 16,-256 L 13,-246 C 6,-245 -2,-250 -6,-256 Z', p.cheek || '#1a0c06', 'style="stroke:#f6ead0;stroke-width:1.4;fill-opacity:.75"'));
    if (p.eye) out.push(FL('M -2,-268 C 2,-280 16,-280 19,-272 L 19,-264 C 12,-262 2,-262 -2,-268 Z', p.eye));      // 眼窝
    out.push(F('M 5,-270 Q 10,-274 15,-270.5 Q 10,-267 5,-270 Z', '#f6ead0', 'style="stroke-width:1.2"'));
    out.push(F(circ(11, -270.3, 1.8), '#1a0c06', 'style="stroke:none"'));
    if (p.brow) out.push(FL('M -6,-280 C 0,-290 12,-292 19,-285 L 18,-280 C 12,-285 2,-284 -4,-276 Z', p.brow));     // 寿眉/立眉
  }
  if (c.face.mark === '豆腐块') {   // 丑：眼鼻之间一块白
    out.push(F('M 1,-279 C 8,-281 16,-281 19,-277 L 25,-262 L 21,-259 C 14,-256 6,-257 2,-260 Z', '#fbf6ea', 'style="fill-opacity:.92;stroke-width:1.4"'));
    out.push(LN('M 5,-270 Q 10,-273 15,-270', '#2b150c', 2), LN('M 4,-276 L 12,-274', '#2b150c', 2.2));
  }
  if (c.face.mark === '猴') {      // 猴脸：金脸上一块红色心形（眼鼻）、白眼圈、尖嘴线
    out.push(F('M 1,-283 C 8,-290 18,-289 21,-281 L 27,-266 C 25,-258 19,-254 12,-256 C 4,-258 -1,-266 0,-274 Z', '#c8281f', 'style="stroke-width:1.4"'));
    out.push(F(ell(11, -272, 6, 5), '#fbf6ea', 'style="stroke-width:1.2"'), F(circ(12.5, -272, 2.2), '#1a0c06', 'style="stroke:none"'));
    out.push(LN('M 20,-258 C 16,-254 12,-253 8,-255', '#1a0c06', 1.6), LN('M -2,-262 C 2,-258 2,-250 -2,-246', '#7a4a1c', 1.4));
  }
  if (c.face.mark === '彩旦') {    // 彩旦（媒婆）：红脸蛋、嘴角一颗痣
    out.push(F(circ(6, -257, 6), '#e0548a', 'style="stroke:none;fill-opacity:.7"'), F(circ(15, -250, 1.8), '#1a0c06', 'style="stroke:none"'));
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

Object.assign(HEADWEAR, {
  // 八卦巾（诸葛亮）：高软巾，前缀八卦纹，脑后两条巾带
  bagua: c => ({
    shapes: [
      F('M 19,-283 C 18,-300 10,-314 -4,-320 C -18,-322 -30,-312 -32,-296 C -33,-284 -30,-272 -24,-264 L -16,-266 C -14,-276 -4,-282 19,-279 Z', c.hat || '#2a2a3a'),
      LN('M 18,-281 C 4,-286 -10,-283 -18,-270', '#e9b232', 2.4),
      LN('M -2,-308 L 8,-306 M -3,-302 L 2,-301.5 M 5,-301 L 9,-300.5 M -4,-296 L 9,-294', '#e9b232', 1.6),
    ],
    tailPivot: [-26, -300],
    tails: [F('M -28,-302 C -38,-286 -44,-262 -46,-234 L -40,-232 C -38,-260 -32,-282 -24,-296 Z', c.hat || '#2a2a3a'),
      F('M -30,-298 C -44,-286 -54,-266 -60,-240 L -54,-237 C -48,-262 -40,-282 -26,-292 Z', c.hat2 || '#3a3a4a')],
  }),
  // 霸王盔：黑盔金箍，顶上红缨，额前珠子，脑后两条红飘带
  bawang: c => ({
    shapes: [
      F('M 20,-283 C 18,-300 4,-312 -10,-312 C -26,-310 -34,-294 -32,-276 L -24,-262 L -14,-266 C -14,-276 -2,-282 20,-279 Z', '#1d1512'),
      F('M 20,-286 C 6,-292 -14,-292 -30,-282 L -30,-274 C -14,-284 6,-284 20,-278 Z', '#e1b04a', 'style="stroke-width:1.4"'),
      F(dots(16, -282, -24, -278, 6, 2.2), '#c8281f', 'style="stroke-width:.8"'),
      F('M -8,-312 L -4,-334 L 0,-312 Z', '#e1b04a', 'style="stroke-width:1.2"'),
      F(circ(-4, -338, 7) + circ(-10, -332, 5) + circ(2, -332, 5), '#d0231a', 'style="stroke-width:1.2"'),
    ],
    tailPivot: [-28, -290],
    tails: [F('M -30,-292 C -40,-270 -46,-240 -48,-206 L -42,-204 C -40,-238 -34,-268 -26,-288 Z', '#d0231a'), F('M -26,-288 C -32,-266 -36,-240 -36,-210 L -30,-210 C -30,-240 -26,-264 -22,-284 Z', '#b51c14')],
  }),
  // 王帽（帝王）：金色，前高后低，满缀珠子，两侧垂穗
  wangmao: c => ({
    shapes: [
      F('M 20,-283 C 18,-296 8,-306 -4,-310 L -2,-326 L 8,-318 L 14,-330 L 18,-314 L 22,-300 Z', '#e1b04a', 'style="stroke-width:1.4"'),
      F('M 20,-283 C 16,-300 -6,-310 -20,-304 C -32,-296 -34,-280 -28,-266 L -18,-266 C -16,-276 -4,-282 20,-279 Z', '#e1b04a'),
      F(dots(14, -286, -20, -290, 6, 2.6) + dots(6, -298, -18, -300, 4, 2.2), '#c8281f', 'style="stroke-width:.8"'),
      F(circ(8, -322, 3.5), '#2f7d5a', 'style="stroke-width:1"'),
    ],
    tailPivot: [-24, -284],
    tails: [LN('M -24,-284 L -26,-246', '#e1b04a', 3), F(circ(-26, -242, 5) + circ(-26, -230, 4), '#c8281f', 'style="stroke-width:1"')],
  }),
  // 罗帽：软六角帽（丑、龙套常戴）
  luomao: c => ({
    shapes: [
      F('M 19,-283 C 16,-298 0,-306 -14,-304 L -24,-312 L -30,-298 C -33,-288 -31,-274 -24,-264 L -16,-266 C -14,-276 -4,-282 19,-279 Z', c.hat || '#1d1512'),
      LN('M 18,-281 C 4,-285 -10,-282 -18,-270', c.hatTrim || '#3a6ea5', 2.4),
      ...(c.pompom ? [F(circ(-6, -308, 6), c.pompom, 'style="stroke-width:1"')] : []),
    ],
    tailPivot: [-24, -300], tails: [''],
  }),
  // 武生巾：硬巾，额前红绒球，脑后两条长穗
  wusheng: c => ({
    shapes: [
      F('M 19,-284 C 12,-300 -12,-310 -27,-299 C -33,-289 -31,-273 -23,-263 L -14,-265 C -14,-277 -4,-283 19,-279 Z', c.hat || '#2a3a5a'),
      LN('M 18,-281 C 4,-286 -10,-282 -18,-268', '#e9b232', 3),
      F(circ(14, -290, 6), '#d0231a', 'style="stroke-width:1"'), F(circ(-8, -306, 5), '#d0231a', 'style="stroke-width:1"'),
    ],
    tailPivot: [-26, -290],
    tails: [LN('M -26,-290 C -36,-268 -40,-240 -42,-210', '#d0231a', 3), LN('M -24,-288 C -30,-266 -32,-242 -32,-214', '#e9b232', 2.4)],
  }),
  // 童子髻：头顶两侧两个小髻，红头绳
  tongzi: c => ({
    shapes: [
      F('M 17,-284 C 10,-297 -10,-302 -22,-294 C -30,-285 -30,-270 -23,-258 L -14,-260 C -15,-270 -12,-280 17,-280 Z', '#1c1210'),
      F(circ(6, -300, 8) + circ(-18, -298, 8), '#1c1210'),
      LN('M 0,-296 L 12,-296 M -24,-294 L -12,-294', '#d0231a', 2.4),
    ],
    tailPivot: [-18, -298], tails: [LN('M -18,-298 L -26,-276', '#d0231a', 2)],
  }),
  // 猴王：金箍 + 短毛 + 两根长翎子
  houwang: c => ({
    shapes: [
      F('M 18,-284 C 12,-298 -6,-306 -20,-300 C -30,-292 -32,-276 -26,-262 L -16,-264 C -16,-276 -4,-283 18,-280 Z', '#a8642a'),
      LN('M 10,-292 L 6,-298 M 0,-296 L -4,-302 M -10,-296 L -14,-302 M -20,-290 L -26,-294', '#7a4a1c', 1.6),
      F('M 20,-287 C 4,-294 -14,-293 -28,-284 L -28,-277 C -14,-286 4,-287 20,-281 Z', '#e9b232', 'style="stroke-width:1.4"'),
      F(circ(10, -288, 2.6), '#c8281f', 'style="stroke-width:.8"'),
    ],
    tailPivot: [-10, -300],
    tails: [LN('M -10,-300 C -40,-330 -80,-336 -120,-318', '#c89a3a', 3.4), LN('M -6,-302 C -30,-342 -70,-356 -110,-348', '#b8862a', 3), LN('M -120,-318 L -126,-312 M -110,-348 L -116,-342', '#1a0c06', 2)],
  }),
  // 凤冠（贵妃、皇后）：发髻上金冠、凤鸟、两侧珠串
  fengguan: c => ({
    shapes: [
      F('M 17,-284 C 10,-297 -10,-303 -22,-295 C -31,-286 -31,-268 -23,-251 L -14,-253 C -16,-266 -12,-280 17,-280 Z', '#1c1210'),
      F('M 18,-287 C 12,-306 -10,-316 -30,-306 L -32,-292 C -14,-300 4,-298 18,-282 Z', '#e1b04a', 'style="stroke-width:1.4"'),
      F('M -4,-314 C 4,-326 16,-326 20,-318 C 14,-318 10,-314 8,-308 Z M -4,-314 C -12,-322 -22,-320 -26,-312 L -14,-310 Z', '#e1b04a', 'style="stroke-width:1.2"'),
      F(dots(14, -290, -26, -300, 6, 2.4), '#c8281f', 'style="stroke-width:.8"'), F(circ(6, -318, 2.4), '#2f7d5a', 'style="stroke-width:.8"'),
    ],
    tailPivot: [-28, -296],
    tails: [LN('M -28,-296 L -30,-250 M -22,-298 L -22,-256', '#e9d9a8', 1.4), F(dots(-30, -286, -30, -252, 5, 2.2) + dots(-22, -288, -22, -258, 4, 2.2), '#f6ead0', 'style="stroke-width:.6"')],
  }),
  // 老旦：灰白低髻、黑勒子（额带）
  laodan: c => ({
    shapes: [
      F('M 17,-284 C 10,-297 -10,-302 -22,-294 C -31,-286 -31,-268 -23,-251 L -14,-253 C -16,-266 -12,-280 17,-280 Z', '#9a9690'),
      F(ell(-26, -266, 9, 11), '#8a8680'),
      F('M 18,-286 C 4,-292 -12,-292 -24,-284 L -24,-278 C -12,-286 4,-286 18,-280 Z', '#1d1512', 'style="stroke-width:1"'),
      F(circ(12, -284, 2.6), '#2f7d5a', 'style="stroke-width:.8"'),
    ],
    tailPivot: [-26, -266], tails: [''],
  }),
  // 彩旦髻：低髻、大红花
  caidan: c => ({
    shapes: [
      F('M 17,-284 C 10,-297 -10,-302 -22,-294 C -31,-286 -31,-268 -23,-251 L -14,-253 C -16,-266 -12,-280 17,-280 Z', '#1c1210'),
      F(ell(-26, -268, 10, 13), '#1c1210'),
      F(circ(-14, -298, 7) + circ(-6, -302, 5) + circ(-20, -304, 5), '#d0231a', 'style="stroke-width:1"'),
    ],
    tailPivot: [-26, -268], tails: [''],
  }),
});
const HEAD_ALIAS = { 凤冠: 'fengguan', 凤冠霞帔: 'fengguan', 猴帽: 'houwang', 金箍: 'houwang', 老旦髻: 'laodan', 夫子盔: 'zajin', 绿巾: 'zajin', 文生巾: 'jin', 发髻: 'dan', 纱帽: 'shamao', 乌纱: 'shamao', 扎巾: 'zajin', 八卦巾: 'bagua', 纶巾: 'bagua', 霸王盔: 'bawang', 王帽: 'wangmao', 罗帽: 'luomao', 武生巾: 'wusheng', 童子髻: 'tongzi', 彩旦髻: 'caidan' };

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

Object.assign(PROPS, {
  dao: [F('M 0,-118 L 7,-118 L 7,-100 L 0,-100 Z', '#6a3b22'), F('M -5,-100 L 12,-100 L 12,-96 L -5,-96 Z', '#e9b232'),
    F('M 1,-96 L 7,-96 C 14,-70 14,-40 6,-18 L 3,-16 C 6,-44 5,-70 1,-96 Z', '#e8eef0'), LN('M 3.5,-118 C 0,-128 -6,-132 -10,-142', '#c8281f', 2.4)],
  yushan: [F('M 2,-112 L 6,-112 L 6,-80 L 2,-80 Z', '#6a3b22'), F('M 4,-80 C -14,-70 -16,-40 -6,-26 C 2,-20 8,-20 14,-26 C 24,-40 22,-70 4,-80 Z', '#f6ecd6', 'style="stroke-width:1.4"'),
    LN('M 4,-78 L -6,-30 M 4,-78 L 4,-24 M 4,-78 L 14,-30', '#8a7a5a', 1)],
  lantern: [LN('M 3,-112 L 3,-40', '#6a3b22', 3)],
  bang: [F('M 0,-290 L 6,-290 L 6,70 L 0,70 Z', '#c8281f', 'style="stroke-width:1.4"'), F('M -1,-290 L 7,-290 L 7,-262 L -1,-262 Z M -1,42 L 7,42 L 7,70 L -1,70 Z', '#e9b232', 'style="stroke-width:1.2"')],
  guaizhang: [LN('M 3,-124 L 3,-8', '#6a3b22', 4), LN('M -6,-124 C -4,-132 8,-132 10,-124', '#6a3b22', 4)],
  yandai: [LN('M 3,-112 L 3,-20', '#3a2a1a', 3.2), F('M -1,-24 L 9,-24 L 9,-14 L -1,-14 Z', '#c0a060'), F('M 0,-116 L 6,-116 L 6,-110 L 0,-110 Z', '#2f7d5a')],
});
// 道具上会随重力下垂的部分（灯笼挂在杆头）：{ 挂点, 形状（以挂点为原点，向下） }
const PROP_HANG = {
  lantern: { pivot: [3, -40], shapes: [LN('M 3,-40 L 3,-30', '#2b150c', 1.2), F('M -8,-30 L 14,-30 C 22,-18 22,4 14,14 L -8,14 C -16,4 -16,-18 -8,-30 Z', '#e0482a', 'style="fill-opacity:.85"'),
    LN('M -12,-14 L 18,-14 M -12,0 L 18,0', '#2b150c', 1, 'style="opacity:.5"'), F(ell(3, -8, 7, 9), '#ffe9a0', 'style="stroke:none;fill-opacity:.7"'), LN('M 3,14 L 3,22', '#c8281f', 2)] },
};
const PROP_ALIAS = { 金箍棒: 'bang', 如意金箍棒: 'bang', 棍: 'bang', 棒: 'bang', 齐眉棍: 'bang', 拐杖: 'guaizhang', 拐棍: 'guaizhang', 龙头拐杖: 'guaizhang', 青龙偃月刀: 'dao', 偃月刀: 'dao', 扇: 'fan', 扇子: 'fan', 折扇: 'fan', 剑: 'sword', 宝剑: 'sword', 双剑: 'sword', 马鞭: 'whip', 鞭: 'whip', 刀: 'dao', 单刀: 'dao', 大刀: 'dao', 羽扇: 'yushan', 鹅毛扇: 'yushan', 灯: 'lantern', 灯笼: 'lantern', 烟袋: 'yandai', 烟袋锅: 'yandai' };
const propOf = n => n && (PROPS[n] ? n : PROP_ALIAS[n]);

/* ---------- 物件：可以拿在手里、递给别人、丢在地上、捡起来（"道具"是一直拿着的兵器扇子，"物件"会换手） ---------- */
const ITEMS = {
  璧: [F(circ(8, -100, 14) + circ(8, -100, 5), '#9fd0b0', 'style="stroke-width:1.4"'), LN(`M -2,-100 a10,10 0 0,1 20,0`, '#6aa080', 1)],
  玉镯: [F(circ(8, -102, 8) + circ(8, -102, 5.5), '#a8e0c0', 'style="stroke-width:1.2"')],
  书信: [F('M -2,-114 L 14,-114 L 14,-82 L -2,-82 Z', '#f6ecd2', 'style="stroke-width:1.2"'), LN('M 2,-108 L 10,-108 M 2,-102 L 10,-102 M 2,-96 L 8,-96', '#2b150c', 1)],
  酒杯: [F('M 0,-112 L 16,-112 L 13,-100 L 3,-100 Z M 7,-100 L 9,-100 L 9,-94 L 7,-94 Z M 2,-94 L 14,-94 L 14,-91 L 2,-91 Z', '#e1b04a', 'style="stroke-width:1.2"')],
  婴儿: [F('M -8,-122 C 4,-130 22,-124 24,-108 C 26,-92 16,-80 2,-82 C -10,-84 -14,-100 -8,-122 Z', '#e0c070', 'style="stroke-width:1.4"'), F(circ(16, -112, 6), '#f2d2a0', 'style="stroke-width:1"'), LN('M -4,-110 L 18,-96 M -6,-98 L 14,-86', '#a3231a', 1.4)],
  令箭: [F('M 6,-150 L 10,-150 L 10,-70 L 6,-70 Z', '#e9d9a8'), F('M 4,-150 L 8,-162 L 12,-150 Z', '#c8281f'), F('M 4,-80 L 12,-80 L 12,-66 L 4,-66 Z', '#c8281f')],
};
const ITEM_ALIAS = { 阿斗: '婴儿', adou: '婴儿', adoubao: '婴儿', 孩子: '婴儿', 婴孩: '婴儿', 襁褓: '婴儿', 小儿: '婴儿', 和氏璧: '璧', 玉璧: '璧', 镯子: '玉镯', 手镯: '玉镯', 信: '书信', 信件: '书信', 酒: '酒杯', 杯: '酒杯' };
const itemOf = n => n && (ITEMS[n] ? n : ITEM_ALIAS[n]);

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
    face: { kind: 'solid', skin: '#2a2220', paint: { eye: '#f6ead0', brow: '#f6ead0' } },
    head: 'zajin', hat: '#1d1512', hat2: '#3a2a22', beard: { kind: 'man', color: '#1d1512' },
    robe: { top: '#2f7d5a', bottom: '#2f7d5a', trim: '#e9b232', hem: -20, belt: 'yudai', pattern: 'tuan' }, sleeve: null,
    legs: '#1d1512', shoe: 'boot', prop: null,
    rest: { lean: -4, head: -3, shN: 8, elN: 50, shF: 12, elF: 46, thN: 8, knN: 6, thF: -10, knF: 6 } },
  红生: { s: 1.18, stride: 130, gait: .85, speed: 150,
    face: { kind: 'solid', skin: '#b8322a', paint: { eye: '#f6ead0', brow: '#1d1512' } }, head: 'zajin', hat: '#2f7d5a', hat2: '#24644a', beard: { kind: 'san', color: '#1d1512' },
    robe: { top: '#2f7d5a', bottom: '#2f7d5a', trim: '#e9b232', hem: -16, belt: 'yudai', pattern: 'tuan' }, sleeve: '#f6ead0', sleeveLen: 60,
    legs: '#1d1512', shoe: 'boot', prop: null,
    rest: { lean: -4, head: -4, shN: 12, elN: 54, shF: 14, elF: 50, thN: 6, thF: -8 } },
  猴: { s: 1.0, stride: 110, gait: 1, speed: 210,
    face: { kind: 'solid', skin: '#e1a83a', mark: '猴' }, head: 'houwang', beard: null, handSkin: '#d8a050',
    robe: { top: '#e1b04a', bottom: '#e08a2a', trim: '#c8281f', hem: -52, belt: 'sash', pattern: 'tiger' }, sleeve: null, sleeveStyle: 'narrow',
    legs: '#e1b04a', shoe: 'boot', prop: null,
    rest: { lean: 12, head: -6, dip: 14, thN: 16, knN: 28, thF: 6, knF: 26, shN: 32, elN: 104, shF: 22, elF: 84, hN: 0 } },
  老旦: { s: 1.02, stride: 70, gait: .6, speed: 110, fem: 1,
    face: { kind: 'hollow', skin: '#ecc897' }, head: 'laodan',
    robe: { top: '#6b5a3a', bottom: '#6b5a3a', trim: '#e9d9a8', hem: -8, belt: 'sash', pattern: null }, sleeve: '#f6ead0', sleeveLen: 60,
    legs: '#3a2a1a', shoe: 'small', prop: null,
    rest: { lean: 9, head: 6, shN: 14, elN: 60, shF: 16, elF: 58, knN: 8, knF: 8, dip: 4 } },
  丑: { s: 1.0, stride: 84, gait: 1, speed: 160,
    face: { kind: 'hollow', skin: '#f2d2a0', mark: '豆腐块' }, head: 'luomao', hat: '#1d1512',
    robe: { top: '#3a6ea5', bottom: '#3a6ea5', trim: '#f6ead0', hem: -58, belt: 'sash', pattern: null }, sleeve: null, sleeveStyle: 'narrow',
    legs: '#1d1512', shoe: 'small', prop: null,
    femHead: 'caidan', femFace: { mark: '彩旦', skin: '#f6dcb4' },
    rest: { lean: 7, head: 4, shN: 14, elN: 72, shF: 16, elF: 68, thN: 8, knN: 12, thF: -6, knF: 12, dip: 6 } },
  武生: { s: 1.14, stride: 140, gait: 1, speed: 190,
    face: { kind: 'hollow', skin: '#f0cf9c' }, head: 'wusheng', hat: '#2a3a5a',
    robe: { top: '#1f3f6a', bottom: '#1f3f6a', trim: '#f6ead0', hem: -46, belt: 'sash', pattern: 'dots' }, sleeve: null, sleeveStyle: 'narrow',
    legs: '#1d1512', shoe: 'boot', prop: null,
    rest: { lean: -3, head: -3, shN: 10, elN: 30, hN: 2, shF: 12, elF: 26, hF: 2, thN: 9, thF: -11 } },
  帝王: { s: 1.16, stride: 110, gait: .75, speed: 130,
    face: { kind: 'hollow', skin: '#ecc897' }, head: 'wangmao', beard: { kind: 'san', color: '#1d1512' },
    robe: { top: '#d9a62b', bottom: '#d9a62b', trim: '#c8281f', hem: -16, belt: 'yudai', pattern: 'tuan' }, sleeve: '#f6ead0', sleeveLen: 64,
    legs: '#1d1512', shoe: 'boot', prop: null,
    rest: { lean: -3, head: -2, shN: 14, elN: 56, shF: 10, elF: 50, thN: 4, thF: -4 } },
  童子: { s: .82, stride: 70, gait: .9, speed: 140,
    face: { kind: 'hollow', skin: '#f6dcb4' }, head: 'tongzi',
    robe: { top: '#2f7d5a', bottom: '#e0548a', trim: '#f6ead0', hem: -48, belt: 'sash', pattern: null }, sleeve: null, sleeveStyle: 'narrow',
    legs: '#e0548a', shoe: 'small', prop: null,
    rest: { lean: 2, head: 2, shN: 10, elN: 40, shF: 8, elF: 36 } },
  龙套: { s: 1.06, stride: 120, gait: .9, speed: 165,
    face: { kind: 'hollow', skin: '#ecc897' }, head: 'luomao', hat: '#1d1512', hatTrim: '#e9b232', pompom: '#d0231a',
    robe: { top: '#a3231a', bottom: '#a3231a', trim: '#e9b232', hem: -40, belt: 'sash', pattern: 'tuan' }, sleeve: null, sleeveStyle: 'narrow',
    legs: '#1d1512', shoe: 'boot', prop: null,
    rest: { lean: -1, head: 0, shN: 6, elN: 22, hN: 2, shF: 6, elF: 18, hF: 2, thN: 4, thF: -4 } },
};
const ROLE_ALIAS = { 猴王: '猴', 美猴王: '猴', 猴子: '猴', 孙悟空: '猴', 武旦: '旦', 刀马旦: '旦', 小旦: '旦', 正旦: '旦', 老生角: '老生', 关公: '红生', 红净: '红生', 老太太: '老旦', 老夫人: '老旦', 小生: '生', 巾生: '生', 青衣: '旦', 花旦: '旦', 闺门旦: '旦', 须生: '老生', 花脸: '净', 大花脸: '净', 小花脸: '丑', 文丑: '丑', 武丑: '丑', 彩旦: '丑', 皇帝: '帝王', 王: '帝王', 娃娃生: '童子', 书童: '童子', 琴童: '童子', 兵: '龙套', 武士: '龙套', 侍卫: '龙套' };

// 合并：行当预设 ← 角色覆盖（robe 等对象做一层浅合并）
function roleCfg(spec) {
  if (ROLE_ALIAS[spec.role]) spec = { ...spec, role: ROLE_ALIAS[spec.role], fem: spec.fem || (spec.role === '彩旦' ? 1 : undefined) };
  const base = ROLES[spec.role];
  if (!base) throw new Error(`未知行当 ${spec.role}（可用：${Object.keys(ROLES).join('、')}）`);
  const c = { ...base, ...spec };
  for (const k of ['robe', 'face', 'rest']) c[k] = { ...base[k], ...(spec[k] || {}) };
  if (spec.beard === null) c.beard = null;
  if (HEAD_ALIAS[c.head]) c.head = HEAD_ALIAS[c.head];
  if (!HEADWEAR[c.head]) throw new Error(`没有头茬 "${c.head}"（可用：${Object.keys(HEAD_ALIAS).join('、')}）`);
  if (c.prop) { const p = propOf(c.prop); if (!p) throw new Error(`没有道具 "${c.prop}"（可用：${Object.keys(PROP_ALIAS).join('、')}）`); c.prop = p; }
  if (c.fem && base.femHead && !spec.head) c.head = base.femHead;
  if (c.fem && base.femFace) c.face = { ...c.face, ...base.femFace, ...(spec.face || {}) };
  return c;
}

/* ---------- 把配置搭成骨骼表 ---------- */
function makeHumanBones(c) {
  return assembleBones(c, robeParts(c));
}

// 戏服（袍、宽袖、靴）的各块皮
// 颜色深浅：决定刻线用浅色（深色戏服）还是深色（浅色戏服）
const CARVE_BY_ROLE = { 生: 'hua', 旦: 'hua', 童子: 'hua', 老生: 'yun', 净: 'yun', 帝王: 'yun', 红生: 'yun', 武生: 'scale', 龙套: 'scale', 猴: 'scale', 丑: 'hui', 老旦: 'hui' };

function robeParts(c) {
  const R = c.robe;
  const hs = c.handSkin || (c.face.kind === 'hollow' ? c.face.skin : '#ecc48f');   // 手、颈的肤色（实脸角色的脸是画的，手不是）
  // 镂空纹样：整块皮铺满（carve:false 关掉；carve:'yun'|'hua'|'hui'|'scale' 指定）
  const pat = c.carve === false ? null : (typeof c.carve === 'string' ? c.carve : CARVE_BY_ROLE[c.role] || 'yun');
  const OV = (d, col) => pat ? `<path d="${d}" fill="url(#carve-${pat}-${lum(col) > .62 ? 'D' : 'L'})" stroke="none"/>` : '';
  const FC = (d, col, extra) => F(d, col, extra) + OV(d, col);   // 填色 + 纹样
  const thigh = dx => F(sh('M -10,-150 L 11,-150 C 13,-120 11,-98 9,-82 C 6,-73 -7,-73 -9,-82 C -11,-100 -11,-125 -10,-150 Z', dx), c.legs);
  const shin = dx => F(sh('M -7,-84 C -7,-74 7,-74 7,-84 L 6,-22 L -5,-22 Z', dx), c.legs);
  const shoe = dx => c.shoe === 'boot'
    ? F(sh('M -8,-30 L 8,-30 L 9,-15 C 17,-14 25,-12 27,-8 L 27,-14 L -10,-14 Z', dx), '#1d1512') + F(sh('M -11,-14 L 28,-14 L 29,0 L -11,0 Z', dx), '#f6ead0', 'style="stroke-width:1.6"')
    : F(sh('M -6,-16 L 6,-16 C 14,-12 21,-7 23,0 L -7,0 Z', dx), c.legs) + F(circ(22 + dx, -4, 3.2), '#e9b232', 'style="stroke-width:.8"');

  // 下摆：上段（腰→膝）随大腿，下段（膝→底边）跪/坐时会折
  const H = R.hem, mid = -88;
  const holes = R.pattern === 'tuan' ? tuanhua(2, (mid + H) / 2 - 4, 12, 6) : R.pattern === 'dots' ? dots(-14, (mid + H) / 2, 18, (mid + H) / 2, 4, 2.6) : '';
  const tiger = R.pattern === 'tiger' ? F(`M -20,-90 L -14,-90 L -18,${H + 4} Z M -4,-90 L 2,-90 L -2,${H + 4} Z M 12,-90 L 18,-90 L 14,${H + 4} Z M 26,-90 L 31,-90 L 29,${H + 4} Z`, '#2a1a10', 'style="stroke:none"') : '';
  const skirtUp = FC('M -23,-162 L 23,-162 C 25,-132 27,-108 29,-84 L -27,-84 C -25,-108 -24,-132 -23,-162 Z', R.bottom)
    + LN('M 20,-152 L 26,-86', '#1f0e07', 1.2, 'style="opacity:.6"');
  const hemD = `M -28,-92 L 30,-92 C 32,-62 35,-36 37,${H} L -33,${H} C -32,-36 -30,-62 -28,-92 Z ${holes}`;
  const hem = F(hemD, R.bottom) + OV(`M -28,-92 L 30,-92 C 32,-62 35,-36 37,${H} L -33,${H} C -32,-36 -30,-62 -28,-92 Z`, R.bottom)
    + tiger + F(`M -32.6,${H - 9} L 36.6,${H - 9} L 37,${H} L -33,${H} Z`, R.trim, 'style="stroke-width:1.4"')
    + LN(`M 26,-90 L 32,${H - 10}`, '#1f0e07', 1.2, 'style="opacity:.6"');

  // 上身
  const top = [
    F('M -8,-246 L 9,-246 L 11,-230 L -9,-230 Z', hs),
    FC('M -17,-237 C -10,-242 8,-242 14,-237 L 23,-222 C 27,-200 25,-178 23,-160 L 24,-148 L -24,-148 L -23,-160 C -26,-186 -27,-214 -17,-237 Z', R.top),
    F('M -10,-239 L 7,-242 L 11,-236 L -5,-232 Z', '#f6ead0', 'style="stroke-width:1.2"'),            // 护领
    LN('M -4,-236 C 2,-224 8,-212 17,-202', R.trim, 3.2),                                                // 交领
  ];
  if (R.pattern === 'buzi') top.push(F('M -14,-212 L 12,-212 L 12,-184 L -14,-184 Z ' + tuanhua(-1, -198, 9, 6), '#e9b232', 'style="stroke-width:1.4"'));   // 补子
  if (R.belt === 'yudai') top.push(F('M -28,-170 L 34,-176 L 36,-162 L -26,-156 Z', '#e9b232', 'style="stroke-width:1.6"'), F(dots(-18, -162.5, 28, -167.5, 6, 2.3), '#c8281f', 'style="stroke-width:.8"'));
  if (R.belt === 'sash') top.push(F('M -23,-163 L 24,-163 L 24,-155 L -23,-155 Z', R.trim, 'style="stroke-width:1.4"'));
  if (R.belt === 'ribbon') top.push(F('M -23,-164 L 23,-164 L 23,-154 L -23,-154 Z', R.trim, 'style="stroke-width:1.4"'));
  if (c.back === 'thorns') top.push(LN('M -22,-206 L 22,-196 M -22,-178 L 23,-170', '#7a5a2a', 3.2));   // 绑荆条的绳

  // 臂：宽袖；箭衣（武生、龙套）是窄袖加马蹄袖口
  const narrow = c.sleeveStyle === 'narrow';
  const upper = narrow ? FC('M -8,-234 C 3,-239 13,-234 12,-222 L 11,-176 C 11,-168 -6,-168 -7,-176 Z', R.top)
    : FC('M -10,-234 C 4,-240 17,-234 16,-220 L 16,-176 C 16,-166 -8,-166 -10,-176 Z', R.top);
  const fore = narrow ? FC('M -7,-178 C -7,-170 11,-170 11,-178 L 11,-130 L -6,-130 Z', R.top) + F('M -8,-134 L 13,-134 L 14,-123 L -8,-123 Z', R.trim, 'style="stroke-width:1.4"')
    : FC('M -10,-178 C -10,-168 16,-168 16,-178 L 18,-128 L -12,-128 Z', R.top)
    + F('M -12,-133 L 18,-133 L 18,-123 L -12,-123 Z', c.sleeve ? '#f6ead0' : R.trim, 'style="stroke-width:1.4"');
  const sleeveShape = L => F(`M -12,-128 L 18,-128 C 20,-110 22,${-128 + L * .6} 20,${-128 + L} C 8,${-128 + L + 7} -4,${-128 + L + 4} -14,${-128 + L - 2} C -15,${-128 + L * .5} -13,-112 -12,-128 Z`, c.sleeve, 'style="fill-opacity:.82;stroke-width:1.4"')
    + LN(`M 2,-124 C 4,${-128 + L * .4} 3,${-128 + L * .7} 2,${-128 + L}`, '#7a6a50', 1, 'style="opacity:.5"');
  return { hs, thigh, shin, shoe, skirtUp, hem, top, upper, fore, sleeveShape };
}

// 组装：所有人形演员共用同一副骨架，只换每块皮的形状
const HANDS_BIG = ['M -4,-124 L 9,-124 C 14,-118 13,-106 8,-102 C 2,-99 -5,-103 -5,-112 Z',
  'M -4,-124 L 9,-124 C 13,-118 13,-110 10,-105 L 10,-86 L 6,-86 L 5,-104 C -3,-104 -6,-112 -4,-124 Z',
  'M -6,-124 L 10,-124 C 16,-120 16,-106 9,-102 C 1,-98 -7,-103 -6,-114 Z'];
function assembleBones(c, { hs, thigh, shin, shoe, skirtUp, hem, top, upper, fore, sleeveShape }) {
  const PV = HU_PIVOT, HP = HANDS_BIG;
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
  bones.push({ id: 'cloud', parent: 'root', pivot: [0, 0], z: 9, shapes: [`<g class="cloudFt" style="opacity:0">${F('M -70,-4 C -92,-6 -96,-30 -72,-36 C -70,-58 -38,-64 -24,-46 C -12,-70 26,-68 34,-42 C 56,-50 80,-30 66,-14 C 86,-10 82,6 60,6 L -60,6 C -84,6 -90,-2 -70,-4 Z', '#f6f2e8', 'style="fill-opacity:.92;stroke:#5a7fa3;stroke-width:2"')}${LN('M -50,-14 C -36,-20 -26,-14 -18,-18 M 14,-12 C 26,-18 38,-12 48,-16', '#5a7fa3', 1.6)}</g>`] });   // 腾云用的脚下云，平时不显示
  if (c.sleeve) {
    bones.push({ id: 'sleeveF', parent: 'foreF', pivot: [3, -126], z: -1, far: 1, shapes: [sleeveShape(c.sleeveLen)] });
    bones.push({ id: 'sleeveN', parent: 'foreN', pivot: [3, -126], z: -1, shapes: [sleeveShape(c.sleeveLen)] });
  }
  if (c.beard) bones.push({ id: 'beard', parent: 'head', pivot: [17, -254], z: 2, shapes: BEARD[c.beard.kind](c.beard.color) });
  if (c.prop) bones.push({ id: 'prop', parent: 'foreN', pivot: PV.wrist, z: -2, shapes: PROPS[propOf(c.prop)] });
  if (c.prop && PROP_HANG[c.prop]) bones.push({ id: 'propHang', parent: 'prop', pivot: PROP_HANG[c.prop].pivot, z: 1, shapes: PROP_HANG[c.prop].shapes });
  if (c.items && c.items.length) bones.push({ id: 'item', parent: 'foreN', pivot: PV.wrist, z: 2,
    shapes: c.items.map((n, i) => `<g class="itm" style="display:none">${ITEMS[n].join('')}</g>`) });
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
  slN: 0, slF: 0, hN: 0, hF: 0, pr: 0, dip: 0, tilt: 0, talk: 0, shake: 0,
  fl: 0, bh: 0, it: 0, prg: 0, cloud: 0 };   // fl 所在高度（城楼上为负）；bh 画在桌后；it 手里拿着第几个物件（0 = 空手）

function initHuman(pp) {
  pp.hand = { N: [0, 1, 2].map(i => pp.root.querySelector('.hN' + i)), F: [0, 1, 2].map(i => pp.root.querySelector('.hF' + i)) };
  pp.handNow = { N: 0, F: 0 };
  pp.items = [...pp.root.querySelectorAll('.itm')]; pp.itNow = 0; pp.cloudFt = pp.root.querySelector('.cloudFt'); pp.cloudNow = -1;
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
  if (pp.gs.prop) rot('prop', P.pr * (1 - P.prg) + P.prg * (-(base + aN - P.elN) + 6));   // prg=1：兵器自然下垂（不用时），prg=0：按 pr 端着
  if (pp.gs.propHang) { const pa = P.pr * (1 - P.prg) + P.prg * (-(base + aN - P.elN) + 6); rot('propHang', -(base + aN - P.elN + pa) + 3 * Math.sin(TAU * .8 * t + seed)); }
  if (pp.cloudFt && P.cloud !== pp.cloudNow) { pp.cloudFt.style.opacity = clamp(P.cloud).toFixed(2); pp.cloudNow = P.cloud; }
  if (pp.items.length) { const want = Math.round(P.it); if (want !== pp.itNow) { pp.items.forEach((e, i) => { e.style.display = i + 1 === want ? '' : 'none'; }); pp.itNow = want; } }


  const by = P.y + P.fl + P.dip - w * 3.5 * (.5 + .5 * Math.cos(2 * ph));
  pp.root.setAttribute('transform', `translate(${P.x.toFixed(1)} ${(GROUND + by).toFixed(1)}) rotate(${P.tilt.toFixed(2)}) scale(${(P.face * P.s).toFixed(3)} ${P.s})`);
}
