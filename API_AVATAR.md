# API avatar, board e rider (avatar.js, boards.js, rider.js)
## AVATAR
- Codice: 35 caratteri [A-Za-z0-9_-], uno per campo. `decode(code)` accetta qualunque cosa e dà sempre un avatar valido; `encode(obj)`; `valid(code)` normalizza; `random(seed)` (numero o stringa, combinazioni già abbinate); `make({ht:'Alta',to:'Bomber',...})` dai nomi italiani; `name(k,i)`.
- `parts` = [{k,name,group,color,items:[{name,hex?}]}] (l'indice della voce è il valore); `groups` = corpo, viso, capelli, testa, vestiti, gadget. Copricapo: 29 (Aureola, Corna, Corona, Casco...), capelli 25, specie 8, sopra 16, sotto 9, scarpe 7, schiena 13, compagni 8.
- `presets` = 8 {id,name,av,bd}. `RIDERS[i]` = gli stessi, completi di suit, glow, st, tag, bio.
- `portrait(code,size,{full,bd,bg,emote})` -> dataURL (cache 160; ~60 ms la prima volta, chiamarne una per frame). Un solo contesto WebGL, chiuso dopo 15 s.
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
