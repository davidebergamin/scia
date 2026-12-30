/* Scia: i rider. Un solo SkinnedMesh + contorno a testa (2 draw call). Forme "loft" con pesi sfumati
   sulle giunture, 29 ossa in spazio rig scritte a mano nella texture delle ossa, posa a canali
   (molle smorzate su ogni canale = anticipo, ritardo e assestamento gratis), trick a fotogrammi chiave. */
const RIDERS = [
  { id: 'vega', name: 'Vega', tag: 'Velocista', bio: 'Parte per ultima solo per divertirsi di più.', suit: 0xff4a2e, suit2: 0xfff0dc, dark: 0x2b2036, skin: 0xe8a07c, hair: 0xffc42e, glow: 0x35f0d8, st: { top: 1.03, acc: .95, grip: .95 } },
  { id: 'orso', name: 'Orso', tag: 'Potenza', bio: 'Non sorpassa: sposta.', suit: 0x249a5c, suit2: 0xffcf45, dark: 0x2a2a35, skin: 0x8f5a3a, hair: 0x2c1a18, glow: 0xffe14d, st: { top: 1.04, acc: .85, grip: .9 } },
  { id: 'lira', name: 'Lira', tag: 'Tecnica', bio: 'Undici anni, zero paura, giacca del fratello.', suit: 0xffc21a, suit2: 0x5b2a96, dark: 0x35205a, skin: 0xf6c8a4, hair: 0xe83f86, glow: 0xff5fa8, st: { top: .985, acc: 1.12, grip: 1.12 } },
  { id: 'kito', name: 'Kito', tag: 'Equilibrio', bio: 'Se perde il ritmo cambia canzone, non linea.', suit: 0x0fa6bd, suit2: 0xf6f7f0, dark: 0x1f2b40, skin: 0xbd7a52, hair: 0x1b2230, glow: 0xffa51f, st: { top: 1.01, acc: 1, grip: 1.02 } },
  { id: 'nova', name: 'Nova', tag: 'Accelerazione', bio: 'Il semaforo è verde da prima che lo sia.', suit: 0x7d3be0, suit2: 0xf3e4ff, dark: 0x2a1747, skin: 0x70432f, hair: 0x35163f, glow: 0xb7ff4a, st: { top: .99, acc: 1.18, grip: 1 } },
  { id: 'rusco', name: 'Rusco', tag: 'Spericolato', bio: 'La faccia non si vede. Le cicatrici sì.', suit: 0x3a4358, suit2: 0xff2f4f, dark: 0x1a1c28, skin: 0xe2b08c, hair: 0xff3355, glow: 0xff3355, st: { top: 1.035, acc: 1.02, grip: .86 } },
  { id: 'isa', name: 'I.S.A.', tag: 'Precisione', bio: 'Androide. Ha calcolato la tua sconfitta.', suit: 0xf4f3ee, suit2: 0x159a78, dark: 0x25323d, skin: 0x33424d, hair: 0x17705f, glow: 0x3ff0a8, st: { top: 1, acc: 1.02, grip: 1.15 } },
  { id: 'zeno', name: 'Zeno', tag: 'Veterano', bio: 'Correva già quando le tavole avevano le ruote.', suit: 0xdb6f22, suit2: 0x26335c, dark: 0x3a2418, skin: 0xefbd98, hair: 0xeeeef2, glow: 0x58c8ff, st: { top: 1.02, acc: 1.05, grip: .98 } }];

const _e = new THREE.Euler(0, 0, 0, 'YXZ'); // usato anche da place3D in game.js
const RiderMesh = (() => {
/* proporzioni: H scala, lg gambe, hd testa, sh spalle, ch/wa busto, ar braccio, lr gamba, bag ampiezza polpaccio, hem orlo, sho scarpa, m guardia (±1), f/b tavola */
const RBODY = {
  vega: { H: .99, lg: 1.05, hd: 1.12, sh: .185, ch: .165, wa: .118, hp: .135, ar: .05, lr: .083, bag: .062, hem: 1.09, he: .15, sho: 1.12, m: 1 },
  orso: { H: 1.13, lg: .88, hd: 1.08, sh: .315, ch: .3, wa: .29, hp: .225, ar: .088, lr: .125, bag: .12, hem: .93, he: .285, sho: 1.42, m: -1 },
  lira: { H: .8, lg: .8, hd: 1.5, sh: .19, ch: .2, wa: .215, hp: .14, ar: .08, lr: .075, bag: .066, hem: .8, he: .255, sho: 1.55, m: 1 },
  kito: { H: 1, lg: 1, hd: 1.15, sh: .22, ch: .19, wa: .18, hp: .16, ar: .072, lr: .112, bag: .135, hem: .95, he: .2, sho: 1.34, m: -1 },
  nova: { H: .98, lg: 1.06, hd: 1.1, sh: .235, ch: .205, wa: .15, hp: .155, ar: .085, lr: .092, bag: .17, hem: 1.1, he: .165, sho: 1.2, m: 1 },
  rusco: { H: 1.04, lg: 1.02, hd: 1.12, sh: .235, ch: .2, wa: .175, hp: .15, ar: .066, lr: .1, bag: .08, hem: .82, he: .235, sho: 1.3, m: -1 },
  isa: { H: 1.02, lg: 1.08, hd: 1.16, sh: .225, ch: .17, wa: .082, hp: .13, ar: .05, lr: .07, bag: .1, hem: 1.12, he: .11, sho: 1.18, m: 1 },
  zeno: { H: 1.05, lg: 1.04, hd: 1.12, sh: .215, ch: .185, wa: .15, hp: .15, ar: .062, lr: .088, bag: .07, hem: .9, he: .19, sho: 1.26, m: -1 }
};
const BN = 29, bA = s => 4 + s * 4, bL = s => 12 + s * 3, bCA = 18, bCB = 22, bJ = 25, bF = 27; // 0 tavola 1 bacino 2 petto 3 testa
const L1 = .4, L2 = .4, A1 = .27, A2 = .25, ANK = .1, DECK = .055;
const sst = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

/* ---------- costruttore ---------- */
class RB {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.m = []; this.si = []; this.sw = []; this.i = []; this.cc = new Map(); this.k = 1; this.oy = 0; }
  col(h) { let c = this.cc.get(h); if (!c) this.cc.set(h, c = new THREE.Color(h)); return c; }
  v(x, y, z, nx, ny, nz, col, u, v, o) {
    const c = this.col(col); this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c.r, c.g, c.b); this.u.push(u, v);
    this.m.push(o.glow || 0, o.spec || 0, o.fl === undefined ? 0 : o.fl, o.out === undefined ? 1 : o.out);
    const w = typeof o.w === 'function' ? o.w(x, y, z) : [o.w || 0, 1]; let t = 0; for (let i = 1; i < w.length; i += 2) t += w[i];
    for (let i = 0; i < 4; i++) { this.si.push(w[i * 2] || 0); this.sw.push((w[i * 2 + 1] || 0) / t); }
    return this.p.length / 3 - 1;
  }
  tf(o) { // trasformazione: scala, rotazione, spostamento, poi altezza e taglia del corpo
    const M = new THREE.Matrix4(), s = o.s || [1, 1, 1], r = o.r || [0, 0, 0], t = o.t || [0, 0, 0]; M.compose(new V3(...t), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'ZYX')), new V3(...s));
    M.premultiply(new THREE.Matrix4().makeTranslation(0, this.oy, 0)); M.premultiply(new THREE.Matrix4().makeScale(this.k, this.k, this.k)); return M;
  }
  add(g, col, o = {}) {
    g.applyMatrix4(this.tf(o)); const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, b = this.p.length / 3;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); this.v(x, y, z, N.getX(i), N.getY(i), N.getZ(i), typeof col === 'function' ? col(x, y, z) : col, o.fl > 0 ? U.getX(i) : -1, o.fl > 0 ? U.getY(i) : -1, o); }
    if (g.index) for (const q of g.index.array) this.i.push(q + b); else for (let i = 0; i < P.count; i++) this.i.push(i + b); g.dispose(); return this;
  }
  /* sezioni [t, rx, rz, cx, cz, esponente]; asse y o z. o.col(i,j) colore a faccia, o.tex(i,j) -> fn uv, o.hard spigoli, o.sec sagoma propria */
  loft(S, n, col, o = {}) {
    const M = this.tf(o), q = new V3(), R = S.length, G = [], sh = o.sec, m = sh ? sh.length : n, open = o.cols, j0 = open ? open[0] : 0, j1 = open ? open[1] : m;
    for (let i = 0; i < R; i++) { const [t, rx, rz, cx = 0, cz = 0, e = 2] = S[i]; for (let j = 0; j < m; j++) { let x, y; if (sh) { x = sh[j][0] * rx; y = sh[j][1] * rz; } else { const a = j / m * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); x = Math.sign(c) * Math.abs(c) ** (2 / e) * rx; y = Math.sign(s) * Math.abs(s) ** (2 / e) * rz; } q.set(...(o.ax === 'z' ? [x + cx, y + cz, t] : [x + cx, t, y + cz])).applyMatrix4(M); G.push(q.x, q.y, q.z); } }
    const F = []; let ca = -1, cb = -1; for (let i = 0; i < R - 1; i++) for (let j = j0; j < j1; j++) { const k = (j + m) % m, l = (j + 1 + m) % m; F.push([i, j, i * m + k, i * m + l, (i + 1) * m + l], [i, j, i * m + k, (i + 1) * m + l, (i + 1) * m + k]); }
    const cap = i => { let x = 0, y = 0, z = 0; for (let j = 0; j < m; j++) { x += G[(i * m + j) * 3]; y += G[(i * m + j) * 3 + 1]; z += G[(i * m + j) * 3 + 2]; } G.push(x / m, y / m, z / m); const c = G.length / 3 - 1; for (let j = 0; j < m; j++) F.push(i ? [R - 2, j, i * m + j, i * m + (j + 1) % m, c] : [0, j, (j + 1) % m, j, c]); };
    if (!open) { const c = o.cap || [1, 1]; if (c[0]) cap(0); if (c[1]) cap(R - 1); }
    let vol = 0, mx = 0, my = 0, mz = 0; const nv = G.length / 3; for (let i = 0; i < nv; i++) { mx += G[i * 3]; my += G[i * 3 + 1]; mz += G[i * 3 + 2]; } mx /= nv; my /= nv; mz /= nv;
    const hard = o.hard || [], part = i => { let p = 0; for (const h of hard) if (i >= h) p++; return p; }, acc = new Map(), key = (f, v) => part(f[0]) + '|' + (o.hj && o.hj(f[1]) || 0) + '|' + Math.round(G[v * 3] * 5e3) + ',' + Math.round(G[v * 3 + 1] * 5e3) + ',' + Math.round(G[v * 3 + 2] * 5e3);
    const FN = F.map(f => { const [a, b, c] = [f[2] * 3, f[3] * 3, f[4] * 3], ux = G[b] - G[a], uy = G[b + 1] - G[a + 1], uz = G[b + 2] - G[a + 2], vx = G[c] - G[a], vy = G[c + 1] - G[a + 1], vz = G[c + 2] - G[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; vol += x * (G[a] - mx) + y * (G[a + 1] - my) + z * (G[a + 2] - mz); return [x, y, z]; });
    const sg = vol < 0 ? -1 : 1; F.forEach((f, k) => { for (let q = 2; q < 5; q++) { const K = key(f, f[q]); let a = acc.get(K); if (!a) acc.set(K, a = [0, 0, 0]); a[0] += FN[k][0] * sg; a[1] += FN[k][1] * sg; a[2] += FN[k][2] * sg; } });
    const D = new Map(); for (const f of F) { const c = o.col ? o.col(f[0], f[1]) ?? col : col, tx = o.tex && o.tex(f[0], f[1]), id = [2, 3, 4].map(q => { const v = f[q], K = key(f, v), kk = K + '|' + c + (tx ? 't' : ''); let r = D.get(kk); if (r === undefined) { const a = acc.get(K), l = Math.hypot(...a) || 1, x = G[v * 3], y = G[v * 3 + 1], z = G[v * 3 + 2], uv = tx ? tx(x, y, z) : [-1, -1], oo = o.gl && o.gl.has(c) ? { ...o, glow: o.gl.get(c) } : o; r = this.v(x, y, z, a[0] / l, a[1] / l, a[2] / l, c, uv[0], uv[1], oo); D.set(kk, r); } return r; }); if (sg < 0) this.i.push(id[0], id[2], id[1]); else this.i.push(...id); }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)), n = this.p.length / 3, A = new Map(), on = new Float32Array(n * 3), K = [];
    for (let i = 0; i < n; i++) { const k = Math.round(this.p[i * 3] * 2e3) + ',' + Math.round(this.p[i * 3 + 1] * 2e3) + ',' + Math.round(this.p[i * 3 + 2] * 2e3); K.push(k); let a = A.get(k); if (!a) A.set(k, a = [0, 0, 0]); for (let q = 0; q < 3; q++) a[q] += this.n[i * 3 + q]; }
    for (let i = 0; i < n; i++) { const a = A.get(K[i]), l = Math.hypot(...a) || 1; for (let q = 0; q < 3; q++) on[i * 3 + q] = a[q] / l; }
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('uv', this.u, 2); f('mt', this.m, 4); g.setAttribute('on', new THREE.BufferAttribute(on, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); f('skinWeight', this.sw, 4); g.setIndex(this.i); g.boundingSphere = new THREE.Sphere(new V3(0, .8, 0), 3); return g;
  }
}
const catm = (P, n) => { const R = []; for (let i = 0; i <= n; i++) { const u = i / n * (P.length - 1), k = Math.min(P.length - 2, u | 0), t = u - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(P.length - 1, k + 2)]; R.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } return R; };

/* ---------- atlante 1024x512: tavola sopra | sotto | stemma || 4 facce (normale, occhi chiusi, sforzo, gioia) ---------- */
function riderAtlas(d) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), hx = h => '#' + h.toString(16).padStart(6, '0'), A = hx(d.suit), W = hx(d.suit2), D = hx(d.dark), G = hx(d.glow), H = hx(d.hair), id = d.id;
  const R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, P = (col, ...p) => { g.fillStyle = col; g.beginPath(); p.forEach((q, i) => i % 2 || (i ? g.lineTo(q, p[i + 1]) : g.moveTo(q, p[1]))); g.closePath(); g.fill(); }, C = (col, x, y, r, r2 = r, a = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, r2, a, 0, 6.3); g.fill(); }, clip = (x, y, w, h, fn) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); fn(); g.restore(); };
  const ln = (col, w, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => i % 2 || (i ? g.lineTo(q, p[i + 1]) : g.moveTo(q, p[1]))); g.stroke(); };
  const T = (s, x, y, z, col, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.font = `900 italic ${z}px "Arial Black",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 0); g.restore(); };
  clip(0, 0, 160, 512, () => { /* sopra: grip al centro, grafica su punta e coda */
    R(A, 0, 0, 160, 512);
    if (id === 'vega') { P(W, 80, 0, 160, 190, 160, 250, 80, 60, 0, 250, 0, 190); P(D, 80, 90, 160, 280, 160, 512, 0, 512, 0, 280); P(G, 80, 78, 150, 246, 150, 262, 80, 96, 10, 262, 10, 246); T('01', 80, 440, 62, W); }
    if (id === 'orso') { R(D, 0, 110, 160, 290); for (let i = -2; i < 8; i++) { P(W, i * 44, 0, i * 44 + 22, 0, i * 44 - 40, 110, i * 44 - 62, 110); P(W, i * 44, 400, i * 44 + 22, 400, i * 44 - 40, 512, i * 44 - 62, 512); } T('ORSO', 80, 255, 60, W, -1.57); }
    if (id === 'lira') { R(W, 0, 0, 160, 512); for (let i = 0; i < 26; i++) C(i % 3 ? A : G, (i * 53) % 160, (i * 97) % 512, 9 + i % 4 * 5); C(A, 80, 256, 66, 120); C(D, 80, 256, 56, 108); T('!', 80, 250, 130, G, .15); }
    if (id === 'kito') { R(W, 0, 0, 160, 512); R(A, 0, 0, 80, 512); R(D, 0, 130, 160, 250); for (let i = 0; i < 9; i++) { const h = 14 + (i * 37 % 48); R(G, 12 + i * 16, 256 - h, 9, h * 2); } C(G, 80, 60, 28); C(D, 80, 60, 11); C(D, 80, 450, 32); C(W, 80, 450, 12); }
    if (id === 'nova') { R(D, 0, 0, 160, 512); for (let r = 9; r > 0; r--) { P(r % 2 ? A : W, 80, 256 - r * 44, 80 + r * 15, 256, 80, 256 + r * 44, 80 - r * 15, 256); } P(G, 80, 190, 98, 256, 80, 322, 62, 256); }
    if (id === 'rusco') { R(D, 0, 0, 160, 512); for (const [x, q] of [[40, -.2], [80, 0], [120, .2]]) { P(W, x - 7, 60, x + 7, 40, x + 4 + q * 60, 300, x - 2 + q * 60, 330); } P(W, 0, 400, 160, 340, 160, 372, 0, 432); T('R', 80, 455, 70, A); }
    if (id === 'isa') { R(A, 0, 0, 160, 512); R(D, 30, 90, 100, 330); g.strokeStyle = G; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); for (let k = 0; k < 7; k++) { const a = k * 1.047 + .52, x = 80 + Math.cos(a) * 28 + (i % 2 ? 24 : -24), y = 128 + i * 50 + Math.sin(a) * 28; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } R(W, 0, 470, 160, 14); T('ISA', 80, 45, 34, W); }
    if (id === 'zeno') { for (let i = 0; i < 8; i++) R(i % 2 ? '#c98544' : '#b06c30', i * 20, 0, 20, 512); for (let i = 0; i < 40; i++) R('#8a4f22', (i * 47) % 160, (i * 83) % 512, 2, 40); R(W, 58, 0, 44, 512); R('#fff', 64, 0, 6, 512); R('#fff', 90, 0, 6, 512); C('#fff', 80, 256, 46); C(W, 80, 256, 38); T('7', 77, 260, 62, '#fff'); }
    if (id !== 'zeno') { g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 130; y < 390; y += 9) for (let x = 6 + (y / 9 % 2) * 5; x < 160; x += 10) g.fillRect(x, y, 3, 3); }
  });
  clip(160, 0, 160, 512, () => { R(D, 0, 0, 160, 512); P(A, 80, 0, 160, 90, 160, 150, 80, 60, 0, 150, 0, 90); P(G, 80, 130, 150, 215, 150, 232, 80, 150, 10, 232, 10, 215); T(d.name.toUpperCase(), 80, 300, 44, W, -1.57); R(A, 0, 440, 160, 30); R(W, 0, 478, 160, 10); });
  clip(320, 0, 192, 192, () => { /* stemma sulla schiena */
    if (id === 'vega') { P(W, 20, 40, 96, 110, 172, 40, 172, 84, 96, 160, 20, 84); }
    if (id === 'orso') { C(W, 96, 104, 62); C(W, 48, 52, 24); C(W, 144, 52, 24); C(D, 72, 94, 9); C(D, 120, 94, 9); C(D, 96, 122, 17, 12); ln(D, 7, 96, 130, 96, 146); }
    if (id === 'lira') { P(G, ...Array.from({ length: 20 }, (_, i) => { const a = (i >> 1) * .6283 - 1.57, r = (i >> 1) % 2 ? 36 : 82; return i % 2 ? 98 + Math.sin(a) * r : 96 + Math.cos(a) * r; })); }
    if (id === 'kito') { for (let i = 0; i < 7; i++) { const h = [30, 62, 96, 130, 84, 110, 44][i]; R(i % 2 ? G : W, 18 + i * 23, 96 - h / 2, 14, h); } }
    if (id === 'nova') { P(G, 108, 6, 44, 106, 88, 106, 70, 186, 150, 80, 104, 80); }
    if (id === 'rusco') { ln(W, 20, 36, 36, 156, 156); ln(W, 20, 156, 36, 36, 156); }
    if (id === 'isa') { T('08', 96, 100, 100, W); }
    if (id === 'zeno') { P('#fff', 96, 70, 6, 40, 30, 92, 78, 104, 96, 150, 114, 104, 162, 92, 186, 40); C(A, 96, 96, 20); }
  });
  /* facce */
  const eyes = { vega: '#1c7f86', orso: '#3a2416', lira: '#6a2fb5', kito: '#8a4a14', nova: '#5f9a1a', zeno: '#2f6ea8' };
  for (let f = 0; f < 4; f++) clip(512 + (f % 2) * 256, (f >> 1) * 256, 256, 256, () => {
    if (id === 'isa') { R('#0c1820', 0, 0, 256, 256); const e = (x) => { if (f === 0) { g.fillStyle = G; g.beginPath(); g.roundRect(x - 21, 92, 42, 62, 19); g.fill(); C('#eafff6', x + 6, 108, 7, 10); } if (f === 1) ln(G, 13, x - 20, 124, x + 20, 124); if (f === 2) ln(G, 14, x - 16 * Math.sign(128 - x), 102, x + 16 * Math.sign(128 - x), 124, x - 16 * Math.sign(128 - x), 146); if (f === 3) { g.strokeStyle = G; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(x, 138, 23, 3.4, 6.02); g.stroke(); } }; e(76); e(180); if (f === 3) { g.strokeStyle = G; g.lineWidth = 9; g.beginPath(); g.arc(128, 160, 24, .3, 2.84); g.stroke(); } else ln(G, 8, 112, 186, 144, 186); g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < 256; y += 6) g.fillRect(0, y, 256, 2); return; }
    if (id === 'rusco') { R('#12131d', 0, 0, 256, 256); for (const s of [-1, 1]) { g.save(); g.translate(128 + s * 50, 116); g.scale(s, 1); if (f === 1) ln(G, 8, -28, 6, 26, -4); else if (f === 3) { g.strokeStyle = G; g.lineWidth = 13; g.beginPath(); g.arc(0, 12, 23, 3.4, 6); g.stroke(); } else { P(G, -32, 10, 34, -24, 28, 10, -8, 20); P('#fff', -8, 6, 14, -6, 12, 6, 0, 11); } g.restore(); } return; }
    const k = id === 'lira' ? 1.3 : id === 'orso' ? .74 : id === 'zeno' ? .85 : 1, ey = id === 'lira' ? 134 : 122, ex = id === 'lira' ? 52 : 47, fem = id === 'vega' || id === 'nova' || id === 'lira', lid = id === 'kito' ? .34 : id === 'nova' ? .16 : 0;
    g.fillStyle = 'rgba(224,64,64,.24)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 72, ey + 46, 22, 12, 0, 0, 7); g.fill(); }
    for (const s of [-1, 1]) {
      g.save(); g.translate(128 + s * ex, ey); g.scale(s * k, k); const dk = '#1d1420';
      if (f === 1) { g.strokeStyle = dk; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(0, -10, 25, .45, 2.7); g.stroke(); }
      else if (f === 3) { g.strokeStyle = dk; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(0, 14, 25, 3.5, 5.92); g.stroke(); }
      else {
        g.save(); g.beginPath(); g.ellipse(0, 0, 25, f === 2 ? 20 : 30, 0, 0, 7); g.clip(); R('#fffdf8', -40, -40, 80, 80); C(eyes[id], -4, 3, 17, 23); C(dk, -4, 4, 9, 14); C('#fff', 2, -8, 6.5, 8); C('#fff', -11, 13, 3.5, 4); g.fillStyle = 'rgba(40,20,60,.28)'; g.fillRect(-40, -32, 80, 13); if (lid) R(hx(d.skin), -40, -40, 80, 14 + 60 * lid); g.restore();
        const ty = lid ? -26 + 60 * lid : f === 2 ? -17 : -25; ln(dk, 9, -24, ty + 9, -8, ty, 12, ty, 28, ty + 8); if (fem) { ln(dk, 7, 24, ty + 5, 37, ty - 6); }
      }
      const by = (f === 2 ? -36 : f === 3 ? -52 : -46) + (id === 'orso' ? 4 : 0), t = id === 'orso' || id === 'zeno' ? 15 : fem ? 8 : 11; ln(id === 'vega' ? '#c98a12' : H, t, -24, by + (f === 2 ? 14 : 4), 4, by - 3, 27, by + (f === 2 ? -7 : 5));
      g.restore();
    }
    const my = id === 'lira' ? 200 : 194, mc = '#5a1c28'; g.lineCap = 'round';
    if (f === 3) { g.fillStyle = mc; g.beginPath(); g.moveTo(96, my - 10); g.quadraticCurveTo(128, my - 2, 160, my - 10); g.quadraticCurveTo(152, my + 28, 128, my + 28); g.quadraticCurveTo(104, my + 28, 96, my - 10); g.fill(); R('#fff', 106, my - 6, 44, 8); C('#e8586a', 128, my + 20, 14, 7); }
    else if (f === 2) { g.fillStyle = mc; g.beginPath(); g.roundRect(102, my - 8, 52, 22, 8); g.fill(); R('#fff', 107, my - 4, 42, 14); ln(mc, 3, 107, my + 3, 149, my + 3); }
    else { g.strokeStyle = mc; g.lineWidth = 7; g.beginPath(); g.moveTo(106, my); g.quadraticCurveTo(134, my + 12, 154, my - 8); g.stroke(); }
    if (id === 'kito') { g.save(); g.translate(128, 158); g.rotate(-.12); R('#fff3dc', -26, -9, 52, 18); R('#e6b98a', -9, -9, 18, 18); g.restore(); }
    if (id === 'lira') for (const [x, y] of [[52, 172], [66, 182], [78, 170], [178, 170], [190, 182], [204, 172]]) C('#c97a52', x, y, 3.5);
    if (id === 'nova') { P(G, 40, 166, 84, 176, 82, 184, 38, 174); P(G, 40, 184, 76, 190, 74, 198, 38, 192); P(G, 216, 166, 172, 176, 174, 184, 218, 174); P(G, 216, 184, 180, 190, 182, 198, 218, 192); }
    if (id === 'vega') { P('#fff', 58, 168, 90, 168, 84, 178, 52, 178); P('#fff', 198, 168, 166, 168, 172, 178, 204, 178); }
    if (id === 'zeno') { ln('#b9806a', 4, 34, 128, 46, 122); ln('#b9806a', 4, 34, 140, 46, 140); ln('#b9806a', 4, 222, 128, 210, 122); ln('#b9806a', 4, 222, 140, 210, 140); }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.premultiplyAlpha = true; return t;
}

/* ---------- geometria ---------- */
function riderGeo(d) {
  const b = new RB(), q = RBODY[d.id], id = d.id, { H, lg, hd, sh, m } = q, robot = id === 'isa', Sp = (r, a = 10, c = 7) => new THREE.SphereGeometry(r, a, c), To = (r, t, a = 5, n = 14, l = 6.2832) => new THREE.TorusGeometry(r, t, a, n, l), Cy = (r, r2, h, n = 12) => new THREE.CylinderGeometry(r, r2, h, n), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const { suit: A, suit2: W, dark: D, glow: G, skin: SK, hair: HR } = d, bind = Array.from({ length: BN }, () => new V3());
  const hipY = ANK + (L1 + L2) * lg, dy = hipY - .9, Y = y => (y + dy) * H, set = (i, x, y, z) => bind[i].set(x * H, y * H, z * H);
  set(1, 0, hipY + .05, 0); set(2, 0, 1.08 + dy, 0); set(3, 0, 1.45 + dy, 0);
  for (const s of [0, 1]) { const k = s ? 1 : -1; set(bA(s), k * sh, 1.36 + dy, 0); set(bA(s) + 1, k * sh, 1.36 - A1 + dy, 0); set(bA(s) + 2, k * sh, 1.36 - A1 - A2 + dy, 0); set(bA(s) + 3, k * sh, 1.36 - A1 - A2 - .085 + dy, 0); set(bL(s), k * q.hp * .62, hipY, 0); set(bL(s) + 1, k * q.hp * .62, ANK + L2 * lg, 0); set(bL(s) + 2, k * q.hp * .62, ANK, 0); set(bJ + s, k * .09, 1.0 + dy, q.he * .7); }
  b.k = H; b.oy = dy;
  /* pesi */
  const wT = (x, y, z) => { const t = sst(Y(.99), Y(1.17), y); return [1, 1 - t, 2, t]; };
  const wJ = (x, y, z) => { const t = sst(Y(.99), Y(1.17), y), f = sst(Y(1.06), Y(q.hem), y) * sst(-.06, .12, z) * .75, l = sst(.06, -.06, x); return [1, (1 - t) * (1 - f), 2, t * (1 - f), bJ, f * l, bJ + 1, f * (1 - l)]; };
  const wA = s => (x, y) => { const e = bind[bA(s) + 1].y, t = sst(e + .06 * H, e - .06 * H, y), n = sst(Y(1.36), Y(1.43), y) * .45; return [bA(s), (1 - t) * (1 - n), bA(s) + 1, t, 2, n]; };
  const wL = s => (x, y) => { const e = bind[bL(s) + 1].y, t = sst(e + .08 * H, e - .08 * H, y), n = sst(hipY * H - .08, hipY * H + .06, y) * .85; return [bL(s), (1 - t) * (1 - n), bL(s) + 1, t, 1, n]; };
  const chain = (i0, n, y0, l) => (x, y) => { const u = clamp((y0 - y) / l, 0, n - .001), k = Math.floor(u), f = u - k; if (f > .5 && k < n - 1) { const t = (f - .5); return [i0 + k, 1 - t, i0 + k + 1, t]; } if (f < .5 && k > 0) { const t = .5 - f; return [i0 + k, 1 - t, i0 + k - 1, t]; } return [i0 + k, 1]; };

  /* ----- bacino e gambe ----- */
  const p = q.hp, trou = { vega: D, orso: D, lira: W, kito: W, nova: W, rusco: D, isa: A, zeno: W }[id];
  b.loft([[.83, p * .55, p * .5], [.87, p * .95, p * .78], [.95, p * 1.04, p * .84], [1.03, (p + q.wa) * .52, (p + q.wa) * .42], [1.1, q.wa, q.wa * .82]], 18, trou, { w: wT, col: i => i === 3 && !robot ? D : trou });
  if (!robot) b.add(To(p * 1.0, .018, 5, 18), D, { w: 1, r: [1.571, 0, 0], s: [1, 1, .84], t: [0, 1.0, 0] }).add(Bx(.06, .045, .02), G, { w: 1, glow: .7, t: [0, 1.0, -p * .86] });
  b.oy = 0;
  for (const s of [0, 1]) {
    const x = (s ? 1 : -1) * p * .62, r = q.lr, g = q.bag, kn = ANK + L2 * lg, o = { w: wL(s), s: [1, 1, 1], t: [x, 0, 0] }, zf = 14; // ginocchio
    if (robot) {
      b.loft([[hipY + .02, r * .7, r * .7], [hipY - .04, r * 1.05, r * 1.1], [kn + .22, r * .95, r], [kn + .08, r * .62, r * .66]], 14, A, { ...o, spec: .6 }).add(Sp(r * .82, 12, 8), D, { w: bL(s) + 1, t: [x, kn, 0] }).add(Cy(r * .45, r * .45, r * 1.75, 12), G, { w: bL(s) + 1, glow: .9, r: [0, 0, 1.571], t: [x, kn, 0] });
      b.loft([[kn - .05, r * .62, r * .66], [kn - .13, r * .95, r * 1.12, 0, .01], [ANK + .12, g * .98, g * 1.02, 0, .01], [ANK + .02, g * 1.15, g * 1.2, 0, .01]], 14, A, { ...o, spec: .6, col: i => i === 2 ? W : A });
    } else {
      const top = hipY + .01, S = [[top, r * 1.12, r * 1.18], [hipY - .1, r * 1.16, r * 1.2], [kn + .16, r * 1.02, r * 1.06], [kn + .04, r * .98 + (g - r) * .15, r * 1.08], [kn - .06, r + (g - r) * .4, r * 1.04 + (g - r) * .4, 0, .01], [kn - .17, r * .3 + g * .75, r * .3 + g * .78, 0, .015], [ANK + .1, g * 1.06, g * 1.08, 0, .02], [ANK + .05, g * 1.08, g * 1.1, 0, .02], [ANK + .015, g * (id === 'nova' ? 1.12 : .82), g * (id === 'nova' ? 1.14 : .86), 0, .015]];
      const side = j => s ? (j >= 15 || j < 1) : (j >= 7 && j < 9), str = { vega: A, orso: W, lira: D, kito: A, nova: A, rusco: W, zeno: A }[id];
      b.loft(S, 16, trou, { ...o, col: (i, j) => i >= 6 && id !== 'rusco' ? (id === 'nova' ? G : str) : side(j) ? str : trou });
      if (id === 'kito' || id === 'rusco' || id === 'orso') b.loft([[kn + .19, .02, .055], [kn + .18, .035, .07], [kn + .08, .035, .07], [kn + .07, .02, .055]], 10, id === 'kito' ? A : id === 'orso' ? A : 0x2a2f42, { w: wL(s), t: [x + (s ? 1 : -1) * r * 1.02, 0, 0], sec: [[1, -1], [1, 1], [-1, 1], [-1, -1]] });
      if (id === 'vega' || id === 'zeno') b.loft([[kn + .07, r * .5, .02], [kn + .03, r * .85, .035], [kn - .05, r * .8, .035], [kn - .1, r * .4, .02]], 10, id === 'vega' ? W : D, { w: () => [bL(s), .5, bL(s) + 1, .5], t: [x, 0, -r * .98], spec: .4 });
    }
    /* scarpe grosse: suola a due strati, tomaia, linguetta, tallone */
    const k = q.sho, ft = bL(s) + 2, F = { w: ft, ax: 'z', t: [x, 0, 0], s: [k, k, k] }, up = { vega: W, orso: W, lira: G, kito: A, nova: G, rusco: W, isa: W, zeno: D }[id], so = { vega: G, orso: D, lira: 0xffffff, kito: 0xffffff, nova: 0xffffff, rusco: D, isa: A, zeno: 0xf4e3c4 }[id];
    b.loft([[.115, .035, .022, 0, .026, 3], [.1, .052, .027, 0, .027, 3], [.03, .055, .026, 0, .026, 3], [-.07, .066, .026, 0, .026, 3], [-.15, .064, .026, 0, .029, 3], [-.192, .04, .02, 0, .034, 3]], 12, so, { ...F });
    b.loft([[.1, .034, .035, 0, .08, 2.4], [.085, .046, .052, 0, .092, 2.4], [.03, .05, .062, 0, .098, 2.4], [-.03, .054, .052, 0, .088, 2.4], [-.09, .06, .036, 0, .073, 2.5], [-.15, .054, .026, 0, .064, 2.5], [-.182, .03, .014, 0, .056, 2.5]], 12, up, { ...F, spec: .25, col: (i, j) => i >= 4 ? (id === 'zeno' ? A : id === 'isa' ? D : W === up ? A : W) : i === 0 ? A : up });
    b.loft([[.05, .044, .046, 0, 0], [.1, .044, .046], [.165, .05, .052, 0, .004], [.172, .042, .044, 0, .004]], 12, robot ? D : up, { w: ft, t: [x, .03, .025], s: [k, .9, k] });
    for (const z of [-.045, -.075]) b.add(Bx(.075, .012, .014), so, { w: ft, s: [k, k, k], r: [.35, 0, 0], t: [x, (.128 + (z + .045) * .62) * k, z * k], out: .5 });
    b.add(Bx(.02, .016, .1), G, { w: ft, glow: 1, out: 0, s: [k, k, k], t: [x + (s ? 1 : -1) * .056 * k, .028 * k, .03 * k] });
  }
  b.oy = dy;

  /* ----- busto e giacca ----- */
  const c = q.ch, wa = q.wa, he = q.he, hm = q.hem, ez = .74, em = (x, y) => [(330 + 172 * clamp(.5 + x / (c * H * 1.5), 0, 1)) / 1024, 1 - (4 + 184 * clamp((Y(1.35) - y) / (Y(1.35) - Y(1.12)), 0, 1)) / 512];
  if (robot) {
    b.loft([[1.0, .075, .07], [1.06, .062, .058], [1.1, .066, .06], [1.14, .07, .062]], 14, D, { w: wT }).add(To(.07, .012, 5, 16), G, { w: wT, glow: 1, r: [1.571, 0, 0], t: [0, 1.055, 0] });
    b.loft([[1.11, .07, .065, 0, 0], [1.16, .13, .1], [1.25, .185, .135, 0, -.005], [1.33, .195, .135], [1.38, .15, .11], [1.41, .07, .07]], 20, A, { w: 2, spec: .7, col: (i, j) => i === 3 && true ? W : A, tex: (i, j) => i > 0 && i < 3 && j > 1 && j < 8 ? em : null });
    b.add(Cy(.045, .055, .03, 18), D, { w: 2, r: [1.571, 0, 0], t: [0, 1.27, -.135] }).add(Cy(.032, .032, .04, 18), G, { w: 2, glow: 1.2, r: [1.571, 0, 0], t: [0, 1.27, -.14] });
  } else {
    const n = 24, fr = j => j >= 17 && j < 19, inn = { vega: W, orso: W, lira: G, kito: 0x26324c, nova: G, rusco: W, zeno: 0xf4e3c4 }[id], open = id === 'kito' || id === 'nova' || id === 'zeno', op = j => j >= 16 && j < 20;
    const S = id === 'orso' ? [[hm, he, he * .8], [hm + .02, he * 1.05, he * .86], [hm + .07, he * 1.05, he * .86], [hm + .1, he * .95, he * .78], [hm + .16, he * 1.07, he * .88], [hm + .21, he * 1.0, he * .82], [hm + .27, he * 1.12, he * .88], [hm + .33, he * 1.04, he * .8], [hm + .4, he * 1.08, he * .8], [1.4, sh * .8, sh * .62], [1.45, sh * .42, sh * .42]]
      : [[hm, he, he * .8], [hm + .05, he * 1.03, he * .84], [Math.max(hm + .06, 1.06), wa * 1.05 + (he - wa) * .45, (wa + (he - wa) * .4) * .84], [Math.max(hm + .1, 1.15), (wa + c) * .54, (wa + c) * .44], [1.24, c * 1.06, c * ez * 1.02], [1.32, c * 1.08, c * ez * .98], [1.385, sh * .84, c * .6], [1.42, sh * .55, c * .46], [1.45, .085, .085]];
    b.loft(S, n, A, { w: wJ, hard: [1], cap: [0, 1], tex: (i, j) => (id === 'orso' ? i > 3 && i < 8 : i > 2 && i < 6) && j > 2 && j < 9 ? em : null, col: (i, j) => open && op(j) && i < 7 ? inn : i === 0 ? (id === 'kito' || id === 'zeno' ? D : W) : fr(j) && !open ? (id === 'rusco' ? W : D) : id === 'orso' ? (i % 2 ? A : 0x1c8049) : i >= (id === 'nova' ? 4 : 6) && id !== 'rusco' && id !== 'zeno' ? W : id === 'vega' && (j < 2 || (j > 10 && j < 14) || j > 22) ? D : A });
    b.loft([[hm + .012, he * .97, he * .77], [hm + .05, he * .6, he * .5]], 14, D, { w: wJ, cap: [0, 1], out: 0 });
    /* colletto */
    const co = { vega: [.1, .1, W], orso: [.13, .09, W], lira: [.17, .07, D], kito: [.115, .06, D], nova: [.15, .08, D], rusco: [.13, .06, D], zeno: [.13, .1, D] }[id];
    b.loft([[1.385, co[0] * .98, co[0] * .92], [1.42 + co[1] * .5, co[0] * 1.06, co[0] * 1.02, 0, .01], [1.41 + co[1], co[0] * 1.1, co[0] * 1.08, 0, .015], [1.405 + co[1], co[0] * .98, co[0] * .96, 0, .015], [1.4, co[0] * .8, co[0] * .75]], 14, co[2], { w: 2, cap: [0, 0] });
    b.add(Bx(.02, .03, .02), G, { w: 2, glow: .8, t: [0, 1.3, -c * ez - .012] });
  }
  b.loft([[1.38, .05, .05], [1.43, .046, .048], [1.5, .05, .05]], 12, robot ? D : SK, { w: (x, y) => { const t = sst(Y(1.4), Y(1.49), y); return [2, 1 - t, 3, t]; }, cap: [0, 0] });

  /* ----- braccia e mani ----- */
  for (const s of [0, 1]) {
    const k = s ? 1 : -1, x = k * sh, r = q.ar, y0 = 1.36, el = y0 - A1, wr = el - A2, o = { w: wA(s), t: [x, 0, 0] }, glv = { vega: D, orso: D, lira: W, kito: D, nova: D, rusco: W, isa: W, zeno: D }[id];
    if (robot) {
      b.add(Sp(.078, 14, 10), W, { w: bA(s), spec: .7, s: [1, 1.05, 1.1], t: [x, y0, 0] }).loft([[y0 - .06, .032, .032], [y0 - .1, .05, .052], [el + .05, .046, .05], [el + .03, .03, .03]], 12, A, { w: bA(s), t: [x, 0, 0], spec: .6 }).add(Sp(.042, 10, 8), D, { w: bA(s) + 1, t: [x, el, 0] }).add(To(.043, .01, 5, 14), G, { w: bA(s) + 1, glow: 1, r: [0, 1.571, 0], t: [x, el, 0] });
      b.loft([[el - .035, .032, .032], [el - .07, .058, .062], [wr + .05, .062, .066], [wr + .015, .045, .048]], 12, A, { w: bA(s) + 1, t: [x, 0, 0], spec: .6, col: i => i === 2 ? W : A });
    } else if (id === 'orso') { // braccia nude, muscolo vero e polsini
      b.loft([[y0 + .09, .05, .05, -k * .03], [y0 + .06, r * 1.02, r * 1.05, -k * .02], [y0 - .01, r * 1.25, r * 1.25], [y0 - .1, r * 1.12, r * 1.18], [el + .08, r * .98, r * 1.06], [el, r * .84, r * .86], [el - .07, r * 1.02, r * 1.04], [el - .15, r * .86, r * .88], [wr + .02, r * .62, r * .66]], 16, SK, o);
      b.loft([[el - .1, r * 1.0, r * 1.02], [el - .11, r * 1.16, r * 1.18], [wr + .02, r * 1.0, r * 1.02], [wr + .01, r * .8, r * .82]], 14, W, { w: bA(s) + 1, t: [x, 0, 0] }).add(To(r * 1.06, .012, 5, 16), G, { w: bA(s) + 1, glow: .9, r: [1.571, 0, 0], t: [x, wr + .075, 0] }).add(To(r * 1.14, .024, 6, 16), W, { w: (X, Y0) => [bA(s), .5, 2, .5], r: [1.571, 0, k * .35], t: [x, y0 + .03, 0] });
    } else {
      const pf = { vega: 1, lira: 1.18, kito: 1.12, nova: 1.3, rusco: 1.06, zeno: 1.05 }[id], sl = id === 'nova' ? W : A;
      b.loft([[y0 + .075, r * .45, r * .5, -k * .03], [y0 + .05, r * .98, r * 1.05, -k * .022], [y0, r * 1.16, r * 1.22], [y0 - .09, r * 1.1, r * 1.15], [el + .09, r * (1 + (pf - 1) * .6), r * (1.04 + (pf - 1) * .6)], [el + .02, r * .94, r * .98], [el - .05, r * .98 * pf, r * 1.02 * pf], [el - .13, r * pf, r * 1.04 * pf], [wr + .055, r * .97 * pf, r * pf], [wr + .05, r * .8, r * .82], [wr + .01, r * .76, r * .78]], 14, sl, { ...o, col: (i, j) => i >= 9 ? (id === 'zeno' ? D : W) : i < 3 ? (id === 'vega' || id === 'kito' ? W : A) : id === 'rusco' && i === 6 ? W : (s ? j < 1 || j > 12 : j > 5 && j < 8) && id !== 'zeno' ? (id === 'vega' ? D : id === 'nova' ? A : id === 'rusco' ? D : W) : sl });
      b.add(To(r * .86, .009, 5, 14), G, { w: bA(s) + 1, glow: 1, out: .4, r: [1.571, 0, 0], t: [x, wr + .038, 0] });
    }
    /* mano: palmo, quattro dita con curva, pollice */
    const hs = id === 'orso' ? 1.5 : id === 'lira' ? 1.35 : 1.2, hw = bA(s) + 2, hc = id === 'orso' ? SK : glv, wy = 1.36 - A1 - A2;
    const HT = { s: [hs, hs, hs], t: [x, wy, 0] };
    b.loft([[.015, .02, .026], [-.012, .021, .029, 0, 0, 2.5], [-.05, .021, .039, 0, 0, 2.6], [-.08, .019, .04, 0, 0, 2.6], [-.092, .013, .034, 0, 0, 2.4]], 12, hc, { ...HT, w: hw });
    for (let f = 0; f < 4; f++) { const l = [.052, .06, .056, .044][f], z = -.029 + f * .0195, a = -k; b.loft([[-.078, .011, .0098], [-.092, .0118, .0104, a * -.002], [-.09 - l * .5, .0112, .0098, a * .006], [-.092 - l * .85, .0096, .0088, a * .018], [-.092 - l, .0055, .005, a * .024]], 5, id === 'orso' ? SK : f === 0 || f === 3 ? hc : (robot ? D : hc), { s: HT.s, t: [x, wy, z * hs], w: hw + 1, out: .6 }); }
    b.loft([[.01, .013, .014], [-.02, .0145, .0145], [-.042, .0125, .0125], [-.058, .006, .006]], 8, hc, { s: HT.s, r: [-.75, 0, -k * .3], t: [x - k * .006, wy - .022 * hs, -.026 * hs], w: hw, out: .6 });
    if (id !== 'orso') b.add(Bx(.008, .03, .04), robot ? G : W, { w: hw, glow: robot ? .8 : 0, out: .4, t: [x + k * .024 * hs, wy - .055 * hs, 0], s: [1, hs, hs] });
  }

  /* ----- testa ----- */
  const k0 = b.k, o0 = b.oy; b.k = H * hd; b.oy = (1.45 + dy) / hd; // da qui le coordinate partono dal collo
  const h = { w: 3 }, HS = [[.0, .045, .05, 0, -.035], [.018, .09, .1, 0, -.042], [.06, .135, .142, 0, -.024], [.12, .172, .172, 0, -.01], [.19, .19, .188, 0, 0], [.26, .19, .19, 0, .004], [.33, .162, .168, 0, .008], [.38, .1, .108, 0, .01], [.4, .03, .035, 0, .01]];
  if (id === 'orso') HS[2][1] = .15, HS[1][1] = .115;
  const hy0 = b.oy * b.k, hk = b.k, fuv = (x, y) => [(512 + 256 * clamp(.5 - x / (.36 * hk), .01, .99)) / 1024, 1 - 256 * clamp(1 - (y - hy0 + .005 * hk) / (.36 * hk), .01, .99) / 512];
  const face = (S, col, cols, o = {}) => b.loft(S, 28, col, { ...h, cols, tex: () => fuv, fl: -1, out: 0, ...o });
  const hairy = (S, n, col, o = {}) => b.loft(S, n, col, { ...h, spec: .08, ...o });
  const FS = HS.slice(1, 8).map(e => [e[0], e[1] * 1.008, e[2] * 1.01, e[3], e[4]]);
  if (id !== 'isa') { b.loft(HS, 28, id === 'rusco' ? 0x12131d : SK, h); face(FS, id === 'rusco' ? 0x12131d : SK, [15, 27], id === 'rusco' ? { glow: 0, spec: .15 } : {}); }
  if (id !== 'isa' && id !== 'rusco') { b.loft([[.03, .012, .012, 0, .006], [.0, .017, .02, 0, -.004], [-.014, .014, .012, 0, 0]], 8, SK, { ...h, t: [0, .125, -.186], out: .5 }); if (id !== 'zeno' && id !== 'kito') for (const s of [-1, 1]) b.add(Sp(.036, 10, 8), SK, { ...h, s: [.45, 1, .75], t: [s * .188, .15, .012] }); }
  /* visiera sagomata: fascia curva con cornice */
  const visor = (y, hgt, col, fcol, r = .2, sp = 1, gl = .28) => { const O = [[y - hgt, r * .9, r * .92], [y - hgt * .7, r * 1.02, r * 1.05], [y, r * 1.05, r * 1.1], [y + hgt * .7, r * 1.01, r * 1.05], [y + hgt, r * .92, r * .94]]; b.loft(O.map(e => [y + (e[0] - y) * 1.28, e[1] * .985, e[2] * .975]), 28, fcol, { ...h, cols: [14, 28] }); b.loft(O, 28, col, { ...h, cols: [15, 27], spec: sp, glow: gl, out: .5 }); };
  /* ciocche: coni affusolati piegati */
  const lock = (x, y, z, r, l, rx, ry, rz, col = HR, bend = .3) => b.loft([[0, r * .7, r * .6], [l * .3, r, r * .72, 0, bend * l * .1], [l * .65, r * .68, r * .5, 0, bend * l * .35], [l, r * .06, r * .06, 0, bend * l * .8]], 6, col, { ...h, r: [rx, ry, rz], t: [x, y, z], spec: .08 });
  const cap = (col, r, lo, o = {}) => hairy([[.05, r * .8, r * .68, 0, .06], [.12, r * 1.0, r * .82, 0, .05], [lo - .012, r * 1.05, r * .9, 0, .035], [lo, r * 1.06, r * 1.1, 0, .002], [lo + .035, r * 1.09, r * 1.12, 0, .004], [.31, r * 1.03, r * 1.06, 0, .008], [.365, r * .78, r * .82, 0, .01], [.4, r * .5, r * .54, 0, .012], [.42, r * .2, r * .22, 0, .012]], id === 'lira' ? 16 : 20, col, o);

  if (id === 'vega') {
    cap(HR, .196, .238, { t: [0, .004, -.002] }); visor(.175, .05, G, D, .196, 1, .3);
    for (const [x, rz, l] of [[-.14, 2.75, .15], [-.075, 2.6, .17], [.0, 2.45, .19], [.07, -2.75, .14], [.14, -2.8, .16]]) lock(x, .35, -.15 + x * x * 3, .05, l, -.25, 0, rz, HR, .2);
    b.add(To(.05, .02, 6, 14), W, { ...h, r: [.9, 0, 0], t: [0, .33, .185] });
    for (const s of [-1, 1]) b.add(Cy(.035, .04, .03, 14), W, { ...h, r: [0, 0, 1.571], t: [s * .205, .175, .01] }).add(Cy(.018, .018, .034, 10), G, { ...h, glow: 1, r: [0, 0, 1.571], t: [s * .208, .175, .01] });
  }
  if (id === 'orso') {
    hairy([[.222, .198, .198, 0, .002], [.227, .216, .219, 0, .002], [.282, .216, .219, 0, .002], [.287, .206, .21, 0, .002], [.345, .186, .19, 0, .008], [.4, .13, .14, 0, .035], [.435, .06, .07, 0, .05]], 22, A, { spec: 0, col: i => i < 3 ? W : A }).add(Sp(.05, 10, 8), W, { ...h, t: [0, .445, .07] });
    hairy([[-.12, .03, .028, 0, -.12], [-.09, .085, .06, 0, -.11], [-.03, .14, .09, 0, -.085], [.03, .165, .115, 0, -.06], [.075, .172, .13, 0, -.035], [.1, .165, .12, 0, -.02]], 18, HR, { cap: [1, 0] });
    for (const s of [-1, 1]) { lock(s * .008, .105, -.185, .034, .13, 0, 0, s * -1.85, HR, -.25); b.add(Bx(.03, .13, .06), HR, { ...h, t: [s * .183, .15, -.03] }); }
  }
  if (id === 'lira') {
    cap(HR, .191, .225, { r: [.08, 0, 0], t: [0, 0, .006] });
    for (const s of [-1, 1]) { hairy([[-.02, .03, .03], [.02, .055, .055], [.08, .088, .08, 0, .01], [.15, .085, .075, 0, .03], [.22, .055, .05, 0, .06], [.29, .008, .008, 0, .1]], 8, HR, { r: [.25, 0, s * -2.0], t: [s * .175, .25, .05], col: i => i > 2 ? 0xffa03c : HR }).add(To(.045, .02, 6, 12), G, { ...h, glow: .7, r: [1.571, 0, s * -2.0], t: [s * .19, .245, .052] }); }
    for (const [x, rz] of [[-.09, 2.7], [.0, 2.95], [.09, -2.7]]) lock(x, .345, -.142, .045, .1, -.25, 0, rz, HR, .1);
    b.loft([[.262, .2, .2, 0, .008], [.3, .195, .195, 0, .01]], 14, W, { ...h, cap: [0, 0], s: [1.09, 1, 1.09] });
    for (const s of [-1, 1]) b.add(Cy(.062, .066, .05, 11), W, { ...h, r: [1.35, 0, 0], t: [s * .072, .3, -.19] }).add(Cy(.05, .05, .06, 9), G, { ...h, glow: .35, spec: 1, r: [1.35, 0, 0], t: [s * .072, .3, -.193] });
  }
  if (id === 'kito') {
    hairy([[.13, .185, .1, 0, .09], [.2, .197, .19, 0, .014], [.26, .196, .193, 0, .012]], 20, HR, { spec: 0 });
    hairy([[.235, .2, .202, 0, .01], [.262, .207, .21, 0, .01], [.33, .196, .2, 0, .012], [.385, .14, .145, 0, .012], [.41, .05, .05, 0, .012]], 22, A, { spec: 0, col: (i, j) => i === 0 ? D : A }).add(Sp(.016, 8, 6), W, { ...h, t: [0, .413, .012] });
    b.loft([[-.2, .06, .009, 0, -.012], [-.17, .125, .012, 0, -.004], [-.1, .17, .013, 0, .004], [.02, .18, .014, 0, 0]], 16, G, { ...h, ax: 'z', r: [-.08, -.35, .04], t: [-.03, .262, -.13] });
    for (const s of [-1, 1]) b.add(Cy(.078, .085, .05, 18), D, { ...h, r: [0, 0, 1.571], t: [s * .212, .16, .015] }).add(Cy(.062, .066, .03, 18), G, { ...h, glow: .5, r: [0, 0, 1.571], t: [s * .242, .16, .015] }).add(Cy(.03, .03, .036, 12), W, { ...h, r: [0, 0, 1.571], t: [s * .243, .16, .015] });
    b.add(To(.232, .022, 6, 18, Math.PI), W, { ...h, t: [0, .2, .015], s: [1, 1.05, 1.4] });
  }
  if (id === 'nova') {
    const g = new THREE.IcosahedronGeometry(1, 4), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), n = 1 + .09 * Math.sin(x * 9 + y * 5) * Math.sin(y * 8 + z * 6) * Math.sin(z * 9 + 1); P.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < P.count; i++) { const l = Math.hypot(P.getX(i), P.getY(i), P.getZ(i)); N.setXYZ(i, P.getX(i) / l, P.getY(i) / l, P.getZ(i) / l); }
    b.add(g, (x, y) => y > hy0 + .44 * hk ? 0x6a2f86 : y > hy0 + .3 * hk ? 0x4d2160 : HR, { ...h, s: [.305, .275, .27], t: [0, .335, .085] }); cap(HR, .188, .25, { r: [.05, 0, 0] });
    b.loft([[.262, .198, .2, 0, .006], [.3, .197, .199, 0, .006]], 24, G, { ...h, cap: [0, 0], glow: .25, r: [.1, 0, 0], s: [1.08, 1, 1.09] });
    for (const s of [-1, 1]) b.add(To(.045, .009, 5, 16), G, { ...h, glow: .5, r: [0, 1.1, 0], t: [s * .196, .07, .01] });
  }
  if (id === 'rusco') { // cappuccio a punta con bordo spesso, occhi che brillano
    const K = [[-.03, .15, .15, 0, .02], [.04, .212, .2, 0, .02], [.14, .236, .222, 0, .015], [.24, .235, .226, 0, .015], [.33, .195, .2, 0, .03], [.4, .12, .14, 0, .05], [.45, .05, .07, 0, .085], [.475, .012, .02, 0, .12]];
    b.loft(K, 28, A, { ...h, cols: [-1, 15] }); b.loft(K.map(e => [e[0], e[1] * .93, e[2] * .93, 0, e[4]]), 28, D, { ...h, cols: [-1, 15], out: 0 });
    b.loft(K.slice(0, 7).map(e => [e[0], e[1] * 1.03, e[2] * 1.06, 0, e[4]]), 28, W, { ...h, cols: [-2, -1] }); b.loft(K.slice(0, 7).map(e => [e[0], e[1] * 1.03, e[2] * 1.06, 0, e[4]]), 28, W, { ...h, cols: [15, 16] });
    b.loft([[.476, .012, .02, 0, .12], [.45, .052, .072, 0, .085], [.4, .12, .145, 0, .05], [.33, .197, .206, 0, .03], [.285, .216, .236, 0, .02]], 28, A, { ...h, cols: [15, 27], col: i => i > 2 ? W : A });
    for (const [x, rz, l] of [[-.05, 2.6, .15], [.03, -2.9, .19], [.09, -2.5, .13]]) lock(x, .35, -.15, .04, l, -.3, 0, rz, HR, .1);
  }
  if (id === 'isa') {
    const S = [[.02, .09, .09, 0, 0, 2.6], [.04, .15, .15, 0, 0, 2.8], [.1, .192, .188, 0, 0, 2.9], [.22, .204, .196, 0, 0, 2.9], [.31, .186, .182, 0, 0, 2.8], [.365, .13, .13, 0, 0, 2.5], [.378, .06, .06]];
    b.loft(S, 28, A, { ...h, spec: .8 }); face(S.slice(1, 5).map(e => [e[0] + (e[0] < .1 ? .025 : e[0] > .3 ? -.012 : 0), e[1] * 1.02, e[2] * 1.03, 0, 0, e[5]]), 0x0c1820, [16, 26], { spec: .5, glow: .55, out: .6 });
    for (const s of [-1, 1]) b.add(Cy(.062, .07, .045, 18), W, { ...h, spec: .5, r: [0, 0, 1.571], t: [s * .212, .19, .01] }).add(To(.045, .01, 5, 16), G, { ...h, glow: 1.2, out: 0, r: [0, 1.571, 0], t: [s * .236, .19, .01] }); 
    b.loft([[0, .02, .03], [.1, .014, .022], [.24, .005, .01]], 8, W, { ...h, r: [.5, 0, -.16], t: [.222, .21, .02] }).add(Sp(.02, 10, 8), G, { ...h, glow: 1.3, t: [.262, .432, .128] }).loft([[0, .018, .026], [.12, .004, .008]], 8, W, { ...h, r: [.5, 0, .16], t: [-.222, .21, .02] });
    b.loft([[.05, .03, .02], [.0, .04, .016], [-.16, .034, .016], [-.2, .018, .01]], 10, W, { ...h, ax: 'z', t: [0, .372, .06], r: [0, 0, 0] });
  }
  if (id === 'zeno') {
    hairy([[.02, .15, .11, 0, .065], [.1, .197, .165, 0, .05], [.2, .204, .175, 0, .04], [.268, .206, .21, 0, .0], [.335, .19, .194, 0, .004], [.385, .125, .13, 0, .01], [.415, .04, .04, 0, .01]], 24, D, { spec: .3, col: (i, j) => i > 2 && j > 15 && j < 20 ? A : D, t: [0, .004, 0] });
    for (const s of [-1, 1]) { b.add(To(.057, .016, 5, 16), 0xd9b25a, { ...h, spec: 1, r: [.05, s * -.32, 0], t: [s * .072, .275, -.186] }).add(Sp(.054, 12, 6), G, { ...h, spec: 1, glow: .25, s: [1, 1, .4], r: [.05, s * -.32, 0], t: [s * .072, .275, -.184] }); lock(s * .004, .1, -.192, .04, .17, 0, 0, s * -1.62, HR, -.3); b.loft([[.12, .028, .05], [.03, .032, .058], [-.05, .02, .036], [-.07, .008, .014]], 7, D, { ...h, t: [s * .186, .07, .0], r: [0, 0, s * .12] }); lock(s * .15, .06, .09, .05, .13, .5, 0, s * 2.9, HR, .1); }
    b.loft([[.255, .206, .21, 0, .008], [.285, .206, .21, 0, .008]], 24, A, { ...h, cap: [0, 0] }); b.loft([[-.05, .03, .02, 0, -.13], [-.02, .045, .03, 0, -.135], [.03, .04, .02, 0, -.14]], 7, HR, h);
  }
  b.k = k0; b.oy = o0;

  /* ----- catene morbide: coda, sciarpe, lembi (a riposo pendono dall'ancora) ----- */
  const CH = { A: null, B: null, J: null }, strip = (i0, n, l, ax, ay, az, prof, colf, o = {}) => { for (let i = 0; i < n; i++) set(i0 + i, ax, ay + dy - l * i, az); b.loft(prof.map(e => [ay - e[0] * l * n, e[1], e[2], ax, az, o.e || 2]), o.n || 8, colf(0), { w: chain(i0, n, (ay + dy) * H, l * H), col: i => colf(i), ...o }); return { n, l: l * H }; };
  if (id === 'vega') CH.A = { ...strip(bCA, 4, .15, 0, 1.45 + .33 * hd, .19 * hd, [[-.02, .03, .03], [.08, .058, .055], [.25, .085, .07], [.5, .08, .062], [.75, .052, .042], [.92, .024, .02], [1, .005, .005]], i => i > 4 ? 0xff8a2e : HR, { spec: .3 }), b: 3, r: [0, .1, 1], k: 34 };
  if (id === 'rusco') { const cf = i => i > 4 ? G : i % 2 ? W : 0xc81f3e, pr = [[-.02, .05, .025], [.05, .07, .022], [.25, .085, .016], [.45, .09, .014], [.7, .098, .013], [.93, .105, .012], [1, .1, .009]]; CH.A = { ...strip(bCA, 4, .21, -.06, 1.42, .15, pr, cf, { e: 3.5 }), b: 2, r: [0, 0, 1], k: 5 }; CH.B = { ...strip(bCB, 3, .19, .09, 1.41, .14, pr, cf, { e: 3.5 }), b: 2, r: [.2, 0, 1], k: 5 }; b.loft([[1.36, .135, .135], [1.375, .175, .172], [1.43, .18, .178, 0, .005], [1.475, .15, .15, 0, .01], [1.48, .12, .12, 0, .01]], 20, W, { w: 2, col: (i) => i === 1 ? 0xc81f3e : W }); }
  if (id === 'lira') { b.loft([[1.08, .08, .035, 0, 0, 3], [1.1, .125, .07, 0, 0, 3.2], [1.24, .135, .08, 0, 0, 3.2], [1.33, .115, .066, 0, 0, 3], [1.35, .07, .035, 0, 0, 3]], 10, W, { w: 2, t: [0, -.02, c * ez + .06], col: i => i === 2 ? G : W }).add(Bx(.09, .05, .03), A, { w: 2, t: [0, 1.14, c * ez + .135] }); CH.A = { ...strip(bCA, 3, .1, .1, 1.1, c * ez + .13, [[-.02, .02, .008], [.1, .024, .008], [.9, .024, .008], [1, .03, .008]], i => i > 1 ? G : D, { e: 4 }), b: 2, r: [0, -.6, .6], k: 6 }; }
  if (id === 'kito') { CH.A = { ...strip(bCA, 3, .13, .08, 1.0, p * .8, [[-.02, .05, .012], [.1, .06, .012], [.6, .062, .011], [.94, .066, .01], [1, .06, .008]], i => i > 2 ? A : G, { e: 4 }), b: 1, r: [0, -.7, .6], k: 5 }; b.loft([[1.35, .1, .05], [1.38, .14, .085], [1.42, .145, .09], [1.44, .11, .07]], 16, W, { w: 2, t: [0, .005, .07] }); }
  if (id === 'nova') CH.A = { ...strip(bCA, 3, .12, -.05, 1.45 + .26 * hd, .21, [[-.02, .025, .01], [.1, .04, .01], [.6, .046, .009], [1, .05, .007]], i => i > 1 ? W : G, { e: 4 }), b: 3, r: [0, -.2, 1], k: 6 };
  if (id === 'orso') CH.A = { ...strip(bCA, 3, .12, .16, .99, p * .9, [[-.02, .05, .02], [.1, .06, .02], [.6, .06, .017], [1, .055, .014]], i => i % 2 ? D : W, { e: 4 }), b: 1, r: [0, -.8, .5], k: 6 };
  if (id === 'isa') { CH.A = { ...strip(bCA, 4, .13, -.07, 1.34, .13, [[-.02, .012, .012], [.1, .016, .016], [.88, .014, .014], [.92, .026, .026], [1, .008, .008]], i => i > 2 ? G : D, { gl: new Map([[G, 1.1]]) }), b: 2, r: [0, -.1, 1], k: 9 }; CH.B = { ...strip(bCB, 3, .14, .07, 1.34, .13, [[-.02, .012, .012], [.1, .016, .016], [.86, .014, .014], [.9, .026, .026], [1, .008, .008]], i => i > 2 ? G : D, { gl: new Map([[G, 1.1]]) }), b: 2, r: [0, -.1, 1], k: 9 }; }
  if (id === 'zeno') { CH.A = { ...strip(bCA, 4, .15, 0, 1.43, .14, [[-.02, .05, .03], [.08, .075, .024], [.4, .085, .018], [.8, .095, .015], [1, .09, .01]], i => i > 2 ? 0xffffff : 0xf4e3c4, { e: 3.5 }), b: 2, r: [0, 0, 1], k: 5 }; b.loft([[1.38, .12, .12], [1.4, .155, .15], [1.45, .155, .152], [1.48, .12, .12]], 14, 0xf4e3c4, { w: 2 }); }
  if (id === 'zeno' || id === 'rusco') for (const s of [0, 1]) { const k = s ? 1 : -1, y = id === 'zeno' ? 1.0 : .98; set(bJ + s, k * .1, y + dy, he * .72); b.loft([[y + .02, .1, .02], [y - .1, .118, .02, k * .012, .01], [y - .3, .125, .018, k * .02, .02], [y - .47, .1, .015, k * .03, .028], [y - .54, .03, .01, k * .05, .03]], 8, A, { w: bJ + s, t: [k * .095, 0, he * .72], r: [0, 0, 0], col: i => i > 2 ? (id === 'zeno' ? W : D) : A }); }
  CH.J = { l: (id === 'zeno' || id === 'rusco' ? .45 : .2) * H, k: id === 'zeno' || id === 'rusco' ? 8 : 26 };

  /* ----- tavola: profilo [z, mezza larghezza, y] + sagoma con bisello ----- */
  b.k = 1; b.oy = 0;
  const BP = {
    vega: [[-1.36, .02, .1], [-1.2, .09, .065], [-.85, .18, .02], [-.4, .245, 0], [.1, .255, 0], [.55, .24, 0], [.85, .27, .03], [1.02, .2, .07]],
    orso: [[-1.12, .27, .15], [-1.04, .33, .11], [-.8, .37, .03], [-.4, .375, 0], [.1, .36, 0], [.5, .375, 0], [.85, .38, .03], [1.02, .33, .08]],
    lira: [[-.98, .06, .12], [-.94, .19, .1], [-.75, .31, .04], [-.4, .355, 0], [.1, .33, 0], [.45, .35, 0], [.78, .3, .05], [.93, .16, .12]],
    kito: [[-1.18, .08, .2], [-1.12, .19, .17], [-.85, .27, .06], [-.45, .28, 0], [.05, .275, 0], [.5, .28, 0], [.86, .27, .06], [1.08, .18, .17]],
    nova: [[-1.24, .02, .08], [-1.02, .11, .05], [-.7, .2, .015], [-.3, .27, 0], [.1, .31, 0], [.5, .37, 0], [.8, .45, .02], [.95, .3, .04]],
    rusco: [[-1.26, .1, .06], [-1.1, .17, .04], [-.8, .2, .01], [-.5, .3, 0], [-.1, .24, 0], [.3, .27, 0], [.7, .35, .02], [1.0, .22, .1]],
    isa: [[-1.12, .14, .03], [-1.0, .22, .02], [-.7, .25, 0], [-.35, .25, 0], [.1, .22, 0], [.5, .25, 0], [.8, .25, 0], [.98, .19, .02]],
    zeno: [[-1.3, .05, .16], [-1.2, .15, .13], [-.9, .25, .05], [-.45, .3, 0], [.05, .31, 0], [.5, .3, 0], [.9, .24, .04], [1.14, .1, .1]] }[id];
  const SEC = [[-.8, .058], [-.4, .044], [0, .04], [.4, .044], [.8, .058], [.96, .036], [1, .008], [.93, -.03], [.66, -.062], [0, -.072], [-.66, -.062], [-.93, -.03], [-1, .008], [-.96, .036]], sec = catm(BP, id === 'lira' ? 13 : 21).map((e, i) => [e[0], Math.max(.012, e[1]), [.22, .6, .86][Math.min(i, (id === 'lira' ? 13 : 21) - i)] || 1, 0, e[2]]), z0 = -1.3, zl = 2.5;
  const buv = o => (x, y, z) => [(o + 4 + 152 * clamp(.5 + x / .78, 0, 1)) / 1024, 1 - clamp((z - z0) / zl, .004, .996)], gm = new Map([[G, .95]]);
  b.loft(sec, 0, A, { ax: 'z', sec: SEC, w: 0, spec: .55, gl: gm, hj: j => j < 4 ? 1 : 0, tex: (i, j) => j < 4 ? buv(0) : j > 7 && j < 10 ? buv(160) : null, col: (i, j) => j === 4 || j === 13 ? W : j === 6 || j === 11 ? G : j === 5 || j === 12 ? A : D });
  /* piastre repulsive e anelli di luce sotto */
  for (const z of [-.55, .5]) { const r = id === 'orso' ? .22 : .165; b.add(Cy(r, r * .8, .05, 14), D, { t: [0, -.085, z], spec: .5 }).add(Cy(r * .62, r * .62, .02, 12), G, { t: [0, -.112, z], glow: 1.3, out: 0 }).add(To(r * .98, .014, 3, 18), G, { r: [1.571, 0, 0], t: [0, -.125, z], glow: 1.3, out: 0 }).add(To(r * 1.35, .009, 3, 22), G, { r: [1.571, 0, 0], t: [0, -.19, z], glow: 1.4, out: 0 }); }
  /* motori gemelli */
  const tx = { vega: .15, orso: .25, lira: .17, kito: .14, nova: .3, rusco: .2, isa: .27, zeno: .17 }[id], tr = { vega: .062, orso: .105, lira: .085, kito: .07, nova: .075, rusco: .075, isa: .065, zeno: .09 }[id], tz = { vega: .86, orso: .82, lira: .7, kito: .8, nova: .74, rusco: .8, isa: .8, zeno: .86 }[id], ty = .085 + tr * .55;
  for (const s of [0, 1]) {
    const k = s ? 1 : -1, t = [k * tx, ty, tz]; bind[bF + s].set(k * tx, ty, tz + .2);
    b.loft([[-.3, tr * .25, tr * .25, 0, -tr * .3], [-.24, tr * .7, tr * .7, 0, -tr * .15], [-.1, tr * 1.05, tr * 1.05], [.05, tr * 1.08, tr * 1.08], [.06, tr * 1.2, tr * 1.2], [.11, tr * 1.2, tr * 1.2], [.12, tr * 1.0, tr], [.2, tr * .86, tr * .86], [.17, tr * .7, tr * .7]], 10, A, { ax: 'z', w: 0, t, spec: .6, gl: gm, col: i => i < 1 ? D : i < 2 ? W : i < 4 ? A : i === 4 ? G : D, hard: [4, 6] });
    b.add(new THREE.CircleGeometry(tr * .74, 14), 0xffffff, { t: [t[0], t[1], tz + .185], glow: 1.4, out: 0 });
    b.add(Bx(.05, .06, .2), D, { t: [k * tx, .06, tz - .05] });
    for (const [r, l, c, f] of [[1, 1, G, .6], [.6, .62, 0xffffff, .9]]) { const g = new THREE.CylinderGeometry(tr * .82 * r, tr * .12 * r, l, 10, 3, true); g.translate(0, -l / 2, 0); g.rotateX(-1.5708); b.add(g, c, { w: bF + s, t: [k * tx, ty, tz + .2], glow: 1.2, fl: f, out: 0 }); }
  }
  const fin = (x, y, z, h, l, col, rz, sw = .16, gl = 0) => b.loft([[0, .016, l / 2, 0, 0], [h * .5, .013, l * .4, 0, sw * .5], [h, .006, l * .22, 0, sw]], 8, col, { t: [x, y, z], r: [0, 0, rz], glow: gl, spec: .4, e: 2 });
  if (id === 'vega') for (const k of [-1, 1]) { fin(k * .25, .03, .8, .2, .3, W, -k * .55, .2); fin(k * .2, .03, -.62, .07, .3, G, -k * 1.0, .1, .7); }
  if (id === 'orso') { b.loft([[-.3, .035, .035], [.3, .035, .035]], 10, D, { r: [0, 0, 1.571], t: [0, .22, -1.08], spec: .5 }); for (const k of [-1, 1]) b.add(Bx(.05, .16, .05), D, { t: [k * .22, .14, -1.06], r: [.3, 0, 0] }).add(Cy(.055, .055, .04, 14), G, { r: [1.571, 0, 0], t: [k * .13, .19, -1.115], glow: 1 }).add(Bx(.06, .09, .7), W, { t: [k * .39, .01, -.02] }); }
  if (id === 'lira') for (const k of [-1, 1]) b.add(Sp(.085, 14, 10), A, { t: [k * .29, .04, -.62], spec: .6 }).add(Sp(.05, 12, 8), G, { t: [k * .33, .055, -.66], glow: .9 });
  if (id === 'kito') for (const k of [-1, 1]) b.add(Bx(.03, .05, .5), G, { t: [k * .285, .0, .03], glow: .8 });
  if (id === 'nova') for (const k of [-1, 1]) { fin(k * .43, .02, .74, .24, .28, A, -k * .95, .22); fin(k * .4, .02, .72, .13, .16, G, -k * .3, .1, .7); }
  if (id === 'rusco') { for (const k of [-1, 1]) for (let i = 0; i < 3; i++) fin(k * (.22 + i * .02), .02, -.62 + i * .55, .15, .2, i % 2 ? D : W, -k * 1.25, .14); fin(0, .1, .84, .26, .3, W, 0, .2); }
  if (id === 'isa') for (const k of [-1, 1]) b.loft([[-1.12, .02, .02, 0, .02], [-1.02, .045, .04, 0, .01], [-.5, .055, .05], [.5, .055, .05], [.7, .045, .05]], 12, A, { ax: 'z', t: [k * .29, .01, 0], spec: .8, col: i => i === 2 ? W : A }).add(Bx(.012, .02, .8), G, { t: [k * .347, .02, 0], glow: 1.1, out: 0 });
  if (id === 'zeno') { fin(0, .08, .9, .34, .34, W, 0, .2); b.add(Sp(.03, 8, 6), G, { t: [0, .43, 1.1], glow: 1 }); for (const k of [-1, 1]) fin(k * .24, .03, -.72, .15, .22, A, -k * 1.4, .08); }
  const g = b.build(); g.userData = { bind, CH, tz }; return g;
}

/* ---------- materiali ---------- */
const rT = { value: 0 };
function riderMats(tex) {
  const uF = { value: new THREE.Vector2() }, uni = THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog]); uni.map = { value: tex }; uni.uF = uF; uni.uT = rT; uni.uH = { value: 0 };
  const vs = (out) => `#include <common>
#include <skinning_pars_vertex>
#include <fog_pars_vertex>
attribute vec4 mt;${out ? 'attribute vec3 on;' : ''}varying vec3 vN,vP,vC;varying vec2 vU;varying vec4 vM;uniform vec2 uF;
void main(){vC=color;vM=mt;vU=uv;if(mt.z<-.5)vU+=uF;
#include <skinbase_vertex>
vec3 objectNormal=${out ? 'on' : 'normal'};
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);vN=normalize(normalMatrix*objectNormal);vP=-mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;
${out ? 'float px=.0046*min(1.,.25+7./max(1.,-mvPosition.z));vec2 e=vN.xy/max(.35,length(vN.xy));gl_Position.xy+=e*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*px*mt.w*gl_Position.w;gl_Position.z+=.0004*gl_Position.w;if(mt.w<.01)gl_Position=vec4(3.,3.,3.,1.);' : ''}
#include <fog_vertex>
}`;
  const fs = `#include <common>
#include <lights_pars_begin>
#include <fog_pars_fragment>
uniform sampler2D map;uniform float uT,uH;varying vec3 vN,vP,vC;varying vec2 vU;varying vec4 vM;
void main(){vec3 c=vC;
if(vM.z>.01){float v=1.-vU.y,a=vU.x*6.2832,n=.5+.25*sin(a*3.+uT*31.+v*7.)+.25*sin(a*2.-uT*47.+v*13.);if(v>.42+.6*n)discard;gl_FragColor=vec4(mix(vec3(1.),mix(c*1.35,c*c*.9,v*v),smoothstep(.0,.35,v+(1.-vM.z)*.4)),1.);
#include <colorspace_fragment>
return;}
if(vU.x>=0.){vec4 t=texture2D(map,vU);c=c*(1.-t.a)+t.rgb;}
vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(vP),L=vec3(.3,.8,.5),lc=vec3(1.),hc=vec3(.6,.7,1.);
#if NUM_DIR_LIGHTS>0
L=directionalLights[0].direction;lc=directionalLights[0].color;
#endif
#if NUM_HEMI_LIGHTS>0
hc=hemisphereLights[0].skyColor;
#endif
lc/=max(.001,max(lc.r,max(lc.g,lc.b)));hc/=max(.001,max(hc.r,max(hc.g,hc.b)));
float nl=dot(N,L)*.5+.5,w=max(fwidth(nl),.006),a=smoothstep(.5-w,.5+w,nl),b=smoothstep(.27-w,.27+w,nl),nv=max(0.,dot(N,V));
vec3 sat=c*c/max(.04,max(c.r,max(c.g,c.b))),sh=mix(c,sat,.45)*mix(vec3(.5,.46,.72),hc*.62,.35);
vec3 o=mix(sh*mix(.68,1.,b),c*mix(vec3(1.),lc,.55)*1.08,a);
float up=smoothstep(-.2,.6,N.y+N.x*.0),rw=fwidth(nv)+.01,rim=smoothstep(.36+rw,.36-rw,nv)*up;o+=mix(hc,vec3(1.),.45)*rim*(.2+.25*a)*(.35+c);
if(vM.y>.01){vec3 h=normalize(L+V);float s=dot(N,h),sw=fwidth(s)+.002,t=mix(.9,.965,vM.y);o+=smoothstep(t-sw,t+sw,s)*vM.y*.75;float ry=reflect(-V,N).y,yw=fwidth(ry)+.01;o+=(smoothstep(.3-yw,.3+yw,ry)-smoothstep(.52-yw,.52+yw,ry))*vM.y*vM.y*.28;}
o=mix(o,c*1.25+.06,min(1.,vM.x));o=mix(o,vec3(1.,.9,.85),uH);
gl_FragColor=vec4(o,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;
  const mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vs(false), fragmentShader: fs, lights: true, fog: true, vertexColors: true, side: THREE.DoubleSide });
  const uo = THREE.UniformsUtils.clone(THREE.UniformsLib.fog); uo.uF = uF;
  const omat = new THREE.ShaderMaterial({ uniforms: uo, vertexShader: vs(true), fragmentShader: '#include <common>\n#include <fog_pars_fragment>\nvarying vec3 vN,vP,vC;varying vec2 vU;varying vec4 vM;void main(){gl_FragColor=vec4(vC*vC*.16+vec3(.012,.01,.03),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}', fog: true, vertexColors: true, side: THREE.BackSide });
  return { mat, omat, uF, uH: uni.uH };
}

/* ---------- canali di posa ----------
   f = verso dove guarda il busto (lato della tavola), a = verso la punta, y = su. h bacino, c petto, k testa,
   F mano davanti, R mano dietro (relative al bacino, o alla tavola se FG/RG=1), p/q piede davanti/dietro (pD/qD = staccato), b tavola */
const CN = 'hy hf ha hp hw hr cp cw cr kp kw kr Ff Fy Fa FG Rf Ry Ra RG pf py pa pD qf qy qa qD bp bw br by bf ba cF cR sq'.split(' '), NC = CN.length, I = {}; CN.forEach((n, i) => I[n] = i);
const OM = new Float32Array(NC), ZE = new Float32Array(NC); CN.forEach((n, i) => { const g = n[0]; OM[i] = g === 'h' ? 15 : g === 'c' ? 13 : g === 'k' ? 17 : g === 'F' || g === 'R' ? 12.5 : g === 'b' ? 24 : g === 's' ? 24 : 30; ZE[i] = g === 'h' ? .55 : g === 'c' ? .6 : g === 'k' ? .75 : g === 'F' || g === 'R' ? .5 : g === 's' ? .32 : .85; }); OM[I.FG] = OM[I.RG] = 24; ZE[I.FG] = ZE[I.RG] = 1; OM[I.cF] = OM[I.cR] = 20; ZE[I.cF] = ZE[I.cR] = .9;
/* chiavi: [t, {canale: valore}]; canale assente in una chiave = posa di base */
function keys(...K) { const cs = [...new Set(K.flatMap(k => Object.keys(k[1])))]; return { t: K.map(k => k[0]), c: cs.map(n => I[n]), v: K.map(k => cs.map(n => k[1][n] ?? 0)), w: K.map(k => cs.map(n => n in k[1] ? 1 : 0)) }; }
function applyKeys(k, t, o, W = 1) { const T = k.t, n = T.length; let i = 0; while (i < n - 2 && t > T[i + 1]) i++; let u = n < 2 ? 0 : clamp((t - T[i]) / (T[i + 1] - T[i]), 0, 1); u = u * u * (3 - 2 * u); const j = Math.min(n - 1, i + 1), c = k.c; for (let q = 0; q < c.length; q++) { const w0 = k.w[i][q], w1 = k.w[j][q], w = w0 + (w1 - w0) * u; if (w <= 0) continue; const v = w0 && w1 ? k.v[i][q] + (k.v[j][q] - k.v[i][q]) * u : w0 ? k.v[i][q] : k.v[j][q]; o[c[q]] += (v - o[c[q]]) * w * W; } }
const X = (...o) => Object.assign({}, ...o);
const tuck = { hy: .44, hf: -.1, cp: 1.0, hp: .7, cF: 1, cR: 1 }, open = { hy: .74, cp: .15, Ff: .1, Fy: .5, Fa: .62, Rf: .1, Ry: .55, Ra: -.62 }, wind = { hy: .4, cp: .7, Ff: -.2, Fy: .1, Fa: .4, Rf: -.3, Ry: .1, Ra: -.4 };
const indy = { hy: .42, hf: -.14, hp: .6, cp: .95, cr: -.1, RG: 1, Rf: .27, Ry: .03, Ra: -.02, cR: 1, Ff: -.35, Fy: .82, Fa: .5, kw: .5 };
const TRK = {
  spin360: keys([0, X(wind, { cw: 1.35 })], [.22, { hy: .6, cp: .35, cw: .25, kw: -.6, Ff: .28, Fy: .34, Fa: .08, Rf: .3, Ry: .3, Ra: -.06, cF: 1, cR: 1 }], [.62, { hy: .52, cp: .45, cw: .4, kw: -.5, Ff: .3, Fy: .3, Fa: .06, Rf: .3, Ry: .26, Ra: -.06, cF: 1, cR: 1 }], [.86, open], [1, {}]),
  spin720: keys([0, X(wind, { cw: 1.45 })], [.16, { hy: .5, cp: .5, cw: .1, kw: -.7, Ff: .3, Fy: .42, Fa: .1, Rf: .26, Ry: .62, Ra: .1, cF: 1, cR: 1 }], [.72, { hy: .46, cp: .6, cw: .3, kw: -.6, Ff: .3, Fy: .4, Fa: .06, Rf: .26, Ry: .6, Ra: .08, cF: 1, cR: 1 }], [.88, open], [1, {}]),
  backflip: keys([0, { hy: .4, cp: .1, Ff: .3, Fy: -.05, Fa: .4, Rf: .3, Ry: -.05, Ra: -.4 }], [.18, { hy: .72, hf: .05, cp: -.35, kp: -.7, Ff: .15, Fy: .95, Fa: .3, Rf: .15, Ry: .95, Ra: -.3 }], [.42, X(tuck, { kp: -.3, Ff: .36, Fy: -.02, Fa: .24, Rf: .36, Ry: -.02, Ra: -.24 })], [.68, X(tuck, { kp: -.5, Ff: .36, Fy: -.02, Fa: .24, Rf: .36, Ry: -.02, Ra: -.24 })], [.86, open], [1, {}]),
  frontflip: keys([0, { hy: .7, cp: -.1, Ff: 0, Fy: .95, Fa: .4, Rf: 0, Ry: .95, Ra: -.3 }], [.22, X(tuck, { kp: .6, cp: 1.2, Ff: .3, Fy: .0, Fa: .34, Rf: .3, Ry: .0, Ra: -.2 })], [.66, X(tuck, { kp: .5, cp: 1.15, FG: 1, Ff: .26, Fy: .04, Fa: .3, Rf: .34, Ry: 0, Ra: -.2 })], [.86, X(open, { cp: -.05 })], [1, {}]),
  barrel: keys([0, X(wind, { cr: -.3 })], [.2, { hy: .74, cp: 0, Ff: 0, Fy: .5, Fa: .75, Rf: 0, Ry: .5, Ra: -.75 }], [.5, { hy: .6, cp: .25, Ff: .22, Fy: .34, Fa: -.1, Rf: .26, Ry: .4, Ra: .12, cF: 1, cR: 1 }], [.84, open], [1, {}]),
  kickflip: keys([0, { hy: .42, cp: .7, Ff: .2, Fy: .1, Fa: .5, Rf: .2, Ry: .1, Ra: -.5 }], [.16, { hy: .8, cp: .3, pD: 1, pf: .16, py: .3, pa: .16, qD: 1, qy: .34, kp: .5, Ff: 0, Fy: .62, Fa: .66, Rf: 0, Ry: .66, Ra: -.62 }], [.62, { hy: .82, cp: .45, pD: 1, pf: .02, py: .42, pa: .02, qD: 1, qy: .42, kp: .75, Ff: -.05, Fy: .72, Fa: .6, Rf: -.05, Ry: .74, Ra: -.6 }], [.78, { hy: .74, cp: .4, kp: .6, Ff: .1, Fy: .5, Fa: .64, Rf: .1, Ry: .5, Ra: -.64 }], [1, { hy: .5 }]),
  shuvit: keys([0, { hy: .42, cp: .6, cw: 1.2, Ff: -.2, Fy: .2, Fa: .5, Rf: -.2, Ry: .2, Ra: -.5 }], [.16, { hy: .8, cp: .25, pD: 1, py: .3, pa: -.1, qD: 1, qy: .32, qf: -.12, qa: .1, kp: .5, Ff: .35, Fy: .55, Fa: .55, Rf: -.3, Ry: .6, Ra: -.55 }], [.64, { hy: .8, cp: .4, pD: 1, py: .38, pa: -.08, qD: 1, qy: .38, qa: .08, kp: .75, Ff: .1, Fy: .66, Fa: .66, Rf: .0, Ry: .66, Ra: -.66 }], [.8, { hy: .72, cp: .4, kp: .6 }], [1, { hy: .5 }]),
  method: keys([0, wind], [.26, { hy: .5, hf: .16, hp: -.25, cp: -.25, cw: .55, br: -.95, bf: -.3, by: .2, bw: .3, FG: 1, Ff: -.27, Fy: .02, Fa: .1, cF: 1, Rf: -.1, Ry: .95, Ra: -.5, kw: -.2, kp: -.1 }], [.7, { hy: .5, hf: .2, hp: -.3, cp: -.4, cw: .5, br: -1.15, bf: -.36, by: .26, bw: .5, FG: 1, Ff: -.27, Fy: .02, Fa: .1, cF: 1, Rf: -.2, Ry: 1.05, Ra: -.4, kw: -.3, kp: -.2 }], [.88, open], [1, {}]),
  indy: keys([0, wind], [.26, X(indy, { br: .25, by: .1 })], [.7, X(indy, { br: .35, by: .14, bw: .45, bp: .15, Fy: .95, cp: .85 })], [.88, open], [1, {}]),
  superman: keys([0, { hy: .4, cp: .6, FG: 1, Ff: .24, Fy: .03, Fa: .3, RG: 1, Rf: .24, Ry: .03, Ra: 0, cF: 1, cR: 1 }], [.26, { hy: .92, ha: .1, hp: 1.35, hw: .15, cp: 1.3, cw: .1, kp: .3, kw: 0, ba: 1.12, by: .95, bp: .12, FG: 1, Ff: .25, Fy: .03, Fa: -.5, RG: 1, Rf: -.25, Ry: .03, Ra: -.5, cF: 1, cR: 1, pD: 1, pf: .1, py: .84, pa: -1.15, qD: 1, qf: -.1, qy: .98, qa: -.5 }], [.66, { hy: .98, ha: .06, hp: 1.5, hw: .1, cp: 1.42, cw: .05, kp: .25, kw: 0, ba: 1.18, by: 1.02, bp: .2, FG: 1, Ff: .25, Fy: .03, Fa: -.5, RG: 1, Rf: -.25, Ry: .03, Ra: -.5, cF: 1, cR: 1, pD: 1, pf: .12, py: .98, pa: -1.25, qD: 1, qf: -.12, qy: 1.1, qa: -.55 }], [.86, { hy: .62, cp: .7, FG: 1, Ff: .24, Fy: .03, Fa: .15, RG: 1, Rf: .24, Ry: .03, Ra: -.1, by: .1, ba: .1 }], [1, {}]),
  rodeo: keys([0, wind], [.24, X(indy, { cw: .3, by: .08 })], [.7, X(indy, { cw: .4, by: .1, br: .3, kw: -.5 })], [.88, open], [1, {}]),
  cork: keys([0, X(wind, { cw: 1.4 })], [.24, { hy: .56, cp: .2, cw: .2, kw: -.8, Ff: -.05, Fy: .72, Fa: .1, Rf: .3, Ry: .2, Ra: -.35, cF: 1, cr: .3 }], [.7, { hy: .5, cp: .35, cw: .3, kw: -.7, Ff: -.05, Fy: .72, Fa: .08, Rf: .34, Ry: .1, Ra: -.3, cF: 1, cr: .3 }], [.88, open], [1, {}]),
  handplant: keys([0, wind], [.28, { hy: .55, cp: -.05, cr: -.25, FG: 1, Ff: .27, Fy: .03, Fa: .28, cF: 1, Rf: .02, Ry: 1.2, Ra: -.12, cR: -.3, kp: -.5, bw: .2 }], [.68, { hy: .5, cp: -.1, cr: -.3, FG: 1, Ff: .27, Fy: .03, Fa: .28, cF: 1, Rf: .02, Ry: 1.22, Ra: -.12, cR: -.3, kp: -.5, bw: .45, br: .2 }], [.88, open], [1, {}]),
  mctwist: keys([0, X(wind, { cw: 1.4 })], [.22, { hy: .42, cp: 1.0, hp: .6, FG: 1, Ff: .27, Fy: .03, Fa: .2, cF: 1, Rf: -.3, Ry: .8, Ra: -.4, kw: -.5 }], [.7, { hy: .4, cp: 1.1, hp: .6, FG: 1, Ff: .27, Fy: .03, Fa: .2, cF: 1, Rf: -.35, Ry: .9, Ra: -.3, kw: -.5, br: .3 }], [.88, open], [1, {}])
};
const GRD = {
  '50-50': keys([0, { hy: .56, cp: .4, Ff: .05, Fy: .5, Fa: .64, Rf: .05, Ry: .55, Ra: -.64 }]),
  nosegrind: keys([0, { hy: .54, ha: .24, bp: -.34, by: .1, cp: .45, cr: .15, hr: .2, Ff: .3, Fy: .22, Fa: .5, Rf: -.15, Ry: .85, Ra: -.6 }]),
  boardslide: keys([0, { hy: .5, hf: -.12, bw: 1.45, hw: .2, cw: -.35, cp: .4, kw: 0, Ff: .3, Fy: .42, Fa: .6, Rf: -.3, Ry: .6, Ra: -.5 }]),
  tailslide: keys([0, { hy: .5, ha: -.2, bw: 1.0, bp: .3, by: .08, hw: .5, cw: 0, cp: .5, cr: -.2, Ff: .1, Fy: .66, Fa: .66, Rf: -.2, Ry: .3, Ra: -.6 }]) };
const DRV = {
  push: keys([0, { hy: .52, cp: .7, ha: -.05 }], [.3, { hy: .46, hf: .12, ha: .16, cp: .85, cr: .2, qD: 1, qf: .5, qy: -.34, qa: .2, Ff: .3, Fy: .1, Fa: -.1, Rf: .1, Ry: .4, Ra: .3 }], [.62, { hy: .5, hf: .1, ha: .28, cp: .95, cr: .35, qD: 1, qf: .48, qy: -.3, qa: -.55, Ff: .2, Fy: .35, Fa: .6, Rf: -.2, Ry: .3, Ra: -.6 }], [.82, { hy: .5, cp: .8, qD: 1, qf: .1, qy: .2, qa: -.2 }], [1, {}]),
  hit: keys([0, { hy: .8, hf: -.2, cp: -.5, kp: -.5, Ff: .5, Fy: .8, Fa: .4, Rf: .5, Ry: .8, Ra: -.4 }], [.3, { hy: .5, hf: -.3, cp: 1.2, hr: -.3, cr: -.4, kp: .5, qD: .8, qy: .4, qf: -.2, Ff: -.3, Fy: .9, Fa: .5, Rf: .5, Ry: .5, Ra: -.6 }], [.6, { hy: .42, hf: .1, cp: .9, cr: .4, Ff: .5, Fy: .1, Fa: .5, Rf: -.4, Ry: .8, Ra: -.4 }], [1, { hy: .5 }]) };
/* menu: posa con carattere; win: ciclo di esultanza. Uno diverso a testa */
const MENU = {
  vega: keys([0, { hy: .77, ha: -.05, hr: -.12, hw: .75, cw: .55, cp: -.05, cr: .08, kr: .1, Ff: .02, Fy: .02, Fa: .2, cF: 1, Rf: .16, Ry: .02, Ra: -.36, cR: .3 }]),
  orso: keys([0, { hy: .7, hw: .8, cw: .65, cp: -.1, Ff: .1, Fy: .1, Fa: .42, Rf: .12, Ry: .1, Ra: -.4, cF: 1, cR: 1, kp: .1 }]),
  lira: keys([0, { hy: .74, hw: .7, cw: .6, cp: .12, cr: .15, kr: .18, Ff: -.14, Fy: .88, Fa: .8, cF: -.35, Rf: .12, Ry: .0, Ra: -.42 }], [.5, { hy: .7, hw: .7, cw: .6, cp: .12, cr: .15, kr: -.06, Ff: -.14, Fy: 1.02, Fa: .62, cF: -.35, Rf: .12, Ry: .04, Ra: -.44 }], [1, { hy: .74, hw: .7, cw: .6, cp: .12, cr: .15, kr: .18, Ff: -.14, Fy: .88, Fa: .8, cF: -.35, Rf: .12, Ry: .0, Ra: -.42 }]),
  kito: keys([0, { hy: .74, hf: -.04, hw: .8, cw: .7, cp: .18, hr: .1, cr: -.08, Ff: .1, Fy: -.02, Fa: .26, Rf: .2, Ry: .66, Ra: -.24, cR: .5, kr: -.12, kp: .1 }]),
  nova: keys([0, { hy: .77, hw: .8, cw: .55, cp: -.08, hr: .2, cr: -.14, kr: -.12, Ff: .06, Fy: .06, Fa: .24, cF: .8, Rf: .22, Ry: .95, Ra: -.4, cR: -.2 }]),
  rusco: keys([0, { hy: .42, hf: -.16, hw: 1, cw: .55, cp: .75, hp: .5, kp: -.05, Ff: .42, Fy: .08, Fa: .34, Rf: .4, Ry: .02, Ra: -.3, cF: .7, cR: .7 }]),
  isa: keys([0, { hy: .78, hw: .75, cw: .6, cp: -.04, Ff: -.2, Fy: .12, Fa: .1, Rf: -.2, Ry: .12, Ra: -.08, cF: .5, cR: .5, kr: .2 }]),
  zeno: keys([0, { hy: .77, hw: .75, cw: .6, cp: -.06, Ff: .14, Fy: .74, Fa: .4, cF: -.1, Rf: -.02, Ry: .05, Ra: -.26, cR: 1, kp: -.08 }]) };
const up2 = { hy: .78, hw: .6, cw: .45, cp: -.2 };
const WIN = {
  vega: [1.1, keys([0, X(up2, { hy: .6, Ff: .2, Fy: .5, Fa: .3, Rf: .2, Ry: .7, Ra: -.1, cR: 1, cF: 1 })], [.3, X(up2, { hy: .8, Ff: .1, Fy: .3, Fa: .4, Rf: .1, Ry: 1.25, Ra: -.12, cR: 1, cF: 1 })], [.6, X(up2, { Ff: .1, Fy: .3, Fa: .4, Rf: .1, Ry: 1.2, Ra: -.12, cR: 1, cF: 1 })], [1, X(up2, { hy: .6, Ff: .2, Fy: .5, Fa: .3, Rf: .2, Ry: .7, Ra: -.1, cR: 1, cF: 1 })])],
  orso: [1.6, keys([0, X(up2, { Ff: -.12, Fy: .82, Fa: .6, Rf: -.05, Ry: .82, Ra: -.62, cF: 1, cR: 1, cr: .15 })], [.5, X(up2, { hy: .62, cp: .3, Ff: .3, Fy: .16, Fa: .2, Rf: .3, Ry: .16, Ra: -.2, cF: 1, cR: 1 })], [1, X(up2, { Ff: -.12, Fy: .82, Fa: .6, Rf: -.05, Ry: .82, Ra: -.62, cF: 1, cR: 1, cr: .15 })])],
  lira: [.7, keys([0, X(up2, { hy: .45, cp: .4, Ff: .2, Fy: .4, Fa: .5, Rf: .2, Ry: .4, Ra: -.5 })], [.45, X(up2, { hy: .95, pD: 1, py: .35, pf: -.2, qD: 1, qy: .3, qf: -.25, Ff: 0, Fy: 1.3, Fa: .4, Rf: 0, Ry: 1.3, Ra: -.4, cF: -.4, cR: -.4 })], [1, X(up2, { hy: .45, cp: .4, Ff: .2, Fy: .4, Fa: .5, Rf: .2, Ry: .4, Ra: -.5 })])],
  kito: [1.2, keys([0, X(up2, { hy: .7, cr: .2, Ff: -.08, Fy: .75, Fa: .62, Rf: .1, Ry: .3, Ra: -.4, kp: .3 })], [.5, X(up2, { hy: .62, cr: -.2, hr: .15, Ff: .1, Fy: .35, Fa: .5, Rf: .25, Ry: 1.05, Ra: -.4, kp: -.1 })], [1, X(up2, { hy: .7, cr: .2, Ff: -.08, Fy: .75, Fa: .62, Rf: .1, Ry: .3, Ra: -.4, kp: .3 })])],
  nova: [1.8, keys([0, X(up2, { cr: .2, Ff: 0, Fy: 1.2, Fa: .5, Rf: .05, Ry: .05, Ra: -.25, cR: .8 })], [.5, X(up2, { hy: .7, cr: -.2, hr: .2, Ff: .1, Fy: .05, Fa: .25, cF: .8, Rf: 0, Ry: 1.2, Ra: -.5 })], [1, X(up2, { cr: .2, Ff: 0, Fy: 1.2, Fa: .5, Rf: .05, Ry: .05, Ra: -.25, cR: .8 })])],
  rusco: [1.5, keys([0, X(up2, { cp: .1, kp: .3, Ff: .3, Fy: .4, Fa: -.05, Rf: .3, Ry: .42, Ra: .08, cF: 1, cR: 1 })], [.5, X(up2, { cp: -.1, Ff: 0, Fy: .5, Fa: .7, Rf: 0, Ry: .5, Ra: -.7, kp: -.3 })], [1, X(up2, { cp: .1, kp: .3, Ff: .3, Fy: .4, Fa: -.05, Rf: .3, Ry: .42, Ra: .08, cF: 1, cR: 1 })])],
  isa: [1.4, keys([0, X(up2, { Ff: .2, Fy: .4, Fa: .5, Rf: .2, Ry: .9, Ra: -.5, kr: .25, cF: .6, cR: .6 })], [.42, X(up2, { Ff: .2, Fy: .4, Fa: .5, Rf: .2, Ry: .9, Ra: -.5, kr: .25, cF: .6, cR: .6 })], [.5, X(up2, { Ff: .2, Fy: .9, Fa: .5, Rf: .2, Ry: .4, Ra: -.5, kr: -.25, cF: .6, cR: .6 })], [.92, X(up2, { Ff: .2, Fy: .9, Fa: .5, Rf: .2, Ry: .4, Ra: -.5, kr: -.25, cF: .6, cR: .6 })], [1, X(up2, { Ff: .2, Fy: .4, Fa: .5, Rf: .2, Ry: .9, Ra: -.5, kr: .25 })])],
  zeno: [2.4, keys([0, X(up2, { Ff: .24, Fy: .76, Fa: .12, Rf: 0, Ry: .05, Ra: -.25, cF: -.1 })], [.4, X(up2, { Ff: .3, Fy: .8, Fa: .5, Rf: 0, Ry: .05, Ra: -.25, cF: -.1 })], [.7, X(up2, { hy: .66, cp: .8, kp: .4, Ff: .35, Fy: .1, Fa: .1, Rf: -.3, Ry: .3, Ra: -.5 })], [1, X(up2, { Ff: .24, Fy: .76, Fa: .12, Rf: 0, Ry: .05, Ra: -.25, cF: -.1 })])] };

/* rotazione: parte forte, si ferma quasi in cima, scatta alla presa */
const SPN = new Float32Array(65); { let s = 0; for (let i = 1; i < 65; i++) { const t = (i - .5) / 64; s += sst(0, .1, t) * sst(1, .86, t) * (1 + .55 * Math.cos(t * 6.2832)); SPN[i] = s; } for (let i = 0; i < 65; i++) SPN[i] /= s; }
const spinE = t => { const u = clamp(t, 0, 1) * 64, i = Math.min(63, u | 0); return SPN[i] + (SPN[i + 1] - SPN[i]) * (u - i); };

/* ---------- posa ---------- */
const _p = Array.from({ length: 10 }, () => new V3()), _q = Array.from({ length: 6 }, () => new THREE.Quaternion()), _eu = new THREE.Euler(0, 0, 0, 'YXZ'), TG = new Float32Array(NC), _bx = new V3(), _by = new V3(), _bz = new V3(), _jn = new V3(), _ax = new V3();
const RGEO = {};
class RiderMesh {
  constructor(d) {
    const K = RGEO[d.id] || (RGEO[d.id] = { geo: riderGeo(d), tex: riderAtlas(d) }), M = riderMats(K.tex); this.d = d; this.q = RBODY[d.id]; this.bd = K.geo.userData.bind; this.CH = K.geo.userData.CH;
    this.root = new THREE.Group(); this.root.matrixAutoUpdate = false; this.tilt = new THREE.Group(); this.rig = new THREE.Group(); this.root.add(this.tilt); this.tilt.add(this.rig); this.mat = M.mat; this.omat = M.omat; this.uF = M.uF.value; this.uH = M.uH;
    const bones = Array.from({ length: BN }, () => new THREE.Bone()), sk = this.sk = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())); sk.update = function () { if (this.boneTexture !== null) this.boneTexture.needsUpdate = true; };
    this.mesh = new THREE.SkinnedMesh(K.geo, this.mat); this.out = new THREE.SkinnedMesh(K.geo, this.omat); for (const o of [this.mesh, this.out]) { o.bindMode = 'detached'; o.bind(sk, new THREE.Matrix4()); o.frustumCulled = false; this.rig.add(o); }
    this.x = new Float32Array(NC); this.vx = new Float32Array(NC); this.t = Math.random() * 9; this.ch = new Float32Array(13 * 3); this.cv = new Float32Array(13 * 3); this.first = true; this.s = { L: 0, dr: 0, bo: 0, sp: 0, air: 0, wl: 0, hitT: 9, push: 9, blink: 2, face: 0, lvy: 0, wasAir: false, wasHit: false, wasIdle: false, pit: 0, yaw: 0, tk: 0, hr: 0 }; this.wst = new V3();
  }
  /* scrive l'osso i: base (x,y,z), punto p, scala, meno il punto di riposo */
  wr(i, X, Y, Z, p, sx = 1, sy = 1, sz = 1) { const m = this.sk.boneMatrices, o = i * 16, b = this.bd[i], a0 = X.x * sx, a1 = X.y * sx, a2 = X.z * sx, b0 = Y.x * sy, b1 = Y.y * sy, b2 = Y.z * sy, c0 = Z.x * sz, c1 = Z.y * sz, c2 = Z.z * sz; m[o] = a0; m[o + 1] = a1; m[o + 2] = a2; m[o + 3] = 0; m[o + 4] = b0; m[o + 5] = b1; m[o + 6] = b2; m[o + 7] = 0; m[o + 8] = c0; m[o + 9] = c1; m[o + 10] = c2; m[o + 11] = 0; m[o + 12] = p.x - a0 * b.x - b0 * b.y - c0 * b.z; m[o + 13] = p.y - a1 * b.x - b1 * b.y - c1 * b.z; m[o + 14] = p.z - a2 * b.x - b2 * b.y - c2 * b.z; m[o + 15] = 1; }
  wq(i, q, p, sx, sy, sz) { this.wr(i, _bx.set(1, 0, 0).applyQuaternion(q), _by.set(0, 1, 0).applyQuaternion(q), _bz.set(0, 0, 1).applyQuaternion(q), p, sx, sy, sz); }
  /* due segmenti: A -> T con piega verso pole; zs=-1 ginocchio in avanti, +1 gomito indietro. Lascia in T il punto raggiunto */
  limb(i, A, T, pole, l1, l2, zs) {
    const D = _p[8].subVectors(T, A); let d = D.length(); D.multiplyScalar(1 / (d || 1)); d = clamp(d, Math.abs(l1 - l2) + .06, (l1 + l2) * .995); T.copy(A).addScaledVector(D, d); const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), h = l1 * Math.sqrt(Math.max(0, 1 - c * c)), B = _p[9].copy(pole).addScaledVector(D, -pole.dot(D)).normalize();
    _jn.copy(A).addScaledVector(D, l1 * c).addScaledVector(B, h); _ax.crossVectors(D, B).multiplyScalar(-zs);
    _by.subVectors(A, _jn).normalize(); _bz.crossVectors(_ax, _by); this.wr(i, _ax, _by, _bz, A); _by.subVectors(_jn, T).normalize(); _bz.crossVectors(_ax, _by); this.wr(i + 1, _ax, _by, _bz, _jn);
  }
  pose(o, dt) {
    dt = Math.min(dt, .05); const s = this.s, x = this.x, v = this.vx, g = TG, q = this.q, m = o.menu ? -1 : q.m, H = q.H, id = this.d.id, t = this.t += dt, old = o.trick, TR = old && typeof old === 'object' ? old : old >= 0 && typeof old === 'number' ? { t: old, ax: 0, dir: 1 } : null; rT.value = performance.now() * .001 % 100;
    const tid = TR ? (TRK[TR.id] ? TR.id : TR.ax === 1 ? (TR.dir < 0 ? 'frontflip' : 'backflip') : TR.ax === 2 ? 'barrel' : 'spin360') : null, dir = TR ? TR.dir < 0 ? -1 : 1 : 1, tt = TR ? clamp(TR.t, 0, 1) : 0, menu = !!o.menu, idle = !!o.idle;
    s.L = damp(s.L, clamp(o.steer || 0, -1.2, 1.2), 10, dt); s.dr = damp(s.dr, o.drift || 0, 9, dt); s.bo = damp(s.bo, o.boost ? 1 : 0, o.boost ? 14 : 5, dt); s.sp = damp(s.sp, idle ? 0 : clamp((o.v === undefined ? 40 : o.v) / 70, 0, 1.3), 5, dt); s.air = damp(s.air, o.air ? 1 : 0, 10, dt); s.wl = damp(s.wl, o.wall || 0, 9, dt);
    if (o.hit && !s.wasHit) { s.hitT = 0; s.hr = Math.random() < .5 ? -1 : 1; } s.hitT += dt; if (s.wasIdle && !idle && !o.air) s.push = 0; s.push += dt; const hitting = s.hitT < 1.05 && (o.hit || s.hitT < .3);
    const landed = s.wasAir && !o.air, took = !s.wasAir && o.air; if (landed) { const k = clamp(Math.abs(s.lvy) * .13, .9, 3.6); v[I.hy] -= k; v[I.cp] += k * 1.6; v[I.sq] -= k * .55; v[I.Fy] += k * .9; v[I.Ry] += k * .9; } if (took) { v[I.hy] += 1.6; v[I.sq] += 1.1; } if (o.air) s.lvy = o.vy || 0;
    const pit = o.pit || 0, dp = (pit - s.pit) / Math.max(dt, .004); s.pit = pit; if (!o.air && !this.first) v[I.hy] += clamp(dp, -3, 3) * -.05; s.wasAir = !!o.air; s.wasHit = !!o.hit; s.wasIdle = idle;
    /* ---- posa di base ---- */
    const L = s.L, S = -m * L, dr = s.dr, DS = -m * dr, ad = Math.abs(dr), bo = s.bo, sp = s.sp, c = clamp(.3 + (o.crouch || 0) * .75 + ad * .42 + bo * .4 + Math.abs(L) * .16, 0, 1.15), br = Math.sin(t * 1.9), rum = sp * Math.sin(t * 37 + m) * .006;
    g.fill(0); g[I.hy] = .72 - .33 * c + br * .008 * (1 - sp) + rum; g[I.hf] = -.05 - .1 * c + S * .13 + DS * .26; g[I.ha] = -.02 + bo * .1; g[I.hp] = .2 + .5 * c - DS * .1; g[I.hw] = 1.1 - bo * .35; g[I.hr] = bo * .1;
    g[I.cp] = .22 + .62 * c + bo * .2 + Math.max(0, -S) * .18 - S * .1; g[I.cw] = .72 - bo * .5 - S * .18; g[I.cr] = bo * .4 - .06; g[I.kp] = bo * .05 - s.air * .1; g[I.kw] = -L * m * .55 - dr * m * .35 + .12; g[I.kr] = -L * .16;
    g[I.Ff] = .24 - S * .16 + Math.sin(t * 2.3) * .015; g[I.Fy] = .3 + S * .12 + s.air * .26 - c * .06 + rum * 3; g[I.Fa] = .5 + Math.cos(t * 1.7) * .012; g[I.Rf] = .12 - S * .24; g[I.Ry] = .34 - S * .1 + s.air * .3 + Math.cos(t * 2.1) * .015 - rum * 3; g[I.Ra] = -.52; g[I.cF] = .35; g[I.cR] = .35;
    if (bo > .01) { const w = bo * (1 - s.air * .5); g[I.Ff] = lerp(g[I.Ff], .2, w); g[I.Fy] = lerp(g[I.Fy], .16, w); g[I.Fa] = lerp(g[I.Fa], .42, w); g[I.Rf] = lerp(g[I.Rf], -.3, w); g[I.Ry] = lerp(g[I.Ry], .3, w); g[I.Ra] = lerp(g[I.Ra], -.5, w); g[I.cR] = lerp(.35, 1, w); }
    if (ad > .02 && !TR) { const w = Math.min(1, ad * 1.25), sd = DS > 0 ? 1 : -1; g[I.Rf] = lerp(g[I.Rf], sd * .62, w); g[I.Ry] = lerp(g[I.Ry], -.72, w); g[I.Ra] = lerp(g[I.Ra], sd > 0 ? -.05 : -.3, w); g[I.Ff] = lerp(g[I.Ff], -sd * .3, w); g[I.Fy] = lerp(g[I.Fy], .78, w); g[I.Fa] = lerp(g[I.Fa], .5, w); g[I.cr] -= w * .3; g[I.cR] = lerp(.35, -.2, w); g[I.cp] += sd * w * .22; }
    if (s.air > .05 && !TR && o.air) { const f = clamp((o.vy || 0) * .05, -1, 1); g[I.hy] += f * .06 + .02; g[I.Fy] -= f * .16; g[I.Ry] -= f * .16; g[I.kp] -= f * .1; g[I.bp] = f * .1; }
    const wl = s.wl; if (Math.abs(wl) > .05) { const w = Math.abs(wl); g[I.hy] = lerp(g[I.hy], .5, w); g[I.Ff] = lerp(g[I.Ff], .1, w); g[I.Fy] = lerp(g[I.Fy], .7, w); g[I.Ry] = lerp(g[I.Ry], -.1, w); g[I.Rf] = lerp(g[I.Rf], wl * m * -.5, w); g[I.cr] += .1 * w; }
    if (idle) { const look = Math.sin(t * .43) * Math.sin(t * .23 + 1); g[I.kw] += sst(.25, .7, Math.abs(look)) * Math.sign(look) * .55; if (!menu) { g[I.hy] = .7 + br * .012; g[I.hp] = .15; g[I.cp] = .22 + br * .02; } }
    if (menu) { const M = MENU[id]; applyKeys(M, M.t.length > 1 ? t * .9 % 1 : 0, g); g[I.hy] += br * .01; g[I.cp] += br * .03; g[I.kr] += Math.sin(t * .8) * .05; g[I.kw] += .5; g[I.hr] += Math.sin(t * .95) * .05; g[I.cr] -= Math.sin(t * .95 - .5) * .05; }
    if (o.grind) { const G = GRD[o.grind.id] || GRD['50-50'], k = Math.sin(t * 7.1) * .07 + Math.sin(t * 4.3) * .06; applyKeys(G, 0, g); g[I.cr] += k; g[I.hf] += k * .4; g[I.Fy] += k * 1.8; g[I.Ry] -= k * 1.8; g[I.hy] += Math.sin(t * 31) * .006; }
    if (s.push < .85 && !TR && !o.air) applyKeys(DRV.push, s.push / .85, g); if (TR) applyKeys(TRK[tid], tt, g); if (hitting) applyKeys(DRV.hit, s.hitT / 1.05, g); if (o.win && !hitting) applyKeys(WIN[id][1], t / WIN[id][0] % 1, g);
    /* ---- molle ---- */
    const fast = TR || hitting ? 1.9 : 1; for (let i = 0; i < NC; i++) { if (this.first) { x[i] = g[i]; v[i] = 0; continue; } const w = OM[i] * (i === I.sq ? 1 : fast), z = ZE[i], f = 1 + 2 * dt * z * w, oo = w * w, h = 1 / (f + dt * dt * oo), nx = (f * x[i] + dt * v[i] + dt * dt * oo * g[i]) * h; v[i] = (v[i] + dt * oo * (g[i] - x[i])) * h; x[i] = nx; }
    /* ---- rotazione di tutto il corpo ---- */
    const R = this.rig, Q = R.quaternion.identity(), q1 = _q[0], cy = .72 * H, e = spinE(tt), PI2 = Math.PI * 2; let flipR = 0, flipY = 0;
    if (TR) {
      const w = -.14 * Math.sin(Math.PI * clamp(tt / .16, 0, 1)); // anticipo: un filo al contrario
      const y = a => q1.setFromAxisAngle(_ax.set(0, 1, 0), a), xr = a => q1.setFromAxisAngle(_ax.set(1, 0, 0), a);
      if (tid === 'spin360') Q.multiply(y(dir * (e * PI2 + w))); else if (tid === 'spin720') Q.multiply(y(dir * (e * PI2 * 2 + w)));
      else if (tid === 'backflip') Q.multiply(xr(e * PI2 + w)); else if (tid === 'frontflip') Q.multiply(xr(-e * PI2 - w));
      else if (tid === 'barrel') Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), -dir * (e * PI2 + w)));
      else if (tid === 'rodeo') Q.setFromAxisAngle(_ax.set(.72, dir * .6, dir * .35).normalize(), e * PI2 + w); else if (tid === 'cork') Q.setFromAxisAngle(_ax.set(.42, dir * .82, dir * .38).normalize(), e * PI2 * 2 + w);
      else if (tid === 'mctwist') { Q.multiply(y(dir * e * PI2)); Q.multiply(xr(-e * PI2)); }
      else if (tid === 'handplant') { const h = sst(0, .32, tt) * sst(1, .68, tt); Q.multiply(y(dir * h * .5)); Q.multiply(q1.setFromAxisAngle(_ax.set(.35, 0, dir).normalize(), h * 2.85)); }
      else if (tid === 'method') { const h = Math.sin(Math.PI * tt); Q.multiply(y(-m * h * .5)); Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), m * h * -.35)); }
      else if (tid === 'indy') { const h = Math.sin(Math.PI * tt); Q.multiply(xr(h * .3)); Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), m * h * .3)); }
      else if (tid === 'superman') Q.multiply(xr(Math.sin(Math.PI * tt) * .12));
      if (tid === 'kickflip') flipR = -m * PI2 * sst(.1, .76, tt); if (tid === 'shuvit') flipY = dir * PI2 * sst(.1, .78, tt);
    }
    if (hitting && !o.emp) { const h = clamp(s.hitT / 1.0, 0, 1), k = 1 - (1 - h) ** 3; Q.multiply(q1.setFromAxisAngle(_ax.set(0, 1, 0), s.hr * k * PI2 * 2)); Q.multiply(q1.setFromAxisAngle(_ax.set(.8, 0, .6), Math.sin(h * 14) * (1 - h) * .55)); }
    if (ad > .01) Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), -dr * .24)); if (menu) Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), Math.sin(t * .95) * .025));
    if (o.win && id === 'nova') Q.multiply(q1.setFromAxisAngle(_ax.set(0, 1, 0), sst(.55, .95, t / 3.6 % 1) * PI2));
    R.position.set(0, cy, 0).sub(_p[0].set(0, cy, 0).applyQuaternion(Q)); if (hitting) R.position.y += Math.sin(clamp(s.hitT / .7, 0, 1) * Math.PI) * .45; if (o.win && id === 'lira') R.position.y += Math.max(0, Math.sin((t / .7 % 1) * Math.PI)) * .25;
    const sq = clamp(x[I.sq] + (o.air ? clamp((o.vy || 0) * .003, -.05, .06) : 0) + bo * -.02, -.2, .16); R.scale.set(1 - sq * .5, 1 + sq, 1 - sq * .5 + bo * .05);
    /* ---- tavola ---- */
    const bp = _p[1].set(-m * x[I.bf], x[I.by] + (idle ? 0 : rum * 1.5) + (tid === 'kickflip' || tid === 'shuvit' ? Math.sin(Math.PI * sst(.08, .78, tt)) * .16 : 0), -x[I.ba]), bq = _q[1].setFromEuler(_eu.set(x[I.bp], m * x[I.bw] + flipY, -m * x[I.br] + flipR + (idle ? Math.sin(t * 1.3) * .02 : 0))); this.wq(0, bq, bp);
    const fl = idle ? .26 : .34 + sp * .3 + bo * .95; for (let k = 0; k < 2; k++) { const n = Math.sin(t * 53 + k * 2) * .06 + Math.sin(t * 31 + k) * .06, w = 1 + bo * .45 + n; const p = _p[2].copy(this.bd[bF + k]).applyQuaternion(bq).add(bp); this.wq(bF + k, bq, p, w, w, Math.max(.05, fl * (1 + n * 1.4))); }
    /* ---- bacino, petto, testa ---- */
    const hip = _p[3].set(-m * x[I.hf], DECK + x[I.hy] * H * (.3 + .7 * q.lg), -x[I.ha]), hq = _q[2].setFromEuler(_eu.set(-x[I.hp], m * x[I.hw], -m * x[I.hr])); this.wq(1, hq, _p[2].set(0, .05 * H, 0).applyQuaternion(hq).add(hip));
    const cp = _p[4].set(0, .18 * H, 0).applyQuaternion(hq).add(hip), cq = _q[3].setFromEuler(_eu.set(-x[I.cp], m * x[I.cw], -m * x[I.cr])), bre = 1 + br * .012 * (1 - sp); this.wq(2, cq, cp, 1, 1, bre);
    const hp = _p[5].set(0, .37 * H, 0).applyQuaternion(cq).add(cp), kq = _q[4].setFromEuler(_eu.set(-x[I.kp] - x[I.cp] * .12, m * x[I.kw], x[I.kr])); kq.slerp(cq, tid === 'superman' ? 0 : TR ? .35 : .14); this.wq(3, kq, hp);
    /* ---- gambe: il piede davanti è il destro se m=1 ---- */
    for (let k = 0; k < 2; k++) {
      const fr = k === 0, sd = fr === (m > 0) ? 1 : 0, i = bL(sd), o0 = fr ? I.pf : I.qf, ft = _p[6].set(-m * (id === 'orso' ? -.01 : -.02), DECK, fr ? -.36 : .4).applyQuaternion(bq).add(bp), D = clamp(x[o0 + 3], 0, 1), yaw = m * (fr ? 1.05 : 1.5);
      const fq = _q[5].setFromAxisAngle(_ax.set(0, 1, 0), yaw).premultiply(bq); if (D > .01) { _p[7].set(-m * x[o0], DECK + x[o0 + 1], (fr ? -.36 : .4) - x[o0 + 2]); ft.lerp(_p[7], D); q1.setFromEuler(_eu.set(tid === 'superman' ? -1.3 : -.3, tid === 'superman' ? 0 : yaw, 0)); fq.slerp(q1, D); }
      const an = _p[7].set(0, ANK * H, 0).applyQuaternion(fq).add(ft), A = _p[2].set((sd ? 1 : -1) * q.hp * .62 * H, 0, 0).applyQuaternion(hq).add(hip), pl = _p[0].set(-m * 1, .25, fr ? -.45 : .3); if (tid === 'superman') pl.set(0, -1, 0);
      this.limb(i, A, an, pl, L1 * q.lg * H, L2 * q.lg * H, -1); this.wq(i + 2, fq, an);
    }
    /* ---- braccia ---- */
    for (let k = 0; k < 2; k++) {
      const fr = k === 0, sd = fr === (m > 0) ? 1 : 0, sg = sd ? 1 : -1, i = bA(sd), o0 = fr ? I.Ff : I.Rf, G = clamp(x[o0 + 3], 0, 1), T = _p[6].set(-m * x[o0] * H, x[o0 + 1] * H, -x[o0 + 2] * H).add(hip);
      if (G > .01) T.lerp(_p[7].set(-m * x[o0], x[o0 + 1] + .05, -x[o0 + 2]).applyQuaternion(bq).add(bp), G);
      const A = _p[2].set(sg * q.sh * H, .28 * H, 0).applyQuaternion(cq).add(cp), pl = _p[0].set(sg * .75, -.55, .7).applyQuaternion(cq); A.y += clamp((T.y - A.y) * .1, -.02, .05);
      if (G > .01) { const n = _p[7].subVectors(A, T).normalize().multiplyScalar(.09 * G * H); T.add(n); }
      this.limb(i, A, T, pl, A1 * H, A2 * H, 1); this.wr(i + 2, _ax, _by, _bz, T); const cu = x[fr ? I.cF : I.cR] * 1.5 * -sg, C = Math.cos(cu), N = Math.sin(cu), kp = _p[7].copy(T).addScaledVector(_by, -.085 * H); _jn.copy(_ax).multiplyScalar(C).addScaledVector(_by, N); _by.multiplyScalar(C).addScaledVector(_ax, -N); this.wr(i + 3, _jn, _by, _bz, kp);
    }
    /* ---- stoffa e capelli: verlet nello spazio del rig con gravità e vento ---- */
    const F = _p[0].set(L * 5 * sp, -9.5, 0), wn = idle ? 1.2 + Math.sin(t * .7) : 6 + sp * 26 + bo * 16; F.z += wn; F.y += sp * 4 + Math.sin(t * 13) * sp * 5; F.x += Math.sin(t * 9.1) * (1 + sp * 5); q1.copy(Q).invert(); F.applyQuaternion(q1);
    this.cs = hip; this.cc2 = cp; if (this.CH.A) this.soft(0, bCA, this.CH.A, F, dt, hq, cq, kq, hip, cp, hp, sp); if (this.CH.B) this.soft(5, bCB, this.CH.B, F, dt, hq, cq, kq, hip, cp, hp, sp);
    for (let k = 0; k < 2; k++) this.flap(9 + k * 2, bJ + k, F, dt, hq, hip, sp);
    /* ---- faccia ---- */
    s.blink -= dt; if (s.blink < -.12) s.blink = 1.4 + Math.random() * 3; const fc = o.win ? 3 : hitting ? 1 : (TR || bo > .5 || ad > .5) ? 2 : s.blink < 0 ? 1 : 0; this.uF.set((fc % 2) * .25, -(fc >> 1) * .5); this.uH.value = hitting ? Math.max(0, .7 - s.hitT * 5) : 0; this.first = false;
  }
  soft(o, i0, c, F, dt, hq, cq, kq, hip, cp, hp, sp) {
    const P = this.ch, V = this.cv, pq = c.b === 3 ? kq : c.b === 2 ? cq : hq, pb = c.b === 3 ? hp : c.b === 2 ? cp : hip, B = this.bd, A = _p[2].copy(B[i0]).sub(c.b === 1 ? _p[7].set(0, B[bL(0)].y, 0) : B[c.b]).applyQuaternion(pq).add(pb), rd = _p[6].set(c.r[0], c.r[1], c.r[2]).normalize().applyQuaternion(pq), n = c.n, l = c.l; if (this.first) { for (let i = 0; i <= n; i++) { P[(o + i) * 3] = A.x + rd.x * l * i; P[(o + i) * 3 + 1] = A.y + rd.y * l * i; P[(o + i) * 3 + 2] = A.z + rd.z * l * i; } }
    P[o * 3] = A.x; P[o * 3 + 1] = A.y; P[o * 3 + 2] = A.z; const dm = Math.exp(-5.5 * dt); let rx = rd.x, ry = rd.y, rz = rd.z; _ax.set(1, 0, 0).applyQuaternion(pq);
    for (let i = 1; i <= n; i++) {
      const a = (o + i - 1) * 3, j = (o + i) * 3, k = c.k * 9 / i, fx = Math.sin(this.t * 17 - i * 1.5 + o) * sp * 16, px = P[j], py = P[j + 1], pz = P[j + 2];
      V[j] = (V[j] + (F.x + fx + (P[a] + rx * l - px) * k) * dt) * dm; V[j + 1] = (V[j + 1] + (F.y + fx * .5 + (P[a + 1] + ry * l - py) * k) * dt) * dm; V[j + 2] = (V[j + 2] + (F.z + (P[a + 2] + rz * l - pz) * k) * dt) * dm;
      let X = px + V[j] * dt, Y = py + V[j + 1] * dt, Z = pz + V[j + 2] * dt; const rr = (this.q.ch + .07) * this.q.H, cy = (cp.y + hip.y) * .5 + .1, bx = X - (cp.x + hip.x) * .5, bz = Z - (cp.z + hip.z) * .5, by = (Y - cy) * .45, bd = Math.hypot(bx, by, bz); if (bd < rr && bd > .001) { const f = rr / bd - 1; X += bx * f; Z += bz * f; Y += by * f; } if (Y < DECK + .03 && Math.abs(X) < .4) Y = DECK + .03;
      const dx = X - P[a], dy = Y - P[a + 1], dz = Z - P[a + 2], d = l / (Math.hypot(dx, dy, dz) || 1); P[j] = P[a] + dx * d; P[j + 1] = P[a + 1] + dy * d; P[j + 2] = P[a + 2] + dz * d; if (dt > 0) { const id = 1 / dt; V[j] = clamp((P[j] - px) * id, -9, 9); V[j + 1] = clamp((P[j + 1] - py) * id, -9, 9); V[j + 2] = clamp((P[j + 2] - pz) * id, -9, 9); }
      _by.set(P[a] - P[j], P[a + 1] - P[j + 1], P[a + 2] - P[j + 2]).multiplyScalar(1 / l); _bz.crossVectors(_ax, _by).normalize(); _bx.crossVectors(_by, _bz); this.wr(i0 + i - 1, _bx, _by, _bz, _p[7].set(P[a], P[a + 1], P[a + 2])); rx = -_by.x; ry = -_by.y; rz = -_by.z;
    }
  }
  flap(o, i, F, dt, hq, hip, sp) { // un solo segmento, a riposo pende dal bacino
    const P = this.ch, V = this.cv, c = this.CH.J, l = c.l, A = _p[2].copy(this.bd[i]); A.y -= this.bd[bL(0)].y; A.applyQuaternion(hq).add(hip); const rd = _p[6].set(0, -1, .12).normalize().applyQuaternion(hq), j = o * 3; if (this.first) { P[j] = A.x + rd.x * l; P[j + 1] = A.y + rd.y * l; P[j + 2] = A.z + rd.z * l; }
    const k = c.k * 9, f = Math.sin(this.t * 19 + o * 2) * sp * 22, dm = Math.exp(-6 * dt), px = P[j], py = P[j + 1], pz = P[j + 2]; V[j] = (V[j] + (F.x * .8 + f * .6 + (A.x + rd.x * l - px) * k) * dt) * dm; V[j + 1] = (V[j + 1] + (F.y + f + (A.y + rd.y * l - py) * k) * dt) * dm; V[j + 2] = (V[j + 2] + (F.z * .75 + (A.z + rd.z * l - pz) * k) * dt) * dm;
    let X = px + V[j] * dt, Y = py + V[j + 1] * dt, Z = pz + V[j + 2] * dt; _bz.set(0, 0, 1).applyQuaternion(hq); const h = (X - A.x) * _bz.x + (Y - A.y) * _bz.y + (Z - A.z) * _bz.z; if (h < 0) { X -= _bz.x * h; Y -= _bz.y * h; Z -= _bz.z * h; } if (Y < DECK + .02) Y = DECK + .02;
    const dx = X - A.x, dy = Y - A.y, dz = Z - A.z, d = l / (Math.hypot(dx, dy, dz) || 1); P[j] = A.x + dx * d; P[j + 1] = A.y + dy * d; P[j + 2] = A.z + dz * d; if (dt > 0) { const q = 1 / dt; V[j] = clamp((P[j] - px) * q, -9, 9); V[j + 1] = clamp((P[j + 1] - py) * q, -9, 9); V[j + 2] = clamp((P[j + 2] - pz) * q, -9, 9); }
    _ax.set(1, 0, 0).applyQuaternion(hq); _by.set(A.x - P[j], A.y - P[j + 1], A.z - P[j + 2]).multiplyScalar(1 / l); _bz.crossVectors(_ax, _by).normalize(); _bx.crossVectors(_by, _bz); this.wr(i, _bx, _by, _bz, A);
  }
  dispose() { this.mat.dispose(); this.omat.dispose(); this.sk.dispose(); } // geometria e texture restano in cache: si riusano a ogni gara
}
return RiderMesh;
})();
