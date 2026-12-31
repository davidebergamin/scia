/* Tempio delle Scimmie — radici, albero-mondo, villaggio sospeso, liane, foresta degli spiriti, fiume in piena, cascata, tempio, terrazze.
   L'albero-mondo si vede dalla partenza e ci si sale attorno; il tempio si vede dalla cascata e ci si entra dalla bocca. */
{
  /* tutto spostato lontano dall'origine: i blocchi di C.inst si spezzano a x=0 e z=0 */
  const OX = 700, OZ = 560, sh = l => l.map(([x, y, z]) => [x + OX, y, z + OZ]);
  const P = [], at = {}, p = (n, ...q) => { if (n) at[n] = P.length; P.push(...sh(q)); };
  const TX = 150 + OX, TZ = 405 + OZ, TR = 31;
  /* 1 radura */
  p('via', [0, 30, 0]); p('via2', [0, 30, 78]);
  /* 2 sentiero delle radici */
  p('rad1', [-8, 30, 148]); p('rad2', [-46, 31, 200]); p('rad3', [-56, 32, 258]); p('rad4', [-20, 33, 310]); p('rad5', [36, 34, 326]); p('rad6', [92, 35, 362]);
  /* 3 spirale attorno all'albero-mondo */
  at.spi = P.length; P.push(...helix(TX, TZ, TR, -.25, .75, 36.5, 57, 10)); at.spiF = P.length - 1;
  /* 4 villaggio */
  p('vil', [206, 58, 372]); p('vil2', [262, 58, 362]); p('vil3', [320, 57, 360]); p('orlo', [376, 57, 342]);
  /* 5 rete di liane sulla gola */
  p('lia', [430, 56, 302]); p('lia2', [466, 54, 240]); p('lia3', [476, 51, 172]); p('velo', [466, 48, 108]);
  /* 6 foresta degli spiriti */
  p('sp1', [450, 46, 48]); p('sp2', [468, 44, -12]); p('sp3', [524, 42, -48]); p('sp4', [572, 41, -102]); p('sp5', [566, 40, -172]); p('sp6', [514, 39, -218]); p('sp7', [448, 38, -222]); p('velo2', [390, 37, -206]);
  /* 7 fiume in piena */
  p('riva', [334, 36, -200]); p('f1', [280, 33.6, -232]); p('f2', [222, 31, -252]); p('f3', [164, 28.4, -226]); p('f4', [108, 26, -186]); p('f5', [48, 24, -190]); p('labbro', [-6, 23, -214]);
  /* 8 salto dalla cascata */
  p('v1', [-66, 14, -232]); p('v2', [-128, -10, -238]); p('v3', [-184, -29, -232]); p('atr', [-238, -34, -218]);
  /* 9 tempio */
  p('t1', [-290, -34, -204]); p('t2', [-340, -34, -186]); p('t3', [-374, -34, -142]); p('t4', [-382, -34.6, -84]); p('t5', [-380, -36, -22]); p('t6', [-372, -38, 40]);
  /* 10 terrazze del sole */
  p('c1', [-338, -36, 92]); p('c2', [-276, -29, 112]); p('c3', [-206, -19, 104]); p('c4', [-148, -9, 66]); p('c5', [-140, 1, 2]); p('c6', [-164, 10, -52]); p('c7', [-128, 19, -102]); p('c8', [-68, 26, -112]); p('c9', [-16, 29.6, -72]);
  const N = P.length, U = (n, f = 0) => ((at[n] + f) % N + N) % N;
  const PR = 8.4; // periodo delle fauci di pietra
  const fauci = t => { const q = ((t % PR) + PR) % PR; return q < 3.6; };
  /* posti di vedetta: [u, lato, corsie] */
  const POSTI = [[U('rad4', .55), 1], [U('vil', .4), -1], [U('vil3', -.1), 1], [U('c2', .45), 1], [U('c5', -.1), -1], [U('c8', .1), -1]];
  const CP = 5.2, noce = (j, k, t, o) => { /* tempo q nel ciclo, bersaglio (ds, x frazione) */ const T = t + j * 1.7 + k * .45, n = Math.floor(T / CP); o.q = T - n * CP; o.n = n; const h = ((n * 7 + j * 5) % 3 + 3) % 3; o.ds = (k - .5) * 13; o.x = [-.62, 0, .62][(h + k) % 3]; return o; };
  const Q0 = { q: 0, n: 0, ds: 0, x: 0 }, plauso = POSTI.map(() => -99);
  /* lastre d'arenaria con muschio nelle fughe e spirali del sole */
  const lastre = (g, e, p, r) => {
    g.fillStyle = '#5d7a3e'; g.fillRect(0, 0, 512, 1024); const c = ['#d8c79c', '#cbb888', '#e2d3aa', '#bfae82', '#d0c096'], W = [[0, 150, 212, 150], [0, 106, 150, 150, 106]];
    for (let j = 0; j < 8; j++) { const w = W[j % 2]; let x = 0; for (let i = 1; i < w.length; i++) { const y = j * 128; g.fillStyle = c[r() * 5 | 0]; g.beginPath(); g.roundRect(x + 5, y + 5, w[i] - 10, 118, 14); g.fill(); g.fillStyle = 'rgba(255,250,220,.35)'; g.fillRect(x + 16, y + 9, w[i] - 32, 6); g.fillStyle = 'rgba(90,70,40,.28)'; g.fillRect(x + 14, y + 112, w[i] - 28, 7); if (r() < .4) { g.fillStyle = 'rgba(96,140,62,.6)'; g.beginPath(); g.ellipse(x + 10 + r() * (w[i] - 20), y + (r() < .5 ? 12 : 116), 22 + r() * 20, 9, 0, 0, 7); g.fill(); } x += w[i]; } }
    for (const y of [192, 704]) { g.strokeStyle = 'rgba(200,110,60,.75)'; g.lineWidth = 9; g.beginPath(); for (let a = 0; a < 13; a += .3) { const q = 5 + a * 3.4; g.lineTo(256 + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(256 + Math.cos(a) * 58, y + Math.sin(a) * 58); g.lineTo(256 + Math.cos(a) * 72, y + Math.sin(a) * 72); g.stroke(); } }
    g.fillStyle = '#c8764a'; g.fillRect(14, 0, 13, 1024); g.fillRect(485, 0, 13, 1024);
  };
  MAP({
    id: 'giungla', name: 'Tempio delle Scimmie', sub: 'Chi ha stile viene applaudito', blurb: 'Un albero gigante, liane, spiriti, un fiume in piena e un tempio che rotola', level: 2, laps: 3,
    music: { bpm: 122, root: 41, prog: [0, 3, 5, 4], minor: true, style: 'giungla' },
    pal: { top: 0x2a86a8, mid: 0x9adcc0, hor: 0xffe2a0, sun: 0xffe6a8, fog: 0xcfe8b4, light: 0xffe2a8, hemi: 0xb4ecd0, ground: 0x7a8a4a, rim: 0xffe8a0, road: '#c08a56', road2: '#a87444', line: '#ffe9b8', trim: 0xffb52e, trim2: 0x2f7a4a, body: 0x6a4630, sea1: 0x6af0d0, sea2: 0x0f8a8a },
    sunDir: [-.5, .5, .5], sunI: 2.4, hemiI: 1.6, sea: null, fogNear: 110, fogFar: 1050, fogH: .5, fogY: 0, road: 'dirt', sky: { cloud: .8, ridge: 1, ridgeC: 0x4f9a86 }, air: { n: 90, col: 0xfff2b0, size: .13, v: [.6, .25, .4], add: 1 },
    pts: P,
    width: [[0, 14], [U('via2'), 12], [U('rad1'), 9.5], [U('rad3'), 9], [U('rad6'), 9], [U('spi'), 7.6], [U('spiF'), 7.6], [U('vil', .1), 14], [U('vil3'), 16], [U('orlo'), 11], [U('velo'), 10], [U('sp2'), 11], [U('sp5'), 14], [U('velo2'), 10], [U('riva'), 11], [U('f2'), 14], [U('f4'), 13], [U('labbro'), 11], [U('v3'), 15], [U('atr'), 13], [U('t1'), 13], [U('t2'), 12], [U('t3'), 12], [U('t4'), 9.5], [U('t6'), 9], [U('c2'), 11], [U('c4'), 9], [U('c6'), 8.5], [U('c8'), 11], [N, 14]],
    surf: [[U('spi', -.4), U('orlo', .4), 'wood'], [U('velo', -.3), U('velo2', .2), { road: 'moss', trim: 0x4affd8, trim2: 0xff8af0, curb: { h: .45, n: 5, g: .9 } }], [U('v3', -.5), U('c1'), { road: lastre, trim: 0xc8764a, trim2: 0x4affc0, curb: { h: .8, n: 4, g: .25 } }], [U('c1'), U('c9'), { road: lastre, trim: 0xffb52e, trim2: 0xe8e0c0, curb: { h: .8, n: 4, g: .05 } }]],
    flow: [[U('spi'), U('spiF'), .86], [U('c5'), U('c7'), .92]],
    zones: [
      { k: 'atmo', a: U('rad1', -.3), b: U('spi'), fog: 0x9ccf96, near: 40, far: 520, light: .9, tint: 0xffe8a0, hemi: 0x9ae0a8 },
      { k: 'railnet', a: U('orlo', .25), b: U('lia3', .45), w: 40 },
      { k: 'dim', a: U('velo'), b: U('velo2'), dim: 'spiriti' },
      { k: 'lowgrav', a: U('velo', .1), b: U('velo2', -.2), g: .55 },
      { k: 'water', a: U('riva', -.4), b: U('labbro', .03), slope: true, amp: 1.15, flow: 9, wide: 5, fluid: 'acqua', c: 0x7af0d8, c2: 0x128a86, buoys: false },
      { k: 'glide', a: U('labbro', .03), b: U('v3', -.12), w: 46, top: 30, ups: [[U('v1', .5), 9, 6, 1]] },
      { k: 'indoor', a: U('atr', .28), b: U('t6', -.5), h: 25, fog: 0x1f3a34, near: 26, far: 260, light: .55, tint: 0xffc070, hemi: 0x7ad0b0, ground: 0x6a5a3a, sky: 0, view: 230, hide: ['tempio'], m0: 40, m1: 60 }
    ],
    nets: [{ a: U('orlo', .25), b: U('lia3', .45), c: 0x9aff6a, c2: 0x2f8a3a, r: .34, lines: [
      { pts: [[U('orlo', .1), -6, .6], [U('lia', -.1), -9, 3], [U('lia', .7), -4, 7], [U('lia2', .5), -9, 3], [U('lia3', .47), -5, .8]] },
      { pts: [[U('orlo', .1), 0, .6], [U('lia'), 0, 1], [U('lia2', -.2), 4, 3], [U('lia2', .6), 0, 6], [U('lia3', .47), 0, .8]] },
      { pts: [[U('orlo', .1), 6, .6], [U('lia'), 10, 5], [U('lia2'), 12, 9], [U('lia2', .7), 7, 4], [U('lia3', .47), 5, .8]] },
      /* 4: la liana che porta alle chiome, si prende solo saltando da quella di sinistra */
      { secret: true, pts: [[U('lia', .3), -13, 10], [U('lia2', -.2), -17, 13], [U('lia2', .5), -15, 13], [U('lia3', .47), -4, 3]] }] }],
    kids: [
      /* 0 il tronco caduto */
      { kind: 'road', a: U('via2', .68), b: U('rad5', -.3), side: -1, sideOut: -1, hw: 5, via: sh([[-4, 36, 216], [0, 37, 266]]), e: 34, o: 34, road: 'wood' },
      /* 1 le rapide strette */
      { kind: 'road', a: U('riva', -.3), b: U('f4', .55), side: -1, sideOut: -1, hw: 6, via: sh([[284, 33.6, -194], [222, 30, -200], [164, 27.6, -186]]), e: 36, o: 46, zones: [{ k: 'water', a: 0, b: 1, slope: true, amp: 1.7, flow: 13, wide: 3, fluid: 'acqua', c: 0x9affe8, c2: 0x1a9a92, buoys: false }] },
      /* 2 lo scivolo dietro la cascata */
      { kind: 'road', a: U('f4', .5), b: U('t4', .35), side: -1, sideOut: -1, hw: 4.2, via: sh([[16, 11, -173], [-50, -1, -184], [-114, -15, -190], [-172, -28, -184], [-232, -33, -152], [-292, -34, -124], [-344, -34.4, -96]]), e: 44, o: 34, road: lastre, secret: true, cover: 'waterfall', coverH: 9, zones: [{ k: 'boostfloor', a: .1, b: .8 }, { k: 'indoor', a: .1, b: .4, h: 9, fog: 0x0c4a4a, near: 14, far: 180, light: .45, sky: 0, hk: 0 }], pads: [[.12, 0]] },
      /* 3 le fauci di pietra: aperte 3,6 s ogni 8,4 */
      { kind: 'road', a: U('c2', .1), b: U('c6', .3), side: -1, sideOut: -1, hw: 4.4, via: sh([[-206, -15, 62], [-188, -4, 4]]), e: 40, o: 40, road: lastre, secret: true, cover: 'wall', coverC: 0xa89a78, coverH: 7.5, coverOut: false, zones: [{ k: 'boostfloor', a: .28, b: .8 }, { k: 'indoor', a: .24, b: .7, h: 9, fog: 0x1f3a2a, near: 14, far: 150, light: .5, sky: 0, hk: 0 }], pads: [[.4, 0], [.68, 0]], open: (l, t) => fauci(t) },
      /* 4 il ponte che le scimmie calano all'ultimo giro */
      { kind: 'road', a: U('vil3', -.25), b: U('velo', -.1), side: -1, sideOut: -1, hw: 5, via: sh([[378, 60, 296], [420, 57, 226]]), e: 40, o: 36, road: 'wood', pads: [[.5, 0]], open: l => l >= 2 }
    ],
    ramps: [{ u: U('via', .72), hw: 5 }, { u: U('c3', .5), hw: 4.5 }],
    pads: [[U('via', .3), 0], [U('spiF', .35), 0], [U('t4', .1), 0], [U('c7', .5), 0]], boxes: [U('rad3', .3), U('vil2', .3), U('sp3', .5), U('sp7'), U('f2', .4), U('t1', .5), U('c4', .3)],
    shots: [[U('rad6', -.2), -5, 5, 0, 10, 74], [U('vil2'), -8, 7, 8, -4, 70], [U('sp4'), 7, 5, -8, 4, 72], [U('labbro', .3), 0, 12, 0, -9, 70]],
    mech: {
      f: new Map(), reset() { this.f.clear(); plauso.fill(-99); },
      step(r, dt, time, A) {
        const m = A.path; if (m && m.secret) { A.boost(r, .9, 1.13); if (m.kind === 'rail') { A.air(r, 26 * dt); const e = this.f.get(r); if (e && time - e.dono > 14) { e.dono = time; A.give(r); } } return; } // i passaggi nascosti corrono; la liana delle chiome regala anche un oggetto
        if (!m || m.kind !== 'main') return; if (this.m !== m) { this.m = m; this.ss = POSTI.map(q => m.sOf(q[0])); }
        let q = this.f.get(r); if (!q) this.f.set(r, q = { s: r.s, lap: r.lap, dono: -99 });
        const d = time - (r.lastTr == null ? -99 : r.lastTr), stile = d >= 0 && d < 2.6;
        for (let j = 0; j < this.ss.length; j++) {
          const ds = r.s - this.ss[j]; if (ds < -34 || ds > 34) continue;
          /* applauso: passi sotto con un trick appena chiuso */
          if (stile && r.s >= this.ss[j] - 8 && q.s < this.ss[j] - 8 && q.s > this.ss[j] - 60) { plauso[j] = time; A.air(r, 22); A.boost(r, .7, .97); A.snd(r, 'good'); if (time - q.dono > 14) { q.dono = time; A.give(r); A.say(r, 'Applausi: un regalo!', 'good'); } else A.say(r, 'Applausi', 'good'); }
          if (stile || time - plauso[j] < 1.5 || r.h > 1.7 || r.inv > 0) continue;
          for (let k = 0; k < 2; k++) { const o = noce(j, k, time, Q0); if (o.q < 1.75 || o.q > 2.9) continue; const dx = r.x - o.x * m.hwAt(this.ss[j]), e = ds - o.ds; if (dx * dx + e * e < 5) { A.hurt(r, 'cocco'); break; } }
        }
        if (r.lap !== q.lap) { q.lap = r.lap; if (r.lap === 2) A.say(r, 'Le scimmie calano il ponte'); }
        q.s = r.s;
      }
    },
    *build(C) {
      const { lib, S, rnd, fbm, ridge, V3, Geo } = C, TAU = Math.PI * 2, PI = Math.PI, E = typeof ENV !== 'undefined' ? ENV : null, L = typeof LIFE !== 'undefined' ? LIFE : null, bell = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)), sm = (a, b, x) => C.smooth((x - a) / (b - a));
      const FB = { giantTree: ['jungleTree', { h: 30, r: 11 }], roots: ['rock', {}], liana: ['seaweed', {}], jungleLeaf: ['bigLeaf', {}], fern: ['fern', {}], jungleFlower: ['flower', { h: 3 }], treePlatform: ['hut', {}], drum: ['barrel', {}], templeBlock: ['crate', {}], stoneHead: ['statue', {}], temple: ['statue', { h: 40 }], waterfallCliff: ['cliff', {}], totem: ['statue', {}], tikiTorch: ['torch', {}] };
      const env = (n, o) => E && E[n] ? E[n](o || {}) : { geo: lib(...FB[n]) }, put = (n, o, list, q = {}) => { const e = env(n, o); return C.inst(e.geo, list, { mat: e.mat, name: n, ...q }); };
      const fr = (u, x, h, o) => ({ m: C.frame(S(u), x, h, { up: 1, ...o }) }), hw = u => C.main.hwAt(S(u));
      const bl = (r, s, k = 1) => { const g = new C.THREE.IcosahedronGeometry(r, k), A = g.attributes.position, v = new V3(); for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i); const n = 1 + .24 * Math.sin(v.x * 2.6 / r + s) * Math.cos(v.z * 2.2 / r + s * 1.7) + .1 * Math.sin(v.y * 5 / r + s); A.setXYZ(i, v.x * n, v.y * n, v.z * n); } const nn = g.attributes.normal; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).normalize(); nn.setXYZ(i, v.x, v.y, v.z); } return g; };
      const lv = (() => { const g = new Geo(); for (let k = 0; k < 3; k++) { const x = (k - 1) * .5, l = 9 + k * 2; g.add(C.sweep([[x, 0, 0], [x + .3, -l * .5, .2], [x - .1, -l, 0]], .09, 4), 0x5f8f3a); for (let i = 1; i < 6; i++) g.add(C.leaf(1.1, .32, { up: -.2, droop: .8, n: 3 }), i % 2 ? 0x4fa845 : 0x8ad05a, { r: [0, i * 2.2 + k, 0], t: [x + .1, -l * i / 6, 0] }); } return g.build(); })();
      /* ---- alberi leggeri: fusto, contrafforti, chioma a ombrello su piu piani ---- */
      const tree = (h, r, sd, c, c2, tk = 0x6b4a34, nb = 5) => { const g = new Geo(); g.add(C.sweep([[0, -3, 0], [.5, h * .3, .2], [-.3, h * .6, 0], [.2, h * .86, 0]], k => h * (.052 - .03 * k), nb > 4 ? 7 : 5), tk); for (let i = 0; i < (nb > 4 ? 3 : 0); i++) { const a = i / 4 * TAU + sd; g.add(C.sweep([[Math.cos(a) * h * .16, -2.4, Math.sin(a) * h * .16], [Math.cos(a) * h * .07, h * .05, Math.sin(a) * h * .07], [Math.cos(a) * h * .025, h * .2, Math.sin(a) * h * .025]], k => h * (.02 - .012 * k), 4), tk); } for (let i = 0; i < nb; i++) { const a = i * 2.4 + sd, d = i ? r * (.42 + .16 * (i % 3)) : 0, y = h * (i ? .7 + .045 * i : 1); g.add(bl(r * (i ? .5 : .62), i + sd), i % 2 ? c : c2, { s: [1, .46, 1], t: [Math.cos(a) * d, y, Math.sin(a) * d] }); if (i) g.add(C.sweep([[0, h * .58, 0], [Math.cos(a) * d, y - r * .1, Math.sin(a) * d]], k => h * (.014 - .008 * k), 4), tk); } return g.ao(-2, h * .2, .45).build(); };
      const T1 = tree(30, 11, 1, 0x2f8a46, 0x5fbf52), T2 = tree(38, 13, 4, 0x3a9a5a, 0x8ad05a, 0x7a5236), T3 = tree(23, 9, 7, 0x4fa845, 0xb4d84a), F1 = tree(30, 14, 2, 0x2f8a46, 0x55b552, 0x6b4a34, 3), F2 = tree(40, 16, 5, 0x3a9a5a, 0x86cc5a, 0x6b4a34, 3);
      /* ---- terreno: altopiano, gola delle liane, canyon del fiume, conca del tempio ---- */
      const conca = (x, z) => { const k = sm(-150, -190, z), a = C.lerp(-52, -6, k), b = C.lerp(-250, -44, k); return sm(a, b, x) * (1 - sm(170, 260, z)); };
      /* riempimento a mano: la terra sale fino alla strada ovunque tranne attorno all'albero, sotto il villaggio, sulla gola e sul salto */
      const RI = []; { const M = C.main, add = (pa, a, b, k) => { for (let s = a; s < b; s += 11) { const q = C.pos(((s % pa.len) + pa.len) % pa.len, 0, 0, pa); RI.push(q.x, q.y, q.z, pa.hwAt(((s % pa.len) + pa.len) % pa.len), k); } }; add(M, S(U('v3', -.1)), S(U('spi', .3)) + C.L, 0); add(M, S(U('velo', -.2)), S(U('labbro', -.05)), 0); const K = C.main.kids; add(K[1], 0, K[1].len, 0); add(K[2], K[2].len * .07, K[2].len * .42, 1); add(K[2], K[2].len * .42, K[2].len * .92, 0); add(K[3], K[3].len * .22, K[3].len * .72, 1); }
      const riempi = (X, Z, y) => { for (let i = 0; i < RI.length; i += 5) { const dx = X - RI[i], dz = Z - RI[i + 2], d2 = dx * dx + dz * dz; if (d2 > 9000) continue; const d = Math.max(0, Math.sqrt(d2) - RI[i + 3] - 3), t = RI[i + 1] + (RI[i + 4] ? 13 - d * .9 : -1.9 - d * .75); if (t > y) y = t; } return y; };
      C.terrain({ x0: OX - 640, z0: OZ - 480, x1: OX + 780, z1: OZ + 640, cell: 11, pat: 'grass', bank: 1.1,
        h: (x_, z_) => { const x = x_ - OX, z = z_ - OZ; let y = 25 + 9 * fbm(x, z, .014) + 40 * ridge(x, z, .007) * sm(300, 620, Math.hypot(x - 60, z - 60)); const c = conca(x, z); y = C.lerp(y, -40 + 5 * fbm(x, z, .03), c); y += 58 * ridge(x + 30, z, .009) * sm(-430, -560, x) + 46 * ridge(x, z, .01) * sm(-300, -420, z) * sm(-40, -200, x); y -= 78 * bell(x, z, 446, 236, 92) + 14 * bell(x, z, 150, 405, 62) + 26 * bell(x, z, 515, -140, 110); y += 20 * bell(x, z, 230, -290, 70) + 18 * bell(x, z, 90, -110, 46) + 14 * bell(x, z, -232, 20, 40); return riempi(x_, z_, y); },
        col: (x, z, y, s, d) => s > 1 ? 0x8a7a5c : s > .7 ? 0x7d8a52 : d < 7 ? 0xa88a54 : y < -20 ? (fbm(x, z, .03) > .5 ? 0x4f9a4c : 0x6cb052) : fbm(x, z, .022) > .52 ? 0x3f9048 : 0x5fae4c });
      yield;
      /* ---- foresta ovunque ---- */
      const verde = [0xffffff, 0xe8ffd0, 0xfff0c0, 0xd0f0e0], canopy = { mat: 'foliage', rad: 6.5, h: 30, slope: 1.2, gap: 13, cell: 1700, far: 620, tint: verde, name: 'alberi' };
      const far2 = (n, a, b, r) => C.scatter({ ...canopy, n, a, b, r, geo: F1, sc: [1, 1.8], gap: 19, far: 560, pow: 1 });
      C.section('bosco1', U('c7'), U('rad6'), 170, () => { C.scatter({ ...canopy, n: 20, a: U('c7'), b: U('rad6'), r: [9, 48], geo: [T1, T3], sc: [.8, 1.4], far: 330 }) }); far2(17, U('c7'), U('rad6'), [55, 170]);
      far2(26, U('rad6'), U('orlo'), [26, 190]);
      C.section('bosco2', U('velo2', .2), U('labbro'), 170, () => { C.scatter({ ...canopy, n: 20, a: U('velo2', .2), b: U('labbro'), r: [12, 45], geo: [T1, T3], sc: [.7, 1.15], far: 330 }) }); far2(13, U('velo2', .2), U('labbro'), [50, 140]);
      C.section('bosco3', U('v2'), U('c6'), 170, () => { C.scatter({ ...canopy, n: 24, a: U('v2'), b: U('c6'), r: [16, 50], geo: [T3, T1], sc: [.75, 1.2], far: 330 }) }); far2(22, U('v2'), U('c6'), [55, 180]);
      yield;
      /* ---- sottobosco a bordo pista ---- */
      const under = (n, a, b, r1, f) => { C.scatter({ n, a, b, r: [1.6, r1], geo: [lib('bigLeaf', { r: 2.8 }), lib('bush', { flower: f })], mat: 'foliage', rad: 1.5, h: 2.6, sc: [.9, 1.9], slope: 1.4, cell: 1700, far: 230, name: 'sottobosco' }); };
      C.section('sottobosco0', U('c8'), U('via2', .5), 130, () => under(28, U('c8'), U('via2', .5), 22, 0xff6a5a)); C.section('sottobosco1', U('via2', .5), U('rad6', .4), 130, () => under(56, U('via2', .5), U('rad6', .4), 22, 0xffc04a)); C.section('sottobosco2', U('riva'), U('labbro'), 130, () => under(42, U('riva', -.4), U('labbro', -.4), 22, 0xffc04a)); C.section('sottobosco3', U('c1'), U('c8'), 130, () => under(70, U('c1'), U('c8'), 22, 0xff8ad0));
      yield;
      /* ---- 1. radura del via ---- */
      C.section('radura', U('c8', .3), U('rad2'), 260, () => {
        put('stoneHead', { h: 7, v: 0 }, [fr(U('via', .35), 21, -.4, { ry: -.7, sc: 1.6 }), fr(U('via', .35), -21, -.4, { ry: .7, sc: 1.6 })]); put('totem', { n: 3, v: 0 }, C.along(U('via', .55), U('via2', .3), 60, { x: 4.5, up: 1, sc: 1.05, face: 'road', ry: (j, s) => s * .5, rad: 2 }), { cell: 1700 });
        put('drum', { v: 0 }, C.along(U('c9', .4), U('via2', .4), 38, { x: 3, up: 1, off: 12, sc: 1.3, rad: 1 }), { cell: 1700 }); if (env('tikiTorch')) put('tikiTorch', {}, C.along(U('c8', .4), U('rad2', .5), 34, { x: 1.7, up: 1, sc: 1.4, rad: .6 }), { mat: 'creature', cell: 1700 });
        if (L) L.place(C, 'monkey', C.along(U('c9', .5), U('via2', .3), 56, { side: 'alt', x: 3.2, up: 1, off: 6, sc: 1, face: 'road', ry: (j, s) => s * .6, rad: 1 }).map((q, j) => ({ m: q.m, st: j % 3 ? 0 : 0, phase: j * .37 })), { v: 1, group: { add: m => C.add(m) } });
      });
      /* ---- 2. radici ad arco sopra il sentiero ---- */
      C.section('radici', U('via2'), U('spi', 1), 240, () => {
        const arc = (sd, c) => { const g = new Geo(), n = 9, Q = Array.from({ length: n }, (_, i) => { const a = PI * i / (n - 1); return [Math.cos(a) * (13.4 + Math.sin(i * 3 + sd) * .9), Math.sin(a) * (12.6 + Math.cos(i * 2 + sd) * 1.2) - 1.6, Math.sin(i * 1.1 + sd) * 2.6]; }); g.add(C.sweep(Q, k => 1.5 - .7 * Math.sin(k * PI) + .15 * Math.sin(k * 26), 8), c); g.add(C.sweep(Q.map(([x, y, z], i) => [x * 1.05, y * 1.06 + .2, z + 1.7 * Math.sin(i * 1.4)]), .5, 5), 0x8a6040); for (let i = 1; i < n - 1; i++) { const [x, y, z] = Q[i]; g.add(bl(1.7 + (i % 3) * .4, i + sd), i % 2 ? 0x6cc04a : 0x3f9a4a, { s: [1.2, .45, 1.1], t: [x, y + 1, z] }); if (i % 2 && Math.abs(x) > 6) g.add(C.sweep([[x, y, z], [x + .3, y - 2, z], [x, y - 3.6 - i % 3, z + .2]], .09, 4), 0x5f9a3a); } return g.ao(-2, 3, .4).build(); };
        const A = [arc(0, 0x7a5236), arc(2, 0x6b4a34)], U0 = [U('via2', -.05), U('rad2', .28), U('rad2', .75), U('rad3', .1), U('rad3', .7), U('rad4', .3), U('rad5', .35), U('rad6', -.1)]; A.forEach((g, j) => C.inst(g, U0.filter((_, i) => i % 2 === j).map(u => fr(u, 0, 0, { sc: [(hw(u) + 6.4) / 13, 1.1, 1.2] })), { name: 'radici', far: 420, cell: 1700 }));
        put('roots', { r: 5, v: 0 }, C.along(U('rad1'), U('rad6', .4), 44, { side: 'alt', x: 6, up: 1, h: -.4, ry: j => j * 1.7, rad: 5 })); put('giantTree', { v: 0, h: 34 }, C.scatter({ n: 2, a: U('rad1', .5), b: U('rad6'), r: [8, 22], rad: 7, h: 34, gap: 22, sc: [1.1, 1.5], slope: 1.2, dy: -1.5 }), { far: 420, cell: 1700 });
        C.inst(lib('mushroom', { h: 2.6, r: 1.9, c: 0xff8a3a }), C.along(U('rad1', .2), U('rad6'), 17, { x: 2.4, side: 'alt', up: 1, sc: j => .7 + j % 3 * .35, rad: 2.4 }), { name: 'funghi', cell: 1700 }); put('tikiTorch', {}, C.along(U('rad2'), U('spi'), 31, { x: 1.7, side: 'alt', up: 1, sc: 1.4, rad: .6 }), { mat: 'creature' });
        C.beam(C.along(U('rad1'), U('rad6'), 37, { x: 1, side: 'alt', h: 30, rad: 0 }).map(q => ({ p: new V3().setFromMatrixPosition(q.m), h: 34, r: 5, c: 0xfff0a8, rz: .3 })), .24);
        /* il tronco cavo del bivio */
        const k = C.main.kids[0], lg = new Geo(), Q = []; for (let i = 0; i <= 12; i++) Q.push(C.pos(k.len * (.2 + .6 * i / 12), 0, -4.1, k).toArray()); lg.add(C.sweep(Q, i => 5.6 + .3 * Math.sin(i * 40), 12), 0x74502f); C.one(lg, { mat: 'wood', name: 'tronco', pass: true }); C.inst(new Geo().add(bl(1.5, 2), 0x7ac850, { s: [1.2, .5, 1.6] }), C.along(.22, .78, 9, { path: k, x: .9, h: -.5, side: 'alt', rad: 0 }), { name: 'muschio', pass: true });
      });
      yield;
      /* ---- 3. l'albero-mondo ---- */
      { const g = new Geo(), H = 118; g.add(C.sweep([[TX, 18, TZ], [TX + 1, 44, TZ], [TX - 1, 74, TZ + 1], [TX, 104, TZ], [TX + 1, 128, TZ]], k => k < .08 ? 23 - k * 40 : 19.6 - 8.5 * k, 20), 0x7a5438); for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, r = 18.6; g.add(C.sweep([[TX + Math.cos(a) * (r + 3), 22, TZ + Math.sin(a) * (r + 3)], [TX + Math.cos(a + .25) * (r - .4), 52, TZ + Math.sin(a + .25) * (r - .4)], [TX + Math.cos(a + .55) * (r - 3.4), 82, TZ + Math.sin(a + .55) * (r - 3.4)], [TX + Math.cos(a + .7) * (r - 6), 112, TZ + Math.sin(a + .7) * (r - 6)]], k => 1.8 - k, 5), i % 2 ? 0x8f6644 : 0x674529); }
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, R = 42 + (i % 3) * 9, y = 118 + (i % 4) * 5; g.add(C.sweep([[TX, 96 + i % 3 * 4, TZ], [TX + Math.cos(a) * R * .45, y - 9, TZ + Math.sin(a) * R * .45], [TX + Math.cos(a) * R, y, TZ + Math.sin(a) * R]], k => 4.6 - 3.4 * k, 7), 0x7a5438); }
        C.one(g.ao(18, 40, .4), { name: 'albero-mondo', mat: 'wood', far: 1500 });
        const c = new Geo(), cl = [0x2f8a4a, 0x4fae4c, 0x7ac84e, 0x3a9a56]; for (let i = 0; i < 24; i++) { const a = i * 2.4, R = 66 * Math.sqrt((i + .5) / 24), y = 134 - R * .2 + (i % 3) * 4; c.add(bl(20 + (i % 4) * 3, i, 2), cl[i % 4], { s: [1.1, .42, 1.1], t: [Math.cos(a) * R, y - 134, Math.sin(a) * R] }); } C.one(c, { pos: [TX, 134, TZ], name: 'chioma', far: 1600 });
        C.section('spirale', U('rad5'), U('vil2'), 200, () => {
          const mz = []; for (let i = 0; i < 15; i++) { const u = at.spi + .3 + i * .66; mz.push(u); } const br = new Geo().add(C.sweep([[-7, -3.6, 0], [4, -3.6, 0], [18, -9, 0]], k => .8 - .2 * k, 6), 0x6a4630).add(C.gB(14, .5, .7), 0x8a6040, { t: [0, -2.9, 0] }); C.inst(br, mz.map(u => ({ m: C.frame(S(u), 0, 0) })), { name: 'mensole', pass: true });
          C.inst(lv, C.along(U('spi'), U('spiF', .6), 16, { x: 4, h: 15, side: 1, up: 1, rad: 0, sc: 1.2 }), { mat: 'foliage', name: 'liane', cell: 1700, pass: true }); put('jungleFlower', { v: 0 }, C.along(U('spi'), U('spiF'), 34, { x: 3.4, side: 1, up: 1, sc: 1.1, rad: 0, h: -.6 }), { cell: 1700 }); { const q = new Geo(), Q = [[13, 5, 0], [9, 11, .6], [1, 14.4, 0], [-7, 13, -.8], [-11.6, 7.5, 0], [-12.4, -2.5, .5]]; q.add(C.sweep(Q, k => 1.5 - .85 * k, 7), 0x7a5438); for (const [x, y, k] of [[7, 13, 2.6], [0, 15.6, 3.1], [-7, 14.4, 2.7], [-11.8, 9, 1.8]]) q.add(bl(k, x + 9), k > 2.6 ? 0x4fae4c : 0x7ac84e, { s: [1.3, .5, 1.5], t: [x, y, 0] }); for (const [x, y, l] of [[4, 13, 3], [-3.4, 13.6, 3.6]]) q.add(C.sweep([[x, y, 0], [x, y - l, 0]], .07, 4), 0x8a6a3a).add(C.gK(1, .8, 8), 0xe8a050, { t: [x, y - l + .5, 0] }).add(C.gS(.72, 10, 7), 0xffd070, { t: [x, y - l - .3, 0], glow: 1.5 }); C.inst(q, [.7, 2.2, 3.7, 5.2, 6.7, 8.2, 9.6].map(d => fr(at.spi + d, 0, 0)), { name: 'rami arco', cell: 1700 }); }
          const ln = lib('lantern'); C.inst(ln, C.along(U('spi'), U('spiF'), 14, { x: .9, side: -1, h: 5, up: 1, rad: 0, sc: 1.5 }), { name: 'lanterne' });
          C.glow(C.along(U('spi'), U('spiF'), 14, { x: .9, side: -1, h: 5.4, rad: 0 }).map(q => ({ p: new V3().setFromMatrixPosition(q.m), r: 3.4, c: 0xffb84a })), .5);
          C.inst(new Geo().add(C.lathe([[0, .9], [1.6, .7], [3.4, .1], [2.6, -.3], [0, -.5]], 12), 0xe8a050).add(C.gT(3, .16, 4, 14), 0xfff0c8, { r: [1.57, 0, 0], t: [0, .1, 0] }), C.along(U('spi', .4), U('spiF'), 23, { x: 4.4, side: 1, h: j => 3 + j % 3 * 3, up: 1, rad: 0, sc: j => .8 + j % 3 * .3 }), { name: 'mensoloni', pass: true });
        }); }
      yield;
      /* ---- 4. villaggio delle scimmie ---- */
      C.section('villaggio', U('spiF', -.3), U('lia', .4), 330, () => {
        for (const v of [0, 1]) put('treePlatform', { r: 6, v }, [[U('vil', .1), 1], [U('vil', .5), -1], [U('vil2', .05), 1], [U('vil2', .35), -1], [U('vil2', .75), 1], [U('vil3', .3), 1], [U('orlo', -.12), 1]].filter((_, i) => i % 2 === v).map(([u, s], i) => fr(u, s * (hw(u) + 12.5), (i * 5 % 3) * 2.2 + .6, { ry: -s * PI / 2, sc: 1.5 })), { cell: 1700, name: 'capanne' });
        const T = [T1, T2]; T.forEach((g, j) => C.inst(g, [[U('vil', .3), 1, 34], [U('vil2', -.25), -1, 35], [U('vil2', .55), 1, 36], [U('vil3', .8), 1, 40], [U('orlo'), 1, 34]].filter((_, i) => i % 2 === j).map(([u, s, d]) => fr(u, s * d, -34, { sc: [1.5, 1.9, 1.5] })), { mat: 'foliage', name: 'alberi villaggio', pass: false, cell: 1700 }));
        /* pali sotto la piazza */
        C.inst(new Geo().add(C.gC(1.1, 1.8, 40, 8), 0x6a4630, { t: [0, -21.4, 0] }).add(C.sweep([[0, -11, 0], [4, -5, 0], [8, -1.4, 0]], .5, 5), 0x7a5438).add(C.sweep([[0, -11, 0], [-4, -5, 0], [-8, -1.4, 0]], .5, 5), 0x7a5438), C.along(U('vil'), U('orlo', .1), 26, { x: 'mid', up: 1 }), { name: 'pali', pass: true });
        const fest = new Geo(), cl = [0xff5f4a, 0xffd23a, 0x3fd0a0, 0xffffff, 0xff9a4a]; for (let i = 0; i < 16; i++) { const f = k => [-20 + 40 * k, 13 - 3.4 * Math.sin(PI * k), 0], a = f(i / 16), b = f((i + 1) / 16); fest.add(C.sweep([a, b], .07, 4), 0xc8a868).add(C.plate([[-.85, 0], [.85, 0], [0, -1.7]], .06), cl[i % 5], { t: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], glow: .3 }); if (i % 4 === 2) fest.add(C.gS(.5, 8, 6), 0xffc85a, { t: [a[0], a[1] - .7, 0], glow: 1.4 }); } for (const s of [-1, 1]) fest.add(C.gC(.35, .5, 17, 7), 0x7a5438, { t: [s * 20, 5, 0] }); C.inst(fest, C.along(U('vil', .35), U('vil2', .7), 31, { x: 'mid', up: 1 }), { name: 'festoni', cell: 1700 });
        put('drum', { v: 0 }, C.along(U('vil', .2), U('orlo'), 26, { x: 2.4, up: 1, side: 'alt', sc: 1.7, rad: 2.6 }), { cell: 1700 }); put('tikiTorch', {}, C.along(U('vil', .1), U('orlo', .1), 21, { x: 1.2, up: 1, sc: 1.5, rad: 1 }), { mat: 'creature', cell: 1700 });
        if (L) { L.place(C, 'monkey', C.along(U('vil', .25), U('orlo', -.1), 27, { x: 4, up: 1, h: .2, rad: 2.6, face: 'road', ry: (j, s) => s * .4, sc: 1.15 }).map((q, j) => ({ m: q.m, phase: j * .29 })), { v: 2, group: { add: m => C.add(m) } });
          L.move(C, 'monkey', { n: 4, v: 3, pass: true, far: 300, at(i, t, o) { o.s = S(U('vil', .6 + i * .75)); o.x = (i % 2 ? 1 : -1) * (hw(U('vil', .6 + i * .75)) + 6); o.h = 1.4; o.ry = (i % 2 ? -1 : 1) * .9; o.st = 5; o.k = (t * .62 + i * .25) % 1; o.sc = 1.5; } }); }
      });
      if (L) L.actor(C, 'drum', { n: 3, r: 3.2, hgt: 2, vy: 15, hit: 'launch', sound: 'drum', tell: { k: 'ring', c: 0xffd23a }, at(i, t, o) { o.s = S(U('vil2', -.15 + i * .55)); o.x = [-6.5, 6, -3][i]; o.sc = 1.9; const q = (t * .9 + i / 3) % 1; o.st = q < .3 ? 2 : 0; o.k = q / .3; } });
      /* il ponte dell'ultimo giro: sostegni e corde sempre visibili, arrotolate */
      yield;
      /* ---- 5. gola delle liane ---- */
      C.section('gola', U('vil3'), U('velo', .3), 340, () => {
        const ag = C.scatter({ n: 12, a: U('orlo', .4), b: U('velo', -.2), r: [2, 46], rad: 6, h: 74, gap: 24, sc: [1.8, 2.2], y: (x, z, y) => y - 62, tint: verde }); ag.forEach(q => q.m.scale(new V3(1, 1.65, 1))); C.inst(F2, ag, { mat: 'foliage', cell: 1700, name: 'alberi gola' });
        C.inst(lv, C.scatter({ n: 26, a: U('orlo', .3), b: U('lia3', .6), r: [-8, 16], rad: 1, h: 1, y: (x, z, y) => y + 27, gap: 9, sc: [1.2, 2] }), { mat: 'foliage', pass: true, name: 'liane', cell: 1700 }); C.inst(new Geo().add(bl(9, 3), 0xffffff), C.scatter({ n: 15, a: U('orlo', .3), b: U('lia3', .4), r: [-10, 26], rad: 2, h: 3, y: (x, z, y) => y + 31, gap: 15, sc: [.9, 1.5], tint: [0x4fae4c, 0x7ac84e, 0x3a9a56] }).map(q => ({ m: q.m.clone().scale(new V3(1.2, .4, 1.2)), c: q.c })), { name: 'cupole', pass: true, cell: 1700 });
        if (L) L.school(C, 'butterfly', { at: C.pos(S(U('lia', .75)), -15, 14), n: 16, r: 6, h: 5, sc: 1.9, tint: [0xffb52e, 0xffe08a] }).userData.pass = 1; // indizio: le farfalle d'oro segnano la liana delle chiome
        const ca = C.pos(S(U('lia2')), -58, 0), cb = C.pos(S(U('lia', .3)), 62, 0); C.fall([{ x: ca.x, y: 40, z: ca.z, w: 15, h: 86, ry: PI / 2 }, { x: cb.x, y: 34, z: cb.z, w: 11, h: 80, ry: -PI * .7 }], { c: 0xffffff, c2: 0x8fe8dc });
        C.scatter({ n: 6, a: U('orlo'), b: U('lia3'), r: [30, 80], geo: lib('cliff', { w: 20, h: 46, c: 0x8a7a5c, top: 0x5fae4a }), mat: 'rock', rad: 11, h: 40, gap: 30, y: (x, z, y) => y - 62, cell: 1700, name: 'guglie' });
      });
      yield;
      /* ---- 6. la foresta degli spiriti ---- */
      C.dimension('spiriti', { portal: 0x4affd8, pal: { top: 0x0a0a3c, mid: 0x2a1c74, hor: 0x1fb8b0, sun: 0x9affe8, fog: 0x1c2f78, light: 0x9ad8ff, hemi: 0x6a7aff, ground: 0x1fc0a0, rim: 0x7affe0 }, near: 36, far: 460, light: .85, fogY: -1e4 }, () => {
        const dy = (x, z, y) => y - 2.4, D = { a: U('velo', .05), b: U('velo2', -.05), y: dy, cell: 700 }, lum = (h, r, c, d) => lib('mushroom', { h, r, c, dot: d, stem: 0xa8c8ff, glow: .55 });
        C.scatter({ ...D, n: 34, r: [4, 60], geo: [lum(15, 8, 0x3a6aff, 0x9affe8), lum(10, 6, 0xd85aff, 0xffd0ff), lum(21, 11, 0x1fc0b0, 0xe0fff0)], rad: 6, h: 22, gap: 15, far: 420, name: 'funghi luce' });
        C.scatter({ ...D, n: 30, r: [12, 100], geo: [tree(34, 13, 2, 0x1a5a8a, 0x2fb0b0, 0x3a2a7a), tree(44, 15, 5, 0x3a2a9a, 0x8a5aff, 0x2a2060)], mat: 'foliage', rad: 4, h: 40, gap: 17, sc: [.9, 1.5], far: 460, name: 'alberi spirito' });
        C.scatter({ ...D, n: 70, r: [1.4, 26], geo: [lib('fern', { r: 2.4, c: 0x1fb0a0, c2: 0x7affd8 }), lib('flower', { h: 3, c: 0xff8af0 }), lib('bigLeaf', { r: 2.4, c: 0x2a5ac0, c2: 0x4ad8d0 })], mat: 'foliage', rad: 1.4, h: 3, far: 170, sc: [.9, 1.6], name: 'felci luce' });
        const gd = new Geo(), wx = []; { const Pp = [], Ii = []; let r = 0; for (let s = S(U('velo')) - 6; s <= S(U('velo2')) + 6; s += 12, r++) for (let i = 0; i <= 10; i++) { const w = main_(s), x = (i / 5 - 1) * (w + 80), e = Math.max(0, Math.abs(x) - w - 3), q = C.pos(s, x, -1.5 + .0016 * e * e + (e > 0 ? 3 * Math.sin(s * .05 + x * .11) - 2 : -1)); Pp.push(q.x, q.y, q.z); if (r && i) { const k = r * 11 + i; Ii.push(k - 12, k - 1, k - 11, k - 11, k - 1, k); } } const g = new C.THREE.BufferGeometry(); g.setAttribute('position', new C.THREE.Float32BufferAttribute(Pp, 3)); g.setIndex(Ii); g.computeVertexNormals(); if (g.attributes.normal.getY(5) < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); } gd.add(g, 0x1f5a8a); C.one(gd, { mat: 'grass', name: 'suolo spiriti', pass: true }); }
        C.pool(C.along(U('velo', .2), U('velo2', -.2), 26, { x: -1, side: 'alt', rad: 0 }).map((q, i) => ({ s: q.s, x: q.sd * 6, r: 8, c: [0x2fe0ff, 0xb04aff, 0x3affb0][i % 3] })), .32);
        /* archi di radici luminose: tre porte sul curvone */
        const ar = new Geo(), Q = Array.from({ length: 11 }, (_, i) => { const a = PI * i / 10; return [Math.cos(a) * (18 + Math.sin(i * 2)), Math.sin(a) * 19 - 2, Math.sin(i * 1.3) * 2]; }); ar.add(C.sweep(Q, k => 1.7 - .8 * Math.sin(k * PI), 7), 0x3a2a7a).add(C.sweep(Q.map(q => [q[0] * .94, q[1] * .94, q[2] + 1]), .22, 5), 0x7affe8, { glow: 1.4 }); for (let i = 2; i < 9; i++) ar.add(C.sweep([[Q[i][0], Q[i][1], Q[i][2]], [Q[i][0], Q[i][1] - 3 - i % 3, Q[i][2]]], .06, 4), 0x7affe8, { glow: .8 }).add(C.gS(.55, 8, 6), i % 2 ? 0xff9af0 : 0x9affe8, { t: [Q[i][0], Q[i][1] - 3.4 - i % 3, Q[i][2]], glow: 1.5 }); C.inst(ar, [U('sp1', .3), U('sp3', -.1), U('sp4', .4), U('sp6'), U('sp7', .2)].map(u => fr(u, 0, 0)), { name: 'archi spirito', far: 460 });
        if (L) { const sch = o => { L.school(C, 'butterfly', o).userData.pass = 1; }, dr = [0x7af8ff, 0xb0a0ff, 0x7affc0]; L.move(C, 'spiritdeer', { n: 5, pass: true, far: 300, c: i => dr[i % 3], at(i, t, o) { const l = S(U('velo2')) - S(U('velo')), q = ((t * 46 + i * l / 5) % l + l) % l; o.s = S(U('velo')) + q; o.x = (i % 2 ? 1 : -1) * (hwS_(o.s) + 7 + 2 * Math.sin(t * .5 + i)); o.h = .3 + 1.6 * Math.max(0, Math.sin(t * 1.4 + i)); o.ry = PI; o.st = 0; o.sc = 1.9; } });
          L.place(C, 'spiritfox', [U('sp1', .6), U('sp3', .5), U('sp5', .4), U('sp6', .6)].map((u, i) => ({ m: C.frame(S(u), (i % 2 ? 1 : -1) * (hw(u) + 4), .2, { up: 1, sc: 1.8, ry: i % 2 ? -.7 : .7 }), st: 4 })), { group: { add: m => C.add(m) } }); sch({ at: C.pos(S(U('sp4', .5)), 0, 9), n: 44, r: 20, h: 14, sc: 1.8, tint: [0x7affe8, 0xff9af0, 0xfff0a0] }); sch({ at: C.pos(S(U('sp2', .3)), 0, 8), n: 30, r: 16, h: 12, sc: 1.6, tint: [0x7affe8, 0xb09aff] }); }
      });
      function hwS_(s) { return C.main.hwAt(s); } function main_(s) { return C.main.hwAt(s % C.L); }
      /* funghi trampolino: nella gravita leggera sono salti enormi */
      C.actor({ name: 'fungo molla', geo: lib('mushroom', { h: 2.2, r: 3.6, c: 0xff5ad0, dot: 0xffffff, stem: 0xd8c8ff, glow: .8 }), n: 4, r: 3.2, hgt: 2.8, vy: 13, hit: 'launch', tell: { k: 'ring', c: 0xff9af0 }, at(i, t, o) { o.s = S(U('sp2', .2 + i * 1.35)); o.x = [-5, 5.5, -6, 4][i]; o.sc = 1 + .05 * Math.sin(t * 4 + i); } });
      yield;
      /* ---- 7. fiume in piena ---- */
      C.section('canyon', U('velo2', -.1), U('v1', .3), 160, () => {
        for (const [v, n] of [[0, 9], [1, 8]]) C.scatter({ n, a: U('riva', -.2), b: U('labbro', -.3), r: [12, 34], geo: lib('cliff', { w: 15, h: 27 + v * 9, seed: 1 + v * 3, c: 0x8f7e60, top: 0x5fb04a }), mat: 'rock', rad: 8.5, h: 25, gap: 17, y: (x, z, y) => y - 5, sc: [.8, 1.25], cell: 1700, name: 'pareti' });
        { const k = C.main.kids[1]; C.water({ path: k, m: 1, a: k.len * .05, b: k.len * .97, w: 2.2, amp: 1.7, c: 0x9affe8, c2: 0x1a9a92, fluid: 'acqua' }); }
        const f3 = [U('riva', .7), U('f2', .1), U('f3', .1), U('f4', .9)]; put('waterfallCliff', { w: 22, h: 26, v: 0, lod: 1 }, f3.map((u, i) => fr(u, (i % 2 ? 1 : 1) * (hw(u) + 14), -3, { ry: -PI / 2, sc: 1.05 })).slice(0, 3), { cell: 1700, name: 'cascatelle' });
        C.inst(new Geo().add(bl(1.7, 1), 0x8a8268, { s: [1.3, .8, 1] }).add(bl(1.2, 3), 0x6cb04a, { s: [1.2, .3, 1], t: [0, 1.1, 0] }), C.along(U('riva', -.2), U('labbro', -.1), 11, { x: 3, up: 1, h: -.5, sc: j => .8 + (j * 7 % 4) * .28, ry: j => j, rad: 2.6 }), { name: 'sassi riva', cell: 1700 });
        if (L) L.move(C, 'toucan', { n: 3, pass: true, far: 260, at(i, t, o) { const a = t * .4 + i * 1.05, c = i < 1 ? [OX + 150, 48, OZ - 215] : [OX - 90, 30, OZ - 235]; o.wx = c[0] + Math.cos(a) * (34 + i * 4); o.wz = c[2] + Math.sin(a) * (26 + i * 3); o.wy = c[1] + 5 * Math.sin(t * .7 + i); o.ry = -a; o.st = 4; o.k = (t * 1.6 + i * .2) % 1; o.sc = 2; } });
        /* bocca della cascata: due denti di roccia e il salto */
        const e = S(U('labbro')), q = C.pos(e + 5, 0, -.6), t = C.pos(e + 12, 0, 0).sub(C.pos(e + 2, 0, 0)); C.fall([{ x: q.x, y: q.y, z: q.z, w: 34, h: 62, ry: Math.atan2(t.x, t.z) }], { c: 0xffffff, c2: 0x6fe0d0, pass: 1, far: 900 }); C.inst(lib('cliff', { w: 16, h: 74, c: 0x8f7e60, top: 0x5fb04a }), [-1, 1].map(s => fr(U('labbro', -.04), s < 0 ? -18.5 : 30, -56, { sc: s < 0 ? [.5, 1.06, .7] : 1.1 })), { mat: 'rock', name: 'denti', far: 900 }); C.water({ x: q.x - 40, z: q.z - 4, r: 46, y: -36 }, .5);
        put('totem', { n: 3, v: 1 }, [fr(U('labbro', -.12), hw(U('labbro')) + 6, 4, { sc: 1.6 })]);
        { const k = C.main.kids[2], s0 = k.s0 + 14, rc = lib('cliff', { w: 9, h: 21, c: 0x8f7e60, top: 0x5fb04a }); C.inst(rc, [[-6, 6.5, .9], [52, 9, 1.05], [66, 14, 1]].map(([d, x, z]) => ({ m: C.frame(s0 + d, -(C.main.hwAt(s0 + d) + x), -4, { up: 1, sc: z, ry: d }) })), { mat: 'rock', name: 'rocce tenda', cell: 1700, pass: true }); const li = new Geo(); for (let i = 0; i < 7; i++) li.add(bl(3.6, i), i % 2 ? 0x8f7e60 : 0x7d6e54, { s: [1.3, .9, 1.1], t: [(i - 3) * 6, 9.6 + (i % 2), -1] }).add(bl(2.6, i + 3), 0x6cc04a, { s: [1.6, .4, 1.2], t: [(i - 3) * 6, 12.8 + (i % 2), -.6] }); C.inst(li, [{ m: C.frame(s0 + 24, -(C.main.hwAt(s0 + 24) + 3.4), -.8, { up: 1, ry: PI / 2 }) }], { mat: 'rock', name: 'architrave', pass: true }); }
        /* indizio dello scivolo */ if (L) L.place(C, 'toucan', [{ m: C.frame(S(U('f4', .5)) - 12, -(hw(U('f4', .5)) + 3), 1.6, { up: 1, ry: .9, sc: 1.5 }) }], { group: { add: m => C.add(m) } });
        C.room({ path: C.main.kids[2], a: 0, b: .4, kind: 'cave', pad: 1.7, h: 9, portal: false, col: 0x5a8a78, col2: 0x3a5a5a }); const G = C.along(.09, .39, 9, { path: C.main.kids[2], x: .8, h: -.3, side: 'alt', ry: j => j * 2, rad: 0 }); C.inst(lib('gems', { h: 2.4, c: 0x4affd0, c2: 0xaaff7a }), G.filter((_, i) => i % 2), { name: 'cristalli', pass: true }); C.glow(G.filter((_, i) => i % 2).map(q => ({ p: new V3().setFromMatrixPosition(q.m).add(new V3(0, 1.4, 0)), r: 6, c: 0x3fe8b0 })), .5);
      });
      if (L) L.actor(C, 'hippo', { n: 4, r: 2.5, hgt: 2, vy: 14, hit: 'launch', far: 170, tell: { k: 'ring', c: 0x7affd8 }, at(i, t, o) { const u = U('riva', .75 + i * 1.05); o.s = S(u); o.x = [-5, 5, -2, 6, -5][i] + Math.sin(t * .5 + i * 2) * 2.4; o.h = C.main.waveAt ? C.main.waveAt(o.s, o.x, t) - .2 : 0; o.ry = .25 * Math.sin(t * .4 + i); const q = (t * .25 + i * .3) % 1; o.st = q < .2 ? 1 : 0; o.k = q / .2; o.sc = 1.3; } });
      C.actor({ name: 'massi del fiume', geo: new Geo().add(bl(2.3, 5, 2), 0x7d765e, { s: [1, 1.1, 1.2], t: [0, .6, 0] }).add(bl(1.6, 2), 0x6cb04a, { s: [1.1, .35, 1.2], t: [0, 2.6, 0] }).add(C.gT(2.6, .3, 4, 16), 0xffffff, { r: [1.57, 0, 0], s: [1, 1, 1.15], t: [0, .15, 0], glow: .3 }), n: 6, r: 2.1, hgt: 2.6, hit: 'bounce', tell: false, far: 280, at(i, t, o) { o.s = S(U('f1', .3 + i * .72)); o.x = [3, -7, 1, 8, -3, 5][i]; o.sc = 1; } });
      yield;
      /* ---- 8-9. il tempio ---- */
      const sT = S(U('t1', .02)), st = sT;
      C.section('tempio', U('f4'), U('c7'), 900, () => { const e = env('temple', {}); C.one(e.geo, { m: C.frame(st, 0, -1, { up: 1, sc: [2.45, 2.45, 2.2] }), mat: e.mat, name: 'tempio', far: 1500 }); });
      C.section('viale', U('v2'), U('t1'), 185, () => { put('totem', { n: 3, v: 0 }, C.along(U('v3', .1), U('atr', .1), 60, { x: 6, up: 1, face: 'road', ry: (j, s) => s * .8, sc: 1.5, rad: 4 }), { cell: 1700 }); put('tikiTorch', { flame: 0x5affc0 }, C.along(U('v3'), U('atr', .2), 16, { x: 2, up: 1, sc: 1.5, rad: .6 }), { mat: 'creature', cell: 1700 }); put('stoneHead', { h: 7, v: 1 }, [fr(U('v3', -.1), 30, -1, { ry: -.5, sc: 2.4 })]); put('templeBlock', {}, C.scatter({ n: 10, a: U('v2', .6), b: U('atr'), r: [4, 40], rad: 2, h: 2, sc: [1, 2], gap: 6 })); });
      /* il sentiero nascosto che gira attorno al tempio: vena d'acqua lucente e idoli */
      C.section('sentiero', U('v3'), U('t5'), 160, () => { const k = C.main.kids[2]; put('stoneHead', { h: 7, v: 1 }, C.along(.5, .84, 58, { path: k, x: 4, up: 1, side: 'alt', face: 'road', sc: .8, h: -.4, rad: 2.6 }), { cell: 1700, name: 'idoli' }); C.inst(lib('flower', { h: 2, c: 0x9affe0 }), C.along(.44, .86, 8, { path: k, x: 1.6, up: 1, side: 'alt', rad: 1 }), { mat: 'foliage', cell: 1700, name: 'fiori sentiero' }); C.pool(C.along(.44, .86, 16, { path: k, x: -4.2, side: 1, rad: 0 }).map(q => ({ s: q.s, x: 0, r: 3, r2: 9, c: 0x4affd0 })), .3, k); });
      C.one(new Geo().add(C.gB(190, 1, 150), 0x4f8a44), { pos: [OX - 310, -37.1, OZ - 130], mat: 'grass', name: 'piede del tempio', pass: true });
      /* volta maya a gradoni */
      const maya = (w, h) => { const o = [[-w, -.6], [-w, h * .42]], n = 4; for (let i = 1; i <= n; i++) { const x = w * (1 - i * .2), y = h * (.42 + .145 * (i - 1)); o.push([-x, y], [-x, y + h * .145]); } const m = o.map(q => [-q[0], q[1]]).reverse(); return [...o, ...m]; };
      const banda = (k, s) => (Math.floor(s / 12) % 2 ? 0xa89a78 : 0x988a6a), RM = { kind: 'box', pat: 'stone', col: 0xa89a78, col2: 0x6f7a5c, floor: 0x5a5a44, portal: false, step: 4, colAt: (k, s) => k > .3 && k < .7 ? 0x6f7a5c : banda(k, s) };
      C.section('interno', U('atr'), U('c1', .2), 190, () => {
        C.room({ ...RM, a: U('atr', .3), b: U('t3', .5), h: 24, pad: 4, profile: maya, lamps: { step: 24, kind: 'torch', h: 5, c: 0xffa040, r: 5 } }); C.room({ ...RM, a: U('t3', .5), b: U('t6'), h: 17, pad: 2.6, profile: maya, lamps: { step: 26, kind: 'torch', h: 5, c: 0xffa040 } });
        /* costoloni e colonne con rune */
        const co = new Geo(); for (const s of [-1, 1]) { co.add(C.gB(2.2, 10.4, 2.6), 0xb8a986, { t: [s * 13.6, 5, 0] }).add(C.gB(2.9, 1, 3.3), 0xc8764a, { t: [s * 13.6, .3, 0] }).add(C.gB(2.9, 1.1, 3.3), 0xc8764a, { t: [s * 13.4, 10.2, 0] }).add(C.gB(.5, 5.4, .2), 0x5affc0, { t: [s * 13.6, 5, 1.4], glow: 1.2 }).add(C.gB(1.4, .4, .2), 0x5affc0, { t: [s * 13.6, 6.4, 1.4], glow: 1.2 }).add(C.gB(1.4, .4, .2), 0x5affc0, { t: [s * 13.6, 3.6, 1.4], glow: 1.2 }); } 
        C.inst(co, C.along(U('atr', .45), U('t3', .4), 17, { x: 'mid', up: 1 }).map(q => ({ m: q.m.clone().scale(new V3((C.main.hwAt(q.s) + 2.6) / 13.6, 1, 1)) })), { mat: 'stone', name: 'colonne' });
        put('stoneHead', { h: 7, v: 0, eyes: 0xffb030 }, [fr(U('t2', .62), hw(U('t2', .6)) * -1 - 2.4, 6, { ry: .8, sc: 1.1 })].slice(0, 0)); C.pool(C.along(U('atr', .5), U('t3', .4), 17, { x: 0, rad: 0 }).map(q => ({ s: q.s, x: q.sd * 9, r: 5, c: 0x3affb0 })), .25);
        C.beam([U('t1', -.1), U('t1', .5), U('t2', .1), U('t2', .8)].map((u, i) => ({ p: C.pos(S(u), i % 2 ? 4 : -4, 23), h: 24, r: 4.4, c: 0xffe6a0, rz: i % 2 ? .16 : -.16 })), .34);
        /* sala dei meccanismi: ruote dentate sulle pareti */
        const wh = new Geo().add(C.gC(5, 5, 1.2, 20), 0xa8986f, { r: [0, 0, 1.571] }).add(C.gT(3.6, .4, 5, 24), 0xc8764a, { r: [0, 1.571, 0] }).add(C.gC(1.2, 1.4, 1.9, 10), 0xffb52e, { r: [0, 0, 1.571], glow: .3 }); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; wh.add(C.gB(1.3, 1.5, 1.5), 0xb8a986, { r: [-a, 0, 0], t: [0, Math.cos(a) * 5.4, Math.sin(-a) * 5.4 * 1] }); if (i % 3 === 0) wh.add(C.gB(1.4, 1.9, .4), 0x5affc0, { r: [-a, 0, 0], t: [0, Math.cos(a) * 2.4, -Math.sin(a) * 2.4], glow: 1 }); }
        C.move({ geo: wh, mat: 'stone', n: 6, name: 'ingranaggi', pass: true, at(i, t, o) { const u = U('t2', .1 + (i >> 1) * .55), s = i % 2 ? 1 : -1; o.s = S(u); o.x = s * (hw(u) + 3.4); o.h = 8; o.rx = t * (i & 2 ? -.8 : .8) * s; } });
        put('templeBlock', {}, C.along(U('t4', .3), U('t6'), 13, { x: .9, up: 1, side: 'alt', sc: .8, rad: 0, ry: j => (j % 3 - 1) * .2 }), { name: 'macerie', pass: true });
        /* fosse da cui esce il masso */
        C.inst(new Geo().add(C.gT(5.2, 1.1, 6, 22, PI), 0xc8764a).add(new C.THREE.CircleGeometry(5, 20), 0x14181a), [fr(U('t3', .64), 0, 14.2, { rx: PI / 2 })], { name: 'bocca masso', pass: true });
      });
      /* pestoni: teste di pietra che calano a turno, due corsie sempre libere */
      { const g = new Geo().add(C.gB(6.2, 5, 5), 0xb0a27e, { t: [0, 2.5, 0] }).add(C.gB(6.6, 1.1, 5.4), 0xc8764a, { t: [0, 5.4, 0] }).add(C.gB(4.6, 24, 3.4), 0x8a7f62, { t: [0, 17.6, 0] }); for (const s of [-1, 1]) g.add(C.gB(1.3, .8, .3), 0xffb030, { t: [s * 1.5, 3.5, 2.55], r: [0, 0, -s * .2], glow: 1.4 }); g.add(C.gB(3.6, .9, .4), 0x3a3428, { t: [0, 1.5, 2.5] }); for (let i = 0; i < 4; i++) g.add(C.gB(.55, .6, .3), 0xf0e6c8, { t: [-1.2 + i * .8, 1.6, 2.7] });
        C.actor({ name: 'pestoni', geo: g, mat: 'stone', n: 6, r: 2.9, hgt: 5.5, hit: 'bounce', sound: 'bonk', tell: { k: 'shadow', c: 0xffb030, r: 3.4 }, at(i, t, o) { const row = i / 2 | 0, u = U('t1', .55 + row * .62), w = hw(u), q = ((t / 4.2 + row * .33) % 1 + 1) % 1, on = Math.floor(t / 4.2 + row * .33) & 1; o.s = S(u); o.x = (i % 2 ? .62 : -.62) * w; const act = (i % 2) === on, k = act ? (q < .42 ? 0 : q < .5 ? (q - .42) / .08 : q < .74 ? 1 : 1 - (q - .74) / .26) : 0; o.h = 9.5 * (1 - k * k); o.tell = act && q > .15 && q < .5 ? (q - .15) / .35 : 0; } }); }
      if (L) { const a = U('t3', .66), sa = S(a), sb = S(U('t6', .3)), V = 44, PB = 3.3, D = sb - sa; L.actor(C, 'boulder', { n: 2, r: 3, hgt: 6, hit: 'push', sound: 'boom', tell: { k: 'lane', c: 0xff8a3a, r: 3.2, len: 24 }, at(i, t, o) { const T = D / V + .9, P2 = PB * 2, q = (((t + i * PB) % P2) + P2) % P2; o.s = sa + Math.min(D, q * V); o.x = 4.6 * Math.sin(q * 1.9 + i * 2.2); const dr = Math.max(0, .55 - q); o.h = q > D / V ? -40 * (q - D / V) ** 2 - (q - D / V) * 9 : dr > 0 ? 26 * dr * dr : 0; o.on = q < T; o.ry = PI + Math.cos(q * 1.9 + i * 2.2) * .16; o.sc = 1.02; } }); }
      yield;
      /* ---- 10. terrazze del sole ---- */
      C.section('terrazze', U('t6', -.2), U('c9', .5), 300, () => {
        put('stoneHead', { h: 7, v: 0, eyes: 0xffb030 }, [fr(U('t6', .3), 18, -1, { ry: -.5, sc: 1.6 }), fr(U('t6', .3), -18, -1, { ry: .5, sc: 1.6 }), fr(U('c5', .1), 20, -1, { ry: -.8, sc: 1.7 }), fr(U('c7', .5), -21, -1, { ry: .8, sc: 1.5 })]);
        const wl = new Geo(); for (let i = 0; i < 3; i++) wl.add(C.gB(11.6, 2.7, 2.4), [0xa89a78, 0xb8a986, 0x988a6a][i], { t: [(i % 2) * .4, i * 2.6 - .4, -i * 1.3] }); wl.add(C.gB(1.2, 1.2, .4), 0xc8764a, { t: [0, 2.4, .1] }).add(bl(1.6, 4), 0x6cc04a, { s: [2, .4, .8], t: [-2.5, 6.3, -2.6] }).add(C.sweep([[3, 6.4, -1.4], [3.2, 4.6, .2], [3, 2, 1.3], [3.3, .6, 1.4]], .13, 4), 0x5f9a3a); C.inst(wl, C.along(U('c1', .3), U('c9', -.3), 12.4, { x: 4.6, side: -1, face: 'road', up: 1, rad: 5.5 }).filter((q, i) => i % 7 !== 6), { mat: 'stone', name: 'muraglie', cell: 1700 });
        put('templeBlock', {}, C.along(U('c1'), U('c9'), 30, { x: 2.8, side: 1, up: 1, face: 'road', rad: 2.4, sc: j => .9 + j % 3 * .3 }), { cell: 1700 }); put('tikiTorch', {}, C.along(U('c1'), U('c9'), 44, { x: 1.4, up: 1, sc: 1.4, rad: 1.6 }), { mat: 'creature', cell: 1700 });
        const ar = new Geo(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) ar.add(C.gB(3.4 - (i % 2) * .4, 3, 3.4), i % 2 ? 0xb8a986 : 0xa89a78, { t: [s * (12 + (i % 2) * .15), i * 3 + .6, 0] }); ar.add(C.gB(29, 2.8, 3.8), 0xb8a986, { t: [0, 13, 0] }).add(C.gB(31, .8, 4.4), 0xc8764a, { t: [0, 14.8, 0] }).add(C.gC(3.4, 3.4, 1.2, 20), 0xffb52e, { r: [1.571, 0, 0], t: [0, 17.6, 0], glow: .35 }); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ar.add(C.gK(.7, 2.4, 4), 0xffd86a, { r: [0, 0, -a], t: [Math.sin(a) * 4.7, 17.6 + Math.cos(a) * 4.7, 0], glow: .5 }); } for (let i = 0; i < 6; i++) ar.add(C.sweep([[-10 + i * 4, 11.8, 1.8], [-10 + i * 4 + .3, 9.6 - i % 3, 2]], .1, 4), 0x5f9a3a); C.inst(ar, [U('c1', .35), U('c4', -.1), U('c6', .5), U('c9', -.35)].map(u => fr(u, 0, 0, { sc: [(hw(u) + 3) / 12, 1, 1] })), { mat: 'stone', name: 'archi del sole', far: 420 });
        /* le fauci: tunnel, volto sopra l'ingresso, occhi accesi quando sono aperte */
        const k = C.main.kids[3], J = S(U('c2', .15)); C.room({ path: k, a: 0, b: .74, kind: 'box', pat: 'stone', col: 0x988a6a, col2: 0x5f6a4c, floor: 0x4a4a38, pad: 1.4, h: 9, portal: false }); C.glow(C.along(.2, .85, 14, { path: k, x: .3, h: 4, side: 'alt', rad: 0 }).map(q => ({ p: new V3().setFromMatrixPosition(q.m), r: 4, c: 0x5affa0 })), .5);
        const js = k.s0 + 23, jx = -(C.main.hwAt(js) + 4.2), e = env('stoneHead', { h: 7, v: 0, eyes: 0x3a3a30, open: 0 }); C.inst(e.geo, [{ m: C.frame(js, jx, 5.4, { up: 1, ry: PI / 2 - .6, sc: [2, 1.5, 1.1] }) }], { mat: e.mat, name: 'volto delle fauci', far: 420, pass: true });
        const ey = new Geo(); for (const s of [-1, 1]) ey.add(C.gS(.9, 10, 7), 0xffb030, { s: [1.2, .8, .7], t: [s * 2.5, 0, 0], glow: 1.6 }); C.move({ geo: ey, n: 1, name: 'occhi', pass: true, at(i, t, o) { o.s = js; o.x = jx + 2; o.s = js - 1.6; o.h = 11; o.ry = PI / 2 - .6; o.on = fauci(t) || ((t % PR) > PR - 1); } });
      });
      yield;
      /* ---- le scimmie furbe: vedette su palo, bersaglio a terra, noce ---- */
      const palo = new Geo().add(C.sweep([[0, -9, 0], [.3, -2, 0], [0, 5, 0]], .55, 7), 0x7a5438).add(C.gC(2.5, 1.8, .6, 12), 0xb07a48, { t: [0, 5.1, 0] }).add(C.gT(2.4, .2, 4, 14), 0xffd23a, { r: [1.57, 0, 0], t: [0, 5.4, 0] }); for (let i = 0; i < 5; i++) palo.add(C.leaf(3.2, .9, { up: .9, droop: .9, n: 4 }), i % 2 ? 0x3f9a4a : 0x7ac850, { r: [0, i * TAU / 5, 0], t: [0, 4.4, 0] }); for (let i = 0; i < 3; i++) palo.add(C.gT(.62, .12, 4, 10), [0xe0503a, 0xffd23a, 0x3fc8c0][i], { r: [1.57, 0, 0], t: [0, 1 + i * .9, 0] });
      C.inst(palo, POSTI.map(([u, s]) => fr(u, s * (hw(u) + 3.6), 0, {})), { name: 'vedette', cell: 1700 });
      const mx = POSTI.map(([u, s]) => ({ s: S(u), sd: s, w: hw(u) })), O = { q: 0, n: 0, ds: 0, x: 0 };
      if (L) POSTI.forEach(([u], i) => C.section('posto' + i, u - .2, u + .2, 250, () => L.move(C, 'monkey', { n: 1, v: i % 3, pass: true, far: 300, at(_, t, o) { const m = mx[i]; o.s = m.s; o.x = m.sd * (m.w + 3.6); o.h = 5.4; o.ry = -m.sd * .5; o.sc = 1.6; const c = t - plauso[i]; if (c >= 0 && c < 2.4) { o.st = 4; o.k = (c * 2) % 1; return; } noce(i, 0, t, O); if (O.q < .9) { o.st = 1; o.k = O.q / .9; } else if (O.q < 1.6) { o.st = 2; o.k = (O.q - .9) / .7; } else { o.st = 0; o.k = 0; } } })));
      const ring = new Geo().add(new C.THREE.RingGeometry(1.7, 2.15, 28).rotateX(-PI / 2), 0xff5a2a, { glow: 1.2 }).add(new C.THREE.CircleGeometry(.6, 14).rotateX(-PI / 2), 0xffd23a, { glow: 1.2 }); C.move({ geo: ring, n: POSTI.length * 2, name: 'bersagli', pass: true, far: 240, at(i, t, o) { const m = mx[i >> 1]; noce(i >> 1, i & 1, t, O); o.on = O.q < 1.75; o.s = m.s + O.ds; o.x = O.x * m.w; o.h = .16; o.sc = 1.9 - .9 * Math.min(1, O.q / 1.2); } });
      const cocco = { n: POSTI.length * 2, pass: true, far: 260, name: 'noci', at(i, t, o) { const m = mx[i >> 1]; noce(i >> 1, i & 1, t, O); o.on = O.q > 1.1 && O.q < 3; const k = Math.max(0, Math.min(1, (O.q - 1.1) / .65)); o.s = m.s + O.ds * k; o.x = C.lerp(m.sd * (m.w + 3), O.x * m.w, k); o.h = k < 1 ? C.lerp(8.5, 0, k) + 5 * k * (1 - k) * 2 : 0; o.sc = 1.9; if (k >= 1) { o.st = 2; o.k = Math.min(1, (O.q - 1.75) / 1.2); } } }; if (L) L.move(C, 'coconut', cocco); else C.move({ geo: new Geo().add(C.gS(.7, 9, 7), 0x7a4628, { t: [0, .7, 0] }), ...cocco });
    }
  });
}
