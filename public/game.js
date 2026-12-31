/* Scia: gara, fisica, IA, camera, comandi e interfaccia. Three.js puro, nessun motore. */
{
  const $ = i => document.getElementById(i), G = 27, BASE = 62, LAPS = 3, N = 8;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('scia.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('scia.' + k, JSON.stringify(v)); } catch { } } };
  const DIFF = [{ n: 'Facile', k: .9, b: .25 }, { n: 'Normale', k: .965, b: .55 }, { n: 'Folle', k: 1.015, b: 1 }];
  const sel = { rider: clamp(store.get('rider', 0) | 0, 0, 7), track: clamp(store.get('track', 0) | 0, 0, TRACKS.length - 1), diff: clamp(store.get('diff', 1) | 0, 0, 2) };
  const ITEMS = { impulso: 'Impulso', scudo: 'Scudo', mina: 'Mina', nova: 'Nova', emp: 'Scossa' };
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* aggancio online: net.js riempie questi campi. r.rem = rider guidato da un altro telefono */
  const net = { on: false, ev() { }, begin: null, frame() { }, drive() { }, back() { } };

  /* ---------- renderer ---------- */
  const canvas = $('c'), touch = matchMedia('(pointer:coarse)').matches;
  let dpr = Math.min(devicePixelRatio || 1, touch ? 1.75 : 2), dprMax = dpr;
  const ren = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, .3, 2600);
  const resize = () => { const w = innerWidth, h = innerHeight; ren.setPixelRatio(dpr); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); FX.resize(w, h, dpr); };
  FX.init({ ren, scene, cam }); addEventListener('resize', resize); resize();

  /* ---------- effetti: particelle, scie, ombre, oggetti ---------- */
  const fx = FX.parts;
  const TR = 26, trails = (() => {
    const n = N * TR * 2, pos = new Float32Array(n * 3), col = new Float32Array(n * 4), idx = []; for (let r = 0; r < N; r++) for (let i = 0; i < TR - 1; i++) { const a = (r * TR + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('col', new THREE.BufferAttribute(col, 4)); g.setAttribute('e', new THREE.BufferAttribute(new Float32Array(n).map((_, i) => i % 2 ? 1 : -1), 1)); g.setIndex(idx);
    const m = new THREE.Mesh(g, FX.trailMat()); m.frustumCulled = false; m.renderOrder = 3; scene.add(m);
    return { pos, col, g, m };
  })();
  const im = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const shadows = FX.shadowMesh(N);
  const bodyMat = glowPatch(new THREE.MeshLambertMaterial({ vertexColors: true }));
  /* cubi: vetro iridescente smussato con cornice luminosa, dentro la saetta sempre girata verso chi guarda */
  const boxG = new THREE.BoxGeometry(1.9, 1.9, 1.9, 4, 4, 4); { const P = boxG.attributes.position, Q = boxG.attributes.normal, a = new V3(), b = new V3(); for (let i = 0; i < P.count; i++) { a.fromBufferAttribute(P, i); b.copy(a).clampScalar(-.62, .62); a.sub(b).normalize(); Q.setXYZ(i, a.x, a.y, a.z); b.addScaledVector(a, .33); P.setXYZ(i, b.x, b.y, b.z); } }
  const boltTex = canvasTex(128, 128, g => { g.translate(64, 64); const p = k => { g.beginPath(); [[14, -54], [-34, 8], [-6, 8], [-16, 54], [34, -12], [6, -12]].forEach(([x, y], i) => i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k)); g.closePath(); }; g.lineJoin = 'round'; p(.86); g.lineWidth = 20; g.strokeStyle = '#1b1233'; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#ffd21f'; g.fill(); });
  const icons = im(new THREE.PlaneGeometry(1.35, 1.35), FX.iconMat(boltTex), 60), boxes = im(boxG, FX.glassMat(), 60), orbs = im(new Geo().add(new THREE.OctahedronGeometry(.42), 0x2ff0c8, { s: [.85, 1.35, .85] }).build(), FX.gemMat(), 260); icons.renderOrder = 2; boxes.renderOrder = 2.5;
  const mineG = new Geo(); mineG.add(new THREE.SphereGeometry(.7, 12, 9), 0x2a2430).add(new THREE.TorusGeometry(.75, .12, 6, 18), 0xff2f4f, { glow: 1.2, r: [1.57, 0, 0] }); for (let i = 0; i < 6; i++) { const a = i * 1.047; mineG.add(new THREE.ConeGeometry(.16, .5, 5), 0xff2f4f, { glow: .5, r: [0, 0, a], t: [-Math.sin(a) * .85, Math.cos(a) * .85, 0] }); }
  const mines = im(mineG.build(), bodyMat, 24), shots = im(new Geo().add(new THREE.SphereGeometry(.55, 12, 9), 0x6ff5ff, { glow: 1 }).add(new THREE.TorusGeometry(.95, .1, 6, 20), 0xffffff, { glow: 1 }).build(), bodyMat, 12);
  const shields = im(new THREE.IcosahedronGeometry(1.6, 4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying float f;void main(){vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);f=1.-abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float f;void main(){gl_FragColor=vec4(mix(vec3(.05,.95,.62),vec3(1.),f*f*f)*1.15,.07+pow(f,2.4)*.85);\n#include <colorspace_fragment>\n}' }), N);
  scene.add(cam);

  /* ---------- stato ---------- */
  let track, world, riders = [], me, st = 'menu', time = 0, now = 0, cd = 0, cdN = 9, boxL = [], orbL = [], mineL = [], shotL = [], shake = 0, flash = 0, orbit = 0, results = null, tipQ = [], place = 1;
  const F = newFrame(), F2 = newFrame(), F3 = newFrame(), mat = new THREE.Matrix4(), v1 = new V3(), v2 = new V3(), q1 = new THREE.Quaternion(), camP = new V3(), camL = new V3(), camU = new V3(0, 1, 0), O0 = new THREE.Matrix4().makeScale(0, 0, 0);

  /* regole di gioco: vedi play.js */
  const play = makePlay({
    get riders() { return riders; }, get me() { return me; }, get time() { return time; }, get now() { return now; }, get st() { return st; }, get shake() { return shake; }, set shake(v) { shake = v; }, get flash() { return flash; }, set flash(v) { flash = v; },
    dt: .016, fx, net, scene, cam, say: (t, c) => say(t, c), vib: n => vib(n), hudItem: () => hudItem(), onLap: r => onLap(r), smash: (r, k) => smash(r, k), switchTo: (...a) => switchTo(...a), mainS: r => mainS(r), resetCam() { camP.set(0, 0, 0); }
  });
  boxL = play.vBox; mineL = play.vMine; shotL = play.vShot;
  function mkRider(d, i, human) {
    return { d, i, human, st: d.st, mesh: new RiderMesh(d), path: track.main, s: 0, x: 0, h: 0, v: 0, vy: 0, g: 0, air: false, th: 0, lap: 0, en: 40, boost: 0, bk: 1, ch: 0, held: false, drift: 0, dl: 0, trick: null, tn: 0, chain: 0, stun: 0, inv: 0, fall: false, slip: 0, item: null, shield: 0, emp: 0, fin: 0, prog: 0, roll: 0, off: new V3(), w: new V3(), f: new V3(0, 0, 1), u: new V3(0, 1, 0), rt: new V3(1, 0, 0), hist: [], c: { steer: 0, sy: 0, jump: false, je: false, drift: false, be: false, ie: false }, ai: { x: (i % 4 - 1.5) * 4, t: 0, kid: -1, it: 3 + Math.random() * 4, sk: 0, plan: {} }, tq: new THREE.Quaternion(), dbg: 0, ...play.fields() };
  }
  function clearRace() { for (const r of riders) { scene.remove(r.mesh.root); r.mesh.dispose(); } riders = []; results = null; }
  function loadTrack(i) {
    if (track && track.def === TRACKS[i]) return; if (world) { scene.remove(world.group); world.dispose(); }
    track = buildTrack(TRACKS[i]); world = buildWorld(track); scene.add(world.group); const p = TRACKS[i].pal; scene.fog = new THREE.Fog(p.fog, 170, 1250); ren.setClearColor(p.mid); FX.setTrack(TRACKS[i]);
    play.load(track, scene);
    orbL = []; const L = track.main.len; for (let a = 60; a < L - 60 && orbL.length < 200; a += 92) { const x = Math.sin(a * .7) * 6; for (let j = 0; j < 5; j++) if (!track.main.hole(a + j * 6)) orbL.push({ path: track.main, s: a + j * 6, x: clamp(x + j * Math.cos(a) * 1.2, -8, 8), t: 0 }); }
    for (const k of track.main.kids) if (k.kind !== 'rail') for (let j = 0; j < 9 && orbL.length < 258; j++) orbL.push({ path: k, s: k.len * (.25 + j * .06), x: Math.sin(j) * 2.4, t: 0 });
    mapInit();
  }
  function grid(preview) {
    clearRace(); const order = [...RIDERS.keys()].filter(i => i !== sel.rider); order.splice(5, 0, sel.rider);
    order.forEach((ri, i) => { const r = mkRider(RIDERS[ri], i, ri === sel.rider); r.s = track.len - 8 - i * 5.5; r.lap = -1; r.x = i % 2 ? 3.6 : -3.6; scene.add(r.mesh.root); riders.push(r); if (r.human) me = r; });
    if (preview) { me.s = track.len - 22; me.x = 0; for (const r of riders) if (r !== me) r.mesh.root.visible = false; }
    play.reset(preview ? 1 : Math.random() * 4294967295);  orbL.forEach(b => b.t = 0); track.main.kids.forEach(k => { if (k.glass) { k.glass.broken = 0; k.glass.mesh.visible = true; } }); for (const r of riders) place3D(r, .016);
  }

  function gridNet(slots, mine) {
    clearRace(); slots.forEach((q, i) => { const r = mkRider(RIDERS[q.ri], i, i === mine); r.nm = q.nm; r.own = q.o; r.s = track.len - 8 - i * 5.5; r.lap = -1; r.x = i % 2 ? 3.6 : -3.6; r.prog = r.lap * track.len + r.s; scene.add(r.mesh.root); riders.push(r); if (i === mine) me = r; });
    play.reset(net.seed); orbL.forEach(b => b.t = 0); track.main.kids.forEach(k => { if (k.glass) { k.glass.broken = 0; k.glass.mesh.visible = true; } }); for (const r of riders) place3D(r, .016);
  }

  /* ---------- movimento lungo i percorsi ---------- */
  const worldOf = (r, out) => { r.path.at(r.s, F3); return out.copy(F3.p).addScaledVector(F3.r, r.x).addScaledVector(F3.u, r.h); };
  function switchTo(r, path, s, x, h) { worldOf(r, v1); r.path = path; r.s = s; r.x = x; r.h = h; worldOf(r, v2); r.off.add(v1).sub(v2); if (r.off.lengthSq() > 900) r.off.set(0, 0, 0); r.g = 0; }
  function smash(r, k, quiet) { if (!quiet) net.ev({ k: 'g', i: track.main.kids.indexOf(k), r: r.i }); k.glass.broken = 9; k.glass.mesh.visible = false; k.at(k.glass.s, F3); v1.copy(F3.p).addScaledVector(F3.u, 2); fx.burst(v1, 46, [0xd9fff6, 0xffffff, 0x8ff0dc], 24, .7, 1, 22, v2.copy(F3.t).multiplyScalar(r.v * .7)); if (r.boost <= 0) { r.v *= .5; if (r === me) say('Serve il turbo!', 'bad'); } if (r === me) { Snd.play('glass'); shake = .6; if (r.boost > 0) say('Sfondato!', 'good'); } }
  function onLap(r) { if (r.lap === 0) return; if (r.lap >= LAPS) { if (!r.fin) { r.fin = time; if (r === me) finish(); } return; } if (r === me) { Snd.play('lap'); say(r.lap === LAPS - 1 ? 'Ultimo giro!' : 'Giro ' + (r.lap + 1), 'big'); if (r.lap === LAPS - 1) Snd.play('go'); } }
  const mainS = r => r.path === track.main ? r.s : r.path.s0 + (r.path.s1 - r.path.s0) * r.s / r.path.len;

  /* ---------- IA ---------- */
  const hurt = play.hurt, step = play.step, think = (r, dt) => play.think(r, dt, DIFF[sel.diff]);

  /* ---------- interazioni ---------- */
  function interact(dt) {
    play.interact(dt); for (const o of orbL) { if (o.t > 0) { o.t -= dt; continue; } if (o.path === me.path && Math.abs(o.s - me.s) < 2.2 && Math.abs(o.x - me.x) < 1.7 && me.h < 2.4) { o.t = 9; me.en = Math.min(100, me.en + 3); Snd.play('orb'); fx.burst(me.w, 4, 0x2ff0c8, 5, .35, .3, 0, v1.copy(me.f).multiplyScalar(me.v)); } }
    for (const k of track.main.kids) if (k.glass && k.glass.broken) { k.glass.broken -= dt; if (k.glass.broken <= 0) { k.glass.broken = 0; k.glass.mesh.visible = true; } }
    [...riders].sort((a, b) => (a.fin && b.fin) ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.prog - a.prog).forEach((r, i) => r.pl = i + 1);
  }

  /* ---------- posa e grafica dei rider ---------- */
  function place3D(r, dt) {
    r.path.at(r.s, F); const m = r.mesh, stn = r.stun > 0;
    r.off.multiplyScalar(Math.exp(-7 * dt)); r.roll = damp(r.roll, r.wall ? r.wall * 1.05 : -r.th * 1.15 - (r.drift ? r.drift * .22 : 0), 9, dt);
    const hov = (r.path.kind === 'rail' || r.grind ? .24 : .62 + Math.sin(now * 3 + r.i) * .05) - (r.held ? r.ch * .22 : 0);
    r.w.copy(F.p).addScaledVector(F.r, r.x).addScaledVector(F.u, r.h + hov).add(r.off); r.f.copy(F.t); r.u.copy(F.u); r.rt.copy(F.r);
    basis(m.root.matrix, F, r.x, r.h + hov); m.root.matrix.setPosition(r.w);
    /* pendenza su rampe e in volo */
    const g = r.path.ground(r.s, r.x), slope = !r.air && g > .02 ? .27 * Math.sqrt(g / 2.4) : r.air ? clamp(r.vy * .02, -.3, .35) : 0; r.pit = damp(r.pit || 0, slope, 10, dt);
    m.tilt.quaternion.setFromEuler(_e.set(r.pit, -r.th * 1.1 - r.drift * .38, r.roll)); m.tilt.position.set(0, 0, 0);
    /* tutta l'acrobazia (rotazioni, prese, ruzzoloni) la fa RiderMesh.pose */
    const po = r.po || (r.po = {}); po.steer = clamp(r.th / .42, -1.2, 1.2); po.crouch = r.held ? r.ch : 0; po.air = r.air; po.boost = r.boost > 0 ? 1 : 0; po.drift = r.drift; po.trick = r.trick; po.grind = r.grind || null; po.wall = r.wall || 0; po.hit = stn; po.emp = r.emp > 0; po.win = st === 'end' && r === me && r.pl <= 3 ? 1 : 0; po.vy = r.vy; po.v = r.v; po.pit = r.pit; po.idle = st === 'menu' || st === 'count'; po.menu = st === 'menu'; m.pose(po, dt);
    if (st !== 'menu') m.root.visible = !(r.inv > 0 && r.inv < 1.9 && Math.sin(now * 40) > .2); m.root.matrixWorldNeedsUpdate = true;
    /* particelle */
    if (r.v > 20 && r.mesh.root.visible) {
      const bx = r.w.x - r.f.x * 1.1, by = r.w.y - r.f.y * 1.1, bz = r.w.z - r.f.z * 1.1, near = r === me || r.w.distanceToSquared(cam.position) < 3600;
      if (near) {
        if (r.boost > 0 && Math.random() < .8) fx.emit(bx, by, bz, r.f.x * r.v * .55, r.f.y * r.v * .55, r.f.z * r.v * .55, r.d.glow, .42, .26);
        if (r.drift && !r.air) for (let i = 0; i < 2; i++) { const cc = [0xffffff, 0x35d0ff, 0xffb11f, 0xff3fb0][Math.floor(r.dl)]; const q = -r.drift * .5; fx.emit(bx + r.rt.x * q, by + r.rt.y * q - .3 * r.u.y, bz + r.rt.z * q, r.f.x * r.v * .7 - r.rt.x * r.drift * 9 * Math.random(), 3 + Math.random() * 4, r.f.z * r.v * .7 - r.rt.z * r.drift * 9 * Math.random(), cc, .3 + r.dl * .13, .32, 14); }
        if (r.path.kind === 'rail' || r.scr > 0) for (let i = 0; i < 2; i++) fx.emit(r.w.x - r.u.x * .3 + r.rt.x * (r.scr > 0 ? Math.sign(r.x) * .7 : 0), r.w.y - r.u.y * .3, r.w.z - r.u.z * .3 + r.rt.z * (r.scr > 0 ? Math.sign(r.x) * .7 : 0), r.f.x * r.v * .75 + (Math.random() - .5) * 11, 4 + Math.random() * 6, r.f.z * r.v * .75 + (Math.random() - .5) * 11, i ? 0xffe14d : 0xffffff, .28, .35, 22);
      }
    }
    /* scia */
    const H = r.hist; r.hd = (r.hd || 0) + dt; if (!H.length || r.hd > .022) { r.hd = 0; H.unshift({ p: r.w.clone().addScaledVector(r.f, -1).addScaledVector(r.u, -.12), r: r.rt.clone() }); if (H.length > TR) H.pop(); } else { H[0].p.copy(r.w).addScaledVector(r.f, -1).addScaledVector(r.u, -.12); H[0].r.copy(r.rt); }
    const cl = r.cl || (r.cl = new THREE.Color(r.d.glow)), al = clamp((r.v - 25) / 45, 0, 1) * (r === me && r.slip < .5 ? .55 : .75) * (st === 'menu' ? 0 : 1); let o = r.i * TR * 2;
    for (let i = 0; i < TR; i++, o += 2) { const h = H[Math.min(i, H.length - 1)], k = 1 - i / (TR - 1), w = (.12 + (1 - k) * (r.boost > 0 ? 1 : .55)) * .75; for (const s of [0, 1]) { const q = s ? w : -w, j = (o + s) * 3, e = (o + s) * 4; trails.pos[j] = h.p.x + h.r.x * q; trails.pos[j + 1] = h.p.y + h.r.y * q; trails.pos[j + 2] = h.p.z + h.r.z * q; trails.col[e] = cl.r; trails.col[e + 1] = cl.g; trails.col[e + 2] = cl.b; trails.col[e + 3] = al * k * k; } }
  }
  const _x = new THREE.Matrix4(), _rx = new THREE.Matrix4();
  function drawObjects() {
    /* chi passa a filo della camera non copre la visuale */
    if (st === 'race') for (const r of riders) if (r !== me && r.w.distanceToSquared(cam.position) < 11) r.mesh.root.visible = false;
    play.draw();
    let n = 0; for (const r of riders) { FX.rider(r, lastDt, st); if (r.mesh.root.visible && !r.fall && !(r.path.kind === 'rail') && !r.path.hole(r.s)) { r.path.at(r.s, F); const g = r.path.ground(r.s, r.x), hh = Math.max(0, r.h - g), k = clamp(1 - hh * .05, .4, 1); basis(mat, F, r.x, g + .1, k); shadows.setMatrixAt(n, mat); const c = r.cl, q = (r.boost > 0 ? .95 : .3 + clamp(r.v / 90, 0, 1) * .3) / (1 + hh * .7); shadows.gl.setXYZW(n++, c.r * q, c.g * q, c.b * q, clamp(1 - hh * .11, .25, 1)); } } shadows.count = n; shadows.instanceMatrix.needsUpdate = shadows.gl.needsUpdate = true;
    n = 0; for (const r of riders) if (r.shield > 0) { mat.makeTranslation(r.w.x + r.u.x * .8, r.w.y + r.u.y * .8, r.w.z + r.u.z * .8); shields.setMatrixAt(n++, mat); } shields.count = n; shields.instanceMatrix.needsUpdate = true;
    const put = (m, L, h, rot, sc = 1) => { let n = 0; for (const o of L) { if (o.t > 0 && !o.o) continue; o.path.at(o.s, F); const e = F.p; if (e.distanceToSquared(cam.position) > 90000) continue; basis(mat, F, o.x, (o.h || 0) + h, sc); mat.multiply(_rx.makeRotationY(rot + o.s)); m.setMatrixAt(n++, mat); if (n >= m.instanceMatrix.count) break; } m.count = n; m.instanceMatrix.needsUpdate = true; };
    put(boxes, boxL, 1.75 + Math.sin(now * 2.6) * .16, now * 1.5); icons.count = boxes.count; icons.instanceMatrix.array.set(boxes.instanceMatrix.array); icons.instanceMatrix.needsUpdate = true; boxes.material.uniforms.t.value = orbs.material.uniforms.t.value = now % 600; put(orbs, orbL, 1.1 + Math.sin(now * 3.4) * .1, now * 3); put(mines, mineL, .85, now * 1.5, 1 + Math.max(0, Math.sin(now * 9)) * .16); put(shots, shotL, 1, now * 14);
    trails.g.attributes.position.needsUpdate = true; trails.g.attributes.col.needsUpdate = true;
  }

  /* ---------- camera ---------- */
  let lk = 13, cx = 0, ch = 0, cd2 = 7, cr = 0, fov = 70, spd = 0, lastDt = .016, shT = 0, hgt = 3;
  function camera(dt) {
    const r = me, port = cam.aspect < 1;
    if (st === 'menu' || st === 'end') {
      orbit += dt * (st === 'end' ? .35 : reduce ? 0 : .12); r.path.at(r.s, F); const a = st === 'menu' ? 2.55 + Math.sin(orbit * 2) * .42 : orbit * 1.4 + 2.4, d = st === 'menu' ? (port ? 5 : 3.9) : (port ? 6.4 : 5.4), hg = st === 'menu' ? 1.15 : 2.1;
      v1.copy(r.w).addScaledVector(F.r, Math.sin(a) * d).addScaledVector(F.t, -Math.cos(a) * d).addScaledVector(F.u, hg); v2.copy(r.w).addScaledVector(F.u, st === 'menu' ? (port ? .3 : .8) : .5); if (!port && st === 'menu') { v2.addScaledVector(F.r, -.0); }
      cam.position.copy(st === 'menu' ? v1 : camP.copy(v1)); cam.up.copy(F.u); cam.lookAt(v2); fov = damp(fov, port ? 52 : 42, 5, dt);
      cam.clearViewOffset(); if (port && st === 'end') cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .24, innerWidth, innerHeight); if (!port && st === 'menu') cam.setViewOffset(innerWidth, innerHeight, innerWidth * .2, 0, innerWidth, innerHeight); camP.copy(cam.position);
    } else {
      /* camera con peso: più bassa e vicina quando corri, resta indietro quando parte il turbo, si piega in curva e guarda dentro la curva */
      if (cam.view && cam.view.enabled) cam.clearViewOffset(); const bo = r.boost > 0 ? 1 : 0, E = FX.events(dt, r, true); spd = damp(spd, clamp((r.v - 32) / 58, 0, 1.12), 4.5, dt);
      cx = damp(cx, r.x, 7.5 + spd * 2, dt); if (Math.abs(cx - r.x) > 5) cx = r.x; ch = damp(ch, Math.max(-3, r.h), r.air ? 9 : 7, dt); cd2 = damp(cd2, (port ? 6.7 : 6) - spd * .7 + bo * .5 + (r.air ? .9 : 0), 4, dt);
      const p = r.path; p.at(r.s, F2); const kv = clamp(F2.k * r.v * 1.6, -1, 1); cr = damp(cr, r.th * .42 + r.drift * .09 + kv * .07, 4.2, dt); hgt = damp(hgt, (port ? 3.35 : 2.85) - spd * .55, 3, dt);
      p.at(r.s - cd2 - E.lurch, F); p.at(r.s + 9, F2); const bend = smooth((.985 - F.u.dot(F2.u)) / .12); lk = damp(lk, 4.5 + (9 + spd * 3) * smooth((F.u.dot(F2.u) - .72) / .26), 7, dt); p.at(r.s + lk, F2);
      v1.copy(F.p).addScaledVector(F.r, cx * .93).addScaledVector(F.u, hgt + ch * .82 + E.dip).add(r.off);
      v2.copy(F2.p).addScaledVector(F2.r, cx * .82 + r.th * 5 + kv * 1.5).addScaledVector(F2.u, (port ? .75 : 1.2) + ch * .7 + E.dip * .35).addScaledVector(r.off, .6);
      if (!camP.lengthSq()) { camP.copy(v1); camL.copy(v2); } camP.copy(v1); camL.lerp(v2, 1 - Math.exp(-22 * dt)); if (camL.distanceToSquared(v2) > 60) camL.copy(v2);
      cam.up.copy(F.u).lerp(F2.u, .35).addScaledVector(F.r, reduce ? cr * .4 : cr).normalize(); cam.position.copy(camP); shake = Math.max(shake, FX.takeShake());
      if (!reduce) { shT += dt * (26 + spd * 22); const a = shake * shake * .2 + shake * .05, b = (spd > .5 && !r.air ? (spd - .5) * .02 : 0) + bo * .007; cam.position.addScaledVector(F.r, (Math.sin(shT * 1.7) + Math.sin(shT * 2.9 + 1)) * a + Math.sin(shT * 2.3) * b * .6).addScaledVector(F.u, (Math.sin(shT * 2.1 + 2) + Math.sin(shT * 3.3)) * a + Math.sin(shT * 3.1) * b); } cam.lookAt(camL);
      fov = damp(fov, (port ? 71 : 57) + (reduce ? spd * 6 : spd * 19) + (reduce ? 0 : bend * 5), 5, dt); FX.step(dt, r, st, now, spd, bend); cam.fov = fov + E.fov;
    }
    if (st === 'menu' || st === 'end') { FX.events(dt, null, false); FX.step(dt, null, st, now, 0, 0); cam.fov = fov; } lastDt = dt;
    shake = Math.max(0, shake - dt * 1.8); cam.updateProjectionMatrix();
  }

  /* ---------- comandi ---------- */
  const inp = { id: null, x0: 0, y0: 0, x: 0, y: 0, k: {} }, knob = $('knob'), stick = $('stick'), vib = n => { try { navigator.vibrate && navigator.vibrate(n); } catch { } };
  const pad = $('pad'); pad.addEventListener('pointerdown', e => { if (inp.id != null) return; inp.id = e.pointerId; inp.x0 = e.clientX; inp.y0 = e.clientY; inp.x = inp.y = 0; stick.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; stick.classList.add('on'); knob.style.transform = ''; try { pad.setPointerCapture(e.pointerId); } catch { } });
  pad.addEventListener('pointermove', e => { if (e.pointerId !== inp.id) return; const R = 52; let dx = e.clientX - inp.x0, dy = e.clientY - inp.y0; if (Math.abs(dx) > R) { inp.x0 += dx - Math.sign(dx) * R; dx = Math.sign(dx) * R; } dy = clamp(dy, -R, R); const q = dx / R; inp.x = Math.abs(q) < .08 ? 0 : Math.sign(q) * Math.pow(Math.abs(q), 1.25); inp.y = -dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`; });
  const up = e => { if (e.pointerId !== inp.id) return; inp.id = null; inp.x = inp.y = 0; stick.classList.remove('on'); }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  const btn = (id, dn, u) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } b.classList.add('dn'); dn(); }); const f = () => { b.classList.remove('dn'); u && u(); }; b.addEventListener('pointerup', f); b.addEventListener('pointercancel', f); b.addEventListener('lostpointercapture', f); };
  const held = { jump: false, drift: false }, human = () => me && me.human && st === 'race';
  btn('bJump', () => { held.jump = true; if (human()) me.c.je = true; }, () => held.jump = false); btn('bDrift', () => held.drift = true, () => held.drift = false); btn('bTurbo', () => { if (human()) me.c.be = true; }); btn('bItem', () => { if (human()) me.c.ie = true; });
  addEventListener('keydown', e => { if (e.repeat) { if (/Arrow|Space/.test(e.code) && st === 'race') e.preventDefault(); return; } inp.k[e.code] = 1; if (st === 'race' || st === 'count') { if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.code === 'Space') me.c.je = true; if (/Shift|KeyJ/.test(e.code)) me.c.be = true; if (/KeyE|Enter/.test(e.code)) me.c.ie = true; if (/Escape|KeyP/.test(e.code)) pause(true); } else if (st === 'pause' && /Escape|KeyP/.test(e.code)) pause(false); });
  addEventListener('keyup', e => inp.k[e.code] = 0); addEventListener('blur', () => { inp.k = {}; held.jump = held.drift = false; });
  for (const ev of ['contextmenu', 'gesturestart', 'dblclick', 'selectstart']) document.addEventListener(ev, e => { if (!/INPUT/.test(e.target.tagName)) e.preventDefault(); }); document.addEventListener('touchmove', e => { if (document.body.dataset.s === 'race' && !e.target.closest('.sc')) e.preventDefault(); }, { passive: false });
  let ks = 0; function readInput(dt) { const k = inp.k, kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowUp || k.KeyW ? 1 : 0) - (k.ArrowDown || k.KeyS ? 1 : 0); ks = damp(ks, kx, 12, dt); const c = me.c; c.steer = clamp((inp.x + ks) * (window.__steer || 1), -1, 1); c.sy = inp.y || ky; c.jump = held.jump || !!k.Space; c.drift = held.drift || !!(k.ControlLeft || k.KeyX || k.KeyK); }

  /* ---------- HUD ---------- */
  /* il disegno sta in ui.js: qui solo l'aggancio allo stato di gara */
  const hud = { msg: $('msg') }, fmt = UI.fmt, lapT = { n: 0, t: 0, best: 0 }, hs = { me: null, riders: null, track: null, shots: null, laps: LAPS, time: 0, now: 0, live: false };
  let msgT = 0; const say = (t, c = '') => UI.hud.say(t, c), hudItem = () => UI.hud.items(me), mapInit = () => UI.hud.map(track), drawMap = () => UI.hud.drawMap(me, riders);
  Object.assign(UI.hud.icons, { impulso: '<circle cx="24" cy="24" r="8"/><path d="M4 24h8M36 24h8M24 4v8M24 36v8" stroke="currentColor" stroke-width="5"/>', scudo: '<path d="M24 4l17 6v13c0 11-8 18-17 21C15 41 7 34 7 23V10z"/>', mina: '<circle cx="24" cy="25" r="12"/><path d="M24 4v8M24 38v7M4 25h8M36 25h8M10 11l5 5M38 11l-5 5M10 39l5-5M38 39l-5-5" stroke="currentColor" stroke-width="4"/>', nova: '<path d="M24 2l6 14 15 1-12 10 4 15-13-8-13 8 4-15L3 17l15-1z"/>', emp: '<path d="M28 2L8 27h13l-3 19 22-27H26z"/>' });
  function lapMark(t) { const d = t - lapT.t; if (d > 1 && (!lapT.best || d < lapT.best)) lapT.best = d; lapT.t = t; }
  function drawHud(dt) { if (me.lap > lapT.n) { lapT.n = me.lap; if (me.lap < LAPS) lapMark(time); } hs.me = me; hs.riders = riders; hs.track = track; hs.shots = play.shots; hs.drones = play.drones; hs.time = time; hs.now = now; hs.live = st === 'race'; UI.hud.frame(dt, hs); }

  /* ---------- schermate ---------- */
  const show = s => { document.body.dataset.s = s; };
  function menu() { st = 'menu'; Snd.stop(); Snd.engine(0, 0, 0); loadTrack(sel.track); grid(true); camP.set(0, 0, 0); show('menu'); UI.menu(); }
  const paintMenu = () => UI.paint();
  function start(e, slots, mine) { if (slots) UI.leaveCup(); Snd.init(); loadTrack(sel.track); UI.accent(track.def); slots ? gridNet(slots, mine) : grid(false); time = 0; cd = 3.6; cdN = 9; st = 'count'; lapT.n = lapT.t = lapT.best = 0; UI.hud.reset(me); cx = me.x; ch = 0; camP.set(0, 0, 0); fov = 100; show('race'); UI.coach(!store.get('seen2', 0)); store.set('seen2', 1); store.set('seen', 1); Snd.music(UI.tune(track.def)); interact(0); drawHud(0); drawMap(); }
  $('again').onclick = start; $('restart').onclick = start; $('nextT').onclick = () => net.on ? net.back() : UI.next(resO()); $('toMenu').onclick = $('quit').onclick = () => { if (net.on) net.quit(); else menu(); }; $('resume').onclick = () => pause(false); $('bPause').onclick = () => pause(true);
  for (const b of document.querySelectorAll('.snd')) b.onclick = () => { const o = Snd.toggle(); document.querySelectorAll('.snd').forEach(q => { q.textContent = o ? 'Audio: sì' : 'Audio: no'; q.setAttribute('aria-pressed', o); }); };
  /* foto ai rider per menu e classifica: un modello alla volta, solo mentre si è fermi nel menu */
  function portraits(i = 0) {
    if (i >= RIDERS.length) return; if (st !== 'menu') return setTimeout(portraits, 1200, i); const d = RIDERS[i], sc = new THREE.Scene(), m = new RiderMesh(d), pc = new THREE.PerspectiveCamera(18, 1, .1, 50), S = 150;
    sc.background = new THREE.Color(UI.backOf(d)); sc.fog = new THREE.Fog(0xffffff, 900, 1000); const a = new THREE.DirectionalLight(0xfff2dc, 2.4); a.position.set(-.7, .9, 1); sc.add(a, new THREE.HemisphereLight(0xdfeaff, 0xc09a90, 1.9), m.root);
    const po = { steer: 0, crouch: 0, air: false, boost: 0, drift: 0, trick: null, grind: null, wall: 0, hit: false, win: 0, vy: 0, v: 0, pit: 0, idle: true, menu: true }; for (let k = 0; k < 40; k++) m.pose(po, 1 / 30); m.root.updateMatrixWorld(true);
    const e = m.sk.boneMatrices, h = new V3().copy(m.bd[3]).applyMatrix4(new THREE.Matrix4().fromArray(e, 48)), q = new V3(-e[56], 0, -e[58]).normalize(); h.y += .1; pc.position.copy(h).addScaledVector(q, 2.65).add(new V3(q.z * .9, .12, -q.x * .9)); pc.lookAt(h); a.position.set(q.x - q.z * .5, .9, q.z + q.x * .5); const ac = ren.autoClear; ren.autoClear = true; ren.setRenderTarget(null); ren.setViewport(0, 0, S, S); ren.setScissor(0, 0, S, S); ren.setScissorTest(true); ren.render(sc, pc);
    const n = Math.floor(S * ren.getPixelRatio()), c = document.createElement('canvas'); c.width = c.height = 150; c.getContext('2d').drawImage(canvas, 0, canvas.height - n, n, n, 0, 0, 150, 150); ren.setScissorTest(false); ren.setViewport(0, 0, innerWidth, innerHeight); ren.autoClear = ac; UI.photo(d, c.toDataURL('image/jpeg', .85)); m.dispose(); a.dispose(); setTimeout(portraits, 60, i + 1);
  }
  let prevSt; function pause(on) { if (net.on) { if (on && document.hidden) return; if (st === 'race' || st === 'count') show(on ? 'pause' : 'race'); return; } if (on && (st === 'race' || st === 'count')) { prevSt = st; st = 'pause'; show('pause'); Snd.ctx && Snd.ctx.suspend(); } else if (!on && st === 'pause') { st = prevSt; show('race'); Snd.ctx && Snd.ctx.resume(); lastT = 0; } }
  document.addEventListener('visibilitychange', () => document.hidden && pause(true));
  function finish() { try { if (inp.id != null) pad.releasePointerCapture(inp.id); } catch { } inp.id = null; inp.x = inp.y = 0; held.jump = held.drift = false; st = 'end'; me.human = false; place = me.pl; lapMark(me.fin); const id = track.def.id, b = store.get('best.' + id, 0), rec = !b || me.fin < b; if (rec) store.set('best.' + id, me.fin); say(place === 1 ? 'Vittoria!' : place <= 3 ? 'Sul podio!' : 'Arrivo!', 'big'); Snd.play('win'); orbit = 0; for (let i = 0; i < 80; i++) fx.emit(me.w.x + (Math.random() - .5) * 12, me.w.y + 4 + Math.random() * 5, me.w.z + (Math.random() - .5) * 12, me.f.x * 40, Math.random() * 6, me.f.z * 40, [0xff5436, 0xffd21f, 0x2ff0c8, 0xffffff][i % 4], .6, 2, 7); results = { rec, t: 2.2 }; }
  const resO = () => ({ me, riders, place, rec: !!(results && results.rec), lap: lapT.best, time, net: net.on, track: track.def });
  const listResults = () => UI.list(resO());
  let listT = 0;
  function showResults() { interact(0); UI.results(resO()); show('end'); Snd.music(UI.tune(track.def), true); }

  /* ---------- ciclo ---------- */
  let lastT = 0, acc = 0, frames = 0, slow = 0;
  function sim(dt) {
    if (st === 'count') { if (play.fresh) { play.fresh = false; cd = 5; play.announce(); } cd -= dt; const n = Math.ceil(cd); if (n !== cdN && n <= 3) { cdN = n; if (n > 0) { say(String(n), 'big'); Snd.play('count'); } } if (cd <= 0) { st = 'race'; say('Via!', 'big'); Snd.play('go'); for (const r of riders) if (!r.rem) play.launchStart(r); } }
    if (st === 'race' || st === 'end') { time += dt; }
    if (st !== 'menu') { const live = st === 'count' || (me.human && !window.__auto); if (live) readInput(dt); for (const r of riders) if (!r.rem && (r !== me || !live)) { if (st !== 'count') think(r, dt); } if (st === 'count') { me.held = me.c.jump; me.ch = me.c.jump ? Math.min(1, me.ch + dt / .8) : 0; } const n = Math.max(1, Math.ceil(dt * 60 - .1)); for (let i = 0; i < n; i++) { for (const r of riders) if (st !== 'count') r.rem ? net.drive(r, dt / n) : step(r, dt / n); if (st !== 'count') interact(dt / n); } }
    if (st === 'end' && results && results.t <= 0 && (listT += dt) > .5) { listT = 0; listResults(); }
    if (results && results.t > 0) { results.t -= dt; if (results.t <= 0) showResults(); }
  }
  function frame(t) { requestAnimationFrame(frame); draw(t); }
  function draw(t) {
    window.__lf = t; const raw = lastT ? (t - lastT) / 1000 : .016; lastT = t; if (st === 'pause') return; const dt = Math.min(raw, .05) * FX.ts(raw, net.on); now += dt;
    /* risoluzione adattiva (prima del disegno, o il canvas ridimensionato resterebbe vuoto un fotogramma): se il telefono fatica, scende da sola; se respira, risale */
    if (st === 'race' && raw < .2) { acc += raw; if (++frames >= 45) { const a = acc / frames; if (a > .0215 && dpr > 1) { dpr = Math.max(1, dpr * .87); resize(); slow++; } else if (a > .0215 && FX.drop()) slow++; else if (a > .0215 && dpr > .85) { dpr = Math.max(.85, dpr * .87); resize(); slow++; } else if (a < .0172 && dpr < dprMax && slow < 3) { dpr = Math.min(dprMax, dpr * 1.06); resize(); } acc = frames = 0; } }
    sim(dt); for (const r of riders) if (st !== 'menu' || r === me) place3D(r, dt); camera(dt); fx.update(dt); drawObjects(); world.update(now, dt, cam); if (st === 'race' || st === 'count') drawHud(dt); else if (msgT > 0) { msgT -= dt; if (msgT <= 0) hud.msg.className = ''; }
    if (Snd.ctx && st !== 'menu') Snd.engine(st === 'end' ? me.v * .5 : me.v, me.boost > 0 ? 1 : 0, me.path.kind === 'rail' && me.h === 0);
    flash = Math.max(0, flash - dt * 1.6); $('flash').style.opacity = reduce ? 0 : flash; net.frame(now); FX.render(st === 'race' || st === 'count' ? camL : null, st === 'menu' ? null : me);
  }
  window.__g = { portraits, play, net, F, switchTo, smash, hurt, say, show, grid, store, clamp, damp, menuOnly: menu, tick: () => draw(performance.now()), draw, flash() { flash = .5; Snd.play('zap'); }, get now() { return now; }, vis: r => r.mesh.root.visible, get me() { return me; }, get riders() { return riders; }, get track() { return track; }, get st() { return st; }, get time() { return time; }, ren, scene, cam, sel, start, sim, step, think, fx, loadTrack, menu, setDpr(v) { dpr = dprMax = v; resize(); } };
  const boot = () => { UI.mount({ sel, store, DIFF, show, menu, start: () => start(), grid: () => grid(true), preview: () => { loadTrack(sel.track); grid(true); }, quality(q) { dprMax = q === 'bassa' ? 1 : Math.min(devicePixelRatio || 1, q === 'alta' ? 2.5 : touch ? 1.75 : 2); dpr = dprMax; slow = 0; resize(); } }); menu(); requestAnimationFrame(frame); $('load').hidden = true; setTimeout(portraits, 400); };
  (document.fonts && document.fonts.load ? Promise.race([document.fonts.load('italic 800 40px Kanit'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(boot, boot);
}
