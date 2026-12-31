/* Seconda mappa di prova (nascosta): liquidi, coperture dei segreti, tutte le sale, fiume in pendenza, pareti. */
(() => {
  const FL = ['acqua', 'magma', 'birra', 'cioccolata', 'melma', 'soda'], CV = ['waterfall', 'ivy', 'holo', 'painting', 'crates', 'planks'], pts = [];
  for (let i = 0; i < 14; i++) pts.push([0, 20, i * 100]); pts.push([60, 24, 1420], [190, 30, 1440], [260, 40, 1360]); for (let i = 0; i < 13; i++) pts.push([260 + (i % 2 ? 14 : 0), 40 - i * 1.6, 1260 - i * 100]); pts.push([200, 20, -40], [100, 20, -110], [20, 20, -90]);
  MAP({ id: '_prova2', hidden: true, name: 'Prova 2', pts, road: 'cobble', pal: { road: '#b8a48c', road2: '#a08c76', trim: 0x3a7aff }, seaY: -60, sea: 'clouds',
    width: [[0, 9]], start: { stands: false },
    zones: [...FL.map((f, i) => ({ k: 'water', fluid: f, a: .8 + i * 1.05, b: 1.65 + i * 1.05, amp: .8, wide: 14, buoys: i === 0 })), { k: 'water', slope: true, a: 14.6, b: 16.6, amp: .5, flow: 6, wide: 5 },
      { k: 'indoor', a: 7.3, b: 9.2, light: .8, fog: 0x6a5a48 }, { k: 'indoor', a: 9.3, b: 11, light: .6 }, { k: 'indoor', a: 11.1, b: 12.9, light: .7, fog: 0x5a4030 }],
    kids: CV.map((c, i) => ({ kind: 'road', a: 17.4 + i * 2, b: 19.1 + i * 2, side: -1, sideOut: -1, secret: true, cover: c, hw: 4, e: 44, o: 44, m: .9 })), pipe: [[13.05, 13.95, { side: -1, h: 7 }], [29.1, 29.9]],
    build(C) {
      C.terrain({ x0: -160, z0: -260, x1: 430, z1: 1560, cell: 10, h: (x, z) => 14 + 12 * C.fbm(x, z, .02) + (z > 1330 ? 12 : 0), pat: 'grass' });
      C.room({ a: 7.3, b: 9.2, kind: 'box', lamps: { step: 16, kind: 'torch' }, windows: { step: 24, h: 4.6 } }); C.room({ a: 9.3, b: 11, kind: 'barrel', lamps: { step: 14, kind: 'lantern', h: 7 } }); C.room({ a: 11.1, b: 12.9, kind: 'shed', lamps: { step: 16, kind: 'lantern', h: 7 } });
      FL.forEach((f, i) => { const P = C.pos(C.S(1.2 + i * 1.05), -34, 14); C.fall([{ x: P.x, y: P.y, z: P.z, w: 12, h: 15, ry: Math.PI / 2 }], { fluid: f }); });
    } });
})();
