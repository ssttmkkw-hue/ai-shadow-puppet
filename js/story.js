/* 剧本：《景阳冈·武松打虎》
   所有动作都是"时间 → 参数"的关键帧，go(t0, t1, {参数: 值}, 缓动)。 */
const STORY = (() => {
  const wu = new Rig(WU_DEF), tg = new Rig(TG_DEF);
  const W = (a, b, p, e) => wu.go(a, b, p, e), G = (a, b, p, e) => tg.go(a, b, p, e);
  const DUR = 58;

  /* ---------- 姿势库 ---------- */
  const CARRY = { shN: 38, elN: 100, stf: 108, shF: 12, elF: 70, lean: -3 };           // 哨棒搭肩
  const GUARD = { thN: 24, knN: 34, thF: -26, knF: 30, dip: 14, lean: 10, shN: 52, elN: 58, stf: 168, shF: 74, elF: 36, head: 2 };
  const STAND0 = { thN: 0, knN: 0, thF: 0, knF: 0, dip: 0, lean: 0, shF: 0, elF: 0 };
  const T_STAND = { walk: 0, pitch: 0, head: 0, y: 0, fN: 0, fNk: 0, fF: 0, fFk: 0, hN: 0, hNk: 0, hF: 0, hFk: 0, t1: 0, t2: 0, t3: 0, jaw: 0 };
  const T_CROUCH = { pitch: -6, head: 4, y: 40, fN: 30, fNk: 78, fF: 30, fFk: 78, hN: 52, hNk: 86, hF: 52, hFk: 86, t1: 24, t2: 10, t3: 0 };
  const T_AIR = { pitch: -14, head: -6, fN: 78, fNk: 8, fF: 70, fFk: 8, hN: -62, hNk: 6, hF: -56, hFk: 6, t1: -18, t2: -10, jaw: 34 };

  /* ===== 一、醉行（3–12.4） ===== */
  W(0, .01, { x: -240, ...CARRY, flush: .9, stag: 1, walk: 0 });
  W(3, 3.6, { walk: .85 });
  W(3, 6.5, { x: 120 }, 'lin'); W(6.5, 8.2, { x: 250 }, 'io'); W(8.2, 9.6, { x: 340 }, 'io'); W(9.6, 12.2, { x: 520 }, 'io');
  W(12.2, 12.9, { walk: 0, stag: .35 });
  W(9.7, 10.2, { head: 16, lean: -8 }, 'io'); W(10.2, 11.2, { head: -4, lean: -2 }, 'io');   // 打个酒嗝
  /* ===== 二、风起，抬头嗅（12.4–15） ===== */
  W(13, 14.2, { head: -14, lean: -6 }, 'io');
  /* ===== 三、虎出（14.5–19） ===== */
  G(0, .01, { x: 1600, walk: .9, head: 14, pitch: 3 });
  G(14.4, 17.2, { x: 1020 }, 'out');
  G(17.2, 17.7, { walk: 0, head: -12, pitch: -3 }, 'io');
  G(17.7, 18.2, { jaw: 36, head: -22, t1: 30, t2: 14 }, 'out');           // 吼
  G(18.2, 19, { jaw: 4, head: -4 }, 'io');
  W(15.2, 16.6, { flush: .2, stag: 0, head: 0, lean: 0, ...GUARD }, 'io');
  /* ===== 四、一扑（19–22.4） ===== */
  G(19, 19.9, { ...T_CROUCH, jaw: 0 }, 'io');
  G(19.9, 20.45, { ...T_AIR, y: -230 }, 'out');                           // 起跳
  G(19.9, 21.0, { x: 760 }, 'lin');
  G(20.45, 21.0, { y: 0 }, 'in');
  G(21.0, 21.5, { pitch: 4, head: 6, fN: 28, fNk: 46, fF: 26, fFk: 46, hN: -14, hNk: 40, hF: -10, hFk: 40, jaw: 18, t1: 20, t2: 8 }, 'out');
  W(19.8, 20.35, { y: -70, x: 470, dip: 0, lean: -8 }, 'out');
  W(20.35, 20.9, { y: 0, dip: 30, lean: 16 }, 'in');
  W(21.4, 22.4, { dip: 14, lean: 10, x: 430 }, 'io');
  /* ===== 五、一掀（22.4–25.6） ===== */
  G(22.2, 22.9, { pitch: 30, head: 14, fN: 20, fNk: 20, fF: 18, fFk: 20, hN: -50, hNk: 24, hF: -44, hFk: 24, t1: 50, jaw: 8 }, 'out');   // 后胯高高掀起
  G(22.9, 23.4, { hN: -88, hF: -80, hNk: 4, hFk: 4, pitch: 36 }, 'out');                                                               // 后腿蹬出
  G(23.4, 24.4, { pitch: 4, hN: 0, hF: 0, hNk: 0, hFk: 0, jaw: 20, t1: 10 }, 'io');
  W(22.5, 23.2, { x: 380, lean: -14, thN: 12, thF: -16, knN: 10, knF: 40, y: -40 }, 'out');
  W(23.2, 23.9, { y: 0, dip: 16, lean: 8 }, 'in');
  W(23.9, 25.2, { ...GUARD }, 'io');
  /* ===== 六、一剪（25.6–28.6）：老虎转身，摆尾横扫 ===== */
  G(25.4, 26.0, { face: 1, jaw: 0 }, 'io');                                // 转身
  G(26.2, 26.55, { t1: 78, t2: 30, t3: 12, wag: 0 }, 'out');                // 尾巴扬起
  G(26.55, 27.0, { t1: -70, t2: -24, t3: -8 }, 'in');                        // 横扫
  G(27.0, 27.7, { t1: 0, t2: 0, t3: 0, wag: 1 }, 'io');
  G(27.4, 28.0, { face: -1, jaw: 14, head: -4 }, 'io');
  W(26.2, 26.95, { y: -125, thN: 40, thF: 30, knN: 80, knF: 80 }, 'out');   // 纵身越过
  W(26.95, 27.6, { y: 0, thN: 24, thF: -26, knN: 34, knF: 30 }, 'in');
  /* ===== 七、棒折（28.6–33.5） ===== */
  W(28.4, 29.7, { x: 340, shN: 160, elN: 14, stf: 172, thN: 18, thF: -22, knN: 40, knF: 40, lean: -14, shF: 40, elF: 60, dip: 10 }, 'io');   // 举棒过顶
  W(29.7, 30.05, { shN: 128, elN: 12, stf: 150, lean: 4, thN: 26, knN: 38 }, 'in');                                                        // 劈下
  W(30.05, 30.45, { shN: 118, elN: 12, stf: 142, lean: 7 }, 'out');                                                                          // 打在树枝上，被震得一抖
  W(30.45, 31.4, { shN: 58, elN: 40, stf: 150, lean: 8, head: -6 }, 'io');
  W(31.4, 32.2, { lean: 4, head: 6 }, 'io');
  G(28.0, 29.4, { ...T_STAND, y: 0, head: -6, jaw: 20 }, 'io');
  G(29.4, 30.8, { pitch: 3, head: 8, jaw: 10 }, 'io');
  G(31.6, 32.5, { ...T_CROUCH, jaw: 0 }, 'io');
  /* ===== 八、再扑，武松闪身按住虎头（32.5–36） ===== */
  G(32.5, 33.0, { ...T_AIR, y: -180, pitch: -8 }, 'out'); G(32.5, 33.4, { x: 650 }, 'lin'); G(33.0, 33.4, { y: 0 }, 'in');
  G(33.4, 34.0, { pitch: 10, head: 36, fN: 14, fNk: 40, fF: 12, fFk: 40, hN: 24, hNk: 60, hF: 22, hFk: 60, jaw: 14, y: 26, t1: 20 }, 'out');
  W(32.4, 33.2, { x: 330, y: -34, dip: 30, lean: 20, thN: 30, knN: 70 }, 'io');
  W(33.2, 34.0, { x: 360, y: 0, dip: 28, lean: 26, thN: 34, knN: 50, thF: -30, knF: 28, shN: 74, elN: 18, stf: 150, shF: 100, elF: 8 }, 'io');
  /* ===== 九、拳打脚踢（34–41） ===== */
  let t = 34.4;
  for (let i = 0; i < 9; i++) {
    const a = i % 2 ? 'shF' : 'shF';
    W(t, t + .12, { shF: 104 + (i % 3) * 8, elF: 6, lean: 30 }, 'out'); W(t + .12, t + .32, { shF: 36, elF: 70, lean: 24 }, 'io');
    G(t, t + .1, { head: 44, y: 32 }, 'out'); G(t + .1, t + .32, { head: 34, y: 24 }, 'io');
    t += .5;
  }
  W(38.9, 39.2, { thN: 74, knN: 10, foot: 20, lean: 12 }, 'out'); W(39.2, 39.8, { thN: 34, knN: 50, foot: 0, lean: 24 }, 'io');   // 一脚
  /* ===== 十、虎毙（41–46） ===== */
  G(40.6, 41.5, { pitch: 10, head: 50, jaw: 22, y: 34, fN: 44, fNk: 66, fF: 40, fFk: 66, hN: 28, hNk: 80, hF: 26, hFk: 80, t1: -10, t2: -14, wag: .4 }, 'io');   // 虎力竭，四肢发软
  G(41.5, 43.0, { pitch: 4, head: 46, y: 60, jaw: 6, eye: 0, wag: 0, fN: 74, fNk: 6, fF: 66, fFk: 6, hN: -64, hNk: 8, hF: -56, hFk: 8, t1: -38, t2: -26, t3: -14 }, 'io');   // 伏倒不动
  W(40.9, 42, { ...GUARD, lean: 16, dip: 20, shN: 40, elN: 40, shF: 30, elF: 30, stf: 120, pant: 1 }, 'io');
  W(42, 43.1, { x: 300, walk: .55, lean: 20 }, 'io'); W(43.1, 43.7, { walk: 0 }, 'io');   // 退后两步，喘气
  W(43.7, 46, { lean: 16, head: 8, thN: 8, knN: 14, thF: -14, knF: 14, dip: 6, elN: 20, shN: 22 }, 'io');
  W(46, 46.2, { pant: 0 }, 'io');
  /* ===== 十一、亮相（46–52） ===== */
  W(46.2, 47.6, { fing: 1, x: 330, thN: 14, knN: 8, thF: -24, knF: 20, dip: 8, lean: -6, head: -10, shN: 20, elN: 120, stf: 100, shF: 168, elF: 14, flush: .55 }, 'io');

  /* ===== 风 ===== */
  const bump = (t, a, b, c, d) => t < a || t > d ? 0 : t < b ? EASE.io((t - a) / (b - a)) : t > c ? 1 - EASE.io((t - c) / (d - c)) : 1;
  const wind = t => Math.max(bump(t, 12.0, 12.9, 14.6, 16), .6 * bump(t, 17.5, 18, 18.5, 19.5), .8 * bump(t, 30.0, 30.2, 30.6, 32.5));

  /* ===== 字幕 / 招式名 ===== */
  const caps = [
    [3.6, 8.9, '武松吃得酩酊大醉，一路独行景阳冈。'],
    [9.4, 12.4, '三碗不过冈——偏他吃了十八碗。'],
    [12.8, 15.4, '忽然一阵狂风，吹得松涛乱响。'],
    [15.6, 18.9, '只听一声吼，跳出一只吊睛白额大虫！'],
    [19.4, 22.2, '头一扑，武松往后一闪，躲过去了。'],
    [22.5, 25.3, '第二招，那大虫后胯一掀。'],
    [25.8, 28.5, '第三招，尾巴一剪。'],
    [28.8, 31.0, '武松抡起哨棒，劈头便打——'],
    [31.3, 33.8, '咔嚓一声，打在枯树枝上，哨棒折作两截！'],
    [34.2, 36.6, '大虫再扑，武松一跳，揪住顶花皮，死死按住。'],
    [37, 41, '拳脚齐下，只打得那大虫动弹不得。'],
    [42.4, 46, '大虫气绝，伏在地下，再也不动了。'],
    [46.8, 52, '景阳冈上打虎英雄，威震阳谷县。'],
  ];
  const moves = [[19.6, 22.4, '一扑'], [22.4, 25.4, '一掀'], [25.9, 28.6, '一剪'], [31.2, 33.4, '棒折']];

  /* ===== 镜头抖动 / 特效 / 音效 ===== */
  const shakes = [{ t: 17.7, a: 5, k: .5 }, { t: 21.0, a: 7 }, { t: 23.3, a: 5 }, { t: 26.6, a: 4 }, { t: 30.05, a: 9, k: .3 }, { t: 33.4, a: 8 }, { t: 41.4, a: 5 }];
  for (let i = 0; i < 9; i++) shakes.push({ t: 34.5 + i * .5 + .1, a: 3.2, k: .12 });
  const GY = GROUND;
  const fx = [
    { k: 'dust', t: 21.0, x: 760, y: GY }, { k: 'dust', t: 23.4, x: 800, y: GY, s: .8 }, { k: 'dust', t: 33.4, x: 650, y: GY },
    { k: 'dust', t: 41.5, x: 650, y: GY, s: 1.1 }, { k: 'dust', t: 20.9, x: 470, y: GY, s: .7 }, { k: 'dust', t: 27.6, x: 360, y: GY, s: .6 },
    { k: 'hit', t: 30.05, x: 520, y: 140, r: 70 },
    { k: 'leaves', t: 30.1, x: 500, y: 150, n: 22 },
  ];
  for (let i = 0; i < 9; i++) fx.push({ k: 'hit', t: 34.5 + i * .5 + .1, x: 500 + (i % 3) * 8, y: 520 + (i % 2) * 14, r: 36 });
  fx.push({ k: 'hit', t: 39.0, x: 480, y: 540, r: 44 });
  const cues = [
    [3.2, 'gong', 1], [3.4, 'drum'], [6, 'clap'], [8, 'clap'], [9.9, 'clap'],
    [12.3, 'wind', 3.8], [13.4, 'roll', 1.6], [14.4, 'gong', 1], [15.1, 'drum'], [15.6, 'drum'],
    [17.7, 'roar'], [17.8, 'gong', 1.2], [18.5, 'roll', .9],
    [19.9, 'drum'], [20.1, 'whoosh'], [21.0, 'thud'], [21.05, 'gong', .8],
    [22.8, 'whoosh'], [23.35, 'thud'], [23.4, 'clap'],
    [26.5, 'whoosh'], [26.8, 'clap'], [27.0, 'drum'],
    [29.7, 'whoosh'], [30.05, 'crack'], [30.1, 'gong', 1.4],
    [32.6, 'whoosh'], [33.4, 'thud'], [33.45, 'gong', .9],
    [41.4, 'gong', 1.5], [42.2, 'gong', 1.5],
    [46.6, 'roll', 1.2], [47.8, 'gong', 1.6], [48, 'drum'], [48.4, 'drum'], [49, 'gong', 1.8],
  ];
  for (let i = 0; i < 9; i++) cues.push([34.5 + i * .5 + .1, 'thud']);
  cues.push([39, 'thud']);
  for (let i = 0; i < 28; i++) cues.push([34.4 + i * .25, i % 2 ? 'clap' : 'drumS']);

  /* ===== 画面叠层（标题 / 字幕 / 招式 / 终） ===== */
  function hud(t, el) {
    const ti = bump(t, .2, 1.4, 2.4, 3.6);
    el.title.style.opacity = ti;
    let c = null; for (const k of caps) if (t >= k[0] && t <= k[1]) c = k;
    if (c) { el.cap.textContent = c[2]; el.cap.style.opacity = clamp(Math.min((t - c[0]) / .35, (c[1] - t) / .35)); } else el.cap.style.opacity = 0;
    let m = null; for (const k of moves) if (t >= k[0] && t <= k[1]) m = k;
    if (m) {
      if (el.move.textContent !== m[2]) el.move.textContent = m[2];
      const u = (t - m[0]) / (m[1] - m[0]);
      el.move.style.opacity = clamp(Math.min(u / .08, (1 - u) / .2));
      el.move.style.transform = `scale(${(1 + .35 * (1 - EASE.out3(clamp(u / .12)))).toFixed(3)})`;
    } else el.move.style.opacity = 0;
    el.end.style.opacity = bump(t, 53.5, 55, 99, 100);
  }

  /* ===== 特效绘制 ===== */
  function fxHTML(t) {
    let s = '';
    for (const e of fx) {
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
        for (let i = 0; i < e.n; i++) {
          const x0 = e.x - 70 + rnd(i * 3 + 1) * 160, y0 = e.y - 20 + rnd(i * 3 + 2) * 70, ph = rnd(i * 3 + 3) * TAU;
          const delay = rnd(i + 40) * .5, dd = d - delay; if (dd < 0) continue;
          let y = y0 + 40 * dd + 140 * dd * dd, x = x0 + 30 * Math.sin(dd * 3 + ph) + (rnd(i + 9) - .3) * 60 * dd;
          if (y > GY + 30) { y = GY + 30; }
          const fade = y >= GY + 30 ? clamp(1 - (d - 3.2) / 1.3) : 1;
          s += `<path class="leaf" d="M0,0 Q4,-9 0,-20 Q-4,-9 0,0 Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(dd * 180 * (rnd(i + 5) - .5) + ph * 20).toFixed(0)})" style="opacity:${fade.toFixed(2)}"/>`;
        }
      }
    }
    // 风痕
    const w = wind(t);
    if (w > .02) for (let i = 0; i < 9; i++) {
      const y = 90 + i * 52 + rnd(i) * 20, sp = 700 + rnd(i + 5) * 500, x = ((1500 - ((t * sp + i * 311) % 1900)));
      s += `<path d="M${x.toFixed(0)},${y.toFixed(0)} q-60,-16 -120,0 t-110,2" fill="none" stroke="#6a8f9a" stroke-width="2.2" stroke-linecap="round" style="opacity:${(w * .55).toFixed(2)}"/>`;
    }
    return s;
  }

  return { dur: DUR, wu, tg, caps, moves, cues, shakes, fx, wind, fxHTML, hud, tHit: 30.05,
    free: [{ bone: 'staffB', t: 30.05, v: [230, -430], dir: 1, c: [3, -275] }, { bone: 'staffA', t: 34.0, v: [-170, -300], dir: -1, c: [3, -130] }] };
})();
