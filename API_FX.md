# FX: luce ed effetti (fx.js) — per chi fa le mappe, la fisica e la UI
Un solo passaggio finale disegna tutto il "look": inchiostro dalla profondità, cavità, bordo di luce dal sole, tono, retino, bagliore, raggi, velocità, gocce, portale. FX = 6 chiamate al massimo per gli effetti (particelle, anelli, scie, cupole, tempo, fiamme/derapata).

## 1. Aspetto della mappa: `def.look = { ... }` (tutte facoltative; sfuma da solo tra le zone)
| chiave | predef. | cosa fa |
|---|---|---|
| ink | .85 | forza dei contorni 0..1 (colore della superficie scurito, non nero). Ciò che brilla molto non ha contorno |
| inkFar | 95 | metri a cui il contorno è sparito |
| inkW | 1.25 | spessore |
| inkCol | viola scuro | tinta mescolata al contorno |
| cav | .75 | cavità: angoli interni più scuri, spigoli più chiari |
| rim | .6 | bordo di luce sulle sagome dal lato del sole (`def.sunDir`) |
| sat, con, lift | 1.14, .2, 0 | saturazione (protegge i colori già vivi), contrasto, nero alzato |
| light, shadow, split | pal.sun, pal.top, 1 | tinta delle luci e delle ombre (colori hex) e quanto |
| bloom, th | .7, 1.12 | bagliore e soglia (mappa piena di luci: th 1.3) |
| half, paper | 0, .25 | retino a puntini nelle ombre, grana di carta |
| rays, flare, ana | 1, 1, .25 | raggi del sole bucati dalle sagome, riflesso di lente (coperto = spento), strisce orizzontali sulle luci |
| wet | 0 | riflessi delle luci sulle superfici piane (neon .9) |
| cau, wob | 0, 0 | caustiche e ondeggiamento anche fuori dall'acqua (in `under` sono automatici) |
| drops | 0 | gocce fisse sull'obiettivo quando piove (max .4, copre la vista) |
| vig, ca | .22, 1 | vignetta, frangia di colore in velocità |
| weather | - | `'neve'` oppure `['neve', densità 0..1.4]` |

`def.grade` {sat,con,bloom,th} vale ancora. I predefiniti per id stanno in `FX.LOOKS`: `def.look` li sovrascrive chiave per chiave.
In `under` i contorni sono più leggeri e finiscono a 30 m, salvo `zona.look.inkFar`.
Zone: `zona.look = {...}` e `zona.weather = 'bolle' | ['bolle', .6] | null` valgono solo lì (anche `dimDef.look`). Senza niente: `under` = bolle, `indoor` = nessun tempo.
Leggibilità: ostacoli e bordi strada devono avere valore (chiaro/scuro) diverso dal fondo; l'inchiostro aiuta solo entro inkFar. Un fondo molto emissivo spegne contorni e cavità.

## 2. Tempo (nello shader, costo CPU zero)
neve, bufera, pioggia (con schizzi a terra), braci, cenere, spore, bolle, foglie, petali, polvere, lucciole, stelline, coriandoli.
`FX.weather(tipo, densità)` lo forza; `FX.weather(null)` lo spegne; `FX.weather()` torna automatico. Se lo usi, abbassa `def.air.n`: sono due sistemi distinti.

## 3. Effetti pronti: `FX.spawn(tipo, posV3, { col, vel, k, r, rt, u, f })`
`vel` = velocità da ereditare (di solito r.f × r.v: senza, l'effetto resta indietro), `k` quantità, `r` raggio, `rt,u,f` assi del rider (r.rt, r.u, r.f).
colpo, miniturbo, atterra, tuffo, schizzo, raccolta, segreto, coriandoli, fuochi, fulmine, impulso, cupola (r), bolla, bolle, foglie, petali, cristalli, neve, polvere, braci, cuori, note, nuvola, fumo, corrente (r), portale.
- `FX.emit(x,y,z, vx,vy,vz, colore, misura, vita, gravità, forma)`; forma = numero o `FX.SH.nome` (punto fumo stella scheggia coriandolo scintilla fiamma colpo goccia schizzo bolla foglia neve fulmine schiuma arco croce rombo petalo brace saetta spora pioggia corona cenere lampo nota cuore nuvola freccia cristallo anello). 0..6 come prima. Serbatoio unico di 520 con limite globale (circa 150 al secondo, chi conta poco si ferma prima): niente emissioni continue da oggetti fissi lontani.
- `FX.burst(pos, tipo, {col, vel, k})` come prima (hit, pick, land, smoke, boost, confetti, shard, star) o un tipo di spawn. `FX.parts.burst` invariata.
- `FX.ring(p, asseX, asseY, col, {r0,r1,life,delay,v,a,th,st})`, st: onda, polvere, schiuma, raggi, elettrico, magico, linee.
- `FX.dome(p, col, {r0,r1,life,v,st,follow})`, st 0 esagoni, 1 aura, 2 bolla che scoppia.
- Automatici: derapata per livello, turbo, atterraggi, ingresso in acqua e in volo, scie d'ala, rail, uso degli oggetti, scudo rotto, Supernova, calamita, segreto preso (r.sec), portale (r.dim).

- Ordine a schermo (automatico): ogni forma ha una misura massima (di norma 5% dell'altezza per metà figura, punti e gocce molto meno), dissolvenza sotto i 5 m dalla camera, e tutto si fa trasparente al 25% attorno alla strada davanti al rider. `parts.burst` riduce da solo le quantità (circa metà).
- Fiamma del turbo e ventaglio della derapata (blu 3 lame, arancio 5 lame con stella, magenta fulmini) sono disegni agganciati al board, non particelle. Gli spruzzi prendono il colore del liquido da `r.fluid`.

## 4. Schermo
`FX.portal(null, col)` transizione completa; `FX.portal(k, col)` tenuta a mano 0..1 (0 per lasciarla). `FX.mode('strada'|'acqua'|'volo'|'under'|'dim')` forza l'ambiente, `FX.mode()` torna automatico. `FX.look({...}, subito)`, `FX.drops(k)`, `FX.flash(col,a)`, `FX.shake(n)`, `FX.punch(fov)`, `FX.hit(ms)`.
Con "riduci movimento" del telefono: niente sfocatura, linee di velocità, onde, gocce, lampi.

## 5. Materiali per le mappe
- `FX.cones([{p, d, len, r0, r1, col, a}])` -> una Mesh di coni di luce volumetrica, da aggiungere al gruppo (p, d = V3).
- `FX.noInk(materiale)`: OBBLIGATORIO sui materiali trasparenti grandi (fumo, veli, vetri), altrimenti i contorni di ciò che sta dietro li attraversano. Solo per fusione normale, non additiva.
- Chi scrive ShaderMaterial opachi lasci alfa = 1: l'alfa del fotogramma è la maschera dell'inchiostro.
- L'ombra del rider segue `def.sunDir`: sole troppo basso = ombra limitata a circa 1 volta l'altezza.

## 6. Qualità e costi (per pixel del passaggio finale)
q3: colore 1, bagliore 1, profondità 10 (7 di colore ai bordi in velocità). q2: colore 1, bagliore 1, profondità 5. q1: solo colore e tono (niente bagliore). q0: diretto. Bagliore: 5 passaggi da 1/4 a 1/16. Senza profondità leggibile si passa da soli allo shader semplice con bagliore. `FX.drop()` scende di un livello.
