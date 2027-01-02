/* Valle del Sole — viale delle sfingi, grandi dune, canyon dei colossi, dentro la piramide attorno al sarcofago, volo dalla facciata, Nilo, palmeto.
   La piramide dalla punta d'oro sta al centro: il giro le gira attorno, ci entra, e ne esce in volo. */
{
  /* tutto lontano dall'origine: i blocchi di C.inst si spezzano ai multipli della cella */
  const OX = 2160, OZ = 2160, P = [], at = {}, W3 = l => l.map(([x, y, z]) => [x + OX, y, z + OZ]);
  const p = (n, x, y, z) => { if (n) at[n] = P.length; P.push([x + OX, y, z + OZ]); };
  /* 1 viale delle sfingi, la piramide di fronte */
  p('via', 0, 26, 520); p('via2', 0, 26, 445); p('via3', -2, 27, 375);
  /* 2 dune: salita a S fino alla cresta */
  p('t1', -26, 30, 308); p('t2', -85, 34, 262); p('t3', -165, 40, 250);
  p('d1', -248, 47, 272); p('d2', -330, 54, 265); p('d3', -385, 61, 210); p('d4', -378, 68, 128); p('d5', -322, 74, 65); p('d6', -318, 80, -15); p('d7', -378, 85, -72); p('d8', -462, 87, -95);
  /* 3 la grande discesa sulla sabbia */
  p('s1', -520, 80, -155); p('s2', -510, 68, -240); p('s3', -440, 54, -290); p('s4', -402, 41, -362); p('s5', -425, 29, -445);
  /* 4 canyon dei colossi */
  p('c1', -385, 20, -522); p('c2', -302, 16, -548); p('c3', -222, 15, -510); p('c4', -160, 15, -450); p('c5', -80, 16, -445); p('c6', 14, 17, -436); p('c7', 28, 18, -360); p('c8', -5, 18, -280); p('c9', -5, 18, -214);
  /* 5 dentro la piramide */
  p('porta', 0, 18, -150); p('gal', -3, 18, -95);
  at.spi = P.length; for (const q of helix(0, 0, 48, .615, -.75, 18, 72, 16)) p('', ...q); at.spiF = P.length - 1;
  p('log', 62, 76, 48); p('bal', 118, 78, 46);
  /* 6 volo sopra la valle */
  p('v1', 200, 88, 40); p('v2', 290, 96, 5); p('v3', 350, 94, -70); p('v4', 420, 84, -130); p('v5', 510, 58, -130); p('v6', 570, 26, -72);
  /* 7 il Nilo */
  p('n1', 590, 3, 10); p('n2', 560, 2, 90); p('n3', 500, 2, 150); p('n4', 490, 2, 230); p('n5', 535, 2, 300); p('n6', 520, 2, 380); p('n7', 450, 3, 425);
  /* 8 palmeto, ritorno al viale */
  p('r1', 372, 9, 438); p('r2', 295, 15, 470); p('r3', 222, 20, 496); p('r4', 150, 24, 540); p('r5', 76, 26, 584); p('r6', 16, 26, 568);
  const N = P.length, U = (n, f = 0) => ((at[n] + f) % N + N) % N;
  const BL = 0x1f4fae, TQ = 0x1fc0b4, OR = 0xffc23a, AR = 0xe8a25a, CA = 0xf6dca6;

  /* ---- fondi stradali ---- */
  const sole = (g, x, y, r, c, c2) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = c2; g.lineWidth = r * .16; g.beginPath(); g.arc(x, y, r * .66, 0, 7); g.stroke(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 1.16, y + Math.sin(a) * r * 1.16); g.lineTo(x + Math.cos(a) * r * (i % 2 ? 1.4 : 1.62), y + Math.sin(a) * r * (i % 2 ? 1.4 : 1.62)); g.strokeStyle = c; g.stroke(); } };
  /* lastre chiare di calcare, bordo di lapislazzuli e oro, un disco solare ogni tanto */
  const viale = (g, e, q, r) => {
    g.fillStyle = '#cfae78'; g.fillRect(0, 0, 512, 1024); const c = ['#f8e6bc', '#f2dcab', '#fbedc9', '#eed4a0'];
    for (let j = 0; j < 8; j++) { const o = j % 2 ? 0 : 68; for (let x = -o; x < 512; x += 136) { g.fillStyle = c[r() * 4 | 0]; g.fillRect(x + 3, j * 128 + 3, 130, 122); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 6, j * 128 + 6, 124, 5); } }
    sole(g, 256, 512, 62, '#e8a22e', '#fff0c0'); g.fillStyle = '#1f4fae'; g.fillRect(0, 0, 40, 1024); g.fillRect(472, 0, 40, 1024); g.fillStyle = '#ffc23a'; g.fillRect(40, 0, 9, 1024); g.fillRect(463, 0, 9, 1024);
    for (let y = 32; y < 1024; y += 128) for (const x of [20, 492]) { g.fillStyle = '#35d6c8'; g.beginPath(); g.moveTo(x, y - 24); g.lineTo(x + 12, y); g.lineTo(x, y + 24); g.lineTo(x - 12, y); g.fill(); }
  };
  /* sabbia battuta chiarissima con le increspature del vento */
  const pista = (g, e, q, r) => {
    g.fillStyle = '#ffeabc'; g.fillRect(0, 0, 512, 1024);
    for (let y = -40; y < 1064; y += 32) { g.strokeStyle = y % 64 ? 'rgba(226,170,96,.38)' : 'rgba(226,170,96,.24)'; g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + 16 * Math.sin(x * Math.PI / 128 + (y % 128) * .02) + 7 * Math.sin(x * Math.PI / 64)); g.stroke(); }
    g.fillStyle = '#1fb4aa'; g.fillRect(0, 0, 26, 1024); g.fillRect(486, 0, 26, 1024); g.fillStyle = '#ffc23a'; for (let y = 0; y < 1024; y += 128) { g.fillRect(0, y, 26, 54); g.fillRect(486, y, 26, 54); }
  };
  /* pavimento della piramide: lapislazzuli, venature d'oro accese */
  const lapis = (g, e, q, r) => {
    g.fillStyle = '#243f96'; g.fillRect(0, 0, 512, 1024); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { g.fillStyle = ['#2b4aa8', '#25429a', '#3154b6'][r() * 3 | 0]; g.fillRect(i * 128 + 4, j * 128 + 4, 120, 120); }
    for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(255,214,110,.5)'; g.fillRect(r() * 512, r() * 1024, 3, 3); } sole(g, 256, 256, 58, '#f0b43a', '#fff0b0'); sole(g, 256, 768, 58, '#f0b43a', '#fff0b0');
    for (const c of [g, e]) { if (!c || !c.fillRect) continue; c.fillStyle = c === g ? '#ffc83a' : '#c87a18'; c.fillRect(30, 0, 12, 1024); c.fillRect(470, 0, 12, 1024); }
  };
  /* pezzi della stessa forma con facce alla stessa quota: ognuno si gonfia di poco più del vicino, così non sfarfallano */
  const stacca = (g0, k = .009) => {
    const g = g0.clone(), p = g.attributes.position, n = p.count, id = new Int32Array(n), M = new Map(), f = i => { while (id[i] !== i) i = id[i] = id[id[i]]; return i; }; for (let i = 0; i < n; i++) { const q = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3), j = M.get(q); id[i] = i; if (j == null) M.set(q, i); else id[i] = j; }
    const ix = g.index ? g.index.array : null, m = ix ? ix.length : n; for (let i = 0; i < m; i += 3) { const a = f(ix ? ix[i] : i), b = f(ix ? ix[i + 1] : i + 1), c = f(ix ? ix[i + 2] : i + 2); id[b] = a; id[f(c)] = f(a); }
    const B = new Map(); for (let i = 0; i < n; i++) { const r = f(i); let b = B.get(r); if (!b) B.set(r, b = [B.size, 1e9, -1e9, 1e9, -1e9, 1e9, -1e9]); for (let a = 0; a < 3; a++) { const v = p.array[i * 3 + a]; if (v < b[1 + a * 2]) b[1 + a * 2] = v; if (v > b[2 + a * 2]) b[2 + a * 2] = v; } }
    for (let i = 0; i < n; i++) { const b = B.get(f(i)), d = (b[0] * 3 % 7) * k; for (let a = 0; a < 3; a++) { const c = (b[1 + a * 2] + b[2 + a * 2]) / 2, v = p.array[i * 3 + a]; p.array[i * 3 + a] = v + Math.sign(v - c) * d * Math.min(1, Math.abs(v - c) * 5); } } p.needsUpdate = true; return g;
  };
  MAP({
    id: 'egitto', name: 'Valle del Sole', sub: 'Dentro la piramide, fuori in volo', blurb: 'Dune da derapare, colossi nel canyon, una piramide da scalare dall\'interno e il Nilo al tramonto', level: 2, laps: 3,
    music: { bpm: 126, root: 40, prog: [0, 1, 0, 5], minor: true, style: 'egitto' },
    pal: { top: 0x2f63b8, mid: 0xff9f62, hor: 0xffdf9a, sun: 0xfff0b0, fog: 0xffc68a, light: 0xffe2b0, hemi: 0xc8b4e0, ground: 0xc07a48, rim: 0xffe0a0, road: '#f8e6bc', road2: '#eed4a0', line: '#ffc23a', trim: TQ, trim2: OR, body: 0xa86a3c, alt: '#1f4fae', alt2: '#2f6ad0', sea1: 0x3fe0cc, sea2: 0x0d7f96 },
    look: { cav: .9, rays: 1.4, sat: 1.12, light: 0xffe0a0, shadow: 0x4a3a8a, inkFar: 110, half: 0 },
    sunDir: [-.78, .34, .3], sunI: 2.5, hemiI: 1.55, sea: 'water', seaY: 2, wave: .7, fogNear: 260, fogFar: 1900, fogH: .25, fogY: -6, road: viale, sky: { cloud: .55, ridge: 1, ridgeC: 0xc9784e }, air: { n: 60, col: 0xffe6b0, size: .13, v: [1.6, .2, .6], add: 1 },
    pts: P,
    width: [[0, 15], [U('via3'), 14], [U('t3'), 12.5], [U('d2'), 14], [U('d8'), 14], [U('s3'), 15], [U('s5'), 13], [U('c2'), 12.5], [U('c5'), 12.5], [U('c5', .8), 9.5], [U('c7', -.1), 9.5], [U('c8'), 13], [U('c9'), 12], [U('gal'), 12], [U('spi'), 11.5], [U('spi', 4), 11.5], [U('spi', 7), 8.5], [U('spi', 10), 8.5], [U('spi', 13), 11.5], [U('spiF'), 11.5], [U('bal'), 13], [U('n1'), 18], [U('n6'), 17], [U('r1'), 13], [U('r4'), 13]],
    /* tre prove per giro: S stretta fra le dune, chicane sulla cresta, serpentina nella discesa */
    esse: [[1.87, 5.31, -11, 2, 10], [8.01, 9.87, 15, 1, 10], [15.53, 18.98, -14, 2, 10]],
    surf: [[U('t1', .3), U('s5', .6), { road: pista, curb: { h: .5, n: 6, g: .05, wave: 1 } }], [U('porta', -.15), U('bal'), { road: lapis, trim: OR, trim2: TQ, curb: { h: .8, n: 4, g: .55 } }]],
    flow: [[U('d8', .5), U('s5'), 1.15], [U('spi'), U('spiF'), .92]],
    zones: [
      { k: 'atmo', a: U('s5', .6), b: U('c9'), fog: 0xf0a070, near: 120, far: 900 },
      { k: 'indoor', a: U('porta', .02), b: U('spiF', -.7), h: 24, fog: 0x1a2050, near: 60, far: 420, light: .62, tint: 0xffd48a, hemi: 0x8a9af0, ground: 0xb07a3a, hemiI: 1.5, sky: 0, hk: 0, view: 240, hide: ['piramide', 'mare'], m0: 8, m1: 30 },
      { k: 'glide', a: U('bal'), b: U('n1', -.1), w: 50, top: 28, ups: [[U('v1', .4), -8, 9, 1], [U('v3', .5), 10, 9, 1]], rings: [[48.52, 0, 9], [50.05, -7, 14], [51.55, 8, 16], [53.05, -6, 10]].map(q => [...q, 6.6]) },
      { k: 'water', a: U('n1', -.16), b: U('n7', .2), amp: 1.15, flow: 4, wide: 0, fluid: 'acqua', buoys: false, c: 0x58f0d8, c2: 0x128a9c }
    ],
    kids: [
      /* 0 la cresta: taglia l'ansa delle dune */
      { kind: 'road', a: U('d2', -.25), b: U('d5', .75), side: 1, sideOut: 1, hw: 7.5, via: W3([[-330, 60, 192], [-297, 68, 124]]), e: 50, o: 50, road: pista },
      /* 1 l'arco spezzato nel canyon */
      { kind: 'road', a: U('c5', -.1), b: U('c9', .1), side: 1, sideOut: 1, hw: 7.5, via: W3([[-20, 19.5, -390], [-33, 20, -326]]), e: 44, o: 48 },
      /* 2 segreto: il cunicolo con le torce e la camera della regina */
      { kind: 'road', a: U('porta', .12), b: U('bal', -.3), side: 1, sideOut: 1, hw: 7, via: W3([[-72, 22, -102], [-108, 31, -42], [-114, 40, 14], [-98, 49, 70], [-42, 60, 106], [24, 69, 99]]), e: 40, o: 46, secret: true, road: lapis, zones: [{ k: 'indoor', a: .02, b: .8, h: 9, fog: 0x3a1c14, near: 30, far: 240, light: .7, sky: 0, hk: 0, tint: 0xffb860, hemi: 0xd89a6a }] },
      /* 3 barra dorata lungo la parete del canyon */
      { kind: 'rail', a: U('c2', .3), b: U('c4', .5), side: -1, lift: 3 },
      /* 4 barra dorata lungo gli obelischi del ritorno */
      { kind: 'rail', a: U('r1', .4), b: U('r4', -.1), side: 1, lift: 3 }
    ],
    ramps: [{ u: U('d8', .35), hw: 5.5 }, { u: U('c7', .2), hw: 5 }],
    pads: [[U('via', .5), 0], [U('c1', .2), 0], [U('gal', -.3), 0], [U('spiF', .2), 0], [U('r3', .5), 0]],
    boxes: [U('via3', .2), U('d1', .5), U('d6', .5), U('s3', .3), U('c5', .5), U('gal', .5), U('n3', .5), U('r2')],
    start: { arch: true, stands: false },
    shots: [[U('via', .2), -6, 5, 0, 6, 66], [U('d8', .9), 6, 6, 10, -4, 72], [U('c3', .1), -4, 5, 4, 10, 74], [U('spi', 4), -6, 5, -24, 10, 78]],
    *build(C) {
      const { S, rnd, fbm, V3, Geo, THREE: T, gB, gC, gK, gS, gT, lathe, sweep } = C, TAU = Math.PI * 2, PI = Math.PI, sm = (a, b, x) => C.smooth((x - a) / (b - a)), bell = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r)), M = C.main, dim = C.dim;
      const hw = u => M.hwAt(S(u)), q = (x, y, z, ...k) => C.q(x + OX, y, z + OZ, ...k), E = typeof ENV !== 'undefined' ? ENV : null;
      const mesh = (pos, col, ix, uv, glow) => { const g = new T.BufferGeometry(), f = (a, n) => new T.Float32BufferAttribute(a, n); g.setAttribute('position', f(pos, 3)); if (ix) g.setIndex(ix); g.computeVertexNormals(); g.setAttribute('color', f(col || pos.map(() => 1), 3)); g.setAttribute('glow', f(glow || new Array(pos.length / 3).fill(0), 1)); if (uv) g.setAttribute('uv', f(uv, 2)); return g; };

      /* ================= TERRENO ================= */
      const poly = (l, x, z) => { let b = 1e9; for (let i = 0; i < l.length - 1; i++) { const [ax, az] = l[i], [bx, bz] = l[i + 1], dx = bx - ax, dz = bz - az, t = C.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < b) b = d; } return b; };
      const NILO = [[760, -2600], [700, -1200], [680, -600], [620, -250], [590, 10], [560, 90], [500, 150], [490, 230], [535, 300], [520, 380], [500, 480], [560, 640], [520, 900], [640, 1500], [560, 2600]], CAN = ['s5', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'].map(n => [P[at[n]][0] - OX, P[at[n]][2] - OZ]);
      const onda = (x, z) => { const k = (x * .86 + z * .5 + 46 * fbm(x + 300, z, .006)) / 128, f = k - Math.floor(k), i = Math.floor(k); return (f < .7 ? C.smooth(f / .7) : 1 - C.smooth((f - .7) / .3)) * (16 + 15 * fbm(i * 90 + x * .4, z, .007)); };
      const alt = (x, z) => {
        const r = Math.hypot(x, z), dn = poly(NILO, x, z), dune = sm(190, 330, r) * sm(190, 330, dn) * sm(40, 150, Math.abs(x) + Math.max(0, -z) * 2) * (1 - sm(-250, -330, z) * sm(-560, -430, x) * .8);
        let h = 10 + onda(x, z) * dune + 60 * bell(x, z, -450, -40, 190) + 24 * bell(x, z, -330, 230, 150);
        const dc = poly(CAN, x, z); h = Math.max(h, C.lerp(h, 62 + 12 * fbm(x, z, .012), sm(150, 84, dc) * sm(-215, -262, z)));
        h = C.lerp(4, h, sm(136, 152, Math.max(Math.abs(x), Math.abs(z)))); return C.lerp(-7, h, sm(44, 88, dn));
      };
      const RI = []; for (let s = 0; s < C.L; s += 9) { const u = M.W[Math.round(s / M.ds) % M.N]; if (u > U('porta', -.1) && u < U('n7', .2)) continue; const v = C.pos(s); RI.push(v.x, v.y - 3, v.z, M.hwAt(s) + 11); } for (const k of [M.kids[0], M.kids[1]]) for (let s = 0; s < k.len; s += 9) { const v = C.pos(s, 0, 0, k); RI.push(v.x, v.y - 3, v.z, 15); }
      const colma = (x, z) => { let h = alt(x - OX, z - OZ); for (let i = 0; i < RI.length; i += 4) { const a = RI[i] - x, b = RI[i + 2] - z, d2 = a * a + b * b; if (d2 > 2e4) continue; const y = RI[i + 1] - Math.max(0, Math.sqrt(d2) - RI[i + 3]) * .5; if (y > h) h = y; } return h; };
      const sab = [0xdb8038, 0xd0702e, 0xe89548], terr = (x, z, y, s) => { const lx = x - OX, lz = z - OZ, dn = poly(NILO, lx, lz); if (Math.max(Math.abs(lx), Math.abs(lz)) < 142) return 0x1a2352; /* dentro la piramide: pietra scura, non sabbia */ if (y < 3.4) return 0xd8a860; if (dn < 185 && y < 17) { const a = Math.floor((lx * .94 + lz * .34) / 52), b = Math.floor((lz * .94 - lx * .34) / 40), e = ((a * 7 + b * 13) % 5 + 5) % 5; return dn > 160 && e > 2 ? 0xdb8038 : [0x8fb848, 0x6fa23c, 0xc8c050, 0x7fb044, 0xa8c456][e]; } if (s > .62 && y > 24 && lz < -230 && lx > -500) return 0xc86a3e; return s > .42 ? 0xc4672e : sab[fbm(x, z, .01) > .5 ? 2 : 0]; };
      C.terrain({ x0: OX - 816, z0: OZ - 816, x1: OX + 816, z1: OZ + 816, cell: 12, chunk: 68, min: -4, pat: 'sand', bank: .62, margin: 9, depth: 2.6, h: colma, col: terr });
      C.terrain({ x0: OX - 2700, z0: OZ - 2700, x1: OX + 2700, z1: OZ + 2700, cell: 90, chunk: 60, min: -20, noShore: true, pat: 'sand', h: (x, z) => { const a = Math.abs(x - OX), b = Math.abs(z - OZ); return a < 780 && b < 780 ? -60 : C.lerp(-7, 8 + 46 * fbm(x, z, .0035) * sm(700, 1200, Math.hypot(a, b)), sm(60, 190, poly(NILO, x - OX, z - OZ))); }, col: () => 0xdb8038, name: 'deserto' });
      /* la curva stretta prima del traguardo (u 66.8-67.2) lasciava un buco triangolare nella sabbia: rattoppo sotto il filo della strada */
      { const ps = [], cs = [], ix = [], a = C.color(0xdb8038), F = { p: new V3(), t: new V3(), r: new V3(), u: new V3() }, nx = 13, nz = 13, st = 4; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = OX + 6 + i * st, z = OZ + 526 + j * st; let y = C.H(x, z) - .04; for (let u = 65.9; u < N + .15; u += .08) { const s = S(u % N); M.at(s, F); const dx = x - F.p.x, dz = z - F.p.z, l = C.clamp(dx * F.r.x + dz * F.r.z, -M.hwAt(s), M.hwAt(s)), d = Math.hypot(dx - F.r.x * l, dz - F.r.z * l); if (d < 7) y = Math.min(y, F.p.y + F.r.y * l - 1.7 + Math.max(0, d - 2) * .5); } ps.push(x, y, z); cs.push(a.r, a.g, a.b); if (i < nx && j < nz) { const k = j * (nx + 1) + i; ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } } C.one(mesh(ps, cs, ix), { mat: { pat: 'sand', po: 2 }, name: 'rattoppo' }); }
      /* scarpate: la sabbia sale fino al cordolo, niente vuoti sotto i bordi inclinati */
      const STR3 = M.kids.slice(0, 3), vicino = (v, m, solo) => { for (const k of solo ? [solo] : STR3) for (let i = 0; i < k.N; i += 2) { const q = k.P[i], dx = q.x - v.x, dz = q.z - v.z, w = k.hw + m; if (dx * dx + dz * dz < w * w && Math.abs(q.y - v.y) < 9) return true; } return false; };
      const scarpa = (ua, ub, c0, c1) => { const ps = [], cs = [], F = { p: new V3(), t: new V3(), r: new V3(), u: new V3() }, a = S(ua), b = S(ub), n = Math.ceil((b - a) / 6), A = C.color(c0).clone(), B = C.color(c1).clone(), PR = [[.95, -.5], [3.4, -1.9], [10, -5.5], [26, -17]];
        for (const sd of [-1, 1]) { let R = null; for (let i = 0; i <= n; i++) { const s = a + (b - a) * i / n; M.at(s, F); const e = M.hwAt(s), k = M.K[Math.round(s / M.ds) % M.N] * sd, lim = k > .002 ? .85 / k - e : 99, rx = F.r.x / Math.hypot(F.r.x, F.r.z), rz = F.r.z / Math.hypot(F.r.x, F.r.z), Q = PR.map(([x, y], j) => { const X = Math.min(x, lim) - .95, bx = (e + .95) * sd; return new V3(F.p.x + F.r.x * bx + rx * sd * X, F.p.y + F.r.y * bx + y, F.p.z + F.r.z * bx + rz * sd * X); });
          if (R) for (let j = 0; j < 3; j++) { const q4 = [R[j], Q[j], Q[j + 1], R[j + 1]]; if (j && q4.some(v => vicino(v, 1.5) && !C.clear(v, .5, 9))) continue; const c = j ? B : A; for (const v of sd > 0 ? [q4[0], q4[2], q4[1], q4[0], q4[3], q4[2]] : [q4[0], q4[1], q4[2], q4[0], q4[2], q4[3]]) { ps.push(v.x, v.y, v.z); cs.push(c.r, c.g, c.b); } } R = Q; } }
        C.one(mesh(ps, cs), { mat: { pat: 'sand', po: 1 }, name: 'scarpate' }); };
      for (const [a, b] of [[0, U('d5')], [U('d5'), U('c1')], [U('c1'), U('porta', -.3)], [U('n7', .25), N - .01]]) scarpa(a, b, 0xe08a40, 0xcf7030);
      yield;

      /* ================= PIRAMIDE ================= */
      const B0 = 166, Y0 = 6, H0 = 220, half = y => B0 * (1 - (y - Y0) / H0), piram = (b, y0, h, n, fori, punta) => {
        const ps = [], cs = [], gl = [], c = new T.Color(), quad = (a, b, d, e, k, g = 0) => { for (const v of [a, b, d, a, d, e]) { ps.push(...v); cs.push(k.r, k.g, k.b); gl.push(g); } }, hf = y => b * (1 - (y - y0) / h);
        for (let i = 0; i < n; i++) {
          const ya = y0 + h * i / n, yb = y0 + h * (i + 1) / n, oro = i >= n - punta, w = oro ? hf(ya) : hf(ya) + .5, w2 = oro ? hf(yb) : w - .8, w3 = oro && i + 1 < n ? hf(yb) : hf(yb) + (i + 1 < n - punta ? .5 : 0);
          for (let f = 0; f < 4; f++) { const R = (x, y, z) => f === 0 ? [x, y, z] : f === 1 ? [z, y, -x] : f === 2 ? [-x, y, -z] : [-z, y, x]; /* 0 sud, 1 est, 2 nord, 3 ovest */
            const F = (fori || []).find(q => q.f === f && ya < q.y1 && yb > q.y0), sg = F ? [[-w, F.a], [F.b, w]] : [[-w, w]];
            for (const [a, e] of sg) { const m = oro ? 1 : Math.max(1, Math.round((e - a) / 38)); for (let j = 0; j < m; j++) { const x0 = C.lerp(a, e, j / m), x1 = C.lerp(a, e, (j + 1) / m), t = (v, W) => C.clamp(v, -W, W); c.set(oro ? 0xffc62e : i % 8 === 7 ? 0xf6d09a : 0xe9b071).multiplyScalar(oro ? 1 : .93 + .13 * ((i * 7 + j * 13 + f * 5) % 5) / 4); quad(R(x0, ya, w), R(x1, ya, w), R(t(x1, w2), yb, w2), R(t(x0, w2), yb, w2), c, oro ? .6 : 0); } }
            if (!oro || i === n - punta) { c.set(0xffdca0); const Z = i + 1 < n ? w3 : 0; if (w2 - Z > .02) for (const [a, e] of F ? [[-w2, F.a], [F.b, w2]] : [[-w2, w2]]) quad(R(a, yb, w2), R(e, yb, w2), R(C.clamp(e, -Z, Z), yb, Z), R(C.clamp(a, -Z, Z), yb, Z), c); } } }
        return mesh(ps, cs, null, null, gl); };
      const PORTA = { f: 2, a: -20, b: 20, y0: -9, y1: 52 }, USCITA = { f: 1, a: -46 - 19, b: -46 + 19, y0: 72, y1: 106 };
      C.section('piramide', 0, N - .01, 1e5, () => {
        C.one(piram(B0, Y0, H0, 50, [PORTA, USCITA], 11), { pos: [OX, 0, OZ], name: 'piramide', far: 3000 });
        /* le tre piccole piramidi sull'orizzonte */
        /* due gradoni in più sotto la sabbia: la base non resta sospesa sui pendii */ const pc = piram(68.45, -16.44, 90.44, 11, null, 2); C.inst(pc, [q(-640, 12, 430, 1.25, .2), q(430, 8, -560, 1.5, .3), q(1020, 8, -60, 2.3, .2), q(900, 8, -420, 1.3), q(-330, 8, 560, .8)], { name: 'piramidi minori', far: 2600, cell: 4000, smart: false });
      });
      yield;

      /* ================= FORME ================= */
      const PIE = [0xf0c890, 0xe2b074, 0xfad8a4];
      /* testa col copricapo a righe: mento a y=0, cima a y=1 */
      const testa = (o = {}) => { const g = new Geo(), a = o.a || OR, b = o.b || BL, f = o.f || 0xe8a860, gl = o.gl || 0; const W = [.3, .4, .47, .55, .64, .72, .79, .84, .88, .9], D = [.3, .42, .46, .47, .46, .44, .42, .4, .38, .36]; for (let i = 0; i < 9; i++) { const t = gB(1, .153, 1), A = t.attributes.position; for (let v = 0; v < A.count; v++) { const e = A.getY(v) < 0 ? i + 1 : i; const q = i % 2 ? 2 : 2.05; A.setXYZ(v, A.getX(v) * q * W[e] * .72, A.getY(v), A.getZ(v) * q * D[e]); } t.computeVertexNormals(); g.add(t, i % 2 ? b : a, { t: [0, 1.02 - i * .145, -.14], glow: i % 2 ? 0 : gl }); }
        g.add(gS(.36, 12, 9), f, { s: [.92, 1.22, .9], t: [0, .46, .2], glow: gl * .6 }).add(gB(.66, .1, .2), a, { t: [0, .84, .36], glow: gl }).add(gB(.1, .17, .16), dim(f, 1.06), { t: [0, .42, .54] }).add(gB(.24, .05, .08), dim(f, .7), { t: [0, .22, .5] }); for (const s of [-1, 1]) g.add(gB(.17, .075, .06), 0xfff6e0, { t: [s * .15, .56, .5] }).add(gB(.07, .08, .07), 0x1a2244, { t: [s * .14, .56, .51] }).add(gB(.25, .035, .06), 0x1a2244, { t: [s * .18, .64, .5] }).add(gB(.2, .62, .16), a, { t: [s * .34, -.3, .24], glow: gl }).add(gB(.21, .08, .17), b, { t: [s * .34, -.12, .24] }).add(gB(.21, .08, .17), b, { t: [s * .34, -.36, .24] });
        return g.add(gC(.07, .05, .34, 6), b, { r: [.14, 0, 0], t: [0, -.04, .5] }).add(sweep([[0, .84, .44], [0, 1, .56], [0, 1.13, .5]], k => .05 + .03 * Math.sin(k * 3), 6), a, { glow: gl + .2 }); };
      const sfinge = (() => { const g = new Geo(), s = PIE; g.add(gB(4.6, 14.3, 12), s[1], { t: [0, -5.85, 0] }).add(gB(4.9, .35, 12.4), BL, { t: [0, 1.3, 0] }).add(gB(2.7, 2.4, 7.4), s[0], { t: [0, 2.7, -1] }).add(gC(1.35, 1.35, 7.4, 10), s[0], { r: [PI / 2, 0, 0], t: [0, 3.9, -1] }); for (const k of [-1, 1]) g.add(gS(1.5, 9, 7), s[2], { s: [.75, 1.15, 1.25], t: [k * 1.25, 2.9, -3.4] }).add(gB(1, .95, 5), s[2], { t: [k * 1.15, 1.95, 3.2] }).add(gB(1.1, .5, .5), OR, { t: [k * 1.15, 1.75, 5.6] }); g.add(gC(1.2, 1.6, 2.6, 8), s[0], { r: [-.25, 0, 0], t: [0, 4.6, 2.3] }); g.merge(testa({ f: 0xf0c080 }), { s: 2.9, t: [0, 5.5, 2.7] }); return stacca(g.ao(0, 3, .4).build(), .006); })();
      const obelisco = (h = 24, w = 2.6) => new Geo().add(gB(w * 2, 11.4, w * 2), PIE[1], { t: [0, -4.3, 0] }).add(gB(w * 1.6, .8, w * 1.6), BL, { t: [0, 1.7, 0] }).add(gC(w * .5, w * .72, h, 4), PIE[2], { r: [0, PI / 4, 0], t: [0, 2 + h / 2, 0] }).add(gC(w * .58, w * .6, h * .05, 4), TQ, { r: [0, PI / 4, 0], t: [0, 2 + h * .72, 0] }).add(gC(w * .66, w * .68, h * .05, 4), BL, { r: [0, PI / 4, 0], t: [0, 2 + h * .3, 0] }).add(gC(0, w * .52, w * 1.1, 4), OR, { r: [0, PI / 4, 0], t: [0, 2 + h + w * .55, 0], glow: .55 }).ao(0, h * .3, .35).build();
      const colonna = (h, r, o = {}) => { const g = new Geo(), c = o.c || PIE[0]; g.add(gC(r * 1.5, r * 1.6, r * .7, 12), PIE[1], { t: [0, r * .35, 0] }).add(lathe([[r * .8, r * .7], [r * 1.05, r * 1.4], [r, h * .3], [r * .86, h * .78]], 12), c); for (const [y, k, e] of [[.16, BL, 0], [.2, OR, .25], [.24, TQ, 0], [.7, BL, 0], [.74, OR, .25], [.78, TQ, 0]]) g.add(gC(r * 1.07, r * 1.09, h * .034, 12), k, { t: [0, h * y, 0], glow: e }); g.add(lathe([[r * .86, h * .79], [r * 1.05, h * .84], [r * 1.9, h * .955], [r * 1.95, h * .965], [0, h * .966]], 12), TQ); for (let i = 0; i < 8; i++) g.add(C.leaf(Math.min(h * .15, r * 1.9), r * .42, { up: 1.35, droop: -.5, n: 3 }), i % 2 ? OR : 0xf06a3a, { r: [0, i * TAU / 8, 0], t: [Math.sin(i * TAU / 8) * r * .9, h * .8, Math.cos(i * TAU / 8) * r * .9] }); return g.add(gB(r * 2.4, h * .036, r * 2.4), PIE[1], { t: [0, h * .983, 0] }).ao(0, h * .2, .35).build(); };
      /* faraone seduto, alto 10: si scala */
      const colosso = o => { const g = new Geo(), a = PIE[0], b = PIE[2], d = PIE[1], B = (w, h, e, c, x, y, z, k = {}) => g.add(gB(w, h, e), c, { t: [x, y, z], ...k }); B(5.6, 1, 7, d, 0, .5, .4); B(5.8, .25, 7.2, BL, 0, 1.05, .4); B(4.6, 3.1, 3.6, a, 0, 2.6, -1); B(4.8, 6.6, 1, d, 0, 4.4, -2.7); B(4.7, .3, 3.7, OR, 0, 4.1, -1);
        for (const s of [-1, 1]) { B(1.35, 3.3, 1.4, b, s * .95, 2.75, 1.9); B(1.3, .6, 2.3, b, s * .95, 1.4, 2.5); B(1.5, 1.2, 4, b, s * .95, 4.6, .8); B(.75, .8, 2.9, b, s * 1.55, 5.3, .7); B(.85, 2.2, 1, b, s * 1.75, 6.5, -.6, { r: [-.12, 0, s * .1] }); g.add(gS(.72, 8, 6), b, { t: [s * 1.55, 7.35, -.7] }); B(.8, .25, .9, OR, s * 1.55, 5.35, 1.6, { glow: .2 }); }
        B(1.5, 1, .25, BL, 0, 4.1, 2.85); B(.5, 1.6, .28, OR, 0, 3.6, 2.9); g.add(gC(1.5, 1.05, 2.8, 8), b, { s: [1, 1, .68], t: [0, 6.3, -.7] }).add(gC(1.3, 1.55, .5, 12), OR, { s: [1, 1, .74], t: [0, 7.45, -.65], glow: .2 }).add(gC(1.1, 1.3, .26, 12), TQ, { s: [1, 1, .76], t: [0, 7.75, -.63] }); g.merge(testa({ f: 0xf4c98e }), { s: 1.85, t: [0, 8.15, -.5] });
        if (o) g.add(gB(6.6, 5, 8), d, { t: [0, -2.45, .4] }).add(lathe([[.72, 9.85], [.9, 10.7], [.55, 11.5], [.2, 12.2], [0, 12.3]], 10), 0xfff2d8, { t: [0, 0, -.7] }).add(gC(.95, .76, .7, 10), 0xd8482e, { t: [0, 10.1, -.7] }); return stacca(g.ao(0, 5, .4).build(), .004); };
      /* pilone: due torri rastremate, cornice, disco alato. l = mezza luce, h altezza torri, d profondità */
      const pilone = (l, h, d, o = {}) => { const g = new Geo(), w = o.w || l * .9, a = PIE[0]; for (const s of [-1, 1]) { const t = gB(w, h, d, 1, 1, 1), A = t.attributes.position; for (let i = 0; i < A.count; i++) if (A.getY(i) > 0) A.setXYZ(i, A.getX(i) * .84 - (A.getX(i) * s > 0 ? 0 : 0) - s * w * .08, A.getY(i), A.getZ(i) * .8); t.computeVertexNormals(); g.add(t, a, { t: [s * (l + w / 2), h / 2, 0] }); g.add(gB(w * .92, h * .045, d * .9), BL, { t: [s * (l + w * .42), h * 1.015, 0] }).add(gB(w, h * .05, d * .98), OR, { t: [s * (l + w * .42), h * 1.06, 0], glow: .15 }); for (const [y, c] of [[.16, BL], [.2, TQ], [.86, TQ], [.9, BL]]) g.add(gB(w * (1 - y * .16) + .6, h * .028, d * (1 - y * .2) + .7), c, { t: [s * (l + w * (.5 - y * .08)), h * y, 0] }); }
        const Y = h * (o.y || .74), H = h * .2; g.add(gB(l * 2 + 2, H, d * .76), PIE[2], { t: [0, Y + H / 2, 0] }).add(gB(l * 2 + 3, H * .2, d * .815), OR, { t: [0, Y + H * 1.06, 0], glow: .2 }).add(gB(l * 2 + 1, H * .12, d * .79), BL, { t: [0, Y + H * .1, 0] }); const z = d * .4, y = Y + H * .56, r = H * .42; g.add(gC(r, r, .9, 18), 0xff7a2a, { r: [PI / 2, 0, 0], t: [0, y, z], glow: 1 }).add(gT(r * 1.1, r * .12, 5, 18), OR, { t: [0, y, z], glow: .5 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.add(gB(l * (.82 - i * .2), H * .17, .6), [TQ, OR, BL][i], { t: [s * (r + l * (.41 - i * .1)), y + H * (.16 - i * .17), z], r: [0, 0, s * .03], glow: i === 1 ? .3 : 0 }); return stacca(g.ao(0, h * .3, .4).build(), .025); };
      const palma = [1, 2, 3].map(i => C.lib('palm', { h: 9 + i * 1.6, lean: 1.6 + i * .7, n: 8, seed: i * 2, c: 0x4f9e3e, c2: 0x8fc84a, trunk: 0xb07a48 }));
      yield;

      /* ================= 1 VIALE DELLE SFINGI ================= */
      C.section('viale', U('r5'), U('t1', .2), 330, () => {
        C.inst(sfinge, C.along(U('via', .18), U('via3', .75), 27, { x: 10.5, h: -.6, up: 1, face: 'road', sc: 1.15 }), { mat: 'plaster', name: 'sfingi', cell: 960 });
        C.inst(obelisco(30, 3.2), [[U('via', -.25), 1], [U('via', -.25), -1], [U('via3', .95), 1], [U('via3', .95), -1]].map(([u, s]) => ({ m: C.frame(S(u), s * (hw(u) + 8), -1, { up: 1 }) })), { mat: 'plaster', name: 'obelischi', cell: 960 });
      });
      /* ================= 2-3 DUNE ================= */
      C.section('dune', U('t2'), U('s5'), 420, () => {
        /* volto colossale mezzo sepolto sulla cresta: è il traguardo della salita */
        const H = new Geo().merge(testa({ a: 0xffd894, b: 0x5a78b4, f: 0xf4c486 }), { s: 50 }), hx = -418 + OX, hz = -168 + OZ; C.one(stacca(H.build(), .03), { pos: [hx, C.H(hx, hz) + 14, hz], rot: [-.1, .62, .08], mat: 'plaster', name: 'volto sepolto' });
        /* rovine di un tempio che spuntano dalla sabbia, all'esterno di due curve */
        const ro = new Geo(), co = (h, x, z, a) => ro.add(gC(1.9, 2.4, h + 16, 10), PIE[0], { r: [a, 0, a * .6], t: [x, h / 2 - 11, z] }).add(gC(2.35, 2.35, 1.1, 10), BL, { r: [a, 0, a * .6], t: [x, h * .34 - 3, z] }); co(21, -9, 0, 0); co(21, 0, 0, 0); co(12, 9, 1, .06); co(7, 17, -2, -.1); ro.add(gB(14, 2.6, 4.6), PIE[2], { t: [-4.5, 19.2, 0] }).add(gB(14.4, .8, 5), OR, { t: [-4.5, 21, 0], glow: .15 }).add(gB(7, 2.4, 4), PIE[1], { r: [.2, .5, .3], t: [13, 0, 8] });
        C.inst(stacca(ro.build(), .01), [[U('d1', .7), -1, .5], [U('d3', .35), -1, 1.2], [U('d5', .3), 1, -.8], [U('s2', .2), -1, .6]].map(([u, k, r]) => { const v = C.pos(S(u), k * (hw(u) + 30), 0); return C.q(v.x, Math.max(v.y - 7, C.H(v.x, v.z)), v.z, 1.2, r); }), { mat: 'plaster', name: 'rovine', cell: 960 });
      });
      yield;

      /* ================= 4 CANYON ================= */
      /* parete a strati che segue la strada; si apre dove passa una scorciatoia e si allarga attorno ai colossi */
      const COL = [[U('c2', .75), -1], [U('c3', .35), 1], [U('c4', .55), -1], [U('c6', .25), -1]].map(([u, s]) => ({ u, s, m: S(u) }));
      const STR = [[3.2, -9], [3.6, 5], [6.2, 8], [5.6, 15], [9, 18], [8.4, 29], [12.5, 32], [12, 43], [16, 46], [15.5, 55], [25, 60], [58, 61]], SC = [0xa94e36, 0xe08850, 0xc8643c, 0xf2b070, 0xb85a3a, 0xe8935a, 0xd0703f, 0xf6bc7c, 0xc0603c, 0xf0a564, 0xf2ae66];
      const parete = (pa, a, b, sd, o = {}) => { const ps = [], cs = [], c = new T.Color(), st = 5, n = Math.ceil((b - a) / st), F = { p: new V3(), t: new V3(), r: new V3(), u: new V3() }, riga = (i, giu = 1) => { const s = a + (b - a) * i / n; pa.at(s, F); const r = new V3(F.r.x, 0, F.r.z).normalize(); let k = 0; for (let d = -30; d <= 30; d += 10) k += pa.K[C.clamp(Math.round((s + d) / pa.ds), 0, pa.N - 1)] / 7; const lim = k * sd > .002 ? .8 / (k * sd) - pa.hwAt(s) : 99, e = pa === M ? COL.reduce((m, q) => q.s === sd ? Math.max(m, sm(26, 13, Math.abs(s - q.m))) : m, 0) : 0, fin = sm(0, 34, s - a) * sm(0, 34, b - s) * giu, alza = (o.h || 1) * (.3 + .7 * fin) * (.82 + .36 * fbm(s, sd * 50 + 90, .02));
          return STR.map(([x, y], j) => { const X = Math.min(lim, x + 27 * e * (j < 10 ? 1 : .3) + (j > 0 ? 3.4 * (fbm(s * 1 + 7, j * 31 + sd * 9, .07) - .45) : 0) + (1 - fin) * j * 1.2 + (1 - giu) * 12) + j * .05; return new V3(F.p.x + r.x * sd * (pa.hwAt(s) + X), F.p.y + (y < 0 ? y : y * alza), F.p.z + r.z * sd * (pa.hwAt(s) + X)); }); };
        /* solo colonne intere che partono da terra: niente lastre isolate né sporgenze a mezz'aria; ai varchi la parete si abbassa e gira via dalla strada */
        const mid = new V3(), J = STR.length - 1, conta = (R, Q) => { let j = 0; for (; j < J; j++) { mid.set(0, 0, 0); let ok = true; for (const v of [R[j], Q[j], Q[j + 1], R[j + 1]]) { mid.addScaledVector(v, .25); if (!C.clear(v, 2, 17)) ok = false; } if (!ok || !C.clear(mid, 2.5, 17)) break; } return j < 4 ? 0 : j; };
        const righe = k => Array.from({ length: n + 1 }, (_, i) => riga(i, k ? k[i] : 1)), colonne = G => Array.from({ length: n }, (_, i) => conta(G[i], G[i + 1])), pulisci = H => { for (let i = 0; i < n;) { let e = i; while (e < n && H[e]) e++; if (e > i && e - i < 16) H.fill(0, i, e); i = Math.max(e, i + 1); } return H; };
        const H0 = pulisci(colonne(righe())), K = Array.from({ length: n + 1 }, (_, i) => { let d = 9; for (let e = 0; e < n; e++) if (!H0[e]) d = Math.min(d, e < i ? i - e - 1 : e - i); return sm(0, 6, d); }), G = righe(K), H1 = colonne(G);
        for (let i = 0; i < n; i++) if (H0[i]) for (let j = 0; j < Math.min(H1[i], i ? H1[i - 1] || 99 : 99, i < n - 1 ? H1[i + 1] || 99 : 99); j++) { const q4 = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]]; c.set(SC[j]).multiplyScalar(.94 + .12 * ((i * 5 + j * 3) % 4) / 3); for (const v of sd > 0 ? [q4[0], q4[2], q4[1], q4[0], q4[3], q4[2]] : [q4[0], q4[1], q4[2], q4[0], q4[2], q4[3]]) { ps.push(v.x, v.y, v.z); cs.push(c.r, c.g, c.b); } }
        return mesh(ps, cs); };
      C.section('canyon', U('s5'), U('c9'), 360, () => {
        const pt = (u0, u1, k) => { for (const sd of [-1, 1]) C.one(parete(M, S(u0), S(u1), sd), { mat: { pat: 'rock', po: 1 }, name: 'pareti del canyon' }); }; pt(U('s5', .2), U('c3', .5)); pt(U('c3', .5), U('c8', .5));
        const sc = 3.9; C.inst(colosso(1), COL.map(q => ({ m: C.frame(q.m, q.s * (M.hwAt(q.m) + 4.5 + 4.7 * sc), -2.5, { up: 1, ry: -q.s * (PI / 2 - .35), sc }) })), { mat: 'plaster', name: 'colossi', cell: 960 });
        const ar = E && E.canyonArch ? E.canyonArch({ w: 17, h: 21, c: 0xc8643c, c2: 0xf2b070, lod: 1 }) : { geo: C.lib('arch', { w: 17, h: 24, t: 5, d: 9, c: 0xc8643c, c2: 0xf2b070 }) }; C.inst(ar.geo, [U('c1', .45)].map(u => ({ m: C.frame(S(u), 0, -1.5, { up: 1, sc: [1.22, 1.15, 1] }) })), { mat: ar.mat, name: 'archi di roccia', cell: 960 });
      });
      yield;

      /* ================= 5 PIRAMIDE: portale e interni ================= */
      const GL = C.canvasTex(1024, 128, (g, w, h) => { /* segni inventati: occhio, uccello, sole, acqua, canna, scarabeo, scala, falce */
        g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; const L = (...a) => { g.beginPath(); for (let i = 0; i < a.length; i += 2) i ? g.lineTo(a[i], a[i + 1]) : g.moveTo(a[i], a[i + 1]); g.stroke(); }, O = (x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, 7); f ? g.fill() : g.stroke(); };
        g.beginPath(); g.ellipse(64, 54, 42, 22, 0, 0, 7); g.stroke(); O(64, 54, 11, 1); L(64, 78, 56, 106); L(84, 74, 100, 98, 112, 90);
        L(160, 100, 176, 60, 216, 48, 232, 30, 244, 36); L(176, 60, 200, 88, 226, 62); L(196, 90, 196, 112);
        O(320, 58, 30); O(320, 58, 10, 1); L(290, 106, 350, 106); for (const y of [40, 66, 92]) L(404, y, 418, y - 12, 432, y, 446, y - 12, 460, y, 474, y - 12);
        L(576, 112, 576, 30); g.beginPath(); g.ellipse(576, 40, 14, 26, 0, 0, 7); g.fill(); L(552, 112, 552, 64); L(600, 112, 600, 64);
        g.beginPath(); g.ellipse(704, 70, 24, 32, 0, 0, 7); g.fill(); O(704, 28, 12, 1); for (const s of [-1, 1]) { L(704 + s * 24, 60, 704 + s * 44, 44); L(704 + s * 26, 76, 704 + s * 48, 78); L(704 + s * 20, 94, 704 + s * 40, 110); }
        L(788, 108, 788, 84, 812, 84, 812, 60, 836, 60, 836, 36, 872, 36, 872, 108, 788, 108); g.beginPath(); g.arc(960, 70, 36, .3, 4.4); g.stroke(); O(972, 54, 9, 1);
      });
      /* pietra scura con registri di segni accesi; una luce lenta li percorre */
      const glifi = (alto, k = 1) => C.smat('float r=vW.y/' + alto.toFixed(1) + ';float f=fract(r),i=floor(r);float n=ns(vec2(vU.x*.4,vW.y*.4));vec3 c=mix(a,b,.35+.4*n);vec2 bk=fract(vec2(vU.x/4.+mod(floor(vW.y/2.),2.)*.5,vW.y/2.));c*=1.-.3*step(min(bk.x*4.,bk.y*2.),.12);float g=texture2D(t,vec2((vU.x+i*23.)/' + (alto * .62 * 8).toFixed(1) + ',(f-.2)/.62)).r*step(.2,f)*step(f,.82);float w=.55+.45*sin(vU.x*.05+i*1.7-uT*.7);vec3 gc=mix(vec3(1.,.66,.16),vec3(.16,.95,.86),step(.5,fract(i*.5)));c=mix(c,gc*(.75+.75*w)*' + k.toFixed(2) + ',g);c=mix(c,vec3(.95,.62,.16),step(f,.07)+step(.93,f));gl_FragColor=vec4(haze(c,vW),1.);', { a: { value: C.color(0x18265e) }, b: { value: C.color(0x2f478f) }, t: { value: GL } });
      const stelle = C.smat('vec2 q=vW.xz*.16;vec2 i=floor(q),f=fract(q)-.5;float h=h2(i);f+=vec2(h-.5,h2(i+7.)-.5)*.5;float d=length(f);float s=step(.45,h)*smoothstep(.17*h,.02,d);vec3 c=mix(vec3(.03,.05,.2),vec3(.06,.12,.4),ns(vW.xz*.03));c+=vec3(1.,.78,.3)*s*(.8+.4*sin(uT+h*40.));gl_FragColor=vec4(c,1.);', {});
      const RS = 66, YF = 12.2, YC = 101, LX = 17.5, kr = M.kids[2]; kr.wallIn = 2; kr.wallOut = 3.6;
      const vic = (v, pa) => { let b = 1e9, i0 = 0; for (let i = 0; i < pa.N; i++) { const q = pa.P[i], d = (q.x - v.x) ** 2 + (q.z - v.z) ** 2 + (pa === M ? ((q.y - v.y) * 3) ** 2 : 0); if (d < b) { b = d; i0 = i; } } return { s: i0 * pa.ds, d: Math.sqrt(b), y: pa.P[i0].y }; };
      /* parete alta lungo la strada: lascia il varco dove passa il cunicolo */
      const lato = (L, off, sa, sb, h) => { let R = null; for (let s = sa; ; s = Math.min(sb, s + 2)) { const a = C.pos(s, off(s), -1.2), b = [a.x, a.y + 1.2 + h, a.z], v = vicino(a, s < S(U('spi')) ? 1.6 : 6, kr), y0 = v ? Math.min(a.y + 14.8, s < S(U('spi')) ? vic(a, kr).y + 13.3 : 1e9) : a.y, Q = [a.x, y0, a.z, ...b, s]; if (R) { const k = L.ps.length / 3, lo = Math.max(R[1], Q[1]), g = R[1] > a.y + 6 !== Q[1] > a.y + 6; L.ps.push(R[0], g ? lo : R[1], R[2], R[3], R[4], R[5], Q[0], g ? lo : Q[1], Q[2], Q[3], Q[4], Q[5]); L.uv.push(R[6], 0, R[6], 1, Q[6], 0, Q[6], 1); L.ix.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } R = Q; if (s >= sb) break; } }, NL = () => ({ ps: [], uv: [], ix: [] });
      const piano = (L, oa, ob, sa, sb, h) => { let n = 0; for (let s = sa; ; s = Math.min(sb, s + 6)) { const a = C.pos(s, oa(s), 0), b = C.pos(s, ob(s), 0), k = L.ps.length / 3, y = C.pos(s).y + h; L.ps.push(a.x, y, a.z, b.x, y, b.z); L.uv.push(0, s, 1, s); if (n++) L.ix.push(k - 2, k, k - 1, k - 1, k, k + 1); if (s >= sb) break; } };
      const incrocio = (sa, sb, off) => { for (let s = sa; s < sb; s += .5) { const v = C.pos(s, off(s)), r = Math.hypot(v.x - OX, v.z - OZ); if (sa < S(U('spi', 3)) ? r <= RS : r >= RS) return { s, a: Math.atan2(v.z - OZ, v.x - OX) }; } throw Error('la galleria non tocca la sala'); };
      const dx = s => M.hwAt(s) + 4.5, sx = s => { const v = C.pos(s); return -(LX - (v.x - OX)); }, dx2 = s => M.hwAt(s) + 3.6, sx2 = s => -dx2(s), s0 = S(U('porta', -.1)), I0 = incrocio(S(U('gal')), S(U('spi', 1)), dx), I1 = { a: -Math.acos(LX / RS) }, I2 = incrocio(S(U('spiF', -.6)), S(U('bal')), dx2), I3 = incrocio(S(U('spiF')), S(U('bal')), sx2), sU = S(U('bal', -.14));
      C.section('portale', U('c7'), U('gal'), 420, () => {
        C.one(pilone(19, 58, 34, { w: 20, y: .58 }), { pos: [OX, 14, -156 + OZ], ry: PI, mat: 'plaster', name: 'portale della piramide' });
        C.inst(obelisco(38, 3.6), [-1, 1].map(s => q(-1 + s * 31, 12, -192)), { mat: 'plaster', name: 'obelischi del portale', cell: 960 });
        C.glow([-1, 1].map(s => ({ p: [s * 16 + OX, 27, -176 + OZ], r: 9, c: 0xff9a40 })), .5);
      });
      C.section('galleria', U('porta'), U('spi', 12), 180, () => {
        const L = NL(), K = NL(), T2 = NL(); lato(L, dx, s0, I0.s + 1.5, 27.4); lato(L, sx, s0, I0.s - 4, 27.4); C.one(mesh(L.ps, null, L.ix, L.uv), { mat: glifi(9), name: 'geroglifici' });
        piano(T2, sx, dx, s0, I0.s + 7, 27.2); C.one(mesh(T2.ps, null, T2.ix, T2.uv), { mat: stelle, name: 'volta della galleria' }); piano(K, sx, s => 2 - M.hwAt(s), s0, I0.s + 1, -1.3); piano(K, s => M.hwAt(s) - 3, s => dx(s) + 3, s0, I0.s + 1, -7.4); C.one(mesh(K.ps, K.ps.map((_, i) => [.02, .05, .2][i % 3]), K.ix, K.uv), { mat: C.mat({ m: { side: T.DoubleSide } }), name: 'pavimento della galleria' });
        /* imbocco del cunicolo: soffitto e parete fino a dove comincia la sala del segreto */
        /* soffitto solo oltre il filo della parete della galleria; a destra la parete parte dal primo metro */
        const Kp = [], Kc = [], ci = C.color(0xa86c3c), kk = (a, b, c, d) => { for (const v of [a, b, c, b, d, c]) { Kp.push(v.x, v.y, v.z); Kc.push(ci.r, ci.g, ci.b); } }, g = (x, h, e) => C.pos(e, x, h, kr), fuori = e => { let x = -9.2; for (; x < 14; x += .25) { const v = g(x, 0, e), n = vic(v, M); if (n.d > M.hwAt(n.s) + 4.4) break; } return x; };
        let A = null, sp = 0; for (let e = 0; e <= 78; e += 3) { const x0 = fuori(e), x1 = Math.max(8.1 + 1.3 * sm(20, 45, e), x0 - .8), B = { e, x0, x1 }, c = g(0, 0, e), n = vic(c, M); if (A) { kk(g(A.x1, -4, A.e), g(A.x1, 14, A.e), g(x1, -4, e), g(x1, 14, e)); if (x1 > x0 || A.x1 > A.x0) kk(g(A.x0, 13.3, A.e), g(A.x1, 13.3, A.e), g(x0, 13.3, e), g(x1, 13.3, e)); if (x0 < -9.1 && e > 24) { if (!sp) { sp = A.e; kk(g(-9.2, -2, sp), g(-9.2, 14, sp), g(-11.2, -2, sp + 4), g(-11.2, 14, sp + 4)); } kk(g(-9.2, -2, A.e), g(-9.2, 14, A.e), g(-9.2, -2, e), g(-9.2, 14, e)); } } A = B; if (n.d > M.hwAt(n.s) + kr.hw + 12) { for (; e < 75; e += 3) kk(g(-9.2, -2, e), g(-9.2, 14, e), g(-9.2, -2, e + 3), g(-9.2, 14, e + 3)); break; } /* da qui c'è la sala del cunicolo, appena più stretta */ }
        C.one(mesh(Kp, Kc), { mat: C.mat({ pat: 'stone', m: { side: T.DoubleSide } }), name: 'imbocco' });
        /* spigolo fra galleria e cunicolo: un pilastro chiude la giunta */
        C.one(new Geo().add(gB(1.8, 19, 3.6), PIE[1], { t: [0, 6.5, 0] }).add(gB(2.1, .9, 3.9), OR, { t: [0, 11, 0], glow: .3 }).build(), { m: C.frame(sp + 4.5, -10.1, -1, { path: kr, up: 1 }), mat: 'plaster', name: 'spigolo' });
        C.inst(colonna(25, 1.5), C.along(U('porta', .2), U('gal', .1), 19, { side: -1, x: 2.6, h: -.4, up: 1, rad: 1 }), { mat: 'plaster', name: 'colonne della galleria', cell: 960 });
      });
      /* ---- la sala ---- */
      C.section('sala del sarcofago', U('gal'), U('bal', -.1), 150, () => {
        const L = NL(), toppa = (a, b, y0, y1) => { while (b < a) b += TAU; const nA = Math.max(1, Math.ceil((b - a) / .11)), nY = Math.max(1, Math.round((y1 - y0) / 17)), k = L.ps.length / 3; for (let j = 0; j <= nY; j++) for (let i = 0; i <= nA; i++) { const q = C.lerp(a, b, i / nA); L.ps.push(OX + Math.cos(q) * RS, C.lerp(y0, y1, j / nY), OZ + Math.sin(q) * RS); L.uv.push((q + TAU) * RS, j); if (i < nA && j < nY) { const e = k + j * (nA + 1) + i, f = e + nA + 1; L.ix.push(e, e + 1, f, e + 1, f + 1, f); } } };
        const yE = C.pos(I3.s).y; toppa(I0.a, I1.a, 44.8, YC); toppa(I1.a, I3.a, YF, YC); toppa(I3.a, I2.a, YF, yE - 5); toppa(I3.a, I2.a, yE + 20, YC); toppa(I2.a, I0.a, YF, YC);
        C.one(mesh(L.ps, null, L.ix, L.uv), { mat: glifi(14.8, .85), name: 'parete della sala' });
        const pav = new Geo().add(gC(RS, RS, .4, 48), 0x22367e, { t: [0, YF - .2, 0] }).add(gT(30, .5, 4, 48), OR, { r: [PI / 2, 0, 0], s: [1, 1, 1], t: [0, YF, 0], glow: .5 }); C.one(pav, { pos: [OX, 0, OZ], name: 'pavimento' });
        /* soffitto di stelle */
        C.one(lathe([[RS, YC - .2], [RS * .72, YC + 9], [RS * .3, YC + 15], [0, YC + 16]], 40), { pos: [OX, 0, OZ], mat: stelle, name: 'soffitto di stelle' });
        /* il sarcofago in piedi: dai piedi al volto salendo la spirale */
        const g = new Geo(), pr = [[0, 0], [7.4, 0], [8, 2], [7, 8], [8.6, 22], [12, 38], [13.4, 47], [12.4, 53], [7, 57], [6, 58]], col = [OR, BL, OR, TQ, OR, BL, OR, TQ, OR]; g.add(gC(16, 18, 4, 8), 0x2f478f, { t: [0, 2, 0] }).add(gC(16.4, 16.6, .9, 8), OR, { t: [0, 4, 0], glow: .5 }); g.add(lathe(pr, 20), 0xffb92a, { s: [1, 1, .8], t: [0, 4, 0], glow: .12 }); const rr = y => { for (let i = 1; i < pr.length; i++) if (pr[i][1] >= y) { const [a, b] = pr[i - 1], [c, d] = pr[i]; return C.lerp(a, c, (y - b) / Math.max(.01, d - b)); } return 6; };
        for (const [y, h, c, gl] of [[6, 1.6, BL, 0], [10, 1.2, TQ, .2], [16, 1.6, BL, 0], [22, 1.2, TQ, .2], [28, 1.6, BL, 0], [33, 1, 0xf0562e, .1]]) g.add(gC(rr(y + h / 2) + .35, rr(y - h / 2) + .35, h, 20, true), c, { s: [1, 1, .8], t: [0, 4 + y, 0], glow: gl });
        for (let i = 0; i < 4; i++) g.add(gC(13.2 - i * 1.9, 13.9 - i * 1.5, 1.7, 20, true), [BL, OR, TQ, 0xf0562e][i], { s: [1, 1, .82], t: [0, 4 + 48.6 + i * 1.75, 0], glow: i % 2 ? .25 : 0 });
        for (const s of [-1, 1]) g.add(sweep([[s * 12.6, 46, 2], [s * 10, 41, 9.4], [-s * 3.4, 44, 11.6]], k => 2 - .5 * k, 8), 0xffd050, { t: [0, 4, 0], glow: .25 }).add(sweep([[-s * 3.4, 42, 12.2], [-s * 5.5, 51, 11.6], [-s * 3.8, 54.5, 11.8]], .55, 6), s > 0 ? TQ : BL, { t: [0, 4, 0], glow: .2 }); g.merge(testa({ f: 0xffcf5a, gl: .14 }), { s: 19, t: [0, 65.5, 0] });
        C.one(stacca(g.build(), .03), { pos: [OX, YF, OZ], ry: PI, name: 'sarcofago' });
        C.inst(colonna(YC - YF + 2, 1.9, { c: 0x3a54a8 }), Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * TAU; return q(Math.cos(a) * 29.5, YF - .5, Math.sin(a) * 29.5); }).filter((_, i) => i !== 5 && i !== 6), { name: 'colonne della sala', cell: 960 });
        /* mensole che reggono la spirale */
        const me = []; for (let i = 1; i < 16; i++) { const s = S(U('spi', i)); me.push({ m: C.frame(s, 0, -2.2) }); } C.inst(new Geo().add(gB(20, 1.1, 2.6), 0xe0a040, { t: [0, 0, 0] }).add(gB(7, 2.2, 2), 0x2f478f, { t: [10.5, -1, 0] }).build(), me, { name: 'mensole', cell: 960 });
        /* tesoro: monti d'oro ai piedi del sarcofago */
        const mo = new Geo(); mo.add(lathe([[5.4, 0], [4.2, .9], [2.6, 2.2], [1, 3.1], [0, 3.3]], 11), 0xf0a81e, { glow: .25 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 1 + (i % 9) * .5; mo.add(gC(.42, .42, .12, 7), i % 3 ? 0xffd85a : 0xffb020, { r: [.4 + (i % 3) * .4, a, 0], t: [Math.cos(a) * r, 3.3 - r * .58, Math.sin(a) * r], glow: .5 }); } for (const [x, z, c] of [[2.2, 1.6, 0xff4a5a], [-2, 2, TQ], [.4, -2.6, 0x4a8aff]]) mo.add(C.crystal(.5, 1.2), c, { t: [x, 1.6, z], glow: .7 }); C.inst(mo, Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + .2; return q(Math.cos(a) * 22.5, YF, Math.sin(a) * 22.5, .8 + .25 * (i % 3), i); }), { name: 'tesoro', cell: 960 });
        C.beam([{ p: new V3(OX, YC + 12, OZ), h: 90, r: 17, c: 0xffe0a0 }], .14); C.glow([{ p: [OX, YF + 78, OZ], r: 34, c: 0xffb040 }, { p: [OX, YF + 6, OZ], r: 40, c: 0xff9a30 }], .16);
      });
      /* ---- uscita sulla facciata ---- */
      C.section('uscita', U('spiF', -4), U('v2'), 260, () => {
        const L = NL(), K = NL(), T2 = NL(); lato(L, dx2, I2.s - 1.5, sU, 21.5); lato(L, sx2, I3.s - 1.5, sU, 21.5); /* fianco e soffitto dove il cunicolo rientra: prima si vedeva l'interno della facciata */
        const kd = 9.2, N2 = NL(); { let n = 0; let e0 = kr.len - 1; for (; e0 > kr.len * .7; e0 -= 1) { const q = vic(C.pos(e0, 0, 0, kr), M); if (q.d > M.hwAt(q.s) + kr.hw + 4.3) break; } for (let e = e0 - 3; e <= kr.len; e += 4) { const a = C.pos(e, kd, 0, kr), b = C.pos(e, -8, 0, kr), y = vic(a, M).y, k = L.ps.length / 3, k2 = N2.ps.length / 3; L.ps.push(a.x, a.y - 3, a.z, a.x, y + 21.5, a.z); L.uv.push(e, 0, e, 1); N2.ps.push(a.x, y + 21.45, a.z, b.x, y + 21.45, b.z); N2.uv.push(0, e, 1, e); if (n++) { L.ix.push(k - 2, k, k - 1, k - 1, k, k + 1); N2.ix.push(k2 - 2, k2, k2 - 1, k2 - 1, k2, k2 + 1); } } }
        C.one(mesh(N2.ps, null, N2.ix, N2.uv), { mat: stelle, name: 'volta del rientro' }); C.one(mesh(L.ps, null, L.ix, L.uv), { mat: glifi(7.2), name: 'pareti dell uscita' }); piano(T2, sx2, dx2, I2.s, sU, 21.3); C.one(mesh(T2.ps, null, T2.ix, T2.uv), { mat: stelle, name: 'volta dell uscita' }); piano(K, s => C.pos(s, -14).x - OX > 40 ? sx2(s) : -M.hwAt(s), dx2, I2.s + 8, sU, -2.3); C.one(mesh(K.ps, K.ps.map((_, i) => [.02, .05, .2][i % 3]), K.ix, K.uv), { mat: C.mat({ m: { side: T.DoubleSide } }), name: 'pavimento dell uscita' });
        C.one(pilone(18, 34, 12, { w: 12, y: .78 }), { m: C.frame(S(U('bal', -.2)), 0, -6, { up: 1, ry: PI }), mat: 'plaster', name: 'loggia' });
      });
      /* ---- segreto: cunicolo e camera della regina ---- */
      const KL = kr.len, a1 = .36, b1 = .58, R1 = { path: kr, kind: 'box', pat: 'stone', col: 0xc88a4a, col2: 0x8a5230, floor: 0x7a4a2c, ribs: false, portal: false };
      C.section('cunicolo', U('porta', .3), U('spi', 6), 100, () => { C.room({ ...R1, a: 0, b: a1, pad: 1.7, h: 13, lamps: { step: 24, kind: 'torch', h: 3.6, c: 0xffa040, r: 3.6, pool: .001 } }); });
      C.section('camera della regina', U('spi', .3), U('bal', -.3), 60, () => { C.room({ ...R1, a: a1, b: b1, pad: 9, h: 18, col: 0x2a9a98, col2: 0x1f4fae, floor: 0x2a3f8a }); C.room({ ...R1, a: b1, b: 1, pad: 1.7, h: 13, lamps: { step: 24, kind: 'torch', h: 3.6, c: 0xffa040, r: 3.6, pool: .001 } });
        const w1 = kr.hw + 1.7, w2 = kr.hw + 9.4, tp = new Geo(); for (const s of [-1, 1]) tp.add(gB(w2 - w1 + .4, 19, .9), 0xc88a4a, { t: [s * (w1 + w2) / 2, 8.5, 0] }); tp.add(gB(w1 * 2 + .6, 6.4, .9), 0xc88a4a, { t: [0, 16, 0] }).add(gB(w1 * 2 + 1.6, .9, 1.5), OR, { t: [0, 13, 0], glow: .4 }); C.inst(tp, [a1, b1].map(k => ({ m: C.frame(KL * k, 0, 0, { path: kr }) })), { mat: 'plaster', name: 'stipiti' });
        const re = new Geo().add(gB(4.4, 1.2, 8.6), 0x2a3f8a, { t: [0, .6, 0] }).add(gB(3.4, 2, 7.4), OR, { t: [0, 2.2, 0], glow: .3 }).add(gC(1.5, 1.5, 7, 8), TQ, { r: [PI / 2, 0, 0], s: [1, .6, 1], t: [0, 3.2, 0], glow: .3 }); re.merge(testa({ f: 0xffcf5a, gl: .4 }), { s: 2.4, r: [-PI / 2, 0, 0], t: [0, 3.7, 1.6] });
        C.one(stacca(re.build(), .024), { m: C.frame(KL * .47, -(kr.hw + 5), 0, { path: kr, up: 1 }), name: 'regina' }); C.inst(colosso(0), [[.42, 1], [.52, 1]].map(([k, s]) => ({ m: C.frame(KL * k, s * (kr.hw + 5.8), -.2, { path: kr, up: 1, ry: -PI / 2, sc: 1.15 }) })), { mat: 'plaster', name: 'statue della regina', cell: 960 });
        C.glow([{ p: C.pos(KL * .47, 0, 11, kr), r: 16, c: 0x3af0e0 }], .4);
      });
      /* due torce grandi accanto all'ingresso del cunicolo: si vede da lontano */
      C.section('torce', U('c9'), U('spi'), 120, () => { const l = [kr.s0 - 7, kr.s0 + 62].map(s => [s, M.hwAt(s) + 2.6]); C.inst(new Geo().add(gC(.7, .4, 4.6, 8), OR, { t: [0, 2.3, 0], glow: .2 }).add(gC(1.5, .7, 1.2, 8), OR, { t: [0, 5, 0], glow: .3 }).add(lathe([[1.1, 5.4], [1.3, 6.2], [.6, 7.6], [0, 8.6]], 8), 0xff9a30, { glow: 1.7 }).build(), l.map(([s, x]) => ({ m: C.frame(s, x, -.3, { up: 1 }) })), { name: 'bracieri', cell: 960 }); C.glow(l.map(([s, x]) => ({ p: C.pos(s, x, 6.6), r: 8, c: 0xff9030 })), .6); });
      yield;

      /* ================= 6 VOLO ================= */
      C.section('valle', U('bal', -.5), U('n3'), 500, () => {
        /* obelischi giganti da schivare: stanno fermi ai lati della rotta */
        C.inst(obelisco(100, 9), [[U('v2', .3), 36], [U('v3', .5), -36], [U('v4', .6), 36]].map(([u, x]) => { const a = C.pos(S(u), x, 0), y = a.y - 86; return C.q(a.x, y, a.z, 1, .4); }), { mat: 'plaster', name: 'obelischi giganti', cell: 960 });
        /* villaggio di fango fra i campi */
        const ca = new Geo().add(gB(8, 9, 7), 0xf0c48a, { t: [0, .5, 0] }).add(gB(8.5, .7, 7.5), 0xfbe0b0, { t: [0, 5.1, 0] }).add(gB(4.4, 3.4, 4), 0xe8b478, { t: [1.2, 6.8, -.8] }).add(gB(1.5, 2.8, .3), BL, { t: [-1.6, 1.4, 3.6] }).add(gB(3.4, .25, 2.4), TQ, { r: [.3, 0, 0], t: [1.8, 3.6, 4.4] }).build();
        C.scatter({ n: 16, a: U('v1', .5), b: U('v4', .5), r: [-20, 70], geo: ca, rad: 6, h: 9, sc: [1, 1.7], min: 5, slope: .35, gap: 20, mat: 'plaster', cell: 960, name: 'case' });
      });
      /* ================= 7 NILO ================= */
      C.section('nilo', U('v4'), U('r2'), 480, () => {
        const L = C.scatter({ n: 46, a: U('n1', -.5), b: U('r1'), r: [26, 84], rad: 2.6, h: 13, sc: [.95, 1.5], min: 2.8, max: 15, gap: 9, pow: 1.2 }); palma.forEach((g, i) => C.inst(g, L.filter((_, j) => j % 3 === i), { mat: 'foliage', name: 'palme', cell: 480 }));
        const fe = new Geo(), V = [[-1.5, 1.3], [1.5, 1.3], [1.1, 0], [-1.1, 0]]; fe.add(sweep([[0, 1.8, -6.6], [0, .7, -4], [0, .5, 0], [0, .7, 4], [0, 2, 6.8]], k => .15 + 1.5 * Math.sin(PI * C.clamp(k, .03, .97)), 8, .55), 0xa8602e).add(gB(2.3, .2, 8), 0xe0b070, { t: [0, 1.2, 0] }).add(gC(.12, .16, 9, 6), 0x7a4a2a, { t: [0, 5.4, 1] }).add(sweep([[0, 3.2, 5.6], [0, 9, .6], [0, 15, -3.4]], .12, 5), 0x7a4a2a); const vl = new T.BufferGeometry(), VP = [[0, 3.1, 5.5], [0, 15, -3.5], [0, 2.6, -4.6], [1.5, 7, -.4]], tr = [0, 1, 3, 1, 2, 3, 2, 0, 3]; vl.setAttribute('position', new T.Float32BufferAttribute(VP.flat(), 3)); const ps = []; for (const i of tr) ps.push(...VP[i]); for (const i of [...tr].reverse()) ps.push(VP[i][0] - .05, VP[i][1], VP[i][2]); const vg = new T.BufferGeometry(); vg.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); vg.computeVertexNormals(); fe.add(vg, 0xfff0d0);
        C.inst(fe, [[U('n1', .4), 35, .3], [U('n2', .1), -37, 2.6], [U('n5', .9), -36, 4], [U('n6', .7), 35, 1]].map(([u, x, r]) => { const a = C.pos(S(u), x, 0); return C.q(a.x, 1.9, a.z, 1.35, r); }), { mat: { anim: 'float', amp: .6 }, name: 'feluche', cell: 960 });
        /* tempio semisommerso: si entra dal pilone e si corre fra le colonne */
        C.one(pilone(27, 34, 11, { w: 17, y: .78 }), { m: C.frame(S(U('n3', .35)), 0, -7, { up: 1 }), mat: 'plaster', name: 'pilone sommerso' });
        const cc = C.along(U('n3', .6), U('n4', .95), 17, { x: 5, h: -6, up: 1, rad: 2 }); C.inst(colonna(27, 2.1), cc, { mat: 'plaster', name: 'colonne sommerse', cell: 960 });
        const tra = new Geo().add(gB(2, 2.6, 4), PIE[1], { s: [1, 1, 1] }); C.inst(new Geo().add(gB(1, 2.8, 4.4), PIE[2], { t: [0, 1.4, 0] }).add(gB(1.02, .7, 4.7), BL, { t: [0, .5, 0] }).add(gB(1.03, .6, 4.9), OR, { t: [0, 3, 0], glow: .15 }).build(), cc.filter(c => c.sd > 0 && c.j % 2 === 0).map(c => ({ m: C.frame(c.s, 0, 21, { up: 1, sc: [(M.hwAt(c.s) + 5) * 2 + 7, 1, 1] }) })), { mat: 'plaster', name: 'architravi', cell: 960 });
        C.inst(stacca(new Geo().merge(testa({ f: 0xf0c080 }), { s: 17 }).build(), .03), [[U('n5', .15), 38, -.9], [U('n5', .15), -38, .9]].map(([u, x, r]) => ({ m: C.frame(S(u), x, -4, { up: 1, ry: r * .6, rz: x > 0 ? .1 : -.16 }) })), { mat: 'plaster', name: 'volti nel Nilo', cell: 960 });
      });
      /* ================= 8 PALMETO ================= */
      C.section('ritorno', U('n7'), U('via'), 330, () => {
        const L = C.scatter({ n: 30, a: U('r1'), b: U('r5'), r: [7, 60], rad: 2.6, h: 13, sc: [.95, 1.4], min: 4, slope: .6, gap: 9, pow: 1.4 }); palma.forEach((g, i) => C.inst(g, L.filter((_, j) => j % 3 === i), { mat: 'foliage', name: 'palme', cell: 480 }));
        C.inst(obelisco(17, 2), C.along(U('r1', .6), U('r4', -.2), 30, { x: 7, h: -1, up: 1, side: 1, rad: 1.5 }), { mat: 'plaster', name: 'obelischi', cell: 960 });
      });
      /* ================= ATTORI e cielo ================= */
      const sg = new Geo().add(gS(1.9, 14, 9), 0xffbe2e, { s: [1, .62, 1.2], t: [0, 1.7, -.3], glow: .2 }).add(gS(1.25, 12, 7), 0xffd35a, { s: [1.15, .7, .8], t: [0, 1.6, 1.9], glow: .2 }).add(gS(.72, 9, 6), BL, { s: [1.2, .8, 1], t: [0, 1.45, 2.9] }).add(gB(.12, .2, 3.6), BL, { t: [0, 2.86, -.4] }).add(gC(.55, .55, .3, 12), 0xff5a2a, { t: [0, 2.75, 1.5], glow: 1 }); for (const s of [-1, 1]) { g3(s); } function g3(s) { sg.add(gS(.16, 6, 5), 0xffffff, { t: [s * .42, 1.75, 3.4], glow: .6 }).add(sweep([[s * .3, 1.5, 3.3], [s * .7, 1.9, 4.1], [s * .35, 2.3, 4.5]], .12, 5), OR); for (let i = 0; i < 3; i++) sg.add(sweep([[s * 1.4, 1.5, 1.3 - i * 1.4], [s * 2.6, 1.9, 1.6 - i * 1.6], [s * 3, .1, 1.8 - i * 1.8]], .17, 5), 0xc8801e, { an: 'walk', pv: [s * 1.4, 1.5, 1.3 - i * 1.4], sp: .7, am: .3, ph: i * .33 + (s > 0 ? .5 : 0) }); }
      const SP = [U('t3', .45), U('c1', .9), U('c4', .2), U('r2', .5)].map(u => S(u)); C.actor({ name: 'scarabeo', geo: sg, n: 4, r: 2.7, hgt: 3.2, hit: 'bounce', tell: { k: 'shadow', c: 0x3a1c10 }, at(i, t, o) { const w = t * .38 + i * 1.7; o.s = SP[i]; o.x = Math.sin(w) * 6.5; o.ry = Math.cos(w) > 0 ? PI / 2 : -PI / 2; o.sc = 1.15; } });
      const fal = new Geo().add(gS(.6, 8, 6), 0x8a4a2a, { s: [.8, .7, 2.2] }).add(gS(.4, 7, 5), 0xfff0d0, { t: [0, .15, 1.5] }); for (const s of [-1, 1]) fal.add(C.plate([[0, -.6], [0, .8], [3.4, .5], [5, -.7], [2.4, -.5]].map(([x, y]) => [x * s, y]), .12), 0xb8683a, { r: [PI / 2, 0, 0], t: [s * .3, .1, 0], an: 'flap', pv: [s * .3, .1, 0], sp: .35, am: .3 }); C.move({ name: 'falchi', geo: fal, n: 3, pass: true, far: 1400, at(i, t, o) { const a = -t * .16 + i * 2.1; o.wx = OX + Math.cos(a) * (58 + i * 9); o.wz = OZ + Math.sin(a) * (58 + i * 9); o.wy = 205 + i * 8 + Math.sin(t * .5 + i) * 4; o.ry = -a + PI; o.sc = 2.4; } });
    }
  });
}
