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
31/12 v3.1.2, comprende il ramo v311 (da un'altra chat, partendo da 506e19b): posizioni online coerenti (classifica() unica, tempi su orologio comune), CF/urti contro il guidato, orologio del mondo wc() a 0,72, rail: vite()/fuori/gal/fr, HUD velocità in alto, mare/valanga, icona nuova. CHI LAVORA SULLA v3.2: unire main PRIMA di pubblicare, altrimenti queste correzioni spariscono.
