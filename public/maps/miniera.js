/* Miniere Lucenti — villaggio sul canyon, pozzo, galleria, nodo degli scambi, il Cuore, lago di magma, fonderia, geyser, volo.
   Il cristallo che spunta dalla montagna alla partenza è lo stesso attorno a cui si scende sottoterra. */
{
  const P = [], U = {}, p = (x, y, z, n) => { if (n) U[n] = P.length; P.push([x, y, z]); };
  const pol = (a, r, y, n) => p(Math.cos(a * Math.PI / 180) * r, y, Math.sin(a * Math.PI / 180) * r, n);
  /* 1 villaggio */
  p(0, 60, -640, 'via'); p(0, 60, -560); p(4, 60, -490, 'piazza');
  /* 2 ciglio del canyon */
  p(34, 59, -424, 'ciglio'); p(98, 58, -404); p(160, 57, -418); p(210, 56, -408, 'gomito');
  /* 3 ponte */
  p(235, 55, -368, 'ponte'); p(236, 51.5, -322); p(236, 54, -272, 'bocca'); p(234, 56, -228, 'argano');
  /* 4 pozzo */
  p(233, 55, -196, 'orlo'); p(231, 0, -170); p(229, -48, -146, 'fondo'); p(228, -53, -100, 'sala');
  /* 5 galleria */
  p(236, -54, -50, 'gal'); p(264, -56, 0); p(276, -58, 46, 'torn'); p(254, -60, 84); p(214, -61, 84, 'torn2'); p(184, -62, 104); p(177, -63, 142, 'gal2'); p(160, -63.6, 176); p(127, -64.2, 185, 'assi'); p(98, -65, 208);
  /* 6 nodo degli scambi */
  p(58, -66, 228, 'nodo'); p(18, -68, 234); p(-26, -70, 226); p(-76, -72, 208); p(-112, -74, 174, 'nodo2'); p(-131, -75, 141); p(-120, -75.8, 112);
  /* 7 chiocciola attorno al Cuore */
  p(-98, -77, 87, 'cuore'); p(-89, -79, 50); pol(176, 95, -81); pol(202, 92, -83); pol(232, 88, -87, 'sp1'); pol(264, 84, -91); pol(298, 79, -96, 'sp2'); pol(334, 75, -101); pol(371, 71, -106, 'sp3'); pol(408, 70, -110.5, 'riva');
  /* 8 lago di magma */
  pol(440, 64, -113, 'lago'); pol(468, 64, -113); pol(488, 78, -113, 'lago2'); pol(503, 103, -113); pol(528, 112, -113); p(-124, -113, -28, 'fiume'); p(-134, -113, -76, 'fiume2');
  /* 9 fonderia */
  p(-158, -110, -118, 'secco'); p(-194, -107, -146, 'fond'); p(-216, -104, -190); p(-198, -101, -234, 'fond2'); p(-158, -98, -252);
  /* 10 geyser */
  p(-122, -95, -272, 'geyser'); p(-104, -50, -296); p(-98, 20, -314, 'fuori'); p(-97, 86, -338); p(-98, 116, -386, 'cima');
  /* 11 volo */
  p(-114, 118, -466); p(-142, 112, -552, 'guglie'); p(-126, 103, -644); p(-100, 92, -724); p(-66, 81, -776); p(-24, 70, -768); p(-1, 62, -716, 'pista');
  const N = P.length, u = U;
  /* carrelli espressi: posizione che dipende solo dal tempo di gara */
  const VC = 81, posC = (l, j, t) => l.a + ((t + j * l.T / l.n) % l.T) * VC, corsia = (M, s) => -M.hwAt(s) * .43;
  MAP({
    id: 'miniera', name: 'Miniere Lucenti', sub: 'Giù nel cuore della montagna', blurb: 'Un pozzo di cento metri, carrelli da prendere al volo e un cristallo grande come un palazzo.', level: 2, laps: 3,
    music: { bpm: 108, root: 40, prog: [0, 3, 8, 7], minor: true, style: 'miniera' },
    pal: { top: 0x2b2a78, mid: 0xc8527e, hor: 0xffb45a, sun: 0xffe0a0, fog: 0xe8906a, light: 0xffc890, hemi: 0xc89ad8, ground: 0x9a4a3a, rim: 0xffc070, road: '#b8744e', road2: '#a0603e', line: '#ffe2a8', trim: 0xffb02e, trim2: 0x4a2c28, body: 0x5a3428, alt: '#7a4c2a', alt2: '#6a3f22', sea1: 0xffb040, sea2: 0xc02a08 },
    sunDir: [-.55, .34, -.6], sunI: 2.5, hemiI: 1.5, sea: null, seaY: -400, fogNear: 220, fogFar: 1500, fogH: .35, fogY: 2,
    sky: { cloud: .9, stars: .5, ridge: 1, ridgeC: 0x8a3a58 }, air: { n: 110, col: 0xffd9a0, size: .12, v: [1.2, .25, .4] },
    pts: P, road: 'dirt',
    width: [[0, 13], [u.piazza, 16], [u.ciglio, 10], [u.gomito, 10], [u.ponte, 8], [u.bocca, 8], [u.argano, 12], [u.orlo, 13], [u.fondo, 13], [u.sala, 14], [u.gal, 8.5], [u.torn, 9], [u.torn2, 8.5], [u.gal2, 8], [u.assi - .4, 9], [u.assi + .2, 13], [u.assi + .7, 12], [u.nodo, 9], [u.nodo2, 10], [u.cuore, 11], [u.sp1, 12], [u.sp2, 11], [u.sp3, 13], [u.riva, 16], [u.lago, 17], [u.lago2 - .6, 20], [u.lago2, 19], [u.lago2 + 1.4, 17], [u.fiume, 13], [u.secco, 11], [u.fond, 14], [u.fond2, 12], [u.geyser, 12], [u.pista, 13], [N - .01, 13]],
    surf: [[u.ponte, u.bocca, { road: 'wood', curb: { h: .5, n: 4, g: 0 }, trim: 0x8a5a34, trim2: 0x5a3824 }], [u.sala + .2, u.nodo, { road: 'rails', trim: 0xffb02e, trim2: 0x3a2a30 }], [u.nodo2, u.riva + .3, { road: 'basalt', trim: 0x5fe8ff, trim2: 0x2a2040 }], [u.secco - .6, u.geyser, { road: 'steel', trim: 0xff7a2e, trim2: 0x2a2028 }]],
    flow: [[u.gal, u.gal2, .94], [u.cuore, u.riva, 1.08]],
    zones: [
      { k: 'drop', a: u.orlo - .04, b: u.fondo + .15, w: 26, top: 14, rings: [[u.orlo + .45, 0, 7, 4.6], [u.orlo + 1, -3, 7, 4.4], [u.orlo + 1.5, 3, 7, 4.4]] },
      { k: 'railnet', a: u.nodo + .2, b: u.nodo2 - .3, w: 36 },
      { k: 'water', fluid: 'magma', a: u.lago - .35, b: u.secco - .45, amp: 1.15, y: -113, ease: 40, mesh: false, buoys: false, c: 0xffc040, c2: 0xd03808 },
      { k: 'glide', a: u.geyser - .08, b: N - .55, w: 30, top: 20, rings: [[u.geyser + .75, 0, 8, 4.8], [u.fuori + .05, 0, 8, 4.8], [u.fuori + .8, 0, 9, 4.6], [u.cima + .6, -6, 9, 4.4], [u.cima + 1.5, 5, 12, 4.4], [u.cima + 2.5, -4, 8, 4.4], [u.cima + 3.6, 5, 9, 4.4], [u.cima + 5.1, 3, 7, 4.4]] },
      { k: 'indoor', a: u.argano - .75, b: u.fuori - .72, fog: 0x140f22, near: 20, far: 250, light: .75, tint: 0xffc890, hemi: 0xb098d8, ground: 0xc89488, hemiI: 1.8, view: 270, hide: ['fuori'], air: .5 },
      { k: 'atmo', a: u.nodo - .3, b: u.nodo2 - .2, fog: 0x101c48, near: 40, far: 330, light: .8, tint: 0xa8c8ff, hemi: 0x86a0ff, ground: 0x7a90f0, hemiI: 2, sky: 0, hk: 0, view: 330, m0: -1, m1: -1, hide: ['fuori'], air: .6 },
      { k: 'atmo', a: u.nodo2 - .2, b: u.sp3, fog: 0x24124a, near: 60, far: 420, light: .95, tint: 0xb8dcff, hemi: 0xb098ff, ground: 0xe07a60, hemiI: 1.9, sky: 0, hk: 0, view: 250, m0: -1, m1: -1, hide: ['fuori'], air: .8 },
      { k: 'atmo', a: u.sp3, b: u.secco - .4, fog: 0x4a1428, near: 50, far: 360, light: .8, tint: 0xffb070, hemi: 0xd080a8, ground: 0xff6a28, hemiI: 1.6, sky: 0, hk: 0, view: 380, m0: -1, m1: -1, hide: ['fuori'], air: 1 },
      { k: 'atmo', a: u.secco - .4, b: u.geyser, fog: 0x34181c, near: 24, far: 240, light: .8, tint: 0xffb070, hemi: 0xd8a090, ground: 0xd07a50, hemiI: 1.7, sky: 0, hk: 0, view: 260, m0: -1, m1: -1, hide: ['fuori'], air: .8 },
    ],
    nets: [{ a: u.nodo + .2, b: u.nodo2 - .3, c: 0xffb84a, c2: 0x5fd8ff, r: .3, lines: [
      { pts: [[u.nodo + .15, -4.5, .6], [u.nodo + .9, -9, 2], [u.nodo + 1.7, -4, 4], [u.nodo + 2.5, -10, 2], [u.nodo + 3.2, -5, 3], [u.nodo2 - .1, -4, .7]] },
      { pts: [[u.nodo + .15, 0, .6], [u.nodo + 1, 1, 3], [u.nodo + 1.8, 5, 1], [u.nodo + 2.6, 0, 4], [u.nodo + 3.2, 2, 5], [u.nodo2 - .1, 0, .7]] },
      { pts: [[u.nodo + .15, 4.5, .6], [u.nodo + .8, 10, 4], [u.nodo + 1.6, 13, 6], [u.nodo + 2.4, 8, 7], [u.nodo + 3.2, 10, 4], [u.nodo2 - .1, 4.5, .7]] },
      { secret: true, pts: [[u.nodo + 1.45, 6, 10], [u.nodo + 1.9, 1, 10.5], [u.nodo + 2.6, 3, 11], [u.nodo + 3.2, 0, 9], [u.nodo2 - .1, 2, 1.2]] }] }],
    ramps: [{ u: u.sp1 - .75, x: 6, hw: 4 }],
    kids: [
      /* 0 galleria espressa: aperta quando lo scambio è verde (sempre, all'ultimo giro) */
      { kind: 'road', a: u.gal - .1, b: u.gal2 + .15, side: 1, sideOut: 1, hw: 5, road: 'rails', e: 50, o: 34, via: [[233, -57, 28], [203, -59.5, 54], [180, -61, 72]], under: true, atmo: { fog: 0x0c1a2c, near: 14, far: 190, light: .7, tint: 0x9fffd8, hemi: 0x60b0a8, ground: 0x60b0a8, hemiI: 1.8, sky: 0, hk: 0 }, open: (lap, t) => lap >= 2 || t % 15 < 9 },
      /* 1 ponte di cristallo dal trampolino della chiocciola */
      { kind: 'high', ramp: 0, b: u.sp3 + .35, side: 1, sideOut: 1, hw: 4.5, road: 'glass', e: 40, o: 46 },
      /* 2 segreto: dietro la colata di magma */
      { kind: 'road', a: u.lago2 - .6, b: u.geyser - .2, side: 1, sideOut: 1, secret: true, cover: 'waterfall', coverC: 0xffe070, coverC2: 0xf04808, coverH: 11, coverOut: false, hw: 5, road: 'basalt', e: 28, o: 44, via: [[-79, -112.7, 34], [-81, -111.8, -4], [-86, -109.5, -62], [-110, -106, -112], [-146, -103, -146], [-172, -101, -182]], under: true, atmo: { fog: 0x1c0a2c, near: 14, far: 200, light: .7, tint: 0xd0a0ff, hemi: 0x9a70d8, ground: 0x9a70d8, hemiI: 1.8, sky: 0, hk: 0 } },
      /* 3 segreto: assi marce e lanterna spenta, salta il nodo degli scambi */
      { kind: 'road', a: u.assi + .1, b: u.cuore + 2.1, side: 1, sideOut: 1, secret: true, cover: 'planks', coverOut: false, hw: 4.5, road: 'rails', e: 26, o: 40, via: [[66, -67.2, 177], [36, -69.2, 168], [8, -70.7, 168], [-24, -72.4, 156], [-48, -75, 128], [-64, -78, 92]], under: true, atmo: { fog: 0x0a1c1c, near: 14, far: 170, light: .7, tint: 0x90ffe0, hemi: 0x60a898, ground: 0x60a898, hemiI: 1.8, sky: 0, hk: 0 } },
      /* 4 il cavo del ponte */
      { kind: 'rail', a: u.ponte - .3, b: u.bocca - .1, side: -1, lift: 2.4 }
    ],
    pads: [[.45, -4], [u.ciglio + .9, 0], [u.argano + .3, 0], [u.sala + .1, 0], [u.torn2 + .6, 0], [u.nodo2 + .2, 0], [u.sp2 + .1, 4], [u.riva - .25, 0], [u.fond2 - .1, 0], [u.geyser - .35, 0]],
    boxes: [1.3, u.ciglio + 1.8, u.argano + .1, u.sala + .4, u.gal2 + .1, u.cuore + .4, u.sp3 - .3, u.lago + .8, u.fiume + .3, u.fond + .8],
    start: { stands: false },
    shots: [[1.5, -2, 6, 2, 5, 60], [u.orlo + .22, 0, 9, 0, -62, 78], [u.cuore + 1.25, -5, 8, 46, -2, 74], [u.cima + 1.3, 6, 16, 6, -9, 68]],
    /* I CARRELLI: tocca il verde e ci sali, Salto per lanciarti; il rosso viene contromano */
    mech: {
      reset() { },
      step(r, dt, time, A) {
        const T = this, M = T.M; if (!T.EL) return; if (r._ct > time) r._ca = null; r._ct = time; const main = r.path === M;
        if (r._ca) {
          const [l, j] = r._ca, s = posC(l, j, time), out = s > l.b - 6 || s < r._cs - 5;
          if (!main || r.stun > 0 || r.fall || r.glide) r._ca = null;
          else if (out || r.c.je && time - r._c0 > .15) { r._ca = null; r._cn = time + 1.2; r.c.je = false; A.launch(r, out ? 13 : 12); A.boost(r, out ? 1.1 : .8, 1); A.snd(r, 'bigair'); }
          else { r._cs = s; r.air = true; r.held = false; r.vy = .3; r.h += (1.35 - r.h) * Math.min(1, dt * 14); r.x += (corsia(M, s) - r.x) * Math.min(1, dt * 9); r.lv = 0; r.v = VC; r.s += (s - r.s) * Math.min(1, dt * 16); r.airT = 0; if (r.combo.n) r.combo.t = Math.max(r.combo.t, .6); r.en = Math.min(100, r.en + 6 * dt); }
        } else if (main && !(r._cn > time) && r.stun <= 0 && !r.glide && !r.fall) for (let i = 0; i < T.EL.length; i++) {
          const [l, j] = T.EL[i]; if (r.s < l.a - 4 || r.s > l.b - 30) continue; const s = posC(l, j, time), d = s - r.s; if (d < -3.6 || d > 3.4 || s > l.b - 30 || Math.abs(r.x - corsia(M, s)) > 2 || r.h > 5.5) continue;
          r._ca = T.EL[i]; r._cs = s; r._c0 = time; r.trick = null; r.h = Math.max(r.h, .5); A.snd(r, 'ledge'); A.say(r, 'Carrello! Salto per lanciarti', 'tip'); break;
        }
        if (main && r.s > T.geyser[0] && r.s < T.geyser[1] && r.boost < .12) A.boost(r, .5, 1);
        if (r.path.net && r.path.secret && r.boost < .12) A.boost(r, .5, 1);
        if (main && r.lap >= 2 && !r.air) for (const q of T.er) if (Math.abs(q[0] - r.s) < 3.4 && Math.abs(q[1] - r.x) < 3.2 && T.getto(time, q[2]) > .75) { A.launch(r, 16); A.snd(r, 'geyser'); }
        if (r === A.me && main) { let n = -1; for (let i = 0; i < T.note.length; i++) if (r.s > T.note[i] && r.s < T.note[i] + 9) n = i; if (n >= 0 && n !== r._no && typeof Snd !== 'undefined') Snd.play('ring', n % 6); r._no = n; }
      }
    },
    *build(C) {
      const { S, lib, rnd, gB, gC, gK, gS, gT, V3, THREE, smooth, lerp, clamp, main: M } = C, K = M.kids, F = { p: new V3(), t: new V3(), r: new V3(), u: new V3(), k: 0 }, G = () => new C.Geo(), PI = Math.PI, H2 = PI / 2, cos = Math.cos, sin = Math.sin;
      const col = c => new THREE.Color(c), Z = i => (i * 7919 % 97) / 97, uP = { value: new V3(0, 1e5, 0) }, uE = { value: 0 };
      /* ---------- materiali propri ---------- */
      /* magma: crosta scura, vene vive, creste gialle; le onde sono quelle della fisica */
      const lavaMat = C.smat('vec2 p=vW.xz;float t=uT*.14;float fd=smoothstep(120.,20.,length(vW-cameraPosition));vec2 q=p*.13+vec2(ns(p*.09+t),ns(p*.09-t+7.))*1.1;vec2 g=floor(q),f=fract(q);float d1=9.,d2=9.,id=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j));float hh=h2(g+o);vec2 r=o+vec2(hh,h2(g+o+5.))*.8+.1-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=hh;}else if(d<d2)d2=d;}float e=sqrt(d2)-sqrt(d1);float v=smoothstep(.24,.05,e);float h=vC.x;float n=ns(p*.8+uT*.2);vec3 cr=mix(vec3(.16,.03,.05),vec3(.42,.07,.04),id*.7+.3*n);cr*=1.+.35*step(.62,ns(p*1.7))*fd;vec3 hot=mix(vec3(.95,.22,.02),vec3(1.,.62,.1),smoothstep(.1,.02,e));vec3 c=mix(cr,hot,v);c=mix(c,vec3(1.,.42,.05),smoothstep(.05,.6,h)*.6);c=mix(c,vec3(1.,.86,.42),smoothstep(.5,.66,h+(ns(p*.7+uT*.5)-.5)*.4)*.9);c*=.82+.4*smoothstep(-.8,.5,h);gl_FragColor=vec4(mix(haze(c,vW),c,.45),1.);', {}, { vh: WAVE, vx: 'vec4 wq=modelMatrix*q;float wh=wv(wq.xz,uR);q.y+=wh*1.15*smoothstep(330.,150.,length(wq.xyz-cameraPosition));vC=vec3(wh);' });
      const lavaFall = C.flow(0xffe27a, 0xf0480a, .75, .98), steamMat = C.smat('float n=ns(vec2(vU.x*26.,vU.y*LL*.35-uT*2.2));float m=ns(vec2(vU.x*70.,vU.y*LL*.6-uT*4.4));float a=smoothstep(.5,.95,n)*.22+smoothstep(.72,.9,m)*.4;gl_FragColor=vec4(mix(vec3(1.,.62,.3),vec3(.85,.96,1.),smoothstep(.0,.5,vU.y))*a*smoothstep(0.,.08,vU.y)*smoothstep(1.,.8,vU.y),1.);'.replace(/LL/g, '16.'), {}, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      const beamGeo = new THREE.PlaneGeometry(1, 1, 5, 6).translate(0, -.5, 0), fallQ = (x, y, z, w, h, ry) => C.q(x, y, z, [w, h, 1], ry);
      const lavaFalls = (list, name = 'colate') => CI(beamGeo, list, { mat: lavaFall, name, pass: true, order: 2 });

      /* ---------- costruttori ---------- */
      /* fascia continua lungo la strada: prof(hw,s) -> [[x,y,colore,bagliore],...] nel riferimento della strada */
      const strip = (ua, ub, st, prof, o = {}) => {
        const pa = o.path || M, a = o.m ? ua : S(ua); let b = o.m ? ub : S(ub); if (b < a) b += M.len; const n = Math.max(1, Math.round((b - a) / st)), g = G(); let R0 = null, c0; const A = new V3(), B = new V3(), nn = new V3();
        for (let i = 0; i <= n; i++) {
          const s = a + (b - a) * i / n; pa.at(s, F); const pr = prof(pa.hwAt(s), s, i), R = pr.map(q => new V3().copy(F.p).addScaledVector(F.r, q[0]).addScaledVector(F.u, q[1])); if (R0) for (let j = 0; j < pr.length - 1; j++) {
            const q = [R0[j], R0[j + 1], R[j], R[j + 1]]; A.subVectors(q[1], q[0]); B.subVectors(q[2], q[0]); nn.crossVectors(B, A).normalize(); if (o.flip) nn.negate(); const k = g.p.length / 3;
            for (let e = 0; e < 4; e++) { const w = (e < 2 ? c0 : pr)[j + e % 2], cc = col(w[2]); g.p.push(q[e].x, q[e].y, q[e].z); g.n.push(nn.x, nn.y, nn.z); g.c.push(cc.r, cc.g, cc.b); g.g.push(w[3] || 0); g.b.push(0, 0, 0, 0); } g.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
          } R0 = R; c0 = pr;
        } return C.one(g, { mat: o.mat || 'rock', name: o.name, pass: o.pass });
      };
      /* tubo con uv lungo la strada, per vapori e correnti */
      const sleeve = (ua, ub, R, cy, mat, name) => { const a = S(ua), b = S(ub), n = Math.round((b - a) / 7), P = [], UV = [], I = []; for (let i = 0; i <= n; i++) { M.at(lerp(a, b, i / n), F); for (let j = 0; j <= 16; j++) { const e = j / 16 * PI * 2; P.push(F.p.x + F.r.x * cos(e) * R + F.u.x * (cy + sin(e) * R), F.p.y + F.r.y * cos(e) * R + F.u.y * (cy + sin(e) * R), F.p.z + F.r.z * cos(e) * R + F.u.z * (cy + sin(e) * R)); UV.push(j / 16, i / n); if (i && j) { const k = i * 17 + j; I.push(k - 18, k - 17, k - 1, k - 17, k, k - 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return C.one(g, { mat, name, pass: true, order: 5 }); };
      const beam = (g, a, b, w, c, o = {}) => { const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), L = d.length(), m = new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize()), new V3(1, 1, 1)), q = gB(w, L, o.d || w); q.applyMatrix4(m); return g.add(q, c, { glow: o.glow || 0 }); };
      const viva = (o, R2, k) => { const q = C.mat(o), m = q.clone(); m.onBeforeCompile = s => { q.onBeforeCompile(s); s.uniforms.uP = uP; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uP;').replace('outgoingLight=haze', '{float dp=length(vW-uP);float w=exp(-dp*dp/' + R2 + ')+.16*smoothstep(.9,1.,sin(vW.x*.13+vW.z*.17+vW.y*.2-uT*1.3));vec3 gc=diffuseColor.rgb;outgoingLight+=gc*step(.02,vGlow)*(' + k + '+w*1.15)+vec3(.9,.95,1.)*step(.02,vGlow)*pow(rm,4.)*(.12+.5*w);}outgoingLight=haze'); }; m.customProgramCacheKey = () => q.customProgramCacheKey() + 'viva' + R2; return m; };
      const gemM = viva({}, '620.', '.10'), cuoreM = viva({ front: 1 }, '4200.', '.0'), E = (n, o) => ENV[n]({ lod: 1, ...o }), ei = (n, o, list, q = {}) => { const e = E(n, o); return CI(e.geo, list, { mat: e.mat, name: n, cell: 900, ...q }); };
      const BI = { c: 0xffffff, c2: 0xe8ecff, base: 0 }, GEM = [E('crystal', { v: 1, ...BI }).geo, E('crystal', { v: 0, ...BI }).geo], TINT = [0x35d0ff, 0xff50c0, 0x8a62ff, 0x3cf0a0, 0xffa82a], gems = (L, name = 'gemme', cs = TINT, o = {}) => { L.forEach((q, i) => { q.c = q.c || col(cs[i % cs.length]); }); CI(GEM[0], L.filter((_, i) => i % 2), { mat: gemM, name, cell: 900, ...o }); CI(GEM[1], L.filter((_, i) => !(i % 2)), { mat: gemM, name, cell: 900, ...o }); return L; };
      /* pochi pezzi sparsi = un solo draw call */
      function CI(g, L, o = {}) { if (!(o.cell >= 900) || !L.length) return C.inst(g, L, o); const geo = g.isBufferGeometry ? g : g.build(), m = new THREE.InstancedMesh(geo, C.mat(o.mat), L.length), c = col(0xffffff); L.forEach((q, i) => { m.setMatrixAt(i, q.m); m.setColorAt(i, q.c || c); }); m.computeBoundingSphere(); m.name = o.name || ''; if (o.pass) m.userData.pass = 1; if (o.order != null) m.renderOrder = o.order; C.add(m); return [m]; }
      const posOf = (q, dy = 0) => { const v = new V3().setFromMatrixPosition(q.m); v.y += dy; return v; };

      const W1 = 0x9a6238, W2 = 0x74472a, W3 = 0xb98050, IR = 0x4a4654, IR2 = 0x2e2a38, GOLD = 0xffc24a;
      /* castelletto d'estrazione: gambe incrociate, due ruote che girano */
      const castelletto = h => { const g = G(), wh = (x, y, z, r) => { const A = { an: 'spinx', pv: [x, y, z], sp: .22 }; g.add(gT(r, .3, 5, 22), IR2, { r: [0, H2, 0], t: [x, y, z], ...A }).add(gT(r * .93, .12, 4, 22), GOLD, { r: [0, H2, 0], t: [x, y, z], glow: .5, ...A }); for (let i = 0; i < 4; i++) g.add(gB(.2, r * 2, .24), IR, { r: [i * PI / 4, 0, 0], t: [x, y, z], ...A }); };
        const c = .5, a = h * .2; for (const x of [-1, 1]) { for (const z of [-1, 1]) beam(g, [x * a, 0, z * a], [x * a * .42, h, z * a * .42], .8, W1); for (let i = 0; i < 4; i++) { const k0 = 1 - .58 * i / 4, k1 = 1 - .58 * (i + 1) / 4, y0 = h * i / 4, y1 = h * (i + 1) / 4; beam(g, [x * a * k0, y0, -a * k0], [x * a * k1, y1, a * k1], .4, W2); beam(g, [-a * k0, y0, x * a * k0], [a * k1, y1, x * a * k1], .4, W2); beam(g, [x * a * k1, y1, -a * k1], [x * a * k1, y1, a * k1], .5, W3); beam(g, [-a * k1, y1, x * a * k1], [a * k1, y1, x * a * k1], .5, W3); } }
        g.add(gB(a * 1.5, .5, a * 1.5), W2, { t: [0, h, 0] }); wh(-1.1, h + h * .11, 0, h * .12); wh(1.1, h + h * .11, 0, h * .12); beam(g, [0, h * 1.1, h * .1], [0, 0, h * .62], .5, W1); g.add(gB(3, 5, 5), 0x8a4a3a, { t: [0, 2.5, h * .62] }); for (const s of [-1, 1]) g.add(gS(.6, 8, 6), 0xffe0a0, { t: [s * a * .6, h * .98, a * .7], glow: 1.5 }); return g; };
      /* talpa mineraria */
      const talpa = (o = {}) => { const { p: pel = 0x5a3e48, p2 = 0x8a6468, elmo = 0xffb52e, naso = 0xff8a9a, luce = 1.5 } = o, g = G().add(C.lathe([[.0, -.2], [1.0, 0], [1.18, .8], [1.02, 1.6], [.66, 2.15], [0, 2.4]], 14), pel).add(gS(.86, 12, 8), p2, { s: [.86, 1, .6], t: [0, .85, .62] });
        g.add(C.sweep([[0, 1.55, .5], [0, 1.5, 1.1], [0, 1.52, 1.5]], k => .52 - .3 * k, 9), p2).add(gS(.24, 9, 7), naso, { t: [0, 1.56, 1.6] }); for (const s of [-1, 1]) { g.add(gS(.2, 9, 7), 0xffffff, { t: [s * .38, 1.86, .84] }).add(gS(.11, 7, 6), 0x1a1220, { t: [s * .4, 1.88, 1.0] }).add(gT(.24, .05, 5, 12), IR2, { t: [s * .38, 1.86, .88] }); g.add(gS(.5, 10, 7), naso, { s: [.8, .35, 1], r: [.3, 0, s * .4], t: [s * 1.02, .95, .7], an: 'walk', pv: [s * .9, 1.2, .2], sp: 1.4, am: .5, ph: s * .25 }); for (let i = 0; i < 3; i++) g.add(gK(.09, .42, 5), 0xfff0dc, { r: [1.7, 0, 0], t: [s * (.82 + i * .2), .92, 1.25], an: 'walk', pv: [s * .9, 1.2, .2], sp: 1.4, am: .5, ph: s * .25 }); }
        return g.add(gS(.84, 14, 6), elmo, { s: [1, .78, 1], t: [0, 2.12, -.05] }).add(gC(.98, 1.02, .12, 16), C.dim(elmo, .8), { t: [0, 2.06, .02] }).add(gC(.24, .28, .26, 10), IR2, { r: [H2, 0, 0], t: [0, 2.5, .72] }).add(gC(.2, .2, .1, 10), 0xfff4c0, { r: [H2, 0, 0], t: [0, 2.5, .88], glow: luce }); };
      /* carrelli: verde = si cavalca, rosso = si evita */
      const ruote = (g, w, l, r) => { for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(gC(r, r, .26, 12), IR2, { r: [0, 0, H2], t: [x * w, r, z * l], an: 'spinx', pv: [x * w, r, z * l], sp: 3 }).add(gC(r * .4, r * .4, .32, 6), GOLD, { r: [0, 0, H2], t: [x * w, r, z * l], an: 'spinx', pv: [x * w, r, z * l], sp: 3 }); return g; };
      const espresso = () => { const g = ruote(G(), 1.25, 1.7, .42).add(gB(2.9, .34, 5.6), W3, { t: [0, .92, 0] }).add(gB(3.1, .2, 5.8), IR, { t: [0, .72, 0] }); for (const x of [-1, 1]) g.add(gB(.16, .16, 5.8), 0x5affa0, { t: [x * 1.5, 1.08, 0], glow: 1.5 }).add(gC(.09, .09, 1.5, 6), IR2, { t: [x * 1.3, 1.7, -2.6] }).add(gS(.34, 8, 6), 0x5affa0, { t: [x * 1.3, 2.6, -2.6], glow: 1.5 }); g.add(gB(2.6, .16, .16), W2, { t: [0, 2, -2.6] }); for (let i = 0; i < 3; i++) g.add(C.plate([[-.7, 0], [0, .7], [.7, 0], [.7, -.35], [0, .35], [-.7, -.35]], .08), 0x5affa0, { r: [-H2, 0, 0], t: [0, 1.14, 1.4 - i * 1.3], glow: 1.1 }); return g; };
      const carico = () => { const g = ruote(G(), 1.2, 1.3, .5).add(C.plate([[-1.2, 0], [1.2, 0], [1.6, 1.7], [-1.6, 1.7]], 3.8, .1), 0xa03a34, { t: [0, .85, 0] }).add(gB(3.5, .24, 4.2), IR2, { t: [0, 2.5, 0] }).add(gB(2.6, .5, .2), GOLD, { t: [0, 1.6, 2.0] }); for (const x of [-1, 1]) g.add(gC(.34, .4, .3, 10), IR2, { r: [H2, 0, 0], t: [x * .85, 1.5, 2.15] }).add(gC(.3, .3, .1, 10), 0xff5a3a, { r: [H2, 0, 0], t: [x * .85, 1.5, 2.35], glow: 1.7 }); for (let i = 0; i < 7; i++) g.add(C.facet(new THREE.IcosahedronGeometry(.6 + .2 * Z(i), 0)), i % 3 ? 0x3a3040 : 0xffb43a, { r: [i, i * 2, 0], t: [(i % 3 - 1) * .85, 2.75 + .2 * (i % 2), ((i / 3 | 0) - 1) * 1.15], glow: i % 3 ? 0 : .6 }); return g; };
      const lanterna = (c = 0xffc25a) => G().add(gC(.05, .05, 1.2, 4), IR2, { t: [0, .6, 0] }).add(gK(.42, .34, 6), IR2, { t: [0, .02, 0] }).add(gC(.26, .3, .56, 6), c, { t: [0, -.42, 0], glow: 1.5 }).add(gC(.34, .34, .1, 6), IR2, { t: [0, -.74, 0] });
      const LAMP = lanterna();

      /* ================= ALL'APERTO: canyon, villaggio, ponte, montagna ================= */
      const zc = x => -335 + 16 * sin(x * .013) + 8 * sin(x * .031 + 1), step = (y, q) => { const f = y / q, i = Math.floor(f); return (i + smooth(clamp((f - i - .55) / .45, 0, 1))) * q; };
      const quota = (x, z) => {
        const zz = z - zc(x), d = Math.abs(zz) + 10 * (C.fbm(x, z, .02) - .5), k = clamp((d - (zz < 0 ? 40 : 30)) / (zz < 0 ? 18 : 34), 0, 1), r = Math.hypot(x, z), a = C.ridge(x, z, .008);
        let top; if (zz < 0) { const f = smooth(clamp((Math.abs(x) - 210) / 150, 0, 1)) + smooth(clamp((-z - 860) / 90, 0, 1)); top = 57.6 + 2 * C.fbm(x, z, .03) + step(70 * f * C.fbm(x + 200, z, .009), 16); } else top = 58 + 128 * Math.pow(smooth(clamp(1.12 - r / 330, 0, 1)), 1.15) + 46 * smooth(clamp(1.3 - r / 330, 0, 1)) * (a - .35);
        top -= 9 * smooth(clamp(1.35 - Math.hypot(x + 46, (z + 800) * 1.5) / 50, 0, 1));
        return lerp(-3 + 2 * C.fbm(x, z, .05), top, step(k, .334) * .75 + k * .25);
      };
      const STR = [0xb9523a, 0xcf7a4a, 0x96402f, 0xdf965c, 0xa84a38, 0xc4683e];
      const fuoriG = C.section('fuori', 0, .5, 1e9, () => {
        C.terrain({ x0: -480, z0: -960, x1: 480, z1: 420, cell: 12, margin: 7, pat: 'rock', bank: .9, h: quota, col: (x, z, y, sl) => y < 5 ? (y < 1 ? 0x8a5a44 : 0xb8784e) : sl < .35 && y > 40 ? (y > 100 ? 0x8a4458 : 0xc98452) : STR[Math.floor((y + 6 * C.fbm(x, z, .02)) / 7.5) % 6] });
        C.water({ x: 0, z: -335, w: 960, d: 62, y: .6, amp: .25, c: 0x7fe0c8, c2: 0x1f7a86 });
        /* il Cuore buca la vetta */
        CI(E('crystal', { v: 1, lod: 0, ...BI }).geo, [C.q(0, 146, 0, [24, 34, 24], 2.6, 0x3cd0ff)], { mat: cuoreM, name: 'vetta', far: 1700 }); C.glow([{ p: [0, 225, 0], r: 95, c: 0x3f9ad8 }], .34);
        CI(GEM[1], [[-58, 132, -62, 1, 0xff6ad0], [62, 128, -74, 1.1, 0x8a6aff], [-22, 150, -96, .8, 0x4fdcff], [104, 92, -128, .8, 0x4fdcff], [-120, 84, -150, .9, 0xff6ad0]].map(q => C.q(q[0], quota(q[0], q[2]) - 2, q[2], q[3] * 8, q[0], q[4])), { mat: gemM, name: 'vetta', far: 1500, cell: 2000 });
        /* mesas e guglie; quelle vicine fanno da slalom al volo */
        ei('mesa', { w: 24, h: 60 }, [[-66, -470, .8], [-184, -505, .95], [-60, -560, .75], [-190, -640, 1], [-156, -735, .8], [-32, -420, .5]].map(q => C.q(q[0], 54, q[1], [q[2], q[2] * 1.12, q[2]], q[0])), { name: 'guglie', far: 900, cell: 2000 });
        ei('mesa', { w: 24, h: 30, v: 1 }, [[-330, -520, 3.2], [-240, -890, 3.6], [120, -930, 3.6], [330, -720, 4], [430, -480, 3.4], [440, -230, 3.2]].map(q => C.q(q[0], 52, q[1], [q[2], q[2] * .74, q[2]], q[0])), { name: 'mesas', far: 1500, cell: 2000 });
        ei('canyonArch', { w: 20, h: 24 }, [C.q(-139, 48, -592, [2.9, 3.9, 2.9], .12), C.q(80, 0, -338, 1.7, 1.4), C.q(-240, 0, -330, 2, 1.7)], { name: 'archi', far: 900, cell: 2000 });
        CI(GEM[1], [[-20, -838, 5], [26, -852, 6.5], [-96, -866, 6], [52, -800, 4], [-150, -812, 5.5], [-170, -560, 4], [-84, -640, 3.4]].map((q, i) => C.q(q[0], 56, q[1], q[2], i * 1.7, TINT[i % 5])), { mat: gemM, name: 'affioramenti', cell: 900 });
        /* oasi nel cuore dell'ultima virata */
        C.water({ x: -46, z: -800, r: 46, y: 53.4, amp: .1, c: 0x9ff8dc, c2: 0x1f8f98 }); CI(lib('palm', { seed: 2, h: 11, c: 0x5aa850, c2: 0x9ad060 }), Array.from({ length: 10 }, (_, i) => { const a = i * .628 + .3 * Z(i), x = -46 + cos(a) * 56, z = -800 + sin(a) * 40; return C.q(x, quota(x, z) - .3, z, 1 + .5 * Z(i), i * 2); }).filter(q => C.free(q.x, q.z, 7, 50, 75)), { mat: 'foliage', cell: 900, name: 'palme' });
        ei('minerHouse', { v: 1 }, [C.q(-128, 57.4, -742, 1.5, 2.2), C.q(-20, 57.2, -876, 1.5, .3), C.q(-120, 57.2, -850, 1.5, 1.1)], { name: 'case' });
        /* viadotto nel deserto con il trenino delle gemme */
        ei('trestle', { h: 18 }, Array.from({ length: 13 }, (_, i) => C.q(-390 + i * 29, 74.2, -545 - 20 * sin(i * .5), 1, H2)), { name: 'viadotto', far: 700, cell: 2000 }); { const g = G(), q = []; for (let i = 0; i <= 48; i++) q.push([-400 + i * 7.6, 74.6, -545 - 20 * sin((i * 7.6 - 10) / 29 * .5)]); for (const e of [-.9, .9]) g.add(C.sweep(q.map(p => [p[0], p[1] + .5, p[2] + e]), .16, 4), 0xa8b0c8); g.add(C.sweep(q, .9, 4, .3), W2); C.one(g, { name: 'viadotto', far: 700 }); const mc = E('minecart', { v: 0 }); C.move({ geo: mc.geo, mat: mc.mat, n: 5, name: 'trenino', far: 600, pass: true, at(i, t, o) { const x = -400 + (t * 24 + i * 4.6) % 364; o.wx = x; o.wy = 75.3; o.wz = -545 - 20 * sin((x + 390) / 29 * .5); o.ry = H2; o.sc = 1.25; } }); }
        CI(lib('cloud', { r: 15, c: 0xffd0b0, c2: 0xe08aa0 }), [[-260, 150, -560], [150, 175, -700], [-30, 165, -900], [-330, 130, -240], [320, 160, -360], [-210, 190, -120]].map((q, i) => C.q(q[0], q[1], q[2], 1 + .3 * (i % 3), i)), { mat: 'bob', name: 'nuvole', far: 1400, cell: 2000 });
        /* villaggio */
        const ca = E('minerHouse', { v: 0 }).geo, cb = E('minerHouse', { v: 1 }).geo, cc = E('minerHouse', { v: 2 }).geo, TI = [0xffffff, 0xffd8c0, 0xe0d0ff, 0xd8ffe8], R = (s, sd, x, sc = 1, i = 0) => ({ m: C.frame(s, sd * (M.hwAt(s) + x), -.6, { up: 1, ry: -sd * H2, sc }), c: col(TI[i % 4]) });
        const La = [], Lb = [], Lc = [], pub = []; let nc = 0; for (const sd of [-1, 1]) for (let s = -128; s < 158; s += 17) { if (Math.abs(s - 6) < 9) continue; const q = (s + M.len) % M.len, x = sd * (M.hwAt(q) + 9.5), P = C.pos(q, x, 0); if (!C.free(P.x, P.z, 2.5, 50, 90)) continue; [La, Lb, Lc][nc % 3].push(R(q, sd, 9.8 + 1.2 * Z(nc), 1.42 + .14 * Z(nc * 3), nc)); if (nc % 3 !== 2) for (let j = 0; j < 2; j++) pub.push({ m: C.frame(q + j * 2.4 - 2.4, sd * (M.hwAt(q) + 3.1 + .6 * Z(nc + j)), 0, { up: 1, ry: -sd * H2, sc: 1 + .3 * Z(nc * 3 + j) }), c: col([0xffffff, 0xffd0a0, 0xc8d8ff, 0xffb8c8][(nc + j) % 4]) }); nc++; }
        CI(G().add(gC(.36, .52, 1.2, 8), 0x7a5a6a, { t: [0, .6, 0] }).add(gS(.42, 8, 6), 0x7a5a6a, { t: [0, 1.4, 0] }).add(gS(.46, 8, 4), 0xffb52e, { s: [1, .7, 1], t: [0, 1.62, -.03] }).add(gS(.12, 6, 4), 0xff8a9a, { t: [0, 1.36, .44] }).add(gS(.1, 5, 4), 0xfff4c0, { t: [0, 1.75, .4], glow: 1.5 }).add(gB(.2, .8, .2), 0x7a5a6a, { r: [0, 0, .5], t: [-.62, 1.5, .1] }).add(gB(.2, .8, .2), 0x7a5a6a, { r: [0, 0, -.5], t: [.62, 1.5, .1] }), pub, { mat: { anim: 'jump' }, name: 'pubblico', cell: 900 });
        CI(ca, La, { name: 'case', cell: 900, far: 800 }); CI(cb, Lb, { name: 'saloon', cell: 900, far: 800 }); CI(cc, Lc, { name: 'baracche', cell: 900, far: 800 });
        ei('headframe', { h: 30 }, [C.q(52, 57, -505, 1.15, 3.6), C.q(-46, 57, -540, .8, 2.4), C.q(268, 80, -196, 1.2, 2.8)], { name: 'castelletti', far: 1000, cell: 2000 });
        /* cisterna e mulino */
        const cis = G(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; beam(cis, [cos(a) * 3.4, 0, sin(a) * 3.4], [cos(a) * 2.6, 11, sin(a) * 2.6], .4, W2); } cis.add(gC(3.8, 4, 6, 14), W3, { t: [0, 14, 0] }).add(gK(4.6, 2.6, 14), 0x7a3a30, { t: [0, 18.3, 0] }); for (const y of [12, 14, 16]) cis.add(gT(3.96, .12, 4, 18), IR, { r: [H2, 0, 0], t: [0, y, 0] });
        CI(cis, [C.q(-31, 58.4, -556, 1, 0), C.q(40, 58.4, -648, 1.1, 0)], { name: 'cisterne', far: 700, cell: 2000 });
        const mul = G(); for (let i = 0; i < 4; i++) { const a = i * H2 + .78; beam(mul, [cos(a) * 2.4, 0, sin(a) * 2.4], [cos(a) * .5, 14, sin(a) * .5], .28, W2); } mul.add(gB(.5, .5, 2.4), IR, { t: [0, 14.2, .4] }).add(gB(.1, 1.8, 2.4), 0xd8543a, { t: [0, 14.4, -1.8] }); for (let i = 0; i < 10; i++) mul.add(gB(.75, 2.8, .1), i % 2 ? 0xf0d8b0 : 0xd8b088, { r: [0, .4, i * PI / 5], t: [-sin(i * PI / 5) * 2, 14.2 + cos(i * PI / 5) * 2, 1.7], an: 'spinz', pv: [0, 14.2, 1.7], sp: .3 });
        CI(mul, [C.q(36, 58.4, -590, 1, 2.6), C.q(-40, 58.4, -668, 1.15, 1.2), C.q(70, 58, -470, 1.1, 3.4)], { mat: 'creature', name: 'mulini', far: 600, cell: 2000 });
        /* canaletta d'acqua e fili di lampadine sopra la strada: riempiono l'alto in verticale */
        const can = (w, h) => { const g = G(); for (const s of [-1, 1]) { beam(g, [s * (w + 1.6), -1, -1.4], [s * w, h, 0], .6, W1); beam(g, [s * (w + 1.6), -1, 1.4], [s * w, h, 0], .6, W1); beam(g, [s * w, h - 3.4, 0], [s * (w - 3.4), h, 0], .4, W2); g.add(gC(.05, .05, 1.4, 4), IR2, { t: [s * w * .5, h - .9, 0] }).add(gK(.5, .4, 6), IR2, { t: [s * w * .5, h - 1.5, 0] }).add(gC(.3, .36, .6, 6), 0xffc25a, { t: [s * w * .5, h - 2, 0], glow: 1.5 }); } g.add(gB(w * 2 + 9, .3, 2.6), W3, { t: [0, h, 0] }); for (const z of [-1, 1]) g.add(gB(w * 2 + 9, 1, .25), W1, { t: [0, h + .5, z * 1.3] }); return g.add(gB(w * 2 + 9, .1, 2.2), 0x8ff0e0, { t: [0, h + .75, 0], glow: .5 }); };
        CI(can(16.5, 12.5), [102, 176].map(s => ({ m: C.frame(s, 0, 0, { up: 1, sc: [(M.hwAt(s) + 3) / 16.5, 1, 1] }) })), { name: 'canalette', far: 500, cell: 2000 });
        const fili = G(), bulb = []; for (const s of [36, 54, 72, 126, 146, 206, 228]) { const w = M.hwAt(s) + 3, A = C.pos(s, -w, 9.5), B = C.pos(s + 8, w, 9.5), q = []; for (let i = 0; i <= 10; i++) { const k = i / 10, v = A.clone().lerp(B, k); v.y -= 2.4 * 4 * k * (1 - k); q.push(v.toArray()); if (i && i < 10) bulb.push({ p: v }); } fili.add(C.sweep(q, .05, 4), IR2); for (const e of [A, B]) fili.add(gC(.18, .26, 11.5, 6), W2, { t: [e.x, e.y - 5, e.z] }); }
        const CB = [0xffd070, 0xff7a5a, 0x6affd0, 0xffd070]; bulb.forEach((b, i) => fili.add(gS(.24, 6, 5), CB[i % 4], { t: b.p.toArray(), glow: 1.6 })); C.one(fili, { name: 'fili', far: 420 });
        /* bordo strada: staccionata, barili, casse, lampioni, cactus */
        const stac = G().add(gB(.3, 1.9, .3), W2, { t: [0, .7, 0] }).add(gB(.16, .22, 5.2), W3, { t: [0, 1.35, 2.5] }).add(gB(.16, .22, 5.2), W3, { r: [.03, 0, 0], t: [0, .75, 2.5] }); CI(stac, [...C.along(u.piazza + .4, u.ponte - .25, 5.2, { x: 2, side: -1, up: 1, ry: PI, rad: .5 })], { name: 'staccionata', cell: 900 });
        CI(lib('barrel', { hoop: IR }), C.along(N - .6, u.ponte - .4, 41, { x: 2.6, side: 'alt', up: 1, rad: 1, off: 7 }), { name: 'barili', far: 170, cell: 900 }); ei('dynamite', { v: 1 }, C.along(N - .6, u.ponte - .4, 120, { x: 3.4, side: 'alt', up: 1, rad: 1.2, off: 14, ry: j => j, sc: 1.3 }), { far: 170 });
        const lam = G().add(gB(.34, 6.4, .34), W2, { t: [0, 3, 0] }); beam(lam, [0, 5.9, 0], [0, 6.2, 1.3], .22, W2); lam.merge(LAMP, { t: [0, 5.5, .9] }); const LL = C.along(N - .7, u.ponte - .3, 27, { x: 3, up: 1, face: 'road', rad: .8, off: 4 }); CI(lam, LL, { name: 'lampioni', cell: 900 }); C.pool(LL.map(q => ({ s: q.s, x: q.sd * (M.hwAt(q.s) - 1.5), r: 5.5, c: 0xff9a40 })), .3);
        CI(lib('cactus', { h: 4.4, c: 0x5a9460 }), C.scatter({ n: 18, a: N - 7, b: u.gomito + .5, r: [6, 95], rad: 1.6, h: 5, sc: [.8, 1.5], min: 50, slope: .5, gap: 7 }), { cell: 900, name: 'cactus' });
        CI(lib('rock', { r: 1.7, c: 0xb0603e, d: 1 }), C.scatter({ n: 70, a: N - 8, b: u.ponte, r: [4, 80], rad: 2, h: 2.4, sc: [.5, 2.2], min: 50, slope: .7, gap: 5 }), { mat: 'rock', cell: 900, name: 'sassi' });
        CI(lib('grass', { r: 1.1, c: 0xd0a050, c2: 0xf0cc70 }), C.scatter({ n: 70, a: N - 9, b: u.ponte, r: [3, 60], rad: 1, h: 1, sc: [.8, 1.6], min: 50, slope: .5 }), { mat: 'foliage', cell: 900, name: 'erba' });
        /* la talpa d'oro: statua che annuncia la curva sul canyon */
        const st = G().add(gC(5, 6, 3, 8), 0x9a5a48, { t: [0, 1.5, 0] }).add(gC(4.2, 4.6, 1, 8), 0xc87a50, { t: [0, 3.5, 0] }).merge(talpa({ p: 0xe8a030, p2: 0xffd070, elmo: 0xffc83a, naso: 0xffe090 }), { t: [0, 4, 0], s: [5, 5, 5] }); beam(st, [6.6, 5, 4], [6.6, 16, 1], .7, W1); st.add(C.plate([[-3.4, -.9], [0, .7], [3.4, -.9], [0, 0]], .7), IR, { r: [0, .4, 0], t: [6.6, 16, 1] });
        C.one(st, { pos: [8, 57, -397], ry: PI + .15, mat: 'creature', name: 'talpa d’oro', far: 600 }); { const P = new V3(8, 58, -397); CI(GEM[0], [[7, 5], [-7, 3], [2, 8], [-4, -7]].map((q, i) => C.q(P.x + q[0], P.y - .5, P.z + q[1], 1.2, i, TINT[i])), { mat: gemM, name: 'gemme', far: 400 }); }
        /* ponte sospeso */
        const pon = G(), pa = S(u.ponte - .1), pb = S(u.bocca + .02), nb = 22, side = [[], []]; for (let i = 0; i <= nb; i++) { const k = i / nb, s = lerp(pa, pb, k), w = M.hwAt(s) + 1.3; for (const e of [0, 1]) { const A = C.pos(s, (e ? 1 : -1) * w, 2.2 + 11 * Math.pow(Math.abs(k * 2 - 1), 2)), B = C.pos(s, (e ? 1 : -1) * w, -.3); side[e].push(A.toArray()); if (i % 2 === 0) beam(pon, A.toArray(), B.toArray(), .09, 0xd8b080); beam(pon, [B.x, B.y + 1.4, B.z], [B.x, B.y - .2, B.z], .16, W2); } if (i < nb) { const a = C.pos(s, -w, -.7), b = C.pos(s, w, -.7); beam(pon, a.toArray(), b.toArray(), .45, W2); } }
        for (const q of side) pon.add(C.sweep(q, .2, 5), 0xc89a60); C.one(pon, { mat: 'wood', name: 'ponte', far: 500 });
        const tor = G(); for (const s of [-1, 1]) { beam(tor, [s * 10.6, -22, 0], [s * 9.7, 14.5, 0], 1.5, W1); beam(tor, [s * 9.9, 9.5, 0], [s * 5.5, 13.4, 0], .6, W2); tor.merge(LAMP, { t: [s * 6, 11, .9], s: [1.8, 1.8, 1.8] }); } tor.add(gB(24, 1.2, 1.6), W1, { t: [0, 13.6, 0] }).add(gB(22, .7, 1.2), W2, { t: [0, 11.3, 0] }); tor.add(C.plate([[-5, 0], [5, 0], [5.6, 1.2], [5, 2.4], [-5, 2.4], [-5.6, 1.2]], .4), 0x3a2230, { t: [0, 14.6, 0] }); CI(tor, [pa, pb].map(s => ({ m: C.frame(s, 0, 0, { up: 1, sc: [(M.hwAt(s) + 1.7) / 9.7, 1, 1] }) })), { mat: 'wood', name: 'torri', far: 600, cell: 2000 });
        C.sign({ size: [15, 3.4], px: 512, draw(g, w, h) { g.fillStyle = '#3a1c26'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffb02e'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#ffe2a0'; g.font = '900 58px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MINIERE LUCENTI', w / 2, h / 2 + 3, w - 50); }, m: C.frame(pa - .9, 0, 16.2, { up: 1 }), far: 500 });
        ei('waterWheel', { r: 7 }, [C.q(206, 1, -318, 1.5, .4), C.q(150, 1, -352, 1.3, 1.9)], { name: 'ruote', far: 600, cell: 2000 });
        /* bocca della miniera nella parete */
        CI(GEM[1], [[-15, 0], [-19, 3], [15, 0], [20, 4], [-13, 14], [13, 15], [0, 21], [6, 19], [-7, 19]].map(([x, h], i) => ({ m: C.frame(S(u.bocca + .18), x, h - 1, { up: 1, sc: 1.6 + .5 * (i % 3), rz: h > 12 ? -x * .08 : 0 }), c: col(TINT[i % 3]) })), { mat: gemM, name: 'gemme', far: 500 }); C.glow([{ p: C.pos(S(u.bocca + .1), 0, 9), r: 17, c: 0xff8a30 }], .4);
        /* il geyser sbuca dal fiume */
        const cr = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 27 + 9 * Z(i); cr.push(C.q(-98 + cos(a) * r, -3 + 2 * Z(i * 3), -313 + sin(a) * r, 1.6 + 1.8 * Z(i + 5), a)); } CI(lib('rock', { r: 3, c: 0xc07a58 }), cr, { mat: 'rock', name: 'cratere', far: 600, cell: 900 });
        sleeve(u.geyser + .6, u.cima - .1, 17, 7, steamMat, 'vapore'); CI(lib('cloud', { r: 5, c: 0xffffff, c2: 0xffc8a8 }), Array.from({ length: 8 }, (_, i) => { const a = i * 2.4, r = 27 + 6 * Z(i); return C.q(-98 + cos(a) * r, 3 + 9 * Z(i * 5), -316 + sin(a) * r, .8 + .7 * Z(i), a); }), { mat: 'bob', name: 'sbuffi', far: 700, cell: 900, pass: true });
        C.school({ at: [-60, 128, -420], n: 9, r: 34, h: 10, v: .22, geo: lib('bird', { c: 0x5a3040, w: 0x7a4050 }), sc: 1.4, far: 500, pass: true });
        CI(lib('balloon', { r: 6, c: 0xff6a4a, c2: 0xffd890 }), [C.q(-30, 118, -520, 1, 0), C.q(-205, 112, -570, 1.2, 1, 0xd0e0ff), C.q(46, 104, -760, 1, 2, 0xffe0a0), C.q(-170, 100, -820, .9, 3)], { mat: 'bob', name: 'mongolfiere', far: 800, cell: 2000 });
      });
      yield;
      /* ================= SOTTOTERRA ================= */
      const pieno = (up, dn) => (w, h) => [[-w, -4], [-w * 1.04, h * .3], [-w * .8, h * .74], [-w * .34, h], [w * .3, h * 1.02], [w * .8, h * .76], [w * 1.03, h * .3], [w, -4], [w * .7, -dn], [-w * .66, -dn * 1.05], [-w, -4]].map(q => [q[0], q[1] > h * .5 ? q[1] * up : q[1]]);
      const tappo = (s, W2, H2b, dn, w, h, c) => { const g = G(), n = 20, a = [], b = []; M.at(s, F); for (let i = 0; i <= n; i++) { const e = PI * 2 * i / n, x = cos(e), y = sin(e), p = (rx, ru, rd) => new V3().copy(F.p).addScaledVector(F.r, x * rx).addScaledVector(F.u, y > 0 ? y * ru : y * rd); const k = 1 / Math.max(Math.abs(x), Math.abs(y)); a.push(p(W2, H2b, dn)); b.push(p(w * k, h * k * .98, Math.min(dn, 1.2) * k)); } const cc = col(c); for (let i = 0; i < n; i++) { const k = g.p.length / 3; for (const [v, e] of [[a[i], -.4], [a[i + 1], -.4], [b[i], 0], [b[i + 1], 0]]) { g.p.push(v.x, v.y, v.z); g.n.push(-F.t.x, -F.t.y, -F.t.z); g.c.push(cc.r, cc.g, cc.b); g.g.push(e); g.b.push(0, 0, 0, 0); } g.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } C.one(g, { mat: 'rock', name: 'parete di fondo', pass: true }); };
      const lucciole = (L, r, k) => C.glow(L.map(q => ({ p: posOf(q, 2.2), r, c: q.c })), k);
      /* 3b. sala dell'argano, sull'orlo del pozzo */
      C.section('argano', u.bocca + .1, u.orlo + .5, 150, () => {
        C.room({ a: u.bocca + .2, b: u.orlo + .02, kind: 'cave', pad: 5, h: 20, col: 0x8a5040, col2: 0x5a3448, portal: 'a' });
        const q = castelletto(17); CI(q, [{ m: C.frame(S(u.orlo + .1), -20.5, -3, { up: 1 }) }, { m: C.frame(S(u.orlo + .1), 20.5, -3, { up: 1 }) }], { mat: 'creature', name: 'argani', pass: true });
        const big = G(); for (const [r, y] of [[7, 0]]) { big.add(gT(r, .55, 6, 34), IR2, { t: [0, y, 0], an: 'spinz', pv: [0, y, 0], sp: .16 }).add(gT(r - .5, .16, 4, 34), GOLD, { t: [0, y, .3], glow: .9, an: 'spinz', pv: [0, y, 0], sp: .16 }); for (let i = 0; i < 6; i++) big.add(gB(.5, r * 2, .4), W1, { r: [0, 0, i * PI / 6], t: [0, y, 0], an: 'spinz', pv: [0, y, 0], sp: .16 }); } CI(big, [{ m: C.frame(S(u.orlo - .05), 0, 16.5, { up: 1 }) }], { mat: 'creature', name: 'ruota maestra', pass: true });
        const L = C.along(u.bocca + .35, u.orlo - .1, 13, { x: 3.6, h: 6.5, face: 'road' }); CI(LAMP, L.map(q => ({ m: q.m.clone().scale(new V3(1.6, 1.6, 1.6)) })), { name: 'lanterne' }); C.glow(L.map(q => ({ p: posOf(q, -.6), r: 4.5, c: 0xff9a40 })), .55); C.pool(L.map(q => ({ s: q.s, x: q.sd * M.hwAt(q.s) * .7, r: 7, c: 0xff8a30 })), .35);
        gems(C.along(u.bocca + .3, u.orlo - .1, 17, { x: 3.4, h: -.4, ry: j => j, sc: j => .7 + .3 * (j % 3) }));
        CI(lib('crate'), C.along(u.argano - .5, u.orlo - .2, 9, { x: 2.4, side: 'alt', ry: j => j, rad: 0 }), { name: 'casse' });
        { const P = C.pos(S(u.orlo), 0, 0), L2 = []; for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.3; L2.push(C.q(P.x + sin(a) * 17, P.y + [3, 8, 13][i % 3], P.z + 10 + cos(a) * 21, 1.1 + .5 * (i % 3), a, TINT[i % 5], -1.25)); } gems(L2, 'gemme dell’orlo', TINT, { pass: true }); C.glow([{ p: [P.x, P.y + 3, P.z + 24], r: 20, c: 0x5a8aff }], .5); }
        /* freccia di luci verso il vuoto */
        C.pool(Array.from({ length: 7 }, (_, i) => ({ s: S(u.argano + .35) + i * 4, x: 0, r: 2 + i * .2, c: 0xffa040 })), .16);
      });
      yield;
      /* 4. il pozzo: cento metri a piombo */
      C.section('pozzo', u.orlo, u.fondo + .4, 130, () => {
        C.room({ a: u.orlo + .02, b: u.fondo + .35, kind: 'cave', pad: 6, h: 25, step: 5, floor: false, portal: false, profile: pieno(1, 10), colAt: (k, s) => { const e = (s - S(u.orlo)) / (S(u.fondo) - S(u.orlo)); return [0x9a5a44, 0x7a4650, 0x5a3c60, 0x46407a][clamp(Math.floor(e * 4 + k), 0, 3)]; } });
        const an = G(); const Q = [[-17.5, -7], [17.5, -7], [17.5, 21], [-17.5, 21]]; for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4]; beam(an, [...a, 0], [...b, 0], 1.1, W1); beam(an, [a[0], a[1], 0], [lerp(a[0], b[0], .28), lerp(a[1], b[1], .28), 0], 1.7, W2); } for (const x of [-1, 1]) for (const y of [0, 13]) an.add(gB(.8, .8, .8), 0xffc25a, { t: [x * 16.4, y, 0], glow: 1.7 });
        const rs = []; for (let s = S(u.orlo + .35); s < S(u.fondo + .1); s += 13) rs.push({ m: C.frame(s, 0, 0) }); CI(an, rs, { name: 'anelli di legno' }); C.glow(rs.flatMap(q => [[-15.6, 0], [15.6, 0], [-15.6, 13], [15.6, 13]].map(e => ({ p: new V3(e[0], e[1], 0).applyMatrix4(q.m), r: 4.4, c: 0xff9a40 }))), .5);
        gems(Array.from({ length: 22 }, (_, i) => { const s = lerp(S(u.orlo + .4), S(u.fondo), i / 22), e = i * 2.4, x = cos(e) * 19.4, y = 7 + sin(e) * 16.4; return { m: C.frame(s, x, y, { rz: Math.atan2(-x, y - 7) + PI, sc: .7 + .6 * Z(i) }) }; }), 'gemme del pozzo');
        const gab = G().add(gB(3.4, .3, 3.4), W1).add(gB(3.4, .3, 3.4), W1, { t: [0, 4, 0] }).add(gK(2.6, 1.4, 4), IR, { r: [0, .78, 0], t: [0, 4.8, 0] }).add(gB(.16, 60, .16), IR2, { t: [0, 34, 0] }).merge(LAMP, { t: [0, 3.4, 0], s: [1.6, 1.6, 1.6] }).merge(talpa(), { t: [0, .2, 0], s: [.85, .85, .85] }); for (const x of [-1, 1]) for (const z of [-1, 1]) gab.add(gB(.2, 4, .2), IR, { t: [x * 1.6, 2, z * 1.6] });
        const p0 = C.pos(S(u.orlo + .9), 0, 0); C.move({ geo: gab, n: 2, name: 'gabbie', pass: true, far: 260, at(i, t, o) { o.wx = p0.x + (i ? 13.5 : -13.5); o.wz = p0.z + 1; o.wy = 0 + (i ? 1 : -1) * 38 * sin(t * .45); o.ry = i ? -1 : 1; } });
      });
      /* 5a. sala d'arrivo */
      C.section('sala', u.fondo + .1, u.gal + .1, 170, () => {
        C.room({ a: u.fondo + .3, b: u.gal - .22, kind: 'cave', pad: 6, h: 23, col: 0x5a4668, col2: 0x3a3058, floor: 0x3a3048, portal: 'b' });
        tappo(S(u.gal - .22), 32, 32, 6, 11, 10.8, 0x5a4668);
        gems(C.along(u.fondo + .5, u.gal - .3, 9, { x: 3.2, h: -.5, ry: j => j * 2, sc: j => .8 + .35 * (j % 4) })); gems(C.along(u.fondo + .5, u.gal - .4, 12, { x: 1.5, h: 15.5, rx: PI, side: 'alt', sc: 1.3 }), 'gemme in alto');
        const L = C.along(u.fondo + .6, u.gal - .3, 15, { x: 3, h: 0, up: 1, face: 'road' }), pal = G().add(gB(.4, 5.4, .4), W2, { t: [0, 2.6, 0] }).merge(LAMP, { t: [0, 5, 1.1], s: [1.4, 1.4, 1.4] }); beam(pal, [0, 5.2, 0], [0, 5.9, 1.3], .24, W1); CI(pal, L, { name: 'pali' }); C.glow(L.map(q => ({ p: new V3(0, 4.5, 1.1).applyMatrix4(q.m), r: 5, c: 0xff9a40 })), .5); C.pool(L.map(q => ({ s: q.s, x: q.sd * M.hwAt(q.s) * .7, r: 6, c: 0xff9a40 })), .35);
        LIFE.place(C, 'mole', [[.45, -1, 4], [.75, 1, 3.8], [1.05, -1, 4.4], [.62, 1, 5]].map(([k, sd, x], i) => ({ m: C.frame(S(u.fondo + k + .1), sd * (M.hwAt(S(u.fondo + k + .1)) + x - 1.2), -.4, { up: 1, ry: -sd * 1.1, sc: 1.1 }), st: 4, phase: i * .27 })), { lod: 1 });
      });
      yield;
      /* 5b. galleria dei carrelli: telai, lanterne, vene di gemme */
      const telaio = E('mineSupport', { w: 12.6, h: 10 }).geo;
      C.section('galleria', u.gal - .3, u.nodo + .1, 130, () => {
        C.room({ a: u.gal - .22, b: u.nodo - .05, kind: 'mine', pad: 2.8, h: 10.6, col: 0x7a4c48, col2: 0x4c3248, floor: 0x3a2a34, portal: 'b', ribs: { step: 13, geo: telaio }, lamps: false });
        const L = C.along(u.gal - .1, u.nodo - .2, 13, { x: 1.9, h: 5.9, side: 'alt', rad: 0 }), imb = q => q.sd > 0 && (q.s > S(u.gal - .15) && q.s < S(u.gal + .95) || q.s > S(u.gal2 - .9) && q.s < S(u.gal2 + .3) || q.s > S(u.assi + .1) && q.s < S(u.assi + 1.1)), ok = q => !imb(q); CI(LAMP, L.filter(ok), { name: 'lanterne' }); C.glow(L.filter(ok).map(q => ({ p: posOf(q, -.5), r: 3.6, c: 0xff9a40 })), .6); C.pool(L.filter(ok).map(q => ({ s: q.s, x: q.sd * M.hwAt(q.s) * .6, r: 6, c: 0xff8a30 })), .4);
        gems(C.along(u.gal, u.nodo - .2, 15, { x: 2.3, h: j => [-.4, 2.6, -.4, 7.5][j % 4], rz: (j, sd) => j % 4 === 1 || j % 4 === 3 ? sd * 1.3 : 0, ry: j => j, sc: j => j % 2 ? .34 + .04 * (j % 5) : .42 + .1 * (j % 4), rad: 0 }).filter(q => !imb(q)).filter(q => q.sd < 0 || C.free(posOf(q).x, posOf(q).z, .5, posOf(q).y - 1, posOf(q).y + 2)));
        /* assi marce: quattro toppe finte con la lanterna accesa, quella vera ha la lanterna spenta */
        for (const [k, sd] of [[u.gal + .55, -1], [u.torn + 1.3, -1], [u.gal2 + .45, -1], [u.assi - .75, -1]]) { const s = S(k); C.curtain({ sa: s, sb: s + 8, side: sd, x: 1.5, h: 6, type: 'planks' }); }
        C.clue('lantern', S(u.assi + .32), M.hwAt(S(u.assi + .3)) + 1.1, 5.4); C.clue('dust', S(u.assi + .55), M.hwAt(S(u.assi + .55)) - .4, 0, { c: 0x4affc0 });
      });
      /* scambio: semafori e freccia all'imbocco della galleria espressa */
      let verdi, rossi; { const sem = c => { const g = G().add(gB(.4, 7, .4), IR2, { t: [0, 3.4, 0] }).add(gB(1.5, 3, .5), IR2, { t: [0, 6.6, 0] }); for (const y of [7.3, 5.9]) { const on = (y > 7) === (c === 0); g.add(gC(.52, .52, .2, 14), on ? (c ? 0x4aff9a : 0xff4a3a) : 0x2a2028, { r: [H2, 0, 0], t: [0, y, .3], glow: on ? 2 : 0 }); } return g; };
        C.section('scambio', u.gal - 1, u.gal + 1.2, 200, () => { const s = S(u.gal - .22), at = [[s, 1], [s + 30, 1]].map(([q, sd]) => C.frame(q, sd * (M.hwAt(q) + (q > s ? -.2 : 1.4)) * (q > s ? 0 : 1) + (q > s ? 1.2 : 0), q > s ? 3.4 : 0, { up: 1 })).slice(0, 1); at.push(C.frame(S(u.gal - .22), -(M.hwAt(s) + 1.4), 0, { up: 1 })); verdi = CI(sem(1), at.map(m => ({ m })), { name: 'verde', far: 320 }).concat(C.glow(at.map(m => ({ p: new V3(0, 5.9, .8).applyMatrix4(m), r: 5, c: 0x30ff90 })), .7)); rossi = CI(sem(0), at.map(m => ({ m })), { name: 'rosso', far: 320 }).concat(C.glow(at.map(m => ({ p: new V3(0, 7.3, .8).applyMatrix4(m), r: 5, c: 0xff3a20 })), .7)); }); }
      const suPista = v => { for (let i = 0; i < M.N; i++) { const q = M.P[i]; if (Math.abs(q.x - v.x) + Math.abs(q.z - v.z) > 50) continue; const dx = v.x - q.x, dy = v.y - q.y, dz = v.z - q.z; if (Math.abs(dx * M.T[i].x + dy * M.T[i].y + dz * M.T[i].z) < 3 && Math.abs(dx * M.U[i].x + dy * M.U[i].y + dz * M.U[i].z) < 9 && Math.abs(dx * M.R[i].x + dy * M.R[i].y + dz * M.R[i].z) < M.HWs[i] + 2.6) return true; } return false; };
      const galK = (i, a, b, o, tn, st = 12) => { const k = K[i]; C.section('g' + i, k.def.a, k.def.b, 60, () => { C.room({ path: k, a, b, kind: 'mine', pad: 1.8, h: 8.6, portal: false, ribs: false, ...o }); const q = []; for (let s = a * k.len + 6; s < b * k.len; s += st) for (const sd of [-1, 1]) if ((s / st | 0) % 2 === (sd > 0 ? 1 : 0) || i !== 0) q.push({ s, m: C.frame(s, sd * (k.hw + 2), (s / st | 0) % 3 ? -.3 : 4.5, { path: k, rz: (s / st | 0) % 3 ? 0 : sd * 1.4, sc: .4 + .24 * Z(s | 0), ry: s }) }); const q2 = q.filter(e => !suPista(posOf(e))); gems(q2, 'gemme', tn, { far: 220 }); C.pool(q2.map(e => ({ s: e.s, x: 0, r: 5, c: tn[0] })), .1, k); }); };
      const fuoriDuomo = (k, r) => { let i = 0; while (i < k.N && Math.hypot(k.P[i].x, k.P[i].z) < r) i++; return i * k.ds / k.len; }, dentroDuomo = (k, r) => { let i = k.N - 1; while (i > 0 && Math.hypot(k.P[i].x, k.P[i].z) < r) i--; return i * k.ds / k.len; };
      galK(0, 0, 1, { col: 0x3f5a58, col2: 0x2c3a4c, floor: 0x24323a, ribs: { step: 14, geo: telaio } }, [0x4affb0, 0x35d8ff]);
      galK(3, 0, dentroDuomo(K[3], 134), { kind: 'cave', h: 9, col: 0x3a5a5e, col2: 0x2a3658, floor: 0x203038, pad: 2 }, [0x4affe0, 0x8a6aff], 9);
      galK(2, fuoriDuomo(K[2], 130), 1, { kind: 'cave', h: 9, col: 0x5a3c72, col2: 0x3a2a60, floor: 0x2a1c3c, pad: 2 }, [0xb06aff, 0xff5ac8], 9);
      yield;
      /* 6. nodo degli scambi: solo rail su un abisso blu */
      C.section('nodo', u.nodo - .3, u.nodo2 + .3, 100, () => {
        C.room({ a: u.nodo - .05, b: u.nodo2 - .2, kind: 'cave', pad: 14, h: 32, step: 9, floor: false, portal: false, profile: pieno(1, 60), colAt: k => k > .72 ? 0x1c2458 : k > .55 || k < .15 ? 0x34407a : 0x3a3466 });
        tappo(S(u.nodo2 - .2), 44, 44, 78, 13.5, 13.5, 0x34407a); tappo(S(u.nodo - .05), 44, 44, 78, 11, 11, 0x34407a);
        /* tralicci sotto i rail, binari di servizio e carrelli che corrono accanto */
        const net = C.track.nets[0], P2 = []; for (const r of net.rails.slice(0, 3)) for (let s = 26; s < r.len - 20; s += 38) { const ms = r.mainS(s); P2.push({ m: C.frame(ms, r.lxAt(ms), r.hAt(ms) - .4, { up: 1 }) }); } ei('trestle', { h: 46 }, P2.map(q => ({ m: q.m.clone().scale(new V3(.42, 1, .8)) })), { name: 'tralicci', pass: true });
        const bin = [[-23, 5], [24, -5]], g = G(); for (const [x, h] of bin) for (const e of [-.9, .9]) g.add(C.sweep(Array.from({ length: 26 }, (_, i) => C.pos(lerp(S(u.nodo), S(u.nodo2 - .3), i / 25), x + e, h).toArray()), .14, 4), 0x9aa0c0); for (let s = S(u.nodo) + 2; s < S(u.nodo2 - .3); s += 5) for (const [x, h] of bin) { const a = C.pos(s, x - 1.4, h - .2), b = C.pos(s, x + 1.4, h - .2); beam(g, a.toArray(), b.toArray(), .3, W2); } C.one(g, { name: 'binari', pass: true });
        const a0 = S(u.nodo), Ln = S(u.nodo2 - .3) - a0; C.move({ geo: carico(), n: 6, name: 'carrelli lontani', pass: true, far: 300, at(i, t, o) { const d = i % 2, k = ((t * (d ? 21 : 26) + i * 57) % Ln); o.s = a0 + (d ? Ln - k : k); o.x = bin[d][0]; o.h = bin[d][1]; o.ry = d ? 0 : PI; } });
        gems(C.along(u.nodo, u.nodo2 - .3, 11, { x: j => 13.6, h: j => [-8, 6, -14, 12, -3][j % 5], rz: (j, sd) => sd * 1.2, ry: 0, rad: 0, sc: j => 1.7 + .5 * (j % 3) }), 'gemme', [0x35b8ff, 0x5a7aff, 0x8a6aff, 0x4affe0]); gems(C.along(u.nodo + .1, u.nodo2 - .3, 17, { x: -9, h: 30, rx: PI, side: 'alt', rad: 0, sc: 2 }), 'gemme in alto', [0x35b8ff, 0xff5ac8]);
        CI(lib('stalactite', { h: 11, r: 2, c: 0x3a4070 }), C.along(u.nodo + .05, u.nodo2 - .3, 14, { x: j => -2 - (j % 3) * 4, h: 30, side: 'alt', rad: 0, sc: j => .8 + .3 * (j % 3) }), { mat: 'rock', name: 'stalattiti' });
        C.fall([[u.nodo + 1.1, 25], [u.nodo + 2.2, -26], [u.nodo + 2.9, 25]].map(([q, x]) => { const P = C.pos(S(q), x, 24); M.at(S(q), F); return { x: P.x, y: P.y, z: P.z, w: 7, h: 74, ry: Math.atan2(F.r.x, F.r.z) + (x > 0 ? PI : 0) }; }), { c: 0xd8f4ff, c2: 0x2a6ac0, v: 1.1, pass: true });
        C.beam(Array.from({ length: 5 }, (_, i) => ({ p: C.pos(S(u.nodo + .4 + i * .75), i % 2 ? 9 : -9, 30), h: 74, r: 8, c: 0x4a7aff })), .22);
        LIFE.school(C, 'bat', { at: C.pos(S(u.nodo + 1.6), 0, 17), n: 14, r: 16, h: 9, v: .5, sc: 1.2 }).userData.pass = 1;
        /* vena d'oro: la linea alta che conosce chi ha visto brillare il soffitto */
        C.glow([{ p: C.pos(S(u.nodo + 1.5), 6, 11.5), r: 3, c: 0xffe070 }], .6);
      });
      yield;
      /* 7-8. il duomo del Cuore, con il lago di magma sul fondo */
      const buco = v => { for (const pa of [M, K[2], K[3]]) for (let i = 0; i < pa.N; i += 2) { const q = pa.P[i]; if (Math.abs(q.x - v.x) + Math.abs(q.z - v.z) > 40 || Math.abs(q.y - v.y) > 24) continue; const dx = v.x - q.x, dy = v.y - q.y, dz = v.z - q.z, l = dx * pa.R[i].x + dy * pa.R[i].y + dz * pa.R[i].z, h = dx * pa.U[i].x + dy * pa.U[i].y + dz * pa.U[i].z, f = dx * pa.T[i].x + dy * pa.T[i].y + dz * pa.T[i].z; if (Math.abs(f) < 6 && Math.abs(l) < pa.hwAt(i * pa.ds) + 4.5 && h > -4 && h < 11.5) return true; } return false; };
      C.section('tunnel', u.nodo2 - .4, u.cuore + .1, 45, () => { C.room({ a: u.nodo2 - .2, b: u.cuore - .32, kind: 'cave', pad: 4, h: 14, col: 0x4a3a78, col2: 0x342a60, floor: 0x2a2248, portal: 'b' }); gems(C.along(u.nodo2 - .1, u.cuore - .4, 9, { x: 3, h: -.4, ry: j => j, sc: j => .7 + .25 * (j % 3), rad: 0 }), 'gemme', [0x35d8ff, 0xff5ac8]); });
      C.section('duomo', u.nodo2 - .1, u.fiume + .8, 150, () => {
        const nA = 84, nH = 15, V = [], g = G(), at = (i, j) => V[j * nA + (i % nA)], CR = [0xa8432c, 0x8a3a3c, 0x643458, 0x4a3070, 0x3a2c78, 0x2c2668];
        for (let j = 0; j <= nH; j++) for (let i = 0; i < nA; i++) { const a = i / nA * PI * 2, e = -.06 + j / nH * 1.6, w = 1 + .17 * C.noise(cos(a) * 5 + 9, sin(a) * 5 + j * .55 + 9) + .05 * Z(i * 3 + j * 11), R = 126 * w * Math.pow(Math.max(0, cos(Math.max(0, e))), .62); V.push(new V3(cos(a) * R, -118 + sin(Math.min(H2, e)) * 104 * (1 + .1 * Z(i + j * 7)), sin(a) * R)); }
        const A = new V3(), B = new V3(), nn = new V3(), mid = new V3(), tri = (a, b, c, k) => { mid.copy(a).add(b).add(c).divideScalar(3); if (buco(mid)) return; A.subVectors(b, a); B.subVectors(c, a); nn.crossVectors(A, B).normalize(); if (nn.dot(new V3(-mid.x, -60 - mid.y, -mid.z)) < 0) nn.negate(); const cc = col(CR[clamp(Math.floor((mid.y + 118) / 15 + (Z(k) - .5) * .9), 0, 5)]), n = g.p.length / 3; for (const q of [a, b, c]) { g.p.push(q.x, q.y, q.z); g.n.push(nn.x, nn.y, nn.z); g.c.push(cc.r, cc.g, cc.b); g.g.push(0); g.b.push(0, 0, 0, 0); } g.i.push(n, n + 1, n + 2); };
        for (let j = 0; j < nH; j++) for (let i = 0; i < nA; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1), k = i * 31 + j * 17; tri(a, b, c, k); tri(b, d, c, k + 1); } C.one(g, { mat: 'rock', name: 'duomo' });
        /* il Cuore: stesso cristallo della vetta */
        CI(E('crystal', { v: 1, lod: 0, ...BI }).geo, [C.q(0, -126, 0, [22, 25, 22], 2.6, 0x1c8fe8)], { mat: cuoreM, name: 'Cuore', far: 700, cell: 2000 }); CI(GEM[1], [[24, .3, 7, 0xff4ab8], [22, 2.4, 6, 0x8a5aff], [25, 4.2, 6.5, 0xff4ab8], [21, 5.4, 5, 0x3cf0c0]].map(([r, a, k, c]) => C.q(cos(a) * r, -120, sin(a) * r, k, -a + H2, c, .3)), { mat: gemM, name: 'Cuore', far: 700, cell: 2000 });
        /* archi di cristallo: due lame che si incrociano sopra la strada */
        const AR = []; for (const [k, h, c1, c2] of [[u.cuore + .95, 0, 0x35d0ff, 0xff50c0], [u.sp1 + .25, 0, 0x8a62ff, 0x3cf0a0], [u.sp2 + .15, 0, 0xffa82a, 0xff50c0], [u.sp3 - .3, 0, 0x35d0ff, 0x8a62ff], [u.lago - .1, -3, 0xffa82a, 0xff50c0], [u.lago2 + .95, -3, 0xff50c0, 0x8a62ff]]) { const s = S(k), w = M.hwAt(s) + 10.5; for (const sd of [-1, 1]) AR.push({ m: C.frame(s + sd * 1.6, sd * w, h - 1.6, { rz: sd * .56, sc: [2.7, w * 1.8 / 5.2, 2.7] }), c: col(sd > 0 ? c1 : c2) }); } CI(GEM[0], AR, { mat: gemM, name: 'archi di cristallo', far: 420, cell: 2000 });
        C.glow([{ p: [0, -72, 0], r: 74, c: 0x2f8ae0 }, { p: [0, -110, 0], r: 60, c: 0xff5a90 }], .42);
        /* cengia che regge la chiocciola: roccia sotto, parete verso l'esterno */
        strip(u.cuore - .42, u.riva + .35, 7, (hw, s) => { const e = smooth(clamp((S(u.riva + .35) - s) / 60, 0, 1)), k = Z(s | 0) * 1.4; return [[hw + 1.2, -.35, 0x5a4890], [hw + .4, -3.6 * e - .4 - k * .5, 0x4a3a7c], [hw * .3, -9 * e - .6 - k, 0x6a3a58], [-hw * .5, -12 * e - .7, 0x8a3e40], [-hw - 5, -9 * e - .6 + k, 0x8a3e40], [-hw - 8 - k * 2, -1.5, 0x4a3a7c], [-hw - 4.5 - k, 2.2 * e + .2, 0x5a4890], [-hw - 1.2, -.35, 0x5a4890]]; }, { name: 'cengia', mat: { pat: 'rock' } });
        /* gemme lungo la cengia, colonne di basalto nel lago, gemme alla parete */
        gems(C.along(u.cuore - .3, u.riva - .1, 13, { x: j => 3.2 + (j % 3), h: .4, side: -1, ry: j => j * 2, rad: 1, sc: j => 1 + .5 * (j % 4) }), 'gemme'); gems(C.along(u.cuore, u.riva - .4, 24, { x: 1.4, h: -.6, side: 1, rz: -.5, ry: 0, rad: 0, sc: .9 }).filter(q => !(q.s > S(u.sp1 - .9) && q.s < S(u.sp1 + .7)) && !(q.s > S(u.sp3 - .6) && q.s < S(u.sp3 + .6)) && K[1].P.every(v => v.distanceToSquared(posOf(q)) > 90)), 'gemme', [0x35d8ff, 0x8a6aff]);
        const pw = []; for (let i = 0; i < 30; i++) { const v = V[(2 + (i * 5) % 8) * nA + (i * 29) % nA], w = v.clone().add(new V3(0, 60, 0)).normalize(); if (buco(v)) continue; const m = new THREE.Matrix4().compose(v, new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(-w.x, .25 - w.y * .5, -w.z).normalize()), new V3(1, 1, 1).multiplyScalar(2.4 + 2.6 * Z(i * 3))); pw.push({ m }); } gems(pw, 'gemme giganti', TINT, { far: 500 });
        const bas = G(); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 1.6 + .25 * i : 0; bas.add(gC(1.15, 1.2, 9 - i * .7, 6), i % 2 ? 0x4a3040 : 0x5c3a48, { t: [cos(a) * r, 4.5 - i * .35 - 3, sin(a) * r] }).add(gC(1.0, 1.0, .12, 6), 0x8a5a58, { t: [cos(a) * r, 6.05 - i * .7, sin(a) * r] }); } CI(bas, C.scatter({ n: 20, a: u.riva, b: u.fiume, r: [5, 60], rad: 4, h: 7, y: -116, gap: 13, sc: [.7, 1.5] }).filter(q => Math.hypot(q.x, q.z) < 116 && Math.hypot(q.x, q.z) > 30), { name: 'basalti', cell: 900 });
        const L = C.water({ x: 0, z: 0, r: 134, y: -113 }); L.material = lavaMat; L.name = 'lago';
        /* colate dalle pareti */
        const cf = []; for (const [a, y, w] of [[10, -52, 13], [52, -60, 9], [88, -48, 15], [225, -56, 11], [262, -46, 14], [310, -58, 10]]) { const R = 119, x = cos(a * PI / 180) * R, z = sin(a * PI / 180) * R; cf.push(fallQ(x, y, z, w, 113 + y + 2, Math.atan2(-x, -z))); } lavaFalls(cf); C.glow(cf.map(q => ({ p: [q.x * .94, -106, q.z * .94], r: 22, c: 0xff6a20 })), .55);
        /* denti con colate nel lago: uno nasconde il passaggio */
        const s2 = K[2].s0, dn = G().add(C.facet(new THREE.CylinderGeometry(2.2, 3.4, 17, 7)), 0x5c3444, { t: [0, 5, 0] }); const mz = G().add(C.facet(new THREE.BoxGeometry(6, 3.2, 17, 2, 1, 5)), 0x6a3c48).add(C.facet(new THREE.BoxGeometry(4.4, 2.4, 14, 1, 1, 4)), 0x4a2c3c, { t: [.6, 2.4, 0] }); C._dente = (s, sd, off, len) => { CI(mz, [{ m: C.frame(s + len / 2, sd * (M.hwAt(s) + off + .8), 11.6, { up: 1, ry: sd > 0 ? 0 : PI, sc: [1, 1, (len + 5) / 17] }) }], { mat: 'rock', name: 'mensola', pass: true, cell: 900 }); CI(dn, [s - 3.4, s + len + 3.4].map(q => ({ m: C.frame(q, sd * (M.hwAt(q) + off + 2.2), -3, { up: 1 }) })), { mat: 'rock', name: 'mensola', pass: true, cell: 900 }); };
        for (const [k, sd, len] of [[u.riva + .72, 1, 15], [u.lago + .35, -1, 17], [u.lago2 + 1.2, -1, 16]]) { const s = S(k); C.curtain({ sa: s, sb: s + len, side: sd, x: 2, h: 11, type: 'waterfall', c: 0xffe070, c2: 0xf04808 }); C._dente(s, sd, 1.6, len); }
        /* ponte di cristallo: piloni di gemma */
        const kp = K[1], pl = []; for (let s = 46; s < kp.len - 40; s += 14) { kp.at(s, F); pl.push(C.q(F.p.x, -114, F.p.z, [1.5, (F.p.y + 112.4) / 4.6, 1.5], s, s % 28 ? 0x4fdcff : 0xc06aff)); } CI(GEM[1], pl, { mat: gemM, name: 'piloni', far: 400, pass: true });
        LIFE.school(C, 'bat', { at: [0, -60, 0], n: 18, r: 52, h: 18, v: .3, sc: 1.6 }).userData.pass = 1;
        C.beam([{ p: [0, -14, 0], h: 96, r: 42, c: 0x3a90ff }], .16);
      });
      yield;
      /* fiume di magma e bocca del duomo */
      C.section('fiume', u.fiume - .3, u.secco + .3, 170, () => {
        C.room({ a: u.fiume + .06, b: u.secco - .1, kind: 'cave', pad: 6, h: 19, col: 0x7a3a3a, col2: 0x4a2a44, floor: false, portal: 'a' }); const q = C.water({ a: u.fiume - .1, b: u.secco - .22, w: 10, amp: 1 }); q.material = lavaMat; q.name = 'magma';
        gems(C.along(u.fiume + .2, u.secco - .1, 13, { x: 4.4, h: j => 2 + (j % 3) * 2.4, rz: (j, sd) => sd * .9, rad: 0, sc: j => .8 + .3 * (j % 3) }), 'gemme', [0xffb43a, 0xff5a7a]);
        const f = []; for (const [k, sd] of [[u.fiume + .45, 1], [u.fiume + .9, -1], [u.fiume + 1.35, 1]]) { const s = S(k), P = C.pos(s, sd * (M.hwAt(s) + 4.6), 13); M.at(s, F); f.push(fallQ(P.x, P.y, P.z, 7, 14, Math.atan2(-sd * F.r.x, -sd * F.r.z))); } lavaFalls(f); C.glow(f.map(q => ({ p: [q.x, q.y - 11, q.z], r: 11, c: 0xff6a20 })), .6);
        CI(lib('stalactite', { h: 6, r: 1.2, c: 0x5a3040 }), C.along(u.fiume + .15, u.secco - .1, 9, { x: j => -1 - (j % 4) * 3, h: 17.5, side: 'alt', rad: 0 }), { mat: 'rock', name: 'stalattiti' });
      });
      /* 9. fonderia */
      const HM = [u.fond + .55, u.fond + 1.05, u.fond + 1.55].map(S), HX = [-1, 1, -1];
      C.section('fonderia', u.secco - .3, u.geyser + .2, 170, () => {
        C.room({ a: u.secco - .1, b: u.geyser - .1, kind: 'barrel', pad: 5, h: 19, col: 0x7a3c38, col2: 0x4a2c3c, floor: 0x33262c, portal: 'a', ribs: { step: 17, geo: lib('rib', { w: 13, h: 18.2, t: 1, d: 1.6, c: 0x3a3440, c2: 0xff7a2e }), mat: null } });
        /* forni accesi, tubi, ingranaggi, crogioli che versano */
        const forno = G().add(gB(6.4, 8, 3.6), 0x5a3436, { t: [0, 4, 0] }).add(gB(7, 1, 4.2), 0x3a2a34, { t: [0, 8.2, 0] }).add(C.plate([[-1.8, 0], [1.8, 0], [1.8, 2.2], [1, 3.4], [-1, 3.4], [-1.8, 2.2]], .3), 0xff8a2a, { t: [0, .6, 1.75], glow: 1.7 }).add(C.plate([[-1.1, 0], [1.1, 0], [1.1, 1.4], [.5, 2.2], [-.5, 2.2], [-1.1, 1.4]], .3), 0xffe890, { t: [0, .6, 1.85], glow: 1.8 }).add(gC(1, 1.3, 10, 8), 0x3a2a34, { t: [1.6, 13, -.4] }); for (let i = 0; i < 5; i++) forno.add(gB(.28, 3.6, .3), IR2, { t: [(i - 2) * .8, 2.2, 2.1] });
        const FO = C.along(u.secco + .15, u.geyser - .4, 26, { x: 3.4, h: -.4, side: 'alt', face: 'road', rad: 0 }).filter(q => q.sd < 0 || q.s < K[2].s1 - 60); CI(forno, FO, { name: 'forni' }); C.glow(FO.map(q => ({ p: new V3(0, 2.6, 2.6).applyMatrix4(q.m), r: 8, c: 0xff7a20 })), .6); C.pool(FO.map(q => ({ s: q.s, x: q.sd * M.hwAt(q.s) * .6, r: 8, c: 0xff6a18 })), .5);
        const ing = (r, sp) => { const g = G(), n = Math.round(r * 5), A = { an: 'spinz', pv: [0, 0, 0], sp }; g.add(gT(r * .82, r * .16, 6, 24), 0x8a6a3a, { ...A }).add(gC(r * .24, r * .24, .9, 10), IR2, { r: [H2, 0, 0], ...A }); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; g.add(gB(r * .16, r * .26, .7), 0xa8803e, { r: [0, 0, a], t: [-sin(a) * r, cos(a) * r, 0], ...A }); } for (let i = 0; i < 3; i++) g.add(gB(r * .16, r * 1.6, .5), 0x6a5030, { r: [0, 0, i * PI / 3], ...A }); return g; };
        for (const [r, sp, off, h] of [[3.4, .12, 0, 10.6], [2.1, -.2, 5.4, 13]]) CI(ing(r, sp), C.along(u.secco + .4, u.geyser - .3, 34, { x: 3.9, h, off: 13 + off, side: 'alt', face: 'road', rad: 0 }), { mat: { anim: 'parts', sync: 1 }, name: 'ingranaggi' });
        const crog = G().add(C.lathe([[0, -1.6], [1.4, -1.5], [2, .2], [2.2, 1.6], [1.9, 1.6], [1.7, .9], [0, .9]], 14), 0x4a3c44).add(gC(1.7, 1.7, .1, 14), 0xffc040, { t: [0, 1.1, 0], glow: 1.7 }).add(gT(2.1, .18, 5, 16), IR, { r: [H2, 0, 0], t: [0, 1.5, 0] }).add(gB(.18, 8, .18), IR2, { t: [2, 5.4, 0] }).add(gB(.18, 8, .18), IR2, { t: [-2, 5.4, 0] }), sf = S(u.secco + .4), lf = S(u.geyser - .5) - sf; C.move({ geo: crog, n: 5, name: 'crogioli', pass: true, far: 240, at(i, t, o) { o.s = sf + ((t * 9 + i * lf / 5) % lf); o.x = 0; o.h = 12.2; o.rz = sin(t * 1.3 + i) * .06; } });
        strip(u.secco + .4, u.geyser - .5, 6, () => [[-.35, 18, IR2], [.35, 18, IR2], [.35, 17.2, GOLD, .5], [-.35, 17.2, IR2]], { name: 'monorotaia', mat: null, pass: true });
        /* magli: spalle fisse */
        const sp = G().add(gB(9, 2.6, 5), IR2, { t: [0, 16.6, 0] }).add(gB(9.4, .4, 5.4), 0xff7a2e, { t: [0, 15.2, 0], glow: 1 }).add(gC(1.5, 1.5, 3, 12), 0x8a6a3a, { t: [0, 14.4, 0] }); for (const x of [-1, 1]) sp.add(gC(.7, .7, 5, 10), IR, { t: [x * 3.4, 18, 0] });
CI(sp, HM.map((s, i) => ({ m: C.frame(s, HX[i] * M.hwAt(s) * .5, 0) })), { name: 'presse', pass: true }); C.pool(HM.map((s, i) => ({ s, x: HX[i] * M.hwAt(s) * .5, r: 4.4, c: 0xff5a20 })), .7);
      });
      yield;
      /* 10. la canna del geyser */
      C.section('canna', u.geyser - .3, u.fuori + .2, 150, () => {
        C.room({ a: u.geyser - .1, b: u.fuori - .5, kind: 'cave', pad: 5, h: 25, step: 6, floor: false, portal: false, profile: pieno(1, 9), colAt: (k, s) => { const e = (s - S(u.geyser)) / (S(u.fuori) - S(u.geyser)); return [0x7a3a3a, 0x8a4e46, 0xa8644a, 0xd08a5a][clamp(Math.floor(e * 4 + k), 0, 3)]; } });
        gems(Array.from({ length: 16 }, (_, i) => { const s = lerp(S(u.geyser), S(u.fuori - .6), i / 16), e = i * 2.4, x = cos(e) * 20.5, y = 8 + sin(e) * 17.6; return { m: C.frame(s, x, y, { rz: Math.atan2(-x, y - 8) + PI, sc: 1 + .7 * Z(i) }) }; }), 'gemme', [0x4fdcff, 0xffb43a, 0xff5ac8]); sleeve(u.geyser - .25, u.geyser + .75, 14, 6, steamMat, 'vapore');
      });
      yield;

      /* ================= ATTORI ================= */
      const mt = C.def.mech, ln = mt.linee = [[u.gal - .1, u.assi - .15], [u.cuore + .25, u.riva - .35]].map(([a, b]) => { const A = S(a), B = S(b), T = (B - A) / VC + 1.6, n = Math.max(1, Math.round(T / 4.2)); return { a: A, b: B, T: T, n }; }); mt.S = S; mt.M = M; mt.geyser = [S(u.geyser - .1), S(u.cima - .2)];
      const EL = ln.flatMap((l, k) => Array.from({ length: l.n }, (_, i) => [l, i])); mt.EL = EL;
      C.actor({ name: 'espresso', geo: espresso(), n: EL.length, r: 2, hgt: 2, hit: 'none', tell: false, far: 320, at(i, t, o) { const [l, j] = EL[i], s = posC(l, j, t); o.s = clamp(s, l.a, l.b); o.x = corsia(M, o.s); o.ry = PI; const e = Math.min(1, (s - l.a) / 12, (l.b - s) / 12); o.sc = Math.max(.01, e); o.on = e > .02; } });
      const ra = S(u.torn - .5), rb = S(u.gal2 - .2), rl = rb - ra; C.actor({ name: 'carico', geo: carico(), n: 3, r: 1.9, hgt: 3, hit: 'bounce', sound: 'bonk', tell: { k: 'lane', c: 0xff5a3a, r: 2.2, len: 9 }, far: 260, at(i, t, o) { const k = (t * 15 + i * rl / 3) % rl; o.s = rb - k; o.x = M.hwAt(o.s) * .43; const e = Math.min(1, k / 10, (rl - k) / 10); o.sc = Math.max(.01, e); o.on = e > .05; } });
      C.section('binario', u.cuore, u.riva, 260, () => {
      strip(u.cuore + .2, u.riva - .3, 5, hw => { const x = -hw * .43; return [[x - 1.42, .16, 0xb8c0dc], [x - 1.14, .16, 0xf0f6ff, .3], [x - 1.14, .02, 0x6a7090]]; }, { name: 'binario', mat: null, pass: true }); strip(u.cuore + .2, u.riva - .3, 5, hw => { const x = -hw * .43; return [[x + 1.14, .16, 0xf0f6ff, .3], [x + 1.42, .16, 0xb8c0dc], [x + 1.42, .02, 0x6a7090]]; }, { name: 'binario', mat: null, pass: true }); });
      /* talpe che spuntano a ritmo nella sala d'arrivo e sulla piazza */
      const talpe = (nome, a, b2, Q) => C.section(nome, a, b2, 200, () => { const TP = Q.map(q => [S(q[0]), q[1], q[2]]), cy = (t, i) => ((t + TP[i][2]) % 3.9) / 3.9; LIFE.move(C, 'mole', { n: TP.length, lod: 1, pass: true, far: 260, at(i, t, o) { const k = cy(t, i); o.s = TP[i][0]; o.x = TP[i][1]; o.ry = sin(t * 1.3 + i) * .3; o.sc = 1.15; if (k > .12 && k < .3) { o.st = 1; o.k = (k - .12) / .18; } else if (k >= .3 && k < .85) { o.st = 2; o.k = (k - .3) / .55; } } });
        C.actor({ name: 'talpa', geo: G().add(gB(.1, .1, .1), 0x6a4a3a), n: TP.length, r: 1.5, hgt: 2.6, hit: 'bounce', sound: 'bounce', tell: { k: 'ring', c: 0xffc24a, r: 2.6 }, at(i, t, o) { const k = cy(t, i); o.s = TP[i][0]; o.x = TP[i][1]; o.h = k > .34 && k < .8 ? 0 : -3; o.tell = k > .1 && k < .82 ? 1 : 0; } }); });
      talpe('talpe', u.sala, u.gal, [[u.sala + .34, -6, 0], [u.sala + .58, 5, 1.3], [u.sala + .85, -2, 2.6]]); talpe('talpe2', u.piazza, u.ciglio, [[u.piazza + .15, 7, .6], [u.piazza + .4, -7, 2]]);
      /* magli della fonderia */
      const mg = G().add(gC(.8, .8, 9, 10), 0xb8bccc, { t: [0, 7, 0] }).add(gB(5.6, 2.8, 3.2), 0x4a4452, { t: [0, 1.5, 0] }).add(gB(5.9, .5, 3.5), 0xff7a2e, { t: [0, .3, 0], glow: 1.3 }).add(gB(5.8, .4, 3.4), GOLD, { t: [0, 2.7, 0], glow: .3 });
      C.actor({ name: 'maglio', geo: mg, n: 3, r: 2.7, hgt: 3.4, hit: 'spin', sound: 'crush', tell: { k: 'shadow', c: 0xff4a20, r: 3.6 }, at(i, t, o) { const k = ((t + i * .85) % 2.6) / 2.6; o.s = HM[i]; o.x = HX[i] * M.hwAt(HM[i]) * .5; o.h = k < .55 ? 7.5 * smooth(clamp(k / .4, 0, 1)) : k < .64 ? 7.5 * (1 - ((k - .55) / .09) ** 2) : 0; o.tell = k > .3 && k < .7 ? 1 : .35; } });
      /* bolle di magma: danno il salto. All'ultimo giro il lago erutta e ce ne sono altre */
      const bol = (() => { const g = G(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; g.add(gK(.9 - .06 * i, 5 + (i % 3) * 1.6, 6), i % 2 ? 0xff8a20 : 0xffc840, { t: [cos(a) * .9, 2.4, sin(a) * .9], glow: 1.2 }); } return g.add(gS(1.9, 12, 7), 0xffe890, { s: [1, .7, 1], t: [0, .3, 0], glow: 1.4 }); })();
      const BL = [[u.riva + .62, 5, 0], [u.lago + .6, -6, 1.1], [u.lago2 + .7, 4, 2.2], [u.fiume + .4, -3, .5]].map(q => [S(q[0]), q[1], q[2]]), getto = (t, f) => { const k = ((t + f) % 3.4) / 3.4; return k < .35 ? 0 : k < .5 ? smooth((k - .35) / .15) : k < .8 ? 1 : 1 - smooth((k - .8) / .2); };
      C.actor({ name: 'bolla', geo: bol, n: BL.length, r: 2.5, hgt: 5, hit: 'launch', vy: 15, sound: 'geyser', tell: { k: 'ring', c: 0xffe070, r: 3.4 }, at(i, t, o) { const e = getto(t, BL[i][2]); o.s = BL[i][0]; o.x = BL[i][1]; o.h = -5.4 + 5.6 * e; o.tell = 1; } });
      mt.er = [[u.riva + 1.05, -4, 0], [u.lago + .2, 4, .4], [u.lago2 + .25, 0, .8], [u.fiume + .9, 3, 1.2]].map(q => [S(q[0]), q[1], q[2]]); mt.getto = getto;
      const er = C.move({ geo: bol, n: mt.er.length, name: 'eruzione', pass: true, far: 340, at(i, t, o) { o.s = mt.er[i][0]; o.x = mt.er[i][1]; o.h = -8 + 8.6 * getto(t, mt.er[i][2]); o.sc = 1.35; o.on = uE.value > .5; } });
      /* note dei cristalli */
      mt.note = []; for (const [a, b] of [[u.nodo + .1, u.nodo2], [u.cuore, u.riva]]) for (let s = S(a); s < S(b); s += 34) mt.note.push(s);
      /* ogni fotogramma: i cristalli sanno dov'è chi corre, il semaforo segue lo scambio */
      const giu = C.world.group.children.filter(m => m.isMesh && m.userData.road && m.geometry && (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere.center.y < -20 && m.geometry.boundingSphere.radius < 400)); const fA = S(u.fuori), fB = S(u.bocca + .3);
      C.onUpdate((now, dt, cam, time, f) => { if (f && f.path) { const ms = f.path === M ? f.s : f.path.s0 + 1; if (ms > fA || ms < fB) for (const m of giu) m.visible = false; f.path.at(f.s, F); uP.value.copy(F.p); if (f.path !== M && F.p.y < -15) fuoriG.visible = false; uE.value = f.lap >= 2 ? 1 : 0; const on = K[0].open(f.lap || 0, M.clock.now); for (const m of verdi) if (!on) m.visible = false; for (const m of rossi) if (on) m.visible = false; } });
    }
  });
}
