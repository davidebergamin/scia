/* Scia: gara, fisica, IA, camera, comandi e interfaccia. Three.js puro, nessun motore. */
{
  const $ = i => document.getElementById(i), G = 27, BASE = 62, LAPS = 3, N = 8;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('scia.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('scia.' + k, JSON.stringify(v)); } catch { } } };
  const DIFF = [{ n: 'Facile', k: .9, b: .25 }, { n: 'Normale', k: .965, b: .55 }, { n: 'Folle', k: 1.015, b: 1 }];
  const sel = { rider: clamp(store.get('rider', 0) | 0, 0, 7), track: clamp(store.get('track', 0) | 0, 0, 2), diff: clamp(store.get('diff', 1) | 0, 0, 2) };
  const ITEMS = { impulso: 'Impulso', scudo: 'Scudo', mina: 'Mina', nova: 'Nova', emp: 'Scossa' };
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* aggancio online: net.js riempie questi campi. r.rem = rider guidato da un altro telefono */
  const net = { on: false, ev() { }, begin: null, frame() { }, drive() { }, back() { } };

  /* ---------- renderer ---------- */
  const canvas = $('c'), touch = matchMedia('(pointer:coarse)').matches;
  let dpr = Math.min(devicePixelRatio || 1, touch ? 1.75 : 2), dprMax = dpr;
  const ren = new THREE.WebGLRenderer({ canvas, antialias: dpr < 2.5, powerPreference: 'high-performance', stencil: false });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 1, .3, 2600);
  const resize = () => { const w = innerWidth, h = innerHeight; ren.setPixelRatio(dpr); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();

  /* ---------- effetti: particelle, scie, ombre, oggetti ---------- */
  const fx = (() => {
    const M = 420, pos = new Float32Array(M * 3), col = new Float32Array(M * 4), siz = new Float32Array(M), vel = new Float32Array(M * 3), life = new Float32Array(M), max = new Float32Array(M), gr = new Float32Array(M), s0 = new Float32Array(M); let h = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('col', new THREE.BufferAttribute(col, 4)); g.setAttribute('siz', new THREE.BufferAttribute(siz, 1));
    const mt = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: { value: 600 } }, vertexShader: 'attribute vec4 col;attribute float siz;varying vec4 c;uniform float px;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(90.,siz*px/max(.5,-m.z));}', fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);if(d>.5||c.a<.01)discard;gl_FragColor=vec4(mix(vec3(1.),c.rgb,smoothstep(.05,.3,d)),c.a*smoothstep(.5,.36,d));\n#include <colorspace_fragment>\n}' });
    const p = new THREE.Points(g, mt); p.frustumCulled = false; p.renderOrder = 5; scene.add(p); const cc = new THREE.Color();
    return {
      mt, emit(x, y, z, vx, vy, vz, c, s, l, grav = 0) { const i = h; h = (h + 1) % M; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz; cc.set(c); col[i * 4] = cc.r; col[i * 4 + 1] = cc.g; col[i * 4 + 2] = cc.b; col[i * 4 + 3] = 1; s0[i] = s; life[i] = max[i] = l; gr[i] = grav; },
      burst(v, n, c, sp, s, l, grav, base) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.random() * 2 - 1, q = Math.sqrt(1 - b * b), k = sp * (.4 + Math.random() * .6); this.emit(v.x, v.y, v.z, Math.cos(a) * q * k + (base ? base.x : 0), Math.abs(b) * k + (base ? base.y : 0), Math.sin(a) * q * k + (base ? base.z : 0), Array.isArray(c) ? c[i % c.length] : c, s * (.6 + Math.random() * .8), l * (.5 + Math.random() * .5), grav); } },
      update(dt) { for (let i = 0; i < M; i++) { if (life[i] <= 0) { siz[i] = 0; col[i * 4 + 3] = 0; continue; } life[i] -= dt; const k = Math.max(0, life[i] / max[i]); vel[i * 3 + 1] -= gr[i] * dt; pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt; siz[i] = s0[i] * (.35 + .65 * k); col[i * 4 + 3] = Math.min(1, k * 2); } for (const n of ['position', 'col', 'siz']) g.attributes[n].needsUpdate = true; }
    };
  })();
  const TR = 26, trails = (() => {
    const n = N * TR * 2, pos = new Float32Array(n * 3), col = new Float32Array(n * 4), idx = []; for (let r = 0; r < N; r++) for (let i = 0; i < TR - 1; i++) { const a = (r * TR + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('col', new THREE.BufferAttribute(col, 4)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec4 col;varying vec4 c;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);c.a*=smoothstep(2.5,11.,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;void main(){gl_FragColor=c;\n#include <colorspace_fragment>\n}' })); m.frustumCulled = false; m.renderOrder = 3; scene.add(m);
    return { pos, col, g, m };
  })();
  const blobTex = canvasTex(64, 64, (g) => { const q = g.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, 'rgba(10,14,24,.62)'); q.addColorStop(.6, 'rgba(10,14,24,.35)'); q.addColorStop(1, 'rgba(10,14,24,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
  const im = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const shadows = im(new THREE.PlaneGeometry(1.7, 3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), N);
  const bodyMat = glowPatch(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const boxG = new Geo(); boxG.add(new THREE.OctahedronGeometry(.8), 0xffffff, { glow: .35 }).add(new THREE.TorusGeometry(1.25, .1, 6, 24), 0xff5436, { glow: .7 }).add(new THREE.TorusGeometry(1.25, .1, 6, 24), 0xffd21f, { glow: .7, r: [0, 1.57, 0] });
  const boxes = im(boxG.build(), bodyMat, 60), orbs = im(new Geo().add(new THREE.OctahedronGeometry(.42), 0x2ff0c8, { glow: .7, s: [.8, 1.3, .8] }).build(), bodyMat, 260);
  const mineG = new Geo(); mineG.add(new THREE.SphereGeometry(.7, 12, 9), 0x2a2430).add(new THREE.TorusGeometry(.75, .12, 6, 18), 0xff2f4f, { glow: 1.2, r: [1.57, 0, 0] }); for (let i = 0; i < 6; i++) { const a = i * 1.047; mineG.add(new THREE.ConeGeometry(.16, .5, 5), 0xff2f4f, { glow: .5, r: [0, 0, a], t: [-Math.sin(a) * .85, Math.cos(a) * .85, 0] }); }
  const mines = im(mineG.build(), bodyMat, 24), shots = im(new Geo().add(new THREE.SphereGeometry(.55, 12, 9), 0x6ff5ff, { glow: 1 }).add(new THREE.TorusGeometry(.95, .1, 6, 20), 0xffffff, { glow: 1 }).build(), bodyMat, 12);
  const shields = im(new THREE.IcosahedronGeometry(1.75, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying float f;void main(){vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);vec3 n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);f=1.-abs(dot(n,normalize(-m.xyz)));gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float f;void main(){gl_FragColor=vec4(mix(vec3(.3,1.,.85),vec3(1.),f*f),.1+pow(f,2.2)*.8);}' }), N);
  /* linee di velocità: un cono davanti alla camera, visibile solo quando serve */
  const speedM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t,a;float h(float n){return fract(sin(n*91.7)*4375.5);}void main(){float c=floor(u.x*90.),r=h(c);float y=fract(u.y*.7+t*(1.6+r*2.)+r*7.);float l=smoothstep(.0,.25,y)*smoothstep(.5,.3,y)*step(.62,r)*smoothstep(.5,.15,abs(fract(u.x*90.)-.5));gl_FragColor=vec4(1.,1.,1.,l*a*smoothstep(0.,.35,u.y));}' });
  const speedL = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 5.5, 14, 32, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -7), speedM); speedL.frustumCulled = false; speedL.renderOrder = 9; cam.add(speedL); scene.add(cam);

  /* ---------- stato ---------- */
  let track, world, riders = [], me, st = 'menu', time = 0, now = 0, cd = 0, cdN = 9, boxL = [], orbL = [], mineL = [], shotL = [], shake = 0, flash = 0, orbit = 0, results = null, tipQ = [], place = 1;
  const F = newFrame(), F2 = newFrame(), F3 = newFrame(), mat = new THREE.Matrix4(), v1 = new V3(), v2 = new V3(), q1 = new THREE.Quaternion(), camP = new V3(), camL = new V3(), camU = new V3(0, 1, 0), O0 = new THREE.Matrix4().makeScale(0, 0, 0);

  function mkRider(d, i, human) {
    return { d, i, human, st: d.st, mesh: new RiderMesh(d), path: track.main, s: 0, x: 0, h: 0, v: 0, vy: 0, g: 0, air: false, th: 0, lap: 0, en: 40, boost: 0, bk: 1, ch: 0, held: false, drift: 0, dl: 0, trick: null, tn: 0, chain: 0, stun: 0, inv: 0, fall: false, slip: 0, item: null, shield: 0, emp: 0, fin: 0, prog: 0, roll: 0, off: new V3(), w: new V3(), f: new V3(0, 0, 1), u: new V3(0, 1, 0), rt: new V3(1, 0, 0), hist: [], c: { steer: 0, sy: 0, jump: false, je: false, drift: false, be: false, ie: false }, ai: { x: (i % 4 - 1.5) * 4, t: 0, kid: -1, it: 3 + Math.random() * 4, sk: 0, plan: {} }, tq: new THREE.Quaternion(), dbg: 0 };
  }
  function clearRace() { for (const r of riders) { scene.remove(r.mesh.root); r.mesh.dispose(); } riders = []; mineL = []; shotL = []; results = null; }
  function loadTrack(i) {
    if (track && track.def === TRACKS[i]) return; if (world) { scene.remove(world.group); world.dispose(); }
    track = buildTrack(TRACKS[i]); world = buildWorld(track); scene.add(world.group); const p = TRACKS[i].pal; scene.fog = new THREE.Fog(p.fog, 170, 1250); ren.setClearColor(p.mid);
    boxL = []; for (const u of track.def.boxes) { const s = track.main.sOf(u); for (const x of [-6, -2, 2, 6]) boxL.push({ path: track.main, s, x, t: 0 }); } for (const k of track.main.kids) if (k.kind === 'high') boxL.push({ path: k, s: k.len * .5, x: 0, t: 0 });
    orbL = []; const L = track.main.len; for (let a = 60; a < L - 60 && orbL.length < 200; a += 92) { const x = Math.sin(a * .7) * 6; for (let j = 0; j < 5; j++) if (!track.main.hole(a + j * 6)) orbL.push({ path: track.main, s: a + j * 6, x: clamp(x + j * Math.cos(a) * 1.2, -8, 8), t: 0 }); }
    for (const k of track.main.kids) if (k.kind !== 'rail') for (let j = 0; j < 9 && orbL.length < 258; j++) orbL.push({ path: k, s: k.len * (.25 + j * .06), x: Math.sin(j) * 2.4, t: 0 });
    mapInit();
  }
  function grid(preview) {
    clearRace(); const order = [...RIDERS.keys()].filter(i => i !== sel.rider); order.splice(5, 0, sel.rider);
    order.forEach((ri, i) => { const r = mkRider(RIDERS[ri], i, ri === sel.rider); r.s = track.len - 8 - i * 5.5; r.lap = -1; r.x = i % 2 ? 3.6 : -3.6; scene.add(r.mesh.root); riders.push(r); if (r.human) me = r; });
    if (preview) { me.s = track.len - 22; me.x = 0; for (const r of riders) if (r !== me) r.mesh.root.visible = false; }
    boxL.forEach(b => b.t = 0); orbL.forEach(b => b.t = 0); track.main.kids.forEach(k => { if (k.glass) { k.glass.broken = 0; k.glass.mesh.visible = true; } }); for (const r of riders) place3D(r, .016);
  }

  function gridNet(slots, mine) {
    clearRace(); slots.forEach((q, i) => { const r = mkRider(RIDERS[q.ri], i, i === mine); r.nm = q.nm; r.own = q.o; r.s = track.len - 8 - i * 5.5; r.lap = -1; r.x = i % 2 ? 3.6 : -3.6; r.prog = r.lap * track.len + r.s; scene.add(r.mesh.root); riders.push(r); if (i === mine) me = r; });
    boxL.forEach(b => b.t = 0); orbL.forEach(b => b.t = 0); track.main.kids.forEach(k => { if (k.glass) { k.glass.broken = 0; k.glass.mesh.visible = true; } }); for (const r of riders) place3D(r, .016);
  }

  /* ---------- movimento lungo i percorsi ---------- */
  const worldOf = (r, out) => { r.path.at(r.s, F3); return out.copy(F3.p).addScaledVector(F3.r, r.x).addScaledVector(F3.u, r.h); };
  function switchTo(r, path, s, x, h) { worldOf(r, v1); r.path = path; r.s = s; r.x = x; r.h = h; worldOf(r, v2); r.off.add(v1).sub(v2); if (r.off.lengthSq() > 900) r.off.set(0, 0, 0); r.g = 0; }
  function advance(r, ds) {
    const p = r.path;
    if (p === track.main) {
      for (const k of p.kids) {
        const d = r.s - k.s0; if (k.kind === 'rail') { if (d > -4 && d < 26 && r.air && r.h > .25 && r.h < 5 && Math.abs(r.x - k.x0) < 3.4 && !r.fall && !r.stun) { switchTo(r, k, Math.max(0, d), 0, 0); r.air = false; r.vy = 0; r.g = 0; endTrick(r, true); if (r === me) { say('Rail!', 'good'); Snd.play('land'); shake = .2; } return advance(r, ds); } }
        else if (d <= 0 && d + ds > 0 && Math.abs(r.x - k.x0) < k.hw + .4 && (k.kind === 'high' ? r.h > k.y0 - 2 : r.h < 5)) { switchTo(r, k, d + ds, clamp(r.x - k.x0, -k.hw, k.hw), k.kind === 'high' ? Math.max(0, r.h - k.y0) : r.h); if (k.kind === 'high' && r.h > 0) r.air = true; if (r === me) say(k.kind === 'high' ? 'Strada alta!' : 'Scorciatoia!', 'good'); return; }
      }
      r.s += ds; if (r.s >= p.len) { r.s -= p.len; r.lap++; onLap(r); }
    } else {
      r.s += ds; if (p.glass && !p.glass.broken && r.s >= p.glass.s && r.s - ds < p.glass.s) smash(r, p);
      if (r.s >= p.len) { const over = r.s - p.len, rail = p.kind === 'rail'; r.s = p.len; switchTo(r, track.main, p.s1 + over, r.x + p.x1, r.h + p.y1); if (rail) { r.air = true; r.vy = 9; r.trick = null; r.boost = Math.max(r.boost, .5); } else { r.h = r.air ? r.h : 0; } }
    }
  }
  function smash(r, k, quiet) { if (!quiet) net.ev({ k: 'g', i: track.main.kids.indexOf(k), r: r.i }); k.glass.broken = 9; k.glass.mesh.visible = false; k.at(k.glass.s, F3); v1.copy(F3.p).addScaledVector(F3.u, 2); fx.burst(v1, 46, [0xd9fff6, 0xffffff, 0x8ff0dc], 24, .7, 1, 22, v2.copy(F3.t).multiplyScalar(r.v * .7)); if (r.boost <= 0) { r.v *= .5; if (r === me) say('Serve il turbo!', 'bad'); } if (r === me) { Snd.play('glass'); shake = .6; if (r.boost > 0) say('Sfondato!', 'good'); } }
  function onLap(r) { if (r.lap === 0) return; if (r.lap >= LAPS) { if (!r.fin) { r.fin = time; if (r === me) finish(); } return; } if (r === me) { Snd.play('lap'); say(r.lap === LAPS - 1 ? 'Ultimo giro!' : 'Giro ' + (r.lap + 1), 'big'); if (r.lap === LAPS - 1) Snd.play('go'); } }
  const mainS = r => r.path === track.main ? r.s : r.path.s0 + (r.path.s1 - r.path.s0) * r.s / r.path.len;

  /* ---------- fisica ---------- */
  function hurt(r, kind) { if (r.inv > 0 || r.stun > 0) return false; if (r.shield > 0) { r.shield = 0; r.inv = .6; if (r === me) { Snd.play('shield'); say('Parato!', 'good'); } return false; } r.stun = kind === 'emp' ? .7 : 1.05; r.v *= .35; r.boost = 0; r.ch = 0; r.dl = 0; r.drift = 0; r.trick = null; r.chain = 0; fx.burst(r.w, 22, [0xffffff, r.d.glow, 0xffd21f], 11, .6, .7, 10, v1.copy(r.f).multiplyScalar(r.v)); if (r === me) { Snd.play(kind === 'emp' ? 'zap' : 'hit'); shake = 1; vib(60); } return true; }
  function doBoost(r, t, k = 1) { r.boost = Math.max(r.boost, t); r.bk = k; }
  function endTrick(r, ok) {
    if (r.trick) { if (r.trick.t > .72 || ok) r.chain++; else { r.trick = null; r.chain = 0; r.v *= .5; r.stun = .45; if (r === me) { say('Atterraggio storto!', 'bad'); Snd.play('hit'); shake = .7; } return; } }
    r.trick = null; if (r.chain) { const n = r.chain; r.en = Math.min(100, r.en + 14 * n + (n > 1 ? 6 * n : 0)); doBoost(r, .35 + .3 * n, .9); if (r === me) { say(['', 'Pulito!', 'Doppio!', 'Triplo!', 'Quadruplo!'][Math.min(n, 4)] + ' +' + (14 * n) + ' aria', 'good'); Snd.play('good'); } fx.burst(r.w, 8 + n * 5, [r.d.glow, 0xffffff], 12, .24, .45, 10, v1.copy(r.f).multiplyScalar(r.v * .85)); } r.chain = 0;
  }
  function startTrick(r) {
    const c = r.c, x = c.steer, y = c.sy, T = Math.abs(x) > .35 && Math.abs(x) > Math.abs(y) ? (x > 0 ? ['Spin 360', 0, -1] : ['Spin 360', 0, 1]) : y > .35 ? ['Front flip', 1, -1] : y < -.35 ? ['Backflip', 1, 1] : ['Avvitamento', 2, (r.tn % 2 ? 1 : -1)];
    r.trick = { n: T[0], ax: T[1], dir: T[2], t: 0 }; r.tn++; if (r === me) { say(T[0], 'trick'); Snd.play('trick'); }
  }
  function useItem(r) {
    const it = r.item; if (!it || r.stun > 0) return; r.item = null; const m = r === me;
    if (it === 'scudo') { r.shield = 7; m && Snd.play('shield'); }
    if (it === 'nova') { r.en = 100; doBoost(r, 2.6, 1.12); m && (Snd.play('boost'), say('Nova!', 'big')); }
    if (it === 'mina') { { const id = r.i + '-' + Math.random().toString(36).slice(2, 7), q = { path: r.path, s: Math.max(1, r.s - 4), x: r.x, o: r, t: 40, id }; mineL.push(q); net.ev({ k: 'm', id, r: r.i, p: track.paths.indexOf(q.path), s: +q.s.toFixed(1), x: +q.x.toFixed(1) }); } if (mineL.length > 22) mineL.shift(); m && Snd.play('mine'); }
    if (it === 'impulso') { let tg = null, bd = 1e9; for (const q of riders) { const d = q.prog - r.prog; if (q !== r && !q.fin && d > 2 && d < bd) { bd = d; tg = q; } } if (shotL.length < 12) shotL.push({ path: r.path, s: r.s + 3, x: r.x, h: r.h, lap: 0, o: r, tg, t: 5 }); net.ev({ k: 's', r: r.i, g: tg ? tg.i : -1, p: track.paths.indexOf(r.path), s: +r.s.toFixed(1), x: +r.x.toFixed(1) }); m && Snd.play('shot'); }
    if (it === 'emp') { net.ev({ k: 'e', r: r.i, g: Math.round(r.prog) }); for (const q of riders) if (q !== r && !q.rem && !q.fin && q.prog > r.prog) hurt(q, 'emp'); flash = .5; Snd.play('zap'); m && say('Scossa a tutti!', 'big'); }
  }
  function giveItem(r) { if (r.item) return; const p = riders.indexOf(r) >= 0 ? r.pl || 4 : 4, q = Math.random(); r.item = p <= 2 ? (q < .45 ? 'mina' : q < .8 ? 'scudo' : 'impulso') : p <= 5 ? (q < .42 ? 'impulso' : q < .65 ? 'mina' : q < .85 ? 'scudo' : 'nova') : (q < .38 ? 'nova' : q < .72 ? 'impulso' : q < .88 ? 'emp' : 'scudo'); if (r === me) { Snd.play('box'); hudItem(); } }

  function step(r, dt) {
    const c = r.c, p = r.path, rail = p.kind === 'rail'; p.at(r.s, F);
    r.stun = Math.max(0, r.stun - dt); r.inv = Math.max(0, r.inv - dt); r.shield = Math.max(0, r.shield - dt); r.boost = Math.max(0, r.boost - dt);
    const go = st !== 'count', stun = r.stun > 0, steer = stun ? 0 : c.steer;
    /* turbo, oggetti */
    if (go && c.be && !stun) { if (r.en >= 25 && r.boost < .9) { r.en -= 25; doBoost(r, 1.45); if (r === me) { Snd.play('boost'); vib(20); shake = Math.max(shake, .25); } fx.burst(v2.copy(r.w).addScaledVector(r.f, -1.4), 12, [r.d.glow, 0xffffff], 9, .3, .35, 0, v1.copy(r.f).multiplyScalar(r.v * .55)); } else if (r === me && r.en < 25) { say('Aria finita: fai trick!', 'bad'); } } c.be = false;
    if (c.ie) { go && useItem(r); c.ie = false; if (r === me) hudItem(); }
    /* velocità */
    const ai = r.human ? 1 : r.ai.k || 1; let top = BASE * r.st.top * ai * (1 + r.slip * .13); if (r.boost > 0) top = 90 * r.bk * lerp(1, ai, .6); if (rail) top = Math.max(top, 74); if (stun) top = 22; top *= 1 - F.t.y * .13; if (r.drift) top *= .97; if (!go) top = 0;
    r.v += (top - r.v) * (1 - Math.exp(-(r.v < top ? (r.boost > 0 ? 4.5 : 1.15 * r.st.acc) : (r.boost > 0 ? 3 : 1.1)) * dt)); if (r.v < .05) r.v = 0;
    /* derapata */
    if (go && !rail && !r.air && c.drift && !stun && r.v > 30) { if (!r.drift && Math.abs(steer) > .18) { r.drift = Math.sign(steer); r.dl = 0; } if (r.drift) r.dl = Math.min(3, r.dl + dt * (1.1 + Math.max(0, steer * r.drift) * .55)); }
    else if (r.drift) { const l = Math.floor(r.dl); r.drift = 0; r.dl = 0; if (!stun && !r.air && l >= 1) { doBoost(r, .35 + l * .42, .94 + l * .03); r.en = Math.min(100, r.en + l * 5); if (r === me) { say(['', 'Mini turbo', 'Super turbo', 'Ultra turbo'][l], 'good'); Snd.play('pad'); } } }
    /* sterzo: la curva spinge verso l'esterno, tu la contrasti */
    const tgt = rail ? 0 : (r.drift ? r.drift * .2 + steer * .5 : steer * .42) * r.st.grip * (r.air ? .7 : 1); r.th = damp(r.th, tgt, r.air ? 4 : 9, dt);
    if (!rail) { r.x += r.v * Math.sin(r.th) * dt - (r.air ? .05 : r.drift ? .06 : .105) * F.k * r.v * r.v * dt; const lim = p.hw - .55; if (Math.abs(r.x) > lim) { const hit = Math.abs(r.th) > .12 || Math.abs(r.x) > lim + .3; r.x = clamp(r.x, -lim, lim); if (!r.air) { r.v -= r.v * .55 * dt; r.scr = .12; if (r === me && hit && now - r.dbg > .35) { r.dbg = now; Snd.play('bump'); shake = Math.max(shake, .22); } } } } else { r.x = 0; r.en = Math.min(100, r.en + 17 * dt); }
    /* salto */
    if (rail) { if (c.je && !r.trick) { startTrick(r); r.vy = 5; r.h = .02; } c.je = false; if (r.vy || r.h > 0) { r.vy -= 16 * dt; r.h = Math.max(0, r.h + r.vy * dt); if (r.h === 0) { r.vy = 0; } } }
    else if (!r.air) { if (go && c.jump && !stun) { r.held = true; r.ch = Math.min(1, r.ch + dt / .65); } else if (r.held) { r.held = false; if (go && !stun) { r.vy = 8.4 + r.ch * 7; r.air = true; r.h += .05; if (r === me) Snd.play('jump'); } r.ch = 0; } c.je = false; }
    else { r.held = false; if (c.je && !r.trick && !stun && !r.fall) startTrick(r); c.je = false; }
    if (r.trick) { r.trick.t += dt / .56; if (r.trick.t >= 1) { r.trick = null; r.chain++; if (rail) endTrick(r, true); } }
    /* avanzamento */
    if (go) advance(r, r.v * Math.cos(r.th) / clamp(1 - F.k * r.x, .6, 1.5) * dt);
    /* suolo, rampe, vuoti */
    if (r.path.kind !== 'rail') {
      const g = r.path.ground(r.s, r.x), ho = r.path.hole(r.s);
      if (r.air) {
        r.vy -= G * dt; r.h += r.vy * dt; if (ho && r.h < -.6) r.fall = true;
        if (r.h <= g && r.vy < 0 && !r.fall && !ho) { const hard = r.vy < -9; r.h = g; r.air = false; r.vy = 0; endTrick(r, false); if (r === me) { if (hard) Snd.play('land'); shake = Math.max(shake, hard ? .3 : .1); } for (let i = 0; i < (hard ? 9 : 3); i++) { const a = Math.random() * 6.28; fx.emit(r.w.x, r.w.y - .4, r.w.z, r.f.x * r.v * .6 + Math.cos(a) * 6, 1.5, r.f.z * r.v * .6 + Math.sin(a) * 6, 0xffffff, .32, .35); } }
        if (r.h < -16) respawn(r);
      } else if (g < r.g - .5) { r.h = r.g; r.air = true; r.vy = Math.max(12.5, r.v * .2) + (r.held ? 2.5 + r.ch * 5.5 : 0); r.held = false; r.ch = 0; if (r === me) { Snd.play('jump'); say('Tocca Salto: trick!', 'tip'); } }
      else if (ho) { r.air = true; r.vy = 0; } else r.h = g;
      r.g = r.air ? 0 : g;
    }
    /* pad */
    if (go && r.h < 1.2) for (const d of r.path.pads) if (Math.abs(r.s - d.s) < 5.4 && Math.abs(r.x - d.x) < 3.1) { if (r.boost < .7) { doBoost(r, 1, .97); if (r === me) { Snd.play('pad'); vib(15); } } }
    r.prog = r.lap * track.len + mainS(r); r.scr = Math.max(0, (r.scr || 0) - dt);
  }
  function respawn(r) { const g = track.main.gaps.reduce((a, b) => Math.abs(b.b - r.s) < Math.abs(a.b - r.s) ? b : a, track.main.gaps[0]); r.path = track.main; r.s = g.b + 10; r.x = 0; r.h = 5; r.vy = 0; r.v = 26; r.fall = false; r.air = true; r.trick = null; r.chain = 0; r.inv = 2; r.boost = 0; r.off.set(0, 0, 0); r.hist.length = 0; if (r === me) { Snd.play('fall'); flash = .6; camP.set(0, 0, 0); } }

  /* ---------- IA ---------- */
  function think(r, dt) {
    const a = r.ai, c = r.c, p = r.path, D = DIFF[sel.diff], gap = me ? r.prog - me.prog : 0; p.at(r.s, F); p.at(r.s + 26, F2);
    const sk = [.99, 1.03, .97, 1.01, 1.02, .98, 1.0, .96][r.i]; a.k = r.human ? 1 : D.k * sk * (gap > 50 ? lerp(1, .9, clamp((gap - 50) / 150, 0, 1)) : gap < -50 ? lerp(1, 1.09, clamp((-gap - 50) / 200, 0, 1)) : 1);
    a.t -= dt; if (a.t <= 0) { a.t = 1.2 + Math.random() * 2; a.x = (Math.random() * 2 - 1) * 6.5; }
    let tx = a.x * (p.kind === 'main' ? 1 : .35) + clamp(F2.k * 220, -4.5, 4.5), hop = false, hold = false;
    if (p === track.main) for (let i = 0; i < p.kids.length; i++) { const k = p.kids[i], d = k.s0 - r.s; if (d > -20 && d < 130) { const key = r.lap + ':' + i; if (a.plan[key] == null) a.plan[key] = Math.random() < (r.human ? .8 : .22 + D.b * .3); if (a.plan[key]) { tx = k.x0; if (k.kind === 'rail' && d < 14 && Math.abs(r.x - k.x0) < 2.6 && !r.air) hop = true; if (k.kind === 'high') hold = true; if (k.glass && d < 26 && d > 0 && r.en >= 25 && r.boost < .3) c.be = true; } else if (k.kind === 'road' && Math.abs(tx - k.x0) < 5.5 && d < 60 && d > -5) tx = -k.x0 * .3; } }
    for (const m of mineL) if (m.path === p && m.s > r.s && m.s - r.s < 40 && Math.abs(m.x - tx) < 2.4) tx += m.x > 0 ? -4 : 4;
    const need = .105 * F2.k * r.v / .42; c.steer = clamp((tx - r.x) * .13 + need, -1, 1); c.sy = 0; const cv = Math.abs(F2.k) * r.v * r.v; c.drift = !r.air && cv > 42 && Math.abs(c.steer) > .3 && (r.dl > 0 || Math.random() < .05);
    if (hop) { c.jump = !r.held; } else c.jump = hold && p.ramps.some(q => q.s > r.s && q.s - r.s < 55);
    if (r.air && !r.trick) { const g = 0, tt = (r.vy + Math.sqrt(Math.max(0, r.vy * r.vy + 2 * G * Math.max(0, r.h - g)))) / G; if (tt > .7 && Math.random() < .3) { c.je = true; c.steer = Math.random() < .5 ? -1 : 1; } }
    if (p.kind === 'rail' && !r.trick && r.h === 0 && Math.random() < .015) c.je = true;
    r.en = Math.min(100, r.en + dt * (1.5 + D.b * 2.5)); if (r.en > 50 && r.boost <= 0 && Math.abs(F2.k) < .008 && Math.random() < .02 * (.5 + D.b) && time > 3) c.be = true;
    if (r.item) { a.it -= dt; if (a.it < 0) { a.it = 2 + Math.random() * 5; c.ie = true; } }
  }

  /* ---------- interazioni ---------- */
  function interact(dt) {
    riders.forEach((a, i) => {
      a.slipT = 0; if (!a.fin && !a.rem) for (const b of boxL) if (b.t <= 0 && b.path === a.path && Math.abs(b.s - a.s) < 2.4 && Math.abs(b.x - a.x) < 1.9 && a.h < 3) { b.t = 5; giveItem(a); fx.burst(a.w, 10, [0xffd21f, 0xff5436, 0xffffff], 9, .5, .4, 6, v1.copy(a.f).multiplyScalar(a.v * .8)); }
      for (let j = 0; j < riders.length; j++) if (j !== i) {
        const b = riders[j]; if (a.path !== b.path) continue; let d = b.s - a.s; if (a.path === track.main) { if (d > track.len / 2) d -= track.len; else if (d < -track.len / 2) d += track.len; } const dx = b.x - a.x;
        if (d > 4 && d < 34 && Math.abs(dx) < 2.1 && b.v > 40 && !a.air) a.slipT = 1;
        if (j > i && Math.abs(d) < 2 && Math.abs(dx) < 1.35 && Math.abs(a.h - b.h) < 1.6 && a.path.kind !== 'rail') { const s = dx >= 0 ? 1 : -1, pu = (1.35 - Math.abs(dx)) * .5; if (!a.rem) a.x -= s * pu; if (!b.rem) b.x += s * pu; const ab = a.boost > 0, bb = b.boost > 0; if (ab !== bb) { const l = ab ? b : a; if (!l.rem) l.v *= 1 - 1.6 * dt; } a.th -= s * .05; b.th += s * .05; if ((a === me || b === me) && now - (me.bt || 0) > .3) { me.bt = now; Snd.play('bump'); shake = Math.max(shake, .25); fx.burst(v1.addVectors(a.w, b.w).multiplyScalar(.5), 8, [0xffd21f, 0xffffff], 10, .35, .3, 10, v2.copy(me.f).multiplyScalar(me.v)); } }
      }
      const was = a.slip; a.slip = clamp(a.slip + (a.slipT ? dt * 1.5 : -dt * 1.2), 0, 1); if (a === me) { if (a.slip >= 1 && !a.slipB) { a.slipB = true; say('Sei in scia!', 'good'); Snd.play('scia'); } if (a.slip <= 0) a.slipB = false; } if (a.slipT) a.en = Math.min(100, a.en + dt * 5);
      if (!a.rem) for (let q = mineL.length - 1; q >= 0; q--) { const m = mineL[q]; if (m.path === a.path && Math.abs(m.s - a.s) < 1.9 && Math.abs(m.x - a.x) < 1.5 && a.h < 1.8 && !(m.o === a && m.t > 39)) { mineL.splice(q, 1); net.ev({ k: 'x', id: m.id }); hurt(a); fx.burst(a.w, 30, [0xff2f4f, 0xffd21f, 0xffffff], 15, .9, .6, 6); } }
    });
    for (const b of boxL) b.t -= dt; for (const m of mineL) m.t -= dt; for (const o of orbL) { if (o.t > 0) { o.t -= dt; continue; } if (o.path === me.path && Math.abs(o.s - me.s) < 2.2 && Math.abs(o.x - me.x) < 1.7 && me.h < 2.4) { o.t = 9; me.en = Math.min(100, me.en + 3); Snd.play('orb'); fx.burst(me.w, 4, 0x2ff0c8, 5, .35, .3, 0, v1.copy(me.f).multiplyScalar(me.v)); } }
    for (const k of track.main.kids) if (k.glass && k.glass.broken) { k.glass.broken -= dt; if (k.glass.broken <= 0) { k.glass.broken = 0; k.glass.mesh.visible = true; } }
    for (let i = shotL.length - 1; i >= 0; i--) {
      const s = shotL[i], t = s.tg; s.t -= dt; const ds = 128 * dt; if (s.path === track.main) { for (const k of track.main.kids) if (t && t.path === k && s.s <= k.s0 && s.s + ds > k.s0) { s.path = k; s.s -= k.s0; s.x -= k.x0; break; } } s.s += ds; if (s.path !== track.main && s.s > s.path.len) { s.s = s.path.s1 + s.s - s.path.len; s.x += s.path.x1; s.path = track.main; } if (s.path === track.main && s.s > track.len) s.s -= track.len;
      if (t) { s.x = damp(s.x, t.x, 5, dt); s.h = damp(s.h, t.h, 5, dt); } let dead = s.t <= 0; for (const r of riders) if (r !== s.o && r.path === s.path && Math.abs(r.s - s.s) < 3 && Math.abs(r.x - s.x) < 1.8 && Math.abs(r.h - s.h) < 3) { (r.rem ? r.shield <= 0 : hurt(r)) && s.o === me && (say('Colpito ' + (r.nm || r.d.name) + '!', 'good'), Snd.play('hit')); fx.burst(r.w, 24, [0x6ff5ff, 0xffffff], 14, .7, .5, 0); dead = true; break; } if (dead) shotL.splice(i, 1);
    }
    [...riders].sort((a, b) => (a.fin && b.fin) ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.prog - a.prog).forEach((r, i) => r.pl = i + 1);
  }

  /* ---------- posa e grafica dei rider ---------- */
  function place3D(r, dt) {
    r.path.at(r.s, F); const m = r.mesh, stn = r.stun > 0;
    r.off.multiplyScalar(Math.exp(-7 * dt)); r.roll = damp(r.roll, -r.th * 1.15 - (r.drift ? r.drift * .22 : 0), 9, dt);
    const hov = (r.path.kind === 'rail' ? .24 : .62 + Math.sin(now * 3 + r.i) * .05) - (r.held ? r.ch * .22 : 0);
    r.w.copy(F.p).addScaledVector(F.r, r.x).addScaledVector(F.u, r.h + hov).add(r.off); r.f.copy(F.t); r.u.copy(F.u); r.rt.copy(F.r);
    basis(m.root.matrix, F, r.x, r.h + hov); m.root.matrix.setPosition(r.w);
    /* pendenza su rampe e in volo */
    const g = r.path.ground(r.s, r.x), slope = !r.air && g > .02 ? .27 * Math.sqrt(g / 2.4) : r.air ? clamp(r.vy * .02, -.3, .35) : 0; r.pit = damp(r.pit || 0, slope, 10, dt);
    m.tilt.quaternion.setFromEuler(_e.set(r.pit, -r.th * 1.1 - r.drift * .38, r.roll)); m.tilt.position.set(0, 0, 0);
    if (r.trick) { const a = smooth(r.trick.t) * Math.PI * 2 * r.trick.dir; v1.set(r.trick.ax === 1 ? 1 : 0, r.trick.ax === 0 ? 1 : 0, r.trick.ax === 2 ? 1 : 0); q1.setFromAxisAngle(v1, a); m.tilt.quaternion.multiply(q1); if (r.trick.ax) { v2.set(0, .7, 0); m.tilt.position.copy(v2).sub(v2.applyQuaternion(q1)); } }
    else if (stn && r.stun > .1) { q1.setFromAxisAngle(v1.set(0, 1, 0), r.stun * 13); m.tilt.quaternion.multiply(q1); }
    m.pose({ steer: clamp(r.th / .42, -1.2, 1.2), crouch: r.held ? r.ch : 0, air: r.air, boost: r.boost > 0 ? 1 : 0, drift: r.drift, trick: r.trick ? r.trick.t : -1, hit: stn, win: st === 'end' && r === me && r.pl <= 3 ? 1 : 0, vy: r.vy, idle: st === 'menu' || st === 'count' }, dt);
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
    let n = 0; for (const r of riders) if (r.mesh.root.visible && !r.fall && !(r.path.kind === 'rail') && !r.path.hole(r.s)) { r.path.at(r.s, F); const k = clamp(1 - r.h * .06, .35, 1); basis(mat, F, r.x, r.path.ground(r.s, r.x) + .1, k); shadows.setMatrixAt(n++, mat); } shadows.count = n; shadows.instanceMatrix.needsUpdate = true;
    n = 0; for (const r of riders) if (r.shield > 0) { mat.makeTranslation(r.w.x + r.u.x * .8, r.w.y + r.u.y * .8, r.w.z + r.u.z * .8); shields.setMatrixAt(n++, mat); } shields.count = n; shields.instanceMatrix.needsUpdate = true;
    const put = (m, L, h, rot, sc = 1) => { let n = 0; for (const o of L) { if (o.t > 0 && !o.o) continue; o.path.at(o.s, F); const e = F.p; if (e.distanceToSquared(cam.position) > 90000) continue; basis(mat, F, o.x, (o.h && o.o ? o.h : 0) + h, sc); mat.multiply(_rx.makeRotationY(rot + o.s)); m.setMatrixAt(n++, mat); if (n >= m.instanceMatrix.count) break; } m.count = n; m.instanceMatrix.needsUpdate = true; };
    put(boxes, boxL, 1.7, now * 2); put(orbs, orbL, 1.1, now * 3); put(mines, mineL, .85, now * 1.5); put(shots, shotL, 1, now * 14);
    trails.g.attributes.position.needsUpdate = true; trails.g.attributes.col.needsUpdate = true;
  }

  /* ---------- camera ---------- */
  let lk = 13, cx = 0, ch = 0, cd2 = 7, cr = 0, fov = 70, spd = 0;
  function camera(dt) {
    const r = me, port = cam.aspect < 1;
    if (st === 'menu' || st === 'end') {
      orbit += dt * (st === 'end' ? .35 : reduce ? 0 : .12); r.path.at(r.s, F); const a = st === 'menu' ? 2.55 + Math.sin(orbit * 2) * .42 : orbit * 1.4 + 2.4, d = st === 'menu' ? (port ? 5 : 3.9) : (port ? 6.4 : 5.4), hg = st === 'menu' ? 1.15 : 2.1;
      v1.copy(r.w).addScaledVector(F.r, Math.sin(a) * d).addScaledVector(F.t, -Math.cos(a) * d).addScaledVector(F.u, hg); v2.copy(r.w).addScaledVector(F.u, st === 'menu' ? (port ? -.12 : .8) : .5); if (!port && st === 'menu') { v2.addScaledVector(F.r, -.0); }
      cam.position.copy(st === 'menu' ? v1 : camP.copy(v1)); cam.up.copy(F.u); cam.lookAt(v2); fov = damp(fov, port ? 52 : 42, 5, dt);
      cam.clearViewOffset(); if (port && st === 'end') cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .24, innerWidth, innerHeight); if (!port && st === 'menu') cam.setViewOffset(innerWidth, innerHeight, innerWidth * .2, 0, innerWidth, innerHeight); camP.copy(cam.position);
    } else {
      if (cam.view && cam.view.enabled) cam.clearViewOffset(); const bo = r.boost > 0 ? 1 : 0; spd = damp(spd, clamp((r.v - 35) / 55, 0, 1), 4, dt);
      cx = damp(cx, r.x, 11, dt); if (Math.abs(cx - r.x) > 5) cx = r.x; ch = damp(ch, Math.max(-3, r.h), r.air ? 9 : 7, dt); cd2 = damp(cd2, (port ? 6.6 : 5.9) + bo * 1.5 + (r.air ? .8 : 0), 4, dt); cr = damp(cr, r.th * .32 + r.drift * .05, 5, dt);
      const p = r.path; p.at(r.s - cd2, F); p.at(r.s + 9, F2); lk = damp(lk, 4.5 + 9 * smooth((F.u.dot(F2.u) - .72) / .26), 7, dt); p.at(r.s + lk, F2); const kd = Math.exp(-6 * dt);
      v1.copy(F.p).addScaledVector(F.r, cx * .93).addScaledVector(F.u, (port ? 3.15 : 2.7) + ch * .82).add(r.off);
      v2.copy(F2.p).addScaledVector(F2.r, cx * .82 + r.th * 5).addScaledVector(F2.u, (port ? .75 : 1.2) + ch * .7).addScaledVector(r.off, .6);
      if (!camP.lengthSq()) { camP.copy(v1); camL.copy(v2); } camP.copy(v1); camL.lerp(v2, 1 - Math.exp(-22 * dt)); if (camL.distanceToSquared(v2) > 60) camL.copy(v2);
      cam.up.copy(F.u).lerp(F2.u, .35).addScaledVector(F.r, cr).normalize(); cam.position.copy(camP); if (shake > 0 && !reduce) { const s = shake * .22; cam.position.addScaledVector(F.r, (Math.random() - .5) * s).addScaledVector(F.u, (Math.random() - .5) * s); } cam.lookAt(camL);
      fov = damp(fov, (port ? 76 : 62) + spd * 13 + bo * 9, 5, dt);
    }
    shake = Math.max(0, shake - dt * 1.8); cam.fov = fov; cam.updateProjectionMatrix(); speedM.uniforms.a.value = damp(speedM.uniforms.a.value, st === 'race' || st === 'end' ? (me.boost > 0 ? .36 : Math.max(0, spd - .45) * .35 + me.slip * .22) * (st === 'end' ? 0 : 1) : 0, 7, dt); speedL.visible = speedM.uniforms.a.value > .01; speedM.uniforms.t.value = now;
    fx.mt.uniforms.px.value = innerHeight * dpr / (2 * Math.tan(fov * Math.PI / 360));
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
  for (const ev of ['contextmenu', 'gesturestart', 'dblclick', 'selectstart']) document.addEventListener(ev, e => { if (!/INPUT/.test(e.target.tagName)) e.preventDefault(); }); document.addEventListener('touchmove', e => { if (!e.target.closest('.sc')) e.preventDefault(); }, { passive: false });
  let ks = 0; function readInput(dt) { const k = inp.k, kx = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0), ky = (k.ArrowUp || k.KeyW ? 1 : 0) - (k.ArrowDown || k.KeyS ? 1 : 0); ks = damp(ks, kx, 12, dt); const c = me.c; c.steer = clamp(inp.x + ks, -1, 1); c.sy = inp.y || ky; c.jump = held.jump || !!k.Space; c.drift = held.drift || !!(k.ControlLeft || k.KeyX || k.KeyK); }

  /* ---------- HUD ---------- */
  const hud = { pos: $('hPos'), lap: $('hLap'), time: $('hTime'), kmh: $('hKmh'), en: $('enF'), msg: $('msg') }, last = {};
  const set = (k, v) => { if (last[k] !== v) { last[k] = v; hud[k].textContent = v; } };
  const fmt = t => { const m = t / 60 | 0, s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2).replace('.', ','); };
  let msgT = 0, msgP = 0; function say(t, c = '') { const pr = { tip: 0, trick: 1, good: 2, bad: 2, big: 3 }[c] || 0; if (msgT > .35 && pr < msgP) return; if (c === 'tip') { if ((say.n = (say.n || 0) + 1) > 4) return; } msgT = c === 'big' ? 1.5 : 1; msgP = pr; hud.msg.textContent = t; hud.msg.className = ''; void hud.msg.offsetWidth; hud.msg.className = 'on ' + c; }
  const ICON = { impulso: '<circle cx="24" cy="24" r="8"/><path d="M4 24h8M36 24h8M24 4v8M24 36v8" stroke="currentColor" stroke-width="5"/>', scudo: '<path d="M24 4l17 6v13c0 11-8 18-17 21C15 41 7 34 7 23V10z"/>', mina: '<circle cx="24" cy="25" r="12"/><path d="M24 4v8M24 38v7M4 25h8M36 25h8M10 11l5 5M38 11l-5 5M10 39l5-5M38 39l-5-5" stroke="currentColor" stroke-width="4"/>', nova: '<path d="M24 2l6 14 15 1-12 10 4 15-13-8-13 8 4-15L3 17l15-1z"/>', emp: '<path d="M28 2L8 27h13l-3 19 22-27H26z"/>' };
  function hudItem() { const b = $('bItem'), it = me && me.item; b.classList.toggle('full', !!it); $('iIc').innerHTML = it ? ICON[it] : '<circle cx="24" cy="24" r="4" opacity=".4"/>'; $('iTx').textContent = it ? ITEMS[it] : 'Vuoto'; b.setAttribute('aria-label', it ? 'Usa ' + ITEMS[it] : 'Nessun oggetto'); }
  let mp, mc = $('map'), mg = mc.getContext('2d'), mb; function mapInit() { const P = track.main.P; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of P) { a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.z); d = Math.max(d, p.z); } const s = 168 / Math.max(b - a, d - c); mp = p => [100 - (p.x - (a + b) / 2) * s, 100 - (p.z - (c + d) / 2) * s]; mb = document.createElement('canvas'); mb.width = mb.height = 200; const g = mb.getContext('2d'); g.lineJoin = g.lineCap = 'round'; const dr = (q, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); q.P.forEach((p, i) => i ? g.lineTo(...mp(p)) : g.moveTo(...mp(p))); if (q.closed) g.closePath(); g.stroke(); }; for (const k of track.main.kids) dr(k, 9, '#10262c'); dr(track.main, 14, '#10262c'); for (const k of track.main.kids) dr(k, 4, '#ffd21f'); dr(track.main, 7, '#fff'); const [x, y] = mp(P[0]); g.fillStyle = '#ff5436'; g.fillRect(x - 8, y - 3, 16, 6); }
  function drawMap() { mg.clearRect(0, 0, 200, 200); mg.drawImage(mb, 0, 0); for (const r of [...riders].reverse()) if (r !== me) dot(r, 6); dot(me, 9); function dot(r, s) { const [x, y] = mp(r.w); mg.fillStyle = '#10262c'; mg.beginPath(); mg.arc(x, y, s + 3, 0, 7); mg.fill(); mg.fillStyle = r === me ? '#ff5436' : '#' + new THREE.Color(r.d.suit).getHexString(); mg.beginPath(); mg.arc(x, y, s, 0, 7); mg.fill(); } }
  let hf = 0; function drawHud(dt) {
    set('pos', me.pl || 6); set('lap', clamp(me.lap + 1, 1, LAPS) + '/' + LAPS); set('time', fmt(time)); set('kmh', Math.round(me.v * 6.2)); hud.en.style.transform = `scaleX(${me.en / 100})`; $('bTurbo').classList.toggle('rdy', me.en >= 25);
    const jc = me.held ? me.ch : 0; $('bJump').style.setProperty('--c', jc); $('bDrift').style.setProperty('--c', me.dl / 3); $('jTx').textContent = me.air || me.path.kind === 'rail' ? 'Trick' : 'Salto';
    if (msgT > 0) { msgT -= dt; if (msgT <= 0) hud.msg.className = ''; } if (++hf % 3 === 0) drawMap();
  }

  /* ---------- schermate ---------- */
  const show = s => { document.body.dataset.s = s; };
  function menu() { st = 'menu'; Snd.stop(); Snd.engine(0, 0, 0); loadTrack(sel.track); grid(true); camP.set(0, 0, 0); show('menu'); paintMenu(); }
  function paintMenu() {
    const r = RIDERS[sel.rider], t = TRACKS[sel.track], best = store.get('best.' + t.id, 0); $('rName').textContent = r.name; $('rTag').textContent = r.tag;
    $('rStats').innerHTML = [['Velocità', (r.st.top - .95) / .1], ['Scatto', (r.st.acc - .75) / .5], ['Tenuta', (r.st.grip - .75) / .45]].map(([n, v]) => `<div><span>${n}</span><i><b style="width:${Math.round(clamp(v, .12, 1) * 100)}%"></b></i></div>`).join('');
    $('tracks').innerHTML = TRACKS.map((q, i) => `<button type="button" id="t-${q.id}" class="${i === sel.track ? 'on' : ''}" data-i="${i}" aria-pressed="${i === sel.track}" style="--a:#${new THREE.Color(q.pal.top).getHexString()};--b:#${new THREE.Color(q.pal.mid).getHexString()};--d:#${new THREE.Color(q.pal.hor).getHexString()}"><b>${q.name}</b><small>${q.level}</small></button>`).join('');
    $('tSub').textContent = t.sub + (best ? '. Record ' + fmt(best) : ''); $('diff').innerHTML = DIFF.map((d, i) => `<button type="button" id="d-${i}" data-i="${i}" class="${i === sel.diff ? 'on' : ''}" aria-pressed="${i === sel.diff}">${d.n}</button>`).join('');
  }
  const chg = d => { sel.rider = (sel.rider + d + 8) % 8; store.set('rider', sel.rider); Snd.play('tap'); grid(true); paintMenu(); };
  $('prev').onclick = () => chg(-1); $('next').onclick = () => chg(1);
  $('tracks').onclick = e => { const b = e.target.closest('button'); if (!b) return; sel.track = +b.dataset.i; store.set('track', sel.track); Snd.play('tap'); $('tracks').classList.add('busy'); paintMenu(); setTimeout(() => { loadTrack(sel.track); grid(true); paintMenu(); }, 30); };
  $('diff').onclick = e => { const b = e.target.closest('button'); if (!b) return; sel.diff = +b.dataset.i; store.set('diff', sel.diff); Snd.play('tap'); paintMenu(); };
  function start(e, slots, mine) { Snd.init(); loadTrack(sel.track); slots ? gridNet(slots, mine) : grid(false); time = 0; cd = 3.6; cdN = 9; st = 'count'; msgT = 0; hud.msg.className = ''; cx = me.x; ch = 0; camP.set(0, 0, 0); fov = 100; hudItem(); show('race'); Snd.music(track.def.music); interact(0); drawHud(0); drawMap(); }
  let first = false; $('go').onclick = () => { if (!store.get('seen', 0)) { first = true; $('help').hidden = false; $('helpX').textContent = 'Pronto, si corre'; } else start(); }; $('again').onclick = start; $('nextT').onclick = () => { if (net.on) return net.back(); sel.track = (sel.track + 1) % 3; store.set('track', sel.track); start(); }; $('toMenu').onclick = $('quit').onclick = () => { if (net.on) net.quit(); else menu(); }; $('resume').onclick = () => pause(false); $('restart').onclick = start; $('bPause').onclick = () => pause(true);
  $('how').onclick = () => { $('help').hidden = false; $('helpX').focus(); }; $('helpX').onclick = () => { $('help').hidden = true; store.set('seen', 1); if (first) { first = false; $('helpX').textContent = 'Ho capito'; start(); } };
  for (const b of document.querySelectorAll('.snd')) b.onclick = () => { const o = Snd.toggle(); document.querySelectorAll('.snd').forEach(q => { q.textContent = o ? 'Audio: sì' : 'Audio: no'; q.setAttribute('aria-pressed', o); }); };
  let prevSt; function pause(on) { if (net.on) { if (on && document.hidden) return; if (st === 'race' || st === 'count') show(on ? 'pause' : 'race'); return; } if (on && (st === 'race' || st === 'count')) { prevSt = st; st = 'pause'; show('pause'); Snd.ctx && Snd.ctx.suspend(); } else if (!on && st === 'pause') { st = prevSt; show('race'); Snd.ctx && Snd.ctx.resume(); lastT = 0; } }
  document.addEventListener('visibilitychange', () => document.hidden && pause(true));
  function finish() { st = 'end'; me.human = false; place = me.pl; const id = track.def.id, b = store.get('best.' + id, 0), rec = !b || me.fin < b; if (rec) store.set('best.' + id, me.fin); say(place === 1 ? 'Vittoria!' : place <= 3 ? 'Sul podio!' : 'Arrivo!', 'big'); Snd.play('win'); orbit = 0; for (let i = 0; i < 80; i++) fx.emit(me.w.x + (Math.random() - .5) * 12, me.w.y + 4 + Math.random() * 5, me.w.z + (Math.random() - .5) * 12, me.f.x * 40, Math.random() * 6, me.f.z * 40, [0xff5436, 0xffd21f, 0x2ff0c8, 0xffffff][i % 4], .6, 2, 7); results = { rec, t: 2.2 }; }
  const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  function listResults() { $('eL').innerHTML = [...riders].sort((a, b) => a.pl - b.pl).map((r, i) => `<li class="${r === me ? 'me' : ''}"><b>${i + 1}</b><i style="background:#${new THREE.Color(r.d.suit).getHexString()}"></i><span>${esc(r.nm || r.d.name)}</span><em>${r.fin ? fmt(r.fin) : 'in gara'}</em></li>`).join(''); }
  let listT = 0;
  function showResults() { interact(0); $('nextT').textContent = net.on ? 'Torna alla stanza' : 'Prossima pista'; $('again').hidden = net.on; $('toMenu').textContent = net.on ? 'Esci' : 'Menu'; $('eT').textContent = place + 'º posto'; $('eS').textContent = (results.rec ? 'Nuovo record: ' : 'Tempo: ') + fmt(me.fin); listResults(); show('end'); Snd.stop(); }

  /* ---------- ciclo ---------- */
  let lastT = 0, acc = 0, frames = 0, slow = 0;
  function sim(dt) {
    if (st === 'count') { cd -= dt; const n = Math.ceil(cd); if (n !== cdN && n <= 3) { cdN = n; if (n > 0) { say(String(n), 'big'); Snd.play('count'); } } if (cd <= 0) { st = 'race'; say('Via!', 'big'); Snd.play('go'); for (const r of riders) if (!r.rem) { r.v = 12; if (r.human && r.held && r.ch > .55) { doBoost(r, 1.1); r.held = false; r.ch = 0; } } } }
    if (st === 'race' || st === 'end') { time += dt; }
    if (st !== 'menu') { const live = st === 'count' || (me.human && !window.__auto); if (live) readInput(dt); for (const r of riders) if (!r.rem && (r !== me || !live)) { if (st !== 'count') think(r, dt); } if (st === 'count') { me.held = me.c.jump; me.ch = me.c.jump ? Math.min(1, me.ch + dt / .8) : 0; } const n = Math.max(1, Math.ceil(dt * 60 - .1)); for (let i = 0; i < n; i++) { for (const r of riders) if (st !== 'count') r.rem ? net.drive(r, dt / n) : step(r, dt / n); if (st !== 'count') interact(dt / n); } }
    if (st === 'end' && results && results.t <= 0 && (listT += dt) > .5) { listT = 0; listResults(); }
    if (results && results.t > 0) { results.t -= dt; if (results.t <= 0) showResults(); }
  }
  function frame(t) { requestAnimationFrame(frame); draw(t); }
  function draw(t) {
    window.__lf = t; const raw = lastT ? (t - lastT) / 1000 : .016; lastT = t; if (st === 'pause') return; const dt = Math.min(raw, .05); now += dt;
    /* risoluzione adattiva (prima del disegno, o il canvas ridimensionato resterebbe vuoto un fotogramma): se il telefono fatica, scende da sola; se respira, risale */
    if (st === 'race' && raw < .2) { acc += raw; if (++frames >= 45) { const a = acc / frames; if (a > .0215 && dpr > .85) { dpr = Math.max(.85, dpr * .87); resize(); slow++; } else if (a < .0172 && dpr < dprMax && slow < 3) { dpr = Math.min(dprMax, dpr * 1.06); resize(); } acc = frames = 0; } }
    sim(dt); for (const r of riders) if (st !== 'menu' || r === me) place3D(r, dt); camera(dt); fx.update(dt); drawObjects(); world.update(now, dt, cam); if (st === 'race' || st === 'count') drawHud(dt); else if (msgT > 0) { msgT -= dt; if (msgT <= 0) hud.msg.className = ''; }
    if (Snd.ctx && st !== 'menu') Snd.engine(st === 'end' ? me.v * .5 : me.v, me.boost > 0 ? 1 : 0, me.path.kind === 'rail' && me.h === 0);
    flash = Math.max(0, flash - dt * 1.6); $('flash').style.opacity = reduce ? 0 : flash; net.frame(now); ren.render(scene, cam);
  }
  window.__g = { net, F, switchTo, smash, hurt, say, show, grid, store, clamp, damp, menuOnly: menu, tick: () => draw(performance.now()), get mines() { return mineL; }, get shots() { return shotL; }, set mines(v) { mineL = v; }, flash() { flash = .5; Snd.play('zap'); }, get now() { return now; }, vis: r => r.mesh.root.visible, get me() { return me; }, get riders() { return riders; }, get track() { return track; }, get st() { return st; }, get time() { return time; }, ren, scene, cam, sel, start, sim, step, think, fx, loadTrack, menu, setDpr(v) { dpr = dprMax = v; resize(); } };
  const boot = () => { menu(); requestAnimationFrame(frame); $('load').hidden = true; };
  (document.fonts && document.fonts.load ? Promise.race([document.fonts.load('italic 800 40px Kanit'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(boot, boot);
}
