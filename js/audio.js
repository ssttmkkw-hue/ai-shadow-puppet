/* 锣鼓与音效：全部用 WebAudio 现场合成，没有任何音频文件。
   cue 表在 story.js 里，按播放头跨过时间点触发。 */
const AUDIO = (() => {
  let ctx = null, master = null, noise = null, muted = false;

  function init() {
    if (ctx) { ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) { return; }
    master = ctx.createGain(); master.gain.value = muted ? 0 : .85;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
    master.connect(comp); comp.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  const now = () => ctx.currentTime;
  function env(g, t, a, d, peak) {
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, .0002), t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + a + d);
  }
  function nz(t, dur) { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.start(t, Math.random()); s.stop(t + dur); return s; }
  function osc(type, f, t, dur) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur); return o; }

  const S_ = {
    gong(v = 1, t = now()) {                                   // 大锣：不谐和泛音 + 起音下滑
      const base = 300 + Math.random() * 20, R = [1, 1.52, 2.1, 2.66, 3.3, 4.1], A = [1, .7, .5, .35, .25, .15], D = [3.4, 2.4, 1.7, 1.2, .8, .6];
      R.forEach((r, i) => {
        const o = osc('sine', base * r * 1.04, t, D[i] + .3), g = ctx.createGain();
        o.frequency.exponentialRampToValueAtTime(base * r, t + .5);
        env(g, t, .004, D[i], .22 * v * A[i]); o.connect(g); g.connect(master);
      });
      const n = nz(t, .12), g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = .8;
      env(g, t, .002, .09, .16 * v); n.connect(f); f.connect(g); g.connect(master);
    },
    drum(v = 1, t = now(), lo = 170) {                         // 鼓
      const o = osc('sine', lo * 1.9, t, .4), g = ctx.createGain();
      o.frequency.exponentialRampToValueAtTime(lo * .55, t + .14); env(g, t, .003, .3, .6 * v); o.connect(g); g.connect(master);
      const n = nz(t, .05), g2 = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 1.2;
      env(g2, t, .001, .035, .3 * v); n.connect(f); f.connect(g2); g2.connect(master);
    },
    drumS(v = 1, t = now()) { S_.drum(.45 * v, t, 210); },
    clap(v = 1, t = now()) {                                   // 板：硬木头的"啪"
      const n = nz(t, .1), g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 2.4;
      env(g, t, .001, .06, .55 * v); n.connect(f); f.connect(g); g.connect(master);
      const o = osc('triangle', 1250, t, .08), g2 = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(700, t + .05);
      env(g2, t, .001, .05, .25 * v); o.connect(g2); g2.connect(master);
    },
    thud(v = 1, t = now()) {                                   // 闷击
      const o = osc('sine', 120, t, .35), g = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(42, t + .18);
      env(g, t, .002, .26, .9 * v); o.connect(g); g.connect(master);
      const n = nz(t, .08), g2 = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600;
      env(g2, t, .001, .06, .5 * v); n.connect(f); f.connect(g2); g2.connect(master);
    },
    whoosh(v = 1, t = now()) {
      const n = nz(t, .6), g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
      f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(2200, t + .32);
      env(g, t, .12, .3, .3 * v); n.connect(f); f.connect(g); g.connect(master);
    },
    crack(v = 1, t = now()) {                                  // 哨棒折断
      [0, .045].forEach((dt, i) => {
        const n = nz(t + dt, .1), g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1400 - i * 400;
        env(g, t + dt, .001, .07, .9 * v); n.connect(f); f.connect(g); g.connect(master);
      });
      const o = osc('square', 190, t, .12), g = ctx.createGain(); o.frequency.exponentialRampToValueAtTime(80, t + .1);
      env(g, t, .001, .09, .25 * v); o.connect(g); g.connect(master);
    },
    roar(v = 1, t = now()) {                                   // 虎啸（低吼 + 颤动）
      const dur = 1.5;
      const o = osc('sawtooth', 96, t, dur + .2), o2 = osc('sawtooth', 143, t, dur + .2);
      o.frequency.linearRampToValueAtTime(58, t + dur); o2.frequency.linearRampToValueAtTime(88, t + dur);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3; lp.frequency.setValueAtTime(380, t); lp.frequency.linearRampToValueAtTime(1100, t + .35); lp.frequency.linearRampToValueAtTime(320, t + dur);
      const am = ctx.createGain(); am.gain.value = .6;
      const lfo = osc('sine', 26, t, dur + .2), lg = ctx.createGain(); lg.gain.value = .4; lfo.connect(lg); lg.connect(am.gain);
      const g = ctx.createGain(); env(g, t, .12, dur, .5 * v);
      o.connect(lp); o2.connect(lp); lp.connect(am); am.connect(g); g.connect(master);
      const n = nz(t, dur), gn = ctx.createGain(), fn = ctx.createBiquadFilter(); fn.type = 'bandpass'; fn.frequency.value = 700; fn.Q.value = .8;
      env(gn, t, .15, dur - .2, .22 * v); n.connect(fn); fn.connect(gn); gn.connect(master);
    },
    wind(dur = 3, t = now()) {
      const n = nz(t, dur + .5), g = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .9;
      f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(900, t + dur * .5); f.frequency.linearRampToValueAtTime(420, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.34, t + dur * .45); g.gain.linearRampToValueAtTime(.0001, t + dur);
      n.connect(f); f.connect(g); g.connect(master);
    },
    roll(dur = 1.4, t = now()) {                               // 鼓点渐密：急急风
      let at = 0, gap = .2, i = 0;
      while (at < dur) { S_.drum(.35 + .55 * at / dur, t + at, 200 - 30 * (i % 2)); at += gap; gap = Math.max(.045, gap * .86); i++; }
    },
  };

  return {
    init,
    mute(m) { muted = m; if (master) master.gain.value = m ? 0 : .85; },
    reset() {},
    // 离线渲染整出戏的音轨（导出视频用）：临时换成 OfflineAudioContext，按 cue 时间排好所有声音，一次渲染出来
    async renderOffline(ST, sr = 44100) {
      const save = [ctx, master, noise];
      try {
        ctx = new OfflineAudioContext(2, Math.ceil((ST.dur + 2) * sr), sr);
        master = ctx.createGain(); master.gain.value = .85;
        const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
        master.connect(comp); comp.connect(ctx.destination);
        noise = ctx.createBuffer(1, sr * 2, sr);
        const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd(i * .37) * 2 - 1;
        for (const c of ST.cues) if (S_[c[1]]) { try { S_[c[1]](c[2] == null ? 1 : c[2], Math.max(0, c[0])); } catch (e) { /* ignore */ } }
        return await ctx.startRendering();
      } finally { [ctx, master, noise] = save; }
    },
    cues(ST, t0, t1) {
      if (!ctx || t1 <= t0) return;
      for (const c of ST.cues) if (c[0] > t0 && c[0] <= t1 && S_[c[1]]) {
        try { S_[c[1]](c[2] == null ? 1 : c[2], now()); } catch (e) { /* ignore */ }
      }
    },
  };
})();
