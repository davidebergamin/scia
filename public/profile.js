/* Scia: profilo, numeri, record, storico e sfida della settimana. I nomi altrui passano solo da textContent. */
const Week = window.Week = (() => {
  const $ = i => document.getElementById(i), MD = { purezza: 'Purezza, niente oggetti', lunare: 'Gravità lunare', nebbia: 'Nebbione', folle: 'Rivali folli', acrobata: 'Acrobata, i trick valgono doppio', vento: 'Vento forte' }; let w = null;
  const idx = () => w ? TRACKS.findIndex(t => t.id === w.track) : -1, bd = () => typeof BOARDS !== 'undefined' && w ? BOARDS[w.bi % BOARDS.length] : null;
  async function load() { try { w = window.Account && Account.week ? await Account.week() : null; } catch { w = null; } paint(); }
  const days = () => { const h = (w.end - Date.now()) / 36e5; return h > 48 ? Math.floor(h / 24) + ' giorni' : Math.max(1, Math.round(h)) + ' ore'; };
  function paint() { const i = idx(); $('wk').hidden = i < 0; if (i < 0) return; const b = bd(); if ($('wkI').dataset.t !== w.track) { $('wkI').dataset.t = w.track; $('wkI').replaceChildren(UI.shot(TRACKS[i], 1)); } $('wkT').textContent = TRACKS[i].name; $('wkS').textContent = [MD[w.mod], 'finisce fra ' + days()].filter(Boolean).join(', '); }
  return {
    load, paint, get now() { return w; }, idx, bd, mod: () => w && w.mod ? MD[w.mod] || '' : '',
    start() { const i = idx(); if (i < 0) return; const s = UI.api.sel, b = bd(); s.week = w; s.keep = s.bd; if (b) s.bd = b.id; s.mod = w.mod; UI.run(i, 'week'); },
    /* fine gara: rimette la tavola del giocatore; true se era la sfida */
    check() { const s = UI.api.sel; if (!s.week) return false; return true; }, end() { const s = UI.api.sel; if (s.week) { s.week = null; s.mod = null; if (s.keep) s.bd = s.keep; } }
  };
})();
const Profile = window.Profile = (() => {
  const $ = i => document.getElementById(i), H = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, A = () => window.Account, F = t => t == null || !t ? '--' : UI.fmt(t), nf = (n, d = 0) => (+n || 0).toLocaleString('it-IT', { maximumFractionDigits: d });
  let tab = 'me', tr = null, un = null; const trk = id => TRACKS.find(t => t.id === id), nameT = id => trk(id)?.name || 'Pista';
  const btn = (t, fn, c = 'sec') => { const b = H('button', c, t); b.type = 'button'; b.onclick = async () => { b.disabled = true; try { await fn(b); } catch (e) { note(e.message || 'Qualcosa non ha funzionato, riprova', true); } b.disabled = false; }; return b; };
  function note(t, bad) { let n = $('pN'); if (!n) { n = H('p'); n.id = 'pN'; n.setAttribute('role', 'status'); $('pB').prepend(n); } n.textContent = t; n.className = bad ? 'bad' : ''; }
  const top0 = () => { document.querySelector('.v-prof').scrollTop = 0; }, back = () => { if (!tr) return false; tr = null; paint(); top0(); return true; };
  function open() { if (!un && A()) un = A().onChange(() => { if (UI.view === 'prof' && !$('pB').contains(document.activeElement?.closest?.('input'))) paint(); }); tr = null; paint(); }
  function paint() { for (const b of $('pTab').children) { const o = b.dataset.t === tab; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); } const B = $('pB'); B.replaceChildren(); ({ me, st, rc, hi })[tab](B); }
  /* profilo e accessi */
  function me(B) {
    const u = A() ? A().user : { name: 'Rider' }, c = H('div', 'pc'), f = H('div', 'fc'), d = H('div'); f.innerHTML = UI.face(UI.meD()); d.append(H('b', '', u.name), H('small', '', u.tag ? '#' + String(u.tag).replace(/^#/, '') : 'Solo su questo telefono')); c.append(f, d); B.append(c);
    const l = H('label', 'fd'), r = H('div'), n = H('input'); n.maxLength = 12; n.value = u.name || ''; n.autocomplete = 'off'; n.spellcheck = false; for (const t of ['keydown', 'keyup']) n.addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Enter') sv.click(); }); const sv = btn('Salva', async () => { n.blur(); const v = n.value.trim(); if (window.Net && Net.setName) Net.setName(v); if (A()) await A().save({ name: v }); paint(); note('Nome aggiornato'); }); l.append('Nome in gara'); r.append(n, sv); l.append(r); B.append(l); if (!A()) return;
    B.append(H('h3', '', u.google || u.passkey ? 'Il tuo account è al sicuro' : 'Non perdere i tuoi record'), H('p', '', u.google || u.passkey ? 'Puoi ritrovarlo su qualsiasi telefono con lo stesso accesso.' : 'Collega un accesso per ritrovare avatar, record e gare anche su un altro telefono.'));
    const s = H('div', 'bs'), g = H('div'); g.style.minHeight = '0'; s.append(g); const can = A().can || {}; if (can.google && !u.google) A().google(g, { onDone: () => { paint(); note('Account Google collegato'); }, onError: e => note(e.message, true) });
    if (u.google) g.append(btn('Scollega Google', async () => { await A().unlinkGoogle(); paint(); })); if (!g.childNodes.length && !can.google) g.remove();
    if (can.passkey) { if (!u.passkey) s.append(btn('Crea una passkey', async () => { await A().passkeyAdd(); paint(); note('Passkey creata: la prossima volta entri con volto o impronta'); })); s.append(btn('Entra con passkey', async () => { await A().passkeyLogin(); paint(); note('Bentornato'); })); } B.append(s);
    if (!can.code) { B.append(H('p', '', 'Sei senza rete: gli accessi tornano appena ti colleghi.')); return; }
    const mv = H('div', 'fd'), mb = btn('Passa a un altro telefono', async () => { mv.hidden = false; mb.remove(); }); mv.hidden = true; const h = H('div', 'fd'); const o = H('div', 'cdx'); h.append(btn('Crea un codice di trasferimento', async b => { const k = await A().code(); o.replaceChildren(H('b', '', k), H('small', '', 'Scrivilo sull\u2019altro telefono, in questa stessa pagina. Chi ha il codice entra nel tuo account.')); b.textContent = 'Crea un nuovo codice'; }), o);
    const q = H('label', 'fd'), w = H('div'), i = H('input'); i.autocomplete = 'off'; i.autocapitalize = 'characters'; for (const t of ['keydown', 'keyup']) i.addEventListener(t, e => e.stopPropagation()); q.append('Hai già un codice?'); w.append(i, btn('Usa codice', async () => { if (!i.value.trim()) return i.focus(); await A().useCode(i.value.trim()); paint(); note('Account recuperato'); })); q.append(w); mv.append(h, q); B.append(mb, mv);
    if (u.id) { const z = H('div', 'bs'); z.append(btn('Esci da questo telefono', async b => { if (!b.dataset.ok || performance.now() - b.dataset.ok < 700) { b.dataset.ok = b.dataset.ok || performance.now(); b.textContent = u.google || u.passkey || u.code ? 'Tocca ancora per uscire' : 'Senza accesso perdi tutto: esci?'; return; } await A().logout(); paint(); })); B.append(z); } const pv = H('a', '', 'Privacy e dati'); pv.href = 'privacy.html'; B.append(pv);
  }
  /* numeri */
  function st(B) {
    const S = A() ? A().stats() : null, hi = A() ? A().history(100) : []; if (!S || !S.races) { B.append(H('p', '', 'Qui compaiono vittorie, podi e segreti appena finisci la prima gara.'), btn('Corri la prima gara', () => UI.run(null, 'solo'), 'cta')); return; }
    const T = (L) => { const t = H('div', 'ti'); for (const [a, b] of L) { const d = H('div'); d.append(H('small', '', a), H('b', '', b)); t.append(d); } return t; }, h = Math.floor(S.time / 3600), O = S.online || {}, fb = UI.boardOf(S.board).name;
    B.append(T([['Gare', nf(S.races)], ['Vittorie', nf(S.wins + (O.wins || 0))], ['Podi', S.races ? Math.round(S.podiums / S.races * 100) + '%' : '--'], ['Tempo in pista', h ? h + ' h' : Math.round(S.time / 60) + ' min'], ['Combo più alta', nf(S.combo)], ['Trick', nf(S.tricks)]]));
    B.append(H('h3', '', 'Piazzamenti nelle ultime gare'), chart(hi.filter(x => x.n > 1).slice(0, 16).reverse()));
    if (O.races) B.append(H('h3', '', 'Online'), T([['Gare', nf(O.races)], ['Vittorie', nf(O.wins)], ['Vinte su cento', Math.round((O.rate || 0) * 100) + ''], ['Serie migliore', nf(O.bestStreak)]]));
    B.append(H('h3', '', 'Preferiti'), T([['Mappa', S.track ? nameT(S.track) : '--'], ['Tavola', S.board ? fb : '--']])); const fv = B.lastChild; fv.classList.add('wide');
    const se = TRACKS.filter(t => UI.secN(t)); if (se.length) { B.append(H('h3', '', 'Passaggi segreti')); const r = H('div', 'rw'); r.style.setProperty('--gc', '80px minmax(0,1fr) auto'); for (const t of se) { const d = H('div'), q = H('span', 'sq'); q.innerHTML = UI.sq(t); q.setAttribute('role', 'img'); q.setAttribute('aria-label', `${UI.foundOf(t.id).length} trovati su ${UI.secN(t)}`); d.append(UI.shot(t), H('span', '', t.name), q); r.append(d); } B.append(r); }
  }
  /* colonne: più alta = arrivato più avanti. Il podio è pieno, il resto spento; tocca una colonna per i dettagli */
  function chart(L) {
    const d = H('div', 'ch'); if (L.length < 2) { d.append(H('p', '', 'Servono almeno due gare con avversari.')); return d; } const W = 340, h = 96, w = W / L.length, bw = Math.min(18, w - 4); let s = `<svg viewBox="0 0 ${W} ${h + 34}" role="img" aria-label="Piazzamenti, dalla più vecchia alla più recente: ${L.map(x => x.place + 'º').join(', ')}"><path d="M0 ${h + 16.500}H${W}" stroke="#ffffff40"/>`;
    L.forEach((x, i) => { const v = Math.max(.08, 1 - (x.place - 1) / Math.max(1, x.n - 1)) * h, X = (i * w + (w - bw) / 2).toFixed(1), Y = h + 16 - v; s += `<g data-i="${i}"><rect x="${(i * w).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="${h + 34}" fill="transparent"/><path d="M${X} ${h + 16}V${(Y + 4).toFixed(1)}q0-4 4-4h${bw - 8}q4 0 4 4V${h + 16}z" fill="${x.place <= 3 ? '#ffd21f' : '#6f8d99'}"/><text x="${(i * w + w / 2).toFixed(1)}" y="${h + 30}" text-anchor="middle" class="${x.place <= 3 ? 'v' : ''}">${+x.place}º</text></g>`; });
    d.innerHTML = s + '</svg>'; const p = H('p', '', 'In giallo i podi. Tocca una colonna per rivedere la gara.'); p.setAttribute('role', 'status'); d.append(p); const f = e => { const g = e.target.closest('g'); if (!g) return; const x = L[+g.dataset.i]; p.textContent = `${nameT(x.track)}: ${x.place}º su ${x.n} in ${F(x.time)}`; }; d.onclick = f; d.onpointermove = e => e.pointerType === 'mouse' && f(e); return d;
  }
  /* record per mappa e classifica mondiale */
  function rc(B) {
    if (tr) return world(B, tr); B.append(H('p', '', 'I tuoi tempi. Tocca una mappa per la classifica mondiale.')); const R = A() ? A().records() : {}, r = H('div', 'rw'); r.style.setProperty('--gc', '80px minmax(0,1fr) auto');
    if (window.Week && Week.idx() >= 0) { const b = H('button'); b.type = 'button'; b.onclick = () => { tr = 'week'; Snd.play('tap'); paint(); top0(); }; const x = H('span', '', 'Sfida della settimana'); x.append(H('small', '', nameT(Week.now.track))); b.append(UI.shot(TRACKS[Week.idx()]), x, H('em', 'go1', '')); r.append(b); }
    for (const t of TRACKS) { const q = R[t.id], b = H('button'); b.type = 'button'; b.onclick = () => { tr = t.id; Snd.play('tap'); paint(); top0(); }; const x = H('span', '', t.name), bt = UI.bestOf(t.id); if (q && q.lap) x.append(H('small', '', 'Giro ' + F(q.lap))); b.append(UI.shot(t), x, H('em', 'go1', bt ? F(bt) : '')); r.append(b); } B.append(r);
  }
  async function world(B, id) {
    const wk = id === 'week', t = wk ? TRACKS[Week.idx()] : trk(id), hd = H('div', 'pc wd'), f = H('div', 'fc'), d = H('div'); f.append(UI.shot(t, 1, { ol: true })); d.append(H('b', '', wk ? 'Sfida della settimana' : t.name), H('small', '', 'Il tuo record: ' + (wk ? '--' : F(UI.bestOf(id))))); hd.append(f, d); const bs = H('div', 'bs'); bs.append(btn('Tutte le mappe', () => { back(); }), btn(wk ? 'Gioca la sfida' : 'Prova a batterlo', () => wk ? Week.start() : UI.run(TRACKS.indexOf(t), 'time'))); const s = H('p', '', 'Carico la classifica'); B.append(hd, bs, s);
    let j; try { j = await A().board(id); } catch (e) { s.textContent = e.message || 'Classifica non raggiungibile, riprova.'; return; } if (tr !== id || tab !== 'rc') return; if (!j.top || !j.top.length) { s.textContent = 'Nessuno ha ancora un tempo qui: il primo posto è libero.'; return; }
    s.remove(); if (j.me) { d.lastChild.textContent = `Sei ${j.me.oltre ? 'oltre il 5000' : j.me.pos}º con ${F(j.me.t)}`; const w1 = j.top[0].t; if (!j.top[0].me) d.append(H('small', 'gap', ` A ${(j.me.t - w1).toFixed(2).replace('.', ',')} s dal primo`)); }
    const r = H('div', 'rw'); r.style.setProperty('--gc', '34px 40px minmax(0,1fr) auto'); const row = p => { const e = H('div', p.me ? 'me' : ''), a = H('i', 'av'); a.innerHTML = UI.face({ av: p.av, id: 'x' }); const n = H('span', '', p.name); n.append(H('small', '', UI.boardOf(p.bd).name)); e.append(H('span', 'n', p.pos), a, n, H('em', '', F(p.t))); return e; }; for (const p of j.top) r.append(row(p)); if (j.me && !j.top.some(p => p.me)) { r.append(H('p', 'sepr', 'Intorno a te')); for (const p of j.near || []) r.append(row(p)); } B.append(r);
  }
  /* storico */
  function hi(B) {
    const L = A() ? A().history(60) : []; if (!L.length) { B.append(H('p', '', 'Le gare che finisci finiscono qui, con chi ha vinto e contro chi hai corso.'), btn('Corri adesso', () => UI.run(null, 'solo'), 'cta')); return; } const M = { solo: 'Contro i bot', online: 'Online', cup: 'Coppa', week: 'Sfida', time: 'A tempo' }, r = H('div', 'rw hs'); r.style.setProperty('--gc', '46px minmax(0,1fr) auto');
    for (const x of L) { const e = H('div'), p = H('span', 'n'), n = H('span', '', nameT(x.track)), al = x.n < 2, d = new Date(x.at), others = (x.players || []).filter(q => q.name !== x.winner && !q.bot).map(q => q.name).slice(0, 4); p.append(H('b', '', al ? 'T' : x.place + 'º')); n.append(H('small', '', `${al ? 'A tempo' : M[x.mode] || ''}, ${d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })}`)); if (!al) n.append(H('small', '', x.place === 1 ? 'Hai vinto tu' : 'Ha vinto ' + (x.winner || 'un bot')), others.length && x.mode === 'online' ? H('small', '', 'Con ' + others.join(', ')) : ''); e.append(p, n, H('em', '', F(x.time))); r.append(e); } B.append(r);
  }
  $('pTab').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; tr = null; Snd.play('tap'); paint(); document.querySelector('.v-prof').scrollTop = 0; } };
  return { open, paint, back };
})();
