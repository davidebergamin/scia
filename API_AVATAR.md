# API avatar, board e rider (avatar.js, boards.js, rider.js)
## AVATAR
- Codice: 39 caratteri [A-Za-z0-9_-] (limite server 40), uno per campo. Campi nuovi SEMPRE in coda a `F`, voci nuove in coda alla loro lista. I codici da 35 (vecchi) restano validi: i campi assenti valgono corpo Neutro, nessun trucco, ciocche in tinta, posa Sciolta; su robot, scheletro e golem vecchi sopracciglia/capelli/barba restano spenti come prima.
- Campi in coda: `bo` Chi sei (Femmina, Maschio, Neutro), `mu` trucco, `h3` colore ciocche (0 = tinta unita), `po` posa (8). Il corpo cambia proporzioni (SEX in rider.js), mascella, occhi, ciglia, sopracciglia, labbra e taglio delle giacche. `sp` è la "Faccia": si combina con capelli, barba, trucco, segni, maschere e cappelli.
- `decode(code)` accetta qualunque cosa e dà sempre un avatar valido; `encode(obj)`; `valid(code)` normalizza; `make({ht:'Alta',to:'Bomber',...})` dai nomi italiani; `name(k,i)`; `random(seme, {bo})` (numero o stringa; `bo` tiene il corpo).
- `parts` = [{k,name,group,color,items:[{name,hex?}]}] (l'indice della voce è il valore). `show[k]` = indici delle voci curate mostrate nel garage; le altre restano valide nei codici e nei costumi. Se quella addosso non è fra le curate il garage la mostra per prima.
- `covers(code, parte)` -> chiavi dei pezzi che coprono quella parte (es. capelli sotto un berretto): il garage la mostra senza e offre "Togli".
- `costumes` = 16 {id,name,bd,av,old}: 8 nuovi e gli 8 look storici. `wear(code, costume, tutto)` cambia solo vestiti e accessori; con `tutto` anche faccia, pelle e capelli. Il corpo resta sempre il tuo.
- `presets` e `RIDERS` = gli otto look storici: ora SOLO per i bot. Il giocatore è `__g.lookMe(av, bd, seme)`: niente nome, posa o colori ereditati.
- `portrait(code,size,{fr,bd,bg,emote})` -> dataURL (cache 240). `fr`: head (di serie), face, hair, hat, full, cos, body, legs, feet, hand, back, pet. Un solo contesto WebGL, chiuso dopo 15 s.
- Capelli (avatar.js, `hair`): `scalp` attaccatura, `T` ciocche in coordinate [angolo, altezza, distacco], `mane`/`braid` lunghezze sulle ossa a catena. Sotto un copricapo restano frangia, basette e lunghezze; con cappuccio, zucca, squalo e casco spaziale le lunghezze escono davanti. `HVOL` = volume dei capelli, su cui si allargano cuffie, fascia, corona e orecchie.
## Garage e palco
- Garage: 8 categorie (corpo viso capelli testa vestiti extra costumi tavola), parti, una riga colori, griglia. Annulla copre anche i look salvati. `Garage.shown` = codice mostrato sul palco.
- `Stage.focus('all'|'head'|'hair'|'body'|'legs'|'feet'|'back'|'board')`: inquadratura misurata sul personaggio. Mentre il palco è aperto il renderer usa `Stage.dpr()` (fino a 2.5), indipendente dalla riduzione automatica della gara.
## BOARDS
10: saetta marea costole domenica prisma gemella squama gru manta rottame. {id,name,desc,st:{top,acc,man,air,wat} (1..10, somma 30),c:[principale,seconda,scura,luce]}. `BOARDS.by(id)`, `BOARDS.valid(id)`.
## new RiderMesh({av,bd,id?})
root, tilt, mesh, out, d, `pose(o,dt)`, `setLod(0|1)` (1 = < 2500 triangoli, senza contorno), `dispose()`. `RiderMesh.EMOTES` [{id,name}], `RiderMesh.USE` {oggetto: 'throw'|'drop'|'self'|'blast'}. Geometrie e texture condivise per av+bd.
Campi di `o` (tutti facoltativi), oltre a steer crouch air boost drift trick grind wall hit emp vy v pit idle menu:
- `wing` 0..1 ali (si aprono in .35 s anche passando di colpo a 1), `water` 0..1 (oppure mode:'acqua'): galleggianti/foil/pinne e posa surf
- `use` {id,t}: un oggetto NUOVO a ogni uso fa partire il gesto; `back` guarda indietro
- `hit` + `hitk`: 'spin' trottola, 'bounce' rinculo, 'launch' stella in aria, 'slow'/'emp' scossa. place3D legge `r.hk`: FISICA lo imposti quando stordisce (assente: 'spin', o 'launch' se vola)
- `win` 1 esultanza, `lose` delusione, `emote` id o {id}: wave dance flex sit point laugh (alias della Stage: ciao ballo festa via; anche balla, muscoli, siediti, indica, ridi, triste). place3D legge `r.emote`.
## Surf (liquidi) e trick nuovi
- `o.surf` 0..1 (o mode:'acqua'): in ~.4 s il corpo si ripiega, il guscio si apre a libro, prua e coda ruotano fuori, chiglia e pinne scattano. Guscio diverso per ogni board (`BOARD_KIT.HULL`). Vale anche passando di colpo a 1. Sulla prima apertura il rider fa il take-off (mani sulla tavola e balzo).
- `o.liq`: acqua magma birra soda melma cioccolata latte mercurio neon (`RiderMesh.LIQ` = {id:[r,g,b,incandescente]}, estendibile): colore del bordo luminoso; magma = bordi e sagome incandescenti. place3D legge `zone.fluid`.
- Posa: `steer` oltre ~.4 = bottom turn con mano sull'onda; `pit` > .06 = spinta sulla cresta.
- `RiderMesh.TRICKS` [{id,name,dove,d}] (d = durata consigliata, s). Aria: onefoot nosemanual darkslide nocomply impossible christair. Acqua: cutback (resta sull'acqua), aerial (in volo dall'onda), floater (sulla cresta). Si passano come gli altri: trick {id,t 0..1,dir}. Come rail: grind {id:'darkslide'|'nosemanual'}.
