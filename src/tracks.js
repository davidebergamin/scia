/* Tabella delle piste per i controlli di plausibilità.
   lap = giro minimo credibile in secondi, laps = giri predefiniti (gli stessi di def.laps nella mappa).
   Il tempo di gara minimo è lap * giri. Stime già ridotte del 12%: se una mappa si accorcia o la guida diventa più veloce, abbassarle.
   Una pista che non è qui ma ha il file public/maps/<id>.js viene accettata con i valori DEF. */
export const DEF = { lap: 25, laps: 3 };
export const TRACKS = {
  baia: { lap: 52.8, laps: 3 }, giungla: { lap: 54.5, laps: 3 }, lunapark: { lap: 51.9, laps: 3 }, miniera: { lap: 47.5, laps: 3 },
  castello: { lap: 41, laps: 3 }, neon: { lap: 42.7, laps: 3 }, ghiaccio: { lap: 54.6, laps: 2 }, cosmo: { lap: 47.5, laps: 3 },
  egitto: { lap: 50, laps: 3 }, fantasia: { lap: 50, laps: 3 }, inferno: { lap: 50, laps: 3 }, paradiso: { lap: 50, laps: 3 }
};
/* Sfida settimanale: le mappe ruotano in questo ordine, le varianti pure; insieme coprono tutte le 48 coppie prima di ripetersi. */
export const WEEK_TRACKS = Object.keys(TRACKS);
/* Varianti della sfida, realizzate in play.js e game.js: il gioco legge solo l'id. */
export const MODS = [
  { id: 'purezza', name: 'Purezza', desc: 'Niente oggetti: conta solo la guida' },
  { id: 'lunare', name: 'Gravità lunare', desc: 'Salti lunghissimi, atterraggi da calcolare' },
  { id: 'nebbia', name: 'Nebbione', desc: 'Si vede poco: vince chi conosce la pista' },
  { id: 'folle', name: 'Rivali folli', desc: 'I rivali corrono al massimo' },
  { id: 'acrobata', name: 'Acrobata', desc: 'I trick caricano il doppio' },
  { id: 'vento', name: 'Vento forte', desc: 'Raffiche laterali a tempo' }
];
