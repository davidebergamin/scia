/* Scia: interfaccia. Disegni (volti, paesaggi, icone), HUD di gara, menu, coppa, risultati, impostazioni.
   game.js chiama UI.mount(api) una volta e poi UI.hud.* durante la gara. */
const UI = (() => {
  const $ = i => document.getElementById(i), hex = c => typeof c === 'string' ? c : '#' + (c >>> 0).toString(16).padStart(6, '0'), num = c => typeof c === 'string' ? parseInt(c.replace('#', ''), 16) : c >>> 0;
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), lum = c => { const n = num(c); return (.3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255)) / 255; };
  const mix = (a, b, t) => { a = num(a); b = num(b); const f = s => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return '#' + (f(16) << 16 | f(8) << 8 | f(0)).toString(16).padStart(6, '0'); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, anim = (e, k, o) => { if (!calm && e.animate) return e.animate(k, o); };
  const rnd = seed => () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };

  /* ---------- volti dei rider ---------- */
  /* ritratti: foto vere del modello 3D, scattate da game.js appena aperto il menu; prima, una sagoma nei suoi colori */
  const PH = {}, sil = d => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M0 0h64v64H0z" fill="${mix(d.suit, d.glow, .35)}"/><path d="M8 66c1-15 10-20 24-20s23 5 24 20z" fill="${hex(d.suit)}"/><circle cx="32" cy="29" r="15" fill="${mix(d.suit, 0x0c1c24, .5)}"/></svg>`);
  const face = d => `<img alt="" draggable="false" data-f="${d.id}" src="${PH[d.id] || sil(d)}">`;
  const photo = (d, url) => { PH[d.id] = url; document.querySelectorAll(`img[data-f="${d.id}"]`).forEach(i => i.src = url); };
  const backOf = d => mix(d.suit, d.glow, .35);

  /* ---------- paesaggio della pista: palette vera + tracciato vero ---------- */
  const styleOf = d => { const k = (d.music && d.music.style) || d.scene || 'city'; return k === 'iride' ? 'rainbow' : k; };
  function art(cv, def, o = {}) {
    const W = cv.width, H = cv.height, g = cv.getContext('2d'), p = def.pal, r = rnd(def.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0) & 0xffffff, 7) + 3), S = styleOf(def), hz = H * .66, body = mix(p.body, p.top, .1), far = mix(p.body, p.hor, .62), mid = mix(p.body, p.mid, .38);
    const poly = (c, ...q) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.fill(); }, disc = (x, y, q, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); };
    let q = g.createLinearGradient(0, 0, 0, hz); q.addColorStop(0, hex(p.top)); q.addColorStop(.62, hex(p.mid)); q.addColorStop(1, hex(p.hor)); g.fillStyle = q; g.fillRect(0, 0, W, H);
    if (lum(p.top) < .25) for (let i = 0; i < 46; i++) { g.globalAlpha = .3 + r() * .7; g.fillStyle = '#fff'; const z = 1 + r() * 2.4; g.fillRect(r() * W, r() * hz * .7, z, z); } g.globalAlpha = 1;
    const sx = W * (.24 + r() * .5), sy = hz * .5;
    if (S === 'space') { disc(W * .76, H * .3, H * .26, hex(p.planet1)); g.save(); g.beginPath(); g.arc(W * .76, H * .3, H * .26, 0, 7); g.clip(); disc(W * .68, H * .22, H * .24, hex(p.planet2)); g.restore(); g.strokeStyle = hex(p.ring); g.lineWidth = H * .02; g.beginPath(); g.ellipse(W * .76, H * .3, H * .44, H * .09, -.35, -.25, Math.PI + .25); g.stroke(); }
    else { g.globalAlpha = .28; disc(sx, sy, H * .3, hex(p.sun)); g.globalAlpha = 1; disc(sx, sy, H * .19, hex(p.sun)); }
    if (S === 'neon') { g.fillStyle = hex(p.mid); for (let i = 0; i < 6; i++) g.fillRect(sx - H * .2, sy + H * (-.02 + i * .036), H * .4, H * (.005 + i * .0035)); }
    if (S === 'rainbow') ['#ff4d6d', '#ff9f1c', '#ffe14d', '#3ddc84', '#2fb8ff', '#8b5cff'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = H * .034; g.beginPath(); g.arc(W * .5, hz * 1.12, H * (.72 - i * .034), Math.PI, 0); g.stroke(); });
    /* profili su due piani */
    for (const [c, k, n] of [[far, .75, 9], [mid, 1, 7]]) for (let i = 0; i <= n; i++) {
      const x = (i + r() * .7 - .3) / n * W, w = W / n * (.5 + r() * .4), h = H * (.13 + r() * .24) * k, y = hz + 2;
      if (S === 'crystal') { poly(c, x - w * .4, y, x - w * .2 + r() * w * .2, y - h * 1.3, x + w * .06, y - h * .95, x + w * .3, y); poly(mix(c, '#ffffff', .22), x + w * .06, y - h * .95, x - w * .16, y - h * 1.2, x - w * .02, y); }
      else if (S === 'castle') { const t = w * .42; g.fillStyle = c; g.fillRect(x, y - h, t, h); for (let j = 0; j < 3; j++) g.fillRect(x - t * .12 + j * t * .46, y - h - t * .26, t * .28, t * .3); if (i % 2) poly(k < 1 ? c : hex(p.trim), x - t * .25, y - h - t * .1, x + t * .5, y - h - t * 1.8, x + t * 1.25, y - h - t * .1); g.fillStyle = c; g.fillRect(x - w * .4, y - h * .42, w * 1.6, h * .42); }
      else if (S === 'volcano') poly(c, x - w, y, x - w * .15, y - h * 1.2, x + w * .2, y - h * 1.12, x + w * 1.1, y);
      else if (S === 'jungle') { g.strokeStyle = c; g.lineWidth = w * .09; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .1, y - h * .6, x + w * .28, y - h); g.stroke(); for (let j = 0; j < 7; j++) { const a = Math.PI * (1.02 + j / 6 * .96), L = w * .6, X = x + w * .28, Y = y - h; g.fillStyle = c; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * L * .6, Y + Math.sin(a) * L * .7 - L * .1, X + Math.cos(a) * L, Y + Math.sin(a) * L * .5 + L * .25); g.quadraticCurveTo(X + Math.cos(a) * L * .4, Y + Math.sin(a) * L * .3, X, Y); g.fill(); } disc(x, y + h * .1, w * .55, c); }
      else if (S === 'rainbow') { for (let j = 0; j < 4; j++) disc(x + j * w * .3, y - h * .1 * (j % 3), w * (.24 + (j % 2) * .1), k < 1 ? mix(p.hor, '#ffffff', .45) : '#ffffff'); }
      else if (S === 'space') poly(c, x - w * .3, y, x, y - h * .5, x + w * .15, y - h * .4, x + w * .4, y - h * .62, x + w, y);
      else { g.fillStyle = c; g.fillRect(x, y - h, w * .62, h); if (i % 3 === 0) g.fillRect(x + w * .27, y - h * 1.35, w * .07, h * .4); if (k === 1) { g.fillStyle = hex(i % 2 ? p.sun : p.trim); for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) if (r() > .45) g.fillRect(x + w * (.09 + a * .17), y - h * .92 + b * h * .17, w * .08, h * .07); } }
    }
    if (S === 'volcano') { poly(mix(p.body, '#000000', .25), W * .2, hz + 2, W * .43, hz * .3, W * .56, hz * .3, W * .84, hz + 2); poly(hex(p.trim), W * .43, hz * .3, W * .56, hz * .3, W * .53, hz * .46, W * .58, hz * .72, W * .5, hz * .54, W * .46, hz * .8); disc(W * .5, hz * .2, H * .06, mix(p.hor, '#ffffff', .2)); disc(W * .56, hz * .12, H * .08, mix(p.hor, '#ffffff', .1)); }
    q = g.createLinearGradient(0, hz, 0, H); q.addColorStop(0, hex(p.sea1)); q.addColorStop(1, hex(p.sea2)); g.fillStyle = q; g.fillRect(0, hz, W, H - hz);
    if (S === 'neon') { g.strokeStyle = hex(p.trim); g.globalAlpha = .7; g.lineWidth = 2; for (let i = -9; i < 10; i++) { g.beginPath(); g.moveTo(W / 2 + i * W * .06, hz); g.lineTo(W / 2 + i * W * .3, H); g.stroke(); } for (let i = 1; i < 6; i++) { const y = hz + (H - hz) * (i / 5.5) ** 2; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.globalAlpha = 1; }
    else { g.fillStyle = '#fff'; g.globalAlpha = .3; for (let i = 0; i < 12; i++) { const y = hz + r() * (H - hz); g.fillRect(r() * W, y, W * (.05 + r() * .12), 2 + (y - hz) / H * 8); } g.globalAlpha = 1; }
    if (o.plain) return cv;
    /* tracciato inclinato, con spessore e piloni */
    const P = def.pts, n = P.length, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), L = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < 10; j++) { const a = [0, 1, 2].map(k => cr(P[(i + n - 1) % n][k], P[i][k], P[(i + 1) % n][k], P[(i + 2) % n][k], j / 10)); const c = .82, s = .57, X = a[0] * c - a[2] * s, Z = a[0] * s + a[2] * c; L.push([X, -Z * .5 - a[1] * 1.3, Z, a[1]]); }
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const v of L) { a = Math.min(a, v[0]); b = Math.max(b, v[0]); c = Math.min(c, v[1]); d = Math.max(d, v[1]); } const m = o.box || [.1, .3, .9, .88], k = Math.min(W * (m[2] - m[0]) / (b - a), H * (m[3] - m[1]) / (d - c)), ox = W * (m[0] + m[2]) / 2 - (a + b) / 2 * k, oy = H * (m[1] + m[3]) / 2 - (c + d) / 2 * k, w = W * .03 * (o.w || 1);
    const path = dy => { g.beginPath(); L.forEach(v => g.lineTo(v[0] * k + ox, v[1] * k + oy + dy)); g.closePath(); }; g.lineJoin = g.lineCap = 'round';
    g.globalAlpha = .35; g.strokeStyle = '#0c1c24'; g.lineWidth = 3; for (let i = 0; i < L.length; i += 9) { const v = L[i], X = v[0] * k + ox, Y = v[1] * k + oy; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y + H * .13); g.stroke(); } g.globalAlpha = 1;
    g.strokeStyle = '#0c1c24'; g.lineWidth = w * 1.9; for (let i = w * .9; i >= 0; i -= 2) { path(i); g.stroke(); } g.strokeStyle = hex(p.trim); g.lineWidth = w * 1.35; path(0); g.stroke(); g.strokeStyle = lum(p.road) > .4 ? hex(p.road) : mix(p.road, '#ffffff', .8); g.lineWidth = w * .8; path(0); g.stroke();
    const v0 = [L[0][0] * k + ox, L[0][1] * k + oy]; disc(v0[0], v0[1], w * 1.15, '#0c1c24'); disc(v0[0], v0[1], w * .72, hex(p.trim)); return cv;
  }
  const artCv = (def, w, h, o) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.setAttribute('aria-hidden', 'true'); return art(c, def, o); };
  /* colore guida preso dalla pista: tutta l'interfaccia lo eredita */
  function accent(def) { const p = def.pal; let a = hex(p.trim); if (lum(a) > .93) a = hex(p.line); const st = document.documentElement.style; st.setProperty('--ac', a); st.setProperty('--on', lum(a) > .5 ? '#0c1c24' : '#fff'); st.setProperty('--deep', mix(mix(p.top, p.mid, .3), 0x0a1620, .66)); st.setProperty('--haze', mix(p.mid, 0x0a1620, .35)); }
  const LV = { facile: 1, medio: 2, media: 2, normale: 2, difficile: 3, folle: 4, estremo: 4, estrema: 4 }, starP = '<path d="M10 1l2.700 6 6.300.700-4.700 4.400 1.300 6.400L10 15.300l-5.600 3.200 1.300-6.400L1 7.700 7.300 7z"/>';
  const stars = l => { const n = typeof l === 'number' ? l : LV[String(l).toLowerCase()] || 2; return `<span class="stars" role="img" aria-label="Difficoltà ${n} su 4">${[1, 2, 3, 4].map(i => `<svg viewBox="0 0 20 20" class="${i <= n ? 'y' : ''}">${starP}</svg>`).join('')}</span>`; };
  const fmt = t => { const m = t / 60 | 0, s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2).replace('.', ','); };

  /* ---------- HUD ---------- */
  const hud = (() => {
    const E = {}, last = {}, OLD = { impulso: ['Impulso', '#6ff5ff'], scudo: ['Scudo', '#58c8ff'], mina: ['Mina', '#ff4d6d'], nova: ['Nova', '#ffd21f'], emp: ['Scossa', '#b98cff'] }; let g2, base, mp, dots = [], tMsg = 0, tTr = 0, hot = 0, itA = null, itB = null, itN = 1, roll = 0, rollT = 0, f = 0, side = [], pr = 0, prT = 0, best = 0, tips = 0, icons = {}, cT = 0, pads = -1;
    const el = i => E[i] || (E[i] = $(i)), text = (i, v) => { if (last[i] !== v) { last[i] = v; el(i).textContent = v; return true; } }, css = (i, k, v) => { const n = i + k; if (last[n] !== v) { last[n] = v; el(i).style[k] = v; } }, cls = (i, c, on) => { const n = i + '.' + c; on = !!on; if (last[n] !== on) { last[n] = on; el(i).classList.toggle(c, on); } };
    const item = id => { const a = typeof ITEMS2 !== 'undefined' && ITEMS2[id]; return a ? { name: a.name, icon: a.icon, col: hex(a.col == null ? '#ffd21f' : a.col) } : { name: (OLD[id] || [id])[0], icon: icons[id] || '<circle cx="24" cy="24" r="12"/>', col: (OLD[id] || [0, '#ffd21f'])[1] }; };
    const pool = () => { const a = typeof ITEMS2 !== 'undefined' ? Object.keys(ITEMS2) : []; return a.length ? a : Object.keys(OLD); };
    function slot(id, sv, nm) { const b = el(nm), q = id && item(id); b.classList.toggle('full', !!q); b.style.setProperty('--ic', q ? q.col : '#fff'); el(sv).innerHTML = q ? q.icon : ''; }
    function items(me) {
      const a = (me && me.item) || null, b = (me && me.item2) || null;
      const n = (me && me.itemN) || 1; if (a !== itA || b !== itB || n !== itN) { itN = n; const got = a && !itA && b !== a ? 1 : 0; const moved = got && itB === a; itA = a; itB = b; slot(b, 'iIc2', 'bItem2'); if (got && !moved && !calm) { roll = .55; rollT = 0; } else if (!roll) paintA(); }
    }
    function paintA() { slot(itA, 'iIc', 'bItem'); el('iTx').textContent = itA ? itN > 1 ? '×' + itN : item(itA).name : 'Vuoto'; el('bItem').setAttribute('aria-label', itA ? 'Usa ' + item(itA).name : 'Nessun oggetto'); if (itA) anim(el('iIc'), [{ transform: 'scale(1.7) rotate(-14deg)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,1.6,.4,1)' }); }
    const clear = (i, ms) => setTimeout(() => el(i).className = '', ms);
    function trick(t) { const e = el('cbT'); clearTimeout(tTr); e.replaceChildren(...[...t].map((c, i) => { const s = document.createElement('span'); s.textContent = c === ' ' ? '\u00a0' : c; s.style.animationDelay = i * 16 + 'ms'; return s; })); e.className = ''; void e.offsetWidth; e.className = 'on'; tTr = clear('cbT', 1000); }
    function lights(n) { const L = el('lights'); L.className = 'on n' + n; if (n === 0) setTimeout(() => L.className = '', 850); }
    function say(t, c = '') {
      t = String(t); if (c === 'big' && /^[123]$/.test(t)) { lights(+t); } else if (t === 'Via!') lights(0);
      if (c === 'trick') return trick(t); if (/^Aria finita/.test(t)) anim(el('bTurbo'), [{ translate: '-5px' }, { translate: '5px' }, { translate: '-3px' }, { translate: '0' }], { duration: 220 });
      if (/^Ultimo giro/i.test(t)) { const b = el('fin'); b.className = ''; void b.offsetWidth; b.className = 'on'; clear('fin', 1900); if (typeof Snd !== 'undefined' && Snd.level) { Snd.level(2); Snd.play('final'); } return; }
      const q = { tip: 0, good: 2, bad: 2, big: 3 }[c] || 0, now = performance.now(); if (now < prT && q < pr) return; if (c === 'tip' && ++tips > 4) return; pr = q; prT = now + (c === 'big' ? 900 : 600); clearTimeout(tMsg); const m = el('msg'); m.textContent = t; m.className = ''; void m.offsetWidth; m.className = 'on ' + c; tMsg = clear('msg', c === 'big' ? 1200 : 1050);
    }
    function map(track) {
      const M = track.main, P = M.P, cv = el('map'); g2 = cv.getContext('2d'); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of P) { a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.z); d = Math.max(d, p.z); } const s = 170 / Math.max(b - a, d - c); mp = p => [100 - (p.x - (a + b) / 2) * s, 100 - (p.z - (c + d) / 2) * s];
      base = document.createElement('canvas'); base.width = base.height = 200; const g = base.getContext('2d'); g.lineJoin = g.lineCap = 'round'; const ln = (q, w, col, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i < q.P.length; i += 2) g.lineTo(...mp(q.P[i])); if (q.closed) g.closePath(); g.stroke(); };
      for (const k of M.kids) ln(k, 10, '#0c1c24'); ln(M, 15, '#0c1c24'); for (const k of M.kids) k.kind === 'rail' ? ln(k, 3, '#fff', [2, 6]) : ln(k, 5, hex(track.def.pal.alt)); ln(M, 7.5, '#fff'); g.setLineDash([]); const [x, y] = mp(P[0]); g.fillStyle = '#0c1c24'; g.fillRect(x - 11, y - 5, 22, 10); g.fillStyle = '#ffd21f'; g.fillRect(x - 8, y - 2.5, 16, 5);
    }
    function drawMap(me, riders) { if (!g2) return; g2.clearRect(0, 0, 200, 200); g2.drawImage(base, 0, 0); for (let i = 0; i <= riders.length; i++) { const r = i < riders.length ? riders[i] : me; if (r === me && i < riders.length || !r.w) continue; const [x, y] = mp(r.w), s = r === me ? 9.5 : 6; g2.fillStyle = r === me ? '#fff' : '#0c1c24'; g2.beginPath(); g2.arc(x, y, s + 3.5, 0, 7); g2.fill(); g2.fillStyle = r === me ? '#ff3b30' : r._css || (r._css = hex(r.d.suit)); g2.beginPath(); g2.arc(x, y, s, 0, 7); g2.fill(); } }
    function reset(me) { for (const i of ['msg', 'cbT', 'fin']) el(i).className = ''; el('lights').className = ''; cls('combo', 'on', false); cls('warn', 'on', false); best = 0; side = []; itA = itB = null; roll = 0; pr = prT = 0; tips = 0; pads = -1; last.hPos = last.hLap = null; paintA(); slot(null, 'iIc2', 'bItem2'); items(me); el('laps').innerHTML = ''; }
    function frame(dt, s) {
      const me = s.me, pl = me.pl || s.riders.length; f++; if (s.live && !el('coach').hidden && s.time > .6) el('coach').hidden = true;
      if (last.hPos !== pl) { const up = pl < (last.hPos || 9), first = last.hPos == null; text('hPos', pl); if (!first) { anim(el('posB'), [{ transform: `scale(${up ? 1.55 : .7})` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,1.7,.4,1)' }); if (s.live) Snd.play(up ? 'up' : 'down'); } cls('posB', 'p1', pl === 1); cls('posB', 'p3', pl > 1 && pl < 4); }
      const lap = Math.min(s.laps, Math.max(1, me.lap + 1)); if (text('hLap', lap + '/' + s.laps)) el('laps').innerHTML = Array.from({ length: s.laps }, (_, i) => `<i class="${i < lap - 1 ? 'dn' : i === lap - 1 ? 'nw' : ''}"></i>`).join('');
      if (f % 3 === 0) { text('hTime', fmt(s.time)); text('hKmh', String(Math.round(me.v * 6.2))); drawMap(me, s.riders); }
      hot += (Math.min(1, Math.max(0, (me.v - 8) / 82)) - hot) * Math.min(1, dt * 7); css('kmC', 'transform', `scaleX(${(1 - hot).toFixed(2)})`); cls('spd', 'hot', me.boost > 0);
      const en = Math.max(0, Math.min(100, me.en)) | 0; css('enF', 'strokeDashoffset', String(100 - en)); cls('bTurbo', 'rdy', en >= 25); cls('bTurbo', 'max', en >= 99); cls('bTurbo', 'act', me.boost > 0);
      css('jF', 'transform', `scaleY(${(me.held ? me.ch : 0).toFixed(2)})`); css('dF', 'transform', `scaleY(${Math.min(1, (me.dl || 0) / 3).toFixed(2)})`); const dl = Math.min(3, Math.floor(me.dl || 0)); cls('bDrift', 'l1', dl === 1); cls('bDrift', 'l2', dl === 2); cls('bDrift', 'l3', dl === 3);
      text('jTx', me.air || (me.path && me.path.kind === 'rail') ? 'Trick' : 'Salto'); cls('bJump', 'air', me.air);
      items(me); if (roll > 0) { roll -= dt; rollT -= dt; if (roll <= 0) { roll = 0; paintA(); Snd.play('item'); } else if (rollT <= 0) { rollT = .07; const p = pool(); slot(p[Math.random() * p.length | 0], 'iIc', 'bItem'); el('iTx').textContent = ''; Snd.play('roll'); } }
      const c = me.combo, on = !!(c && c.n > 0 && (c.t == null || c.t > 0)); cls('combo', 'on', on); if (on) { const sc = Math.round((c.score || 0) * (c.mult || 1)); if (sc > best) best = sc; cT = Math.max(c.t || 0, c.n === last._n ? cT : 0) || 1; last._n = c.n; if (text('cbN', '×' + (Math.round((c.mult || c.n) * 10) / 10).toString().replace('.', ','))) anim(el('cbN'), [{ transform: 'scale(1.6) rotate(-8deg)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.7,.4,1)' }); if (f % 2) text('cbS', (c.score | 0).toLocaleString('it-IT')); css('cbB', 'transform', `scaleX(${Math.min(1, (c.t == null ? 1 : c.t) / cT).toFixed(2)})`); }
      /* proiettili in arrivo */
      if (f % 4 === 0) { let nd = 1e9; const L = s.track.main.len; for (const q of s.shots || []) { const tg = q.tg || q.target; if (tg !== me || q.o === me) continue; let d = (me.path === q.path ? me.s - q.s : 60); if (d < 0) d += L; if (d < nd) nd = d; } for (const q of s.drones || []) if (q.tg === me) nd = Math.min(nd, 30 + q.t * 45); const w = nd < 190; cls('warn', 'on', w); if (w) { css('wK', 'transform', `scale(${(1.25 - nd / 320).toFixed(2)})`); if (nd < 70) cls('warn', 'near', true); else cls('warn', 'near', false); if (!s.wt || s.now - (last._w || 0) > Math.max(.16, nd / 260)) { last._w = s.now; Snd.play('warn'); } } }
      /* fruscio quando si sfila accanto a rivali e oggetti */
      if (s.live && me.v > 22) { s.riders.forEach((r, i) => { if (r === me || r.path !== me.path) { side[i] = 0; return; } const d = r.s - me.s, q = d > 0 ? 1 : -1; if (side[i] && side[i] !== q && Math.abs(d) < 7 && Math.abs(r.x - me.x) < 7) Snd.play('whoosh', Math.max(-.9, Math.min(.9, (r.x - me.x) / 4))); side[i] = q; }); if (me.path.props || me.path.haz) { const cell = me.s; if (pads >= 0 && cell > pads && cell - pads < 12) for (const A of [me.path.props, me.path.haz]) if (A) for (const q of A) if (q.s > pads && q.s <= cell && Math.abs((q.x || 0) - me.x) < 6) Snd.play('prop', Math.max(-.8, Math.min(.8, ((q.x || 0) - me.x) / 4))); pads = cell; } else pads = -1; }
    }
    return { say, map, reset, frame, drawMap, items, item, icons, best: () => best };
  })();

  /* ---------- impostazioni ---------- */
  const CF = { steer: 1, left: false, mus: .8, fx: .8, q: 'auto' }; let api;
  function applyCF(save) { window.__steer = CF.steer; window.__quality = CF.q; document.body.classList.toggle('lh', CF.left); if (typeof Snd !== 'undefined' && Snd.volume) Snd.volume(CF.mus, CF.fx); if (save && api) api.store.set('cf', CF); if (api) api.quality(CF.q); }
  function paintCF() { $('cSteer').value = CF.steer; $('cMus').value = CF.mus; $('cFx').value = CF.fx; $('oSteer').textContent = CF.steer.toFixed(1).replace('.', ',') + '×'; $('oMus').textContent = Math.round(CF.mus * 100); $('oFx').textContent = Math.round(CF.fx * 100); for (const i of ['cSteer', 'cMus', 'cFx']) { const e = $(i); e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min) * 100 + '%'); } for (const b of $('cQ').children) { const o = b.dataset.q === CF.q; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); } for (const b of $('cHand').children) { const o = (b.dataset.l === '1') === CF.left; b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); } }

  /* ---------- menu ---------- */
  let cup = null, view = 'home', io = 0, loaded = -1, built = '';
  const seg = (list, on, id) => list.map((n, i) => `<button type="button" id="${id}-${i}" data-i="${i}" class="${i === on ? 'on' : ''}" aria-pressed="${i === on}">${n}</button>`).join('');
  const tune = d => ({ ...d.music, style: styleOf(d) });
  const music = () => { if (typeof Snd !== 'undefined' && Snd.ctx && document.body.dataset.s !== 'race') Snd.music(tune(TRACKS[api.sel.track]), true); };
  function go(v) { const was = view; view = v; document.body.dataset.v = v; if (v === 'tracks') { cards(); center(api.sel.track, false); } if (v === 'cup') cups(); if (was === 'tracks' && v === 'home' && loaded !== api.sel.track) { loaded = api.sel.track; setTimeout(() => { if (document.body.dataset.s === 'menu') { api.preview(); music(); } }, 30); } paint(); const h = document.querySelector(`.v-${v}`); if (h) h.scrollTop = 0; }
  function cards() {
    const port = innerHeight > innerWidth, key = TRACKS.length + (port ? 'p' : 'l'); if (built === key) { TRACKS.forEach((t, i) => rec(i)); return; } built = key;
    $('tracks').replaceChildren(...TRACKS.map((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.id = 't-' + t.id; b.dataset.i = i; b.innerHTML = `<span class="im"></span><span class="tx"><b>${esc(t.name)}</b><span class="bl">${esc(t.blurb || t.sub)}</span><span class="ft">${stars(t.level)}<span class="rc"></span></span></span>`; b.firstChild.append(port ? artCv(t, 520, 620, { box: [.09, .27, .91, .9], w: 1.25 }) : artCv(t, 480, 540, { box: [.09, .27, .91, .9], w: 1.25 })); b.style.setProperty('--ca', lum(t.pal.trim) > .93 ? hex(t.pal.line) : hex(t.pal.trim)); return b; })); TRACKS.forEach((t, i) => rec(i));
    $('tDots').innerHTML = TRACKS.map(() => '<i></i>').join('');
  }
  const rec = i => { const b = api.store.get('best.' + TRACKS[i].id, 0), e = $('t-' + TRACKS[i].id); if (e) e.querySelector('.rc').textContent = b ? 'Record ' + fmt(b) : 'Nessun record'; };
  function center(i, smooth = true) { const e = $('tracks').children[i], T = $('tracks'); if (e) T.scrollTo({ left: e.offsetLeft - (T.clientWidth - e.offsetWidth) / 2, behavior: smooth && !calm ? 'smooth' : 'instant' }); mark(i); }
  function mark(i) { [...$('tracks').children].forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); }); [...$('tDots').children].forEach((b, j) => b.classList.toggle('on', j === i)); accent(TRACKS[i]); }
  function pick(i, quiet) { if (i === api.sel.track) return; api.sel.track = i; api.store.set('track', i); if (!quiet) Snd.play('swipe'); mark(i); paint(); }
  function paint() {
    if (!api) return; const s = api.sel, r = RIDERS[s.rider], t = TRACKS[s.track] || TRACKS[0], best = api.store.get('best.' + t.id, 0); accent(t);
    $('rName').textContent = r.name; $('rTag').textContent = r.tag; $('rBio').textContent = r.bio || ''; $('rBio').hidden = !r.bio;
    $('rStats').innerHTML = [['Velocità', (r.st.top - .95) / .1], ['Scatto', (r.st.acc - .75) / .5], ['Tenuta', (r.st.grip - .75) / .45]].map(([n, v]) => `<div><span>${n}</span><i><b style="transform:scaleX(${Math.min(1, Math.max(.12, v)).toFixed(2)})"></b></i></div>`).join('');
    if (!$('rChips').children.length) $('rChips').innerHTML = RIDERS.map((q, i) => `<button type="button" data-i="${i}" aria-label="${esc(q.name)}, ${esc(q.tag)}">${face(q)}</button>`).join(''); [...$('rChips').children].forEach((b, i) => { b.classList.toggle('on', i === s.rider); b.setAttribute('aria-pressed', i === s.rider); });
    if ($('tkA').dataset.t !== t.id) { $('tkA').dataset.t = t.id; art($('tkA'), t, { box: [.5, .14, .95, .88], w: .75 }); } $('tkN').textContent = t.name; $('tkS').textContent = best ? 'Record ' + fmt(best) : t.level + ', ' + api.DIFF[s.diff].n.toLowerCase(); if ($('tkF').dataset.r !== r.id) { $('tkF').dataset.r = r.id; $('tkF').innerHTML = face(r); $('tkF').style.setProperty('--fb', backOf(r)); } $('tkR').textContent = r.name; $('tkG').textContent = r.tag;
    $('tSub').textContent = s.track + 1 + ' / ' + TRACKS.length; $('diff').innerHTML = seg(api.DIFF.map(d => d.n), s.diff, 'd');
  }
  /* coppe: gruppi di quattro piste, più una a sorpresa */
  const PTS = [15, 12, 10, 8, 6, 4, 2, 1], CN = ['Coppa Alba', 'Coppa Zenit', 'Coppa Eclissi', 'Coppa Cometa'];
  const sets = () => { const n = TRACKS.length, o = []; for (let i = 0; i < n; i += 4) o.push({ id: 'c' + i, name: CN[i / 4] || 'Coppa ' + (i / 4 + 1), t: [0, 1, 2, 3].map(j => (i + j) % n) }); return o; };
  function cups() {
    const B = $('cups'); B.replaceChildren(...[...sets(), { id: 'caos', name: 'Coppa Caos', t: null }].map(q => { const b = document.createElement('button'), bp = api.store.get('cup.' + q.id, 0); b.type = 'button'; b.innerHTML = `<span class="th"></span><b>${q.name}</b><small>${q.t ? q.t.map(i => esc(TRACKS[i].name)).join(', ') : 'Quattro piste a caso, sempre diverse'}</small><em>${bp ? 'Miglior posto: ' + bp + 'º' : 'Mai vinta'}</em>`; for (const i of q.t || [0, 1, 2, 3].map(j => j * 3 % TRACKS.length)) b.firstChild.append(artCv(TRACKS[i], 200, 150, { plain: !q.t, box: [.08, .12, .92, .9], w: 1.7 })); b.onclick = () => { const l = q.t || [...TRACKS.keys()].sort(() => Math.random() - .5); while (l.length < 4) l.push(l[l.length % TRACKS.length]); cup = { id: q.id, name: q.name, t: l.slice(0, 4), i: 0, pts: {}, done: false }; run(cup.t[0]); }; return b; }));
  }
  function run(i) { if (i != null) { api.sel.track = i; if (!cup) api.store.set('track', i); } loaded = api.sel.track; Snd.play('ok'); accent(TRACKS[api.sel.track]); api.start(); }

  /* ---------- risultati ---------- */
  let order = null, final = false;
  const li = (r, i, me, ex) => `<li class="${r === me ? 'me' : ''}" style="--d:${i * 45}ms"><b>${i + 1}</b><i>${face(r.d)}</i><span>${esc(r.nm || r.d.name)}</span>${ex}</li>`;
  function rank(o) { return [...o.riders].sort((a, b) => a.pl - b.pl); }
  function list(o, first) {
    const L = cup ? order : rank(o), me = o.me, tm = r => r.fin ? fmt(r.fin) : 'in gara', ex = (r, i) => final ? `<em>${cup.pts[r.d.id]} p</em>` : cup ? `<u>+${PTS[i]}</u><em>${cup.pts[r.d.id]} p</em>` : `<em>${tm(r)}</em>`;
    if (cup && !first) return; const top = L.slice(0, 3), sig = L.map(r => r.i + (r.fin ? 'f' : '')).join(); if (!first && sig === list.sig) return; list.sig = sig; $('end').classList.toggle('still', !first);
    $('eP').innerHTML = [1, 0, 2].map(i => { const r = top[i]; return r ? `<div class="pd p${i + 1} ${r === me ? 'me' : ''}"><div class="fc">${face(r.d)}</div><span>${esc(r.nm || r.d.name)}</span><div class="st"><b>${i + 1}</b><span>${ex(r, i)}</span></div></div>` : ''; }).join('');
    $('eL').innerHTML = L.slice(3).map((r, i) => li(r, i + 3, me, ex(r, i + 3))).join('');
  }
  function results(o) {
    final = false; const me = o.me, b = hud.best(); let place = o.place;
    if (cup && !o.net) { order = rank(o); order.forEach((r, i) => cup.pts[r.d.id] = (cup.pts[r.d.id] || 0) + PTS[i]); } else cup = null;
    $('eT').innerHTML = `${place}<sup>º</sup> <span>${place === 1 ? 'Vittoria' : place <= 3 ? 'Sul podio' : place <= 5 ? 'A un soffio' : 'Ci riprovi?'}</span>`; $('eS').textContent = cup ? `${cup.name}, gara ${cup.i + 1} di 4` : o.track.name; $('eR').hidden = !o.rec;
    $('eC').innerHTML = [['Tempo', fmt(me.fin || o.time)], ['Miglior giro', o.lap ? fmt(o.lap) : '--'], ['Combo', b ? b.toLocaleString('it-IT') : '--']].map(([a, c]) => `<div><small>${a}</small><b>${c}</b></div>`).join('');
    list(o, true); $('nextT').textContent = o.net ? 'Torna alla stanza' : cup ? cup.i < 3 ? `Gara ${cup.i + 2} di 4` : 'Premiazione' : 'Prossima pista'; $('again').hidden = o.net || !!cup; $('toMenu').textContent = o.net ? 'Esci' : cup ? 'Abbandona' : 'Menu'; Snd.play('stamp');
  }
  function next(o) {
    if (!cup) { run((api.sel.track + 1) % TRACKS.length); return; }
    if (cup.done) { cup = null; api.menu(); return; } if (cup.i < 3) { cup.i++; run(cup.t[cup.i]); return; }
    cup.done = final = true; order = [...order].sort((a, b) => cup.pts[b.d.id] - cup.pts[a.d.id]); const p = order.indexOf(o.me) + 1, k = 'cup.' + cup.id, was = api.store.get(k, 0); if (!was || p < was) api.store.set(k, p);
    $('eT').innerHTML = `${p}<sup>º</sup> <span>${p === 1 ? 'Coppa tua!' : p <= 3 ? 'Sul podio' : 'La prossima è tua'}</span>`; $('eS').textContent = cup.name + ', classifica finale'; $('eR').hidden = true; $('eC').innerHTML = ''; list(o, true); $('nextT').textContent = 'Chiudi'; $('toMenu').textContent = 'Menu'; Snd.play('win');
  }

  addEventListener('resize', () => { if (view === 'tracks' && api) { cards(); center(api.sel.track, false); } });
  function mount(a) {
    api = a; Object.assign(CF, a.store.get('cf', {})); CF.steer = Math.min(1.6, Math.max(.6, +CF.steer || 1)); applyCF(); loaded = a.sel.track; document.body.dataset.v = 'home';
    const tap = (id, fn) => $(id).addEventListener('click', fn), first = () => { Snd.init(); if (Snd.ctx) { Snd.volume(CF.mus, CF.fx); setTimeout(() => { if (!Snd.timer && /menu|lobby/.test(document.body.dataset.s)) music(); }, 60); } }; addEventListener('pointerup', first, { once: true }); addEventListener('keydown', first, { once: true });
    tap('pickT', () => { Snd.play('tap'); go('tracks'); }); tap('pickR', () => { Snd.play('tap'); go('rider'); }); tap('cupB', () => { Snd.play('tap'); go('cup'); }); document.querySelectorAll('.bk').forEach(b => b.onclick = () => { Snd.play('tap'); go('home'); });
    $('go').onclick = $('go2').onclick = () => { cup = null; run(); }; tap('rnd', () => { let i = api.sel.track; while (i === api.sel.track && TRACKS.length > 1) i = Math.random() * TRACKS.length | 0; pick(i); center(i); });
    const T = $('tracks'); T.onclick = e => { const b = e.target.closest('button'); if (b) { center(+b.dataset.i); pick(+b.dataset.i); } }; T.addEventListener('scroll', () => { clearTimeout(io); io = setTimeout(() => { const m = T.scrollLeft + T.clientWidth / 2; let k = 0, d = 1e9; [...T.children].forEach((b, i) => { const q = Math.abs(b.offsetLeft + b.offsetWidth / 2 - m); if (q < d) { d = q; k = i; } }); if (view === 'tracks' && document.body.dataset.s === 'menu') pick(k); }, 90); }, { passive: true });
    tap('tPrev', () => { const i = Math.max(0, api.sel.track - 1); center(i); pick(i); }); tap('tNext', () => { const i = Math.min(TRACKS.length - 1, api.sel.track + 1); center(i); pick(i); });
    $('diff').onclick = e => { const b = e.target.closest('button'); if (!b) return; api.sel.diff = +b.dataset.i; api.store.set('diff', api.sel.diff); Snd.play('tap'); paint(); };
    const ch = i => { if (i === api.sel.rider) return; api.sel.rider = i; api.store.set('rider', i); Snd.play('tap'); api.grid(); paint(); }, n = RIDERS.length; $('prev').onclick = () => ch((api.sel.rider + n - 1) % n); $('next').onclick = () => ch((api.sel.rider + 1) % n); $('rChips').onclick = e => { const b = e.target.closest('button'); if (b) ch(+b.dataset.i); };
    $('how').onclick = $('how2').onclick = () => { $('help').hidden = false; $('help').scrollTop = 0; $('helpX').focus({ preventScroll: true }); }; $('helpX').onclick = () => { $('help').hidden = true; };
    $('cfg').onclick = $('cfg2').onclick = () => { $('set').hidden = false; paintCF(); }; $('setX').onclick = () => { $('set').hidden = true; applyCF(true); };
    for (const [i, k] of [['cSteer', 'steer'], ['cMus', 'mus'], ['cFx', 'fx']]) { $(i).oninput = () => { CF[k] = +$(i).value; applyCF(); paintCF(); }; $(i).onchange = () => { applyCF(true); if (k === 'fx') Snd.play('orb'); }; } $('cQ').onclick = e => { const b = e.target.closest('button'); if (b) { CF.q = b.dataset.q; applyCF(true); paintCF(); } }; $('cHand').onclick = e => { const b = e.target.closest('button'); if (b) { CF.left = b.dataset.l === '1'; applyCF(true); paintCF(); } };
    addEventListener('keydown', e => { if (e.key !== 'Escape' || document.body.dataset.s === 'race') return; if (!$('help').hidden) $('helpX').click(); else if (!$('set').hidden) $('setX').click(); else if (document.body.dataset.s === 'menu' && view !== 'home') go('home'); });
  }
  return { $, tune, face, photo, backOf, art, artCv, accent, stars, fmt, hud, mount, paint, go, music, results, next, list: o => list(o, false), leaveCup() { cup = null; }, get cup() { return cup; }, menu() { cup = null; loaded = api.sel.track; go('home'); music(); }, coach(on) { $('coach').hidden = !on; } };
})();
