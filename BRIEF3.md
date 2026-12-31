# Scia v3: contratto di lavoro (leggilo tutto)
Gioco web di corse arcade su hoverboard per TELEFONO (Three.js r160 UMD globale THREE, script classici, nessun engine, nessun file esterno, tutto procedurale). UI in italiano. Sorgenti: /home/claude/scia3/public (client), /home/claude/scia3/src (Cloudflare Worker). La v2 è online da /home/claude/scia-cf: NON toccarla. Non pubblicare, niente git, niente sotto-agenti, non modificare file altrui.

## Cosa ha chiesto l'utente (vale per tutti)
- Gli hoverboard sono troppo veloci: un po' più lenti, ma con la stessa adrenalina.
- Sterzo troppo sensibile: il personaggio schizza a destra e sinistra. Più morbido, preciso, "leggero".
- La derapata oggi è inutile e fa sbattere: deve essere facile, stilosa e conveniente. Il doppio salto ripetuto dà velocità infinita: va reso non spammabile (rendimenti decrescenti), i trick restano belli.
- Togliere l'oggetto Scambio e tutto ciò che ruba la posizione. Pochi oggetti, fatti benissimo e chiarissimi. Animazioni di oggetti e personaggi più leggibili.
- Mappe: oggi "hanno tutte le stesse curve alla stessa velocità". Vuole mondi unici e studiati, ricchi, con meccaniche proprie: pezzi sull'acqua, pezzi in volo con ali che si aprono ai lati dell'hoverboard, interni di castelli, miniere sotterranee con gemme, mare caraibico, tunnel subacqueo con pesci intorno, cyberpunk, giungla con scimmie. Un po' più lunghe. Passaggi segreti NON ovvi, da scoprire, che premiano chi conosce la mappa e ha abilità. Ostacoli pochi e coerenti con la mappa (creature, personaggi, palle che vanno avanti e indietro), niente mine generiche.
- Titoletti in gara ("hai colpito olio"...) piccolissimi e non invasivi: a destra in orizzontale, in alto in verticale.
- Personaggio personalizzabile (avatar tipo "Mii" ma molto più bello) con cappelli, accessori, colori; le STATISTICHE stanno solo sugli hoverboard, tutti bilanciati, solo statistiche (velocità, scatto, manovra, aria/volo, acqua), nessun potere.
- Lobby in cui si vedono gli avatar 3D di tutti con i loro board; si può cambiare avatar dalla stanza.
- Account (anche Google), record per ogni mappa, statistiche online, storico partite.
- Pulsante "guarda dietro", distanza camera regolabile nelle impostazioni.
- Deve essere divertentissimo, sorprendente, rigiocabile. Un designer professionista lo giudicherà. Originale: niente personaggi, nomi, piste, oggetti o musiche di Nintendo/Sega.

## Regole tecniche
- 60 fps su telefono medio: < 110 draw call, < 320k triangoli in vista (rider < 9k l'uno, LOD per i lontani), niente allocazioni per frame, instancing, shader leggeri. ShaderMaterial nuovi: finire con `#include <colorspace_fragment>` e supportare la nebbia.
- MACCHINA CONDIVISA: 2 CPU e 7 GB in tutto. Ogni lancio di Chrome headless va dentro `flock /tmp/gl.lock` (es. `flock /tmp/gl.lock timeout 150 python3 /tmp/x.py`). Un solo browser alla volta, chiudilo sempre. Server già acceso: http://localhost:8790 (wrangler dev, non riavviarlo; ricarica i file da solo). Esempi di test: /home/claude/vendor/t.py, /tmp/me/*.py. Test e immagini in /tmp/<tuo nome>/. GUARDA le immagini prodotte con Read e itera con occhio critico.
- Il gioco condiviso può rompersi per qualche minuto mentre altri modificano: aspetta e riprova.
- File grandi: modifiche mirate. Ogni file deve sempre superare `node --check`.
- Rete: ogni telefono comanda il proprio rider, l'host i bot. Tutto ciò che si muove nella mappa deve dipendere SOLO dal tempo di gara (deterministico), così coincide per tutti.
- Rispetta prefers-reduced-motion dove già gestito.

## File e proprietà
- core.js (ex track.js): MOTORE. Matematica, Path, Geo, materiali, kit di costruzione, nastri, zone, buildTrack/buildWorld generici.
- maps/<id>.js: una mappa per file, scritta dagli agenti MAPPA in fase 2. Ogni file chiama `MAP({...})`.
- play.js, game.js, net.js: FISICA (guida, derapata, trick, acqua, volo, oggetti, IA, rete, camera).
- fx.js: FISICA può ritoccarlo; niente riscritture.
- rider.js, avatar.js, boards.js: AVATAR.
- index.html, ui.js, lobby.js, audio.js, room.js: UI.
- src/worker.js, src/account.js, public/account.js: ACCOUNT.

## Contratto della pista
`TRACKS` si riempie con MAP(def). def: { id, name, sub, blurb, level(1-5), laps (predef. 3), music{bpm,root,prog,minor,style}, pal{...}, scene:'custom',
 pts:[[x,y,z],...] (spline chiusa; u = indice frazionario), 
 width:[[u,hw],...] larghezza variabile interpolata (predef. 10; minimo 5, massimo 22: piazze, sale, spiagge larghe, passerelle strette),
 bank, loops, twists, coil, ramps, gaps, pads, boxes, kids (rail/road/high, più `secret:true` per i passaggi nascosti: niente cartelli né frecce, ingresso mimetizzato `cover:'...'`),
 zones:[{k,a,b,...}] con k:
   'water'  si plana sull'acqua: board in assetto surf, onde deterministiche path.waveAt(s,x,t) che fanno da rampe naturali, scie e spruzzi, corrente opzionale {flow}; niente cordoli, boe e sponde morbide
   'glide'  volo libero: si aprono le ali del board; def {top: quota massima, w: larghezza corridoio}; si sale e scende con lo stick su/giù, anelli e correnti ascensionali; si atterra a b
   'under'  tunnel subacqueo o interno illuminato: nebbia/colore/eco propri
   'indoor' interno (castello, miniera, metro): luce e nebbia proprie, camera più bassa e vicina
   'ice','mud','boostfloor','lowgrav','conveyor'{flow}
   ogni zona può avere {fog,near,far,light,tint} per cambiare atmosfera con dissolvenza
 actors: vedi sotto, mech: vedi sotto,
 build(C): costruisce la scenografia con il kit C e può restituire {update(t,dt,cam)} }
Path: path.hwAt(s), path.zoneAt(s)->zona|null, path.waveAt, path.ground(s,x,t), path.sOf(u), path.at(s,frame), path.pipeAt(s). Il vecchio path.hw resta come massimo.
Attori (ostacoli e creature coerenti): C.actor({ n, geo|mesh, at(i,time,o){o.s,o.x,o.h,o.ry,o.sc}, r, hgt, hit:'spin'|'bounce'|'push'|'launch'|'slow'|'none', tell:{...}, sound }) -> track.actors; il motore li disegna con InstancedMesh, FISICA gestisce gli urti in modo generico con preavviso.
Meccaniche proprie della mappa: def.mech = { step(r,dt,time,A){...}, reset(){} } dove A espone { boost(r,t), launch(r,vy), push(r,dx,ds), say, snd, path, hurt(r,kind) }: per cannoni, vento, nastri, ponti a tempo, flipper, gravità invertita... Deterministiche.
Percorsi che cambiano a ogni giro: kid.open(lap,time) e zona.when(lap,time).
Kit C per la scenografia: Geo, primitive corte, C.inst(geo,list), C.along(path,passo,fn) per oggetti ripetuti a bordo pista, C.frame(s,x,h), C.room(...) volte/sale/tunnel attorno alla pista, C.water(...), C.free(x,z,r) spazio libero, C.sprite, C.emit, materiali matBody/matGlass/matLava/matFoliage con vento, C.uni.t, luci fittizie a cono, insegne con canvasTex.

## Contratto avatar e board
rider descritto da: { av: <codice avatar compatto, stringa ≤ 40 caratteri [A-Za-z0-9_-]>, bd: <id board> }.
AVATAR.decode(code)->oggetto, AVATAR.encode(obj)->code, AVATAR.random(seed)->code, AVATAR.presets (8 personaggi attuali rifatti come avatar), AVATAR.parts (elenco categorie e varianti con nome italiano, per la UI), BOARDS=[{id,name,desc,st:{top,acc,man,air,wat}}] (somma uguale per tutti, differenze sensibili ma eque), new RiderMesh({av,bd}) con le stesse API di oggi. In rete viaggiano solo av e bd, validati.

## Contratto account
window.Account (public/account.js): { user:{id,name,av,bd,google:bool,guest:bool}, ready:Promise, onChange(fn), save({name,av,bd,set}), google() se configurato, link codice, result({track,mode:'solo'|'online'|'cup',time,best,place,n,race,players}), records()->{trackId:{t,lap}}, board(track,'all')-> classifica mondiale top 50 + mia posizione, history(n), stats() }. Tutto funziona anche offline con localStorage e si sincronizza.
