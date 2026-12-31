/* Miniere Lucenti — villaggio sul canyon, pozzo, galleria, nodo degli scambi, il Cuore, lago di magma, fonderia, geyser, volo.
   Il cristallo che spunta dalla montagna alla partenza è lo stesso attorno a cui si scende sottoterra. */
{
  const P = [], U = {}, p = (x, y, z, n) => { if (n) U[n] = P.length; P.push([x, y, z]); };
  const pol = (a, r, y, n) => p(Math.cos(a * Math.PI / 180) * r, y, Math.sin(a * Math.PI / 180) * r, n);
  /* 1 villaggio */
  p(0, 60, -640, 'via'); p(0, 60, -560); p(4, 60, -490, 'piazza');
  /* 2 ciglio del canyon */
  p(38, 59, -436, 'ciglio'); p(100, 58, -424); p(165, 57, -440); p(214, 56, -428, 'gomito');
  /* 3 ponte */
  p(236, 55, -388, 'ponte'); p(236, 51, -330); p(236, 54, -272, 'bocca'); p(234, 56, -228, 'argano');
  /* 4 pozzo */
  p(233, 55, -196, 'orlo'); p(231, 0, -170); p(229, -48, -146, 'fondo'); p(228, -53, -100, 'sala');
  /* 5 galleria */
  p(236, -54, -50, 'gal'); p(264, -56, 0); p(276, -58, 46, 'torn'); p(254, -60, 84); p(214, -61, 84, 'torn2'); p(184, -62, 104); p(177, -63, 142, 'gal2'); p(160, -63.6, 176); p(127, -64.2, 185, 'assi'); p(98, -65, 208);
  /* 6 nodo degli scambi */
  p(58, -66, 228, 'nodo'); p(18, -68, 234); p(-28, -70, 225); p(-74, -72, 200); p(-106, -74, 158, 'nodo2');
  /* 7 chiocciola attorno al Cuore */
  pol(146, 104, -76, 'cuore'); pol(172, 97, -79); pol(202, 92, -83); pol(232, 88, -87, 'sp1'); pol(264, 84, -91); pol(298, 79, -96, 'sp2'); pol(334, 75, -101); pol(371, 71, -106, 'sp3'); pol(408, 70, -110.5, 'riva');
  /* 8 lago di magma */
  pol(440, 64, -113, 'lago'); pol(468, 64, -113); pol(488, 78, -113, 'lago2'); pol(503, 103, -113); pol(528, 112, -113); p(-124, -113, -28, 'fiume'); p(-134, -113, -76, 'fiume2');
  /* 9 fonderia */
  p(-158, -110, -118, 'secco'); p(-194, -107, -146, 'fond'); p(-216, -104, -190); p(-198, -101, -234, 'fond2'); p(-158, -98, -252);
  /* 10 geyser */
  p(-122, -95, -272, 'geyser'); p(-104, -50, -296); p(-98, 20, -314, 'fuori'); p(-97, 86, -338); p(-98, 116, -386, 'cima');
  /* 11 volo */
  p(-114, 118, -466); p(-142, 112, -552, 'guglie'); p(-126, 103, -644); p(-100, 92, -724); p(-66, 81, -776); p(-24, 70, -768); p(-1, 62, -716, 'pista');
  const N = P.length, u = U;
  MAP({
    id: 'miniera', name: 'Miniere Lucenti', sub: 'Giù nel cuore della montagna', blurb: 'Un pozzo di cento metri, carrelli da prendere al volo e un cristallo grande come un palazzo.', level: 2, laps: 3,
    music: { bpm: 108, root: 40, prog: [0, 3, 8, 7], minor: true, style: 'miniera' },
    pal: { top: 0x2b2a78, mid: 0xc8527e, hor: 0xffb45a, sun: 0xffe0a0, fog: 0xe8906a, light: 0xffc890, hemi: 0xc89ad8, ground: 0x9a4a3a, rim: 0xffc070, road: '#b8744e', road2: '#a0603e', line: '#ffe2a8', trim: 0xffb02e, trim2: 0x4a2c28, body: 0x5a3428, alt: '#7a4c2a', alt2: '#6a3f22', sea1: 0xffb040, sea2: 0xc02a08 },
    sunDir: [-.62, .3, .5], sunI: 2.5, hemiI: 1.5, sea: null, seaY: -400, fogNear: 220, fogFar: 1500, fogH: .35, fogY: 2,
    sky: { cloud: .9, stars: .5, ridge: 2, ridgeC: 0x7a3048 }, air: { n: 110, col: 0xffd9a0, size: .12, v: [1.2, .25, .4] },
    pts: P, road: 'dirt',
    width: [[0, 13], [u.piazza, 16], [u.ciglio, 10], [u.gomito, 10], [u.ponte, 8], [u.bocca, 8], [u.argano, 12], [u.orlo, 13], [u.fondo, 13], [u.sala, 14], [u.gal, 8.5], [u.torn, 9], [u.torn2, 8.5], [u.gal2, 8], [u.assi, 8], [u.nodo, 9], [u.nodo2, 10], [u.cuore, 11], [u.sp1, 12], [u.sp2, 11], [u.sp3, 13], [u.riva, 16], [u.lago, 17], [u.lago2, 16], [u.lago2 + 1.4, 17], [u.fiume, 13], [u.secco, 11], [u.fond, 14], [u.fond2, 12], [u.geyser, 12], [u.pista, 13], [N - .01, 13]],
    surf: [[u.ponte, u.bocca, { road: 'wood', curb: { h: .5, n: 4, g: 0 }, trim: 0x8a5a34, trim2: 0x5a3824 }], [u.sala + .2, u.nodo, { road: 'rails', trim: 0xffb02e, trim2: 0x3a2a30 }], [u.nodo2, u.riva + .3, { road: 'basalt', trim: 0x5fe8ff, trim2: 0x2a2040 }], [u.secco - .6, u.geyser, { road: 'steel', trim: 0xff7a2e, trim2: 0x2a2028 }]],
    flow: [[u.gal, u.gal2, .94], [u.cuore, u.riva, 1.08]],
    zones: [
      { k: 'drop', a: u.orlo + .06, b: u.fondo + .15, w: 26, top: 14, rings: [[u.orlo + .45, 0, 7, 4.6], [u.orlo + 1, -3, 7, 4.4], [u.orlo + 1.5, 3, 7, 4.4]] },
      { k: 'railnet', a: u.nodo + .2, b: u.nodo2 - .3, w: 36 },
      { k: 'water', fluid: 'magma', a: u.lago - .35, b: u.secco - .45, amp: 1.15, y: -113, ease: 40, mesh: false, buoys: false, c: 0xffc040, c2: 0xd03808 },
      { k: 'glide', a: u.geyser - .08, b: N - .55, w: 30, top: 20, rings: [[u.geyser + .75, 0, 8, 4.8], [u.fuori + .05, 0, 8, 4.8], [u.fuori + .8, 0, 9, 4.6], [u.cima + .6, -6, 9, 4.4], [u.cima + 1.5, 5, 12, 4.4], [u.cima + 2.5, -4, 8, 4.4], [u.cima + 3.6, 5, 9, 4.4], [u.cima + 5.1, 3, 7, 4.4]] },
      { k: 'indoor', a: u.argano - .75, b: u.fuori - .72, fog: 0x140f22, near: 20, far: 250, light: .5, tint: 0xffc890, hemi: 0x8a78b8, ground: 0x4a3040, view: 270, hide: ['fuori'], air: .5 },
      { k: 'atmo', a: u.nodo - .3, b: u.nodo2 - .2, fog: 0x0a1230, near: 40, far: 330, light: .42, tint: 0x9fc0ff, hemi: 0x6a80d8, ground: 0x2a2a60, sky: 0, hk: 0, view: 330, m0: -1, m1: -1, hide: ['fuori'], air: .6 },
      { k: 'atmo', a: u.nodo2 - .2, b: u.sp3, fog: 0x1a0c38, near: 60, far: 420, light: .5, tint: 0xa8d8ff, hemi: 0x9a80f0, ground: 0x7a2a3a, sky: 0, hk: 0, view: 420, m0: -1, m1: -1, hide: ['fuori'], air: .8 },
      { k: 'atmo', a: u.sp3, b: u.secco - .4, fog: 0x3a1020, near: 50, far: 360, light: .55, tint: 0xffa860, hemi: 0xc07090, ground: 0xc04a18, sky: 0, hk: 0, view: 380, m0: -1, m1: -1, hide: ['fuori'], air: 1 },
      { k: 'atmo', a: u.secco - .4, b: u.geyser, fog: 0x241014, near: 24, far: 240, light: .5, tint: 0xffb070, hemi: 0xb08078, ground: 0x6a3020, sky: 0, hk: 0, view: 260, m0: -1, m1: -1, hide: ['fuori'], air: .8 },
    ],
    nets: [{ a: u.nodo + .2, b: u.nodo2 - .3, c: 0xffb84a, c2: 0x5fd8ff, r: .3, lines: [
      { pts: [[u.nodo + .15, -4.5, .6], [u.nodo + .9, -9, 2], [u.nodo + 1.7, -4, 4], [u.nodo + 2.5, -10, 2], [u.nodo + 3.2, -5, 3], [u.nodo2 - .1, -4, .7]] },
      { pts: [[u.nodo + .15, 0, .6], [u.nodo + 1, 1, 3], [u.nodo + 1.8, 5, 1], [u.nodo + 2.6, 0, 4], [u.nodo + 3.2, 2, 5], [u.nodo2 - .1, 0, .7]] },
      { pts: [[u.nodo + .15, 4.5, .6], [u.nodo + .8, 10, 4], [u.nodo + 1.6, 13, 6], [u.nodo + 2.4, 8, 7], [u.nodo + 3.2, 10, 4], [u.nodo2 - .1, 4.5, .7]] },
      { secret: true, pts: [[u.nodo + 1.45, 6, 10], [u.nodo + 1.9, 1, 10.5], [u.nodo + 2.6, 3, 11], [u.nodo + 3.2, 0, 9], [u.nodo2 - .1, 2, 1.2]] }] }],
    ramps: [{ u: u.sp1 - .75, x: 6, hw: 4 }],
    kids: [
      /* 0 galleria espressa: aperta quando lo scambio è verde (sempre, all'ultimo giro) */
      { kind: 'road', a: u.gal - .1, b: u.gal2 + .15, side: 1, sideOut: 1, hw: 5, road: 'rails', e: 50, o: 34, via: [[233, -57, 28], [203, -59.5, 54], [180, -61, 72]], under: true, atmo: { fog: 0x0c1a2c, near: 14, far: 190, light: .45, tint: 0x9fffd8, hemi: 0x60b0a8, sky: 0, hk: 0 }, open: (lap, t) => lap >= 2 || t % 15 < 9 },
      /* 1 ponte di cristallo dal trampolino della chiocciola */
      { kind: 'high', ramp: 0, b: u.sp3 + .35, side: 1, sideOut: 1, hw: 4.5, road: 'glass', e: 40, o: 46 },
      /* 2 segreto: dietro la colata di magma */
      { kind: 'road', a: u.lago2 - .6, b: u.geyser - .2, side: 1, sideOut: 1, secret: true, cover: 'waterfall', coverC: 0xffe070, coverC2: 0xf04808, coverH: 11, coverOut: false, hw: 5, road: 'basalt', e: 34, o: 44, via: [[-79, -112.7, 34], [-81, -111.8, -4], [-86, -109.5, -62], [-110, -106, -112], [-146, -103, -146], [-172, -101, -182]], under: true, atmo: { fog: 0x1c0a2c, near: 14, far: 200, light: .45, tint: 0xd0a0ff, hemi: 0x9a70d8, sky: 0, hk: 0 } },
      /* 3 segreto: assi marce e lanterna spenta, salta il nodo degli scambi */
      { kind: 'road', a: u.assi + .1, b: u.cuore + .75, side: 1, sideOut: 1, secret: true, cover: 'planks', coverOut: false, hw: 4.5, road: 'rails', e: 36, o: 40, via: [[66, -67.2, 177], [36, -69.2, 168], [8, -70.7, 168], [-20, -72, 158], [-47, -74, 130]], under: true, atmo: { fog: 0x0a1c1c, near: 14, far: 170, light: .4, tint: 0x90ffe0, hemi: 0x60a898, sky: 0, hk: 0 } },
      /* 4 il cavo del ponte */
      { kind: 'rail', a: u.ponte - .3, b: u.bocca - .1, side: -1, lift: 2.4 }
    ],
    pads: [[.45, -4], [u.ciglio + .9, 0], [u.argano + .3, 0], [u.sala + .1, 0], [u.torn2 + .6, 0], [u.nodo2 + .2, 0], [u.sp2 + .1, 4], [u.riva - .25, 0], [u.fond2 - .1, 0], [u.geyser - .35, 0]],
    boxes: [1.3, u.ciglio + 1.8, u.argano + .1, u.sala + .4, u.gal2 + .1, u.cuore + .4, u.sp3 - .3, u.lago + .8, u.fiume + .3, u.fond + .8],
    shots: [[.2, 0, 5, 0, 4, 62], [u.orlo - .25, 0, 6, 0, -28, 70], [u.cuore + .5, -4, 7, 45, -6, 72], [u.lago + .5, 0, 5, 20, 5, 70]],
    build(C) {} }); }
