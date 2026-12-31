/* Baia Corallo — molo, spiaggia, mare aperto con i delfini e l'onda gigante, galeone, tunnel di corallo, faro, volo sull'arcipelago, giardino sospeso, volo sul vulcano. */
{
  /* faro: centro e raggio della spirale; il portale guarda a nord-est, il varco alto a sud-ovest */
  /* il mare aperto (DX) e il cielo sopra l'arcipelago (DZ) spostano tutto cio che viene dopo */
  const DX = 300, DZ = -180, FX = 600 + DX, FZ = -170, FR = 17, FY = 2.4;
  const spir = helix(FX, FZ, FR, 103 / 360, 887 / 360, 4.2, 44.2, 15);
  const pts = [], at = {}, P = (n, ...q) => { if (n) at[n] = pts.length; pts.push(...q); };
  P('via', [0, 6, -60]); P('molo2', [0, 6, 40]); P('scesa', [-8, 5.6, 125]);
  P('sp1', [-18, 3, 205]); P('sp2', [8, 1.8, 300]); P('sp3', [82, 1.5, 372]); P('riva', [178, .8, 402]);
  P('m1', [270, 0, 428]); P('o1', [350, 0, 450]); P('o2', [432, 0, 474]); P('o3', [512, 0, 466]); P('m1b', [582, 0, 436]); P('m2', [368 + DX, 0, 432]); P('m3', [450 + DX, 0, 380]); P('m4', [482 + DX, 0, 298]); P('m5', [424 + DX, 0, 216]); P('m6', [416 + DX, 0, 130]);
  P('nave0', [500 + DX, 1.7, 77]); P('nave1', [555 + DX, 2.2, 70]); P('nave2', [610 + DX, 2.2, 63]);
  P('tuffo', [690 + DX, 1.5, 68]); P('t1', [768 + DX, -8, 84]); P('t2', [846 + DX, -17, 48]); P('t3', [872 + DX, -23, -32]); P('t4', [806 + DX, -25, -92]); P('t5', [822 + DX, -20, -160]); P('t6', [800 + DX, -11, -196]);
  P('t7', [748 + DX, -3, -170]); P('porta', [688 + DX, 3.4, -134]); P('porta2', [622.6 + DX, 4, -147.6]);
  P('spi', ...spir); at.spiF = pts.length - 1;
  P('balzo', [579.4 + DX, 44.8, -190]); P('volo1', [862, 50, -256]); P('volo2', [815, 40, -335]); P('arc1', [740, 27, -385]); P('arc2', [655, 24, -392]); P('arc3', [575, 38, -405]); P('arc4', [494, 63, -482]);
  P('port1', [418, 84, -362 + DZ]); P('par1', [342, 86, -385 + DZ]); P('par2', [285, 91, -450 + DZ]); P('par3', [212, 97, -498 + DZ]); P('par4', [135, 98, -482 + DZ]); P('par5', [72, 93, -432 + DZ]); P('par6', [8, 88, -420 + DZ]); P('par7', [-36, 85, -372 + DZ]);
  P('port2', [-32, 82, -302 + DZ]); P('vul', [-56, 70, -408]); P('vul2', [-46, 52, -334]); P('pl1', [-14, 37, -262]); P('pl2', [2, 22, -188]); P('att', [0, 6.6, -118]);
  const N = pts.length, U = (n, f = 0) => ((at[n] + f) % N + N) % N;
  /* l'onda gigante: parete a destra alta OH, il labbro si chiude sopra la testa. Il gorgo: anello esterno = fionda, occhio = testacoda */
  const ONDA = [U('o1', -.5), U('m1b', .1)], OH = 7, GO = { u: U('m3', .25), x: -3.5, r: 9.5 }, AN = l => l.map(q => [...q, 4.7]);
  const KIDS = [
    /* 0 canale sotto le palafitte: alta e media marea */
    { kind: 'road', a: U('molo2', .1), b: U('riva', -.25), side: -1, hw: 5.5, via: [[44, .4, 165], [62, 0, 235], [92, 0, 310]], road: 'sand', zones: [{ k: 'water', a: .2, b: .8, amp: .35 }], open: lap => lap < 2 },
    /* 1 lingua di sabbia: solo con la bassa marea */
    { kind: 'road', a: U('m1b', .1), b: U('m6', .35), side: -1, sideOut: -1, hw: 6.5, o: 60, via: [[364 + DX, 1.5, 362], [380 + DX, 1.8, 300], [380 + DX, 1.6, 240]], road: 'sand', pads: [[.45, 0]], open: lap => lap >= 2 },
    /* 2 grotta dietro la cascata */
    { kind: 'road', a: U('m4', .02), b: U('nave0', -.35), side: 1, hw: 4, via: [[467 + DX, 4.4, 184]], e: 50, o: 22, road: 'sand', secret: true, cover: 'waterfall', under: true, pads: [[.4, 0], [.62, 0]], zones: [{ k: 'indoor', a: .2, b: .78, fog: 0x0c4a5a, near: 16, far: 190, light: .9, sky: 0, hk: 0 }], atmo: { light: 1 } },
    /* 3 oblo rotto del galeone */
    { kind: 'road', a: U('nave1', -.4), b: U('tuffo', .2), side: -1, sideOut: -1, hw: 4, via: [[622 + DX, 3, 43], [655 + DX, 2.4, 42]], e: 42, o: 44, road: 'wood', secret: true, cover: 'planks', coverH: 5, gift: true, pads: [[.36, 0], [.6, 0]] },
    /* 4 varco nel tunnel */
    { kind: 'road', a: U('t1', .35), b: U('t4', .1), side: -1, sideOut: -1, hw: 4, via: [[824 + DX, -20.5, -18]], e: 46, o: 40, secret: true, cover: 'ivy', coverC: 0x5fd08a, coverC2: 0x146a5a, pads: [[.36, 0], [.62, 0]], atmo: { fog: 0x0a5a86, near: 14, far: 200, light: .9, sky: 0, hk: 0, cau: 1 } },
    /* 5 stelo d'arcobaleno nel giardino */
    { kind: 'rail', a: U('par2', .1), b: U('par4', .3), side: 1, lift: 4 }
  ];
  MAP({
    id: 'baia', name: 'Baia Corallo', sub: 'La marea decide la strada', blurb: 'Un\'onda gigante, un galeone, un tunnel di corallo e due voli sopra le isole', level: 1, laps: 3,
    music: { bpm: 132, root: 43, prog: [0, 5, 3, 7], minor: false, style: 'caraibi' },
    pal: { top: 0x1272d8, mid: 0x6fd0f8, hor: 0xffeccb, sun: 0xfff2c0, fog: 0xc2ecf4, road: '#e8c890', road2: '#d8b47a', line: '#ffffff', trim: 0xff5a4a, trim2: 0xfff6e6, body: 0x8a5e44, sea1: 0x62f4dc, sea2: 0x0a82c0, light: 0xfff0cc, hemi: 0xb8e6ff, ground: 0xcaa070, rim: 0xfff0c0 },
    sunDir: [.55, .52, .4], sea: 'water', seaY: 0, wave: 1, road: 'sand', sky: { cloud: 1.1 }, air: { n: 80, col: 0xffffff, size: .12, v: [1.5, .3, .6] },
    pts, width: [[0, 11], [U('scesa'), 11], [U('sp1'), 17], [U('sp2'), 20], [U('sp3'), 20], [U('riva'), 16], [U('m1'), 15], [U('m2'), 14], [U('m5'), 13], [U('nave0', -.3), 10], [U('nave0'), 7.4], [U('nave2', .1), 7.4], [U('tuffo'), 11], [U('t2'), 9.5], [U('t4'), 11], [U('t6'), 9], [U('t7'), 8], [U('porta'), 6.4], [U('spi'), 6.2], [U('spiF'), 6.2], [U('balzo'), 6.5], [U('volo1'), 10], [U('port1'), 11], [U('par1'), 11], [U('par3'), 13], [U('par4'), 9], [U('par6'), 13], [U('port2'), 11], [U('att'), 13], [N, 11]],
    surf: [[U('att', -.2), U('scesa', .35), 'wood'], [U('nave0'), U('nave2', .2), 'wood'], [U('tuffo', .2), U('t7'), { road: 'slab', trim: 0x46f0dc, trim2: 0xfff0d8 }], [U('t7'), U('balzo', .4), 'cobble'], [U('port1'), U('port2', .2), { road: 'moss', trim: 0xffd76a, trim2: 0xfff4ff, curb: { h: .5, n: 5, g: .5 } }]],
    pipe: [[ONDA[0], ONDA[1], { side: 1, h: OH }]],
    flow: [[U('spi'), U('spiF'), .84], [U('t1'), U('t4'), 1.1]],
    zones: [
      { k: 'water', a: U('riva', .35), b: U('nave0', -.12), amp: 1, buoys: false },
      { k: 'under', a: U('tuffo', .25), b: U('t7', .3), open: true, fog: 0x1b90d2, near: 30, far: 330, light: 1.1, hemi: 0x9ae4ff, view: 200, m0: 5, m1: 12, hide: ['mare', 'cielo', 'dentro il faro'], cau: .28, tube: false, look: { ink: .45, cav: .5 } },
      { k: 'atmo', a: U('porta', .55), b: U('spiF', -.1), light: .8, tint: 0xffe0b0, hemi: 0xd8ecff, ground: 0xc89a78, hemiI: 1.05, view: 90, m0: 20, m1: 45, hide: ['tunnel', 'cielo'], hk: 0 },
      { k: 'glide', a: U('balzo', .12), b: U('port1', -.18), w: 52, top: 30, ups: [[U('arc2', .4), -12, 8, 1], [U('arc3', .2), 11, 8, 1], [U('arc4', .05), -6, 9, 1.15]],
        /* salita, picchiata fra le guglie, varco basso o alto, arco, trombe marine, corsa al portale */
        rings: AN([[U('balzo', .6), 0, 13], [U('volo1', .35), 13, 22], [U('volo2', -.05), -11, 9], [U('volo2', .6), -14, 4.5], [U('volo2', .6), 14, 21],
          [U('arc1', .35), 9, 5], [U('arc2', -.04), -2, 13], [U('arc2', .6), 13, 5], [U('arc2', .55), -12, 24], [U('arc3', .3), 11, 23], [U('arc3', .85), -13, 9], [U('arc4', .3), -6, 26], [U('arc4', .72), 6, 11]]) },
      { k: 'dim', a: U('port1'), b: U('port2', -.1), dim: 'giardino' },
      { k: 'glide', a: U('port2', .1), b: U('att', -.45), w: 50, top: 30, ups: [[U('vul', .02), 0, 11, 1.15]],
        rings: AN([[U('port2', .55), 8, 8], [U('vul', .2), 0, 25], [U('vul', .85), -14, 11], [U('vul2', .45), 13, 5], [U('vul2', .5), -12, 22], [U('pl1', .2), -8, 15], [U('pl1', .9), 8, 6], [U('pl2', .3), 0, 9]]) }
    ],
    kids: KIDS, pads: [[U('molo2', -.5), 0]], boxes: [U('scesa', .3), U('m1b', .8), U('nave2', .6), U('t3', .3), U('par1', .6), U('par4', .5)],
    shots: [[U('o2', -.35), -4, 4.4, 9, 7, 72], [U('t2', .35), 3, 3.4, -6, 12, 72], [U('spi', .2), -2, 4, 9, 17, 76], [U('arc1', .1), 0, 9, 2, -3, 70]],
    /* il cannone di prua: chi esce dalla stiva passa nella canna e viene sparato verso il tuffo */
    mech: {
      f: new Map(), reset() { this.f.clear(); },
      step(r, dt, time, A) {
        let q = this.f.get(r); if (!q) this.f.set(r, q = { s: r.s, lap: 0 });
        const m = A.path && A.path.kind === 'main' ? A.path : null;
        if (m) { if (this.m !== m) { this.m = m; this.s = m.sOf(U('nave1', .82)); } if (q.s < this.s && r.s >= this.s && r.s < this.s + 12 && r.h < 5) { A.boost(r, .9); A.launch(r, 15); A.snd(r, 'boom'); } q.s = r.s; q.k = 0;
          if (this.om !== m) { this.om = m; this.oa = m.sOf(ONDA[0]); this.ob = m.sOf(ONDA[1]); this.go = m.sOf(GO.u); }
          /* surf nel tubo: chi resta sulla parete carica il turbo e, dopo poco piu di un secondo, scatta */
          if (r.s > this.oa && r.s < this.ob) { if (!r.air && r.x > m.hwAt(r.s) * .5) { q.tb = (q.tb || 0) + dt; A.air(r, 13 * dt); A.push(r, 0, 5 * dt); if (q.tb > 1.2 && !q.td) { q.td = 1; A.boost(r, 1, 1.04); A.snd(r, 'good'); A.say(r, 'Nel tubo!', 'good'); } } } else if (q.tb) q.tb = q.td = 0;
          /* gorgo: tira verso il centro; se lo costeggi ti fionda fuori */
          { const d = r.s - this.go, e = r.x - GO.x, D = Math.hypot(d, e); if (D < GO.r && r.h < 3) { q.gg = 1; A.push(r, -Math.sign(e) * 9 * dt * (1 - D / GO.r), 0); } else if (q.gg) { q.gg = 0; if (r.stun <= 0 && d > 0) { A.boost(r, .9, 1.02); A.snd(r, 'good'); A.say(r, 'Fionda!', 'good'); } } } }
        /* tesoro: chi trova un passaggio nascosto riempie il turbo; nella stiva c'e anche un oggetto */
        else { q.s = 1e9; const k = A.path; if (k && k.def && k.def.gift && r.s > k.len * .24) A.push(r, 0, 60 * dt); if (k && k.secret && !q.k && r.s > k.len * .42) { q.k = 1; A.air(r, 60); if (k.def.gift) { A.boost(r, 2.6, 1.16); A.push(r, 0, 16); A.give(r); A.snd(r, 'boom'); } else A.boost(r, 1.1, 1.08); } }
        if (r.lap !== q.lap) { q.lap = r.lap; if (r.lap === 1) A.say(r, 'La marea scende'); if (r.lap === 2) A.say(r, 'Bassa marea: affiora la sabbia'); }
      }
    },
    *build(C) {
      const { lib, S, rnd, fbm, ridge, V3 } = C, TAU = Math.PI * 2, L = typeof LIFE !== 'undefined' ? LIFE : null, bell = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)), sm = (a, b, x) => C.smooth((x - a) / (b - a));
      const env = (n, o) => typeof ENV !== 'undefined' ? ENV[n](o) : { geo: lib({ stiltHouse: 'hut', lighthouse: 'tower', galleon: 'ship', palm: 'palm', giantFlower: 'flower', umbrella: 'umbrella', rowboat: 'boat', surfShack: 'stall', marketStall: 'stall', tikiTorch: 'torch', coral: 'coral', sponge: 'coral', seaRock: 'cliff', tunnelRib: 'rib', paradiseIsland: 'island', shell: 'starfish', sunkenStatue: 'statue' }[n] || 'rock'), falls: [], lights: [] };
      const put = (n, o, list, q = {}) => { const e = env(n, { lod: 1, ...o }); return C.inst(e.geo, list, { mat: e.mat, name: n, ...q }); };
      const tideFx = [], T3 = C.THREE, rk = (r, sd, n = 10) => { const g = new T3.SphereGeometry(r, n, Math.round(n * .7)), P = g.attributes.position, v = new V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const u = v.clone().divideScalar(r), n = 1 + .34 * (C.noise(u.x * 1.7 + sd * 7 + 9, u.y * 1.7 + u.z * 1.3 + sd) - .5) + .12 * (C.noise(u.x * 4 + sd, u.y * 4 + u.z * 3) - .5); P.setXYZ(i, v.x * n, v.y * n, v.z * n); } g.computeVertexNormals(); return g; };
      /* ---- terra: villaggio a ovest, spiaggia, promontorio della grotta, banco del galeone, isola del faro ---- */
      const DV = (x, z) => { let d = 1e9; for (let i = at.scesa; i <= at.riva; i++) { const a = pts[i], b = pts[i + 1], ex = b[0] - a[0], ez = b[2] - a[2], k = C.clamp(((x - a[0]) * ex + (z - a[2]) * ez) / (ex * ex + ez * ez), 0, 1); d = Math.min(d, Math.hypot(x - a[0] - ex * k, z - a[2] - ez * k)); } return d; };
      C.terrain({
        x0: -360, z0: -330, x1: 1010 + DX, z1: 760, cell: 10, min: -29, pat: 'sand', bank: .85,
        h: (x, z) => {
          let y = -9 - 23 * sm(560 + DX, 740 + DX, x) - 25 * sm(290, 370, x) * (1 - sm(530, 610, x)) - 14 * sm(-60, -260, z) * sm(40, 160, x);
          y = Math.max(y, C.lerp(2.6, -8, sm(16, 78, DV(x, z))));
          const w = sm(-22, -130, x) * (1 - sm(560, 700, z)) * (1 - sm(-235, -322, z)), n = sm(400, 520, z + (x < 60 ? 0 : (x - 60) * -.18)) * (1 - sm(250, 420, x));
          y = Math.max(y, -6 + w * (12 + 74 * ridge(x, z, .0085) * sm(-70, -230, x) + 10 * fbm(x, z, .02)));
          y = Math.max(y, -6 + n * (11 + 66 * ridge(x + 40, z, .009) * sm(440, 600, z) + 8 * fbm(x, z, .02)));
          y = Math.max(y, -9 + 64 * bell(x, z, 494 + DX, 184, 40) * (.75 + .45 * ridge(x, z, .02)));
          y = Math.max(y, -9 + 11.4 * bell(x, z, 556 + DX, 68, 72)); y = Math.max(y, -9 + 8.4 * bell(x, z, 388 + DX, 300, 52));
          y = Math.max(y, 3 - 26 * sm(58, 104, Math.hypot(x - FX, z - FZ)));
          return C.lerp(y + 1.6 * fbm(x, z, .05), -34, sm(-285, -326, z));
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
        put('surfShack', {}, [['scesa', .8, 27], ['sp2', -.05, 29], ['sp3', .15, 29], ['riva', -.1, 25]].map(([u, f, x]) => ({ m: C.frame(S(U(u, f)), x, .1, { up: 1, ry: -Math.PI / 2, sc: 1.35 }) })), { name: 'chioschi' });
        const board = new C.Geo().add(C.plate([[0, -2.1], [.5, -1.4], [.62, 0], [.42, 1.5], [0, 2.2], [-.42, 1.5], [-.62, 0], [-.5, -1.4]], .16, .05), 0xffffff, { t: [0, 1.7, 0] }).add(C.gB(.14, 4, .2), 0xff5a4a, { t: [0, 1.7, 0] }); C.inst(board, C.along(U('sp1'), U('riva', .3), 15, { x: 2, up: 1, side: 'alt', c: j => [0xffe07a, 0x7ae0e8, 0xff9aa8, 0xffffff][j % 4], ry: j => j * .7, rz: j => (j % 3 - 1) * .12 }), { name: 'tavole' });
        const tr = env('tikiTorch').geo; C.inst(tr, C.along(U('scesa', .5), U('riva', .3), 17, { x: 1.1, up: 1, sc: 1.25 }), { mat: 'creature', name: 'torce' });
        C.scatter({ n: 40, a: U('scesa'), b: U('riva'), r: [3, 60], geo: [lib('fern'), lib('bush', { flower: 0xff7ab0 }), lib('grass', { r: 1 })], mat: 'foliage', cell: 600, far: 190, rad: 1.3, h: 2, min: 3, slope: .9, name: 'cespugli' });
        put('shell', { v: 0 }, C.scatter({ n: 14, a: U('sp1'), b: U('riva'), r: [1, 10], rad: 1, h: 1, min: .6, sc: [1.2, 2.4] }), { name: 'conchiglie' });
      });
      C.scatter({ n: 30, a: U('pl2'), b: U('riva'), r: [40, 260], pow: 1, geo: [lib('palm', { seed: 1 }), lib('tree'), lib('tree', { seed: 4, c: 0x3f9a4a, c2: 0xb0d84f })], mat: 'foliage', rad: 3, h: 12, sc: [1, 1.9], min: 6, slope: 1, gap: 9, cell: 420, far: 520, name: 'bosco' });
      if (L) {
        L.actor(C, 'crab', { n: 4, lod: 1, r: 2.6, hgt: 3, hit: 'bounce', sound: 'crab', at(i, t, o) { o.s = S(U('sp1', .3 + i * .72)); const p = ((t / 9 + i * .37) % 1) * 2, k = p < 1 ? p : 2 - p; o.x = -13 + 26 * C.smooth(k); o.ry = .2 * Math.sin(t); o.sc = 1.5; } });
        C.section('folla', U('scesa'), U('riva', .6), 120, () => {
          for (const [a, b, x, n] of [['scesa', 'sp1', 21, .35], ['sp1', 'sp2', 25, .1], ['sp3', 'riva', 24, .1]]) L.crowd(C, { a: U(a, .3 + n), b: U(a, .3 + n + .26), x, h: .1, rows: 2, gap: 2.1, rise: .15, empty: .25, sc: 1.15, kinds: 2 });
          const tent = new C.Geo().add(C.plate([[-9, 0], [9, 0], [8.4, 2.4], [-8.4, 2.4]], .15), 0xffffff, { t: [0, 5.2, 0] }).add(C.plate([[-7.6, .5], [7.6, .5], [7.3, 1.9], [-7.3, 1.9]], .2), 0x2fb0c8, { t: [0, 5.2, .06], glow: .1 }); for (const x of [-8.6, 8.6]) tent.add(C.gC(.22, .3, 7.6, 8), 0xc8a05a, { t: [x, 3.4, 0] }).add(C.gS(.55, 10, 7), 0xffd23a, { t: [x, 7.5, 0], glow: .6 }); for (let i = 0; i < 5; i++) tent.add(C.gS(.7, 10, 7), i % 2 ? 0xff5a6a : 0xffd84a, { s: [1, 1, .4], t: [-5.6 + i * 2.8, 6.4, .3], glow: .3 });
          C.inst(tent, [['sp1', .45, 27], ['sp3', .55, 26]].map(([u, f, x]) => ({ m: C.frame(S(U(u, f)), x, 0, { up: 1, ry: -Math.PI / 2 }) })), { name: 'striscioni' });
        });
        const cs = new C.Geo(), sd = 0xf0cf8a, sh = 0xe0b870; for (const [x, z, h] of [[-1.5, -1.5, 2.6], [1.5, -1.5, 2.6], [-1.5, 1.5, 2.2], [1.5, 1.5, 2.2], [0, 0, 4]]) { cs.add(C.gC(.72, .9, h, 14), sd, { t: [x, h / 2, z] }).add(C.gC(.95, .8, .4, 14), sh, { t: [x, h, z] }).add(C.gK(.8, 1.2, 14), 0xff6a5a, { t: [x, h + .8, z] }); for (let i = 0; i < 6; i++) cs.add(C.gB(.26, .34, .26), sd, { t: [x + Math.cos(i * 1.047) * .8, h + .36, z + Math.sin(i * 1.047) * .8] }); } for (const q of [-1, 1]) cs.add(C.gB(3, 1.5, .5), sh, { t: [0, .75, q * 1.5] }).add(C.gB(.5, 1.5, 3), sh, { t: [q * 1.5, .75, 0] }); cs.add(C.gS(3.2, 18, 6), sd, { s: [1, .16, 1] }).add(C.gC(.05, .05, 2, 5), 0x8a5a38, { t: [0, 6, 0] }).add(C.plate([[0, 0], [1.3, .4], [0, .85]], .06), 0x2fb8c8, { t: [0, 6, 0], glow: .3 });
        C.actor({ name: 'castello di sabbia', geo: cs, n: 4, r: 2.7, hgt: 4, hit: 'slow', tell: false, at(i, t, o) { o.s = S(U('sp1', .12 + i * .66)); o.x = [5, -7, 8, -4][i]; o.sc = 1.15; o.ry = i; } });
        const tw = new C.Geo().add(C.gB(2.2, .06, 4.2), 0xffffff).add(C.gB(2.24, .08, .7), 0xfff4c0, { t: [0, 0, 1.2] }).add(C.gB(2.24, .08, .7), 0xfff4c0, { t: [0, 0, -1.2] }); C.section('teli', U('scesa'), U('riva'), 140, () => C.inst(tw, Array.from({ length: 26 }, (_, i) => { const q = S(U('sp1', -.2)) + i * 12.5, x = (i % 2 ? 1 : -1) * (6 + (i * 7 % 11)); return { m: C.frame(q, x, .07, { ry: i * 1.3 }), c: new T3.Color([0xff5a6a, 0x2fb8d8, 0xffc83a, 0x8a6ae0, 0x4ad08a][i % 5]) }; }), { name: 'teli', pass: true, cell: 900, far: 200 }));
        L.actor(C, 'beachball', { n: 2, lod: 1, r: 2, hgt: 4, hit: 'push', at(i, t, o) { o.s = S(U('sp2', .55 + i * .9)); const p = t / 5 + i * .5, k = 2 * Math.abs(p - Math.floor(p + .5)); o.x = -14 + 28 * k; o.h = 2.4 * Math.abs(Math.sin(t * 2.3 + i)); o.ry = Math.PI / 2; } });
      }
      yield;
      /* ---- 3. mare aperto ---- */
      /* faraglione: strati di calcare consumati dal mare, muschio in cima, anello di schiuma */
      const stack = v => { const g = new C.Geo(), one = (r, h, x, z, sd) => { const q = rk(1, sd, 16), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = 1 + .09 * Math.sin(y * 14 + sd) - .16 * Math.max(0, y) - .14 * Math.exp(-((y + .28) ** 2) * 60); P.setXYZ(i, P.getX(i) * r * k, y * h, P.getZ(i) * r * k); } q.computeVertexNormals(); g.add(q, sd % 2 ? 0xc8a888 : 0xb8947a, { t: [x, h * .3, z] }).add(rk(1, sd + 5, 12), 0x6ac256, { s: [r * .72, h * .2, r * .72], t: [x, h * 1.16, z] }); }; one(6, 13, 0, 0, v * 3 + 1); one(4, 7.5, 6, 2, v * 3 + 2); one(3.2, 5, -5, 3.6, v * 3 + 3); if (v) one(3.6, 9, -3.6, -4.4, v * 3 + 4); return g.add(C.gT(9.6, 1.1, 4, 24), 0xf4ffff, { r: [1.571, 0, 0], s: [1, .9, .16], t: [.4, 1.5, .6], glow: .2 }); }, ST = [stack(0), stack(1)].map(g => g.build());
      let ARCO = null, SAIL = null;
      C.section('largo', U('riva'), U('nave0'), 300, () => {
        const bo = new C.Geo().add(C.lathe([[0, -.5], [.9, -.2], [1, .3], [.5, .7], [.22, 2.2], [0, 2.3]], 7), 0xff5a4a).add(C.gS(.34, 6, 4), 0xffe07a, { t: [0, 2.6, 0], glow: 1.3 }); C.inst(bo, C.along(U('riva', .45), U('nave0', -.3), 21, { x: .8, up: 1, rad: .6 }), { mat: { anim: 'float', amp: 1 }, name: 'boe', pass: true, cell: 1600 });
for (const v of [0, 1]) C.inst(ST[v], C.scatter({ n: 4, a: U('m1b', .6), b: U('m6'), r: [17, 95], side: 1, rad: 11, h: 14, y: () => -1.4, gap: 28, sc: [.9, 2] }).concat(C.scatter({ n: 3, a: U('m1b', .5), b: U('m4', .4), r: [22, 60], side: -1, rad: 11, h: 14, y: () => -1.4, gap: 28, sc: [.6, 1], where: (x, z) => Math.hypot(x - 392 - DX, z - 310) > 60 ? 1 : 0 })), { mat: 'rock', name: 'faraglioni', cell: 1600 });
        C.inst(ST[1], [C.q(372 + DX, -1.5, 40, 2.2, 1), C.q(418 + DX, -1.5, 5, 1.7, 2.4), C.q(330 + DX, -1.5, 90, 1.5, 4)], { mat: 'rock', name: 'faraglioni', cell: 1600 });
        /* arco di roccia: segna la grande curva da lontano */
let ar; const ar_ = new C.Geo(), AP = Array.from({ length: 15 }, (_, i) => { const a = Math.PI * i / 14; return [Math.cos(a) * 25 + Math.sin(i * 2.1) * 1.2, Math.pow(Math.sin(a), .8) * 25 - 3, Math.sin(i * 1.3) * 1.6]; }); ar_.add(C.sweep(AP, k => 4.6 + 3.6 * Math.pow(Math.abs(k * 2 - 1), 3) + .8 * Math.sin(k * 23) + .5 * Math.sin(k * 51), 14), 0xc8a888); for (let i = 0; i < 9; i++) { const P = AP[3 + i]; ar_.add(rk(3.6, i + 3), i % 2 ? 0x5fb84e : 0x7acc5a, { s: [1.5, .5, 1.5], t: [P[0] * 1.06, P[1] + 4.4, P[2]] }); if (i % 2) ar_.add(C.sweep([[P[0], P[1] - 3, P[2] + 3], [P[0] + .4, P[1] - 6, P[2] + 4], [P[0], P[1] - 9, P[2] + 3.6]], k => .22 * (1.1 - k), 4), 0x4f9a4a); } for (const q of [-1, 1]) for (let i = 0; i < 3; i++) ar_.add(rk(6 - i, i + q * 4 + 9, 12), i % 2 ? 0xb89478 : 0xd0b092, { s: [1, 1.1, 1], t: [q * (27 + i * 4), -1, (i - 1) * 6.5] });
        ar = ARCO = ar_.build(); C.inst(ar, [{ m: C.frame(S(U('m1', -.05)), 0, 0, { up: 1, sc: [1.2, 1.15, 1.1] }) }, { m: C.frame(S(U('m2', .35)), 0, 0, { up: 1 }) }, { m: C.frame(S(U('m4', -.35)), 0, 0, { up: 1, sc: [1.1, 1.3, 1.1] }) }], { mat: 'rock', name: 'arco', far: 900, cell: 1600 });
        put('rowboat', { v: 2 }, [C.q(215, 0, 460, 1.6, 1), C.q(300, 0, 480, 1.5, 2.2)], { mat: { anim: 'float', amp: 1 }, name: 'barche' });
        const sail = new C.Geo().merge(new C.Geo().add(rk(1, 2), 0xffffff, { s: [1.5, .7, 4.4] })).add(C.gC(.12, .16, 11, 6), 0x8a5a38, { t: [0, 5.5, .4] }).add(C.plate([[0, 0], [5, .4], [0, 9.4]], .08), 0xffffff, { r: [0, -1.57, 0], t: [0, 1.4, .2] }).add(C.plate([[0, 0], [-3.4, .4], [0, 8]], .08), 0xff6a5a, { r: [0, -1.57, 0], t: [0, 1.6, .7] });
        SAIL = sail.build(); C.move({ geo: SAIL, n: 6, name: 'vele', far: 900, pass: true, mat: 'float', at(i, t, o) { const a = t * .02 + i * 1.3; o.wx = 440 + Math.cos(a) * 400; o.wz = 610 + Math.sin(a) * 80; o.wy = .2; o.ry = -a; o.sc = 1.5; } });
        if (L) L.move(C, 'gull', { n: 5, lod: 1, far: 260, pass: true, at(i, t, o) { const a = t * .35 + i * .7, r = 26 + i * 5; o.st = 4; o.k = (t * 1.1 + i * .3) % 1; o.wx = 330 + i * 70 + Math.cos(a) * r; o.wz = 400 - i * 14 + Math.sin(a) * r; o.wy = 13 + (i % 4) * 4 + Math.sin(t * .8 + i) * 1.5; o.ry = -a; o.sc = 1.5; } });
      });
      if (L) L.actor(C, 'turtle', { n: 3, lod: 1, r: 2.8, hgt: 1.8, hit: 'launch', tell: { k: 'ring', c: 0x5affc0 }, at(i, t, o) { o.s = S(U('m1b', .7 + i * 1.3)); o.x = Math.sin(t * .4 + i * 1.9) * 7.5; o.h = .1; o.ry = Math.cos(t * .4 + i * 1.9) > 0 ? Math.PI / 2 : -Math.PI / 2; o.sc = 1.35; } });
      /* ---- 3b. i delfini: saltano a fianco di chi corre e altri scavalcano la rotta ---- */
      {
        const d = new C.Geo(), top = 0x3f8fc8, bel = 0xeaf8ff, B = [[0, 0, -2.6], [0, .16, -1.6], [0, .3, -.4], [0, .28, .8], [0, .1, 1.8]];
        d.add(C.sweep(B, k => .16 + .62 * Math.pow(Math.sin(Math.PI * Math.min(1, .06 + k * .8)), .8), 10), top).add(C.sweep(B.map(p => [p[0], p[1] - .17, p[2] + .1]), k => .1 + .56 * Math.pow(Math.sin(Math.PI * Math.min(1, .06 + k * .78)), .9), 9), bel);
        d.add(C.gS(.56, 12, 9), top, { t: [0, .1, 1.85], s: [.95, .9, 1.1] }).add(C.gC(.14, .24, 1, 8), top, { r: [Math.PI / 2, 0, 0], t: [0, -.04, 2.7] }).add(C.gC(.12, .2, .9, 8), bel, { r: [Math.PI / 2, 0, 0], t: [0, -.15, 2.6] });
        d.add(C.plate([[-.2, 0], [1.1, 0], [-.35, 1.15]], .12, .03), top, { r: [0, Math.PI / 2, 0], t: [0, .82, .3] });
        for (const s of [-1, 1]) d.add(C.plate([[0, -.32], [s * 1.35, -1], [s * .3, .4]], .1, .03), top, { r: [Math.PI / 2, 0, 0], t: [0, 0, -2.55], an: 'bob', pv: [0, 0, -2], sp: 1.4, am: .12 }).add(C.plate([[0, 0], [s * 1.3, -.9], [0, -.7]], .1, .03), top, { r: [Math.PI / 2 - .3, 0, 0], t: [s * .5, -.2, 1] }).add(C.gS(.1, 7, 5), 0x14202c, { t: [s * .47, .16, 2.2] }).add(C.gS(.04, 5, 4), 0xffffff, { t: [s * .53, .2, 2.24], glow: 1 });
        const A0 = S(U('riva', .5)), A1 = S(U('m4')) - A0, G = d.build(), salto = (o, q, H) => { o.h = -2.6 + H * Math.sin(Math.PI * q); o.rx = -Math.cos(Math.PI * q) * .95; };
        C.move({ geo: G, n: 9, name: 'delfini', far: 230, pass: true, at(i, t, o) { const q = (t / 1.9 + i * .37) % 1; o.s = A0 + ((t * 34 + i * A1 / 9) % A1); o.x = (i % 3 === 1 ? 1 : -1) * (C.main.hwAt(o.s) + 1.5 + (i * 5 % 4)); salto(o, q, 7.4); o.ry = Math.PI; o.sc = 1.45; } });
        C.move({ geo: G, n: 5, name: 'delfini', far: 260, pass: true, at(i, t, o) { const q = (t / 2.6 + i * .31) % 1, sd = i % 2 ? 1 : -1; o.s = S(i < 3 ? U('riva', .75 + i * .3) : U('m2', .7 + (i - 3) * 1.1)) + q * 14; o.x = sd * (19 - 38 * q); salto(o, q, 11.5); o.ry = -sd * Math.PI / 2; o.sc = 1.7; } });
      }
      /* ---- 3c. l'onda gigante: si gonfia a destra, il labbro si chiude sopra la testa, poi crolla ---- */
      C.section('onda gigante', U('o1', -.6), U('m1b', .2), 430, () => {
        const a = S(ONDA[0]), b = S(ONDA[1]), M = C.main, Pp = [], Uv = [], Ii = [], LB = []; let row = 0, W = 0;
        for (let s = a; s <= b + .1; s += 3.6, row++) {
          const f = (s - a) / (b - a), k = M.pipeAt(s), hw = M.hwAt(s), c = sm(.08, .34, f) * sm(.985, .8, f), H = OH * k, wob = .5 * Math.sin(s * .11) + .35 * Math.sin(s * .23 + 1), X = [], add = (x, h, t) => X.push([x, h, t]);
          for (let i = 0; i <= 6; i++) { const x = hw * (.3 + .7 * i / 6); add(x, M.pipeY(s, x) - (i ? .12 : .8), .4 * i / 6); }
          const P0 = [hw + 1.4, H * 1.16], cu = [[2.9, 3.2], [2.7, 6], [.6, 8.3], [-3, 9.1], [-7, 8], [-9.8, 5.5]]; cu.forEach(([x, h], i) => add(C.lerp(P0[0], hw + x + wob * i * .16, c), C.lerp(P0[1], H + h * k + wob * i * .12, c), .4 + .2 * (i + 1) / 6));
          const cb = [[-9.2, 6.6], [-6.4, 9.4], [-2.6, 10.6], [1.6, 9.8], [5, 6.4]]; cb.forEach(([x, h], i) => add(C.lerp(P0[0] + .3 + i * .5, hw + x + wob * (4 - i) * .16, c), C.lerp(P0[1] - i * .2, H + h * k, c), .62 + .04 * i));
          add(hw + 11, H * (.62 + .3 * c), .85); add(hw + 21, H * .24, .93); add(hw + 34, -1.4, 1);
          W = X.length; X.forEach(([x, h, t], i) => { const w = C.pos(s, x, h); Pp.push(w.x, w.y, w.z); Uv.push(s / 10, t); if (row && i) { const n = row * W + i; Ii.push(n - W - 1, n - W, n - 1, n - W, n, n - 1); } });
          if (row % 2 && c > .5) { const t = X[12], w = C.pos(s, t[0], t[1]); LB.push(C.q(w.x, w.y, w.z, .8 + (row * 7 % 5) * .16, row)); } if (row % 3 === 1 && k > .5) { const w = C.pos(s, hw + 2.6 - c * 5, H + 10 * c); LB.push(C.q(w.x, w.y, w.z, 1 + (row * 5 % 4) * .22, row * 2)); }
        }
        const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(Pp, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(Uv, 2)); g.setIndex(Ii); g.computeVertexNormals();
        const w3 = c => ({ value: new T3.Color(c) }), mat = C.smat(`float t=vU.y,x=vU.x;float n=ns(vec2(x*2.2-uT*.5,t*11.-uT*2.3)),n2=ns(vec2(x*5.5-uT*.9,t*26.-uT*4.4));
          vec3 c=mix(cb,cm,smoothstep(0.,.2,t));c=mix(c,cl,smoothstep(.16,.44,t));c+=cl*.32*smoothstep(.24,.42,t)*(1.-smoothstep(.46,.58,t));
          float bd=smoothstep(.56,.6,n);c=mix(c,cl*1.12,bd*.55*smoothstep(.04,.16,t)*(1.-smoothstep(.5,.6,t)));c=mix(c,vec3(1.),smoothstep(.71,.745,n2*.5+n*.5)*.85);
          float n3=ns(vec2(x*15.-uT*1.6,t*70.-uT*9.));c*=1.+.14*(smoothstep(.45,.75,n3)-.4)*smoothstep(90.,14.,length(vW-cameraPosition));float lip=smoothstep(.5,.545,t+.07*(n-.5))*(1.-smoothstep(.68,.76,t+.16*(n2-.5)));c=mix(c,vec3(.97,1.,1.),lip*.93);
          c=mix(c,cm,smoothstep(.7,.8,t)*.7);c=mix(c,cb,smoothstep(.84,1.,t)*.5);c=mix(c,vec3(1.),smoothstep(.045,.02,abs(t-.05-.03*n))*.55);
          float al=smoothstep(0.,.02,t)*smoothstep(1.,.95,t);gl_FragColor=vec4(haze(c,vW),al);`, { cb: w3(0x1296c8), cm: w3(0x16b8cc), cl: w3(0x6ff2da) }, { vh: WAVE, vx: 'q.y+=wv(q.xz,uR)*.95;', transparent: true });
        C.one(g, { mat, name: 'onda gigante', pass: true, far: 1200 });
        { const sf = new C.Geo(); for (let i = 0; i < 6; i++) sf.add(C.gS(.62 - (i % 3) * .13, 9, 7), i % 2 ? 0xe6fcff : 0xffffff, { t: [Math.cos(i * 2.4) * .9, Math.sin(i * 1.7) * .5, (i - 2.5) * .62], glow: .75 }); C.inst(sf, LB, { mat: 'bob', name: 'spuma del labbro', pass: true, cell: 1600, far: 420 }); }
      });
      /* dopo l'onda: slalom di boe giganti, e pesci volanti che attraversano */
      { const bo = new C.Geo().add(C.lathe([[0, -1], [2, -.5], [2.3, .5], [1.5, 1.4], [.9, 3.4], [.7, 4.4], [0, 4.5]], 16), 0xff5a4a).add(C.gC(1.32, 1.62, .8, 16), 0xffffff, { t: [0, 1.7, 0] }).add(C.gC(.82, .95, .7, 14), 0xffffff, { t: [0, 3.5, 0] }).add(C.gS(.6, 10, 8), 0xffe07a, { t: [0, 5, 0], glow: 1.5 }).add(C.gT(2.5, .28, 5, 22), 0xf4ffff, { r: [1.57, 0, 0], t: [0, .1, 0], glow: .3 });
        const BO = [[U('m1b', .3), -5], [U('m1b', .55), 5.5], [U('m2', -.15), -6], [U('m2', .1), 4], [U('m5', -.4), 4.5], [U('m5', .05), -5.5]]; C.actor({ name: 'boe giganti', geo: bo, n: 6, r: 2.1, hgt: 5, hit: 'bounce', tell: false, far: 330, at(i, t, o) { o.s = S(BO[i][0]); o.x = BO[i][1]; o.h = C.main.waveAt(o.s, o.x, t) - .1; o.rz = .12 * Math.sin(t * 1.2 + i); o.rx = .1 * Math.cos(t + i * 2); o.sc = 1.1; } });
        const fv = new C.Geo().add(C.sweep([[0, 0, -1.2], [0, .08, -.3], [0, 0, 1]], k => .08 + .3 * Math.sin(Math.PI * k), 8), 0x3a9ae8).add(C.plate([[0, -.1], [-.45, -.7], [0, .9], [.45, -.7]], .06), 0x9ae8ff, { r: [Math.PI / 2, 0, 0], t: [0, 0, -1.3] }); for (const q of [-1, 1]) fv.add(C.plate([[0, .4], [q * 1.7, -.5], [q * .9, -.6], [0, -.3]], .05), 0xc8f6ff, { r: [Math.PI / 2, 0, 0], t: [0, .12, .2], glow: .3, an: 'flap', pv: [0, .1, 0], sp: 3, am: .35 });
        C.move({ geo: fv, n: 18, name: 'pesci volanti', pass: true, far: 230, at(i, t, o) { const gq = i / 6 | 0, q = (t / 3.1 + gq * .33 + (i % 6) * .035) % 1, k = q / .62, sd = gq % 2 ? 1 : -1; o.on = k < 1; if (!o.on) return; o.s = S([U('m1b', .45), U('m2', .5), U('m5', -.2)][gq]) + (i % 6) * 2.6 - 6 + k * 9; o.x = sd * (22 - 44 * k); o.h = -.8 + (5 + i % 3 * 1.3) * Math.sin(Math.PI * k); o.ry = -sd * Math.PI / 2; o.rx = -Math.cos(Math.PI * k) * .5; o.sc = 1.5; } }); }
      /* ---- 3d. il gorgo ---- */
      C.section('gorgo', GO.u - .6, GO.u + .4, 260, () => {
        const g = new T3.RingGeometry(.3, GO.r * 1.12, 40, 10).rotateX(-Math.PI / 2), w3 = c => ({ value: new T3.Color(c) }), p = C.pos(S(GO.u), GO.x, .28);
        C.one(g, { pos: p.toArray(), name: 'gorgo', pass: true, order: 1, mat: C.smat(`vec2 p=vU-.5;float d=length(p)*2.,a=atan(p.y,p.x);float s=fract(a/6.2832*4.+log(d+.06)*1.7+uT*1.1);float k=smoothstep(.42,.5,s)*smoothstep(.98,.86,s);vec3 c=mix(cd,cm,smoothstep(.05,.75,d));c=mix(c,vec3(1.),k*.85);c=mix(c,vec3(.02,.2,.34),smoothstep(.26,.1,d));gl_FragColor=vec4(haze(c,vW),smoothstep(1.,.86,d)*.96);`, { cd: w3(0x0a5a92), cm: w3(0x28c0d0) }, { vh: WAVE, vx: 'q.y+=wv((modelMatrix*q).xz,uR);', transparent: true, depthWrite: false }) });
        const dt = new C.Geo().add(C.gB(2.6, .3, .5), 0xa8683a).merge(new C.Geo().add(C.gC(.6, .6, 1.4, 9), 0xc0783a).add(C.gT(.62, .08, 4, 10), 0xffd23a, { r: [1.57, 0, 0] }), { t: [1.6, .2, 1], r: [1.2, .4, 0] });
        C.move({ geo: dt, n: 6, name: 'rottami', pass: true, far: 220, at(i, t, o) { const q = 1 - (t * .09 + i / 6) % 1, r = GO.r * (.25 + .8 * q), a = -t * 1.3 / (.4 + q) - i * 2.1; o.s = S(GO.u) + Math.sin(a) * r; o.x = GO.x + Math.cos(a) * r; o.h = C.main.waveAt(o.s, o.x, t) - (1 - q) * .9; o.ry = a; } });
      });
      C.actor({ name: 'occhio del gorgo', geo: new C.Geo().add(C.gC(.1, .1, .1, 4), 0x0a4a7a), n: 1, r: 2.3, hgt: 2, hit: 'spin', tell: { k: 'ring', c: 0xff5a3a, r: 3.2 }, at(i, t, o) { o.s = S(GO.u); o.x = GO.x; o.h = 0; } });
      /* la lingua di sabbia: sale dal mare quando la marea scende */
      C.section('secca', U('m1b', -.2), U('m6', .6), 330, q => {
        const k = C.main.kids[1], sand = new C.Geo(); for (let i = 0; i < 26; i++) sand.add(rk(1, i), i % 2 ? 0xf0d79c : 0xe6c98c, { s: [15 + (i * 5 % 6), 2.1, 13], t: C.pos(k.len * (.1 + .8 * i / 25), 0, -2.5, k).toArray() }); C.one(sand, { mat: 'sand', name: 'secca', pass: true });
        const rib = new C.Geo(); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) rib.add(C.sweep([[0, -.8, i * 2.1], [s * 3.2, .4, i * 2.1], [s * 4, 3.4, i * 2.1], [s * 3.1, 5.6 - Math.abs(i - 3) * .5, i * 2.1]], .34, 6), i % 2 ? 0x8a6a50 : 0x74563f); rib.add(C.sweep([[0, -.6, -2], [0, -.9, 6], [0, .4, 15]], .5, 6), 0x5f4634);
        C.inst(rib, C.along(.5, .8, 50, { path: k, x: 11, side: 'alt', up: 1, ry: j => .5 + j }), { name: 'relitti' }); C.inst(lib('chest'), C.along(.3, .8, 50, { path: k, x: 3, side: 'alt', up: 1, sc: 1.5, ry: j => j * 2 }), { name: 'forzieri' }); C.inst(lib('coral', { kind: 1, c: 0xff8a5a }), C.along(.15, .88, 26, { path: k, x: 4, side: 'alt', up: 1, sc: 1.3 }), { name: 'coralli', cell: 1600 });
        tideFx.push(q.g || C.group());
      });
      yield;
      /* ---- scogliera con la cascata e la grotta ---- */
      C.section('scogliera', U('m3', .6), U('nave1'), 300, () => {
        const k = C.main.kids[2]; C.room({ path: k, a: 0, b: 1, kind: 'cave', pad: 1.8, h: 9, portal: false, col: 0x4a7a80, col2: 0x3a5a78 });
        /* scorza di roccia attorno alla grotta: da fuori e' uno scoglio, non una galleria */
        const bark = [rk(1, 4, 14), rk(1, 11, 14)].map((g, i) => new C.Geo().add(g, i ? 0xb8947a : 0xc8a888).add(rk(1, 21 + i, 9), 0x66c054, { s: [.8, .22, .8], t: [0, .92, 0] }).build()), BK = [[], []]; for (let q = k.len * .16, i = 0; q < k.len * .88; q += 5.5, i++) for (const [x, h, r] of [[-14, 1, 6.2], [14, 1, 6.2], [-6.5, 15.5, 5.6], [6.5, 15.5, 5.6]]) { const p = C.pos(q, x, h, k); let d = 1e9; for (let n = 0; n < C.main.N; n += 3) d = Math.min(d, Math.hypot(p.x - C.main.P[n].x, p.z - C.main.P[n].z) - C.main.HWs[n]); if (d > r + 1.5) BK[(i + (x > 0)) % 2].push(C.q(p.x, p.y, p.z, [r, r * (h > 9 ? .85 : 1.9), r], i * 1.7)); } BK.forEach((l, i) => C.inst(bark[i], l, { mat: 'rock', name: 'scorza', cell: 1600 }));
        const G = C.along(.3, .72, 9, { path: k, x: .7, h: -.3, side: 'alt', rad: 0, ry: j => j * 2 }); C.inst(lib('gems', { h: 2.6, c: 0x4affd8, c2: 0x7ab8ff }), G, { name: 'cristalli', pass: true, cell: 1600 }); C.glow(G.map(q => ({ p: new V3().setFromMatrixPosition(q.m).add(new V3(0, 1.6, 0)), r: 5, c: 0x3fe8d0 })), .5);
        const j = k.join, s = S(U('m4', .02)); C.scatter({ n: 24, a: U('m4', -.3), b: U('m6', .7), side: 1, r: [6, 60], geo: [lib('palm', { seed: 1 }), lib('bush', { flower: 0xffc04a }), lib('fern')], mat: 'foliage', rad: 1.6, h: 8, min: 5, gap: 5, cell: 1600, name: 'verde' });
        const top = C.pos(s + 52, 21, 0), nx = C.pos(s + 52, 0, 0), fy = Math.atan2(nx.x - top.x, nx.z - top.z); C.fall([{ x: top.x, y: 25, z: top.z, w: 11, h: 20, ry: fy }, { x: top.x + 7, y: 38, z: top.z + 1, w: 7, h: 16, ry: fy }], { c: 0xffffff, c2: 0x8fe4f0 });
        C.clue('drops', s + 26, 14, 1); if (L) L.place(C, 'gull', [{ m: C.frame(s + 20, 19, 1.5, { up: 1, sc: 1.4 }) }], { group: { add: m => C.add(m) } });
        put('seaRock', { r: 4, v: 1 }, [{ m: C.frame(s + 18, 21, -.6, { up: 1 }) }], { name: 'scoglio' });
      });
      yield;
      /* ---- 4. galeone: stiva, oblo rotto, cannone ---- */
      const sN = S(U('nave1'));
      C.section('galeone', U('m5'), U('tuffo', .4), 520, () => {
        const e = env('galleon', { lod: 0 }), g0 = e.geo, P0 = g0.attributes.position, ix = [], g = g0.clone(); /* apre l'oblo rotto quanto basta per passare */
        if (g0.index) { for (let i = 0; i < g0.index.count; i += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { const v = g0.index.getX(i + k); x += P0.getX(v) / 3; y += P0.getY(v) / 3; z += P0.getZ(v) / 3; } if (x > 5.4 && z > .5 && z < 20 && y > -.6 && y < 6.4) continue; for (let k = 0; k < 3; k++) ix.push(g0.index.getX(i + k)); } g.setIndex(ix); }
        C.one(g, { m: C.frame(sN, 0, -.15, { ry: Math.PI, sc: [1.25, 1.2, 1.2] }), mat: e.mat, name: 'galeone', far: 1400 });
        C.glow(C.along(U('nave1', -.42), U('nave1', .42), 11, { x: .6, h: 6 }).map(q => ({ p: new V3().setFromMatrixPosition(q.m), r: 5, c: 0xffa848 })), .5); C.pool(C.along(U('nave1', -.42), U('nave1', .42), 11, { x: -2 }).map(q => ({ s: q.s, x: q.sd * 4, r: 5, c: 0xffa040 })), .25);
        C.beam([[-9, -2], [3, 3], [13, -1]].map(([d, x]) => ({ p: C.pos(sN + d, x, 13), h: 14, r: 3, c: 0xfff0b8, rz: .2 })), .35);
      });
      C.section('battaglia', U('m5', .3), U('nave2', .6), 230, () => {
        /* piovra: testa oltre la fiancata, tentacoli che stringono lo scafo */
        const oc = new C.Geo(), hd = new T3.SphereGeometry(1, 26, 18), hp = hd.attributes.position, V = new V3(); for (let i = 0; i < hp.count; i++) { V.fromBufferAttribute(hp, i); const k = 1 + .14 * V.y + .05 * Math.sin(V.x * 5) * Math.cos(V.z * 5); hp.setXYZ(i, V.x * k * 10, V.y * 12.5 + (V.y > 0 ? V.y * 2 : 0), V.z * k * 10.5 - Math.max(0, V.y) * 3); } hd.computeVertexNormals(); oc.add(hd, 0xb84ae0, { t: [0, 6, 0] });
        for (let i = 0; i < 16; i++) { const a = i * 2.4, y = 9 + (i % 5) * 2, r = 8.8 - (y - 9) * .38; oc.add(C.gS(1, 9, 6), 0x8a30c0, { s: [1.3, 1.1, .5], r: [0, Math.PI / 2 - a, 0], t: [Math.cos(a) * r, y, Math.sin(a) * r - 1.5] }); }
        for (const s of [-1, 1]) oc.add(C.gS(2.9, 16, 12), 0xfff4d8, { t: [s * 4.4, 7.2, 8], glow: .25 }).add(C.gS(1.5, 12, 9), 0x1a1030, { s: [.6, 1.25, .6], t: [s * 4.2, 7.2, 10.5] }).add(C.gS(.5, 8, 6), 0xffffff, { t: [s * 4.2 + .8, 8.3, 11.2], glow: 1 }).add(C.gB(6, 1.2, 1.4), 0x8a30c0, { r: [.2, 0, s * .38], t: [s * 4.4, 10.3, 9.2] });
        C.move({ geo: oc, name: 'piovra', far: 420, pass: true, at(i, t, o) { o.wx = 521 + DX; o.wz = 22; o.wy = -5.5 + 1.2 * Math.sin(t * .8); o.ry = -.8 + .18 * Math.sin(t * .5); o.rz = .06 * Math.sin(t * .9); } });
        if (L) {
          L.place(C, 'octoarm', [[506, 40, 2.2, -1.1], [534, 45, 3.2, 0], [549, 41, 3.4, .25], [493, 26, 2.3, -1.4]].map(([x, z, sc, r], i) => ({ x: x + DX, y: -2, z, sc, ry: r, phase: i * .23 })), { lod: 1 });
          /* i tentacoli liberi sferzano il canale d'ingresso: si vede da quale parte, si passa dall'altra */
          L.actor(C, 'octoarm', { n: 3, lod: 1, r: 2.4, hgt: 7, hit: 'bounce', at(i, t, o) { o.s = S(U('m6', .12 + i * .3)); o.x = (i % 2 ? -1 : 1) * 9.5; o.h = -1.6; o.ry = (i % 2 ? 1 : -1) * Math.PI / 2; o.sc = 1.35; L.cycle(o, t, 4.2, .9, 1, i / 3); } });
        }
        /* cannonate: palle in arco dal ponte, colonna d'acqua dove cadono */
        const ball = new C.Geo().add(C.gS(.9, 12, 9), 0x34343f).add(C.gS(.3, 8, 6), 0xffc04a, { t: [0, .8, 0], glow: 1.5 }), T = 4.6, T0 = (i, t) => { const q = t / T + i * .271; return [Math.floor(q), (q - Math.floor(q)) * T]; }, land = (i, n) => { const a = ((n * 7 + i * 5) % 11) / 11; return [DX + (i % 2 ? 470 - a * 44 : 660 + a * 60), i % 2 ? 40 - a * 55 : 130 + a * 40]; }, from = i => [DX + 540 + i * 12, 9.6, i % 2 ? 56 : 84];
        C.move({ geo: ball, n: 6, name: 'palle di cannone', far: 420, pass: true, at(i, t, o) { const [n, k] = T0(i, t), f = from(i), [x, z] = land(i, n); if (k > 1.7) { o.on = false; return; } const q = k / 1.7; o.wx = f[0] + (x - f[0]) * q; o.wz = f[2] + (z - f[2]) * q; o.wy = f[1] * (1 - q) + 60 * q * (1 - q); o.sc = 1.3; } });
        const sp = new C.Geo(); for (let i = 0; i < 9; i++) { const a = i * .698, r = i ? 1.7 : 0; sp.add(C.lathe([[0, 0], [.9, 0], [.6, i ? 3 : 6], [.35, i ? 4.4 : 9], [0, i ? 5 : 10]], 8), i % 2 ? 0xd8fbff : 0xffffff, { r: [Math.sin(a) * .28, 0, -Math.cos(a) * .28], t: [Math.cos(a) * r, 0, Math.sin(a) * r], glow: .2 }); }
        C.move({ geo: sp, n: 6, name: 'colonne d acqua', far: 420, pass: true, at(i, t, o) { const [n, k] = T0(i, t), q = (k - 1.7) / 1.1; if (q < 0 || q > 1) { o.on = false; return; } const [x, z] = land(i, n); o.wx = x; o.wz = z; o.sc = 1.5 * Math.sin(Math.PI * Math.min(1, q * 1.05)) + .05; o.wy = -1.5 - 3 * q * q; } });
        const pf = new C.Geo(); for (let i = 0; i < 7; i++) pf.add(C.gS(1, 10, 7), i ? 0xffffff : 0xffb040, { s: [1 - i * .05, 1 - i * .05, 1 - i * .05], t: [Math.cos(i * 2.4) * (i ? 1 : 0), Math.sin(i * 1.7) * .8, i * .75], glow: i ? .15 : 1.4 });
        C.move({ geo: pf, n: 6, name: 'vampate', far: 420, pass: true, at(i, t, o) { const k = T0(i, t)[1]; if (k > .8) { o.on = false; return; } const f = from(i), s = i % 2 ? -1 : 1; o.wx = f[0]; o.wz = f[2] + s * (2 + k * 4); o.wy = 8 + k * 2; o.ry = s > 0 ? 0 : Math.PI; o.sc = 1.2 + 2.6 * Math.sin(Math.PI * Math.min(1, k / .8)); } });
        /* bandiera pirata: pesce con le ossa incrociate */
        const fl = new C.Geo(), w = { an: 'wag', pv: [0, 0, 0], sp: .45, am: .22 }; fl.add(new T3.PlaneGeometry(15, 9, 12, 3).translate(-7.7, 0, 0), 0x1c2238, w).add(C.plate([[-3.2, 0], [-1, 2.2], [1.6, 1.7], [2.6, 0], [4.4, 1.8], [4.4, -1.8], [2.6, 0], [1.6, -1.7], [-1, -2.2]], .3), 0xffffff, { t: [-8, .5, 0], glow: .3, ...w }).add(C.gB(9, .7, .34), 0xffd84a, { r: [0, 0, .5], t: [-8, -2.4, 0], ...w }).add(C.gB(9, .7, .34), 0xffd84a, { r: [0, 0, -.5], t: [-8, -2.4, 0], ...w });
        C.one(new C.Geo().add(C.gC(.3, .42, 20, 9), 0x8a5a38, { t: [0, 0, 0] }).add(C.gS(.8, 12, 9), 0xffd84a, { t: [0, 10.3, 0], glow: .4 }), { pos: [560 + DX, 44, 69], name: 'asta' }); C.one(fl, { pos: [560 + DX, 49, 69], ry: .9, mat: 'creature', name: 'bandiera', far: 1200 });
      });
      C.section('cannone', U('nave0'), U('t1'), 170, () => {
        const c = new C.Geo(), prof = [[9, 0], [11.4, .6], [11.4, 3], [10.2, 4], [9.8, 12], [10.4, 13], [10, 14], [9.7, 24], [11.8, 27], [11.8, 29], [9, 29], [8.7, 4], [8.8, 0]]; c.add(C.lathe(prof, 26), 0xc08a3a, { r: [Math.PI / 2, 0, 0], t: [0, 2.2, 0] }).add(C.gT(10.9, .5, 8, 30), 0xffd87a, { t: [0, 2.2, 13] }).add(C.gT(10.6, .5, 8, 30), 0x4af0dc, { t: [0, 2.2, 28.6], glow: 1.1 });
        for (const s of [-1, 1]) { c.add(C.gC(5.2, 5.2, 1.6, 18), 0x7a4c30, { r: [0, 0, 1.57], t: [s * 13, 0, 9] }).add(C.gT(5, .5, 6, 20), 0x3a3a48, { r: [0, 1.57, 0], t: [s * 13.9, 0, 9] }).add(C.gC(1, 1, 2.6, 10), 0xffc84a, { r: [0, 0, 1.57], t: [s * 13.6, 0, 9] }); }
        C.one(c, { m: C.frame(sN + 33, 0, 0, { ry: Math.PI }), name: 'cannone', pass: true });
        C.scatter({ n: 14, a: U('nave0', -.4), b: U('nave2', .5), r: [9, 50], geo: [lib('barrel'), lib('crate', { s: 1.6 }), lib('chest')], rad: 1.6, h: 2, min: -.4, gap: 4, sc: [1, 1.5], name: 'casse' }); C.scatter({ n: 10, a: U('nave0', -.6), b: U('nave2', .7), r: [12, 60], geo: env('palm', { v: 0 }).geo, mat: 'foliage', rad: 2, h: 11, min: -.2, gap: 8, sc: [1, 1.5], name: 'palme' });
      });
      yield;
      /* ---- 5. tunnel sotto il mare ---- */
      const Ta = U('tuffo', .3), Tb = U('t7', .3);
      C.section('tunnel', Ta, Tb, 95, () => {
        const rb = env('tunnelRib', { lod: 1 }).geo; C.inst(rb, C.along(Ta, Tb, 27, { x: 'mid', sc: 1 }).map(q => { const k = (C.main.hwAt(q.s) + 3) / 13; q.m.scale(new V3(k, 1.06, 1)); return q; }), { name: 'costole', pass: true, far: 200, cell: 190 });
        /* il vetro si intuisce soltanto: le costole e un corrimano di ottone, niente superficie davanti ai pesci */
        const wire = (fx, h, r, c, g) => { const P = []; const a = S(Ta), b = S(Tb); for (let q = a; q <= b; q += 9) P.push(C.pos(q, fx * (C.main.hwAt(q) + 2.4), h).toArray()); return [C.sweep(P, r, 5), c, { glow: g }]; };
        const wr = new C.Geo(); for (const f of [-1, 1]) wr.add(...wire(f, 2.6, .13, 0xffd87a, .55)); C.one(wr, { name: 'filetti', pass: true });
        const bot = (x, z) => { const y = C.H(x, z); return y == null ? -34 : y; };
        for (const [v, c] of [[0, 0xff6a7a], [2, 0xffb03a], [4, 0xa86aff], [6, 0x4ad8c8]]) put('coral', { v, c, h: 0 }, C.along(U('t1', .2), U('t6', .6), 46, { x: 7 + v * .5, h: j => -1.6 + (j % 3) * .5, off: v * 5.7, side: 'alt', up: 1, sc: j => 1.9 + (j * 7 % 5) * .4, ry: j => j * 1.7 }), { name: 'coralli', mat: 'foliage', far: 120, cell: 200 });
        C.scatter({ n: 66, a: U('t1', .3), b: Tb, r: [6, 60], geo: [lib('seaweed', { h: 9 }), lib('coral', { c: 0xff7ab0 }), lib('coral', { kind: 1, c: 0xffc04a })], y: bot, max: -5, rad: 2.5, h: 8, sc: [1.6, 3.6], gap: 5, far: 170, cell: 420, name: 'fondale' });
        put('sunkenStatue', {}, [{ m: C.frame(S(U('t2', .6)), -26, -5, { up: 1, ry: 1.2, sc: 2.6 }) }, { m: C.frame(S(U('t5', .2)), 25, -4, { up: 1, ry: -1.2, sc: 2.2 }) }], { name: 'statue' });
C.beam(C.along(U('t1'), Tb, 24, { x: j => 7 + (j % 3) * 7, h: 32, side: 'alt' }).map((q, i) => ({ p: new V3().setFromMatrixPosition(q.m), h: 46, r: 4 + (i % 3) * 2.4, c: i % 2 ? 0xbafaff : 0xfff2c0, rz: .26, rx: .1 })), .2);
        if (L) {
          const sch = (n, u, x, h, o) => L.school(C, n, { at: C.pos(S(u), x, h), n: 12, lod: 1, r: 12, h: 7, sc: 1.7, ...o }); sch('fish1', U('t1', .7), -22, 6, { tint: [0xffb03a, 0xffe07a] }); sch('fish2', U('t2', .5), 24, 7, { tint: [0x5ad0ff, 0x8af0e0] }); sch('fish3', U('t3', .3), 24, 10, { n: 14, r: 15, tint: [0xff7ab0, 0xffffff] }); sch('fish1', U('t4', .5), -24, 7, { tint: [0x9affd8, 0xffe04a] }); sch('fish2', U('t6', .3), 21, 8, { n: 10, tint: [0xffb03a, 0x8af0e0] }); sch('fish1', U('t2'), 0, 17, { n: 14, r: 17, h: 4, tint: [0xff5a7a, 0xffd84a, 0x5affd8] }); sch('fish3', U('t5', .5), 23, 6, { n: 16, tint: [0xffa04a, 0xff6a6a] });
          /* la balena e il piccolo, sempre da lati opposti: una delle due c'e' a ogni passaggio. Incrocia la rotta proprio sopra la grande curva: si vede arrivare di fronte e passa sopra la testa */
          const W0 = C.pos(S(U('t2', .85)), 0, 0); L.move(C, 'whale', { n: 2, lod: 0, far: 700, pass: true, at(i, t, o) { const a = t * .17 + 1.2 + i * Math.PI; o.wx = W0.x - 14 + Math.sin(a) * 34; o.wz = W0.z + 14 + Math.cos(a) * 82; o.wy = W0.y + 27 + Math.sin(t * .35) * 2.5; o.ry = a + Math.PI / 2; o.rz = .12 * Math.sin(t * .3); o.sc = i ? 1.6 : 2.7; } });
          L.move(C, 'turtle', { n: 3, lod: 1, far: 220, pass: true, at(i, t, o) { const a = t * .16 + i * 2.1; o.s = S(U('t2', .2)) + ((t * 4 + i * 60) % 260); o.x = (i % 2 ? 1 : -1) * (17 + 3 * Math.sin(a)); o.h = 8 + 3 * Math.sin(a * 1.7); o.ry = Math.PI; o.sc = 1.6; } });
          /* il pesce stella entra sempre nello stesso varco */
          const k = C.main.kids[4]; L.move(C, 'sentinel', { n: 1, pass: true, at(i, t, o) { const q = (t % 7) / 7; o.path = k; o.s = 4 + q * (k.len * .4); o.h = 2.6 + Math.sin(t * 2) * .4; o.ry = Math.PI; o.sc = 1.1; o.st = q < .2 ? 2 : 0; o.k = q / .2; } });
        }
        const k = C.main.kids[4]; C.room({ path: k, a: 0, b: .8, kind: 'cave', pad: 1.6, h: 9, portal: false, col: 0x2f7a8a, col2: 0x3a5aa0 }); const G = C.along(.28, .72, 10, { path: k, x: .9, side: 'alt', rad: 0, ry: j => j }); C.inst(lib('coral', { c: 0xff7ad0, kind: 1 }), G, { name: 'coralli', pass: true, cell: 900 }); C.glow(G.map(q => ({ p: new V3().setFromMatrixPosition(q.m).add(new V3(0, 1.5, 0)), r: 4.5, c: 0xff7ad0 })), .5);
        /* ciuffi di kelp lungo il bordo: quello che si apre e' uno solo */
        const kp = new C.Geo(); for (let i = 0; i < 5; i++) { const a = i * 2.4, h = 5 + (i * 7 % 4); kp.add(C.sweep(Array.from({ length: 6 }, (_, k) => [Math.cos(a) * .7 + Math.sin(k * 1.2 + i) * .35, k * h / 5, Math.sin(a) * .7 + Math.cos(k + i) * .3]), k => .2 * (1.1 - k), 5), i % 2 ? 0x2f9a6a : 0x57c07a); for (let k = 1; k < 5; k++) kp.add(C.gS(.42, 6, 4), 0x8ae08a, { s: [1.5, .4, .8], r: [0, k * 2 + i, .4], t: [Math.cos(a) * .7 + Math.sin(k * 1.2 + i) * .35 + .4, k * h / 5, Math.sin(a) * .7 + Math.cos(k + i) * .3] }); }
        const kl = []; for (const [u, sd] of [['t1', -1], ['t2', 1], ['t3', 1], ['t4', -1], ['t5', -1]]) for (let q = 0; q < 9; q++) { const sq = S(U(u, .3)) + q * 4.4; kl.push({ m: C.frame(sq, sd * (C.main.hwAt(sq) + 3.4 + (q % 3) * .8), -.6, { up: 1, ry: q * 2, sc: .8 + (q * 5 % 4) * .12 }) }); } C.inst(kp, kl, { mat: 'foliage', name: 'kelp', pass: true, far: 170, cell: 300 });
      });
      yield;
      /* ---- 6. faro ---- */
      { const e = env('lighthouse', { r: 26, h: 60 }); C.one(e.geo, { pos: [FX, FY, FZ], ry: Math.PI / 4, mat: e.mat, name: 'faro', far: 2400 }); C.glow([{ p: [FX, FY + 67, FZ], r: 34, c: 0xffe08a }], .7);
      }
      C.section('dentro il faro', U('t7', .6), U('balzo', .2), 45, () => {
        /* pelle interna: intonaco chiaro, fregio di onde, cornici */
        const sk = new C.Geo(), RI = y => 24.9 - y * .068, bay = a => { a = ((a % TAU) + TAU) % TAU; return a; }, n = 40, bands = [[-2, 4, 0x2a7f98], [4, 5, 0xffc85a], [5, 19, 0xe8cfa6], [19, 20, 0xd84a40], [20, 34, 0x8fd0d4], [34, 35, 0xffc85a], [35, 48, 0xf0b088], [48, 49, 0xd84a40], [49, 58, 0x3a90a8]];
        const door = (a, y0) => { let d1 = Math.abs(bay(a - Math.PI / 4 + Math.PI) - Math.PI), d2 = Math.abs(bay(a - Math.PI * 1.25 + Math.PI) - Math.PI); return d1 < .5 && y0 < 12 || d2 < .52 && y0 > 34; };
        for (const [y0, y1, c] of bands) { const st = y1 - y0 > 6 ? 3 : 1; for (let q = 0; q < st; q++) { const a0 = y0 + (y1 - y0) * q / st, a1 = y0 + (y1 - y0) * (q + 1) / st, P = [], I = []; for (let i = 0; i < n; i++) { const u = i / n * TAU, v = (i + 1) / n * TAU; if (door((u + v) / 2, a0)) continue; const k = P.length / 3; for (const [a, y] of [[u, a0], [v, a0], [u, a1], [v, a1]]) P.push(Math.cos(a) * RI(y), y, Math.sin(a) * RI(y)); I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(P.map((x, i) => i % 3 === 1 ? 0 : -x / 25), 3)); g.setIndex(I); sk.add(g, c, { glow: 0 }); } }
        for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; if (door(a, 3)) continue; sk.add(C.gT(1.5, .22, 5, 12), 0xffffff, { s: [1, 1, .5], r: [0, Math.PI / 2 - a, 0], t: [Math.cos(a) * 24.4, 3.4, Math.sin(a) * 24.4], glow: .15 }); }
        C.one(sk, { pos: [FX, FY, FZ], name: 'intonaco', pass: true });
        /* finestroni sul mare: seguono la salita, col sole che entra */
        const wn = new C.Geo().add(C.plate([[-2.6, 0], [2.6, 0], [2.6, 5.4], [1.9, 7], [0, 7.8], [-1.9, 7], [-2.6, 5.4]], .2), 0x8adcff, { glow: .75 }).add(C.plate([[-2.6, 0], [2.6, 0], [2.6, 2.7], [-2.6, 2.7]], .26), 0x1fa8cc, { t: [0, 0, .04], glow: .55 }).add(C.gS(.8, 12, 8), 0xfff0b0, { s: [1, 1, .2], t: [1.1, 5.2, .16], glow: 1.4 }).add(C.gS(1, 10, 6), 0xffffff, { s: [1.2, .4, .15], t: [-1, 4.7, .18], glow: 1 }).add(C.plate([[0, 0], [1.5, 0], [.2, 2.1]], .08), 0xffffff, { t: [-1.6, 2.7, .2], glow: .9 });
        for (const x of [-2.9, 2.9]) wn.add(C.gB(.7, 6, .9), 0xc8905a, { t: [x, 2.8, .2] }); wn.add(C.gB(7.2, .7, 1.4), 0xe0b070, { t: [0, -.3, .4] }).add(C.gB(.22, 7.4, .4), 0xc8905a, { t: [0, 3.7, .3] }).add(C.gB(5.4, .22, .4), 0xc8905a, { t: [0, 2.8, .3] }); for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; wn.add(C.gB(1.15, .8, 1), i === 4 ? 0xffd87a : 0xc8905a, { r: [0, 0, a - Math.PI / 2], t: [Math.cos(a) * 2.9, 5.6 + Math.sin(a) * 2.6, .2] }); }
        const W1 = [], B1 = []; { const a = S(U('porta2', .7)), b = S(U('spiF', -.6)); for (let q = a; q < b; q += 15.5) { const P = C.pos(q, 0, 3.6), an = Math.atan2(P.z - FZ, P.x - FX), y = P.y - FY, r = RI(y + 3) - .25; if (door(an, y)) continue; const x = FX + Math.cos(an) * r, z = FZ + Math.sin(an) * r; W1.push(C.q(x, P.y - .4, z, 1.16, -an - Math.PI / 2)); B1.push({ p: new V3(x - Math.cos(an) * 1, P.y + 5, z - Math.sin(an) * 1), h: 15, r: 3.6, c: 0xffeebc, rz: -Math.cos(an) * .8, rx: Math.sin(an) * .8 }); } } C.inst(wn, W1, { name: 'finestroni', pass: true, cell: 1600 }); C.beam(B1.filter((_, i) => i % 2), .09);
        /* fregio di onde che sale con la strada e bandierine tese nel vuoto: danno il senso della velocita */
        const wv = new C.Geo().add(C.plate([[-1.15, 0], [1.15, 0], [1.15, 1], [.75, 1.7], [.2, 1.9], [-.35, 1.6], [-.1, 1.3], [.2, 1.35], [.1, 1], [-.5, .8], [-1.15, 1]], .22), 0xffffff, { glow: .1 }), wq = []; { const a = S(U('porta2', .7)), b = S(U('spiF', -.4)); for (let q = a, i = 0; q < b; q += 3, i++) { const P = C.pos(q, 0, 0), an = Math.atan2(P.z - FZ, P.x - FX), y = P.y - FY, r = RI(y + 12) - .5; if (door(an, y)) continue; wq.push(C.q(FX + Math.cos(an) * r, P.y + (i % 5 === 2 ? 1e3 : 9.2), FZ + Math.sin(an) * r, [1.35, 1.35, 1], -an - Math.PI / 2, [0x1f9ab8, 0x4ac8d0, 0xffffff][i % 3])); } } C.inst(wv, wq.filter(q => q.y < 500), { name: 'fregio', pass: true, cell: 1600 });
        const pn = new C.Geo(); for (let i = 0; i <= 8; i++) { const x = -1 + i / 4, y = 1.4 * x * x; if (i < 8) { const x2 = x + .25, y2 = 1.4 * x2 * x2; pn.add(C.sweep([[x * 6.6, y, 0], [x2 * 6.6, y2, 0]], .05, 4), 0xfff0d0).add(C.plate([[-.6, 0], [.6, 0], [0, -1.4]], .05), [0xff5f6a, 0xffd23a, 0x2fb8c0, 0xffffff][i % 4], { t: [(x + .125) * 6.6, (y + y2) / 2, 0], glow: .15 }); } } C.inst(pn, C.along(U('porta2', .9), U('spiF', -.5), 24, { x: 'mid', h: 10.4 }), { name: 'bandierine', pass: true, cell: 1600 });
        /* al centro: scala a chiocciola del guardiano, ingranaggi e la grande lampada che gira */
        const st = new C.Geo().add(C.gC(1.3, 1.6, 34, 14), 0xfff0d8, { t: [0, 17, 0] }); for (let i = 0; i < 66; i++) { const a = i * .34; st.add(C.gB(4.2, .3, 1.5), i % 2 ? 0xd89a5a : 0xc4834a, { r: [0, -a, 0], t: [Math.cos(a) * 3, 1 + i * .5, Math.sin(a) * 3] }); if (i % 3 === 0) st.add(C.gC(.09, .09, 2.2, 5), 0xffd87a, { t: [Math.cos(a) * 5, 2.1 + i * .5, Math.sin(a) * 5] }); } st.add(C.sweep(Array.from({ length: 67 }, (_, i) => [Math.cos(i * .34) * 5, 3.2 + i * .5, Math.sin(i * .34) * 5]), .15, 5), 0x2f8fa8);
        st.add(C.lathe([[0, 34], [7.6, 34], [8.2, 35], [7.6, 36], [0, 36]], 28), 0x2f8fa8).add(C.gT(7.9, .35, 7, 32), 0xffd87a, { r: [1.571, 0, 0], t: [0, 35, 0], glow: .3 }); C.one(st, { pos: [FX, FY, FZ], name: 'scala', pass: true });
        const lp = new C.Geo().add(C.lathe([[0, 0], [2.4, .4], [4.2, 2.6], [5, 6], [4.2, 9.4], [2.4, 11.6], [0, 12]], 24), 0xfff0a8, { glow: 1.25 }); for (let i = 0; i < 7; i++) { const y = 1.6 + i * 1.47, r = 5.35 - Math.pow(Math.abs(y - 6) / 6, 2) * 2.6; lp.add(C.gT(r, .3, 6, 30), i % 2 ? 0xffc84a : 0xffe8b0, { r: [1.571, 0, 0], t: [0, y, 0], glow: .35, an: 'spiny', pv: [0, 0, 0], sp: .12 }); } for (let i = 0; i < 6; i++) { const a = i * 1.047; lp.add(C.gB(.45, 12.4, .7), 0xd8963a, { r: [0, -a, 0], t: [Math.cos(a) * 5.7, 6, Math.sin(a) * 5.7], an: 'spiny', pv: [0, 0, 0], sp: .12 }); } for (const s of [-1, 1]) lp.add(C.gC(2.7, 2.2, 1.8, 18), 0xffffff, { r: [1.571, 0, 0], t: [0, 6, s * 5.6], glow: 1.5, an: 'spiny', pv: [0, 0, 0], sp: .12 });
        C.one(lp, { pos: [FX, FY + 36.4, FZ], mat: 'creature', name: 'lampada', pass: true }); C.glow([{ p: [FX, FY + 42.4, FZ], r: 15, c: 0xffe08a }], .4);
      });
      C.section('isola del faro', U('t6'), U('volo2'), 420, () => { C.scatter({ n: 26, a: U('t7'), b: U('porta2'), r: [4, 50], geo: [lib('palm', { seed: 1 }), lib('bush', { flower: 0xff7ab0 }), lib('grass', { r: 1.2 })], mat: 'foliage', rad: 1.6, h: 8, min: .6, gap: 5, name: 'verde' }); put('tikiTorch', {}, C.along(U('t7', .4), U('porta', .7), 11, { x: 1, up: 1, sc: 1.3 }), { name: 'torce', mat: 'creature' }); });
      yield;
      /* ---- 7. voli ---- */
      C.section('cielo', U('spiF'), U('att'), 420, () => { C.inst(lib('cloud', { r: 10 }), C.scatter({ n: 9, a: U('arc3', .5), b: U('port1', -.1), r: [6, 90], rad: 13, h: 9, y: (x, z, y) => y + rnd() * 30 - 14, gap: 24, sc: [.7, 1.6] }).concat(C.scatter({ n: 8, a: U('port2', .3), b: U('pl2'), r: [6, 80], rad: 13, h: 9, y: (x, z, y) => y + rnd() * 26 - 8, gap: 24, sc: [.6, 1.2] })), { mat: 'bob', name: 'nuvole', cell: 900 }); C.inst(lib('balloon'), C.scatter({ n: 6, a: U('volo1'), b: U('port1', -.2), r: [8, 46], rad: 7, h: 15, y: (x, z, y) => y - 4 + rnd() * 18, gap: 26 }), { mat: 'bob', name: 'mongolfiere', cell: 900 }); });
      /* ---- 7b. l'arcipelago: isole, guglie, arco gigante, trombe marine che sollevano, balena che salta ---- */
      const w4 = c => ({ value: new T3.Color(c) }), ARC = [[905, -335, 26], [762, -285, 30], [815, -452, 34], [705, -478, 26], [682, -300, 24], [606, -322, 28], [604, -498, 34], [520, -372, 26], [436, -418, 30], [540, -590, 30], [905, -470, 40], [745, -580, 40], [400, -640, 34]], VUL = [-56, -410];
      C.section('arcipelago', U('spiF'), U('port1', .05), 130, () => {
        const isle = v => { const g = new C.Geo(); g.add(rk(1, v * 5 + 1, 18), 0xffe2a4, { s: [27, 3.4, 23] }).add(rk(1, v * 5 + 2, 14), 0xf4d08e, { s: [15, 2.6, 12], t: [15, -.2, 9] }); for (const [x, z, r, h, i] of v ? [[-3, -2, 13, 21, 3], [8, 4, 9, 12, 4], [-10, 6, 8, 9, 5]] : [[0, -1, 15, 13, 3], [-9, 5, 8, 8, 4], [10, -5, 8, 17, 6]]) g.add(rk(1, v * 5 + i, 14), i % 2 ? 0x57b850 : 0x74cc56, { s: [r, h, r], t: [x, 1.4, z] }); for (let i = 0; i < 7; i++) g.add(rk(1, i + 30, 8), 0xb8947a, { s: [2.4 + i % 3, 2.8 + i % 2 * 2, 2.4], t: [Math.cos(i * .9 + v) * 23, .6, Math.sin(i * .9 + v) * 19] }); return g.build(); };
        const L2 = [[], []], PL = [], BS = []; ARC.forEach(([x, z, r], i) => { const k = r / 27; L2[i % 2].push(C.q(x, -1, z, k, i * 1.9)); BS.push(C.q(x, .5, z, [r * 2.1, 1, r * 1.9], i * 1.9)); for (let j = 0; j < 5; j++) { const a = i * 1.7 + j * 1.35, d = r * (.6 + .12 * (j % 3)); PL.push(C.q(x + Math.cos(a) * d, .8, z + Math.sin(a) * d * .85, 1.5 + (j * 3 % 4) * .22, a)); } });
        L2.forEach((l, v) => C.inst(isle(v), l, { mat: 'sand', name: 'isole', cell: 2400, far: 900 })); C.inst(lib('palm', { seed: 1 }), PL, { mat: 'foliage', name: 'palme isole', cell: 2400, far: 420 });
        /* bassifondi turchesi e anello di schiuma */
        const bs = new T3.CircleGeometry(1, 40).rotateX(-Math.PI / 2); BS.push(C.q(VUL[0], .5, VUL[1], [118, 1, 118], 0));
        const bm = C.smat('vec2 p=vU-.5;float a=atan(p.y,p.x),d=length(p)*2.;d+=.05*sin(a*5.+vW.x*.01)+.04*(ns(vW.xz*.05)-.5);vec3 c=mix(a1,a2,smoothstep(.45,.95,d));float f=smoothstep(.035,.0,abs(d-.56-.025*sin(uT*1.1+a*3.)))+.6*smoothstep(.02,.0,abs(d-.68-.02*sin(uT*.9+a*4.)));c=mix(c,vec3(1.),min(1.,f));gl_FragColor=vec4(haze(c,vW),max(f*.9,smoothstep(1.,.5,d)*.85));', { a1: w4(0x8cf8dc), a2: w4(0x28c4d4) }, { transparent: true, depthWrite: false }); C.inst(bs, BS, { mat: bm, name: 'bassifondi', pass: true, cell: 4000, far: 1500, order: 1 });
        /* guglie: a coppie ai lati della rotta bassa, si passa in mezzo */
        const gl = [[], []]; [[U('volo2', .3), 40, 3.1], [U('volo2', .55), -42, 3.5], [U('arc1', -.05), 42, 3.8], [U('arc1', .3), -40, 3], [U('arc1', .7), 42, 3.3], [U('arc2', .55), -44, 4], [U('arc2', .85), 43, 3.4], [U('arc3', .3), -45, 4.4], [U('arc3', .55), 48, 4.8]].forEach(([u, x, k], i) => { const p = C.pos(S(u), Math.sign(x) * (28 + 6.4 * k), 0); gl[i % 2].push(C.q(p.x, -3, p.z, [k * .6, k * (1 + i % 3 * .12), k * .6], i * 2)); });
        gl.forEach((l, v) => C.inst(ST[v], l, { mat: 'rock', name: 'guglie', cell: 2400, far: 900 }));
        /* l'arco gigante: ci si vola dentro */
        { const q = C.frame(S(U('arc2', -.02)), 0, 0, { up: 1 }), p = new V3().setFromMatrixPosition(q); q.setPosition(p.x, -2, p.z); q.scale(new V3(1.75, 2.3, 2)); C.inst(ARCO, [{ m: q }], { mat: 'rock', name: 'arco gigante', far: 1200, cell: 4000 }); }
        /* trombe marine */
        const tb = new T3.LatheGeometry(Array.from({ length: 13 }, (_, i) => { const k = i / 12; return new T3.Vector2(2.6 + 3.6 * Math.exp(-k * 14) + 8.6 * Math.pow(k, 1.7), k * 84); }), 26), tm = C.smat('float h=vU.y,s=fract(vU.x*3.+h*5.5-uT*.9),n=ns(vec2(vU.x*22.+h*30.-uT*7.,h*9.));float k=smoothstep(.0,.2,s)*smoothstep(.62,.4,s);vec3 c=mix(a1,vec3(1.),k*.8+.3*n);float rim=1.-abs(dot(normalize(vN),normalize(cameraPosition-vW)));gl_FragColor=vec4(haze(c,vW),(.16+.42*k+.4*step(.74,n)+.35*rim*rim)*smoothstep(0.,.03,h)*smoothstep(1.,.72,h));', { a1: w4(0x7fe6f4) }, { transparent: true, depthWrite: false, vx: 'float hh=position.y/84.;q.x+=sin(uT*1.4+hh*5.)*4.*hh*(1.-hh);q.z+=cos(uT*1.1+hh*6.)*4.*hh*(1.-hh);' });
        const TR = [[U('arc2', .4), -12], [U('arc3', .2), 11], [U('arc4', .05), -6]].map(([u, x]) => { const p = C.pos(S(u), x, 0); return C.q(p.x, 0, p.z, 1, 0); }); C.inst(tb, TR, { mat: tm, name: 'trombe marine', pass: true, cell: 4000, far: 700, order: 4 });
        C.inst(new C.Geo().add(C.gS(1, 8, 6), 0xffffff, { glow: .3 }), TR.flatMap(q => { const p = new V3().setFromMatrixPosition(q.m || q); return Array.from({ length: 9 }, (_, i) => C.q(p.x + Math.cos(i * .7) * 7, .4, p.z + Math.sin(i * .7) * 7, 1.8 + (i * 3 % 4) * .5, i)); }), { mat: 'bob', name: 'spuma trombe', pass: true, cell: 4000, far: 420 });
        if (L) { const wp = C.pos(S(U('arc1', .35)), 48, 0); L.move(C, 'whale', { n: 1, lod: 1, far: 520, pass: true, at(i, t, o) { const q = (t % 6.5) / 4.2; o.on = q < 1; if (!o.on) return; o.wx = wp.x + 30 - 62 * q; o.wz = wp.z - 6; o.wy = -13 + 34 * Math.sin(Math.PI * q); o.ry = -Math.PI / 2; o.rx = -Math.cos(Math.PI * q) * .9; o.sc = 1.7; } }); }
        C.move({ geo: SAIL, n: 5, name: 'regata', far: 700, pass: true, mat: 'float', at(i, t, o) { const a = t * .035 + i * 1.26; o.wx = 690 + Math.cos(a) * 150; o.wz = -400 + Math.sin(a) * 120; o.wy = .2; o.ry = -a; o.sc = 1.7; } });
      });
      /* ostacoli del volo: pilastri da scavalcare o aggirare e mongolfiere che salgono e scendono in mezzo alla rotta */
      { const pg = new C.Geo(), PI_ = [[U('volo2', .3), 1, 15], [U('arc1', .8), -8, 12], [U('arc3', .6), 0, 17]].map(([u, x, h]) => ({ s: S(u), x, h })); { const pr = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pr.push([(5.6 - 2 * Math.sin(k * 2.6) + .5 * Math.sin(k * 31) + (k > .9 ? .5 : 0)) * (i === 20 ? .75 : 1), -50 + 88 * k]); } pr.push([0, 38.4]); const q = C.lathe(pr, 13), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getZ(i), P.getX(i)), n = 1 + .13 * Math.sin(a * 3 + y * .06) + .07 * Math.sin(a * 5 - y * .11); P.setXYZ(i, P.getX(i) * n + 1.2 * Math.sin(y * .07), y, P.getZ(i) * n); } q.computeVertexNormals(); pg.add(q, 0xc8a888); for (let i = 0; i < 4; i++) pg.add(rk(1, 9 + i, 11), i % 2 ? 0x57b850 : 0x74cc56, { s: [i ? 2.3 : 4.3, i ? 1.3 : 2.1, i ? 2.3 : 4.3], t: [i ? Math.cos(i * 2.1) * 2.9 : .5, 38.4 + (i ? .2 : .5), i ? Math.sin(i * 2.1) * 2.9 : 0] }); }
        C.actor({ name: 'pilastri del volo', geo: pg, mat: 'rock', n: 3, r: 4.3, hgt: 40, hit: 'push', tell: false, far: 600, at(i, t, o) { const q = PI_[i]; o.s = q.s; o.x = q.x; o.h = q.h - 40; o.sc = 1; } });
        const MB = [[U('volo1', .85), 3], [U('arc2', .8), 1], [U('arc4', .5), 8], [U('vul', .55), 5], [U('pl1', -.3), 0]]; C.actor({ name: 'mongolfiere vaganti', geo: lib('balloon'), n: 5, r: 4.4, hgt: 13, hit: 'bounce', tell: false, far: 300, at(i, t, o) { const q = MB[i]; o.s = S(q[0]); o.x = q[1] + 7 * Math.sin(t * .55 + i * 1.7); o.h = 7 + 6 * Math.sin(t * .8 + i * 2.3); o.sc = .9; } }); }
      /* gran finale: archi di nuvola e isolette sospese che annunciano il giardino */
      C.section('porta del cielo', U('arc3'), U('port1', .05), 420, () => {
        const nu = new C.Geo(); for (let i = 0; i < 34; i++) { const a = Math.PI * 2 * i / 34, d = (i * 5 % 3 - 1) * 2.2; nu.add(C.gS(4.6 + (i * 7 % 5) * .75, 11, 8), i % 4 ? 0xffffff : 0xffeedd, { s: [1.15, .95, 1.1], t: [Math.cos(a) * (34 + d), Math.sin(a) * (26 + d) + 14, (i % 4 - 1.5) * 2.1], glow: .55 }); }
        C.inst(nu, [U('arc3', .72), U('arc4', .15), U('arc4', .58)].map((u, i) => ({ m: C.frame(S(u), 0, 2, { up: 1, sc: 1.05 - i * .07 }) })), { name: 'archi di nuvola', pass: true, cell: 4000, far: 520 });
        [0, 1].forEach(v => { const e = env('paradiseIsland', { r: 14, v, lod: 1 }); C.inst(e.geo, [[U('arc3', .95), -52, 10], [U('arc4', .4), 50, 16], [U('arc4', .8), -48, 2], [U('arc3', .5), -66, 26]].filter((_, i) => i % 2 === v).map(([u, x, h], i) => ({ m: C.frame(S(u), x, h, { up: 1, sc: 1.1, ry: i * 2 }) })), { mat: e.mat, name: 'isolette', cell: 4000, far: 420 }); });
      });
      /* ---- 7c. il vulcano: si esce dal giardino e si passa sopra il cratere, la corrente calda solleva ---- */
      C.section('vulcano', U('port2', -.15), U('pl1'), 300, () => {
        const n = 34, P = [], I = [], prof = [[62, -4], [50, 3], [40, 11], [30, 23], [22, 36], [16.5, 46], [14.5, 48.5], [12.6, 47], [11, 42], [.1, 40]], pal = [0xffe2a4, 0x74c654, 0x57b04a, 0x6f8a4c, 0x8a6a58, 0x74524c, 0x5c403f, 0x7a3a30, 0xb84a26, 0xff8a2a];
        prof.forEach(([r, y], j) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + (j < 7 ? .1 * Math.sin(a * 6 + j * .7) + .07 * Math.sin(a * 11 + j) : 0); P.push(Math.cos(a) * r * k, y + (j && j < 8 ? 1.3 * Math.sin(a * 5 + j) : 0), Math.sin(a) * r * k); if (j) { const e = (i + 1) % n, q = j * n; I.push(q - n + i, q + i, q - n + e, q - n + e, q + i, q + e); } } });
        const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const vg = new C.Geo(); for (let j = 1; j < prof.length; j++) { const h = new T3.BufferGeometry(), a = (j - 1) * n * 3, c = 2 * n * 3; h.setAttribute('position', new T3.Float32BufferAttribute(P.slice(a, a + c), 3)); h.setAttribute('normal', new T3.Float32BufferAttribute(Array.from(g.attributes.normal.array.slice(a, a + c)), 3)); h.setIndex(I.slice((j - 1) * n * 6, j * n * 6).map(q => q - (j - 1) * n)); vg.add(h, pal[j], j >= 8 ? { glow: j > 8 ? 1.5 : .6 } : {}); }
        for (let i = 0; i < 4; i++) { const a = i * 1.7 + .5; vg.add(C.sweep([[15, 47], [22, 37], [31, 23], [42, 11], [54, 1]].map(([r, y], q) => [Math.cos(a + q * .05) * r, y, Math.sin(a + q * .05) * r]), k => 1.5 + k * 1.6, 6), 0xff7a1e, { glow: 1.25 }); }
        C.one(vg, { pos: [VUL[0], 0, VUL[1]], mat: 'rock', name: 'vulcano', far: 1500 }); C.glow([{ p: [VUL[0], 45, VUL[1]], r: 24, c: 0xff7a2a }], .8);
        C.inst(lib('palm', { seed: 1 }), Array.from({ length: 14 }, (_, i) => { const a = i * .45, r = 47 + (i % 3) * 3; return C.q(VUL[0] + Math.cos(a) * r, 3, VUL[1] + Math.sin(a) * r, 1.7 + i % 3 * .3, a); }), { mat: 'foliage', name: 'palme isole', cell: 4000, far: 420 });
        const pf = new C.Geo(); for (let i = 0; i < 7; i++) pf.add(C.gS(.85 - i * .05, 10, 7), i % 2 ? 0xffffff : 0xffe6d8, { t: [Math.cos(i * 1.9) * .95, Math.sin(i * 2.3) * .55, Math.sin(i * 1.9) * .95], glow: .55 });
        C.move({ geo: pf, n: 8, name: 'fumo', pass: true, far: 290, at(i, t, o) { const q = (t * .085 + i / 8) % 1, a = i * 2.4; const sd = i % 2 ? 1 : -1; o.wx = VUL[0] + sd * (15 + q * 44) + Math.cos(a) * 4; o.wz = VUL[1] - 6 + Math.sin(a) * 9; o.wy = 46 + q * 50; o.ry = a + t * .2; o.sc = (2.2 + q * 7.5) * Math.sin(Math.PI * Math.min(1, q)) ** .5 + .01; } });
        /* lapilli: scintille in arco, solo spettacolo */
        C.move({ geo: new C.Geo().add(rk(.9, 3, 7), 0xffa03a, { glow: 1.4 }), n: 10, name: 'lapilli', pass: true, far: 420, at(i, t, o) { const q = (t / 2.4 + i * .173) % 1, a = i * 2.4, r = q * (20 + i % 4 * 5); o.wx = VUL[0] + Math.cos(a) * r; o.wz = VUL[1] + Math.sin(a) * r; o.wy = 44 + 96 * q * (1 - q) * (.8 + i % 3 * .3) - 30 * q * q; o.sc = 1.2 - q * .6; o.rx = t * 3; } });
        /* aquiloni della festa sopra il porto */
        const kt = new C.Geo().add(C.plate([[0, 2.6], [1.7, .5], [0, -2.6], [-1.7, .5]], .12), 0xffffff, { glow: .15 }).add(C.plate([[0, 2.6], [1.7, .5], [0, .5]], .16), 0xffd23a, { glow: .2 }).add(C.plate([[0, -2.6], [-1.7, .5], [0, .5]], .16), 0xff5f6a, { glow: .2 }); for (let i = 0; i < 5; i++) kt.add(C.plate([[-.5, 0], [.5, .4], [.5, -.4], [-.5, .4]], .08), [0xff5f6a, 0xffd23a, 0x3fc8c0][i % 3], { t: [Math.sin(i * 1.2) * .5, -3.6 - i * 1.25, 0], an: 'wag', pv: [0, -2.6, 0], sp: .8, am: .16 });
        C.move({ geo: kt, n: 10, name: 'aquiloni', pass: true, far: 420, at(i, t, o) { o.s = S(U('vul2', -.1)) + i * 21; o.x = (i % 2 ? 1 : -1) * (25 + (i * 5 % 9)) + 2 * Math.sin(t * .8 + i); o.h = 5 + (i * 7 % 13) + 1.6 * Math.sin(t * 1.1 + i * 2); o.rz = .25 * Math.sin(t * .9 + i); o.sc = 1.8; } });
        C.move({ geo: SAIL, n: 6, name: 'barche a vela', far: 600, pass: true, mat: 'float', at(i, t, o) { const a = t * .04 + i * 1.05; o.wx = 66 + Math.cos(a) * 46; o.wz = -230 + Math.sin(a) * 70; o.wy = .2; o.ry = -a; o.sc = 1.6; } });
      });
      if (L) L.move(C, 'gull', { n: 6, lod: 1, pass: true, far: 260, at(i, t, o) { o.st = 4; o.k = (t * 1.2 + i * .37) % 1; o.s = S(U('balzo', .3)) + ((t * 22 + i * 9) % 560); o.x = (i % 2 ? 1 : -1) * (6 + Math.abs(i - 5) * 2.4); o.h = 13 + Math.sin(t + i) * 2; o.ry = Math.PI; o.sc = 1.5; } });
      yield;
      /* ---- 8. giardino sospeso ---- */
      C.dimension('giardino', { portal: 0xffd36a, pal: { top: 0x5a6ae0, mid: 0xffa8c0, hor: 0xffe6a0, sun: 0xfff6c8, fog: 0xffd8b4, light: 0xffe2a0, hemi: 0xffd0e0, ground: 0xb0c878, rim: 0xfff0b0 }, near: 90, far: 900, light: 1.1, fogY: -1e4 }, () => {
        const g0 = U('port1', .3), g1 = U('port2', -.4);
        const isle = new C.Geo(), lawn = [], tp = new T3.CylinderGeometry(33, 31, 1.6, 30, 1), tP = tp.attributes.position; for (let i = 0; i < tP.count; i++) { const a = Math.atan2(tP.getZ(i), tP.getX(i)), k = 1 + .1 * Math.sin(a * 3) + .06 * Math.sin(a * 7 + 1); tP.setX(i, tP.getX(i) * k); tP.setZ(i, tP.getZ(i) * k); } tp.computeVertexNormals(); isle.add(tp, 0x86d85c, { t: [0, -.8, 0] });
        for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 6 + (i * 13 % 25); isle.add(C.gS(1, 6, 3), i % 2 ? 0x9ce868 : 0x74cc50, { s: [2.6 + i % 3, .5, 2.2 + i % 4], t: [Math.cos(a) * r, -.1, Math.sin(a) * r] }); } for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; isle.add(rk(9, i), i % 2 ? 0xd49e74 : 0xc08a68, { s: [1, 1.5, 1], t: [Math.cos(a) * 23, -19 - (i % 3) * 2, Math.sin(a) * 23] }); if (i < 7) isle.add(rk(11, i + 20), 0xb88464, { s: [1, 1.7, 1], t: [Math.cos(a * 2.3) * 11, -30 - (i % 3) * 5, Math.sin(a * 2.3) * 11] }); }
        C.along(g0, g1, 70, { x: 'mid' }).forEach((q, j) => { lawn.push({ m: C.frame(q.s, 0, -2.5, { ry: j * 1.9, sc: [1 + (j % 3) * .12, 1, 1.12 - (j % 2) * .14] }) }); }); C.inst(isle, lawn, { name: 'isola', pass: true, far: 500, cell: 300 });
        const far = C.scatter({ n: 7, a: g0, b: g1, r: [40, 130], pow: 1, rad: 24, h: 26, y: (x, z, y) => y + (rnd() < .4 ? -26 - rnd() * 16 : 8 + rnd() * 34), gap: 50, sc: [1, 1.9] }); [0, 1].forEach(v => { const e = env('paradiseIsland', { r: 14, v, lod: 1 }), l = far.filter((_, i) => i % 2 === v); C.inst(e.geo, l, { mat: e.mat, name: 'isolette', far: 330, cell: 900 }); const F = []; for (const q of l) for (const f of e.falls || []) { const a = new V3(...(f.p || [f.x, f.y, f.z])).applyMatrix4(q.m), sc = q.m.getMaxScaleOnAxis(), ry = Math.atan2(q.m.elements[8], q.m.elements[0]); F.push({ x: a.x, y: a.y, z: a.z, w: (f.w || 3) * sc, h: (f.h || 20) * sc * 3.4, ry: (f.ry || 0) + ry }); } if (F.length) C.fall(F, { c: 0xffffff, c2: 0x9ae8f8, pass: true }); });
        for (const [c, v, n, h] of [[0xff6aa8, 0, 7, 12], [0xffc23a, 1, 6, 9], [0x9a7aff, 2, 6, 14]]) { const e = env('giantFlower', { h, c, v }); C.scatter({ n, a: g0, b: g1, r: [3.5, 14], rad: 3, h, y: (x, z, y) => y - 1.6, gap: 11, sc: [.8, 1.35], geo: e.geo, mat: 'foliage', name: 'fiori giganti', cell: 900 }); }
        C.scatter({ n: 110, a: g0, b: g1, r: [1, 15], geo: [lib('flower', { h: 1.6, c: 0xff7ac8 }), lib('flower', { h: 1.3, c: 0xffe04a }), lib('grass', { r: 1.1 })], mat: 'foliage', rad: 1, h: 2, y: (x, z, y) => y - 1.2, cell: 500, far: 190, name: 'prato' });
        /* le cascate nascono dal prato accanto alla strada e cadono nel vuoto, 70 metri fino alle nuvole */
        const FA = [], LK = new C.Geo().add(C.gS(1, 16, 6), 0x5fd8f0, { s: [5.6, .3, 4.2], glow: .35 }); const LL = []; C.along(g0, g1, 39, { x: 'mid', up: 1 }).forEach((q, j) => { if (j % 2 && j % 4 !== 1) return; const sd = j % 4 < 2 ? 1 : -1, w = C.main.hwAt(q.s), P = C.pos(q.s, sd * (w + 15), -2), N = C.pos(q.s, sd * (w + 25), -2), ry = Math.atan2(N.x - P.x, N.z - P.z), E = P.clone().lerp(N, .62); FA.push({ x: E.x, y: E.y + .3, z: E.z, w: 9, h: 74, ry }); LL.push(C.q(P.x, P.y + .3, P.z, 1.1, ry)); }); C.inst(LK, LL, { name: 'laghetti', cell: 900, pass: true }); if (FA.length) C.fall(FA, { c: 0xffffff, c2: 0x8ae4ff, pass: true, far: 420 });
        /* arcobaleno: nasce davanti a chi entra e scavalca tutta la grande curva */
        const rb = new C.Geo(); [0xff6a7a, 0xffa84a, 0xffe45a, 0x7ae07a, 0x5ac8ff, 0x8a7aff].forEach((c, i) => rb.add(new T3.TorusGeometry(118 - i * 3.4, 1.72, 5, 48, Math.PI), c, { glow: .75 })); const RB = C.pos(S(U('par3', .3)), 0, 0); C.one(rb, { pos: [RB.x - 30, RB.y - 34, RB.z - 40], ry: .55, name: 'arcobaleno', pass: true, far: 1200 });
        if (L) { L.school(C, 'butterfly', { at: C.pos(S(U('par2')), 0, 10), n: 26, r: 14, h: 6, v: .22, sc: 1.6, tint: [0xff7ac0, 0xffe04a, 0x7ad8ff, 0xffffff] }); L.school(C, 'butterfly', { at: C.pos(S(U('par5')), 0, 10), n: 26, r: 14, h: 6, v: .22, sc: 1.6, tint: [0xffa04a, 0xb89aff, 0xffffff] }); }
        /* archi di petali: scandiscono il giro */
        const pa = new C.Geo(); for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pa.add(C.gS(1, 8, 6), 0x5fb85a, { s: [1, 1.7, 1], r: [0, 0, a], t: [Math.cos(a) * 15.5, Math.sin(a) * 14 - 1, 0] }); if (i % 2) for (let j = 0; j < 5; j++) pa.add(C.gS(1, 7, 5), [0xff8ac0, 0xffd86a, 0xffffff, 0xb89aff][(i >> 1) % 4], { s: [.9, 1.5, .4], r: [0, 0, j * 1.257], t: [Math.cos(a) * 15.5 - Math.sin(j * 1.257) * 1.3, Math.sin(a) * 14 - 1 + Math.cos(j * 1.257) * 1.3, 1.2], glow: .12 }); }
        C.inst(pa, C.along(U('par1', .1), g1, 74, { x: 'mid', up: 1 }).map(q => { const k = (C.main.hwAt(q.s) + 4.5) / 15; q.m.scale(new V3(k, 1.05, 1)); return q; }), { name: 'archi di fiori', cell: 900 });
        C.inst(lib('cloud', { r: 14 }), C.scatter({ n: 13, a: g0, b: g1, r: [10, 260], pow: 1, rad: 10, h: 6, y: (x, z, y) => y - 46 - rnd() * 16, gap: 30, sc: [1.4, 3] }), { mat: 'bob', name: 'mare di nuvole', cell: 900 });
        if (L) { L.move(C, 'gull', { n: 5, lod: 1, pass: true, at(i, t, o) { const a = t * .3 + i * .8; o.st = 4; o.k = (t + i * .3) % 1; o.s = S(U('par3')); o.x = Math.cos(a) * (24 + i * 3); o.h = 16 + i + 3 * Math.sin(a * 2); o.ry = -a; o.sc = 1.4; } }); }
      });
      const tr = new C.Geo(); for (let j = 0; j < 8; j++) tr.add(C.gS(1, 9, 6), j % 2 ? 0xff7ab8 : 0xffa0d0, { s: [1.1, .3, 2], r: [0, j * .785, 0], t: [Math.sin(j * .785) * 1.9, .45, Math.cos(j * .785) * 1.9] }); tr.add(C.gS(1.4, 12, 7), 0xffd84a, { s: [1, .5, 1], t: [0, .6, 0], glow: .5 });
      C.actor({ name: 'fiore molla', geo: tr, n: 3, r: 2.9, hgt: 1.6, hit: 'launch', tell: { k: 'ring', c: 0xffe07a }, at(i, t, o) { o.s = S([U('par1', .7), U('par3', .5), U('par5', .5)][i]); o.x = [4, -5, 3][i]; o.sc = 1 + .06 * Math.sin(t * 3 + i); } });
      /* ---- marea: 0 alta, 1 bassa. Segue il giro di chi si guarda ---- */
      let tide = -1, roads = null; const kid = C.main.kids[1], mid = C.pos(kid.len / 2, 0, 0, kid);
      const sink = (g, y) => { g.position.y = y; g.updateMatrix(); g.matrixWorldNeedsUpdate = true; };
      return { _: C.onUpdate((now, dt, cam, time, f) => {
        const lap = f && f.lap || 0, w = lap >= 2 ? 1 : lap >= 1 ? .45 : 0; tide = tide < 0 ? w : tide + (w - tide) * (1 - Math.exp(-.7 * dt)); if (Math.abs(w - tide) < .002) tide = w;
        if (!roads) { for (const c of C.world.stats.culls) if (c.m.userData.road) { if (Math.hypot(c.c.x - FX, c.c.z - FZ) < 30 && c.c.y > 6) c.far = 75; else if (c.c.y < -4) c.far = 200; else c.far = Math.min(c.far || 1e9, 380); }
          roads = []; C.world.group.traverse(m => { if (m.isMesh && m.userData.road && m.geometry) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere; if (b.center.distanceTo(mid) < 45 && b.radius < kid.len * .75) roads.push(m); } }); }
        const y = -5 * (1 - C.smooth((tide - .45) / .55)); for (const m of roads) sink(m, y); for (const g of tideFx) sink(g, y); if (C.world.sea) sink(C.world.sea, .15 - .5 * tide);
      }) };
    }
  });
}
