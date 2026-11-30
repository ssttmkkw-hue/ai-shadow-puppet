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
const BODY = ['lean', 'head', 'thN', 'knN', 'thF', 'knF', 'foot', 'shN', 'elN', 'shF', 'elF', 'slN', 'slF', 'hN', 'hF', 'pr', 'dip', 'y', 'tilt', 'talk', 'shake', 'eyes', 'blush'];

class Actor {
  constructor(id, spec, i) {
    this.id = id; this.name = spec.name || id;
    this.cfg = roleCfg(spec); this.cfg.seed = i * 1.7;
    this.s = this.cfg.s; this.fem = !!this.cfg.fem; this.modern = !!this.cfg.modern; this.role = this.cfg.role; this.seatH = 92;
    this.stand = { ...Object.fromEntries(BODY.map(k => [k, 0])), pr: this.cfg.pr || 0, ...this.cfg.rest };
    this.rig = new Rig({ ...HU_DEF, ...this.stand, s: this.s, x: MARKS.左外 - 200 });
    this.x = MARKS.左外 - 200; this.face = 1; this.posture = 'off'; this.t = 0;
  }
  go(t0, t1, p, e) { this.rig.go(t0, t1, p, e); if (p.x != null) this.x = p.x; if (p.face != null) this.face = p.face; }
  restPose() {
    const s = this.stand;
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
  // 小挪步、或往身后退不远：不转身（否则会先背过身去再转回来）
  if (Math.abs(dist) < 40 || (Math.sign(dist) !== A.face && Math.abs(dist) < 130)) return stepTo(A, t, x);
  t = turnTo(A, t, Math.sign(dist));
  const dur = Math.max(.9, Math.abs(dist) / A.cfg.speed);
  A.go(t, t + .3, { walk: 1 }); A.go(t, t + dur, { x }, 'io'); A.go(t + dur - .35, t + dur, { walk: 0 });
  return t + dur;
}
function stepTo(A, t, x) {   // 碎步挪到 x，朝向不变（可以退步）
  const dx = x - A.x; if (Math.abs(dx) < 2) return t;
  const dur = Math.max(.55, .35 + Math.abs(dx) / 260);
  A.go(t, t + .2, { walk: .6 }); A.go(t, t + dur, { x }, 'io'); A.go(t + dur - .2, t + dur, { walk: 0 });
  return t + dur;
}
const gapOf = (A, B) => 150 * (A.s + B.s) / 2;
// 留距：有些程式需要空间（作揖要弯腰、亮相要伸臂），离对方太近就先退半步
function keepSpace(A, t, B, k) {
  if (!B) return t;
  const min = gapOf(A, B) * k; if (Math.abs(A.x - B.x) >= min - 1) return t;
  return stepTo(A, t, B.x + (Math.sign(A.x - B.x) || -A.face) * min);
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
function resolveX(A, to, C) {
  if (typeof to === 'number') return to;
  if (to in MARKS) return MARKS[to];
  if (C.seats && to in C.seats.at) return C.seats.at[to];
  if (C.actors[to]) return nearX(A, C.actors[to]);
  throw new Error(`不认识的位置 "${to}"（可用：${Object.keys(MARKS).join('、')}${C.seats ? '、' + Object.keys(C.seats.at).join('、') : ''}，或角色id）`);
}
function target(C, id, who) {
  if (!id) return null;
  const B = C.actors[id]; if (!B) throw new Error(`没有角色 "${id}"`);
  if (B === who) throw new Error('对象不能是自己');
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
      const x = resolveX(A, to, C), from = a.from || (x < 640 ? '左' : '右');
      const x0 = from === '左' ? MARKS.左外 : MARKS.右外;
      A.go(t, t + .001, { x: x0, face: from === '左' ? 1 : -1 }); A.posture = 'stand';
      C.cue(t, 'drum'); C.cue(t + .25, 'drumS');
      t = walkTo(A, t + .05, x);
      C.cue(t - .1, 'clap');
      return facePartner(A, t, C);
    } },
  下场: { need: 'stand', args: 'to?', doc: '走下台；to 左|右（默认较近的一侧）',
    run(A, t, a, C) {
      const side = a.to || (A.x < 640 ? '左' : '右');
      t = walkTo(A, t, side === '左' ? MARKS.左外 - 60 : MARKS.右外 + 60);
      A.posture = 'off'; return t;
    } },
  走: { need: 'stand', args: 'to', doc: '走到某站位，或某角色身边',
    run(A, t, a, C) { t = walkTo(A, t, resolveX(A, a.to, C)); return a.face === false ? t : facePartner(A, t, C); } },
  转身: { need: 'stand', args: '', doc: '原地转身', run(A, t) { return turnTo(A, t, -A.face) + .1; } },
  面向: { need: 'on', args: 'to', doc: '转向某角色', run(A, t, a, C) { return turnTo(A, t, dirTo(A, target(C, a.to, A))); } },
  停: { need: null, args: 'sec?', doc: '停顿（秒，默认 1）', run(A, t, a) { return t + (+a.sec || 1); } },

  说: { need: 'on', args: 'text to? mood?', doc: '念白，出字幕；mood 平|喜|怒|悲|急',
    run(A, t, a, C) { return speak(A, t, a, C, false); } },
  唱: { need: 'on', args: 'text to? mood?', doc: '唱，比念白慢，身子随板摇',
    run(A, t, a, C) { return speak(A, t, a, C, true); } },

  作揖: { need: 'stand', args: 'to?', doc: '拱手作揖（旦角自动改为"万福"）',
    run(A, t, a, C) {
      const B = target(C, a.to, A) || nearest(C, A); if (B) { t = keepSpace(A, t, B, 1.55); t = turnTo(A, t, dirTo(A, B)); }
      if (A.modern) {    // 现代角色：鞠躬
        A.go(t, t + .35, { shN: 14, elN: 34, shF: 16, elF: 36, hN: 0, hF: 0 });
        A.go(t + .35, t + .8, { lean: 34, head: 16 }); C.cue(t + .75, 'clap', .5);
        A.go(t + 1.3, t + 1.7, { lean: A.stand.lean, head: A.stand.head });
        return A.rest(t + 1.7);
      }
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
      const B = target(C, a.to, A); if (B && A.posture === 'stand') t = turnTo(A, t, dirTo(A, B));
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
      A.go(t, t + .4, { lean: A.restPose().lean - 10, head: -16, shN: 22, elN: 84, shF: 18, elF: 86, ...(A.modern ? { eyes: 1, blush: .7 } : {}) });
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
      const B = target(C, a.to, A); if (B) t = turnTo(A, t, dirTo(A, B));
      A.posture = 'kneel'; A.go(t, t + .6, A.restPose(), 'io'); C.cue(t + .55, 'thud', .7);
      return t + .8;
    } },
  起身: { need: 'on', args: '', doc: '从跪、坐、倒地站起来',
    run(A, t) { if (A.posture === 'stand') return t; const wasDown = A.posture === 'down'; A.posture = 'stand'; return A.rest(t, wasDown ? 1.0 : .7); } },
  坐: { need: 'stand', args: 'at', doc: '坐下：at 左椅|右椅（厅堂是两把椅子，校园是长椅两端）',
    run(A, t, a, C) {
      if (!C.seats) throw new Error('这个场景没有座位');
      const at = a.at || (A.x < 640 ? '左椅' : '右椅'), x = C.seats.at[at];
      if (x == null) throw new Error(`没有座位 "${at}"（可用：${Object.keys(C.seats.at).join('、')}）`);
      t = walkTo(A, t, x);
      t = turnTo(A, t, x < 640 ? 1 : -1);
      A.seatH = C.seats.h; A.posture = 'sit'; A.go(t, t + .6, A.restPose()); C.cue(t + .55, 'clap', .5);
      return t + .7;
    } },
  扶: { need: 'stand', args: 'to', doc: '上前扶起跪着/倒地的人（双人程式）',
    run(A, t, a, C) {
      const B = target(C, a.to, A);
      if (B.posture !== 'kneel' && B.posture !== 'down') throw new Error(`${B.name} 没有跪着或倒地，不能扶`);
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
      if (A.modern) A.go(t, t + .5, { shN: 70, elN: 112, hN: 1, shF: -8, elF: 96, thN: 8, knN: 14, thF: -10, knF: 4, lean: -4, head: -10, eyes: 1, blush: .6 }, 'out');   // 比个 V
      else if (A.fem) A.go(t, t + .5, { shN: 126, elN: 84, shF: 22, elF: 70, head: -8, lean: -6, thN: 10, knN: 16, thF: -6, knF: 10, slN: -30 }, 'out');
      else A.go(t, t + .5, { shN: 150, elN: 30, hN: 1, shF: -36, elF: 20, thN: 20, knN: 12, thF: -24, knF: 18, dip: 8, lean: -4, head: -12, slF: 40 }, 'out');
      A.go(t + .5, t + .62, { head: A.fem ? -2 : -4 }, 'snap'); C.shake(t + .55, 2.5);
      if (a.name) C.moves.push([t + .4, t + 2.3, a.name]);
      return A.rest(t + 1.9, .5);
    } },
  挥手: { need: 'on', args: 'to?', doc: '举手挥一挥（打招呼、道别）',
    run(A, t, a, C) {
      const B = target(C, a.to, A); if (B && A.posture === 'stand') t = turnTo(A, t, dirTo(A, B));
      A.go(t, t + .35, { shN: 150, elN: 30, hN: 0, head: A.restPose().head - 6, blush: A.modern ? .45 : 0 }, 'out');
      for (let i = 0; i < 3; i++) { A.go(t + .35 + i * .36, t + .53 + i * .36, { elN: 62 }); A.go(t + .53 + i * .36, t + .71 + i * .36, { elN: 30 }); }
      return A.rest(t + 1.5, .45);
    } },
  害羞: { need: 'on', args: '', doc: '低头、双手相握、脸红',
    run(A, t, a, C) {
      A.go(t, t + .5, { head: 18, lean: A.restPose().lean + 4, shN: 6, elN: 56, shF: 10, elF: 54, hN: 0, hF: 0, blush: 1 });
      A.go(t + .5, t + 1.0, { head: 12 }); A.go(t + 1.0, t + 1.4, { head: 18 });
      return A.rest(t + 1.8, .6);
    } },
  倒地: { need: 'stand', args: 'dir?', doc: '倒下：dir 后|前',
    run(A, t, a, C) {
      A.downTilt = (a.dir === '前' ? 1 : -1) * A.face * 86;
      A.go(t, t + .3, { lean: a.dir === '前' ? 10 : -14, head: -10, shN: 90, elN: 30, shF: 70, elF: 20 }, 'out');
      A.posture = 'down'; A.go(t + .3, t + 1.0, A.restPose(), 'in');
      C.cue(t + 1.0, 'thud'); C.shake(t + 1.0, 5); C.fx.push({ k: 'dust', t: t + 1.0, x: A.x - A.face * (a.dir === '前' ? -150 : 150) * A.s, y: GROUND, s: .8 });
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
  const B = target(C, a.to, A);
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
function compilePlay(json) {
  const C = { actors: {}, caps: [], moves: [], cues: [[START - .4, 'gong', 1], [START - .2, 'drum']], shakes: [], fx: [], warnings: [], entered: 0,
    cue(t, k, v) { this.cues.push(v == null ? [t, k] : [t, k, v]); }, shake(t, a) { this.shakes.push({ t, a }); } };
  C.seats = SCENE_SEATS[json.scene || 'hall'] || null;
  Object.entries(json.cast).forEach(([id, spec], i) => { C.actors[id] = new Actor(id, spec, i); });

  const ensure = (A, need, t, where) => {
    if (need === 'off' && A.posture !== 'off') throw new Error(`${A.name} 已经在台上`);
    if ((need === 'stand' || need === 'on') && A.posture === 'off') {
      C.warnings.push(`${where}：${A.name} 还没上场，自动补"上场"`);
      t = DO.上场.run(A, t, {}, C);
    }
    if (need === 'stand' && A.posture !== 'stand') t = DO.起身.run(A, t, {}, C);
    return t;
  };

  let T = START;
  const steps = [];
  json.script.forEach((step, i) => {
    const acts = Array.isArray(step) ? step : [step];
    steps.push([+T.toFixed(2), acts.map(a => (a.who ? C.actors[a.who]?.name + '·' : '') + a.do).join(' + ')]);
    let end = T;
    for (const a of acts) {
      const where = `第${i + 1}步「${a.do}」`;
      if (a.do === '旁白' || !a.who) {
        const segs = sentences(a.text || ''); let t = T + (+a.delay || 0);
        for (const seg of segs) { const d = clamp(.8 + seg.length * .2, 1.8, 7); C.caps.push([t, t + d, seg, null]); t += d + .1; }
        end = Math.max(end, t); continue;
      }
      const A = C.actors[a.who], def = DO[a.do];
      if (!A) throw new Error(`${where}：没有角色 "${a.who}"`);
      if (!def) throw new Error(`${where}：程式库里没有这个动作（可用：${Object.keys(DO).join('、')}、旁白）`);
      try {
        let t = Math.max(T + (+a.delay || 0), A.t);
        t = ensure(A, def.need, t, where);
        A.t = def.run(A, t, a, C);
      } catch (e) { throw new Error(`${where}（${A.name}）：${e.message}`); }
      end = Math.max(end, A.t);
    }
    // 站位检查：台上两人靠得太近会叠在一起
    const on = Object.values(C.actors).filter(a => a.posture !== 'off');
    for (let p = 0; p < on.length; p++) for (let q = p + 1; q < on.length; q++)
      if (Math.abs(on[p].x - on[q].x) < 95 * (on[p].s + on[q].s) / 2) C.warnings.push(`第${i + 1}步后：${on[p].name} 与 ${on[q].name} 站得太近（${Math.round(Math.abs(on[p].x - on[q].x))}px）`);
    T = end + GAP;
  });

  const endAt = T + .6;
  C.cues.push([endAt, 'gong', 1.4], [endAt + .3, 'drum'], [endAt + .7, 'gong', 1.6]);
  const cast = Object.values(C.actors).map(A => ({ id: A.id, bones: makeHumanBones(A.cfg), rig: A.rig, init: initHuman, pose: (P, t, pp) => rigHuman(P, t, pp, A.cfg) }));
  C.caps.sort((p, q) => p[0] - q[0]);
  return { title: json.title, sub: json.sub || '', scene: json.scene || 'hall', clipFloor: true, dur: endAt + 4, endAt, cast,
    caps: C.caps, moves: C.moves, cues: C.cues, shakes: C.shakes, fx: C.fx, warnings: C.warnings, steps };
}

/* 给模型看的"程式清单"（以后接用户输入时直接塞进提示词） */
function chengshiCatalog() {
  return Object.entries(DO).map(([k, v]) => `${k}(${v.args})：${v.doc}`).concat(['旁白(text)：无角色的说明字幕']).join('\n');
}
