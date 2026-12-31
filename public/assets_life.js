/* Scia v3 — LIFE: creature, ostacoli viventi, pubblico e oggetti.
   Scheletro vero (ossa gerarchiche) con animazioni scritte a mano in JS, cotte in una texture e lette dal vertex shader:
   un solo InstancedMesh anima molti individui, ognuno con fase, stato, avanzamento e velocità propri. Zero lavoro CPU per osso.
   Stati: 0 idle, 1 tell (preavviso), 2 act, 3 hit, 4 e 5 speciali. Davanti = +Z. Metri. Vedi ASSET_LIFE.md */
const LIFE = (() => {
  const T = THREE, V = T.Vector3, TAU = Math.PI * 2, PI = Math.PI;
  const S = (k, n = 1, p = 0) => Math.sin(TAU * (n * k + p)), c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, ss = (a, b, x) => { x = c01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  /* fotogrammi chiave morbidi: K(k, t0,v0, t1,v1, ...) */
  const K = (k, ...q) => { if (k <= q[0]) return q[1]; for (let i = 2; i < q.length; i += 2) if (k <= q[i]) { const x = (k - q[i - 2]) / (q[i] - q[i - 2] || 1); return q[i - 1] + (q[i + 1] - q[i - 1]) * x * x * (3 - 2 * x); } return q[q.length - 1]; };
  const bp = (k, a, w) => { let d = Math.abs(k - a); d = Math.min(d, 1 - d); return Math.max(0, 1 - d / w); };
  const col = c => new T.Color(c), mixc = (a, b, k) => col(a).lerp(col(b), k), shade = (c, k) => col(c).multiplyScalar(k);
  /* materiali di superficie: m */
  const MT = { matte: 0, fur: 1, scale: 2, metal: 3, gloss: 4, gel: 5, stone: 6, feather: 7, cloud: 8, wood: 9 };
  const ball = (r, a = 12, b = 9) => new T.SphereGeometry(r, a, b), box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10, o) => new T.CylinderGeometry(a, b, h, n, 1, !!o), cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n), tor = (R, r, a = 6, b = 18, arc = TAU) => new T.TorusGeometry(R, r, a, b, arc);
  /* scatola smussata */
  const rbox = (w, h, d, r = .12) => { const x = w / 2 - r, y = h / 2 - r, s = new T.Shape(); s.moveTo(-x - r, -y); s.lineTo(-x - r, y); s.lineTo(-x, y + r); s.lineTo(x, y + r); s.lineTo(x + r, y); s.lineTo(x + r, -y); s.lineTo(x, -y - r); s.lineTo(-x, -y - r); s.closePath(); return new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r * .8, bevelThickness: r, bevelSegments: 1, steps: 1 }).translate(0, 0, -d / 2 + r); };
  /* arto organico: spline con raggio variabile (numero, [r0,r1..] o funzione), punte tonde, normali esatte */
  function limb(pts, r, seg = 8, n = 8, sq = 1) {
    const cv = pts.length > 2 ? new T.CatmullRomCurve3(pts.map(q => new V(...q)), false, 'catmullrom', .5) : new T.LineCurve3(new V(...pts[0]), new V(...pts[1]));
    const rf = typeof r === 'function' ? r : Array.isArray(r) ? k => { const x = k * (r.length - 1), i = Math.min(r.length - 2, x | 0); return r[i] + (r[i + 1] - r[i]) * ss(0, 1, x - i); } : () => r;
    const Q = []; for (let i = 0; i <= n; i++) { const k = i / n; Q.push([cv.getPoint(k), rf(k)]); }
    const cap = (j, s) => { const [p, q] = Q[j], t = cv.getTangent(j ? 1 : 0).multiplyScalar(s), o = []; if (q > .012) for (const a of [.55, 1.05, 1.5708]) o.push([p.clone().addScaledVector(t, Math.sin(a) * q * .9), Math.max(1e-4, Math.cos(a) * q)]); return o; };
    const L = [...cap(0, -1).reverse(), ...Q, ...cap(n, 1)], N = L.length, P = [], no = [], ix = [], t = new V(), B = new V(1, 0, .01), W = new V();
    for (let i = 0; i < N; i++) { const a = L[Math.max(0, i - 1)], b = L[Math.min(N - 1, i + 1)]; t.subVectors(b[0], a[0]); const ds = t.length() || 1; t.divideScalar(ds); const sl = (b[1] - a[1]) / ds; if (Math.abs(B.dot(t)) > .985) B.set(0, 0, 1); B.addScaledVector(t, -B.dot(t)).normalize(); W.crossVectors(t, B); const [p, q] = L[i];
      for (let j = 0; j <= seg; j++) { const an = j / seg * TAU, x = Math.cos(an), y = Math.sin(an); P.push(p.x + (B.x * x + W.x * y * sq) * q, p.y + (B.y * x + W.y * y * sq) * q, p.z + (B.z * x + W.z * y * sq) * q); const nx = B.x * x + W.x * y / sq - t.x * sl, ny = B.y * x + W.y * y / sq - t.y * sl, nz = B.z * x + W.z * y / sq - t.z * sl, l = Math.hypot(nx, ny, nz) || 1; no.push(nx / l, ny / l, nz / l); if (i && j) { const a0 = (i - 1) * (seg + 1) + j - 1, b0 = a0 + seg + 1; ix.push(a0, a0 + 1, b0, a0 + 1, b0 + 1, b0); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); g.setIndex(ix); return g;
  }
  /* membrana: griglia fra due profili (righe di punti), per ali, pinne, mantelli */
  function skin(rows) { const P = [], ix = [], m = rows[0].length; rows.forEach((r, i) => r.forEach((q, j) => { P.push(...q); if (i && j) { const a = (i - 1) * m + j - 1, b = a + m; ix.push(a, a + 1, b, a + 1, b + 1, b); } })); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
  const flat = (pts, d = .08) => { const s = new T.Shape(); pts.forEach((q, i) => i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); };
  const turn = (pr, n = 14) => new T.LatheGeometry(pr.map(q => new T.Vector2(q[0], q[1])), n);

  /* ---------- scheletro e costruzione ---------- */
  const m1 = new T.Matrix4(), m2 = new T.Matrix4(), eu = new T.Euler(), qu = new T.Quaternion(), va = new V(), vb = new V(), vc = new V();
  class Rig {
    constructor() { this.B = [{ n: 'root', p: -1, v: [0, 0, 0] }]; this.ix = { root: 0 }; this.p = []; this.no = []; this.c = []; this.g = []; this.w = []; this.i = []; this.clips = []; }
    bone(n, p, v) { this.ix[n] = this.B.length; this.B.push({ n, p: this.ix[p || 'root'], v }); return this; }
    chain(pre, par, pts) { pts.forEach((q, i) => this.bone(pre + i, i ? pre + (i - 1) : par, q)); return this; }
    /* o: b osso, sk [catena di ossa], s r t trasformazioni, g bagliore, m materiale, tint 0..1, f(x,y,z,c,n) pittura dei vertici */
    add(g, c, o = {}) {
      if (typeof o === 'string') o = { b: o }; if (o.s) typeof o.s === 'number' ? g.scale(o.s, o.s, o.s) : g.scale(...o.s); if (o.r) { g.rotateX(o.r[0]); g.rotateY(o.r[1] || 0); g.rotateZ(o.r[2] || 0); } if (o.t) g.translate(...o.t);
      const b0 = this.p.length / 3, P = g.attributes.position, N = g.attributes.normal, cc = col(c), k = new T.Color(), m = MT[o.m] || 0, bi = this.ix[o.b || 'root']; if (bi == null) throw Error('osso ' + o.b); const ch = o.sk && o.sk.map(n => { if (this.ix[n] == null) throw Error('osso ' + n); return this.ix[n]; });
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); k.copy(cc); let gl = o.g || 0; if (o.f) { const r = o.f(x, y, z, k, { x: N.getX(i), y: N.getY(i), z: N.getZ(i) }); if (r != null) gl = r; }
        this.p.push(x, y, z); this.no.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(k.r, k.g, k.b); this.g.push(gl, m, o.tint || 0); if (ch) this.w.push(...this.weigh(ch, x, y, z)); else this.w.push(bi, bi, 0); }
      if (g.index) for (const q of g.index.array) this.i.push(q + b0); else for (let i = 0; i < P.count; i++) this.i.push(i + b0); g.dispose(); return this;
    }
    weigh(ch, x, y, z) { // tratto di catena più vicino, sfumato attorno alle giunture
      let bd = 1e9, bi = 0, bt = 0; va.set(x, y, z); const n = ch.length; if (n < 2) return [ch[0], ch[0], 0];
      for (let i = 0; i < n - 1; i++) { vb.set(...this.B[ch[i]].v); vc.set(...this.B[ch[i + 1]].v).sub(vb); const l = vc.lengthSq() || 1; let t = va.clone().sub(vb).dot(vc) / l; const tc = c01(t); const d = vb.addScaledVector(vc, tc).distanceToSquared(va); if (d < bd - 1e-6) { bd = d; bi = i; bt = i === n - 2 ? Math.max(0, t) : tc; if (i && t < 0) bt = 0; } }
      let u = bi + bt - .5; if (u <= 0) return [ch[0], ch[0], 0]; const a = Math.min(n - 1, Math.floor(u)), b = Math.min(n - 1, a + 1); return [ch[a], ch[b], a === b ? 0 : ss(0, 1, u - a)];
    }
    /* unisce tutto ciò che fn aggiunge due volte, a sinistra (s=-1,'L') e destra (s=1,'R') */
    pair(fn) { fn(-1, 'L'); fn(1, 'R'); return this; }
    eyes(b, x, y, z, r, o = {}) { // occhi grandi con iride, luccichio e palpebre mobili (osso lid)
      const L = o.lidn || 'lid'; if (this.ix[L] == null) this.bone(L, b, [0, y, z]); for (const s of o.one ? [0] : [-1, 1]) { const a = (o.yaw || .22) * s, dx = Math.sin(a), dz = Math.cos(a), at = q => [x * s + dx * q * r, y, z + dz * q * r];
        this.add(ball(r, 12, 9), o.w == null ? 0xffffff : o.w, { b, t: [x * s, y, z], m: 'gloss', g: o.wg == null ? .12 : o.wg });
        this.add(ball(r * (o.is || .62), 10, 7), o.iris == null ? 0x2a6ad0 : o.iris, { b, s: [1, 1, .5], r: [0, a], t: at(.72), g: o.ig == null ? .15 : o.ig, m: 'gloss' }).add(ball(r * (o.ps || .4), 9, 6), 0x0c0e18, { b, s: [1, o.slit ? 1.35 : 1, .45], ...(o.slit ? { s: [.42, 1.25, .45] } : 0), r: [0, a], t: at(.9) });
        this.add(ball(r * .17, 6, 5), 0xffffff, { b, t: [x * s + dx * r * 1.02 + r * .2, y + r * .26, z + dz * r * 1.02], g: 1.3 });
        if (o.lid != null) this.add(new T.SphereGeometry(r * 1.09, 12, 5, 0, TAU, 0, PI / 2), o.lid, { b: L, r: [-1.0 + (o.lt || 0), a, s * (o.ang || 0)], t: [x * s, y, z], m: o.lm }); }
      return this;
    }
    ao(y0, y1, k = .45) { for (let i = 0; i < this.g.length; i += 3) if (this.g[i] <= 0) { const q = k * (1 - ss(y0, y1, this.p[i + 1])); if (q > 0) this.g[i] = Math.min(this.g[i], -q); } return this; }
    /* o: loop (predef. idle/4/5), n fotogrammi, base = stato con cui sfumare, fin/fout durata della sfumatura */
    clip(st, dur, fn, o = {}) { this.clips[st] = { dur, fn, loop: st === 0 || st > 3, n: 24, base: 0, fin: st === 2 ? 0 : st === 3 ? .06 : .18, fout: st === 1 ? 0 : .16, ...o }; return this; }
    scale(k) { this.sc = k; return this; }
    get tris() { return this.i.length / 3; }
    bake() {
      const nb = this.B.length, C = this.clips; if (!C[0]) this.clip(0, 1, () => { }, { n: 1 }); let rows = 0; for (let i = 0; i < 6; i++) if (C[i]) { C[i].at = rows; rows += C[i].n; } const D = new Float32Array(nb * 3 * rows * 4), G = this.B.map(() => new T.Matrix4());
      const Z = this.B.map(() => ({ r: [0, 0, 0], t: [0, 0, 0], s: [1, 1, 1] })), id = n => { const i = this.ix[n]; if (i == null) throw Error('osso ' + n); return Z[i]; };
      const P = { r(n, x = 0, y = 0, z = 0) { const q = id(n).r; q[0] += x; q[1] += y; q[2] += z; return P; }, t(n, x = 0, y = 0, z = 0) { const q = id(n).t; q[0] += x; q[1] += y; q[2] += z; return P; }, s(n, x = 1, y = x, z = x) { const q = id(n).s; q[0] *= x; q[1] *= y; q[2] *= z; return P; },
        /* schiaccia e allunga conservando il volume */ sq(n, y) { const x = 1 / Math.sqrt(y); return P.s(n, x, y, x); }, blink(k, a = .7, w = .07) { return P.r('lid', 1.75 * Math.min(1, bp(k, a, w) * 1.6)); } };
      for (const c of C) if (c) for (let f = 0; f < c.n; f++) { for (const z of Z) { z.r[0] = z.r[1] = z.r[2] = z.t[0] = z.t[1] = z.t[2] = 0; z.s[0] = z.s[1] = z.s[2] = 1; } c.fn(c.loop ? f / c.n : f / Math.max(1, c.n - 1), P);
        for (let b = 0; b < nb; b++) { const { p, v } = this.B[b], z = Z[b]; m1.compose(va.set(v[0] + z.t[0], v[1] + z.t[1], v[2] + z.t[2]), qu.setFromEuler(eu.set(z.r[0], z.r[1], z.r[2], 'YXZ')), vb.set(...z.s)).multiply(m2.makeTranslation(-v[0], -v[1], -v[2])); if (p >= 0) G[b].multiplyMatrices(G[p], m1); else G[b].copy(m1); const e = G[b].elements, o = ((c.at + f) * nb * 3 + b * 3) * 4; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) D[o + r * 4 + q] = e[q * 4 + r]; } }
      const t = new T.DataTexture(D, nb * 3, rows, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return t;
    }
    build() {
      const g = new T.BufferGeometry(), f = (a, n) => new T.Float32BufferAttribute(a, n), k = this.sc || 1; g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.no, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aG', f(this.g, 3)); g.setAttribute('aB', f(this.w, 3)); g.setIndex(this.i); g.computeBoundingBox(); g.computeBoundingSphere();
      this.tex = this.bake(); const cl = [], cm = []; for (let i = 0; i < 6; i++) { const c = this.clips[i] || this.clips[0]; cl.push(new T.Vector4(c.at, c.n, c.loop ? c.dur : -c.dur, 0)); cm.push(new T.Vector4(c.base, c.fin, c.fout, 0)); }
      return { g, tex: this.tex, k, cl, cm, dur: this.clips.map(c => c && c.dur), loop: this.clips.map(c => c && c.loop) };
    }
  }

  /* ---------- materiale unico ---------- */
  const N3 = 'float lh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float ln(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(lh(i),lh(i+vec3(1,0,0)),f.x),mix(lh(i+vec3(0,1,0)),lh(i+vec3(1,1,0)),f.x),f.y),mix(mix(lh(i+vec3(0,0,1)),lh(i+vec3(1,0,1)),f.x),mix(lh(i+vec3(0,1,1)),lh(i+vec3(1,1,1)),f.x),f.y),f.z);}';
  const clock = { value: 0 }, DEF = { uRim: { value: col(0xfff0d8) } };
  function material(B, C, mode = '', o = {}) {
    const U = C && C.uni, m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, ...o });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U || DEF, { uLT: U ? U.uR : clock, uBT: { value: B.tex }, uCl: { value: B.cl }, uCm: { value: B.cm }, uBK: { value: B.k } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aG,aB;attribute vec4 aI;' + (mode === 'school' ? 'attribute vec4 aS;' : '') + 'uniform float uLT,uBK;uniform highp sampler2D uBT;uniform vec4 uCl[6];uniform vec4 uCm[6];varying vec3 vG,vW,vO;' + N3 +
        'mat3x4 lF(int b,vec3 r){int x=b*3,a=int(r.x),c=int(r.y);return mat3x4(mix(texelFetch(uBT,ivec2(x,a),0),texelFetch(uBT,ivec2(x,c),0),r.z),mix(texelFetch(uBT,ivec2(x+1,a),0),texelFetch(uBT,ivec2(x+1,c),0),r.z),mix(texelFetch(uBT,ivec2(x+2,a),0),texelFetch(uBT,ivec2(x+2,c),0),r.z));}' +
        'mat3x4 lM(vec3 r){mat3x4 m=lF(int(aB.x+.5),r);if(aB.z>.004){mat3x4 n=lF(int(aB.y+.5),r);m=m*(1.-aB.z)+n*aB.z;}return m;}' +
        'vec3 lR(vec4 c,float k){float t;if(c.z>0.){t=fract(uLT*aI.w/c.z+aI.x)*c.y;float f=floor(t);return vec3(c.x+f,c.x+mod(f+1.,c.y),t-f);}t=clamp(k,0.,1.)*(c.y-1.);float f=min(floor(t),max(0.,c.y-2.));return vec3(c.x+f,c.x+min(f+1.,c.y-1.),t-f);}')
        .replace('#include <color_vertex>', 'vColor=color;\n#ifdef USE_INSTANCING_COLOR\nvColor=mix(vColor,vColor*instanceColor,aG.z);\n#endif')
        .replace('#include <beginnormal_vertex>', 'int st=int(aI.y+.5);vec4 cs=uCl[st];mat3x4 lm;if(st==0)lm=lM(lR(uCl[0],0.));else{vec4 cm=uCm[st];float k=aI.z,w=cs.z>0.?k:smoothstep(-.001,max(cm.y,.0001),k)*(1.-smoothstep(1.-max(cm.z,.0001),1.001,k));if(cs.z<0.&&cm.y<=0.)w=1.-smoothstep(1.-max(cm.z,.0001),1.001,k);lm=lM(lR(cs,k));if(w<.995){mat3x4 lb=lM(lR(uCl[int(cm.x+.5)],0.));lm=lb*(1.-w)+lm*w;}}\nvec3 objectNormal=normalize(vec4(normal,0.)*lm);' + (mode === 'school' ? 'float oa=uLT*aS.y+aS.w*6.2832,oc=cos(oa),oz=sin(oa);objectNormal=vec3(objectNormal.x*oc-objectNormal.z*oz,objectNormal.y,objectNormal.x*oz+objectNormal.z*oc);' : ''))
        .replace('#include <begin_vertex>', 'vec3 transformed=(vec4(position,1.)*lm)*uBK;vG=aG;vO=position;if(aG.y>7.5&&aG.y<8.5){float q=ln(position*.42+vec3(0.,-uLT*1.6,uLT*1.1)),q2=ln(position*1.1+vec3(uLT*.8,-uLT*2.6,0.));transformed+=objectNormal*((q-.5)*2.2+(q2-.5)*.9)*uBK;vO.x=q;}' + (mode === 'school' ? 'float ol=1.+.22*sin(oa*2.+aS.w*40.);transformed=vec3(transformed.x*oc-transformed.z*oz,transformed.y,transformed.x*oz+transformed.z*oc);float os=max(length(instanceMatrix[0].xyz),1e-4);transformed+=vec3(oc*aS.x*ol,sin(uLT*.7+aS.w*30.)*aS.z,oz*aS.x*ol)/os;' : ''))
        .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 lq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nlq=instanceMatrix*lq;\n#endif\nvW=(modelMatrix*lq).xyz;');
      const pat = 'float lz=length(vViewPosition),fd=smoothstep(150.,40.,lz);vec3 VV=normalize(vViewPosition);float mt=floor(vG.y+.5);vec3 dc=diffuseColor.rgb;float gls=0.;' +
        'if(mt<.5){}else if(mt<1.5){float n=ln(vO*vec3(9.,3.2,9.)),n2=ln(vO*vec3(4.,1.7,4.)+7.);dc*=1.+(-.16*smoothstep(.62,.5,n)+.13*smoothstep(.62,.72,n2))*fd;}' +
        'else if(mt<2.5){vec2 q=vec2(atan(vO.x,vO.y)*5.,vO.z*3.2);float r=floor(q.y);vec2 f=vec2(fract(q.x+mod(r,2.)*.5)-.5,fract(q.y));dc*=1.-.24*smoothstep(.36,.46,length(vec2(f.x*.9,(f.y-.12)*.55)))*fd;}' +
        'else if(mt<3.5){vec3 r=reflect(-VV,normal);float b=smoothstep(.1,.16,r.y)*.42+smoothstep(-.35,-.3,r.y)*.3+smoothstep(.62,.68,r.y)*.6;dc*=.5+b;gls=1.;}else if(mt<4.5)gls=1.;' +
        'else if(mt<5.5){float f=pow(1.-abs(dot(normal,VV)),1.6);totalEmissiveRadiance+=dc*(.18+f*1.1);dc*=.75;}' +
        'else if(mt<6.5){float n=ln(vO*1.4),n2=ln(vO*4.);dc*=.82+.2*smoothstep(.42,.5,n)+.14*smoothstep(.6,.66,n2)*fd-.2*smoothstep(.05,.0,abs(n-.5))*fd;}' +
        'else if(mt<7.5){float r=floor(vO.z*2.6+vO.y*1.4);float f=fract(vO.z*2.6+vO.y*1.4);dc*=1.-.2*smoothstep(.75,.95,f+.18*sin(vO.x*14.+r*2.))*fd;}' +
        'else if(mt<8.5){dc=mix(dc*vec3(.52,.68,.95),vec3(1.),smoothstep(.3,.62,vO.x+normal.y*.18));totalEmissiveRadiance+=dc*.22;}' +
        'else{float n=ln(vec3(vO.x*3.,vO.y*.6,vO.z*3.));dc*=.84+.24*step(.5,n);}diffuseColor.rgb=dc;';
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG,vW,vO;uniform vec3 uRim;' + (U ? 'uniform float uT;' + NOISE + FOGF : '') + N3)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + pat + 'float rm=1.-abs(dot(normal,VV));totalEmissiveRadiance+=dc*max(vG.x,0.)+uRim*pow(rm,3.2)*' + (U ? '.32*uFR.z' : '.3') + ';')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n{vec3 LC=directionalLights[0].color/PI,LD=directionalLights[0].direction;float al=max(dot(diffuseColor.rgb,vec3(.333)),1e-3);float tt=dot(reflectedLight.directDiffuse,vec3(.333))/al/max(dot(LC,vec3(.333)),1e-3);float cl=.5*smoothstep(.04,.16,tt)+.5*smoothstep(.4,.56,tt);reflectedLight.directDiffuse=diffuseColor.rgb*LC*cl;float ao=1.+min(vG.x,0.);reflectedLight.directDiffuse*=ao;reflectedLight.indirectDiffuse*=ao;if(gls>.5)reflectedLight.directDiffuse+=min(LC,vec3(1.2))*smoothstep(.955,.975,dot(normal,normalize(LD+VV)))*.75;}\n#endif');
      if (U) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=haze(outgoingLight,vW);\n#include <opaque_fragment>').replace('#include <fog_fragment>', '');
    };
    m.customProgramCacheKey = () => 'life' + (U ? 'U' : '') + mode; return m;
  }

  /* ---------- registro ---------- */
  const DEFS = {}, built = {}, META = {}, mats = new WeakMap();
  const def = (n, meta, fn) => { DEFS[n] = fn; META[n] = meta; };
  const get = (n, v) => { const k = n + (v == null ? '' : ':' + v); if (!built[k]) { if (!DEFS[n]) throw Error('LIFE sconosciuta: ' + n); const r = new Rig(); DEFS[n](r, v); built[k] = r.build(); built[k].tris = r.tris; } return built[k]; };
  const rnd = i => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
  const matOf = (B, C, mode) => { const key = C ? C.uni : B; let q = mats.get(key); if (!q) mats.set(key, q = new Map()); const k = B.g.uuid + (C ? 'c' : '') + (mode || ''); if (!q.has(k)) q.set(k, material(B, C, mode)); return q.get(k); };
  function make(n, o = {}) { // {n istanze, C kit della mappa (nebbia, luci e tempo di gara), v variante}
    const B = get(n, o.v), N = o.n || 64, g = new T.BufferGeometry(); for (const k in B.g.attributes) g.setAttribute(k, B.g.attributes[k]); g.setIndex(B.g.index); g.boundingBox = B.g.boundingBox; g.boundingSphere = B.g.boundingSphere;
    const a = new Float32Array(N * 4); for (let i = 0; i < N; i++) { a[i * 4] = rnd(i); a[i * 4 + 3] = .92 + .16 * rnd(i + 50); } const A = new T.InstancedBufferAttribute(a, 4); A.setUsage(T.DynamicDrawUsage); g.setAttribute('aI', A);
    const M = META[n], bb = B.g.boundingBox, size = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z].map(q => +(q * B.k).toFixed(2));
    return { name: n, geo: g, mat: matOf(B, o.C, o.mode), size, tris: B.tris, r: M.r, hgt: M.hgt, hit: M.hit || 'bounce', notes: M.notes || '', dur: B.dur, loop: B.loop, setInstance };
  }
  function setState(mesh, i, state = 0, t = 0, phase, speed) { const A = mesh.geometry.attributes.aI, a = A.array, j = i * 4; if (phase != null) a[j] = phase; a[j + 1] = state; a[j + 2] = t; if (speed != null) a[j + 3] = speed; A.needsUpdate = true; }
  const cc = new T.Color();
  function setInstance(mesh, i, matrix, o = {}) { mesh.setMatrixAt(i, matrix); mesh.instanceMatrix.needsUpdate = true; setState(mesh, i, o.state, o.t, o.phase, o.speed); if (o.c != null) { mesh.setColorAt(i, cc.set(o.c)); mesh.instanceColor.needsUpdate = true; } }
  function mesh(n, o = {}) { const q = make(n, o), m = new T.InstancedMesh(q.geo, q.mat, o.n || 1); m.frustumCulled = false; m.name = n; m.life = q; return m; }
  /* stato ciclico deterministico: scrive o.st e o.k. P periodo, a preavviso (s), b azione (s), ph fase 0..1, act stato d'azione */
  function cycle(o, t, P, a, b, ph = 0, act = 2, tell = 1) { let q = ((t / P + ph) % 1 + 1) % 1 * P; if (q < a) { o.st = tell; o.k = q / a; } else if (q < a + b) { o.st = act; o.k = (q - a) / b; } else { o.st = 0; o.k = 0; } return q; }
  const w0 = { s: 0, x: 0, h: 0, ry: 0, rx: 0, rz: 0, sc: 1, on: true, path: null, tell: 1, st: 0, k: 0, sp: null };
  function drive(C, a, q, at) { const A = q.geo.attributes.aI, n = a.n || 1, D = q.dur[3] || .6; C.onUpdate((t, dt, cam, now) => { if (now == null) now = C.track.now || 0; const m = a.mesh || a; if (!m.visible) return; let ch = false; for (let i = 0; i < n; i++) { w0.s = w0.x = w0.h = w0.ry = w0.rx = w0.rz = w0.st = w0.k = 0; w0.sc = 1; w0.on = true; w0.wx = null; at(i, now, w0); const b = a.bump ? now - a.bump[i] : -1; if (b >= 0 && b < D) { w0.st = 3; w0.k = b / D; } const j = i * 4; if (A.array[j + 1] !== w0.st || A.array[j + 2] !== w0.k) { A.array[j + 1] = w0.st; A.array[j + 2] = w0.k; ch = true; } } if (ch) A.needsUpdate = true; }); }
  /* attore di gara: come C.actor ma per nome; in at(i,t,o) si può scrivere o.st (stato) e o.k (0..1). Dopo un urto parte da solo lo stato hit */
  function actor(C, n, o) { const q = make(n, { n: o.n || 1, C, v: o.v }), at = o.at, a = C.actor({ r: q.r, hgt: q.hgt, hit: q.hit, name: n, ...o, geo: q.geo, mat: q.mat, at(i, t, w) { w.st = 0; w.k = 0; at(i, t, w); } }); if (o.phase) for (let i = 0; i < a.n; i++) q.geo.attributes.aI.array[i * 4] = o.phase(i); drive(C, a, q, at); a.life = q; return a; }
  /* scenografia viva (nessun urto): come C.move, con o.wx/wy/wz oppure o.s/x/h */
  function move(C, n, o) { const q = make(n, { n: o.n || 1, C, v: o.v }), at = o.at, m = C.move({ name: n, ...o, geo: q.geo, mat: q.mat, at(i, t, w) { w.st = 0; w.k = 0; at(i, t, w); } }); m.n = o.n || 1; if (o.phase) for (let i = 0; i < m.n; i++) q.geo.attributes.aI.array[i * 4] = o.phase(i); drive(C, m, q, at); return m; }
  /* fermi sul posto e animati solo dalla GPU: list [{m:Matrix4}|{x,y,z,sc,ry,c,phase,st}] */
  function place(C, n, list, o = {}) { const q = make(n, { n: list.length, C, v: o.v }), m = new T.InstancedMesh(q.geo, q.mat, list.length), M = new T.Matrix4(), A = q.geo.attributes.aI.array, c = new V(); m.name = n; list.forEach((p, i) => { if (p.m) M.copy(p.m); else M.compose(va.set(p.x, p.y, p.z), qu.setFromEuler(eu.set(p.rx || 0, p.ry || 0, p.rz || 0, 'YXZ')), vb.setScalar(p.sc || 1)); m.setMatrixAt(i, M); c.add(va.setFromMatrixPosition(M)); if (p.c != null) m.setColorAt(i, cc.set(p.c)); if (p.phase != null) A[i * 4] = p.phase; if (p.st) { A[i * 4 + 1] = p.st; A[i * 4 + 2] = 1; } }); c.divideScalar(list.length || 1); let R = 0; for (let i = 0; i < list.length; i++) { m.getMatrixAt(i, M); R = Math.max(R, va.setFromMatrixPosition(M).distanceTo(c)); } m.boundingSphere = new T.Sphere(c.clone(), R + Math.max(...q.size) * (o.big || 3)); (o.group || C).add(m); return m; }
  /* banco: gira attorno a un centro, tutto in GPU. {at:[x,y,z], n, r raggio, h spessore, v rad/s, sc, tint:[...]} */
  function school(C, n, o) { const N = o.n || 24, q = make(n, { n: N, C, v: o.v0, mode: 'school' }), m = new T.InstancedMesh(q.geo, q.mat, N), M = new T.Matrix4(), s = new Float32Array(N * 4), p = o.at.isVector3 ? o.at : new V(...o.at), R = o.r || 12; for (let i = 0; i < N; i++) { const z = (o.sc || 1) * (.75 + .5 * rnd(i + 7)); M.makeScale(z, z, z).setPosition(p.x, p.y + (rnd(i + 20) - .5) * (o.h || 5), p.z); m.setMatrixAt(i, M); s[i * 4] = R * (.72 + .5 * rnd(i + 31)); s[i * 4 + 1] = (o.v || .35) * (.94 + .12 * rnd(i + 3)); s[i * 4 + 2] = o.bob == null ? .7 : o.bob; s[i * 4 + 3] = (o.spread || 1) * (i + rnd(i)) / N; if (o.tint) m.setColorAt(i, cc.set(o.tint[i % o.tint.length])); } q.geo.setAttribute('aS', new T.InstancedBufferAttribute(s, 4)); m.boundingSphere = new T.Sphere(p.clone(), R * 1.6 + (o.h || 5)); m.name = 'banco ' + n; (o.group || C).add(m); return m; }

  /* ==================== pittura e pezzi comuni ==================== */
  const belly = (c2, th = -.2, soft = .25) => (x, y, z, c, n) => { c.lerp(col(c2), ss(th + soft, th - soft, n.y)); };
  const grad = (c2, y0, y1) => (x, y, z, c) => { c.lerp(col(c2), ss(y0, y1, y)); };
  const spots = (c2, f = 3, th = .55) => (x, y, z, c) => { if (Math.sin(x * f + 1) * Math.sin(z * f * 1.1 + 2) + Math.sin(y * f * .9) * .4 > th) c.set(c2); };
  /* corpo di pesce: profilo laterale liscio lungo z, h altezza, w larghezza */
  const fishBody = (L, h, w, prof, seg = 12, n = 12) => { const g = limb([[0, 0, L / 2], [0, 0, 0], [0, 0, -L / 2]], prof, seg, n); g.scale(w, h, 1); g.computeVertexNormals(); return g; };
  const swim = (P, k, pre, n, a, dl = .13, ph = 0, ax = 1) => { for (let i = 0; i < n; i++) { const r = a * (.35 + i / n) * S(k, 1, ph - i * dl); P.r(pre + i, ax ? 0 : r, ax ? r : 0); } };

  /* ==================== BAIA ==================== */
  def('crab', { r: 1.9, hgt: 2.6, hit: 'bounce', notes: 'cammina di lato (muovilo lungo x); tell alza le chele, act le sbatte a terra' }, R => {
    const c = 0xff4f38, d = 0xc92a2c, l = 0xffc9a0; R.bone('body', 0, [0, 1.1, 0]);
    const sh = ball(1, 20, 14); R.add(sh, c, { b: 'body', s: [1.62, .82, 1.15], t: [0, 1.25, 0], m: 'gloss', f: (x, y, z, k, n) => { if (n.y < -.12) k.set(l); else if (Math.sin(x * 4.2) * Math.sin(z * 4.6 + 1) > .62) k.set(0xff8a5c); } });
    for (const [x, z, r] of [[-.85, -.2, .2], [.85, -.2, .2], [0, -.55, .24], [-.45, -.75, .14], [.45, -.75, .14]]) R.add(ball(r, 8, 6), 0xffa26e, { b: 'body', s: [1, .6, 1], t: [x, 1.98 - Math.abs(x) * .28 - (z < -.6 ? .22 : 0), z], m: 'gloss' });
    R.add(limb([[-.42, 1.02, 1.03], [0, .88, 1.12], [.42, 1.02, 1.03]], .07, 6, 6), 0x6a1420, 'body').add(box(.16, .15, .06), 0xffffff, { b: 'body', t: [.16, .87, 1.13] });
    R.pair((s, q) => {
      R.bone('st' + q, 'body', [s * .42, 1.8, .6]); R.add(limb([[s * .42, 1.75, .6], [s * .5, 2.3, .7]], [.14, .1], 7, 3), c, 'st' + q);
      R.add(ball(.36, 14, 10), 0xffffff, { b: 'st' + q, t: [s * .52, 2.56, .72], m: 'gloss', g: .15 }).add(ball(.2, 9, 7), 0x14121e, { b: 'st' + q, s: [1, 1.15, .5], t: [s * .5, 2.56, 1.02] }).add(ball(.065, 5, 4), 0xffffff, { b: 'st' + q, t: [s * .5 + .08, 2.66, 1.11], g: 1.3 }).add(new T.SphereGeometry(.4, 12, 4, 0, TAU, 0, PI * .42), c, { b: 'st' + q, r: [-.45, 0, -s * .25], t: [s * .52, 2.57, .72] });
      const big = s > 0 ? 1.28 : 1; R.bone('ar' + q, 'body', [s * 1.35, 1.25, .5]).bone('cl' + q, 'ar' + q, [s * 2.05, 1.5, 1.15]).bone('pi' + q, 'cl' + q, [s * 2.02, 1.72 + .1 * big, 1.5]);
      R.add(limb([[s * 1.3, 1.2, .45], [s * 1.95, 1.05, .7], [s * 2.05, 1.5, 1.15]], [.24, .2, .27], 8, 6), d, { b: 'ar' + q, m: 'gloss' });
      const g = ball(.62 * big, 14, 10); R.add(g, c, { b: 'cl' + q, s: [.72, .92, 1.1], t: [s * 2.05, 1.7, 1.5], m: 'gloss', f: belly(l, -.45) });
      R.add(limb([[s * 2.05, 1.5, 1.85], [s * 1.98, 1.42, 2.4 + .1 * big], [s * 1.8, 1.72, 2.75 + .2 * big]], [.27 * big, .24 * big, .03], 8, 7), l, { b: 'cl' + q, m: 'gloss' });
      R.add(limb([[s * 2.03, 2.05, 1.75], [s * 1.98, 2.5, 2.25 + .1 * big], [s * 1.82, 2.02, 2.8 + .2 * big]], [.3 * big, .28 * big, .03], 8, 7), c, { b: 'pi' + q, m: 'gloss' });
      for (let i = 0; i < 3; i++) { const z = .35 - i * .5, L = 'l' + i + q; R.bone(L, 'body', [s * 1.25, 1, z]).bone(L + 'k', L, [s * 1.95, 1.35, z * 1.5]); R.add(limb([[s * 1.2, 1, z], [s * 1.95, 1.35, z * 1.5]], [.17, .16], 7, 3), c, L).add(limb([[s * 1.95, 1.35, z * 1.5], [s * 2.3, .7, z * 1.9], [s * 2.25, .02, z * 2.1]], [.16, .12, .03], 7, 5), d, L + 'k'); }
    }); R.ao(0, 1.2, .4);
    const legs = (P, k, a) => R.pair((s, q) => { for (let i = 0; i < 3; i++) { const p = i * .5 + (s > 0 ? .25 : 0); P.r('l' + i + q, 0, 0, s * a * Math.max(0, S(k, 2, p))).r('l' + i + q + 'k', 0, 0, a * .9 * S(k, 2, p + .25)); } });
    R.clip(0, 1.1, (k, P) => { legs(P, k, .5); P.t('body', 0, .1 * S(k, 4), 0).r('body', 0, 0, .06 * S(k, 2)); R.pair((s, q) => { P.r('ar' + q, .12 * S(k, 2, s * .1), s * .1 * S(k), 0).r('pi' + q, -.42 * Math.max(0, S(k, 2, s * .25)) - .12).r('st' + q, .1 * S(k, 2, .1), 0, s * .12 * S(k, 2)); }); });
    R.clip(1, .6, (k, P) => { const u = K(k, 0, 0, .35, 1.15, 1, 1), q0 = K(k, 0, 0, .18, -.22, .5, .1, 1, .06), t = .05 * S(k, 6); P.t('body', 0, q0 * 1.1, -.1 * u).sq('body', 1 + q0 * .6); R.pair((s, q) => P.r('ar' + q, -1.15 * u + t, s * .1 * u, s * .35 * u).r('pi' + q, -.75 * u).s('st' + q, 1 + .12 * u, 1 + .4 * u, 1 + .12 * u)); });
    R.clip(2, .5, (k, P) => { const u = K(k, 0, 1, .22, -.42, .5, -.3, 1, 0), v = K(k, 0, 1, .22, 0, 1, 0), j = K(k, 0, .06, .2, -.3, .5, .12, 1, 0); P.t('body', 0, j, .25 * (1 - v) * (1 - k)).sq('body', 1 + j * .5); R.pair((s, q) => P.r('ar' + q, -1.15 * u, s * .1 * u - s * .3 * (1 - v) * (1 - k), s * .35 * v).r('pi' + q, -.75 * v).s('st' + q, 1, 1 + .4 * v - .25 * (1 - v) * (1 - k), 1)); });
    R.clip(3, .6, (k, P) => { const q0 = K(k, 0, .45, .25, 1.35, .5, .85, .75, 1.08, 1, 1); P.sq('body', q0).t('body', 0, K(k, 0, -.5, .3, .8, .65, 0, 1, 0), 0).r('body', 0, K(k, 0, 0, .7, TAU, 1, TAU), 0); legs(P, k * 3, .7); R.pair((s, q) => P.r('ar' + q, 0, 0, s * K(k, 0, .9, 1, 0)).r('st' + q, .5 * S(k, 4), 0, s * .6 * S(k, 5) * (1 - k))); }, { n: 28 });
  });

  def('turtle', { r: 1.7, hgt: 1.6, hit: 'bounce', notes: 'nuota: muovila lungo z' }, R => {
    const c = 0x4fb58a, d = 0x2f8a74, s1 = 0x9a5a34; R.bone('b', 0, [0, .8, 0]).chain('n', 'b', [[0, .8, 1.2], [0, .95, 1.65], [0, 1.05, 2.1]]);
    R.add(ball(1, 20, 12), s1, { b: 'b', s: [1.35, .78, 1.6], t: [0, .85, 0], m: 'gloss', f: (x, y, z, k, n) => { if (n.y < -.1) k.set(0xf6e2b0); } }).add(tor(1, .13, 6, 26), 0xe0a45c, { b: 'b', r: [PI / 2], s: [1.36, 1, 1.62], t: [0, .8, 0], m: 'gloss' });
    for (let i = 0; i < 9; i++) { const a = i * TAU / 6, hx = i < 6, x = hx ? Math.cos(a) * .78 : 0, z = hx ? Math.sin(a) * .98 : (i - 7) * .001; if (!hx && i > 6) continue; const y = .85 + .78 * Math.sqrt(Math.max(0, 1 - (x / 1.35) ** 2 - (z / 1.6) ** 2)); R.add(cyl(.33, .42, .12, 6), i % 2 ? 0xc98046 : 0xb86c3a, { b: 'b', r: [z * .42, 0, -x * .55], t: [x, y, z], m: 'gloss' }); }
    R.add(limb([[0, .8, 1.2], [0, .92, 1.7], [0, 1.05, 2.05]], [.36, .33, .3], 10, 6), c, { sk: ['n0', 'n1', 'n2'] }).add(ball(.48, 14, 10), c, { b: 'n2', s: [1, .92, 1.15], t: [0, 1.12, 2.35], f: (x, y, z, k) => { if (y > 1.3 && Math.sin(x * 9) * Math.sin(z * 9) > .3) k.set(d); } }).add(limb([[-.2, .96, 2.78], [0, .9, 2.88], [.2, .96, 2.78]], .028, 5, 5), 0x1c4a40, 'n2');
    R.eyes('n2', .34, 1.24, 2.58, .17, { iris: 0x2a1c14, lid: d, yaw: .7, is: .75, ps: .5 });
    R.pair((s, q) => { R.bone('f' + q, 'b', [s * .95, .72, .85]).bone('g' + q, 'f' + q, [s * 1.9, .62, .65]).bone('h' + q, 'b', [s * .8, .65, -1.1]);
      const w = (a, b) => skin([a, b].flatMap((r, i) => i ? [] : [r, r.map((p, j) => [(p[0] + b[j][0]) / 2, p[1] + .12, (p[2] + b[j][2]) / 2]), b])); const A = [[.8, .75, 1.25], [1.5, .72, 1.2], [2.2, .6, .7], [2.75, .5, -.1]].map(p => [p[0] * s, p[1], p[2]]), B2 = [[.8, .72, .4], [1.4, .66, .25], [2, .56, .0], [2.75, .5, -.12]].map(p => [p[0] * s, p[1], p[2]]);
      R.add(w(A, B2), c, { sk: ['f' + q, 'g' + q], f: (x, y, z, k) => { if (Math.sin(x * 6) * Math.sin(z * 7) > .2) k.set(d); } }); R.add(limb([[s * .8, .72, .85], [s * 1.7, .68, .75], [s * 2.6, .5, 0]], [.2, .12, .03], 7, 6), c, { sk: ['f' + q, 'g' + q] });
      R.add(ball(.5, 10, 6), c, { b: 'h' + q, s: [.62, .16, 1], r: [0, s * .6], t: [s * 1.1, .62, -1.5] }); });
    R.clip(0, 2.4, (k, P) => { const f = S(k) - .25 * S(k, 2); P.t('b', 0, -.16 * S(k, 1, .1), .12 * S(k, 1, .2)).r('b', .07 * S(k, 1, .15)); R.pair((s, q) => P.r('f' + q, .3 * S(k, 1, .25), 0, s * .65 * f).r('g' + q, 0, 0, s * .6 * S(k, 1, -.14)).r('h' + q, 0, .2 * S(k, 1, s * .2), 0)); P.r('n0', -.1 * S(k, 1, .1), .1 * S(k)).r('n1', -.08, .1 * S(k)).blink(k, .6, .05); });
    R.clip(3, .7, (k, P) => { const u = K(k, 0, 0, .12, 1, .7, 1, 1, 0); P.r('b', 0, K(k, 0, 0, .8, TAU * 2, 1, TAU * 2), .2 * S(k, 3) * u).t('n0', 0, 0, -1.1 * u).s('n0', 1 - .3 * u).s('fL', 1 - .75 * u).s('fR', 1 - .75 * u).s('hL', 1 - .7 * u).s('hR', 1 - .7 * u).r('lid', 1.6 * u); }, { n: 28 });
  });

  const FISH = {
    1(R) { // "Vela": alto e piatto, pinne lunghe
      const f = (x, y, z, k) => { const b = Math.abs(z - .35) < .13 || Math.abs(z + .3) < .15; k.set(b ? 0x2a4ae0 : z < -.6 ? 0xff9a2a : 0xffd83a); }; R.chain('s', 0, [[0, 0, .3], [0, 0, -.25], [0, 0, -.8]]); const sk = ['s0', 's1', 's2'];
      R.add(fishBody(1.9, 1.5, .5, [.1, .42, .55, .4, .12], 12, 14), 0xffd83a, { sk, m: 'gloss', f, tint: 1 }); R.add(flat([[0, 0], [-.75, .75], [-.5, .05], [-.75, -.7]], .05), 0xff9a2a, { sk, r: [0, -PI / 2], t: [0, 0, -.85] }); for (const u of [1, -1]) R.add(flat([[.45, 0], [-.35, .95], [-.95, 1.25], [-.6, 0]].map(q => [q[0], q[1] * u]), .05), 0x2a4ae0, { sk, r: [0, -PI / 2], t: [0, .6 * u, 0] }); R.eyes('s0', .2, .16, .62, .17, { iris: 0x14121e, yaw: 1.1, is: .7, ps: .5 }).add(tor(.09, .035, 5, 10), 0xff7a5a, { b: 's0', t: [0, -.05, .97] }); fins(R, 's0', .24, -.1, .2, .5, 0xffb02e);
    },
    2(R) { // "Tondo": palla buffa a pois
      R.chain('s', 0, [[0, 0, .3], [0, 0, -.45], [0, 0, -.9]]); R.add(ball(.8, 16, 12), 0xff6fa8, { b: 's0', s: [1, .95, 1.05], m: 'gloss', tint: 1, f: (x, y, z, k, n) => { if (n.y < -.25) k.set(0xfff0dc); else if (Math.sin(x * 7) * Math.sin(z * 7 + 1) * Math.sin(y * 6 + 1) > .3) k.set(0xffd0e4); } }).add(flat([[0, .06], [-.6, .5], [-.45, 0], [-.6, -.5], [0, -.06]], .06), 0xffb03a, { sk: ['s0', 's1', 's2'], r: [0, -PI / 2], t: [0, 0, -.72] }).add(flat([[.3, 0], [0, .42], [-.4, .3], [-.45, 0]], .06), 0xffb03a, { b: 's0', r: [0, -PI / 2], t: [0, .72, 0] }); R.eyes('s0', .42, .22, .56, .26, { iris: 0x2a1a50, yaw: .5, lid: 0xff6fa8, is: .7, ps: .48 }).add(tor(.11, .05, 6, 12), 0xffa0a0, { b: 's0', t: [0, -.12, .82] }); fins(R, 's0', .72, -.1, .1, .5, 0xffb03a);
    },
    3(R) { // "Saetta": affusolato a strisce
      R.chain('s', 0, [[0, 0, .7], [0, 0, 0], [0, 0, -.7], [0, 0, -1.2]]); const sk = ['s0', 's1', 's2', 's3']; R.add(fishBody(2.7, .95, .62, [.06, .3, .42, .3, .07], 10, 14), 0x38c8f0, { sk, m: 'gloss', tint: 1, f: (x, y, z, k, n) => { if (y < -.04) k.set(0xf2fbff); else if (Math.abs(y - .1) < .06) k.set(0xffe14d); else if (y > .2) k.set(0x1a62c8); } }).add(flat([[0, 0], [-.6, .62], [-.3, 0], [-.6, -.62]], .05), 0x1a62c8, { sk, r: [0, -PI / 2], t: [0, 0, -1.28] }).add(flat([[.2, 0], [-.35, .4], [-.4, 0]], .05), 0x1a62c8, { sk, r: [0, -PI / 2], t: [0, .34, 0] }); R.eyes('s0', .19, .08, .92, .11, { iris: 0x14121e, yaw: 1.2, is: .7, ps: .5 }); fins(R, 's0', .22, -.1, .45, .45, 0x1a62c8);
    }
  };
  function fins(R, b, x, y, z, l, c) { R.pair((s, q) => { R.bone('p' + q, b, [s * x, y, z]); R.add(flat([[0, .1], [l, .16], [l * 1.1, -.12], [l * .5, -.26], [0, -.1]].map(p => [p[0] * s, p[1]]), .04), c, { b: 'p' + q, r: [0, s * .7], t: [s * x, y, z] }); }); }
  for (const v of [1, 2, 3]) def('fish' + v, { r: 1, hgt: 1.4, hit: 'none', tint: 0xffffff, notes: 'tinta per istanza sul corpo; usalo con LIFE.school' }, R => { FISH[v](R); const n = v === 3 ? 4 : 3; R.clip(0, v === 3 ? .5 : v === 2 ? .8 : .9, (k, P) => { swim(P, k, 's', n, v === 2 ? .35 : .5, .16); R.pair((s, q) => P.r('p' + q, 0, 0, s * .5 * S(k, v === 2 ? 2 : 1, .1))); if (v === 2) P.s('s0', 1 + .05 * S(k), 1 - .05 * S(k), 1); }); R.clip(1, .4, (k, P) => { const u = K(k, 0, 0, 1, 1); if (v === 2) P.s('s0', 1 + .45 * u); P.t('s0', 0, 0, -.3 * u); }); });

  def('sentinel', { r: 1.3, hgt: 2, hit: 'none', notes: 'pesce guida del segreto: stella luminosa in fronte, act = invito (giravolta e lampo)' }, R => {
    R.chain('s', 0, [[0, 0, .5], [0, 0, -.2], [0, 0, -.8], [0, .1, -1.4]]).bone('lu', 's0', [0, .75, .7]); const sk = ['s0', 's1', 's2', 's3'];
    R.add(fishBody(2.5, 1.12, .66, [.14, .56, .66, .42, .1], 14, 16), 0x16b8a6, { sk, m: 'scale', f: (x, y, z, k, n) => { if (n.y < -.4) k.set(0xffe9b8); else if (z > .6) k.set(0xffc23a); else if (Math.sin(z * 7 + Math.abs(y) * 5) > .75) { k.set(0x8affe8); return .5; } } });
    const sw = []; for (let i = 0; i < 5; i++) { const a = -.95 + i * .475; sw.push(limb([[0, 0, -1.15], [0, Math.sin(a) * .7, -1.6 - .3 * Math.cos(a)], [0, Math.sin(a) * 1.35 + .1, -1.75 - .75 * Math.cos(a)]], [.1, .2, .04], 6, 6)); } sw.forEach((g, i) => R.add(g, i % 2 ? 0xff8a3a : 0xffc23a, { sk, g: .25 }));
    for (let i = 0; i < 4; i++) R.add(limb([[0, .6, .35 - i * .3], [0, 1.25 - i * .1, .05 - i * .34]], [.13, .03], 6, 3), 0xffc23a, { b: 's0', g: .3 }); fins(R, 's0', .4, -.15, .3, .8, 0xff8a3a);
    R.add(limb([[0, .55, .85], [0, 1.15, 1.15], [0, 1.2, 1.55]], [.05, .03], 5, 6), 0xffc23a, 'lu').add(flat(starPts(.27, .12), .12), 0xfff2a0, { b: 'lu', t: [0, 1.2, 1.6], g: 1.4 }); R.eyes('s0', .34, .14, .88, .24, { iris: 0x5a2ad0, yaw: .75, lid: 0xffc23a, is: .72, ps: .46 }).add(limb([[-.14, -.24, 1.14], [0, -.31, 1.2], [.14, -.24, 1.14]], .03, 5, 5), 0x7a3010, 's0');
    R.clip(0, 1.4, (k, P) => { swim(P, k, 's', 4, .4, .14); P.t('s0', 0, .08 * S(k, 1), 0).r('lu', .25 * S(k, 1, .2)); R.pair((s, q) => P.r('p' + q, 0, 0, s * .5 * S(k, 1, .1))); P.blink(k, .5, .07); });
    R.clip(2, 1, (k, P) => { P.r('s0', K(k, 0, 0, .15, .25, .75, -TAU, 1, -TAU)).s('lu', 1 + .3 * bp(k, .5, .5)); swim(P, k * 3, 's', 4, .4, .14); }, { fin: .1, n: 32 });
  });

  def('whale', { r: 6, hgt: 7, hit: 'none', notes: 'eroe: 21 m, nuoto lentissimo; act = colpo di coda e capriola lenta; hero star = starwhale' }, R => whale(R, 0));
  def('starwhale', { r: 7, hgt: 8, hit: 'none', notes: 'balena stellare 26 m: costellazioni accese, costole luminose' }, R => { whale(R, 1); R.scale(1.25); });
  function whale(R, st) {
    const c = st ? 0x2a2a8a : 0x2f6fb4, b2 = st ? 0x8a6aff : 0xf2f6f4; R.chain('s', 0, [[0, 0, 7], [0, 0, 3.5], [0, 0, 0], [0, .2, -3.5], [0, .4, -6.5], [0, .5, -9]]); const sk = [0, 1, 2, 3, 4, 5].map(i => 's' + i);
    const g = limb([[0, -.1, 8.3], [0, .05, 5], [0, .1, 1], [0, .25, -4], [0, .5, -9.4]], k => Math.max(.3, 3.1 * Math.pow(Math.sin(PI * Math.min(1, .16 + k * .86)), .8) * (1 - .32 * k)), 20, 26); R.add(g, c, { sk, m: 'gloss', f: (x, y, z, k, n) => { if (y < -.5 - .06 * (z - 4) && z > -4.5) { k.set(b2); k.multiplyScalar(.86 + .14 * Math.sign(Math.sin(Math.atan2(x, -y) * 17))); return st ? .5 : 0; } if (st) { k.lerp(col(0x7a2ab0), ss(-2, 3, y) * .8); return .22; } k.lerp(col(0x1a3f78), ss(.6, 2.6, y) * .7); if (!st && Math.sin(x * 2.1 + z) * Math.sin(z * 1.7 + y) > .82) k.set(0xa8d4f0); } });
    for (const s of [-1, 1]) R.add(limb([[s * 2.3, -.5, 6.6], [s * 1.75, -.75, 7.7], [0, -.85, 8.55]], .09, 5, 8), st ? 0xffd0ff : 0x16305a, { b: 's0', g: st ? 1 : 0 });
    R.eyes('s0', 2.72, .28, 5.9, .5, { iris: st ? 0xffd84a : 0x1a3050, ig: st ? 1 : .1, yaw: 1.25, lid: st ? 0x3a2a9a : 0x2a62a4, is: .72, ps: .48 });
    R.pair((s, q) => { R.bone('f' + q, 's1', [s * 2.5, -1.2, 3.6]).bone('g' + q, 'f' + q, [s * 4.6, -1.9, 2.4]).bone('u' + q, 's5', [s * .4, .55, -9.3]); const A = [], B = [], M = []; for (let i = 0; i < 6; i++) { const k = i / 5; A.push([s * (2.2 + 4.6 * k), -1.1 - 1.5 * k * k, 4.5 - 3.6 * k * k]); B.push([s * (2.2 + 4.6 * k), -1.25 - 1.5 * k * k, 2.7 - 2 * k]); M.push([s * (2.2 + 4.6 * k), -.95 - 1.5 * k * k, 3.7 - 2.7 * k]); } R.add(skin([A, M, B]), c, { sk: ['f' + q, 'g' + q], g: st ? .3 : 0, f: (x, y, z, k) => { if (Math.abs(x) > 5.8) k.set(b2); } });
      const A2 = [], B3 = [], M2 = []; for (let i = 0; i < 6; i++) { const k = i / 5; A2.push([s * 3.7 * k, .55 + .4 * k * k, -8.7 - 1.9 * k * k]); B3.push([s * 3.7 * k, .5 + .4 * k * k, -10 - 1.1 * Math.sin(PI * k) - .7 * k * k]); M2.push([s * 3.7 * k, .72 + .4 * k * k, -9.4 - 1.4 * k * k]); } R.add(skin([A2, M2, B3]), c, { b: 'u' + q, g: st ? .4 : 0 }); });
    if (st) { for (let i = 0; i < 46; i++) { const a = rnd(i) * 2.6 - 1.3, z = 7 - rnd(i + 60) * 14, k = (8.3 - z) / 17.7, r = 3.1 * Math.pow(Math.sin(PI * Math.min(1, .16 + k * .86)), .8) * (1 - .32 * k) + .05; R.add(new T.OctahedronGeometry(.1 + .13 * rnd(i + 9)), [0xfff2b0, 0x9ff4ff, 0xffb0f0][i % 3], { sk, t: [Math.sin(a) * r, Math.cos(a) * r + .1, z], g: 1.5 }); } for (let i = 0; i < 7; i++) { const z = 5 - i * 1.7, k = (8.3 - z) / 17.7, r = 3.1 * Math.pow(Math.sin(PI * Math.min(1, .16 + k * .86)), .8) * (1 - .32 * k) + .04; R.add(tor(r, .07, 5, 30, PI * .9), 0x7af4ff, { sk, r: [0, 0, PI * .05], t: [0, .1, z], g: 1.2 }); } }
    const sw = (P, k, a) => { for (let i = 0; i < 6; i++) P.r('s' + i, a * (.25 + i * .22) * S(k, 1, -i * .12)); R.pair((s, q) => P.r('u' + q, .35 * S(k, 1, -.75), 0, s * .18 * S(k, 1, -.7)).r('f' + q, .15 * S(k, 1, .2), 0, s * .28 * S(k, 1, .05)).r('g' + q, 0, 0, s * .3 * S(k, 1, -.12))); };
    R.clip(0, st ? 6 : 4.5, (k, P) => { sw(P, k, .16); P.t('s0', 0, .5 * S(k, 1, .2), 0).blink(k, .6, .03); }, { n: 32 });
    R.clip(2, 4, (k, P) => { sw(P, k * 2, .24); P.r('s0', K(k, 0, 0, .2, .3, .6, -.5, 1, 0), 0, K(k, 0, 0, .25, -.15, .85, TAU, 1, TAU)); }, { n: 48, fin: .1 });
  }

  def('gull', { r: .8, hgt: 1.1, hit: 'none', notes: 'idle = posato (si guarda attorno), 4 = in volo, tell/act = grido' }, R => {
    R.bone('b', 0, [0, .55, 0]).bone('h', 'b', [0, .85, .32]).bone('jw', 'h', [0, 1.0, .78]).bone('tl', 'b', [0, .55, -.6]);
    R.add(limb([[0, .78, .42], [0, .55, .05], [0, .52, -.65]], [.22, .36, .1], 12, 10), 0xffffff, { b: 'b', f: grad(0xffffff, .3, .5) }).add(flat([[-.12, 0], [-.24, -.45], [.24, -.45], [.12, 0]], .05), 0xe4eaf4, { b: 'tl', r: [PI / 2 - .1], t: [0, .56, -.6] }).add(ball(.27, 14, 10), 0xffffff, { b: 'h', s: [.95, 1, 1.05], t: [0, 1.08, .48] }).add(limb([[0, 1.08, .7], [0, 1.08, .98], [0, .98, 1.12]], [.1, .08, .03], 7, 5), 0xffa21f, { b: 'h', m: 'gloss' }).add(cone(.07, .3, 6), 0xff7a1f, { b: 'jw', r: [PI / 2], t: [0, .99, .88] }).eyes('h', .15, 1.17, .64, .09, { iris: 0x14121e, yaw: .5, is: .7, ps: .6, lid: 0xdfe6f2, ang: -.3 });
    R.pair((s, q) => { R.bone('w' + q, 'b', [s * .26, .7, .1]).bone('v' + q, 'w' + q, [s * .95, .74, .1]); const A = [[.2, .72, .38], [.6, .78, .44], [.98, .78, .34], [1.5, .74, .06], [2.05, .7, -.42]], B = [[.2, .68, -.3], [.6, .7, -.36], [.98, .7, -.34], [1.5, .69, -.4], [2.05, .69, -.5]]; R.add(skin([A, B].map(r => r.map(p => [p[0] * s, p[1], p[2]]))), 0xffffff, { sk: ['w' + q, 'v' + q], f: (x, y, z, k) => { k.set(Math.abs(x) > 1.6 ? 0x2a2e3c : 0xb8c6da); } }); R.bone('l' + q, 'b', [s * .13, .3, 0]); R.add(limb([[s * .13, .32, 0], [s * .13, .03, .02]], .03, 5, 2), 0xffa21f, 'l' + q).add(flat([[0, .05], [-.13, -.2], [.13, -.2]], .03), 0xffa21f, { b: 'l' + q, r: [-PI / 2], t: [s * .13, .03, 0] }); });
    const fold = (P, u) => R.pair((s, q) => P.r('w' + q, .1 * u, s * 1.25 * u, -s * .75 * u).r('v' + q, 0, s * 1.15 * u, 0).s('v' + q, 1 - .35 * u, 1, 1));
    R.clip(0, 3, (k, P) => { fold(P, 1); P.r('h', 0, K(k, 0, 0, .1, .9, .35, .9, .42, -.8, .7, -.8, .8, 0, 1, 0), 0).t('b', 0, .02 * S(k, 2), 0).r('tl', .2 * Math.max(0, S(k, 6)) * ss(.8, .85, k)).blink(k, .38, .04); }, { n: 36 });
    R.clip(1, .4, (k, P) => { fold(P, 1 - .5 * k); P.r('h', -.7 * ss(0, 1, k)).r('jw', .5 * k).sq('b', 1 - .15 * k); }); R.clip(2, .8, (k, P) => { fold(P, K(k, 0, .5, .2, .2, 1, 1)); P.r('h', K(k, 0, -.7, .15, -.9, .8, -.8, 1, 0)).r('jw', .45 + .35 * S(k, 5)); });
    const fly = (P, k, a) => R.pair((s, q) => P.r('w' + q, 0, 0, s * a * (S(k) + .15)).r('v' + q, 0, 0, s * a * .9 * S(k, 1, -.17)).r('l' + q, 1.4)); R.clip(4, .75, (k, P) => { fly(P, k, .75); P.t('b', 0, -.12 * S(k, 1, .05), 0).r('b', .06 * S(k)); }); R.clip(5, 2, (k, P) => { fly(P, k, .12); P.r('b', 0, 0, .12 * S(k)); }); R.clip(3, .6, (k, P) => { fly(P, k * 4, 1); P.r('b', 0, K(k, 0, 0, 1, TAU), 0).t('b', 0, .8 * S(k, .5), 0); });
  });

  def('octoarm', { r: 1.5, hgt: 7, hit: 'bounce', notes: 'tentacolo 8 m che esce dall’acqua: tell si inarca indietro, act sferza a terra in avanti (+z, 6 m)' }, R => {
    const n = 8, pts = Array.from({ length: n }, (_, i) => [0, i * 1.15, 0]); R.chain('t', 0, pts); const sk = pts.map((_, i) => 't' + i); R.add(limb([[0, -1, 0], [0, 3, 0], [0, 8.4, 0]], k => .95 * (1 - k * .9), 14, 26), 0xb84ae0, { sk, m: 'gloss', f: (x, y, z, k, nn) => { if (nn.z > .45) k.set(0xffb8d8); else if (Math.sin(y * 4.4 + Math.atan2(x, z) * 2) > .7) k.set(0x7a2ac0); } });
    for (let i = 0; i < 9; i++) { const y = .5 + i * .85, r = .95 * (1 - (y + 1) / 9.4 * .9); for (const s of [-1, 1]) R.add(tor(r * .3, r * .1, 5, 10), 0xfff0f6, { sk, r: [0, s * .3], t: [s * r * .36, y + (s > 0 ? .3 : 0), r * .92] }); }
    R.clip(0, 2.6, (k, P) => { for (let i = 0; i < n; i++) P.r('t' + i, .16 * S(k, 1, -i * .1) + .05 * i * .5, 0, .16 * S(k, 1, .3 - i * .12)); P.r('t7', .5).r('t6', .3); }, { n: 32 }); R.clip(1, .9, (k, P) => { const u = ss(0, .8, k); for (let i = 0; i < n; i++) P.r('t' + i, -.3 * u + (i > 4 ? .5 * u : 0), 0, .05 * S(k, 5, i * .2)); P.t('t0', 0, .6 * u, 0); }); R.clip(2, 1, (k, P) => { for (let i = 0; i < n; i++) { const u = K(k - i * .012, 0, 0, .22, 1, .5, .95, 1, 0); P.r('t' + i, -.3 * (1 - u) * (1 - ss(.5, 1, k)) + u * (i < 3 ? .5 : i > 5 ? -.28 : .06) + (i > 4 ? .5 * (1 - u) * (1 - k) : 0)); } P.t('t0', 0, .6 * (1 - ss(0, .3, k)), 0); }, { n: 30 }); R.clip(3, .6, (k, P) => { for (let i = 0; i < n; i++) P.r('t' + i, .3 * S(k, 3, -i * .1) * (1 - k), .4 * (1 - k)); P.sq('t0', K(k, 0, .7, .4, 1.2, 1, 1)); });
  });
  const crowd = () => 0, item = () => 0;

  const api = { MT, META, names: () => Object.keys(DEFS), make, mesh, setInstance, setState, cycle, actor, move, place, school, crowd, item, tick(t) { clock.value = t; }, clock, Rig, limb, skin, K, get };
  for (const n in DEFS) if (!api[n]) api[n] = o => make(n, typeof o === 'object' ? o : { v: o });
  return api;
})();
if (typeof module !== 'undefined') module.exports = LIFE;
