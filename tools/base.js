/* Base comune di zfight.js, spazio.js, solido.js: costruisce le mappe in Node (senza browser) e dà raggi contro la geometria vera. */
const fs = require('fs'), vm = require('vm'), P = require('path').join(__dirname, '../public/');
const g2d = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'createLinearGradient' || k === 'createRadialGradient' ? () => ({ addColorStop() { } }) : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4 * 512 * 512) }) : () => { }, set: (t, k, v) => (t[k] = v, true) });
global.window = global; global.self = global; global.document = { createElement: () => ({ width: 1, height: 1, style: {}, getContext: () => g2d, prepend() { } }), createElementNS: () => ({ style: {} }), getElementById: () => ({ prepend() { } }), addEventListener() { } };
global.matchMedia = () => ({ matches: false }); global.addEventListener = () => { }; global.Snd = { play() { }, level() { } }; console.warn = () => { };
{ const m = { exports: {} }; new Function('module', 'exports', fs.readFileSync(P + 'three.min.js', 'utf8'))(m, m.exports); global.THREE = m.exports; }
const cx = (s, f) => vm.runInThisContext(s, { filename: f }), F = f => cx(fs.readFileSync(f, 'utf8'), f);
if (fs.existsSync(P + 'snello.js')) F(P + 'snello.js'); if (fs.existsSync(P + 'vie.js') && !process.env.SENZAVIE) F(P + 'vie.js'); F(process.env.CORE||P + 'core.js'); for (const f of ['assets_env.js', 'assets_life.js']) if (fs.existsSync(P + f)) F(P + f);
{ const b = fs.readFileSync(P + 'boards.js', 'utf8'); cx(b.slice(0, b.indexOf('const BOARD_KIT')), 'boards.js'); }
F(process.env.PLAY || P + 'play.js');
if (fs.existsSync(P + 'maps/spazio.js') && !process.env.SENZA) F(P + 'maps/spazio.js');
const TUTTE = ['baia', 'castello', 'cosmo', 'ghiaccio', 'giungla', 'lunapark', 'miniera', 'neon', 'egitto', 'fantasia', 'inferno', 'paradiso'];
const $ = s => vm.runInThisContext(s);
/* elenco di mappe dagli argomenti: id, oppure niente = tutte */
const ids = a => { const q = (a || []).filter(x => TUTTE.includes(x) || fs.existsSync(P + 'maps/' + x + '.js')); return q.length ? q : TUTTE; };
function mappa(id, mondo = true) { F(P + 'maps/' + id + '.js'); global.__id = id; const t = global.__t = $('buildTrack(MAPS[__id])'), w = mondo ? $('buildWorld(__t)') : null; if (w) { if (w.fullInst) w.fullInst(); w.group.updateMatrixWorld(true); } return { id, t, w }; }

/* triangoli del mondo entro R metri dalle strade. scarta(mesh) -> true = ignora. Restituisce {v: Float32Array 9 per triangolo, m: indice mesh, ms: [mesh]} */
function triangoli(q, R = 45, scarta = () => false) {
  const { t, w } = q, CE = 8, near = new Set(), key = (a, b) => a * 73856 + b; for (const p of t.paths) for (let i = 0; i < p.N; i += 2) { const a = Math.floor(p.P[i].x / CE), b = Math.floor(p.P[i].z / CE), n = Math.ceil(R / CE); for (let x = -n; x <= n; x++) for (let z = -n; z <= n; z++) near.add(key(a + x, b + z)); }
  const vicino = (x0, z0, x1, z1) => { const a0 = Math.floor(x0 / CE), a1 = Math.floor(x1 / CE), b0 = Math.floor(z0 / CE), b1 = Math.floor(z1 / CE); if ((a1 - a0) * (b1 - b0) > 4000) return true; for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) if (near.has(key(a, b))) return true; return false; };
  let cap = 1 << 18, n = 0, v = new Float32Array(cap * 9), mi = new Uint16Array(cap), ti = new Uint32Array(cap), ii = new Uint16Array(cap); const ms = [], M = new THREE.Matrix4(), I = new THREE.Matrix4(), sp = new THREE.Sphere(), A = new Float64Array(9);
  w.group.traverse(o => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || !o.geometry.attributes.position.array || o.material.depthTest === false || scarta(o)) return; const k = ms.length; ms.push(o); const g = o.userData.lod ? o.userData.lod[0] : o.geometry, pa = g.attributes.position.array, ix = g.index ? g.index.array : null, nt = (ix ? ix.length : pa.length / 3) / 3; if (!g.boundingSphere) g.computeBoundingSphere();
    const N = o.isInstancedMesh ? o.count : 1; for (let i = 0; i < N; i++) {
      M.copy(o.matrixWorld); if (o.isInstancedMesh) M.multiply(I.fromArray(o.instanceMatrix.array, i * 16)); const e = M.elements; if (e[0] === 0 && e[5] === 0 && e[10] === 0) continue; sp.copy(g.boundingSphere).applyMatrix4(M); const c = sp.center, r = sp.radius; if (!(r < 1e5) || !vicino(c.x - r, c.z - r, c.x + r, c.z + r)) continue;
      for (let f = 0; f < nt; f++) { for (let j = 0; j < 3; j++) { const h = (ix ? ix[f * 3 + j] : f * 3 + j) * 3, x = pa[h], y = pa[h + 1], z = pa[h + 2]; A[j * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; A[j * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; A[j * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } if (r > CE && !vicino(Math.min(A[0], A[3], A[6]), Math.min(A[2], A[5], A[8]), Math.max(A[0], A[3], A[6]), Math.max(A[2], A[5], A[8]))) continue;
        if (n >= cap) { cap *= 2; const a = new Float32Array(cap * 9); a.set(v); v = a; const b = new Uint16Array(cap); b.set(mi); mi = b; const c = new Uint32Array(cap); c.set(ti); ti = c; const d = new Uint16Array(cap); d.set(ii); ii = d; } v.set(A, n * 9); mi[n] = k; ti[n] = f; ii[n++] = i; } }
  });
  return { n, v: v.subarray(0, n * 9), m: mi, tri: ti, inst: ii, ms };
}
/* albero di scatole; raggio(ox,oy,oz, dx,dy,dz, max, filtro(tri)) -> {t, i} più vicino o null; tutti(...) chiama fn(i,t) per ogni colpo */
function albero(T) {
  const { n, v } = T, id = new Uint32Array(n), C = new Float32Array(n * 3), B = new Float32Array(n * 6); for (let i = 0; i < n; i++) { id[i] = i; for (let a = 0; a < 3; a++) { const x = v[i * 9 + a], y = v[i * 9 + 3 + a], z = v[i * 9 + 6 + a]; B[i * 6 + a] = Math.min(x, y, z) - 1e-3; B[i * 6 + 3 + a] = Math.max(x, y, z) + 1e-3; C[i * 3 + a] = (x + y + z) / 3; } }
  const mx = Math.max(8, Math.ceil(n / 2)), bb = new Float32Array(mx * 2 * 6 + 60), L = new Int32Array(mx * 2 + 10), S = new Int32Array(mx * 2 + 10); let nn = 1; const st = [[0, 0, n]];
  while (st.length) { const [q, a, b] = st.pop(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], cl = [1e9, 1e9, 1e9], ch = [-1e9, -1e9, -1e9]; for (let i = a; i < b; i++) { const j = id[i]; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], B[j * 6 + k]); hi[k] = Math.max(hi[k], B[j * 6 + 3 + k]); const c = C[j * 3 + k]; if (c < cl[k]) cl[k] = c; if (c > ch[k]) ch[k] = c; } } for (let k = 0; k < 3; k++) { bb[q * 6 + k] = lo[k]; bb[q * 6 + 3 + k] = hi[k]; }
    if (b - a <= 6) { L[q] = -1 - a; S[q] = b; continue; } let ax = 0; for (let k = 1; k < 3; k++) if (ch[k] - cl[k] > ch[ax] - cl[ax]) ax = k; const md = (cl[ax] + ch[ax]) / 2; let i = a, j = b - 1; while (i <= j) { if (C[id[i] * 3 + ax] < md) i++; else { const t = id[i]; id[i] = id[j]; id[j--] = t; } } if (i === a || i === b) i = (a + b) >> 1; L[q] = nn; S[q] = nn + 1; st.push([nn, a, i], [nn + 1, i, b]); nn += 2; if (nn * 6 + 12 > bb.length) throw Error('albero pieno'); }
  const Q = new Int32Array(256), out = { t: 0, i: -1 };
  function gira(ox, oy, oz, dx, dy, dz, max, fil, fn) { const ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let sp = 0, best = max, bi = -1; Q[sp++] = 0;
    while (sp) { const q = Q[--sp], o = q * 6; let a = (bb[o] - ox) * ix, b = (bb[o + 3] - ox) * ix, lo = Math.min(a, b), hi = Math.max(a, b); a = (bb[o + 1] - oy) * iy; b = (bb[o + 4] - oy) * iy; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); a = (bb[o + 2] - oz) * iz; b = (bb[o + 5] - oz) * iz; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); if (hi < 0 || lo > hi || lo > best) continue;
      if (L[q] >= 0) { Q[sp++] = L[q]; Q[sp++] = S[q]; continue; }
      for (let e = -1 - L[q]; e < S[q]; e++) { const i = id[e], w = i * 9, e1x = v[w + 3] - v[w], e1y = v[w + 4] - v[w + 1], e1z = v[w + 5] - v[w + 2], e2x = v[w + 6] - v[w], e2y = v[w + 7] - v[w + 1], e2z = v[w + 8] - v[w + 2], px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue; const f = 1 / det, tx = ox - v[w], ty = oy - v[w + 1], tz = oz - v[w + 2], u = (tx * px + ty * py + tz * pz) * f; if (u < -1e-5 || u > 1.00001) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, vv = (dx * qx + dy * qy + dz * qz) * f; if (vv < -1e-5 || u + vv > 1.00001) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * f; if (t < 0 || t > best || fil && !fil(i)) continue; if (fn) fn(i, t); else { best = t; bi = i; } } }
    if (bi < 0) return null; out.t = best; out.i = bi; return out; }
  return { raggio: (ox, oy, oz, dx, dy, dz, max = 100, fil) => gira(ox, oy, oz, dx, dy, dz, max, fil, null), tutti: (ox, oy, oz, dx, dy, dz, max, fn) => gira(ox, oy, oz, dx, dy, dz, max, null, fn), nodi: nn };
}
/* normale (unitaria) e area di un triangolo */
function norma(T, i, o) { const v = T.v, w = i * 9, ax = v[w + 3] - v[w], ay = v[w + 4] - v[w + 1], az = v[w + 5] - v[w + 2], bx = v[w + 6] - v[w], by = v[w + 7] - v[w + 1], bz = v[w + 8] - v[w + 2]; o[0] = ay * bz - az * by; o[1] = az * bx - ax * bz; o[2] = ax * by - ay * bx; const l = Math.hypot(o[0], o[1], o[2]) || 1; o[0] /= l; o[1] /= l; o[2] /= l; return l / 2; }
/* sezione e mondo parallelo a cui appartiene un oggetto; attivo(ms, s, vis) riempie vis[] con ciò che è acceso quando il rider è a s metri sulla pista (stesse regole di core.js) */
function accesi(q, ms) {
  const { t, w } = q, L = t.len, main = t.main, cyc = d => { d %= L; if (d < 0) d += L; return d > L / 2 ? d - L : d; }, info = ms.map(o => { let g = o, s = null, dim = null; while (g) { const e = w.stats && w.stats.secs.find(x => x.g === g); if (e) { if (e.all) dim = e.dim; else if (!s) s = e; } g = g.parent; } return { s, dim, road: !!o.userData.road, top: o.parent === w.group }; }), Z = main.zones.filter(z => z.k === 'dim');
  const zr = new Map(); for (const r of w.road || []) zr.set(r.m, r.z || null);
  return (s, vis) => { s = ((s % L) + L) % L; const dn = main.zoneAt(s, 'dim'); for (let i = 0; i < info.length; i++) { const e = info[i]; let on = true; if (e.dim != null) on = !!dn && dn.dim === e.dim; else if (e.s) { const c = (e.s.a + e.s.b) / 2; on = Math.max(0, Math.abs(cyc(s - c)) - (e.s.b - e.s.a) / 2) <= e.s.near; if (dn) on = on && main.inZ(dn, c % L); else for (const z of Z) if (main.inZ(z, c % L)) on = false; } else if (e.road) on = (zr.has(ms[i]) ? zr.get(ms[i]) || null : null) === (dn || null) || !zr.has(ms[i]) && !dn; else if (e.top && dn) on = false; vis[i] = on ? 1 : 0; } return vis; };
}
const nome = o => { let g = o, s = ''; while (g && !s) { s = g.name; g = g.parent; } return o.name || (o.userData.road ? 'strada' : '') || (s ? s + '/?' : 'senza nome'); };
const uDi = (t, s) => { const m = t.main; s = ((s % m.len) + m.len) % m.len; return +m.W[Math.min(m.N - 1, Math.round(s / m.ds))].toFixed(2); };
/* oggetti fermi, opachi e veri: niente effetti, creature, attraversabili, foglie mosse dal vento */
const trasp = o => o.material.transparent || o.material.blending === THREE.AdditiveBlending || o.material.depthWrite === false;
module.exports = { P, $, F, ids, TUTTE, mappa, triangoli, albero, norma, accesi, nome, uDi, trasp };
