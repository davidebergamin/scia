/* Scia: suoni e musica, tutto sintetizzato al volo con WebAudio (nessun file audio). */
const Snd = {
  on: true, ctx: null,
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC(); this.out = c.createGain(); this.out.gain.value = this.on ? .8 : 0;
    const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -16; cmp.ratio.value = 5; this.out.connect(cmp).connect(c.destination);
    this.mus = c.createGain(); this.mus.gain.value = .5; this.mf = c.createBiquadFilter(); this.mf.type = 'lowpass'; this.mf.frequency.value = 18000; this.mus.connect(this.mf).connect(this.out);
    this.fx = c.createGain(); this.fx.gain.value = .7; this.fx.connect(this.out);
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.nb = n;
    /* vento + ronzio della tavola */
    const w = c.createBufferSource(); w.buffer = n; w.loop = true; this.wf = c.createBiquadFilter(); this.wf.type = 'bandpass'; this.wf.frequency.value = 400; this.wf.Q.value = .7; this.wg = c.createGain(); this.wg.gain.value = 0; w.connect(this.wf).connect(this.wg).connect(this.fx); w.start();
    this.ho = c.createOscillator(); this.ho.type = 'sawtooth'; this.ho.frequency.value = 60; this.hf = c.createBiquadFilter(); this.hf.type = 'lowpass'; this.hf.frequency.value = 300; this.hg = c.createGain(); this.hg.gain.value = 0; this.ho.connect(this.hf).connect(this.hg).connect(this.fx); this.ho.start();
    this.gg = c.createGain(); this.gg.gain.value = 0; const gf = c.createBiquadFilter(); gf.type = 'bandpass'; gf.frequency.value = 3400; gf.Q.value = 6; const gs = c.createBufferSource(); gs.buffer = n; gs.loop = true; gs.connect(gf).connect(this.gg).connect(this.fx); gs.start();
  },
  toggle() { this.on = !this.on; if (this.ctx) this.out.gain.setTargetAtTime(this.on ? .8 : 0, this.ctx.currentTime, .05); return this.on; },
  engine(v, boost, grind) { if (!this.ctx) return; const t = this.ctx.currentTime, k = v / 60; this.wg.gain.setTargetAtTime(Math.min(.34, k * k * .16 + boost * .12), t, .08); this.wf.frequency.setTargetAtTime(250 + k * 900 + boost * 900, t, .1); this.ho.frequency.setTargetAtTime(48 + k * 62 + boost * 40, t, .08); this.hf.frequency.setTargetAtTime(180 + k * 420 + boost * 700, t, .1); this.hg.gain.setTargetAtTime(v > 1 ? .085 : 0, t, .1); this.gg.gain.setTargetAtTime(grind ? .5 : 0, t, .04); },
  tone(type, f0, f1, dur, vol, when = 0, dest) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(dest || this.fx); o.start(t); o.stop(t + dur + .02); },
  noise(f0, f1, dur, vol, when = 0, type = 'bandpass', dest) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + when, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(dest || this.fx); s.start(t, Math.random() * .5, dur + .05); },
  play(n) {
    const T = this.tone.bind(this), N = this.noise.bind(this);
    ({
      boost() { N(400, 5000, .5, .6); T('sawtooth', 110, 520, .4, .18); }, pad() { T('square', 330, 990, .22, .14); N(900, 5000, .35, .35); }, jump() { T('sine', 260, 640, .2, .3); N(1200, 3000, .16, .2); }, land() { T('sine', 150, 50, .16, .45); N(700, 200, .14, .3); },
      trick() { T('triangle', 620, 1240, .13, .25); }, good() { [0, 4, 7, 12].forEach((s, i) => T('square', 523 * 2 ** (s / 12), 523 * 2 ** (s / 12), .13, .1, i * .05)); }, orb() { T('sine', 1100, 1650, .1, .14); }, box() { [0, 3, 7, 10, 12].forEach((s, i) => T('triangle', 440 * 2 ** (s / 12), 440 * 2 ** (s / 12), .1, .16, i * .04)); },
      hit() { T('sawtooth', 300, 40, .5, .35); N(3000, 200, .5, .6); }, bump() { T('sine', 120, 50, .13, .45); }, glass() { for (let i = 0; i < 7; i++) T('triangle', 1800 + Math.random() * 3600, 1200, .12 + Math.random() * .3, .1, Math.random() * .14); N(6000, 2500, .4, .5); }, shot() { T('square', 1200, 180, .25, .16); }, mine() { T('sine', 500, 200, .2, .25); }, shield() { T('sine', 330, 880, .4, .2); T('sine', 495, 1320, .4, .12); }, zap() { for (let i = 0; i < 6; i++) T('sawtooth', 200 + Math.random() * 1800, 90, .09, .16, i * .05); },
      fall() { T('sine', 700, 80, .9, .3); }, count() { T('square', 440, 440, .16, .16); }, go() { T('square', 880, 880, .5, .18); T('square', 1108, 1108, .5, .12); }, lap() { [0, 7, 12].forEach((s, i) => T('square', 660 * 2 ** (s / 12), 660 * 2 ** (s / 12), .16, .12, i * .08)); }, win() { [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => T('square', 523 * 2 ** (s / 12), 523 * 2 ** (s / 12), .22, .13, i * .11)); }, tap() { T('triangle', 700, 900, .06, .15); }, scia() { N(1500, 7000, .5, .22); }
    })[n]?.();
  },
  /* breakbeat a 16 passi, basso, accordi e un lead che cambia ogni 8 battute */
  music(m) {
    this.stop(); if (!this.ctx) return; const c = this.ctx, st = 60 / m.bpm / 4; let next = c.currentTime + .1, n = 0; const f = s => 440 * 2 ** ((s - 69) / 12);
    const K = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], S = [0, 0, 0, 0, 1, 0, 0, .3, 0, .3, 0, 0, 1, 0, 0, .3], Bs = [0, -1, -1, 0, -1, -1, 12, -1, 0, -1, 0, -1, 7, -1, 10, -1], sc = m.minor ? [0, 3, 5, 7, 10, 12, 15] : [0, 2, 4, 7, 9, 12, 14], r = rng(m.root * 31 + 7), leads = [0, 1].map(() => Array.from({ length: 32 }, (_, i) => r() < (i % 2 ? .3 : .62) ? sc[r() * 7 | 0] : null));
    const tick = () => {
      if (c.state !== 'running') { next = Math.max(next, c.currentTime + .05); return; } if (next < c.currentTime - .2) next = c.currentTime + .05;
      while (next < c.currentTime + .22) {
        const w = Math.max(0, next - c.currentTime), i = n % 16, bar = (n / 16 | 0), ch = m.prog[bar % 4], root = m.root + ch, lay = bar % 16;
        if (K[i]) this.tone('sine', 160, 42, .2, .9, w, this.mus); if (S[i]) { this.noise(2200, 1300, .14, .55 * S[i], w, 'bandpass', this.mus); this.tone('triangle', 240, 130, .09, .4 * S[i], w, this.mus); }
        this.noise(9000, 9000, i % 4 === 2 ? .09 : .03, i % 2 ? .08 : .16, w, 'highpass', this.mus);
        if (Bs[i] >= 0) this.tone('sawtooth', f(root - 12 + Bs[i]), f(root - 12 + Bs[i]), st * 1.7, .3, w, this.mus), this.tone('sine', f(root - 12 + Bs[i]), f(root - 12 + Bs[i]), st * 1.8, .4, w, this.mus);
        if (i === 0 || i === 6 || i === 11) for (const q of m.minor ? [12, 15, 19, 22] : [12, 16, 19, 23]) this.tone('sawtooth', f(root + q), f(root + q), st * 2.6, .055, w, this.mus);
        if (lay >= 4) { const l = leads[lay >= 12 ? 1 : 0][n % 32]; if (l != null) { this.tone('square', f(m.root + 24 + l), f(m.root + 24 + l), st * 1.6, .075, w, this.mus); this.tone('square', f(m.root + 24 + l), f(m.root + 24 + l), st * 1.4, .03, w + st * 3, this.mus); } }
        next += st; n++;
      }
    }; this.timer = setInterval(tick, 60); tick();
  },
  stop() { clearInterval(this.timer); this.timer = 0; }
};
