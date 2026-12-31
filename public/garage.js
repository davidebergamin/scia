/* Scia: garage. Si crea il personaggio (corpo, viso, capelli, testa, vestiti, extra), si indossano costumi e look salvati, si sceglie la tavola.
   Dati e voci mostrate in avatar.js (AVATAR.show), modello 3D in stage.js. Il personaggio è solo il codice avatar: nessun legame con gli otto look storici. */
const Garage = window.Garage = (() => {
  const $ = i => document.getElementById(i), H = (t, c, x) => { const e = document.createElement(t); if (t === 'button') e.type = 'button'; if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const OKA = typeof AVATAR !== 'undefined', OKB = typeof BOARDS !== 'undefined';
  let api, cat = 'corpo', sub = {}, ink = {}, undo = [], open = false, back = null, nextBack = null, io = null, jobs = [], jt = 0, full = false, slot = -1, emo = 0, reT = 0, shown = '';
  /* categorie: [chiave, nome, icona, sottocategorie [chiave, nome]] */
  const CAT = [
    ['corpo', 'Corpo', '<circle cx="12" cy="5.500" r="3"/><path d="M12 9.500c-3.500 0-5 1.500-5.500 5M12 9.500c3.500 0 5 1.500 5.500 5M9 21l.7-6h4.600L15 21"/>', [['bo', 'Chi sei'], ['bd', 'Fisico'], ['ht', 'Altezza'], ['po', 'Posa']]],
    ['viso', 'Viso', '<circle cx="12" cy="12" r="9"/><path d="M8.500 10v.1M15.500 10v.1M8.500 14.500c2 2.500 5 2.500 7 0"/>', [['sp', 'Faccia'], ['ey', 'Occhi'], ['br', 'Sopracciglia'], ['mo', 'Bocca'], ['no', 'Naso'], ['mu', 'Trucco'], ['mk', 'Segni'], ['be', 'Barba']]],
    ['capelli', 'Capelli', '<path d="M5 20V11a7 7 0 0 1 14 0v9M5 12c5 0 9-2 10-5 1 3 2 4 4 5M9 20v-3M15 20v-3"/>', [['ha', 'Taglio']]],
    ['testa', 'Testa', '<path d="M4 14a8 8 0 0 1 15-3.500M4 14h11c3 0 6 .5 7 2.500-4 1-14 1-18 0zM11 5.500V4"/>', [['hh', 'Copricapo'], ['gl', 'Occhiali'], ['ms', 'Maschera']]],
    ['vestiti', 'Vestiti', '<path d="M8 4L3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3c-1 3-7 3-8 0z"/>', [['to', 'Sopra'], ['pa', 'Sotto'], ['sh', 'Scarpe'], ['gv', 'Guanti'], ['em', 'Stemma']]],
    ['extra', 'Extra', '<path d="M7 9h10v11H7zM9 9V6a3 3 0 0 1 6 0v3M10 14h4M4 12v6M20 12v6"/>', [['bk', 'Schiena'], ['pe', 'Compagno']]],
    ['costumi', 'Costumi', '<path d="M4 5c5 2 11 2 16 0 1 9-2 15-8 15S3 14 4 5zM8 11c1-1 2-1 3 0M13 11c1-1 2-1 3 0M9 15c2 1.500 4 1.500 6 0"/>', [['cos', 'Costumi'], ['sl', 'I miei look']]],
    ['tavola', 'Tavola', '<path d="M3 9c1 3 3 4 5 4h8c2 0 4-1 5-4M7 17v.1M17 17v.1M10 17h4"/>', [['road', 'Strada'], ['wings', 'Volo'], ['water', 'Acqua']]]];
  /* colori accanto alla forma: [campo, etichetta]; con due si passa dall'uno all'altro con l'interruttore */
  const SK = [['sk', 'Pelle']], COL = { bo: SK, bd: SK, ht: SK, sp: SK, ey: [['ec', 'Iride']], br: [['hc', 'Colore']], be: [['hc', 'Colore']], ha: [['hc', 'Base'], ['h3', 'Ciocche']], hh: [['h1', 'Base'], ['h2', 'Dettagli']], gl: [['gc', 'Colore']], to: [['t1', 'Base'], ['t2', 'Dettagli']], em: [['t2', 'Colore']], pa: [['p1', 'Base'], ['p2', 'Dettagli']], sh: [['s1', 'Colore']], gv: [['g1', 'Colore']], bk: [['b1', 'Colore']], pe: [['pc', 'Colore']] };
  const NIL = /^(hh|gl|gv|bk|pe|em)$/; // con la prima voce (niente) il colore non serve
  const FOC = { bo: 'all', bd: 'all', ht: 'all', po: 'all', ha: 'hair', hh: 'hair', gl: 'head', ms: 'head', to: 'body', em: 'body', gv: 'body', pa: 'legs', sh: 'feet', bk: 'back', pe: 'all', cos: 'all', sl: 'all', road: 'board', wings: 'all', water: 'board' };
  const FRM = { bo: 'full', bd: 'full', ht: 'full', po: 'full', ha: 'hair', hh: 'hat', gl: 'face', ms: 'face', to: 'body', em: 'body', gv: 'hand', pa: 'legs', sh: 'feet', bk: 'back', pe: 'pet' };
  /* nomi corti nelle caselle */
  const SHORT = { 'Visiera indietro': 'Al contrario', 'Occhialoni in fronte': 'Occhialoni', 'Orecchie gatto': 'Orecchie', 'Disco volante': 'Ufo', 'Frangetta lunga': 'Frangetta', 'Frangia laterale': 'Di lato', 'Fade con ricci': 'Fade ricci', 'Mezzo sorriso': 'Sorrisetto', 'Lunghi mossi': 'Lunghi' };
  const NAME = { hh: 'il copricapo', gl: 'gli occhiali', ms: 'la maschera', be: 'la barba' };
  const P = {}, cur = () => api.sel.av, dec = () => AVATAR.decode(cur()), C = () => CAT.find(c => c[0] === cat), part = () => sub[cat] || C()[3][0][0];
  if (OKA) for (const p of AVATAR.parts) P[p.k] = p;
  const looks = () => { const S = api.store.get('looks', []); return Array.from({ length: 6 }, (_, i) => { const s = Array.isArray(S) && S[i]; return s && typeof s.av === 'string' ? { nm: String(s.nm || 'Look ' + (i + 1)).slice(0, 12), av: AVATAR.valid(s.av), bd: s.bd } : null; }); };
  function save() { api.store.set('av', api.sel.av); api.store.set('bd', api.sel.bd); clearTimeout(save.t); save.t = setTimeout(sync, 500); }
  function sync() { clearTimeout(save.t); save.t = 0; try { if (window.Account && Account.save) { const q = Account.save({ av: api.sel.av, bd: api.sel.bd }); q && q.catch && q.catch(() => { }); } } catch { } if (window.RoomX) RoomX.set({ av: api.sel.av, bd: api.sel.bd }); const N = window.Net; if (N && N.setLook) N.setLook(api.sel.av, api.sel.bd); }
  const push = () => { undo.push([api.sel.av, api.sel.bd, looks()]); if (undo.length > 60) undo.shift(); $('gUndo').disabled = false; };
  function wear(av, bd) { av = av && OKA ? AVATAR.valid(av) : api.sel.av; bd = bd && OKB && BOARDS.some(b => b.id === bd) ? bd : api.sel.bd; if (av === api.sel.av && bd === api.sel.bd) return false; push(); api.sel.av = av; api.sel.bd = bd; save(); return true; }
  /* sul palco: se un pezzo copre ciò che sto scegliendo lo tolgo solo dall'anteprima e lo dico */
  const bare = (av, k) => { const a = AVATAR.decode(av); for (const c of AVATAR.covers(av, k)) a[c] = 0; return AVATAR.encode(a); };
  function stage() {
    const k = part(), cv = OKA && open ? AVATAR.covers(cur(), k) : [], av = cv.length ? bare(cur(), k) : cur(); shown = av; Stage.set([{ id: 'me', me: true, av, bd: api.sel.bd }]);
    const w = $('gWarn'); w.hidden = !cv.length; if (cv.length) { w.firstChild.textContent = 'Qui vedi senza ' + cv.map(c => NAME[c]).join(' e '); w.lastChild.textContent = 'Togli'; w.lastChild.setAttribute('aria-label', 'Togli ' + cv.map(c => NAME[c]).join(' e ')); }
  }
  function init(a) {
    api = a; const u = window.Account && Account.user, av = a.sel.av || a.store.get('av', '') || u && u.av, bd = a.sel.bd || a.store.get('bd', '') || u && u.bd;
    if (OKA) a.sel.av = av ? AVATAR.valid(av) : AVATAR.random(); if (OKB) a.sel.bd = BOARDS.some(b => b.id === bd) ? bd : BOARDS[Math.random() * BOARDS.length | 0].id; a.store.set('av', a.sel.av); a.store.set('bd', a.sel.bd);
    if (window.Account && Account.onChange) Account.onChange(u => { if (!open && !save.t && u && u.av && OKA && AVATAR.valid(u.av) !== api.sel.av && document.body.dataset.s === 'menu') { api.sel.av = AVATAR.valid(u.av); if (u.bd && OKB && BOARDS.some(b => b.id === u.bd)) api.sel.bd = u.bd; api.store.set('av', api.sel.av); api.store.set('bd', api.sel.bd); api.grid(); UI.paint(); } });
    $('gCat').replaceChildren(...CAT.map(([k, n, ic]) => { const b = H('button'); b.dataset.k = k; b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>`; b.append(H('span', '', n)); b.onclick = () => { if (cat === k) return; cat = k; Snd.play('tap'); paint(); }; return b; }));
    $('gUndo').onclick = () => { const q = undo.pop(); if (!q) return; Snd.play('swipe'); api.sel.av = q[0]; api.sel.bd = q[1]; api.store.set('looks', q[2]); save(); paint(true); };
    $('gRnd').onclick = () => { Snd.play('box'); if (cat === 'tavola' && OKB) { const L = BOARDS.filter(b => b.id !== api.sel.bd); wear(null, L[Math.random() * L.length | 0].id); } else if (OKA) wear(AVATAR.random(null, { bo: dec().bo })); paint(true); Stage.emote('me', 'festa'); };
    $('gMos').onclick = () => Stage.emote('me', ['ciao', 'ballo', 'salto', 'festa'][emo++ % 4]);
    $('gOk').onclick = () => document.querySelector('.v-garage .bk').click();
    $('gWarn').lastChild.onclick = () => { const a = dec(); for (const c of AVATAR.covers(cur(), part())) a[c] = 0; Snd.play('swipe'); wear(AVATAR.encode(a)); paint(true); };
    addEventListener('resize', () => { if (open) paint(true); }); addEventListener('pagehide', () => { if (save.t) sync(); });
  }
  /* miniature: una alla volta, solo per ciò che è a schermo; quando cambia un colore si aggiornano senza sparire */
  function pump() { jt = 0; const j = jobs.shift(); if (!j) return; if (j.i.isConnected) try { const u = AVATAR.portrait(j.av(), innerWidth < 1000 ? 192 : 224, j.o); if (u) { j.i.src = u; j.i.style.opacity = 1; } } catch (e) { console.warn('miniatura', e); } if (jobs.length) jt = setTimeout(pump, 12); }
  const queue = j => { if (!jobs.includes(j)) jobs.push(j); if (!jt) jt = setTimeout(pump, 20); };
  function thumb(av, o = {}, cls = '') { const w = H('span', 'gph ' + cls), i = new Image(); i.alt = ''; i.draggable = false; w.append(i); w._j = { i, av, o }; io.observe(w); return w; }
  function reset() { jobs = []; clearTimeout(jt); clearTimeout(reT); jt = 0; if (io) io.disconnect(); io = new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting && e.target._j) { queue(e.target._j); e.target._d = e.target._j; e.target._j = null; } else if (!e.isIntersecting && e.target._d) { e.target._j = e.target._d; } }, { root: $('gOpt'), rootMargin: '80px' }); }
  const retune = () => { clearTimeout(reT); reT = setTimeout(() => { const R = $('gOpt').getBoundingClientRect(); for (const w of $('gOpt').querySelectorAll('.gph')) { const j = w._d || w._j; if (!j) continue; const r = w.getBoundingClientRect(); if (r.bottom > R.top - 80 && r.top < R.bottom + 80) queue(j); else { w._j = j; io.unobserve(w); io.observe(w); } } }, 260); };
  const mark = (b, on) => { b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', !!on); };
  const center = (r, o = r.querySelector('.on')) => { if (o) r.scrollLeft = o.offsetLeft - (r.clientWidth - o.offsetWidth) / 2; };
  function tile(w, name, on, fn) { const b = H('button', 'gk'); mark(b, on); b.append(w, H('span', 'gn', SHORT[name] || name)); b.onclick = () => fn(b); return b; }
  const only = b => { for (const q of $('gOpt').querySelectorAll('.gk')) mark(q, q === b); };

  function paint(keep) {
    if (!open) return; const O = $('gOpt'), y = O.scrollTop, k = part(); reset(); for (const b of $('gCat').children) mark(b, b.dataset.k === cat); $('gUndo').disabled = !undo.length;
    const S = C()[3], G = $('gSub'); G.hidden = S.length < 2; G.classList.toggle('few', S.length < 6); G.replaceChildren(...S.map(([q, n]) => { const b = H('button', '', n); b.dataset.k = q; mark(b, q === k); b.onclick = () => { if (part() === q) return; sub[cat] = q; Snd.play(q === 'wings' ? 'wings' : q === 'water' ? 'splash' : 'tap'); paint(); }; return b; })); center(G);
    O.className = 'sc c-' + k; $('gBd').hidden = cat !== 'tavola'; $('gCol').hidden = cat === 'tavola';
    if (cat === 'tavola') paintBd(O); else if (!OKA) O.replaceChildren(H('p', '', 'Il creatore non è disponibile.')); else if (k === 'cos') paintCos(O); else if (k === 'sl') paintSl(O); else paintPart(O, k);
    { const q = !keep && O.querySelector('.on'), b = q && q.offsetTop + q.offsetHeight - O.clientHeight + 16; O.scrollTop = keep ? y : b > 36 ? b : 0; } Stage.mode(k === 'wings' || k === 'water' ? k : null); Stage.focus(FOC[k] || 'head'); stage();
  }
  /* voci di una parte: quelle curate, più quella addosso se arriva da un look vecchio o da un costume */
  const list = k => { const S = AVATAR.show[k] || P[k].items.map((_, i) => i), v = dec()[k]; return S.includes(v) ? S : [v, ...S]; };
  function paintPart(O, k) {
    colors(k); const a = dec(), o = FRM[k] ? { fr: FRM[k], bd: api.sel.bd, calm: !/^(bo|bd|ht|po|bk|pe)$/.test(k) } : { fr: 'face' };
    O.replaceChildren(...list(k).map(i => { const b = tile(thumb(() => bare(AVATAR.encode({ ...dec(), [k]: i }), k), o, FRM[k] === 'full' ? 'tall' : ''), P[k].items[i].name, a[k] === i, b => { if (dec()[k] === i) return; Snd.play('swipe'); wear(AVATAR.encode({ ...dec(), [k]: i })); only(b); stage(); if (NIL.test(k) || k === 'ha' || k === 'br' || k === 'be') colors(k); if (k === 'po') Stage.turn(0); }); b.dataset.v = k + i; return b; }));
  }
  function colors(k) {
    const R = $('gCol'), L = k === 'ha' && AVATAR.name('ha', dec().ha) === 'Rasato' ? COL.ha.slice(0, 1) : COL[k]; R.className = ''; R.replaceChildren(); if (!L || NIL.test(k) && !dec()[k] || k === 'ha' && !dec().ha || k === 'br' && AVATAR.name('br', dec().br) === 'Nessuna' || k === 'be' && !dec().be) { R.hidden = true; return; } R.hidden = false;
    let n = Math.min(ink[k] || 0, L.length - 1); const [c] = L[n], q = P[c];
    if (L.length > 1) { const w = H('div', 'gsw'); L.forEach(([, t], i) => { const b = H('button', '', t); b.dataset.v = 'ink' + i; mark(b, i === n); b.onclick = () => { ink[k] = i; Snd.play('tap'); colors(k); }; w.append(b); }); R.append(w); }
    const w = H('div', 'gcs sc'); w.setAttribute('role', 'group'); w.setAttribute('aria-label', q.name); for (const i of list(c)) { const it = q.items[i], b = H('button'); b.dataset.v = c + i; b.setAttribute('aria-label', it.name); mark(b, dec()[c] === i); const d = H('i', it.hex ? '' : 'no'); if (it.hex) d.style.setProperty('--c', it.hex); b.append(d); b.onclick = () => { if (dec()[c] === i) return; Snd.play('tap'); wear(AVATAR.encode({ ...dec(), [c]: i })); for (const x of w.children) mark(x, x === b); stage(); retune(); }; w.append(b); } R.append(w); center(w);
  }
  /* costumi: di serie cambiano solo vestiti e accessori */
  function paintCos(O) {
    const R = $('gCol'), t = H('button', 'gtg'); R.className = ''; R.hidden = false; mark(t, full); t.append(H('i'), H('span', '', 'Anche faccia e capelli')); t.onclick = () => { full = !full; Snd.play('tap'); mark(t, full); for (const b of O.children) mark(b, AVATAR.wear(cur(), AVATAR.costumes[b.dataset.v.slice(3)], full) === cur()); retune(); }; R.replaceChildren(t);
    O.replaceChildren(...AVATAR.costumes.map((c, i) => { const b = tile(thumb(() => AVATAR.wear(cur(), c, full), { fr: 'cos', bd: api.sel.bd }, 'tall'), c.name, AVATAR.wear(cur(), c, full) === cur(), b => { if (!wear(AVATAR.wear(cur(), c, full))) return; Snd.play('ok'); only(b); stage(); Stage.emote('me', 'festa'); }); b.dataset.v = 'cos' + i; return b; }));
  }
  function paintSl(O) {
    const S = looks(), R = $('gCol'), put = () => api.store.set('looks', S); R.className = ''; R.hidden = false; if (slot >= 0 && !S[slot]) slot = -1; if (slot < 0) R.replaceChildren(H('p', 'gh', 'Tocca uno spazio vuoto per salvare il look che indossi.'));
    else { const s = S[slot], act = (n, fn) => { const b = H('button', 'gac', n); b.onclick = fn; return b; }; R.replaceChildren(act('Rinomina', () => ren(S, slot, put)), act('Aggiorna', () => { push(); S[slot] = { ...s, av: cur(), bd: api.sel.bd }; put(); Snd.play('stamp'); paint(true); }), act('Svuota', () => { push(); S[slot] = null; put(); slot = -1; Snd.play('swipe'); paint(true); })); }
    O.replaceChildren(...S.map((s, i) => { let b; if (s) b = tile(thumb(() => s.av, { fr: 'full', bd: s.bd }, 'tall'), s.nm, i === slot, () => { slot = i; wear(s.av, s.bd); Snd.play('ok'); paint(true); Stage.emote('me', 'festa'); }); else { b = tile(H('span', 'gph tall emp', '+'), 'Salva qui', false, () => { push(); S[i] = { nm: 'Look ' + (i + 1), av: cur(), bd: api.sel.bd }; put(); slot = i; Snd.play('stamp'); paint(true); }); } b.dataset.v = 'sl' + i; return b; }));
  }
  function ren(S, i, put) { const n = document.createElement('input'); n.maxLength = 12; n.value = S[i].nm; n.setAttribute('aria-label', 'Nome del look'); n.className = 'grn'; for (const t of ['keydown', 'keyup']) n.addEventListener(t, e => { e.stopPropagation(); if (e.key === 'Enter') n.blur(); }); n.onblur = () => { const v = n.value.trim().slice(0, 12); if (v && v !== S[i].nm) { push(); S[i].nm = v; put(); } paint(true); }; $('gCol').replaceChildren(n); n.focus(); n.select(); }
  const ST = [['top', 'Velocità'], ['acc', 'Scatto'], ['man', 'Manovra'], ['air', 'Volo'], ['wat', 'Acqua']];
  function paintBd(O) {
    if (!OKB) { O.replaceChildren(H('p', '', 'Tavole non disponibili.')); return; } const info = () => { const b = UI.boardOf(api.sel.bd), D = $('gBd'); D.innerHTML = '<b></b><p></p>' + ST.map(([s, n]) => `<div><i role="img" aria-label="${n} ${b.st[s]} su 10"><u style="transform:scaleX(${Math.max(.06, Math.min(1, b.st[s] / 10))})"></u></i>${n}</div>`).join(''); D.children[0].textContent = b.name; D.children[1].textContent = b.desc; }; info();
    O.replaceChildren(...BOARDS.map(q => { const w = H('span', 'gph bp'); w.append(boardPic(q)); const e = tile(w, q.name, q.id === api.sel.bd, b => { if (!wear(null, q.id)) return; Snd.play('swipe'); only(b); info(); stage(); }); e.dataset.v = 'bd' + q.id; return e; }));
  }
  /* la grafica vera della tavola, presa dal disegno usato per il modello */
  const bp = {}; function boardPic(q) { const c = document.createElement('canvas'); c.width = 60; c.height = 190; const g = c.getContext('2d'); try { const a = bp[q.id] || (bp[q.id] = BOARD_KIT.art(q.id)); g.beginPath(); g.moveTo(30, 0); g.bezierCurveTo(64, 10, 60, 60, 58, 95); g.bezierCurveTo(60, 150, 56, 188, 30, 190); g.bezierCurveTo(4, 188, 0, 150, 2, 95); g.bezierCurveTo(0, 60, -4, 10, 30, 0); g.clip(); g.drawImage(a, 4, 0, 152, 512, 0, 0, 60, 190); } catch { g.fillStyle = UI.hex(q.c ? q.c[0] : 0xff5436); g.fillRect(10, 0, 40, 190); } return c; }
  const rect = () => { const q = $('gz').getBoundingClientRect(), t = $('gUndo').getBoundingClientRect(), y = Math.max(8, t.top - 4); return { x: q.left, y, w: q.width, h: Math.max(120, q.bottom - y - (innerHeight > innerWidth ? 34 : 14)) }; };
  return {
    init, get toRoom() { return !!back; }, wear, get shown() { return shown; },
    open() { back = nextBack; nextBack = null; open = true; undo = []; slot = -1; cat = 'corpo'; sub = {}; ink = {}; Stage.open({ id: 'garage', rect, drag: $('gz') }); paint(); },
    fromRoom(f) { nextBack = f; __g.show('menu'); UI.go('garage'); },
    close() { if (!open) return; open = false; reset(); Stage.close(); if (save.t) sync(); api.grid(); UI.paint(); },
    /* la gara è partita mentre si era nel garage: chiudo senza toccare la griglia */
    drop() { if (!open) return; open = false; back = null; reset(); Stage.close(); if (save.t) sync(); },
    leave() { const b = back; back = null; if (b) b(); }
  };
})();
