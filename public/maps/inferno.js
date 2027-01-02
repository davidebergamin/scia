/* Inferno — il re di brace sul trono al centro; il giro gli scende attorno, surfa il suo fiume, cammina sulle sue catene e gli vola davanti agli occhi.
   Coordinate: il re sta in (OX,OZ); tutto è spostato lontano dall'origine perché C.inst spezza i blocchi a x=0 e z=0. */
{
  const OX = 1100, OZ = 1100, P = [], at = {}, KX = .925, p = (n, x, y, z) => { at[n] = P.length; P.push([x * KX + OX, y, z * KX + OZ]); };
  /* 1 cancello: si parte guardando il re */
  p('via', -101, 104, -722); p('via2', -70, 104, -612);
  /* 2 tornanti di basalto */
  p('d1', 0, 101, -548); p('d2', 92, 94, -552); p('d3', 164, 87, -596); p('d4', 193, 79, -670); p('d5', 222, 73, -722); p('d6', 270, 68, -742); p('d7', 320, 63, -720); p('d8', 346, 56, -664);
  p('d9', 352, 49, -592); p('d10', 380, 43, -544); p('d11', 432, 37, -530); p('d12', 502, 30, -566); p('d13', 580, 24, -560); p('d14', 632, 19, -492);
  /* 3 gola del drago */
  p('g1', 634, 16, -396); p('g2', 612, 13, -290); p('g3', 562, 11, -184); p('g4', 580, 9, -72); p('g5', 566, 5, 14);
  /* 4 fiume di lava */
  p('l1', 534, 0, 104); p('l2', 560, 0, 204); p('l3', 510, 0, 300); p('l4', 446, 0, 370); p('l5', 352, 0, 376); p('l6', 268, 0, 322); p('l7', 180, 0, 322); p('l8', 106, 0, 384);
  /* 5 approdo e catene */
  p('r1', 26, 6, 430); p('r2', -54, 14, 420); p('r3', -98, 20, 350);
  p('c1', -118, 24, 262); p('c2', -184, 30, 186); p('c3', -270, 36, 130); p('c4', -330, 42, 46);
  /* 6 mensola e volo davanti al re */
  p('m1', -352, 47, -52); p('m2', -368, 52, -140);
  p('v1', -350, 66, -246); p('v2', -268, 80, -306); p('v3', -170, 90, -262); p('v4', -76, 96, -196); p('v5', 30, 94, -204); p('v6', 104, 88, -272);
  /* 7 guglie d'ossidiana */
  p('s1', 96, 82, -366); p('s2', 18, 79, -424); p('s3', -76, 77, -414); p('s4', -166, 80, -392); p('s5', -250, 85, -436); p('s6', -280, 91, -530); p('s7', -250, 96, -624); p('s8', -250, 100, -712); p('s9', -226, 102, -770); p('s10', -174, 103, -794); p('s11', -123, 104, -774);
  const N = P.length, U = (n, f = 0) => ((at[n] + f) % N + N) % N;
  /* lastre di basalto chiaro: la strada è la cosa più fredda e più chiara della mappa; filo ciano ai bordi */
  const lastre = (g, e, q, r) => {
    g.fillStyle = '#5d5374'; g.fillRect(0, 0, 512, 1024); const c = ['#948bab', '#897fa1', '#9d94b4', '#82789a'];
    for (let j = 0; j < 8; j++) { const y = j * 128; let x = 0; for (const w of j % 2 ? [176, 160, 176] : [88, 168, 168, 88]) { g.fillStyle = c[r() * 4 | 0]; g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, 120, 12); g.fill(); g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x + 14, y + 8, w - 28, 6); g.fillStyle = 'rgba(30,14,44,.25)'; g.fillRect(x + 12, y + 112, w - 24, 8); x += w; } }
    g.lineCap = e.lineCap = 'round'; for (let k = 0; k < 6; k++) { let x = k % 2 ? 34 + r() * 60 : 418 + r() * 60, y = 60 + k * 160; const l = [[x, y]]; for (let a = 0; a < 4; a++) l.push([x += (r() - .5) * 50, y += 16 + r() * 16]); for (const [t, w, h] of [[g, 11, '#4a1420'], [g, 5, '#ff8a2a'], [e, 5, '#ff7a1c']]) { t.strokeStyle = h; t.lineWidth = w; t.beginPath(); l.forEach(a => t.lineTo(...a)); t.stroke(); } }
    for (const t of [g, e]) { t.fillStyle = t === g ? '#7ff4f6' : '#1fb9c0'; t.fillRect(12, 0, 9, 1024); t.fillRect(491, 0, 9, 1024); }
  };
  MAP({
    id: 'inferno', name: 'Inferno', sub: 'La corte del re di brace', blurb: 'Tornanti di basalto, fiume di lava, catene giganti e volo davanti al trono', level: 4, laps: 3,
    music: { bpm: 168, root: 38, prog: [0, 1, 5, 3], minor: true, style: 'inferno' },
    pal: { top: 0x14071f, mid: 0x6a1226, hor: 0xff6a22, sun: 0xffb060, fog: 0x7a1e26, light: 0xffc49a, hemi: 0xb890d8, ground: 0xc04a28, rim: 0xff8a4a, road: '#8f86a6', road2: '#7d7396', line: '#8ffcff', trim: 0xf2e6d0, trim2: 0x35e6ea, body: 0x2a1a30, alt: '#a79cc0', alt2: '#8f86a6', sea1: 0xff8a20, sea2: 0x8a1a08 },
    sunDir: [-.35, .5, -.6], sunI: 2.3, hemiI: 1.7, sea: 'lava', seaY: -1.6, fogNear: 260, fogFar: 1500, fogH: .2,
    planets: [{ d: [.1, .25, 1], r: 330, a: 0xff8636, b: 0xff7028 }], look: { inkFar: 125, bloom: .75, th: 1.25, shadow: 0x2a0a4a, light: 0xffc080, weather: ['braci', .5] },
    sky: { cloud: .45, stars: 0, ridge: 1, ridgeC: 0x2a0a1c }, air: { n: 50, col: 0xffa040, size: .13, v: [.6, 1.2, .4] },
    start: { arch: false, stands: false }, road: lastre, pts: P,
    width: [[U('via'), 14], [U('d1'), 13], [U('d4'), 14], [U('d6'), 14], [U('d9'), 13], [U('d13'), 14], [U('g1'), 12], [U('g5'), 13], [U('l1'), 15], [U('l4'), 16], [U('l8'), 14], [U('r2'), 13], [U('m1'), 13], [U('s1'), 14], [U('s4'), 13], [U('s6'), 13], [U('s8'), 13], [U('s8', .6), 10], [U('s10', .5), 10], [U('s11', .5), 13]],
    /* tre prove per giro: curva e controcurva dal cancello, tornanti a serpentina, chicane all'approdo prima delle catene */
    esse: [[.49, 2.5, 19, 1, 10], [4.08, 9.25, -13, 2, 10], [28.65, 30.61, 10, 1, 9]],
    zones: [
      { k: 'water', fluid: 'magma', a: U('l1', -.3), b: U('l8', .2), amp: 1, buoys: false, wide: 10, c: 0xffa828, c2: 0xd83408 },
      { k: 'railnet', a: U('r3', .15), b: U('m1', .1), w: 56 },
      { k: 'glide', a: U('m2', .35), b: U('v6', .35), w: 50, top: 28, rings: [[37.7, 0, 9, 6.6], [39.2, -7, 14, 6.6], [40.55, 8, 10, 6.6], [41.95, -6, 14, 6.6]], ups: [[U('v3', .1), 9, 7, 1], [U('v4', .8), -8, 7, 1]] }
    ],
    nets: [{ a: U('r3', .15), b: U('m1', .1), c: 0xffb070, c2: 0x35e6ea, r: .34, lines: [
      { pts: [[U('r3', .05), -5, .6], [U('c1'), -12, 5], [U('c2'), -9, 9], [U('c3'), -13, 4], [U('m1', .2), -5, .8]] },
      { pts: [[U('r3', .05), 0, .6], [U('c1', .5), 2, 1], [U('c2', .5), -1, 4], [U('c3', .5), 1, 1], [U('m1', .2), 0, .8]] },
      { pts: [[U('r3', .05), 5, .6], [U('c1'), 12, 3], [U('c2'), 10, 10], [U('c3'), 13, 8], [U('m1', .2), 5, .8]] }] }],
    kids: [
      /* scivolo: taglia solo il tornante largo, la serpentina prima e dopo resta */
      { kind: 'road', a: U('d4', .15), b: U('d9', .45), pads: [], side: 1, sideOut: 1, hw: 7.5, road: lastre, via: [[234 + OX, 71, -645 + OZ], [269 + OX, 63, -617 + OZ]], e: 44, o: 50 },
      /* segreto: dentro la bocca del teschio */
      { kind: 'road', a: U('d11', .0), b: U('g1', .95), side: 1, sideOut: 1, secret: true, hw: 7, via: [[487 + OX, 28.5, -474 + OZ], [519 + OX, 24, -424 + OZ], [543 + OX, 19, -366 + OZ]], e: 42, o: 54 },
      /* cengia fra le guglie */
      { kind: 'road', a: U('s3', .8), b: U('s7', .3), side: 1, sideOut: 1, hw: 7.5, road: lastre, via: [[-206 * KX + OX, 85, -470 * KX + OZ], [-216 * KX + OX, 91, -552 * KX + OZ]], e: 50, o: 54 },
      { kind: 'rail', a: U('g1', 1.95), b: U('g4', .7), side: -1, lift: 3 },
      { kind: 'rail', a: U('s7', .1), b: U('s9', .5), side: -1, lift: 2 }
    ],
    ramps: [{ u: U('d12', .5), x: 4, hw: 5, gap: 0 }, { u: U('s2', .4), x: 4, hw: 5, gap: 0 }],
    pads: [[U('via', .25), 0], [U('g4', .5), 0]], boxes: [U('d1', .5), U('g1', .8), U('l3', .5), U('s2', .1)],
    shots: [[U('via', -.2), 0, 7, 0, 7, 64], [U('g1', .7), 2, 6, 0, 8, 68], [U('l5', .2), 4, 7, 22, 8, 68], [U('v3', -.35), -4, 14, 24, 6, 70]],
    *build(C) {
      const { S, rnd, gB, gC, gK, gS, gT, rock, facet, lathe, sweep, crystal, smooth, lerp, clamp, fbm, V3, THREE, main: M } = C, PI = Math.PI, sin = Math.sin, cos = Math.cos, G = () => new C.Geo(), W = (x, z) => [x + OX, z + OZ];
      const PIETRA = 0x3a2c48, PIETRA2 = 0x2a1f36, BRACE = 0xff6a1a, ORO = 0xffb040, OSSO = 0xfff2dc, OSSO2 = 0xd8c6b4, CIANO = 0x4af4f0;
      const FR = { p: new V3(), t: new V3(), r: new V3(), u: new V3(), k: 0 }, loft = (L, n = 8) => { /* sezioni [z, mezza larghezza, mezza altezza, y, x?] unite in un guscio sfaccettato */ const p = [], ix = []; L.forEach(([z, w, h, y, x = 0]) => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * PI, c = cos(a), s = sin(a), e = .72; p.push(x + w * Math.sign(c) * Math.abs(c) ** e, y + h * Math.sign(s) * Math.abs(s) ** e, z); } }); for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, q = j * n + (i + 1) % n; ix.push(a, q, a + n, q, q + n, a + n); } for (const j of [0, L.length - 1]) for (let i = 1; i < n - 1; i++) j ? ix.push(j * n, j * n + i, j * n + i + 1) : ix.push(0, i + 1, i); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return facet(g); }, specchio = (g, f) => { for (const s of [-1, 1]) f(g, s); return g; };
      /* ---- terra: una cresta di basalto a gradoni porta la strada, tutto il resto è lava ---- */
      const Q = []; for (const k of [M, ...M.kids]) { if (k.kind === 'rail') continue; for (let s = 0; s < k.len; s += 9) { if (k === M) { const z = M.zoneAt(s); if (z && z.k !== 'atmo') continue; } k.at(s, FR); Q.push(FR.p.x, FR.p.z, FR.p.y, k.hwAt(s), k === M && s > S(U('g1', .5)) && s < S(U('g4', .9)) ? 1 : 0, k !== M && k.secret && s > 120 && s < 230 ? 1 : 0); } }
      const RIVA = []; for (let s = S(U('l1', -.3)); s < S(U('l8', .2)); s += 9) { M.at(s, FR); RIVA.push(FR.p.x, FR.p.z, FR.r.x, FR.r.z, M.hwAt(s)); }
      const AB = []; { const z = M.zones.find(z => z.k === 'railnet'); for (let s = z.a + 24; s < z.b - 20; s += 9) { M.at(s, FR); AB.push(FR.p.x, FR.p.z); } }
      const alt = (x, z) => {
        let w = 0, y = 0, d0 = 1e9, go = 0, se = 0; for (let i = 0; i < Q.length; i += 6) { const a = Math.hypot(x - Q[i], z - Q[i + 1]), d = Math.max(1, a - Q[i + 3]), k = 1 / (d * d * d); w += k; y += k * Q[i + 2]; go += k * Q[i + 4]; se += k * Q[i + 5]; if (d < d0) d0 = d; } y /= w; go /= w; se /= w;
        const n = fbm(x, z, .013), n2 = fbm(x + 300, z, .035), L = 20 + n * 46 + Math.min(20, y * .22); let h = y - 2 - Math.max(0, d0 - 7) * .1 + (n2 - .5) * 9 * smooth((d0 - 8) / 20);
        h += go * (54 * smooth((d0 - 7) / 24) * (.75 + n * .5)) + se * 30 * smooth((d0 - 3) / 14);
        const giu = smooth((d0 - L - go * 26) / (26 + y * .2)); h = lerp(h, -26, giu);
        /* sponda esterna del fiume: una muraglia da cui cade la lava */
        let b = 1e9, v = 0; for (let i = 0; i < RIVA.length; i += 5) { const dx = x - RIVA[i], dz = z - RIVA[i + 1], a = Math.hypot(dx, dz); if (a < b) { b = a; v = dx * RIVA[i + 2] + dz * RIVA[i + 3] > 0 ? 0 : a - RIVA[i + 4]; } } if (v > 0 && v < 200) h = Math.max(h, lerp(-26, 62 + n * 40, smooth((v - 26) / 30) * (1 - smooth((v - 74) / 60))));
        const g = 11; if (giu > 0 || go > .3 || v > 20) { const t = h / g, f = Math.floor(t); h = lerp(h, (f + smooth((t - f - .55) / .4)) * g, .75); }
        let ab = 1e9; for (let i = 0; i < AB.length; i += 2) ab = Math.min(ab, Math.hypot(x - AB[i], z - AB[i + 1])); return lerp(-26, h, smooth((ab - 27) / 16));
      };
      const TT = C.terrain({ x0: OX - 520, z0: OZ - 900, x1: OX + 760, z1: OZ + 640, cell: 9, min: -20, chunk: 60, bank: 1.1, depth: 2.6, margin: 6, mat: { pat: 'rock' }, h: alt, col: (x, z, y, sl, d) => y < 5 ? 0x8a2c1c : sl > .7 ? (y % 22 < 9 ? 0x4c2c42 : 0x5c3448) : d < 9 ? 0x54466a : 0x3a2c4a }); yield;
      /* ---- il re ---- */
      const re = G(), A = (g, c, t, o = {}) => re.add(g, c, { t, ...o }), bl = (r, seed, c, t, s, o = {}) => re.add(rock(r, seed, 1), c, { t, s, ...o });
      re.add(facet(lathe([[150, -40], [138, -6], [120, 2], [120, 12], [98, 14], [98, 24], [0, 24]], 10)), PIETRA2);
      A(gB(104, 54, 86), PIETRA2, [0, 50, -8]); A(gB(112, 8, 94), 0x4a3a5a, [0, 76, -8]);
      /* schienale: lama gotica e raggiera di ossidiana */
      re.add(C.plate([[-56, 20], [56, 20], [62, 150], [44, 205], [0, 258], [-44, 205], [-62, 150]], 20, 3), PIETRA2, { t: [0, 0, -58] }); re.add(C.plate([[-44, 84], [44, 84], [48, 150], [34, 196], [0, 238], [-34, 196], [-48, 150]], 4, 1), 0xa82a14, { t: [0, 0, -44], glow: .5 });
      for (let i = -4; i <= 4; i++) { if (!i) continue; const a = i * .27, l = 118 - Math.abs(i) * 9; re.add(facet(gK(11, l, 5)), 0x1e1428, { s: [1, 1, .6], r: [0, 0, -a], t: [sin(a) * (l / 2 + 92), 120 + cos(a) * (l / 2 + 46), -64] }); }
      specchio(re, (g, s) => {
        g.add(gB(24, 44, 92), PIETRA2, { t: [s * 64, 92, 4] }); g.add(gB(30, 7, 100), 0x4a3a5a, { t: [s * 64, 117, 6] });
        /* gambe */
        bl(21, 2 + s, PIETRA, [s * 27, 90, 34], [1, .9, 1.75]); bl(17, 5 + s, 0x4a3858, [s * 31, 92, 68], [1, 1, 1]); bl(15, 7 + s, PIETRA, [s * 32, 58, 70], [1, 2.1, 1]); g.add(facet(gB(28, 18, 46)), PIETRA2, { t: [s * 32, 32, 80] }); for (const q of [-9, 0, 9]) g.add(gK(4.4, 16, 5), OSSO, { r: [1.571, 0, 0], t: [s * 32 + q, 29, 108] });
        /* braccia */
        bl(25, 9 + s, 0x4a3858, [s * 56, 168, -12], [1.1, .95, 1]); for (const [x, y, z, l, q] of [[56, 196, -12, 40, .25], [70, 188, -14, 32, .65], [44, 192, -8, 26, 0]]) g.add(facet(gK(6.5, l, 5)), 0x1e1428, { r: [0, 0, -s * q], t: [s * x, y, z] });
        bl(15, 11 + s, PIETRA, [s * 68, 142, 0], [1, 1.7, 1]); bl(14, 13 + s, 0x4a3858, [s * 66, 130, 26], [1, 1, 1.9]); bl(13, 15 + s, PIETRA, [s * 64, 128, 54], [1.15, .8, 1.2]); for (const q of [-9, -3, 3, 9]) g.add(sweep([[q, 2, 8], [q * 1.1, 0, 16], [q * 1.1, -10, 18]], k => 3.2 * (1 - k * .8), 5), OSSO2, { t: [s * 64, 128, 54] });
        /* bracciali di ferro: il re è incatenato */
        g.add(gT(17, 3.6, 5, 14), 0x6a5a72, { t: [s * 66, 130, 34] });
        /* corna */
        g.add(sweep([[s * 15, 220, 4], [s * 36, 232, -2], [s * 58, 236, -4], [s * 72, 252, 2], [s * 70, 276, 12], [s * 58, 292, 20]], k => 11.5 * (1 - k) ** .75 + .4, 8), OSSO2); for (const k of [0, 1, 2]) g.add(gT(11.2 - k * 1.6, 1.6, 5, 10), 0x6a4a40, { r: [0, 1.571 - s * .1, 0], t: [s * (28 + k * 10), 229 + k * 2.6, -1 - k] });
      });
      /* busto: petto a V, costato aperto sul cuore di brace */
      bl(30, 3, PIETRA, [0, 100, 0], [1.1, .8, .9]); bl(40, 4, PIETRA, [0, 148, -12], [1.25, 1, .8]); bl(22, 6, 0x4a3858, [-20, 160, 12], [1.1, .85, .6]); bl(22, 8, 0x4a3858, [20, 160, 12], [1.1, .85, .6]);
      /* fornace nel petto: una grata con la brace dietro */
      re.add(C.plate([[-17, -20], [17, -20], [21, 6], [11, 20], [-11, 20], [-21, 6]], 8, 1.5), 0x1e1428, { t: [0, 138, 21] }); for (const [x, h] of [[-11.5, 20], [-3.9, 30], [3.9, 30], [11.5, 20]]) A(gB(4.2, h, 5), BRACE, [x, 137, 26], { glow: 1.5 }); A(gB(33, 2.6, 4), 0x4a3858, [0, 134, 29]);
      /* dietro al trono: il sigillo del re, lo si vede dal fiume e dalle catene */
      re.add(gT(30, 3, 5, 24), BRACE, { t: [0, 150, -70], glow: 1 }).add(crystal(8, 26), ORO, { s: [1, 1, .4], t: [0, 138, -70], glow: 1.2 }); specchio(re, (g, s) => g.add(sweep([[s * 12, 160, -71], [s * 30, 172, -71], [s * 36, 194, -71], [s * 26, 210, -71]], k => 4 * (1 - k) + .5, 5), BRACE, { glow: 1 }));
      /* testa: cuneo di pietra, arcata bassa, occhi accesi, zanne e barba di colonne di basalto */
      bl(25, 12, PIETRA, [0, 206, 8], [.95, 1.05, .95]); re.add(facet(gB(46, 11, 20)), 0x5a466a, { r: [.25, 0, 0], t: [0, 217, 27] }); specchio(re, (g, s) => { g.add(facet(gB(22, 7, 13)), 0x5a466a, { r: [0, 0, s * .42], t: [s * 13, 213, 31] }); g.add(C.plate([[-8, -2.6], [7, -4.6], [8, 1], [-7, 3.8]], 4, .5), 0xffe070, { s: [s, 1, 1], t: [s * 12.5, 205, 33], glow: 2 }); g.add(sweep([[s * 9, 186, 29], [s * 13, 189, 35], [s * 13, 199, 37]], k => 3.2 * (1 - k * .9), 6), OSSO); g.add(facet(gB(13, 14, 15)), PIETRA, { r: [0, s * .4, 0], t: [s * 15, 192, 24] }); });
      re.add(facet(gK(6, 15, 4)), 0x5a466a, { t: [0, 202, 35] }); re.add(gB(20, 2.6, 4), BRACE, { t: [0, 188, 31], glow: 1.6 });
      for (let i = -3; i <= 3; i++) for (const q of [0, 1]) { const l = 42 - Math.abs(i) * 7 - q * 8; re.add(gC(3.5, 2.6, l, 6), q ? 0x2a1f36 : 0x4a3858, { t: [i * 6 + q * 3, 184 - l / 2, 27 - q * 5 - Math.abs(i)] }); }
      re.ao(20, 90, .4); const RY = Math.atan2(-.24, -.97); C.one(re, { mat: { pat: 'rock' }, pos: [OX, 0, OZ], ry: RY, name: 're', far: 5000 }); yield;
      /* vampa degli occhi: l'unica cosa viva del re */
      const occhi = C.smat('float d=length(vU-.5)*2.;float a=pow(max(0.,1.-d),2.4)*(.62+.3*sin(uT*1.3)+.08*sin(uT*9.));gl_FragColor=vec4(col*a,1.);', { col: { value: C.color(0xff7a20) } }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const dal = (x, y, z) => { const c = cos(RY), s = sin(RY); return [OX + x * c + z * s, y, OZ - x * s + z * c]; }; for (const s of [-1, 1]) C.one(new THREE.PlaneGeometry(52, 40), { mat: occhi, pos: dal(s * 12.5, 205, 42), ry: RY, pass: 1, order: 5, far: 5000, name: 'sguardo' });
      /* vulcani lontani */
      const vul = G().add(facet(lathe([[330, -20], [210, 70], [120, 180], [62, 270], [46, 262], [0, 250]], 11)), 0x2c1630).add(facet(lathe([[47, 264], [0, 262]], 9)), ORO, { glow: 1.4 }); for (const i of [0, 2, 7]) { /* le colate seguono uno spigolo del cono, dal cratere alla lava */ const a = PI / 2 - i / 11 * 2 * PI; vul.add(sweep([[44, 262], [62, 270], [120, 180], [210, 70], [330, -20]].map(([q, y]) => [cos(a) * q, y, sin(a) * q]), k => 7 + k * 9, 5), BRACE, { glow: 1 }); }
      C.inst(vul, [[-980, 300, .9], [-560, 1120, 1.15], [620, 1200, .95], [1250, 260, 1.2], [1040, -900, .9], [-760, -1150, 1]].map(([x, z, k], i) => C.q(OX + x, 0, OZ + z, k, i * 1.3)), { name: 'vulcani', far: 5000, cell: 6000 }); yield;
      /* ---- 1 cancello e cerberi ---- */
      const cane = G(), K = (r, sd, c, t, s, o = {}) => cane.add(rock(r, sd, 1), c, { t, s, ...o });
      cane.add(facet(gB(15, 13, 19)), PIETRA2, { t: [0, -1.5, 0] }); cane.add(facet(gB(16.4, 1.2, 20.4)), 0x6a5a80, { t: [0, 5.2, 0] });
      K(5.4, 1, 0x5a4a70, [0, 10.5, -4], [1, 1.05, 1.1]); K(4.8, 3, 0x66567e, [0, 15.5, 1], [1.05, 1.35, .95]); for (const s of [-1, 1]) { K(2.5, 5 + s, 0x5a4a70, [s * 4, 9, -2.6], [1, 1.3, 1.7]); cane.add(gC(1.5, 1.9, 9.5, 7), 0x66567e, { t: [s * 2.9, 10.4, 5] }); cane.add(facet(gB(3.6, 1.9, 4.4)), 0x5a4a70, { t: [s * 2.9, 6.7, 6.2] }); }
      for (const [x, y, z, ry] of [[0, 23.5, 4.4, 0], [-5.6, 20.6, 3, -.55], [5.6, 20.6, 3, .55]]) { const t = G().add(gC(1.9, 2.9, 6.5, 8), 0x66567e, { r: [.45, 0, 0], t: [0, -3.2, -1.8] }).add(gT(2.55, .55, 5, 12), 0x2a1f36, { r: [1.571 + .45, 0, 0], t: [0, -2.2, -1.4] }).add(loft([[-2.6, 1.9, 1.8, .1], [-1, 2.7, 2.4, .2], [1.4, 2.5, 2.1, .1], [2.5, 1.6, 1.3, -.3], [4.6, 1.5, 1.1, -.5], [5.6, 1, .7, -.4]]), 0x66567e).add(loft([[.6, 1.9, .7, -1.9], [3.4, 1.4, .55, -2.6], [5, .9, .4, -3]]), 0x5a4a70).add(gB(2.3, .5, 2.6), BRACE, { t: [0, -1.75, 2.9], glow: 1.1 }).add(facet(gB(1.5, .9, .8)), 0x1e1428, { t: [0, .1, 5.5] });
        for (const s of [-1, 1]) t.add(facet(gK(1.25, 3.6, 4)), 0x5a4a70, { r: [-.1, 0, -s * .28], t: [s * 1.9, 3.6, -1] }).add(gB(1.3, .7, .5), 0xffd050, { r: [0, 0, s * .35], t: [s * 1.35, .9, 2.3], glow: 1.8 }).add(gK(.35, 1, 5), OSSO, { r: [PI, 0, 0], t: [s * 1.05, -1.6, 5] }); cane.merge(t, { t: [x, y, z], r: [0, ry, 0], s: 1.12 }); }
      cane.ao(5, 12, .4); const cg = S(U('via', .42)), cw = M.hwAt(cg); C.inst(cane, [-1, 1].map(s => ({ m: C.frame(cg - 16, s * (cw + 13), -1, { up: 1, ry: -s * .32, sc: 1.1 }) })), { mat: { pat: 'rock' }, name: 'cerberi', far: 900, cell: 4000 });
      const can = G(), cx = cw + 9; specchio(can, (g, s) => { g.add(facet(gC(5.4, 7.6, 46, 6)), PIETRA2, { t: [s * cx, 13, 0] }); g.add(facet(gC(7.4, 7.4, 3, 6)), 0x6a5a80, { t: [s * cx, 30, 0] }); g.add(facet(gC(7.8, 6.2, 4, 6)), 0x6a5a80, { t: [s * cx, 37, 0] }); g.add(sweep([[s * cx, 37, 0], [s * (cx + 5), 50, 0], [s * (cx - 2), 62, 0], [s * 11, 67, 0], [s * 2.5, 60, 0]], k => 5.2 * (1 - k) ** .6 + .5, 7), OSSO2);
        for (let i = 0; i < 4; i++) g.add(gB(1, 26 - i * 1.5, 1), 0x1e1428, { t: [s * (cx - 7 - i * .3), 12, 4 + i * 4.2] }); for (const y of [4, 20]) g.add(gB(1.4, 1.6, 17), 0x6a5a72, { t: [s * (cx - 7.4), y, 10] }); });
      can.merge(G().add(gT(6, 1.1, 5, 18), ORO, { glow: 1, t: [0, 0, 0] }).add(crystal(3.4, 9), BRACE, { glow: 1.5, t: [0, -4.5, 0] }), { t: [0, 55, 0] }); C.one(can, { m: C.frame(cg, 0, 0, { up: 1 }), mat: { pat: 'rock' }, name: 'cancello', far: 900 }); yield;
      /* ---- 3 gola: teschio, costole e spina del drago ---- */
      const ga = S(U('g1', 1.5)), gb = S(U('g4', .55)), nC = 8, cost = G(); specchio(cost, (g, s) => g.add(sweep([[s * 15.5, -20, -.6], [s * 18.5, -6, 0], [s * 20.5, 5, .6], [s * 20, 15, 1.4], [s * 14, 24, 2], [s * 5, 29, 1.6], [0, 30, 0]], k => 1.25 + 1.1 * sin(k * PI * .9), 7), OSSO)); cost.add(facet(gC(3.4, 3, 7, 7)), OSSO2, { r: [1.571, 0, 0], t: [0, 30.4, 0] }).add(facet(gK(2.2, 10, 4)), OSSO, { s: [.6, 1, 1.2], r: [-.35, 0, 0], t: [0, 37, -1] }).ao(-4, 8, .4);
      const dra = G(); /* muso lungo verso chi arriva: la mandibola sta ai lati della strada, il palato sopra */
      dra.add(loft([[-34, 7, 6, 31], [-22, 15, 9, 31], [-8, 17, 9.5, 30.5], [4, 12.5, 7.5, 29], [18, 9.5, 5.4, 27], [30, 9, 5, 26], [38, 5.5, 3.2, 25.5]], 10), OSSO).add(loft([[-4, 5, 2.4, 39], [10, 3.4, 2, 36], [26, 2.6, 1.6, 31]], 6), OSSO2);
      specchio(dra, (g, s) => { g.add(gS(4.6, 9, 7), 0x1e1020, { s: [.7, .8, 1.15], t: [s * 13.2, 32, -1] }); g.add(gS(2, 8, 6), 0xffb030, { t: [s * 15.6, 32, 1], glow: 2 }); g.add(loft([[-14, 3.5, 2.2, 38, s * 13], [-2, 5, 2.4, 38.4, s * 14], [9, 2, 1.2, 35, s * 11]], 6), OSSO2);
        g.add(sweep([[s * 12, 37, -20], [s * 22, 46, -28], [s * 29, 57, -42], [s * 27, 68, -58]], k => 4.6 * (1 - k) ** .7 + .3, 7), OSSO2); g.add(sweep([[s * 7, 39, -26], [s * 10, 47, -38], [s * 10, 53, -50]], k => 2.8 * (1 - k) ** .7 + .2, 6), OSSO2); for (const [z, l] of [[-26, 15], [-32, 11]]) g.add(gK(2, l, 5), OSSO2, { r: [-1.1, 0, -s * 1.1], t: [s * 19, 31, z] });
        g.add(sweep([[s * 15, 26, -16], [s * 21.5, 11, -14], [s * 22, 2, 0], [s * 21, -.5, 22], [s * 18, .5, 36]], k => 3.8 - k * 1.3, 7), OSSO2); for (let i = 0; i < 6; i++) { const z = 4 + i * 5.6; g.add(gK(1.5, 8 - i * .5, 5), 0xffffff, { r: [PI, 0, 0], t: [s * (10.4 - i * .55), 19.4, z] }); if (i < 5) g.add(gK(1.4, 6.5, 5), 0xffffff, { t: [s * (21.8 - i * .5), 5.4, i * 7] }); } g.add(gS(1.5, 7, 5), 0x1e1020, { t: [s * 4.4, 29.4, 33] }); });
      C.section('gola', U('d13'), U('l2'), 440, () => { C.inst(cost, Array.from({ length: nC }, (_, i) => ({ m: C.frame(lerp(ga + 24, gb, i / (nC - 1)), 0, 0, { up: 1, sc: [1.26, .9 + .2 * sin(i / (nC - 1) * PI), 1] }) })), { name: 'costole', cell: 4000 }); C.one(dra, { m: C.frame(ga, 0, 0, { up: 1, ry: 0 }), name: 'teschio di drago' }); }); yield;
      /* ---- 4 cascate di lava dalla muraglia ---- */
      /* ogni colata scende appoggiata alla parete: per ogni colonna cerca la roccia a quella quota, dal ciglio fino alla lava */
      C.section('cascate', U('g3'), U('r1'), 420, () => { for (const [n, f, w] of [['l2', .1, 20], ['l3', .1, 30], ['l4', .4, 26]]) {
        const s = S(U(n, f)), g = new THREE.PlaneGeometry(1, 1, 8, 14), A = g.attributes.position, hw = M.hwAt(s); M.at(s, FR); const T = FR.t.clone().setY(0).normalize(), R = FR.r.clone().setY(0).normalize(), q = (a, d) => [FR.p.x + T.x * a - R.x * d, FR.p.z + T.z * a - R.z * d], H = (a, d) => { const h = TT.at(...q(a, d)); return h == null ? -26 : h; };
        for (let c = 0; c <= 8; c++) { const a = (c / 8 - .5) * w; let top = -26, dt = 0; for (let d = hw + 12; d < hw + 90; d += 1) { const h = H(a, d); if (h > top + .4) { top = h; dt = d; } if (top > 30 && h < top - 2) break; }
          let d = hw + 8; for (let k = 14; k >= 0; k--) { const y = lerp(top + .8, -3, k / 14); while (d < dt && H(a, d) < y) d += .25; const e = k ? d - 1.3 : dt + 1, [x, z] = q(a, e); A.setXYZ(k * 9 + c, x, y, z); } }
        const N = g.attributes.normal; for (let k = 0; k < N.count; k++) N.setXYZ(k, R.x, 0, R.z); /* una normale sola: la lava scorre dritta */
        C.one(g, { mat: C.flow(0xffe070, 0xe03a08, .6, 1), name: 'cascata', pass: 1, order: 2, far: 900 }); } }); yield;
      /* ---- 5 catene ---- */
      const an = G(), am = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, x = cos(a), z = sin(a); am.push([0, -1.15 + x * 1.15, z * 1.5 + Math.sign(z) * 1.9 * Math.min(1, Math.abs(z) * 2)]); } an.add(sweep([...am, am[0]], .48, 5), 0x8a7a92);
      C.section('catene', U('l8'), U('v1'), 420, () => { /* niente maglie mezze sepolte nella pista ai due capi */ const PI_ = []; for (let i = 0; i < M.N; i++) { const s = i * M.ds; if (s > S(U('l8')) && s < S(U('v1'))) PI_.push(i); } const sep = m => { const e = m.elements; return PI_.some(i => { const a = e[12] - M.P[i].x, b = e[13] - M.P[i].y, c = e[14] - M.P[i].z, k = M.T[i], r = M.R[i], u = M.U[i]; return Math.abs(a * k.x + b * k.y + c * k.z) < 1.6 && !M.hole(i * M.ds) && Math.abs(a * r.x + b * r.y + c * r.z) < M.hwAt(i * M.ds) && Math.abs(a * u.x + b * u.y + c * u.z) < 1.5; }); }, l = []; for (const r of C.track.nets[0].rails) for (let s = 2, j = 0; s < r.len - 2; s += 5.6, j++) { const m = C.frame(s, 0, 0, { path: r, rz: j % 2 ? .62 : -.62 }); if (!sep(m)) l.push({ m, c: undefined }); } C.inst(an, l, { name: 'catene', pass: 1, far: 420, cell: 1200 }); }); yield;
      /* ---- 7 guglie d'ossidiana ---- */
      const gu = [0, 1, 2].map(i => { const g = G(); for (const [x, z, r, h, a] of [[[0, 0, 7, 46, .06], [7, 2, 4.4, 27, -.22], [-6, -3, 3.8, 20, .3]], [[0, 0, 8.5, 36, -.1], [-8, 2, 5, 24, .2]], [[0, 0, 5.4, 58, .03], [5, -3, 4, 34, -.14], [-5, 3, 3.2, 18, .28]]][i]) g.add(facet(gC(r * .55, r, h * .72, 5)), i === 1 ? 0x2c1e3e : 0x241934, { r: [0, x, a], t: [x - a * h * .3, h * .36 - 3, z] }).add(facet(gK(r * .55, h * .3, 5)), 0x6a4a9a, { r: [0, x, a], t: [x - a * h * .8, h * .86 - 3, z], glow: .12 }); return g.ao(-3, 10, .4); });
      C.section('guglie', U('v5'), U('d2'), 520, () => C.scatter({ n: 44, a: U('s1'), b: U('s11'), r: [9, 74], geo: gu, rad: 9, h: 44, sc: [.7, 1.45], min: 40, slope: 1.4, gap: 22, name: 'guglie', far: 900, cell: 9000 }));
      /* il rail fra le guglie passa sotto archi di basalto piantati a terra, al posto dell'anello di massi sospesi */
      { const k = M.kids[4]; k.def.gal = null; const ar = G().add(facet(sweep([[-8.5, -30, 0], [-8, -4, 0], [-6.8, 5, 0], [0, 10.5, 0], [6.8, 5, 0], [8, -4, 0], [8.5, -30, 0]], () => 1.6, 5)), 0x4a3858).add(facet(gK(1.8, 6, 5)), 0x6a4a9a, { t: [0, 13.4, 0], glow: .12 }); for (const s of [-1, 1]) ar.add(facet(gK(1.3, 4.6, 5)), 0x6a4a9a, { r: [0, 0, -s * .9], t: [s * 8, 7, 0], glow: .12 }); C.section('archi del rail', U('s5'), U('s11'), 480, () => C.inst(ar, [.37, .5, .63].map(f => ({ m: C.frame(f * k.len, 0, 0, { path: k, up: 1 }) })), { name: 'archi del rail', cell: 4000 })); }
      /* segreto: il teschio gigante, la bocca è la strada; gli occhi ciano lo chiamano da lontano */
      const ts = G(); ts.add(loft([[-22, 12, 10, 38], [-14, 21, 17, 38], [0, 24, 19, 38], [12, 21, 15, 37.5], [18, 15, 9, 36]], 12), OSSO).add(loft([[2, 15, 5, 21], [15, 14, 4.6, 20.5], [22, 11, 3.6, 20]], 8), OSSO).add(facet(gK(4, 8, 4)), 0x1e1020, { s: [1, 1, .5], t: [0, 28, 19.6] });
      specchio(ts, (g, s) => { g.add(gS(6.6, 10, 8), 0x1e1020, { s: [1, .95, .7], r: [0, 0, s * .2], t: [s * 9.4, 37, 16.5] }); g.add(gS(2.6, 8, 6), CIANO, { t: [s * 9, 36.6, 20.6], glow: 1.8 }); g.add(loft([[2, 5, 4, 27, s * 19], [13, 5.5, 3.6, 27, s * 16.5], [19, 3, 2.4, 26.5, s * 12]], 7), OSSO2); g.add(loft([[8, 7, 2.4, 45, s * 10], [19, 7.4, 2.2, 44, s * 9.5]], 6), OSSO2); g.add(sweep([[s * 21, 27, 0], [s * 19, 14, 4], [s * 17, 3, 12], [s * 16, -12, 22], [s * 16, -22, 26]], k => 4.4 - k * .6, 7), OSSO2); for (let i = 0; i < 4; i++) g.add(facet(gC(1.5, 1.2, 5.4, 6)), 0xffffff, { t: [s * (1.7 + i * 3.1), 15.6, 19.4 - i * i * .55] });
        g.add(sweep([[s * 18, 50, -4], [s * 30, 58, -6], [s * 38, 70, -2], [s * 35, 82, 6]], k => 6 * (1 - k) ** .7 + .4, 7), OSSO2); });
      const ks = M.kids[1], si = 98; C.section('teschio', U('d6'), U('g2'), 420, () => { C.one(ts, { m: C.frame(si, 0, 0, { path: ks, up: 1, sc: 1.06 }), name: 'teschio', far: 1200 });
        C.inst(C.lib('gems', { h: 5, c: 0x35e0ea, c2: 0x6a5ae8, base: 0x2a1f36, glow: .7 }), C.along((si + 24) / ks.len, .72, 17, { path: ks, x: 6.4, h: -.6, side: 'alt', ry: j => j * 2.1, sc: j => .9 + j % 3 * .2, up: 1 }), { name: 'gemme' }); });
      /* il re è incatenato a tre monoliti nella lava */
      const mono = G().add(facet(gC(13, 19, 96, 6)), PIETRA2, { t: [0, 28, 0] }).add(facet(gC(16, 16, 7, 6)), 0x5a466a, { t: [0, 66, 0] }).add(facet(gK(13, 22, 6)), 0x241934, { t: [0, 87, 0] }).add(gT(17, 2.6, 5, 12), 0x8a7a92, { r: [1.571, 0, 0], t: [0, 57, 0] }), ML = [[330, -70, [-60, 150, -56]], [290, 205, [-40, 170, -62]], [10, 262, [40, 170, -62]]], big = [];
      C.inst(mono, ML.map(([x, z]) => C.q(OX + x, 0, OZ + z, 1, x)), { mat: { pat: 'rock' }, name: 'monoliti', far: 3000, cell: 90000 });
      for (const [x, z, t] of ML) { const a = new V3(...dal(...t)), q = new V3(OX + x, 57, OZ + z), n = Math.round(a.distanceTo(q) / 21), c = i => a.clone().lerp(q, i / n).add(new V3(0, -46 * sin(i / n * PI), 0)); for (let i = 0; i < n; i++) { const u = c(i), v = c(i + 1), m = new THREE.Matrix4().lookAt(u, v, new V3(0, 1, 0)).multiply(new THREE.Matrix4().makeRotationZ(i % 2 ? 1.571 : 0)).multiply(new THREE.Matrix4().makeScale(3.6, 3.6, 3.9)).multiply(new THREE.Matrix4().makeTranslation(0, 1.15, 0)); m.setPosition(u.add(v).multiplyScalar(.5)); big.push({ m }); } } C.inst(an, big, { name: 'catene del re', far: 3000, cell: 90000 });
      /* artigli di roccia che tengono i capi delle catene */
      const pil = G().add(facet(gC(3.4, 5.4, 34, 6)), PIETRA2, { t: [0, 5, 0] }).add(facet(gC(4.6, 4.6, 2.4, 6)), 0x6a5a80, { t: [0, 16, 0] }).add(facet(gK(3.4, 9, 6)), 0x6a4a9a, { t: [0, 26, 0] }).add(gT(3.9, .8, 5, 12), 0x8a7a92, { r: [1.571, 0, 0], t: [0, 11, 0] }); C.inst(pil, [[U('r3', -.12), 21], [U('m1', .62), 21]].flatMap(([u, x]) => [-1, 1].map(s => ({ m: C.frame(S(u), s * x, 0, { up: 1 }) }))), { name: 'piloni', cell: 4000, far: 700 });
      /* diavoletti: tifosi fermi sui loro sassi */
      const imp = G().add(facet(gC(2.1, 3.2, 10, 6)), PIETRA2, { t: [0, -3.9, 0] }).add(loft([[-1.3, 1, 1, 2.9], [-.3, 1.75, 1.8, 2.7], [.9, 1.6, 1.6, 2.6], [1.6, .9, .9, 2.5]], 10), 0xd8362a).add(gS(.9, 8, 6), 0xff8a5a, { s: [1, .9, .5], t: [0, 2.1, 1.35] }).add(gB(1.3, .35, .3), 0x3a0c14, { t: [0, 2.5, 1.72] }); specchio(imp, (g, s) => { g.add(gS(.55, 9, 7), 0xffffff, { t: [s * .62, 3.35, 1.25] }).add(gS(.27, 7, 5), 0x140a18, { t: [s * .58, 3.35, 1.7] }).add(sweep([[s * .9, 4, .2], [s * 1.5, 4.7, .1], [s * 1.35, 5.5, .2]], k => .42 * (1 - k) + .05, 6), OSSO).add(gK(.2, .5, 4), 0xffffff, { r: [PI, 0, 0], t: [s * .4, 2.25, 1.78] }).add(gC(.34, .42, 1, 6), 0xa82420, { t: [s * .7, 1.3, .2] }).add(sweep([[s * 1.5, 2.6, .2], [s * 2.5, 3.1, .5], [s * 2.6, 4.4, .6]], k => .3, 5), 0xd8362a, { an: 'wag', pv: [s * 1.5, 2.6, .2], sp: .9, am: .22, ph: s }); }); imp.add(gC(.12, .12, 5.4, 5), 0x6a5a72, { t: [2.6, 4.2, .7] }).add(gB(1.5, .2, .2), 0x6a5a72, { t: [2.6, 6.8, .7] }); for (const q of [-.65, 0, .65]) imp.add(gK(.2, 1.3, 4), 0x8a7a92, { t: [2.6 + q, 7.4, .7] });
      const DI = [[U('d1', .2), -1], [U('d1', .95), -1], [U('d6', -.5), -1], [U('d6', -.3), -1], [U('d11', .9), -1], [U('r1', .9), -1], [U('r2', .1), -1], [U('s3', -.3), -1], [U('s8', .2), 1], [U('s8', .45), 1]].map(([u, s], i) => ({ m: C.frame(S(u), s * (M.hwAt(S(u)) + 5.2), .6, { up: 1, ry: -s * .7, sc: 1 + i % 3 * .16 }), c: C.color([0xffffff, 0xffc8ff, 0xffe0a0][i % 3]) })); C.inst(imp, DI, { mat: 'creature', name: 'diavoletti', far: 340, cell: 9000 });
      /* due martelli a pendolo, lenti: 5,6 s per andare e tornare */
      const R = 24, MU = [U('s5', .45), U('s7', .7)], mar = G().add(facet(gC(3, 3, 8.4, 8)), 0x6a5a80, { r: [0, 0, 1.571], t: [0, 3, 0] }).add(gC(3.3, 3.3, 1.2, 8), ORO, { r: [0, 0, 1.571], t: [-3.4, 3, 0], glow: .5 }).add(gC(3.3, 3.3, 1.2, 8), ORO, { r: [0, 0, 1.571], t: [3.4, 3, 0], glow: .5 }).add(gC(.55, .7, R - 6, 6), OSSO2, { t: [0, 6 + (R - 6) / 2, 0] });
      C.actor({ name: 'martello', geo: mar, n: 2, r: 3, hgt: 6, hit: 'bounce', tell: { k: 'shadow', c: 0xff5a2a, r: 5 }, at(i, t, o) { const a = .476 * sin(t * 1.12 + i * 1.7); o.s = S(MU[i]); o.x = R * sin(a); o.h = .4 + R * (1 - cos(a)); o.rz = a; } });
      C.section('forche', U('s2'), U('via2'), 420, () => C.inst(G().add(facet(gC(1.8, 2.8, 34, 6)), PIETRA2, { t: [-20.5, 11, 0] }).add(facet(gC(1.8, 2.8, 34, 6)), PIETRA2, { t: [20.5, 11, 0] }).add(facet(gB(49, 2.8, 3)), 0x5a466a, { t: [0, 26.4, 0] }).add(gK(1.8, 6, 6), 0x6a4a9a, { t: [-20.5, 31, 0] }).add(gK(1.8, 6, 6), 0x6a4a9a, { t: [20.5, 31, 0] }), MU.map(u => ({ m: C.frame(S(u), 0, 0, { up: 1 }) })), { name: 'forche', cell: 4000 })); yield;
      C.section('pinnacoli', U('s10'), U('g1'), 460, () => C.scatter({ n: 16, a: U('d1', .6), b: U('d14', .5), r: [13, 50], side: -1, geo: gu, rad: 9, h: 40, sc: [.75, 1.3], min: 2, slope: 1.6, gap: 44, name: 'pinnacoli', far: 900, cell: 9000 }));
      /* lanterne spettrali: segnano il bordo esterno delle curve */
      const la = G().add(sweep([[0, -4.5, 0], [0, 4, 0], [0, 6.4, .5], [0, 7.2, 1.8]], k => .42 - k * .2, 6), OSSO2).add(facet(gK(.95, 1.5, 5)), PIETRA2, { r: [PI, 0, 0], t: [0, 5.6, 2] }).add(crystal(.85, 3), CIANO, { t: [0, 5.9, 2], glow: 1.6 });
      const lan = []; for (let s = 30; s < L0(); s += 26) { if (M.zoneAt(s) || s > ga - 30 && s < gb + 10) continue; const k = M.K[Math.round(s / M.ds) % M.N], sd = Math.abs(k) < .004 ? 0 : k > 0 ? -1 : 1; for (const q of sd ? [sd] : [-1, 1]) { const x = q * (Math.max(M.hwAt(s - 4), M.hwAt(s), M.hwAt(s + 4)) + 3.4), a = C.pos(s, x, 1.5); if (C.clear(a, 2.2)) lan.push({ m: C.frame(s, x, -.6, { up: 1, ry: -q * PI / 2 }) }); } } C.inst(la, lan, { name: 'lanterne', cell: 9000, far: 300 });
      function L0() { return M.len - 20; }
    }
  });
}
