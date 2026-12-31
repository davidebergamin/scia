# KIT di Scia v3 — riferimento per chi scrive le mappe (e per la fisica)
Esempio completo e funzionante da copiare: `public/maps/_prova.js`. Codice: `public/core.js` (non modificarlo: chiedi).

## 0. Ciclo di lavoro
```
node /home/claude/scia3/tools/check.js <id> [u]      # 1 s, senza browser né lock: errori, problemi, peso (con u: dettaglio dei draw call lì)
flock /tmp/gl.lock timeout 200 python3 /home/claude/scia3/tools/mappa.py <id> /tmp/<nome> [viste] [--land] [--shots] [--check]
   viste: 3.5 | 3.5:x=4,h=2,t=8 | 3.5:rev=1 (indietro) | k0:f=.4 (figlio 0 al 40%) | free:x,y,z>x,y,z@u     -> /tmp/<nome>/foglio.png
```
Guarda SEMPRE foglio.png in verticale e con `--land`. Usa check.js cento volte, il browser poche (è condiviso). `check.js` deve finire senza righe diverse da `info` (la mappa di prova sfora un po' il peso alla partenza, perché ha tutto in un giro solo: le vostre no).
File: `public/maps/<id>.js`, contiene solo `MAP({...})`; `<script src="maps/<id>.js">` va in index.html dopo legacy.js, al commento `<!--MAPPE-->`. Una mappa con lo stesso id sostituisce la vecchia. `hidden:true` la toglie dall'elenco.

## 1. Definizione
```js
MAP({ id:'baia', name:'Baia Corallo', sub:'...', blurb:'...', level:1, laps:3,
  music:{bpm:150,root:43,prog:[0,5,3,7],minor:false},
  pal:{ top,mid,hor,sun (cielo), fog, light,hemi,ground (luci), rim, road:'#hex',road2,line,alt,alt2 (fondo), trim,trim2,body (cordoli), sea1 (chiaro),sea2 (profondo) }, // ciò che manca ha un valore predefinito
  sunDir:[.5,.55,.45], sunI:2.3, hemiI:1.7,
  sea:'water'|'lava'|'clouds'|'grid'|'ring'|null, seaY:0, wave:.8,       // 'water' = mare vero con onde, bassifondi e battigia
  fogNear:150, fogFar:1300, fogH:1 (foschia bassa 0..1), fogY,
  sky:{cloud:0..1.2, stars:0..1.5, ridge:0|1|2, ridgeC, neb, aur}, planets:[{d:[x,y,z],r,ring,moon}], air:{n,col,size,v:[x,y,z],add,rain},
  pts:[[x,y,z],...],                 // spline chiusa. u = indice frazionario del punto. Partenza a u=0, che va verso pts[1]
  width:[[u,hw],...],                // MEZZA larghezza, da 5 a 22 (predef. 10)
  surf:[[ua,ub,'wood'],[ua,ub,{road:'sand',curb:{h:.7,n:5,g:.4,wave:1},trim:0x..,trim2:0x..}]],  road:'slab' (fondo predefinito),
  flow:[[ua,ub,.8]],                 // velocità consigliata: .8 tecnico, 1.2 discesa -> path.flowAt(s)
  bank:[[ua,ub,rad]],                // inclinazione a mano (+ = pende a destra; 1.2 = giro della morte a parete). bankK/bankMax: automatica
  pipe:[[ua,ub],[ua,ub,{side:1,h:7}]],  loops:[[u,raggio]], twists:[[ua,ub,giri]],
  ramps:[{u,x,hw,gap:35}], gaps:[[u,metri]], pads:[[u,x]], boxes:[u,...],
  zones, kids, nets, shots, mech, events:[{u,id}], start:{arch:true,stands:true},
  build(C){ ... }  oppure  *build(C){ ...; yield; ... } })   // con yield fra i blocchi il caricamento non si blocca
```
Fondi: `tiles moss asphalt glass slab basalt steel iride wood sand dirt cobble rails carpet snow`, oppure una funzione `(g,e,pal,rnd)` che disegna su canvas 512×1024 (g colore, e ciò che brilla). I tratti cambiano fondo con `surf`.
Curve: tornante vero = raggio ≥ 14 e ≥ mezza larghezza (restringi a 7-8). Metti i punti a distanza 25-60 m nelle curve strette, 80-120 nei rettilinei. `helix(cx,cz,r,giro0,giro1,y0,y1,n)` per le spirali: `...helix(...)`. Pendenza normale fino al 60%; oltre usa `drop`. Due tratti sovrapposti: almeno 8 m di dislivello (12 con sale).

## 2. Zone (a,b in u; b<a = passa dal traguardo)
Qualunque zona accetta atmosfera, con dissolvenza: `fog, near, far, light (0..1.5), tint (colore sole), hemi, ground, hemiI, sky (0 = cielo coperto dalla nebbia), hk (foschia bassa), cau (caustiche), air (pulviscolo)`. Solo atmosfera: `k:'atmo'`.
| k | cosa fa | opzioni |
|---|---|---|
| water | niente strada, si plana. Se la quota è entro 9 m da seaY diventa il mare; altrove il motore crea lo specchio | `amp` altezza onde (.3 calma, 1, 2 mossa), `slope:true` fiume in discesa, `wide` acqua oltre il bordo, `c,c2`, `flow` corrente, `buoys:false`, `y` |
| glide | volo libero con anelli e correnti disegnati dal motore. La linea della spline è il pavimento d'aria | `top` quota max, `w` larghezza TOTALE, `rings:[[u,x,h,r]]` (o automatici, o false), `ups:[[u,x,r,pow]]` |
| drop | caduta 80-200 m: la spline può scendere quasi a piombo. Anelli automatici | `w, top, rings, land:false` |
| railnet | la strada sparisce, restano solo i rail di `nets` | `w` |
| dim | mondo parallelo, vedi §5 | `dim:'nome'` |
| under | nebbia blu, caustiche, tubo di vetro automatico | `tube:false` oppure `{pad,h,c,rib,trim,step}` |
| indoor | luce e nebbia d'interno | vedi sotto |
| ice mud boostfloor lowgrav{g} conveyor{flow} | solo fisica: la decorazione è tua | `when(lap,time)` |
`under`/`indoor`: `view` metri visibili avanti e indietro (predef. 260): oltre, strada e gruppi sono spenti; vale da `m0` (25) m dopo l'ingresso a `m1` (90) m prima dell'uscita. `hide:['nome sezione','mare']` spegne altro. È così che si rientra nel peso: usalo.
Fai iniziare `under` dove la strada si immerge (quota = seaY), non dopo: sotto il pelo senza zona la nebbia resta quella dell'aria.
Il terreno passa SOPRA le zone indoor (a quota strada + `h`+3, con `h` predefinito 20: metti `h` nella zona se la sala è più alta) e si scava da solo in tutte le altre.
Drop: per una caduta di 90 m bastano 3 punti con 25-35 m di avanzamento orizzontale totale, poi 60 m di piano prima della curva.

## 3. Percorsi alternativi
```js
kids:[ {kind:'road',a,b, side,sideOut (±1, automatici), hw:5, via:[[x,y,z],...] (percorso tuo, in mondo), lift, m, e:66,o:70 (metri di stacco/rientro), road:'wood', pads:[[0..1,x]], zones:[{k,a:0..1,b:0..1,...}], atmo:{fog,near,far,light,sky:0}, under:true (galleria: il terreno le passa sopra)},
  {kind:'rail',a,b,side,lift}, {kind:'high',ramp:<indice in ramps>,b},
  {..., secret:true, cover:'waterfall'|'ivy'|'wall'|'holo'|'painting'|'dark'|'crates'|'planks', coverC, coverC2, coverH, coverOut:false},
  {..., open:(lap,time)=>lap>=1} ]                  // a sbarra chiusa finché è false; lap parte da 0
```
- Un segreto non ha cartelli né frecce e usa il fondo della pista. La copertura si mette da sola DOVE il figlio attraversa la parete, all'ingresso e all'uscita, alla stessa distanza della sala: con `cover:'wall'` è identica alle pareti di `C.room`. Si attraversa sempre; casse e assi volano via. Metti attorno falsi uguali con `C.curtain({a,b,side,type,x,h})`.
- Indizio piccolo: `C.clue('gull'|'glow'|'lantern'|'flowers'|'scratches'|'drops'|'dust', s, x, h, {c,r,ry})`.
- Dentro la galleria del segreto: `C.room({path:C.main.kids[i], a:0, b:1, kind:'mine', pad:1.6, portal:false})`: parte e finisce da sola dove c'è posto.
- `check.js` dice il guadagno in metri di ogni figlio.

Rete di rail:
```js
zones:[{k:'railnet',a:18.9,b:20.7,w:34}],
nets:[{a:18.9,b:20.7, c:0x9af0ff,c2:0x4a6aff,r:.3, lines:[ {pts:[[18.8,-5,.6],[19.3,-10,4],[20.72,-4,.8]]}, {pts:[...],secret:true}, ... ]}]   // [u, laterale, quota]
```
Le linee devono iniziare un po' PRIMA della zona e finire un po' dopo, a h≈.6-.8, così si sale e si scende a filo. Fra due linee vicine tieni ≤ 12 m di lato e ≤ 6 m di quota nei punti in cui vuoi che si possa saltare.

## 4. Kit C: posizionare
- `C.S(u)`->metri. `C.pos(s,x,h)`->V3. `C.frame(s,x,h,{up,ry,rx,rz,sc,path})`->Matrix4. x laterale (+ = destra), h sopra la strada. `up:true` tiene l'oggetto verticale. Il davanti dei modelli (+Z) guarda chi arriva.
- `C.along(ua,ub,passo,{x,h,side:0|1|-1|'alt',face:'road',up,ry,sc,c,rad,off})`->lista. x = distanza dal BORDO; `x:'mid'` = centro. sc/ry/c/h/x possono essere funzioni (j,lato).
- `C.q(x,y,z,scala|[x,y,z],ry,colore,rx,rz)` elemento in coordinate mondo.
- `C.inst(geo, lista, {mat,far,cell,name,order,pass})` disegna le copie, a blocchi. `C.one(geo,{pos,ry,rot,sc,m,mat,name})` pezzo unico. Dai sempre `name`: è quello che leggi in check.js. `pass:true` = si può attraversare (check lo ignora).
- `C.scatter({n,a,b,r:[min,max] dal bordo,geo|[geo,...],mat,rad,h,sc:[a,b],y:num|fn(x,z,yStrada),dy,min,max (quota),slope,gap,where:(x,z,y,s)=>0..1,tint:[...],side,blob,name})` sparge senza mai toccare una strada; senza `y` appoggia sul terreno.
- `C.section(nome,ua,ub,near,()=>{...})` gruppo visibile solo entro `near` metri dal tratto (predef. 220). TUTTA la scenografia va in sezioni, tranne terreno e sfondi lontani.
- `C.H(x,z)`, `C.slope(x,z)`, `C.free(x,z,r,y0,y1)`, `C.fbm(x,z,freq)`, `C.ridge(...)` (creste), `C.noise(x,z)`, `C.rnd()`.

### Liquidi
Zona `water` con `fluid:'acqua'|'magma'|'birra'|'cioccolata'|'melma'|'soda'`: superficie, bolle, schiuma e scia cambiano da sole; `c, c2, foam` per ritoccare. Anche `C.water({fluid})`, `C.fall(lista,{fluid})` e, per tutto il mare, `def.fluid`. Magma: aggiungi nella zona `tint:0xff9a50, hemi:0xc05a30` e qualche `C.glow`.

### Terreno, acqua, interni
```js
C.terrain({x0,z0,x1,z1, cell:9, h:(x,z)=>y, col:(x,z,y,pendenza,distStrada)=>0xhex, pat:'grass'|'sand'|'rock'|'snow', min:-24 (scarta i pezzi tutti sotto), bank:.9 (ripidità dello scavo), depth, fill:.6 (rialza fino alla strada), margin})
C.water({x,z,w,d,y}|{x,z,r,y}|{a,b,w}, amp,c,c2,alpha)      C.fall([{x,y,z,w,h,ry}],{c,c2,v})     // y = cima della cascata
C.room({a,b,kind:'gothic'|'box'|'barrel'|'cave'|'shed'|'mine', pad:3 (muro oltre il bordo), h, col,col2,floor,pat, ribs:{step,geo}|false, portal:'a'|'b'|false, open:'l'|'r'|'lr', noroof,
        lamps:{step,kind:'torch'|'lantern',h,c,r}, windows:{step,h,c,side,beam}, profile:(w,h,s)=>[[x,y],...], colAt:(k,s)=>hex, path})
C.tube({a,b,...})   C.curtain({a,b,side,x,h,type,c,c2})
```
La sala segue da sola larghezza e curve e lascia i varchi dove passano i figli. Fai combaciare le sale consecutive. `kind`: mattoni/metro = barrel, capanno/tendone = shed.
### Luce ed effetti (additivi: pochi e mirati)
`C.glow([{p,r,c}],k)` aloni · `C.pool([{s,x,r,c}],k)` pozze di luce sul fondo · `C.beam([{p cima,h,r,c,rx,rz}],k)` fasci · `C.blob([[x,y,z,r]])` ombre a terra · `C.sign({size:[8,3],draw(g,w,h){},m|pos,ry})` insegne.
### Materiali: `mat:` accetta un nome, un oggetto o un Material
Trame (coordinate mondo, solo oggetti FERMI): `stone brick wood plank rock sand grass snow metal roof plaster marble coral ice crystal`. Animati: `foliage` (vento), `creature` (parti animate), `flag float swim bob turn flame`. Oggetto: `{pat,anim,amp,win:['larg.,alt.','soglia','r,g,b','r,g,b','r,g,b'],m:{...}}` (win = finestre accese sui grattacieli, vedi legacy.js). Speciali: `C.flow(c1,c2,vel,alfa)` `C.holo(c)` `C.glass(c,k)` `C.lava()` `C.smat(frag,uniforms,opz)` (frag ha vU,vW,vN,vC,uT,ns(),haze(c,vW)).
### Forme: `C.lib(nome,{opzioni})` (in cache; colori sempre c, c2...)
Piante: palm jungleTree tree pine fern bigLeaf bush grass flower mushroom cactus · Roccia: rock cliff island gems stalactite boulder · Edifici: column arch tower wall house hut stall lamp lantern torch chandelier banner window statue skyscraper mineFrame rib · Oggetti: crate barrel chest boat ship buoy umbrella minecart cloud balloon gate · Mare: coral{kind:0|1} seaweed starfish · Creature: fish whale jelly turtle crab bird bat monkey knight ghost spikeBall person.
Le opzioni sono nelle firme in core.js (`grep -n "  palm(" public/core.js`).
Forme tue: `new C.Geo().add(geometria, colore, {t:[x,y,z],r:[x,y,z],s:[..],glow:0..2}).merge(altroGeo,{t,r,s}).ao(y0,y1,.5)`, poi passalo a inst/one/actor. Geometrie: `C.gB(w,h,d) gC(r1,r2,h,n) gK(r,h) gS(r) gT(R,r) gP(w,h) C.lathe([[r,y],...],n) C.sweep([[x,y,z],...],raggio|fn,lati) C.leaf(lung,larg,{up,droop,fold}) C.blob(r,seed) C.plate([[x,y],...],spessore,smusso) C.crystal(r,h) C.star(R,r)`.
Parti animate: in add aggiungi `{an:'walk'|'flap'|'wag'|'spinx'|'spiny'|'spinz'|'bob'|'pulse', pv:[perno], sp:giri/s, am:ampiezza, ph:fase}` e usa il materiale `creature`.

## 5. Mondo parallelo
```js
zones:[{k:'dim',a:21.1,b:23.3,dim:'spiriti'}]
C.dimension('spiriti',{portal:0x7affd8, pal:{top,mid,hor,sun,fog,light,hemi,ground,rim}, near,far,light,fogY}, ()=>{ ...scenografia, anche C.section... })
```
I due portali li crea il motore (velo animato con i colori dell'altra parte, visibile da lontano: mettilo in fondo a un rettilineo). Dentro: tutto ciò che sta fuori sparisce; fuori: tutto ciò che è nella dimensione sparisce. Per la fisica diversa sovrapponi una zona `lowgrav`/`ice` sullo stesso tratto. Il terreno normale dentro non c'è: porta il tuo.

## 6. Attori, scenografia mobile, meccanica
```js
C.actor({name,geo:C.lib('crab'),n:3,r:2,hgt:2.6,hit:'bounce'|'spin'|'push'|'launch'|'slow'|'none',sound,
  tell:{k:'shadow'|'ring'|'lane',c,r,len}|false,
  at(i,t,o){ o.s=C.S(1.5+i*.3); o.x=Math.sin(t*.7+i)*12; o.h=0; o.ry=Math.PI/2; /* o.sc o.on=false o.tell=0..1 o.path */ }})
C.move({geo,n,name,pass,at(i,t,o){ o.wx=..;o.wy=..;o.wz=..;o.ry=.. /* oppure o.s,o.x,o.h */ }})     // solo decorazione
C.school({at:V3,n,r,geo,sc,tint,h,v})                                                             // banchi, stormi: gratis per la CPU
C.onUpdate((now,dt,cam,time,focus)=>{})      // time = tempo di gara. Niente allocazioni qui dentro
```
`at` dipende SOLO da i e t (tempo di gara): niente Math.random, niente stato. Non metterli su atterraggi. ry=0 guarda chi arriva.
`mech:{reset(){}, step(r,dt,time,A){}}` con A={boost,launch,push,say,snd,path,hurt}: vedi BRIEF3.

## 7. Foto
`shots:[[u,laterale,h,imbardata°,beccheggio°,campo°],...]` 4 punti. Imbardata + = verso destra. `--shots` li mostra. `SHOT(track,i,cam)` posa la camera (in verticale allarga il campo) e restituisce il focus per world.update.

## 8. Regole che fanno la differenza
1. Peso, da check.js: ≤ 90 draw call e ≤ 240k triangoli di sola scena. Ricette: sezioni con near 150-250, `view` nelle zone chiuse, poche geometrie diverse × molte copie, `far` basso sulle piccole.
2. In verticale si vede una fetta stretta: riempi l'ALTO (archi, volte, torri, rami, cielo) e non solo i lati; ogni curva va annunciata da qualcosa di alto all'esterno.
3. Una fila regolare di oggetti a bordo pista ogni 8-20 m dà la velocità; alterna 2-3 forme.
4. Tre piani di profondità sempre: bordo, medio, sfondo riconoscibile.
5. Colori: fondo della strada sempre staccato dal terreno; accenti (`glow`) solo su ciò che conta.

## 9. Per la fisica e il gioco
- `track.now` = tempo di gara in secondi: impostalo a ogni passo (0 al via). `path.waveAt(s,x,t)`, `path.ground(s,x,t)`: senza t usano track.now.
- `world.update(now,dt,cam,focus)`, focus={path,s,lap} del rider inquadrato (senza, stimato dalla camera).
- `path.zoneAt(s)`->{k,a,b in METRI,ua,ub,...}|null; `zoneAt(s,'ice')` tipo preciso; salta 'atmo', dà 'dim' solo se non c'è altro. `when(lap,time)` lo controlla la fisica.
- `path.hwAt(s)` ovunque al posto di HW; in glide/drop/railnet vale w/2. `hole(s)` solo per i salti.
- Suolo: glide e drop 0 (pavimento d'aria), railnet −60 (si cade), water = onda.
- `track.rings=[{s,x,h,r}]`, `track.ups=[{s,x,r,pow,top}]`: disegnati dal motore, effetto dalla fisica.
- Reti: `track.nets[i].rails` (Path kind 'rail', con `.net`; sono anche in main.kids). `track.nextRail(rail,s,dir,max)`->{rail,s,dx,dy}|null (dir −1/1/0); `track.railNear(sPista,x,h,max)`->idem, per l'aggancio dalla strada; `rail.mainS(s)`, `rail.railS(ms)`, `rail.lxAt(ms)`, `rail.hAt(ms)`. L'oggetto restituito è riusato.
- Figli: `kid.open(lap,time)` sempre definita; `kid.secret`; `kid.cover={s,type,t}`; `kid.hwAt(s)`; i bordi aperti stanno in `path.edge` (prima `open`).
- `track.actors`, `track.actorState(a,i,t)`->o già riempito (riusato). Dopo un urto `a.bump[i]=track.now`.
- `world.wake(i,x,y,z,forza)` scie a V sull'acqua (i 0..7, y sul pelo). `path.flowAt(s)`. `track.mech`, `track.laps`, `track.events=[{s,id}]`.
- `scene.fog` è gestita dal motore: per l'inchiostro `world.fogMul` (1 = normale). `world.flash` 0..1 nel passaggio di un portale, `world.dim` nome del mondo, `world.onCover=kid=>{}`.
- `buildWorldAsync(track,p=>{})`->Promise<world>; `buildWorld(track)` sincrona. `MAPS[id]` tutte le definizioni, `TRACKS` quelle in elenco.

## 10. Cosa fa da solo il motore (aggiornamento)
- **Dissolvenza**: sezioni, pezzi unici, strada, cascate e luci entrano in 0,7 s ed escono in 0,35 s. Non serve più gonfiare `near`. `node tools/popin.js <id>` elenca ciò che compare in vista (SECCO = senza dissolvenza).
- **Istanze scelte una per una**: ogni gruppo di 4+ copie fermo e pesante manda alla scheda solo quelle inquadrate ed entro `far`. Quindi `cell` grande (meno draw call) non costa più triangoli. Vale anche per `LIFE.place` e le folle. `C.inst(...,{smart:false})` per escluderlo; se riscrivi le istanze a mano si spegne da solo.
- **Strada lontana** con un terzo delle righe oltre 160 m.
- **Fondi a funzione** in `road`/`surf`: ognuno ha la sua texture. **Pianeti**: dietro a tutto, anche con anelli.
- **Cascate** (`C.fall`, cover `waterfall`): disegno in metri, fili sottili anche da vicino.
