/* Scia: account. Funziona sempre, anche senza rete o senza /api: tutto vive in localStorage e si sincronizza appena può.
   Guida per chi scrive l'interfaccia: API_ACCOUNT.md. I nomi arrivano da altri giocatori: mostrarli SOLO con textContent. */
{
  const KEY = 'scia.acc', LS = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch { } } };
  const b64 = b => { let s = ''; b = new Uint8Array(b); for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, unb = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const rid = n => b64(crypto.getRandomValues(new Uint8Array(n))), copy = o => JSON.parse(JSON.stringify(o)), wait = ms => new Promise(f => setTimeout(f, ms));
  const MSG = { nome_lunghezza: 'Il nome deve avere da 2 a 12 caratteri', nome_vietato: 'Scegli un altro nome', troppe_richieste: 'Troppi tentativi, aspetta un momento', codice: 'Codice non valido o già usato', rete: 'Nessuna connessione, riprova', passkey_presente: 'Questa passkey è già collegata', passkey_sconosciuta: 'Passkey non riconosciuta', annullato: 'Operazione annullata', non_supportata: 'Questo dispositivo non lo supporta', ultimo_accesso: 'Prima crea un codice o una passkey, altrimenti perdi l\u2019account', google_non_attivo: 'Accesso con Google non attivo' };
  class Err extends Error { constructor(code, status = 0, wait = 0) { super(MSG[code] || 'Qualcosa non ha funzionato, riprova'); this.code = code; this.status = status; this.wait = wait; } }

  const emptyS = () => ({ races: 0, wins: 0, podiums: 0, time: 0, km: 0, tricks: 0, combo: 0, online: { races: 0, wins: 0, rate: 0, streak: 0, bestStreak: 0 }, track: '', board: '', secrets: {} });
  const nick = () => { const n = LS.get('scia.nick'); return typeof n === 'string' && [...n.trim()].length >= 2 ? [...n.trim()].slice(0, 12).join('') : 'Rider'; };
  const fresh = () => ({ v: 1, tok: '', user: { id: '', name: nick(), tag: '', av: '', bd: '', set: {}, google: false, passkey: false, code: false, guest: true }, base: { records: {}, stats: emptyS(), history: [] }, q: [], dirty: false, week: null });
  let A = LS.get(KEY); if (!A || A.v !== 1 || !A.user || !A.base) A = fresh(); let view, conf = null, online = false, subs = new Set(), delay = 0, timer = 0, busy = null;
  const store = () => { if (!LS.set(KEY, A)) { A.q = A.q.filter(x => x.k !== 'g'); A.base.history.length = Math.min(A.base.history.length, 20); LS.set(KEY, A); } };
  const fire = () => { for (const f of [...subs]) try { f(Account.user); } catch (e) { console.error(e); } };

  /* ciò che si vede = ultimo stato del server + gare ancora in coda */
  function apply(V, r) {
    const S = V.stats, on = r.mode === 'online', win = r.place === 1 && r.n > 1; S.races++; if (win && !on) S.wins++; if (r.place <= 3 && r.n > 3) S.podiums++; S.time += r.time; S.km += (r.dist || 0) / 1000; S.tricks += r.tricks || 0; S.combo = Math.max(S.combo, r.combo || 0); if (on) { S.online.races++; S.online.rate = S.online.wins / S.online.races; }
    if (r.secrets && r.secrets.length) S.secrets[r.track] = [...new Set([...(S.secrets[r.track] || []), ...r.secrets.map(String)])]; if (!S.track) S.track = r.track; if (!S.board && r.bd) S.board = r.bd;
    if (r.mode !== 'week') { const o = V.records[r.track] || (V.records[r.track] = { t: null, lap: null }); if (r.full !== false && (o.t == null || r.time < o.t)) o.t = r.time; if (r.best && (o.lap == null || r.best < o.lap)) o.lap = r.best; }
    V.history.unshift({ id: r.cid, at: r.at, track: r.track, mode: r.mode, time: r.time, best: r.best, place: r.place, n: r.n, bd: r.bd, players: r.players.map(p => ({ name: p.name, t: p.time || null, bot: p.bot ? 1 : 0 })), winner: r.players[0] ? r.players[0].name : '', confirmed: !on, pending: true }); if (V.history.length > 100) V.history.length = 100;
  }
  const build = () => { view = copy(A.base); for (const x of A.q) if (x.k === 'r') apply(view, x); };
  function take(j) { if (j.user) { const mine = A.user; A.user = j.user; if (A.dirty) Object.assign(A.user, { name: mine.name, av: mine.av, bd: mine.bd, set: mine.set }); } if (j.token) A.tok = j.token; if (j.stats) A.base = { records: j.records, stats: j.stats, history: j.history }; build(); store(); fire(); }

  /* ---------- rete ---------- */
  async function call(path, data, ms = 12000) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms); let r, j;
    try { r = await fetch('/api' + path, { method: data ? 'POST' : 'GET', signal: c.signal, credentials: 'same-origin', cache: 'no-store', headers: { ...(data ? { 'content-type': 'application/json' } : {}), ...(A.tok ? { authorization: 'Bearer ' + A.tok } : {}) }, body: data ? JSON.stringify(data) : undefined }); if (!/json/.test(r.headers.get('content-type') || '')) throw 0; j = await r.json(); } catch { online = false; throw new Err('rete'); } finally { clearTimeout(t); }
    if (r.status >= 500) { online = false; throw new Err('rete', r.status); } online = true; if (!j.ok && j.error) throw new Err(j.error, r.status, j.attendi || 0); return j;
  }
  let ens = null; /* crea l'account ospite solo quando serve davvero */
  const ensure = () => ens || (ens = (async () => {
    if (A.user.id) return true; if (!A.tok) { A.tok = rid(32); store(); } const u = A.user, p = { token: A.tok, name: u.name, av: u.av, bd: u.bd, set: u.set };
    let j; try { j = await call('/guest', p); } catch (e) { if (!/^(nome|avatar|board|impostazioni)/.test(e.code)) throw e; j = await call('/guest', { token: A.tok }); A.dirty = false; } take(j); return true;
  })().finally(() => { ens = null; }));
  const lost = () => { A.tok = ''; A.user = { ...A.user, id: '', google: false, passkey: false, code: false, guest: true }; store(); }; // sessione chiusa altrove: si riparte da ospite, i dati locali restano
  function kick(ms = 0) { clearTimeout(timer); timer = setTimeout(() => flush().catch(() => { }), ms); }
  const flush = () => busy || (busy = (async () => {
    const run = async () => {
      const other = LS.get(KEY); if (other && other.tok && other.tok !== A.tok && !A.q.length) { A = other; build(); fire(); } // un'altra scheda ha cambiato account
      if (!A.q.length && !A.dirty) return; await ensure();
      if (A.dirty) { const s = JSON.stringify([A.user.name, A.user.av, A.user.bd, A.user.set]); try { const j = await call('/profile', { name: A.user.name, av: A.user.av, bd: A.user.bd, set: A.user.set }); if (JSON.stringify([A.user.name, A.user.av, A.user.bd, A.user.set]) === s) { A.dirty = false; A.user = j.user; } } catch (e) { if (e.status === 400 || e.status === 413) A.dirty = false; else throw e; } store(); fire(); }
      let sent = 0; while (A.q.length) {
        const x = A.q[0]; let out = { ok: false };
        try {
          if (x.k === 'g') await call('/ghost', { track: x.track, time: x.time, data: x.data });
          else {
            if (x.mode === 'online' && !x.ticket && x.room && x.race && Date.now() - x.at < 7e6) try { x.ticket = (await call('/ticket', { room: x.room, race: x.race })).ticket; store(); } catch (e) { if (e.code === 'rete' || e.status === 429 || e.status === 401) throw e; }
            const { k, at, room, race, full, ...b } = x; b.ago = Math.max(0, (Date.now() - at) / 1000); if (!b.ticket) delete b.ticket; out = await call('/result', b); sent++;
          }
        } catch (e) { if (e.code === 'rete' || e.status === 429 || e.status === 401) throw e; out = { ok: false, error: e.code }; if (x.k === 'r') sent++; }
        A.q = A.q.filter(y => y !== x); store(); const w = waits.get(x.cid); if (w) { waits.delete(x.cid); w(out); }
      }
      if (sent) take(await call('/me')); delay = 0;
    };
    try { await (navigator.locks ? navigator.locks.request('scia-acc', run) : run()); }
    catch (e) { if (e.status === 401) { lost(); delay = 1000; } else delay = Math.max(e.wait * 1000 || 0, Math.min(3e5, (delay || 2500) * 2)); kick(delay); throw e; } finally { busy = null; }
  })());
  const waits = new Map();
  addEventListener('online', () => { delay = 0; kick(300); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && (A.q.length || A.dirty)) kick(500); });

  /* ---------- fantasmi: 10 campioni al secondo, interi in differenza, gzip ---------- */
  const CH = 6, K = [1, 10, 50, 50, 100, 1], gz = async (b, T) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(T)).arrayBuffer());
  async function pack(f) { // f: array piatto [p,s,x,h,th,fl, ...]
    const n = f.length / CH | 0, out = [1, n & 255, n >> 8]; for (let c = 0; c < CH; c++) { let a = 0; for (let i = 0; i < n; i++) { const v = Math.round((+f[i * CH + c] || 0) * K[c]), d = v - a; a = v; let z = d < 0 ? -d * 2 - 1 : d * 2; while (z > 127) { out.push(z % 128 | 128); z = Math.floor(z / 128); } out.push(z); } } return b64(await gz(new Uint8Array(out), new CompressionStream('gzip')));
  }
  async function unpack(s) {
    const rd = new Blob([unb(s)]).stream().pipeThrough(new DecompressionStream('gzip')).getReader(), parts = []; let len = 0; for (; ;) { const { done, value } = await rd.read(); if (done) break; len += value.length; if (len > 4e5) { rd.cancel(); throw 0; } parts.push(value); }
    const b = new Uint8Array(len); let o = 0; for (const p of parts) { b.set(p, o); o += p.length; } if (b[0] !== 1) throw 0; const n = b[1] | b[2] << 8, f = new Float32Array(n * CH); o = 3; if (!n || n > 18000) throw 0;
    for (let c = 0; c < CH; c++) { let a = 0; for (let i = 0; i < n; i++) { let z = 0, m = 1, q; do { if (o >= len || m > 2 ** 35) throw 0; q = b[o++]; z += (q & 127) * m; m *= 128; } while (q > 127); a += z % 2 ? -(z + 1) / 2 : z / 2; f[i * CH + c] = a / K[c]; } } return f;
  }
  const ghostObj = (g, f) => ({ time: g.t, name: g.name, tag: g.tag, av: g.av, bd: g.bd, n: f.length / CH, at(t, o) { // riempie o senza creare oggetti
    const n = f.length / CH, q = Math.max(0, Math.min(n - 1, t * 10)), i = q | 0, j = Math.min(n - 1, i + 1), a = i * CH, b = j * CH; let k = q - i; if (f[a] !== f[b] || Math.abs(f[b + 1] - f[a + 1]) > 40) k = 0; o.p = f[a]; o.s = f[a + 1] + (f[b + 1] - f[a + 1]) * k; o.x = f[a + 2] + (f[b + 2] - f[a + 2]) * k; o.h = f[a + 3] + (f[b + 3] - f[a + 3]) * k; o.th = f[a + 4] + (f[b + 4] - f[a + 4]) * k; o.fl = f[a + 5]; o.end = q >= n - 1; return o; } });
  let rec = [], recN = 0;
  const recorder = { start() { rec = []; recN = 0; }, tick(time, r, p) { while (recN * .1 <= time && recN < 6000) { rec.push(p | 0, r.s, r.x, r.h, r.th, (r.air ? 1 : 0) | (r.boost > 0 ? 8 : 0) | (r.drift ? 64 : 0)); recN++; } }, frames: () => rec };

  /* ---------- accessi ---------- */
  async function login(path, data) { if (A.q.length || A.dirty) await flush().catch(() => { }); const j = await call(path, data); A.dirty = false; LS.set('scia.nick', j.user.name); if (j.user.id !== A.user.id) for (const k of keys()) LS.del(k); take(j); return { merged: !!j.merged, user: A.user, code: j.code }; }
  const keys = () => { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('scia.g.')) o.push(k); } } catch { } return o; };
  let gsi = null; const loadG = () => gsi || (gsi = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = () => { gsi = null; s.remove(); no(new Err('rete')); }; document.head.append(s); }));
  const pkErr = e => e instanceof Err ? e : new Err(e && e.name === 'InvalidStateError' ? 'passkey_presente' : e && (e.name === 'NotAllowedError' || e.name === 'AbortError') ? 'annullato' : 'non_supportata');
  const wipe = () => { clearTimeout(timer); for (const k of keys()) LS.del(k); A = fresh(); build(); store(); fire(); };

  const Account = window.Account = {
    get user() { return A.user; }, get online() { return online; }, get pending() { return A.q.length; }, get can() { return { google: !!(conf && conf.google), passkey: !!(conf && conf.passkey && window.PublicKeyCredential), code: !!conf }; },
    ready: null, onChange(f) { subs.add(f); return () => subs.delete(f); }, ensure: () => ensure().catch(() => false),
    async save(p) {
      const o = copy(A.user), u = A.user; if (p.name != null) { const s = String(p.name).normalize('NFC').replace(/[^\p{L}\p{N} _.\-!?]/gu, '').replace(/\s+/g, ' ').trim(), n = [...s].length; if (n < 2 || n > 12) throw new Err('nome_lunghezza', 400); u.name = s; } if (p.av != null) u.av = String(p.av); if (p.bd != null) u.bd = String(p.bd); if (p.set) u.set = { ...u.set, ...p.set };
      A.dirty = true; store(); fire(); if (p.name == null) { kick(900); return u; }
      try { await ensure(); const j = await call('/profile', { name: u.name }); A.user.tag = j.user.tag; LS.set('scia.nick', u.name); } catch (e) { if (e.status === 400) { A.user.name = o.name; store(); fire(); throw e; } LS.set('scia.nick', u.name); } kick(900); return A.user;
    },
    result(r) {
      const N = window.Net, on = r.mode === 'online', x = { k: 'r', cid: rid(12), at: Date.now(), track: r.track, mode: r.mode || 'solo', time: +(+r.time).toFixed(3), best: r.best ? +(+r.best).toFixed(3) : null, place: r.place, n: r.n, bd: r.bd || A.user.bd || '', dist: Math.round(r.dist || 0), tricks: r.tricks | 0, combo: Math.round(r.combo || 0), secrets: (r.secrets || []).map(String).slice(0, 16), players: (r.players || []).slice(0, 8).map(p => ({ name: String(p.name || 'Rider').slice(0, 24), peer: p.peer || '', bot: !!p.bot, time: p.time > 0 ? +(+p.time).toFixed(3) : null })) };
      if (x.mode === 'week') x.week = r.week || (A.week && A.week.week); if (on) { x.room = String(r.room || (N && N.room && N.room.code) || ''); let id = r.race; if (!id) try { id = N.debug().race; } catch { } x.race = String(id || ''); }
      /* giri scelti in stanza: il tempo di gara fa record solo coi giri predefiniti */
      const G = window.__g, std = (G && G.track && G.track.def.id === x.track && G.track.def.laps) || 3; x.laps = (r.laps || (G && G.laps) || std) | 0; x.full = x.laps === std; if (x.best && x.best * x.laps > x.time + .05) x.best = null; // un giro migliore più lento della media è un errore di misura
      /* chi non ha mai aperto il garage corre con l'aspetto predefinito: lo salvo, così in classifica si vede */
      if (!A.user.av && G && G.me && /^[\w-]{1,40}$/.test(G.me.av || '')) { A.user.av = G.me.av; if (!A.user.bd && x.mode !== 'week') A.user.bd = x.bd; A.dirty = true; }
      /* online il mio posto è quello che risulta dall'ordine d'arrivo, che può assestarsi dopo il traguardo */
      if (on) { let mine = ''; try { mine = N.debug().me; } catch { } const i = mine ? x.players.findIndex(p => p.peer === mine) : -1; if (i >= 0) x.place = i + 1; }
      const p = view.records[x.track] || {}, wk = x.mode === 'week', out = { rec: !wk && x.full && (p.t == null || x.time < p.t), recLap: !wk && !!x.best && (p.lap == null || x.best < p.lap), prev: p.t ?? null, prevLap: p.lap ?? null };
      out.sync = new Promise(f => waits.set(x.cid, f)); A.q.push(x); if (A.q.length > 120) A.q.shift(); apply(view, x); store(); fire(); kick(); return out;
    },
    records: () => view.records, history: (n = 100) => view.history.slice(0, n), stats: () => view.stats,
    async board(track) { const j = await call(track === 'week' ? '/board/week' : '/board/' + encodeURIComponent(track)); return j; },
    async week() { if (A.week && A.week.end > Date.now()) return A.week; try { const j = await call('/week'); delete j.ok; A.week = j; store(); return j; } catch { return null; } },
    rec: recorder,
    async saveGhost(track, { time, frames }) {
      if (!window.CompressionStream || !frames || frames.length < 60) return false; const data = await pack(frames); if (data.length > 30720) return false; time = +(+time).toFixed(3); const old = LS.get('scia.g.' + track); if (!old || time < old.t) LS.set('scia.g.' + track, { t: time, data });
      const r = view.records[track]; if (!r || Math.abs(r.t - time) > .0015) return false; A.q = A.q.filter(x => !(x.k === 'g' && x.track === track)); A.q.push({ k: 'g', track, time, data }); store(); kick(200); return true;
    },
    async ghost(track, w = 'mio') {
      const u = A.user, l = w === 'mio' && LS.get('scia.g.' + track); try { if (l) return ghostObj({ t: l.t, name: u.name, tag: u.tag, av: u.av, bd: u.bd }, await unpack(l.data)); if (w === 'mio' && !u.id) return null; const g = (await call(`/ghost/${encodeURIComponent(track)}/${w}`)).ghost; if (!g) return null; const f = await unpack(g.data); if (w === 'mio') LS.set('scia.g.' + track, { t: g.t, data: g.data }); return ghostObj(g, f); } catch { return null; }
    },
    /* Google: disegna il pulsante ufficiale dentro el; false se non configurato */
    async google(el, { onDone, onError, ...opt } = {}) {
      await Account.ready; if (!conf || !conf.google || !el) return false;
      const setup = async () => {
        const { nonce } = await call('/google/nonce'); await loadG(); google.accounts.id.initialize({ client_id: conf.google, nonce, auto_select: false, callback: async r => { try { const o = await login('/google', { credential: r.credential }); onDone && onDone(o); } catch (e) { onError && onError(e); if (el.isConnected) setup().catch(() => { }); } } });
        el.replaceChildren(); google.accounts.id.renderButton(el, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'it', ...opt });
        setTimeout(() => { if (el.isConnected && !A.user.google) setup().catch(() => { }); }, 5e5); // la sfida scade dopo 10 minuti
      }; try { await setup(); return true; } catch (e) { onError && onError(e); return false; }
    },
    async unlinkGoogle() { take(await call('/google/unlink', {})); },
    async code() { await ensure(); const j = await call('/code', {}); A.user.code = true; store(); return j.code; },
    useCode: s => login('/code/use', { code: String(s) }),
    async passkeyAdd() {
      try { if (!window.PublicKeyCredential) throw new Err('non_supportata'); await ensure(); const o = await call('/passkey/new', {}), c = await navigator.credentials.create({ publicKey: { challenge: unb(o.challenge), rp: { id: o.rpId, name: 'Scia' }, user: { id: unb(o.user.id), name: o.user.name, displayName: o.user.name }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }], authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'required' }, attestation: 'none', timeout: 9e4, excludeCredentials: o.exclude.map(id => ({ type: 'public-key', id: unb(id) })) } }), r = c.response; if (!r.getPublicKey || !r.getAuthenticatorData || !r.getPublicKey()) throw new Err('non_supportata');
        take(await call('/passkey/save', { id: b64(c.rawId), client: b64(r.clientDataJSON), auth: b64(r.getAuthenticatorData()), key: b64(r.getPublicKey()) })); return A.user; } catch (e) { throw pkErr(e); }
    },
    async passkeyLogin() {
      try { if (!window.PublicKeyCredential) throw new Err('non_supportata'); const o = await call('/passkey/challenge'), c = await navigator.credentials.get({ publicKey: { challenge: unb(o.challenge), rpId: o.rpId, userVerification: 'required', timeout: 9e4 } }), r = c.response;
        return await login('/passkey/login', { id: b64(c.rawId), client: b64(r.clientDataJSON), auth: b64(r.authenticatorData), sig: b64(r.signature) }); } catch (e) { throw pkErr(e); }
    },
    async logout(all) { if (A.q.length) await flush().catch(() => { }); if (all) return void await call('/logout/all', {}); await call('/logout', {}); wipe(); },
    async remove() { if (A.user.id) await call('/delete', { conferma: 'ELIMINA' }); wipe(); },
    async exportData() { const j = A.user.id ? await call('/export') : { user: A.user, ...view }; return new Blob([JSON.stringify(j, null, 1)], { type: 'application/json' }); },
    flush
  };
  build();
  Account.ready = Promise.race([wait(2500), (async () => {
    try { const c = await call('/config', null, 6000); conf = { google: c.google, passkey: c.passkey }; A.week = c.week; const j = await call('/me'); if (j.user) take(j); else if (A.user.id) { lost(); if (A.q.length) kick(100); } else store(); if (A.q.length || A.dirty) kick(100); } catch { if (A.q.length || A.dirty) { delay = 5000; kick(delay); } } fire();
  })()]).then(() => A.user);
  /* chi entra nell'online ha bisogno dell'account prima di aprire la stanza */
  new MutationObserver(() => { if (document.body.dataset.s === 'lobby') Account.ensure(); }).observe(document.body, { attributes: true, attributeFilter: ['data-s'] });
}
