/* Scia: piste. Una pista è una spline chiusa campionata ogni ~2 m con un sistema di
   riferimento (posizione, avanti, destra, su): così loop e avvitamenti funzionano da soli.
   Scorciatoie, strade alte e rail sono percorsi "figli" che partono e rientrano nella pista. */
const V3 = THREE.Vector3;
const HW = 10; // mezza larghezza della pista principale
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* I numeri "u" sono posizioni lungo i punti di controllo: u=2.5 è a metà fra il punto 2 e il 3. */
const TRACKS = [
  {
    id: 'nuvola', name: 'Porto Nuvola', sub: 'Città sospesa al tramonto', level: 'Facile',
    pal: { top: 0x1f7f95, mid: 0xffa873, hor: 0xffdcae, sun: 0xfff2c4, fog: 0xffcf9f, road: '#f6ead6', road2: '#e9d6ba', line: '#ff5436', alt: '#12a594', alt2: '#0d8779', trim: 0xff5436, trim2: 0xffffff, body: 0x31606a, sea1: 0xffe9cf, sea2: 0xf08f74, planet1: 0xe9795d, planet2: 0xffc795, ring: 0xffe7c2, light: 0xffe0b8, hemi: 0x9fd9e0, ground: 0xe08a6a },
    sunDir: [-.35, .2, .9], planetDir: [.75, .34, .75], sea: 0, scene: 'city', music: { bpm: 168, root: 45, prog: [0, 5, 3, 7], minor: false },
    pts: [[0, 0, 0], [0, 0, 160], [0, 4, 330], [60, 10, 470], [200, 20, 540], [330, 30, 480], [370, 26, 340], [300, 14, 230], [330, 6, 110], [460, 0, 60], [580, 8, -40], [560, 24, -190], [420, 30, -260], [300, 22, -200], [170, 10, -270], [50, 4, -300], [0, 0, -170]],
    loops: [[1.45, 21]], twists: [[13.7, 15.1, 1]],
    ramps: [{ u: 8.75, gap: 38 }, { u: 10.15 }, { u: 5.35, x: -5, hw: 4 }],
    kids: [
      { kind: 'rail', a: 2.55, b: 4.3, y: 1.5, lift: 9 },
      { kind: 'road', a: 4.55, b: 7.35, lift: -6, m: .8, glass: true },
      { kind: 'high', a: 10.42, b: 12.75, lift: 7, y: 6 },
      { kind: 'rail', a: 15.15, b: 16.35, y: 1.5, lift: 3 }],
    pads: [[.55, 0], [2.1, -5], [2.1, 5], [6.4, 4], [7.7, -4], [9.6, 0], [11.4, -5], [13.35, 4], [16.6, 0]],
    boxes: [.85, 3.3, 7.1, 9.85, 13.1, 15.4]
  },
  {
    id: 'vetro', name: 'Bosco di Vetro', sub: 'Cristalli, spirali e nebbia', level: 'Medio',
    pal: { top: 0x3a1c5c, mid: 0xc65f9b, hor: 0xffc7c2, sun: 0xffffff, fog: 0xf0a9b8, road: '#4a2a63', road2: '#3d2054', line: '#ffd84d', alt: '#ff6f91', alt2: '#e4527a', trim: 0xffd84d, trim2: 0xff8fb0, body: 0x2c1640, sea1: 0xffd9dc, sea2: 0xa4508f, planet1: 0x8fe3d2, planet2: 0xf4fff0, ring: 0xd9fff2, light: 0xffe9ee, hemi: 0xe6b5ff, ground: 0x7a3f7d },
    sunDir: [.6, .3, -.7], planetDir: [-.55, .4, .75], sea: 0, scene: 'crystal', music: { bpm: 174, root: 42, prog: [0, 3, 7, 5], minor: true },
    pts: [[0, 0, 0], [0, 0, 170], [-70, 12, 310], [-220, 30, 340], [-340, 44, 230], [-310, 52, 80], [-170, 50, 20], [0, 46, 70], [160, 40, 130], [310, 30, 90], [390, 18, -40], [320, 8, -180], [170, 0, -170], [110, -4, -300], [0, -4, -380], [-60, -2, -230]],
    loops: [[8.35, 19]], twists: [[5.9, 7.3, 1], [14.1, 15.2, -1]],
    ramps: [{ u: 4.55, gap: 40 }, { u: 9.5 }, { u: 12.4, gap: 34 }],
    kids: [
      { kind: 'road', a: 1.35, b: 3.55, lift: 5, m: .75, glass: true },
      { kind: 'rail', a: 5.15, b: 5.85, y: 1.5, lift: 2 },
      { kind: 'high', a: 9.75, b: 11.75, lift: 5, y: 6 },
      { kind: 'rail', a: 12.95, b: 14.05, y: 1.5, lift: 4 }],
    pads: [[.5, 0], [2.6, 5], [4.3, 0], [7.5, 0], [8.05, 0], [10.6, -4], [12.15, 0], [15.4, 0]],
    boxes: [.8, 3.8, 7.75, 9.2, 11.9, 15.6]
  },
  {
    id: 'anello', name: 'Anello Rosso', sub: 'Orbita bassa, due loop, zero pietà', level: 'Difficile',
    pal: { top: 0x090611, mid: 0x4b1030, hor: 0xd2422f, sun: 0xffe0a0, fog: 0x7a1f32, road: '#e8e3ea', road2: '#cfc7d4', line: '#d3123f', alt: '#ffb11f', alt2: '#e6950a', trim: 0xffb11f, trim2: 0xff3355, body: 0x3a2536, sea1: 0xff7a4d, sea2: 0x5a1230, planet1: 0xd8452e, planet2: 0xffb066, ring: 0xffc98f, light: 0xffc9a0, hemi: 0xa889c9, ground: 0x7a1f32 },
    sunDir: [.5, .22, .8], planetDir: [-.7, .28, .5], sea: 1, scene: 'space', music: { bpm: 180, root: 40, prog: [0, 1, 5, 3], minor: true },
    pts: [[0, 0, 0], [0, 0, 200], [0, 26, 400], [90, 62, 550], [270, 74, 570], [400, 58, 450], [390, 30, 290], [270, 8, 200], [240, -12, 60], [340, -30, -70], [330, -30, -240], [200, -10, -340], [50, 20, -310], [-70, 44, -410], [-230, 48, -380], [-270, 34, -230], [-140, 12, -160], [-20, 2, -120]],
    loops: [[1.2, 23], [9.55, 19]], twists: [[2.1, 3.1, -1], [11.3, 12.6, 1]],
    ramps: [{ u: 5.4, gap: 44 }, { u: 7.4 }, { u: 13.45, gap: 40 }],
    kids: [
      { kind: 'rail', a: 3.35, b: 5.15, y: 1.5, lift: 6 },
      { kind: 'high', a: 7.63, b: 8.95, lift: 4, y: 6 },
      { kind: 'road', a: 10.1, b: 11.25, lift: 4, m: .7 },
      { kind: 'road', a: 14.15, b: 16.35, lift: 4, m: .8, glass: true }],
    pads: [[.5, 0], [.95, 0], [3.2, 0], [5.15, 0], [6.6, 5], [9.2, 0], [12.8, -4], [13.2, 0], [16.6, 4], [17.4, 0]],
    boxes: [.7, 2, 6.3, 8.6, 10.8, 13, 16.8]
  }];

const newFrame = () => ({ p: new V3(), t: new V3(), r: new V3(), u: new V3(), k: 0 });

class Path {
  constructor(raw, closed) { // raw: [{p,u,w}] fitto; lo ricampiona a passo costante
    const cum = [0], m = raw.length;
    for (let i = 1; i < m; i++) cum.push(cum[i - 1] + raw[i].p.distanceTo(raw[i - 1].p));
    if (closed) cum.push(cum[m - 1] + raw[0].p.distanceTo(raw[m - 1].p));
    const L = cum[cum.length - 1], n = Math.max(4, Math.round(L / 2));
    this.len = L; this.n = n; this.ds = L / n; this.closed = closed;
    const N = closed ? n : n + 1; this.N = N;
    this.P = []; this.T = []; this.R = []; this.U = []; this.K = new Float32Array(N); this.W = new Float32Array(N);
    let j = 0;
    for (let i = 0; i < N; i++) {
      const s = Math.min(i * this.ds, L - 1e-4);
      while (j < cum.length - 2 && cum[j + 1] < s) j++;
      const a = raw[j], b = raw[(j + 1) % m], f = clamp((s - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]), 0, 1);
      this.P.push(a.p.clone().lerp(b.p, f)); this.U.push(a.u.clone().lerp(b.u, f));
      this.W[i] = a.w == null ? 0 : (b.w < a.w ? a.w : lerp(a.w, b.w, f));
    }
    const ix = i => closed ? (i + N) % N : clamp(i, 0, N - 1);
    for (let i = 0; i < N; i++) {
      const t = this.P[ix(i + 1)].clone().sub(this.P[ix(i - 1)]).normalize(), u = this.U[i];
      u.addScaledVector(t, -u.dot(t)).normalize();
      this.T.push(t); this.R.push(new V3().crossVectors(t, u).normalize());
    }
    const k = [];
    for (let i = 0; i < N; i++) { const a = ix(i - 1), b = ix(i + 1); k.push(new V3().subVectors(this.T[b], this.T[a]).dot(this.R[i]) / (Math.max(1, closed ? 2 : b - a) * this.ds)); }
    for (let i = 0; i < N; i++) { let q = 0; for (let d = -6; d <= 6; d++) q += k[ix(i + d)]; this.K[i] = q / 13; }
    this.ramps = []; this.gaps = []; this.pads = []; this.kids = [];
  }
  at(s, o) {
    if (this.closed) { s %= this.len; if (s < 0) s += this.len; }
    else if (s < 0) { this.parent.at(this.s0 + s, o); o.p.addScaledVector(o.r, this.x0).addScaledVector(o.u, this.y0); return o; }
    else if (s > this.len) { this.parent.at(this.s1 + s - this.len, o); o.p.addScaledVector(o.r, this.x1).addScaledVector(o.u, this.y1); return o; }
    const q = s / this.ds; let i = q | 0; if (i >= this.n) i = this.n - 1; const f = q - i, j = this.closed ? (i + 1) % this.N : i + 1;
    o.p.lerpVectors(this.P[i], this.P[j], f); o.t.lerpVectors(this.T[i], this.T[j], f).normalize();
    o.u.lerpVectors(this.U[i], this.U[j], f).normalize(); o.r.lerpVectors(this.R[i], this.R[j], f).normalize();
    o.k = lerp(this.K[i], this.K[j], f); return o;
  }
  sOf(u) { for (let i = 0; i < this.N - 1; i++) if (this.W[i] <= u && this.W[i + 1] > u) return (i + (u - this.W[i]) / (this.W[i + 1] - this.W[i])) * this.ds; return 0; }
  ground(s, x) { for (const r of this.ramps) if (s > r.s - 17 && s <= r.s && Math.abs(x - r.x) < r.hw + .6) { const q = (s - r.s + 17) / 17; return q * q * 2.4; } return 0; }
  hole(s) { for (const g of this.gaps) if (s > g.a && s < g.b) return g; return null; }
}

function buildMain(def) {
  const N = def.pts.length, Q = 60, Y = new V3(0, 1, 0);
  const c = new THREE.CatmullRomCurve3(def.pts.map(p => new V3(...p)), true, 'centripetal');
  let raw = []; for (let i = 0; i < N * Q; i++) raw.push({ p: c.getPoint(i / (N * Q)), w: i / Q });
  const M = raw.length, T = raw.map((_, i) => raw[(i + 1) % M].p.clone().sub(raw[(i + M - 1) % M].p).normalize());
  const R = T.map(t => new V3().crossVectors(t, Y).normalize());
  const k = T.map((_, i) => T[(i + 1) % M].clone().sub(T[(i + M - 1) % M]).dot(R[i]) / raw[(i + 1) % M].p.distanceTo(raw[(i + M - 1) % M].p));
  raw.forEach((q, i) => {
    let kk = 0; for (let d = -14; d <= 14; d++) kk += k[(i + d + M) % M]; kk /= 29;
    let a = clamp(kk * 30, -.62, .62);
    for (const [ua, ub, n] of def.twists || []) if (q.w > ua && q.w < ub) a += Math.PI * 2 * n * smooth((q.w - ua) / (ub - ua));
    const u = new V3().crossVectors(R[i], T[i]).normalize();
    q.u = u.multiplyScalar(Math.cos(a)).addScaledVector(R[i], Math.sin(a));
  });
  for (const [u, r] of [...def.loops || []].sort((a, b) => b[0] - a[0])) {
    const i0 = raw.findIndex(q => q.w >= u && !q.loop), b = raw[i0], sh = 24, D = 85;
    const t = raw[i0 + 1].p.clone().sub(raw[i0 - 1].p).normalize(), rr = new V3().crossVectors(t, Y).normalize(), uu = new V3().crossVectors(rr, t);
    const base = b.p.clone().addScaledVector(rr, -sh / 2);
    for (let dir of [-1, 1]) { let d = 0; for (let i = i0 + (dir > 0 ? 1 : 0); i >= 0 && i < raw.length && d < D; i += dir) { const nx = raw[i + dir]; const step = nx ? raw[i].p.distanceTo(nx.p) : 9; raw[i].off = dir * sh / 2 * smooth(1 - d / D); d += step; } }
    for (const q of raw) if (q.off) { q.p.addScaledVector(rr, q.off); q.off = 0; }
    const ins = []; for (let j = 1; j < 72; j++) {
      const a = j / 72 * Math.PI * 2;
      ins.push({ loop: 1, w: b.w + j * 1e-5, p: base.clone().addScaledVector(t, r * Math.sin(a)).addScaledVector(uu, r * (1 - Math.cos(a))).addScaledVector(rr, sh * smooth(j / 72)), u: t.clone().multiplyScalar(-Math.sin(a)).addScaledVector(uu, Math.cos(a)) });
    }
    b.p.copy(base); b.u.copy(uu); raw.splice(i0 + 1, 0, ...ins);
  }
  return new Path(raw, true);
}

function buildKid(main, d) {
  const s0 = main.sOf(d.a), s1 = main.sOf(d.b), A = main.at(s0, newFrame()), B = main.at(s1, newFrame());
  const hw = d.kind === 'rail' ? .4 : d.kind === 'high' ? 5 : 4.6, AB = B.p.clone().sub(A.p);
  const inset = d.kind === 'rail' ? HW - 2.5 : d.kind === 'high' ? 0 : HW - hw + .4;
  const sa = Math.sign(AB.dot(A.r)) || 1, sb = Math.sign(-AB.dot(B.r)) || 1;
  const x0 = sa * inset, x1 = sb * (d.kind === 'high' ? HW - hw : inset), y0 = d.y || .1, y1 = d.kind === 'rail' ? 1.5 : .1;
  const a = A.p.clone().addScaledVector(A.r, x0).addScaledVector(A.u, y0), b = B.p.clone().addScaledVector(B.r, x1).addScaledVector(B.u, y1);
  const mag = a.distanceTo(b) * (d.m || .9), raw = [], Y = new V3(0, 1, 0), n = 200;
  for (let i = 0; i <= n; i++) {
    const t = i / n, t2 = t * t, t3 = t2 * t;
    const p = a.clone().multiplyScalar(2 * t3 - 3 * t2 + 1).addScaledVector(A.t, (t3 - 2 * t2 + t) * mag).addScaledVector(b, -2 * t3 + 3 * t2).addScaledVector(B.t, (t3 - t2) * mag);
    p.y += (d.lift || 0) * Math.pow(Math.sin(Math.PI * t), 2); raw.push({ p, w: t });
  }
  for (let i = 0; i <= n; i++) {
    const p = raw[Math.max(0, i - 1)].p, q = raw[Math.min(n, i + 1)].p, t = q.clone().sub(p).normalize(), r = new V3().crossVectors(t, Y).normalize();
    const p2 = raw[Math.max(0, i - 8)].p, q2 = raw[Math.min(n, i + 8)].p, c = raw[i].p;
    const kk = q2.clone().sub(c).normalize().sub(c.clone().sub(p2).normalize()).dot(r) / Math.max(4, q2.distanceTo(p2) / 2);
    const bk = clamp((i < 8 || i > n - 8 ? 0 : kk) * 24, -.6, .6), u = new V3().crossVectors(r, t).multiplyScalar(Math.cos(bk)).addScaledVector(r, Math.sin(bk));
    const w = smooth(Math.min(i, n - i) / n / .16); raw[i].u = (i < n / 2 ? A.u : B.u).clone().lerp(u, w).normalize();
  }
  const P = new Path(raw, false);
  Object.assign(P, { parent: main, s0, s1, x0, x1, y0, y1, kind: d.kind, hw, glass: d.glass ? { broken: 0 } : null });
  return P;
}

function buildTrack(def) {
  const main = buildMain(def); main.hw = HW; main.kind = 'main';
  for (const r of def.ramps) {
    const s = main.sOf(r.u); main.ramps.push({ s, x: r.x || 0, hw: r.hw || HW - .7, full: !r.hw });
    if (r.gap) main.gaps.push({ a: s + 1, b: s + 1 + r.gap });
  }
  main.kids = def.kids.map(k => buildKid(main, k));
  for (const [u, x] of def.pads) main.pads.push({ s: main.sOf(u), x });
  for (const k of main.kids) if (k.kind !== 'rail') { k.pads.push({ s: k.len * .3, x: 0 }); if (k.len > 160) k.pads.push({ s: k.len * .62, x: 0 }); }
  // bordi aperti dove una scorciatoia si stacca o rientra
  main.open = [new Uint8Array(main.N), new Uint8Array(main.N)];
  const d = new V3();
  for (const k of main.kids) {
    k.open = [new Uint8Array(k.N), new Uint8Array(k.N)]; if (k.kind === 'rail') continue;
    for (let i = 0; i < k.N; i++) for (const [from, to] of [[k.s0 - 12, k.s0 + 150], [k.s1 - 150, k.s1 + 12]]) {
      let best = 1e9, bi = 0; for (let j = Math.floor(from / main.ds); j < to / main.ds; j++) { const q = (j + main.N) % main.N, e = main.P[q].distanceToSquared(k.P[i]); if (e < best) { best = e; bi = q; } }
      d.subVectors(k.P[i], main.P[bi]); const lx = d.dot(main.R[bi]), ly = d.dot(main.U[bi]); if (Math.abs(ly) > 1.6 || Math.abs(lx) > HW + k.hw + 1) continue;
      for (let e = 0; e < 2; e++) {
        const side = e ? 1 : -1;
        if (Math.abs(lx - side * HW) < k.hw + .5) for (let z = -1; z <= 1; z++) main.open[e][(bi + z + main.N) % main.N] = 1;
        if (Math.abs(lx + side * k.hw) < HW + .5) k.open[e][i] = 1;
      }
    }
  }
  return { def, main, paths: [main, ...main.kids], len: main.len };
}

/* ---------- geometria ---------- */
class Geo { // unisce primitive in una sola mesh con colore, bagliore e (per i rider) osso
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.b = []; this.i = []; }
  add(g, col, o = {}) {
    if (o.s) g.scale(...o.s); if (o.r) { g.rotateX(o.r[0]); g.rotateY(o.r[1]); g.rotateZ(o.r[2]); } if (o.t) g.translate(...o.t);
    const c = new THREE.Color(col), base = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(c.r, c.g, c.b); this.g.push(o.glow || 0); this.b.push(o.bone || 0, 0, 0, 0); }
    if (g.index) for (const q of g.index.array) this.i.push(q + base); else for (let i = 0; i < P.count; i++) this.i.push(i + base);
    g.dispose(); return this;
  }
  build(skin) {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('glow', f(this.g, 1));
    if (skin) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.b, 4)); const w = new Float32Array(this.b.length); for (let i = 0; i < w.length; i += 4) w[i] = 1; g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); }
    g.setIndex(this.i); return g;
  }
}
function glowPatch(m, rim) { // attributo "glow" = parte che brilla; rim = luce di contorno
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vGlow;' + (rim ? '\n{float rm=1.-saturate(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=vec3(1.,.93,.82)*smoothstep(.62,.78,rm)*.4;}' : ''));
  };
  m.customProgramCacheKey = () => 'glow' + !!rim; return m;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const chevron = (g, x, y, w, h, t) => { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x + w, y + t); g.lineTo(x, y - h + t); g.lineTo(x - w, y + t); g.closePath(); g.fill(); };

function roadTex(p) {
  return canvasTex(512, 1024, (g, w, h) => {
    g.fillStyle = p.road; g.fillRect(0, 0, w, h); g.fillStyle = p.road2;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * w / 4, j * h / 4, w / 4, h / 4);
    g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 3; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(0, j * h / 4); g.lineTo(w, j * h / 4); g.stroke(); }
    for (const x of [w / 4, w / 2, w * 3 / 4]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (const [a, b] of [[10, 10], [w / 4 - 14, 10], [10, h / 4 - 14], [w / 4 - 14, h / 4 - 14]]) g.fillRect(i * w / 4 + a, j * h / 4 + b, 5, 5);
    g.fillStyle = p.line; g.fillRect(26, 0, 16, h); g.fillRect(w - 42, 0, 16, h); g.fillRect(w / 2 - 5, h * .06, 10, h * .3); g.fillRect(w / 2 - 5, h * .56, 10, h * .3);
    g.globalAlpha = .9; g.fillStyle = p.alt; g.fillRect(50, 0, 6, h); g.fillRect(w - 56, 0, 6, h);
  });
}
function altTex(p) {
  return canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = p.alt; g.fillRect(0, 0, w, h); g.fillStyle = p.alt2; g.fillRect(0, 0, w, h / 2);
    g.fillStyle = 'rgba(255,255,255,.85)'; for (const y of [h * .3, h * .8]) chevron(g, w / 2, y, 60, 50, 26);
    g.fillRect(12, 0, 8, h); g.fillRect(w - 20, 0, 8, h);
  });
}

function ribbon(path, group, matTop, matBody, pal) {
  const hw = path.hw, trim = new THREE.Color(pal.trim), trim2 = new THREE.Color(pal.trim2), body = new THREE.Color(pal.body), alt = new THREE.Color(pal.alt), isMain = path.kind === 'main';
  const total = path.closed ? path.N : path.N - 1, CH = 56, th = isMain ? 1.5 : .8;
  for (let st = 0; st < total; st += CH) {
    const end = Math.min(total, st + CH), top = { p: [], n: [], uv: [], i: [] }, bd = new Geo();
    let prev = false;
    for (let q = st; q <= end; q++) {
      const i = path.closed ? q % path.N : q, s = q * path.ds, hole = path.hole(i * path.ds + .01) && path.hole(i * path.ds - 2.1);
      if (hole) { prev = false; continue; }
      const P = path.P[i], R = path.R[i], U = path.U[i], v = s / (isMain ? 24 : 14);
      const pt = (x, y) => [P.x + R.x * x + U.x * y, P.y + R.y * x + U.y * y, P.z + R.z * x + U.z * y];
      const b0 = top.p.length / 3;
      for (const x of [-hw, 0, hw]) { top.p.push(...pt(x, 0)); top.n.push(U.x, U.y, U.z); top.uv.push((x + hw) / (2 * hw), v); }
      if (prev) for (const o of [0, 1]) { const a = b0 - 3 + o, c = b0 + o; top.i.push(a, a + 1, c, a + 1, c + 1, c); }
      // cordoli luminosi, fianchi e pancia
      const hl = path.open[0][i] ? .03 : .7, hr = path.open[1][i] ? .03 : .7, stripe = (Math.floor(q / 5) % 2) ? trim : trim2, ec = isMain ? stripe : (Math.floor(q / 3) % 2 ? alt : trim2);
      const seg = [
        [-hw, 0, -hw - .25, hl, 1, .3, ec, .55], [-hw - .25, hl, -hw - .9, hl, 0, 1, ec, .75], [-hw - .9, hl, -hw - .9, -.5, -1, 0, body, 0], [-hw - .9, -.5, -hw * .45, -th, -.4, -1, body, .12],
        [-hw * .45, -th, hw * .45, -th, 0, -1, trim, .35],
        [hw * .45, -th, hw + .9, -.5, .4, -1, body, .12], [hw + .9, -.5, hw + .9, hr, 1, 0, body, 0], [hw + .9, hr, hw + .25, hr, 0, 1, ec, .75], [hw + .25, hr, hw, 0, -1, .3, ec, .55]];
      const g0 = bd.p.length / 3;
      for (const [x1, y1, x2, y2, nx, ny, c, gl] of seg) for (const [x, y] of [[x1, y1], [x2, y2]]) { bd.p.push(...pt(x, y)); bd.n.push(R.x * nx + U.x * ny, R.y * nx + U.y * ny, R.z * nx + U.z * ny); bd.c.push(c.r, c.g, c.b); bd.g.push(gl); bd.b.push(0, 0, 0, 0); }
      if (prev) for (let e = 0; e < 9; e++) { const a = g0 - 18 + e * 2, c = g0 + e * 2; bd.i.push(a, c, a + 1, a + 1, c, c + 1); }
      prev = true;
    }
    if (!top.i.length) continue;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(top.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(top.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(top.uv, 2)); g.setIndex(top.i);
    for (const m of [new THREE.Mesh(g, matTop), new THREE.Mesh(bd.build(), matBody)]) { m.matrixAutoUpdate = false; group.add(m); }
  }
}
function railMesh(path, group, mat, pal) {
  const g = new Geo(), c1 = new THREE.Color(pal.trim2), c2 = new THREE.Color(pal.trim), S = 6;
  for (let i = 0; i < path.N; i++) {
    const P = path.P[i], R = path.R[i], U = path.U[i], c = i % 6 < 3 ? c1 : c2, b = g.p.length / 3;
    for (let j = 0; j < S; j++) { const a = j / S * 6.283, x = Math.cos(a), y = Math.sin(a), n = new V3().addScaledVector(R, x).addScaledVector(U, y); g.p.push(P.x + n.x * .2, P.y + n.y * .2, P.z + n.z * .2); g.n.push(n.x, n.y, n.z); g.c.push(c.r, c.g, c.b); g.g.push(.7); g.b.push(0, 0, 0, 0); if (i) { const a0 = b - S + j, a1 = b - S + (j + 1) % S; g.i.push(a0, a1, b + j, a1, b + (j + 1) % S, b + j); } }
  }
  const o = new THREE.Mesh(g.build(), mat); group.add(o);
}
/* foglio appoggiato sulla pista: pad, traguardo, rampe */
function decal(path, s, x, w, l, hf, out, steps = 6) {
  const F = newFrame(), b = out.p.length / 3;
  for (let i = 0; i <= steps; i++) for (let j = 0; j <= 2; j++) { path.at(s - l + l * i / steps, F); const y = hf(i / steps), px = x + (j / 2 - .5) * w; out.p.push(F.p.x + F.r.x * px + F.u.x * y, F.p.y + F.r.y * px + F.u.y * y, F.p.z + F.r.z * px + F.u.z * y); out.n.push(F.u.x, F.u.y, F.u.z); out.uv.push(j / 2, i / steps * (l / w) * (out.rep || 1)); }
  for (let i = 0; i < steps; i++) for (let j = 0; j < 2; j++) { const a = b + i * 3 + j; out.i.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
}
const decalGeo = d => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2)); g.setIndex(d.i); return g; };
const newDecal = () => ({ p: [], n: [], uv: [], i: [] });
const _z = new V3();
function basis(m, F, x, h, sc = 1) { // matrice di un oggetto in coordinate pista (davanti = -Z)
  _z.copy(F.t).negate(); m.makeBasis(F.r, F.u, _z); if (sc !== 1) m.scale(new V3(sc, sc, sc));
  m.setPosition(F.p.x + F.r.x * x + F.u.x * h, F.p.y + F.r.y * x + F.u.y * h, F.p.z + F.r.z * x + F.u.z * h); return m;
}

/* ---------- mondo ---------- */
const NOISE = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
function buildWorld(track) {
  const { def, main } = track, p = def.pal, G = new THREE.Group(), rnd = rng(def.pts.length * 977 + 5), C = h => new THREE.Color(h);
  const W = { group: G, spin: [], uni: { t: { value: 0 } } };
  const sun = new V3(...def.sunDir).normalize();
  const dl = new THREE.DirectionalLight(p.light, 2.3); dl.position.set(sun.x * .7, .85, sun.z * .7); G.add(dl);
  G.add(new THREE.HemisphereLight(p.hemi, p.ground, 1.9));
  /* cielo */
  const sky = new THREE.Group(); G.add(sky); W.sky = sky;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1900, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { a: { value: C(p.top) }, b: { value: C(p.mid) }, c: { value: C(p.hor) }, s: { value: C(p.sun) }, d: { value: sun }, st: { value: def.scene === 'space' ? 1 : def.scene === 'crystal' ? .5 : 0 } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NOISE + 'uniform vec3 a,b,c,s,d;uniform float st;varying vec3 v;void main(){vec3 n=normalize(v);float y=n.y;vec3 q=mix(c,b,smoothstep(-.02,.24,y));q=mix(q,a,smoothstep(.16,.72,y));float m=max(dot(n,d),0.);q+=s*(pow(m,900.)*1.6+pow(m,40.)*.28+pow(m,6.)*.16);vec2 g=vec2(atan(n.x,n.z)*60.,n.y*80.);float r=h2(floor(g));q+=st*step(.985,r)*smoothstep(.45,.1,length(fract(g)-.5))*smoothstep(.12,.4,y);float cl=ns(vec2(atan(n.x,n.z)*4.,y*26.))*ns(vec2(atan(n.x,n.z)*9.+3.,y*60.));q=mix(q,mix(c,vec3(1.),.35),smoothstep(.34,.62,cl)*smoothstep(.02,.1,y)*smoothstep(.5,.15,y)*.6*(1.-st));gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}'
  })); dome.renderOrder = -10; dome.frustumCulled = false; sky.add(dome);
  const pd = new V3(...def.planetDir).normalize().multiplyScalar(1500);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(def.scene === 'space' ? 520 : 330, 40, 28), new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false, uniforms: { a: { value: C(p.planet1) }, b: { value: C(p.planet2) }, c: { value: C(p.mid) }, d: { value: sun } },
    vertexShader: 'varying vec3 n,o;void main(){n=normal;o=position/300.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NOISE + 'uniform vec3 a,b,c,d;varying vec3 n,o;void main(){float w=ns(vec2(o.y*9.+ns(o.xz*3.+o.y)*1.3,1.));vec3 q=mix(a,b,smoothstep(.25,.75,w));float l=dot(normalize(n),normalize(d+vec3(0,.7,0)));q=mix(c,q,smoothstep(-.35,.55,l)*.85);gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}'
  })); planet.position.copy(pd); planet.renderOrder = -9; sky.add(planet);
  const rr = def.scene === 'space' ? 520 : 330, ring = new THREE.Mesh(new THREE.RingGeometry(rr * 1.25, rr * 2, 90, 1), new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false, depthTest: false, uniforms: { a: { value: C(p.ring) }, r: { value: rr }, pc: { value: pd } },
    vertexShader: 'varying float d;varying vec3 w;void main(){d=length(position.xy);w=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NOISE + 'uniform vec3 a,pc;uniform float r;varying float d;varying vec3 w;void main(){float k=d/r;float b=.35+.65*ns(vec2(k*26.,0.));vec3 q=normalize(pc);float along=dot(w,q);float lat=length(w-q*along);float hid=(along>0.&&lat<r*.985)?0.:1.;gl_FragColor=vec4(a,b*.85*hid*smoothstep(1.25,1.3,k)*smoothstep(2.,1.9,k));\n#include <colorspace_fragment>\n}'
  })); ring.position.copy(pd); ring.rotation.set(1.25, .35, 0); ring.renderOrder = -8; sky.add(ring);
  /* mare di nuvole, o l'anello visto da vicino */
  const seaY = def.sea ? -95 : -48;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { a: { value: C(p.sea1) }, b: { value: C(p.sea2) }, f: { value: C(p.fog) }, t: W.uni.t, m: { value: def.sea } },
    vertexShader: 'varying vec3 w;varying float z;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 v=viewMatrix*q;z=length(v.xyz);gl_Position=projectionMatrix*v;}',
    fragmentShader: NOISE + 'uniform vec3 a,b,f;uniform float t,m;varying vec3 w;varying float z;void main(){vec2 q=w.xz;float n;if(m<.5){q=q*.011+vec2(t*.05,t*.02);n=ns(q)*.6+ns(q*2.3+t*.04)*.28+ns(q*5.1)*.12;n=smoothstep(.25,.72,n);n=floor(n*5.+.5)/5.*.65+n*.35;}else{float d=length(q-vec2(-900.,500.));n=ns(vec2(d*.05,0.))*.6+ns(vec2(d*.19,3.))*.4;n*=.8+.35*ns(q*.09+vec2(t*.7,0.));}vec3 c=mix(b,a,n);gl_FragColor=vec4(mix(c,f,smoothstep(150.,1250.,z)),1.);\n#include <colorspace_fragment>\n}'
  })); sea.position.y = seaY; W.sea = sea; G.add(sea);

  /* pista */
  const matTop = new THREE.MeshLambertMaterial({ map: roadTex(p) }), matAlt = new THREE.MeshLambertMaterial({ map: altTex(p), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: .05 }), matBody = glowPatch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  W.matBody = matBody;
  for (const q of track.paths) q.kind === 'rail' ? railMesh(q, G, matBody, p) : ribbon(q, G, q.kind === 'main' ? matTop : matAlt, matBody, p);

  /* pad turbo, rampe, traguardo */
  const pads = newDecal(); for (const q of track.paths) for (const d of q.pads) decal(q, d.s + 5, d.x, 5, 10, () => .07, pads, 4);
  const padTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#16323a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd21f'; chevron(g, 64, 58, 50, 38, 30); g.fillStyle = '#ff6a1f'; chevron(g, 64, 122, 50, 38, 30); });
  const padMat = new THREE.MeshBasicMaterial({ map: padTex, polygonOffset: true, polygonOffsetFactor: -2 }); W.padTex = padTex; G.add(new THREE.Mesh(decalGeo(pads), padMat));
  const rd = newDecal(); for (const r of main.ramps) decal(main, r.s, r.x, r.hw * 2, 17, t => t * t * 2.4 + .05, rd, 8);
  const rampTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffcf2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2b33'; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 64, h); g.lineTo(i * 64 + 32, h); g.lineTo(i * 64 + 96, h - 64); g.lineTo(i * 64 + 64, h - 64); g.fill(); } g.fillStyle = '#ff5436'; chevron(g, 128, 110, 70, 56, 34); });
  G.add(new THREE.Mesh(decalGeo(rd), new THREE.MeshLambertMaterial({ map: rampTex, side: THREE.DoubleSide, emissive: 0x443300 })));
  const fd = newDecal(); decal(main, 4, 0, HW * 2, 5, () => .06, fd, 2);
  G.add(new THREE.Mesh(decalGeo(fd), new THREE.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: -2, map: canvasTex(512, 128, (g, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#14181d'; g.fillRect(i * 32, j * 32, 32, 32); } }) })));

  const F = newFrame(), M = new THREE.Matrix4();
  const inst = (geo, mat, list) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); m.count = list.length; list.forEach((q, i) => { m.setMatrixAt(i, q.m); if (q.c) m.setColorAt(i, q.c); }); m.frustumCulled = false; G.add(m); return m; };
  /* portali sopra la pista */
  const gate = new Geo(); gate.add(new THREE.TorusGeometry(HW + 5, .75, 6, 28, Math.PI), p.body, { t: [0, -.5, 0] }).add(new THREE.TorusGeometry(HW + 3.9, .22, 5, 28, Math.PI), p.trim, { glow: 1, t: [0, -.5, 0] });
  for (const s of [-1, 1]) gate.add(new THREE.BoxGeometry(2.2, 6, 3), p.body, { t: [s * (HW + 5), -1.5, 0] }).add(new THREE.BoxGeometry(2.4, .4, 3.2), p.trim2, { glow: .8, t: [s * (HW + 5), .4, 0] });
  const gates = []; for (let i = 0; i < 13; i++) { const s = main.len * (i + .55) / 13; if (main.hole(s) || main.kids.some(k => k.kind !== 'rail' && ((s > k.s0 - 30 && s < k.s0 + 90) || (s > k.s1 - 90 && s < k.s1 + 20)))) continue; main.at(s, F); if (F.u.y < .75) continue; gates.push({ m: basis(new THREE.Matrix4(), F, 0, 0) }); }
  inst(gate.build(), matBody, gates);
  /* arco di partenza con striscione */
  main.at(6, F); const sg = new Geo(); for (const s of [-1, 1]) sg.add(new THREE.CylinderGeometry(1.1, 1.6, 17, 8), p.body, { t: [s * 13, 6, 0] }).add(new THREE.CylinderGeometry(1.25, 1.25, .5, 8), p.trim, { glow: 1, t: [s * 13, 11, 0] }).add(new THREE.SphereGeometry(1.4, 10, 8), p.trim2, { glow: .8, t: [s * 13, 15.4, 0] });
  const start = new THREE.Mesh(sg.build(), matBody); basis(start.matrix, F, 0, 0); start.matrixAutoUpdate = false; G.add(start);
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(26, 4.4), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: canvasTex(1024, 172, (g, w, h) => { g.fillStyle = '#' + C(p.trim).getHexString(); g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { g.fillRect(i * 26, j * 13, 26, 13); g.fillRect(i * 26, h - 26 + j * 13, 26, 13); } g.font = 'italic 800 104px Kanit,Arial,sans-serif'; g.textAlign = 'center'; g.fillText('SCIA', w / 2, 122); g.font = 'italic 700 40px Kanit,Arial,sans-serif'; g.fillText('PARTENZA', 170, 100); g.fillText('ARRIVO', w - 170, 100); }) }));
  basis(ban.matrix, F, 0, 11.5); ban.matrixAutoUpdate = false; G.add(ban);

  /* cartelli delle scorciatoie */
  const label = { rail: 'RAIL: SALTA', road: 'TAGLIA', high: 'IN ALTO' };
  for (const k of main.kids) {
    const flip = k.x0 < 0, tx = canvasTex(256, 160, (g, w, h) => { g.fillStyle = k.kind === 'rail' ? '#ffcf2e' : p.alt; g.beginPath(); g.moveTo(24, 0); g.lineTo(w, 0); g.lineTo(w - 24, h); g.lineTo(0, h); g.fill(); g.fillStyle = '#12222a'; g.font = 'italic 800 38px Kanit,Arial,sans-serif'; g.textAlign = 'center'; g.fillText(label[k.kind], w / 2, 48, w - 40); g.save(); g.translate(w / 2, 104); g.rotate(k.kind === 'high' ? 0 : flip ? -1.57 : 1.57); for (const y of [-34, 2, 38]) chevron(g, 0, y - 6, 34, 26, 20); g.restore(); });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide, fog: false }));
    main.at(k.s0 - (k.kind === 'high' ? 75 : 42), F); basis(sg.matrix, F, k.kind === 'high' ? 0 : Math.sign(k.x0) * (HW + 3.6), k.kind === 'high' ? 9 : 5); sg.matrixAutoUpdate = false; G.add(sg);
    if (k.glass) {
      const gm = new THREE.Mesh(new THREE.PlaneGeometry(k.hw * 2 + 1.4, 5, 4, 3), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, side: THREE.DoubleSide, map: canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#d9fff6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5436'; for (let i = -1; i < 9; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 16, 0); g.lineTo(i * 32 + 36, 20); g.lineTo(i * 32 + 20, 20); g.fill(); g.beginPath(); g.moveTo(i * 32, h - 20); g.lineTo(i * 32 + 16, h - 20); g.lineTo(i * 32 + 36, h); g.lineTo(i * 32 + 20, h); g.fill(); } g.fillStyle = '#12222a'; g.font = 'italic 800 34px Kanit,Arial,sans-serif'; g.textAlign = 'center'; g.fillText('SFONDA', w / 2, 62); g.fillText('COL TURBO', w / 2, 96); }) }));
      k.glass.s = 34; k.at(34, F); basis(gm.matrix, F, 0, 2.5); gm.matrixAutoUpdate = false; G.add(gm); k.glass.mesh = gm;
    }
  }

  /* scenografia */
  const near = []; for (const q of track.paths) for (let i = 0; i < q.N; i += 5) near.push(q.P[i]);
  const free = (x, z, r, top) => { for (const q of near) { const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < r * r && q.y < top + 12) return false; } return true; };
  const scatter = (n, r0, r1, rad, f) => { const out = []; let tries = 0; while (out.length < n && tries++ < n * 14) { const b = near[rnd() * near.length | 0], a = rnd() * 6.283, d = r0 + rnd() * rnd() * r1, x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d, q = f(x, z, b); if (free(x, z, q.rad || rad, q.top)) out.push(q); } return out; };
  const mk = (x, y, z, sx, sy, sz, ry, c) => ({ m: new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V3(sx, sy, sz)), c });
  const tint = arr => C(arr[rnd() * arr.length | 0]);
  if (def.scene === 'city') {
    const t1 = new Geo(); t1.add(new THREE.CylinderGeometry(.72, 1, 1, 12), 0xfff1dd, { t: [0, .5, 0] }).add(new THREE.CylinderGeometry(1.35, .75, .06, 16), 0xffffff, { t: [0, 1.0, 0] }).add(new THREE.CylinderGeometry(1.35, 1.35, .012, 16), 0xff5436, { t: [0, 1.035, 0], glow: .5 }).add(new THREE.SphereGeometry(.8, 14, 7, 0, 6.3, 0, 1.57), 0x7fd6cf, { s: [1, .13, 1], t: [0, 1.04, 0], glow: .25 }).add(new THREE.CylinderGeometry(.03, .06, .28, 5), 0xffffff, { t: [0, 1.25, 0] });
    for (let i = 0; i < 9; i++) t1.add(new THREE.CylinderGeometry(1.012 - i * .03, 1.02 - i * .03, .022, 12, 1, true), i % 3 ? 0x2f7c88 : 0xffb347, { t: [0, .1 + i * .098, 0], glow: i % 3 ? .1 : .7 });
    inst(t1.build(), matBody, scatter(64, 40, 330, 34, (x, z, b) => { const h = 70 + rnd() * 120, r = 9 + rnd() * 13; return Object.assign(mk(x, seaY - 6, z, r, h, r, rnd() * 6, tint([0xffffff, 0xffd9b8, 0xbfe8e4, 0xffc3a6])), { rad: r * 1.4 + 18, top: seaY + h * 1.3 }); }));
    const isl = new Geo(); isl.add(new THREE.ConeGeometry(1, 1.5, 9, 3), 0xb8644f, { r: [Math.PI, 0, 0], t: [0, -.75, 0] }).add(new THREE.CylinderGeometry(1.02, 1, .16, 9), 0x3c9c6c, { t: [0, .06, 0] });
    for (let i = 0; i < 6; i++) { const a = i * 1.1, d = .25 + i % 3 * .22, q = .16 + i % 2 * .07; isl.add(new THREE.CylinderGeometry(.02, .03, .25, 5), 0x7a4a3a, { t: [Math.cos(a) * d, .25, Math.sin(a) * d] }).add(new THREE.IcosahedronGeometry(q, 1), i % 2 ? 0xff7f6b : 0x57b98a, { t: [Math.cos(a) * d, .42, Math.sin(a) * d] }); }
    inst(isl.build(), matBody, scatter(40, 24, 160, 24, (x, z, b) => { const r = 6 + rnd() * 14; const y = b.y - 8 + rnd() * 34; return Object.assign(mk(x, y, z, r, r, r, rnd() * 6), { rad: r + 16, top: 400 }); }));
  } else if (def.scene === 'crystal') {
    const cr = new Geo(); let from = 0; const cols = [0xff9ec4, 0xffd0e4, 0x9ff0dc]; for (let i = 0; i < 7; i++) { const a = i * .9, d = i ? .5 : 0, h = i ? .35 + (i % 3) * .16 : 1, w = i ? .16 : .3; cr.add(new THREE.CylinderGeometry(w * .75, w, h, 6).toNonIndexed(), cols[i % 3], { t: [0, h / 2, 0], glow: .25 }); const tip = new THREE.ConeGeometry(w * .75, w * 1.4, 6).toNonIndexed(); tip.computeVertexNormals(); cr.add(tip, cols[(i + 1) % 3], { t: [0, h + w * .7, 0], glow: .5 }); const cnt = cr.p.length / 3; const e = new THREE.Euler(Math.sin(a) * (i ? .45 : 0), 0, -Math.cos(a) * (i ? .45 : 0)), v = new V3(); for (let q = from; q < cnt; q++) { v.set(cr.p[q * 3], cr.p[q * 3 + 1], cr.p[q * 3 + 2]).applyEuler(e); cr.p[q * 3] = v.x + Math.cos(a) * d * .5; cr.p[q * 3 + 1] = v.y; cr.p[q * 3 + 2] = v.z + Math.sin(a) * d * .5; v.set(cr.n[q * 3], cr.n[q * 3 + 1], cr.n[q * 3 + 2]).applyEuler(e); cr.n[q * 3] = v.x; cr.n[q * 3 + 1] = v.y; cr.n[q * 3 + 2] = v.z; } from = cnt; }
    const g = cr.build();
    inst(g, matBody, scatter(80, 34, 260, 28, (x, z, b) => { const h = 50 + rnd() * 110, r = 18 + rnd() * 26; return Object.assign(mk(x, seaY - 8, z, r, h, r, rnd() * 6, tint([0xffffff, 0xffb8d8, 0xb9a4ff, 0xa9f5e4])), { rad: r * .8 + 15, top: seaY + h * 1.3 }); }));
    const tr = new Geo(); tr.add(new THREE.CylinderGeometry(.04, .1, 1, 6), 0x5a2f78, { t: [0, .5, 0] }); for (const [y, r, c] of [[.98, .62, 0x9ff0dc], [1.14, .46, 0xd6fff4], [1.27, .28, 0xffffff]]) tr.add(new THREE.SphereGeometry(r, 14, 6, 0, 6.3, 0, 1.5), c, { s: [1, .42, 1], t: [0, y, 0], glow: .35 }).add(new THREE.CylinderGeometry(r, r * .7, .02, 14), 0xff7fae, { t: [0, y, 0], glow: .8 });
    inst(tr.build(), matBody, scatter(60, 24, 130, 22, (x, z, b) => { const h = Math.max(20, b.y - seaY + 4 + rnd() * 26); return Object.assign(mk(x, seaY - 2, z, h * .5, h * .78, h * .5, rnd() * 6, tint([0xffffff, 0xffe0ef, 0xcdf7ff])), { rad: h * .33 + 14, top: seaY + h * 1.2 }); }));
  } else {
    const a = new THREE.IcosahedronGeometry(1, 2), P = a.attributes.position, v = new V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = 1 + .28 * Math.sin(v.x * 4 + 1) * Math.cos(v.y * 3) + .16 * Math.sin(v.z * 7); P.setXYZ(i, v.x * n, v.y * n * .8, v.z * n); } a.computeVertexNormals();
    const ast = new Geo().add(a, 0x9a5a5f); const L = scatter(130, 26, 300, 24, (x, z, b) => { const r = 3 + rnd() * rnd() * 26; return Object.assign(mk(x, b.y - 60 + rnd() * 130, z, r, r * .8, r, rnd() * 6, tint([0xffffff, 0xd9a0a0, 0xffb58a, 0xa78ab0])), { rad: r * 1.3 + 16, top: 900 }); }); inst(ast.build(), matBody, L);
    const st = new Geo(); st.add(new THREE.TorusGeometry(1, .09, 8, 40), 0xe8e3ea).add(new THREE.TorusGeometry(1, .03, 6, 40), 0xffb11f, { s: [1.1, 1.1, 1.1], glow: 1 }).add(new THREE.CylinderGeometry(.16, .16, .6, 10), 0xcfc7d4, { r: [1.57, 0, 0] }).add(new THREE.SphereGeometry(.2, 12, 8), 0xff3355, { glow: .6 }); for (let i = 0; i < 4; i++) st.add(new THREE.BoxGeometry(2, .05, .05), 0xb7adbe, { r: [0, 0, i * .785] });
    const S = inst(st.build(), matBody, scatter(9, 120, 260, 90, (x, z, b) => { const r = 40 + rnd() * 45; return Object.assign(mk(x, b.y + 10 + rnd() * 60, z, r, r, r, rnd() * 6), { rad: r + 30, top: 900 }); }));
  }
  /* traffico volante */
  const car = new Geo(); car.add(new THREE.SphereGeometry(1, 8, 6), 0xffffff, { s: [1.1, .6, 2.4] }).add(new THREE.SphereGeometry(.7, 8, 6), 0x1c3b45, { s: [1, .7, 1.3], t: [0, .4, -.5] }).add(new THREE.SphereGeometry(.45, 6, 5), p.trim, { glow: 1, t: [0, 0, 2.2] });
  W.cars = []; for (let i = 0; i < 26; i++) W.cars.push({ cx: rnd() * 300, cz: rnd() * 260 - 20, r: 330 + (i % 3) * 60 + rnd() * 8, y: 60 + (i % 3) * 22 + rnd() * 4, a: rnd() * 6.28, v: (i % 2 ? 1 : -1) * (.05 + rnd() * .02), c: tint([0xffffff, p.trim, 0xffd84d, 0x9ff0dc]) });
  W.cars.forEach(c => { c.cx = 130; c.cz = 100; }); W.carMesh = inst(car.build(), matBody, W.cars.map(c => ({ m: new THREE.Matrix4(), c: c.c })));
  W.update = (t, dt, cam) => {
    W.uni.t.value = t; sky.position.copy(cam.position); sea.position.x = cam.position.x; sea.position.z = cam.position.z; padTex.offset.y = -(t * 2.2 % 1);
    W.cars.forEach((c, i) => { c.a += c.v * dt; const x = c.cx + Math.cos(c.a) * c.r, z = c.cz + Math.sin(c.a) * c.r; M.makeRotationY(-c.a + (c.v > 0 ? Math.PI : 0)).scale(_z.set(2.2, 2.2, 2.2)).setPosition(x, c.y, z); W.carMesh.setMatrixAt(i, M); }); W.carMesh.instanceMatrix.needsUpdate = true;
  };
  W.dispose = () => G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { for (const k in o.material) if (o.material[k] && o.material[k].isTexture) o.material[k].dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); });
  return W;
}
