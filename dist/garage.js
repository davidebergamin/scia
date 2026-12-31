/* Scia: garage. Creatore di avatar, scelta della tavola, sei look salvati. Il modello 3D vive in stage.js. */
const Garage = window.Garage = (() => {
  const $ = i => document.getElementById(i), H = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const OKA = typeof AVATAR !== 'undefined', OKB = typeof BOARDS !== 'undefined';
  let api, tab = 'av', grp = 'testa', part = null, undo = [], base = '', open = false, back = null, nextBack = null, io = null, jobs = [], jt = 0;
  const ICO = { corpo: '<circle cx="12" cy="6" r="3.500"/><path d="M5 21c0-7 2.500-9 7-9s7 2 7 9"/>', viso: '<circle cx="12" cy="12" r="9"/><path d="M8.500 10v.1M15.500 10v.1M8.500 14.500c2 2.500 5 2.500 7 0"/>', capelli: '<path d="M5 20V11a7 7 0 0 1 14 0v9M5 12c5 0 9-2 10-5 1 3 2 4 4 5M9 20v-3M15 20v-3"/>', testa: '<path d="M4 15a8 8 0 0 1 16 0zM2 15h16M12 7V4"/>', vestiti: '<path d="M8 4L3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3c-1 3-7 3-8 0z"/>', gadget: '<path d="M7 9h10v11H7zM9 9V6a3 3 0 0 1 6 0v3M10 14h4M4 12v6M20 12v6"/>' };
  /* specie senza capelli: robot e golem */
  const NOHAIR = [1, 7];
  const NM = { corpo: 'Corpo', viso: 'Viso', capelli: 'Capelli', testa: 'Testa', vestiti: 'Vestiti', gadget: 'Extra' };
  /* colori mostrati insieme alla forma a cui appartengono */
  const COL = { sp: ['sk'], ey: ['ec'], ha: ['hc'], hh: ['h1', 'h2'], gl: ['gc'], to: ['t1', 't2'], pa: ['p1', 'p2'], sh: ['s1'], gv: ['g1'], bk: ['b1'], pe: ['pc'] };
  const FOC = { corpo: 'all', viso: 'head', capelli: 'head', testa: 'head', vestiti: 'body', gadget: 'all', pa: 'all', sh: 'feet' }, FULL = /^(bd|ht|gu|pa|sh|bk|pe|to|em|gv)$/;
  const P = k => AVATAR.parts.find(p => p.k === k), cur = () => api.sel.av, dec = () => AVATAR.decode(cur());
  const ST = [['top', 'Velocità'], ['acc', 'Scatto'], ['man', 'Manovra'], ['air', 'Volo'], ['wat', 'Acqua']];
  function save() { api.store.set('av', api.sel.av); api.store.set('bd', api.sel.bd); try { if (window.Account && Account.save) { const q = Account.save({ av: api.sel.av, bd: api.sel.bd }); q && q.catch && q.catch(() => { }); } } catch { } clearTimeout(save.t); save.t = setTimeout(() => { if (window.RoomX) RoomX.set({ av: api.sel.av, bd: api.sel.bd }); const N = window.Net; if (N && N.setLook) N.setLook(api.sel.av, api.sel.bd); }, 250); }
  function wear(av, bd, o = {}) { if (!o.quiet) { undo.push([api.sel.av, api.sel.bd]); if (undo.length > 40) undo.shift(); } if (av && OKA) api.sel.av = AVATAR.valid(av); if (bd && OKB && BOARDS.some(b => b.id === bd)) api.sel.bd = bd; save(); stage(); $('gUndo').disabled = !undo.length; }
  const stage = () => Stage.set([{ id: 'me', me: true, av: api.sel.av, bd: api.sel.bd }]);
  function init(a) {
    api = a; let av = a.sel.av || a.store.get('av', ''), bd = a.sel.bd || a.store.get('bd', ''); const u = window.Account && Account.user; if (!av && u) { av = u.av; bd = bd || u.bd; }
    if (OKA) { const pr = AVATAR.presets[Math.random() * AVATAR.presets.length | 0]; a.sel.av = AVATAR.valid(av || pr.av); bd = bd || pr.bd; } if (OKB) a.sel.bd = BOARDS.some(b => b.id === bd) ? bd : BOARDS[0].id; if (!a.store.get('av', '') && OKA) { a.store.set('av', a.sel.av); a.store.set('bd', a.sel.bd); }
    if (window.Account && Account.onChange) Account.onChange(u => { if (!open && u && u.av && OKA && AVATAR.valid(u.av) !== api.sel.av && document.body.dataset.s === 'menu') { api.sel.av = AVATAR.valid(u.av); if (u.bd && OKB && BOARDS.some(b => b.id === u.bd)) api.sel.bd = u.bd; api.store.set('av', api.sel.av); api.store.set('bd', api.sel.bd); api.grid(); UI.paint(); } });
    $('gTab').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; Snd.play('tap'); paint(); } };
    $('gUndo').onclick = () => { const q = undo.pop(); if (!q) return; Snd.play('swipe'); wear(q[0], q[1], { quiet: true }); paint(true); };
    $('gRnd').onclick = () => { Snd.play('box'); if (tab === 'bd' && OKB) wear(null, BOARDS[Math.random() * BOARDS.length | 0].id); else if (OKA) wear(AVATAR.random()); paint(true); Stage.emote('me', 'festa'); };
    $('gem').innerHTML = ['ciao', 'ballo', 'salto'].map(k => `<button class="ic" type="button" data-e="${k}" aria-label="Mossa: ${k}"><svg viewBox="0 0 24 24">${Stage.EM[k].ic}</svg></button>`).join(''); $('gem').onclick = e => { const b = e.target.closest('button'); if (b) Stage.emote('me', b.dataset.e); };
    $('gmo').innerHTML = [['wings', 'Ali aperte', '<path d="M12 10c-3-5-6-6-10-6 1 6 4 10 10 10 6 0 9-4 10-10-4 0-7 1-10 6zM10 18h4"/>'], ['water', 'Assetto acqua', '<path d="M2 10c3-4 6-4 9 0s6 4 11 0M2 17c3-4 6-4 9 0s6 4 11 0"/>']].map(([k, n, i]) => `<button class="ic" type="button" data-m="${k}" aria-label="${n}" aria-pressed="false"><svg viewBox="0 0 24 24">${i}</svg></button>`).join('');
    $('gmo').onclick = e => { const b = e.target.closest('button'); if (!b) return; const m = Stage.modeNow === b.dataset.m ? null : b.dataset.m; Stage.mode(m); Snd.play(m === 'wings' ? 'wings' : m ? 'splash' : 'wingsIn'); for (const q of $('gmo').children) { const o = q.dataset.m === m; q.classList.toggle('on', o); q.setAttribute('aria-pressed', o); } };
    addEventListener('resize', () => { if (open) paint(true); });
  }
  /* miniature: una alla volta, solo per ciò che è a schermo */
  function pump() { jt = 0; const j = jobs.shift(); if (!j) return; if (j.i.isConnected) try { j.i.src = AVATAR.portrait(j.av, 112, j.o); j.i.style.opacity = 1; } catch { } if (jobs.length) jt = setTimeout(pump, 16); }
  function thumb(av, o = {}) { const w = H('span', 'ph'), i = new Image(); i.alt = ''; i.draggable = false; i.style.cssText = 'opacity:0;transition:opacity .2s'; w.append(i); w._j = { i, av, o }; io.observe(w); return w; }
  function reset() { jobs = []; clearTimeout(jt); jt = 0; if (io) io.disconnect(); io = new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting && e.target._j) { jobs.push(e.target._j); e.target._j = null; io.unobserve(e.target); } if (jobs.length && !jt) jt = setTimeout(pump, 30); }, { root: $('gOpt'), rootMargin: '60px' }); }
  const chip = (t, on, fn, ic) => { const b = H('button', on ? 'on' : ''); b.type = 'button'; b.setAttribute('aria-pressed', on); if (ic) b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>`; b.append(H('span', '', t)); b.onclick = fn; return b; };
  function paint(keep) {
    if (!open) return; const O = $('gOpt'), y = O.scrollTop; for (const b of $('gTab').children) { const o = b.dataset.t === tab; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); } $('gUndo').disabled = !undo.length; reset(); O.className = 'sc'; $('gCat').hidden = tab !== 'av'; $('gCol').hidden = tab !== 'av'; $('gBd').hidden = tab !== 'bd';
    if (tab === 'av') paintAv(O); else if (tab === 'bd') paintBd(O); else paintSl(O); O.scrollTop = keep ? y : 0; Stage.focus(tab === 'bd' ? 'board' : tab === 'av' ? FOC[part] || FOC[grp] || 'all' : 'all');
  }
  function paintAv(O) {
    if (!OKA) { O.append(H('p', '', 'Il creatore di avatar non è disponibile.')); return; } const bald = NOHAIR.includes(dec().sp); if (bald && grp === 'capelli') { grp = 'corpo'; part = null; } const ps = AVATAR.parts.filter(p => p.group === grp && !p.color); if (!ps.some(p => p.k === part)) part = ps[0].k; const a = dec(), p = P(part);
    $('gCat').replaceChildren(...AVATAR.groups.filter(g => !(bald && g === 'capelli')).map(g => chip(NM[g] || g, g === grp, () => { grp = g; part = null; Snd.play('tap'); paint(); }, ICO[g] || ICO.gadget))); center($('gCat'));
    $('gCol').replaceChildren(...ps.map(q => { const b = chip(q.name, q.k === part, () => { part = q.k; Snd.play('tap'); paint(); }); b.classList.add('sp'); return b; })); center($('gCol'));
    O.replaceChildren(); for (const c of COL[part] || []) { const q = P(c); if (!q) continue; const r = H('div', 'cr'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', q.name); r.append(H('b', '', q.name)); const w = H('div', 'cw sc'); q.items.forEach((it, i) => { const b = H('button', a[c] === i ? 'on' : ''); b.type = 'button'; b.setAttribute('aria-label', it.name); b.setAttribute('aria-pressed', a[c] === i); const d = H('i'); d.style.setProperty('--c', it.hex); b.append(d); b.onclick = () => { Snd.play('tap'); wear(AVATAR.encode({ ...dec(), [c]: i })); const s = w.scrollLeft; paint(true); const n = $('gOpt').querySelector(`[aria-label="${q.name}"] .cw`); if (n) n.scrollLeft = s; }; w.append(b); }); r.append(w); O.append(r); setTimeout(() => center(w), 0); }
    p.items.forEach((it, i) => { const b = H('button', 'op' + (a[part] === i ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-pressed', a[part] === i); b.append(thumb(AVATAR.encode({ ...a, [part]: i }), FULL.test(part) ? { full: true, bd: api.sel.bd } : {}), H('span', '', it.name)); b.onclick = () => { Snd.play('swipe'); wear(AVATAR.encode({ ...dec(), [part]: i })); for (const q of O.querySelectorAll('.op')) { q.classList.toggle('on', q === b); q.setAttribute('aria-pressed', q === b); } }; O.append(b); });
  }
  const center = r => { const o = r.querySelector('.on'); if (o) r.scrollLeft = o.offsetLeft - r.offsetLeft - (r.clientWidth - o.offsetWidth) / 2; };
  function bars(b, ref) { const k = v => Math.max(.06, Math.min(1, v / 10)); return ST.map(([s, n]) => `<div>${n}<i role="img" aria-label="${n} ${b.st[s]} su 10"><b style="transform:scaleX(${k(b.st[s])})"></b>${ref && ref.id !== b.id ? `<u style="left:${k(ref.st[s]) * 100}%"></u>` : ''}</i></div>`).join(''); }
  function paintBd(O) {
    if (!OKB) { O.replaceChildren(H('p', '', 'Tavole non disponibili.')); return; } const b = UI.boardOf(api.sel.bd), ref = UI.boardOf(base), D = $('gBd'); D.innerHTML = `<h3></h3><p></p><div class="sb">${bars(b, ref)}</div>`; D.children[0].textContent = b.name; D.children[1].textContent = b.desc + (ref.id !== b.id ? ` Il segno bianco è ${ref.name}.` : '');
    O.className = 'sc bd'; O.replaceChildren(...BOARDS.map(q => { const e = H('button', 'op' + (q.id === b.id ? ' on' : '')); e.type = 'button'; e.setAttribute('aria-pressed', q.id === b.id); const w = H('span', 'ph bp'); w.append(boardPic(q)); e.append(w, H('span', '', q.name)); e.onclick = () => { if (q.id === api.sel.bd) return; Snd.play('swipe'); wear(null, q.id); paint(true); Stage.turn(Stage.modeNow ? 0 : .5); }; return e; }));
  }
  /* la grafica vera della tavola, presa dal disegno usato per il modello */
  const bp = {}; function boardPic(q) { const c = document.createElement('canvas'); c.width = 60; c.height = 190; const g = c.getContext('2d'); try { const a = bp[q.id] || (bp[q.id] = BOARD_KIT.art(q.id)); g.beginPath(); g.moveTo(30, 0); g.bezierCurveTo(64, 10, 60, 60, 58, 95); g.bezierCurveTo(60, 150, 56, 188, 30, 190); g.bezierCurveTo(4, 188, 0, 150, 2, 95); g.bezierCurveTo(0, 60, -4, 10, 30, 0); g.clip(); g.drawImage(a, 4, 0, 152, 512, 0, 0, 60, 190); } catch { g.fillStyle = UI.hex(q.c ? q.c[0] : 0xff5436); g.fillRect(10, 0, 40, 190); } return c; }
  function paintSl(O) {
    const S = api.store.get('looks', []); O.className = 'sc wd'; O.replaceChildren();
    for (let i = 0; i < 6; i++) { const s = S[i], c = H('div', 'slt'), b = H('button', 'op' + (s && s.av === api.sel.av && s.bd === api.sel.bd ? ' on' : '')); b.type = 'button'; if (s && OKA) { b.append(thumb(s.av), H('span', '', s.nm)); b.setAttribute('aria-label', 'Indossa ' + s.nm); b.onclick = () => { Snd.play('ok'); wear(s.av, s.bd); paint(true); Stage.emote('me', 'festa'); }; const ac = H('div', 'ac'), r = H('button', '', 'Rinomina'), d = H('button', '', 'Aggiorna'); r.type = d.type = 'button'; r.onclick = () => ren(b, S, i); d.onclick = () => { S[i] = { ...s, av: api.sel.av, bd: api.sel.bd }; api.store.set('looks', S); Snd.play('stamp'); paint(true); }; ac.append(r, d); c.append(b, ac); }
      else { b.classList.add('tx0', 'emp'); b.append(H('span', '', 'Salva qui')); b.onclick = () => { S[i] = { nm: 'Look ' + (i + 1), av: api.sel.av, bd: api.sel.bd }; for (let k = 0; k < i; k++) if (!S[k]) S[k] = null; api.store.set('looks', S); Snd.play('stamp'); paint(true); }; c.append(b); } O.append(c); }
    if (OKA) { O.append(H('h3', '', 'Pronti da indossare')); const g = H('div', 'pr'); for (const q of AVATAR.presets) { const b = H('button', 'op'); b.type = 'button'; b.append(thumb(q.av), H('span', '', q.name)); b.onclick = () => { Snd.play('ok'); wear(q.av, q.bd); Stage.emote('me', 'festa'); $('gUndo').disabled = false; }; g.append(b); } O.append(g); }
  }
  function ren(b, S, i) { const n = document.createElement('input'); n.maxLength = 12; n.value = S[i].nm; n.setAttribute('aria-label', 'Nome del look'); n.className = 'rn'; for (const t of ['keydown', 'keyup']) n.addEventListener(t, e => { e.stopPropagation(); if (e.key === 'Enter') n.blur(); }); n.onclick = e => e.stopPropagation(); n.onblur = () => { S[i].nm = n.value.trim().slice(0, 12) || S[i].nm; api.store.set('looks', S); paint(true); }; b.lastChild.replaceWith(n); n.focus(); n.select(); }
  return {
    init, get toRoom() { return !!back; }, wear,
    open() { back = nextBack; nextBack = null; open = true; undo = []; base = api.sel.bd; tab = 'av'; const r = () => { const q = $('gz').getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: Math.max(120, q.height - 8) }; }; Stage.open({ id: 'garage', rect: r, drag: $('gz') }); for (const q of $('gmo').children) q.classList.remove('on'); stage(); paint(); },
    fromRoom(f) { nextBack = f; __g.show('menu'); UI.go('garage'); },
    close() { if (!open) return; open = false; reset(); Stage.close(); api.grid(); UI.paint(); },
    /* la gara è partita mentre si era nel garage: chiudo senza toccare la griglia */
    drop() { if (!open) return; open = false; back = null; reset(); Stage.close(); },
    leave() { const b = back; back = null; if (b) b(); }
  };
})();
