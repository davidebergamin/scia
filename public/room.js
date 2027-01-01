/* Scia: collegamento alle stanze via WebSocket, con le stesse chiamate che net.js già usa
   (peers, presence, onPeers, join...). Si ricollega da solo e mantiene la stessa identità. */
{
  const key = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  function connect(name) {
    let ws, me = '', open = false, dead = false, mine = {}, dirty = false, sent = 0, tm = 0, back = 400, ping = 0, snap = Object.freeze([]), pend = false, peers = new Map(); const subs = new Set(), cons = new Set();
    const mk = (id, p) => Object.freeze({ peer: id, by: null, isMe: id === me, sameTab: id === me, kind: 'viewer', guest: false, presence: Object.freeze(p), updatedAt: Date.now() });
    const changed = () => { snap = Object.freeze([...peers.values()]); if (pend) return; pend = true; setTimeout(() => { pend = false; for (const [f] of [...subs]) f({ peers: snap, joined: [], left: [], updated: [] }); }, 0); };
    const con = c => { open = c; for (const [f] of [...cons]) f(c); };
    const flush = () => { tm = 0; if (!open || !dirty || !me) return; dirty = false; sent = performance.now(); ws.send(JSON.stringify(mine)); };
    const push = () => { dirty = true; if (!tm) tm = setTimeout(flush, Math.max(0, 40 - (performance.now() - sent))); };
    let ok, no; const ready = new Promise((a, b) => { ok = a; no = b; });
    const fail = code => { dead = true; clearInterval(ping); con(false); const e = { code, message: code }; no(e); for (const [, f] of [...subs, ...cons]) f && f(e); };
    function go() {
      if (dead) return; const w = ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${name}?k=${key}`);
      w.onmessage = e => {
        if (w !== ws || e.data === 'pong') return; const m = JSON.parse(e.data);
        if (m.t === 'hi') { me = m.id; back = 400; peers = new Map(m.all.map(([i, p]) => [i, mk(i, p)])); peers.set(me, mk(me, { ...mine })); con(true); push(); changed(); ok(api); }
        else if (m.t === 'p') { if (m.id !== me) { peers.set(m.id, mk(m.id, m.p)); changed(); } } else if (m.t === 'x') { if (m.id !== me && peers.delete(m.id)) changed(); } else if (m.t === 're') push(); else if (m.t === 'r') { if (window.Voce) Voce.rx(m.id, m.d); }
      };
      w.onclose = e => { if (w !== ws || dead) return; con(false); if (e.code === 4001) return fail('limit_reached'); setTimeout(go, back); back = Math.min(4000, back * 1.7); };
    }
    go(); ping = setInterval(() => { if (open && ws.readyState === 1) ws.send('ping'); }, 4000);
    const wake = () => { if (!document.hidden && !dead && ws.readyState > 1) { back = 400; go(); } }; document.addEventListener('visibilitychange', wake);
    const api = {
      name, connected: () => open, peers: () => snap, emit: () => Promise.reject({ code: 'not_permitted' }), on: () => () => { },
      onPeers(f, x) { const q = [f, x]; subs.add(q); changed(); return () => subs.delete(q); }, onConnection(f, x) { const q = [f, x]; cons.add(q); setTimeout(() => f(open), 0); return () => cons.delete(q); },
      async presence(patch) { if (dead) throw { code: 'upstream_error' }; const n = { ...mine, ...patch }; for (const k in n) if (n[k] == null) delete n[k]; if (JSON.stringify(n).length > 5500) throw { code: 'invalid_argument' }; mine = JSON.parse(JSON.stringify(n)); if (me) { peers.set(me, mk(me, { ...mine })); changed(); } push(); },
      relay(to, d) { if (open && me) ws.send(JSON.stringify({ $: 'r', to, d })); },
      async leave() { dead = true; clearInterval(ping); clearTimeout(tm); subs.clear(); cons.clear(); document.removeEventListener('visibilitychange', wake); try { ws.close(1000); } catch { } }
    };
    return { api, ready };
  }
  const lobby = connect('lobby').api;
  /* dati della stanza curati dall'interfaccia (aspetto, pronto, saluti, voti, regole): chiave "x" della presenza, separata da quella di net.js */
  let cur = null, mineX = {}; const X_OK = p => { const x = p && p.presence.x; return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }, xs = new Set();
  window.RoomX = {
    of: id => { const p = cur && cur.peers().find(q => q.peer === id); return p ? X_OK(p) : {}; }, get mine() { return mineX; }, relay: (to, d) => { if (cur) cur.relay(to, d); }, on: f => { xs.add(f); return () => xs.delete(f); },
    set(patch) { mineX = { ...mineX, ...patch }; for (const k in mineX) if (mineX[k] == null) delete mineX[k]; if (cur) cur.presence({ x: mineX }).catch(() => { }); }
  };
  lobby.join = name => { const c = connect(name); return Promise.race([c.ready.then(a => { cur = a; const lv = a.leave; a.leave = () => { if (cur === a) cur = null; return lv(); }; a.onPeers(() => { for (const f of xs) f(); }); const s = window.UI_LOOK ? UI_LOOK() : {}; mineX = { av: s.av, bd: s.bd }; a.presence({ x: mineX }).catch(() => { }); return a; }), new Promise((_, n) => setTimeout(() => { n({ code: 'upstream_error' }); }, 9000))]).catch(e => { c.api.leave(); throw e; }); };
  window.claude = { use: async n => n === 'room' ? lobby : null };
  /* link d'invito: ?s=ABCD porta dritti nella stanza */
  addEventListener('load', () => {
    const cs = document.querySelector('claude-share'), b = cs.querySelector('button'); cs.hidden = false;
    b.onclick = async () => { const url = `${location.origin}/?s=${Net.room.code}`; try { if (navigator.share) return await navigator.share({ title: 'Scia', text: 'Corri con me, stanza ' + Net.room.code, url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); b.textContent = 'Link copiato'; } catch { b.textContent = url.replace(/^https?:\/\//, ''); } setTimeout(() => b.textContent = 'Invita', 2500); };
    const s = (new URLSearchParams(location.search).get('s') || '').toUpperCase(); if (!/^[A-Z]{4}$/.test(s)) return; history.replaceState(null, '', '/'); let done = false;
    const t = setInterval(() => { if (done) return clearInterval(t); if (Net.status === 'ready' && document.getElementById('load').hidden) { done = true; clearInterval(t); Net.enter(); Net.join(s); } }, 200);
  });
}
