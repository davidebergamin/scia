# LIFE (public/assets_life.js) — creature, ostacoli vivi, pubblico, oggetti
Scheletri veri con animazioni a fotogrammi chiave cotte in texture e lette dal vertex shader. Un InstancedMesh = 1 draw call per specie+variante, ogni individuo ha fase, stato, avanzamento, velocità. Il tempo è quello di gara (`C.uni.uR`), quindi uguale per tutti i telefoni. Luce a gradini, foschia, zone e contorno come il resto del mondo.
**Davanti = +Z**: con `ry:0` in coordinate pista la creatura guarda chi arriva. Chi va nel verso di gara (animali che corrono avanti, colpi lanciati, comete, turbo) vuole `ry: Math.PI`.
Stati: `0` idle (ciclo) · `1` tell, preavviso (k 0→1, resta in posa) · `2` act, azione (k 0→1, parte dalla posa del tell) · `3` hit · `4` `5` cicli speciali. `k` nei cicli 4/5 = quanto è miscelato (usa 1).

## Uso nelle mappe
```js
const a = LIFE.actor(C, 'crab', { n: 4, hit:'bounce', at(i,t,o){ o.s=S0+i*8; o.x=6*Math.sin(t*.8+i); LIFE.cycle(o, t, 4, .6, .5, i/4); } }); // ostacolo: come C.actor. r, hgt, hit già pronti (sovrascrivibili). Lo stato hit parte da solo dopo un urto
LIFE.move(C, 'dragon', { at(i,t,o){ o.wx=..; o.wy=..; o.wz=..; o.ry=..; o.st=5; o.k=1; } });   // scenografia mobile, nessun urto (anche o.s/x/h)
LIFE.place(C, 'monkey', [{x,y,z,ry,sc,c,phase,st}|{m:C.frame(...)}], { v:2 });                 // fermi sul posto, zero CPU
LIFE.school(C, 'fish1', { at:[x,y,z], n:24, r:12, h:5, v:.35, sc:1, tint:[0xffffff,0xffb0ff] }); // banchi, stormi, sciami: tutto in GPU
LIFE.crowd(C, { a:0, b:2, x:15, h:0, rows:3, gap:1.35, rise:.8, empty:.1 });                   // tribune con ola che corre lungo la pista (max 4 draw call); oppure {list:[{x,y,z,ry}]}
LIFE.cycle(o, t, P, tell, act, fase, statoAct=2, statoTell=1);  // scrive o.st/o.k: ogni P s, tell secondi di preavviso, act secondi d'azione. Ritorna il tempo nel ciclo
```
Opzioni comuni: `v` variante, `lod` 1 = leggero (circa metà triangoli; automatico da 6 individui), `phase(i)`, `c` tinta (solo sulle parti tingibili). Per creature grandi vicine alla camera forzare `lod:0`.
Proiettili: a `k=.3` di act la noce lascia la mano della scimmia (`coconut`) e la palla quella dello yeti (`snowball`): crea un secondo attore con arco parabolico, poi il suo `act` all'impatto.
Drago che soffia: `cycle(o,t,P,1.3,2.2)` con base posato (stati 1 e 2 sfumano da 4; fuori dal ciclo metti `o.st=4;o.k=1`) e `dragonfire` con stesso `o.k` in stato 2, origine in `LIFE.mouth.perch` (o `.fly` con stato 5 e fuoco in stato 4). Zampe a y=0 da posato.
Flipper: `v:1` = paletta destra. Lampadario: perno a y=0, quindi h = soffitto. Talpa e pupazzo a molla sono innocui in idle: usa `o.sc`/`hit` o un `at` con `o.h` bassa se l'urto deve valere solo quando sono fuori.

## Uso libero (menu, oggetti, play.js)
`LIFE.make(nome,{n,v,lod,C})` o `LIFE.crab({...})` -> `{geo, mat, size, tris, r, hgt, hit, dur, loop, notes, setInstance}`; `LIFE.mesh(nome,{n,v})` -> InstancedMesh pronto. `LIFE.setInstance(mesh,i,matrix,{state,t,phase,speed,c})` (t = k), `LIFE.setState(mesh,i,state,k,phase,speed)`. **Senza `C` chiamare `LIFE.tick(secondi)` a ogni fotogramma**, serve una luce direzionale.
Attributo per istanza `aI` = (fase, stato, k, velocità).
Oggetti: `LIFE.item(id)` in mano, `LIFE.item(id,'act')` forma lanciata/attiva -> come make, più `state`. Id: impulso, dischi, scudo, turbo3, calamita, tamburo, fumo, nuvola, stella. Forme attive: impulso→volo (muso +z), dischi→`it_disco`, scudo→`it_bolla` (trasparente, act = scoppia), turbo3→`it_fiamma` (getto verso −z; `it_turbo3` con v 3/2/1 = razzi rimasti), tamburo→`it_onda` (setState(…,2,k) con k 0..1 in .7 s, raggio 1→9 m), fumo→`it_nube`, nuvola→tell si gonfia, act fulmine, stella→satelliti attorno al rider.
In play.js: `im('h_'+id, q.geo, 8, q.mat)` al posto di itemGeo, poi `LIFE.tick(X.time)`.

## Elenco (metri; triangoli lod0/lod1; stati con durata consigliata in secondi)
| nome | misura L×A×P | tri | r / hgt | hit | stato:durata | note |
|---|---|---|---|---|---|---|
| crab | 5.12×2.97×4.48 | 5676/2562 | 1.9 / 2.6 | bounce | 0:1.10 1:0.60 2:0.50 3:0.60 | cammina di lato (muovilo lungo x); tell alza le chele, act le sbatte a terra |
| turtle | 5.5×1.62×4.85 | 2974/1448 | 1.7 / 1.6 | bounce | 0:2.40 3:0.70 | nuota: muovila lungo z |
| fish1 | 1.35×3.7×2.64 | 1324/604 | 1 / 1.4 | none | 0:0.90 1:0.40 | tinta. tinta per istanza sul corpo; usalo con LIFE.school |
| fish2 | 2.31×1.9×2.18 | 1448/752 | 1 / 1.4 | none | 0:0.80 1:0.40 | tinta. tinta per istanza sul corpo; usalo con LIFE.school |
| fish3 | 1.22×1.36×3.28 | 1128/512 | 1 / 1.4 | none | 0:0.50 1:0.40 | tinta. tinta per istanza sul corpo; usalo con LIFE.school |
| sentinel | 2.17×2.5×4.2 | 2958/1640 | 1.3 / 2 | none | 0:1.40 2:1.00 | pesce guida del segreto: stella luminosa in fronte, act = invito (giravolta e lampo) |
| whale | 13.6×5.56×21.15 | 2532/1292 | 6 / 7 | none | 0:4.50 2:4.00 | eroe: 21 m, nuoto lentissimo; act = colpo di coda e capriola lenta; hero star = starwhale |
| starwhale | 17×7.23×26.44 | 5000/2416 | 7 / 8 | none | 0:6.00 2:4.00 | balena stellare 26 m: costellazioni accese, costole luminose |
| gull | 4.1×1.35×2.2 | 1904/1002 | 0.8 / 1.1 | none | 0:3.00 1:0.40 2:0.80 3:0.60 4:0.75 5:2.00 | idle = posato (si guarda attorno), 4 = in volo, tell/act = grido |
| octoarm | 1.9×10.34×1.86 | 2696/1216 | 1.5 / 7 | bounce | 0:2.60 1:0.90 2:1.00 3:0.60 | tentacolo 8 m che esce dall’acqua: tell si inarca indietro, act sferza a terra in avanti (+z, 6 m) |
| mole | 3.5×3.7×3.5 | 4310/2414 | 1.5 / 2.6 | bounce | 0:1.60 1:0.70 2:1.80 3:0.70 4:0.80 | talpa col caschetto. Idle = sottoterra, spunta solo la lampada che trema; tell = il terreno si gonfia; act = salta fuori e saluta (tienila 1,8 s); 4 = fuori che scava |
| bat | 3.94×1.5×0.91 | 1416/700 | 0.9 / 1.2 | slow | 0:0.42 3:0.50 4:3.00 | sciami con LIFE.school o move; 4 = appeso a testa in giù |
| angler | 3.4×2.95×4.21 | 2553/1697 | 1.8 / 2.4 | bounce | 0:1.80 1:0.80 2:0.80 | pesce abissale con lampada: tell = la lampada lampeggia, act = apre la bocca enorme |
| cart | 2.39×1.95×2.88 | 2252/1896 | 1.7 / 2.2 | bounce | 0:0.40 1:0.40 3:0.60 | v=1 pieno di gemme, senza = vuoto. Alto 1,75 al bordo: ci si può salire |
| beetle | 1.54×0.97×1.9 | 2110/1362 | 0.8 / 0.9 | none | 0:0.70 4:0.30 | tinta. scarabeo luminoso, tinta sul bagliore; idle cammina, 4 = vola |
| knight | 2.74×5.34×2.95 | 4530/2288 | 1.5 / 5 | spin | 0:1.00 1:0.70 2:0.90 3:0.80 | armatura vuota con pennacchio, 4,6 m con alabarda: idle marcia sul posto (muovila a ~2,4 m/s), tell alza l’alabarda, act colpo a terra davanti |
| ghost | 2.49×4.26×1.95 | 4018/2014 | 1.3 / 3.6 | slow | 0:2.40 1:0.80 2:1.60 3:0.70 | maggiordomo fantasma con candeliere: tell = inchino, act = indica la porta (verso +x); specchialo con ry |
| book | 2.22×0.6×2.31 | 870/566 | 0.9 / 1.2 | slow | 0:0.70 2:0.50 | tinta. libro volante, tinta sulla copertina; act = morde |
| chandelier | 4.66×9.19×4.68 | 5144/3016 | 2.6 / 3 | spin | 0:4.00 1:0.80 2:2.80 5:2.80 | perno a y=0, corona a −7…−9 m: appendilo al soffitto (h = quota soffitto). Idle oscilla lento, tell trema, act grande oscillazione laterale ±45° |
| rat | 0.87×1.08×2.89 | 2184/1104 | 0.8 / 0.9 | none | 0:0.36 4:1.60 | topo col formaggio: idle corre, 4 = ritto che annusa |
| dragon | 26.09×11.48×25.71 | 14363/7285 | 6 / 9 | spin | 0:1.70 1:1.30 2:2.20 3:1.60 4:3.60 5:1.70 | EROE. Lungo 27 m, apertura alare 26. 0 = volo; 1 = inspira (da posato, il petto si accende); 2 = soffia (posato); 3 = ruggito; 4 = posato che respira; 5 = volo soffiando. Bocca = LIFE.mouth, fuoco = dragonfire |
| dragonfire | 6.1×6.1×19.47 | 2772/880 | 3 / 4 | spin | 0:1.00 2:2.20 4:1.00 | getto di fuoco 16 m: origine nella bocca, asse +z in giù di 20°. act 0..1 = accensione, corpo, spegnimento; idle = nascosto; 4 = continuo |
| drone | 3.43×2.24×3.01 | 3068/1496 | 1.3 / 1.8 | bounce | 0:1.20 1:0.60 2:0.80 3:0.70 | fattorino volante col pacco e un occhio solo; tell = spalanca l’occhio e frena, act = sgancia il pacco |
| taxi | 2.61×2.49×5.01 | 1812/1412 | 2.4 / 2.6 | bounce | 0:1.80 1:0.70 3:0.70 | v 0-3: berlina, furgoncino, sportiva, bus tondo. Fari davanti (+z); tell = lampeggia e si alza |
| sweeper | 3.34×3.18×3.13 | 1746/1160 | 1.7 / 2.6 | bounce | 0:1.20 1:0.60 2:1.20 3:0.70 | robot spazzino con schermo-faccia e due spazzole: tell = sorpresa, act = giravolta spazzando |
| holokoi | 3.4×2.6×7.11 | 1156/568 | 2 / 2 | none | 0:1.80 | tinta. carpa olografica 5 m, tinta per istanza: falle nuotare fra i palazzi con move o school |
| train | 4.2×4.13×12.69 | 1152/1044 | 2.6 / 4.4 | launch | 0:0.50 1:0.80 | testa del treno 3,9×4,2×12 m, muso con faccia luminosa a +z. v=1 = carrozza centrale. tell = fari che crescono |
| monkey | 2.1×3.54×2.56 | 5106/2484 | 1.3 / 2.8 | bounce | 0:2.00 1:0.80 2:0.70 3:0.70 4:0.50 5:0.80 | v 0-3 = pelo e maschera. 0 dondola curiosa, 1 carica il lancio, 2 lancia (la noce lascia la mano a k=.3 → LIFE.coconut), 4 applaude, 5 tamburo/ballo |
| drum | 1.72×1.16×1.72 | 920/688 | 1.1 / 1.2 | bounce | 0:1.00 2:0.40 | tamburo della giungla: act = colpo (pelle che rimbalza) |
| coconut | 1×1×1.02 | 588/462 | 0.7 / 0.9 | spin | 0:0.70 2:0.50 | noce con faccina imbronciata, ruota in volo; act = si spacca a terra |
| toucan | 3×1.63×2.21 | 2416/1194 | 0.9 / 1.6 | none | 0:2.20 2:0.70 4:0.50 | idle posato che dondola il becco, 4 = vola, tell/act = verso |
| hippo | 3.47×3.33×6.25 | 3804/1708 | 2.2 / 2 | launch vy15 | 0:2.40 1:0.90 2:0.80 3:0.80 | nel fiume: schiena a 1,9 m che rimbalza (hit = gelatina). tell = soffia dalle narici e spalanca la bocca |
| butterfly | 1.36×0.1×1.02 | 132/88 | 0.5 / 0.5 | none | 0:0.38 | tinta. nuvole con school/place, tinta sulle ali |
| spiritdeer | 2.24×5.08×4.11 | 3894/1914 | 1.6 / 4 | none | 0:0.62 2:0.90 4:3.00 | tinta. cervo di luce, tinta per istanza: idle = galoppo, 4 = fermo che guarda, act = salto |
| spiritfox | 2.19×2.35×4.18 | 3480/1668 | 1.1 / 2 | none | 0:0.50 2:0.80 4:2.60 | tinta. volpe di luce con tre code: idle = corsa, 4 = seduta, act = capriola |
| boulder | 6.4×6.4×6.9 | 2912/1840 | 3.2 / 6.4 | push | 0:1.44 1:0.80 | masso del tempio 6,4 m con volto scolpito e rune: rotola da solo a 14 m/s in avanti (+z); per altre velocità usa aI.speed = v/14 |
| clown | 2.91×4.41×2.04 | 5818/3106 | 1.4 / 4 | bounce | 0:1.60 1:0.70 2:1.80 3:0.80 4:1.60 | pupazzo a molla dolce: idle = chiuso nella scatola che canticchia, tell = coperchio che trema, act = esce molleggiando (1,8 s), 4 = fuori che dondola |
| duck | 6.12×6.4×6.8 | 4888/2206 | 3 / 5 | bounce | 0:2.60 1:0.80 2:0.80 3:0.90 | papera di gomma gigante 5,5 m: galleggia, tell si inclina, act fa QUA e si schiaccia, hit = gomma |
| ball | 4×4×4.1 | 1568/878 | 2 / 4 | push | 0:1.40 | palla da biliardo 4 m: v = numero 1-9 (colore e cifra); rotola lungo +z a 9 m/s con aI.speed 1. Per farla andare di lato ruotala con ry |
| beachball | 4.14×4×3.98 | 1020/864 | 2 / 4 | push | 0:1.40 | pallone da spiaggia 4 m a spicchi, rimbalza e rotola (9 m/s) |
| soldier | 1.6×3.95×2.38 | 4172/2132 | 1.1 / 3.6 | bounce | 0:0.90 1:0.70 2:0.90 3:0.80 | soldatino a molla col tamburo: idle = marcia rigida, tell = si incanta, act = rullo, hit = si scarica |
| teddy | 2.32×3.16×2.93 | 4348/1924 | 1.3 / 3 | bounce | 0:0.90 1:0.50 2:0.90 3:0.80 | orsetto a molla coi piatti: idle = dondola camminando, act = piatti, tell = apre le braccia |
| toytrain | 1.93×3.66×4.33 | 1092/876 | 2 / 3 | bounce | 0:0.80 3:0.70 | trenino di latta con faccia: sbuffa a tempo; v=1 vagoncino regalo |
| flipper | 6.17×1.73×1.9 | 704/440 | 2.6 / 1.3 | push | 0:1.00 1:0.50 2:0.50 | paletta 5 m, perno nell’origine, punta verso +x (v=1: punta verso −x). tell = si illumina, act = schiaffo verso −z (avanti in pista) e ritorno |
| bumper | 3.66×2.33×3.66 | 2164/1002 | 1.9 / 2.2 | push | 0:1.40 2:0.60 3:0.60 | respingente a fungo con faccina: hit/act = si schiaccia, si allarga e lampeggia |
| yeti | 4.04×4.94×2.68 | 6307/3041 | 1.9 / 4.4 | bounce | 0:2.20 1:1.00 2:0.80 3:0.90 4:0.80 | yeti giocherellone 4,6 m: idle saluta, tell appallottola e carica, act lancia (la palla parte a k=.3 → LIFE.snowball), 4 = balla, hit = cade seduto |
| snowball | 1.5×1.5×1.51 | 628/420 | 0.9 / 1.6 | slow | 0:0.50 2:0.50 | palla di neve 1,5 m con spirale; act = si spappola |
| penguin | 1.79×2.33×1.35 | 3070/1474 | 0.9 / 1.8 | spin | 0:0.70 1:0.60 3:0.70 4:0.90 5:0.70 | idle = scivola di pancia (fila), 4 = in piedi che dondola, 5 = saluta, tell = si tuffa |
| owl | 4.6×2.27×1.48 | 2428/1246 | 1 / 2 | none | 0:4.00 2:0.80 4:0.80 | civetta delle nevi: idle posata (testa a 270°), 4 = vola |
| husky | 0.88×2.27×3.05 | 4156/2108 | 1.2 / 2 | none | 0:0.50 4:2.40 5:0.42 | idle = corsa, 4 = seduto che scodinzola e ulula, 5 = traina la slitta (corsa bassa) |
| avalanche | 51.06×17.73×18.79 | 9788/6132 | 14 / 14 | push | 0:2.20 4:1.60 | EROE: fronte di 44×15 m che ribolle verso +z (falla avanzare). act/4 = più alta; blocchi di ghiaccio e abeti rotolano davanti. Ripetila a fianco per tratti larghi |
| jelly | 4.08×6.39×4.08 | 4058/2012 | 2 / 5 | launch vy16 | 0:2.20 1:0.80 3:0.90 | tinta. medusa spaziale 5 m, tinta sulla cupola: rimbalza chi ci salta sopra; idle = pompa e sale, tell si gonfia, hit = gelatina |
| comet | 3.25×3.29×14.04 | 2702/1586 | 1.8 / 3.6 | push | 0:1.10 2:0.70 | tinta. cometa: testa in +z, coda 13 m dietro (−z), tinta sulla coda. act = impatto (scoppio di stelle). A terra accendi un pad |
| alien | 1.8×2.43×1.33 | 3232/1642 | 0.9 / 1.9 | none | 0:1.60 2:1.40 4:3.00 5:0.70 | marzianino v 0-2 (uno, due o tre occhi): idle saluta, act balla, 4 = galleggia, 5 = esulta |
| robot | 2.13×2.94×1.72 | 3584/1620 | 1.3 / 2.8 | bounce | 0:2.00 1:0.50 2:1.20 3:0.80 4:1.00 | robottino di servizio su ruota: idle bilancia, tell allarme, act saluta/indica, 4 = accende torce (segnalatore) |
| fan | 1.1×2.61×0.94 | 926/542 | 0.5 / 2 | none | 0:4.00 4:0.60 5:0.50 | tinta. spettatore (v 0 cappellino e dito, 1 capelli e sciarpa, 2 marzianino, 3 orso con bandierina), tinta sulla maglia. idle = tifo e ola secondo la fase, 4 = salta, 5 = applaude |
| it_impulso | 1.35×1.5×2.32 | 2938/1378 | 0.7 / 1.4 | none | 0:2.40 4:0.50 | cacciatore a energia: idle in mano, 4 = in volo (muso a +z: in gara usa ry=π), tell = aggancio |
| it_dischi | 1.4×0.85×1.52 | 2904/1374 | 0.7 / 1.4 | none | 0:2.40 | pila di tre dischi (in mano) |
| it_disco | 2.01×0.31×2.24 | 968/458 | 1.05 / 1.4 | none | 0:0.35 2:0.35 | disco singolo lanciato, Ø 2,1 m, gira da solo; act = rimbalzo sul bordo |
| it_scudo | 1.56×1.52×1.57 | 1292/546 | 0.7 / 1.4 | none | 0:2.40 | bolla con stemma (in mano) |
| it_bolla | 3.31×3.34×3.35 | 2016/960 | 1.6 / 1.4 | none | 0:2.40 2:0.40 | bolla attiva attorno al rider, Ø 3,3 m, trasparente: act = colpo parato (scoppia) |
| it_turbo3 | 1.21×1.61×1.18 | 542/274 | 0.7 / 1.4 | none | 0:2.40 | tre razzetti legati; v = quanti ne restano (3, 2, 1) |
| it_fiamma | 0.83×0.83×3.54 | 1008/406 | 0.6 / 1.4 | none | 0:0.30 2:0.80 | tinta. fiammata del turbo: ugello nell’origine, getto verso −z lungo 3,2 m (in gara ry=π); tinta |
| it_calamita | 1.26×1.51×0.49 | 2024/1060 | 0.7 / 1.4 | none | 0:2.40 4:0.60 | calamita con faccia, archi elettrici fra i poli; 4 = attiva (poli verso +z) |
| it_tamburo | 1.56×1.29×1.26 | 1772/1094 | 0.7 / 1.4 | none | 0:2.40 2:0.60 | tamburo da parata con mazzuoli: idle rulla piano, act = colpo (abbinalo a it_onda) |
| it_onda | 2.17×0.68×2.17 | 1136/796 | 6 / 1.4 | none | 0:1.00 2:0.70 | onda d’urto del tamburo: act 0..1 = anello che si allarga da 1 a 9 m a terra (dur .7 s); idle nascosta |
| it_fumo | 1.29×1.48×0.97 | 2072/1004 | 0.7 / 1.4 | none | 0:2.40 | fumogeno con nuvoletta furba (in mano) |
| it_nube | 3.4×2.66×3.37 | 1080/1080 | 2 / 1.4 | none | 0:2.20 2:1.40 | tinta. sbuffo di cortina che ribolle, Ø 3,6 m: act = nasce e si dissolve |
| it_nuvola | 1.68×1.83×1.15 | 2538/1084 | 0.7 / 1.4 | none | 0:2.40 1:0.70 2:0.50 4:1.40 | nuvoletta temporalesca imbronciata; tell = si gonfia e brilla, act = fulmine (6 m sotto di lei), 4 = segue il bersaglio |
| it_stella | 2.16×1.48×1.75 | 412/412 | 0.7 / 1.4 | none | 0:2.40 4:1.00 | supernova: nucleo di luce con raggi di cristallo e satelliti; 4 = attiva (attorno al rider: solo satelliti e raggi) |