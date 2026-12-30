/* Scia: regole di gioco. Fisica, strade alternative, rail, trick, combo, oggetti, pericoli, eventi di gara e IA.
   game.js passa a makePlay un contesto X (rider, tempo, effetti, rete) e chiama i metodi restituiti in fondo. */
const S48 = 'stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const ITEMS2 = {
  impulso: { name: 'Impulso', desc: 'Insegue chi ti sta davanti', col: 0x6ff5ff, icon: `<circle cx="24" cy="24" r="8"/><path d="M4 24h8M36 24h8M24 4v8M24 36v8" ${S48}/>` },
  dischi: { name: 'Trio di dischi', desc: 'Tre dischi che rimbalzano sui bordi', col: 0xffb11f, icon: '<ellipse cx="24" cy="12" rx="13" ry="6"/><ellipse cx="13" cy="33" rx="10" ry="5"/><ellipse cx="36" cy="33" rx="10" ry="5"/>' },
  scudo: { name: 'Bolla', desc: 'Para un colpo per 8 secondi', col: 0x2ff0c8, icon: '<path d="M24 4l17 6v13c0 11-8 18-17 21C15 41 7 34 7 23V10z"/>' },
  mina: { name: 'Riccio', desc: 'Lascialo dietro di te', col: 0xff2f4f, icon: `<circle cx="24" cy="25" r="11"/><path d="M24 4v9M24 37v8M4 25h9M35 25h9M10 11l6 6M38 11l-6 6M10 39l6-6M38 39l-6-6" ${S48}/>` },
  finta: { name: 'Cassa finta', desc: 'Sembra un premio, ma non lo è', col: 0xff7a5c, icon: `<path d="M8 14l16-8 16 8v20l-16 8-16-8z" ${S48}/><path d="M18 19l12 12M30 19L18 31" ${S48}/>` },
  calamita: { name: 'Calamita', desc: 'Ti tira verso chi è davanti', col: 0xe8455a, icon: '<path d="M8 6h10v18a6 6 0 0012 0V6h10v18a16 16 0 01-32 0z"/>' },
  fumo: { name: 'Fumogeno', desc: 'Acceca chi ti precede', col: 0x8d7bb5, icon: '<circle cx="16" cy="28" r="10"/><circle cx="30" cy="30" r="9"/><circle cx="25" cy="18" r="10"/>' },
  spettro: { name: 'Spettro', desc: 'Intangibile, e rubi un oggetto', col: 0xcfe6ff, icon: '<path d="M10 42V20a14 14 0 0128 0v22l-7-5-7 5-7-5z"/>' },
  nuvola: { name: 'Nuvola nera', desc: 'Corri di più, ma passala in tempo', col: 0x59607d, icon: '<path d="M14 28a9 9 0 011-18 11 11 0 0120 3 8 8 0 01-1 15z"/><path d="M26 28l-7 9h7l-4 9 12-13h-7l3-5z"/>' },
  scambio: { name: 'Scambio', desc: 'Prendi il posto di chi hai davanti', col: 0xb06bff, icon: `<path d="M8 17h28l-7-8M40 31H12l7 8" ${S48}/>` },
  drone: { name: 'Vespa', desc: 'Punta il primo: si schiva saltando', col: 0xffd21f, icon: '<circle cx="24" cy="27" r="9"/><ellipse cx="11" cy="14" rx="9" ry="4"/><ellipse cx="37" cy="14" rx="9" ry="4"/><path d="M20 36h8l-4 9z"/>' },
  stella: { name: 'Supernova', desc: 'Sei secondi intoccabile e velocissimo', col: 0xfff07a, icon: '<path d="M24 2l6 14 15 1-12 10 4 15-13-8-13 8 4-15L3 17l15-1z"/>' },
  turbo3: { name: 'Triplo turbo', desc: 'Tre scatti da usare quando vuoi', col: 0xff6a1f, icon: `<path d="M8 38l16-12 16 12M8 26l16-12 16 12M8 14L24 4l16 10" ${S48}/>` },
  olio: { name: 'Macchia d’olio', desc: 'Chi ci passa perde aderenza', col: 0x3a3350, icon: '<path d="M24 4c8 11 13 17 13 25a13 13 0 01-26 0C11 21 16 15 24 4z"/>' },
  tempo: { name: 'Bolla lenta', desc: 'Lancia avanti una zona rallentata', col: 0x5f8cff, icon: `<circle cx="24" cy="24" r="18" ${S48}/><path d="M24 13v11l8 5" ${S48}/>` }
};
const ITEM_IDS = Object.keys(ITEMS2);
/* pesi [primo, metà classifica, ultimo]: davanti ci si difende, dietro si rimonta */
const ITEM_W = {
  impulso: [0, 14, 7], dischi: [0, 12, 7], scudo: [28, 6, 4], mina: [22, 5, 0], finta: [18, 5, 0], olio: [20, 4, 0], tempo: [10, 8, 6],
  calamita: [0, 10, 13], fumo: [0, 8, 8], spettro: [4, 8, 8], nuvola: [0, 6, 5], scambio: [0, 6, 10], drone: [0, 2, 8], stella: [0, 1, 14], turbo3: [0, 7, 16]
};
/* ax: asse del corpo (0 verticale, 1 capriola, 2 avvitamento); dir 0 = solo posa. d durata, p punti */
const TRICKS2 = {
  spin360: { n: 'Spin 360', ax: 0, dir: 1, d: .5, p: 100 }, spin720: { n: 'Spin 720', ax: 0, dir: 2, d: .82, p: 230 },
  backflip: { n: 'Backflip', ax: 1, dir: 1, d: .58, p: 140 }, frontflip: { n: 'Front flip', ax: 1, dir: -1, d: .58, p: 140 },
  barrel: { n: 'Avvitamento', ax: 2, dir: 1, d: .52, p: 120 }, kickflip: { n: 'Kickflip', ax: 2, dir: 0, d: .42, p: 80 }, shuvit: { n: 'Shuvit', ax: 0, dir: 0, d: .42, p: 80 },
  method: { n: 'Method', ax: 0, dir: 0, d: .62, p: 130 }, indy: { n: 'Indy', ax: 0, dir: 0, d: .56, p: 110 }, superman: { n: 'Superman', ax: 1, dir: 0, d: .7, p: 170 },
  rodeo: { n: 'Rodeo', ax: 1, dir: 1, d: .74, p: 200 }, cork: { n: 'Cork 720', ax: 2, dir: 2, d: .84, p: 240 }, handplant: { n: 'Handplant', ax: 1, dir: 0, d: .72, p: 190 }, mctwist: { n: 'McTwist', ax: 1, dir: 1, d: .96, p: 320 }
};
const TRICK_IDS = Object.keys(TRICKS2), GRIND_IDS = ['50-50', 'nosegrind', 'boardslide', 'tailslide'], GRIND_N = ['50-50', 'Nosegrind', 'Boardslide', 'Tailslide'];
const EVENTS = [
  { id: 'lunare', n: 'Gravità lunare' }, { id: 'doppi', n: 'Doppi oggetti' }, { id: 'turbo', n: 'Turbo infinito a inizio giro' }, { id: 'nebbia', n: 'Nebbia fitta' },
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

function makePlay(X) {
  const BASE = 69.5, LIM = .55, CF = .086, GRAV = 27, TAU = Math.PI * 2, A = newFrame(), B = newFrame(), hz = {}, nr = { s: 0, x: 0, y: 0 }, n2 = { s: 0, x: 0, y: 0 };
  const m4 = new THREE.Matrix4(), rot = new THREE.Matrix4(), va = new V3(), vb = new V3(), vs = new V3(), cc = new THREE.Color();
  const P = { vBox: [], vMine: [], vShot: [], boxes: [], ents: [], shots: [], drones: [], haz: [], props: [], ev: EVENTS[0], seed: 1, stats: {} };
  let track = null, main = null, L = 1, group = null, fogBase = null, droneT = -99, idN = 0, lead = null, lastBoost = 0, ink = null, inkT = 0;
  const has = e => P.ev.id === e, mine = r => r === X.me, snd = n => Snd.play(n), stat = k => { P.stats[k] = (P.stats[k] || 0) + 1; };
  const wrap = d => d > L / 2 ? d - L : d < -L / 2 ? d + L : d, bump = n => { X.shake = Math.max(X.shake, n); if (typeof FX !== 'undefined' && FX.shake) FX.shake(n); };
  const spark = (r, side, n = 2) => { if (r !== X.me && r.w.distanceToSquared(X.cam.position) > 3600) return; for (let i = 0; i < n; i++) X.fx.emit(r.w.x + r.rt.x * side - r.u.x * .4, r.w.y + r.rt.y * side - r.u.y * .4, r.w.z + r.rt.z * side - r.u.z * .4, r.f.x * r.v * .7 + (Math.random() - .5) * 12, 4 + Math.random() * 7, r.f.z * r.v * .7 + (Math.random() - .5) * 12, i % 2 ? 0xffe14d : 0xffffff, .3, .35, 22); };
  const puff = (r, n, col, sp = 12) => X.fx.burst(r.w, n, col, sp, .5, .5, 6, va.copy(r.f).multiplyScalar(r.v * .85));

  /* ---------- tabelle di vicinanza fra percorsi ----------
     per ogni campione della pista principale: punto più vicino del figlio e sua posizione laterale (x) e verticale (y) */
  function near(k, s, o) { // o = {s sul figlio, x, y} nel sistema della pista principale
    for (const T of k.nearT) { const q = (((s - T.a) % L) + L) % L / T.step, i = q | 0; if (i >= T.ks.length - 1) continue; const f = q - i; if (!(T.lx[i] < 90 && T.lx[i + 1] < 90)) continue; o.s = lerp(T.ks[i], T.ks[i + 1], f); o.x = lerp(T.lx[i], T.lx[i + 1], f); o.y = lerp(T.ly[i], T.ly[i + 1], f); return true; } return false;
  }
  function back(k, s, o) { const T = k.backT, q = clamp(s / k.ds, 0, T.ms.length - 1.001), i = q | 0, f = q - i; if (T.lx[i] > 90 || T.lx[i + 1] > 90) return false; o.s = T.ms[i] + wrap(T.ms[i + 1] - T.ms[i]) * f; o.x = lerp(T.lx[i], T.lx[i + 1], f); o.y = lerp(T.ly[i], T.ly[i + 1], f); return true; }
  function scan(k, from, to, i0, i1, lim) {
    const T = { a: 0, step: main.ds, ks: [], lx: [], ly: [] }, j0 = Math.ceil(from / main.ds), j1 = Math.floor(to / main.ds); T.a = j0 * main.ds;
    for (let j = j0; j <= j1; j++) { const q = ((j % main.N) + main.N) % main.N, p = main.P[q]; let b = 1e9, bi = -1; for (let i = i0; i <= i1; i++) { const e = p.distanceToSquared(k.P[i]); if (e < b) { b = e; bi = i; } } va.subVectors(k.P[bi], p); const lx = va.dot(main.R[q]), ly = va.dot(main.U[q]), ft = va.dot(main.T[q]); const ok = Math.abs(lx) < lim && Math.abs(ft) < 3.2; T.ks.push(bi * k.ds); T.lx.push(ok ? lx : 99); T.ly.push(ly); }
    return T;
  }
  function tables() {
    for (const k of main.kids) {
      const span = (k.s1 - k.s0 + L) % L, last = k.N - 1; k.nearT = [];
      if (k.kind === 'rail') k.nearT.push(scan(k, k.s0 - 1, k.s0 + span + 1, 0, last, HW + 7));
      else {
        const lim = HW + k.hw + 1, J = k.join; if (J && J.ks && J.ks.length > 4 && J.lx.length === J.ks.length && J.ly.length === J.ks.length) k.nearT.push({ a: J.a, step: J.step || main.ds, ks: J.ks, lx: J.lx, ly: J.ly }); else k.nearT.push(scan(k, k.s0, k.s0 + Math.min(200, span / 2), 0, last >> 1, lim));
        k.nearT.push(scan(k, k.s0 + span - Math.min(200, span / 2), k.s0 + span, last >> 1, last, lim));
      }
      const T = k.backT = { ms: [], lx: [], ly: [] }, j0 = Math.floor(k.s0 / main.ds) - 2, n = Math.ceil(span / main.ds) + 4;
      for (let i = 0; i < k.N; i++) { let b = 1e9, bi = 0; for (let j = 0; j < n; j++) { const q = ((j0 + j) % main.N + main.N) % main.N, e = k.P[i].distanceToSquared(main.P[q]); if (e < b) { b = e; bi = q; } } va.subVectors(k.P[i], main.P[bi]); const lx = va.dot(main.R[bi]); T.ms.push(bi * main.ds); T.lx.push(Math.abs(va.dot(main.T[bi])) < 3.2 ? lx : 99); T.ly.push(va.dot(main.U[bi])); }
    }
  }
  /* suolo effettivo: dove due strade si sovrappongono vale la più alta, così non ci si passa più attraverso */
  function ground(r, p = r.path, s = r.s, x = r.x) {
    let g = p.ground ? p.ground(s, x) : 0; if (p.kind === 'rail') return 0;
    if (p === main) { for (const k of p.kids) if (k.kind !== 'rail' && near(k, s, n2) && n2.y > -.3 && n2.y < 1.5 && Math.abs(x - n2.x) < k.hw + .2) g = Math.max(g, n2.y); }
    else if (back(p, s, n2) && Math.abs(n2.x + x) < HW + .2 && n2.y < .3 && n2.y > -1.5) g = Math.max(g, -n2.y);
    return g;
  }

  /* ---------- combo e trick ---------- */
  function combo(r, key, name, pts) {
    const c = r.combo, i = key; r.rep[i] = (r.rep[i] || 0); const f = Math.pow(.6, r.rep[i]++); c.n++; c.mult = Math.min(5, 1 + (c.n - 1) * .3); c.score += Math.round(pts * f * (has('festa') ? 2 : 1)); c.t = .75; c.name = name; stat('trick');
    if (mine(r)) { X.say(c.n > 1 ? name + ' x' + c.mult.toFixed(1).replace('.', ',') : name, 'trick'); snd(c.n > 3 ? 'bigair' : 'trick'); }
  }
  function bank(r) {
    const c = r.combo; if (!c.n) return; const tot = Math.round(c.score * c.mult); r.score = (r.score || 0) + tot; r.en = Math.min(100, r.en + Math.min(60, tot / 14)); boost(r, Math.min(2.1, .3 + tot / 620), clamp(.92 + tot / 9000, .92, 1.06));
    if (mine(r)) { X.say((c.n > 5 ? 'Leggendario' : c.n > 3 ? 'Pazzesco' : c.n > 1 ? 'Combo' : 'Pulito') + ' +' + tot, 'good'); snd('good'); } puff(r, 8 + Math.min(20, c.n * 4), [r.d.glow, 0xffffff]); drop(r);
  }
  function drop(r) { const c = r.combo; c.n = 0; c.score = 0; c.mult = 1; c.t = 0; r.rep = {}; }
  const airLeft = r => { const g = ground(r); return (r.vy + Math.sqrt(Math.max(0, r.vy * r.vy + 2 * r.gv * Math.max(0, r.h - g)))) / r.gv; };
  function setTrick(r, id, keep) {
    const T = TRICKS2[id], s = r.c.steer, left = r.path.kind === 'rail' ? 9 : airLeft(r) + (keep ? r.trick.t * r.trick.dur : 0); let dir = T.dir; if ((id.startsWith('spin') || id === 'cork' || id === 'barrel') && (Math.abs(s) > .3 ? s > 0 : r.tn % 2)) dir = -dir;
    r.trick = { id, n: T.n, ax: T.ax, dir, t: keep ? r.trick.t * .7 : 0, dur: clamp(left * .92, T.d * .7, T.d) }; r.tn++;
  }
  /* tocco = base, tieni premuto = presa, doppio tocco = versione grossa se c'è aria */
  function pick(r, mode) {
    const x = r.c.steer, y = r.c.sy, ax = Math.abs(x) > .35, up = y > .35, dn = y < -.35, big = r.path.kind === 'rail' || airLeft(r) + (r.trick ? r.trick.t * r.trick.dur : 0) > .62;
    if (mode === 'big' && big) return dn ? 'mctwist' : up ? 'cork' : ax ? 'spin720' : r.tn % 2 ? 'cork' : 'rodeo';
    if (mode === 'hold') return r.pipe && !ax ? 'handplant' : up ? 'superman' : dn ? 'handplant' : ax ? 'method' : 'indy';
    if (dn && ax) return 'rodeo'; if (up && ax) return 'barrel'; if (ax) return 'spin360'; if (up) return 'frontflip'; if (dn) return 'backflip'; return ['kickflip', 'shuvit', 'barrel'][r.tn % 3];
  }
  function trickInput(r) {
    const t = r.trick; if (!t) { if (r.c.je && airLeft(r) > .22) { setTrick(r, pick(r, 'tap')); r.tm = 0; r.up = false; } }
    else if (!r.up) { if (r.c.je && t.t < .6) { r.up = true; setTrick(r, pick(r, 'big'), true); } else if (r.c.jump && (r.tm += X.dt) > .2 && r.tm < 9) { r.up = true; setTrick(r, pick(r, 'hold'), true); } else if (!r.c.jump) r.tm = 9; }
  }
  function runTrick(r, dt) { const t = r.trick; if (!t) return; t.t += dt / t.dur; if (t.t >= 1) doneTrick(r); }
  function doneTrick(r) { const t = r.trick; if (!t) return; r.trick = null; r.lastTr = X.time; combo(r, t.id, t.n, TRICKS2[t.id].p * (r.pipe ? 1.3 : 1)); }
  function land(r, hard) {
    if (r.trick) { if (r.trick.t > .6) doneTrick(r); else { r.trick = null; drop(r); r.v *= .74; r.stun = Math.max(r.stun, .35); if (mine(r)) { X.say('Atterraggio storto!', 'bad'); snd('hit'); bump(.5); } } }
    if (r.combo.n && r.stun <= 0) { r.combo.t = .75; if (X.time - (r.lastTr || -9) < .3) { boost(r, .45, .95, .6); r.en = Math.min(100, r.en + 6); if (mine(r)) snd('land'); } }
    r.pipe = false; r.airT = 0; if (mine(r)) { if (hard) snd('land'); bump(hard ? .3 : .1); }
    for (let i = 0; i < (hard ? 9 : 3); i++) { const a = Math.random() * TAU; X.fx.emit(r.w.x, r.w.y - .4, r.w.z, r.f.x * r.v * .6 + Math.cos(a) * 6, 1.5, r.f.z * r.v * .6 + Math.sin(a) * 6, 0xffffff, .32, .35); }
  }
  function grindOn(r, name) { const s = Math.abs(r.c.steer) > .3 ? 2 + (r.tn & 1) : r.tn & 1; r.grind = { id: GRIND_IDS[s], t: 0 }; r.tn++; r.air = false; r.vy = 0; r.g = 0; r.drift = 0; r.dl = 0; r.trick && (r.trick.t > .4 ? doneTrick(r) : r.trick = null); r.pipe = false; combo(r, 'g' + s, name || GRIND_N[s], 90); if (mine(r)) { snd('grind'); bump(.2); X.vib(15); } }
  function grindRun(r, dt) { const g = r.grind; g.t += dt; r.combo.t = .75; r.combo.score += 90 * dt * (has('festa') ? 2 : 1); r.en = Math.min(100, r.en + 17 * dt); if (r.c.je) { const s = (GRIND_IDS.indexOf(g.id) + 1) % 4; r.grind = { id: GRIND_IDS[s], t: 0 }; combo(r, 'g' + s, GRIND_N[s], 80); r.vy = 4.5; } }

  /* ---------- colpi e turbo ---------- */
  function boost(r, t, k = 1, kick = 1) { if (r.stun > 0) return; if (t > .3) r.v = Math.max(r.v, Math.min(100, r.v + 9 * kick)); r.bk = r.boost > .2 ? Math.max(r.bk, k) : k; r.boost = Math.max(r.boost, t); }
  function safe(r) { return r.inv > 0 || r.stun > 0 || r.star > 0 || r.ghost > 0 || r.fin; }
  function hurt(r, kind = '') {
    if (r.rem || safe(r)) return false; if (r.shield > 0) { r.shield = 0; r.inv = .8; if (mine(r)) { snd('shield'); X.say('Parato!', 'good'); } return false; }
    const soft = kind === 'gate' || kind === 'storm' || kind === 'emp'; r.stun = soft ? .5 : .85; r.inv = r.stun + 1.5; r.v *= soft ? .55 : .42; r.boost = 0; r.ch = 0; r.dl = 0; r.drift = 0; r.trick = null; r.mag = 0; r.wall = 0; drop(r); stat('hit:' + (kind || 'colpo'));
    X.fx.burst(r.w, 22, [0xffffff, r.d.glow, 0xffd21f], 11, .6, .7, 10, va.copy(r.f).multiplyScalar(r.v)); if (mine(r)) { snd(kind === 'crusher' ? 'crush' : kind === 'fire' ? 'fire' : kind === 'storm' ? 'storm' : 'hit'); bump(1); X.vib(60); } return true;
  }

  /* ---------- cambio di percorso ---------- */
  function say(r, t, c = 'good') { if (mine(r)) X.say(t, c); }
  function toMain(r, o, x, h) { X.switchTo(r, main, ((o.s % L) + L) % L, x, h); }
  function tryJoin(r, dt) {
    if (r.jcd > 0 || r.fall) return; const lim = HW - LIM;
    for (const k of main.kids) {
      if (!near(k, r.s, nr)) continue; const rel = r.x - nr.x, h = r.h - nr.y;
      if (k.kind === 'rail') { if (r.stun > 0 || nr.s > k.len - 7 || Math.abs(rel) > (r.air ? 3.4 : 2.2)) continue; if (r.air ? (h < -2.4 || h > 4.5) : nr.y > 2.2 || nr.y < -2) continue; X.switchTo(r, k, nr.s, 0, Math.max(0, h * .3)); grindOn(r); r.h = 0; stat('rail'); say(r, 'Rail!'); return; }
      const inside = Math.abs(rel) < k.hw + .5, side = Math.sign(nr.x) || 1;
      if (nr.y > 1.4) { if (inside && r.air && h > -2 && h < 14 && (r.vy < 4 || h > 0)) { enter(r, k, rel, Math.max(0, h), true); return; } continue; } // strada alta: si sale da sopra, ovunque
      if (nr.y < -5 || !inside && !(r.x * side >= lim - .1)) continue;
      const edge = r.x * side >= lim - .1 && rel * side > -k.hw - 1.6, want = Math.abs(rel) < Math.abs(r.x) && Math.abs(rel) < k.hw && (r.c.steer * side > .12 || r.ai.want === k || Math.abs(rel) < k.hw * .45);
      if ((edge || want) && nr.s < k.len * .5) { enter(r, k, rel, Math.max(0, h), r.air || h > .6); return; }
    }
  }
  function enter(r, k, rel, h, air) { X.switchTo(r, k, nr.s, clamp(rel, -k.hw + LIM, k.hw - LIM), h); r.air = air; if (!air) r.h = 0; r.jcd = .5; stat('strada'); if (mine(r)) X.say(k.kind === 'high' ? 'Strada alta!' : 'Scorciatoia!', 'good'); }
  function leaveRail(r, dir) {
    const p = r.path; if (!back(p, r.s, nr)) return false; const toward = nr.x * dir < 0 || Math.abs(nr.x) < HW; if (!toward || Math.abs(nr.x) > HW + 6 || Math.abs(nr.y) > 11 || main.hole(nr.s)) return false;
    toMain(r, nr, clamp(nr.x, -HW + 1, HW - 1), Math.max(.3, nr.y + r.h)); r.grind = null; r.air = true; r.vy = 9; r.th = dir * .3; r.jcd = .6; r.combo.t = .75; if (mine(r)) snd('jump'); return true;
  }
  function advance(r, ds) {
    const p = r.path; r.s += ds;
    if (p === main) { if (r.s >= L) { r.s -= L; r.lap++; r.lapT = X.time; X.onLap(r); } return; }
    if (p.glass && !p.glass.broken && r.s >= p.glass.s && r.s - ds < p.glass.s) X.smash(r, p);
    if (r.s >= p.len) { const over = r.s - p.len, rail = p.kind === 'rail'; r.s = p.len; X.switchTo(r, main, (p.s1 + over) % L, clamp(r.x + p.x1, -HW + 1, HW - 1), r.h + p.y1); r.jcd = .5; if (rail) { r.grind = null; r.air = true; r.vy = 11; r.trick = null; boost(r, .6, .97); r.combo.t = .75; if (mine(r)) snd('jump'); } else if (!r.air) r.h = ground(r); }
  }

  /* ---------- fisica di un rider ---------- */
  function step(r, dt) {
    const c = r.c; let p = r.path, rail = p.kind === 'rail'; p.at(r.s, A); X.dt = dt; r.gv = GRAV * (has('lunare') ? .55 : 1);
    for (const k of ['stun', 'inv', 'shield', 'boost', 'star', 'ghost', 'mag', 'oil', 'slow', 'jcd', 'ink']) if (r[k] > 0) r[k] = Math.max(0, r[k] - dt);
    const go = X.st !== 'count', stun = r.stun > 0; let raw = stun ? 0 : c.steer; if (r.oil > 0) raw = raw * .45 + Math.sin(X.time * 7 + r.i) * .35;
    /* sterzo con peso: entra deciso, rientra morbido */
    r.sm = damp(r.sm || 0, raw, Math.abs(raw) > Math.abs(r.sm || 0) || raw * (r.sm || 0) < 0 ? 15 : 9, dt); const steer = r.sm;
    if (go && c.be && !stun) { const free = r.boost < .9; if (r.en >= 25 && free) { r.en -= 25; boost(r, 1.45, 1); if (mine(r)) { snd('boost'); X.vib(20); bump(.25); } X.fx.burst(vb.copy(r.w).addScaledVector(r.f, -1.4), 12, [r.d.glow, 0xffffff], 9, .3, .35, 0, va.copy(r.f).multiplyScalar(r.v * .55)); } else if (mine(r) && r.en < 25) X.say('Aria finita: fai trick!', 'bad'); } c.be = false;
    if (c.ie) { if (go) useItem(r); c.ie = false; if (mine(r)) X.hudItem(); }
    if (has('turbo') && go && r.lap >= 0 && X.time - (r.lapT || 0) < 10 && !r.fin) r.en = 100;
    /* velocità */
    const ai = r.human ? 1 : r.ai.k || 1, gap = lead && lead !== r ? lead.prog - r.prog : 0; let top = BASE * r.st.top * ai * (1 + r.slip * (has('scia') ? .22 : .13)) * (r.human ? 1 + clamp((gap - 50) / 500, 0, .08) : 1);
    if (r.boost > 0) top = Math.max(top, 92 * r.bk * lerp(1, ai, .6)); if (r.star > 0) top = Math.max(top, 97); if (rail || r.led) top = Math.max(top, 82); if (r.mag > 0) top *= 1.24; if (r.cloud > 0) top *= 1.07; if (r.ink > 0 && !r.human) top *= .94; if (r.slow > 0 && r.star <= 0) top *= .58; if (stun) top = 24; top *= 1 - A.t.y * .13; if (r.drift) top *= .975; top = go ? Math.min(top, 103) : 0;
    r.v += (top - r.v) * (1 - Math.exp(-(r.v < top ? (r.boost > 0 ? 6 : 1.35 * r.st.acc) : r.slow > 0 ? 5 : r.boost > 0 ? 3 : 1.15) * dt)); if (r.v < .05) r.v = 0;
    /* derapata a tre livelli */
    if (go && !rail && !r.led && !r.air && c.drift && !stun && r.v > 30) { if (!r.drift && Math.abs(steer) > .16) { r.drift = Math.sign(steer); r.dl = 0; } if (r.drift) { const a = r.dl | 0; r.dl = Math.min(3, r.dl + dt * (1.05 + Math.max(0, steer * r.drift) * .65)); if ((r.dl | 0) > a && mine(r)) { snd('tap'); X.vib(10); } } }
    else if (r.drift) { const l = Math.floor(r.dl); r.drift = 0; r.dl = 0; if (!stun && !r.air && l >= 1) { boost(r, [0, .6, 1.1, 1.8][l], [0, .95, 1.02, 1.1][l], [0, .7, 1.1, 1.7][l]); r.en = Math.min(100, r.en + l * 6); stat('derapata' + l); if (mine(r)) { X.say(['', 'Mini turbo', 'Super turbo', 'Ultra turbo'][l], 'good'); snd('pad'); if (l > 2) bump(.3); } } }
    if (r.mag > 0) { const t = r.magT, d = t ? t.prog - r.prog : 0; if (!t || d < 5 || d > 260) { r.mag = 0; if (t && d < 9) { boost(r, .9, 1.02); say(r, 'Fionda!'); } } else if (t.path === r.path && !r.air) r.x += clamp(t.x - r.x, -1, 1) * 5 * dt; }
    const tgt = rail || r.led ? 0 : (r.drift ? r.drift * .2 + steer * .52 : steer * .43) * r.st.grip * (r.air ? .9 : 1); r.th = damp(r.th, tgt, r.air ? 6 : 11, dt);
    /* laterale e bordi */
    const lim = p.hw - LIM; r.wall = 0;
    if (rail) r.x = 0;
    else if (r.led) r.x = damp(r.x, r.led.x, 18, dt);
    else {
      const lat = r.v * Math.sin(r.th) - (r.air ? .04 : r.drift ? .05 : CF) * A.k * r.v * r.v; r.x += (r.pipe ? -Math.sign(r.x) * 3.2 : lat) * dt; const pipe = p.pipeAt ? p.pipeAt(r.s) : 0, side = Math.sign(r.x);
      if (Math.abs(r.x) > lim) {
        if (p === main) { tryJoin(r, dt); if (r.path !== p) return finishStep(r, dt, go); }
        else if (back(p, r.s, nr) && Math.abs(nr.y) < 1.7 && Math.abs(nr.x + r.x) < HW - .3 && r.jcd <= 0) { toMain(r, nr, nr.x + r.x, Math.max(0, nr.y + r.h)); r.jcd = .4; r.air = r.air || nr.y > .5; return finishStep(r, dt, go); }
        r.x = side * lim;
        if (pipe > .5 && !r.air && lat * side > 5 && go && !stun) { r.air = true; r.pipe = true; r.vy = 10 + Math.min(9, lat * side * .4); r.th = -side * .1; r.held = false; r.ch = 0; stat('pipe'); if (mine(r)) { snd('bigair'); X.say('Tocca Salto: trick!', 'tip'); } }
        else if (!r.air) {
          if (c.jump && !stun && r.v > 30 && (r.wallT || 0) < 3.2) { // wallride: tieni Salto sul bordo
            r.wall = side; r.wallT = (r.wallT || 0) + dt; if (!r.wallOn) { r.wallOn = true; combo(r, 'wall', 'Wallride', 90); stat('wallride'); if (mine(r)) snd('wall'); } r.combo.t = .75; r.combo.score += 80 * dt; r.en = Math.min(100, r.en + 14 * dt); spark(r, side * .8);
          } else { r.v -= r.v * .5 * dt; r.scr = .12; if (mine(r) && (Math.abs(r.th) > .12) && X.now - r.dbg > .35) { r.dbg = X.now; snd('bump'); bump(.22); } }
        }
      } else if (p === main) { tryJoin(r, dt); if (r.path !== p) return finishStep(r, dt, go); }
    }
    if (!r.wall) { if (r.wallOn && !r.air && go && !stun) { r.wallOn = false; r.vy = 8.5; r.air = true; r.h += .05; r.held = false; r.ch = 0; r.th = -Math.sign(r.x) * .28; r.combo.t = .75; if (mine(r)) snd('jump'); } r.wallOn = false; r.wallT = Math.max(0, (r.wallT || 0) - dt * 1.5); }
    /* salto e trick */
    if (rail || r.led) {
      spark(r, 0, 2); r.held = false; if (c.je && Math.abs(c.steer) > .35) { const d = Math.sign(c.steer); if (rail ? leaveRail(r, d) : (r.led = null, r.grind = null, r.air = true, r.vy = 9, r.th = d * .35, r.jcd = .5, true)) { c.je = false; return finishStep(r, dt, go); } }
      if (r.grind) grindRun(r, dt); c.je = false; const base = r.led ? r.led.h || .9 : 0; r.vy -= 18 * dt; r.h = Math.max(base, r.h + r.vy * dt); if (r.h === base) r.vy = 0;
    } else if (!r.air) {
      if (go && c.jump && !stun) { r.held = true; r.ch = Math.min(1, r.ch + dt / .6); } else if (r.held) { r.held = false; if (go && !stun) { r.vy = 8.6 + r.ch * 7; r.air = true; r.h += .05; if (mine(r)) snd('jump'); } r.ch = 0; } c.je = false;
    } else { r.held = false; if (!stun && !r.fall) trickInput(r); c.je = false; }
    runTrick(r, dt);
    if (go) advance(r, r.v * Math.cos(r.th) / clamp(1 - A.k * r.x, .6, 1.5) * dt);
    finishStep(r, dt, go);
  }
  function finishStep(r, dt, go) {
    const p = r.path;
    if (r.led) { const d = wrap(r.s - r.led.s); if (p !== main || d > 0 || d < -(r.led.len || 12) - 4) { r.led = null; r.grind = null; r.air = true; r.vy = 8; r.combo.t = .75; r.jcd = .35; } }
    if (p.kind !== 'rail' && !r.led) {
      const g = ground(r), ho = p.hole(r.s);
      if (r.air) {
        r.airT = (r.airT || 0) + dt; r.vy -= r.gv * dt; r.h += r.vy * dt; if (ho && r.h < -.6) r.fall = true;
        if (r.h <= g && r.vy < 0 && !r.fall && !ho) { const hard = r.vy < -9; r.h = g; r.air = false; r.vy = 0; land(r, hard); } if (r.h < -16) respawn(r);
      } else if (g < r.g - .45) { const up = r.gr > 4; r.h = r.g; r.air = true; r.airT = 0; r.vy = up ? Math.max(12.5, r.v * .19) + (r.held ? 2.5 + r.ch * 5.5 : 0) : 2; r.held = false; r.ch = 0; if (mine(r) && up) { snd('jump'); X.say('Tocca Salto: trick!', 'tip'); } }
      else if (ho) { r.air = true; r.vy = 0; r.airT = 0; }
      else { const d = g - r.h; if (Math.abs(d) > .35) { p.at(r.s, A); r.off.addScaledVector(A.u, -d); if (d > 1.1) r.v *= .9; } r.h = g; }
      r.gr = r.air ? 0 : damp(r.gr || 0, (g - r.g) / dt, 30, dt); r.g = r.air ? 0 : g;
      /* muretti in mezzo alla pista: ci si aggancia passandoci sopra */
      if (p === main && r.jcd <= 0 && !r.fall && r.stun <= 0) for (const q of P.props) if (q.k === 'ledge') { const d = wrap(r.s - q.s); if (d > -(q.len || 12) - 1 && d < -2.5 && /* q.s è la fine del muretto */ Math.abs(r.x - (q.x || 0)) < (r.air ? 1.9 : 1.15) && r.h < (q.h || .9) + 2.5) { r.led = q; r.h = Math.max(r.h, q.h || .9); grindOn(r); r.vy = 0; if (mine(r)) snd('ledge'); stat('muretto'); break; } }
    }
    if (go && r.h < 1.2) for (const d of p.pads) if (Math.abs(r.s - d.s) < 5.4 && Math.abs(r.x - d.x) < 3.1 && r.boost < .7) { boost(r, 1, .97); if (mine(r)) { snd('pad'); X.vib(15); } }
    if (r.combo.n && !r.air && !r.grind && !r.wall) { r.combo.t -= dt; if (r.combo.t <= 0) bank(r); }
    r.prog = r.lap * L + X.mainS(r); r.scr = Math.max(0, (r.scr || 0) - dt);
  }
  function respawn(r) {
    const G = main.gaps; let g = null, bd = 1e9; for (const q of G) { const d = Math.abs(wrap(q.b - r.s)); if (d < bd) { bd = d; g = q; } }
    r.path = main; if (g) r.s = (g.b + 10) % L; r.x = 0; r.h = 4; r.vy = 0; r.v = 38; r.fall = false; r.air = true; r.trick = null; r.grind = null; r.led = null; r.pipe = false; drop(r); r.inv = 2; r.boost = 0; r.g = 0; r.off.set(0, 0, 0); r.hist.length = 0; stat('caduta'); if (mine(r)) { snd('fall'); X.flash = .6; X.resetCam(); }
  }

  /* ---------- oggetti ---------- */
  function draw_(r, gold) {
    const n = X.riders.length, gap = lead ? lead.prog - r.prog : 0, q = r.pl === 1 ? 0 : clamp(((r.pl || 4) - 1) / (n - 1) * .72 + clamp(gap / 220, 0, 1) * .4 + (gold ? .3 : 0), .12, 1), dr = X.time - droneT < 25 || X.riders.some(o => o.item === 'drone' || o.item2 === 'drone') || X.time < 20;
    let tot = 0; const w = ITEM_IDS.map(id => { const [a, b, c] = ITEM_W[id]; let v = q < .5 ? lerp(a, b, q * 2) : lerp(b, c, q * 2 - 1); if (id === 'drone' && dr || r.pl === n && c === 0 || r.pl === 1 && !a) v = 0; if (id === r.lastI) v *= .25; tot += v; return v; });
    let k = Math.random() * tot; for (let i = 0; i < w.length; i++) if ((k -= w[i]) <= 0 && w[i]) return ITEM_IDS[i]; return 'scudo';
  }
  function give(r, gold) { const id = draw_(r, gold); r.lastI = id; if (!r.item) { r.item = id; r.itemN = id === 'turbo3' ? 3 : 1; } else if (!r.item2) r.item2 = id; else { r.en = Math.min(100, r.en + 12); return; } stat('presa:' + id); if (!r.human) r.ai.it = 1 + Math.random() * 4 * MINDS[r.i][3] + 1; if (mine(r)) { snd('box'); X.hudItem(); } }
  function openBox(r, b) {
    b.t = 5; X.fx.burst(r.w, b.k === 2 ? 20 : 10, [0xffd21f, 0xff5436, 0xffffff], 9, .5, .4, 6, va.copy(r.f).multiplyScalar(r.v * .8)); if (r.rem) return;
    if (b.k === 0 && !has('doppi') && r.item && Math.random() < .35) { r.en = Math.min(100, r.en + 50); boost(r, .7); if (mine(r)) { X.say('Aria compressa! +50', 'good'); snd('box'); } return; }
    give(r, b.k === 2); if (b.k === 1 || has('doppi')) give(r); if (b.k === 2) { boost(r, .8, 1.02); say(r, 'Cassa d’oro!'); if (!r.item2) give(r, true); }
  }
  function ahead(r, max = 1e9) { let t = null, bd = max; for (const q of X.riders) { const d = q.prog - r.prog; if (q !== r && !q.fin && d > 2 && d < bd) { bd = d; t = q; } } return t; }
  const pi = r => track.paths.indexOf(r.path), rnd2 = v => +v.toFixed(1);
  function drop_(r, y, s, x) { s = r.path === main ? (s + L) % L : clamp(s, 0, r.path.len); const id = r.i + '-' + (++idN).toString(36) + (Math.random() * 1296 | 0).toString(36); addEnt(y, r.path, s, x, r, id); X.net.ev({ k: 'd', y, id, r: r.i, p: pi(r), s: rnd2(s), x: rnd2(x) }); }
  function addEnt(y, path, s, x, o, id) { P.ents.push({ y, path, s, x, o, id, age: 0, t: { mina: 40, finta: 45, olio: 16, tempo: 6.5 }[y] }); if (P.ents.length > 24) P.ents.shift(); }
  function addShot(y, path, s, x, h, o, tg, th) { if (P.shots.length < 16) P.shots.push({ y, path, s, x, h, o, tg, vx: th, t: y === 'disco' ? 3.2 : 5, v: y === 'disco' ? Math.max(112, o.v + 35) : 134 }); }
  function useItem(r) {
    const it = r.item; if (!it || r.stun > 0 || X.st === 'count') return; const m = mine(r), ev = X.net.ev; let spent = true;
    if (it === 'scudo') { r.shield = 8; m && snd('shield'); }
    else if (it === 'turbo3') { boost(r, 1.15, 1.03, 1.3); m && snd('boost'); if (--r.itemN > 0) spent = false; }
    else if (it === 'mina') { drop_(r, 'mina', r.s - 4, r.x); m && snd('mine'); }
    else if (it === 'finta') { drop_(r, 'finta', r.s - 4, r.x); m && snd('mine'); }
    else if (it === 'olio') { drop_(r, 'olio', r.s - 5, r.x); m && snd('mine'); }
    else if (it === 'tempo') { const t = ahead(r, 160), s = r.s + (t && t.path === r.path ? clamp(t.prog - r.prog + 45, 60, 180) : 70); if (r.path === main) drop_(r, 'tempo', s, t ? clamp(t.x, -5, 5) : r.x); else drop_(r, 'tempo', r.s + 40, 0); m && snd('shot'); }
    else if (it === 'impulso') { const t = ahead(r); addShot('impulso', r.path, r.s + 3, r.x, r.h, r, t, 0); ev({ k: 's', y: 'impulso', r: r.i, g: t ? t.i : -1, p: pi(r), s: rnd2(r.s), x: rnd2(r.x), a: 0 }); m && snd('shot'); }
    else if (it === 'dischi') { for (const a of [-14, 0, 14]) { addShot('disco', r.path, r.s + 3, r.x, r.h, r, null, a); ev({ k: 's', y: 'disco', r: r.i, g: -1, p: pi(r), s: rnd2(r.s), x: rnd2(r.x), a }); } m && snd('shot'); }
    else if (it === 'calamita') { const t = ahead(r, 250); if (t) { r.mag = 3.2; r.magT = t; m && (snd('magnet'), X.say('Agganciato a ' + (t.nm || t.d.name), 'good')); } else boost(r, 1.2, 1); }
    else if (it === 'fumo') { ev({ k: 'i', r: r.i, g: Math.round(r.prog) }); inkAll(r, r.prog); m && (snd('ink'), X.say('Fumo negli occhi!', 'good')); }
    else if (it === 'spettro') { r.ghost = 5; let t = null; for (const q of X.riders) if (q !== r && q.item && !q.fin && Math.abs(q.prog - r.prog) < 300 && (!t || q.pl < t.pl)) t = q; if (t) { r.item2 = r.item2 || t.item; if (t.rem) ev({ k: 'h', r: r.i, g: t.i }); else stolen(t, r); say(r, 'Rubato: ' + ITEMS2[t.item || r.item2].name); if (t.rem) t.item = null; } else boost(r, 1, 1); m && snd('ghost'); }
    else if (it === 'nuvola') { r.cloud = 7; m && (snd('storm'), X.say('Tocca qualcuno per passarla!', 'big')); }
    else if (it === 'scambio') { const t = ahead(r, 60); if (t && !(t.star > 0 || t.ghost > 0 || t.shield > 0 || t.fall || t.path.kind === 'rail' || r.path.kind === 'rail' || r.led)) { const a = { p: r.path, s: r.s, x: r.x, l: r.lap }, b = { p: t.path, s: t.s, x: t.x, l: t.lap }; ev({ k: 'w', r: r.i, g: t.i, p: pi(r), s: rnd2(a.s), x: rnd2(a.x), l: a.l }); put(r, b); if (!t.rem) { put(t, a); say(t, 'Ti hanno scambiato!', 'bad'); } r.inv = Math.max(r.inv, .8); m && (snd('swap'), X.say('Scambio!', 'big')); } else { spent = false; if (m) X.say('Nessuno entro 60 metri', 'bad'); else { spent = true; boost(r, 1); } } }
    else if (it === 'drone') { let t = null; for (const q of X.riders) if (q !== r && !q.fin && (!t || q.prog > t.prog)) t = q; if (t) { launch(r, t); ev({ k: 'l', r: r.i, g: t.i }); } m && snd('drone'); }
    else if (it === 'stella') { r.star = 6; r.cloud = 0; r.v = Math.min(98, r.v + 14); m && (snd('star'), X.say('Supernova!', 'big')); }
    if (spent) { stat('usa:' + it); r.item = r.item2; r.item2 = null; r.itemN = r.item === 'turbo3' ? 3 : 1; }
    if (m) X.hudItem();
  }
  function put(r, o) { X.switchTo(r, o.p, clamp(o.s, 0, o.p.len - .01), clamp(o.x, -o.p.hw + LIM, o.p.hw - LIM), 0); r.lap = o.l; r.h = r.g = ground(r); r.air = !!o.p.hole(r.s); if (r.air) { r.h = 1.5; r.vy = 9; } r.led = r.grind = null; r.wallOn = false; r.jcd = .4; r.prog = r.lap * L + X.mainS(r); }
  function stolen(t, by) { if (!t.item) return; t.item = t.item2; t.item2 = null; t.itemN = t.item === 'turbo3' ? 3 : 1; if (mine(t)) { X.say((by.nm || by.d.name) + ' ti ha derubato!', 'bad'); snd('ghost'); X.hudItem(); } }
  function launch(o, t) { droneT = X.time; P.drones.push({ o, tg: t, t: 3.4 }); if (P.drones.length > 3) P.drones.shift(); if (mine(t)) { X.say('Vespa in arrivo: salta!', 'big'); snd('drone'); } }
  function inkAll(r, prog) { for (const q of X.riders) if (q !== r && !q.rem && !q.fin && q.prog > prog && q.prog < prog + 420 && q.star <= 0 && q.ghost <= 0) { if (q.shield > 0) { q.shield = 0; continue; } q.ink = 2.8; if (mine(q)) { snd('ink'); X.say('Non vedo niente!', 'bad'); inkT = 2.8; } } }
  /* eventi dagli altri telefoni: net.js ha già verificato mittente e tipi */
  function remote(e, r, p) {
    const g = Number.isInteger(e.g) ? X.riders[e.g] : null, s = p ? clamp(+e.s || 0, 0, p.len - .01) : 0, x = clamp(+e.x || 0, -10, 10), mineG = g && !g.rem && g !== r;
    if (e.k === 'd' && p && ['mina', 'finta', 'olio', 'tempo'].includes(e.y)) addEnt(e.y, p, s, x, r, String(e.id).slice(0, 12));
    else if (e.k === 's' && p && (e.y === 'impulso' || e.y === 'disco')) addShot(e.y, p, s, x, 0, r, g, clamp(+e.a || 0, -14, 14));
    else if (e.k === 'i') inkAll(r, +e.g || 0);
    else if (e.k === 'l' && g && g !== r) launch(r, g);
    else if (e.k === 'h' && mineG) stolen(g, r);
    else if (e.k === 'c' && mineG && g.star <= 0) { g.cloud = clamp(+e.t || 3, 1.5, 7); g.cloudC = 1; say(g, 'Nuvola nera! Passala!', 'bad'); if (mine(g)) snd('storm'); }
    else if (e.k === 'w' && mineG && p && Math.abs(g.prog - r.prog) < 260) { put(g, { p, s, x, l: clamp(Math.round(+e.l || 0), g.lap - 1, g.lap) }); g.inv = Math.max(g.inv, .8); say(g, 'Ti hanno scambiato!', 'bad'); if (mine(g)) snd('swap'); }
    else if (e.k === 'b' && mineG) { g.v *= .9; if (mine(g)) { snd('bounce'); bump(.3); } }
  }

  /* ---------- interazioni ---------- */
  const boxX = b => b.mv ? clamp(b.x0 + Math.sin(X.time * 1.3 + b.ph) * b.mv, -8.6, 8.6) : b.x0;
  function interact(dt) {
    const R = X.riders, me = X.me; lead = null; for (const r of R) if (!r.fin && (!lead || r.prog > lead.prog)) lead = r; let push = 0;
    for (let i = 0; i < R.length; i++) {
      const a = R[i]; a.slipT = 0;
      if (!a.fin && !a.fall) for (const b of P.boxes) if (b.t <= 0 && b.path === a.path && Math.abs(b.s - a.s) < 2.6 && Math.abs(boxX(b) - a.x) < 1.95 && Math.abs(a.h - b.h) < 3) openBox(a, b);
      for (let j = 0; j < R.length; j++) if (j !== i) {
        const b = R[j]; if (a.path !== b.path) continue; let d = b.s - a.s; if (a.path === main) d = wrap(d); const dx = b.x - a.x; if (d > 40 || d < -6) continue;
        if (d > 3.5 && d < 38 && Math.abs(dx) < 2.3 && b.v > 40 && !a.air) a.slipT = 1;
        if (!a.rem && a.air && a.vy < -1 && Math.abs(d) < 2.4 && Math.abs(dx) < 1.5 && a.h - b.h > .7 && a.h - b.h < 2.4 && !a.ghost && !b.ghost) { a.vy = 12; combo(a, 'testa', 'Rimbalzo in testa', 160); if (b.rem) X.net.ev({ k: 'b', r: a.i, g: b.i }); else b.v *= .9; if (mine(a)) snd('bounce'); stat('testa'); continue; }
        if (Math.abs(d) < 2.4 && Math.abs(dx) < 1.7 && Math.abs(a.h - b.h) < 1.6) {
          if (a.cloud > 0 && !a.rem && !(a.cloudC > 0) && !b.star && !b.ghost && !b.fin) { const t = Math.max(2, a.cloud); a.cloud = 0; say(a, 'Passata!'); if (b.rem) X.net.ev({ k: 'c', r: a.i, g: b.i, t: rnd2(t) }); else { b.cloud = t; b.cloudC = 1; say(b, 'Nuvola nera! Passala!', 'bad'); } }
          if (a.star > 0 && !b.rem) hurt(b, 'stella');
          if (j > i && push < 6 && Math.abs(dx) < 1.35 && Math.abs(d) < 2 && a.path.kind !== 'rail' && !a.led && !b.led && !(a.ghost > 0 || b.ghost > 0)) { push++; const s = dx >= 0 ? 1 : -1, pu = (1.35 - Math.abs(dx)) * .5; if (!a.rem) a.x -= s * pu; if (!b.rem) b.x += s * pu; const ab = a.boost > 0, bb = b.boost > 0; if (ab !== bb) { const l = ab ? b : a; if (!l.rem) l.v *= 1 - 1.4 * dt; } a.th -= s * .05; b.th += s * .05; if ((a === me || b === me) && X.now - (me.bt || 0) > .3) { me.bt = X.now; snd('bump'); bump(.25); X.fx.burst(va.addVectors(a.w, b.w).multiplyScalar(.5), 8, [0xffd21f, 0xffffff], 10, .35, .3, 10, vb.copy(me.f).multiplyScalar(me.v)); } }
        }
      }
      const full = a.slip >= 1; a.slip = clamp(a.slip + (a.slipT ? dt * (has('scia') ? 2 : .95) : -dt * 1.1), 0, 1); if (a.slip >= 1 && !a.slipB) { a.slipB = true; if (a === me) { X.say('Sei in scia!', 'good'); snd('scia'); } } if (full && !a.slipT && a.slipB && !a.rem && X.time - (a.slipK || -9) > 8) { a.slipB = false; a.slipK = X.time; boost(a, has('scia') ? 1.3 : .85, 1); stat('fionda'); if (a === me) X.say('Fionda!', 'good'); } if (a.slip <= 0) a.slipB = false; if (a.slipT && !a.rem) a.en = Math.min(100, a.en + dt * 5);
      if (a.rem || a.fall) continue;
      if (a.cloudC > 0) a.cloudC -= dt; if (a.cloud > 0 && (a.cloud -= dt) <= 0) { a.cloud = 0; hurt(a, 'storm'); }
      for (let q = P.ents.length - 1; q >= 0; q--) {
        const e = P.ents[q]; if (e.path !== a.path || e.o === a && (e.age < 1.2 || e.y === 'tempo')) continue; let d = e.s - a.s; if (a.path === main) d = wrap(d); const dx = Math.abs(e.x - a.x);
        if (e.y === 'tempo') { if (Math.abs(d) < 9 && dx < 7.5 && a.h < 7 && e.age > .7 && a.star <= 0 && a.ghost <= 0) { if (!(a.slow > 0)) say(a, 'Tempo rallentato!', 'bad'); a.slow = .12; } }
        else if (e.y === 'olio') { if (Math.abs(d) < 2.8 && dx < 2.6 && a.h < .8 && !(a.oil > 0) && !safe(a)) { a.oil = 1; a.v *= .86; stat('hit:olio'); say(a, 'Olio!', 'bad'); if (mine(a)) snd('ink'); } }
        else if (Math.abs(d) < 1.9 && dx < 1.55 && a.h < 1.9 && !(a.ghost > 0)) { P.ents.splice(q, 1); X.net.ev({ k: 'x', id: e.id }); if (hurt(a, e.y) && e.y === 'finta') say(a, 'Era finta!', 'bad'); X.fx.burst(a.w, 28, [ITEMS2[e.y].col, 0xffd21f, 0xffffff], 15, .9, .6, 6); }
      }
      if (X.st !== 'count' && !a.fin) hazards(a);
    }
    for (const b of P.boxes) if (b.t > 0) b.t -= dt; for (let i = P.ents.length - 1; i >= 0; i--) { const e = P.ents[i]; e.age += dt; if ((e.t -= dt) <= 0) P.ents.splice(i, 1); }
    shots(dt);
    for (let i = P.drones.length - 1; i >= 0; i--) { const d = P.drones[i], t = d.tg; if ((d.t -= dt) > 0) continue; P.drones.splice(i, 1); X.fx.burst(t.w, 34, [0xffd21f, 0xff6a1f, 0xffffff], 18, .9, .7, 6); if (t.rem || t.fin) continue; if (t.h > 2.2 || t.trick) { say(t, 'Schivata!'); t.en = Math.min(100, t.en + 25); } else hurt(t, 'drone'); }
  }
  function shots(dt) {
    for (let i = P.shots.length - 1; i >= 0; i--) {
      const s = P.shots[i], t = s.tg, ds = s.v * dt; s.t -= dt;
      if (s.path === main && t) for (const k of main.kids) if (t.path === k && near(k, s.s, nr) && nr.s < k.len * .6) { s.path = k; s.s = nr.s; s.x -= nr.x; break; }
      s.s += ds; if (s.path !== main && s.s > s.path.len) { s.s = s.path.s1 + s.s - s.path.len; s.x += s.path.x1; s.path = main; } if (s.path === main && s.s > L) s.s -= L;
      if (t) { s.x = damp(s.x, t.path === s.path ? t.x : 0, 5, dt); s.h = damp(s.h, t.path === s.path ? t.h : 0, 5, dt); } else { s.x += s.vx * dt; const w = s.path.hw || 1; if (Math.abs(s.x) > w - .6) { s.x = Math.sign(s.x) * (w - .6); s.vx = -s.vx; } s.h = damp(s.h, 0, 4, dt); }
      let dead = s.t <= 0; for (const r of X.riders) if (r !== s.o && r.path === s.path && Math.abs(r.s - s.s) < 3 && Math.abs(r.x - s.x) < 1.7 && Math.abs(r.h - s.h) < (t ? 3 : 1.8) && !(r.ghost > 0)) { const ok = r.rem ? !safe(r) && r.shield <= 0 : hurt(r, s.y); if (ok && s.o === X.me) { X.say('Colpito ' + (r.nm || r.d.name) + '!', 'good'); snd('hit'); } X.fx.burst(r.w, 24, [ITEMS2[s.y === 'disco' ? 'dischi' : 'impulso'].col, 0xffffff], 14, .7, .5, 0); dead = true; break; }
      if (dead) P.shots.splice(i, 1);
    }
  }
  const T0 = () => X.time;
  function hazards(a) {
    if (a.path !== main) return;
    for (const z of P.haz) {
      const d = wrap(a.s - z.s), w = z.w || HAZ[z.k].w; if (Math.abs(d) > 8) continue; hazState(z, T0(), hz); const dx = a.x - hz.x;
      if (z.k === 'geyser') { if (hz.on && Math.abs(d) < 3 && Math.abs(dx) < w && a.h < 2.5 && a.vy < 8) { a.air = true; a.led = a.grind = null; a.airT = 0; a.vy = 19; a.h += .1; a.held = false; a.ch = 0; stat('geyser'); if (mine(a)) { snd('geyser'); X.say('Geyser: trick grossi!', 'tip'); } puff(a, 14, [0xffffff, 0x9fe8ff]); } continue; }
      if (z.k === 'bumper') { if (Math.abs(d) < 1.8 && Math.abs(dx) < w + .3 && a.h < 2 && X.time - (a.bumpT || -9) > .5) { a.bumpT = X.time; const s = dx < 0 ? -1 : 1; a.th = s * .6; a.sm = s; a.x += s * .6; a.v *= .92; if (mine(a)) { snd('bounce'); bump(.4); } puff(a, 8, [0xff5436, 0xffffff]); } continue; }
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
    const a = r.ai, c = r.c, p = r.path, M = MINDS[r.i], me = X.me, gap = me ? r.prog - me.prog : 0; p.at(r.s, A); p.at(r.s + 26, B); c.je = false;
    const wave = 1 + Math.sin(X.time * .16 + r.i * 2.1 + P.seed % 7) * .028; // giornate sì e no: la classifica si muove
    a.k = r.human ? 1 : D.k * wave * (gap > 40 ? lerp(1, .9, clamp((gap - 40) / 140, 0, 1)) : gap < -40 ? lerp(1, 1.1, clamp((-gap - 40) / 180, 0, 1)) : 1) * (lead && lead !== r ? 1 + clamp((lead.prog - r.prog - 30) / 900, 0, .06) : .985);
    a.t -= dt; if (a.t <= 0) { a.t = 1.2 + Math.random() * 2; a.x = (Math.random() * 2 - 1) * M[4]; }
    let tx = a.x * (p === main ? 1 : .35) + clamp(B.k * 220, -4.5, 4.5), press = false; a.want = null;
    if (p === main) {
      for (let i = 0; i < p.kids.length; i++) { const k = p.kids[i], d = wrap(k.s0 - r.s); if (d < -190 || d > 130) continue; const key = r.lap + ':' + i; if (a.plan[key] == null) a.plan[key] = Math.random() < (r.human ? .8 : k.kind === 'rail' ? .3 + M[1] * .4 : .2 + D.b * .2 + M[2] * .25); if (!a.plan[key]) continue; if (d > 0) { tx = clamp(k.x0, -9.3, 9.3); a.want = k; if (k.kind === 'high') press = p.ramps.some(q => { const e = wrap(q.s - r.s); return e > 0 && e < 55; }); if (k.glass && d < 26 && r.en >= 25 && r.boost < .3) c.be = true; } else if (d > -60 && near(k, r.s, nr) && nr.y < 1.4 && Math.abs(nr.x) < 12) { tx = clamp(nr.x, -9.4, 9.4); a.want = k; } }
      if (!r.item2) for (const b of P.boxes) if (b.t <= 0 && b.path === p) { const d = wrap(b.s - r.s); if (d > 5 && d < 48 && Math.abs(boxX(b) - tx) < 3.2 && !a.want) { tx = boxX(b); break; } }
      for (const q of P.props) { const d = wrap(q.s - (q.len || 12) - r.s); if (d > 4 && d < 60 && Math.abs((q.x || 0) - tx) < 4 && !a.want) { tx = M[1] > .45 ? q.x || 0 : tx; } }
      for (const z of P.haz) { const d = wrap(z.s - r.s); if (d < 1 || d > 62) continue; hazState(z, X.time + d / Math.max(30, r.v), hz); if (z.k === 'geyser') { if (M[1] > .5 && hz.on) tx = hz.x; continue; } if (!hz.on && z.k !== 'gate') continue; const w = z.k === 'gate' ? 5.6 : (z.w || HAZ[z.k].w) + 1.4; if (Math.abs(tx - hz.x) < w) { const lo = hz.x - w, hi = hz.x + w; tx = (Math.abs(r.x - lo) < Math.abs(r.x - hi) && lo > -9 || hi > 9) && lo > -9.3 ? lo : Math.min(9.2, hi); if (z.k === 'spinner' && Math.abs(r.x - hz.x) < w) press = d > r.v * .16; } }
    }
    for (const m of P.ents) if (m.path === p && m.o !== r) { const d = p === main ? wrap(m.s - r.s) : m.s - r.s, w = m.y === 'tempo' ? 8 : 2.6; if (d > 0 && d < 45 && Math.abs(m.x - tx) < w && (m.y !== 'finta' || M[3] > .5)) tx = m.x > 0 ? m.x - w : m.x + w; }
    for (const d of P.drones) if (d.tg === r && d.t < .62 && d.t > .3 && a.dodge !== d) { if (Math.random() < .35 + D.b * .3) press = true; else a.dodge = d; }
    if (r.mag > 0 || r.star > 0) tx = lerp(tx, ahead(r) ? ahead(r).x : tx, .6); if (r.ink > 0) tx += Math.sin(X.time * 5 + r.i) * 3;
    const cv = Math.abs(B.k) * r.v * r.v, dv = r.drift, need = (dv ? .05 * B.k * r.v / r.st.grip - dv * .2 : CF * B.k * r.v / r.st.grip) / (dv ? .52 : .43); c.steer = clamp((tx - r.x) * .14 + need, -1, 1); c.sy = 0;
    c.drift = !r.air && (dv ? Math.sign(B.k) === dv && cv > 18 && r.dl < 1.3 + M[2] * 2 && Math.abs(r.x - tx) < 7 : cv > 45 && c.steer * Math.sign(B.k) > .17 && Math.random() < dt * 4);
    if (Math.abs(r.x) > p.hw - LIM - .15 && !r.air && p.kind !== 'rail' && !a.want && !(p.pipeAt && p.pipeAt(r.s) > .5)) { a.wr = a.wr || (Math.random() < M[1] * .12 ? .5 + Math.random() : 0); if (a.wr > 0) press = true; } a.wr = Math.max(0, (a.wr || 0) - dt);
    c.jump = press;
    if (r.air && r.path.kind !== 'rail') { const tt = r.gv ? airLeft(r) : 0; if (!r.trick && tt > .55 && Math.random() < dt * 14 * (.3 + M[1])) { c.je = true; a.up = tt > .95 && Math.random() < M[1]; const q = Math.random(); c.steer = q < .3 ? -1 : q < .6 ? 1 : 0; c.sy = Math.random() < .5 ? (Math.random() < .5 ? 1 : -1) : 0; } else if (r.trick && a.up && !r.up && r.trick.t < .4) { c.je = true; a.up = false; c.sy = Math.random() < .4 ? -1 : 0; } }
    if ((p.kind === 'rail' || r.led) && Math.random() < dt * .9 * (.3 + M[1])) { c.je = true; c.steer = 0; }
    r.en = Math.min(100, r.en + dt * (1.5 + D.b * 2.5)); if (r.en > 50 && r.boost <= 0 && Math.abs(B.k) < .008 && Math.random() < .02 * (.5 + D.b) && X.time > 3) c.be = true;
    if (r.item) { a.it -= dt; const it = r.item, back_ = X.riders.some(q => q !== r && r.prog - q.prog > 3 && r.prog - q.prog < 32), def = it === 'mina' || it === 'finta' || it === 'olio'; if (it === 'scudo' && P.drones.some(d => d.tg === r)) a.it = 0; if (it === 'scambio' && !ahead(r, 58) && a.it > -6) return; if (def && !back_ && a.it > -5) return; if (a.it < 0) { a.it = it === 'turbo3' ? 1.4 : 1.5 + Math.random() * 5 * M[3]; c.ie = true; } }
  }

  /* ---------- partita: caricamento e sorteggio ---------- */
  const meshes = {};
  function load(t, scene) {
    if (group) { scene.remove(group); group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
    for (const k in meshes) delete meshes[k]; track = t; main = t.main; L = main.len; main.hw = main.hw || HW; for (const q of t.paths) q.pads = q.pads || []; tables();
    P.haz = (main.haz || []).filter(z => HAZ[z.k] && Number.isFinite(z.s)); P.props = (main.props || []).filter(q => Number.isFinite(q.s)); group = new THREE.Group(); scene.add(group); fogBase = scene.fog && scene.fog.far ? [scene.fog.near, scene.fog.far] : null; build();
  }
  function reset(seed) {
    seed = (seed >>> 0) || 1; P.seed = seed; P.fresh = true; const R = rng(seed); P.ev = EVENTS[R() * EVENTS.length | 0]; P.ents = []; P.shots = []; P.drones = []; P.stats = {}; droneT = -99; inkT = 0; lead = null; idN = 0; P.boxes = [];
    if (fogBase && X.scene.fog) { const f = has('nebbia') ? [30, 330] : fogBase; X.scene.fog.near = f[0]; X.scene.fog.far = f[1]; }
    const free = s => !main.hole(s) && !P.haz.some(z => Math.abs(wrap(z.s - s)) < 9), add = (path, s, x, k, h = 0, mv = 0) => P.boxes.push({ path, s, x, x0: x, k, h, mv, ph: R() * TAU, t: 0 });
    (track.def.boxes || []).forEach((u, i) => { let s = main.sOf(u) + (R() - .5) * 24; if (!free(s)) s = main.sOf(u); const mv = R() < (has('caos') ? .95 : .35) ? 2 + R() * 2.5 : 0, dbl = R() * 4 | 0, sh = (R() - .5) * 2; [-6, -2, 2, 6].forEach((x, j) => add(main, (s + (R() < .3 ? (j % 2) * 5 : 0) + L) % L, x + sh, j === dbl && R() < .6 ? 1 : 0, 0, mv)); });
    for (const k of main.kids) if (k.kind !== 'rail') add(k, k.len * (.45 + R() * .15), (R() - .5) * 4, k.kind === 'high' || R() < .3 ? 2 : 1);
    const nG = has('oro') ? 7 : 2; for (let i = 0; i < nG; i++) { const air = main.ramps.length && R() < .5, q = main.ramps[R() * main.ramps.length | 0]; if (air) add(main, (q.s + 13 + R() * 10) % L, q.x + (R() - .5) * 8, 2, 4.6); else { const s = 80 + R() * (L - 160); if (free(s)) add(main, s, (R() < .5 ? -1 : 1) * 8.5, 2); } }
    P.shift = R() * 10; for (const z of P.haz) z.p0 == null ? z.p0 = z.p || 0 : 0; for (const z of P.haz) z.p = z.p0 + P.shift; for (const r of X.riders) r.ev = P.ev.n;
  }
  /* campi aggiunti a ogni rider */
  const fields = () => ({ item2: null, itemN: 1, star: 0, ghost: 0, mag: 0, magT: null, cloud: 0, cloudC: 0, oil: 0, slow: 0, ink: 0, jcd: 0, wall: 0, wallT: 0, wallOn: false, led: null, grind: null, pipe: false, sm: 0, gr: 0, gv: GRAV, tm: 9, up: false, rep: {}, score: 0, lapT: 0, combo: { n: 0, score: 0, mult: 1, t: 0, name: '' }, ev: P.ev.n });
  /* partenza a razzo: 0.55..0.96 di carica è perfetto, troppo a lungo surriscalda */
  function launchStart(r) { r.v = 12; r.lapT = 0; if (r.human) { if (r.held && r.ch > .5) { const top = r.ch < .97; boost(r, top ? 1.7 : .9, top ? 1.06 : .95, top ? 1.8 : .8); say(r, top ? 'Partenza a razzo!' : 'Buona partenza'); if (top) snd('boost'); } } else if (Math.random() < .5) boost(r, .5 + Math.random() * .9, .97); r.held = false; r.ch = 0; }
  const announce = () => X.say('Evento: ' + P.ev.n, 'big');

  /* ---------- mesh ---------- */
  function build() {
    const mt = glowPatch(new THREE.MeshLambertMaterial({ vertexColors: true })), G = () => new Geo(), im = (k, geo, n, m = mt) => { const q = new THREE.InstancedMesh(geo, m, n); q.frustumCulled = false; q.count = 0; q.visible = false; group.add(q); meshes[k] = q; };
    im('alone', new THREE.TorusGeometry(1.75, .13, 6, 28), 80);
    im('disco', G().add(new THREE.CylinderGeometry(.95, .95, .22, 18), 0xffb11f, { glow: .8 }).add(new THREE.CylinderGeometry(.5, .5, .34, 12), 0xffffff, { glow: 1 }).add(new THREE.BoxGeometry(2.2, .12, .3), 0xff5436, { glow: .9 }).build(), 16);
    im('drone', G().add(new THREE.SphereGeometry(.7, 12, 9), 0xffd21f, { glow: .5, s: [1, .9, 1.5] }).add(new THREE.TorusGeometry(.62, .1, 6, 14), 0x1c2b33, {}).add(new THREE.ConeGeometry(.22, .9, 6), 0xff2f4f, { glow: 1.2, r: [Math.PI, 0, 0], t: [0, -.9, 0] }).add(new THREE.SphereGeometry(.9, 8, 5), 0xffffff, { glow: .8, s: [1, .1, .4], t: [-1, .7, 0] }).add(new THREE.SphereGeometry(.9, 8, 5), 0xffffff, { glow: .8, s: [1, .1, .4], t: [1, .7, 0] }).build(), 3);
    const cl = G(); for (const [x, y, z, r] of [[-.8, 0, 0, .6], [.8, 0, .1, .6], [0, .25, 0, .85], [.1, 0, .6, .5]]) cl.add(new THREE.SphereGeometry(r, 9, 7), 0x4a5070, { t: [x, y, z], glow: .1 }); cl.add(new THREE.ConeGeometry(.18, 1.1, 4), 0xffe14d, { glow: 1.4, r: [Math.PI, 0, .2], t: [0, -.8, 0] }); im('nuvola', cl.build(), 8);
    const tr = (col, op, m = {}) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, ...m });
    im('bolla', new THREE.SphereGeometry(1, 20, 12), 6, tr(0x6f9cff, .3, { side: THREE.DoubleSide }));
    im('olio', new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), 24, tr(0x140f24, .82, { polygonOffset: true, polygonOffsetFactor: -4 }));
    im('segno', new THREE.RingGeometry(.72, 1, 28).rotateX(-Math.PI / 2), 48, tr(0xffffff, .85, { polygonOffset: true, polygonOffsetFactor: -5 }));
    im('aura', new THREE.IcosahedronGeometry(1.45, 2), 8, tr(0xffffff, .13, { blending: THREE.AdditiveBlending }));
    const K = new Set(P.haz.map(z => z.k)), cnt = k => P.haz.filter(z => z.k === k).length;
    if (K.has('crusher')) { const g = G().add(new THREE.BoxGeometry(6.2, 3.4, 4.6), 0x3a4152, { t: [0, 2, 0] }).add(new THREE.BoxGeometry(6.5, .5, 4.9), 0xffc52e, { glow: .5, t: [0, .5, 0] }).add(new THREE.CylinderGeometry(.6, .6, 16, 8), 0xaab2c4, { t: [0, 11, 0] }); for (const x of [-1.4, 1.4]) g.add(new THREE.BoxGeometry(1.1, .55, .2), 0xff2f4f, { glow: 1.4, r: [0, 0, x > 0 ? .35 : -.35], t: [x, 2.6, 2.4] }).add(new THREE.BoxGeometry(1.1, .55, .2), 0xff2f4f, { glow: 1.4, r: [0, 0, x > 0 ? -.35 : .35], t: [x, 2.6, -2.4] }); im('crusher', g.build(), cnt('crusher')); }
    if (K.has('spinner')) { const g = G().add(new THREE.CylinderGeometry(.8, 1.1, 1.6, 12), 0x3a4152, { t: [0, .8, 0] }).add(new THREE.SphereGeometry(.6, 10, 7), 0xffc52e, { glow: .9, t: [0, 1.8, 0] }); for (let i = 0; i < 6; i++) g.add(new THREE.CylinderGeometry(.38, .38, 2, 8), i % 2 ? 0xffffff : 0xff3355, { glow: .7, r: [0, 0, 1.5708], t: [-5 + i * 2, .75, 0] }); im('spinner', g.build(), cnt('spinner')); }
    if (K.has('boulder')) { const b = new THREE.IcosahedronGeometry(1.8, 1).toNonIndexed(); b.computeVertexNormals(); im('boulder', G().add(b, 0x8d6a58).add(new THREE.TorusGeometry(1.74, .16, 5, 22), 0xffb11f, { glow: 1 }).build(), cnt('boulder')); }
    if (K.has('geyser')) { im('geyser', G().add(new THREE.CylinderGeometry(1.5, 1, 11, 10, 1, true), 0x9fe8ff, { glow: .8, t: [0, 5.5, 0] }).add(new THREE.CylinderGeometry(.8, .6, 12, 8, 1, true), 0xffffff, { glow: 1, t: [0, 6, 0] }).build(), cnt('geyser'), glowPatch(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false }))); }
    if (K.has('bumper')) im('bumper', G().add(new THREE.CylinderGeometry(1.3, 1.5, 1.3, 16), 0xff5436, { glow: .25, t: [0, .65, 0] }).add(new THREE.TorusGeometry(1.4, .22, 7, 20), 0xffffff, { glow: .9, r: [1.57, 0, 0], t: [0, .9, 0] }).add(new THREE.SphereGeometry(.95, 12, 7), 0xffd21f, { glow: .7, s: [1, .5, 1], t: [0, 1.3, 0] }).build(), cnt('bumper'));
    if (K.has('gate')) { const g = G(); for (let i = 0; i < 5; i++) g.add(new THREE.BoxGeometry(.5, 3.4, .5), 0x3a4152, { t: [-4.4 + i * 2.2, 1.7, 0] }); for (let i = 0; i < 6; i++) g.add(new THREE.BoxGeometry(1.6, .55, .35), i % 2 ? 0xffffff : 0xff3355, { glow: .8, t: [-4 + i * 1.6, 2.6, 0] }).add(new THREE.BoxGeometry(1.6, .55, .35), i % 2 ? 0xff3355 : 0xffffff, { glow: .8, t: [-4 + i * 1.6, 1.2, 0] }); im('gate', g.build(), cnt('gate')); }
    if (K.has('fire')) im('fire', G().add(new THREE.ConeGeometry(1.5, 7, 9, 1, true), 0xff5a1f, { glow: 1, t: [0, 3.5, 0] }).add(new THREE.ConeGeometry(.8, 5, 8, 1, true), 0xffe14d, { glow: 1.4, t: [0, 2.5, 0] }).build(), cnt('fire'));
  }
  const near2 = v => v.distanceToSquared(X.cam.position) < 120000;
  function draw() {
    if (!track) return; for (const k in meshes) meshes[k].count = 0; const now = X.now, T = X.time;
    const at = (k, path, s, x, h, ry, sx, sy, sz, col, spin) => { const m = meshes[k]; if (!m || m.count >= m.instanceMatrix.count) return; path.at(s, A); if (!near2(A.p)) return; basis(m4, A, x, h); if (ry) m4.multiply(rot.makeRotationY(ry)); if (spin) m4.multiply(rot.makeRotationZ(spin)); m4.scale(vs.set(sx, sy, sz)); if (col != null) m.setColorAt(m.count, cc.set(col)); m.setMatrixAt(m.count++, m4); };
    const ring = (path, s, x, r, col) => at('segno', path, s, x, .14 + (path.ground ? path.ground(s, x) : 0), 0, r, 1, r, col);
    P.vBox.length = P.vMine.length = P.vShot.length = 0; // normali, ricci e impulsi li disegna game.js; qui aloni per casse doppie, d'oro e finte
    for (const b of P.boxes) { b.x = boxX(b); if (b.t > 0) continue; P.vBox.push(b); if (b.k) at('alone', b.path, b.s, b.x, 1.7 + b.h, now * 2.4, 1, 1, 1, b.k === 2 ? 0xffc400 : 0x5fe0ff); if (b.k === 2) at('alone', b.path, b.s, b.x, 1.7 + b.h, -now * 2.4, 1, 1, 1, 0xfff07a); }
    for (const e of P.ents) if (e.y === 'finta') P.vBox.push(e);
    for (const e of P.ents) { const g = Math.min(1, e.age * 4); if (e.y === 'mina') P.vMine.push(e); else if (e.y === 'finta') at('alone', e.path, e.s, e.x, 1.7, -now * 1.4, g, g, g, 0xff2f4f); else if (e.y === 'olio') at('olio', e.path, e.s, e.x, .1, 0, 2.8 * g, 1, 3.2 * g); else { at('bolla', e.path, e.s, e.x, 0, 0, 8 * g, 6 * g, 9 * g); ring(e.path, e.s, e.x, 8.4, 0x6f9cff); } }
    for (const s of P.shots) if (s.y === 'impulso') P.vShot.push(s); else at(s.y, s.path, s.s, s.x, 1 + s.h, now * 14, 1, 1, 1);
    for (const d of P.drones) { const t = d.tg, k = clamp((3.4 - d.t) / 1.6, 0, 1); at('drone', t.path, t.s + (1 - k) * -60, t.x * k, 3.2 + t.h + (1 - k) * 14 + (d.t < .5 ? -(.5 - d.t) * 3 : Math.sin(now * 9) * .25), 0, 1.2, 1.2, 1.2); if (d.t < 2) ring(t.path, t.s, t.x, 1.4 + d.t * 2, d.t < .7 ? 0xff2f4f : 0xffd21f); }
    for (const r of X.riders) { if (!r.mesh.root.visible) continue; if (r.cloud > 0) at('nuvola', r.path, r.s, r.x, r.h + 3.5, Math.sin(now * 2) * .3, 1, 1 + (r.cloud < 2 ? Math.sin(now * 25) * .2 : 0), 1); if (r.star > 0 || r.ghost > 0) at('aura', r.path, r.s, r.x, r.h + 1.1, now * 5, 1, 1, 1, r.star > 0 ? [0xffe14d, 0xff6ad5, 0x6ff5ff][(now * 9 | 0) % 3] : 0xbfd8ff); if (r.mag > 0 && r.magT) ring(r.magT.path, r.magT.s, r.magT.x, 2 + Math.sin(now * 12) * .3, 0xe8455a); }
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
    if (inkT > 0 || ink && ink.style.opacity !== '0') { if (!ink) { ink = document.createElement('div'); ink.id = 'fumo'; ink.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:-1;opacity:0;transition:opacity .3s;background:radial-gradient(circle at 30% 42%,#2b2440 0 13%,transparent 25%),radial-gradient(circle at 68% 34%,#2b2440 0 14%,transparent 27%),radial-gradient(circle at 50% 58%,#3a3158 0 11%,transparent 24%),radial-gradient(circle at 18% 64%,#2b2440 0 9%,transparent 20%),radial-gradient(circle at 84% 60%,#3a3158 0 9%,transparent 21%)'; document.getElementById('race').prepend(ink); } inkT = X.st === 'race' ? Math.max(0, X.me.ink) : 0; ink.style.opacity = inkT > .3 ? '.9' : '0'; }
  }
  /* stato compatto per la rete */
  const netFlags = r => (r.star > 0 ? 64 : 0) | (r.ghost > 0 ? 128 : 0) | (r.cloud > 0 ? 256 : 0) | (r.led ? 512 : 0);
  const packX = r => [r.trick ? TRICK_IDS.indexOf(r.trick.id) : -1, r.grind ? GRIND_IDS.indexOf(r.grind.id) : -1, r.wall || 0, r.item ? ITEM_IDS.indexOf(r.item) : -1];
  function unpackX(r, n, dt) {
    r.star = n.fl & 64 ? .3 : 0; r.ghost = n.fl & 128 ? .3 : 0; r.cloud = n.fl & 256 ? 1 : 0; r.wall = n.wall; r.item = ITEM_IDS[n.item] || null; const g = GRIND_IDS[n.gr]; if (g) { if (!r.grind || r.grind.id !== g) r.grind = { id: g, t: 0 }; else r.grind.t += dt; } else r.grind = null; if (r.wall || r.grind) spark(r, r.wall * .8, 1);
    for (const b of P.boxes) if (b.t <= 0 && b.path === r.path && Math.abs(b.s - r.s) < 2 && Math.abs(boxX(b) - r.x) < 1.6 && Math.abs(r.h - b.h) < 3) b.t = 5;
  }
  function netTrick(r, i, dir) { const id = TRICK_IDS[i], T = TRICKS2[id]; if (T) r.trick = { id, n: T.n, ax: T.ax, dir: clamp(dir, -2, 2), t: 0, dur: T.d }; }
  return Object.assign(P, { load, reset, fields, step, think, interact, draw, hurt, boost, remote, launchStart, announce, packX, unpackX, netTrick, netFlags, near, ground, useItem, drop, respawn, has, removeEnt(id) { const i = P.ents.findIndex(e => e.id === id); if (i >= 0) P.ents.splice(i, 1); } });
}
