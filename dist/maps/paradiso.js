/* Paradiso — cancello d'oro con l'angelo, viale dei giardini, ponte di nuvole, fiume celeste, volo fra le isole, arpa gigante, tempio a cupola.
   Il cancello sta nell'origine (spostata di OX, OZ) e la strada gli gira attorno: lo si rivede dal ponte, dal fiume, dal volo e per tutto il ritorno. */
{
  const OX = 1000, OZ = 1000, sh = l => l.map(([x, y, z]) => [x + OX, y, z + OZ]);
  const P = [], at = {}, p = (n, ...q) => { if (n) at[n] = P.length; P.push(...sh(q)); };
  const GZ = 46, GY = 88.4;             // cancello
  const TX = -205, TZ = -330, TR = 66;   // tempio a cupola e raggio della salita
  /* 1 scalinata e cancello */
  p('via', [0, 76, -96]); p('via2', [0, 82.4, -28]); p('porta', [0, 88, 40]);
  /* 2 viale dei giardini pensili */
  p('g1', [14, 89, 104]); p('g2', [54, 88.4, 162]); p('g3', [60, 87, 228]); p('g4', [22, 85.6, 290]); p('g5', [16, 84.4, 342]); p('g6', [62, 83.2, 396]); p('g7', [138, 81.6, 398]); p('g8', [196, 79.6, 350]);
  /* 3 ponte di nuvole a grandi S */
  p('n1', [214, 77, 284]); p('n2', [272, 74, 230]); p('n3', [340, 71, 216]); p('n4', [396, 68, 152]); p('n5', [386, 65, 68]); p('n6', [316, 61.6, 28]); p('n7', [240, 57, 26]); p('n8', [180, 48.4, -32]); p('n9', [196, 37.6, -124]); p('n10', [274, 30.4, -186]);
  /* 4 fiume celeste */
  p('f1', [352, 26, -222]); p('f2', [406, 24, -290]); p('f3', [394, 21.6, -372]); p('f4', [328, 19.4, -416]); p('f5', [244, 17.4, -398]); p('f6', [166, 15.6, -376]); p('orlo', [90, 14, -386]);
  /* 5 volo d'angelo */
  p('a1', [8, 0, -424]); p('a2', [-80, -18, -474]); p('a3', [-178, -26, -508]); p('a4', [-286, -26, -500]); p('a5', [-372, -18, -446]); p('a6', [-418, -6, -364]); p('posa', [-434, 2, -292]);
  /* 6 arpa */
  p('h1', [-438, 3, -232]); p('h2', [-434, 3, -134]); p('h3', [-420, 4, -34]); p('h4', [-408, 5, 76]); p('h5', [-376, 6, 164]);
  /* 7 fontana, poi verso il tempio e salita attorno alla cupola */
  p('t1', [-302, 8, 208]); p('t2', [-232, 10, 166]); p('t3', [-216, 12, 82]); p('t4', [-242, 14, -6]); p('t5', [-228, 17, -98]); p('t6', [-168, 21, -172]); p('t7', [-139, 25, -262]);
  at.spi = P.length; P.push(...sh(helix(TX, TZ, TR, 0, -.75, 31, 72, 8))); at.spiF = P.length - 1;
  /* 8 ritorno con l'angelo di fronte */
  p('r1', [-122, 73.6, -262]); p('r2', [-46, 73, -232]); p('r3', [-4, 72.6, -168]);
  const N = P.length, U = (n, f = 0) => ((at[n] + f) % N + N) % N;
  const ORO = 0xf2b632, ORO2 = 0xc98a24, AVO = 0xe9dcc8, AVO2 = 0xcdbcc0, LILLA = 0xa995d6, VERDE = 0x57a84e, VERDE2 = 0x8fcf5c, SCURO = 0x2f7a50;

  /* marmo azzurro con fughe d'oro e rosoni: più scuro di nuvole e cielo */
  const marmo = (c, cup) => (g, e, pal, r) => {
    g.fillStyle = '#d8a848'; g.fillRect(0, 0, 512, 1024);
    for (let j = 0; j < 4; j++) { const o = j % 2, w = o ? 128 : 170.67, y = j * 256; for (let i = 0; i < (o ? 4 : 3); i++) { const x = i * w; g.fillStyle = c[(r() * 4) | 0]; g.fillRect(x + 2, y + 4, w - 4, 248); g.strokeStyle = 'rgba(200,222,252,.3)'; g.lineWidth = 3; g.beginPath(); let px = x + 12 + r() * 40, py = y + 20; g.moveTo(px, py); for (let k = 0; k < 4; k++) g.lineTo(px += 4 + r() * 20, py += 36 + r() * 16); g.stroke(); g.fillStyle = 'rgba(20,40,100,.16)'; g.fillRect(x + 2, y + 236, w - 4, 16); } }
    { const y = 512, E = (x, h) => { g.beginPath(); g.ellipse(256, y, x, h, 0, 0, 7); }; g.fillStyle = cup; E(70, 172); g.fill(); g.strokeStyle = '#f0c050'; g.lineWidth = 7; E(66, 164); g.stroke(); g.fillStyle = '#f0c050'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? .6 : .9, T = (b, k) => g.lineTo(256 + Math.cos(b) * 62 * k, y + Math.sin(b) * 154 * k); g.beginPath(); T(a, q); T(a + .35, .28); T(a - .35, .28); g.fill(); } }
    g.fillStyle = '#f0ddb4'; g.fillRect(0, 0, 30, 1024); g.fillRect(482, 0, 30, 1024); g.fillStyle = '#e0a636'; g.fillRect(30, 0, 9, 1024); g.fillRect(473, 0, 9, 1024);
  };
  const lapis = marmo(['#4a72b6', '#5480c2', '#416aae', '#5c88c8'], '#35589a'), rosa = marmo(['#c8688c', '#d4789a', '#bc5c80', '#dc86a4'], '#a84a72');
  /* nuvola solida: riccioli lilla e azzurri, bordo d'oro */
  const nube = (g, e, pal, r) => {
    g.fillStyle = '#7f8fd0'; g.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 44; i++) { const x = r() * 512, y = r() * 1024, q = 34 + r() * 52, c = ['rgba(150,164,226,.55)', 'rgba(108,122,194,.5)', 'rgba(168,176,234,.45)'][i % 3]; for (const o of [-1024, 0, 1024]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y + o, q, q * 1.9, 0, 0, 7); g.ellipse(x + q * .7, y + o + q * .5, q * .6, q * 1.3, 0, 0, 7); g.fill(); } }
    g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = [120, 380, 230, 410, 100, 330, 210][i], y = 90 + i * 142, s = i % 2 ? 1 : -1; g.strokeStyle = 'rgba(208,214,250,.7)'; g.lineWidth = 7; g.beginPath(); for (let a = 0; a < 7.5; a += .3) g.lineTo(x + s * Math.cos(a) * (3 + a * 3.4), y + Math.sin(a) * (6 + a * 7.6)); g.stroke(); }
    g.fillStyle = '#f0c050'; g.fillRect(0, 0, 24, 1024); g.fillRect(488, 0, 24, 1024); g.fillStyle = '#5f6fb4'; g.fillRect(24, 0, 8, 1024); g.fillRect(480, 0, 8, 1024);
  };
  const BORDO = { trim: ORO, trim2: 0xfff0cc, curb: { h: .85, n: 6, g: .22 } };
  const NUV = [[U('n1', .55), 9], [U('n2', .55), -9], [U('n8', .5), 9.5], [U('n9', .5), -9.5]]; // nuvolette rimbalzanti: nei cambi di curva, di lato

  MAP({
    id: 'paradiso', name: 'Paradiso', sub: 'Oltre il cancello d\'oro', blurb: 'Nuvole solide, un fiume che cade nel vuoto, ali d\'angelo e un\'arpa da grindare', level: 3, laps: 3,
    music: { bpm: 128, root: 48, prog: [0, 5, 3, 4], minor: false, style: 'paradiso' },
    pal: { top: 0x3a86dc, mid: 0x9cc0ea, hor: 0xffc4a4, sun: 0xffe0a8, fog: 0xeec2c4, light: 0xfff0d6, hemi: 0xc6d0fa, ground: 0xc69cc4, rim: 0xffe6b8, road: '#4a72b6', road2: '#416aae', line: '#f0c050', alt: '#cf6f92', alt2: '#a94f78', trim: ORO, trim2: 0xfff0cc, body: 0xcbb8c8, belly: 0xa995d6, sea1: 0xf4d2cc, sea2: 0xa992d2 },
    look: { sat: 1.16, bloom: .35, th: 1.45, rays: .8, cav: .9, con: .24, light: 0xffe2b0, shadow: 0x5a5ac0, ink: .8 },
    sunDir: [.4, .55, -.55], sunI: 1.9, hemiI: 1.35, sea: 'clouds', seaY: -95, fogNear: 240, fogFar: 1700, fogH: .55, fogY: -62, road: lapis, curb: BORDO.curb,
    sky: { cloud: .55 }, air: { n: 60, col: 0xffe6a8, size: .14, v: [.4, .3, .3], add: 1 },
    pts: P, widthK: 0,
    width: [[0, 16], [U('porta'), 15], [U('g1'), 15], [U('g3'), 16], [U('g5'), 15], [U('g7'), 17], [U('n1'), 15], [U('n3'), 17], [U('n5'), 17], [U('n6'), 15], [U('n8'), 15], [U('n8', .7), 10.5], [U('n9', .4), 10.5], [U('n10'), 15], [U('f1'), 16], [U('f3'), 18], [U('f5'), 16], [U('orlo'), 14], [U('posa'), 15], [U('h5'), 15], [U('t1'), 17], [U('t2'), 15], [U('t4'), 14], [U('t6'), 14], [U('spi'), 12], [U('spi', 2), 12], [U('spi', 3.5), 9], [U('spi', 5), 9], [U('spi', 6.5), 12], [U('spiF'), 12], [U('r1'), 14], [U('r3'), 16]],
    /* tre prove per giro: S sul ponte di nuvole, serpentina in uscita dall'arpa, chicane prima del tempio */
    esse: [[8.13, 11.3, 24, 1, 10], [39.25, 42.15, -11, 2, 9], [45.2, 46.74, 11, 1, 9]],
    surf: [[U('g8', .1), U('f1', -.2), { road: nube, ...BORDO }]],
    zones: [
      { k: 'water', a: U('f1', -.3), b: U('orlo', .2), slope: true, amp: .95, flow: 6, wide: 1.2, fluid: 'acqua', c: 0x86e0f2, c2: 0x2a86d2, buoys: false },
      { k: 'glide', a: U('orlo', .2), b: U('posa', -.3), w: 50, top: 28, rings: [[27.6, 0, 9, 6.6], [29.05, -7, 15, 6.6], [30.45, 8, 10, 6.6], [31.85, -6, 15, 6.6]], ups: [[U('a2', .7), 8, 9, 1], [U('a4', .1), -8, 9, 1]] },
      { k: 'railnet', a: U('h1', -.3), b: U('h4', .62), w: 60 }
    ],
    nets: [{ a: U('h1', -.3), b: U('h4', .62), c: 0xffe49a, c2: 0xffa928, r: .36, lines: [
      { fr: [[-.05, -11, .6], [.3, -21, 7], [.62, -20, 11], [1.02, -9, .8]] },
      { fr: [[-.05, -5.5, .6], [.25, -10, 3], [.78, -9, 4], [1.02, -4.5, .8]], vite: [.25, .75, 2, 4.2] },
      { fr: [[-.05, 0, .6], [.28, 1, 7], [.52, 0, 2.5], [.78, 1, 8], [1.02, 0, .8]] },
      { fr: [[-.05, 5.5, .6], [.25, 11, 3], [.78, 10, 3], [1.02, 4.5, .8]], vite: [.34, .7, -1, 5] },
      { fr: [[-.05, 11, .6], [.34, 23, -5], [.66, 22, -4], [1.02, 9, .8]] }
    ] }],
    kids: [
      /* 0 la terrazza dei giardini */
      { kind: 'road', a: U('porta', .75), b: U('g3', .95), side: 1, sideOut: 1, hw: 7.5, via: sh([[14, 92.6, 166], [21, 90, 200]]), e: 40, o: 40, road: rosa, pads: [[.5, 0]] },
      /* 1 il giardino d'oro dentro la nuvola */
      { kind: 'road', a: U('n2', .7), b: U('n6', .5), side: -1, sideOut: -1, hw: 7, via: sh([[346, 66.6, 150], [343, 64.6, 112], [333, 61.5, 76]]), e: 44, o: 44, secret: true, road: lapis, pads: [[.45, 0]] },
      /* 2 la scala di luce dentro il tempio */
      { kind: 'road', a: U('spi', .7), b: U('spiF', -.9), side: -1, sideOut: -1, hw: 7, via: sh([[TX + 8, 38.5, TZ - 34], [TX - 14, 47, TZ - 20], [TX - 30, 55.6, TZ]]), e: 36, o: 36, road: rosa, pads: [[.5, 0]] },
      /* 3-4 balaustre d'oro */
      { kind: 'rail', a: U('n6', .5), b: U('n8', .1), side: 1, lift: 1.4 },
      { kind: 'rail', a: U('t4', -.3), b: U('t6', -.2), side: -1, lift: 1.6 }
    ],
    ramps: [{ u: U('g5', .05), hw: 5 }, { u: U('n6', .95), hw: 5 }, { u: U('r1', .9), hw: 5 }],
    pads: [[U('g5', .9), 0], [U('t3', .25), 0], [U('spiF', .5), 0]], boxes: [U('g2', .6), U('g6', .5), U('n4', .5), U('f2', .5), U('t2', .5), U('t6'), U('r2', .4)],
    start: { arch: false, stands: false },
    shots: [[U('r3', .1), -5, 6, 2, 12, 76], [U('f5', .2), 3, 5, 0, 3, 70], [U('posa', -.55), 0, 12, 0, 0, 72], [U('t4', .3), 0, 7, 0, 7, 74]],
    *build(C) {
      const { S, rnd, V3, Geo } = C, T = C.THREE, TAU = Math.PI * 2, PI = Math.PI, col = h => new T.Color(h), { gB, gC, gS, gT, lathe, sweep } = C, w3 = (x, y, z) => [x + OX, y, z + OZ], hw = u => C.main.hwAt(S(u));
      const fr = (u, x, h, o) => ({ m: C.frame(S(u), x, h, { up: 1, ...o }) });
      /* superficie a griglia f(u,v)->[x,y,z] */
      const rete = (nu, nv, f) => { const P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
      /* ridipinge i vertici: f(x,y,z,nx,ny,nz)->Color */
      const tinge = (g, f) => { const a = g.attributes, c = a.color; for (let i = 0; i < c.count; i++) { const q = f(a.position.getX(i), a.position.getY(i), a.position.getZ(i), a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); c.setXYZ(i, q.r, q.g, q.b); } return g; };
      /* fascia continua lungo la strada: profilo [[scostamento dal bordo, quota, colore],...] */
      /* sotto una strada figlia che passa allo stesso livello il giardino si abbassa; accanto alla pista resta attaccato al bordo */
      const figlie = C.main.kids.filter(k => k.kind === 'road'), sottoFiglia = q => figlie.some(k => { for (let i = 0; i < k.N; i += 2) { const p = k.P[i]; if (Math.abs(p.y - q.y) < 6 && p.y < q.y + 1.6 && Math.hypot(p.x - q.x, p.z - q.z) < k.hwAt(i * k.ds) + 2.2) return true; } return false; });
      const fascia = (ua, ub, sd, prof, o = {}) => { const a = S(ua), b0 = S(ub), b = b0 < a ? b0 + C.L : b0, n = Math.ceil((b - a) / 5), g = new Geo(), pa = C.main;
        const pt = (u, x, y) => { const s = (a + (b - a) * u) % C.L, e = Math.min(1, Math.min(u, 1 - u) * n / 3), h = pa.hwAt(s), lx = sd * (h + (o.punta && x > 2 ? 2 + (x - 2) * (.15 + .85 * C.smooth(e)) : x)), q = C.pos(s, lx, y); if (o.giu && sottoFiglia(q)) q.copy(C.pos(s, lx, y - 3)); return [q.x, q.y, q.z]; };
        for (let k = 0; k < prof.length - 1; k++) { const [x0, y0, c0] = prof[k], [x1, y1] = prof[k + 1]; g.add(rete(n, 1, (u, v) => pt(u, v ? x1 : x0, v ? y1 : y0)), c0, { glow: o.glow || 0 }); }
        /* testate chiuse: senza, arrivando si vedeva il giardino vuoto dentro */
        const w = Math.max(...prof.map(q => q[0])), lo = Math.min(...prof.map(q => q[1])); for (const u of [0, 1]) g.add(rete(prof.length - 1, 1, (k, v) => { const q = prof[Math.round(k * (prof.length - 1))]; return v ? pt(u, w * .5, lo * .35) : pt(u, q[0], q[1]); }), AVO2);
        return C.one(g, { mat: o.mat, name: o.name || 'fascia', far: o.far }); };
      /* solo dove il giardino ha già tutta la sua larghezza: niente alberi sospesi oltre le punte */
      const dentro = (ua, ub, l) => { const a = S(ua) + 13, b = S(ub) - 13; return l.filter(q => q.s > a && q.s < b); };
      /* fra due marmi, e fra marmo e nuvola, un filetto d'oro netto invece della macchia strappata */
      { const fatti = new Set(); C.world.group.traverse(o => { const m = o.material; if (o.name === 'sfumatura') { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .08); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -6; /* sta appena sopra il marmo: prima ne affioravano strisce */ } if (!o.userData.road || !m || !m.map || !m.isMeshLambertMaterial || fatti.has(m)) return; fatti.add(m); const f0 = m.onBeforeCompile, k0 = m.customProgramCacheKey(), l = o.name === 'sfumatura' ? '.035' : '.085'; m.onBeforeCompile = s => { f0(s); s.fragmentShader = s.fragmentShader.replace(/float nF=[^;]*;float dF=[^;]*;if\(dF<0\.\)discard;(diffuseColor\.rgb\*=mix\([^;]*;)?/, 'float dF=vF-.5;if(dF<0.)discard;float wF=fwidth(vF)*.7;diffuseColor.rgb=mix(vec3(.74,.40,.05),diffuseColor.rgb,smoothstep(' + l + '-wF,' + l + '+wF,dF));'); }; m.customProgramCacheKey = () => k0 + 'filetto' + l; }); }

      /* ============ nuvole: crema sopra, rosa in mezzo, lilla sotto, base piatta ============ */
      const cA = col(0xfff4ea), cB = col(0xf7d3da), cC = col(0xa89ce6), tmp = new T.Color(), tinte = [cC, cB, cA];
      const nuvola = (palle, d = 2, piatta = -.3, [cC, cB, cA] = tinte, luce = .2) => { const g = new Geo(); let lo = 1e9, hi = -1e9; palle.forEach(([x, y, z, r], i) => { g.add(C.blob(r, i * 3.1 + palle.length, Array.isArray(d) ? d[Math.min(i, d.length - 1)] : d, .1), 0xffffff, { t: [x, y, z], glow: luce }); lo = Math.min(lo, y - r); hi = Math.max(hi, y + r); }); const b = g.build(), A = b.attributes.position, base = lo + (hi - lo) * (.5 + piatta); for (let i = 0; i < A.count; i++) { const y = A.getY(i); if (y < base) A.setY(i, base - (base - y) * .22); } b.computeBoundingSphere(); return tinge(b, (x, y, z, nx, ny) => { const q = C.clamp((y - base) / (hi - base) * .55 + ny * .42 + .2, 0, 1); tmp.copy(cC); return q < .5 ? tmp.lerp(cB, C.smooth(q * 2)) : tmp.copy(cB).lerp(cA, C.smooth(q * 2 - 1)); }); };
      const gobbe = (L, n, k) => { const o = L.slice(); for (let i = 0; i < n; i++) { const [x, y, z, r] = L[i % L.length], a = i * 2.4, e = .25 + .6 * ((i * 7 % 10) / 10), q = r * (k + .12 * (i % 3)); o.push([x + Math.cos(a) * Math.cos(e) * r * .86, y + Math.sin(e) * r * .9, z + Math.sin(a) * Math.cos(e) * r * .86, q]); } return o; };
      const CUM = gobbe([[0, 0, 0, 9], [11, -2, 2, 7], [-12, -2, -1, 7.4], [3, 7, -1, 6.6]], 15, .37), TOR = gobbe([[0, 0, 0, 10], [13, -3, 1, 7.6], [-13, -3, 0, 8], [3, 8, 0, 7]], 14, .38);
      const nGrande = nuvola(CUM, [2, 2, 2, 2, 1]), nLontana = nuvola(TOR, [2, 2, 2, 2, 1]), nLunga = nuvola([[0, 0, 0, 5], [7, -.6, 1, 4], [-7, -.6, -.6, 4.2], [13, -1.2, 0, 2.8], [-13.4, -1.2, .4, 3], [2.6, 2.6, -.6, 3.4]], 1), nBordo = nuvola([[0, 0, 0, 2.7], [3.4, -.5, .5, 2.1], [-3.5, -.4, -.3, 2.3]], [2, 1], -.25);
      /* una nuvola grande non taglia mai una strada: se la tocca scende finché le passa sotto */
      const V0 = new V3(), sotto = q => { const e = q.m.elements, k = q.m.getMaxScaleOnAxis(); for (let z = 0; z < 4; z++) for (const pa of C.track.paths) for (let i = 0; i < pa.N; i += 4) { V0.copy(pa.P[i]); if (Math.hypot(V0.x - e[12], V0.z - e[14]) < 23 * k + pa.hwAt(i * pa.ds) && e[13] + 19 * k > V0.y - 2.5 && e[13] - 7 * k < V0.y + 12) e[13] = V0.y - 3 - 19 * k; } return q; };
      const NL = (l, o) => C.inst(nGrande, l.map(sotto), { name: 'nuvole', ...o });
      /* torri di nuvole all'orizzonte */
      C.inst(nLontana, Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU + .2, r = 1060 + (i * 7 % 5) * 70, k = 8 + (i * 5 % 4) * 2.4; return C.q(OX + Math.cos(a) * r, -96 + (i % 3) * 14, OZ - 40 + Math.sin(a) * r, [k * 1.35, k * (1 + (i % 3) * .2), k], i * 1.7); }), { name: 'torri di nuvole', cell: 5000, far: 1700 });
      yield;

      /* ============ cancello d'oro e angelo ============ */
      const penna = (l, w, bow = .1) => rete(2, 5, (u, v) => { const x = (u - .5) * 2, k = v < .12 ? .45 + v * 4.5 : Math.pow(Math.max(0, 1 - Math.pow((v - .12) / .9, 3.2)), .6); return [x * w * k, -l * v, bow * l * v * v - Math.abs(x) * w * .25]; });
      const angelo = () => { const g = new Geo(), M = [0xfbeedd, 0xecdccf, 0xd8c6d0];
        /* veste a pieghe */
        g.add(rete(40, 9, (u, v) => { const a = u * TAU, y = v * 25, R = [7.6, 6.6, 5.7, 5, 4.5, 4.1, 3.7, 3.3, 3.5, 3.7][Math.round(v * 9)], f = 1 + (.13 * Math.sin(a * 9 + v * 1.5) + .05 * Math.sin(a * 5 - v * 3)) * (1 - v * .8); return [-Math.cos(a) * R * f, y, Math.sin(a) * R * f * .82]; }), M[0]);
        g.add(lathe([[3.7, 25], [4.3, 28], [4.1, 31], [2.6, 33.2], [1.35, 34.2], [1.3, 36]], 18), M[0], { s: [1, 1, .72] }).add(gT(3.75, .45, 6, 24), ORO, { r: [PI / 2, 0, 0], s: [1, .84, 1.5], t: [0, 24.6, 0] });
        g.add(sweep([[-3.4, 31.5, 1.5], [0, 26.5, 3.4], [3, 24.4, 2.4]], .42, 5), ORO);
        g.add(gS(2.5, 16, 12), M[0], { s: [.92, 1.12, 1], t: [0, 38, .2] }); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; g.add(gS(.95, 7, 5), ORO, { t: [Math.cos(a) * 2.2, 38.6 + .9 * Math.sin(a * 2) * .5 + (Math.sin(a) < 0 ? -.3 : 1), Math.sin(a) * 2.1 - .3] }); } g.add(gS(2.35, 12, 8), ORO, { s: [1, .75, 1], t: [0, 39.7, -.5] });
        g.add(gT(4.2, .34, 6, 36), ORO, { r: [PI / 2 - .25, 0, 0], t: [0, 42.6, -.8], glow: .5 });
        /* braccia aperte, palmi in avanti */
        for (const s of [-1, 1]) { g.add(sweep([[s * 3.4, 31, .2], [s * 7.2, 27.6, 2.6], [s * 10.6, 28.6, 6.4]], k => 1.7 - .75 * k, 8), M[0]).add(sweep([[s * 4.6, 30.6, .6], [s * 6.8, 26, 2], [s * 8.6, 22.4, 3.6]], k => 2 * (1 - k) + .5, 7), M[1]).add(gS(1, 8, 6), M[0], { s: [.9, .5, 1.3], t: [s * 11.2, 29, 7.2] });
          /* ali: tre ordini di penne lungo l'osso */
          const B = new T.CatmullRomCurve3([[2.4, 30, -2.4], [9, 42, -4.6], [22, 53, -6.6], [37, 55, -8], [47, 50, -8.6]].map(q => new V3(s * q[0], q[1], q[2]))); g.add(sweep(Array.from({ length: 13 }, (_, i) => B.getPoint(i / 12).toArray()), k => 1.9 - 1.1 * k, 7), M[0]);
          for (const [n, l0, l1, w, dz, c, a0, a1] of [[17, 23, 31, 2.1, -.9, 0xd3c4ea, -.1, 1.28], [15, 15.5, 19, 2, .1, 0xf0dfe0, -.05, 1.2], [13, 8.5, 10, 1.9, 1, 0xfff2de, 0, 1.1]]) for (let i = 0; i < n; i++) { const k = (i + .6) / n, q = B.getPoint(k), a = a0 + (a1 - a0) * Math.pow(k, 1.5), l = l0 + (l1 - l0) * Math.sin(k * 2.4); g.add(penna(l, w), i % 2 ? c : C.dim(c, .9), { r: [0, 0, s * a], t: [q.x, q.y + .6, q.z + dz + (i % 2) * .22] }); } }
        return g; };
      const cancello = () => { const g = new Geo(), m = (w, h, d, c, x, y, z, o) => g.add(gB(w, h, d), c, { t: [x, y + h / 2, z], ...o });
        for (const s of [-1, 1]) { const X = s * 27; m(15, 3, 15, AVO2, X, -2, 0); m(12.5, 2, 12.5, ORO, X, 1, 0); m(10, 37, 10, AVO, X, 3, 0); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.add(gC(1.15, 1.3, 35, 10), 0xf4e9d8, { t: [X + x * 5.2, 20.5, z * 5.2] }).add(gC(1.9, 1.3, 2, 10), ORO, { t: [X + x * 5.2, 38.5, z * 5.2] }).add(gC(1.3, 1.9, 1.6, 10), ORO, { t: [X + x * 5.2, 3.8, z * 5.2] }); m(14.6, 2.4, 14.6, AVO, X, 39.6, 0); m(13.4, 1.2, 13.4, ORO, X, 42, 0);
          for (const z of [-1, 1]) g.add(C.plate(C.star(2.6, 1.2, 8), .5, .12), ORO, { t: [X, 27, z * 5.3] }).add(gT(3.3, .3, 5, 24), ORO, { t: [X, 27, z * 5.3] });
          g.add(lathe([[0, 0], [2.6, 0], [1, 1.6], [3.1, 4], [3.4, 5.6], [2, 7], [.7, 7.6], [0, 10.6]], 14), ORO, { t: [X, 43.2, 0] });
          /* battente d'oro spalancato */
          const A = []; for (let i = 0; i <= 6; i++) { const k = i / 6, h = 25 + 9 * Math.sin(k * PI * .5); A.push([k * 17, h]); } const L = (x0, y0, x1, y1, r) => g.add(sweep([[0, y0, x0], [0, (y0 + y1) / 2, (x0 + x1) / 2], [0, y1, x1]], r, 5), ORO, { t: [s * 20.6, 0, 5.6] });
          for (let i = 0; i <= 6; i++) { L(A[i][0], .4, A[i][0], A[i][1], i % 6 ? .24 : .5); if (i < 6) { L(A[i][0], A[i][1], A[i + 1][0], A[i + 1][1], .42); L(A[i][0], 2, A[i + 1][0], 2, .36); L(A[i][0], 12.6, A[i + 1][0], 12.6, .36); for (const y of [7.3, 18]) g.add(gT(1.05, .2, 4, 12), ORO2, { r: [0, PI / 2, 0], t: [s * 20.6, y, 5.6 + (i + .5) * 17 / 6] }); } g.add(C.gK(.55, 1.8, 6), ORO, { t: [s * 20.6, A[i][1] + .9, 5.6 + A[i][0]] }); } }
        /* arco */
        const arco = (R0, R1, d, c, o = {}) => { const n = 22, q = (R, z) => i => [-Math.cos(i * PI) * R, 43 + Math.sin(i * PI) * R * .62, z]; for (const [a, b] of [[q(R0, d), q(R1, d)], [q(R1, d), q(R1, -d)], [q(R1, -d), q(R0, -d)], [q(R0, -d), q(R0, d)]]) g.add(rete(n, 1, (u, v) => v ? b(u) : a(u)), c, o); };
        arco(21.5, 30, 3.6, AVO); arco(20.7, 21.6, 4.3, ORO); arco(29.6, 30.8, 4.6, ORO); for (let i = 1; i < 12; i++) { if (i === 6) continue; const a = i / 12 * PI; for (const z of [-3.9, 3.9]) g.add(gS(1, 8, 6), ORO, { s: [1, 1, .5], t: [-Math.cos(a) * 25.8, 43 + Math.sin(a) * 25.8 * .62, z] }); }
        m(17, 4, 11, AVO, 0, 60, 0); m(14, 2.4, 9.4, ORO, 0, 64, 0);
        return g; };
      C.one(tinge2(cancello().build()), { pos: w3(0, GY, GZ), sc: [1, .76, 1], name: 'cancello', far: 2000 }); C.one(tinge2(angelo().build()), { pos: w3(0, GY + 50.1, GZ), ry: PI - .72, sc: 1.2, name: 'angelo', far: 2000 });
      /* ombra lilla cotta: ciò che guarda in basso o a nord tende al lilla, l'oro resta oro */
      function tinge2(g) { const a = g.attributes, c = a.color, q = col(0x9f8fd0); for (let i = 0; i < c.count; i++) { tmp.setRGB(c.getX(i), c.getY(i), c.getZ(i)); const oro = tmp.b < tmp.r * .35, k = C.clamp(-a.normal.getY(i) * .45 + .04, 0, .5) * (oro ? .2 : 1); tmp.lerp(q, k); c.setXYZ(i, tmp.r, tmp.g, tmp.b); } return g; }
      yield;
      /* il cartello della terrazza cadeva dentro il pilastro del cancello: quindici metri prima, accanto alla gradinata */
      C.world.group.traverse(o => { const m = o.material; if (!m || !m.isMeshBasicMaterial || m.alphaTest !== .5 || !m.map || !o.geometry.attributes.uv) return; const A = C.main.kids[0].s0 - 40, a = C.pos(A, 0, 0), d = C.pos(A - 17, 0, 0).sub(a), p = o.geometry.attributes.position; if (Math.hypot(p.getX(0) - a.x, p.getZ(0) - a.z) > 40) return; for (let i = 0; i < 4; i++) p.setXYZ(i, p.getX(i) + d.x, p.getY(i) + d.y, p.getZ(i) + d.z); p.needsUpdate = true; o.geometry.computeBoundingSphere(); });
      /* piazza del cancello e gradinate ai lati della strada */
      C.section('piazza', U('r2', .2), U('g2'), 420, () => {
        const g = new Geo(); for (const s of [-1, 1]) { for (let i = 0; i < 22; i++) { const z = -98 + i * 6.1, k = C.clamp((z + 96) / 136, 0, 1), y = 75.6 + 12.4 * k, wd = 15 + 9 * C.smooth(i / 20); g.add(gB(wd, 3.4, 6.1), i % 2 ? AVO : 0xdccdc6, { t: [s * (17.4 + wd / 2), y - 1.72, z + 3] }).add(gB(wd + .5, .3, .7), ORO, { t: [s * (17.4 + wd / 2), y + .02, z + .2] }); } g.add(gB(44, 4, 38), AVO2, { t: [s * (17.6 + 22), 85.8, 54] }).add(gB(45, .5, 39), ORO, { t: [s * (17.6 + 22.5), 87.3, 54] }); /* lunga quanto i battenti aperti */ }
        C.one(tinge2(g.build()), { pos: w3(0, 0, 0), name: 'gradinata' });
        NL([C.q(...w3(-46, 84, 30), 2.2, .4), C.q(...w3(48, 82, 44), 2.3, 2), C.q(...w3(-40, 78, -50), 1.9, 1.2), C.q(...w3(40, 77, -62), 1.9, 4), C.q(...w3(0, 74, -20), 2, 3)], { cell: 4000, far: 1500 });
      });
      yield;

      /* ============ pezzi di giardino ============ */
      const colonna = (() => { const g = new Geo().add(gB(3.4, .9, 3.4), AVO2, { t: [0, .45, 0] }).add(lathe([[1.5, .9], [1.55, 1.3], [1.15, 1.8], [1.1, 2.4], [.95, 12.6], [1.15, 13]], 14), AVO).add(lathe([[1.1, 13], [1.25, 13.4], [1.1, 13.7], [1.7, 15]], 12), ORO).add(gB(3.5, .7, 3.5), AVO, { t: [0, 15.3, 0] }).add(lathe([[0, 0], [1, 0], [.45, .7], [1.25, 1.7], [1.1, 2.5], [0, 3.3]], 10), ORO, { t: [0, 15.6, 0] }); return tinge2(g.build()); })();
      const cipresso = new Geo().add(gC(.3, .4, 1.4, 6), 0x8a6248, { t: [0, .5, 0] }).add(lathe([[.2, .8], [1.5, 2], [1.75, 4], [1.45, 7.4], [.8, 10.6], [0, 13]], 9), SCURO).add(lathe([[1.55, 2.2], [1.83, 4.2], [1.5, 7.2], [1.1, 8.6]], 9), 0x3f9a58, { r: [0, .35, 0] }).build();
      const tondo = (c, c2, glow = 0) => new Geo().add(sweep([[0, -.3, 0], [.1, 1.8, 0], [0, 3.8, 0]], .3, 6), 0x9a6e50).add(C.blob(2.3, 2, 2, .07), c, { t: [0, 5.2, 0], glow }).add(C.blob(1.5, 5, 1, .08), c2, { t: [.5, 6.5, .5], glow }).build(), alV = tondo(VERDE, VERDE2), alR = tondo(0xe88aa8, 0xf6b4c0), alO = tondo(0xf4b430, 0xffdc70, .3);
      const aiuola = (() => { const g = new Geo(); for (let i = 0; i < 5; i++) g.add(C.blob(.95, i, 1, .1), i % 2 ? VERDE : 0x6cb852, { t: [(i - 2) * 1.35, .45, (i % 2) * .3], s: [1, .75, 1] }); for (let i = 0; i < 12; i++) g.add(C.gI ? C.gI(.27, 0) : gS(.27, 5, 4), [0xf6a0b8, 0xfff0d8, 0xf8c04a][i % 3], { t: [-3 + i * .55, 1.1 + .15 * Math.sin(i * 3), .3 * Math.cos(i * 5)], glow: .1 }); return g.build(); })();
      /* giardino pensile: coppa di marmo, orlo d'oro, chiome che traboccano */
      const pensile = (() => { const g = new Geo().add(lathe([[0, -9], [1.6, -8.4], [2.2, -6.6], [5.4, -4], [8.4, -1.6], [9.2, 0]], 22), AVO).add(gT(9.2, .5, 6, 30), ORO, { r: [PI / 2, 0, 0] }).add(gT(2.3, .4, 5, 16), ORO, { r: [PI / 2, 0, 0], t: [0, -6.6, 0] }).add(gC(8.9, 8.9, .5, 22), VERDE2, { t: [0, .1, 0] }); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; g.add(C.blob(1.7 + .4 * (i % 3), i, 1, .1), i % 2 ? VERDE : 0x6cb852, { t: [Math.cos(a) * 8.3, .3, Math.sin(a) * 8.3], s: [1, .8, 1] }); if (i % 2) for (let k = 1; k < 4; k++) g.add(C.blob(.95 - k * .14, i + k, 1, .1), k % 2 ? 0x6cb852 : VERDE, { t: [Math.cos(a) * (9.5 - k * .2), -k * 1.25, Math.sin(a) * (9.5 - k * .2)] }); } for (const [x, z, k, c] of [[0, 0, 2.9, VERDE], [3.6, 2.4, 2.1, 0xf0a0b6], [-3.4, 2.8, 2, 0x6cb852], [-1, -4, 2.2, 0xf0a0b6]]) g.add(gC(.3, .42, 4, 6), 0x9a6e50, { t: [x, 2, z] }).add(C.blob(k, k * 7, 2, .08), c, { t: [x, 4 + k * .7, z] }); return tinge2(g.build()); })();
      const ALB = 'foliage';

      const puff = (ua, ub, st, x, h, sc = 1) => C.along(ua, ub, st, { x: (j, s) => x + 1.2 * Math.sin(j * 2.3 + s), h: (j, s) => h + .5 * Math.sin(j * 1.7 + s), up: 1, rad: 0, sc: (j, s) => sc * (1 + .22 * Math.sin(j * 3.1 + s * 2)), face: 'road' });
      const lib0 = (l, r = 3.6) => l.filter(q => { const e = new V3().setFromMatrixPosition(q.m), k = q.m.getMaxScaleOnAxis(); for (const y of [.5, 2.6, 5]) { V0.copy(e); V0.y += y; if (!C.clear(V0, r * k, 7)) return false; } return true; });
      /* ============ viale ============ */
      C.section('viale', U('porta', .6), U('g8', .3), 330, () => {
        const M = 0xe2d4c8, pr = (w, d) => [[.5, -.25, M], [1.9, -.25, VERDE2], [w, -.55, M], [w + .2, .5, M], [w + 1.6, .5, M], [w + 1.8, -d, AVO2], [w * .35, -d - 5, LILLA], [-6, -d - 5, LILLA]];
        for (const s of [-1, 1]) fascia(U('porta', .75), U('g8'), s, pr(s < 0 ? 15 : 17, 5), { name: 'giardino', punta: 1, giu: 1 });
        C.inst(colonna, lib0(dentro(U('porta', .75), U('g8'), C.along(U('g1', .1), U('g7', .9), 27, { x: 4.4, h: -.5, up: 1, rad: 1.8 })), 1.8), { name: 'colonne' });
        C.inst(cipresso, lib0(dentro(U('porta', .75), U('g8'), C.along(U('g1', .3), U('g7', .9), 27, { x: 11.5, h: -.6, up: 1, rad: 2, sc: (j, s) => .95 + (j * 5 % 3) * .14, off: 6 })), 1.8), { mat: ALB, name: 'cipressi' });
        C.inst(alR, lib0(dentro(U('porta', .75), U('g8'), C.along(U('g1', .3), U('g7', .9), 54, { x: 9, h: -.6, up: 1, rad: 2.4, off: 20, sc: 1.15 })), 3), { mat: ALB, name: 'alberi in fiore' });
        C.inst(aiuola, dentro(U('porta', .75), U('g8'), C.along(U('g1', .1), U('g7', .9), 27, { x: 4.4, h: -.4, up: 1, rad: 1.6, off: 13, face: 'road' })), { mat: ALB, name: 'aiuole' });
        /* giardini sospesi nel cielo */
        C.inst(pensile, [[-62, 98, 176, 1.7], [-50, 110, 300, 1.4], [-34, 94, 440, 1.9], [122, 108, 150, 1.6], [132, 94, 262, 2], [92, 112, 330, 1.2], [88, 108, 490, 2], [196, 96, 450, 1.8]].map(([x, y, z, k], i) => C.q(...w3(x, y, z), k, i)), { name: 'giardini pensili', cell: 3000, far: 700 });
        NL([[-20, 78, 190, 1.9], [90, 76, 210, 2], [-4, 72, 320, 2], [60, 70, 370, 1.9], [110, 66, 440, 2.1], [178, 60, 400, 1.8]].map(([x, y, z, k], i) => C.q(...w3(x, y, z), k, i * 2)), { cell: 4000, far: 1400 });
      });
      yield;

      /* ============ ponte di nuvole ============ */
      C.section('ponte', U('g8', -.1), U('f1', .2), 380, () => {
        C.inst(nBordo, lib0(puff(U('g8', .2), U('f1', -.1), 11, 6.6, -2.4, 1.35), 2.6), { name: 'bordo di nuvola', cell: 700, far: 300 });
        C.inst(nLunga, C.along(U('g8', .2), U('f1', -.1), 24, { x: 'mid', h: -14, up: 1, ry: PI / 2, sc: 1.55 }), { name: 'corpo del ponte', cell: 700, far: 420 });
        NL([[260, 74, 330, 1.5], [330, 40, 276, 1.7], [446, 30, 210, 1.7], [470, 62, 90, 1.5], [300, 62, 96, .01], [360, 20, -40, 1.6], [150, 30, 10, 1.7], [150, 8, -120, 1.6], [290, 6, -130, 1.3], [250, 96, 170, 1.1]].filter(q => q[3] > .1).map(([x, y, z, k], i) => C.q(...w3(x, y, z), k, i * 1.3)).filter(q => C.clear(new V3().setFromMatrixPosition(q.m), 26 * q.m.getMaxScaleOnAxis(), 12)), { cell: 4000, far: 1200 });
      });
      yield;
      /* giardino d'oro dentro la nuvola: un arco aperto, una stanza di nuvola, alberi d'oro */
      C.section('giardino segreto', U('n2'), U('n7'), 260, () => {
        const k = C.main.kids[1], L = k.len, B = [], M0 = new T.Matrix4(); const a = k.join.ks[k.join.ks.length - 1] + 16, b = k.exit.ks[0] - 16;
        for (let s = a, j = 0; s <= b; s += 7.2, j++) { const e = (s - a) / (b - a), am = Math.sin(e * PI), W = 16.4 + 6 * am, H = 19 + 3 * am; for (let i = 0; i < 8; i++) { const t = (i + (j % 2) * .5 - .2) / 7 * PI; if (t > PI + .1) continue; const c = C.pos(s, -Math.cos(t) * W, Math.sin(t) * H - 1, k); if (!C.clear(c, 6.2, 9)) continue; B.push(C.q(c.x, c.y, c.z, 1.05 + .16 * Math.sin(i * 2 + j), i + j * 2)); } }
        const palla = nuvola([[0, 0, 0, 5]], 2, -.5, [0xe8b0b0, 0xf8d4c4, 0xfff2e2].map(col), .3); for (let s = a + 4, j = 0; s < b - 3; s += 6, j++) for (const x of [-1, 1]) { const c = C.pos(s, x * (11.5 + 2 * (j % 2)), -4.2, k); if (C.clear(new V3(c.x, c.y + 4, c.z), 4.4, 8)) B.push(C.q(c.x, c.y, c.z, .8, j)); } C.inst(palla, B, { name: 'nuvola cava', cell: 900 });
        const ar = new Geo(), A = (R, H, r, c) => ar.add(sweep(Array.from({ length: 15 }, (_, i) => [-Math.cos(i / 14 * PI) * R, -1 + Math.sin(i / 14 * PI) * H, 0]), r, 8), c); A(10, 13.5, 1.2, AVO); A(8.9, 12.3, .42, ORO); A(11.2, 14.7, .42, ORO); ar.add(C.plate(C.star(1.9, .9, 8), .6, .1), ORO, { t: [0, 13.2, .9], glow: .3 }).add(C.plate(C.star(1.9, .9, 8), .6, .1), ORO, { t: [0, 13.2, -1.4], glow: .3 }); C.inst(ar, [a - 7, b + 7].map(s => ({ m: C.frame(s, 0, 0, { path: k, up: 1 }) })), { name: 'arco segreto' });
        const ga = a + 12, gb = b - 12, al = []; for (let s = ga, j = 0; s < gb; s += 9, j++) for (const x of [-1, 1]) al.push({ m: C.frame(s, x * (10.8 + (j % 2)), -.6, { path: k, up: 1, sc: .8 + (j % 3) * .12, ry: j }) }); C.inst(alO, lib0(al, 2), { name: 'alberi d\'oro' });
        C.glow([.3, .5, .7].map(f => ({ p: C.pos(a + (b - a) * f, 0, 11, k), r: 6, c: 0xffd890 })), .16);
      });
      yield;

      /* ============ fiume celeste ============ */
      const portatrice = (() => { const g = new Geo().add(gC(3.4, 4, 3, 12), AVO2, { t: [0, 1.5, 0] }).add(gT(3.5, .35, 5, 20), ORO, { r: [PI / 2, 0, 0], t: [0, 3, 0] }); g.add(rete(24, 6, (u, v) => { const a = u * TAU, R = [2.7, 2.3, 1.9, 1.6, 1.3, 1.5, 1.2][Math.round(v * 6)], f = 1 + .12 * Math.sin(a * 7 + v * 2) * (1 - v); return [-Math.cos(a) * R * f, 3 + v * 10.5, Math.sin(a) * R * f * .85]; }), AVO).add(gS(1.15, 12, 9), 0xf2e6d6, { s: [.9, 1.1, 1], t: [0, 14.9, .1] }).add(gS(1.2, 10, 7), ORO, { s: [1, .8, 1], t: [0, 15.5, -.3] }); for (const s of [-1, 1]) { g.add(sweep([[s * 1.2, 13, 0], [s * 2.4, 11.6, 1.2], [s * 1.3, 11, 3]], k => .6 - .2 * k, 6), AVO); for (let i = 0; i < 6; i++) g.add(penna(7 - i * .6, .95), i % 2 ? 0xe6d3d6 : 0xcdbadc, { r: [0, 0, s * (.45 + i * .26)], t: [s * (.9 + i * .28), 12.6 + i * .3, -1.3 - i * .08] }); } g.add(lathe([[0, 0], [1, .2], [1.5, 1.4], [1, 2.6], [.7, 3], [1.1, 3.5]], 12), ORO, { r: [1.9, 0, 0], t: [0, 11.6, 2.6] }); return tinge2(g.build()); })();
      C.section('fiume', U('n10', -.4), U('a1', .4), 420, () => {
        const q = [[.15, -.2, ORO], [.3, 1.1, ORO], [.9, 1.5, AVO], [2.6, 1.5, AVO], [2.9, 1.1, AVO2], [3.3, -5, LILLA]]; for (const s of [-1, 1]) fascia(U('f1', -.28), U('orlo', .195), s, q.map(([a, b, c]) => [a + .4, b, c]), { name: 'argine' });
        C.inst(nBordo, lib0(puff(U('f1', -.2), U('orlo', .15), 10, 9, -.6, 1.5), 2.6), { name: 'bordo di nuvola', cell: 700, far: 300 });
        C.inst(nLunga, C.along(U('f1', -.2), U('orlo', .05), 24, { x: 'mid', h: -13, up: 1, ry: PI / 2, sc: 1.7 }), { name: 'letto di nuvola', cell: 700, far: 420 });
        const V = [[U('f2', -.5), 1], [U('f3', -.5), 1], [U('f4', -.1), 1], [U('f5', .2), -1], [U('f6', .2), 1]]; C.inst(portatrice, V.map(([u, s]) => fr(u, s * (hw(u) + 6.5), .6, { ry: -s * PI / 2, sc: 1.15 })), { name: 'portatrici d\'acqua', far: 500 });
        C.fall(V.map(([u, s]) => { const P = C.pos(S(u), s * (hw(u) + 1.7), 12.4), F = C.pos(S(u), 0, 12.4).sub(P); return { x: P.x, y: P.y, z: P.z, w: 2, h: 12.6, ry: Math.atan2(F.x, F.z) }; }), { c: 0xe8fbff, c2: 0x6ac8ee, pass: 1 });
        /* arco di marmo sopra il fiume, poi il salto nel vuoto */
        const e = S(U('orlo', .2)), Q = C.pos(e, 0, -.35), D = C.pos(e + 4, 0, -.35).sub(Q), ry = Math.atan2(D.x, D.z), h = C.main.hwAt(S(U('orlo', .1))); C.fall([{ x: Q.x, y: Q.y, z: Q.z, w: h * 2 + 1, h: 105, ry }], { c: 0xe4f8ff, c2: 0x52b4e6, far: 1200, pass: 1 });
        NL([[96, -20, -350, 1.3], [110, -22, -420, 1.3], [480, 6, -330, 1.7], [356, 2, -320, 1.5], [250, -6, -460, 1.6], [180, 4, -320, 1.1]].map(([x, y, z, k], i) => C.q(...w3(x, y, z), k, i * 1.9)), { cell: 4000, far: 1200 });
      });
      yield;

      /* ============ volo fra le isole ============ */
      const isola = (v => { const g = new Geo().add(lathe([[0, -17], [2.4, -14], [4, -10], [8.4, -5.4], [11, -2], [12, 0]], 13), AVO2).add(gC(12.1, 11.6, .9, 26), 0xf0e4d6, { t: [0, .2, 0] }).add(gT(12.1, .4, 5, 30), ORO, { r: [PI / 2, 0, 0], t: [0, .55, 0] }).add(gC(11.2, 11.2, .5, 24), VERDE2, { t: [0, .6, 0] }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.add(gC(.55, .65, 8, 9), AVO, { t: [Math.cos(a) * 6, 4.8, Math.sin(a) * 6] }).add(gC(.95, .6, .8, 9), ORO, { t: [Math.cos(a) * 6, 8.9, Math.sin(a) * 6] }); } g.add(gC(7.2, 7.2, 1, 24), AVO, { t: [0, 9.7, 0] }).add(lathe([[7, 0], [6.6, 2], [5, 4.2], [2.4, 5.6], [0, 6]], 20), ORO, { t: [0, 10.2, 0] }).add(gS(.9, 8, 6), ORO, { t: [0, 16.9, 0] }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3; g.add(C.blob(1.5 + .3 * (i % 3), i, 1, .1), [VERDE, 0xf0a0b6, 0x6cb852][i % 3], { t: [Math.cos(a) * 9.6, 1.6, Math.sin(a) * 9.6] }); } return tinge2(g.build()); })(0);
      C.section('volo', U('f6'), U('h2'), 520, () => {
        const IS = [[U('a1', .2), 44, 2, 1.25], [U('a1', .9), -46, 12, 1.5], [U('a2', .8), 46, -4, 1.6], [U('a3', .5), -50, 6, 1.7], [U('a4', .3), 50, 14, 1.5], [U('a5', .1), -48, -2, 1.5], [U('a5', .9), 44, 8, 1.2]];
        C.inst(isola, IS.map(([u, x, h, k], i) => fr(u, x, h, { sc: k, ry: i })), { name: 'isole', cell: 3000, far: 900 });
        C.inst(pensile, [[U('a2', .2), 58, 34, 1.5], [U('a3'), -66, 38, 1.9], [U('a4', .9), 64, 40, 1.7]].map(([u, x, h, k], i) => fr(u, x, h, { sc: k, ry: i * 2 })), { name: 'giardini pensili', cell: 3000, far: 800 });
        /* fasci di luce: sfumano anche in cima e da lontano, prima finivano con un taglio tondo in mezzo al cielo */
        C.inst(new T.CylinderGeometry(.35, 1, 1, 14, 1, true).translate(0, -.5, 0), [[U('a1', .5), 20], [U('a2', .5), -24], [U('a3', .3), 22], [U('a4', .2), -18], [U('a5', .3), 24]].map(([u, x]) => { const P = C.pos(S(u), x, 230); return C.q(P.x, P.y, P.z, [15, 300, 15], 0, 0xffd088, 0, .22); }), { mat: C.smat('vec3 e=normalize(cameraPosition-vW);float f=pow(abs(dot(normalize(vN),e)),1.6);gl_FragColor=vec4(vC*f*smoothstep(0.,.45,vU.y)*smoothstep(1.,.5,vU.y)*smoothstep(560.,260.,length(cameraPosition-vW))*.1,1.);', {}, { transparent: true, depthWrite: false, blending: T.AdditiveBlending }), pass: 1, order: 5, far: 620, name: 'fasci' });
        NL([[40, -74, -400, 1.6], [-60, -82, -560, 2.2], [-130, -78, -430, 1.6], [-240, -84, -590, 2.2], [-300, -70, -420, 1.5], [-430, -74, -530, 2.2], [-490, -50, -400, 1.8], [-350, -56, -330, 1.5]].map(([x, y, z, k], i) => C.q(...w3(x, y, z), k, i * 2.1)), { cell: 4000, far: 1300 });
      });
      yield;

      /* ============ arpa ============ */
      C.section('arpa', U('a5'), U('t1', .5), 640, () => {
        const a = S(U('h1', -.3)), b = S(U('h4', .62)), D = b - a, X = k => 33 + 3 * Math.sin(k * PI), q = (k, x, h) => C.pos(a + D * k, x, h).toArray(), g = new Geo(), Nk = k => 8 + 46 * Math.pow(1 - k, 1.25) + 9 * Math.sin(k * 5.2);
        /* cornice in piedi sul lato esterno: colonna, collo a onda, cassa */
        g.add(sweep([q(0, X(0), -14), q(0, X(0) + .6, 20), q(0, X(0), 60)], k => 3.1 - .8 * k, 12), AVO); for (const h of [-12, 4, 30, 54]) g.add(gT(3.5, .8, 6, 18), ORO, { r: [PI / 2, 0, 0], t: q(0, X(0) + .2, h) });
        g.add(sweep(Array.from({ length: 25 }, (_, i) => q(i / 24, X(i / 24), Nk(i / 24))), k => 2.9 - 1 * k, 10), ORO); g.add(sweep(Array.from({ length: 25 }, (_, i) => q(i / 24, X(i / 24), -15 + 16 * Math.pow(i / 24, 2))), k => 3.6 - 1.4 * k, 10), AVO); g.add(sweep(Array.from({ length: 25 }, (_, i) => q(i / 24, X(i / 24), -11.6 + 16.8 * Math.pow(i / 24, 2))), .7, 6), ORO);
        /* ricciolo in cima alla colonna */
        g.add(sweep(Array.from({ length: 30 }, (_, i) => { const t = i / 29 * 9.5, r = 11 * (1 - i / 34); return q(-(r * Math.cos(t) - 11) / D * 1 - .002, X(0), 58 + r * Math.sin(t)); }), k => 2.4 - 1.3 * k, 8), ORO);
        for (let i = 1; i < 27; i++) { const k = i / 27, t = Nk(k), c = -14 + 16 * k * k; g.add(sweep([q(k, X(k), c), q(k, X(k), (c + t) / 2), q(k, X(k), t)], .2, 4), i % 7 === 3 ? 0xf08a6a : 0xffe6a0, { glow: .35 }); }
        C.one(g, { name: 'arpa', far: 1200 });
        /* ponticelli d'oro da cui partono e a cui arrivano le corde */
        const po = new Geo(); for (const [u, s] of [[a + 3, 1], [b - 3, -1]]) { const F = (x, h, d = 0) => C.pos(u + d, x, h).toArray(); po.add(sweep(Array.from({ length: 13 }, (_, i) => { const k = i / 6 - 1; return F(k * 31, -3.6 + 6 * Math.pow(k, 12)); }), 2.1, 9), AVO).add(sweep(Array.from({ length: 13 }, (_, i) => { const k = i / 6 - 1; return F(k * 31, -1.9 + 6 * Math.pow(k, 12)); }), .5, 6), ORO); for (const x of [-1, 1]) po.add(gS(2.9, 14, 10), ORO, { t: F(x * 31, 3.4) }); } C.one(po, { name: 'ponticelli' });
        NL([[-500, -46, -200, 2], [-380, -52, -120, 1.8], [-490, -44, -20, 2.1], [-350, -44, 30, 1.7], [-450, -38, 110, 1.9]].map(([x, y, z, k], i) => C.q(...w3(x, y, z), k, i * 2.3)), { cell: 4000, far: 1200 });
      });
      yield;

      /* ============ angioletti con la tromba: fermi, a bordo pista ============ */
      const putto = (() => { const g = new Geo(), sk = 0xf2c4a4, W = 0xf4e8dc; g.add(gC(1.5, 1.8, .7, 14), AVO2, { t: [0, .35, 0] }).add(gC(1.15, 1.25, 2.1, 14), AVO, { t: [0, 1.7, 0] }).add(gT(1.3, .17, 5, 18), ORO, { r: [PI / 2, 0, 0], t: [0, 2.8, 0] }); const B = { an: 'bob', pv: [0, 3, 0], sp: .5, am: .16 };
        g.add(lathe([[0, 2.95], [1.25, 3.1], [1.15, 3.8], [.85, 4.6], [.45, 5.1], [0, 5.2]], 14), W, B).add(gT(.95, .13, 5, 16), ORO, { r: [PI / 2, 0, 0], t: [0, 4.25, 0], ...B }); for (const s of [-1, 1]) g.add(gS(.36, 8, 6), sk, { s: [.8, .6, 1.3], t: [s * .5, 3.1, 1], ...B }).add(sweep([[s * .7, 4.7, .2], [s * 1, 4.6, .9], [s * .3, 5.1, 1.5]], .24, 6), sk, B);
        g.add(gS(1.15, 16, 12), sk, { t: [0, 6.1, .1], ...B }); for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 1 - i / 14 * 1.05, r = Math.sqrt(Math.max(0, 1 - y * y)); g.add(gS(.46, 7, 5), i % 2 ? 0xf0b848 : 0xe0a030, { t: [Math.cos(a) * r * 1.02, 6.3 + y * 1, Math.sin(a) * r * 1.02 - .35], ...B }); } for (const s of [-1, 1]) g.add(gS(.13, 7, 5), 0x3a2a4a, { s: [.8, 1.3, .5], t: [s * .4, 6.15, 1.2], ...B }).add(gS(.22, 7, 5), 0xf09a8c, { s: [1, .7, .4], t: [s * .7, 5.8, 1.05], ...B });
        g.add(gT(.75, .1, 5, 20), ORO, { r: [PI / 2 - .2, 0, 0], t: [0, 7.9, -.2], glow: .6, ...B }); g.add(lathe([[.12, 0], [.13, 2.2], [.25, 2.7], [.8, 3.3], [.85, 3.35]], 12), ORO, { r: [1.25, 0, 0], t: [0, 5.55, 1.15], ...B }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(penna(2.5 - i * .35, .46), i % 2 ? 0xf4e8dc : 0xd8c6e0, { r: [0, 0, s * (1 + i * .36)], t: [s * .45, 4.8 + i * .1, -.85 - i * .05], ...B }); return g.build(); })();
      C.inst(putto, [[U('porta', -.35), -1], [U('g4', .35), 1], [U('n3', .35), 1], [U('t1', .95), 1], [U('t6', -.75), -1], [U('r2', -.3), 1]].map(([u, s]) => fr(u, s * (hw(u) + 3.6), u === U('n3', .35) ? -.5 : -.3, { ry: -s * .5, sc: 1.15 })), { mat: 'creature', name: 'angioletti', far: 260, cell: 3000 });
      /* nuvolette rimbalzanti */
      const nuvoletta = nuvola([[0, 1.5, 0, 1.7], [1.7, 1.1, .1, 1.2], [-1.7, 1.1, -.1, 1.25], [.3, 2.5, -.1, 1.15]], [2, 1], -.42); { const g = new Geo(); for (const s of [-1, 1]) g.add(gS(.2, 8, 6), 0x3a3468, { s: [.8, 1.3, .5], t: [s * .6, 1.8, 1.66] }).add(gS(.28, 8, 6), 0xf49ab0, { s: [1, .6, .4], t: [s * 1.1, 1.35, 1.5] }); g.add(gT(.3, .07, 5, 10), 0x3a3468, { s: [1, .7, 1], r: [0, 0, 0], t: [0, 1.4, 1.7] }); const f = g.build(), m = (a, b) => { const o = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color', 'glow']) { const x = a.attributes[k], y = b.attributes[k], z = new Float32Array(x.array.length + y.array.length); z.set(x.array); z.set(y.array, x.array.length); o.setAttribute(k, new T.BufferAttribute(z, x.itemSize)); } const n = a.attributes.position.count; o.setIndex([...a.index.array, ...Array.from(b.index.array, i => i + n)]); return o; }; C.actor({ name: 'nuvoletta', geo: m(nuvoletta, f), n: NUV.length, r: 2.4, hgt: 2.8, hit: 'bounce', tell: false, at(i, t, o) { o.s = S(NUV[i][0]); o.x = NUV[i][1]; o.h = .1 + .35 * Math.abs(Math.sin(t * 1.3 + i)); } }); }
      yield;

      /* ============ fontana e prati fino al tempio ============ */
      C.section('prati', U('h4', .6), U('spi', .2), 430, () => {
        const M = 0xe2d4c8, pr = w => [[.5, -.25, M], [1.7, -.25, VERDE2], [w, -.6, M], [w + .2, .2, M], [w + 1.3, .2, M], [w + 1.5, -5, AVO2], [w * .3, -9, LILLA], [-6, -9, LILLA]]; for (const s of [-1, 1]) fascia(U('h4', .92), U('t7', .1), s, pr(s < 0 ? 12 : 12), { name: 'prato', punta: 1 });
        const fx = -350, fz = 262, fy = 7.4, g = new Geo().add(lathe([[0, -5], [18, -5], [19.5, -1], [20, 1.4], [18.6, 1.5], [18.4, .4], [0, .2]], 34), AVO).add(gT(19.4, .5, 6, 40), ORO, { r: [PI / 2, 0, 0], t: [0, 1.5, 0] }).add(lathe([[2.6, 0], [2, 1.4], [1.3, 3], [1.5, 6], [6.6, 8], [7, 8.8], [6.3, 8.8], [0, 7.8]], 22), AVO).add(gT(6.8, .3, 5, 26), ORO, { r: [PI / 2, 0, 0], t: [0, 8.8, 0] }).add(lathe([[1.1, 8], [.8, 11], [3, 12.6], [3.2, 13.2], [0, 12.8]], 16), AVO).add(gT(3.1, .22, 5, 18), ORO, { r: [PI / 2, 0, 0], t: [0, 13.2, 0] }).add(C.plate(C.star(2.2, 1, 8), .7, .15), ORO, { t: [0, 16, 0], glow: .2 }).add(gC(.3, .5, 2.6, 8), ORO, { t: [0, 13.6, 0] }); C.one(tinge2(g.build()), { pos: w3(fx, fy, fz), name: 'fontana' });
        C.water({ x: fx + OX, z: fz + OZ, r: 18.5, y: fy + 1, amp: .1, c: 0x9aeaf6, c2: 0x3a9ada }); C.fall(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU; return { x: OX + fx + Math.sin(a) * 6.9, y: fy + 8.7, z: OZ + fz + Math.cos(a) * 6.9, w: 2.6, h: 7.6, ry: a }; }), { c: 0xe8fbff, c2: 0x6ac8ee });
        C.inst(cipresso, dentro(U('h4', .92), U('t7', .1), C.along(U('t1', .9), U('t7', -.1), 24, { x: 7.2, h: -.6, up: 1, rad: 2, sc: (j, s) => .9 + (j * 5 % 3) * .16 })), { mat: ALB, name: 'cipressi' }); C.inst(alR, dentro(U('h4', .92), U('t7', .1), C.along(U('h5', -.2), U('t7', -.2), 48, { x: 7.6, h: -.6, up: 1, rad: 2.4, off: 12, sc: 1.1 })), { mat: ALB, name: 'alberi in fiore' }); C.inst(aiuola, dentro(U('h4', .92), U('t7', .1), C.along(U('h5', -.2), U('t7', -.2), 24, { x: 4, h: -.5, up: 1, rad: 1.6, off: 12, side: 1, face: 'road' })), { mat: ALB, name: 'aiuole' });
        NL([[-350, -24, 262, 1.5], [-350, -26, 170, 1.9], [-240, -24, 170, 1.9], [-200, -22, 60, 1.8], [-270, -20, -20, 1.9], [-220, -18, -100, 1.8], [-170, -12, -190, 1.7]].map(([x, y, z, k], i) => C.q(...w3(x, y, z), k, i * 2.7)), { cell: 4000, far: 1200 });
      });
      yield;

      /* ============ tempio ============ */
      { const g = new Geo(), R = 41, y0 = 22, A = []; g.add(lathe([[0, 14], [34, 14], [45, 19], [47, 20.4], [47, 22], [0, 22]], 44), AVO).add(gT(47, .6, 6, 54), ORO, { r: [PI / 2, 0, 0], t: [0, 22, 0] }); const passa = (x, z, r, a, b) => C.free(x + TX + OX, z + TZ + OZ, r, a, b);
        const ring = (r0, r1, a, b, c) => g.add(lathe([[r0, a], [r1, a], [r1, b], [r0, b], [r0, a]], 44), c);
        for (const [a, b, r] of [[22, 48.4, 2.1], [52.4, 82, 1.9]]) for (let i = 0; i < 16; i++) { const t = (i + .5) / 16 * TAU, x = Math.cos(t) * R, z = Math.sin(t) * R; if (!passa(x, z, r * .8, a + 1, b - 1)) continue; g.add(lathe([[r * 1.5, a], [r * 1.5, a + 1], [r * 1.1, a + 1.8], [r * .88, b - 3], [r * 1.05, b - 2.6]], 11), AVO, { t: [x, 0, z] }).add(lathe([[r, b - 2.6], [r * 1.6, b - .2]], 11), ORO, { t: [x, 0, z] }); }
        ring(R - 3.4, R + 3.6, 48.4, 51.8, AVO); g.add(gT(R + 3.6, .5, 5, 54), ORO, { r: [PI / 2, 0, 0], t: [0, 51.8, 0] }); ring(R - 3.6, R + 4, 82, 88, AVO); ring(R + 3.9, R + 4.5, 84, 86, ORO); g.add(gT(R + 4.4, .7, 5, 54), ORO, { r: [PI / 2, 0, 0], t: [0, 88, 0] });
        const cu = k => [Math.cos(k * PI / 2) * (R - 1), 88 + Math.sin(k * PI / 2) * 36]; g.add(lathe(Array.from({ length: 10 }, (_, i) => cu(i / 9 * .9)), 44), ORO); for (let i = 0; i < 16; i++) { const t = i / 16 * TAU; g.add(sweep(Array.from({ length: 8 }, (_, j) => { const [r, y] = cu(j / 7 * .9); return [Math.cos(t) * (r + .3), y + .3, Math.sin(t) * (r + .3)]; }), .85, 5), AVO); }
        g.add(lathe([[6.6, 122], [6.6, 124], [5, 124], [5, 132], [6.4, 132], [6.4, 133.4], [4, 137], [1, 140], [.6, 146], [0, 150]], 18), AVO).add(gT(6.6, .5, 5, 22), ORO, { r: [PI / 2, 0, 0], t: [0, 133.2, 0] }).add(gS(1.7, 10, 8), ORO, { t: [0, 145, 0] }).add(C.plate(C.star(4.6, 1.9, 8), 1, .2), ORO, { t: [0, 152.5, 0], glow: .2 });
        C.one(tinge2(g.build()), { pos: w3(TX, 0, TZ), name: 'tempio', far: 1700 });
        C.section('sotto il tempio', U('t4'), U('r3'), 420, () => { NL([[TX, -14, TZ, 2.3], [TX + 44, -12, TZ + 20, 1.7], [TX - 40, -12, TZ + 16, 1.8], [TX + 6, -12, TZ + 44, 1.7]].map(([x, y, z, k], i) => C.q(...w3(x, y, z), k, i * 1.4)), { cell: 4000, far: 1400 }); C.beam([{ p: new V3(...w3(TX, 120, TZ)), h: 98, r: 12, c: 0xffd890 }], .22); C.inst(nBordo, lib0(puff(U('spi', -.1), U('r3', .6), 12, 6, -2.6, 1.25), 2.6), { name: 'bordo di nuvola', cell: 700, far: 300 });
          C.inst(colonna, C.along(U('spi', .2), U('spiF', .3), 24, { x: 4.6, h: -3, up: 1, rad: 1.8, side: 1 }), { name: 'colonne' }); C.inst(nLunga, C.along(U('spiF', .2), U('r3', .5), 24, { x: 'mid', h: -13.5, up: 1, ry: PI / 2, sc: 1.5 }), { name: 'corpo del ponte', cell: 700, far: 420 }); C.inst(colonna, C.along(U('spiF', .5), U('r3', .7), 30, { x: 5, h: -3, up: 1, rad: 1.8 }), { name: 'colonne' }); }); }
    }
  });
}
