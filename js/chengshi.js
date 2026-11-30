/* ====================================================================
   程式库（动作库）+ 剧本编译器
   ---------------------------------------------------------------
   剧本是纯数据（JSON），模型以后只需要写这个；它只能从 DO 里选动作，不能写关节角度：
   {
     title, sub, scene: 'hall',
     cast:   { 角色id: { role: '生'|'旦'|'老生'|'净', name: '显示名', ...行头覆盖 } },
     script: [ 步, 步, ... ]          // 步 = 一个动作，或 [动作, 动作] 表示同时进行
   }
   动作 = { who: 角色id, do: 程式名, ...参数 }；旁白不需要 who。
   编译器负责：分配时间、动作之间的衔接（每个程式结束回到"站姿"）、站位、朝向、
   前置条件（跪着要走 → 先自动"起身"；没上场就说话 → 先自动"上场"），以及音效和字幕。
==================================================================== */
const MARKS = { 左外: -120, 左: 250, 左中: 455, 中: 640, 右中: 825, 右: 1030, 右外: 1400 };
const START = 3.4, GAP = .2;
const BODY = ['lean', 'head', 'thN', 'knN', 'thF', 'knF', 'foot', 'shN', 'elN', 'shF', 'elF', 'slN', 'slF', 'hN', 'hF', 'pr', 'prg', 'dip', 'y', 'tilt', 'talk', 'shake'];

class Actor {
  constructor(id, spec, i) {
    let holdItem = null;
    if (spec.prop && !propOf(spec.prop) && itemOf(spec.prop)) { holdItem = itemOf(spec.prop); spec = { ...spec, prop: null }; }   // 把物件写成了道具：开场就捧在手里
    this.id = id; this.name = spec.name || id;
    this.cfg = roleCfg(spec); this.cfg.seed = i * 1.7;
    this.s = this.cfg.s; this.fem = !!this.cfg.fem; this.role = this.cfg.role; this.seatH = 92;
    this.stand = { ...Object.fromEntries(BODY.map(k => [k, 0])), pr: this.cfg.pr || 0, prg: ['sword', 'dao', 'bang'].includes(propOf(this.cfg.prop)) ? 1 : 0, ...this.cfg.rest };
    this.rig = new Rig({ ...HU_DEF, ...this.stand, s: this.s, x: MARKS.左外 - 200 });
    this.x = MARKS.左外 - 200; this.face = 1; this.posture = 'off'; this.t = 0;
    this.fl = 0; this.hold = null; this.items = [];
    if (holdItem) { this.hold = holdItem; this.rig.tracks.it[0].v = this.itemIndex(holdItem); }
  }
  go(t0, t1, p, e) { this.rig.go(t0, t1, p, e); if (p.x != null) this.x = p.x; if (p.face != null) this.face = p.face; if (p.fl != null) this.fl = p.fl; }
  itemIndex(name) { let i = this.items.indexOf(name); if (i < 0) { this.items.push(name); i = this.items.length - 1; } return i + 1; }
  restPose() {
    let s = this.stand;
    if (this.riding) s = { ...s, dip: 10 * this.s, thN: 20, knN: 28, thF: 8, knF: 28, lean: 2, shN: 118, elN: 64, pr: -40, shF: 46, elF: 72, hF: 2 };   // 骑马：屈膝、扬鞭、一手勒缰
    if (this.hold) s = { ...s, shN: 30, elN: 96, shF: 34, elF: 92, hN: 0, hF: 0 };   // 捧着物件时双手在胸前
    if (this.posture === 'kneel') return { ...s, thN: 0, thF: 0, knN: 94, knF: 94, foot: 150, dip: 72 * this.s, lean: 6, head: 8, shN: 30, elN: 96, shF: 34, elF: 94, hN: 0, hF: 0 };
    if (this.posture === 'sit') return { ...s, thN: 82, knN: 84, thF: 78, knF: 84, foot: 0, dip: 146 * this.s - this.seatH - 6, lean: -2 };
    if (this.posture === 'down') return { ...s, tilt: this.downTilt, y: -30 * this.s, lean: 0, head: 4, shN: 14, elN: 12, shF: 8, elF: 10, thN: 4, knN: 8, thF: -2, knF: 4, hN: 0, hF: 0 };
    return { ...s };
  }
  rest(t, d = .45, e = 'io') { this.go(t, t + d, this.restPose(), e); return t + d; }
}

/* ---------- 编译上下文里的小工具 ---------- */
function turnTo(A, t, dir) {
  if (!dir || A.face === dir) return t;
  A.go(t, t + .35, { face: dir }, 'io'); return t + .35;
}
function dirTo(A, B) { return Math.sign(B.x - A.x) || A.face; }
function walkTo(A, t, x) {
  const dist = x - A.x; if (Math.abs(dist) < 2) return t;
  A.near = null;
  if (A.rig.at(t).bh > .5) A.go(t, t + .001, { bh: 0 });   // 从桌后的座位离开
  // 小挪步、或往身后退不远：不转身（否则会先背过身去再转回来）
  if (Math.abs(dist) < 40 || (Math.sign(dist) !== A.face && Math.abs(dist) < 130)) return stepTo(A, t, x);
  t = turnTo(A, t, Math.sign(dist));
  const raw = Math.abs(dist) / A.cfg.speed, dur = Math.max(.9, raw > 3 ? 3 + (raw - 3) * .4 : raw);   // 远路走"圆场"：碎步加快，不拖时间
  A.go(t, t + .3, { walk: 1 }); A.go(t, t + dur, { x }, 'io'); A.go(t + dur - .35, t + dur, { walk: 0 });
  return t + dur;
}
const STAGE_X = [150, 1130];   // 台上能站的范围（退步、留距不出这个范围）
function stepTo(A, t, x) {   // 碎步挪到 x，朝向不变（可以退步）
  x = clamp(x, STAGE_X[0], STAGE_X[1]);
  const dx = x - A.x; if (Math.abs(dx) < 2) return t;
  const dur = Math.max(.55, .35 + Math.abs(dx) / 260);
  A.go(t, t + .2, { walk: .6 }); A.go(t, t + dur, { x }, 'io'); A.go(t + dur - .2, t + dur, { walk: 0 });
  return t + dur;
}
const gapOf = (A, B) => 150 * (A.s + B.s) / 2;
// 倒地的方向：默认向后（-1），身后没地方（会倒到台外）就向前（+1）
function fallSide(A, want = -1) { return (A.x + want * A.face * 300 * A.s < 60 || A.x + want * A.face * 300 * A.s > 1220) ? -want : want; }
// 留距：有些程式需要空间（作揖要弯腰、亮相要伸臂），离对方太近就先退半步
function keepSpace(A, t, B, k) {
  if (!B) return t;
  const min = gapOf(A, B) * k; if (Math.abs(A.x - B.x) >= min - 1) return t;
  let x = B.x + (Math.sign(A.x - B.x) || -A.face) * min;
  if (x < STAGE_X[0] || x > STAGE_X[1]) x = clamp(x, STAGE_X[0], STAGE_X[1]);   // 背后没地方退了：能退多少退多少
  return stepTo(A, t, x);
}
function nearX(A, B) {   // 走到 B 身边：站在 A 来的那一侧
  const side = Math.sign(A.x - B.x) || -B.face;
  return B.x + side * gapOf(A, B);
}
function onStage(C, but) { return Object.values(C.actors).filter(a => a !== but && a.posture !== 'off'); }
function nearest(C, A) {
  let best = null; for (const b of onStage(C, A)) if (!best || Math.abs(b.x - A.x) < Math.abs(best.x - A.x)) best = b; return best;
}
function facePartner(A, t, C) { const b = nearest(C, A); return b ? turnTo(A, t, dirTo(A, b)) : t; }
// 位置 → { x, floor }。floor 是所在高度（台面为 0，城楼上为负）
const MARK_ALIAS = { left: '左', right: '右', center: '中', centre: '中', middle: '中', 'left-center': '左中', 'right-center': '右中', 台左: '左', 台右: '右', 台中: '中', 中间: '中', 正中: '中', 左边: '左', 右边: '右', 左侧: '左', 右侧: '右', 下场门: '左外', 上场门: '右外' };
function resolvePos(A, to, C) {
  const sc = C.scene || {};
  if (typeof to === 'string' && MARK_ALIAS[to.toLowerCase ? to.toLowerCase() : to]) to = MARK_ALIAS[to.toLowerCase()];
  if (typeof to === 'number') return { x: to, floor: A.fl };
  if (to in MARKS) return { x: MARKS[to], floor: 0 };
  if (sc.marks && to in sc.marks) return { x: sc.marks[to].x, floor: sc.marks[to].floor || 0 };
  if (sc.seats && to in sc.seats) return { x: sc.seats[to].x, floor: sc.seats[to].floor || 0 };
  const byName = typeof to === 'string' && (C.actors[to] || Object.values(C.actors).find(x => x.name === to));
  if (byName) return { x: nearX(A, byName), floor: byName.fl };
  throw new Error(`不认识的位置 "${to}"（可用：${[...Object.keys(MARKS), ...Object.keys(sc.marks || {}), ...Object.keys(sc.seats || {})].join('、')}，或角色id）`);
}
const resolveX = (A, to, C) => resolvePos(A, to, C).x;
// 站位让位：要去的地方已经有人（同一高度），就在自己来的那一侧让开
function freeX(A, x, C, fl = A.fl) {
  for (let k = 0; k < 4; k++) {
    const B = onStage(C, A).find(b => Math.abs(b.fl - fl) < 1 && Math.abs(b.x - x) < gapOf(A, b) * .9);
    if (!B) return x;
    const side = Math.sign(A.x - B.x) || (x < 640 ? -1 : 1);
    x = B.x + side * gapOf(A, B);
  }
  return x;
}
function target(C, id, who, allowDir) {
  if (!id) return null;
  if (allowDir && !C.actors[id] && typeof id === 'string') {   // 指向一个方向/站位（"指 左"、"望 右"）：当作一个不动的假人
    const k = MARK_ALIAS[id.toLowerCase()] || id, x = k in MARKS ? MARKS[k] : (k === '左' || k === '前' ? -9999 : k === '右' ? 9999 : null);
    if (x != null) return { x: k === '左' ? -9999 : k === '右' ? 9999 : x, fl: who ? who.fl : 0, s: 1, name: k, posture: 'stand', t: 0, dummy: true };
  }
  let B = C.actors[id] || Object.values(C.actors).find(x => x.name === id);   // 也认显示名（"跪 秦王"）
  if (!B) throw new Error(`没有角色 "${id}"`);
  if (B === who) { const o = nearest(C, who); if (!o) throw new Error('对象不能是自己'); C.warnings.push(`${who.name} 的对象写成了自己，改为最近的 ${o.name}`); B = o; }
  return B;
}
const sentences = s => (String(s).match(/[^。！？!?；;]+[。！？!?；;]*/g) || [String(s)]).map(x => x.trim()).filter(Boolean);

/* ====================================================================
   程式（每个 run(A, t, 参数, C) 从 t 开始写关键帧，返回结束时间；结束时回到当前姿态的"站姿"）
   need: 'off' 须未上场 / 'stand' 须站着 / 'on' 在台上即可（站、跪、坐都行）
==================================================================== */
const DO = {
  上场: { need: 'off', args: 'to? from?', doc: '从台侧走上来；to 站位（默认左中/右中），from 左|右',
    run(A, t, a, C) {
      const to = a.to || (C.entered++ % 2 ? '右中' : '左中');
      const pos = resolvePos(A, to, C), from = a.from || (pos.x < 640 ? '左' : '右');
      C.cue(t, 'drum'); C.cue(t + .25, 'drumS');
      A.x = from === '左' ? MARKS.左外 : MARKS.右外;   // 让位按"从哪边来"算
      const x = (typeof to === 'string' && !C.actors[to]) ? freeX(A, pos.x, C, pos.floor) : pos.x;
      if (pos.floor < -1) {   // 上高处（城楼）：从垛口后面升上来，像走上台阶
        A.go(t, t + .001, { x, fl: pos.floor + 170, face: x < 640 ? 1 : -1 }); A.posture = 'stand';
        A.go(t + .05, t + 1.4, { fl: pos.floor }, 'out');
        return facePartner(A, t + 1.5, C);
      }
      const x0 = from === '左' ? MARKS.左外 : MARKS.右外;
      A.go(t, t + .001, { x: x0, face: from === '左' ? 1 : -1, fl: 0 }); A.posture = 'stand';
      t = walkTo(A, t + .05, x);
      C.cue(t - .1, 'clap');
      return facePartner(A, t, C);
    } },
  下场: { need: 'stand', args: 'to?', doc: '走下台；to 左|右（默认较近的一侧）',
    run(A, t, a, C) {
      if (A.fl < -1) {   // 从高处下去：沉到垛口后面
        A.go(t, t + 1.2, { fl: A.fl + 170 }, 'in'); A.posture = 'off';
        A.go(t + 1.2, t + 1.201, { x: MARKS.左外 - 200, fl: 0 }); return t + 1.25;
      }
      const side = a.to || (A.x < 640 ? '左' : '右');
      t = walkTo(A, t, side === '左' ? MARKS.左外 - 60 : MARKS.右外 + 60);
      A.posture = 'off'; return t;
    } },
  走: { need: 'stand', args: 'to', doc: '走到某站位，或某角色身边',
    run(A, t, a, C) {
      const pos = resolvePos(A, a.to, C);
      if (Math.abs(pos.floor - A.fl) > 1) throw new Error(`${a.to} 和 ${A.name} 不在同一高度（上下城楼要先"下场"再"上场"）`);
      t = walkTo(A, t, (typeof a.to === 'string' && !C.actors[a.to]) ? freeX(A, pos.x, C) : pos.x); return a.face === false ? t : facePartner(A, t, C);
    } },
  转身: { need: 'stand', args: '', doc: '原地转身', run(A, t) { return turnTo(A, t, -A.face) + .1; } },
  面向: { need: 'on', args: 'to', doc: '转向某角色', run(A, t, a, C) { return turnTo(A, t, dirTo(A, target(C, a.to, A, 1))); } },
  停: { need: null, args: 'sec?', doc: '停顿（秒，默认 1）', run(A, t, a) { return t + (+a.sec || 1); } },

  说: { need: 'on', args: 'text to? mood?', doc: '念白，出字幕；mood 平|喜|怒|悲|急',
    run(A, t, a, C) { return speak(A, t, a, C, false); } },
  唱: { need: 'on', args: 'text to? mood?', doc: '唱，比念白慢，身子随板摇',
    run(A, t, a, C) { return speak(A, t, a, C, true); } },

  作揖: { need: 'stand', args: 'to?', doc: '拱手作揖（旦角自动改为"万福"）',
    run(A, t, a, C) {
      const B = target(C, a.to, A, 1) || nearest(C, A); if (B) { t = keepSpace(A, t, B, 1.55); t = turnTo(A, t, dirTo(A, B)); }
      if (A.fem) {       // 万福：双手合于右胯，屈膝低头
        A.go(t, t + .5, { shN: 4, elN: 58, shF: 8, elF: 60, thN: 4, thF: -6, knN: 26, knF: 26, dip: 12, head: 14, lean: 8 });
        C.cue(t + .45, 'clap', .6);
        A.go(t + 1.1, t + 1.5, { knN: 0, knF: 0, dip: 0, head: 6, lean: 3 });
        return A.rest(t + 1.5);
      }
      A.go(t, t + .4, { shN: 36, elN: 98, shF: 40, elF: 96, hN: 0, hF: 0, lean: 4 });
      A.go(t + .45, t + .9, { lean: 20, head: 12 }); C.cue(t + .85, 'clap', .7);
      A.go(t + 1.3, t + 1.7, { lean: 4, head: 0 });
      return A.rest(t + 1.7);
    } },
  点头: { need: 'on', args: 'n?', doc: '点头（n 次，默认 2）',
    run(A, t, a) { const h = A.restPose().head; for (let i = 0; i < (+a.n || 2); i++) { A.go(t, t + .2, { head: h + 14 }); A.go(t + .2, t + .42, { head: h }); t += .44; } return t; } },
  摇头: { need: 'on', args: 'n?', doc: '摇头叹息',
    run(A, t, a) { const h = A.restPose().head; A.go(t, t + .25, { head: h + 10 }); t += .25;
      for (let i = 0; i < (+a.n || 2); i++) { A.go(t, t + .16, { head: h + 2 }); A.go(t + .16, t + .32, { head: h + 12 }); t += .32; }
      A.go(t, t + .3, { head: h }); return t + .3; } },
  指: { need: 'on', args: 'to', doc: '剑指指向某人',
    run(A, t, a, C) {
      const B = target(C, a.to, A, 1); if (B && A.posture === 'stand') t = turnTo(A, t, dirTo(A, B));
      A.go(t, t + .32, { shN: 80, elN: 6, hN: 1, lean: A.stand.lean + 6, head: A.stand.head - 4, slN: -20 }, 'out'); C.cue(t + .3, 'clap', .7);
      return A.rest(t + 1.3);
    } },
  拂袖: { need: 'stand', args: 'turn?', doc: '甩袖（生气、不屑）；turn 为真时甩完背过身去',
    run(A, t, a, C) {
      A.go(t, t + .3, { shN: 100, elN: 50, slN: -60, lean: 2 }, 'out');
      A.go(t + .3, t + .55, { shN: -24, elN: 8, slN: 70, lean: -4, head: -12 }, 'in'); C.cue(t + .35, 'whoosh', .8);
      t = A.rest(t + .9, .5);
      return a.turn ? turnTo(A, t, -A.face) : t;
    } },
  惊: { need: 'stand', args: '', doc: '吃惊后退半步，双手扬起',
    run(A, t, a, C) {
      A.go(t, t + .25, { x: A.x - A.face * 40, shN: 115, elN: 70, shF: 120, elF: 64, lean: -14, head: -14, slN: -40, slF: -40, hN: 0, hF: 0 }, 'out');
      C.cue(t, 'clap'); C.cue(t + .1, 'gong', .5);
      A.go(t + .25, t + .3, { shake: .6 }); A.go(t + .9, t + 1.0, { shake: 0 });
      return A.rest(t + 1.05, .5);
    } },
  怒: { need: 'stand', args: '', doc: '跺脚，握拳发抖',
    run(A, t, a, C) {
      A.go(t, t + .25, { thN: 34, knN: 52, shN: 62, elN: 96, hN: 2, shF: 34, elF: 80, hF: 2, lean: -6, head: -6 }, 'out');
      A.go(t + .25, t + .37, { thN: A.stand.thN, knN: A.stand.knN }, 'in');
      C.cue(t + .37, 'thud'); C.shake(t + .37, 3); C.cue(t + .45, 'drumS'); C.cue(t + .7, 'drumS');
      A.go(t + .37, t + .45, { shake: 1 }); A.go(t + 1.2, t + 1.3, { shake: 0 });
      return A.rest(t + 1.3, .5);
    } },
  笑: { need: 'on', args: '', doc: '仰头大笑',
    run(A, t, a, C) {
      A.go(t, t + .4, { lean: A.restPose().lean - 10, head: -16, shN: 22, elN: 84, shF: 18, elF: 86 });
      A.go(t + .35, t + .45, { shake: .7 }); A.go(t + 1.5, t + 1.6, { shake: 0 });
      return A.rest(t + 1.6, .5);
    } },
  哭: { need: 'on', args: '', doc: '以袖掩面而泣',
    run(A, t, a, C) {
      A.go(t, t + .5, { shN: 40, elN: 140, hN: 0, head: 16, lean: A.restPose().lean + 8, slN: 30 });
      A.go(t + .5, t + .6, { shake: .45 }); A.go(t + 2.0, t + 2.1, { shake: 0 });
      return A.rest(t + 2.1, .5);
    } },
  跪: { need: 'stand', args: 'to?', doc: '双膝跪下（拱手）',
    run(A, t, a, C) {
      const B = target(C, a.to, A, 1); if (B) t = turnTo(A, t, dirTo(A, B));
      A.posture = 'kneel'; A.go(t, t + .6, A.restPose(), 'io'); C.cue(t + .55, 'thud', .7);
      return t + .8;
    } },
  起身: { need: 'on', args: '', doc: '从跪、坐、倒地站起来',
    run(A, t) { if (A.posture === 'stand') return t; const wasDown = A.posture === 'down'; A.posture = 'stand'; return A.rest(t, wasDown ? 1.0 : .7); } },
  坐: { need: 'stand', args: 'at', doc: '坐下：at 左椅|右椅（座位由场景提供）',
    run(A, t, a, C) {
      const seats = (C.scene || {}).seats || {}, names = Object.keys(seats);
      if (!names.length) throw new Error('这个场景没有座位');
      const at = a.at || names.reduce((b, n) => Math.abs(seats[n].x - A.x) < Math.abs(seats[b].x - A.x) ? n : b, names[0]), st = seats[at];
      if (!st) throw new Error(`没有座位 "${at}"（可用：${names.join('、')}）`);
      if (Math.abs((st.floor || 0) - A.fl) > 1) throw new Error(`座位 ${at} 不在 ${A.name} 所在的高度`);
      t = walkTo(A, t, st.x);
      if (st.behind) A.go(t, t + .001, { bh: 1 });   // 坐到桌后（正座、琴台）
      const other = nearest(C, A);
      t = turnTo(A, t, st.face || (other ? dirTo(A, other) : (st.x < 640 ? 1 : -1)));
      A.seatH = st.h; A.posture = 'sit'; A.go(t, t + .6, A.restPose()); C.cue(t + .55, 'clap', .5);
      return t + .7;
    } },
  扶: { need: 'stand', args: 'to', doc: '上前扶起跪着/倒地的人（双人程式）',
    run(A, t, a, C) {
      const B = target(C, a.to, A);
      if (B.posture === 'stand' || B.posture === 'sit') {   // 扶一个站着的人 = 搀扶（醉了、伤了、老了）：走到身边、手托住他的胳膊
        t = Math.max(t, B.t);
        t = walkTo(A, t, B.x - B.face * gapOf(A, B) * .5); t = turnTo(A, t, dirTo(A, B));
        A.go(t, t + .5, { shN: 58, elN: 46, shF: 40, elF: 60, hN: 0, hF: 0, lean: A.restPose().lean + 10, head: A.restPose().head + 4 });
        A.near = B;   // 搀扶着：两人贴近是故意的
        return t + 1.2;
      }
      if (B.posture !== 'kneel' && B.posture !== 'down') throw new Error(`${B.name} 没有跪着或倒地，不能扶`);
      if (B.dead) {   // 扶一个已经死去的人：跪在旁边抚尸
        t = walkTo(A, t, B.x + (Math.sign(A.x - B.x) || -B.face) * gapOf(A, B) * 1.1);
        t = turnTo(A, t, dirTo(A, B));
        A.posture = 'kneel'; A.go(t, t + .6, { ...A.restPose(), lean: 26, head: 16, shN: 62, elN: 24, shF: 56, elF: 30 }); C.cue(t + .55, 'thud', .6);
        return t + 1.4;
      }
      t = walkTo(A, t, B.x + (Math.sign(A.x - B.x) || -B.face) * gapOf(A, B) * .8);
      t = turnTo(A, t, dirTo(A, B));
      A.go(t, t + .45, { shN: 64, elN: 30, shF: 70, elF: 26, hN: 0, hF: 0, lean: 18, head: 8 });
      const tb = Math.max(t + .35, B.t);
      B.posture = 'stand'; B.go(tb, tb + .8, B.restPose()); B.t = tb + .8;
      t = A.rest(Math.max(t + 1.15, tb + .8));
      return keepSpace(A, t, B, 1.1);
    } },
  亮相: { need: 'stand', args: 'name?', doc: '定格亮相（name 会以大字显示）',
    run(A, t, a, C) {
      t = keepSpace(A, t, nearest(C, A), 1.4);
      C.cue(t, 'roll', 1); C.cue(t + .55, 'gong', 1.2);
      if (A.fem) A.go(t, t + .5, { shN: 126, elN: 84, shF: 22, elF: 70, head: -8, lean: -6, thN: 10, knN: 16, thF: -6, knF: 10, slN: -30 }, 'out');
      else A.go(t, t + .5, { shN: 150, elN: 30, hN: 1, shF: -36, elF: 20, thN: 20, knN: 12, thF: -24, knF: 18, dip: 8, lean: -4, head: -12, slF: 40 }, 'out');
      A.go(t + .5, t + .62, { head: A.fem ? -2 : -4 }, 'snap'); C.shake(t + .55, 2.5);
      if (a.name) C.moves.push([t + .4, t + 2.3, a.name]);
      return A.rest(t + 1.9, .5);
    } },
  挥手: { need: 'on', args: 'to?', doc: '举手挥一挥（打招呼、道别）',
    run(A, t, a, C) {
      const B = target(C, a.to, A, 1); if (B && A.posture === 'stand') t = turnTo(A, t, dirTo(A, B));
      A.go(t, t + .35, { shN: 150, elN: 30, hN: 0, head: A.restPose().head - 6 }, 'out');
      for (let i = 0; i < 3; i++) { A.go(t + .35 + i * .36, t + .53 + i * .36, { elN: 62 }); A.go(t + .53 + i * .36, t + .71 + i * .36, { elN: 30 }); }
      return A.rest(t + 1.5, .45);
    } },
  害羞: { need: 'on', args: '', doc: '低头、双手收在身前（旦角常用）',
    run(A, t, a, C) {
      A.go(t, t + .5, { head: 18, lean: A.restPose().lean + 4, shN: 6, elN: 56, shF: 10, elF: 54, hN: 0, hF: 0 });
      A.go(t + .5, t + 1.0, { head: 12 }); A.go(t + 1.0, t + 1.4, { head: 18 });
      return A.rest(t + 1.8, .6);
    } },
  倒地: { need: 'stand', args: 'dir?', doc: '倒下：dir 后|前',
    run(A, t, a, C) {
      const fs = fallSide(A, a.dir === '前' ? 1 : -1);
      A.downTilt = fs * A.face * 86;
      A.go(t, t + .3, { lean: fs > 0 ? 10 : -14, head: -10, shN: 90, elN: 30, shF: 70, elF: 20 }, 'out');
      A.posture = 'down'; A.go(t + .3, t + 1.0, A.restPose(), 'in');
      C.cue(t + 1.0, 'thud'); C.shake(t + 1.0, 5); C.fx.push({ k: 'dust', t: t + 1.0, x: A.x + fs * A.face * 150 * A.s, y: GROUND, s: .8 });
      return t + 1.3;
    } },
  打: { need: 'stand', args: 'to', doc: '上前一拳/一掌打对方，对方踉跄（双人程式）',
    run(A, t, a, C) {
      const B = target(C, a.to, A);
      if (B.posture !== 'stand') throw new Error(`${B.name} 没有站着，不能打`);
      t = walkTo(A, t, B.x + (Math.sign(A.x - B.x) || -B.face) * gapOf(A, B) * .85);
      t = turnTo(A, t, dirTo(A, B));
      A.go(t, t + .35, { shN: 150, elN: 50, hN: 2, lean: -8, thN: 10, thF: -14 });
      const th = t + .5;
      A.go(t + .35, th, { shN: 76, elN: 4, lean: 18, thN: 24, knN: 18, thF: -22 }, 'in');
      C.cue(th - .15, 'whoosh'); C.cue(th, 'thud'); C.shake(th, 4);
      C.fx.push({ k: 'hit', t: th, x: B.x - dirTo(A, B) * 20, y: GROUND - 190 * B.s, r: 40 });
      const tb = Math.max(th, B.t), d = dirTo(A, B);
      B.go(tb, tb + .3, { x: B.x + d * 60, lean: -18, head: -14, shN: 40, shF: 50, shake: .6 }, 'out');
      B.go(tb + .3, tb + .4, { shake: 0 }); B.t = B.rest(tb + .5, .5);
      return A.rest(th + .45, .5);
    } },
};

/* 念白/唱：按句切字幕，每句配一个手势；mood 改变身段 */
function speak(A, t, a, C, sing) {
  const B = target(C, a.to, A, 1);
  if (B && A.posture === 'stand') t = turnTo(A, t, dirTo(A, B));
  const rp = A.restPose(), mood = a.mood || '平';
  const M = { 平: {}, 喜: { head: rp.head - 6, lean: rp.lean - 3 }, 怒: { head: rp.head - 6, shake: .25 }, 悲: { head: rp.head + 12, lean: rp.lean + 5 }, 急: { lean: rp.lean + 6 } }[mood] || {};
  if (sing) C.cue(t, 'clap', .8);
  const segs = sentences(a.text);
  segs.forEach((seg, i) => {
    const len = seg.replace(/[，。！？、；：“”‘’,.!?\s]/g, '').length;
    const d = clamp((sing ? 1.1 : .7) + len * (sing ? .34 : .21), 1.6, sing ? 9 : 7);
    C.caps.push([t, t + d, sing ? `「${seg}」` : seg, A.name]);
    A.go(t, t + .25, { talk: sing ? .6 : 1, ...M });
    if (A.posture === 'stand' || A.posture === 'sit') {
      const k = (i + Math.round(A.cfg.seed * 3)) % 3;
      const g = A.fem ? [{ shN: rp.shN + 22, elN: 80 }, { shF: rp.shF + 26, elF: 76 }, { shN: rp.shN + 30, elN: 96, slN: -20 }][k]
        : mood === '怒' ? { shN: 78, elN: 10, hN: 1 }
        : [{ shN: rp.shN + 30, elN: 50 }, { shN: rp.shN + 12, elN: 94 }, { shF: rp.shF + 34, elF: 60 }][k];
      A.go(t + .3, t + .8, g);
      A.go(t + d - .6, t + d - .2, { shN: rp.shN, elN: rp.elN, shF: rp.shF, elF: rp.elF, hN: 0, slN: 0 });
    }
    if (sing) { const l0 = M.lean != null ? M.lean : rp.lean; A.go(t + .25, t + d * .5, { lean: l0 + 4 }); A.go(t + d * .5, t + d - .3, { lean: l0 }); }
    A.go(t + d - .25, t + d, { talk: 0, ...(Object.keys(M).length ? Object.fromEntries(Object.keys(M).map(k => [k, rp[k]])) : {}) });
    t += d + .12;
  });
  return t;
}

/* ====================================================================
   编译：剧本 JSON → 引擎需要的剧本对象
==================================================================== */
// 程式的别名：模型常会写出意思相同的另一个词
const DO_ALIAS = { 进场: '上场', 入场: '上场', 登场: '上场', 退场: '下场', 退下: '下场', 走到: '走', 行: '走', 回身: '转身',
  念: '说', 念白: '说', 道: '说', 白: '说', 唱段: '唱', 拱手: '作揖', 行礼: '作揖', 施礼: '作揖', 万福: '作揖', 鞠躬: '作揖',
  吃惊: '惊', 惊讶: '惊', 大惊: '惊', 发怒: '怒', 生气: '怒', 大怒: '怒', 大笑: '笑', 冷笑: '笑', 哭泣: '哭', 掩面: '哭', 叹气: '摇头', 叹: '摇头',
  跪下: '跪', 下跪: '跪', 跪拜: '跪', 站起: '起身', 起来: '起身', 坐下: '坐', 搀扶: '扶', 扶起: '扶', 招手: '挥手', 低头: '害羞',
  死: '倒地', 身亡: '倒地', 晕倒: '倒地', 摔倒: '倒地', 打人: '打', 推: '打',
  远望: '望', 眺望: '望', 四望: '张望', 环顾: '张望', 东张西望: '张望', 退: '后退', 退步: '后退', 捋须: '捋髯', 抚须: '捋髯', 拭汗: '擦汗', 抹汗: '擦汗',
  拿: '捧', 拿着: '捧', 双手捧: '捧', 托: '捧', 交给: '递', 递给: '递', 呈上: '递', 献: '递', 扔: '丢', 丢下: '丢', 掉: '丢', 捡: '拾', 捡起: '拾', 拾起: '拾', 举起: '举', 高举: '举',
  端详: '看', 观看: '看', 饮酒: '衔杯', 喝酒: '衔杯', 醉酒: '醉步', 踉跄: '醉步', 无奈: '摊手', 两手一摊: '摊手', 整衣: '整冠', 正冠: '整冠', 甩袖: '抖袖', 挠头: '抓耳挠腮', 驾云: '腾云', 腾空: '腾云', 舞棍: '耍棍', 耍棒: '耍棍', 跨马: '上马', 骑上马: '上马', 收: '收起', 藏起: '收起', 弹琴: '抚琴', 打斗: '对打', 开打: '对打', 交手: '对打', 跟头: '翻', 翻跟头: '翻', 筋斗: '翻',
  趟马: '骑马', 策马: '骑马', 打马: '骑马', 勒住马: '勒马', 拔剑自刎: '自刎', 偷听: '偷看', 窥看: '偷看', 拦: '摆手', 摇手: '摆手', 绣花: '做针线' };

function compilePlay(json) {
  const C = { actors: {}, caps: [], moves: [], cues: [[START - .4, 'gong', 1], [START - .2, 'drum']], shakes: [], fx: [], warnings: [], entered: 0,
    ground: {}, stage: new Rig({ light: 1, dark: 0, door: 0 }),
    cue(t, k, v) { this.cues.push(v == null ? [t, k] : [t, k, v]); }, shake(t, a) { this.shakes.push({ t, a }); } };
  const sceneName = n => { const k = SCENE_ALIAS[n] || n; if (!SCENES[k]) throw new Error(`没有场景 "${n}"（可用：${Object.keys(SCENES).filter(x => x !== '景阳冈').join('、')}）`); return k; };
  C.sceneName = sceneName(json.scene || '厅堂'); C.scene = SCENES[C.sceneName]; C.sceneTL = [[0, C.sceneName]];
  C.seats = SCENE_SEATS[C.sceneName] || null;
  Object.entries(json.cast).forEach(([id, spec], i) => { C.actors[id] = new Actor(id, spec, i); });
  // 地上的物件（丢下、拾起）：每个物件一个小"木偶"，有自己的位置轨道
  C.groundItem = name => C.ground[name] || (C.ground[name] = { rig: new Rig({ x: -500, y: 0, rot: 0, show: 0 }), x: -500, on: false });

  const ensure = (A, need, t, where) => {
    if (need === 'off' && A.posture !== 'off') throw new Error(`${A.name} 已经在台上`);
    if ((need === 'stand' || need === 'on') && A.posture === 'off') {
      C.warnings.push(`${where}：${A.name} 还没上场，自动补"上场"`);
      t = DO.上场.run(A, t, {}, C);
    }
    if (need === 'stand' && A.posture !== 'stand') t = DO.起身.run(A, t, {}, C);
    return t;
  };
  // 舞台指令：没有 who 的步骤
  const DIRECT = {
    旁白(a, t) { for (const seg of sentences(a.text || '')) { const d = clamp(.8 + seg.length * .2, 1.8, 7); C.caps.push([t, t + d, seg, null]); t += d + .1; } return t; },
    停(a, t) { return t + (+a.sec || 1); },
    灯光(a, t) { const lv = /暗|黑|灭/.test(a.state || '') ? .35 : 1; C.stage.go(t, t + .9, { light: lv }); return t + .9; },
    锣鼓(a, t) { return luogu(C, t, a.kind || '急急风'); },
    换场(a, t) {   // 暗转：全黑 → 换布景、台上的人下去 → 亮
      const name = sceneName(a.scene);
      C.stage.go(t, t + .6, { dark: 1 });
      for (const A of Object.values(C.actors)) if (A.posture !== 'off') {
        C.warnings.push(`换场：${A.name} 还在台上，随暗转下场`);
        A.go(Math.max(t + .6, A.t), Math.max(t + .6, A.t) + .001, { x: MARKS.左外 - 200, fl: 0, bh: 0 }); A.posture = 'off'; A.t = Math.max(t + .6, A.t) + .01;
      }
      for (const g of Object.values(C.ground)) if (g.on) { g.rig.go(t + .6, t + .601, { show: 0 }); g.on = false; }
      C.sceneTL.push([t + .6, name]); C.sceneName = name; C.scene = SCENES[name]; C.seats = SCENE_SEATS[name] || null;
      C.stage.go(t + .6, t + .601, { door: 0 }); C.stage.go(t + 1.0, t + 1.7, { dark: 0 });
      C.cue(t + .9, 'gong', .9);
      if (a.text) C.moves.push([t + .9, t + 3.2, a.text]);
      return t + 1.7;
    },
  };

  let T = START;
  const steps = [];
  json.script.forEach((step, i) => {
    // 展开：who 可以是数组（群体：错开一点点同时做；去同一个站位时自动排开）
    const raw = Array.isArray(step) ? step : [step], acts = [];
    for (const a0 of raw) {
      const a = { ...a0 }; if (DO_ALIAS[a.do]) { C.warnings.push(`第${i + 1}步：把"${a.do}"当作"${DO_ALIAS[a.do]}"`); a.do = DO_ALIAS[a.do]; }
      if (Array.isArray(a.who)) {
        const n = a.who.length;
        const gk = a.who.slice().sort().join(',');
        a.who.forEach((w, k) => { if (C.actors[w]) C.actors[w].group = gk; acts.push({ ...a, who: w, delay: (+a.delay || 0) + k * .15, _k: k, _n: n, _group: a.who }); });
      } else acts.push(a);
    }
    steps.push([+T.toFixed(2), acts.map(a => (a.who ? (C.actors[a.who] || {}).name + '·' : '') + a.do).join(' + ')]);
    let end = T;
    for (const a of acts) {
      const where = `第${i + 1}步「${a.do}」`;
      if (!a.who) {
        const f = DIRECT[a.do];
        if (!f) throw new Error(`${where}：没有 who 的步骤只能是舞台指令（${Object.keys(DIRECT).join('、')}）`);
        try { end = Math.max(end, f(a, T + (+a.delay || 0))); } catch (e) { throw new Error(`${where}：${e.message}`); }
        continue;
      }
      const A = C.actors[a.who]; let def = DO[a.do];
      if (!A) throw new Error(`${where}：没有角色 "${a.who}"`);
      if (a.do === '上场' && A.posture !== 'off') {   // 已经在台上又"上场"：当作走过去
        C.warnings.push(`${where}：${A.name} 已经在台上，"上场"当作"走"`);
        if (!a.to) continue; a.do = '走'; def = DO.走;
      }
      if (!def) throw new Error(`${where}：程式库里没有这个动作（可用：${Object.keys(DO).join('、')}；舞台指令：${Object.keys(DIRECT).join('、')}）`);
      try {
        let t = Math.max(T + (+a.delay || 0), A.t);
        t = ensure(A, def.need, t, where);
        // 群体去同一站位：从站位往台外侧依次排开
        if (a._n > 1 && a.to && typeof a.to === 'string' && (a.to in MARKS) && ['上场', '走'].includes(a.do)) {
          const base = MARKS[a.to], side = base >= 640 ? 1 : -1;
          a.to = base + side * a._k * 85 * A.s;
        }
        A.t = def.run(A, t, a, C);
      } catch (e) { throw new Error(`${where}（${A.name}）：${e.message}`); }
      end = Math.max(end, A.t);
    }
    // 站位检查：台上两人靠得太近会叠在一起（不同高度的不算）
    const on = Object.values(C.actors).filter(a => a.posture !== 'off');
    for (let p = 0; p < on.length; p++) for (let q = p + 1; q < on.length; q++)
      if (Math.abs(on[p].fl - on[q].fl) < 1 && !(on[p].role === '龙套' && on[q].role === '龙套') && !(on[p].group && on[p].group === on[q].group) && on[p].near !== on[q] && on[q].near !== on[p] && Math.abs(on[p].x - on[q].x) < 95 * (on[p].s + on[q].s) / 2) C.warnings.push(`第${i + 1}步后：${on[p].name} 与 ${on[q].name} 站得太近（${Math.round(Math.abs(on[p].x - on[q].x))}px）`);
    T = end + GAP;
  });

  const endAt = T + .6;
  C.cues.push([endAt, 'gong', 1.4], [endAt + .3, 'drum'], [endAt + .7, 'gong', 1.6]);
  const cast = Object.values(C.actors).map(A => {
    A.cfg.items = A.items.slice();
    return { id: A.id, bones: makeHumanBones(A.cfg), rig: A.rig, init: initHuman, pose: (P, t, pp) => rigHuman(P, t, pp, A.cfg),
      layer: P => (P.fl < -1 || P.bh > .5) ? 'high' : 'actors' };
  });
  for (const [name, g] of Object.entries(C.ground)) cast.push({ id: 'item_' + name, rig: g.rig,
    bones: [{ id: 'it', parent: 'root', pivot: [0, 0], z: 0, shapes: [`<g transform="translate(-8 102)">${ITEMS[name].join('')}</g>`] }],
    pose: (P, t, pp) => { pp.root.style.display = P.show > .5 ? '' : 'none'; pp.root.setAttribute('transform', `translate(${P.x.toFixed(1)} ${(GROUND + P.y).toFixed(1)}) rotate(${P.rot.toFixed(1)}) scale(1.15)`); } });
  C.caps.sort((p, q) => p[0] - q[0]);
  return { title: json.title, sub: json.sub || '', scene: C.sceneTL[0][1], sceneTL: C.sceneTL, stage: C.stage, clipFloor: true, dur: endAt + 4, endAt, cast,
    caps: C.caps, moves: C.moves, cues: C.cues, shakes: C.shakes, fx: C.fx, warnings: C.warnings, steps };
}

/* 锣鼓经（近似）：用现有的锣、鼓、板合成几种常用的点子 */
const LUOGU = {
  急急风: t => { const c = []; for (let i = 0; i < 16; i++) c.push([t + i * .11, i % 4 ? 'drumS' : 'drum']); c.push([t + 1.8, 'gong', 1]); return [c, 2.0]; },
  四击头: t => [[[t, 'clap'], [t + .3, 'gong', 1], [t + .55, 'drum'], [t + .75, 'gong', .8], [t + 1.1, 'gong', 1.3]], 1.4],
  长锤: t => { const c = []; for (let i = 0; i < 5; i++) c.push([t + i * .6, 'gong', .7], [t + i * .6 + .3, 'drumS']); return [c, 3.0]; },
  凄凉: t => [[[t, 'wind', 2.6], [t + .2, 'gong', .5], [t + 1.4, 'gong', .4], [t + 2.6, 'gong', .35]], 3.0],
  收头: t => [[[t, 'drum'], [t + .15, 'gong', 1.2]], .8],
};
const LUOGU_ALIAS = { 楚歌: '凄凉', 四面楚歌: '凄凉', 悲: '凄凉', 急: '急急风', 紧: '急急风', 慢: '长锤', 亮相: '四击头', 收: '收头' };
function luogu(C, t, kind) {
  let k = LUOGU[kind] ? kind : LUOGU_ALIAS[kind];
  if (!k) { C.warnings.push(`锣鼓"${kind}"不认识，改用"急急风"`); k = '急急风'; }
  else if (k !== kind) C.warnings.push(`锣鼓"${kind}"用"${k}"近似（声音是合成的，没有人声和丝竹）`);
  const [cs, d] = LUOGU[k](t); cs.forEach(c => C.cues.push(c)); return t + d;
}

/* 给模型看的"程式清单"（以后接用户输入时直接塞进提示词） */
function chengshiCatalog() {
  return Object.entries(DO).map(([k, v]) => `${k}(${v.args})：${v.doc}`).concat([
    '—— 舞台指令（不写 who）——', '停(sec)：全场停顿',
    '旁白(text)：无角色的说明字幕',
    '灯光(state)：暗|亮（暗场，比如摸黑的戏）',
    `锣鼓(kind)：${Object.keys(LUOGU).join('|')}（合成近似）`,
    `换场(scene text?)：暗转换布景，台上的人随暗转下场；scene：${Object.keys(SCENES).filter(x => x !== '景阳冈').join('|')}`,
  ]).join('\n');
}

/* ====================================================================
   静态检查（不编译、不报错即停）：把剧本里用到、但框架还没有的东西全部列出来。
   用于"覆盖率验证"——先按戏的需要写理想剧本，再看缺什么。
==================================================================== */
function lintPlay(json) {
  const miss = [], add = (kind, name, where) => miss.push({ kind, name, where });
  const sc0 = n => SCENES[SCENE_ALIAS[n] || n];
  const used = [json.scene || '厅堂', ...json.script.flat().filter(a => a.do === '换场').map(a => a.scene)];
  for (const n of used) if (!sc0(n)) add('场景', n, 'scene');
  const places = new Set(['左', '右']);
  for (const n of used) { const sc = sc0(n); if (sc) for (const k of [...Object.keys(sc.seats || {}), ...Object.keys(sc.marks || {})]) places.add(k); }
  for (const [id, spec] of Object.entries(json.cast)) {
    const role = ROLES[spec.role] ? spec.role : ROLE_ALIAS[spec.role];
    if (!role) add('行当', spec.role, id);
    if (spec.head && !HEADWEAR[spec.head] && !HEAD_ALIAS[spec.head]) add('头茬', spec.head, id);
    if (spec.prop && !propOf(spec.prop) && !itemOf(spec.prop)) add('道具', spec.prop, id);
    if (spec.beard && spec.beard.kind && !BEARD[spec.beard.kind]) add('髯口', spec.beard.kind, id);
  }
  const ids = new Set([...Object.keys(json.cast), ...Object.values(json.cast).map(c => c.name)]), DIR = ['旁白', '灯光', '锣鼓', '换场', '停'];
  json.script.forEach((step, i) => (Array.isArray(step) ? step : [step]).forEach(a => {
    const where = `第${i + 1}步`, d = DO_ALIAS[a.do] || a.do;
    if (!a.who) { if (!DIR.includes(d)) add('舞台指令', a.do, where); return; }
    for (const w of (Array.isArray(a.who) ? a.who : [a.who])) if (!ids.has(w)) add('角色', w, where);
    const def = DO[d];
    if (!def) { add('程式', a.do, where); return; }
    const args = def.args.replace(/\?/g, '').split(/\s+/).filter(Boolean);
    // 多写的参数不算缺口（编译时会被忽略）
    for (const k of ['to', 'at', 'from']) {
      const v = a[k]; if (v == null || typeof v === 'number') continue;
      if (!(v in MARKS) && !places.has(v) && !ids.has(v) && !(String(v).toLowerCase() in MARK_ALIAS) && !(['左', '右', '前'].includes(v))) add('站位', v, where);
    }
    if (a.what && !itemOf(a.what) && !propOf(a.what)) add('物件', a.what, where);
  }));
  return miss;
}
