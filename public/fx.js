/* Scia: effetti. Post-processing (un solo passaggio finale: sfocatura radiale, frangia cromatica, bagliore,
   colore per pista), particelle, anelli, scie d'aria, ombre e materiali degli oggetti. Nessuna allocazione per frame. */
const FX = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ren, scene, cam, q = 3, half = true, W = 2, H = 2, rt = null, b0, b1, b2, u1, def = null, sunOn = false;
  let shakeQ = 0, stop = 0, kick = 0, kickV = 0, dip = 0, dipV = 0, lurch = 0, lurchV = 0, now = 0, spd = 0, tun = 0, streakA = 0, hz = 0;
  const v = new V3(), w = new V3(), z = new V3(), F = newFrame(), camV = new V3(), camO = new V3(), sun = new V3(0, 1, 0), cc = new THREE.Color(), INF = 1e6;
  const inst = (attrs, n, mat, order) => { // quad istanziato con attributi liberi
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const A = {}; for (const k in attrs) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * attrs[k]), attrs[k]); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); A[k] = a; }
    g.instanceCount = n; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return { m, g, A, n };
  };
  const OUT = '\n#include <colorspace_fragment>\n';

  /* ---------- particelle: 0 punto, 1 fumo, 2 stella, 3 scheggia, 4 coriandolo, 5 scintilla, 6 fiamma ---------- */
  const M = 520; let P, ph = 0; const vel = new Float32Array(M * 3), life = new Float32Array(M), mx = new Float32Array(M), gr = new Float32Array(M), s0 = new Float32Array(M), kd = new Uint8Array(M);
  const parts = {
    emit(x, y, zz, vx, vy, vz, c, s, l, grav = 0, kind = 0) {
      const i = ph; ph = (ph + 1) % M; const a = P.A.iP.array, C = P.A.iC.array; a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = zz; vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz;
      cc.set(c); C[i * 4] = cc.r; C[i * 4 + 1] = cc.g; C[i * 4 + 2] = cc.b; C[i * 4 + 3] = 1; s0[i] = s; life[i] = mx[i] = l; gr[i] = grav; kd[i] = kind; P.A.iK.array[i * 3 + 1] = kind; P.A.iK.array[i * 3 + 2] = Math.random() * 6.283;
    },
    burst(p, n, c, sp, s, l, grav, base, kind = 0) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, b = Math.random() * 2 - 1, r = Math.sqrt(1 - b * b), k = sp * (.4 + Math.random() * .6); this.emit(p.x, p.y, p.z, Math.cos(a) * r * k + (base ? base.x : 0), Math.abs(b) * k + (base ? base.y : 0), Math.sin(a) * r * k + (base ? base.z : 0), Array.isArray(c) ? c[i % c.length] : c, s * (.6 + Math.random() * .8), l * (.5 + Math.random() * .5), grav, kind); } },
    update(dt) {
      const a = P.A.iP.array, C = P.A.iC.array, K = P.A.iK.array, V = P.A.iV.array;
      for (let i = 0; i < M; i++) {
        if (life[i] <= 0) { K[i * 3] = 0; continue; } life[i] -= dt; const k = Math.max(0, life[i] / mx[i]), j = i * 3, sm = kd[i] === 1; vel[j + 1] -= gr[i] * dt; if (sm) { const d = Math.exp(-2.6 * dt); vel[j] *= d; vel[j + 1] *= d; vel[j + 2] *= d; }
        for (let e = 0; e < 3; e++) { a[j + e] += vel[j + e] * dt; V[j + e] = vel[j + e]; } K[j] = life[i] <= 0 ? 0 : s0[i] * (sm ? 1.9 - 1.3 * k : .35 + .65 * k); C[i * 4 + 3] = Math.min(1, k * (sm ? 1.4 : 2.4));
      }
      for (const n in P.A) P.A[n].needsUpdate = true;
    }
  };
  const partMat = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { cv: { value: camV }, t: { value: 0 } },
    vertexShader: `attribute vec3 iP,iV,iK;attribute vec4 iC;uniform vec3 cv;uniform float t;varying vec4 c;varying vec2 p;varying float k,sd;
void main(){c=iC;p=position.xy;k=iK.y;sd=iK.z;vec4 m=viewMatrix*vec4(iP,1.);if(iK.x<=0.||m.z>-.6){gl_Position=vec4(2.,2.,2.,1.);return;}
vec3 r=mat3(viewMatrix)*(iV-cv);vec2 d=r.xy-m.xy*r.z/m.z;float sp=length(d);float st=k>4.5?(k<5.5?.034:.02):k<.5?.012:0.;float len=min(sp*st,3.2);vec2 ax=sp>.01?d/sp:vec2(1.,0.);
if(st==0.){float a=sd+(k>1.5?t*(3.+sd):0.);ax=vec2(cos(a),sin(a));}float s=iK.x*.5;vec2 pr=vec2(-ax.y,ax.x);float y=s*(k>4.5&&k<5.5?.32:1.);if(k>3.5&&k<4.5)y*=.25+.75*abs(sin(t*9.+sd*3.));
m.xy+=ax*p.x*(s+len*.5)+pr*p.y*y;c.a*=smoothstep(1.6,k>4.5&&k<5.5?3.5:5.5,-m.z);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec4 c;varying vec2 p;varying float k,sd;
void main(){float d=length(p),a=1.;vec3 q=c.rgb;
if(k<.5){a=smoothstep(1.,.35,d)*.8;q=mix(vec3(1.),q,smoothstep(0.,.4,d))*1.15;}
else if(k<1.5){float an=atan(p.y,p.x);float r=.78+.13*sin(an*3.+sd)+.07*sin(an*7.+sd*2.);a=smoothstep(r,r-.06,d);q*=mix(.72,1.08,smoothstep(-.25,-.1,p.x*sin(sd)+p.y*cos(sd)));a*=.5;}
else if(k<2.5){float an=atan(p.y,p.x);float r=.42+.58*pow(abs(cos(an*2.)),5.);a=smoothstep(r,r-.09,d);q=mix(vec3(1.),q,smoothstep(.1,.5,d))*1.7;}
else if(k<3.5){a=step(abs(p.y),(p.x+1.)*.42)*step(p.x,.85);q*=.8+.9*step(0.,p.y);}
else if(k<4.5){q*=1.1;}
else if(k<5.5){float y=abs(p.y);a=smoothstep(1.,.2,abs(p.x))*smoothstep(1.,.3,y);q=mix(vec3(1.),q,smoothstep(0.,.55,y))*2.;}
else{a=smoothstep(1.,.2,d)*.8;q=mix(vec3(1.),q,smoothstep(0.,.38,d))*1.35;}
a*=c.a;if(a<.01)discard;gl_FragColor=vec4(q,a);${OUT}}`
  });

  /* ---------- anelli: onda d'urto, atterraggio, presa ---------- */
  const RN = 18, RS = []; let R, rh = 0;
  function ring(p, ax, ay, col, o = {}) { const r = RS[rh]; rh = (rh + 1) % RN; r.p.copy(p); r.x.copy(ax); r.y.copy(ay); o.v ? r.v.copy(o.v) : r.v.set(0, 0, 0); r.r0 = o.r0 ?? .4; r.r1 = o.r1 ?? 4; r.l = r.m = o.life ?? .45; r.d = o.delay || 0; r.a = o.a ?? .9; r.th = o.th ?? .22; cc.set(col); r.c.setRGB(cc.r, cc.g, cc.b); }
  function rings(dt) {
    const A = R.A; for (let i = 0; i < RN; i++) {
      const r = RS[i]; if (r.d > 0) { r.d -= dt; r.p.addScaledVector(r.v, dt); A.iC.array[i * 4 + 3] = 0; continue; } r.l -= dt; if (r.l <= 0) { A.iC.array[i * 4 + 3] = 0; continue; }
      const k = 1 - r.l / r.m, e = 1 - Math.pow(1 - k, 3), s = r.r0 + (r.r1 - r.r0) * e; r.p.addScaledVector(r.v, dt); r.p.toArray(A.iP.array, i * 3); v.copy(r.x).multiplyScalar(s).toArray(A.iX.array, i * 3); v.copy(r.y).multiplyScalar(s).toArray(A.iY.array, i * 3); r.c.toArray(A.iC.array, i * 4); A.iC.array[i * 4 + 3] = r.a * (1 - k * k); A.iT.array[i] = r.th * (1 - k * .75);
    } for (const n in A) A[n].needsUpdate = true;
  }

  /* ---------- scie d'aria nel mondo: ferme nello spazio, è la camera che ci passa in mezzo ---------- */
  const WN = 84, GN = 52, SN = WN + GN; let S, pal3 = [new THREE.Color(1, 1, 1), new THREE.Color(1, 1, 1), new THREE.Color(1, 1, 1)];
  function spawn(i, me, far) {
    const A = S.A, s = me.s + (far ? 55 + Math.random() * 95 : 5 + Math.random() * 140); me.path.at(s, F); const ground = i >= WN;
    if (ground) { const hw = Math.max(.5, me.path.hw || 5) - .6, x = (Math.random() * 2 - 1) * hw; let g = 0; try { g = me.path.hole(s) ? -9 : me.path.ground(s, x); } catch { } v.copy(F.p).addScaledVector(F.r, x).addScaledVector(F.u, g + .13); w.copy(F.r).multiplyScalar(.05 + Math.random() * .07); }
    else { const a = Math.random() * 6.283, r = (tun > .4 ? 7 : 9) + Math.random() * 12; v.copy(F.p).addScaledVector(F.r, Math.cos(a) * r * 1.15).addScaledVector(F.u, 3.4 + Math.sin(a) * r * .8); w.set(0, 0, 0); }
    v.toArray(A.iP.array, i * 3); F.t.toArray(A.iD.array, i * 3); w.toArray(A.iS.array, i * 3); const c = pal3[i % 3], j = i * 4; A.iC.array[j] = c.r; A.iC.array[j + 1] = c.g; A.iC.array[j + 2] = c.b; A.iC.array[j + 3] = ground ? .75 : .5 + Math.random() * .5; S.dirty = true;
  }
  function streaks(me, st) {
    const on = st === 'race' && !!me, u = S.m.material.uniforms; streakA = damp(streakA, on ? Math.pow(clamp((me.v - 26) / 46, 0, 1.2), .95) * (calm ? .25 : 1) : 0, 6, .016); S.m.visible = streakA > .012; if (!S.m.visible || !me) return;
    const P = S.A.iP.array; cam.getWorldDirection(z); for (let i = 0; i < SN; i++) { const x = P[i * 3] - cam.position.x, y = P[i * 3 + 1] - cam.position.y, q = P[i * 3 + 2] - cam.position.z, d = x * z.x + y * z.y + q * z.z; if (d < -7 || x * x + y * y + q * q > 32000) spawn(i, me, d < -7 && d > -60); }
    u.a.value = streakA; u.L.value = .8 + me.v * .055 + (me.boost > 0 ? 2.4 : 0); if (S.dirty) { S.dirty = false; for (const n in S.A) S.A[n].needsUpdate = true; }
  }

  /* ---------- post ---------- */
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const pcam = new THREE.Camera(), pscn = new THREE.Scene(), pq = new THREE.Mesh(tri); pq.frustumCulled = false; pscn.add(pq);
  const VS = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', pm = (f, un) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: f, uniforms: un, depthTest: false, depthWrite: false });
  const U = x => ({ value: x });
  const mBright = pm('varying vec2 u;uniform sampler2D t;uniform vec2 p;uniform float th;vec3 g(vec2 o){vec3 c=min(texture2D(t,u+o*p).rgb,vec3(6.));float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b));float s=(m-n)/max(m,.001);float k=max(0.,m-th)+max(0.,m-.8)*s*.35;return c*min(k,2.)/max(m,.001);}void main(){gl_FragColor=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.);}', { t: U(null), p: U(new THREE.Vector2()), th: U(1.08) });
  const mDown = pm('varying vec2 u;uniform sampler2D t;uniform vec2 p;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*.36+(texture2D(t,u+p*vec2(-1.5,-1.5)).rgb+texture2D(t,u+p*vec2(1.5,-1.5)).rgb+texture2D(t,u+p*vec2(-1.5,1.5)).rgb+texture2D(t,u+p*vec2(1.5,1.5)).rgb)*.16,1.);}', { t: U(null), p: U(new THREE.Vector2()) });
  /* risalita: somma i livelli e aggiunge i raggi verso il sole, a 1/8 di risoluzione costano nulla */
  const mUp = pm('varying vec2 u;uniform sampler2D t,l;uniform vec2 p;uniform vec3 s;void main(){vec3 c=texture2D(t,u).rgb*.7;for(int i=0;i<4;i++){float a=float(i)*1.5708+.785;c+=texture2D(l,u+vec2(cos(a),sin(a))*p*1.4).rgb*.3;}if(s.z>.01){vec2 d=(s.xy-u)*.15;vec3 r=vec3(0.);for(int i=1;i<6;i++)r+=texture2D(l,u+d*float(i)).rgb*(1.-float(i)*.13);c+=r*.13*s.z;}gl_FragColor=vec4(c,1.);}', { t: U(null), l: U(null), p: U(new THREE.Vector2()), s: U(new V3()) });
  const FU = { t: U(null), b: U(null), n: U(null), vp: U(new THREE.Vector2(.5, .5)), rd: U(new V3(.5, .3, 0)), sn: U(new V3()), as: U(1), bl: U(0), ca: U(0), vg: U(.2), hz: U(0), tm: U(0), bk: U(.6), sat: U(1.14), con: U(.22), sh: U(new V3()), hi: U(new V3()), sc: U(new V3(1, 1, 1)), fl: U(new THREE.Vector4(1, 1, 1, 0)) };
  const mFin = blur => { const m = pm((blur ? '#define BLUR\n' : '') + `varying vec2 u;uniform sampler2D t,b;uniform vec2 vp;uniform vec3 rd,sn,sh,hi,sc;uniform vec4 fl;uniform float as,bl,ca,vg,hz,tm,bk,sat,con;
void main(){vec2 q=u,d=q-vp,e=d*vec2(as,1.);float mr=max(1.,1./as)*.5+.0;float r=length(e*vec2(as<1.?1.45:.8,1.))/.5;vec3 c;
#ifdef BLUR
vec2 rk=(q-rd.xy)*vec2(as,1.);float rr=length(rk*vec2(1.,.72));
if(hz>.01){float w=hz*smoothstep(.1,.02,length((rk+vec2(0.,.12))*vec2(1.,.8)));q+=vec2(sin(q.y*95.-tm*31.),cos(q.x*80.+tm*27.))*.0022*w;}
float m=smoothstep(.42,1.45,r)*smoothstep(.1,.26,rr);
if(m*bl>.002){vec2 s=d*m*bl;float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));c=vec3(0.);vec2 x=d*m*ca;
for(int i=0;i<6;i++){float f=(float(i)+j)/6.;vec3 k=texture2D(t,q-s*f+x*(f-.5)).rgb;float o=f;c+=min(k,vec3(3.))*vec3(1.5*o+.25,1.,1.75-1.5*o);}c/=6.;}
else c=texture2D(t,q).rgb;
#else
c=texture2D(t,q).rgb;
#endif
if(bk>0.)c+=texture2D(b,u).rgb*bk;
if(sn.z>.01){vec2 f=(u-sn.xy)*vec2(as,1.);float l=length(f),an=atan(f.y,f.x);c+=sc*sn.z*(exp(-l*7.)*.34+exp(-l*2.4)*.05+exp(-abs(f.y)*90.)*exp(-abs(f.x)*3.5)*.22+exp(-l*5.)*pow(abs(sin(an*4.+.6)),18.)*.16);vec2 g=(u-mix(sn.xy,vec2(.5),1.55))*vec2(as,1.);c+=sc.bgr*sn.z*smoothstep(.075,.068,length(g))*.05;g=(u-mix(sn.xy,vec2(.5),1.25))*vec2(as,1.);c+=sc*sn.z*smoothstep(.032,.028,length(g))*.07;}
c=max(c,0.);c=mix(c,.7+.3*(1.-exp(-(c-.7)/.3)),step(.7,c));c=mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));
float L=dot(c,vec3(.299,.587,.114));c=mix(vec3(L),c,sat);c=mix(c,c*c*(3.-2.*c),con);c+=sh*(1.-L)*(1.-L)+hi*L*L;
c*=1.-vg*smoothstep(.55,1.9,r);c=mix(c,fl.rgb,fl.a);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`, FU); return m; };
  let finB, fin0;
  const mk = (a, b, o) => new THREE.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), Object.assign({ type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, colorSpace: half ? THREE.NoColorSpace : THREE.SRGBColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false, stencilBuffer: false }, o));
  function alloc() { free(); if (q < 1) return; rt = mk(W, H, { depthBuffer: true, samples: 4 }); if (q > 1) { b0 = mk(W / 4, H / 4); b1 = mk(W / 8, H / 8); b2 = mk(W / 16, H / 16); u1 = mk(W / 8, H / 8); } }
  function free() { for (const x of [rt, b0, b1, b2, u1]) x && x.dispose(); rt = b0 = b1 = b2 = u1 = null; }
  function probe() { // il formato half-float con MSAA va provato davvero: su alcuni iPhone l'estensione c'è ma il framebuffer no
    const g = ren.getContext(); if (!g.renderbufferStorageMultisample) return -1; if (!g.getExtension('EXT_color_buffer_half_float') && !g.getExtension('EXT_color_buffer_float')) return 0;
    const f = g.createFramebuffer(), r = g.createRenderbuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.bindRenderbuffer(g.RENDERBUFFER, r); g.renderbufferStorageMultisample(g.RENDERBUFFER, 4, g.RGBA16F, 8, 8); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, r);
    const ok = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE; g.bindFramebuffer(g.FRAMEBUFFER, null); g.bindRenderbuffer(g.RENDERBUFFER, null); g.deleteFramebuffer(f); g.deleteRenderbuffer(r); while (g.getError()); return ok ? 1 : 0;
  }
  const pass = (m, to) => { pq.material = m; ren.setRenderTarget(to); ren.render(pscn, pcam); };
  const proj = (p, o) => { v.copy(p).project(cam); o.x = v.x * .5 + .5; o.y = v.y * .5 + .5; return v.z < 1; };

  const E = { boost: 0, air: false, vy: 0, stun: 0, item: null, v: 0, son: false, me: null, t: 0 };
  const api = {
    parts, ring, calm, get q() { return q; }, set q(x) { q = clamp(x, 0, 3); alloc(); }, get half() { return half; },
    init(o) {
      ren = o.ren; scene = o.scene; cam = o.cam; ren.info.autoReset = false; const p = probe(); if (p < 0) q = 0; half = p > 0;
      P = inst({ iP: 3, iV: 3, iC: 4, iK: 3 }, M, partMat(), 5);
      for (let i = 0; i < RN; i++) RS.push({ p: new V3(), x: new V3(), y: new V3(), v: new V3(), c: new THREE.Color(), l: 0, m: 1, d: 0 });
      R = inst({ iP: 3, iX: 3, iY: 3, iC: 4, iT: 1 }, RN, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec3 iP,iX,iY;attribute vec4 iC;attribute float iT;varying vec4 c;varying vec2 p;varying float h;void main(){c=iC;p=position.xy;h=iT;if(c.a<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 m=viewMatrix*vec4(iP+iX*p.x+iY*p.y,1.);c.a*=smoothstep(.6,3.5,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;varying vec2 p;varying float h;void main(){float d=length(p);float a=smoothstep(1.,.965,d)*smoothstep(1.-h,1.-h*.35,d);a=max(a,smoothstep(1.,.9,d)*smoothstep(.45,1.,d)*.05);if(a*c.a<.01)discard;gl_FragColor=vec4(mix(c.rgb,vec3(1.),smoothstep(.93,.98,d)*.6)*1.25,a*c.a);' + OUT + '}' }), 4);
      S = inst({ iP: 3, iD: 3, iS: 3, iC: 4 }, SN, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { a: U(0), L: U(4) }, vertexShader: 'attribute vec3 iP,iD,iS;attribute vec4 iC;uniform float a,L;varying vec4 c;varying vec2 p;void main(){p=position.xy;c=iC;vec3 q=iP+iD*p.x*L*(dot(iS,iS)>0.?.42:1.);float z=distance(q,cameraPosition);vec3 sd=dot(iS,iS)>0.?iS*(1.+z*.012):normalize(cross(iD,q-cameraPosition))*(.02+z*.0016);vec4 m=viewMatrix*vec4(q+sd*p.y,1.);c.a*=a*smoothstep(145.,60.,z)*smoothstep(2.5,9.,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;varying vec2 p;void main(){float l=c.a*smoothstep(1.,.1,abs(p.x))*smoothstep(1.,.35,abs(p.y));if(l<.01)discard;gl_FragColor=vec4(c.rgb*1.15,l);' + OUT + '}' }), 6);
      finB = mFin(true); fin0 = mFin(false);
    },
    resize(a, b, d) { W = Math.round(a * d); H = Math.round(b * d); FU.as.value = a / b; if (ren) alloc(); },
    setTrack(d) {
      def = d; const p = d.pal || {}, C = (c, f) => new THREE.Color(c == null ? f : c), g = d.grade || {};
      const tint = (c, k, o) => { const m = (c.r + c.g + c.b) / 3; o.set(c.r - m, c.g - m, c.b - m); const l = o.length(); o.multiplyScalar(l > .001 ? k / Math.max(l, .25) : 0); };
      tint(C(p.top, 0x224466), .034, FU.sh.value); tint(C(p.sun, 0xfff0d0), .042, FU.hi.value); FU.sat.value = g.sat ?? 1.16; FU.con.value = g.con ?? .24; FU.bk.value = g.bloom ?? .75; mBright.uniforms.th.value = g.th ?? 1.12;
      const s = C(p.sun, 0xfff0d0); FU.sc.value.set(s.r, s.g, s.b); sunOn = !!d.sunDir; if (sunOn) sun.set(...d.sunDir).normalize(); pal3[0].set(0xffffff); pal3[1].copy(C(p.hor, 0xffffff)).lerp(pal3[0], .5); pal3[2].copy(C(p.trim, 0xffffff)); if (S) for (let i = 0; i < SN; i++) S.A.iP.array[i * 3] = 1e7;
    },
    shake(n) { shakeQ = Math.max(shakeQ, n); }, takeShake() { const s = shakeQ; shakeQ = 0; return s; },
    flash(col, a = .5) { if (calm) return; cc.set(col); FU.fl.value.set(cc.r, cc.g, cc.b, a); },
    punch(f) { if (calm) return; kickV += f * 13; }, hit(ms) { if (!calm) stop = Math.max(stop, Math.min(90, ms) / 1000); },
    /* fermo-immagine sui colpi forti: solo da soli, in rete il tempo è di tutti */
    ts(raw, online) { if (stop <= 0) return 1; stop -= raw; return online ? 1 : .08; },
    burst(p, kind, o = {}) {
      const c = o.col || 0xffffff, b = o.vel || null, k = o.k || 1; switch (kind) {
        case 'hit': parts.burst(p, 9 * k, [0xffffff, 0xffd21f], 13, 1, .5, 0, b, 2); parts.burst(p, 16 * k, [0xffd21f, c], 20, .34, .5, 24, b, 5); parts.burst(p, 7 * k, 0xfff4e2, 7, 1.1, .6, -2, b, 1); break;
        case 'pick': parts.burst(p, 12 * k, [c, 0xffffff], 10, .62, .55, 9, b, 2); parts.burst(p, 12 * k, [c, 0xffd21f, 0xffffff], 12, .34, .6, 14, b, 3); break;
        case 'land': case 'smoke': parts.burst(p, 9 * k, c, 7, .6, .45, -1, b, 1); break;
        case 'boost': parts.burst(p, 7 * k, c, 7, .5, .26, 0, b, 6); parts.burst(p, 18 * k, [c, 0xffffff], 22, .26, .42, 0, b, 5); break;
        case 'confetti': parts.burst(p, 34 * k, [0xff5436, 0xffd21f, 0x2ff0c8, 0xffffff, 0x7a5cff], 13, .4, 1.7, 9, b, 4); break;
        case 'shard': parts.burst(p, 26 * k, [c, 0xffffff], 18, .6, .9, 22, b, 3); break;
        case 'star': parts.burst(p, 10 * k, [c, 0xffffff], 10, .7, .6, 5, b, 2); break;
        default: parts.burst(p, 14 * k, [c, 0xffffff], 16, .32, .45, 18, b, 5);
      }
    },
    /* eventi e molle della camera; restituisce lo stato da usare in camera() */
    cam: { fov: 0, dip: 0, lurch: 0 },
    events(dt, r, on) {
      const c = this.cam; if (!on || !r) { E.me = null; c.fov = c.dip = c.lurch = kick = kickV = dip = dipV = lurch = lurchV = 0; return c; }
      if (E.me !== r) { E.me = r; E.boost = r.boost; E.air = r.air; E.stun = r.stun; E.item = r.item; E.v = r.v; E.son = false; }
      z.copy(r.f).multiplyScalar(r.v);
      if (r.boost > E.boost + .25) { const big = r.boost > .9; this.punch(big ? 9 : 5); if (!calm) lurchV += big ? 13 : 7; w.copy(r.w).addScaledVector(r.u, .5); ring(w, r.rt, r.u, r.d.glow, { r0: .5, r1: big ? 5.5 : 3.4, life: .38, v: z, th: .17, a: .62 }); w.addScaledVector(r.f, -1.2); this.burst(w, 'boost', { col: r.d.glow, vel: v.copy(z).multiplyScalar(.75) }); }
      if (E.air && !r.air && !r.fall) { const h = clamp(-E.vy / 16, .12, 1.3); if (!calm) dipV -= h * 7.5; w.copy(r.w).addScaledVector(r.u, -.45); ring(w, r.rt, r.f, 0xffffff, { r0: .6, r1: 2 + h * 3.6, life: .38, v: v.copy(z).multiplyScalar(.82), a: .35 + h * .4, th: .3 }); if (h > .4) this.burst(w, 'land', { col: 0xfff6e8, vel: v.copy(z).multiplyScalar(.72), k: h }); }
      if (r.stun > E.stun + .3) { this.hit(85); this.punch(-6); this.burst(w.copy(r.w).addScaledVector(r.u, .8), 'hit', { col: r.d.glow, vel: v.copy(z).multiplyScalar(.8) }); }
      if (r.item && !E.item) { w.copy(r.w).addScaledVector(r.u, 1); this.burst(w, 'pick', { col: r.d.glow, vel: v.copy(z).multiplyScalar(.85) }); ring(w, r.rt, r.u, 0xffd21f, { r0: .4, r1: 3, life: .35, v: z }); }
      if (r.v > 74.5 && !E.son) { E.son = true; w.copy(r.w).addScaledVector(r.u, .6).addScaledVector(r.f, 2); for (let i = 0; i < 3; i++) ring(w, r.rt, r.u, i ? r.d.glow : 0xffffff, { r0: .8, r1: 8 - i * 1.7, life: .55, delay: i * .07, v: v.copy(z).multiplyScalar(.9 - i * .05), th: .1, a: .6 }); this.shake(.3); } if (r.v < 65) E.son = false;
      E.boost = r.boost; E.air = r.air; E.vy = r.vy; E.stun = r.stun; E.item = r.item;
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; for (let i = 0; i < n; i++) { kickV += (-95 * kick - 13 * kickV) * h; kick += kickV * h; dipV += (-130 * dip - 15 * dipV) * h; dip += dipV * h; lurchV += (-28 * lurch - 7.5 * lurchV) * h; lurch += lurchV * h; }
      c.fov = clamp(kick, -9, 11); c.dip = clamp(dip, -1, .5); c.lurch = clamp(lurch, -1, 2.6); return c;
    },
    /* scia, spruzzi e fiamme attorno ai rider vicini */
    rider(r, dt, st) {
      if (st === 'menu' || r.v < 18 || !r.mesh.root.visible || r.fall) return; const near = E.me === r || r.w.distanceToSquared(cam.position) < 1600; if (!near) return; const rnd = Math.random, k = r.v, rate = dt * 60;
      if (r.boost > 0) for (let i = 0; i < 2; i++) if (rnd() < rate) { const o = i ? .27 : -.27; parts.emit(r.w.x - r.f.x * 1.25 + r.rt.x * o, r.w.y - r.f.y * 1.25 + r.rt.y * o, r.w.z - r.f.z * 1.25 + r.rt.z * o, r.f.x * k * .8, r.f.y * k * .8, r.f.z * k * .8, rnd() < .3 ? 0xffffff : r.d.glow, .34 + rnd() * .2, .13, 0, 6); }
      if (r.glide && r.v > 40) for (const o of [-1.35, 1.35]) if (rnd() < rate * .8) parts.emit(r.w.x + r.rt.x * o - r.f.x * .4, r.w.y + r.rt.y * o - r.f.y * .4 + .25, r.w.z + r.rt.z * o - r.f.z * .4, r.f.x * k * .35, r.f.y * k * .35, r.f.z * k * .35, 0xffffff, .2, .45, 0, 5); if (r.air || r.path.kind === 'rail' || r.mode === 'acqua') return; const s = clamp((k - 34) / 38, 0, 1), sd = rnd() < .5 ? 1 : -1;
      if (rnd() < s * .75 * rate) parts.emit(r.w.x + r.rt.x * sd * .35 - r.f.x * .5 - r.u.x * .45, r.w.y + r.rt.y * sd * .35 - r.f.y * .5 - r.u.y * .45, r.w.z + r.rt.z * sd * .35 - r.f.z * .5 - r.u.z * .45, r.f.x * k * .72 + r.rt.x * sd * (3 + rnd() * 6) + r.u.x * 2.5, r.f.y * k * .72 + r.rt.y * sd * 5 + r.u.y * (1.5 + rnd() * 3), r.f.z * k * .72 + r.rt.z * sd * (3 + rnd() * 6) + r.u.z * 2.5, rnd() < .5 ? 0xffffff : r.d.glow, .22, .26, 6, 5);
      if (r.drift && r.dl >= 1) { const c = r.dl < 2 ? 0x35d0ff : r.dl < 3 ? 0xffb11f : 0xff3fb0, a = -r.drift; if (rnd() < rate) parts.emit(r.w.x + r.rt.x * a * .4 - r.f.x - r.u.x * .4, r.w.y + r.rt.y * a * .4 - r.f.y - r.u.y * .4, r.w.z + r.rt.z * a * .4 - r.f.z - r.u.z * .4, r.f.x * k * .7 + r.rt.x * a * (4 + rnd() * 9) + r.u.x * 5, r.f.y * k * .7 + r.rt.y * a * 8 + r.u.y * (3 + rnd() * 6), r.f.z * k * .7 + r.rt.z * a * (4 + rnd() * 9) + r.u.z * 5, c, .3 + r.dl * .1, .34, 18, 5); if (rnd() < .3 * rate) parts.emit(r.w.x - r.f.x * 1.2, r.w.y - r.f.y * 1.2 - r.u.y * .35, r.w.z - r.f.z * 1.2, r.f.x * k * .7 + r.rt.x * a * 4, r.f.y * k * .7 + 1.5, r.f.z * k * .7 + r.rt.z * a * 4, 0xfff4e2, .6, .4, -1, 1); }
    },
    step(dt, r, st, t, sp, bend) {
      now = t; spd = sp; tun = damp(tun, bend, 5, dt); if (dt > 0) { camV.subVectors(cam.position, camO).divideScalar(dt); if (camV.lengthSq() > 40000) camV.set(0, 0, 0); } camO.copy(cam.position); P.m.material.uniforms.t.value = t % 100; rings(dt); streaks(r, st);
      hz = damp(hz, st === 'race' && r && !calm ? (r.boost > 0 ? 1 : spd * .3) : 0, 6, dt); if (FU.fl.value.w > 0) FU.fl.value.w = Math.max(0, FU.fl.value.w - dt * 3);
      const race = st === 'race' && r, s = race ? Math.pow(clamp((r.v - 30) / 43, 0, 1.17), 1.2) : 0, b = race && r.boost > 0 ? 1 : 0;
      FU.bl.value = damp(FU.bl.value, calm ? 0 : (s * .15 + b * .035 + tun * s * .04) * (FU.as.value > 1 ? .68 : 1), 6, dt); FU.ca.value = damp(FU.ca.value, calm ? 0 : s * .013 + b * .007, 6, dt); FU.vg.value = damp(FU.vg.value, .2 + s * .2 + tun * .14, 6, dt); FU.hz.value = hz; FU.tm.value = t % 60;
    },
    drop() { if (q <= 0) return false; q--; alloc(); return true; },
    render(target, r) {
      ren.info.reset(); if (q < 1 || !rt) { ren.setRenderTarget(null); ren.render(scene, cam); return; }
      ren.setRenderTarget(rt); ren.render(scene, cam);
      if (target) proj(target, FU.vp.value) || FU.vp.value.set(.5, .5); FU.vp.value.x = clamp(FU.vp.value.x, .25, .75); FU.vp.value.y = clamp(FU.vp.value.y, .3, .75); if (r) { v.copy(r.w).addScaledVector(r.u, .5); proj(z.copy(v), FU.rd.value); }
      let vis = 0; if (sunOn) { cam.getWorldDirection(w); const k = w.dot(sun); if (k > .25) { v.copy(cam.position).addScaledVector(sun, 1500); proj(z.copy(v), FU.sn.value); const ex = Math.max(Math.abs(FU.sn.value.x - .5), Math.abs(FU.sn.value.y - .5)); vis = smooth((.95 - ex) / .4) * smooth((k - .25) / .4); } } FU.sn.value.z = vis;
      if (q > 1) { mBright.uniforms.t.value = rt.texture; mBright.uniforms.p.value.set(1 / W, 1 / H); pass(mBright, b0); mDown.uniforms.t.value = b0.texture; mDown.uniforms.p.value.set(1 / b0.width, 1 / b0.height); pass(mDown, b1); mDown.uniforms.t.value = b1.texture; mDown.uniforms.p.value.set(1 / b1.width, 1 / b1.height); pass(mDown, b2); mUp.uniforms.t.value = b1.texture; mUp.uniforms.l.value = b2.texture; mUp.uniforms.p.value.set(1 / b2.width, 1 / b2.height); mUp.uniforms.s.value.copy(FU.sn.value); pass(mUp, u1); FU.b.value = u1.texture; }
      const bk = FU.bk.value; if (q < 2) FU.bk.value = 0; FU.t.value = rt.texture; pass(q > 2 && !calm ? finB : fin0, null); FU.bk.value = bk;
    },

    /* ---------- materiali e mesh per game.js ---------- */
    trailMat: () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec4 col;attribute float e;varying vec4 c;varying float s;void main(){c=col;s=e;vec4 m=modelViewMatrix*vec4(position,1.);c.a*=smoothstep(2.5,9.,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec4 c;varying float s;void main(){float d=abs(s);float k=smoothstep(.34,.12,d);float a=c.a*(smoothstep(1.,.55,d)*.62+k*.5);gl_FragColor=vec4(mix(c.rgb*1.25,vec3(1.7),k*smoothstep(.1,.6,c.a)),min(1.,a));' + OUT + '}' }),
    shadowMesh(n) {
      const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.4, 4.8).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { tint: U(new THREE.Color(.02, .02, .05)) }, vertexShader: 'attribute vec4 gl;varying vec4 g;varying vec2 p;void main(){g=gl;p=(uv-.5)*vec2(3.4,4.8);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec4 g;varying vec2 p;uniform vec3 tint;void main(){float bl=.16+(1.-g.a)*.5;vec2 q=abs(p)-vec2(.2,.82);float d=length(max(q,0.))+min(max(q.x,q.y),0.);float s=smoothstep(.24+bl,.24-bl*.5,d)*.62*g.a;float o=exp(-max(d,0.)*3.1)*smoothstep(1.7,1.,abs(p.x))*smoothstep(2.4,1.7,abs(p.y));gl_FragColor=vec4(tint*s+g.rgb*o*(1.-s*.75),s);' + OUT + '}' }), n);
      m.frustumCulled = false; m.count = 0; m.gl = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); m.geometry.setAttribute('gl', m.gl); m.renderOrder = 1; scene.add(m); return m;
    },
    glassMat: () => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { t: U(0) },
      vertexShader: 'varying vec3 n,e;varying vec2 q;varying float h;void main(){q=uv;h=dot(instanceMatrix[3].xyz,vec3(.13,.21,.17));vec4 m=viewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec3 n,e;varying vec2 q;varying float h;uniform float t;void main(){vec3 N=normalize(n),V=normalize(e);float f=pow(1.-abs(dot(N,V)),1.6);vec3 r=reflect(-V,N);vec3 c=.5+.5*cos(6.283*(vec3(.02,.36,.68)+f*.55+h+t*.18+r.y*.25));vec2 a=abs(q-.5);float ed=smoothstep(.405,.43,max(a.x,a.y));float gl=smoothstep(.55,.62,r.y+r.x*.35)*smoothstep(.95,.7,r.y);float sw=smoothstep(.1,.0,abs(fract(q.x*.5+q.y*.5-t*.45)-.5));c=mix(c,vec3(1.),gl*.7+sw*.35);c=mix(c*1.1,vec3(1.,.96,.82)*1.7,ed);gl_FragColor=vec4(c,max(ed*.96,.24+f*.55+gl*.4+sw*.2));' + OUT + '}'
    }),
    iconMat(tex) { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: U(tex) }, vertexShader: 'varying vec2 q;void main(){q=uv;vec4 c=viewMatrix*vec4(instanceMatrix[3].xyz,1.);c.xy+=position.xy*length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*c;}', fragmentShader: 'uniform sampler2D m;varying vec2 q;void main(){vec4 c=texture2D(m,q);if(c.a<.02)discard;gl_FragColor=vec4(c.rgb*1.35,c.a);' + OUT + '}' }); },
    gemMat: () => new THREE.ShaderMaterial({ uniforms: { t: U(0) }, vertexShader: 'varying vec3 n,e,c;varying float h;attribute vec3 color;void main(){c=color;h=instanceMatrix[3].x+instanceMatrix[3].z;vec4 m=viewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(viewMatrix)*mat3(instanceMatrix)*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 n,e,c;varying float h;uniform float t;void main(){vec3 N=normalize(n),V=normalize(e);float d=max(dot(N,V),0.),f=pow(1.-d,2.);float g=smoothstep(.8,.97,dot(N,normalize(vec3(.35,.75,.55))));float tw=smoothstep(.93,1.,sin(t*3.+h*.7));vec3 k=mix(c*.55,c*1.5,.5+.5*N.y);k=mix(k,vec3(1.),f*.55+g*.9);gl_FragColor=vec4(k*(1.05+tw*.8),1.);' + OUT + '}' })
  };
  return api;
})();
