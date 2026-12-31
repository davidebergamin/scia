/* node tools/spazio.js [id...] [--prova] — misura lo spazio libero attorno alla strada, con raggi contro la geometria vera, e scrive public/maps/spazio.js (letto da game.js per la camera e da play.js per i soffitti).
   Senza id rifà tutte le mappe; con id aggiorna solo quelle. Va rilanciato quando una mappa cambia: se le lunghezze non tornano il gioco ignora la tabella di quella mappa.
   Per ogni strada, ogni 4 m: sinistra e destra libere in due fasce di quota (bassa e alta), soffitto al centro e soffitto ai lati. --prova: controlla la camera simulata contro la geometria. */
const fs = require('fs'), B = require('./base.js'), OUT = B.P + 'maps/spazio.js', PASSO = 4, prova = process.argv.includes('--prova'), A64 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
B.$('globalThis.Scia={newFrame}'); const QL = .5, QT = .5, LIB = 63; // passo di quantizzazione (m); 63 = libero
const rle = a => { let s = ''; for (let i = 0; i < a.length;) { let n = 1; while (n < 64 && a[i + n] === a[i]) n++; s += A64[a[i]] + A64[n - 1]; i += n; } return s; };
/* oggetti che contano come muro: fermi, opachi, che non si attraversano, più grandi di un paio di metri (i piccoli li scansa il motore) */
function prepara(q) {
  const T = B.triangoli(q, 45, o => o.name === 'mare' || o.userData.actor || o.userData.dyn || o.userData.pass || /^banco/.test(o.name) || B.trasp(o)), al = B.albero(T), ms = T.ms, acc = B.accesi(q, ms), vis = new Uint8Array(ms.length), M = new THREE.Matrix4(), I = new THREE.Matrix4(), sp = new THREE.Sphere(), R = new Map();
  const molle = ms.map(o => { const k = o.material.customProgramCacheKey ? String(o.material.customProgramCacheKey()) : ''; return /"anim":"/.test(k); });
  const raggio = i => { const k = T.m[i] * 65536 + T.inst[i]; let r = R.get(k); if (r == null) { const o = ms[T.m[i]], g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); M.copy(o.matrixWorld); if (o.isInstancedMesh) M.multiply(I.fromArray(o.instanceMatrix.array, T.inst[i] * 16)); r = sp.copy(g.boundingSphere).applyMatrix4(M).radius; R.set(k, r); } return r; };
  const muro = i => vis[T.m[i]] === 1 && (ms[T.m[i]].userData.road || raggio(i) > 2.2), duro = i => !molle[T.m[i]] && muro(i); // duro = senza foglie e fiori mossi dal vento: per i salti
  let u = null; return { T, al, ms, muro, duro, luce: s => { const k = Math.round(s / 6) * 6; if (k !== u) { u = k; acc(k, vis); } }, nome: i => B.nome(ms[T.m[i]]) };
}
const msDi = (t, p, s) => p === t.main ? s : p.s0 + (p.s1 - p.s0) * s / p.len;
function misura(q) {
  const { t } = q, G = prepara(q), F = Scia.newFrame(), out = []; for (const p of t.paths) {
    const n = Math.ceil(p.len / PASSO), C = Array.from({ length: 8 }, () => new Array(n).fill(LIB)); for (let c = 0; c < n; c++) {
      const m = new Array(8).fill(1e3); for (let e = 0; e < 4; e++) { const s = Math.min(p.len - .1, (c + (e + .5) / 4) * PASSO); p.at(s, F); G.luce(msDi(t, p, s)); const rail = p.kind === 'rail', hw = rail ? 6 : p.hwAt(s), P = F.p, fly = p.zoneAt(s, 'glide') || p.zoneAt(s, 'drop'), py = x => rail ? 0 : p.pipeY(s, x);
        const su = (x, fil = G.muro) => { const h0 = py(x) + 1.3, r = G.al.raggio(P.x + F.r.x * x + F.u.x * h0, P.y + F.r.y * x + F.u.y * h0, P.z + F.r.z * x + F.u.z * h0, F.u.x, F.u.y, F.u.z, 30, fil); return r ? r.t + h0 : 1e3; }, lato = (h, sd) => { const r = G.al.raggio(P.x + F.u.x * h, P.y + F.u.y * h, P.z + F.u.z * h, F.r.x * sd, F.r.y * sd, F.r.z * sd, hw + 4, G.muro); return r ? r.t : 1e3; };
        const t0 = Math.min(su(0), su(hw * .18), su(-hw * .18), su(hw * .36), su(-hw * .36)); m[4] = Math.min(m[4], t0); for (const f of [0, .18, -.18, .36, -.36]) m[6] = Math.min(m[6], su(hw * f, G.duro)); const B0 = fly ? [1.5, 3, 5, 8] : [1.4, 2.2, 3.2, 4.4], B1 = fly ? [11, 15, 19, 24, 28] : [6, 8, 10.5, 13.5];
        for (const sd of [-1, 1]) { const k = sd > 0 ? 1 : 0; for (const h of B0) if (h < t0 - .3) m[k] = Math.min(m[k], lato(h, sd)); for (const h of B1) if (h < t0 - .3) m[k + 2] = Math.min(m[k + 2], lato(h, sd)); }
        for (const f of [.55, .75, .92]) for (const sd of [-1, 1]) { const x = sd * f * (hw - 1); if (Math.abs(x) < m[sd > 0 ? 1 : 0] - .4) { m[5] = Math.min(m[5], su(x)); m[7] = Math.min(m[7], su(x, G.duro)); } } }
      for (let k = 0; k < 8; k++) if (m[k] < 1e3) C[k][c] = Math.max(0, Math.min(LIB - 1, Math.floor(m[k] / (k < 4 ? QL : QT)))); } out.push([+p.len.toFixed(1), ...C.map(rle)]); }
  distanze(q, G, out); return out;
}
/* seconda passata: con la camera già ristretta dalle altre colonne, quanto è libera la linea fra il rider e la camera (dietro e davanti)? */
function distanze(q, G, out) {
  const { t } = q, old = global.SPAZIO, F = Scia.newFrame(), H = Scia.newFrame(), LB = {}, a = new THREE.Vector3(), b = new THREE.Vector3(); global.SPAZIO = { v: 2, passo: PASSO, ql: QL, qt: QT, mappe: { [t.def.id]: out } }; const lib = B.$('leggiSpazio')(t); global.SPAZIO = old;
  t.paths.forEach((p, j) => { const n = Math.ceil(p.len / PASSO), C = [new Array(n).fill(LIB), new Array(n).fill(LIB)], rail = p.kind === 'rail'; for (let c = 0; c < n; c++) for (let e = 0; e < 3; e++) { const s = Math.min(p.len - .1, (c + (e + .5) / 3) * PASSO), hw = rail ? 0 : p.hwAt(s) - 1.5; if (p.zoneAt(s, 'glide') || p.zoneAt(s, 'drop')) continue; G.luce(msDi(t, p, s));
    for (const [k, ds] of [[0, -5], [0, -7.5], [0, -10], [1, 5.6], [1, 8]]) for (const f of rail ? [0] : [-.8, -.4, 0, .4, .8]) { const x = f * hw; p.at(s, F); a.copy(F.p).addScaledVector(F.r, x).addScaledVector(F.u, 1.4 + p.pipeY(s, x)); if (!lib(p, s + ds, LB)) continue; p.at(s + ds, H); const cx = Math.max(-LB.l0 + 1, Math.min(LB.r0 - 1, x * .93)), ch = Math.max(.9, Math.min(Math.min(LB.t0, LB.t1) - .8, k ? 2.3 : 3)); b.copy(H.p).addScaledVector(H.r, cx).addScaledVector(H.u, ch).sub(a); const l = b.length(); b.multiplyScalar(1 / l); const r = G.al.raggio(a.x, a.y, a.z, b.x, b.y, b.z, l + .4, G.muro); if (r) C[k][c] = Math.min(C[k][c], Math.max(3, Math.floor((r.t - .5) / QL))); } }
    out[j].push(...C.map(rle)); });
}
module.exports = { prepara, misura, msDi };
if (require.main === module) {
  let S = { v: 2, passo: PASSO, ql: QL, qt: QT, mappe: {} }; const ids = B.ids(process.argv.slice(2)), tutte = ids.length === B.TUTTE.length; if (!tutte && fs.existsSync(OUT)) { global.SPAZIO = null; new Function(fs.readFileSync(OUT, 'utf8'))(); if (global.SPAZIO && SPAZIO.v === S.v) S = SPAZIO; }
  for (const id of ids) { const a = Date.now(); let q; try { q = B.mappa(id); } catch (e) { console.log(id, 'NON SI COSTRUISCE:', e.message); continue; } S.mappe[id] = misura(q); console.log(id.padEnd(9), q.t.paths.length, 'strade,', JSON.stringify(S.mappe[id]).length, 'byte,', Date.now() - a, 'ms'); }
  const js = '/* generato da tools/spazio.js: spazio libero attorno alla strada. Non modificare a mano */\nwindow.SPAZIO=' + JSON.stringify(S) + ';\n'; fs.writeFileSync(OUT, js); console.log(OUT, (js.length / 1024).toFixed(1), 'KB');
}
