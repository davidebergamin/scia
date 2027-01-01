/* Scia: gara, fisica, IA, camera, comandi e interfaccia. Three.js puro, nessun motore. */
{
  const $ = i => document.getElementById(i), N = 8, PATHHW = (p, s) => p.hwAt ? p.hwAt(s) : p.hw; let LAPS = 3;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('scia.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('scia.' + k, JSON.stringify(v)); } catch { } } };
  /* le piste della v3.2 sono più lunghe: record e fantasmi delle versioni vecchie si mettono da parte, non si confrontano */
  try { if ((store.get('piste', 1) | 0) < 3) { for (const k of Object.keys(localStorage)) if (/^scia\.(best|fant)\./.test(k)) { localStorage.setItem(k.replace('scia.', 'scia.v' + store.get('piste', 1) + '.'), localStorage.getItem(k)); localStorage.removeItem(k); } store.set('piste', 3); } } catch { }
  const DIFF = [{ n: 'Facile', k: .86, b: .25 }, { n: 'Normale', k: .937, b: .55 }, { n: 'Folle', k: .98, b: 1 }];
  const sel = { rider: clamp(store.get('rider', 0) | 0, 0, 7), track: clamp(store.get('track', 0) | 0, 0, Math.max(0, TRACKS.length - 1)), diff: clamp(store.get('diff', store.get('seen', 0) ? 1 : 0) | 0, 0, 2), av: store.get('av', null), bd: store.get('bd', null), mode: 'solo', laps: 0 };
  if (store.get('diff', null) === null) store.set('diff', sel.diff); // chi arriva per la prima volta parte in Facile
  /* aspetto di un rider: avatar + board se ci sono, altrimenti gli otto personaggi di partenza */
  const hasAv = () => typeof AVATAR !== 'undefined' && AVATAR.presets, hasBd = () => typeof BOARDS !== 'undefined' && BOARDS.length;
  const avOk = v => typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : null, bdOk = v => hasBd() && BOARDS.some(b => b.id === v) ? v : null, preset = i => { if (!hasAv() || !AVATAR.presets.length) return null; const q = AVATAR.presets[i % AVATAR.presets.length]; return avOk(typeof q === 'string' ? q : q && (q.code || q.av || (AVATAR.encode ? AVATAR.encode(q.o || q) : null))); };
  function lookOf(ri, av, bd) { const B = RIDERS[ri % RIDERS.length] || RIDERS[0], a = avOk(av) || preset(ri), b = bdOk(bd) || (hasBd() ? BOARDS[ri % BOARDS.length].id : null), T = b && BOARDS.find(q => q.id === b); return Object.assign({}, B, { av: a, bd: b, glow: T && T.c ? T.c[3] : B.glow }); }
  /* persone vere: contano solo codice avatar e tavola, niente nome, posa o colori degli otto look storici (quelli restano ai bot). Senza codice valido: un personaggio a caso, uguale per tutti a parità di seme */
  function lookMe(av, bd, seed) { const a = avOk(av) || AVATAR.random(seed || 'scia'), b = bdOk(bd) || BOARDS[0].id; return riderDef({ id: 'io', name: '', av: a, bd: b }); }
  const mine = () => lookMe(sel.av, sel.bd, 'io');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* aggancio online: net.js riempie questi campi. r.rem = rider guidato da un altro telefono */
  const net = { on: false, ev() { }, begin: null, frame() { }, drive() { }, back() { } };

  /* ---------- renderer ---------- */
  const canvas = $('c'), touch = matchMedia('(pointer:coarse)').matches;
  let dpr = Math.min(devicePixelRatio || 1, touch ? 1.75 : 2), dprMax = dpr;
  const ren = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, .6, 2600); // near ampio all'aperto (.35 dove è stretto, vedi vicino()): la profondità a 24 bit resta sotto il millimetro fino a 100 m. Il cielo è a 1900
  const resize = () => { const w = innerWidth, h = innerHeight; ren.setPixelRatio(window.__stage && typeof Stage !== 'undefined' ? Stage.dpr() : dpr); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); FX.resize(w, h, dpr); };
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
  const shields = im(new THREE.IcosahedronGeometry(1.6, 4), FX.bubbleMat(), N); shields.renderOrder = 4.6;
  scene.add(cam);

  /* ---------- stato ---------- */
  /* tabella dello spazio libero (tools/spazio.js): facoltativa, si carica da sola */
  { const q = document.createElement('script'); q.src = 'maps/spazio.js?v=a80d37c4e7'; q.async = true; q.onload = () => { if (track && world && !track.libero) track.libero = leggiSpazio(track); }; document.head.append(q); }
  let track, world, riders = [], me, st = 'menu', time = 0, now = 0, cd = 0, cdN = 9, boxL = [], orbL = [], mineL = [], shotL = [], shake = 0, flash = 0, orbit = 0, results = null, tipQ = [], subT = 0;
  const F = newFrame(), F2 = newFrame(), F3 = newFrame(), mat = new THREE.Matrix4(), v1 = new V3(), v2 = new V3(), q1 = new THREE.Quaternion(), camP = new V3(), camL = new V3(), camU = new V3(0, 1, 0), O0 = new THREE.Matrix4().makeScale(0, 0, 0);

  /* tempo del mondo: online è allineato a quello dell'host (net.off), così ponti a tempo, onde e creature coincidono su tutti i telefoni; il cronometro resta il proprio */
  const wt = () => time + (net.on ? net.off || 0 : 0);
  /* orologio del mondo (ostacoli, treni, bivi a tempo, onde): più lento di quello di gara, così la pista si legge. È uno solo, quindi tutto resta sincronizzato anche online */
  const CALMA = .72, wc = () => wt() * CALMA;
  /* regole di gioco: vedi play.js */
  const play = makePlay({
    get riders() { return riders; }, get me() { return me; }, get time() { return wc(); }, get now() { return now; }, get st() { return st; }, get shake() { return shake; }, set shake(v) { shake = v; }, get flash() { return flash; }, set flash(v) { flash = v; },
    dt: .016, fx, net, scene, cam, get mod() { return !net.on && sel.mode === 'week' && sel.week ? sel.mod || '' : ''; }, get laps() { return LAPS; }, get mode() { return net.on ? 'online' : sel.mode; }, say: (t, c) => say(t, c), vib: n => vib(n), hudItem: () => hudItem(), onLap: r => onLap(r), switchTo: (...a) => switchTo(...a), mainS: r => mainS(r), resetCam() { camP.set(0, 0, 0); }
  });
  boxL = play.vBox; mineL = play.vMine; shotL = play.vShot;
  function mkRider(d, i, human) {
    return { d, i, human, av: d.av, bd: d.bd, st: play.statOf(d.bd), mesh: new RiderMesh(d), path: track.main, s: 0, x: 0, h: 0, v: 0, vy: 0, g: 0, air: false, th: 0, lap: 0, en: 40, boost: 0, bk: 1, ch: 0, held: false, drift: 0, dl: 0, trick: null, tn: 0, chain: 0, stun: 0, inv: 0, fall: false, slip: 0, item: null, shield: 0, emp: 0, fin: 0, prog: 0, roll: 0, off: new V3(), w: new V3(), f: new V3(0, 0, 1), u: new V3(0, 1, 0), rt: new V3(1, 0, 0), hist: [], c: { steer: 0, sy: 0, jump: false, je: false, drift: false, be: false, ie: false }, ai: { x: (i % 4 - 1.5) * 4, t: 0, kid: -1, it: 3 + Math.random() * 4, sk: 0, plan: {} }, tq: new THREE.Quaternion(), dbg: 0, ...play.fields() };
  }
  function clearRace() { for (const r of ghR ? [...riders, ghR] : riders) { scene.remove(r.mesh.root); r.mesh.dispose(); } ghR = null; riders = []; results = null; }
  /* niente vetri: le scorciatoie sono libere */
  const isOn = i => track && world && track.def === TRACKS[i]; let loadId = 0;
  function unload() { if (world) { clearRace(); scene.remove(world.group); world.dispose(); world = null; } }
  const mkTrack = i => { for (const k of TRACKS[i].kids || []) delete k.glass; return buildTrack(TRACKS[i]); };
  function loadTrack(i) { if (isOn(i)) return; loadId++; unload(); const t = mkTrack(i); install(i, t, buildWorld(t)); }
  /* a rate, senza bloccare il telefono; se nel frattempo si sceglie un'altra pista vince l'ultima. true = pista pronta */
  async function loadAsync(i) {
    if (isOn(i)) return true; if (typeof buildWorldAsync !== 'function') { loadTrack(i); return true; } const id = ++loadId, el = $('load'), tx = $('loadT'), tm = setTimeout(() => { if (id === loadId && document.body.dataset.s === 'race') { if (tx) tx.textContent = 'Preparo ' + TRACKS[i].name; el.hidden = false; } }, 160);
    try { unload(); await 0; const t = mkTrack(i), bar = el.querySelector('i'), prog = p => { if (bar && id === loadId) { bar.style.animation = 'none'; bar.style.width = Math.round(p * 100) + '%'; } }, w = await buildWorldAsync(t, p => prog(p * .85)); if (id !== loadId) { w.dispose(); return false; } install(i, t, w); try { await Promise.race([FX.compile ? FX.compile(scene, cam) : ren.compile(scene, cam), new Promise(r => setTimeout(r, 4000))]); } catch { } if (id !== loadId) return false; prog(1); return true; } finally { clearTimeout(tm); if (id === loadId) { const b = el.querySelector('i'); if (b) b.style.animation = b.style.width = ''; } if (id === loadId && booted) el.hidden = true; }
  }
  let booted = false;
  function install(i, t, w) {
    track = t; world = w; track.now = 0; track.libero = leggiSpazio(track); LAPS = track.laps || TRACKS[i].laps || 3; scene.add(world.group); const p = TRACKS[i].pal; scene.fog = new THREE.Fog(p.fog, 170, 1250); ren.setClearColor(p.mid); FX.setTrack(TRACKS[i]);
    play.load(track, scene);
    orbL = []; const L = track.main.len, no = s => { const z = track.main.zoneAt ? track.main.zoneAt(s) : null; return track.main.hole(s) || z && /glide|drop|railnet/.test(z.k); }; for (let a = 60; a < L - 60 && orbL.length < 200; a += Math.max(92, L / 40)) { const W = PATHHW(track.main, a) - 2, x = Math.sin(a * .7) * W * .7; for (let j = 0; j < 5; j++) if (!no(a + j * 6)) orbL.push({ path: track.main, s: a + j * 6, x: clamp(x + j * Math.cos(a) * 1.2, -W, W), t: 0 }); }
    for (const k of track.main.kids) if (k.kind !== 'rail') for (let j = 0; j < 9 && orbL.length < 258; j++) orbL.push({ path: k, s: k.len * (.25 + j * .06), x: Math.sin(j) * Math.min(2.4, k.hw - 1), t: 0 });
    mapInit();
  }
  const gx = (i, s) => (i % 2 ? 1 : -1) * Math.min(3.6, PATHHW(track.main, s) * .42);
  function grid(preview) {
    if (!world) return;    clearRace(); LAPS = !preview && sel.laps || track.laps || track.def.laps || 3; const solo = sel.mode === 'time' && !preview, order = [...RIDERS.keys()]; order.splice(Math.random() * order.length | 0, 1); order.splice(5, 0, -1); const from = Math.random() * 97 | 0;
    order.forEach((ri, i) => { const h = ri < 0; if ((solo || preview) && !h) return; const r = mkRider(h ? mine() : lookOf(ri, null, hasBd() ? BOARDS[(from + i * 3) % BOARDS.length].id : null), solo || preview ? 0 : i, h); r.s = track.len - 8 - r.i * 5.5; r.lap = -1; r.x = solo ? 0 : gx(i, r.s); scene.add(r.mesh.root); riders.push(r); if (h) me = r; });
    if (preview) { me.s = track.len - 22; me.x = 0; }
    play.reset(preview ? 1 : Math.random() * 4294967295);  orbL.forEach(b => b.t = 0); for (const r of riders) place3D(r, .016);
  }

  function gridNet(slots, my) {
    clearRace(); LAPS = clamp(net.laps | 0, 0, 9) || track.laps || track.def.laps || 3; slots.forEach((q, i) => { const r = mkRider(q.o ? lookMe(q.av, q.bd, q.o) : lookOf(q.ri, q.av, q.bd), i, i === my); r.nm = q.nm; r.own = q.o; r.s = track.len - 8 - i * 5.5; r.lap = -1; r.x = gx(i, r.s); r.prog = r.lap * track.len + r.s; scene.add(r.mesh.root); riders.push(r); if (i === my) me = r; });
    play.reset(net.seed); orbL.forEach(b => b.t = 0); for (const r of riders) place3D(r, .016);
  }

  /* ---------- movimento lungo i percorsi ---------- */
  const worldOf = (r, out) => { r.path.at(r.s, F3); return out.copy(F3.p).addScaledVector(F3.r, r.x).addScaledVector(F3.u, r.h); };
  function switchTo(r, path, s, x, h) { worldOf(r, v1); r.path = path; r.s = s; r.x = x; r.h = h; worldOf(r, v2); r.off.add(v1).sub(v2); if (r.off.lengthSq() > 900) r.off.set(0, 0, 0); r.g = 0; }
  function onLap(r) { if (r.lap === 0) return; if (r.lap >= LAPS) { if (!r.fin) { /* istante esatto del traguardo, non quello del fotogramma: r.s è quanto l'ha già superato. Online vale l'orologio comune della stanza, così i tempi di telefoni diversi si confrontano davvero */ const q = subT + clamp(r.s / Math.max(8, r.v), 0, .05); r.finL = time - q; r.fin = Math.round((wt() - q) * 1000) / 1000; if (r === me) finish(); } return; } if (r === me) { Snd.play('lap'); say(r.lap === LAPS - 1 ? 'Ultimo giro!' : 'Giro ' + (r.lap + 1), 'big'); if (r.lap === LAPS - 1) Snd.play('go'); } }
  const mainS = r => { const p = r.path, L = track.main.len; if (p === track.main) return r.s; return p.s0 + ((p.s1 - p.s0) % L + L) % L * r.s / p.len; };

  /* ---------- IA ---------- */
  const wm = () => !net.on && sel.mode === 'week' && sel.week ? sel.mod || '' : '', hurt = play.hurt, step = play.step, think = (r, dt) => play.think(r, dt, wm() === 'folle' ? DIFF[2] : DIFF[net.on && net.diff >= 0 ? net.diff : sel.diff]);

  /* ---------- interazioni ---------- */
  function interact(dt) {
    play.interact(dt); for (const o of orbL) { if (o.t > 0) { o.t -= dt; continue; } if (o.path === me.path && Math.abs(o.s - me.s) < 2.2 && Math.abs(o.x - me.x) < 1.7 && me.h < 2.4) { o.t = 9; me.en = Math.min(100, me.en + 1.5); Snd.play('orb'); fx.burst(me.w, 4, 0x2ff0c8, 5, .35, .3, 0, v1.copy(me.f).multiplyScalar(me.v)); } }
    classifica();
  }
  /* unico punto che decide le posizioni: numero grande, righe, podio e profilo leggono tutti r.pl */
  function classifica() { [...riders].sort((a, b) => (a.fin && b.fin) ? a.fin - b.fin || a.i - b.i : a.fin ? -1 : b.fin ? 1 : b.prog - a.prog || a.i - b.i).forEach((r, i) => r.pl = i + 1); }

  /* ---------- posa e grafica dei rider ---------- */
  function place3D(r, dt) {
    r.path.at(r.s, F); const m = r.mesh, stn = r.stun > 0;
    r.off.multiplyScalar(Math.exp(-7 * dt)); const gd = r.glide ? 1.5 : 1.35, fk = r.flick > 0 ? Math.sin(r.flick / .42 * Math.PI) * r.fd : 0, wv = r.mode === 'acqua' ? Math.sin(now * 2.3 + r.i) * .05 : 0; r.yw = damp(r.yw || 0, r.drift * .62, r.drift ? 11 : 7, dt); r.roll = damp(r.roll, r.wall ? r.wall * 1.05 : -r.th * gd - r.drift * .2 + wv, 9, dt);
    const hov = (r.path.kind === 'rail' || r.grind ? .24 : .62 + Math.sin(now * 3 + r.i) * .05) - (r.held ? r.ch * .22 : 0) + (r.dhop > 0 ? Math.sin(r.dhop / .26 * Math.PI) * .55 : 0);
    r.w.copy(F.p).addScaledVector(F.r, r.x).addScaledVector(F.u, r.h + hov).add(r.off); r.f.copy(F.t); r.u.copy(F.u); r.rt.copy(F.r);
    basis(m.root.matrix, F, r.x, r.h + hov); m.root.matrix.setPosition(r.w);
    /* pendenza su rampe e in volo */
    const g = r.path.ground(r.s, r.x, time), slope = !r.air && g > .02 ? .27 * Math.sqrt(g / 2.4) : r.glide ? clamp(r.vy * .032, -.5, .36) : r.air ? clamp(r.vy * .02, -.3, .35) : r.mode === 'acqua' ? clamp((r.gr || 0) * .035, -.2, .3) : 0; r.pit = damp(r.pit || 0, slope, 10, dt);
    m.tilt.quaternion.setFromEuler(_e.set(r.pit, -r.th * 1.25 - r.yw - fk * .5, r.roll - fk * .4)); m.tilt.position.set(0, 0, 0);
    /* tutta l'acrobazia (rotazioni, prese, ruzzoloni) la fa RiderMesh.pose */
    const po = r.po || (r.po = {}); po.steer = clamp(r.th / .27, -1.2, 1.2); po.mode = r.mode; po.wing = r.wing; po.use = r.use; po.dl = r.dl; po.flick = r.flick; po.back = r === me && lookBack; po.item = null; po.crouch = r.held ? r.ch : 0; po.air = r.air; po.boost = r.boost > 0 ? 1 : 0; po.drift = r.drift; po.trick = r.trick; { const su = r.grind && r.h > (r.led ? r.led.h || .9 : 0) + .22; po.grind = su ? null : r.grind || null; if (su) po.air = true; } po.wall = r.wall || 0; po.hit = stn || r.hitT > 0; po.surf = r.surf; po.liq = r.fluid || po.liq || 'acqua'; po.fluid = r.fluid; po.emp = r.emp > 0; po.win = st === 'end' && r === me && r.pl <= 3 ? 1 : 0; po.vy = r.vy; po.v = r.v; po.pit = r.pit; po.win = po.win || (st !== 'menu' && r !== me && r.fin && r.pl <= 3 ? 1 : 0); po.idle = st === 'menu' || st === 'count'; po.menu = st === 'menu'; po.water = r.mode === 'acqua' ? 1 : 0; po.hitk = r.hk || 'spin'; po.emote = r.emote || null; po.lose = st === 'end' && r === me && r.pl > 3; m.setLod(r !== me && r.lod ? 1 : 0); m.pose(po, dt);
    if (st !== 'menu') m.root.visible = !(r.inv > 0 && r.inv < 1.9 && Math.sin(now * 40) > .2); m.root.matrixWorldNeedsUpdate = true;
    /* scia */
    const H = r.hist; r.hd = (r.hd || 0) + dt; if (!H.length || r.hd > .022) { r.hd = 0; const e = H.length >= TR ? H.pop() : { p: new V3(), r: new V3() }; e.p.copy(r.w).addScaledVector(r.f, -1).addScaledVector(r.u, -.12); e.r.copy(r.rt); H.unshift(e); } else { H[0].p.copy(r.w).addScaledVector(r.f, -1).addScaledVector(r.u, -.12); H[0].r.copy(r.rt); }
    const cl = r.cl || (r.cl = new THREE.Color(r.d.glow)), al = clamp((r.v - 20) / 38, 0, 1) * (r === me && r.slip < .5 ? .55 : .75) * (st === 'menu' ? 0 : 1); let o = r.i * TR * 2;
    /* le scie non diventano nastri giganti: sottili in volo, e svaniscono vicino alla camera (i rivali molto prima) */
    const tn0 = r === me ? 2.5 : 7, tn1 = r === me ? 5 : 16, tw = r.glide ? .28 : r.air ? .5 : .75;
    for (let i = 0; i < TR; i++, o += 2) { const h = H[Math.min(i, H.length - 1)], k = 1 - i / (TR - 1), cd_ = h.p.distanceTo(cam.position), nf = clamp((cd_ - tn0) / tn1, 0, 1), w = (.12 + (1 - k) * (r.boost > 0 ? 1 : .55)) * tw * (.35 + .65 * nf); for (const s of [0, 1]) { const q = s ? w : -w, j = (o + s) * 3, e = (o + s) * 4; trails.pos[j] = h.p.x + h.r.x * q; trails.pos[j + 1] = h.p.y + h.r.y * q; trails.pos[j + 2] = h.p.z + h.r.z * q; trails.col[e] = cl.r; trails.col[e + 1] = cl.g; trails.col[e + 2] = cl.b; trails.col[e + 3] = al * k * k * nf; } }
  }
  const _x = new THREE.Matrix4(), _rx = new THREE.Matrix4();
  function drawObjects() {
    /* chi passa a filo della camera non copre la visuale */
    if (st === 'race') for (const r of riders) if (r !== me) { const d = r.w.distanceToSquared(cam.position); r.hid = d < (r.hid ? 22 : 17); if (r.hid || d > 26000 || v1.copy(r.w).sub(cam.position).dot(cam.getWorldDirection(v2)) < -2) r.mesh.root.visible = false; }
    play.draw(); FX.items(play, lastDt); if (world.wake) for (const r of riders) if (r.mode === 'acqua' && !r.air && r.v > 12) world.wake(r.i, r.w.x, r.w.y, r.w.z, clamp(r.v / 130 + Math.abs(r.lv) * .02, 0, .8));
    let n = 0; for (const r of riders) { FX.rider(r, lastDt, st); if (r.mesh.root.visible && !r.fall && !(r.path.kind === 'rail') && !r.glide && !r.path.hole(r.s)) { r.path.at(r.s, F); const g = r.path.ground(r.s, r.x, time), hh = Math.max(0, r.h - g), k = clamp(1 - hh * .05, .4, 1); basis(mat, F, r.x, g + .1, k); shadows.setMatrixAt(n, mat); const c = r.cl, q = (r.boost > 0 ? .95 : .3 + clamp(r.v / 75, 0, 1) * .3) / (1 + hh * .7); FX.shadow(shadows, n, r, F, hh); shadows.gl.setXYZW(n++, c.r * q, c.g * q, c.b * q, clamp(1 - hh * .11, .25, 1)); } } shadows.count = n; shadows.instanceMatrix.needsUpdate = shadows.gl.needsUpdate = true;
    n = 0; for (const r of riders) if (r.shield > 0) { mat.makeTranslation(r.w.x + r.u.x * .8, r.w.y + r.u.y * .8, r.w.z + r.u.z * .8); shields.setMatrixAt(n++, mat); } shields.count = n; shields.instanceMatrix.needsUpdate = true;
    const put = (m, L, h, rot, sc = 1) => { let n = 0; for (const o of L) { if (o.t > 0 && !o.o) continue; o.path.at(o.s, F); const e = F.p; if (e.distanceToSquared(cam.position) > 90000) continue; basis(mat, F, o.x, (o.h || 0) + h, sc); mat.multiply(_rx.makeRotationY(rot + o.s)); m.setMatrixAt(n++, mat); if (n >= m.instanceMatrix.count) break; } m.count = n; m.instanceMatrix.needsUpdate = true; };
    put(boxes, boxL, 1.75 + Math.sin(now * 2.6) * .16, now * 1.5); icons.count = boxes.count; icons.instanceMatrix.array.set(boxes.instanceMatrix.array); icons.instanceMatrix.needsUpdate = true; boxes.material.uniforms.t.value = orbs.material.uniforms.t.value = now % 600; put(orbs, orbL, 1.1 + Math.sin(now * 3.4) * .1, now * 3); put(mines, mineL, .85, now * 1.5, 1 + Math.max(0, Math.sin(now * 9)) * .16); put(shots, shotL, 1, now * 14);
    trails.g.attributes.position.needsUpdate = true; trails.g.attributes.col.needsUpdate = true;
  }

  /* ---------- guida: frecce luminose nel mondo, solo dove la strada non parla da sola ----------
     In volo collegano gli anelli fino all'atterraggio; nei tuffi, sui rail, nei mondi ribaltati e sui muri seguono il percorso. */
  const guida = (() => {
    const sh = new THREE.Shape(); [[0, 1], [.95, 0], [.95, -.55], [0, .42], [-.95, -.55], [-.95, 0]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2 + .75);
    const m = im(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false, fog: false }), 13), col = new THREE.Color(), hot = new THREE.Color(0xffd21f), base = new THREE.Color(0xffffff); m.renderOrder = 3.2; let k = 0; const N = [], near = (s, a) => { const L = track.main.len; let d = s - a; if (d < -L / 2) d += L; else if (d > L / 2) d -= L; return d; };
    const serve = r => { const p = r.path, M = track.main; if (p.kind === 'rail') return p; const z = r.zone; if (z && /glide|drop|railnet|dim/.test(z.k)) return M; if (p !== M) return null; p.at(r.s + 26, F2); if (F2.u.y < .4) return M; const q = M.zoneAt && (M.zoneAt(r.s + 34, 'glide') || M.zoneAt(r.s + 34, 'drop')); return q ? M : null; };
    return dt => {
      const r = me, p = st === 'race' && !r.fall && window.__guida !== false ? serve(r) : null; k = damp(k, p ? 1 : 0, p ? 5 : 9, dt); if (k < .03 || !p) { m.count = 0; return; }
      const gl = p === track.main && (r.glide || M0(r)), z = gl ? r.glide && r.zone || track.main.zoneAt(r.s + 34, 'glide') : null; N.length = 0; N.push([0, r.x, r.h + .3]);
      if (z && z.k === 'glide') { let last = N[0]; const e = near(z.b, r.s), Q = play.rings.map(q => [near(q.s, r.s), q.x, q.h + .6]).filter(q => q[0] > 7 && q[0] < Math.min(210, e)).sort((a, b) => a[0] - b[0]); for (const q of Q) { if (q[0] - last[0] < 14) { if (last !== N[0] && Math.hypot(q[1] - r.x, q[2] - r.h) < Math.hypot(last[1] - r.x, last[2] - r.h)) { last[0] = q[0]; last[1] = q[1]; last[2] = q[2]; } continue; } N.push(last = q); } N.push([Math.max(last[0] + 20, e), 0, 2.2]); N.push([e + 200, 0, 1.4]); }
      else N.push([14, r.path === p ? r.x * .5 : 0, Math.min(r.h, 6) * .5 + .7], [40, 0, .9], [400, 0, .9]);
      let n = 0, j = 0; const ST = 8.5, off = ST - (now * 26) % ST; for (let i = 0; i < 13; i++) { const d = 9 + off + i * ST; if (p.closed === false && r.s + d > p.len - 1) break; while (j < N.length - 2 && N[j + 1][0] < d) j++; const a = N[j], b = N[j + 1], t = smooth(clamp((d - a[0]) / Math.max(1, b[0] - a[0]), 0, 1)); p.at(r.s + d, F2); basis(mat, F2, lerp(a[1], b[1], t), lerp(a[2], b[2], t), (1.05 + d * .013) * k * Math.min(1, (d - 7) / 9) * Math.min(1, (122 - d) / 30)); m.setMatrixAt(n, mat); m.setColorAt(n++, col.copy(base).lerp(hot, clamp(1 - Math.abs(((now * 1.4) % 1.6) * 80 - d) / 16, 0, 1))); }
      m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
    };
    function M0(r) { const M = track.main; return r.path === M && M.zoneAt && !!M.zoneAt(r.s + 34, 'glide'); }
  })();

  /* ---------- camera ---------- */
  let lookBack = false, kf = 0, cz = 0, lk = 13, cx = 0, ch = 0, cd2 = 7, cr = 0, fov = 70, spd = 0, lastDt = .016, shT = 0, hgt = 3;
  /* [distanza, altezza, quota dello sguardo, campo in più] per ambiente */
  const CP = { fov: 69, vel: 18, avanti: 9, curva: 1.1, piega: .85, strada: [6.1, 3.15, .7, 0], acqua: [6.5, 2.9, .8, 1], volo: [8.2, 3.7, .5, 5], tuffo: [8.4, 5, -.6, 11], interno: [5.5, 2.75, .8, 2] };
  const CL = { fov: 56, vel: 19, avanti: 11, curva: 2.1, piega: 1, strada: [5.5, 2.55, 1.15, 0], acqua: [5.9, 2.3, 1.2, 1], volo: [7.4, 3, .9, 5], tuffo: [7.8, 4.2, -.2, 12], interno: [5, 2.25, 1.15, 2] }; let wasBack = false;
  /* il rider sta sempre in una finestra del quadro: 32-68% in larghezza, 49-61% (verticale) o 56-71% (orizzontale) in altezza dall'alto, così pulsanti e pollici non lo coprono */
  function inquadra(r, port) {
    for (let i = 0; i < 3; i++) {
      cam.updateMatrixWorld(); v1.copy(r.w).addScaledVector(r.u, .75).applyMatrix4(cam.matrixWorldInverse.copy(cam.matrixWorld).invert()); const T = Math.tan(cam.fov * Math.PI / 360), hx = Math.atan(T * cam.aspect * .35), ax = Math.atan2(v1.x, -v1.z), dx = ax > hx ? ax - hx : ax < -hx ? ax + hx : 0; if (dx) cam.rotateY(-dx); if (Math.abs(dx) > .4) continue;
      const lo = Math.atan(T * (port ? -.22 : -.42)), hi = Math.atan(T * (port ? .02 : -.12)), ay = Math.atan2(v1.y, Math.max(.3, -v1.z)), dy = ay > hi ? ay - hi : ay < lo ? ay - lo : 0; if (dy) cam.rotateX(dy); if (!dx && !dy) return;
    }
  }
  /* la camera sta dentro lo spazio libero misurato: se una parete o una volta è vicina si sposta verso il centro e si abbassa, contando anche il piano vicino.
     I limiti in tabella si stringono già in anticipo; qui si allargano piano. at = metri sul percorso p vicino a cui sta P */
  const LB = {}, CLI = { l: 40, r: 40, t: 40, g: 0 }, GF = newFrame();
  function tieni(p, at, P, dt, port) {
    for (let i = 0; i < 2; i++) { p.at(at, GF); at += v1.subVectors(P, GF.p).dot(GF.t); } p.at(at, GF); v1.subVectors(P, GF.p); if (!(track.libero && track.libero(p, at, LB))) LB.l0 = LB.l1 = LB.r0 = LB.r1 = LB.t0 = LB.t1 = LB.b = LB.a = 40; // senza tabella resta solo il controllo del fondo
    const x = v1.dot(GF.r), h = v1.dot(GF.u), T = Math.tan(cam.fov * Math.PI / 360), ml = .35 + .6 * T * cam.aspect, mt = .3 + .6 * T, z = p.zones && p.zones.length && (p.zoneAt(at, 'glide') || p.zoneAt(at, 'drop')), lo = z ? 8 : 4.4, hi = z ? 11 : 6, a = clamp((h - lo + 1.5) / 1.5, 0, 1), b = clamp((h - hi) / 1.5, 0, 1), ll = Math.min(LB.l0, LB.l1), rr = Math.min(LB.r0, LB.r1), k = dt > 0 ? 1 - Math.exp(-2.2 * dt) : 1;
    const l = lerp(lerp(LB.l0, ll, a), LB.l1, b), r = lerp(lerp(LB.r0, rr, a), LB.r1, b); CLI.l = l < CLI.l ? l : lerp(CLI.l, l, k); CLI.r = r < CLI.r ? r : lerp(CLI.r, r, k);
    let nx = CLI.l + CLI.r < 2 * ml ? (CLI.r - CLI.l) / 2 : clamp(x, -CLI.l + ml, CLI.r - ml); const hw = p.kind === 'rail' ? 6 : PATHHW(p, clamp(at, 0, p.len)), t = lerp(LB.t0, LB.t1, clamp((Math.abs(nx) - hw * .36) / (hw * .22), 0, 1)); CLI.t = t < CLI.t ? t : lerp(CLI.t, t, k);
    /* sopra il labbro delle rampe e le onde ci passa sopra, mai attraverso */
    const g = p.kind === 'rail' ? 0 : Math.max(0, p.ground(at, nx, track.now), p.ground(at + 1.2, nx, track.now)); CLI.g = g > CLI.g ? lerp(CLI.g, g, dt > 0 ? 1 - Math.exp(-30 * dt) : 1) : lerp(CLI.g, g, dt > 0 ? 1 - Math.exp(-5 * dt) : 1); const gm = Math.max(g, CLI.g);
    const nh = Math.max(gm > .3 ? gm + mt : Math.min(h, .9), Math.min(h, CLI.t - mt)); if (nx !== x || nh !== h) P.addScaledVector(GF.r, nx - x).addScaledVector(GF.u, nh - h);
  }
  /* ultima sicurezza: se la tabella dice che fra il rider e la camera c'è qualcosa di grosso, la camera si avvicina al rider fin davanti a quell'oggetto */
  let vic = 40; function accosta(r, P, dt, avanti) {
    const d0 = track.libero && track.libero(r.path, r.s, LB) ? avanti ? LB.a : LB.b : 40; vic = d0 < vic ? d0 : lerp(vic, d0, dt > 0 ? 1 - Math.exp(-3 * dt) : 1); v1.copy(r.w).addScaledVector(r.u, .9); v2.subVectors(P, v1); const d = v2.length(), m = Math.max(3.7, vic); if (d > m) P.copy(v1).addScaledVector(v2, m / d);
  }
  /* piano vicino: largo all'aperto (profondità più precisa lontano), corto in galleria, sulle strade figlie e accanto alle pareti, dove taglierebbe gli oggetti */
  const vicino = (p, s) => { const ok = p === track.main && !lookBack && track.libero && track.libero(p, s, LB) && Math.min(LB.t0, LB.t1) > 12 && Math.min(LB.l0, LB.r0) > PATHHW(p, s) + 1; cam.near = ok ? .6 : .35; };
  /* quanto conviene accorciare la distanza: 1 = libero, .66 = volta bassa o passaggio stretto */
  function stretta(p, s, h) { if (!track.libero || !track.libero(p, s, LB)) return 1; return clamp(Math.min((LB.t0 - 1.1) / Math.max(1, h), (LB.l0 + LB.r0) / 8.5), .66, 1); }
  function camera(dt) {
    const r = me, port = cam.aspect < 1; if (st === 'count' && window.Intro && Intro.cam(cd - 4.2, cam)) { if (cam.view && cam.view.enabled) cam.clearViewOffset(); camP.set(0, 0, 0); fov = 100; lastDt = dt; FX.events(dt, null, false); FX.step(dt, null, st, now, 0, 0); return; }
    if (st === 'menu' || st === 'end') {
      orbit += dt * (st === 'end' ? .35 : reduce ? 0 : .12); r.path.at(r.s, F); const a = st === 'menu' ? 2.55 + Math.sin(orbit * 2) * .42 : orbit * 1.4 + 2.4, d = st === 'menu' ? (port ? 5 : 3.9) : (port ? 6.4 : 5.4), hg = st === 'menu' ? 1.15 : 2.1;
      v1.copy(r.w).addScaledVector(F.r, Math.sin(a) * d).addScaledVector(F.t, -Math.cos(a) * d).addScaledVector(F.u, hg); v2.copy(r.w).addScaledVector(F.u, st === 'menu' ? (port ? .3 : .8) : .5); if (!port && st === 'menu') { v2.addScaledVector(F.r, -.0); }
      cam.position.copy(st === 'menu' ? v1 : camP.copy(v1)); cam.up.copy(F.u); if (st === 'end') tieni(r.path, r.s, cam.position, dt, port); cam.lookAt(v2); fov = damp(fov, port ? 52 : 42, 5, dt);
      cam.clearViewOffset(); if (port && st === 'end') cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .24, innerWidth, innerHeight); if (!port && st === 'menu') cam.setViewOffset(innerWidth, innerHeight, innerWidth * .2, 0, innerWidth, innerHeight); camP.copy(cam.position);
    } else {
      /* camera con peso: più bassa e vicina quando corri, resta indietro quando parte il turbo, si piega e guarda dentro la curva.
         Verticale e orizzontale hanno tarature diverse: in verticale si vede poco di lato (campo più alto, meno scarto in curva), in orizzontale poco sopra (più bassa, più anticipo) */
      if (cam.view && cam.view.enabled) cam.clearViewOffset(); const V = port ? CP : CL, md = r.mode, zz = r.zone, in_ = zz && (zz.k === 'indoor' || zz.k === 'under') || r.path.zoneAt && r.path.zones && r.path.zones.length && (r.path.zoneAt(r.s, 'indoor') || r.path.zoneAt(r.s, 'under')), Q = md === 'tuffo' ? V.tuffo : md === 'volo' ? V.volo : md === 'acqua' ? V.acqua : in_ ? V.interno : V.strada, dz = clamp(window.__cam || 1, .7, 1.5);
      const bo = r.boost > 0 ? 1 : 0, E = FX.events(dt, r, true), p = r.path, W = Math.min(PATHHW(p, r.s), PATHHW(p, p.closed ? r.s - cd2 : Math.max(0, r.s - cd2))); spd = damp(spd, clamp((r.v - 27) / 47, 0, 1.12), 4.5, dt);
      cx = damp(cx, r.x, 6.5 + spd * 2, dt); if (Math.abs(cx - r.x) > 4.5) cx = damp(cx, r.x, 14, dt); ch = damp(ch, Math.max(-3, r.h), r.glide ? 3.6 : r.air ? 9 : 7, dt); if (r.glide) ch = Math.max(ch, r.h - 1.6); cd2 = damp(cd2, (Q[0] - spd * .6 + bo * .5 + (r.air && !r.glide ? .8 : 0)) * dz * stretta(p, r.s - cd2 * .6, Q[1] * dz + Math.max(0, r.h) * .8), 4, dt); hgt = damp(hgt, (Q[1] - spd * .45) * (.45 + .55 * dz), 3, dt); cz = damp(cz, r.glide ? clamp(r.vy * .11, -1.6, 1.2) : 0, 3, dt);
      p.at(r.s + 16, F2); kf = damp(kf, clamp(F2.k * r.v * 1.7, -1, 1), 3.2, dt); cr = damp(cr, r.th * .5 + r.drift * .07 + kf * .07, 4, dt);
      const lat = clamp(cx * (r.glide ? .7 : .93), -Math.max(1, W - 1.3), Math.max(1, W - 1.3));
      if (lookBack) { // sguardo indietro: davanti al rider, girati verso chi insegue
        p.at(r.s + 4.6 * dz + 1, F); p.at(r.s - 9, F2); camP.copy(F.p).addScaledVector(F.r, lat + (port ? .5 : 1.3)).addScaledVector(F.u, Math.min(in_ && !track.libero ? (in_.h || 6.5) - .9 : 99, 2.1 + ch)).add(r.off); tieni(p, r.s + 4.6 * dz + 1, camP, dt, port); accosta(r, camP, dt, true); camL.copy(F2.p).addScaledVector(F2.r, cx * .9).addScaledVector(F2.u, 1 + ch * .9).addScaledVector(r.off, .7); cam.position.copy(camP); cam.up.copy(F.u); cam.lookAt(camL); wasBack = true; fov = damp(fov, port ? 68 : 54, 9, dt); FX.step(dt, r, st, now, 0, 0); cam.fov = fov; inquadra(r, port);
      } else {
        p.at(r.s - cd2 - E.lurch, F); p.at(r.s + 9, F2); const bend = smooth((.985 - F.u.dot(F2.u)) / .12); lk = damp(lk, 4.5 + (V.avanti + spd * 3) * smooth((F.u.dot(F2.u) - .72) / .26), 7, dt); { const m = Math.max(6, .85 / Math.max(.001, Math.abs(F2.k))); if (lk > m) p.at(r.s + m, F2); else p.at(r.s + lk, F2); } // nei tornanti si guarda più vicino
        const top = in_ && !track.libero ? (in_.h || in_.H || 6.5) - .9 : 99; v1.copy(F.p).addScaledVector(F.r, lat).addScaledVector(F.u, Math.min(top, Math.max(.7, hgt + ch * (r.glide ? .97 : .84) + (r.glide ? 1.3 : 0) + E.dip - cz * .7))).add(r.off);
        { const e = smooth((.985 - F.t.dot(r.f)) / .22); if (e > 0) { v2.copy(r.w).addScaledVector(r.f, -cd2).addScaledVector(r.u, hgt); v1.lerp(v2, e); } } // dossi, avvitamenti e gomiti: la camera si mette dietro al rider nel SUO riferimento, così la strada non lo copre
        v2.copy(F2.p).addScaledVector(F2.r, cx * (r.glide ? .62 : .82) + r.th * 3 + kf * V.curva).addScaledVector(F2.u, Q[2] + ch * (r.glide ? .8 : .7) + cz + E.dip * .35).addScaledVector(r.off, .6);
        if (!camP.lengthSq() || wasBack) { camL.copy(v2); wasBack = false; } camP.copy(v1); camL.lerp(v2, 1 - Math.exp(-20 * dt)); if (camL.distanceToSquared(v2) > 60) camL.copy(v2);
        cam.up.copy(F.u).lerp(F2.u, .3).multiplyScalar(.45).addScaledVector(r.u, .75).addScaledVector(F.r, reduce ? cr * .4 : cr * V.piega).normalize(); cam.position.copy(camP); shake = Math.max(shake, FX.takeShake());
        if (!reduce) { const sk = window.__shake ?? 1; shT += dt * (24 + spd * 20); const a = (shake * shake * .2 + shake * .05) * sk, b = ((spd > .5 && !r.air ? (spd - .5) * .022 : 0) + bo * .008 + (r.dive ? .02 : 0)) * sk; cam.position.addScaledVector(F.r, (Math.sin(shT * 1.7) + Math.sin(shT * 2.9 + 1)) * a + Math.sin(shT * 2.3) * b * .6).addScaledVector(F.u, (Math.sin(shT * 2.1 + 2) + Math.sin(shT * 3.3)) * a + Math.sin(shT * 3.1) * b); } tieni(p, r.s - cd2 - E.lurch, cam.position, dt, port); accosta(r, cam.position, dt, false); cam.lookAt(camL);
        fov = damp(fov, V.fov + Q[3] + (reduce ? spd * 6 : spd * V.vel) + (reduce ? 0 : bend * 5 + r.drift * r.drift * 1.5), 5, dt); FX.step(dt, r, st, now, spd, bend); cam.fov = fov + E.fov; inquadra(r, port);
      }
    }
    if (st === 'race') vicino(r.path, r.s); else cam.near = .35;
    if (st === 'menu' || st === 'end') { FX.events(dt, null, false); FX.step(dt, null, st, now, 0, 0); cam.fov = fov; } lastDt = dt;
    shake = Math.max(0, shake - dt * 1.8); cam.updateProjectionMatrix();
  }

  /* ---------- comandi ---------- */
  const inp = { id: null, x0: 0, y0: 0, x: 0, y: 0, k: {} }, knob = $('knob'), stick = $('stick'), vib = n => { if (window.__vib === false) return; try { navigator.vibrate && navigator.vibrate(n); } catch { } };
  const pad = $('pad'); pad.addEventListener('pointerdown', e => { if (inp.id != null && !e.isPrimary) return; inp.id = e.pointerId; inp.x0 = e.clientX; inp.y0 = e.clientY; inp.x = inp.y = 0; stick.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; stick.classList.add('on'); knob.style.transform = ''; try { pad.setPointerCapture(e.pointerId); } catch { } });
  /* corsa del pollice: circa 85 px su un telefono medio, legata al lato corto così è uguale in verticale e in orizzontale */
  const travel = () => clamp(Math.min(innerWidth, innerHeight) * .218, 68, 112), curve = q => { const a = Math.abs(q); if (a < .07) return 0; const k = Math.min(1, (a - .07) / .93); return Math.sign(q) * (.42 * k + .58 * k * k * k); };
  pad.addEventListener('pointermove', e => { if (e.pointerId !== inp.id) return; const R = travel(); let dx = e.clientX - inp.x0, dy = e.clientY - inp.y0; if (Math.abs(dx) > R) { inp.x0 += dx - Math.sign(dx) * R; dx = Math.sign(dx) * R; } if (Math.abs(dy) > R) { inp.y0 += dy - Math.sign(dy) * R; dy = Math.sign(dy) * R; } inp.x = curve(clamp(dx / R * (window.__steer || 1), -1, 1)); const y = -dy / R, a = Math.abs(y); inp.y = a < .2 ? 0 : Math.sign(y) * Math.min(1, (a - .2) / .65); knob.style.transform = `translate(${dx * .62}px,${dy * .62}px)`; });
  const up = e => { if (e.pointerId !== inp.id) return; inp.id = null; inp.x = inp.y = 0; stick.classList.remove('on'); }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  /* un pulsante resta giù finché c'è almeno un dito sopra, anche se il dito scivola fuori o ne arriva un altro */
  const ups = []; const btn = (id, dn, u) => { const b = $(id), P = new Set(); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { } P.add(e.pointerId); b.classList.add('dn'); dn(); }); const f = e => { if (e && (!P.delete(e.pointerId) || P.size)) return; P.clear(); b.classList.remove('dn'); u && u(); }; ups.push(() => f()); b.addEventListener('pointerup', f); b.addEventListener('pointercancel', f); b.addEventListener('lostpointercapture', f); };
  const held = { jump: false, drift: false }, human = () => me && me.human && st === 'race';
  btn('bJump', () => { held.jump = true; if (human()) me.c.je = true; }, () => held.jump = false); btn('bDrift', () => held.drift = held.dq = true, () => held.drift = false); btn('bTurbo', () => { if (human()) me.c.be = true; }); btn('bItem', () => { if (human()) me.c.ie = true; });
  addEventListener('keydown', e => { if (e.repeat) { if (/Arrow|Space/.test(e.code) && st === 'race') e.preventDefault(); return; } inp.k[e.code] = 1; if (st === 'race' || st === 'count') { if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.code === 'Space') me.c.je = true; if (/Shift|KeyJ/.test(e.code)) me.c.be = true; if (/KeyE|Enter/.test(e.code)) me.c.ie = true; if (/Escape|KeyP/.test(e.code)) pause(true); } else if (st === 'pause' && /Escape|KeyP/.test(e.code)) pause(false); });
  addEventListener('keyup', e => inp.k[e.code] = 0); /* pausa, cambio app, fine gara: iOS può non mandare mai il rilascio, e stick o pulsanti restavano premuti */
  function release() { inp.k = {}; for (const f of ups) f(); held.jump = held.drift = held.dq = false; inp.id = null; inp.x = inp.y = 0; stick.classList.remove('on'); if (UI.backOff) UI.backOff(); } addEventListener('blur', release);
  /* niente gesti di Safari (bordo, lente, zoom) sopra i comandi: annullavano la pressione a metà */
  $('race').addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  for (const ev of ['contextmenu', 'gesturestart', 'dblclick', 'selectstart']) document.addEventListener(ev, e => { if (!/INPUT/.test(e.target.tagName)) e.preventDefault(); }); document.addEventListener('touchmove', e => { if (!e.target.closest('.sc')) e.preventDefault(); }, { passive: false });
  let ks = 0; function readInput(dt) { const k = inp.k, kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowUp || k.KeyW ? 1 : 0) - (k.ArrowDown || k.KeyS ? 1 : 0); ks = kx ? damp(ks, kx, 9, dt) : damp(ks, 0, 16, dt); const c = me.c; c.steer = clamp(inp.x + ks, -1, 1); c.back = !!(window.__back || k.KeyB); c.sy = inp.y || ky; c.jump = held.jump || !!k.Space; c.drift = held.drift || held.dq || !!(k.ControlLeft || k.KeyX || k.KeyK); held.dq = false; /* anche un colpetto più corto di un fotogramma arriva alla fisica */ }

  /* ---------- HUD ---------- */
  /* il disegno sta in ui.js: qui solo l'aggancio allo stato di gara */
  const hud = { msg: $('msg') }, fmt = UI.fmt, lapT = { n: 0, t: 0, best: 0 }, hs = { me: null, riders: null, track: null, shots: null, laps: LAPS, time: 0, now: 0, live: false };
  let msgT = 0; const say = (t, c = '') => { if (c === 'big' && /^([123]|Via!|Ultimo giro!?|Vittoria!|Sul podio!|Arrivo!)$/.test(t)) UI.hud.say(t, c); else if (UI.feed && (c === 'bad' || c === 'big' || /^(Passaggio|Scorciatoia|Strada alta|Parato|Partenza|Buona|(Mini|Super|Ultra) turbo|Linea perfetta|Scia)/.test(t))) UI.feed(t.replace(/!$/, ''), c === 'big' ? '' : c); }, hudItem = () => UI.hud.items(me), mapInit = () => UI.hud.map(track), drawMap = () => UI.hud.drawMap(me, riders);
  function lapMark(t) { const d = t - lapT.t; if (d > 1 && (!lapT.best || d < lapT.best)) lapT.best = d; lapT.t = t; }
  function drawHud(dt) { if (me.lap > lapT.n) { lapT.n = me.lap; if (me.lap < LAPS) lapMark(time); } hs.me = me; hs.riders = riders; hs.track = track; hs.laps = LAPS; hs.shots = play.shots; hs.drones = play.drones; hs.time = wt(); hs.now = now; hs.live = st === 'race'; UI.hud.frame(dt, hs); lezione(); }

  /* le tre lezioni della prima gara, una volta sola e solo quando servono davvero: turbo sul dritto, derapata in curva, oggetto in mano */
  let lez = store.get('lez', 0) | 0, lezT = 2.4; const LEZ = [['Turbo carico: toccalo sul dritto', 'bTurbo'], ['Curva: tieni Derapa e sterza, poi lascia', 'bDrift'], ['Hai un oggetto: toccalo per usarlo', 'bItem']];
  function lezione() {
    const r = me; if (lez === 7 || st !== 'race' || !r.human || window.__auto) return; if (r.dl >= 1 && !(lez & 2)) store.set('lez', lez |= 2); if (time < lezT) return; if (r.air || r.stun > 0 || r.path.kind === 'rail') return;
    r.path.at(r.s + 26, F2); const k = Math.abs(F2.k), i = !(lez & 2) && k > .008 && r.mode === 'strada' ? 1 : !(lez & 4) && r.item ? 2 : !(lez & 1) && k < .005 && r.en >= 25 && r.boost <= 0 ? 0 : -1; if (i < 0) return;
    store.set('lez', lez |= 1 << i); lezT = time + 5.5; UI.lesson(...LEZ[i], time + 3.8);
  }

  /* ---------- schermate ---------- */
  const show = s => { document.body.dataset.s = s; };
  const preview = () => loadAsync(sel.track).then(ok => { if (ok && st === 'menu') { grid(true); camP.set(0, 0, 0); } }, e => console.error(e));
  function menu() { st = 'menu'; Snd.hold = false; Snd.wake(); Snd.stop(); /* uscendo dalla pausa l'audio restava sospeso */ Snd.engine(0, 0, 0); show('menu'); UI.menu(); return preview(); }
  const paintMenu = () => UI.paint();
  function start(e, slots, mine) { if (net.on && !slots) return; if (st === 'pause') st = 'menu'; Snd.hold = false; Snd.wake(); if (slots) UI.leaveCup(); Snd.init(); if (isOn(sel.track)) return go(slots, mine); st = 'load'; show('race');
    return loadAsync(sel.track).then(ok => { if (!ok || st !== 'load') return false; go(slots, mine); return true; }, e => { console.error(e); if (st === 'load') menu(); return false; }); }
  function go(slots, mine) { UI.accent(track.def); slots ? gridNet(slots, mine) : grid(false); time = track.now = 0; lookBack = false; hs.lag = 0; ghost(); lezT = 2.4; cd = 3.6; cdN = 9; st = 'count'; lapT.n = lapT.t = lapT.best = 0; UI.hud.reset(me); cx = me.x; ch = 0; cz = kf = 0; camP.set(0, 0, 0); fov = 100; show('race'); UI.coach(!store.get('seen2', 0)); store.set('seen2', 1); store.set('seen', 1); Snd.music(UI.tune(track.def)); interact(0); drawHud(0); drawMap(); }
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
  let prevSt; function pause(on) { if (on) release(); $('restart').hidden = net.on; if (net.on) { if (on && document.hidden) return; if (st === 'race' || st === 'count' || st === 'end' && !on && results && results.t > 0) show(on ? 'pause' : 'race'); return; } if (on && (st === 'race' || st === 'count')) { prevSt = st; st = 'pause'; show('pause'); Snd.hold = true, Snd.ctx && Snd.ctx.suspend(); } else if (!on && st === 'pause') { st = prevSt; show('race'); Snd.hold = false, Snd.wake(); lastT = 0; } }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { release(); pause(true); } });
  function finish() { st = 'end'; release(); me.human = false; classifica(); lapMark(me.finL); const id = track.def.id, b = store.get('best.' + id, 0), rec = !b || me.fin < b; if (rec && LAPS === (track.laps || track.def.laps || 3)) store.set('best.' + id, me.fin); saveGhost(); /* online l'arrivo di un altro può essere ancora in viaggio: il posto lo dice la schermata finale */ say(net.on || me.pl > 3 ? 'Arrivo!' : me.pl === 1 ? 'Vittoria!' : 'Sul podio!', 'big'); Snd.play('win'); orbit = 0; for (let i = 0; i < 80; i++) fx.emit(me.w.x + (Math.random() - .5) * 12, me.w.y + 4 + Math.random() * 5, me.w.z + (Math.random() - .5) * 12, me.f.x * 40, Math.random() * 6, me.f.z * 40, [0xff5436, 0xffd21f, 0x2ff0c8, 0xffffff][i % 4], .6, 2, 7); results = { rec, t: 2.2 }; }
  const resO = () => ({ me, riders, place: me.pl, rec: !!(results && results.rec), lap: lapT.best, time, net: net.on, track: track.def, laps: LAPS, tricks: play.myTricks || 0, dist: Math.round(track.len * LAPS), secrets: [...me.secs], ghost: ghD });
  const listResults = () => UI.list(resO());
  /* fantasma della prova a tempo: 6 campioni al secondo [percorso, s*10, x*10, h*10] */
  let listT = 0, ghR = null, ghP = null, ghD = null, ghS = [], ghT = 0; const GH = 1 / 6, gKey = () => 'fant.' + track.def.id + '.' + LAPS;
  function ghost() { ghS = []; ghT = 0; ghD = ghP = null; if (sel.mode !== 'time' || net.on || sel.ghost === false) return; const g = store.get(gKey(), null); if (!g || !Array.isArray(g.d) || g.d.length < 40) return; ghP = g.d; ghR = mkRider(lookMe(g.av, g.bd, 'fantasma'), 7, false); ghR.s = track.len - 8; ghR.lap = -1; for (const m of [ghR.mesh.mat, ghR.mesh.omat]) if (m) { m.transparent = true; m.opacity = .42; } scene.add(ghR.mesh.root); }
  function ghostStep(dt) {
    if (sel.mode !== 'time' || net.on) return; if (st === 'race' && (ghT -= dt) <= 0) { ghT += GH; const P = track.paths; ghS.push(P.indexOf(me.path), Math.round(me.s * 10), Math.round(me.x * 10), Math.round(me.h * 10)); }
    if (!ghR || st === 'count') return; const q = time / GH, i = Math.min(ghP.length / 4 - 2, q | 0) * 4, f = Math.min(1, q - (q | 0)), p = track.paths[ghP[i]]; if (!p) return; let a = ghP[i + 1] / 10, b = ghP[i + 5] / 10; if (ghP[i + 4] !== ghP[i]) b = a; if (p === track.main) { if (b < a - p.len / 2) b += p.len; }
    const r = ghR; r.path = p; r.s = lerp(a, b, f); if (p === track.main) r.s %= p.len; const x = lerp(ghP[i + 2], ghP[i + 6], ghP[i + 4] === ghP[i] ? f : 0) / 10; r.th = damp(r.th, clamp((x - r.x) / Math.max(.01, dt) / 57, -.4, .4), 8, dt); r.x = x; r.h = lerp(ghP[i + 3], ghP[i + 7], ghP[i + 4] === ghP[i] ? f : 0) / 10; r.v = 50; r.air = r.h > 1.2; place3D(r, dt); r.mesh.root.visible = r.w.distanceToSquared(me.w) > 9;
  }
  function saveGhost() { if (sel.mode !== 'time' || net.on || ghS.length < 40) return; const o = store.get(gKey(), null); ghD = { t: me.fin, av: me.av, bd: me.bd, d: ghS }; if (!o || !(o.t <= me.fin)) store.set(gKey(), ghD); }
  function showResults() { interact(0); UI.results(resO()); show('end'); Snd.music(UI.tune(track.def), true); }

  /* ---------- ciclo ---------- */
  let lastT = 0, acc = 0, frames = 0, slow = 0;
  function sim(dt) {
    if (st === 'count') { if (net.on && net.go) { net.go = false; net.hold = false; cd = 4.2; } else if (net.on && net.hold && !play.fresh && cd - dt < 4.25) { cd = 4.25 + dt; net.pronto = true; } if (play.fresh) { play.fresh = false; cd = 4.2 + (window.Intro ? Intro.start(track, net.on) : 0); play.announce(); } cd -= dt; if (window.Intro && Intro.skipped && cd > 4.2) cd = 4.2; const n = Math.ceil(cd); if (n !== cdN && n <= 3) { cdN = n; if (n > 0) { say(String(n), 'big'); Snd.play('count'); } } if (cd <= 0) { st = 'race'; say('Via!', 'big'); Snd.play('go'); for (const r of riders) if (!r.rem) play.launchStart(r); } }
    if (st === 'race' || st === 'end') time += dt; track.now = wc();
    if (st !== 'menu') { lookBack = st === 'race' && !!(window.__back || inp.k.KeyB); const live = st === 'count' || (me.human && !window.__auto); if (live) readInput(dt); for (const r of riders) if (!r.rem && (r !== me || !live)) { if (st !== 'count') think(r, dt); } if (st === 'count') { me.held = me.c.jump; me.ch = me.c.jump ? Math.min(1, me.ch + dt / .8) : 0; } const n = Math.max(1, Math.ceil(dt * 60 - .1)); for (let i = 0; i < n; i++) { subT = dt * (n - 1 - i) / n; for (const r of riders) if (st !== 'count') r.rem ? net.drive(r, dt / n) : step(r, dt / n); if (st !== 'count') interact(dt / n); } }
    if (st === 'end' && results && results.t <= 0 && (listT += dt) > .5) { listT = 0; listResults(); }
    if (results && results.t > 0) { results.t -= dt; if (results.t <= 0) showResults(); }
  }
  function frame(t) { requestAnimationFrame(frame); draw(t); }
  /* piena qualità solo per me e per i due rivali più vicini alla camera (entro 32 m); chi ce l'ha la tiene finché un altro non è nettamente più vicino */
  function lods() { let a = null, b = null, da = 1024, db = 1024; for (const r of riders) { if (r === me) continue; const d = r.w.distanceToSquared(cam.position) * (r.lod ? 1 : .7); if (d < da) { b = a; db = da; a = r; da = d; } else if (d < db) { b = r; db = d; } } for (const r of riders) r.lod = r !== a && r !== b; }
  const fo = {}, focus = () => { fo.path = me.path; fo.s = me.s; fo.w = me.w; fo.lap = Math.max(0, me.lap); return fo; };
  function draw(t) {
    window.__lf = t; const raw = lastT ? (t - lastT) / 1000 : .016; lastT = t; if (st === 'pause') return; const dt = clamp(raw, 0, .05) * FX.ts(raw, net.on); now += dt; if (window.__stage && st === 'menu') { window.__stage(dt); return; } if (!world || !riders.length || st === 'load') return;
    /* risoluzione adattiva (prima del disegno, o il canvas ridimensionato resterebbe vuoto un fotogramma): se il telefono fatica, scende da sola; se respira, risale */
    if (st === 'race' && raw < .2) { acc += raw; frames++; if (acc >= 2 || acc >= .8 && acc / frames > .034) { const a = acc / frames; if (a > .02 && dpr > 1) { dpr = Math.max(1, dpr * .87); resize(); slow++; } else if (a > .02 && FX.drop()) slow++; else if (a > .02 && dpr > .85) { dpr = Math.max(.85, dpr * .87); resize(); slow++; } else if (a < .0172 && dpr < dprMax && slow < 3) { dpr = Math.min(dprMax, dpr * 1.06); resize(); } acc = frames = 0; } }
    sim(dt); lods(); for (const r of riders) if (st !== 'menu' || r === me) place3D(r, dt); ghostStep(dt); camera(dt); fx.update(dt); drawObjects(); guida(dt); if (wm() === 'nebbia') world.fogMul = .4; world.update(now, dt, cam, window.Intro && st === 'count' && Intro.fo || focus()); if (st === 'race' || st === 'count') drawHud(dt); else if (msgT > 0) { msgT -= dt; if (msgT <= 0) hud.msg.className = ''; }
    if (Snd.ctx && st !== 'menu') Snd.engine(st === 'end' ? me.v * .5 : me.v, me.boost > 0 ? 1 : 0, me.path.kind === 'rail' && me.h === 0);
    flash = Math.max(0, flash - dt * 1.6); $('flash').style.opacity = reduce ? 0 : flash; net.frame(now); FX.render(st === 'race' || st === 'count' ? camL : null, st === 'menu' ? null : me);
  }
  window.__g = { get wt() { return wt(); }, get wc() { return wc(); }, portraits, play, lookOf, lookMe, resize, mine, avOk, bdOk, gridNet, camera, inp, readInput, get laps() { return LAPS; }, net, F, switchTo, hurt, say, show, grid, store, clamp, damp, menuOnly: menu, tick: () => draw(performance.now()), draw, flash() { flash = .5; Snd.play('zap'); }, get now() { return now; }, vis: r => r.mesh.root.visible, get me() { return me; }, get riders() { return riders; }, get track() { return track; }, get st() { return st; }, get time() { return time; }, ren, scene, cam, sel, start, sim, step, think, fx, loadTrack, menu, loadAsync, setDpr(v) { dpr = dprMax = v; resize(); } };
  const boot = () => { UI.mount({ sel, store, DIFF, show, menu, start: () => start(), grid: () => grid(true), preview: () => preview(), quality(q) { dprMax = q === 'bassa' ? 1 : Math.min(devicePixelRatio || 1, q === 'alta' ? 2.5 : touch ? 1.75 : 2); dpr = dprMax; slow = 0; resize(); } }); menu(); booted = true; requestAnimationFrame(frame); $('load').hidden = true; if (typeof AVATAR === 'undefined') setTimeout(portraits, 400); /* i ritratti veri li fa AVATAR.portrait, fuori schermo */ };
  (document.fonts && document.fonts.load ? Promise.race([document.fonts.load('italic 800 40px Kanit'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(boot, boot);
}
