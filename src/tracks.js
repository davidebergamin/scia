/* Tabella delle piste per i controlli di plausibilità. DA AGGIORNARE quando cambiano le mappe:
   min = tempo totale minimo credibile in secondi, lap = giro minimo credibile, laps = giri.
   Una pista che non è qui ma ha il file public/maps/<id>.js viene accettata con i valori DEF. */
export const DEF = { min: 45, lap: 14, laps: 0 };
export const TRACKS = {
  nuvola: {}, giungla: {}, neon: {}, vetro: {}, castello: {}, vulcano: {}, anello: {}, iride: {}
};
/* Ordine usato dalla sfida settimanale (solo piste sicuramente presenti). */
export const WEEK_TRACKS = Object.keys(TRACKS);
/* Varianti della sfida: il gioco legge solo l'id. */
export const MODS = [
  { id: 'purezza', name: 'Purezza', desc: 'Niente oggetti: conta solo la guida' },
  { id: 'lunare', name: 'Gravità lunare', desc: 'Salti lunghissimi, atterraggi da calcolare' },
  { id: 'nebbia', name: 'Nebbione', desc: 'Si vede poco: vince chi conosce la pista' },
  { id: 'folle', name: 'Rivali folli', desc: 'I rivali corrono al massimo' },
  { id: 'acrobata', name: 'Acrobata', desc: 'I trick caricano il doppio' },
  { id: 'vento', name: 'Vento forte', desc: 'Raffiche laterali a tempo' }
];
