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

function buildHall(L) {
  const G = GROUND;
  /* 守旧（后幕）：淡金底，回纹边，中间一个大团花，都是镂空 */
  L.far.insertAdjacentHTML('beforeend', `
    <path class="bkdrop" d="M300,96 L980,96 L980,${G - 40} L300,${G - 40} Z M326,124 L954,124 L954,${G - 66} L326,${G - 66} Z"/>
    <path class="ln1" style="stroke:#7a4a1c;stroke-opacity:.5;stroke-width:1.6" d="${huiwen(330, 950, 104, 12)}${huiwen(330, 950, G - 60, 12)}"/>
    <path class="bkdrop2" d="M326,124 L954,124 L954,${G - 66} L326,${G - 66} Z ${tuanhua(640, 300, 120, 10)}"/>
    <path class="ln1" style="stroke:#7a4a1c;stroke-opacity:.45;stroke-width:1.4" d="${circ(640, 300, 96)}${circ(640, 300, 140)}
      M640,160 L640,180 M640,420 L640,440 M500,300 L520,300 M760,300 L780,300"/>`);

  /* 一桌：桌面 + 桌围（红底金团花，下缘流苏） */
  const tx = HALL.table, th = 150, tw = 104;
  let fringe = '';
  for (let x = tx - tw + 6; x <= tx + tw - 6; x += 10) fringe += `M${x},${G - 18} L${x},${G - 4} `;
  L.mid.insertAdjacentHTML('beforeend', `
    <path class="wood2" d="M${tx - tw - 14},${G - th - 12} L${tx + tw + 14},${G - th - 12} L${tx + tw + 8},${G - th} L${tx - tw - 8},${G - th} Z"/>
    <path class="drape" d="M${tx - tw},${G - th} L${tx + tw},${G - th} L${tx + tw},${G - 18} L${tx - tw},${G - 18} Z ${tuanhua(tx, G - 84, 36, 8)}"/>
    <path class="gold" d="M${tx - tw},${G - th} L${tx + tw},${G - th} L${tx + tw},${G - th + 16} L${tx - tw},${G - th + 16} Z"/>
    <path class="ln1" style="stroke:#e9b232;stroke-width:2" d="${fringe}"/>
    <path class="ln1" style="stroke:#e9b232;stroke-opacity:.8;stroke-width:1.6" d="${circ(tx, G - 84, 46)}"/>`);
  /* 二椅：椅背 + 椅帔（披在椅子上的绣片） */
  for (const cx of Object.values(HALL.chairs)) {
    const sy = G - HALL.seatH;
    L.mid.insertAdjacentHTML('beforeend', `
      <path class="wood2" d="M${cx - 34},${sy - 118} L${cx + 34},${sy - 118} L${cx + 30},${sy - 108} L${cx - 30},${sy - 108} Z
        M${cx - 30},${sy - 108} L${cx - 24},${sy - 108} L${cx - 24},${G} L${cx - 30},${G} Z M${cx + 24},${sy - 108} L${cx + 30},${sy - 108} L${cx + 30},${G} L${cx + 24},${G} Z"/>
      <path class="drape" style="fill-opacity:.8" d="M${cx - 26},${sy - 104} L${cx + 26},${sy - 104} L${cx + 26},${sy} L${cx + 36},${sy} L${cx + 36},${sy + 52} L${cx - 36},${sy + 52} L${cx - 36},${sy} L${cx - 26},${sy} Z
        ${circ(cx, sy - 58, 13)}"/>
      <path class="gold" d="M${cx - 36},${sy - 6} L${cx + 36},${sy - 6} L${cx + 36},${sy + 6} L${cx - 36},${sy + 6} Z"/>`);
  }

  /* 台毯 */
  L.ground.insertAdjacentHTML('beforeend', `
    <path class="carpet" d="M0,${G - 6} L1280,${G - 6} L1280,720 L0,720 Z"/>
    <path class="ln1" style="stroke:#e9b232;stroke-opacity:.55;stroke-width:1.6" d="M0,${G + 4} L1280,${G + 4} ${huiwen(6, 1276, G + 12, 14)} M0,${G + 34} L1280,${G + 34}"/>`);

  /* 台帐（上方垂幔）与两侧边幕：放在前景层 */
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

/* ====================================================================
   校园一角（现代戏用）：远处教学楼与钟楼（窗户镂空）、大树、长椅、路灯、绣球花坛
==================================================================== */
function buildCampus(L) {
  const G = GROUND;
  let win = '';
  for (const y of [392, 452, 512]) for (let x = 272; x <= 1010; x += 54) if (Math.abs(x + 12 - 640) > 70) win += `M${x},${y} L${x + 24},${y} L${x + 24},${y + 32} L${x},${y + 32} Z `;
  L.far.insertAdjacentHTML('beforeend', `
        ${cloudSVG(300, 150, .9, 'cc1')}${cloudSVG(980, 110, .7, 'cc2')}
    <path class="bldg" d="M240,360 L560,360 L560,330 L590,330 L590,250 L610,226 L670,226 L690,250 L690,330 L720,330 L720,360 L1040,360 L1040,${G - 20} L240,${G - 20} Z ${win} ${circ(640, 280, 22)}"/>
    <path class="ln1" style="stroke:#2f5559;stroke-opacity:.5;stroke-width:1.4" d="M240,372 L1040,372 M640,262 L640,280 L652,288 M590,330 L690,330"/>
    <path class="tree2" d="${cluster(210, 420, 90, 60, 7)} ${cluster(1100, 400, 110, 70, 8)}"/>`);
  /* 大树（左，靠台口外侧一些，免得和站在"左"位的人叠在一起） */
  L.tree.setAttribute('transform', 'translate(-80 0)');
  L.tree.insertAdjacentHTML('beforeend', `
    <path class="bark" d="M110,${G} C130,560 140,470 128,380 C120,320 132,270 150,230 L176,236 C166,280 160,330 168,390 C178,470 176,560 196,${G} Z ${circ(150, 520, 4)}${circ(148, 430, 4)}"/>
    <g id="campusCrown" style="transform-origin:150px 300px">
      <path class="leafy" d="${cluster(70, 260, 110, 80, 8)}"/><path class="leafy" d="${cluster(230, 240, 120, 90, 9)}"/><path class="leafy" d="${cluster(150, 170, 120, 90, 9)}"/>
      <path class="ln1" style="stroke:#245a33;stroke-opacity:.55" d="M40,240 q14,-10 28,0 M110,210 q14,-10 28,0 M190,200 q14,-10 28,0 M250,230 q14,-10 28,0 M130,140 q14,-10 28,0 M190,130 q14,-10 28,0"/>
    </g>`);
  /* 长椅、路灯、花坛 */
  const sy = G - SCENE_SEATS.campus.h;
  let hyd = '';
  for (let i = 0; i < 9; i++) hyd += circ(890 + i * 20 + (i % 2) * 6, G - 70 - (i % 3) * 10, 13 + (i % 2) * 3);
  L.mid.insertAdjacentHTML('beforeend', `
    <path class="iron" d="M500,${G} C504,${sy + 30} 506,${sy + 8} 512,${sy} L520,${sy} C516,${sy + 10} 514,${sy + 32} 512,${G} Z M780,${G} C776,${sy + 30} 774,${sy + 8} 768,${sy} L760,${sy} C764,${sy + 10} 766,${sy + 32} 768,${G} Z
      M512,${sy} L506,${sy - 64} L514,${sy - 64} L520,${sy} Z M768,${sy} L774,${sy - 64} L766,${sy - 64} L760,${sy} Z"/>
    <path class="bench" d="M490,${sy - 10} L790,${sy - 10} L790,${sy} L490,${sy} Z M494,${sy - 60} L786,${sy - 60} L786,${sy - 48} L494,${sy - 48} Z M494,${sy - 40} L786,${sy - 40} L786,${sy - 28} L494,${sy - 28} Z"/>
    <path class="iron" d="M1120,${G} L1120,300 L1128,300 L1128,${G} Z M1104,${G} L1144,${G} L1140,${G - 14} L1108,${G - 14} Z M1100,300 L1148,300 L1138,282 L1110,282 Z"/>
    <path class="lampg" d="M1108,300 L1140,300 L1134,330 L1114,330 Z"/>
    <path class="hedge" d="M870,${G} C868,${G - 50} 880,${G - 70} 900,${G - 72} L1040,${G - 72} C1058,${G - 70} 1066,${G - 50} 1064,${G} Z"/>
    <path class="hyd" d="${hyd}"/>`);
  /* 地面：石板路 + 前景草 */
  let tiles = '';
  for (let x = 0; x < 1280; x += 64) tiles += `M${x},${G + 2} L${x - 20},720 `;
  L.ground.insertAdjacentHTML('beforeend', `
    <path class="path" d="M0,${G - 6} L1280,${G - 6} L1280,720 L0,720 Z"/>
    <path class="ln1" style="stroke:#7a5a3a;stroke-opacity:.35;stroke-width:1.4" d="M0,${G + 2} L1280,${G + 2} M0,${G + 30} L1280,${G + 30} ${tiles}"/>`);
  let g = '', k = 0;
  for (let x = -20; x < 1300; x += 16) {
    if (x > 300 && x < 1000 && rnd(k + 99) > .25) { k += 2; continue; }
    const h = 16 + rnd(k++) * 26, lean = (rnd(k++) - .5) * 20;
    g += `M${x},722 Q${x + lean * .3},${722 - h * .6} ${x + lean},${722 - h} Q${x + 9 + lean * .3},${722 - h * .5} ${x + 14},722 Z `;
  }
  L.fg.insertAdjacentHTML('beforeend', `<path class="grass2" d="${g}"/>`);
}
function animateCampus(t) {
  document.getElementById('campusCrown').setAttribute('transform', `rotate(${(.8 * Math.sin(t * .8)).toFixed(2)} 150 300)`);
  [['cc1', 300, 150, 7, .9], ['cc2', 980, 110, 5, .7]].forEach(([id, x, y, v, sc]) => {
    let nx = x - v * t; nx = ((nx + 260) % 1800 + 1800) % 1800 - 260;
    document.getElementById(id).setAttribute('transform', `translate(${nx.toFixed(1)} ${y}) scale(${sc})`);
  });
}

// 各场景的座位（程式"坐"用）：位置 x 与座面高度
const SCENE_SEATS = {
  hall: { at: HALL.chairs, h: HALL.seatH },
  campus: { at: { 左椅: 548, 右椅: 732 }, h: 74 },
};

const SCENES = {
  jyg: { build: buildJingyang, animate: animateJingyang },
  hall: { build: buildHall, animate() {} },
  campus: { build: buildCampus, animate: animateCampus },
};
