/* Scia: server delle stanze. Una Durable Object per stanza, che inoltra lo stato di ognuno agli altri.
   Usa l'ibernazione dei WebSocket: a stanza ferma non consuma nulla del piano gratuito. */
import { DurableObject } from 'cloudflare:workers';
import { api, wsUser } from './account.js';
const NAME = /^[a-z0-9][a-z0-9_.-]{0,47}$/, MAX_MSG = 6000, SILENT = 15000, MAX_VOCE = 14000;

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.state = new Map(); this.rate = new Map(); this.swept = 0; this.races = null;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    if (ctx.getWebSockets().length) this.all('{"t":"re"}'); // risveglio: richiedo lo stato a chi c'è
  }
  async fetch(req) {
    const u = new URL(req.url), cap = u.pathname === '/ws/lobby' ? 400 : 8, live = this.ctx.getWebSockets();
    const key = u.searchParams.get('k') || ''; if (key.length < 16 || key.length > 64) return new Response('chiave', { status: 400 });
    const dig = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))), id = [...dig.slice(0, 8)].map(b => b.toString(16).padStart(2, '0')).join('');
    const old = live.filter(w => w.deserializeAttachment()?.id === id);
    if (live.length - old.length >= cap) { const p = new WebSocketPair(); p[1].accept(); p[1].close(4001, 'piena'); return new Response(null, { status: 101, webSocket: p[0] }); }
    for (const w of old) { w.serializeAttachment({ id: '' }); try { w.close(4000, 'sostituita'); } catch { } }
    const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); server.serializeAttachment({ id, at: Date.now(), uid: req.headers.get('x-scia-uid') || '' });
    server.send(JSON.stringify({ t: 'hi', id, all: [...this.state].filter(([k]) => k !== id) }));
    return new Response(null, { status: 101, webSocket: client });
  }
  all(msg, not) { for (const w of this.ctx.getWebSockets()) if (w !== not && w.deserializeAttachment()?.id) try { w.send(msg); } catch { } }
  webSocketMessage(ws, msg) {
    const a = ws.deserializeAttachment(); if (!a?.id || typeof msg !== 'string') return; const voce = msg.startsWith('{"$":"r"'); if (msg.length > (voce ? MAX_VOCE : MAX_MSG)) return ws.close(1009, 'troppo grande');
    const now = Date.now(), r = this.rate.get(a.id) || { n: 0, t: now }; if (now - r.t > 1000) { r.n = 0; r.t = now; } this.rate.set(a.id, r); if (++r.n > 60) return;
    let p; try { p = JSON.parse(msg); } catch { return; } if (!p || typeof p !== 'object' || Array.isArray(p)) return;
    /* aggancio della chat vocale: va solo al destinatario, non si conserva */ if (voce) { if (typeof p.to !== 'string' || !p.d || typeof p.d !== 'object') return; for (const w of this.ctx.getWebSockets()) if (w.deserializeAttachment()?.id === p.to) { try { w.send(JSON.stringify({ t: 'r', id: a.id, d: p.d })); } catch { } } return; }
    this.state.set(a.id, p); r.last = now; if (p.g) this.begin(a.id, p.g, now); this.all(`{"t":"p","id":"${a.id}","p":${JSON.stringify(p)}}`, ws); this.sweep(now);
  }
  /* Registro delle gare per i risultati online: chi c'era davvero (account dietro ogni telefono) e quando è partita.
     Vale solo se il via arriva dall'host, cioè chi è nella stanza da più tempo, con la stessa regola di net.js. */
  begin(from, g, now) {
    if (typeof g !== 'object' || typeof g.id !== 'string' || !/^[a-z0-9]{4,16}$/.test(g.id) || !Array.isArray(g.slots) || g.slots.length < 1 || g.slots.length > 8 || this.last === g.id) return;
    const t = p => p.p && Number.isFinite(+p.p.t) ? +p.p.t : 0, H = [...this.state].filter(([, p]) => p.p).sort((a, b) => t(a[1]) - t(b[1]) || (a[0] < b[0] ? -1 : 1))[0]; if (!H || H[0] !== from) return;
    this.last = g.id; const all = this.ctx.storage.kv.get('races') || {}; if (all[g.id]) return; for (const k in all) if (now - all[k].at > 72e5) delete all[k];
    const uid = {}; for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a?.id) uid[a.id] = a.uid || ''; }
    const who = {}; for (const s of g.slots) if (s && typeof s.o === 'string' && s.o in uid) who[s.o] = uid[s.o]; const ids = Object.keys(all); if (ids.length > 40) delete all[ids[0]];
    all[g.id] = { at: now, n: g.slots.length, who }; this.ctx.storage.kv.put('races', all);
  }
  raceOf(id) { const all = this.ctx.storage.kv.get('races') || {}; return Object.hasOwn(all, id) ? all[id] : null; } // chiamate interne dal worker (RPC), non raggiungibili da fuori
  sysKey() { let k = this.ctx.storage.kv.get('key'); if (!k) this.ctx.storage.kv.put('key', k = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join('')); return k; }
  sweep(now) { // telefoni spariti senza chiudere
    if (now - this.swept < 4000) return; this.swept = now;
    for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (!a?.id) continue; const seen = Math.max(a.at || 0, this.rate.get(a.id)?.last || 0, +(this.ctx.getWebSocketAutoResponseTimestamp(w) || 0)); if (now - seen > SILENT) { this.gone(w); try { w.close(4002, 'silenzio'); } catch { } } }
  }
  gone(ws) { const a = ws.deserializeAttachment(); if (!a?.id) return; ws.serializeAttachment({ id: '' }); this.state.delete(a.id); this.rate.delete(a.id); this.all(`{"t":"x","id":"${a.id}"}`, ws); }
  webSocketClose(ws) { this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }
}
export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url); if (u.pathname.startsWith('/api/')) return api(req, env, ctx); if (!u.pathname.startsWith('/ws/')) return env.ASSETS.fetch(req);
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Serve un WebSocket', { status: 426 });
    const o = req.headers.get('Origin'); if (o && o !== u.origin) return new Response('Origine non valida', { status: 403 });
    const name = u.pathname.slice(4); if (!NAME.test(name)) return new Response('Nome non valido', { status: 400 });
    const h = new Headers(req.headers); h.delete('x-scia-uid'); h.delete('cookie'); if (name !== 'lobby') { const id = await wsUser(req, env); if (id) h.set('x-scia-uid', id); }
    return env.ROOMS.get(env.ROOMS.idFromName(name)).fetch(new Request(req, { headers: h }));
  }
};
