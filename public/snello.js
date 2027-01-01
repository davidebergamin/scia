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
const ANELLI = { passo: 125, r: 6.4 };
