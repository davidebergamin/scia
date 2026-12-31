# ASSET_ENV: scenografie procedurali (public/assets_env.js, dopo core.js)

`const a = ENV.nome(opts)` -> `{geo, size:[l,h,p], box, tris, mat, lights:[{p,r,c}], falls:[{p,w,h,ry}], sockets}` (in cache: stesse opzioni = stessa geometria).

- Uso: `C.inst(ENV.palm({v:1}).geo, lista, {mat: ENV.palm({v:1}).mat})` oppure `C.one(a.geo, {mat:a.mat, pos, ry})`. Materiale: colonna "mat" (vuoto = normale). `creature` serve per le parti animate; `foliage` per il vento.
- Metri veri, base a y=0, davanti = +Z, percorsi lungo Z. `seed` cambia le irregolarità. `lod:1` = versione leggera per lontano e per le copie numerose.
- `lights` sono in coordinate locali: passarle a `C.glow` (trasformate con la matrice). `falls` va a `C.fall` per acqua animata.
- Grattacieli: `C.inst(geo, lista, {mat: ENV.winMat(C)})` per le finestre animate.
- Colori già dipinti e ombre cotte nelle pieghe (glow negativo): evitare `pat` sopra questi pezzi. `ENV.free()` libera la cache a fine gara.
- Budget: gli EROI vanno usati una volta sola; se due sono in vista insieme usare `lod:1` su quello lontano.

## Composizioni
- `ENV.skyline(seed,{n,r0,r1,a0,a1,y,h:[min,max],lod})` -> lista di grattacieli ad anello.
- `ENV.village(seed, tema, {n,r,lod})` -> lista per baia, miniera, ghiaccio, lunapark, giungla, castello, neon.
- `ENV.place(C, lista, {x,y,z,ry,s, ground:(x,z)=>y, free:false, rad, far, glow:false})` -> disegna una lista raggruppando le copie; salta da solo ciò che tocca la pista e aggiunge gli aloni. Accetta anche liste scritte a mano `[{name,opts,x,y,z,ry,s,mat}]`.
- `ENV.cliff({l,h,v,c,c2,top,d})` parete rocciosa a moduli.
- `ENV.kit` = mattoni riusabili (bb scatola smussata, rk roccia, stone, cry cristallo, tiles, coneTiles, sheet telo, puff chioma, frond, tube, def per nuovi pezzi).


## Baia Corallo (baia)
| nome | opzioni predefinite | misure l x h x p | tri | lod:1 | mat | note |
|---|---|---|---|---|---|---|
| stiltHouse | v:0, seed:0 | 9.3 x 12.1 x 8.8 | 4254 | 3014 |  | palafitta v0-3 (4 colori/tetti, 2 a due piani), piano a y=3,2, pali fino a -2,5 |
| umbrella | v:0 | 4.4 x 3.7 x 4.4 | 574 | 542 |  | ombrellone con sdraio, palla, frigo; v0-3 |
| palm | v:0, h:0 | 6.6 x 10.1 x 6.3 | 1518 | 1320 | foliage | v0-2 singole, v3 coppia incrociata; h altezza |
| surfShack | - | 8.5 x 5.3 x 6.6 | 3168 | 2720 |  | chiosco con tavole da surf e frutta |
| tikiTorch | flame:0xffa030 | 0.9 x 3.9 x 0.9 | 456 | 456 | creature | torcia-maschera, fiamma animata |
| pierSection | l:6, w:4, deep:5, lamp:1, seed:0 | 4.6 x 7.8 x 6 | 1602 | 1442 |  | modulo pontile lungo l su Z, piano a y=0, pali fino a -deep |
| rowboat | v:0 | 1.8 x 1.2 x 4.7 | 712 | 712 |  | barca a remi v0-2 |
| marketStall | v:0 | 6.2 x 3.8 x 3.1 | 4206 | 3974 |  | banco frutta v0-3 |
| shell | v:0, c:0 | 2 x 1.1 x 0.5 | 308 | 276 |  | v0 ventaglio, v1 tromba, v2 ostrica con perla |
| coral | v:0, c:0, h:0 | 2.6 x 2.6 x 2.6 | 1964 | 1856 | foliage | 8 forme v0-7 (ramo, tubi, gorgonia, cervello, piatti, dita, riccio, nastri) |
| sponge | v:0 | 2.4 x 2.1 x 2.6 | 672 | 672 |  | v0-2 |
| sunkenStatue | v:0 | 6.5 x 7 x 6.2 | 2839 | 2051 |  | v0 regina con coppa, v1 serpente marino |
| tunnelRib | w:13, h:12, c:0xe8f4f0, c2:0x2fc0d0 | 27.2 x 14.3 x 1.9 | 1764 | 1060 |  | costola tunnel di vetro, w metà luce; ogni 8-10 m |
| galleon | gap:7.3, l:46 | 30 x 36.9 x 56.4 | 17252 | 14652 | creature | EROE percorribile dentro lungo Z, corridoio libero 14 m x 9 m (gap), piano y=0 |
| lighthouse | r:17, h:46 | 58.6 x 74.3 x 56.2 | 15470 | 10184 |  | EROE cavo, raggio interno circa 16 m a terra; porta 14 m verso +Z, varco alto a -Z a y circa h*.7-.95 |
| paradiseIsland | r:12, v:0, flowers:1, trees:1 | 27 x 31.3 x 25.1 | 11364 | 6568 |  | isola sospesa, prato a y=0, cascate in falls; v cambia forma |
| giantFlower | h:8, c:0xff6aa8, v:0 | 8.7 x 11.7 x 7.9 | 1140 | 1140 | foliage | fiore gigante |
| seaRock | r:4, v:0, c:0x9a8078, top:0x5fae4a | 7.5 x 7.8 x 7.7 | 2432 | 924 |  | scoglio con muschio (top:0 lo toglie) |

## Miniere Lucenti (miniera)
| nome | opzioni predefinite | misure l x h x p | tri | lod:1 | mat | note |
|---|---|---|---|---|---|---|
| mesa | w:24, h:30, v:0, c:0xc8593a, c2:0xf0a060 | 30.7 x 30.8 x 31.8 | 11030 | 2966 |  | mesa a strati, w larghezza, h altezza |
| canyonArch | w:16, h:18, v:0, c:0xc8593a, c2:0xf0a060 | 54.1 x 32.9 x 16 | 4080 | 1140 |  | arco di roccia sopra la pista, w metà luce |
| mineSupport | w:11, h:9, v:0 | 25.3 x 10.8 x 2.8 | 1138 | 686 |  | telaio galleria, w metà luce; v1 cristalli, v2 cassa |
| headframe | h:24 | 19.7 x 32.9 x 13 | 5722 | 3462 | creature | EROE castelletto con ruote che girano e capanna argano |
| trestle | w:6, h:18, d:1.4 | 17.9 x 18.4 x 3 | 1092 | 424 |  | cavalletto ponte: piano a y=0, scende di h |
| mineTrack | l:8, broken:0 | 2.6 x 0.5 x 8 | 300 | 300 |  | binario lungo l (broken:1 rotto) |
| minecart | v:0, wheels:1 | 2.5 x 3.2 x 3.3 | 2690 | 1562 | creature | carrello pieno di gemme, ruote animate; v0-2 |
| crystal | v:0, c:0, c2:0, h:4, glow:1, base:1 | 3.2 x 4.1 x 4.5 | 1046 | 506 |  | 8 forme v0-7 (7 = stalattite, pende da y=0); c,c2,h,glow,base |
| oreVein | w:8, h:6, v:0, c:0xffc03a | 9.8 x 7.1 x 2.9 | 4652 | 1080 |  | parete con vena luminosa |
| geode | r:15, d:16, c:0xa060ff, c2:0x3fd8ff | 51.5 x 41.6 x 28.6 | 9556 | 4996 |  | EROE arco di geode, si attraversa lungo Z, r luce interna |
| waterWheel | r:5 | 5 x 12.1 x 13.8 | 1568 | 1480 | creature | ruota idraulica animata |
| dynamite | v:0 | 1.9 x 2.1 x 1.5 | 1144 | 1096 |  | cassa (v1 con detonatore) |
| steamLift | h:26 | 29.1 x 38.3 x 17.4 | 6824 | 5656 | creature | EROE piattaforma a y=0, luce 14 m, ingranaggi animati |
| minerHouse | v:0 | 7.8 x 8 x 8.7 | 2240 | 1254 |  | casa western v0-2 |

## Rocca del Drago (castello)
| nome | opzioni predefinite | misure l x h x p | tri | lod:1 | mat | note |
|---|---|---|---|---|---|---|
| tower | h:26, r:4, roof:0x3f5fa8, roof2:0x7a9ae0, v:0 | 11.6 x 45.5 x 11.5 | 3790 | 2694 | creature | torre con tetto conico (v1 con torretta) |
| wallSection | w:14, h:9, d:2.6, v:0 | 14 x 9.9 x 3.7 | 2564 | 1412 |  | muro merlato; v0 feritoie, v1 stendardo, v2 edera |
| banner | w:2.2, h:6, c:0xb02a48, sym:0 | 3 x 6.9 x 0.8 | 324 | 324 |  | pende da y=0; sym 0 drago, 1 stella |
| castleGate | l:16, open:1 | 40.5 x 48.5 x 26.5 | 16652 | 10940 | creature | EROE portone luce 16 x 12, ponte levatoio lungo l verso +Z |
| torch | flame:0xff9a2a | 0.5 x 2.1 x 0.7 | 232 | 232 | creature | da parete, muro a z=0; flame colore |
| column | h:12, r:1, v:0 | 3.3 x 11.9 x 3.3 | 1040 | 944 |  | colonna gotica dorata |
| gothicVault | w:11, h:15, d:10 | 24.3 x 15.6 x 11.7 | 2296 | 1272 |  | campata: w metà luce, h colmo, d profondità; ripetere a passo d |
| banquetTable | l:9, v:0 | 4.5 x 2.6 x 9.2 | 3030 | 2934 |  | tavola imbandita lunga l, piano a 1,36 |
| chandelier | r:2.8, drop:4 | 6 x 6 x 6 | 3108 | 3108 | creature | pende da y=0 di drop |
| fireplace | fire:0xff8a2a | 7 x 9.6 x 3.7 | 2992 | 2376 | creature | camino con teste di drago; fire colore |
| armor | v:0 | 2.3 x 4.5 x 1.5 | 1432 | 1400 |  | armatura v0-2 |
| bookcase | w:5, h:9, v:0, magic:1 | 5.8 x 10.5 x 2.8 | 3756 | 3628 | creature | scaffale con libri che fluttuano |
| stainedGlass | w:3, h:9, v:0 | 4.6 x 9.4 x 1.3 | 1644 | 1612 |  | vetrata v0-2 |
| spiralTower | r:16, h:40, turns:2, rw:0, cut:1 | 38.4 x 42 x 38.1 | 10040 | 7672 | creature | EROE torre in sezione con scala, r luce interna (cut:0 chiusa) |
| prisonCell | v:0 | 6.2 x 5.4 x 5.9 | 2144 | 1536 | creature | cella (v1 aperta) |
| painting | w:3, h:4, v:0, eyes:0 | 3.9 x 5.7 x 0.5 | 1264 | 1136 |  | v0 re, v1 dama, v2 mago, v3 paesaggio; eyes:1 occhi verdi |
| gargoyle | v:0 | 4.2 x 4.2 x 2.7 | 1844 | 1584 |  | v0-1 |
| bell | r:4 | 12 x 11.2 x 8.9 | 2108 | 1916 |  | campana gigante, bocca a y=0 |
| castleRoof | w:10, d:12, rh:7, c:0x3f5fa8, c2:0x7a9ae0, dormer:1 | 11.8 x 10.1 x 13 | 3548 | 1708 |  | tetto a falde con abbaino |

## Metropoli Zero (neon)
| nome | opzioni predefinite | misure l x h x p | tri | lod:1 | mat | note |
|---|---|---|---|---|---|---|
| skyscraper | v:0, w:14, d:12, h:70, seed:0 | 16.9 x 84.6 x 14.5 | 2234 | 1978 |  | 10 facciate v0-9; con ENV.winMat(C) le finestre si accendono e spengono |
| holoSign | v:0, w:5, h:5 | 3.4 x 8 x 1.1 | 308 | 276 |  | v0 verticale con glifi, v1 ciotola, v2 stella, v3 glifi, v4 gatto, v5 frecce |
| ramenKiosk | - | 8.3 x 7.9 x 5.7 | 4408 | 3464 | creature | chiosco con tende animate |
| metroTrain | l:18, head:1, c:0x29f0ff | 4.1 x 4.8 x 19.6 | 1364 | 1188 |  | carrozza lunga l, head:1 muso verso +Z |
| metroStation | l:12, w:7, v:0 | 8.7 x 9 x 12 | 1628 | 1404 |  | modulo banchina lungo l, piano 1,1, fronte +X |
| vending | v:0 | 1.5 x 2.7 x 1.1 | 608 | 576 |  | v0-3 |
| pipes | v:0, h:8 | 4 x 8.3 x 1.9 | 1588 | 1588 |  | tubi da parete |
| acUnit | v:0 | 2 x 1.7 x 1.2 | 420 | 388 | creature | ventola animata |
| cables | l:20, n:5 | 2.5 x 2.8 x 20.1 | 744 | 744 |  | cavi con lampade lungo Z |
| skyBridge | l:24, w:5, h:4.4, c:0x29f0ff | 6.1 x 5.6 x 24.4 | 1052 | 540 |  | passerella chiusa lungo Z, piano y=0 |
| highwayPylon | w:11, h:24, c:0xff2fa0 | 23.6 x 23.5 x 5 | 316 | 156 |  | pilone: strada a y=0, w metà larghezza, scende di h |
| rooftopGarden | w:14, d:12 | 14 x 6 x 12 | 3734 | 3064 |  | giardino pensile |
| antenna | h:16, c:0xff3a4a | 4.2 x 20.3 x 4.1 | 1312 | 1312 | creature | traliccio con luce pulsante |
| holoKoi | l:26, c:0xff5a8a, c2:0x29f0ff | 11.1 x 10.6 x 34.6 | 2072 | 2072 | creature | EROE carpa olografica animata lungo Z |
| holoDancer | h:26, c:0x29f0ff, c2:0xff2fa0 | 18.6 x 23.1 x 12 | 4204 | 4172 |  | EROE robot danzatrice alta h |

## Tempio delle Scimmie (giungla)
| nome | opzioni predefinite | misure l x h x p | tri | lod:1 | mat | note |
|---|---|---|---|---|---|---|
| giantTree | v:0, h:34 | 27.2 x 39.2 x 30.4 | 4580 | 4130 |  | colossale v0-2 (usare materiale normale, non foliage) |
| roots | r:5, v:0 | 10.3 x 2.7 x 9 | 1344 | 1284 |  | groviglio di radici |
| liana | l:10, v:0 | 2.4 x 10.6 x 1.5 | 1040 | 1040 |  | pende da y=0 |
| jungleLeaf | v:0, r:3 | 5.7 x 3.1 x 4.6 | 1036 | 1036 | foliage | v0 foglione, v1 agave, v2 palmetta |
| fern | r:2, v:0 | 3.5 x 1.5 x 3.3 | 702 | 540 | foliage | felce |
| jungleFlower | v:0, h:2.4 | 2.6 x 3.7 x 2.5 | 1260 | 1260 | foliage | v0,2,3 fiore gigante, v1 strelitzia |
| ropeBridge | l:20, w:5, sag:1.6 | 6.4 x 6.8 x 20.8 | 2948 | 2948 |  | lungo l su Z, estremi a y=0, freccia sag |
| treePlatform | r:6, v:0 | 12.8 x 11.3 x 12.5 | 4130 | 3842 |  | piattaforma tonda r con capanna, piano y=0 |
| drum | v:0 | 2.1 x 2.4 x 2.2 | 828 | 828 |  | v0-1 |
| templeBlock | w:3, h:2, d:2, v:0, lit:1, c:0x5affc0 | 3.1 x 2.3 x 2.4 | 636 | 532 |  | blocco con glifo v0-5 (lit:0 spento) |
| stoneHead | h:7, v:0, eyes:0x5affc0, open:0 | 6.1 x 7.4 x 5.3 | 3450 | 2594 |  | testa scimmia di pietra; open:1 bocca aperta |
| temple | eyes:0x5affc0 | 49.4 x 45 x 34.7 | 15884 | 13504 | creature | EROE piramide, portale luce 14 x 11 lungo Z |
| waterfallCliff | w:22, h:26, v:0, water:1 | 29.8 x 27.8 x 12.8 | 6188 | 2998 |  | parete con cascata (water:0 e usare falls) |
| roundBoulder | r:6 | 12.1 x 12.5 x 12.3 | 3744 | 3180 |  | masso che rotola, centro a y=r |
| totem | n:3, v:0 | 7.6 x 9.6 x 3.1 | 5045 | 4973 |  | n maschere |

## Luna Park di Mezzanotte (lunapark)
| nome | opzioni predefinite | misure l x h x p | tri | lod:1 | mat | note |
|---|---|---|---|---|---|---|
| coasterSupport | w:3, h:14, c:0xffffff | 9.1 x 14.1 x 4.8 | 1112 | 952 | creature | binario a y=0, scende di h |
| coasterCar | v:0 | 2.4 x 2.1 x 3.5 | 1100 | 940 | creature | v pari con faccia |
| ferrisWheel | r:22, cabs:12 | 44.6 x 49.4 x 11.8 | 8416 | 8128 | creature | EROE ruota animata; cabine a parte (sockets: angolo,r,y), giro 0.012 |
| ferrisCabin | c:0xffc83a | 3.9 x 3.7 x 3.9 | 760 | 760 | creature | appesa a y=0 |
| circusTent | r:11, h:15, v:0 | 27.8 x 20.4 x 31.6 | 2448 | 2416 | creature | v0-3 |
| mirrorFrame | w:5, h:8, v:0 | 6.8 x 10.3 x 1.2 | 1734 | 1670 | creature | specchio con giullare |
| pinBumper | r:2.6, v:0 | 5.8 x 2.8 x 5.8 | 1400 | 1400 | creature | respingente |
| pinFlipper | l:8, side:1 | 10 x 1.8 x 2.7 | 268 | 268 |  | perno nell'origine, side 1/-1 |
| pinTarget | v:0 | 3.4 x 3.5 x 1.4 | 660 | 564 | creature | bersaglio |
| pinballSet | - | 28.1 x 3.6 x 32.8 | 7288 | 7000 | creature | EROE gruppo dimostrativo completo |
| prizeStall | v:0 | 7.8 x 7.2 x 5.2 | 4624 | 4448 | creature | v0-5 |
| plush | v:0, h:5 | 3.7 x 4.6 x 2.9 | 1786 | 1786 |  | v0 orso, v1 coniglio, v2 gatto; h |
| cannon | r:4.4, l:16, tilt:0.62 | 15.4 x 17 x 22.6 | 5484 | 5452 | creature | EROE canna luce circa 7 m verso +Z; sockets[0] = bocca |
| balloons | n:7 | 3.1 x 5.6 x 3.1 | 1337 | 1305 | foliage | mazzo di n palloncini |
| lightArch | w:12, h:13, v:0 | 32.5 x 16.5 x 2.2 | 3016 | 1864 | creature | arco sulla pista, w metà luce |
| carousel | r:9 | 21.7 x 16 x 22.2 | 8964 | 8836 | creature | EROE giostra animata |
| duck | v:0, s:1 | 2.4 x 3.3 x 3.7 | 1448 | 1448 |  | v0 classica, v1 fiocco, v2 cilindro |

## Picco Valanga (ghiaccio)
| nome | opzioni predefinite | misure l x h x p | tri | lod:1 | mat | note |
|---|---|---|---|---|---|---|
| fir | v:0, h:0 | 6.4 x 11.4 x 6.3 | 608 | 608 | foliage | 5 abeti v0-4 (v2 con luci, v3 molto innevato) |
| snowDrift | r:4, v:0 | 8.9 x 1.9 x 8.2 | 832 | 832 |  | cumulo (v1 con roccia) |
| icicles | w:6, l:2.5 | 6.2 x 2.7 x 1.2 | 368 | 368 |  | pende da y=0 |
| chalet | v:0 | 13.6 x 11.6 x 11.7 | 4202 | 3686 |  | v0-3 |
| cableCar | c:0xe0483a | 4 x 6.9 x 9 | 974 | 750 |  | fune a y=0 |
| cablePylon | h:20 | 10.4 x 21.9 x 7.2 | 1080 | 760 |  | pilone |
| skiJump | w:9, l:46, h:30 | 26.1 x 55.7 x 54.7 | 3674 | 2266 | creature | EROE rampa larga 2w, stacco a z=0 y=0, cima a z=-l |
| iceArch | w:11, h:13, v:0 | 36.1 x 21.8 x 8.4 | 4360 | 1812 |  | w metà luce |
| iceColumn | h:14, r:1.6, v:0 | 6.9 x 15.2 x 6.8 | 1616 | 440 |  | colonna di ghiaccio |
| giantSnowman | h:24, door:1 | 22.3 x 31.7 x 21.2 | 4667 | 4379 |  | EROE con porta di ghiaccio (door:0 senza) |
| skiSign | v:0 | 3.4 x 4.7 x 2.2 | 586 | 586 |  | frecce |
| frozenFall | w:10, h:20, v:0 | 23.4 x 21.8 x 9 | 6090 | 3438 |  | cascata ghiacciata |

## Strada delle Comete (cosmo)
| nome | opzioni predefinite | misure l x h x p | tri | lod:1 | mat | note |
|---|---|---|---|---|---|---|
| toyPlanet | v:0, r:8 | 18.7 x 18.6 x 18.3 | 5796 | 5418 |  | v0 bosco, v1 e v3 anelli, v2 e v5 crateri, v4 innevato; centro a y=0 |
| gemAsteroid | v:0, r:4 | 9.6 x 8 x 9.1 | 3834 | 882 |  | v0-5, centro a y=0 |
| starWhale | l:90, rw:12, rh:14 | 70.2 x 24.3 x 109.6 | 14752 | 13408 |  | EROE percorribile lungo Z, rw metà luce, testa a +Z |
| portalRing | r:12, c:0x5ad8ff, c2:0xff6ae0 | 37.6 x 37.6 x 3.4 | 10610 | 8178 | creature | EROE anello, r luce interna, centro y=0 |
| comet | r:2, c:0x5ad8ff | 3.8 x 4.3 x 21.7 | 856 | 652 |  | coda verso -Z |
| satellite | v:0 | 15.2 x 5.3 x 5.1 | 1568 | 1568 |  | v0-5 |
| crystalSupport | h:12, c:0x9a6aff, c2:0x5ad8ff | 5.6 x 12.2 x 5.1 | 1456 | 808 | creature | pende da y=0 |
| blackHole | r:14, c:0xffb04a, c2:0xff4ab0 | 61.2 x 23.2 x 62 | 3216 | 3216 | creature | disco animato nel piano XZ |
| cliff | l:40, h:22, v:0, c:0xa08470, c2:0xe0c49a, top:0x6fbf4a, d:7 | 45.3 x 23.8 x 14.4 | 5520 | 1988 |  | GENERICO parete lunga l su X, alta h, fronte +Z; c,c2,top |
