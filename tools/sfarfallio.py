#!/usr/bin/env python3
"""Cerca superfici che sfarfallano (z-fighting) e texture mancanti in una mappa.
Uso: python3 tools/sfarfallio.py <id> <cartella> [passo_m] ; serve wrangler dev sulla 8790.
Ridisegna la stessa inquadratura con tre piani vicini diversi: a scena ferma cambiano solo i pixel di due superfici alla stessa profondità."""
import sys,json,os
from playwright.sync_api import sync_playwright
mid,out=sys.argv[1:3]; step=float(sys.argv[3]) if len(sys.argv)>3 else 35; os.makedirs(out,exist_ok=True)
JS=r"""
window.ZF={sum:{},rc:new THREE.Raycaster(),
 px(near){cam.near=near;cam.updateProjectionMatrix();ren.render(scene,cam);const g=ren.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight,b=new Uint8Array(w*h*4);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,b);return{b,w,h}},
 name(o){const a=[];let q=o.object;while(q&&q!==LAB.world.group&&a.length<4){if(q.name)a.push(q.name);q=q.parent}const m=o.object.material;return (a.join('<')||'?')+'['+(m.customProgramCacheKey&&m.userData.k||m.type.replace('Mesh','').replace('Material',''))+' '+(m.polygonOffset?'off'+m.polygonOffsetFactor:'')+(m.transparent?' tr':'')+']'},
 test(tag){const A=this.px(.3),B=this.px(.289),C=this.px(.279);cam.near=.1;cam.updateProjectionMatrix();const{w,h}=A,M=new Uint8Array(w*h);let n=0;
  for(let i=0;i<w*h;i++){const k=i*4;let d=0;for(let c=0;c<3;c++)d=Math.max(d,Math.abs(A.b[k+c]-B.b[k+c]),Math.abs(A.b[k+c]-C.b[k+c]));if(d>14)M[i]=1}
  const cells={};for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){let s=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)s+=M[(y+a)*w+x+b];if(M[y*w+x]&&s>=9){n++;const c=(y/24|0)*100+(x/24|0);(cells[c]=cells[c]||{n:0,x,y}).n++}}
  const why={};for(const c of Object.values(cells).filter(c=>c.n>3).sort((a,b)=>b.n-a.n).slice(0,7)){this.rc.setFromCamera(new THREE.Vector2((c.x+.5)/w*2-1,(c.y+.5)/h*2-1),cam);const H=this.rc.intersectObject(LAB.world.group,true).filter(q=>{let o=q.object;while(o){if(!o.visible)return false;o=o.parent}return q.object.material.colorWrite!==false&&q.object.material.depthTest!==false});let best=null;for(let i=0;i<H.length-1&&i<14;i++){const e=H[i+1].distance-H[i].distance;if(e<.02+H[i].distance*H[i].distance*4e-6*1.5&&H[i].distance<900){best=[H[i],H[i+1],e];break}}
    const k=best?[this.name(best[0]),this.name(best[1])].sort().join('  ~  '):'non attribuito: '+(H[0]?this.name(H[0]):'-');const r=why[k]=why[k]||{n:0,d:best?+best[0].distance.toFixed(0):H[0]?+H[0].distance.toFixed(0):0,e:best?+best[2].toFixed(4):null,p:best?best[0].point.toArray().map(v=>+v.toFixed(1)):null};r.n+=c.n}
  for(const k in why){const q=this.sum[k]=this.sum[k]||{n:0,v:0,where:[]};q.n+=why[k].n;q.v++;if(q.where.length<4||why[k].n>q.max){q.where.push(tag+' d'+why[k].d+' e'+why[k].e+' '+why[k].p);q.max=why[k].n;q.top=tag}}return n},
 mats(){const o=[],s=new Set();LAB.world.group.traverse(m=>{if(!m.material)return;for(const a of [].concat(m.material)){if(s.has(a))continue;s.add(a);for(const k of['map','emissiveMap','normalMap','alphaMap'])if(a[k]){const i=a[k].image;if(!i||!i.width||!i.height)o.push(m.name+' '+k+' senza immagine');else if(i.getContext){const q=document.createElement('canvas');q.width=q.height=16;const g=q.getContext('2d');g.drawImage(i,0,0,16,16);const d=g.getImageData(0,0,16,16).data;let mx=0;for(let j=3;j<d.length;j+=4)mx=Math.max(mx,d[j]);if(!mx)o.push(m.name+' '+k+' vuota')}}const v=m.geometry.attributes;if(a.map&&!v.uv)o.push(m.name+' map senza uv');if(a.vertexColors&&!v.color&&!(m.instanceColor))o.push(m.name+' colori mancanti');for(const n in v)if(m.isMesh){const z=v[n].array;if(z)for(let j=0;j<z.length;j+=7)if(z[j]!==z[j]){o.push(m.name+' NaN in '+n);break}}}});return{materiali:s.size,problemi:[...new Set(o)]}}};
"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':312,'height':676}); er=[]
    g.on('console',lambda m: er.append(m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None); g.on('pageerror',lambda e: er.append('PE '+str(e)))
    g.goto('http://localhost:'+__import__('os').environ.get('PORTA','8790')+'/_lab.html?map='+mid); g.wait_for_function('window.LAB&&MAPS["'+mid+'"]',timeout=20000); g.evaluate('LAB.build()'); g.add_script_tag(content=JS)
    L=g.evaluate('LAB.track.len'); W=g.evaluate(f'(()=>{{const m=LAB.track.main,o=[];for(let s=10;s<m.len;s+={step})o.push(+m.W[Math.round(s/m.ds)%m.N].toFixed(3));return o}})()'); K=g.evaluate('LAB.track.main.kids.length')
    V=[(u,'LAB.view(%s,{})'%u) for u in W]+[('k%d:%s'%(k,f),'LAB.view(0,{kid:%d,f:%s})'%(k,f)) for k in range(K) for f in(.2,.45,.7)]
    tot=0;bad=[]
    for t,js in V:
        try: g.evaluate(js); n=g.evaluate('t=>ZF.test(t)',str(t))
        except Exception as e: er.append(str(t)+' '+str(e)[:200]); continue
        tot+=n
        if n>25: bad.append((n,str(t),js))
    bad.sort(reverse=True)
    for n,t,js in bad[:4]: g.evaluate(js); g.screenshot(path=f'{out}/{mid}_{t.replace(":","_")}.png')
    r={'mappa':mid,'viste':len(V),'pixel':tot,'viste_male':len(bad),'peggiori':[(n,t) for n,t,_ in bad[:8]],'mat':g.evaluate('ZF.mats()'),'err':list(dict.fromkeys(er))[:8],'cause':sorted(g.evaluate('Object.entries(ZF.sum)'),key=lambda e:-e[1]['n'])[:14]}
    json.dump(r,open(f'{out}/{mid}.json','w'),indent=1); print(mid,r['viste'],'viste, pixel',tot,'male',len(bad),r['peggiori'][:5]); print('  mat',r['mat'],'err',r['err'])
    for k,q in r['cause']: print('  ',q['n'],q['v'],k,'|',q['where'][-1])
    b.close()
