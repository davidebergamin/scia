# API della UI (index.html, ui.js, stage.js, garage.js, profile.js, lobby.js, audio.js, room.js) — per FISICA, AVATAR, ACCOUNT
## Cosa la UI espone
- `UI.feed(text, kind)`: pillole minuscole. kind: 'good'|'bad'|'tip'|'item'|'trick'|''. `say(t,c)`/`UI.hud.say(t,c)` ci passano già: in grande restano solo 3-2-1, "Via!", "Ultimo giro" e l'arrivo ('Vittoria!','Sul podio!','Arrivo!').
- `UI.hud.frame(dt,hs)`, `.items(me)`, `.map(track)`, `.reset(me)` come prima. Legge da me: item,item2,itemN,en,boost,dl(0..3),drift,ch,held,air,combo{n,score,mult,t},lap,pl,v; zona: `me.zone||me.path.zoneAt(me.s)` (k water/glide/under).
- Tutta la gestione di Account.result(...) alla fine gara la fa la UI in UI.results(o): FISICA NON deve chiamarla. Campi facoltativi in resO(): `secrets:[indici kid segreti presi]`, `ghost:<dati fantasma da salvare>`.
## Cosa la UI scrive e il gioco legge (window)
- `__steer` (0.6..1.6), `__assist` (0..1), `__cam` (distanza camera, 0.75..1.5, 1 = normale), `__shake` (0..1), `__vib` (bool), `__quality`.
- `__back` = true mentre si tiene premuto "guarda dietro" (pulsante #bBack; il listener è nella UI; tasto B da tastiera).
- `sel.av` (codice avatar) e `sel.bd` (id board): il mio rider. Salvati in store 'av','bd'. Dopo un cambio la UI chiama api.grid().
- `sel.mode` = 'solo'|'cup'|'time'|'online'; `sel.ghost` bool; `sel.laps` (0 = quelli della pista). In 'time': solo io in pista, niente oggetti rubabili, fantasma se c'è.
- `window.__stage`: se è una funzione, draw(t) deve fare `if (window.__stage && st==='menu') { window.__stage(dt); return; }` subito dopo il calcolo di dt: la UI disegna hangar/garage al posto della pista (risparmia GPU). Se manca il gancio la UI disegna sopra da sola.
## Stanza (net.js)
- La UI mette in presence una chiave separata `x` = {av,bd,rd,em:[n,id],v,c:{laps,diff,vote,opts}} tramite `window.RoomX` (room.js): `RoomX.of(peerId)` -> x di un giocatore, `RoomX.set(patch)`. net.js può leggere da lì av/bd quando compone gli slots: slots:[{o,nm,av,bd}] e i giri/difficoltà dell'host: `RoomX.of(hostId).c`.
- Net.room.players[i] dovrebbe avere anche av, bd. Net.setLook(av,bd) se serve aggiornare `p`.
## Audio
- `Snd.play(nome, pan)`: tutti i nomi di prima + drift, drift1, drift2, drift3, driftGo, splash, dive, surface, wings, wingsIn, ring, updraft, wind, checkpoint, secret, cannon, bubble, bonk, roar, monkey, gem, bell, creak, train, laser, trickland, dodge, block, pickup, throw, explode, splat, near, tick, emote, vote, ready, unlock.
- `Snd.zone(k)`: 'water','glide','under','indoor','ice',null: filtri e ambienti. La UI lo chiama già in hud.frame dalla zona corrente.
- `music.style`: 'caraibi','castello','miniera','cyber','giungla','cosmo','lunapark','ghiaccio' (+ quelli vecchi).
## Anteprime, regia, note
- `UI.shot(def,n,{ol})` = foto vera preview/<id>_n.jpg (se manca: tinta + sagoma); video preview/<id>.mp4 solo nella scheda attiva. `UI.outline(def)` sagoma SVG. `UI.wipe(fn,def?)` tendina fra le schermate.
- I passaggi segreti si scoprono da soli: quando il mio rider entra in un kid `secret:true` la UI lo registra, suona 'secret' e lo mostra in Profilo e nelle schede. Sulla minimappa i segreti non si vedono.
- `sel.mode` può valere anche 'week' (gara normale con `sel.mod` = purezza|lunare|nebbia|folle|acrobata|vento, da applicare in FISICA).
- Classi globali da non riusare: `.st` (gradino del podio), `.v`, `.b`, `.k`, `.op`.
