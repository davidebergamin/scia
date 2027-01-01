# Quattro mappe nuove (v3.4) — incarico
Gioco: Scia, corse arcade su hoverboard per telefono, puro Three.js r160, mappe in `public/maps/<id>.js`.
Leggi prima: AUTORE.md (come si scrive una mappa), KIT.md (pezzi pronti), API_GIOCO.md. Come esempio di struttura guarda UNA mappa esistente (giungla o neon), non tutte.

## Cosa vuole Davide (parole sue, riassunte)
Mappe creative, swag, uniche, belle e piacevoli da guidare, mondi concreti o fantasy. NON troppo piene: "poche cose, quelle giuste, fatte bene", "ambientazione molto swag ma di contorno", "troppe cose che si muovono danno fastidio". Percorso principale largo e leggibile, da derapare. Non deve sembrare che il personaggio vada dritto da solo.

## Regole vincolanti
1. **Percorso**: 3600-4600 m, giro 60-80 s. Mezza larghezza 10-20 m sulla strada (mai sotto 9), 60% in curva: sequenze di curve da derapata (raggio 45-110 m), tornanti larghi, S, una o due discese lunghe e spettacolari, dislivelli veri (almeno 70 m in totale). Niente rettilinei oltre 150 m, salvo la partenza.
2. **Massimo 3 zone speciali** per giro (acqua/lava, volo, rete di rail, interno...), 8-15 s l'una. Il paesaggio di base è UNO e si riconosce sempre. Niente zone 'dim'.
3. **Un grande simbolo** visibile da quasi tutto il giro (piramide, trono del demone, cancello d'oro, torre di cristallo) e 4-6 scene memorabili, non venti piccole.
4. **Attori** (cose che si muovono o si toccano in pista): massimo 2 tipi, massimo 6 pezzi in tutto, lenti e leggibili da 80 m, mai sulla linea di derapata. Scenografia animata: massimo 2 cose, lontane dalla strada.
5. **Scorciatoie**: 2 strade visibili + 1 segreto con l'ingresso APERTO e riconoscibile (`secret: true`, niente `cover`, niente `open`), mezza larghezza almeno 5.6. Almeno 2 rampe per i trick e 1-2 rail lungo la strada.
6. **Volo**: corridoio ampio (w 50, top 28), 4-6 anelli in tutto (il motore ne tiene uno ogni 125 m), ostacoli pochi e fermi.
7. **Peso**: meno di 75 draw call e 190k triangoli nel punto peggiore (`node tools/check.js <id>`), zero errori e zero ingombri in strada.
8. **Solidità**: ciò che sembra solido non si attraversa; `node tools/solido.js <id> --gara` con 8/8 arrivati, 0 blocchi, 0 cadute. Niente facce alla stessa quota (`node tools/zfight.js <id>`).
9. **Look**: stile cartoon con inchiostro come le altre; palette forte e coerente (max 4 tinte dominanti), cielo curato, luce che stacca la strada dallo sfondo. Cura grandi forme, silhouette e colori prima dei dettagli. Tutto originale: nessun personaggio, logo o luogo di altri giochi.
10. Testi in italiano. `music.style`: usa il tuo id.

## Ambiente
Cartella `/home/claude/scia34` (ramo v34), server http://localhost:8794 (se è spento: `cd /home/claude/scia34 && (setsid npx wrangler dev --port 8794 --inspector-port 9244 >/tmp/w34.log 2>&1 </dev/null &)`). Tocchi SOLO `public/maps/<tuo id>.js`. Le mappe sono già nominate in index.html e negli strumenti.
Prove senza browser: check.js, solido.js, zfight.js. Foto: `PORTA=8794 flock /tmp/gl.lock timeout 200 python3 tools/fotogiro.py <id> [l]` → `/tmp/chiaro/<id>.png` (32 foto per giro): SEMPRE dentro flock, la macchina ha 2 CPU ed è condivisa. Guardare le foto e rifare ciò che non è bello è il cuore del lavoro: almeno 3 cicli.
Niente WebFetch, niente strumenti che chiedono permesso, niente commit, niente pubblicazione. Procedi a tappe: prima percorso giocabile, poi grandi forme, poi dettagli; il file deve restare sempre funzionante.
Rapporto finale in italiano, massimo 10 righe: scene, numeri (giro, draw call, triangoli, solidità), cosa non va.
