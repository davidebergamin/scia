/* Scia: i rider. Un solo SkinnedMesh + contorno a testa (2 draw call): corpo, vestiti, accessori, compagno, tavola, ali e assetto acqua.
   Forme "loft" con pesi sfumati sulle giunture, ossa scritte a mano nella texture delle ossa, posa a canali (molle smorzate su ogni canale),
   trick a fotogrammi chiave. Dati e forme di testa/accessori in avatar.js, tavole e ali in boards.js. API: vedi API_AVATAR.md */
const RIDERS = (() => { const T = ['Velocista', 'Potenza', 'Tecnica', 'Equilibrio', 'Accelerazione', 'Spericolato', 'Precisione', 'Veterano'], B = ['Parte per ultima solo per divertirsi di più.', 'Non sorpassa: sposta.', 'Undici anni, zero paura, giacca del fratello.', 'Se perde il ritmo cambia canzone, non linea.', 'Il semaforo è verde da prima che lo sia.', 'La faccia non si vede. Le cicatrici sì.', 'Androide. Ha calcolato la tua sconfitta.', 'Correva già quando le tavole avevano le ruote.'];
  return AVATAR.presets.map((p, i) => riderDef({ id: p.id, name: p.name, tag: T[i], bio: B[i], av: p.av, bd: p.bd })); })();
/* completa un rider {av,bd,...}: colori principali (suit, suit2, dark, skin, hair, glow) e statistiche della tavola. st.top/acc/grip/man/air/wat sono moltiplicatori attorno a 1 */
function riderDef(d) { const av = AVATAR.valid(d.av), B = BOARDS.by(d.bd), a = AVATAR.decode(av), c = AVATAR.colors(a, B.c[3]), m = (v, k) => 1 + (v - 6) * k; return Object.assign({ id: 'x' }, d, { av, bd: B.id, suit: c.t1, suit2: c.t2, dark: 0x22202c, skin: c.skin, hair: c.hair, glow: B.c[3], st: { top: m(B.st.top, .012), acc: m(B.st.acc, .055), grip: m(B.st.man, .05), man: m(B.st.man, .05), air: m(B.st.air, .06), wat: m(B.st.wat, .03) } }); }

const _e = new THREE.Euler(0, 0, 0, 'YXZ'); // usato anche da place3D in game.js
const RiderMesh = (() => {
/* proporzioni: H scala, lg gambe, hd testa, sh spalle, ch/wa busto, ar braccio, lr gamba, hp bacino, he orlo della giacca, m guardia (±1) */
const BUILD = [{ sh: .185, ch: .165, wa: .13, hp: .132, ar: .05, lr: .075 }, { sh: .205, ch: .178, wa: .138, hp: .145, ar: .056, lr: .083 }, { sh: .238, ch: .2, wa: .165, hp: .155, ar: .068, lr: .093 }, { sh: .222, ch: .215, wa: .225, hp: .182, ar: .078, lr: .102 }, { sh: .31, ch: .292, wa: .275, hp: .222, ar: .09, lr: .124 }];
const TALL = [[.82, .82, 1.56], [.92, .9, 1.42], [1, .97, 1.32], [1.05, 1.02, 1.26], [1.13, .98, 1.2]];
const bodyOf = a => { const [H, lg, hd] = TALL[a.ht]; return { ...BUILD[a.bd], H, lg: lg * (a.bd === 4 ? .94 : 1), hd, m: a.gu ? 1 : -1 }; };
/* ossa: 0 tavola 1 bacino 2 petto 3 testa, braccia 4+4, gambe 12+3, catene 18-21 22-24 39-41, lembi 25-26, fiamme 27-28, ali 29-34, assetto acqua 35-36, compagno 37 (parte mobile 38), alucce 42-43, girella 44, surf: prua 45 coda 46 chiglia 47 */
const BN = 48, bA = s => 4 + s * 4, bL = s => 12 + s * 3, bCA = 18, bCB = 22, bJ = 25, bF = 27, bW = 29, bG = 35, bPE = 37, bCC = 39, bFL = 42, bSP = 44;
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
    const hard = o.hard || [], part = i => { let p = 0; for (const h of hard) if (i >= h) p++; return p; }, acc = new Map(), pk = new Float64Array(nv), T45 = 35184372088832; for (let v = 0; v < nv; v++) pk[v] = (Math.round(G[v * 3] * 5e3) + 16384) * 1073741824 + (Math.round(G[v * 3 + 1] * 5e3) + 16384) * 32768 + Math.round(G[v * 3 + 2] * 5e3) + 16384;
    const FN = new Float64Array(F.length * 3), FK = new Float64Array(F.length); F.forEach((f, k) => { FK[k] = (part(f[0]) * 16 + (o.hj && +o.hj(f[1]) || 0)) * T45; const a = f[2] * 3, b = f[3] * 3, c = f[4] * 3, ux = G[b] - G[a], uy = G[b + 1] - G[a + 1], uz = G[b + 2] - G[a + 2], vx = G[c] - G[a], vy = G[c + 1] - G[a + 1], vz = G[c + 2] - G[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; vol += x * (G[a] - mx) + y * (G[a + 1] - my) + z * (G[a + 2] - mz); FN[k * 3] = x; FN[k * 3 + 1] = y; FN[k * 3 + 2] = z; });
    const sg = vol < 0 ? -1 : 1; F.forEach((f, k) => { for (let q = 2; q < 5; q++) { const K = pk[f[q]] + FK[k]; let a = acc.get(K); if (!a) acc.set(K, a = [0, 0, 0, []]); a[0] += FN[k * 3] * sg; a[1] += FN[k * 3 + 1] * sg; a[2] += FN[k * 3 + 2] * sg; } });
    const id = [0, 0, 0]; F.forEach((f, k) => { const c = o.col ? o.col(f[0], f[1]) ?? col : col, tx = o.tex && o.tex(f[0], f[1]); for (let q = 0; q < 3; q++) { const v = f[q + 2], a = acc.get(pk[v] + FK[k]), L = a[3]; let r = -1; for (let e = 0; e < L.length; e += 3) if (L[e] === c && L[e + 1] === !!tx) { r = L[e + 2]; break; } if (r < 0) { const l = Math.hypot(a[0], a[1], a[2]) || 1, x = G[v * 3], y = G[v * 3 + 1], z = G[v * 3 + 2], uv = tx ? tx(x, y, z) : null, oo = o.gl && o.gl.has(c) ? { ...o, glow: o.gl.get(c) } : o; r = this.v(x, y, z, a[0] / l, a[1] / l, a[2] / l, c, uv ? uv[0] : -1, uv ? uv[1] : -1, oo); L.push(c, !!tx, r); } id[q] = r; } if (sg < 0) this.i.push(id[0], id[2], id[1]); else this.i.push(id[0], id[1], id[2]); });
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)), n = this.p.length / 3, A = new Map(), on = new Float32Array(n * 3), K = [];
    for (let i = 0; i < n; i++) { const k = (Math.round(this.p[i * 3] * 2e3) + 16384) * 1073741824 + (Math.round(this.p[i * 3 + 1] * 2e3) + 16384) * 32768 + Math.round(this.p[i * 3 + 2] * 2e3) + 16384; K.push(k); let a = A.get(k); if (!a) A.set(k, a = [0, 0, 0]); for (let q = 0; q < 3; q++) a[q] += this.n[i * 3 + q]; }
    for (let i = 0; i < n; i++) { const a = A.get(K[i]), l = Math.hypot(...a) || 1; for (let q = 0; q < 3; q++) on[i * 3 + q] = a[q] / l; }
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('uv', this.u, 2); f('mt', this.m, 4); g.setAttribute('on', new THREE.BufferAttribute(on, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); f('skinWeight', this.sw, 4); g.setIndex(this.i); g.boundingSphere = new THREE.Sphere(new V3(0, .8, 0), 3); return g;
  }
}
const catm = (P, n) => { const R = []; for (let i = 0; i <= n; i++) { const u = i / n * (P.length - 1), k = Math.min(P.length - 2, u | 0), t = u - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(P.length - 1, k + 2)]; R.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } return R; };


/* ---------- atlante 1024x512: tavola sopra | sotto | stemma e fantasia || 4 facce ---------- */
function riderAtlas(a, c, bd) {
  const k = document.createElement('canvas'); k.width = 1024; k.height = 512; const g = k.getContext('2d'); g.drawImage(BOARD_KIT.art(bd), 0, 0); AVATAR.kit.paint(g, a, c);
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.premultiplyAlpha = true; return t;
}

/* ---------- geometria ---------- */
const TOP = { // hm orlo, he ampiezza dell'orlo, sl manica 0 nessuna 1 corta 2 lunga 3 a kimono, pf gonfiore manica, col [raggio, altezza, 1=secondo colore]
  Felpa: { hm: .97, he: 1.12, sl: 2, pf: 1.16, col: [.12, .04] }, Bomber: { hm: 1.03, he: 1.06, sl: 2, pf: 1.28, col: [.13, .06, 1], open: 1 }, Piumino: { hm: 1, he: 1.12, sl: 2, pf: 1.32, puff: 1, col: [.15, .11, 1] }, Gilet: { hm: .99, he: 1.08, sl: 0, puff: 1, col: [.13, .09, 1] },
  Maglietta: { hm: .97, he: 1.1, sl: 1, col: [.095, .02, 1] }, Canotta: { hm: .98, he: 1.04, sl: 0, tank: 1, col: [.1, .012, 1] }, Hawaiana: { hm: .95, he: 1.16, sl: 1, wide: 1, pat: 1, lapel: 1, col: [.12, .04] }, Chiodo: { hm: 1.05, he: 1.06, sl: 2, pf: 1.08, lapel: 1, open: 1, spike: 1, col: [.14, .08] },
  Cappotto: { hm: .96, he: 1.1, sl: 2, pf: 1.12, flap: 1, lapel: 1, open: 1, col: [.14, .1] }, Armatura: { hm: 1.06, he: 1, sl: 2, pf: 1, plate: 1, col: [.12, .05, 1] }, 'Tuta da gara': { hm: 1.02, he: 1.0, sl: 2, pf: 1, race: 1, col: [.1, .08, 1] }, Poncho: { hm: 1.0, he: 1.05, sl: 2, pf: 1, poncho: 1, col: [.13, .07, 1] },
  Salopette: { hm: .99, he: 1.0, sl: 1, bib: 1, col: [.095, .02] }, Kimono: { hm: .93, he: 1.18, sl: 3, pat: 1, obi: 1, wrap: 1, col: [.115, .05, 1] }, College: { hm: 1.02, he: 1.07, sl: 2, pf: 1.22, col: [.12, .05, 1], open: 1, sl2: 1 }, Marinara: { hm: .99, he: 1.06, sl: 2, pf: 1.04, pat: 1, col: [.1, .02] } };
const PANT = { Dritti: { bag: .98 }, Aderenti: { bag: .74 }, Cargo: { bag: 1.02, pocket: 1 }, Larghi: { bag: 1.62 }, Pantaloncini: { short: 1 }, Tuta: { bag: 1.05, cuff: 1, stripe: 1 }, Hakama: { bag: 1.95 }, Corazza: { bag: .8, plate: 1 }, Gonna: { bag: .7, skirt: 1 } };
function riderGeo(a, C, bdId) {
  const b = new RB(), q = bodyOf(a), KIT = AVATAR.kit, nm = k => KIT.LIST[k][a[k]][0], { H, lg, hd, sh, m } = q, sp = nm('sp'), robot = sp === 'Robot', bony = sp === 'Scheletro', fur = sp === 'Gatto' || sp === 'Volpe', Sp = (r, a = 10, c = 7) => new THREE.SphereGeometry(r, r < .03 ? 6 : Math.round(a * .85), r < .03 ? 4 : Math.round(c * .8)), To = (r, t, a = 5, n = 14, l = 6.2832) => new THREE.TorusGeometry(r, t, Math.min(a, 4), Math.round(n * .9), l), Cy = (r, r2, h, n = 12) => new THREE.CylinderGeometry(r, r2, h, n), Bx = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const A = C.t1, W = C.t2, D = 0x22202c, G = C.glow, SK = C.skin, HR = C.hair, dim = (h, k) => new THREE.Color(h).multiplyScalar(k).getHex(), bind = Array.from({ length: BN }, () => new V3()), T = TOP[nm('to')], PT = PANT[nm('pa')], SS = robot ? .7 : 0;
  const PA = T.bib ? A : C.p1, PB = C.p2, S1 = C.s1, hipY = ANK + (L1 + L2) * lg, dy = hipY - .9, Y = y => (y + dy) * H, set = (i, x, y, z) => bind[i].set(x * H, y * H, z * H), he = Math.max(q.wa, q.hp * .94) * T.he + (T.puff ? .02 : 0);
  set(1, 0, hipY + .05, 0); set(2, 0, 1.08 + dy, 0); set(3, 0, 1.45 + dy, 0);
  for (const s of [0, 1]) { const k = s ? 1 : -1; set(bA(s), k * sh, 1.36 + dy, 0); set(bA(s) + 1, k * sh, 1.36 - A1 + dy, 0); set(bA(s) + 2, k * sh, 1.36 - A1 - A2 + dy, 0); set(bA(s) + 3, k * sh, 1.36 - A1 - A2 - .085 + dy, 0); set(bL(s), k * q.hp * .62, hipY, 0); set(bL(s) + 1, k * q.hp * .62, ANK + L2 * lg, 0); set(bL(s) + 2, k * q.hp * .62, ANK, 0); set(bJ + s, k * .09, 1.0 + dy, he * .7); }
  b.k = H; b.oy = dy;
  const hem = T.hm, wT = (x, y, z) => { const t = sst(Y(.99), Y(1.17), y); return [1, 1 - t, 2, t]; };
  const wA = s => (x, y) => { const e = bind[bA(s) + 1].y, t = sst(e + .06 * H, e - .06 * H, y), n = sst(Y(1.36), Y(1.43), y) * .45; return [bA(s), (1 - t) * (1 - n), bA(s) + 1, t, 2, n]; };
  const wL = s => (x, y) => { const e = bind[bL(s) + 1].y, t = sst(e + .08 * H, e - .08 * H, y), n = sst(hipY * H - .08, hipY * H + .06, y) * .85; return [bL(s), (1 - t) * (1 - n), bL(s) + 1, t, 1, n]; };
  const chain = (i0, n, y0, l) => (x, y) => { const u = clamp((y0 - y) / l, 0, n - .001), k = Math.floor(u), f = u - k; if (f > .5 && k < n - 1) { const t = f - .5; return [i0 + k, 1 - t, i0 + k + 1, t]; } if (f < .5 && k > 0) { const t = .5 - f; return [i0 + k, 1 - t, i0 + k - 1, t]; } return [i0 + k, 1]; };
  const CH = { A: null, B: null, C: null, J: null }, strip = (i0, n, l, ax, ay, az, prof, colf, o = {}) => { const k0 = b.k, o0 = b.oy; b.k = H; b.oy = dy; for (let i = 0; i < n; i++) set(i0 + i, ax, ay + dy - l * i, az); b.loft(prof.map(e => [ay - e[0] * l * n, e[1], e[2], ax, az, o.e || 2]), o.n || 8, colf(0), { w: chain(i0, n, (ay + dy) * H, l * H), col: i => colf(i), ...o }); b.k = k0; b.oy = o0; return { n, l: l * H }; };

  /* ----- bacino e gambe ----- */
  const p = q.hp, r0 = q.lr, skirt = PT.skirt, thin = bony ? .42 : 1;
  b.loft([[.83, p * .55, p * .5], [.87, p * .95, p * .78], [.95, p * 1.04, p * .84], [1.03, (p + q.wa) * .52, (p + q.wa) * .42], [1.1, q.wa * .98, q.wa * .8]], 16, PA, { w: wT, col: i => i === 3 ? D : PA });
  if (hem > 1.01) b.add(To(p, .018, 4, 16), D, { w: 1, r: [1.571, 0, 0], s: [1, 1, .84], t: [0, 1.0, 0] }).add(Bx(.06, .045, .02), G, { w: 1, glow: .7, t: [0, 1.0, -p * .86] });
  if (skirt) b.loft([[1.04, p * .98, p * .8], [.98, p * 1.12, p * .94], [.86, p * 1.55, p * 1.4], [.76, p * 1.85, p * 1.7], [.755, p * 1.78, p * 1.62], [.86, p * 1.4, p * 1.25]], 24, PA, { w: (x, y) => { const t = sst(Y(.95), Y(.76), y) * .3; return [1, 1 - t, bL(0), x < 0 ? t : 0, bL(1), x < 0 ? 0 : t]; }, cap: [0, 0], col: (i, j) => i === 2 ? (j % 2 ? PA : dim(PA, .82)) : i > 2 ? PB : j % 2 ? PA : dim(PA, .82) });
  b.oy = 0;
  const shoe = nm('sh'), kSho = (shoe === 'Lunari' ? 1.52 : shoe === 'Sandali' ? 1.18 : 1.3) * (a.bd === 4 ? 1.1 : a.ht === 0 ? 1.08 : 1);
  for (const s of [0, 1]) {
    const x = (s ? 1 : -1) * p * .62, r = r0, kn = ANK + L2 * lg, o = { w: wL(s), t: [x, 0, 0] }, g = r * (PT.bag || .8), top = hipY + .01, side = j => s ? (j >= 13 || j < 1) : (j >= 6 && j < 8), LP = skirt ? PB : PA;
    if (PT.short) {
      b.loft([[top, r * 1.12, r * 1.18], [hipY - .1, r * 1.2, r * 1.24], [kn + .13, r * 1.38, r * 1.42], [kn + .08, r * 1.42, r * 1.46], [kn + .085, r * 1.2, r * 1.24]], 14, PA, { ...o, col: (i, j) => i === 2 || side(j) ? PB : PA });
      const c = r * thin; b.loft([[kn + .14, c * .92, c * .96], [kn + .02, c * .8, c * .84], [kn - .07, c * .84, c * .92, 0, .01], [kn - .17, c * .82, c * .92, 0, .018], [ANK + .1, c * .56, c * .6, 0, .01], [ANK + .02, c * .55, c * .58]], 12, SK, { ...o, spec: SS }); if (robot || bony) b.add(Sp(r * .62, 9, 7), robot ? D : SK, { w: bL(s) + 1, t: [x, kn, 0] });
      b.loft([[ANK + .17, r * .72, r * .78, 0, .014], [ANK + .16, r * .76, r * .82, 0, .014], [ANK + .02, r * .64, r * .68]], 12, 0xffffff, { ...o, col: i => i === 0 ? PB : 0xffffff });
    } else {
      const bag = (u, v) => r * u + (g - r) * v, S = [[top, r * 1.12, r * 1.18], [hipY - .1, r * 1.16, r * 1.2], [kn + .16, bag(1.02, .15), bag(1.06, .15)], [kn + .04, bag(.98, .3), bag(1.06, .3)], [kn - .06, bag(.98, .5), bag(1.04, .5), 0, .01], [kn - .17, bag(1, .8), bag(1.05, .8), 0, .015], [ANK + .1, PT.cuff ? g * .92 : g * 1.04, PT.cuff ? g * .95 : g * 1.06, 0, .015], [ANK + .045, PT.cuff ? r * .66 : g * 1.08, PT.cuff ? r * .7 : g * 1.1, 0, .015], [ANK + .01, r * .62, r * .66]];
      b.loft(S, 14, LP, { ...o, cap: [0, 0], spec: PT.plate ? .4 : 0, col: (i, j) => i >= 6 ? (skirt ? LP : PB) : !skirt && side(j) && (PT.stripe || !PT.pocket && !PT.plate) ? PB : LP });
      if (PT.pocket) b.loft([[kn + .19, .02, .055], [kn + .18, .035, .07], [kn + .08, .035, .07], [kn + .07, .02, .055]], 10, PB, { w: wL(s), t: [x + (s ? 1 : -1) * r * 1.02, 0, 0], sec: [[1, -1], [1, 1], [-1, 1], [-1, -1]] });
      if (PT.plate) { b.loft([[kn + .09, r * .5, .02], [kn + .05, r * .95, .045], [kn - .05, r * .9, .045], [kn - .1, r * .4, .02]], 10, PB, { w: () => [bL(s), .5, bL(s) + 1, .5], t: [x, 0, -r * .92], spec: .8 }).loft([[kn - .1, r * .5, .02], [kn - .14, r * .8, .035], [ANK + .08, r * .6, .035], [ANK + .06, r * .4, .02]], 10, PB, { w: bL(s) + 1, t: [x, 0, -r * .72], spec: .8 }).loft([[hipY - .04, r * .6, .02], [hipY - .08, r * .95, .04], [kn + .15, r * .8, .04], [kn + .13, r * .5, .02]], 10, PB, { w: bL(s), t: [x, 0, -r * .9], spec: .8 }); }
    }
    const k = kSho, ft = bL(s) + 2, F = { w: ft, ax: 'z', t: [x, 0, 0], s: [k, k, k] }, so = shoe === 'Lunari' || shoe === 'Alte' || shoe === 'Basse' ? 0xffffff : shoe === 'Razzo' ? D : shoe === 'Sandali' ? S1 : dim(S1, .45), ac = S1 === W ? A : W;
    b.loft([[.115, .035, .022, 0, .026, 3], [.1, .052, .027, 0, .027, 3], [.03, .055, .026, 0, .026, 3], [-.07, .066, .026, 0, .026, 3], [-.15, .064, .026, 0, .029, 3], [-.192, .04, .02, 0, .034, 3]], 10, so, F);
    if (shoe === 'Sandali') { b.loft([[.09, .036, .03, 0, .074], [.02, .038, .036, 0, .08], [-.08, .046, .026, 0, .07], [-.16, .044, .018, 0, .062], [-.18, .02, .01, 0, .056]], 10, SK, F); for (const z of [-.085, -.02]) b.loft([[z, .054, .034, 0, .074], [z - .035, .056, .03, 0, .07]], 10, S1, { ...F, cap: [0, 0] }); }
    else b.loft([[.1, .034, .035, 0, .08, 2.4], [.085, .046, .052, 0, .092, 2.4], [.03, .05, .062, 0, .098, 2.4], [-.03, .054, .052, 0, .088, 2.4], [-.09, .06, .036, 0, .073, 2.5], [-.15, .054, .026, 0, .064, 2.5], [-.182, .03, .014, 0, .056, 2.5]], 12, S1, { ...F, spec: shoe === 'Corazzate' ? .9 : .25, col: (i, j) => i >= 4 ? (shoe === 'Alte' ? 0xffffff : ac) : i === 0 ? ac : S1 });
    const shaft = { Alte: [.165, .05], Basse: [.12, .046], Stivali: [.25, .062], Lunari: [.2, .07], Razzo: [.19, .054], Corazzate: [.24, .062] }[shoe]; if (shaft) b.loft([[.05, .044, .046], [.1, shaft[1] * .9, shaft[1] * .94], [shaft[0] - .01, shaft[1], shaft[1] * 1.05, 0, .004], [shaft[0], shaft[1] * 1.06, shaft[1] * 1.1, 0, .004], [shaft[0] + .02, shaft[1] * .95, shaft[1], 0, .004]], 12, S1, { cap: [0, 0], w: (X, y) => { const t = sst(.16 * H, .26 * H, y); return [ft, 1 - t, bL(s) + 1, t]; }, t: [x, .03, .02], s: [k, .95, k], spec: shoe === 'Corazzate' ? .9 : .2, col: i => i > 1 ? ac : S1 });
    if (shoe === 'Lunari') b.loft([[.09, .056, .058, 0, .01], [.115, .068, .07, 0, .01], [.14, .056, .058, 0, .01]], 12, ac, { w: ft, t: [x, .05, .02], s: [k, 1, k] });
    if (shoe === 'Razzo') b.add(Cy(.022, .03, .06, 9), D, { w: ft, s: [k, k, k], r: [1.571, 0, 0], t: [x, .075 * k, .125 * k] }).loft([[0, .024, .024], [.05, .018, .018], [.15, .002, .002]], 7, G, { w: ft, ax: 'z', t: [x, .075 * k, .15 * k], glow: 1.3, out: 0 });
    if (shoe === 'Alte' || shoe === 'Basse') for (const z of [-.045, -.075]) b.add(Bx(.075, .012, .014), so, { w: ft, s: [k, k, k], r: [.35, 0, 0], t: [x, (.128 + (z + .045) * .62) * k, z * k], out: .5 });
    b.add(Bx(.02, .016, .1), G, { w: ft, glow: 1, out: 0, s: [k, k, k], t: [x + (s ? 1 : -1) * .056 * k, .028 * k, .03 * k] });
  }
  b.oy = dy;

  /* ----- busto e giacca ----- */
  const c = q.ch, wa = q.wa, ez = .74, hm = hem, em = (x, y) => [(330 + 172 * clamp(.5 + x / (c * H * 1.5), 0, 1)) / 1024, 1 - (4 + 184 * clamp((Y(1.35) - y) / (Y(1.35) - Y(1.12)), 0, 1)) / 512], pu = (x, y) => [(326 + 180 * clamp(.5 + x / (sh * H * 2.6), 0, 1)) / 1024, 1 - (198 + 308 * clamp((Y(1.45) - y) / (.6 * H), 0, 1)) / 512];
  const N = 24, fr = j => j >= 17 && j < 19, op = j => j >= 16 && j < 20, inn = bony ? SK : T.lapel || T.wrap ? 0xfff6ea : W, BC = T.bib ? W : A, puffS = [], bzW = Math.max(c * ez, he * .8), emb = a.em && !T.pat;
  const S = T.puff ? [[hm, he, he * .8], [hm + .02, he * 1.05, he * .86], [hm + .07, he * 1.05, he * .86], [hm + .1, he * .95, he * .78], [hm + .16, he * 1.08, he * .88], [hm + .21, he * 1.0, he * .82], [hm + .27, (he + c) * .56, (he + c) * .45], [hm + .32, (he + c) * .52, (he + c) * .41], [hm + .37, c * 1.12, c * .84], [1.4, sh * .8, sh * .62], [1.45, sh * .42, sh * .42]]
    : [[hm, he, he * .8], [hm + .05, he * 1.03, he * .84], [Math.max(hm + .06, 1.06), wa * 1.05 + (he - wa) * .45, (wa + (he - wa) * .4) * .84], [Math.max(hm + .1, 1.15), (wa + c) * .54, (wa + c) * .44], [1.24, c * 1.06, c * ez * 1.02], [1.32, c * 1.08, c * ez * .98], [1.385, sh * .84, c * .6], [1.42, sh * .55, c * .46], [1.45, .085, .085]];
  b.loft(S, N, BC, { w: wT, hard: [1], cap: [0, 1], spec: T.plate ? .8 : T.race ? .35 : 0, tex: (i, j) => emb && (T.puff ? i > 3 && i < 8 : i > 2 && i < 6) && j > 2 && j < 9 ? em : T.pat && i > 0 ? pu : null, col: (i, j) => T.open && op(j) && i < 7 ? inn : T.tank && i >= 6 ? SK : T.wrap && (i === 4 || i === 5) && fr(j) ? (bony ? SK : inn) : i === 0 ? (T.bib ? W : T.flap || T.wrap ? D : W) : T.race && (j === 23 || j === 0 || j === 11 || j === 12) ? W : T.race && i === 4 ? W : fr(j) && !T.open && !T.pat && !T.bib && !T.tank && nm('to') !== 'Maglietta' && nm('to') !== 'Felpa' && !T.poncho ? (T.plate ? D : W) : T.puff ? (i % 2 ? BC : dim(BC, .84)) : T.plate && i > 5 ? W : BC });
  b.loft([[hm + .012, he * .97, he * .77], [hm + .05, he * .6, he * .5]], 12, D, { w: wT, cap: [0, 1], out: 0 });
  const co = T.col, cc = co[2] ? W : dim(BC, .8);
  b.loft([[1.385, co[0] * .98, co[0] * .92], [1.42 + co[1] * .5, co[0] * 1.06, co[0] * 1.02, 0, .01], [1.41 + co[1], co[0] * 1.1, co[0] * 1.08, 0, .015], [1.405 + co[1], co[0] * .98, co[0] * .96, 0, .015], [1.4, co[0] * .8, co[0] * .75]], 14, T.tank ? A : cc, { w: 2, cap: [0, 0] });
  const w2 = { w: 2 }, fz = -c * ez - .012;
  if (T.lapel) for (const k of [-1, 1]) b.loft([[1.2, .008, .008], [1.32, .05, .012], [1.4, .055, .014], [1.42, .02, .01]], 6, nm('to') === 'Hawaiana' ? A : W, { ...w2, t: [k * .062, 0, fz + .012], r: [.0, 0, k * -.12] });
  if (T.spike) for (const k of [-1, 1]) for (let i = 0; i < 3; i++) b.add(new THREE.ConeGeometry(.017, .055, 5), 0xe8eef2, { w: () => [bA(k > 0 ? 1 : 0), .5, 2, .5], spec: 1, t: [k * (sh * .72 + i * .036), 1.436 - i * .012, 0], r: [0, 0, -k * (.2 + i * .25)] });
  if (nm('to') === 'Felpa') { b.loft([[1.3, .06, .03, 0, .1], [1.34, .13, .075, 0, .085], [1.42, .165, .1, 0, .07], [1.46, .14, .085, 0, .075], [1.44, .09, .05, 0, .06]], 14, A, { ...w2, col: i => i > 2 ? W : A }); b.loft([[1.03, .1, .02], [1.05, .115, .03], [1.12, .085, .03], [1.135, .06, .015]], 8, dim(A, .86), { w: wT, t: [0, 0, -he * .72] }); for (const k of [-1, 1]) b.loft([[1.42, .008, .008], [1.26, .008, .008], [1.25, .013, .013], [1.225, .01, .01]], 5, 0xffffff, { ...w2, t: [k * .05, 0, fz - .006], out: .5 }); }
  if (T.plate) { b.loft([[1.14, .06, .03], [1.18, .14, .045], [1.3, .155, .05], [1.36, .1, .03]], 12, A, { ...w2, t: [0, 0, fz + .02], spec: 1 }).add(Cy(.045, .055, .03, 14), D, { ...w2, r: [1.571, 0, 0], t: [0, 1.26, fz - .03] }).add(Cy(.033, .033, .04, 14), G, { ...w2, glow: 1.2, r: [1.571, 0, 0], t: [0, 1.26, fz - .034] }); for (const s of [0, 1]) { const k = s ? 1 : -1; b.loft([[1.28, .055, .07], [1.33, .095, .1], [1.4, .085, .09], [1.44, .04, .045]], 12, A, { w: () => [bA(s), .6, 2, .4], spec: 1, t: [k * sh * 1.02, 0, 0], r: [0, 0, k * -.1], col: i => i ? A : W }); } }
  if (T.poncho) b.loft([[1.44, .1, .1], [1.4, sh * .8, c * .66], [1.36, sh * 1.22, c * .95], [1.25, sh * 1.5, c * 1.25], [1.12, sh * 1.55, c * 1.42], [1.115, sh * 1.45, c * 1.32], [1.25, sh * 1.35, c * 1.1]], 20, A, { w: (x, y) => { const t = sst(Y(1.4), Y(1.15), y) * sst(sh * .5 * H, sh * 1.2 * H, Math.abs(x)) * .45; return [2, 1 - t, bA(x > 0 ? 1 : 0), t]; }, cap: [0, 0], tex: i => i < 4 ? pu : null });
  if (T.bib) { b.loft([[1.04, .1, .012], [1.06, .125, .022], [1.28, .095, .022], [1.3, .08, .012]], 8, A, { w: wT, t: [0, 0, -Math.max(c * ez, he * .8) - .004] }).add(Bx(.09, .06, .014), dim(A, .8), { w: 2, t: [0, 1.2, -Math.max(c * ez, he * .8) - .03] }); for (const k of [-1, 1]) { b.loft([[-.02, .022, c * ez + .022], [.02, .022, c * ez + .022]], 16, A, { ...w2, ax: 'z', r: [0, 1.571, 0], t: [k * .08, 1.2, 0], sec: null }); b.add(Cy(.018, .018, .014, 8), 0xffd23f, { ...w2, r: [1.571, 0, 0], t: [k * .078, 1.275, -Math.max(c * ez, he * .8) - .03], spec: 1 }); } }
  if (T.obi) { b.loft([[1.02, wa * 1.16, wa * .97], [1.025, wa * 1.2, wa * 1.0], [1.115, wa * 1.2, wa * 1.0], [1.12, wa * 1.14, wa * .95]], 20, W, { w: wT, cap: [0, 0] }).add(Bx(.16, .1, .06), W, { w: wT, t: [0, 1.08, wa * 1.02] }); for (const k of [-1, 1]) b.loft([[1.13, .012, .01, k * -.02], [1.28, .022, .012, k * .035], [1.42, .026, .014, k * .075]], 6, W, { ...w2, t: [0, 0, fz - .002] }); }
  if (T.race) b.add(Bx(.09, .035, .012), G, { ...w2, glow: .9, t: [0, 1.31, fz] });
  if (T.flap) for (const s of [0, 1]) { const k = s ? 1 : -1, y = .985; set(bJ + s, k * .1, y + dy, he * .72); b.loft([[y + .02, .1, .02], [y - .1, .118, .02, k * .012, .01], [y - .3, .125, .018, k * .02, .02], [y - .45, .1, .015, k * .03, .028], [y - .47, .09, .01, k * .03, .03]], 8, A, { w: bJ + s, t: [k * .095, 0, he * .72], col: i => i > 2 ? W : A }); }
  CH.J = { l: (T.flap ? .45 : .2) * H, k: T.flap ? 8 : 26, on: !!T.flap };
  b.loft([[1.38, .05, .05], [1.43, .046, .048], [1.5, .05, .05]].map(e => [e[0], e[1] * (bony ? .6 : 1), e[2] * (bony ? .6 : 1)]), 10, robot ? D : SK, { w: (x, y) => { const t = sst(Y(1.4), Y(1.49), y); return [2, 1 - t, 3, t]; }, cap: [0, 0] });

  /* ----- braccia e mani ----- */
  const gv = nm('gv');
  for (const s of [0, 1]) {
    const k = s ? 1 : -1, x = k * sh, r = q.ar, y0 = 1.36, el = y0 - A1, wr = el - A2, o = { w: wA(s), t: [x, 0, 0] }, cs = T.sl2 ? W : BC, r2 = r * thin * (bony ? 1.1 : 1);
    if (T.sl < 2) { b.loft([[y0 + .07, r2 * .6, r2 * .6, -k * .03], [y0 + .05, r2 * 1.0, r2 * 1.03, -k * .02], [y0 - .01, r2 * 1.16, r2 * 1.18], [y0 - .1, r2 * 1.06, r2 * 1.12], [el + .08, r2 * .92, r2 * .98], [el, r2 * .8, r2 * .82], [el - .07, r2 * .98, r2 * 1.0], [el - .15, r2 * .82, r2 * .84], [wr + .01, r2 * .6, r2 * .64]], 12, SK, { ...o, spec: SS }); if (robot || bony) b.add(Sp(r * .72, 9, 7), robot ? D : SK, { w: bA(s) + 1, t: [x, el, 0] }); if (robot) b.add(To(r * .8, .01, 4, 12), G, { w: bA(s) + 1, glow: 1, r: [0, 1.571, 0], t: [x, el, 0] }); }
    if (T.sl === 1) b.loft([[y0 + .078, r * .5, r * .55, -k * .03], [y0 + .052, r * 1.1, r * 1.15, -k * .02], [y0, r * 1.3, r * 1.34], [el + .12, r * (T.wide ? 1.7 : 1.45), r * (T.wide ? 1.75 : 1.5)], [el + .095, r * (T.wide ? 1.75 : 1.48), r * (T.wide ? 1.8 : 1.52)], [el + .1, r * 1.1, r * 1.15]], 14, cs, { ...o, cap: [1, 0], col: i => i === 3 && !T.wide ? (T.bib ? cs : W) : cs, tex: i => T.pat && i < 3 ? pu : null });
    if (T.sl === 0) b.add(To(r * 1.14, .02, 5, 14), T.tank ? A : W, { w: () => [bA(s), .5, 2, .5], r: [1.571, 0, k * .35], t: [x, y0 + .03, 0] });
    if (T.sl === 2) { const pf = T.pf, z = T.puff; b.loft([[y0 + .075, r * .45, r * .5, -k * .03], [y0 + .05, r * .98, r * 1.05, -k * .022], [y0, r * 1.16, r * 1.22], [y0 - .09, r * (z ? 1.38 : 1.12), r * (z ? 1.42 : 1.17)], [el + .09, r * (z ? 1.12 : 1 + (pf - 1) * .6), r * (z ? 1.16 : 1.04 + (pf - 1) * .6)], [el + .02, r * (z ? 1.3 : .96), r * (z ? 1.34 : 1)], [el - .05, r * (z ? 1.12 : .98 * pf), r * (z ? 1.16 : 1.02 * pf)], [el - .13, r * pf, r * 1.04 * pf], [wr + .055, r * .97 * pf, r * pf], [wr + .05, r * .84, r * .86], [wr + .01, r * .8, r * .82]], 14, cs, { ...o, cap: [0, 0], spec: T.plate ? .7 : 0, tex: i => T.pat && i > 0 && i < 8 ? pu : null, col: (i, j) => i >= 9 ? (cs === W ? A : W) : i < 2 && !T.pat ? (T.sl2 ? A : T.race ? W : cs) : (s ? j < 1 || j > 12 : j > 5 && j < 8) && (T.race || nm('to') === 'Bomber') ? W : T.plate && i > 5 ? W : z ? (i % 2 ? cs : dim(cs, .84)) : cs }); b.add(To(r * .9, .009, 4, 12), G, { w: bA(s) + 1, glow: 1, out: .4, r: [1.571, 0, 0], t: [x, wr + .035, 0] }); }
    if (T.sl === 3) b.loft([[y0 + .075, r * .45, r * .5, -k * .03], [y0 + .05, r * 1.05, r * 1.1, -k * .022], [y0 - .03, r * 1.28, r * 1.35], [el + .05, r * 1.4, r * 1.6], [el - .06, r * 1.6, r * 2.1, 0, .02], [wr + .04, r * 1.85, r * 2.7, 0, .05], [wr + .03, r * 1.8, r * 2.65, 0, .05], [el - .02, r * 1.0, r * 1.1]], 14, cs, { ...o, cap: [1, 0], tex: i => i > 0 && i < 4 ? pu : null, col: i => i > 4 ? W : cs }).loft([[el, r * .8, r * .84], [wr, r * .62, r * .66]], 10, SK, { ...o, w: bA(s) + 1 });
    const hs = a.bd === 4 ? 1.5 : a.ht === 0 ? 1.42 : 1.32, hw = bA(s) + 2, bare = gv === 'Niente', hc = bare ? SK : C.g1, fc = gv === 'Interi' ? hc : SK, wy = 1.36 - A1 - A2, HT = { s: [hs, hs, hs], t: [x, wy, 0] }, hsp = robot ? .5 : 0;
    b.loft([[.018, .021, .027], [-.012, .021, .029, 0, 0, 2.5], [-.05, .021, .039, 0, 0, 2.6], [-.08, .019, .04, 0, 0, 2.6], [-.092, .013, .034, 0, 0, 2.4]], 10, hc, { ...HT, w: hw, spec: hsp });
    if (!bare) b.loft([[.03, .024, .03], [.026, .029, .035], [-.004, .027, .034], [-.008, .021, .03]], 10, C.g1 === W ? A : W, { ...HT, w: hw });
    if (gv === 'Muffole') b.loft([[-.07, .022, .042], [-.1, .026, .046, -k * .004], [-.135, .021, .036, -k * .014], [-.152, .008, .016, -k * .018]], 10, hc, { ...HT, w: hw + 1 });
    else for (let f = 0; f < 4; f++) { const l = [.052, .06, .056, .044][f], z = -.029 + f * .0195, a2 = -k; b.loft([[-.078, .0115, .0102], [-.09 - l * .5, .0116, .0102, a2 * .006], [-.092 - l * .85, .0098, .009, a2 * .018], [-.092 - l, .0055, .005, a2 * .024]], 5, fc, { s: HT.s, t: [x, wy, z * hs], w: hw + 1, out: .6, spec: hsp, cap: [0, 1], col: i => i === 0 && gv === 'Mezze dita' ? hc : fc }); }
    b.loft([[.01, .013, .014], [-.02, .0145, .0145], [-.042, .0125, .0125], [-.058, .006, .006]], 6, gv === 'Mezze dita' ? SK : hc, { s: HT.s, r: [-.75, 0, -k * .3], t: [x - k * .006, wy - .022 * hs, -.026 * hs], w: hw, out: .6, spec: hsp, cap: [0, 1] });
  }

  /* ----- testa ----- */
  b.k = H * hd; b.oy = (1.45 + dy) / hd; // da qui le coordinate partono dal collo
  const h = { w: 3 }, hk = b.k, hy0 = b.oy * b.k, wide = a.bd === 4, cov = KIT.cover(a), hatN = nm('hh'), maskN = nm('ms');
  const HS = [[.0, .045, .05, 0, -.035], [.018, .09, .1, 0, -.042], [.06, .135, .142, 0, -.024], [.12, .172, .172, 0, -.01], [.19, .19, .188, 0, 0], [.26, .19, .19, 0, .004], [.33, .162, .168, 0, .008], [.38, .1, .108, 0, .01], [.4, .03, .035, 0, .01]].map((e, i) => { e = e.slice(); if (wide || sp === 'Rana') { if (i === 1) e[1] = .115; if (i === 2) e[1] = .155; if (i === 3) e[1] = .18; } if (sp === 'Alieno' || sp === 'Scheletro') { if (i < 4) { e[1] *= .8 + i * .05; e[2] *= .9 + i * .025; } } if (sp === 'Alieno' && i > 4) { e[0] += (i - 4) * .022; e[1] *= 1.06; e[2] *= 1.1; } return e; });
  const fuv = (x, y) => [(512 + 256 * clamp(.5 - x / (.36 * hk), .01, .99)) / 1024, 1 - 256 * clamp(1 - (y - hy0 + .005 * hk) / (.36 * hk), .01, .99) / 512], face = (S, n, col, cols, o = {}) => b.loft(S, n, col, { ...h, cols, tex: () => fuv, fl: -1, out: 0, ...o });
  const hairy = (S, n, col, o = {}) => b.loft(S, n, col, { ...h, spec: .12, ...o });
  const visor = (y, hgt, col, fcol, r = .2, spc = 1, gl = .28) => { const O = [[y - hgt, r * .9, r * .92], [y - hgt * .7, r * 1.02, r * 1.05], [y, r * 1.05, r * 1.1], [y + hgt * .7, r * 1.01, r * 1.05], [y + hgt, r * .92, r * .94]]; b.loft(O.map(e => [y + (e[0] - y) * 1.28, e[1] * .985, e[2] * .975]), 28, fcol, { ...h, cols: [14, 28] }); b.loft(O, 28, col, { ...h, cols: [15, 27], spec: spc, glow: gl, out: .5 }); };
  const lock = (x, y, z, r, l, rx, ry, rz, col = HR, bend = .3) => b.loft([[0, r * .7, r * .6], [l * .3, r, r * .72, 0, bend * l * .1], [l * .65, r * .68, r * .5, 0, bend * l * .35], [l, r * .06, r * .06, 0, bend * l * .8]], 6, col, { ...h, r: [rx, ry, rz], t: [x, y, z], spec: .12, cap: [0, 1] });
  const cap = (col, r, lo, o = {}) => hairy([[.05, r * .8, r * .68, 0, .06], [.12, r * 1.0, r * .82, 0, .05], [lo - .012, r * 1.05, r * .9, 0, .035], [lo, r * 1.06, r * 1.1, 0, .002], [lo + .035, r * 1.09, r * 1.12, 0, .004], [.31, r * 1.03, r * 1.06, 0, .008], [.365, r * .78, r * .82, 0, .01], [.4, r * .5, r * .54, 0, .012], [.42, r * .2, r * .22, 0, .012]], 18, col, o);
  const poly = (P, col, o = {}) => { const g = new THREE.BufferGeometry(), v = []; for (const f of P) for (let i = 1; i < f.length - 1; i++) v.push(...f[0], ...f[i], ...f[i + 1]); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); b.add(g, col, o); };
  const tube = (p, q, r, col, o = {}) => { const a = new V3(...p), d = new V3(...q).sub(a), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), 'ZYX'); b.loft([[0, r, r], [l, r, r]], 6, col, { r: [e.x, e.y, e.z], t: p, cap: [0, 1], ...o }); };
  const ears = (kind, A, B) => { for (const s of [-1, 1]) { const big = kind === 'Volpe' ? 1.25 : 1; b.loft([[0, .075, .04], [.07 * big, .056, .034, s * .008], [.15 * big, .006, .006, s * .03]], 8, A, { ...h, t: [s * .115, .325, .0], r: [.0, 0, -s * .32] }).loft([[0, .05, .012], [.06 * big, .035, .01, s * .008], [.115 * big, .004, .004, s * .022]], 6, B, { ...h, t: [s * .117, .33, -.034], r: [.0, 0, -s * .32], out: 0 }); } };
  const K = { b, h, a, q, H, hd, dy, c: { ...C, t2: W }, G, Sp, To, Cy, Bx, lock, cap, hairy, visor, strip, set, CH, CA: bCA, CB: bCB, CC: bCC, PE: bPE, cov, wide, dim, poly, tube, ears, bz: (T.puff ? Math.max(c * .84, he * .86) : Math.max(c * ez * 1.02, he * .8)) + .012, flap: s => bFL + (s > 0 ? 1 : 0), pt: [.9, 1.6, .3], band: col => b.add(To(.198, .013, 5, 16, Math.PI), col, { ...h, t: [0, .2, .01], s: [1.02, 1.08, 1.2] }) };
  K.tail = (A, W) => { const pr = sp === 'Volpe' ? [[-.02, .03, .03], [.1, .05, .05], [.35, .095, .09], [.6, .11, .1], [.8, .085, .08], [.95, .035, .03], [1, .004, .004]] : [[-.02, .04, .04], [.1, .046, .046], [.5, .044, .044], [.8, .05, .05], [.95, .038, .038], [1, .008, .008]]; CH.C = { ...strip(bCC, 3, .2, 0, .98, q.hp * .82, pr, i => i > 3 ? W : A), b: 1, r: [0, .35, 1], k: 16, wag: 1 }; };
  if (KIT.LIST.hh[a.hh][0] === 'Zucca') { /* la zucca è la testa */ }
  else if (robot) { const S = [[.02, .09, .09, 0, 0, 2.6], [.04, .15, .15, 0, 0, 2.8], [.1, .192, .188, 0, 0, 2.9], [.22, .204, .196, 0, 0, 2.9], [.31, .186, .182, 0, 0, 2.8], [.365, .13, .13, 0, 0, 2.5], [.378, .06, .06]]; b.loft(S, 24, SK, { ...h, spec: .8 }); face(S.slice(1, 5).map(e => [e[0] + (e[0] < .1 ? .025 : e[0] > .3 ? -.012 : 0), e[1] * 1.02, e[2] * 1.03, 0, 0, e[5]]), 28, 0x0c1820, [16, 26], { spec: .5, glow: .55, out: .6 }); if (!cov) for (const s of [-1, 1]) b.add(Cy(.055, .062, .045, 14), W, { ...h, spec: .5, r: [0, 0, 1.571], t: [s * .212, .19, .01] }).add(To(.04, .01, 4, 12), G, { ...h, glow: 1.2, out: 0, r: [0, 1.571, 0], t: [s * .236, .19, .01] }); }
  else if (sp === 'Golem') { b.loft([[.0, .08, .09, 0, -.02, 3], [.03, .15, .15, 0, -.01, 3], [.14, .19, .185, 0, 0, 3.4], [.28, .2, .19, 0, 0, 3.4], [.38, .15, .15, .01, 0, 3], [.42, .06, .08, .02, 0, 3]], 12, SK, { ...h, hard: [0, 1, 2, 3, 4, 5], hj: j => j, spec: .3 }); face([[.03, .156, .156, 0, -.01, 3], [.14, .196, .194, 0, 0, 3.4], [.28, .206, .198, 0, 0, 3.4], [.34, .178, .176, 0, 0, 3.2]], 28, SK, [15, 27]); if (!cov) for (const [x, y, z, l, rz] of [[-.08, .37, .02, .16, .4], [.03, .4, .0, .2, -.1], [.11, .36, .04, .13, -.5]]) b.loft([[0, .035, .035], [l * .6, .042, .042], [l, .003, .003]], 5, G, { ...h, t: [x, y, z], r: [.1, 0, rz], glow: .5, spec: 1, hard: [0, 1, 2], hj: j => j }); }
  else {
    b.loft(HS, 22, SK, { ...h, spec: 0 }); face(HS.slice(1, 8).map(e => [e[0], e[1] * 1.008, e[2] * 1.01, e[3], e[4]]), 28, SK, [15, 27]);
    if (sp === 'Umano') { const no = nm('no'), Nz = { Dritto: [1, 1, 1], Piccolo: [.8, .7, .7], Tondo: [1.25, .8, 1.15], Lungo: [1, 1.4, 1.5], Largo: [1.7, .9, 1] }[no]; if (Nz && maskN !== 'Portiere' && maskN !== 'Becco') b.loft([[.03, .012, .012, 0, .006], [.0, .017, .02, 0, -.004], [-.014, .014, .012, 0, 0]], 8, SK, { ...h, t: [0, .125, -.186], s: Nz, out: .5 }); if (!cov || cov === 1 && !['Casco', 'Cappuccio', 'Astronauta', 'Squalo'].includes(hatN)) if (!['Afro', 'Caschetto', 'Lungo', 'Velo', 'Onde'].includes(nm('ha')) && hatN !== 'Cuffie') for (const s of [-1, 1]) b.add(Sp(.036, 8, 6), SK, { ...h, s: [.45, 1, .75], t: [s * .188, .15, .012] }); }
    if (sp === 'Volpe' || sp === 'Gatto') { const L = sp === 'Volpe'; b.loft([[-.0, .07, .045], [.03, .058, .038], [L ? .085 : .04, L ? .03 : .045, L ? .022 : .03, 0, L ? -.01 : 0], [L ? .1 : .046, .012, .01, 0, L ? -.008 : 0]], 10, L ? 0xfff6ea : dim(SK, 1.12), { ...h, ax: 'z', r: [0, Math.PI, 0], t: [0, .075, -.165], out: .7 }).add(Sp(.02, 8, 6), L ? 0x22181e : 0xff7f8f, { ...h, s: [1.2, .85, .8], t: [0, L ? .075 : .095, L ? -.268 : -.213] }); if (!cov && hatN !== 'Orecchie gatto') ears(sp, SK, 0xffb3b8); for (const s of [-1, 1]) b.loft([[0, .04, .03], [.1, .004, .004]], 5, L ? 0xfff6ea : SK, { ...h, t: [s * .165, .08, -.02], r: [0, 0, -s * 1.9] }); }
    if (sp === 'Rana' && !cov) for (const s of [-1, 1]) b.add(Sp(.075, 12, 9), SK, { ...h, t: [s * .1, .37, -.05] }).add(Sp(.055, 12, 8), 0xfffdf4, { ...h, t: [s * .102, .38, -.085], s: [1, 1, .8] }).add(Sp(.036, 9, 7), C.eye, { ...h, t: [s * .1, .38, -.111], s: [1.1, 1, .6], out: 0 }).add(Sp(.026, 9, 7), 0x1d1420, { ...h, t: [s * .099, .38, -.12], s: [1.25, .75, .6], out: 0 });
    if (sp === 'Alieno' && !cov && hatN !== 'Antenne') for (const s of [-1, 1]) b.loft([[0, .02, .02], [.09, .013, .013, s * .02], [.17, .011, .011, s * .06]], 6, SK, { ...h, t: [s * .07, .42, 0], r: [-.1, 0, -s * .3] }).add(Sp(.03, 9, 7), G, { ...h, t: [s * .175, .575, -.015], glow: 1 });
    if (sp === 'Alieno') for (const s of [-1, 1]) b.loft([[0, .035, .02], [.12, .004, .004, 0, .03]], 6, SK, { ...h, t: [s * .175, .15, .02], r: [.2, 0, -s * 1.35] });
    if (sp === 'Scheletro') b.loft([[-.03, .06, .07], [-.015, .085, .09], [.03, .1, .11]], 12, SK, { ...h, t: [0, 0, -.05] });
  }
  const be = nm('be'); if (sp === 'Umano' || fur) {
    if (be === 'Lunga') { hairy([[-.14, .025, .024, 0, -.125], [-.1, .08, .055, 0, -.115], [-.03, .135, .088, 0, -.085], [.03, .165, .115, 0, -.06], [.07, .174, .132, 0, -.035], [.095, .166, .122, 0, -.02]], 16, HR, { cap: [1, 0] }); }
    if (be === 'Lunga' || be === 'Baffoni') for (const s of [-1, 1]) lock(s * .006, .102, -.19, .036, be === 'Baffoni' ? .19 : .13, 0, 0, s * -1.72, HR, -.3); if (be === 'Pizzetto') hairy([[-.07, .012, .012, 0, -.14], [-.02, .045, .03, 0, -.135], [.03, .04, .02, 0, -.142]], 7, HR); }
  if (hatN !== 'Zucca') { KIT.hair(K, a.ha, robot || sp === 'Golem' ? 2 : cov); if (!robot) KIT.mask(K, a.ms); KIT.glasses(K, a.gl); } if (!(hatN === 'Cappuccio' && nm('ha') === 'Afro')) KIT.hat(K, a.hh);
  const spin = (o, y, k) => { b.k = k; b.oy = y; const [x, Y1, z] = o; bind[bSP].set(x * k, (Y1 + y) * k, z * k); };
  CH.sp = 0; if (K.prop) { spin(K.prop, b.oy, b.k); CH.sp = 3; for (const s of [0, 1]) b.loft([[0, .022, .007], [.13, .04, .007], [.2, .02, .005]], 5, s ? C.hat : C.hat2, { w: bSP, t: K.prop, r: [0, s * Math.PI, 1.45] }); }
  b.k = H; b.oy = dy;
  for (const s of [-1, 1]) set(K.flap(s), s * .06, 1.26 + dy, K.bz + .05); KIT.backItem(K, a.bk); CH.fl = nm('bk') === 'Alucce' || nm('bk') === 'Ali pipistrello';
  if (K.spin && !CH.sp) { spin(K.spin, dy, H); CH.sp = 2; for (let i = 0; i < 6; i++) { const t = i * 1.047; poly([[[0, 0, 0], [.17, .02, .03], [.13, .11, -.01], [0, .05, 0]]], i % 2 ? C.back : 0xffffff, { w: bSP, t: K.spin, r: [0, 0, t] }); } b.add(Sp(.025, 7, 5), 0xffd23f, { w: bSP, t: K.spin }); }
  if (fur && !CH.C) K.tail(SK, sp === 'Volpe' ? 0xfff6ea : dim(SK, .8));
  /* ----- compagno ----- */
  b.k = 1; b.oy = 0; bind[bPE].set(...K.pt); bind[bPE + 1].set(K.pt[0], K.pt[1] + .1, K.pt[2]); KIT.pet(K, a.pe); CH.pe = a.pe; const pn = nm('pe');
  if (pn === 'Drone') { b.add(Cy(.01, .01, .06, 5), D, { w: bPE, t: [K.pt[0], K.pt[1] + .08, K.pt[2]] }); for (const s of [-1, 1]) b.add(Bx(.2, .008, .035), 0xffffff, { w: bPE + 1, t: [K.pt[0] + s * .1, K.pt[1] + .115, K.pt[2]], r: [s * .2, 0, 0], out: .5 }); }
  if (pn === 'Ape') for (const s of [-1, 1]) b.loft([[0, .02, .008], [.1, .05, .007], [.17, .03, .005]], 7, 0xdff6ff, { w: bPE + 1, t: [K.pt[0], K.pt[1] + .07, K.pt[2]], r: [.2, 0, -s * .8], glow: .3, out: .5 });

  BOARD_KIT.geo(b, bdId, catm, bind);
  const g = b.build(); g.userData = { bind, CH, q }; return g;
}

/* versione lontana: vertici fusi per cella e osso; via scritte e facce, restano colori e sagoma */
function lodGeo(g, B) {
  const bd = g.userData.bind, hc = bd[3].y + .2 * g.userData.q.H * g.userData.q.hd, best = [], deck = new THREE.Color(B.id === 'marea' ? B.c[1] : B.id === 'costole' ? B.c[2] : B.c[0]); // vince il vertice più esterno: sotto i cappelli non spunta la pelle
  const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, U = g.attributes.uv.array, M = g.attributes.mt.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array, n = P.length / 3, id = new Map(), mp = new Uint32Array(n), rep = [], sum = [];
  for (let i = 0; i < n; i++) { const o = SI[i * 4], fl = M[i * 4 + 2] > 0, c = fl ? .3 : o === 0 || o > 28 && o < 37 || o > 44 ? .185 : o > 6 && o < 12 && (o & 3) > 1 ? .12 : .104, k = o * 4096 * 4096 + (Math.round(P[i * 3] / c) + 64) * 65536 + (Math.round(P[i * 3 + 1] / c) + 64) * 256 + Math.round(P[i * 3 + 2] / c) + 64; let j = id.get(k); if (j === undefined) { id.set(k, j = rep.length); rep.push(i); best.push(-1); sum.push([0, 0, 0, 0, 0, 0, 0]); } const e = o === 0 ? P[i * 3 + 1] + 9 : o === 3 ? Math.hypot(P[i * 3], P[i * 3 + 1] - hc, P[i * 3 + 2]) : Math.hypot(P[i * 3] - bd[o].x, P[i * 3 + 2] - bd[o].z); if (e > best[j]) { best[j] = e; rep[j] = i; } mp[i] = j; const s = sum[j]; for (let q = 0; q < 3; q++) { s[q] += P[i * 3 + q]; s[q + 3] += N[i * 3 + q]; } s[6]++; }
  const I = g.index.array, seen = new Set(), ix = []; for (let i = 0; i < I.length; i += 3) { const a = mp[I[i]], b = mp[I[i + 1]], c = mp[I[i + 2]]; if (a === b || b === c || a === c) continue; const k = [a, b, c].sort((x, y) => x - y), h = k[0] * 67108864 + k[1] * 8192 + k[2]; if (seen.has(h)) continue; seen.add(h); ix.push(a, b, c); }
  const R = rep.length, G = new THREE.BufferGeometry(), f = (nm, k, T, fn) => { const A = new T(R * k); for (let j = 0; j < R; j++) for (let q = 0; q < k; q++) A[j * k + q] = fn(j, rep[j], q); G.setAttribute(nm, new THREE.BufferAttribute(A, k)); }, F = Float32Array;
  f('position', 3, F, (j, i, q) => sum[j][q] / sum[j][6]); f('normal', 3, F, (j, i, q) => sum[j][q + 3] / (Math.hypot(sum[j][3], sum[j][4], sum[j][5]) || 1)); f('color', 3, F, (j, i, q) => SI[i * 4] === 0 && U[i * 2] >= 0 && U[i * 2] < .157 ? (q ? q > 1 ? deck.b : deck.g : deck.r) : C[i * 3 + q]); f('uv', 2, F, (j, i, q) => M[i * 4 + 2] > 0 ? U[i * 2 + q] : -1); f('mt', 4, F, (j, i, q) => q === 2 ? M[i * 4 + 2] < -.5 ? 0 : M[i * 4 + 2] : M[i * 4 + q]); f('skinIndex', 4, Uint16Array, (j, i, q) => SI[i * 4 + q]); f('skinWeight', 4, F, (j, i, q) => SW[i * 4 + q]); G.setIndex(ix); G.boundingSphere = g.boundingSphere; return G;
}

/* ---------- materiali ---------- */
const rT = { value: 0 };
function riderMats(tex) {
  const uF = { value: new THREE.Vector2() }, uni = THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog]); uni.map = { value: tex }; uni.uF = uF; uni.uT = rT; uni.uH = { value: 0 }; uni.uL = { value: new THREE.Vector4(1, 1, 1, 0) };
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
uniform sampler2D map;uniform float uT,uH;uniform vec4 uL;varying vec3 vN,vP,vC;varying vec2 vU;varying vec4 vM;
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
o=mix(o,c*1.25+.06,min(1.,vM.x));if(vM.z<-.1&&vM.z>-.4){float k=.72+.28*sin(uT*9.+vP.x*5.+vP.y*4.);o=mix(o,mix(uL.rgb,vec3(1.),max(0.,k-.75)*1.6)*(.85+.5*k),min(1.,uL.w));}else if(uL.w>1.){float q=smoothstep(.62,.1,nv);o=mix(o,uL.rgb*(1.05+.25*sin(uT*7.+vP.y*6.)),q*(uL.w-1.)*.85);}o=mix(o,vec3(1.,.9,.85),uH);
gl_FragColor=vec4(o,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;
  const mat = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: vs(false), fragmentShader: fs, lights: true, fog: true, vertexColors: true, side: THREE.DoubleSide });
  const uo = THREE.UniformsUtils.clone(THREE.UniformsLib.fog); uo.uF = uF;
  const omat = new THREE.ShaderMaterial({ uniforms: uo, vertexShader: vs(true), fragmentShader: '#include <common>\n#include <fog_pars_fragment>\nvarying vec3 vN,vP,vC;varying vec2 vU;varying vec4 vM;void main(){gl_FragColor=vec4(vC*vC*.16+vec3(.012,.01,.03),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}', fog: true, vertexColors: true, side: THREE.BackSide });
  return { mat, omat, uF, uH: uni.uH, uL: uni.uL };
}

/* ---------- canali di posa ----------
   f = verso dove guarda il busto (lato della tavola), a = verso la punta, y = su. h bacino, c petto, k testa,
   F mano davanti, R mano dietro (relative al bacino, o alla tavola se FG/RG=1), p/q piede davanti/dietro (pD/qD = staccato), b tavola */
const CN = 'hy hf ha hp hw hr cp cw cr kp kw kr Ff Fy Fa FG Rf Ry Ra RG pf py pa pD qf qy qa qD bp bw br by bf ba cF cR sq'.split(' '), NC = CN.length, I = {}; CN.forEach((n, i) => I[n] = i);
const OM = new Float32Array(NC), ZE = new Float32Array(NC); CN.forEach((n, i) => { const g = n[0]; OM[i] = g === 'h' ? 15 : g === 'c' ? 13 : g === 'k' ? 17 : g === 'F' || g === 'R' ? 14 : g === 'b' ? 24 : g === 's' ? 24 : 30; ZE[i] = g === 'h' ? .55 : g === 'c' ? .6 : g === 'k' ? .75 : g === 'F' || g === 'R' ? .62 : g === 's' ? .32 : .85; }); OM[I.FG] = OM[I.RG] = 24; ZE[I.FG] = ZE[I.RG] = 1; OM[I.cF] = OM[I.cR] = 20; ZE[I.cF] = ZE[I.cR] = .9;
/* chiavi: [t, {canale: valore}]; canale assente in una chiave = posa di base */
function keys(...K) { const cs = [...new Set(K.flatMap(k => Object.keys(k[1])))]; return { t: K.map(k => k[0]), c: cs.map(n => I[n]), v: K.map(k => cs.map(n => k[1][n] ?? 0)), w: K.map(k => cs.map(n => n in k[1] ? 1 : 0)) }; }
function applyKeys(k, t, o, W = 1) { const T = k.t, n = T.length; let i = 0; while (i < n - 2 && t > T[i + 1]) i++; let u = n < 2 ? 0 : clamp((t - T[i]) / (T[i + 1] - T[i]), 0, 1); u = u * u * (3 - 2 * u); const j = Math.min(n - 1, i + 1), c = k.c; for (let q = 0; q < c.length; q++) { const w0 = k.w[i][q], w1 = k.w[j][q], w = w0 + (w1 - w0) * u; if (w <= 0) continue; const v = w0 && w1 ? k.v[i][q] + (k.v[j][q] - k.v[i][q]) * u : w0 ? k.v[i][q] : k.v[j][q]; o[c[q]] += (v - o[c[q]]) * w * W; } }
const X = (...o) => Object.assign({}, ...o);
const tuck = { hy: .44, hf: -.1, cp: 1.0, hp: .7, cF: 1, cR: 1 }, open = { hy: .74, cp: .15, Ff: -.36, Fy: .5, Fa: .5, Rf: .46, Ry: .55, Ra: -.42 }, wind = { hy: .4, cp: .7, Ff: -.2, Fy: .1, Fa: .4, Rf: -.3, Ry: .1, Ra: -.4 };
const indy = { hy: .42, hf: -.14, hp: .6, cp: .95, cr: -.1, RG: 1, Rf: .27, Ry: .03, Ra: -.02, cR: 1, Ff: -.35, Fy: .82, Fa: .5, kw: .5 };
const TRK = {
  spin360: keys([0, X(wind, { cw: 1.35 })], [.22, { hy: .6, cp: .35, cw: .25, kw: -.6, Ff: .28, Fy: .34, Fa: .08, Rf: .3, Ry: .3, Ra: -.06, cF: 1, cR: 1 }], [.62, { hy: .52, cp: .45, cw: .4, kw: -.5, Ff: .3, Fy: .3, Fa: .06, Rf: .3, Ry: .26, Ra: -.06, cF: 1, cR: 1 }], [.86, open], [1, {}]),
  spin720: keys([0, X(wind, { cw: 1.45 })], [.16, { hy: .5, cp: .5, cw: .1, kw: -.7, Ff: .3, Fy: .42, Fa: .1, Rf: .26, Ry: .62, Ra: .1, cF: 1, cR: 1 }], [.72, { hy: .46, cp: .6, cw: .3, kw: -.6, Ff: .3, Fy: .4, Fa: .06, Rf: .26, Ry: .6, Ra: .08, cF: 1, cR: 1 }], [.88, open], [1, {}]),
  backflip: keys([0, { hy: .4, cp: .1, Ff: .3, Fy: -.05, Fa: .4, Rf: .3, Ry: -.05, Ra: -.4 }], [.18, { hy: .72, hf: .05, cp: -.35, kp: -.7, Ff: .15, Fy: .95, Fa: .3, Rf: .15, Ry: .95, Ra: -.3 }], [.42, X(tuck, { kp: -.3, Ff: .36, Fy: -.02, Fa: .24, Rf: .36, Ry: -.02, Ra: -.24 })], [.68, X(tuck, { kp: -.5, Ff: .36, Fy: -.02, Fa: .24, Rf: .36, Ry: -.02, Ra: -.24 })], [.86, open], [1, {}]),
  frontflip: keys([0, { hy: .7, cp: -.1, Ff: 0, Fy: .95, Fa: .4, Rf: 0, Ry: .95, Ra: -.3 }], [.22, X(tuck, { kp: .6, cp: 1.2, Ff: .3, Fy: .0, Fa: .34, Rf: .3, Ry: .0, Ra: -.2 })], [.66, X(tuck, { kp: .5, cp: 1.15, FG: 1, Ff: .26, Fy: .04, Fa: .3, Rf: .34, Ry: 0, Ra: -.2 })], [.86, X(open, { cp: -.05 })], [1, {}]),
  barrel: keys([0, X(wind, { cr: -.3 })], [.2, { hy: .74, cp: 0, Ff: 0, Fy: .5, Fa: .75, Rf: 0, Ry: .5, Ra: -.75 }], [.5, { hy: .6, cp: .25, Ff: .22, Fy: .34, Fa: -.1, Rf: .26, Ry: .4, Ra: .12, cF: 1, cR: 1 }], [.84, open], [1, {}]),
  kickflip: keys([0, { hy: .4, cp: .75, Ff: -.3, Fy: .05, Fa: .3, Rf: .3, Ry: .05, Ra: -.3 }], [.16, { hy: .94, cp: .2, by: -.1, pD: 1, pf: .3, py: .5, pa: .1, qD: 1, qf: -.24, qy: .52, qa: -.05, kp: .5, Ff: -.62, Fy: .72, Fa: .3, Rf: .6, Ry: .74, Ra: -.25 }], [.64, { hy: .98, cp: .4, by: -.12, pD: 1, pf: .28, py: .62, pa: .06, qD: 1, qf: -.24, qy: .62, kp: .75, Ff: -.64, Fy: .82, Fa: .28, Rf: .62, Ry: .84, Ra: -.25 }], [.8, { hy: .74, cp: .4, kp: .6, Ff: -.5, Fy: .5, Fa: .5, Rf: .4, Ry: .5, Ra: -.5 }], [1, { hy: .46 }]),
  shuvit: keys([0, { hy: .4, cp: .6, cw: 1.2, Ff: -.4, Fy: .15, Fa: .4, Rf: .4, Ry: .15, Ra: -.4 }], [.16, { hy: .92, cp: .2, by: -.08, pD: 1, py: .46, pf: .16, pa: -.1, qD: 1, qy: .46, qf: -.16, qa: .12, kp: .5, Ff: -.64, Fy: .5, Fa: .2, Rf: .64, Ry: .5, Ra: -.2 }], [.66, { hy: .92, cp: .35, by: -.08, pD: 1, py: .52, pf: .14, pa: -.08, qD: 1, qy: .52, qf: -.14, qa: .1, kp: .75, Ff: -.66, Fy: .6, Fa: .2, Rf: .66, Ry: .6, Ra: -.2 }], [.82, { hy: .72, cp: .4, kp: .6 }], [1, { hy: .46 }]),
  method: keys([0, wind], [.26, { hy: .5, hf: .16, hp: -.25, cp: -.25, cw: .55, br: -.95, bf: -.3, by: .2, bw: .3, FG: 1, Ff: -.27, Fy: .02, Fa: .1, cF: 1, Rf: -.1, Ry: .95, Ra: -.5, kw: -.2, kp: -.1 }], [.7, { hy: .5, hf: .2, hp: -.3, cp: -.4, cw: .5, br: -1.15, bf: -.36, by: .26, bw: .5, FG: 1, Ff: -.27, Fy: .02, Fa: .1, cF: 1, Rf: -.2, Ry: 1.05, Ra: -.4, kw: -.3, kp: -.2 }], [.88, open], [1, {}]),
  indy: keys([0, wind], [.26, X(indy, { br: .25, by: .1 })], [.7, X(indy, { br: .35, by: .14, bw: .45, bp: .15, Fy: .95, cp: .85 })], [.88, open], [1, {}]),
  superman: keys([0, { hy: .4, cp: .6, FG: 1, Ff: .24, Fy: .03, Fa: .3, RG: 1, Rf: .24, Ry: .03, Ra: 0, cF: 1, cR: 1 }], [.26, { hy: .92, ha: .1, hp: 1.35, hw: .15, cp: 1.3, cw: .1, kp: .3, kw: 0, ba: 1.12, by: .95, bp: .12, FG: 1, Ff: -.25, Fy: .03, Fa: -.5, RG: 1, Rf: .25, Ry: .03, Ra: -.5, cF: 1, cR: 1, pD: 1, pf: -.1, py: .84, pa: -1.15, qD: 1, qf: .1, qy: .98, qa: -.5 }], [.66, { hy: .98, ha: .06, hp: 1.5, hw: .1, cp: 1.42, cw: .05, kp: .25, kw: 0, ba: 1.18, by: 1.02, bp: .2, FG: 1, Ff: -.25, Fy: .03, Fa: -.5, RG: 1, Rf: .25, Ry: .03, Ra: -.5, cF: 1, cR: 1, pD: 1, pf: -.12, py: .98, pa: -1.25, qD: 1, qf: .12, qy: 1.1, qa: -.55 }], [.86, { hy: .62, cp: .7, FG: 1, Ff: .24, Fy: .03, Fa: .15, RG: 1, Rf: .24, Ry: .03, Ra: -.1, by: .1, ba: .1 }], [1, {}]),
  rodeo: keys([0, wind], [.24, X(indy, { cw: .3, by: .08 })], [.7, X(indy, { cw: .4, by: .1, br: .3, kw: -.5 })], [.88, open], [1, {}]),
  cork: keys([0, X(wind, { cw: 1.4 })], [.24, { hy: .56, cp: .2, cw: .2, kw: -.8, Ff: -.05, Fy: .72, Fa: .1, Rf: .3, Ry: .2, Ra: -.35, cF: 1, cr: .3 }], [.7, { hy: .5, cp: .35, cw: .3, kw: -.7, Ff: -.05, Fy: .72, Fa: .08, Rf: .34, Ry: .1, Ra: -.3, cF: 1, cr: .3 }], [.88, open], [1, {}]),
  handplant: keys([0, wind], [.28, { hy: .55, cp: -.05, cr: -.25, FG: 1, Ff: .27, Fy: .03, Fa: .28, cF: 1, Rf: .02, Ry: 1.2, Ra: -.12, cR: -.3, kp: -.5, bw: .2 }], [.68, { hy: .5, cp: -.1, cr: -.3, FG: 1, Ff: .27, Fy: .03, Fa: .28, cF: 1, Rf: .02, Ry: 1.22, Ra: -.12, cR: -.3, kp: -.5, bw: .45, br: .2 }], [.88, open], [1, {}]),
  mctwist: keys([0, X(wind, { cw: 1.4 })], [.22, { hy: .42, cp: 1.0, hp: .6, FG: 1, Ff: .27, Fy: .03, Fa: .2, cF: 1, Rf: -.3, Ry: .8, Ra: -.4, kw: -.5 }], [.7, { hy: .4, cp: 1.1, hp: .6, FG: 1, Ff: .27, Fy: .03, Fa: .2, cF: 1, Rf: -.35, Ry: .9, Ra: -.3, kw: -.5, br: .3 }], [.88, open], [1, {}])
};
const NEWT = {
  onefoot: keys([0, wind], [.24, { hy: .56, ha: .12, hf: -.05, cp: .7, bp: .3, by: .12, qD: 1, qf: -.62, qy: .42, qa: -.62, FG: 1, Ff: -.2, Fy: .03, Fa: .6, cF: 1, Rf: .5, Ry: .95, Ra: -.4, cR: -.3 }], [.72, { hy: .58, ha: .14, hf: -.05, cp: .75, bp: .38, by: .16, qD: 1, qf: -.74, qy: .52, qa: -.7, FG: 1, Ff: -.2, Fy: .03, Fa: .6, cF: 1, Rf: .5, Ry: 1.0, Ra: -.4, cR: -.3 }], [.88, open], [1, {}]),
  nosemanual: keys([0, wind], [.22, { hy: .52, ha: .34, bp: -.62, by: .18, cp: .2, hp: .1, qD: 1, qf: .1, qy: .55, qa: -.75, Ff: -.68, Fy: .5, Fa: .1, Rf: .7, Ry: .5, Ra: .05 }], [.74, { hy: .55, ha: .36, bp: -.7, by: .2, cp: .12, hp: .1, qD: 1, qf: .1, qy: .62, qa: -.8, Ff: -.7, Fy: .56, Fa: .1, Rf: .72, Ry: .44, Ra: .05 }], [.9, open], [1, {}]),
  darkslide: keys([0, wind], [.2, { hy: .92, cp: .4, pD: 1, pf: .1, py: .5, pa: .1, qD: 1, qf: -.05, qy: .5, qa: -.05, Ff: -.66, Fy: .6, Fa: .2, Rf: .66, Ry: .6, Ra: -.2 }], [.36, { hy: .46, cp: .55, cr: .2, bw: 1.45, pD: 1, py: .06, pa: -.36, pf: .36, qD: 1, qy: .06, qa: .4, qf: -.36, Ff: -.7, Fy: .3, Fa: .1, Rf: .5, Ry: .95, Ra: -.2 }], [.7, { hy: .42, cp: .6, cr: .25, bw: 1.5, pD: 1, py: .06, pa: -.36, pf: .36, qD: 1, qy: .06, qa: .4, qf: -.36, Ff: -.7, Fy: .26, Fa: .1, Rf: .5, Ry: 1.0, Ra: -.2 }], [.84, { hy: .9, cp: .3, pD: 1, py: .45, qD: 1, qy: .45, Ff: -.66, Fy: .6, Fa: .2, Rf: .66, Ry: .6, Ra: -.2 }], [1, { hy: .46 }]),
  nocomply: keys([0, { hy: .42, cp: .8, cw: 1.1, Ff: -.4, Fy: .1, Fa: .3, Rf: .4, Ry: .1, Ra: -.4 }], [.2, { hy: .74, hf: .1, ha: .2, cp: .2, by: .26, pD: 1, pf: .62, py: -.12, pa: -.02, qD: 1, qf: .02, qy: .62, qa: .1, kp: .5, Ff: -.55, Fy: .3, Fa: .5, Rf: .45, Ry: 1.05, Ra: -.2 }], [.68, { hy: .78, hf: .12, ha: .2, cp: .25, by: .3, pD: 1, pf: .7, py: -.18, pa: -.02, qD: 1, qf: .02, qy: .72, qa: .12, kp: .6, Ff: -.6, Fy: .3, Fa: .5, Rf: .45, Ry: 1.1, Ra: -.2 }], [.86, { hy: .66, cp: .5, kp: .5, Ff: -.6, Fy: .4, Fa: .3, Rf: .6, Ry: .4, Ra: -.3 }], [1, { hy: .46 }]),
  impossible: keys([0, X(wind, { ha: -.1 })], [.18, { hy: .92, ha: .1, cp: .3, pD: 1, pf: .02, py: .52, pa: .0, qD: 1, qf: .5, qy: .4, qa: -.75, kp: .6, Ff: -.68, Fy: .62, Fa: .2, Rf: .6, Ry: .8, Ra: -.3 }], [.7, { hy: .95, ha: .1, cp: .4, pD: 1, pf: .02, py: .54, pa: .0, qD: 1, qf: .55, qy: .46, qa: -.75, kp: .8, Ff: -.7, Fy: .72, Fa: .2, Rf: .6, Ry: .9, Ra: -.3 }], [.86, open], [1, { hy: .46 }]),
  christair: keys([0, wind], [.22, { hy: 1.12, hp: 0, hw: .1, cp: -.12, cw: .0, kp: -.35, kw: 0, bf: .6, by: 1.28, bp: 0, br: 0, ba: 0, pD: 1, pf: .06, py: .36, pa: -.02, qD: 1, qf: -.06, qy: .34, qa: -.06, Ff: -.72, Fy: .44, Fa: .02, cF: -.4, Rf: .72, Ry: .44, Ra: .02, cR: .6, bw: 0 }], [.72, { hy: 1.16, hp: 0, hw: .05, cp: -.2, cw: .0, kp: -.45, kw: 0, bf: .6, by: 1.32, bp: 0, br: 0, ba: 0, pD: 1, pf: .06, py: .38, pa: -.02, qD: 1, qf: -.06, qy: .36, qa: -.06, Ff: -.72, Fy: .5, Fa: .02, cF: -.4, Rf: .72, Ry: .5, Ra: .02, cR: .6, bw: 0 }], [.88, open], [1, { hy: .46 }]),
  cutback: keys([0, { hy: .3, cp: .8, Ff: -.4, Fy: .1, Fa: .4, Rf: .7, Ry: -.3, Ra: 0 }], [.3, { hy: .3, hf: -.16, cp: .1, cw: 1.7, kw: 1.6, Ff: -.1, Fy: .8, Fa: .7, Rf: .1, Ry: .1, Ra: -.75, bp: .22, cR: -.4 }], [.68, { hy: .34, hf: .18, cp: .7, cw: -.2, kw: -.6, Ff: -.75, Fy: .55, Fa: .1, Rf: .78, Ry: -.25, Ra: .1, bp: -.05, cR: -.5 }], [1, {}]),
  aerial: keys([0, X(wind, { cw: 1.4 })], [.22, X(indy, { hy: .38, br: .3, by: .14, Ff: -.5, Fy: .95, Fa: .3 })], [.72, X(indy, { hy: .38, br: .45, by: .18, Ff: -.5, Fy: 1.05, Fa: .3 })], [.88, open], [1, {}]),
  floater: keys([0, { hy: .32, cp: .8 }], [.24, { hy: .72, ha: -.12, cp: .05, bw: 1.25, bp: .1, Ff: -.62, Fy: .86, Fa: .2, Rf: .62, Ry: .86, Ra: -.1, cF: -.4, cR: -.4 }], [.72, { hy: .68, ha: -.1, cp: .1, cr: .15, bw: 1.4, bp: .06, Ff: -.66, Fy: .8, Fa: .2, Rf: .66, Ry: .92, Ra: -.1, cF: -.4, cR: -.4 }], [.86, { hy: .32, cp: .9, Ff: -.5, Fy: .1, Fa: .4, Rf: .5, Ry: .1, Ra: -.4 }], [1, {}]) }; Object.assign(TRK, NEWT);
const GRD = { // basso sulle ginocchia, braccia larghe a cercare l'equilibrio: da dietro si legge subito
  '50-50': keys([0, { hy: .38, hf: -.05, hp: .5, hw: .95, cp: .6, cw: .8, Ff: -.68, Fy: .5, Fa: .3, Rf: .7, Ry: .72, Ra: -.2, cF: -.35, cR: -.35 }]),
  nosegrind: keys([0, { hy: .42, ha: .22, hp: .4, bp: -.32, by: .1, cp: .5, cw: .9, cr: .14, hr: .15, Ff: -.6, Fy: .18, Fa: .42, Rf: .66, Ry: 1.02, Ra: -.2, cF: -.2, cR: -.4 }]),
  boardslide: keys([0, { hy: .37, hf: -.12, bw: 1.5, hw: .25, cw: .1, cp: .5, kw: .1, Ff: -.7, Fy: .66, Fa: .25, Rf: .72, Ry: .5, Ra: -.15, cF: -.35, cR: -.35 }]),
  tailslide: keys([0, { hy: .4, ha: -.2, bw: 1.05, bp: .3, by: .08, hw: .5, cw: .3, cp: .45, cr: -.18, Ff: -.62, Fy: 1.0, Fa: .3, Rf: .72, Ry: .2, Ra: -.3, cF: -.4, cR: -.2 }]),
  darkslide: { t: [0], c: NEWT.darkslide.c, v: [NEWT.darkslide.v[3]], w: [NEWT.darkslide.w[3]] }, nosemanual: { t: [0], c: NEWT.nosemanual.c, v: [NEWT.nosemanual.v[2]], w: [NEWT.nosemanual.w[2]] } };
/* impennate leggibili: presa di velocità, colpi, oggetti, volo, surf, sguardo indietro, emote */
const pz = o => keys([0, o]);
const DRV = {
  push: keys([0, { hy: .52, cp: .7, ha: -.05 }], [.3, { hy: .46, hf: .12, ha: .16, cp: .85, cr: .2, qD: 1, qf: .5, qy: -.34, qa: .2, Ff: .3, Fy: .1, Fa: -.1, Rf: .1, Ry: .4, Ra: .3 }], [.62, { hy: .5, hf: .1, ha: .28, cp: .95, cr: .35, qD: 1, qf: .48, qy: -.3, qa: -.55, Ff: .2, Fy: .35, Fa: .6, Rf: -.2, Ry: .3, Ra: -.6 }], [.82, { hy: .5, cp: .8, qD: 1, qf: .1, qy: .2, qa: -.2 }], [1, {}]),
  /* spin: trottola in piedi, braccia a croce. bounce: schiacciata e rinculo. launch: stella in aria. shake: scossa sul posto */
  spin: keys([0, { hy: .72, cp: -.15, kp: -.4, Ff: -.55, Fy: .5, Fa: .58, Rf: .55, Ry: .5, Ra: -.58, cF: -.3, cR: -.3 }], [.6, { hy: .62, hf: .06, cp: .1, cr: .3, kp: -.3, kr: .4, Ff: -.55, Fy: .44, Fa: .58, Rf: .55, Ry: .56, Ra: -.58, cF: -.3, cR: -.3 }], [.82, { hy: .42, cp: .8, cr: -.3, kr: -.4, Ff: .4, Fy: .1, Fa: .5, Rf: -.3, Ry: .5, Ra: -.5 }], [1, {}]),
  bounce: keys([0, { hy: .3, cp: 1.1, kp: .6, Ff: .4, Fy: .3, Fa: .2, Rf: .4, Ry: .3, Ra: -.2 }], [.22, { hy: .74, hf: -.22, cp: -.75, kp: -.7, Ff: .55, Fy: .72, Fa: .42, Rf: .55, Ry: .72, Ra: -.42, pD: .9, pf: .5, py: .3, pa: .2, cF: -.4, cR: -.4 }], [.55, { hy: .6, hf: -.16, cp: -.4, kp: -.3, Ff: -.1, Fy: .95, Fa: .6, Rf: -.1, Ry: .95, Ra: -.6, cF: -.4, cR: -.4 }], [.8, { hy: .4, cp: .9, Ff: .4, Fy: .05, Fa: .5, Rf: .4, Ry: .05, Ra: -.5 }], [1, {}]),
  launch: keys([0, { hy: .34, cp: .9 }], [.18, { hy: .92, cp: -.35, kp: -.5, pD: 1, pf: .1, py: .2, pa: .75, qD: 1, qf: .1, qy: .2, qa: -.75, Ff: -.45, Fy: .85, Fa: .45, Rf: .45, Ry: .85, Ra: -.45, cF: -.4, cR: -.4 }], [.68, { hy: .92, cp: -.2, kp: -.3, pD: 1, pf: .05, py: .15, pa: .8, qD: 1, qf: .05, qy: .3, qa: -.7, Ff: -.5, Fy: .75, Fa: .5, Rf: .42, Ry: .95, Ra: -.4, cF: -.4, cR: -.4 }], [.86, { hy: .4, cp: .9, Ff: .3, Fy: 0, Fa: .5, Rf: .3, Ry: 0, Ra: -.5 }], [1, {}]),
  shake: keys([0, { hy: .5, cp: .9, kp: .5, Ff: .26, Fy: .3, Fa: .12, Rf: .26, Ry: .3, Ra: -.1, cF: 1, cR: 1 }], [.8, { hy: .5, cp: .9, kp: .5, Ff: .26, Fy: .3, Fa: .12, Rf: .26, Ry: .3, Ra: -.1, cF: 1, cR: 1 }], [1, {}]) };
/* gesti degli oggetti (secondi): lancio avanti, lascia dietro, su di sé, spinta a due mani */
const GEST = {
  throw: [.62, keys([0, {}], [.2, { hy: .5, cp: -.1, cw: 1.9, kw: 0, Rf: -.35, Ry: .82, Ra: -.6, cR: 1, Ff: .1, Fy: .45, Fa: .7, cF: -.2 }], [.36, { hy: .5, ha: .1, cp: .75, cw: -.35, kw: 0, Rf: .5, Ry: .6, Ra: .7, cR: -.4, Ff: .1, Fy: .1, Fa: -.35 }], [.72, { hy: .52, ha: .1, cp: .75, cw: -.35, kw: 0, Rf: .5, Ry: .5, Ra: .72, cR: -.3, Ff: .1, Fy: .1, Fa: -.35 }], [1, {}])],
  drop: [.6, keys([0, {}], [.22, { hy: .5, cp: .5, cw: 1.4, Rf: .35, Ry: .4, Ra: .1, cR: 1 }], [.42, { hy: .42, ha: -.06, cp: .55, cw: 1.75, kw: 2.2, Rf: .0, Ry: .06, Ra: -.9, cR: -.4, Ff: .2, Fy: .5, Fa: .6 }], [.72, { hy: .44, ha: -.06, cp: .55, cw: 1.75, kw: 2.2, Rf: .0, Ry: .1, Ra: -.9, cR: -.4, Ff: .2, Fy: .5, Fa: .6 }], [1, {}])],
  self: [.7, keys([0, {}], [.18, { hy: .4, cp: .8, Ff: .3, Fy: .2, Fa: .12, Rf: .3, Ry: .2, Ra: -.12, cF: 1, cR: 1 }], [.4, { hy: .76, cp: -.12, cw: .5, kp: -.25, Rf: .02, Ry: 1.05, Ra: -.1, cR: 1, Ff: .2, Fy: .14, Fa: .3, cF: 1 }], [.75, { hy: .74, cp: -.1, cw: .5, kp: -.2, Rf: .02, Ry: 1.05, Ra: -.1, cR: 1, Ff: .2, Fy: .14, Fa: .3, cF: 1 }], [1, {}])],
  blast: [.7, keys([0, {}], [.22, { hy: .4, ha: -.1, cp: .3, cw: .5, Ff: .1, Fy: .3, Fa: -.15, Rf: .25, Ry: .3, Ra: -.15, cF: 1, cR: 1 }], [.4, { hy: .5, ha: .12, cp: .55, cw: .0, kw: 0, Ff: -.4, Fy: .46, Fa: .7, Rf: .4, Ry: .46, Ra: .7, cF: -.6, cR: -.6 }], [.75, { hy: .5, ha: .08, cp: .5, cw: .0, kw: 0, Ff: -.4, Fy: .46, Fa: .7, Rf: .4, Ry: .46, Ra: .7, cF: -.6, cR: -.6 }], [1, {}])] };
/* quale gesto per quale oggetto; si può allargare da fuori: RiderMesh.USE.miooggetto = 'drop' */
const USE = { throw: 'throw', drop: 'drop', self: 'self', blast: 'blast', impulso: 'throw', dischi: 'throw', scudo: 'self', turbo3: 'self', calamita: 'self', tamburo: 'blast', fumo: 'drop', nuvola: 'self', stella: 'self' };
const GLIDE = pz({ hy: .58, hf: 0, hp: .75, hw: .3, hr: 0, cp: 1.0, cw: .04, cr: 0, kp: .12, Ff: -.74, Fy: .34, Fa: .3, Rf: .74, Ry: .34, Ra: .3, cF: .8, cR: .8 });
const SURF = pz({ hy: .44, hf: -.12, hp: .35, cp: .42, cw: .75, kp: 0, Ff: -.46, Fy: .3, Fa: .5, Rf: .52, Ry: .7, Ra: -.36, cF: -.2, cR: -.2 });
/* take-off: mani sulla tavola mentre si trasforma, balzo in piedi */
const POPUP = keys([0, { hy: .5, cp: .8 }], [.28, { hy: .2, ha: -.1, hp: 1.0, cp: 1.25, kp: -.5, FG: 1, Ff: -.2, Fy: .02, Fa: .42, RG: 1, Rf: .2, Ry: .02, Ra: .3 }], [.5, { hy: .22, ha: -.06, hp: .9, cp: 1.1, kp: -.4, FG: 1, Ff: -.2, Fy: .02, Fa: .42, RG: 1, Rf: .2, Ry: .02, Ra: .3 }], [.76, { hy: .6, cp: .3, Ff: -.5, Fy: .62, Fa: .45, Rf: .55, Ry: .8, Ra: -.35 }], [1, {}]);
const LIQ = { acqua: [.45, 1, .95, 0], magma: [1, .36, .06, 1], birra: [1, .78, .2, 0], soda: [1, .4, .75, 0], melma: [.6, 1, .2, 0], cioccolata: [1, .75, .5, 0], latte: [1, 1, 1, 0], mercurio: [.85, .92, 1, 0], neon: [.85, .3, 1, 0] };
const BACK = pz({ hy: .5, hp: .3, cp: .42, cw: 2.0, kw: 2.95, kp: -.05, kr: 0, Ff: .3, Fy: .24, Fa: .3, Rf: -.1, Ry: .3, Ra: -.62 });
const STAND = { hy: .78, hw: .75, cw: .6, cp: .02, kp: 0 }, EM = {
  wave: [.9, keys([0, X_({ Ff: -.02, Fy: .8, Fa: .78, cF: -.4, Rf: .1, Ry: .03, Ra: -.34, cR: .5, cr: -.12, kr: .1 })], [.5, X_({ Ff: -.02, Fy: .98, Fa: .46, cF: -.4, Rf: .1, Ry: .03, Ra: -.34, cR: .5, cr: -.02, kr: -.08 })], [1, X_({ Ff: -.02, Fy: .8, Fa: .78, cF: -.4, Rf: .1, Ry: .03, Ra: -.34, cR: .5, cr: -.12, kr: .1 })])],
  dance: [1.6, keys([0, X_({ hy: .66, ha: .1, hr: .22, cr: -.25, kr: .2, Ff: .1, Fy: 1.0, Fa: .5, cF: 1, Rf: .3, Ry: .1, Ra: -.2, cR: 1 })], [.22, X_({ hy: .76, ha: .1, hr: .2, cr: -.25, kr: .2, Ff: .1, Fy: 1.0, Fa: .55, cF: 1, Rf: .3, Ry: .1, Ra: -.2, cR: 1 })], [.25, X_({ hy: .76, ha: .06, hr: .1, cr: -.1, Ff: .1, Fy: .9, Fa: .5, cF: 1, Rf: .3, Ry: .2, Ra: -.2, cR: 1 })], [.5, X_({ hy: .66, ha: -.1, hr: -.22, cr: .25, kr: -.2, Ff: .3, Fy: .1, Fa: .2, cF: 1, Rf: .1, Ry: 1.0, Ra: -.5, cR: 1 })], [.72, X_({ hy: .76, ha: -.1, hr: -.2, cr: .25, kr: -.2, Ff: .3, Fy: .1, Fa: .2, cF: 1, Rf: .1, Ry: 1.0, Ra: -.55, cR: 1 })], [1, X_({ hy: .66, ha: .1, hr: .22, cr: -.25, kr: .2, Ff: .1, Fy: 1.0, Fa: .5, cF: 1, Rf: .3, Ry: .1, Ra: -.2, cR: 1 })])],
  flex: [2.4, keys([0, X_({ hy: .72, cp: -.14, Ff: .02, Fy: .7, Fa: .6, cF: 1, Rf: .02, Ry: .7, Ra: -.6, cR: 1, kp: -.1 })], [.4, X_({ hy: .75, cp: -.2, Ff: .02, Fy: .78, Fa: .52, cF: 1, Rf: .02, Ry: .78, Ra: -.52, cR: 1, kr: .15 })], [.55, X_({ hy: .62, cp: .45, kp: -.3, Ff: .4, Fy: .16, Fa: .14, cF: 1, Rf: .4, Ry: .16, Ra: -.14, cR: 1 })], [.92, X_({ hy: .62, cp: .48, kp: -.35, Ff: .4, Fy: .18, Fa: .12, cF: 1, Rf: .4, Ry: .18, Ra: -.12, cR: 1 })], [1, X_({ hy: .72, cp: -.14, Ff: .02, Fy: .7, Fa: .6, cF: 1, Rf: .02, Ry: .7, Ra: -.6, cR: 1 })])],
  sit: [3, keys([0, { hy: .1, hf: -.06, hp: -.12, hw: 1.3, cp: .1, cw: 1.1, kp: .05, kw: .8, pD: 1, pf: .42, py: -.24, pa: .16, qD: 1, qf: .42, qy: -.2, qa: -.16, Ff: -.2, Fy: .02, Fa: .3, Rf: -.2, Ry: .02, Ra: -.3, cF: -.6, cR: -.6 }], [.5, { hy: .1, hf: -.06, hp: -.12, hw: 1.3, cp: .1, cw: 1.1, cr: .05, kp: .05, kw: .8, kr: .15, pD: 1, pf: .52, py: -.16, pa: .16, qD: 1, qf: .36, qy: -.26, qa: -.16, Ff: -.2, Fy: .02, Fa: .3, Rf: -.2, Ry: .02, Ra: -.3, cF: -.6, cR: -.6 }], [1, { hy: .1, hf: -.06, hp: -.12, hw: 1.3, cp: .1, cw: 1.1, kp: .05, kw: .8, pD: 1, pf: .42, py: -.24, pa: .16, qD: 1, qf: .42, qy: -.2, qa: -.16, Ff: -.2, Fy: .02, Fa: .3, Rf: -.2, Ry: .02, Ra: -.3, cF: -.6, cR: -.6 }])],
  point: [1.8, keys([0, X_({ hy: .7, cp: .1, Ff: .3, Fy: .3, Fa: .2, cF: 1, Rf: .1, Ry: .02, Ra: -.36, cR: 1 })], [.2, X_({ hy: .72, ha: .08, cp: .16, cr: .1, kr: -.12, Ff: .62, Fy: .52, Fa: .3, cF: 0, Rf: .06, Ry: .06, Ra: -.4, cR: 1 })], [.8, X_({ hy: .73, ha: .08, cp: .16, cr: .1, kr: -.12, Ff: .62, Fy: .55, Fa: .3, cF: 0, Rf: .06, Ry: .06, Ra: -.4, cR: 1 })], [1, X_({ hy: .7, cp: .1, Ff: .3, Fy: .3, Fa: .2, cF: 1, Rf: .1, Ry: .02, Ra: -.36, cR: 1 })])],
  laugh: [.42, keys([0, X_({ hy: .66, cp: .42, kp: -.25, Ff: .24, Fy: .16, Fa: .08, cF: .8, Rf: .22, Ry: .2, Ra: -.1, cR: .8 })], [.5, X_({ hy: .71, cp: .1, kp: -.62, Ff: .25, Fy: .18, Fa: .08, cF: .8, Rf: .22, Ry: .22, Ra: -.1, cR: .8 })], [1, X_({ hy: .66, cp: .42, kp: -.25, Ff: .24, Fy: .16, Fa: .08, cF: .8, Rf: .22, Ry: .2, Ra: -.1, cR: .8 })])],
  lose: [3.2, keys([0, X_({ hy: .6, cp: .78, kp: .85, Ff: .22, Fy: -.12, Fa: .16, Rf: .22, Ry: -.12, Ra: -.16, cF: .4, cR: .4, cr: .06 })], [.5, X_({ hy: .57, cp: .85, kp: .8, Ff: .22, Fy: -.14, Fa: .16, Rf: .22, Ry: -.14, Ra: -.16, cF: .4, cR: .4, cr: -.06, kr: .25 })], [1, X_({ hy: .6, cp: .78, kp: .85, Ff: .22, Fy: -.12, Fa: .16, Rf: .22, Ry: -.12, Ra: -.16, cF: .4, cR: .4, cr: .06 })])] };
function X_(o) { return LAT(Object.assign({}, STAND, o)); }
const ALIAS = { ciao: 'wave', saluta: 'wave', balla: 'dance', ballo: 'dance', festa: 'flex', via: 'point', muscoli: 'flex', siediti: 'sit', indica: 'point', ridi: 'laugh', triste: 'lose' };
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
/* pose scritte come fronte/lato del busto: f = davanti al petto, a = verso il lato del braccio avanti */
function LAT(o) { const q = Object.assign({}, o), c = Math.cos(.58), s = Math.sin(.58); for (const k of ['F', 'R']) if (k + 'f' in q || k + 'a' in q) { const f = q[k + 'f'] || 0, a = q[k + 'a'] || 0; q[k + 'f'] = f * s - a * c; q[k + 'a'] = f * c + a * s; } return q; }
function keysL(...K) { return keys(...K.map(k => [k[0], LAT(k[1])])); }
const WIN = {
  vega: [1.1, keysL([0, X(up2, { hy: .6, Ff: .2, Fy: .5, Fa: .3, Rf: .2, Ry: .7, Ra: -.1, cR: 1, cF: 1 })], [.3, X(up2, { hy: .8, Ff: .1, Fy: .3, Fa: .4, Rf: .1, Ry: 1.25, Ra: -.12, cR: 1, cF: 1 })], [.6, X(up2, { Ff: .1, Fy: .3, Fa: .4, Rf: .1, Ry: 1.2, Ra: -.12, cR: 1, cF: 1 })], [1, X(up2, { hy: .6, Ff: .2, Fy: .5, Fa: .3, Rf: .2, Ry: .7, Ra: -.1, cR: 1, cF: 1 })])],
  orso: [1.6, keysL([0, X(up2, { Ff: -.12, Fy: .82, Fa: .6, Rf: -.05, Ry: .82, Ra: -.62, cF: 1, cR: 1, cr: .15 })], [.5, X(up2, { hy: .62, cp: .3, Ff: .3, Fy: .16, Fa: .2, Rf: .3, Ry: .16, Ra: -.2, cF: 1, cR: 1 })], [1, X(up2, { Ff: -.12, Fy: .82, Fa: .6, Rf: -.05, Ry: .82, Ra: -.62, cF: 1, cR: 1, cr: .15 })])],
  lira: [.7, keysL([0, X(up2, { hy: .45, cp: .4, Ff: .2, Fy: .4, Fa: .5, Rf: .2, Ry: .4, Ra: -.5 })], [.45, X(up2, { hy: .95, pD: 1, py: .35, pf: -.2, qD: 1, qy: .3, qf: -.25, Ff: 0, Fy: 1.3, Fa: .4, Rf: 0, Ry: 1.3, Ra: -.4, cF: -.4, cR: -.4 })], [1, X(up2, { hy: .45, cp: .4, Ff: .2, Fy: .4, Fa: .5, Rf: .2, Ry: .4, Ra: -.5 })])],
  kito: [1.2, keysL([0, X(up2, { hy: .7, cr: .2, Ff: -.08, Fy: .75, Fa: .62, Rf: .1, Ry: .3, Ra: -.4, kp: .3 })], [.5, X(up2, { hy: .62, cr: -.2, hr: .15, Ff: .1, Fy: .35, Fa: .5, Rf: .25, Ry: 1.05, Ra: -.4, kp: -.1 })], [1, X(up2, { hy: .7, cr: .2, Ff: -.08, Fy: .75, Fa: .62, Rf: .1, Ry: .3, Ra: -.4, kp: .3 })])],
  nova: [1.8, keysL([0, X(up2, { cr: .2, Ff: 0, Fy: 1.2, Fa: .5, Rf: .05, Ry: .05, Ra: -.25, cR: .8 })], [.5, X(up2, { hy: .7, cr: -.2, hr: .2, Ff: .1, Fy: .05, Fa: .25, cF: .8, Rf: 0, Ry: 1.2, Ra: -.5 })], [1, X(up2, { cr: .2, Ff: 0, Fy: 1.2, Fa: .5, Rf: .05, Ry: .05, Ra: -.25, cR: .8 })])],
  rusco: [1.5, keysL([0, X(up2, { cp: .1, kp: .3, Ff: .3, Fy: .4, Fa: -.05, Rf: .3, Ry: .42, Ra: .08, cF: 1, cR: 1 })], [.5, X(up2, { cp: -.1, Ff: 0, Fy: .5, Fa: .7, Rf: 0, Ry: .5, Ra: -.7, kp: -.3 })], [1, X(up2, { cp: .1, kp: .3, Ff: .3, Fy: .4, Fa: -.05, Rf: .3, Ry: .42, Ra: .08, cF: 1, cR: 1 })])],
  isa: [1.4, keysL([0, X(up2, { Ff: .2, Fy: .4, Fa: .5, Rf: .2, Ry: .9, Ra: -.5, kr: .25, cF: .6, cR: .6 })], [.42, X(up2, { Ff: .2, Fy: .4, Fa: .5, Rf: .2, Ry: .9, Ra: -.5, kr: .25, cF: .6, cR: .6 })], [.5, X(up2, { Ff: .2, Fy: .9, Fa: .5, Rf: .2, Ry: .4, Ra: -.5, kr: -.25, cF: .6, cR: .6 })], [.92, X(up2, { Ff: .2, Fy: .9, Fa: .5, Rf: .2, Ry: .4, Ra: -.5, kr: -.25, cF: .6, cR: .6 })], [1, X(up2, { Ff: .2, Fy: .4, Fa: .5, Rf: .2, Ry: .9, Ra: -.5, kr: .25 })])],
  zeno: [2.4, keysL([0, X(up2, { Ff: .24, Fy: .76, Fa: .12, Rf: 0, Ry: .05, Ra: -.25, cF: -.1 })], [.4, X(up2, { Ff: .3, Fy: .8, Fa: .5, Rf: 0, Ry: .05, Ra: -.25, cF: -.1 })], [.7, X(up2, { hy: .66, cp: .8, kp: .4, Ff: .35, Fy: .1, Fa: .1, Rf: -.3, Ry: .3, Ra: -.5 })], [1, X(up2, { Ff: .24, Fy: .76, Fa: .12, Rf: 0, Ry: .05, Ra: -.25, cF: -.1 })])] };

const STY = ['vega', 'orso', 'lira', 'kito', 'nova', 'rusco', 'isa', 'zeno'];

/* rotazione: parte forte, rallenta a metà (posa leggibile), scatta alla presa */
const SPN = new Float32Array(65); { let s = 0; for (let i = 1; i < 65; i++) { const t = (i - .5) / 64; s += sst(0, .1, t) * sst(1, .86, t) * (1 + .55 * Math.cos(t * 6.2832)); SPN[i] = s; } for (let i = 0; i < 65; i++) SPN[i] /= s; }
const spinE = t => { const u = clamp(t, 0, 1) * 64, i = Math.min(63, u | 0); return SPN[i] + (SPN[i + 1] - SPN[i]) * (u - i); };
const outBack = x => { x = clamp(x, 0, 1) - 1; return 1 + 2.6 * x * x * x + 1.6 * x * x; };

/* ---------- posa ---------- */
const _p = Array.from({ length: 10 }, () => new V3()), _q = Array.from({ length: 6 }, () => new THREE.Quaternion()), _eu = new THREE.Euler(0, 0, 0, 'YXZ'), TG = new Float32Array(NC), _bx = new V3(), _by = new V3(), _bz = new V3(), _jn = new V3(), _ax = new V3(), _w0 = new V3(), _w1 = new V3(), _w2 = new V3(), _wq = new THREE.Quaternion(), _wr = new THREE.Quaternion(), _iq = new THREE.Quaternion();
const RGEO = new Map(); // geometrie e texture condivise per av+bd, con conteggio; si tengono le ultime 14 non in uso
const freeOld = () => { let n = 0; for (const K of RGEO.values()) if (!K.refs) n++; for (const [k, K] of RGEO) { if (n <= 14) break; if (!K.refs) { K.geo.dispose(); K.va.forEach(q => q.dispose()); K.lv && K.lv.forEach(q => q.dispose()); K.tex.dispose(); RGEO.delete(k); n--; } } };
/* tre indici sugli stessi vertici: a terra (senza ali né guscio), in volo (con le ali), sull'acqua (col guscio): si disegna solo ciò che si vede */
function variants(g) {
  const I = g.index.array, S = g.attributes.skinIndex.array, W = [], H = [], N = []; for (let i = 0; i < I.length; i += 3) { const o = S[I[i] * 4]; (o > 28 && o < 35 ? W : o === 35 || o === 36 || o > 44 ? H : N).push(I[i], I[i + 1], I[i + 2]); }
  return [[], W, H, W.concat(H)].map(x => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(N.concat(x)); q.boundingSphere = g.boundingSphere; return q; });
}
class RiderMesh {
  constructor(d) {
    const def = d.st && d.glow !== undefined && d.av && BOARDS.valid(d.bd) ? d : riderDef(d), av = AVATAR.valid(def.av), key = av + '|' + def.bd, a = AVATAR.decode(av); let K = RGEO.get(key);
    if (!K) { const c = AVATAR.colors(a, BOARDS.by(def.bd).c[3]); RGEO.set(key, K = { geo: riderGeo(a, c, def.bd), tex: riderAtlas(a, c, def.bd), lv: null, refs: 0 }); K.va = variants(K.geo); } else { RGEO.delete(key); RGEO.set(key, K); } K.refs++; freeOld();
    const M = riderMats(K.tex), U = K.geo.userData; this.K = K; this.d = def; this.q = U.q; this.bd = U.bind; this.CH = U.CH; this.wd = BOARD_KIT.BIND[def.bd]; this.off = false; this.far = 0; let hs = 0; for (const ch of av) hs = hs * 31 + ch.charCodeAt(0) >>> 0; this.sty = STY.includes(def.id) ? def.id : STY[hs % 8];
    this.root = new THREE.Group(); this.root.matrixAutoUpdate = false; this.tilt = new THREE.Group(); this.rig = new THREE.Group(); this.root.add(this.tilt); this.tilt.add(this.rig); this.mat = M.mat; this.omat = M.omat; this.uF = M.uF.value; this.uH = M.uH; this.uL = M.uL.value;
    const bones = Array.from({ length: BN }, () => new THREE.Bone()), sk = this.sk = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())); sk.update = function () { if (this.boneTexture !== null) this.boneTexture.needsUpdate = true; };
    this.mesh = new THREE.SkinnedMesh(K.va[0], this.mat); this.out = new THREE.SkinnedMesh(K.va[0], this.omat); this.vr = 0; for (const o of [this.mesh, this.out]) { o.bindMode = 'detached'; o.bind(sk, new THREE.Matrix4()); o.frustumCulled = false; this.rig.add(o); }
    this.x = new Float32Array(NC); this.vx = new Float32Array(NC); this.t = (hs % 900) / 100; this.ch = new Float32Array(17 * 3); this.cv = new Float32Array(17 * 3); this.pp = new V3(); this.first = true; this.s = { L: 0, dr: 0, bo: 0, sp: 0, air: 0, wl: 0, hitT: 9, hk: 'spin', push: 9, blink: 2, lvy: 0, wasAir: false, wasHit: false, wasIdle: false, pit: 0, hr: 0, wg: 0, wa: 0, pop: 9, wvu: 0, bk: 0, use: 0, ui: null, em: '', et: 0, land: 9 };
  }
  /* 0 vicino (contorno e dettagli), 1 lontano (< 2500 triangoli, senza contorno) */
  setLod(n) { n = n ? 1 : 0; if (n === this.far) return; this.far = n; if (n && !this.K.lv) this.K.lv = variants(lodGeo(this.K.geo, BOARDS.by(this.d.bd))); this.mesh.geometry = n ? this.K.lv[this.vr] : this.K.va[this.vr]; this.out.visible = !n; }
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
    dt = Math.min(dt, .05); const s = this.s, x = this.x, v = this.vx, g = TG, q = this.q, menu = !!o.menu, idle = !!o.idle, m = menu ? -1 : q.m, H = q.H, sty = this.sty, t = this.t += dt, old = o.trick, TR = old && typeof old === 'object' ? old : old >= 0 && typeof old === 'number' ? { t: old, ax: 0, dir: 1 } : null; rT.value = performance.now() * .001 % 100;
    const tid = TR ? (TRK[TR.id] ? TR.id : TR.ax === 1 ? (TR.dir < 0 ? 'frontflip' : 'backflip') : TR.ax === 2 ? 'barrel' : 'spin360') : null, dir = TR ? TR.dir < 0 ? -1 : 1 : 1, tt = TR ? clamp(TR.t, 0, 1) : 0;
    s.L = damp(s.L, clamp(o.steer || 0, -1.2, 1.2), 9, dt); s.dr = damp(s.dr, o.drift || 0, 11, dt); s.bo = damp(s.bo, o.boost ? 1 : 0, o.boost ? 14 : 5, dt); s.sp = damp(s.sp, idle ? 0 : clamp((o.v === undefined ? 40 : o.v) / 70, 0, 1.3), 5, dt); s.air = damp(s.air, o.air ? 1 : 0, 10, dt); s.wl = damp(s.wl, o.wall || 0, 9, dt);
    const go = (c, z, r) => c + clamp((z === true ? 1 : +z || 0) - c, -r * dt, r * dt); s.wg = go(s.wg, o.wing, 2.9); const sf = o.surf !== undefined ? o.surf : o.water !== undefined ? o.water : o.mode === 'acqua', w0 = s.wa; s.wa = go(s.wa, sf, 2.5); if (s.wa > w0 && w0 <= .02) s.pop = 0; s.pop += dt; { const Z = LIQ[o.liq] || LIQ.acqua; this.uL.set(Z[0], Z[1], Z[2], s.wa * (Z[3] ? 2 : 1)); } s.bk = damp(s.bk, o.back ? 1 : 0, 16, dt);
    if (o.hit && !s.wasHit) { s.hitT = 0; s.hk = { spin: 'spin', bounce: 'bounce', launch: 'launch', push: 'bounce', slow: 'shake', emp: 'shake' }[o.hitk] || (o.emp ? 'shake' : 'spin'); s.hr = s.hr > 0 ? -1 : 1; } s.hitT += dt; if (s.wasIdle && !idle && !o.air) s.push = 0; s.push += dt; const hitting = s.hitT < 1.05 && (o.hit || s.hitT < .5), hk = s.hk;
    const us = o.use; if (us && us !== s.ui && typeof us === 'object') { s.ui = us; s.uk = GEST[USE[us.id] || 'throw']; s.use = us.t || 0; } if (!us) s.ui = null; if (s.uk) { s.use += dt; if (s.use > s.uk[0]) s.uk = null; }
    const eo = o.emote, en = eo ? (z => ALIAS[z] || z)(typeof eo === 'string' ? eo : eo.id) : o.lose || o.win < 0 ? 'lose' : ''; if (en !== s.em) { s.em = en; s.et = 0; } s.et += dt; const E = EM[en], win = o.win > 0 && !E;
    const landed = s.wasAir && !o.air, took = !s.wasAir && o.air; if (landed) { const k = clamp(Math.abs(s.lvy) * .16, 1.2, 4.4); v[I.hy] -= k; v[I.cp] += k * 1.5; v[I.sq] -= k * .5; v[I.Fy] += k * 1.0; v[I.Ry] += k * 1.0; s.land = 0; } s.land += dt; if (took) { v[I.hy] += 2; v[I.sq] += 1.2; } if (o.air) s.lvy = o.vy || 0;
    const pit = o.pit || 0, dp = (pit - s.pit) / Math.max(dt, .004); s.pit = pit; if (!o.air && !this.first) v[I.hy] += clamp(dp, -3, 3) * -.05; s.wasAir = !!o.air; s.wasHit = !!o.hit; s.wasIdle = idle;
    /* ---- posa di base ---- */
    const L = s.L, S = -m * L, dr = s.dr, DS = -m * dr, ad = Math.min(1, Math.abs(dr)), bo = s.bo, sp = s.sp, c = clamp(.3 + (o.crouch || 0) * .8 + ad * .2 + bo * .45 + Math.abs(L) * .2 + (s.land < .22 ? .35 : 0), 0, 1.2), br = Math.sin(t * 1.9), rum = sp * Math.sin(t * 37 + m) * .0035;
    g.fill(0); g[I.hy] = .72 - .33 * c + br * .008 * (1 - sp) + rum; g[I.hf] = -.05 - .1 * c + S * .17; g[I.ha] = -.02 + bo * .1; g[I.hp] = .2 + .5 * c; g[I.hw] = 1.1 - bo * .35; g[I.hr] = bo * .1;
    g[I.cp] = .22 + .62 * c + bo * .2 + Math.max(0, -S) * .2 - S * .14; g[I.cw] = .72 - bo * .5 - S * .22; g[I.cr] = bo * .4 - .06; g[I.kp] = bo * .05 - s.air * .1; g[I.kw] = -L * m * .6 - dr * m * .5 + .12; g[I.kr] = -L * .18;
    g[I.Ff] = -.32 - S * .22; g[I.Fy] = .26 + S * .2 + s.air * .3 - c * .06; g[I.Fa] = .42; g[I.Rf] = .44 - S * .24; g[I.Ry] = .32 - S * .2 + s.air * .34; g[I.Ra] = -.42; // braccia aperte di lato: da dietro si legge la sagoma
    if (idle) { g[I.Ff] = -.1; g[I.Rf] = .34; } g[I.cF] = .35; g[I.cR] = .35;
    if (bo > .01) { const w = bo * (1 - s.air * .5); g[I.Ff] = lerp(g[I.Ff], -.4, w); g[I.Fy] = lerp(g[I.Fy], .22, w); g[I.Fa] = lerp(g[I.Fa], -.25, w); g[I.Rf] = lerp(g[I.Rf], .42, w); g[I.Ry] = lerp(g[I.Ry], .34, w); g[I.Ra] = lerp(g[I.Ra], -.62, w); g[I.cR] = lerp(.35, 1, w); }
    /* surf: ginocchia e braccia larghe; in curva bottom turn con la mano interna che riga l'onda; sulla cresta take-off */
    if (s.wa > .01 && !o.air) { applyKeys(SURF, 0, g, s.wa); const w = s.wa * (1 - ad), y = Math.sin(t * 1.9), P = (n, z, k) => { g[n] = lerp(g[n], z, k); }, bt = sst(.25, .95, Math.abs(L)) * w, sd = S > 0 ? 1 : -1; g[I.cr] += y * .12 * w; g[I.ha] += y * .05 * w; g[I.hy] += Math.sin(t * 2.7) * .035 * w; g[I.Fy] += y * .07 * w; g[I.Ry] -= y * .07 * w;
      if (bt > .01) { P(I.hy, .27, bt); P(I.hf, sd * .2, bt); P(I.hp, sd > 0 ? .7 : .15, bt); P(I.cp, sd > 0 ? .7 : .1, bt); P(I.kr, -L * .3, bt); if (sd > 0) { P(I.Rf, .8, bt); P(I.Ry, -.42 + y * .04, bt); P(I.Ra, -.05, bt); P(I.cR, -.5, bt); P(I.Ff, -.3, bt); P(I.Fy, .62, bt); P(I.Fa, .62, bt); } else { P(I.cw, .4, bt); P(I.Ff, -.8, bt); P(I.Fy, -.42 + y * .04, bt); P(I.Fa, .16, bt); P(I.cF, -.5, bt); P(I.Rf, .5, bt); P(I.Ry, .74, bt); P(I.Ra, -.4, bt); } }
      const up = sst(.06, .22, o.pit || 0) * w; if (up > .01) { P(I.hy, .36, up); P(I.ha, .16, up); P(I.cp, .95, up); P(I.Fy, .5, up); P(I.Fa, .7, up); P(I.Ry, .9, up); P(I.bp, .1, up); }
      if (s.pop < .62) applyKeys(POPUP, s.pop / .62, g, .9); }
    /* derapata: seduto sull'interno, mano interna a sfiorare terra, braccio esterno alto dietro, sguardo in uscita */
    if (ad > .02 && !TR && !o.air) { const w = Math.min(1, ad * 1.15), sd = DS > 0 ? 1 : -1, P = (n, z) => { g[n] = lerp(g[n], z, w); }; P(I.hy, .3); P(I.hf, sd * .2); P(I.ha, -.08); P(I.hp, sd > 0 ? .15 : .75); P(I.cp, sd > 0 ? .55 : .3); P(I.cr, -.12); if (sd > 0) { P(I.Rf, .78); P(I.Ry, -.5); P(I.Ra, -.16); P(I.cR, -.5); P(I.Ff, -.42); P(I.Fy, .86); P(I.Fa, .42); P(I.cF, -.3); } else { P(I.cw, .5); P(I.Ff, -.78); P(I.Fy, -.5); P(I.Fa, .16); P(I.cF, -.5); P(I.Rf, .46); P(I.Ry, .88); P(I.Ra, -.3); P(I.cR, -.3); } P(I.kr, -dr * .28); g[I.bw] += DS * m * -.0; }
    if (s.air > .05 && !TR && o.air) { const f = clamp((o.vy || 0) * .05, -1, 1); g[I.hy] += f * .06 + .02; g[I.Fy] -= f * .2; g[I.Ry] -= f * .2; g[I.kp] -= f * .1; g[I.bp] = f * .1; }
    const wl = s.wl; if (Math.abs(wl) > .05) { const w = Math.abs(wl); g[I.hy] = lerp(g[I.hy], .5, w); g[I.Ff] = lerp(g[I.Ff], .1, w); g[I.Fy] = lerp(g[I.Fy], .7, w); g[I.Ry] = lerp(g[I.Ry], -.1, w); g[I.Rf] = lerp(g[I.Rf], wl * m * -.5, w); g[I.cr] += .1 * w; }
    if (s.wg > .02 && !TR) { const w = sst(.15, .9, s.wg), f = clamp((o.vy || 0) * .045, -1, 1); applyKeys(GLIDE, 0, g, w); g[I.hp] -= f * .4 * w; g[I.cp] -= f * .55 * w; g[I.hy] += f * .1 * w; g[I.kp] -= f * .2 * w; g[I.Fy] += (m * L * .22 + f * .05) * w; g[I.Ry] += (-m * L * .22 + f * .05) * w; g[I.kr] -= L * .1 * w; }
    if (idle) { const look = Math.sin(t * .43) * Math.sin(t * .23 + 1); g[I.kw] += sst(.25, .7, Math.abs(look)) * Math.sign(look) * .55 * (E ? 0 : 1); if (!menu) { g[I.hy] = .7 + br * .012; g[I.hp] = .15; g[I.cp] = .22 + br * .02; } }
    if (menu) { const M = MENU[sty]; applyKeys(M, M.t.length > 1 ? t * .9 % 1 : 0, g); g[I.hy] += br * .01; g[I.cp] += br * .03; g[I.kr] += Math.sin(t * .8) * .05; g[I.kw] += .5; g[I.hr] += Math.sin(t * .95) * .05; g[I.cr] -= Math.sin(t * .95 - .5) * .05; }
    if (o.grind) { const G = GRD[o.grind.id] || GRD['50-50'], k = Math.sin(t * 5.3) * .1 + Math.sin(t * 2.9) * .09; applyKeys(G, 0, g); g[I.cr] += k; g[I.hf] += k * .4; g[I.Fy] += k * 1.8; g[I.Ry] -= k * 1.8; }
    if (s.push < .85 && !TR && !o.air) applyKeys(DRV.push, s.push / .85, g); if (TR) applyKeys(TRK[tid], tt, g); if (s.uk && !hitting) applyKeys(s.uk[1], s.use / s.uk[0], g, TR ? .5 : 1); if (s.bk > .02 && !hitting && !TR) applyKeys(BACK, 0, g, s.bk); if (hitting) applyKeys(DRV[hk], s.hitT / 1.05, g);
    if (E && !hitting) { applyKeys(E[1], s.et / E[0] % 1, g); if (menu) g[I.kw] += .3; } else if (win && !hitting) applyKeys(WIN[sty][1], t / WIN[sty][0] % 1, g);
    /* ---- molle ---- */
    const fast = TR || hitting || s.uk || E || s.bk > .1 ? 1.9 : 1; for (let i = 0; i < NC; i++) { if (this.first) { x[i] = g[i]; v[i] = 0; continue; } const w = OM[i] * (i === I.sq ? 1 : fast), z = ZE[i], f = 1 + 2 * dt * z * w, oo = w * w, h = 1 / (f + dt * dt * oo), nx = (f * x[i] + dt * v[i] + dt * dt * oo * g[i]) * h; v[i] = (v[i] + dt * oo * (g[i] - x[i])) * h; x[i] = nx; }
    /* ---- rotazione di tutto il corpo ---- */
    const R = this.rig, Q = R.quaternion.identity(), q1 = _q[0], cy = .72 * H, e = spinE(tt), PI2 = Math.PI * 2; let flipR = 0, flipY = 0, flipP = 0; if (o.grind && o.grind.id === 'darkslide') flipR = Math.PI;
    if (TR) {
      const w = -.2 * Math.sin(Math.PI * clamp(tt / .16, 0, 1)); // anticipo: un filo al contrario
      const y = a => q1.setFromAxisAngle(_ax.set(0, 1, 0), a), xr = a => q1.setFromAxisAngle(_ax.set(1, 0, 0), a);
      if (tid === 'spin360') Q.multiply(y(dir * (e * PI2 + w))); else if (tid === 'spin720') Q.multiply(y(dir * (e * PI2 * 2 + w)));
      else if (tid === 'backflip') Q.multiply(xr(e * PI2 + w)); else if (tid === 'frontflip') Q.multiply(xr(-e * PI2 - w));
      else if (tid === 'barrel') Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), -dir * (e * PI2 + w)));
      else if (tid === 'rodeo') Q.setFromAxisAngle(_ax.set(.72, dir * .6, dir * .35).normalize(), e * PI2 + w); else if (tid === 'cork') Q.setFromAxisAngle(_ax.set(.42, dir * .82, dir * .38).normalize(), e * PI2 * 2 + w);
      else if (tid === 'mctwist') { Q.multiply(y(dir * e * PI2)); Q.multiply(xr(-e * PI2)); }
      else if (tid === 'handplant') { const h = sst(0, .3, tt) * sst(1, .7, tt); Q.multiply(y(dir * h * .5)); Q.multiply(q1.setFromAxisAngle(_ax.set(.35, 0, dir).normalize(), h * 2.95)); }
      else if (tid === 'method') { const h = sst(0, .28, tt) * sst(1, .74, tt); Q.multiply(y(-m * h * .7)); Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), m * h * -.55)); }
      else if (tid === 'indy') { const h = sst(0, .28, tt) * sst(1, .74, tt); Q.multiply(xr(h * .5)); Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), m * h * .5)); }
      else if (tid === 'superman') Q.multiply(xr(Math.sin(Math.PI * tt) * .12));
      else if (tid === 'cutback') { const h = Math.sin(PI2 * clamp(tt * 1.05, 0, 1)); Q.multiply(y(dir * h * 1.15)); Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), dir * h * .75)); }
      else if (tid === 'aerial') { Q.setFromAxisAngle(_ax.set(.25, dir, dir * .3).normalize(), dir * dir * (e * PI2 + w)); }
      else if (tid === 'floater') Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), dir * -.22 * Math.sin(Math.PI * tt)));
      else if (tid === 'christair') Q.multiply(xr(sst(0, .3, tt) * sst(1, .76, tt) * .12));
      else if (tid === 'onefoot') { const h = sst(0, .28, tt) * sst(1, .74, tt); Q.multiply(y(dir * h * .75)); Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), dir * -.3 * h)); }
      if (tid === 'darkslide') flipR = Math.PI * (sst(.06, .3, tt) + sst(.7, .92, tt)); if (tid === 'nocomply') flipY = -m * PI2 * sst(.12, .8, tt); if (tid === 'impossible') flipP = -PI2 * sst(.12, .78, tt); if (tid === 'christair') flipP = Math.PI * .5 * sst(.02, .22, tt) * sst(.98, .8, tt);
      if (tid === 'kickflip') flipR = -m * PI2 * sst(.1, .76, tt); if (tid === 'shuvit') flipY = dir * PI2 * sst(.1, .78, tt);
    }
    let hop = 0; if (hitting) { const h = clamp(s.hitT / 1.0, 0, 1), k = 1 - (1 - h) ** 2.4, P = Math.sin(Math.PI * clamp(s.hitT / .8, 0, 1));
      if (hk === 'spin') { Q.multiply(q1.setFromAxisAngle(_ax.set(.12 * Math.sin(h * 12), 1, .12 * Math.cos(h * 12)).normalize(), s.hr * k * PI2 * 2)); hop = P * .18; }
      else if (hk === 'bounce') { Q.multiply(q1.setFromAxisAngle(_ax.set(1, 0, 0), Math.sin(Math.PI * Math.min(1, h * 1.5)) * .75)); Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), s.hr * Math.sin(h * 11) * (1 - h) * .5)); hop = P * .4; }
      else if (hk === 'launch') { Q.multiply(q1.setFromAxisAngle(_ax.set(1, 0, s.hr * .45).normalize(), sst(.05, .85, h) * PI2)); hop = P * .9; }
      else R.position.x = 0; }
    if (o.grind && !TR && !hitting) { const e = Math.sin(t * 2.9) * .13 + Math.sin(t * 5.3) * .05 - L * .22; Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), e)); } // in bilico sul rail
    if (ad > .01) Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), -dr * .2)); if (menu) Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), Math.sin(t * .95) * .025));
    if (s.wa > .01 && !TR) Q.multiply(q1.setFromAxisAngle(_ax.set(1, 0, .4).normalize(), Math.sin(t * 2.7) * .06 * s.wa)); if (s.wa > .01 && !TR && !o.air) Q.multiply(q1.setFromAxisAngle(_ax.set(0, 0, 1), -L * .2 * s.wa));
    if (win && sty === 'nova' || en === 'dance') Q.multiply(q1.setFromAxisAngle(_ax.set(0, 1, 0), sst(.62, .98, (en ? s.et / 6.4 : t / 3.6) % 1) * PI2));
    R.position.set(0, cy, 0).sub(_p[0].set(0, cy, 0).applyQuaternion(Q)); R.position.y += hop; if (hitting && hk === 'shake') R.position.x += Math.sin(t * 75) * .035 * (1 - s.hitT); if (win && sty === 'lira') R.position.y += Math.max(0, Math.sin((t / .7 % 1) * Math.PI)) * .25;
    const sq = clamp(x[I.sq] + (o.air ? clamp((o.vy || 0) * .003, -.05, .06) : 0) + bo * -.02 - (hitting && hk === 'bounce' ? Math.max(0, .3 - s.hitT * 2) : 0), -.3, .18); R.scale.set(1 - sq * .5, 1 + sq, 1 - sq * .5 + bo * .05);
    /* ---- tavola ---- */
    const bp = _p[1].set(-m * x[I.bf], x[I.by] + rum + (tid === 'kickflip' || tid === 'shuvit' ? Math.sin(Math.PI * sst(.08, .78, tt)) * .16 : 0), -x[I.ba]), bq = _q[1].setFromEuler(_eu.set(x[I.bp] + flipP, m * x[I.bw] + flipY, -m * x[I.br] + flipR + (idle ? Math.sin(t * 1.3) * .02 : 0))); if (tid === 'impossible' && flipP) { const F = _p[2].set(0, .42, -.36), h = sst(.1, .2, tt) * sst(.92, .8, tt); bp.lerp(_p[3].set(0, -.02, .02).applyQuaternion(bq).multiplyScalar(-1).add(F).sub(_p[4].set(0, 0, -.36).applyQuaternion(bq)), h); } this.board(bq, bp);
    const fl = idle ? .26 : .34 + sp * .3 + bo * .95; for (let k = 0; k < 2; k++) { const n = Math.sin(t * 53 + k * 2) * .06 + Math.sin(t * 31 + k) * .06, w = 1 + bo * .45 + n; const p = _p[2].copy(this.bd[bF + k]).applyQuaternion(bq).add(bp); this.wq(bF + k, bq, p, w, w, Math.max(.05, fl * (1 + n * 1.4))); }
    const vr = (s.wg > 0 ? 1 : 0) + (s.wa > 0 ? 2 : 0); if (vr !== this.vr) { this.vr = vr; this.out.geometry = this.K.va[vr]; this.mesh.geometry = (this.far ? this.K.lv : this.K.va)[vr]; }
    this.wings(bq, bp, L * sp, clamp((o.vy || 0) * .02, -.25, .25), t); 
    /* ---- bacino, petto, testa ---- */
    const hip = _p[3].set(-m * x[I.hf], DECK + x[I.hy] * H * (.3 + .7 * q.lg), -x[I.ha]), hq = _q[2].setFromEuler(_eu.set(-x[I.hp], m * x[I.hw], -m * x[I.hr])); this.wq(1, hq, _p[2].set(0, .05 * H, 0).applyQuaternion(hq).add(hip));
    const cp = _p[4].set(0, .18 * H, 0).applyQuaternion(hq).add(hip), cq = _q[3].setFromEuler(_eu.set(-x[I.cp], m * x[I.cw], -m * x[I.cr])), bre = 1 + br * .012 * (1 - sp); this.wq(2, cq, cp, 1, 1, bre);
    const hp = _p[5].set(0, .37 * H, 0).applyQuaternion(cq).add(cp), kq = _q[4].setFromEuler(_eu.set(-x[I.kp] - x[I.cp] * .12, m * x[I.kw], x[I.kr])); kq.slerp(cq, tid === 'superman' ? 0 : TR ? .35 : s.bk > .1 ? 0 : .14); this.wq(3, kq, hp);
    /* ---- gambe: il piede davanti è il destro se m=1 ---- */
    for (let k = 0; k < 2; k++) {
      const fr = k === 0, sd = fr === (m > 0) ? 1 : 0, i = bL(sd), o0 = fr ? I.pf : I.qf, ft = _p[6].set(-m * -.0, DECK, fr ? -.36 : .4).applyQuaternion(bq).add(bp), D = clamp(x[o0 + 3], 0, 1), yaw = m * (fr ? 1.05 : 1.5);
      const fq = _q[5].setFromAxisAngle(_ax.set(0, 1, 0), yaw).premultiply(bq); if (D > .01) { _p[7].set(-m * x[o0], DECK + x[o0 + 1], (fr ? -.36 : .4) - x[o0 + 2]); if (en === 'sit') _p[7].z = -x[o0 + 2]; ft.lerp(_p[7], D); q1.setFromEuler(_eu.set(tid === 'superman' ? -1.3 : -.3, tid === 'superman' ? 0 : yaw, 0)); fq.slerp(q1, D); }
      const an = _p[7].set(0, ANK * H, 0).applyQuaternion(fq).add(ft), A = _p[2].set((sd ? 1 : -1) * q.hp * .62 * H, 0, 0).applyQuaternion(hq).add(hip), pl = _p[0].set(-m * 1, .25, fr ? -.45 : .3); if (tid === 'superman') pl.set(0, -1, 0); if (en === 'sit') pl.set(-m, .9, 0);
      this.limb(i, A, an, pl, L1 * q.lg * H, L2 * q.lg * H, -1); this.wq(i + 2, fq, an);
    }
    /* ---- braccia ---- */
    for (let k = 0; k < 2; k++) {
      const fr = k === 0, sd = fr === (m > 0) ? 1 : 0, sg = sd ? 1 : -1, i = bA(sd), o0 = fr ? I.Ff : I.Rf, G = clamp(x[o0 + 3], 0, 1), T = _p[6].set(-m * x[o0] * H, x[o0 + 1] * H, -x[o0 + 2] * H).add(hip);
      if (G > .01) T.lerp(_p[7].set(-m * x[o0], x[o0 + 1] + .05, -x[o0 + 2]).applyQuaternion(bq).add(bp), G);
      const A = _p[2].set(sg * q.sh * H, .28 * H, 0).applyQuaternion(cq).add(cp), pl = _p[0].set(sg * .75, -.55, .7).applyQuaternion(cq); A.y += clamp((T.y - A.y) * .1, -.02, .05);
      if (G > .01) { const n = _p[7].subVectors(A, T).normalize().multiplyScalar(.09 * G * H); T.add(n); }
      { const r = .275 * H * q.hd, c0 = _w0.set(0, .2 * H * q.hd, 0).applyQuaternion(kq).add(hp), n = _w1.subVectors(T, c0), l = n.length(); if (l < r && l > .001) T.copy(c0).addScaledVector(n, r / l); } // la mano non entra mai nella testa
      this.limb(i, A, T, pl, A1 * H, A2 * H, 1); this.wr(i + 2, _ax, _by, _bz, T); const cu = x[fr ? I.cF : I.cR] * 1.5 * -sg, C = Math.cos(cu), N = Math.sin(cu), kp = _p[7].copy(T).addScaledVector(_by, -.085 * H); _jn.copy(_ax).multiplyScalar(C).addScaledVector(_by, N); _by.multiplyScalar(C).addScaledVector(_ax, -N); this.wr(i + 3, _jn, _by, _bz, kp);
    }
    /* ---- compagno, alucce, girelle ---- */
    _iq.copy(Q).invert(); const CH = this.CH;
    if (CH.pe) { const P = _w0.set(menu ? -.78 : .86, 1.5 * H + .1 + Math.sin(t * 2.1) * .06, menu ? -.1 : .3 + bo * .35).sub(_w1.set(L * .3 * sp, 0, 0)); if (this.first) this.pp.copy(P); this.pp.lerp(P, 1 - Math.exp(-6 * dt)); P.copy(this.pp).sub(R.position).applyQuaternion(_iq); _wq.setFromEuler(_eu.set(Math.sin(t * 1.7) * .08 - bo * .2, menu ? .5 + Math.sin(t * .7) * .3 : L * -.3, -L * .3 * sp + Math.sin(t * 1.3) * .08)).premultiply(_iq); this.wq(bPE, _wq, P); _w1.copy(this.bd[bPE + 1]).sub(this.bd[bPE]).applyQuaternion(_wq).add(P); if (CH.pe === 6) this.wq(bPE + 1, _wq, _w1, 1, .35 + .65 * Math.abs(Math.sin(t * 40)), 1); else { _wq.multiply(q1.setFromAxisAngle(_ax.set(0, 1, 0), t * 31)); this.wq(bPE + 1, _wq, _w1); } }
    if (CH.fl) for (let k = 0; k < 2; k++) { const B = this.bd[bFL + k], sg = k ? 1 : -1, a = Math.sin(t * (o.air || s.wg > .5 ? 15 : 4 + sp * 5)) * (o.air ? .55 : .22) + .15; _w1.set(B.x, B.y - this.bd[2].y, B.z).applyQuaternion(cq).add(cp); _wq.copy(cq).multiply(q1.setFromAxisAngle(_ax.set(0, 1, 0), -sg * a)); this.wq(bFL + k, _wq, _w1); }
    if (CH.sp) { const hd = CH.sp === 3, B = this.bd[bSP], pq = hd ? kq : cq; _w1.copy(B).sub(this.bd[hd ? 3 : 2]).applyQuaternion(pq).add(hd ? hp : cp); _wq.copy(pq).multiply(q1.setFromAxisAngle(hd ? _ax.set(0, 1, 0) : _ax.set(0, 0, 1), s.sr = ((s.sr || 0) + dt * (2 + sp * 20 + bo * 12)) % 6.2832)); this.wq(bSP, _wq, _w1); }
    /* ---- stoffa e capelli: verlet nello spazio del rig con gravità e vento ---- */
    const F = _p[0].set(L * 5 * sp, -9.5, 0), wn = idle ? 1.2 + Math.sin(t * .7) : 6 + sp * 26 + bo * 16; F.z += wn; F.y += sp * 4 + Math.sin(t * 13) * sp * 5; F.x += Math.sin(t * 9.1) * (1 + sp * 5); F.applyQuaternion(_iq); if (CH.C && CH.C.wag) F.x += Math.sin(t * (idle ? 3 : 6)) * 16;
    if (CH.A) this.soft(0, bCA, CH.A, F, dt, hq, cq, kq, hip, cp, hp, sp); if (CH.B) this.soft(5, bCB, CH.B, F, dt, hq, cq, kq, hip, cp, hp, sp); if (CH.C) this.soft(13, bCC, CH.C, F, dt, hq, cq, kq, hip, cp, hp, sp);
    if (CH.J.on) for (let k = 0; k < 2; k++) this.flap(9 + k * 2, bJ + k, F, dt, hq, hip, sp);
    /* ---- faccia ---- */
    s.blink -= dt; if (s.blink < -.12) s.blink = 1.4 + Math.random() * 3; const fc = win || en === 'laugh' || en === 'wave' || en === 'dance' ? 3 : en === 'lose' || hitting ? 1 : (en === 'flex' || TR || bo > .5 || ad > .5 || s.uk) ? 2 : s.blink < 0 ? 1 : 0; this.uF.set((fc % 2) * .25, -(fc >> 1) * .5); this.uH.value = hitting ? Math.max(0, .7 - s.hitT * 5) : 0; this.first = false;
  }
  /* ali: tre pezzi per lato. 0 -> 1 in circa .35 s: esce il braccio, si apre il pannello, scatta la punta */
  wings(bq, bp, L, lift, t) {
    const u = this.s.wg, B = this.bd, W = this.wd, zf = W.fold === 'z'; if (u <= .001) { if (this.wOn !== 0) { this.wOn = 0; for (let i = 0; i < 6; i++) this.wq(bW + i, bq, bp, 0, 0, 0); } else for (let i = 0; i < 6; i++) this.wq(bW + i, bq, bp, 0, 0, 0); return; } this.wOn = 1;
    const a0 = 1 - outBack(u / .5), a1 = 1 - outBack((u - .18) / .6), a2 = 1 - outBack((u - .4) / .6), sc = sst(0, .16, u), slip = Math.min(0, a0) + a0;
    for (let k = 0; k < 2; k++) {
      const sg = k ? 1 : -1, i = bW + k * 3, fx = (lift + Math.sin(t * 5.3 + k) * .025 - sg * L * .16) * u; _wq.copy(bq); _w0.copy(B[i]); _w0.x -= sg * .22 * Math.max(0, a0); _w0.y -= .07 * Math.max(0, a0); _w0.applyQuaternion(bq).add(bp);
      const rot = (z, y) => { _wr.setFromEuler(_eu.set(0, y, z)); _wq.multiply(_wr); };
      zf ? rot(sg * (-1.2 * a0 + fx * .6), 0) : rot(sg * (-.35 * a0 + fx * .6), -sg * 1.45 * a0); this.wq(i, _wq, _w0, sc, sc, sc); _w1.copy(B[i + 1]).sub(B[i]).multiplyScalar(sc).applyQuaternion(_wq).add(_w0);
      zf ? rot(sg * (2.95 * a1 + fx), 0) : rot(sg * (.2 * a1 + fx), sg * 2.7 * a1); this.wq(i + 1, _wq, _w1, sc, sc, sc); _w2.copy(B[i + 2]).sub(B[i + 1]).multiplyScalar(sc).applyQuaternion(_wq).add(_w1);
      zf ? rot(sg * (-2.95 * a2 + fx * 1.3), 0) : rot(sg * (-.2 * a2 + fx * 1.3), -sg * 2.7 * a2); this.wq(i + 2, _wq, _w2, sc, sc, sc);
    }
  }
  /* hoverboard -> surf in .4 s: il corpo si ripiega, il guscio si apre a libro da sotto, prua e coda ruotano fuori, chiglia e pinne scattano giù */
  board(bq, bp) {
    const u = this.s.wa, B = this.bd, S = [bG, bG + 1, 45, 46, 47]; if (u <= .001) { this.wq(0, bq, bp); for (const i of S) this.wq(i, bq, bp, 0, 0, 0); return; }
    const k = 1 - sst(.22, .6, u); this.wq(0, bq, bp, k, k * k, k); const E = (a, d) => outBack((u - a) / d), a0 = 1 - E(.05, .5), a1 = 1 - E(.3, .5), a2 = 1 - E(.42, .5), a3 = E(.62, .38), sc = sst(0, .22, u);
    const put = (i, rx, rz, y, sx, sy, sz) => { _w0.copy(B[i]); _w0.y += y; _w0.applyQuaternion(bq).add(bp); _wq.copy(bq).multiply(_wr.setFromEuler(_eu.set(rx, 0, rz))); this.wq(i, _wq, _w0, sx, sy, sz); };
    put(bG, 0, 1.5 * a0, -.05 * a0, sc, sc, sc); put(bG + 1, 0, -1.5 * a0, -.05 * a0, sc, sc, sc); const n = sst(.26, .42, u), q = sst(.38, .54, u); put(45, -2.8 * a1, 0, -.1 * Math.max(0, a1), n, n, n); put(46, 2.8 * a2, 0, -.1 * Math.max(0, a2), q, q, q); const f = sst(.6, .7, u); put(47, 0, 0, 0, f, Math.max(.01, a3), f);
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
  dispose() { if (this.off) return; this.off = true; this.mat.dispose(); this.omat.dispose(); this.sk.dispose(); this.K.refs--; freeOld(); } // geometria e texture restano in cache: si riusano a ogni gara
}
RiderMesh.USE = USE; RiderMesh.LIQ = LIQ; RiderMesh.TRICKS = [['onefoot', 'One foot', 'aria', .95], ['nosemanual', 'Nose manual', 'aria rail', .9], ['darkslide', 'Darkslide', 'aria rail', 1], ['nocomply', 'No comply', 'aria', .8], ['impossible', 'Impossible', 'aria', .85], ['christair', 'Christ air', 'aria', 1.1], ['cutback', 'Cutback', 'acqua', .8], ['aerial', 'Aerial', 'acqua', .95], ['floater', 'Floater', 'acqua', .85]].map(([id, name, dove, d]) => ({ id, name, dove, d })); RiderMesh.EMOTES = [['wave', 'Saluta'], ['dance', 'Balla'], ['flex', 'Muscoli'], ['sit', 'Siediti'], ['point', 'Indica'], ['laugh', 'Ridi']].map(([id, name]) => ({ id, name }));
return RiderMesh;
})();
