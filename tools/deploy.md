# Pubblicazione di Scia
Dal 1/1/2027 Davide vuole ogni nuova versione testata DIRETTAMENTE su `scia` (sito vero), senza passare dal link di prova. Mai toccare i record senza un suo sì. Niente qui pubblica da solo.

## 1. Prepara i file
```
cd /home/claude/scia3
node tools/bundle.mjs --worker --json /tmp/scia-manifest.json
```
Si ferma con un errore se uno script manca o non si compila, se una mappa non è in `src/tracks.js` o se i giri non coincidono.
- `dist/`: tutto ciò che va online. Esclusi `maps/legacy.js`, `_prova*`, `_lab*`; gli script in `index.html` hanno `?v=<hash>`. Le anteprime `public/preview/*` entrano da sole quando esistono.
- `dist-worker/`: `worker.js` e `<sha1>-schema.sql`.
- Il manifesto cambia a ogni modifica: rigenerarlo **subito prima** di pubblicare. Non copiare hash da questo documento.

## 2. Database D1 (una volta per sito)
`POST /accounts/{acc}/d1/database` con `{"name":"scia-beta"}`, poi con `{"name":"scia"}`. Annotare `result.uuid`.
Database separati: le prove su beta non devono finire nelle classifiche vere. Le tabelle si creano alla prima richiesta a `/api/*`; `src/schema.sql` non va eseguito a mano.

## 3. Asset
1. `POST /accounts/{acc}/workers/scripts/{nome}/assets-upload-session` con `{"manifest": {"/percorso": {"hash","size"}}}`: dal JSON del bundle, senza il campo `type`.
2. Per ogni gruppo in `buckets`: `POST /accounts/{acc}/workers/assets/upload?base64=true`, multipart, autorizzazione `Bearer <jwt della sessione>`. Ogni parte ha come nome (e nome file) l'hash, come contenuto il file di `dist/` in base64, come Content-Type il `type` del manifesto. L'ultimo gruppo restituisce il `jwt` finale. Se `buckets` è vuoto vale il `jwt` della sessione.
3. `dist/_headers` **non** è nel manifesto: il suo testo va in `assets.config._headers` (punto 4).

## 4. Worker
`PUT /accounts/{acc}/workers/scripts/{nome}`, multipart, con tre parti:

| parte | file | Content-Type |
|---|---|---|
| `metadata` | JSON qui sotto | `application/json` |
| `worker.js` | `dist-worker/worker.js` | `application/javascript+module` |
| `<sha1>-schema.sql` | `dist-worker/<sha1>-schema.sql` | `text/plain` |

Il nome della parte SQL deve essere identico al nome del file, perché `worker.js` lo importa così.
```json
{
  "main_module": "worker.js",
  "compatibility_date": "2026-11-01",
  "bindings": [
    { "type": "assets", "name": "ASSETS" },
    { "type": "durable_object_namespace", "name": "ROOMS", "class_name": "Room" },
    { "type": "d1", "name": "DB", "id": "<uuid del punto 2>" }
  ],
  "keep_bindings": ["plain_text", "secret_text"],
  "assets": {
    "jwt": "<jwt finale>",
    "config": { "run_worker_first": ["/ws/*", "/api/*"], "_headers": "<testo di dist/_headers>" }
  },
  "migrations": { "new_tag": "v1", "new_sqlite_classes": ["Room"] }
}
```
- **`migrations` solo se `Room` non esiste ancora** (primo invio di `scia-beta`). Su `scia` la classe c'è già: togliere tutto il campo. Per controllare: `migration_tag` nell'elenco `GET /accounts/{acc}/workers/scripts`.
- `keep_bindings` conserva `GOOGLE_CLIENT_ID` e `RACE_KEY` se impostati dalla dashboard.
- Facoltativo: `{ "type": "plain_text", "name": "GOOGLE_CLIENT_ID", "text": "..." }`. Senza, il pulsante Google resta nascosto. L'origine autorizzata in Google deve essere quella del sito usato.
- Mai pubblicare `TEST_JWKS`: serve alle prove, e comunque funziona solo su localhost.
- Per un sito nuovo attivare workers.dev: `POST /accounts/{acc}/workers/scripts/{nome}/subdomain` con `{"enabled": true}`.

**Alternativa con wrangler**, se c'è un token: `npx wrangler deploy --assets dist` (senza `--assets dist` pubblicherebbe `public/`, prove comprese). Per la beta aggiungere `--name scia-beta` e indicare un D1 diverso in `wrangler.jsonc`.

## 5. Controlli dopo la pubblicazione
```
curl -s  https://<sito>/api/config                      # "ok":true, week con una delle 8 mappe
curl -s  https://<sito>/api/board/neon                  # "ok":true, "top":[]  (prova che il D1 risponde)
curl -sI https://<sito>/ | grep -i content-security     # se manca, _headers non è arrivato
curl -so /dev/null -w '%{http_code}\n' https://<sito>/_lab.html         # 404
curl -so /dev/null -w '%{http_code}\n' https://<sito>/maps/legacy.js    # 404
```
Poi, da un telefono: caricare il gioco con la console aperta e cercare "Content Security Policy"; finire una gara; vederla in Profilo, Gare; creare una stanza ed entrarci da un secondo telefono.
La CSP vale solo per `scia.davidebergamin.workers.dev` e `scia-beta.davidebergamin.workers.dev`: per un altro dominio aggiungere un blocco in `public/_headers`.

## Tornare indietro
`scia` attuale non usa D1: ripubblicare la versione precedente dalla dashboard (Deployments, Rollback) non tocca i dati. Non cancellare il D1.

## Non verificato
- Nessuna chiamata reale all'API: i formati vengono dalla documentazione Cloudflare e dal codice di wrangler in `node_modules`.
- `_headers` dentro `assets.config` è ciò che invia wrangler; il primo `curl -sI` qui sopra lo conferma.
- Lo stato delle migrazioni di `scia` online non è stato letto.
- Wrangler calcola gli hash con blake3, il bundle con sha256: la documentazione li accetta entrambi, al massimo si ricaricano file già presenti.
