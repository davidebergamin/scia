/* Baia Corallo — molo, spiaggia, mare aperto, galeone, tunnel di corallo, faro, giardino sospeso. */
{
  /* faro: centro e raggio della spirale; il portale guarda a nord-est, il varco alto a sud-ovest */
  const FX = 600, FZ = -170, FR = 17, FY = 2.4;
  const spir = helix(FX, FZ, FR, 103 / 360, 887 / 360, 4.2, 44.2, 15);
  const pts = [], at = {}, P = (n, ...q) => { if (n) at[n] = pts.length; pts.push(...q); };
  P('via', [0, 6, -60]); P('molo2', [0, 6, 40]); P('scesa', [-8, 5.6, 125]);
  P('sp1', [-18, 3, 205]); P('sp2', [8, 1.8, 300]); P('sp3', [82, 1.5, 372]); P('riva', [178, .8, 402]);
  P('m1', [270, 0, 428]); P('m2', [368, 0, 432]); P('m3', [450, 0, 380]); P('m4', [482, 0, 298]); P('m5', [424, 0, 216]); P('m6', [416, 0, 130]);
  P('nave0', [500, 1.7, 77]); P('nave1', [555, 2.2, 70]); P('nave2', [610, 2.2, 63]);
  P('tuffo', [690, 1.5, 68]); P('t1', [768, -8, 84]); P('t2', [846, -17, 48]); P('t3', [872, -23, -32]); P('t4', [806, -25, -92]); P('t5', [822, -20, -160]); P('t6', [800, -11, -196]);
  P('t7', [748, -3, -170]); P('porta', [688, 3.4, -134]); P('porta2', [622.6, 4, -147.6]);
  P('spi', ...spir); at.spiF = pts.length - 1;
  P('balzo', [579.4, 44.8, -190]); P('volo1', [562, 48, -256]); P('volo2', [505, 55, -322]);
  P('port1', [418, 62, -362]); P('par1', [342, 63, -385]); P('par2', [285, 65, -450]); P('par3', [212, 68, -498]); P('par4', [135, 69, -482]); P('par5', [72, 67, -432]); P('par6', [8, 65, -420]); P('par7', [-36, 63, -372]);
  P('port2', [-32, 60, -302]); P('pl1', [-10, 44, -240]); P('pl2', [0, 22, -178]); P('att', [0, 6.6, -118]);
  const N = pts.length, U = (n, f = 0) => ((at[n] + f) % N + N) % N;
  const KIDS = [
    /* 0 canale sotto le palafitte: alta e media marea */
    { kind: 'road', a: U('molo2', .1), b: U('riva', -.25), side: -1, hw: 5.5, via: [[44, .4, 165], [62, 0, 235], [92, 0, 310]], road: 'wood', zones: [{ k: 'water', a: .2, b: .86, amp: .35 }], open: lap => lap < 2 },
    /* 1 lingua di sabbia: solo con la bassa marea */
    { kind: 'road', a: U('m1', .1), b: U('m6', .35), side: -1, sideOut: -1, hw: 6.5, o: 60, via: [[364, 1.5, 362], [380, 1.8, 300], [380, 1.6, 240]], road: 'sand', pads: [[.45, 0]], open: lap => lap >= 2 },
    /* 2 grotta dietro la cascata */
    { kind: 'road', a: U('m4', .02), b: U('nave0', -.35), side: 1, hw: 4, via: [[467, 3.4, 184]], e: 50, o: 36, road: 'sand', secret: true, cover: 'waterfall', under: true, pads: [[.4, 0], [.62, 0]], zones: [{ k: 'indoor', a: .2, b: .78, fog: 0x0c4a5a, near: 16, far: 190, light: .9, sky: 0, hk: 0 }], atmo: { light: 1 } },
    /* 3 oblo rotto del galeone */
    { kind: 'road', a: U('nave1', -.4), b: U('tuffo', .2), side: -1, sideOut: -1, hw: 4, via: [[622, 3, 43], [655, 2.4, 42]], e: 42, o: 44, road: 'wood', secret: true, cover: 'planks', coverH: 5, gift: true, pads: [[.36, 0], [.6, 0]] },
    /* 4 varco nel tunnel */
    { kind: 'road', a: U('t1', .35), b: U('t4', .1), side: -1, sideOut: -1, hw: 4, via: [[824, -20.5, -18]], e: 46, o: 40, secret: true, cover: 'waterfall', coverC: 0xd8fff6, coverC2: 0x2ab0c0, pads: [[.36, 0], [.62, 0]], atmo: { fog: 0x0a5a86, near: 14, far: 200, light: .9, sky: 0, hk: 0, cau: 1 } },
    /* 5 stelo d'arcobaleno nel giardino */
    { kind: 'rail', a: U('par2', .1), b: U('par4', .3), side: 1, lift: 4 }
  ];
  MAP({
    id: 'baia', name: 'Baia Corallo', sub: 'La marea decide la strada', blurb: 'Onde, un galeone, un tunnel di corallo e un giardino nel cielo', level: 1, laps: 3,
    music: { bpm: 132, root: 43, prog: [0, 5, 3, 7], minor: false, style: 'caraibi' },
    pal: { top: 0x1272d8, mid: 0x6fd0f8, hor: 0xffeccb, sun: 0xfff2c0, fog: 0xc2ecf4, road: '#e8c890', road2: '#d8b47a', line: '#ffffff', trim: 0xff5a4a, trim2: 0xfff6e6, body: 0x8a5e44, sea1: 0x62f4dc, sea2: 0x0a82c0, light: 0xfff0cc, hemi: 0xb8e6ff, ground: 0xcaa070, rim: 0xfff0c0 },
    sunDir: [.55, .52, .4], sea: 'water', seaY: 0, wave: 1, road: 'sand', sky: { cloud: 1.1 }, air: { n: 80, col: 0xffffff, size: .12, v: [1.5, .3, .6] },
    pts, width: [[0, 11], [U('scesa'), 11], [U('sp1'), 17], [U('sp2'), 20], [U('sp3'), 20], [U('riva'), 16], [U('m2'), 14], [U('m5'), 13], [U('nave0', -.3), 10], [U('nave0'), 7.4], [U('nave2', .1), 7.4], [U('tuffo'), 11], [U('t2'), 9.5], [U('t4'), 11], [U('t6'), 9], [U('t7'), 8], [U('porta'), 6.4], [U('spi'), 6.2], [U('spiF'), 6.2], [U('balzo'), 6.5], [U('volo1'), 10], [U('port1'), 11], [U('par1'), 11], [U('par3'), 13], [U('par4'), 9], [U('par6'), 13], [U('port2'), 11], [U('att'), 13], [N, 11]],
    surf: [[U('att', -.2), U('scesa', .35), 'wood'], [U('nave0'), U('nave2', .2), 'wood'], [U('tuffo', .2), U('t7'), { road: 'slab', trim: 0x46f0dc, trim2: 0xfff0d8 }], [U('t7'), U('balzo', .4), 'cobble'], [U('port1'), U('port2', .2), { road: 'moss', trim: 0xffd76a, trim2: 0xfff4ff, curb: { h: .5, n: 5, g: .5 } }]],
    flow: [[U('spi'), U('spiF'), .84], [U('t1'), U('t4'), 1.1]],
    zones: [
      { k: 'water', a: U('riva', .35), b: U('nave0', -.12), amp: 1, buoys: false },
      { k: 'under', a: U('tuffo', .25), b: U('t7', .3), open: true, fog: 0x0b6a9c, near: 14, far: 240, light: .85, view: 230, m0: 5, hide: ['mare'], cau: .55, tube: { pad: 2.6, h: 12, k: .26, step: 1e9, rib: 0xe8f4f0 } },
      { k: 'glide', a: U('balzo', .12), b: U('port1', -.18), w: 44, top: 24 },
      { k: 'dim', a: U('port1'), b: U('port2', -.1), dim: 'giardino' },
      { k: 'glide', a: U('port2', .1), b: U('att', -.45), w: 44, top: 26 }
    ],
    kids: KIDS, pads: [[U('molo2', -.5), 0]], boxes: [U('scesa', .3), U('m1', .8), U('nave2', .6), U('t3', .3), U('volo1', .6), U('par4', .5)],
    shots: [[U('nave0', -.75), -7, 5, 17, 6, 64], [U('t2', .35), 3, 3.4, -6, 12, 72], [24.2, -2, 4, 9, 17, 76], [U('par2', .3), -8, 9, 8, -4, 66]],
    /* il cannone di prua: chi esce dalla stiva passa nella canna e viene sparato verso il tuffo */
    mech: {
      f: new Map(), reset() { this.f.clear(); },
      step(r, dt, time, A) {
        let q = this.f.get(r); if (!q) this.f.set(r, q = { s: r.s, lap: 0 });
        const m = A.path && A.path.kind === 'main' ? A.path : null;
        if (m) { if (this.m !== m) { this.m = m; this.s = m.sOf(U('nave1', .82)); } if (q.s < this.s && r.s >= this.s && r.s < this.s + 12 && r.h < 5) { A.boost(r, .9); A.launch(r, 15); A.snd(r, 'boom'); } q.s = r.s; q.k = 0; }
        /* tesoro: chi trova un passaggio nascosto riempie il turbo; nella stiva c'e anche un oggetto */
        else { q.s = 1e9; const k = A.path; if (k && k.secret && !q.k && r.s > k.len * .42) { q.k = 1; A.air(r, 60); A.boost(r, 1.1, 1.08); if (k.def.gift) A.give(r); } }
        if (r.lap !== q.lap) { q.lap = r.lap; if (r.lap === 1) A.say(r, 'La marea scende'); if (r.lap === 2) A.say(r, 'Bassa marea: affiora la sabbia'); }
      }
    },
    *build(C) {
      const { lib, S, rnd, fbm, ridge, V3 } = C, TAU = Math.PI * 2, L = typeof LIFE !== 'undefined' ? LIFE : null, bell = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)), sm = (a, b, x) => C.smooth((x - a) / (b - a));
      const env = (n, o) => typeof ENV !== 'undefined' ? ENV[n](o) : { geo: lib({ stiltHouse: 'hut', lighthouse: 'tower', galleon: 'ship', palm: 'palm', giantFlower: 'flower', umbrella: 'umbrella', rowboat: 'boat', surfShack: 'stall', marketStall: 'stall', tikiTorch: 'torch', coral: 'coral', sponge: 'coral', seaRock: 'cliff', tunnelRib: 'rib', paradiseIsland: 'island', shell: 'starfish', sunkenStatue: 'statue' }[n] || 'rock'), falls: [], lights: [] };
      const put = (n, o, list, q = {}) => { const e = env(n, o); return C.inst(e.geo, list, { mat: e.mat, name: n, ...q }); };
      const tideFx = [], T3 = C.THREE, rk = (r, sd) => { const g = new T3.IcosahedronGeometry(r, 1), P = g.attributes.position, v = new V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = 1 + .3 * (C.noise(v.x / r * 1.7 + sd * 7 + 9, v.y / r * 1.7 + v.z / r * 1.3 + sd) - .5); P.setXYZ(i, v.x * n, v.y * n, v.z * n); } g.computeVertexNormals(); return g; };
      /* ---- terra: villaggio a ovest, spiaggia, promontorio della grotta, banco del galeone, isola del faro ---- */
      const DV = (x, z) => { let d = 1e9; for (let i = at.scesa; i <= at.riva; i++) { const a = pts[i], b = pts[i + 1], ex = b[0] - a[0], ez = b[2] - a[2], k = C.clamp(((x - a[0]) * ex + (z - a[2]) * ez) / (ex * ex + ez * ez), 0, 1); d = Math.min(d, Math.hypot(x - a[0] - ex * k, z - a[2] - ez * k)); } return d; };
      C.terrain({
        x0: -360, z0: -330, x1: 1010, z1: 760, cell: 10, min: -29, pat: 'sand', bank: .85,
        h: (x, z) => {
          let y = -9 - 23 * sm(560, 740, x) - 14 * sm(-60, -260, z) * sm(40, 160, x);
          y = Math.max(y, C.lerp(2.6, -8, sm(16, 78, DV(x, z))));
          const w = sm(-22, -130, x) * (1 - sm(560, 700, z)), n = sm(400, 520, z + (x < 60 ? 0 : (x - 60) * -.18)) * (1 - sm(250, 420, x));
          y = Math.max(y, -6 + w * (12 + 74 * ridge(x, z, .0085) * sm(-70, -230, x) + 10 * fbm(x, z, .02)));
          y = Math.max(y, -6 + n * (11 + 66 * ridge(x + 40, z, .009) * sm(440, 600, z) + 8 * fbm(x, z, .02)));
          y = Math.max(y, -9 + 64 * bell(x, z, 494, 184, 40) * (.75 + .45 * ridge(x, z, .02)));
          y = Math.max(y, -9 + 11.4 * bell(x, z, 556, 68, 72)); y = Math.max(y, -9 + 8.4 * bell(x, z, 388, 300, 52));
          y = Math.max(y, 3 - 26 * sm(58, 104, Math.hypot(x - FX, z - FZ)));
          return y + 1.6 * fbm(x, z, .05);
        },
        col: (x, z, y, s) => y < -14 ? (fbm(x, z, .03) > .5 ? 0x5fa8a0 : 0x7fc0a8) : y < 4.4 ? (y < -2 ? 0xe0cc92 : y < 1.2 ? 0xeacf98 : 0xffe6ae) : s > .95 ? 0xb08a70 : s > .7 ? 0xc8a078 : y > 48 ? 0x9bd86e : fbm(x, z, .02) > .52 ? 0x57b64c : 0x74c654
      });
      yield;
      /* ---- 1. villaggio sulle palafitte ---- */
      C.section('villaggio', U('port2', .6), U('scesa', .8), 260, () => {
        const h = [[], [], [], []], z0 = [-122, -84, -46, -8, 30, 68]; z0.forEach((z, j) => { for (const sd of [-1, 1]) { if (sd > 0 && z > 66) continue; const d = 19 + ((j * 7 + (sd > 0 ? 3 : 0)) % 4) * 2.4; h[(j + (sd > 0 ? 1 : 0)) % 3].push(C.q(sd * d, 4.4 + ((j * 5) % 3) * .7, z, 1.18, -sd * Math.PI / 2 + ((j * 13) % 5 - 2) * .08)); } });
        h.forEach((q, v) => put('stiltHouse', { v }, q, { name: 'palafitte', cell: 900 }));
        C.inst(lib('hut'), C.scatter({ n: 18, a: U('pl1'), b: U('sp2'), r: [34, 170], rad: 5, h: 9, sc: [1.2, 2], min: 5, slope: .75, gap: 15, tint: [0xffffff, 0xffc8a8, 0xbfe8ff, 0xfff0a8, 0xffb8d0], blob: 1.1 }), { name: 'casette', cell: 900 });
        put('marketStall', { v: 0 }, [C.q(14.6, 6, -58, 1, -Math.PI / 2), C.q(-14.6, 6, 27, 1, Math.PI / 2)], { name: 'banchi' }); 
        const post = new C.Geo().add(C.gC(.3, .38, 13, 8), 0x8a5a38, { t: [0, -2.6, 0] }).add(C.gT(.42, .09, 5, 10), 0xf0e0b8, { r: [1.57, 0, 0], t: [0, 2.6, 0] }).add(C.gK(.42, .5, 8), 0xffc25a, { t: [0, 4.1, 0] }).ao(-9, -2, .5);
        C.inst(post, C.along(U('att', .1), U('scesa', .5), 13, { x: 1, up: 1, rad: .7 }), { name: 'pali', cell: 700 });
        /* festoni di bandierine e lanterne sopra il molo */
        const fest = new C.Geo(), cl = [0xff5f6a, 0xffd23a, 0x3fc8c0, 0xffffff, 0xff9a4a]; for (let i = 0; i <= 14; i++) { const x = -13 + i * 26 / 14, y = 9.4 - 2 * Math.sin(Math.PI * i / 14); if (i < 14) { const x2 = x + 26 / 14, y2 = 9.4 - 2 * Math.sin(Math.PI * (i + 1) / 14); fest.add(C.sweep([[x, y, 0], [x2, y2, 0]], .05, 4), 0xfff0d0); fest.add(C.plate([[-.62, 0], [.62, 0], [0, -1.35]], .05), cl[i % 5], { t: [(x + x2) / 2, (y + y2) / 2 - .05, 0], glow: .45 }); } if (i % 3 === 1) fest.add(C.gS(.3, 8, 6), 0xffd87a, { t: [x, y - .4, 0], glow: 1.5 }); }
        for (const s of [-1, 1]) fest.add(C.gC(.2, .28, 11.5, 7), 0x8a5a38, { t: [s * 13, 4.2, 0] });
        C.inst(fest, C.along(U('att', .3), U('molo2', .05), 34, { x: 'mid', up: 1 }), { name: 'festoni', cell: 900 });
        put('rowboat', { v: 0 }, [C.q(33, 0, -30, 1.4, .4), C.q(40, 0, 52, 1.3, 2), C.q(28, 0, 98, 1.3, 1.1)], { mat: { anim: 'float', amp: .6 }, name: 'barche' }); put('rowboat', { v: 2 }, [C.q(36, 0, 8, 1.3, 2.6), C.q(46, 0, -80, 1.4, 1)], { mat: { anim: 'float', amp: .6 }, name: 'barche' });
      });
      C.section('case del canale', U('molo2'), U('riva'), 130, () => { [[86, 150, 0], [28, 212, 1], [100, 214, 0], [128, 300, 1]].forEach(([x, z, v], j) => put('stiltHouse', { v }, [C.q(x, 3.4, z, 1.15, x > 60 ? -1.4 : 1.7)], { name: 'palafitte' }));
        const k = C.main.kids[0]; C.inst(new C.Geo().add(C.gC(.26, .34, 9, 7), 0x7a4c30, { t: [0, 1, 0] }).add(C.gK(.4, .5, 7), 0xffc25a, { t: [0, 5.8, 0], glow: .8 }), C.along(.2, .86, 16, { path: k, x: 1.8, up: 1, rad: 1.4 }), { name: 'briccole' }); put('rowboat', { v: 1 }, C.along(.28, .84, 46, { path: k, x: 6, side: 'alt', up: 1, sc: 1.2 }), { mat: { anim: 'float', amp: .4 }, name: 'barche' }); });
      yield;
      /* ---- 2. spiaggia: isole di palme e ombrelloni che dividono la sabbia in linee ---- */
      C.section('spiaggia', U('scesa'), U('riva', .6), 170, () => {
        for (const v of [0, 2]) C.scatter({ n: 9, a: U('scesa', .2), b: U('riva', .3), r: [2.5, 46], geo: env('palm', { v }).geo, mat: 'foliage', rad: 2, h: 11, sc: [1.2, 1.7], min: 1, slope: .8, gap: 8, blob: .9, cell: 1600, name: 'palme' });
        for (const v of [0, 2]) put('umbrella', { v }, C.scatter({ n: 11, a: U('sp1', -.2), b: U('riva', -.2), r: [1.5, 15], rad: 2.4, h: 4, min: .8, slope: .5, gap: 6, sc: [1.1, 1.4] }), { name: 'ombrelloni', cell: 1600 });
        put('surfShack', {}, [{ m: C.frame(S(U('sp1', .5)), 27, .2, { up: 1, ry: -Math.PI / 2, sc: 1.3 }) }, { m: C.frame(S(U('sp3')), 29, .4, { up: 1, ry: -Math.PI / 2, sc: 1.3 }) }], { name: 'chioschi' });
        const board = new C.Geo().add(C.plate([[0, -2.1], [.5, -1.4], [.62, 0], [.42, 1.5], [0, 2.2], [-.42, 1.5], [-.62, 0], [-.5, -1.4]], .16, .05), 0xffffff, { t: [0, 1.7, 0] }).add(C.gB(.14, 4, .2), 0xff5a4a, { t: [0, 1.7, 0] }); C.inst(board, C.along(U('sp1'), U('riva'), 21, { x: 2, up: 1, side: 'alt', c: j => [0xffe07a, 0x7ae0e8, 0xff9aa8, 0xffffff][j % 4], ry: j => j * .7, rz: j => (j % 3 - 1) * .12 }), { name: 'tavole' });
        const tr = env('tikiTorch').geo; C.inst(tr, C.along(U('scesa', .5), U('riva', .3), 17, { x: 1.1, up: 1, sc: 1.25 }), { mat: 'creature', name: 'torce' });
        C.scatter({ n: 70, a: U('scesa'), b: U('riva'), r: [3, 60], geo: [lib('fern'), lib('bush', { flower: 0xff7ab0 }), lib('grass', { r: 1 })], mat: 'foliage', cell: 600, far: 190, rad: 1.3, h: 2, min: 3, slope: .9, name: 'cespugli' });
        put('shell', { v: 0 }, C.scatter({ n: 14, a: U('sp1'), b: U('riva'), r: [1, 10], rad: 1, h: 1, min: .6, sc: [1.2, 2.4] }), { name: 'conchiglie' });
      });
      C.scatter({ n: 30, a: U('pl2'), b: U('riva'), r: [40, 260], pow: 1, geo: [lib('palm', { seed: 1 }), lib('tree'), lib('tree', { seed: 4, c: 0x3f9a4a, c2: 0xb0d84f })], mat: 'foliage', rad: 3, h: 12, sc: [1, 1.9], min: 6, slope: 1, gap: 9, cell: 420, far: 520, name: 'bosco' });
      if (L) L.actor(C, 'crab', { n: 3, r: 2.6, hgt: 3, hit: 'bounce', sound: 'crab', at(i, t, o) { o.s = S(U('sp1', .55 + i * .72)); const p = ((t / 9 + i * .37) % 1) * 2, k = p < 1 ? p : 2 - p; o.x = -13 + 26 * C.smooth(k); o.ry = .2 * Math.sin(t); o.sc = 1.5; } });
      yield;
      /* ---- 3. mare aperto ---- */
      C.section('largo', U('riva'), U('nave0'), 300, () => {
        const bo = new C.Geo().add(C.lathe([[0, -.5], [.9, -.2], [1, .3], [.5, .7], [.22, 2.2], [0, 2.3]], 7), 0xff5a4a).add(C.gS(.34, 6, 4), 0xffe07a, { t: [0, 2.6, 0], glow: 1.3 }); C.inst(bo, C.along(U('riva', .45), U('nave0', -.3), 21, { x: .8, up: 1, rad: .6 }), { mat: { anim: 'float', amp: 1 }, name: 'boe', pass: true, cell: 1600 });
        for (const [r, v] of [[8, 0], [10, 1]]) put('seaRock', { r, v }, C.scatter({ n: 4, a: U('riva', .7), b: U('m6'), r: [16, 95], side: 1, rad: r + 2, h: 12, y: () => -1.4, gap: 30, sc: [1.2, 2.5] }).concat(C.scatter({ n: 2, a: U('m1', .5), b: U('m4', .4), r: [20, 60], side: -1, rad: r + 2, h: 12, y: () => -1.2, gap: 30, sc: [.6, 1.1], where: (x, z) => Math.hypot(x - 392, z - 310) > 60 ? 1 : 0 })), { name: 'faraglioni', cell: 900 });
        put('seaRock', { r: 10, v: 1 }, [C.q(372, -1.5, 40, 2.4, 1), C.q(418, -1.5, 5, 1.8, 2.4), C.q(330, -1.5, 90, 1.6, 4)], { name: 'faraglioni', cell: 1600 });
        /* arco di roccia: segna la grande curva da lontano */
        const ar = new C.Geo(); for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12, q = 5.2 + (i * 7 % 4) * .9 + (i < 2 || i > 10 ? 3.5 : 0); ar.add(rk(q, i * 1.3), i % 2 ? 0xa88a78 : 0x957868, { t: [Math.cos(a) * 25, Math.sin(a) * 25 - 2, (i % 3 - 1) * 1.6] }); if (i > 2 && i < 10) ar.add(rk(q * .72, i), 0x66b84e, { s: [1.2, .5, 1.2], t: [Math.cos(a) * 28, Math.sin(a) * 28 + .8, 0] }); } C.inst(ar, [{ m: C.frame(S(U('m2', .35)), 0, 0, { up: 1 }) }, { m: C.frame(S(U('m4', -.35)), 0, 0, { up: 1, sc: [1.15, 1.35, 1.1] }) }], { mat: 'rock', name: 'arco', far: 1200 });
        put('rowboat', { v: 2 }, [C.q(215, 0, 460, 1.6, 1), C.q(300, 0, 480, 1.5, 2.2)], { mat: { anim: 'float', amp: 1 }, name: 'barche' });
        const sail = new C.Geo().merge(new C.Geo().add(rk(1, 2), 0xffffff, { s: [1.5, .7, 4.4] })).add(C.gC(.12, .16, 11, 6), 0x8a5a38, { t: [0, 5.5, .4] }).add(C.plate([[0, 0], [5, .4], [0, 9.4]], .08), 0xffffff, { r: [0, -1.57, 0], t: [0, 1.4, .2] }).add(C.plate([[0, 0], [-3.4, .4], [0, 8]], .08), 0xff6a5a, { r: [0, -1.57, 0], t: [0, 1.6, .7] });
        C.move({ geo: sail, n: 5, name: 'vele', far: 900, pass: true, mat: 'float', at(i, t, o) { const a = t * .02 + i * 1.3; o.wx = 300 + Math.cos(a) * 280; o.wz = 560 + Math.sin(a) * 90; o.wy = .2; o.ry = -a; o.sc = 1.5; } });
        if (L) L.move(C, 'gull', { n: 5, pass: true, at(i, t, o) { const a = t * .35 + i * .7, r = 26 + i * 5; o.st = 4; o.k = (t * 1.1 + i * .3) % 1; o.wx = 300 + i * 24 + Math.cos(a) * r; o.wz = 380 - i * 18 + Math.sin(a) * r; o.wy = 13 + (i % 4) * 4 + Math.sin(t * .8 + i) * 1.5; o.ry = -a; o.sc = 1.5; } });
      });
      if (L) L.actor(C, 'turtle', { n: 3, r: 2.8, hgt: 1.8, hit: 'launch', tell: { k: 'ring', c: 0x5affc0 }, at(i, t, o) { o.s = S(U('m1', .85 + i * 1.15)); o.x = Math.sin(t * .4 + i * 1.9) * 7.5; o.h = .1; o.ry = Math.cos(t * .4 + i * 1.9) > 0 ? Math.PI / 2 : -Math.PI / 2; o.sc = 1.35; } });
      /* la lingua di sabbia: sale dal mare quando la marea scende */
      C.section('secca', U('m1', -.2), U('m6', .6), 330, q => {
        const k = C.main.kids[1], sand = new C.Geo(); for (let i = 0; i < 26; i++) sand.add(rk(1, i), i % 2 ? 0xf0d79c : 0xe6c98c, { s: [15 + (i * 5 % 6), 2.1, 13], t: C.pos(k.len * (.1 + .8 * i / 25), 0, -2.5, k).toArray() }); C.one(sand, { mat: 'sand', name: 'secca', pass: true });
        const rib = new C.Geo(); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) rib.add(C.sweep([[0, -.8, i * 2.1], [s * 3.2, .4, i * 2.1], [s * 4, 3.4, i * 2.1], [s * 3.1, 5.6 - Math.abs(i - 3) * .5, i * 2.1]], .34, 6), i % 2 ? 0x8a6a50 : 0x74563f); rib.add(C.sweep([[0, -.6, -2], [0, -.9, 6], [0, .4, 15]], .5, 6), 0x5f4634);
        C.inst(rib, C.along(.5, .8, 50, { path: k, x: 11, side: 'alt', up: 1, ry: j => .5 + j }), { name: 'relitti' }); C.inst(lib('chest'), C.along(.3, .8, 50, { path: k, x: 3, side: 'alt', up: 1, sc: 1.5, ry: j => j * 2 }), { name: 'forzieri' }); C.inst(lib('coral', { kind: 1, c: 0xff8a5a }), C.along(.15, .88, 26, { path: k, x: 4, side: 'alt', up: 1, sc: 1.3 }), { name: 'coralli' });
        tideFx.push(q.g || C.group());
      });
      yield;
      /* ---- scogliera con la cascata e la grotta ---- */
      C.section('scogliera', U('m3', .6), U('nave1'), 300, () => {
        const k = C.main.kids[2]; C.room({ path: k, a: 0, b: 1, kind: 'cave', pad: 1.8, h: 9, portal: false, col: 0x4a7a80, col2: 0x3a5a78 });
        const G = C.along(.3, .72, 9, { path: k, x: .7, h: -.3, side: 'alt', rad: 0, ry: j => j * 2 }); C.inst(lib('gems', { h: 2.6, c: 0x4affd8, c2: 0x7ab8ff }), G, { name: 'cristalli', pass: true, cell: 1600 }); C.glow(G.map(q => ({ p: new V3().setFromMatrixPosition(q.m).add(new V3(0, 1.6, 0)), r: 5, c: 0x3fe8d0 })), .5);
        const j = k.join, s = S(U('m4', .02)); C.scatter({ n: 24, a: U('m4', -.3), b: U('m6', .7), side: 1, r: [6, 60], geo: [lib('palm', { seed: 1 }), lib('bush', { flower: 0xffc04a }), lib('fern')], mat: 'foliage', rad: 1.6, h: 8, min: 5, gap: 5, cell: 900, name: 'verde' });
        const top = C.pos(s + 52, 21, 0), nx = C.pos(s + 52, 0, 0), fy = Math.atan2(nx.x - top.x, nx.z - top.z); C.fall([{ x: top.x, y: 25, z: top.z, w: 11, h: 20, ry: fy }, { x: top.x + 7, y: 38, z: top.z + 1, w: 7, h: 16, ry: fy }], { c: 0xffffff, c2: 0x8fe4f0 });
        C.clue('drops', s + 26, 14, 1); if (L) L.place(C, 'gull', [{ m: C.frame(s + 20, 19, 1.5, { up: 1, sc: 1.4 }) }], { group: { add: m => C.add(m) } });
        put('seaRock', { r: 4, v: 1 }, [{ m: C.frame(s + 18, 21, -.6, { up: 1 }) }], { name: 'scoglio' });
      });
      yield;
      /* ---- 4. galeone: stiva, oblo rotto, cannone ---- */
      const sN = S(U('nave1'));
      C.section('galeone', U('m5'), U('t1'), 620, () => {
        const e = env('galleon', {}), g0 = e.geo, P0 = g0.attributes.position, ix = [], g = g0.clone(); /* apre l'oblo rotto quanto basta per passare */
        if (g0.index) { for (let i = 0; i < g0.index.count; i += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { const v = g0.index.getX(i + k); x += P0.getX(v) / 3; y += P0.getY(v) / 3; z += P0.getZ(v) / 3; } if (x > 5.4 && z > .5 && z < 17 && y > -.6 && y < 6.4) continue; for (let k = 0; k < 3; k++) ix.push(g0.index.getX(i + k)); } g.setIndex(ix); }
        C.one(g, { m: C.frame(sN, 0, -.15, { ry: Math.PI, sc: [1.25, 1.2, 1.2] }), mat: e.mat, name: 'galeone', far: 1400 });
        C.glow(C.along(U('nave1', -.42), U('nave1', .42), 11, { x: .6, h: 6 }).map(q => ({ p: new V3().setFromMatrixPosition(q.m), r: 5, c: 0xffa848 })), .5); C.pool(C.along(U('nave1', -.42), U('nave1', .42), 11, { x: -2 }).map(q => ({ s: q.s, x: q.sd * 4, r: 5, c: 0xffa040 })), .25);
        C.beam([[-9, -2], [3, 3], [13, -1]].map(([d, x]) => ({ p: C.pos(sN + d, x, 13), h: 14, r: 3, c: 0xfff0b8, rz: .2 })), .35);
      });
      C.section('cannone', U('nave0'), U('t1'), 170, () => {
        const c = new C.Geo(), prof = [[9, 0], [11.4, .6], [11.4, 3], [10.2, 4], [9.8, 12], [10.4, 13], [10, 14], [9.7, 24], [11.8, 27], [11.8, 29], [9, 29], [8.7, 4], [8.8, 0]]; c.add(C.lathe(prof, 26), 0xc08a3a, { r: [Math.PI / 2, 0, 0], t: [0, 2.2, 0] }).add(C.gT(10.9, .5, 8, 30), 0xffd87a, { t: [0, 2.2, 13] }).add(C.gT(10.6, .5, 8, 30), 0x4af0dc, { t: [0, 2.2, 28.6], glow: 1.1 });
        for (const s of [-1, 1]) { c.add(C.gC(5.2, 5.2, 1.6, 18), 0x7a4c30, { r: [0, 0, 1.57], t: [s * 13, 0, 9] }).add(C.gT(5, .5, 6, 20), 0x3a3a48, { r: [0, 1.57, 0], t: [s * 13.9, 0, 9] }).add(C.gC(1, 1, 2.6, 10), 0xffc84a, { r: [0, 0, 1.57], t: [s * 13.6, 0, 9] }); }
        C.one(c, { m: C.frame(sN + 33, 0, 0, { ry: Math.PI }), name: 'cannone', pass: true });
        C.scatter({ n: 26, a: U('nave0', -.4), b: U('nave2', .5), r: [9, 50], geo: [lib('barrel'), lib('crate', { s: 1.6 }), lib('chest')], rad: 1.6, h: 2, min: -.4, gap: 4, sc: [1, 1.5], name: 'casse' }); C.scatter({ n: 10, a: U('nave0', -.6), b: U('nave2', .7), r: [12, 60], geo: env('palm', { v: 0 }).geo, mat: 'foliage', rad: 2, h: 11, min: -.2, gap: 8, sc: [1, 1.5], name: 'palme' });
      });
      yield;
      /* ---- 5. tunnel sotto il mare ---- */
      const Ta = U('tuffo', .3), Tb = U('t7', .3);
      C.section('tunnel', Ta, Tb, 210, () => {
        const rb = env('tunnelRib', {}).geo; C.inst(rb, C.along(Ta, Tb, 26, { x: 'mid', sc: 1 }).map(q => { const k = (C.main.hwAt(q.s) + 3) / 13; q.m.scale(new V3(k, 1.06, 1)); return q; }), { name: 'costole', pass: true, far: 190, cell: 190 });
        const bot = (x, z) => { const y = C.H(x, z); return y == null ? -34 : y; };
        for (const [v, c] of [[0, 0xff6a7a], [2, 0xffb03a], [4, 0xa86aff], [6, 0x4ad8c8]]) put('coral', { v, c, h: 0 }, C.along(U('t1', .2), U('t6', .6), 46, { x: 7 + v * .5, h: j => -1.6 + (j % 3) * .5, off: v * 5.7, side: 'alt', up: 1, sc: j => 1.9 + (j * 7 % 5) * .4, ry: j => j * 1.7 }), { name: 'coralli', mat: 'foliage', far: 120, cell: 200 });
        C.scatter({ n: 90, a: U('t1', .3), b: Tb, r: [6, 60], geo: [lib('seaweed', { h: 9 }), lib('coral', { c: 0xff7ab0 }), lib('coral', { kind: 1, c: 0xffc04a }), lib('coral', { c: 0x5ad0ff, seed: 3 })], y: bot, max: -5, rad: 2.5, h: 8, sc: [1.6, 3.6], gap: 5, far: 190, name: 'fondale' });
        put('sunkenStatue', {}, [{ m: C.frame(S(U('t2', .6)), -26, -5, { up: 1, ry: 1.2, sc: 2.6 }) }, { m: C.frame(S(U('t5', .2)), 25, -4, { up: 1, ry: -1.2, sc: 2.2 }) }], { name: 'statue' });
        C.beam(C.along(U('t1'), Tb, 30, { x: 14, h: 30, side: 'alt' }).map(q => ({ p: new V3().setFromMatrixPosition(q.m), h: 42, r: 6, c: 0xa0f4ff, rz: .2 })), .1);
        if (L) {
          const sch = (n, u, x, h, o) => L.school(C, n, { at: C.pos(S(u), x, h), n: 11, r: 11, h: 7, sc: 1.5, ...o }); sch('fish1', U('t1', .7), -22, 6, { tint: [0xffb03a, 0xffe07a] }); sch('fish2', U('t2', .5), 24, 7, { tint: [0x5ad0ff, 0x8af0e0] }); sch('fish3', U('t3', .3), 22, 9, { n: 14, r: 14, tint: [0xff7ab0, 0xffffff] }); sch('fish1', U('t4', .5), -24, 7, { tint: [0x9affd8, 0xffe04a] }); sch('fish3', U('t5', .5), 23, 6, { n: 14, tint: [0xffa04a, 0xff6a6a] });
          const W0 = C.pos(S(U('t3', .5)), 0, 0); L.move(C, 'whale', { n: 1, far: 700, pass: true, at(i, t, o) { const a = t * .13; o.wx = W0.x + Math.sin(a) * 36; o.wz = W0.z + Math.cos(a) * 88; o.wy = W0.y + 25 + Math.sin(t * .35) * 2; o.ry = a + Math.PI / 2; o.sc = 1.7; } });
          L.move(C, 'turtle', { n: 2, pass: true, at(i, t, o) { const a = t * .16 + i * 2.1; o.s = S(U('t2', .2)) + ((t * 4 + i * 60) % 260); o.x = (i % 2 ? 1 : -1) * (17 + 3 * Math.sin(a)); o.h = 8 + 3 * Math.sin(a * 1.7); o.ry = Math.PI; o.sc = 1.6; } });
          /* il pesce stella entra sempre nello stesso varco */
          const k = C.main.kids[4]; L.move(C, 'sentinel', { n: 1, pass: true, at(i, t, o) { const q = (t % 7) / 7; o.path = k; o.s = 4 + q * (k.len * .4); o.h = 2.6 + Math.sin(t * 2) * .4; o.ry = Math.PI; o.sc = 1.1; o.st = q < .2 ? 2 : 0; o.k = q / .2; } });
        }
        const k = C.main.kids[4]; C.room({ path: k, a: 0, b: 1, kind: 'cave', pad: 1.8, h: 9, portal: false, col: 0x2f7a8a, col2: 0x3a5aa0 }); const G = C.along(.28, .72, 10, { path: k, x: .9, side: 'alt', rad: 0, ry: j => j }); C.inst(lib('coral', { c: 0xff7ad0, kind: 1 }), G, { name: 'coralli' }); C.glow(G.map(q => ({ p: new V3().setFromMatrixPosition(q.m).add(new V3(0, 1.5, 0)), r: 4.5, c: 0xff7ad0 })), .5);
        /* falsi ciuffi d'alga, uguali a quello vero */
        for (const [a, sd] of [['t2', 1], ['t3', 1], ['t5', -1]]) C.curtain({ a: U(a), b: U(a, .22), side: sd, x: 1.4, type: 'waterfall', h: 7, c: 0xd8fff6, c2: 0x2ab0c0 });
      });
      yield;
      /* ---- 6. faro ---- */
      { const e = env('lighthouse', { r: 26, h: 60 }); C.one(e.geo, { pos: [FX, FY, FZ], ry: Math.PI / 4, mat: e.mat, name: 'faro', far: 2400 }); C.glow([{ p: [FX, FY + 67, FZ], r: 34, c: 0xffe08a }], .7);
      }
      C.section('dentro il faro', U('t7'), U('volo1'), 90, () => {
        const col = new C.Geo().add(C.gC(6.2, 7.6, 50, 14), 0xe8d0a8, { t: [0, 25, 0] }); for (let i = 0; i < 9; i++) col.add(C.gT(7.6 - i * .15, .5, 6, 20), i % 2 ? 0xf0584a : 0x2fb0c0, { r: [1.57, 0, 0], t: [0, 3 + i * 5.6, 0] }); C.one(col, { pos: [FX, FY, FZ], mat: 'stone', name: 'colonna' });
        const P = C.along(U('porta2', .4), U('spiF', .3), 13, { x: .2, h: 6.3, face: 'road', rad: 0 }).filter(q => q.sd * 1 !== 0); C.inst(lib('lantern'), P, { name: 'lanterne' }); C.glow(P.map(q => ({ p: new V3().setFromMatrixPosition(q.m), r: 4.5, c: 0xffb84a })), .5);
        /* fresco: fasce di pesci dipinti che salgono con te */
        const fr = new C.Geo(); for (let i = 0; i < 60; i++) { const a = i * .74, y = 6 + i * .72, r = 25.4 - y * .085, m = i % 3, c = [0x2fb0c0, 0xf0584a, 0xffc23a][m]; fr.add(C.plate([[-1.7, 0], [-.6, .9], [.8, .7], [1.5, 0], [2.3, .8], [2.3, -.8], [1.5, 0], [.8, -.7], [-.6, -.9]], .12), c, { r: [0, -a - Math.PI / 2, 0], t: [Math.cos(a) * r, y, Math.sin(a) * r], glow: .5 }); } C.one(fr, { pos: [FX, FY, FZ], name: 'affreschi', pass: true });
      });
      C.section('isola del faro', U('t6'), U('volo2'), 420, () => { C.scatter({ n: 26, a: U('t7'), b: U('porta2'), r: [4, 50], geo: [lib('palm', { seed: 1 }), lib('bush', { flower: 0xff7ab0 }), lib('grass', { r: 1.2 })], mat: 'foliage', rad: 1.6, h: 8, min: .6, gap: 5, name: 'verde' }); put('tikiTorch', {}, C.along(U('t7', .4), U('porta', .7), 11, { x: 1, up: 1, sc: 1.3 }), { name: 'torce', mat: 'creature' }); });
      yield;
      /* ---- 7. voli ---- */
      C.section('cielo', U('spiF'), U('att'), 420, () => { C.inst(lib('cloud', { r: 10 }), C.scatter({ n: 12, a: U('balzo', .3), b: U('port1', -.1), r: [6, 90], rad: 13, h: 9, y: (x, z, y) => y + rnd() * 30 - 14, gap: 24, sc: [.7, 1.6] }).concat(C.scatter({ n: 8, a: U('port2', .3), b: U('pl2'), r: [6, 80], rad: 13, h: 9, y: (x, z, y) => y + rnd() * 26 - 8, gap: 24, sc: [.6, 1.2] })), { mat: 'bob', name: 'nuvole', cell: 900 }); C.inst(lib('balloon'), C.scatter({ n: 6, a: U('volo1'), b: U('port1', -.2), r: [8, 46], rad: 7, h: 15, y: (x, z, y) => y - 4 + rnd() * 18, gap: 26 }), { mat: 'bob', name: 'mongolfiere', cell: 900 }); });
      if (L) L.move(C, 'gull', { n: 6, pass: true, far: 420, at(i, t, o) { o.st = 4; o.k = (t * 1.2 + i * .37) % 1; o.s = S(U('balzo', .3)) + ((t * 22 + i * 9) % 260); o.x = (i % 2 ? 1 : -1) * (6 + Math.abs(i - 5) * 2.4); o.h = 13 + Math.sin(t + i) * 2; o.ry = Math.PI; o.sc = 1.5; } });
      yield;
      /* ---- 8. giardino sospeso ---- */
      C.dimension('giardino', { portal: 0xffd36a, pal: { top: 0x5a6ae0, mid: 0xffa8c0, hor: 0xffe6a0, sun: 0xfff6c8, fog: 0xffd8b4, light: 0xffe2a0, hemi: 0xffd0e0, ground: 0xb0c878, rim: 0xfff0b0 }, near: 90, far: 900, light: 1.1, fogY: -1e4 }, () => {
        const g0 = U('port1', .3), g1 = U('port2', -.4);
        const isle = new C.Geo(), lawn = [], tp = new T3.CylinderGeometry(33, 31, 1.6, 30, 1), tP = tp.attributes.position; for (let i = 0; i < tP.count; i++) { const a = Math.atan2(tP.getZ(i), tP.getX(i)), k = 1 + .1 * Math.sin(a * 3) + .06 * Math.sin(a * 7 + 1); tP.setX(i, tP.getX(i) * k); tP.setZ(i, tP.getZ(i) * k); } tp.computeVertexNormals(); isle.add(tp, 0x86d85c, { t: [0, -.8, 0] });
        for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 6 + (i * 13 % 25); isle.add(C.gS(1, 6, 3), i % 2 ? 0x9ce868 : 0x74cc50, { s: [2.6 + i % 3, .5, 2.2 + i % 4], t: [Math.cos(a) * r, -.1, Math.sin(a) * r] }); } for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; isle.add(rk(9, i), i % 2 ? 0xd49e74 : 0xc08a68, { s: [1, 1.5, 1], t: [Math.cos(a) * 23, -19 - (i % 3) * 2, Math.sin(a) * 23] }); if (i < 7) isle.add(rk(11, i + 20), 0xb88464, { s: [1, 1.7, 1], t: [Math.cos(a * 2.3) * 11, -30 - (i % 3) * 5, Math.sin(a * 2.3) * 11] }); }
        C.along(g0, g1, 78, { x: 'mid', up: 1 }).forEach((q, j) => { lawn.push(C.q(...C.pos(q.s, 0, -1.7).toArray(), [1 + (j % 3) * .12, 1, 1.12 - (j % 2) * .14], j * 1.9)); }); C.inst(isle, lawn, { name: 'isola', pass: true, far: 500, cell: 300 });
        const far = C.scatter({ n: 6, a: g0, b: g1, r: [44, 150], pow: 1, rad: 24, h: 26, y: (x, z, y) => y - 26 + rnd() * 62, gap: 62, sc: [1, 1.9] }); [0, 1].forEach(v => { const e = env('paradiseIsland', { r: 14, v }), l = far.filter((_, i) => i % 2 === v); C.inst(e.geo, l, { mat: e.mat, name: 'isolette', far: 460, cell: 900 }); const F = []; for (const q of l) for (const f of e.falls || []) { const a = new V3(...(f.p || [f.x, f.y, f.z])).applyMatrix4(q.m), sc = q.m.getMaxScaleOnAxis(), ry = Math.atan2(q.m.elements[8], q.m.elements[0]); F.push({ x: a.x, y: a.y, z: a.z, w: (f.w || 3) * sc, h: (f.h || 20) * sc, ry: (f.ry || 0) + ry }); } if (F.length) C.fall(F, { c: 0xffffff, c2: 0x9ae8f8 }); });
        for (const [c, v, n, h] of [[0xff6aa8, 0, 7, 12], [0xffc23a, 1, 6, 9], [0x9a7aff, 2, 6, 14]]) { const e = env('giantFlower', { h, c, v }); C.scatter({ n, a: g0, b: g1, r: [3.5, 14], rad: 3, h, y: (x, z, y) => y - 1.6, gap: 11, sc: [.8, 1.35], geo: e.geo, mat: 'foliage', name: 'fiori giganti', cell: 900 }); }
        C.scatter({ n: 110, a: g0, b: g1, r: [1, 15], geo: [lib('flower', { h: 1.6, c: 0xff7ac8 }), lib('flower', { h: 1.3, c: 0xffe04a }), lib('grass', { r: 1.1 })], mat: 'foliage', rad: 1, h: 2, y: (x, z, y) => y - 1.2, cell: 500, far: 190, name: 'prato' });
        /* archi di petali: scandiscono il giro */
        const pa = new C.Geo(); for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pa.add(C.gS(1, 8, 6), 0x5fb85a, { s: [1, 1.7, 1], r: [0, 0, a], t: [Math.cos(a) * 15.5, Math.sin(a) * 14 - 1, 0] }); if (i % 2) for (let j = 0; j < 5; j++) pa.add(C.gS(1, 7, 5), [0xff8ac0, 0xffd86a, 0xffffff, 0xb89aff][(i >> 1) % 4], { s: [.9, 1.5, .4], r: [0, 0, j * 1.257], t: [Math.cos(a) * 15.5 - Math.sin(j * 1.257) * 1.3, Math.sin(a) * 14 - 1 + Math.cos(j * 1.257) * 1.3, 1.2], glow: .12 }); }
        C.inst(pa, C.along(U('par1', .1), g1, 74, { x: 'mid', up: 1 }).map(q => { const k = (C.main.hwAt(q.s) + 4.5) / 15; q.m.scale(new V3(k, 1.05, 1)); return q; }), { name: 'archi di fiori', cell: 900 });
        C.inst(lib('cloud', { r: 14 }), C.scatter({ n: 13, a: g0, b: g1, r: [10, 260], pow: 1, rad: 10, h: 6, y: (x, z, y) => y - 46 - rnd() * 16, gap: 30, sc: [1.4, 3] }), { mat: 'bob', name: 'mare di nuvole', cell: 900 });
        if (L) { L.move(C, 'gull', { n: 8, pass: true, at(i, t, o) { const a = t * .3 + i * .8; o.st = 4; o.k = (t + i * .3) % 1; o.s = S(U('par3')); o.x = Math.cos(a) * (24 + i * 3); o.h = 16 + i + 3 * Math.sin(a * 2); o.ry = -a; o.sc = 1.4; } }); }
      });
      const tr = new C.Geo(); for (let j = 0; j < 8; j++) tr.add(C.gS(1, 9, 6), j % 2 ? 0xff7ab8 : 0xffa0d0, { s: [1.1, .3, 2], r: [0, j * .785, 0], t: [Math.sin(j * .785) * 1.9, .45, Math.cos(j * .785) * 1.9] }); tr.add(C.gS(1.4, 12, 7), 0xffd84a, { s: [1, .5, 1], t: [0, .6, 0], glow: .5 });
      C.actor({ name: 'fiore molla', geo: tr, n: 3, r: 2.9, hgt: 1.6, hit: 'launch', tell: { k: 'ring', c: 0xffe07a }, at(i, t, o) { o.s = S([U('par1', .7), U('par3', .5), U('par5', .5)][i]); o.x = [4, -5, 3][i]; o.sc = 1 + .06 * Math.sin(t * 3 + i); } });
      /* ---- marea: 0 alta, 1 bassa. Segue il giro di chi si guarda ---- */
      let tide = -1, roads = null; const kid = C.main.kids[1], mid = C.pos(kid.len / 2, 0, 0, kid);
      const sink = (g, y) => { g.position.y = y; g.updateMatrix(); g.matrixWorldNeedsUpdate = true; };
      return { _: C.onUpdate((now, dt, cam, time, f) => {
        const lap = f && f.lap || 0, w = lap >= 2 ? 1 : lap >= 1 ? .45 : 0; tide = tide < 0 ? w : tide + (w - tide) * (1 - Math.exp(-.7 * dt)); if (Math.abs(w - tide) < .002) tide = w;
        if (!roads) { roads = []; C.world.group.traverse(m => { if (m.isMesh && m.userData.road && m.geometry) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere; if (b.center.distanceTo(mid) < 45 && b.radius < kid.len * .75) roads.push(m); } }); }
        const y = -5 * (1 - C.smooth((tide - .45) / .55)); for (const m of roads) sink(m, y); for (const g of tideFx) sink(g, y); if (C.world.sea) sink(C.world.sea, .15 - .5 * tide);
      }) };
    }
  });
}
