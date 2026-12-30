/* Scia: i rider. Ogni rider è UNA sola mesh con 14 ossa "piatte" (tutte nello spazio della
   tavola) mosse con IK a due segmenti: animazione completa con 2 draw call a testa. */
const RIDERS = [
  { id: 'vega', name: 'Vega', tag: 'Velocista', suit: 0xff5436, suit2: 0xfff3df, skin: 0xe8a987, hair: 0xffc933, glow: 0x35f0d8, head: 'pony', build: .95, st: { top: 1.03, acc: .95, grip: .95 } },
  { id: 'orso', name: 'Orso', tag: 'Potenza', suit: 0x2f9a62, suit2: 0xffd45c, skin: 0x8a5a3c, hair: 0x2a1c18, glow: 0xffe14d, head: 'beard', build: 1.22, st: { top: 1.04, acc: .85, grip: .9 } },
  { id: 'lira', name: 'Lira', tag: 'Tecnica', suit: 0xffc21a, suit2: 0x5b2a86, skin: 0xf3c9a5, hair: 0xe0457b, glow: 0xff5fa8, head: 'buns', build: .88, st: { top: .985, acc: 1.12, grip: 1.12 } },
  { id: 'kito', name: 'Kito', tag: 'Equilibrio', suit: 0x14a3b8, suit2: 0xf4f7f2, skin: 0xb97a56, hair: 0x1d2733, glow: 0xffb11f, head: 'cap', build: 1, st: { top: 1.01, acc: 1, grip: 1.02 } },
  { id: 'nova', name: 'Nova', tag: 'Accelerazione', suit: 0x7a3fd0, suit2: 0xf7e9ff, skin: 0x6b4330, hair: 0xf7f0ff, glow: 0xb7ff4a, head: 'afro', build: .96, st: { top: .99, acc: 1.18, grip: 1 } },
  { id: 'rusco', name: 'Rusco', tag: 'Spericolato', suit: 0x39424e, suit2: 0xff3355, skin: 0xe2b08c, hair: 0xff3355, glow: 0xff3355, head: 'mohawk', build: 1.05, st: { top: 1.035, acc: 1.02, grip: .86 } },
  { id: 'isa', name: 'Isa', tag: 'Precisione', suit: 0xf5f1ea, suit2: 0x17705f, skin: 0xd99b78, hair: 0x17705f, glow: 0x3ff0a8, head: 'visor', build: .93, st: { top: 1, acc: 1.02, grip: 1.15 } },
  { id: 'zeno', name: 'Zeno', tag: 'Veterano', suit: 0xd8742c, suit2: 0x232c44, skin: 0xefc3a0, hair: 0xe9e9ee, glow: 0x58c8ff, head: 'helmet', build: 1.03, st: { top: 1.02, acc: 1.05, grip: .98 } }];

const B = { board: 0, hip: 1, chest: 2, head: 3, aL: 4, fL: 5, aR: 6, fR: 7, tL: 8, sL: 9, tR: 10, sR: 11, tail: 12, flame: 13 };
let toonMap;
function riderGeo(d) {
  const g = new Geo(), S = (r, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b), Cp = (r, l, a = 10) => new THREE.CapsuleGeometry(r, l, 4, a), w = d.build;
  /* tavola */
  const sh = new THREE.Shape(); sh.moveTo(0, 1.12); sh.bezierCurveTo(.3, .95, .34, .45, .3, 0); sh.bezierCurveTo(.28, -.45, .33, -.7, .4, -.95); sh.lineTo(.14, -.82); sh.lineTo(-.14, -.82); sh.lineTo(-.4, -.95); sh.bezierCurveTo(-.33, -.7, -.28, -.45, -.3, 0); sh.bezierCurveTo(-.34, .45, -.3, .95, 0, 1.12);
  const ex = (sc, dp, y, col, gl) => { const e = new THREE.ExtrudeGeometry(sh, { depth: dp, bevelEnabled: true, bevelSize: .035, bevelThickness: .03, bevelSegments: 2, curveSegments: 8 }); e.rotateX(-Math.PI / 2); const P = e.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i); P.setY(i, P.getY(i) + (z < -.5 ? (z + .5) ** 2 * .55 : 0) + (z > .55 ? (z - .55) ** 2 * .5 : 0)); } e.computeVertexNormals(); g.add(e, col, { bone: B.board, glow: gl, s: [sc, 1, sc], t: [0, y, 0] }); };
  ex(1.05, .05, 0, d.suit, 0); ex(.78, .03, .07, d.suit2, 0); ex(.8, .02, -.05, d.glow, .9);
  for (const s of [-1, 1]) { g.add(new THREE.CylinderGeometry(.085, .11, .42, 9), 0x2a3138, { bone: B.board, r: [1.57, 0, 0], t: [s * .27, .06, .78] }).add(new THREE.CylinderGeometry(.075, .075, .03, 9), d.glow, { bone: B.board, glow: 1.2, r: [1.57, 0, 0], t: [s * .27, .06, 1] }); g.add(new THREE.ConeGeometry(.075, .8, 8), d.glow, { bone: B.flame, glow: 1.4, r: [1.57, 0, 0], t: [s * .27, .06, .4] }).add(new THREE.ConeGeometry(.04, .5, 6), 0xffffff, { bone: B.flame, glow: 1.4, r: [1.57, 0, 0], t: [s * .27, .06, .26] }); g.add(new THREE.BoxGeometry(.03, .22, .34), d.suit2, { bone: B.board, r: [-.3, 0, -s * .35], t: [s * .36, .15, .72] }); }
  /* bacino e busto */
  g.add(S(.17 * w), d.suit2, { bone: B.hip, s: [1.1, .85, .95] }).add(new THREE.TorusGeometry(.17 * w, .035, 6, 14), 0x2a3138, { bone: B.hip, r: [1.57, 0, 0], t: [0, .08, 0] }).add(S(.045, 8, 6), d.glow, { bone: B.hip, glow: 1, t: [0, .08, -.2 * w] });
  g.add(Cp(.175 * w, .2, 14), d.suit, { bone: B.chest, s: [1.12, 1, .86], t: [0, .1, 0] }).add(S(.17 * w), d.suit2, { bone: B.chest, s: [1.25, .62, .9], t: [0, .27, 0] }).add(new THREE.BoxGeometry(.07, .3, .05), d.suit2, { bone: B.chest, t: [0, .1, -.145 * w] }).add(new THREE.CylinderGeometry(.065, .075, .12, 8), d.skin, { bone: B.chest, t: [0, .39, 0] });
  g.add(new THREE.BoxGeometry(.24, .3, .12), 0x2a3138, { bone: B.chest, t: [0, .17, .18 * w] }).add(new THREE.BoxGeometry(.05, .24, .03), d.glow, { bone: B.chest, glow: 1.1, t: [-.06, .17, .25 * w] }).add(new THREE.BoxGeometry(.05, .24, .03), d.glow, { bone: B.chest, glow: 1.1, t: [.06, .17, .25 * w] });
  for (const s of [-1, 1]) g.add(S(.1 * w, 10, 8), d.suit2, { bone: B.chest, s: [1, .9, 1], t: [s * .24 * w, .3, 0] });
  /* braccia (lungo -Y) e guanti grossi */
  for (const [a, f] of [[B.aL, B.fL], [B.aR, B.fR]]) g.add(Cp(.062 * w, .2), d.suit, { bone: a, t: [0, -.13, 0] }).add(Cp(.055 * w, .16), d.skin, { bone: f, t: [0, -.11, 0] }).add(new THREE.CylinderGeometry(.085 * w, .075 * w, .1, 10), d.suit2, { bone: f, t: [0, -.2, 0] }).add(new THREE.TorusGeometry(.08 * w, .018, 5, 12), d.glow, { bone: f, glow: 1, r: [1.57, 0, 0], t: [0, -.16, 0] }).add(S(.095 * w, 10, 8), d.suit2, { bone: f, s: [.85, 1.1, 1], t: [0, -.3, 0] });
  /* gambe e stivali */
  for (const [t, s] of [[B.tL, B.sL], [B.tR, B.sR]]) g.add(Cp(.088 * w, .24), d.suit, { bone: t, t: [0, -.2, 0] }).add(S(.088 * w, 10, 8), d.suit2, { bone: s, s: [1, 1, 1.1] }).add(Cp(.07 * w, .22), d.suit, { bone: s, t: [0, -.17, 0] }).add(new THREE.CylinderGeometry(.105 * w, .1 * w, .16, 10), d.suit2, { bone: s, t: [0, -.31, 0] });
  for (const z of [-.42, .46]) g.add(S(.12, 12, 8), d.suit2, { bone: B.board, s: [1.55, .8, .95], t: [-.05, .19, z] }).add(new THREE.BoxGeometry(.36, .055, .23), 0x2a3138, { bone: B.board, t: [-.05, .125, z] }).add(new THREE.BoxGeometry(.3, .03, .24), d.glow, { bone: B.board, glow: 1, t: [-.05, .16, z] });
  /* testa stilizzata, un po' grande */
  const h = { bone: B.head }; g.add(S(.215, 18, 14), d.skin, { ...h, s: [.94, 1.02, .97], t: [0, .17, 0] }).add(S(.03, 6, 5), d.skin, { ...h, t: [0, .13, -.21] });
  const vis = (col, gl) => g.add(new THREE.CylinderGeometry(.252, .252, .085, 20, 1, true, Math.PI - 1.2, 2.4), col, { ...h, glow: gl, t: [0, .2, 0] }).add(new THREE.CylinderGeometry(.243, .243, .125, 20, 1, true, Math.PI - 1.2, 2.4), 0x20262c, { ...h, t: [0, .2, 0] });
  const cap = (col, r = .232, t = 1.45) => g.add(new THREE.SphereGeometry(r, 18, 10, 0, 6.3, 0, t), col, { ...h, r: [.32, 0, 0], t: [0, .185, .012] });
  vis(d.glow, .55);
  if (d.head === 'pony') { cap(d.hair, .235, 1.7); g.add(new THREE.TorusGeometry(.06, .025, 6, 10), d.suit2, { ...h, r: [.5, 0, 0], t: [0, .32, .2] }); g.add(Cp(.075, .34), d.hair, { bone: B.tail, r: [1.57, 0, 0], t: [0, 0, .22] }); }
  if (d.head === 'beard') { cap(d.hair, .23, 1.2); g.add(S(.17), d.hair, { ...h, s: [1.05, .8, .85], t: [0, .06, -.075] }).add(S(.12), d.hair, { ...h, s: [.9, 1, .7], t: [0, -.03, -.13] }); }
  if (d.head === 'buns') { cap(d.hair, .235, 1.7); for (const s of [-1, 1]) g.add(S(.1, 10, 8), d.hair, { ...h, t: [s * .19, .38, .04] }).add(new THREE.TorusGeometry(.07, .022, 6, 10), d.glow, { ...h, glow: .8, r: [1.2, 0, s * .6], t: [s * .15, .32, .03] }); }
  if (d.head === 'cap') { cap(d.suit, .24, 1.35); g.add(new THREE.CylinderGeometry(.17, .17, .025, 14, 1, false, Math.PI / 2, Math.PI), d.suit2, { ...h, s: [1, 1, 1.25], r: [0, Math.PI / 2 + Math.PI, 0], t: [0, .27, .19] }); for (const s of [-1, 1]) g.add(new THREE.CylinderGeometry(.09, .09, .06, 12), d.glow, { ...h, glow: .6, r: [0, 0, 1.57], t: [s * .235, .17, .02] }); g.add(new THREE.TorusGeometry(.245, .025, 6, 18, Math.PI), 0x20262c, { ...h, t: [0, .19, .02] }); }
  if (d.head === 'afro') { g.add(new THREE.IcosahedronGeometry(.3, 2), d.hair, { ...h, s: [1.08, .95, 1], t: [0, .29, .08] }).add(new THREE.TorusGeometry(.235, .03, 6, 20), d.suit, { ...h, r: [1.35, 0, 0], t: [0, .27, 0], glow: .2 }); }
  if (d.head === 'mohawk') { cap(0x20262c, .222, 1.1); for (let i = 0; i < 5; i++) g.add(new THREE.ConeGeometry(.05, .2 - Math.abs(i - 1.5) * .02, 5), d.hair, { ...h, r: [-.6 + i * .5, 0, 0], t: [0, .43 - (i - 1) ** 2 * .035, -.13 + i * .095], glow: .15 }); }
  if (d.head === 'visor') { cap(d.hair, .238, 1.75); g.add(S(.24, 14, 10), d.hair, { ...h, s: [1.02, .8, .7], t: [0, .1, .1] }).add(new THREE.ConeGeometry(.03, .22, 5), d.glow, { ...h, glow: .9, r: [.6, 0, .2], t: [.2, .36, .08] }); }
  if (d.head === 'helmet') { cap(d.suit, .255, 1.75); g.add(new THREE.BoxGeometry(.05, .1, .4), d.suit2, { ...h, r: [.3, 0, 0], t: [0, .42, .04] }).add(new THREE.TorusGeometry(.2, .035, 6, 16, 2.6), d.suit2, { ...h, r: [1.57, 0, .27 + Math.PI], t: [0, .06, -.01] }).add(new THREE.BoxGeometry(.035, .05, .3), d.glow, { ...h, glow: 1, r: [.3, 0, 0], t: [0, .47, .04] }); }
  if (d.head !== 'pony') g.add(new THREE.BoxGeometry(.13, .02, .5), d.suit2, { bone: B.tail, t: [0, -.12, .26] }).add(new THREE.BoxGeometry(.13, .022, .1), d.glow, { bone: B.tail, glow: .6, t: [0, -.12, .48] });
  return g.build(true);
}

const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), DOWN = new V3(0, -1, 0), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
function limb(b1, b2, from, to, pole, l1, l2) { // IK a due segmenti
  _a.subVectors(to, from); let d = _a.length(); const mx = (l1 + l2) * .999; if (d > mx) { d = mx; } _a.normalize();
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), h = l1 * Math.sqrt(Math.max(0, 1 - c * c));
  _b.copy(pole).addScaledVector(_a, -pole.dot(_a)).normalize(); _c.copy(from).addScaledVector(_a, l1 * c).addScaledVector(_b, h);
  b1.position.copy(from); b1.quaternion.setFromUnitVectors(DOWN, _d.subVectors(_c, from).normalize());
  b2.position.copy(_c); b2.quaternion.setFromUnitVectors(DOWN, _d.copy(from).addScaledVector(_a, d).sub(_c).normalize());
}

class RiderMesh {
  constructor(d) {
    if (!toonMap) { toonMap = new THREE.DataTexture(new Uint8Array([120, 200, 255, 255]), 4, 1, THREE.RedFormat); toonMap.minFilter = toonMap.magFilter = THREE.NearestFilter; toonMap.needsUpdate = true; }
    const geo = riderGeo(d); this.d = d; this.root = new THREE.Group(); this.tilt = new THREE.Group(); this.root.add(this.tilt); this.root.matrixAutoUpdate = false;
    this.bones = Array.from({ length: 14 }, () => new THREE.Bone()); const inv = this.bones.map(() => new THREE.Matrix4()), sk = new THREE.Skeleton(this.bones, inv);
    this.mat = glowPatch(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonMap, side: THREE.DoubleSide }), true);
    this.mesh = new THREE.SkinnedMesh(geo, this.mat); this.bones.forEach(b => this.mesh.add(b)); this.mesh.bind(sk, new THREE.Matrix4());
    this.omat = new THREE.MeshBasicMaterial({ color: 0x14181f, side: THREE.BackSide }); this.omat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position+normal*.016;'); };
    this.out = new THREE.SkinnedMesh(geo, this.omat); this.out.bind(sk, new THREE.Matrix4());
    this.mesh.frustumCulled = this.out.frustumCulled = false; this.tilt.add(this.mesh, this.out);
    this.a = { cr: .3, lean: 0, air: 0, bo: 0, arm: 0, tail: 0, tailY: 0, hit: 0, win: 0, t: Math.random() * 9 };
    this.hipP = new V3(); this.m = new THREE.Matrix4(); this.v = [new V3(), new V3(), new V3()];
  }
  /* o: {steer, crouch, air, boost, drift, trick(0..1|-1), kind, hit, win, vy} */
  pose(o, dt) {
    const a = this.a, b = this.bones, [p, q, pole] = this.v; a.t += dt; const t = a.t;
    a.cr = damp(a.cr, o.air ? .25 : clamp(.32 + o.crouch * .6 + o.boost * .35 + (o.drift ? .35 : 0), 0, 1), 12, dt); a.lean = damp(a.lean, o.steer, 9, dt); a.air = damp(a.air, o.air ? 1 : 0, 9, dt); a.bo = damp(a.bo, o.boost, 8, dt); a.hit = damp(a.hit, o.hit ? 1 : 0, 10, dt); a.win = damp(a.win, o.win ? 1 : 0, 5, dt);
    const tr = o.trick >= 0 ? Math.sin(Math.PI * o.trick) : 0, grab = damp(a.grab || 0, tr, 18, dt); a.grab = grab;
    const c = clamp(a.cr + grab * .6, 0, 1.1) * (1 - a.win * .7), L = a.lean, bob = Math.sin(t * 3.1) * .015;
    b[B.board].position.set(0, 0, 0); b[B.board].quaternion.identity();
    const hip = this.hipP.set(-.05 - L * .1, .92 - c * .36 + bob, .04 + a.bo * .05);
    b[B.hip].position.copy(hip); b[B.hip].quaternion.setFromEuler(_e.set(-.18 - c * .25, 1.15, 0));
    b[B.chest].position.copy(hip).y += .12; const cy = .85 - a.win * .5 + L * .2;
    b[B.chest].quaternion.setFromEuler(_e.set(-.18 - c * .55 - a.bo * .2 + a.win * .3, cy, 0)); _q.setFromEuler(_e.set(-.12 * a.bo - c * .22, 0, -L * .3 + a.hit * Math.sin(t * 25) * .3)); b[B.chest].quaternion.premultiply(_q);
    p.set(0, .43, 0).applyQuaternion(b[B.chest].quaternion).add(b[B.chest].position); b[B.head].position.copy(p); b[B.head].quaternion.setFromEuler(_e.set(-.05 + a.air * -.12 + a.hit * .4, .2 - L * .35 + a.win * .4, -L * .18));
    /* braccia: davanti e dietro per l'equilibrio, grab nei trick, pugno in su se vince */
    for (const s of [-1, 1]) {
      const up = s < 0 ? b[B.aL] : b[B.aR], lo = s < 0 ? b[B.fL] : b[B.fR], front = s < 0; // spalla sinistra = davanti
      p.set(s * .25 * this.d.build, .3, 0).applyQuaternion(b[B.chest].quaternion).add(b[B.chest].position);
      if (front) q.set(-.35 - L * .2, 1.0 - c * .32 + a.air * .3 + Math.sin(t * 2.3) * .03, -.62); else q.set(-.1 + L * .35 + .2, 1.02 - c * .2 + a.air * .32 + Math.cos(t * 2.1) * .03, .62);
      if (a.bo > .01) q.lerp(_d.set(front ? -.28 : .22, .75 - c * .1, front ? .2 : .62), a.bo * .85);
      if (grab > .01) q.lerp(front ? _d.set(-.3, .12, -.15) : _d.set(.35, 1.45, .55), grab);
      if (a.win > .01) q.lerp(front ? _d.set(-.45, .95, -.1) : _d.set(.35, 1.85 + Math.sin(t * 9) * .08, .05), a.win);
      if (a.hit > .01) q.lerp(_d.set(s * .6, 1.4 + Math.sin(t * 22 + s) * .2, .1), a.hit);
      limb(up, lo, p, q, pole.set(s * .4, -1, .5), .27, .3);
    }
    limb(b[B.tL], b[B.sL], p.set(-.02, -.05, -.09).add(hip), q.set(-.02, .24, -.42), pole.set(-1, .2, -.5), .4, .4);
    limb(b[B.tR], b[B.sR], p.set(-.02, -.05, .1).add(hip), q.set(-.02, .24, .46), pole.set(-1, .2, .35), .4, .4);
    a.tail = damp(a.tail, -L * .8, 5, dt); a.tailY = damp(a.tailY, clamp(-(o.vy || 0) * .05, -.7, .8), 6, dt);
    b[B.tail].position.set(0, .3, .2).applyQuaternion(b[B.head].quaternion).add(b[B.head].position); b[B.tail].quaternion.setFromEuler(_e.set(-.25 + a.tailY + Math.sin(t * 11) * .07 + (o.idle ? .95 : 0), a.tail + Math.sin(t * 8) * .1, 0));
    const fl = (o.idle ? .35 : .55) + a.bo * 1.5 + Math.random() * .25; b[B.flame].position.set(0, 0, 1); b[B.flame].scale.set(.8 + a.bo * .7, .8 + a.bo * .7, fl);
  }
  dispose() { this.mesh.geometry.dispose(); this.mat.dispose(); this.omat.dispose(); this.mesh.skeleton.dispose(); }
}
