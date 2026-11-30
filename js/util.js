/* 基础工具：SVG 创建、缓动、关键帧轨道 */
const NS = 'http://www.w3.org/2000/svg';
function S(tag, attrs, parent, html) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const GROUND = 650;   // 木偶站立的地面线（所有场景共用）

const EASE = {
  lin: t => t,
  io: t => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  in: t => t * t,
  in3: t => t * t * t,
  out: t => 1 - (1 - t) * (1 - t),
  out3: t => 1 - Math.pow(1 - t, 3),
  snap: t => 1 - Math.pow(1 - t, 4),
  back: t => { const c = 1.7, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  hold: t => (t < 1 ? 0 : 1),
};

/* 每个参数一条轨道；go(t0,t1,pose,ease)：到 t0 为止保持旧值，t0→t1 补间到新值 */
class Rig {
  constructor(defaults) {
    this.tracks = {};
    for (const k in defaults) this.tracks[k] = [{ t: 0, v: defaults[k], e: 'lin' }];
  }
  go(t0, t1, pose, ease = 'io') {
    for (const k in pose) {
      const tr = this.tracks[k];
      if (!tr) throw new Error('未知参数 ' + k);
      const last = tr[tr.length - 1];
      if (last.t > t0 + 1e-6) throw new Error(`参数 ${k} 时间倒退 ${last.t} > ${t0}`);
      if (last.t < t0 - 1e-6) tr.push({ t: t0, v: last.v, e: 'lin' });
      tr.push({ t: Math.max(t1, t0 + 0.001), v: pose[k], e: ease });
    }
  }
  at(t) {
    const out = {};
    for (const k in this.tracks) {
      const tr = this.tracks[k];
      if (t <= tr[0].t) { out[k] = tr[0].v; continue; }
      let v = tr[tr.length - 1].v;
      for (let i = 1; i < tr.length; i++) {
        if (t <= tr[i].t) {
          const a = tr[i - 1], b = tr[i];
          v = lerp(a.v, b.v, EASE[b.e]((t - a.t) / (b.t - a.t)));
          break;
        }
      }
      out[k] = v;
    }
    return out;
  }
}

/* 伪随机（可复现，让粒子是时间的纯函数） */
function rnd(seed) { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

/* 0→1→0 的平滑包络：a→b 升起，b→c 保持，c→d 落下 */
const bump = (t, a, b, c, d) => t < a || t > d ? 0 : t < b ? EASE.io((t - a) / (b - a)) : t > c ? 1 - EASE.io((t - c) / (d - c)) : 1;

/* 剧目注册表：js/plays/*.js 往里登记 { title, sub, build() → 剧本对象 } */
const PLAYS = {};
/* 理想剧本（tests/理想剧本/*.js 往里 push）：覆盖率验证用的五段戏，也注册成剧目 */
var IDEAL = [];
