/* Scia: piste. Una pista è una spline chiusa campionata ogni ~2 m con un sistema di
   riferimento (posizione, avanti, destra, su): così loop e avvitamenti funzionano da soli.
   Scorciatoie, strade alte e rail sono percorsi "figli" costruiti DENTRO il riferimento della
   pista finché non l'hanno lasciata di lato: per questo entrate e uscite sono a filo. */
const V3 = THREE.Vector3;
const HW = 10; // mezza larghezza della pista principale
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* elica di punti di controllo: centro, raggio, angoli in giri, quote */
const helix = (cx, cz, r, a0, a1, y0, y1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n) * Math.PI * 2; return [cx + r * Math.cos(a), lerp(y0, y1, i / n), cz + r * Math.sin(a)]; });

/* I numeri "u" sono posizioni lungo i punti di controllo: u=2.5 è a metà fra il punto 2 e il 3.
   haz e props vengono spostati in avanti da soli se cadono in una zona proibita (vedi sistema). */
const TRACKS = [
  {
    id: 'nuvola', name: 'Porto Nuvola', sub: 'Città sospesa al tramonto', level: 'Facile', blurb: 'Isole volanti, mulini e un mercato fra le nuvole',
    pal: { top: 0x1f7f95, mid: 0xffa873, hor: 0xffdcae, sun: 0xfff2c4, fog: 0xffcf9f, road: '#f3e3cb', road2: '#e4cda9', line: '#ff5436', alt: '#12a594', alt2: '#0d8779', trim: 0xff5436, trim2: 0xffffff, body: 0x31606a, sea1: 0xffe9cf, sea2: 0xf08f74, planet1: 0xe9795d, planet2: 0xffc795, ring: 0xffe7c2, light: 0xffe0b8, hemi: 0x9fd9e0, ground: 0xe08a6a, rim: 0xffc98a },
    sunDir: [-.35, .2, .9], sea: 'clouds', seaY: -48, scene: 'city', road: 'tiles', sky: { cloud: 1, stars: 0, ridge: 0 }, planets: [{ d: [.75, .34, .75], r: 330, ring: 1 }], air: { n: 160, col: 0xfff1d0, size: .16, v: [3, .6, 2] },
    music: { bpm: 168, root: 45, prog: [0, 5, 3, 7], minor: false }, scale: .82,
    pts: [[0, 0, 0], [0, 0, 160], [0, 4, 330], [60, 10, 470], [200, 20, 540], [330, 30, 480], [370, 26, 340], [300, 14, 230], [330, 6, 110], [460, 0, 60], [580, 8, -40], [560, 24, -190], [420, 30, -260], [300, 22, -200], [170, 10, -270], [50, 4, -300], [0, 0, -170]],
    loops: [], twists: [], ramps: [{ u: 8.75, gap: 34 }, { u: 2.1 }], kids: [{ kind: 'rail', a: 0.575, b: 1.669, side: 1, lift: 2 }, { kind: 'high', ramp: 1, b: 5.83, side: -1, sideOut: -1, lift: 0, m: 1 }, { kind: 'rail', a: 6.453, b: 8.278, side: 1, lift: 3 }, { kind: 'road', a: 7.782, b: 11.595, lift: 0, m: 0.9, glass: true }, { kind: 'rail', a: 10.127, b: 11.595, side: 1, lift: 3 }, { kind: 'road', a: 12.068, b: 16.431, lift: 0, m: 1.15 }], halls: [[13.7, 14.6]], pipe: [],
    pads: [[.55, 0], [6.4, 4], [7.7, -4], [9.6, 0], [11.4, -5], [13.35, 4], [16.6, 0]], boxes: [.95, 4.4, 7.2, 10.2, 13.1, 15.4],
    haz: [['bumper', 5.5, -5], ['bumper', 5.5, 5], ['gate', 9.9, 0], ['geyser', 12.6, 5], ['bumper', 15, 0]],
    props: [['kicker', 1.35, -5], ['kicker', 6.1, 4], ['ledge', 10.6, 4, 26], ['box', 12.1, -5, 14], ['kicker', 15.9, 5]]
  },
  {
    id: 'giungla', name: 'Mille Cascate', sub: 'Rovine, funghi giganti e acqua ovunque', level: 'Facile', blurb: 'Salti fra le cascate e un acquedotto a mezzaluna',
    pal: { top: 0x1878d8, mid: 0x6fd0f5, hor: 0xe8fbe0, sun: 0xfffbe0, fog: 0xbdf0e0, road: '#d8b98a', road2: '#c29f6d', line: '#fff3c9', alt: '#8a4fd0', alt2: '#7038b5', trim: 0x3fae4a, trim2: 0xf6d36b, body: 0x6b5a45, sea1: 0x8ff5e6, sea2: 0x12a3b4, planet1: 0xffffff, planet2: 0xcfefff, ring: 0xffffff, light: 0xfff4cf, hemi: 0xbfeaff, ground: 0x5f8f4a, rim: 0xd8ffb0 },
    sunDir: [.5, .55, .6], sea: 'water', seaY: -34, scene: 'jungle', road: 'moss', sky: { cloud: 1.2, stars: 0, ridge: 1, ridgeC: 0x4fae9a }, planets: [], air: { n: 150, col: 0xfff6a8, size: .2, v: [1.5, -1, 1] },
    music: { bpm: 152, root: 43, prog: [0, 3, 5, 3], minor: false },
    pts: [[0, 0, 0], [0, 0, 150], [30, 6, 290], [130, 14, 370], [240, 12, 320], [260, 4, 205], [340, -4, 125], [455, 4, 150], [525, 18, 50], [480, 30, -80], [345, 34, -120], [228, 27, -72], [150, 19, -125], [128, 10, -220], [80, 4, -300], [8, 1, -270], [-6, 0, -150]],
    loops: [], twists: [], ramps: [{ u: 9.35, gap: 42 }, { u: 5.35 }], kids: [{ kind: 'high', ramp: 1, b: 8.844, side: -1, sideOut: -1, lift: 6, m: 1 }, { kind: 'rail', a: 10.418, b: 12.247, side: -1, lift: 3 }, { kind: 'road', a: 10.919, b: 15.789, lift: 0, m: 1.15, glass: true }, { kind: 'rail', a: 15.209, b: 16.341, side: 1, lift: 2 }], halls: [[3.3, 4.2]], coil: [13.3, 14.9], pipe: [[1.25, 2.5], [6.9, 7.9]],
    pads: [[.5, 0], [2.8, 0], [6.3, -4], [8.9, 0], [11.4, 4], [15.6, 0]], boxes: [.9, 3.6, 7.2, 10.7, 12.9, 15.9],
    haz: [['boulder', 4.6, 0], ['geyser', 8.3, -4], ['geyser', 8.3, 4], ['boulder', 11.8, 0], ['spinner', 15.2, 0]],
    props: [['ledge', .8, -4, 24], ['kicker', 3.4, 4], ['box', 6.5, 4, 16], ['kicker', 10.6, -4], ['ledge', 12.4, 4, 26], ['kicker', 16.2, -4]]
  },
  {
    id: 'neon', name: 'Notte Elettrica', sub: 'Skatepark sotto la pioggia al neon', level: 'Medio', blurb: 'Half-pipe, muretti e kicker: qui si vive di trick',
    pal: { top: 0x070614, mid: 0x2a1257, hor: 0xc2308f, sun: 0xff9ad8, fog: 0x3b1a66, road: '#1b1a2b', road2: '#242238', line: '#29f0ff', alt: '#ff2fa0', alt2: '#c81a7c', trim: 0x29f0ff, trim2: 0xff2fa0, body: 0x1a1730, sea1: 0x3a2a86, sea2: 0x0b0820, planet1: 0xff5fc0, planet2: 0xffd0f0, ring: 0xffffff, light: 0xb9b0ff, hemi: 0x7a6cff, ground: 0xc2308f, rim: 0x5fe8ff },
    sunDir: [.3, .25, .9], sea: 'grid', seaY: -40, scene: 'neon', road: 'asphalt', gloss: .75, sky: { cloud: .5, stars: 0, ridge: 2, ridgeC: 0x1a1140 }, planets: [], air: { n: 420, col: 0xa8d8ff, rain: 1, v: [4, -46, 0] },
    music: { bpm: 140, root: 41, prog: [0, 3, 6, 5], minor: true },
    pts: [[0, 0, 0], [0, 0, 180], [25, 0, 300], [130, 0, 350], [245, 0, 325], [285, 0, 220], [285, 0, 100], [310, 8, -20], [410, 14, -65], [510, 14, -10], [520, 14, 115], [430, 14, 190], [290, 14, 170], [150, 14, 165], [100, 10, 80], [140, 4, -50], [100, 1, -180], [15, 0, -170]],
    loops: [], twists: [], ramps: [{ u: 5.5 }, { u: 14.6 }], kids: [{ kind: 'rail', a: 2.095, b: 3.678, side: 1, lift: 2 }, { kind: 'road', a: 4.174, b: 8.943, lift: 0, m: 1.15, glass: true }, { kind: 'rail', a: 7.513, b: 9.166, side: -1, lift: 4 }, { kind: 'road', a: 9.401, b: 14.099, lift: -7, m: 1.15 }, { kind: 'rail', a: 16.569, b: 17.537, side: 1, lift: 3 }], halls: [[11.7, 13.1]], pipe: [[.85, 1.9], [6.3, 7.3], [15.2, 16.3]],
    pads: [[.45, 0], [3.2, 0], [7.7, 0], [10.4, -4], [13.5, 0], [17.2, 0]], boxes: [.6, 2.6, 5.05, 8.5, 11.1, 14.1, 16.7],
    haz: [['spinner', 3.7, 0], ['bumper', 9.6, -5], ['bumper', 9.6, 0], ['bumper', 9.6, 5], ['gate', 12.2, 0], ['spinner', 17, 0]],
    props: [['kicker', .75, -6], ['kicker', .75, 6], ['ledge', 1.35, 0, 34], ['kicker', 2.2, 4], ['box', 2.9, -4, 18], ['ledge', 3.4, 5, 24], ['kicker', 4.5, 0], ['box', 5, -5, 14], ['ledge', 6.7, 0, 30], ['kicker', 8.1, -5], ['kicker', 8.1, 5], ['ledge', 8.8, 0, 28], ['box', 10.3, 4, 20], ['kicker', 10.9, -4], ['ledge', 11.4, -5, 30], ['ledge', 12.7, 5, 30], ['kicker', 13.4, 0], ['ledge', 15.6, 0, 30], ['box', 16.5, 5, 16], ['kicker', 16.5, -5]]
  },
  {
    id: 'vetro', name: 'Bosco di Vetro', sub: 'Cristalli, spirali e aurora', level: 'Medio', blurb: 'Una grotta di cristallo e un avvitamento a testa in giù',
    pal: { top: 0x241046, mid: 0x9a4f9e, hor: 0xffb7cf, sun: 0xffffff, fog: 0xd98fc0, road: '#4a2a63', road2: '#38194f', line: '#8ffce4', alt: '#ff6f91', alt2: '#e4527a', trim: 0x8ffce4, trim2: 0xff8fd0, body: 0x2c1640, sea1: 0xffd9ec, sea2: 0x7a3f96, planet1: 0x8fe3d2, planet2: 0xf4fff0, ring: 0xd9fff2, light: 0xffe9ee, hemi: 0xe6b5ff, ground: 0x7a3f7d, rim: 0xa8ffe8 },
    sunDir: [.6, .3, -.7], sea: 'clouds', seaY: -48, scene: 'crystal', road: 'glass', gloss: .4, sky: { cloud: 0, stars: .7, aur: 1, ridge: 1, ridgeC: 0x8a4a9c }, planets: [{ d: [-.55, .4, .75], r: 260 }], air: { n: 240, col: 0xb8fff0, size: .2, v: [.6, 1.2, .5], add: 1 },
    music: { bpm: 174, root: 42, prog: [0, 3, 7, 5], minor: true }, scale: .95,
    pts: [[0, 0, 0], [0, 0, 170], [-70, 12, 310], [-220, 30, 340], [-340, 44, 230], [-310, 52, 80], [-170, 50, 20], [0, 46, 70], [160, 40, 130], [310, 30, 90], [390, 18, -40], [325, 8, -180], [205, 0, -210], [120, -4, -310], [58, -4, -395], [-30, -3, -360], [-66, -2, -230]],
    loops: [[8.35, 19]], twists: [[5.9, 7.3, 1]], ramps: [{ u: 4.55, gap: 36 }, { u: 9.5 }], kids: [{ kind: 'rail', a: 0.421, b: 1.635, side: -1, lift: 2 }, { kind: 'road', a: 0.557, b: 2.473, lift: 0, m: 0.9, glass: true }, { kind: 'rail', a: 4.088, b: 5.388, side: 1, lift: 3 }, { kind: 'high', ramp: 1, b: 12.291, side: -1, sideOut: -1, lift: 0, m: 1 }, { kind: 'rail', a: 10.44, b: 11.904, side: 1, lift: 4 }, { kind: 'road', a: 14.321, b: 16.561, lift: 0, m: 0.9 }], halls: [[2.7, 3.7]], pipe: [[12.8, 13.8]],
    pads: [[.5, 0], [2.6, 5], [4.3, 0], [7.5, 0], [8.05, 0], [10.6, -4], [12.15, 0], [16.4, 0]], boxes: [.8, 3.8, 5.6, 9.2, 11.9, 16.1],
    haz: [['bumper', 1.6, -4], ['bumper', 1.6, 4], ['geyser', 11.4, 0], ['spinner', 15.2, 0]],
    props: [['kicker', 3, 5], ['ledge', 5.3, 0, 24], ['kicker', 11.2, -4], ['ledge', 13.3, 0, 26], ['box', 15.6, -4, 14]]
  },
  {
    id: 'castello', name: 'Rocca del Drago', sub: 'Un castello al chiaro di luna', level: 'Medio', blurb: 'Ponte levatoio, sala del trono e il drago di pietra',
    pal: { top: 0x0c1440, mid: 0x3b4a94, hor: 0xf2a58c, sun: 0xfff0d0, fog: 0x7078b4, road: '#8d8fa6', road2: '#767992', line: '#e8c25a', alt: '#a8324a', alt2: '#8a2039', trim: 0x8b90b0, trim2: 0xc3c6dc, body: 0x4a4c68, sea1: 0x5a74b8, sea2: 0x141b48, planet1: 0xfff3d8, planet2: 0xd8d0c8, ring: 0xffffff, light: 0xcfd8ff, hemi: 0x8f9cf0, ground: 0x7a5a70, rim: 0xffb98a },
    sunDir: [-.5, .42, .75], sea: 'water', seaY: -30, keep: [100, 340, 46], scene: 'castle', road: 'slab', sky: { cloud: .8, stars: .8, ridge: 1, ridgeC: 0x2f3a78 }, planets: [{ d: [-.5, .42, .75], r: 150, moon: 1 }], air: { n: 150, col: 0xffc070, size: .16, v: [1, 2.2, .5], add: 1 },
    music: { bpm: 156, root: 38, prog: [0, 5, 6, 4], minor: true },
    pts: [[0, 0, 0], [0, 0, 120], [0, 0, 235], ...helix(100, 340, 92, .5, -1, 3, 46, 12), [205, 46, 205], [235, 38, 80], [330, 26, 0], [370, 12, -120], [290, 2, -225], [150, -1, -235], [30, 0, -140]],
    loops: [], twists: [], ramps: [{ u: 17.35, gap: 36 }, { u: 19.3 }], kids: [{ kind: 'rail', a: 2.531, b: 4.999, side: 1, lift: 4 }, { kind: 'road', a: 6.349, b: 11.256, lift: 0, m: 1.15, glass: true }, { kind: 'rail', a: 8.778, b: 11.448, side: 1, lift: 3 }, { kind: 'rail', a: 16.774, b: 18.288, side: 1, lift: 4 }, { kind: 'road', a: 18.378, b: 21.939, lift: 0, m: 1.15 }], halls: [[1.35, 2.3], [15.6, 16.25]], coil: [20.2, 21.2], planks: [[.35, .95]], pipe: [],
    pads: [[.5, 0], [4.5, 0], [9.5, 0], [12.7, 0], [15.5, 0], [21.7, 0]], boxes: [1.2, 6, 10.2, 14, 16.7, 20.9],
    haz: [['crusher', 5.2, -5], ['crusher', 5.2, 5], ['fire', 8, 0], ['gate', 11.3, 0], ['crusher', 13.3, 0], ['fire', 18.6, -4], ['fire', 18.6, 4]],
    props: [['ledge', 7, -5, 24], ['kicker', 9.1, 4], ['box', 12.1, 5, 14], ['kicker', 14.4, -4], ['ledge', 18.9, 0, 26], ['kicker', 21.3, 4]]
  },
  {
    id: 'vulcano', name: 'Fucina Rovente', sub: 'Dentro la montagna che respira', level: 'Difficile', blurb: 'Massi, geyser e fiumi di lava attorno al cratere',
    pal: { top: 0x23262e, mid: 0x6a4a3c, hor: 0xffc24a, sun: 0xffe08a, fog: 0x9a5a30, road: '#3a3638', road2: '#2c292b', line: '#ffb020', alt: '#e0a800', alt2: '#b88400', trim: 0xff7a1a, trim2: 0x4a4246, body: 0x2a2426, sea1: 0xffd040, sea2: 0xc82a08, planet1: 0xffb050, planet2: 0xffe0a0, ring: 0xffffff, light: 0xffc890, hemi: 0x8a7a80, ground: 0xff5a18, rim: 0xff7a2a },
    sunDir: [.4, .18, -.8], sea: 'lava', seaY: -36, keep: [-185, 230, 88], scene: 'volcano', road: 'basalt', sky: { cloud: 1.5, stars: 0, ridge: 1, ridgeC: 0x4a3230 }, planets: [], air: { n: 260, col: 0xffa030, size: .2, v: [2, 5, 1], add: 1 },
    music: { bpm: 176, root: 36, prog: [0, 1, 3, 1], minor: true },
    pts: [[0, 0, 0], [0, 0, 150], [-40, 8, 290], [-150, 20, 372], [-275, 30, 335], [-325, 36, 210], [-265, 34, 95], [-150, 26, 70], [-120, 14, -40], [-210, 2, -110], [-345, -6, -110], [-410, -12, -220], [-330, -14, -330], [-190, -12, -320], [-60, -6, -260], [0, 0, -130]],
    loops: [], twists: [], ramps: [{ u: 5.3, gap: 40 }, { u: 9.3, gap: 36 }, { u: 2.35 }], kids: [{ kind: 'rail', a: 0.514, b: 1.789, side: 1, lift: 2 }, { kind: 'high', ramp: 2, b: 4.893, side: 1, sideOut: 1, lift: 0, m: 1 }, { kind: 'rail', a: 4.788, b: 6.266, side: -1, lift: 2 }, { kind: 'rail', a: 8.763, b: 10.215, side: 1, lift: 2 }, { kind: 'road', a: 10.582, b: 14.378, lift: 0, m: 1.15, glass: true }], halls: [[12.5, 13.6]], pipe: [[7, 8.2]],
    pads: [[.5, 0], [3.4, 0], [5, 0], [8.9, 0], [11.4, 4], [14.2, 0]], boxes: [.85, 3.9, 6.6, 8.6, 11.1, 13.9],
    haz: [['boulder', 1.5, 0], ['geyser', 3.3, 4], ['boulder', 4.5, 0], ['fire', 6.7, -4], ['fire', 6.7, 4], ['geyser', 10.6, 0], ['crusher', 12.7, -5], ['crusher', 13.2, 5], ['boulder', 14.5, 0]],
    props: [['kicker', 1.2, -5], ['box', 4.2, 4, 14], ['kicker', 6.5, 0], ['ledge', 7.6, 0, 24], ['ledge', 11.6, -4, 24], ['kicker', 14, -4]]
  },
  {
    id: 'anello', name: 'Anello Rosso', sub: 'Orbita bassa, due loop, zero pietà', level: 'Difficile', blurb: 'Due loop dentro un cantiere spaziale',
    pal: { top: 0x05040c, mid: 0x3a0d2c, hor: 0xd2422f, sun: 0xffe0a0, fog: 0x5a1830, road: '#b4c2d4', road2: '#96a5bc', line: '#e0123f', alt: '#ffb11f', alt2: '#e6950a', trim: 0xe0123f, trim2: 0xffffff, body: 0x3a2f44, sea1: 0xff7a4d, sea2: 0x5a1230, planet1: 0xd8452e, planet2: 0xffb066, ring: 0xffc98f, light: 0xffc9a0, hemi: 0xa889c9, ground: 0x7a1f32, rim: 0xff6a5a },
    sunDir: [.5, .22, .8], sea: 'ring', seaY: -95, scene: 'space', road: 'steel', gloss: .3, sky: { cloud: 0, stars: 1, neb: .5, ridge: 0 }, planets: [{ d: [-.7, .28, .5], r: 520, ring: 1 }], air: { n: 200, col: 0xffd0b0, size: .13, v: [0, .4, 0] },
    music: { bpm: 180, root: 40, prog: [0, 1, 5, 3], minor: true }, scale: .8,
    pts: [[0, 0, 0], [0, 0, 200], [0, 26, 400], [90, 62, 550], [270, 74, 570], [400, 58, 450], [390, 30, 290], [270, 8, 200], [240, -12, 60], [340, -30, -70], [330, -30, -240], [200, -10, -340], [50, 20, -310], [-70, 44, -410], [-230, 48, -380], [-270, 34, -230], [-140, 12, -160], [-20, 2, -120]],
    loops: [[1.2, 23], [9.55, 19]], twists: [[11.3, 12.6, 1]], ramps: [{ u: 5.4, gap: 40 }, { u: 7.4 }, { u: 13.45, gap: 36 }], kids: [{ kind: 'road', a: 1.875, b: 5.111, lift: 0, m: 1.15, glass: true }, { kind: 'high', ramp: 1, b: 10.439, side: 1, sideOut: 1, lift: 6, m: 1 }, { kind: 'rail', a: 13.002, b: 14.457, side: 1, lift: 2 }], halls: [[3.4, 4.3], [16.2, 17]], pipe: [],
    pads: [[.5, 0], [.95, 0], [3.2, 0], [5.15, 0], [6.6, 5], [9.2, 0], [12.8, -4], [13.2, 0], [17.4, 0]], boxes: [.7, 2.6, 6.3, 8.6, 10.8, 13, 16.8],
    haz: [['spinner', 2.8, 0], ['gate', 6.9, 0], ['bumper', 8.3, -4], ['bumper', 8.3, 4], ['spinner', 10.9, 0], ['crusher', 15.2, -5], ['crusher', 15.6, 5]],
    props: [['kicker', 2.5, -5], ['ledge', 4.6, 0, 26], ['kicker', 8.6, 0], ['box', 14.8, 4, 14], ['ledge', 16.4, -4, 24]]
  },
  {
    id: 'iride', name: 'Via Iride', sub: 'Un nastro di luce nello spazio profondo', level: 'Estremo', blurb: 'Tuffo di novanta metri, loop e bordi bassissimi',
    pal: { top: 0x02010e, mid: 0x0b0734, hor: 0x24115e, sun: 0xc8b8ff, fog: 0x0e0838, road: '#ffffff', road2: '#ffffff', line: '#ffffff', alt: '#ffffff', alt2: '#cfe8ff', trim: 0xffffff, trim2: 0xfff27a, body: 0x3a2a9a, belly: 0x2a1c86, sea1: 0x000000, sea2: 0x000000, planet1: 0x4fd8ff, planet2: 0xff9ae0, ring: 0xfff0b0, light: 0xe8e0ff, hemi: 0xa0a0ff, ground: 0x8a3ad0, rim: 0xffb0f8 },
    sunDir: [.2, .5, .8], sea: null, seaY: -200, scene: 'iride', road: 'iride', curb: .16, sky: { cloud: 0, stars: 1.5, neb: .5, ridge: 0 }, planets: [{ d: [.75, .22, .6], r: 380, ring: 1 }, { d: [-.8, .5, -.2], r: 170, a: 0xffc05a, b: 0xff6a8a }, { d: [-.3, .12, -.95], r: 240, a: 0x5affc0, b: 0x2a7aff, ring: 1 }], air: { n: 260, col: 0xffffff, size: .16, v: [0, -.8, 0], add: 1 },
    music: { bpm: 184, root: 47, prog: [0, 7, 9, 5], minor: false },
    pts: [[0, 60, 0], [0, 60, 190], [30, 66, 350], [140, 84, 440], [275, 102, 405], [335, 106, 285], [340, 92, 180], [335, 46, 60], [315, 14, -65], ...helix(200, -190, 104, 0, -1.5, 10, 56, 12).slice(0), [66, 59, -70]],
    loops: [[1.15, 21]], twists: [[3.1, 4.1, 1]], ramps: [{ u: 5.55, gap: 34 }, { u: 13.5 }], kids: [{ kind: 'rail', a: 1.429, b: 2.664, side: 1, lift: 3 }, { kind: 'road', a: 1.617, b: 4.914, lift: 0, m: 1.15, glass: true }, { kind: 'rail', a: 7.847, b: 9.529, side: 1, lift: 4 }, { kind: 'road', a: 7.908, b: 10.893, lift: 0, m: 0.9 }, { kind: 'high', ramp: 1, b: 18.509, side: -1, sideOut: -1, lift: 0, m: 1 }, { kind: 'rail', a: 15.388, b: 17.735, side: 1, lift: 4 }], halls: [[6.5, 7.6]], pipe: [[11.2, 12.6]],
    pads: [[.45, 0], [.9, 0], [2.7, 0], [5.2, 0], [7.4, 0], [10.6, 0], [15.4, 0], [18.6, 0]], boxes: [.6, 2.4, 4.7, 8.2, 11, 15.6, 18.9],
    haz: [['bumper', 2.5, -4], ['bumper', 2.5, 4], ['spinner', 8.6, 0], ['geyser', 14.8, 0], ['bumper', 16.4, 0], ['spinner', 19.4, 0]],
    props: [['kicker', 4.9, -4], ['ledge', 8.3, 4, 26], ['ledge', 11.9, 0, 30], ['kicker', 15.6, 4], ['box', 17.4, -4, 14], ['kicker', 20.4, 4]]
  }];

const newFrame = () => ({ p: new V3(), t: new V3(), r: new V3(), u: new V3(), k: 0 });
const RAMP = 17, PIPE_H = 4;

class Path {
  constructor(raw, closed) { // raw: [{p,u,w}] fitto; lo ricampiona a passo costante
    const cum = [0], m = raw.length;
    for (let i = 1; i < m; i++) cum.push(cum[i - 1] + raw[i].p.distanceTo(raw[i - 1].p));
    if (closed) cum.push(cum[m - 1] + raw[0].p.distanceTo(raw[m - 1].p));
    const L = cum[cum.length - 1], n = Math.max(4, Math.round(L / 2));
    this.cum = cum; this.len = L; this.n = n; this.ds = L / n; this.closed = closed;
    const N = closed ? n : n + 1; this.N = N;
    this.P = []; this.T = []; this.R = []; this.U = []; this.K = new Float32Array(N); this.W = new Float32Array(N);
    let j = 0;
    for (let i = 0; i < N; i++) {
      const s = Math.min(i * this.ds, L - 1e-4);
      while (j < cum.length - 2 && cum[j + 1] < s) j++;
      const a = raw[j], b = raw[(j + 1) % m], f = clamp((s - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]), 0, 1);
      this.P.push(a.p.clone().lerp(b.p, f)); this.U.push(a.u.clone().lerp(b.u, f));
      this.W[i] = a.w == null ? 0 : (b.w < a.w ? a.w : lerp(a.w, b.w, f));
    }
    const ix = i => closed ? (i + N) % N : clamp(i, 0, N - 1);
    for (let i = 0; i < N; i++) {
      const t = this.P[ix(i + 1)].clone().sub(this.P[ix(i - 1)]).normalize(), u = this.U[i];
      u.addScaledVector(t, -u.dot(t)).normalize();
      this.T.push(t); this.R.push(new V3().crossVectors(t, u).normalize());
    }
    const k = [];
    for (let i = 0; i < N; i++) { const a = ix(i - 1), b = ix(i + 1); k.push(new V3().subVectors(this.T[b], this.T[a]).dot(this.R[i]) / (Math.max(1, closed ? 2 : b - a) * this.ds)); }
    for (let i = 0; i < N; i++) { let q = 0; for (let d = -6; d <= 6; d++) q += k[ix(i + d)]; this.K[i] = q / 13; }
    this.ramps = []; this.gaps = []; this.pads = []; this.kids = []; this.pipes = []; this.props = []; this.haz = []; this.solid = []; this.loops = [];
  }
  at(s, o) {
    if (this.closed) { s %= this.len; if (s < 0) s += this.len; }
    else if (s < 0) { this.parent.at(this.s0 + s, o); o.p.addScaledVector(o.r, this.x0).addScaledVector(o.u, this.y0); return o; }
    else if (s > this.len) { this.parent.at(this.s1 + s - this.len, o); o.p.addScaledVector(o.r, this.x1).addScaledVector(o.u, this.y1); return o; }
    const q = s / this.ds; let i = q | 0; if (i >= this.n) i = this.n - 1; const f = q - i, j = this.closed ? (i + 1) % this.N : i + 1;
    o.p.lerpVectors(this.P[i], this.P[j], f); o.t.lerpVectors(this.T[i], this.T[j], f).normalize();
    o.u.lerpVectors(this.U[i], this.U[j], f).normalize(); o.r.lerpVectors(this.R[i], this.R[j], f).normalize();
    o.k = lerp(this.K[i], this.K[j], f); return o;
  }
  sOf(u) { for (let i = 0; i < this.N - 1; i++) if (this.W[i] <= u && this.W[i + 1] > u) return (i + (u - this.W[i]) / (this.W[i + 1] - this.W[i])) * this.ds; return 0; }
  pipeAt(s) { let k = 0; for (const q of this.pipes) if (s > q.a && s < q.b) k = Math.max(k, smooth((s - q.a) / 34) * smooth((q.b - s) / 34)); return k; }
  pipeY(s, x) { if (!this.pipes.length) return 0; const e = (Math.abs(x) - 3.6) / (HW - 3.6); return e > 0 ? this.pipeAt(s) * PIPE_H * e * e : 0; }
  ground(s, x) {
    let g = this.pipeY(s, x);
    for (const r of this.ramps) if (s > r.s - RAMP && s <= r.s && Math.abs(x - r.x) < r.hw + .6) { const q = (s - r.s + RAMP) / RAMP; g = Math.max(g, q * q * 2.4); }
    for (const r of this.solid) { // kicker e cassoni: s = labbro finale, i fianchi sono inclinati
      const d = s - r.s + r.len; if (d <= 0 || d > r.len) continue; const e = (r.hw + .7 - Math.abs(x - r.x)) / .7; if (e <= 0) continue;
      const q = Math.min(1, d / r.up); g = Math.max(g, r.h * (r.k === 'kicker' ? q * q : smooth(q)) * Math.min(1, e));
    }
    return g;
  }
  hole(s) { for (const g of this.gaps) if (s > g.a && s < g.b) return g; return null; }
}

function buildMain(def) {
  const N = def.pts.length, Q = 60, Y = new V3(0, 1, 0), sc = def.scale || 1;
  const c = new THREE.CatmullRomCurve3(def.pts.map(p => new V3(p[0] * sc, p[1] * (sc + 1) / 2, p[2] * sc)), true, 'centripetal');
  let raw = []; for (let i = 0; i < N * Q; i++) raw.push({ p: c.getPoint(i / (N * Q)), w: i / Q });
  const M = raw.length; // addolcisce i gomiti: media mobile sui punti
  for (let z = 0; z < 3; z++) { const q = raw.map(r => r.p.clone()); raw.forEach((r, i) => { r.p.set(0, 0, 0); for (let d = -10; d <= 10; d++) r.p.add(q[(i + d + M) % M]); r.p.divideScalar(21); }); }
  const T = raw.map((_, i) => raw[(i + 1) % M].p.clone().sub(raw[(i + M - 1) % M].p).normalize());
  const R = T.map(t => new V3().crossVectors(t, Y).normalize());
  const k = T.map((_, i) => T[(i + 1) % M].clone().sub(T[(i + M - 1) % M]).dot(R[i]) / raw[(i + 1) % M].p.distanceTo(raw[(i + M - 1) % M].p));
  raw.forEach((q, i) => {
    let kk = 0; for (let d = -14; d <= 14; d++) kk += k[(i + d + M) % M]; kk /= 29;
    let a = clamp(kk * 30, -.62, .62);
    for (const [ua, ub, n] of def.twists || []) if (q.w > ua && q.w < ub) a += Math.PI * 2 * n * smooth((q.w - ua) / (ub - ua));
    const u = new V3().crossVectors(R[i], T[i]).normalize();
    q.u = u.multiplyScalar(Math.cos(a)).addScaledVector(R[i], Math.sin(a));
  });
  for (const [u, r] of [...def.loops || []].sort((a, b) => b[0] - a[0])) {
    const i0 = raw.findIndex(q => q.w >= u && !q.loop), b = raw[i0], sh = 26, D = 85;
    const t = raw[i0 + 1].p.clone().sub(raw[i0 - 1].p).normalize(), rr = new V3().crossVectors(t, Y).normalize(), uu = new V3().crossVectors(rr, t);
    const base = b.p.clone().addScaledVector(rr, -sh / 2);
    for (let dir of [-1, 1]) { let d = 0; for (let i = i0 + (dir > 0 ? 1 : 0); i >= 0 && i < raw.length && d < D; i += dir) { const nx = raw[i + dir]; const step = nx ? raw[i].p.distanceTo(nx.p) : 9; raw[i].off = dir * sh / 2 * smooth(1 - d / D); d += step; } }
    for (const q of raw) if (q.off) { q.p.addScaledVector(rr, q.off); q.off = 0; }
    const ins = []; for (let j = 1; j < 72; j++) {
      const a = j / 72 * Math.PI * 2;
      ins.push({ loop: 1, w: b.w + j * 1e-5, p: base.clone().addScaledVector(t, r * Math.sin(a)).addScaledVector(uu, r * (1 - Math.cos(a))).addScaledVector(rr, sh * smooth(j / 72)), u: t.clone().multiplyScalar(-Math.sin(a)).addScaledVector(uu, Math.cos(a)) });
    }
    b.p.copy(base); b.u.copy(uu); raw.splice(i0 + 1, 0, ...ins);
  }
  return new Path(raw, true);
}

/* Strade figlie. Entrata e uscita sono scritte nelle coordinate della pista (laterale lx, altezza ly):
   il piano della figlia È il piano della pista finché non ha superato il bordo; solo dopo va per conto suo. */
const FLUSH = .07;
function buildKid(main, d) {
  const rail = d.kind === 'rail', high = d.kind === 'high', hw = rail ? .4 : 5, F = newFrame(), raw = [], jo = [], jx = [];
  const s0 = high ? main.ramps[d.ramp].s + 44 : main.sOf(d.a), s1 = main.sOf(d.b), L = s1 - s0;
  const M = (s, x, y) => { main.at(s, F); return { p: F.p.clone().addScaledVector(F.r, x).addScaledVector(F.u, y), u: F.u.clone(), w: 0 }; };
  let x0, x1, y0 = FLUSH, y1 = FLUSH;
  if (rail) {
    const sd = d.side || 1; x0 = x1 = sd * (HW - 2); y0 = .1; y1 = 1.5;
    const n = Math.ceil(L / 2), W = Math.max(1, Math.round(L / 90));
    for (let i = 0; i <= n; i++) {
      const e = i / n * L, k = Math.min(e, L - e), lx = lerp(HW - 2, HW + 2.7, smooth((k - 2) / 34));
      const y = .1 + 1.4 * smooth(e / 14) + (d.lift || 2) * smooth((e - 12) / 40) * smooth((L - e) / 44) * (.72 - .28 * Math.cos(e / L * Math.PI * 2 * W));
      raw.push(M(s0 + e, sd * lx, y));
    }
  } else {
    const E = d.e || (high ? 100 : 66), O = d.o || 70, XE = HW + hw + 2.8;
    const f = newFrame(), g = newFrame(); main.at(s0, f); main.at(s1, g); const ab = g.p.clone().sub(f.p);
    const sa = d.side || Math.sign(ab.dot(f.r)) || 1, sb = d.sideOut || (high ? sa : Math.sign(-ab.dot(g.r)) || 1);
    x0 = high ? 0 : sa * (HW - hw + .3); x1 = sb * (HW - hw + .3); if (high) y0 = 6.6;
    const nE = Math.round(E / 2), nO = Math.round(O / 2);
    for (let i = 0; i <= nE; i++) { const q = i / nE, lx = lerp(x0, sa * XE, q * q), ly = high ? 6.6 + 2 * smooth(q * E / 44) : FLUSH; raw.push(M(s0 + q * E, lx, ly)); jo.push([lx, ly]); }
    const out = []; for (let i = 0; i <= nO; i++) { const q = 1 - i / nO; out.push([lerp(x1, sb * XE, q * q), M(s1 - q * O, lerp(x1, sb * XE, q * q), FLUSH)]); }
    const a = raw[nE], a1 = raw[nE - 1], b = out[0][1], b1 = out[1][1], ta = a.p.clone().sub(a1.p).normalize(), tb = b1.p.clone().sub(b.p).normalize();
    const D = a.p.distanceTo(b.p), mg = D * (d.m || 1), n = Math.max(8, Math.round(D / 2)), Y = new V3(0, 1, 0), mid = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, t2 = t * t, t3 = t2 * t, p = a.p.clone().multiplyScalar(2 * t3 - 3 * t2 + 1).addScaledVector(ta, (t3 - 2 * t2 + t) * mg).addScaledVector(b.p, -2 * t3 + 3 * t2).addScaledVector(tb, (t3 - t2) * mg);
      p.y += (d.lift || 0) * Math.pow(Math.sin(Math.PI * t), 2); mid.push(p);
    }
    for (let i = 1; i < n; i++) {
      const t = mid[i + 1].clone().sub(mid[i - 1]).normalize(), r = new V3().crossVectors(t, Y).normalize(), i0 = Math.max(0, i - 7), i1 = Math.min(n, i + 7);
      const kk = mid[i1].clone().sub(mid[i]).normalize().sub(mid[i].clone().sub(mid[i0]).normalize()).dot(r) / Math.max(4, mid[i1].distanceTo(mid[i0]) / 2);
      const bk = clamp(kk * 24, -.55, .55), u = new V3().crossVectors(r, t).multiplyScalar(Math.cos(bk)).addScaledVector(r, Math.sin(bk));
      raw.push({ p: mid[i], w: 0, u: (i < n / 2 ? a.u : b.u).clone().lerp(u, smooth(Math.min(i, n - i) * 2 / Math.min(44, D * .4))).normalize() });
    }
    const io = raw.length; for (const q of out) { raw.push(q[1]); jx.push(q[0]); }
    var ends = { E, O, io, sa, sb, nE, nO };
  }
  const P = new Path(raw, false);
  Object.assign(P, { parent: main, s0, s1, x0, x1, y0, y1, kind: d.kind, hw, glass: d.glass ? { broken: 0 } : null, ramp: high ? main.ramps[d.ramp] : null });
  if (ends) { // tabelle di stacco e rientro per la fisica
    const { E, O, io, sa, sb, nE, nO } = ends;
    P.join = { a: s0, step: E / nE, side: sa, ks: jo.map((_, i) => P.cum[i]), lx: jo.map(q => q[0]), ly: jo.map(q => q[1]) };
    P.exit = { a: s1 - O, step: O / nO, side: sb, ks: jx.map((_, i) => P.cum[io + i]), lx: jx, ly: jx.map(() => FLUSH) };
  }
  return P;
}
/* larghezza disegnata: svasata all'imbocco */
const hwAt = (p, s) => p.kind === 'road' && s < 25 ? p.hw + 2 * (1 - smooth(s / 25)) : p.hw;

/* Zone in cui pericoli e oggetti non possono stare, poi spostamento in avanti finché c'è posto. */
function place(track) {
  const { def, main } = track, L = main.len, bans = [[-45, 62]], put = [];
  for (const q of main.loops) bans.push([q.a - 45, q.b + 45]);
  for (const [a, b] of def.twists || []) bans.push([main.sOf(a) - 15, main.sOf(b) + 30]);
  for (const r of main.ramps) bans.push([r.s - 45, r.s + 75]); for (const g of main.gaps) bans.push([g.a - 45, g.b + 75]);
  for (const k of main.kids) if (k.kind === 'rail') { bans.push([k.s0 - 28, k.s0 + 45, k.x0]); bans.push([k.s1 - 36, k.s1 + 50, k.x1]); } else { if (k.kind === 'road') bans.push([k.s0 - 50, k.s0 + 70]); bans.push([k.s1 - 72, k.s1 + 26]); }
  const bad = (s, x, len, hz, own) => {
    if (s + 4 > L || s - len < 0) return true;
    for (const [a, b, sx] of bans) for (const o of [-L, 0, L]) if (s > a + o && s - len < b + o && (sx == null || Math.abs(sx - x) < 6)) return true;
    for (const q of put) if (q.own !== own) { const gap = Math.max(q.s - q.len - s, s - len - q.s), need = hz && q.hz ? 60 : hz || q.hz ? 42 : 20; if (gap < need && (hz || q.hz || Math.abs(q.x - x) < 5)) return true; }
    return false;
  };
  const fit = (u, xs, len, hz) => { const s = main.sOf(u); for (let d = 0; d < 260; d = d > 0 ? -d : -d + 6) { if (xs.every(x => !bad(s + d, x, len, hz, xs))) { for (const x of xs) put.push({ s: s + d, x, len, hz, own: xs }); return s + d; } } return null; };
  for (const [u, x] of def.boxes.map(u => [u, 0])) put.push({ s: main.sOf(u), x, len: 0, hz: false, own: null });
  const grp = {}; def.haz.forEach(h => (grp[h[1]] = grp[h[1]] || []).push(h));
  let i = 0; for (const u in grp) { const xs = grp[u].map(h => h[2]), s = fit(+u, xs, 4, true); if (s != null) grp[u].forEach((h, j) => main.haz.push({ k: h[0], s, x: h[2], p: ((i++ * .37) + j * .5) % 1 })); }
  for (const [k, u, x, len] of def.props) {
    const pl = k === 'kicker' ? 9 : k === 'box' ? 6 + (len || 14) : len || 24, s = fit(u, [x], pl, false); if (s == null) continue;
    const o = k === 'kicker' ? { hw: 2.2, h: 1.6, up: 9 } : k === 'box' ? { hw: 2.7, h: 1.25, up: 6 } : { hw: .32, h: .8, up: 0 };
    const q = { k, s, x, len: pl, ...o }; main.props.push(q); if (k !== 'ledge') main.solid.push(q); // s = fine dell'oggetto, comincia a s-len
  }
}

function buildTrack(def) {
  const main = buildMain(def); main.hw = HW; main.kind = 'main';
  for (const r of def.ramps) {
    const s = main.sOf(r.u); main.ramps.push({ s, x: r.x || 0, hw: r.hw || HW - .7, full: !r.hw });
    if (r.gap) main.gaps.push({ a: s + 1, b: s + 1 + r.gap });
  }
  for (const [u] of def.loops || []) main.loops.push({ a: main.sOf(u + 1e-5), b: main.sOf(u + 70e-5) });
  for (const [a, b] of def.pipe || []) main.pipes.push({ a: main.sOf(a), b: main.sOf(b) });
  main.kids = def.kids.map(k => buildKid(main, k));
  for (const [u, x] of def.pads) main.pads.push({ s: main.sOf(u), x });
  for (const k of main.kids) if (k.kind !== 'rail') { k.pads.push({ s: k.len * .42, x: 0 }); if (k.len > 260) k.pads.push({ s: k.len * .66, x: 0 }); }
  /* bordi aperti dove una strada si stacca o rientra */
  main.open = [new Uint8Array(main.N), new Uint8Array(main.N)];
  for (const k of main.kids) {
    k.open = [new Uint8Array(k.N), new Uint8Array(k.N)]; if (k.kind === 'rail') continue;
    for (const [J, on] of [[k.join, k.kind !== 'high'], [k.exit, true]]) if (on) for (let j = 0; j < J.lx.length; j++) {
      const lx = Math.abs(J.lx[j]), e = J.side > 0 ? 1 : 0; if (lx - k.hw > HW + 1.1) continue;
      const i = Math.round((J.a + j * J.step) / main.ds), z = clamp(Math.round(J.ks[j] / k.ds), 0, k.N - 1);
      for (let q = -1; q <= 1; q++) { main.open[e][(i + q + main.N) % main.N] = 1; k.open[1 - e][clamp(z + q, 0, k.N - 1)] = 1; }
      if (lx + k.hw < HW + .6) k.open[e][z] = 1;
    }
  }
  const track = { def, main, paths: [main, ...main.kids], len: main.len }; place(track); return track;
}

/* ---------- geometria ---------- */
class Geo { // unisce primitive in una sola mesh con colore, bagliore e (per i rider) osso
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.b = []; this.i = []; }
  add(g, col, o = {}) {
    if (o.s) g.scale(...o.s); if (o.r) { g.rotateX(o.r[0]); g.rotateY(o.r[1]); g.rotateZ(o.r[2]); } if (o.t) g.translate(...o.t);
    const c = new THREE.Color(col), base = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(c.r, c.g, c.b); this.g.push(o.glow || 0); this.b.push(o.bone || 0, 0, 0, 0); }
    if (g.index) for (const q of g.index.array) this.i.push(q + base); else for (let i = 0; i < P.count; i++) this.i.push(i + base);
    g.dispose(); return this;
  }
  /* aggiunge una primitiva già in coordinate mondo tramite matrice */
  addM(g, col, m, glow = 0) { g.applyMatrix4(m); return this.add(g, col, { glow }); }
  build(skin) {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('glow', f(this.g, 1));
    if (skin) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.b, 4)); const w = new Float32Array(this.b.length); for (let i = 0; i < w.length; i += 4) w[i] = 1; g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); }
    g.setIndex(this.i); return g;
  }
}
function glowPatch(m, rim) { // attributo "glow" = parte che brilla; rim = luce di contorno
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=glow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vGlow;' + (rim ? '\n{float rm=1.-saturate(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=vec3(1.,.93,.82)*smoothstep(.62,.78,rm)*.4;}' : ''));
  };
  m.customProgramCacheKey = () => 'glow' + !!rim; return m;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const chevron = (g, x, y, w, h, t) => { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x + w, y + t); g.lineTo(x, y - h + t); g.lineTo(x - w, y + t); g.closePath(); g.fill(); };
/* scorciatoie per le primitive */
const gB = (w, h, d) => new THREE.BoxGeometry(w, h, d), gC = (a, b, h, n = 8, open) => new THREE.CylinderGeometry(a, b, h, n, 1, !!open), gK = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n), gS = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b), gT = (R, r, a = 6, b = 24, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, a, b, arc), gP = (w, h, a = 1, b = 1) => new THREE.PlaneGeometry(w, h, a, b), gI = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
const facet = g => { if (g.index) { const q = g.toNonIndexed(); g.dispose(); g = q; } g.computeVertexNormals(); return g; };
const rock = (r, seed, d = 1) => { const g = gI(r, d), P = g.attributes.position, v = new V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const k = 1 + .26 * Math.sin(v.x * 2.7 / r + seed) * Math.cos(v.y * 2.1 / r + seed * 2) + .14 * Math.sin(v.z * 5 / r + seed); P.setXYZ(i, v.x * k, v.y * k, v.z * k); } return facet(g); };

/* ---------- fondo stradale: un disegno diverso per tema, più una mappa di ciò che brilla ---------- */
const hx = n => '#' + new THREE.Color(n).getHexString();
const ROADS = {
  tiles(g, e, p, r) { // lastre di pietra calda e corsie in maiolica
    for (let j = 0; j < 16; j++) for (let i = 0; i < 6; i++) { const o = j % 2 ? 42 : 0; g.fillStyle = r() < .5 ? p.road : p.road2; g.fillRect(i * 85 + o - 42, j * 64, 83, 62); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(i * 85 + o - 42, j * 64, 83, 4); }
    for (const x of [52, 428]) for (let j = 0; j < 32; j++) { g.fillStyle = '#12a594'; g.fillRect(x, j * 32, 32, 31); g.fillStyle = j % 2 ? '#ffd9a0' : '#ffffff'; g.beginPath(); g.moveTo(x + 16, j * 32 + 4); g.lineTo(x + 28, j * 32 + 16); g.lineTo(x + 16, j * 32 + 28); g.lineTo(x + 4, j * 32 + 16); g.fill(); }
    g.fillStyle = p.line; g.fillRect(24, 0, 16, 1024); g.fillRect(472, 0, 16, 1024); for (const y of [80, 592]) g.fillRect(250, y, 12, 260); e.fillStyle = '#ff5436'; e.fillRect(24, 0, 16, 1024); e.fillRect(472, 0, 16, 1024);
  },
  moss(g, e, p, r) { // lastroni irregolari, muschio che mangia i bordi
    g.fillStyle = '#6f7f45'; g.fillRect(0, 0, 512, 1024);
    for (let j = 0; j < 10; j++) { let x = -20 - r() * 40; while (x < 520) { const w = 60 + r() * 80; g.fillStyle = ['#d8b98a', '#c9a878', '#e3c99c', '#bd9c6e'][r() * 4 | 0]; g.beginPath(); g.moveTo(x + 9, j * 102.4 + 5); g.lineTo(x + w - 6, j * 102.4 + 3 + r() * 6); g.lineTo(x + w - 3, j * 102.4 + 94); g.lineTo(x + 5, j * 102.4 + 97 - r() * 6); g.fill(); g.strokeStyle = 'rgba(255,250,220,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 10, j * 102.4 + 8); g.lineTo(x + w - 8, j * 102.4 + 8); g.stroke(); if (r() < .22) { g.strokeStyle = 'rgba(110,70,40,.55)'; g.lineWidth = 5; g.beginPath(); g.arc(x + w / 2, j * 102.4 + 52, 20, 0, 5); g.stroke(); g.beginPath(); g.arc(x + w / 2, j * 102.4 + 52, 9, 2, 7); g.stroke(); } x += w; } }
    for (let i = 0; i < 260; i++) { const s = r() < .5, x = s ? r() * r() * 110 : 512 - r() * r() * 110, y = r() * 1024, q = 8 + r() * 20; g.fillStyle = ['#4f9a3c', '#6cb848', '#3d8236', '#8fd05a'][r() * 4 | 0]; for (const o of [-1024, 0, 1024]) { g.beginPath(); g.arc(x, y + o, q, 0, 7); g.fill(); } }
    g.fillStyle = 'rgba(255,250,215,.8)'; for (const y of [60, 316, 572, 828]) g.fillRect(249, y, 14, 130);
  },
  asphalt(g, e, p, r) { // asfalto bagnato, corsie laser ed esagoni
    g.fillStyle = p.road; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.22)'; g.fillRect(r() * 512, r() * 1024, 3, 3); }
    g.strokeStyle = 'rgba(120,110,190,.35)'; e.strokeStyle = 'rgba(70,50,160,.5)'; for (const c of [g, e]) { c.lineWidth = 3; for (let j = 0; j < 12; j++) for (let i = 0; i < 5; i++) { const x = 85 + i * 98 + (j % 2 ? 49 : 0), y = j * 85.33; c.beginPath(); for (let a = 0; a < 7; a++) c.lineTo(x + 44 * Math.sin(a * 1.047), y + 44 * Math.cos(a * 1.047)); c.stroke(); } }
    for (const [x, w, c] of [[14, 12, '#29f0ff'], [486, 12, '#29f0ff'], [36, 5, '#ff2fa0'], [471, 5, '#ff2fa0']]) for (const q of [g, e]) { q.fillStyle = c; q.fillRect(x, 0, w, 1024); }
    for (const q of [g, e]) { q.fillStyle = '#ffe14d'; for (const y of [40, 296, 552, 808]) q.fillRect(251, y, 10, 120); q.fillStyle = 'rgba(255,47,160,.8)'; for (const x of [128, 384]) for (const y of [190, 702]) chevron(q, x, y, 34, 30, 14); }
  },
  glass(g, e, p, r) { // sfaccettature
    const P = []; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 5; i++) P.push([i * 102.4 + (i && i < 5 ? (r() - .5) * 64 : 0), j * 102.4 + (j && j < 10 ? (r() - .5) * 64 : 0)]);
    const C = ['#4a2a63', '#5a3578', '#38194f', '#6a3f8c', '#43245c', '#7a4c9a']; e.lineWidth = 2; e.strokeStyle = 'rgba(110,220,220,.55)'; g.lineWidth = 3; g.strokeStyle = 'rgba(190,150,230,.5)';
    for (let j = 0; j < 10; j++) for (let i = 0; i < 5; i++) { const a = j * 6 + i; for (const t of [[a, a + 1, a + 6], [a + 1, a + 7, a + 6]]) { g.fillStyle = C[r() * 6 | 0]; g.beginPath(); t.forEach(q => g.lineTo(...P[q])); g.closePath(); g.fill(); g.stroke(); if (r() < .4) { e.beginPath(); t.forEach(q => e.lineTo(...P[q])); e.stroke(); } } }
    for (const q of [g, e]) { q.fillStyle = p.line; q.fillRect(20, 0, 12, 1024); q.fillRect(480, 0, 12, 1024); q.fillStyle = '#ff8fd0'; for (let y = 0; y < 1024; y += 128) { q.beginPath(); q.moveTo(256, y + 20); q.lineTo(266, y + 56); q.lineTo(256, y + 92); q.lineTo(246, y + 56); q.fill(); } }
  },
  slab(g, e, p, r) { // blocchi di castello con passatoia
    g.fillStyle = '#4d5068'; g.fillRect(0, 0, 512, 1024);
    for (let j = 0; j < 20; j++) { let x = j % 2 ? -44 : 0; while (x < 512) { const w = 74 + (r() * 3 | 0) * 9, y = j * 51.2; g.fillStyle = ['#8d8fa6', '#7e8199', '#9a9cb2', '#71748d', '#888496'][r() * 5 | 0]; g.fillRect(x + 2, y + 2, w - 4, 47); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 2, y + 2, w - 4, 4); g.fillStyle = 'rgba(20,20,50,.22)'; g.fillRect(x + 2, y + 43, w - 4, 6); x += w; } }
    for (let i = 0; i < 90; i++) { const s = r() < .5, x = s ? r() * r() * 90 : 512 - r() * r() * 90, y = 20 + r() * 984; g.fillStyle = ['#5c7a52', '#6f8e58', '#4b6a52'][r() * 3 | 0]; g.beginPath(); g.arc(x, y, 4 + r() * 12, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(150,36,60,.88)'; g.fillRect(176, 0, 160, 1024); g.fillStyle = p.line; g.fillRect(184, 0, 8, 1024); g.fillRect(320, 0, 8, 1024); for (let y = 0; y < 1024; y += 128) { g.beginPath(); g.moveTo(256, y + 26); g.lineTo(280, y + 64); g.lineTo(256, y + 102); g.lineTo(232, y + 64); g.fill(); }
    e.fillStyle = '#6a4a18'; e.fillRect(184, 0, 8, 1024); e.fillRect(320, 0, 8, 1024);
  },
  basalt(g, e, p, r) { // colonne di basalto viste dall'alto e crepe incandescenti
    g.fillStyle = '#141213'; g.fillRect(0, 0, 512, 1024); e.lineCap = g.lineCap = 'round';
    for (let j = 0; j < 14; j++) for (let i = -1; i < 7; i++) { const x = i * 88 + (j % 2 ? 44 : 0), y = j * 73.14; g.fillStyle = ['#3a3638', '#454043', '#2f2b2d', '#4e474a'][r() * 4 | 0]; g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(x + 45 * Math.sin(a * 1.047), y + 45 * Math.cos(a * 1.047)); g.fill(); if (j === 0) { g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(x + 45 * Math.sin(a * 1.047), 1024 + 45 * Math.cos(a * 1.047)); g.fill(); } }
    for (let k = 0; k < 15; k++) { let x = r() < .5 ? r() * 130 : 512 - r() * 130, y = 60 + r() * 800; const pts = [[x, y]]; for (let q = 0; q < 6; q++) pts.push([x += (r() - .5) * 74, y += 12 + r() * 20]); for (const [c, w, col] of [[g, 12, '#8a2408'], [g, 5, '#ffb020'], [e, 14, '#6a1a04'], [e, 5, '#ffa21c']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(q => c.lineTo(...q)); c.stroke(); } }
    for (const q of [g, e]) { q.fillStyle = '#ff7a1a'; q.fillRect(16, 0, 10, 1024); q.fillRect(486, 0, 10, 1024); q.fillStyle = '#ffc24a'; for (const y of [90, 346, 602, 858]) chevron(q, 256, y, 40, 34, 14); }
  },
  steel(g, e, p, r) { // pannelli da stazione
    g.fillStyle = '#8f889c'; g.fillRect(0, 0, 512, 1024);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const w = i === 1 || i === 2 ? 118 : 118; g.fillStyle = (i + j) % 3 ? p.road : p.road2; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); g.fillStyle = 'rgba(40,30,60,.14)'; g.fillRect(i * 128 + 14, j * 128 + 90, w - 18, 8); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 5); g.fillStyle = '#7d768c'; for (const [a, b] of [[12, 14], [110, 14], [12, 110], [110, 110]]) { g.beginPath(); g.arc(i * 128 + a, j * 128 + b, 4, 0, 7); g.fill(); } }
    g.fillStyle = '#2a2233'; g.fillRect(0, 0, 44, 1024); g.fillRect(468, 0, 44, 1024); g.fillStyle = '#ffb11f'; for (const x of [6, 474]) for (let y = 0; y < 1024; y += 64) { g.beginPath(); g.moveTo(x, y + 32); g.lineTo(x + 32, y); g.lineTo(x + 32, y + 28); g.lineTo(x, y + 60); g.fill(); }
    for (const q of [g, e]) { q.fillStyle = p.line; q.fillRect(46, 0, 8, 1024); q.fillRect(458, 0, 8, 1024); for (const y of [200, 456, 712, 968]) chevron(q, 256, y, 58, 46, 22); }
  }
};
function roadTex(def) {
  const p = def.pal, c2 = document.createElement('canvas'); c2.width = 256; c2.height = 512; const e = c2.getContext('2d'); e.fillStyle = '#000'; e.fillRect(0, 0, 256, 512); e.scale(.5, .5);
  const map = canvasTex(512, 1024, g => ROADS[def.road](g, e, p, rng(77))), glow = new THREE.CanvasTexture(c2); glow.colorSpace = THREE.SRGBColorSpace; glow.wrapS = glow.wrapT = THREE.RepeatWrapping; glow.anisotropy = 4; return { map, glow };
}
function altTex(p) {
  return canvasTex(256, 512, (g, w, h) => {
    if (p.alt === '#ffffff') { const q = g.createLinearGradient(0, 0, w, 0); ['#ff6ad5', '#ffd76a', '#7affc0', '#6ab8ff', '#c08aff'].forEach((c, i) => q.addColorStop(i / 4, c)); g.fillStyle = q; } else g.fillStyle = p.alt; g.fillRect(0, 0, w, h); g.fillStyle = p.alt === '#ffffff' ? 'rgba(255,255,255,.25)' : p.alt2; g.fillRect(0, 0, w, h / 2);
    g.fillStyle = 'rgba(255,255,255,.92)'; for (const y of [h * .3, h * .8]) chevron(g, w / 2, y, 66, 54, 30);
    g.fillRect(8, 0, 12, h); g.fillRect(w - 20, 0, 12, h); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(20, 0, 4, h); g.fillRect(w - 24, 0, 4, h);
  });
}

/* nastro stradale. style: come sono fatti i cordoli del tema */
const XS = [-1, -.86, -.7, -.52, 0, .52, .7, .86, 1];
function ribbon(path, add, pal, style) {
  const isMain = path.kind === 'main', trim = new THREE.Color(pal.trim), trim2 = new THREE.Color(pal.trim2), body = new THREE.Color(pal.body), belly = new THREE.Color(pal.belly || pal.trim), alt = new THREE.Color(pal.alt === '#ffffff' ? 0xffe27a : pal.alt);
  const total = path.closed ? path.N : path.N - 1, CH = isMain ? 150 : 1e9, th = isMain ? 1.9 : .9, vk = isMain ? Math.round(path.len / 24) / path.len : 1 / 14, H = isMain ? style.h : .5, nx = isMain ? XS : [-1, 0, 1], X = nx.length;
  for (let st = 0; st < total; st += CH) {
    const end = Math.min(total, st + CH), top = { p: [], n: [], uv: [], i: [] }, bd = new Geo(); let prev = false;
    for (let q = st; q <= end; q++) {
      const i = path.closed ? q % path.N : q, s = q * path.ds, S0 = i * path.ds;
      if (path.gaps.length && path.hole(S0 + .01) && path.hole(S0 - 2.1)) { prev = false; continue; }
      const P = path.P[i], R = path.R[i], U = path.U[i], hw = hwAt(path, S0), pk = path.pipes.length ? path.pipeAt(S0) : 0, py = x => { const e = (Math.abs(x) - 3.6) / (HW - 3.6); return pk && e > 0 ? pk * PIPE_H * e * e : 0; };
      const pt = (o, x, y) => o.push(P.x + R.x * x + U.x * y, P.y + R.y * x + U.y * y, P.z + R.z * x + U.z * y), b0 = top.p.length / 3;
      for (const f of nx) { const x = f * hw, e = (Math.abs(x) - 3.6) / (HW - 3.6), sl = pk && e > 0 ? -Math.sign(x) * pk * PIPE_H * 2 * e / (HW - 3.6) : 0, l = 1 / Math.hypot(1, sl); pt(top.p, x, py(x)); top.n.push((U.x + R.x * sl) * l, (U.y + R.y * sl) * l, (U.z + R.z * sl) * l); top.uv.push((x + hw) / (2 * hw), s * vk); }
      if (prev) for (let o = 0; o < X - 1; o++) { const a = b0 - X + o, c = b0 + o; top.i.push(a, a + 1, c, a + 1, c + 1, c); }
      const lip = py(hw), bump = style.wave ? .5 + .5 * Math.abs(Math.sin(q * 1.9)) : 1, hl = path.open[0][i] ? .03 : H * bump, hr = path.open[1][i] ? .03 : H * bump, ec = isMain ? (Math.floor(q / style.n) % 2 ? trim : trim2) : (Math.floor(q / 3) % 2 ? alt : trim2), gl = isMain ? style.g : .7, bw = hw + .9;
      const seg = [
        [-hw, lip, -hw - .22, lip + hl, 1, .3, ec, gl], [-hw - .22, lip + hl, -bw, lip + hl, 0, 1, ec, gl * 1.2], [-bw, lip + hl, -bw, -.6, -1, 0, body, 0], [-bw, -.6, -hw * .45, -th, -.6, -1, body, .05],
        [-hw * .45, -th, hw * .45, -th, 0, -1, belly, .3],
        [hw * .45, -th, bw, -.6, .6, -1, body, .05], [bw, -.6, bw, lip + hr, 1, 0, body, 0], [bw, lip + hr, hw + .22, lip + hr, 0, 1, ec, gl * 1.2], [hw + .22, lip + hr, hw, lip, -1, .3, ec, gl]];
      const g0 = bd.p.length / 3;
      for (const [x1, y1, x2, y2, a, b, c, g] of seg) for (let z = 0; z < 2; z++) { pt(bd.p, z ? x2 : x1, z ? y2 : y1); bd.n.push(R.x * a + U.x * b, R.y * a + U.y * b, R.z * a + U.z * b); bd.c.push(c.r, c.g, c.b); bd.g.push(g); bd.b.push(0, 0, 0, 0); }
      if (prev) for (let e = 0; e < 9; e++) { const a = g0 - 18 + e * 2, c = g0 + e * 2; bd.i.push(a, c, a + 1, a + 1, c, c + 1); }
      prev = true;
    }
    if (top.i.length) add(decalGeo(top), bd);
  }
}
/* rail: tubo spesso e luminoso, invito a terra, staffe verso la pista */
function railGeo(path, g, pal) {
  const c1 = new THREE.Color(0xffffff), c2 = new THREE.Color(pal.alt === '#ffffff' ? 0xffe14d : 0xffcf2e), S = 7, F = newFrame(), n = new V3();
  for (let i = 0; i < path.N; i++) {
    const P = path.P[i], R = path.R[i], U = path.U[i], c = i % 8 < 4 ? c1 : c2, b = g.p.length / 3, rr = .3 * (i < 3 ? .5 + i * .2 : 1);
    for (let j = 0; j < S; j++) { const a = j / S * 6.283; n.set(0, 0, 0).addScaledVector(R, Math.cos(a)).addScaledVector(U, Math.sin(a)); g.p.push(P.x + n.x * rr - U.x * .16, P.y + n.y * rr - U.y * .16, P.z + n.z * rr - U.z * .16); g.n.push(n.x, n.y, n.z); g.c.push(c.r, c.g, c.b); g.g.push(1); g.b.push(0, 0, 0, 0); if (i) { const a0 = b - S + j, a1 = b - S + (j + 1) % S; g.i.push(a0, a1, b + j, a1, b + (j + 1) % S, b + j); } }
  }
  const m = new THREE.Matrix4(), A = new V3(), B = new V3(), X = new V3(), Z = new V3(), body = pal.body, beam = (a, b, w, col, gl) => { X.subVectors(b, a); const l = X.length(); if (l < .3) return; X.divideScalar(l); Z.crossVectors(X, F.t).normalize(); m.makeBasis(Z, X, F.t).setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); g.addM(gB(w, l, w), col, m, gl); };
  for (let s = 18; s < path.len - 12; s += 12) { path.at(s, F); A.copy(F.p).addScaledVector(F.u, -.35); path.parent.at(path.s0 + (path.s1 - path.s0) * s / path.len, F); const sd = Math.sign(path.x0), lx = B.subVectors(A, F.p).dot(F.r); if (Math.abs(lx) < HW + .5) { B.copy(F.p).addScaledVector(F.r, lx); beam(A, B, .3, body, 0); continue; } B.copy(F.p).addScaledVector(F.r, sd * (HW + .7)).addScaledVector(F.u, -.7); beam(A, B, .34, body, 0); }
}
/* foglio appoggiato sulla pista: pad, traguardo, rampe */
function decal(path, s, x, w, l, hf, out, steps = 6, x0 = x) {
  const F = newFrame(), b = out.p.length / 3, C = path.pipes.length ? 6 : 2;
  for (let i = 0; i <= steps; i++) for (let j = 0; j <= C; j++) { const S = s - l + l * i / steps; path.at(S, F); const px = lerp(x0, x, i / steps) + (j / C - .5) * w, y = hf(i / steps) + path.pipeY(S, px); out.p.push(F.p.x + F.r.x * px + F.u.x * y, F.p.y + F.r.y * px + F.u.y * y, F.p.z + F.r.z * px + F.u.z * y); out.n.push(F.u.x, F.u.y, F.u.z); out.uv.push(j / C, i / steps * (l / w) * (out.rep || 1)); }
  for (let i = 0; i < steps; i++) for (let j = 0; j < C; j++) { const a = b + i * (C + 1) + j, c = a + C + 1; out.i.push(a, a + 1, c, a + 1, c + 1, c); }
}
const decalGeo = d => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(d.uv, 2)); g.setIndex(d.i); return g; };
const newDecal = () => ({ p: [], n: [], uv: [], i: [] });
const _z = new V3();
function basis(m, F, x, h, sc = 1) { // matrice di un oggetto in coordinate pista (davanti = -Z)
  _z.copy(F.t).negate(); m.makeBasis(F.r, F.u, _z); if (sc !== 1) m.scale(_sc.set(sc, sc, sc));
  m.setPosition(F.p.x + F.r.x * x + F.u.x * h, F.p.y + F.r.y * x + F.u.y * h, F.p.z + F.r.z * x + F.u.z * h); return m;
}
const _sc = new V3();
/* kicker, cassoni e muretti (stesse misure di path.ground) con spigoli luminosi */
function propGeo(path, q, g, pal) {
  const F = newFrame(), n = q.k === 'ledge' ? Math.ceil(q.len / 6) : q.k === 'box' ? 7 + Math.ceil(q.len / 6) : 8, w = q.hw, f = q.k === 'ledge' ? .06 : .7, body = new THREE.Color(q.k === 'kicker' ? 0xffcf2e : q.k === 'box' ? 0x2f3550 : pal.trim2), side = new THREE.Color(q.k === 'ledge' ? pal.body : 0x20243a), edge = new THREE.Color(q.k === 'kicker' ? 0xff4a2a : q.k === 'box' ? 0x35f0d0 : 0xffcf2e), st = new THREE.Color(0x1c2233);
  const v = (o, x, y) => o.push(F.p.x + F.r.x * x + F.u.x * y, F.p.y + F.r.y * x + F.u.y * y, F.p.z + F.r.z * x + F.u.z * y);
  let b0 = -1;
  for (let i = 0; i <= n; i++) {
    const e = i / n, d = e * q.len; path.at(q.s - q.len + d, F); const base = path.pipeY(q.s - q.len + d, q.x), k = q.up ? Math.min(1, d / q.up) : 1, h = base + (q.k === 'kicker' ? q.h * k * k : q.k === 'box' ? q.h * smooth(k) : q.h) + .03, X = q.x, c = q.k === 'kicker' && i % 2 ? st : body;
    const L = [[X - w - f, base, side, 0, -1, .4], [X - w, h, side, 0, -1, .4], [X - w, h, edge, 1.1, 0, 1], [X - w + .22, h + .02, edge, 1.1, 0, 1], [X - w + .22, h + .02, c, .12, 0, 1], [X + w - .22, h + .02, c, .12, 0, 1], [X + w - .22, h + .02, edge, 1.1, 0, 1], [X + w, h, edge, 1.1, 0, 1], [X + w, h, side, 0, 1, .4], [X + w + f, base, side, 0, 1, .4]], a = g.p.length / 3;
    for (const [x, y, cc, gl, nx, ny] of L) { v(g.p, x, y); g.n.push(F.r.x * nx + F.u.x * ny, F.r.y * nx + F.u.y * ny, F.r.z * nx + F.u.z * ny); g.c.push(cc.r, cc.g, cc.b); g.g.push(gl); g.b.push(0, 0, 0, 0); }
    if (b0 >= 0) for (let j = 0; j < 10; j += 2) { const p = b0 + j, r = a + j; g.i.push(p, p + 1, r, p + 1, r + 1, r); }
    if (i === 0 || i === n) { // tappo davanti e dietro, con labbro luminoso
      const t = i ? 1 : -1, z = g.p.length / 3; for (const [x, y, cc, gl] of [[X - w - f, base, side, 0], [X + w + f, base, side, 0], [X + w, h - .18, side, 0], [X - w, h - .18, side, 0], [X - w, h - .18, edge, 1.2], [X + w, h - .18, edge, 1.2], [X + w, h + .03, edge, 1.2], [X - w, h + .03, edge, 1.2]]) { v(g.p, x, y); g.n.push(F.t.x * t, F.t.y * t, F.t.z * t); g.c.push(cc.r, cc.g, cc.b); g.g.push(gl); g.b.push(0, 0, 0, 0); } if (i || q.k === 'ledge') for (const o of [0, 4]) g.i.push(z + o, z + o + 1, z + o + 2, z + o, z + o + 2, z + o + 3);
    }
    b0 = a;
  }
}

/* ---------- mondo ---------- */
const NOISE = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';
const FOGF = 'uniform vec3 uFog,uSunC,uSun;uniform float uFY;vec3 haze(vec3 c,vec3 w){vec3 d=w-cameraPosition;float z=length(d);d/=z;float f=smoothstep(150.,1300.,z);f=max(f,clamp((uFY-w.y)/60.,0.,1.)*smoothstep(30.,340.,z)*.85);return mix(c,mix(uFog,uSunC,pow(max(dot(d,uSun),0.),5.)*.5),f);}';
const INST = '#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\n';
/* animazioni nel vertex shader: niente lavoro per fotogramma sulla CPU */
const ANIM = {
  spin: 'float an=uT*(.35+sd*.5);float cs=cos(an),sn=sin(an);transformed.xy=mat2(cs,sn,-sn,cs)*transformed.xy;',
  turn: 'float an=uT*.25+sd*6.;float cs=cos(an),sn=sin(an);transformed.xz=mat2(cs,sn,-sn,cs)*transformed.xz;transformed.y+=sin(uT*.8+sd*30.)*.12;',
  flag: 'float wv=-min(transformed.y,0.);transformed.z+=sin(uT*3.2+transformed.y*1.4+transformed.x*.8+sd*20.)*.16*wv;transformed.x+=sin(uT*2.1+transformed.y+sd*9.)*.05*wv;',
  bob: 'transformed.y+=sin(uT*.7+sd*40.)*.14;',
  jump: 'transformed.y+=abs(sin(uT*(4.5+sd*3.)+sd*30.))*.55*step(.18,sd);',
  flame: 'float fk=max(transformed.y,0.);transformed.y*=1.+.28*sin(uT*17.+sd*50.);transformed.x+=sin(uT*11.+sd*30.+fk*3.)*.16*fk;',
  flap: 'transformed.y+=abs(transformed.x)*sin(uT*7.+sd*40.)*.55;',
  sway: 'float wv=max(transformed.y,0.);transformed.x+=sin(uT*1.6+sd*30.)*.035*wv*wv;'
};

function buildWorld(track) {
  const { def, main } = track, p = def.pal, G = new THREE.Group(), rnd = rng(def.pts.length * 977 + 5), C = h => new THREE.Color(h), sk = def.sky, L = main.len;
  const sun = new V3(...def.sunDir).normalize(), seaY = def.seaY, uT = { value: 0 }, ftop = seaY + (def.scene === 'iride' || def.scene === 'space' ? -400 : 34);
  const U = { uT, uFog: { value: C(p.fog) }, uSunC: { value: C(p.sun).lerp(C(p.hor), .4) }, uSun: { value: sun }, uFY: { value: ftop }, uRim: { value: C(p.rim) }, uMid: { value: C(p.mid).lerp(C(p.hor), .45) } };
  const W = { group: G, spin: [], uni: { t: uT } };
  const dl = new THREE.DirectionalLight(p.light, def.scene === 'neon' ? 1.5 : 2.3); dl.position.set(sun.x * .7, .85, sun.z * .7); G.add(dl);
  G.add(new THREE.HemisphereLight(p.hemi, p.ground, 1.9));

  /* materiale di tutto il mondo: Lambert + bagliore + luce di contorno + foschia in quota e verso il sole */
  const mats = {}, wmat = (o = {}) => {
    const key = 'w' + JSON.stringify([o.anim, o.win, o.road, o.k]); if (mats[key]) return mats[key];
    const m = new THREE.MeshLambertMaterial({ vertexColors: !o.road, side: o.road ? THREE.FrontSide : THREE.DoubleSide, ...o.m });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (o.road ? '' : 'attribute float glow;') + 'varying float vGlow;varying vec3 vW;uniform float uT;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=' + (o.road ? '0.' : 'glow') + ';vec3 iO=vec3(0.);\n#ifdef USE_INSTANCING\niO=instanceMatrix[3].xyz;\n#endif\nfloat sd=fract(sin(dot(iO.xz,vec2(12.98,78.23)))*437.5);' + (ANIM[o.anim] || ''))
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 q=vec4(transformed,1.);\n' + INST + 'vW=(modelMatrix*q).xyz;');
      let em = '#include <emissivemap_fragment>\nfloat rm=1.-abs(dot(normal,normalize(vViewPosition)));';
      if (o.road) em += 'float pl=fract(vMapUv.y*.5-uT*.8);totalEmissiveRadiance*=.75+1.5*pow(pl,7.);float gz=pow(rm,3.);' + (def.road === 'asphalt' ? 'float pd=smoothstep(.42,.6,ns(vW.xz*.11));vec3 nc=mix(vec3(.02,.55,.75),vec3(.8,.06,.42),smoothstep(.35,.65,ns(vW.xz*.035+7.)));totalEmissiveRadiance+=nc*gz*(.25+pd*1.1)*(.6+.6*ns(vec2(vW.x*.6+vW.z*.6,uT*3.)));' : '');
      else em += (o.win ? 'vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));float zz=length(vW-cameraPosition);if(abs(gn.y)<.5&&vGlow<.05){vec2 wc=vec2(abs(gn.x)>abs(gn.z)?vW.z:vW.x,vW.y)/vec2(' + o.win[0] + ');vec2 f=fract(wc);float h=h2(floor(wc));float on=step(.2,f.x)*step(f.x,.8)*step(.22,f.y)*step(f.y,.78);on=mix(on,.35,smoothstep(160.,480.,zz));float lit=step(' + o.win[1] + ',h);vec3 lc=h>.93?vec3(' + o.win[4] + '):mix(vec3(' + o.win[2] + '),vec3(' + o.win[3] + '),fract(h*37.));diffuseColor.rgb*=1.-.4*on;totalEmissiveRadiance+=lc*on*lit;}' : '') + 'totalEmissiveRadiance+=diffuseColor.rgb*vGlow+uRim*pow(rm,3.5)*' + (def.scene === 'neon' ? '.5' : '.32') + ';';
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;varying vec3 vW;uniform float uT;uniform vec3 uRim,uMid;' + NOISE + FOGF)
        .replace('#include <emissivemap_fragment>', em)
        .replace('#include <opaque_fragment>', (o.road && def.gloss ? 'outgoingLight=mix(outgoingLight,uMid,pow(rm,4.)*' + def.gloss.toFixed(2) + ');' : '') + 'outgoingLight=haze(outgoingLight,vW);\n#include <opaque_fragment>').replace('#include <fog_fragment>', '');
    };
    m.customProgramCacheKey = () => key + def.id; return mats[key] = m;
  };
  const smat = (frag, u, { vx = '', ...o } = {}) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, ...o, uniforms: { ...U, ...u }, vertexShader: 'varying vec2 vU;varying vec3 vW,vN;varying vec3 vC;uniform float uT;void main(){vU=uv;vC=vec3(1.);vec4 q=vec4(position,1.);vec3 nn=normal;\n' + vx + '\n' + INST + '#ifdef USE_INSTANCING\nnn=mat3(instanceMatrix)*nn;\n#endif\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#endif\nq=modelMatrix*q;vW=q.xyz;vN=normalize(mat3(modelMatrix)*nn);gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'varying vec2 vU;varying vec3 vW,vN,vC;uniform float uT;' + Object.keys(u).map(k => 'uniform ' + (u[k].value.isTexture ? 'sampler2D ' : u[k].value.isColor || u[k].value.isVector3 ? 'vec3 ' : 'float ') + k + ';').join('') + NOISE + FOGF + 'void main(){' + frag + '\n#include <colorspace_fragment>\n}' });

  /* ---- cielo ---- */
  const sky = new THREE.Group(); G.add(sky); W.sky = sky;
  const ridge = { 1: 'float rg=.035+.045*abs(sin(az*3.+1.))+.03*abs(sin(az*7.+2.))+.014*abs(sin(az*17.))+.006*sin(az*43.);float r2=.02+.03*abs(sin(az*5.+4.))+.018*abs(sin(az*13.+1.))+.004*sin(az*61.);q=mix(q,mix(c,rc,.5),smoothstep(rg+.003,rg-.003,y));q=mix(q,mix(c,rc,.85),smoothstep(r2+.002,r2-.002,y));', 2: 'float ca=floor(az*28.);float hh=h2(vec2(ca,3.));float rg=.03+.13*hh*hh;float cb=floor(az*57.);float r2=.015+.07*h2(vec2(cb,9.));float bi=step(y,rg);vec2 wn=vec2(az*420.,y*330.);float wi=step(.72,h2(floor(wn)))*step(.3,fract(wn.x))*step(.35,fract(wn.y));q=mix(q,mix(c,rc,.62)+wi*vec3(.5,.35,.8)*.6,bi*step(-.02,y));q=mix(q,rc+wi*vec3(.1,.7,.9)*.8,step(y,r2)*step(-.02,y));' }[sk.ridge] || '';
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1900, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uT, a: { value: C(p.top) }, b: { value: C(p.mid) }, c: { value: C(p.hor) }, s: { value: C(p.sun) }, d: { value: sun }, rc: { value: C(sk.ridgeC || p.mid) }, n1: { value: C(p.planet1) }, n2: { value: C(p.planet2) } },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NOISE + 'uniform vec3 a,b,c,s,d,rc,n1,n2;uniform float uT;varying vec3 v;void main(){vec3 n=normalize(v);float y=n.y,az=atan(n.x,n.z);vec3 q=mix(c,b,smoothstep(-.03,.24,y));q=mix(q,a,smoothstep(.16,.8,y));float m=max(dot(n,d),0.);'
      + (sk.neb ? 'vec2 nb=n.xy*2.6+n.z*vec2(1.7,-2.1);float w1=ns(nb+ns(nb*2.)*1.4),w2=ns(nb*1.7+9.);q+=(n1*pow(w1,3.)*.9+n2*pow(w2,3.)*.7)*' + sk.neb.toFixed(1) + '*(.35+.65*smoothstep(.5,.9,ns(nb*5.)));' : '')
      + (sk.stars ? 'vec3 g=n*95.;vec3 fl=floor(g);float r=h2(fl.xy+fl.z*17.3);q+=' + sk.stars.toFixed(1) + '*step(.988,r)*smoothstep(.42,.05,length(fract(g)-.5))*(.6+.4*sin(uT*3.+r*900.))*smoothstep(-.05,.2,y+' + (sk.neb ? '1.' : '0.') + ');' : '')
      + (sk.aur ? 'if(y>.02){vec2 pa=n.xz/(y+.3);float cu=0.;for(int i=0;i<2;i++){float fi=float(i);float ln=pa.x*.9+.55*sin(pa.y*1.3+uT*.12+fi*2.)+.2*sin(pa.y*3.7-uT*.2)+fi*1.1-.5;cu+=exp(-abs(ln)*(ln>0.?2.6:15.))*(.45+.55*ns(vec2(pa.y*13.,uT*.5+fi*5.)));}q+=mix(vec3(.15,1.,.7),vec3(.75,.3,1.),smoothstep(.1,.6,y))*cu*smoothstep(.02,.2,y)*.55;}' : '')
      + 'q+=s*(smoothstep(.9988,.9993,m)*' + (sk.stars ? '.0' : '1.2') + '+pow(m,60.)*.32+pow(m,6.)*.17);'
      + (sk.cloud ? 'if(y>.01){vec2 cp=n.xz/(y+.13);vec2 o=cp*1.15+uT*.012;float k=ns(o)*.55+ns(o*2.3+4.)*.3+ns(o*5.1)*.15;float k2=ns(o+d.xz*.22)*.55+ns((o+d.xz*.22)*2.3+4.)*.3;float cl=smoothstep(.47,.62,k)*smoothstep(.02,.16,y)*' + Math.min(1, sk.cloud).toFixed(2) + ';vec3 lc=mix(mix(b,a,.25),mix(c,s,.45),smoothstep(.12,-.1,k2-k+.06));q=mix(q,lc,cl*.85);}' : '')
      + ridge + 'gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}'
  })); dome.renderOrder = -10; dome.frustumCulled = false; sky.add(dome);
  for (const q of def.planets) {
    const pd = new V3(...q.d).normalize().multiplyScalar(1500), pl = new THREE.Mesh(new THREE.SphereGeometry(q.r, 36, 24), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, uniforms: { a: { value: C(q.a || p.planet1) }, b: { value: C(q.b || p.planet2) }, c: { value: C(p.mid) }, d: { value: q.moon ? pd.clone().negate().normalize() : sun }, r: { value: q.r } },
      vertexShader: 'varying vec3 n,o,vv;uniform float r;void main(){n=normal;o=position/r;vec4 m=modelViewMatrix*vec4(position,1.);vv=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}',
      fragmentShader: NOISE + 'uniform vec3 a,b,c,d;varying vec3 n,o,vv;void main(){' + (q.moon ? 'float w=ns(o.xy*4.)*.6+ns(o.xy*9.+3.)*.4;vec3 q=mix(a,b,smoothstep(.45,.75,w)*.7)*1.15;float l=1.;' : 'float w=ns(vec2(o.y*9.+ns(o.xz*3.+o.y)*1.5,1.));vec3 q=mix(a,b,smoothstep(.25,.75,w));float l=dot(normalize(n),normalize(d+vec3(0,.7,0)));q=mix(c,q,smoothstep(-.35,.55,l)*.9);q+=b*pow(1.-abs(vv.z),3.)*.6;') + 'gl_FragColor=vec4(q,1.);\n#include <colorspace_fragment>\n}'
    })); pl.position.copy(pd); pl.renderOrder = -9; sky.add(pl);
    if (q.ring) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(q.r * 1.25, q.r * 2, 80, 1), new THREE.ShaderMaterial({
        transparent: true, side: THREE.DoubleSide, depthWrite: false, depthTest: false, uniforms: { a: { value: C(p.ring) }, r: { value: q.r }, pc: { value: pd } },
        vertexShader: 'varying float d;varying vec3 w;void main(){d=length(position.xy);w=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: NOISE + 'uniform vec3 a,pc;uniform float r;varying float d;varying vec3 w;void main(){float k=d/r;float b=.35+.65*ns(vec2(k*26.,0.));vec3 q=normalize(pc);float al=dot(w,q);float lat=length(w-q*al);float hid=(al>0.&&lat<r*.985)?0.:1.;gl_FragColor=vec4(a,b*.85*hid*smoothstep(1.25,1.3,k)*smoothstep(2.,1.9,k));\n#include <colorspace_fragment>\n}'
      })); ring.position.copy(pd); ring.rotation.set(1.25, .35, 0); ring.renderOrder = -8; sky.add(ring);
    }
  }
  /* ---- mare: nuvole, acqua, lava, griglia di città o anello ---- */
  const SEA = {
    clouds: 'vec2 q=w.xz*.011+vec2(uT*.05,uT*.02);float n=ns(q)*.6+ns(q*2.3+uT*.04)*.28+ns(q*5.1)*.12;n=smoothstep(.25,.72,n);n=floor(n*5.+.5)/5.*.65+n*.35;c=mix(b,a,n);',
    water: 'vec2 q=w.xz*.03;float n=ns(q+vec2(uT*.25,uT*.1)),n1=ns(q*2.7-vec2(uT*.3,0.));c=mix(b,a,smoothstep(.2,.95,n*.6+n1*.4)*.55);float fo=abs(n-n1);c+=a*smoothstep(.035,.0,fo)*.5*smoothstep(700.,60.,z);vec3 vd=normalize(w-cameraPosition);c=mix(c,uFog,pow(1.-abs(vd.y),4.)*.6);vec2 sd=normalize(uSun.xz);float gl=pow(max(dot(normalize(vd.xz),sd),0.),60.);c+=uSunC*gl*step(.6,ns(w.xz*vec2(.35)+uT*1.5))*.9;',
    lava: 'vec2 q=w.xz*.016;float n=ns(q+uT*.05)*.6+ns(q*2.6-uT*.07)*.4;float cr=1.-abs(n*2.-1.);c=mix(vec3(.05,.02,.025),b,smoothstep(.55,.8,cr));c=mix(c,a*1.25,smoothstep(.8,.99,cr));c+=b*.25*ns(q*.5+uT*.1);',
    grid: 'vec2 q=w.xz/44.;vec2 f=abs(fract(q)-.5);float ln=smoothstep(.4,.5,max(f.x,f.y));float ax=f.x>f.y?w.z:w.x;float cr=step(.8,fract(ax*.02+(f.x>f.y?1.:-1.)*uT*.7+h2(floor(q))));c=mix(b,a,ln*.5);c+=ln*cr*(f.x>f.y?vec3(1.,.25,.5):vec3(.2,.8,1.));vec2 k=floor(w.xz/5.5);c+=step(.86,h2(k))*mix(vec3(.9,.5,.2),vec3(.3,.5,1.),h2(k+3.))*.35*(1.-ln);',
    ring: 'float d=length(w.xz-vec2(-900.,500.));float n=ns(vec2(d*.05,0.))*.6+ns(vec2(d*.19,3.))*.4;n*=.8+.35*ns(w.xz*.09+vec2(uT*.7,0.));c=mix(b,a,n);'
  };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3600, 3600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { ...U, a: { value: C(p.sea1) }, b: { value: C(p.sea2) } }, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: NOISE + 'uniform vec3 a,b,uFog,uSunC,uSun;uniform float uT;varying vec3 w;void main(){float z=length(w-cameraPosition);vec3 c=b;' + (SEA[def.sea] || '') + 'gl_FragColor=vec4(mix(c,uFog,smoothstep(150.,1250.,z)),1.);\n#include <colorspace_fragment>\n}'
  })); sea.position.y = seaY; sea.visible = !!def.sea; W.sea = sea; G.add(sea);

  /* ---- controlli di ingombro: niente deve toccare strade e rail ad altezza rider ---- */
  const S = []; for (const q of track.paths) for (let i = 0; i < q.N; i++) S.push({ p: q.P[i], r: q.R[i], u: q.U[i], t: q.T[i], hw: q.hw + (q.kind === 'rail' ? .2 : 1), rail: q.kind === 'rail' });
  const cyl = (x, z, r, y0, y1) => { for (let i = 0; i < S.length; i += 3) { const q = S[i], d = r + q.hw + 4, a = q.p.x - x, b = q.p.z - z; if (a * a + b * b < d * d && y0 < q.p.y + 9 && y1 > q.p.y - 3) return false; } return true; };
  const GR = new Map(), gk = (a, b) => (a + 500) * 4096 + b + 500; for (const q of S) { const a = Math.floor(q.p.x / 24), b = Math.floor(q.p.z / 24), k = gk(a, b); let l = GR.get(k); if (!l) GR.set(k, l = []); l.push(q); }
  const _d = new V3(), pt = (P, rad, top = 7) => { const ga = Math.floor(P.x / 24), gb = Math.floor(P.z / 24); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of GR.get(gk(ga + i, gb + j)) || []) { _d.subVectors(P, q.p); if (_d.lengthSq() > 500) continue; if (Math.abs(_d.dot(q.t)) > 1.6) continue; const y = _d.dot(q.u); if (Math.abs(_d.dot(q.r)) < q.hw + rad && y > (q.rail ? -1.2 : -2) && y < top) return false; } return true; };

  const F = newFrame(), M = new THREE.Matrix4(), tint = arr => C(arr[rnd() * arr.length | 0]), v = new V3();
  /* istanze; sect>1 divide lungo la pista così fuori campo non si disegna */
  const inst = (geo, mat, list, sect = 1) => { let last; if (!list.length) { geo.dispose(); return null; } const n = Math.ceil(list.length / sect); for (let o = 0; o < list.length; o += n) { const l = list.slice(o, o + n), m = new THREE.InstancedMesh(geo, mat, l.length); l.forEach((q, i) => { m.setMatrixAt(i, q.m); if (q.c) m.setColorAt(i, q.c); }); if (sect === 1) m.frustumCulled = false; else m.computeBoundingSphere(); m.matrixAutoUpdate = false; G.add(m); last = m; } return last; };
  const one = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; G.add(m); return m; };
  const mk = (x, y, z, sx, sy, sz, ry, c) => ({ m: new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V3(sx, sy, sz)), c });
  const inLoop = (s, m = 6) => main.loops.some(l => s > l.a - m && s < l.b + m);
  /* arredo a bordo pista a passo regolare: è quello che fa sentire la velocità */
  const edge = (step, x, y, o = {}) => { const out = []; let j = 0; for (let s = o.from || step / 2; s < L; s += step, j++) for (const sd of o.alt ? [j % 2 ? 1 : -1] : [-1, 1]) { if (main.hole(s) || main.hole(s + 3) || inLoop(s) || (o.top !== false && s < 74) || (o.top !== false && s > L - 74)) continue; const e = sd > 0 ? 1 : 0, i = Math.round(s / main.ds) % main.N; if (main.open[e][i]) continue; main.at(s, F); if (o.flat && F.u.y < .7) continue; const yy = y + (o.curb ? main.pipeY(s, HW) : 0); if (!o.curb) { v.copy(F.p).addScaledVector(F.r, sd * x).addScaledVector(F.u, 1); if (!pt(v, o.rad || 1.2)) continue; if (o.h) { v.addScaledVector(F.u, o.h - 1); if (!pt(v, o.rad || 1.2)) continue; } } const m = basis(new THREE.Matrix4(), F, sd * x, yy, o.sc ? o.sc() : 1); if (sd > 0) m.multiply(FLIP); out.push({ m, c: o.c && o.c(j, sd), s }); } return out; };
  const FLIP = new THREE.Matrix4().makeRotationY(Math.PI); // il davanti (+X) guarda sempre la pista
  const near = []; for (const q of track.paths) for (let i = 0; i < q.N; i += 5) near.push(q.P[i]);
  const scatter = (n, r0, r1, f) => { const out = []; let tries = 0; while (out.length < n && tries++ < n * 14) { const b = near[rnd() * near.length | 0], a = rnd() * 6.283, d = r0 + rnd() * rnd() * r1, q = f(b.x + Math.cos(a) * d, b.z + Math.sin(a) * d, b); if (cyl(q.x, q.z, q.rad, q.y0, q.y1)) out.push(q); } return out; };
  const at = (x, z, rad, y0, y1, q) => Object.assign(q, { x, z, rad, y0, y1 });
  const landmark = (x0, z0, rad, y0, y1) => { for (let r = 0; r < 500; r += 14) for (let a = 0; a < 6.28; a += .5) { const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (cyl(x, z, rad, y0, y1)) return [x, z]; } return null; };
  let mx = 0, mz = 0, my = 0; for (const q of main.P) { mx += q.x / main.N; mz += q.z / main.N; my += q.y / main.N; }

  /* ---- pista ---- */
  const body = wmat(); W.matBody = body; const CURB = { tiles: { h: .7, n: 5, g: .4 }, moss: { h: .75, n: 7, g: .02, wave: 1 }, asphalt: { h: .6, n: 8, g: 1 }, glass: { h: .55, n: 6, g: .75 }, slab: { h: .8, n: 4, g: 0 }, basalt: { h: .8, n: 5, g: .15, wave: 1 }, steel: { h: .7, n: 6, g: .45 }, iride: { h: .2, n: 5, g: 1.1 } }[def.road];
  let top;
  if (def.road === 'iride') top = smat('float x=vU.x*7.;float b=floor(min(x,6.99));float f=x-b;vec3 h=b<.5?vec3(1.,.02,.05):b<1.5?vec3(1.,.2,.0):b<2.5?vec3(1.,.72,.0):b<3.5?vec3(.02,.75,.08):b<4.5?vec3(.0,.7,.95):b<5.5?vec3(.03,.12,1.):vec3(.45,.02,.95);float tr=pow(fract(vU.y*2.-uT*1.3+b*.13),6.);vec2 sp=vec2(vU.x*42.,vU.y*52.);float hs=h2(floor(sp));float tw=step(.98,hs)*smoothstep(.4,.05,length(fract(sp)-.5))*(.5+.5*sin(uT*5.+hs*900.));float zz=length(vW-cameraPosition);vec3 c=h*(.66+.12*sin(vU.y*9.42-uT*3.)+tr*.45)+tw*smoothstep(160.,40.,zz);float ln=smoothstep(.025,.0,min(f,1.-f))*step(.02,vU.x)*step(vU.x,.98);c=mix(c,h*1.2+.12,ln*.6);float ed=smoothstep(.03,.018,min(vU.x,1.-vU.x));c=mix(c,vec3(1.,.95,.7),ed);gl_FragColor=vec4(mix(c,haze(c,vW),.6),clamp(.9+tr*.1+ed,0.,1.));', {}, { transparent: true });
  else { const t = roadTex(def); top = wmat({ road: 1, m: { map: t.map, emissiveMap: t.glow, emissive: 0xffffff, emissiveIntensity: 1 } }); }
  ribbon(main, (g, bd) => { const m = one(g, top); if (def.road === 'iride') m.renderOrder = 1; one(bd.build(), body); }, p, CURB);
  const alts = { p: [], n: [], uv: [], i: [] }, altB = new Geo(), rails = new Geo();
  for (const k of main.kids) if (k.kind === 'rail') railGeo(k, rails, p); else ribbon(k, (g, bd) => { const o = alts.p.length / 3; for (const [a, n] of [['p', 'position'], ['n', 'normal'], ['uv', 'uv']]) for (const q of g.attributes[n].array) alts[a].push(q); for (const q of g.index.array) alts.i.push(q + o); const o2 = altB.p.length / 3; for (const a of ['p', 'n', 'c', 'g', 'b']) for (const q of bd[a]) altB[a].push(q); for (const q of bd.i) altB.i.push(q + o2); g.dispose(); }, p, CURB);
  if (alts.i.length) { one(decalGeo(alts), wmat({ road: 1, k: 'alt', m: { map: altTex(p), side: THREE.DoubleSide, emissive: p.alt, emissiveIntensity: .12, polygonOffset: true, polygonOffsetFactor: -1 } })); one(altB.build(), body); }
  if (rails.i.length) one(rails.build(), body);
  const pg = new Geo(); for (const q of main.props) propGeo(main, q, pg, p); if (pg.i.length) one(pg.build(), body);

  /* ---- pad, rampe, traguardo, frecce verso le scorciatoie ---- */
  const pads = newDecal(); for (const q of track.paths) for (const d of q.pads) decal(q, d.s + 5, d.x, 5, 10, () => .09, pads, 4);
  const padTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#16323a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd21f'; chevron(g, 64, 58, 50, 38, 30); g.fillStyle = '#ff6a1f'; chevron(g, 64, 122, 50, 38, 30); });
  one(decalGeo(pads), new THREE.MeshBasicMaterial({ map: padTex, polygonOffset: true, polygonOffsetFactor: -4 })).renderOrder = 2; W.padTex = padTex;
  const rd = newDecal(); for (const r of main.ramps) decal(main, r.s, r.x, r.hw * 2, RAMP, t => t * t * 2.4 + .05, rd, 10);
  const rampTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffcf2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2b33'; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 64, h); g.lineTo(i * 64 + 32, h); g.lineTo(i * 64 + 96, h - 64); g.lineTo(i * 64 + 64, h - 64); g.fill(); } g.fillStyle = '#ff5436'; chevron(g, 128, 110, 70, 56, 34); });
  if (rd.i.length) one(decalGeo(rd), new THREE.MeshLambertMaterial({ map: rampTex, side: THREE.DoubleSide, emissive: 0x554411 })).renderOrder = 2;
  const rl = new Geo(); for (const r of main.ramps) { main.at(r.s, F); for (const [y, hh, c, gl] of [[1.2, 2.4, p.body, 0], [2.3, .25, 0xff5436, 1.2]]) { basis(M, F, r.x, y); rl.addM(gB(r.hw * 2, hh, .3), c, M, gl); } } for (const k of main.kids) if (k.kind === 'high') { k.at(0, F); basis(M, F, 0, -.3); rl.addM(gB(11.8, .5, .8), 0xffcf2e, M, 1.2); }
  if (rl.i.length) one(rl.build(), body);
  const fd = newDecal(); decal(main, 4, 0, HW * 2, 5, () => .06, fd, 2);
  one(decalGeo(fd), new THREE.MeshLambertMaterial({ polygonOffset: true, polygonOffsetFactor: -4, map: canvasTex(512, 128, g => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#fff' : '#14181d'; g.fillRect(i * 32, j * 32, 32, 32); } }) })).renderOrder = 2;
  const ar = newDecal(); for (const k of main.kids) if (k.kind === 'high') decal(main, k.ramp.s - RAMP - 2, 0, 6, 44, () => .06, ar, 10); else if (k.kind === 'rail') decal(main, k.s0 - 1, k.x0, 2.6, 32, () => .06, ar, 10, k.x0 * .75); else decal(main, k.s0 + 1, k.x0, 7.5, 58, () => .06, ar, 14, k.x0 * .25);
  if (ar.i.length) one(decalGeo(ar), smat('float y=fract(vU.y*1.6-uT*1.2+abs(vU.x-.5)*.9);float a=smoothstep(.0,.06,y)*smoothstep(.5,.44,y)*smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x);gl_FragColor=vec4(col,a*.85);', { col: { value: C(p.alt === '#ffffff' ? 0xffffff : p.alt).lerp(C(0xffffff), .25) } }, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })).renderOrder = 2;

  /* ---- cartelli delle scorciatoie: un solo atlante ---- */
  if (main.kids.length) {
    const n = main.kids.length, label = { rail: 'RAIL', road: 'TAGLIA', high: 'IN ALTO' }, sd = newDecal();
    const tx = canvasTex(256, 160 * n, (g, w) => main.kids.forEach((k, i) => { const h = 160; g.save(); g.translate(0, i * h); g.fillStyle = '#12222a'; g.beginPath(); g.moveTo(24, 0); g.lineTo(w, 0); g.lineTo(w - 24, h); g.lineTo(0, h); g.fill(); g.fillStyle = k.kind === 'rail' ? '#ffcf2e' : p.alt === '#ffffff' ? '#ffe27a' : p.alt; g.beginPath(); g.moveTo(30, 7); g.lineTo(w - 9, 7); g.lineTo(w - 30, h - 7); g.lineTo(9, h - 7); g.fill(); g.fillStyle = k.kind === 'road' && p.alt !== '#ffffff' ? '#fff' : '#12222a'; g.font = 'italic 800 42px Kanit,Arial,sans-serif'; g.textAlign = 'center'; g.fillText(label[k.kind], w / 2, 52, w - 50); g.translate(w / 2, 106); g.rotate(k.kind === 'high' ? 0 : k.x0 < 0 ? -1.57 : 1.57); for (const y of [-34, 2, 38]) chevron(g, 0, y - 6, 34, 26, 20); g.restore(); }));
    main.kids.forEach((k, i) => { main.at(k.kind === 'high' ? k.ramp.s - 58 : k.s0 - 40, F); basis(M, F, k.kind === 'high' ? 0 : Math.sign(k.x0) * (HW + 4.4), k.kind === 'high' ? 10 : 5.4); const b = sd.p.length / 3; for (const [x, y] of [[-3.2, -2], [3.2, -2], [3.2, 2], [-3.2, 2]]) { v.set(x, y, 0).applyMatrix4(M); sd.p.push(v.x, v.y, v.z); sd.n.push(-F.t.x, -F.t.y, -F.t.z); sd.uv.push(x > 0 ? 1 : 0, 1 - (i + (y > 0 ? 0 : 1)) / n); } sd.i.push(b, b + 1, b + 2, b, b + 2, b + 3); });
    one(decalGeo(sd), new THREE.MeshBasicMaterial({ map: tx, alphaTest: .5, side: THREE.DoubleSide, fog: false }));
  }
  const glassT = main.kids.some(k => k.glass) && canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#d9fff6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5436'; for (let i = -1; i < 9; i++) for (const [a, b] of [[0, 20], [h - 20, h]]) { g.beginPath(); g.moveTo(i * 32, a); g.lineTo(i * 32 + 16, a); g.lineTo(i * 32 + 36, b); g.lineTo(i * 32 + 20, b); g.fill(); } g.fillStyle = '#12222a'; g.font = 'italic 800 34px Kanit,Arial,sans-serif'; g.textAlign = 'center'; g.fillText('SFONDA', w / 2, 62); g.fillText('COL TURBO', w / 2, 96); });
  for (const k of main.kids) if (k.glass) { k.glass.s = Math.min(k.len * .4, k.join.ks[k.join.ks.length - 1] + 26); const gm = new THREE.Mesh(gP(k.hw * 2 + 1.4, 5, 4, 3), new THREE.MeshBasicMaterial({ transparent: true, opacity: .6, side: THREE.DoubleSide, map: glassT })); k.at(k.glass.s, F); basis(gm.matrix, F, 0, 2.5); gm.matrixAutoUpdate = false; gm.renderOrder = 3; G.add(gm); k.glass.mesh = gm; }

  /* ---- partenza: arco, tribune, tifosi, fuochi d'artificio ---- */
  main.at(6, F); const sg = new Geo(); for (const s of [-1, 1]) sg.add(gC(1, 1.5, 17, 8), p.body, { t: [s * 13.6, 6, 0] }).add(gC(1.25, 1.25, .5, 8), p.trim, { glow: 1, t: [s * 13.6, 10.4, 0] }).add(gK(1.7, 3.4, 8), p.trim2, { glow: .35, t: [s * 13.6, 16.2, 0] }).add(gB(.3, 9, .3), p.trim, { glow: 1.1, t: [s * 12.5, 5, 1.1] });
  sg.add(gB(27, .7, 1.2), p.body, { t: [0, 14.3, 0] }).add(gB(27, .7, 1.2), p.body, { t: [0, 9, 0] }).add(gB(26, .22, 1.3), p.trim, { glow: 1.2, t: [0, 8.6, 0] });
  const st = one(sg.build(), body); basis(st.matrix, F, 0, 0);
  const ban = one(gP(26, 4.6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: canvasTex(1024, 180, (g, w, h) => { g.fillStyle = hx(p.trim === 0xffffff ? 0x5a2aa8 : p.trim); g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 26, w, h - 52); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { g.fillRect(i * 26, j * 13, 26, 13); g.fillRect(i * 26, h - 26 + j * 13, 26, 13); } g.font = 'italic 800 104px Kanit,Arial,sans-serif'; g.textAlign = 'center'; g.fillText('SCIA', w / 2, 126); g.font = 'italic 700 40px Kanit,Arial,sans-serif'; g.fillText('PARTENZA', 170, 104); g.fillText('ARRIVO', w - 170, 104); }) })); basis(ban.matrix, F, 0, 11.6);
  const stand = new Geo(); for (let r = 0; r < 4; r++) stand.add(gB(2.2, 1.1 + r * 1.1, 40), r % 2 ? p.trim2 : p.trim, { t: [-r * 2.2, (r * 1.1 - 1.1) / 2 - .4, 0] }).add(gB(.18, .18, 40), 0xffffff, { glow: .8, t: [1.05 - r * 2.2, r * 1.1 - .3, 0] });
  stand.add(gB(10, .5, 41), p.body, { t: [-3.6, -1.6, 0] }).add(gB(9.6, .3, 41), p.trim, { r: [0, 0, -.16], t: [-4.2, 9.6, 0] }).add(gB(.25, .3, 41), 0xffffff, { glow: 1, t: [.6, 8.8, 0] }); for (const z of [-19, 0, 19]) stand.add(gC(.22, .3, 11.5), p.body, { t: [-8, 4, z] });
  const stands = [], ppl = []; for (const s0 of [-44, 42]) for (const sd of [-1, 1]) { main.at(s0, F); const m = basis(new THREE.Matrix4(), F, sd * (HW + 5), .6); if (sd > 0) m.multiply(FLIP); stands.push({ m }); for (let r = 0; r < 4; r++) for (let j = 0; j < 14; j++) { if (rnd() < .12) continue; ppl.push({ m: m.clone().multiply(M.makeTranslation(-r * 2.2 + (rnd() - .5) * .6, r * 1.1 - .35, (j - 6.5) * 2.75 + (rnd() - .5))), c: tint([0xff5a4a, 0xffc83a, 0x3ad0c0, 0x6a8aff, 0xffffff, 0xff8ad0, 0x8fe05a]) }); } }
  inst(stand.build(), body, stands); const man = new Geo().add(gC(.3, .42, 1.1, 6), 0xffffff, { t: [0, .55, 0] }).add(gS(.34, 7, 5), 0xffd9b8, { t: [0, 1.42, 0] }); for (const s of [-1, 1]) man.add(gB(.16, .8, .16), 0xffffff, { r: [s * .35, 0, 0], t: [0, 1.35, s * .5] });
  inst(man.build(), wmat({ anim: 'jump' }), ppl);
  { // fuochi: posizione calcolata dal tempo nel vertex shader
    const N = 5 * 54, a = new Float32Array(N * 3), b = new Float32Array(N * 3); main.at(30, F); for (let i = 0; i < N; i++) { const k = i / 54 | 0, y = rnd() * 2 - 1, q = Math.sqrt(1 - y * y), h = rnd() * 6.283; a.set([Math.cos(h) * q, y, Math.sin(h) * q], i * 3); b.set([k, (k % 2 ? 1 : -1) * (24 + k * 9), 30 + k * 26], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('b', new THREE.BufferAttribute(b, 3));
    const fw = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT, o: { value: F.p.clone() }, r: { value: F.r.clone() }, f: { value: F.t.clone() } }, vertexShader: 'attribute vec3 b;uniform float uT;uniform vec3 o,r,f;varying vec4 c;void main(){float k=uT*.55+b.x*.37;float t=fract(k),n=floor(k);float rd=1.-exp(-t*5.);vec3 q=o+r*b.y+f*(b.z+sin(n*7.+b.x)*20.)+vec3(0.,44.+sin(n*3.+b.x*2.)*9.,0.)+position*rd*17.-vec3(0.,t*t*13.,0.);c=vec4(.6+.4*cos(6.28*(fract(n*.37+b.x*.21)+vec3(0.,.33,.67))),smoothstep(1.,.35,t)*step(.02,t));vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(700./-m.z,1.5,12.);}', fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(c.rgb,vec3(1.),smoothstep(.12,.0,d)*.7),c.a*smoothstep(.5,.1,d));\n#include <colorspace_fragment>\n}' })); fw.frustumCulled = false; fw.renderOrder = 4; G.add(fw);
  }
  /* ---- particelle d'atmosfera in una scatola attorno alla camera ---- */
  { const A = def.air, n = A.n, rain = A.rain ? 2 : 1, a = new Float32Array(n * 3 * rain), e = new Float32Array(n * rain); for (let i = 0; i < n; i++) { const q = [rnd(), rnd(), rnd()]; for (let j = 0; j < rain; j++) { a.set(q, (i * rain + j) * 3); e[i * rain + j] = j; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: A.add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uT, vl: { value: new V3(...A.v) }, col: { value: C(A.col) }, sz: { value: A.size || 1 } }, vertexShader: 'attribute float e;uniform float uT,sz;uniform vec3 vl;varying float a;void main(){vec3 B=vec3(90.,60.,90.);vec3 q=position*B+vl*uT;q+=vec3(sin(uT*.9+position.y*40.),0.,cos(uT*.7+position.x*40.))*' + (A.rain ? '0.' : '1.2') + ';q=cameraPosition+mod(q-cameraPosition,B)-B*.5;q-=vl*e*.028;vec4 m=viewMatrix*vec4(q,1.);a=smoothstep(46.,20.,-m.z)*smoothstep(1.,5.,-m.z)*' + (A.rain ? '(1.-e)*.6' : '(.55+.45*sin(uT*3.+position.z*50.))') + ';gl_Position=projectionMatrix*m;gl_PointSize=min(22.,sz*900./max(1.,-m.z));}', fragmentShader: 'uniform vec3 col;varying float a;void main(){' + (A.rain ? 'float d=0.;' : 'float d=length(gl_PointCoord-.5);') + 'gl_FragColor=vec4(col,a*smoothstep(.5,.1,d));\n#include <colorspace_fragment>\n}' });
    const o = A.rain ? new THREE.LineSegments(g, m) : new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 4; G.add(o); }

  /* ---- ambienti a sezioni lungo la strada (sale, grotte, tunnel) e portali ---- */
  const hallS = (step, need = 1) => { const out = []; for (const [a, b] of def.halls) for (let s = main.sOf(a); s < main.sOf(b); s += step) { if (main.hole(s) || inLoop(s, 20)) continue; main.at(s, F); let ok = true; for (const [x, y] of [[-HW - 4, 1], [HW + 4, 1], [-HW - 4, 7], [HW + 4, 7], [-HW - 2, 15], [HW + 2, 15], [0, 19]]) { v.copy(F.p).addScaledVector(F.r, x).addScaledVector(F.u, y); if (!pt(v, need)) ok = false; } if (ok) out.push({ m: basis(new THREE.Matrix4(), F, 0, 0), s }); } return out; };
  const inHall = s => (def.coil && s > main.sOf(def.coil[0]) - 45 && s < main.sOf(def.coil[1]) + 25) || def.halls.some(([a, b]) => s > main.sOf(a) - 14 && s < main.sOf(b) + 14);
  const gateS = n => { const out = []; for (let i = 0; i < n; i++) { const s = L * (i + .55) / n; if (s < 90 || s > L - 80 || main.hole(s) || inLoop(s, 25) || inHall(s)) continue; main.at(s, F); if (F.u.y < .75) continue; let ok = true; for (const [x, y] of [[-HW - 5.5, 1], [HW + 5.5, 1], [-HW - 5, 8], [HW + 5, 8], [-6, 15], [6, 15]]) { v.copy(F.p).addScaledVector(F.r, x).addScaledVector(F.u, y); if (!pt(v, 1.8)) ok = false; } if (ok) out.push({ m: basis(new THREE.Matrix4(), F, 0, 0), s }); } return out; };
  /* corpo sinuoso attorno alla strada: drago di pietra, liana */
  const coil = (g, a, b, R, turns, r0, col, o = {}) => { const s0 = main.sOf(a), s1 = main.sOf(b), n = 110, Sg = 9, P = [], c = new THREE.Color(col), c2 = new THREE.Color(o.belly || col); for (let i = 0; i <= n; i++) { const k = i / n; main.at(lerp(s0, s1, k), F); const an = (o.a0 || -1.2) + k * turns * 6.283, rr = R * (1 + .06 * Math.sin(k * 20)); P.push(F.p.clone().addScaledVector(F.r, Math.sin(an) * rr).addScaledVector(F.u, Math.cos(an) * rr + 1)); }
    const T = new V3(), N = new V3(), B = new V3(1, 0, 0); for (let i = 0; i <= n; i++) { T.subVectors(P[Math.min(n, i + 1)], P[Math.max(0, i - 1)]).normalize(); B.addScaledVector(T, -B.dot(T)).normalize(); N.crossVectors(T, B); const k = i / n, rr = r0 * Math.min(1, .12 + k * 2.2) * (o.taper ? 1 - .35 * smooth((k - .82) / .18) : 1), base = g.p.length / 3; for (let j = 0; j < Sg; j++) { const an = j / Sg * 6.283, x = Math.cos(an), y = Math.sin(an), q = j % 3 ? c : c2; g.p.push(P[i].x + (B.x * x + N.x * y) * rr, P[i].y + (B.y * x + N.y * y) * rr, P[i].z + (B.z * x + N.z * y) * rr); g.n.push(B.x * x + N.x * y, B.y * x + N.y * y, B.z * x + N.z * y); g.c.push(q.r, q.g, q.b); g.g.push(0); g.b.push(0, 0, 0, 0); if (i) { const p0 = base - Sg + j, p1 = base - Sg + (j + 1) % Sg; g.i.push(p0, base + j, p1, p1, base + j, base + (j + 1) % Sg); } }
}
    if (o.spike) for (let i = 5; i <= n; i += 3) { const k = i / n, rr = r0 * Math.min(1, .12 + k * 2.2); T.subVectors(P[Math.min(n, i + 1)], P[i - 1]).normalize(); main.at(lerp(s0, s1, k), F); N.subVectors(P[i], F.p); N.addScaledVector(F.t, -N.dot(F.t)).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); M.makeBasis(v.crossVectors(N, T).normalize(), N, T).setPosition(P[i].x + N.x * rr * 1.3, P[i].y + N.y * rr * 1.3, P[i].z + N.z * rr * 1.3); g.addM(gK(rr * .42, rr * 1.5, 4), o.spike, M, .05); }
    return { P, T: T.clone() }; };
  const flowM = (a, b, o = {}) => smat('float x=vU.x*' + (o.w || 9) + '.;float n=ns(vec2(x,vU.y*' + (o.l || 5) + '.+uT*' + (o.v || '2.2') + '))*.6+ns(vec2(x*2.7,vU.y*' + (o.l || 5) * 2 + '.+uT*' + (o.v || '2.2') + '*1.6))*.4;vec3 c=mix(b,a,smoothstep(.3,.72,n));c=mix(c,a,smoothstep(.16,.0,vU.y)*.9+smoothstep(.94,1.,vU.y)*.7);float al=' + (o.al || '.93') + '*smoothstep(0.,.07,vU.x)*smoothstep(1.,.93,vU.x);gl_FragColor=vec4(haze(c,vW),al);', { a: { value: C(a) }, b: { value: C(b) } }, { transparent: true, depthWrite: !!o.dw });
  const beamM = (c, k = .3) => smat('float a=smoothstep(0.,.5,vU.x)*smoothstep(1.,.5,vU.x)*smoothstep(0.,1.,vU.y)*' + k.toFixed(2) + '*(.8+.2*sin(uT*.8+vW.x*.1));gl_FragColor=vec4(col*vC,a);', { col: { value: C(c) } }, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const K = { def, main, p, G, W, rnd, C, S, F, M, v, U, uT, sun, seaY, L, wmat, smat, body, inst, one, mk, edge, scatter, at, landmark, cyl, pt, hallS, inHall, gateS, coil, flowM, beamM, tint, mx, mz, my, FLIP, near };
  K.fly = null; SCENES[def.scene](K);

  /* ---- traffico: navi, uccelli, pipistrelli... ---- */
  if (K.fly) { const f = K.fly, n = f.n || 22; W.cars = Array.from({ length: n }, (_, i) => ({ r: f.r + (i % 3) * f.dr + rnd() * 14, y: my + f.y + (i % 3) * 16 + rnd() * 8, a: rnd() * 6.28, v: (i % 2 ? 1 : -1) * f.v * (.8 + rnd() * .4), c: tint(f.c) })); W.carMesh = inst(f.geo, wmat({ anim: f.anim }), W.cars.map(c => ({ m: new THREE.Matrix4().makeTranslation(c.r, c.y, c.a * 50), c: c.c }))); W.carS = f.sc || 2; }
  const _s = new V3();
  W.update = (t, dt, cam) => {
    uT.value = t % 3600; sky.position.copy(cam.position); sea.position.x = cam.position.x; sea.position.z = cam.position.z; padTex.offset.y = -(t * 2.2 % 1);
    if (W.cars) { for (let i = 0; i < W.cars.length; i++) { const c = W.cars[i]; c.a += c.v * dt; M.makeRotationY(-c.a + (c.v > 0 ? Math.PI : 0)).scale(_s.set(W.carS, W.carS, W.carS)).setPosition(mx + Math.cos(c.a) * c.r, c.y, mz + Math.sin(c.a) * c.r); W.carMesh.setMatrixAt(i, M); } W.carMesh.instanceMatrix.needsUpdate = true; }
  };
  W.dispose = () => { const T = new Set(); G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { for (const k in o.material) if (o.material[k] && o.material[k].isTexture) T.add(o.material[k]); if (o.material.uniforms) for (const k in o.material.uniforms) { const x = o.material.uniforms[k].value; if (x && x.isTexture) T.add(x); } o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.dispose) o.dispose(); }); T.forEach(t => t.dispose()); };
  return W;
}

/* ---------- scenografie: ogni pista ha forme sue, non solo colori ---------- */
/* volta fatta di tessere: R raggio, sy schiacciamento, d profondità */
const vault = (g, R, sy, y, d, n, f, a0 = 0, a1 = Math.PI) => { for (let i = 0; i < n; i++) { const a = lerp(a0, a1, (i + .5) / n), x = Math.cos(a) * R, yy = Math.sin(a) * R * sy, w = R * (a1 - a0) / n * Math.hypot(Math.sin(a), sy * Math.cos(a)) * 1.06, [c, gl, t] = f(i); g.add(gB(w, t || .3, d), c, { r: [0, 0, Math.atan2(sy * Math.cos(a), -Math.sin(a))], t: [x, y + yy, 0], glow: gl || 0 }); } return g; };
const gothic = (g, w, y, h, d, t, col, gl = 0) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = i / 4, b = (i + 1) / 4, X = q => w * Math.cos(q * 1.571), Y = q => h * Math.pow(Math.sin(q * 1.571), .85), x0 = X(a), x1 = X(b), y0 = Y(a), y1 = Y(b), l = Math.hypot(x1 - x0, y1 - y0); g.add(gB(l * 1.08, t, d), col, { r: [0, 0, Math.atan2(y1 - y0, s * (x1 - x0))], t: [s * (x0 + x1) / 2, y + (y0 + y1) / 2, 0], glow: gl }); } return g; };
const SCENES = {
  city(K) {
    const { p, wmat, body, inst, edge, scatter, at, mk, rnd, tint, hallS, gateS, beamM, seaY } = K;
    const lamp = new Geo().add(gC(.13, .22, 7, 6), 0x1f5560, { t: [0, 3.2, 0] }).add(gB(2.6, .14, .14), 0x1f5560, { t: [1.1, 6.6, 0] }).add(gC(.05, .4, .4, 8), 0xff5436, { t: [2.2, 6.4, 0] }).add(gS(.42, 8, 6), 0xffe9a8, { t: [2.2, 6, 0], glow: 1.3 }).add(gB(.5, .8, .5), 0xf6ead6, { t: [0, .1, 0] });
    inst(lamp.build(), body, edge(21, HW + 1.9, 0, { h: 6 }), 6);
    const flag = new THREE.PlaneGeometry(1.1, 2.6, 3, 6).translate(.65, -1.3, 0); inst(new Geo().add(flag, 0xffffff).build(), wmat({ anim: 'flag' }), edge(21, HW + 1.9, 5.7, { h: 1, c: j => K.C([0xff5436, 0x12a594, 0xffc83a, 0xffffff][j % 4]) }), 4);
    inst(new Geo().add(gC(.17, .22, .7, 7), 0xffffff, { t: [0, .35, 0] }).add(gS(.24, 7, 5), 0xffc24a, { t: [0, .82, 0], glow: .7 }).build(), body, edge(7, HW + .58, .7, { curb: 1, top: false }), 7);
    /* mercato: tende a righe sopra la strada */
    const mk1 = new Geo(); for (const s of [-1, 1]) for (const z of [-4.6, 4.6]) mk1.add(gC(.25, .3, 9, 8), 0x8a4a34, { t: [s * (HW + 3), 4, z] }); vault(mk1, HW + 3.4, .55, 8, 9.6, 14, i => [i % 2 ? 0xffffff : 0xff5436, .16]); for (let i = 0; i < 5; i++) mk1.add(gS(.5, 8, 6), [0xffd36a, 0xff8f5a, 0x7fe8d8][i % 3], { glow: 1, t: [(i - 2) * 4.4, 11.2 + Math.cos((i - 2) * .7) * 1.6, 0] }); for (const s of [-1, 1]) mk1.add(gB(2.4, 1.3, 7), 0xb8693f, { t: [s * (HW + 3.4), .4, 0] }).add(gB(2.2, .5, 1.8), 0xffb03a, { t: [s * (HW + 3.3), 1.3, -2.2] }).add(gB(2.2, .5, 1.8), 0x5ac47a, { t: [s * (HW + 3.3), 1.3, 0] }).add(gB(2.2, .5, 1.8), 0xff5a5a, { t: [s * (HW + 3.3), 1.3, 2.2] });
    const HS = hallS(10.4); inst(mk1.build(), body, HS, 2);
    /* case bianche impilate con cupole, che escono dalle nuvole */
    const t1 = new Geo(); [[1, .5, 0, 0], [.78, .28, .5, .1], [.56, .2, .78, -.08]].forEach(([w, h, y, o], i) => t1.add(gB(w * 2, h, w * 2), 0xfff1dd, { t: [o, y + h / 2, o] }).add(gB(w * 2.1, .012, w * 2.1), [0xff5436, 0x12a594, 0xffc83a][i], { t: [o, y + h, o], glow: .35 })); t1.add(new THREE.SphereGeometry(.5, 12, 6, 0, 6.3, 0, 1.57), 0x2fa8b0, { s: [1, .26, 1], t: [-.08, .98, -.08], glow: .12 }).add(gC(.02, .04, .16, 5), 0xffffff, { t: [-.08, 1.16, -.08] }).add(gB(.7, .3, .7), 0xffd9b8, { t: [1.05, .15, .6] }).add(gK(.55, .1, 4), 0xff7a4a, { t: [1.05, .35, .6], r: [0, .785, 0] });
    inst(t1.build(), wmat({ win: ['6.5,8.', '.62', '1.,.72,.3', '1.,.5,.25', '.3,.9,.8'] }), scatter(64, 40, 300, (x, z) => { const h = 60 + rnd() * 110, r = 8 + rnd() * 9; return at(x, z, r * 1.6, seaY, seaY + h * 1.25, mk(x, seaY - 6, z, r, h, r, rnd() * 6, tint([0xffffff, 0xffe2c4, 0xd6f2ee, 0xffcdb4]))); }));
    /* isole volanti con alberi e, sulle più grandi, mulini */
    const isl = new Geo().add(facet(new THREE.ConeGeometry(1, 1.6, 9, 3)), 0xb8644f, { r: [Math.PI, 0, 0], t: [0, -.8, 0] }).add(gC(1.04, .98, .16, 9), 0x4cb87c, { t: [0, .02, 0] }); for (let i = 0; i < 6; i++) { const a = i * 1.1 + .5, d = .45 + i % 3 * .16, q = .16 + i % 2 * .06; isl.add(gC(.02, .035, .3, 5), 0x7a4a3a, { t: [Math.cos(a) * d, .24, Math.sin(a) * d] }).add(gI(q, 1), i % 2 ? 0xff7f6b : 0x57c98a, { t: [Math.cos(a) * d, .46, Math.sin(a) * d] }); } isl.add(gB(.3, .22, .26), 0xffffff, { t: [-.3, .2, .3] }).add(gK(.26, .16, 4), 0xff5436, { t: [-.3, .39, .3], r: [0, .785, 0] });
    const IS = scatter(40, 26, 130, (x, z, b) => { const r = 6 + rnd() * 12, y = b.y - 6 + rnd() * 26; return at(x, z, r + 2, y - r * 1.7, y + r * 1.8, { ...mk(x, y, z, r, r, r, rnd() * 6), r, y }); }); inst(isl.build(), body, IS);
    const big = IS.filter(q => q.r > 10).slice(0, 14), mt = new THREE.Matrix4(); inst(new Geo().add(gC(.12, .2, .95, 9), 0xfff6e6, { t: [0, .5, 0] }).add(gK(.17, .22, 9), 0xff5436, { t: [0, 1.08, 0] }).add(gC(.03, .03, .2, 6), 0x7a4a3a, { r: [1.57, 0, 0], t: [0, .95, .2] }).build(), body, big);
    const bl = new Geo().add(gS(.05, 6, 5), 0xffc24a); for (let i = 0; i < 4; i++) bl.add(gB(.16, .62, .02), i % 2 ? 0xffffff : 0xffe2c4, { t: [.05, .38, 0] }).add(gB(.02, .72, .03), 0x7a4a3a, { t: [-.04, .38, 0] }); const pB = new Geo(); { const base = bl.build(); for (let i = 0; i < 4; i++) { const q = base.clone().rotateZ(i * 1.571); const n0 = pB.p.length / 3; pB.p.push(...q.attributes.position.array); pB.n.push(...q.attributes.normal.array); pB.c.push(...q.attributes.color.array); pB.g.push(...q.attributes.glow.array); for (const e of q.index.array) pB.i.push(e + n0); q.dispose(); } base.dispose(); }
    inst(pB.build(), wmat({ anim: 'spin' }), big.map(q => ({ m: q.m.clone().multiply(mt.makeTranslation(0, .95, .3)) })));
    /* mongolfiere */
    const bal = new Geo(); for (let i = 0; i < 10; i++) bal.add(new THREE.SphereGeometry(1, 3, 10, i * .6283, .6283, 0, 2.5), i % 2 ? 0xffffff : 0xff5436, { glow: .14 }); bal.add(gB(.36, .28, .36), 0x8a5a3a, { t: [0, -1.5, 0] }).add(gC(.3, .22, .5, 6, true), 0xffc24a, { t: [0, -1.05, 0], glow: .5 });
    inst(bal.build(), wmat({ anim: 'bob' }), scatter(22, 40, 200, (x, z, b) => { const r = 5 + rnd() * 7, y = b.y + 14 + rnd() * 60; return at(x, z, r + 2, y - r * 2, y + r * 1.4, mk(x, y, z, r, r, r, rnd() * 6, tint([0xffffff, 0xffd070, 0x9ff0e0, 0xffb0c0]))); }));
    /* faro con fascio */
    const lm = K.landmark(K.mx, K.mz, 22, seaY, 120); if (lm) { const g = new Geo(); for (let i = 0; i < 6; i++) g.add(gC(9 - i * .9, 9.9 - i * .9, 24, 16), i % 2 ? 0xff5436 : 0xffffff, { t: [lm[0], seaY + 12 + i * 24, lm[1]] }); g.add(gC(7, 5, 2, 16), 0x1f5560, { t: [lm[0], seaY + 145, lm[1]] }).add(gC(3.6, 3.6, 8, 12), 0xfff0b0, { t: [lm[0], seaY + 150, lm[1]], glow: 1.3 }).add(gK(6, 7, 14), 0xff5436, { t: [lm[0], seaY + 157, lm[1]] }).add(rock(20, 3, 2), 0xb8644f, { t: [lm[0], seaY, lm[1]] }); K.one(g.build(), body); const b = K.one(new THREE.PlaneGeometry(190, 26).translate(95, 0, 0), beamM(0xfff0b0, .35)); b.material.vertexShader = b.material.vertexShader.replace('vec3 nn=normal;', 'vec3 nn=normal;q.y*=.15+.85*vU.x;vU=vec2(vU.y,1.-vU.x);float an=uT*.5;q.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*q.xz;'); b.position.set(lm[0], seaY + 150, lm[1]); b.updateMatrix(); b.frustumCulled = false; b.renderOrder = 3; }
    /* portali: archi con ruota di vetro */
    const gt = new Geo().add(gT(HW + 5.5, .7, 6, 26, Math.PI), 0xfff1dd, { t: [0, -.5, 0] }).add(gT(HW + 4.6, .2, 5, 26, Math.PI), 0xff5436, { glow: 1.1, t: [0, -.5, 0] }).add(gT(HW + 6.6, .3, 5, 26, Math.PI), 0x12a594, { t: [0, -.5, 0], glow: .3 }); for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI; gt.add(gB(.4, 1.6, .5), 0xffc83a, { r: [0, 0, a - 1.57], t: [Math.cos(a) * (HW + 6), Math.sin(a) * (HW + 6) - .5, 0], glow: .5 }); } inst(gt.build(), body, gateS(10));
    const sh = new Geo().add(gS(1, 8, 6), 0xffffff, { s: [.8, .5, 2.2] }).add(gB(.08, 3, .08), 0x7a4a3a, { t: [0, 1.6, 0] }).add(gP(2.4, 2.2), 0xffffff, { r: [0, 1.2, 0], t: [.1, 1.9, 0], glow: .2 }).add(gS(.3, 6, 5), 0xffd36a, { glow: 1.2, t: [0, .2, 2.1] }); K.fly = { geo: sh.build(), r: 330, dr: 60, y: 34, v: .05, sc: 3.2, c: [0xffffff, 0xff8f6a, 0xffd36a, 0x9ff0dc] };
  },

  jungle(K) {
    const { p, wmat, body, inst, edge, scatter, at, mk, rnd, tint, hallS, gateS, flowM, beamM, seaY, F, M, v } = K;
    const palm = new Geo(); for (let i = 0; i < 5; i++) palm.add(gC(.2 - i * .02, .26 - i * .02, 1.8, 5, true), i % 2 ? 0x9a6f42 : 0x84592f, { r: [0, 0, -.06 * i], t: [.05 * i * i, .8 + i * 1.7, 0] }); for (let i = 0; i < 8; i++) { const a = i * .785, n0 = palm.p.length / 3; palm.add(facet(gK(.95, 4.6, 3)), i % 2 ? 0x37a349 : 0x5cc956, { s: [1, 1, .22], r: [1.57 + .32, 0, 0], t: [0, 0, 2] }); const n = palm.p.length / 3; for (let q = n0; q < n; q++) { const x = palm.p[q * 3], z = palm.p[q * 3 + 2], c = Math.cos(a), s = Math.sin(a); palm.p[q * 3] = x * c + z * s + 1; palm.p[q * 3 + 2] = -x * s + z * c; palm.p[q * 3 + 1] += 8.4 - z * z * .06; } } for (const z of [-.3, .3]) palm.add(gS(.28, 6, 5), 0x7a4a22, { t: [.9, 8, z] });
    inst(palm.build(), wmat({ anim: 'sway' }), edge(20, HW + 4, -1, { rad: 2, h: 8, sc: () => .85 + rnd() * .4 }), 6);
    const fern = new Geo(); for (let i = 0; i < 6; i++) { const a = i * 1.047; fern.add(gK(.26, 1.9, 3), i % 2 ? 0x3fae4a : 0x86d95a, { s: [1, 1, .4], r: [Math.cos(a) * .7, 0, Math.sin(a) * .7], t: [-Math.sin(a) * .7, .6, Math.cos(a) * .7] }); } fern.add(gS(.22, 6, 4), 0xff5f8f, { t: [0, 1.1, 0], glow: .5 }); inst(fern.build(), wmat({ anim: 'sway' }), edge(8, HW + 1.7, -.3, { rad: .6, sc: () => .7 + rnd() * .7 }), 7);
    const tot = new Geo().add(gB(2, 1, 2), 0x7d7360, { t: [0, .3, 0] }).add(gB(1.8, 2.3, 1.8), 0xa89a7c, { t: [0, 1.9, 0] }).add(gB(2.2, .5, 2.2), 0x8a7d63, { t: [0, 3.2, 0] }).add(gB(1.6, 1.9, 1.6), 0xb8a988, { t: [0, 4.3, 0] }).add(gK(1.5, 1.4, 4), 0x5cae4e, { r: [0, .785, 0], t: [0, 5.9, 0] }).add(gB(.5, 1, .5), 0x8a7d63, { t: [1, 1.8, 0] }); for (const z of [-.45, .45]) tot.add(gB(.12, .32, .42), 0x5cffe0, { t: [.92, 2.4, z], glow: 1.4 }).add(gB(.12, .24, .3), 0xffd84d, { t: [.82, 4.5, z], glow: 1.4 }); tot.add(gB(.12, .22, 1), 0x3a3428, { t: [.92, 1.2, 0] }); inst(tot.build(), body, edge(58, HW + 3, -.4, { alt: 1, rad: 1.4, h: 6 }), 3);
    /* pianori con cascate */
    const mesa = new Geo().add(facet(new THREE.CylinderGeometry(.86, 1.12, 1, 11, 5)), 0xb98a5e, { t: [0, .5, 0] }).add(gC(.98, .9, .05, 11), 0x5cc956, { t: [0, 1.01, 0] }); { const P = mesa.p; for (let i = 0; i < P.length; i += 3) { const k = 1 + .09 * Math.sin(P[i + 1] * 21 + P[i] * 3) + .07 * Math.sin(P[i + 2] * 9); if (P[i + 1] < .97) { P[i] *= k; P[i + 2] *= k; } } } for (let i = 0; i < 7; i++) { const a = i * 2.4, d = .2 + i % 4 * .18; mesa.add(gI(.2 + i % 3 * .05, 1), i % 2 ? 0x3f9f45 : 0x7ad35a, { s: [1, .2, 1], t: [Math.cos(a) * d, 1.06, Math.sin(a) * d] }); }
    const ms = scatter(46, 34, 230, (x, z, b) => { const r = 11 + rnd() * 17, t = b.y + 4 + rnd() * 42; return at(x, z, r * 1.2, seaY, t + 6, { ...mk(x, seaY - 4, z, r, t - seaY + 4, r, rnd() * 6, tint([0xffffff, 0xffe6c4, 0xe8d8c0])), r, t, b }); }); inst(facetM(mesa), body, ms);
    const fl = [], foam = []; for (const q of ms.slice(0, 34)) { const a = Math.atan2(q.b.x - q.x, q.b.z - q.z), h = q.t - seaY, w = q.r * .75, R = q.r * 1.06; fl.push(mk(q.x + Math.sin(a) * R, seaY + h / 2, q.z + Math.cos(a) * R, w, h, 1, a)); foam.push(mk(q.x + Math.sin(a) * R * 1.1, seaY, q.z + Math.cos(a) * R * 1.1, w * .6, 2.4, w * .35, a)); } const fm = inst(gP(1, 1, 1, 1), flowM(0xf4ffff, 0x5ad4ea, { v: '1.6', l: 4 }), fl); if (fm) fm.renderOrder = 1; inst(new Geo().add(gI(1, 1), 0xf4ffff, { glow: .3 }).build(), wmat({ anim: 'bob' }), foam);
    /* funghi giganti */
    const mu = new Geo().add(gC(.12, .2, 1, 9), 0xfff2d8, { t: [0, .5, 0] }).add(gT(.17, .05, 5, 12), 0xffe2b8, { r: [1.57, 0, 0], t: [0, .74, 0] }).add(new THREE.SphereGeometry(.62, 16, 7, 0, 6.3, 0, 1.6), 0xffffff, { s: [1, .62, 1], t: [0, .95, 0] }).add(gC(.6, .2, .1, 16, true), 0xffd9a0, { t: [0, .92, 0], glow: .5 }); const dots = new Geo(); for (let i = 0; i < 9; i++) { const a = i * 2.4, e = .35 + i * .12; dots.add(gS(.09 - i * .004, 5, 4), 0xfffbe8, { glow: .25, t: [Math.sin(e) * Math.cos(a) * .61, .95 + Math.cos(e) * .38, Math.sin(e) * Math.sin(a) * .61] }); }
    const mus = scatter(44, 24, 90, (x, z, b) => { const h = Math.max(18, b.y - seaY + 6 + rnd() * 24); return at(x, z, h * .4, seaY, seaY + h * 1.35, mk(x, seaY - 2, z, h * .62, h, h * .62, rnd() * 6, tint([0xff5a4a, 0xff8a3a, 0xd05af0, 0xffc23a, 0xff6fa8]))); }); inst(mu.build(), body, mus); inst(dots.build(), body, mus.map(q => ({ m: q.m })));
    /* piramide a gradoni */
    const lm = K.landmark(K.mx, K.mz, 46, seaY, 90); if (lm) { const g = new Geo(), [x, z] = lm; for (let i = 0; i < 7; i++) { const w = 78 - i * 10; g.add(gB(w, 13, w), i % 2 ? 0xc2ab80 : 0xad9468, { t: [x, seaY + 6 + i * 13, z] }).add(gB(w + 1.6, 1.4, w + 1.6), 0x6fbf55, { t: [x, seaY + 12.6 + i * 13, z] }); } g.add(gB(12, 84, 80), 0x8f7a55, { r: [0, 0, 0], t: [x, seaY + 20, z], s: [1, .5, 1] }).add(gB(16, 14, 16), 0xc2ab80, { t: [x, seaY + 98, z] }).add(new THREE.OctahedronGeometry(8), 0x5cffe0, { t: [x, seaY + 116, z], glow: 1.1 }); K.one(g.build(), body); const w = K.one(gP(14, 92), flowM(0xf4ffff, 0x4accE6, { v: '2.4' })); for (const s of [0]) { w.position.set(x, seaY + 46, z + 41 + s); w.rotation.x = -.0; w.updateMatrix(); } }
    /* rovine sopra la strada con liane */
    const ru = new Geo(); for (const s of [-1, 1]) ru.add(gB(2.6, 12, 3), 0xb8a988, { t: [s * (HW + 3.4), 5, 0] }).add(gB(3.4, 1.4, 3.8), 0x9a8c6c, { t: [s * (HW + 3.4), 11.4, 0] }).add(gB(3.4, 1.6, 3.8), 0x8a7d63, { t: [s * (HW + 3.4), 0, 0] }).add(gB(.2, 1.6, 1.4), 0x5cffe0, { glow: .9, t: [s * (HW + 2.05), 6, 0] }).add(gI(1.7, 1), 0x4cae4a, { t: [s * (HW + 4), 13, 0] }); vault(ru, HW + 3.4, .5, 12, 3.2, 9, i => [i % 2 ? 0xc6b694 : 0xa89a7c, 0, 1.7]); ru.add(gB(2.4, 2.8, 3.8), 0xb8a988, { t: [0, 18.6, 0] }).add(gB(1.4, .5, 4), 0xffd84d, { glow: 1, t: [0, 18.8, 0] }); const hs = [...hallS(15), ...gateS(9)]; inst(ru.build(), body, hs, 2);
    const vi = new Geo(); for (let i = 0; i < 9; i++) { const l = 2 + (i * 7 % 5) * .8, x = (i - 4) * 2.7; vi.add(new THREE.PlaneGeometry(.34, l, 1, 5).translate(0, -l / 2, 0), i % 2 ? 0x3f9f45 : 0x6cc94e, { t: [x, 0, 0] }); } inst(vi.build(), wmat({ anim: 'flag' }), hs.map(q => ({ m: q.m.clone().multiply(M.makeTranslation(0, 14.8, 0)) })), 2);
    const cg = new Geo(); K.coil(cg, K.def.coil[0], K.def.coil[1], 15, 3, 1.5, 0x5a8f3a, { belly: 0x7a5a36, spike: 0x8fe05a }); K.one(cg.build(), body);
    const be = scatter(16, 14, 60, (x, z, b) => at(x, z, 1, -999, -998, mk(x, b.y + 22, z, 16, 80, 1, rnd() * 6))); for (const q of be) q.m.multiply(M.makeRotationZ(.35)); const bm = inst(gP(1, 1), beamM(0xfff2b0, .2), be); if (bm) bm.renderOrder = 3;
    K.fly = { geo: BIRD(0xffffff, 0xffd84d), r: 200, dr: 70, y: 22, v: .12, sc: 2.2, n: 26, anim: 'flap', c: [0xff4a4a, 0x3aa0ff, 0xffc83a, 0x4ae08a] };
  },

  neon(K) {
    const { p, wmat, smat, body, inst, one, edge, scatter, at, mk, rnd, tint, hallS, gateS, beamM, seaY, F, M, v, C, L, def } = K;
    const py = new Geo().add(gB(.4, 8, .4), 0x1a1730, { t: [0, 3.4, 0] }).add(gB(.12, 7, .12), 0xffffff, { t: [.28, 3.8, 0], glow: 1.5 }).add(gB(2.8, .3, .4), 0x1a1730, { t: [1, 7.4, 0] }).add(gB(2.4, .12, .2), 0xffffff, { t: [1.1, 7.18, 0], glow: 1.6 }).add(gB(.9, .5, .9), 0x2a2644, { t: [0, 0, 0] }); inst(py.build(), body, edge(18, HW + 1.9, 0, { h: 7, c: j => C([0x29f0ff, 0xff2fa0, 0xffe14d][j % 3]) }), 7);
    inst(new Geo().add(gB(.16, .7, 1.7), 0xffffff, { t: [0, .35, 0], glow: .9 }).build(), body, edge(6, HW + .58, .6, { curb: 1, top: false, c: j => C(j % 2 ? 0x29f0ff : 0x7a3cff) }), 7);
    /* torri: finestre calcolate nello shader */
    const tw = new Geo().add(gB(2, 1, 2), 0x4a4474, { t: [0, .5, 0] }).add(gB(1.3, .16, 1.3), 0x3a3560, { t: [0, 1.08, 0] }).add(gB(.06, .3, .06), 0xffffff, { t: [0, 1.3, 0] }); for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) tw.add(gB(.06, 1, .06), 0xff2fa0, { t: [x, .5, z], glow: 1.1 }); tw.add(gB(2.08, .012, 2.08), 0x29f0ff, { t: [0, 1, 0], glow: 1.4 }).add(gB(2.08, .012, 2.08), 0x29f0ff, { t: [0, .62, 0], glow: 1.2 });
    const wm = wmat({ win: ['3.4,4.6', '.52', '.25,.75,1.', '1.,.55,.8', '1.,.85,.3'] }); inst(tw.build(), wm, scatter(120, 30, 260, (x, z) => { const r = 9 + rnd() * 10, h = 50 + rnd() * rnd() * 190; return at(x, z, r * 1.42, seaY, seaY + h * 1.4, mk(x, seaY, z, r, h, r, (rnd() * 4 | 0) * 1.571, tint([0xffffff, 0xd8c8ff, 0xb8d8ff, 0xffc8e8]))); }));
    /* cartelloni luminosi (marche inventate) */
    const names = ['LUNA SKATE', 'ZAP!', 'ONDA FM', 'NIENTE FRENI', 'ARIA+', 'MIAO', 'RAMEN 24H', 'KICK IT'], tx = canvasTex(1024, 1024, g => names.forEach((n, i) => { const x = i % 2 * 512, y = (i >> 1) * 256, q = g.createLinearGradient(x, y, x + 512, y + 256), A = [['#ff2fa0', '#5a1cff'], ['#ffe14d', '#ff5a1c'], ['#19e0ff', '#1c3cff'], ['#14101f', '#4a1030'], ['#7affc0', '#0aa0c0'], ['#ffb0e0', '#ff4aa0'], ['#ff3a2a', '#a00a4a'], ['#b8ff2a', '#1ca050']][i]; q.addColorStop(0, A[0]); q.addColorStop(1, A[1]); g.fillStyle = q; g.fillRect(x, y, 512, 256); g.fillStyle = 'rgba(255,255,255,.16)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + 420, y + 60, 40 + k * 44, 0, 7); g.lineWidth = 10; g.strokeStyle = 'rgba(255,255,255,.14)'; g.save(); g.beginPath(); g.rect(x, y, 512, 256); g.clip(); g.beginPath(); g.arc(x + 420, y + 60, 40 + k * 44, 0, 7); g.stroke(); g.restore(); } g.fillStyle = i === 1 || i === 7 || i === 4 ? '#14101f' : '#fff'; g.font = 'italic 800 96px Kanit,Arial,sans-serif'; g.textAlign = 'center'; g.fillText(n, x + 256, y + 158, 450); g.fillRect(x + 60, y + 190, 392, 10); g.fillRect(x + 160, y + 212, 192, 6); }));
    const bd = newDecal(), fr = new Geo(); let bi = 0; for (let s = 96; s < L - 60; s += 47, bi++) { const sd = bi % 2 ? 1 : -1; K.main.at(s, F); v.copy(F.p).addScaledVector(F.r, sd * (HW + 9.5)).addScaledVector(F.u, 3); if (!K.pt(v, 7.5, 14) || F.u.y < .7) continue; K.main.at(s, F); basis(M, F, sd * (HW + 9.5), 8.5); M.multiply(new THREE.Matrix4().makeRotationY(-sd * .45)); const b = bd.p.length / 3, n = bi % 8, w = 7, h = 3.5; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = new V3(x * w, y * h, .32).applyMatrix4(M); bd.p.push(q.x, q.y, q.z); bd.n.push(0, 1, 0); bd.uv.push((n % 2 + (x > 0 ? 1 : 0)) / 2, 1 - ((n >> 1) + (y > 0 ? 0 : 1)) / 4); } bd.i.push(b, b + 1, b + 2, b, b + 2, b + 3); fr.addM(gB(14.8, 7.8, .5), 0x14101f, M); for (const x of [-6, 6]) fr.addM(gB(.5, 30, .5).translate(x, -18, 0), 0x2a2644, M); fr.addM(gB(14.8, .25, .7).translate(0, 4, 0), bi % 2 ? 0x29f0ff : 0xff2fa0, M, 1.4).addM(gB(14.8, .25, .7).translate(0, -4, 0), bi % 2 ? 0x29f0ff : 0xff2fa0, M, 1.4); }
    if (bd.i.length) { one(decalGeo(bd), smat('vec3 c=texture2D(tx,vU).rgb*(.86+.14*step(.5,fract(vU.y*180.)));float gl=step(.985,h2(vec2(floor(uT*9.),floor(vU.y*28.))));c=mix(c,c.brg,gl);gl_FragColor=vec4(haze(c*1.05,vW),1.);', { tx: { value: tx } })); one(fr.build(), body); }
    /* tunnel di luce e portali quadrati */
    const fra = (c) => { const g = new Geo(); for (const s of [-1, 1]) g.add(gB(.7, 13, .9), 0x1a1730, { t: [s * (HW + 3.2), 5, 0] }).add(gB(.25, 12, .3), 0xffffff, { t: [s * (HW + 2.75), 5.4, 0], glow: c }).add(gB(5, .7, .9), 0x1a1730, { r: [0, 0, -s * .785], t: [s * (HW + 1.5), 13, 0] }).add(gB(5, .25, .3), 0xffffff, { r: [0, 0, -s * .785], t: [s * (HW + 1.2), 12.7, 0], glow: c }); return g.add(gB(HW * 2 + .4, .7, .9), 0x1a1730, { t: [0, 14.7, 0] }).add(gB(HW * 2, .25, .3), 0xffffff, { t: [0, 14.2, 0], glow: c }).build(); }; const hs = hallS(8); hs.forEach((q, i) => q.c = C([0x29f0ff, 0x7a5cff, 0xff2fa0, 0xff7a4d][(i >> 1) % 4])); inst(fra(1.5), body, [...hs, ...gateS(11).map((q, i) => ({ ...q, c: C(i % 2 ? 0xffe14d : 0x29f0ff) }))], 3);
    /* balena olografica che nuota fra le torri */
    const wh = new Geo().add(new THREE.SphereGeometry(1, 26, 16), 0xffffff, { s: [.62, .55, 1.5] }).add(gK(.42, 1.6, 14), 0xffffff, { r: [-1.57, 0, 0], s: [1, .7, 1], t: [0, .08, -1.9] }); for (const s of [-1, 1]) wh.add(gS(.5, 10, 6), 0xffffff, { s: [1.3, .1, .5], r: [0, s * .5, -s * .3], t: [s * .85, -.25, .35] }).add(gS(.5, 10, 6), 0xffffff, { s: [1, .08, .5], r: [0, s * .6, 0], t: [s * .42, .1, -2.75] });
    const wx = one(wh.build(), smat('float f=pow(1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))),1.6);float sc=.55+.45*sin(vW.y*4.-uT*6.);vec3 c=mix(vec3(.1,.85,1.),vec3(1.,.3,.8),.5+.5*sin(vW.y*.12+uT*.4));gl_FragColor=vec4(c*(f*1.3+.12),(f*.9+.1)*sc*.8);', {}, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, vx: 'q.y+=sin(q.z*1.4-uT*1.6)*.16*(1.2-q.z);q.xyz*=30.;float an=uT*.07;q.x+=150.;q.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*q.xz;q.y+=sin(uT*.4)*7.;' })); wx.position.set(K.mx, K.my + 52, K.mz); wx.updateMatrix(); wx.frustumCulled = false; wx.renderOrder = 3;
    const be = scatter(12, 60, 200, (x, z, b) => at(x, z, 1, -999, -998, mk(x, seaY + 170, z, 22, 260, 1, rnd() * 6, tint([0x29f0ff, 0xff2fa0, 0x9a7cff])))); for (const q of be) q.m.multiply(M.makeRotationZ((rnd() - .5) * .7)); const bm = inst(gP(1, 1), beamM(0xffffff, .22), be); if (bm) bm.renderOrder = 3;
    const car = new Geo().add(gS(1, 8, 6), 0xffffff, { s: [1.1, .5, 2.4] }).add(gS(.7, 8, 6), 0x0a1020, { s: [1, .7, 1.3], t: [0, .35, -.3] }).add(gB(1.6, .16, .2), 0xffffff, { glow: 1.6, t: [0, 0, 2.3] }).add(gB(1.6, .16, .2), 0xff2040, { glow: 1.6, t: [0, 0, -2.3] }).add(gB(.8, .1, 3), 0x29f0ff, { glow: 1.2, t: [0, -.45, 0] }); K.fly = { geo: car.build(), r: 190, dr: 55, y: 24, v: .16, sc: 2, n: 40, c: [0xffffff, 0xff2fa0, 0xffe14d, 0x29f0ff] };
  },

  crystal(K) {
    const { p, wmat, smat, body, inst, one, edge, scatter, at, mk, rnd, tint, hallS, gateS, seaY, C } = K;
    const shard = (g, h, w, x, y, z, rx, rz, c, gl) => g.add(facet(gC(w * .72, w, h, 6)).translate(0, h / 2, 0), c, { r: [rx, 0, rz], t: [x, y, z], glow: gl }).add(facet(gK(w * .72, w * 1.5, 6)).translate(0, h + w * .75, 0), c, { r: [rx, 0, rz], t: [x, y, z], glow: gl * 1.7 });
    const cl = new Geo(); shard(cl, 5.4, .62, 0, -.8, 0, 0, -.16, 0xffffff, .3); shard(cl, 3.2, .45, .3, -.8, .9, .35, -.3, 0xe8d0ff, .35); shard(cl, 2.8, .4, .2, -.8, -.9, -.4, -.2, 0xd8fff4, .4); shard(cl, 1.8, .3, .7, -.6, .2, .1, -.6, 0xffffff, .6); inst(cl.build(), body, edge(15, HW + 2.6, 0, { rad: 1.4, h: 5, sc: () => .8 + rnd() * .5, c: j => C([0xff9ec4, 0x9ff0dc, 0xb9a4ff, 0xffd0e4][j * 7 % 4]) }), 7);
    inst(new Geo().add(new THREE.OctahedronGeometry(.3), 0xffffff, { s: [.7, 1.7, .7], t: [0, .55, 0], glow: 1 }).build(), wmat({ anim: 'bob' }), edge(7, HW + .58, .55, { curb: 1, top: false, c: j => C(j % 2 ? 0x8ffce4 : 0xff8fd0) }), 6);
    const cr = new Geo(); shard(cr, 1, .28, 0, 0, 0, 0, 0, 0xffffff, .16); for (let i = 0; i < 6; i++) { const a = i * 1.047; shard(cr, .4 + i % 3 * .15, .15, Math.sin(a) * .2, 0, Math.cos(a) * .2, Math.cos(a) * .45, -Math.sin(a) * .45, [0xffd0e4, 0x9ff0dc, 0xd8c8ff][i % 3], .22); }
    inst(cr.build(), body, scatter(90, 34, 250, (x, z) => { const h = 50 + rnd() * 105, r = 18 + rnd() * 28; return at(x, z, r * .75, seaY, seaY + h * 1.4, mk(x, seaY - 8, z, r, h, r, rnd() * 6, tint([0xffffff, 0xffb8d8, 0xb9a4ff, 0xa9f5e4]))); }));
    const tr = new Geo().add(gC(.035, .1, 1, 6), 0x6a3f8c, { t: [0, .5, 0] }); for (const [y, r, c] of [[.98, .62, 0x9ff0dc], [1.14, .46, 0xd6fff4], [1.27, .28, 0xffffff]]) tr.add(new THREE.SphereGeometry(r, 12, 6, 0, 6.3, 0, 1.5), c, { s: [1, .42, 1], t: [0, y, 0], glow: .3 }).add(gC(r, r * .7, .02, 12), 0xff7fae, { t: [0, y, 0], glow: 1 }); for (let i = 0; i < 6; i++) tr.add(gC(.008, .008, .3, 3), 0xffc0e0, { t: [Math.cos(i * 1.047) * .5, .84, Math.sin(i * 1.047) * .5], glow: 1.1 });
    inst(tr.build(), body, scatter(56, 24, 110, (x, z, b) => { const h = Math.max(20, b.y - seaY + 4 + rnd() * 24); return at(x, z, h * .34, seaY, seaY + h * 1.2, mk(x, seaY - 2, z, h * .5, h * .78, h * .5, rnd() * 6, tint([0xffffff, 0xffe0ef, 0xcdf7ff]))); }));
    /* grotta: costole di cristallo che si chiudono sopra la strada */
    const rib = new Geo(); for (const s of [-1, 1]) { for (const [x, y, h, w, a, c] of [[14.6, -2, 13, 1.3, .3, 0xffb8d8], [12.2, 10, 8.5, 1, 1.02, 0xb9a4ff], [15.6, -2, 7, .9, -.1, 0xa9f5e4], [7, 15.6, 6, .8, 1.36, 0xffd0e4]]) shard(rib, h, w, s * x, y, (x % 1) * 3 - 1.2, 0, s * a, c, .32); shard(rib, 2.6, .4, s * 6, 17.2, 1, 0, Math.PI, 0x8ffce4, .8); } shard(rib, 3.6, .55, 0, 17.6, 0, 0, Math.PI, 0xffffff, .9); inst(rib.build(), body, [...hallS(9), ...gateS(12)], 3);
    /* guglia gigante con anelli */
    const lm = K.landmark(K.mx, K.mz, 40, seaY, 170); if (lm) { const g = new Geo(), [x, z] = lm; shard(g, 170, 17, x, seaY, z, 0, 0, 0xd8c8ff, .3); for (let i = 0; i < 8; i++) { const a = i * .785; shard(g, 50 + i % 3 * 24, 7, x + Math.sin(a) * 16, seaY, z + Math.cos(a) * 16, Math.cos(a) * .3, -Math.sin(a) * .3, [0xffb8d8, 0xa9f5e4, 0xb9a4ff][i % 3], .28); } one(g.build(), body); const rg = new Geo(); for (const [r, y] of [[38, 0], [50, -26], [30, 24]]) rg.add(gT(r, .7, 5, 60), 0x8ffce4, { r: [1.57 + (y ? .16 * Math.sign(y) : 0), 0, 0], t: [0, y, 0], glow: 1.5 }); const m = one(rg.build(), wmat({ anim: 'turn' })); m.position.set(x, seaY + 118, z); m.updateMatrix(); }
    K.fly = { geo: new Geo().add(new THREE.OctahedronGeometry(1), 0xffffff, { s: [.5, .3, 1.6], glow: .8 }).add(gP(3.6, 1.2, 4, 1), 0x8ffce4, { r: [-1.57, 0, 0], glow: .7 }).build(), r: 190, dr: 60, y: 24, v: .09, sc: 2.6, n: 24, anim: 'flap', c: [0xffffff, 0xffb8d8, 0xb9ffee] };
  },

  castle(K) {
    const { p, wmat, body, inst, one, edge, scatter, at, mk, rnd, tint, hallS, gateS, beamM, seaY, F, M, v, main, def } = K;
    const ST = [0x9a9cb8, 0x82859f, 0xb0b2c8], win = wmat({ win: ['6.,9.', '.86', '1.,.62,.2', '1.,.78,.35', '1.,.4,.2'] });
    const merl = new Geo().add(gB(.72, 1.05, 1.9), 0x9a9cb8, { t: [0, .5, 0] }).add(gB(.86, .16, 2.05), 0xc3c6dc, { t: [0, 1.08, 0] }); inst(merl.build(), body, edge(4.2, HW + .56, .75, { curb: 1, top: false }), 8);
    const tor = new Geo().add(gB(1.5, 7, 1.5), 0x82859f, { t: [0, 2.6, 0] }).add(gB(1.9, .5, 1.9), 0xb0b2c8, { t: [0, 6.2, 0] }).add(gK(1.4, 2.4, 4), 0x7a2a44, { r: [0, .785, 0], t: [0, 7.6, 0] }).add(gB(1.1, .14, .14), 0x2a2638, { t: [1.1, 4.2, 0] }).add(gC(.34, .16, .5, 7), 0x2a2638, { t: [1.6, 4.5, 0] }); const tl = edge(19, HW + 2.2, -.4, { rad: 1.1, h: 6 }); inst(tor.build(), body, tl, 7);
    inst(new Geo().add(gK(.3, 1.4, 7), 0xff5a10, { t: [0, .7, 0], glow: .9 }).add(gK(.36, .8, 7), 0xffc040, { t: [0, .38, 0], glow: 1.1 }).build(), wmat({ anim: 'flame' }), tl.map(q => ({ m: q.m.clone().multiply(M.makeTranslation(1.6, 4.7, 0)) })), 5);
    inst(new Geo().add(new THREE.PlaneGeometry(1.3, 3.4, 2, 6).translate(0, -1.7, 0), 0xffffff, { r: [0, 1.571, 0], glow: .12 }).add(new THREE.CircleGeometry(.34, 4).translate(0, -1.6, .03), 0xffd36a, { r: [0, 1.571, 0], glow: .5 }).build(), wmat({ anim: 'flag' }), tl.filter((_, i) => i % 4 < 2).map((q, i) => ({ m: q.m.clone().multiply(M.makeTranslation(.82, 3.8, 0)), c: K.C(i % 2 ? 0xb8324e : 0x3a4ac0) })), 4);
    /* torri con tetto a cono */
    const tw = new Geo().add(gC(1, 1.1, 1, 12), 0x9a9cb8, { t: [0, .5, 0] }).add(gC(1.28, 1, .07, 12), 0xb0b2c8, { t: [0, 1.02, 0] }).add(gK(1.42, .46, 12), 0xffffff, { t: [0, 1.28, 0] }).add(gC(.03, .03, .16, 4), 0x2a2638, { t: [0, 1.56, 0] }).add(gB(.5, .06, .03), 0xb8324e, { t: [.25, 1.6, 0], glow: .3 }).add(gC(.45, .4, .5, 8), 0x82859f, { t: [1.15, .62, 0] }).add(gK(.62, .24, 8), 0xffffff, { t: [1.15, .99, 0] });
    inst(tw.build(), win, scatter(60, 34, 260, (x, z) => { const r = 6 + rnd() * 8, h = 45 + rnd() * 75; return at(x, z, r * 1.8, seaY, seaY + h * 1.7, mk(x, seaY - 4, z, r, h, r, rnd() * 6, tint([0xc8b0c8, 0xb0b8e8, 0xd8a8a8, 0xa8c0d8]))); }));
    inst(new Geo().add(gC(.1, .16, .5, 5), 0x4a3a3a, { t: [0, .2, 0] }).add(facet(gK(.55, .8, 7)), 0x2f5a58, { t: [0, .7, 0] }).add(facet(gK(.42, .7, 7)), 0x3a6a62, { t: [0, 1.1, 0] }).add(facet(gK(.28, .6, 7)), 0x4a7f70, { t: [0, 1.5, 0] }).build(), body, scatter(80, 22, 120, (x, z, b) => { const h = Math.max(10, b.y - seaY + 2 + rnd() * 8) * .62; return at(x, z, h * .4, seaY, seaY + h * 1.9, mk(x, seaY, z, h * .8, h, h * .8, rnd() * 6)); }));
    /* il mastio al centro della spirale */
    const [kx, kz, kr] = def.keep, g = new Geo(), r = kr - 8, top = 104; g.add(gC(r * .94, r, top - seaY, 28), 0x8d90ac, { t: [kx, (top + seaY) / 2, kz] }).add(gC(r * 1.12, r * .94, 6, 28), 0xb0b2c8, { t: [kx, top + 2, kz] }).add(gC(r * .62, r * .7, 34, 20), 0x9a9cb8, { t: [kx, top + 20, kz] }).add(gK(r * .86, 46, 20), 0x7a2a44, { t: [kx, top + 60, kz] }); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; g.add(gB(4, 4.4, 3), 0xb0b2c8, { r: [0, -a, 0], t: [kx + Math.cos(a) * r * 1.07, top + 7, kz + Math.sin(a) * r * 1.07] }); } for (let i = 0; i < 5; i++) { const a = i * 1.257, x = kx + Math.cos(a) * r, z = kz + Math.sin(a) * r, h = top - 20 + i * 9; g.add(gC(6, 3, 34, 12), 0x9a9cb8, { t: [x, h, z] }).add(gC(7, 6, 2, 12), 0xc3c6dc, { t: [x, h + 18, z] }).add(gK(8, 17, 12), i % 2 ? 0x3a4a90 : 0x7a2a44, { t: [x, h + 27, z] }); } one(g.build(), win);
    { const bn = []; for (let i = 0; i < 9; i++) for (const y of [30, 66]) { const a = i / 9 * 6.283 + y; bn.push(mk(kx + Math.sin(a) * (r + .8), y, kz + Math.cos(a) * (r + .8), 6, 7, 1, a, K.C(i % 2 ? 0xb8324e : 0xe0a83a))); } inst(new Geo().add(new THREE.PlaneGeometry(1, 3, 2, 7).translate(0, -1.5, 0), 0xffffff, { glow: .15 }).build(), wmat({ anim: 'flag' }), bn); }
    /* sala del trono */
    const h = new Geo(); for (const s of [-1, 1]) { for (const z of [-4.5]) h.add(gC(.95, 1.05, 12, 10), 0xb0b2c8, { t: [s * (HW + 2.7), 5, z] }).add(gC(1.6, 1, 1.2, 10), 0xe0c070, { t: [s * (HW + 2.7), 11.4, z] }).add(gC(1.3, 1.6, 1.4, 10), 0x82859f, { t: [s * (HW + 2.7), -.2, z] }); h.add(gB(.8, 15, 9.2), 0x6a6d88, { t: [s * (HW + 6), 6, 0] }).add(gB(.3, 7, 3.4), 0x3a2a60, { t: [s * (HW + 5.5), 6.6, 0] }); for (let i = 0; i < 6; i++) h.add(gB(.2, 2, 1.4), [0xff5a6a, 0xffc24a, 0x4ab0ff, 0x6ae0a0, 0xc07aff, 0xff8a4a][(i * 5 + (s > 0 ? 2 : 0)) % 6], { glow: 1.1, t: [s * (HW + 5.3), 4.4 + (i >> 1) * 2.2, i % 2 ? .8 : -.8] }); h.add(gB(9, .5, 9.2), 0x555874, { r: [0, 0, -s * .62], t: [s * (HW + 2.4), 16.6, 0] }).add(gB(9, .5, 9.2), 0x4c4f6a, { r: [0, 0, -s * .5], t: [s * 5, 20.6, 0] }); } gothic(h, HW + 2.7, 12, 9.5, 1.1, 1, 0xc3c6dc); h.add(gT(2.4, .18, 5, 14), 0xe0c070, { r: [1.57, 0, 0], t: [0, 12.6, 0] }).add(gC(.06, .06, 8, 4), 0x2a2638, { t: [0, 16.6, 0] }); for (let i = 0; i < 6; i++) h.add(gK(.22, .8, 5), 0xffc24a, { glow: 1.7, t: [Math.cos(i * 1.047) * 2.4, 13.2, Math.sin(i * 1.047) * 2.4] }); inst(h.build(), body, hallS(9), 3);
    /* corpi di guardia: due torri e la saracinesca alzata */
    const gh = new Geo(); for (const s of [-1, 1]) gh.add(gC(3, 3.4, 19, 12), 0x8d90ac, { t: [s * (HW + 5), 7, 0] }).add(gC(3.8, 3, 1.4, 12), 0xb0b2c8, { t: [s * (HW + 5), 17, 0] }).add(gK(4.2, 7.5, 12), 0x7a2a44, { t: [s * (HW + 5), 21.4, 0] }).add(gB(.2, 1.8, .9), 0xffb24a, { glow: 1.3, t: [s * (HW + 2), 9, 0] }).add(gB(.9, 1.8, .2), 0xffb24a, { glow: 1.3, t: [s * (HW + 5), 9, 3.2] }); gh.add(gB(24, 4.4, 3), 0x82859f, { t: [0, 14.4, 0] }); for (let i = 0; i < 7; i++) gh.add(gB(1.8, 1.6, 3.2), 0xb0b2c8, { t: [(i - 3) * 3.2, 17.2, 0] }).add(gB(.28, 3.2, .28), 0x2a2638, { t: [(i - 3) * 3, 10.9, 0] }).add(gK(.3, .8, 4), 0x2a2638, { r: [Math.PI, 0, 0], t: [(i - 3) * 3, 9, 0] }); gh.add(gB(20, .3, .3), 0x2a2638, { t: [0, 11, 0] }); inst(gh.build(), body, gateS(8), 2);
    /* ponte levatoio: tavole e catene */
    { const [a, b] = def.planks.flat().map(u => main.sOf(u)), dk = newDecal(); decal(main, b, 0, HW * 2 - .1, b - a, () => .05, dk, 44); one(decalGeo(dk), wmat({ road: 1, k: 'wood', m: { polygonOffset: true, polygonOffsetFactor: -1, map: canvasTex(512, 256, (g, w, hh) => { for (let i = 0; i < 6; i++) { const y = i * hh / 6; g.fillStyle = ['#8a5a34', '#7a4c2a', '#96683e', '#6e4426'][i * 7 % 4]; g.fillRect(0, y, w, hh / 6 - 4); g.fillStyle = '#2c1a10'; g.fillRect(0, y + hh / 6 - 4, w, 4); g.fillStyle = 'rgba(40,20,8,.3)'; for (let k = 0; k < 5; k++) g.fillRect((k * 131 + i * 57) % w, y + 8 + k * 5, 90, 2); g.fillStyle = '#d8c090'; for (const x of [30, 250, 262, 482]) g.fillRect(x, y + 16, 6, 6); } }) } }));
      const ch = new Geo(); for (let s = a; s < b; s += 5) for (const x of [-1, 1]) { main.at(s, F); basis(M, F, x * (HW + 1.6), 1.3 + 9 * Math.pow((s - a) / (b - a), 2)); v.setFromMatrixPosition(M); if (K.pt(v, .4)) ch.addM(gT(1.4, .3, 5, 10).rotateY(1.57).scale(1, .62, 1.7).rotateX((s - a) / (b - a) * .9), 0x565a78, M); } one(ch.build(), body); }
    /* drago di pietra attorno alla strada: la testa guarda chi arriva */
    const dg = new Geo(), dr = K.coil(dg, def.coil[1], def.coil[0], 15.4, 2 + 1.2 / 6.283, 2.3, 0x6f8a86, { belly: 0xa8b8a0, spike: 0xd8c89a, taper: 1 }), e = dr.P[dr.P.length - 1]; main.at(main.sOf(def.coil[0]), F); M.makeBasis(v.copy(F.r), F.u.clone(), F.t.clone().negate()); M.setPosition(e.x, e.y + .6, e.z); const hd = new Geo().add(gB(3.6, 2.4, 4.4), 0x6f8a86, { t: [0, .4, 1.6] }).add(gB(2.5, 1.2, 4.2), 0x7f9a94, { t: [0, .3, 5.2] }).add(gB(2.3, .7, 4.4), 0xa8b8a0, { r: [.34, 0, 0], t: [0, -1.5, 4.4] }).add(gB(1.6, .2, 3), 0xff7a2a, { r: [.3, 0, 0], t: [0, -1, 4.2], glow: 1.3 }); for (const s of [-1, 1]) { hd.add(gK(.6, 5, 6), 0xd8c89a, { r: [-1.15, 0, s * .25], t: [s * 1.4, 2.6, -1] }).add(gS(.52, 8, 6), 0xffb020, { glow: 2, t: [s * 1.6, .9, 3.2] }).add(gB(1.2, .5, 1.6), 0x5a736f, { r: [.2, 0, s * -.35], t: [s * 1.5, 1.6, 3.1] }).add(gS(.3, 6, 5), 0x3a4a48, { t: [s * .7, .95, 7.2] }).add(gK(.5, 2.6, 4), 0xa8b8a0, { r: [-.5, 0, -s * 1.3], t: [s * 2.8, .4, .4] }); for (let i = 0; i < 4; i++) hd.add(gK(.22, .8, 4), 0xfff6e0, { r: [Math.PI, 0, 0], t: [s * 1.05, -.6, 4.2 + i * .9] }); }
    { const q = hd.build(); q.applyMatrix4(M); one(q, body); } one(dg.build(), body);
    const be = scatter(10, 30, 120, (x, z, b) => at(x, z, 1, -999, -998, mk(x, b.y + 30, z, 20, 110, 1, rnd() * 6))); for (const q of be) q.m.multiply(M.makeRotationZ(.4)); const bm = inst(gP(1, 1), beamM(0xa8b8ff, .13), be); if (bm) bm.renderOrder = 3;
    K.fly = { geo: BIRD(0x2a2440, 0x2a2440), r: 130, dr: 60, y: 40, v: .16, sc: 1.9, n: 34, anim: 'flap', c: [0xffffff, 0xc0a8d8] };
  },

  volcano(K) {
    const { p, wmat, body, inst, one, edge, scatter, at, mk, rnd, tint, hallS, gateS, flowM, seaY, M, def } = K;
    const cols = [0x4a4448, 0x3a3539, 0x5a5256], col = (g, x, z, h, r, c) => g.add(facet(gC(r, r * 1.05, h, 6)), c, { t: [x, h / 2, z] }).add(gC(r * .7, r * .7, .06, 6), 0xff6a1a, { t: [x, h + .03, z], glow: .5 });
    const bc = new Geo(); col(bc, 0, 0, 5.6, .7, cols[0]); col(bc, .2, 1.25, 4, .7, cols[1]); col(bc, .1, -1.25, 3.2, .7, cols[2]); col(bc, -1.15, .6, 6.6, .7, cols[1]); col(bc, 1, .6, 2, .6, cols[2]); inst(bc.build(), body, edge(16, HW + 3.2, -1.4, { rad: 1.8, h: 5, sc: () => .85 + rnd() * .45 }), 7);
    inst(new Geo().add(rock(.7, 2), 0x4a4246, { t: [0, .3, 0] }).build(), body, edge(5.5, HW + .6, .5, { curb: 1, top: false, sc: () => .6 + rnd() * .6 }), 7);
    const tl = edge(38, HW + 1.9, -.3, { alt: 0, rad: .8, h: 5, from: 10 }), br = new Geo().add(gC(.16, .3, 4.6, 6), 0x2a2426, { t: [0, 1.8, 0] }).add(gC(.95, .4, .9, 8), 0x3a3034, { t: [0, 4.3, 0] }).add(gT(.95, .1, 5, 12), 0xff7a1a, { r: [1.57, 0, 0], t: [0, 4.7, 0], glow: .9 }); inst(br.build(), body, tl, 4); inst(new Geo().add(gK(.62, 2, 7), 0xff4a08, { t: [0, .95, 0], glow: .8 }).add(gK(.76, 1.15, 7), 0xffb030, { t: [0, .52, 0], glow: 1 }).build(), wmat({ anim: 'flame' }), tl.map(q => ({ m: q.m.clone().multiply(M.makeTranslation(0, 4.6, 0)) })), 4);
    /* scogliere di basalto e colate */
    const cf = new Geo(); for (let i = 0; i < 13; i++) { const a = i * 2.4, d = Math.sqrt(i / 13); cf.add(facet(gC(.3, .32, 1, 6)), cols[i % 3], { s: [1, 1 - d * .42 - (i % 4) * .07, 1], t: [Math.cos(a) * d, (1 - d * .42 - (i % 4) * .07) / 2, Math.sin(a) * d] }); }
    const ms = scatter(62, 34, 240, (x, z, b) => { const r = 11 + rnd() * 15, t = b.y + 2 + rnd() * 48; return at(x, z, r * 1.35, seaY, t + 2, { ...mk(x, seaY - 4, z, r, t - seaY + 4, r, rnd() * 6, tint([0xffffff, 0xffd8c0, 0xc8b8c8])), r, t, b }); }); inst(cf.build(), body, ms);
    const fl = []; for (const q of ms.slice(0, 30)) { const a = Math.atan2(q.b.x - q.x, q.b.z - q.z), h = (q.t - seaY) * .66; fl.push(mk(q.x + Math.sin(a) * q.r * 1.32, seaY + h / 2, q.z + Math.cos(a) * q.r * 1.32, q.r * .5, h, 1, a)); }
    const fm = inst(gP(1, 1), flowM(0xffe060, 0xf03a08, { v: '.55', l: 2, w: 5, al: '1.' }), fl); if (fm) fm.renderOrder = 1;
    /* il vulcano */
    const [kx, kz, kr] = def.keep, H = 190, cone = new Geo(), prof = [[1, 0], [.82, .16], [.6, .38], [.42, .62], [.3, .85], [.26, 1], [.2, .97], [.12, .86]], lg = facet(new THREE.LatheGeometry(prof.map(q => new THREE.Vector2(q[0] * kr, q[1] * H)), 26)), P = lg.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), y = P.getY(i) / H, k = 1 - (y < .96 ? .07 * (1 + Math.sin(a * 9 + y * 4)) * (1 - y * .5) : 0); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } lg.computeVertexNormals(); cone.add(lg, 0x4a4044, { t: [kx, seaY, kz] }).add(gC(kr * .2, kr * .2, 1, 20), 0xffb030, { t: [kx, seaY + H * .93, kz], glow: 2 }).add(gT(kr * .255, 1.6, 6, 26), 0xff6a1a, { r: [1.57, 0, 0], t: [kx, seaY + H, kz], glow: 1.4 }); one(cone.build(), body);
    const st = []; for (let i = 0; i < 7; i++) { const a = i * .9 + .3, pts = prof.slice(0, 6); for (let j = 0; j < 5; j++) { const [r0, y0] = pts[j], [r1, y1] = pts[j + 1], w = 5 + (5 - j) * 1.6; for (const _ of [0]) { const R0 = r0 * kr * 1.0 + .8, R1 = r1 * kr * 1.0 + .8, Y0 = seaY + y0 * H, Y1 = seaY + y1 * H, len = Math.hypot(R1 - R0, Y1 - Y0) * 1.04, tilt = Math.atan2(R0 - R1, Y1 - Y0), q = mk(kx + Math.sin(a) * (R0 + R1) / 2, (Y0 + Y1) / 2, kz + Math.cos(a) * (R0 + R1) / 2, 1, 1, 1, a); q.m.multiply(M.makeRotationX(-tilt)).scale(new V3(w, len, 1)); st.push(q); } } } const sm = inst(gP(1, 1), flowM(0xffd850, 0xe83808, { v: '.4', l: 1, w: 3, al: '1.' }), st); if (sm) sm.renderOrder = 1;
    const smoke = []; for (let i = 0; i < 22; i++) smoke.push(mk(kx + Math.sin(i * 2.1) * (6 + i * 1.6) + i * 3.4, seaY + H + 4 + i * 7.5, kz + Math.cos(i * 1.7) * (6 + i * 1.6), 11 + i * 2.2, 9 + i * 1.8, 11 + i * 2.2, i, K.C(0xff8a4a).lerp(K.C(0x4a4048), Math.min(1, i / 6)))); inst(new Geo().add(gI(1, 2), 0xffffff, { glow: .12 }).build(), wmat({ anim: 'bob' }), smoke);
    /* fucina: telai di ferro, ingranaggi, crogioli */
    const fg = new Geo(); for (const s of [-1, 1]) fg.add(gB(1.6, 15, 1.6), 0x4a3f42, { t: [s * (HW + 3.4), 5.6, 0] }).add(gB(2.2, 1.2, 2.2), 0x6a5a58, { t: [s * (HW + 3.4), 12.6, 0] }).add(gB(.2, 9, .4), 0xff8a2a, { glow: 1.3, t: [s * (HW + 2.55), 5.6, 0] }).add(gB(8.4, 1.1, 1.3), 0x4a3f42, { r: [0, 0, -s * .5], t: [s * (HW - .2), 14.8, 0] }).add(gC(2.4, 1.7, 3, 10), 0x3a3034, { t: [s * (HW + 6.6), 1.4, 5] }).add(gC(2.1, 2.1, .3, 10), 0xffc040, { t: [s * (HW + 6.6), 2.9, 5], glow: 1.7 }); fg.add(gB(13, 1.3, 1.5), 0x5a4c4e, { t: [0, 16.8, 0] }).add(gB(12, .2, .5), 0xff8a2a, { glow: 1.2, t: [0, 16, 0] }).add(gC(.12, .12, 3, 5), 0x2a2426, { t: [0, 14.6, 0] }).add(gB(2.4, 1.5, 2), 0x6a5a58, { t: [0, 12.8, 0] }); const hs = hallS(12); inst(fg.build(), body, [...hs, ...gateS(9)], 3);
    const ge = new Geo().add(gT(3.1, .55, 5, 20), 0x8a6a50).add(gC(.8, .8, 1.2, 8), 0xffa03a, { r: [1.57, 0, 0], glow: .7 }); for (let i = 0; i < 10; i++) { const a = i * .628; ge.add(gB(1.1, 1.1, 1), 0x9a7858, { r: [0, 0, a], t: [Math.cos(a) * 3.8, Math.sin(a) * 3.8, 0] }); if (i < 5) ge.add(gB(6, .5, .5), 0x7a5c48, { r: [0, 0, a] }); } inst(ge.build(), wmat({ anim: 'spin' }), hs.flatMap(q => [-1, 1].map(s => ({ m: q.m.clone().multiply(new THREE.Matrix4().makeTranslation(s * (HW + 6.4), 9.4, .4)) }))), 2);
    K.fly = { geo: new Geo().add(rock(1, 5), 0x3a3034).add(gK(.9, 4, 7), 0xff7a1a, { r: [-1.57, 0, 0], t: [0, 0, -2.2], glow: 1.4 }).build(), r: 210, dr: 80, y: 70, v: .22, sc: 2.4, n: 12, c: [0xffffff] };
  },

  space(K) {
    const { p, wmat, body, inst, one, edge, scatter, at, mk, rnd, tint, hallS, gateS, seaY, C } = K;
    const py = new Geo().add(gB(.7, 5.4, 1), 0xd9d6df, { r: [0, 0, -.12], t: [0, 2.1, 0] }).add(gB(.8, .5, 1.1), 0xe0123f, { t: [-.2, 3.4, 0], r: [0, 0, -.12] }).add(gB(1.5, .3, .7), 0x3a2f44, { t: [.9, 4.7, 0] }).add(gS(.36, 7, 5), 0xff3a4a, { t: [1.6, 4.5, 0], glow: 1.7 }).add(gB(.14, 3.6, .3), 0xffb11f, { t: [.4, 1.9, 0], r: [0, 0, -.12], glow: 1.1 }); inst(py.build(), body, edge(20, HW + 1.9, 0, { h: 5 }), 6);
    inst(new Geo().add(gB(.4, .3, 1.5), 0x2a2233, { t: [0, .15, 0] }).add(gB(.24, .16, 1.1), 0xffffff, { t: [0, .36, 0], glow: 1.3 }).build(), body, edge(8, HW + .58, .7, { curb: 1, top: false, c: j => C(j % 3 ? 0xffffff : 0xff4a5a) }), 6);
    inst(new Geo().add(rock(1, 1, 2), 0xa8686c).build(), body, scatter(120, 26, 280, (x, z, b) => { const r = 3 + rnd() * rnd() * 25, y = b.y - 60 + rnd() * 130; return at(x, z, r * 1.4, y - r * 1.3, y + r * 1.3, mk(x, y, z, r, r * .8, r, rnd() * 6, tint([0xffffff, 0xd9a0a0, 0xffb58a, 0xa78ab0]))); }));
    /* cantiere: ponti di attracco esagonali con travi e luci */
    const hx = new Geo(); for (let i = 0; i < 6; i++) { if (i === 4) continue; const a = i * 1.047 + .5236 * 0, R = HW + 4.6, x = Math.cos(a + .5236) * R * .98, y = Math.sin(a + .5236) * R * .98 + 3; hx.add(gB(R * 1.18, 1.1, 2.2), i % 2 ? 0xd9d6df : 0xb8b2c4, { r: [0, 0, a + .5236 + 1.571], t: [x, y, 0] }).add(gB(R * 1.05, .2, .4), i % 2 ? 0xff3a4a : 0xffd0a0, { r: [0, 0, a + .5236 + 1.571], t: [x * .955, (y - 3) * .955 + 3, 0], glow: 1.4 }); } for (const s of [-1, 1]) hx.add(gB(.4, .4, 9), 0x7d768c, { t: [s * (HW + 5.4), 3, -4.5] }).add(gB(.4, .4, 9), 0x7d768c, { t: [s * 7.6, 16.6, -4.5] }); inst(hx.build(), body, [...hallS(9), ...gateS(11)], 3);
    const st = new Geo().add(gT(1, .09, 8, 40), 0xe8e3ea).add(gT(1.1, .025, 6, 40), 0xffb11f, { glow: 1.4 }).add(gT(.72, .04, 6, 30), 0xb7adbe).add(gC(.16, .16, .7, 10), 0xcfc7d4, { r: [1.57, 0, 0] }).add(gS(.2, 12, 8), 0xff3355, { glow: .9 }); for (let i = 0; i < 4; i++) st.add(gB(2, .05, .05), 0xb7adbe, { r: [0, 0, i * .785] }); for (let i = 0; i < 12; i++) st.add(gB(.09, .16, .24), i % 3 ? 0xe8e3ea : 0xe0123f, { r: [0, 0, i * .5236], t: [Math.cos(i * .5236) * 1.02, Math.sin(i * .5236) * 1.02, 0] }); inst(st.build(), wmat({ anim: 'spin' }), scatter(8, 110, 240, (x, z, b) => { const r = 34 + rnd() * 44, y = b.y + 10 + rnd() * 60; return at(x, z, r * 1.15, y - r, y + r, mk(x, y, z, r, r, r, rnd() * 6)); }));
    /* incrociatore in costruzione */
    const lm = K.landmark(K.mx, K.mz, 60, K.my - 20, K.my + 90); if (lm) { const g = new Geo(), sh = [0xd9d6df, 0xb8b2c4, 0x8f889c]; for (let i = 0; i < 9; i++) { const w = 15 - Math.abs(i - 3) * 1.7; g.add(gB(w * 1.5, w, 10.5), sh[i % 3], { t: [0, 0, (i - 4) * 11] }); if (i < 6) g.add(gT(w * 1.35, .7, 5, 6), 0x6a6078, { t: [0, 0, (i - 4) * 11] }); } for (const s of [-1, 1]) g.add(gB(26, 1.6, 22), 0xe0123f, { r: [0, 0, s * .22], t: [s * 20, 2, -22] }).add(gC(4, 5, 16, 10), 0x5a5268, { r: [1.57, 0, 0], t: [s * 10, 0, -50] }).add(gC(3.4, 3.4, 1, 10), 0xffb060, { r: [1.57, 0, 0], t: [s * 10, 0, -58.4], glow: 2 }); g.add(gB(8, 8, 14), 0xd9d6df, { t: [0, 10, -14] }).add(gB(8.4, 1.6, 8), 0xffe0a0, { t: [0, 11.5, -11], glow: 1.4 }); const m = one(g.build(), wmat({ anim: 'bob', win: ['3.,3.', '.72', '1.,.85,.5', '1.,.6,.4', '.4,.8,1.'] })); m.position.set(lm[0], K.my + 44, lm[1]); m.rotation.set(.08, .7, .1); m.updateMatrix(); }
    const car = new Geo().add(gK(.9, 4, 5), 0xffffff, { r: [1.57, 0, 0], s: [1.3, .5, 1] }).add(gB(3.6, .12, 1), 0xe0123f, { t: [0, 0, -1] }).add(gS(.45, 6, 5), 0xffb060, { glow: 2, t: [0, 0, -2.2] }); K.fly = { geo: car.build(), r: 230, dr: 70, y: 26, v: .15, sc: 2, n: 28, c: [0xffffff, 0xffb11f, 0xff7a8a] };
  },

  iride(K) {
    const { p, wmat, smat, body, inst, one, edge, scatter, at, mk, rnd, tint, hallS, gateS, C, M } = K;
    const star = (R, r, d) => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * .6283 + 1.571, q = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: R * .12, bevelThickness: d * .5, bevelSegments: 1 }).translate(0, 0, -d / 2); };
    const RB = [0xff5a6a, 0xffa03a, 0xffe85a, 0x5affa0, 0x4ac8ff, 0x7a7aff, 0xe06aff];
    inst(new Geo().add(star(.95, .45, .3), 0xffffff, { t: [0, 2.6, 0], glow: .75 }).add(gC(.05, .05, 2, 4), 0xffffff, { t: [0, .8, 0], glow: .6 }).build(), wmat({ anim: 'turn' }), edge(15, HW + 2, 0, { h: 3, c: j => C(RB[j % 7]) }), 6);
    /* cerchi: arcobaleni interi attorno alla strada */
    const ho = new Geo(); RB.forEach((c, i) => ho.add(gT(HW + 5 + i * .62, .3, 5, 40), c, { t: [0, 2, 0], glow: 1 })); inst(ho.build(), body, [...hallS(22), ...gateS(12)], 3);
    const s1 = new Geo(); for (let i = 0; i < 10; i++) { const a = i * .6283; s1.add(star(1.1, .5, .3), RB[i % 7], { t: [Math.cos(a) * (HW + 5.4), Math.sin(a) * (HW + 5.4) + 2, 0], glow: .9 }); } inst(s1.build(), body, hallS(22).map(q => ({ m: q.m.clone().multiply(M.makeTranslation(0, 0, 11)) })), 2);
    /* pianetini con anello, prismi, asteroidi pastello */
    const pl = new Geo().add(gS(1, 20, 14), 0xffffff, { glow: .12 }).add(gT(1.03, .06, 5, 26), 0xffffff, { r: [1.57, 0, 0], glow: .4 }).add(new THREE.RingGeometry(1.35, 1.95, 36, 1), 0xfff0c0, { r: [1.25, 0, .3], glow: .7 }).add(gS(.2, 8, 6), 0xfff0c0, { t: [1.7, .7, .2], glow: .4 }); inst(pl.build(), wmat({ anim: 'turn' }), scatter(26, 46, 260, (x, z, b) => { const r = 6 + rnd() * 20, y = b.y - 50 + rnd() * 110; return at(x, z, r * 2, y - r * 1.4, y + r * 1.4, mk(x, y, z, r, r, r, 0, tint(RB))); }));
    const cr = new Geo().add(facet(new THREE.OctahedronGeometry(1)), 0xffffff, { s: [.5, 1.5, .5], glow: .45 }).add(facet(new THREE.OctahedronGeometry(.5)), 0xffffff, { s: [.5, 1.5, .5], t: [.6, -.5, .2], glow: .6 }).add(facet(new THREE.OctahedronGeometry(.4)), 0xffffff, { s: [.5, 1.5, .5], t: [-.5, .4, -.3], glow: .6 }); inst(cr.build(), wmat({ anim: 'turn' }), scatter(110, 18, 150, (x, z, b) => { const r = 1.6 + rnd() * rnd() * 9, y = b.y - 26 + rnd() * 62; return at(x, z, r, y - r * 2, y + r * 2, mk(x, y, z, r, r, r, 0, tint([...RB, 0xffffff]))); }));
    /* polvere di stelle sotto la strada: dà quota al vuoto */
    const isl = new Geo().add(rock(1, 4, 2), 0xb8a8ff).add(gI(.7, 1), 0xffc0f0, { s: [1, .3, 1], t: [0, .72, 0], glow: .3 }); inst(isl.build(), body, scatter(70, 24, 210, (x, z, b) => { const r = 3 + rnd() * 12, y = b.y - 70 + rnd() * 60; return at(x, z, r * 1.4, y - r * 1.4, y + r * 1.4, mk(x, y, z, r, r * .8, r, rnd() * 6, tint([0xffffff, 0xa0c8ff, 0xffb0e0, 0xb0ffe0]))); }));
    /* galassia a spirale sotto tutto */
    const gx = one(new THREE.PlaneGeometry(1500, 1500).rotateX(-1.571), smat('vec2 q=(vU-.5)*2.;float r=length(q);float a=atan(q.y,q.x);float s=.5+.5*sin(a*2.+log(r+.02)*7.-uT*.1);s=pow(s,2.2)*(.55+.45*ns(q*17.));float st=step(.986,h2(floor(q*170.)));vec3 c=mix(vec3(1.,.85,.95),mix(vec3(.95,.3,.85),vec3(.2,.5,1.),smoothstep(.2,.7,r)),smoothstep(0.,.22,r));float k=s*smoothstep(1.,.15,r)+smoothstep(.2,.0,r)*1.1;gl_FragColor=vec4(c*k*.45+st*smoothstep(1.,.3,r)*.8,1.);', {}, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gx.position.set(K.mx, -170, K.mz); gx.updateMatrix(); gx.renderOrder = -1;
    K.fly = { geo: new Geo().add(star(1, .48, .4), 0xffffff, { glow: 1.1, r: [0, 1.57, 0] }).add(gK(.7, 9, 6), 0xffffff, { r: [-1.57, 0, 0], t: [0, 0, -5], glow: .8 }).build(), r: 200, dr: 80, y: 34, v: .3, sc: 2, n: 18, c: RB };
  }
};
const facetM = g => g.build();
const BIRD = (c, w) => new Geo().add(gK(.28, 1.8, 5), c, { r: [1.57, 0, 0] }).add(gP(3.4, .8, 6, 1), w, { r: [-1.57, 0, 0], glow: .1 }).add(gK(.3, .8, 3), c, { r: [-1.57, 0, 0], t: [0, 0, -1] }).build();
