/* Scia: gli hoverboard. Statistiche 1..10, somma 30 per tutti. Ogni tavola ha sagoma, luci, assetto acqua e ali proprie.
   Forme costruite con il costruttore di rider.js (RB): -z è la prua, y in su, i piedi stanno a z -.36 e +.40, piano a y .055.
   c: [principale, seconda, scura, luce]. wing: cerniere x0<x1<x2, fold 'z' (a soffietto) o 'y' (a ventaglio come un uccello). */
const BOARDS = [
  { id: 'saetta', name: 'Saetta', desc: 'Un cuneo d’aria. Sul dritto non la riprendi.', st: { top: 8, acc: 6, man: 6, air: 5, wat: 5 }, c: [0xff4a2e, 0xfff0dc, 0x2b2036, 0x35f0d8] },
  { id: 'marea', name: 'Marea', desc: 'Nata surf: sull’acqua è a casa sua.', st: { top: 6, acc: 5, man: 6, air: 5, wat: 8 }, c: [0x18b8c4, 0xfff6e6, 0x14506b, 0xffd23f] },
  { id: 'costole', name: 'Costole', desc: 'Solo telaio, zero peso. Schizza via da ferma.', st: { top: 6, acc: 8, man: 7, air: 5, wat: 4 }, c: [0xf1ead8, 0x8f5bff, 0x2a2438, 0xb7ff4a] },
  { id: 'domenica', name: 'Domenica', desc: 'Legno, cromo e doppia ala. Va bene ovunque.', st: { top: 7, acc: 5, man: 6, air: 6, wat: 6 }, c: [0xb5642c, 0xf6e6c6, 0x4a2a1c, 0x5fd0ff] },
  { id: 'prisma', name: 'Prisma', desc: 'Cristallo vivo: veloce e nervoso in curva.', st: { top: 7, acc: 7, man: 4, air: 7, wat: 5 }, c: [0xb48cff, 0xf6e8ff, 0x3a2370, 0xff6fd8] },
  { id: 'gemella', name: 'Gemella', desc: 'Due scafi, una gran velocità. Lenta a partire.', st: { top: 8, acc: 4, man: 5, air: 5, wat: 8 }, c: [0xff8a1f, 0xf4f7fa, 0x1d3354, 0x3fe0ff] },
  { id: 'squama', name: 'Squama', desc: 'Drago da compagnia. Appena può, vola.', st: { top: 6, acc: 6, man: 5, air: 8, wat: 5 }, c: [0x1f9a5a, 0xffc93a, 0x173a35, 0xff7a2a] },
  { id: 'gru', name: 'Gru', desc: 'Carta piegata mille volte. Teme solo l’acqua.', st: { top: 5, acc: 7, man: 7, air: 8, wat: 3 }, c: [0xfdf8ee, 0xe8364a, 0x4a3340, 0xffb347] },
  { id: 'manta', name: 'Manta', desc: 'Scivola tra le curve senza farsi sentire.', st: { top: 5, acc: 6, man: 7, air: 6, wat: 6 }, c: [0x28348f, 0xbfe9ff, 0x141a48, 0x37f5c0] },
  { id: 'rottame', name: 'Rottame', desc: 'Tenuta insieme da bulloni e testardaggine.', st: { top: 7, acc: 8, man: 4, air: 5, wat: 6 }, c: [0xf2b81f, 0x9fb2b8, 0x3b3532, 0xff5a2a] }];
BOARDS.by = id => BOARDS.find(b => b.id === id) || BOARDS[0];
BOARDS.valid = id => BOARDS.some(b => b.id === id);

const BOARD_KIT = (() => {
const T3 = THREE, W0 = 29, GR = 35; // ossa: ali 29-31 sinistra 32-34 destra, assetto acqua 35-36
const BIND = {
  saetta: { x: [.2, .72, 1.3], y: .0, z: .25, fold: 'z', eng: [.15, .12, .86, .062], gear: 'foil', dih: .1 },
  marea: { x: [.22, .85, 1.45], y: .02, z: .05, fold: 'y', eng: [.13, .02, .98, .05], gear: 'fins', dih: .22 },
  costole: { x: [.18, .8, 1.35], y: .04, z: -.05, fold: 'y', eng: [.12, .1, .84, .07], gear: 'foil', dih: .2 },
  domenica: { x: [.24, .85, 1.4], y: .06, z: -.1, fold: 'z', eng: [.17, .13, .9, .082], gear: 'floats', dih: .06 },
  prisma: { x: [.24, .8, 1.35], y: .04, z: .15, fold: 'y', eng: [.14, .1, .84, .06], gear: 'fins', dih: .16 },
  gemella: { x: [.36, .92, 1.45], y: .06, z: .1, fold: 'z', eng: [.29, .1, .92, .07], gear: 'floats', dih: .05 },
  squama: { x: [.24, .78, 1.3], y: .06, z: -.1, fold: 'y', eng: [.16, .1, .84, .066], gear: 'fins', dih: .26 },
  gru: { x: [.2, .8, 1.35], y: .05, z: 0, fold: 'y', eng: [.13, .08, .86, .045], gear: 'floats', dih: .3 },
  manta: { x: [.4, .9, 1.4], y: .0, z: .0, fold: 'y', eng: [.18, .06, .8, .055], gear: 'fins', dih: .16 },
  rottame: { x: [.3, .85, 1.35], y: .04, z: .05, fold: 'z', eng: [.2, .17, .82, .09], gear: 'floats', dih: .08 } };

function geo(b, id, catm, bind) {
  const bd = BOARDS.by(id), B = BIND[bd.id], [A, W, D, G] = bd.c, V = T3.Vector3; b.k = 1; b.oy = 0;
  const Sp = (r, a = 10, c = 7) => new T3.SphereGeometry(r, a, c), To = (r, t, a = 5, n = 14, l = 6.2832) => new T3.TorusGeometry(r, t, a, n, l), Cy = (r, r2, h, n = 12) => new T3.CylinderGeometry(r, r2, h, n), Bx = (x, y, z) => new T3.BoxGeometry(x, y, z);
  const buv = o => (x, y, z) => [(o + 4 + 152 * clamp(.5 + x / .78, 0, 1)) / 1024, 1 - clamp((z + 1.3) / 2.5, .004, .996)], gm = new Map([[G, .95]]);
  const SEC = [[-.8, .058], [-.4, .044], [0, .04], [.4, .044], [.8, .058], [.96, .036], [1, .008], [.93, -.03], [.66, -.062], [0, -.072], [-.66, -.062], [-.93, -.03], [-1, .008], [-.96, .036]];
  const FLAT = [[-.92, .05], [-.4, .05], [0, .05], [.4, .05], [.92, .05], [1, .03], [1, .0], [.8, -.04], [.5, -.055], [0, -.06], [-.5, -.055], [-.8, -.04], [-1, .0], [-1, .03]];
  const deck = (BP, n, o = {}) => { const sec = catm(BP, n).map((e, i) => [e[0], Math.max(.012, e[1]), [.22, .6, .86][Math.min(i, n - i)] || 1, o.x || 0, e[2]]); b.loft(sec, 0, A, { ax: 'z', sec: o.flat ? FLAT : SEC, w: 0, spec: o.spec ?? .55, gl: gm, hj: j => j < 4 ? 1 : 0, tex: (i, j) => o.notex ? null : j < 4 ? buv(0) : j > 7 && j < 10 ? buv(160) : null, col: o.col || ((i, j) => j === 4 || j === 13 ? W : j === 6 || j === 11 ? G : j === 5 || j === 12 ? A : D), ...(o.hard ? { hard: sec.map((_, i) => i) } : {}) }); };
  const pads = (r = .16, zs = [-.55, .5], x = 0) => { for (const z of zs) b.add(Cy(r, r * .8, .05, 12), D, { t: [x, -.085, z], spec: .5 }).add(Cy(r * .62, r * .62, .02, 10), G, { t: [x, -.112, z], glow: 1.3, out: 0 }).add(To(r * 1.02, .014, 3, 14), G, { r: [1.571, 0, 0], t: [x, -.14, z], glow: 1.3, out: 0 }); };
  const fin = (x, y, z, h, l, col, rz, sw = .16, gl = 0, w = 0) => b.loft([[0, .016, l / 2, 0, 0], [h * .5, .013, l * .4, 0, sw * .5], [h, .006, l * .22, 0, sw]], 6, col, { t: [x, y, z], r: [0, 0, rz], glow: gl, spec: .4, w });
  /* solido sfaccettato: tutte le normali piatte */
  const shard = (S, n, col, o = {}) => b.loft(S, n, col, { hard: S.map((_, i) => i), hj: j => j, spec: .9, ...o });
  const poly = (P, col, o = {}) => { const g = new T3.BufferGeometry(), v = []; for (const f of P) for (let i = 1; i < f.length - 1; i++) v.push(...f[0], ...f[i], ...f[i + 1]); g.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T3.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); b.add(g, col, o); };
  /* ala: sezioni [x, quota, centro z, corda/2, spessore] lungo l'apertura, dal lato s */
  const slab = (s, S, col, o = {}) => b.loft(S.map(e => [e[0], e[4], e[3], -s * e[1], e[2]]), o.n || 8, col, { r: [0, 0, -s * 1.5708], spec: .4, ...o });
  const tube = (p, q, r, col, o = {}) => { const a = new V(...p), d = new V(...q).sub(a), l = d.length(), e = new T3.Euler().setFromQuaternion(new T3.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize()), 'ZYX'); b.loft([[0, r, r], [l, r * (o.tp ?? 1), r * (o.tp ?? 1)]], o.n || 6, col, { r: [e.x, e.y, e.z], t: p, spec: .4, cap: [0, 1], ...o }); };
  const engines = (o = {}) => { const [tx, ty, tz, tr] = B.eng; for (const s of [0, 1]) { const k = s ? 1 : -1, t = [k * tx, ty, tz];
    if (!o.bare) { b.loft([[-.3, tr * .25, tr * .25, 0, -tr * .3], [-.22, tr * .8, tr * .8, 0, -tr * .1], [-.05, tr * 1.08, tr * 1.08], [.06, tr * 1.2, tr * 1.2], [.11, tr * 1.2, tr * 1.2], [.12, tr, tr], [.2, tr * .86, tr * .86], [.17, tr * .7, tr * .7]], 9, o.col || A, { ax: 'z', w: 0, t, spec: .6, gl: gm, col: i => i < 1 ? D : i < 3 ? (o.col || A) : i === 3 ? G : D, hard: [3, 5] }); b.add(Bx(.05, .06, .2), D, { t: [k * tx, ty * .5, tz - .05] }); }
    b.add(new T3.CircleGeometry(tr * .74, 10), 0xffffff, { t: [t[0], t[1], tz + .185], glow: 1.4, out: 0 });
    for (const [r, l, c, f] of [[1, 1, G, .6], [.6, .62, 0xffffff, .9]]) { const g = new T3.CylinderGeometry(tr * .82 * r, tr * .12 * r, l, 8, 2, true); g.translate(0, -l / 2, 0); g.rotateX(-1.5708); b.add(g, c, { w: 27 + s, t: [k * tx, ty, tz + .2], glow: 1.2, fl: f, out: 0 }); }
    bind[27 + s].set(k * tx, ty, tz + .2); } };
  const wb = s => s < 0 ? W0 : W0 + 3, [x0, x1, x2] = B.x, sst = (a, c, x) => { x = clamp((x - a) / (c - a), 0, 1); return x * x * (3 - 2 * x); };
  const soft = s => x => { x = Math.abs(x); const o = wb(s), t1 = sst(x1 - .14, x1 + .14, x), t2 = sst(x2 - .14, x2 + .14, x); return t2 > 0 ? [o + 1, 1 - t2, o + 2, t2] : [o, 1 - t1, o + 1, t1]; };
  for (const s of [-1, 1]) { const o = wb(s), d = B.dih; bind[o].set(s * x0, B.y, B.z); bind[o + 1].set(s * x1, B.y + (x1 - x0) * d, B.z); bind[o + 2].set(s * x2, B.y + (x2 - x0) * d, B.z); bind[GR + (s > 0 ? 1 : 0)].set(s * .2, -.06, 0); }
  const Y = x => B.y + (x - x0) * B.dih, hinge = (s, i, r, l, col = D) => b.add(Cy(r, r, l, 8), col, { w: wb(s) + i, spec: .6, r: [1.5708, 0, 0], t: [s * B.x[i], Y(B.x[i]), B.z] });

  ({
    saetta() {
      deck([[-1.36, .02, .1], [-1.2, .09, .065], [-.85, .18, .02], [-.4, .245, 0], [.1, .255, 0], [.55, .24, 0], [.85, .27, .03], [1.02, .2, .07]], 15, { flat: 1 }); pads(.14); engines();
      for (const k of [-1, 1]) { fin(k * .25, .03, .8, .26, .34, W, -k * .5, .24); fin(k * .235, .05, .84, .16, .18, G, -k * .5, .2, .7); fin(k * .17, .02, -.78, .2, .2, W, -k * 1.25, .16); }
      for (const s of [-1, 1]) { const o = wb(s); // ala a delta spezzata con bordo di luce
        slab(s, [[x0 - .06, Y(x0), .2, .3, .03], [x1 - .015, Y(x1), .34, .24, .024]], A, { w: o }); slab(s, [[x1 + .015, Y(x1), .34, .24, .024], [x2 - .015, Y(x2), .55, .17, .018]], W, { w: o + 1 }); slab(s, [[x2 + .015, Y(x2), .55, .17, .018], [1.85, Y(1.85), .84, .05, .008]], A, { w: o + 2 });
        slab(s, [[x0, Y(x0) , .5, .022, .02], [x1 - .015, Y(x1), .58, .022, .018]], G, { w: o, glow: 1, n: 4 }); slab(s, [[x1 + .015, Y(x1), .58, .022, .018], [x2 - .015, Y(x2), .72, .02, .016]], G, { w: o + 1, glow: 1, n: 4 }); fin(s * 1.84, Y(1.84), .84, .26, .22, G, -s * .2, .16, .6, o + 2); hinge(s, 1, .035, .3); hinge(s, 2, .028, .2); }
    },
    marea() {
      deck([[-1.42, .05, .24], [-1.32, .15, .17], [-1.05, .25, .07], [-.6, .315, .01], [-.1, .33, 0], [.4, .3, 0], [.85, .2, .02], [1.12, .07, .08]], 17, { spec: .9, col: (i, j) => j === 4 || j === 13 ? W : j === 6 || j === 11 ? G : j === 5 || j === 12 ? A : W }); pads(.15); engines({ col: W });
      fin(0, -.05, .92, -.22, .24, A, 0, .12); for (const k of [-1, 1]) fin(k * .17, -.05, .72, -.17, .2, G, k * .3, .1);
      for (const s of [-1, 1]) { const w = soft(s); // vela gonfia con stecche
        const S = [], n = 6; for (let i = 0; i <= n; i++) { const u = i / n, x = x0 - .05 + u * 1.75, c = .5 * Math.sqrt(Math.max(.004, 1 - u * u * .98)); S.push([x, Y(x) + Math.sin(u * 3.14) * .1, -.08 + c + u * .16, c, .014]); }
        slab(s, S, W, { w, col: i => i % 2 ? 0xff7a5c : W, spec: .1, n: 8 }); tube([s * (x0 - .1), Y(x0), -.1], [s * x1, Y(x1) + .1, -.06], .026, D, { w }); tube([s * x1, Y(x1) + .1, -.06], [s * 1.95, Y(1.95), .1], .024, D, { w, tp: .4 }); 
        for (const u of [.35, .65]) { const x = x0 + u * 1.7; tube([s * x, Y(x) + .11, -.05], [s * (x + .08), Y(x) + .11, .72 - u * .3], .012, G, { w, glow: .5 }); } }
    },
    costole() {
      b.loft([[-1.25, .02, .02, 0, .12], [-1.05, .05, .045, 0, .05], [-.6, .062, .06], [.5, .062, .06], [.95, .05, .05, 0, .02]], 9, A, { ax: 'z', w: 0, spec: .4 }); b.add(Cy(.026, .026, 1.9, 6), G, { r: [1.571, 0, 0], t: [0, -.075, -.1], glow: 1.3, out: 0 });
      for (let i = 0; i < 7; i++) { const z = -.92 + i * .29, w = [.17, .25, .3, .3, .29, .27, .23][i]; for (const k of [-1, 1]) { tube([0, .0, z], [k * w * .62, .05, z - .02], .03, A, { tp: .85, n: 5, cap: [0, 0] }); tube([k * w * .62, .05, z - .02], [k * w, -.02, z + .06], .026, A, { tp: .5, n: 5 }); b.add(Sp(.017, 4, 3), G, { t: [k * w, -.025, z + .065], glow: 1, out: 0 }); } b.add(Sp(.075, 7, 5), W, { t: [0, .0, z], s: [1, .8, .6], spec: .5 }); }
      for (const z of [-.36, .4]) b.loft([[-.045, .18, .15, 0, 0, 3], [.05, .22, .19, 0, 0, 3], [.055, .2, .17, 0, 0, 3]], 12, D, { t: [0, 0, z], spec: .3, col: i => i === 1 ? G : D, gl: gm, w: 0 });
      b.add(Sp(.115, 12, 8), A, { t: [0, .13, -1.14], s: [1, .85, 1.25], spec: .3 }).add(Bx(.1, .05, .1), A, { t: [0, .055, -1.22] }); for (const k of [-1, 1]) b.add(Sp(.034, 8, 6), G, { t: [k * .05, .14, -1.255], glow: 1.3, out: 0 });
      pads(.12); engines({ col: W });
      for (const s of [-1, 1]) { const w = soft(s), R = [s * (x0 - .05), Y(x0), -.12], E = [s * x1, Y(x1) + .06, -.3], F = [s * x2, Y(x2) + .04, -.16], tips = [[1.95, .42], [1.6, .72], [1.1, .82], [.6, .74]].map(e => [s * e[0], Y(e[0]) - .04, e[1]]); // dita d'osso e membrana di luce
        tube(R, E, .036, A, { w }); tube(E, F, .03, A, { w }); tips.forEach((t, i) => tube(i < 1 ? F : E, t, .02, A, { w, tp: .3 })); b.add(Sp(.05, 7, 5), W, { t: E, w }).add(Sp(.042, 7, 5), W, { t: F, w });
        const m = [s * .22, Y(.22), .5]; poly([[E, F, tips[0]], [E, tips[0], tips[1]], [E, tips[1], tips[2]], [E, tips[2], tips[3]], [R, E, tips[3], m]], W, { w, glow: .55, out: 0 }); }
    },
    domenica() {
      deck([[-1.34, .1, .2], [-1.24, .2, .14], [-.95, .28, .04], [-.45, .31, 0], [.05, .315, 0], [.5, .31, 0], [.92, .27, .03], [1.16, .16, .1]], 15, { spec: .8, col: (i, j) => j === 4 || j === 13 ? W : j === 6 || j === 11 ? 0xdfe6ea : j === 5 || j === 12 ? 0xdfe6ea : D }); pads(.17); engines({ col: W });
      b.loft([[-.22, .03, .03], [.22, .03, .03]], 8, 0xe8eef2, { r: [0, 0, 1.571], t: [0, .15, -1.33], spec: 1 }); for (const k of [-1, 1]) { b.add(Cy(.062, .05, .07, 12), 0xe8eef2, { r: [1.571, 0, 0], t: [k * .12, .19, -1.27], spec: 1 }).add(Cy(.05, .05, .02, 12), 0xfff0b0, { r: [1.571, 0, 0], t: [k * .12, .19, -1.315], glow: 1.1, out: .3 }); fin(k * .24, .05, .86, .22, .5, 0xd8452e, -k * .12, .22); b.add(Sp(.034, 8, 6), 0xff4a3a, { t: [k * .285, .18, 1.16], glow: .9 }); }
      for (const s of [-1, 1]) { const o = wb(s), P = [[x0 - .06, x1 - .012, o], [x1 + .012, x2 - .012, o + 1], [x2 + .012, 1.85, o + 2]]; // biplano: due piani di tela, montanti e tiranti
        P.forEach(([a, c, w], i) => { const e = i === 2 ? .2 : .27; for (const [h, z] of [[0, .02], [.36, -.08]]) { if (h && !i) { slab(s, [[a + .3, Y(a) + h, z, .27, .02], [c, Y(c) + h, z, .27, .02]], 0xd8452e, { w, spec: .1 }); } else slab(s, [[a, Y(a) + h, z, .27, .02], [c, Y(c) + h, z, e, .016]], h ? 0xd8452e : W, { w, spec: .1 }); }
          for (const z of [-.2, .16]) tube([s * (c - .05), Y(c), z], [s * (c - .05), Y(c) + .36, z - .08], .014, A, { w, n: 5 }); }); b.add(Cy(.13, .13, .012, 14), 0xd8452e, { w: o + 1, t: [s * (x1 + x2) / 2, Y((x1 + x2) / 2) + .022, .02], out: 0 }); hinge(s, 1, .03, .5); hinge(s, 2, .03, .5); }
    },
    prisma() {
      shard([[-1.34, .012, .01, 0, .1], [-.98, .17, .055, 0, .025], [-.45, .29, .062], [.2, .27, .062], [.7, .33, .06, 0, .01], [1.04, .12, .05, 0, .05]].map((e, i) => i === 2 || i === 3 ? e : e), 6, A, { ax: 'z', w: 0, col: (i, j) => [0xcdb0ff, 0xf6e8ff, 0xcdb0ff, 0x8a5cf0, 0x6a3fd0, 0x8a5cf0][j] });
      b.loft([[-.98, .1, .014], [-.4, .215, .014], [.25, .2, .014], [.72, .23, .014]], 4, D, { ax: 'z', t: [0, .052, 0], w: 0, sec: [[-1, -1], [-1, 1], [0, 1], [1, 1], [1, -1]], hj: j => j, tex: (i, j) => j === 1 || j === 2 ? buv(0) : null });
      for (const [x, y, z, l, r, rx, rz, c] of [[-.2, .02, .74, .34, .07, .9, .5, G], [.2, .02, .74, .34, .07, .9, -.5, G], [0, .04, .88, .4, .075, .75, 0, 0xf6e8ff], [-.13, .0, -.95, .2, .05, -1.1, .5, G], [.13, .0, -.95, .2, .05, -1.1, -.5, G], [-.27, 0, .1, .14, .045, .5, 1.3, 0xcdb0ff], [.27, 0, .1, .14, .045, .5, -1.3, 0xcdb0ff]]) shard([[0, r * .7, r * .7], [l * .6, r, r], [l, .004, .004]], 5, c, { t: [x, y, z], r: [rx, 0, rz], glow: c === G ? .55 : .1, w: 0 });
      pads(.13); engines({ bare: 1 });
      for (const s of [-1, 1]) { const o = wb(s); // schegge sospese, una fila di luce le tiene insieme
        [[.42, .3, .42, 0], [.62, .5, .16, 0], [.92, .62, .34, 1], [1.16, .5, .1, 1], [1.46, .5, .4, 2], [1.72, .34, .2, 2]].forEach(([x, l, z, q], i) => shard([[-l * .35, .004, .004], [0, .026, .1], [l * .25, .024, .085], [l, .003, .003]], 6, i % 2 ? G : 0xe6d6ff, { t: [s * x, Y(x) + (i % 2 ? .03 : 0), z - .1], r: [1.571 + .0, 0, 0], w: o + q, glow: i % 2 ? .5 : .15 }));
        [0, 1, 2].forEach(q => { const a = q ? B.x[q] : x0 - .06, c = [x1, x2, 1.85][q]; tube([s * a, Y(a), .1], [s * c, Y(c), .14], .016, G, { w: o + q, glow: 1, n: 5 }); }); }
    },
    gemella() {
      for (const k of [-1, 1]) { b.loft([[-1.34, .012, .02, 0, .15], [-1.12, .06, .07, 0, .06], [-.7, .098, .088, 0, .0], [.4, .1, .09], [.85, .092, .085, 0, .02], [1.02, .06, .06, 0, .04]], 12, A, { ax: 'z', w: 0, t: [k * .3, 0, 0], spec: .8, col: (i, j) => j > 0 && j < 5 ? A : j > 6 && j < 11 ? D : W }); b.add(Bx(.012, .022, 1.3), G, { t: [k * .405, .01, -.1], glow: 1.1, out: 0 }); fin(k * .3, .07, .86, .24, .3, W, -k * .1, .16); }
      b.loft([[-.72, .22, .02], [.78, .22, .02]], 4, D, { ax: 'z', t: [0, .033, 0], w: 0, sec: [[-1, -1], [-1, 1], [0, 1], [1, 1], [1, -1]], hj: j => j, tex: (i, j) => j === 1 || j === 2 ? buv(0) : null });
      tube([-.3, .08, -.86], [.3, .08, -.86], .03, W); tube([-.3, .07, .82], [.3, .07, .82], .035, W); pads(.095, [-.62, .45], -.3); pads(.095, [-.62, .45], .3); engines({ col: W });
      for (const s of [-1, 1]) { const o = wb(s), P = [[x0 - .05, x1 - .015, o], [x1 + .015, x2 - .015, o + 1], [x2 + .015, 1.85, o + 2]]; // tre lame sfalsate come persiane
        P.forEach(([a, c, w], i) => [[-.2, .13], [.06, .12], [.3, .1]].forEach(([z, ch], q) => slab(s, [[a, Y(a) + q * .035, z + i * .03, ch, .017], [c, Y(c) + q * .035, z + i * .03 + .03, ch * .94, .015]], q === 1 ? A : W, { w, n: 6 }))); fin(s * 1.84, Y(1.84) - .1, .12, .42, .62, A, 0, .1, 0, o + 2); hinge(s, 1, .03, .7); hinge(s, 2, .03, .66); }
    },
    squama() {
      deck([[-1.16, .1, .1], [-1.02, .16, .06], [-.7, .25, .01], [-.35, .3, 0], [.1, .3, 0], [.5, .28, 0], [.85, .2, .05], [1.1, .08, .14]], 14, { spec: .4 }); pads(.15); engines({ col: W });
      for (let i = 0; i < 8; i++) for (const k of [-1, 1]) { const z = -.86 + i * .235, w = [.21, .26, .295, .3, .3, .29, .25, .19][i]; b.loft([[0, .05, .1], [.09, .04, .085, 0, .05], [.17, .004, .01, 0, .13]], 6, i % 2 ? A : 0x2fbf6e, { t: [k * w * .94, .03, z], r: [0, 0, -k * 1.25], spec: .8, w: 0 }); }
      b.loft([[-.3, .06, .035, 0, -.02], [-.24, .1, .07], [-.08, .115, .095, 0, .02], [.08, .14, .09, 0, .01], [.2, .11, .06]], 10, A, { ax: 'z', w: 0, t: [0, .13, -1.18], spec: .5 }); // testa di drago
      for (const k of [-1, 1]) { b.add(Sp(.034, 8, 6), W, { t: [k * .09, .2, -1.2], glow: 1 }).loft([[0, .035, .035], [.12, .025, .025, 0, .04], [.26, .003, .003, 0, .14]], 6, W, { t: [k * .08, .2, -1.08], r: [.9, 0, -k * .4], w: 0 }).add(Sp(.02, 6, 5), D, { t: [k * .04, .15, -1.47] }); fin(k * .11, .1, -1.0, .13, .14, G, -k * 1.0, .1); }
      for (let i = 0; i < 3; i++) fin(0, .06 + i * .03, .8 + i * .13, .15 - i * .025, .13, W, 0, .1); b.loft([[0, .09, .03], [.14, .11, .03, 0, .0], [.26, .004, .004]], 4, G, { r: [1.571, 0, 0], t: [0, .15, 1.08], w: 0 });
      for (const s of [-1, 1]) { const w = soft(s), R = [s * (x0 - .05), Y(x0), -.14], E = [s * x1, Y(x1) + .1, -.36], F = [s * x2, Y(x2) + .08, -.22], tips = [[1.95, .36], [1.62, .66], [1.15, .8], [.62, .74]].map(e => [s * e[0], Y(e[0]) - .03, e[1]]), mid = (p, q, d) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + .02, (p[2] + q[2]) / 2 - d];
        tube(R, E, .05, A, { w, tp: .75 }); tube(E, F, .038, A, { w, tp: .7 }); tips.forEach((t, i) => tube(i < 1 ? F : E, t, .022, A, { w, tp: .3 })); b.loft([[0, .03, .03], [.16, .003, .003, 0, -.06]], 6, W, { t: E, r: [-.6, 0, 0], w });
        const m = [s * .24, Y(.24), .5], c = tips.map((t, i) => i < 3 ? mid(t, tips[i + 1], .13) : mid(t, m, .1)); poly([[E, F, tips[0], c[0], tips[1]], [E, tips[1], c[1], tips[2]], [E, tips[2], c[2], tips[3]], [R, E, tips[3], c[3], m]], 0xff9a3a, { w }); }
    },
    gru() {
      const F = (P, c) => poly(P, c, { w: 0 }), n = [0, .3, -1.42], c1 = [0, .1, -1.0], l = k => [k * .3, .05, -.3], r = k => [k * .27, .05, .55], t = [0, .07, .78], tl = [0, .34, 1.36], k0 = [0, -.12, -.3], k1 = [0, -.1, .55];
      for (const k of [-1, 1]) { F([[c1, l(k), k0]], 0xe6dccb); F([[l(k), r(k), k1, k0]], k > 0 ? 0xd8ccba : 0xefe6d6); F([[r(k), t, k1]], 0xe6dccb); F([[t, tl, r(k)]], W); F([[tl, t, [k * .0, -.02, .8]]], A); F([[[k * .09, .12, -1.02], [k * .16, .05, -.75], [0, .03, -.7]]], W); }
      b.loft([[-1.0, .02, .012, 0, .04], [-.3, .3, .012], [.55, .27, .012], [.8, .03, .012, 0, .01]], 4, A, { ax: 'z', w: 0, t: [0, .044, 0], sec: [[-1, -1], [-1, 1], [0, 1], [1, 1], [1, -1]], hj: j => j, tex: (i, j) => j === 1 || j === 2 ? buv(0) : null, spec: .05 });
      for (const k of [-1, 1]) { F([[[0, .42, -1.3], [k * .07, .3, -1.24], [0, .3, -1.42]], [[0, .42, -1.3], [0, .3, -1.12], [k * .07, .3, -1.24]]], k > 0 ? A : 0xefe6d6); F([[[k * .07, .3, -1.24], [0, .3, -1.12], [k * .1, .1, -.92]], [[0, .3, -1.42], [k * .07, .3, -1.24], [k * .1, .1, -.92], [0, .06, -1.08]]], k > 0 ? 0xefe6d6 : 0xe0d5c4); F([[[0, .37, -1.37], [k * .05, .31, -1.33], [0, .24, -1.68]]], W); F([[[k * .05, .31, -1.33], [0, .29, -1.42], [0, .24, -1.68]]], 0xb8283a); b.add(Sp(.016, 6, 4), D, { t: [k * .045, .345, -1.3], out: 0 }); } pads(.11); engines({ col: W });
      for (const s of [-1, 1]) { const o = wb(s), q = (x, z, d = 0) => [s * x, Y(x) + d, z]; // triangoli di carta piegata, dritto e rovescio
        poly([[q(.16, -.3), q(x1, -.42, .07), q(x1, .3, .0)], [q(.16, -.3), q(x1, .3), q(.18, .55)]], A, { w: o }); poly([[q(.17, -.28, -.02), q(x1, .28, -.03), q(.19, .53, -.02)]], W, { w: o });
        poly([[q(x1, -.42, .07), q(x2, -.2, .1), q(x1, .3)], [q(x1, .3), q(x2, -.2, .1), q(x2, .42, .0)]], 0xefe4d2, { w: o + 1 }); poly([[q(x1, .31, -.01), q(x2, .43, -.01), q(1.05, .62, -.02)]], W, { w: o + 1 });
        poly([[q(x2, -.2, .1), q(2.0, .42, .02), q(x2, .42)]], A, { w: o + 2 }); poly([[q(x2, .42), q(2.0, .42, .02), q(1.55, .66, -.03)]], W, { w: o + 2 }); }
    },
    manta() {
      deck([[-1.05, .13, .03], [-.95, .24, .02], [-.7, .36, .0], [-.3, .5, -.005], [.1, .47, 0], [.5, .32, .01], [.8, .2, .02], [1.0, .08, .04]], 15, { spec: .8, col: (i, j) => j === 4 || j === 13 ? A : j === 6 || j === 11 ? G : j === 5 || j === 12 ? A : W });
      for (const k of [-1, 1]) { b.loft([[0, .05, .035], [.16, .04, .03, k * -.02], [.3, .012, .012, k * -.07]], 7, A, { r: [-1.571, 0, 0], t: [k * .16, .03, -.95], w: 0, spec: .6 }).add(Sp(.05, 9, 7), W, { t: [k * .29, .06, -.72], glow: .2 }).add(Sp(.03, 7, 5), G, { t: [k * .31, .075, -.755], glow: 1.2, out: 0 }); for (let i = 0; i < 4; i++) b.add(Sp(.02 + i * .003, 6, 4), G, { t: [k * (.43 - i * .045), .052, -.32 + i * .24], s: [1, .4, 1], glow: 1.2, out: 0 }); fin(k * .16, .04, .72, .16, .22, A, -k * .5, .16); }
      b.loft([[.9, .05, .04, 0, .04], [1.3, .022, .022, 0, .09], [1.75, .004, .004, 0, .2]], 6, A, { ax: 'z', w: 0 }); b.add(Sp(.03, 6, 5), G, { t: [0, .2, 1.75], glow: 1.3, out: 0 }); pads(.17); engines({ bare: 1 });
      for (const s of [-1, 1]) { const w = soft(s), S = [], n = 7; for (let i = 0; i <= n; i++) { const u = i / n, x = .3 + u * 1.65; S.push([x, Y(Math.max(x0, x)) + u * u * .08, -.12 + u * u * .6, .52 * (1 - u) ** .75 + .012, .034 * (1 - u) + .008]); } slab(s, S, A, { w, n: 10, spec: .7, col: (i, j) => (s > 0 ? j < 5 : j >= 5) ? (s > 0 ? A : A) : W });
        for (let i = 0; i < 5; i++) { const x = .55 + i * .27; b.add(Sp(.034 - i * .004, 6, 4), G, { w, t: [s * x, Y(x) + .035 + (i / 5) ** 2 * .07, -.1 + (i / 5) ** 2 * .5], s: [1, .4, 1], glow: 1.2, out: 0 }); } }
    },
    rottame() {
      deck([[-1.1, .24, .12], [-1.02, .29, .09], [-.75, .33, .02], [-.35, .33, 0], [.1, .32, 0], [.5, .33, 0], [.82, .33, .02], [.98, .28, .05]], 10, { flat: 1, spec: .25, col: (i, j) => j === 4 || j === 13 ? D : j === 6 || j === 11 ? W : j === 5 || j === 12 ? (i % 4 < 2 ? A : 0xb8562e) : D }); pads(.18); engines({ col: W });
      b.loft([[-.36, .06, .055, 0, 0, 4], [.36, .06, .055, 0, 0, 4]], 8, W, { r: [0, 0, 1.571], t: [0, .12, -1.12], spec: .7, w: 0 }).add(Bx(.26, .11, .02), 0xf4f1e6, { t: [.02, .13, -1.19], r: [0, 0, .06] }).add(Cy(.055, .045, .06, 10), 0xfff0b0, { r: [1.571, 0, 0], t: [-.24, .22, -1.1], glow: .9 });
      for (const [k, h, z] of [[1, .42, .62], [1, .32, .74]]) { tube([k * .33, .05, z], [k * .37, h, z + .08], .035, W); tube([k * .37, h, z + .08], [k * .39, h + .07, z + .2], .04, D); b.add(Sp(.03, 6, 5), G, { t: [k * .392, h + .075, z + .21], glow: 1.1, out: 0 }); }
      b.add(To(.11, .03, 4, 8), 0xb8562e, { t: [-.34, .06, .1], r: [0, 1.571, 0] }).add(Cy(.12, .12, .03, 8), W, { t: [-.35, .05, -.62], r: [0, 0, 1.571], spec: .6 }); for (let i = 0; i < 4; i++) b.add(To(.05, .012, 4, 8), D, { t: [-.35, .1 + i * .035, .72], r: [1.571, 0, 0] }); b.add(Sp(.055, 8, 6), 0xd83a2e, { t: [-.35, .27, .72], spec: .8 });
      for (const s of [-1, 1]) { const o = wb(s); // lamiera ondulata, cartello, pala: niente è uguale
        const cor = (a, c, z, ch, col, w) => { for (let i = 0; i < 4; i++) slab(s, [[a, Y(a) + (i % 2) * .025, z + (i - 1.5) * ch * .5, ch * .3, .016], [c, Y(c) + (i % 2) * .025, z + (i - 1.5) * ch * .5, ch * .3, .016]], i % 2 ? col : 0x7d9096, { w, n: 5 }); };
        if (s < 0) { cor(x0 - .05, x1 - .02, .05, .3, W, o); slab(s, [[x1 + .02, Y(x1), .05, .3, .02], [x2 - .02, Y(x2), .05, .3, .02]], 0xd83a2e, { w: o + 1 }); slab(s, [[x1 + .1, Y(x1) + .012, .05, .07, .02], [x2 - .1, Y(x2) + .012, .05, .07, .02]], 0xffffff, { w: o + 1, out: 0 }); cor(x2 + .02, 1.8, .06, .24, A, o + 2); }
        else { slab(s, [[x0 - .05, Y(x0), .05, .32, .024], [x1 - .02, Y(x1), .05, .32, .024]], A, { w: o }); for (let i = 0; i < 3; i++) slab(s, [[x0 + .06 + i * .16, Y(x0 + .06 + i * .16) + .012, .05, .31, .02], [x0 + .12 + i * .16, Y(x0 + .12 + i * .16) + .012, .05, .31, .02]], D, { w: o, out: 0, n: 4 }); cor(x1 + .02, x2 - .02, .05, .3, 0xb8562e, o + 1); b.add(Cy(.27, .27, .03, 8), 0x2f7fd0, { w: o + 2, t: [1.6, Y(1.6), .05] }).add(Cy(.24, .24, .034, 8), 0xffffff, { w: o + 2, t: [1.6, Y(1.6), .05], out: 0 }).add(Cy(.2, .2, .038, 8), 0x2f7fd0, { w: o + 2, t: [1.6, Y(1.6), .05], out: 0 }); }
        tube([s * (x0 - .05), Y(x0) - .03, .05], [s * x1, Y(x1) - .03, .05], .025, D, { w: o }); tube([s * x1, Y(x1) - .03, .05], [s * x2, Y(x2) - .03, .05], .022, D, { w: o + 1 }); hinge(s, 1, .045, .5, 0xb8562e); hinge(s, 2, .04, .45, 0xb8562e); }
    }
  })[bd.id]();
  /* assetto acqua: galleggianti, foil o pinne, una coppia che scende e si allarga */
  for (const s of [-1, 1]) { const w = GR + (s > 0 ? 1 : 0), E = .34, C = bd.id === 'marea' ? 0xff7a5c : A;
    if (B.gear === 'floats') { tube([s * .2, -.06, -.3], [s * (E + .12), -.16, -.3], .024, D, { w, n: 5 }); tube([s * .2, -.06, .35], [s * (E + .12), -.16, .35], .024, D, { w, n: 5 }); b.loft([[-.85, .012, .015, 0, .09], [-.62, .06, .055, 0, .02], [.3, .075, .065], [.62, .05, .045, 0, .02]], 8, W, { ax: 'z', w, t: [s * (E + .14), -.18, 0], spec: .7, col: (i, j) => j < 4 ? W : C }).add(Bx(.014, .02, .8), G, { w, t: [s * (E + .22), -.17, -.1], glow: 1.1, out: 0 }); }
    else if (B.gear === 'foil') { for (const z of [-.45, .5]) { tube([s * .16, -.05, z], [s * .34, -.26, z + .05], .024, D, { w, n: 5 }); slab(s, [[.2, -.24, z + .04, .1, .016], [.62, -.25, z + .16, .035, .008]], z < 0 ? W : C, { w, n: 6 }); slab(s, [[.2, -.24, z + .15, .014, .014], [.6, -.25, z + .2, .012, .01]], G, { w, n: 4, glow: 1, out: 0 }); } }
    else { for (const [z, h] of [[-.55, .38], [.08, .48], [.62, .38]]) { b.loft([[0, .024, .17], [h * .6, .018, .12, 0, .1], [h, .006, .035, 0, .24]], 6, z === .1 ? W : C, { t: [s * .22, -.03, z], r: [0, 0, s * (3.1416 - .95)], w, spec: .6 }); } b.add(Bx(.02, .02, 1.2), G, { t: [s * .3, -.05, .1], w, glow: 1.1, out: 0 }); } }
}

/* grafica del piano (0..160) e del fondo (160..320), 512 px di lunghezza, prua in alto */
const cache = {};
function art(id) {
  if (cache[id]) return cache[id]; const bd = BOARDS.by(id), c = cache[id] = document.createElement('canvas'); c.width = 320; c.height = 512; const g = c.getContext('2d'), hx = h => '#' + h.toString(16).padStart(6, '0'), [A, W, D, G] = bd.c.map(hx);
  const R = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); }, P = (k, ...p) => { g.fillStyle = k; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[0], p[1]); g.closePath(); g.fill(); }, C = (k, x, y, r, r2 = r, a = 0) => { g.fillStyle = k; g.beginPath(); g.ellipse(x, y, r, r2, a, 0, 6.3); g.fill(); }, L = (k, w, ...p) => { g.strokeStyle = k; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[0], p[1]); g.stroke(); };
  const T = (s, x, y, z, k, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = k; g.font = `900 italic ${z}px "Arial Black",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 0); g.restore(); }, grip = (y = 130, h = 260) => { g.fillStyle = 'rgba(0,0,0,.2)'; for (let v = y; v < y + h; v += 9) for (let x = 6 + (v / 9 % 2) * 5; x < 160; x += 10) g.fillRect(x, v, 3, 3); };
  g.save(); g.beginPath(); g.rect(0, 0, 160, 512); g.clip();
  ({
    saetta() { R(A, 0, 0, 160, 512); P(W, 80, 0, 160, 190, 160, 250, 80, 60, 0, 250, 0, 190); P(D, 80, 90, 160, 280, 160, 512, 0, 512, 0, 280); P(G, 80, 78, 150, 246, 150, 262, 80, 96, 10, 262, 10, 246); T('01', 80, 440, 62, W); grip(200, 190); },
    marea() { R(W, 0, 0, 160, 512); R('#c98544', 76, 0, 8, 512); for (let i = 0; i < 3; i++) { g.fillStyle = [A, '#ff7a5c', G][i]; g.beginPath(); g.moveTo(0, 512); g.lineTo(0, 360 + i * 42); for (let x = 0; x <= 160; x += 8) g.lineTo(x, 360 + i * 42 + Math.sin(x * .045 + i) * 20 - x * .25); g.lineTo(160, 512); g.fill(); } C('#ff7a5c', 80, 110, 42); C(W, 80, 124, 42); for (let i = 0; i < 4; i++) L(A, 5, 44, 120 + i * 12, 116, 120 + i * 12); g.fillStyle = 'rgba(20,80,107,.12)'; for (let y = 180; y < 350; y += 14) for (let x = 14; x < 150; x += 14) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } },
    costole() { R(D, 0, 0, 160, 512); }, 
    domenica() { for (let i = 0; i < 8; i++) R(['#c98544', '#b5702f', '#d29150', '#a9632a'][i % 4], i * 20, 0, 20, 512); for (let i = 0; i < 46; i++) R('rgba(90,44,16,.4)', (i * 47) % 160, (i * 83) % 512, 2, 44); R(W, 54, 0, 52, 512); R('#d8452e', 62, 0, 10, 512); R('#d8452e', 88, 0, 10, 512); C(W, 80, 256, 52); C('#d8452e', 80, 256, 44); T('7', 77, 262, 66, W); },
    prisma() { R(D, 0, 0, 160, 512); for (let r = 10; r > 0; r--) P(['#5a37b0', '#7a52dc', A, G][r % 4], 80, 256 - r * 42, 80 + r * 13, 256, 80, 256 + r * 42, 80 - r * 13, 256); P(W, 80, 206, 98, 256, 80, 306, 62, 256); },
    gemella() { R(D, 0, 0, 160, 512); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; for (let i = -40; i < 60; i++) { g.beginPath(); g.moveTo(i * 14, 0); g.lineTo(i * 14 + 300, 512); g.moveTo(i * 14, 0); g.lineTo(i * 14 - 300, 512); g.stroke(); } R(A, 0, 236, 160, 60); T('G2', 80, 268, 46, W); },
    squama() { R(A, 0, 0, 160, 512); for (let y = 30; y >= 0; y--) for (let x = -1; x < 6; x++) { const q = x * 32 + (y % 2) * 16, v = y * 18; C('#0f5a3a', q + 8, v + 3, 19, 20); C((x + y) % 5 ? (y % 2 ? '#27ad68' : A) : W, q + 8, v, 17, 18); } g.fillStyle = 'rgba(15,40,35,.35)'; g.fillRect(50, 0, 60, 512); },
    gru() { R(A, 0, 0, 160, 512); P('#efe4d2', 80, 0, 160, 0, 160, 512, 80, 512); P(W, 80, 150, 128, 214, 80, 278, 32, 214); C(A, 80, 214, 20); for (let y = 0; y < 13; y++) for (let x = 0; x < 5; x++) if (y > 7) { g.strokeStyle = 'rgba(232,54,74,.5)'; g.lineWidth = 3; for (const r of [15, 9]) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16, y * 40 - 20, r, 3.14, 6.28); g.stroke(); } } L('rgba(90,60,60,.3)', 2, 80, 0, 80, 512); L('rgba(90,60,60,.25)', 2, 0, 340, 160, 100); L('rgba(90,60,60,.25)', 2, 0, 100, 160, 340); },
    manta() { R(A, 0, 0, 160, 512); P(D, 80, 40, 128, 200, 100, 460, 60, 460, 32, 200); for (let i = 0; i < 7; i++) { const w = 46 - Math.abs(i - 2) * 6; L(G, 5, 80 - w, 170 + i * 38, 80, 186 + i * 38, 80 + w, 170 + i * 38); } for (let i = 0; i < 26; i++) C('#8fc8ff', (i * 61) % 160 < 30 || (i * 61) % 160 > 130 ? (i * 61) % 160 : (i * 61) % 30, (i * 97) % 512, 3 + i % 3 * 2); grip(200, 200); },
    rottame() { R('#8b9ba0', 0, 0, 160, 512); R(A, 0, 0, 160, 150); for (let i = -4; i < 8; i++) P(D, i * 40, 0, i * 40 + 20, 0, i * 40 + 100, 150, i * 40 + 80, 150); R('#b8562e', 0, 150, 92, 130); R('#6f8a72', 92, 150, 68, 190); R('#d8d2c2', 0, 280, 92, 120); R(D, 0, 395, 160, 117); R('#d83a2e', 14, 300, 64, 64); T('!', 46, 334, 58, '#fff'); T('58', 110, 455, 60, A, -.12); g.strokeStyle = '#2a2624'; g.lineWidth = 4; for (const [x, y, w, h] of [[0, 150, 92, 130], [92, 150, 68, 190], [0, 280, 92, 120]]) { g.strokeRect(x, y, w, h); for (const [a, b] of [[8, 8], [w - 8, 8], [8, h - 8], [w - 8, h - 8]]) C('#2a2624', x + a, y + b, 5); } }
  })[bd.id](); g.restore();
  g.save(); g.beginPath(); g.rect(160, 0, 160, 512); g.clip(); R(D, 160, 0, 160, 512); P(A, 240, 0, 320, 90, 320, 150, 240, 60, 160, 150, 160, 90); P(G, 240, 130, 310, 215, 310, 232, 240, 150, 170, 232, 170, 215); T(bd.name.toUpperCase(), 240, 320, 46, W, -1.57); R(A, 160, 470, 160, 24); g.restore(); return c;
}
return { geo, art, BIND };
})();
