# Secondo passaggio mappe
Le foto del giro reale (10 punti, gioco vero con HUD) sono in /home/claude/scia3/foto/giro_<id>.png. Rifalle quando serve: copia /tmp/me/giro.py in /tmp/<tuo nome>/, cambia le cartelle di uscita, `flock /tmp/gl.lock timeout 190 python3 ... <id> [l]`.
Obiettivi comuni:
1. Usa le librerie ora complete: ASSET_ENV.md (119 modelli) e ASSET_LIFE.md (48 creature animate, folla): sostituisci alberi, rocce, case, creature fatti in casa quando la libreria è migliore. Coerenza di stile: niente pezzi sfaccettati a poligoni enormi accanto a pezzi morbidi e dettagliati.
2. Riempi i vuoti: in ogni foto deve esserci primo piano, medio e landmark. Nessun tratto > 3 s senza qualcosa di memorabile.
3. Leggibilità: strada sempre più chiara/scura del contorno, curve anticipate da segni ambientali, uscite dei bivi evidenti, i segreti NO (togli cartelli TAGLIA/RAIL sui percorsi secret; tieni segni diegetici sulle alternative visibili).
4. Inquadratura: niente muri, soffitti o oggetti fra camera e rider (anche a camera alta/lontana, verticale e orizzontale).
5. Con il bug di play.js corretto (flowAt, tetto velocità) rimisura tempi e guadagni di bivi e segreti: segreti 1,5-3,5 s; se rendono meno, rendili più preziosi (accorcia, pad, aria, oggetto raro) e più difficili.
6. Pesi: con 8 rider ed effetti il gioco deve stare sotto 110 draw call e 320k triangoli: il mondo quindi sotto 80 e 210k nel punto peggiore.
7. Divertimento: rileggi la mappa da giocatore. Dove rido? Dove urlo? Cosa racconto a un amico? Rafforza quei 3 momenti; togli ciò che annoia o frustra.
Rapporto: massimo 6 righe.
