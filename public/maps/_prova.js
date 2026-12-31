/* Mappa di prova: usa una volta ogni funzione del kit. Nascosta (hidden) dal gioco; serve da esempio da copiare. */
MAP({
  id: '_prova', hidden: true, name: 'Isola di Prova', sub: 'Tutto il kit in un giro', blurb: 'Mare, tubo, sala, grotta, rail, portale, caduta e volo', level: 2, laps: 3,
  pal: { top: 0x1b78d6, mid: 0x7fd2f7, hor: 0xfff0cf, sun: 0xfff3c0, fog: 0xc4ecf2, road: '#e8c890', road2: '#d8b47a', line: '#ffffff', trim: 0xff5a3c, trim2: 0xfff6e6, body: 0x7a5a48, sea1: 0x5ff2dc, sea2: 0x0a86bd, light: 0xfff0cc, hemi: 0xb8e6ff, ground: 0xc9a070, rim: 0xfff0c0 },
  sunDir: [.5, .55, .45], sea: 'water', seaY: 0, road: 'sand', sky: { cloud: 1.1 }, air: { n: 90, col: 0xffffff, size: .13, v: [1.5, .3, .6] },
  pts: [[0, 6, 0], [0, 6, 110], [10, 5, 220], [60, 1, 330], [160, 0, 400], [270, 0, 380], [350, -14, 310], [395, -18, 200], [410, -16, 95], [470, 4, 10], [560, 18, -5], [650, 24, 40], [700, 28, 130], [690, 34, 220], [640, 40, 268], [588, 44, 240], [585, 48, 180], [530, 52, 150], [465, 58, 190], [425, 64, 270], [400, 68, 360], [385, 72, 450], [320, 76, 530], [210, 80, 560], [100, 90, 530], [10, 92, 470], [-24, 58, 425], [-36, 16, 405], [-62, 7, 360], [-95, 8, 270], [-108, 16, 180], [-115, 14, 60], [-98, 10, -60], [-55, 7, -125], [-5, 6, -95]],
  width: [[0, 11], [.6, 20], [2.2, 18], [2.9, 13], [5, 13], [6, 8], [8.4, 9], [10, 12], [12, 12], [13, 8], [16.5, 8], [18, 9], [22.8, 10], [26, 9], [28.5, 11], [33, 12]],
  surf: [[21.1, 23.3, { road: 'glass', trim: 0x7affd8, trim2: 0xff8af0, curb: { h: .5, n: 5, g: .9 } }], [8.6, 10, 'wood'], [10, 12.7, 'carpet'], [12.7, 17.6, 'rails'], [17.6, 19, 'dirt'], [22.4, 25.4, 'cobble']],
  flow: [[12.8, 17, .8], [28, 29.5, 1.15]],
  zones: [
    { k: 'water', a: 2.7, b: 5.15, amp: 1 },
    { k: 'under', a: 5.4, b: 8.6 },
    { k: 'indoor', a: 10.1, b: 12.3, fog: 0x2a1c34, tint: 0xffc890, light: .55, hemi: 0x9a86c0 },
    { k: 'indoor', a: 12.4, b: 17.3, fog: 0x141a30, light: .3, tint: 0x90b8ff, hemi: 0x6a78b8, m1: 60 },
    { k: 'railnet', a: 18.9, b: 20.7, w: 34 },
    { k: 'dim', a: 21.1, b: 23.3, dim: 'spiriti' },
    { k: 'drop', a: 25.2, b: 27.7, w: 26, top: 12 },
    { k: 'glide', a: 29.9, b: 32, w: 46, top: 26, ups: [[30.6, -8, 6, 1], [31.3, 9, 6, 1]] }
  ],
  nets: [{ a: 18.9, b: 20.7, c: 0x9af0ff, c2: 0x4a6aff, lines: [
    { pts: [[18.8, -5, .6], [19.3, -10, 4], [19.9, -3, 7], [20.4, -6, 3], [20.72, -4, .8]] },
    { pts: [[18.8, 0, .6], [19.4, 1, 2], [20, 6, 5], [20.72, 0, .8]] },
    { pts: [[18.8, 5, .6], [19.3, 11, 6], [19.8, 12, 9], [20.3, 5, 4], [20.72, 4, .8]] }] }],
  ramps: [{ u: 9.55, hw: 5 }],
  kids: [
    { kind: 'road', a: 13.0, b: 16.15, secret: true, cover: 'wall', hw: 4, road: 'rails', e: 40, o: 40, under: true, atmo: { fog: 0x10142a, near: 14, far: 170, light: .3, sky: 0, hk: 0 } },
    { kind: 'road', a: .55, b: 2.35, side: -1, sideOut: -1, m: 1, hw: 5, road: 'wood', lift: 3, open: lap => lap >= 1 },
    { kind: 'rail', a: 10.3, b: 11.8, side: 1, lift: 2 }],
  pads: [[.4, 0], [8.7, 0], [17.8, 0], [24.8, 0], [28.8, 0], [33.4, 0]], boxes: [1.2, 4.2, 7.3, 11, 14.6, 22, 24.2, 29.2],
  shots: [[1.4, -14, 7, -14, -8, 62], [6.9, 3, 3.5, 8, 6, 70], [11, -5, 4, 6, 4, 66], [19.2, -20, 12, 20, -8, 62]],
  *build(C) {
    const { lib, S, rnd, fbm, ridge } = C, bell = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r));
    /* isola: collina della sala e della grotta, spiaggia, fondale basso */
    C.terrain({ x0: -330, z0: -330, x1: 960, z1: 780, cell: 10, min: -24, pat: 'grass', bank: .9,
      h: (x, z) => -26 + 42 * bell(x, z, -40, 130, 210) * (.75 + .5 * fbm(x, z, .012)) + 112 * bell(x, z, 635, 130, 150) * (.7 + .55 * ridge(x, z, .011)) + 74 * bell(x, z, 300, 640, 190) * (.6 + .7 * ridge(x, z, .012)) + 10 * fbm(x + 90, z, .03) - 46 * bell(x, z, 390, 215, 120),
      col: (x, z, y, s) => y < 3.2 ? (y < -3 ? 0xd8c890 : 0xf6dfa4) : s > .85 ? 0xa88468 : s > .6 ? 0xc49a6c : y > 60 ? 0x8fcf6a : 0x62b84e });
    yield;
    /* spiaggia e villaggio */
    C.section('spiaggia', 33.6, 3, 190, () => {
      C.scatter({ n: 26, a: 33.5, b: 3, r: [3, 60], geo: [lib('palm', { seed: 1 }), lib('palm', { seed: 3, h: 7, lean: 3.2 })], mat: 'foliage', rad: 2.4, h: 11, cell: 600, sc: [.8, 1.25], min: 1.4, slope: .6, gap: 6, blob: 1 });
      C.inst(lib('umbrella'), C.scatter({ n: 14, a: .6, b: 2.4, r: [3, 16], rad: 2, h: 3, min: .8, slope: .5, gap: 6, tint: [0xffffff, 0xffe08a, 0x9ae8ff] }), { name: 'ombrelloni', cell: 900 });
      C.inst(lib('stall'), C.along(33.7, .5, 26, { x: 5, face: 'road', up: 1 }), { name: 'bancarelle' });
      C.inst(lib('lamp'), C.along(34.1, 2.4, 30, { x: 2.6, up: 1 }), { name: 'lampioni', cell: 900 });
      C.scatter({ n: 18, a: 33, b: 3, r: [16, 90], cell: 700, geo: lib('hut'), rad: 4, h: 7, sc: [1, 1.7], min: 4, slope: .5, gap: 13, blob: 1.1, tint: [0xffffff, 0xffd8b0, 0xd8f0ff] });
      C.scatter({ n: 60, a: 33, b: 3, r: [2, 50], geo: [lib('fern'), lib('bush', { flower: 0xff7ab0 }), lib('grass', { r: 1 })], mat: 'foliage', cell: 600, far: 170, rad: 1.3, h: 2, min: 3.4, slope: .8 });
    });
    C.scatter({ n: 90, a: 8.6, b: 19, r: [8, 130], geo: [lib('tree'), lib('tree', { seed: 4, c: 0x3f9a4a, c2: 0xb0d84f }), lib('jungleTree', { h: 13, r: 5, vines: false })], mat: 'foliage', rad: 3, h: 13, sc: [.8, 1.6], min: 4, slope: .9, gap: 7 });
    yield;
    /* mare: isolotti, barche, galeone */
    C.section('largo', 2.4, 6, 260, () => {
      C.scatter({ n: 16, a: 2.8, b: 5.6, r: [16, 130], geo: [lib('cliff', { w: 11, h: 15 }), lib('cliff', { w: 8, h: 21, seed: 4 })], mat: 'rock', rad: 8, h: 22, y: () => -3, gap: 26, cell: 900, name: 'faraglioni' });
      C.inst(lib('boat'), [C.q(110, .1, 330, 1.2, .8), C.q(215, .1, 440, 1.3, 2.3, 0xbfe0ff), C.q(60, .1, 420, 1, 4)], { mat: { anim: 'float', amp: 1 }, name: 'barche' });
      C.one(lib('ship'), { pos: [150, 0, 480], ry: 1.9, sc: 1.1, name: 'galeone' });
    });
    yield;
    /* sott'acqua */
    C.section('abisso', 5.4, 8.7, 200, () => {
      const P = C.pos(S(7), 0, 0); for (const [u, x, h, t] of [[6.5, 17, 6, [0xffa62e]], [7, -18, 9, [0x6ad0ff, 0xffe04a]], [7.6, 18, 8, [0xff7ab0]], [7.3, -4, 16, [0xffffff]]]) C.school({ at: C.pos(S(u), x, h), n: 22, r: 9, sc: 1.1, tint: t, pass: true });
      C.scatter({ n: 70, a: 5.8, b: 8.6, r: [5, 46], geo: [lib('coral'), lib('coral', { kind: 1, c: 0xffa03a }), lib('coral', { c: 0xa86aff, seed: 3 }), lib('seaweed', { h: 6 })], rad: 2, h: 5, sc: [1, 2.4], max: -9, gap: 3 });
      C.move({ geo: lib('whale', { l: 20 }), name: 'balena', at(i, t, o) { const a = t * .09; o.wx = P.x + Math.sin(a) * 42; o.wz = P.z + Math.cos(a) * 60; o.wy = P.y + 21 + Math.sin(t * .4) * 2; o.ry = a + 1.57; } });
      C.beam(Array.from({ length: 9 }, (_, i) => { const q = C.pos(S(6.1 + i * .25), i % 2 ? 22 : -20, 24); return { p: q, h: 34, r: 5, c: 0xa0f4ff, rz: .2 }; }), .22);
    });
    yield;
    /* sala gotica */
    C.section('sala', 9.6, 12.5, 170, () => {
      C.room({ a: 10.1, b: 12.3, kind: 'gothic', pad: 4, ribs: { step: 15 }, lamps: { step: 15, kind: 'torch' }, windows: { step: 30, h: 7.5, c: 0xffc890 } });
      C.inst(lib('chandelier'), C.along(10.3, 12.2, 34, { x: 'mid', h: 12.4 }), { name: 'lampadari' }); C.inst(lib('banner'), C.along(10.25, 12.2, 30, { x: 3.4, h: 11.5, face: 'road', off: 8 }), { mat: 'flag', name: 'stendardi' });
    });
    yield;
    /* grotta di gemme, con il passaggio segreto dietro la parete */
    C.section('grotta', 12.3, 17.8, 150, () => {
      C.room({ a: 12.3, b: 17.3, kind: 'cave', pad: 4.5, h: 14 }); const k = C.main.kids[0]; C.room({ path: k, a: 0, b: 1, kind: 'mine', pad: 1.6, h: 9, portal: false, ribs: { step: 16 } });
      const G = C.along(12.9, 17.2, 11, { x: 3.6, h: -.5, sc: j => .8 + (j * 7 % 5) * .16, ry: j => j * 2 }); C.inst(lib('gems', { h: 3.4 }), G.filter((_, i) => i % 2), { name: 'gemme' }); C.inst(lib('gems', { h: 2.6, c: 0xff7ad8, c2: 0xffc04a, seed: 4 }), G.filter((_, i) => i % 2 === 0), { name: 'gemme' });
      C.glow(G.map((q, i) => ({ p: new C.V3().setFromMatrixPosition(q.m).add(new C.V3(0, 2, 0)), r: 6, c: i % 2 ? 0x3fc0ff : 0xff6ac0 })), .5); C.pool(G.map((q, i) => ({ s: q.s, x: q.sd * C.main.hwAt(q.s) * .7, r: 5, c: i % 2 ? 0x2f90ff : 0xff50b0 })), .28);
      C.inst(lib('stalactite', { h: 5 }), C.along(12.9, 17.2, 13, { x: -2, h: 13, side: 'alt' }), { mat: 'rock', name: 'stalattiti' });
      C.clue('glow', S(12.95), (Math.sign(k.x0) || 1) * (C.main.hwAt(S(12.95)) + 2), 3, { c: 0x8affd0, r: 1.4 });
    });
    yield;
    /* rail sul vuoto */
    C.section('rete', 18, 21, 320, () => { C.scatter({ n: 14, a: 18.4, b: 20.8, r: [2, 50], geo: lib('island', { r: 7 }), rad: 9, h: 9, y: (x, z, y) => y - 14 + rnd() * 26, gap: 18, mat: 'rock', name: 'isolette' }); });
    C.dimension('spiriti', { portal: 0x7affd8, pal: { top: 0x12063a, mid: 0x3a1a7a, hor: 0x2fd0c0, sun: 0x9affe8, fog: 0x2a2f80, light: 0x9fd8ff, hemi: 0x7a6aff, ground: 0x2ad0a8, rim: 0x7affe0 }, near: 40, far: 520, light: .8, fogY: -1e4 }, () => {
      C.room; C.scatter({ n: 60, a: 21.1, b: 23.3, r: [4, 80], geo: [lib('mushroom', { h: 9, r: 4.5, c: 0x4a6aff, dot: 0x9affe8, stem: 0xa8b8ff, glow: .55 }), lib('mushroom', { h: 6, r: 3.4, c: 0xe05aff, dot: 0xffd0ff, stem: 0xc8a8ff, glow: .55 }), lib('jungleTree', { h: 20, r: 7, c: 0x1f7a90, c2: 0x35c0b0, trunk: 0x3a2a6a })], rad: 5, h: 18, y: (x, z, y) => y - 3 - rnd() * 4, gap: 9, name: 'funghi' });
      C.scatter({ n: 60, a: 21.1, b: 23.3, r: [2, 40], geo: [lib('fern', { r: 2.4, c: 0x1fb0a0, c2: 0x7affd8 }), lib('flower', { h: 3, c: 0xff8af0 })], mat: 'foliage', rad: 2, h: 3, y: (x, z, y) => y - 2 });
      C.move({ geo: lib('jelly', { r: 2 }), n: 8, name: 'meduse', at(i, t, o) { o.s = S(21.2 + i * .26); o.x = (i % 2 ? 1 : -1) * (13 + i); o.h = 9 + Math.sin(t * .6 + i) * 3; } });
      C.school({ at: C.pos(S(22.2), 0, 11), n: 30, r: 16, geo: lib('fish', { c: 0x9affe8 }), pass: true });
    });
    C.section('vetta', 23, 26, 340, () => { C.inst(lib('tower', { h: 24, r: 4 }), C.along(23.5, 24.9, 46, { x: 9, h: -10, up: 1, rad: 5 }), { mat: 'stone', name: 'torri' }); C.inst(lib('banner'), C.along(23.6, 25, 18, { x: 1.6, h: 6, up: 1 }), { mat: 'flag' }); });
    C.section('nuvole', 25, 32.4, 240, () => { C.inst(lib('cloud', { r: 9 }), C.scatter({ n: 18, a: 25, b: 32.6, r: [16, 110], rad: 14, h: 9, y: (x, z, y) => y + rnd() * 34 - 6, gap: 22 }), { mat: 'bob', name: 'nuvole' }); C.inst(lib('balloon'), C.scatter({ n: 6, a: 29.6, b: 32.4, r: [10, 50], rad: 7, h: 15, y: (x, z, y) => y + rnd() * 20, gap: 26 }), { mat: 'bob', name: 'mongolfiere' }); });
    /* creature */
    C.actor({ name: 'granchio', geo: lib('crab'), n: 3, r: 2, hgt: 2.6, hit: 'bounce', sound: 'crab', at(i, t, o) { o.s = S(1.5 + i * .3); o.x = Math.sin(t * .7 + i * 2.1) * 12; o.ry = Math.PI / 2; } });
    C.actor({ name: 'fantasma', geo: lib('ghost'), n: 2, r: 1.4, hgt: 3, hit: 'slow', tell: { k: 'ring', c: 0x9ad0ff }, at(i, t, o) { o.s = S(10.9 + i * .7); o.x = Math.sin(t * .9 + i * 3) * 7; o.h = .6 + Math.sin(t * 2 + i) * .4; } });
  }
});
