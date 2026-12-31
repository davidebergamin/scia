/* Scia: interfaccia. Disegni (volti, paesaggi, icone), HUD di gara, menu, coppa, risultati, impostazioni.
   game.js chiama UI.mount(api) una volta e poi UI.hud.* durante la gara. */
/* ordine di presentazione uguale per tutti (gli indici viaggiano in rete): livello crescente, le vecchie in fondo */
{ const O = ['baia', 'giungla', 'miniera', 'lunapark', 'castello', 'neon', 'ghiaccio', 'cosmo'], k = t => { const i = O.indexOf(t.id); return i < 0 ? 99 : i; }; if (typeof TRACKS !== 'undefined') TRACKS.map((t, i) => [k(t), i, t]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach((q, i) => TRACKS[i] = q[2]); }
const UI = (() => {
  const $ = i => document.getElementById(i), hex = c => typeof c === 'string' ? c : '#' + (c >>> 0).toString(16).padStart(6, '0'), num = c => typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c >>> 0;
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), lum = c => { const n = num(c); return (.3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255)) / 255; };
  const mix = (a, b, t) => { a = num(a); b = num(b); const f = s => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return '#' + (f(16) << 16 | f(8) << 8 | f(0)).toString(16).padStart(6, '0'); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, anim = (e, k, o) => { if (!calm && e.animate) return e.animate(k, o); };
  const rnd = seed => () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };

  /* ---------- volti dei rider ---------- */
  /* ritratti: foto vere del modello 3D, scattate da game.js appena aperto il menu; prima, una sagoma nei suoi colori */
  const PH = {}, sil = d => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M0 0h64v64H0z" fill="${mix(d.suit || 0x35525e, d.glow || 0x2ff0c8, .35)}"/><path d="M8 66c1-15 10-20 24-20s23 5 24 20z" fill="${hex(d.suit || 0x35525e)}"/><circle cx="32" cy="29" r="15" fill="${mix(d.suit || 0x35525e, 0x0c1c24, .5)}"/></svg>`);
  const okAv = a => typeof a === 'string' && /^[\w-]{1,64}$/.test(a), keyOf = d => okAv(d.av) ? d.av : String(d.id || '').replace(/[^\w-]/g, ''), Q = []; let qT = 0;
  /* ritratti degli avatar: generati uno alla volta, solo quando servono e mai durante la gara */
  const put = (k, url) => { PH[k] = url; document.querySelectorAll(`img[data-f="${k}"]`).forEach(i => i.src = url); };
  async function pump() { qT = 0; if (!Q.length) return; if (/race|pause/.test(document.body.dataset.s)) { qT = setTimeout(pump, 1500); return; } const k = Q.shift(); if (!PH[k]) try { let p = await AVATAR.portrait(k, 160); if (p && p.toDataURL) p = p.toDataURL('image/png'); if (typeof p === 'string') put(k, p); } catch { } if (Q.length && !qT) qT = setTimeout(pump, 24); }
  const want = (k, first) => { if (PH[k] || !okAv(k) || typeof AVATAR === 'undefined' || !AVATAR.portrait) return; const i = Q.indexOf(k); if (i >= 0) { if (!first) return; Q.splice(i, 1); } first ? Q.unshift(k) : Q.push(k); if (!qT) qT = setTimeout(pump, 40); };
  const face = d => { const k = keyOf(d); if (okAv(d.av)) want(k, d.first); return `<img alt="" draggable="false" data-f="${k}" src="${PH[k] || sil(d)}">`; };
  const photo = (d, url) => { if (!okAv(d.av)) put(keyOf(d), url); };
  const backOf = d => mix(d.suit, d.glow, .35);

  /* ---------- anteprime: foto e clip vere del gioco (preview/<id>_1..4.jpg, <id>.mp4). Finché mancano resta la tinta della pista ---------- */
  const styleOf = d => (d.music && d.music.style) || d.scene || 'city', tint = d => `linear-gradient(170deg,${hex(d.pal.top)},${hex(d.pal.mid)} 58%,${hex(d.pal.hor)})`, pid = d => String(d.id).replace(/[^\w-]/g, ''), miss = new Set();
  /* sagoma del percorso, inclinata come una mappa sul tavolo */
  function outline(def, cls = 'ol') {
    const P = def.pts, n = P.length, L = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = [0, 1, 2].map(k => cr(P[(i + n - 1) % n][k], P[i][k], P[(i + 1) % n][k], P[(i + 2) % n][k], j / 6)); L.push([-a[0], -a[2] - a[1] * .5]); }
    const xs = L.map(v => v[0]), ys = L.map(v => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = 84 / Math.max(x1 - x0, y1 - y0, 1), ox = 50 - (x0 + x1) / 2 * k, oy = 50 - (y0 + y1) / 2 * k, d = 'M' + L.map(v => (v[0] * k + ox).toFixed(1) + ' ' + (v[1] * k + oy).toFixed(1)).join('L') + 'Z';
    return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}" fill="none" stroke="#0c1c24" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="4.500" stroke-linejoin="round"/><circle cx="${(L[0][0] * k + ox).toFixed(1)}" cy="${(L[0][1] * k + oy).toFixed(1)}" r="5" fill="var(--sun)" stroke="#0c1c24" stroke-width="2.500"/></svg>`;
  }
  /* foto n della pista: si carica quando sta per vedersi; se manca, resta il colore */
  function shot(def, n = 1, o = {}) {
    const e = document.createElement('span'), u = `preview/${pid(def)}_${n}.jpg`; e.className = 'pv'; e.style.background = tint(def); if (!miss.has(u)) { const i = new Image(); i.alt = ''; i.draggable = false; i.decoding = 'async'; if (!o.eager) i.loading = 'lazy'; i.onerror = () => { miss.add(u); i.remove(); if (n === 1) { const m = e.closest('.im'); if (m) m.classList.add('no'); } }; i.src = u; e.append(i); } if (o.ol || (o.auto && miss.has(u))) e.insertAdjacentHTML('beforeend', outline(def)); return e;
  }
  /* clip muta: esiste solo nella scheda attiva e solo mentre si vede */
  let clip = null; function play(host, def) { if (clip && clip.host === host) return; stopClip(); const u = `preview/${pid(def)}.mp4`; if (!host || calm || miss.has(u) || (navigator.connection && navigator.connection.saveData)) return; const v = document.createElement('video'); v.muted = v.loop = v.playsInline = v.autoplay = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'metadata'; v.poster = `preview/${pid(def)}_1.jpg`; v.setAttribute('aria-hidden', 'true'); v.onerror = () => { miss.add(u); if (clip && clip.v === v) stopClip(); }; v.onplaying = () => v.classList.add('go'); v.src = u; host.append(v); clip = { v, host }; const q = v.play(); if (q) q.catch(() => { }); }
  function stopClip() { if (!clip) return; const { v } = clip; clip = null; v.onerror = null; v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }
  document.addEventListener('visibilitychange', () => { if (clip) document.hidden ? clip.v.pause() : clip.v.play().catch(() => { }); });
  /* colore guida preso dalla pista: tutta l'interfaccia lo eredita */
  function accent(def) { const p = def.pal; let a = hex(p.trim); if (lum(a) > .93) a = hex(p.line); const st = document.documentElement.style; st.setProperty('--ac', a); st.setProperty('--on', lum(a) > .5 ? '#0c1c24' : '#fff'); st.setProperty('--deep', mix(mix(p.top, p.mid, .3), 0x0a1620, .66)); st.setProperty('--haze', mix(p.mid, 0x0a1620, .35)); }
  const LV = { facile: 1, medio: 2, media: 2, normale: 2, difficile: 3, folle: 4, estremo: 5, estrema: 5 }, starP = '<path d="M10 1l2.700 6 6.300.700-4.700 4.400 1.300 6.400L10 15.300l-5.600 3.200 1.300-6.400L1 7.700 7.300 7z"/>';
  const lvOf = l => typeof l === 'number' ? l : LV[String(l).toLowerCase()] || 2, stars = l => { const n = lvOf(l); return `<span class="stars" role="img" aria-label="Difficoltà ${n} su 5">${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 20 20" class="${i <= n ? 'y' : ''}">${starP}</svg>`).join('')}</span>`; };
  const fmt = t => { t = Math.round((t || 0) * 100) / 100; const m = t / 60 | 0, s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2).replace('.', ','); };

  /* ---------- HUD ---------- */
  const hud = (() => {
    const E = {}, last = {}, OLD = { impulso: ['Impulso', '#6ff5ff'], scudo: ['Scudo', '#58c8ff'], mina: ['Mina', '#ff4d6d'], nova: ['Nova', '#ffd21f'], emp: ['Scossa', '#b98cff'] }; let g2, base, mp, dots = [], tMsg = 0, tTr = 0, hot = 0, itA = null, itB = null, itN = 1, roll = 0, rollT = 0, f = 0, side = [], pr = 0, prT = 0, best = 0, tips = 0, icons = {}, cT = 0, pads = -1, dl0 = 0;
    const el = i => E[i] || (E[i] = $(i)), text = (i, v) => { if (last[i] !== v) { last[i] = v; el(i).textContent = v; return true; } }, css = (i, k, v) => { const n = i + k; if (last[n] !== v) { last[n] = v; el(i).style[k] = v; } }, cls = (i, c, on) => { const n = i + '.' + c; on = !!on; if (last[n] !== on) { last[n] = on; el(i).classList.toggle(c, on); } };
    const item = id => { const a = typeof ITEMS2 !== 'undefined' && ITEMS2[id]; return a ? { name: a.name, icon: a.icon, col: hex(a.col == null ? '#ffd21f' : a.col) } : { name: (OLD[id] || [id])[0], icon: icons[id] || '<circle cx="24" cy="24" r="12"/>', col: (OLD[id] || [0, '#ffd21f'])[1] }; };
    const pool = () => { const a = typeof ITEMS2 !== 'undefined' ? Object.keys(ITEMS2) : []; return a.length ? a : Object.keys(OLD); };
    function slot(id, sv, nm) { const b = el(nm), q = id && item(id); b.classList.toggle('full', !!q); b.style.setProperty('--ic', q ? q.col : '#fff'); el(sv).innerHTML = q ? q.icon : ''; }
    function items(me) {
      const a = (me && me.item) || null, b = (me && me.item2) || null;
      const n = (me && me.itemN) || 1; if (a !== itA || b !== itB || n !== itN) { itN = n; const got = a && !itA && b !== a ? 1 : 0; const moved = got && itB === a; itA = a; itB = b; slot(b, 'iIc2', 'bItem2'); if (got && !moved && !calm) { roll = .55; rollT = 0; } else if (!roll) paintA(); }
    }
    let shownIt = null, nwT = 0; /* il nome compare sempre quando arriva un oggetto nuovo, anche con le scritte spente */
    function paintA() { slot(itA, 'iIc', 'bItem'); el('iTx').textContent = itA ? item(itA).name : ''; const Q = el('iQ'); Q.hidden = !(itA && itN > 1); Q.textContent = '×' + itN; if (itA && itA !== shownIt) { el('bItem').classList.add('nw'); clearTimeout(nwT); nwT = setTimeout(() => el('bItem').classList.remove('nw'), 2200); } shownIt = itA; el('bItem').setAttribute('aria-label', itA ? 'Usa ' + item(itA).name : 'Nessun oggetto'); if (itA) anim(el('iIc'), [{ transform: 'scale(1.7) rotate(-14deg)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,1.6,.4,1)' }); }
    const clear = (i, ms) => setTimeout(() => el(i).className = '', ms);
    function lights(n) { const L = el('lights'); L.className = 'on n' + n; if (n === 0) setTimeout(() => L.className = '', 650); }
    /* avvisi minuscoli: al massimo due in verticale e tre in orizzontale, i doppioni si rinnovano */
    const FI = { good: ['var(--sun)', '<path d="M10 1l2.700 6 6.300.700-4.700 4.400 1.300 6.400L10 15.300l-5.600 3.200 1.300-6.400L1 7.700 7.300 7z"/>'], bad: ['#ff8a94', '<path d="M10 2l9 16H1zM9 7v6h2V7zM9 14.500v2h2v-2z" fill-rule="evenodd"/>'], tip: ['#9fe8ff', '<circle cx="10" cy="10" r="7"/>'], item: ['#ffb11f', '<path d="M3 6l7-4 7 4v8l-7 4-7-4z"/>'], trick: ['var(--air)', '<path d="M3 14L14 3l3 3L6 17zM2 6l4-4 2 2-4 4z"/>'] }, live = [];
    const drop = q => { const i = live.indexOf(q); if (i >= 0) live.splice(i, 1); clearTimeout(q.t); q.e.classList.add('out'); setTimeout(() => q.e.remove(), 260); };
    const CORTI = [[/^Temporale: salta al lampo/, 'Salta al lampo'], [/^Agganciato a /, 'Agganci '], [/ ti ha colpito$/, ' ti colpisce'], [/^Tocca Salto: trick/, 'Salto = trick'], [/^Geyser: trick grossi/, 'Geyser: vola'], [/^Bassa marea: affiora la sabbia/, 'Bassa marea'], [/^Carrello! Salto per lanciarti/, 'Carrello: salta'], [/^Le scimmie calano il ponte/, 'Il ponte è giù']];
    function pill(t, kind = '') {
      t = String(t); for (const [a, b] of CORTI) t = t.replace(a, b); const box = el('feed'), old = live.find(q => q.x === t); if (old) { clearTimeout(old.t); old.t = setTimeout(drop, 1800, old); old.n++; old.c.textContent = '×' + old.n; anim(old.e, [{ scale: 1.14 }, { scale: 1 }], { duration: 200 }); return; }
      while (live.length >= 2) { const q = live.shift(); clearTimeout(q.t); q.e.remove(); }
      const e = document.createElement('div'), k = FI[kind] || FI.tip, x = document.createElement('span'), c = document.createElement('em'); e.className = 'fp'; e.style.setProperty('--fc', k[0]); e.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true">${k[1]}</svg>`; x.textContent = t; e.append(x, c); box.append(e); const q = { e, x: t, t: 0, n: 1, c }; q.t = setTimeout(drop, 1800, q); live.push(q);
    }
    /* gesti di guida ben fatti: niente parole, un bollino accanto al tachimetro */
    const CI = { t1: ['#58c8ff', 'M11 2L4 13h5l-2 9 9-12h-5l3-8z'], t2: ['#ff9a1f', 'M11 2L4 13h5l-2 9 9-12h-5l3-8z'], t3: ['#ff4fd0', 'M11 2L4 13h5l-2 9 9-12h-5l3-8z'], line: ['#ffd21f', 'M3 21C3 11 8 6 15 6V2l7 6-7 6v-4c-5 0-8 3-8 11z'], near: ['#ffffff', 'M4 3h4v18H4zM16 3h4v18h-4zM10 8h4v8h-4z'], up: ['#2ff0c8', 'M12 2l8 9h-5v11H9V11H4z'], down: ['#2ff0c8', 'M2 6l9 7V8l11 11-2 3H2z'], way: ['#9fe8ff', 'M10 22v-8L4 7V3h4v3l4 5 4-5V3h4v4l-6 7v8z'], ok: ['#2ff0c8', 'M12 2l9 3v7c0 5-4 8-9 10-5-2-9-5-9-10V5z'], bad: ['#ff8a94', 'M12 2l11 20H1zM11 9v6h2V9zm0 8v2h2v-2z'] }, chipL = {};
    function chip(k, n) { let q = chipL[k]; const [c, d] = CI[k]; if (!q) { const e = document.createElement('div'); e.className = 'cp'; e.style.setProperty('--cc', c); e.innerHTML = `<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${d}"/></svg><em hidden></em>`; const B = el('chips'); while (B.children.length > 2) B.firstChild.remove(); B.append(e); q = chipL[k] = { e, n: 0, t: 0 }; } else anim(q.e, [{ scale: 1.35 }, { scale: 1 }], { duration: 220 }); q.n = n || q.n + 1; const m = q.e.lastChild; m.hidden = q.n < 2; m.textContent = q.n; clearTimeout(q.t); q.t = setTimeout(() => { q.e.classList.add('out'); if (chipL[k] === q) delete chipL[k]; setTimeout(() => q.e.remove(), 220); }, 1500); }
    /* conteggi per la schermata d'arrivo */
    let H = {}, seenT = {}, trickN = '', lastPl = 0; const num2 = t => +(/[x×](\d+)/.exec(t) || [0, 0])[1];
    const QUIET = [[/^Mini turbo/, 't1'], [/^Super turbo/, 't2'], [/^Ultra turbo/, 't3'], [/^Linea perfetta/, 'line'], [/^(Per un pelo|Schivato)/, 'near'], [/^(Rialzo|Partenza a razzo|Buona partenza|Fionda)/, 'up'], [/^Atterraggio in discesa/, 'down'], [/^(Scorciatoia|Strada alta)/, 'way'], [/^(Parato|In flow)/, 'ok'], [/^(Atterraggio storto|Aria finita)/, 'bad']];
    function feed(t, kind = '') {
      t = String(t).replace(/!$/, ''); if (/^Aria finita/.test(t)) return anim(el('bTurbo'), [{ translate: '-5px' }, { translate: '5px' }, { translate: '-3px' }, { translate: '0' }], { duration: 220 });
      for (const [r, k] of QUIET) if (r.test(t)) { if (k === 'line') H.line = (H.line || 0) + 1; if (k === 'near') H.near = (H.near || 0) + 1; return chip(k, k === 'line' ? num2(t) : 0); }
      if (kind === 'trick') { trickN = t.replace(/ [x×][\d,.]+$/, ''); text('cbT', trickN); return; } if (/^(Giro \d|Pulito|Combo) ?/.test(t) && kind !== 'bad') return; if (/^Colpito /.test(t)) H.hit = (H.hit || 0) + 1;
      if (kind === 'tip') { const T = api ? api.store.get('tipS', {}) : {}; if ((T[t] || 0) >= 2 || Object.keys(T).length > 60) return; T[t] = (T[t] || 0) + 1; if (api) api.store.set('tipS', T); }
      const now = performance.now(); if (kind !== 'bad' && now - (seenT[t] || -1e5) > 2000 && now - (seenT[t] || -1e5) < 9000) return; seenT[t] = now; pill(t, kind);
    }
    function say(t, c = '') {
      t = String(t); if (c === 'big' && /^[123]$/.test(t)) return lights(+t); if (t === 'Via!') return lights(0);
      if (/^Ultimo giro/i.test(t)) { const b = el('fin'); b.className = ''; void b.offsetWidth; b.className = 'on'; clear('fin', 1500); if (typeof Snd !== 'undefined' && Snd.level) { Snd.level(2); Snd.play('final'); } return; }
      if (/^(Vittoria|Sul podio|Arrivo|Tempo!)/.test(t)) { clearTimeout(tMsg); const m = el('msg'); m.textContent = t; m.className = ''; void m.offsetWidth; m.className = 'on'; tMsg = clear('msg', 1500); return; }
      feed(t, { big: 'good', good: 'good', bad: 'bad', tip: 'tip', item: 'item', trick: 'trick' }[c]);
    }
    /* zona corrente: icona accanto alla velocità, suono, suggerimento della quota la prima volta */
    const ZI = { glide: '<path d="M12 9c3-5 7-6 11-6-1 6-5 10-11 11C6 13 2 9 1 3c4 0 8 1 11 6zM10 16h4l-2 6z"/>', water: '<path d="M1 10c4-5 7-5 11 0 3 4 7 4 11 0v5c-4 4-8 4-11 0-4-5-7-5-11 0zM1 18c4-4 7-4 11 0 3 3 7 3 11 0v3c-4 3-8 3-11 0-4-4-7-4-11 0z"/>', railnet: '<path d="M7 2h3L8 22H4zM14 2h3l3 20h-4zM8 6h8v2H8zM7 11h10v2H7zM6 16h12v2H6z"/>', drop: '<path d="M10 2h4v10h5l-7 10-7-10h5z"/>', dim: '<path d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22zm0 3a8 8 0 0 1 8 8 5 5 0 0 1-9 3 3 3 0 1 0 1-5 6 6 0 0 0-7 4 8 8 0 0 1 7-10z"/>', under: '<circle cx="9" cy="15" r="6"/><circle cx="18" cy="8" r="4"/><circle cx="12" cy="3" r="2"/>' }; let zk = null, gT = 0, fnd = [];
    function zone(me) {
      let z = me.zone; if (z === undefined && me.path && me.path.zoneAt) try { z = me.path.zoneAt(me.s); } catch { } const k = me.dim ? 'dim' : z ? z.k || z : null; if (k === zk) return; zk = k; el('zIc').innerHTML = ZI[k] || ''; if (typeof Snd !== 'undefined' && Snd.zone) Snd.zone(k);
      if (k === 'railnet' && api && !api.store.get('seenRail', 0)) { api.store.set('seenRail', 1); pill('Salta per cambiare rail', 'tip'); }
      if (k === 'glide' && api && !api.store.get('seenGlide', 0)) { api.store.set('seenGlide', 1); el('ghint').className = 'on'; clearTimeout(gT); gT = clear('ghint', 3600); }
    }
    function map(track) {
      const M = track.main, P = M.P, cv = el('map'); g2 = cv.getContext('2d'); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of P) { a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.z); d = Math.max(d, p.z); } const s = 168 / Math.max(b - a, d - c); mp = p => [100 - (p.x - (a + b) / 2) * s, 100 - (p.z - (c + d) / 2) * s];
      base = document.createElement('canvas'); base.width = base.height = 200; const g = base.getContext('2d'); g.lineJoin = g.lineCap = 'round'; const ln = (q, w, col, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i < q.P.length; i += 2) g.lineTo(...mp(q.P[i])); if (q.closed) g.closePath(); g.stroke(); };
      const vis = M.kids.filter(k => !k.secret); for (const k of vis) ln(k, 10, '#0c1c24'); ln(M, 15, '#0c1c24'); for (const k of vis) k.kind === 'rail' ? ln(k, 3, '#fff', [2, 6]) : ln(k, 5, hex(track.def.pal.alt)); ln(M, 7.5, '#fff'); g.setLineDash([]); const [x, y] = mp(P[0]); g.fillStyle = '#0c1c24'; g.fillRect(x - 11, y - 5, 22, 10); g.fillStyle = '#ffd21f'; g.fillRect(x - 8, y - 2.5, 16, 5);
    }
    function drawMap(me, riders) { if (!g2) return; g2.clearRect(0, 0, 200, 200); g2.drawImage(base, 0, 0); for (let i = 0; i <= riders.length; i++) { const r = i < riders.length ? riders[i] : me; if (r === me && i < riders.length || !r.w) continue; const [x, y] = mp(r.w), s = r === me ? 9.5 : 6; g2.fillStyle = r === me ? '#fff' : '#0c1c24'; g2.beginPath(); g2.arc(x, y, s + 3.5, 0, 7); g2.fill(); g2.fillStyle = r === me ? '#ff3b30' : r._css || (r._css = hex(r.d.suit)); g2.beginPath(); g2.arc(x, y, s, 0, 7); g2.fill(); } }
    const s0 = () => { const T = window.__g && __g.track && __g.track.def; return T ? bestOf(T.id) : 0; };
    /* parole sui pulsanti solo nelle prime tre gare, poi bastano le icone */
    function labels() { const n = api ? api.store.get('nr', 0) : 0; document.body.classList.toggle('nolab', CF.lab === '0' || CF.lab === 'auto' && n >= 3); }
    function reset(me) { for (const i of ['msg', 'fin', 'ghint']) el(i).className = ''; while (live.length) { const q = live.pop(); clearTimeout(q.t); q.e.remove(); } for (const k in chipL) { clearTimeout(chipL[k].t); delete chipL[k]; } el('chips').replaceChildren(); H = { prev: s0(), top: 0, flow: 0, ov: 0, best: 0, name: '' }; seenT = {}; lastPl = 0; trickN = ''; text('cbT', ''); labels(); zk = null; el('zIc').innerHTML = ''; window.__back = false; dl0 = 0; fnd = []; el('lights').className = ''; last['combo.on'] = last['warn.on'] = undefined; cls('combo', 'on', false); cls('warn', 'on', false); best = 0; side = []; itA = itB = null; roll = 0; pr = prT = 0; tips = 0; pads = -1; last.hPos = last.hLap = null; paintA(); slot(null, 'iIc2', 'bItem2'); items(me); el('laps').innerHTML = ''; }
    function frame(dt, s) {
      const me = s.me, pl = me.pl || s.riders.length; f++; if (s.live && window.Intro) Intro.end(); if (s.live && !el('coach').hidden && s.time > .6) el('coach').hidden = true;
      if (last.hPos !== pl) { const up = pl < (last.hPos || 9), first = last.hPos == null; text('hPos', pl); if (!first) { anim(el('posB'), [{ transform: `scale(${up ? 1.55 : .7})` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,1.7,.4,1)' }); if (s.live) Snd.play(up ? 'up' : 'down'); } cls('posB', 'p1', pl === 1); cls('posB', 'p3', pl > 1 && pl < 4); el('posB').hidden = s.riders.length < 2; }
      const lap = Math.min(s.laps, Math.max(1, me.lap + 1)); if (text('hLap', lap + '/' + s.laps)) el('laps').innerHTML = Array.from({ length: s.laps }, (_, i) => `<i class="${i < lap - 1 ? 'dn' : i === lap - 1 ? 'nw' : ''}"></i>`).join('');
      if (f % 3 === 0) { text('hTime', fmt(s.time)); text('hKmh', String(Math.round(me.v * 6.2))); drawMap(me, s.riders); }
      hot += (Math.min(1, Math.max(0, me.v / 82)) - hot) * Math.min(1, dt * 7); if (f % 2) { css('gV', 'strokeDasharray', (hot * 100).toFixed(1) + ' 200'); const fl = Math.min(1, me.flow || 0); css('gF', 'strokeDasharray', (fl * 100).toFixed(1) + ' 200'); cls('spd', 'fl2', fl >= .8); if (s.live) { if (fl >= .8) H.flow += dt * 2; if (me.v > H.top) H.top = me.v; if (lastPl && pl < lastPl && s.time > 4) H.ov += lastPl - pl; lastPl = pl; } } cls('spd', 'hot', me.boost > 0);
      const en = Math.max(0, Math.min(100, me.en)) | 0; css('enF', 'strokeDashoffset', String(100 - en)); cls('bTurbo', 'rdy', en >= 25); cls('bTurbo', 'max', en >= 99); cls('bTurbo', 'act', me.boost > 0);
      css('jF', 'transform', `scaleY(${(me.held ? me.ch : 0).toFixed(2)})`); css('dF', 'transform', `scaleY(${Math.min(1, (me.dl || 0) / 3).toFixed(2)})`); const dl = Math.min(3, Math.floor(me.dl || 0)); cls('bDrift', 'l1', dl === 1); cls('bDrift', 'l2', dl === 2); cls('bDrift', 'l3', dl === 3); if (dl !== dl0) { if (dl > dl0 && s.live) Snd.play('drift' + dl); dl0 = dl; } if (f % 6 === 0) { zone(me); const P = me.path; if (s.live && P && P !== s.track.main) { const i = s.track.main.kids.indexOf(P), d = (s.track.def.kids || [])[i]; if (d && d.secret && !fnd.includes(i)) { fnd.push(i); Snd.play('secret'); pill('Passaggio segreto', 'good'); } } }
      const tk = me.air || me.path && me.path.kind === 'rail'; text('jTx', tk ? 'Trick' : 'Salto'); cls('bJump', 'air', tk);
      items(me); if (roll > 0) { roll -= dt; rollT -= dt; if (roll <= 0) { roll = 0; paintA(); Snd.play('item'); } else if (rollT <= 0) { rollT = .07; const p = pool(); slot(p[Math.random() * p.length | 0], 'iIc', 'bItem'); el('iTx').textContent = ''; el('iQ').hidden = true; Snd.play('roll'); } }
      const c = me.combo, on = !!(c && c.n > 0 && (c.t == null || c.t > 0)); cls('combo', 'on', on); if (!on && last.cbT) { trickN = ''; text('cbT', ''); } if (on) { const sc = Math.round((c.score || 0) * (c.mult || 1)); if (sc > best) { best = sc; H.name = trickN; } cT = Math.max(c.t || 0, c.n === last._n ? cT : 0) || 1; last._n = c.n; if (text('cbN', '×' + (Math.round((c.mult || c.n) * 10) / 10).toString().replace('.', ','))) anim(el('cbN'), [{ transform: 'scale(1.6) rotate(-8deg)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.7,.4,1)' }); if (f % 2) text('cbS', (c.score | 0).toLocaleString('it-IT')); css('cbB', 'transform', `scaleX(${Math.min(1, (c.t == null ? 1 : c.t) / cT).toFixed(2)})`); }
      /* proiettili in arrivo */
      if (f % 4 === 0) { let nd = 1e9; const L = s.track.main.len; for (const q of s.shots || []) { const tg = q.tg || q.target; if (tg !== me || q.o === me) continue; let d = (me.path === q.path ? me.s - q.s : 60); if (d < 0) d += L; if (d < nd) nd = d; } for (const q of s.drones || []) if (q.tg === me) nd = Math.min(nd, 30 + q.t * 45); const w = nd < 190; cls('warn', 'on', w); if (w) { css('wK', 'transform', `scale(${(1.25 - nd / 320).toFixed(2)})`); if (nd < 70) cls('warn', 'near', true); else cls('warn', 'near', false); if (!s.wt || s.now - (last._w || 0) > Math.max(.16, nd / 260)) { last._w = s.now; Snd.play('warn'); } } }
      /* fruscio quando si sfila accanto a rivali e oggetti */
      if (s.live && me.v > 22) { s.riders.forEach((r, i) => { if (r === me || r.path !== me.path) { side[i] = 0; return; } const d = r.s - me.s, q = d > 0 ? 1 : -1; if (side[i] && side[i] !== q && Math.abs(d) < 7 && Math.abs(r.x - me.x) < 7) Snd.play('whoosh', Math.max(-.9, Math.min(.9, (r.x - me.x) / 4))); side[i] = q; }); if (me.path.props || me.path.haz) { const cell = me.s; if (pads >= 0 && cell > pads && cell - pads < 12) for (const A of [me.path.props, me.path.haz]) if (A) for (const q of A) if (q.s > pads && q.s <= cell && Math.abs((q.x || 0) - me.x) < 6) Snd.play('prop', Math.max(-.8, Math.min(.8, ((q.x || 0) - me.x) / 4))); pads = cell; } else pads = -1; }
    }
    return { say, feed, zone, labels, get hi() { return H; }, found: () => fnd, map, reset, frame, drawMap, items, item, icons, best: () => best };
  })();

  /* ---------- impostazioni ---------- */
  const CF = { steer: 1, left: false, mus: .8, fx: .8, q: 'auto', ass: .5, cam: 1, shake: 1, bz: 1, feed: true, vib: true, lab: 'auto' }; let api;
  function applyCF(save) {
    window.__steer = CF.steer; window.__quality = CF.q; window.__assist = CF.ass; window.__cam = CF.cam; window.__shake = CF.shake; window.__vib = CF.vib;
    const B = document.body; B.classList.toggle('lh', CF.left); B.classList.toggle('nofeed', !CF.feed); $('btns').style.setProperty('--bz', CF.bz); hud.labels(); if (typeof Snd !== 'undefined' && Snd.volume) Snd.volume(CF.mus, CF.fx); if (save && api) api.store.set('cf', CF);
    if (api && applyCF.q !== CF.q) { applyCF.q = CF.q; api.quality(CF.q); }
  }
  const RG = [['cSteer', 'steer', 'oSteer', v => v.toFixed(1).replace('.', ',') + '×'], ['cCam', 'cam', 'oCam', v => v < .97 ? 'Vicina' : v > 1.03 ? 'Lontana' : 'Normale'], ['cShake', 'shake', 'oShake', v => v ? Math.round(v * 100) : 'No'], ['cMus', 'mus', 'oMus', v => Math.round(v * 100)], ['cFx', 'fx', 'oFx', v => Math.round(v * 100)]];
  const SG = [['cQ', 'q', v => v], ['cHand', 'left', v => v === '1'], ['cAss', 'ass', Number], ['cBz', 'bz', Number], ['cFeed', 'feed', v => v === '1'], ['cVib', 'vib', v => v === '1'], ['cLab', 'lab', v => v]];
  function paintCF() { for (const [i, k, o, tx] of RG) { const e = $(i); e.value = CF[k]; $(o).textContent = tx(+CF[k]); e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min) * 100 + '%'); } for (const [i, k, cv] of SG) for (const b of $(i).children) { const o = cv(b.dataset.q) === CF[k]; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); } }

  /* ---------- menu ---------- */
  let cup = null, view = 'home', io = 0, loaded = -1, built = '';
  const seg = (list, on, id) => list.map((n, i) => `<button type="button" id="${id}-${i}" data-i="${i}" class="${i === on ? 'on' : ''}" aria-pressed="${i === on}">${n}</button>`).join('');
  const tune = d => ({ ...d.music, style: styleOf(d) });
  const music = () => { if (typeof Snd !== 'undefined' && Snd.ctx && document.body.dataset.s !== 'race') Snd.music(tune(TRACKS[api.sel.track]), true); };
  function go(v) { const was = view; view = v; document.body.dataset.v = v; if (v !== 'tracks') stopClip(); if (v === 'tracks') { cards(); center(api.sel.track, false); } if (v === 'cup') cups(); if (window.Garage) v === 'garage' ? Garage.open() : Garage.close(); if (v === 'prof' && window.Profile) Profile.open(); if (was === 'tracks' && v === 'home' && loaded !== api.sel.track) { loaded = api.sel.track; setTimeout(() => { if (document.body.dataset.s === 'menu') { api.preview(); music(); } }, 30); } paint(); const h = document.querySelector(`.v-${v}`); if (h) h.scrollTop = 0; }
  const lapsOf = t => t.laps || 3, secN = t => (t.kids || []).filter(k => k.secret).length;
  function cards() {
    const key = TRACKS.map(t => t.id).join(); if (built === key) { TRACKS.forEach((t, i) => rec(i)); return; } built = key;
    $('tracks').replaceChildren(...TRACKS.map((t, i) => {
      const b = document.createElement('div'); b.className = 'cd'; b.id = 't-' + t.id; b.dataset.i = i; b.setAttribute('role', 'group'); b.setAttribute('aria-label', t.name); b.style.setProperty('--ca', lum(t.pal.trim) > .93 ? hex(t.pal.line) : hex(t.pal.trim));
      b.innerHTML = `<div class="im"><div class="big"></div>${outline(t)}<div class="gal" role="group" aria-label="Foto della mappa"></div></div><div class="tx"><b>${esc(t.name)}</b><span class="bl">${esc(t.blurb || t.sub || '')}</span><span class="ft">${stars(t.level)}<span>${lapsOf(t)} giri</span>${secN(t) ? `<span class="sq" role="img"></span>` : ''}<span class="rc"></span></span></div>`;
      const big = b.querySelector('.big'), gal = b.querySelector('.gal'); big.append(shot(t, 1, { eager: i === api.sel.track })); for (let n = 1; n < 5; n++) { const g = document.createElement('button'); g.type = 'button'; g.dataset.n = n; g.setAttribute('aria-label', n === 1 ? 'Video della mappa' : 'Foto ' + n); g.className = n === 1 ? 'on' : ''; g.append(shot(t, n)); gal.append(g); } return b;
    })); TRACKS.forEach((t, i) => rec(i));
    $('tDots').innerHTML = TRACKS.map(() => '<i></i>').join('');
  }
  /* record personale: account se c'è, altrimenti quello salvato sul telefono */
  const bestOf = id => { let t = 0; try { t = ((window.Account && Account.records && Account.records()) || {})[id]?.t || 0; } catch { } const l = api.store.get('best.' + id, 0); return t && l ? Math.min(t, l) : t || l; };
  const foundOf = id => { const a = api.store.get('sec.' + id, []); return Array.isArray(a) ? a : []; };
  const sq = t => { const n = secN(t), f = foundOf(t.id); return Array.from({ length: n }, (_, i) => `<i class="${f.includes(i) ? 'y' : ''}">${f.includes(i) ? '✓' : '?'}</i>`).join(''); };
  const rec = i => { const t = TRACKS[i], b = bestOf(t.id), e = $('t-' + t.id); if (!e) return; e.querySelector('.rc').textContent = b ? 'Record ' + fmt(b) : 'Nessun record'; const q = e.querySelector('.sq'); if (q) { q.innerHTML = sq(t); q.setAttribute('aria-label', `Segreti trovati ${foundOf(t.id).length} su ${secN(t)}`); } };
  function center(i, smooth = true) { const e = $('tracks').children[i], T = $('tracks'); if (e) T.scrollTo({ left: e.offsetLeft - (T.clientWidth - e.offsetWidth) / 2, behavior: smooth && !calm ? 'smooth' : 'instant' }); mark(i); }
  /* foto scelta dalla galleria: la 1 è anche la copertina del video */
  function look1(i, n) { const c = $('tracks').children[i], t = TRACKS[i]; if (!c) return; const big = c.querySelector('.big'); for (const g of c.querySelectorAll('.gal button')) g.classList.toggle('on', +g.dataset.n === n); if (big.dataset.n !== String(n)) { if (clip && clip.host === big) stopClip(); big.dataset.n = n; big.replaceChildren(shot(t, n, { eager: true })); } if (n === 1 && view === 'tracks') play(big, t); }
  function mark(i) { [...$('tracks').children].forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-current', j === i); }); if (view === 'tracks') { stopClip(); clearTimeout(mark.t); mark.t = setTimeout(() => view === 'tracks' && api.sel.track === i && document.body.dataset.s === 'menu' && look1(i, +$('tracks').children[i]?.querySelector('.big').dataset.n || 1), 220); } [...$('tDots').children].forEach((b, j) => b.classList.toggle('on', j === i)); accent(TRACKS[i]); }
  function pick(i, quiet) { if (i === api.sel.track) return; api.sel.track = i; api.store.set('track', i); if (!quiet) Snd.play('swipe'); mark(i); paint(); }
  /* il mio aspetto: codice avatar e tavola */
  const look = () => ({ av: api.sel.av, bd: api.sel.bd }), boardOf = id => typeof BOARDS !== 'undefined' && (BOARDS.find(b => b.id === id) || BOARDS[0]) || { name: 'Tavola', st: {} };
  const meD = () => api.sel.av ? { av: api.sel.av, first: 1, suit: 0x35525e, glow: 0x2ff0c8 } : RIDERS[api.sel.rider] || RIDERS[0];
  function paint() {
    if (!api) return; const s = api.sel, t = TRACKS[s.track] || TRACKS[0], best = bestOf(t.id), k = keyOf(meD()); if (!t) return; accent(t);
    if ($('tkA').dataset.t !== t.id) { $('tkA').dataset.t = t.id; $('tkA').replaceChildren(shot(t, 1, { eager: true, ol: true })); } $('tkN').textContent = t.name; $('tkS').textContent = best ? 'Record ' + fmt(best) : 'Livello ' + lvOf(t.level) + ', ' + api.DIFF[s.diff].n.toLowerCase();
    if ($('tkF').dataset.r !== k) { $('tkF').dataset.r = k; $('tkF').innerHTML = $('proF').innerHTML = face(meD()); $('tkF').style.setProperty('--fb', api.sel.av ? 'linear-gradient(200deg,var(--haze),var(--deep))' : backOf(meD())); }
    $('tkR').textContent = api.sel.av ? 'Il tuo look' : meD().name; $('tkG').textContent = api.sel.bd ? boardOf(api.sel.bd).name : meD().tag || '';
    $('tSub').textContent = s.track + 1 + ' / ' + TRACKS.length; const tm = s.mode === 'time'; $('tTit').textContent = tm ? 'A tempo' : 'Piste'; $('diff').hidden = tm; $('ghst').hidden = !tm; $('diff').innerHTML = seg(api.DIFF.map(d => d.n), s.diff, 'd'); $('ghst').innerHTML = seg(['Con fantasma', 'Da solo'], s.ghost === false ? 1 : 0, 'g'); if (window.Week) Week.paint();
  }
  /* coppe: gruppi di quattro piste, più una a sorpresa */
  const PTS = [15, 12, 10, 8, 6, 4, 2, 1], CN = ['Coppa Alba', 'Coppa Zenit', 'Coppa Eclissi', 'Coppa Cometa'];
  const sets = () => { const n = TRACKS.length, o = []; for (let i = 0; i < n && n > 3; i += 4) o.push({ id: 'c' + i, name: CN[i / 4] || 'Coppa ' + (i / 4 + 1), t: [0, 1, 2, 3].map(j => (i + j) % n) }); return o; };
  function cups() {
    const B = $('cups'); B.replaceChildren(...[...sets(), { id: 'caos', name: 'Coppa Caos', t: null }].map(q => { const b = document.createElement('button'), bp = api.store.get('cup.' + q.id, 0); b.type = 'button'; b.innerHTML = `<span class="th"></span><b>${q.name}</b><small>${q.t ? q.t.map(i => esc(TRACKS[i].name)).join(', ') : 'Quattro piste a caso, sempre diverse'}</small><em>${bp ? 'Miglior posto: ' + bp + 'º' : 'Mai vinta'}</em>`; for (const i of q.t || [0, 1, 2, 3].map(j => j * 3 % TRACKS.length)) b.firstChild.append(shot(TRACKS[i], 1, { ol: !!q.t })); b.onclick = () => { const l = q.t || [...TRACKS.keys()].sort(() => Math.random() - .5); while (l.length < 4) l.push(l[l.length % TRACKS.length]); cup = { id: q.id, name: q.name, t: l.slice(0, 4), i: 0, pts: {}, done: false }; run(cup.t[0]); }; return b; }));
  }
  /* tendina: tre lame inclinate coprono lo schermo, sotto si carica, poi si aprono. fn viene chiamata sempre */
  let wiping = false; function wipe(fn, t) {
    if (calm || wiping || !document.body.animate) return fn(); wiping = true; const W = $('wipe'), B = W.querySelectorAll('i'), X = $('wT'), E = 'cubic-bezier(.5,0,.15,1)'; W.className = 'on'; X.className = ''; X.innerHTML = t ? outline(t) + `<b>${esc(t.name)}</b><span>${esc(t.sub || t.blurb || '')}</span><i class="lb1"></i>` : ''; for (const p of X.querySelectorAll('path')) p.setAttribute('pathLength', 1);
    B.forEach((b, k) => b.animate([{ transform: 'translateX(-110%) skewX(-14deg)' }, { transform: 'translateX(0) skewX(-14deg)' }], { duration: 300, delay: k * 55, easing: E, fill: 'both' })); if (t) { X.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: 300, fill: 'both' }); X.className = 'on'; } Snd.play('swipe');
    setTimeout(async () => { let p; try { p = fn(); X.classList.toggle('ld', !!(p && p.then)); await Promise.race([p, new Promise(q => setTimeout(q, 25000))]); } catch (e) { console.error(e); } finally { X.classList.remove('ld'); setTimeout(() => { X.animate([{ opacity: t ? 1 : 0 }, { opacity: 0 }], { duration: 140, fill: 'both' }); [...B].reverse().forEach((b, k) => b.animate([{ transform: 'translateX(0) skewX(-14deg)' }, { transform: 'translateX(110%) skewX(-14deg)' }], { duration: 340, delay: 60 + k * 50, easing: E, fill: 'both' })); setTimeout(() => { W.className = ''; wiping = false; }, 530); }, t ? 120 : 40); } }, t ? 760 : 430);
  }
  /* coriandoli e numeri che salgono all'arrivo */
  function confetti(n) { const C = $('cnf'); C.replaceChildren(); if (calm) return; const c = ['var(--sun)', 'var(--ac)', 'var(--air)', '#fff']; for (let i = 0; i < n; i++) { const e = document.createElement('i'), x = Math.random() * 100, d = 1700 + Math.random() * 1900; e.style.cssText = `left:${x}%;--c:${c[i % 4]}`; C.append(e); e.animate([{ transform: `translate(0,0) rotate(0) rotateX(0)` }, { transform: `translate(${(Math.random() - .5) * 160}px,${innerHeight + 60}px) rotate(${(Math.random() - .5) * 900}deg) rotateX(${900 * Math.random()}deg)` }], { duration: d, delay: Math.random() * 700, easing: 'cubic-bezier(.2,.4,.7,1)', fill: 'both' }).onfinish = () => e.remove(); } }
  function countUp(e, v) { if (!e || !v || calm) return; const t0 = performance.now(), f = () => { const k = Math.min(1, (performance.now() - t0) / 650), q = 1 - (1 - k) ** 3; e.textContent = fmt(v * q); if (k < 1 && e.isConnected) requestAnimationFrame(f); else e.textContent = fmt(v); }; f(); }
  function run(i, mode) { if (mode !== 'week' && window.Week) Week.end(); stopClip(); api.sel.mode = mode || (cup ? 'cup' : 'solo'); if (i != null) { api.sel.track = i; if (!cup) api.store.set('track', i); } loaded = api.sel.track; Snd.play('ok'); accent(TRACKS[api.sel.track]); wipe(() => api.start(), TRACKS[api.sel.track]); }

  /* ---------- risultati ---------- */
  let order = null, final = false;
  const li = (r, i, me, ex) => `<li class="${r === me ? 'me' : ''}" style="--d:${i * 45}ms"><b>${i + 1}</b><i>${face(r.d)}</i><span>${esc(nameOf(r))}</span>${ex}</li>`;
  const nameOf = r => r === (window.__g && __g.me) ? (window.Account && Account.user.name !== 'Rider' && Account.user.name) || r.nm || 'Tu' : r.nm || r.d.name || 'Rider';
  const pk = r => r === (window.__g && __g.me) ? 'me' : r.d.id || r.d.av || r.i;
  function rank(o) { return [...o.riders].sort((a, b) => a.pl - b.pl); }
  function list(o, first) {
    const L = cup ? order : rank(o), me = o.me, tm = r => r.fin ? fmt(r.fin) : 'in gara', ex = (r, i) => final ? `<em>${cup.pts[pk(r)]} p</em>` : cup ? `<u>+${PTS[i]}</u><em>${cup.pts[pk(r)]} p</em>` : `<em>${tm(r)}</em>`;
    if ((cup && !first) || (!o.net && api.sel.mode === 'time')) return; const top = L.slice(0, 3), sig = L.map(r => r.i + (r.fin ? 'f' : '')).join(); if (!first && sig === list.sig) return; list.sig = sig; $('end').classList.toggle('still', !first);
    $('eP').innerHTML = [1, 0, 2].map(i => { const r = top[i]; return r ? `<div class="pd p${i + 1} ${r === me ? 'me' : ''}"><div class="fc">${face(r.d)}</div><span>${esc(nameOf(r))}</span><div class="st"><b>${i + 1}</b><span>${ex(r, i)}</span></div></div>` : ''; }).join('');
    $('eL').innerHTML = L.slice(3).map((r, i) => li(r, i + 3, me, ex(r, i + 3))).join('');
  }
  const dlt = d => `<span class="${d <= 0 ? 'up' : 'dw'}">${d <= 0 ? '−' : '+'}${Math.abs(d).toFixed(2).replace('.', ',')} s</span>`;
  /* i tre momenti migliori della gara */
  function tops(o, combo, sec) {
    const H = hud.hi, L = [], P = (w, c, d, v, n) => L.push([w, `<div style="--cc:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg><b>${v}</b><small>${n}</small></div>`]);
    if (sec) P(100, '#2ff0c8', 'M12 2a5 5 0 0 1 5 5v3h2v11H5V10h2V7a5 5 0 0 1 5-5zm0 3a2 2 0 0 0-2 2v3h4V7a2 2 0 0 0-2-2zm-1 9v4h2v-4z', sec > 1 ? sec + ' segreti' : 'Segreto', sec > 1 ? 'trovati' : 'trovato');
    if (combo > 150) P(50 + Math.min(40, combo / 60), '#ffd21f', 'M12 1l3 7 8 .8-6 5.300 1.800 7.900L12 17.800 5.200 22 7 14.100 1 8.800 9 8z', esc(H.name || 'Combo'), combo.toLocaleString('it-IT') + ' punti');
    if (H.ov > 1) P(40 + H.ov * 4, '#ff9a1f', 'M2 13l10-9 10 9-3 3-7-6-7 6zm0 7l10-9 10 9-2 2-8-7-8 7z', H.ov, 'sorpassi'); if (H.line > 1) P(30 + H.line * 3, '#ffd21f', 'M3 21C3 11 8 6 15 6V2l7 6-7 6v-4c-5 0-8 3-8 11z', H.line, 'linee top'); if (H.hit) P(35 + H.hit * 8, '#ff6b7a', 'M12 1v4a7 7 0 0 1 7 7h4a11 11 0 0 1-22 0h4a7 7 0 0 1 7-7V1zm0 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', H.hit, H.hit > 1 ? 'a segno' : 'a segno');
    if (H.flow > 5) P(30 + H.flow, '#2ff0c8', 'M1 10c4-5 7-5 11 0 3 4 7 4 11 0v5c-4 4-8 4-11 0-4-5-7-5-11 0z', Math.round(H.flow) + ' s', 'in flow'); if (H.near > 2) P(24 + H.near * 2, '#9fe8ff', 'M4 3h4v18H4zM16 3h4v18h-4zM10 8h4v8h-4z', H.near, 'al pelo'); P(10, '#9fe8ff', 'M12 3a10 10 0 0 0-8 16h16a10 10 0 0 0-8-16zm5 5l-3.500 6.500a2 2 0 1 1-2-1.500z', Math.round(H.top * 6.2), 'km/h max'); P(5, '#ffb11f', 'M4 4h16v3h-6v14h-4V7H4z', o.tricks || 0, 'trick');
    return L.sort((a, b) => b[0] - a[0]).slice(0, 3).map(q => q[1]).join('');
  }
  function results(o) {
    final = false; const me = o.me, b = hud.best(), tm = !o.net && api.sel.mode === 'time', T = o.track, std = !o.laps || o.laps === lapsOf(T), was = hud.hi.prev || 0; let place = o.place;
    /* indice del percorso -> ordinale fra i segreti */
    const sc = [...new Set([...(o.secrets || []), ...hud.found()])].filter(i => (T.kids || [])[i] && T.kids[i].secret).map(i => T.kids.slice(0, i).filter(k => k.secret).length); if (sc.length) { const f = foundOf(T.id), n = f.length; for (const i of sc) if (!f.includes(i)) f.push(i); if (f.length > n) { api.store.set('sec.' + T.id, f); } }
    const wk = !!(window.Week && !o.net && api.sel.mode === 'week' && Week.check());
    /* un solo punto manda il risultato all'account */
    api.store.set('nr', api.store.get('nr', 0) + 1);
    /* con un numero di giri diverso il tempo non è confrontabile: niente record */
    try { if (window.Account && Account.result) Account.result({ track: T.id, mode: o.net ? 'online' : cup ? 'cup' : wk ? 'week' : 'solo', time: +(me.fin || o.time).toFixed(3), best: +(o.lap || 0).toFixed(3), place, n: o.riders.length, combo: b, tricks: o.tricks || 0, dist: o.dist || T.len || 0, secrets: sc, bd: api.sel.bd, players: rank(o).slice(0, 8).map(r => ({ name: r === me ? (window.Account && Account.user.name) || 'Tu' : r.nm || r.d.name || 'Bot', peer: r.own || '', time: r.fin || 0, bot: !r.nm && r !== me })) }); } catch (e) { console.warn('risultato', e); }
    if (typeof Snd !== 'undefined' && Snd.zone) Snd.zone(null);
    if (cup && !o.net) { order = rank(o); order.forEach((r, i) => cup.pts[pk(r)] = (cup.pts[pk(r)] || 0) + PTS[i]); } else cup = null;
    $('eT').innerHTML = `${place}<sup>º</sup> <span>${place === 1 ? 'Vittoria' : place <= 3 ? 'Sul podio' : place <= 5 ? 'A un soffio' : 'Ci riprovi?'}</span>`; $('eS').textContent = cup ? `${cup.name}, gara ${cup.i + 1} di 4` : o.track.name; $('eR').hidden = !o.rec || !std;
    $('eC').innerHTML = [['Tempo', fmt(me.fin || o.time)], ['Miglior giro', o.lap ? fmt(o.lap) : '--'], [was && std ? 'Sul record' : 'Combo', was && std ? dlt((me.fin || o.time) - was) : b ? b.toLocaleString('it-IT') : '--']].map(([a, c]) => `<div><small>${a}</small><b>${c}</b></div>`).join(''); $('eH').innerHTML = tops(o, b, sc.length); $('eH').scrollTop = 0;
    list(o, true); if (tm) { const t = me.fin || o.time, d = was ? t - was : 0; $('eT').innerHTML = `<span style="font-size:inherit;margin:0">${fmt(t)}</span>`; $('eS').textContent = T.name + (was && Math.abs(d) > .004 ? `, ${d > 0 ? '+' : '−'}${fmt(Math.abs(d)).replace(/^0:/, '')} sul record` : ''); $('eC').innerHTML = [['Miglior giro', o.lap ? fmt(o.lap) : '--'], ['Combo', b ? b.toLocaleString('it-IT') : '--'], ['Segreti', secN(T) ? foundOf(T.id).length + '/' + secN(T) : '--']].map(([a, c]) => `<div><small>${a}</small><b>${c}</b></div>`).join(''); $('eP').innerHTML = $('eL').innerHTML = ''; } if (wk) $('eS').textContent = 'Sfida della settimana, ' + T.name; $('nextT').textContent = wk ? 'Riprova la sfida' : tm ? 'Riprova' : o.net ? 'Torna alla stanza' : cup ? cup.i < 3 ? `Gara ${cup.i + 2} di 4` : 'Premiazione' : 'Prossima pista'; if (place <= 3 || tm && o.rec) confetti(place === 1 ? 70 : 36); countUp(tm ? $('eT').querySelector('span') : $('eC').querySelector('b'), me.fin || o.time); anim($('eT'), [{ transform: 'scale(2.2) rotate(-8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1.5,.4,1)' });
    $('again').hidden = o.net || !!cup || tm || wk; $('toMenu').textContent = o.net ? 'Esci' : cup ? 'Abbandona' : 'Menu'; Snd.play('stamp'); 
  }
  function next(o) {
    if (api.sel.mode === 'week' && api.sel.week) { run(Week.idx(), 'week'); return; } if (api.sel.mode === 'time') { run(null, 'time'); return; } if (!cup) { run((api.sel.track + 1) % TRACKS.length); return; }
    if (cup.done) { cup = null; api.menu(); return; } if (cup.i < 3) { cup.i++; run(cup.t[cup.i]); return; }
    cup.done = final = true; order = [...order].sort((a, b) => cup.pts[pk(b)] - cup.pts[pk(a)]); const p = order.indexOf(o.me) + 1, k = 'cup.' + cup.id, was = api.store.get(k, 0); if (!was || p < was) api.store.set(k, p);
    $('eT').innerHTML = `${p}<sup>º</sup> <span>${p === 1 ? 'Coppa tua!' : p <= 3 ? 'Sul podio' : 'La prossima è tua'}</span>`; $('eS').textContent = cup.name + ', classifica finale'; $('eR').hidden = true; $('eC').innerHTML = $('eH').innerHTML = ''; list(o, true); $('nextT').textContent = 'Chiudi'; $('toMenu').textContent = 'Menu'; Snd.play('win');
  }

  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (view === 'tracks' && api) { cards(); center(api.sel.track, false); } }, 80); });
  /* fuori dalla gara lo scorrimento è del browser: il blocco globale di game.js vale solo in pista */
  /* tap.js ha già attivato il pulsante al rilascio: niente eventi mouse di riserva, che aprirebbero la tastiera sul campo apparso sotto il dito */
  let syn = false; document.addEventListener('pointerdown', () => { syn = false; }, true); document.addEventListener('click', e => { if (!e.isTrusted) syn = true; }, true);
  document.addEventListener('touchend', e => { if (syn && e.cancelable && !(e.target.closest && e.target.closest('#race'))) e.preventDefault(); }, { capture: true, passive: false });
  document.addEventListener('touchmove', e => { if (document.body.dataset.s !== 'race') e.stopPropagation(); }, { capture: true, passive: true });
  function back() { Snd.play('tap'); if (view === 'garage' && window.Garage && Garage.toRoom) return Garage.leave(); go('home'); }
  function mount(a) {
    api = a; if (a.sel.ghost === undefined) a.sel.ghost = a.store.get('ghost', true); a.sel.mode = a.sel.mode || 'solo'; if (window.Garage) Garage.init(a); window.UI_LOOK = look; if (window.Week) setTimeout(() => (window.Account ? Account.ready : Promise.resolve()).then(Week.load), 50); Object.assign(CF, a.store.get('cf', {})); CF.steer = Math.min(1.6, Math.max(.6, +CF.steer || 1)); applyCF(); loaded = a.sel.track; document.body.dataset.v = 'home';
    const tap = (id, fn) => $(id).addEventListener('click', fn), first = () => { Snd.init(); if (Snd.ctx) { Snd.volume(CF.mus, CF.fx); setTimeout(() => { if (!Snd.timer && /menu|lobby/.test(document.body.dataset.s)) music(); }, 60); } }; addEventListener('pointerup', first, { once: true }); addEventListener('keydown', first, { once: true });
    tap('pickT', () => { Snd.play('tap'); api.sel.mode = 'solo'; go('tracks'); }); tap('pickR', () => { Snd.play('tap'); go(window.Garage ? 'garage' : 'home'); }); tap('pro', () => { Snd.play('tap'); go('prof'); }); tap('timeB', () => { Snd.play('tap'); api.sel.mode = 'time'; go('tracks'); }); tap('wk', () => window.Week && Week.start()); $('ghst').onclick = e => { const b = e.target.closest('button'); if (b) { api.sel.ghost = b.dataset.i === '0'; api.store.set('ghost', api.sel.ghost); Snd.play('tap'); paint(); } }; tap('cupB', () => { Snd.play('tap'); go('cup'); }); document.querySelectorAll('.bk').forEach(b => b.onclick = back);
    $('go').onclick = () => { cup = null; run(null, 'solo'); }; $('go2').onclick = () => { cup = null; run(null, api.sel.mode === 'time' ? 'time' : 'solo'); }; tap('rnd', () => { let i = api.sel.track; while (i === api.sel.track && TRACKS.length > 1) i = Math.random() * TRACKS.length | 0; pick(i); center(i); });
    const T = $('tracks'); T.onclick = e => { const c = e.target.closest('.cd'), g = e.target.closest('.gal button'); if (!c) return; const i = +c.dataset.i; if (g && i === api.sel.track) { Snd.play('tap'); look1(i, +g.dataset.n); } else if (i !== api.sel.track) { center(i); pick(i); } }; T.addEventListener('scroll', () => { clearTimeout(io); io = setTimeout(() => { const m = T.scrollLeft + T.clientWidth / 2; let k = 0, d = 1e9; [...T.children].forEach((b, i) => { const q = Math.abs(b.offsetLeft + b.offsetWidth / 2 - m); if (q < d) { d = q; k = i; } }); if (view === 'tracks' && document.body.dataset.s === 'menu') pick(k); }, 90); }, { passive: true });
    tap('tPrev', () => { const i = Math.max(0, api.sel.track - 1); center(i); pick(i); }); tap('tNext', () => { const i = Math.min(TRACKS.length - 1, api.sel.track + 1); center(i); pick(i); });
    $('diff').onclick = e => { const b = e.target.closest('button'); if (!b) return; api.sel.diff = +b.dataset.i; api.store.set('diff', api.sel.diff); Snd.play('tap'); paint(); };
    $('how').onclick = $('how2').onclick = () => { $('help').hidden = false; $('help').scrollTop = 0; $('helpX').focus({ preventScroll: true }); }; $('helpX').onclick = () => { $('help').hidden = true; };
    $('cfg').onclick = $('cfg2').onclick = () => { $('set').hidden = false; paintCF(); }; $('setX').onclick = () => { $('set').hidden = true; applyCF(true); };
    for (const [i, k] of RG) { $(i).oninput = () => { CF[k] = +$(i).value; applyCF(); paintCF(); }; $(i).onchange = () => { applyCF(true); if (k === 'fx') Snd.play('orb'); }; }
    for (const [i, k, cv] of SG) $(i).onclick = e => { const b = e.target.closest('button'); if (b) { CF[k] = cv(b.dataset.q); applyCF(true); paintCF(); Snd.play('tap'); if (k === 'vib' && CF.vib) try { navigator.vibrate && navigator.vibrate(20); } catch { } } };
    /* guarda dietro: solo mentre si tiene premuto */
    const B = $('bBack'), bk = v => { window.__back = v; B.classList.toggle('dn', v); }; B.addEventListener('pointerdown', e => { e.preventDefault(); try { B.setPointerCapture(e.pointerId); } catch { } bk(true); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) B.addEventListener(ev, () => bk(false)); addEventListener('blur', () => bk(false)); addEventListener('keydown', e => { if (e.code === 'KeyB' && document.body.dataset.s === 'race') bk(true); }); addEventListener('keyup', e => { if (e.code === 'KeyB') bk(false); });
    addEventListener('keydown', e => { if (e.key !== 'Escape' || document.body.dataset.s === 'race') return; if (!$('help').hidden) $('helpX').click(); else if (!$('set').hidden) $('setX').click(); else if (document.body.dataset.s === 'menu' && view !== 'home') back(); });
  }
  return { $, esc, hex, tune, look, meD, boardOf, okAv, bestOf, foundOf, secN, lapsOf, sq, lvOf, run, seg, get api() { return api; }, get view() { return view; }, feed: (t, k) => hud.feed(t, k), want, PH, face, photo, backOf, shot, outline, wipe, tint, stopClip, accent, stars, fmt, hud, mount, paint, go, music, results, next, list: o => list(o, false), leaveCup() { cup = null; }, get cup() { return cup; }, menu() { cup = null; if (window.Week) Week.end(); if (api.sel.mode !== 'time') api.sel.mode = 'solo'; loaded = api.sel.track; go('home'); music(); }, coach(on) { $('coach').hidden = !on; } };
})();
