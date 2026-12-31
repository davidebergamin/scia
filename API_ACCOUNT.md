# Account: guida per l'interfaccia
`public/account.js` crea `window.Account`. Non blocca mai il gioco: senza rete o senza `/api` lavora in localStorage e sincronizza dopo.
**Sicurezza:** nomi e testi arrivano da altri giocatori e il server NON fa escape. Mostrarli solo con `textContent`, mai con `innerHTML`.
Tempi sempre in **secondi** (decimali). `tag` è il suffisso `#AB12` per distinguere chi ha lo stesso nome.

## Stato
- `Account.user` → `{id,name,tag,av,bd,set,google,passkey,code,guest}`; `id` è vuoto finché non serve un account.
- `Account.ready` (Promise, al massimo 2,5 s) · `Account.onChange(fn)` → funzione per disiscriversi · `Account.online` · `Account.pending` (invii in coda).
- `Account.can` → `{google,passkey,code}`: nascondere i pulsanti falsi. Leggerlo dopo `ready` e a ogni `onChange`.
- `await Account.save({name,av,bd,set})`: anche solo alcuni campi; `set` viene fuso (max 2 KB). Con `name` può lanciare un errore con `.message` già in italiano (2-12 caratteri, parole vietate). Aggiorna anche `scia.nick`; `Net.setName` va chiamato a parte.

## Fine gara
```js
const o = Account.result({
  track:'neon', mode:'solo',      // solo | online | cup | week
  time:me.fin, best:lapT.best,    // totale e giro migliore
  place, n:riders.length, bd,
  dist, tricks, combo,            // metri, numero trick, combo migliore (facoltativi)
  secrets:[1,3],                  // id dei passaggi segreti trovati (facoltativo)
  players:[{name, peer, bot, time}] // IN ORDINE DI ARRIVO, me compreso
});
o.rec; o.recLap; o.prev; o.prevLap   // subito, per "Nuovo record!"
o.sync.then(r => r.conf)             // risposta del server; offline può arrivare molto dopo: non aspettarla
```
**Online:** `peer` = proprietario dello slot (`r.own`, il campo `o` degli slot; `''` per i bot), `players.length === n`, e `players[place-1]` sono io. Stanza e gara si leggono da `Net`, oppure si passano `room` e `race`. Va chiamato **mentre la gara è ancora attiva**, prima di `N.back()`.
La vittoria online conta solo se un altro account della stessa gara riporta lo stesso vincitore. Fino ad allora `history()[i].confirmed` è `false`: mostrare "non confermata".

## Dati
- `Account.records()` → `{neon:{t,lap}}`
- `Account.stats()` → `{races,wins,podiums,time,km,tricks,combo,track,board,secrets:{neon:['1']},online:{races,wins,rate,streak,bestStreak}}` (`rate` 0-1; `track` e `board` sono i preferiti)
- `Account.history(n)` → ultime 100: `{id,at,track,mode,time,best,place,n,bd,players:[{name,t,bot}],winner,confirmed,pending}`
- `await Account.board('neon')` → `{top:[{pos,name,tag,av,bd,t,lap,me}], me:{pos,oltre,t,lap}|null, near:[3 sopra, io, 3 sotto]}`; con `oltre:true` scrivere "oltre 5000". Lancia un errore se manca la rete.
- `await Account.week()` → `{week,track,mod:{id,name,desc},bi,end}` o `null`; board fisso `BOARDS[bi % BOARDS.length]`. Classifica: `Account.board('week')`. Inviare con `mode:'week'`: ha tempi propri e non tocca i record.
- Varianti `mod.id` da realizzare nella fisica: `purezza, lunare, nebbia, folle, acrobata, vento` (elenco in `src/tracks.js`).

## Fantasmi (10 campioni al secondo, circa 3 KB a gara)
```js
Account.rec.start();                      // al via
Account.rec.tick(time, me, pathIndex);    // a ogni frame di gara
if (o.rec) Account.saveGhost(track, {time:me.fin, frames:Account.rec.frames()}); // DOPO result()
const g = await Account.ghost('neon','mio'); // o 'mondo'; null se non c'è
g.at(time, out); // riempie out {p,s,x,h,th,fl,end} senza allocare; fl: 1 aria, 8 turbo, 64 derapata. g ha anche name, tag, av, bd, time
```

## Accessi
- Google: `await Account.google(elemento, {onDone, onError, theme, width})` disegna il pulsante ufficiale; `false` se non attivo. `Account.unlinkGoogle()`.
- Face ID / impronta: `Account.passkeyAdd()` (collega) e `Account.passkeyLogin()` (entra). Chiamarli direttamente dal tocco, altrimenti Safari li blocca.
- Codice: `await Account.code()` → `ABCD-EFGH-JKLM`, da mostrare e copiare. `await Account.useCode(testo)` sull'altro telefono → `{user, merged, code}`: `code` è il **nuovo** codice, va mostrato perché il vecchio non vale più.
- Entrando in un account esistente i progressi da ospite si uniscono (`merged:true`); due account già protetti non si fondono mai.
- `Account.logout()`: un ospite senza codice né accessi perde tutto, avvisare prima. `Account.logout(true)` chiude le altre sessioni. `Account.remove()` elimina subito e per sempre: chiedere conferma. `Account.exportData()` → `Blob` JSON.
- Gli errori hanno `.message` in italiano e `.code`; ignorare `annullato`. Link alla pagina `/privacy`.
- `Account.ensure()` prima di entrare in una stanza: parte da solo quando `body[data-s]` diventa `lobby`. Per i link d'invito meglio aspettarlo prima di `Net.join`.

## Server (`src/`)
- `src/tracks.js`: **aggiornare quando arrivano le mappe nuove** (`min`, `lap`, `laps` per pista, ed elenco della sfida). Una pista fuori elenco è accettata se esiste `public/maps/<id>.js`, con minimi generici di 45 s totali e 14 s a giro: una gara più corta viene rifiutata.
- Variabili facoltative: `GOOGLE_CLIENT_ID` (vedi `GOOGLE.md`), `RACE_KEY` (altrimenti la chiave si genera e resta in un Durable Object). `TEST_JWKS` vale solo su localhost.
- Pubblicando via API, senza `wrangler deploy`: creare il D1 e aggiungere il binding `DB`; caricare entrambi i moduli prodotti da `wrangler deploy --dry-run --outdir X` (`worker.js` e `*-schema.sql` come `text/plain`); `run_worker_first: ["/ws/*","/api/*"]`; passare il contenuto di `public/_headers` nella configurazione degli asset (`_headers`). Le tabelle si creano da sole.
- `public/_headers`: la CSP vale solo per `scia.davidebergamin.workers.dev`; se cambia il dominio va aggiornata. Un nuovo script, font o servizio esterno va aggiunto lì.
- Limiti noti: i tempi li calcola il telefono, quindi i controlli fermano i risultati impossibili, non un baro paziente; due complici (o due schede con due ospiti) possono confermarsi a vicenda. D1 gratuito: 100.000 righe scritte al giorno, circa 10 per gara; oltre, il gioco continua in locale e sincronizza il giorno dopo.
