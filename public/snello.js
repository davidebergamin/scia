/* Scia snella: poche cose, scelte. Un solo posto decide cosa resta in ogni mappa, i file delle mappe restano interi.
   via     zone speciali tolte (la strada resta, nel paesaggio della mappa). Mai più di tre per giro
   attori  nome -> quanti: gli unici che si muovono o si toccano in pista. Gli altri non nascono
   mossi   scenografia animata ammessa; il resto è fermo
   spoglio scenografia tolta (nomi di tools/fotogiro e zfight) */
const SNELLO = {
  baia: { via: z => z.k === 'dim', attori: { 'boe giganti': 6, crab: 2, 'pilastri del volo': 3 }, mossi: /delfini|onda gigante|gorgo/, spoglio: /^$/ },
  giungla: { via: z => z.k === 'dim' || z.k === 'lowgrav', attori: { drum: 3, 'massi del fiume': 8, pestoni: 2 }, mossi: /ingranaggi/, spoglio: /^$/ },
  lunapark: { via: z => z.k === 'dim' || z.k === 'lowgrav' || z.k === 'conveyor', attori: { bumper: 5, 'isola di zucchero': 3, torre: 4, 'colonna di specchi': 3 }, mossi: /ruota panoramica|girandola|^giro/, spoglio: /^$/ },
  miniera: { via: z => z.k === 'dim', attori: { pinnacolo: 4, scoglio: 5, carico: 2 }, mossi: /ruote d|ruota maestra/, spoglio: /^$/ },
  castello: { via: z => z.k === 'dim', attori: { fontana: 1, barile: 4, scoglio: 3, fiammata: 10 }, mossi: /drago|campana/, spoglio: /^$/ },
  neon: { via: z => z.k === 'dim', attori: { espresso: 24, isola: 2, taxi: 4 }, mossi: /espresso|carpa|danzatrice/, spoglio: /^$/ },
  ghiaccio: { via: z => z.k === 'dim', attori: { 'abete in pista': 6, 'guglie in volo': 8, isolotto: 2 }, mossi: /cabine|aurora|ruota/, spoglio: /^$/ },
  cosmo: { via: z => z.k === 'dim' || z.k === 'lowgrav', attori: { medusa: 3 }, mossi: /pianeta|anelli/, spoglio: /^$/ }
};
/* distanza minima fra due anelli di volo (m) e raggio minimo: pochi, larghi, da raggiungere con calma */
/* mappe senza voce qui sopra: nascono già snelle, valgono così come sono */
const ANELLI = { passo: 125, r: 6.4 };
