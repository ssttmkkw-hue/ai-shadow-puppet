/* 场景：每个场景 = { build(L) 往各图层里画景物, animate(t, ST) 景物随时间的小动作 }。
   stageDefs 是所有场景共用的渐变/滤镜（灯光、纸纹、暗角）。 */

function stageDefs(defs) {
  defs.insertAdjacentHTML('beforeend', `
  <radialGradient id="lamp" cx="50%" cy="46%" r="75%">
    <stop offset="0" stop-color="#fff4cf"/><stop offset=".35" stop-color="#fbdc92"/>
    <stop offset=".75" stop-color="#e4a85a"/><stop offset="1" stop-color="#a65a26"/>
  </radialGradient>
  <radialGradient id="moonGlow"><stop offset="0" stop-color="#fff7c8" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe9a0" stop-opacity=".45"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>
  <radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset=".55" stop-color="#2a1006" stop-opacity="0"/><stop offset="1" stop-color="#1c0a04" stop-opacity=".62"/></radialGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix in="n" values="0 0 0 0 .45  0 0 0 0 .28  0 0 0 0 .1  0 0 0 .55 -.12"/>
  </filter>
  <filter id="fibre" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".012 .22" numOctaves="3" seed="3" result="n"/>
    <feColorMatrix in="n" values="0 0 0 0 .5  0 0 0 0 .32  0 0 0 0 .12  0 0 0 .5 -.17"/>
  </filter>
  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
  `);
}

function cloudSVG(cx, cy, s, id) {
  return `<g id="${id}" transform="translate(${cx} ${cy}) scale(${s})">
    <path class="cloud" d="M-70,0 C-92,0 -96,-30 -72,-38 C-72,-62 -40,-70 -26,-52 C-14,-80 28,-78 36,-48 C58,-56 80,-36 66,-18 C86,-14 82,0 62,0 Z M-20,-30 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0 Z M22,-26 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0 Z"/>
    <path class="ln1" d="M-54,-14 C-40,-20 -30,-14 -22,-18 M20,-12 C32,-18 44,-12 54,-16" style="stroke:#3f7ea3;stroke-opacity:.6;stroke-width:2"/>
    <path class="cloud" style="fill-opacity:.0" d="M-70,0 C-110,6 -122,26 -100,36 C-84,42 -76,28 -88,22"/></g>`;
}

function buildJingyang(L) {
  // L: 图层集合 {far, mid, ground, fg}
  /* 远山 */
  L.far.insertAdjacentHTML('beforeend', `
    <path class="hill1" d="M0,452 C110,414 200,392 300,420 C420,456 490,372 610,392 C730,412 790,462 910,430 C1030,398 1130,372 1280,424 L1280,720 L0,720 Z"/>
    <path class="ln1" style="stroke:#2d5e5c;stroke-opacity:.45" d="M120,440 q14,-10 28,0 M180,424 q14,-10 28,0 M330,440 q14,-10 28,0 M560,420 q14,-10 28,0 M690,436 q14,-10 28,0 M960,444 q14,-10 28,0 M1090,420 q14,-10 28,0"/>
    <path class="hill2" d="M0,540 C140,498 260,520 380,504 C520,484 640,540 780,520 C920,500 1080,466 1280,520 L1280,720 L0,720 Z"/>
    <path class="ln1" style="stroke:#1d4643;stroke-opacity:.5" d="M80,540 q16,-12 32,0 M260,528 q16,-12 32,0 M470,520 q16,-12 32,0 M700,540 q16,-12 32,0 M880,520 q16,-12 32,0 M1120,500 q16,-12 32,0"/>`);
  /* 月亮 */
  L.far.insertAdjacentHTML('beforeend', `
    <g id="moon" transform="translate(820 150)">
      <circle r="150" fill="url(#moonGlow)"/>
      <path class="moon" d="${circ(0, 0, 62)}${circ(-20, -14, 11)}${circ(20, 18, 15)}${circ(26, -26, 6.5)}${circ(-30, 24, 7)}"/>
    </g>`);
  L.far.insertAdjacentHTML('beforeend', cloudSVG(560, 120, 1.0, 'cl1') + cloudSVG(1030, 250, 0.8, 'cl2') + cloudSVG(300, 300, 0.7, 'cl3'));

  /* 酒旗 */
  let ftxt = '';
  '三碗不过冈'.split('').forEach((c, i) => { ftxt += `<text x="1209" y="${348 + i * 31}" text-anchor="middle" font-size="27" font-weight="700" fill="#4a1a0c" fill-opacity=".9" style="font-family:'Kaiti SC','STKaiti','KaiTi','Noto Serif CJK SC',serif">${c}</text>`; });
  L.mid.insertAdjacentHTML('beforeend', `
    <rect class="pole" x="1162" y="296" width="8" height="360" rx="3"/>
    <g id="flag" style="transform-origin:1168px 306px">
      <path class="flag" d="M1170,306 L1252,310 L1252,484 L1230,462 L1210,486 L1190,462 L1170,482 Z M1180,318 L1242,320 L1242,444 L1180,442 Z"/>
      ${ftxt}
    </g>
    <path class="pole" d="${circ(1166, 292, 8)}"/>`);

  /* 青石 */
  L.mid.insertAdjacentHTML('beforeend', `
    <path class="rock" d="M860,664 C868,606 900,570 950,560 C1006,548 1064,574 1086,618 C1098,636 1100,652 1100,664 Z"/>
    <path class="ln1" style="stroke-opacity:.55" d="M920,600 L940,628 L930,654 M1010,580 L1028,610 M980,640 L1010,630 L1020,652"/>`);

  /* 松树（左）：树干、树冠(摇摆)、被打的横枝(单独摇) */
  L.tree.insertAdjacentHTML('beforeend', `
    <path class="bark" d="M44,664 C82,570 108,480 92,392 C78,312 112,246 100,170 C94,118 104,70 112,10 L168,10 C158,76 168,128 170,186 C172,262 140,320 158,400 C176,480 160,570 206,664 Z
      ${circ(112, 560, 5)}${circ(136, 500, 4)}${circ(120, 440, 4.5)}${circ(148, 380, 4)}${circ(122, 320, 4)}${circ(138, 250, 3.6)}${circ(128, 190, 4)}"/>
    <path class="ln1" d="M96,520 q10,-8 18,2 M120,470 q10,-8 18,2 M104,410 q10,-8 18,2 M128,350 q10,-8 18,2 M108,290 q10,-8 18,2 M120,220 q10,-8 18,2 M126,150 q8,-6 16,2"/>
    <g id="crown" style="transform-origin:140px 300px">
      <path class="bark" d="M104,150 C60,128 30,130 0,150 L2,164 C34,148 62,148 100,170 Z"/>
      <path class="pine" d="${cluster(10, 150, 96, 46, 7)}"/>${clusterDecor(10, 150, 96, 46)}
      <path class="pine" d="${cluster(150, 22, 150, 70, 9)}"/>${clusterDecor(150, 22, 150, 70)}
      <path class="bark" d="M168,90 C220,70 260,70 300,92 L296,104 C260,88 222,88 170,106 Z"/>
      <path class="pine" d="${cluster(300, 84, 84, 40, 6)}"/>${clusterDecor(300, 84, 84, 40)}
      <g id="branch"><g transform="translate(0 26)">
        <path class="bark" d="M138,208 C220,172 330,148 452,128 L458,148 C340,176 232,220 146,272 Z"/>
        <path class="ln1" d="M180,206 q10,-4 18,2 M250,186 q10,-4 18,2 M320,168 q10,-4 18,2"/>
        <path class="pine" d="${cluster(468, 132, 100, 56, 7)}"/>${clusterDecor(468, 132, 100, 56)}
        <path class="pine" d="${cluster(344, 172, 54, 30, 5)}"/>${clusterDecor(344, 172, 54, 30)}
      </g></g>
    </g>`);

  /* 地面 */
  L.ground.insertAdjacentHTML('beforeend', `
    <path class="gnd2" d="M0,626 C180,610 380,634 620,622 C860,610 1060,632 1280,616 L1280,720 L0,720 Z"/>
    <path class="gnd" d="M0,650 C200,640 420,658 650,648 C880,638 1080,656 1280,644 L1280,720 L0,720 Z"/>
    <path class="ln1" style="stroke:#e9c27a;stroke-opacity:.18" d="M60,672 q20,-8 40,0 M300,690 q20,-8 40,0 M620,676 q20,-8 40,0 M920,692 q20,-8 40,0 M1160,672 q20,-8 40,0"/>`);

  /* 前景草丛 */
  let g = '', k = 0;
  for (let x = -20; x < 1300; x += 14) {
    const h = 26 + rnd(k++) * 38 * (Math.abs(x - 640) > 420 ? 1.6 : 1), lean = (rnd(k++) - .5) * 24;
    g += `M${x},722 Q${x + lean * .3},${722 - h * .6} ${x + lean},${722 - h} Q${x + 9 + lean * .3},${722 - h * .5} ${x + 14},722 Z `;
  }
  L.fg.insertAdjacentHTML('beforeend', `<path class="grass" d="${g}"/>`);
}

function animateJingyang(t, ST) {
  const wind = ST.wind ? ST.wind(t) : 0;
  document.getElementById('crown').setAttribute('transform', `rotate(${(.7 * Math.sin(t * .9) + wind * 2.2 * Math.sin(t * 3.1)).toFixed(2)} 140 300)`);
  let bsh = 0; if (ST.tHit != null && t > ST.tHit) { const d = t - ST.tHit; bsh = 6 * Math.exp(-d * 2.4) * Math.sin(d * 19); }
  document.getElementById('branch').setAttribute('transform', `rotate(${bsh.toFixed(2)} 150 250)`);
  document.getElementById('flag').setAttribute('transform', `rotate(${(2 + 1.5 * Math.sin(t * 2.2) + wind * 4 * Math.sin(t * 6)).toFixed(2)} 1168 306)`);
  [['cl1', 560, 120, 9, 1.0], ['cl2', 1030, 250, 6, .8], ['cl3', 300, 300, 12, .7]].forEach(([id, x, y, v, s]) => {
    let nx = x - v * t * (1 + wind * 3); nx = ((nx + 260) % 1800 + 1800) % 1800 - 260;
    document.getElementById(id).setAttribute('transform', `translate(${nx.toFixed(1)} ${y}) scale(${s})`);
  });
}

/* ====================================================================
   厅堂（"一桌二椅"）：戏曲里最通用的布景，一桌二椅可以代表厅堂、公堂、书房、营帐……
==================================================================== */
const HALL = { table: 640, chairs: { 左椅: 455, 右椅: 825 }, seatH: 92 };

// 回纹：沿水平线排一串"回"字小方螺旋（描线）
function huiwen(x0, x1, y, s) {
  let d = '';
  for (let x = x0; x + s <= x1; x += s * 1.25) {
    const q = s / 3;
    d += `M${x},${y + s} L${x},${y} L${x + s},${y} L${x + s},${y + s - q} L${x + q},${y + s - q} L${x + q},${y + q} L${x + s - q},${y + q} L${x + s - q},${y + s * .5} `;
  }
  return d;
}
// 团花：外圈 + 一圈花瓣孔 + 花心（evenodd 镂空，孔都在外圈之内）
function tuanhua(cx, cy, r, n = 8) {
  let d = circ(cx, cy, r);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, px = cx + r * .58 * Math.cos(a), py = cy + r * .58 * Math.sin(a);
    d += circ(+px.toFixed(1), +py.toFixed(1), r * .2);
  }
  d += circ(cx, cy, r * .24);
  return d;
}

/* ---------- 布景件（厅堂、宫殿、营帐……都由这些拼起来） ---------- */
// 守旧（后幕）：底色、回纹边、中间一个大团花，都是镂空。o.cls/o.cls2 换颜色
function drawShoujiu(L, o = {}) {
  const G = GROUND, c1 = o.cls || 'bkdrop', c2 = o.cls2 || 'bkdrop2', ink = o.ink || '#7a4a1c';
  L.far.insertAdjacentHTML('beforeend', `
    <path class="${c1}" d="M300,96 L980,96 L980,${G - 40} L300,${G - 40} Z M326,124 L954,124 L954,${G - 66} L326,${G - 66} Z"/>
    <path class="ln1" style="stroke:${ink};stroke-opacity:.5;stroke-width:1.6" d="${huiwen(330, 950, 104, 12)}${huiwen(330, 950, G - 60, 12)}"/>
    <path class="${c2}" d="M326,124 L954,124 L954,${G - 66} L326,${G - 66} Z ${tuanhua(640, 300, 120, 10)}"/>
    <path class="ln1" style="stroke:${ink};stroke-opacity:.45;stroke-width:1.4" d="${circ(640, 300, 96)}${circ(640, 300, 140)}
      M640,160 L640,180 M640,420 L640,440 M500,300 L520,300 M760,300 L780,300"/>`);
}
// 桌：桌面 + 桌围（团花、下缘流苏）。o.cloth=false 为素木桌
function drawTable(layer, tx, o = {}) {
  const G = GROUND, th = o.h || 150, tw = o.w || 104, cloth = o.cloth !== false, cc = o.clothCls || 'drape';
  if (!cloth) {
    layer.insertAdjacentHTML('beforeend', `
      <path class="wood2" d="M${tx - tw - 10},${G - th - 12} L${tx + tw + 10},${G - th - 12} L${tx + tw + 10},${G - th} L${tx - tw - 10},${G - th} Z
        M${tx - tw},${G - th} L${tx - tw + 10},${G - th} L${tx - tw + 14},${G} L${tx - tw + 4},${G} Z M${tx + tw},${G - th} L${tx + tw - 10},${G - th} L${tx + tw - 14},${G} L${tx + tw - 4},${G} Z
        M${tx - tw + 10},${G - th + 18} L${tx + tw - 10},${G - th + 18} L${tx + tw - 10},${G - th + 26} L${tx - tw + 10},${G - th + 26} Z"/>`);
    return;
  }
  let fringe = '';
  for (let x = tx - tw + 6; x <= tx + tw - 6; x += 10) fringe += `M${x},${G - 18} L${x},${G - 4} `;
  layer.insertAdjacentHTML('beforeend', `
    <path class="wood2" d="M${tx - tw - 14},${G - th - 12} L${tx + tw + 14},${G - th - 12} L${tx + tw + 8},${G - th} L${tx - tw - 8},${G - th} Z"/>
    <path class="${cc}" d="M${tx - tw},${G - th} L${tx + tw},${G - th} L${tx + tw},${G - 18} L${tx - tw},${G - 18} Z ${tuanhua(tx, G - 84, 36, 8)}"/>
    <path class="gold" d="M${tx - tw},${G - th} L${tx + tw},${G - th} L${tx + tw},${G - th + 16} L${tx - tw},${G - th + 16} Z"/>
    <path class="ln1" style="stroke:#e9b232;stroke-width:2" d="${fringe}"/>
    <path class="ln1" style="stroke:#e9b232;stroke-opacity:.8;stroke-width:1.6" d="${circ(tx, G - 84, 46)}"/>`);
}
// 椅：椅背 + 椅帔（披在椅子上的绣片）
function drawChair(layer, cx, seatH = HALL.seatH, cls = 'drape') {
  const G = GROUND, sy = G - seatH;
  layer.insertAdjacentHTML('beforeend', `
      <path class="wood2" d="M${cx - 34},${sy - 118} L${cx + 34},${sy - 118} L${cx + 30},${sy - 108} L${cx - 30},${sy - 108} Z
        M${cx - 30},${sy - 108} L${cx - 24},${sy - 108} L${cx - 24},${G} L${cx - 30},${G} Z M${cx + 24},${sy - 108} L${cx + 30},${sy - 108} L${cx + 30},${G} L${cx + 24},${G} Z"/>
      <path class="${cls}" style="fill-opacity:.8" d="M${cx - 26},${sy - 104} L${cx + 26},${sy - 104} L${cx + 26},${sy} L${cx + 36},${sy} L${cx + 36},${sy + 52} L${cx - 36},${sy + 52} L${cx - 36},${sy} L${cx - 26},${sy} Z
        ${circ(cx, sy - 58, 13)}"/>
      <path class="gold" d="M${cx - 36},${sy - 6} L${cx + 36},${sy - 6} L${cx + 36},${sy + 6} L${cx - 36},${sy + 6} Z"/>`);
}
// 长凳（店房）
function drawBench(layer, cx, seatH = 70, w = 70) {
  const G = GROUND, sy = G - seatH;
  layer.insertAdjacentHTML('beforeend', `<path class="wood2" d="M${cx - w},${sy - 8} L${cx + w},${sy - 8} L${cx + w},${sy + 2} L${cx - w},${sy + 2} Z
    M${cx - w + 8},${sy + 2} L${cx - w + 16},${sy + 2} L${cx - w + 12},${G} L${cx - w + 4},${G} Z M${cx + w - 8},${sy + 2} L${cx + w - 16},${sy + 2} L${cx + w - 12},${G} L${cx + w - 4},${G} Z"/>`);
}
function drawCarpet(L) {
  const G = GROUND;
  L.ground.insertAdjacentHTML('beforeend', `
    <path class="carpet" d="M0,${G - 6} L1280,${G - 6} L1280,720 L0,720 Z"/>
    <path class="ln1" style="stroke:#e9b232;stroke-opacity:.55;stroke-width:1.6" d="M0,${G + 4} L1280,${G + 4} ${huiwen(6, 1276, G + 12, 14)} M0,${G + 34} L1280,${G + 34}"/>`);
}
// 台帐（上方垂幔）与两侧边幕：戏台的框，放在前景层
function drawValance(L) {
  let sc = 'M0,0 L1280,0 L1280,58 ', tas = '';
  for (let x = 1280; x > 0; x -= 80) { sc += `Q${x - 40},96 ${x - 80},58 `; tas += `M${x - 80},58 L${x - 80},104 `; }
  sc += 'Z';
  L.fg.insertAdjacentHTML('beforeend', `
    <path class="drape" d="${sc}"/>
    <path class="gold" d="M0,0 L1280,0 L1280,16 L0,16 Z"/>
    <path class="ln1" style="stroke:#e9b232;stroke-opacity:.8;stroke-width:1.6" d="${huiwen(8, 1272, 24, 12)}"/>
    <path class="tassel" d="${tas}"/>
    <path class="drape" d="M0,0 L96,0 C80,160 60,300 70,420 C40,470 20,540 0,560 Z"/>
    <path class="drape" d="M1280,0 L1184,0 C1200,160 1220,300 1210,420 C1240,470 1260,540 1280,560 Z"/>
    <path class="gold" d="M58,404 C70,400 84,404 86,414 L82,436 C72,440 62,438 56,432 Z M1222,404 C1210,400 1196,404 1194,414 L1198,436 C1208,440 1218,438 1224,432 Z"/>`);
}

/* ---------- 各场景 ---------- */
function buildHall(L) {
  drawShoujiu(L);
  drawTable(L.mid, HALL.table);
  for (const cx of Object.values(HALL.chairs)) drawChair(L.mid, cx);
  drawCarpet(L);
  drawValance(L);
}

// 宫殿：红色守旧、两根殿柱、正座（桌在座前，坐正座的人画在桌后）
function buildPalace(L) {
  const G = GROUND;
  drawShoujiu(L, { cls: 'bkred', cls2: 'bkred2', ink: '#7a2a14' });
  for (const x of [196, 1084]) L.mid.insertAdjacentHTML('beforeend', `
    <path class="pillar" d="M${x - 22},70 L${x + 22},70 L${x + 22},${G} L${x - 22},${G} Z"/>
    <path class="gold" d="M${x - 28},${G - 24} L${x + 28},${G - 24} L${x + 28},${G} L${x - 28},${G} Z M${x - 26},96 L${x + 26},96 L${x + 26},112 L${x - 26},112 Z"/>
    <path class="ln1" style="stroke:#e9b232;stroke-opacity:.7;stroke-width:1.6" d="M${x - 22},300 C${x - 8},288 ${x + 8},312 ${x + 22},300 M${x - 22},330 C${x - 8},318 ${x + 8},342 ${x + 22},330"/>`);
  drawChair(L.mid, 640, 92, 'drape');
  drawTable(L.wall, 640, { w: 120, clothCls: 'yellowc' });
  drawCarpet(L);
  drawValance(L);
}

// 营帐：帐幕后景、帅字旗、一桌二椅
function buildTent(L) {
  const G = GROUND;
  let folds = '';
  for (let x = 330; x <= 950; x += 52) folds += `M${x},150 C${x + 6},300 ${x - 6},450 ${x},${G - 40} `;
  L.far.insertAdjacentHTML('beforeend', `
    <path class="tent" d="M300,150 C420,96 860,96 980,150 L1000,${G - 40} L280,${G - 40} Z"/>
    <path class="ln1" style="stroke:#1e3a3a;stroke-opacity:.45;stroke-width:1.4" d="${folds}"/>
    <path class="tent2" d="M300,150 C420,96 860,96 980,150 L980,176 C860,124 420,124 300,176 Z"/>
    <path class="ln1" style="stroke:#e9b232;stroke-opacity:.6;stroke-width:1.6" d="${huiwen(320, 960, 182, 10)}"/>`);
  L.mid.insertAdjacentHTML('beforeend', `
    <path class="pole" d="M1096,${G} L1104,${G} L1104,170 L1096,170 Z"/>
    <path class="flag2" d="M1104,180 L1176,186 L1176,300 L1162,288 L1148,302 L1134,288 L1118,300 L1104,290 Z"/>
    <text x="1140" y="252" text-anchor="middle" font-size="44" font-weight="700" fill="#2a1208" style="font-family:'Kaiti SC','STKaiti','KaiTi','Noto Serif CJK SC',serif">帅</text>`);
  drawTable(L.mid, HALL.table, { clothCls: 'bluec' });
  for (const cx of Object.values(HALL.chairs)) drawChair(L.mid, cx, HALL.seatH, 'bluec');
  drawCarpet(L);
  drawValance(L);
}

// 店房：木板墙、格子窗、灯笼、素木桌与两条长凳
function buildInn(L) {
  const G = GROUND;
  let planks = '';
  for (let y = 190; y < G - 30; y += 34) planks += `M200,${y} L1080,${y} `;
  let lat = '';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) lat += `M${352 + i * 30},${232 + j * 30} L${376 + i * 30},${232 + j * 30} L${376 + i * 30},${256 + j * 30} L${352 + i * 30},${256 + j * 30} Z `;
  L.far.insertAdjacentHTML('beforeend', `
    <path class="plank" d="M200,170 L1080,170 L1080,${G - 30} L200,${G - 30} Z M346,226 L470,226 L470,350 L346,350 Z"/>
    <path class="ln1" style="stroke:#3a2010;stroke-opacity:.45;stroke-width:1.4" d="${planks}"/>
    <path class="lattice" d="M346,226 L470,226 L470,350 L346,350 Z ${lat}"/>
    <path class="ln1" style="stroke:#3a2010;stroke-opacity:.6;stroke-width:2" d="M200,170 L1080,170 M200,${G - 30} L1080,${G - 30}"/>
    <path class="ln1" style="stroke:#3a2010;stroke-width:1.6" d="M900,170 L900,206"/>
    <path class="lantern" d="M880,206 L920,206 C934,226 934,262 920,280 L880,280 C866,262 866,226 880,206 Z"/>
    <path class="ln1" style="stroke:#3a2010;stroke-opacity:.6;stroke-width:1.2" d="M872,230 L928,230 M870,256 L930,256 M900,280 L900,300"/>`);
  drawTable(L.mid, 640, { cloth: false, h: 130, w: 96 });
  drawBench(L.mid, 455, 70); drawBench(L.mid, 825, 70);
  drawCarpet(L);
  drawValance(L);
}

// 院门：院墙（瓦顶）、门楼（两扇门可开关）、门边小凳、墙头树梢
function buildGate(L) {
  const G = GROUND, dx = 960, dw = 150, dt = 300;
  let tiles = '';
  for (let x = 110; x < 1180; x += 22) tiles += `M${x},${330} q11,-12 22,0 `;
  L.far.insertAdjacentHTML('beforeend', `
    <path class="tree2" d="${cluster(300, 300, 130, 80, 9)} ${cluster(560, 290, 110, 70, 8)}"/>
    <path class="wallc" d="M100,330 L1180,330 L1180,${G} L100,${G} Z M${dx - dw / 2},${dt} L${dx + dw / 2},${dt} L${dx + dw / 2},${G} L${dx - dw / 2},${G} Z"/>
    <path class="tile" d="M90,318 L1190,318 L1180,336 L100,336 Z"/>
    <path class="ln1" style="stroke:#2a1a10;stroke-opacity:.5;stroke-width:1.4" d="${tiles}"/>
    <path class="tile" d="M${dx - dw / 2 - 30},${dt - 4} L${dx},${dt - 60} L${dx + dw / 2 + 30},${dt - 4} L${dx + dw / 2 + 20},${dt + 10} L${dx - dw / 2 - 20},${dt + 10} Z"/>
    <path class="doorway" d="M${dx - dw / 2},${dt + 10} L${dx + dw / 2},${dt + 10} L${dx + dw / 2},${G} L${dx - dw / 2},${G} Z"/>`);
  L.mid.insertAdjacentHTML('beforeend', `
    <g data-ref="doorL"><path class="door" d="M${dx - dw / 2},${dt + 10} L${dx},${dt + 10} L${dx},${G} L${dx - dw / 2},${G} Z ${circ(dx - 14, (dt + G) / 2, 5)}"/></g>
    <g data-ref="doorR"><path class="door" d="M${dx},${dt + 10} L${dx + dw / 2},${dt + 10} L${dx + dw / 2},${G} L${dx},${G} Z ${circ(dx + 14, (dt + G) / 2, 5)}"/></g>
    <path class="wood2" d="M${dx - dw / 2 - 12},${dt + 10} L${dx - dw / 2},${dt + 10} L${dx - dw / 2},${G} L${dx - dw / 2 - 12},${G} Z M${dx + dw / 2},${dt + 10} L${dx + dw / 2 + 12},${dt + 10} L${dx + dw / 2 + 12},${G} L${dx + dw / 2},${G} Z"/>`);
  drawBench(L.mid, 800, 62, 34);
  L.ground.insertAdjacentHTML('beforeend', `<path class="path" d="M0,${G - 6} L1280,${G - 6} L1280,720 L0,720 Z"/>
    <path class="ln1" style="stroke:#7a5a3a;stroke-opacity:.35;stroke-width:1.4" d="M0,${G + 2} L1280,${G + 2} M0,${G + 30} L1280,${G + 30}"/>`);
  drawValance(L);
  return { door: { x: dx, w: dw, top: dt } };
}
function animateGate(t, ST, refs, P) {
  if (!refs.doorL) return;
  const o = clamp(P ? P.door : 0), k = Math.max(.08, Math.cos(o * Math.PI * .45)), d = refs.door;   // 开门：门扇向两侧"转开"，看上去变窄
  refs.doorL.setAttribute('transform', `translate(${d.x - d.w / 2} 0) scale(${k.toFixed(3)} 1) translate(${-(d.x - d.w / 2)} 0)`);
  refs.doorR.setAttribute('transform', `translate(${d.x + d.w / 2} 0) scale(${k.toFixed(3)} 1) translate(${-(d.x + d.w / 2)} 0)`);
}

// 城楼：城墙（砖缝、城门洞）、城楼亭子、旗；垛口和琴放在 wall 层——城楼上的人只露出垛口以上
const CITY = { top: GROUND - 210, x0: 300, x1: 980 };
function buildCityWall(L) {
  const G = GROUND, T = CITY.top, x0 = CITY.x0, x1 = CITY.x1;
  let bricks = '';
  for (let y = T + 24, r = 0; y < G; y += 24, r++) { bricks += `M${x0},${y} L${x1},${y} `; for (let x = x0 + (r % 2) * 30; x < x1; x += 60) bricks += `M${x},${y - 24} L${x},${y} `; }
  L.far.insertAdjacentHTML('beforeend', `
    <path class="hill1" d="M0,470 C160,430 300,450 420,430 C560,410 700,460 860,440 C1000,420 1120,410 1280,440 L1280,720 L0,720 Z"/>
    <path class="tower" d="M440,${T - 6} L440,${T - 104} L840,${T - 104} L840,${T - 6} Z M480,${T - 92} L560,${T - 92} L560,${T - 30} L480,${T - 30} Z M720,${T - 92} L800,${T - 92} L800,${T - 30} L720,${T - 30} Z"/>
    <path class="ln1" style="stroke:#3a1a10;stroke-opacity:.55;stroke-width:1.4" d="M500,${T - 92} L500,${T - 30} M520,${T - 92} L520,${T - 30} M540,${T - 92} L540,${T - 30} M740,${T - 92} L740,${T - 30} M760,${T - 92} L760,${T - 30} M780,${T - 92} L780,${T - 30}"/>
    <path class="pillar" d="M452,${T - 6} L464,${T - 6} L464,${T - 108} L452,${T - 108} Z M816,${T - 6} L828,${T - 6} L828,${T - 108} L816,${T - 108} Z M632,${T - 6} L648,${T - 6} L648,${T - 108} L632,${T - 108} Z"/>
    <path class="tile" d="M360,${T - 102} C400,${T - 104} 420,${T - 112} 440,${T - 126} L840,${T - 126} C860,${T - 112} 880,${T - 104} 920,${T - 102} C900,${T - 96} 880,${T - 96} 860,${T - 98} L420,${T - 98} C400,${T - 96} 380,${T - 96} 360,${T - 102} Z"/>
    <path class="tower" d="M470,${T - 126} L810,${T - 126} L810,${T - 150} L470,${T - 150} Z"/>
    <path class="tile" d="M420,${T - 150} C450,${T - 152} 470,${T - 162} 490,${T - 184} L790,${T - 184} C810,${T - 162} 830,${T - 152} 860,${T - 150} C840,${T - 144} 820,${T - 144} 800,${T - 146} L480,${T - 146} C460,${T - 144} 440,${T - 144} 420,${T - 150} Z
      M486,${T - 184} L794,${T - 184} L794,${T - 192} L486,${T - 192} Z M480,${T - 192} C478,${T - 204} 486,${T - 210} 494,${T - 204} L494,${T - 192} Z M800,${T - 192} C802,${T - 204} 794,${T - 210} 786,${T - 204} L786,${T - 192} Z"/>
`);
  L.mid.insertAdjacentHTML('beforeend', `
    <path class="citywall" d="M${x0},${T} L${x1},${T} L${x1 + 20},${G} L${x0 - 20},${G} Z M580,${G} L580,${G - 90} C580,${G - 150} 700,${G - 150} 700,${G - 90} L700,${G} Z"/>
    <path class="ln1" style="stroke:#2a2420;stroke-opacity:.35;stroke-width:1.2" d="${bricks}"/>
    <path class="doorway" d="M580,${G} L580,${G - 90} C580,${G - 150} 700,${G - 150} 700,${G - 90} L700,${G} Z"/>
    <text x="640" y="${T + 70}" text-anchor="middle" font-size="40" font-weight="700" fill="#2a1a10" fill-opacity=".75" style="font-family:'Kaiti SC','STKaiti','KaiTi','Noto Serif CJK SC',serif">西城</text>`);
  let cren = `M${x0 - 6},${T} L${x1 + 6},${T} L${x1 + 6},${T - 40} `;
  for (let x = x1 + 6; x > x0; x -= 40) cren += `L${x},${T - 62} L${x - 20},${T - 62} L${x - 20},${T - 40} L${x - 40},${T - 40} `;
  cren += `L${x0 - 6},${T - 40} Z`;
  L.wall.insertAdjacentHTML('beforeend', `
    <path class="citywall" d="${cren}"/>
    <path class="wood2" d="M610,${T - 70} L740,${T - 74} L742,${T - 64} L612,${T - 60} Z"/>
    <path class="ln1" style="stroke:#e9d9a8;stroke-width:1" d="M618,${T - 68} L736,${T - 72} M620,${T - 65} L738,${T - 69}"/>`);
  for (const [x, c] of [[360, 'flag3'], [920, 'flag3']]) L.wall.insertAdjacentHTML('beforeend', `
    <path class="pole" d="M${x - 3},${T - 40} L${x + 3},${T - 40} L${x + 3},${T - 170} L${x - 3},${T - 170} Z"/>
    <g data-ref="${x < 640 ? 'flagL' : 'flagR'}"><path class="${c}" d="M${x + 3},${T - 166} L${x + 60},${T - 160} L${x + 54},${T - 130} L${x + 62},${T - 102} L${x + 3},${T - 108} Z"/></g>`);
  L.ground.insertAdjacentHTML('beforeend', `<path class="path" d="M0,${G - 6} L1280,${G - 6} L1280,720 L0,720 Z"/>`);
  drawValance(L);
  return {};
}
function animateCityWall(t, ST, refs) {
  if (refs.flagL) refs.flagL.setAttribute('transform', `rotate(${(1.5 * Math.sin(t * 2)).toFixed(2)} 363 ${CITY.top - 166})`);
  if (refs.flagR) refs.flagR.setAttribute('transform', `rotate(${(1.5 * Math.sin(t * 2.3 + 1)).toFixed(2)} 923 ${CITY.top - 166})`);
}

/* ====================================================================
   场景表。seats：座位（x、座面高 h、所在高度 floor、behind=人画在桌后）；marks：场景自带的站位（可以在高处）；
   highClip：高处/桌后那一层的裁切线（城楼上的人只画垛口以上）
==================================================================== */
const SCENES = {
  景阳冈: { build: buildJingyang, animate: animateJingyang },
  厅堂: { build: buildHall, seats: { 左椅: { x: 455, h: 92 }, 右椅: { x: 825, h: 92 } } },
  宫殿: { build: buildPalace, seats: { 正座: { x: 640, h: 92, behind: 1 } } },
  营帐: { build: buildTent, seats: { 左椅: { x: 455, h: 92 }, 右椅: { x: 825, h: 92 } } },
  店房: { build: buildInn, seats: { 左椅: { x: 455, h: 70 }, 右椅: { x: 825, h: 70 } } },
  院门: { build: buildGate, animate: animateGate, seats: { 右椅: { x: 800, h: 62 } }, marks: { 门口: { x: 960 } } },
  城楼: { build: buildCityWall, animate: animateCityWall, highClip: CITY.top,
    marks: { 城楼: { x: 680, floor: CITY.top - GROUND }, 城楼左: { x: 450, floor: CITY.top - GROUND }, 城楼右: { x: 820, floor: CITY.top - GROUND } },
    seats: { 琴台: { x: 590, h: 58, floor: CITY.top - GROUND } } },
};
const SCENE_ALIAS = { jyg: '景阳冈', hall: '厅堂', 大殿: '宫殿', 金殿: '宫殿', 帐: '营帐', 军帐: '营帐', 客店: '店房', 店: '店房', 门前: '院门', 城上: '城楼' };
const sceneOf = name => SCENES[SCENE_ALIAS[name] || name];
// 兼容旧名：座位表
const SCENE_SEATS = new Proxy({}, { get: (o, k) => { const sc = sceneOf(k); return sc && sc.seats ? { at: Object.fromEntries(Object.entries(sc.seats).map(([n, v]) => [n, v.x])), h: (Object.values(sc.seats)[0] || {}).h } : undefined; } });
