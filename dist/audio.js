/* Scia: suoni e musica, tutto sintetizzato al volo con WebAudio (nessun file audio).
   La batteria è calcolata una volta sola in buffer e riusata; le voci melodiche hanno un tetto. */
const Snd = {
  on: true, ctx: null, vm: .8, vf: .8, voices: 0, lvl: 0, B: {},
  init() {
    if (this.ctx) { this.wake(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // iPhone: suona anche con la levetta su silenzioso
    try { this.ctx = new AC({ latencyHint: 'interactive' }); } catch { return; }
    this.build(); this.wake(); this.ctx.onstatechange = () => { if (this.ctx.state === 'running' && this.onrun) this.onrun(); };
  },
  /* riavvia l'audio sospeso. Va chiamata dentro un tocco vero: su iPhone valgono solo touchend e click, non pointerup */
  wake() {
    const c = this.ctx; if (!c || this.hold) return; if (c.state !== 'running') { const p = c.resume(); p && p.catch && p.catch(() => { }); try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, c.sampleRate); s.connect(c.destination); s.start(); } catch { } }
    /* iPhone senza audioSession (iOS vecchi): un elemento audio muto in riproduzione sposta il gioco sul canale "musica", che ignora la levetta */
    if (!navigator.audioSession && /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) { if (!this.tag) { const a = this.tag = document.createElement('audio'), n = 4000, b = new DataView(new ArrayBuffer(44 + n)); [[0, 'RIFF'], [8, 'WAVEfmt '], [36, 'data']].forEach(([o, t]) => [...t].forEach((q, i) => b.setUint8(o + i, q.charCodeAt(0)))); b.setUint32(4, 36 + n, true); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128); a.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); a.loop = true; a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); } if (this.tag.paused) { const p = this.tag.play(); p && p.catch && p.catch(() => { }); } }
  },
  build() {
    const c = this.ctx, G = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, F = (type, f, q, to) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (to) b.connect(to); return b; };
    const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -12; cmp.ratio.value = 5; cmp.attack.value = .003; cmp.release.value = .12; const lim = c.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .05; const mk = G(1.2, lim); cmp.connect(mk); lim.connect(c.destination);
    this.out = G(this.on ? .85 : 0, cmp);
    /* musica: filtro generale (il turbo lo apre), poi batteria diretta e resto "pompato" dalla cassa */
    /* tutto passa dal filtro di zona: sott'acqua si ovatta */
    this.zf = F('lowpass', 20000, .5, this.out); this.mus = G(this.vm * .62, this.zf); const e1 = F('lowshelf', 130, .7, this.mus), e2 = F('peaking', 1800, .6, e1), e3 = F('highshelf', 5200, .7, e2); e1.gain.value = -5; e2.gain.value = 3.5; e3.gain.value = 3; this.mf = F('lowpass', 9000, .5, e3); this.drm = G(.9, this.mf); this.duck = G(1, this.mf);
    this.bus = G(.9, this.duck); this.padF = F('lowpass', 1500, .8, this.duck);
    /* eco a tempo, con ritorno filtrato */
    this.dly = c.createDelay(1); this.dly.delayTime.value = .27; const fb = G(.36), df = F('bandpass', 1900, .5); this.dly.connect(df); df.connect(fb); fb.connect(this.dly); this.snd = G(.55, this.dly); df.connect(G(.7, this.duck));
    this.fx = G(this.vf * .85, this.zf);
    this.rv = c.createDelay(1); this.rv.delayTime.value = .11; const rf = G(.52), rl = F('lowpass', 2100, .4); this.rv.connect(rl); rl.connect(rf); rf.connect(this.rv); this.rg = G(0, this.rv); rl.connect(G(.8, this.out)); this.fx.connect(this.rg);
    this.kit(c.sampleRate);
    const loop = (buf, to) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(to); s.start(); return s; };
    /* vento: un letto largo e un sibilo che entra solo quando si va forte */
    this.wg = G(0, this.fx); this.wf = F('bandpass', 400, .6, this.wg); loop(this.B.noise, this.wf);
    this.sg = G(0, this.fx); this.sf = F('bandpass', 2600, 5, this.sg); loop(this.B.noise, this.sf);
    /* tavola: due oscillatori appena scordati e un'ottava sopra */
    this.hg = G(0, this.fx); this.hf = F('lowpass', 300, 3, this.hg); this.ho = [['sawtooth', 1], ['sawtooth', 1.008], ['triangle', 3.01]].map(([t, k], i) => { const o = c.createOscillator(); o.type = t; o.frequency.value = 55 * k; const g = G(i === 2 ? .35 : .5, this.hf); o.connect(g); o.start(); return [o, k]; });
    /* letti d'ambiente: acqua, vento alto, profondità, sala. Si accendono con zone() */
    this.am = {}; for (const [k, ty, f, q] of [['water', 'bandpass', 900, .5], ['glide', 'bandpass', 620, 1.4], ['under', 'lowpass', 190, 2], ['indoor', 'lowpass', 130, 4], ['ice', 'highpass', 6200, 1]]) { const g = G(0, this.fx), b = F(ty, f, q, g); loop(this.B.noise, b); const l = c.createOscillator(), lg = G(f * .35, b.frequency); l.frequency.value = k === 'water' ? .55 : .17; l.connect(lg); l.start(); this.am[k] = g; }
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
    /* percussioni dei mondi nuovi */
    mk('conga', .3, t => (Math.sin(sw(t, 260, 196, 40)) * E(-t * 13) + R() * E(-t * 300) * .4) * .85); mk('slap', .14, (t, s) => (Math.sin(sw(t, 480, 390, 50)) * E(-t * 32) * .7 + s.hp(R(), .7) * E(-t * 80) * .6)); mk('clave', .09, t => Math.sin(TAU * 2350 * t) * E(-t * 60) * .6);
    mk('guiro', .22, (t, s) => s.hp(R(), .4) * (Math.sin(TAU * 42 * t) > .1 ? 1 : .08) * Math.sin(Math.PI * Math.min(1, t / .2)) * .6); mk('anvil', .9, t => [1, 2.76, 5.4, 8.9, 1.51].reduce((a, k, i) => a + Math.sin(TAU * 610 * k * t) * E(-t * (5 + i * 5)) * [.5, .35, .2, .12, .3][i], 0) * .6 + R() * E(-t * 500) * .4);
    mk('timp', .9, t => Math.sin(sw(t, 112, 82, 22)) * E(-t * 4.4) + R() * E(-t * 120) * .12); mk('sleigh', .16, (t, s) => s.hp(R(), .15) * (.5 + .5 * Math.sin(TAU * 31 * t)) * E(-t * 22) * .8); mk('brush', .2, (t, s) => s.hp(R(), .55) * Math.sin(Math.PI * Math.min(1, t / .2)) * .4); mk('glitch', .06, (t, s) => (Math.sin(TAU * (900 + 5200 * (1 - t / .06)) * t) > 0 ? .5 : -.5) * E(-t * 50));
    mk('whoosh', .5, (t, s) => { const e = Math.sin(Math.PI * Math.min(1, t / .5)) ** 2; s.ph += ((R()) - s.ph) * (.06 + .3 * e); return s.ph * e * 1.5; });
  },
  toggle() { this.on = !this.on; if (this.ctx) this.out.gain.setTargetAtTime(this.on ? .85 : 0, this.ctx.currentTime, .05); return this.on; },
  /* volumi 0..1 */
  /* con la chat vocale accesa la musica scende: si sentono gli amici */
  voce(on) { this.xv = on ? .42 : 1; this.volume(this.vm, this.vf); },
  volume(m, f) { this.vm = m; this.vf = f; if (this.ctx) { const t = this.ctx.currentTime; this.mus.gain.setTargetAtTime(m * (this.xv || 1) * (this.soft ? .6 : .8), t, .05); this.fx.gain.setTargetAtTime(f * .85, t, .05); } },
  engine(v, boost, grind) {
    if (!this.ctx) return; const t = this.ctx.currentTime, k = Math.min(1.7, v / 60), P = (p, x, c) => p.setTargetAtTime(x, t, c), q = `${Math.round(v * 2)}${boost}${grind}`; if (q === this._eq) return; this._eq = q;
    P(this.wg.gain, Math.min(.4, k * k * .15 + boost * .1), .08); P(this.wf.frequency, 240 + k * 1000 + boost * 700, .1); P(this.sg.gain, Math.max(0, k - .8) * .22 + boost * .07, .12); P(this.sf.frequency, 1700 + k * 1500 + boost * 1100, .15);
    const f = 82 + k * 96 + boost * 44; for (const [o, m] of this.ho) P(o.frequency, f * m, .07); P(this.hf.frequency, 320 + k * 700 + boost * 1200, .1); P(this.hg.gain, v > 1 ? .06 + boost * .03 : 0, .1); P(this.gg.gain, grind ? .42 : 0, .03); P(this.gf.frequency, 2500 + k * 1500, .1);
    if (this.timer && !this.soft) P(this.mf.frequency, boost ? 20000 : 9000 + k * 7000, boost ? .05 : .4);
  },
  tone(type, f0, f1, dur, vol, when = 0, dest) { if (!this.ctx || this.voices > 40) return; if (!dest) vol = Math.min(.55, vol * 2.4); const c = this.ctx, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(dest || this.fx); this.voices++; o.onended = () => { this.voices--; g.disconnect(); }; o.start(t); o.stop(t + dur + .02); },
  noise(f0, f1, dur, vol, when = 0, type = 'bandpass', dest) { if (!this.ctx || this.voices > 40) return; if (!dest) vol *= 1.5; const c = this.ctx, t = c.currentTime + when, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.B.noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(dest || this.fx); this.voices++; s.onended = () => { this.voices--; g.disconnect(); }; s.start(t, Math.random()); s.stop(t + dur + .03); },
  hit(n, vol, t, dest, rate = 1, pan = 0) { const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.B[n]; s.playbackRate.value = rate; g.gain.value = vol; let e = s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; e = e.connect(p); } e.connect(dest); s.onended = () => g.disconnect(); s.start(t); },
  /* atmosfera della zona: 'water' | 'glide' | 'under' | 'indoor' | 'ice' | null */
  zone(k) {
    k = k || null; if (!this.ctx || k === this._zn) return; const was = this._zn; this._zn = k; const t = this.ctx.currentTime, A = { water: .16, glide: .3, under: .5, indoor: .3, ice: .035 };
    for (const n in this.am) this.am[n].gain.setTargetAtTime(n === k ? A[n] : 0, t, .3);
    this.zf.frequency.cancelScheduledValues(t); this.zf.frequency.setTargetAtTime(k === 'under' ? 620 : 20000, t, k === 'under' ? .12 : .25); this.zf.Q.setTargetAtTime(k === 'under' ? 3 : .5, t, .1); this.rg.gain.setTargetAtTime(k === 'indoor' ? .42 : k === 'under' ? .25 : 0, t, .2);
    clearInterval(this._zt); if (k === 'under') this._zt = setInterval(() => { if (Math.random() < .6) this.play('bubble'); }, 420); else if (k === 'indoor') this._zt = setInterval(() => { if (Math.random() < .3) this.play('drip'); }, 900);
    if (k === 'glide') this.play('wings'); else if (was === 'glide') this.play('wingsIn'); if (k === 'water' && was !== 'under') this.play('splash'); if (k === 'under') this.play('dive'); else if (was === 'under') this.play('surface');
  },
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
      storm(T, N, H) { H('crash', .5, .6); N(120, 60, 1, .8, 0, 'lowpass'); T('sawtooth', 1600, 60, .25, .16); }, swap(T) { T('triangle', 300, 1400, .22, .18); T('triangle', 1400, 300, .22, .18, .16); }, drift(T, N) { N(1400, 2600, .22, .22); }, drift1(T, N) { T('triangle', 520, 780, .12, .14); N(2400, 4200, .14, .14); }, drift2(T, N) { T('triangle', 660, 1040, .14, .16); T('square', 1320, 1560, .1, .04, .04); N(2800, 5200, .16, .16); }, drift3(T, N) { run(T, 'triangle', 880, [0, 4, 7], .12, .13, .04); N(3000, 8000, .25, .2); },
      driftGo(T, N, H) { H('whoosh', .7, 1.5); T('sawtooth', 160, 720, .28, .13); N(700, 5200, .35, .3); }, splash(T, N) { N(2400, 480, .45, .5); N(6200, 2600, .3, .22, .06, 'highpass'); T('sine', 260, 90, .2, .16); }, dive(T, N) { N(1800, 140, .7, .6, 0, 'lowpass'); T('sine', 340, 70, .6, .24); for (let i = 0; i < 4; i++) T('sine', 300 + i * 90, 620 + i * 130, .1, .1, .2 + i * .09); }, surface(T, N) { N(300, 5200, .5, .45); T('sine', 180, 720, .3, .18); },
      wings(T, N, H) { H('whoosh', .7, .9); T('triangle', 392, 784, .22, .14); T('triangle', 587, 1175, .3, .1, .08); H('wood', .4, 1.5, .1); }, wingsIn(T, N, H) { H('whoosh', .5, 1.3); T('triangle', 784, 392, .2, .12); H('wood', .4, .9, .12); }, ring(T, N, H, a) { const f = s(784, [0, 2, 4, 7, 9, 12][(Snd.oc++) % 6]); T('sine', f, f, .4, .16); T('sine', f * 1.5, f * 1.5, .3, .08, .05); T('sine', f * 3, f * 3, .2, .04); }, updraft(T, N) { N(260, 1900, .9, .4); T('sine', 220, 520, .8, .08); }, wind(T, N) { N(400, 900, 1.1, .3); },
      bubble(T, N, H, a) { const f = 260 + Math.random() * 420; T('sine', f, f * 1.9, .09, .07); if (Math.random() < .5) T('sine', f * 1.3, f * 2.3, .07, .05, .09); }, drip(T) { const f = 1100 + Math.random() * 900; T('sine', f, f * 1.35, .07, .06); }, checkpoint(T) { run(T, 'triangle', 659, [0, 7], .14, .12, .06); }, secret(T, N) { run(T, 'triangle', 523, [0, 6, 11, 18, 14, 23], .28, .11, .085); N(3000, 9000, .7, .1, .1, 'highpass'); }, unlock(T, N, H) { run(T, 'square', 523, [0, 7, 12, 16], .2, .07, .07); H('crash', .3, 1.3); },
      cannon(T, N, H) { H('kickH', 1, .5); N(1800, 70, .7, .8, 0, 'lowpass'); T('sine', 130, 38, .5, .4); }, bonk(T, N, H) { H('tom', .8, 1.5); T('sine', 420, 170, .16, .3); }, roar(T, N) { T('sawtooth', 130, 58, .8, .24); T('sawtooth', 137, 52, .8, .2); N(600, 160, .8, .4); }, monkey(T) { for (let i = 0; i < 4; i++) T('triangle', 620 + i * 70, 1050 + i * 90, .08, .15, i * .1); }, gem(T) { run(T, 'sine', 1318, [0, 7, 12], .3, .09, .05); }, bell(T, N, H) { H('anvil', .5, .45); T('sine', 220, 219, 1.4, .16); T('sine', 662, 660, .9, .07); }, creak(T, N) { T('sawtooth', 92, 128, .4, .06); T('sawtooth', 97, 83, .3, .06, .25); }, train(T, N) { for (let i = 0; i < 4; i++) N(700, 300, .1, .3, i * .13); T('triangle', 311, 311, .5, .1); T('triangle', 370, 370, .5, .1); }, laser(T) { T('sawtooth', 1900, 240, .2, .12); T('square', 2600, 320, .16, .05, .03); },
      trickland(T, N, H) { H('kick', .7, .85); run(T, 'triangle', 659, [0, 4, 9], .12, .12, .045); }, dodge(T, N, H) { H('whoosh', .7, 1.9); T('triangle', 880, 1320, .1, .1); }, block(T, N, H) { H('anvil', .4, 1.4); T('sine', 880, 1500, .22, .14); }, pickup(T) { run(T, 'triangle', 698, [0, 5], .1, .13, .045); }, throw(T, N, H) { H('whoosh', .8, 1.3); T('triangle', 700, 260, .16, .14); }, explode(T, N, H) { H('kickH', 1, .6); N(2600, 90, .7, .7, 0, 'lowpass'); }, splat(T, N) { T('sine', 520, 95, .2, .28); N(1500, 220, .24, .4); }, near(T, N, H, a) { H('whoosh', .6, 1.6, 0, a); }, tick(T, N, H) { H('clave', .22, .8); }, emote(T) { T('triangle', 523, 1046, .1, .12); T('triangle', 784, 1175, .12, .1, .08); }, vote(T, N, H) { H('wood', .5, 1); T('triangle', 740, 740, .09, .1); }, ready(T, N, H) { H('wood', .5, 1.4); run(T, 'triangle', 587, [0, 7, 12], .1, .1, .05); },
      flap(T, N, H) { H('whoosh', .9, 1.1); N(500, 1900, .22, .4); T('sine', 190, 420, .16, .2); }, roll2(T, N, H) { H('whoosh', .9, 1.6); H('whoosh', .6, 2.1, .12); T('triangle', 420, 1100, .26, .13); },
      drone(T) { for (let i = 0; i < 5; i++) T('square', 520 + i * 60, 560 + i * 60, .06, .07, i * .07); }, star(T) { run(T, 'square', 659, [0, 4, 7, 12, 16, 19, 24], .16, .08, .055); }
    };
  })(), oc: 0,
  /* STYLE, level, music, stop: vedi musica.js */
  STYLE: {}, level() { }, music() { }, stop() { },
  /* preavviso con direzione e finale di gara */
  sting(place) { this.play(place === 1 ? 'win' : place <= 3 ? 'good' : 'checkpoint'); }
};
/* ogni tocco vero risveglia l'audio, per tutta la partita: chiamate, blocco schermo e cambio app lo sospendono */
for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, () => { if (!Snd.ctx) Snd.init(); else if (Snd.ctx.state !== 'running') Snd.wake(); }, { capture: true, passive: true });
addEventListener('pageshow', () => Snd.wake()); document.addEventListener('visibilitychange', () => { if (!document.hidden) Snd.wake(); else if (Snd.tag) Snd.tag.pause(); });
