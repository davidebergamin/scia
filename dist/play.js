/* Scia: regole di gioco. Fisica (strada, acqua, volo, ghiaccio...), strade alternative, rail, trick, combo, oggetti, attori, IA.
   game.js passa a makePlay un contesto X (rider, tempo, effetti, rete) e chiama i metodi restituiti in fondo.
   REGOLA DELLA VELOCITÀ: derapate, rampe, onde, rail, pareti, anelli e voli danno turbo; i saltelli da fermo pista danno solo stile. */
const S48 = 'stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const ITEMS2 = {
  impulso: { name: 'Impulso', desc: 'Insegue chi ti sta davanti', col: 0x4fe3ff, icon: `<circle cx="24" cy="24" r="8"/><path d="M4 24h8M36 24h8M24 4v8M24 36v8" ${S48}/>` },
  dischi: { name: 'Dischi', desc: 'Tre dischi che rimbalzano sui bordi', col: 0xffb11f, icon: '<ellipse cx="24" cy="12" rx="13" ry="6"/><ellipse cx="13" cy="33" rx="10" ry="5"/><ellipse cx="36" cy="33" rx="10" ry="5"/>' },
  scudo: { name: 'Bolla', desc: 'Para un colpo per 8 secondi', col: 0x2ff0c8, icon: `<circle cx="24" cy="24" r="18" ${S48}/><path d="M14 20a11 11 0 018-8" ${S48}/>` },
  turbo3: { name: 'Triplo turbo', desc: 'Tre scatti, quando vuoi tu', col: 0xff5a1f, icon: `<path d="M8 38l16-12 16 12M8 26l16-12 16 12M8 14L24 4l16 10" ${S48}/>` },
  calamita: { name: 'Calamita', desc: 'Ti tira verso chi è davanti, poi ti fionda', col: 0xe8455a, icon: '<path d="M8 6h10v18a6 6 0 0012 0V6h10v18a16 16 0 01-32 0z"/>' },
  tamburo: { name: 'Tamburo', desc: 'Onda d’urto tutto intorno a te', col: 0xb06bff, icon: `<circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="13" ${S48}/><circle cx="24" cy="24" r="20" ${S48}/>` },
  fumo: { name: 'Fumo', desc: 'Una cortina dietro di te', col: 0x8d7bb5, icon: '<circle cx="16" cy="28" r="10"/><circle cx="30" cy="30" r="9"/><circle cx="25" cy="18" r="10"/>' },
  nuvola: { name: 'Temporale', desc: 'Fulmina i tre davanti: chi salta si salva', col: 0x6d7bff, icon: '<path d="M14 28a9 9 0 011-18 11 11 0 0120 3 8 8 0 01-1 15z"/><path d="M26 28l-7 9h7l-4 9 12-13h-7l3-5z"/>' },
  stella: { name: 'Supernova', desc: 'Cinque secondi intoccabile e velocissimo', col: 0xffe14d, icon: '<path d="M24 2l6 14 15 1-12 10 4 15-13-8-13 8 4-15L3 17l15-1z"/>' }
};
const ITEM_IDS = Object.keys(ITEMS2);
/* pesi [primo, metà classifica, ultimo]: davanti ci si difende, dietro si rimonta. Nessun oggetto scambia o ruba posizioni. */
const ITEM_W = { impulso: [0, 15, 8], dischi: [6, 14, 6], scudo: [24, 7, 3], turbo3: [0, 9, 19], calamita: [0, 9, 14], tamburo: [15, 8, 3], fumo: [17, 4, 0], nuvola: [0, 5, 11], stella: [0, 0, 13] };
/* ax: asse del corpo (0 verticale, 1 capriola, 2 avvitamento); dir 0 = solo posa. d durata, p punti */
const TRICKS2 = {
  spin360: { n: 'Spin 360', ax: 0, dir: 1, d: .5, p: 100 }, spin720: { n: 'Spin 720', ax: 0, dir: 2, d: .82, p: 230 },
  backflip: { n: 'Backflip', ax: 1, dir: 1, d: .58, p: 140 }, frontflip: { n: 'Front flip', ax: 1, dir: -1, d: .58, p: 140 },
  barrel: { n: 'Avvitamento', ax: 2, dir: 1, d: .52, p: 120 }, kickflip: { n: 'Kickflip', ax: 2, dir: 0, d: .42, p: 80 }, shuvit: { n: 'Shuvit', ax: 0, dir: 0, d: .42, p: 80 },
  method: { n: 'Method', ax: 0, dir: 0, d: .62, p: 130 }, indy: { n: 'Indy', ax: 0, dir: 0, d: .56, p: 110 }, superman: { n: 'Superman', ax: 1, dir: 0, d: .7, p: 170 },
  rodeo: { n: 'Rodeo', ax: 1, dir: 1, d: .74, p: 200 }, cork: { n: 'Cork 720', ax: 2, dir: 2, d: .84, p: 240 }, onefoot: { n: 'One foot', ax: 0, dir: 0, d: .5, p: 90 }, nosemanual: { n: 'Nose manual', ax: 1, dir: 0, d: .7, p: 100 }, darkslide: { n: 'Darkslide', ax: 2, dir: 0, d: .7, p: 150 }, nocomply: { n: 'No comply', ax: 0, dir: 0, d: .5, p: 90 }, impossible: { n: 'Impossible', ax: 1, dir: 0, d: .55, p: 130 }, christair: { n: 'Christ air', ax: 0, dir: 0, d: .8, p: 200 },
  cutback: { n: 'Cutback', ax: 0, dir: 0, d: .6, p: 70, g: 1 }, aerial: { n: 'Aerial', ax: 0, dir: 1, d: .7, p: 180 }, floater: { n: 'Floater', ax: 0, dir: 0, d: .6, p: 60, g: 1 }, // g = si fa restando sull'acqua
  handplant: { n: 'Handplant', ax: 1, dir: 0, d: .72, p: 190 }, mctwist: { n: 'McTwist', ax: 1, dir: 1, d: .96, p: 320 }
};
const TRICK_IDS = Object.keys(TRICKS2), GRIND_IDS = ['50-50', 'nosegrind', 'boardslide', 'tailslide', 'darkslide', 'nosemanual'], GRIND_N = ['Boardslide', 'Boardslide', 'Boardslide', 'Lipslide', 'Darkslide', 'Boardslide basso'];
/* rail: sempre di traverso col filo al centro. Stick giù = darkslide, su = basso sulle ginocchia, altrimenti boardslide da un lato o dall'altro */
const grindPick = (c, tn) => c.sy < -.35 ? 4 : c.sy > .35 ? 5 : 2 + (tn & 1);
const EVENTS = [
  { id: 'classica', n: 'Gara classica' }, { id: 'lunare', n: 'Gravità lunare' }, { id: 'doppi', n: 'Doppi oggetti' },
  { id: 'festa', n: 'Festa dei trick: punti doppi' }, { id: 'scia', n: 'Scia potente' }, { id: 'oro', n: 'Pioggia d’oro' }, { id: 'caos', n: 'Casse impazzite' }];
/* personalità dei bot: aggressività, trick, rischio, pazienza con gli oggetti, ampiezza delle linee */
const MINDS = [[.5, .6, .5, .6, 5], [.9, .3, .6, .2, 4], [.3, .95, .8, .5, 6.5], [.6, .4, .3, .9, 3], [.8, .5, .9, .4, 6], [.4, .7, .4, .8, 5], [.7, .8, .7, .3, 7], [.2, .5, .6, .7, 4]];

/* Pericoli: stato puro in funzione del tempo di gara, così ogni telefono vede la stessa cosa.
   on = pericoloso ora; tele 0..1 = avviso prima del colpo */
const HAZ = {
  crusher: { P: 3.4, w: 3.2 }, spinner: { P: 3.8, w: 6 }, boulder: { P: 4.6, w: 1.7 }, geyser: { P: 3, w: 2.4 }, bumper: { P: 1, w: 1.5 }, gate: { P: 5, w: 5 }, fire: { P: 3.2, w: 1.7 } };
function hazState(z, t, o) {
  const q = HAZ[z.k], c = (((t / q.P + (z.p || 0)) % 1) + 1) % 1; o.x = z.x || 0; o.y = 0; o.a = 0; o.on = false; o.tele = 0;
  if (z.k === 'crusher') { const T = c * q.P; o.y = T < 1.5 ? 7 : T < 2.4 ? 7 + Math.sin(T * 40) * .12 : T < 2.55 ? 7 * (1 - (T - 2.4) / .15) : T < 3 ? 0 : 7 * (T - 3) / .4; o.on = T > 2.47 && T < 3.05; o.tele = clamp((T - 1.5) / .9, 0, 1) * (T < 3.05 ? 1 : 0); }
  else if (z.k === 'spinner') { o.a = c * Math.PI * 2; o.on = true; o.tele = .5; }
  else if (z.k === 'boulder') { o.a = Math.sin(c * Math.PI * 2); o.x = o.a * 6.6; o.on = true; o.tele = .6; }
  else if (z.k === 'geyser') { const T = c * q.P; o.on = T > .9; o.tele = clamp(T / .9, 0, 1); o.y = o.on ? 1 : .08; }
  else if (z.k === 'bumper') { o.on = true; o.tele = .4; }
  else if (z.k === 'gate') { const h = c < .5 ? 0 : 1, T = (c % .5) * q.P; o.on = true; o.a = h ? 1 : -1; o.x = o.a * 5; o.y = T < .25 ? T / .25 : 1; o.tele = clamp((T - 1.6) / .9, 0, 1); }
  else if (z.k === 'fire') { const T = c * q.P; o.on = T > 1.9; o.tele = clamp((T - 1.1) / .8, 0, 1); o.y = o.on ? 1 : o.tele * .15; }
  return o;
}

/* statistiche dei board -> moltiplicatori fisici. Piccole sulla punta, evidenti su tutto il resto. */
const ST_K = { top: .017, acc: .24, man: .15, air: .06, wat: .07 };
/* ritocco invisibile (millesimi di punta) misurato su centinaia di gare simulate: tiene le vittorie di ogni board vicine */
const TRIM = { gru: -1.5, squama: -1.2, prisma: -1.6, domenica: -.6, saetta: 1, marea: 2.2, costole: 3.2, gemella: 1.9, manta: 1.2, rottame: 2.2 };
function boardStats(bd) {
  const o = { top: 1, acc: 1, man: 1, air: 1, wat: 1 }, L = typeof BOARDS !== 'undefined' && BOARDS || []; const b = L.find(q => q.id === bd) || L[bd]; if (!b || !b.st) return o;
  let n = 0, m = 0, w = 0; for (const q of L) for (const k in ST_K) { m += +q.st[k] || 0; n++; } m /= n || 1; for (const q of L) for (const k in ST_K) w = Math.max(w, Math.abs((+q.st[k] || 0) - m)); if (!(w > 0)) return o;
  for (const k in ST_K) o[k] = 1 + ((+b.st[k] || m) - m) / w * ST_K[k]; o.top *= 1 + (TRIM[b.id] || 0) / 1000; return o;
}

/* ritmo dei bot per mappa (misurato con un pilota da principiante): stessa sfida ovunque */
const BOT_K = { castello: .972, neon: .992, giungla: .992, miniera: 1.01, lunapark: 0.983, ghiaccio: 1.015, cosmo: 1.015 };

function makePlay(X) {
  const BASE = 49.6, VB = 66.5, VMAX = 77, /* v3.6: tutti circa il 7% più piano */ LIM = .55, CF = .122, GRAV = 27, LATV = 15.5, TAU = Math.PI * 2, A = newFrame(), B = newFrame(), hz = {}, nr = { s: 0, x: 0, y: 0, r: 0, w: 0, d: 0, c: 1 }, n2 = { s: 0, x: 0, y: 0, r: 0, w: 0, d: 0, c: 1 };
  const m4 = new THREE.Matrix4(), rot = new THREE.Matrix4(), va = new V3(), vb = new V3(), vc = new V3(), vs = new V3(), cc = new THREE.Color(), qq = new THREE.Quaternion(), UP = new V3(0, 1, 0), ao = {};
  const P = { vBox: [], vMine: [], vShot: [], boxes: [], ents: [], shots: [], drones: [], haz: [], props: [], rings: [], lifts: [], spots: [], apex: [], acts: [], hits: [], ev: EVENTS[0], seed: 1, stats: {} };
  let track = null, main = null, L = 1, group = null, idN = 0, lead = null, ink = null, stormT = -99, mech = null;
  const mod = () => X.mod || '', vento = t => Math.sin(t * .8) * Math.sin(t * .23 + 1);
  const has = e => P.ev.id === e || e === 'lunare' && mod() === 'lunare' || e === 'festa' && mod() === 'acrobata', mine = r => r === X.me, snd = (n, a) => Snd.play(n, a), stat = k => { P.stats[k] = (P.stats[k] || 0) + 1; };
  /* soffitti e pareti vere (tabella di tools/spazio.js): non si passa attraverso una volta saltando, né attraverso la roccia volando. Senza tabella non cambia niente */
  const LB = {}, SOPRA = 2.1; function muri(r, g, dt) {
    if (!track.libero || r.path.kind === 'rail' || r.fall || !track.libero(r.path, r.s, LB)) return; const hw = hwS(r.path, r.s), top = lerp(LB.f0, LB.f1, clamp((Math.abs(r.x) - hw * .4) / (hw * .25), 0, 1)) - SOPRA;
    if (r.h > top && top > g - .2) { const d = r.h - Math.max(g, top); r.h -= Math.min(d, Math.max(.05, d * 12 * dt + 6 * dt)); r.vy = Math.min(r.vy, 0); }
    if (r.glide) { const k = clamp((r.h - 8) / 3, 0, 1), a = -lerp(LB.l0, k > .5 ? LB.l1 : Math.min(LB.l0, LB.l1), k) + 1.5, b = lerp(LB.r0, k > .5 ? LB.r1 : Math.min(LB.r0, LB.r1), k) - 1.5; if (b > a && r.x < a) { r.x = Math.min(a, r.x + 24 * dt); r.lv = Math.max(r.lv, 2); } else if (b > a && r.x > b) { r.x = Math.max(b, r.x - 24 * dt); r.lv = Math.min(r.lv, -2); } }
  }
  const wrap = d => d > L / 2 ? d - L : d < -L / 2 ? d + L : d, bump = n => { n *= window.__shake ?? 1; X.shake = Math.max(X.shake, n); if (typeof FX !== 'undefined' && FX.shake) FX.shake(n); };
  const to = (v, t, m) => v < t ? Math.min(t, v + m) : Math.max(t, v - m), /* quanto il dito è girato davvero (0..1), qualunque sia la sensibilità scelta: lo usano trick, rail, surf e cambio di derapata */ voglia = r => r.c.sd ?? r.c.steer, assist = r => r.human && mine(r) ? clamp(window.__assist ?? .5, 0, 1) : .5;
  /* larghezza, zone e corrente: se il motore non le espone valgono i valori di sempre */
  const hwS = (p, s) => p.hwAt ? p.hwAt(s) || p.hw : p.hw, limS = (p, s) => hwS(p, s) - LIM;
  const ZP = { drop: 9, glide: 8, railnet: 7, water: 6, ice: 5, mud: 5, boostfloor: 5, lowgrav: 4, conveyor: 4, under: 2, indoor: 1 };
  const zOn = (z, r) => !z.when || z.when(Math.max(0, r ? r.lap : 0), X.time);
  /* zone sovrapposte: comanda quella che cambia di più la guida; k chiede un tipo preciso */
  function zoneOf(p, s, r, k) {
    if (p.zones && p.inZ) { let b = null, bp = 0; for (const z of p.zones) { const q = k ? z.k === k ? 1 : 0 : ZP[z.k] || 0; if (q > bp && p.inZ(z, s) && zOn(z, r)) { b = z; bp = q; } } return b; }
    const z = p.zoneAt ? p.zoneAt(s) : null; return z && (!k || z.k === k) && zOn(z, r) ? z : null;
  }
  const kidOpen = (k, r) => { const f = typeof k.open === 'function' ? k.open : k.when; return typeof f !== 'function' || !!f.call(k, Math.max(0, r.lap), X.time); };
  const holeAt = (p, s, x) => p.hole(s, x, X.time);
  const FXS = (k, p, o) => { if (typeof FX !== 'undefined' && FX.spawn && (p === X.me.w || X.me.w.distanceToSquared(p) < 8000)) FX.spawn(k, p, o); };
  const spark = (r, side, n = 2) => { if (r !== X.me && r.w.distanceToSquared(X.cam.position) > 3600) return; for (let i = 0; i < n; i++) X.fx.emit(r.w.x + r.rt.x * side - r.u.x * .4, r.w.y + r.rt.y * side - r.u.y * .4, r.w.z + r.rt.z * side - r.u.z * .4, r.f.x * r.v * .7 + (Math.random() - .5) * 12, 4 + Math.random() * 7, r.f.z * r.v * .7 + (Math.random() - .5) * 12, i % 2 ? 0xffe14d : 0xffffff, .3, .35, 22); };
  const puff = (r, n, col, sp = 12) => X.fx.burst(r.w, n, col, sp, .5, .5, 6, va.copy(r.f).multiplyScalar(r.v * .85));

  /* ---------- tabelle di vicinanza fra percorsi ----------
     per ogni campione della pista principale: punto più vicino del figlio e sua posizione laterale (x) e verticale (y) */
  function near(k, s, o) { // o = {s sul figlio, x, y} nel sistema della pista principale; e inoltre: r pendenza trasversale della figlia, w sua mezza larghezza misurata sulla pista, d metri lungo la figlia per metro di lato, c lato figlia per lato pista
    for (const T of k.nearT) { const q = (((s - T.a) % L) + L) % L / T.step, i = q | 0; if (i >= T.ks.length - 1) continue; const f = q - i; if (!(T.lx[i] < 90 && T.lx[i + 1] < 90)) continue; o.s = lerp(T.ks[i], T.ks[i + 1], f); o.x = lerp(T.lx[i], T.lx[i + 1], f); o.y = lerp(T.ly[i], T.ly[i + 1], f); if (T.r) { o.r = lerp(T.r[i], T.r[i + 1], f); o.w = lerp(T.w[i], T.w[i + 1], f); o.d = lerp(T.d[i], T.d[i + 1], f); o.c = lerp(T.c[i], T.c[i + 1], f); } else { o.r = o.d = 0; o.w = k.hw; o.c = 1; } return true; } return false;
  }
  /* punto (s, x) della pista visto dalla figlia, esatto anche dove le due strade si torcono: o.s metri sulla figlia, o.k lato sulla figlia, o.y quota della figlia sopra il punto */
  const Q1 = newFrame(), Q2 = newFrame(), nq = newFrame(), vq = new V3();
  function sopra(k, s, x, o) { if (!near(k, s, o)) return false; let u = o.s + (x - o.x) * o.d; main.at(s, Q1); Q1.p.addScaledVector(Q1.r, x); for (let i = 0; i < 2; i++) { u = clamp(u, 0, k.len); k.at(u, Q2); vq.subVectors(Q1.p, Q2.p); const e = vq.dot(Q2.t); if (i || Math.abs(e) < .05) { if (Math.abs(e) > 3) return false; break; } u += e; } o.s = u; o.k = vq.dot(Q2.r); o.y = -vq.dot(Q2.u); return true; }
  /* dal figlio alla pista. Con x (lato sul figlio) dà il punto preciso: s, x, y di quel punto nel sistema della pista; senza x, del centro del figlio */
  function back(k, s, o, x = 0) { const T = k.backT, q = clamp(s / k.ds, 0, T.ms.length - 1.001), i = q | 0, f = q - i; if (T.lx[i] > 90 || T.lx[i + 1] > 90) return false; o.s = T.ms[i] + wrap(T.ms[i + 1] - T.ms[i]) * f; o.x = lerp(T.lx[i], T.lx[i + 1], f); o.y = lerp(T.ly[i], T.ly[i + 1], f); if (x && T.t) { let u = o.s + x * lerp(T.t[i], T.t[i + 1], f); k.at(s, Q1); Q1.p.addScaledVector(Q1.r, x); for (let n = 0; n < 2; n++) { main.at(u, Q2); vq.subVectors(Q1.p, Q2.p); const e = vq.dot(Q2.t); if (n || Math.abs(e) < .05) break; u += e; } o.s = ((u % L) + L) % L; o.x = vq.dot(Q2.r); o.y = vq.dot(Q2.u); } return true; }
  function scan(k, from, to, i0, i1, lim) {
    const T = { a: 0, step: main.ds, ks: [], lx: [], ly: [] }, j0 = Math.ceil(from / main.ds), j1 = Math.floor(to / main.ds); T.a = j0 * main.ds;
    for (let j = j0; j <= j1; j++) { const q = ((j % main.N) + main.N) % main.N, p = main.P[q]; let b = 1e9, bi = -1; for (let i = i0; i <= i1; i++) { const e = p.distanceToSquared(k.P[i]); if (e < b) { b = e; bi = i; } } va.subVectors(k.P[bi], p); const lx = va.dot(main.R[q]), ly = va.dot(main.U[q]), ft = va.dot(main.T[q]); const ok = Math.abs(lx) < lim && Math.abs(ft) < 3.2; T.ks.push(bi * k.ds); T.lx.push(ok ? lx : 99); T.ly.push(ly); }
    return T;
  }
  /* strada figlia: per ogni sezione della pista il punto esatto in cui la figlia la taglia, con pendenza e larghezza vere. Così fisica e disegno coincidono anche in curva e sulle strade inclinate */
  function taglia(k, from, to, i0, i1) {
    const T = { a: 0, step: main.ds, ks: [], lx: [], ly: [], r: [], w: [], d: [], c: [] }, j0 = Math.ceil(from / main.ds), j1 = Math.floor(to / main.ds); T.a = j0 * main.ds;
    for (let j = j0; j <= j1; j++) {
      const q = ((j % main.N) + main.N) % main.N, p = main.P[q], t = main.T[q], R = main.R[q], U = main.U[q]; let b = 1e9, bi = i0; for (let i = i0; i <= i1; i++) { const e = p.distanceToSquared(k.P[i]); if (e < b) { b = e; bi = i; } }
      const f = i => va.subVectors(k.P[i], p).dot(t); let i = bi, a = f(i); while (a > 0 && i > i0 && bi - i < 12) a = f(--i); while (a <= 0 && i < i1 && i - bi < 12) { const n = f(i + 1); if (n > 0) break; a = n; i++; } const n = i < i1 ? f(i + 1) : a, g = n > a ? clamp(-a / (n - a), 0, 1) : 0, e = Math.min(i + 1, i1), ex = n > a ? 0 : Math.abs(a);
      va.lerpVectors(k.P[i], k.P[e], g).sub(p); const lx = va.dot(R), ly = va.dot(U), ft = va.dot(t); vb.lerpVectors(k.R[i], k.R[e], g).normalize(); vc.lerpVectors(k.T[i], k.T[e], g).normalize(); const tt = vc.dot(t), de = tt > .3 ? -vb.dot(t) / tt : 0, dx = Math.max(.35, vb.dot(R) + de * vc.dot(R)), dy = vb.dot(U) + de * vc.dot(U), w = hwS(k, (i + g) * k.ds) * dx, ok = tt > .3 && Math.abs(ft) < 2.1 && ex < 2.1 && Math.abs(lx) < hwS(main, q * main.ds) + w + 2;
      T.ks.push((i + g) * k.ds); T.lx.push(ok ? lx : 99); T.ly.push(ly); T.r.push(clamp(dy / dx, -.6, .6)); T.w.push(w); T.d.push(de / dx); T.c.push(1 / dx);
    } return T;
  }
  function tables() {
    for (const k of main.kids) {
      const span = (k.s1 - k.s0 + L) % L, last = k.N - 1; k.nearT = [];
      if (k.kind === 'rail') k.nearT.push(scan(k, k.s0 - 1, k.s0 + span + 1, 0, last, main.hw + 7));
      else { k.nearT.push(taglia(k, k.s0 - main.ds, k.s0 + Math.min(200, span / 2), 0, last >> 1)); k.nearT.push(taglia(k, k.s0 + span - Math.min(200, span / 2), k.s0 + span + main.ds, last >> 1, last)); }
      const T = k.backT = { ms: [], lx: [], ly: [], t: [] }, j0 = Math.floor(k.s0 / main.ds) - 2, n = Math.ceil(span / main.ds) + 4;
      for (let i = 0; i < k.N; i++) {
        let b = 1e9, bi = 0; for (let j = 0; j < n; j++) { const q = ((j0 + j) % main.N + main.N) % main.N, e = k.P[i].distanceToSquared(main.P[q]); if (e < b) { b = e; bi = q; } } va.subVectors(k.P[i], main.P[bi]); const ft = va.dot(main.T[bi]), lx = va.dot(main.R[bi]);
        if (Math.abs(ft) < 3.2) { main.at(bi * main.ds + ft, A); va.subVectors(k.P[i], A.p); T.ms.push((bi * main.ds + ft + L) % L); T.lx.push(va.dot(A.r)); T.ly.push(va.dot(A.u)); T.t.push(k.R[i].dot(A.t)); } else { T.ms.push(bi * main.ds); T.lx.push(99); T.ly.push(va.dot(main.U[bi])); T.t.push(0); } }
    }
  }
  /* una figlia chiusa a giri può averla nascosta la mappa (marea): sull'acqua è solida solo se aperta, altrove lo è sempre. Quelle che si aprono e chiudono col tempo si vedono sempre */
  const siVede = (k, r, s) => { if (!main.wet || !main.zoneAt(s, 'water')) return true; const f = k.def && k.def.open; return typeof f !== 'function' || f.length > 1 || kidOpen(k, r); };
  /* suolo effettivo: dove due strade si sovrappongono vale la più alta, così non ci si passa attraverso */
  function ground(r, p = r.path, s = r.s, x = r.x) {
    if (p.kind === 'rail') return 0; let g = p.ground ? p.ground(s, x, X.time) || 0 : 0;
    if (p === main) { for (const k of p.kids) if (k.kind !== 'rail' && near(k, s, n2) && Math.abs(x - n2.x) < n2.w + 1.5 && sopra(k, s, x, n2) && Math.abs(n2.k) < hwS(k, n2.s) + .4 && n2.y > g && n2.y < 1.6 && siVede(k, r, s)) g = n2.y; }
    else if (back(p, s, n2, x) && Math.abs(n2.x) < hwS(main, n2.s) + .4 && !holeAt(main, n2.s, n2.x)) { const y = (main.ground(n2.s, n2.x, X.time) || 0) - n2.y; if (y > g && y < 1.7) g = y; }
    return g;
  }

  /* ---------- combo e trick ---------- */
  function combo(r, key, name, pts, real = true) {
    const c = r.combo; r.rep[key] = (r.rep[key] || 0); const f = Math.pow(.6, r.rep[key]++); c.n++; if (real) c.real++; c.mult = Math.min(5, 1 + (c.n - 1) * .3); c.score += Math.round(pts * f * (real ? 1 : Math.pow(.75, r.hopN)) * (has('festa') ? 2 : 1)); c.t = .75; c.name = name; stat('trick'); if (mine(r)) P.myTricks++;
    if (mine(r)) { X.say(c.n > 1 ? name + ' x' + c.mult.toFixed(1).replace('.', ',') : name, 'trick'); snd(c.n > 3 ? 'bigair' : 'trick'); }
  }
  /* incasso: il turbo arriva solo se dentro la combo c'è un salto "vero" (rampa, onda, rail, parete, volo) */
  function bank(r) {
    const c = r.combo; if (!c.n) return; const tot = Math.round(c.score * c.mult); r.score = (r.score || 0) + tot;
    if (c.real) { r.en = Math.min(100, r.en + RIC(r) * (Math.min(22, tot / 34) * (mod() === 'acrobata' ? 2 : 1))); boost(r, Math.min(1.6, .2 + tot / 850), clamp(.94 + tot / 9000, .94, 1.04)); } else r.en = Math.min(100, r.en + RIC(r) * (2 * Math.pow(.5, r.hopN)));
    if (mine(r)) { X.say((c.n > 5 ? 'Leggendario' : c.n > 3 ? 'Pazzesco' : c.n > 1 ? 'Combo' : 'Pulito') + ' +' + tot, 'good'); if (c.real) snd('good'); } if (c.real) puff(r, 8 + Math.min(20, c.n * 4), [r.d.glow, 0xffffff]); drop(r);
  }
  function drop(r) { const c = r.combo; c.n = 0; c.real = 0; c.score = 0; c.mult = 1; c.t = 0; r.rep = {}; }
  const airLeft = r => { if (r.glide) return 2; const g = ground(r); return (r.vy + Math.sqrt(Math.max(0, r.vy * r.vy + 2 * r.gv * Math.max(0, r.h - g)))) / r.gv; };
  function setTrick(r, id, keep) {
    const T = TRICKS2[id], s = voglia(r), left = r.path.kind === 'rail' || r.led ? Math.max(.3, (r.vy + Math.sqrt(Math.max(0, r.vy * r.vy + 36 * Math.max(0, r.h)))) / 18) : airLeft(r) + (keep ? r.trick.t * r.trick.dur : 0); let dir = T.dir; if ((id.startsWith('spin') || id === 'cork' || id === 'barrel') && (Math.abs(s) > .3 ? s > 0 : r.tn % 2)) dir = -dir;
    r.trick = { id, n: T.n, ax: T.ax, dir, t: keep ? r.trick.t * .7 : 0, dur: clamp(left * .92, T.d * .7, T.d) }; r.tn++;
  }
  /* tocco = base, tieni premuto = presa, doppio tocco = versione grossa se c'è aria */
  function pick(r, mode) {
    const x = voglia(r), y = r.c.sy, ax = Math.abs(x) > .35, up = y > .35, dn = y < -.35, big = r.path.kind === 'rail' || airLeft(r) + (r.trick ? r.trick.t * r.trick.dur : 0) > .62;
    if (r.glide) return mode === 'tap' ? 'onefoot' : 'christair';
    if (r.wave && (mode === 'hold' || mode === 'big' && !ax && !up && !dn)) return 'aerial'; // dall'onda
    if (mode === 'big' && big) return dn ? 'mctwist' : up ? 'cork' : ax ? 'spin720' : r.tn % 2 ? 'cork' : 'rodeo';
    if (mode === 'hold') return r.pipe && !ax ? 'handplant' : up ? 'superman' : dn ? 'handplant' : ax ? 'method' : 'indy';
    if (dn && ax) return 'rodeo'; if (up && ax) return 'barrel'; if (ax) return 'spin360'; if (up) return 'frontflip'; if (dn) return 'backflip'; return (r.hop ? ['nocomply', 'kickflip', 'shuvit'] : ['kickflip', 'impossible', 'shuvit', 'barrel'])[r.tn % (r.hop ? 3 : 4)];
  }
  function trickInput(r) {
    const t = r.trick; if (!t) { if (r.c.je && airLeft(r) > .22) { setTrick(r, pick(r, 'tap')); r.tm = 0; r.up = false; } }
    else if (!r.up) { if (r.c.je && t.t < .6) { r.up = true; setTrick(r, pick(r, 'big'), true); } else if (r.c.jump && (r.tm += X.dt) > .2 && r.tm < 9) { r.up = true; setTrick(r, pick(r, 'hold'), true); } else if (!r.c.jump) r.tm = 9; }
  }
  function runTrick(r, dt) { const t = r.trick; if (!t) return; t.t += dt / t.dur; if (t.t >= 1) doneTrick(r); }
  function doneTrick(r) { const t = r.trick; if (!t) return; r.trick = null; r.rtOk = !!r.grind; r.lastTr = X.time; combo(r, t.id, t.n, TRICKS2[t.id].p * (r.pipe ? 1.3 : 1), r.real || !!TRICKS2[t.id].g); }
  function surfTrick(r, id, cd) { if (r.trick || r.surfT > 0) return; const T = TRICKS2[id]; r.surfT = cd; r.trick = { id, n: T.n, ax: T.ax, dir: Math.sign(r.sm) || 1, t: 0, dur: T.d }; r.up = true; r.tn++; }
  function land(r, hard) {
    const gl = r.glideEnd; r.glideEnd = false; r.dive = false;
    if (r.trick) { if (r.trick.t > .6) doneTrick(r); else { r.trick = null; drop(r); r.v *= .8; r.stun = Math.max(r.stun, .3); if (mine(r)) { X.say('Atterraggio storto', 'bad'); snd('hit'); bump(.5); } } }
    if (r.hop) { r.hopN = Math.min(5, r.hopN + 1); r.hopT = 3.5; r.v *= 1 - Math.min(.05, .012 * r.hopN); } // ogni saltello in fila costa un po'
    if (r.real && !gl && r.stun <= 0 && r.mode === 'strada') { r.path.at(r.s, A); if (A.t.y < -.1) { boost(r, .35 + Math.min(.4, -A.t.y), .98); flowUp(r, .08); stat('discesa'); if (mine(r)) { snd('trickland'); X.say('Atterraggio in discesa', 'good'); } } } if (r.real && r.stun <= 0) flowUp(r, .03);
    if (gl && r.stun <= 0) { const ok = Math.abs(r.lv) < 5 && r.vy > -13; combo(r, 'planata', ok ? 'Atterraggio perfetto' : 'Planata', ok ? 260 : 90); boost(r, ok ? 1.1 : .4, ok ? 1.02 : .95); stat(ok ? 'atterraggio+' : 'atterraggio'); if (mine(r)) snd(ok ? 'trickland' : 'land'); }
    if (r.combo.n && r.stun <= 0) { r.combo.t = .75; if (r.real && X.time - (r.lastTr || -9) < .3) { boost(r, .35, .95, .5); r.en = Math.min(100, r.en + RIC(r) * (2)); if (mine(r)) snd('trickland'); } }
    const w = r.mode === 'acqua' && r.path.ground; if (w && r.real && r.stun <= 0) { const sl = (r.path.ground(r.s + 2.5, r.x, X.time) - r.path.ground(r.s, r.x, X.time)) / 2.5; if (sl < -.035) { boost(r, .55, .97, .6); stat('onda+'); if (mine(r)) snd('trickland'); } else if (sl > .07) { r.v *= .86; stat('onda-'); if (fluidOf(r.zone).caldo) r.heat = Math.min(1, r.heat + .45); } } // atterra sul lato che scende: spinta; di petto: freni
    r.pipe = false; r.airT = 0; r.hop = false; r.real = false; if (mine(r)) { if (w) snd('splash'); else if (hard) snd('land'); bump(hard ? .28 : .08); }
    for (let i = 0; i < (hard ? 9 : 3) * (w ? 2 : 1); i++) { const a = Math.random() * TAU; X.fx.emit(r.w.x, r.w.y - .4, r.w.z, r.f.x * r.v * .6 + Math.cos(a) * 6, w ? 7 : 1.5, r.f.z * r.v * .6 + Math.sin(a) * 6, w ? 0xcff6ff : 0xffffff, .32, .4, w ? 18 : 0); }
  }
  function grindOn(r, name) { const s = grindPick(r.c, r.tn); r.grind = { id: GRIND_IDS[s], t: 0 }; r.tn++; r.air = false; r.hop = false; r.real = true; r.vy = 0; r.lv = 0; r.g = 0; endDrift(r, false); r.trick && (r.trick.t > .4 ? doneTrick(r) : r.trick = null); r.pipe = false; r.railN = 0; r.rtOk = false; combo(r, 'g' + s, name || GRIND_N[s], 90); if (mine(r)) { snd('grind'); bump(.2); X.vib(15); } }
  /* salto sul rail: acrobazia sul posto. Se la chiudi prima di ricadere è un turbo, e ognuna di fila vale di più */
  function railHop(r) { r.vy = 10.4; r.h += .05; r.rtOk = false; setTrick(r, r.c.sy > .35 ? 'frontflip' : r.c.sy < -.35 ? 'backflip' : ['spin360', 'backflip', 'kickflip', 'barrel', 'frontflip', 'rodeo'][r.tn % 6]); r.trick.dur = .62; r.up = false; r.rjb = 0; r.tm = 0; if (mine(r)) { snd('jump'); X.vib(12); } }
  function railLand(r) {
    if (r.trick) { if (r.trick.t > .72) { doneTrick(r); r.rtOk = true; } else { r.trick = null; r.railN = 0; r.v *= .95; if (mine(r)) { snd('bounce'); bump(.3); } } }
    if (r.rtOk) { r.railN = Math.min(6, (r.railN || 0) + 1); boost(r, .55 + r.railN * .13, .97 + r.railN * .012, .8); r.en = Math.min(100, r.en + RIC(r) * (5)); puff(r, 10 + r.railN * 3, [r.d.glow, 0xffd21f, 0xffffff], 10); if (mine(r)) { X.say(r.railN > 1 ? 'Rail turbo x' + r.railN : 'Rail turbo', 'good'); snd('trickland'); X.vib(22); } } r.rtOk = false;
    if (r.grind) { const o = GRIND_IDS.indexOf(r.grind.id); r.tn++; let s = grindPick(r.c, r.tn); if (s === o) s = o === 2 ? 3 : 2; r.grind = { id: GRIND_IDS[s], t: 0 }; } if (mine(r)) { snd('grind'); bump(.16); }
  }
  /* mai fermo in una posa: ogni secondo e poco più passa a un'altra scivolata */
  function cambia(r) { const g = r.grind; if (!g || r.rem || g.t < .5 || r.trick) return; const c = r.c, s = c.sy < -.35 ? 4 : c.sy > .35 ? 5 : -1; if (s < 0 || GRIND_IDS[s] === g.id) return; /* non cambia più da solo: solo se lo chiedi */ r.tn++; r.grind = { id: GRIND_IDS[s], t: 0 }; }
  function grindRun(r, dt) { const g = r.grind; g.t += dt; r.combo.t = .75; r.combo.score += 90 * dt * (has('festa') ? 2 : 1); r.en = Math.min(100, r.en + RIC(r) * (9 * dt)); cambia(r); const h = r.h - (r.led ? r.led.h || .9 : 0); railTasti(r, h); }
  /* sul rail si salta a raffica: in aria ogni tocco è un altro trick, e un tocco appena prima di ricadere fa ripartire subito il salto */
  function railTasti(r, h) { r.rjb = Math.max(0, (r.rjb || 0) - X.dt); const giu = r.vy < 0 && h < 1.5; if (h > .3) { if (r.c.je && (giu || r.trick && (r.up || r.trick.t >= .6))) r.rjb = .3; else trickInput(r); } else if (r.vy <= 0 && (r.c.je || r.rjb > 0)) { if (r.h > .02) railLand(r); railHop(r); } }
  /* via da terra. real = rampa, onda, molla...: il trick vale turbo; hop = saltello col pulsante */
  function fly(r, vy, real) { if (r.trick && TRICKS2[r.trick.id].g) r.trick = null; r.wave = false; r.air = true; r.airT = 0; r.vy = vy; r.hop = !real; r.real = !!real; r.held = false; r.ch = 0; r.pipe = false; r.gr = 0; }

  /* ---------- colpi e turbo ---------- */
  /* piccoli turbo in fila (piastre, scia, anelli, combo, linea) rendono sempre meno: r.fat sale con ognuno e scende da sola. big = turbo guadagnato, sempre intero */
  const FAT = 4;
  function boost(r, t, k = 1, kick = 1, big = false) { if (r.stun > 0) return; if (!big && t > .3) { const q = 1 / (1 + r.fat * FAT); r.fat += t * q; t *= q; kick *= q; k = lerp(.93, k, q); } if (t > .3) r.v = Math.max(r.v, Math.min(VMAX - 2, r.v + 7 * kick)); r.bk = r.boost > .2 ? Math.max(r.bk, k) : k; r.boost = Math.max(r.boost, t); }
  function safe(r) { return r.inv > 0 || r.stun > 0 || r.star > 0 || !!r.fin; }
  const HK = { tamburo: 'bounce', nuvola: 'emp', magma: 'launch', gate: 'bounce' };
  const SOFT = { magma: 1, gate: 1, nuvola: 1, tamburo: 1, attore: 1 };
  function hurt(r, kind = '', by = null) {
    if (r.rem || safe(r)) return false; if (r.shield > 0) { r.shield = 0; r.inv = .8; stat('parato'); if (mine(r)) { snd('block'); X.say('Parato', 'good'); } X.fx.burst(r.w, 16, [0x2ff0c8, 0xffffff], 12, .4, .5, 4, va.copy(r.f).multiplyScalar(r.v)); return false; }
    const soft = SOFT[kind]; r.hk = HK[kind] || 'spin'; r.hitT = 0; r.stun = soft ? .45 : .75; r.inv = r.stun + 1.6; r.v *= soft ? .6 : .48; r.boost = 0; r.ch = 0; r.held = false; endDrift(r, false); r.trick = null; r.mag = 0; r.wall = 0; r.lv *= .3; r.recX = r.recC = false; r.recG = 0; r.flow *= .4; r.lineN = 0; drop(r); stat('hit:' + (kind || 'colpo'));
    X.fx.burst(r.w, 22, [0xffffff, r.d.glow, 0xffd21f], 11, .6, .7, 10, va.copy(r.f).multiplyScalar(r.v)); if (by) mark(by, r, kind); if (mine(r)) { snd(kind === 'crusher' ? 'crush' : kind === 'fire' ? 'fire' : kind === 'nuvola' ? 'zap' : 'hit'); bump(.9); X.vib(60); if (by) X.say((by.nm || by.d.name) + ' ti ha colpito', 'bad'); } return true;
  }
  /* chi ha colpito chi: un filo di luce fra i due e una stella sopra la vittima */
  function mark(by, to, kind) { if (by === to) return; const y = kind === 'disco' ? 'dischi' : kind; P.hits.push({ by, to, t: .7, col: (ITEMS2[y] || ITEMS2.impulso).col }); if (P.hits.length > 8) P.hits.shift(); FXS('colpo', vc.copy(to.w).addScaledVector(to.u, 1), { col: (ITEMS2[y] || ITEMS2.impulso).col, vel: va.copy(to.f).multiplyScalar(to.v), rt: to.rt, u: to.u, f: to.f }); if (by === X.me) { X.say('Colpito ' + (to.nm || to.d.name), 'good'); snd('good'); } }

  /* ---------- derapata ----------
     Tieni Derapa e sterza: saltello, il board si mette di traverso e la curva la segue da solo.
     Lo stick stringe o allarga; verso l'interno carica prima. Rilascio = mini turbo. Sterzo opposto deciso = cambio di lato. */
  const RIC = r => r.human ? .45 : 1; // v3.14: quanto si riempie il tasto Turbo: meno di metà di prima, così la spinta vera arriva dalle derapate
  const DB = [[0, 0, 0], [.8, .96, .8], [1.4, 1.02, 1.15], [2.1, 1.07, 1.6]];
  function startDrift(r, d, keep = 0) { r.drift = d; r.dl = keep; r.dt = 0; r.ds = 0; r.dhop = .26; if (mine(r)) { snd('drift'); X.vib(8); } stat('derapa'); }
  function endDrift(r, pay) {
    const l = Math.min(3, Math.floor(r.dl || 0)), d = r.drift; r.drift = 0; r.dl = 0; if (!d || !pay || l < 1) return;
    boost(r, ...DB[l], l > 1); r.flick = .42; r.fd = d; stat('derapata' + l); if (r.combo.n) r.combo.t = .75; if (mine(r)) { X.say(['', 'Mini turbo', 'Super turbo', 'Ultra turbo'][l], 'good'); snd('driftGo'); snd('pad'); X.vib(12 + l * 8); bump(.1 * l); }
    puff(r, 8 + l * 5, [[0, 0x35d0ff, 0xffb11f, 0xff3fb0][l], 0xffffff], 14);
  }
  function drifting(r, steer, dt, lim) {
    const c = r.c, k = A.k; if (!r.drift) { if (c.drift && !r.dbtn) r.dhop = Math.max(r.dhop, .2); r.dbt = c.drift ? (r.dbt || 0) + dt : 0;
      /* parte sempre: verso dello sterzo anche se appena accennato; senza sterzo, dopo un attimo, verso della curva. Premuta in aria, aggancia all'atterraggio */
      const d = Math.abs(c.steer) > .05 ? Math.sign(c.steer) : r.dbt > .1 ? Math.abs(k) > .0025 ? Math.sign(k) : Math.abs(r.lv) > 1.5 ? Math.sign(r.lv) : 0 : 0; if (c.drift && !r.air && d && r.v > 18) startDrift(r, d); r.dbtn = c.drift; return; } r.dbtn = c.drift;
    if (!c.drift || r.v < 14) return endDrift(r, true); r.dt += dt;
    /* v3.13: chi gioca NON cambia lato da solo: per girare la derapata dall'altra parte si lascia il tasto e la si rifà. I bot sì */ if (!r.human && voglia(r) * r.drift < -.55 && k * r.drift < .004) { r.ds += dt; if (r.ds > .16) { startDrift(r, -r.drift, r.dl * .8); stat('cambio'); return; } } else r.ds = 0;
    if (r.air) return; const a = r.dl | 0, turn = clamp(k * r.drift * 42, 0, 1), inn = clamp(r.x * r.drift / lim, 0, 1);
    /* v3.14: la derapata NON ricarica il tasto Turbo: il suo premio è solo la spinta quando la lasci */ r.dl = Math.min(3, r.dl + dt * (r.human ? /* v3.13: tre livelli che salgono col TEMPO che la tieni (circa 1, 2,2 e 3,7 s sul dritto), più in fretta se stai girando davvero */ [1.3, 1.1, .9][Math.min(2, r.dl | 0)] * (.75 + .5 * turn + .15 * inn * turn) : (r.dl < 1 ? 1.45 : 1) * (.34 + .95 * turn + .45 * inn * turn + .2 * Math.max(0, steer * r.drift) * turn))); if ((r.dl | 0) > a) { stat('livello' + (r.dl | 0)); r.dlT = .3; if (mine(r)) { snd('drift' + (r.dl | 0)); X.vib(10 + 5 * (r.dl | 0)); } }
  }

  /* ---------- cambio di percorso ---------- */
  function say(r, t, c = 'good') { if (mine(r)) X.say(t, c); }
  function toMain(r, o, x, h) { X.switchTo(r, main, ((o.s % L) + L) % L, x, h); }
  function tryJoin(r, dt) {
    if (r.jcd > 0 || r.fall || r.glide) return; const lim = limS(main, r.s);
    for (const k of main.kids) {
      if (!near(k, r.s, nr) || !kidOpen(k, r)) continue; const rel = r.x - nr.x, h = r.h - nr.y - rel * nr.r;
      if (k.kind === 'rail') { if (r.stun > 0 || nr.s > k.len - 7 || Math.abs(rel) > (r.air ? 3.4 : 1.9)) continue; if (r.air ? (h < -2.4 || h > 4.5) : nr.y > 2.2 || nr.y < -2) continue; X.switchTo(r, k, nr.s, 0, Math.max(0, h * .3)); grindOn(r); r.h = 0; stat('rail'); return; }
      const inside = Math.abs(rel) < nr.w + .5, side = Math.sign(nr.x) || 1;
      if (nr.y > 1.4) { if (inside && r.air && h > -2 && h < 14 && (r.vy < 4 || h > 0)) { enter(r, k, rel, Math.max(0, h), true); return; } continue; } // strada alta: si sale da sopra, ovunque
      if (nr.y < -5 || !inside && !(r.x * side >= lim - .1)) continue;
      const edge = r.x * side >= lim - .1 && rel * side > -nr.w - 1.6, want = Math.abs(rel) < Math.abs(r.x) && Math.abs(rel) < nr.w && (r.sm * side > .12 || r.ai.want === k || Math.abs(rel) < k.hw * .45);
      if ((edge || want) && nr.s < k.len * .5) { enter(r, k, rel, Math.max(0, h), r.air || h > .6); return; }
      /* ricongiungimento: la strada che rientra si vede ed è solida anche per chi arriva dalla pista. Nessun premio */
      if (edge && inside && nr.s < k.len - 6) { enter(r, k, rel, Math.max(0, h), r.air || h > .6, true); return; }
    }
  }
  /* i passaggi segreti non si annunciano: solo un luccichio */
  function enter(r, k, rel, h, air, muto) { const ok = sopra(k, r.s, r.x, nr), s = clamp(ok ? nr.s : nr.s + rel * nr.d, 0, k.len - 1), l = limS(k, s); X.switchTo(r, k, s, clamp(ok ? nr.k : rel * nr.c, -l, l), ok ? Math.max(0, r.h - nr.y) : h); r.air = air; r.jcd = .5; if (!air) r.h = r.g = ground(r); if (muto) return; if (k.secret) { r.sec++; const i = main.kids.indexOf(k); if (!r.secs.includes(i)) r.secs.push(i); stat('segreto'); puff(r, 6, [0xfff6c0, 0xffffff], 5); if (mine(r)) { snd('secret'); X.say('Passaggio segreto', 'good'); } return; } stat('strada'); if (mine(r)) X.say(k.kind === 'high' ? 'Strada alta' : 'Scorciatoia', 'good'); }
  function leaveRail(r, dir) {
    const p = r.path; if (!back(p, r.s, nr)) return false; const W = hwS(main, nr.s), toward = nr.x * dir < 0 || Math.abs(nr.x) < W; if (!toward || Math.abs(nr.x) > W + 6 || Math.abs(nr.y) > 11 || holeAt(main, nr.s, nr.x)) return false;
    toMain(r, nr, clamp(nr.x, -W + 1, W - 1), Math.max(.3, nr.y + r.h)); r.grind = null; fly(r, 9, true); r.lv = dir * 8; r.jcd = .6; r.combo.t = .75; if (mine(r)) snd('jump'); return true;
  }
  function advance(r, ds) {
    const p = r.path; r.s += ds;
    if (p === main) { if (r.s >= L) { r.s -= L; r.lap++; r.lapT = X.time; X.onLap(r); } else if (r.s < 0) { r.s += L; r.lap--; } return; }
    if (r.s < 0) { r.s = 0; return; }
    if (r.s >= p.len) { const over = r.s - p.len, rail = p.kind === 'rail', W = hwS(main, p.s1) - 1, wrapped = p.s1 < p.s0 - 1 || p.s1 + over >= L; r.s = p.len; X.switchTo(r, main, (p.s1 + over) % L, clamp(r.x + p.x1, -W, W), Math.max(0, r.h + p.y1)); if (wrapped) { r.lap++; r.lapT = X.time; X.onLap(r); } r.jcd = .5; if (rail) { r.grind = null; r.trick = null; fly(r, 11, true); boost(r, .6, .97); r.combo.t = .75; if (mine(r)) snd('jump'); } else if (!r.air) r.h = ground(r); }
  }

  /* ---------- flow ----------
     Guidare pulito riempie r.flow (0..1): più punta, un filo d'aria, musica piena e, da .35 in su, si vedono gli apici delle curve.
     Lo riempiono linee perfette, sfiorate, rialzi, atterraggi puliti; lo svuotano muri e colpi. I bot non ce l'hanno. */
  function flowUp(r, n) { if (!r.human) return; const a = r.flow; r.flow = clamp(r.flow + n, 0, 1); if (a < .8 && r.flow >= .8 && !r.flowOn) { r.flowOn = true; stat('flow'); if (mine(r)) { snd('surface'); X.say('In flow', 'good'); } } }
  function flowStep(r, dt) {
    if (!r.human) return; r.flow = clamp(r.flow + dt * (r.stun > 0 ? -.8 : r.scr > .05 && !r.wall ? -.35 : r.v > 50 ? .012 : r.v < 40 ? -.06 : 0), 0, 1); if (r.flow < .45) r.flowOn = false; r.en = Math.min(100, r.en + RIC(r) * (r.flow * .6 * dt)); r.dirty = r.scr > .05 || r.stun > 0 ? 1 : Math.max(0, r.dirty - dt);
    if (!mine(r)) return; const lv = r.flow > .3 || r.boost > 0 && r.flow > .2 ? 1 : 0; if (r.lap < X.laps - 1 && Snd.level && lv !== r.mus && X.time > 8) { r.mus = lv; Snd.level(lv); }
    if (r.flow > .6 && r.v > 40 && Math.random() < dt * 26 * r.flow) { const sd = Math.random() < .5 ? -1 : 1; X.fx.emit(r.w.x + r.rt.x * sd * .7 - r.f.x, r.w.y + .1, r.w.z + r.rt.z * sd * .7 - r.f.z, r.f.x * r.v * .7, 1.5 + Math.random() * 2, r.f.z * r.v * .7, r.flow > .8 ? 0xffe14d : 0xffffff, .3, .5, 0, 2); }
  }
  /* apici: il punto più stretto di ogni curva della pista, calcolato al caricamento. Passarci dentro, puliti e veloci = linea perfetta */
  function apexes() {
    P.apex = []; const N = main.N, K = main.K, w = Math.round(24 / main.ds); for (let i = 0; i < N; i++) { const k = Math.abs(K[i]); if (k < .0155) continue; let top = true; for (let j = -w; j <= w && top; j++) { const q = K[(i + j + N) % N]; if (Math.abs(q) > k || Math.abs(q) === k && j < 0) top = false; } if (!top) continue; const s = i * main.ds, z = zoneOf(main, s, null); if (holeAt(main, s, 0) || z && /glide|drop|railnet|water/.test(z.k)) continue; main.at(s, A); if (A.u.y < .55) continue; P.apex.push({ s, sg: Math.sign(K[i]), k: Math.abs(K[i]), hot: -9 }); }
  }
  function lineStep(r, s0) {
    if (!r.human || r.path !== main || r.air || r.led || r.grind) return; for (const q of P.apex) { const a = wrap(q.s - s0), b = wrap(q.s - r.s); if (!(a > 0 && b <= 0 && a - b < 6)) continue; const e = r.x * q.sg / limS(main, q.s); if (e > .38 && r.v > (q.k > .018 ? 34 : 44) && e < .96 && r.dirty <= 0) { q.hot = X.now; r.lineN++; { const d = clamp(((q.k || .01) - .01) / .02, 0, 1); boost(r, .45 + d * .75, .98 + d * .05, .8 + d * .4, d > .4); r.en = Math.min(100, r.en + RIC(r) * (4 + d * 12)); } flowUp(r, .12); stat('linea'); if (mine(r)) { snd('orb', Math.min(5, r.lineN - 1)); snd('scia'); X.vib(10); X.say(r.lineN > 1 ? 'Linea perfetta x' + r.lineN : 'Linea perfetta', 'good'); } puff(r, 8, [0xffe14d, 0xffffff], 9); } else r.lineN = 0; }
  }
  /* sfiorare un rivale o un ostacolo a tutta: aria e flow */
  function graze(r, k, x) { if (!r.human || r.nmT > 0 || r.stun > 0 || r.v < 46) return; r.nmT = .9; r.en = Math.min(100, r.en + RIC(r) * (3 * k)); flowUp(r, .05 * k); stat('sfiorata'); if (mine(r)) { snd('near', clamp(x / 3, -.9, .9)); if (k > 1) X.say('Per un pelo', 'good'); } }
  /* rialzo: Salto alla fine dello stordimento (parte un ticchettio) e si riparte di slancio. Troppo presto = niente */
  const RISE = .3, GRACE = .16;
  function rise(r) {
    if (r.stun > 0) { if (r.stun < RISE && !r.recC) { r.recC = true; if (mine(r)) snd('tick'); X.fx.burst(r.w, 6, 0xffffff, 6, .35, .25, 0, va.copy(r.f).multiplyScalar(r.v)); } if (r.stun < .06) r.recG = GRACE; }
    if (!r.c.je || !(r.stun > 0 || r.recG > 0)) return; if (r.recX || r.stun >= RISE) { if (r.stun > 0) { r.recX = true; r.c.je = false; } return; }
    r.c.je = false; r.recX = true; r.recG = 0; r.stun = 0; r.hitT = 0; r.v = Math.max(r.v, 44); boost(r, .7, 1, 1, true); flowUp(r, .15); stat('rialzo'); if (mine(r)) { snd('dodge'); X.vib(15); X.say('Rialzo', 'good'); } puff(r, 12, [r.d.glow, 0xffffff], 12);
  }

  /* ---------- guida del giocatore ----------
     Il rider ha una direzione sua: r.lv = v·sen(angolo fra il muso e la strada). La strada curva e lui va dritto, finché non sterzi tu.
     w0 prontezza (rad/s a 53 m/s), cur quanto lo sterzo si apre quando giri nel verso della curva, grip accelerazione laterale massima (oltre si va larghi: frena o derapa),
     dem quanta curva tocca al giocatore (1 = tutta; .7 = la pista aiuta, resta da sterzare ma non si lotta), dri quanto in fretta il muso si raddrizza a stick lasciato, max angolo massimo */
  const GU = {
    /* v3.6: lo stick decide la VELOCITÀ laterale, non una rotazione che si accumula. lat m/s a fondo corsa, k quanto in fretta ci si arriva (e ci si raddrizza a stick lasciato), grip spinta massima: una curva più stretta di così si fa solo derapando */
    strada: { lat: 22, k: 9.5, grip: 220, dem: .6, max: .62 }, aria: { lat: 24, k: 8, grip: 170, dem: .6, max: .6 }, derapa: { lat: 16.5, k: 7.5, grip: 200, dem: .4, max: .6, int: 1 },
    acqua: { lat: 23, k: 8, grip: 190, dem: .65, max: .62 }, volo: { lat: 32, k: 8, grip: 230, dem: .8, max: .65 }, tuffo: { lat: 28, k: 7, grip: 180, dem: .7, max: .6 }, ghiaccio: { lat: 24, k: 4.6, grip: 110, dem: .8, max: .62 }, fango: { lat: 20, k: 10, grip: 170, dem: .85, max: .52 } };
  const guTipo = (r, zk) => r.drift && !r.air ? GU.derapa : r.glide ? r.dive ? GU.tuffo : GU.volo : r.air ? GU.aria : r.mode === 'acqua' ? GU.acqua : zk === 'ice' ? GU.ghiaccio : zk === 'mud' ? GU.fango : GU.strada;
  const domanda = (g, as) => g.dem * lerp(1, .5, as); // impostazione Aiuto: a metà chiede tre quarti della curva
  /* stick che serve per avere l'accelerazione laterale a (per chi guida da solo) */
  const stick = (g, v, a, lv, man) => clamp((lv + a / g.k) / (g.lat * man * clamp(v / 42, .45, 1.08)), -1, 1);
  function guida(r, steer, k, dt, as, zk, lat) {
    const g = guTipo(r, zk), v = Math.max(8, r.v), K = k * v, D = domanda(g, as), man = r.st.man * (r.glide || r.air ? r.st.air : 1); let a;
    if (g === GU.derapa) { /* v3.9: a stick fermo tiene la linea (scivola appena all'interno), lo stick la stringe o la allarga. Non si accumula più spinta, quindi non va a muro da sola */ const d = r.drift, e = steer * d, t = d * g.int + steer * (e < 0 ? .6 : 1) /* controsterzando si allarga la linea, non si va dall'altra parte */ * g.lat * man * (r.human && mine(r) && !window.__auto ? window.__lat || 1 : 1) * clamp(v / 42, .45, 1.08); a = clamp((t - r.lv) * g.k, -g.grip * man, g.grip * man); r.om = d * clamp(.55 + .4 * e, .15, 1); }
    else { const L = g.lat * man * (r.human && mine(r) && !window.__auto ? window.__lat || 1 : 1) * clamp(v / 42, .45, 1.08), t = steer * L, giro = t * r.lv < 0 || Math.abs(t) < Math.abs(r.lv) ? 1.8 : 1; a = clamp((t - r.lv) * g.k * giro, -g.grip * man, g.grip * man); r.om = clamp(steer * L * g.k, -g.grip, g.grip) / v; }
    r.lv += (a - v * D * K + lat) * dt; const m = v * g.max; if (Math.abs(r.lv) > m) r.lv = damp(r.lv, Math.sign(r.lv) * m, 14, dt);
  }
  /* botta: quanto di petto si prende il muro o l'ostacolo (0..1) decide quanta velocità resta */
  function botta(r, n, k, dx, ost) { // ost = ostacolo in pista: costa molto più di un muro, e dopo si riparte piano (r.botT)
    r.v *= ost ? lerp(.55, .16, k) : lerp(.8, .3, k); r.boost = 0; r.slow = Math.max(r.slow, ost ? .7 + 1.1 * k : .25 + .6 * k); if (ost) { r.botT = Math.max(r.botT || 0, .7 + 1.1 * k); r.bk = 0; r.slip = 0; } r.flow *= .3; r.lineN = 0; r.hitT = Math.max(r.hitT, .25 + .2 * k); r.hk = 'bounce'; endDrift(r, false); if (r.combo.n) drop(r); stat(n); r.urtoT = X.time + .22;
    if (mine(r)) { snd(r.mode === 'acqua' ? 'splash' : k > .45 ? 'bonk' : 'hit'); bump(.25 + k * .45); X.vib(25 + 35 * k | 0); } spark(r, dx * .8, 3 + 5 * k | 0);
  }

  /* ---------- fisica di un rider ---------- */
  const LAG = { ice: 2.4, mud: 7, volo: 9 };
  /* ogni liquido si guida a modo suo. lag prontezza (basso = scivola a lungo), top velocità, onda quanto la pendenza dell'onda ti sposta di lato,
     corr corrente laterale che serpeggia (m/s), pop quanto l'onda ti lancia, salita quanto pesa risalire un'onda (e quanto rende scenderla) */
  const FLUID = {
    acqua: { lag: 7.5, top: 1, onda: 30, corr: 1.2, pop: 1, sal: .85, c: [0xffffff, 0xa8ecff] },
    magma: { lag: 6.5, top: .98, onda: 28, corr: 1, pop: .9, sal: .9, c: [0xffd24a, 0xff5a1f], caldo: 1 },
    birra: { lag: 7, top: 1, onda: 28, corr: 1.3, pop: 1, sal: .75, c: [0xfff6df, 0xf2b23a], punti: 'schiuma' },
    cioccolata: { lag: 5, top: .92, onda: 24, corr: .8, pop: .8, sal: .6, c: [0x8a4a28, 0x5a2c18] },
    melma: { lag: 5.5, top: .94, onda: 26, corr: 1.5, pop: .75, sal: .7, c: [0xb6ff4a, 0x4fae3a] },
    soda: { lag: 7.5, top: 1.02, onda: 30, corr: 1.1, pop: 1.15, sal: .8, c: [0xffffff, 0xff9ad8], punti: 'bolla' }
  };
  const fluidOf = z => FLUID[z && z.fluid] || FLUID.acqua;
  const corrente = (s, t) => .65 * Math.sin(s / 31 + t * .4) + .35 * Math.sin(s / 13 - t * .7);
  /* bolle di soda: si gonfiano 1,9 s, scoppiano e per .5 s lanciano chi c'è sopra */
  const bolla = (q, t) => { const c = (((t + q.ph) % 2.4) + 2.4) % 2.4; return c < 1.9 ? c / 1.9 : -(2.4 - c) / .5; };
  function spots() {
    P.spots = []; for (const p of track.paths) for (const z of p.zones || []) { const f = z.k === 'water' && fluidOf(z); if (!f || !f.punti) continue; const len = p === main ? ((z.b - z.a) % L + L) % L : z.b - z.a, st = f.punti === 'bolla' ? 27 : 32; for (let d = 26, i = 0; d < len - 24; d += st, i++) { const s = p === main ? (z.a + d) % L : z.a + d, w = hwS(p, s) - 3; P.spots.push({ k: f.punti, path: p, s, x: Math.sin(i * 2.4 + 1) * w * .8, r: f.punti === 'bolla' ? 2.5 : 3.4, ph: i * .7 }); } }
  }
  function liquid(r, z, f, dt) {
    for (const q of P.spots) { if (q.path !== r.path) continue; const d = r.path === main ? wrap(q.s - r.s) : q.s - r.s; if (d > 4 || d < -4 || r.h - r.path.ground(r.s, r.x, X.time) > 1 || Math.hypot(d, q.x - r.x) > q.r) continue;
      if (q.k === 'schiuma') { if (!(r.slow > 0)) { stat('schiuma'); if (mine(r)) snd('splash'); puff(r, 8, [0xfff6df, 0xffffff], 7); } r.slow = Math.max(r.slow, .16); }
      else if (!r.air && bolla(q, X.time) < 0) { fly(r, 13.5, true); stat('bolla'); puff(r, 14, [0xffffff, 0xff9ad8]); if (mine(r)) { snd('bubble'); X.vib(15); } } }
    if (!f.caldo) { r.heat = 0; return; }
    /* magma: resti freddo finché corri o voli. Piano o con l'onda presa di petto ti scaldi, e a 1 bruci */
    const bad = r.v < 47 || r.muro > .09; r.heat = clamp(r.heat + dt * (r.air || r.boost > 0 || r.star > 0 ? -1 : bad ? .75 : -.45), 0, 1); if (r.heat > .35 && Math.random() < dt * 40 * r.heat) X.fx.emit(r.w.x, r.w.y, r.w.z, r.f.x * r.v * .8, 4 + Math.random() * 4, r.f.z * r.v * .8, Math.random() < .5 ? 0xffb02a : 0xff4a1a, .4, .5, -2, 6);
    if (r.heat >= 1) { r.heat = 0; if (hurt(r, 'magma')) { r.v = Math.max(r.v, 34); if (mine(r)) X.say('Scottato', 'bad'); } }
  }
  function step(r, dt) {
    const c = r.c; let p = r.path; X.dt = dt;
    /* mondo parallelo: lampo all'ingresso e regole sue */
    const dz = zoneOf(p, r.s, r, 'dim'), ru = dz && (dz.rule || dz.dimDef && dz.dimDef.rule) || null; if (dz !== r.dim) { if (mine(r) && X.st === 'race') { snd(dz ? 'dive' : 'surface'); X.vib(30); } r.dim = dz; } if (ru && ru.timeScale) dt *= clamp(ru.timeScale, .5, 1.4);
    if (p === main && !r.fall && r.jcd <= 0 && X.st !== 'count') { const nz = zoneOf(p, r.s, r, 'railnet'); if (nz && snapNet(r, nz)) p = r.path; }
    if (!r.rem) rise(r); const rail = p.kind === 'rail', s00 = r.s; p.at(r.s, A);
    for (const k of TIMERS) if (r[k] > 0) r[k] = Math.max(0, r[k] - dt); if (r.hopN && r.hopT <= 0 && !r.air) r.hopN = 0; r.fat = Math.max(0, r.fat - dt * .22); if (r.use && (r.use.t += dt) > .8) r.use = null;
    /* quanto sta guidando davvero (0..1): chi non tocca niente non viene aspettato né aiutato */ if (r.human) r.att = damp(r.att ?? 1, Math.abs(r.c.steer) > .08 || r.c.drift || Math.abs(r.c.sy) > .1 ? 1 : 0, .28, dt);
    const go = X.st !== 'count', stun = r.stun > 0, as = assist(r), z = r.zone = zoneOf(p, r.s, r), zk = z ? z.k : ''; r.gv = GRAV * (has('lunare') ? .6 : 1) * (zk === 'lowgrav' ? z.g || .45 : 1) * (ru && ru.grav ? clamp(ru.grav, .2, 2) : 1); const drp = zk === 'drop', fly_ = zk === 'glide' || drp;
    if (fly_ && !r.glide && !r.fall && go) { r.glide = true; r.dive = drp; r.aero = 0; r.flap = .25; r.rollB = !!r.c.drift; if (!r.air || r.vy < 9) fly(r, 10, true); r.real = true; r.hop = false; endDrift(r, true); r.held = false; r.trick && doneTrick(r); stat(drp ? 'tuffo' : 'volo'); if (mine(r)) snd(drp ? 'wind' : 'wings'); }
    else if (!fly_ && r.glide) { r.glide = false; r.glideEnd = true; r.airT = 0; r.up2 = false; r.aero = 0; r.vy = clamp(r.vy, -9, 5); if (mine(r)) snd('wingsIn'); }
    r.wing = to(r.wing, r.glide ? r.dive ? .4 : 1 : 0, dt * (r.glide ? 3.2 : 2.4)); r.mode = r.glide ? r.dive ? 'tuffo' : 'volo' : r.wing > .5 && r.air ? 'volo' : zk === 'water' ? 'acqua' : 'strada'; const wat = r.mode === 'acqua', vol = r.glide, fl_ = wat ? fluidOf(z) : null; r.fluid = wat ? z.fluid || 'acqua' : null; r.surf = to(r.surf, wat ? 1 : 0, dt * 3); r.muro = 0; let sx = 0; if (wat && !r.air) { const g = p.ground(r.s, r.x, X.time); sx = (p.ground(r.s, r.x + 1.6, X.time) - p.ground(r.s, r.x - 1.6, X.time)) / 3.2; r.muro = clamp((p.ground(r.s + 2.5, r.x, X.time) - g) / 2.5, -.4, .4); } if (wat) liquid(r, z, fl_, dt); else r.heat = 0;
    /* sterzo: il pollice comanda, ma con una velocità massima di variazione. Entra morbido, si raddrizza svelto */
    /* pollice nervoso: quando torni indietro lo sterzo ti anticipa e frena la deriva; il fondo corsa si apre solo se lo tieni */
    const r0 = stun ? 0 : c.steer; r.dr = damp(r.dr, clamp((r0 - r.r0) / dt, -9, 9), 14, dt); r.r0 = r0; const ret = !r.human && !r.drift && !vol && (r.dr * r0 < 0 || r.dr * r.sm < 0), raw = ret ? clamp(r0 + r.dr * .13 * as, -1, 1) : r0, rate = r.human ? 40 : raw * r.sm < 0 ? 26 : Math.abs(raw) > Math.abs(r.sm) ? 5.3 : 18; r.hold = Math.abs(r.sm) > .6 && r.dr * r.sm > -.5 ? Math.min(1, r.hold + dt * 1.8) : Math.max(0, r.hold - dt * 5);
    r.sm = to(r.sm, raw, rate * r.st.man * dt); const steer = r.sm * (r.drift || vol ? 1 : 1 - (r.human ? .08 : .3) * as * (1 - r.hold) * Math.abs(r.sm));
    /* surf: una curva piena carica il bordo (r.carv), cambiare lato la scarica in velocità. Serpeggiare rende, andare dritti no */
    if (wat && !r.air && go && !stun) { const vo = r.human ? voglia(r) : r.sm, a = Math.abs(vo), d = Math.sign(vo); if (a > .35) { if (r.carvS && r.carvS !== d && r.carv > .3) { boost(r, .25 + r.carv * .55, .95 + r.carv * .05, .6, r.carv > .8); stat('carv'); if (mine(r)) { snd('splash'); X.vib(10); } puff(r, 5 + r.carv * 9 | 0, fluidOf(r.zone).c, 10); r.carv = 0; } r.carvS = d; r.carv = Math.min(1, (r.carv || 0) + a * dt * 1.5); } else r.carv = Math.max(0, (r.carv || 0) - dt * .8); } else if (!wat) r.carv = 0;
    if (wat && !r.air) { const vo = r.human ? voglia(r) : r.sm; if (Math.abs(vo) > .7) { const d = Math.sign(vo); if (r.carve && r.carve !== d && r.carT > 0) surfTrick(r, 'cutback', 1.8); r.carve = d; r.carT = .7; } }
    if (go && c.be && !stun) { if (r.en >= 25 && r.boost < .9) { r.en -= 25; boost(r, 1.3, 1, 1, true); if (mine(r)) { snd('boost'); X.vib(20); bump(.22); } X.fx.burst(vb.copy(r.w).addScaledVector(r.f, -1.4), 12, [r.d.glow, 0xffffff], 9, .3, .35, 0, va.copy(r.f).multiplyScalar(r.v * .55)); } else if (mine(r) && r.en < 25) X.say('Aria finita: fai trick', 'bad'); } c.be = false;
    if (c.ie) { if (go) useItem(r); c.ie = false; if (mine(r)) X.hudItem(); }
    if (mech && mech.step && go && !r.fin) { M.path = p; mech.step(r, dt, X.time, M); if (r.path !== p) { p = r.path; p.at(r.s, A); } }
    const lim = limS(p, r.s), kv = A.k * r.v * r.v;
    if (go && !p.rail && p.kind !== 'rail' && !r.led && !stun && !vol) drifting(r, steer, dt, lim); else if (r.drift) endDrift(r, !stun);
    /* velocità: dipende da dove sei e da come guidi */
    const ai = r.human ? 1 : r.ai.k || 1, gap = lead && lead !== r ? lead.prog - r.prog : 0; let top = BASE * r.st.top * (1 + r.flow * .035) * ai * (1 + r.slip * (has('scia') ? .14 : .07)) * (r.human ? .95 + .05 * Math.min(1, (r.att ?? 1) * 1.6) + (r.att ?? 1) * clamp((gap - 60) / 700, 0, .045) : 1);
    if (!r.drift && !rail && !r.led && !r.air) top *= 1 - .075 * clamp((Math.abs(kv) - 22) / 70, 0, 1) * (.3 + .7 * clamp(.5 - r.x * Math.sign(kv) / lim * .5, 0, 1)); // curva presa larga = si perde
    if (wat) top = top * (r.human ? .955 + .05 * Math.min(1, Math.abs(r.lv) / 9) + .03 * (r.carv || 0) : 1) * fl_.top * r.st.wat * (r.air ? 1 : 1 - r.muro * fl_.sal) + (+z.flow || 0); else if (zk === 'conveyor' && !r.air) top += +z.flow || 0; else if (zk === 'mud' && !r.air) top *= .74; else if (zk === 'ice') top *= 1.03;
    if (drp) top = Math.max(top, 66 + Math.min(10, r.airT * 5)) + (r.c.sy < 0 ? 6 : -9) * Math.abs(r.c.sy); else if (vol) top = top * 1.07 * (r.human && X.time - (r.rgT ?? -9) < 1.6 ? 1.04 : 1) * r.st.air + r.aero;
    if (r.boost > 0) top = Math.max(top, VB * r.bk * lerp(1, ai, .85)); if (r.star > 0) top = Math.max(top, 79); if (rail || r.led) top = Math.max(top, 59 * (rail ? clamp(p.len / Math.max(1, ((p.s1 - p.s0) % L + L) % L), 1, 1.3) : 1)); /* chi fa il giro largo sul rail non perde tempo */ if (r.mag > 0) top *= 1.2; if (r.ink > 0) top *= .9; if (r.slow > 0 && r.star <= 0) top *= .62; if (stun) top = 22;
    if (!drp) top *= A.t.y < 0 ? 1 + Math.min(.6, -A.t.y) * .3 : 1 - Math.min(.55, A.t.y) * .17;
    if (ru && ru.topMult) top *= clamp(ru.topMult, .6, 1.3); top = Math.min(top, VMAX); const fl = p.flowAt ? p.flowAt(r.s, r.x, X.time) : null; if (fl != null && fl === fl && !r.air) top *= clamp(fl, .5, 1.5); top = go ? Math.max(12, top) : 0;
    /* niente pedali: si va avanti da soli. A tutto sterzo in una curva oltre il limite di aderenza il board striscia e rallenta: così la curva stretta si chiude, ma piano. Chi derapa la fa in velocità */
    if (r.human && go && !r.drift && !r.air && !vol && !rail && !r.led && !(r.scr > 0)) top *= 1 - .3 * clamp((Math.abs(r.sm) - .72) / .28, 0, 1) * clamp((Math.abs(kv) * domanda(GU.strada, as) - 34) / 34, 0, 1);
    r.v += (top - r.v) * (1 - Math.exp(-(r.v < top ? (r.botT > 0 ? .8 : r.boost > 0 ? 5.5 : vol ? 2.4 : 1.3 * r.st.acc + (A.t.y < -.08 ? -A.t.y * 2.4 : 0)) : r.slow > 0 ? 5 : r.boost > 0 ? 3 : 2.1) * dt)); if (r.v < .05) r.v = 0; if (zk === 'boostfloor' && !r.air && go) boost(r, .28, .98, r.boost > 0 ? 0 : .5);
    if (r.mag > 0) { const t = r.magT, d = t ? t.prog - r.prog : 0; if (!t || d < 5 || d > 260) { r.mag = 0; if (t && d < 9) { boost(r, .9, 1.02); say(r, 'Fionda'); } } }
    /* laterale: un'unica velocità r.lv, sempre continua. Il centro della carreggiata è il riferimento, la curva spinge fuori e l'aiuto ne assorbe una parte */
    r.wall = 0; const push = r.air || vol ? kv * .02 : CF * kv * (1 - .56 * as) * (zk === 'ice' ? 1.15 : 1) + (wat && !r.air ? sx * fl_.onda - corrente(r.s, X.time) * fl_.corr : 0) + (mod() === 'vento' ? vento(X.time) * -6 : 0), LM = LATV * r.st.man * clamp(r.v / 46, .25, 1.06); let q = 0;
    if (rail) { r.x = 0; r.lv = 0; } else if (r.led) { r.x = damp(r.x, r.led.x, 18, dt); r.lv = 0; }
    else {
      const side = Math.sign(r.x), room = lim - Math.abs(r.x);
      if (r.human) {
        /* imbocco dei bivi: se sterzi verso una strada aperta e visibile la presa si allarga un poco */
        let spinta = 0; let bocca = 0; if (r.human && p === main && !r.drift && !vol && as > .04) for (const k of p.kids) { if (k.kind === 'rail') continue; const d = wrap(k.s0 - r.s), sb = Math.sign(k.x0); if (d > 50 || d < -60 || !(steer * sb > .22) || !kidOpen(k, r) || d <= 0 && !near(k, r.s, n2)) continue; bocca = sb; spinta = sb * clamp(((d > 0 ? k.x0 : n2.x) - r.x) * sb * 1.3, 0, 7) * Math.min(1, as * 2); break; }
        const lat = (wat && !r.air ? -(sx * fl_.onda - corrente(r.s, X.time) * fl_.corr) * 1.6 : 0) + (mod() === 'vento' ? vento(X.time) * 9 : 0) + spinta * 3 + (r.mag > 0 && r.magT && r.magT.path === p && !r.air ? clamp(r.magT.x - r.x, -1, 1) * 14 : 0);
        guida(r, steer, A.k, dt, as, zk, lat);
        if (as > .75 && !r.air && !bocca && steer * side < .8 && r.lv * side > 0) r.lv = side * Math.min(r.lv * side, Math.max(0, room) * 6 + .2); // solo con l'aiuto al massimo: il bordo ti trattiene
      } else {
        if (r.drift && !r.air) { const e = steer * r.drift, on = clamp(A.k * r.drift * 60, 0, 1); q = r.drift * (lerp(3.2, -1.6, on) + (e > 0 ? e * lerp(2.5, 7.2, on) : e * 8.5)) * r.st.man; }
        else q = steer * LM * (vol ? (r.dive ? 1.25 : 1.55) * r.st.air : r.air ? .74 * r.st.air : 1) - push;
        if (r.mag > 0 && r.magT && r.magT.path === p && !r.air) q += clamp(r.magT.x - r.x, -1, 1) * 5;
        /* cuscino: vicino al bordo la spinta verso fuori si spegne, a meno che non sterzi deciso apposta */
        /* chi guida deve guidare: il cuscino resta ai bot, a chi sta già sterzando verso l'interno e a chi sceglie l'aiuto massimo */ const soft = r.drift ? 1 : r.ai.want == null && (r.human ? as > .75 && steer * side < .8 || as > .04 && steer * side < -.12 : steer * side < .8) ? 1 : 0; if (soft && !r.air && q * side > 0) q = side * Math.min(q * side, Math.max(0, room - (r.drift ? .5 : .15)) * (r.drift ? 3.4 : 4.5));
        if (vol) { const rest = wrap(z.b - r.s), W = lerp(Math.min(limS(p, z.b + 4), lim), z.w ? Math.min(z.w / 2, Math.max(lim, 8)) : lim, smooth((rest - 25) / 110)) - 1; if (Math.abs(r.x) > W - 4) q -= side * clamp(Math.abs(r.x) - W + 4, 0, 6) * 3.2; }
        const lag = (vol ? LAG.volo : r.air ? 4.6 : wat ? fl_.lag * r.st.wat * r.st.wat : LAG[zk] || (r.drift ? 6.5 : Math.abs(q) < Math.abs(r.lv) || q * r.lv < 0 ? 20 : 9)) * r.st.man; r.lv += (q - r.lv) * (1 - Math.exp(-lag * dt));
        if (soft && !r.air && r.lv * side > 0) r.lv = side * Math.min(r.lv * side, Math.max(0, room) * 9 + .2);
      }
      r.x += (r.pipe ? -side * 3.2 : r.lv) * dt; const pipe = p.pipeAt ? p.pipeAt(r.s) : 0, sd = Math.sign(r.x);
      if (Math.abs(r.x) > lim) {
        if (p === main) { tryJoin(r, dt); if (r.path !== p) return finishStep(r, dt, go); }
        else if (back(p, r.s, nr, r.x) && Math.abs(nr.y) < 1.7 && Math.abs(nr.x) < hwS(main, nr.s) - .3 && r.jcd <= 0 && !holeAt(main, nr.s, nr.x)) { const y = nr.y; toMain(r, nr, nr.x, Math.max(0, y + r.h)); r.jcd = .4; if (!r.air) { const g = ground(r); if (r.h > g + .5) r.air = true; else r.h = r.g = g; } return finishStep(r, dt, go); }
        const out = r.lv * sd; r.x = sd * Math.max(lim, Math.abs(r.x) - 14 * dt); if (Math.abs(r.x) - lim < .3) r.x = sd * lim;
        if (pipe > .5 && !r.air && out > 4 && go && !stun) { fly(r, 10 + Math.min(8, out * .55), true); r.pipe = true; r.lv = -sd * 3; stat('pipe'); if (mine(r)) { snd('bigair'); X.say('Tocca Salto: trick', 'tip'); } }
        else if (!r.air) {
          if (c.jump && !stun && r.v > 26 && r.wallT < 3) { // parete: tieni Salto sul bordo
            r.wall = sd; r.wallT += dt; if (!r.wallOn) { r.wallOn = true; combo(r, 'wall', 'Wallride', 90); stat('wallride'); if (mine(r)) snd('wall'); } r.combo.t = .75; r.combo.score += 80 * dt; r.en = Math.min(100, r.en + RIC(r) * (7 * dt)); spark(r, sd * .8); r.lv = sd * .5;
          } else if (r.human) { /* bordo: ci si struscia, non ci si pianta. Un tocco all'impatto secondo quanto era deciso, poi velocità che cala finché resti a contatto; lo sterzo verso l'interno stacca subito */
            if (out > 3 && !(r.urtoT > X.time) && r.star <= 0) { const k = clamp((out - 3) / 20, 0, 1); r.v *= 1 - .04 * k; r.urtoT = X.time + .5; stat('urto'); if (k > .7) endDrift(r, false); if (mine(r)) { snd(wat ? 'splash' : 'bump'); X.vib(6 + 8 * k | 0); } spark(r, sd * .8, 2 + 4 * k | 0); }
            if (out > 0) r.lv = damp(r.lv, 0, 16, dt); r.edgeT += dt; r.boost = Math.max(0, r.boost - dt * .4); r.v -= Math.max(0, r.v - 40) * 1.1 * dt; /* v3.8: rallenta un pochino e basta, 50 -> circa 45 */ if (!wat) r.scr = .12; spark(r, sd * .8, 1);
          } else { r.edgeT += dt; if (out > 0) r.lv = 0; r.v -= r.v * .42 * dt; if (!wat) r.scr = .12; if (mine(r) && X.now - r.dbg > .35) { r.dbg = X.now; snd(wat ? 'splash' : 'bump'); bump(.12); } }
        } else if (out > 0) { r.lv = r.human ? damp(r.lv, 0, 14, dt) : 0; if (r.human && vol) { if (out > 5 && !(r.urtoT > X.time)) { r.urtoT = X.time + .35; stat('urto volo'); } r.v -= Math.max(0, r.v - 42) * .7 * dt; } }
      } else if (p === main) { tryJoin(r, dt); if (r.path !== p) return finishStep(r, dt, go); }
    }
    if (r.human && !rail && !r.led) r.th = damp(r.th, clamp(r.lv / Math.max(24, r.v) * .75 + (r.om || 0) * .16, -.5, .5), 16, dt); else r.th = rail || r.led ? damp(r.th, 0, 10, dt) : clamp((r.lv + (r.air || wat ? 0 : push)) / Math.max(24, r.v), -.5, .5);
    if (!r.wall) { if (r.wallOn && !r.air && go && !stun) { fly(r, 8.5, true); r.h += .05; r.lv = -Math.sign(r.x) * 9; r.combo.t = .75; if (mine(r)) snd('jump'); } r.wallOn = false; r.wallT = Math.max(0, r.wallT - dt * 1.5); }
    /* salto e trick */
    if (rail || r.led) {
      if (r.h < .1) spark(r, 0, 2); r.held = false; if (rail && netOf(p)) { netRail(r, dt); if (go) advance(r, r.v * dt); return finishStep(r, dt, go); }
      if (c.je && Math.abs(voglia(r)) > .35) { const d = Math.sign(voglia(r)); if (rail ? leaveRail(r, d) : (r.led = null, r.grind = null, fly(r, 9, true), r.lv = d * 8, r.jcd = .5, true)) { c.je = false; return finishStep(r, dt, go); } }
      if (r.grind) grindRun(r, dt); c.je = false; const base = r.led ? r.led.h || .9 : 0; r.vy -= 18 * dt; const su = r.h > base + .02; r.h = Math.max(base, r.h + r.vy * dt); if (r.h === base) { if (su && r.vy < -4) railLand(r); r.vy = 0; }
    } else if (!r.air) {
      if (go && c.jump && !stun) { r.held = true; r.ch = Math.min(1, r.ch + dt / .6); } else if (r.held) { const ch = r.ch; r.held = false; r.ch = 0; if (go && !stun) { fly(r, 8.6 + ch * 6.6, false); r.h += .05; if (mine(r)) snd('jump'); } } c.je = false;
    } else if (r.glide) r.held = false; else { r.held = false; if (!stun && !r.fall) trickInput(r); c.je = false; }
    runTrick(r, dt);
    if (go) { advance(r, Math.sqrt(Math.max(1, r.v * r.v - r.lv * r.lv)) / clamp(1 - A.k * r.x, .6, 1.5) * dt); if (r.path === p && !r.fin) lineStep(r, s00); scena(r, dt); }
    finishStep(r, dt, go);
  }
  /* ---------- rete di rail: niente strada, si salta da un rail all'altro ----------
     Salto = trick sul posto, Salto + stick = rail vicino da quel lato. Se di là non c'è niente un aggancio ti riporta
     sul tuo (perdi un filo di velocità); se insisti subito cadi e rientri in un attimo. */
  const nets = () => track.nets || [], railsOf = n => n && (n.rails || n.kids || n.paths) || [];
  const pathOf = q => q == null ? null : typeof q === 'number' ? main.kids[q] : q.path || q.rail || q;
  const netOf = p => p.net || nets().find(n => railsOf(n).some(q => pathOf(q) === p));
  function snapNet(r, z, far = 900) {
    let b = null, bd = 1e9, bs = 0; const F = B; main.at(r.s, F); va.copy(F.p).addScaledVector(F.r, r.x).addScaledVector(F.u, r.h); const N = nets(), L_ = N.length ? railsOf(N.find(n => n.zone === z || Math.abs((n.a ?? -1e9) - z.a) < 3) || N[0]).map(pathOf) : main.kids.filter(k => k.kind === 'rail');
    for (const k of L_) if (k && k.P && kidOpen(k, r) && !(k.secret && !r.human && !r.wild)) for (let i = 0; i < k.N - 4; i++) { const d = k.P[i].distanceToSquared(va); if (d < bd) { bd = d; b = k; bs = i * k.ds; } }
    if (!b || bd > far) return false; const h = Math.max(0, r.h * .3); X.switchTo(r, b, bs, 0, h); r.xf = .5; r.glide = false; grindOn(r); r.h = h; r.netX = -9; stat('rete'); return true;
  }
  function netRail(r, dt) {
    const c = r.c, p = r.path; r.xf = Math.max(0, r.xf - dt);
    if (r.fall) { r.vy -= GRAV * dt; r.h += r.vy * dt; c.je = false; if (r.h < -4) { r.h = 0; r.vy = 0; r.fall = false; r.off.set(0, 0, 0); r.v = 48; r.inv = 1.5; r.xf = 0; stat('caduta'); if (mine(r)) { snd('fall'); X.flash = .4; } } return; }
    r.rjb = Math.max(0, (r.rjb || 0) - dt); if (r.h > .25 && !r.glide) { if (c.je && (r.vy < 0 && r.h < 1.5 || r.trick && (r.up || r.trick.t >= .6))) r.rjb = .3; else trickInput(r); }
    else if ((c.je || r.rjb > 0) && r.stun <= 0) { r.rjb = 0; if (r.h > .02 && r.vy < 0) railLand(r);
      const d = Math.abs(voglia(r)) > .28 ? Math.sign(voglia(r)) : 0; if (!d) railHop(r); else { r.vy = 8.2; r.h += .05; if (mine(r)) snd('jump'); }
      if (d) { const q = track.nextRail ? track.nextRail(p, r.s, d) : null, k = pathOf(q); if (k && k !== p) { const s = clamp(q !== k && q.s != null ? q.s : r.s / p.len * k.len, 0, k.len - 6), h = r.h; X.switchTo(r, k, s, 0, h); r.xf = .55; r.vy = 8.2; combo(r, 'salto' + (r.tn & 1), 'Cambio rail', 110); r.tn++; stat('cambiorail'); } else if (X.time - r.netX < 1.6) { r.fall = true; r.vy = 6; drop(r); r.trick = null; } else { r.netX = X.time; r.v *= .92; r.off.addScaledVector(A.r, d * 1.6); X.fx.burst(r.w, 8, [0xffffff, r.d.glow], 8, .3, .4, 6); if (mine(r)) snd('bounce'); stat('aggancio'); } }
    }
    c.je = false; if (r.fall) return;
    if (r.h > 0 || r.vy > 0) { r.vy -= 19 * dt; r.h += r.vy * dt; if (r.h <= 0) { r.h = 0; r.vy = 0; railLand(r); } } else if (r.grind) { r.grind.t += dt; cambia(r); r.combo.score += 60 * dt; r.en = Math.min(100, r.en + RIC(r) * (6 * dt)); }
    runTrick(r, dt); r.combo.t = Math.max(r.combo.t, .5);
  }
  const TIMERS = ['botT', 'stun', 'inv', 'shield', 'boost', 'star', 'mag', 'slow', 'jcd', 'ink', 'flick', 'dhop', 'hopT', 'actT', 'wvT', 'dlT', 'hitT', 'nmT', 'recG', 'surfT', 'carT'];
  /* volo: stick su = sali (piano), giù = picchiata (veloce). Il corridoio è morbido e verso la fine ti riporta giù da solo */
  function glideStep(r, dt) {
    /* comando diretto: stick su = sali, giù = scendi, lasciato = tieni la quota. Salto = colpo d'ala, Derapa = avvitamento.
       La picchiata dà velocità, la salita ne toglie poca. Un anello vicino alla tua linea ti accompagna dentro, solo se stai guidando */
    const z = r.zone || {}, top = z.top || (r.dive ? 12 : 24), c = r.c, sy = r.stun > 0 ? 0 : clamp(c.sy, -1, 1), end = z.b != null ? wrap(z.b - r.s) : 99, guida = Math.abs(sy) + Math.abs(c.steer) > .12;
    r.fermo = guida ? 0 : (r.fermo || 0) + dt; let q = r.dive ? sy * 16 : sy > 0 ? sy * 19 * r.st.air : sy < 0 ? sy * 22 : r.fermo > 1.4 ? -3.5 : 0;
    r.flap = Math.max(0, r.flap - dt); r.rollT = Math.max(0, r.rollT - dt); const live = r.stun <= 0 && end > 25;
    if (c.je && live && r.flap <= 0) { r.flap = .5; r.vy = Math.max(r.vy, 0) + (r.dive ? 8 : 12); stat('colpo'); FXS('polvere', r.w, { col: 0xffffff }); if (mine(r)) { snd('flap'); X.vib(12); } }
    c.je = false;
    if (c.drift && !r.rollB && live && r.rollT <= 0) { const d = Math.abs(voglia(r)) > .15 ? Math.sign(voglia(r)) : Math.sign(r.lv) || 1; r.rollT = .8; r.lv = d * 27; r.sm = d; r.inv = Math.max(r.inv, .4); if (!r.trick) { setTrick(r, 'barrel'); if (r.trick) r.trick.dir = d; } if (mine(r)) { snd('roll2'); X.vib(12); } }
    r.rollB = !!c.drift;
    for (const u of P.lifts) if (Math.abs(wrap(u.s - r.s)) < u.r * 1.6 && Math.abs(u.x - r.x) < u.r) { q += 12 * (u.pow || 1); r.aero = Math.min(14, r.aero + 12 * dt); if (!r.up2) { r.up2 = true; if (mine(r)) snd('updraft'); } }
    if (guida && !r.dive) for (const g of P.rings) { const d = wrap(g.s - r.s); if (d < 4 || d > 75) continue; const T = d / Math.max(30, r.v), ex = g.x - (r.x + r.lv * T * .5), eh = g.h - .8 - (r.h + r.vy * T * .5); if (Math.abs(ex) < g.r * 1.9 && Math.abs(eh) < g.r * 1.9) { const k = (r.human ? .45 * assist(r) * 2 : 1) * (1 - d / 90); r.lv += clamp(ex, -7, 7) * k * 2.2 * dt; q += clamp(eh, -7, 7) * k; } break; }
    q = Math.min(q, (top - r.h) * 3); q = Math.max(q, (1.7 - r.h) * 4); if (end > 0 && end < 62) q = lerp(q, clamp((2.6 - r.h) / Math.max(.3, end / Math.max(30, r.v)), -24, 6), smooth(1 - end / 62));
    r.vy = damp(r.vy, q, r.flap > .3 ? 2.2 : 9.5, dt); r.h = clamp(r.h + r.vy * dt, .6, top + 4); r.airT += dt;
    r.aero = clamp(r.aero + ((r.vy < 0 ? -r.vy * .75 : -r.vy * .3) - r.aero * .55) * dt, -4, 16); if (r.human && r.fermo > 1.2 && !r.dive) r.aero = Math.max(-16, r.aero - 20 * dt); // chi non guida plana piano e resta indietro
    for (const g of P.rings) { const d = wrap(g.s - r.s); if (d < .5 && d > -2.5 && Math.abs(g.x - r.x) < g.r && Math.abs(g.h - r.h - .8) < g.r && r.rg !== g.i) { r.rg = g.i; r.rgT = X.time; boost(r, .75, .99, .8); r.en = Math.min(100, r.en + RIC(r) * (4)); stat('anello'); g.hot = X.now; if (g.o) g.o.hot = X.now; puff(r, 10, [0xffd21f, 0xffffff]); if (mine(r)) { snd('ring', g.i % 6); X.vib(10); } } }
  }
  function finishStep(r, dt, go) {
    const p = r.path; let p2 = p;
    if (!Number.isFinite(r.s + r.x + r.h + r.v + r.lv + r.vy)) { stat('nan'); r.s = Number.isFinite(r.ok) ? r.ok : 0; r.x = r.h = r.vy = r.lv = r.sm = r.th = 0; r.v = 30; respawn(r); }
    if (r.led) { const d = wrap(r.s - r.led.s); if (p !== main || d > 0 || d < -(r.led.len || 12) - 4) { r.led = null; r.grind = null; fly(r, 8, true); r.combo.t = .75; r.jcd = .35; } }
    if (r.glide) { if (p !== main) r.glide = false; else { glideStep(r, dt); muri(r, 0, dt); } }
    else if (p.kind !== 'rail' && !r.led) {
      const g = ground(r), ho = holeAt(p, r.s, r.x), wat = r.mode === 'acqua';
      if (r.air) {
        r.airT += dt; r.vy -= r.gv * dt * (r.glideEnd ? .75 : 1); r.h += r.vy * dt; if (r.h > g + 2) muri(r, g, dt); if (ho && r.h < -.6) r.fall = true;
        if (r.h <= g && r.vy < 0 && !r.fall && !ho) { const hard = r.vy < -9, vy = r.vy; r.h = g; r.air = false; land(r, hard); r.vy = 0; r.lastVy = vy; } if (r.h < -.7 && r.vy < 0 && sotto(r, -r.vy * dt)) p2 = r.path; else if (r.h < -6.5) respawn(r);
      } else if (g < r.g - .45) { const up = r.gr > 3.4; r.h = r.g; const hb = r.held ? 2.5 + r.ch * 5.5 : 0; fly(r, up ? Math.max(12.3, r.v * .21) + hb : 2, true); if (up) stat('rampa'); if (mine(r) && up) { snd('jump'); X.say('Tocca Salto: trick', 'tip'); } }
      else if (ho) fly(r, 0, false);
      else {
        const sl = (g - r.g) / dt; if (wat && (r.gr > 5.5 || r.gr > 3 && r.held) && sl < r.gr * .45 && r.wvT <= 0 && r.v > 30 && go) { const hb = r.held ? 2 + r.ch * 5 : 0; r.h = g; r.wvT = 1.1; const pf = fluidOf(r.zone).pop; fly(r, clamp(5 + r.gr * .85, 7.5, 13) * r.st.wat * pf + hb, true); r.wave = true; stat('onda'); puff(r, 14, fluidOf(r.zone).c, 13); if (mine(r)) { snd('splash'); X.say('Onda: trick', 'tip'); } }
        else { if (wat && r.gr > 1.7 && r.gr <= 3.6 && sl < 0 && go && r.v > 34) surfTrick(r, 'floater', 2.6); const d = g - r.h; if (Math.abs(d) > .35) { p.at(r.s, A); r.off.addScaledVector(A.u, -d); if (d > 1.1) r.v *= .92; } r.h = wat ? clamp(damp(r.h, g, 16, dt), g - .12, g + .35) : g; }
        if (p === main) r.ok = r.s;
      }
      if (p2 !== p || r.path !== p) { r.gr = 0; r.prog = r.lap * L + X.mainS(r); return; } // atterrato altrove: si riparte dal passo dopo
      r.gr = r.air ? 0 : damp(r.gr || 0, clamp((g - r.g) / dt, -30, 30), 30, dt); r.g = r.air ? 0 : g;
      /* muretti in mezzo alla pista: ci si aggancia passandoci sopra */
      if (p === main && r.jcd <= 0 && !r.fall && r.stun <= 0) for (const q of P.props) if (q.k === 'ledge') { const d = wrap(r.s - q.s); if (d > -(q.len || 12) - 1 && d < -2.5 && /* q.s è la fine del muretto */ Math.abs(r.x - (q.x || 0)) < (r.air ? 1.9 : 1.15) && r.h < (q.h || .9) + 2.5) { r.led = q; r.h = Math.max(r.h, q.h || .9); grindOn(r); r.vy = 0; if (mine(r)) snd('ledge'); stat('muretto'); break; } }
    }
    if (go && r.h < 1.2) for (const d of p.pads) if (Math.abs(r.s - d.s) < 5.4 && Math.abs(r.x - d.x) < 3.1 && r.boost < .7) { boost(r, .8, .98); if (mine(r)) { snd('pad'); X.vib(15); } }
    if (r.combo.n && !r.air && !r.grind && !r.wall) { r.combo.t -= dt; if (r.combo.t <= 0) bank(r); }
    if (go) flowStep(r, dt); r.prog = r.lap * L + X.mainS(r); r.scr = Math.max(0, (r.scr || 0) - dt);
    /* scia d'acqua: più è decisa la virata, più alza */
    if (r.mode === 'acqua' && !r.air && r.v > 20 && (mine(r) || r.w.distanceToSquared(X.cam.position) < 2500) && Math.random() < dt * 60 * (.25 + Math.abs(r.lv) * .06)) { const sd = r.lv > 0 ? -1 : 1; X.fx.emit(r.w.x + r.rt.x * sd * .5 - r.f.x, r.w.y - .3, r.w.z + r.rt.z * sd * .5 - r.f.z, r.f.x * r.v * .55 + r.rt.x * sd * (3 + Math.abs(r.lv) * .6), 3 + Math.random() * (2 + Math.abs(r.lv) * .5), r.f.z * r.v * .55 + r.rt.z * sd * (3 + Math.abs(r.lv) * .6), fluidOf(r.zone).c[Math.random() < .5 ? 0 : 1], .42, .5, 16); }
  }
  /* chi cade e trova sotto di sé un'altra strada ci atterra (se non è un salto di gara esagerato): griglia dei campioni di tutte le strade */
  const CG = 12; let GRI = null; const gk = (a, b) => a * 73856 + b;
  function griglia() { GRI = new Map(); track.paths.forEach((p, j) => { if (p !== main && p.kind !== 'road' && p.kind !== 'high') return; for (let i = 0; i < p.N; i += 2) { const s = i * p.ds; if (p.hole(s) || p.bare(s)) continue; const k = gk(Math.floor(p.P[i].x / CG), Math.floor(p.P[i].z / CG)); let l = GRI.get(k); if (!l) GRI.set(k, l = []); l.push(j, i); } }); }
  function sotto(r, dh) {
    if (!GRI || r.path.kind === 'rail') return false; r.path.at(r.s, A); va.copy(A.p).addScaledVector(A.r, r.x).addScaledVector(A.u, r.h); const a = Math.floor(va.x / CG), b = Math.floor(va.z / CG), me = X.mainS(r); let bt = 1e9, bp = null, bs = 0, bx = 0;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = GRI.get(gk(a + i, b + j)); if (l) for (let e = 0; e < l.length; e += 2) { const p = track.paths[l[e]], n = l[e + 1]; if (p === r.path && Math.abs(n * p.ds - r.s) < 30 || p !== main && !kidOpen(p, r)) continue; vb.subVectors(va, p.P[n]); const t = vb.dot(p.T[n]), y = vb.dot(p.U[n]), x = vb.dot(p.R[n]); if (Math.abs(t) > p.ds * 1.1 || y > .05 || y < -Math.max(.5, dh * 1.6) || Math.abs(x) > p.hwAt(n * p.ds) - .3 || p.U[n].y < .3) continue; if (Math.abs(t) - y < bt) { const s = clamp(n * p.ds + t, 0, p.len - .1), g = wrap((p === main ? s : p.s0 + ((p.s1 - p.s0) % L + L) % L * s / p.len) - me); if (g > 260 || g < -500) continue; bt = Math.abs(t) - y; bp = p; bs = s; bx = x; } } }
    if (!bp) return false; const ms = me, hard = r.vy < -9; X.switchTo(r, bp, bs, bx, 0); r.fall = false; r.air = false; r.h = r.g = ground(r); r.jcd = .4; const d = X.mainS(r) - ms; if (d < -L / 2) { r.lap++; r.lapT = X.time; X.onLap(r); } else if (d > L / 2) r.lap--; land(r, hard); r.vy = 0; stat('ripresa'); return true;
  }
  /* si rientra poco dopo il punto in cui si è caduti, mai dentro un buco o un volo */
  function respawn(r) {
    let s = r.path === main ? r.s : X.mainS(r), n = 0; const nz = zoneOf(main, s, r, 'railnet'); if (!nz) for (const q of main.gaps) if (s > q.a - 4 && s < q.b + 2) s = q.b + 8; s = ((s % L) + L) % L; const bad = u => { const z = zoneOf(main, u, r); return holeAt(main, u, 0) || holeAt(main, (u + 6) % L, 0) || z && (z.k === 'glide' || z.k === 'drop' || z.k === 'railnet'); }; while (!nz && bad(s) && n++ < 400) s = (s + 4) % L;
    if (s < X.mainS(r) - L / 2) { r.lap++; r.lapT = X.time; X.onLap(r); }
    r.path = main; r.s = s; r.x = clamp(r.x, -1, 1) * Math.min(3, limS(main, s)); r.h = 2.2; r.vy = 0; r.lv = r.sm = r.th = 0; r.v = 48; r.fall = false; r.glide = r.glideEnd = r.dive = false; r.air = true; r.hop = r.real = false; r.trick = null; r.grind = null; r.led = null; r.pipe = false; endDrift(r, false); drop(r); r.inv = 1.8; r.boost = .4; r.bk = .92; r.g = 0; r.off.set(0, 0, 0); r.hist.length = 0; r.prog = r.lap * L + r.s; stat('caduta'); if (mine(r)) { snd('fall'); X.flash = .3; X.resetCam(); }
    if (nz) { r.h = 1; snapNet(r, nz, 1e9); r.off.set(0, 0, 0); r.inv = 1.5; }
  }
  /* ciò che le mappe possono fare a un rider: vedi def.mech */
  const M = {
    path: null, boost: (r, t = 1, k = 1) => boost(r, t, k), launch(r, vy = 15) { if (r.led || r.grind) r.led = r.grind = null; r.h += .1; fly(r, vy, true); }, push(r, dx = 0, ds = 0) { r.lv = clamp(r.lv + dx, -26, 26); r.v = clamp(r.v + ds, 0, VMAX); },
    say: (r, t, c) => say(r, t, c), snd: (r, n) => { if (typeof r === 'string') snd(r); else if (mine(r)) snd(n); }, hurt: (r, k) => hurt(r, k || 'attore'), slow(r, t = .5) { r.slow = Math.max(r.slow, t); }, air(r, n) { r.en = clamp(r.en + n, 0, 100); }, give: r => { if (!r.rem) give(r); }, fx: X.fx, get time() { return X.time; }, get me() { return X.me; }, get riders() { return X.riders; }
  };

  /* ---------- oggetti ---------- */
  function draw_(r, gold) {
    const n = X.riders.length, gap = lead ? lead.prog - r.prog : 0, q = r.pl === 1 ? 0 : clamp(((r.pl || 4) - 1) / Math.max(1, n - 1) * .72 + clamp(gap / 220, 0, 1) * .4 + (gold ? .25 : 0), .12, 1), st = X.time - stormT < 18 || X.time < 15;
    let tot = 0; const w = ITEM_IDS.map(id => { const [a, b, c] = ITEM_W[id]; let v = q < .5 ? lerp(a, b, q * 2) : lerp(b, c, q * 2 - 1); if (id === 'nuvola' && st || r.pl === n && c === 0 || r.pl === 1 && !a) v = 0; if (id === r.lastI) v *= .25; tot += v; return v; });
    let k = Math.random() * tot; for (let i = 0; i < w.length; i++) if ((k -= w[i]) <= 0 && w[i]) return ITEM_IDS[i]; return 'scudo';
  }
  function give(r, gold) { /* v3.14: un oggetto solo alla volta. Se ne hai già uno ti tieni quello */ if (r.item) return; const id = draw_(r, gold); r.lastI = id; r.item = id; r.itemN = id === 'turbo3' ? 3 : 1; stat('presa:' + id); if (!r.human) r.ai.it = 1 + Math.random() * 4 * MINDS[r.i % 8][3] + 1; if (mine(r)) { snd('box'); X.hudItem(); } }
  function openBox(r, b) {
    b.t = 5; X.fx.burst(r.w, b.k === 2 ? 20 : 10, [0xffd21f, 0xff5436, 0xffffff], 9, .5, .4, 6, va.copy(r.f).multiplyScalar(r.v * .8)); if (r.rem) return;
    give(r, b.k === 2); if (b.k === 2) boost(r, .8, 1.02);
  }
  function ahead(r, max = 1e9) { let t = null, bd = max; for (const q of X.riders) { const d = q.prog - r.prog; if (q !== r && !q.fin && d > 2 && d < bd) { bd = d; t = q; } } return t; }
  const pi = r => track.paths.indexOf(r.path), rnd2 = v => +v.toFixed(1), pt = (r, o = 2.3) => vc.copy(r.w).addScaledVector(r.u, o);
  function addEnt(y, path, s, x, o, id) { P.ents.push({ y, path, s, x, o, id, age: 0, t: 5.5 }); if (P.ents.length > 16) P.ents.shift(); }
  function addShot(y, path, s, x, h, o, tg, th) { if (P.shots.length < 16) P.shots.push({ y, path, s, x, h, o, tg, vx: th, t: y === 'disco' ? 3.2 : 5, v: y === 'disco' ? Math.max(98, o.v + 32) : 112 }); }
  function used(r, id) { r.use = { id, t: 0 }; }
  function useItem(r) {
    const it = r.item; if (!it || r.stun > 0 || X.st === 'count' || !ITEMS2[it]) return; const m = mine(r), ev = X.net.ev; let spent = true; used(r, it);
    if (it === 'scudo') { r.shield = 8; ev({ k: 'u', r: r.i, y: it }); m && snd('shield'); }
    else if (it === 'turbo3') { boost(r, 1.05, 1.02, 1.2, true); ev({ k: 'u', r: r.i, y: it }); m && snd('boost'); if (--r.itemN > 0) spent = false; }
    else if (it === 'fumo') { for (let j = 0; j < 2; j++) { const s = r.path === main ? (r.s - 5 - j * 7 + L) % L : clamp(r.s - 5 - j * 7, 0, r.path.len), id = r.i + '-' + (++idN).toString(36) + (Math.random() * 1296 | 0).toString(36); addEnt('fumo', r.path, s, r.x, r, id); ev({ k: 'd', y: 'fumo', id, r: r.i, p: pi(r), s: rnd2(s), x: rnd2(r.x) }); } m && snd('ink'); }
    else if (it === 'impulso') { const t = ahead(r); addShot('impulso', r.path, r.s + 3, r.x, r.h, r, t, 0); ev({ k: 's', y: 'impulso', r: r.i, g: t ? t.i : -1, p: pi(r), s: rnd2(r.s), x: rnd2(r.x), a: 0, h: rnd2(r.h) }); m && snd('throw'); m && snd('shot'); }
    else if (it === 'dischi') { for (const a of [-12, 0, 12]) { addShot('disco', r.path, r.s + 3, r.x, r.h, r, null, a); ev({ k: 's', y: 'disco', r: r.i, g: -1, p: pi(r), s: rnd2(r.s), x: rnd2(r.x), a, h: rnd2(r.h) }); } m && snd('throw'); }
    else if (it === 'calamita') { const t = ahead(r, 250); ev({ k: 'u', r: r.i, y: it }); if (t) { r.mag = 3; r.magT = t; m && (snd('magnet'), X.say('Agganciato a ' + (t.nm || t.d.name), 'good')); } else boost(r, 1.2, 1); }
    else if (it === 'tamburo') { ev({ k: 'i', r: r.i }); drum(r); }
    else if (it === 'nuvola') { let n = 0; for (const q of [...X.riders].filter(q => q !== r && !q.fin && q.prog > r.prog).sort((a, b) => a.prog - b.prog)) if (n < 3) { n++; storm(r, q); ev({ k: 'l', r: r.i, g: q.i }); } if (!n) boost(r, 1.2, 1); m && snd('storm'); }
    else if (it === 'stella') { r.star = 5; ev({ k: 'u', r: r.i, y: it }); r.v = Math.min(79, r.v + 12); m && snd('star'); }
    if (spent) { stat('usa:' + it); r.item = null; r.itemN = 1; }
    if (m) X.hudItem();
  }
  /* temporale: la nuvola ti sta sopra 2,2 secondi con il cerchio che si stringe, poi il fulmine. In aria non ti prende */
  function storm(o, t) { stormT = X.time; P.drones.push({ y: 'nuvola', o, tg: t, t: 2.2 }); if (P.drones.length > 6) P.drones.shift(); if (mine(t)) { X.say('Temporale: salta al lampo', 'bad'); snd('storm'); } }
  /* tamburo: un anello che si allarga e sbalza chi è vicino; spazza via anche i colpi in arrivo */
  const DRUM = 19;
  function drum(r) {
    used(r, 'tamburo'); P.hits.push({ wave: r, t: .55, col: 0xb06bff }); if (mine(r) || r.w.distanceToSquared(X.me.w) < 3600) { snd('explode'); bump(mine(r) ? .4 : .3); } FXS('cupola', r.w, { r: DRUM, col: 0xb06bff, vel: va.copy(r.f).multiplyScalar(r.v), rt: r.rt, u: r.u, f: r.f });
    for (let i = P.shots.length - 1; i >= 0; i--) if (P.shots[i].path === r.path && P.shots[i].o !== r && Math.abs(P.shots[i].s - r.s) < DRUM + 8) P.shots.splice(i, 1);
    for (const q of X.riders) if (q !== r && !q.rem && q.path === r.path && Math.abs(r.path === main ? wrap(q.s - r.s) : q.s - r.s) < DRUM && Math.abs(q.h - r.h) < 7 && hurt(q, 'tamburo', r)) q.lv = Math.sign(q.x - r.x || 1) * 14;
  }
  /* eventi dagli altri telefoni: net.js ha già verificato mittente e tipi */
  function remote(e, r, p) {
    const g = Number.isInteger(e.g) ? X.riders[e.g] : null, s = p ? clamp(+e.s || 0, 0, p.len - .01) : 0, x = clamp(+e.x || 0, -22, 22), h = clamp(+e.h || 0, 0, 40);
    if (e.k === 'd' && p && e.y === 'fumo') { addEnt(e.y, p, s, x, r, String(e.id).slice(0, 12)); used(r, 'fumo'); }
    else if (e.k === 's' && p && (e.y === 'impulso' || e.y === 'disco')) { addShot(e.y, p, s, x, h, r, g, clamp(+e.a || 0, -14, 14)); used(r, e.y === 'disco' ? 'dischi' : 'impulso'); }
    else if (e.k === 'i') drum(r);
    else if (e.k === 'l' && g && g !== r) { storm(r, g); used(r, 'nuvola'); }
    else if (e.k === 'u' && ['scudo', 'turbo3', 'calamita', 'stella'].includes(e.y)) used(r, e.y);
    else if (e.k === 'b' && g && !g.rem && g !== r) { g.v *= .93; if (mine(g)) { snd('bounce'); bump(.3); } }
  }

  /* ---------- interazioni ---------- */
  const boxX = b => b.mv ? clamp(b.x0 + Math.sin(X.time * 1.3 + b.ph) * b.mv, -hwS(b.path, b.s) + 1.4, hwS(b.path, b.s) - 1.4) : b.x0;
  function interact(dt) {
    const R = X.riders, me = X.me; lead = null; for (const r of R) if (!r.fin && (!lead || r.prog > lead.prog)) lead = r; let push = 0; actorsAt(X.time);
    for (let i = 0; i < R.length; i++) {
      const a = R[i], wa = a.mode === 'acqua'; a.slipT = 0;
      if (!a.fin && !a.fall && !a.item) for (const b of P.boxes) if (b.t <= 0 && b.path === a.path && Math.abs(b.s - a.s) < 2.6 && Math.abs(boxX(b) - a.x) < 1.95 && Math.abs(a.h - (b.gl ? a.h : b.h)) < 3) openBox(a, b);
      for (let j = 0; j < R.length; j++) if (j !== i) {
        const b = R[j]; if (a.path !== b.path) continue; let d = b.s - a.s; if (a.path === main) d = wrap(d); const dx = b.x - a.x; if (d > 44 || d < -6) continue;
        if (d > 3.5 && d < (wa ? 44 : 36) && Math.abs(dx) < (wa ? 3.4 : 2.4) && Math.abs(a.h - b.h) < 4 && b.v > 34 && (!a.air || a.glide)) a.slipT = 1; // sull'acqua la scia si cavalca: più larga e più lunga
        if (!a.rem && a.air && !a.glide && a.vy < -1 && Math.abs(d) < 2.4 && Math.abs(dx) < 1.5 && a.h - b.h > .7 && a.h - b.h < 2.4) { fly(a, 12, true); combo(a, 'testa', 'Rimbalzo in testa', 160); if (b.rem) X.net.ev({ k: 'b', r: a.i, g: b.i }); else b.v *= .93; if (mine(a)) snd('bounce'); stat('testa'); continue; }
        if (a.human && Math.abs(d) < 1.6 && Math.abs(dx) > 1.4 && Math.abs(dx) < 2.6 && a.v - b.v > 5 && Math.abs(a.h - b.h) < 1.6) graze(a, 1, dx);
        if (Math.abs(d) < 2.4 && Math.abs(dx) < 1.7 && Math.abs(a.h - b.h) < 1.6) {
          if (a.star > 0 && !b.rem) hurt(b, 'stella', a);
          if (j > i && push < 6 && Math.abs(dx) < 1.35 && Math.abs(d) < 2 && a.path.kind !== 'rail' && !a.led && !b.led) { push++; const s = dx >= 0 ? 1 : -1, pu = (1.35 - Math.abs(dx)) * .5; if (!a.rem) { a.x -= s * pu * .6; a.lv -= s * 2.2; } if (!b.rem) { b.x += s * pu * .6; b.lv += s * 2.2; } const ab = a.boost > 0, bb = b.boost > 0; if (ab !== bb) { const l = ab ? b : a; if (!l.rem) l.v *= 1 - 1.2 * dt; } if ((a === me || b === me) && X.now - (me.bt || 0) > .3) { me.bt = X.now; snd('bump'); bump(.2); X.fx.burst(va.addVectors(a.w, b.w).multiplyScalar(.5), 8, [0xffd21f, 0xffffff], 10, .35, .3, 10, vb.copy(me.f).multiplyScalar(me.v)); } }
        }
      }
      const full = a.slip >= 1; a.slip = clamp(a.slip + (a.slipT ? dt * (has('scia') ? 2 : wa ? 1.3 : .95) : -dt * 1.1), 0, 1); if (a.slip >= 1 && !a.slipB) { a.slipB = true; if (a === me) snd('scia'); } if (full && !a.slipT && a.slipB && !a.rem && X.time - (a.slipK || -99) > 13) { a.slipB = false; a.slipK = X.time; boost(a, has('scia') ? 1.3 : .85, 1); stat('fionda'); if (a === me) X.say('Fionda', 'good'); } if (a.slip <= 0) a.slipB = false; if (a.slipT && !a.rem) a.en = Math.min(100, a.en + RIC(a) * (dt * 1.5));
      if (a.rem || a.fall) continue;
      for (const e of P.ents) { if (e.path !== a.path || e.o === a || e.age < .25) continue; let d = e.s - a.s; if (a.path === main) d = wrap(d); if (Math.abs(d) < 5 && Math.abs(e.x - a.x) < 4 && a.h < 4.5 && a.star <= 0 && !a.fin && !(a.smk > X.time)) { a.smk = X.time + 4; if (a.shield > 0) { a.shield = 0; if (mine(a)) snd('block'); continue; } a.ink = 1.2; a.v *= .86; stat('hit:fumo'); mark(e.o, a, 'fumo'); if (mine(a)) snd('ink'); } }
      if (X.st !== 'count' && !a.fin) { hazards(a); actors(a); }
    }
    for (const b of P.boxes) if (b.t > 0) b.t -= dt; for (let i = P.ents.length - 1; i >= 0; i--) { const e = P.ents[i]; e.age += dt; if ((e.t -= dt) <= 0) P.ents.splice(i, 1); } for (let i = P.hits.length - 1; i >= 0; i--) if ((P.hits[i].t -= dt) <= 0) P.hits.splice(i, 1);
    shots(dt);
    for (let i = P.drones.length - 1; i >= 0; i--) { const d = P.drones[i], t = d.tg; if ((d.t -= dt) > 0) continue; P.drones.splice(i, 1); d.zap = .22; P.hits.push({ bolt: t, t: .25, col: 0xfff6b0 }); FXS('fulmine', t.w, { vel: va.copy(t.f).multiplyScalar(t.v), rt: t.rt, u: t.u, f: t.f }); if (mine(t)) snd('zap'); if (t.rem || t.fin) continue; if (t.air && t.h - ground(t) > .75 || t.glide && Math.abs(t.lv) > 7 || t.path.kind === 'rail' && t.h > .4) { say(t, 'Schivato'); if (mine(t)) snd('dodge'); t.en = Math.min(100, t.en + RIC(t) * (15)); stat('schivata'); } else hurt(t, 'nuvola', d.o); }
  }
  function shots(dt) {
    for (let i = P.shots.length - 1; i >= 0; i--) {
      const s = P.shots[i], t = s.tg, ds = s.v * dt; s.t -= dt;
      if (s.path === main && t) for (const k of main.kids) if (t.path === k && near(k, s.s, nr) && nr.s < k.len * .6) { s.path = k; s.s = nr.s; s.x -= nr.x; break; }
      s.s += ds; if (s.path !== main && s.s > s.path.len) { s.s = s.path.s1 + s.s - s.path.len; s.x += s.path.x1; s.path = main; } if (s.path === main && s.s > L) s.s -= L;
      if (t) { let d = t.path === s.path ? t.s - s.s : 99; if (s.path === main) d = wrap(d); s.x = damp(s.x, t.path === s.path ? t.x : 0, d < 40 ? 6 : 3, dt); s.h = damp(s.h, t.path === s.path ? t.h : 0, 5, dt); if (d < -14 && t.path === s.path) s.t = 0; } else { s.x += s.vx * dt; const w = hwS(s.path, s.s) || 1; if (Math.abs(s.x) > w - .6) { s.x = Math.sign(s.x) * (w - .6); s.vx = -s.vx; } const z = zoneOf(s.path, s.s, s.o); s.h = damp(s.h, z && z.k === 'glide' ? s.h : 0, 4, dt); }
      let dead = s.t <= 0; for (const r of X.riders) if (r !== s.o && r.path === s.path && Math.abs(r.s - s.s) < 3 && Math.abs(r.x - s.x) < 1.6 && Math.abs(r.h - s.h) < (t ? 3 : 1.6)) { if (r.rem) { if (!safe(r) && r.shield <= 0) mark(s.o, r, s.y); } else hurt(r, s.y, s.o); X.fx.burst(r.w, 20, [ITEMS2[s.y === 'disco' ? 'dischi' : 'impulso'].col, 0xffffff], 14, .6, .5, 0); dead = true; break; }
      if (dead) P.shots.splice(i, 1);
    }
  }
  /* ---------- attori della mappa: posizione pura funzione del tempo, urti generici ---------- */
  function actorsAt(t) { for (const a of P.acts) for (let i = 0; i < a.n; i++) { const o = act(a, i, t), j = i * 4; a.pp[i] = o.path && o.path.at ? o.path : main; a.c[j] = a.pp[i] === main ? ((o.s % L) + L) % L : o.s; a.c[j + 1] = o.x; a.c[j + 2] = o.h; a.c[j + 3] = o.on === false || o.on === 0 ? 0 : typeof o.sc === 'number' ? o.sc : 1; } }
  function act(a, i, t) { if (track.actorState) return track.actorState(a.src, i, t); ao.s = ao.x = ao.h = ao.ry = 0; ao.sc = 1; ao.on = true; ao.path = null; a.at(i, t, ao); return ao; }
  /* ostacoli: sempre solidi. Non si attraversano mai, neanche subito dopo un urto o da invulnerabili; prenderli di petto costa quasi tutta la velocità */
  function actors(r) {
    if (r.path.kind === 'rail' && r.stun > 0) return;
    for (const a of P.acts) { if (a.hit === 'none') continue; for (let i = 0; i < a.n; i++) {
      const j = i * 4, sc = a.c[j + 3]; if (sc < .05 || a.pp[i] !== r.path) continue; const d = r.path === main ? wrap(a.c[j] - r.s) : a.c[j] - r.s, R = a.r * sc, Q = R + .55; if (d > Q + .6 || d < -Q - .6) continue; const dx = r.x - a.c[j + 1], dh = r.h - a.c[j + 2], duro = a.hit !== 'launch' && a.hit !== 'slow';
      if (r.human && duro && Math.abs(d) < 1.5 && Math.abs(dx) > R + .6 && Math.abs(dx) < R + 2 && dh < a.hgt * sc) graze(r, 2, -dx); if (dx * dx + d * d > Q * Q || dh > a.hgt * sc || dh < -2.2) continue;
      if (!duro || a.hit === 'spin') { if (r.actT > 0) continue; let ok = true; if (a.hit === 'spin') ok = hurt(r, 'attore'); else if (a.hit === 'launch') { r.led = r.grind = null; r.h += .1; fly(r, a.vy || 17, true); } else if (r.star > 0) ok = false; else { r.slow = .6; r.v *= .85; } r.actT = .5; if (ok) urtoA(r, a, i); continue; }
      if (dh > a.hgt * sc * .6 && r.vy < 0 && !r.glide) { fly(r, 12, true); stat('rimbalzo'); if (!(r.actT > 0)) { r.actT = .4; urtoA(r, a, i); } continue; }
      if (r.led || r.path.kind === 'rail') { if (!(r.actT > 0)) { r.actT = .7; r.v *= .6; urtoA(r, a, i); } continue; }
      const sd = dx < 0 ? -1 : 1, lim = limS(r.path, r.s), l = Math.hypot(dx, d) || 1, fr = clamp(d / l, 0, 1), via = a.c[j + 1] + sd * Math.sqrt(Math.max(0, Q * Q - d * d)) * 1.01, lib = Math.abs(via) < lim; // fr: 1 = preso in pieno
      if (!(r.actT > 0) && r.star <= 0) { const scudo = r.shield > 0; if (scudo) r.shield = 0; if (r.human) scudo ? botta(r, 'attore:' + a.hit, .1, -sd) : botta(r, 'attore:' + a.hit, clamp(.3 + fr * .85, 0, 1) * clamp(r.v / 42, .4, 1), -sd, true); else { r.v *= lerp(.85, .5, fr); endDrift(r, false); } r.actT = .45; urtoA(r, a, i); }
      r.lv = (lib ? sd : -sd) * Math.max(Math.abs(r.lv) * .3, 7); if (fr > .8 && d > 0) { const t = Math.sqrt(Math.max(0, Q * Q - dx * dx)); let s1 = r.s - t + d; if (r.path === main) { if (s1 < 0) { s1 += L; r.lap--; } } else s1 = Math.max(0, s1); sposta(r, s1, r.x); r.v = Math.min(r.v, 14); } else sposta(r, r.s, clamp(via, -lim, lim));
    } }
  }
  /* spostamento fisico immediato, a schermo in un attimo ma senza scatto */
  function sposta(r, s, x) { const g = r.g; X.switchTo(r, r.path, s, x, r.h); r.g = g; }
  /* scenografia piena dentro la carreggiata o nel corridoio di volo (tabella di tools/solidi.js): ferma davvero, e spinge verso il lato libero più vicino */
  function carica() { P.sol = null; const T = typeof SOLIDI !== 'undefined' && SOLIDI[track.def.id]; if (!T || Math.abs(T.l - L) > 1) return; P.sol = track.paths.map(() => null); for (let i = 0; i < T.v.length; i += 6) { const p = T.v[i]; (P.sol[p] || (P.sol[p] = new Map())); const k = T.v[i + 1] >> 1, m = P.sol[p]; let l = m.get(k); if (!l) m.set(k, l = []); l.push(T.v.slice(i + 2, i + 6)); } }
  const celle = (r, s) => { const m = P.sol && P.sol[track.paths.indexOf(r.path)]; return m ? m.get((r.path === main ? ((s % L) + L) % L : s) >> 1) : null; };
  function scena(r, dt) {
    if (!P.sol || r.fall || r.path.kind === 'rail' || r.led || !r.human) return; const l = celle(r, r.s); if (!l) return; for (const [a, b, h0, h1] of l) { if (r.x < a - .2 || r.x > b + .2 || r.h < h0 - .9 || r.h > h1) continue;
      const lim = limS(r.path, r.s), dl = r.x - a, dr = b - r.x, sx = a - .5 > -lim, dx_ = b + .5 < lim, sd = sx && (dl < dr || !dx_) ? -1 : dx_ ? 1 : 0, larg = Math.min(dl, dr);
      /* attaccato al guardrail e poco sporgente: è bordo anche lui. Si scivola via verso la strada rallentando un pochino, come sul guardrail */
      if (sd && (!sx || !dx_) && !r.glide && (sd < 0 ? dl : dr) < 3) { sposta(r, r.s, sd < 0 ? a - .25 : b + .25); if (r.lv * sd < 3) r.lv = sd * 3; r.v -= Math.max(0, r.v - 40) * 2.5 * dt; r.scr = .12; return; }
      if (larg < .7 && sd) { if (!(r.actT > 0)) { botta(r, 'scena di striscio', .1, -sd, true); r.actT = .35; } sposta(r, r.s, sd < 0 ? a - .25 : b + .25); r.lv = sd * 5; return; }
      if (!(r.actT > 0)) { botta(r, 'scena', clamp(r.v / 42, .35, 1), 0, true); r.actT = .6; } let s1 = r.s - Math.max(1.4, r.v * dt * 1.5); if (r.path === main && s1 < 0) { s1 += L; r.lap--; } else s1 = Math.max(0, s1); sposta(r, s1, r.x); r.v = Math.min(r.v, 10); if (sd) r.lv = sd * 9; else if (r.glide) r.vy = r.h > (h0 + h1) / 2 ? 9 : -9; else if (!r.air) fly(r, 11, false); return; }
  }
  function urtoA(r, a, i) { if (a.bump) a.bump[i] = X.time; if (a.onHit) a.onHit(r, i, X.time); if (a.hit !== 'spin') { r.hk = a.hit === 'launch' ? 'launch' : 'bounce'; r.hitT = Math.max(r.hitT, .35); puff(r, 8, [0xffffff, r.d.glow]); } else { r.hk = 'spin'; r.hitT = 0; } if (mine(r)) { snd(a.sound || (a.hit === 'spin' ? 'bonk' : 'bounce')); bump(.35); X.vib(25); } }
  const T0 = () => X.time;
  function hazards(a) {
    if (a.path !== main || !P.haz.length) return;
    for (const z of P.haz) {
      const d = wrap(a.s - z.s), w = z.w || HAZ[z.k].w; if (Math.abs(d) > 8) continue; hazState(z, T0(), hz); const dx = a.x - hz.x;
      if (z.k === 'geyser') { if (hz.on && Math.abs(d) < 3 && Math.abs(dx) < w && a.h < 2.5 && a.vy < 8) { a.air = true; a.led = a.grind = null; a.h += .1; fly(a, 18, true); stat('geyser'); if (mine(a)) { snd('geyser'); X.say('Geyser: trick grossi!', 'tip'); } puff(a, 14, [0xffffff, 0x9fe8ff]); } continue; }
      if (z.k === 'bumper') { if (Math.abs(d) < 1.8 && Math.abs(dx) < w + .3 && a.h < 2 && X.time - (a.bumpT || -9) > .5) { a.bumpT = X.time; const s = dx < 0 ? -1 : 1; a.lv = s * 15; a.v *= .92; if (mine(a)) { snd('bounce'); bump(.4); } puff(a, 8, [0xff5436, 0xffffff]); } continue; }
      if (!hz.on || safe(a)) continue; let hit = false;
      if (z.k === 'crusher') hit = Math.abs(d) < 2.6 && Math.abs(dx) < w && a.h < 5;
      else if (z.k === 'spinner') { const c = Math.cos(hz.a), s = Math.sin(hz.a); hit = Math.abs(d * c - dx * s) < 1 && Math.abs(d * s + dx * c) < w && a.h < 1.35; }
      else if (z.k === 'boulder') hit = Math.abs(d) < 1.9 && Math.abs(dx) < w && a.h < 2.6;
      else if (z.k === 'gate') hit = Math.abs(d) < 1 && Math.abs(dx) < w - .4 && hz.y > .9 && a.h < 3;
      else if (z.k === 'fire') hit = Math.abs(d) < 1.8 && Math.abs(dx) < w && a.h < 4;
      if (hit) { hurt(a, z.k); }
    }
  }

  /* ---------- IA ---------- */
  function think(r, dt, D) {
    const a = r.ai, c = r.c, p = r.path, M_ = MINDS[r.i % 8], me = X.me, gap = me ? r.prog - me.prog : 0; p.at(r.s, A); p.at(r.s + 22, B); c.je = false; c.sy = 0; c.sd = undefined;
    const wave = 1 + Math.sin(X.time * .16 + r.i * 2.1 + P.seed % 7) * .026, lim = limS(p, r.s + 10), W = lim - .5; // giornate sì e no: la classifica si muove
    a.k = r.human ? 1 : D.k * .984 /* v3.14: chi gioca ricarica meno turbo, i rivali scendono uguale */ * wave * (BOT_K[track.def.id] || 1) * (D.raw ? 1 : gap > 60 ? /* aspettano poco, e solo chi guida */ lerp(1, D.b < .4 ? .93 : .97, clamp((gap - 60) / 200, 0, 1) * Math.min(1, (me.att ?? 1) * 1.5)) : gap < -40 ? lerp(1, D.b < .4 ? 1.15 : 1.08, clamp((-gap - 40) / (D.b < .4 ? 110 : 180), 0, 1)) : 1) * (lead && lead !== r ? 1 + clamp((lead.prog - r.prog - 30) / 900, 0, .05) : .99);
    a.t -= dt; if (a.t <= 0) { a.t = 1.4 + Math.random() * 2.4; a.x = (Math.random() * 2 - 1) * M_[4]; }
    let tx = a.x * (p === main ? 1 : .35) + clamp(B.k * 200, -.5, .5) * W, press = false; a.want = null;
    if (r.glide) {
      let g = null, bd = 90; for (const q of P.rings) { const d = wrap(q.s - r.s); if (d > 2 && d < bd) { bd = d; g = q; } } if (g) { c.steer = clamp((g.x - r.x) * .12 - r.lv * .035, -1, 1); c.sy = clamp((g.h - r.h - .8) * .24 - r.vy * .03 + .15, -1, 1); if (g.h - r.h > 7 && r.flap <= 0) c.je = true; } else { c.steer = clamp((a.x - r.x) * .1, -1, 1); c.sy = r.h > 11 ? -.4 : r.h < 7 ? .6 : .2; }
      if (r.human) { const gg = guTipo(r, ''), v = Math.max(8, r.v), K = A.k * .6 + B.k * .4, tx = g ? g.x : 0, T = g ? clamp(bd / v, .6, 2) : 1.5, w = gg.dem * lerp(1, .5, assist(r)) * K * v + (clamp((tx - r.x) / T * 1.3, -16, 16) - r.lv) / v * 5; c.steer = stick(gg, v, w * v, r.lv, r.st.man * r.st.air); }
      c.drift = c.jump = false; itemAI(r, dt, M_); return;
    }
    if (p === main) {
      for (let i = 0; i < p.kids.length; i++) { const k = p.kids[i], d = wrap(k.s0 - r.s); if (d < -190 || d > 130 || !kidOpen(k, r)) continue; const key = r.lap + ':' + i; if (a.plan[key] == null) a.plan[key] = Math.random() < (k.secret ? .12 : r.human ? .8 : k.kind === 'rail' ? .3 + M_[1] * .4 : .2 + D.b * .2 + M_[2] * .25); if (!a.plan[key]) continue; if (d > 0) { tx = clamp(k.x0 || 0, -W, W); a.want = k; if (k.kind === 'high') press = p.ramps.some(q => { const e = wrap(q.s - r.s); return e > 0 && e < 55; }); } else if (d > -60 && near(k, r.s, nr) && nr.y < 1.4 && Math.abs(nr.x) < lim + 2.5) { tx = clamp(nr.x, -W, W); a.want = k; } }
      if (!r.item) for (const b of P.boxes) if (b.t <= 0 && b.path === p) { const d = wrap(b.s - r.s); if (d > 5 && d < 52 && Math.abs(boxX(b) - tx) < 3.6 && !a.want) { tx = boxX(b); break; } }
      for (const q of P.props) { const d = wrap(q.s - (q.len || 12) - r.s); if (d > 4 && d < 60 && Math.abs((q.x || 0) - tx) < 4 && !a.want) tx = M_[1] > .45 ? q.x || 0 : tx; }
      for (const z of P.haz) { const d = wrap(z.s - r.s); if (d < 1 || d > 62) continue; hazState(z, X.time + d / Math.max(30, r.v), hz); if (z.k === 'geyser') { if (M_[1] > .5 && hz.on) tx = hz.x; continue; } if (!hz.on && z.k !== 'gate') continue; tx = around(tx, hz.x, z.k === 'gate' ? 5.6 : (z.w || HAZ[z.k].w) + 1.4, r.x, W); if (z.k === 'spinner' && Math.abs(r.x - hz.x) < 7) press = d > r.v * .16; }
      for (const q of P.acts) if (q.hit !== 'none' && q.hit !== 'launch') for (let i = 0; i < q.n; i++) { if (q.c[i * 4 + 3] < .05) continue; let d = wrap(q.c[i * 4] - r.s); if (d < -4 || d > 80) continue; if (q.pp[i] !== p) continue; const o = act(q, i, X.time + Math.max(0, d) / Math.max(30, r.v)); d = wrap(o.s - r.s); if (d < 0 || d > 62 || o.h > 3.5) continue; tx = around(tx, o.x, q.r * (typeof o.sc === 'number' ? o.sc : 1) + 1.5, r.x, W); }
    }
    if (P.sol) for (let d = 6; d < 56; d += 2) { const l = celle(r, r.s + d); if (l) for (const q of l) if (q[2] < 2.5) tx = around(tx, (q[0] + q[1]) / 2, (q[1] - q[0]) / 2 + 1.6, r.x, W); }
    for (const m of P.ents) if (m.path === p && m.o !== r) { const d = p === main ? wrap(m.s - r.s) : m.s - r.s; if (d > 0 && d < 50 && Math.random() < .9) tx = around(tx, m.x, 4.6, r.x, W); }
    if (r.mode === 'acqua') for (const q of P.spots) if (q.path === p) { const d = p === main ? wrap(q.s - r.s) : q.s - r.s; if (d > 0 && d < 45) { if (q.k === 'schiuma') tx = around(tx, q.x, q.r + 1.2, r.x, W); else if (M_[1] > .55 && bolla(q, X.time + d / Math.max(30, r.v)) < 0) tx = q.x; } }
    for (const d of P.drones) if (d.tg === r && a.dodge !== d) { if (d.t < .75 && a.dj !== d) { a.dj = d; if (Math.random() > .3 + D.b * .3) a.dodge = d; } if (d.t < .45 && d.t > .16 && a.dodge !== d) press = true; }
    if (r.mag > 0 || r.star > 0) tx = lerp(tx, ahead(r) ? ahead(r).x : tx, .6); if (r.ink > 0) tx += Math.sin(X.time * 5 + r.i) * 2;
    const kv = B.k * r.v * r.v, dv = r.drift, need = CF * kv * (1 - .56 * assist(r)) / (LATV * r.st.man * clamp(r.v / 46, .25, 1.06));
    if (dv) c.steer = dv * clamp((tx - r.x) * dv * .2 + .15, -.5, 1); else c.steer = clamp((tx - r.x) * .13 - r.lv * .022 + need, -1, 1);
    if (r.human) { /* pilota di prova e fine gara: guida davvero, con sterzo, gas e freno */
      const g = guTipo(r, r.zone ? r.zone.k : ''), v = Math.max(8, r.v), D = domanda(g, assist(r)), kk = A.k * .6 + B.k * .4, vd = clamp((tx - r.x) * 1.25, -13, 13), w = D * kk * v + (vd - r.lv) / v * 5; c.steer = g === GU.derapa ? 0 : stick(g, v, w * v, r.lv, r.st.man * (r.air ? r.st.air : 1)); if (r.drift) { const d = r.drift; c.steer = g !== GU.derapa ? c.steer : d * clamp(d * stick(g, v, w * v, r.lv - d * g.int, r.st.man), -.85, 1); }
    }
    c.drift = !r.human && !r.air && !a.want && (dv ? B.k * dv > .004 && r.dl < 1.2 + M_[2] * 2 || r.dl < 1 && r.dt < .9 && B.k * dv > -.002 : Math.abs(kv) > 24 && Math.abs(A.k) > .004 && Math.random() < dt * (3 + 5 * D.b)); if (c.drift && !dv) c.steer = Math.sign(B.k) * Math.max(.4, Math.abs(c.steer));
    if (Math.abs(r.x) > lim - .4 && !r.air && p.kind !== 'rail' && !a.want && !(p.pipeAt && p.pipeAt(r.s) > .5) && r.mode === 'strada') { a.wr = a.wr || (Math.random() < M_[1] * .12 ? .5 + Math.random() : 0); if (a.wr > 0) press = true; } a.wr = Math.max(0, (a.wr || 0) - dt);
    c.jump = press;
    if (r.air && p.kind !== 'rail') { const tt = r.gv ? airLeft(r) : 0; if (!r.trick && tt > .55 && Math.random() < dt * 14 * (.3 + M_[1])) { c.je = true; a.up = tt > .95 && Math.random() < M_[1]; const q = Math.random(); a.ts = q < .3 ? -1 : q < .6 ? 1 : 0; c.steer = a.ts; c.sy = Math.random() < .5 ? (Math.random() < .5 ? 1 : -1) : 0; } else if (r.trick && a.up && !r.up && r.trick.t < .4) { c.je = true; a.up = false; c.sy = Math.random() < .4 ? -1 : 0; } }
    if (p.kind === 'rail' && netOf(p)) { c.steer = 0; if (r.h < .1 && Math.random() < dt * (.5 + M_[1] * .6)) { const d = Math.random() < .5 ? -1 : 1, nk = track.nextRail ? pathOf(track.nextRail(p, r.s, d)) : p; if (nk && !nk.secret) { c.je = true; c.steer = d; } } else if (r.h > 1 && !r.trick && Math.random() < dt * 5) c.je = true; }
    else if ((p.kind === 'rail' || r.led) && Math.random() < dt * .9 * (.3 + M_[1])) { c.je = true; c.steer = 0; }
    if (!r.human) r.en = Math.min(100, r.en + dt * (.7 + D.b * 1.1)); if (r.en > 50 && r.boost <= 0 && Math.abs(B.k) < .008 && Math.random() < .02 * (.5 + D.b) && X.time > 3) c.be = true;
    itemAI(r, dt, M_);
  }
  function around(tx, x, w, rx, W) { if (Math.abs(tx - x) >= w) return tx; const lo = x - w, hi = x + w; return (Math.abs(rx - lo) < Math.abs(rx - hi) && lo > -W || hi > W) && lo > -W - .5 ? lo : Math.min(W, hi); }
  function itemAI(r, dt, M_) {
    if (!r.item) return; const a = r.ai, it = r.item, c = r.c; a.it -= dt; let near_ = false, behind = false; for (const q of X.riders) if (q !== r) { const d = r.prog - q.prog; if (Math.abs(d) < 18) near_ = true; if (d > 3 && d < 40) behind = true; }
    if (it === 'scudo' && P.drones.some(d => d.tg === r)) a.it = 0; if (it === 'tamburo' && !near_ && a.it > -8 || it === 'fumo' && !behind && a.it > -6 || it === 'calamita' && !ahead(r, 200) && a.it > -6) return; if (a.it < 0) { a.it = it === 'turbo3' ? 1.4 : 1.5 + Math.random() * 5 * M_[3]; c.ie = true; }
  }

  /* ---------- partita: caricamento e sorteggio ---------- */
  const meshes = {};
  function load(t, scene) {
    if (group) { scene.remove(group); group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
    for (const k in meshes) delete meshes[k]; track = t; main = t.main; L = main.len; main.hw = main.hw || HW; for (const q of t.paths) q.pads = q.pads || []; tables(); mech = t.def.mech || t.mech || null;
    P.haz = (main.haz || []).filter(z => HAZ[z.k] && Number.isFinite(z.s)); P.props = (main.props || []).filter(q => Number.isFinite(q.s));
    /* gli attori possono arrivare anche dopo, da buildWorld: vedi sync() */
    P.acts = []; group = new THREE.Group(); scene.add(group); griglia(); wings(); spots(); apexes(); build(); carica(); sync();
  }
  function sync() { const L_ = track.actors || []; if (P.acts.src === L_ && P.acts.len === L_.length) return; P.acts = L_.filter(a => a && typeof a.at === 'function').map(a => Object.assign(Object.create(a), { n: a.n || 1, r: a.r || 1.5, hgt: a.hgt || 2.5, src: a, pp: [], hit: a.hit || 'spin', c: new Float32Array((a.n || 1) * 4), tele: a.tell !== false && a.hit !== 'none' ? a.tell || {} : null })); P.acts.src = L_; P.acts.len = L_.length; }
  /* anelli e correnti del volo: dalla mappa (zona.rings [[f,x,h]], zona.lifts [[f,x,r]], f = frazione 0..1 della zona) oppure una linea sinuosa automatica */
  function wings() {
    P.rings = []; P.lifts = []; let i = 0; P.drawR = !main.rings; if (main.rings) { P.rings = main.rings.map((q, i) => ({ i, s: q.s, x: q.x || 0, h: q.h || 0, r: q.r || 3.1, hot: -9, o: q })); P.lifts = (main.ups || []).map(q => ({ s: q.s, x: q.x || 0, r: q.r || 4, pow: q.pow })); return; } const Z = main.zones || []; for (const z of Z) { if (z.k !== 'glide') continue; const a = z.a, b = z.b, len = ((b - a) % L + L) % L, top = z.top || 24, w = (z.w ? z.w / 2 : Math.min(12, hwS(main, a))) - 2.5; if (!(len > 20)) continue;
      const R = z.rings || Array.from({ length: Math.max(2, Math.min(9, Math.round(len / 48))) }, (_, j, n = Math.max(2, Math.min(9, Math.round(len / 48)))) => { const f = (j + .8) / (n + .6); return [f, Math.sin(j * 2.1 + 1) * w * .7, clamp(top * (.42 + .3 * Math.cos(j * 1.7)) * (1 - f * .35), 4, top - 2)]; }); for (const [f, x, h] of R) P.rings.push({ i: i++, s: (a + f * len) % L, x, h, r: z.ringR || 3.1, hot: -9 });
      for (const [f, x, r] of z.lifts || []) P.lifts.push({ s: (a + f * len) % L, x, r: r || 4 }); }
  }
  function reset(seed) {
    seed = (seed >>> 0) || 1; P.seed = seed; P.fresh = true; const R = rng(seed); R(); P.ev = EVENTS[0]; P.ents = []; P.shots.length = 0; P.drones.length = 0; P.hits = []; P.stats = {}; P.myTricks = 0; stormT = -99; lead = null; idN = 0; P.boxes = []; sync(); if (mech && mech.reset) mech.reset();
    const bad = s => { const z = zoneOf(main, s, null); return holeAt(main, s, 0) || z && (z.k === 'glide' || z.k === 'drop' || z.k === 'railnet'); }, free = s => !bad(s) && !P.haz.some(z => Math.abs(wrap(z.s - s)) < 9), add = (path, s, x, k, h = 0, mv = 0) => P.boxes.push({ path, s, x, x0: x, k: k === 1 ? 0 : k /* niente casse doppie: l'oggetto è uno solo */, h, mv, ph: R() * TAU, t: 0 });
    if (X.mode !== 'time' && mod() !== 'purezza') {
      (track.def.boxes || []).forEach(u => { let s = main.sOf(Array.isArray(u) ? u[0] : u) + (R() - .5) * 24; for (let n = 0; n < 40 && !free(s); n++) s = (s + 5) % L; const w = hwS(main, s), n = w < 7 ? 2 : w > 14 ? 4 : 3, st = Math.min(4, (w * 2 - 4) / n), mv = R() < (has('caos') ? .95 : .3) ? st * .5 + R() * st * .5 : 0, dbl = R() * n | 0, sh = (R() - .5) * 2; for (let j = 0; j < n; j++) add(main, (s + (R() < .3 ? (j % 2) * 5 : 0) + L) % L, clamp((j - (n - 1) / 2) * st + sh, -w + 1.4, w - 1.4), 0, 0, 0); });
      for (const k of main.kids) if (k.kind !== 'rail') add(k, k.len * (.45 + R() * .15), (R() - .5) * 4 * clamp(k.hw / 5, .3, 1), 0);
    } else if (X.mode === 'time') for (const r of X.riders) { r.item = 'turbo3'; r.itemN = 3; }
    P.shift = R() * 10; for (const z of P.haz) z.p0 == null ? z.p0 = z.p || 0 : 0; for (const z of P.haz) z.p = z.p0 + P.shift; for (const r of X.riders) r.ev = P.ev.n; actorsAt(0);
  }
  /* campi aggiunti a ogni rider */
  const fields = () => ({ item2: null, itemN: 1, aero: 0, flap: 0, rollT: 0, rollB: false, star: 0, mag: 0, magT: null, slow: 0, botT: 0, ink: 0, jcd: 0, wall: 0, wallT: 0, wallOn: false, led: null, grind: null, pipe: false, sm: 0, lv: 0, gr: 0, gv: GRAV, tm: 9, up: false, rep: {}, score: 0, lapT: 0, urtoT: 0, railN: 0, rtOk: false, combo: { n: 0, real: 0, score: 0, mult: 1, t: 0, name: '' }, ev: P.ev.n, zone: null, mode: 'strada', glide: false, glideEnd: false, wing: 0, use: null, sec: 0, secs: [], hop: false, real: false, hopN: 0, hopT: 0, flick: 0, fd: 0, dhop: 0, dt: 0, ds: 0, dbtn: false, dlT: 0, wvT: 0, actT: 0, airT: 0, dive: false, dim: null, xf: 0, netX: -9, r0: 0, dr: 0, hold: 0, flow: 0, flowOn: false, mus: 1, dirty: 0, lineN: 0, nmT: 0, recX: false, recC: false, recG: 0, surfT: 0, fat: 0, carve: 0, carT: 0, wave: false, surf: 0, fluid: null, heat: 0, muro: 0, hk: null, hitT: 0, edgeT: 0, ok: 0, rg: -1 });
  /* partenza a razzo: 0.55..0.96 di carica è perfetto, troppo a lungo surriscalda */
  function launchStart(r) { r.v = 12; r.lapT = 0; if (r.human) { if (r.held && r.ch > .5) { const top = r.ch < .97; boost(r, top ? 1.7 : .9, top ? 1.06 : .95, top ? 1.8 : .8, true); say(r, top ? 'Partenza a razzo' : 'Buona partenza'); if (top) snd('boost'); } } else if (Math.random() < .5) boost(r, .5 + Math.random() * .9, .97); r.held = false; r.ch = 0; }
  const announce = () => { if (P.ev.id !== 'classica') X.say('Evento: ' + P.ev.n, 'tip'); };

  /* ---------- mesh ---------- */
  function itemGeo(id) {
    const G = new Geo(), C = ITEMS2[id].col, W = 0xffffff, T = THREE;
    if (id === 'impulso') G.add(new T.SphereGeometry(.42, 12, 9), C, { glow: 1.1 }).add(new T.TorusGeometry(.7, .09, 6, 20), W, { glow: 1 }).add(new T.TorusGeometry(.7, .09, 6, 20), C, { glow: 1, r: [0, 1.57, 0] });
    else if (id === 'dischi') for (let i = 0; i < 3; i++) G.add(new T.CylinderGeometry(.62 - i * .08, .62 - i * .08, .13, 16), i % 2 ? W : C, { glow: .9, t: [0, i * .27 - .27, 0] });
    else if (id === 'scudo') G.add(new T.IcosahedronGeometry(.48, 1), C, { glow: .7 }).add(new T.TorusGeometry(.68, .07, 6, 22), W, { glow: 1, r: [.5, 0, 0] });
    else if (id === 'turbo3') for (let i = 0; i < 3; i++) for (const s of [-1, 1]) G.add(new T.BoxGeometry(.62, .17, .2), i === 1 ? W : C, { glow: 1, r: [0, 0, -s * .6], t: [s * .23, i * .34 - .34, 0] });
    else if (id === 'calamita') { G.add(new T.TorusGeometry(.42, .16, 7, 14, Math.PI), C, { glow: .4, r: [Math.PI, 0, 0] }); for (const s of [-1, 1]) G.add(new T.CylinderGeometry(.16, .16, .4, 10), C, { glow: .4, t: [s * .42, .2, 0] }).add(new T.CylinderGeometry(.17, .17, .2, 10), W, { glow: 1, t: [s * .42, .5, 0] }); }
    else if (id === 'tamburo') G.add(new T.CylinderGeometry(.55, .45, .6, 16), C, { glow: .4 }).add(new T.CylinderGeometry(.52, .52, .08, 16), W, { glow: .8, t: [0, .33, 0] }).add(new T.TorusGeometry(.56, .07, 6, 18), 0xffd21f, { glow: .8, r: [1.57, 0, 0], t: [0, .28, 0] });
    else if (id === 'fumo') for (const [x, y, z, r] of [[-.32, 0, 0, .36], [.32, .02, .1, .34], [0, .3, 0, .4], [.05, -.05, .3, .3]]) G.add(new T.SphereGeometry(r, 9, 7), C, { glow: .25, t: [x, y, z] });
    else if (id === 'nuvola') { for (const [x, y, r] of [[-.36, .1, .32], [.36, .1, .32], [0, .24, .44]]) G.add(new T.SphereGeometry(r, 9, 7), 0x4a5290, { glow: .2, t: [x, y, 0] }); G.add(new T.ConeGeometry(.16, .7, 4), 0xffe14d, { glow: 1.5, r: [Math.PI, 0, .25], t: [0, -.42, 0] }); }
    else for (let i = 0; i < 5; i++) { const a = i * 1.2566; G.add(new T.ConeGeometry(.24, .62, 4), C, { glow: 1.2, s: [1, 1, .6], r: [0, 0, a], t: [-Math.sin(a) * .42, Math.cos(a) * .42, 0] }); }
    return G.build();
  }
  /* segnaletica: ogni curva vera ha la sua fila di pannelli sul lato esterno, sempre uguali in tutte le mappe. Gialli = curva, rossi = stretta (frena o derapa).
     Più un pannello grande d'avviso prima. Sono fuori dalla carreggiata, sul bordo contro cui si sbatte. Sui rettilinei niente: se non vedi pannelli, si va dritti */
  function curve() {
    const N = main.N, ds = main.ds, K = main.K, w = Math.round(10 / ds), S = new Float32Array(N), out = []; for (let i = 0; i < N; i++) { let q = 0; for (let d = -w; d <= w; d++) q += K[(i + d + N) % N]; S[i] = q / (2 * w + 1); }
    let i0 = 0; while (i0 < N && Math.abs(S[i0]) > .005) i0++; for (let q = 0; q < N; q++) { const i = (i0 + q) % N; if (Math.abs(S[i]) < .0072) continue; const sg = Math.sign(S[i]); let n = 0, mx = 0, g = 0; while (n < N && S[(i + n) % N] * sg > .0052) { mx = Math.max(mx, S[(i + n) % N] * sg); g += S[(i + n) % N] * sg * ds; n++; } q += n; if (g > .3) out.push({ a: i * ds, b: (i + n) * ds, sg, k: mx, g }); } return out;
  }
  /* v3.7: UN cartello per curva, all'esterno, proprio dove guardi entrando. Solo per le curve vere; le pieghe larghe non ne hanno. Rosso = stretta. */
  let led = null;
  function segnali(G) {
    P.curve = curve(); led = null; const F_ = newFrame(), D_ = newFrame(), ST = (typeof CARTELLI !== 'undefined' && CARTELLI[track.def.id]) || [0xffc81f, 0x14212b, 0x14212b], Q = [], Y = new V3(), Zv = new V3(), Xv = new V3(), pos = new V3();
    const libera = (s, sg) => { const z = main.zoneAt(s); if (z && /glide|drop|railnet/.test(z.k) || main.hole(s) || main.hole(s + 6) || main.hole(s - 6) || main.pipeAt(s) > .3) return false; const x = -sg * (hwS(main, s) + 4);
      for (const q of main.kids) { const d = ((s - q.s0) % L + L) % L, span = ((q.s1 - q.s0) % L + L) % L; if (d > span + 24 && d < L - 24) continue; if (near(q, s, n2) ? Math.abs(n2.x - x) < (q.kind === 'rail' ? 5 : n2.w + 6) && Math.abs(n2.y) < 8 : Math.min(Math.abs(wrap(q.s0 - s)), Math.abs(wrap(q.s1 - s))) < 20 && Math.sign(Math.min(Math.abs(wrap(q.s0 - s)), Math.abs(wrap(q.s1 - s))) === Math.abs(wrap(q.s0 - s)) ? q.x0 : q.x1) === -sg) return false; } return true; };
    for (const c of P.curve) { if (c.g < .55 && c.k < .016) continue; const len = c.b - c.a, hw0 = hwS(main, c.a), km = Math.max(.006, c.g / len), d0 = clamp(Math.sqrt(2 * hw0 / km), 14, Math.max(16, len * .55)); let s = null; for (const e of [0, 8, -8, 16, -16, 26, 38, 52, 68, -26]) { const q = (((c.a + d0 + e) % L) + L) % L; if (d0 + e > 4 && d0 + e < len + 20 && libera(q, c.sg)) { s = q; break; } } if (s == null) continue;
      main.at(s, F_); if (F_.u.y < .6) continue; const hw = hwS(main, s), stretta = c.k > .021; let half = 4.3, x = hw + half * .9 + .5, h = 2.5;
      if (track.libero && track.libero(main, s, LB)) { const fr = Math.min(c.sg > 0 ? LB.l0 : LB.r0, c.sg > 0 ? LB.l1 : LB.r1); if (fr < x + half) { half = clamp((fr - hw - .4) * .5, 2.1, 4.3); x = Math.max(fr - half - .3, hw + half - 1); h = 2.5; } } /* mai sopra la carreggiata */
      /* guarda chi arriva: verso il punto della strada 55 m prima */
      const fl = main.zoneAt(s, 'water') ? .5 : 0; pos.copy(F_.p).addScaledVector(F_.r, -c.sg * x).addScaledVector(F_.u, fl + main.pipeY(s, -c.sg * x)); main.at(((s - 55) % L + L) % L, D_); Y.copy(F_.u); Zv.copy(D_.p).sub(pos); Zv.addScaledVector(Y, -Zv.dot(Y)).normalize(); Xv.crossVectors(Y, Zv).normalize(); const M = new THREE.Matrix4().makeBasis(Xv, Y, Zv); const e = half / 4.3; M.scale(vs.set(e, e, e)).setPosition(pos); Q.push({ M, sg: c.sg, st: stretta, h: h / e, s }); }
    P.nCart = Q.length; P.cart = Q; if (!Q.length) return; const mt = glowPatch(new THREE.MeshLambertMaterial({ vertexColors: true })), luce = ST.led != null, R_ = (w, h, r) => { const q = new THREE.Shape(); q.moveTo(-w + r, -h); q.lineTo(w - r, -h); q.quadraticCurveTo(w, -h, w, -h + r); q.lineTo(w, h - r); q.quadraticCurveTo(w, h, w - r, h); q.lineTo(-w + r, h); q.quadraticCurveTo(-w, h, -w, h - r); q.lineTo(-w, -h + r); q.quadraticCurveTo(-w, -h, -w + r, -h); return q; }, ex = (q, d) => new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: false, curveSegments: 4 });
    const fr = new THREE.Shape(); [[-.62, .86], [.02, .86], [.72, 0], [.02, -.86], [-.62, -.86], [.06, 0]].forEach(([x, y], i) => i ? fr.lineTo(x, y) : fr.moveTo(x, y)); const NF = 4, xs = i => (i - (NF - 1) / 2) * 1.95;
    for (const st of [false, true]) for (const alto of [false, true]) for (const sg of [1, -1]) { const l = Q.filter(q => q.st === st && q.h > 4 === alto && q.sg === sg); if (!l.length) continue; const H = alto ? 4.9 : 2.7, fondo = luce ? 0x0e1426 : st ? 0xe0342e : ST[0], segno = st ? 0xffffff : ST[1], corn = luce ? 0x2a3358 : ST[2], g = G();
      g.add(ex(R_(4.3, 1.42, .4), .22), corn, { t: [0, H, -.14] }).add(ex(R_(4.06, 1.18, .28), .1), fondo, { glow: luce ? 0 : .35, t: [0, H, .06] }); for (const x of [-2.9, 2.9]) g.add(new THREE.CylinderGeometry(.13, .17, H + 1, 7), corn, { t: [x, (H - 1) / 2 - .4, -.16] });
      if (!luce) for (let i = 0; i < NF; i++) g.add(new THREE.ShapeGeometry(fr), segno, { glow: .45, r: [0, 0, sg > 0 ? 0 : Math.PI], t: [xs(i), H, .18] });
      const m = new THREE.InstancedMesh(g.build(), mt, l.length); l.forEach((q, i) => { q.H = H; m.setMatrixAt(i, q.M); }); m.computeBoundingSphere(); m.name = 'cartelli di curva'; group.add(m); }
    /* pannello luminoso: le frecce si accendono una dopo l'altra nel verso della curva */
    if (luce) { const m = new THREE.InstancedMesh(new THREE.ShapeGeometry(fr), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), Q.length * NF), a = new THREE.Matrix4(); Q.forEach((q, j) => { for (let i = 0; i < NF; i++) { a.makeRotationZ(q.sg > 0 ? 0 : Math.PI).setPosition(xs(i), q.H, .2); m.setMatrixAt(j * NF + i, a.premultiply(q.M)); m.setColorAt(j * NF + i, cc.set(0)); } }); m.computeBoundingSphere(); m.name = 'frecce luminose'; group.add(m); led = { m, Q, NF, n: -1, c: new THREE.Color(ST.led), r: new THREE.Color(0xff3b30) }; }
  }
  function lampeggia(T) { if (!led) return; const f = T * 7 | 0; if (f === led.n) return; led.n = f; const { m, Q, NF, c, r } = led; Q.forEach((q, j) => { for (let i = 0; i < NF; i++) { const k = q.sg > 0 ? i : NF - 1 - i, d = ((f - k) % 6 + 6) % 6; m.setColorAt(j * NF + i, cc.copy(q.st ? r : c).multiplyScalar(d === 0 ? 1.25 : d === 1 ? .8 : d === 2 ? .6 : .42)); } }); m.instanceColor.needsUpdate = true; }
  function build() {
    const mt = glowPatch(new THREE.MeshLambertMaterial({ vertexColors: true })), G = () => new Geo(), im = (k, geo, n, m = mt) => { const q = new THREE.InstancedMesh(geo, m, n); q.frustumCulled = false; q.count = 0; q.visible = false; group.add(q); meshes[k] = q; };
    const LF = typeof LIFE !== 'undefined' && LIFE.item ? LIFE : null, model = (k, id, form, n) => { const q = LF.item(id, form, { lod: 1, n }); im(k, q.geo, n, q.mat); }; P.life = LF;
    for (const id of ITEM_IDS) LF ? model('h_' + id, id, '', 8) : im('h_' + id, itemGeo(id), 8);
    if (LF) { model('a_impulso', 'impulso', 'act', 6); model('disco', 'dischi', 'act', 16); model('nuvola', 'nuvola', 'act', 6); model('a_stella', 'stella', 'act', 4); model('nube', 'fumo', 'act', 16); }
    im('alone', new THREE.TorusGeometry(1.75, .13, 6, 28), 60);
    if (!LF) im('disco', G().add(new THREE.CylinderGeometry(1.05, 1.05, .24, 20), 0xffb11f, { glow: .8 }).add(new THREE.CylinderGeometry(.5, .5, .36, 12), 0xffffff, { glow: 1 }).add(new THREE.TorusGeometry(1.05, .1, 6, 22), 0xff5436, { glow: 1, r: [1.57, 0, 0] }).build(), 16);
    const cl = G(); for (const [x, y, z, r] of [[-1.1, 0, 0, .8], [1.1, 0, .1, .8], [0, .35, 0, 1.15], [.1, 0, .8, .7]]) cl.add(new THREE.SphereGeometry(r, 10, 8), 0x4a5290, { t: [x, y, z], glow: .15 }); if (!LF) im('nuvola', cl.build(), 6);
    if (!LF) im('fumo', G().add(new THREE.IcosahedronGeometry(1, 2), 0xb7a8d8, { glow: .12 }).build(), 96);
    const tr = (col, op, m = {}) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, ...m }), add = { blending: THREE.AdditiveBlending };
    im('segno', new THREE.RingGeometry(.72, 1, 28).rotateX(-Math.PI / 2), 48, tr(0xffffff, .85, { polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -20 }));
    im('aura', new THREE.IcosahedronGeometry(1.45, 2), 8, tr(0xffffff, .16, add)); im('filo', new THREE.CylinderGeometry(1, 1, 1, 6, 1, true), 14, tr(0xffffff, .85, add));
    im('anello', new THREE.TorusGeometry(1, .075, 7, 36), 24); im('bolla', new THREE.SphereGeometry(1, 16, 10), 24, tr(0xffffff, .42, add)); im('schiuma', G().add(new THREE.SphereGeometry(1, 10, 6), 0xfff6df, { glow: .3, s: [1, .3, 1] }).build(), 70); im('corrente', new THREE.CylinderGeometry(1, .7, 1, 14, 1, true), 8, tr(0xbff4ff, .22, { ...add, side: THREE.DoubleSide }));
    segnali(G);
    const K = new Set(P.haz.map(z => z.k)), cnt = k => P.haz.filter(z => z.k === k).length;
    if (K.has('crusher')) { const g = G().add(new THREE.BoxGeometry(6.2, 3.4, 4.6), 0x3a4152, { t: [0, 2, 0] }).add(new THREE.BoxGeometry(6.5, .5, 4.9), 0xffc52e, { glow: .5, t: [0, .5, 0] }).add(new THREE.CylinderGeometry(.6, .6, 16, 8), 0xaab2c4, { t: [0, 11, 0] }); for (const x of [-1.4, 1.4]) g.add(new THREE.BoxGeometry(1.1, .55, .2), 0xff2f4f, { glow: 1.4, r: [0, 0, x > 0 ? .35 : -.35], t: [x, 2.6, 2.4] }).add(new THREE.BoxGeometry(1.1, .55, .2), 0xff2f4f, { glow: 1.4, r: [0, 0, x > 0 ? -.35 : .35], t: [x, 2.6, -2.4] }); im('crusher', g.build(), cnt('crusher')); }
    if (K.has('spinner')) { const g = G().add(new THREE.CylinderGeometry(.8, 1.1, 1.6, 12), 0x3a4152, { t: [0, .8, 0] }).add(new THREE.SphereGeometry(.6, 10, 7), 0xffc52e, { glow: .9, t: [0, 1.8, 0] }); for (let i = 0; i < 6; i++) g.add(new THREE.CylinderGeometry(.38, .38, 2, 8), i % 2 ? 0xffffff : 0xff3355, { glow: .7, r: [0, 0, 1.5708], t: [-5 + i * 2, .75, 0] }); im('spinner', g.build(), cnt('spinner')); }
    if (K.has('boulder')) { const b = new THREE.IcosahedronGeometry(1.8, 1).toNonIndexed(); b.computeVertexNormals(); im('boulder', G().add(b, 0x8d6a58).add(new THREE.TorusGeometry(1.74, .16, 5, 22), 0xffb11f, { glow: 1 }).build(), cnt('boulder')); }
    if (K.has('geyser')) { im('geyser', G().add(new THREE.CylinderGeometry(1.5, 1, 11, 10, 1, true), 0x9fe8ff, { glow: .8, t: [0, 5.5, 0] }).add(new THREE.CylinderGeometry(.8, .6, 12, 8, 1, true), 0xffffff, { glow: 1, t: [0, 6, 0] }).build(), cnt('geyser'), glowPatch(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false }))); }
    if (K.has('bumper')) im('bumper', G().add(new THREE.CylinderGeometry(1.3, 1.5, 1.3, 16), 0xff5436, { glow: .25, t: [0, .65, 0] }).add(new THREE.TorusGeometry(1.4, .22, 7, 20), 0xffffff, { glow: .9, r: [1.57, 0, 0], t: [0, .9, 0] }).add(new THREE.SphereGeometry(.95, 12, 7), 0xffd21f, { glow: .7, s: [1, .5, 1], t: [0, 1.3, 0] }).build(), cnt('bumper'));
    if (K.has('gate')) { const g = G(); for (let i = 0; i < 5; i++) g.add(new THREE.BoxGeometry(.5, 3.4, .5), 0x3a4152, { t: [-4.4 + i * 2.2, 1.7, 0] }); for (let i = 0; i < 6; i++) g.add(new THREE.BoxGeometry(1.6, .55, .35), i % 2 ? 0xffffff : 0xff3355, { glow: .8, t: [-4 + i * 1.6, 2.6, 0] }).add(new THREE.BoxGeometry(1.6, .55, .35), i % 2 ? 0xff3355 : 0xffffff, { glow: .8, t: [-4 + i * 1.6, 1.2, 0] }); im('gate', g.build(), cnt('gate')); }
    if (K.has('fire')) im('fire', G().add(new THREE.ConeGeometry(1.5, 7, 9, 1, true), 0xff5a1f, { glow: 1, t: [0, 3.5, 0] }).add(new THREE.ConeGeometry(.8, 5, 8, 1, true), 0xffe14d, { glow: 1.4, t: [0, 2.5, 0] }).build(), cnt('fire'));
  }
  const near2 = v => v.distanceToSquared(X.cam.position) < 90000;
  const beam = (a, b, w, col) => { const m = meshes.filo; if (!m || m.count >= 14) return; vs.subVectors(b, a); const l = vs.length(); if (l < .1) return; qq.setFromUnitVectors(UP, vs.multiplyScalar(1 / l)); m4.compose(vb.addVectors(a, b).multiplyScalar(.5), qq, vs.set(w, l, w)); m.setColorAt(m.count, cc.set(col)); m.setMatrixAt(m.count++, m4); };
  function draw() {
    if (!track) return; sync(); if (P.life) P.life.tick(X.time); for (const k in meshes) meshes[k].count = 0; const now = X.now, T = X.time; lampeggia(T);
    const at = (k, path, s, x, h, ry, sx, sy, sz, col, spin) => { const m = meshes[k]; if (!m || m.count >= m.instanceMatrix.count) return; path.at(s, A); if (!near2(A.p)) return; basis(m4, A, x, h); if (ry) m4.multiply(rot.makeRotationY(ry)); if (spin) m4.multiply(rot.makeRotationZ(spin)); m4.scale(vs.set(sx, sy, sz)); if (col != null) m.setColorAt(m.count, cc.set(col)); m.setMatrixAt(m.count++, m4); };
    const ring = (path, s, x, r, col) => at('segno', path, s, x, .14 + (path.ground ? path.ground(s, x, T) || 0 : 0), 0, r, 1, r, col);
    P.vBox.length = P.vMine.length = P.vShot.length = 0; // le casse le disegna game.js; qui aloni per quelle doppie e d'oro
    for (const b of P.boxes) { b.x = boxX(b); if (b.t > 0) continue; P.vBox.push(b); }
    for (const e of P.ents) { const g = Math.min(1, e.age * 4) * Math.min(1, e.t / 1.2); if (P.life) { e.path.at(e.s, A); if (A.p.distanceToSquared(X.cam.position) > 64) at('nube', e.path, e.s, e.x, .1, e.s, 1.7 * g, 1.4 * g, 1.7 * g); } else for (let i = 0; i < 6; i++) { const a = i * 1.047 + e.s, q = 2.3 + Math.sin(now * 2 + i) * .5; at('fumo', e.path, e.s + Math.sin(a) * 2.4, e.x + Math.cos(a) * 2.2, 1.3 + (i % 3) * .7, 0, q * g, q * g * .85, q * g, i % 2 ? 0xffffff : 0xcfc2ee); } }
    for (const q of P.spots) { const g = q.path.ground(q.s, q.x, T); if (q.k === 'schiuma') for (let i = 0; i < 4; i++) { const a = i * 1.6 + q.ph; at('schiuma', q.path, q.s + Math.sin(a) * q.r * .5, q.x + Math.cos(a) * q.r * .5, g + .1, a, q.r * .55, 1 + Math.sin(now * 2 + i) * .1, q.r * .55); } else { const b = bolla(q, T), k = b > 0 ? .5 + b * .5 : 1 + (1 + b) * .35; if (b > 0 || b < -.6) at('bolla', q.path, q.s, q.x, g + .3, 0, q.r * k, q.r * k * .75, q.r * k); ring(q.path, q.s, q.x, q.r, b > .7 || b < 0 ? 0xffffff : 0xff9ad8); } }
    for (const s of P.shots) { if (s.y === 'impulso') P.life ? at('a_impulso', s.path, s.s, s.x, .9 + s.h, Math.PI, 1.25, 1.25, 1.25) : at('h_impulso', s.path, s.s, s.x, 1 + s.h, now * 9, 1.5, 1.5, 1.5); else at('disco', s.path, s.s, s.x, .9 + s.h, now * 14, 1, 1, 1); if (s.y === 'impulso' && s.tg) ring(s.tg.path, s.tg.s, s.tg.x, 1.7 + Math.sin(now * 14) * .25, 0x4fe3ff); }
    for (const d of P.drones) { const t = d.tg, k = clamp((2.2 - d.t) / .5, 0, 1) * (P.life ? 1.7 : 1); if (P.life && meshes.nuvola.count < 6) P.life.setState(meshes.nuvola, meshes.nuvola.count, d.t < .7 ? 1 : 4, d.t < .7 ? 1 - d.t / .7 : 1); at('nuvola', t.path, t.s, t.x, t.h + 4.6 + clamp(d.t - 1.7, 0, .5) * 16, Math.sin(now * 2) * .3, k, k * (d.t < .6 ? 1 + Math.sin(now * 40) * .12 : 1), k); ring(t.path, t.s, t.x, 1.3 + d.t * 1.9, d.t < .6 ? Math.sin(now * 40) > 0 ? 0xffffff : 0xff2f4f : 0xffe14d); }
    for (const r of X.riders) { if (!r.mesh.root.visible) continue; if (/* l'oggetto in mano si vede nel pulsante, non attorno al rider */ false && r.item && ITEMS2[r.item] && !(r.use && r.use.t < .25) && (r === X.me || !r.lod)) at('h_' + r.item, r.path, r.s - 1.3, r.x + (r.x > 0 ? -.8 : .8) + Math.sin(now * 2.2 + r.i) * .12, r.h + 1.25 + Math.sin(now * 3 + r.i) * .12, P.life ? Math.sin(now * 1.3 + r.i) * .5 : now * 2.2, .5, .5, .5);
      if (r.star > 0 && P.life) at('a_stella', r.path, r.s, r.x, r.h + 1.1, 0, 1.5, 1.5, 1.5); else if (r.star > 0) at('aura', r.path, r.s, r.x, r.h + 1.1, now * 5, 1, 1, 1, [0xffe14d, 0xff6ad5, 0x6ff5ff][(now * 9 | 0) % 3]); if (r.mag > 0 && r.magT) { ring(r.magT.path, r.magT.s, r.magT.x, 2 + Math.sin(now * 12) * .3, 0xe8455a); beam(pt(r, .8), va.copy(r.magT.w).addScaledVector(r.magT.u, .8), .07 + Math.sin(now * 30) * .03, 0xff6a7c); } }
    for (const h of P.hits) { if (h.wave) continue; if (h.bolt) { beam(pt(h.bolt, 0), va.copy(h.bolt.w).addScaledVector(h.bolt.u, 5), .16 + Math.random() * .2, h.col); continue; } if (h.by.w.distanceToSquared(h.to.w) < 14400) beam(pt(h.by, 1), va.copy(h.to.w).addScaledVector(h.to.u, 1), .09 * h.t / .7, h.col);  }
    if (P.drawR) for (const g of P.rings) { const q = g.r * (1 + Math.max(0, .35 - (now - g.hot)) * 1.2); at('anello', main, g.s, g.x, g.h + .8, 0, q, q, q, now - g.hot < .4 ? 0xffffff : 0xffd21f); } if (P.drawR) for (const u of P.lifts) at('corrente', main, u.s, u.x, 7, now, u.r, 16, u.r);
    if (false) for (const q of P.apex) { const d = wrap(q.s - X.me.s); if (d < -4 || d > 85) continue; const hot = now - q.hot < .5, w = hwS(main, q.s); ring(main, q.s, q.sg * w * .68, hot ? 1.8 : .8 + Math.sin(now * 5) * .08, hot ? 0xffffff : 0xffe14d); }
    /* preavviso a terra degli attori: anello giallo da lontano, rosso quando ti riguarda */
    const me = X.me; if (me && me.path === main) for (const a of P.acts) if (a.tele && a.hit !== 'launch') for (let i = 0; i < a.n; i++) { const j = i * 4, sc = a.c[j + 3]; if (sc < .05) continue; const d = wrap(a.c[j] - me.s); if (d < -5 || d > 95) continue; const hot = d < 55 && Math.abs(a.c[j + 1] - me.x) < a.r * sc + 2; if (hot) ring(main, a.c[j], a.c[j + 1], (a.r * sc + .5) * (1 + Math.sin(now * (hot ? 16 : 6)) * .06), hot ? 0xff2f4f : a.tele.col || 0xffd21f); }
    for (const z of P.haz) {
      hazState(z, T, hz); const w = z.w || HAZ[z.k].w, hot = hz.tele > .02, bl = hz.on || Math.sin(now * (8 + hz.tele * 22)) > 0 ? 0xff2f4f : 0xffd21f;
      if (z.k === 'crusher') { at('crusher', main, z.s, hz.x, hz.y, 0, w / 3.2, 1, 1); ring(main, z.s, hz.x, w + .4, hot ? bl : 0xffffff); }
      else if (z.k === 'spinner') { at('spinner', main, z.s, hz.x, 0, hz.a, w / 6, 1, 1); ring(main, z.s, hz.x, w + .3, 0xff5436); }
      else if (z.k === 'boulder') { at('boulder', main, z.s, hz.x, 1.8, 0, 1, 1, 1, null, -hz.x / 1.8); ring(main, z.s, hz.x, 2.4, 0xff2f4f); ring(main, z.s, 6.6, 1, 0xffd21f); ring(main, z.s, -6.6, 1, 0xffd21f); }
      else if (z.k === 'geyser') { at('geyser', main, z.s, hz.x, 0, now * 4, 1, hz.y, 1); ring(main, z.s, hz.x, w + .3 + Math.sin(now * 8) * .2, 0x6ff5ff); }
      else if (z.k === 'bumper') { const q = 1 + Math.max(0, Math.sin(now * 5)) * .08; at('bumper', main, z.s, hz.x, 0, now, q, 1, q); }
      else if (z.k === 'gate') { at('gate', main, z.s, hz.x, -3.6 * (1 - hz.y), 0, .95, 1, 1); for (let i = -1; i < 2; i++) ring(main, z.s - 6, -hz.x + i * 2.6, 1, hot ? bl : 0x35e08a); }
      else if (z.k === 'fire') { at('fire', main, z.s, hz.x, 0, now * 9, 1, hz.y * (.9 + Math.sin(now * 31) * .12), 1); ring(main, z.s, hz.x, w + .5, hot ? bl : 0xff8a3d); }
    }
    for (const k in meshes) { const m = meshes[k]; m.visible = m.count > 0; if (m.visible) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }
    const ik = X.st === 'race' && X.me ? X.me.ink : 0; if (ik > 0 || ink && ink.style.opacity !== '0') { if (!ink) { ink = document.createElement('div'); ink.id = 'fumo'; ink.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:-1;opacity:0;background:radial-gradient(circle at 27% 38%,#8f82b8 0 9vmin,transparent 21vmin),radial-gradient(circle at 73% 33%,#8f82b8 0 10vmin,transparent 22vmin),radial-gradient(circle at 15% 62%,#a89cd0 0 7vmin,transparent 17vmin),radial-gradient(circle at 87% 58%,#a89cd0 0 7vmin,transparent 17vmin)'; document.getElementById('race').prepend(ink); } ink.style.opacity = ik > 0 ? (.55 * Math.min(1, ik / 1.2)).toFixed(2) : '0'; }
  }
  /* stato compatto per la rete */
  const netFlags = r => (r.star > 0 ? 64 : 0) | (r.led ? 128 : 0) | (r.glide ? 256 : 0) | (r.dive ? 8192 : 0) | (r.mode === 'acqua' ? 512 : 0) | (r.ink > 0 ? 1024 : 0) | (r.flick > 0 ? 2048 : 0) | (r.mag > 0 ? 4096 : 0);
  const packX = r => [r.trick ? TRICK_IDS.indexOf(r.trick.id) : -1, r.grind ? GRIND_IDS.indexOf(r.grind.id) : -1, r.wall || 0, r.item ? ITEM_IDS.indexOf(r.item) : -1, r.drift ? +r.dl.toFixed(1) : 0, r.sec];
  function unpackX(r, n, dt) {
    r.star = n.fl & 64 ? .3 : 0; r.glide = !!(n.fl & 256); r.dive = !!(n.fl & 8192); r.mode = r.dive ? 'tuffo' : r.glide ? 'volo' : n.fl & 512 ? 'acqua' : 'strada'; r.ink = n.fl & 1024 ? .2 : 0; if (n.fl & 2048 && !(r.flick > 0)) { r.flick = .42; r.fd = r.fd || 1; } r.flick = Math.max(0, r.flick - dt); if (n.dr) r.fd = n.dr; r.wing = to(r.wing, r.glide ? 1 : 0, dt * 3); r.dhop = Math.max(0, r.dhop - dt); if (n.dr && !r.pdr) r.dhop = .26; r.pdr = n.dr; r.dl = n.dl; if (r.use && (r.use.t += dt) > .8) r.use = null; r.sec = n.sec; r.surf = to(r.surf, r.mode === 'acqua' ? 1 : 0, dt * 3);
    r.wall = n.wall; r.item = ITEM_IDS[n.item] || null; const g = GRIND_IDS[n.gr]; if (g) { if (!r.grind || r.grind.id !== g) r.grind = { id: g, t: 0 }; else r.grind.t += dt; } else r.grind = null; if (r.wall || r.grind) spark(r, r.wall * .8, 1); r.zone = zoneOf(r.path, r.s, r);
    for (const b of P.boxes) if (b.t <= 0 && b.path === r.path && Math.abs(b.s - r.s) < 2 && Math.abs(boxX(b) - r.x) < 1.6 && Math.abs(r.h - b.h) < 3) b.t = 5;
  }
  function netTrick(r, i, dir) { const id = TRICK_IDS[i], T = TRICKS2[id]; if (T) r.trick = { id, n: T.n, ax: T.ax, dir: clamp(dir, -2, 2), t: 0, dur: T.d }; }
  return Object.assign(P, { load, carica, reset, fields, step, think, interact, draw, hurt, boost, remote, launchStart, announce, packX, unpackX, netTrick, netFlags, near, ground, useItem, drop, respawn, has, zoneOf, hwS, statOf: boardStats, K: { BASE, VB, VMAX }, removeEnt(id) { const i = P.ents.findIndex(e => e.id === id); if (i >= 0) P.ents.splice(i, 1); } });
}
