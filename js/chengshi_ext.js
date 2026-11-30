/* ====================================================================
   程式库·续：覆盖率验证（tests/理想剧本）里缺的程式。
   规矩同 chengshi.js：run(A, t, 参数, C) 从 t 写关键帧、返回结束时间、结束时回到当前姿态的站姿；
   同一参数的关键帧时间不能倒退。
==================================================================== */
const wave = (A, t, n, dt, p0, p1) => { for (let i = 0; i < n; i++) { A.go(t + i * dt * 2, t + i * dt * 2 + dt, p1); A.go(t + i * dt * 2 + dt, t + i * dt * 2 + dt * 2, p0); } return t + n * dt * 2; };
// 要求手里拿着东西；没拿但说清了是什么物件 → 自动先捧上（记警告），比报错更能"接住"模型写的剧本
function needHold(A, what, C, t) {
  const want = itemOf(what);
  if (A.hold && (!what || want === A.hold)) return A.hold;
  if (want && C) { C.warnings.push(`${A.name} 手里没有${what}，自动先"捧"上`); A.hold = want; A.go(t, t + .001, { it: A.itemIndex(want) }); return want; }
  throw new Error(`${A.name} 手里没有${what || '东西'}（先"捧"或"拾"；或者写 what 说明是什么物件）`);
}
const weapon = A => !!A.cfg.prop && ['sword', 'dao', 'bang'].includes(A.cfg.prop);

Object.assign(DO, {
  /* ---------- 看 ---------- */
  望: { need: 'on', args: 'to?', doc: '手搭凉棚向远处（或某人）望',
    run(A, t, a, C) {
      const B = target(C, a.to, A, 1); if (B && A.posture === 'stand') t = turnTo(A, t, dirTo(A, B));
      const rp = A.restPose();
      A.go(t, t + .4, { shN: 58, elN: 138, hN: 0, head: rp.head - 10, lean: rp.lean + 5 });
      A.go(t + .8, t + 1.3, { head: rp.head - 4 }); A.go(t + 1.3, t + 1.7, { head: rp.head - 10 });
      return A.rest(t + 1.9);
    } },
  张望: { need: 'stand', args: '', doc: '左右张望（回身看一眼再转回来）',
    run(A, t) {
      const f = A.face, rp = A.restPose();
      A.go(t, t + .3, { head: rp.head - 8, lean: rp.lean + 4 });
      t = turnTo(A, t + .5, -f); t = turnTo(A, t + .5, f);
      A.go(t, t + .3, { head: rp.head, lean: rp.lean }); return t + .4;
    } },
  看: { need: 'on', args: 'what? to?', doc: '端详手里的物件，或看着某人',
    run(A, t, a, C) {
      const rp = A.restPose();
      if (a.what || (A.hold && !a.to)) {
        needHold(A, a.what, C, t);
        A.go(t, t + .5, { shN: 46, elN: 124, shF: 40, elF: 118, head: rp.head + 8, lean: rp.lean + 3 });
        A.go(t + 1.0, t + 1.4, { head: rp.head + 2 }); A.go(t + 1.4, t + 1.8, { head: rp.head + 8 });
        return A.rest(t + 2.0);
      }
      const B = target(C, a.to, A, 1); if (B && A.posture === 'stand') t = turnTo(A, t, dirTo(A, B));
      A.go(t, t + .4, { head: rp.head + 4, lean: rp.lean + 8 }); return A.rest(t + 1.4);
    } },
  后退: { need: 'stand', args: 'n?', doc: '面朝前方往后退几步（默认 80px）',
    run(A, t, a) {
      const rp = A.restPose(), d = (+a.n || 80) * A.s;
      A.go(t, t + .3, { lean: rp.lean - 8, head: rp.head - 6 });
      t = Math.max(stepTo(A, t, A.x - A.face * d), t + .3);   // 退到台边退不动时 stepTo 立即返回，不能让 rest 早于上一段
      return A.rest(t);
    } },
  擦汗: { need: 'on', args: '', doc: '以袖拭汗（后怕、侥幸）',
    run(A, t, a, C) {
      const rp = A.restPose();
      A.go(t, t + .45, { shN: 64, elN: 140, hN: 0, head: rp.head + 6 });
      A.go(t + .5, t + 1.0, { shN: 84, elN: 128, head: rp.head - 4 }); A.go(t + 1.0, t + 1.4, { shN: 64, elN: 140 });
      A.go(t + .5, t + .6, { shake: .25 }); A.go(t + 1.3, t + 1.4, { shake: 0 });
      return A.rest(t + 1.6, .5);
    } },
  捋髯: { need: 'on', args: '', doc: '手捋胡须（得意、沉吟）',
    run(A, t, a, C) {
      if (!A.cfg.beard) C.warnings.push(`${A.name} 没有髯口，"捋髯"只做手势`);
      const rp = A.restPose();
      A.go(t, t + .45, { shN: 38, elN: 132, hN: 0, head: rp.head - 4 });
      A.go(t + .5, t + 1.6, { shN: 46, elN: 96, head: rp.head - 8 }, 'io');
      return A.rest(t + 1.8, .5);
    } },
  摆手: { need: 'on', args: 'to?', doc: '摆手示意"不要/住手"',
    run(A, t, a, C) {
      const B = target(C, a.to, A, 1); if (B && A.posture === 'stand') t = turnTo(A, t, dirTo(A, B));
      A.go(t, t + .3, { shN: 74, elN: 64, hN: 0 }, 'out');
      t = wave(A, t + .3, 3, .14, { elN: 64, head: A.restPose().head }, { elN: 30, head: A.restPose().head + 3 });
      return A.rest(t + .2, .45);
    } },
  偷看: { need: null, args: 'from? to?', doc: '躲在一旁探身偷看（没上场时从台侧探进来）',
    run(A, t, a, C) {
      if (A.posture === 'off') {
        const from = a.from || '左', x0 = from === '左' ? MARKS.左外 : MARKS.右外;
        A.go(t, t + .001, { x: x0, face: from === '左' ? 1 : -1, fl: 0 }); A.posture = 'stand';
        t = walkTo(A, t + .05, from === '左' ? 120 : 1160);
      } else { const B = target(C, a.to, A, 1); if (B) t = turnTo(A, t, dirTo(A, B)); }
      const rp = A.restPose();
      A.go(t, t + .5, { lean: rp.lean + 24, head: rp.head + 4, dip: 14, knN: 30, knF: 30, shN: 40, elN: 120, shF: 20, elF: 60 });
      A.go(t + 1.0, t + 1.5, { lean: rp.lean + 30 }); A.go(t + 1.5, t + 2.0, { lean: rp.lean + 22 });
      return A.rest(t + 2.2, .5);
    } },

  /* ---------- 生活虚拟动作 ---------- */
  开门: { need: 'stand', args: '', doc: '开门（双手推开门扇，抬脚迈过门槛）；院门场景的门会真的打开',
    run(A, t, a, C) {
      const door = C.scene && C.scene.marks && C.scene.marks.门口;
      if (door) { if (Math.abs(A.x - door.x) > 60) t = walkTo(A, t, door.x - (Math.sign(door.x - A.x) || 1) * 60); t = turnTo(A, t, Math.sign(door.x - A.x) || A.face); }
      A.go(t, t + .4, { shN: 72, elN: 22, shF: 70, elF: 26, hN: 0, hF: 0 });
      A.go(t + .5, t + 1.0, { shN: 52, elN: 10, shF: 48, elF: 12 }); if (door) C.stage.go(t + .45, t + 1.1, { door: 1 }); C.cue(t + .5, 'clap', .4);
      A.go(t + 1.1, t + 1.4, { thN: 52, knN: 74 }); A.go(t + 1.4, t + 1.7, { thN: A.stand.thN, knN: A.stand.knN });   // 迈门槛
      t = stepTo(A, t + 1.1, A.x + A.face * 40);
      return A.rest(Math.max(t, t + .2));
    } },
  关门: { need: 'stand', args: '', doc: '回身关门、插门闩',
    run(A, t, a, C) {
      const door = C.scene && C.scene.marks && C.scene.marks.门口;
      if (door) { if (Math.abs(A.x - door.x) > 90) t = walkTo(A, t, door.x - (Math.sign(door.x - A.x) || 1) * 50); t = turnTo(A, t, Math.sign(door.x - A.x) || A.face); }
      A.go(t, t + .4, { shN: 56, elN: 16, shF: 52, elF: 18, hN: 0, hF: 0 });
      A.go(t + .45, t + 1.0, { shN: 72, elN: 24, shF: 70, elF: 26 }); if (door) C.stage.go(t + .4, t + 1.0, { door: 0 }); C.cue(t + 1.0, 'clap', .6);
      A.go(t + 1.1, t + 1.4, { shN: 80, elN: 40 }); A.go(t + 1.4, t + 1.6, { shN: 80, elN: 8 }); C.cue(t + 1.55, 'clap', .4);   // 插门闩
      return A.rest(t + 1.8);
    } },
  喂鸡: { need: 'stand', args: 'sec?', doc: '一手端簸箕，一手撒米喂鸡',
    run(A, t, a) {
      const sec = +a.sec || 3, rp = A.restPose();
      A.go(t, t + .4, { shF: 36, elF: 92, hF: 0, shN: 40, elN: 70, head: rp.head + 14, lean: rp.lean + 6 });
      t = wave(A, t + .4, Math.max(2, Math.round(sec / .9)), .45, { shN: 40, elN: 70 }, { shN: 64, elN: 24 });
      return A.rest(t, .5);
    } },
  做针线: { need: 'on', args: 'sec?', doc: '做针线（一手拿绣活，一手抽针引线）',
    run(A, t, a) {
      const sec = +a.sec || 3, rp = A.restPose();
      A.go(t, t + .4, { shF: 30, elF: 104, hF: 0, shN: 34, elN: 100, head: rp.head + 12 });
      t = wave(A, t + .4, Math.max(2, Math.round(sec / 1.1)), .55, { shN: 34, elN: 100 }, { shN: 78, elN: 44 });
      return A.rest(t, .5);
    } },
  抚琴: { need: 'on', args: 'sec?', doc: '抚琴（双手在琴上起落）',
    run(A, t, a, C) {
      const sec = +a.sec || 3, rp = A.restPose();
      A.go(t, t + .5, { shN: 54, elN: 40, shF: 58, elF: 36, hN: 0, hF: 0, head: rp.head + 10 });
      C.cue(t + .5, 'clap', .25);
      let u = t + .5; const n = Math.max(3, Math.round(sec / .5));
      for (let i = 0; i < n; i++) { A.go(u, u + .25, i % 2 ? { elN: 34, elF: 44 } : { elN: 46, elF: 30 }); u += .25; A.go(u, u + .25, { elN: 40, elF: 36 }); u += .25; }
      return A.rest(u, .5);
    } },
  骑马: { need: null, args: 'to? from?', doc: '趟马：扬鞭策马上场或行进（虚拟的马，手里要有马鞭）',
    run(A, t, a, C) {
      if (A.cfg.prop !== 'whip') C.warnings.push(`${A.name} 手里没有马鞭，骑马只做身段`);
      A.riding = true; C.cue(t, 'drum'); C.cue(t + .2, 'drumS'); C.cue(t + .4, 'drumS');
      if (A.posture === 'off') {
        const pos = resolvePos(A, a.to || '右中', C), from = a.from || (pos.x < 640 ? '左' : '右');
        A.go(t, t + .001, { x: from === '左' ? MARKS.左外 : MARKS.右外, face: from === '左' ? 1 : -1, fl: 0, ...A.restPose() }); A.posture = 'stand';
        t = walkTo(A, t + .05, pos.x);
      } else { t = A.rest(t, .4); if (a.to) t = walkTo(A, t, resolveX(A, a.to, C)); }
      return facePartner(A, t, C);
    } },
  勒马: { need: 'stand', args: '', doc: '勒住马（后仰、扬鞭）',
    run(A, t, a, C) {
      const rp = A.restPose();
      A.go(t, t + .3, { lean: rp.lean - 14, head: rp.head - 10, shN: 156, elN: 40, shF: 22, elF: 112 }, 'out'); C.cue(t + .25, 'clap'); C.cue(t + .35, 'gong', .6);
      t = stepTo(A, t + .1, A.x - A.face * 30);
      return A.rest(Math.max(t, t) + .5, .5);
    } },
  下马: { need: 'stand', args: '', doc: '下马（收鞭）',
    run(A, t) { A.riding = false; return A.rest(t, .6); } },
  摸黑: { need: 'stand', args: 'sec?', doc: '摸黑（黑暗中伸手试探、蹑步前后）',
    run(A, t, a) {
      const sec = +a.sec || 2, rp = A.restPose();
      A.go(t, t + .4, { dip: 18, thN: 22, knN: 32, thF: -10, knF: 30, lean: rp.lean + 16, shN: 82, elN: 12, shF: 70, elF: 22, hN: 0, hF: 0, prg: 0, pr: 0 });
      let u = t + .4; const n = Math.max(1, Math.round(sec / 1.4));
      for (let i = 0; i < n; i++) {
        A.go(u, u + .35, { head: rp.head - 10 }); A.go(u + .35, u + .7, { head: rp.head + 6 });
        u = Math.max(stepTo(A, u, A.x + A.face * (i % 2 ? -30 : 40)), u + .75) + .1;
      }
      return A.rest(Math.max(u, t + .8), .5);
    } },

  /* ---------- 武戏 ---------- */
  对打: { need: 'stand', args: 'to n?', doc: '对打 n 个回合：一劈一挡，轮流进攻（双人程式；有刀剑用刀剑，没有就拳脚）',
    run(A, t, a, C) {
      const B = target(C, a.to, A);
      if (B.posture !== 'stand') throw new Error(`${B.name} 没有站着，不能对打`);
      t = Math.max(t, B.t);
      t = walkTo(A, t, B.x + (Math.sign(A.x - B.x) || -B.face) * gapOf(A, B) * 1.05);
      t = turnTo(A, t, dirTo(A, B)); { const tb = turnTo(B, Math.max(t - .35, B.t), dirTo(B, A)); t = Math.max(t, tb); }
      C.cue(t, 'drum');
      for (let k = 0; k < (+a.n || 2); k++) {
        const X = k % 2 ? B : A, Y = k % 2 ? A : B, wx = weapon(X), wy = weapon(Y);
        X.go(t, t + .3, { shN: 158, elN: 40, lean: -6, hN: wx ? 0 : 2, thN: 12, thF: -16, prg: 0, pr: 0 });
        Y.go(t, t + .2, { dip: 10, knN: 20, knF: 20 });
        const th = t + .45;
        X.go(t + .3, th, { shN: 92, elN: 8, lean: 14, thN: 26, knN: 16 }, 'in');
        Y.go(t + .2, th, { shN: 128, elN: 82, pr: wy ? -70 : 0, prg: 0, hN: wy ? 0 : 2, lean: -6 }, 'out');   // 举械/举臂格挡
        C.cue(th, wx && wy ? 'clap' : 'thud', 1); C.cue(th + .02, 'drumS'); C.shake(th, 2);
        C.fx.push({ k: 'hit', t: th, x: (X.x + Y.x) / 2, y: GROUND + Y.fl - 250 * Y.s, r: 30 });
        X.rest(th + .25, .3); Y.rest(th + .25, .3);
        t = th + .6;
      }
      B.t = t; return t;
    } },
  撞: { need: 'stand', args: 'to', doc: '两人（多在黑暗中）撞个满怀，各自弹开（双人程式）',
    run(A, t, a, C) {
      const B = target(C, a.to, A); t = Math.max(t, B.t);
      const d = dirTo(A, B), meet = gapOf(A, B) * .42;
      t = walkTo(A, t, B.x - d * meet); t = turnTo(A, t, d);
      C.cue(t, 'thud'); C.shake(t, 4);
      A.go(t, t + .3, { x: A.x - d * 50, lean: (A.restPose().lean) - 16, shake: .6 }, 'out');
      B.go(t, t + .3, { x: B.x + d * 50, lean: B.restPose().lean - 16, shake: .6 }, 'out');
      A.go(t + .3, t + .4, { shake: 0 }); B.go(t + .3, t + .4, { shake: 0 });
      B.t = B.rest(t + .5, .4); return A.rest(t + .5, .4);
    } },
  扑空: { need: 'stand', args: 'to', doc: '猛扑过去，对方一闪，扑了个空（双人程式）',
    run(A, t, a, C) {
      const B = target(C, a.to, A); t = Math.max(t, B.t);
      const d = dirTo(A, B); t = turnTo(A, t, d);
      A.go(t, t + .25, { dip: 16, knN: 30, knF: 30, lean: 10 });
      C.cue(t + .25, 'whoosh');
      A.go(t + .25, t + .6, { x: B.x - d * 20, shN: 92, elN: 8, shF: 88, elF: 10, lean: 34, dip: 0, knN: 0, knF: 0 }, 'out');
      B.go(t + .2, t + .5, { x: B.x + d * 110 * B.s, dip: 24, knN: 50, knF: 50, lean: B.restPose().lean - 10 }, 'out');   // 一闪
      A.go(t + .6, t + .9, { lean: 44, head: 14 }); C.cue(t + .85, 'clap');
      B.t = B.rest(t + .9, .4); return A.rest(t + 1.1, .5);
    } },
  翻: { need: 'stand', args: '', doc: '翻跟头（向前空翻一周）',
    run(A, t, a, C) {
      const opp = nearest(C, A); let D = 130 * A.s;
      if (opp && Math.abs(opp.fl - A.fl) < 1 && Math.sign(opp.x - A.x) === A.face && Math.abs(opp.x - A.x) < D + gapOf(A, opp) * 1.1) t = turnTo(A, t, -A.face);   // 前面有人：转身往外翻
      const f = A.face, h = 120 * A.s, H = 170, x0 = A.x;
      A.go(t, t + .3, { dip: 26, knN: 60, knF: 60, thN: 30, thF: 30, lean: 20, shN: -30, shF: -30, elN: 10, elF: 10 });
      C.cue(t + .3, 'whoosh');
      const t1 = t + .3, T = .8, N = 8;
      A.go(t1, t1 + .15, { dip: 0, thN: 90, knN: 120, thF: 90, knF: 120, shN: 40, shF: 40 });
      for (let i = 1; i <= N; i++) {
        const u = i / N, th = f * 360 * u, r = th * Math.PI / 180;
        const wx = x0 + f * D * u, wy = -h - H * 4 * u * (1 - u);   // 腰沿抛物线走
        A.go(t1 + T * (i - 1) / N, t1 + T * u, { tilt: th, x: wx - h * Math.sin(r), y: wy + h * Math.cos(r) }, 'lin');
      }
      const t2 = t1 + T;
      A.go(t1 + T * .7, t2, { thN: A.stand.thN, knN: 30, thF: A.stand.thF, knF: 30, shN: 20, shF: 20 });
      A.go(t2, t2 + .001, { tilt: 0, y: 0 }); C.cue(t2, 'thud'); C.shake(t2, 3); C.fx.push({ k: 'dust', t: t2, x: A.x, y: GROUND + A.fl, s: .6 });
      return A.rest(t2 + .05, .4);
    } },
  收势: { need: 'stand', args: '', doc: '收住架势（武打之后收刀、喘口气）',
    run(A, t) { A.go(t, t + .1, { shake: .25 }); return A.rest(t + .1, .9); } },
  舞剑: { need: 'stand', args: 'sec?', doc: '舞剑（云手、刺、转身、劈、亮剑，按 sec 循环；手里要有剑）',
    run(A, t, a, C) {
      if (!weapon(A)) C.warnings.push(`${A.name} 手里没有剑，舞剑只做身段`);
      const sec = +a.sec || 6, end0 = t + sec, f0 = A.face, rp = A.restPose();
      t = keepSpace(A, t, nearest(C, A), 1.6);
      C.cue(t, 'clap'); let k = 0;
      while (t < end0 - .5) {
        A.go(t, t + .55, { shN: 168, elN: 30, pr: -40, prg: 0, lean: -8, head: rp.head - 10, shF: 60, elF: 40, hF: 1 }); C.cue(t + .3, 'drumS');
        A.go(t + .55, t + .9, { shN: 90, elN: 0, pr: 0, lean: 14, thN: 30, knN: 22, thF: -22, head: rp.head - 2, shF: -20 }, 'out'); C.cue(t + .85, 'whoosh', .6);
        t = turnTo(A, t + 1.0, -A.face);
        A.go(t, t + .35, { shN: 150, elN: 20, thN: A.stand.thN, knN: 0, thF: A.stand.thF, lean: -4, slN: -30 });
        A.go(t + .35, t + .6, { shN: 60, elN: 10, lean: 12, slN: 40 }, 'in'); C.cue(t + .55, 'drumS');
        t += .7; k++;
      }
      t = turnTo(A, t, f0);
      A.go(t, t + .45, { shN: -20, elN: 10, pr: 170, prg: 0, shF: 150, elF: 20, hF: 1, head: rp.head - 12, lean: -4, slN: 0 }, 'out'); C.cue(t + .4, 'gong', 1);
      return A.rest(t + 1.3, .5);
    } },
  自刎: { need: 'stand', args: '', doc: '横剑自刎，倒地（手里要有剑）',
    run(A, t, a, C) {
      if (!weapon(A)) C.warnings.push(`${A.name} 手里没有剑，自刎只做身段`);
      const rp = A.restPose();
      A.go(t, t + .6, { shN: 66, elN: 132, pr: 96, prg: 0, head: rp.head - 8, lean: rp.lean - 2 }); C.cue(t, 'roll', .8);
      A.go(t + 1.2, t + 1.35, { pr: 150, head: rp.head - 22, lean: rp.lean - 8 }, 'in'); C.cue(t + 1.3, 'gong', 1.4);
      A.downTilt = fallSide(A) * A.face * 86; A.dead = true; A.posture = 'down';
      A.go(t + 1.5, t + 2.3, { ...A.restPose(), pr: 60 }, 'in');
      C.cue(t + 2.3, 'thud'); C.shake(t + 2.3, 4);
      return t + 2.8;
    } },

  /* ---------- 物件 ---------- */
  捧: { need: 'on', args: 'what', doc: '双手捧着一件物件（璧、书信、酒杯……）',
    run(A, t, a, C) {
      const n = itemOf(a.what); if (!n) throw new Error(`没有物件 "${a.what}"（可用：${Object.keys(ITEMS).join('、')}）`);
      A.hold = n; A.go(t, t + .001, { it: A.itemIndex(n) });
      return A.rest(t, .5);
    } },
  递: { need: 'stand', args: 'to what?', doc: '把手里的物件递给某人（双人程式）',
    run(A, t, a, C) {
      const n = needHold(A, a.what, C, t), B = target(C, a.to, A);
      t = walkTo(A, t, B.x + (Math.sign(A.x - B.x) || -B.face) * gapOf(A, B) * .85); t = turnTo(A, t, dirTo(A, B));
      const tb = Math.max(t, B.t);
      A.go(t, t + .5, { shN: 64, elN: 30, shF: 66, elF: 28, lean: A.restPose().lean + 8 });
      B.go(tb, tb + .5, { shN: 62, elN: 32, shF: 64, elF: 30, hN: 0, hF: 0, lean: B.restPose().lean + 6 });
      const th = Math.max(t, tb) + .55;
      A.go(th, th + .001, { it: 0 }); B.go(th, th + .001, { it: B.itemIndex(n) }); C.cue(th, 'clap', .4);
      A.hold = null; B.hold = n;
      B.t = B.rest(th + .2, .5); return A.rest(th + .2, .5);
    } },
  丢: { need: 'on', args: 'what', doc: '把物件丢在地上（有意或无意）',
    run(A, t, a, C) {
      const n = itemOf(a.what) || A.hold; if (!n) throw new Error(`没有物件 "${a.what}"`);
      if (A.hold === n) A.hold = null;
      const g = C.groundItem(n), x = A.x + A.face * 34 * A.s, y0 = A.fl - 100 * A.s, yg = A.fl - 6;
      A.go(t, t + .35, { shN: 36, elN: 14, hN: 0, lean: A.restPose().lean + 6 });
      A.go(t + .35, t + .351, { it: 0 });
      g.rig.go(t + .35, t + .351, { x, y: y0, show: 1, rot: 0 }); g.rig.go(t + .36, t + .7, { y: yg, rot: 70 }, 'in'); g.on = true; g.x = x;
      C.cue(t + .7, 'clap', .35);
      return A.rest(t + .8, .4);
    } },
  拾: { need: 'stand', args: 'what', doc: '弯腰把地上的物件拾起来',
    run(A, t, a, C) {
      const n = itemOf(a.what); let g = n && C.ground[n];
      if (!n) throw new Error(`没有物件 "${a.what}"（可用：${Object.keys(ITEMS).join('、')}）`);
      if (!g || !g.on) {   // 地上本来没有：当作早就掉在那儿了，放在面前不远处（记警告）
        C.warnings.push(`地上没有"${a.what}"，当作早就在 ${A.name} 面前`);
        g = C.groundItem(n); const x = clamp(A.x + A.face * 90 * A.s, STAGE_X[0], STAGE_X[1]);
        g.rig.go(t, t + .001, { x, y: A.fl - 6, show: 1, rot: 70 }); g.on = true; g.x = x;
      }
      const side = Math.sign(A.x - g.x) || -A.face;
      t = walkTo(A, t, g.x + side * 40 * A.s); t = turnTo(A, t, -side);
      A.go(t, t + .5, { lean: 42, head: 12, dip: 26, knN: 50, knF: 50, thN: 20, shN: 40, elN: 8, hN: 0 });
      g.rig.go(t + .5, t + .501, { show: 0 }); g.on = false;
      A.hold = n; A.go(t + .5, t + .501, { it: A.itemIndex(n) });
      return A.rest(t + .7, .6);
    } },
  举: { need: 'stand', args: 'what?', doc: '把手里的物件高高举起',
    run(A, t, a, C) {
      needHold(A, a.what, C, t); const rp = A.restPose();
      A.go(t, t + .45, { shN: 166, elN: 20, shF: 160, elF: 24, head: rp.head - 14, lean: rp.lean - 6 }, 'out'); C.cue(t + .4, 'gong', .8); C.shake(t + .45, 2);
      return A.rest(t + 1.6, .5);
    } },
  接: { need: 'on', args: 'what? to?', doc: '伸手去接（别人"递"过来时会自动接住，这里只做接的身段）',
    run(A, t, a, C) {
      const B = target(C, a.to, A, 1); if (B && A.posture === 'stand') t = turnTo(A, t, dirTo(A, B));
      A.go(t, t + .4, { shN: 62, elN: 32, shF: 64, elF: 30, hN: 0, hF: 0, lean: A.restPose().lean + 6 });
      return A.rest(t + .8, .4);
    } },
  收起: { need: 'on', args: 'what?', doc: '把手里的物件收起来',
    run(A, t) { A.go(t, t + .4, { it: 0 }, 'hold'); A.hold = null; return A.rest(t + .1, .5); } },

  /* ---------- 身段（v1.3：抖袖、整冠、醉步以模型草稿为初稿，人工修订） ---------- */
  摊手: { need: 'on', args: 'to?', doc: '两手一摊（无奈、没办法）',
    run(A, t, a, C) {
      const B = target(C, a.to, A, 1); if (B && A.posture === 'stand') t = turnTo(A, t, dirTo(A, B));
      const rp = A.restPose();
      A.go(t, t + .35, { shN: 52, elN: 64, shF: -14, elF: 56, hN: 0, hF: 0, head: rp.head + 8, lean: rp.lean - 3, slN: -20 }, 'out');
      A.go(t + .35, t + .55, { elN: 52, elF: 46, head: rp.head + 12 }, 'in');   // 往下一落
      A.go(t + .9, t + 1.3, { head: rp.head + 2 }); A.go(t + 1.3, t + 1.6, { head: rp.head + 10 });
      return A.rest(t + 1.8, .45);
    } },
  抖袖: { need: 'on', args: '', doc: '向下猛一抖水袖（决断、生气、收拾心情）',
    run(A, t, a, C) {
      const rp = A.restPose();
      A.go(t, t + .45, { shN: 25, elN: 130, lean: rp.lean - 4, head: rp.head - 5, slN: 0 });
      A.go(t + .45, t + .7, { shN: 55, elN: 70, slN: -60, lean: rp.lean + 8, head: rp.head + 5 }, 'in'); C.cue(t + .6, 'whoosh', .7);
      A.go(t + .7, t + 1.0, { shN: 15, elN: 15, slN: 80, lean: rp.lean + 12, head: rp.head + 8 }, 'out'); C.cue(t + .95, 'clap', .6);
      return A.rest(t + 1.5, .5);
    } },
  整冠: { need: 'on', args: '', doc: '双手抬起整理头上的冠帽（整理仪容、准备见人）',
    run(A, t, a, C) {
      const rp = A.restPose();
      A.go(t, t + .45, { shN: 135, elN: 140, shF: 128, elF: 140, hN: 0, hF: 0, lean: rp.lean + 2 });
      A.go(t + .45, t + .8, { head: rp.head - 8, shN: 152, elN: 150, shF: 146, elF: 148 }, 'out'); C.cue(t + .75, 'clap', .5);
      A.go(t + .9, t + 1.3, { head: rp.head + 4, shN: 146, elN: 144 });
      return A.rest(t + 1.4, .55);
    } },
  衔杯: { need: 'on', args: 'what?', doc: '仰身举杯饮酒（醉酒戏）；手里没杯会自动捧上酒杯',
    run(A, t, a, C) {
      needHold(A, a.what || '酒杯', C, t); const rp = A.restPose();
      A.go(t, t + .5, { shN: 62, elN: 142, shF: 30, elF: 70, lean: rp.lean - 6, head: rp.head - 6 });
      A.go(t + .5, t + 1.1, { lean: rp.lean - 22, head: rp.head - 24, dip: 10, knN: 20, knF: 20 }, 'io'); C.cue(t + 1.0, 'clap', .5);
      A.go(t + 1.1, t + 1.2, { shake: .3 }); A.go(t + 1.7, t + 1.8, { shake: 0 });
      return A.rest(t + 1.9, .6);
    } },
  醉步: { need: 'stand', args: 'sec?', doc: '醉步：东倒西歪、欲跌还起',
    run(A, t, a, C) {
      const rp = A.restPose(), n = Math.max(2, Math.round((+a.sec || 3) / 1.1));
      C.cue(t, 'drum');
      for (let i = 0; i < n; i++) {
        const k = i % 2 ? -1 : 1;
        A.go(t, t + .5, { lean: rp.lean + (k > 0 ? 18 : -12), head: rp.head + (k > 0 ? 12 : -10), dip: 16, thN: k > 0 ? 30 : -6, knN: k > 0 ? 30 : 10, shN: k > 0 ? -16 : 30, elN: 50, shF: k > 0 ? 34 : -10, elF: 60 }, 'io');
        const te = Math.max(stepTo(A, t, A.x + A.face * (k > 0 ? 50 : -20)), t + .55);
        if (i === 1) C.cue(t + .3, 'gong', .4);
        t = te + .05;
      }
      A.go(t, t + .3, { shake: .3 }); A.go(t + .6, t + .7, { shake: 0 });
      return A.rest(t + .7, .6);
    } },
  卧鱼: { need: 'stand', args: '', doc: '卧鱼：拧身慢慢卧倒在地、仰面嗅花（旦角，醉态或闻花）',
    run(A, t, a, C) {
      const rp = A.restPose();
      t = turnTo(A, t, -A.face);   // 背过身去再卧
      A.go(t, t + .8, { dip: 46, thN: 28, knN: 118, thF: -18, knF: 112, lean: rp.lean - 10, head: rp.head - 14, shF: 140, elF: 60, shN: 40, elN: 90 }, 'io');
      A.go(t + .8, t + 1.6, { dip: 78, lean: -22, head: -24, shF: 156, elF: 40, slF: -30 }, 'io'); C.cue(t + 1.5, 'gong', .6);
      A.go(t + 1.6, t + 2.6, { head: -16, lean: -18 });
      A.go(t + 2.6, t + 3.4, { ...A.restPose(), lean: rp.lean + 4 }, 'io');
      t = turnTo(A, t + 3.4, -A.face);
      return A.rest(t, .3);
    } },
  上马: { need: 'stand', args: '', doc: '上马（抬腿跨上虚拟的马、扬鞭）；之后是骑马的身段',
    run(A, t, a, C) {
      if (A.cfg.prop !== 'whip') C.warnings.push(`${A.name} 手里没有马鞭，上马只做身段`);
      A.go(t, t + .35, { shF: 60, elF: 70, hF: 2, shN: 120, elN: 60, lean: A.restPose().lean + 4 });
      A.go(t + .35, t + .75, { thN: 78, knN: 96, dip: 6 }, 'out'); C.cue(t + .7, 'clap');
      A.go(t + .75, t + 1.05, { thN: 20, knN: 28 }, 'in'); C.cue(t + 1.05, 'drum');
      A.riding = true; return A.rest(t + 1.1, .4);
    } },
  抓耳挠腮: { need: 'on', args: '', doc: '猴的身段：抓耳挠腮、东张西望',
    run(A, t, a, C) {
      const rp = A.restPose();
      A.go(t, t + .3, { shN: 76, elN: 150, hN: 0, shF: 40, elF: 120, head: rp.head + 8 });
      t = wave(A, t + .3, 4, .11, { elN: 150, head: rp.head + 8 }, { elN: 138, head: rp.head - 4 });
      A.go(t, t + .25, { shN: 30, elN: 140, shF: 70, elF: 150 });   // 换手挠腮
      t = wave(A, t + .25, 3, .11, { elF: 150 }, { elF: 136 });
      A.go(t, t + .2, { shake: .3 }); A.go(t + .5, t + .6, { shake: 0 });
      return A.rest(t + .6, .4);
    } },
  耍棍: { need: 'stand', args: 'sec?', doc: '耍棍：棍在手里抡圆（猴王、武生；手里要有棍或枪）',
    run(A, t, a, C) {
      if (!weapon(A)) C.warnings.push(`${A.name} 手里没有棍，耍棍只做身段`);
      const rp = A.restPose(), T = clamp(+a.sec || 2.4, 1.2, 5);
      t = keepSpace(A, t, nearest(C, A), 1.7);
      A.go(t, t + .3, { shN: 150, elN: 30, prg: 0, pr: 0, lean: rp.lean - 6 });
      A.go(t + .3, t + .3 + T * .5, { pr: 720 }, 'lin'); C.cue(t + .4, 'whoosh'); C.cue(t + .3 + T * .25, 'whoosh');
      A.go(t + .3 + T * .5, t + .5 + T * .5, { shN: 92, elN: 10, lean: rp.lean + 8 });
      A.go(t + .3 + T * .5, t + .3 + T, { pr: 1440 }, 'lin'); C.cue(t + .3 + T * .7, 'whoosh');
      A.go(t + .3 + T, t + .301 + T, { pr: 0 });   // 转了整数圈，换回 0 看不出来
      A.go(t + .35 + T, t + .7 + T, { shN: 160, elN: 20, head: rp.head - 10, dip: 8 }, 'snap'); C.cue(t + .6 + T, 'gong', 1); C.shake(t + .65 + T, 2);
      return A.rest(t + 1.6 + T, .5);
    } },
  腾云: { need: 'stand', args: 'to?', doc: '驾云：脚下生云，升起，飞下场（神仙、妖怪）',
    run(A, t, a, C) {
      const dir = a.to === '左' ? -1 : a.to === '右' ? 1 : A.face;
      t = turnTo(A, t, dir);
      A.go(t, t + .5, { cloud: 1 }); C.cue(t, 'roll', .8);
      A.go(t + .3, t + 1.1, { y: -110, dip: 10, knN: 30, knF: 30, lean: 6, shN: 120, elN: 40, shF: -20 }, 'out');
      A.go(t + 1.2, t + 3.0, { x: dir > 0 ? MARKS.右外 + 120 : MARKS.左外 - 120 }, 'in'); C.cue(t + 1.3, 'whoosh');
      A.posture = 'off'; A.go(t + 3.0, t + 3.01, { cloud: 0, y: 0, ...A.stand });
      return t + 3.05;
    } },

  /* ---------- 群体 ---------- */
  站班: { need: null, args: '', doc: '龙套分两边上场站班（who 写一组人）',
    run(A, t, a, C) {
      const k = a._k || 0, n = a._n || 1, left = k < Math.ceil(n / 2), j = left ? k : k - Math.ceil(n / 2);
      const x = left ? 140 + j * 100 : 1140 - j * 100;
      if (A.posture !== 'off') { t = walkTo(A, t, x); return turnTo(A, t, left ? 1 : -1); }   // 已在台上：走到班位
      t = DO.上场.run(A, t, { to: x, from: left ? '左' : '右' }, C);
      return turnTo(A, t, left ? 1 : -1);
    } },
});
