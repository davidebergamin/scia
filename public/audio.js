/* Scia: suoni e musica, tutto sintetizzato al volo con WebAudio (nessun file audio).
   La batteria è calcolata una volta sola in buffer e riusata; le voci melodiche hanno un tetto. */
const Snd = {
  on: true, ctx: null, vm: .8, vf: .8, voices: 0, lvl: 0, B: {},
  init() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC({ latencyHint: 'interactive' }); } catch { return; }
    this.build();
  },
  build() {
    const c = this.ctx, G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, F = (type, f, q, to) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };
    const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -14; cmp.ratio.value = 6; cmp.attack.value = .004; cmp.release.value = .16; cmp.connect(c.destination);
    this.out = G(this.on ? .85 : 0, cmp);
    /* musica: filtro generale (il turbo lo apre), poi batteria diretta e resto "pompato" dalla cassa */
    this.mus = G(this.vm * .62, this.out); this.mf = F('lowpass', 9000, .5, this.mus); this.drm = G(.9, this.mf); this.duck = G(1, this.mf);
    this.bus = G(.9, this.duck); this.padF = F('lowpass', 1500, .8, this.duck);
    /* eco a tempo, con ritorno filtrato */
    this.dly = c.createDelay(1); this.dly.delayTime.value = .27; const fb = G(.36), df = F('bandpass', 1900, .5); this.dly.connect(df); df.connect(fb); fb.connect(this.dly); this.snd = G(.55, this.dly); df.connect(G(.7, this.duck));
    this.fx = G(this.vf * .85, this.out);
    this.kit(c.sampleRate);
    const loop = (buf, to) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(to); s.start(); return s; };
    /* vento: un letto largo e un sibilo che entra solo quando si va forte */
    this.wg = G(0, this.fx); this.wf = F('bandpass', 400, .6, this.wg); loop(this.B.noise, this.wf);
    this.sg = G(0, this.fx); this.sf = F('bandpass', 2600, 5, this.sg); loop(this.B.noise, this.sf);
    /* tavola: due oscillatori appena scordati e un'ottava sopra */
    this.hg = G(0, this.fx); this.hf = F('lowpass', 300, 3, this.hg); this.ho = [['sawtooth', 1], ['sawtooth', 1.008], ['triangle', 3.01]].map(([t, k], i) => { const o = c.createOscillator(); o.type = t; o.frequency.value = 55 * k; const g = G(i === 2 ? .35 : .5, this.hf); o.connect(g); o.start(); return [o, k]; });
    this.gg = G(0, this.fx); this.gf = F('bandpass', 3200, 7, this.gg); loop(this.B.noise, this.gf); const gl = F('bandpass', 900, 9, this.gg); loop(this.B.noise, gl);
  },
  kit(sr) {
    const mk = (n, d, f) => { const b = this.ctx.createBuffer(1, Math.ceil(d * sr), sr), a = b.getChannelData(0); let hp = 0, pv = 0; const st = { hp(x, k) { const y = k * (hp + x - pv); pv = x; hp = y; return y; }, ph: 0 }; for (let i = 0; i < a.length; i++) a[i] = f(i / sr, st); const e = Math.min(400, a.length); for (let i = 0; i < e; i++) a[a.length - 1 - i] *= i / e; this.B[n] = b; };
    const R = () => Math.random() * 2 - 1, E = Math.exp, TAU = Math.PI * 2, sw = (t, a, b, k) => TAU * (b * t + (a - b) / k * (1 - E(-k * t)));
    mk('noise', 1.5, () => R() * .7);
    mk('kick', .34, t => Math.tanh(1.7 * Math.sin(sw(t, 210, 47, 34)) * E(-t * 9)) * .95 + R() * E(-t * 420) * .35);
    mk('kickH', .42, t => Math.tanh(3.2 * Math.sin(sw(t, 250, 43, 30)) * E(-t * 7)) * .85 + R() * E(-t * 300) * .3);
    mk('snare', .26, (t, s) => (Math.sin(sw(t, 330, 185, 40)) * E(-t * 26) * .6 + s.hp(R(), .82) * E(-t * 17) * .75) * .85);
    mk('gated', .34, (t, s) => { const n = s.hp(R(), .9), g = t < .2 ? .75 : .75 * E(-(t - .2) * 60); return Math.tanh(Math.sin(sw(t, 260, 150, 30)) * E(-t * 16) * .9 + n * g * E(-t * 3)) * .75; });
    mk('ghost', .1, (t, s) => s.hp(R(), .75) * E(-t * 55) * .5);
    mk('clap', .26, (t, s) => { let e = 0; for (const o of [0, .011, .023]) if (t >= o) e = Math.max(e, E(-(t - o) * 130)); return s.hp(R(), .86) * Math.max(e, t > .023 ? E(-(t - .023) * 19) * .7 : 0) * .75; });
    mk('hat', .05, (t, s) => s.hp(R(), .3) * E(-t * 95) * .9); mk('open', .26, (t, s) => s.hp(R(), .3) * E(-t * 15) * .7); mk('ride', .4, (t, s) => (s.hp(R(), .25) * .35 + (Math.sin(TAU * 5230 * t) + Math.sin(TAU * 7110 * t)) * .1) * E(-t * 9));
    mk('crash', 1.5, (t, s) => s.hp(R(), .35) * E(-t * 3.2) * .7); mk('tom', .34, t => Math.sin(sw(t, 190, 92, 14)) * E(-t * 9.5) * .9); mk('wood', .07, t => Math.sin(TAU * 880 * t) * E(-t * 70) * .7); mk('shk', .08, (t, s) => s.hp(R(), .35) * Math.min(1, t * 60) * E(-t * 45) * .6);
    mk('whoosh', .5, (t, s) => { const e = Math.sin(Math.PI * Math.min(1, t / .5)) ** 2; s.ph += ((R()) - s.ph) * (.06 + .3 * e); return s.ph * e * 1.5; });
  },
  toggle() { this.on = !this.on; if (this.ctx) this.out.gain.setTargetAtTime(this.on ? .85 : 0, this.ctx.currentTime, .05); return this.on; },
  /* volumi 0..1 */
  volume(m, f) { this.vm = m; this.vf = f; if (this.ctx) { const t = this.ctx.currentTime; this.mus.gain.setTargetAtTime(m * .62, t, .05); this.fx.gain.setTargetAtTime(f * .85, t, .05); } },
  engine(v, boost, grind) {
    if (!this.ctx) return; const t = this.ctx.currentTime, k = Math.min(1.7, v / 60), P = (p, x, c) => p.setTargetAtTime(x, t, c), q = `${Math.round(v * 2)}${boost}${grind}`; if (q === this._eq) return; this._eq = q;
    P(this.wg.gain, Math.min(.4, k * k * .15 + boost * .1), .08); P(this.wf.frequency, 240 + k * 1000 + boost * 700, .1); P(this.sg.gain, Math.max(0, k - .8) * .22 + boost * .07, .12); P(this.sf.frequency, 1700 + k * 1500 + boost * 1100, .15);
    const f = 44 + k * 58 + boost * 26; for (const [o, m] of this.ho) P(o.frequency, f * m, .07); P(this.hf.frequency, 160 + k * 520 + boost * 900, .1); P(this.hg.gain, v > 1 ? .075 + boost * .03 : 0, .1); P(this.gg.gain, grind ? .42 : 0, .03); P(this.gf.frequency, 2500 + k * 1500, .1);
    if (this.timer && !this.soft) P(this.mf.frequency, boost ? 19000 : 5200 + k * 4200, boost ? .05 : .4);
  },
  tone(type, f0, f1, dur, vol, when = 0, dest) { if (!this.ctx || this.voices > 40) return; if (!dest) vol = Math.min(.55, vol * 2.4); const c = this.ctx, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(dest || this.fx); this.voices++; o.onended = () => { this.voices--; g.disconnect(); }; o.start(t); o.stop(t + dur + .02); },
  noise(f0, f1, dur, vol, when = 0, type = 'bandpass', dest) { if (!this.ctx || this.voices > 40) return; if (!dest) vol *= 1.5; const c = this.ctx, t = c.currentTime + when, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.B.noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(dest || this.fx); this.voices++; s.onended = () => { this.voices--; g.disconnect(); }; s.start(t, Math.random()); s.stop(t + dur + .03); },
  hit(n, vol, t, dest, rate = 1, pan = 0) { const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.B[n]; s.playbackRate.value = rate; g.gain.value = vol; let e = s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; e = e.connect(p); } e.connect(dest); s.onended = () => g.disconnect(); s.start(t); },
  last: {},
  play(n, a = 0) {
    const fn = this.SFX[n]; if (!fn || !this.ctx || this.ctx.state === 'suspended') return; const t = this.ctx.currentTime; if (t - (this.last[n] || -1) < .04) return; this.last[n] = t;
    fn.call(this, this.tone.bind(this), this.noise.bind(this), (b, v, r, w = 0, p = 0) => this.hit(b, v, t + w, this.fx, r, p), a);
  },
  SFX: (() => {
    const s = (b, n) => b * 2 ** (n / 12), run = (T, ty, b, ns, d, v, gap) => ns.forEach((x, i) => { T(ty, s(b, x), s(b, x), d, v, i * gap); T('sine', s(b, x + 12), s(b, x + 12), d * .7, v * .4, i * gap); });
    return {
      boost(T, N, H) { H('kickH', .7, .8); N(300, 7000, .6, .55); T('sawtooth', 90, 620, .45, .16); T('sawtooth', 91.5, 930, .5, .1); }, pad(T, N) { run(T, 'square', 392, [0, 7, 12], .12, .09, .04); N(900, 6500, .35, .32); },
      jump(T, N) { T('sine', 230, 720, .2, .3); N(900, 3600, .18, .22); }, land(T, N, H) { H('kick', .7, .75); N(900, 200, .16, .3); }, bigair(T, N) { T('sine', 300, 1500, .6, .16); N(500, 5000, .7, .28); run(T, 'triangle', 784, [0, 4, 7, 11], .2, .09, .07); },
      trick(T, N, H) { H('whoosh', .55, 1.8); T('triangle', 620, 1240, .12, .2); }, good(T) { run(T, 'square', 523, [0, 4, 7, 12], .14, .08, .05); }, orb(T, N, H, a) { const f = s(1046, [0, 2, 4, 7, 9, 12][(a || Snd.oc++) % 6]); T('sine', f, f, .14, .15); T('sine', f * 2, f * 2, .09, .05); },
      box(T, N) { run(T, 'triangle', 440, [0, 3, 7, 10, 12, 15], .1, .14, .035); N(2000, 8000, .3, .12); }, roll(T) { T('square', 900 + Math.random() * 500, 900, .035, .05); }, item(T) { run(T, 'square', 660, [0, 5, 12], .12, .09, .05); },
      hit(T, N, H) { H('kickH', .9, .7); T('sawtooth', 320, 40, .5, .3); N(3200, 180, .5, .5); }, bump(T, N, H) { H('tom', .8, .8); N(600, 200, .1, .25); },
      glass(T, N) { for (let i = 0; i < 7; i++) { const f = 1800 + Math.random() * 3800; T('triangle', f, f * .8, .12 + Math.random() * .3, .09, Math.random() * .16); } N(7000, 2500, .45, .5, 0, 'highpass'); },
      shot(T, N) { T('square', 1400, 170, .24, .15); N(4000, 700, .2, .25); }, mine(T) { T('sine', 500, 190, .2, .25); T('square', 1200, 1200, .05, .06, .14); }, shield(T) { T('sine', 330, 880, .4, .2); T('sine', 495, 1320, .45, .12); T('triangle', 1760, 1760, .3, .05, .15); },
      zap(T, N) { for (let i = 0; i < 6; i++) T('sawtooth', 200 + Math.random() * 1800, 90, .09, .14, i * .05); N(5000, 900, .35, .3); }, fall(T, N) { T('sine', 760, 70, .9, .28); N(2500, 200, .8, .2); },
      count(T, N, H) { T('square', 392, 392, .18, .13); T('sine', 784, 784, .25, .14); H('tom', .5, 1); }, go(T, N, H) { [0, 4, 7, 12].forEach(x => T('square', s(523, x), s(523, x), .6, .075)); H('crash', .5, 1); H('kickH', .8, 1); },
      lap(T, N, H) { run(T, 'square', 660, [0, 7, 12], .18, .1, .08); H('crash', .25, 1.2); }, final(T, N, H) { run(T, 'sawtooth', 440, [0, 3, 7, 12, 15, 19], .2, .09, .07); H('crash', .5, .9); N(400, 8000, .9, .25); },
      win(T, N, H) { run(T, 'square', 523, [0, 4, 7, 12, 7, 12, 16, 19], .24, .1, .11); H('crash', .5, 1); H('crash', .4, .8, .77); }, tap(T, N, H) { H('wood', .45, 1.2); }, ok(T) { run(T, 'triangle', 587, [0, 7], .1, .14, .05); }, swipe(T, N, H) { H('whoosh', .3, 2.4); },
      scia(T, N) { N(1200, 7500, .55, .24); T('sine', 440, 880, .3, .08); }, up(T) { run(T, 'square', 784, [0, 5], .08, .07, .05); }, down(T) { run(T, 'triangle', 392, [0, -5], .12, .12, .07); }, stamp(T, N, H) { H('kickH', .6, 1.1); H('clap', .4, 1); }, warn(T) { T('square', 1318, 1318, .07, .09); T('square', 1318, 1318, .07, .09, .1); },
      whoosh(T, N, H, a) { H('whoosh', .8, .95 + Math.random() * .25, 0, a); }, prop(T, N, H, a) { H('whoosh', .4, 1.7, 0, a); },
      grind(T, N) { T('square', 1900, 1500, .09, .08); N(5200, 3000, .3, .4); T('triangle', 2637, 2600, .3, .07); }, ledge(T, N, H) { H('wood', .7, .7); N(3200, 1500, .28, .4); }, wall(T, N, H) { H('tom', .6, 1.2); N(700, 2600, .4, .3); T('sine', 260, 520, .3, .12); },
      bounce(T) { T('sine', 150, 620, .16, .34); T('sine', 620, 320, .16, .16, .15); }, geyser(T, N) { N(300, 4200, .9, .55); T('sine', 90, 460, .7, .22); }, crush(T, N, H) { H('kickH', 1, .55); N(900, 90, .4, .55); T('triangle', 180, 60, .3, .2); }, fire(T, N) { N(380, 1600, .55, .5, 0, 'lowpass'); T('sawtooth', 70, 130, .4, .1); },
      ink(T, N) { T('sine', 700, 130, .22, .26); T('sine', 420, 90, .26, .2, .09); N(700, 250, .3, .25); }, magnet(T) { for (let i = 0; i < 4; i++) T('sine', 220, 440, .13, .15, i * .11); T('sawtooth', 110, 220, .5, .06); }, ghost(T) { T('sine', 880, 1180, .5, .12); T('sine', 890, 700, .7, .1, .1); T('triangle', 1320, 1760, .6, .05, .1); },
      storm(T, N, H) { H('crash', .5, .6); N(120, 60, 1, .8, 0, 'lowpass'); T('sawtooth', 1600, 60, .25, .16); }, swap(T) { T('triangle', 300, 1400, .22, .18); T('triangle', 1400, 300, .22, .18, .16); }, drone(T) { for (let i = 0; i < 5; i++) T('square', 520 + i * 60, 560 + i * 60, .06, .07, i * .07); }, star(T) { run(T, 'square', 659, [0, 4, 7, 12, 16, 19, 24], .16, .08, .055); }
    };
  })(), oc: 0,
  /* ---------- musica ---------- */
  STYLE: {
    /* K cassa, S rullante, g fantasma, H charleston (x chiuso, o aperto), P percussione; bs passo del basso in gradi, ar arpeggio */
    city: { sw: .16, K: 'x.....x...x.....', S: '....x.......x..g', H: 'x.xxx.xox.xxx.xo', sn: 'snare', kk: 'kick', bw: 'sawtooth', bs: '0..0..7.0.4.5.7.', lw: 'square', pw: 'sawtooth', ar: '0.2.4.2.', av: .05, aw: 'triangle', stab: 'x..x..x.........' },
    crystal: { sw: .05, K: 'x.........x.....', S: '....x..g.g..x...', H: 'x.x.x.x.x.x.x.xo', sn: 'snare', kk: 'kick', bw: 'triangle', bs: '0.....0...4...7.', lw: 'bell', pw: 'triangle', ar: '02460246', av: .075, aw: 'bell', stab: '' },
    space: { sw: 0, K: 'x...x...x...x...', S: '....x.......x...', H: '..o...o...o...ox', sn: 'clap', kk: 'kickH', bw: 'sawtooth', bs: '.00..00..00..04.', lw: 'sawtooth', pw: 'sawtooth', ar: '04274027', av: .045, aw: 'sawtooth', stab: '' },
    rainbow: { sw: 0, K: 'x...x...x...x...', S: '....x.......x...', H: 'x.o.x.o.x.o.x.oo', sn: 'clap', kk: 'kick', bw: 'square', bs: '..0...0...0...7.', lw: 'square', pw: 'sawtooth', ar: '02472470', av: .06, aw: 'square', stab: '..x...x...x...x.' },
    castle: { sw: 0, K: 'x..xx..xx..xx.xx', S: '....x.......x...', H: '', P: 'x.xxx.xxx.xxx.xx', pp: 'tom', pv: .3, sn: 'snare', kk: 'kick', bw: 'sawtooth', bs: '0.000.000.004.44', lw: 'sawtooth', pw: 'square', ar: '0.4.7.4.', av: .06, aw: 'sawtooth', stab: 'x.......x.......' },
    jungle: { sw: .1, K: 'x.x.......xx....', S: '....x..g.g..x..g', H: 'x.x.x.x.x.x.x.x.', P: '..x..x..x..x..x.', pp: 'wood', pv: .5, sn: 'snare', kk: 'kick', bw: 'sine', bs: '0..0....0.7..4..', lw: 'bell', pw: 'triangle', ar: '0.42.47.', av: .08, aw: 'bell', stab: '' },
    volcano: { sw: 0, K: 'x..x..x...x..x..', S: '........x.......', H: 'x.x.x.x.x.x.x.xo', P: '..........x.xxxx', pp: 'tom', pv: .5, sn: 'gated', kk: 'kickH', bw: 'sawtooth', bs: '00.0.00.00.0.1..', lw: 'sawtooth', pw: 'sawtooth', ar: '', av: .05, aw: 'square', stab: 'x..x..x.........' },
    neon: { sw: 0, K: 'x...x...x...x..x', S: '....x.......x...', H: 'xxoxxxoxxxoxxxox', sn: 'gated', kk: 'kick', bw: 'sawtooth', bs: '0.0.0.0.0.0.0.7.', lw: 'sawtooth', pw: 'sawtooth', ar: '02427242', av: .045, aw: 'square', stab: '' }
  },
  /* intensità: 1 normale, 2 ultimo giro (più veloce, un tono sopra, tutto pieno) */
  level(n) { this.lvl = n; },
  music(m, soft) {
    this.stop(); if (!this.ctx) return; const c = this.ctx, X = this.STYLE[m.style] || this.STYLE[['city', 'crystal', 'space', 'neon', 'volcano', 'jungle', 'castle', 'rainbow'][(m.root * 7 + m.bpm) % 8]], seed = m.root * 31 + m.bpm * 7 + (m.prog || []).reduce((a, b) => a * 5 + b, 1), r = rng(seed);
    this.soft = !!soft; this.lvl = soft ? 0 : 1; this.mf.frequency.cancelScheduledValues(0); this.mf.frequency.setTargetAtTime(soft ? 1100 : 9000, c.currentTime, .3); this.mus.gain.setTargetAtTime(this.vm * (soft ? .42 : .62), c.currentTime, .2);
    const prog = m.prog && m.prog.length ? m.prog : [0, 5, 3, 7], sc = m.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], hz = s => 440 * 2 ** ((s - 69) / 12), deg = d => sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
    /* accordo diatonico costruito sul grado della scala su cui cade la progressione */
    const chord = ch => { let i = sc.indexOf(((ch % 12) + 12) % 12); if (i < 0) { const p = ((ch % 12) + 12) % 12; return { r: p, at: d => p + (m.minor ? [0, 2, 3, 5, 7, 9, 10] : [0, 2, 4, 5, 7, 9, 10])[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7) }; } return { r: sc[i], at: d => deg(i + d) }; }, CH = prog.map(chord);
    /* melodia a motivi: due frasi di quattro battute, note forti sull'accordo, cadenza finale */
    const phrase = hi => { const rh = [], cells = [[1, 0, 0, 1, 0, 0, 1, 0], [1, 0, 1, 0, 1, 0, 0, 0], [1, 0, 0, 0, 1, 0, 1, 0], [1, 0, 1, 1, 0, 1, 0, 0], [0, 0, 1, 0, 1, 0, 1, 0]]; const a = cells[r() * 5 | 0], b = cells[r() * 5 | 0], mot = [...a, ...b], sh = []; let p = [0, 2, 4][r() * 3 | 0] + hi; for (let i = 0; i < 16; i++) { if (!mot[i]) { sh.push(null); continue; } p += [-2, -1, -1, 1, 1, 2, 3][r() * 7 | 0]; p = Math.max(hi - 2, Math.min(hi + 6, p)); if (i % 8 === 0) p = Math.round(p / 2) * 2; sh.push(p); } for (let b2 = 0; b2 < 4; b2++) for (let i = 0; i < 16; i++) { let v = sh[i]; if (v != null && b2 === 1 && i > 9) v += 1; if (b2 === 3 && i >= 8) v = i === 8 ? hi + 4 : i === 12 ? hi : null; rh.push(v); } return rh; }, A = phrase(0), Bp = phrase(3);
    let st = 60 / m.bpm / 4, n = 0, next = c.currentTime + .08; this.dly.delayTime.setTargetAtTime(Math.min(.9, st * 3), c.currentTime, .05);
    const osc = (type, f, t, d, v, dest, cut, snd) => { if (this.voices > 30) return; const g = c.createGain(); let head = g; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.setTargetAtTime(v * .55, t + .01, d * .35); g.gain.setTargetAtTime(0, t + d * .8, d * .12 + .01); if (cut) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = 5; b.frequency.setValueAtTime(cut * 2.4, t); b.frequency.exponentialRampToValueAtTime(cut, t + d * .6); b.connect(g); head = b; } const o = c.createOscillator(); this.voices++; o.onended = () => { this.voices--; g.disconnect(); }; if (type === 'bell') { o.type = 'sine'; const mo = c.createOscillator(), mg = c.createGain(); mo.frequency.value = f * 3.01; mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(1, t + d); mo.connect(mg).connect(o.frequency); mo.start(t); mo.stop(t + d + .2); } else o.type = type; o.frequency.value = f; o.connect(head); g.connect(dest); if (snd) { const e = c.createGain(); e.gain.value = snd; g.connect(e); e.connect(this.snd); } o.start(t); o.stop(t + d + .2); };
    const pad = (ch, t, d, v) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .2); g.gain.setValueAtTime(v, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d * 1.08); g.connect(this.padF); [0, 2, 4, 6].forEach((k, i) => { const o = c.createOscillator(); o.type = X.pw; o.frequency.value = hz(m.root + 12 + ch.at(k)); o.detune.value = i % 2 ? 7 : -7; o.connect(g); o.start(t); o.stop(t + d * 1.1); if (!i) o.onended = () => g.disconnect(); }); };
    const step = t => {
      const L = this.lvl, up = L >= 2 ? 2 : 0, i = n % 16, bar = n / 16 | 0, sec = (bar >> 2) % 6, lb = bar % 4, ch = CH[bar % CH.length], fill = lb === 3 && i >= 10, brk = sec === 4 && lb < 3 && L < 2 && !this.soft, D = this.drm, on = (p, k) => p && p[k] && p[k] !== '.', hv = .75 + Math.random() * .3;
      if (!this.soft) {
        if (on(X.K, i) && !fill && !brk) { this.hit(X.kk, .95, t, D); const g = this.duck.gain; g.cancelScheduledValues(t); g.setValueAtTime(.34, t); g.linearRampToValueAtTime(1, t + st * 2.6); }
        const s = X.S[i]; if (s && s !== '.' && !fill) this.hit(s === 'g' ? 'ghost' : X.sn, (s === 'g' ? .4 : .8) * (brk ? .4 : 1), t, D, s === 'g' ? .9 + Math.random() * .2 : 1);
        const h = X.H[i]; if (h && h !== '.') this.hit(h === 'o' ? 'open' : 'hat', (h === 'o' ? .26 : i % 4 ? .2 : .32) * hv, t, D, 1, .22); if (L >= 2 && i % 2 === 0) this.hit('ride', .16, t, D, 1, -.25); this.hit('shk', i % 4 === 2 ? .13 : .05, t, D, 1, -.3);
        if (on(X.P, i)) this.hit(X.pp, X.pv * hv, t, D, X.pp === 'wood' ? [1, 1.34, .84][(n * 7) % 3] : i % 4 ? 1.25 : .95, .3);
        if (fill) { const q = (bar >> 2) % 3; if (q === 0) this.hit(X.sn, .35 + (i - 10) * .09, t, D, 1 + (i - 10) * .02); else if (q === 1) this.hit('tom', .7, t, D, 1.7 - (i - 10) * .17, (i - 12) * .15); else if (i % 3 !== 2) this.hit(i % 2 ? 'ghost' : X.sn, .7, t, D); }
        if (i === 0 && lb === 0) this.hit('crash', bar ? .34 : .5, t, D); if (sec === 4 && lb === 3 && i === 0) this.noise(300, 9000, st * 16, .16, t - c.currentTime, 'bandpass', this.mf);
      }
      const rt = m.root + up;
      const b = X.bs[i]; if (b && b !== '.' && !brk) { const f = hz(rt - 12 + ch.at(+b === 7 ? 7 : +b) + (rt - 12 + ch.at(+b) < 30 ? 12 : 0)); osc(X.bw, f, t, st * 1.55, X.bw === 'triangle' || X.bw === 'sine' ? .5 : .27, this.duck, X.bw === 'sine' ? 0 : 420 + L * 260); osc('sine', f, t, st * 1.5, .3, this.duck); }
      if (i === 0) pad(CH[bar % CH.length], t, st * 16, (this.soft ? .06 : X.pw === 'triangle' ? .075 : .032) * (brk ? 1.5 : 1)); if (i === 0 && up) this.padF.frequency.setTargetAtTime(2600, t, .5); else if (i === 0) this.padF.frequency.setTargetAtTime(brk ? 2600 : 1300 + sec * 160, t, .8);
      if (on(X.stab, i) && !brk && (sec % 2 || L >= 2)) for (const k of [0, 2, 4]) osc('sawtooth', hz(rt + 12 + ch.at(k)), t, st * 1.3, .05, this.bus, 1700, .15);
      const ar = X.ar[i % 8 | 0], sp = X.ar.length; if (sp && ar !== '.' && (sec >= 1 || L >= 2 || this.soft)) osc(X.aw, hz(rt + 24 + ch.at(+ar)), t, st * 1.1, X.av * (this.soft ? .8 : 1) * (i % 4 ? .8 : 1.1), this.bus, X.aw === 'bell' ? 0 : 2600, .3);
      if (!this.soft && sec !== 0 && sec !== 4 || L >= 2) { const l = (sec === 2 || sec === 5 ? Bp : A)[(lb * 16 + i)]; if (l != null) { const f = hz(rt + 24 + ch.at(l)); let d = 1; const P = sec === 2 || sec === 5 ? Bp : A; while (d < 6 && lb * 16 + i + d < 64 && P[lb * 16 + i + d] == null) d++; const v = X.lw === 'bell' ? .15 : X.lw === 'square' ? .07 : .085; osc(X.lw, f, t, st * d * .95, v, this.bus, X.lw === 'bell' ? 0 : 3200, .4); if (X.lw !== 'bell') osc(X.lw, f * 1.006, t, st * d * .95, v * .6, this.bus, 2800, 0); } }
    };
    const tick = () => { if (c.state !== 'running') { next = Math.max(next, c.currentTime + .05); return; } if (next < c.currentTime - .1) next = c.currentTime + .04; st = 60 / (m.bpm * (this.lvl >= 2 ? 1.07 : 1)) / 4; while (next < c.currentTime + .2) { step(next + (n % 2 ? st * X.sw : 0)); next += st; n++; } };
    this._step = { step: t => { step(t); n++; }, st }; if (this.offline) return; this.timer = setInterval(tick, 55); tick();
  },
  stop() { clearInterval(this.timer); this.timer = 0; }
};
