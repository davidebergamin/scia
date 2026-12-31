/* Scia: il palco. Un hangar 3D separato dalla pista, usato da garage e stanza online.
   Usa lo stesso renderer del gioco; quando si chiude libera modelli e buffer. */
const Stage = (() => {
  const T = THREE, W0 = 3.73, clampN = (v, a, b) => v < a ? a : v > b ? b : v, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let sc, cam, rt, quad, qs, qc, on = false, opt = null, who = [], yaw = 0, yawT = 0, vyaw = 0, focus = 'all', mode = null, cy = 1, dist = 0, raf = 0, last = 0, hooked = 0, hall, tags, t0 = 0, drag = null, eu, q, p, s1, v, sh;
  const EM = {
    ciao: { t: 'Ciao!', ic: '<path d="M7 12V6.500a1.500 1.500 0 0 1 3 0V11M10 10V4.500a1.500 1.500 0 0 1 3 0V11M13 10.500V6a1.500 1.500 0 0 1 3 0v7M7 12l-1.700-1.700a1.500 1.500 0 0 0-2.200 2.100C6 16 7.500 20 12 20c3 0 4-2 4-7M19 5c1 1 1.500 2 1.500 3.500"/>', d: 1.8 },
    festa: { t: 'Grande!', ic: '<path d="M4 20L8 9l7 7zM14 9c0-3 2-3 2-6M16 12c2-2 4 0 5-2M19 4v.1M20 16v.1"/>', d: 2.2 },
    salto: { t: 'Guarda qui', ic: '<path d="M12 21V9M7 13l5-5 5 5M5 4h14"/>', d: 1.3 },
    ballo: { t: 'Si balla', ic: '<path d="M9 18V5l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="15" r="2.500"/>', d: 3 },
    via: { t: 'Si parte?', ic: '<path d="M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0"/>', d: 1.6 }
  };
  function build() {
    sc = new T.Scene(); sc.background = new T.Color(0x0e2a33); sc.fog = new T.Fog(0x12303a, 13, 34); cam = new T.PerspectiveCamera(28, 1, .1, 90); eu = new T.Euler(0, 0, 0, 'YXZ'); q = new T.Quaternion(); p = new T.Vector3(); s1 = new T.Vector3(1, 1, 1); v = new T.Vector3();
    const key = new T.DirectionalLight(0xfff0d8, 2.3); key.position.set(-3, 6, 7); const rim = new T.DirectionalLight(0x6ff0e0, 1.1); rim.position.set(4, 4, -6); sc.add(key, rim, new T.HemisphereLight(0xd6ecf2, 0x8a6a5a, 1.55));
    const g = new Geo(), B = (x, y, z) => new T.BoxGeometry(x, y, z), C = (a, b, h, n = 24) => new T.CylinderGeometry(a, b, h, n), ink = 0x0c1c24, wall = 0x1d4a55, wall2 = 0x173c46, cream = 0xffeed2, sun = 0xffd21f, red = 0xff5436, teal = 0x2ff0c8, wood = 0xb8743e;
    /* pavimento a listoni con corsie, pedana tonda, luce sul bordo */
    g.add(B(40, .2, 30), 0x2a5058, { t: [0, -.1, 0] }); for (let i = -8; i < 9; i++) g.add(B(.05, .02, 30), 0x1f424a, { t: [i * 2.2, .005, 0] });
    g.add(B(1.1, .024, 16), red, { t: [-5.2, .006, 2], r: [0, .16, 0] }).add(B(.35, .026, 16), cream, { t: [-6.2, .006, 2], r: [0, .16, 0] }).add(B(1.1, .024, 16), teal, { t: [5.4, .006, 2], r: [0, -.2, 0] });
    g.add(C(4.3, 4.45, .16, 48), ink, { t: [0, .08, 0] }).add(C(4.1, 4.1, .06, 48), 0x376a72, { t: [0, .17, 0] }).add(new T.TorusGeometry(4.32, .045, 6, 64), sun, { r: [1.5708, 0, 0], t: [0, .17, 0], glow: 1 }).add(new T.RingGeometry(2.7, 2.82, 48), cream, { r: [-1.5708, 0, 0], t: [0, .205, 0] });
    /* parete di fondo con grande oblò sul tramonto */
    g.add(B(40, 13, .4), wall, { t: [0, 6.4, -8] }); for (let i = -9; i < 10; i++) g.add(B(.16, 13, .2), wall2, { t: [i * 2, 6.4, -7.75] }); g.add(B(40, .9, .5), ink, { t: [0, .45, -7.7] }).add(B(40, .12, .54), red, { t: [0, .95, -7.7] });
    g.add(new T.CircleGeometry(3.5, 48), 0xffa873, { t: [0, 4.3, -7.5], glow: .8 }).add(new T.CircleGeometry(1.35, 32), 0xfff2c4, { t: [.9, 4.1, -7.46], glow: 1 });
    for (const [x, w, h, c] of [[-2.7, .7, 1.2, 0xd07055], [-1.9, .6, 2, 0xb85f50], [-1, .9, 1.4, 0xd07055], [.1, .6, 1.8, 0xb85f50], [1.3, 1, 1.1, 0xc4684f], [2.3, .7, 1.9, 0xb85f50]]) g.add(B(w, h, .02), c, { t: [x, 1.9 + h / 2, -7.44], glow: .35 });
    g.add(B(7, .7, .03), 0x8d4a48, { t: [0, 1.75, -7.43], glow: .25 }).add(new T.TorusGeometry(3.55, .24, 8, 56), cream, { t: [0, 4.3, -7.45] }).add(B(.13, 7, .1), cream, { t: [0, 4.3, -7.4] }).add(B(7, .13, .1), cream, { t: [0, 4.3, -7.4] });
    /* quarter pipe ai lati */
    for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const a = i / 7 * 1.45, R = 3.2; g.add(B(.75, .1, 7), i % 2 ? 0xc98a52 : wood, { r: [0, 0, d * (a + .1)], t: [d * (7.2 + Math.sin(a) * R), R - Math.cos(a) * R + .05, -3] }); if (i === 6) g.add(C(.07, .07, 7, 8), sun, { r: [1.5708, 0, 0], t: [d * (7.2 + Math.sin(1.5) * R), R - .1, -3], glow: .3 }); }
    /* rastrelliera di tavole, casse, coni, lampade, bandierine */
    [red, teal, sun, 0x8f5bff, cream].forEach((c, i) => { for (const d of [-1, 1]) g.add(new T.CapsuleGeometry(.26, 1.5, 3, 8), c, { s: [1, 1, .22], r: [-.1, 0, .06 * d], t: [d * (4.35 + i * .72), 2.15 + (i % 2) * .1, -7.35] }); });
    for (const [x, z, h, c] of [[-4.9, -5.4, 1, wood], [-4.1, -6, .8, 0x9a5c30], [-4.8, -5.4, 1.7, 0], [5, -5.6, 1.1, 0x2b7a80], [4.1, -6.1, .7, wood]]) c ? g.add(B(1, h, 1), c, { r: [0, x, 0], t: [x, h / 2, z] }).add(B(1.04, .1, 1.04), cream, { r: [0, x, 0], t: [x, h * .7, z] }) : g.add(new T.SphereGeometry(.34, 12, 9), sun, { t: [x, 1.32, z] });
    for (const x of [-3.4, 3.5]) g.add(C(.02, .24, .62, 12), red, { t: [x, .33, -4.6] }).add(C(.14, .17, .12, 12), cream, { t: [x, .36, -4.6] }).add(B(.5, .05, .5), red, { t: [x, .03, -4.6] });
    for (const x of [-3.2, 0, 3.2]) g.add(C(.02, .02, 5, 5), ink, { t: [x, 10.2, -2.5] }).add(C(.12, .6, .5, 18), red, { t: [x, 7.6, -2.5] }).add(new T.SphereGeometry(.26, 12, 8), 0xfff2c4, { t: [x, 7.35, -2.5], glow: 1.2 });
    for (let i = 0; i < 15; i++) { const x = -7 + i, y = 7.6 - Math.cos((i - 7) / 7 * 1.4) * .9; g.add(new T.ConeGeometry(.24, .5, 3), [red, sun, teal, cream][i % 4], { s: [1, 1, .1], r: [3.14159, 0, 0], t: [x, y, -6.6] }); }
    hall = new T.Mesh(g.build(), glowPatch(new T.MeshLambertMaterial({ vertexColors: true }))); hall.frustumCulled = false; sc.add(hall);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(6,18,24,.75)'); gr.addColorStop(1, 'rgba(6,18,24,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); sh = new T.CanvasTexture(c);
    qs = new T.Scene(); qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D a;varying vec2 u;void main(){vec3 c=texture2D(a,u).rgb;vec2 d=u-.5;c*=1.-dot(d,d)*.5;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })); quad.frustumCulled = false; qs.add(quad);
  }
  const free = r => { sc.remove(r.g, r.m.root); try { r.m.dispose(); } catch { } if (r.tag) r.tag.remove(); r.sm.geometry.dispose(); r.sm.material.dispose(); };
  const hashN = s => [...String(s)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
  function mesh(d) { try { if (d.av && typeof AVATAR !== 'undefined') return new RiderMesh({ av: d.av, bd: d.bd }); } catch (e) { console.warn('avatar', e); } return new RiderMesh(RIDERS[d.ri ?? hashN(d.id) % RIDERS.length]); }
  /* posti: io davanti al centro, gli altri a ventaglio; in verticale chi avanza sta dietro */
  const SPOT = n => { if (n < 2) return [[0, 0]]; if (n === 2) return [[.72, .5], [-.78, -.1]]; if (innerHeight > innerWidth) return [[0, 1.3], [-1.35, .1], [1.35, .1], [-.72, -1.7], [.78, -1.7]].slice(0, n); return [[0, .7], [-1.75, .1], [1.75, .1], [-3.3, -.7], [3.3, -.7]].slice(0, n); };
  function set(list) {
    if (!on) return; list = [...list].sort((a, b) => (b.me ? 1 : 0) - (a.me ? 1 : 0)); const keep = [];
    for (const d of list) {
      const k = [d.av, d.bd, d.ri].join(); let r = who.find(z => z.id === d.id); if (r && r.k !== k) { const n = mesh(d); sc.remove(r.m.root); try { r.m.dispose(); } catch { } r.m = n; r.k = k; sc.add(n.root); r.pop = calm ? 0 : .35; }
      if (!r) { r = { id: d.id, k, m: mesh(d), g: new T.Group(), po: {}, em: null, et: 0, seed: hashN(d.id) % 10, pop: calm ? 0 : .5 }; r.sm = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({ map: sh, transparent: true, depthWrite: false })); r.sm.rotation.x = -Math.PI / 2; r.g.add(r.sm); sc.add(r.g, r.m.root); const [x, z] = SPOT(list.length)[list.indexOf(d)] || [0, 0]; r.x = x; r.z = z; }
      r.d = d; if (tags && d.name) { if (!r.tag) { r.tag = document.createElement('div'); r.tag.append(document.createElement('span'), document.createElement('small')); tags.append(r.tag); } r.tag.className = 'nt' + (d.me ? ' me' : '') + (d.ready ? ' rd' : ''); r.tag.firstChild.textContent = d.name; r.tag.lastChild.textContent = d.sub || ''; r.tag.lastChild.hidden = !d.sub; } keep.push(r);
    }
    for (const r of who) if (!keep.includes(r)) free(r); who = keep;
  }
  function emote(id, k) { const r = who.find(z => z.id === id), e = EM[k]; if (!r || !e) return; r.em = k; r.et = 0; if (!tags) return; if (r.bub) r.bub.remove(); const b = r.bub = document.createElement('div'); b.className = 'em3'; b.textContent = e.t; tags.append(b); setTimeout(() => { b.remove(); if (r.bub === b) r.bub = null; }, 2200); Snd.play('emote'); }
  function pose(r, dt) {
    const po = r.po, i = who.indexOf(r), [tx, tz] = SPOT(who.length)[i] || [0, 0], k = 1 - Math.exp(-6 * dt); r.x += (tx - r.x) * k; r.z += (tz - r.z) * k; r.pop = Math.max(0, r.pop - dt);
    let y = .82 + Math.sin(t0 * 1.7 + r.seed) * .035, ry = W0 + (who.length < 2 ? yaw : -r.x * .1), rx = 0, rz = 0; Object.assign(po, { steer: 0, crouch: 0, air: false, boost: 0, drift: 0, trick: null, grind: null, wall: 0, hit: false, emp: false, win: 0, vy: 0, v: 0, pit: 0, idle: true, menu: who.length < 2, glide: 0, water: 0, emote: null });
    if (mode === 'wings') { po.glide = po.wings = 1; po.steer = Math.sin(t0 * .9) * .35; rz = -po.steer * .16; y += .25; } else po.wings = 0; if (mode === 'water') { po.water = po.surf = 1; po.steer = Math.sin(t0 * 1.3) * .4; } else po.surf = 0;
    if (r.em) { const E = EM[r.em], u = (r.et += dt) / E.d; if (u >= 1) r.em = null; else { po.emote = r.em; po.et = u; const w = Math.sin(Math.PI * u); if (r.em === 'festa' || r.em === 'ciao') { po.win = 1; y += Math.abs(Math.sin(u * 9)) * .1 * w; } else if (r.em === 'salto') { const h = 4 * u * (1 - u); y += h * 1.1; po.air = u > .04 && u < .95; po.vy = (1 - 2 * u) * 8; po.trick = u > .1 && u < .9 ? { id: 'spin360', t: (u - .1) / .8, ax: 0, dir: 1, dur: 1 } : null; po.idle = false; } else if (r.em === 'ballo') { ry += Math.sin(u * 19) * .5 * w; po.steer = Math.sin(u * 19) * w; y += Math.abs(Math.cos(u * 19)) * .12 * w; po.crouch = Math.abs(Math.sin(u * 19)) * .7; } else { rx = -Math.sin(u * 12) * .13 * w; po.boost = 1; } } }
    const s = 1 - r.pop * r.pop * 2.4; eu.set(rx, ry, rz); q.setFromEuler(eu); p.set(r.x, y, r.z); s1.setScalar(s); r.m.root.matrix.compose(p, q, s1); r.m.root.matrixWorldNeedsUpdate = true; r.m.pose(po, dt); r.g.position.set(r.x, .212, r.z); r.sm.material.opacity = clampN(1.25 - (y - .8) * .5, .3, 1);
  }
  const FO = { all: [2.95, 1.9, 1.5], head: [1.55, 1.5, 2.1], body: [1.75, 1.5, 1.6], feet: [1.3, 1.5, .95], board: [1.7, 2.7, .85] };
  function camera(dt) {
    const W = innerWidth, H = innerHeight, R = opt.rect(), one = who.length < 2; let [h, w, y] = one ? (mode === 'wings' ? [2.9, 3.4, 1.55] : FO[focus] || FO.all) : H > W ? [who.length > 3 ? 4 : 3.6, who.length > 2 ? 4.3 : 3.7, 1.55] : [2.9, who.length > 3 ? 8.4 : 5.2, 1.45];
    const f = 2 * Math.tan(cam.fov * Math.PI / 360), d = Math.max(h / (f * R.h / H), w / (f * R.w / H)) + (one ? 0 : .8), k = dist ? 1 - Math.exp(-7 * dt) : 1; dist += (d - dist) * k; cy += (y - cy) * k; cam.aspect = W / H; const a = one || calm ? 0 : Math.sin(t0 * .22) * .1, lift = one ? .28 : .75;
    cam.position.set(Math.sin(a) * dist, cy + lift, Math.cos(a) * dist); cam.lookAt(0, cy, 0); cam.setViewOffset(W, H, (.5 - (R.x + R.w / 2) / W) * W, (.5 - (R.y + R.h / 2) / H) * H, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function label(r) { if (!tags) return; const pr = (e, y, oy) => { v.set(r.x, y, r.z).project(cam); e.style.transform = `translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,${oy})`; }; if (r.tag) pr(r.tag, .3, '-10%'); if (r.bub) pr(r.bub, 3, '-100%'); }
  function draw(dt) {
    if (!on) return; dt = Math.min(dt || .016, .05); t0 += dt; if (!drag) { vyaw *= Math.exp(-3 * dt); yawT += vyaw * dt; } yaw += (yawT + (calm || drag ? 0 : Math.sin(t0 * .5) * .1) - yaw) * (1 - Math.exp(-12 * dt)); const ren = __g.ren, pr = ren.getPixelRatio(), w = Math.round(innerWidth * pr), h = Math.round(innerHeight * pr);
    for (const r of who) pose(r, dt); camera(dt); for (const r of who) label(r);
    if (!rt || rt.width !== w || rt.height !== h) { if (rt) rt.dispose(); rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: window.__quality === 'bassa' ? 0 : 4 }); quad.material.uniforms.a.value = rt.texture; }
    const ac = ren.autoClear; ren.autoClear = true; ren.setScissorTest(false); ren.setRenderTarget(rt); ren.render(sc, cam); ren.setRenderTarget(null); ren.setViewport(0, 0, innerWidth, innerHeight); ren.render(qs, qc); ren.autoClear = ac;
  }
  /* se game.js chiama __stage al posto del suo disegno bene, altrimenti disegno io subito dopo */
  const hook = dt => { hooked = performance.now(); draw(dt); };
  const loop = t => { if (!on) return; raf = requestAnimationFrame(loop); const dt = last ? (t - last) / 1000 : .016; last = t; if (performance.now() - hooked > 400) draw(dt); };
  const dn = e => { if (e.target.closest('button')) return; drag = { x: e.clientX, id: e.pointerId, t: e.timeStamp }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { } }, mv = e => { if (!drag || e.pointerId !== drag.id) return; const d = (e.clientX - drag.x) * .011; yawT += d; vyaw = d / Math.max(.008, (e.timeStamp - drag.t) / 1000); drag.x = e.clientX; drag.t = e.timeStamp; }, upp = () => { drag = null; vyaw = clampN(vyaw, -7, 7); };
  return {
    EM, set, emote, get on() { return on; }, get who() { return who; }, get modeNow() { return mode; }, focus(f) { focus = f; }, mode(m) { mode = m; }, turn(a) { yawT = a; vyaw = 0; },
    open(o) { if (typeof RiderMesh === 'undefined' || !window.__g) return; if (on && opt.id === o.id) return; if (on) this.close(); if (!sc) build(); on = true; opt = o; focus = 'all'; mode = null; yaw = yawT = vyaw = dist = last = 0; if (o.tags) { tags = document.createElement('div'); tags.setAttribute('aria-hidden', 'true'); o.tags.prepend(tags); } if (o.drag) { o.drag.onpointerdown = dn; o.drag.onpointermove = mv; o.drag.onpointerup = o.drag.onpointercancel = upp; } window.__stage = hook; raf = requestAnimationFrame(loop); },
    close() { if (!on) return; on = false; cancelAnimationFrame(raf); window.__stage = null; for (const r of who) free(r); who = []; if (tags) { tags.remove(); tags = null; } if (rt) { rt.dispose(); rt = null; } drag = null; }
  };
})();
