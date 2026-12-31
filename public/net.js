/* Scia online: stanze fino a 5 persone sopra la capability "room" dell'artefatto.
   Tutto passa dalla "presence" (stato assoluto, ultimo valore vince), quindi nessun messaggio può andare perso.
   Ogni telefono comanda il proprio rider; l'host (chi è nella stanza da più tempo) comanda i bot
   e i rider di chi si scollega. Chi viene colpito lo decide il telefono della vittima. */
{
  const g = window.__g, G = g.play, N = g.net, MAX = 5, ABC = 'ABCDEFGHJKLMNPRSTUVWXYZ', subs = [], int = (v, a, b, d = a) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.round(+v))) : d, num = v => Number.isFinite(+v) ? +v : 0;
  const str = (v, n) => typeof v === 'string' ? v.replace(/[^\p{L}\p{N} _.\-!?]/gu, '').trim().slice(0, n) : '';
  /* aspetto degli altri: arriva dalla chiave x della stanza (RoomX) o da p; tutto validato prima dell'uso */
  const xOf = (id, p) => { let x = null; try { x = window.RoomX && RoomX.of ? RoomX.of(id) : null; } catch { } x = x || {}; return { av: g.avOk(x.av) || g.avOk(p && p.av) || '', bd: g.bdOk(x.bd) || g.bdOk(p && p.bd) || '' }; }, rules = id => { let c = null; try { c = window.RoomX && RoomX.of ? (RoomX.of(id) || {}).c : null; } catch { } c = c || {}; return { laps: int(c.laps, 0, 9, 0), diff: c.diff == null ? -1 : int(c.diff, 0, 2, 1) }; };
  let lob = null, rm = null, offs = [], me = '', t0 = 0, race = null, evs = [], evN = 0, seen = {}, sendT = 0, tags = null, lastSig = '', conf = { track: g.sel.track, bots: true }, gone = {};
  const fire = () => subs.forEach(f => f());
  const Net = window.Net = {
    status: 'connecting', error: '', room: null, name: str(g.store.get('nick', ''), 12) || 'Rider' + (10 + Math.random() * 89 | 0),
    onChange(f) { subs.push(f); }, setName(s) { this.name = str(s, 12) || 'Rider'; g.store.set('nick', this.name); hello(); },
    rooms() { const out = new Map(); if (lob) for (const p of lob.peers()) { const o = p.presence.open; if (o && !p.sameTab && /^[A-Z]{4}$/.test(o.code)) out.set(o.code, { code: o.code, host: str(o.host, 12) || 'Rider', n: int(o.n, 1, MAX), track: int(o.track, 0, TRACKS.length - 1) }); } return [...out.values()]; },
    enter() { this.error = ''; g.show('lobby'); fire(); }, exit() { this.tk = (this.tk || 0) + 1; this.busy = false; this.leave(); g.menu(); } /* chi torna indietro mentre sta entrando non si ritrova nella stanza dal menu */,
    create() { let c = ''; for (let i = 0; i < 4; i++) c += ABC[Math.random() * ABC.length | 0]; return this.join(c); },
    async join(code) {
      code = String(code).toUpperCase().trim(); if (!/^[A-Z]{4}$/.test(code)) { this.error = 'Il codice ha 4 lettere'; return fire(); } if (!lob || this.busy) return; this.leave(); this.busy = true; this.error = ''; const tk = this.tk = (this.tk || 0) + 1; fire(); let j;
      try { j = await lob.join('scia-' + code.toLowerCase()); } catch { if (tk !== this.tk) return; this.error = 'Non riesco a entrare, riprova'; this.busy = false; return fire(); }
      if (tk !== this.tk) { j.leave().catch(() => { }); return; } rm = j; this.busy = false; this.code = code; t0 = Date.now(); conf = { track: g.sel.track, bots: true }; joinedAt = performance.now(); hello(); if (!rm) return; offs = [rm.onPeers(sync, () => { if (rm) { this.error = 'Collegamento alla stanza perso'; stop(); } })]; sync();
    },
    leave() { if (!rm) return; const r = rm; rm = null; offs.forEach(f => f()); offs = []; r.leave().catch(() => { }); this.room = null; endRace(); if (lob) lob.presence({ open: null }).catch(() => { }); fire(); },
    rider(d) { g.sel.rider = (g.sel.rider + d + 8) % 8; g.store.set('rider', g.sel.rider); g.grid(true); hello(); }, setLook(av, bd) { if (av) g.sel.av = g.avOk(av) || g.sel.av; if (bd) g.sel.bd = g.bdOk(bd) || g.sel.bd; hello(); }, track(i) { conf.track = int(i, 0, TRACKS.length - 1); hello(); }, setBots(b) { conf.bots = !!b; hello(); },
    start() {
      const R = this.room; if (!R || !R.isHost || R.racing) return; const slots = R.players.map(p => ({ o: p.peer, ri: p.rider, nm: p.name, av: p.av, bd: p.bd })), c = rules(me), used = new Set(slots.map(s => s.ri));
      if (conf.bots) for (let i = 0; i < 8 && slots.length < 8; i++) if (!used.has(i)) slots.unshift({ o: '', ri: i, nm: '' }); if (typeof BOARDS !== 'undefined') { const k = Math.random() * BOARDS.length | 0; slots.forEach((q, i) => { if (!q.o && BOARDS.length) q.bd = BOARDS[(k + i * 3) % BOARDS.length].id; }); }
      rm.presence({ g: { id: Math.random().toString(36).slice(2, 10), track: conf.track, laps: c.laps, diff: c.diff, slots } }); sync();
    },
    debug: () => ({ host: hostId(), me, rem: g.riders.filter(r => r.rem).length, race: race && race.id, ev: evN })
  };
  let joinedAt = 0, hostT = null, lastF = 0;
  /* si parte insieme: ogni telefono carica la pista e aspetta; l'host dà il via quando ci sono tutti (o dopo 12 s) */
  function semaforo(T) {
    if (!N.hold) return; race.t0 = race.t0 || T; const P = people(), H = hostId(); if (H === me) { if (!N.pronto) return; const miss = race.slots.some(s => { if (!s.o || s.o === me) return false; const p = P.find(q => q.peer === s.o); return p && p.presence.in !== race.id; }); if (miss && T - race.t0 < 12000) return; rm.presence({ go: race.id }).catch(() => { }); N.go = true; N.hold = false; }
    else { const p = P.find(q => q.peer === H); if (p && p.presence.go === race.id || T - race.t0 > 15000) { N.go = true; N.hold = false; } }
  }
  /* orologio del mondo: rincorre dolcemente quello dell'host */
  function orologio(T) { const dt = Math.min(.1, (T - lastF) / 1000); lastF = T; if (!hostT || hostId() === me || g.st !== 'race' && g.st !== 'end') return; const e = hostT.t + (T - hostT.T) / 1000 + .05 - g.wt; if (Math.abs(e) > 2) N.off += e; else N.off += g.clamp(e, -.12 * dt, .12 * dt); }
  function stop() { const wasRace = !!race; Net.leave(); if (wasRace) g.menu(); g.show('lobby'); fire(); }
  function hello() { if (!rm) return fire(); rm.presence({ p: { nm: Net.name, ri: g.sel.rider, av: g.sel.av || '', bd: g.sel.bd || '', t: t0, tr: conf.track, b: conf.bots } }).catch(() => { }); sync(); }
  const people = () => rm ? rm.peers().filter(p => p.kind === 'viewer' && p.presence.p).sort((a, b) => num(a.presence.p.t) - num(b.presence.p.t) || (a.peer < b.peer ? -1 : 1)) : [];
  const hostId = () => { const p = people()[0]; return p ? p.peer : ''; };
  function sync() {
    if (!rm) return; const P = people(), mine = P.find(p => p.sameTab); if (!mine) return; me = mine.peer;
    if (P.indexOf(mine) >= MAX) { if (performance.now() - joinedAt > 1200) { Net.leave(); Net.error = 'Stanza piena'; fire(); } else setTimeout(sync, 1300); return; }
    const top = P.slice(0, MAX), H = top[0], hp = H.presence.p, host = H === mine; if (!host && mine) conf = { track: int(hp.tr, 0, TRACKS.length - 1), bots: !!hp.b };
    let live = null; for (const p of top) { const q = p.presence.g; if (q && Array.isArray(q.slots) && q.slots.some(s => s && s.o && top.some(z => z.peer === s.o)) && (!live || p === H)) live = q; }
    Net.room = { code: Net.code, isHost: host, racing: !!live, track: conf.track, bots: conf.bots, players: top.map(p => ({ peer: p.peer, name: str(p.presence.p.nm, 12) || 'Rider', rider: int(p.presence.p.ri, 0, 7), ...xOf(p.peer, p.presence.p), me: p === mine, host: p === H })) };
    if (live && (!race || race.id !== live.id) && !gone[live.id]) begin(live);
    if (race && race.ready) receive(P);
    /* in stanza carico già la pista scelta, così al via partono tutti insieme */
    if (!race && !live && document.body.dataset.s === 'lobby' && g.sel.track !== conf.track) { g.sel.track = conf.track; setTimeout(() => { if (!race && document.body.dataset.s === 'lobby') g.loadAsync(g.sel.track).then(ok => { if (ok && g.st === 'menu') g.grid(true); }, () => { }); }, 30); }
    if (host && live) { const act = P.filter(p => p.presence.in === live.id); if (race == null && !act.length && gone[live.id] && performance.now() - gone[live.id] > 1500) { for (const p of [mine]) if (p.presence.g) rm.presence({ g: null }); } }
    if (!host && mine.presence.g && !(race && race.id === mine.presence.g.id)) rm.presence({ g: null });
    /* l'host pubblica la stanza nell'atrio comune */
    const open = host ? { code: Net.code, host: Net.name, n: top.length, track: conf.track } : null, sig = JSON.stringify([open, Net.room]); if (sig !== lastSig) { lastSig = sig; lob.presence({ open }).catch(() => { }); fire(); }
  }
  const seedOf = id => { let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 || 1; }; // stesso seme per tutti: stessi eventi, casse e pericoli
  function begin(q) {
    const slots = q.slots.filter(s => s && typeof s === 'object').slice(0, 8).map(s => ({ o: typeof s.o === 'string' ? s.o : '', ri: int(s.ri, 0, 7), nm: str(s.nm, 12), av: g.avOk(s.av), bd: g.bdOk(s.bd) })), k = slots.findIndex(s => s.o === me); if (k < 0) return;
    race = { id: q.id, slots }; evs = []; evN = 0; seen = {}; N.on = true; N.off = 0; N.go = N.pronto = false; N.hold = true; hostT = null; g.sel.track = int(q.track, 0, TRACKS.length - 1); N.seed = seedOf(q.id); N.laps = int(q.laps, 0, 9, 0); N.diff = q.diff == null ? -1 : int(q.diff, -1, 2, -1); const R = race, go = ok => { if (race !== R || !rm || ok === false) return; R.ready = true; own(); makeTags(); rm.presence({ in: q.id, s: null, ev: null }).catch(() => { }); }, w = g.start(null, slots, k); w && w.then ? w.then(go) : go();
  }
  function endRace() { if (!race) return; gone[race.id] = performance.now(); race = null; N.on = false; if (tags) tags.forEach(t => t.remove()); tags = null; if (rm) rm.presence({ in: null, s: null, ev: null, go: null, ...(Net.room && Net.room.isHost ? { g: null } : {}) }).catch(() => { }); }
  N.back = () => { endRace(); g.menu(); g.show('lobby'); setTimeout(sync, 1700); sync(); fire(); };
  N.quit = () => { Net.leave(); g.menu(); };
  /* chi guida chi: il mio rider io, gli altri i loro telefoni, bot e scollegati l'host */
  function own() { if (!race || !race.ready) return; const live = new Set(rm.peers().filter(p => p.presence.in === race.id || p.sameTab).map(p => p.peer)), T = performance.now(); let h = ''; for (const p of people()) if (live.has(p.peer) && race.slots.some(s => s.o === p.peer)) { h = p.peer; break; }
    race.drv = h; for (const r of g.riders) { const o = r.own; if (o && live.has(o)) r.away = 0; else if (o && !r.away) r.away = T; const who = o && (live.has(o) || T - r.away < 3500) ? o : h, rem = who !== me; if (r.rem && !rem) { r.net = null; } r.who = who; r.rem = rem; if (!rem && r !== g.me) r.human = false; } }
  const pack = r => [r.i, g.track.paths.indexOf(r.path), +r.s.toFixed(1), +r.x.toFixed(2), +r.h.toFixed(2), +r.v.toFixed(1), +r.th.toFixed(2), r.lap, Math.round(r.prog), (r.air ? 1 : 0) | (r.stun > 0 ? 2 : 0) | (r.shield > 0 ? 4 : 0) | (r.boost > 0 ? 8 : 0) | (r.fall ? 16 : 0) | (r.inv > 0 ? 32 : 0) | G.netFlags(r), r.drift, r.trick ? r.trick.dir : 0, r.tn, +(+r.fin).toFixed(2), +r.vy.toFixed(1), ...G.packX(r)];
  N.ev = e => { if (!race) return; e.n = ++evN; evs.push(e); if (evs.length > 16) evs.shift(); };
  N.frame = now => {
    if (!race || !rm || !race.ready) return; own(); drawTags(); const T = performance.now(); semaforo(T); orologio(T); if (T - sendT < 45) return; sendT = T;
    rm.presence({ in: race.id, s: { q: T | 0, t: +g.wt.toFixed(2), r: g.riders.filter(r => !r.rem).map(pack) }, ev: evs.length ? evs : null }).catch(() => { });
  };
  function receive(P) {
    const T = performance.now(), R = g.riders, K = g.track.paths;
    for (const p of P) {
      if (p.sameTab || p.presence.in !== race.id) continue; const S = p.presence.s, mem = seen[p.peer] || (seen[p.peer] = { q: -1, n: 0 });
      if (S && S.q !== mem.q && Array.isArray(S.r)) { mem.q = S.q; if (p.peer === hostId() && Number.isFinite(S.t) && S.t > 0 && S.t < 3600) hostT = { t: S.t, T }; for (const a of S.r) { if (!Array.isArray(a) || a.length < 21 || !a.every(Number.isFinite)) continue; const r = R[a[0]]; if (!r || !r.rem || r.who !== p.peer || !K[a[1]]) continue; if (!r.net || r.net.tn !== a[12]) { if (r.net && a[15] >= 0) G.netTrick(r, int(a[15], 0, 40), int(a[11], -2, 2)); r.tn = a[12]; } r.net = { T, p: K[a[1]], s: g.clamp(a[2], 0, K[a[1]].len - .01), x: g.clamp(a[3], -26, 26), h: g.clamp(a[4], -20, 60), v: g.clamp(a[5], 0, 140), th: a[6], lap: a[7], prog: a[8], fl: a[9], dr: g.clamp(a[10], -1, 1), tn: a[12], fin: a[13], vy: g.clamp(a[14], -80, 40), gr: a[16], wall: int(a[17], -1, 1, 0), item: a[18], dl: g.clamp(a[19], 0, 3), sec: int(a[20], 0, 99, 0) }; } }
      const E = p.presence.ev; if (Array.isArray(E)) for (const e of E) { if (!e || !(e.n > mem.n)) continue; mem.n = e.n; event(e, p.peer); }
    }
  }
  function event(e, from) {
    const r = R(e.r), K = g.track.paths; function R(i) { return Number.isInteger(i) ? g.riders[i] : null; }
    if (e.k === 'x') { G.removeEnt(e.id); return; }
    if (!r || r.who !== from) return; const p = K[e.p];
    if (['d', 's', 'i', 'l', 'u', 'b'].includes(e.k)) G.remote(e, r, p);
  }
  /* rider remoti: previsione in avanti + correzione morbida */
  N.drive = (r, dt) => {
    const n = r.net; r.stun = Math.max(0, r.stun - dt); r.boost = Math.max(0, r.boost - dt); if (r.trick) { r.trick.t += dt / (r.trick.dur || .56); if (r.trick.t >= 1) r.trick = null; } if (!n) return;
    const age = Math.min(.6, (performance.now() - n.T) / 1000 + .06); let path = n.p, s = n.s + n.v * Math.cos(n.th) * age, x = n.x, h = n.h, M = g.track.main;
    if (path !== M && s > path.len) { s = path.s1 + s - path.len; x += path.x1; h += path.y1; path = M; } if (path === M && s >= M.len) s -= M.len;
    if (r.path !== path) g.switchTo(r, path, s, x, h); let d = s - r.s; if (path === M) d -= Math.round(d / M.len) * M.len;
    if (Math.abs(d) > 30) r.s = s; else r.s += n.v * Math.cos(n.th) * dt + d * (1 - Math.exp(-7 * dt)); if (path === M) r.s = ((r.s % M.len) + M.len) % M.len; else r.s = g.clamp(r.s, 0, path.len);
    if (n.fl & 256) h = Math.max(.6, h + n.vy * age); else if (n.fl & 1) h = Math.max(n.fl & 16 ? -16 : 0, h + n.vy * age - r.gv * .5 * age * age); else if (path.kind !== 'rail' && n.fl & 512 && path.ground) h = path.ground(s, x, g.time); // sull'acqua conta l'onda, uguale per tutti
    r.x = g.damp(r.x, x, 12, dt); r.h = g.damp(r.h, h, 16, dt); r.v = n.v; r.th = g.damp(r.th, n.th, 12, dt); r.vy = n.vy; r.lap = n.lap; r.prog = n.prog + n.v * age; r.drift = n.dr; r.air = !!(n.fl & 1); r.fall = !!(n.fl & 16); if (n.fl & 2) r.stun = Math.max(r.stun, .2); r.shield = n.fl & 4 ? .3 : 0; if (n.fl & 8) r.boost = .15; r.inv = n.fl & 32 ? .5 : 0; if (n.fin > 0) r.fin = n.fin; if (n.fin > 0 && r.lap < g.laps) r.lap = g.laps; G.unpackX(r, n, dt);
  };
  /* nomi sopra la testa */
  const v = new THREE.Vector3();
  function makeTags() { if (tags) tags.forEach(t => t.remove()); tags = g.riders.map(r => { const d = document.createElement('div'); d.className = 'tag'; d.textContent = r.nm; d.hidden = true; document.getElementById('race').prepend(d); return d; }); }
  function drawTags() { if (!tags) return; g.riders.forEach((r, i) => { const d = tags[i]; let ok = r !== g.me && r.nm && g.st !== 'end'; if (ok) { v.copy(r.w).addScaledVector(r.u, 2.3); const q = v.distanceTo(g.cam.position); v.project(g.cam); ok = q < 90 && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1; if (ok) d.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%) scale(${Math.max(.7, 1.15 - q / 130).toFixed(2)})`; } if (d.hidden === !!ok) d.hidden = !ok; }); }
  const css = document.createElement('style'); css.textContent = '.tag{position:absolute;left:0;top:0;padding:1px 9px;background:var(--cream);color:var(--ink);font-weight:600;font-size:14px;white-space:nowrap;pointer-events:none;z-index:-1}'; document.head.append(css);

  (async () => {
    let r = null; try { r = window.claude && claude.use ? await claude.use('room') : null; } catch { }
    if (!r) { Net.status = 'unavailable'; return fire(); }
    lob = r; let s = ''; const dead = () => { Net.status = 'unavailable'; if (rm) stop(); fire(); };
    r.onPeers(() => { const q = JSON.stringify(Net.rooms()); if (q !== s) { s = q; fire(); } }, dead);
    r.onConnection(c => { if (Net.status !== 'unavailable') { Net.status = c || rm ? 'ready' : 'connecting'; fire(); } }, dead);
  })();
  setInterval(() => { if (rm) sync(); }, 1000);
}
