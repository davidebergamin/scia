/* Scia: luce ed effetti (LUCE). Un solo passaggio finale fa tutto il "disegno": inchiostro dalla profondità, bordo di luce,
   cavità, tono, ombre a retino, bagliore, raggi, velocità, gocce, portale. Le particelle stanno in un atlante disegnato
   una volta sola: 1 chiamata. In tutto gli effetti fanno al massimo 6 chiamate. Nessuna allocazione per fotogramma.
   Guida per chi fa le mappe: API_FX.md */
const FX = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ren, scene, cam, q = 3, half = true, W = 2, H = 2, PR = 1, rt = null, b0, b1, b2, u1, def = null, sunOn = false;
  let shakeQ = 0, stop = 0, kick = 0, kickV = 0, dip = 0, dipV = 0, lurch = 0, lurchV = 0, now = 0, spd = 0, tun = 0, streakA = 0, hz = 0;
  const v = new V3(), w = new V3(), z = new V3(), y3 = new V3(), F = newFrame(), camV = new V3(), camO = new V3(), sun = new V3(0, 1, 0), cc = new THREE.Color(), UPV = new V3(0, 1, 0);
  const U = x => ({ value: x }), rnd = Math.random, OUT = '\n#include <colorspace_fragment>\n', PI2 = Math.PI * 2;
  /* colore premoltiplicato; l'alfa del fotogramma fa da maschera: dove c'è un effetto l'inchiostro non si disegna sopra */
  const PRE = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  const NOR = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
  const inst = (attrs, n, mat, order, geo) => {
    const g = new THREE.InstancedBufferGeometry(); if (geo) { g.setAttribute('position', geo.attributes.position); if (geo.index) g.setIndex(geo.index); } else { g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); }
    const A = {}; for (const k in attrs) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * attrs[k]), attrs[k]); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); A[k] = a; }
    g.instanceCount = n; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return { m, g, A, n };
  };

  /* ---------- atlante 8x4: R = chiaro/scuro a gradini, G = cuore bianco, B = contorno a china, A = sagoma ---------- */
  /* punto dello schermo da tenere pulito: la strada davanti al rider (x, y in ndc, proporzione, trasparenza residua) */
  const FOC = U(new THREE.Vector4(0, 0, 1, .3));
  const SH = { punto: 0, fumo: 1, stella: 2, scheggia: 3, coriandolo: 4, scintilla: 5, fiamma: 6, colpo: 7, goccia: 8, schizzo: 9, bolla: 10, foglia: 11, neve: 12, fulmine: 13, schiuma: 14, arco: 15, croce: 16, rombo: 17, petalo: 18, brace: 19, saetta: 20, spora: 21, pioggia: 22, corona: 23, cenere: 24, lampo: 25, nota: 26, cuore: 27, nuvola: 28, freccia: 29, cristallo: 30, anello: 31 };
  function atlas() {
    const S = 128, c = document.createElement('canvas'); c.width = S * 8; c.height = S * 4; const g = c.getContext('2d'), L = '#ff0000', M_ = '#9c0000', D = '#4a0000', C = '#ffff00', I = '#0000ff'; g.lineJoin = g.lineCap = 'round';
    const at = (i, f) => { g.save(); g.translate((i % 8) * S + 64, (i >> 3) * S + 64); g.beginPath(); g.rect(-63, -63, 126, 126); g.clip(); f(); g.restore(); };
    const poly = (P, col, ink) => { g.beginPath(); for (let i = 0; i < P.length; i += 2) i ? g.lineTo(P[i], P[i + 1]) : g.moveTo(P[i], P[i + 1]); g.closePath(); if (ink) { g.lineWidth = ink; g.strokeStyle = I; g.stroke(); } g.fillStyle = col; g.fill(); };
    const star = (n, r, k, a0 = 0, jit = 0) => { const P = []; for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, q = (i % 2 ? r * k : r) * (1 + (jit ? jit * Math.sin(i * 7.3) : 0)); P.push(Math.cos(a) * q, Math.sin(a) * q); } return P; };
    const el = (x, y, a, b, col, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fillStyle = col; g.fill(); }, soft = (r0, r1, a, b) => { const q = g.createRadialGradient(0, 0, r0, 0, 0, r1); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(-64, -64, 128, 128); };
    const puffs = (P, ink) => { for (const [x, y, r] of P) el(x, y, r + ink, r + ink, I); for (const [x, y, r] of P) el(x, y, r, r, D); for (const [x, y, r] of P) el(x + r * .1, y - r * .14, r * .86, r * .84, M_); for (const [x, y, r] of P) el(x + r * .16, y - r * .3, r * .62, r * .56, L); };
    at(0, () => { el(0, 0, 50, 50, L); el(7, 8, 38, 36, M_); el(2, 0, 40, 38, L); el(-12, -14, 14, 11, C, -.6); });
    at(1, () => puffs([[-22, 14, 26], [20, 18, 27], [-10, -16, 28], [22, -14, 24], [0, 6, 30]], 4));
    at(2, () => { poly(star(4, 58, .26, -Math.PI / 2), L, 7); poly(star(4, 38, .3, -Math.PI / 2), C); });
    at(3, () => { poly([-40, 38, 6, -50, 44, 30], M_, 6); poly([-40, 38, 6, -50, 2, 26], L); poly([-8, 0, 6, -36, 5, 10], C); });
    at(4, () => { poly([-44, -28, 44, -28, 44, 28, -44, 28], L); poly([-44, 6, 44, 6, 44, 28, -44, 28], M_); });
    at(5, () => { poly([-60, 0, 14, -15, 58, 0, 14, 15], L); poly([-30, 0, 18, -7, 48, 0, 18, 7], C); });
    at(6, () => { for (const [k, col] of [[1, M_], [.78, L], [.5, C]]) { g.fillStyle = col; g.beginPath(); g.moveTo(-60 * k + 10, 0); g.bezierCurveTo(-10 * k, -14 * k, 2, -46 * k, 32, -36 * k); g.bezierCurveTo(66 * (.6 + .4 * k), -20 * k, 66 * (.6 + .4 * k), 20 * k, 32, 36 * k); g.bezierCurveTo(2, 46 * k, -10 * k, 14 * k, -60 * k + 10, 0); g.fill(); } });
    at(7, () => { poly(star(11, 55, .56, .1, .16), M_, 10); poly(star(11, 46, .54, .1, .16), L); poly(star(9, 28, .55, .4, .14), C); });
    at(8, () => { g.beginPath(); g.moveTo(-52, 0); g.quadraticCurveTo(-6, -8, 10, -27); g.arc(26, 0, 27, -2.2, 2.2); g.quadraticCurveTo(-6, 8, -52, 0); g.closePath(); g.lineWidth = 5; g.strokeStyle = I; g.stroke(); g.fillStyle = L; g.fill(); el(26, 9, 19, 10, M_); el(32, -9, 8, 6, C); });
    at(9, () => { for (const [x, h, b] of [[-34, 46, -16], [-14, 92, -7], [12, 104, 8], [34, 58, 18]]) for (const [k, col] of [[1, L], [.6, C]]) { g.fillStyle = col; g.beginPath(); g.moveTo(x * .5 - 12 * k, 56); g.quadraticCurveTo(x - 9 * k, 56 - h * .5, x + b, 58 - h * (.6 + .4 * k)); g.quadraticCurveTo(x + 11 * k, 56 - h * .4, x * .5 + 13 * k, 56); g.fill(); el(x + b * 1.5, 50 - h * .98, 5 * k, 6 * k, col); } });
    at(10, () => { g.lineWidth = 7; g.strokeStyle = L; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.stroke(); g.globalAlpha = .16; el(0, 0, 50, 50, L); g.globalAlpha = 1; g.lineWidth = 9; g.strokeStyle = C; g.beginPath(); g.arc(0, 0, 36, 3.5, 4.6); g.stroke(); el(22, 24, 5, 5, C); });
    at(11, () => { g.beginPath(); g.moveTo(-54, 6); g.quadraticCurveTo(-10, -46, 54, -4); g.quadraticCurveTo(0, 40, -54, 6); g.lineWidth = 5; g.strokeStyle = I; g.stroke(); g.fillStyle = L; g.fill(); g.beginPath(); g.moveTo(-54, 6); g.quadraticCurveTo(0, -4, 54, -4); g.quadraticCurveTo(0, 40, -54, 6); g.fillStyle = M_; g.fill(); });
    at(12, () => { g.lineWidth = 9; g.strokeStyle = C; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -52); g.moveTo(-14, -42); g.lineTo(0, -28); g.lineTo(14, -42); g.stroke(); g.restore(); } });
    at(13, () => { const P = [-60, -6, -30, -20, -22, 6, 8, -16, 14, 12, 60, -2, 16, 24, 6, 0, -24, 20, -34, -4]; poly(P, L, 10); poly(P, C); });
    at(14, () => { for (let i = 0; i < 9; i++) { const a = i * 2.39, r = 10 + i * 4.6; el(Math.cos(a) * r, Math.sin(a) * r, 15 - i, 15 - i, i % 3 ? L : C); } g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 6; i++) { const a = i * 2.1 + 1, r = 12 + i * 5; el(Math.cos(a) * r, Math.sin(a) * r, 6, 6, '#000'); } });
    at(15, () => { g.beginPath(); g.arc(-30, 0, 76, -.95, .95); g.arc(-58, 0, 82, .78, -.78, true); g.closePath(); g.fillStyle = L; g.fill(); g.beginPath(); g.arc(-32, 0, 76, -.6, .6); g.arc(-46, 0, 82, .5, -.5, true); g.closePath(); g.fillStyle = C; g.fill(); });
    at(16, () => { poly(star(4, 60, .13), L); poly(star(4, 34, .2, .785), M_); poly(star(4, 40, .16), C); });
    at(17, () => { poly([-60, 0, 0, -26, 60, 0, 0, 26], M_); poly([-46, 0, 0, -18, 46, 0, 0, 18], L); poly([-28, 0, 0, -10, 28, 0, 0, 10], C); });
    at(18, () => { g.beginPath(); g.moveTo(-46, 0); g.bezierCurveTo(-30, -44, 36, -40, 48, -12); g.lineTo(36, 0); g.lineTo(48, 12); g.bezierCurveTo(36, 40, -30, 44, -46, 0); g.fillStyle = L; g.fill(); g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(0, 6, 36, 0); g.lineTo(48, 12); g.bezierCurveTo(36, 40, -30, 44, -46, 0); g.fillStyle = M_; g.fill(); });
    at(19, () => { soft(6, 58, 'rgba(255,0,0,.75)', 'rgba(255,0,0,0)'); poly([-20, 4, -4, -22, 20, -8, 14, 18, -8, 20], L); poly([-9, 3, 0, -11, 10, -3, 5, 9], C); });
    at(20, () => { poly([-8, -60, -30, 6, -6, 4, -18, 60, 30, -12, 6, -8, 22, -60], L, 9); poly([0, -50, -18, 0, 2, -2, -6, 34, 18, -8, 0, -4, 12, -50], C); });
    at(21, () => { soft(2, 56, 'rgba(255,0,0,.55)', 'rgba(255,0,0,0)'); g.lineWidth = 3; g.strokeStyle = L; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * .7) * 34, Math.sin(i * .7) * 34); g.stroke(); el(Math.cos(i * .7) * 36, Math.sin(i * .7) * 36, 4, 4, C); } el(0, 0, 11, 11, C); });
    at(22, () => { const q = g.createLinearGradient(-62, 0, 62, 0); q.addColorStop(0, 'rgba(255,0,0,0)'); q.addColorStop(.8, 'rgba(255,255,0,1)'); q.addColorStop(1, 'rgba(255,255,0,.6)'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 60, 13, 0, 0, 7); g.fill(); });
    at(23, () => { const P = []; for (let i = 0; i < 7; i++) { const x = -54 + i * 18; P.push(x, i % 2 ? 6 : -34 - 18 * Math.sin(i * 1.05)); } P.push(40, 50, -40, 50); poly(P, L, 6); poly([-30, 46, -36, 2, -18, 20, 0, -30, 18, 20, 36, 2, 30, 46], C); });
    at(24, () => { poly([-34, 8, -12, -26, 16, -18, 36, 6, 10, 28, -16, 22], M_); poly([-20, 4, -6, -16, 12, -10, 18, 6, 2, 12], L); });
    at(25, () => { soft(0, 62, 'rgba(255,120,0,.8)', 'rgba(255,0,0,0)'); poly(star(8, 60, .1), C); });
    at(26, () => { el(-14, 34, 19, 14, L, -.4); g.lineWidth = 8; g.strokeStyle = L; g.beginPath(); g.moveTo(2, 30); g.lineTo(2, -44); g.quadraticCurveTo(12, -20, 32, -14); g.stroke(); el(-17, 30, 8, 5, C); });
    at(27, () => { g.beginPath(); g.moveTo(0, 48); g.bezierCurveTo(-70, -4, -44, -56, 0, -22); g.bezierCurveTo(44, -56, 70, -4, 0, 48); g.lineWidth = 7; g.strokeStyle = I; g.stroke(); g.fillStyle = L; g.fill(); el(-20, -18, 9, 7, C, -.6); });
    at(28, () => { soft(10, 62, 'rgba(255,0,0,.75)', 'rgba(255,0,0,0)'); g.globalCompositeOperation = 'source-atop'; });
    at(29, () => { poly([-40, -44, 12, 0, -40, 44, -6, 44, 46, 0, -6, -44], L, 6); poly([-22, -34, 20, 0, -22, 34, -10, 34, 34, 0, -10, -34], C); });
    at(30, () => { poly([-56, 0, -20, -24, 44, -12, 58, 0, 44, 12, -20, 24], M_, 5); poly([-56, 0, -20, -24, 44, -12, 58, 0], L); poly([-30, -6, -14, -16, 30, -8, 20, -3], C); });
    at(31, () => { g.lineWidth = 9; g.strokeStyle = L; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.stroke(); g.lineWidth = 3; g.strokeStyle = C; g.stroke(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 2; return t;
  }
  let AT = null;

  /* ---------- particelle ---------- */
  /* per forma: [modo 0 gira | 1 allineata alla velocità | 2 dritta | 3 svolazza, additività, allungamento, aria (freno), crescita, larghezza] */
  const KD = []; { const d = (k, a) => KD[SH[k]] = a; for (let i = 0; i < 32; i++) KD[i] = [0, 0, 0, 0, 0, 1];
    d('punto', [1, .35, .010, 0, 0, 1]); d('fumo', [2, 0, 0, 2.6, 1, 1]); d('stella', [0, .25, 0, 1.2, 0, 1]); d('scheggia', [0, 0, 0, 0, 0, 1]); d('coriandolo', [3, 0, 0, 1.6, 0, .8]); d('scintilla', [1, .12, .030, 0, 0, .5]); d('fiamma', [1, .3, .012, 0, 0, .7]); d('colpo', [2, 0, 0, 3, 2, 1]);
    d('goccia', [1, .1, .008, 0, 0, .8]); d('schizzo', [2, .25, 0, 1, 1, 1]); d('bolla', [2, .5, 0, 1.4, 0, 1]); d('foglia', [3, 0, 0, 1.4, 0, 1]); d('neve', [0, .5, 0, 1, 0, 1]); d('fulmine', [1, .2, .02, 0, 0, .9]); d('schiuma', [2, .1, 0, 2, 1, 1]); d('arco', [1, .3, 0, 1.5, 1, 1]); d('croce', [0, .35, 0, 1.5, 0, 1]); d('rombo', [1, .3, .004, 0, 0, 1]);
    d('petalo', [3, 0, 0, 1.4, 0, 1]); d('brace', [0, .8, 0, .8, 0, 1]); d('saetta', [2, .15, 0, 1, 0, 1]); d('spora', [0, .8, 0, .8, 0, 1]); d('pioggia', [1, .5, .02, 0, 0, .3]); d('corona', [2, .1, 0, 1, 1, 1]); d('cenere', [3, 0, 0, .8, 0, 1]); d('lampo', [2, .6, 0, 2, 2, 1]); d('nota', [2, 0, 0, 1, 0, 1]); d('cuore', [2, 0, 0, 1, 0, 1]); d('nuvola', [2, 0, 0, .6, 1, 1]); d('freccia', [1, .5, 0, 1, 0, 1]); d('cristallo', [1, .2, .004, 0, 0, .8]); d('anello', [2, .6, 0, 2, 2, 1]); }
  /* misura massima a schermo (metà altezza, in frazione): 5% per tutto, un po' di più per i pochi disegni protagonisti */
  const CAP = new Float32Array(32).fill(.05); for (const [k, x] of [['fumo', .062], ['colpo', .125], ['lampo', .1], ['saetta', .16], ['corona', .1], ['schizzo', .075], ['nuvola', .3], ['punto', .011], ['goccia', .036], ['bolla', .034], ['croce', .04], ['stella', .042], ['scintilla', .05], ['schiuma', .05], ['arco', .055], ['brace', .03]]) CAP[SH[k]] = x;
  /* limite globale: un serbatoio di gettoni. Chi conta poco (scintille, fumo, gocce) si ferma prima di chi conta (colpi, raccolte) */
  let bud = 60; const LOW = new Float32Array(32); for (const k of ['punto', 'fumo', 'scintilla', 'goccia', 'schiuma', 'bolla', 'brace', 'fiamma', 'scheggia', 'pioggia', 'croce', 'polvere']) if (SH[k] != null) LOW[SH[k]] = 26; LOW[SH.punto] = LOW[SH.fumo] = 38;
  const M = 520; let P, ph = 0, hot = 0; const vel = new Float32Array(M * 3), life = new Float32Array(M), mx = new Float32Array(M), gr = new Float32Array(M), s0 = new Float32Array(M), kd = new Uint8Array(M);
  const parts = {
    emit(x, y, zz, vx, vy, vz, c, s, l, grav = 0, kind = 0) {
      if (bud < LOW[kind] || bud < 1) return; bud--; const i = ph, D = KD[kind] || KD[0]; ph = (ph + 1) % M; const a = P.A.iP.array, C = P.A.iC.array, K = P.A.iK.array, B = P.A.iB.array; a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = zz; vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
      cc.set(c); C[i * 4] = cc.r; C[i * 4 + 1] = cc.g; C[i * 4 + 2] = cc.b; C[i * 4 + 3] = 1; s0[i] = s; life[i] = mx[i] = l; gr[i] = grav; kd[i] = kind; K[i * 4 + 1] = kind; K[i * 4 + 2] = rnd() * 6.283; K[i * 4 + 3] = D[0]; B[i * 4] = D[1]; B[i * 4 + 1] = D[2]; B[i * 4 + 2] = D[5]; B[i * 4 + 3] = CAP[kind]; hot = Math.max(hot, l);
    },
    burst(p, n, c, sp, s, l, grav, base, kind = 0) { const A = Array.isArray(c); n = Math.ceil(Math.min(n, 26) * .55); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, b = rnd() * 2 - 1, r = Math.sqrt(1 - b * b), k = sp * (.4 + rnd() * .6); this.emit(p.x, p.y, p.z, Math.cos(a) * r * k + (base ? base.x : 0), Math.abs(b) * k + (base ? base.y : 0), Math.sin(a) * r * k + (base ? base.z : 0), A ? c[i % c.length] : c, s * (.6 + rnd() * .8), l * (.5 + rnd() * .5), grav, kind); } },
    update(dt) {
      bud = Math.min(64, bud + dt * 150); if (hot <= 0) { P.m.visible = false; return; } hot -= dt; P.m.visible = true; const a = P.A.iP.array, C = P.A.iC.array, K = P.A.iK.array, V = P.A.iV.array; let top = 0;
      for (let i = 0; i < M; i++) {
        const o = i * 4; if (life[i] <= 0) { K[o] = 0; continue; } top = i + 1; life[i] -= dt; const D = KD[kd[i]] || KD[0], k = Math.max(0, life[i] / mx[i]), j = i * 3, g = D[4]; vel[j + 1] -= gr[i] * dt; if (D[3]) { const d = Math.exp(-D[3] * dt); vel[j] *= d; vel[j + 1] *= d; vel[j + 2] *= d; }
        for (let e = 0; e < 3; e++) { a[j + e] += vel[j + e] * dt; V[j + e] = vel[j + e]; }
        /* 0 si restringe, 1 si gonfia e sparisce, 2 scatta subito alla misura piena (fumetto) */
        const u = 1 - k; K[o] = life[i] <= 0 ? 0 : s0[i] * (g === 1 ? .6 + 1.3 * (1 - k * k) : g === 2 ? 1 - Math.exp(-u * 11) * Math.cos(u * 15) * .8 : Math.min(1, u * 9 + .35) * (.25 + .75 * Math.sqrt(k))); C[o + 3] = g === 1 ? Math.min(.92, k * 1.7) * .72 : g === 2 ? Math.min(1, k * 4) : Math.min(1, k * 3);
      }
      P.g.instanceCount = Math.max(1, top); for (const n in P.A) P.A[n].needsUpdate = true;
    }
  };
  const GA = 'vec4 x=texture2D(at,q);vec3 k=c.rgb*mix(.5,1.12,smoothstep(.2,1.,x.r));k=mix(k,vec3(.9)+c.rgb*.3,x.g);k=mix(k,c.rgb*c.rgb*.16+c.rgb*.05,x.b);float a=x.a*c.a;if(a<.012)discard;gl_FragColor=vec4(k*a,a*(1.-ad));' + OUT;
  const CELL = 'vec2 cell(float k,vec2 p){return (vec2(mod(k,8.),floor(k/8.))+.5+vec2(p.x,-p.y)*.488)/vec2(8.,4.);}';
  const partMat = () => new THREE.ShaderMaterial({
    ...PRE, uniforms: { cv: U(camV), t: U(0), at: U(AT), ctr: FOC },
    vertexShader: `attribute vec3 iP,iV;attribute vec4 iC,iK,iB;uniform vec4 ctr;uniform vec3 cv;uniform float t;varying vec4 c;varying vec2 q;varying float ad;${CELL}
void main(){c=iC;ad=iB.x;vec2 p=position.xy;float sd=iK.z,md=iK.w;q=cell(iK.y,p);vec4 m=viewMatrix*vec4(iP,1.);if(iK.x<=0.||m.z>-.7){gl_Position=vec4(2.,2.,2.,1.);return;}float s=min(iK.x*.6,iB.w*2.*-m.z/projectionMatrix[1][1]);
if(md>.5&&md<1.5){vec3 r=mat3(viewMatrix)*(iV-cv);vec2 d=r.xy-m.xy*r.z/m.z;float sp=length(d);float len=min(sp*iB.y,min(2.4,-m.z*.16));vec2 ax=sp>.01?d/sp:vec2(1.,0.);m.xy+=ax*p.x*(s+len*.5)+vec2(-ax.y,ax.x)*p.y*s*iB.z;}
else{float a=md>1.5&&md<2.5?(sd-3.14)*.16:sd+t*(1.5+sd*.6)*(sd>3.14?1.:-1.);vec2 l=vec2(p.x,p.y*iB.z);if(md>2.5)l.y*=.2+.8*abs(sin(t*7.+sd*3.));float cs=cos(a),sn=sin(a);m.xy+=vec2(l.x*cs-l.y*sn,l.x*sn+l.y*cs)*s;}
c.a*=smoothstep(2.4,4.8+max(0.,s-1.)*3.,-m.z);gl_Position=projectionMatrix*m;vec2 fo=(gl_Position.xy/gl_Position.w-ctr.xy)*vec2(ctr.z,1.);c.a*=mix(ctr.w,1.,smoothstep(.10,.34,length(fo)));}`,
    fragmentShader: `uniform sampler2D at;varying vec4 c;varying vec2 q;varying float ad;void main(){${GA}}`
  });

  /* ---------- tempo: neve, pioggia, braci... una scatola di particelle che segue la camera, tutta nello shader ---------- */
  /* [forma, colore, colore2, misura, vel x,y,z, svolazzo, allungamento, additività, massimo] */
  const WX = {
    neve: ['neve', 0xffffff, 0xd8ecff, .16, .8, -2.6, .5, 1.1, .010, .3, 300], bufera: ['neve', 0xffffff, 0xe4f2ff, .17, 9, -4, 4, .8, .014, .3, 420], pioggia: ['pioggia', 0xbfe4ff, 0xffffff, .20, 2, -30, 1, 0, .026, .35, 420], braci: ['brace', 0xff8a2c, 0xffd060, .24, .8, 3.4, .6, 1.6, .012, .85, 200], cenere: ['cenere', 0x8a8088, 0xcfc4c0, .15, .6, -1.1, .4, 1.6, .004, 0, 220],
    spore: ['spora', 0x9dffb0, 0xf4ff9a, .30, .3, .5, .3, 1.8, .002, .8, 170], bolle: ['bolla', 0xbff4ff, 0xffffff, .28, .1, 1.9, .1, .8, .001, .5, 170], foglie: ['foglia', 0x7cc84a, 0xf2b23c, .30, 1.8, -1.7, .8, 2.2, .002, 0, 110], petali: ['petalo', 0xff9ec4, 0xfff0f6, .24, 1.5, -1.3, .8, 2, .002, 0, 170], polvere: ['spora', 0xffe6b0, 0xffffff, .13, .4, .15, .3, 1.2, .003, .7, 170],
    lucciole: ['spora', 0xd8ff6a, 0x7dffd8, .2, .2, .2, .2, 2.4, .001, .95, 120], stelline: ['croce', 0xfff0b0, 0xbfd8ff, .28, 0, -.4, 0, 1, .004, .9, 170], coriandoli: ['coriandolo', 0xff5fa2, 0x5fe0ff, .20, .6, -2.2, .5, 1.8, .002, 0, 220]
  };
  const WM = 420; let X; const wx = { k: '', n: 0, a: 0, nk: '', nn: 0, man: false, off: new V3(), v: new V3(), D: null };
  function weatherMesh() {
    X = inst({ iR: 4 }, WM, new THREE.ShaderMaterial({
      ...PRE, uniforms: { at: U(AT), C: U(new V3()), O: U(new V3()), B: U(new V3(42, 26, 42)), rv: U(new V3()), t: U(0), k: U(0), s: U(.2), fl: U(1), L: U(.01), ad: U(0), al: U(0), a: U(new THREE.Color()), b: U(new THREE.Color()), th: U(1) },
      vertexShader: `attribute vec4 iR;uniform vec3 C,O,B,rv,a,b;uniform float t,k,s,fl,L,al,th;varying vec4 c;varying vec2 q;${CELL}
void main(){vec2 p=position.xy;q=cell(k,p);vec3 f=fract(iR.xyz+O)-.5;vec3 P=C+f*B;float h=iR.w*6.283;P+=vec3(sin(t*1.1+h),sin(t*.8+h*2.)*.5,cos(t*.9+h*3.))*fl*.6;vec4 m=viewMatrix*vec4(P,1.);
c=vec4(mix(a,b,step(.55,fract(iR.w*7.))),al*smoothstep(.5,.36,max(abs(f.x),abs(f.z)))*smoothstep(2.4,6.,-m.z));if(c.a<.01||m.z>-1.){gl_Position=vec4(2.,2.,2.,1.);return;}
float z=min(s*(.55+fract(iR.w*13.)*.9),-m.z*.034/projectionMatrix[1][1]);vec3 r=mat3(viewMatrix)*rv;vec2 d=r.xy-m.xy*r.z/m.z;float sp=length(d),len=min(sp*L,1.6);float an=h+t*(1.+fl)*(iR.w-.5)*2.;vec2 ax=sp*L>z*.6?d/sp:vec2(cos(an),sin(an));float y=z*th;if(fl>1.5)y*=.35+.65*abs(sin(t*3.+h));m.xy+=ax*p.x*(z+len*.5)+vec2(-ax.y,ax.x)*p.y*y;gl_Position=projectionMatrix*m;}`,
      fragmentShader: `uniform sampler2D at;uniform float ad;varying vec4 c;varying vec2 q;void main(){${GA}}`
    }), 5.5); const A = X.A.iR.array; for (let i = 0; i < A.length; i++) A[i] = rnd(); X.A.iR.setUsage(THREE.StaticDrawUsage); X.A.iR.needsUpdate = true; X.m.visible = false;
  }
  function weather(dt) {
    const u = X.m.material.uniforms, same = wx.nk === wx.k; wx.a = damp(wx.a, same && wx.k ? 1 : 0, same ? 1.5 : 5, dt); if (!same && wx.a < .04) { wx.k = wx.nk; wx.D = WX[wx.k] || null; wx.a = 0; const D = wx.D; if (D) { u.k.value = SH[D[0]]; u.a.value.set(D[1]); u.b.value.set(D[2]); u.s.value = D[3]; wx.v.set(D[4], D[5], D[6]); u.fl.value = D[7]; u.L.value = D[8]; u.ad.value = D[9]; u.th.value = D[0] === 'pioggia' ? .12 : 1; } }
    wx.n = damp(wx.n, wx.nn, 2, dt); if (!(X.m.visible = !!wx.D && wx.a > .02 && wx.n > .02)) return; const B = u.B.value, O = wx.off; cam.getWorldDirection(z); u.C.value.copy(cam.position).addScaledVector(z, 15);
    O.x += wx.v.x * dt / B.x; O.y += wx.v.y * dt / B.y; O.z += wx.v.z * dt / B.z; const c = u.C.value, fr = x => x - Math.floor(x); u.O.value.set(fr(O.x - c.x / B.x), fr(O.y - c.y / B.y), fr(O.z - c.z / B.z)); u.rv.value.copy(wx.v).sub(camV); u.t.value = now % 600; u.al.value = wx.a * (wx.D[9] > .2 ? .85 : 1); X.g.instanceCount = Math.max(1, Math.round(wx.D[10] * Math.min(1.4, wx.n) * (q < 2 ? .45 : q < 3 ? .7 : 1)));
  }

  /* ---------- anelli: st 0 onda, 1 polvere a nuvolette, 2 schiuma, 3 raggi a fumetto, 4 elettrico, 5 cerchio magico, 6 fili di vento (sottili e affusolati) ---------- */
  const RN = 26, RS = []; let R, rh = 0; const RST = { onda: 0, polvere: 1, schiuma: 2, raggi: 3, elettrico: 4, magico: 5, linee: 6 };
  function ring(p, ax, ay, col, o = {}) { const r = RS[rh]; rh = (rh + 1) % RN; r.p.copy(p); r.x.copy(ax); r.y.copy(ay); o.v ? r.v.copy(o.v) : r.v.set(0, 0, 0); r.r0 = o.r0 ?? .4; r.r1 = o.r1 ?? 4; r.l = r.m = o.life ?? .45; r.d = o.delay || 0; r.a = o.a ?? .9; r.th = o.th ?? .22; r.st = o.st == null ? 0 : typeof o.st === 'string' ? RST[o.st] || 0 : o.st; r.sd = rnd() * 60 | 0; cc.set(col); r.c.setRGB(cc.r, cc.g, cc.b); }
  function rings(dt) {
    const A = R.A; let on = false; for (let i = 0; i < RN; i++) {
      const r = RS[i]; if (r.d > 0) { r.d -= dt; r.p.addScaledVector(r.v, dt); A.iC.array[i * 4 + 3] = 0; on = true; continue; } r.l -= dt; if (r.l <= 0) { A.iC.array[i * 4 + 3] = 0; continue; } on = true;
      const k = 1 - r.l / r.m, e = 1 - Math.pow(1 - k, 3), s = r.r0 + (r.r1 - r.r0) * e; r.p.addScaledVector(r.v, dt); r.p.toArray(A.iP.array, i * 3); v.copy(r.x).multiplyScalar(s).toArray(A.iX.array, i * 3); v.copy(r.y).multiplyScalar(s).toArray(A.iY.array, i * 3); r.c.toArray(A.iC.array, i * 4); A.iC.array[i * 4 + 3] = r.a * (1 - k * k); const T = A.iT.array, j = i * 4; T[j] = r.th * (1 - k * .75); T[j + 1] = r.st; T[j + 2] = k; T[j + 3] = r.sd;
    } R.m.visible = on; if (on) for (const n in A) A[n].needsUpdate = true;
  }

  /* ---------- cupole: 0 onda d'urto a esagoni, 1 aura da supernova, 2 bolla che scoppia ---------- */
  const DN = 8, DS = []; let Dm, dh = 0;
  function dome(p, col, o = {}) { const d = DS[dh]; dh = (dh + 1) % DN; d.f = o.follow || null; d.p.copy(p); o.v ? d.v.copy(o.v) : d.v.set(0, 0, 0); d.r0 = o.r0 ?? .5; d.r1 = o.r1 ?? 8; d.l = d.m = o.life ?? .5; d.a = o.a ?? .8; d.st = o.st || 0; cc.set(col); d.c.setRGB(cc.r, cc.g, cc.b); return d; }
  function domes(dt) {
    const A = Dm.A; let n = 0; for (const d of DS) { if (d.l <= 0) continue; d.l -= dt; if (d.l <= 0) { d.f = null; continue; } d.f ? d.p.copy(d.f.w).addScaledVector(d.f.u, .75) : d.p.addScaledVector(d.v, dt); const k = 1 - d.l / d.m, s = d.r0 + (d.r1 - d.r0) * (1 - Math.pow(1 - k, 3)); d.p.toArray(A.iP.array, n * 4); A.iP.array[n * 4 + 3] = s; d.c.toArray(A.iC.array, n * 4); A.iC.array[n * 4 + 3] = d.a * (d.st === 1 ? 1 : 1 - k * k); A.iS.array[n * 2] = d.st; A.iS.array[n * 2 + 1] = k; n++; }
    Dm.g.instanceCount = n; if (!(Dm.m.visible = n > 0)) return; Dm.m.material.uniforms.t.value = now % 600; for (const k in A) A[k].needsUpdate = true;
  }

  /* ---------- scie d'aria nel mondo: ferme nello spazio, è la camera che ci passa in mezzo. In volo diventano nastri di vento ---------- */
  const WN = 60, GN = 44, SN = WN + GN; let S, pal3 = [new THREE.Color(1, 1, 1), new THREE.Color(1, 1, 1), new THREE.Color(1, 1, 1)];
  function spawnS(i, me, far) {
    const A = S.A, s = me.s + (far ? 55 + rnd() * 95 : 5 + rnd() * 140); me.path.at(s, F); const ground = i >= WN && mode === 'strada';
    if (ground) { const hw = Math.max(.5, me.path.hwAt ? me.path.hwAt(s) : 5) - .6, x = (rnd() * 2 - 1) * hw; let g = 0; try { g = me.path.hole(s) ? -9 : me.path.ground(s, x); } catch { } v.copy(F.p).addScaledVector(F.r, x).addScaledVector(F.u, g + .13); w.copy(F.r).multiplyScalar(.045 + rnd() * .06); }
    else { const a = rnd() * 6.283, r = (tun > .4 ? 7 : 10) + rnd() * 13; v.copy(F.p).addScaledVector(F.r, Math.cos(a) * r * 1.15).addScaledVector(F.u, 3.6 + (me.h || 0) * .8 + Math.sin(a) * r * .8); w.set(0, 0, 0); }
    v.toArray(A.iP.array, i * 3); F.t.toArray(A.iD.array, i * 3); w.toArray(A.iS.array, i * 3); const c = pal3[i % 3], j = i * 4; A.iC.array[j] = c.r; A.iC.array[j + 1] = c.g; A.iC.array[j + 2] = c.b; A.iC.array[j + 3] = ground ? .6 : .35 + rnd() * .45; S.dirty = true;
  }
  function streaks(me, st) {
    const on = st === 'race' && !!me, u = S.m.material.uniforms; streakA = damp(streakA, on ? (me.boost > 0 ? .4 : 0) * (calm ? .4 : 1) : 0, 6, .016); S.m.visible = streakA > .012; if (!S.m.visible || !me) return;
    const P = S.A.iP.array; cam.getWorldDirection(z); for (let i = 0; i < SN; i++) { const x = P[i * 3] - cam.position.x, y = P[i * 3 + 1] - cam.position.y, q = P[i * 3 + 2] - cam.position.z, d = x * z.x + y * z.y + q * z.z; if (d < -7 || x * x + y * y + q * q > 32000) spawnS(i, me, d < -7 && d > -60); }
    u.a.value = streakA; u.t.value = now % 600; u.wv.value = damp(u.wv.value, mode === 'volo' ? 1 : 0, 3, .016); u.L.value = .8 + me.v * .055 + (me.boost > 0 ? 2.4 : 0) + u.wv.value * 5; if (S.dirty) { S.dirty = false; for (const n in S.A) S.A[n].needsUpdate = true; }
  }

  /* ---------- aspetto: ogni mappa sceglie, il resto si adatta da solo ---------- */
  const LK = { ink: .85, inkFar: 95, inkW: 1.25, sat: 1.12, con: .16, lift: 0, bloom: .45, th: 1.2, split: .6, half: 0, paper: 0, rays: .5, flare: 0, ana: 0, wet: 0, cav: .7, rim: .6, vig: .08, cau: 0, drops: 0, ca: 0, wob: 0 }
  /* v3.5: effetti di schermo tolti ovunque (aberrazione, riflessi d'obiettivo, retino, gocce, vignetta forte, pioggia di particelle): conta vedere la strada */
  const TETTO = { bloom: .55, half: 0, ana: 0, flare: 0, ca: 0, wob: 0, drops: 0, paper: 0, vig: .1, rays: .5, wet: .35 }, LN = Object.keys(LK);
  const LOOKS = {
    baia: { sat: 1.18, rays: 1.3, weather: ['polvere', .5] }, miniera: { half: .4, bloom: .9, cav: 1, shadow: 0x2a1a50, weather: ['polvere', .6] }, castello: { half: .5, ana: .3, shadow: 0x1c1a5a, light: 0xffc890, weather: ['lucciole', .5] }, neon: { ana: .7, wet: .9, bloom: .95, half: .25, sat: 1.2, light: 0xff9ad8, shadow: 0x0a2a6a, rim: .8, weather: ['pioggia', .9] },
    giungla: { cav: 1, rays: 1.4, sat: 1.18, shadow: 0x0c4a5a, light: 0xffe08a, weather: ['foglie', .7] }, lunapark: { ana: .5, bloom: .95, half: .45, weather: ['coriandoli', .35] }, ghiaccio: { ink: .75, con: .24, shadow: 0x2a4ab8, light: 0xfff0dc, weather: ['neve', .8] }, cosmo: { ana: .6, bloom: 1, half: .2, inkFar: 120, weather: ['stelline', .6] }
  };
  const L0 = { ...LK }, L = { ...LK }, Lz = { on: null }; const shC = new V3(), hiC = new V3(), shT = new V3(), hiT = new V3(), lookSrc = { d: null };
  const tint = (c, k, o) => { const m = (c.r + c.g + c.b) / 3; o.set(c.r - m, c.g - m, c.b - m); const l = o.length(); o.multiplyScalar(l > .001 ? k / Math.max(l, .25) : 0); };
  function setLook(o, snap) { const p = def && def.pal || {}; for (const k of LN) { L0[k] = o[k] != null ? +o[k] : LK[k]; if (k in TETTO) L0[k] = Math.min(L0[k], TETTO[k]); } tint(cc.set(o.shadow != null ? o.shadow : p.top || 0x224466), .075 * L0.split, shT); tint(cc.set(o.light != null ? o.light : p.sun || 0xfff0d0), .06 * L0.split, hiT); if (o.inkCol != null) { cc.set(o.inkCol); FU.ic.value.set(cc.r, cc.g, cc.b); } else FU.ic.value.set(.10, .05, .14); if (snap) { Object.assign(L, L0); shC.copy(shT); hiC.copy(hiT); } }
  const setWx = o => { if (!o) { wx.nk = ''; return; } const a = Array.isArray(o); const k = a ? o[0] : o; wx.nk = WX[k] ? k : ''; wx.nn = (a ? o[1] ?? .7 : .7) * .3; };

  /* ---------- modo dell'ambiente: strada, acqua, volo, under, dim ---------- */
  let mode = 'strada', modeMan = null, zl = null, under = 0, drops = 0, pk = 0, pkMan = false, wetPrev = false, inDim = null; const pc = new THREE.Color(0xffffff);
  function ambience(r, dt) {
    let m = 'strada', Z = null; if (r) { const p = r.path, on = p && p.zoneAt && p.zones && p.zones.length, u = on ? p.zoneAt(r.s, 'under') : null; Z = r.dim || u || r.zone || null; m = u ? 'under' : r.mode === 'acqua' ? 'acqua' : r.mode === 'volo' || r.mode === 'tuffo' ? 'volo' : r.dim ? 'dim' : 'strada'; if (r.dim !== inDim && E.me === r) { if (r.dim !== null || inDim) api.portal(null, r.dim && r.dim.dimDef && r.dim.dimDef.portal); inDim = r.dim; } }
    mode = modeMan || m; under = damp(under, mode === 'under' ? 1 : 0, 3, dt);
    if (Z !== zl) { zl = Z; const o = def && def.look || null, base = def && LOOKS[def.id] || null, dl = Z && (Z.look || Z.dimDef && Z.dimDef.look) || null; const T = Object.assign({}, base, gradeOf(def), o, dl); if (Z && Z.k === 'under' && !(dl && dl.inkFar)) { T.inkFar = 30; T.ink = Math.min(T.ink == null ? 1 : T.ink, .6); } setLook(T, false); if (!wx.man) setWx(Z && Z.weather !== undefined ? Z.weather : dl && dl.weather !== undefined ? dl.weather : Z && Z.k === 'under' ? ['bolle', .6] : Z && Z.k === 'indoor' ? null : T.weather); }
    for (const k of LN) L[k] = damp(L[k], L0[k], 2.5, dt); shC.lerp(shT, 1 - Math.exp(-2.5 * dt)); hiC.lerp(hiT, 1 - Math.exp(-2.5 * dt)); drops = Math.max(0, drops - dt * .8); if (!pkMan) pk = Math.max(0, pk - dt * 1.35);
  }
  const gradeOf = d => { const g = d && d.grade; if (!g) return null; const o = {}; if (g.sat != null) o.sat = g.sat; if (g.con != null) o.con = g.con; if (g.bloom != null) o.bloom = g.bloom; if (g.th != null) o.th = g.th; return o; };

  /* ---------- post ---------- */
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const pcam = new THREE.Camera(), pscn = new THREE.Scene(), pq = new THREE.Mesh(tri); pq.frustumCulled = false; pscn.add(pq);
  const VS = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', pm = (f, un, vs) => new THREE.ShaderMaterial({ vertexShader: vs || VS, fragmentShader: f, uniforms: un, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const mBright = pm('varying vec2 u;uniform sampler2D t;uniform vec2 p;uniform float th;vec3 g(vec2 o){vec3 c=min(texture2D(t,u+o*p).rgb,vec3(6.));float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));float s=(m-n)/max(m,.001);float k=max(0.,m-th)+max(0.,m-.8)*s*.35;return m>0.&&m<9.?c*min(k,2.)/m:vec3(0.);}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}', { t: U(null), p: U(new THREE.Vector2()), th: U(1.08) });
  const mDown = pm('varying vec2 u;uniform sampler2D t;uniform vec2 p;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*.36+(texture2D(t,u+p*vec2(-1.5,-1.5)).rgb+texture2D(t,u+p*vec2(1.5,-1.5)).rgb+texture2D(t,u+p*vec2(-1.5,1.5)).rgb+texture2D(t,u+p*vec2(1.5,1.5)).rgb)*.16,1.);}', { t: U(null), p: U(new THREE.Vector2()) });
  /* risalita: somma i livelli, raggi verso il sole (ciò che è chiaro attorno al sole, bucato dalle sagome) e strisce anamorfiche; a 1/8 costa nulla */
  const mUp = pm('varying vec2 u;uniform sampler2D t,l;uniform vec2 p;uniform vec3 s;uniform float an,ry;void main(){vec3 c=texture2D(t,u).rgb*.7;for(int i=0;i<4;i++){float a=float(i)*1.5708+.785;c+=texture2D(l,u+vec2(cos(a),sin(a))*p*1.4).rgb*.3;}if(s.z*ry>.01){vec2 d=(s.xy-u)*.12;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 r=vec3(0.);for(int i=0;i<7;i++)r+=texture2D(t,u+d*(float(i)+j)).rgb*(1.-float(i)*.1);c+=r*.11*s.z*ry*smoothstep(1.1,.2,length(s.xy-u));}if(an>.01){vec3 r=vec3(0.);for(int i=1;i<5;i++){float f=float(i);vec2 o=vec2(p.x*(f*2.6-.6),0.);r+=(texture2D(l,u+o).rgb+texture2D(l,u-o).rgb)*(1.1-f*.23);}c+=r*r*vec3(.7,.95,1.4)*an*.35;}gl_FragColor=vec4(c,1.);}', { t: U(null), l: U(null), p: U(new THREE.Vector2()), s: U(new V3()), an: U(0), ry: U(1) });
  const V2 = (a, b) => new THREE.Vector2(a, b), V4 = (a, b, c, d) => new THREE.Vector4(a, b, c, d);
  const FU = { t: U(null), b: U(null), dp: U(null), vp: U(V2(.5, .5)), rd: U(new V3(.5, .3, 0)), sn: U(new V3()), as: U(1), bl: U(0), ca: U(0), vg: U(.2), hz: U(0), tm: U(0), bk: U(.6), sat: U(1.14), con: U(.22), lf: U(0), sh: U(new V3()), hi: U(new V3()), sc: U(new V3(1, 1, 1)), fl: U(V4(1, 1, 1, 0)),
    px: U(V2(.001, .001)), nf: U(V2(1, 1)), ik: U(V4(.8, 95, 1.5, 0)), ic: U(new V3(.1, .05, .14)), sd: U(new V3()), ht: U(V4(0, 5, .3, 0)), sp: U(0), un: U(0), dr: U(0), pt: U(V4(1, 1, 1, 0)), wt: U(0), pj: U(V2(1, 1)), wm: U(new THREE.Matrix3()), wp: U(new V3()), cu: U(0) };
  const N2 = 'float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}';
  const mFin = lv => pm((lv > 2 ? '#define BLUR\n' : '') + (lv > 1 ? '#define INK\n' : '') + (lv > 2 ? '#define CAV\n' : '') + `varying vec2 u;varying float oc;uniform sampler2D t,b;uniform highp sampler2D dp;uniform vec2 vp,px,nf,pj;uniform vec3 rd,sn,sh,hi,sc,ic,sd,wp;uniform vec4 fl,ik,ht,pt;uniform mat3 wm;uniform float as,bl,ca,vg,hz,tm,bk,sat,con,lf,sp,un,dr,wt,cu;${N2}
float iz(vec2 p){return (1.-texture2D(dp,p).r*nf.y)*nf.x;}
void main(){vec2 q=u,d=u-vp,e=d*vec2(as,1.);float r=length(e*vec2(as<1.?1.45:.8,1.))/.5;vec3 c,wash=vec3(0.);float blr=0.,lens=0.;
if(pt.a>.004){vec2 k=(u-.5)*vec2(as,1.);float l=length(k),a=pt.a*pt.a*(3.-2.*pt.a);float an=a*2.6*exp(-l*2.2);k=mat2(cos(an),-sin(an),sin(an),cos(an))*k*(1.-a*.45*exp(-l*1.5));k+=normalize(k+1e-4)*sin(l*26.-tm*16.)*.018*a;q=k/vec2(as,1.)+.5;float s=atan(k.y,k.x);float w=sin(s*5.+l*13.-tm*9.)*.5+.5;blr=a*smoothstep(.12+.5*(1.-a),.9,l+w*.16);}
if(un>.01)q+=vec2(sin(u.y*19.+tm*2.1),cos(u.x*15.+tm*1.7))*.0021*un*smoothstep(.12,.6,r);
if(dr>.01){for(int i=0;i<2;i++){float f=float(i);vec2 g=u*vec2(as,1.)*(7.+f*6.)+f*7.3;vec2 id=floor(g);float h=h1(id+f);if(h>1.-dr*.12){vec2 o=vec2(h1(id+3.1),h1(id+5.7))*.5+.25;o.y-=(1.-dr)*.25;vec2 k=fract(g)-o;k.y*=.8;float R=.06+.09*fract(h*91.),l=length(k);float m=smoothstep(R,R*.82,l)*smoothstep(.25,.75,r);q-=k*m*.13;lens=max(lens,smoothstep(R*.5,.0,length(k-vec2(-.3,.35)*R))*m+smoothstep(R*.72,R*.98,l)*m*.16);}}}
#ifdef BLUR
vec2 rk=(q-rd.xy)*vec2(as,1.);float rr=length(rk*vec2(1.,.72));
float m=smoothstep(.62,1.6,r)*smoothstep(.2,.4,rr);
if(m*bl>.002){vec2 s=d*m*bl;float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));c=vec3(0.);vec2 x=d*m*ca;
for(int i=0;i<7;i++){float f=(float(i)+.38+j*.24)/7.;vec3 k=texture2D(t,q-s*f+x*(f-.5)).rgb;c+=min(k,vec3(3.))*vec3(1.5*f+.25,1.,1.75-1.5*f);}c/=7.;}
else c=texture2D(t,q).rgb;float sharp=1.-smoothstep(.01,.05,m*bl);
#else
c=texture2D(t,q).rgb;const float sharp=1.;
#endif
float inkA=0.,far=1.;
#ifdef INK
vec2 qd=(floor(q/px)+.5)*px;float z0=iz(qd),Z=1./max(z0,1e-5);far=smoothstep(ik.y,ik.y*.25,Z);
if(far>.0){float ms=texture2D(t,q).a;float tk=ik.z*mix(.75,1.25,smoothstep(40.,6.,Z));vec2 o=px*max(1.,floor(tk+.5));
float a=iz(qd+vec2(o.x,0.)),b1=iz(qd-vec2(o.x,0.)),c1=iz(qd+vec2(0.,o.y)),d1=iz(qd-vec2(0.,o.y));vec2 lp=(vec2(a+b1,c1+d1)-2.*z0)*Z;
vec4 dz=(vec4(a,b1,c1,d1)-z0)*-Z;float thin=max(step(.05,min(dz.x,dz.y)),step(.05,min(dz.z,dz.w)));float si=max(-lp.x,-lp.y),so=max(lp.x,lp.y);inkA=max(smoothstep(.05,.14,si),smoothstep(.12,.4,so)*.25);inkA=max(inkA,smoothstep(.007,.018,si)*.5*smoothstep(45.,15.,Z));inkA*=smoothstep(1.5,.95,max(c.r,max(c.g,c.b)))*ik.x*far*mix(1.,smoothstep(ik.y*.5,ik.y*.12,Z)*.75+.25,.7)*(1.-.6*thin)*ms*sharp*(1.-smoothstep(.3,.7,abs(blr)));
#ifdef CAV
vec2 R=px*floor(ik.z*clamp(46./Z,1.6,5.)+.5);float g1=iz(qd+R),g2=iz(qd-R),g3=iz(qd+vec2(R.x,-R.y)),g4=iz(qd-vec2(R.x,-R.y));vec2 cv=(vec2(g1+g2,g3+g4)-2.*z0)*Z;cv*=step(abs(cv),vec2(.22));float k=clamp((cv.x+cv.y)*30.,-1.,1.)*ik.w*far*ms*sharp;c*=1.-max(k,0.)*.5;c+=c*max(-k,0.)*.38;
if(sd.z>.01){float n=iz(q+sd.xy*px*ik.z*3.2*clamp(16./Z,.55,1.5));float ri=smoothstep(.12,.45,1.-n*Z)*far*ms*sharp;c+=sc*ri*sd.z*(.16+c*.75);}
#endif
if(cu+wt>.01&&Z<ik.y*1.3){vec3 vq=vec3((q*2.-1.)*pj,-1.)*Z;vec3 n=normalize(cross(dFdx(vq),dFdy(vq))+vec3(0.,1e-7,0.));
if(cu>.01){vec3 w=wm*vq+wp;vec2 k=mod(w.xz*.9+w.y*.5,6.2832)-250.,i=k;float x=1.;for(int n=0;n<4;n++){float t=tm*.7*(1.-3.5/float(n+1));i=k+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));x+=1./length(vec2(k.x/(sin(i.x+t)*200.),k.y/(cos(i.y+t)*200.)));}x=pow(abs(1.17-pow(x*.25,1.4)),8.);c+=(c*1.1+vec3(.03,.08,.08))*min(x,1.2)*cu*(.35+.65*max((wm*n).y,0.))*far*ms;}
#ifdef CAV
if(wt>.01){float up=smoothstep(.8,.96,n.y)*step(q.y,.62)*ms;if(up>.01){vec3 rf=reflect(normalize(vq),n);vec2 s=(rf.xy/max(-rf.z,.12))/pj*.5+.5;float rp=h1(floor(vec2(q.x*260.,0.)))-.5;s.x+=rp*.006;if(s.y<.99){vec3 k=texture2D(b,s).rgb+texture2D(b,s+vec2(0.,.05)).rgb*.7+texture2D(b,s-vec2(0.,.04)).rgb*.7;float fr=.25+.75*pow(1.-clamp(n.y*-normalize(vq).y+.0,0.,1.),2.);c+=k*fr*up*wt*.8;}}}
#endif
}}
#endif
if(bk>0.){vec3 bb=min(texture2D(b,q).rgb,vec3(1.4));float mc=max(c.r,max(c.g,c.b));c+=bb*bk*(1.-.72*smoothstep(.45,1.15,mc))*mix(.4,1.,smoothstep(.04,.2,length((q-rd.xy)*vec2(as,1.))));}
if(sn.z*oc>.01){vec2 f=(u-sn.xy)*vec2(as,1.);float l=length(f),an=atan(f.y,f.x),S=sn.z*oc;c+=sc*S*(exp(-l*7.)*.4+exp(-l*2.4)*.06+exp(-abs(f.y)*110.)*exp(-abs(f.x)*3.)*.26+exp(-l*5.)*pow(abs(sin(an*4.+.6)),18.)*.18);
vec2 g=(u-mix(sn.xy,vec2(.5),1.55))*vec2(as,1.);c+=sc.bgr*S*smoothstep(.075,.068,length(g))*.05;g=(u-mix(sn.xy,vec2(.5),1.25))*vec2(as,1.);c+=sc*S*smoothstep(.032,.028,length(g))*.08;g=(u-mix(sn.xy,vec2(.5),1.9))*vec2(as,1.);float rl=length(g);c+=vec3(.4,.7,1.)*S*smoothstep(.13,.125,rl)*smoothstep(.10,.125,rl)*.07;}
c=max(c,0.);c=mix(c,.7+.3*(1.-exp(-(c-.7)/.3)),step(.7,c));c=mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));
float Y=dot(c,vec3(.299,.587,.114));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));c=mix(vec3(Y),c,1.+(sat-1.)*(1.6-(mx-mn)));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),con);c+=sh*(1.-Y)*(1.-Y)*(.35+Y)*1.6+hi*Y*Y;
#ifdef INK
if(ht.x>.01){vec2 k=mat2(.7071,-.7071,.7071,.7071)*gl_FragCoord.xy/ht.y;float dt=length(fract(k)-.5);float dk=smoothstep(.34,.05,Y);c*=1.-ht.x*.17*smoothstep(.14,-.14,dt-dk*.5)*dk*far*(1.-inkA);}
if(ht.z>.01){float g=h1(floor(gl_FragCoord.xy/max(1.,ht.y*.22)));c*=1.+(g-.5)*.07*ht.z*(1.-Y*.6);}
vec3 ink=max(c*c*.42+ic*.16,c*.32);c=mix(c,ink,inkA);
#endif
c+=lf;
if(sp>.01){float an=atan(e.y,e.x)*11.5;float id=floor(an),f=abs(fract(an)-.5)*2.;float ts=floor(tm*14.);float h=h1(vec2(id,ts));float l0=1.02+h1(vec2(id,ts+3.))*.7;float k=step(.52,h)*smoothstep(0.,.10,(r-l0)*.55-f*.9+.0);c=mix(c,vec3(1.),k*sp*.5);}
c*=1.-vg*smoothstep(.6,2.,r);
if(un>.01)c=mix(c,c*vec3(.82,1.02,1.06),un);
c+=lens*vec3(.8,.95,1.)*.5;if(pt.a>.004){c=mix(c,pt.rgb,clamp(blr,0.,1.));c=mix(c,vec3(1.),smoothstep(.93,1.,pt.a));}
c=mix(c,fl.rgb,fl.a);c+=(h1(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`, FU,
    'varying vec2 u;varying float oc;uniform vec3 sn;uniform highp sampler2D dp;void main(){u=position.xy*.5+.5;oc=1.;' + (lv > 1 ? 'if(sn.z>.01){oc=0.;for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*.012;oc+=step(.99999,texture2D(dp,clamp(sn.xy+o,.002,.998)).r)/9.;}}' : '') + 'gl_Position=vec4(position.xy,0.,1.);}');
  const fin = []; let depthOk = true;
  const mk = (a, b, o) => new THREE.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), Object.assign({ type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, colorSpace: half ? THREE.NoColorSpace : THREE.SRGBColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false, stencilBuffer: false }, o));
  function alloc() {
    free(); if (q < 1) return; const o = { depthBuffer: true, samples: 4 }; if (q > 1 && depthOk) { o.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); o.depthTexture.minFilter = o.depthTexture.magFilter = THREE.NearestFilter; }
    rt = mk(W, H, o); if (q > 1) { b0 = mk(W / 4, H / 4); b1 = mk(W / 8, H / 8); b2 = mk(W / 16, H / 16); u1 = mk(W / 8, H / 8); }
  }
  function free() { for (const x of [rt, b0, b1, b2, u1]) if (x) { x.depthTexture && x.depthTexture.dispose(); x.dispose(); } rt = b0 = b1 = b2 = u1 = null; FU.dp.value = null; }
  function probe() { // half-float con MSAA e profondità leggibile vanno provati davvero: su alcuni telefoni l'estensione c'è ma il framebuffer no
    const g = ren.getContext(); if (!g.renderbufferStorageMultisample) { depthOk = false; return -1; } const okF = () => g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE;
    const hf = !!(g.getExtension('EXT_color_buffer_half_float') || g.getExtension('EXT_color_buffer_float')), f = g.createFramebuffer(), r = g.createRenderbuffer(), t = g.createTexture(), d = g.createRenderbuffer(), f2 = g.createFramebuffer(), c2 = g.createRenderbuffer(); let ok = false; const fm = () => ok ? g.RGBA16F : g.RGBA8;
    g.bindFramebuffer(g.FRAMEBUFFER, f); if (hf) { g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorageMultisample(g.RENDERBUFFER, 4, g.RGBA16F, 8, 8); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, r); ok = okF(); }
    /* profondità: MSAA -> texture con blit, come fa three */
    g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorageMultisample(g.RENDERBUFFER, 4, fm(), 8, 8); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, r); g.bindRenderbuffer(g.RENDERBUFFER, d); g.renderbufferStorageMultisample(g.RENDERBUFFER, 4, g.DEPTH_COMPONENT24, 8, 8); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, d); depthOk = okF();
    g.bindFramebuffer(g.FRAMEBUFFER, f2); g.bindRenderbuffer(g.RENDERBUFFER, c2); g.renderbufferStorage(g.RENDERBUFFER, fm(), 8, 8); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, c2); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, 8, 8); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); depthOk = depthOk && okF();
    if (depthOk) { while (g.getError()); g.bindFramebuffer(g.READ_FRAMEBUFFER, f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, f2); g.blitFramebuffer(0, 0, 8, 8, 0, 0, 8, 8, g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT, g.NEAREST); depthOk = !g.getError(); }
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.bindRenderbuffer(g.RENDERBUFFER, null); g.bindTexture(g.TEXTURE_2D, null); g.deleteFramebuffer(f); g.deleteFramebuffer(f2); for (const x of [r, d, c2]) g.deleteRenderbuffer(x); g.deleteTexture(t); while (g.getError()); ren.resetState && ren.resetState(); return ok ? 1 : 0;
  }
  const pass = (m, to) => { pq.material = m; ren.setRenderTarget(to); ren.render(pscn, pcam); };
  const proj = (p, o) => { v.copy(p).project(cam); o.x = v.x * .5 + .5; o.y = v.y * .5 + .5; return v.z < 1; };

  /* ---------- effetti già pronti ---------- */
  const DC = [0xffffff, 0x35c8ff, 0xffa01f, 0xff3fd0], DK = [0, 0, 0, 0]; DK[0] = SH.scintilla; DK[1] = SH.scintilla; DK[2] = SH.croce; DK[3] = SH.fulmine;
  const CONF = [0xff5436, 0xffd21f, 0x2ff0c8, 0xffffff, 0x7a5cff], WATER = [0xffffff, 0xcff6ff, 0x8fe6ff], HITC = [0xffffff, 0xffd21f];
  const LQ = { acqua: WATER, magma: [0xffd04a, 0xff8a2c, 0xff5a1a], birra: [0xfff0c0, 0xffc83a, 0xf0a020], cioccolata: [0xd8a070, 0x8a5030, 0x6a3820], melma: [0xc8ff6a, 0x7ad83a, 0x4fbe3a], soda: [0xffe0f2, 0xffa0d4, 0xff6ab8] }; let WT = WATER;
  const pO = {}, sprayV = new V3(), sR = new V3(1, 0, 0), sF = new V3(0, 0, 1);
  const cone = (p, n, col, kind, sp, up, s, l, g, b) => { const A = Array.isArray(col); for (let i = 0; i < n; i++) { const a = rnd() * PI2, k = sp * (.55 + rnd() * .5); parts.emit(p.x, p.y, p.z, Math.cos(a) * k + (b ? b.x : 0), up * (.5 + rnd() * .6) + (b ? b.y : 0), Math.sin(a) * k + (b ? b.z : 0), A ? col[i % col.length] : col, s * (.6 + rnd() * .7), l * (.6 + rnd() * .5), g, kind); } };
  const one = (p, col, kind, s, l, b, g = 0) => parts.emit(p.x, p.y, p.z, b ? b.x : 0, b ? b.y : 0, b ? b.z : 0, col, s, l, g, kind);
  const SP = {
    /* o: { col, vel (V3: trascina con la corsa), k (quantità), rt, u, f (assi), r (raggio) } */
    colpo(p, o, c, k, b) { one(p, 0xffd21f, SH.colpo, 3.4 * k, .3, b); cone(p, 4, HITC, SH.stella, 11, 7, 1, .6, 16, b); cone(p, 6 * k | 0, c, SH.scintilla, 20, 9, .6, .4, 20, b); },
    miniturbo(p, o, c, k, b) { ring(p, o.rt, o.u, c, { r0: .7, r1: 2.5 * k, life: .28, v: b, th: .4, st: 3, a: .8 }); cone(p, 6 * k | 0, c, SH.scintilla, 12, 4, .5, .3, 8, b); },
    atterra(p, o, c, k, b) { ring(p, o.rt, o.f, c, { r0: .5, r1: 1.8 + 3.4 * k, life: .5, v: b, a: .85, th: .5, st: 1 }); cone(p, 2 + 3 * k | 0, c, SH.fumo, 5 + 4 * k, 1.6, .8 + k * .3, .42, -1, b); if (k > .8) cone(p, 6, c, SH.scheggia, 9, 9, .3, .6, 26, b); },
    tuffo(p, o, c, k, b) { ring(p, o.rt, o.f, 0xffffff, { r0: .5, r1: 3 + 4 * k, life: .7, v: b, a: .9, th: .45, st: 2 }); ring(p, o.rt, o.f, 0x9fecff, { r0: .3, r1: 2 + 3 * k, life: .5, delay: .08, v: b, a: .7, th: .25 }); cone(p, 8 * k + 4 | 0, WT, SH.goccia, 7 + 3 * k, 9 + 4 * k, .4, .6, 26, b); },
    schizzo(p, o, c, k, b) { cone(p, 6 * k | 0, WT, SH.goccia, 5, 9, .42, .55, 24, b); cone(p, 2, 0xffffff, SH.schiuma, 3, 1, .9, .5, 2, b); },
    raccolta(p, o, c, k, b) { ring(p, o.rt, o.u, c, { r0: .5, r1: 2.2, life: .3, v: b, st: 6, th: .5, a: .8 }); cone(p, 5 * k | 0, c, SH.stella, 7, 6, .5, .45, 8, b); },
    segreto(p, o, c, k, b) { ring(p, o.rt, o.u, 0xffe27a, { r0: .5, r1: 5, life: .8, v: b, st: 5, th: .5 }); cone(p, 10, [0xffe27a, c], SH.croce, 9, 9, .6, .8, 3, b); cone(p, 6, 0xffe27a, SH.stella, 6, 10, .6, .9, 8, b); },
    coriandoli(p, o, c, k, b) { cone(p, 34 * k | 0, CONF, SH.coriandolo, 9, 14, .5, 2, 9, b); },
    fuochi(p, o, c, k, b) { one(p, c, SH.lampo, 5 * k, .2, b); for (let i = 0; i < 30 * k; i++) { const a = i * 2.4, y = 1 - 2 * (i + .5) / (30 * k), r = Math.sqrt(1 - y * y), s = 17 * k; parts.emit(p.x, p.y, p.z, Math.cos(a) * r * s + (b ? b.x : 0), y * s + (b ? b.y : 0), Math.sin(a) * r * s + (b ? b.z : 0), i % 3 ? c : 0xffffff, .9 * k, 1 + rnd() * .5, 7, i % 3 ? SH.scintilla : SH.croce); } },
    fulmine(p, o, c, k, b) { one(p, 0xfff6b0, SH.lampo, 1.6 * k, .1, b); for (let i = 0; i < 3; i++) parts.emit(p.x, p.y + 1.6 + i * 2.6, p.z, b ? b.x : 0, b ? b.y : 0, b ? b.z : 0, i % 2 ? 0xffffff : 0xffe75a, 4 * k, .26, 0, SH.saetta); ring(p, o.rt, o.f, 0xffe75a, { r0: .6, r1: 5 * k, life: .4, v: b, st: 4, th: .4 }); cone(p, 9, [0xffe75a, 0x9fb4ff], SH.fulmine, 13, 6, .8, .35, 6, b); },
    impulso(p, o, c, k, b) { ring(p, o.rt, o.u, 0x4fe3ff, { r0: .4, r1: 3.4, life: .35, v: b, st: 4, th: .5 }); cone(p, 6, 0x4fe3ff, SH.fulmine, 8, 5, .6, .3, 0, b); },
    cupola(p, o, c, k, b) { dome(p, c, { r1: o.r || 12, life: .55, v: b }); ring(p, o.rt, o.f, c, { r0: 1, r1: o.r || 12, life: .55, v: b, st: 3, th: .3 });  },
    bolla(p, o, c, k, b) { dome(p, c, { r0: 1.6, r1: 2.7, life: .32, st: 2, v: b, a: 1 }); cone(p, 7 * k | 0, c, SH.bolla, 6, 5, .4, .5, -3, b); },
    bolle(p, o, c, k, b) { cone(p, 8 * k | 0, 0xd8fbff, SH.bolla, 2.4, 3, .5, 1.3, -5, b); },
    foglie(p, o, c, k, b) { cone(p, 12 * k | 0, [0x7cc84a, 0x4f9f3a, 0xf2b23c], SH.foglia, 6, 7, .6, 1.4, 7, b); }, petali(p, o, c, k, b) { cone(p, 14 * k | 0, [0xff9ec4, 0xffffff], SH.petalo, 5, 6, .5, 1.6, 4, b); },
    cristalli(p, o, c, k, b) { one(p, c, SH.lampo, 1.6 * k, .14, b); cone(p, 10 * k | 0, [c, 0xffffff], SH.cristallo, 12, 10, .8, .9, 22, b); cone(p, 5, 0xffffff, SH.croce, 5, 5, .8, .6, 0, b); }, neve(p, o, c, k, b) { cone(p, 10 * k | 0, 0xf4faff, SH.fumo, 7, 6, 1.4, .7, 8, b); cone(p, 8 * k | 0, 0xffffff, SH.neve, 6, 7, .4, 1, 6, b); },
    polvere(p, o, c, k, b) { cone(p, 7 * k | 0, c, SH.fumo, 5, 3, 1.3, .6, -1, b); }, braci(p, o, c, k, b) { cone(p, 14 * k | 0, [0xff8a2c, 0xffd060], SH.brace, 4, 9, .4, 1.1, -3, b); }, cuori(p, o, c, k, b) { cone(p, 7 * k | 0, 0xff5f8f, SH.cuore, 3, 6, .7, 1, -2, b); }, note(p, o, c, k, b) { cone(p, 4 * k | 0, [c, 0xffffff], SH.nota, 3, 6, .8, 1, -2, b); },
    nuvola(p, o, c, k, b) { for (let i = 0; i < 6 * k; i++) { v.set(rnd() - .5, (rnd() - .5) * .5, rnd() - .5).multiplyScalar(7).add(p); one(v, i % 2 ? 0xffffff : 0xeaf2ff, SH.nuvola, 6 + rnd() * 4, 1.5, b); } }, fumo(p, o, c, k, b) { cone(p, 10 * k | 0, [0xb7a8d8, 0x8f82b8], SH.fumo, 6, 3, 2, .9, -1, b); },
    corrente(p, o, c, k, b) { const r = o.r || 4; for (let i = 0; i < 5 * k; i++) { const a = rnd() * PI2; parts.emit(p.x + Math.cos(a) * r, p.y + rnd() * 5, p.z + Math.sin(a) * r, 0, 24 + rnd() * 12, 0, 0xe4fbff, .5, .5, 0, SH.scintilla); } },
    portale(p, o, c, k, b) { ring(p, o.rt, o.u, c, { r0: 7, r1: .5, life: .5, st: 5, th: .5, v: b }); cone(p, 24, [c, 0xffffff], SH.croce, 14, 8, 1, .7, 0, b); }
  };
  const dustCol = r => { const z = r.zone && r.zone.k, i = def && def.id; return z === 'ice' || i === 'ghiaccio' ? 0xf4faff : z === 'mud' || i === 'giungla' ? 0xc9a070 : i === 'baia' ? 0xf6dfae : i === 'miniera' ? 0xb08a78 : i === 'neon' ? 0x9fd8ff : i === 'cosmo' ? 0xe6d8ff : 0xfff2dc; };
  function spawn(kind, p, o = pO) { const f = SP[kind]; if (!f) return; const g = { col: o.col, vel: o.vel, k: o.k, r: o.r, rt: o.rt || sR, u: o.u || UPV, f: o.f || sF }; f(p, g, o.col == null ? 0xffffff : o.col, o.k || 1, o.vel || null); }

  /* ---------- fiamme e derapata disegnate: una striscia agganciata al board, uguale a ogni frequenza di fotogrammi ---------- */
  const JN = 14; let J, jn = 0; const ja = new V3();
  function jetMesh() {
    J = inst({ iP: 3, iD: 3, iS: 3, iC: 4, iQ: 2 }, JN, new THREE.ShaderMaterial({
      ...NOR, side: THREE.DoubleSide, uniforms: { t: U(0) }, vertexShader: 'attribute vec3 iP,iD,iS;attribute vec4 iC;attribute vec2 iQ;varying vec4 c;varying vec2 p,k;void main(){c=iC;k=iQ;p=vec2(position.x*.5+.5,position.y);vec4 m=viewMatrix*vec4(iP+iD*p.x+iS*p.y,1.);c.a*=smoothstep(1.8,3.6,-m.z);gl_Position=projectionMatrix*m;}',
      fragmentShader: `varying vec4 c;varying vec2 p,k;uniform float t;${N2}void main(){vec3 q=c.rgb;float a=0.;
if(k.x<.5){float x=p.x/max(k.y,.05);if(x>1.)discard;float y=abs(abs(p.y)-.5)*2.;float wv=.10*sin(x*15.-t*34.)+.05*sin(x*31.-t*53.+sign(p.y)*2.);float w=smoothstep(-.06,.16,x)*pow(max(1.-x,0.),.62)*(.86+wv);
float e=fwidth(y)*1.2+.01;a=smoothstep(w,w-e,y);if(a<.02)discard;float m=smoothstep(w*.72-x*.12,w*.72-x*.12-e,y),h=smoothstep(w*.40-x*.22,w*.40-x*.22-e,y);float dm=smoothstep(.34,.26,y*1.3+abs(fract(x*4.5-t*3.)-.5)*.9)*step(.18,x)*step(x,.8);
q=mix(q*q*.75+q*.12,q*1.05,m);q=mix(q,mix(q,vec3(1.,.97,.88),.82),max(h,dm*.8));a*=mix(.8,.97,m);}
else{float L=k.x;vec2 g=vec2(p.x,p.y*.62);float r=length(g),an=atan(g.y,g.x);float n=L<1.5?3.:5.;if(L>2.5)an+=.10*(abs(fract(r*5.5)-.5)*2.-.5);float s=an*n/1.35+.5,id=floor(s),b=abs(fract(s)-.5)*2.,tk=floor(t*18.);float ln=(.62+.36*h1(vec2(id,tk)))*(1.-.13*abs(id));
if(abs(id)>(n-1.)*.5||r>ln)discard;float w=(L<1.5?.62:.86)*(1.-r/ln)*smoothstep(-.12,.2,r);float e=.10;a=smoothstep(w+e,w,b);if(a<.02)discard;float co=smoothstep(w*.5+e,w*.5,b)*smoothstep(ln*.8,ln*.45,r);q=mix(q*q*.7+q*.2,q*1.08,smoothstep(w*.9,w*.6,b));q=mix(q,vec3(1.,.98,.92),co*.85);if(L>1.5){vec2 z=g-vec2(.12,0.);float st=abs(z.x)*abs(z.y);q=mix(q,vec3(1.),smoothstep(.0012,.0004,st)*smoothstep(.2,.08,length(z)));}}
gl_FragColor=vec4(q,a*c.a);${OUT}}` }), 5.2); J.g.instanceCount = 0; J.m.visible = false;
  }
  function jetPut(p, d, s, col, a, kind, ex) { if (jn >= JN) return; const A = J.A, i = jn++; p.toArray(A.iP.array, i * 3); d.toArray(A.iD.array, i * 3); s.toArray(A.iS.array, i * 3); cc.set(col); A.iC.array[i * 4] = cc.r; A.iC.array[i * 4 + 1] = cc.g; A.iC.array[i * 4 + 2] = cc.b; A.iC.array[i * 4 + 3] = a; A.iQ.array[i * 2] = kind; A.iQ.array[i * 2 + 1] = ex; }
  function jet(r, dt, me) {
    r._jb = damp(r._jb || 0, r.boost > 0 ? 1 : 0, r.boost > 0 ? 16 : 7, dt); const wl = r.path.kind === 'rail' ? .2 : .1;
    /* il livello della derapata colora il turbo: fiamma che cresce mentre carichi, e dello stesso colore quando la lasci */
    if (r.drift) { r._pd = clamp(r.dl | 0, 0, 3); r._tl = 0; } else { if (r._pd) { r._tl = r._pd; r._pd = 0; r._tt = .3; } if (r._tt > 0) r._tt -= dt; else if (!(r.boost > 0) && r._jb < .05) r._tl = 0; }
    if (r.drift && !r.air) { const l = clamp(r.dl | 0, 0, 3), q = (r.dl || 0) - l, on = l ? 1 : .6, pu = r.dlT > 0 ? r.dlT / .3 : 0; w.copy(r.w).addScaledVector(r.f, -1.0).addScaledVector(r.rt, (r.yw || 0) * -.55).addScaledVector(r.u, -wl + .02); y3.copy(r.f).multiplyScalar(-(.7 + l * .42 + q * .2 + pu * .6)).addScaledVector(r.rt, (r.yw || 0) * -.9); v.copy(cam.position).sub(w); ja.crossVectors(y3, v).normalize().multiplyScalar(.34 + l * .1 + pu * .2); jetPut(w, y3, ja, DC[l], .95 * on, 0, l ? 1 : .55 + q * .35); }
    else if (r._jb > .04) { w.copy(r.w).addScaledVector(r.f, -1.05).addScaledVector(r.u, -wl); y3.copy(r.f).multiplyScalar(-(1.5 + .5 * Math.min(1.3, r.bk || 1))).addScaledVector(r.rt, (r.yw || 0) * -.7); v.copy(cam.position).sub(w); ja.crossVectors(y3, v).normalize().multiplyScalar(.46); jetPut(w, y3, ja, r._tl ? DC[r._tl] : r.d.glow, .95, 0, r._jb); }
    const L_ = clamp(r.dl | 0, 0, 3); if (r.drift && L_ && !r.air && r.mode !== 'acqua') { const a = -r.drift; w.copy(r.w).addScaledVector(r.rt, a * .55).addScaledVector(r.f, -.7).addScaledVector(r.u, -.24); y3.copy(r.f).multiplyScalar(-(1.1 + L_ * .28)).addScaledVector(r.rt, a * (.85 + L_ * .1)).addScaledVector(r.u, .32 + L_ * .1); v.copy(cam.position).sub(w); ja.crossVectors(y3, v).normalize().multiplyScalar(.75 + L_ * .16); jetPut(w, y3, ja, DC[L_], .95, L_, 1); }
  }
  function jetsEnd() { J.m.visible = jn > 0; J.g.instanceCount = jn; J.m.material.uniforms.t.value = now % 60; if (jn) for (const k in J.A) J.A[k].needsUpdate = true; jnL = jn; }
  let jnL = 0;

  const E = { boost: 0, air: false, vy: 0, stun: 0, item: null, v: 0, son: false, me: null, md: '', sec: 0, wing: 0 };
  const api = {
    parts, ring, dome, calm, SH, LOOKS, spawn, get q() { return q; }, set q(x) { q = clamp(x, 0, 3); alloc(); }, get half() { return half; }, get depth() { return depthOk; }, get L() { return L; }, U: FU,
    emit: (...a) => parts.emit(...a),
    init(o) {
      ren = o.ren; scene = o.scene; cam = o.cam; ren.info.autoReset = false; const p = probe(); if (p < 0) q = 0; half = p > 0; AT = atlas();
      P = inst({ iP: 3, iV: 3, iC: 4, iK: 4, iB: 4 }, M, partMat(), 5);
      for (let i = 0; i < RN; i++) RS.push({ p: new V3(), x: new V3(), y: new V3(), v: new V3(), c: new THREE.Color(), l: 0, m: 1, d: 0 });
      R = inst({ iP: 3, iX: 3, iY: 3, iC: 4, iT: 4 }, RN, new THREE.ShaderMaterial({ ...NOR, side: THREE.DoubleSide, vertexShader: 'attribute vec3 iP,iX,iY;attribute vec4 iC,iT;varying vec4 c,h;varying vec2 p;void main(){c=iC;p=position.xy;h=iT;if(c.a<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 m=viewMatrix*vec4(iP+iX*p.x+iY*p.y,1.);c.a*=smoothstep(3.6,6.6,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: `varying vec4 c,h;varying vec2 p;${N2}void main(){float d=length(p),an=atan(p.y,p.x),a=0.,w=0.,k=h.z,sd=floor(h.w+.5),tn=1.;
if(h.y<.5){a=smoothstep(1.,.965,d)*smoothstep(1.-h.x,1.-h.x*.35,d);w=smoothstep(.93,.98,d)*.6;}
else if(h.y<2.5){bool fo=h.y>1.5;float n=fo?17.:11.;float s=an/6.2832*n+sd;float b=abs(fract(s)-.5)*2.;float r=.86-.13*b*b+.05*sin(an*3.+sd);float i=r-.30*(1.-k)*(1.-.4*b)-.05;a=smoothstep(r,r-.025,d)*smoothstep(i,i+.03,d);w=smoothstep(r-.10,r-.07,d);if(fo){float ho=h1(floor(vec2(an*9.,d*14.))+sd);a*=step(k*.75,ho+.15);w=max(w,.6);}else tn=mix(.7,1.05,w);}
else if(h.y<3.5){float n=30.;float q=an/6.2832*n+sd,id=mod(floor(q),n),b=abs(fract(q)-.5)*2.;float l=.62+.38*h1(vec2(id,sd));float i=mix(.45,.97,k);float u=clamp((d-i)/max(l-i,.01),0.,1.);a=step(i,d)*step(d,l)*step(.35,h1(vec2(id,sd+7.)))*smoothstep(.0,.12,.34*sin(u*3.1416)-b);w=.5;}
else if(h.y<4.5){float j=(h1(vec2(floor(an*5.),floor(k*14.)+sd))-.5)*.16*(1.-abs(fract(an*5.)-.5));float r=.86+j;float l=abs(d-r);a=smoothstep(.055,.02,l)+smoothstep(.16,.02,l)*.35;w=smoothstep(.03,.01,l);}
else if(h.y<5.5){float s=an+k*2.;a=smoothstep(.03,.012,abs(d-.95))+smoothstep(.02,.008,abs(d-.72));float t=abs(fract(s/6.2832*12.)-.5)*2.;a=max(a,smoothstep(.72,.74,d)*smoothstep(.95,.93,d)*step(t,.22));float sq=max(abs(cos(s)*d),abs(sin(s)*d));a=max(a,smoothstep(.025,.01,abs(sq-.5)));a=max(a,smoothstep(.025,.01,abs(max(abs(cos(s+.785)*d),abs(sin(s+.785)*d))-.5)));w=.4;}
else{for(int j=0;j<2;j++){float n=j==0?34.:21.;float s=an/6.2832*n+sd+float(j)*.37,id=floor(s),q=h1(vec2(id,sd+float(j)*7.)),b=abs(fract(s)-.5-(q-.5)*.5)*6.2832/n*d;float i=mix(.18+.22*q,.86+.1*q,k),l=i+(.10+.26*q)*(1.-.35*k),e=clamp((d-i)/(l-i),0.,1.),o=sin(e*3.1416);a=max(a,smoothstep(.0085*o,.0015*o,b)*o*step(.38,q)*(.55+.45*q)*(j==0?.8:.55)*step(.001,o));}w=.75;a*=.8;}
a=min(a,1.)*c.a;if(a<.01)discard;gl_FragColor=vec4(mix(c.rgb*tn,vec3(1.),w*.7),a*.8);${OUT}}` }), 4);
      S = inst({ iP: 3, iD: 3, iS: 3, iC: 4 }, SN, new THREE.ShaderMaterial({ ...NOR, side: THREE.DoubleSide, uniforms: { a: U(0), L: U(4), t: U(0), wv: U(0) }, vertexShader: 'attribute vec3 iP,iD,iS;attribute vec4 iC;uniform float a,L,t,wv;varying vec4 c;varying vec2 p;void main(){p=position.xy;c=iC;float gd=step(1e-6,dot(iS,iS));vec3 q=iP+iD*p.x*L*mix(1.,.42,gd);float z=distance(q,cameraPosition);vec3 sd=gd>.5?iS*(1.+z*.012):normalize(cross(iD,q-cameraPosition))*(.02+z*.0014);vec4 m=viewMatrix*vec4(q+sd*p.y,1.);c.a*=a*smoothstep(145.,60.,z)*smoothstep(4.,13.,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;varying vec2 p;void main(){float l=c.a*smoothstep(1.,.75,abs(p.y)/max(.02,1.-pow(abs(p.x),1.6)));if(l<.01)discard;gl_FragColor=vec4(c.rgb*1.1,l);' + OUT + '}' }), 6);
      for (let i = 0; i < DN; i++) DS.push({ p: new V3(), v: new V3(), c: new THREE.Color(), l: 0, m: 1, f: null, st: 0 });
      Dm = inst({ iP: 4, iC: 4, iS: 2 }, DN, new THREE.ShaderMaterial({ ...NOR, side: THREE.DoubleSide, uniforms: { t: U(0) }, vertexShader: 'attribute vec4 iP,iC;attribute vec2 iS;varying vec4 c;varying vec3 o,n,e;varying vec2 s;void main(){c=iC;s=iS;o=position;vec3 P=position;if(s.x>.5&&s.x<1.5)P*=1.+.0*o.y;vec4 m=viewMatrix*vec4(iP.xyz+P*iP.w,1.);n=mat3(viewMatrix)*position;e=-m.xyz;c.a*=smoothstep(.5,3.,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: `varying vec4 c;varying vec3 o,n,e;varying vec2 s;uniform float t;${N2}void main(){float f=1.-abs(dot(normalize(n),normalize(e)));vec3 k=c.rgb;float a;
if(s.x<.5){vec2 u=vec2(atan(o.z,o.x)*3.8197,o.y*6.),S=vec2(1.,1.732),g1=mod(u,S)-S*.5,g2=mod(u+S*.5,S)-S*.5;vec2 g=abs(dot(g1,g1)<dot(g2,g2)?g1:g2);float hx=smoothstep(.41,.47,max(g.x,dot(g,vec2(.5,.866))));a=pow(f,3.)*.9+hx*.7*smoothstep(-.1,.3,o.y)*(1.-s.y);k=mix(k,vec3(1.),pow(f,5.));if(o.y<-.12)discard;}
else if(s.x<1.5){float an=atan(o.z,o.x);float w=sin(an*6.+t*9.+o.y*7.)*.5+.5;float rn=fract(o.y*.5+t*1.4+an*.16);vec3 rb=.55+.45*cos(6.283*(rn+vec3(0.,.33,.67)));k=mix(rb*1.3,vec3(1.),pow(f,4.));a=(pow(f,1.7)*.75+step(.72,w)*.28*f+.05);}
else{float ho=h1(floor(vec2(atan(o.z,o.x)*7.,o.y*9.)));a=step(s.y*1.1,ho)*pow(f,2.4)*.55;k=mix(k,vec3(1.),f*.6);}
a=min(a,1.)*c.a;if(a<.01)discard;gl_FragColor=vec4(k*1.2,a);${OUT}}` }), 4.5, new THREE.IcosahedronGeometry(1, 5)); Dm.g.instanceCount = 0;
      jetMesh(); weatherMesh(); fin[3] = mFin(3); fin[2] = mFin(2); fin[1] = mFin(1);
    },
    resize(a, b, d) { W = Math.round(a * d); H = Math.round(b * d); PR = d; FU.as.value = a / b; if (ren) alloc(); },
    setTrack(d) {
      def = d; const p = d.pal || {}, C = (c, f) => new THREE.Color(c == null ? f : c); zl = null; inDim = null; wx.man = false; modeMan = null;
      const o = Object.assign({}, LOOKS[d.id], gradeOf(d), d.look); setLook(o, true); setWx(o.weather);
      const s = C(p.sun, 0xfff0d0); FU.sc.value.set(s.r, s.g, s.b); sunOn = !!d.sunDir; if (sunOn) sun.set(...d.sunDir).normalize(); pal3[0].set(0xffffff); pal3[1].copy(C(p.hor, 0xffffff)).lerp(pal3[0], .5); pal3[2].copy(C(p.trim, 0xffffff)).lerp(pal3[0], .35); if (S) for (let i = 0; i < SN; i++) S.A.iP.array[i * 3] = 1e7;
    },
    /* cambia l'aspetto al volo (sfuma da solo). Chiavi in API_FX.md */
    look(o, snap) { setLook(Object.assign({}, def && LOOKS[def.id], gradeOf(def), o), snap); if (o && o.weather !== undefined) setWx(o.weather); },
    weather(k, n) { if (k === undefined) { wx.man = false; zl = undefined; return; } wx.man = true; setWx(k ? [k, n] : null); },
    mode(m) { modeMan = m || null; }, drops(k = 1) { if (!calm) drops = Math.max(drops, k); },
    /* k 0..1 tenuto a mano; senza k parte da sola la transizione */
    portal(k, col) { if (col != null) { cc.set(col); FU.pt.value.set(cc.r, cc.g, cc.b, 0); } if (k == null) { pkMan = false; pk = calm ? .5 : 1; } else { pkMan = k > 0; pk = clamp(k, 0, 1); } },
    shake(n) { shakeQ = Math.max(shakeQ, n); }, takeShake() { const s = shakeQ; shakeQ = 0; return s; },
    flash(col, a = .5) { if (calm) return; cc.set(col); FU.fl.value.set(cc.r, cc.g, cc.b, a); },
    punch(f) { if (calm) return; kickV += f * 13; }, hit(ms) { if (!calm) stop = Math.max(stop, Math.min(90, ms) / 1000); },
    /* fermo-immagine sui colpi forti: solo da soli, in rete il tempo è di tutti */
    ts(raw, online) { if (stop <= 0) return 1; stop -= raw; return online ? 1 : .08; },
    burst(p, kind, o = {}) {
      const c = o.col || 0xffffff, b = o.vel || null, k = o.k || 1; switch (kind) {
        case 'hit': spawn('colpo', p, { col: c, vel: b, k }); break; case 'pick': spawn('raccolta', p, { col: c, vel: b, k }); break; case 'land': spawn('atterra', p, { col: c, vel: b, k }); break; case 'smoke': spawn('polvere', p, { col: c, vel: b, k }); break; case 'confetti': spawn('coriandoli', p, { vel: b, k }); break; case 'shard': spawn('cristalli', p, { col: c, vel: b, k }); break;
        case 'boost': break;
        case 'star': parts.burst(p, 10 * k, [c, 0xffffff], 10, .7, .6, 5, b, 2); break; default: SP[kind] ? spawn(kind, p, o) : parts.burst(p, 14 * k, [c, 0xffffff], 16, .5, .45, 18, b, 5);
      }
    },
    /* eventi e molle della camera; restituisce lo stato da usare in camera() */
    cam: { fov: 0, dip: 0, lurch: 0 },
    events(dt, r, on) {
      const c = this.cam; if (!on || !r) { E.me = null; c.fov = c.dip = c.lurch = kick = kickV = dip = dipV = lurch = lurchV = 0; return c; }
      if (E.me !== r) { E.me = r; E.boost = r.boost; E.air = r.air; E.stun = r.stun; E.item = r.item; E.v = r.v; E.son = false; E.md = r.mode; E.sec = r.sec || 0; inDim = r.dim || null; }
      z.copy(r.f).multiplyScalar(r.v); const T = this._o || (this._o = { rt: null, u: null, f: null, vel: new V3(), col: 0, k: 1 }); T.rt = r.rt; T.u = r.u; T.f = r.f;
      if (r.boost > E.boost + .25) { const big = r.boost > .9; this.punch(big ? 9 : 5); if (!calm) lurchV += big ? 13 : 7; w.copy(r.w).addScaledVector(r.u, .3).addScaledVector(r.f, -1.3); T.vel.copy(z).multiplyScalar(.9); T.col = r._tl || r._pd ? DC[r._tl || r._pd] : r.d.glow; T.k = big ? 1.1 : .8; spawn('miniturbo', w, T); this.burst(w, 'boost', { col: r.d.glow, vel: v.copy(z).multiplyScalar(.75) }); }
      if (E.air && !r.air && !r.fall) { const h = clamp(-E.vy / 16, .12, 1.3); if (!calm) dipV -= h * 7.5; w.copy(r.w).addScaledVector(r.u, -.45); T.vel.copy(z).multiplyScalar(.84); T.k = h; if (r.mode === 'acqua') { T.k = Math.max(.35, h); spawn('tuffo', w, T); if (h > .45) this.drops(.35 + h * .3); } else if (h > .2) { T.col = under > .4 ? 0xbfe8ff : dustCol(r); spawn('atterra', w, T); } }
      WT = LQ[r.fluid] || WATER; if (r.mode === 'acqua' !== (E.md === 'acqua')) { w.copy(r.w).addScaledVector(r.u, -.4); T.vel.copy(z).multiplyScalar(.7); T.k = 1; spawn('tuffo', w, T); this.drops(.7); } if ((r.mode === 'volo' || r.mode === 'tuffo') && E.md !== 'volo' && E.md !== 'tuffo') { T.vel.copy(z).multiplyScalar(.9); ring(r.w, r.rt, r.u, 0xffffff, { r0: .8, r1: 7, life: .55, v: T.vel, st: 6, th: .4, a: .8 }); } E.md = r.mode;
      if (r.stun > E.stun + .3) { this.hit(85); this.punch(-6); this.burst(w.copy(r.w).addScaledVector(r.u, .8), 'hit', { col: r.d.glow, vel: v.copy(z).multiplyScalar(.8) }); }
      if (r.item && !E.item) { w.copy(r.w).addScaledVector(r.u, 1); T.vel.copy(z).multiplyScalar(.9); T.col = 0xffd21f; T.k = 1; spawn('raccolta', w, T); }
      if ((r.sec || 0) > E.sec) { w.copy(r.w).addScaledVector(r.u, 1); T.vel.copy(z).multiplyScalar(.9); T.col = r.d.glow; T.k = 1; spawn('segreto', w, T); } E.sec = r.sec || 0;
      if (r.v > 74.5 && !E.son) { E.son = true; w.copy(r.w).addScaledVector(r.u, .6).addScaledVector(r.f, 2); for (let i = 0; i < 2; i++) ring(w, r.rt, r.u, i ? r.d.glow : 0xffffff, { r0: .8, r1: 5 - i, life: .4, delay: i * .06, v: v.copy(z).multiplyScalar(.98 - i * .02), th: .07, a: .35, st: i ? 6 : 0 }); this.shake(.25); } if (r.v < 65) E.son = false;
      E.boost = r.boost; E.air = r.air; E.vy = r.vy; E.stun = r.stun; E.item = r.item;
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { kickV += (-95 * kick - 13 * kickV) * h; kick += kickV * h; dipV += (-130 * dip - 15 * dipV) * h; dip += dipV * h; lurchV += (-28 * lurch - 7.5 * lurchV) * h; lurch += lurchV * h; }
      c.fov = clamp(kick, -9, 11); c.dip = clamp(dip, -1, .5); c.lurch = clamp(lurch, -1, 2.6); return c;
    },
    /* scia, spruzzi, scintille e fiamme attorno ai rider vicini; chiamata una volta per rider per fotogramma */
    rider(r, dt, st) {
      if (st === 'menu' || !r.mesh.root.visible || r.fall) return; const me = E.me === r, d2 = r.w.distanceToSquared(cam.position); if (!me && d2 > 2500) return; const k = r.v, rate = Math.min(1.6, dt * 60) * (me ? .7 : d2 > 700 ? .2 : .35), R = r.rt, u = r.u, f = r.f, p = r.w;
      const em = (x, y, zz, a, b, c, col, s, l, g, kind, kv = .8) => parts.emit(p.x + R.x * x + u.x * y + f.x * zz, p.y + R.y * x + u.y * y + f.y * zz, p.z + R.z * x + u.z * y + f.z * zz, f.x * k * kv + R.x * a + u.x * b + f.x * c, f.y * k * kv + R.y * a + u.y * b + f.y * c, f.z * k * kv + R.z * a + u.z * b + f.z * c, col, s, l, g, kind);
      /* oggetti: lancio e stati continui */
      if (r.use && r._fu !== r.use) { r._fu = r.use; w.copy(p).addScaledVector(u, .9); y3.copy(f).multiplyScalar(k * .9); const id = r.use.id, o = { rt: R, u, f, vel: y3, col: id === 'scudo' ? 0x2ff0c8 : id === 'tamburo' ? 0xb06bff : id === 'calamita' ? 0xff5a6e : r.d.glow, k: 1, r: 19 }; spawn({ impulso: 'impulso', dischi: 'miniturbo', scudo: 'bolla', turbo3: 'miniturbo', calamita: 'raccolta', tamburo: 'cupola', fumo: 'fumo', nuvola: 'fulmine', stella: 'segreto' }[id] || 'raccolta', w, o); } else if (!r.use) r._fu = null;
      if (r._sh && !(r.shield > 0)) { w.copy(p).addScaledVector(u, .8); y3.copy(f).multiplyScalar(k * .85); spawn('bolla', w, { rt: R, u, f, vel: y3, col: 0x2ff0c8 }); } r._sh = r.shield > 0;
      if (r.star > 0) { if (!r._au || r._au.f !== r) r._au = dome(p, 0xffe14d, { r0: 1.55, r1: 1.55, life: .25, st: 1, follow: r, a: .85 }); r._au.l = r._au.m = .25; if (rnd() < rate) em((rnd() - .5) * 1.6, rnd() * 1.8, -.8, (rnd() - .5) * 5, 2 + rnd() * 3, 0, [0xffe14d, 0xff6ad5, 0x6ff5ff][rnd() * 3 | 0], .8, .5, 2, rnd() < .5 ? SH.stella : SH.croce, .72); }
      if (r.mag > 0 && r.magT && rnd() < rate) { const t = r.magT.w, a = rnd(), b = Math.sin(a * Math.PI) * (rnd() < .5 ? 2.2 : -2.2); parts.emit(p.x + (t.x - p.x) * a + R.x * b, p.y + (t.y - p.y) * a + 1 + Math.abs(b) * .3, p.z + (t.z - p.z) * a + R.z * b, f.x * k + (t.x - p.x) * 1.2, f.y * k, f.z * k + (t.z - p.z) * 1.2, rnd() < .5 ? 0xff5a6e : 0xffffff, .9, .28, 0, SH.arco); }
      if (k < 12 || !r.f) return;
      const md = r.mode, wat = md === 'acqua', fly = r.glide, rail = r.path.kind === 'rail' || !!r.grind;
      if (me || d2 < 1200) jet(r, dt, me);
      if (fly) { if (k > 30) for (const o of [-1.45, 1.45]) if (rnd() < rate) em(o, .25, -.5, 0, 0, 0, 0xffffff, .3, .55, 0, SH.scintilla, .3); if (false) { r._cl = .9 + rnd() * .8; r.path.at(r.s + 75, F); const sd = rnd() < .5 ? -1 : 1; v.copy(F.p).addScaledVector(F.r, sd * (9 + rnd() * 7)).addScaledVector(F.u, r.h + (rnd() - .6) * 9); for (let i = 0; i < 4; i++) parts.emit(v.x + (rnd() - .5) * 8, v.y + (rnd() - .5) * 3, v.z + (rnd() - .5) * 8, 0, 0, 0, 0xffffff, 7 + rnd() * 4, 2.6, 0, SH.nuvola); } return; }
      if (r.air) return;
      if (wat) { WT = LQ[r.fluid] || WATER; const q = clamp(k / 60, .2, 1.2); for (const sd of [-1, 1]) { if (rnd() < rate * .75 * q) em(sd * .45, -.35, .2, sd * (5 + rnd() * 5 + (r.lv || 0) * sd * -.25), 3 + rnd() * 4, 0, WT[rnd() * 3 | 0], .34 + rnd() * .3, .5, 20, SH.goccia, .62); if (rnd() < rate * .45 * q) em(sd * .7, -.42, -1, sd * 4, .6, 0, 0xffffff, 1.1, .7, 1, SH.schiuma, .18); } if (Math.abs(r.lv || 0) > 5 && rnd() < rate * .5) em(-Math.sign(r.lv) * .8, -.2, -.4, -Math.sign(r.lv) * 4, 5, 0, 0xffffff, 1.5, .4, 10, SH.schizzo, .7); if (me && k > 60 && rnd() < dt * .8) this.drops(.2); return; }
      if (rail) { for (let i = 0; i < 2; i++) if (rnd() < rate) em((rnd() - .5) * .2, -.3, -.6, (rnd() - .5) * 9, 3 + rnd() * 6, -8, i ? 0xffc93c : 0xffffff, .55, .4, 24, SH.scintilla, .8); if (rnd() < rate * .25) em(0, -.25, -.7, 0, 1, 0, 0xffe27a, .9, .16, 0, SH.croce, .95); return; }
      if (r.drift) { const L_ = clamp(r.dl | 0, 0, 3), c = DC[L_], a = -r.drift; if (L_ && rnd() < rate * .35) em(a * .42, -.42, -.9, a * (5 + rnd() * 7), 3 + rnd() * 4, -4, c, .42, .3, 20, SH.scintilla, .74); if (L_ > 1 && rnd() < rate * .12) em(a * .4, -.38, -1, a * (3 + rnd() * 4), 3 + rnd() * 3, -2, c, L_ > 2 ? .7 : .5, .26, 6, DK[L_], .8); if (rnd() < rate * .22) em(a * .3, -.35, -1.2, a * 3.5, 1.4, 0, dustCol(r), .7, .4, -1, SH.fumo, .45);
        if (r._dl !== L_ && L_ > (r._dl || 0)) { w.copy(p).addScaledVector(R, a * .4).addScaledVector(u, -.35).addScaledVector(f, -.9); y3.copy(f).multiplyScalar(k); ring(w, R, u, c, { r0: .2, r1: 1.7 + L_ * .3, life: .25, v: y3, st: 3, th: .4 }); } r._dl = L_; } else r._dl = 0;
      const s = clamp((k - 40) / 38, 0, 1), sd = rnd() < .5 ? 1 : -1; if (rnd() < s * .5 * rate) em(sd * .35, -.45, -.5, sd * (3 + rnd() * 5), 2 + rnd() * 3, 0, rnd() < .6 ? 0xffffff : r.d.glow, .32, .24, 8, SH.scintilla, .72);
    },
    /* scie dei colpi e temporali: chiamata una volta per fotogramma con play */
    items(play, dt) {
      jn = 0;       const rate = Math.min(1.6, dt * 60); for (const s of play.shots || []) { s.path.at(s.s, F); v.copy(F.p).addScaledVector(F.r, s.x).addScaledVector(F.u, s.h + 1); if (v.distanceToSquared(cam.position) > 19600) continue; const k = s.v || 80, imp = s.y === 'impulso'; if (imp) { if (rnd() < rate) parts.emit(v.x, v.y, v.z, F.t.x * k * .55, F.t.y * k * .55, F.t.z * k * .55, 0x4fe3ff, .95, .3, 0, SH.fulmine); s._t = (s._t || 0) - dt; if (s._t < 0) { s._t = .09; ring(v, F.r, F.u, 0x4fe3ff, { r0: .5, r1: 1.5, life: .3, st: 4, th: .3, a: .8 }); } } else { if (rnd() < rate) parts.emit(v.x - F.t.x, v.y - .1, v.z - F.t.z, F.t.x * k * .5, 0, F.t.z * k * .5, 0xffb11f, 1.7, .2, 0, SH.arco); if (rnd() < rate * .4) parts.emit(v.x, v.y - .6, v.z, F.t.x * k * .5 + (rnd() - .5) * 8, 4, F.t.z * k * .5 + (rnd() - .5) * 8, 0xffd21f, .5, .3, 18, SH.scintilla); } }
      for (const d of play.drones || []) { const t = d.tg; if (t.w.distanceToSquared(cam.position) > 6400) continue; if (rnd() < rate) parts.emit(t.w.x + (rnd() - .5) * 3, t.w.y + 4, t.w.z + (rnd() - .5) * 3, t.f.x * t.v, t.f.y * t.v - 16, t.f.z * t.v, 0x9fc4ff, .5, .25, 0, SH.pioggia); if (d.t < .9 && rnd() < rate * .5) parts.emit(t.w.x + (rnd() - .5) * 2.4, t.w.y + 3.2, t.w.z + (rnd() - .5) * 2.4, t.f.x * t.v, t.f.y * t.v, t.f.z * t.v, 0xffe75a, 1.3, .1, 0, SH.saetta); }
    },
    step(dt, r, st, t, sp, bend) {
      now = t; spd = sp; tun = damp(tun, bend, 5, dt); if (dt > 0) { camV.subVectors(cam.position, camO).divideScalar(dt); if (camV.lengthSq() > 40000) camV.set(0, 0, 0); } camO.copy(cam.position); P.m.material.uniforms.t.value = t % 100; ambience(r, dt); rings(dt); domes(dt); weather(dt); streaks(r, st);
      hz = damp(hz, st === 'race' && r && !calm ? (r.boost > 0 ? 1 : spd * .2) : 0, 6, dt); if (FU.fl.value.w > 0) FU.fl.value.w = Math.max(0, FU.fl.value.w - dt * 3);
      const race = st === 'race' && r, s = race ? Math.pow(clamp((r.v - 34) / 43, 0, 1.17), 1.3) : 0, b = race && r.boost > 0 ? 1 : 0;
      if (race && (wx.k === 'pioggia') && wx.a > .3 && mode !== 'volo' && under < .3) for (let i = 0; i < 2; i++) if (rnd() < dt * 45) { r.path.at(r.s + 9 + rnd() * 40, F); const h = (r.path.hwAt ? r.path.hwAt(r.s) : 8), x = (rnd() * 2 - 1) * h; v.copy(F.p).addScaledVector(F.r, x).addScaledVector(F.u, .15 + Math.max(0, r.path.ground(r.s + 20, x) || 0)); parts.emit(v.x, v.y + .15, v.z, 0, 0, 0, 0xcfeaff, .2, .14, 0, SH.corona); }
      FU.bl.value = damp(FU.bl.value, calm ? 0 : (b * .035) * (FU.as.value > 1 ? .42 : 1), 6, dt); FU.ca.value = damp(FU.ca.value, calm ? 0 : (s * .009 + b * .008) * L.ca, 6, dt); FU.vg.value = damp(FU.vg.value, L.vig, 6, dt);  FU.tm.value = t % 60; FU.sp.value = damp(FU.sp.value, calm ? 0 : b * .28, b ? 9 : 5, dt);
      FU.sat.value = L.sat; FU.con.value = L.con; FU.lf.value = L.lift; FU.bk.value = L.bloom; mBright.uniforms.th.value = L.th; mUp.uniforms.an.value = L.ana; mUp.uniforms.ry.value = L.rays; FU.sh.value.copy(shC); FU.hi.value.copy(hiC); FU.wt.value = L.wet; FU.cu.value = Math.max(L.cau, under * .8); FU.un.value = calm ? 0 : Math.max(under, L.wob); FU.dr.value = Math.max(drops, wx.k === 'pioggia' ? L.drops * wx.a : 0); FU.pt.value.w = pk;
    },
    drop() { if (q <= 0) return false; q--; alloc(); return true; },
    /* prepara gli shader della scena per il bersaglio vero (fuori schermo se c'è il passo finale), così non si compila due volte */
    compile(sc, cm) { ren.setRenderTarget(q < 1 || !rt ? null : rt); try { return ren.compileAsync ? ren.compileAsync(sc, cm) : (ren.compile(sc, cm), Promise.resolve()); } finally { ren.setRenderTarget(null); } },
    render(target, r) {
      jetsEnd(); ren.info.reset(); if (q < 1 || !rt) { ren.setRenderTarget(null); ren.render(scene, cam); const g = ren.getContext(); g.colorMask(false, false, false, true); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); ren.resetState(); return; } /* alfa del canvas piena: i materiali 'noInk' la usano come maschera */
      ren.setRenderTarget(rt); ren.render(scene, cam); const dt = !!rt.depthTexture;
      if (target) proj(target, FU.vp.value) || FU.vp.value.set(.5, .5); FU.vp.value.x = clamp(FU.vp.value.x, .25, .75); FU.vp.value.y = clamp(FU.vp.value.y, .3, .75); FOC.value.set(FU.vp.value.x * 2 - 1, FU.vp.value.y * 2 - 1, FU.as.value, target ? .25 : 1); if (r) { v.copy(r.w).addScaledVector(r.u, .5); proj(z.copy(v), FU.rd.value); }
      let vis = 0; if (sunOn) { cam.getWorldDirection(w); const k = w.dot(sun); if (k > .25) { v.copy(cam.position).addScaledVector(sun, 1500); proj(z.copy(v), FU.sn.value); const ex = Math.max(Math.abs(FU.sn.value.x - .5), Math.abs(FU.sn.value.y - .5)); vis = smooth((.95 - ex) / .4) * smooth((k - .25) / .4); } v.copy(sun).transformDirection(cam.matrixWorldInverse); const l = Math.hypot(v.x, v.y) || 1, m = Math.max(W, H) / 844; FU.sd.value.set(v.x / l * m, v.y / l * m, L.rim * (.35 + .65 * smooth((.7 - v.z) / 1.4)) * smooth(l / .3)); } else FU.sd.value.z = 0; FU.sn.value.z = vis * L.flare;
      if (q > 1) { mBright.uniforms.t.value = rt.texture; mBright.uniforms.p.value.set(1 / W, 1 / H); pass(mBright, b0); mDown.uniforms.t.value = b0.texture; mDown.uniforms.p.value.set(1 / b0.width, 1 / b0.height); pass(mDown, b1); mDown.uniforms.t.value = b1.texture; mDown.uniforms.p.value.set(1 / b1.width, 1 / b1.height); pass(mDown, b2); mUp.uniforms.t.value = b1.texture; mUp.uniforms.l.value = b2.texture; mUp.uniforms.p.value.set(1 / b2.width, 1 / b2.height); mUp.uniforms.s.value.set(FU.sn.value.x, FU.sn.value.y, vis); pass(mUp, u1); FU.b.value = u1.texture; }
      const n = cam.near, f = cam.far, th = L.inkW * Math.max(1, Math.max(W, H) / 1000); FU.dp.value = dt ? rt.depthTexture : null; FU.nf.value.set(1 / n, (f - n) / f); FU.px.value.set(1 / W, 1 / H); FU.ik.value.set(L.ink, L.inkFar, th, L.cav); FU.ht.value.set(L.half, 5 * Math.max(1, Math.max(W, H) / 844), L.paper, 0); FU.pj.value.set(1 / cam.projectionMatrix.elements[0], 1 / cam.projectionMatrix.elements[5]); FU.wm.value.setFromMatrix4(cam.matrixWorld); FU.wp.value.copy(cam.position);
      const bk = FU.bk.value; if (q < 2) FU.bk.value = 0; FU.t.value = rt.texture; pass(fin[!dt ? 1 : q > 2 && !calm ? 3 : 2], null); FU.bk.value = bk;
    },

    /* ---------- materiali e mesh per game.js e per le mappe ---------- */
    /* rende un materiale trasparente "sopra" l'inchiostro: i contorni di ciò che sta dietro non lo attraversano */
    noInk(m) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; return m; },
    /* coni di luce volumetrica: L = [{p:V3, d:V3 (direzione), len, r0, r1, col, a}] -> una sola Mesh da aggiungere alla scena */
    cones(L) {
      const g = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, -.5, 0), m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { t: P.m.material.uniforms.t }, vertexShader: 'attribute vec3 cR;varying vec3 c,n,e;varying float h,s;void main(){c=instanceColor;h=-position.y;s=instanceMatrix[3].x;vec3 p=position;p.xz*=mix(cR.x,cR.y,h);vec4 m=modelViewMatrix*instanceMatrix*vec4(p,1.);n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*vec3(normal.x,0.,normal.z));e=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 c,n,e;varying float h,s;uniform float t;void main(){float f=abs(dot(normalize(n),normalize(e)));float a=smoothstep(0.,.75,f)*pow(1.-h,1.4)*smoothstep(1.,6.,length(e))*(.85+.15*sin(t*1.7+s));if(a<.005)discard;gl_FragColor=vec4(c,a*.42);' + OUT + '}' }), L.length), R = new Float32Array(L.length * 3), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), dn = new V3(0, -1, 0);
      L.forEach((q, i) => { Q.setFromUnitVectors(dn, v.copy(q.d || dn).normalize()); M4.compose(q.p, Q, w.set(1, q.len || 10, 1)); m.setMatrixAt(i, M4); m.setColorAt(i, cc.set(q.col == null ? 0xfff0c0 : q.col).multiplyScalar(q.a || 1)); R[i * 3] = q.r0 ?? .3; R[i * 3 + 1] = q.r1 ?? 3; }); g.setAttribute('cR', new THREE.InstancedBufferAttribute(R, 3)); m.frustumCulled = false; m.renderOrder = 4; return m;
    },
    bubbleMat: () => new THREE.ShaderMaterial({ ...NOR, uniforms: { t: P.m.material.uniforms.t }, vertexShader: 'varying vec3 n,e,o;void main(){o=position;vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);n=mat3(modelViewMatrix)*mat3(instanceMatrix)*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 n,e,o;uniform float t;void main(){vec3 N=normalize(n),V=normalize(e);float d=dot(N,V);if(d<0.)discard;float f=1.-d;float w=sin(o.y*4.+t*2.+sin(o.x*3.+t))*.5;vec3 ir=.6+.4*cos(6.283*(vec3(.1,.42,.72)+f*.9+w*.25+t*.1));vec3 c=mix(vec3(.12,.95,.72),ir,.45);float rim=smoothstep(.62,1.,f),ed=smoothstep(.80,.86,f)*smoothstep(1.,.93,f);float an=atan(N.y,N.x);float r=length(N.xy);float g=smoothstep(.022,.008,abs(r-.70))*smoothstep(.42,.30,abs(an-2.25));g=max(g,smoothstep(.05,.035,length(N.xy-vec2(-.63,.22)))*.9);float sw=smoothstep(.02,.0,abs(r-.76))*smoothstep(.25,.1,abs(an+.75))*.6;gl_FragColor=vec4(mix(c,vec3(1.),max(g,sw)*.9),clamp(rim*.34+ed*.4+(g+sw)*.7,0.,.85));' + OUT + '}' }),
    /* scia: due fili netti ai bordi, velo in mezzo, anima chiara che si assottiglia */
    trailMat: () => new THREE.ShaderMaterial({ ...NOR, side: THREE.DoubleSide, vertexShader: 'attribute vec4 col;attribute float e;varying vec4 c;varying float s;void main(){c=col;s=e;vec4 m=modelViewMatrix*vec4(position,1.);c.a*=smoothstep(3.2,8.,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;varying float s;void main(){float d=abs(s),f=fwidth(s)+.02;float ed=smoothstep(.70-f,.72,d)*smoothstep(.96,.94-f,d);float w=.30*c.a+.02;float k=smoothstep(w+f,w,d);float a=c.a*(.20*step(d,.72)+ed*.75+k*.55);if(a<.01)discard;gl_FragColor=vec4(mix(c.rgb*1.05,vec3(1.,.99,.95),k*.75),min(.9,a));' + OUT + '}' }),
    /* ombra del rider proiettata dal sole: tavola, corpo inclinato, testa e braccia; attorno la luce del board */
    shadowMesh(n) {
      const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -16, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { tint: U(new THREE.Color(.02, .015, .05)) }, vertexShader: 'attribute vec4 gl,sh;varying vec4 g,s;varying vec2 p;void main(){g=gl;s=sh;p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: `varying vec4 g,s;varying vec2 p;uniform vec3 tint;float cap(vec2 q,vec2 a,vec2 b,float r0,float r1){vec2 e=b-a;float h=clamp(dot(q-a,e)/max(dot(e,e),1e-4),0.,1.);return length(q-a-e*h)-mix(r0,r1,h);}
void main(){vec2 b=s.xy*s.z,h=s.xy*(s.z+1.75),c=s.xy*(s.z+1.05);float cs=cos(s.w),sn=sin(s.w);mat2 M=mat2(cs,sn,-sn,cs);vec2 q=M*(p-b);float bo=length(max(abs(q)-vec2(.12,.78),0.))-.27;float d=min(bo,cap(p,b,c,.2,.3));vec2 ax=vec2(cs,-sn);d=min(d,cap(p,c-ax*.75,c+ax*.75,.1,.1));d=min(d,length(p-h)-.4);
float bl=.05+(1.-g.a)*.55+length(p-b)*.045;float k=smoothstep(bl,-bl,d)*.56*g.a+smoothstep(.55,-.2,bo)*.16*g.a;vec2 a=abs(M*p);float l=length(max(a-vec2(.1,.7),0.));float o=exp(-l*2.1)*smoothstep(2.6,1.3,length(p));gl_FragColor=vec4(tint*k+g.rgb*o*1.15*(1.-k),min(k,1.));${OUT}}` }), n);
      m.frustumCulled = false; m.count = 0; const at = k => { m[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); m.geometry.setAttribute(k, m[k]); }; at('gl'); at('sh'); m.renderOrder = 1; scene.add(m); return m;
    },
    /* riempie la posa dell'ombra n del rider r: F = riferimento della pista nel punto, hh = altezza da terra */
    shadow(m, n, r, F, hh) { const k = Math.max(.42, sun.dot(F.u)); let x = -sun.dot(F.r) / k, y = sun.dot(F.t) / k; const l = Math.hypot(x, y); if (l > 1.05) { x *= 1.05 / l; y *= 1.05 / l; } m.sh.setXYZW(n, x, y, Math.min(3.2, hh + .3), (r.th || 0) * 1.25 + (r.yw || 0)); m.sh.needsUpdate = true; },
    glassMat: () => new THREE.ShaderMaterial({
      ...NOR, uniforms: { t: U(0) },
      vertexShader: 'varying vec3 n,e;varying vec2 q;varying float h;void main(){q=uv;h=dot(instanceMatrix[3].xyz,vec3(.13,.21,.17));vec4 m=viewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec3 n,e;varying vec2 q;varying float h;uniform float t;void main(){vec3 N=normalize(n),V=normalize(e);float f=pow(1.-abs(dot(N,V)),1.6);vec3 r=reflect(-V,N);vec3 c=.5+.5*cos(6.283*(vec3(.02,.36,.68)+f*.55+h+t*.18+r.y*.25));vec2 a=abs(q-.5);float ed=smoothstep(.405,.43,max(a.x,a.y));float gl=smoothstep(.55,.62,r.y+r.x*.35)*smoothstep(.95,.7,r.y);float sw=smoothstep(.1,.0,abs(fract(q.x*.5+q.y*.5-t*.45)-.5));c=mix(c,vec3(1.),gl*.7+sw*.35);c=mix(c*1.1,vec3(1.,.96,.82)*1.7,ed);gl_FragColor=vec4(c,max(ed*.96,.24+f*.55+gl*.4+sw*.2));' + OUT + '}'
    }),
    iconMat(tex) { return new THREE.ShaderMaterial({ ...NOR, uniforms: { m: U(tex) }, vertexShader: 'varying vec2 q;void main(){q=uv;vec4 c=viewMatrix*vec4(instanceMatrix[3].xyz,1.);c.xy+=position.xy*length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*c;}', fragmentShader: 'uniform sampler2D m;varying vec2 q;void main(){vec4 c=texture2D(m,q);if(c.a<.02)discard;gl_FragColor=vec4(c.rgb*1.35,c.a);' + OUT + '}' }); },
    gemMat: () => new THREE.ShaderMaterial({ uniforms: { t: U(0) }, vertexShader: 'varying vec3 n,e,c;varying float h;attribute vec3 color;void main(){c=color;h=instanceMatrix[3].x+instanceMatrix[3].z;vec4 m=viewMatrix*instanceMatrix*vec4(position*smoothstep(3.2,6.,distance(instanceMatrix[3].xyz,cameraPosition)),1.);n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 n,e,c;varying float h;uniform float t;void main(){vec3 N=normalize(n),V=normalize(e);float d=max(dot(N,V),0.),f=pow(1.-d,2.);float g=smoothstep(.8,.97,dot(N,normalize(vec3(.35,.75,.55))));float tw=smoothstep(.93,1.,sin(t*3.+h*.7));vec3 k=mix(c*.55,c*1.5,.5+.5*N.y);k=mix(k,vec3(1.),f*.55+g*.9);gl_FragColor=vec4(k*(1.05+tw*.8),1.);' + OUT + '}' })
  };
  return api;
})();
