# API del gioco (play.js, game.js, net.js, fx.js) — per UI, AVATAR, MAPPE
## Campi del rider `r` (window.__g.me, __g.riders)
- `mode` 'strada'|'acqua'|'volo'|'tuffo'; `zone` = zona attiva o null; `dim` = zona mondo parallelo o null; `wing` 0..1 apertura ali; `glide` bool (volo o tuffo), `dive` bool.
- Derapata: `drift` -1/0/1, `dl` 0..3 (livelli a 1,2,3), `dhop` saltello d'ingresso (.26→0), `flick` (.42→0) colpo di board al rilascio, `fd` lato.
- `use` = {id,t} oggetto appena usato (t secondi, null dopo .8): lancio/attivazione dell'avatar. `item`, `item2`, `itemN`.
- Guida: `lv` velocità laterale m/s (continua), `sm` sterzo filtrato, `th` angolo (±.27 a pieno sterzo), `v` (crociera 57, turbo ~72, massimo 82).
- `sec` passaggi segreti presi (conteggio), `secs` indici dei kid segreti. `av`, `bd`, `st` moltiplicatori dal board, `ink` >0 = nel fumo, `hopN` saltelli in fila.
## Posa: campi aggiunti all'oggetto passato a RiderMesh.pose(o, dt)
`mode, wing, use, dl, flick, item, back` (true = la camera guarda il davanti del rider) oltre a quelli di prima. `steer` arriva a ±1.
## __g in più
`lookOf(ri,av,bd)` -> descrittore validato per `new RiderMesh`; `mine()` il mio; `avOk/bdOk`; `laps` giri della gara; `play.statOf(bd)`; `play.K` {BASE,VB,VMAX}; `play.stats` contatori della gara.
Letti da window: `__steer __assist __cam __shake __vib __back __stage`. Da sel: `av bd mode laps ghost diff track`.
resO() ha in più: `laps, secrets:[indici kid], ghost:{t,av,bd,d}|null`. Il fantasma si salva da solo in store 'fant.<pista>.<giri>'.
## Oggetti (ITEMS2): impulso, dischi, scudo, turbo3, calamita, tamburo, fumo, nuvola (Temporale), stella (Supernova)
Nessuno ruba posizioni od oggetti. `play.drones` = temporali in arrivo {tg,t}, `play.shots` colpi con bersaglio `tg`.
## Rete
Slot: {o,ri,nm,av,bd}; `Net.setLook(av,bd)`; `Net.room.players[i]` ha av, bd. Giri e difficoltà dell'host da RoomX.of(id).c {laps,diff}.
## Per le MAPPE
- Attori: hit 'spin' (stordisce .45 s), 'bounce' (rimbalzo laterale; da sopra = trampolino), 'push', 'launch' (vy = attore.vy||17), 'slow', 'none'. `tell:false` toglie l'anello a terra, `tell:{col}` lo colora. `onHit(r,i,t)` facoltativo. L'IA li schiva da sola.
- mech.step(r,dt,time,A): A = { boost(r,t,k), launch(r,vy), push(r,dx,ds) dx,ds in m/s, slow(r,t), air(r,n) aria turbo, give(r) oggetto, hurt(r,kind), say(r,testo,tipo), snd(r,nome), path, time, riders, me, fx }. Si chiama per ogni rider guidato da questo telefono, a ogni passo: niente Math.random e niente stato non ricavabile dal tempo. mech.reset() a inizio gara.
- Rampe, onde, rail, pareti, molle, anelli e voli rendono "vero" il salto: il trick dà turbo. Il saltello su strada dà solo stile.
- Onde: per far decollare servono salite sopra ~3,6 m/s verticali (onda alta 1,5 m e lunga 40 m va bene).
- zona 'dim': rule {grav, topMult, timeScale}. zona 'railnet': track.nets[{a,b,zone,rails:[path|indice kid]}] e track.nextRail(path,s,dir) -> path oppure {path,s}. zona 'drop': {top, w} come il volo, più veloce.
- kid.open(lap,time) e zona.when(lap,time) sono rispettati da urti, IA e aggancio.
## Aggiunte (consegna 2)
- Liquidi: zona `water` con `fluid:'acqua'|'magma'|'birra'|'cioccolata'|'melma'|'soda'`. Le onde spostano di lato, scendere un'onda accelera e risalirla frena; atterrare sul lato che scende dà turbo, di petto si perde il 14%. Corrente laterale che serpeggia; `flow` = m/s in più in avanti (vale anche per conveyor). Magma: `r.heat` 0..1 sale sotto 47 m/s o prendendo l'onda di petto, a 1 brucia. Birra: chiazze di schiuma che frenano. Soda: bolle che lanciano quando scoppiano (posizioni automatiche ogni 27-32 m).
- Rider: `r.surf` 0..1, `r.fluid`, `r.heat`, `r.hk` ('spin'|'bounce'|'launch'|'slow'|'emp'), `r.hitT`. In pose(): `surf, fluid, hitk, water`.
- Discese: la pendenza dà fino al +22% di velocità massima e accelerazione extra, la salita toglie fino al 9%; `flow` moltiplica. Tetto 82 m/s.
- `__g.loadAsync(i)` -> Promise<bool>; `__g.start()` è immediato se la pista è già caricata, altrimenti restituisce una Promise (stato 'load'). Nei test sincroni chiamare prima `__g.loadTrack(i)`.
- Vetri delle scorciatoie eliminati: `glass` nelle mappe viene ignorato.
- Sfida settimanale: sel.mode==='week' con sel.week e sel.mod (purezza, lunare, nebbia, folle, acrobata, vento).
- resO(): anche `tricks`, `dist`. Account.result lo chiama solo la UI, dentro UI.results, a gara online ancora attiva.
## Profondità di guida (consegna 3) — nessun pulsante in più
- **Flow** `r.flow` 0..1 (solo giocatori umani, non passa in rete): guidare pulito lo riempie, muri e colpi lo svuotano. Dà fino a +3,5% di punta e un filo d'aria; sopra .3 la musica è piena (Snd.level 1, sotto 0), sopra .6 scintille, a .8 'In flow'. `play.stats.flow`.
- **Linea perfetta**: `play.apex` = apici delle curve della pista, calcolati dalla curvatura. Passarci nella metà interna (x oltre il 50% verso l'interno), sopra 44 m/s e senza aver toccato bordi nell'ultimo secondo = turbo .5 s, suono che sale con la serie (`r.lineN`). Gli apici si vedono a terra (cerchietto oro) solo con flow > .35. MAPPE: curve con apice libero da ostacoli premiano meglio; mai un attore fermo sull'apice.
- **Sfiorata**: passare a meno di 2 m da un attore, o accanto a un rivale andando 5 m/s più forte, dà aria e flow (sopra 46 m/s).
- **Rialzo**: dopo un colpo, Salto quando si sente 'tick' (ultimi .3 s dello stordimento, più .16 s di tolleranza) = si riparte a 44 m/s con turbo. Premere prima annulla la possibilità.
- **Atterraggio in discesa**: un salto vero che atterra su pendenza oltre il 10% dà turbo .45-.75 s. MAPPE: mettete una discesa dove si atterra dalle rampe.
- **Sterzo**: tornare indietro col pollice frena in anticipo la deriva; gli ultimi gradi di sterzo si aprono tenendo premuto. Scala con `__assist` (0 = spento).
## Trick
Salto in aria: tocco, tieni premuto o doppio tocco, più lo stick. In volo tocco = One foot, tieni = Christ air. Dall'onda tieni = Aerial. Sull'acqua da soli: Cutback (virata piena da un lato all'altro entro .7 s), Floater (cresta bassa). Sul rail lo stick sceglie: giù Darkslide, su Nose manual, di lato slide, fermo 50-50/Nosegrind.
## Consegna 4 (collaudo sulle mappe vere)
- Turbo: i piccoli turbo ravvicinati (piastre, scia, anelli, combo, linea, A.boost oltre .3 s) rendono sempre meno (`r.fat`); restano interi quelli guadagnati (aria, oggetti, derapata livello 2-3, partenza, rialzo). Crociera di base 53,4.
- Segreti: i bot non li prendono (3,5% solo a Folle).
- Camera: `inquadra()` tiene il rider al 32-68% della larghezza e al 49-61% (verticale) o 56-71% (orizzontale) dell'altezza. Rivali a meno di ~4 m nascosti. Piena qualità solo per me e i 2 rivali più vicini.
- Online: si parte insieme quando tutti hanno caricato (massimo 12 s); `__g.wt` = tempo del mondo allineato all'host, `__g.time` = cronometro proprio.
## Consegna 5 (solidità, camera, z-fighting)
- `track.libero(path, s, o)` (o null): spazio libero attorno alla strada, da maps/spazio.js. Rifarlo a mappe finite: `node tools/spazio.js` (tutte) o `node tools/spazio.js <id>`. Se le lunghezze non tornano il gioco lo ignora. Lo usano la camera (`tieni` in game.js) e la fisica (`muri` in play.js: soffitti nei salti, pareti nel volo).
- `node tools/solido.js [id] [--n 3000] [--gara] [--dett]`: rider di prova contro la geometria vera. `node tools/zfight.js [id]`: superfici alla stessa quota.
- Strati (core.js `strato(k)`): terreno 1, pareti .5-1.5, strada 0, figlie -1, frecce -2, piastre -3, ombre -4, segni -5. Nei materiali del kit: `mat:{pat:'stone', po:-1}`.
- Le figlie troppo piegate all'imbocco si addolciscono da sole (`addolcisci`). `near`/`back` in play.js danno la quota vera anche dove le strade si torcono. Dal bordo pista si entra anche in una strada che sta rientrando (senza premio). Chi cade su un'altra strada ci atterra (`sotto`).
- Camera: near .6; `focus.w` = posizione del rider, serve a far sparire gli oggetti piccoli fra camera e rider.
