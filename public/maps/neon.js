(() => {
/* Metropoli Zero: un giro in verticale dentro una città che non ha un piano terra.
   Ritmo: 128 bpm. La musica parte 3,52 s prima del via, quindi la battuta si calcola dal tempo di gara. */
const BAR = 240 / 128, OFF = 3.52, CI = 0x29f0ff, MA = 0xff3d9a, AM = 0xffb03a, RO = 0xff4a3a;
/* fase dei ponti: battuta 0/1 e frazione. All'ultimo giro il cambio avviene al doppio del tempo */
const beatK = (t, lap) => (t + OFF) / (lap >= 2 ? BAR / 2 : BAR);
/* pannelli del ponte: [lunghezza, lato in cui è acceso il gruppo ciano (-1 sinistra, 1 destra, 0 = intero)] */
const PANELS = [[36, 0], [32, -1], [28, 1], [38, 1], [30, -1], [32, 1], [30, -1], [36, 0]];
const lines = (g, e, l) => { for (const [x, w, c, d] of l) for (const q of [g, e]) { q.fillStyle = c; if (d) for (let y = 0; y < 1024; y += d) q.fillRect(x, y + d * .2, w, d * .55); else q.fillRect(x, 0, w, 1024); } };
const speck = (g, r, n, a, b) => { for (let i = 0; i < n; i++) { g.fillStyle = r() < .5 ? a : b; g.fillRect(r() * 512, r() * 1024, 2 + r() * 4, 2 + r() * 3); } };
const RD = {
  tetto(g, e, p, r) { g.fillStyle = '#343850'; g.fillRect(0, 0, 512, 1024); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? '#3b405b' : '#30344b'; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } speck(g, r, 900, 'rgba(255,255,255,.06)', 'rgba(0,0,0,.2)'); g.fillStyle = '#ffb82e'; for (const x of [0, 478]) for (let y = 0; y < 1024; y += 64) { g.beginPath(); g.moveTo(x, y + 34); g.lineTo(x + 34, y); g.lineTo(x + 34, y + 30); g.lineTo(x, y + 64); g.fill(); } lines(g, e, [[40, 7, '#29f0ff'], [465, 7, '#29f0ff'], [251, 10, '#fff4d8', 256]]); },
  facciata(g, e, p, r) { g.fillStyle = '#12305a'; g.fillRect(0, 0, 512, 1024); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const x = i * 128 + 5, y = j * 128 + 5, q = r(); g.fillStyle = ['#1b4f86', '#17426f', '#225f98', '#15395f'][q * 4 | 0]; g.fillRect(x, y, 118, 118); g.fillStyle = 'rgba(190,240,255,.16)'; g.beginPath(); g.moveTo(x, y + 118); g.lineTo(x + 70, y); g.lineTo(x + 105, y); g.lineTo(x + 35, y + 118); g.fill(); if (q > .7) { const w = q > .85; e.fillStyle = w ? '#7a4a1c' : '#175066'; e.fillRect(x, y, 118, 118); g.fillStyle = w ? '#ffc877' : '#7fe4ff'; g.fillRect(x + 6, y + 60, 106, 52); g.fillStyle = '#1a2238'; g.fillRect(x + 20, y + 76, 26, 36); g.fillRect(x + 70, y + 84, 30, 28); } } lines(g, e, [[6, 10, '#29f0ff'], [496, 10, '#29f0ff'], [252, 8, '#ffffff', 128]]); },
  metro(g, e, p, r) { g.fillStyle = '#c9cfcb'; g.fillRect(0, 0, 512, 1024); for (let j = 0; j < 16; j++) for (let i = 0; i < 7; i++) { g.fillStyle = ['#d6dbd6', '#bcc4c2', '#cbd1cc', '#b2bcbb'][r() * 4 | 0]; g.fillRect(i * 60 + 2, j * 64 + 2, 57, 60); } speck(g, r, 500, 'rgba(0,0,0,.08)', 'rgba(255,255,255,.2)');
    g.fillStyle = '#23262e'; g.fillRect(414, 0, 98, 1024); for (let y = 0; y < 1024; y += 40) { g.fillStyle = '#4a4038'; g.fillRect(422, y, 82, 18); } g.fillStyle = '#c8d2dc'; g.fillRect(434, 0, 8, 1024); g.fillRect(484, 0, 8, 1024); e.fillStyle = '#39444c'; e.fillRect(434, 0, 8, 1024); e.fillRect(484, 0, 8, 1024);
    g.fillStyle = '#ffc52e'; g.fillRect(396, 0, 16, 1024); e.fillStyle = '#7a4c08'; e.fillRect(396, 0, 16, 1024); g.fillStyle = '#a07a18'; for (let y = 0; y < 1024; y += 16) g.fillRect(400, y, 8, 6); lines(g, e, [[14, 10, '#ff7a2a'], [30, 4, '#ff7a2a']]); g.fillStyle = '#ff7a2a'; for (const y of [120, 632]) { g.beginPath(); g.moveTo(170, y + 90); g.lineTo(210, y); g.lineTo(250, y + 90); g.lineTo(210, y + 62); g.fill(); } },
  scala(g, e, p, r) { g.fillStyle = '#3a4050'; g.fillRect(0, 0, 512, 1024); for (let y = 0; y < 1024; y += 32) { g.fillStyle = '#6b7488'; g.fillRect(40, y, 432, 22); g.fillStyle = '#aeb8cc'; g.fillRect(40, y + 20, 432, 4); for (const q of [g, e]) { q.fillStyle = q === g ? '#ffd23a' : '#6a5010'; q.fillRect(40, y + 26, 432, 5); } } lines(g, e, [[8, 20, '#ff7a2a'], [484, 20, '#ff7a2a']]); },
  mercato(g, e, p, r) { g.fillStyle = '#3a2b3c'; g.fillRect(0, 0, 512, 1024); for (let j = 0; j < 32; j++) for (let i = -1; i < 9; i++) { g.fillStyle = ['#5a4250', '#4d3a4a', '#664a50', '#46344a'][r() * 4 | 0]; g.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } for (let i = 0; i < 16; i++) { const x = r() * 512, y = 60 + r() * 900, w = 30 + r() * 70, c = ['255,150,60', '255,70,120', '60,220,240'][r() * 3 | 0]; for (const q of [g, e]) { q.fillStyle = 'rgba(' + c + (q === g ? ',.28)' : ',.22)'); q.beginPath(); q.ellipse(x, y, w * .5, w, 0, 0, 7); q.fill(); } } lines(g, e, [[10, 8, '#ffb03a'], [494, 8, '#ffb03a']]); },
  auto(g, e, p, r) { g.fillStyle = '#272a3c'; g.fillRect(0, 0, 512, 1024); speck(g, r, 2200, 'rgba(255,255,255,.05)', 'rgba(0,0,0,.22)'); g.fillStyle = '#1d2030'; g.fillRect(60, 0, 40, 1024); g.fillRect(236, 0, 40, 1024); g.fillRect(412, 0, 40, 1024); lines(g, e, [[14, 10, '#ff8a2a'], [488, 10, '#ff8a2a'], [168, 9, '#fff0d8', 256], [335, 9, '#fff0d8', 256]]); for (const q of [g, e]) { q.fillStyle = q === g ? '#ff8a2a' : '#7a3608'; for (const [x, y] of [[84, 80], [256, 420], [428, 760]]) { q.beginPath(); q.moveTo(x - 24, y + 70); q.lineTo(x, y); q.lineTo(x + 24, y + 70); q.lineTo(x, y + 48); q.fill(); } } },
  giardino(g, e, p, r) { g.fillStyle = '#4a5a62'; g.fillRect(0, 0, 512, 1024); for (let j = 0; j < 12; j++) for (let i = 0; i < 4; i++) { g.fillStyle = ['#6d7f80', '#5f7274', '#7a8b88', '#556a6c'][r() * 4 | 0]; g.beginPath(); g.ellipse(i * 128 + 64 + (r() - .5) * 20, j * 85 + 42, 58, 38, 0, 0, 7); g.fill(); } for (let i = 0; i < 90; i++) { g.fillStyle = ['#ff9ac8', '#ffc4de', '#ff7ab4'][r() * 3 | 0]; g.beginPath(); g.ellipse(r() * 512, 10 + r() * 1000, 5, 9, r() * 3, 0, 7); g.fill(); } lines(g, e, [[10, 9, '#8affc8'], [493, 9, '#8affc8']]); }
};
//MECH
MAP({
  id: 'neon', name: 'Metropoli Zero', sub: 'Dal tetto al metrò, a tempo di musica', blurb: 'Tuffati dal grattacielo, salta sul treno, segui il ritmo sui ponti di luce', level: 3, laps: 3,
  music: { bpm: 128, root: 41, prog: [0, 3, 6, 5], minor: true, style: 'cyber' },
  pal: { top: 0x0a0c2c, mid: 0x2b1a66, hor: 0xd8487f, sun: 0xffb27a, fog: 0x2c1c5c, road: '#23253a', road2: '#2c2f48', line: '#29f0ff', trim: 0x29f0ff, trim2: 0xff3d9a, body: 0x23243c, sea1: 0x4a3aa0, sea2: 0x0c0a26, light: 0xc4c8ff, hemi: 0x7d84e8, ground: 0x8a3a80, rim: 0x6fd8ff, planet1: 0xffe2c4, planet2: 0xe08a9a },
  planets: [{ d: [.18, .36, .95], r: 230, moon: 1 }], sky: { cloud: .55, stars: .5, ridge: 2, ridgeC: 0x1c1448 }, air: { n: 420, col: 0xa8d0ff, rain: 1, v: [4, -46, 0] },
  sunDir: [-.35, .28, .85], sunI: 1.7, hemiI: 1.5, sea: 'grid', seaY: -70, fogNear: 110, fogFar: 950, fogH: .9, fogY: -4,
  road: 'asphalt', gloss: .5,
  pts: [[0, 200, 0], [0, 200, 55], [0, 198, 92], [0, 178, 108], [0, 120, 114], [0, 60, 120], [0, 22, 138], [0, 9, 175], [0, 7, 235], [20, 3, 298], [78, -5, 336], [143, -13, 324], [190, -16, 275], [205, -16, 205], [205, -16, 120], [203, -16, 45], [188, -15, -20], [212, -12, -80], [232, -6, -135], [214, 1, -190], [165, 5, -216], [122, 5, -200], [112, 5, -150], [82, 6, -118], [48, 6, -145], [36, 8, -196], [-6, 10, -228], [-75, 15, -238], [-145, 21, -224], [-200, 26, -182], [-234, 28, -120], [-238, 30, -62], [-238, 48, -26], [-238, 84, -18], [-238, 118, -10], [-238, 136, 26], [-236, 139, 80], [-259, 142, 135], [-314, 146, 158], [-369, 150, 135], [-392, 153, 80], [-369, 156, 25], [-314, 158, 2], [-240, 160, -2], [-180, 161, -28], [-153, 163, -90], [-140, 167, -180], [-128, 171, -290], [-100, 175, -362], [-50, 179, -392], [-8, 183, -350], [0, 188, -270], [0, 196, -170], [0, 200, -80]],
  width: [[0, 14], [1.6, 13], [7, 15], [8.6, 15], [9.7, 11], [11.5, 10], [12.8, 12.5], [15.4, 12.5], [16.6, 9.5], [18.6, 9], [19.8, 9], [20.6, 7.5], [24.6, 7], [25.8, 9], [29.4, 10], [30.8, 8.5], [36, 11], [37, 13], [41.6, 13], [43.4, 11], [44.9, 7.6], [47.3, 7.6], [48.6, 10], [51, 11], [53, 14]],
  surf: [[50.4, 1.75, { road: RD.tetto, curb: { h: .55, n: 6, g: .7 }, trim: 0xffb82e, trim2: 0x3a3f5a }], [1.75, 6.95, { road: RD.facciata, curb: { h: .4, n: 9, g: 1 }, trim: CI, trim2: 0x2a6ac0 }], [9.95, 17.4, { road: RD.metro, curb: { h: .5, n: 6, g: .5 }, trim: 0xff7a2a, trim2: 0xe8ece8 }], [19.5, 26.5, { road: RD.mercato, curb: { h: .5, n: 3, g: .35 }, trim: 0xff5a3a, trim2: 0xffc060 }], [28.8, 31.4, 'steel'], [35.4, 44.95, { road: RD.auto, curb: { h: .8, n: 5, g: .6 }, trim: 0xff8a2a, trim2: 0x4a4e6a }], [44.95, 47.9, 'steel'], [47.9, 50.4, { road: RD.giardino, curb: { h: .5, n: 5, g: .5 }, trim: 0x8affc8, trim2: 0xff9ac8 }]],
  flow: [[21.6, 25, .93], [2.5, 6.5, 1.1]],
  zones: [
    { k: 'drop', a: 1.85, b: 6.9, w: 28, top: 13, deck: true },
    { k: 'indoor', a: 10.1, b: 17.3, fog: 0x1c3038, near: 40, far: 330, light: .8, tint: 0xeafff4, hemi: 0xb8d8d0, ground: 0x6a6a60, hemiI: 1.15, air: 0, view: 250, m1: 70 },
    { k: 'atmo', a: 51, b: 6.6, fog: 0x232a68, tint: 0xb8d0ff, hemi: 0x7a9cf0, ground: 0x4a4a90 },
    { k: 'atmo', a: 6.6, b: 10.1, fog: 0x4a1c5e, tint: 0xffc0dc, hemi: 0xb07ae0, ground: 0xa03a78, far: 720 },
    { k: 'atmo', a: 17.3, b: 26.3, fog: 0x4a2238, tint: 0xffd0a0, hemi: 0xc88a90, ground: 0xb0583a, near: 60, far: 560, hk: .4 },
    { k: 'atmo', a: 26.3, b: 31, fog: 0x123a50, tint: 0xa0f0f0, hemi: 0x5ab0c8, ground: 0x2a6a80, far: 800 },
    { k: 'atmo', a: 31, b: 35.6, fog: 0x1c3f78, tint: 0xd0f0ff, hemi: 0x90c0ff, ground: 0x4a6ac0 },
    { k: 'atmo', a: 35.6, b: 44.2, fog: 0x3a2358, tint: 0xffc890, hemi: 0x9a84d8, ground: 0xa0563a },
    { k: 'atmo', a: 44.2, b: 47.9, fog: 0x24185a, tint: 0xd8c8ff, hemi: 0x8a80ff, ground: 0x7a2a90 },
    { k: 'atmo', a: 47.9, b: 51, fog: 0x1c4458, tint: 0xffd8ec, hemi: 0x8ad8d0, ground: 0x4a8a78 },
    { k: 'railnet', a: 26.6, b: 28.9, w: 34 },
    { k: 'drop', a: 31.3, b: 35.5, w: 17, top: 9 }
  ],
  gaps: [[45.05, 262]],
  ramps: [{ u: 8.5, hw: 5 }],
  kids: [
    { kind: 'road', a: 44.2, b: 48.9, side: 1, sideOut: 1, hw: 6, road: 'steel', via: [[-131, 158, -122], [-137, 154, -160], [-137, 156, -210], [-129, 160, -258], [-111, 163, -302]] },
    { kind: 'road', a: 37.45, b: 41.6, side: 1, sideOut: 1, hw: 4.8, road: RD.auto, e: 44, o: 44, via: [[-368, 160, 106], [-371, 162, 78], [-365, 163, 52]], pads: [[.3, 0], [.62, 0]] },
    { kind: 'road', a: 15.6, b: 20.8, side: -1, sideOut: -1, hw: 4.6, road: RD.scala, e: 50, o: 40, via: [[176, -13, -75], [176, -6, -130], [170, 2, -176]], pads: [] },
    { kind: 'road', a: 36.75, b: 42.35, side: 1, sideOut: 1, hw: 4.2, secret: true, cover: 'holo', coverC: 0xff3d9a, coverH: 8, e: 42, o: 42, via: [[-298, 144, 103], [-314, 146, 107], [-334, 149, 100], [-342, 151, 80], [-334, 153, 60], [-314, 155, 51]], pads: [[.5, 0]] },
    { kind: 'road', a: 19.75, b: 26.45, side: 1, sideOut: 1, hw: 4, secret: true, cover: 'dark', coverH: 5, road: RD.mercato, e: 40, o: 40, via: [[92, 5, -243], [50, 7, -246]] }
  ],
  nets: [{ a: 26.6, b: 28.9, c: 0xffe14d, c2: 0xff7a2a, r: .26, lines: [
    { pts: [[26.5, 0, .6], [27.1, 1, 2], [27.8, -2, 1.5], [28.4, 2, 3], [28.95, 0, .8]] },
    { pts: [[26.5, -5.5, .6], [27, -10, 5], [27.7, -11, 7.5], [28.4, -5, 5], [28.95, -5, .8]] },
    { pts: [[26.5, 5.5, .6], [27, 9, -2], [27.6, 7, -4], [28.3, 10, 0], [28.95, 5, .8]] }] }],
  pads: [[.6, 0], [7.4, 0]], boxes: [1.2, 8, 12.5, 18.2, 22.3, 30.3, 38, 49.5],
  shots: [[1.5, 0, 6, 0, -8, 62], [8, 0, 5, 0, 0, 62], [22, 0, 5, 0, 0, 62], [45, 0, 8, 0, -4, 62]],
  mech: MECH, *build(C) { MECH.bind(C.track); //BUILD
  }
});
})();
