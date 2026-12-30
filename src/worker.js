/* Scia: server delle stanze. Una Durable Object per stanza, che inoltra lo stato di ognuno agli altri.
   Usa l'ibernazione dei WebSocket: a stanza ferma non consuma nulla del piano gratuito. */
import { DurableObject } from 'cloudflare:workers';
const NAME = /^[a-z0-9][a-z0-9_.-]{0,47}$/, MAX_MSG = 6000, SILENT = 15000;

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.state = new Map(); this.rate = new Map(); this.swept = 0;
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
    const [client, server] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(server); server.serializeAttachment({ id, at: Date.now() });
    server.send(JSON.stringify({ t: 'hi', id, all: [...this.state].filter(([k]) => k !== id) }));
    return new Response(null, { status: 101, webSocket: client });
  }
  all(msg, not) { for (const w of this.ctx.getWebSockets()) if (w !== not && w.deserializeAttachment()?.id) try { w.send(msg); } catch { } }
  webSocketMessage(ws, msg) {
    const a = ws.deserializeAttachment(); if (!a?.id || typeof msg !== 'string') return; if (msg.length > MAX_MSG) return ws.close(1009, 'troppo grande');
    const now = Date.now(), r = this.rate.get(a.id) || { n: 0, t: now }; if (now - r.t > 1000) { r.n = 0; r.t = now; } this.rate.set(a.id, r); if (++r.n > 60) return;
    let p; try { p = JSON.parse(msg); } catch { return; } if (!p || typeof p !== 'object' || Array.isArray(p)) return;
    this.state.set(a.id, p); r.last = now; this.all(`{"t":"p","id":"${a.id}","p":${JSON.stringify(p)}}`, ws); this.sweep(now);
  }
  sweep(now) { // telefoni spariti senza chiudere
    if (now - this.swept < 4000) return; this.swept = now;
    for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (!a?.id) continue; const seen = Math.max(a.at || 0, this.rate.get(a.id)?.last || 0, +(this.ctx.getWebSocketAutoResponseTimestamp(w) || 0)); if (now - seen > SILENT) { this.gone(w); try { w.close(4002, 'silenzio'); } catch { } } }
  }
  gone(ws) { const a = ws.deserializeAttachment(); if (!a?.id) return; ws.serializeAttachment({ id: '' }); this.state.delete(a.id); this.rate.delete(a.id); this.all(`{"t":"x","id":"${a.id}"}`, ws); }
  webSocketClose(ws) { this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url); if (!u.pathname.startsWith('/ws/')) return env.ASSETS.fetch(req);
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Serve un WebSocket', { status: 426 });
    const o = req.headers.get('Origin'); if (o && new URL(o).host !== u.host) return new Response('Origine non valida', { status: 403 });
    const name = u.pathname.slice(4); if (!NAME.test(name)) return new Response('Nome non valido', { status: 400 });
    return env.ROOMS.get(env.ROOMS.idFromName(name)).fetch(req);
  }
};
