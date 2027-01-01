var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
import { DurableObject } from "cloudflare:workers";

// src/account.js
import SCHEMA from "./55a9469855ed143be352f4bbcfd5d4ee02c6ad70-schema.sql";

// src/tracks.js
var DEF = { lap: 25, laps: 3 };
var TRACKS = {
  baia: { lap: 41.6, laps: 3 },
  giungla: { lap: 45.9, laps: 3 },
  lunapark: { lap: 41.5, laps: 3 },
  miniera: { lap: 41.2, laps: 3 },
  castello: { lap: 49.3, laps: 3 },
  neon: { lap: 47.6, laps: 3 },
  ghiaccio: { lap: 62.5, laps: 2 },
  cosmo: { lap: 53, laps: 3 },
  egitto: { lap: 48.9, laps: 3 },
  fantasia: { lap: 46.8, laps: 3 },
  inferno: { lap: 47.2, laps: 3 },
  paradiso: { lap: 48.2, laps: 3 }
};
var WEEK_TRACKS = Object.keys(TRACKS);
var MODS = [
  { id: "purezza", name: "Purezza", desc: "Niente oggetti: conta solo la guida" },
  { id: "lunare", name: "Gravit\xE0 lunare", desc: "Salti lunghissimi, atterraggi da calcolare" },
  { id: "nebbia", name: "Nebbione", desc: "Si vede poco: vince chi conosce la pista" },
  { id: "folle", name: "Rivali folli", desc: "I rivali corrono al massimo" },
  { id: "acrobata", name: "Acrobata", desc: "I trick caricano il doppio" },
  { id: "vento", name: "Vento forte", desc: "Raffiche laterali a tempo" }
];

// src/account.js
var DAY = 864e5;
var HOUR = 36e5;
var enc = new TextEncoder();
var dec = new TextDecoder();
var b64u = /* @__PURE__ */ __name((b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), "b64u");
var unb = /* @__PURE__ */ __name((s) => {
  if (typeof s !== "string" || s.length > 8e3 || !/^[\w-]+$/.test(s)) throw new Bad("base64");
  try {
    return Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  } catch {
    throw new Bad("base64");
  }
}, "unb");
var hex = /* @__PURE__ */ __name((b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""), "hex");
var sha = /* @__PURE__ */ __name(async (s) => crypto.subtle.digest("SHA-256", typeof s === "string" ? enc.encode(s) : s), "sha");
var shah = /* @__PURE__ */ __name(async (s) => hex(await sha(s)), "shah");
var rnd = /* @__PURE__ */ __name((n) => crypto.getRandomValues(new Uint8Array(n)), "rnd");
var Bad = class extends Error {
  static {
    __name(this, "Bad");
  }
  constructor(code, status = 400, extra) {
    super(code);
    this.code = code;
    this.status = status;
    this.extra = extra;
  }
};
var HEAD = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "same-origin", "content-security-policy": "default-src 'none'; frame-ancestors 'none'", "cross-origin-resource-policy": "same-origin" };
var json = /* @__PURE__ */ __name((o, status = 200, h) => new Response(JSON.stringify(o), { status, headers: { ...HEAD, ...h } }), "json");
var obj = /* @__PURE__ */ __name((v) => v && typeof v === "object" && !Array.isArray(v), "obj");
var num = /* @__PURE__ */ __name((v, a, b, code) => {
  if (typeof v !== "number" || !Number.isFinite(v) || v < a || v > b) throw new Bad(code);
  return v;
}, "num");
var int = /* @__PURE__ */ __name((v, a, b, code) => {
  if (!Number.isInteger(v) || v < a || v > b) throw new Bad(code);
  return v;
}, "int");
var AV = /^[A-Za-z0-9_-]{0,40}$/;
var BD = /^[A-Za-z0-9_-]{0,24}$/;
var ID = /^[a-z0-9_-]{1,24}$/;
var TOK = /^[A-Za-z0-9_-]{43}$/;
var clean = /* @__PURE__ */ __name((s) => typeof s === "string" ? s.normalize("NFC").replace(/[^\p{L}\p{N} _.\-!?]/gu, "").replace(/\s+/g, " ").trim() : "", "clean");
var R = "cazz,merda,stronz,vaffancul,fancul,puttan,zoccola,bastard,coglion,minchi,frocio,froci,ricchion,negro,negra,pompino,bocchin,sborr,porcodio,diocan,dioporc,porcamadonna,madonnaputt,mongoloid,hitler,nazist,mussolini,fuck,shit,bitch,nigger,nigga,faggot,whore,asshole,dickhead,motherf,pussy,stupr,pedofil,jihad".split(",").map((x) => new RegExp(x.replace(/(.)\1*/g, (m, c) => c + `{${m.length},}`)));
var W = new Set("troia,troie,cunt,rapist,culo,figa,fica,cazzo,dio,gesu,madonna,fag,dick,cock,sex,sesso,porn,porno,rape,nazi,slut,anal,ano,tette,kkk,retard,down,duce,ss".split(","));
var LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "!": "i" };
function rude(s) {
  const p = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[0134578!]/g, (c) => LEET[c]), w = p.split(/[^a-z]+/), j = p.replace(/[^a-z]/g, "");
  return R.some((x) => x.test(j)) || w.some((x) => W.has(x)) || w.every((x) => x.length < 2) && W.has(j);
}
__name(rude, "rude");
var name = /* @__PURE__ */ __name((v) => {
  const s = clean(v), n = [...s].length;
  if (n < 2 || n > 12) throw new Bad("nome_lunghezza");
  if (rude(s)) throw new Bad("nome_vietato");
  return s;
}, "name");
var nick = /* @__PURE__ */ __name((v) => {
  const s = [...clean(v)].slice(0, 12).join("");
  return !s || rude(s) ? "Rider" : s;
}, "nick");
var cfgOf = /* @__PURE__ */ __name((v) => {
  if (!obj(v)) throw new Bad("impostazioni");
  const s = JSON.stringify(v);
  if (enc.encode(s).length > 2048) throw new Bad("impostazioni_grandi");
  return s;
}, "cfgOf");
async function body(req, max = 8192) {
  if (!/^application\/json\b/i.test(req.headers.get("content-type") || "")) throw new Bad("tipo", 415);
  if (+(req.headers.get("content-length") || 0) > max) throw new Bad("troppo_grande", 413);
  const parts = [];
  let n = 0;
  if (req.body) for await (const c of req.body) {
    n += c.length;
    if (n > max) throw new Bad("troppo_grande", 413);
    parts.push(c);
  }
  const u = new Uint8Array(n);
  let o = 0;
  for (const p of parts) {
    u.set(p, o);
    o += p.length;
  }
  let j;
  try {
    j = JSON.parse(dec.decode(u));
  } catch {
    throw new Bad("json");
  }
  if (!obj(j)) throw new Bad("json");
  return j;
}
__name(body, "body");
var boot = null;
var keyP = null;
var rawKey = null;
var init = /* @__PURE__ */ __name((env) => boot || (boot = (async () => {
  try {
    if (await env.DB.prepare("SELECT v FROM meta WHERE k='schema'").first("v") === "2") return;
  } catch {
  }
  const old = await env.DB.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'records'").first("sql");
  if (old && /t INTEGER NOT NULL/.test(old)) await env.DB.batch(["ALTER TABLE records RENAME TO records_v1", "DROP INDEX IF EXISTS records_t", "DROP INDEX IF EXISTS records_u", "CREATE TABLE records (track TEXT NOT NULL, uid TEXT NOT NULL, t INTEGER, lap INTEGER, bd TEXT, at INTEGER NOT NULL, PRIMARY KEY (track, uid)) WITHOUT ROWID", "INSERT INTO records (track, uid, t, lap, bd, at) SELECT track, uid, t, lap, bd, at FROM records_v1", "DROP TABLE records_v1"].map((s) => env.DB.prepare(s)));
  const st = SCHEMA.replace(/^--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean);
  await env.DB.batch([...st, "INSERT OR REPLACE INTO meta (k, v) VALUES ('schema', '2')"].map((s) => env.DB.prepare(s)));
})().catch((e) => {
  boot = null;
  throw e;
})), "init");
var keyOf = /* @__PURE__ */ __name((env) => keyP || (keyP = (async () => {
  rawKey = env.RACE_KEY || await env.ROOMS.get(env.ROOMS.idFromName("!sys")).sysKey();
  return crypto.subtle.importKey("raw", enc.encode(rawKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
})().catch((e) => {
  keyP = null;
  throw e;
})), "keyOf");
var mac = /* @__PURE__ */ __name(async (env, s) => b64u(await crypto.subtle.sign("HMAC", await keyOf(env), enc.encode(s))), "mac");
var macOk = /* @__PURE__ */ __name(async (env, s, m) => {
  try {
    return await crypto.subtle.verify("HMAC", await keyOf(env), unb(m), enc.encode(s));
  } catch {
    return false;
  }
}, "macOk");
var mem = /* @__PURE__ */ new Map();
function lim(k, max, ms) {
  const now = Date.now();
  if (mem.size > 5e3) {
    for (const [q, v2] of mem) if (v2.x < now || mem.size > 9e3) mem.delete(q);
  }
  let v = mem.get(k);
  if (!v || v.x < now) mem.set(k, v = { n: 0, x: now + ms });
  if (++v.n > max) throw new Bad("troppe_richieste", 429, { attendi: Math.ceil((v.x - now) / 1e3) });
}
__name(lim, "lim");
async function limDb(C, k, max, ms) {
  const now = Date.now(), key = (await shah((await keyOf(C.env), rawKey) + k)).slice(0, 32);
  const r = await C.env.DB.prepare("INSERT INTO rl (k, n, exp) VALUES (?1, 1, ?2) ON CONFLICT (k) DO UPDATE SET n = CASE WHEN exp < ?3 THEN 1 ELSE n + 1 END, exp = CASE WHEN exp < ?3 THEN ?2 ELSE exp END RETURNING n, exp").bind(key, now + ms, now).first();
  if (r.n > max) throw new Bad("troppe_richieste", 429, { attendi: Math.ceil((r.exp - now) / 1e3) });
}
__name(limDb, "limDb");
var once = /* @__PURE__ */ __name(async (C, k, ms) => {
  const r = await C.env.DB.prepare("INSERT OR IGNORE INTO used (k, exp) VALUES (?, ?)").bind(await shah(k), Date.now() + ms).run();
  if (!r.meta.changes) throw new Bad("gia_usato", 409);
}, "once");
async function nonce(env, kind) {
  const s = Date.now().toString(36) + "." + b64u(rnd(16));
  return s + "." + await mac(env, kind + "|" + s);
}
__name(nonce, "nonce");
async function nonceOk(env, kind, v) {
  if (typeof v !== "string" || v.length > 120) return false;
  const i = v.lastIndexOf("."), s = v.slice(0, i), at = parseInt(s, 36);
  return i > 0 && Date.now() - at < 6e5 && at <= Date.now() + 5e3 && macOk(env, kind + "|" + s, v.slice(i + 1));
}
__name(nonceOk, "nonceOk");
var cname = /* @__PURE__ */ __name((C) => C.u.protocol === "https:" ? "__Host-scia" : "scia", "cname");
var cookie = /* @__PURE__ */ __name((C, tok) => ({ "set-cookie": `${cname(C)}=${tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${tok ? 3456e4 : 0}${C.u.protocol === "https:" ? "; Secure" : ""}` }), "cookie");
var cookieTok = /* @__PURE__ */ __name((req, n) => {
  for (const p of (req.headers.get("cookie") || "").split(";")) {
    const [k, ...v] = p.trim().split("=");
    if (k === n && TOK.test(v.join("="))) return v.join("=");
  }
  return "";
}, "cookieTok");
var find = /* @__PURE__ */ __name(async (env, tok) => {
  if (!tok) return null;
  const th = await shah(tok), r = await env.DB.prepare("SELECT s.th, s.lastfin, s.uid AS suid, u.* FROM sessions s JOIN users u ON u.uid = s.uid WHERE s.th = ?").bind(th).first();
  return r && { ...r, tok };
}, "find");
async function who(C) {
  const h = (C.req.headers.get("authorization") || "").match(/^Bearer ([\w-]{43})$/)?.[1], c = cookieTok(C.req, cname(C));
  let me = await find(C.env, h);
  if (!me && c && c !== h) me = await find(C.env, c);
  if (me) {
    lim("u" + me.uid, 240, 6e4);
    if (me.tok !== c) C.set = cookie(C, me.tok);
    const now = Date.now();
    if (now - me.seen > DAY) await C.env.DB.prepare("UPDATE users SET seen = ? WHERE uid = ?").bind(now, me.uid).run();
  }
  return me;
}
__name(who, "who");
var need = /* @__PURE__ */ __name(async (C) => {
  const m = await who(C);
  if (!m) throw new Bad("accesso", 401);
  return m;
}, "need");
async function wsUser(req, env) {
  try {
    if (!env.DB) return "";
    await init(env);
    const u = new URL(req.url);
    return (await find(env, cookieTok(req, u.protocol === "https:" ? "__Host-scia" : "scia")))?.uid || "";
  } catch {
    return "";
  }
}
__name(wsUser, "wsUser");
var TAGS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var tag = /* @__PURE__ */ __name(() => [...rnd(4)].map((b) => TAGS[b & 31]).join(""), "tag");
var mkUser = /* @__PURE__ */ __name((C, uid, d, gsub) => {
  const now = Date.now();
  return [C.env.DB.prepare("INSERT INTO users (uid, name, tag, av, bd, cfg, gsub, made, seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(uid, d.name, tag(), d.av, d.bd, d.cfg, gsub || null, now, now), C.env.DB.prepare("INSERT INTO stats (uid) VALUES (?)").bind(uid)];
}, "mkUser");
var mkSess = /* @__PURE__ */ __name((C, th, uid) => C.env.DB.prepare("INSERT INTO sessions (th, uid, made) VALUES (?, ?, ?)").bind(th, uid, Date.now()), "mkSess");
var profile = /* @__PURE__ */ __name((b) => ({ name: b.name == null ? "Rider" : name(b.name), av: b.av == null ? "" : AV.test(b.av) && typeof b.av === "string" ? b.av : bad("avatar"), bd: b.bd == null ? "" : typeof b.bd === "string" && BD.test(b.bd) ? b.bd : bad("board"), cfg: b.set == null ? "{}" : cfgOf(b.set) }), "profile");
var bad = /* @__PURE__ */ __name((c) => {
  throw new Bad(c);
}, "bad");
async function pub(C, m) {
  const pk = await C.env.DB.prepare("SELECT COUNT(*) AS n FROM passkeys WHERE uid = ?").bind(m.uid).first("n");
  return { id: m.uid, name: m.name, tag: m.tag, av: m.av, bd: m.bd, set: JSON.parse(m.cfg || "{}"), google: !!m.gsub, passkey: pk > 0, code: !!m.code, guest: !m.gsub && !pk };
}
__name(pub, "pub");
async function enter(C, uid, me) {
  const tok = b64u(rnd(32)), st = [];
  if (me && me.uid !== uid) {
    const pk = await C.env.DB.prepare("SELECT 1 AS x FROM passkeys WHERE uid = ? LIMIT 1").bind(me.uid).first();
    if (!me.gsub && !pk) st.push(...merge(C, me.uid, uid));
  }
  if (me) st.push(C.env.DB.prepare("DELETE FROM sessions WHERE th = ?").bind(me.th));
  st.push(mkSess(C, await shah(tok), uid));
  await C.env.DB.batch(st);
  top.clear();
  C.set = cookie(C, tok);
  return { tok, unito: st.length > 2 };
}
__name(enter, "enter");
function merge(C, a, b) {
  const q = /* @__PURE__ */ __name((s) => C.env.DB.prepare(s).bind(a, b), "q");
  return [
    q("INSERT INTO records (track, uid, t, lap, bd, at) SELECT track, ?2, t, lap, bd, at FROM records WHERE uid = ?1 ON CONFLICT (track, uid) DO UPDATE SET bd = CASE WHEN t IS NULL OR excluded.t < t THEN excluded.bd ELSE bd END, at = CASE WHEN t IS NULL OR excluded.t < t THEN excluded.at ELSE at END, t = MIN(COALESCE(t, excluded.t), COALESCE(excluded.t, t)), lap = MIN(COALESCE(lap, excluded.lap), COALESCE(excluded.lap, lap))"),
    q("INSERT INTO weekly (week, uid, t, at) SELECT week, ?2, t, at FROM weekly WHERE uid = ?1 ON CONFLICT (week, uid) DO UPDATE SET t = MIN(t, excluded.t)"),
    q("INSERT INTO ghosts (track, uid, t, data, at) SELECT track, ?2, t, data, at FROM ghosts WHERE uid = ?1 ON CONFLICT (track, uid) DO UPDATE SET data = excluded.data, at = excluded.at, t = excluded.t WHERE excluded.t < t"),
    q("INSERT INTO stats (uid, races, wins, pod, ms, dist, tricks, combo, orac, owin, streak) SELECT ?2, races, wins, pod, ms, dist, tricks, combo, orac, owin, streak FROM stats WHERE uid = ?1 ON CONFLICT (uid) DO UPDATE SET races = races + excluded.races, wins = wins + excluded.wins, pod = pod + excluded.pod, ms = ms + excluded.ms, dist = dist + excluded.dist, tricks = tricks + excluded.tricks, combo = MAX(combo, excluded.combo), orac = orac + excluded.orac, owin = owin + excluded.owin, streak = MAX(streak, excluded.streak)"),
    q("INSERT INTO plays (uid, k, id, n) SELECT ?2, k, id, n FROM plays WHERE uid = ?1 ON CONFLICT (uid, k, id) DO UPDATE SET n = n + excluded.n"),
    q("INSERT OR IGNORE INTO secrets (uid, track, sid) SELECT ?2, track, sid FROM secrets WHERE uid = ?1"),
    q("UPDATE OR IGNORE results SET uid = ?2 WHERE uid = ?1"),
    q("UPDATE OR IGNORE reports SET uid = ?2 WHERE uid = ?1"),
    q("UPDATE sessions SET uid = ?2 WHERE uid = ?1"),
    ...wipe(C, a)
  ];
}
__name(merge, "merge");
var wipe = /* @__PURE__ */ __name((C, uid) => ["records", "weekly", "ghosts", "stats", "plays", "secrets", "results", "reports", "passkeys", "sessions", "users"].map((t) => C.env.DB.prepare(`DELETE FROM ${t} WHERE uid = ?`).bind(uid)), "wipe");
var jwks = null;
async function gkey(C, kid) {
  if (C.local && C.env.TEST_JWKS) return JSON.parse(C.env.TEST_JWKS).keys.find((k) => k.kid === kid);
  const now = Date.now();
  if (!jwks || jwks.x < now || !jwks.k.some((k) => k.kid === kid) && now - jwks.at > 6e4) {
    const r = await fetch("https://www.googleapis.com/oauth2/v3/certs");
    if (!r.ok) throw new Bad("google_non_raggiungibile", 503);
    const age = +(/max-age=(\d+)/.exec(r.headers.get("cache-control") || "")?.[1] || 3600);
    jwks = { k: (await r.json()).keys, at: now, x: now + Math.min(age, 86400) * 1e3 };
  }
  return jwks.k.find((k) => k.kid === kid);
}
__name(gkey, "gkey");
async function gcheck(C, cred) {
  const no = /* @__PURE__ */ __name((w) => {
    throw new Bad("google_" + w, 401);
  }, "no");
  if (typeof cred !== "string" || cred.length > 4096) no("formato");
  const p = cred.split(".");
  if (p.length !== 3) no("formato");
  let h, c, sig;
  try {
    h = JSON.parse(dec.decode(unb(p[0])));
    c = JSON.parse(dec.decode(unb(p[1])));
    sig = unb(p[2]);
  } catch {
    no("formato");
  }
  if (!obj(h) || !obj(c)) no("formato");
  if (h.alg !== "RS256" || typeof h.kid !== "string") no("firma");
  const jwk = await gkey(C, h.kid);
  if (!jwk || jwk.kty !== "RSA") no("firma");
  const k = await crypto.subtle.importKey("jwk", { kty: "RSA", n: jwk.n, e: jwk.e }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  if (!await crypto.subtle.verify("RSASSA-PKCS1-v1_5", k, sig, enc.encode(p[0] + "." + p[1]))) no("firma");
  const now = Date.now() / 1e3;
  if (c.iss !== "https://accounts.google.com" && c.iss !== "accounts.google.com") no("emittente");
  if (c.aud !== C.env.GOOGLE_CLIENT_ID) no("destinatario");
  if (typeof c.exp !== "number" || c.exp < now - 30 || typeof c.iat === "number" && c.iat > now + 300) no("scaduto");
  if (typeof c.sub !== "string" || !/^\d{1,64}$/.test(c.sub)) no("formato");
  if (!await nonceOk(C.env, "g", c.nonce)) no("nonce");
  await once(C, "g|" + c.nonce, 12e5);
  return shah("google:" + c.sub);
}
__name(gcheck, "gcheck");
var same = /* @__PURE__ */ __name((a, b) => {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return !d;
}, "same");
function der2raw(s) {
  const out = new Uint8Array(64);
  let i = 2;
  if (s[0] !== 48 || s[1] !== s.length - 2) bad("firma");
  for (let k = 0; k < 2; k++) {
    if (s[i] !== 2) bad("firma");
    let n = s[i + 1], o = i + 2;
    i = o + n;
    if (i > s.length) bad("firma");
    while (n > 32 && s[o] === 0) {
      o++;
      n--;
    }
    if (n > 32 || n < 1) bad("firma");
    out.set(s.subarray(o, o + n), k * 32 + 32 - n);
  }
  if (i !== s.length) bad("firma");
  return out;
}
__name(der2raw, "der2raw");
async function wa(C, b, type, kind) {
  const cd = unb(b.client), ad = unb(b.auth);
  let c;
  try {
    c = JSON.parse(dec.decode(cd));
  } catch {
    bad("passkey");
  }
  if (!obj(c) || c.type !== type || c.origin !== C.u.origin || c.crossOrigin === true) throw new Bad("passkey_origine", 401);
  let ch;
  try {
    ch = dec.decode(unb(c.challenge));
  } catch {
    bad("passkey");
  }
  if (!await nonceOk(C.env, kind, ch)) throw new Bad("passkey_scaduta", 401);
  if (ad.length < 37 || !same(ad.subarray(0, 32), new Uint8Array(await sha(C.u.hostname))) || (ad[32] & 5) !== 5) throw new Bad("passkey", 401);
  return { cd, ad, ch, cnt: new DataView(ad.buffer, ad.byteOffset).getUint32(33) };
}
__name(wa, "wa");
var seenT = /* @__PURE__ */ new Map();
async function trackOf(C, id) {
  if (typeof id !== "string" || !ID.test(id)) throw new Bad("pista");
  if (Object.hasOwn(TRACKS, id)) return { ...DEF, ...TRACKS[id] };
  if (!seenT.has(id)) {
    if (seenT.size > 200) seenT.clear();
    let ok = false;
    try {
      const r = await C.env.ASSETS.fetch(new Request(`${C.u.origin}/maps/${id}.js`, { method: "HEAD" }));
      ok = r.ok && /javascript/.test(r.headers.get("content-type") || "");
    } catch {
    }
    seenT.set(id, ok);
  }
  if (!seenT.get(id)) throw new Bad("pista");
  return DEF;
}
__name(trackOf, "trackOf");
function isoWeek(ms) {
  const d = new Date(ms), t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y = t.getUTCFullYear();
  return `${y}-W${String(Math.ceil(((t - Date.UTC(y, 0, 1)) / DAY + 1) / 7)).padStart(2, "0")}`;
}
__name(isoWeek, "isoWeek");
function weekOf(ms) {
  const id = isoWeek(ms);
  let h = 2166136261;
  for (const c of "scia" + id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519);
  h = (h ^ h >>> 13) >>> 0;
  const d = new Date(ms), mon = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - ((d.getUTCDay() || 7) - 1)), i = Math.floor(mon / (7 * DAY));
  const m = MODS[(i + Math.floor(i / 24)) % MODS.length];
  return { week: id, track: WEEK_TRACKS[i % WEEK_TRACKS.length], mod: m.id, modName: m.name, modDesc: m.desc, bi: h & 255, end: mon + 7 * DAY };
}
__name(weekOf, "weekOf");
var top = /* @__PURE__ */ new Map();
var S = /* @__PURE__ */ __name((v) => v == null ? null : v / 1e3, "S");
async function board(C, me, tab, col, key) {
  const now = Date.now(), D = C.env.DB, f = `SELECT r.uid, r.t, ${tab === "records" ? "r.lap" : "NULL AS lap"}, u.name, u.tag, u.av, ${tab === "records" ? "COALESCE(NULLIF(r.bd, ''), u.bd)" : "u.bd"} AS bd FROM ${tab} r JOIN users u ON u.uid = r.uid WHERE r.${col} = ?1`;
  const row = /* @__PURE__ */ __name((r, i) => ({ pos: i, name: r.name, tag: r.tag, av: r.av, bd: r.bd, t: S(r.t), lap: S(r.lap), me: !!me && r.uid === me.uid }), "row");
  let c = top.get(tab + key);
  if (!c || c.x < now) {
    if (top.size > 60) top.clear();
    c = { x: now + 1e4, r: (await D.prepare(f + " AND r.t IS NOT NULL ORDER BY r.t, r.uid LIMIT 50").bind(key).all()).results };
    top.set(tab + key, c);
  }
  const out = { top: c.r.map((r, i) => row(r, i + 1)), me: null, near: [] };
  if (!me) return out;
  const m = await D.prepare(f + " AND r.t IS NOT NULL AND r.uid = ?2").bind(key, me.uid).first();
  if (!m) return out;
  const [a, up, dn] = await D.batch([D.prepare(`SELECT COUNT(*) AS n FROM (SELECT 1 FROM ${tab} WHERE ${col} = ?1 AND (t < ?2 OR (t = ?2 AND uid < ?3)) LIMIT 5000)`).bind(key, m.t, me.uid), D.prepare(f + " AND (r.t < ?2 OR (r.t = ?2 AND r.uid < ?3)) ORDER BY r.t DESC, r.uid DESC LIMIT 3").bind(key, m.t, me.uid), D.prepare(f + " AND (r.t > ?2 OR (r.t = ?2 AND r.uid > ?3)) ORDER BY r.t, r.uid LIMIT 3").bind(key, m.t, me.uid)]);
  const pos = a.results[0].n + 1;
  out.me = { pos, oltre: pos > 5e3, t: S(m.t), lap: S(m.lap) };
  out.near = [...up.results.reverse(), m, ...dn.results].map((r, i) => row(r, pos - up.results.length + i));
  return out;
}
__name(board, "board");
async function ticketOk(C, tk, me) {
  if (typeof tk !== "string" || tk.length > 900) throw new Bad("biglietto", 403);
  const [p, m, z] = tk.split(".");
  if (!p || !m || z != null || !await macOk(C.env, "t|" + p, m)) throw new Bad("biglietto", 403);
  let t;
  try {
    t = JSON.parse(dec.decode(unb(p)));
  } catch {
    throw new Bad("biglietto", 403);
  }
  if (t.u !== me.uid) throw new Bad("biglietto", 403);
  return t;
}
__name(ticketOk, "ticketOk");
async function result(C) {
  const me = await need(C), b = await body(C.req), now = Date.now();
  lim("r" + me.uid, 30, 6e4);
  const cid = typeof b.cid === "string" && /^[\w-]{8,40}$/.test(b.cid) ? b.cid : bad("cid"), T = await trackOf(C, b.track), mode = ["solo", "online", "cup", "week"].includes(b.mode) ? b.mode : bad("modo");
  const t = Math.round(num(b.time, 1, 1800, "tempo") * 1e3), lap = b.best == null || b.best === 0 ? null : Math.round(num(b.best, 1, 1800, "giro") * 1e3), n = int(b.n, 1, 8, "n"), place = int(b.place, 1, n, "posto"), ago = b.ago == null ? 0 : num(b.ago, 0, 30 * 86400, "ago"), fin = Math.round(now - ago * 1e3);
  const laps = b.laps == null ? T.laps : int(b.laps, 1, 9, "giri"), full = laps === T.laps;
  if (t < T.lap * laps * 1e3 - 5 || lap != null && (lap < T.lap * 1e3 || lap * laps > t + 50)) throw new Bad("impossibile", 422);
  const bd = b.bd == null ? me.bd : typeof b.bd === "string" && BD.test(b.bd) ? b.bd : bad("board"), dist = Math.round(Math.min(b.dist == null ? 0 : num(b.dist, 0, 1e6, "dist"), t / 1e3 * 140)), tricks = b.tricks == null ? 0 : int(b.tricks, 0, 2e3, "trick"), combo = b.combo == null ? 0 : Math.round(num(b.combo, 0, 1e6, "combo"));
  const sec = b.secrets == null ? [] : Array.isArray(b.secrets) && b.secrets.length <= 16 ? [...new Set(b.secrets.map((x) => /^[\w-]{1,16}$/.test(String(x)) ? String(x) : bad("segreti")))] : bad("segreti");
  if (b.players != null && (!Array.isArray(b.players) || b.players.length > 8)) bad("giocatori");
  const pl = (b.players || []).map((p) => {
    if (!obj(p)) bad("giocatori");
    const peer = p.peer == null || p.peer === "" ? "" : typeof p.peer === "string" && /^[0-9a-f]{16}$/.test(p.peer) ? p.peer : bad("giocatori");
    return { name: nick(p.name), peer, t: p.time == null || p.time === 0 ? null : Math.round(num(p.time, 0, 1800, "giocatori") * 1e3) / 1e3, bot: p.bot === true || mode === "online" && !peer };
  });
  let wk = null;
  if (mode === "week") {
    wk = weekOf(fin - t);
    if (!full) bad("giri");
    if (b.week !== wk.week || b.track !== wk.track) throw new Bad("settimana");
  }
  const D = C.env.DB, dup = await D.prepare("SELECT conf FROM results WHERE uid = ? AND cid = ?").bind(me.uid, cid).first();
  if (dup) return json({ ok: true, dup: true, conf: !!dup.conf });
  let tk = null;
  if (mode === "online" && b.ticket != null) {
    tk = await ticketOk(C, b.ticket, me);
    const ord = pl.map((p) => p.peer), hum = ord.filter(Boolean);
    if (pl.length !== n || n !== tk.n || ord[place - 1] !== tk.me || new Set(hum).size !== hum.length || hum.some((p) => !tk.who.includes(p))) throw new Bad("ordine");
    if (fin < tk.at + t - 3e3) throw new Bad("troppo_presto", 422);
    if (now - tk.at > 72e5) throw new Bad("biglietto_scaduto", 403);
    if (await D.prepare("SELECT 1 AS x FROM reports WHERE rid = ? AND uid = ?").bind(tk.rid, me.uid).first()) throw new Bad("gia_usato", 409);
  }
  const clk = await D.prepare("UPDATE sessions SET lastfin = ?1 WHERE th = ?2 AND lastfin <= ?3").bind(fin, me.th, fin - t + 3e3).run();
  if (!clk.meta.changes) throw new Bad("sovrapposta", 409);
  const old = await D.prepare("SELECT t, lap FROM records WHERE track = ? AND uid = ?").bind(b.track, me.uid).first(), better = full && (!old || old.t == null || t < old.t), win = place === 1 && n > 1 ? 1 : 0, on = mode === "online" ? 1 : 0, q = /* @__PURE__ */ __name((s, ...v) => D.prepare(s).bind(...v), "q");
  const st = [
    q("INSERT INTO results (uid, cid, at, track, mode, t, lap, place, n, bd, pl, rid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", me.uid, cid, fin, b.track, mode, t, lap, place, n, bd, JSON.stringify(pl.map((p) => ({ name: p.name, t: p.t, ...p.bot ? { bot: 1 } : {} }))), tk ? tk.rid : null),
    q("UPDATE stats SET races = races + 1, wins = wins + ?2, pod = pod + ?3, ms = ms + ?4, dist = dist + ?5, tricks = tricks + ?6, combo = MAX(combo, ?7), orac = orac + ?8 WHERE uid = ?1", me.uid, on ? 0 : win, place <= 3 && n > 3 ? 1 : 0, t, dist, tricks, combo, on),
    q("INSERT INTO plays (uid, k, id, n) VALUES (?1, 't', ?2, 1) ON CONFLICT (uid, k, id) DO UPDATE SET n = n + 1", me.uid, b.track)
  ];
  if (mode !== "week") {
    if (better || lap != null && (!old || old.lap == null || lap < old.lap)) st.push(q("INSERT INTO records (track, uid, t, lap, bd, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT (track, uid) DO UPDATE SET bd = CASE WHEN t IS NULL OR excluded.t < t THEN excluded.bd ELSE bd END, at = CASE WHEN t IS NULL OR excluded.t < t THEN excluded.at ELSE at END, t = MIN(COALESCE(t, excluded.t), COALESCE(excluded.t, t)), lap = MIN(COALESCE(lap, excluded.lap), COALESCE(excluded.lap, lap))", b.track, me.uid, full ? t : null, lap, bd, fin));
  } else st.push(q("INSERT INTO weekly (week, uid, t, at) VALUES (?, ?, ?, ?) ON CONFLICT (week, uid) DO UPDATE SET t = excluded.t, at = excluded.at WHERE excluded.t < t", wk.week, me.uid, t, fin));
  if (bd) st.push(q("INSERT INTO plays (uid, k, id, n) SELECT ?1, 'b', ?2, 1 WHERE (SELECT COUNT(*) FROM plays WHERE uid = ?1 AND k = 'b') < 40 ON CONFLICT (uid, k, id) DO UPDATE SET n = n + 1", me.uid, bd));
  for (const s of sec) st.push(q("INSERT OR IGNORE INTO secrets (uid, track, sid) SELECT ?1, ?2, ?3 WHERE (SELECT COUNT(*) FROM secrets WHERE uid = ?1 AND track = ?2) < 32", me.uid, b.track, s));
  if (tk) st.push(q("INSERT INTO reports (rid, uid, peer, track, ord, at) VALUES (?, ?, ?, ?, ?, ?)", tk.rid, me.uid, tk.me, b.track, JSON.stringify(pl.map((p) => p.peer)), now));
  st.push(q("DELETE FROM results WHERE uid = ?1 AND at < (SELECT at FROM results WHERE uid = ?1 ORDER BY at DESC LIMIT 1 OFFSET 99)", me.uid));
  try {
    await D.batch(st);
  } catch (e) {
    await D.prepare("UPDATE sessions SET lastfin = ? WHERE th = ? AND lastfin = ?").bind(me.lastfin, me.th, fin).run();
    if (/UNIQUE/.test(e.message)) return json({ ok: true, dup: true, conf: false });
    throw e;
  }
  const rec = mode !== "week" && better;
  if (rec) top.delete("records" + b.track);
  if (wk) top.delete("weekly" + wk.week);
  const conf = tk ? await confirm(C, tk.rid, me.uid) : false;
  if (Math.random() < 0.01) C.ctx.waitUntil(sweep(C));
  return json({ ok: true, rec, recLap: mode !== "week" && lap != null && (!old || old.lap == null || lap < old.lap), conf });
}
__name(result, "result");
async function confirm(C, rid, mine) {
  const D = C.env.DB, R2 = (await D.prepare("SELECT uid, peer, track, ord FROM reports WHERE rid = ?").bind(rid).all()).results.map((r) => ({ ...r, ord: JSON.parse(r.ord) })), st = [];
  if (R2.length < 2) return false;
  let ok = false;
  const sup = /* @__PURE__ */ __name((p, i, tr, not) => R2.filter((r) => r.uid !== not && r.track === tr && r.ord[i] === p).length, "sup");
  for (const r of R2) {
    const i = r.ord.indexOf(r.peer), s = sup(r.peer, i, r.track, r.uid);
    if (!s || R2.some((o) => o !== r && o.ord.indexOf(o.peer) === i && sup(o.peer, i, o.track, o.uid) >= s)) continue;
    if (r.uid === mine) ok = true;
    st.push(D.prepare("UPDATE stats SET owin = owin + (SELECT COUNT(*) FROM results WHERE uid = ?1 AND rid = ?2 AND conf = 0 AND place = 1) WHERE uid = ?1").bind(r.uid, rid), D.prepare("UPDATE results SET conf = 1 WHERE uid = ? AND rid = ? AND conf = 0").bind(r.uid, rid));
  }
  if (st.length) await D.batch(st);
  return ok;
}
__name(confirm, "confirm");
var sweep = /* @__PURE__ */ __name((C) => {
  const n = Date.now();
  return C.env.DB.batch([C.env.DB.prepare("DELETE FROM used WHERE exp < ?").bind(n), C.env.DB.prepare("DELETE FROM rl WHERE exp < ?").bind(n), C.env.DB.prepare("DELETE FROM reports WHERE at < ?").bind(n - DAY), C.env.DB.prepare("DELETE FROM weekly WHERE at < ?").bind(n - 60 * DAY)]).catch(() => {
  });
}, "sweep");
var histRow = /* @__PURE__ */ __name((r) => ({ id: r.cid, at: r.at, track: r.track, mode: r.mode, time: S(r.t), best: S(r.lap), place: r.place, n: r.n, bd: r.bd, players: JSON.parse(r.pl), winner: JSON.parse(r.pl)[0]?.name || "", confirmed: r.mode === "online" ? !!r.conf : true }), "histRow");
async function state(C, me) {
  const D = C.env.DB, q = /* @__PURE__ */ __name((s2) => D.prepare(s2).bind(me.uid), "q"), [rec, s, pl, sec, h] = (await D.batch([q("SELECT track, t, lap FROM records WHERE uid = ?"), q("SELECT * FROM stats WHERE uid = ?"), q("SELECT k, id, n FROM plays WHERE uid = ? ORDER BY n DESC"), q("SELECT track, COUNT(*) AS n, GROUP_CONCAT(sid) AS ids FROM secrets WHERE uid = ? GROUP BY track"), q("SELECT * FROM results WHERE uid = ? ORDER BY at DESC LIMIT 100")])).map((x) => x.results);
  const z = s[0] || {}, hist = h.map(histRow);
  let cur = 0, best = 0, run = 0, go = true;
  for (const r of hist) if (r.mode === "online") {
    const w = r.place === 1;
    if (w && !r.confirmed) continue;
    if (w) {
      run++;
      best = Math.max(best, run);
      if (go) cur = run;
    } else {
      run = 0;
      go = false;
    }
  }
  if (best > (z.streak || 0)) await D.prepare("UPDATE stats SET streak = MAX(streak, ?) WHERE uid = ?").bind(best, me.uid).run();
  return {
    user: await pub(C, me),
    records: Object.fromEntries(rec.map((r) => [r.track, { t: S(r.t), lap: S(r.lap) }])),
    history: hist,
    stats: { races: z.races || 0, wins: z.wins || 0, podiums: z.pod || 0, time: S(z.ms || 0), km: (z.dist || 0) / 1e3, tricks: z.tricks || 0, combo: z.combo || 0, online: { races: z.orac || 0, wins: z.owin || 0, rate: z.orac ? z.owin / z.orac : 0, streak: cur, bestStreak: Math.max(best, z.streak || 0) }, track: pl.find((p) => p.k === "t")?.id || "", board: pl.find((p) => p.k === "b")?.id || "", secrets: Object.fromEntries(sec.map((x) => [x.track, x.ids.split(",")])) }
  };
}
__name(state, "state");
var CODE = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
var mkCode = /* @__PURE__ */ __name(() => {
  let s = "";
  while (s.length < 12) for (const b of rnd(24)) if (b < 248 && s.length < 12) s += CODE[b % 31];
  return s;
}, "mkCode");
var codeH = /* @__PURE__ */ __name((c) => shah("codice:" + c), "codeH");
var pretty = /* @__PURE__ */ __name((c) => c.match(/.{4}/g).join("-"), "pretty");
var routes = {
  "GET /config": /* @__PURE__ */ __name(async (C) => json({ ok: true, google: C.env.GOOGLE_CLIENT_ID || null, passkey: true, week: weekOf(Date.now()), now: Date.now() }), "GET /config"),
  "GET /me": /* @__PURE__ */ __name(async (C) => {
    const m = await who(C);
    return json(m ? { ok: true, ...await state(C, m) } : { ok: true, user: null });
  }, "GET /me"),
  "POST /guest": /* @__PURE__ */ __name(async (C) => {
    const b = await body(C.req), m = await who(C);
    if (m) return json({ ok: true, ...await state(C, m) });
    if (typeof b.token !== "string" || !TOK.test(b.token)) bad("token");
    const d = profile(b);
    const x = await find(C.env, b.token);
    if (x) {
      C.set = cookie(C, b.token);
      return json({ ok: true, ...await state(C, x) });
    }
    await limDb(C, "new|" + C.ip, 20, HOUR);
    const uid = hex(rnd(8));
    try {
      await C.env.DB.batch([...mkUser(C, uid, d), mkSess(C, await shah(b.token), uid)]);
    } catch (e) {
      if (!/UNIQUE/.test(e.message)) throw e;
    }
    C.set = cookie(C, b.token);
    return json({ ok: true, ...await state(C, await find(C.env, b.token)) });
  }, "POST /guest"),
  "POST /profile": /* @__PURE__ */ __name(async (C) => {
    const m = await need(C), b = await body(C.req);
    lim("p" + m.uid, 20, 6e4);
    const d = profile({ name: b.name ?? m.name, av: b.av ?? m.av, bd: b.bd ?? m.bd, set: b.set ?? JSON.parse(m.cfg) });
    await C.env.DB.prepare("UPDATE users SET name = ?, av = ?, bd = ?, cfg = ? WHERE uid = ?").bind(d.name, d.av, d.bd, d.cfg, m.uid).run();
    top.clear();
    return json({ ok: true, user: await pub(C, { ...m, ...d }) });
  }, "POST /profile"),
  "POST /result": result,
  "POST /ticket": /* @__PURE__ */ __name(async (C) => {
    const m = await need(C), b = await body(C.req);
    lim("t" + m.uid, 20, 6e4);
    if (typeof b.room !== "string" || !/^[A-Z]{4}$/.test(b.room) || typeof b.race !== "string" || !/^[a-z0-9]{4,16}$/.test(b.race)) bad("gara");
    const r = await C.env.ROOMS.get(C.env.ROOMS.idFromName("scia-" + b.room.toLowerCase())).raceOf(b.race), mine = r && Object.keys(r.who).find((p2) => r.who[p2] === m.uid);
    if (!mine) throw new Bad("gara_sconosciuta", 404);
    const p = b64u(enc.encode(JSON.stringify({ rid: `${b.room}:${b.race}:${r.at}`, at: r.at, n: r.n, me: mine, who: Object.keys(r.who), u: m.uid })));
    return json({ ok: true, ticket: p + "." + await mac(C.env, "t|" + p), me: mine });
  }, "POST /ticket"),
  "GET /week": /* @__PURE__ */ __name(async (C) => json({ ok: true, ...weekOf(Date.now()) }), "GET /week"),
  "GET /google/nonce": /* @__PURE__ */ __name(async (C) => json({ ok: true, nonce: await nonce(C.env, "g") }), "GET /google/nonce"),
  "POST /google": /* @__PURE__ */ __name(async (C) => {
    if (!C.env.GOOGLE_CLIENT_ID) throw new Bad("google_non_attivo", 404);
    lim("g" + C.ip, 20, 6e5);
    const b = await body(C.req), g = await gcheck(C, b.credential), D = C.env.DB;
    for (let i = 0; ; i++) {
      const me = await who(C), have = await D.prepare("SELECT uid FROM users WHERE gsub = ?").bind(g).first("uid");
      let tok, unito = false;
      if (have) {
        if (me && me.uid === have) tok = me.tok;
        else ({ tok, unito } = await enter(C, have, me));
      } else try {
        if (me && !me.gsub) {
          await D.prepare("UPDATE users SET gsub = ? WHERE uid = ? AND gsub IS NULL").bind(g, me.uid).run();
          tok = me.tok;
        } else {
          await limDb(C, "new|" + C.ip, 20, HOUR);
          const uid = hex(rnd(8));
          await D.batch(mkUser(C, uid, profile({}), g));
          ({ tok } = await enter(C, uid, null));
          if (me) await D.prepare("DELETE FROM sessions WHERE th = ?").bind(me.th).run();
        }
      } catch (e) {
        if (/UNIQUE/.test(e.message) && i < 2) continue;
        throw e;
      }
      return json({ ok: true, token: tok, merged: unito, ...await state(C, await find(C.env, tok)) });
    }
  }, "POST /google"),
  "POST /google/unlink": /* @__PURE__ */ __name(async (C) => {
    const m = await need(C);
    if ((await pub(C, { ...m, gsub: null })).guest && !m.code) throw new Bad("ultimo_accesso", 409);
    await C.env.DB.prepare("UPDATE users SET gsub = NULL WHERE uid = ?").bind(m.uid).run();
    return json({ ok: true, user: await pub(C, { ...m, gsub: null }) });
  }, "POST /google/unlink"),
  "POST /code": /* @__PURE__ */ __name(async (C) => {
    const m = await need(C);
    await limDb(C, "code|" + m.uid, 10, HOUR);
    const c = mkCode();
    await C.env.DB.prepare("UPDATE users SET code = ? WHERE uid = ?").bind(await codeH(c), m.uid).run();
    return json({ ok: true, code: pretty(c) });
  }, "POST /code"),
  "POST /code/use": /* @__PURE__ */ __name(async (C) => {
    const b = await body(C.req), c = typeof b.code === "string" && b.code.length < 40 ? b.code.toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
    await limDb(C, "use|" + C.ip, 8, 6e5);
    if (!/^[A-HJKMNP-Z2-9]{12}$/.test(c)) throw new Bad("codice", 404);
    const nu = mkCode(), uid = await C.env.DB.prepare("UPDATE users SET code = ? WHERE code = ? RETURNING uid").bind(await codeH(nu), await codeH(c)).first("uid");
    if (!uid) throw new Bad("codice", 404);
    const me = await who(C), r = me && me.uid === uid ? { tok: me.tok, unito: false } : await enter(C, uid, me);
    return json({ ok: true, token: r.tok, merged: r.unito, code: pretty(nu), ...await state(C, await find(C.env, r.tok)) });
  }, "POST /code/use"),
  "POST /passkey/new": /* @__PURE__ */ __name(async (C) => {
    const m = await need(C);
    lim("k" + m.uid, 10, 6e5);
    const ids = (await C.env.DB.prepare("SELECT cid FROM passkeys WHERE uid = ?").bind(m.uid).all()).results.map((r) => r.cid);
    return json({ ok: true, challenge: b64u(enc.encode(await nonce(C.env, "k|" + m.uid))), rpId: C.u.hostname, user: { id: b64u(enc.encode(m.uid)), name: `${m.name}#${m.tag}` }, exclude: ids });
  }, "POST /passkey/new"),
  "POST /passkey/save": /* @__PURE__ */ __name(async (C) => {
    const m = await need(C), b = await body(C.req), w = await wa(C, b, "webauthn.create", "k|" + m.uid), id = unb(b.id);
    if (id.length < 8 || id.length > 512) bad("passkey");
    if (!(w.ad[32] & 64) || w.ad.length < 55 + id.length || (w.ad[53] << 8 | w.ad[54]) !== id.length || !same(w.ad.subarray(55, 55 + id.length), id)) bad("passkey");
    const pk = unb(b.key);
    let raw;
    try {
      raw = new Uint8Array(await crypto.subtle.exportKey("raw", await crypto.subtle.importKey("spki", pk, { name: "ECDSA", namedCurve: "P-256" }, true, ["verify"])));
    } catch {
      bad("passkey_chiave");
    }
    const cose = w.ad.subarray(55 + id.length), at = /* @__PURE__ */ __name((k, off) => {
      for (let i = 0; i + 35 <= cose.length; i++) if (cose[i] === k && cose[i + 1] === 88 && cose[i + 2] === 32 && same(cose.subarray(i + 3, i + 35), raw.subarray(off, off + 32))) return true;
      return false;
    }, "at");
    if (!at(33, 1) || !at(34, 33)) bad("passkey_chiave");
    if (await C.env.DB.prepare("SELECT COUNT(*) AS n FROM passkeys WHERE uid = ?").bind(m.uid).first("n") >= 8) throw new Bad("troppe_passkey", 409);
    await once(C, "k|" + w.ch, 12e5);
    try {
      await C.env.DB.prepare("INSERT INTO passkeys (cid, uid, pk, cnt, made) VALUES (?, ?, ?, ?, ?)").bind(b64u(id), m.uid, b64u(pk), w.cnt, Date.now()).run();
    } catch (e) {
      if (/UNIQUE/.test(e.message)) throw new Bad("passkey_presente", 409);
      throw e;
    }
    return json({ ok: true, user: await pub(C, m) });
  }, "POST /passkey/save"),
  "GET /passkey/challenge": /* @__PURE__ */ __name(async (C) => json({ ok: true, challenge: b64u(enc.encode(await nonce(C.env, "l"))), rpId: C.u.hostname }), "GET /passkey/challenge"),
  "POST /passkey/login": /* @__PURE__ */ __name(async (C) => {
    lim("l" + C.ip, 20, 6e5);
    const b = await body(C.req), w = await wa(C, b, "webauthn.get", "l"), id = b64u(unb(b.id)), no = /* @__PURE__ */ __name(() => {
      throw new Bad("passkey_sconosciuta", 401);
    }, "no");
    const p = await C.env.DB.prepare("SELECT * FROM passkeys WHERE cid = ?").bind(id).first();
    if (!p) no();
    const k = await crypto.subtle.importKey("spki", unb(p.pk), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]), cdh = new Uint8Array(await sha(w.cd)), msg = new Uint8Array(w.ad.length + 32);
    msg.set(w.ad);
    msg.set(cdh, w.ad.length);
    if (!await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, k, der2raw(unb(b.sig)), msg)) no();
    if ((w.cnt || p.cnt) && w.cnt <= p.cnt) no();
    await once(C, "l|" + w.ch, 12e5);
    await C.env.DB.prepare("UPDATE passkeys SET cnt = ? WHERE cid = ?").bind(w.cnt, id).run();
    const me = await who(C), r = me && me.uid === p.uid ? { tok: me.tok, unito: false } : await enter(C, p.uid, me);
    return json({ ok: true, token: r.tok, merged: r.unito, ...await state(C, await find(C.env, r.tok)) });
  }, "POST /passkey/login"),
  "POST /logout": /* @__PURE__ */ __name(async (C) => {
    const m = await who(C);
    if (m) await C.env.DB.prepare("DELETE FROM sessions WHERE th = ?").bind(m.th).run();
    C.set = cookie(C, "");
    return json({ ok: true });
  }, "POST /logout"),
  "POST /logout/all": /* @__PURE__ */ __name(async (C) => {
    const m = await need(C);
    await C.env.DB.prepare("DELETE FROM sessions WHERE uid = ? AND th != ?").bind(m.uid, m.th).run();
    return json({ ok: true });
  }, "POST /logout/all"),
  "POST /delete": /* @__PURE__ */ __name(async (C) => {
    const m = await need(C), b = await body(C.req);
    if (b.conferma !== "ELIMINA") bad("conferma");
    await C.env.DB.batch(wipe(C, m.uid));
    top.clear();
    C.set = cookie(C, "");
    return json({ ok: true });
  }, "POST /delete"),
  "GET /export": /* @__PURE__ */ __name(async (C) => {
    const m = await need(C);
    lim("e" + m.uid, 6, 6e5);
    const D = C.env.DB, pk = (await D.prepare("SELECT made FROM passkeys WHERE uid = ?").bind(m.uid).all()).results, gh = (await D.prepare("SELECT track, t, at, data FROM ghosts WHERE uid = ?").bind(m.uid).all()).results, wk = (await D.prepare("SELECT week, t, at FROM weekly WHERE uid = ?").bind(m.uid).all()).results;
    return json({ creato: m.made, ultimoAccesso: m.seen, ...await state(C, m), passkeys: pk, settimanali: wk, fantasmi: gh }, 200, { "content-disposition": 'attachment; filename="scia-dati.json"' });
  }, "GET /export"),
  "POST /ghost": /* @__PURE__ */ __name(async (C) => {
    const m = await need(C), b = await body(C.req, 32768);
    lim("h" + m.uid, 12, 6e5);
    await trackOf(C, b.track);
    const t = Math.round(num(b.time, 1, 1800, "tempo") * 1e3);
    if (typeof b.data !== "string" || b.data.length > 30720 || b.data.length < 20 || !/^H4sI[\w-]+$/.test(b.data)) bad("fantasma");
    const r = await C.env.DB.prepare("SELECT t FROM records WHERE track = ? AND uid = ?").bind(b.track, m.uid).first("t");
    if (r == null || Math.abs(r - t) > 1) throw new Bad("non_record", 409);
    await C.env.DB.prepare("INSERT INTO ghosts (track, uid, t, data, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (track, uid) DO UPDATE SET t = excluded.t, data = excluded.data, at = excluded.at WHERE excluded.t < ghosts.t").bind(b.track, m.uid, t, b.data, Date.now()).run();
    return json({ ok: true });
  }, "POST /ghost")
};
async function dyn(C, p) {
  let m;
  if (C.req.method !== "GET") return null;
  if (p === "/board/week") {
    const me = await who(C), w = weekOf(Date.now());
    return json({ ok: true, ...w, ...await board(C, me, "weekly", "week", w.week) });
  }
  if (m = /^\/board\/([a-z0-9_-]{1,24})$/.exec(p)) {
    await trackOf(C, m[1]);
    return json({ ok: true, track: m[1], ...await board(C, await who(C), "records", "track", m[1]) });
  }
  if (m = /^\/ghost\/([a-z0-9_-]{1,24})\/(mio|mondo)$/.exec(p)) {
    await trackOf(C, m[1]);
    const me = await who(C), s = "SELECT g.t, g.data, u.name, u.tag, u.av, u.bd FROM ghosts g JOIN users u ON u.uid = g.uid WHERE g.track = ?1 ";
    if (m[2] === "mio" && !me) return json({ ok: true, ghost: null });
    const r = m[2] === "mio" ? await C.env.DB.prepare(s + "AND g.uid = ?2").bind(m[1], me.uid).first() : await C.env.DB.prepare(s + "ORDER BY g.t LIMIT 1").bind(m[1]).first();
    return json({ ok: true, ghost: r ? { ...r, t: S(r.t) } : null });
  }
  return null;
}
__name(dyn, "dyn");
var ipOf = /* @__PURE__ */ __name((req, local) => {
  const ip = local && req.headers.get("x-test-ip") || req.headers.get("cf-connecting-ip") || "?";
  return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
}, "ipOf");
async function api(req, env, ctx) {
  const u = new URL(req.url), local = /^(localhost|127\.0\.0\.1)$/.test(u.hostname), C = { req, env, ctx, u, local, ip: ipOf(req, local), set: null };
  let r;
  try {
    const o = req.headers.get("origin"), sf = req.headers.get("sec-fetch-site");
    if (o && o !== u.origin || sf && sf !== "same-origin" && sf !== "none") throw new Bad("origine", 403);
    if (req.method !== "GET" && req.method !== "POST") throw new Bad("metodo", 405);
    if (req.method === "POST" && !o) throw new Bad("origine", 403);
    if (!env.DB) throw new Bad("non_attivo", 503);
    lim("i" + C.ip, 300, 6e4);
    await init(env);
    const p = u.pathname.slice(4), h = routes[req.method + " " + p];
    r = h ? await h(C) : await dyn(C, p);
    if (!r) throw new Bad("non_trovato", 404);
  } catch (e) {
    if (!(e instanceof Bad)) console.error("api", u.pathname, e && e.message);
    r = e instanceof Bad ? json({ ok: false, error: e.code, ...e.extra }, e.status, e.extra?.attendi ? { "retry-after": String(e.extra.attendi) } : {}) : json({ ok: false, error: "server" }, 500);
  }
  if (C.set) for (const k in C.set) r.headers.append(k, C.set[k]);
  return r;
}
__name(api, "api");

// src/worker.js
var NAME = /^[a-z0-9][a-z0-9_.-]{0,47}$/;
var MAX_MSG = 6e3;
var SILENT = 15e3;
var MAX_VOCE = 14e3;
var Room = class extends DurableObject {
  static {
    __name(this, "Room");
  }
  constructor(ctx, env) {
    super(ctx, env);
    this.state = /* @__PURE__ */ new Map();
    this.rate = /* @__PURE__ */ new Map();
    this.swept = 0;
    this.races = null;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    if (ctx.getWebSockets().length) this.all('{"t":"re"}');
  }
  async fetch(req) {
    const u = new URL(req.url), cap = u.pathname === "/ws/lobby" ? 400 : 8, live = this.ctx.getWebSockets();
    const key = u.searchParams.get("k") || "";
    if (key.length < 16 || key.length > 64) return new Response("chiave", { status: 400 });
    const dig = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key))), id = [...dig.slice(0, 8)].map((b) => b.toString(16).padStart(2, "0")).join("");
    const old = live.filter((w) => w.deserializeAttachment()?.id === id);
    if (live.length - old.length >= cap) {
      const p = new WebSocketPair();
      p[1].accept();
      p[1].close(4001, "piena");
      return new Response(null, { status: 101, webSocket: p[0] });
    }
    for (const w of old) {
      w.serializeAttachment({ id: "" });
      try {
        w.close(4e3, "sostituita");
      } catch {
      }
    }
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id, at: Date.now(), uid: req.headers.get("x-scia-uid") || "" });
    server.send(JSON.stringify({ t: "hi", id, all: [...this.state].filter(([k]) => k !== id) }));
    return new Response(null, { status: 101, webSocket: client });
  }
  all(msg, not) {
    for (const w of this.ctx.getWebSockets()) if (w !== not && w.deserializeAttachment()?.id) try {
      w.send(msg);
    } catch {
    }
  }
  webSocketMessage(ws, msg) {
    const a = ws.deserializeAttachment();
    if (!a?.id || typeof msg !== "string") return;
    const voce = msg.startsWith('{"$":"r"');
    if (msg.length > (voce ? MAX_VOCE : MAX_MSG)) return ws.close(1009, "troppo grande");
    const now = Date.now(), r = this.rate.get(a.id) || { n: 0, t: now };
    if (now - r.t > 1e3) {
      r.n = 0;
      r.t = now;
    }
    this.rate.set(a.id, r);
    if (++r.n > 60) return;
    let p;
    try {
      p = JSON.parse(msg);
    } catch {
      return;
    }
    if (!p || typeof p !== "object" || Array.isArray(p)) return;
    if (voce) {
      if (typeof p.to !== "string" || !p.d || typeof p.d !== "object") return;
      for (const w of this.ctx.getWebSockets()) if (w.deserializeAttachment()?.id === p.to) {
        try {
          w.send(JSON.stringify({ t: "r", id: a.id, d: p.d }));
        } catch {
        }
      }
      return;
    }
    this.state.set(a.id, p);
    r.last = now;
    if (p.g) this.begin(a.id, p.g, now);
    this.all(`{"t":"p","id":"${a.id}","p":${JSON.stringify(p)}}`, ws);
    this.sweep(now);
  }
  /* Registro delle gare per i risultati online: chi c'era davvero (account dietro ogni telefono) e quando è partita.
     Vale solo se il via arriva dall'host, cioè chi è nella stanza da più tempo, con la stessa regola di net.js. */
  begin(from, g, now) {
    if (typeof g !== "object" || typeof g.id !== "string" || !/^[a-z0-9]{4,16}$/.test(g.id) || !Array.isArray(g.slots) || g.slots.length < 1 || g.slots.length > 8 || this.last === g.id) return;
    const t = /* @__PURE__ */ __name((p) => p.p && Number.isFinite(+p.p.t) ? +p.p.t : 0, "t"), H = [...this.state].filter(([, p]) => p.p).sort((a, b) => t(a[1]) - t(b[1]) || (a[0] < b[0] ? -1 : 1))[0];
    if (!H || H[0] !== from) return;
    this.last = g.id;
    const all = this.ctx.storage.kv.get("races") || {};
    if (all[g.id]) return;
    for (const k in all) if (now - all[k].at > 72e5) delete all[k];
    const uid = {};
    for (const w of this.ctx.getWebSockets()) {
      const a = w.deserializeAttachment();
      if (a?.id) uid[a.id] = a.uid || "";
    }
    const who2 = {};
    for (const s of g.slots) if (s && typeof s.o === "string" && s.o in uid) who2[s.o] = uid[s.o];
    const ids = Object.keys(all);
    if (ids.length > 40) delete all[ids[0]];
    all[g.id] = { at: now, n: g.slots.length, who: who2 };
    this.ctx.storage.kv.put("races", all);
  }
  raceOf(id) {
    const all = this.ctx.storage.kv.get("races") || {};
    return Object.hasOwn(all, id) ? all[id] : null;
  }
  // chiamate interne dal worker (RPC), non raggiungibili da fuori
  sysKey() {
    let k = this.ctx.storage.kv.get("key");
    if (!k) this.ctx.storage.kv.put("key", k = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join(""));
    return k;
  }
  sweep(now) {
    if (now - this.swept < 4e3) return;
    this.swept = now;
    for (const w of this.ctx.getWebSockets()) {
      const a = w.deserializeAttachment();
      if (!a?.id) continue;
      const seen = Math.max(a.at || 0, this.rate.get(a.id)?.last || 0, +(this.ctx.getWebSocketAutoResponseTimestamp(w) || 0));
      if (now - seen > SILENT) {
        this.gone(w);
        try {
          w.close(4002, "silenzio");
        } catch {
        }
      }
    }
  }
  gone(ws) {
    const a = ws.deserializeAttachment();
    if (!a?.id) return;
    ws.serializeAttachment({ id: "" });
    this.state.delete(a.id);
    this.rate.delete(a.id);
    this.all(`{"t":"x","id":"${a.id}"}`, ws);
  }
  webSocketClose(ws) {
    this.gone(ws);
  }
  webSocketError(ws) {
    this.gone(ws);
  }
};
var worker_default = {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.pathname.startsWith("/api/")) return api(req, env, ctx);
    if (!u.pathname.startsWith("/ws/")) return env.ASSETS.fetch(req);
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Serve un WebSocket", { status: 426 });
    const o = req.headers.get("Origin");
    if (o && o !== u.origin) return new Response("Origine non valida", { status: 403 });
    const name2 = u.pathname.slice(4);
    if (!NAME.test(name2)) return new Response("Nome non valido", { status: 400 });
    const h = new Headers(req.headers);
    h.delete("x-scia-uid");
    h.delete("cookie");
    if (name2 !== "lobby") {
      const id = await wsUser(req, env);
      if (id) h.set("x-scia-uid", id);
    }
    return env.ROOMS.get(env.ROOMS.idFromName(name2)).fetch(new Request(req, { headers: h }));
  }
};
export {
  Room,
  worker_default as default
};
//# sourceMappingURL=worker.js.map
