/* 木偶绑定：把"参数"翻译成各关节的旋转。角度约定：肢体"向前为正"，在这里统一转成 SVG 的顺时针角度。 */
const WU_STRIDE = 150, TG_STRIDE = 210;

const WU_DEF = { x: -240, y: 0, face: 1, s: 1.15, walk: 0, stag: 0, lean: 0, head: 0,
  thN: 0, knN: 0, thF: 0, knF: 0, shN: 0, elN: 0, shF: 0, elF: 0, stf: 0, swing: 0, dip: 0, flush: .5, foot: 0, tail: 0, tilt: 0, pant: 0, fing: 0 };
const TG_DEF = { x: 1600, y: 0, face: -1, s: 1.22, walk: 0, pitch: 0, head: 0, jaw: 0, t1: 0, t2: 0, t3: 0, wag: 1,
  fN: 0, fNk: 0, fF: 0, fFk: 0, hN: 0, hNk: 0, hF: 0, hFk: 0, eye: 1, tilt: 0 };

const mixHex = (a, b, u) => {
  const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], u)).toString(16).padStart(2, '0')).join('');
};

function rotator(pp) {
  return (id, deg) => pp.gs[id].setAttribute('transform', `rotate(${deg.toFixed(2)} ${pp.piv[id][0]} ${pp.piv[id][1]})`);
}

function rigWu(P, t, pp) {
  const rot = rotator(pp), fs = P.face >= 0 ? 1 : -1;
  const ph = TAU * fs * P.x / WU_STRIDE;
  const sn = Math.sin(ph), cs = Math.cos(ph);
  const sw = P.stag * Math.sin(TAU * .5 * t), sw2 = P.stag * Math.sin(TAU * .5 * t + 1.4);
  const A = 24 * P.walk, K = 42 * P.walk;
  const thN = P.thN + A * sn, thF = P.thF - A * sn;
  const knN = P.knN + K * Math.max(0, cs) + 6 * P.walk, knF = P.knF + K * Math.max(0, -cs) + 6 * P.walk;
  rot('legN', -thN); rot('shinN', knN); rot('footN', thN - knN + P.foot - 10 * P.walk * Math.max(0, cs));
  rot('legF', -thF); rot('shinF', knF); rot('footF', thF - knF + P.foot - 10 * P.walk * Math.max(0, -cs));
  const idle = 1.1 * Math.sin(TAU * .33 * t), pant = P.pant * Math.sin(TAU * 1.7 * t);
  rot('torso', P.lean + 7 * sw + 3 * P.walk * sn + idle + 3.2 * pant);
  { const hd = P.head + 5 * sw2 + 1.3 * Math.sin(TAU * .27 * t + 1) - 2 * pant, [hx, hy] = pp.piv.head;
    pp.gs.head.setAttribute('transform', `rotate(${hd.toFixed(2)} ${hx} ${hy}) translate(${hx} ${hy}) scale(1.2) translate(${-hx} ${-hy})`); }
  rot('tails', P.tail + 7 * Math.sin(TAU * 1.1 * t) + P.walk * 10 * Math.sin(2 * ph));
  const sa = P.swing * 0.9;
  rot('armN', -(P.shN + 6 * sw));
  rot('foreN', -P.elN);
  rot('staffA', P.stf); rot('staffB', P.stf);
  rot('armF', -(P.shF + sa * A * sn - 8 * sw2));
  rot('foreF', -P.elF);
  pp.fing.style.display = P.fing > .5 ? '' : 'none';
  pp.root.style.setProperty('--skin', mixHex('#ecc487', '#cf5f3d', clamp(P.flush)));
  const by = P.y + P.dip - P.walk * 3.5 * (.5 + .5 * Math.cos(2 * ph));
  pp.root.setAttribute('transform', `translate(${(P.x + 8 * sw).toFixed(1)} ${(GROUND + by).toFixed(1)}) rotate(${P.tilt}) scale(${(P.face * P.s).toFixed(3)} ${P.s})`);
}

function rigTg(P, t, pp) {
  const rot = rotator(pp), fs = P.face >= 0 ? 1 : -1;
  const ph = TAU * fs * P.x / TG_STRIDE;
  const sn = Math.sin(ph), cs = Math.cos(ph);
  const A = 26 * P.walk, K = 38 * P.walk;
  const fNa = P.fN + A * sn, fFa = P.fF - A * sn, hNa = P.hN - A * sn, hFa = P.hF + A * sn;
  const fNk = P.fNk + K * Math.max(0, cs), fFk = P.fFk + K * Math.max(0, -cs);
  const hNk = P.hNk + K * Math.max(0, -cs), hFk = P.hFk + K * Math.max(0, cs);
  rot('foreN', -fNa); rot('foreNl', fNk); rot('foreF', -fFa); rot('foreFl', fFk);
  rot('hindN', -hNa); rot('hindNl', hNk); rot('hindF', -hFa); rot('hindFl', hFk);
  rot('body', P.pitch + 2.5 * P.walk * Math.sin(2 * ph) + .9 * Math.sin(TAU * .4 * t));
  rot('head', P.head + 3 * P.walk * Math.sin(2 * ph + 1) + 1.6 * Math.sin(TAU * .31 * t + 2));
  rot('jaw', P.jaw);
  const w = P.wag, tt = t * 2.4;
  rot('tail1', P.t1 + w * 6 * Math.sin(tt));
  rot('tail2', P.t2 + w * 10 * Math.sin(tt - .8));
  rot('tail3', P.t3 + w * 14 * Math.sin(tt - 1.6));
  pp.gs.lid.style.opacity = clamp(1 - P.eye);
  const by = P.y - P.walk * 4 * (.5 + .5 * Math.cos(2 * ph));
  pp.root.setAttribute('transform', `translate(${P.x.toFixed(1)} ${(GROUND + by).toFixed(1)}) rotate(${P.tilt}) scale(${(P.face * P.s).toFixed(3)} ${P.s})`);
}
