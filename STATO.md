# STATO v3 (coordinatore)
Fase 1 consegnati: ACCOUNT, AVATAR (aggiunge surf), MOTORE (manutentore, BUG.md), FISICA, UI. In corso: ASSET-AMBIENTI, ASSET-CREATURE, LUCE.
Fase 2: tutte le 8 mappe consegnate (prima stesura). Ora secondo passaggio artistico + FISICA collaudo + LUCE pulizia effetti.
Fase 3: togliere maps/legacy.js; id e tempi minimi in src/tracks.js; anteprime reali public/preview/<id>_1..4.jpg e <id>.mp4 (def.shots, ffmpeg); collaudo; bilanciamento; prestazioni; escludere _lab*, _prova; BUG.md; deploy (D1 "scia" binding DB; modulo schema.sql; run_worker_first /ws/* /api/*; _headers).
Ramo git v3 in /home/claude/scia3. main = v2.1 online. Test Chrome sotto `flock /tmp/gl.lock`.
v2.2 online (main).
02:00 UTC: inviate critiche passo 2 a tutti gli autori (PASSO2.md), manutenzione a MOTORE, FISICA (collaudo+camera+velocità), LUCE (pulizia), UI, ACCOUNT (tracks, bundle, deploy.md).
Dopo: anteprime foto/video, bundle, D1, deploy su scia-beta poi scia, rapporto.
02:00 UTC nota: ACCOUNT fermato perché bloccato su permesso WebFetch, ripartito senza. Regola per tutti: niente WebFetch stanotte.
D1 creati: scia = f5654bfd-57b4-4608-9332-b4b7d939b2a9 ; scia-beta = 6a7b8e0f-cdde-4fc4-9862-701dfd7bc789 (schema ancora da applicare).
04:15 UTC: crediti finiti 02:25-03:20, ripresa 04:15. Consegnati passo 2: LUCE, MINIERA. Da chiudere: tutti gli altri (interrotti).
04:25 UTC: inviata CHIUSURA.md a tutti gli interrotti. Poi: anteprime, bundle, beta, scia.
04:50: tools/anteprime.py funziona (foto+clip). Rifare per tutte le 8 mappe quando gli autori hanno chiuso, poi bundle e beta.
04:41: beta pubblicata OK (API e D1 rispondono, 41 file). dist con CSP parte senza errori. MOTORE chiuso. Aspetto FISICA, UI, ACCOUNT, 7 mappe.
COSMO chiuso (min 46).
05:02: chiusi FISICA(ultimo giro bilanciamento in corso), NEON, LUNAPARK, BAIA, GIUNGLA, COSMO, MINIERA, MOTORE, LUCE. Mancano CASTELLO, GHIACCIO, UI, ACCOUNT. Faccio anteprime.
05:13: tutti chiusi tranne ultimo giro FISICA. Resta: fix ui.js Account.result, anteprime miniera/castello/ghiaccio, collaudo finale orizz/vert, bundle, beta, scia.
05:27: tutto chiuso. Collaudo finale coordinatore, poi beta e scia.
05:35: online 5 giocatori ghiaccio OK (host uscito, classifica identica, 0 errori). Ora giri orizzontali, poi beta/scia.
05:55: pacchetto definitivo; pubblico beta (repo v3b2) poi scia.
05:45: v3 PUBBLICATA su scia (repo Artifacts v3b2, commit 80ad749, D1 scia). Prossimo: rifiniture v3.1 e rapporto.
05:40: v3 verificata online su scia. In corso: agente 'giocatore critico' (misura da principiante e corregge). Poi rifare bundle, beta, scia (repo nuovo v3b3) come sopra.
06:40: v3.1 (principianti, bivi, derapata, armature, attori vicini) pronta: beta/scia repo v3b3.
06:28: v3.1 ONLINE e verificata su scia (repo v3b3, commit 7693acf). Restano solo rifiniture facoltative: telefono vero, Google client id, galleria miniera u15.
31/12 09:30 UTC, v3.2 in corso: ACQUA_VOLO.md (4 agenti mappe) + nuovo creatore avatar (1 agente). Poi: versione piste per i record, anteprime, bundle, beta, scia.
10:40 UTC: fatti da me: musica.js (DnB), sblocco audio iPhone (audio.js), volo pilotato e derapata (play.js), bBack a destra, record locali v1 archiviati. Al deploy: UPDATE records/ghosts/weekly SET track=track||'@1' su D1 scia. In corso: 4 agenti mappe, avatar/garage, QA menu.
10:55 UTC: nuovo agente SOLIDITA/CAMERA/ZFIGHT (core, play, fx, camera, tools/spazio.js|solido.js|zfight.js: rilanciarli a mappe finite). Dopo: revisione mia dei punti poco chiari, 40 foto per mappa.
11:00 UTC: v3.1.1 ONLINE (ramo v311: audio, musica, derapata, bBack) mentre v3.2 e' in lavorazione in scia3 (ramo v3).
10:42 UTC: ambiente riavviato. Chiusi: ghiaccio, cosmo, lunapark, miniera. In corso: baia+giungla, castello+neon, avatar/garage, QA menu, solidità. Io: revisione chiarezza (/tmp/me/chi.py).
11:22 UTC: chiuse TUTTE le mappe. tracks.js aggiornato. guida frecce + camera volo in game.js. In corso: avatar/garage, QA menu, solidità. Poi: passata chiarezza, spazio.js, anteprime, deploy, SQL record @1.
11:35 UTC: agente CHIAREZZA su maps/. In corso anche avatar, QA menu, solidità.
12:20 UTC: SOLIDITA' motore chiusa. Due agenti mappe: CHIAREZZA (neon miniera cosmo ghiaccio), SOLIDO2 (lunapark castello baia giungla). Alla fine: node tools/spazio.js obbligatorio.
12:36 UTC: MENU chiuso (tap.js a touchend, ecc). Restano AVATAR, CHIAREZZA, SOLIDO2.
AVATAR e CHIAREZZA chiusi; resta SOLIDO2.
31/12 v3.1.2, comprende il ramo v311 (da un'altra chat, partendo da 506e19b): posizioni online coerenti (classifica() unica, tempi su orologio comune), CF/urti contro il guidato, orologio del mondo wc() a 0,72, rail: vite()/fuori/gal/fr, HUD velocità in alto, mare/valanga, icona nuova. CHI LAVORA SULLA v3.2: unire main PRIMA di pubblicare, altrimenti queste correzioni spariscono.
13:50 UTC: v3.2 = v3 + main(v3.1.2) uniti, collaudati. Pubblicazione repo v320. BAR neon segue wc() (0,72).
13:45 UTC: v3.2 ONLINE su beta e scia (repo v320, main=v3). Record vecchi in D1 archiviati come <pista>@1 e settimana@1 (per ripristinare: togliere '@1'). Mancano: prova su iPhone, id Google.
## v3.3 (1/1/2027, richieste di Davide) — IN CORSO, ramo v3
Meno roba e più guida: max 3 zone speciali a mappa, pochi attori, scenografia di contorno ferma, percorso largo. Via: coppe (solo statistica nel profilo), eventi casuali, valanga, cubi con alone, layer d'acqua sopra la galleria della baia, muri dipinti davanti ai segreti (ingressi aperti e visibili). Volo più manovrabile con anelli radi e grandi, acqua da surf reattiva, più distacco se non si guida, chat vocale (WebRTC), modalità fantasma in evidenza. Pubblicare quando finito.
1/1 01:35 UTC: v3.3 pronta: motore snello (snello.js), volo diretto, segreti aperti, niente valanga, chat vocale P2P, 4 mappe nuove (egitto, fantasia, inferno, paradiso) con musica, giungla con 2 traversate di liane. Collaudo ok. Deploy repo v340.
1/1 01:30 UTC: v3.3 ONLINE su beta e scia (repo Artifacts v341, import con depth:1 perché la storia supera 40 MB). Record baia/ghiaccio della v3.2 archiviati come @2.

## v3.5 (1/1/2027, richieste di Davide): guida vera
Sterzo: GU e guida() in play.js, il rider ha una direzione sua (r.lv), la strada non lo porta più. Muri e ostacoli: botta(), attori sempre solidi, scenografia in carreggiata solida da maps/solidi.js. Derapata = più aderenza e carica il Turbo. Niente pedali (provati e tolti: Davide non li vuole).
Motore: raddrizza() per voli e acqua, esse:[[ua,ub,amp,onde,hw]], mare calmo sotto le strade (calma/uFz), cartelli di curva in segnali(), via frecce guida, tappeti e nuvole. Camera da inseguimento nel mondo.
DOPO OGNI MODIFICA ALLE MAPPE: node tools/solidi.js; node tools/spazio.js; node tools/guida.js (fermo/princ/medio/bravo); python3 tools/registra.py <id> --foto 12; python3 tools/scatti.py <id>.
1/1 12:00 UTC: v3.5 su scia-beta (commit 375a793, main=v3=v35). NON ancora su scia: pubblicazione sul link vero in attesa del sì di Davide. Artifacts pieno (100 MB, 12 copie vecchie): si pubblica leggendo i file da GitHub con browser-rendering/content in UNA richiesta (limite 1 ogni 10 s), impronte verificate. Al deploy su scia: UPDATE records SET track=track||'@3' WHERE track NOT LIKE '%@%' (4 righe, D1 scia).
1/1 16:38 UTC: v3.5 ONLINE su scia (commit 375a793), ok di Davide. Record NON toccati: 14 attivi, fatti sulle piste v3.3 (erano 4 a mezzogiorno). Archiviarli come @3 solo se Davide dice sì, e solo quelli con data precedente alla pubblicazione (16:38 UTC).

## v3.6 (1/1/2027, richieste di Davide): controllo, rail veri, personaggi
- Sterzo: `GU` in play.js, lo stick decide la velocità laterale (`lat`, `k`, `grip`); `dem` .7 = la curva spinge fuori meno. Chi guida da solo usa `stick()`. Velocità circa -7%.
- Bordi: strusciare frena in continuo (50 -> circa 35 m/s) e non blocca. Ostacoli: `botta(..., ost)` toglie quasi tutto e `r.botT` rallenta la ripartenza.
- Rail: tragitti in `public/vie.js`, generati da `node tools/vie.js [id]`, controllo `--prova`. Dopo: `node tools/solidi.js; node tools/spazio.js; node tools/guida.js`.
- Camera nei salti: `ak` in game.js, resta bassa dietro al rider. Pose `JUMP` in rider.js.
- Personaggi: maglie `fino` per giocatore, palco e ritratti; `AVATAR.pulito()` toglie dai codici vecchi i pezzi eliminati.
- Cambi di superficie: `sfumatura` in core.js. Frecce dipinte sulla strada tolte.
- Record: quelli online fatti sulle piste vecchie NON sono stati toccati (serve il sì di Davide).
1/1 sera: v3.6 su scia-beta (commit 8dffd51). Su scia c'è ANCORA la v3.5: pubblicazione bloccata dal controllo permessi, serve l'ok di Davide. Record non toccati.

## v3.7 (1/1/2027, richieste di Davide): bordi puliti e sterzo nuovo
- Cartelli: UNO per curva vera (`segnali` in play.js), nel punto che guardi entrando. Colori per mappa in `CARTELLI` (snello.js), `led` = pannello luminoso con frecce che corrono. Cartelli RAIL e SEGRETO tolti.
- Bordi: `DIRADA` in snello.js (nome -> distanza minima, 0 = via); fiamme, aloni e pozze seguono il loro oggetto (`setaccio` in core.js).
- Sterzo: `sposta` in game.js. Il centro non va cercato: tornando indietro il dito vale 1,8 volte. `GU.strada` lat 22, k 9.5, dem .6. La camera resta un passo indietro di lato (`cl`), così il personaggio si sposta sullo schermo.
- Online: v3.7 su scia e scia-beta (commit 0128103), ok di Davide. Record non toccati.

## v3.8 (1/1/2027, richieste di Davide): bordi leggeri e sterzo regolabile
- Bordo: 50 -> circa 45 finché lo tocchi, niente scossa. Un oggetto solido attaccato al guardrail si comporta da bordo (`scena` in play.js). Gli ostacoli veri fermano ancora.
- Impostazioni > Guida: Sensibilità del dito (`steer`), Velocità di spostamento (`lat`), Raddrizzamento (`rit`), Ripristina. Salvate sul telefono. Base circa 10% meno sensibile della v3.7.
- Online: v3.8 su scia-beta; su scia c'è la v3.7.

## v3.9 (1/1/2027, richieste di Davide): braccia naturali, derapata controllabile
- Pose del menu rifatte (`MENU` in rider.js): mai braccia incrociate. Mani e gomiti non entrano nel busto, il gomito non salta da un lato all'altro (`mem` in `limb`).
- Creare un personaggio non fa partire nessuna animazione. Righe nere sul palco: erano NaN nei fasci di luce su iPhone (`pow` di un numero negativo in stage.js).
- Derapata (`GU.derapa`): lo stick decide la velocità laterale anche qui; a stick fermo tiene la linea. In derapata lo stick ha sempre la corsa piena (`inp.d`).
- Sensibilità: il vecchio 0,7x è il nuovo normale (`BASE` in game.js); i valori salvati si convertono da soli (`sv`).
- Online: v3.9 su scia (commit cb09e93). Da ora si pubblica sempre direttamente su scia. Record non toccati.

## v3.10 (1/1/2027, richieste di Davide): sterzo più morbido
- Sensibilità di base -11% (`BASE` .62). Derapata: `lat` 11,5 (era 17), e girando dall'altra parte cambia lato in 0,2 s (prima 0,6 e solo a fondo corsa).
- Online su scia.

## v3.11 (1/1/2027, richieste di Davide): derapata ampia, sterzo calmo
- Davide vuole la DERAPATA più sensibile e che sposti di più (`GU.derapa` lat 22, k 8) e lo STERZO normale meno sensibile (`BASE` .52). Non confondere le due cose.
- Online su scia.

## v3.12 (1/1/2027, richieste di Davide): derapata = sterzo normale, appena più lenta
- `GU.derapa` lat 16,5: usa lo stesso comando dello sterzo (`inp.x`), circa 12% più lenta. Segue le impostazioni del giocatore.
- Trick, cambi di rail, surf e cambio lato della derapata guardano quanto è girato il dito (`c.sd`, `voglia` in play.js), non la sensibilità: con lo sterzo calmo non scattavano più bene.
- Online su scia.

## v3.13 (1/1/2027, richieste di Davide): rail di traverso, derapata a 3 livelli
- Rail: `GRD` in rider.js, la tavola è SEMPRE di traverso col filo al centro. Via le pose di punta; la posa non cambia più da sola.
- Derapata: chi gioca non cambia lato da solo, deve lasciare e rifarla. Il controsterzo allarga soltanto (x .6).
- Tre livelli a TEMPO (1 / 2,2 / 3,7 s sul dritto, più in fretta in curva). Colori `DC` in fx.js (azzurro, arancione, viola-rosa) su fiamma del turbo, scintille, tasto Derapa e anello del tasto Turbo (`#dlF`). `r._tl` tiene il colore sulla spinta.
- Online su scia.
2/1/2027 v3.14: il tasto Turbo NON si ricarica più con la derapata (solo spinta quando la lasci); le altre ricariche di chi gioca valgono il 45% (RIC in play.js). Un oggetto speciale alla volta: se ne hai uno la cassa resta lì. Fiamma unica dagli ugelli in rider.js (uD = colore del livello, niente più strisce in fx.js jet), in acqua attaccata alla coda (bind.zt), alfa 0 = niente contorno. Tachimetro = v*2 (circa 100 km/h, 135-150 in turbo). Braccia: gomito mai teso (mx .925), molla morbida ARM, inerzia su sterzo/salti, mani più basse. Rivali x.984 (lunapark x.975 in più).
   Tolto il lampeggio da intoccabile (nascondeva il personaggio dopo giravolte, colpi e cadute): ora bagliore (po.inv).
2/1/2027 v3.15: fiamma rifatta morbida in fx.js jet (kind 0), una per ugello, agganciata con RiderMesh.ugello; i coni del modello solo nei menu e da lontano (po.jet). Tachimetro v*3.25, massimo 250. Tifosi dell'arrivo rifatti in core.js (sei tipi). In corso: 12 agenti mappe + 1 personaggi in /home/claude/wt/<id>, rami ag-<id>, regole in /tmp/ag/REGOLE_MAPPE.md: da unire, rigenerare spazio/solidi, pubblicare come v3.16.
2/1/2027 v3.16: baia, castello, egitto, miniera revisionate dagli agenti (rami ag-*); correnti invisibili da vicino; niente inchiostro sulla strada (alfa .5 nei materiali road, mi/ms in fx.js); bordi puliti fra strade con lo stesso fondo.
2/1/2027 v3.17: personaggi rifatti (rider/avatar/boards, 8 rivali a tema), cosmo e ghiaccio revisionate, anelli di volo trasparenti da vicino. Mancano: fantasia, giungla, inferno, lunapark, neon (agenti al lavoro), paradiso.
2/1/2027 v3.18: fantasia, giungla, inferno revisionate; bare() in core.js senza assi di strada fra due zone contigue. Mancano lunapark, neon, paradiso.
2/1/2027 v3.19: TUTTE le 12 mappe revisionate (lunapark, neon, paradiso); bordo fra pavimentazioni = curva pulita con filo chiaro (core.js, sf). Da fare con calma: miniera, 3 rail sfiorano i tralicci (da prima); grafiche e sagome delle tavole; idee in IDEE.md.
