/* Scia: musica drum & bass / jungle, tutta sintetizzata. Una base comune (break spezzati, basso, sirene) e, per ogni mondo,
   il suo colore: strumenti, percussioni, scala, tipo di basso. La musica segue la gara:
   conto alla rovescia = attesa, "Via!" = drop, volo = mezzo tempo e aria, atterraggio = drop, turbo = filtro aperto, ultimo giro = tutto e +7%. */
{
  /* break: K cassa, S rullante (g = colpo fantasma), R piatto. Due battute per volta */
  const BR = {
    due: { K: 'x.........x.....x..x......x.....', S: '....x.......x.......x..g.g..x..g', R: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.xx' },
    giungla: { K: 'x.x.......xx....x.x.......x.....', S: '....x..g.g..x..g....x..g.g....x.', R: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.' },
    spezzato: { K: 'x.....x...x...x.x..x..x...x.....', S: '....x..g.gg.x..g.g..x..g.g..x.gg', R: 'x.xxx.x.x.xxx.x.x.xxx.x.x.x.x.xx' },
    passo: { K: 'x..x......x..x..x..x......xx....', S: '....x..g....x..g....x.g..g..x..g', R: '..x...x...x...x...x...x...x...xx' },
    rullo: { K: 'x......x..x.....x......x..x..x..', S: '..g.x.gg.g.gx.g...g.x.gg.g.gx.gg', R: 'xxx.xxx.xxx.xxx.xxx.xxx.xxx.xxxx' }
  };
  /* basso: grado della scala per sedicesimo, '-' prolunga, '.' tace. Modi: sub (liquido), reese, wob, fog (corno), acid */
  const ST = Snd.STYLE = {
    caraibi: { bpm: 174, br: ['due', 'giungla'], bm: ['sub', 'reese'], ba: '0-----..0--.4---0-----..7--.4-2-', bb: '0--.0--.....0-4-0--.0--.7-5-4-2-', lw: 'steel', aw: 'marimba', ar: '0.4.7.4.2.4.7.9.', si: 'organ', stab: '..x..x....x..x..', P: 'x..x..x...x.x...', pp: 'clave', pv: .3, P2: '..c.s.cc..c.s.cs' },
    giungla: { bpm: 172, br: ['giungla', 'spezzato'], bm: ['sub', 'wob'], ba: '0---..0-......7-0---..0-..4-..2-', bb: '0-----0-..0---..0-----7-..5---4-', lw: 'flute', aw: 'marimba', ar: '0..4..7..4..2.4.', si: '', stab: '', P: 'x.x.xx.x.x.xx.x.', pp: 'wood', pv: .28, P2: 'c.sc.cs.cc.sc.cs' },
    lunapark: { bpm: 176, br: ['passo', 'giungla'], bm: ['wob', 'fog'], ba: '0---0-..4---..5-0---0-..7---4-2-', bb: '0-..0-..0---4---0-..0-..7---5---', lw: 'calliope', aw: 'bell', ar: '0.4.2.7.4.9.7.4.', si: 'accord', stab: '....x.......x...', P: '..x...x...x...x.', pp: 'wood', pv: .25 },
    miniera: { bpm: 170, br: ['rullo', 'spezzato'], bm: ['reese', 'fog'], ba: '0-----------..2-0-------..4---5-', bb: '0---....0-0-....0---....5-4-2---', lw: 'marimba', aw: 'pluck', ar: '0...4..7..4...2.', si: 'harpsi', stab: '......x.......x.', P: '....x.......x.x.', pp: 'anvil', pv: .26 },
    castello: { bpm: 172, br: ['due', 'rullo'], bm: ['reese', 'wob'], ba: '0-------0---4---0-------5---4---', bb: '0-0-....0---..0-0-0-....7---5-4-', lw: 'choir', aw: 'harpsi', ar: '0247420247974202', si: 'brass', stab: 'x.....x.........', P: 'x.......x..x....', pp: 'timp', pv: .4 },
    cyber: { bpm: 172, br: ['due', 'spezzato'], bm: ['wob', 'reese'], ba: '0-------0-0-....0-----0-3---....', bb: '0-..0-..0-----..0-..0-..7-3-0---', lw: 'square', aw: 'sawtooth', ar: '0.7.4.2.0.7.4.9.', av: .04, si: 'sawtooth', stab: '...x......x.....', P: 'x..x.x...x.x..xx', pp: 'glitch', pv: .16 },
    ghiaccio: { bpm: 174, br: ['passo', 'due'], bm: ['sub', 'reese'], ba: '0-------....4---0-------..7---4-', bb: '0---0---..0---4-0---0---..7-4-2-', lw: 'bell', aw: 'celesta', ar: '0.4.2.7.4.7.9.7.', si: '', stab: '', P: 'x.x.x.x.x.x.x.x.', pp: 'sleigh', pv: .16 },
    cosmo: { bpm: 174, br: ['due', 'passo'], bm: ['reese', 'sub'], ba: '0---------------4-------2-------', bb: '0-----0-----0---7-----4-----2---', lw: 'choir', aw: 'bell', ar: '0247974202479742', av: .055, si: '', stab: '', P: '....x.......x...', pp: 'shk', pv: .3 },
    egitto: { bpm: 172, br: ['giungla', 'rullo'], bm: ['sub', 'reese'], ba: '0---..0-1---....0---..0-..5---1-', bb: '0-0-..1-0---..0-0-..5---4-1-0---', lw: 'flute', aw: 'harpsi', ar: '0.1.4.5.4.1.0.5.', si: 'brass', stab: 'x.........x.....', P: 'x..x.x.x..x.x.x.', pp: 'wood', pv: .34, P2: 'x.cc.xc.x.cc.xcc' },
    inferno: { bpm: 176, br: ['rullo', 'spezzato'], bm: ['reese', 'fog'], ba: '0---0-0-....0---1---....0---6---', bb: '0-0-0---..1-0---0-0-....6-5-1---', lw: 'choir', aw: 'sawtooth', ar: '0.1.0.5.0.6.5.1.', av: .035, si: 'brass', stab: 'x..x......x.....', P: 'x...x.....x.x...', pp: 'anvil', pv: .34 },
    paradiso: { bpm: 172, br: ['passo', 'due'], bm: ['sub', 'sub'], ba: '0-------....4---5-------....4---', bb: '0-----4-5-----4-3-----2-4-------', lw: 'choir', aw: 'celesta', ar: '0247974279742420', av: .06, si: '', stab: '', P: '..x...x...x...x.', pp: 'sleigh', pv: .14 },
    fantasia: { bpm: 174, br: ['due', 'giungla'], bm: ['reese', 'sub'], ba: '0-------5---4---3-------4---....', bb: '0---0-5-..4-3---0---0-..4-5-7---', lw: 'flute', aw: 'harpsi', ar: '0.4.7.9.7.4.2.4.', si: 'brass', stab: 'x.....x.....x...', P: 'x.......x.x.....', pp: 'timp', pv: .3 }
  }, KIN = { city: 'cyber', crystal: 'ghiaccio', space: 'cosmo', rainbow: 'cosmo', castle: 'castello', jungle: 'giungla', volcano: 'miniera', neon: 'cyber' };
  const kit0 = Snd.kit; Snd.kit = function (sr) {
    kit0.call(this, sr); const c = this.ctx, E = Math.exp, T = Math.PI * 2, R = () => Math.random() * 2 - 1, sw = (t, a, b, k) => T * (b * t + (a - b) / k * (1 - E(-k * t)));
    /* campioni "da break": stanza corta, grana e passo di campionamento ridotto come un vecchio campionatore */
    const mk = (n, d, f, hold = 1, bits = 0) => { const N = Math.ceil(d * sr), b = c.createBuffer(1, N, sr), a = b.getChannelData(0), z = { l: 0, b: 0 }; let v = 0, pk = 0; for (let i = 0; i < N; i++) { if (i % hold === 0) { v = f(i / sr, z); if (bits) v = Math.round(v * bits) / bits; } a[i] = v; pk = Math.max(pk, Math.abs(v)); } const e = Math.min(300, N); for (let i = 0; i < N; i++) a[i] = a[i] / pk * (i > N - e ? (N - i) / e : 1); this.B[n] = b; };
    const hp = (z, x, k) => { z.l += k * (x - z.l); return x - z.l; }, bp = (z, x, a, b) => { const y = hp(z, x, a); z.b += b * (y - z.b); return z.b; };
    mk('dk', .3, t => Math.tanh(2.6 * Math.sin(sw(t, 340, 52, 42)) * E(-t * 11)) + R() * E(-t * 600) * .5);
    mk('ds', .34, (t, z) => Math.tanh(1.5 * (Math.sin(sw(t, 330, 196, 60)) * E(-t * 19) + hp(z, R(), .3) * (E(-t * 13) * .9 + E(-t * 90) * .5))));
    mk('bk', .2, (t, z) => Math.tanh(2 * Math.sin(sw(t, 230, 84, 38)) * E(-t * 15)) + bp(z, R(), .1, .3) * E(-t * 24) * .5, 2, 90);
    mk('bs', .28, (t, z) => Math.tanh(1.8 * (Math.sin(sw(t, 410, 236, 60)) * E(-t * 24) * .8 + hp(z, R(), .22) * E(-t * 15))), 2, 70);
    mk('bg', .11, (t, z) => Math.sin(sw(t, 380, 240, 60)) * E(-t * 40) * .6 + hp(z, R(), .3) * E(-t * 38), 2, 70);
    mk('rd', .2, (t, z) => hp(z, R(), .55) * E(-t * 26) + (Math.sin(T * 5430 * t) + Math.sin(T * 7890 * t)) * .12 * E(-t * 14), 2, 60);
    mk('rev', 1.4, (t, z) => hp(z, R(), .4) * (t / 1.4) ** 3);
    mk('imp', 1.6, (t, z) => Math.tanh(2.4 * Math.sin(sw(t, 190, 38, 9)) * E(-t * 3)) + bp(z, R(), .05, .25) * E(-t * 5) * .8);
  };
  Object.assign(Snd, {
    cn: 0, dropN: 0,
    level(n) { this.lvl = n; },
    /* il drop: riparte dalla battuta uno. Lo chiama la gara al "Via!" */
    drop() { this._drop && this._drop(); },
    bassOn() {
      const c = this.ctx, G = v => { const g = c.createGain(); g.gain.value = v; return g; }, b = this._b = { f: c.createBiquadFilter(), n: c.createBiquadFilter(), w: c.createWaveShaper(), h: c.createBiquadFilter(), g: G(0), s: G(0), l: c.createOscillator(), lg: G(0), o: [], out: G(1) };
      const cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cv[i] = Math.tanh(3.2 * x) * .8 + Math.sin(x * 4.2) * .16; } b.w.curve = cv; b.f.type = 'lowpass'; b.n.type = 'peaking'; b.n.frequency.value = 900; b.n.Q.value = 2; b.n.gain.value = 5; b.h.type = 'highpass'; b.h.frequency.value = 130;
      for (const [ty, k, v] of [['sawtooth', 1, .34], ['sawtooth', 1.011, .34], ['sawtooth', .991, .34], ['square', 2.004, .1]]) { const o = c.createOscillator(), g = G(v); o.type = ty; o.connect(g); g.connect(b.f); o.start(); b.o.push([o, k]); }
      const s = c.createOscillator(), s2 = c.createOscillator(), g2 = G(.3); s.connect(b.s); s2.type = 'triangle'; s2.connect(g2); g2.connect(b.s); s.start(); s2.start(); b.o.push([s, 1], [s2, 2]); b.s.connect(b.out);
      b.f.connect(b.n); b.n.connect(b.w); b.w.connect(b.h); b.h.connect(b.g); b.g.connect(b.out); b.out.connect(this.duck); b.l.connect(b.lg); b.lg.connect(b.f.frequency); b.l.start();
    },
    bassOff() { const b = this._b; if (!b) return; this._b = null; const t = this.ctx.currentTime; b.out.gain.setTargetAtTime(0, t, .03); for (const [o] of b.o) o.stop(t + .3); b.l.stop(t + .3); b.l.onended = () => b.out.disconnect(); },
    /* una nota di basso. d in secondi, k = velocità dell'onda del wobble in passi */
    bass(f, t, d, m, v, wt) {
      const b = this._b; if (!b) return; const F = b.f.frequency, P = (p, x, k) => p.setTargetAtTime(x, t, k); for (const [o, k] of b.o) { if (m === 'fog') { o.frequency.setValueAtTime(f * k * 1.5, t); o.frequency.exponentialRampToValueAtTime(f * k, t + .07); } else P(o.frequency, f * k, .012); }
      b.g.gain.cancelScheduledValues(t); b.s.gain.cancelScheduledValues(t); F.cancelScheduledValues(t);
      const A = { sub: [.42, .3], reese: [.62, .22], wob: [.66, .22], fog: [.66, .2], acid: [.5, .2] }[m]; P(b.g.gain, A[0] * v, .008); P(b.s.gain, A[1] * v, .008); b.g.gain.setTargetAtTime(0, t + d * .93, .018); b.s.gain.setTargetAtTime(0, t + d * .95, .02);
      if (m === 'sub') { F.setTargetAtTime(760, t, .02); P(b.lg.gain, 120, .02); P(b.l.frequency, .5, .02); b.f.Q.setValueAtTime(.7, t); }
      else if (m === 'reese') { F.setTargetAtTime(1250, t, .02); P(b.lg.gain, 650, .05); P(b.l.frequency, 1 / wt, .02); b.f.Q.setValueAtTime(1.4, t); b.n.frequency.setTargetAtTime(600 + (f * 7) % 900, t, .3); }
      else if (m === 'wob') { F.setTargetAtTime(1700, t, .01); P(b.lg.gain, 1350, .01); b.l.frequency.setValueAtTime(1 / wt, t); b.f.Q.setValueAtTime(5, t); }
      else if (m === 'fog') { F.setValueAtTime(2600, t); F.setTargetAtTime(420, t + .02, d * .4); P(b.lg.gain, 0, .01); b.f.Q.setValueAtTime(2.5, t); }
      else { F.setValueAtTime(3000, t); F.setTargetAtTime(300, t, .09); P(b.lg.gain, 0, .01); b.f.Q.setValueAtTime(12, t); }
    },
    music(m, soft) {
      this.stop(); if (!this.ctx) return; const c = this.ctx, X = ST[m.style] || ST[KIN[m.style]] || ST.cyber, W = 16, bpm = X.bpm, r = rng(m.root * 31 + bpm * 7 + (m.prog || []).reduce((a, b) => a * 5 + b, 1));
      this.soft = !!soft; this.lvl = soft ? 0 : 1; this.cn = 0; this.xv = 1; this.mf.frequency.cancelScheduledValues(0); this.mf.frequency.setTargetAtTime(soft ? 3200 : 1800, c.currentTime, .1); this.mus.gain.setTargetAtTime(this.vm * (soft ? .6 : .8), c.currentTime, .15); this.bus.gain.setTargetAtTime(soft ? 1.5 : 2.6, c.currentTime, .1); this.bassOn();
      const prog = m.prog && m.prog.length ? m.prog : [0, 5, 3, 7], sc = m.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11], hz = s => 440 * 2 ** ((s - 69) / 12), deg = d => sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
      const CH = prog.map(ch => { const p = ((ch % 12) + 12) % 12, i = sc.indexOf(p); return i < 0 ? { at: d => p + (m.minor ? [0, 2, 3, 5, 7, 9, 10] : [0, 2, 4, 5, 7, 9, 10])[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7) } : { at: d => deg(i + d) }; });
      /* melodia: motivi su due battute (cantabile sopra il break veloce), quattro frasi, cadenza */
      const CE = [[1, 0, 0, 1, 0, 0, 1, 0], [1, 0, 1, 0, 0, 1, 0, 0], [1, 0, 0, 0, 1, 0, 1, 0], [0, 0, 1, 0, 1, 0, 1, 1], [1, 0, 0, 1, 0, 1, 0, 0]], phrase = hi => { const mot = [...CE[r() * 5 | 0], ...CE[r() * 5 | 0]], sh = []; let p = [0, 2, 4][r() * 3 | 0] + hi; for (let i = 0; i < 16; i++) { if (!mot[i]) { sh.push(null); continue; } p = Math.max(hi - 2, Math.min(hi + 6, p + [-2, -1, -1, 1, 1, 2, 3][r() * 7 | 0])); if (i % 8 === 0) p = Math.round(p / 2) * 2; sh.push(p); } const o = []; for (let q = 0; q < 4; q++) for (let i = 0; i < 16; i++) { let v = sh[i]; if (v != null && q === 1 && i > 9) v += 1; if (q === 3 && i >= 8) v = i === 8 ? hi + 4 : i === 12 ? hi : null; o.push(v); } return o; }, A = phrase(0), Bp = phrase(3);
      let st = 60 / bpm / 4, n = 0, next = c.currentTime + .06, wait = !soft, air = false; this.dly.delayTime.setTargetAtTime(Math.min(.9, st * 6), c.currentTime, .05);
    const INST = { steel: [[1, 1, .5], [2.01, .55, .3], [3.98, .22, .15]], marimba: [[1, 1, .28], [3.93, .3, .07], [9.2, .08, .03]], celesta: [[1, .8, .7], [4, .25, .3], [2, .2, .5]], organ: [[1, .7, 9], [2, .4, 9], [3, .22, 9], [4, .16, 9]], calliope: [[1, .8, 9], [2, .45, 9], [1.012, .4, 9]], tuba: [[1, 1, .5], [2, .4, .3], [3, .18, .2]], flute: [[1, 1, 9], [2, .16, 9]] }, WAVE = { harpsi: ['sawtooth', .16, 5200], pluck: ['triangle', .22, 1500], brass: ['sawtooth', .5, 1500], accord: ['square', 9, 1900], choir: ['sawtooth', 9, 900] };
    const inst = (type, f, t, d, v, dest, snd) => {
      const I = INST[type], w = WAVE[type], out = c.createGain(), at = type === 'choir' ? .12 : type === 'flute' ? .05 : type === 'brass' ? .03 : .004, sus = !I ? w[1] > 1 : I[0][2] > 1, end = t + (sus ? d + .12 : Math.max(d, .6) + .5); out.gain.value = v; out.connect(dest); if (snd) { const e = c.createGain(); e.gain.value = snd; out.connect(e); e.connect(this.snd); }
      const env = (a, k) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + at); if (sus) { g.gain.setValueAtTime(a, t + Math.max(at, d * .8)); g.gain.linearRampToValueAtTime(0, t + d + .1); } else g.gain.setTargetAtTime(0, t + at, k * .5); return g; };
      const mk = (ty, fr, g, vib) => { const o = c.createOscillator(); o.type = ty; o.frequency.value = fr; if (vib) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = 5.4; q.gain.value = fr * .007; l.connect(q); q.connect(o.frequency); l.start(t); l.stop(end); } o.connect(g); o.start(t); o.stop(end); return o; };
      this.voices++; let o; if (I) for (const [k, a, q] of I) { const g = env(a, q); g.connect(out); o = mk('sine', f * k, g, type === 'flute' || type === 'calliope'); } else { const g = env(1, w[1]), b = c.createBiquadFilter(); b.type = type === 'choir' ? 'bandpass' : 'lowpass'; b.frequency.value = w[2]; b.Q.value = type === 'choir' ? .8 : 1.5; b.connect(g); g.connect(out); o = mk(w[0], f, b, type === 'choir'); if (type === 'choir' || type === 'harpsi' || type === 'accord') mk(w[0], f * (type === 'harpsi' ? 2.002 : 1.008), b, type === 'choir'); }
      o.onended = () => { this.voices--; out.disconnect(); };
    };
    const osc = (type, f, t, d, v, dest, cut, snd) => { if (this.voices > 34) return; if (INST[type] || WAVE[type]) return inst(type, f, t, d, v, dest, snd == null ? 0 : (snd)); const g = c.createGain(); let head = g; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.setTargetAtTime(v * .55, t + .01, d * .35); g.gain.setTargetAtTime(0, t + d * .8, d * .12 + .01); if (cut) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = 5; b.frequency.setValueAtTime(cut * 2.4, t); b.frequency.exponentialRampToValueAtTime(cut, t + d * .6); b.connect(g); head = b; } const o = c.createOscillator(); this.voices++; o.onended = () => { this.voices--; g.disconnect(); }; if (type === 'bell') { o.type = 'sine'; const mo = c.createOscillator(), mg = c.createGain(); mo.frequency.value = f * 3.01; mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(1, t + d); mo.connect(mg).connect(o.frequency); mo.start(t); mo.stop(t + d + .2); } else o.type = type; o.frequency.value = f; o.connect(head); g.connect(dest); if (snd) { const e = c.createGain(); e.gain.value = snd; g.connect(e); e.connect(this.snd); } o.start(t); o.stop(t + d + .2); };
      const pad = (ch, t, d, v, up) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .15); g.gain.setValueAtTime(v, t + d * .85); g.gain.linearRampToValueAtTime(0, t + d * 1.06); g.connect(this.padF); [0, 2, 4, 6].forEach((k, i) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m.root + 12 + up + ch.at(k)); o.detune.value = i % 2 ? 9 : -9; o.connect(g); o.start(t); o.stop(t + d * 1.1); if (!i) o.onended = () => g.disconnect(); }); };
      const hit = (b, v, t, q, p) => this.hit(b, v, t, this.drm, q, p), rnd = (a, b) => a + Math.random() * (b - a);
      const step = t => {
        const i = n % W, bar = n / W | 0, i2 = n % 32, L = this.lvl, S = this.soft, sec = bar % 64, up = L >= 2 ? 2 : 0, ch = CH[(bar >> 1) % CH.length], rt = m.root + up, wasAir = air; air = !S && !wait && this._zn === 'glide';
        /* parti: 0 attesa, 1 drop A, 2 A con melodia, 3 pausa con salita, 4 drop B, 5 B con melodia */
        const part = wait ? 0 : S ? 2 : L >= 2 ? (bar >> 3) % 2 ? 5 : 4 : sec < 16 ? 1 : sec < 32 ? 2 : sec < 40 ? 3 : sec < 56 ? 4 : 5, brk = part === 3, late = brk && sec >= 38, B = BR[X.br[part >= 4 ? 1 : 0]];
        if (wasAir && !air && !wait) { hit('imp', .8, t); hit('crash', .5, t); }
        if (!wait && !air) {
          const fill = !S && !brk && bar % 8 === 7 && i >= 8, gap = !S && !brk && bar % 16 === 15 && i >= 12, k = B.K[i2], s = B.S[i2], q = B.R[i2], dv = S ? .5 : brk ? .5 : 1;
          if (!gap && !fill) {
            if (k === 'x' && !(brk && sec < 36)) { hit(i2 % 32 === 0 || i2 % 32 === 10 ? 'dk' : 'bk', .72 * dv, t, 1); if (!S) { const g = this.duck.gain; g.cancelScheduledValues(t); g.setValueAtTime(.42, t); g.linearRampToValueAtTime(1, t + st * 1.8); } }
            if (s === 'x' && !late) { hit('ds', 1.05 * dv, t, 1); hit('bs', .75 * dv, t, 1.02); if (!S) { const g = this.duck.gain; g.cancelScheduledValues(t); g.setValueAtTime(.6, t); g.linearRampToValueAtTime(1, t + st * 1.4); } }
            if (s === 'g' && !brk) hit('bg', rnd(.34, .58) * dv, t, rnd(.95, 1.1), -.1);
          }
          if (fill && !gap) { const z = (bar >> 3) % 4, j = i - 8; if (z === 0) hit(j % 3 ? 'bg' : 'bs', .5 + j * .04, t, 1 + j * .05); else if (z === 1) { if (j % 2 === 0) hit('bk', .8, t, 1 + j * .06); hit('bs', j % 2 ? .6 : .25, t, 1.25 - j * .05); } else if (z === 2) { hit('bs', .3 + j * .07, t, 1); hit('bs', .3 + j * .07, t + st / 2, 1.04); } else if ('x.xx.xx.'[j] === 'x') hit(j % 2 ? 'bs' : 'bk', .8, t, j % 2 ? 1.1 : 1); }
          if (late) { const j = (sec - 38) * 16 + i; if (j % (j < 16 ? 4 : j < 24 ? 2 : 1) === 0) hit('ds', .25 + j / 32 * .5, t, 1 + j / 64); }
          if (q === 'x' && !gap) hit('rd', (i % 4 === 2 ? .55 : .34) * rnd(.8, 1.15) * (S ? .7 : 1), t, i % 4 === 2 ? 1 : 1.12, .2); if (part >= 4 && i % 4 === 2 && !gap) hit('open', .13, t, 1.1, -.2); if (L >= 2 && i % 4 === 0) hit('ride', .2, t, 1, -.3);
          if (!S && X.P[i] !== '.' && (part !== 1 || sec >= 8)) hit(X.pp, X.pv * rnd(.7, 1.1), t, i % 4 ? 1.25 : .95, .35); if (!S && X.P2 && X.P2[i] !== '.' && !gap) hit(X.P2[i] === 's' ? 'slap' : 'conga', .34 * rnd(.75, 1.1), t, i % 3 ? 1.05 : .85, -.4);
          if (i === 0 && bar % 8 === 0 && !S) hit('crash', bar % 16 ? .26 : .42, t); if (i === 0 && !S && bar % 16 === 15) hit('rev', .3, t, 1.05); if (brk && sec === 36 && i === 0) this.noise(250, 9000, st * 64, .14, t - c.currentTime, 'bandpass', this.mf);
        }
        if (air) { /* volo: mezzo tempo, spazio e arpeggi; il drop arriva quando si tocca terra */ if (i === 0 && bar % 2 === 0) hit('dk', .7, t, .9); if (i === 8 && bar % 2 === 0) hit('clap', .3, t); if (i % 4 === 2) hit('rd', .12, t, 1.3, i % 8 === 2 ? -.4 : .4); }
        if (wait) { /* conto alla rovescia: tensione che sale a ogni numero */ if (i % 4 === 0) hit('bk', .35 + this.cn * .1, t, 1); if (i % 2 === 1 && this.cn) hit('rd', .08 + this.cn * .05, t, 1.2); if (this.cn === 3) hit('bs', .16 + i * .02, t, 1 + i * .02); }
        /* basso */
        const bs = part >= 4 ? X.bb : X.ba, md = X.bm[part >= 4 ? 1 : 0], z = bs[i2]; if (!wait && !brk && !S && z !== '.' && z !== '-') { let d = 1; while (i2 + d < 32 && bs[i2 + d] === '-') d++; let k = rt - 12 + ch.at(+z); while (k < 29) k += 12; while (k > 45) k -= 12; if (air) { if (i2 === 0) this.bass(hz(k), t, st * 30, 'sub', .7, st * 16); } else this.bass(hz(k), t, st * d * .96, md, 1, st * (md === 'reese' ? 8 : [4, 2, 3, 8][(n >> 3) % 4])); } else if (S && i2 === 0) { let k = rt - 12 + ch.at(0); while (k < 29) k += 12; this.bass(hz(k), t, st * 26, 'sub', .6, st * 16); }
        /* accordi, arpeggio, stab, melodia */
        if (i2 === 0) { pad(ch, t, st * 32, (S ? .05 : air ? .06 : wait ? .05 : brk ? .055 : .026), up); this.padF.frequency.setTargetAtTime(wait ? 900 + this.cn * 900 : air || brk ? 3600 : S ? 1500 : 1700, t, .4); }
        const ar = X.ar[i]; if (ar !== '.' && (S || air || brk || wait && this.cn > 1 || part === 2 || part === 5 || L >= 2)) osc(X.aw, hz(rt + 24 + ch.at(+ar)), t, st * 1.4, (X.av || .085) * (S ? .7 : air ? 1.15 : 1) * (i % 4 ? .8 : 1.1), this.bus, 3000, .5);
        if (X.stab && X.stab[i] === 'x' && !wait && !air && !brk && !S && bar % 4 !== 3) for (const k of [0, 2, 4]) osc(X.si, hz(rt + 12 + ch.at(k)), t, st * 2, .06, this.bus, 2400, .35);
        if (n % 2 === 0 && !wait && (part === 2 || part === 5 || air || L >= 2)) { const P = (bar >> 3) % 2 ? Bp : A, j = (bar % 8) * 8 + (i >> 1), l = P[j]; if (l != null) { let d = 1; while (d < 6 && j + d < 64 && P[j + d] == null) d++; const f = hz(rt + 24 + ch.at(l)), v = ({ choir: .16, flute: .13, steel: .14, marimba: .18, calliope: .085, bell: .14, square: .075 }[X.lw] || .09) * (S ? .55 : 1); osc(X.lw, f, t, st * 2 * d * .95, v, this.bus, X.lw === 'bell' ? 0 : 3400, .5); if (L >= 2) osc(X.lw, f * 2, t, st * 2 * d * .9, v * .35, this.bus, 4500, .4); } }
      };
      this._drop = () => { if (!wait) return; wait = false; n = 0; next = c.currentTime + .015; hit('imp', .8, next); this.mf.frequency.cancelScheduledValues(0); this.mf.frequency.setTargetAtTime(16000, next, .03); };
      /* se il telefono si ferma un attimo si saltano i passi persi: il ritmo resta agganciato al tempo di gara */
      const tick = () => { if (c.state !== 'running') { next = Math.max(next, c.currentTime + .05); return; } st = 60 / (bpm * (this.lvl >= 2 ? 1.07 : 1)) / 4; while (next < c.currentTime - .02) { next += st; n++; } while (next < c.currentTime + .18) { step(next); next += st; n++; } };
      this._step = { step: t => { step(t); n++; }, st, air: v => { this._zn = v ? 'glide' : null; }, drop: () => { wait = false; n = 0; this.mf.frequency.value = 16000; } }; if (this.offline) return; this.timer = setInterval(tick, 45); tick();
    },
    stop() { clearInterval(this.timer); this.timer = 0; this._drop = null; if (this.ctx) { this.bassOff(); this.zone(null); } }
  });
  const pl = Snd.play; Snd.play = function (k, a) { if (k === 'count') this.cn = Math.min(3, this.cn + 1); else if (k === 'go') this.drop(); return pl.call(this, k, a); };
}
