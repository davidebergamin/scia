/* Scia snella: poche cose, scelte. Un solo posto decide cosa resta in ogni mappa, i file delle mappe restano interi.
   via     zone speciali tolte (la strada resta, nel paesaggio della mappa). Mai più di tre per giro
   attori  nome -> quanti: gli unici che si muovono o si toccano in pista. Gli altri non nascono
   mossi   scenografia animata ammessa; il resto è fermo
   spoglio scenografia tolta (nomi di tools/fotogiro e zfight) */
const SNELLO = {
  baia: { via: z => z.k === 'dim', attori: { 'boe giganti': 6, crab: 2, 'pilastri del volo': 3 }, mossi: /delfini|onda gigante|gorgo|fish|whale/, spoglio: /fiori giganti|prato|laghetti|arcobaleno|archi di fiori|isolette|mare di nuvole|trombe marine|spuma trombe|regata|aquiloni|lapilli/, sez: /battaglia|porta del cielo/ },
  giungla: { via: z => z.k === 'dim' || z.k === 'lowgrav', attori: { drum: 3, 'massi del fiume': 8, pestoni: 2 }, mossi: /ingranaggi/, surf: e => e[2].road === 'gjNotte' ? null : e, spoglio: /alberi spirito|felci luce|funghi luce|archi spirito|suolo spiriti/ },
  lunapark: { via: z => z.k === 'dim' || z.k === 'lowgrav' || z.k === 'conveyor', attori: { bumper: 5, 'isola di zucchero': 3, torre: 4, 'colonna di specchi': 3 }, mossi: /ruota panoramica|girandola|^giro/, spoglio: /^$/ },
  miniera: { via: z => z.k === 'dim', attori: { pinnacolo: 4, scoglio: 5, carico: 2 }, mossi: /ruote d|ruota maestra/, spoglio: /^lame$|archi di cristallo|carrelli fermi|mongolfiere/ },
  castello: { via: z => z.k === 'dim', attori: { fontana: 1, barile: 4, scoglio: 3, fiammata: 10 }, mossi: /drago|campana/, surf: e => e[2].road === 'cs_quadro' ? [e[0], e[1], 'cobble'] : e, spoglio: /lanterne di carta|nuvole volo|cerchi di pietra/ },
  neon: { via: z => z.k === 'dim', attori: { espresso: 24, isola: 2, taxi: 4 }, mossi: /espresso|carpa|danzatrice/, spoglio: /^$/ },
  ghiaccio: { via: z => z.k === 'dim', attori: { 'abete in pista': 6, 'guglie in volo': 8, isolotto: 2 }, mossi: /cabine|aurora|ruota/, sez: /canalone/, spoglio: /valanga|tavolo|polvere|fiume di neve|alberi travolti|tronchi volanti|sirene|cattedrali|zattere|orche|schegge/ },
  cosmo: { via: z => z.k === 'dim' || z.k === 'lowgrav' || z.k === 'drop' || z.k === 'indoor' || z.k === 'atmo' || z.k === 'glide' && (z.a < 30 || z.a > 80), attori: { medusa: 3 }, mossi: /pianeta|anelli/,
    surf: (() => { let a = null; return e => { a = a || e[2]; return e[2].road === a.road || e[0] > 89 || e[1] < 3 ? e : null; }; })(), sez: /^(balena|polvere|sottosopra|polvere nascosta|buco nero|gola|ghiaccio)$/, spoglio: /^balena$|costole|cuore|battito|^bocca$|^occhi$|pinne|^coda$|soffio|balenotteri|lucciole rail|^getti$|comete lontane|detriti|cereali|biscotti|colate|nuvolette|trenino|binario|chiave|mulini|paesino|cristalli scuri|lumi|pianeta giocattolo|cucchiai|tribune volanti|veli/ }
};
/* distanza minima fra due anelli di volo (m) e raggio minimo: pochi, larghi, da raggiungere con calma */
/* mappe senza voce qui sopra: nascono già snelle, valgono così come sono */
/* v3.7, bordi puliti: nome -> distanza minima (m) fra due pezzi uguali lungo la strada; 0 = via del tutto. Fiamme, aloni e pozze di luce seguono il loro oggetto. */
const DIRADA = {
  baia: { kelp: 15, coralli: 13, tavole: 45, conchiglie: 32, teli: 30, casse: 30, bandierine: 40 },
  castello: { ringhiera: 0, lampade: 46, bracieri: 62, 'bracieri fossato': 62, 'bracieri torre': 60, vessilli: 60, 'vessilli fossato': 70, aste: 60, 'aste fossato': 70, stendardi: 44, 'armature ferme': 44, botti: 42, 'botti giganti': 34, 'funghi luce': 34, zucche: 42, pentoloni: 42, credenze: 30, casse: 34, lampioni: 52, 'lampioni bosco': 56, gargolle: 40, candelabri: 30 },
  cosmo: { lanterne: 52, 'lampioni stella': 52, lampioni: 52, pennoni: 80, stendardi: 80, stelline: 30, 'elica di stelle': 40 },
  ghiaccio: { lastre: 20, lanterne: 56, cumuli: 26, cristalli: 24, pali: 52, penguin: 9, parapetto: 0, fari: 60, bandierine: 60 },
  giungla: { tikiTorch: 56, lampade: 50, liane: 40, lanterne: 46, macerie: 26, mensoloni: 40, totem: 60, jungleFlower: 20 },
  lunapark: { galleggianti: 9, bastoncini: 52, cornici: 26, premi: 30, bancarelle: 44 },
  miniera: { lanterne: 40, gemme: 24, staccionata: 0, lampioni: 52, barili: 40, casse: 40, dynamite: 50, telai: 0, erba: 20 },
  neon: { barriere: 0, segni: 0, 'lanterne canale': 46, clienti: 8, cespugli: 40, 'boe aeree': 60, vapore: 40, 'lanterne di pietra': 60, petali: 9, clima: 30, depositi: 30, proiettori: 40 },
  egitto: { 'colonne sommerse': 44, bracieri: 60 },
  fantasia: { lampioni: 60, stendardi: 90, casse: 40, alberi0: 20, alberi2: 20 },
  inferno: { lanterne: 64 },
  paradiso: { colonne: 50, cipressi: 28, aiuole: 34, 'alberi in fiore': 30 }
};
/* aspetto del cartello di curva: led = pannello luminoso con le frecce che corrono; altrimenti tavola [fondo, frecce, cornice] nei colori della mappa */
const CARTELLI = {
  neon: { led: 0x35f0ff }, lunapark: { led: 0xffe04a }, cosmo: { led: 0x9affd8 }, inferno: { led: 0xffa02e },
  baia: [0xffffff, 0x1c7fb8, 0xb9793f], giungla: [0xf2c14a, 0x4a2c14, 0x6b4324], miniera: [0xffc23a, 0x3a2214, 0x5f3a20], castello: [0x3a2c74, 0xffcf52, 0xc8952e],
  ghiaccio: [0xffffff, 0xd8383a, 0x3d5a9a], egitto: [0x174a8c, 0xffc640, 0xc98a2c], fantasia: [0x1f4fa8, 0xffffff, 0xd9a93a], paradiso: [0xffffff, 0xd2941e, 0xe8c062]
};
const ANELLI = { passo: 125, r: 6.4 };
