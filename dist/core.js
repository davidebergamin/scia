/* Scia: piste. Una pista è una spline chiusa campionata ogni ~2 m con un sistema di
   riferimento (posizione, avanti, destra, su): così loop e avvitamenti funzionano da soli.
   Scorciatoie, strade alte e rail sono percorsi "figli" costruiti DENTRO il riferimento della
   pista finché non l'hanno lasciata di lato: per questo entrate e uscite sono a filo. */
const V3 = THREE.Vector3;
const HW = 10; // mezza larghezza della pista principale
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* elica di punti di controllo: centro, raggio, angoli in giri, quote */
const helix = (cx, cz, r, a0, a1, y0, y1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n) * Math.PI * 2; return [cx + r * Math.cos(a), lerp(y0, y1, i / n), cz + r * Math.sin(a)]; });

/* I numeri "u" sono posizioni lungo i punti di controllo: u=2.5 è a metà fra il punto 2 e il 3.
   haz e props vengono spostati in avanti da soli se cadono in una zona proibita (vedi sistema). */
const TRACKS = [];
const MAPS = {}; // tutte le mappe per id, anche quelle nascoste (hidden)
function MAP(def) {
  const p = def.pal = def.pal || {}, d = (k, v) => { if (p[k] == null) p[k] = v; };
  d('top', 0x2a7fd0); d('mid', 0x8fd0f0); d('hor', 0xffe8c8); d('sun', 0xfff4d0); d('fog', p.hor); d('road', '#d8c8a8'); d('road2', '#c4b28e'); d('line', '#ffffff'); d('trim', 0xff5436); d('trim2', 0xffffff); d('alt', '#12a594'); d('alt2', '#0d8779'); d('body', 0x5a5566); d('sea1', 0x6ff0e0); d('sea2', 0x0f8fb0); d('planet1', 0xffffff); d('planet2', 0xd0e0ff); d('ring', 0xffffff); d('light', 0xfff0d0); d('hemi', 0xbfe0ff); d('ground', 0x8a7a60); d('rim', 0xfff0c0);
  const D = { sub: '', blurb: '', level: 3, laps: 3, music: { bpm: 150, root: 43, prog: [0, 5, 3, 7], minor: false }, sunDir: [.4, .5, .7], sea: null, seaY: -40, road: 'slab', scene: 'custom', sky: {}, air: {}, zones: [], bank: [], flow: [], surf: [] };
  for (const k in D) if (def[k] == null) def[k] = D[k];
  for (const k of ['loops', 'twists', 'ramps', 'kids', 'halls', 'pipe', 'pads', 'boxes', 'haz', 'props', 'planets', 'gaps']) def[k] = def[k] || [];
  def.sky = Object.assign({ cloud: .8, stars: 0, ridge: 0 }, def.sky); def.air = Object.assign({ n: 110, col: 0xffffff, size: .14, v: [1, .4, .6] }, def.air);
  MAPS[def.id] = def; if (def.hidden) return def;
  const i = TRACKS.findIndex(t => t.id === def.id); if (i >= 0) TRACKS[i] = def; else TRACKS.push(def); return def;
}
/* onde: una sola funzione in coordinate mondo, identica nello shader (WAVE) */
const wave = (x, z, t) => .5 * Math.sin(x * .105 + z * .06 - t * 1.25) + .32 * Math.sin(-x * .07 + z * .16 + t * 1.05 + 1.3) + .18 * Math.sin(x * .31 - z * .22 + t * 2.1 + .7);
const WAVE = 'float wv(vec2 p,float t){return .5*sin(p.x*.105+p.y*.06-t*1.25)+.32*sin(-p.x*.07+p.y*.16+t*1.05+1.3)+.18*sin(p.x*.31-p.y*.22+t*2.1+.7);}';

const newFrame = () => ({ p: new V3(), t: new V3(), r: new V3(), u: new V3(), k: 0 });
const RAMP = 17, PIPE_H = 4;

class Path {
  constructor(raw, closed) { // raw: [{p,u,w}] fitto; lo ricampiona a passo costante
    const cum = [0], m = raw.length;
    for (let i = 1; i < m; i++) cum.push(cum[i - 1] + raw[i].p.distanceTo(raw[i - 1].p));
    if (closed) cum.push(cum[m - 1] + raw[0].p.distanceTo(raw[m - 1].p));
    const L = cum[cum.length - 1], n = Math.max(4, Math.round(L / 2));
    this.cum = cum; this.len = L; this.n = n; this.ds = L / n; this.closed = closed;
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
    this.ramps = []; this.gaps = []; this.pads = []; this.kids = []; this.pipes = []; this.props = []; this.haz = []; this.solid = []; this.loops = []; this.zones = []; this.flows = []; this.rings = []; this.ups = []; this.HWs = null; this.clock = { now: 0 };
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
  pipeAt(s) { let k = 0; for (const q of this.pipes) if (s > q.a && s < q.b) k = Math.max(k, smooth((s - q.a) / 34) * smooth((q.b - s) / 34)); return k; }
  /* sezione a mezzaluna; q.side = -1/1 alza un solo lato (parete), q.h altezza al bordo */
  pipeY(s, x) {
    if (!this.pipes.length) return 0; const hw = this.kind === 'main' ? this.hwAt(s) : HW, e = (Math.abs(x) - hw * .36) / (hw * .64); if (e <= 0) return 0; let y = 0;
    for (const q of this.pipes) if (s > q.a && s < q.b && !(q.side && q.side * x < 0)) y = Math.max(y, smooth((s - q.a) / 34) * smooth((q.b - s) / 34) * (q.h || PIPE_H) * e * e);
    return y;
  }
  hwAt(s) {
    const H = this.HWs; if (!H) return this.kind === 'road' && s < 25 ? this.hw + 2 * (1 - smooth(s / 25)) : this.hw;
    if (this.closed) { s %= this.len; if (s < 0) s += this.len; } else s = clamp(s, 0, this.len - .01);
    const q = s / this.ds, i = q | 0, f = q - i, N = this.N; return lerp(H[i % N], H[this.closed ? (i + 1) % N : Math.min(N - 1, i + 1)], f);
  }
  inZ(z, s) { return z.a <= z.b ? s >= z.a && s <= z.b : s >= z.a || s <= z.b; }
  /* zona in s (metri); senza k salta 'atmo' e dà 'dim' solo se non c'è altro */
  zoneAt(s, k) { if (!this.zones.length) return null; if (this.closed) { s %= this.len; if (s < 0) s += this.len; } let d = null; for (const z of this.zones) if ((k ? z.k === k : z.k !== 'atmo') && this.inZ(z, s)) { if (k || z.k !== 'dim') return z; d = z; } return d; }
  flowAt(s) { for (const q of this.flows) if (this.inZ(q, s)) return lerp(1, q.v, Math.min(1, smooth((s - q.a + (s < q.a ? this.len : 0)) / 25), smooth((q.b - s + (s > q.b ? this.len : 0)) / 25))); return 1; }
  /* altezza dell'acqua sul piano della strada, in metri; deterministica */
  waveAt(s, x, t) {
    const z = this.zoneAt(s, 'water'); if (!z) return 0; if (t == null) t = this.clock.now;
    this.at(s, _wf); const e = Math.min(1, smooth((s - z.a) / 10), smooth((z.b - s) / 10));
    return wave(_wf.p.x + _wf.r.x * x, _wf.p.z + _wf.r.z * x, t) * z.amp * e;
  }
  ground(s, x, t) {
    if (this.netz && this.zoneAt(s, 'railnet')) return -60; let g = this.pipeY(s, x); if (this.wet) g += this.waveAt(s, x, t);
    for (const r of this.ramps) if (s > r.s - RAMP && s <= r.s && Math.abs(x - r.x) < r.hw + .6) { const q = (s - r.s + RAMP) / RAMP; g = Math.max(g, q * q * 2.4); }
    for (const r of this.solid) { // kicker e cassoni: s = labbro finale, i fianchi sono inclinati
      const d = s - r.s + r.len; if (d <= 0 || d > r.len) continue; const e = (r.hw + .7 - Math.abs(x - r.x)) / .7; if (e <= 0) continue;
      const q = Math.min(1, d / r.up); g = Math.max(g, r.h * (r.k === 'kicker' ? q * q : smooth(q)) * Math.min(1, e));
    }
    return g;
  }
  /* tratti senza strada disegnata: volo e acqua */
  bare(s) { const z = this.zoneAt(s, 'glide') || this.zoneAt(s, 'water') || this.zoneAt(s, 'drop') || this.zoneAt(s, 'railnet'); return !!z && !z.deck && s > z.a + 2.2 && s < z.b - 2.2; }
  hole(s) { for (const g of this.gaps) if (s > g.a && s < g.b) return g; return null; }
}

const _wf = newFrame();
function buildMain(def) {
  const N = def.pts.length, Q = 60, Y = new V3(0, 1, 0), sc = def.scale || 1;
  const c = new THREE.CatmullRomCurve3(def.pts.map(p => new V3(p[0] * sc, p[1] * (sc + 1) / 2, p[2] * sc)), true, 'centripetal');
  let raw = []; for (let i = 0; i < N * Q; i++) raw.push({ p: c.getPoint(i / (N * Q)), w: i / Q });
  const M = raw.length, cus = def.scene === 'custom', win = def.soft != null ? def.soft : cus ? 5 : 10, inz = (z, w) => z.a <= z.b ? w >= z.a && w <= z.b : w >= z.a || w <= z.b;
  const blend = (z, D) => { // peso 1 nella zona, sfuma fuori in D metri
    const o = new Float32Array(M); for (let i = 0; i < M; i++) if (inz(z, raw[i].w)) o[i] = 1; const e = o.slice();
    for (const dir of [1, -1]) for (let i = 0; i < M; i++) { const j = (i + dir + M) % M; if (!(e[i] && !e[j])) continue; let d = 0, q = j; while (d < D && !e[q]) { const nx = (q + dir + M) % M; d += raw[q].p.distanceTo(raw[(q - dir + M) % M].p); o[q] = Math.max(o[q], 1 - smooth(d / D)); q = nx; } } return o;
  };
  if (cus) for (const z of def.zones) if (z.k === 'water' && !z.slope) { let y = 0, n = 0; for (const r of raw) if (inz(z, r.w)) { y += r.p.y; n++; } y /= n || 1; if (z.y != null) y = z.y; else if (def.sea === 'water' && Math.abs(y - def.seaY) < 9) y = def.seaY; z.level = y; const o = blend(z, z.ease || 46); raw.forEach((r, i) => { r.p.y = lerp(r.p.y, y, o[i]); }); }
  for (let z = 0; z < (cus ? 2 : 3); z++) { const q = raw.map(r => r.p.clone()); raw.forEach((r, i) => { r.p.set(0, 0, 0); for (let d = -win; d <= win; d++) r.p.add(q[(i + d + M) % M]); r.p.divideScalar(win * 2 + 1); }); }
  const T = raw.map((_, i) => raw[(i + 1) % M].p.clone().sub(raw[(i + M - 1) % M].p).normalize());
  const R = T.map(t => new V3().crossVectors(t, Y).normalize());
  if (cus) { // dove la strada è quasi verticale la destra si prende dai tratti prima e dopo
    const st = T.map(t => Math.abs(t.y) > .9), any = st.indexOf(false); if (any >= 0) for (let q = 0; q < M; q++) { const i = (any + q) % M; if (!st[i] || st[(i + M - 1) % M]) continue; let j = i; while (st[j % M]) j++; const a = R[(i + M - 1) % M].clone(), b = R[j % M].clone(); for (let e = i; e < j; e++) { const r = R[e % M].copy(a).lerp(b, (e - i + 1) / (j - i + 1)); r.addScaledVector(T[e % M], -r.dot(T[e % M])).normalize(); } }
  }
  const k = T.map((_, i) => T[(i + 1) % M].clone().sub(T[(i + M - 1) % M]).dot(R[i]) / raw[(i + 1) % M].p.distanceTo(raw[(i + M - 1) % M].p));
  const flat = def.zones ? def.zones.filter(z => z.k === 'water' && !z.slope || z.k === 'glide' || z.k === 'drop' || z.k === 'railnet').map(z => blend(z, 30)) : [], bks = (def.bank || []).map(([a, b, v]) => ({ v, o: blend({ a, b }, 34) }));
  const bk = def.bankK != null ? def.bankK : cus ? 22 : 30, bm = def.bankMax != null ? def.bankMax : cus ? .5 : .62;
  raw.forEach((q, i) => {
    let kk = 0; for (let d = -14; d <= 14; d++) kk += k[(i + d + M) % M]; kk /= 29;
    let a = clamp(kk * bk, -bm, bm); for (const b of bks) a = lerp(a, b.v, b.o[i]); for (const o of flat) a *= 1 - o[i];
    for (const [ua, ub, n] of def.twists || []) if (q.w > ua && q.w < ub) a += Math.PI * 2 * n * smooth((q.w - ua) / (ub - ua));
    const u = new V3().crossVectors(R[i], T[i]).normalize();
    q.u = u.multiplyScalar(Math.cos(a)).addScaledVector(R[i], Math.sin(a));
  });
  for (const [u, r] of [...def.loops || []].sort((a, b) => b[0] - a[0])) {
    const i0 = raw.findIndex(q => q.w >= u && !q.loop), b = raw[i0], sh = 26, D = 85;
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
  const P = new Path(raw, true); P.kind = 'main'; const N0 = N;
  /* larghezza variabile: [[u,hw],...] interpolata in tondo, poi lisciata */
  const H = P.HWs = new Float32Array(P.N), wd = (def.width || []).slice().sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < P.N; i++) { if (!wd.length) { H[i] = def.hw || HW; continue; } const u = P.W[i]; let j = wd.findIndex(q => q[0] > u); const b = wd[j < 0 ? 0 : j], a = wd[(j < 0 ? wd.length : j || wd.length) - 1], ua = a[0] > u ? a[0] - N0 : a[0], ub = b[0] <= ua ? b[0] + N0 : b[0]; H[i] = clamp(lerp(a[1], b[1], ub > ua ? smooth((u - ua) / (ub - ua)) : 0), 4, 26); }
  P.zones = (def.zones || []).map(z => zone(z, P.sOf(z.a), P.sOf(z.b)));
  for (const z of P.zones) if (z.k === 'glide' || z.k === 'drop' || z.k === 'railnet') for (let i = 0; i < P.N; i++) if (P.inZ(z, i * P.ds)) H[i] = z.w / 2;
  if (wd.length || P.zones.length) { const q = H.slice(); for (let i = 0; i < P.N; i++) { let t = 0; for (let d = -5; d <= 5; d++) t += q[(i + d + P.N) % P.N]; H[i] = t / 11; } }
  P.hw = 0; for (const h of H) P.hw = Math.max(P.hw, h); P.wet = P.zones.some(z => z.k === 'water'); P.netz = P.zones.some(z => z.k === 'railnet');
  return P;
}
/* valori predefiniti di ogni zona: fisica + atmosfera */
const ZD = {
  water: { amp: .8, flow: 0, buoys: true }, glide: { top: 26, w: 44 }, ice: {}, mud: {}, boostfloor: {}, lowgrav: { g: .45 }, conveyor: { flow: 6 }, atmo: {}, dim: {}, railnet: { w: 36 }, drop: { top: 14, w: 26 },
  under: { fog: 0x1584b4, near: 14, far: 210, light: .75, tint: 0x9ff0ff, hemi: 0x5fd0f0, sky: 0, cau: 1, view: 260, hk: 0, echo: .5, tube: true },
  indoor: { fog: 0x1c1626, near: 24, far: 260, light: .35, hemi: 0x8a80a8, sky: 0, view: 260, hk: 0, echo: .6 }
};
const zone = (z, a, b) => ({ ...ZD[z.k], ...z, ua: z.a, ub: z.b, a, b });

/* Strade figlie. Entrata e uscita sono scritte nelle coordinate della pista (laterale lx, altezza ly):
   il piano della figlia È il piano della pista finché non ha superato il bordo; solo dopo va per conto suo. */
const FLUSH = .07;
/* Gomiti: se un punto dell'autore è troppo vicino all'imbocco la strada si piegherebbe su se stessa (bordi che si accavallano, gradini, rider dentro il fondo).
   Si allarga la curva solo lì, finché raggio in pianta e in verticale stanno nei limiti; attacco e rientro restano fermi. Restituisce il numero di punti */
function addolcisci(mid, pre, post, hw) {
  const RH = Math.max(6, hw * 1.15 + 1), RV = 13, K = 3, A = pre.slice(-2 * K - 1, -1).map(q => q.p), B = post.slice(1, 2 * K + 1).map(q => q.p), nA = A.length;
  const passo = l => { const c = [0]; for (let i = 1; i < l.length; i++) c.push(c[i - 1] + l[i].distanceTo(l[i - 1])); const T = c[c.length - 1], n = Math.max(6, Math.round(T / 2)), o = []; let j = 0; for (let i = 0; i <= n; i++) { const s = T * i / n; while (j < c.length - 2 && c[j + 1] < s) j++; o.push(l[j].clone().lerp(l[j + 1], clamp((s - c[j]) / Math.max(1e-6, c[j + 1] - c[j]), 0, 1))); } return o; };
  /* quanto è stretto il punto i: 1 = al limite. Angoli in pianta e in salita fra i 6 m prima e i 6 dopo */
  const stretto = (Q, i) => { const a = Q[i - K], b = Q[i], c = Q[i + K]; if (!a || !c) return 0; const x1 = b.x - a.x, z1 = b.z - a.z, x2 = c.x - b.x, z2 = c.z - b.z, l1 = Math.hypot(x1, z1) || 1e-6, l2 = Math.hypot(x2, z2) || 1e-6, m = (a.distanceTo(b) + b.distanceTo(c)) / 2; return Math.max(Math.acos(clamp((x1 * x2 + z1 * z2) / l1 / l2, -1, 1)) * RH, Math.abs(Math.atan2(c.y - b.y, l2) - Math.atan2(b.y - a.y, l1)) * RV) / m; };
  const peggio = (Q, a, b) => { let w = 0; for (let i = a; i <= b; i++) w = Math.max(w, stretto(Q, i)); return w; }, t0 = new V3(), t1 = new V3();
  let Q = [...A, ...passo(mid), ...B], fatto = -1; const lim0 = () => nA, lim1 = () => Q.length - B.length - 1;
  for (let giro = 0; giro < 8; giro++) {
    let a = -1, b = -1; for (let i = Math.max(K, lim0() - 3, fatto + 1); i <= Math.min(Q.length - K - 1, lim1() + 3); i++) { if (stretto(Q, i) > 1) { if (a < 0) a = i; b = i; } else if (a >= 0 && i - b > 5) break; } if (a < 0) break;
    let best = null, bw = 1e9; const via = (Q0, l) => { let m = 0; for (const p of Q0) { let d = 1e9; for (let e = 0; e < l.length; e += 2) d = Math.min(d, p.distanceToSquared(l[e])); m = Math.max(m, d); } return Math.sqrt(m); }; // fra le soluzioni buone vince quella che si scosta meno dal disegno dell'autore
    for (let w = 2; w <= 44; w += w < 12 ? 1 : 4) { const i0 = Math.max(lim0(), a - w), i1 = Math.min(lim1(), b + w); if (i1 - i0 < 4) continue; t0.subVectors(Q[i0], Q[i0 - 2]).normalize(); t1.subVectors(Q[i1 + 2], Q[i1]).normalize(); const D = Q[i0].distanceTo(Q[i1]);
      for (const f of [1, 1.3, .75, 1.7]) { const l = []; for (let e = 0; e <= 40; e++) { const t = e / 40, t2 = t * t, t3 = t2 * t; l.push(Q[i0].clone().multiplyScalar(2 * t3 - 3 * t2 + 1).addScaledVector(t0, (t3 - 2 * t2 + t) * D * f).addScaledVector(Q[i1], -2 * t3 + 3 * t2).addScaledVector(t1, (t3 - t2) * D * f)); } const p = passo(l), R = [...Q.slice(0, i0), ...p, ...Q.slice(i1 + 1)], g = peggio(R, Math.max(K, i0 - 3), Math.min(R.length - K - 1, i0 + p.length + 3)); const v = g > 1 ? g * 100 : via(Q.slice(i0, i1 + 1), p) / 100; if (v < bw) { bw = v; best = { R, e: i0 + p.length }; } }
      if (a - w < lim0() && b + w > lim1()) break; }
    if (!best) break; Q = best.R; fatto = bw <= 1 ? -1 : best.e; }
  mid.splice(0, mid.length, ...Q.slice(nA, Q.length - B.length)); return mid.length;
}
function buildKid(main, d) {
  const rail = d.kind === 'rail', high = d.kind === 'high', hw = rail ? .4 : d.hw || 5, F = newFrame(), raw = [], jo = [], jx = [], W = s => main.hwAt(s);
  const s0 = high ? main.ramps[d.ramp].s + 44 : main.sOf(d.a), s1 = main.sOf(d.b), L = s1 - s0;
  const M = (s, x, y) => { main.at(s, F); return { p: F.p.clone().addScaledVector(F.r, x).addScaledVector(F.u, y), u: F.u.clone(), w: 0 }; };
  let x0, x1, y0 = FLUSH, y1 = FLUSH;
  if (rail) {
    const sd = d.side || 1; x0 = sd * (W(s0) - 2); x1 = sd * (W(s1) - 2); y0 = .1; y1 = 1.5;
    const n = Math.ceil(L / 2), Q = Math.max(1, Math.round(L / 90));
    for (let i = 0; i <= n; i++) {
      const e = i / n * L, k = Math.min(e, L - e), lx = W(s0 + e) + lerp(-2, 2.7, smooth((k - 2) / 34));
      const y = .1 + 1.4 * smooth(e / 14) + (d.lift || 2) * smooth((e - 12) / 40) * smooth((L - e) / 44) * (.72 - .28 * Math.cos(e / L * Math.PI * 2 * Q));
      raw.push(M(s0 + e, sd * lx, y));
    }
  } else {
    const E = d.e || (high ? 100 : 66), O = d.o || 70;
    const f = newFrame(), g = newFrame(); main.at(s0, f); main.at(s1, g); const via = (d.via || []).map(q => new V3(...q)), ab = g.p.clone().sub(f.p), va = via.length ? via[0].clone().sub(f.p) : ab, vb = via.length ? g.p.clone().sub(via[via.length - 1]) : ab;
    const sa = d.side || Math.sign(va.dot(f.r)) || 1, sb = d.sideOut || (high ? sa : Math.sign(-vb.dot(g.r)) || 1);
    x0 = high ? 0 : sa * (W(s0) - hw + .3); x1 = sb * (W(s1) - hw + .3); if (high) y0 = 6.6;
    /* l'inclinazione della figlia si prende da due punti veri della pista sotto i suoi bordi: dove la pista si torce il nastro ci resta steso sopra invece di affondarci */
    const steso = (r, s, lx, ly, k) => { const c = 1 / Math.hypot(1, k), z = k * c, a = M(s + hw * z, lx - hw * c, ly).p, b = M(s - hw * z, lx + hw * c, ly).p, t = M(s + 1.5 * c, lx + 1.5 * z, ly).p.sub(M(s - 1.5 * c, lx - 1.5 * z, ly).p); r.u.crossVectors(b.sub(a), t).normalize(); return r; };
    const nE = Math.round(E / 2), nO = Math.round(O / 2), out2 = s => W(s) + hw + 2.8;
    for (let i = 0; i <= nE; i++) { const q = i / nE, s = s0 + q * E, lx = lerp(x0, sa * out2(s), q * q), ly = high ? 6.6 + 2 * smooth(q * E / 44) : FLUSH; raw.push(steso(M(s, lx, ly), s, lx, ly, 2 * q * (sa * out2(s) - x0) / E)); jo.push([lx, ly]); }
    const out = []; for (let i = 0; i <= nO; i++) { const q = 1 - i / nO, s = s1 - q * O, lx = lerp(x1, sb * out2(s), q * q); out.push([lx, steso(M(s, lx, FLUSH), s, lx, FLUSH, -2 * q * (sb * out2(s) - x1) / O)]); }
    const a = raw[nE], a1 = raw[nE - 1], b = out[0][1], b1 = out[1][1], ta = a.p.clone().sub(a1.p).normalize(), tb = b1.p.clone().sub(b.p).normalize();
    const D = a.p.distanceTo(b.p), mg = D * (d.m || 1), Y = new V3(0, 1, 0), mid = []; let n;
    if (via.length) { // punti scelti dall'autore: spline che parte e arriva lungo le tangenti
      const V = [a.p, a.p.clone().addScaledVector(ta, Math.min(16, a.p.distanceTo(via[0]) * .4)), ...via, b.p.clone().addScaledVector(tb, -Math.min(16, b.p.distanceTo(via[via.length - 1]) * .4)), b.p], c = new THREE.CatmullRomCurve3(V, false, 'centripetal'), len = c.getLength(); n = Math.max(12, Math.round(len / 2)); c.arcLengthDivisions = n * 4; for (let i = 0; i <= n; i++) mid.push(c.getPointAt(i / n));
      for (let z = 0; z < 3; z++) { const q = mid.map(p => p.clone()); for (let i = 2; i < n - 1; i++) mid[i].copy(q[i - 1]).add(q[i]).add(q[i + 1]).divideScalar(3); }
      n = addolcisci(mid, raw, out.map(q => q[1]), hw) - 1;
    } else { n = Math.max(8, Math.round(D / 2)); for (let i = 0; i <= n; i++) {
      const t = i / n, t2 = t * t, t3 = t2 * t, p = a.p.clone().multiplyScalar(2 * t3 - 3 * t2 + 1).addScaledVector(ta, (t3 - 2 * t2 + t) * mg).addScaledVector(b.p, -2 * t3 + 3 * t2).addScaledVector(tb, (t3 - t2) * mg);
      p.y += (d.lift || 0) * Math.pow(Math.sin(Math.PI * t), 2); mid.push(p);
    } }
    for (let i = 1; i < n; i++) {
      const t = mid[i + 1].clone().sub(mid[i - 1]).normalize(), r = new V3().crossVectors(t, Y).normalize(), i0 = Math.max(0, i - 7), i1 = Math.min(n, i + 7);
      const kk = mid[i1].clone().sub(mid[i]).normalize().sub(mid[i].clone().sub(mid[i0]).normalize()).dot(r) / Math.max(4, mid[i1].distanceTo(mid[i0]) / 2);
      const bk = clamp(kk * 24, -.55, .55), u = new V3().crossVectors(r, t).multiplyScalar(Math.cos(bk)).addScaledVector(r, Math.sin(bk));
      raw.push({ p: mid[i], w: 0, u: (i < n / 2 ? a.u : b.u).clone().lerp(u, smooth(Math.min(i, n - i) * 2 / Math.min(44, n * .8))).normalize() });
    }
    { // l'inclinazione cambia piano: mai più di 5° ogni 2 m, o il fondo si torce fra una riga e l'altra
      const q0 = raw.length - (n - 1), U = raw.map(q => q.u.clone()), e0 = q0 - 1, W = 9; for (let i = q0; i < raw.length; i++) { const u = raw[i].u.set(0, 0, 0), w = Math.min(W, i - e0 + 1, raw.length - i + 1); for (let e = -w; e <= w; e++) { const j = i + e; u.addScaledVector(j < raw.length ? U[Math.max(0, j)] : out[Math.min(out.length - 1, j - raw.length)][1].u, 1 + w - Math.abs(e)); } u.normalize(); } }
    const io = raw.length; for (const q of out) { raw.push(q[1]); jx.push(q[0]); }
    var ends = { E, O, io, sa, sb, nE, nO };
  }
  const P = new Path(raw, false);
  Object.assign(P, { parent: main, s0, s1, x0, x1, y0, y1, kind: d.kind, hw, glass: d.glass ? { broken: 0 } : null, ramp: high ? main.ramps[d.ramp] : null, def: d, secret: !!d.secret, hint: d.hint || '', open: d.open || (() => true), clock: main.clock });
  P.zones = (d.zones || []).map(z => zone(z, z.a * P.len, z.b * P.len)); P.wet = P.zones.some(z => z.k === 'water');
  if (d.cover) P.cover = { type: d.cover, s: 0, t: -9 };
  if (ends) { // tabelle di stacco e rientro per la fisica
    const { E, O, io, sa, sb, nE, nO } = ends;
    P.join = { a: s0, step: E / nE, side: sa, ks: jo.map((_, i) => P.cum[i]), lx: jo.map(q => q[0]), ly: jo.map(q => q[1]) };
    P.exit = { a: s1 - O, step: O / nO, side: sb, ks: jx.map((_, i) => P.cum[io + i]), lx: jx, ly: jx.map(() => FLUSH) };
  }
  return P;
}
/* larghezza disegnata: svasata all'imbocco */
const hwAt = (p, s) => p.hwAt(s);

/* Zone in cui pericoli e oggetti non possono stare, poi spostamento in avanti finché c'è posto. */
function place(track) {
  const { def, main } = track, L = main.len, bans = [[-45, 62]], put = [];
  for (const q of main.loops) bans.push([q.a - 45, q.b + 45]);
  for (const [a, b] of def.twists || []) bans.push([main.sOf(a) - 15, main.sOf(b) + 30]);
  for (const r of main.ramps) bans.push([r.s - 45, r.s + 75]); for (const g of main.gaps) bans.push([g.a - 45, g.b + 75]);
  for (const k of main.kids) if (k.kind === 'rail') { bans.push([k.s0 - 28, k.s0 + 45, k.x0]); bans.push([k.s1 - 36, k.s1 + 50, k.x1]); } else { if (k.kind === 'road') bans.push([k.s0 - 50, k.s0 + 70]); bans.push([k.s1 - 72, k.s1 + 26]); }
  const bad = (s, x, len, hz, own) => {
    if (s + 4 > L || s - len < 0) return true;
    for (const [a, b, sx] of bans) for (const o of [-L, 0, L]) if (s > a + o && s - len < b + o && (sx == null || Math.abs(sx - x) < 6)) return true;
    for (const q of put) if (q.own !== own) { const gap = Math.max(q.s - q.len - s, s - len - q.s), need = hz && q.hz ? 60 : hz || q.hz ? 42 : 20; if (gap < need && (hz || q.hz || Math.abs(q.x - x) < 5)) return true; }
    return false;
  };
  const fit = (u, xs, len, hz) => { const s = main.sOf(u); for (let d = 0; d < 260; d = d > 0 ? -d : -d + 6) { if (xs.every(x => !bad(s + d, x, len, hz, xs))) { for (const x of xs) put.push({ s: s + d, x, len, hz, own: xs }); return s + d; } } return null; };
  for (const [u, x] of def.boxes.map(u => [u, 0])) put.push({ s: main.sOf(u), x, len: 0, hz: false, own: null });
  const grp = {}; def.haz.forEach(h => (grp[h[1]] = grp[h[1]] || []).push(h));
  let i = 0; for (const u in grp) { const xs = grp[u].map(h => h[2]), s = fit(+u, xs, 4, true); if (s != null) grp[u].forEach((h, j) => main.haz.push({ k: h[0], s, x: h[2], p: ((i++ * .37) + j * .5) % 1 })); }
  for (const [k, u, x, len] of def.props) {
    const pl = k === 'kicker' ? 9 : k === 'box' ? 6 + (len || 14) : len || 24, s = fit(u, [x], pl, false); if (s == null) continue;
    const o = k === 'kicker' ? { hw: 2.2, h: 1.6, up: 9 } : k === 'box' ? { hw: 2.7, h: 1.25, up: 6 } : { hw: .32, h: .8, up: 0 };
    const q = { k, s, x, len: pl, ...o }; main.props.push(q); if (k !== 'ledge') main.solid.push(q); // s = fine dell'oggetto, comincia a s-len
  }
}

const _ao = { s: 0, x: 0, h: 0, ry: 0, rx: 0, rz: 0, sc: 1, on: true, path: null, tell: 1 };
function buildTrack(def) {
  const main = buildMain(def);
  for (const r of def.ramps) {
    const s = main.sOf(r.u); main.ramps.push({ s, x: r.x || 0, hw: r.hw || main.hwAt(s) - .7, full: !r.hw });
    if (r.gap) main.gaps.push({ a: s + 1, b: s + 1 + r.gap });
  }
  for (const [u] of def.loops || []) main.loops.push({ a: main.sOf(u + 1e-5), b: main.sOf(u + 70e-5) });
  for (const [a, b, o] of def.pipe || []) main.pipes.push({ a: main.sOf(a), b: main.sOf(b), ...o });
  main.kids = def.kids.map(k => buildKid(main, k));
  for (const [a, b, v] of def.flow || []) main.flows.push({ a: main.sOf(a), b: main.sOf(b), v });
  for (const [u, len] of def.gaps || []) main.gaps.push({ a: main.sOf(u), b: main.sOf(u) + len });
  for (const z of main.zones) if (z.k === 'glide' || z.k === 'drop') {
    const n = z.b - z.a; if (z.rings !== false) for (const [u, x, h, r] of z.rings || Array.from({ length: Math.max(2, Math.round(n / 46)) }, (_, i, m = Math.max(2, Math.round(n / 46))) => [lerp(z.ua, z.ub, (i + .8) / (m + .6)), Math.sin(i * 2.2) * z.w * .24, z.top * (.45 + .28 * Math.sin(i * 1.7))])) main.rings.push({ s: main.sOf(u), x, h, r: r || 4.2 });
    for (const [u, x, r, pow] of z.ups || []) main.ups.push({ s: main.sOf(u), x, r: r || 6, pow: pow || 1, top: z.top });
  }
  /* reti di rail: linee scritte come [u, laterale, quota] nel riferimento della pista */
  const nets = (def.nets || []).map((n, ni) => {
    const net = { ...n, i: ni, s0: main.sOf(n.a), s1: main.sOf(n.b), rails: [] }, F = newFrame();
    n.lines.forEach((l, li) => {
      const q = l.pts.map(([u, x, h]) => [main.sOf(u), x, h || 0]), raw = [], a = q[0][0], b = q[q.length - 1][0], N = Math.max(4, Math.ceil((b - a) / 2)), ls = new Float32Array(N + 1), lh = new Float32Array(N + 1);
      for (let i = 0; i <= N; i++) { const s = lerp(a, b, i / N); let j = 0; while (j < q.length - 2 && q[j + 1][0] < s) j++; const f = smooth((s - q[j][0]) / Math.max(1, q[j + 1][0] - q[j][0])); ls[i] = lerp(q[j][1], q[j + 1][1], f); lh[i] = lerp(q[j][2], q[j + 1][2], f); main.at(s, F); raw.push({ p: F.p.clone().addScaledVector(F.r, ls[i]).addScaledVector(F.u, lh[i]), u: F.u.clone(), w: s }); }
      const P = new Path(raw, false), at = (T, s) => { const e = clamp((s - a) / (b - a), 0, 1) * N, i = Math.min(N - 1, e | 0); return lerp(T[i], T[i + 1], e - i); };
      Object.assign(P, { parent: main, s0: a, s1: b, x0: ls[0], x1: ls[N], y0: lh[0], y1: lh[N], kind: 'rail', hw: .4, glass: null, ramp: null, def: l, secret: !!l.secret, hint0: 1, open: l.open || (() => true), clock: main.clock, net, li, zones: [], lxAt: s => at(ls, s), hAt: s => at(lh, s) });
      /* posizione lungo la pista di un punto del rail e viceversa */
      P.mainS = s => { const e = clamp(s / P.ds, 0, P.N - 1.001), i = e | 0; return lerp(P.W[i], P.W[i + 1], e - i); }; P.railS = ms => { let i = clamp(Math.floor((ms - a) / (b - a) * (P.N - 1)), 0, P.N - 2); while (i > 0 && P.W[i] > ms) i--; while (i < P.N - 2 && P.W[i + 1] < ms) i++; return (i + clamp((ms - P.W[i]) / Math.max(1e-4, P.W[i + 1] - P.W[i]), 0, 1)) * P.ds; };
      net.rails.push(P); main.kids.push(P);
    }); return net;
  });
  /* rail accanto a cui si può saltare: dir -1 sinistra, 1 destra, 0 il più vicino -> {rail,s,dx,dy} o null (oggetto riusato) */
  const _nr = { rail: null, s: 0, dx: 0, dy: 0 }, nextRail = (rail, s, dir, max = 15) => { const n = rail.net; if (!n) return null; const ms = rail.mainS(s), x = rail.lxAt(ms), h = rail.hAt(ms); let b = 1e9, k = null; for (const q of n.rails) { if (q === rail || ms < q.s0 - 1 || ms > q.s1 - 8) continue; const dx = q.lxAt(ms) - x, dy = q.hAt(ms) - h; if (dir && dx * dir < .8 || Math.abs(dy) > 11) continue; const d = Math.abs(dx) + Math.abs(dy) * .6; if (Math.abs(dx) <= max && d < b) { b = d; k = q; _nr.dx = dx; _nr.dy = dy; } } if (!k) return null; _nr.rail = k; _nr.s = k.railS(ms); return _nr; };
  /* aggancio dalla pista: rail più vicino a un punto (s, x, h) della rete */
  const railNear = (s, x, h, max = 6) => { let b = max, k = null; for (const n of nets) if (s > n.s0 - 12 && s < n.s1) for (const q of n.rails) { if (s < q.s0 - 12 || s > q.s1 - 6) continue; const dx = q.lxAt(s) - x, dy = q.hAt(s) - h, d = Math.abs(dx) + Math.abs(dy) * .5; if (d < b) { b = d; k = q; _nr.dx = dx; _nr.dy = dy; } } if (!k) return null; _nr.rail = k; _nr.s = k.railS(s); return _nr; };
  for (const [u, x] of def.pads) main.pads.push({ s: main.sOf(u), x });
  for (const k of main.kids) if (k.kind !== 'rail') { if (k.def.pads) { for (const [f, x] of k.def.pads) k.pads.push({ s: k.len * f, x }); continue; } k.pads.push({ s: k.len * .42, x: 0 }); if (k.len > 260) k.pads.push({ s: k.len * .66, x: 0 }); }
  /* bordi aperti dove una strada si stacca o rientra */
  main.edge = [new Uint8Array(main.N), new Uint8Array(main.N)];
  for (const k of main.kids) {
    k.edge = [new Uint8Array(k.N), new Uint8Array(k.N)]; if (k.kind === 'rail') continue;
    for (const [J, on] of [[k.join, k.kind !== 'high'], [k.exit, true]]) if (on) for (let j = 0; j < J.lx.length; j++) {
      const lx = Math.abs(J.lx[j]), e = J.side > 0 ? 1 : 0; const Wm = main.hwAt(J.a + j * J.step); if (lx - k.hw > Wm + 1.1) continue;
      const i = Math.round((J.a + j * J.step) / main.ds), z = clamp(Math.round(J.ks[j] / k.ds), 0, k.N - 1);
      for (let q = -1; q <= 1; q++) { main.edge[e][(i + q + main.N) % main.N] = 1; const c = clamp(z + q, 0, k.N - 1); k.edge[1 - e][c] = Math.max(k.edge[1 - e][c], lx - k.hw < Wm - 1.4 ? 2 : 1); } // 2 = bordo steso in mezzo alla pista: niente striscia
      if (lx + k.hw < Wm + .6) k.edge[e][z] = 1;
    }
  }
  /* segreti: finché sono sopra la pista il loro nastro sta sotto il suo, così non si vede la deviazione */
  for (const k of main.kids) if (k.secret && k.join) { k.sink = new Uint8Array(k.N); for (const J of [k.kind === 'high' ? null : k.join, k.exit]) if (J) for (let i = 0; i < k.N; i++) { const s = i * k.ds, n = J.ks.length; if (s < J.ks[0] - 1 || s > J.ks[n - 1] + 1) continue; let j = 0; while (j < n - 1 && J.ks[j + 1] < s) j++; if (Math.abs(J.lx[j]) - k.hw < main.hwAt(J.a + j * J.step) + .3) { k.sink[i] = 1; k.edge[0][i] = k.edge[1][i] = 1; } } }
  const track = { def, main, paths: [main, ...main.kids], len: main.len, nets, nextRail, railNear, rings: main.rings, ups: main.ups, actors: [], mech: def.mech || null, events: def.events || [], laps: def.laps || 3,
    get now() { return main.clock.now; }, set now(t) { main.clock.now = t; },
    /* stato di un attore: oggetto riusato, da leggere subito */
    actorState(a, i, t) { const o = _ao; o.s = 0; o.x = 0; o.h = 0; o.ry = 0; o.rx = 0; o.rz = 0; o.sc = 1; o.on = true; o.path = a.path || main; o.tell = 1; a.at(i, t == null ? main.clock.now : t, o); if (o.path.closed) { o.s %= main.len; if (o.s < 0) o.s += main.len; } return o; } };
  track.events = track.events.map(q => ({ ...q, s: main.sOf(q.u) })); place(track); if (def.actors) track.defActors = def.actors; return track;
}

/* ---------- geometria ---------- */
/* parti animate nel vertex shader: o.an nome, o.pv perno, o.ph fase, o.sp velocità, o.am ampiezza */
const AN = { spinx: 1, spiny: 2, spinz: 3, walk: 4, flap: 5, wag: 6, bob: 7, pulse: 8 };
class Geo { // unisce primitive in una sola mesh con colore, bagliore e (per i rider) osso
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.b = []; this.i = []; }
  add(g, col, o = {}) {
    if (o.s) g.scale(...o.s); if (o.r) { g.rotateX(o.r[0]); g.rotateY(o.r[1]); g.rotateZ(o.r[2]); } if (o.t) g.translate(...o.t);
    const c = new THREE.Color(col), base = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(c.r, c.g, c.b); this.g.push(o.glow || 0); } if (o.bone || this.bn) { this.bn = 1; while (this.b.length < base * 4) this.b.push(0); for (let i = 0; i < P.count; i++) this.b.push(o.bone || 0, 0, 0, 0); }
    if (g.index) for (const q of g.index.array) this.i.push(q + base); else for (let i = 0; i < P.count; i++) this.i.push(i + base);
    if (o.an || this.a) { const k = o.an ? AN[o.an] || 0 : 0; this.a = this.a || []; this.v = this.v || []; while (this.a.length < base * 4) this.a.push(0); while (this.v.length < base * 3) this.v.push(0); const pv = o.pv || [0, 0, 0]; for (let i = 0; i < P.count; i++) { this.a.push(k, o.ph || 0, o.sp == null ? 1 : o.sp, o.am == null ? .5 : o.am); this.v.push(pv[0], pv[1], pv[2]); } }
    g.dispose(); return this;
  }
  /* unisce un altro Geo con trasformazione {s,r,t} (s numero o terna) */
  merge(o, q = {}) {
    const m = new THREE.Matrix4().compose(new V3(...q.t || [0, 0, 0]), new THREE.Quaternion().setFromEuler(new THREE.Euler(...q.r || [0, 0, 0], 'ZYX')), typeof q.s === 'number' ? new V3(q.s, q.s, q.s) : new V3(...q.s || [1, 1, 1])), nm = new THREE.Matrix3().getNormalMatrix(m), v = new V3(), b = this.p.length / 3, n = o.p.length / 3, tc = q.c != null && new THREE.Color(q.c);
    for (let i = 0; i < n; i++) { v.set(o.p[i * 3], o.p[i * 3 + 1], o.p[i * 3 + 2]).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.set(o.n[i * 3], o.n[i * 3 + 1], o.n[i * 3 + 2]).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(o.c[i * 3] * (tc ? tc.r : 1), o.c[i * 3 + 1] * (tc ? tc.g : 1), o.c[i * 3 + 2] * (tc ? tc.b : 1)); this.g.push(o.g[i]); }
    if (o.a || this.a) { this.a = this.a || []; this.v = this.v || []; while (this.a.length < b * 4) this.a.push(0); while (this.v.length < b * 3) this.v.push(0); const sc = m.getMaxScaleOnAxis(); for (let i = 0; i < n; i++) { const A = o.a && i * 4 < o.a.length; this.a.push(A ? o.a[i * 4] : 0, A ? o.a[i * 4 + 1] + (q.ph || 0) : 0, A ? o.a[i * 4 + 2] : 0, A ? o.a[i * 4 + 3] * (o.a[i * 4] === 7 ? sc : 1) : 0); if (A) v.set(o.v[i * 3], o.v[i * 3 + 1], o.v[i * 3 + 2]).applyMatrix4(m); else v.set(0, 0, 0); this.v.push(v.x, v.y, v.z); } }
    for (const i of o.i) this.i.push(i + b); return this;
  }
  /* ombra di contatto: scurisce i vertici fra y0 (k pieno) e y1 (niente); le parti che brillano restano */
  ao(y0, y1, k = .5) { for (let i = 0; i < this.g.length; i++) if (this.g[i] <= 0) { const q = k * (1 - smooth((this.p[i * 3 + 1] - y0) / (y1 - y0))); if (q > 0) this.g[i] = Math.min(this.g[i], -q); } return this; }
  get tris() { return this.i.length / 3; }
  /* aggiunge una primitiva già in coordinate mondo tramite matrice */
  addM(g, col, m, glow = 0) { g.applyMatrix4(m); return this.add(g, col, { glow }); }
  build(skin) {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('glow', f(this.g, 1));
    if (this.a) { while (this.a.length < this.g.length * 4) this.a.push(0); while (this.v.length < this.p.length) this.v.push(0); g.setAttribute('aA', f(this.a, 4)); g.setAttribute('aP', f(this.v, 3)); }
    if (skin) { while (this.b.length < this.g.length * 4) this.b.push(0); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.b, 4)); const w = new Float32Array(this.b.length); for (let i = 0; i < w.length; i += 4) w[i] = 1; g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); }
    g.setIndex(this.i); return g;
  }
}
function glowPatch(m, rim) { // attributo "glow" = parte che brilla; rim = luce di contorno
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*max(vGlow,0.);' + (rim ? '\n{float rm=1.-saturate(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=vec3(1.,.93,.82)*smoothstep(.62,.78,rm)*.4;}' : ''));
  };
  m.customProgramCacheKey = () => 'glow' + !!rim; return m;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const chevron = (g, x, y, w, h, t) => { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x + w, y + t); g.lineTo(x, y - h + t); g.lineTo(x - w, y + t); g.closePath(); g.fill(); };
/* scorciatoie per le primitive */
const gB = (w, h, d) => new THREE.BoxGeometry(w, h, d), gC = (a, b, h, n = 8, open) => new THREE.CylinderGeometry(a, b, h, n, 1, !!open), gK = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), gS = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b), gT = (R, r, a = 6, b = 24, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc), gP = (w, h, a = 1, b = 1) => new THREE.PlaneGeometry(w, h, a, b), gI = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
const facet = g => { if (g.index) { const q = g.toNonIndexed(); g.dispose(); g = q; } g.computeVertexNormals(); return g; };
const rock = (r, seed, d = 1) => { const g = gI(r, d), P = g.attributes.position, v = new V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const k = 1 + .26 * Math.sin(v.x * 2.7 / r + seed) * Math.cos(v.y * 2.1 / r + seed * 2) + .14 * Math.sin(v.z * 5 / r + seed); P.setXYZ(i, v.x * k, v.y * k, v.z * k); } return facet(g); };

/* ---------- fondo stradale: un disegno diverso per tema, più una mappa di ciò che brilla ---------- */
const hx = n => '#' + new THREE.Color(n).getHexString();
const ROADS = {
  wood(g, e, p, r) { // assito di traverso, chiodi, funi ai lati
    for (let j = 0; j < 24; j++) { const y = j * 42.67; g.fillStyle = ['#b07a45', '#a06a38', '#c08a52', '#946030', '#ab7440'][r() * 5 | 0]; g.fillRect(0, y, 512, 42); g.fillStyle = 'rgba(255,230,180,.22)'; g.fillRect(0, y, 512, 4); g.fillStyle = 'rgba(40,16,4,.55)'; g.fillRect(0, y + 38, 512, 5); g.strokeStyle = 'rgba(70,34,12,.3)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const q = y + 8 + r() * 26, a = r() * 380; g.beginPath(); g.moveTo(a, q); g.bezierCurveTo(a + 40, q - 4, a + 80, q + 4, a + 90 + r() * 90, q); g.stroke(); } g.fillStyle = '#3a2412'; for (const x of [40, 472]) { g.beginPath(); g.arc(x, y + 20, 5, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(255,240,200,.8)'; for (const y of [60, 572]) for (const x of [252]) g.fillRect(x, y, 9, 220);
  },
  sand(g, e, p, r) { // battigia: impronte di sabbia bagnata e conchiglie
    g.fillStyle = '#f0d49a'; g.fillRect(0, 0, 512, 1024); g.fillStyle = '#e6c486'; g.beginPath(); g.moveTo(120, 0); for (let y = 0; y <= 1024; y += 32) g.lineTo(130 + 24 * Math.sin(y * Math.PI / 128), y); for (let y = 1024; y >= 0; y -= 32) g.lineTo(382 + 24 * Math.sin(y * Math.PI / 128 + 1), y); g.fill();
    g.strokeStyle = 'rgba(190,140,80,.35)'; g.lineWidth = 5; for (let j = 0; j < 32; j++) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, j * 32 + 9 * Math.sin(x * .03 + j * 1.3)); g.stroke(); } for (let i = 0; i < 70; i++) { g.fillStyle = ['#fff4dc', '#ffb8a0', '#c89a60'][r() * 3 | 0]; g.beginPath(); g.arc(r() * 512, r() * 1024, 2 + r() * 4, 0, 7); g.fill(); }
  },
  dirt(g, e, p, r) { // terra battuta con solchi ed erba
    g.fillStyle = '#8a5f3c'; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 900; i++) { g.fillStyle = ['rgba(60,34,18,.3)', 'rgba(190,140,90,.3)', 'rgba(120,80,48,.5)'][r() * 3 | 0]; const y = r() * 1024; g.beginPath(); g.ellipse(r() * 512, y, 4 + r() * 16, 3 + r() * 6, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(70,40,22,.45)'; for (const x of [150, 322]) g.fillRect(x, 0, 40, 1024); for (let i = 0; i < 240; i++) { const s = r() < .5, x = s ? r() * r() * 80 : 512 - r() * r() * 80, y = r() * 1024; g.fillStyle = ['#4f8f3a', '#6cae48', '#3d7a34'][r() * 3 | 0]; g.beginPath(); g.moveTo(x - 6, y + 8); g.lineTo(x, y - 14); g.lineTo(x + 6, y + 8); g.fill(); }
  },
  cobble(g, e, p, r) { // sampietrini ad arco
    g.fillStyle = '#4a4048'; g.fillRect(0, 0, 512, 1024); const c = [p.road, p.road2, hx(new THREE.Color(p.road).multiplyScalar(1.12)), hx(new THREE.Color(p.road2).multiplyScalar(.85))];
    for (let j = 0; j < 32; j++) for (let i = 0; i < 13; i++) { const x = i * 42.6 + (j % 2 ? 21 : 0) - 21, y = j * 32 + 7 * Math.sin(i * .97); for (const o of [0, 1024]) { g.fillStyle = c[r() * 4 | 0]; g.beginPath(); g.roundRect(x + 2, y + 2 + o * (j ? 0 : 1), 38, 28, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 9, y + 5 + o * (j ? 0 : 1), 24, 4); } }
    g.fillStyle = p.line; g.fillRect(16, 0, 12, 1024); g.fillRect(484, 0, 12, 1024);
  },
  rails(g, e, p, r) { // miniera: ghiaia, traversine e binari
    g.fillStyle = '#4a3c3a'; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 1500; i++) { g.fillStyle = ['#5e4c46', '#3a2e2e', '#74605a', '#2c2324'][r() * 4 | 0]; g.beginPath(); g.arc(r() * 512, r() * 1024, 4 + r() * 8, 0, 7); g.fill(); }
    for (let j = 0; j < 16; j++) for (const x of [70, 290]) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 4, j * 64 + 22, 160, 30); g.fillStyle = ['#8a5a34', '#7a4c2a', '#96653c'][r() * 3 | 0]; g.fillRect(x - 4, j * 64 + 16, 160, 28); g.fillStyle = 'rgba(255,220,170,.25)'; g.fillRect(x - 4, j * 64 + 16, 160, 5); }
    for (const x of [96, 188, 316, 408]) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 2, 0, 18, 1024); g.fillStyle = '#b8c0cc'; g.fillRect(x, 0, 11, 1024); g.fillStyle = '#f0f6ff'; g.fillRect(x + 2, 0, 3, 1024); }
  },
  carpet(g, e, p, r) { // sala: marmo a scacchi e passatoia con bordo d'oro
    for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { g.fillStyle = (i + j) % 2 ? p.road : p.road2; g.fillRect(i * 64, j * 64, 64, 64); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(i * 64, j * 64, 64, 5); }
    g.fillStyle = p.alt; g.fillRect(136, 0, 240, 1024); for (const q of [g, e]) { q.fillStyle = q === g ? p.line : '#5a3c10'; q.fillRect(146, 0, 9, 1024); q.fillRect(357, 0, 9, 1024); } g.fillStyle = p.alt2; for (let y = 0; y < 1024; y += 128) { g.beginPath(); g.moveTo(256, y + 8); g.lineTo(316, y + 64); g.lineTo(256, y + 120); g.lineTo(196, y + 64); g.fill(); } g.fillStyle = p.line; for (let y = 0; y < 1024; y += 128) { g.beginPath(); g.moveTo(256, y + 36); g.lineTo(280, y + 64); g.lineTo(256, y + 92); g.lineTo(232, y + 64); g.fill(); }
  },
  snow(g, e, p, r) { g.fillStyle = '#eef6ff'; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 160; i++) { g.fillStyle = ['rgba(170,205,240,.35)', 'rgba(255,255,255,.8)'][r() * 2 | 0]; g.beginPath(); g.ellipse(r() * 512, r() * 1024, 14 + r() * 40, 6 + r() * 12, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(120,170,220,.45)'; for (const x of [150, 330]) g.fillRect(x, 0, 26, 1024); },
  tiles(g, e, p, r) { // lastre di pietra calda e corsie in maiolica
    for (let j = 0; j < 16; j++) for (let i = 0; i < 6; i++) { const o = j % 2 ? 42 : 0; g.fillStyle = r() < .5 ? p.road : p.road2; g.fillRect(i * 85 + o - 42, j * 64, 83, 62); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(i * 85 + o - 42, j * 64, 83, 4); }
    for (const x of [52, 428]) for (let j = 0; j < 32; j++) { g.fillStyle = '#12a594'; g.fillRect(x, j * 32, 32, 31); g.fillStyle = j % 2 ? '#ffd9a0' : '#ffffff'; g.beginPath(); g.moveTo(x + 16, j * 32 + 4); g.lineTo(x + 28, j * 32 + 16); g.lineTo(x + 16, j * 32 + 28); g.lineTo(x + 4, j * 32 + 16); g.fill(); }
    g.fillStyle = p.line; g.fillRect(24, 0, 16, 1024); g.fillRect(472, 0, 16, 1024); for (const y of [80, 592]) g.fillRect(250, y, 12, 260); e.fillStyle = '#ff5436'; e.fillRect(24, 0, 16, 1024); e.fillRect(472, 0, 16, 1024);
  },
  moss(g, e, p, r) { // lastroni irregolari, muschio che mangia i bordi
    g.fillStyle = '#6f7f45'; g.fillRect(0, 0, 512, 1024);
    for (let j = 0; j < 10; j++) { let x = -20 - r() * 40; while (x < 520) { const w = 60 + r() * 80; g.fillStyle = ['#d8b98a', '#c9a878', '#e3c99c', '#bd9c6e'][r() * 4 | 0]; g.beginPath(); g.moveTo(x + 9, j * 102.4 + 5); g.lineTo(x + w - 6, j * 102.4 + 3 + r() * 6); g.lineTo(x + w - 3, j * 102.4 + 94); g.lineTo(x + 5, j * 102.4 + 97 - r() * 6); g.fill(); g.strokeStyle = 'rgba(255,250,220,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 10, j * 102.4 + 8); g.lineTo(x + w - 8, j * 102.4 + 8); g.stroke(); if (r() < .22) { g.strokeStyle = 'rgba(110,70,40,.55)'; g.lineWidth = 5; g.beginPath(); g.arc(x + w / 2, j * 102.4 + 52, 20, 0, 5); g.stroke(); g.beginPath(); g.arc(x + w / 2, j * 102.4 + 52, 9, 2, 7); g.stroke(); } x += w; } }
    for (let i = 0; i < 260; i++) { const s = r() < .5, x = s ? r() * r() * 110 : 512 - r() * r() * 110, y = r() * 1024, q = 8 + r() * 20; g.fillStyle = ['#4f9a3c', '#6cb848', '#3d8236', '#8fd05a'][r() * 4 | 0]; for (const o of [-1024, 0, 1024]) { g.beginPath(); g.arc(x, y + o, q, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(255,250,215,.8)'; for (const y of [60, 316, 572, 828]) g.fillRect(249, y, 14, 130);
  },
  asphalt(g, e, p, r) { // asfalto bagnato, corsie laser ed esagoni
    g.fillStyle = p.road; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.22)'; g.fillRect(r() * 512, r() * 1024, 3, 3); }
    g.strokeStyle = 'rgba(120,110,190,.35)'; e.strokeStyle = 'rgba(70,50,160,.5)'; for (const c of [g, e]) { c.lineWidth = 3; for (let j = 0; j < 12; j++) for (let i = 0; i < 5; i++) { const x = 85 + i * 98 + (j % 2 ? 49 : 0), y = j * 85.33; c.beginPath(); for (let a = 0; a < 7; a++) c.lineTo(x + 44 * Math.sin(a * 1.047), y + 44 * Math.cos(a * 1.047)); c.stroke(); } }
    for (const [x, w, c] of [[14, 12, '#29f0ff'], [486, 12, '#29f0ff'], [36, 5, '#ff2fa0'], [471, 5, '#ff2fa0']]) for (const q of [g, e]) { q.fillStyle = c; q.fillRect(x, 0, w, 1024); }
    for (const q of [g, e]) { q.fillStyle = '#ffe14d'; for (const y of [40, 296, 552, 808]) q.fillRect(251, y, 10, 120); q.fillStyle = 'rgba(255,47,160,.8)'; for (const x of [128, 384]) for (const y of [190, 702]) chevron(q, x, y, 34, 30, 14); }
  },
  glass(g, e, p, r) { // sfaccettature
    const P = []; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 5; i++) P.push([i * 102.4 + (i && i < 5 ? (r() - .5) * 64 : 0), j * 102.4 + (j && j < 10 ? (r() - .5) * 64 : 0)]);
    const C = ['#4a2a63', '#5a3578', '#38194f', '#6a3f8c', '#43245c', '#7a4c9a']; e.lineWidth = 2; e.strokeStyle = 'rgba(110,220,220,.55)'; g.lineWidth = 3; g.strokeStyle = 'rgba(190,150,230,.5)';
    for (let j = 0; j < 10; j++) for (let i = 0; i < 5; i++) { const a = j * 6 + i; for (const t of [[a, a + 1, a + 6], [a + 1, a + 7, a + 6]]) { g.fillStyle = C[r() * 6 | 0]; g.beginPath(); t.forEach(q => g.lineTo(...P[q])); g.closePath(); g.fill(); g.stroke(); if (r() < .4) { e.beginPath(); t.forEach(q => e.lineTo(...P[q])); e.stroke(); } } }
    for (const q of [g, e]) { q.fillStyle = p.line; q.fillRect(20, 0, 12, 1024); q.fillRect(480, 0, 12, 1024); q.fillStyle = '#ff8fd0'; for (let y = 0; y < 1024; y += 128) { q.beginPath(); q.moveTo(256, y + 20); q.lineTo(266, y + 56); q.lineTo(256, y + 92); q.lineTo(246, y + 56); q.fill(); } }
  },
  slab(g, e, p, r) { // blocchi di castello con passatoia
    g.fillStyle = '#4d5068'; g.fillRect(0, 0, 512, 1024);
    for (let j = 0; j < 20; j++) { let x = j % 2 ? -44 : 0; while (x < 512) { const w = 74 + (r() * 3 | 0) * 9, y = j * 51.2; g.fillStyle = ['#8d8fa6', '#7e8199', '#9a9cb2', '#71748d', '#888496'][r() * 5 | 0]; g.fillRect(x + 2, y + 2, w - 4, 47); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 2, y + 2, w - 4, 4); g.fillStyle = 'rgba(20,20,50,.22)'; g.fillRect(x + 2, y + 43, w - 4, 6); x += w; } }
    for (let i = 0; i < 90; i++) { const s = r() < .5, x = s ? r() * r() * 90 : 512 - r() * r() * 90, y = 20 + r() * 984; g.fillStyle = ['#5c7a52', '#6f8e58', '#4b6a52'][r() * 3 | 0]; g.beginPath(); g.arc(x, y, 4 + r() * 12, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(150,36,60,.88)'; g.fillRect(176, 0, 160, 1024); g.fillStyle = p.line; g.fillRect(184, 0, 8, 1024); g.fillRect(320, 0, 8, 1024); for (let y = 0; y < 1024; y += 128) { g.beginPath(); g.moveTo(256, y + 26); g.lineTo(280, y + 64); g.lineTo(256, y + 102); g.lineTo(232, y + 64); g.fill(); }
    e.fillStyle = '#6a4a18'; e.fillRect(184, 0, 8, 1024); e.fillRect(320, 0, 8, 1024);
  },
  basalt(g, e, p, r) { // colonne di basalto viste dall'alto e crepe incandescenti
    g.fillStyle = '#141213'; g.fillRect(0, 0, 512, 1024); e.lineCap = g.lineCap = 'round';
    for (let j = 0; j < 14; j++) for (let i = -1; i < 7; i++) { const x = i * 88 + (j % 2 ? 44 : 0), y = j * 73.14; g.fillStyle = ['#3a3638', '#454043', '#2f2b2d', '#4e474a'][r() * 4 | 0]; g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(x + 45 * Math.sin(a * 1.047), y + 45 * Math.cos(a * 1.047)); g.fill(); if (j === 0) { g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(x + 45 * Math.sin(a * 1.047), 1024 + 45 * Math.cos(a * 1.047)); g.fill(); } }
    for (let k = 0; k < 15; k++) { let x = r() < .5 ? r() * 130 : 512 - r() * 130, y = 60 + r() * 800; const pts = [[x, y]]; for (let q = 0; q < 6; q++) pts.push([x += (r() - .5) * 74, y += 12 + r() * 20]); for (const [c, w, col] of [[g, 12, '#8a2408'], [g, 5, '#ffb020'], [e, 14, '#6a1a04'], [e, 5, '#ffa21c']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(q => c.lineTo(...q)); c.stroke(); } }
    for (const q of [g, e]) { q.fillStyle = '#ff7a1a'; q.fillRect(16, 0, 10, 1024); q.fillRect(486, 0, 10, 1024); q.fillStyle = '#ffc24a'; for (const y of [90, 346, 602, 858]) chevron(q, 256, y, 40, 34, 14); }
  },
  steel(g, e, p, r) { // pannelli da stazione
    g.fillStyle = '#8f889c'; g.fillRect(0, 0, 512, 1024);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const w = i === 1 || i === 2 ? 118 : 118; g.fillStyle = (i + j) % 3 ? p.road : p.road2; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); g.fillStyle = 'rgba(40,30,60,.14)'; g.fillRect(i * 128 + 14, j * 128 + 90, w - 18, 8); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 5); g.fillStyle = '#7d768c'; for (const [a, b] of [[12, 14], [110, 14], [12, 110], [110, 110]]) { g.beginPath(); g.arc(i * 128 + a, j * 128 + b, 4, 0, 7); g.fill(); } }
    g.fillStyle = '#2a2233'; g.fillRect(0, 0, 44, 1024); g.fillRect(468, 0, 44, 1024); g.fillStyle = '#ffb11f'; for (const x of [6, 474]) for (let y = 0; y < 1024; y += 64) { g.beginPath(); g.moveTo(x, y + 32); g.lineTo(x + 32, y); g.lineTo(x + 32, y + 28); g.lineTo(x, y + 60); g.fill(); }
    for (const q of [g, e]) { q.fillStyle = p.line; q.fillRect(46, 0, 8, 1024); q.fillRect(458, 0, 8, 1024); for (const y of [200, 456, 712, 968]) chevron(q, 256, y, 58, 46, 22); }
  }
};
function roadTex(def, rd = def.road) {
  const p = def.pal, c2 = document.createElement('canvas'); c2.width = 256; c2.height = 512; const e = c2.getContext('2d'); e.fillStyle = '#000'; e.fillRect(0, 0, 256, 512); e.scale(.5, .5);
  const map = canvasTex(512, 1024, g => (typeof rd === 'function' ? rd : ROADS[rd] || ROADS.slab)(g, e, p, rng(77))), glow = new THREE.CanvasTexture(c2); glow.colorSpace = THREE.SRGBColorSpace; glow.wrapS = glow.wrapT = THREE.RepeatWrapping; glow.anisotropy = 4; return { map, glow };
}
function altTex(p) {
  return canvasTex(256, 512, (g, w, h) => {
    if (p.alt === '#ffffff') { const q = g.createLinearGradient(0, 0, w, 0); ['#ff6ad5', '#ffd76a', '#7affc0', '#6ab8ff', '#c08aff'].forEach((c, i) => q.addColorStop(i / 4, c)); g.fillStyle = q; } else g.fillStyle = p.alt; g.fillRect(0, 0, w, h); g.fillStyle = p.alt === '#ffffff' ? 'rgba(255,255,255,.25)' : p.alt2; g.fillRect(0, 0, w, h / 2);
    g.fillStyle = 'rgba(255,255,255,.92)'; for (const y of [h * .3, h * .8]) chevron(g, w / 2, y, 66, 54, 30);
    g.fillRect(8, 0, 12, h); g.fillRect(w - 20, 0, 12, h); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(20, 0, 4, h); g.fillRect(w - 24, 0, 4, h);
  });
}

/* nastro stradale. style: come sono fatti i cordoli del tema */
const XS = [-1, -.86, -.7, -.52, 0, .52, .7, .86, 1];
/* STRATI: ordine unico di chi vince quando due superfici sono quasi alla stessa quota (polygonOffset): terreno 1 < pareti .5-1.5 < strada 0 < figlie -1 < frecce -2 < piastre e traguardo -3 < ombre -4 < segni -5.
   Unità = quattro volte il fattore, così vale anche per superfici viste di fronte */
const strato = k => ({ polygonOffset: true, polygonOffsetFactor: k, polygonOffsetUnits: k * 4 });
/* la riga i si può saltare se il fondo (centro e bordi) resta entro 1 cm dalla corda fra le vicine: altrimenti segni e strade figlie ci affonderebbero */
const dritta = (p, i, s) => { const N = p.N, a = (i + N - 1) % N, b = (i + 1) % N, u = p.U[i], w = p.hwAt(s); let e = 0; for (const x of [-w, 0, w]) e = Math.max(e, Math.abs((p.P[a].x + p.R[a].x * x + p.P[b].x + p.R[b].x * x) / 2 - p.P[i].x - p.R[i].x * x) * Math.abs(u.x) + Math.abs(((p.P[a].y + p.R[a].y * x + p.P[b].y + p.R[b].y * x) / 2 - p.P[i].y - p.R[i].y * x) * u.y)); return e < .01; };
function ribbon(path, add, pal, style, cuts) { // cuts(i) -> stile diverso per tratto {road,curb,trim,trim2}
  const isMain = path.kind === 'main', st0 = style; let trim = new THREE.Color(pal.trim), trim2 = new THREE.Color(pal.trim2); const body = new THREE.Color(pal.body), belly = new THREE.Color(pal.belly || pal.trim), alt = new THREE.Color(pal.alt === '#ffffff' ? 0xffe27a : pal.alt);
  const total = path.closed ? path.N : path.N - 1, CH = isMain ? (cuts ? 170 : 150) : 1e9, th = isMain ? 1.9 : .9, vk = isMain ? Math.round(path.len / 24) / path.len : 1 / 14, H = isMain ? 1 : .5, nx = isMain ? XS : [-1, 0, 1], X = nx.length;
  for (let st = 0, end = 0; st < total; st = end) {
    end = Math.min(total, st + CH); let cut = null; if (cuts) { cut = cuts(st); for (let q = st + 1; q < end; q++) if (cuts(q) !== cut) { end = q; break; } style = cut && cut.curb ? { ...st0, ...cut.curb } : st0; trim = new THREE.Color(cut && cut.trim != null ? cut.trim : pal.trim); trim2 = new THREE.Color(cut && cut.trim2 != null ? cut.trim2 : pal.trim2); }
    const top = { p: [], n: [], uv: [], i: [] }, bd = new Geo(), rows = []; let prev = false;
    for (let q = st; q <= end; q++) {
      const i = path.closed ? q % path.N : q, s = q * path.ds, S0 = i * path.ds;
      if (path.gaps.length && path.hole(S0 + .01) && path.hole(S0 - 2.1) || path.zones.length && path.bare(S0)) { prev = false; continue; }
      if (cuts && q % 2 && q !== st && q !== end && Math.abs(path.K[i]) < .011 && dritta(path, i, S0) && prev && !path.pipes.length && !path.loops.length && !(path.zones.length && (path.bare(S0 + 2.1) || path.bare(S0 - 2.1))) && !path.edge[0][i] && !path.edge[1][i] && !(path.gaps.length && (path.hole(S0 + 4) || path.hole(S0 - 4)))) continue;
      const P = path.P[i], R = path.R[i], U = path.U[i], hw = hwAt(path, S0), pk = path.pipes.length ? path.pipeAt(S0) : 0, py = x => pk ? path.pipeY(S0, x) : 0;
      const sk = path.sink && path.sink[i] ? .16 : isMain ? 0 : -.02 * (path.parent.kids.indexOf(path) % 3), // due figlie che si toccano non stanno mai alla stessa quota
        pt = (o, x, y) => { y -= sk; o.push(P.x + R.x * x + U.x * y, P.y + R.y * x + U.y * y, P.z + R.z * x + U.z * y); }, b0 = top.p.length / 3;
      for (const f of nx) { const x = f * hw, sl = pk ? -(py(x + .2) - py(x - .2)) / .4 : 0, l = 1 / Math.hypot(1, sl); pt(top.p, x, py(x)); top.n.push((U.x + R.x * sl) * l, (U.y + R.y * sl) * l, (U.z + R.z * sl) * l); top.uv.push((x + hw) / (2 * hw), s * vk); }
      rows.push(b0 / X, prev ? 1 : 0);
      if (prev) for (let o = 0; o < X - 1; o++) { const a = b0 - X + o, c = b0 + o; top.i.push(a, a + 1, c, a + 1, c + 1, c); }
      const lipL = py(-hw), lipR = py(hw), bump = style.wave ? .5 + .5 * Math.abs(Math.sin(q * 1.9)) : 1, hl = path.edge[0][i] ? .03 : (isMain ? style.h : .5) * bump, hr = path.edge[1][i] ? .03 : (isMain ? style.h : .5) * bump, ec = isMain ? (Math.floor(q / style.n) % 2 ? trim : trim2) : (Math.floor(q / 3) % 2 ? alt : trim2), gl = isMain ? style.g : .7, bw = hw + .9, bl = path.edge[0][i] === 2 ? hw + .23 : bw, br = path.edge[1][i] === 2 ? hw + .23 : bw;
      const seg = [
        [-hw, lipL, -hw - .22, lipL + hl, 1, .3, ec, gl], [-hw - .22, lipL + hl, -bl, lipL + hl, 0, 1, ec, gl * 1.2], [-bl, lipL + hl, -bl, -.6, -1, 0, body, 0], [-bl, -.6, -hw * .45, -th, -.6, -1, body, .05],
        [-hw * .45, -th, hw * .45, -th, 0, -1, belly, .3],
        [hw * .45, -th, br, -.6, .6, -1, body, .05], [br, -.6, br, lipR + hr, 1, 0, body, 0], [br, lipR + hr, hw + .22, lipR + hr, 0, 1, ec, gl * 1.2], [hw + .22, lipR + hr, hw, lipR, -1, .3, ec, gl]];
      const g0 = bd.p.length / 3;
      for (const [x1, y1, x2, y2, a, b, c, g] of seg) for (let z = 0; z < 2; z++) { pt(bd.p, z ? x2 : x1, z ? y2 : y1); bd.n.push(R.x * a + U.x * b, R.y * a + U.y * b, R.z * a + U.z * b); bd.c.push(c.r, c.g, c.b); bd.g.push(g); bd.b.push(0, 0, 0, 0); }
      if (prev) for (let e = 0; e < 9; e++) { const a = g0 - 18 + e * 2, c = g0 + e * 2; bd.i.push(a, c, a + 1, a + 1, c, c + 1); }
      prev = true;
    }
    if (top.i.length) add(decalGeo(top), bd, { cut, a: st * path.ds, b: end * path.ds, rows, X });
  }
}
/* rail: tubo spesso e luminoso, invito a terra, staffe verso la pista */
function railGeo(path, g, pal) {
  const nt = path.net || path.def || {}, c1 = new THREE.Color(nt.c != null ? nt.c : 0xffffff), c2 = new THREE.Color(nt.c2 != null ? nt.c2 : pal.alt === '#ffffff' ? 0xffe14d : 0xffcf2e), S = 7, F = newFrame(), n = new V3();
  for (let i = 0; i < path.N; i++) {
    const P = path.P[i], R = path.R[i], U = path.U[i], c = i % 8 < 4 ? c1 : c2, b = g.p.length / 3, rr = (nt.r || .3) * (i < 3 ? .5 + i * .2 : 1);
    for (let j = 0; j < S; j++) { const a = j / S * 6.283; n.set(0, 0, 0).addScaledVector(R, Math.cos(a)).addScaledVector(U, Math.sin(a)); g.p.push(P.x + n.x * rr - U.x * .16, P.y + n.y * rr - U.y * .16, P.z + n.z * rr - U.z * .16); g.n.push(n.x, n.y, n.z); g.c.push(c.r, c.g, c.b); g.g.push(1); g.b.push(0, 0, 0, 0); if (i) { const a0 = b - S + j, a1 = b - S + (j + 1) % S; g.i.push(a0, a1, b + j, a1, b + (j + 1) % S, b + j); } }
  }
  if (path.net) return;
  const m = new THREE.Matrix4(), A = new V3(), B = new V3(), X = new V3(), Z = new V3(), body = pal.body, beam = (a, b, w, col, gl) => { X.subVectors(b, a); const l = X.length(); if (l < .3) return; X.divideScalar(l); Z.crossVectors(X, F.t).normalize(); m.makeBasis(Z, X, F.t).setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); g.addM(gB(w, l, w), col, m, gl); };
  for (let s = 18; s < path.len - 12; s += 12) { path.at(s, F); A.copy(F.p).addScaledVector(F.u, -.35); path.parent.at(path.s0 + (path.s1 - path.s0) * s / path.len, F); const sd = Math.sign(path.x0), lx = B.subVectors(A, F.p).dot(F.r); if (Math.abs(lx) < path.parent.hwAt(path.s0 + (path.s1 - path.s0) * s / path.len) + .5) { B.copy(F.p).addScaledVector(F.r, lx); beam(A, B, .3, body, 0); continue; } B.copy(F.p).addScaledVector(F.r, sd * (path.parent.hwAt(path.s0 + (path.s1 - path.s0) * s / path.len) + .7)).addScaledVector(F.u, -.7); beam(A, B, .34, body, 0); }
}
/* foglio appoggiato sulla pista: pad, traguardo, rampe */
function decal(path, s, x, w, l, hf, out, steps = 6, x0 = x) {
  const F = newFrame(), b = out.p.length / 3, C = path.pipes.length ? 6 : 2, T = [0]; for (let k = Math.floor((s - l) / path.ds) + 1; k * path.ds < s - .05; k++) { const t = (k * path.ds - s + l) / l; if (t > .02) T.push(t); } T.push(1); steps = T.length - 1; // stesse righe della strada: il segno la segue su dossi e curve senza affondare
  for (let i = 0; i <= steps; i++) for (let j = 0; j <= C; j++) { const S = s - l + l * T[i]; path.at(S, F); const px = lerp(x0, x, T[i]) + (j / C - .5) * w, y = hf(T[i]) + path.pipeY(S, px); out.p.push(F.p.x + F.r.x * px + F.u.x * y, F.p.y + F.r.y * px + F.u.y * y, F.p.z + F.r.z * px + F.u.z * y); out.n.push(F.u.x, F.u.y, F.u.z); out.uv.push(j / C, T[i] * (l / w) * (out.rep || 1)); }
  for (let i = 0; i < steps; i++) for (let j = 0; j < C; j++) { const a = b + i * (C + 1) + j, c = a + C + 1; out.i.push(a, a + 1, c, a + 1, c + 1, c); }
}
const decalGeo = d => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2)); g.setIndex(d.i); return g; };
const newDecal = () => ({ p: [], n: [], uv: [], i: [] });
const _z = new V3();
function basis(m, F, x, h, sc = 1) { // matrice di un oggetto in coordinate pista (davanti = -Z)
  _z.copy(F.t).negate(); m.makeBasis(F.r, F.u, _z); if (sc !== 1) m.scale(_sc.set(sc, sc, sc));
  m.setPosition(F.p.x + F.r.x * x + F.u.x * h, F.p.y + F.r.y * x + F.u.y * h, F.p.z + F.r.z * x + F.u.z * h); return m;
}
const _sc = new V3();
/* kicker, cassoni e muretti (stesse misure di path.ground) con spigoli luminosi */
function propGeo(path, q, g, pal) {
  const F = newFrame(), n = q.k === 'ledge' ? Math.ceil(q.len / 6) : q.k === 'box' ? 7 + Math.ceil(q.len / 6) : 8, w = q.hw, f = q.k === 'ledge' ? .06 : .7, body = new THREE.Color(q.k === 'kicker' ? 0xffcf2e : q.k === 'box' ? 0x2f3550 : pal.trim2), side = new THREE.Color(q.k === 'ledge' ? pal.body : 0x20243a), edge = new THREE.Color(q.k === 'kicker' ? 0xff4a2a : q.k === 'box' ? 0x35f0d0 : 0xffcf2e), st = new THREE.Color(0x1c2233);
  const v = (o, x, y) => o.push(F.p.x + F.r.x * x + F.u.x * y, F.p.y + F.r.y * x + F.u.y * y, F.p.z + F.r.z * x + F.u.z * y);
  let b0 = -1;
  for (let i = 0; i <= n; i++) {
    const e = i / n, d = e * q.len; path.at(q.s - q.len + d, F); const base = path.pipeY(q.s - q.len + d, q.x), k = q.up ? Math.min(1, d / q.up) : 1, h = base + (q.k === 'kicker' ? q.h * k * k : q.k === 'box' ? q.h * smooth(k) : q.h) + .03, X = q.x, c = q.k === 'kicker' && i % 2 ? st : body;
    const L = [[X - w - f, base, side, 0, -1, .4], [X - w, h, side, 0, -1, .4], [X - w, h, edge, 1.1, 0, 1], [X - w + .22, h + .02, edge, 1.1, 0, 1], [X - w + .22, h + .02, c, .12, 0, 1], [X + w - .22, h + .02, c, .12, 0, 1], [X + w - .22, h + .02, edge, 1.1, 0, 1], [X + w, h, edge, 1.1, 0, 1], [X + w, h, side, 0, 1, .4], [X + w + f, base, side, 0, 1, .4]], a = g.p.length / 3;
    for (const [x, y, cc, gl, nx, ny] of L) { v(g.p, x, y); g.n.push(F.r.x * nx + F.u.x * ny, F.r.y * nx + F.u.y * ny, F.r.z * nx + F.u.z * ny); g.c.push(cc.r, cc.g, cc.b); g.g.push(gl); g.b.push(0, 0, 0, 0); }
    if (b0 >= 0) for (let j = 0; j < 10; j += 2) { const p = b0 + j, r = a + j; g.i.push(p, p + 1, r, p + 1, r + 1, r); }
    if (i === 0 || i === n) { // tappo davanti e dietro, con labbro luminoso
      const t = i ? 1 : -1, z = g.p.length / 3; for (const [x, y, cc, gl] of [[X - w - f, base, side, 0], [X + w + f, base, side, 0], [X + w, h - .18, side, 0], [X - w, h - .18, side, 0], [X - w, h - .18, edge, 1.2], [X + w, h - .18, edge, 1.2], [X + w, h + .03, edge, 1.2], [X - w, h + .03, edge, 1.2]]) { v(g.p, x, y); g.n.push(F.t.x * t, F.t.y * t, F.t.z * t); g.c.push(cc.r, cc.g, cc.b); g.g.push(gl); g.b.push(0, 0, 0, 0); } if (i || q.k === 'ledge') for (const o of [0, 4]) g.i.push(z + o, z + o + 1, z + o + 2, z + o, z + o + 2, z + o + 3);
    }
    b0 = a;
  }
}

/* ---------- mondo ---------- */
const NOISE = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
const FOGF = 'uniform vec3 uFog,uSunC,uSun,uFR;uniform float uFY;vec3 haze(vec3 c,vec3 w){vec3 d=w-cameraPosition;float z=length(d);d/=z;float f=smoothstep(uFR.x,uFR.y,z);f=max(f,clamp((uFY-w.y)/60.,0.,1.)*smoothstep(30.,340.,z)*.85*uFR.z);return mix(c,mix(uFog,uSunC,pow(max(dot(d,uSun),0.),5.)*.5*uFR.z),f);}';
/* trame disegnate nello shader in coordinate mondo: niente texture, stessa scala ovunque. wc = piano, dc = colore */
const PAT = {
  stone: 'float r=floor(wc.y/1.3);vec2 q=vec2(wc.x/2.5+mod(r,2.)*.5+h2(vec2(r,1.))*.3,wc.y/1.3);vec2 f=fract(q);float h=h2(floor(q)+3.);float e=min(min(f.x,1.-f.x)*2.5,min(f.y,1.-f.y)*1.3);dc*=mix(1.,(.84+.28*h)*(.94+.12*ns(wc*3.)),fd);dc*=1.-.42*smoothstep(.09,.03,e)*fd;dc*=1.+.14*smoothstep(.72,.82,f.y)*fd;',
  brick: 'float r=floor(wc.y/.55);vec2 q=vec2(wc.x/1.3+mod(r,2.)*.5,wc.y/.55);vec2 f=fract(q);float h=h2(floor(q));float e=min(min(f.x,1.-f.x)*1.3,min(f.y,1.-f.y)*.55);dc*=mix(1.,.78+.4*h,fd);dc=mix(dc,dc*.55+.08,smoothstep(.06,.02,e)*fd);',
  wood: 'float r=floor(wc.x/.7);float h=h2(vec2(r,floor(wc.y/5.+h2(vec2(r,2.))*4.)));float f=fract(wc.x/.7);dc*=mix(1.,.8+.34*h,fd);dc*=1.-.5*smoothstep(.09,.03,min(f,1.-f))*fd;dc*=1.-.16*step(.62,ns(vec2(wc.x*7.,wc.y*.5+h*9.)))*fd;',
  plank: 'float r=floor(wc.y/.7);float h=h2(vec2(r,floor(wc.x/5.+h2(vec2(r,2.))*4.)));float f=fract(wc.y/.7);dc*=mix(1.,.8+.34*h,fd);dc*=1.-.5*smoothstep(.09,.03,min(f,1.-f))*fd;dc*=1.-.16*step(.62,ns(vec2(wc.y*7.,wc.x*.5+h*9.)))*fd;',
  rock: 'float n=ns(wc*.22)*.6+ns(wc*.8+5.)*.4;float st=ns(vec2(wc.x*.12,vW.y*.55+n*2.));dc*=.8+.2*smoothstep(.35,.42,st)+.16*smoothstep(.62,.68,st);dc*=1.-.22*smoothstep(.05,.0,abs(ns(wc*.45+9.)-.5))*fd;dc*=1.+.12*step(.72,ns(wc*vec2(2.6,1.1)))*fd;',
  sand: 'float n=ns(wc*.1);float rp=sin((wc.y+n*9.)*1.5+ns(wc*.5)*3.);dc*=1.+.06*smoothstep(.2,.6,rp)*fd-.05*smoothstep(-.4,-.8,rp)*fd;dc*=.93+.13*step(.5,n)+.05*step(.9,h2(floor(wc*5.)))*fd;',
  grass: 'float n=ns(wc*.09)*.6+ns(wc*.31+4.)*.4;dc*=.86+.14*smoothstep(.4,.46,n)+.13*smoothstep(.6,.66,n);float bl=step(.7,ns(wc*vec2(5.,1.6)))*fd;dc*=1.+.13*bl-.1*step(.74,ns(wc*vec2(1.7,5.)+7.))*fd;',
  snow: 'float n=ns(wc*.12)*.6+ns(wc*.5)*.4;dc=mix(dc,dc*vec3(.82,.9,1.06),smoothstep(.5,.56,n)*.6);dc+=.25*step(.985,h2(floor(wc*4.)))*fd;',
  metal: 'vec2 q=wc/3.;vec2 f=fract(q);float h=h2(floor(q));float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*3.;dc*=mix(1.,.88+.2*h,fd);dc*=1.-.5*smoothstep(.07,.03,e)*fd;vec2 rv=abs(f-.5)*3.-1.25;dc*=1.-.35*smoothstep(.09,.05,length(rv))*fd;dc*=1.+.1*step(.55,fract((wc.x+wc.y)*.2));',
  roof: 'float r=floor(wc.y/.8);vec2 f=vec2(fract(wc.x/.9+mod(r,2.)*.5)-.5,fract(wc.y/.8));float h=h2(vec2(floor(wc.x/.9+mod(r,2.)*.5),r));float sc=length(vec2(f.x*.9,(f.y-.1)*.55));dc*=mix(1.,.82+.3*h,fd);dc*=1.-.4*smoothstep(.36,.44,sc)*fd;',
  plaster: 'float n=ns(wc*.35)*.7+ns(wc*1.4)*.3;dc*=.92+.1*smoothstep(.42,.5,n)+.05*smoothstep(.66,.7,n);dc=mix(dc,dc*vec3(.8,.62,.5),step(.8,ns(wc*.5+20.))*.5*fd);',
  marble: 'float n=ns(wc*.3)*2.+ns(wc*1.1);float v=abs(sin(wc.x*.35+wc.y*.2+n*2.4));dc*=1.-.2*smoothstep(.1,.0,v)*fd;vec2 f=fract(wc/4.);dc*=1.-.25*smoothstep(.015,.006,min(min(f.x,1.-f.x),min(f.y,1.-f.y)))*fd;',
  coral: 'float n=ns(wc*1.3);dc*=.85+.25*step(.5,n);dc*=1.-.25*smoothstep(.3,.2,length(fract(wc*1.1)-.5))*fd;',
  ice: 'float n=abs(ns(wc*.3)-.5);dc=mix(dc,vec3(1.),smoothstep(.03,.0,n)*.6*fd);dc*=.9+.18*step(.5,ns(wc*.16+3.));',
  crystal: 'float n=ns(vec2(wc.x*.7+wc.y*.5,wc.y*.3));dc*=.75+.35*smoothstep(.3,.7,n);totalG+=.12*step(.6,ns(vec2(wc.x*1.4-wc.y,uT*.4)));',
  plain: ''
};
const INST = '#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\n';
/* parti animate (Geo.add {an,pv,ph,sp,am}); gira sul tempo di gara */
const PARTS = 'if(aA.x>.5){float k=aA.x,w=uR*aA.z*6.2832+aA.y*6.2832+sd*AS;vec3 l=transformed-aP;float an=k<3.5?w:k<5.5?sin(w)*aA.w:k<6.5?sin(w+l.z*.6)*aA.w:0.;float cs=cos(an),sn=sin(an);if(k<1.5||(k>3.5&&k<4.5))l.yz=mat2(cs,sn,-sn,cs)*l.yz;else if(k<2.5||(k>5.5&&k<6.5))l.xz=mat2(cs,sn,-sn,cs)*l.xz;else if(k<3.5)l.xy=mat2(cs,sn,-sn,cs)*l.xy;else if(k<5.5)l.xy=mat2(cs,sign(l.x+1e-4)*sn,-sign(l.x+1e-4)*sn,cs)*l.xy;else if(k<7.5)l.y+=abs(sin(w*.5))*aA.w;else l*=1.+sin(w)*aA.w;transformed=l+aP;}';
/* animazioni nel vertex shader: niente lavoro per fotogramma sulla CPU */
const ANIM = {
  spin: 'float an=uT*(.35+sd*.5);float cs=cos(an),sn=sin(an);transformed.xy=mat2(cs,sn,-sn,cs)*transformed.xy;',
  turn: 'float an=uT*.25+sd*6.;float cs=cos(an),sn=sin(an);transformed.xz=mat2(cs,sn,-sn,cs)*transformed.xz;transformed.y+=sin(uT*.8+sd*30.)*.12;',
  flag: 'float wv=-min(transformed.y,0.);transformed.z+=sin(uT*3.2+transformed.y*1.4+transformed.x*.8+sd*20.)*.16*wv;transformed.x+=sin(uT*2.1+transformed.y+sd*9.)*.05*wv;',
  bob: 'transformed.y+=sin(uT*.7+sd*40.)*.14;',
  jump: 'transformed.y+=abs(sin(uT*(4.5+sd*3.)+sd*30.))*.55*step(.18,sd);',
  flame: 'float fk=max(transformed.y,0.);transformed.y*=1.+.28*sin(uT*17.+sd*50.);transformed.x+=sin(uT*11.+sd*30.+fk*3.)*.16*fk;',
  flap: 'transformed.y+=abs(transformed.x)*sin(uT*7.+sd*40.)*.55;',
  wind: 'float wv0=max(transformed.y,0.);float wp=uT*1.5+iO.x*.06+iO.z*.04;transformed.x+=sin(wp+sd*3.)*.0016*wv0*wv0;transformed.z+=cos(wp*.8+sd*5.)*.0011*wv0*wv0;float wl=length(transformed.xz);transformed.y+=sin(uT*3.7+transformed.x*1.7+transformed.z*1.3+sd*20.)*.035*smoothstep(.6,3.,wl)*wl;',
  float: 'transformed.y+=wv(iO.xz,uR)*WAMP;transformed.x+=sin(uT*1.1+sd*9.)*.07*transformed.y;',
  swim: 'float sw=uT*(5.+sd*4.)+sd*30.;transformed.x+=sin(sw+transformed.z*2.2)*.16*smoothstep(.6,-1.2,transformed.z);',
  sway: 'float wv=max(transformed.y,0.);transformed.x+=sin(uT*1.6+sd*30.)*.035*wv*wv;'
};

function buildWorld(track) { const g = worldGen(track); let q; do q = g.next(); while (!q.done); return q.value; }
/* costruzione a fette: non blocca lo schermo; onP(0..1) */
function buildWorldAsync(track, onP) { return new Promise((ok, no) => { const g = worldGen(track), go = () => { try { const t = performance.now(); let q; do q = g.next(); while (!q.done && performance.now() - t < 24); if (q.done) { if (onP) onP(1); ok(q.value); } else { if (onP) onP(q.value || 0); setTimeout(go, 0); } } catch (e) { no(e); } }; go(); }); }
function* worldGen(track) {
  const cus = track.def.scene === 'custom';
  const { def, main } = track, p = def.pal, G = new THREE.Group(), rnd = rng(def.pts.length * 977 + 5), C = h => new THREE.Color(h), sk = def.sky, L = main.len;
  const sun = new V3(...def.sunDir).normalize(), seaY = def.seaY, uT = { value: 0 }, ftop = seaY + 34;
  const U = { uT, uFog: { value: C(p.fog) }, uSunC: { value: C(p.sun).lerp(C(p.hor), .4) }, uSun: { value: sun }, uFY: { value: def.fogY != null ? def.fogY : ftop }, uFR: { value: new V3(def.fogNear || 150, def.fogFar || 1300, def.fogH != null ? def.fogH : 1) }, uR: { value: 0 }, uLC: { value: new THREE.Color() }, uCau: { value: 0 }, uSk: { value: 1 }, uRim: { value: C(p.rim) }, uMid: { value: C(p.mid).lerp(C(p.hor), .45) } };
  const W = { group: G, spin: [], uni: U, fogMul: 1 }; U.t = uT;
  const dl = new THREE.DirectionalLight(p.light, def.scene === 'neon' ? 1.5 : def.sunI || 2.3); dl.position.set(sun.x * .7, .85, sun.z * .7); G.add(dl);
  const hl = new THREE.HemisphereLight(p.hemi, p.ground, def.hemiI || (cus ? 1.7 : 1.9)); G.add(hl);

  /* materiale di tutto il mondo: Lambert + bagliore + luce di contorno + foschia in quota e verso il sole */
  const mats = {}, wmat = (o = {}) => {
    const { m: om, ...ok } = o, key = 'w' + JSON.stringify(ok), pk = 'w' + JSON.stringify({ ...ok, po: undefined }); if (mats[key]) return mats[key];
    const m = new THREE.MeshLambertMaterial({ vertexColors: !o.road, side: o.road || o.front ? THREE.FrontSide : THREE.DoubleSide, ...(o.po ? strato(o.po) : null), ...om }), an = o.anim === 'parts' ? PARTS.replace('AS', o.sync ? '0.' : '6.28') : (ANIM[o.anim] || '').replace('WAMP', (o.amp == null ? .8 : o.amp).toFixed(2)), pat = o.pat && PAT[o.pat];
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (o.road ? '' : 'attribute float glow;') + (o.anim === 'parts' ? 'attribute vec4 aA;attribute vec3 aP;' : '') + 'varying float vGlow;varying vec3 vW;uniform float uT,uR;' + (o.anim === 'float' ? WAVE : ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=' + (o.road ? '0.' : 'glow') + ';vec3 iO=vec3(0.);\n#ifdef USE_INSTANCING\niO=instanceMatrix[3].xyz;\n#endif\nfloat sd=fract(sin(dot(iO.xz,vec2(12.98,78.23)))*437.5);' + an)
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 q=vec4(transformed,1.);\n' + INST + 'vW=(modelMatrix*q).xyz;');
      let em = '#include <emissivemap_fragment>\nfloat rm=1.-abs(dot(normal,normalize(vViewPosition)));';
      if (o.road) em += 'float pl=fract(vMapUv.y*.5-uT*.8);totalEmissiveRadiance*=.75+1.5*pow(pl,7.);float gz=pow(rm,3.);' + ((o.wet || def.road) === 'asphalt' ? 'float pd=smoothstep(.42,.6,ns(vW.xz*.11));vec3 nc=mix(vec3(.02,.55,.75),vec3(.8,.06,.42),smoothstep(.35,.65,ns(vW.xz*.035+7.)));totalEmissiveRadiance+=nc*gz*(.25+pd*1.1)*(.6+.6*ns(vec2(vW.x*.6+vW.z*.6,uT*3.)));' : '');
      else em += (o.win ? 'vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));float zz=length(vW-cameraPosition);if(abs(gn.y)<.5&&vGlow<.05){vec2 wc=vec2(abs(gn.x)>abs(gn.z)?vW.z:vW.x,vW.y)/vec2(' + o.win[0] + ');vec2 f=fract(wc);float h=h2(floor(wc));float on=step(.2,f.x)*step(f.x,.8)*step(.22,f.y)*step(f.y,.78);on=mix(on,.35,smoothstep(160.,480.,zz));float lit=step(' + o.win[1] + ',h);vec3 lc=h>.93?vec3(' + o.win[4] + '):mix(vec3(' + o.win[2] + '),vec3(' + o.win[3] + '),fract(h*37.));diffuseColor.rgb*=1.-.4*on;totalEmissiveRadiance+=lc*on*lit;}' : '') + (pat ? 'if(vGlow<.05){vec3 pn=abs(normalize(cross(dFdx(vW),dFdy(vW))));vec2 wc=pn.y>.62?vW.xz:(pn.x>pn.z?vW.zy:vW.xy);float fd=smoothstep(190.,60.,length(vW-cameraPosition)),totalG=0.;vec3 dc=diffuseColor.rgb;' + pat + 'diffuseColor.rgb=dc;totalEmissiveRadiance+=dc*totalG;}' : '') + 'totalEmissiveRadiance+=diffuseColor.rgb*max(vGlow,0.)+uRim*pow(rm,3.5)*' + (def.scene === 'neon' ? '.5' : cus ? '.3*uFR.z' : '.32') + ';';
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;varying vec3 vW;uniform float uT,uCau;uniform vec3 uRim,uMid,uLC;' + NOISE + FOGF)
        .replace('#include <emissivemap_fragment>', em)
        .replace('#include <opaque_fragment>', (o.road && (o.gloss || def.gloss) ? 'outgoingLight=mix(outgoingLight,uMid,pow(rm,4.)*' + (o.gloss || def.gloss).toFixed(2) + ');' : '') + 'outgoingLight=haze(outgoingLight,vW);\n#include <opaque_fragment>').replace('#include <fog_fragment>', '');
      /* luce a gradini: ombra, mezzatinta, luce; vGlow negativo = ombra di contatto */
      if (cus) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float al=max(dot(diffuseColor.rgb,vec3(.333)),1e-3);float tt=dot(reflectedLight.directDiffuse,vec3(.333))/al/max(dot(uLC,vec3(.333)),1e-3);float cl=.5*smoothstep(.04,.13,tt)+.5*smoothstep(.42,.54,tt);reflectedLight.directDiffuse=diffuseColor.rgb*uLC*cl;float ao=1.+min(vGlow,0.);reflectedLight.directDiffuse*=ao;reflectedLight.indirectDiffuse*=ao;if(uCau>.01){vec2 cq=vW.xz*.34+vW.y*.21;float ca=abs(ns(cq+uT*.35)-ns(cq*1.3-uT*.28+5.));reflectedLight.indirectDiffuse+=mix(diffuseColor.rgb,vec3(.5,.9,1.),.5)*smoothstep(.11,.0,ca)*uCau*.38;}}');
    };
    m.customProgramCacheKey = () => pk + def.id; return mats[key] = m;
  };
  const smat = (frag, u, { vx = '', vh = '', ...o } = {}) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, ...o, uniforms: { ...U, ...u, uOp: { value: 1 } }, vertexShader: 'varying vec2 vU;varying vec3 vW,vN;varying vec3 vC;uniform float uT,uR;' + vh + 'void main(){vU=uv;vC=vec3(1.);vec4 q=vec4(position,1.);vec3 nn=normal;\n' + vx + '\n' + INST + '#ifdef USE_INSTANCING\nnn=mat3(instanceMatrix)*nn;\n#endif\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#endif\nq=modelMatrix*q;vW=q.xyz;vN=normalize(mat3(modelMatrix)*nn);gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'varying vec2 vU;varying vec3 vW,vN,vC;uniform float uT;' + Object.keys(u).map(k => 'uniform ' + (u[k].value.isTexture ? 'sampler2D ' : u[k].value.isColor || u[k].value.isVector3 ? 'vec3 ' : u[k].value.isVector4 ? 'vec4 ' : u[k].value.isVector2 ? 'vec2 ' : 'float ') + k + ';').join('') + NOISE + FOGF + 'uniform float uOp;void main(){' + frag + '\ngl_FragColor.a*=uOp;\n#include <colorspace_fragment>\n}' });

  /* ---- cielo ---- */
  const sky = new THREE.Group(); G.add(sky); W.sky = sky;
  const ridge = { 1: 'float rg=.035+.045*abs(sin(az*3.+1.))+.03*abs(sin(az*7.+2.))+.014*abs(sin(az*17.))+.006*sin(az*43.);float r2=.02+.03*abs(sin(az*5.+4.))+.018*abs(sin(az*13.+1.))+.004*sin(az*61.);q=mix(q,mix(c,rc,.5),smoothstep(rg+.003,rg-.003,y));q=mix(q,mix(c,rc,.85),smoothstep(r2+.002,r2-.002,y));', 2: 'float ca=floor(az*28.);float hh=h2(vec2(ca,3.));float rg=.03+.13*hh*hh;float cb=floor(az*57.);float r2=.015+.07*h2(vec2(cb,9.));float bi=step(y,rg);vec2 wn=vec2(az*420.,y*330.);float wi=step(.72,h2(floor(wn)))*step(.3,fract(wn.x))*step(.35,fract(wn.y));q=mix(q,mix(c,rc,.62)+wi*vec3(.5,.35,.8)*.6,bi*step(-.02,y));q=mix(q,rc+wi*vec3(.1,.7,.9)*.8,step(y,r2)*step(-.02,y));' }[sk.ridge] || '';
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1900, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uT, uFog: U.uFog, uSk: U.uSk, a: { value: C(p.top) }, b: { value: C(p.mid) }, c: { value: C(p.hor) }, s: { value: C(p.sun) }, d: { value: sun }, rc: { value: C(sk.ridgeC || p.mid) }, n1: { value: C(p.planet1) }, n2: { value: C(p.planet2) } },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NOISE + 'uniform vec3 a,b,c,s,d,rc,n1,n2,uFog;uniform float uT,uSk;varying vec3 v;void main(){vec3 n=normalize(v);float y=n.y,az=atan(n.x,n.z);vec3 q=mix(c,b,smoothstep(-.03,.24,y));q=mix(q,a,smoothstep(.16,.8,y));float m=max(dot(n,d),0.);'
      + (sk.neb ? 'vec2 nb=n.xy*2.6+n.z*vec2(1.7,-2.1);float w1=ns(nb+ns(nb*2.)*1.4),w2=ns(nb*1.7+9.);q+=(n1*pow(w1,3.)*.9+n2*pow(w2,3.)*.7)*' + sk.neb.toFixed(1) + '*(.35+.65*smoothstep(.5,.9,ns(nb*5.)));' : '')
      + (sk.stars ? 'vec3 g=n*95.;vec3 fl=floor(g);float r=h2(fl.xy+fl.z*17.3);q+=' + sk.stars.toFixed(1) + '*step(.988,r)*smoothstep(.42,.05,length(fract(g)-.5))*(.6+.4*sin(uT*3.+r*900.))*smoothstep(-.05,.2,y+' + (sk.neb ? '1.' : '0.') + ');' : '')
      + (sk.aur ? 'if(y>.02){vec2 pa=n.xz/(y+.3);float cu=0.;for(int i=0;i<2;i++){float fi=float(i);float ln=pa.x*.9+.55*sin(pa.y*1.3+uT*.12+fi*2.)+.2*sin(pa.y*3.7-uT*.2)+fi*1.1-.5;cu+=exp(-abs(ln)*(ln>0.?2.6:15.))*(.45+.55*ns(vec2(pa.y*13.,uT*.5+fi*5.)));}q+=mix(vec3(.15,1.,.7),vec3(.75,.3,1.),smoothstep(.1,.6,y))*cu*smoothstep(.02,.2,y)*.55;}' : '')
      + 'q+=s*(smoothstep(.9988,.9993,m)*' + (sk.stars ? '.0' : '1.2') + '+pow(m,60.)*.32+pow(m,6.)*.17);'
      + (sk.cloud ? 'if(y>.01){vec2 cp=n.xz/(y+.13);vec2 o=cp*1.15+uT*.012;float k=ns(o)*.55+ns(o*2.3+4.)*.3+ns(o*5.1)*.15;float k2=ns(o+d.xz*.22)*.55+ns((o+d.xz*.22)*2.3+4.)*.3;float cl=smoothstep(.47,.62,k)*smoothstep(.02,.16,y)*' + Math.min(1, sk.cloud).toFixed(2) + ';vec3 lc=mix(mix(b,a,.25),mix(c,s,.45),smoothstep(.12,-.1,k2-k+.06));q=mix(q,lc,cl*.85);}' : '')
      + ridge + 'gl_FragColor=vec4(mix(uFog,q,uSk),1.);\n#include <colorspace_fragment>\n}'
  })); dome.renderOrder = -10; dome.frustumCulled = false; sky.add(dome);
  for (const q of def.planets) {
    const pd = new V3(...q.d).normalize().multiplyScalar(1500), pl = new THREE.Mesh(new THREE.SphereGeometry(q.r, 36, 24), new THREE.ShaderMaterial({
      blending: THREE.CustomBlending, depthWrite: false, depthTest: false, uniforms: { a: { value: C(q.a || p.planet1) }, b: { value: C(q.b || p.planet2) }, c: { value: C(p.mid) }, d: { value: q.moon ? pd.clone().negate().normalize() : sun }, r: { value: q.r } },
      vertexShader: 'varying vec3 n,o,vv;uniform float r;void main(){n=normal;o=position/r;vec4 m=modelViewMatrix*vec4(position,1.);vv=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}',
      fragmentShader: NOISE + 'uniform vec3 a,b,c,d;varying vec3 n,o,vv;void main(){' + (q.moon ? 'float w=ns(o.xy*4.)*.6+ns(o.xy*9.+3.)*.4;vec3 q=mix(a,b,smoothstep(.45,.75,w)*.7)*1.15;float l=1.;' : 'float w=ns(vec2(o.y*9.+ns(o.xz*3.+o.y)*1.5,1.));vec3 q=mix(a,b,smoothstep(.25,.75,w));float l=dot(normalize(n),normalize(d+vec3(0,.7,0)));q=mix(c,q,smoothstep(-.35,.55,l)*.9);q+=b*pow(1.-abs(vv.z),3.)*.6;') + 'gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}'
    })); pl.position.copy(pd); pl.renderOrder = -9; sky.add(pl);
    if (q.ring) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(q.r * 1.25, q.r * 2, 80, 1), new THREE.ShaderMaterial({
        blending: THREE.CustomBlending, side: THREE.DoubleSide, depthWrite: false, depthTest: false, uniforms: { a: { value: C(p.ring) }, r: { value: q.r }, pc: { value: pd } },
        vertexShader: 'varying float d;varying vec3 w;void main(){d=length(position.xy);w=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: NOISE + 'uniform vec3 a,pc;uniform float r;varying float d;varying vec3 w;void main(){float k=d/r;float b=.35+.65*ns(vec2(k*26.,0.));vec3 q=normalize(pc);float al=dot(w,q);float lat=length(w-q*al);float hid=(al>0.&&lat<r*.985)?0.:1.;gl_FragColor=vec4(a,b*.85*hid*smoothstep(1.25,1.3,k)*smoothstep(2.,1.9,k));\n#include <colorspace_fragment>\n}'
      })); ring.position.copy(pd); ring.rotation.set(1.25, .35, 0); ring.renderOrder = -8; sky.add(ring);
    }
  }
  /* ---- mare: nuvole, acqua, lava, griglia di città o anello ---- */
  const SEA = {
    clouds: 'vec2 q=w.xz*.011+vec2(uT*.05,uT*.02);float n=ns(q)*.6+ns(q*2.3+uT*.04)*.28+ns(q*5.1)*.12;n=smoothstep(.25,.72,n);n=floor(n*5.+.5)/5.*.65+n*.35;c=mix(b,a,n);',
    water: 'vec2 q=w.xz*.03;float n=ns(q+vec2(uT*.25,uT*.1)),n1=ns(q*2.7-vec2(uT*.3,0.));c=mix(b,a,smoothstep(.2,.95,n*.6+n1*.4)*.55);float fo=abs(n-n1);c+=a*smoothstep(.035,.0,fo)*.5*smoothstep(700.,60.,z);vec3 vd=normalize(w-cameraPosition);c=mix(c,uFog,pow(1.-abs(vd.y),4.)*.6);vec2 sd=normalize(uSun.xz);float gl=pow(max(dot(normalize(vd.xz),sd),0.),60.);c+=uSunC*gl*step(.6,ns(w.xz*vec2(.35)+uT*1.5))*.9;',
    lava: 'vec2 q=w.xz*.016;float n=ns(q+uT*.05)*.6+ns(q*2.6-uT*.07)*.4;float cr=1.-abs(n*2.-1.);c=mix(vec3(.05,.02,.025),b,smoothstep(.55,.8,cr));c=mix(c,a*1.25,smoothstep(.8,.99,cr));c+=b*.25*ns(q*.5+uT*.1);',
    grid: 'vec2 q=w.xz/44.;vec2 f=abs(fract(q)-.5);float ln=smoothstep(.4,.5,max(f.x,f.y));float ax=f.x>f.y?w.z:w.x;float cr=step(.8,fract(ax*.02+(f.x>f.y?1.:-1.)*uT*.7+h2(floor(q))));c=mix(b,a,ln*.5);c+=ln*cr*(f.x>f.y?vec3(1.,.25,.5):vec3(.2,.8,1.));vec2 k=floor(w.xz/5.5);c+=step(.86,h2(k))*mix(vec3(.9,.5,.2),vec3(.3,.5,1.),h2(k+3.))*.35*(1.-ln);',
    ring: 'float d=length(w.xz-vec2(-900.,500.));float n=ns(vec2(d*.05,0.))*.6+ns(vec2(d*.19,3.))*.4;n*=.8+.35*ns(w.xz*.09+vec2(uT*.7,0.));c=mix(b,a,n);'
  };
  const sea = cus && def.sea === 'water' ? null : new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { ...U, a: { value: C(p.sea1) }, b: { value: C(p.sea2) } }, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: NOISE + 'uniform vec3 a,b,uFog,uSunC,uSun,uFR;uniform float uT;varying vec3 w;void main(){float z=length(w-cameraPosition);vec3 c=b;' + (SEA[def.sea] || '') + 'gl_FragColor=vec4(mix(c,uFog,smoothstep(uFR.x,uFR.y,z)),1.);\n#include <colorspace_fragment>\n}'
  })); if (sea) { sea.position.y = seaY; sea.visible = !!def.sea; W.sea = sea; G.add(sea); } yield .05;

  /* ---- controlli di ingombro: niente deve toccare strade e rail ad altezza rider ---- */
  const S = []; for (const q of track.paths) for (let i = 0; i < q.N; i++) S.push({ p: q.P[i], r: q.R[i], u: q.U[i], t: q.T[i], hw: q.hwAt(i * q.ds) + (q.kind === 'rail' ? .2 : 1), rail: q.kind === 'rail', path: q, s: i * q.ds });
  const cyl = (x, z, r, y0, y1) => { for (let i = 0; i < S.length; i += 3) { const q = S[i], d = r + q.hw + 4, a = q.p.x - x, b = q.p.z - z; if (a * a + b * b < d * d && y0 < q.p.y + 9 && y1 > q.p.y - 3) return false; } return true; };
  const GR = new Map(), gk = (a, b) => (a + 500) * 4096 + b + 500; for (const q of S) { const a = Math.floor(q.p.x / 24), b = Math.floor(q.p.z / 24), k = gk(a, b); let l = GR.get(k); if (!l) GR.set(k, l = []); l.push(q); }
  const _d = new V3(), pt = (P, rad, top = 7, low = -2) => { const ga = Math.floor(P.x / 24), gb = Math.floor(P.z / 24); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of GR.get(gk(ga + i, gb + j)) || []) { _d.subVectors(P, q.p); if (_d.lengthSq() > 500) continue; if (Math.abs(_d.dot(q.t)) > 1.6) continue; const y = _d.dot(q.u); if (Math.abs(_d.dot(q.r)) < q.hw + rad && y > (q.rail ? -1.2 : low) && y < top) return false; } return true; };

  const F = newFrame(), M = new THREE.Matrix4(), tint = arr => C(arr[rnd() * arr.length | 0]), v = new V3();
  /* istanze; sect>1 divide lungo la pista così fuori campo non si disegna */
  const inst = (geo, mat, list, sect = 1) => { let last; if (!list.length) { geo.dispose(); return null; } const n = Math.ceil(list.length / sect); for (let o = 0; o < list.length; o += n) { const l = list.slice(o, o + n), m = new THREE.InstancedMesh(geo, mat, l.length); l.forEach((q, i) => { m.setMatrixAt(i, q.m); if (q.c) m.setColorAt(i, q.c); }); if (sect === 1) m.frustumCulled = false; else m.computeBoundingSphere(); m.matrixAutoUpdate = false; G.add(m); last = m; } return last; };
  const one = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; G.add(m); return m; };
  const mk = (x, y, z, sx, sy, sz, ry, c) => ({ m: new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V3(sx, sy, sz)), c });
  const inLoop = (s, m = 6) => main.loops.some(l => s > l.a - m && s < l.b + m);
  /* arredo a bordo pista a passo regolare: è quello che fa sentire la velocità */
  const edge = (step, x, y, o = {}) => { const out = []; let j = 0; for (let s = o.from || step / 2; s < L; s += step, j++) for (const sd of o.alt ? [j % 2 ? 1 : -1] : [-1, 1]) { if (main.hole(s) || main.hole(s + 3) || inLoop(s) || (o.top !== false && s < 74) || (o.top !== false && s > L - 74)) continue; const e = sd > 0 ? 1 : 0, i = Math.round(s / main.ds) % main.N; if (main.edge[e][i]) continue; main.at(s, F); if (o.flat && F.u.y < .7) continue; const yy = y + (o.curb ? main.pipeY(s, HW) : 0); if (!o.curb) { v.copy(F.p).addScaledVector(F.r, sd * x).addScaledVector(F.u, 1); if (!pt(v, o.rad || 1.2)) continue; if (o.h) { v.addScaledVector(F.u, o.h - 1); if (!pt(v, o.rad || 1.2)) continue; } } const m = basis(new THREE.Matrix4(), F, sd * x, yy, o.sc ? o.sc() : 1); if (sd > 0) m.multiply(FLIP); out.push({ m, c: o.c && o.c(j, sd), s }); } return out; };
  const FLIP = new THREE.Matrix4().makeRotationY(Math.PI); // il davanti (+X) guarda sempre la pista
  const near = []; for (const q of track.paths) for (let i = 0; i < q.N; i += 5) near.push(q.P[i]);
  const scatter = (n, r0, r1, f) => { const out = []; let tries = 0; while (out.length < n && tries++ < n * 14) { const b = near[rnd() * near.length | 0], a = rnd() * 6.283, d = r0 + rnd() * rnd() * r1, q = f(b.x + Math.cos(a) * d, b.z + Math.sin(a) * d, b); if (cyl(q.x, q.z, q.rad, q.y0, q.y1)) out.push(q); } return out; };
  const at = (x, z, rad, y0, y1, q) => Object.assign(q, { x, z, rad, y0, y1 });
  const landmark = (x0, z0, rad, y0, y1) => { for (let r = 0; r < 500; r += 14) for (let a = 0; a < 6.28; a += .5) { const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (cyl(x, z, rad, y0, y1)) return [x, z]; } return null; };
  let mx = 0, mz = 0, my = 0; for (const q of main.P) { mx += q.x / main.N; mz += q.z / main.N; my += q.y / main.N; }

  /* ---- pista ---- */
  const body = wmat(); W.matBody = body; const CURBS = { tiles: { h: .7, n: 5, g: .4 }, moss: { h: .75, n: 7, g: .02, wave: 1 }, asphalt: { h: .6, n: 8, g: 1 }, glass: { h: .55, n: 6, g: .75 }, slab: { h: .8, n: 4, g: 0 }, basalt: { h: .8, n: 5, g: .15, wave: 1 }, steel: { h: .7, n: 6, g: .45 }, arcobaleno: { h: .2, n: 5, g: 1.1 }, wood: { h: .5, n: 3, g: 0, wave: 1 }, sand: { h: .35, n: 6, g: 0, wave: 1 }, dirt: { h: .45, n: 5, g: 0, wave: 1 }, cobble: { h: .7, n: 3, g: 0 }, rails: { h: .6, n: 4, g: 0 }, carpet: { h: .6, n: 5, g: .1 }, snow: { h: .5, n: 6, g: .1, wave: 1 } };
  const CURB = { ...(CURBS[def.road] || CURBS.slab), ...def.curb }, tops = {}, texs = {}, fnId = new Map(), bodyK = wmat({ po: -1 }), topOf = (rd, po) => { let kd = rd; if (typeof rd === 'function') { kd = fnId.get(rd); if (!kd) fnId.set(rd, kd = 'fn' + fnId.size); } const kt = po ? kd + '#' + po : kd; if (tops[kt]) return tops[kt]; let top;
  if (rd === 'arcobaleno') top = smat('float x=vU.x*7.;float b=floor(min(x,6.99));float f=x-b;vec3 h=b<.5?vec3(1.,.02,.05):b<1.5?vec3(1.,.2,.0):b<2.5?vec3(1.,.72,.0):b<3.5?vec3(.02,.75,.08):b<4.5?vec3(.0,.7,.95):b<5.5?vec3(.03,.12,1.):vec3(.45,.02,.95);float tr=pow(fract(vU.y*2.-uT*1.3+b*.13),6.);vec2 sp=vec2(vU.x*42.,vU.y*52.);float hs=h2(floor(sp));float tw=step(.98,hs)*smoothstep(.4,.05,length(fract(sp)-.5))*(.5+.5*sin(uT*5.+hs*900.));float zz=length(vW-cameraPosition);vec3 c=h*(.66+.12*sin(vU.y*9.42-uT*3.)+tr*.45)+tw*smoothstep(160.,40.,zz);float ln=smoothstep(.025,.0,min(f,1.-f))*step(.02,vU.x)*step(vU.x,.98);c=mix(c,h*1.2+.12,ln*.6);float ed=smoothstep(.03,.018,min(vU.x,1.-vU.x));c=mix(c,vec3(1.,.95,.7),ed);gl_FragColor=vec4(mix(c,haze(c,vW),.6),clamp(.9+tr*.1+ed,0.,1.));', {}, { transparent: true, ...(po ? strato(po) : null) });
  else { const t = texs[kd] || (texs[kd] = roadTex(def, rd)); top = wmat({ road: 1, wet: kd, po, gloss: rd === 'asphalt' ? .6 : 0, m: { map: t.map, emissiveMap: t.glow, emissive: 0xffffff, emissiveIntensity: 1 } }); }
  return tops[kt] = top; };
  /* righe da tenere da lontano: fino a due saltate di fila, ma solo dove la strada non si scosta di 4 cm (o segni e figlie la bucherebbero) */
  const righe = (g, rows, X) => { const K = [], P = g.attributes.position.array, N = g.attributes.normal.array; let last = -1, li = -1, run = 0; for (let i = 0; i < rows.length; i += 2) { const r = rows[i], end = i + 2 >= rows.length || !rows[i + 3]; if (!rows[i + 1]) { last = r; li = i; run = 0; continue; } let ok = ++run % 3 && !end; if (ok) { const b = rows[i + 2]; for (let q = li + 2; q <= i && ok; q += 2) for (const c of [0, X >> 1, X - 1]) { const a = (last * X + c) * 3, e = (b * X + c) * 3, m = (rows[q] * X + c) * 3, f = (rows[q] - last) / (b - last), d = Math.abs((P[a] + (P[e] - P[a]) * f - P[m]) * N[m] + (P[a + 1] + (P[e + 1] - P[a + 1]) * f - P[m + 1]) * N[m + 1] + (P[a + 2] + (P[e + 2] - P[a + 2]) * f - P[m + 2]) * N[m + 2]); if (d > .04) { ok = false; break; } } } if (ok) continue; K[i] = 1; last = r; li = i; run = 0; } return K; };
  const farGeo = (g, rows, per, cols, tieni) => { // cols: coppie di colonne da unire
    const I = []; let last = -1; for (let i = 0; i < rows.length; i += 2) { const r = rows[i]; if (!rows[i + 1]) { last = r; continue; } if (!tieni[i]) continue; for (const [a, b] of cols) { const p = last * per, q = r * per; I.push(p + a, p + b, q + a, p + b, q + b, q + a); } last = r; }
    const f = new THREE.BufferGeometry(); for (const k in g.attributes) f.setAttribute(k, g.attributes[k]); f.setIndex(I); g.computeBoundingSphere(); f.boundingSphere = g.boundingSphere; return f; };
  /* tratti con fondo diverso: surf [[ua,ub,'wood'|{road,curb,trim,trim2}]] */
  const surfs = (def.surf || []).map(([a, b, o]) => { o = typeof o === 'string' ? { road: o } : { ...o }; o.curb = { ...(CURBS[o.road || def.road] || CURB), ...o.curb }; return { a: main.sOf(a), b: main.sOf(b), o }; }); let cutAt = i => { const s = i % main.N * main.ds; for (const q of surfs) if (main.inZ(q, s)) return q.o; return null; }; const dz = main.zones.filter(z => z.k === 'dim'); if (dz.length) { const c0 = cutAt, NC = {}; cutAt = i => { const o = c0(i), z = dz.findIndex(z => main.inZ(z, i % main.N * main.ds)); if (z < 0) return o; const k = z + '_' + surfs.findIndex(q => q.o === o); return NC[k] || (NC[k] = { ...(o || { road: def.road, curb: CURB }) }); }; }
  const road = W.road = [], addRoad = (m, q) => { m.userData.road = 1; road.push({ m, a: q.a, b: q.b }); return m; };
  ribbon(main, (g, bd, q) => { const rd = q.cut && q.cut.road || def.road, m = addRoad(one(g, topOf(rd)), q); if (rd === 'arcobaleno') m.renderOrder = 1; const n = addRoad(one(bd.build(), body), q); if (cus) { const kr = righe(m.geometry, q.rows, q.X); m.userData.lod = [m.geometry, farGeo(m.geometry, q.rows, q.X, main.pipes.length ? [[0, 1], [1, 3], [3, 5], [5, 7], [7, 8]] : [[0, 4], [4, 8]], kr)]; n.userData.lod = [n.geometry, farGeo(n.geometry, q.rows, 18, [[2, 3], [4, 5], [6, 7], [10, 11], [12, 13], [14, 15]], kr)]; } }, p, CURB, surfs.length || cus ? cutAt : null); yield .15;
  const alts = { p: [], n: [], uv: [], i: [] }, altB = new Geo(), rails = new Geo();
  for (const k of main.kids) if (k.kind === 'rail') railGeo(k, rails, p); else if (k.def.road || k.secret) { const rd = k.def.road || def.road, col = { ...p, alt: k.def.curb || hx(p.body), trim2: p.body }; ribbon(k, (g, bd) => { addRoad(one(g, topOf(rd, -1 - main.kids.indexOf(k) % 3 * .25)), { kid: k }); addRoad(one(bd.build(), bodyK), { kid: k }); }, col, CURB); } else ribbon(k, (g, bd) => { const o = alts.p.length / 3; for (const [a, n] of [['p', 'position'], ['n', 'normal'], ['uv', 'uv']]) for (const q of g.attributes[n].array) alts[a].push(q); for (const q of g.index.array) alts.i.push(q + o); const o2 = altB.p.length / 3; for (const a of ['p', 'n', 'c', 'g', 'b']) for (const q of bd[a]) altB[a].push(q); for (const q of bd.i) altB.i.push(q + o2); g.dispose(); }, p, CURB);
  if (alts.i.length) { addRoad(one(decalGeo(alts), wmat({ road: 1, k: 'alt', m: { map: altTex(p), side: THREE.DoubleSide, emissive: p.alt, emissiveIntensity: .12, ...strato(-1) } })), {}); addRoad(one(altB.build(), bodyK), {}); }
  if (rails.i.length) addRoad(one(rails.build(), body), {});
  const pg = new Geo(); for (const q of main.props) propGeo(main, q, pg, p); if (pg.i.length) addRoad(one(pg.build(), body), {}); const vis = main.kids.filter(k => !k.secret && !k.net), n0 = G.children.length;

  /* ---- pad, rampe, traguardo, frecce verso le scorciatoie ---- */
  const pads = newDecal(); for (const q of track.paths) for (const d of q.pads) decal(q, d.s + 5, d.x, 5, 10, () => .12, pads);
  const padTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#16323a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd21f'; chevron(g, 64, 58, 50, 38, 30); g.fillStyle = '#ff6a1f'; chevron(g, 64, 122, 50, 38, 30); });
  one(decalGeo(pads), new THREE.MeshBasicMaterial({ map: padTex, ...strato(-3) })).renderOrder = 2; W.padTex = padTex;
  const rd = newDecal(); for (const r of main.ramps) decal(main, r.s, r.x, r.hw * 2, RAMP, t => t * t * 2.4 + .06, rd);
  const rampTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffcf2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2b33'; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 64, h); g.lineTo(i * 64 + 32, h); g.lineTo(i * 64 + 96, h - 64); g.lineTo(i * 64 + 64, h - 64); g.fill(); } g.fillStyle = '#ff5436'; chevron(g, 128, 110, 70, 56, 34); });
  if (rd.i.length) one(decalGeo(rd), new THREE.MeshLambertMaterial({ map: rampTex, side: THREE.DoubleSide, emissive: 0x554411, ...strato(-1.5) })).renderOrder = 2;
  const rl = new Geo(); for (const r of main.ramps) { main.at(r.s, F); for (const [y, hh, c, gl] of [[1.2, 2.4, p.body, 0], [2.3, .25, 0xff5436, 1.2]]) { basis(M, F, r.x, y); rl.addM(gB(r.hw * 2, hh, .3), c, M, gl); } } for (const k of main.kids) if (k.kind === 'high') { k.at(0, F); basis(M, F, 0, -.3); rl.addM(gB(11.8, .5, .8), 0xffcf2e, M, 1.2); }
  if (rl.i.length) one(rl.build(), body);
  const fd = newDecal(); decal(main, 4, 0, main.hwAt(4) * 2, 5, () => .1, fd);
  one(decalGeo(fd), new THREE.MeshLambertMaterial({ ...strato(-3), map: canvasTex(512, 128, g => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#14181d'; g.fillRect(i * 32, j * 32, 32, 32); } }) })).renderOrder = 2;
  const ar = newDecal(); for (const k of vis) if (k.kind === 'high') decal(main, k.ramp.s - RAMP - 2, 0, 6, 44, () => .1, ar); else if (k.kind === 'rail') decal(main, k.s0 - 1, k.x0, 2.6, 32, () => .1, ar, 0, k.x0 * .75); else decal(main, k.s0 + 1, k.x0, 7.5, 58, () => .1, ar, 0, k.x0 * .25);
  if (ar.i.length) one(decalGeo(ar), smat('float y=fract(vU.y*1.6-uT*1.2+abs(vU.x-.5)*.9);float a=smoothstep(.0,.06,y)*smoothstep(.5,.44,y)*smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x);gl_FragColor=vec4(col,a*.85);', { col: { value: C(p.alt === '#ffffff' ? 0xffffff : p.alt).lerp(C(0xffffff), .25) } }, { transparent: true, depthWrite: false, ...strato(-2) })).renderOrder = 2;

  /* ---- cartelli delle scorciatoie: un solo atlante ---- */
  if (vis.length) {
    const n = vis.length, label = { rail: 'RAIL', road: 'TAGLIA', high: 'IN ALTO' }, sd = newDecal();
    const tx = canvasTex(256, 160 * n, (g, w) => vis.forEach((k, i) => { const h = 160; g.save(); g.translate(0, i * h); g.fillStyle = '#12222a'; g.beginPath(); g.moveTo(24, 0); g.lineTo(w, 0); g.lineTo(w - 24, h); g.lineTo(0, h); g.fill(); g.fillStyle = k.kind === 'rail' ? '#ffcf2e' : p.alt === '#ffffff' ? '#ffe27a' : p.alt; g.beginPath(); g.moveTo(30, 7); g.lineTo(w - 9, 7); g.lineTo(w - 30, h - 7); g.lineTo(9, h - 7); g.fill(); g.fillStyle = k.kind === 'road' && p.alt !== '#ffffff' ? '#fff' : '#12222a'; g.font = 'italic 800 42px Kanit,Arial,sans-serif'; g.textAlign = 'center'; g.fillText(label[k.kind], w / 2, 52, w - 50); g.translate(w / 2, 106); g.rotate(k.kind === 'high' ? 0 : k.x0 < 0 ? -1.57 : 1.57); for (const y of [-34, 2, 38]) chevron(g, 0, y - 6, 34, 26, 20); g.restore(); }));
    vis.forEach((k, i) => { main.at(k.kind === 'high' ? k.ramp.s - 58 : k.s0 - 40, F); basis(M, F, k.kind === 'high' ? 0 : Math.sign(k.x0) * (main.hwAt(k.s0 - 40) + 4.4), k.kind === 'high' ? 10 : 5.4); const b = sd.p.length / 3; for (const [x, y] of [[-3.2, -2], [3.2, -2], [3.2, 2], [-3.2, 2]]) { v.set(x, y, 0).applyMatrix4(M); sd.p.push(v.x, v.y, v.z); sd.n.push(-F.t.x, -F.t.y, -F.t.z); sd.uv.push(x > 0 ? 1 : 0, 1 - (i + (y > 0 ? 0 : 1)) / n); } sd.i.push(b, b + 1, b + 2, b, b + 2, b + 3); });
    one(decalGeo(sd), new THREE.MeshBasicMaterial({ map: tx, alphaTest: .5, side: THREE.DoubleSide, fog: false }));
  }
  const glassT = main.kids.some(k => k.glass) && canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#d9fff6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5436'; for (let i = -1; i < 9; i++) for (const [a, b] of [[0, 20], [h - 20, h]]) { g.beginPath(); g.moveTo(i * 32, a); g.lineTo(i * 32 + 16, a); g.lineTo(i * 32 + 36, b); g.lineTo(i * 32 + 20, b); g.fill(); } g.fillStyle = '#12222a'; g.font = 'italic 800 34px Kanit,Arial,sans-serif'; g.textAlign = 'center'; g.fillText('SFONDA', w / 2, 62); g.fillText('COL TURBO', w / 2, 96); });
  for (const k of main.kids) if (k.glass) { k.glass.s = Math.min(k.len * .4, k.join.ks[k.join.ks.length - 1] + 26); const gm = new THREE.Mesh(gP(k.hw * 2 + 1.4, 5, 4, 3), new THREE.MeshBasicMaterial({ transparent: true, opacity: .6, side: THREE.DoubleSide, map: glassT })); k.at(k.glass.s, F); basis(gm.matrix, F, 0, 2.5); gm.matrixAutoUpdate = false; gm.renderOrder = 3; G.add(gm); k.glass.mesh = gm; }

  /* ---- partenza: arco, tribune, tifosi, fuochi d'artificio ---- */
  yield .2; const h0 = main.hwAt(6), kx = h0 / HW, SO = { arch: true, stands: true, ...def.start }, nS = G.children.length;
  main.at(6, F); const sg = new Geo(); for (const s of [-1, 1]) sg.add(gC(1, 1.5, 17, 8), p.body, { t: [s * 13.6, 6, 0] }).add(gC(1.25, 1.25, .5, 8), p.trim, { glow: 1, t: [s * 13.6, 10.4, 0] }).add(gK(1.7, 3.4, 8), p.trim2, { glow: .35, t: [s * 13.6, 16.2, 0] }).add(gB(.3, 9, .3), p.trim, { glow: 1.1, t: [s * 12.5, 5, 1.1] });
  sg.add(gB(27, .7, 1.2), p.body, { t: [0, 14.3, 0] }).add(gB(27, .7, 1.2), p.body, { t: [0, 9, 0] }).add(gB(26, .22, 1.3), p.trim, { glow: 1.2, t: [0, 8.6, 0] });
  const st = one(sg.build(), body); basis(st.matrix, F, 0, 0); st.matrix.scale(new V3(kx, 1, 1));
  const ban = one(gP(26, 4.6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: canvasTex(1024, 180, (g, w, h) => { g.fillStyle = hx(p.trim === 0xffffff ? 0x5a2aa8 : p.trim); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 26, w, h - 52); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { g.fillRect(i * 26, j * 13, 26, 13); g.fillRect(i * 26, h - 26 + j * 13, 26, 13); } g.font = 'italic 800 104px Kanit,Arial,sans-serif'; g.textAlign = 'center'; g.fillText('SCIA', w / 2, 126); g.font = 'italic 700 40px Kanit,Arial,sans-serif'; g.fillText('PARTENZA', 170, 104); g.fillText('ARRIVO', w - 170, 104); }) })); basis(ban.matrix, F, 0, 11.6); ban.matrix.scale(new V3(kx, 1, 1)); st.visible = ban.visible = SO.arch; if (!SO.arch) { G.remove(st); G.remove(ban); }
  const stand = new Geo(); for (let r = 0; r < 4; r++) stand.add(gB(2.2, 1.1 + r * 1.1, 40), r % 2 ? p.trim2 : p.trim, { t: [-r * 2.2, (r * 1.1 - 1.1) / 2 - .4, 0] }).add(gB(.18, .18, 40), 0xffffff, { glow: .8, t: [1.05 - r * 2.2, r * 1.1 - .3, 0] });
  stand.add(gB(10, .5, 41), p.body, { t: [-3.6, -1.6, 0] }).add(gB(9.6, .3, 41), p.trim, { r: [0, 0, -.16], t: [-4.2, 9.6, 0] }).add(gB(.25, .3, 41), 0xffffff, { glow: 1, t: [.6, 8.8, 0] }); for (const z of [-19, 0, 19]) stand.add(gC(.22, .3, 11.5), p.body, { t: [-8, 4, z] });
  const stands = [], ppl = []; for (const s0 of [-44, 42]) for (const sd of [-1, 1]) { main.at(s0, F); const m = basis(new THREE.Matrix4(), F, sd * (main.hwAt(s0) + 5), .6); if (sd > 0) m.multiply(FLIP); stands.push({ m }); for (let r = 0; r < 4; r++) for (let j = 0; j < 14; j++) { if (rnd() < .12) continue; ppl.push({ m: m.clone().multiply(M.makeTranslation(-r * 2.2 + (rnd() - .5) * .6, r * 1.1 - .35, (j - 6.5) * 2.75 + (rnd() - .5))), c: tint([0xff5a4a, 0xffc83a, 0x3ad0c0, 0x6a8aff, 0xffffff, 0xff8ad0, 0x8fe05a]) }); } }
  if (!SO.stands) { stands.length = 0; ppl.length = 0; }
  inst(stand.build(), body, stands); const man = new Geo().add(gC(.3, .42, 1.1, 6), 0xffffff, { t: [0, .55, 0] }).add(gS(.34, 7, 5), 0xffd9b8, { t: [0, 1.42, 0] }); for (const s of [-1, 1]) man.add(gB(.16, .8, .16), 0xffffff, { r: [s * .35, 0, 0], t: [0, 1.35, s * .5] });
  inst(man.build(), wmat({ anim: 'jump' }), ppl);
  { // fuochi: posizione calcolata dal tempo nel vertex shader
    const N = 5 * 54, a = new Float32Array(N * 3), b = new Float32Array(N * 3); main.at(30, F); for (let i = 0; i < N; i++) { const k = i / 54 | 0, y = rnd() * 2 - 1, q = Math.sqrt(1 - y * y), h = rnd() * 6.283; a.set([Math.cos(h) * q, y, Math.sin(h) * q], i * 3); b.set([k, (k % 2 ? 1 : -1) * (24 + k * 9), 30 + k * 26], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('b', new THREE.BufferAttribute(b, 3));
    const fw = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT, o: { value: F.p.clone() }, r: { value: F.r.clone() }, f: { value: F.t.clone() } }, vertexShader: 'attribute vec3 b;uniform float uT;uniform vec3 o,r,f;varying vec4 c;void main(){float k=uT*.55+b.x*.37;float t=fract(k),n=floor(k);float rd=1.-exp(-t*5.);vec3 q=o+r*b.y+f*(b.z+sin(n*7.+b.x)*20.)+vec3(0.,44.+sin(n*3.+b.x*2.)*9.,0.)+position*rd*17.-vec3(0.,t*t*13.,0.);c=vec4(.6+.4*cos(6.28*(fract(n*.37+b.x*.21)+vec3(0.,.33,.67))),smoothstep(1.,.35,t)*step(.02,t));vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(700./-m.z,1.5,12.);}', fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(c.rgb,vec3(1.),smoothstep(.12,.0,d)*.7),c.a*smoothstep(.5,.1,d));\n#include <colorspace_fragment>\n}' })); fw.frustumCulled = false; fw.renderOrder = 4; G.add(fw);
  }
  for (const o of G.children.slice(n0)) o.userData.road = 1; yield .25;
  /* ---- particelle d'atmosfera in una scatola attorno alla camera ---- */
  { const A = def.air, n = A.n, rain = A.rain ? 2 : 1, a = new Float32Array(n * 3 * rain), e = new Float32Array(n * rain); for (let i = 0; i < n; i++) { const q = [rnd(), rnd(), rnd()]; for (let j = 0; j < rain; j++) { a.set(q, (i * rain + j) * 3); e[i * rain + j] = j; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: A.add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uT, vl: { value: new V3(...A.v) }, col: { value: C(A.col) }, ak: (W.airK = { value: 1 }), sz: { value: A.size || 1 } }, vertexShader: 'attribute float e;uniform float uT,sz;uniform vec3 vl;varying float a;void main(){vec3 B=vec3(90.,60.,90.);vec3 q=position*B+vl*uT;q+=vec3(sin(uT*.9+position.y*40.),0.,cos(uT*.7+position.x*40.))*' + (A.rain ? '0.' : '1.2') + ';q=cameraPosition+mod(q-cameraPosition,B)-B*.5;q-=vl*e*.028;vec4 m=viewMatrix*vec4(q,1.);a=smoothstep(46.,20.,-m.z)*smoothstep(1.,5.,-m.z)*' + (A.rain ? '(1.-e)*.6' : '(.55+.45*sin(uT*3.+position.z*50.))') + ';gl_Position=projectionMatrix*m;gl_PointSize=min(22.,sz*900./max(1.,-m.z));}', fragmentShader: 'uniform vec3 col;uniform float ak;varying float a;void main(){' + (A.rain ? 'float d=0.;' : 'float d=length(gl_PointCoord-.5);') + 'gl_FragColor=vec4(col,a*ak*smoothstep(.5,.1,d));\n#include <colorspace_fragment>\n}' });
    const o = A.rain ? new THREE.LineSegments(g, m) : new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 4; G.add(o); }

  /* ---- ambienti a sezioni lungo la strada (sale, grotte, tunnel) e portali ---- */
  const hallS = (step, need = 1) => { const out = []; for (const [a, b] of def.halls) for (let s = main.sOf(a); s < main.sOf(b); s += step) { if (main.hole(s) || inLoop(s, 20)) continue; main.at(s, F); let ok = true; for (const [x, y] of [[-HW - 4, 1], [HW + 4, 1], [-HW - 4, 7], [HW + 4, 7], [-HW - 2, 15], [HW + 2, 15], [0, 19]]) { v.copy(F.p).addScaledVector(F.r, x).addScaledVector(F.u, y); if (!pt(v, need)) ok = false; } if (ok) out.push({ m: basis(new THREE.Matrix4(), F, 0, 0), s }); } return out; };
  const inHall = s => (def.coil && s > main.sOf(def.coil[0]) - 45 && s < main.sOf(def.coil[1]) + 25) || def.halls.some(([a, b]) => s > main.sOf(a) - 14 && s < main.sOf(b) + 14);
  const gateS = n => { const out = []; for (let i = 0; i < n; i++) { const s = L * (i + .55) / n; if (s < 90 || s > L - 80 || main.hole(s) || inLoop(s, 25) || inHall(s)) continue; main.at(s, F); if (F.u.y < .75) continue; let ok = true; for (const [x, y] of [[-HW - 5.5, 1], [HW + 5.5, 1], [-HW - 5, 8], [HW + 5, 8], [-6, 15], [6, 15]]) { v.copy(F.p).addScaledVector(F.r, x).addScaledVector(F.u, y); if (!pt(v, 1.8)) ok = false; } if (ok) out.push({ m: basis(new THREE.Matrix4(), F, 0, 0), s }); } return out; };
  /* corpo sinuoso attorno alla strada: drago di pietra, liana */
  const coil = (g, a, b, R, turns, r0, col, o = {}) => { const s0 = main.sOf(a), s1 = main.sOf(b), n = 110, Sg = 9, P = [], c = new THREE.Color(col), c2 = new THREE.Color(o.belly || col); for (let i = 0; i <= n; i++) { const k = i / n; main.at(lerp(s0, s1, k), F); const an = (o.a0 || -1.2) + k * turns * 6.283, rr = R * (1 + .06 * Math.sin(k * 20)); P.push(F.p.clone().addScaledVector(F.r, Math.sin(an) * rr).addScaledVector(F.u, Math.cos(an) * rr + 1)); }
    const T = new V3(), N = new V3(), B = new V3(1, 0, 0); for (let i = 0; i <= n; i++) { T.subVectors(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]).normalize(); B.addScaledVector(T, -B.dot(T)).normalize(); N.crossVectors(T, B); const k = i / n, rr = r0 * Math.min(1, .12 + k * 2.2) * (o.taper ? 1 - .35 * smooth((k - .82) / .18) : 1), base = g.p.length / 3; for (let j = 0; j < Sg; j++) { const an = j / Sg * 6.283, x = Math.cos(an), y = Math.sin(an), q = j % 3 ? c : c2; g.p.push(P[i].x + (B.x * x + N.x * y) * rr, P[i].y + (B.y * x + N.y * y) * rr, P[i].z + (B.z * x + N.z * y) * rr); g.n.push(B.x * x + N.x * y, B.y * x + N.y * y, B.z * x + N.z * y); g.c.push(q.r, q.g, q.b); g.g.push(0); g.b.push(0, 0, 0, 0); if (i) { const p0 = base - Sg + j, p1 = base - Sg + (j + 1) % Sg; g.i.push(p0, base + j, p1, p1, base + j, base + (j + 1) % Sg); } }
}
    if (o.spike) for (let i = 5; i <= n; i += 3) { const k = i / n, rr = r0 * Math.min(1, .12 + k * 2.2); T.subVectors(P[Math.min(n, i + 1)], P[i - 1]).normalize(); main.at(lerp(s0, s1, k), F); N.subVectors(P[i], F.p); N.addScaledVector(F.t, -N.dot(F.t)).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); M.makeBasis(v.crossVectors(N, T).normalize(), N, T).setPosition(P[i].x + N.x * rr * 1.3, P[i].y + N.y * rr * 1.3, P[i].z + N.z * rr * 1.3); g.addM(gK(rr * .42, rr * 1.5, 4), o.spike, M, .05); }
    return { P, T: T.clone() }; };
  const flowM = (a, b, o = {}) => smat('float x=vU.x*' + (o.w || 9) + '.;float n=ns(vec2(x,vU.y*' + (o.l || 5) + '.+uT*' + (o.v || '2.2') + '))*.6+ns(vec2(x*2.7,vU.y*' + (o.l || 5) * 2 + '.+uT*' + (o.v || '2.2') + '*1.6))*.4;vec3 c=mix(b,a,smoothstep(.3,.72,n));c=mix(c,a,smoothstep(.16,.0,vU.y)*.9+smoothstep(.94,1.,vU.y)*.7);float al=' + (o.al || '.93') + '*smoothstep(0.,.07,vU.x)*smoothstep(1.,.93,vU.x);gl_FragColor=vec4(haze(c,vW),al);', { a: { value: C(a) }, b: { value: C(b) } }, { transparent: true, depthWrite: !!o.dw });
  const beamM = (c, k = .3) => smat('float a=smoothstep(0.,.5,vU.x)*smoothstep(1.,.5,vU.x)*smoothstep(0.,1.,vU.y)*' + k.toFixed(2) + '*(.8+.2*sin(uT*.8+vW.x*.1));gl_FragColor=vec4(col*vC,a);', { col: { value: C(c) } }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const K = { def, main, p, G, W, rnd, C, S, F, M, v, U, uT, sun, seaY, L, wmat, smat, body, inst, one, mk, edge, scatter, at, landmark, cyl, pt, hallS, inHall, gateS, coil, flowM, beamM, tint, mx, mz, my, FLIP, near };
  K.fly = null; K.dl = dl; K.hl = hl; K.road = road; K.yieldP = 0;
  let kit = null; if (cus) { kit = customKit(track, K); yield* kit.run(); }

  /* ---- traffico: navi, uccelli, pipistrelli... ---- */
  if (K.fly) { const f = K.fly, n = f.n || 22; W.cars = Array.from({ length: n }, (_, i) => ({ r: f.r + (i % 3) * f.dr + rnd() * 14, y: my + f.y + (i % 3) * 16 + rnd() * 8, a: rnd() * 6.28, v: (i % 2 ? 1 : -1) * f.v * (.8 + rnd() * .4), c: tint(f.c) })); W.carMesh = inst(f.geo, wmat({ anim: f.anim }), W.cars.map(c => ({ m: new THREE.Matrix4().makeTranslation(c.r, c.y, c.a * 50), c: c.c }))); W.carS = f.sc || 2; }
  const _s = new V3();
  W.update = (t, dt, cam, focus) => {
    uT.value = t % 3600; U.uR.value = track.now; sky.position.copy(cam.position); if (sea) { sea.position.x = cam.position.x; sea.position.z = cam.position.z; } if (kit) kit.update(t, dt, cam, focus); padTex.offset.y = -(t * 2.2 % 1);
    if (W.cars) { for (let i = 0; i < W.cars.length; i++) { const c = W.cars[i]; c.a += c.v * dt; M.makeRotationY(-c.a + (c.v > 0 ? Math.PI : 0)).scale(_s.set(W.carS, W.carS, W.carS)).setPosition(mx + Math.cos(c.a) * c.r, c.y, mz + Math.sin(c.a) * c.r); W.carMesh.setMatrixAt(i, M); } W.carMesh.instanceMatrix.needsUpdate = true; }
  };
  W.dispose = () => { const T = new Set(); G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.userData.lod) o.userData.lod.forEach(g => g.dispose()); if (o.material) { for (const k in o.material) if (o.material[k] && o.material[k].isTexture) T.add(o.material[k]); if (o.material.uniforms) for (const k in o.material.uniforms) { const x = o.material.uniforms[k].value; if (x && x.isTexture) T.add(x); } o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.dispose) o.dispose(); }); T.forEach(t => t.dispose()); };
  return W;
}

/* ---------- scenografie: ogni pista ha forme sue, non solo colori ---------- */
/* volta fatta di tessere: R raggio, sy schiacciamento, d profondità */
const vault = (g, R, sy, y, d, n, f, a0 = 0, a1 = Math.PI) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + .5) / n), x = Math.cos(a) * R, yy = Math.sin(a) * R * sy, w = R * (a1 - a0) / n * Math.hypot(Math.sin(a), sy * Math.cos(a)) * 1.06, [c, gl, t] = f(i); g.add(gB(w, t || .3, d), c, { r: [0, 0, Math.atan2(sy * Math.cos(a), -Math.sin(a))], t: [x, y + yy, 0], glow: gl || 0 }); } return g; };
const gothic = (g, w, y, h, d, t, col, gl = 0) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = i / 4, b = (i + 1) / 4, X = q => w * Math.cos(q * 1.571), Y = q => h * Math.pow(Math.sin(q * 1.571), .85), x0 = X(a), x1 = X(b), y0 = Y(a), y1 = Y(b), l = Math.hypot(x1 - x0, y1 - y0); g.add(gB(l * 1.08, t, d), col, { r: [0, 0, Math.atan2(y1 - y0, s * (x1 - x0))], t: [s * (x0 + x1) / 2, y + (y0 + y1) / 2, 0], glow: gl }); } return g; };
const facetM = g => g.build();
const BIRD = (c, w) => new Geo().add(gK(.28, 1.8, 5), c, { r: [1.57, 0, 0] }).add(gP(3.4, .8, 6, 1), w, { r: [-1.57, 0, 0], glow: .1 }).add(gK(.3, .8, 3), c, { r: [-1.57, 0, 0], t: [0, 0, -1] }).build();

/* ====================================================================
   LIBRERIA DI FORME: ogni voce restituisce un Geo (metri veri, base a y=0,
   davanti = +Z). Nel kit: C.lib('palm',{...}) -> geometria pronta e in cache.
   ==================================================================== */
const lathe = (pr, seg = 12) => new THREE.LatheGeometry(pr.map(q => new THREE.Vector2(q[0], q[1])), seg);
/* tubo lungo una serie di punti con raggio variabile (r numero o funzione 0..1) */
function sweep(pts, r, seg = 7, sq = 1) {
  const P = pts.map(q => q.isVector3 ? q : new V3(...q)), n = P.length, p = [], no = [], ix = [], T = new V3(), B = new V3(1, 0, .01), N = new V3(), rf = typeof r === 'function' ? r : () => r;
  for (let i = 0; i < n; i++) { T.subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize(); if (Math.abs(B.dot(T)) > .98) B.set(0, 0, 1); B.addScaledVector(T, -B.dot(T)).normalize(); N.crossVectors(T, B); const q = rf(i / (n - 1));
    for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, x = Math.cos(a), y = Math.sin(a) * sq; p.push(P[i].x + (B.x * x + N.x * y) * q, P[i].y + (B.y * x + N.y * y) * q, P[i].z + (B.z * x + N.z * y) * q); no.push(B.x * x + N.x * y, B.y * x + N.y * y, B.z * x + N.z * y); if (i && j) { const a0 = (i - 1) * (seg + 1) + j - 1, b0 = a0 + seg + 1; ix.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(no, 3)); g.setIndex(ix); return g;
}
/* foglia curva lungo +Z con nervatura: up alza, droop fa ricadere, fold piega a V */
function leaf(len, w, { up = .3, droop = .8, fold = .25, n = 6, tip = .75 } = {}) {
  const p = [], ix = []; for (let i = 0; i <= n; i++) { const k = i / n, y = len * (up * k - droop * k * k), z = len * k * (1 - .25 * droop * k), h = w * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(k, tip) * .94 + .05)), .8); p.push(-h, y - fold * h, z, 0, y, z, h, y - fold * h, z); if (i) { const b = i * 3, a = b - 3; ix.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/* massa morbida (chiome, nuvole): normali lisce, contorno irregolare */
function blob(r, seed = 1, d = 2, amp = .16) { const g = gI(1, d), P = g.attributes.position, N = g.attributes.normal, v = new V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const k = r * (1 + amp * (Math.sin(v.x * 4.1 + seed) * Math.cos(v.y * 3.7 + seed * 2) + .6 * Math.sin(v.z * 6.3 + seed * 3 + v.x * 3))); N.setXYZ(i, v.x, v.y, v.z); P.setXYZ(i, v.x * k, v.y * k, v.z * k); } return g; }
/* sagoma piatta estrusa e smussata, centrata su z */
function plate(pts, d = .3, bv = 0) { const s = new THREE.Shape(); pts.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bv > 0, bevelSize: bv, bevelThickness: bv, bevelSegments: 1 }).translate(0, 0, -d / 2); }
const crystal = (r, h, n = 6) => facet(lathe([[0, 0], [r * .8, 0], [r, h * .12], [r * .92, h * .7], [0, h]], n));
const starPts = (R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n + Math.PI / 2, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
const TAU2 = Math.PI * 2, dim = (c, k) => new THREE.Color(c).multiplyScalar(k);
const LIB = {
  /* ---- vegetazione ---- */
  palm({ h = 9, lean = 2.4, n = 9, seed = 1, c = 0x3fae4a, c2 = 0x6fd05a, trunk = 0xb98a56 } = {}) {
    const g = new Geo(), P = Array.from({ length: 9 }, (_, i) => { const k = i / 8; return [lean * k * k, h * k, 0]; });
    g.add(sweep(P, k => .42 - .2 * k + (k < .05 ? .2 : 0), 7), trunk); for (let i = 1; i < 8; i += 2) g.add(gT(.38 - i * .02, .06, 3, 6), 0x8f6236, { r: [1.57, 0, 0], t: P[i] });
    for (let i = 0; i < n; i++) { const a = i / n * TAU2 + seed, q = i % 3; g.add(leaf(4.3 + (i % 2) * .6, .62, { up: .55 - q * .22, droop: 1 - q * .1, fold: .55, n: 7 }), i % 2 ? c : c2, { r: [0, a, 0], t: [lean, h, 0] }); }
    for (let i = 0; i < 4; i++) g.add(leaf(2.6, .34, { up: 1, droop: .7, n: 4 }), c2, { r: [0, i * 1.6 + .4, 0], t: [lean, h, 0] }).add(gS(.27, 5, 4), 0x7a4a2a, { t: [lean + Math.cos(i * 1.57) * .36, h - .3, Math.sin(i * 1.57) * .36] }); return g.ao(0, 1.4, .4);
  },
  jungleTree({ h = 16, r = 6, seed = 1, c = 0x2f8f3e, c2 = 0x58b848, trunk = 0x6b4a34, vines = true } = {}) {
    const g = new Geo(), b = h * .62; g.add(sweep([[0, -1, 0], [0, h * .1, 0], [.3, h * .35, .1], [.1, b, 0], [.2, h * .8, 0]], k => lerp(1.15, .5, Math.min(1, k * 1.5)) + (k < .1 ? .5 : 0), 8), trunk);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU2 + seed; g.add(sweep([[Math.cos(a) * 2.3, -.8, Math.sin(a) * 2.3], [Math.cos(a) * 1.2, .5, Math.sin(a) * 1.2], [Math.cos(a) * .5, h * .2, Math.sin(a) * .5]], k => .42 - .2 * k, 5), trunk); }
    for (let i = 0; i < 5; i++) { const a = i * 2.4 + seed, d = r * (.35 + .13 * (i % 3)), y = b + h * (.1 + .07 * i); g.add(sweep([[.1, b - 1 + i * .5, 0], [Math.cos(a) * d * .5, y - h * .05, Math.sin(a) * d * .5], [Math.cos(a) * d, y, Math.sin(a) * d]], k => .34 - .2 * k, 5), trunk).add(blob(r * (.52 + .06 * (i % 2)), i + seed, 2, .14), i % 2 ? c : c2, { s: [1, .56, 1], t: [Math.cos(a) * d, y + .8, Math.sin(a) * d] }); if (vines) g.add(sweep([[Math.cos(a) * d * 1.2, y, Math.sin(a) * d * 1.2], [Math.cos(a) * d * 1.28, y - 3, Math.sin(a) * d * 1.25], [Math.cos(a) * d * 1.2, y - 5 - i % 3, Math.sin(a) * d * 1.2]], .07, 4), 0x4f8f3a); }
    return g.add(blob(r * .62, seed + 9, 2, .14), c2, { s: [1, .55, 1], t: [0, h * .98, 0] }).ao(-1, 3, .45);
  },
  tree({ h = 7, r = 2.6, seed = 1, c = 0x4fa845, c2 = 0x86cf55, trunk = 0x7a5236 } = {}) { const g = new Geo().add(sweep([[0, -.4, 0], [.1, h * .3, 0], [0, h * .6, 0]], k => .42 - .18 * k + (k < .1 ? .15 : 0), 7), trunk); [[0, .72, 0, 1], [.55, .56, .25, .7], [-.5, .6, -.3, .72], [.05, .55, -.6, .62], [-.15, .92, .15, .66]].forEach(([x, y, z, q], i) => g.add(blob(r * q, seed + i * 2, 2, .13), i % 2 ? c2 : c, { s: [1, .82, 1], t: [x * r, y * h, z * r] })); return g.ao(0, h * .7, .3); },
  pine({ h = 11, r = 3, c = 0x2f7a55, c2 = 0x46996a, snow = 0, trunk = 0x6a4630 } = {}) { const g = new Geo().add(gC(.22, .42, h * .4, 7), trunk, { t: [0, h * .2 - .3, 0] }); for (let i = 0; i < 5; i++) { const k = i / 5, R = r * (1 - k * .82), H = h * .3, q = lathe([[R, -.1], [R * .72, H * .3], [R * .3, H * .75], [0, H]], 12), P = q.attributes.position; for (let j = 0; j < P.count; j++) if (P.getY(j) < 0 && (j >> 2) % 2) P.setXYZ(j, P.getX(j) * .8, P.getY(j) + .4, P.getZ(j) * .8); q.computeVertexNormals(); g.add(q, i % 2 ? c2 : c, { r: [0, i * .7, 0], t: [0, h * (.2 + k * .68), 0] }); if (snow) g.add(lathe([[R * .74, H * .33], [R * .32, H * .8], [0, H * 1.05]], 10), 0xf4faff, { r: [0, i * .7, 0], t: [0, h * (.2 + k * .68) + .04, 0] }); } return g.ao(0, h * .5, .35); },
  fern({ r = 1.6, n = 8, c = 0x3f9e44, c2 = 0x79cf55 } = {}) { const g = new Geo(); for (let i = 0; i < n; i++) g.add(leaf(r * (.85 + .2 * (i % 2)), r * .17, { up: .95 - (i % 3) * .2, droop: .95, fold: .4, n: 5 }), i % 2 ? c : c2, { r: [0, i / n * TAU2, 0] }); return g.ao(0, r * .4, .45); },
  bigLeaf({ r = 3, n = 6, c = 0x2f9a55, c2 = 0x63c65a } = {}) { const g = new Geo(); for (let i = 0; i < n; i++) g.add(leaf(r * (.8 + .25 * (i % 2)), r * .34, { up: 1.2 - (i % 2) * .35, droop: .9, fold: .3, tip: .6 }), i % 2 ? c : c2, { r: [0, i / n * TAU2 + .3, 0] }); return g.ao(0, r * .5, .5); },
  bush({ r = 1.3, seed = 1, c = 0x3c9443, c2 = 0x6cbf4e, flower = 0 } = {}) { const g = new Geo(); [[0, .5, 0, 1], [.8, .35, .2, .7], [-.7, .38, -.2, .75], [.1, .35, .8, .65]].forEach(([x, y, z, q], i) => g.add(blob(r * q, seed + i, 1, .12), i % 2 ? c2 : c, { s: [1, .8, 1], t: [x * r, y * r, z * r] })); if (flower) for (let i = 0; i < 9; i++) { const a = i * 2.4; g.add(gS(.14 * r, 5, 4), flower, { t: [Math.cos(a) * r * (.7 + i % 3 * .2), r * (.9 + .25 * Math.sin(i * 3)), Math.sin(a) * r * (.7 + i % 3 * .2)], glow: .25 }); } return g.ao(0, r, .5); },
  grass({ r = .7, n = 7, c = 0x5fae45, c2 = 0x8ed05c } = {}) { const g = new Geo(); for (let i = 0; i < n; i++) { const a = i * 2.4; g.add(leaf(r * (1 + .4 * (i % 3)), r * .1, { up: 1.5, droop: .6, fold: .1, n: 3 }), i % 2 ? c : c2, { r: [0, a, 0], t: [Math.cos(a) * r * .25, -.05, Math.sin(a) * r * .25] }); } return g; },
  flower({ h = 1, c = 0xff6a9a, core = 0xffd84a, stem = 0x4f9e44 } = {}) { const k = Math.max(1, h * .6), g = new Geo().add(sweep([[0, 0, 0], [.06 * k, h * .5, 0], [0, h, .08]], .04 * k, 5), stem).add(leaf(.6 * k, .1 * k, { up: .9 }), stem); for (let i = 0; i < 8; i++) g.add(leaf(.44 * k, .15 * k, { up: .45, droop: .3, n: 4 }), i % 2 ? c : dim(c, .85), { r: [0, i * .785, 0], t: [0, h, .08], glow: .15 }); return g.add(gS(.14 * k, 8, 6), core, { t: [0, h + .05, .08], glow: .4 }); },
  mushroom({ h = 3, r = 1.7, c = 0xe8505a, dot = 0xfff0d8, stem = 0xf3e3c8, glow = 0 } = {}) { const g = new Geo().add(lathe([[r * .3, 0], [r * .2, h * .3], [r * .17, h * .7], [r * .3, h * .86]], 9), stem).add(lathe([[r * .2, h * .78], [r * .98, h * .74], [r * 1.02, h * .8], [r * .86, h * .98], [r * .5, h * 1.14], [0, h * 1.2]], 14), c, { glow }).add(lathe([[r * .18, h * .8], [r * .96, h * .75]], 14), dot, { glow: glow * .8 }); for (let i = 0; i < 7; i++) { const a = i * 2.4, q = i ? .4 + .36 * (i % 3) / 2 : 0, d = r * q; g.add(gS(r * .13, 6, 4), dot, { s: [1, .45, 1], t: [Math.cos(a) * d, h * (1.2 - .24 * q * q - .06 * q), Math.sin(a) * d], glow: glow * .5 }); } return g.ao(0, h * .5, .4); },
  cactus({ h = 4, c = 0x4f9e5a } = {}) { const g = new Geo(), arm = (p, r) => g.add(sweep(p, k => r * (k > .93 ? .5 : 1), 8), c); arm([[0, -.2, 0], [0, h * .5, 0], [0, h * .95, 0], [0, h, 0]], .45); arm([[0, h * .45, 0], [.9, h * .47, 0], [1.05, h * .6, 0], [1.05, h * .84, 0], [1.05, h * .87, 0]], .28); arm([[0, h * .32, 0], [-.8, h * .34, 0], [-.95, h * .45, 0], [-.95, h * .64, 0], [-.95, h * .67, 0]], .26); return g.add(gS(.2, 6, 4), 0xff7aa8, { t: [0, h + .05, 0], glow: .3 }).ao(0, 1, .4); },
  /* ---- roccia e cristalli ---- */
  rock({ r = 2, seed = 1, c = 0x8a8078, d = 2 } = {}) { return new Geo().add(rock(r, seed, d), c, { s: [1, .78, 1], t: [0, r * .45, 0] }).ao(0, r * .7, .45); },
  cliff({ w = 10, h = 14, seed = 1, c = 0x8f7a66, top = 0x6fb04a } = {}) { const g = new Geo(); for (let i = 0; i < 6; i++) { const a = i * 1.1 + seed, R = w * (.32 + .1 * (i % 3)), H = h * (1 - .13 * i), x = Math.cos(a) * w * .27 * (i > 0), z = Math.sin(a) * w * .27 * (i > 0); g.add(facet(lathe([[R * 1.12, 0], [R, H * .3], [R * 1.05, H * .34], [R * .86, H * .66], [R * .92, H * .7], [R * .8, H], [0, H + .02]], 7 + i % 3)), i % 2 ? c : dim(c, .86), { r: [0, a, 0], t: [x, 0, z] }); if (top) g.add(gC(R * .86, R * .9, .5, 8), top, { r: [0, a, 0], t: [x, H + .1, z] }); } return g.ao(0, h * .35, .4); },
  island({ r = 8, seed = 1, c = 0xa8785a, top = 0x6fc04f } = {}) { return new Geo().add(facet(lathe([[0, -r * 1.5], [r * .22, -r * 1.2], [r * .4, -r * .8], [r * .74, -r * .4], [r * .96, -r * .1], [r, 0]], 11)), c, { r: [0, seed, 0] }).add(lathe([[r * 1.05, -.6], [r * 1.07, 0], [r * .9, .5], [r * .4, .9], [0, 1]], 14), top); },
  gems({ h = 3, c = 0x4fe0ff, c2 = 0x9a6aff, n = 6, glow = .75, seed = 1, base = 0x4a4050 } = {}) { const g = new Geo(); for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, t = i ? .3 + .3 * (i % 3) : .05, q = h * (i ? .42 + .2 * ((i * 7) % 4) : 1); g.add(crystal(q * .17, q), i % 3 === 2 ? c2 : c, { r: [t * .9, a, 0], t: [Math.sin(a) * h * .16 * (i > 0), 0, Math.cos(a) * h * .16 * (i > 0)], glow }); } if (base) g.add(rock(h * .3, seed, 1), base, { s: [1.2, .4, 1.2] }); return g; },
  stalactite({ h = 6, r = 1, c = 0x6a5a62, seed = 1 } = {}) { const g = new Geo(); for (let i = 0; i < 4; i++) { const a = i * 2.2 + seed, q = 1 - i * .22, d = i ? r * .85 : 0; g.add(facet(lathe([[0, -h * q], [r * q * .22, -h * q * .7], [r * q * .4, -h * q * .55], [r * q * .62, -h * q * .3], [r * q, 0]], 7)), c, { t: [Math.cos(a) * d, 0, Math.sin(a) * d] }); } return g; },
  /* ---- architettura ---- */
  column({ h = 10, r = .8, c = 0xcfc8d8, c2 = 0xa8a0b8, gold = 0 } = {}) { const g = new Geo().add(gB(r * 2.9, r * .7, r * 2.9), c2, { t: [0, r * .35, 0] }).add(lathe([[r * 1.35, r * .7], [r * 1.4, r], [r * 1.05, r * 1.25], [r, r * 1.6], [r * .86, h - r * 2.2], [r * 1.02, h - r * 2], [r * .95, h - r * 1.7], [r * 1.5, h - r * .8]], 12), c).add(gB(r * 3.1, r * .8, r * 3.1), c2, { t: [0, h - r * .4, 0] }); for (let i = 0; i < 6; i++) g.add(gB(r * .16, h - r * 4.4, r * .16), c2, { t: [Math.cos(i * 1.047) * r * .93, h / 2 - r * .2, Math.sin(i * 1.047) * r * .93] }); if (gold) for (const y of [r * 1.5, h - r * 2.1]) g.add(gT(r * 1.03, r * .12, 5, 14), gold, { r: [1.57, 0, 0], t: [0, y, 0], glow: .25 }); return g.ao(0, h * .35, .4); },
  arch({ w = 12, h = 15, t = 1.4, d = 2.2, c = 0xa8a2b8, c2 = 0x857f98, round = false } = {}) { const g = new Geo(), y0 = h * .5, n = 7, H = h - y0; for (const s of [-1, 1]) { g.add(gB(t * 1.5, 1.4, d * 1.35), c2, { t: [s * (w + t * .5), .2, 0] }).add(gB(t, y0, d), c, { t: [s * (w + t * .5), y0 / 2, 0] }).add(gB(t * 1.4, .7, d * 1.2), c2, { t: [s * (w + t * .5), y0, 0] }); for (let i = 0; i < n; i++) { const X = q => (w + t * .5) * Math.cos(q * 1.571), Y = q => y0 + (H + t * .5) * (round ? Math.sin(q * 1.571) : Math.pow(Math.sin(q * 1.571), .82)), a = i / n, b = (i + 1) / n, x0 = X(a), x1 = X(b), v0 = Y(a), v1 = Y(b); g.add(gB(Math.hypot(x1 - x0, v1 - v0) * 1.1, t, d * (i % 2 ? 1 : 1.12)), i % 2 ? c : c2, { r: [0, 0, Math.atan2(v1 - v0, s * (x1 - x0))], t: [s * (x0 + x1) / 2, (v0 + v1) / 2, 0] }); } } return g.add(gB(t * 1.3, t * 2, d * 1.4), c2, { t: [0, h + t * .5, 0] }).ao(0, h * .3, .4); },
  tower({ h = 22, r = 4, c = 0x9a94ac, roof = 0x4a5fa8, win = 0xffc860, flag = 0xe0484a } = {}) { const g = new Geo().add(lathe([[r * 1.25, -4], [r * 1.12, h * .06], [r, h * .12], [r * .94, h * .74], [r * 1.22, h * .8], [r * 1.22, h * .88]], 16), c); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU2; g.add(gB(r * .42, r * .42, r * .3), c, { r: [0, -a + 1.571, 0], t: [Math.cos(a) * r * 1.12, h * .88 + r * .2, Math.sin(a) * r * 1.12] }); } if (roof) g.add(lathe([[r * 1.3, h * .92], [r * .8, h * .92 + r * .9], [r * .32, h * .92 + r * 2.2], [0, h * .92 + r * 3.4]], 14), roof).add(gC(.08, .08, r * .9, 4), 0xd8c060, { t: [0, h * .92 + r * 3.7, 0] }).add(plate([[0, 0], [r * .7, .3], [0, .7]], .06), flag, { t: [0, h * .92 + r * 3.7, 0] }); for (let i = 0; i < 9; i++) { const a = i * 2.1, y = h * (.2 + .055 * i); g.add(plate([[-.35, 0], [.35, 0], [.35, .9], [0, 1.35], [-.35, .9]], .3), win, { r: [0, -a + 1.571, 0], t: [Math.cos(a) * r * .97, y, Math.sin(a) * r * .97], glow: 1.1 }); } return g.ao(-3, h * .2, .45); },
  wall({ w = 14, h = 9, d = 2.4, c = 0x9a94ac } = {}) { const g = new Geo().add(gB(w, h, d), c, { t: [0, h / 2, 0] }).add(gB(w, .5, d * 1.25), dim(c, .82), { t: [0, h - .4, 0] }), n = Math.round(w / 2); for (let i = 0; i < n; i++) g.add(gB(w / n * .58, 1.1, d * .4), c, { t: [-w / 2 + (i + .5) * w / n, h + .5, d * .38] }); return g.ao(0, h * .5, .4); },
  house({ w = 6, d = 5, h = 4.4, c = 0xf6e2bc, roof = 0xd8583c, trim = 0x7a4c30, door = 0x3f8f98, lit = 0xffd070 } = {}) { const g = new Geo(), rh = h * .62; g.add(gB(w, h, d), c, { t: [0, h / 2, 0] }).add(gB(w * 1.04, .5, d * 1.04), trim, { t: [0, .1, 0] }); for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(gB(.3, h, .3), trim, { t: [x * w / 2, h / 2, z * d / 2] }); g.add(plate([[-w * .5, 0], [w * .5, 0], [0, rh]], d * .98), c, { t: [0, h, 0] }); for (const s of [-1, 1]) g.add(gB(Math.hypot(w * .62, rh * 1.15), .32, d * 1.22), roof, { r: [0, 0, -s * Math.atan2(rh * 1.15, w * .62)], t: [s * w * .29, h + rh * .52, 0] }); g.add(gB(.45, .4, d * 1.26), trim, { t: [0, h + rh * 1.08, 0] }).add(gB(1.3, 2.4, .2), door, { t: [-w * .2, 1.2, d / 2 + .06] }).add(gB(1.6, .22, .5), trim, { t: [-w * .2, 2.55, d / 2 + .2] }); for (const [x, y] of [[w * .23, h * .5], [w * .02, h + rh * .3]]) g.add(gB(1.1, 1.1, .16), lit, { t: [x, y, d / 2 + .05], glow: .9 }).add(gB(1.4, .18, .4), trim, { t: [x, y - .65, d / 2 + .15] }).add(gB(.1, 1.1, .22), trim, { t: [x, y, d / 2 + .06] }); for (const s of [-1, 1]) for (const z of [-.25, .25]) g.add(gB(.16, 1, .9), lit, { t: [s * w / 2, h * .55, z * d], glow: .9 }); return g.add(gB(.8, 1.6, .8), trim, { t: [w * .27, h + rh * .95, -d * .2] }).ao(0, h * .5, .35); },
  hut({ r = 2.6, h = 3, c = 0xc99a5e, roof = 0xe0b860 } = {}) { const g = new Geo(); for (let i = 0; i < 12; i++) if (i !== 3) g.add(gC(.2, .22, h, 5), i % 2 ? c : dim(c, .85), { t: [Math.cos(i * .5236) * r, h / 2, Math.sin(i * .5236) * r] }); g.add(gC(r * .96, r * .96, h * .9, 12, true), 0x6a452a, { t: [0, h * .45, 0] }); for (let j = 0; j < 3; j++) for (let i = 0; i < 12; i++) g.add(leaf(r * (1.45 - j * .3), r * .32, { up: -.3, droop: .4, fold: .3, n: 3 }), (i + j) % 2 ? roof : dim(roof, .84), { r: [0, i * .5236 + j * .26, 0], t: [0, h * (1.35 + j * .16), 0] }); return g.ao(0, h, .4); },
  stall({ w = 5, d = 3.4, h = 3, c = 0xff5436, c2 = 0xffffff, goods = [0xffb03a, 0x5ac47a, 0xff5a5a] } = {}) { const g = new Geo(); for (const x of [-1, 1]) for (const z of [-1, 1]) { const H = h + (z < 0 ? .7 : 0); g.add(gC(.1, .12, H, 6), 0x8a5a38, { t: [x * w * .47, H / 2, z * d * .45] }); } for (let i = 0; i < 8; i++) { const x = -w / 2 + (i + .5) * w / 8; g.add(gB(w / 8, .1, d * 1.15), i % 2 ? c : c2, { r: [.2, 0, 0], t: [x, h + .35, 0] }).add(gC(w / 16, w / 16, .1, 8), i % 2 ? c : c2, { r: [1.57, 0, 0], t: [x, h - .02, d * .565] }); } g.add(gB(w * .92, 1, d * .5), 0xa8703f, { t: [0, .5, d * .2] }).add(gB(w * .96, .12, d * .56), 0x8a5a38, { t: [0, 1.04, d * .2] }); goods.forEach((q, j) => { for (let i = 0; i < 7; i++) g.add(gS(.17, 6, 4), q, { t: [(j - 1) * w * .3 + (i % 3 - 1) * .3, 1.24 + (i > 5 ? .22 : 0), d * .2 + ((i / 3 | 0) - 1) * .3] }); }); return g.ao(0, 1.2, .4); },
  lamp({ h = 5, c = 0x3a3f58, light = 0xffd88a } = {}) { return new Geo().add(lathe([[.4, 0], [.42, .3], [.2, .5], [.12, .9], [.1, h * .82], [.2, h * .85]], 8), c).add(gT(.34, .05, 4, 10), c, { t: [0, h * .8, 0] }).add(lathe([[.16, h * .86], [.36, h * .97], [.3, h * 1.02]], 6), light, { glow: 1.4 }).add(gK(.46, .42, 6), c, { t: [0, h * 1.06, 0] }); },
  lantern({ c = 0x5a3a28, light = 0xffc25a, r = .4 } = {}) { const g = new Geo().add(gC(r * .7, r * .8, r * 1.5, 6), light, { t: [0, -r * 1.6, 0], glow: 1.4 }).add(gK(r * 1.1, r * .8, 6), c, { t: [0, -r * .5, 0] }).add(gC(r * .95, r * .8, r * .3, 6), c, { t: [0, -r * 2.5, 0] }).add(gT(r * .25, r * .06, 4, 8), c); for (let i = 0; i < 6; i++) g.add(gB(r * .1, r * 1.6, r * .1), c, { t: [Math.cos(i * 1.047 + .52) * r * .82, -r * 1.6, Math.sin(i * 1.047 + .52) * r * .82] }); return g; },
  torch({ c = 0x4a3a34, flame = 0xffa030 } = {}) { return new Geo().add(gB(.4, 1, .16), c, { t: [0, 0, .08] }).add(sweep([[0, -.2, .1], [0, .1, .5], [0, .5, .62]], k => .1 + .05 * k, 6), c).add(lathe([[.12, .4], [.3, .75], [.34, .8]], 8), c, { t: [0, 0, .62] }).add(lathe([[.2, .7], [.3, 1], [.14, 1.45], [0, 1.9]], 7), flame, { t: [0, 0, .62], glow: 1.6 }).add(lathe([[.1, .75], [.17, 1], [0, 1.45]], 6), 0xfff0a0, { t: [0, 0, .75], glow: 2 }); },
  chandelier({ r = 2.4, c = 0xc9a040, n = 8, drop = 3 } = {}) { const g = new Geo().add(gC(.06, .06, drop, 4), 0x4a4048, { t: [0, drop / 2, 0] }).add(gT(r, .12, 6, 24), c, { r: [1.57, 0, 0] }).add(gT(r * .55, .09, 6, 18), c, { r: [1.57, 0, 0], t: [0, .8, 0] }).add(gS(.34, 8, 6), c, { t: [0, -.2, 0] }); for (let i = 0; i < n; i++) { const a = i / n * TAU2, x = Math.cos(a) * r, z = Math.sin(a) * r; g.add(sweep([[0, -.2, 0], [x * .5, -.45, z * .5], [x, 0, z]], .05, 4), c).add(gC(.11, .11, .55, 6), 0xfff4dc, { t: [x, .35, z] }).add(gK(.12, .45, 5), 0xffc860, { t: [x, .85, z], glow: 1.8 }); } return g; },
  banner({ w = 1.8, h = 5, c = 0xb02a48, gold = 0xe8c25a } = {}) { const g = new Geo(), q = new THREE.PlaneGeometry(w, h, 3, 8).translate(0, -h / 2, 0), P = q.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < -h + .01) P.setY(i, -h + Math.abs(P.getX(i)) * .7); g.add(q, c); for (const s of [-1, 1]) g.add(gP(w * .1, h * .86), gold, { t: [s * w * .4, -h * .46, .03], glow: .2 }); return g.add(plate(starPts(w * .3, w * .14, 4), .04), gold, { t: [0, -h * .42, .04], glow: .3 }).add(gC(.07, .07, w * 1.25, 6), gold, { r: [0, 0, 1.571] }); },
  window({ w = 1.6, h = 5, c = 0xffc870, c2 = 0x6ab8ff, frame = 0x5a5468, glow = 1 } = {}) { const g = new Geo(), y = h * .62, S = (k, b) => [[-w * k, b], [w * k, b], [w * k, y], [w * .58 * k, h * .84], [0, h * (k < 1 ? .95 : 1)], [-w * .58 * k, h * .84], [-w * k, y]]; g.add(plate(S(1, 0), .2), frame).add(plate(S(.85, .2), .26), c, { glow }); for (let i = 0; i < 4; i++) g.add(plate([[-w * .3, 0], [0, h * .08], [w * .3, 0], [0, -h * .08]], .3), i % 2 ? c2 : 0xff6a7a, { t: [0, h * (.2 + i * .19), 0], glow }); return g.add(gB(.12, h * .9, .34), frame, { t: [0, h * .47, 0] }).add(gB(w * 1.7, .12, .34), frame, { t: [0, y * .5, 0] }).add(gB(w * 1.7, .12, .34), frame, { t: [0, y, 0] }); },
  statue({ h = 6, c = 0x9a96a8 } = {}) { const g = new Geo().add(gB(2.6, 1, 2.6), c, { t: [0, .5, 0] }).add(gB(2.1, .3, 2.1), c, { t: [0, 1.15, 0] }).add(lathe([[.95, 1.3], [.8, 2.4], [.62, 3.1], [.85, 3.9], [.9, 4.4], [.3, 4.75], [.28, 4.9]], 10), c).add(gS(.42, 9, 7), c, { t: [0, 5.2, 0] }).add(lathe([[.5, 5.1], [.48, 5.45], [.2, 5.75], [0, 5.95]], 9), c).add(sweep([[.8, 4.2, 0], [1.05, 3.4, .3], [.5, 2.9, .9]], .22, 6), c).add(sweep([[-.8, 4.2, 0], [-1.05, 3.4, .3], [-.1, 3, .95]], .22, 6), c).add(gB(.22, 3.6, .1), c, { t: [.2, 2.9, 1] }).add(gB(1.1, .18, .2), c, { t: [.2, 3.9, 1] }); return new Geo().merge(g, { s: h / 6 }).ao(0, h * .4, .4); },
  skyscraper({ w = 12, h = 60, c = 0x2a2744, neon = 0x29f0ff, neon2 = 0xff2fa0, seed = 1 } = {}) { const g = new Geo(), R = rng(seed * 91), t = 2 + (seed % 3); let y = 0, W = w; for (let i = 0; i < t; i++) { const H = i === t - 1 ? h - y : h * (.3 + R() * .12); g.add(gB(W, H, W * .9), c, { t: [0, y + H / 2, 0] }).add(gB(W * 1.05, .5, W * .95), i % 2 ? neon2 : neon, { t: [0, y + H, 0], glow: 1.2 }); for (const s of [-1, 1]) g.add(gB(.3, H * .94, .3), i % 2 ? neon : neon2, { t: [s * W / 2, y + H / 2, W * .45], glow: 1.1 }); y += H; W *= .74; } return g.add(gC(.1, .25, h * .16, 5), c, { t: [0, h * 1.08, 0] }).add(gS(.4, 6, 5), 0xff4a5a, { t: [0, h * 1.16, 0], glow: 2 }); },
  mineFrame({ w = 11, h = 9, c = 0x8a5c38, light = 0xffc25a } = {}) { const g = new Geo(), c2 = dim(c, .8); for (const s of [-1, 1]) g.add(gB(.9, h * 1.04, .9), c, { r: [0, 0, s * .09], t: [s * w, h / 2 - .4, 0] }).add(gB(.55, 3.6, .5), c2, { r: [0, 0, s * .8], t: [s * (w - 1.7), h - 1.6, 0] }).add(gB(1.2, .5, 1.2), 0x5a5a68, { t: [s * w * .98, h * .3, 0] }); return g.add(gB(w * 2.15, 1, 1.05), c, { t: [0, h, 0] }).add(gB(w * 1.7, .3, .5), c2, { t: [0, h + .65, .3] }).add(gC(.04, .04, 1.4, 4), 0x2a2426, { t: [w * .55, h - 1.1, 0] }).add(gS(.36, 7, 5), light, { t: [w * .55, h - 2, 0], glow: 1.7 }).add(gK(.55, .4, 7), 0x4a4a58, { t: [w * .55, h - 1.6, 0] }).ao(-1, h * .4, .4); },
  rib({ w = 12, h = 12, t = .5, d = .7, c = 0xdfeef6, c2 = 0x35d0e8 } = {}) { const g = new Geo(), n = 14; for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, x0 = Math.cos(a) * w, x1 = Math.cos(b) * w, y0 = Math.sin(a) * h, y1 = Math.sin(b) * h, l = Math.hypot(x1 - x0, y1 - y0) * 1.05, r = Math.atan2(y1 - y0, x1 - x0); g.add(gB(l, t, d), c, { r: [0, 0, r], t: [(x0 + x1) / 2, (y0 + y1) / 2, 0] }).add(gB(l, t * .3, d * .35), c2, { r: [0, 0, r], t: [(x0 + x1) / 2 * .965, (y0 + y1) / 2 * .965, 0], glow: 1.1 }); } return g; },
  /* ---- oggetti ---- */
  crate({ s = 1.6, c = 0xb8814a } = {}) { const g = new Geo().add(gB(s * .92, s * .92, s * .92), c, { t: [0, s / 2, 0] }), d = dim(c, .72); for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(gB(s * .16, s, s * .16), d, { t: [x * s * .44, s / 2, z * s * .44] }); for (const y of [.08, .92]) for (const q of [-1, 1]) g.add(gB(s, s * .16, s * .1), d, { t: [0, s * y, q * s * .46] }).add(gB(s * .1, s * .16, s), d, { t: [q * s * .46, s * y, 0] }); for (const q of [-1, 1]) g.add(gB(s * 1.1, s * .14, s * .06), d, { r: [0, 0, q * .7], t: [0, s / 2, q * s * .47] }); return g.ao(0, s * .5, .35); },
  barrel({ r = .7, h = 1.7, c = 0xa86a3a, hoop = 0x4a4a58 } = {}) { const g = new Geo().add(lathe([[0, 0], [r * .8, 0], [r, h * .35], [r, h * .65], [r * .8, h], [r * .7, h], [r * .7, h * .95], [0, h * .95]], 12), c); for (const y of [.18, .5, .82]) g.add(gT(r * (y === .5 ? 1.02 : .93), r * .06, 4, 14), hoop, { r: [1.57, 0, 0], t: [0, h * y, 0] }); return g.ao(0, h * .4, .35); },
  chest({ c = 0x9a5a30, gold = 0xffd050 } = {}) { const g = new Geo().add(gB(2.2, 1, 1.4), c, { t: [0, .5, 0] }).add(gC(.7, .7, 2.2, 10), c, { r: [0, 0, 1.571], t: [0, 1.35, -.45] }).add(gS(.62, 9, 5), gold, { s: [1.5, .6, .9], t: [0, 1, .1], glow: .6 }); for (const x of [-.75, .75]) g.add(gB(.3, 1.04, 1.46), gold, { t: [x, .5, 0], glow: .2 }); return g; },
  boat({ l = 7, c = 0xc05a3c, c2 = 0xf4e6c8, sail = 0xfff4e0 } = {}) { const g = new Geo(), p = [], ix = [], n = 10, W = k => l * .19 * Math.pow(1 - Math.pow(Math.min(1, Math.abs(k)), 2.6), .7) + .03; for (let i = 0; i <= n; i++) { const k = i / n * 2 - 1, w = W(k), y = .9 + .7 * k * k, z = k * l / 2; p.push(-w, y, z, -w * .7, .2 + .3 * k * k, z * .95, 0, -.35 + .5 * k * k, z * .88, w * .7, .2 + .3 * k * k, z * .95, w, y, z); if (i) for (let j = 0; j < 4; j++) { const a = (i - 1) * 5 + j, b = a + 5; ix.push(a, b, a + 1, a + 1, b, b + 1); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); q.computeVertexNormals(); g.add(q, c); for (const s of [-1, 1]) g.add(sweep(Array.from({ length: 9 }, (_, i) => { const k = i / 4 - 1; return [s * W(k), .92 + .7 * k * k, k * l / 2]; }), .1, 5), c2); for (const z of [-.22, .1]) g.add(gB(l * .34, .12, .6), c2, { t: [0, .72, z * l] }); if (sail) g.add(gC(.08, .12, l * .9, 6), 0x8a5a38, { t: [0, l * .45, .2] }).add(plate([[.1, 0], [l * .42, .2], [.1, l * .72]], .06), sail, { r: [0, 1.571, 0], t: [0, l * .16, .1] }).add(plate([[-.1, 0], [-l * .3, .2], [-.1, l * .55]], .06), c, { r: [0, 1.571, 0], t: [0, l * .16, .1] }); return g; },
  ship({ l = 34, c = 0x7a4a30, trim = 0xe0b050, sail = 0xf6ead0 } = {}) { const g = new Geo(), n = 14, p = [], ix = [], W = k => l * .15 * Math.pow(1 - Math.pow(clamp(k, 0, 1), 2.8), .75) * (k < -.7 ? 1 - (-.7 - k) : 1) + .05, Y = k => l * (.13 + .07 * k * k + (k < -.45 ? .07 : 0)); for (let i = 0; i <= n; i++) { const k = i / n * 2 - 1, w = W(k), z = k * l / 2; p.push(-w, Y(k), z, -w * 1.06, l * .06, z, -w * .55, -l * .03, z * .94, 0, -l * .06, z * .88, w * .55, -l * .03, z * .94, w * 1.06, l * .06, z, w, Y(k), z); if (i) for (let j = 0; j < 6; j++) { const a = (i - 1) * 7 + j, b = a + 7; ix.push(a, b, a + 1, a + 1, b, b + 1); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); q.computeVertexNormals(); g.add(q, c); for (const s of [-1, 1]) for (const [y, r] of [[1, .28], [.6, .18]]) g.add(sweep(Array.from({ length: 13 }, (_, i) => { const k = i / 6 - 1; return [s * W(k) * (y < 1 ? 1.07 : 1), Y(k) * y, k * l / 2]; }), r, 5), trim); g.add(gB(l * .28, .3, l * .72), 0xb8854e, { t: [0, l * .11, 0] }).add(gB(l * .27, l * .12, .3), c, { t: [0, l * .17, -l * .49] }); for (let i = 0; i < 4; i++) g.add(gB(l * .04, l * .045, .2), 0xffd880, { t: [(i - 1.5) * l * .06, l * .17, -l * .5], glow: 1.2 }); for (const [z, h] of [[.2, .8], [-.12, .95], [-.36, .66]]) { g.add(gC(.2, .42, l * h, 7), 0x6a4430, { t: [0, l * h / 2 + 1, z * l] }); for (const [y, w, H] of [[.3, .24, .26], [.68, .18, .18]]) { const sw = new THREE.PlaneGeometry(l * w * 2, l * H, 6, 4), P = sw.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, l * .07 * Math.cos(P.getX(i) / (l * w) * 1.3) * Math.cos(P.getY(i) / (l * H) * 2.4)); sw.computeVertexNormals(); g.add(sw, sail, { t: [0, l * h * y + H * l * .5, z * l + .3] }).add(gC(.12, .12, l * w * 2.2, 5), 0x6a4430, { r: [0, 0, 1.571], t: [0, l * h * y + H * l, z * l + .2] }); } } return g.add(sweep([[0, l * .19, l * .47], [0, l * .28, l * .66]], .2, 5), 0x6a4430); },
  buoy({ c = 0xff5436, c2 = 0xffffff } = {}) { return new Geo().add(lathe([[0, -.6], [.7, -.35], [.85, 0], [.7, .3], [.32, .55]], 10), c).add(gT(.8, .14, 5, 12), c2, { r: [1.57, 0, 0], t: [0, .05, 0] }).add(gC(.1, .3, 1.5, 7), c2, { t: [0, 1.2, 0] }).add(gS(.24, 7, 5), 0xffd84a, { t: [0, 2.05, 0], glow: 1.3 }); },
  umbrella({ r = 2.2, c = 0xff6a5a, c2 = 0xffffff } = {}) { const g = new Geo().add(gC(.07, .07, 3, 5), 0xf0e4d0, { t: [0, 1.4, 0] }); for (let i = 0; i < 10; i++) g.add(new THREE.CylinderGeometry(.05, r, .8, 1, 1, true, i * .6283, .6283), i % 2 ? c : c2, { t: [0, 2.8, 0] }); return g.add(gS(.12, 6, 4), c, { t: [0, 3.25, 0] }); },
  minecart({ c = 0x6a6a7a, wood = 0x8a5c38, load = 0x5ae8ff } = {}) { const g = new Geo().add(plate([[-1.3, 0], [1.3, 0], [1.65, 1.6], [-1.65, 1.6]], 3.4, .08), c, { t: [0, .8, 0] }).add(gB(3.5, .25, 3.8), wood, { t: [0, 2.4, 0] }); for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(gC(.55, .55, .3, 12), 0x3a3a48, { r: [0, 0, 1.571], t: [x * 1.15, .5, z * 1.1], an: 'spinx', pv: [x * 1.15, .5, z * 1.1], sp: 1.5 }); if (load) for (let i = 0; i < 6; i++) g.add(crystal(.4, 1.3 + (i % 3) * .3), i % 2 ? load : 0xc87aff, { r: [(i % 3 - 1) * .4, i, 0], t: [(i % 3 - 1) * .8, 2.2, (i / 3 | 0) * 1.4 - .7], glow: .8 }); return g; },
  cloud({ r = 6, seed = 1, c = 0xffffff, c2 = 0xe4eeff } = {}) { const g = new Geo(); [[0, 0, 0, 1], [1, -.1, .1, .74], [-1.05, -.12, -.1, .78], [.45, .3, -.3, .7], [-.5, .28, .3, .66], [1.7, -.3, 0, .46], [-1.75, -.3, .1, .48]].forEach(([x, y, z, q], i) => g.add(blob(r * q * .62, seed + i, q > .72 ? 2 : 1, .07), i % 2 ? c2 : c, { s: [1, .74, 1], t: [x * r, y * r * .6, z * r], glow: .22 })); return g; },
  balloon({ r = 4, c = 0xff5a5a, c2 = 0xffe08a, basket = 0xa8703f } = {}) { const g = new Geo(); for (let i = 0; i < 12; i++) g.add(new THREE.SphereGeometry(r, 2, 10, i * .5236, .5236, 0, 2.5), i % 2 ? c : c2, { s: [1, 1.12, 1], t: [0, r * 2.4, 0] }); g.add(gC(r * .62, r * .36, r * .5, 12, true), c, { t: [0, r * 1.3, 0] }).add(gB(r * .42, r * .36, r * .42), basket, { t: [0, r * .2, 0] }); for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(sweep([[x * r * .2, r * .38, z * r * .2], [x * r * .27, r * 1.1, z * r * .27]], .04, 4), 0x5a3a28); return g; },
  gate({ w = 10, c = 0xff4a5a, c2 = 0xfff0c0 } = {}) { const g = new Geo(); for (const s of [-1, 1]) g.add(gC(.35, .5, 3.4, 8), 0x4a4a58, { t: [s * w / 2, 1.7, 0] }).add(gS(.4, 8, 6), c, { t: [s * w / 2, 3.6, 0], glow: 1.4 }); for (let i = 0; i < 8; i++) for (const y of [1, 2.2]) g.add(gB(w / 8 * .98, .55, .25), i % 2 ? c : c2, { t: [-w / 2 + (i + .5) * w / 8, y, 0], glow: .5 }); return g; },
  /* ---- mare ---- */
  coral({ h = 3, c = 0xff6a8a, seed = 1, kind = 0 } = {}) { const g = new Geo(); if (kind === 1) { for (let i = 0; i < 7; i++) { const a = i * 2.4 + seed, d = .3 + i % 3 * .3, H = h * (.5 + .14 * (i % 4)); g.add(lathe([[H * .12, 0], [H * .1, H * .4], [H * .2, H * .9], [H * .23, H], [H * .13, H * .94], [H * .08, H * .6]], 8), i % 2 ? c : dim(c, .82), { r: [.12, a, 0], t: [Math.cos(a) * d * h * .3, 0, Math.sin(a) * d * h * .3], glow: .12 }); } return g.ao(0, h * .5, .4); } const br = (p, a, t, l, r, n) => { const q = [p[0] + Math.sin(t) * Math.cos(a) * l, p[1] + Math.cos(t) * l, p[2] + Math.sin(t) * Math.sin(a) * l]; g.add(sweep([p, [(p[0] + q[0]) / 2 + .05, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], q], k => r * (1 - .35 * k), 5), c, { glow: .12 }); if (n) for (let i = 0; i < 3; i++) br(q, a + i * 2.1 + seed, t * .6 + .35, l * .68, r * .68, n - 1); else g.add(gS(r * .8, 5, 4), 0xfff0e0, { t: q, glow: .3 }); }; for (let i = 0; i < 3; i++) br([0, 0, 0], i * 2.1 + seed, .3, h * .42, h * .08, 1); return g.ao(0, h * .4, .4); },
  seaweed({ h = 4, c = 0x3faf7a } = {}) { const g = new Geo(); for (let i = 0; i < 5; i++) { const a = i * 1.26; g.add(sweep(Array.from({ length: 7 }, (_, j) => [Math.cos(a) * .4 + Math.sin(j * .9 + i) * .22, j / 6 * h * (.7 + .1 * i), Math.sin(a) * .4 + Math.cos(j * .8 + i) * .2]), k => .2 * (1 - k * .8), 4, .3), i % 2 ? c : dim(c, 1.25)); } return g; },
  starfish({ r = .7, c = 0xff8a4a } = {}) { return new Geo().add(plate(starPts(r, r * .42), .16, .1), c, { r: [-1.571, 0, 0], t: [0, .16, 0], glow: .1 }); },
  /* ---- creature: parti animate, materiale {anim:'parts'} (C.mat('creature')) ---- */
  fish({ c = 0xffa62e, c2 = 0xffffff, l = 1.6 } = {}) { const g = new Geo().add(gS(.5, 10, 8), c, { s: [.5, .82, 1.4] }).add(gT(.36, .07, 4, 12), c2, { s: [.56, 1, 1], t: [0, 0, .22] }).add(gT(.34, .06, 4, 12), c2, { s: [.52, .9, 1], t: [0, 0, -.25] }).add(plate([[0, 0], [-.55, .5], [-.4, 0], [-.55, -.5]], .05), c, { r: [0, -1.571, 0], t: [0, 0, -.6], an: 'wag', pv: [0, 0, -.55], sp: 2.4, am: .7 }).add(plate([[-.3, 0], [.25, 0], [-.35, .4]], .05), c2, { r: [0, -1.571, 0], t: [0, .36, 0] }); for (const s of [-1, 1]) g.add(leaf(.4, .14, { up: 0, droop: .3, n: 3 }), c2, { r: [0, s * 2.2, 0], t: [s * .22, -.08, .15] }).add(gS(.1, 6, 5), 0xffffff, { t: [s * .19, .12, .48] }).add(gS(.055, 5, 4), 0x14181d, { t: [s * .25, .12, .53] }); return new Geo().merge(g, { s: l / 1.6 }); },
  whale({ l = 16, c = 0x3f6fa8, c2 = 0xdfeefa } = {}) { const g = new Geo(), P = Array.from({ length: 12 }, (_, i) => [0, Math.sin(i / 11 * 2.4) * .7 - .4, 8 - i * 1.35]); g.add(sweep(P, k => 2.7 * Math.pow(Math.sin(Math.PI * Math.min(1, k * .93 + .05)), .55) * (1 - .45 * k) + .08, 12), c).add(gS(2.2, 12, 8), c2, { s: [.92, .62, 2], t: [0, -.8, 3.6] }); for (const s of [-1, 1]) g.add(leaf(4.4, .9, { up: 0, droop: .35, fold: .1 }), c, { r: [0, s * 2.1, 0], t: [s * 1.9, -.7, 2.6], an: 'flap', pv: [0, -.7, 2.6], sp: .25, am: .3 }).add(leaf(3, .9, { up: .1, droop: .2 }), c, { r: [0, s * 2.25, 0], t: [0, .2, -6.6], an: 'walk', pv: [0, .2, -6], sp: .3, am: .3 }).add(gS(.22, 7, 5), 0x14181d, { t: [s * 2.02, .1, 5.2] }).add(gS(.08, 5, 4), 0xffffff, { t: [s * 2.2, .2, 5.3], glow: .5 }); return new Geo().merge(g, { s: l / 16 }); },
  jelly({ r = 1.2, c = 0xff9ae0, glow = .5 } = {}) { const g = new Geo().add(lathe([[r, 0], [r * 1.05, r * .2], [r * .8, r * .7], [r * .4, r * .95], [0, r]], 14), c, { glow, an: 'pulse', sp: .6, am: .1 }).add(gS(r * .4, 8, 6), 0xffffff, { t: [0, r * .45, 0], glow: 1 }); for (let i = 0; i < 8; i++) { const a = i * .785; g.add(sweep(Array.from({ length: 6 }, (_, j) => [Math.cos(a) * r * (.75 - j * .06) + Math.sin(j * 1.3 + i) * .12, -j * r * .42, Math.sin(a) * r * (.75 - j * .06) + Math.cos(j * 1.2 + i) * .12]), k => .07 * (1 - k * .6), 4), c, { glow: glow * .8, an: 'wag', sp: .4, am: .25, ph: i * .1 }); } return g; },
  turtle({ c = 0x5fae6a, shell = 0x8a5c38 } = {}) { const g = new Geo().add(gS(1, 12, 7), shell, { s: [1, .5, 1.2], t: [0, .1, 0] }).add(gS(.95, 12, 5), 0xf0dcb0, { s: [1, .3, 1.18], t: [0, -.05, 0] }).add(gS(.36, 9, 7), c, { s: [1, .9, 1.2], t: [0, .15, 1.45] }); for (let i = 0; i < 7; i++) { const a = i * 1.047; g.add(gC(.26, .32, .08, 6), 0xb07a48, { r: i ? [Math.sin(a) * .4, 0, -Math.cos(a) * .4] : null, t: i ? [Math.cos(a) * .52, .48, Math.sin(a) * .62] : [0, .6, 0] }); } for (const s of [-1, 1]) g.add(leaf(1.4, .34, { up: 0, droop: .2, fold: 0 }), c, { r: [0, s * 1.9, 0], t: [s * .6, 0, .7], an: 'flap', pv: [0, 0, .7], sp: .5, am: .5 }).add(leaf(.8, .25, { up: 0, droop: .1, fold: 0 }), c, { r: [0, s * 2.6, 0], t: [s * .5, 0, -.9] }).add(gS(.07, 5, 4), 0x14181d, { t: [s * .26, .25, 1.72] }); return g; },
  crab({ c = 0xff5a3c, c2 = 0xffb08a } = {}) { const g = new Geo().add(gS(1, 12, 8), c, { s: [1.25, .6, .9], t: [0, 1, 0] }).add(gS(.9, 12, 6), c2, { s: [1.15, .45, .86], t: [0, .82, .06] }); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) g.add(sweep([[s * .9, .9, .4 - i * .4], [s * 1.6, 1.15, .5 - i * .5], [s * 1.95, 0, .6 - i * .6]], k => .14 - .07 * k, 5), c, { an: 'walk', pv: [s * .9, .9, .4 - i * .4], ph: i * .33 + (s > 0 ? .5 : 0), sp: 2.6, am: .3 }); g.add(sweep([[s, 1, .5], [s * 1.6, 1.3, 1], [s * 1.5, 1.8, 1.3]], .17, 6), c).add(gS(.48, 9, 7), c, { s: [.8, 1.15, .6], t: [s * 1.5, 2.2, 1.35] }).add(gK(.2, .7, 5), c2, { r: [0, 0, s * .3], t: [s * 1.3, 2.7, 1.38] }).add(gK(.17, .6, 5), c2, { r: [0, 0, -s * .35], t: [s * 1.72, 2.66, 1.38] }).add(gC(.06, .06, .6, 5), c, { t: [s * .32, 1.6, .5] }).add(gS(.24, 8, 6), 0xffffff, { t: [s * .32, 1.98, .52] }).add(gS(.12, 6, 5), 0x14181d, { t: [s * .32, 2, .7] }); } return g; },
  bird({ c = 0xffffff, c2 = 0xffb03a, w = 0xd0dcea } = {}) { const g = new Geo().add(gS(.42, 9, 7), c, { s: [.8, .8, 1.5] }).add(gS(.27, 8, 6), c, { t: [0, .22, .68] }).add(gK(.1, .36, 5), c2, { r: [1.571, 0, 0], t: [0, .18, 1.05] }).add(leaf(.7, .24, { up: .1, droop: .1, n: 3 }), w, { r: [0, 3.14, 0], t: [0, 0, -.45] }); for (const s of [-1, 1]) g.add(plate([[0, -.3], [.9, -.12], [1.7, -.42], [1.1, .3], [0, .34]].map(([x, y]) => [x * s, y]), .06), w, { r: [-1.571, 0, 0], t: [s * .2, .12, 0], an: 'flap', pv: [0, .1, 0], sp: 1.7, am: .6 }).add(gS(.05, 5, 4), 0x14181d, { t: [s * .2, .28, .82] }); return g; },
  bat({ c = 0x4a3560, w = 0x7a4a86, eye = 0xffd84a } = {}) { const g = new Geo().add(gS(.42, 9, 7), c, { s: [.9, 1, .9] }).add(gS(.3, 8, 6), c, { t: [0, .4, .14] }); for (const s of [-1, 1]) g.add(gK(.13, .36, 4), c, { t: [s * .19, .74, .1] }).add(gS(.07, 5, 4), eye, { t: [s * .12, .44, .4], glow: 1.4 }).add(plate([[0, .28], [.8, .75], [1.7, .5], [1.45, -.1], [1.05, .1], [.72, -.3], [.4, 0], [0, -.3]].map(([x, y]) => [x * s, y]), .05), w, { t: [s * .15, .05, 0], an: 'flap', pv: [0, .05, 0], sp: 2.6, am: .65 }); return g; },
  monkey({ c = 0x8a5a34, face = 0xf0c08a, shirt = 0 } = {}) { const g = new Geo().add(lathe([[.4, .9], [.62, 1.2], [.6, 1.7], [.42, 2.15], [.2, 2.3]], 10), shirt || c).add(gS(.56, 11, 8), c, { t: [0, 2.75, .04] }).add(gS(.46, 10, 7), face, { s: [.95, .85, .6], t: [0, 2.68, .34] }).add(gS(.24, 8, 6), face, { s: [1.3, .8, .8], t: [0, 2.5, .56] }).add(gB(.3, .05, .05), 0x5a2a20, { t: [0, 2.45, .77] }).add(sweep([[0, 1.1, -.45], [0, 1, -1], [.15, 1.6, -1.4], [.3, 2.2, -1.2], [.15, 2.3, -.95]], .1, 6), c, { an: 'wag', pv: [0, 1.1, -.45], sp: .8, am: .35 }); for (const s of [-1, 1]) { const A = { an: 'walk', pv: [s * .5, 2, 0], ph: s > 0 ? .5 : 0, sp: 1.4, am: .6 }, B = { an: 'walk', pv: [s * .28, 1.05, 0], ph: s > 0 ? 0 : .5, sp: 1.4, am: .5 }; g.add(gS(.2, 8, 6), c, { s: [.5, 1, 1], t: [s * .6, 2.8, 0] }).add(gS(.13, 7, 5), face, { s: [.5, 1, 1], t: [s * .66, 2.8, .06] }).add(gS(.1, 6, 5), 0x14181d, { t: [s * .18, 2.82, .58] }).add(sweep([[s * .5, 2, 0], [s * .8, 1.55, .15], [s * .72, 1.05, .4]], .14, 6), c, A).add(gS(.18, 7, 5), face, { t: [s * .72, 1, .42], ...A }).add(sweep([[s * .28, 1.05, 0], [s * .34, .55, .15], [s * .32, .12, 0]], .17, 6), c, B).add(gS(.2, 7, 5), face, { s: [.9, .5, 1.4], t: [s * .32, .1, .12], ...B }); } return g; },
  knight({ c = 0xb8bccc, c2 = 0xb02a48, gold = 0xe8c25a } = {}) { const g = new Geo().add(lathe([[.5, 1.3], [.62, 1.7], [.78, 2.5], [.5, 3], [.24, 3.1]], 10), c).add(lathe([[.9, .95], [.7, 1.4], [.62, 1.75]], 10), c2).add(lathe([[.4, 3.05], [.5, 3.3], [.48, 3.8], [.28, 4.1], [0, 4.2]], 10), c).add(gB(.62, .13, .2), 0x1a1a28, { t: [0, 3.62, .42] }).add(gB(.09, .5, .12), gold, { t: [0, 3.62, .5] }).add(leaf(1.1, .2, { up: .6, droop: 1.1 }), c2, { r: [0, 3.14, 0], t: [0, 4.15, 0] }); for (const s of [-1, 1]) { const B = { an: 'walk', pv: [s * .32, 1.3, 0], ph: s > 0 ? 0 : .5, sp: .9, am: .5 }; g.add(gS(.36, 8, 6), gold, { s: [1, .8, 1], t: [s * .82, 2.8, 0] }).add(sweep([[s * .85, 2.7, 0], [s, 2.1, .15], [s * .9, 1.6, .5]], .19, 6), c).add(sweep([[s * .32, 1.3, 0], [s * .34, .7, .1], [s * .34, .1, 0]], .23, 6), c, B).add(gB(.42, .26, .74), c, { t: [s * .34, .12, .14], ...B }); } return g.add(gC(.06, .06, 4.6, 6), 0x7a5236, { t: [1, 2.2, .6] }).add(gK(.2, .8, 4), c, { t: [1, 4.8, .6] }); },
  ghost({ c = 0xe8f4ff, eye = 0x2a2a48 } = {}) { const q = lathe([[1.05, .2], [.9, .8], [.85, 1.6], [.7, 2.2], [.35, 2.6], [0, 2.7]], 14), P = q.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < .5) P.setY(i, .2 + .3 * Math.sin(Math.atan2(P.getZ(i), P.getX(i)) * 6)); const g = new Geo().add(q, c, { glow: .35 }); for (const s of [-1, 1]) g.add(gS(.14, 7, 5), eye, { s: [.8, 1.4, .5], t: [s * .27, 1.95, .7] }).add(leaf(.7, .2, { up: .4, droop: .8 }), c, { r: [0, s * 1.2, 0], t: [s * .7, 1.5, .2], glow: .35, an: 'flap', pv: [0, 1.5, 0], sp: .8, am: .4 }); return g.add(gS(.16, 7, 5), eye, { s: [1, .7, .4], t: [0, 1.6, .78] }); },
  spikeBall({ r = 1.6, c = 0x5a5468, c2 = 0xd8d4e4 } = {}) { const A = { t: [0, r, 0], an: 'spinx', pv: [0, r, 0] }, g = new Geo().add(gS(r, 14, 10), c, A), v = new V3(), Y = new V3(0, 1, 0); for (let i = 0; i < 16; i++) { const y = 1 - (i + .5) / 8, q = Math.sqrt(1 - y * y), a = i * 2.4; v.set(Math.cos(a) * q, y, Math.sin(a) * q); g.add(gK(r * .2, r * .5, 5).translate(0, r * 1.18, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, v)), c2, A); } return g; },
  boulder({ r = 3, c = 0x8a7a68, seed = 2 } = {}) { return new Geo().add(rock(r * .92, seed, 2), c, { t: [0, r, 0], an: 'spinx', pv: [0, r, 0], sp: .7 }); },
  person({ c = 0xff6a5a, skin = 0xf0c09a, hair = 0x4a3020 } = {}) { const g = new Geo().add(lathe([[.32, .85], [.4, 1.2], [.42, 1.6], [.2, 1.85]], 8), c).add(gS(.34, 9, 7), skin, { t: [0, 2.15, 0] }).add(gS(.37, 9, 5), hair, { s: [1, .8, 1], t: [0, 2.28, -.06] }); for (const s of [-1, 1]) g.add(sweep([[s * .16, .9, 0], [s * .18, .05, 0]], .13, 5), 0x3a4a78).add(sweep([[s * .38, 1.65, 0], [s * .62, 2.1, .1], [s * .55, 2.6, .1]], .1, 5), c, { an: 'flap', pv: [s * .38, 1.65, 0], sp: 1.6, am: .35, ph: s * .2 }).add(gS(.05, 5, 4), 0x14181d, { t: [s * .12, 2.18, .32] }); return g; }
};

/* ====================================================================
   KIT DELLE MAPPE: tutto ciò che def.build(C) può usare. Vedi KIT.md
   ==================================================================== */
function customKit(track, K) {
  const { def, main, p, G, W, U, uT, rnd, wmat, smat, sun, seaY, L, pt, cyl, dl, hl, road } = K, col = h => new THREE.Color(h), F = newFrame(), F2 = newFrame(), M = new THREE.Matrix4(), v = new V3(), v2 = new V3(), q4 = new THREE.Quaternion();
  let cur = { g: G, sec: null }; const secs = [], culls = [], ups = [], acts = [], geoC = {}, zones = main.zones, covers = [], gates = [], dims = {}, terrains = [], timers = [];
  const HEYE = new V3(1, 1, 1), S = u => main.sOf(u), P0 = track.paths, FAR = def.fogFar || 1300;
  const cyc = d => { d %= L; if (d < 0) d += L; return d > L / 2 ? d - L : d; }, toMain = (path, s) => path.kind === 'main' ? s : path.s0 + (path.s1 - path.s0) * clamp(s / path.len, 0, 1);
  const presets = { creature: { anim: 'parts' }, foliage: { anim: 'wind' }, float: { anim: 'float' }, flag: { anim: 'flag' }, swim: { anim: 'swim' }, bob: { anim: 'bob' }, turn: { anim: 'turn' }, flame: { anim: 'flame' }, ...Object.fromEntries(Object.keys(PAT).map(k => [k, { pat: k }])) };
  const mat = o => !o ? wmat() : o.isMaterial ? o : wmat(typeof o === 'string' ? presets[o] || {} : o);
  const reg = (m, c, r, far) => { culls.push({ m, c, r, far: Math.min(far || FAR, FAR * 1.1) + r }); return m; };
  const put = m => { m.matrixAutoUpdate = false; cur.g.add(m); return m; };
  const build = g => g.isBufferGeometry ? g : g.build(), matP = (o, po) => o && o.isMaterial ? o : wmat({ ...(typeof o === 'string' ? presets[o] || {} : o), po }); let salaN = 0, portN = 0, tendaN = 0, fiumeN = 0; // materiale con il suo strato
  const C = {
    def, track, main, pal: p, THREE, V3, Geo, LIB, uni: U, world: W, L, sun, seaY, rnd, rng, lerp, clamp, smooth, damp, noise: null, smat, canvasTex, mat, color: col, lathe, sweep, leaf, blob, plate, crystal, star: starPts, dim,
    gB, gC, gK, gS, gT, gP, gI, rock, facet, S, free: (x, z, r, y0 = -1e3, y1 = 1e3) => cyl(x, z, r, y0, y1), clear: (P, r = 1, top = 7) => pt(P, r, top),
    matBody: wmat(), matFoliage: wmat({ anim: 'wind' }), matCreature: wmat({ anim: 'parts' }),
    /* geometria della libreria, costruita una volta sola */
    lib(n, o) { const k = n + JSON.stringify(o || 0); if (!LIB[n]) throw Error('lib sconosciuta: ' + n); return geoC[k] || (geoC[k] = LIB[n](o || {}).build()); },
    /* gruppo di scenografia legato a un tratto: si vede solo se il giocatore è entro near metri */
    section(name, ua, ub, o, fn) { if (typeof o === 'function') { fn = o; o = {}; } if (typeof o === 'number') o = { near: o }; const g = new THREE.Group(); g.name = name; cur.g.add(g); const a = S(ua), b = S(ub), q = { g, a, b: b < a ? b + L : b, near: o.near == null ? 220 : o.near, tag: o.tag || name, dim: cur.sec ? cur.sec.dim : null }; secs.push(q); const old = cur; cur = { g, sec: q }; const r = fn(q); cur = old; return r || g; },
    /* mondo parallelo: tutto ciò che si crea in fn esiste solo dentro la zona {k:'dim',dim:name} */
    dimension(name, o, fn) { const g = new THREE.Group(); g.name = 'dim:' + name; G.add(g); const q = { g, dim: name, all: 1, tag: name }; secs.push(q); dims[name] = { ...o, g }; const old = cur; cur = { g, sec: q }; fn(q); cur = old; return g; },
    frame(s, x = 0, h = 0, o = {}) { const pa = o.path || main; pa.at(s, F); const m = new THREE.Matrix4(); if (o.up) { v2.set(F.t.x, 0, F.t.z).normalize(); v.crossVectors(v2, Y1).normalize(); m.makeBasis(v, Y1, v2.negate()); m.setPosition(F.p.x + F.r.x * x, F.p.y + F.r.y * x + h, F.p.z + F.r.z * x); } else basis(m, F, x, h); if (o.ry) m.multiply(M.makeRotationY(o.ry)); if (o.rx) m.multiply(M.makeRotationX(o.rx)); if (o.rz) m.multiply(M.makeRotationZ(o.rz)); if (o.sc) m.scale(Array.isArray(o.sc) ? v.set(...o.sc) : v.set(o.sc, o.sc, o.sc)); return m; },
    pos(s, x = 0, h = 0, pa = main) { pa.at(s, F); return new V3().copy(F.p).addScaledVector(F.r, x).addScaledVector(F.u, h); },
    /* elemento istanziato in coordinate mondo */
    q(x, y, z, sc = 1, ry = 0, c, rx = 0, rz = 0) { const s = Array.isArray(sc) ? new V3(...sc) : new V3(sc, sc, sc); return { m: new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), s), c: c == null ? undefined : col(c), x, y, z }; },
    /* oggetti a passo regolare lungo la strada. x = distanza dal bordo */
    along(ua, ub, step, o = {}) {
      const pa = o.path || main, out = []; let a = o.path ? ua * pa.len : S(ua), b = o.path ? ub * pa.len : S(ub); if (b < a) b += L; let j = 0;
      const val = (f, ...k) => typeof f === 'function' ? f(...k) : f, mid = o.x === 'mid';
      for (let s = a + (o.off || 0); s <= b; s += step, j++) for (const sd of mid ? [1] : o.side === 'alt' ? [j % 2 ? 1 : -1] : o.side ? [o.side] : [-1, 1]) {
        const ss = pa.closed ? s % L : s; if (pa === main && main.hole(ss) && !o.air) continue; const x = mid ? 0 : sd * (pa.hwAt(ss) + (val(o.x, j, sd) == null ? 2 : val(o.x, j, sd))), h = val(o.h, j, sd) || 0;
        if (o.rad !== 0 && !mid) { v.copy(C.pos(ss, x, h + 1, pa)); if (!pt(v, o.rad || .8)) continue; }
        const m = C.frame(ss, x, h, { path: pa, up: o.up, ry: (val(o.ry, j, sd) || 0) + (o.face === 'road' ? -sd * Math.PI / 2 : 0), rz: val(o.rz, j, sd), rx: val(o.rx, j, sd), sc: val(o.sc, j, sd) }), c = val(o.c, j, sd); out.push({ m, s: ss, sd, j, c: c == null ? undefined : col(c) });
      } return out;
    },
    /* disegna molte copie; le divide da solo in blocchi che spariscono fuori campo o lontano */
    inst(g, list, o = {}) {
      if (!list || !list.length) return []; const geo = build(g), mt = mat(o.mat); if (!geo.boundingSphere) geo.computeBoundingSphere(); const gr = geo.boundingSphere.radius + geo.boundingSphere.center.length();
      let far = o.far; if (!far) { let mx = 0; for (const q of list) mx = Math.max(mx, q.m.getMaxScaleOnAxis()); const r = gr * mx; far = r < 1.5 ? 150 : r < 4 ? 260 : r < 9 ? 420 : FAR; }
      const cell = o.cell || clamp(far * .9, 190, 480), B = new Map(), e = v; for (const q of list) { e.setFromMatrixPosition(q.m); const k = Math.floor(e.x / cell) + ',' + Math.floor(e.z / cell); let l = B.get(k); if (!l) B.set(k, l = []); l.push(q); }
      const out = []; for (const l of B.values()) { const m = new THREE.InstancedMesh(geo, mt, l.length); l.forEach((q, i) => { m.setMatrixAt(i, q.m); if (q.c || o.tint) m.setColorAt(i, q.c || HEYE); }); m.computeBoundingSphere(); m.boundingSphere.radius += (o.anim ? 6 : 2); m.name = o.name || ''; if (o.order != null) m.renderOrder = o.order; if (o.pass) m.userData.pass = 1; if (o.smart === false || o.anim) m.userData.dyn = 1; put(m); reg(m, m.boundingSphere.center.clone(), m.boundingSphere.radius, far); out.push(m); } return out;
    },
    /* un pezzo unico */
    one(g, o = {}) { const m = put(new THREE.Mesh(build(g), mat(o.mat))); if (o.m) m.matrix.copy(o.m); else m.matrix.compose(new V3(...o.pos || [0, 0, 0]), new THREE.Quaternion().setFromEuler(new THREE.Euler(...o.rot || [0, o.ry || 0, 0], 'YXZ')), typeof o.sc === 'number' ? new V3(o.sc, o.sc, o.sc) : new V3(...o.sc || [1, 1, 1])); m.name = o.name || ''; if (o.pass) m.userData.pass = 1; if (o.order != null) m.renderOrder = o.order; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const c = m.geometry.boundingSphere.center.clone().applyMatrix4(m.matrix); reg(m, c, m.geometry.boundingSphere.radius * m.matrix.getMaxScaleOnAxis(), o.far); return m; },
    /* sparge oggetti attorno alla strada senza mai toccarla */
    scatter(o) {
      const { n = 60, r = [6, 90], rad = 2, h = 8, geo, tint, slope, where } = o, out = [], a = S(o.a || 0), b = o.b == null ? a + L : S(o.b) < a ? S(o.b) + L : S(o.b); let tries = 0;
      while (out.length < n && tries++ < n * 12) {
        const s = lerp(a, b, rnd()) % L; main.at(s, F); const sd = o.side || (rnd() < .5 ? -1 : 1), d = main.hwAt(s) + r[0] + Math.pow(rnd(), o.pow || 1.6) * (r[1] - r[0]), x = F.p.x + F.r.x * sd * d + (rnd() - .5) * 14 * F.t.x, z = F.p.z + F.r.z * sd * d + (rnd() - .5) * 14 * F.t.z;
        const k = o.sc ? lerp(o.sc[0], o.sc[1], rnd()) : 1, R = rad * k; let y = typeof o.y === 'function' ? o.y(x, z, F.p.y) : o.y != null ? o.y : C.H(x, z); if (y == null || !Number.isFinite(y)) continue;
        if (slope != null && C.slope(x, z) > slope) continue; if (o.min != null && y < o.min || o.max != null && y > o.max) continue; if (where && rnd() > where(x, z, y, s)) continue;
        y += o.dy || 0; if (!cyl(x, z, R, y - 1, y + h * k)) continue; if (o.gap && out.some(q => (q.x - x) ** 2 + (q.z - z) ** 2 < o.gap * o.gap)) continue;
        out.push(C.q(x, y, z, k, o.ry == null ? rnd() * 6.283 : o.ry, tint ? tint[rnd() * tint.length | 0] : undefined));
      }
      if (geo) { const gs = Array.isArray(geo) ? geo : [geo]; gs.forEach((g, i) => C.inst(g, out.filter((_, j) => j % gs.length === i), o)); if (o.blob) C.blob(out.map(q => [q.x, q.y + .12, q.z, o.blob * rad * q.m.getMaxScaleOnAxis()])); } return out;
    },
    /* altezza e pendenza del terreno in un punto (null fuori) */
    H(x, z) { for (const t of terrains) { const y = t.at(x, z); if (y != null) return y; } return null; },
    slope(x, z) { const a = C.H(x, z), b = C.H(x + 3, z), c = C.H(x, z + 3); return a == null || b == null || c == null ? 0 : Math.hypot(b - a, c - a) / 3; },
    fbm(x, z, f = .01, o = 4) { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * vn(x * f, z * f); f *= 2.03; a *= .5; } return s; },
    ridge(x, z, f = .01, o = 4) { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * (1 - Math.abs(vn(x * f, z * f) * 2 - 1)); f *= 2.1; a *= .5; } return s; },
    /* terreno: h(x,z)->y; si scava da solo attorno alle strade; nelle zone 'indoor'/'under' passa sopra */
    terrain(o) {
      const c = o.cell || 9, x0 = o.x0, z0 = o.z0, nx = Math.ceil((o.x1 - x0) / c), nz = Math.ceil((o.z1 - z0) / c), Nx = nx + 1, H = new Float32Array(Nx * (nz + 1)), D = new Float32Array(H.length).fill(1e3), lift = new Float32Array(H.length).fill(-1e9);
      for (let j = 0; j <= nz; j++) for (let i = 0; i < Nx; i++) H[j * Nx + i] = o.h(x0 + i * c, z0 + j * c);
      const dep = o.depth == null ? 1.7 : o.depth, mg = o.margin == null ? 3.5 : o.margin, sl = o.bank == null ? .8 : o.bank;
      for (const pa of P0) { if (pa.kind === 'rail') continue; for (let k = 0; k < pa.N; k += 2) {
        const s = k * pa.ds, P = pa.P[k], hw = pa.hwAt(s), ms = toMain(pa, s) % L, z = pa.zoneAt(s, 'indoor') || pa.zoneAt(s, 'under') || (pa !== main && pa.def.under ? { h: 9 } : null), air = pa === main && (main.zoneAt(s, 'glide') || main.zoneAt(s, 'drop') || main.zoneAt(s, 'railnet')), wat = pa === main && main.zoneAt(s, 'water'), R = hw + (z ? 9 + c : o.reach || 42), i0 = Math.max(0, Math.floor((P.x - R - x0) / c)), i1 = Math.min(nx, Math.ceil((P.x + R - x0) / c)), j0 = Math.max(0, Math.floor((P.z - R - z0) / c)), j1 = Math.min(nz, Math.ceil((P.z + R - z0) / c));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = x0 + i * c - P.x, dz = z0 + j * c - P.z, d = Math.hypot(dx, dz) - hw; if (d > R - hw) continue; const q = j * Nx + i, lat = clamp(dx * pa.R[k].x + dz * pa.R[k].z, -hw, hw), y = P.y + pa.R[k].y * lat;
          if (z && z.open !== true && H[q] > y - 2) { lift[q] = Math.max(lift[q], y + (z.h || 20) + 3); D[q] = Math.min(D[q], 40); continue; }
          const e = Math.max(0, d - mg), top = y - (air ? 16 : wat ? (z && z.depth) || 5 : dep) + e * sl + e * e * .012; if (H[q] > top) H[q] = top; if (o.fill && !air && !wat && H[q] < y - dep - e * o.fill) H[q] = y - dep - e * o.fill; D[q] = Math.min(D[q], Math.max(0, d)); }
      } }
      const up = new Uint8Array(H.length); for (let q = 0; q < H.length; q++) if (lift[q] > -1e8) { up[q] = 1; if (lift[q] > H[q]) H[q] = lift[q]; }
      const at = (x, z) => { const a = (x - x0) / c, b = (z - z0) / c, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= nx || j >= nz) return null; const f = a - i, g = b - j, q = j * Nx + i; return lerp(lerp(H[q], H[q + 1], f), lerp(H[q + Nx], H[q + Nx + 1], f), g); };
      const T = { at, H, x0, z0, c, nx, nz }; terrains.push(T); const cs = o.col || ((x, z, y, s) => s > .75 ? 0x8a7a68 : 0x6fae4a), ck = o.chunk || Math.max(10, Math.round(380 / c)), mt = matP(o.mat || (o.pat ? { pat: o.pat } : 'grass'), 1), cc = new THREE.Color(), g0 = (i, j) => H[clamp(j, 0, nz) * Nx + clamp(i, 0, nx)];
      for (let cj = 0; cj < nz; cj += ck) for (let ci = 0; ci < nx; ci += ck) {
        const w = Math.min(ck, nx - ci), d = Math.min(ck, nz - cj), P = [], N = [], Cc = [], Gl = [], I = []; let hi = -1e9;
        for (let j = 0; j <= d; j++) for (let i = 0; i <= w; i++) { const a = ci + i, b = cj + j, x = x0 + a * c, z = z0 + b * c, y = g0(a, b), hx2 = (g0(a - 1, b) - g0(a + 1, b)) / (2 * c), hz = (g0(a, b - 1) - g0(a, b + 1)) / (2 * c); hi = Math.max(hi, y); v.set(hx2, 1, hz).normalize(); P.push(x, y, z); N.push(v.x, v.y, v.z); cc.set(cs(x, z, y, Math.hypot(hx2, hz), D[b * Nx + a])); const oc = clamp(((g0(a - 1, b) + g0(a + 1, b) + g0(a, b - 1) + g0(a, b + 1)) / 4 - y) / c, -.4, .5); cc.multiplyScalar(1 - oc * .55); Cc.push(cc.r, cc.g, cc.b); Gl.push(0); }
        if (o.min != null && hi < o.min) continue;
        const bad = (a, b, e, wide) => { for (const [f, g] of [[.33, .33], [.5, .5], [.5, 0], [0, .5], [.1, .1], [.8, .1], [.1, .8]]) { v.set(P[a * 3] + (P[b * 3] - P[a * 3]) * f + (P[e * 3] - P[a * 3]) * g, P[a * 3 + 1] + (P[b * 3 + 1] - P[a * 3 + 1]) * f + (P[e * 3 + 1] - P[a * 3 + 1]) * g, P[a * 3 + 2] + (P[b * 3 + 2] - P[a * 3 + 2]) * f + (P[e * 3 + 2] - P[a * 3 + 2]) * g); if (!pt(v, wide ? 4.6 : .6, wide ? 16 : 10, -.6)) return true; } return false; };
        for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { const a = j * (w + 1) + i, b = a + 1, e = a + w + 1, f = e + 1, near = D[(cj + j) * Nx + ci + i] < 60; const q0 = (cj + j) * Nx + ci + i, L0 = up[q0], L1 = up[q0 + 1], L2 = up[q0 + Nx], L3 = up[q0 + Nx + 1]; if (!near || !bad(a, e, b, L0 !== L1 || L0 !== L2)) I.push(a, e, b); if (!near || !bad(b, e, f, L1 !== L2 || L1 !== L3)) I.push(b, e, f); }
        const g = new THREE.BufferGeometry(); for (const [n, l, k] of [['position', P, 3], ['normal', N, 3], ['color', Cc, 3], ['glow', Gl, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(l, k)); g.setIndex(I); g.computeBoundingSphere(); const m = put(new THREE.Mesh(g, mt)); m.name = o.name || 'terreno'; reg(m, g.boundingSphere.center.clone(), g.boundingSphere.radius, o.far);
      }
      if (def.sea === 'water' && !o.noShore) shore(T); return T;
    },
    /* macchie d'ombra morbide sotto gli oggetti: [[x,y,z,r],...] */
    blob(list, ...k) { if (!Array.isArray(list)) return blob(list, ...k); return C.inst(new THREE.PlaneGeometry(2, 2).rotateX(-1.571), list.map(([x, y, z, r]) => C.q(x, y, z, [r, 1, r])), { mat: matShade(), far: 200, cell: 340, pass: 1, order: 1, name: 'ombre' }); },
    /* aloni luminosi rivolti alla camera: [{p:V3|[x,y,z], r, c}] */
    glow(list, k = .6) { return C.inst(new THREE.PlaneGeometry(2, 2), list.map(q => ({ m: new THREE.Matrix4().makeScale(q.r || 2, q.r || 2, q.r || 2).setPosition(...(q.p.isVector3 ? q.p.toArray() : q.p)), c: col(q.c == null ? 0xffc070 : q.c) })), { mat: matGlow(k), far: 260, pass: 1, order: 5, name: 'aloni' }); },
    /* pozze di luce sul fondo: [{s,x,r,c}] */
    pool(list, k = .5, pa = main) { return C.inst(new THREE.PlaneGeometry(2, 2).rotateX(-1.571), list.map(q => ({ m: C.frame(q.s, q.x || 0, .13, { path: pa, sc: [q.r || 5, 1, q.r2 || q.r || 5] }), c: col(q.c == null ? 0xffb060 : q.c) })), { mat: matPool(k), far: 220, pass: 1, order: 3, name: 'pozze' }); },
    /* fasci di luce: [{p:[x,y,z] cima, h, r, c, rx, rz}] */
    beam(list, k = .35) { return C.inst(new THREE.CylinderGeometry(.35, 1, 1, 14, 1, true).translate(0, -.5, 0), list.map(q => C.q(...(q.p.isVector3 ? q.p.toArray() : q.p), [q.r || 3, q.h || 14, q.r || 3], q.ry || 0, q.c == null ? 0xffe0a0 : q.c, q.rx || 0, q.rz || 0)), { mat: matBeam(k), far: 320, pass: 1, order: 5, name: 'fasci' }); },
    /* cascate: [{x,y,z cima centro, w, h, ry}] */
    fall(list, o = {}) { const fc = FLC[o.fluid] || {}, m = matFlow(o.c || fc.f || 0xf4ffff, o.c2 || (o.fluid === 'magma' ? fc.c2 : fc.c) || 0x5fc8dc, o.v || (o.fluid === 'magma' || o.fluid === 'cioccolata' || o.fluid === 'melma' ? .6 : 1.6), o.al || (o.fluid ? 1 : .94)); const q = C.inst(new THREE.PlaneGeometry(1, 1, 6, 8).translate(0, -.5, 0), list.map(q => C.q(q.x, q.y, q.z, [q.w, q.h, 1], q.ry || 0)), { mat: m, far: o.far, order: 2, name: 'cascata', pass: o.pass }); C.inst(blob(1, 3, 1), list.flatMap(q => Array.from({ length: Math.ceil(q.w / 2.2) }, (_, i, a) => { const k = (i + .5) / Math.ceil(q.w / 2.2) - .5; return C.q(q.x + Math.cos(q.ry || 0) * k * q.w, q.y - q.h, q.z - Math.sin(q.ry || 0) * k * q.w, 1.3 + (i % 3) * .5, i); })), { mat: wmat({ anim: 'bob', k: 'spuma' + (o.fluid || ''), m: { vertexColors: false, color: fc.f || 0xf0feff, emissive: o.fluid === 'magma' ? 0xc05010 : 0x506878 } }), far: 260, name: 'spuma', pass: o.pass }); return q; },
    flow: (a, b, v2, al) => matFlow(a, b, v2, al), holo: c => matHolo(c), glass: (c, k) => matGlass(c, k), lava: () => matLava(),
    /* specchio o fiume: {a,b} lungo la strada, oppure {x,z,w,d,y} rettangolo, {x,z,r,y} disco */
    water(o) {
      if (o.fluid == null && o.a != null && !o.path) { const zz = main.zoneAt(((o.m ? (o.a + o.b) / 2 : (S(o.a) + S(o.b)) / 2)), 'water'); if (zz && zz.fluid) o = { ...o, fluid: zz.fluid }; }
      const amp = o.amp == null ? .8 : o.amp; let g; if (o.a == null) { g = o.r ? new THREE.CircleGeometry(o.r, 48, 0) : new THREE.PlaneGeometry(o.w, o.d, Math.min(60, Math.ceil(o.w / 3)), Math.min(60, Math.ceil(o.d / 3))); g.rotateX(-1.571); if (o.r) { g.dispose(); g = new THREE.RingGeometry(.1, o.r, 48, Math.ceil(o.r / 4)).rotateX(-1.571); } const n = g.attributes.position.count, e = new Float32Array(n), P = g.attributes.position; for (let i = 0; i < n; i++) e[i] = o.r ? Math.hypot(P.getX(i), P.getZ(i)) / o.r : 0; g.setAttribute('ed', new THREE.BufferAttribute(e, 1)); return C.one(g, { mat: matWater(amp, o), pos: [o.x, o.y, o.z], ry: o.ry, pass: 1, name: 'acqua', order: -1 }); }
      const pa = o.path || main, a = o.m ? o.a : S(o.a), b0 = o.m ? o.b : S(o.b), b = b0 < a ? b0 + L : b0, w = o.w || 12, P = [], E = [], N = [], I = [], Q = [], X = 14, giu = (fiumeN++ % 2) * .04; let r = 0;
      /* dove la strada è ancora disegnata (attacco e fine del tratto) l'acqua le passa sotto e le onde si spengono, come nella fisica: niente due piani alla stessa quota */
      const fondo = s => pa !== main || pa.hole(s) || pa.bare(s) ? 0 : pa.zoneAt(s, 'water') || pa.bare(s + 6) || pa.bare(s - 6) ? 1 : 0, zq = pa.zones.filter(z => z.k === 'water'), quiete = s => { let e = 0, on = false; for (const z of zq) if (pa.inZ(z, s)) { on = true; e = Math.max(e, Math.min(smooth((s - z.a) / 10), smooth((z.b - s) / 10))); } return on ? 1 - Math.min(1, e) : zq.length && pa === main ? 1 : 0; };
      for (let s = a - 3; s <= b + 3; s += 2.5, r++) { pa.at(s, F); const H = pa.hwAt(s) + w, sm = pa.closed ? ((s % L) + L) % L : s, qt = quiete(sm), dy = giu + (fondo(sm) || fondo(sm - 2.5) || fondo(sm + 2.5) ? .45 : 0); for (let i = 0; i <= X; i++) { const x = (i / X * 2 - 1) * H; P.push(F.p.x + F.r.x * x, F.p.y + F.r.y * x - dy, F.p.z + F.r.z * x); Q.push(qt); N.push(0, 1, 0); E.push(Math.abs(i / X * 2 - 1)); if (r && i) { const k = r * (X + 1) + i; I.push(k - X - 2, k - X - 1, k - 1, k - X - 1, k, k - 1); } } }
      g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('ed', new THREE.Float32BufferAttribute(E, 1)); g.setAttribute('qt', new THREE.Float32BufferAttribute(Q, 1)); g.setIndex(I); return C.one(g, { mat: matWater(amp, o), pass: 1, name: 'fiume', order: -1 });
    },
    room: o => room(o), tube: o => tube(o),
    /* cartello luminoso disegnato: draw(g,w,h) */
    sign(o) { const [w, h] = o.size || [8, 3], t = canvasTex(o.px || 256, Math.round((o.px || 256) * h / w), o.draw), m = new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: !!o.alpha, fog: false }); return C.one(new THREE.PlaneGeometry(w, h), { mat: m, ...o, name: o.name || 'insegna' }); },
    /* finestre / torce / stendardi lungo le pareti di una sala: C.along con face:'road' */
    curtain: o => curtain(o),
    clue(kind, s, x, h = 0, o = {}) { const P = C.pos(s, x, h), put1 = (g, m, k) => C.inst(g, [{ m: C.frame(s, x, h, { sc: o.sc || 1, ry: o.ry || 0, up: 1 }), c: o.c != null ? col(o.c) : undefined }], { mat: m, name: 'indizio', far: 140, ...k }); const Q = { gull: () => put1(C.lib('bird'), wmat({}), {}), glow: () => C.glow([{ p: P, r: o.r || 1.6, c: o.c || 0x8affd0 }], .4), lantern: () => put1(new Geo().add(gC(.3, .34, .6, 6), 0x2a2622).add(gK(.45, .35, 6), 0x3a302a, { t: [0, .48, 0] }), wmat({})), flowers: () => C.inst(C.lib('flower', { h: .8, c: o.c || 0x9ad0ff }), Array.from({ length: 5 }, (_, i) => ({ m: C.frame(s + i * 1.1 - 2, x + Math.sin(i * 2) * .7, h, { up: 1, ry: i }) })), { mat: 'foliage', far: 140 }), scratches: () => put1(new Geo().add(gB(.12, .02, 5), 0x14181d, { r: [0, .25, 0] }).add(gB(.12, .02, 4), 0x14181d, { r: [0, .3, 0], t: [.6, 0, .4] }), wmat({})), drops: () => C.fall([{ x: P.x, y: P.y + (o.h || 5), z: P.z, w: .35, h: o.h || 5, ry: 0 }], { pass: 1 }), dust: () => C.beam([{ p: [P.x, P.y + 6, P.z], h: 6, r: 1.2, c: o.c || 0xfff0c0 }], .3) }[kind]; if (!Q) throw Error('indizio sconosciuto: ' + kind); return Q(); },
    /* creature e ostacoli deterministici */
    actor(o) {
      const n = o.n || 1, a = { hit: 'bounce', r: 1.5, hgt: 3, sound: null, name: 'attore', far: 260, ...o, n, bump: new Float32Array(n).fill(-99) }; track.actors.push(a);
      const mk = new THREE.InstancedMesh(build(o.geo), mat(o.mat || 'creature'), n); mk.frustumCulled = false; mk.name = a.name; mk.userData.actor = 1; if (o.c) for (let i = 0; i < n; i++) mk.setColorAt(i, col(typeof o.c === 'function' ? o.c(i) : o.c)); put(mk); a.mesh = mk;
      if (o.tell !== false) { const t = o.tell || {}, r = t.r || a.r * 1.25, tm = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-1.571), matTell(t.c == null ? (a.hit === 'launch' || a.hit === 'push' ? 0x5affc0 : 0xff5a3a) : t.c, t.k || 'shadow'), n); tm.frustumCulled = false; tm.renderOrder = 3; tm.userData.pass = 1; put(tm); a.tellMesh = tm; a.tellR = r; a.tellL = t.len || r; }
      acts.push(a); return a;
    },
    /* scenografia che si muove: at(i,t,o) con o.wx,o.wy,o.wz (mondo) oppure o.s,o.x,o.h */
    move(o) { const n = o.n || 1, mk = new THREE.InstancedMesh(build(o.geo), mat(o.mat || 'creature'), n); mk.frustumCulled = false; mk.name = o.name || 'mobile'; mk.userData.dyn = 1; if (o.pass) mk.userData.pass = 1; if (o.c) for (let i = 0; i < n; i++) mk.setColorAt(i, col(typeof o.c === 'function' ? o.c(i) : o.c)); put(mk); acts.push({ ...o, n, mesh: mk, deco: 1, far: o.far || 500, bump: null }); return mk; },
    /* banco di pesci (o uccelli, farfalle) che gira attorno a un punto: tutto nel vertex shader */
    school(o) { const n = o.n || 24, R = o.r || 14, c = o.at.isVector3 ? o.at : new V3(...o.at), k = 'school' + (R | 0) + '_' + (o.v || .3); if (!ANIM[k]) ANIM[k] = ANIM.swim + 'float oa=uT*' + (o.v || .3).toFixed(3) + '+sd*' + (o.spread || 1.8).toFixed(2) + ';float ss=length(instanceMatrix[0].xyz);float ca=cos(oa),sa=sin(oa);float or=' + R.toFixed(2) + '*(.8+.4*fract(sd*7.3))/ss;transformed.xz=mat2(ca,-sa,sa,ca)*transformed.xz;transformed.xz+=vec2(sa,-ca).yx*vec2(-1.,1.)*0.;transformed+=vec3(-ca*or,sin(uT*.7+sd*30.)*.8/ss,sa*or);'; return C.inst(o.geo || C.lib('fish', o.fish), Array.from({ length: n }, (_, i) => C.q(c.x + (rnd() - .5) * .8, c.y + (rnd() - .5) * (o.h || 5), c.z + (rnd() - .5) * .8, (o.sc || 1) * (.75 + rnd() * .5), 0, o.tint ? o.tint[i % o.tint.length] : undefined)), { mat: { anim: k }, cell: 1e4, far: o.far || 260, anim: 1, name: 'banco', pass: o.pass, tint: !!o.tint }).map(m => { m.boundingSphere.radius += R * 1.3; m.userData.dyn = 1; return m; }); },
    onUpdate(fn) { ups.push(fn); }, group: () => cur.g, add: m => put(m)
  };
  C.box = C.gB; C.emit = 1.2; C.sprite = C.glow; if (!K.C2) K.C2 = 1;
  const Y1 = new V3(0, 1, 0), vh = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }, vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return lerp(lerp(vh(i, j), vh(i + 1, j), a), lerp(vh(i, j + 1), vh(i + 1, j + 1), a), b); }; C.noise = vn;

  /* ---- materiali speciali (uno per tipo) ---- */
  const mc = {}, once = (k, f) => mc[k] || (mc[k] = f()), addB = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const matShade = () => once('shade', () => smat('float d=length(vU-.5)*2.;gl_FragColor=vec4(uFog*.12,smoothstep(1.,.25,d)*.42);', {}, { transparent: true, depthWrite: false, ...strato(-2) }));
  const matGlow = k => once('glow' + k, () => { const m = smat('float d=length(vU-.5)*2.;float a=pow(max(0.,1.-d),2.2);gl_FragColor=vec4(vC*a*' + k.toFixed(2) + '*(.9+.1*sin(uT*3.+vW.x)),1.);', {}, addB); m.vertexShader = 'varying vec2 vU;varying vec3 vW,vN,vC;void main(){vU=uv;vN=vec3(0.,1.,0.);vC=vec3(1.);\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#endif\nvec4 c=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vW=c.xyz;float s=length(instanceMatrix[0].xyz);vec4 m=viewMatrix*c;m.xy+=position.xy*s;m.z+=s*.7;gl_Position=projectionMatrix*m;}'; return m; });
  const matPool = k => once('pool' + k, () => smat('float d=length(vU-.5)*2.;float a=smoothstep(1.,.0,d);a=a*.6+.4*smoothstep(.62,.55,d);gl_FragColor=vec4(vC*a*' + k.toFixed(2) + ',1.);', {}, { ...addB, ...strato(-3) }));
  const matBeam = k => once('beam' + k, () => smat('vec3 e=normalize(cameraPosition-vW);float f=pow(abs(dot(normalize(vN),e)),1.6);float n=.75+.25*ns(vec2(vU.x*18.,uT*.15));gl_FragColor=vec4(vC*f*n*smoothstep(0.,.9,vU.y)*' + k.toFixed(2) + ',1.);', {}, addB));
  const matFlow = (a, b, vv = 1.6, al = .94) => once('flow' + [a, b, vv, al], () => smat('vec3 tg=abs(vN.y)>.9?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),vN));float hx=dot(vW,tg),hy=abs(vN.y)>.9?vW.z:vW.y,zz=length(vW-cameraPosition),fd=smoothstep(110.,18.,zz);hx+=.22*sin(hy*.35+uT*.7);float t=uT*' + (vv * 3.4).toFixed(2) + ';float n=ns(vec2(hx*1.05,hy*.1+t*.13))*.45+ns(vec2(hx*2.9+3.,hy*.17+t*.3))*.55;float m=ns(vec2(hx*7.,hy*.3+t*.62)),q=ns(vec2(hx*16.,hy*.6+t*1.25));float k=n*.62+m*(.12+.26*fd)+(1.-fd)*.13;vec3 c=mix(b*.82,b,smoothstep(.34,.40,k));c=mix(c,mix(b,a,.5),smoothstep(.47,.51,k));c=mix(c,a,smoothstep(.60,.64,k));c=mix(c,a,smoothstep(.66,.74,q)*fd*.55);c=mix(c,a,smoothstep(.14,.02,vU.y+.08*m)*.9+smoothstep(.95,1.,vU.y+.03*m)*.8);float eg=min(vU.x,1.-vU.x);float al=' + al.toFixed(2) + '*smoothstep(0.,.05,eg-.035*m);gl_FragColor=vec4(haze(c,vW),al);', { a: { value: col(a) }, b: { value: col(b) } }, { transparent: true, depthWrite: false }));
  const matHolo = c => once('holo' + c, () => smat('float l=.5+.5*sin(vW.y*14.-uT*6.);float g=step(.93,ns(vec2(uT*3.,vW.y*1.5)));vec2 q=abs(fract(vU*vec2(10.,4.))-.5);float e=smoothstep(.42,.5,max(q.x,q.y));vec3 k=col*(.45+.3*l+e*.7)+g*.4;gl_FragColor=vec4(haze(k,vW),.82+.15*e);', { col: { value: col(c == null ? 0x29f0ff : c) } }, { transparent: true }));
  const matGlass = (c = 0x9fe8ff, k = .5) => once('glass' + c + k, () => smat('vec3 e=normalize(cameraPosition-vW);float f=1.-abs(dot(normalize(vN),e));float ca=abs(ns(vW.xz*.3+vW.y*.2+uT*.3)-ns(vW.xz*.4-uT*.25+4.));float s=smoothstep(.96,1.,sin(vU.x*9.+vW.y*.2+vW.x*.05));gl_FragColor=vec4(col*(.07+.8*pow(f,2.5)+.35*smoothstep(.07,.0,ca)*uCau+.16*s)*' + k.toFixed(2) + '*1.6,1.);', { col: { value: col(c) }, uCau: U.uCau }, addB)), matLava = () => once('lava', () => smat('vec2 q=vW.xz*.12+vW.y*.1;float n=ns(q+uT*.12)*.6+ns(q*2.6-uT*.16)*.4;float cr=1.-abs(n*2.-1.);vec3 c=mix(vec3(.12,.03,.03),b,smoothstep(.5,.7,cr));c=mix(c,a*1.3,smoothstep(.8,.92,cr));gl_FragColor=vec4(haze(c,vW),1.);', { a: { value: col(0xffd040) }, b: { value: col(0xe03a08) } }));
  const matTell = (c, k) => once('tell' + c + k, () => smat({ shadow: 'float d=length(vU-.5)*2.;float a=smoothstep(1.,.75,d)*.32;float rg=smoothstep(.1,.0,abs(d-.86));gl_FragColor=vec4(mix(vec3(.02,.02,.05),col,rg),max(a,rg*.85)*vC.r);', ring: 'float d=length(vU-.5)*2.;float w=fract(uR*1.6);float rg=smoothstep(.08,.0,abs(d-.9))+smoothstep(.07,.0,abs(d-w*.9))*(1.-w);gl_FragColor=vec4(col,min(1.,rg+.18*step(d,.9))*vC.r);', lane: 'float y=fract(vU.y*3.-uR*1.8);float e=smoothstep(.5,.42,abs(vU.x-.5));float a=step(abs(vU.x-.5)*.9+y,.75)*step(.25,abs(vU.x-.5)*.9+y);gl_FragColor=vec4(col,e*(.16+.5*a)*vC.r);' }[k], { col: { value: col(c) }, uR: U.uR }, { transparent: true, depthWrite: false, ...strato(-5) }));
  /* ---- acqua ---- */
  const dep = { uDep: { value: new THREE.DataTexture(new Uint8Array([0]), 1, 1, THREE.RedFormat) }, uDB: { value: new THREE.Vector4(0, 0, 1, 1) }, uDon: { value: 0 } };
  /* ogni liquido ha il suo disegno: c = tono chiaro, c2 = profondo, f = schiuma */
  const FLC = { magma: { c: 0xffb020, c2: 0xe03a08, f: 0xffe070 }, birra: { c: 0xffc23a, c2: 0xc87410, f: 0xfff3d6 }, cioccolata: { c: 0xa86438, c2: 0x4a2414, f: 0xe0b284 }, melma: { c: 0xb8f03a, c2: 0x2f8f2a, f: 0xecffa0 }, soda: { c: 0xff8ad0, c2: 0xb8246e, f: 0xffeaf6 } };
  const BUB = 'float bub(vec2 p,float s,float v){vec2 g=p*s,i=floor(g),f=fract(g)-.5;float h=h2(i);float k=fract(h*7.+uT*v*(.5+h));f+=(vec2(h,h2(i+3.7))-.5)*.5;float d=length(f),r=.05+.23*k;return (smoothstep(.07,.02,abs(d-r))+smoothstep(.09,.05,length(f-vec2(-.35,.35)*r)))*smoothstep(1.,.75,k)*step(.35,h);}';
  const WHEAD = 'vec2 P=vW.xz;float z=length(vW-cameraPosition);vec3 vd=(vW-cameraPosition)/z;float n=ns(P*.035+vec2(uT*.12,uT*.05)),n1=ns(P*.1-vec2(uT*.16,uT*.07));float sh=SHALLOW;float fd=smoothstep(170.,20.,z);vec3 c;';
  const WEND = 'gl_FragColor=vec4(haze(c,vW),ALPHA);', WUND = 'if(!gl_FrontFacing){float cs0=abs(ns(P*.21+uT*.22)-ns(P*.27-uT*.19+3.));c=mix(uFog*1.05,uFog*1.35+vec3(.03,.1,.1),smoothstep(.07,.02,cs0)*.6+.3*step(.55,n));gl_FragColor=vec4(mix(c,uFog,smoothstep(14.,150.,z)),1.);\n#include <colorspace_fragment>\nreturn;}';
  const FLF = {
    acqua: 'c=mix(b,mix(b,a,.45),smoothstep(.35,.42,n*.65+n1*.35)*.6);c=mix(c,a,clamp(sh,0.,1.)*.85);c=mix(c,mix(c,a,.4),smoothstep(.2,.3,vH));float cs=abs(ns(P*.21+uT*.22)-ns(P*.27-uT*.19+3.));c+=(a*.55+.12)*smoothstep(.075,.02,cs)*fd*(.35+.65*sh);float cr=smoothstep(.66,.72,vH+(ns(P*.55+uT*.4)-.5)*.5);c=mix(c,vec3(.95,1.,1.),cr*.8*fd);FOAM vec2 sd=normalize(uSun.xz);float gl=pow(max(dot(normalize(vd.xz),sd),0.),40.);c+=uSunC*gl*step(.66,ns(P*vec2(.9)+uT*1.8))*.8*uFR.z;c=mix(c,uMid,pow(1.-abs(vd.y),5.)*.55*uFR.z);',
    /* crosta scura a placche, crepe che pulsano, creste incandescenti */
    magma: 'vec2 w=P+vec2(n1,n)*7.;float r1=abs(ns(w*.17+uT*.025)-.5)*2.,r2=abs(ns(w*.42-uT*.03+7.)-.5)*2.6;float ck=min(r1,r2)-.10*smoothstep(-.1,.5,vH)-.05*sin(uT*1.3+n*12.);float pt2=.75+.5*step(.5,ns(w*.9));vec3 ct=vec3(.15,.055,.05)*pt2+b*.10;c=mix(ct,b*.75,smoothstep(.34,.24,ck));c=mix(c,b*1.15,smoothstep(.23,.19,ck));c=mix(c,a*1.15,smoothstep(.14,.10,ck));c=mix(c,vec3(1.,.96,.68),smoothstep(.055,.02,ck));c=mix(c,a*1.1,bub(P,.32,.35)*fd*.9);float eg=smoothstep(.86,.97,sh+ns(P*.3+uT*.1)*.1);c=mix(c,a*1.2,eg);c=mix(c,mix(ct,b,.5),smoothstep(120.,420.,z)*.6);',
    /* ambra trasparente, bollicine che salgono, corona di schiuma panna */
    birra: 'c=mix(b,a,smoothstep(.3,.36,n)*.45+smoothstep(.55,.6,n1)*.4+.15*smoothstep(.0,.4,vH));c+=vec3(1.,.8,.4)*(bub(P,.9,1.1)+.7*bub(P+9.,1.9,1.5))*fd*.55;float fm=ns(P*.11+uT*.05)*.55+ns(P*.42-uT*.08)*.3+.24*vH+.34*smoothstep(.55,1.,sh);float k=smoothstep(.56,.585,fm);vec3 cf=f*(.9+.1*step(.5,ns(P*1.4)));cf=mix(cf,f*.8,bub(P,1.5,.25)*fd);c=mix(c,b*.7,smoothstep(.53,.56,fm)*(1.-k)*.6);c=mix(c,cf,k);c+=uSunC*.25*step(.8,ns(P*vec2(.25,.8)+uT*.6))*(1.-k)*uFR.z;',
    /* densa e lucida: vortici larghi e riflessi a nastro */
    cioccolata: 'float sw=sin(n*26.+n1*9.);c=mix(b,a,smoothstep(.1,.25,sw)*.45+smoothstep(.75,.82,sw)*.25);c*=.85+.3*smoothstep(-.3,.5,vH);float hl=smoothstep(.76,.80,ns(vec2(dot(P,vec2(.8,.6))*.07+n*3.,dot(P,vec2(-.6,.8))*1.3+vH*1.5+n1*3.)));c=mix(c,mix(a,vec3(1.,.8,.6),.35),hl*.55*(.3+.7*fd));c=mix(c,f,smoothstep(.93,.95,sh+ns(P*.3)*.06)*.8);c=mix(c,f,bub(P,.35,.25)*fd*.5);',
    /* verde acido: grumi, bolle grosse che scoppiano, luce propria */
    melma: 'float g1=ns(P*.13+n*2.+uT*.03)*.6+ns(P*.37-uT*.05)*.4;c=mix(b,a,smoothstep(.36,.40,g1)*.4+smoothstep(.56,.60,g1)*.5);c=mix(c,b*.6,smoothstep(.05,.02,abs(g1-.47))*.7*fd);c=mix(c,f,(bub(P,.22,.3)+bub(P+5.,.5,.45)*.8)*fd*.9);c+=a*.22*smoothstep(.1,.5,vH);c=mix(c,f,smoothstep(.9,.93,sh+ns(P*.4+uT*.1)*.08)*.8);c*=1.08;',
    /* frizzante: tre strati di bollicine veloci e spuma sulle creste */
    soda: 'c=mix(b,a,smoothstep(.35,.40,n)*.4+smoothstep(.5,.55,n1)*.35+.2*smoothstep(.0,.4,vH));c=mix(c,vec3(1.),min(1.,bub(P,.6,1.6)+bub(P+3.,1.3,2.2)*.9+bub(P+8.,2.6,2.8)*.7)*fd*.8);float fz=ns(P*.9+uT*.9)*.5+vH*.7+.45*smoothstep(.75,1.,sh);c=mix(c,f,smoothstep(.62,.68,fz)*.9);c+=.12*step(.985,h2(floor(P*3.+uT*4.)))*fd;'
  };
  const matWater = (amp, o = {}, sea) => once('w' + JSON.stringify([amp, o.fluid, o.c, o.c2, o.calm, !!sea, o.alpha, o.a != null]), () => { const fl = FLC[o.fluid] ? o.fluid : 'acqua', fc = FLC[fl] || {}, m = smat((WHEAD + WUND + FLF[fl] + WEND).replace('SHALLOW', sea ? 'dp' : 'smoothstep(.35,1.,vE)').replace('FOAM', sea ? 'float fl=dh+.3*sin(uT*.9+ns(P*.07)*9.)+(ns(P*.4)-.5)*.6;c=mix(c,vec3(1.),uDon*(smoothstep(-.55,-.35,fl)*.8+smoothstep(.16,.04,abs(fl+1.5))*.5));' : 'float fo=smoothstep(.93,.96,vE+ns(P*.35+uT*.25)*.07);c=mix(c,vec3(1.),fo*.85);').replace('ALPHA', o.alpha ? o.alpha.toFixed(2) : '1.'), { a: { value: col(o.c != null ? o.c : fc.c != null ? fc.c : p.sea1) }, b: { value: col(o.c2 != null ? o.c2 : fc.c2 != null ? fc.c2 : p.sea2) }, f: { value: col(o.foam != null ? o.foam : fc.f != null ? fc.f : 0xffffff) }, uMid: U.uMid, uDB: dep.uDB, uDon: dep.uDon, ...(sea ? { uDep: dep.uDep } : {}) }, { transparent: !!o.alpha, side: THREE.DoubleSide, ...strato(sea ? 1.5 : o.a != null ? .5 : 1), vh: WAVE + 'attribute float ed;varying float vH,vE;' }); if (!sea) delete m.uniforms.uDB;
    m.vertexShader = 'attribute float ed,qt;varying vec2 vU;varying vec3 vW,vN,vC;varying float vH,vE;uniform float uT,uR;' + WAVE + 'void main(){vU=uv;vC=vec3(1.);vN=vec3(0.,1.,0.);vE=ed;vec4 q=modelMatrix*vec4(position,1.);float k=' + amp.toFixed(3) + '*(1.-qt)*smoothstep(320.,140.,length(q.xz-cameraPosition.xz));vH=wv(q.xz,uR)*k;q.y+=vH;vW=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}';
    m.fragmentShader = m.fragmentShader.replace('uniform float uDep;', 'uniform sampler2D uDep;').replace('void main(){', 'varying float vH,vE;' + BUB + 'void main(){' + (sea ? 'float dh=-20.,dp=0.;if(uDon>.5){vec2 du=(vW.xz-uDB.xy)/uDB.zw;if(du.x>0.&&du.y>0.&&du.x<1.&&du.y<1.){dh=texture2D(uDep,du).r*24.-20.;dp=smoothstep(-13.,-1.,dh);}}' : '')); if (sea && !m.fragmentShader.includes('sampler2D uDep')) m.fragmentShader = 'uniform sampler2D uDep;' + m.fragmentShader; return m; });
  const shore = T => { const n = 256, d = new Uint8Array(n * n), w = T.nx * T.c, h = T.nz * T.c; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const y = T.at(T.x0 + (i + .5) / n * w, T.z0 + (j + .5) / n * h); d[j * n + i] = clamp(((y == null ? -99 : y) - seaY + 20) / 24, 0, 1) * 255; } const t = new THREE.DataTexture(d, n, n, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; dep.uDep.value = t; dep.uDB.value.set(T.x0, T.z0, w, h); dep.uDon.value = 1; };
  let seaM = null; if (def.sea === 'water') { // griglia polare attorno alla camera: fitta vicino, larga lontano
    const A = 88, R = 74, P = [0, 0, 0], I = []; for (let j = 0; j < R; j++) { const r = 2 * Math.pow(1.1, j); for (let i = 0; i < A; i++) { const a = (i + (j % 2) * .5) / A * 6.28318; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); const i2 = (i + 1) % A, q = 1 + j * A; if (!j) I.push(0, 1 + i2, 1 + i); else { const u = q - A; I.push(u + i, u + i2, q + i, u + i2, q + i2, q + i); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('ed', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3), 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I);
    let amp = def.wave, flz = def.fluid; for (const z of zones) if (z.k === 'water' && Math.abs(z.level - seaY) < .5) { if (amp == null) amp = z.amp; z.sea = true; z.amp = amp; if (z.fluid && !flz) flz = z.fluid; } if (amp == null) amp = .7; W.seaAmp = amp; seaM = new THREE.Mesh(g, matWater(amp, { fluid: flz }, true)); seaM.frustumCulled = false; seaM.position.y = seaY; seaM.userData.pass = 1; seaM.name = 'mare'; seaM.renderOrder = -1; G.add(seaM); W.sea = seaM; }
  /* scie a V: un nastro per rider, con due creste che si aprono e la spuma al centro; segue le onde */
  const WN = 26, WC = 7, WR = 8, wk = { t: null, r: Array.from({ length: WR }, () => ({ n: 0, t: -9, amp: 1, x: new Float32Array(WN), y: new Float32Array(WN), z: new Float32Array(WN), b: new Float32Array(WN), k: new Float32Array(WN) })) }, fcol = col(0xffffff);
  { const V = WR * WN * WC, g = new THREE.BufferGeometry(), I = []; wk.p = new THREE.BufferAttribute(new Float32Array(V * 3), 3); wk.a = new THREE.BufferAttribute(new Float32Array(V * 4), 4); wk.d = new THREE.BufferAttribute(new Float32Array(V * 2), 2); wk.c = new THREE.BufferAttribute(new Float32Array(V * 3), 3); for (const q of [wk.p, wk.a, wk.d, wk.c]) q.usage = THREE.DynamicDrawUsage;
    for (let r = 0; r < WR; r++) for (let i = 0; i < WN - 1; i++) for (let j = 0; j < WC - 1; j++) { const o = (r * WN + i) * WC + j; I.push(o, o + 1, o + WC, o + 1, o + WC + 1, o + WC); } g.setIndex(I); g.setAttribute('position', wk.p); g.setAttribute('a', wk.a); g.setAttribute('dr', wk.d); g.setAttribute('wc', wk.c);
    wk.m = new THREE.Mesh(g, smat('float u=vU.x,age=vU.y,pw=vN.x,l=vN.y;float w=fwidth(u)+.001;float nz=ns(vec2(l*.55,u*3.+age*2.)),n2=ns(vW.xz*1.1);float e=abs(u);float ar=smoothstep(.13+.05*nz,.03,abs(e-.86+.07*nz))*(1.-smoothstep(.35,1.,age+.35*n2));float in2=smoothstep(.10,.02,abs(e-.56-.05*nz))*.55*step(.42,nz)*(1.-smoothstep(.2,.7,age));float ct=smoothstep(.42+.2*n2,.1,e*(1.+age*2.2))*step(.34+age*.75,n2*.6+nz*.4+.12);float al=clamp(max(max(ar,in2),ct*.85)*pw,0.,1.)*smoothstep(1.,.8,e);if(al<.02)discard;gl_FragColor=vec4(haze(vC*(1.02-.1*nz),vW),al*.94);', {}, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    wk.m.material.vertexShader = 'attribute vec4 a;attribute vec2 dr;attribute vec3 wc;varying vec2 vU;varying vec3 vW,vN,vC;uniform float uT,uR;' + WAVE + 'void main(){float age=clamp((uT-a.y)/1.5,0.,1.);float hw=.42+age*4.6;vU=vec2(a.x,age);vN=vec3(a.z,(a.y)*38.,0.);vC=wc;vec3 q=position;q.xz+=dr*a.x*hw;q.y+=wv(q.xz,uR)*a.w+.07+.20*(1.-age)*smoothstep(.5,.9,abs(a.x))*a.z;vW=q;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}'; wk.m.frustumCulled = false; wk.m.renderOrder = 2; wk.m.visible = false; wk.m.userData.pass = 1; wk.m.name = 'scie'; G.add(wk.m); }
  W.wake = (i, x, y, z, k = .8) => {
    const r = wk.r[i & 7], t = uT.value, T0 = track.now;
    if (t - r.t > .2 || t < r.t || r.n && (r.x[0] - x) ** 2 + (r.z[0] - z) ** 2 > 160) { let b = 1e12, bz = null; for (const q of zones) if (q.k === 'water') for (let s = q.a; s < q.b; s += 12) { const P = main.P[Math.floor(s / main.ds) % main.N], d = (P.x - x) ** 2 + (P.z - z) ** 2 + (P.y - y) ** 2 * 4; if (d < b) { b = d; bz = q; } } r.amp = bz ? bz.amp : W.seaAmp || .8; const fc = bz && FLC[bz.fluid]; r.col = bz && bz.foam != null ? bz.foam : fc ? fc.f : 0xf6ffff; r.gap = 2; }
    r.t = t; const by = y - wave(x, z, T0) * r.amp, d2 = r.n ? (r.x[1] - x) ** 2 + (r.z[1] - z) ** 2 : 1e9;
    if (r.n < 2 || r.gap || d2 > 3.4) { for (const q of [r.x, r.y, r.z, r.b, r.k]) q.copyWithin(1, 0, WN - 1); if (r.n < WN) r.n++; }
    r.x[0] = x; r.y[0] = by; r.z[0] = z; r.b[0] = t; r.k[0] = r.gap ? 0 : clamp(k * 1.8, .5, 1.3); if (r.gap) { r.gap--; if (r.n > 1) r.k[1] = 0; }
    fcol.set(r.col); const P = wk.p.array, A = wk.a.array, D = wk.d.array, Q = wk.c.array, o0 = (i & 7) * WN * WC;
    for (let q = 0; q < WN; q++) { const j = Math.min(q, r.n - 1), a = Math.max(0, j - 1), b = Math.min(r.n - 1, j + 1); let dx = r.x[a] - r.x[b], dz = r.z[a] - r.z[b]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; for (let c = 0; c < WC; c++) { const o = o0 + q * WC + c, u = c / (WC - 1) * 2 - 1; P[o * 3] = r.x[j]; P[o * 3 + 1] = r.y[j]; P[o * 3 + 2] = r.z[j]; A[o * 4] = u; A[o * 4 + 1] = r.b[j]; A[o * 4 + 2] = q < r.n ? r.k[j] * (l > 12 ? 0 : 1) : 0; A[o * 4 + 3] = r.amp; D[o * 2] = -dz; D[o * 2 + 1] = dx; Q[o * 3] = fcol.r; Q[o * 3 + 1] = fcol.g; Q[o * 3 + 2] = fcol.b; } }
    wk.p.needsUpdate = wk.a.needsUpdate = wk.d.needsUpdate = wk.c.needsUpdate = true; wk.t = t;
  };

  /* ---- sale, gallerie, grotte ---- */
  const PROF = { // punti da sinistra (pavimento) a destra, w mezza larghezza, h altezza
    box: (w, h) => [[-w, -.6], [-w, 6.2], [-w, h], [0, h], [w, h], [w, 6.2], [w, -.6]],
    gothic: (w, h) => { const o = [[-w, -.6], [-w, 6.2]], y = h * .48, n = 6; for (let i = 0; i <= n; i++) { const a = i / n * 1.571; o.push([-w * Math.cos(a), Math.max(6.3, y) + (h - y) * Math.pow(Math.sin(a), .82)]); } for (let i = n - 1; i >= 0; i--) { const a = i / n * 1.571; o.push([w * Math.cos(a), Math.max(6.3, y) + (h - y) * Math.pow(Math.sin(a), .82)]); } o.push([w, 6.2], [w, -.6]); return o; },
    barrel: (w, h) => { const o = [[-w, -.6], [-w * 1.03, 3]], n = 9; for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n); o.push([Math.cos(a) * w * 1.03, 6.2 + (h - 6.2) * Math.sin(a)]); } o.push([w * 1.03, 3], [w, -.6]); return o; },
    cave: (w, h, s, z) => { const o = [], n = 12; for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n), k = 1 + .34 * vn(i * .9 + 40, s * .09) + .12 * vn(i * 2.1, s * .23 + 9); o.push([Math.cos(a) * w * (i === 0 || i === n ? 1.02 : k), i === 0 || i === n ? -.6 : Math.max(1.5, Math.sin(a) * h * k)]); } return o; },
    shed: (w, h) => [[-w, -.6], [-w, 6.2], [-w * 1.05, h * .62], [0, h], [w * 1.05, h * .62], [w, 6.2], [w, -.6]],
    mine: (w, h) => [[-w * 1.1, -.6], [-w * 1.02, 3], [-w * .96, 6.2], [-w * .74, h], [w * .74, h], [w * .96, 6.2], [w * 1.02, 3], [w * 1.1, -.6]]
  }, RD = { gothic: { pat: 'stone', col: 0x8d88a4, col2: 0x6d6886, h: 17, floor: 0x5a566c }, box: { pat: 'plaster', col: 0xe8d8b8, col2: 0xb89a70, h: 12, floor: 0x7a6a58 }, barrel: { pat: 'brick', col: 0xb0614a, col2: 0x8a4a3c, h: 12, floor: 0x5a4a4a }, cave: { pat: 'rock', col: 0x6e5a66, col2: 0x54465a, h: 13, step: 3, floor: 0x4a3e48 }, shed: { pat: 'wood', col: 0xb07a48, col2: 0x8a5a34, h: 13, floor: 0x7a5434 }, mine: { pat: 'rock', col: 0x7a5a48, col2: 0x5a4238, h: 10, floor: 0x4a3830 } };
  /* tratti in cui un figlio attraversa la parete laterale a distanza w dalla mezzeria */
  const latOf = k => { if (k._lat && k._lat.bin) return k._lat; const o = k._lat = []; for (let i = 0; i < k.N; i++) { let b = 1e9, bj = -1; for (let j = 0; j < main.N; j++) { const d = k.P[i].distanceToSquared(main.P[j]); if (d < b) { b = d; bj = j; } } v.subVectors(k.P[i], main.P[bj]); const x = v.dot(main.R[bj]), y = v.dot(main.U[bj]); if (Math.abs(x) < 45 && Math.abs(y) < 7) o.push(bj * main.ds, x, i * k.ds); } const nb = Math.max(1, Math.floor(L / 8.4)), B = o.bin = Array.from({ length: nb }, () => []); for (let i = 0; i < o.length; i += 3) for (let d = -1; d <= 1; d++) B[((Math.floor(o[i] / L * nb) + d) % nb + nb) % nb].push(i); return o; };
  const gapsAt = (pa, side, s, wall) => { if (pa !== main) return false; for (const k of main.kids) { if (k.kind === 'rail') continue; const T = latOf(k), B = T.bin[Math.min(T.bin.length - 1, Math.floor(((s % L + L) % L) / L * T.bin.length))]; for (let u = 0; u < B.length; u++) { const i = B[u]; if (Math.abs(cyc(T[i] - s)) > 4.2 || T[i + 1] * side <= 0) continue; const lx = Math.abs(T[i + 1]), w = k.hwAt(T[i + 2]) + 2.8; if (lx + w > wall && lx - w < wall) return true; } } return false; };
  /* tratto di un figlio abbastanza lontano dalla pista da poter avere pareti proprie */
  const kidSpan = (k, pad) => { const far = s => { k.at(s, F); let ok = true; for (let i = 0; i < main.N && ok; i += 2) { v.subVectors(F.p, main.P[i]); if (Math.abs(v.dot(main.T[i])) < 2.5 && Math.abs(v.dot(main.U[i])) < 8 && Math.abs(v.dot(main.R[i])) < main.HWs[i] + (k.wallIn || 0) + k.hw + pad + .6) ok = false; } return ok; }; let a = 0, b = k.len; while (a < k.len && !far(a)) a += 2; while (b > a && !far(b)) b -= 2; return [a, b]; };
  function room(o) {
    const kind = o.kind || 'gothic', d = { ...RD[kind], ...o }, pa = o.path || main, prof = o.profile || PROF[kind], pad = o.pad == null ? 3 : o.pad, [k0, k1] = o.path && pa.join ? kidSpan(pa, pad) : [0, 1e9], a = o.m ? o.a : o.path ? Math.max(k0, (o.a || 0) * pa.len) : S(o.a), b0 = o.m ? o.b : o.path ? Math.min(k1, (o.b == null ? 1 : o.b) * pa.len) : S(o.b), b = b0 < a && pa.closed ? b0 + L : b0, step = d.step || 4, cA = col(d.col), cB = col(d.col2), cF = col(d.floor), mt = matP(o.mat || { pat: d.pat }, .5 + salaN++ % 3 * .5), n = Math.max(1, Math.round((b - a) / step));
    for (const k of main.kids) for (const J of [k.join, k.exit]) if (pa === main && J && cyc(J.a - a) > -80 && cyc(J.a - b) < 20) { const w = main.hwAt(J.a) + pad; if (J === k.join) k.wallIn = pad; else k.wallOut = pad; k.wallMat = { pat: d.pat, col: d.col }; }
    const per = Math.max(6, Math.round(90 / step)), ring = i => { const s = a + (b - a) * i / n; pa.at(s, F2); const hw = pa.hwAt(s), w = hw + pad, pr = prof(w, d.h, s); return { s, hw, w, pr, P: pr.map(([x, y]) => new V3().copy(F2.p).addScaledVector(F2.r, x).addScaledVector(F2.u, y)), fl: [-w * 1.1, -hw - .5, hw + .5, w * 1.1].map(x => new V3().copy(F2.p).addScaledVector(F2.r, x).addScaledVector(F2.u, -.55)), u: F2.u.clone(), mid: F2.p.clone().addScaledVector(F2.u, d.h * .4) }; };
    let R0 = ring(0); const e1 = new V3(), e2 = new V3(), nn = new V3();
    for (let c = 0; c < n; c += per) { const g = new Geo(), quad = (A, B, D, E, mid, cc, g0, g1) => { e1.subVectors(B, A); e2.subVectors(D, A); nn.crossVectors(e1, e2).normalize(); v.subVectors(mid, A); const f = nn.dot(v) < 0; if (f) nn.negate(); const k = g.p.length / 3; for (const [q, gg] of [[A, g0], [B, g1], [D, g0], [E, g1]]) { g.p.push(q.x, q.y, q.z); g.n.push(nn.x, nn.y, nn.z); g.c.push(cc.r, cc.g, cc.b); g.g.push(gg); g.b.push(0, 0, 0, 0); } f ? g.i.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) : g.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); };
      for (let i = c; i < Math.min(n, c + per); i++) { const R1 = ring(i + 1), m = R0.pr.length - 1, sm = (R0.s + R1.s) / 2, gl = gapsAt(pa, -1, sm, R0.w), gr = gapsAt(pa, 1, sm, R0.w);
        for (let j = 0; j < m; j++) { const y0 = R0.pr[j][1], y1 = R0.pr[j + 1][1], x = R0.pr[j][0] + R0.pr[j + 1][0], low = Math.min(y0, y1) < 6; if (low && (x < 0 ? gl || o.open === 'l' || o.open === 'lr' : gr || o.open === 'r' || o.open === 'lr')) continue; if (o.noroof && Math.max(y0, y1) > d.h * .7) continue; const cc = d.colAt ? col(d.colAt(j / m, sm)) : y0 > d.h * .62 && y1 > d.h * .62 ? cB : cA, ao = y => y < 0 ? -.6 : y > d.h * .8 ? -.35 : -.08; quad(R0.P[j], R0.P[j + 1], R1.P[j], R1.P[j + 1], R0.mid, cc, ao(y0), ao(y1)); }
        if (d.floor !== false && o.floor !== false) for (const j of [0, 2]) quad(R0.fl[j], R0.fl[j + 1], R1.fl[j], R1.fl[j + 1], R0.mid, cF, j ? -.1 : -.5, j ? -.5 : -.1); R0 = R1; }
      if (g.i.length) C.one(g, { mat: mt, name: 'sala:' + kind }); }
    const range = (st, off = 0) => { const r = []; for (let s = a + (off || st / 2); s < b; s += st) r.push(s); return r; };
    if (d.ribs !== false && (d.ribs || kind === 'gothic' || kind === 'mine' || kind === 'shed')) { const rb = d.ribs || {}, st = rb.step || 14, W0 = 13, g = rb.geo || (kind === 'gothic' ? C.lib('arch', { w: W0, h: d.h, t: 1.1, d: 1.6, c: d.col, c2: d.col2 }) : kind === 'mine' ? C.lib('mineFrame', { w: W0, h: d.h - .6 }) : C.lib('mineFrame', { w: W0, h: d.h * .62, light: 0xffd88a })); C.inst(g, range(st).filter(s => !gapsAt(pa, 1, s, pa.hwAt(s) + pad) && !gapsAt(pa, -1, s, pa.hwAt(s) + pad)).map(s => ({ m: C.frame(s, 0, 0, { path: pa, sc: [(pa.hwAt(s) + pad - .9) / W0, 1, 1] }) })), { mat: rb.mat, name: 'costole' }); }
    if (d.portal !== false) for (const [s, on] of [[a, d.portal !== 'b'], [b, d.portal !== 'a']]) if (on && !(d.portal === undefined && (gapsAt(pa, 1, s, pa.hwAt(s) + pad) || gapsAt(pa, -1, s, pa.hwAt(s) + pad)))) { const w = pa.hwAt(s) + pad; /* niente colonne in mezzo a una strada che entra */ C.inst(d.portalGeo || (kind === 'cave' || kind === 'mine' ? caveMouth(w, d) : C.lib('arch', { w: w + .2, h: d.h + .5, t: 2.4, d: 3.4, c: d.col, c2: d.col2, round: kind !== 'gothic' })), [{ m: C.frame(s, 0, 0, { path: pa }) }], { mat: { pat: d.pat, po: -.5 - portN++ % 3 * .5 }, name: 'portale' }); }
    if (d.lamps) { const lp = d.lamps, st = lp.step || 14, h = lp.h || 4.6, its = []; for (const s of range(st, st)) for (const sd of [-1, 1]) if (!gapsAt(pa, sd, s, pa.hwAt(s) + pad)) its.push({ s, sd, x: sd * (pa.hwAt(s) + pad * (kind === 'cave' ? .9 : .94)) }); C.inst(lp.geo || C.lib(lp.kind || 'torch', lp.o), its.map(q => ({ m: C.frame(q.s, q.x, h, { path: pa, ry: -q.sd * Math.PI / 2 }) })), { name: 'lampade' }); C.glow(its.map(q => ({ p: C.pos(q.s, q.x - q.sd * .8, h + 1, pa), r: lp.r || 4, c: lp.c || 0xff9a40 })), lp.k || .55); C.pool(its.map(q => ({ s: q.s, x: q.sd * pa.hwAt(q.s) * .62, r: 5, r2: 6, c: lp.c || 0xff9a40 })), lp.pool || .22, pa); }
    if (d.windows) { const w = d.windows, st = w.step || 14, h = w.h || 7, its = []; for (const s of range(st, st)) for (const sd of w.side ? [w.side] : [-1, 1]) its.push({ s, sd, x: sd * (pa.hwAt(s) + pad - .1) }); C.inst(w.geo || C.lib('window', w.o), its.map(q => ({ m: C.frame(q.s, q.x, h, { path: pa, ry: -q.sd * Math.PI / 2 }) })), { name: 'vetrate' }); if (w.beam !== false) C.beam(its.map(q => { const P = C.pos(q.s, q.x, h + 4, pa); pa.at(q.s, F); const yw = Math.atan2(-q.sd * F.r.x, -q.sd * F.r.z); return { p: P, h: h + 8, r: 3, c: w.c || 0xffd890, ry: yw, rx: -.75 }; }), w.beam || .3); }
    return { a, b };
  }
  function caveMouth(w, d) { const g = new Geo(), n = 11; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, r = 2.2 + (i * 7 % 3) * .7; g.add(rock(r, i * 1.7, 1), i % 2 ? d.col : d.col2, { r: [i, i * 2, 0], t: [Math.cos(a) * (w + 1.8), Math.sin(a) * (d.h + 1.6) - .4, (i % 3 - 1) * .7] }); } return g; }
  /* tunnel di vetro sott'acqua */
  function tube(o) { const a = S(o.a), b = S(o.b) < a ? S(o.b) + L : S(o.b), pad = o.pad == null ? 2.2 : o.pad, h = o.h || 11, P = [], N = [], UV = [], I = [], n = 14; let r = 0; const Rg = s => main.hwAt(s) + pad;
    const flush = () => { if (!I.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.splice(0), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N.splice(0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV.splice(0), 2)); g.setIndex(I.splice(0)); C.one(g, { mat: matGlass(o.c || 0x9fe8ff, o.k || .5), order: 4, pass: 1, name: 'vetro' }); r = 0; };
    for (let s = a; s <= b + 5; s += 5) { main.at(Math.min(s, b), F); const w = Rg(s); for (let i = 0; i <= n; i++) { const t = Math.PI * i / n, x = Math.cos(t), y = Math.sin(t); P.push(F.p.x + F.r.x * x * w + F.u.x * y * h, F.p.y + F.r.y * x * w + F.u.y * y * h, F.p.z + F.r.z * x * w + F.u.z * y * h); N.push(-F.r.x * x - F.u.x * y, -F.r.y * x - F.u.y * y, -F.r.z * x - F.u.z * y); UV.push(i / n, s / 12); if (r && i) { const k = r * (n + 1) + i; I.push(k - n - 2, k - n - 1, k - 1, k - n - 1, k, k - 1); } } r++; if (r > 22) { s -= 5; flush(); } } flush();
    const rs = []; for (let s = a; s <= b; s += o.step || 13) rs.push({ m: C.frame(s, 0, -.2, { sc: [Rg(s) / 12, h / 12, 1] }) }); C.inst(C.lib('rib', { c: o.rib || 0xdfeef6, c2: o.trim || p.trim }), rs, { name: 'anelli' }); for (const s of [a, b]) C.inst(LIB.rib({ t: 1.4, d: 2.6, c: o.rib || 0xdfeef6, c2: o.trim || p.trim }), [{ m: C.frame(s, 0, -.2, { sc: [(Rg(s) + 1.6) / 12, (h + 1) / 12, 1] }) }], { name: 'bocca' }); return { a, b }; }
  /* parete finta o tenda lungo il bordo: {a,b (u) | sa,sb (m), side, x (dal bordo), h, type} */
  function curtain(o) {
    const pa = o.path || main, a = o.sa != null ? o.sa : S(o.a), b = o.sb != null ? o.sb : S(o.b), sd = o.side || 1, h = o.h || 7, X = s => sd * (pa.hwAt(s) + (o.x == null ? 1.4 : o.x)), t = o.type || 'ivy', n = Math.max(2, Math.ceil((b - a) / 2)), len = b - a;
    if (t === 'crates' || t === 'planks') { const g = [], c = Math.max(1, Math.floor(len / (t === 'crates' ? 1.9 : 1))); for (let i = 0; i < c; i++) { const s = a + (i + .5) * len / c; if (t === 'crates') for (let j = 0; j < 3; j++) g.push({ s, x: X(s), h: j * 1.8, ry: (i * 7 + j) % 5 * .12, j: i * 3 + j }); else g.push({ s, x: X(s), h: 0, ry: Math.PI / 2, rz: ((i * 5) % 7 - 3) * .025, j: i }); }
      const geo = t === 'crates' ? C.lib('crate', { s: 1.8 }) : new Geo().add(gB(.98, h, .28), 0x9a6a40, { t: [0, h / 2, 0] }).add(gB(1.02, .4, .5), 0x6a4428, { t: [0, h * .3, 0] }).add(gB(1.02, .4, .5), 0x6a4428, { t: [0, h * .75, 0] }).build(), ls = g.map(q => ({ m: C.frame(q.s, q.x, q.h, { path: pa, ry: q.ry, rz: q.rz }) })), m = new THREE.InstancedMesh(geo, mat(t === 'planks' ? 'plank' : null), ls.length); ls.forEach((q, i) => m.setMatrixAt(i, q.m)); m.frustumCulled = false; m.userData.pass = 1; m.name = 'copertura'; put(m); const base = ls.map(q => q.m.clone()), dir = new V3(); pa.at((a + b) / 2, F); dir.copy(F.t).multiplyScalar(14).addScaledVector(F.r, sd * 5); reg(m, C.pos((a + b) / 2, X(a), 2, pa), len, 220);
      return { m, brk(k) { for (let i = 0; i < base.length; i++) { const e = k * 1.1, r = (i * 37 % 11) / 11; M.makeTranslation(dir.x * e * (.5 + r), 6 * e * (.5 + r) - 16 * e * e, dir.z * e * (.5 + r)); m.setMatrixAt(i, M.multiply(base[i]).multiply(m4b.makeRotationX(e * 7 * (r - .4)))); } m.instanceMatrix.needsUpdate = true; m.visible = k < 1; }, fix() { base.forEach((q, i) => m.setMatrixAt(i, q)); m.instanceMatrix.needsUpdate = true; m.visible = true; } }; }
    const P = [], N = [], UV = [], Cc = [], Gl = [], I = [], cc = col(o.c || 0x6e5a66), rows = 6; for (let i = 0; i <= n; i++) { const s = a + len * i / n; pa.at(s, F); const x = X(s); for (let j = 0; j <= rows; j++) { const y = -.6 + (h + .6) * j / rows, dx = t === 'wall' ? sd * .7 * vn(s * .3, j) : 0; P.push(F.p.x + F.r.x * (x + dx) + F.u.x * y, F.p.y + F.r.y * (x + dx) + F.u.y * y, F.p.z + F.r.z * (x + dx) + F.u.z * y); N.push(-F.r.x * sd, -F.r.y * sd, -F.r.z * sd); UV.push(i / n, j / rows); Cc.push(cc.r, cc.g, cc.b); Gl.push(j ? -.05 : -.5); if (i && j) { const k = i * (rows + 1) + j, q = k - rows - 1; I.push(q - 1, q, k - 1, q, k, k - 1); } } }
    const g = new THREE.BufferGeometry(); for (const [k, l, e] of [['position', P, 3], ['normal', N, 3], ['uv', UV, 2], ['color', Cc, 3], ['glow', Gl, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(l, e)); g.setIndex(I);
    const LN = (len / 1.1).toFixed(1), mt = t === 'waterfall' ? matFlow(o.c || 0xf4ffff, o.c2 || 0x5fc8dc, 1.4, .97) : t === 'holo' ? matHolo(o.c) : t === 'wall' ? mat({ pat: o.pat || 'rock', po: -.5 - tendaN++ % 3 * .5 }) : t === 'dark' ? once('dark', () => smat('gl_FragColor=vec4(uFog*.18,smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x));', {}, { transparent: true })) : t === 'painting' ? smat('vec2 q=vec2(fract(vU.x*' + Math.max(1, Math.round(len / 9)) + '.),vU.y);float fr=step(q.x,.05)+step(.95,q.x)+step(q.y,.12)+step(.92,q.y);vec2 r=vec2(vU.x*' + (len / 3).toFixed(1) + ',vU.y*2.);float n=ns(r*1.5+ns(r*3.)*1.6);vec3 c=mix(a,b,smoothstep(.3,.7,vU.y+n*.3-.15));c=mix(c,vec3(1.,.9,.6),smoothstep(.13,.1,length((q-vec2(.68,.7))*vec2(1.4,1.))));c=mix(c,a*.35,smoothstep(.02,-.02,vU.y-.42-.16*ns(vec2(r.x,3.))));c*=.85+.3*step(.5,ns(r*vec2(9.,3.)));if(fr>.5)c=vec3(.85,.62,.2)*(.7+.5*ns(vW.xy*4.+vW.z*4.));gl_FragColor=vec4(haze(c,vW),1.);', { a: { value: col(o.c || 0x3a6a8a) }, b: { value: col(o.c2 || 0xffa86a) } }) : smat('float al=0.;vec3 c=vec3(0.);for(int l=0;l<3;l++){float f=float(l);vec2 q=vec2(vU.x*' + LN + ',vU.y*' + (h / 1.1).toFixed(1) + ')*(1.+f*.18)+f*7.3;q.x+=sin(uT*1.2+q.y*.7+f)*.08;vec2 i=floor(q),k=fract(q)-.5;float r=h2(i+f*3.);k+=vec2(r-.5,h2(i+9.)-.5)*.4;float an=r*6.28;k=mat2(cos(an),sin(an),-sin(an),cos(an))*k;float d=length(k*vec2(1.7,1.))+abs(k.x)*.25;if(d<.52){al=1.;c=mix(b,a,.35+.3*f*.5+.35*r)*(k.x>0.?1.:.86);}}if(al<.5){c=b*.45;if(vU.y<.12+.1*ns(vec2(vU.x*' + LN + '*2.,1.)))discard;}gl_FragColor=vec4(haze(c,vW),1.);', { a: { value: col(o.c || 0x7ccc52) }, b: { value: col(o.c2 || 0x2f7a3c) } });
    const m = C.one(g, { mat: mt, pass: 1, name: 'tenda', order: mt.transparent ? 2 : 0 }); return { m };
  }
  const m4b = new THREE.Matrix4();
  /* coperture automatiche dei passaggi segreti, all'ingresso e all'uscita */
  function mkCover(k) {
    for (const [J, wp, end] of [[k.kind === 'high' ? null : k.join, k.wallIn, 0], [k.exit, k.wallOut, 1]]) { if (!J || end && k.def.coverOut === false) continue; const sd = Math.sign(J.side), pad = wp == null ? 1.4 : wp; let a = null, b = null; for (let j = -2; j < J.lx.length + 16; j++) { const s = J.a + j * J.step; if (gapsAt(main, sd, s, main.hwAt(s) + pad)) { if (a == null) a = s; b = s; } } if (a == null) continue; const c = curtain({ sa: a - 3, sb: b + 3, side: sd, x: pad, h: k.wallMat ? 7 : k.def.coverH || 7, type: k.def.cover === 'wall' ? 'wall' : k.def.cover, c: k.def.coverC != null ? k.def.coverC : k.def.cover === 'wall' && k.wallMat ? k.wallMat.col : undefined, c2: k.def.coverC2, pat: k.wallMat && k.wallMat.pat });
      const js = J.lx.findIndex(x => end ? Math.abs(x) < main.hwAt(J.a) + pad : Math.abs(x) > main.hwAt(J.a) + pad - 1), ks = J.ks[js < 0 ? J.ks.length - 1 : js]; if (!end && k.cover) k.cover.s = ks; covers.push({ k, s: ks, c, t: -9, last: null }); }
  }

  function* run() {
    const it = def.build && def.build(C); if (it && it.next) { let q, i = 0; do { q = it.next(); yield Math.min(.85, .3 + .06 * i++); } while (!q.done); if (q.value && q.value.update) ups.push(q.value.update); } else if (it && it.update) ups.push(it.update); yield .86;
    /* zone: tubi, boe, anelli, correnti, portali */
    for (const z of zones) {
      if (z.k === 'under' && z.tube !== false) C.section('tubo' + z.ua, z.ua, z.ub, { near: 200, dimOf: 1 }, () => tube({ a: z.ua, b: z.ub, ...(typeof z.tube === 'object' ? z.tube : {}) }));
      if (z.k === 'water') { if (!z.sea && z.mesh !== false) C.section('fiume' + z.ua, z.ua, z.ub, 420, () => C.water({ a: z.ua, b: z.ub, amp: z.amp, w: z.wide, c: z.c, c2: z.c2, foam: z.foam, fluid: z.fluid })); if (z.buoys) C.section('boe' + z.ua, z.ua, z.ub, 260, () => { const m = { anim: 'float', amp: z.amp }; C.inst(C.lib('buoy', { c: p.trim }), C.along(z.ua, z.ub, 18, { x: .6, h: 0, up: 1, rad: 0 }), { mat: m, name: 'boe', pass: 1 }); C.inst(new THREE.SphereGeometry(.26, 7, 5).toNonIndexed && new Geo().add(gS(.26, 7, 5), 0xffffff).build(), C.along(z.ua, z.ub, 3, { x: .6, up: 1, rad: 0, c: j => j % 2 ? p.trim : 0xffffff }), { mat: m, name: 'galleggianti', pass: 1, far: 130 }); }); }
      if (z.k === 'dim') { z.dimDef = dims[z.dim] || {}; for (const [s, inn] of [[z.a, true], [z.b, false]]) mkPortal(s, z, inn); }
      if (z.k === 'glide' || z.k === 'drop') { const st = newDecal(); for (const s of [z.a - 2]) decal(main, s, 0, main.hwAt(s - 14) * 1.5, 26, () => .11, st); if (z.k === 'glide' || z.land !== false) decal(main, z.b + 34, 0, main.hwAt(z.b + 30) * 1.5, 30, () => .11, st); const m = put(new THREE.Mesh(decalGeo(st), smat('float y=fract(vU.y*3.2-uT*1.1+abs(vU.x-.5)*1.4);float a=smoothstep(.0,.05,y)*smoothstep(.52,.47,y);gl_FragColor=vec4(col,a*.9*smoothstep(0.,.05,vU.x)*smoothstep(1.,.95,vU.x));', { col: { value: col(p.trim) } }, { transparent: true, depthWrite: false, ...strato(-3) }))); m.renderOrder = 2; m.userData.pass = 1; }
    }
    if (main.rings.length) { const g = new Geo().add(gT(1, .05, 7, 36), 0xffd23a, { glow: .9 }).add(gT(1.12, .018, 5, 36), 0xffffff, { glow: 1.2 }); for (let i = 0; i < 8; i++) g.add(plate(starPts(.1, .05), .06), 0xffffff, { t: [Math.cos(i * .785) * 1.08, Math.sin(i * .785) * 1.08, 0], glow: 1.1 }); C.inst(g, main.rings.map(r => ({ m: C.frame(r.s, r.x, r.h, { sc: r.r }) })), { mat: { anim: 'spin' }, far: 420, name: 'anelli', pass: 1 }); C.inst(new THREE.CircleGeometry(.95, 28), main.rings.map(r => ({ m: C.frame(r.s, r.x, r.h, { sc: r.r }) })), { mat: smat('float d=length(vU-.5)*2.;float w=.5+.5*sin(d*14.-uT*5.);gl_FragColor=vec4(1.,.93,.6,.06+.3*w*d*d);', {}, { transparent: true, depthWrite: false }), far: 300, pass: 1, order: 4, name: 'anelli luce' }); }
    if (main.ups.length) C.inst(new THREE.CylinderGeometry(1.25, .9, 1, 18, 1, true).translate(0, .5, 0), main.ups.map(q => { const m = C.frame(q.s, q.x, -10, { up: 1, sc: [q.r, (q.top || 24) + 22, q.r] }); return { m }; }), { mat: smat('float s=fract(vU.x*4.+vU.y*1.6-uT*.25);float k=smoothstep(0.,.12,s)*smoothstep(.4,.2,s);float l=step(.86,ns(vec2(vU.x*40.,vU.y*5.-uT*2.4)));gl_FragColor=vec4(mix(vec3(1.),vec3(.55,.95,1.),k),(k*.26+l*.4)*smoothstep(0.,.15,vU.y)*smoothstep(1.,.6,vU.y));', {}, { transparent: true, depthWrite: false }), far: 420, pass: 1, order: 4, name: 'correnti' });
    for (const n of track.nets || []) { const g = new Geo(); for (const r of n.rails) if (r.def.posts) for (let s = 14; s < r.len - 10; s += 26) { r.at(s, F); g.addM(gB(.5, .5, .5), p.body, basis(M, F, 0, -.45)); } if (g.i.length) C.one(g, { pass: 1 }); }
    yield .92;
    for (const k of main.kids) { if (k.cover) C.section('cop' + k.s0, main.W[Math.floor(k.s0 / main.ds) % main.N], main.W[Math.floor((k.s0 + 1) / main.ds) % main.N], { near: 1e9 }, () => mkCover(k)); if (k.def.open && k.kind !== 'rail') { const s = k.join.ks[k.join.ks.length - 1] * .8, m = put(new THREE.Mesh(LIB.gate({ w: k.hw * 2 + 1 }).build(), wmat())); k.at(s, F); basis(m.matrix, F, 0, 0); m.userData.pass = 1; gates.push({ k, m }); } }
    for (const r of road) if (!r.kid && r.a != null) { const s = (r.a + r.b) / 2; main.at(s, F); reg(r.m, F.p.clone(), (r.b - r.a) / 2 + 24, 640); r.z = zones.find(z => z.k === 'dim' && main.inZ(z, s % L)); } else if (r.kid) { r.m.geometry.computeBoundingSphere(); reg(r.m, r.m.geometry.boundingSphere.center.clone(), r.m.geometry.boundingSphere.radius, 330); r.z = zones.find(z => z.k === 'dim' && main.inZ(z, (r.kid.s0 + 5) % L)); }
    yield .94; prepFade(); prepSmart(); W.stats = { secs, culls, smart }; W.C = C; yield .97;
  }
  /* dissolvenza dei gruppi: ogni sezione ha copie sue dei materiali, così entra ed esce in trasparenza.
     CustomBlending fa compilare lo shader con l'alfa; da pieno si torna a NormalBlending, che costa come un opaco. */
  let roots = [], rootN = 0;
  const cloneMat = m => { if (m.isShaderMaterial) { const u = m.uniforms; m.uniforms = {}; const c = m.clone(); m.uniforms = u; c.uniforms = { ...u, uOp: { value: 1 } }; return c; } const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; return c; };
  const fadeable = m => m && m.isShaderMaterial ? !!m.uniforms.uOp && m.depthTest : m && (m.isMeshLambertMaterial || m.isMeshToonMaterial || m.isMeshBasicMaterial) && m.blending === THREE.NormalBlending;
  const fmOf = c => { if (!c.transparent) c.forceSinglePass = true; if (c.isShaderMaterial) return { m: c, s: 1, o: 1, t: c.transparent }; if (!c.transparent) c.blending = THREE.CustomBlending; return { m: c, o: c.opacity, t: c.transparent }; };
  function prepFade() {
    for (let i = secs.length - 1; i >= 0; i--) { const q = secs[i]; q.fd = 0; q.age = 0; q.fm = []; if (q.all) continue; const M = new Map(); q.g.traverse(o => { if (!o.isMesh || o.userData.fz || Array.isArray(o.material) || !fadeable(o.material)) return; o.userData.fz = 1; let c = M.get(o.material); if (!c) { M.set(o.material, c = cloneMat(o.material)); q.fm.push(fmOf(c)); } o.material = c; }); }
    for (const c of culls) { const o = c.m; if (o.parent !== G || o.userData.fz || Array.isArray(o.material) || !fadeable(o.material)) continue; o.userData.fz = 1; o.material = cloneMat(o.material); c.g = o; c.fd = 0; c.age = 0; c.fm = [fmOf(o.material)]; }
    const R = new Set(); G.traverse(o => { if (o.isMesh && !o.userData.fz && !Array.isArray(o.material) && fadeable(o.material) && !o.material.transparent) R.add(o.material); }); for (const m of R) { m.blending = THREE.CustomBlending; roots.push(m); }
  }
  /* istanze: si caricano solo quelle dentro il campo visivo (e abbastanza vicine); da lontano la versione leggera se esiste */
  const smart = [], pic = [], FRU = new THREE.Frustum(), PM = new THREE.Matrix4(), dirL = new V3(0, 0, 2), dirN = new V3(); let tick = 0;
  function prepSmart() {
    const far = new Map(culls.map(c => [c.m, c])); G.traverse(m => { // gruppi leggeri: niente selezione, ma si scansano anche loro
      if (!m.isInstancedMesh || m.count < 1 || m.count > 500 || m.userData.dyn || m.userData.actor || m.userData.pass || !m.boundingSphere || !m.material.isMeshLambertMaterial) return; const g = m.geometry; if ((g.index ? g.index.count : g.attributes.position.count) / 3 * m.count >= 3500 && m.count > 3) return; if (!g.boundingSphere) g.computeBoundingSphere(); const n = m.count, P = new Float32Array(n * 4); let r = 0; m.updateWorldMatrix(true, false);
      for (let i = 0; i < n; i++) { M.fromArray(m.instanceMatrix.array, i * 16).premultiply(m.matrixWorld); v.copy(g.boundingSphere.center).applyMatrix4(M); P[i * 4] = v.x; P[i * 4 + 1] = v.y; P[i * 4 + 2] = v.z; r = Math.max(r, P[i * 4 + 3] = g.boundingSphere.radius * M.getMaxScaleOnAxis()); } if (r < 3.5) { const q = { m, n, P, A: new Float32Array(m.instanceMatrix.array.subarray(0, n * 16)), k: new Float32Array(n).fill(1), on: false }; pic.push(q); const sm = m.setMatrixAt; m.setMatrixAt = function (...k) { const e = pic.indexOf(q); if (e >= 0) pic.splice(e, 1); delete m.setMatrixAt; return sm.apply(m, k); }; }
    }); G.traverse(m => {
      if (!m.isInstancedMesh || m.count < 4 || m.userData.dyn || m.userData.actor || !m.material.isMeshLambertMaterial) return; const g = m.geometry, xt = []; if (g.attributes.aS || m.name.startsWith('banco')) return; for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInstancedBufferAttribute) xt.push({ a, n: a.itemSize, src: a.array.slice() }); }  const tri = (g.index ? g.index.count : g.attributes.position.count) / 3; if (tri * m.count < 3500) return;
      if (!g.boundingSphere) g.computeBoundingSphere(); const n = m.count, A = new Float32Array(m.instanceMatrix.array.subarray(0, n * 16)), cl = m.instanceColor ? new Float32Array(m.instanceColor.array.subarray(0, n * 3)) : null, P = new Float32Array(n * 4), c = far.get(m); m.updateWorldMatrix(true, false);
      for (let i = 0; i < n; i++) { M.fromArray(A, i * 16).premultiply(m.matrixWorld); v.copy(g.boundingSphere.center).applyMatrix4(M); P[i * 4] = v.x; P[i * 4 + 1] = v.y; P[i * 4 + 2] = v.z; P[i * 4 + 3] = g.boundingSphere.radius * M.getMaxScaleOnAxis(); }
      const q = { m, n, A, cl, P, xt, far: !c && xt.length ? clamp(P[3] * 75, 170, 520) : c ? c.far - c.r + 20 : 1e9, sig: -1, on: true }; if (c && c.far - c.r <= 0) q.far = 1e9; m.instanceMatrix.usage = THREE.DynamicDrawUsage; smart.push(q); m.userData.smart = q;
      /* se l'autore riscrive le istanze, la selezione si spegne da sola */
      const back = () => { full(q); q.on = false; delete m.setMatrixAt; delete m.setColorAt; delete m.getMatrixAt; }; for (const f of ['setMatrixAt', 'setColorAt', 'getMatrixAt']) m[f] = (...k) => { back(); return THREE.InstancedMesh.prototype[f].apply(m, k); };
    });
  }
  const full = q => { if (!q.on) return; for (const x of q.xt) { x.a.array.set(x.src); x.a.needsUpdate = true; } q.m.instanceMatrix.array.set(q.A); if (q.cl) { q.m.instanceColor.array.set(q.cl); q.m.instanceColor.needsUpdate = true; } q.m.instanceMatrix.needsUpdate = true; q.m.count = q.n; q.sig = -1; };
  W.fullInst = () => smart.forEach(full);
  /* oggetti piccoli fra la camera e il rider (o addosso alla camera): si rimpiccioliscono fino a sparire. 1 = intero, 0 = nascosto */
  const RW = new V3(), KS = new Float32Array(8192); let conR = false;
  const scansa = (x, y, z, r, cx, cy, cz) => { const ax = RW.x - cx, ay = RW.y - cy, az = RW.z - cz, l2 = ax * ax + ay * ay + az * az || 1, f = clamp(((x - cx) * ax + (y - cy) * ay + (z - cz) * az) / l2, 0, Math.max(0, 1 - 2.2 / Math.sqrt(l2))), d = Math.hypot(cx + ax * f - x, cy + ay * f - y, cz + az * f - z), h = Math.min(r * .4, .95) + .35; return clamp((d - h) / .7, 0, 1); };
  function piccoli(cam) {
    const cx = cam.position.x, cy = cam.position.y, cz = cam.position.z; for (let a = 0; a < pic.length; a++) { const q = pic[a], m = q.m; if (!m.visible || !m.parent.visible) continue; const B = m.boundingSphere, far = !B || B.center.distanceTo(cam.position) - B.radius > 12; if (far && !q.on) continue; let any = false, ch = false; const P = q.P, T = m.instanceMatrix.array;
      for (let i = 0; i < q.n; i++) { const j = i * 4, dx = P[j] - cx, dy = P[j + 1] - cy, dz = P[j + 2] - cz, k = far || dx * dx + dy * dy + dz * dz > 170 ? 1 : scansa(P[j], P[j + 1], P[j + 2], P[j + 3], cx, cy, cz); if (k < 1) any = true; if (Math.abs(k - q.k[i]) < .02 && (k !== 1 || q.k[i] === 1)) continue; q.k[i] = k; ch = true; const o = i * 16; for (let e = 0; e < 11; e++) T[o + e] = q.A[o + e] * k; }
      q.on = any; if (ch) m.instanceMatrix.needsUpdate = true; }
  }
  function pickInst(cam, force) {
    tick++; cam.updateMatrixWorld(); cam.getWorldDirection(dirN); if (dirN.dot(dirL) < .93) force = true; dirL.copy(dirN); PM.copy(cam.matrixWorld).invert().premultiply(cam.projectionMatrix); FRU.setFromProjectionMatrix(PM); const pl = FRU.planes, cx = cam.position.x, cy = cam.position.y, cz = cam.position.z;
    for (let a = 0; a < smart.length; a++) { const q = smart[a]; if (!q.on || !q.m.visible || !q.m.parent.visible) { q.st = 0; continue; } if (!force && q.st && !q.vic && (tick + a) % 3) continue; q.st = 1; q.vic = false;
      const P = q.P, n = q.n; let sig = 7, k = 0; for (let i = 0; i < n; i++) { const j = i * 4, x = P[j], y = P[j + 1], z = P[j + 2], dx = x - cx, dy = y - cy, dz = z - cz, d = Math.sqrt(dx * dx + dy * dy + dz * dz), r = P[j + 3], rr = r + 3 + d * .1; let on = d - r < q.far; if (on) for (let e = 0; e < 5; e++) { const p = pl[e], N = p.normal; if (N.x * x + N.y * y + N.z * z + p.constant < -rr) { on = false; break; } } if (on) { sig = (sig * 31 + i + 1) | 0; KS[k] = 1; if (conR && r < 3.5 && d < r + 11) { q.vic = true; const z1 = scansa(x, y, z, r, cx, cy, cz); if (z1 < 1) { KS[k] = z1; sig = (sig * 31 + (z1 * 24 | 0) + 977) | 0; } } IX[k++] = i; } }
      if (sig === q.sig) continue; q.sig = sig; q.m.count = k; const T = q.m.instanceMatrix.array, A = q.A; for (let i = 0; i < k; i++) { const o = IX[i] * 16, t = i * 16; for (let e = 0; e < 16; e++) T[t + e] = A[o + e]; const z1 = KS[i]; if (z1 < 1) for (let e = 0; e < 11; e++) T[t + e] *= z1; } const at = q.m.instanceMatrix; if (at.clearUpdateRanges) { at.clearUpdateRanges(); at.addUpdateRange(0, Math.max(16, k * 16)); } at.needsUpdate = true;
      for (let u = 0; u < q.xt.length; u++) { const x = q.xt[u], D = x.a.array, w = x.n; for (let i = 0; i < k; i++) for (let e = 0; e < w; e++) D[i * w + e] = x.src[IX[i] * w + e]; x.a.needsUpdate = true; }
      if (q.cl) { const C2 = q.m.instanceColor.array; for (let i = 0; i < k; i++) { const o = IX[i] * 3, t = i * 3; C2[t] = q.cl[o]; C2[t + 1] = q.cl[o + 1]; C2[t + 2] = q.cl[o + 2]; } q.m.instanceColor.needsUpdate = true; } }
  }
  const IX = new Uint16Array(8192);
  function mkPortal(s, z, inn) {
    const d = z.dimDef, w = main.hwAt(s) + 3, h = 9, A = inn ? d.pal || {} : p, a = col(A.top || p.top), b = col(A.hor || p.hor), c2 = col(d.portal || p.trim), R = new THREE.TorusGeometry(1, .06, 8, 44);
    const g0 = cur; if (!inn && d.g) cur = { g: d.g, sec: null };
    const m = C.frame(s, 0, h * .72, { sc: [w, h, 6] }), g = new Geo().add(R, d.frame || 0xfff0d0, { glow: .5 }).add(new THREE.TorusGeometry(1.1, .035, 6, 44), d.portal || p.trim, { glow: 1.4 }); for (let i = 0; i < 12; i++) g.add(crystal(.05, .2, 5), i % 2 ? d.portal || p.trim : 0xffffff, { r: [0, 0, i * .5236 - 1.571], t: [Math.cos(i * .5236) * 1.1, Math.sin(i * .5236) * 1.1, 0], glow: .9 });
    C.inst(g, [{ m }], { pass: 1, name: 'portale', far: 900 }); C.inst(new THREE.CircleGeometry(1, 48), [{ m }], { pass: 1, far: 900, order: 1, name: 'velo', mat: smat('vec2 q=(vU-.5)*2.;float r=length(q),t=atan(q.y,q.x);float n=ns(vec2(t*1.3+r*3.-uT*.8,r*5.+uT*.6));float n2=ns(q*3.+vec2(uT*.3,n*2.));vec3 k=mix(b,a,smoothstep(-.5,.7,q.y+n2*.5-.25));k=mix(k,vec3(1.,.97,.85),smoothstep(.22,.0,length(q-vec2(.15,.2)))*.9);float sp=smoothstep(.62,.7,ns(vec2(t*3.+log(r+.05)*5.+uT*1.2,2.)))*smoothstep(.2,1.,r);k+=c2*sp*.55;k=mix(k,c2*1.3,smoothstep(.82,1.,r+n*.12));gl_FragColor=vec4(k,1.);', { a: { value: a }, b: { value: b }, c2: { value: c2 } }) }); C.glow([{ p: C.pos(s, 0, h * .72), r: w * 1.9, c: d.portal || p.trim }], .4); cur = g0;
  }

  /* ---- atmosfera, visibilità, attori: per fotogramma, senza allocazioni ---- */
  const base = { fog: col(p.fog), near: U.uFR.value.x, far: U.uFR.value.y, hk: U.uFR.value.z, light: col(p.light), li: dl.intensity, hemi: col(p.hemi), ground: col(p.ground), hi: hl.intensity, sky: 1, cau: 0, air: 1, fy: U.uFY.value }, A = { fog: base.fog.clone(), near: base.near, far: base.far, hk: base.hk, light: base.light.clone(), li: base.li, hemi: base.hemi.clone(), ground: base.ground.clone(), hi: base.hi, sky: 1, cau: 0, air: 1 };
  const T = { fog: col(0), light: col(0), hemi: col(0), ground: col(0) }, dome = W.sky.children[0].material.uniforms, dome0 = { a: dome.a.value.clone(), b: dome.b.value.clone(), c: dome.c.value.clone(), s: dome.s.value.clone() }, rim0 = U.uRim.value.clone(), sun0 = U.uSunC.value.clone(), mid0 = U.uMid.value.clone(); let first = true, dimNow, flash = 0, lastP = null, lastS = 0; const fo = { path: main, s: 0, lap: 0 };
  const guess = cam => { let b = 1e12, bp = main, bs = 0; for (const q of P0) for (let i = 0; i < q.N; i += 3) { const d = q.P[i].distanceToSquared(cam.position) + (q === main ? 0 : 60); if (d < b) { b = d; bp = q; bs = i * q.ds; } } fo.path = bp; fo.s = bs + 6; return fo; };
  const setDim = z => { const d = z && z.dimDef, q = d && d.pal || {}; for (const [k, n] of [['a', 'top'], ['b', 'mid'], ['c', 'hor'], ['s', 'sun']]) q[n] != null ? dome[k].value.set(q[n]) : dome[k].value.copy(dome0[k]); q.rim != null ? U.uRim.value.set(q.rim) : U.uRim.value.copy(rim0); if (q.sun != null) U.uSunC.value.set(q.sun); else U.uSunC.value.copy(sun0); if (q.mid != null) U.uMid.value.set(q.mid); else U.uMid.value.copy(mid0); W.dim = z ? z.dim : null; for (let i = 1; i < W.sky.children.length; i++) W.sky.children[i].visible = !z || !!(d && d.planets); };
  const ob = { s: 0, x: 0, h: 0, ry: 0, rx: 0, rz: 0, sc: 1, on: true, path: null, tell: 1, wx: null, wy: 0, wz: 0 }, Z0 = new THREE.Matrix4().makeScale(0, 0, 0), tc = new THREE.Color(), eu = new THREE.Euler();
  function fade(q, on, jump, dt) {
    const w = jump ? (on ? 1 : 0) : clamp(q.fd + (on ? dt / .7 : -dt / .35), 0, 1), ch = w !== q.fd; q.fd = w; q.g.visible = w > 0; if (w > 0) q.age++; if (!ch && (w < 1 || q.age !== 4)) return; const s = w * w * (3 - 2 * w);
    for (let i = 0; i < q.fm.length; i++) { const f = q.fm[i]; if (f.s) f.m.uniforms.uOp.value = s; else f.m.opacity = f.o * s; if (!f.t) { f.m.transparent = w < 1; f.m.blending = w >= 1 && q.age < 4 ? THREE.CustomBlending : THREE.NormalBlending; } } // mentre sfuma si disegna dopo gli opachi, così dietro si vede il mondo e non il cielo
  }
  function update(t, dt, cam, focus) {
    const f = focus && focus.path ? focus : guess(cam), pa = f.path, ms = ((toMain(pa, f.s) % L) + L) % L; pa.at(f.s, F); const back = clamp(v.subVectors(cam.position, F.p).dot(F.t), -30, 30), cs = ((ms + back) % L + L) % L;
    /* mondo parallelo: decide la posizione della camera, così il cambio avviene mentre si attraversa il velo */
    const dz = main.zoneAt(cs, 'dim'), dn = dz || null; if (dn !== dimNow) { if (dimNow !== undefined) flash = 1; dimNow = dn; setDim(dn); }
    const dd = dn && dn.dimDef, dp = dd && dd.pal || {}; let z = pa !== main ? pa.zones.find(q => pa.inZ(q, f.s) && (q.fog != null || q.light != null || q.sky != null || q.tint != null)) || pa.def.atmo || (pa.def.under ? ZD.indoor : null) : null; if (!z) for (const q of zones) if (main.inZ(q, ms) && q !== dn && (q.fog != null || q.light != null || q.tint != null || q.near != null || q.far != null || q.sky != null)) z = q; z = z || 0;
    const e = dd || 0, pick = (a, b, c) => a != null ? a : b != null ? b : c, far = pick(z.far, e.far, base.far), near = pick(z.near, e.near, base.near), hk = pick(z.hk, e.hk, base.hk), sky = pick(z.sky, e.sky, 1), cau = z.cau || 0, li = base.li * pick(z.light, e.light, 1), hi = base.hi * pick(z.hemiI, e.hemiI, 1), air = pick(z.air, e.air, z.k === 'indoor' ? .35 : 1);
    z.fog != null ? T.fog.set(z.fog) : dp.fog != null ? T.fog.set(dp.fog) : T.fog.copy(base.fog); z.tint != null ? T.light.set(z.tint) : dp.light != null ? T.light.set(dp.light) : T.light.copy(base.light); z.hemi != null ? T.hemi.set(z.hemi) : dp.hemi != null ? T.hemi.set(dp.hemi) : T.hemi.copy(base.hemi); z.ground != null ? T.ground.set(z.ground) : dp.ground != null ? T.ground.set(dp.ground) : T.ground.copy(base.ground);
    const jump = first || lastP == null || Math.abs(cyc(ms - lastS)) > 120 || flash === 1, k = jump ? 1 : 1 - Math.exp(-3.2 * dt); first = false; lastP = pa; lastS = ms;
    A.fog.lerp(T.fog, k); A.light.lerp(T.light, k); A.hemi.lerp(T.hemi, k); A.ground.lerp(T.ground, k); A.near = lerp(A.near, near, k); A.far = lerp(A.far, far, k); A.hk = lerp(A.hk, hk, k); A.sky = lerp(A.sky, sky, k); A.cau = lerp(A.cau, cau, k); A.li = lerp(A.li, li, k); A.hi = lerp(A.hi, hi, k); A.air = lerp(A.air, air, k);
    flash = Math.max(0, flash - dt * 2.2); W.flash = flash; const fm = W.fogMul * (1 - .93 * smooth(flash));
    U.uFog.value.copy(A.fog); if (flash > 0) U.uFog.value.lerp(HWHITE, smooth(flash) * .75); U.uFR.value.set(A.near * fm, A.far * fm, A.hk); U.uSk.value = Math.min(A.sky, 1 - smooth(flash)); U.uCau.value = A.cau; dl.color.copy(A.light); dl.intensity = A.li; hl.color.copy(A.hemi); hl.groundColor.copy(A.ground); hl.intensity = A.hi; U.uLC.value.copy(A.light).multiplyScalar(A.li / Math.PI); W.airK.value = A.air; U.uFY.value = seaM && cam.position.y < seaY ? -1e4 : dn ? pick(e.fogY, null, -1e4) : base.fy;
    if (G.parent && G.parent.fog) { G.parent.fog.color.copy(U.uFog.value); G.parent.fog.near = U.uFR.value.x; G.parent.fog.far = U.uFR.value.y; }
    /* cosa si vede: tratti vicini, mondo giusto, niente esterno quando si è dentro */
    const iz = z && z.view && pa === main && z.a != null ? z : null, deep = iz && cyc(ms - iz.a) > (iz.m0 == null ? 25 : iz.m0) && cyc(iz.b - ms) > (iz.m1 == null ? 90 : iz.m1), view = deep ? iz.view : 1e9, hide = deep ? iz.hide : null, kv = pa !== main && pa.def.view || 0;
    for (let i = 0; i < secs.length; i++) { const q = secs[i]; let on; if (q.all) on = !!dn && dn.dim === q.dim; else { const d = Math.max(0, Math.abs(cyc(ms - (q.a + q.b) / 2)) - (q.b - q.a) / 2); on = d <= Math.min(q.near, view) && !(hide && hide.includes(q.tag)); if (q.dim == null && dn && !q.g.name.startsWith('cop')) on = main.inZ(dn, ((q.a + q.b) / 2) % L); if (q.dim == null && !dn) { for (let j = 0; j < zones.length; j++) if (zones[j].k === 'dim' && main.inZ(zones[j], ((q.a + q.b) / 2) % L)) on = false; } } if (q.all) q.g.visible = on; else fade(q, on, jump, dt); }
    if (roots.length && ++rootN > 3) { for (const m of roots) m.blending = THREE.NormalBlending; roots = []; }
    for (let i = 0; i < culls.length; i++) { const c = culls[i], d2 = c.c.distanceToSquared(cam.position), m = c.m; let on = d2 < c.far * c.far && !(deep && m.parent === G && !m.userData.road && c.r > 400 && !hide); if (deep && d2 > (view + c.r) * (view + c.r)) on = false; if (dn && m.parent === G && !m.userData.road) on = m.name === 'portale' || m.name === 'velo' || m.name === 'aloni' ? on : false; if (c.fm) fade(c, on, jump, dt); else m.visible = on; if (m.visible && m.userData.lod) { const e = Math.sqrt(d2) - c.r, w = m.userData.lod; m.geometry = e > (m.geometry === w[1] ? 150 : 175) ? w[1] : w[0]; } }
    for (let i = 0; i < road.length; i++) { const r = road[i]; if (r.z !== undefined || dn) { const own = r.z || null; if (own !== dn) r.m.visible = false; else if (r.a == null && !r.kid) r.m.visible = !dn; } else if (r.a == null && !r.kid) r.m.visible = true; }
    conR = !!f.w; if (conR) RW.copy(f.w); pickInst(cam, jump || dt > .5); if (conR) piccoli(cam);
    if (seaM) { seaM.visible = !(dn || deep && hide && hide.includes('mare')); seaM.position.x = cam.position.x; seaM.position.z = cam.position.z; } if (W.sea && W.sea !== seaM) W.sea.visible = !!def.sea && !dn;
    wk.m.visible = wk.t != null && uT.value - wk.t < 2;
    /* attori */
    const now = track.now;
    for (let a = 0; a < acts.length; a++) { const q = acts[a], m = q.mesh; let vis = 0; for (let i = 0; i < q.n; i++) {
      let o; if (q.deco) { o = ob; o.s = 0; o.x = 0; o.h = 0; o.ry = 0; o.rx = 0; o.rz = 0; o.sc = 1; o.on = true; o.path = q.path || main; o.wx = null; q.at(i, now, o); } else o = track.actorState(q, i, now);
      if (o.on && o.wx == null) { o.path.at(o.s, F); if (F.p.distanceToSquared(cam.position) > q.far * q.far) o.on = false; }
      if (!o.on) { m.setMatrixAt(i, Z0); if (q.tellMesh) q.tellMesh.setMatrixAt(i, Z0); continue; } vis++;
      if (o.wx != null) M.makeRotationFromEuler(eu.set(o.rx, o.ry, o.rz, 'YXZ')).setPosition(o.wx, o.wy, o.wz); else { basis(M, F, o.x, o.h); if (o.ry || o.rx || o.rz) M.multiply(m4b.makeRotationFromEuler(eu.set(o.rx, o.ry, o.rz, 'YXZ'))); }
      let sx = o.sc, sy = o.sc; if (!q.deco) { /* mai la camera dentro un ostacolo: si restringe e sparisce mentre lo si supera */ const e = M.elements, R = Math.max(2.6, q.r * o.sc) , dd = Math.hypot(e[12] - cam.position.x, e[13] - cam.position.y, e[14] - cam.position.z), kk = Math.min(1, Math.max(0, (dd - R * 1.15) / (R * .5))); if (kk <= .02) { m.setMatrixAt(i, Z0); if (q.tellMesh) q.tellMesh.setMatrixAt(i, Z0); continue; } sx *= kk; sy *= kk; } if (q.bump) { const b = now - q.bump[i]; if (b >= 0 && b < .5) { const w = Math.sin(b * 25) * (1 - b * 2) * .35; sx *= 1 + w; sy *= 1 - w; } } M.scale(v.set(sx, sy, sx)); m.setMatrixAt(i, M);
      if (q.tellMesh) { const g = o.path.ground(o.s, o.x, now); basis(M, F, o.x, (g > -20 ? g : 0) + .1); M.scale(v.set(q.tellR * o.sc, 1, q.tellL * o.sc)); q.tellMesh.setMatrixAt(i, M); tc.setScalar(o.tell); q.tellMesh.setColorAt(i, tc); }
    } m.visible = vis > 0; m.instanceMatrix.needsUpdate = true; if (q.tellMesh) { q.tellMesh.visible = vis > 0; q.tellMesh.instanceMatrix.needsUpdate = true; if (q.tellMesh.instanceColor) q.tellMesh.instanceColor.needsUpdate = true; } }
    /* coperture e sbarre */
    for (const c of covers) { if (pa === c.k && !c.c.brk && f.w && f.s > c.s - 1 && f.s < c.s + 12) c.c.m.visible = false; /* appena passato, la tenda non resta fra la camera e il rider */ if (pa === c.k) { if (c.last != null && c.last < c.s && f.s >= c.s) { c.t = t; c.k.cover.t = t; if (W.onCover) W.onCover(c.k); } c.last = f.s; } else c.last = null; const e2 = t - c.t; if (c.c.brk) { if (e2 >= 0 && e2 < 1.1) c.c.brk(e2 / 1.1); else if (e2 >= 4 && e2 < 1e8 && c.t > -9) { c.c.fix(); c.t = -9; } } }
    for (const g of gates) g.m.visible = !g.k.open(f.lap || 0, now) && (!dn);
    for (let i = 0; i < ups.length; i++) ups[i](t, dt, cam, now, f);
  }
  W.setTime = () => { first = true; }; return { run, update, C };
}
const HWHITE = new THREE.Color(1, 1, 1);

/* posa la camera per le foto della mappa: def.shots=[[u,lx,h,yaw,pitch,fov],...]; in verticale allarga il campo */
function SHOT(track, i, cam) { const q = track.def.shots[i], m = track.main, f = newFrame(), s = m.sOf(q[0]); m.at(s, f); const [, lx = 0, h = 6, yaw = 0, pitch = -8, fov = 60] = q, a = Math.atan2(f.t.x, f.t.z) - yaw * Math.PI / 180, e = pitch * Math.PI / 180, rl = Math.hypot(f.t.x, f.t.z) || 1; cam.position.set(f.p.x - f.t.z / rl * lx, f.p.y + h, f.p.z + f.t.x / rl * lx); cam.up.set(0, 1, 0); cam.lookAt(cam.position.x + Math.sin(a) * Math.cos(e), cam.position.y + Math.sin(e), cam.position.z + Math.cos(a) * Math.cos(e)); cam.fov = cam.aspect < 1 ? Math.min(92, 2 * Math.atan(Math.tan(fov * Math.PI / 360) * lerp(1, 1.55, Math.min(1, (1 - cam.aspect) * 1.6))) * 180 / Math.PI) : fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return { path: m, s, lap: 0 }; }

/* spazio libero attorno alla strada, misurato da tools/spazio.js (maps/spazio.js, facoltativo). Da chiamare a mondo costruito.
   Restituisce libero(path, s, o) -> true e riempie o: l0 r0 (metri liberi a sinistra e a destra, fascia bassa), l1 r1 (fascia alta), t0 t1 (soffitto al centro e ai lati), f0 f1 (soffitto senza foglie e senza ammorbidire, per la fisica), b a (distanza libera dal rider alla camera, dietro e davanti).
   I limiti si stringono in anticipo (pendenza massima 25 cm al metro di lato, 35 in alto), così la camera non scatta. Se la tabella non corrisponde alla mappa: null, e il gioco fa senza */
function leggiSpazio(track) {
  const S = typeof window !== 'undefined' && window.SPAZIO, D = S && S.v === 2 && S.mappe && S.mappe[track.def.id], A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'; if (!Array.isArray(D) || !D[0] || Math.abs(D[0][0] - track.main.len) > .6) return null; const st = S.passo, M = new Map();
  track.paths.forEach((p, j) => {
    const d = D[j]; if (!d || Math.abs(d[0] - p.len) > .6) return; const n = Math.ceil(p.len / st), ix = i => p.closed ? (i + n) % n : clamp(i, 0, n - 1), V = [];
    for (let k = 0; k < 10; k++) { const a = new Float32Array(n), s = d[k + 1] || '', q = k < 4 || k > 7 ? S.ql : S.qt; if (!s) a.fill(40); let i = 0; for (let e = 0; e < s.length; e += 2) { const v = A.indexOf(s[e]), m = A.indexOf(s[e + 1]) + 1; for (let r = 0; r < m && i < n; r++) a[i++] = v === 63 ? 40 : v * q; }
      const b = new Float32Array(n); for (i = 0; i < n; i++) b[i] = Math.min(a[ix(i - 1)], a[i], a[ix(i + 1)]); if (k === 6 || k === 7) { V[k] = b; continue; } const g = (k < 4 ? .25 : k < 6 ? .35 : .3) * st; for (let z = 0; z < 2; z++) { for (i = 0; i < n; i++) b[i] = Math.min(b[i], b[ix(i - 1)] + g); for (i = n - 1; i >= 0; i--) b[i] = Math.min(b[i], b[ix(i + 1)] + g); } V[k] = b; }
    M.set(p, V);
  });
  const K = ['l0', 'r0', 'l1', 'r1', 't0', 't1', 'f0', 'f1', 'b', 'a'];
  return function libero(p, s, o) {
    let dx = 0, dy = 0; if (!p.closed && p.parent && (s < 0 || s > p.len)) { if (s < 0) { s += p.s0; dx = p.x0; dy = p.y0; } else { s += p.s1 - p.len; dx = p.x1; dy = p.y1; } p = p.parent; } if (p.closed) { s %= p.len; if (s < 0) s += p.len; }
    const V = M.get(p); if (!V) return false; const n = V[0].length, q = s / st - .5, i = Math.floor(q), f = q - i, a = p.closed ? (i + n) % n : clamp(i, 0, n - 1), b = p.closed ? (i + 1) % n : clamp(i + 1, 0, n - 1); for (let k = 0; k < 10; k++) o[K[k]] = V[k][a] + (V[k][b] - V[k][a]) * f;
    o.l0 += dx; o.l1 += dx; o.r0 -= dx; o.r1 -= dx; o.t0 -= dy; o.t1 -= dy; o.f0 -= dy; o.f1 -= dy; return true;
  };
}

/* controllo di qualità: elenco di problemi in italiano. world facoltativo (senza, lo costruisce) */
function CHECK(track, world) {
  const out = [], { main, def } = track, F = newFrame(), v = new V3(), say = (k, s, t) => out.push({ k, u: +(s == null ? 0 : main.W[Math.round((((s % main.len) + main.len) % main.len) / main.ds) % main.N]).toFixed(2), t }), group = (k, test, txt) => { let a = null, w = null; for (let i = 0; i <= main.N; i++) { const r = i < main.N ? test(i) : null; if (r != null) { if (a == null) a = i; if (w == null || r > w) w = r; } else if (a != null) { say(k, (a + i) / 2 * main.ds, txt(w)); a = w = null; } } };
  if (main.len < 900) say('lunghezza', 0, 'giro corto: ' + Math.round(main.len) + ' m'); const lp = i => main.loops.some(l => i * main.ds > l.a - 5 && i * main.ds < l.b + 5), airz = i => { const z = main.zoneAt(i * main.ds); return z && (z.k === 'glide' || z.k === 'drop' || z.k === 'railnet'); };
  group('curva', i => { if (lp(i) || airz(i)) return null; const r = 1 / Math.max(1e-5, Math.abs(main.K[i])), hw = main.HWs[i]; return r < Math.max(13, hw * 1.05) ? Math.max(13, hw * 1.05) - r : null; }, w => 'raggio troppo stretto per la larghezza (mancano ' + w.toFixed(1) + ' m)');
  group('pendenza', i => lp(i) || airz(i) || Math.abs(main.T[i].y) < .62 ? null : Math.abs(main.T[i].y), w => 'pendenza ' + Math.round(w * 100) + '%: usa una zona drop o addolcisci');
  for (let i = 0; i < main.N; i += 4) for (let j = i + 40; j < main.N; j += 4) { if (main.N - j + i < 40 || lp(i) && lp(j)) continue; v.subVectors(main.P[j], main.P[i]); const y = Math.abs(v.y); if (y < 7 && Math.hypot(v.x, v.z) < main.HWs[i] + main.HWs[j] + 1) { say('incrocio', i * main.ds, 'la pista si tocca con u=' + main.W[j].toFixed(2) + ' (dislivello ' + y.toFixed(1) + ' m, ne servono 8)'); i += 30; break; } }
  main.kids.forEach((k, n) => { if (k.net) return; const nm = 'figlio ' + n + (k.secret ? ' (segreto)' : ''); if (k.s1 <= k.s0) say('figlio', k.s0, nm + ': b deve essere dopo a'); if (k.kind !== 'rail') { let r = 1e9; for (let i = 8; i < k.N - 8; i++) r = Math.min(r, 1 / Math.max(1e-5, Math.abs(k.K[i]))); if (r < k.hw * 1.6) say('figlio', k.s0, nm + ': curva troppo stretta, raggio ' + r.toFixed(1)); const a = k.join.ks.length, b = Math.floor(k.exit.ks[0] / k.ds); for (let i = Math.floor(k.join.ks[a - 1] / k.ds) + 6; i < b - 6; i += 2) { let hit = false; for (let j = 0; j < main.N; j += 2) { v.subVectors(k.P[i], main.P[j]); if (Math.abs(v.dot(main.U[j])) < 6 && Math.abs(v.dot(main.R[j])) < main.HWs[j] + k.hw && Math.abs(v.dot(main.T[j])) < 3) { hit = j; break; } } if (hit !== false) { say('figlio', hit * main.ds, nm + ': attraversa la pista a metà percorso'); break; } } for (const [s, w] of [[k.s0, 'ingresso'], [k.s1, 'uscita']]) { if (main.hole(s) || main.ramps.some(r => s > r.s - 30 && s < r.s + 60) && !(k.kind === 'high' && w === 'ingresso')) say('figlio', s, nm + ': ' + w + ' su un salto'); const z = main.zoneAt(s); if (z && (z.k === 'glide' || z.k === 'drop' || z.k === 'railnet')) say('figlio', s, nm + ': ' + w + ' dentro una zona ' + z.k); } const gain = (k.s1 - k.s0) - k.len; out.push({ k: 'info', u: +main.W[Math.round(k.s0 / main.ds) % main.N].toFixed(2), t: nm + ': ' + Math.round(k.len) + ' m contro ' + Math.round(k.s1 - k.s0) + ' (guadagno ' + Math.round(gain) + ' m)' }); } });
  for (const a of track.actors) for (let i = 0; i < a.n; i++) for (let t = 0; t < 60; t += 1.3) { const o = track.actorState(a, i, t); if (!o.on || o.path !== main) continue; const s = o.s, x = o.x, h = o.h; if (h < 5 && (main.ramps.some(r => s > r.s + 12 && s < r.s + 70) || main.zones.some(z => (z.k === 'glide' || z.k === 'drop') && s > z.b && s < z.b + 55)) && Math.abs(x) < main.hwAt(s)) { say('attore', s, a.name + ' ' + i + ' sopra un punto di atterraggio'); break; } }
  const w = world || buildWorld(track), G = w.group; if (w.fullInst) w.fullInst(); G.updateMatrixWorld(true); const cam = new THREE.PerspectiveCamera(70, .5, .1, 1500), hit = {};
  const cell = new Map(), key = (a, b) => a * 7919 + b; for (const pa of track.paths) if (pa.kind !== 'rail') for (let i = 0; i < pa.N; i++) { const k = key(Math.floor(pa.P[i].x / 20), Math.floor(pa.P[i].z / 20)); let l = cell.get(k); if (!l) cell.set(k, l = []); l.push(pa, i); }
  const inside = P => { const a = Math.floor(P.x / 20), b = Math.floor(P.z / 20); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = cell.get(key(a + i, b + j)); if (l) for (let q = 0; q < l.length; q += 2) { const pa = l[q], n = l[q + 1]; v.subVectors(P, pa.P[n]); if (Math.abs(v.dot(pa.T[n])) > 1.1) continue; const y = v.dot(pa.U[n]); if (y < .5 || y > 5.5) continue; if (Math.abs(v.dot(pa.R[n])) < pa.hwAt(n * pa.ds) - .4) return [pa, n * pa.ds]; } } return null; };
  const A = new V3(), B = new V3(), D = new V3(), Q = new V3(), im = new THREE.Matrix4();
  G.traverse(m => { if (!m.isMesh || !m.geometry.attributes.position || m.userData.road || m.userData.pass || m.userData.actor || m.material.depthTest === false || m.name === 'mare') return; const P = m.geometry.attributes.position, I = m.geometry.index, nt = (I ? I.count : P.count) / 3, n = m.isInstancedMesh ? m.count : 1, sk = Math.max(1, Math.floor(nt / (m.isInstancedMesh ? 260 : 9000)));
    for (let i = 0; i < n; i++) { if (m.isInstancedMesh) { im.fromArray(m.instanceMatrix.array, i * 16); if (im.elements[0] === 0 && im.elements[5] === 0) continue; im.premultiply(m.matrixWorld); } else im.copy(m.matrixWorld); let f = null; for (let t = 0; t < nt && !f; t += sk) { const ix = q => I ? I.getX(t * 3 + q) : t * 3 + q; A.fromBufferAttribute(P, ix(0)).applyMatrix4(im); B.fromBufferAttribute(P, ix(1)).applyMatrix4(im); D.fromBufferAttribute(P, ix(2)).applyMatrix4(im); const e = Math.max(A.distanceTo(B), A.distanceTo(D), B.distanceTo(D)), K = e > 3 ? Math.min(8, Math.ceil(e / 2)) : 1; for (let a = 0; a <= K && !f; a++) for (let b = 0; b <= K - a && !f; b++) { Q.copy(A).addScaledVector(v.subVectors(B, A), a / K); Q.addScaledVector(v.subVectors(D, A), b / K); f = inside(Q); } } if (f) { const s = f[0] === main ? f[1] : f[0].s0, k = (m.name || m.parent.name || 'senza nome') + (f[0] === main ? '' : ' [figlio ' + main.kids.indexOf(f[0]) + ']'), h = hit[k] = hit[k] || { n: 0, s: [] }; h.n++; if (h.s.length < 5) h.s.push(s); } } });
  for (const k in hit) say('ingombro', hit[k].s[0], '"' + k + '" entra nella strada: ' + hit[k].n + ' pezzi, u=' + hit[k].s.map(s => main.W[Math.round(s / main.ds) % main.N].toFixed(2)).join(' '));
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sp = new THREE.Sphere(); let mc2 = 0, mt = 0, at = 0, at2 = 0; if (w.update) for (const asp of [.462, 2.16]) for (let s = 0; s < main.len; s += 70) { main.at(s, F); cam.aspect = asp; cam.fov = asp < 1 ? 78 : 62; cam.position.copy(F.p).addScaledVector(F.t, -8).addScaledVector(F.u, 4); cam.up.copy(F.u); cam.lookAt(F.p.x + F.t.x * 12, F.p.y + F.t.y * 12 + 1, F.p.z + F.t.z * 12); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); w.update(1, 1, cam, { path: main, s, lap: 0 }); fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let c = 0, t = 0; const rec = o => { if (!o.visible) return; if ((o.isMesh || o.isPoints || o.isLineSegments) && o.geometry) { let on = true; if (o.frustumCulled) { if (o.isInstancedMesh && o.boundingSphere) sp.copy(o.boundingSphere); else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sp.copy(o.geometry.boundingSphere); } sp.applyMatrix4(o.matrixWorld); on = fr.intersectsSphere(sp); } if (on && !(o.isInstancedMesh && !o.count)) { c++; if (o.isMesh) t += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } } for (const q of o.children) rec(q); }; rec(G); if (c > mc2) { mc2 = c; at = s; } if (t > mt) { mt = t; at2 = s; } }
  if (mc2 > 90) say('budget', at, mc2 + ' draw call della sola scena (massimo 90)'); if (mt > 240000) say('budget', at2, Math.round(mt / 1000) + 'k triangoli della sola scena (massimo 240k)'); out.push({ k: 'info', u: 0, t: Math.round(main.len) + ' m, picco ' + mc2 + ' draw call, ' + Math.round(mt / 1000) + 'k triangoli' }); if (!def.shots || def.shots.length < 4) say('foto', 0, 'mancano def.shots (4 punti)'); return out;
}
