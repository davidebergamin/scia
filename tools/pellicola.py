#!/usr/bin/env python3
"""Fotogrammi veri del gioco. Uso: pellicola.py <id> <u0> <n> <ogni_s> <out.png> [js prima di ogni passo] [js iniziale]"""
import sys,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
m,u,n,ev,out=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),sys.argv[5]; pre=sys.argv[6] if len(sys.argv)>6 else ''; ini=sys.argv[7] if len(sys.argv)>7 else ''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={"width":390,"height":844}); er=[]; g.on('pageerror',lambda e:er.append(str(e)+str(e.stack)[:300]))
    g.route('**/game.js*',lambda r:(lambda x:r.fulfill(response=x,body=x.text().replace('window.__g = {','window.__g = { simT: d => { sim(d); }, start: (a,b,c)=>START_(a,b,c), sel, get inp(){return inp}, get world(){return world}, get cam(){return cam}, FX,',1).replace('START_','start').replace('function frame(t) { requestAnimationFrame(frame); draw(t); }','function frame(t) { requestAnimationFrame(frame); if(!window.__man) draw(t); }')))(r.fetch()))
    g.goto('http://localhost:8790/'); g.wait_for_function('window.__g&&__g.st==="menu"',timeout=60000)
    g.evaluate("""async([m,u,ini])=>{const g=__g;g.sel.mode='solo';g.sel.track=TRACKS.findIndex(t=>t.id===m);await g.start();for(let k=0;k<300&&g.st!=='count';k++)await new Promise(r=>setTimeout(r,100));window.__man=true;if(window.Intro)Intro.skipped=true;while(g.st==='count')g.simT(.05);window.__auto=true;window.TT=performance.now()+1e5;const r=g.me,M=g.track.main;
      const at=u=>{r.path=M;r.s=M.sOf(u);r.lap=0;r.x=0;r.h=0;r.v=50;r.prog=r.s;};at(u);window.__at=at;for(const q of g.riders)if(q!==r){q.path=M;q.s=(r.s+M.len/2+q.i*9)%M.len;q.lap=0}
      new Function('g','me',ini)(g,r);for(let i=0;i<14;i++){g.draw(TT+=33)}}""",[m,u,ini])
    ims=[]
    for i in range(n):
        g.evaluate("([d,pre])=>{const f=new Function('g','me',pre);for(let i=0;i<Math.max(1,Math.round(d/.04));i++){f(__g,__g.me);__g.draw(TT+=40)}}",[ev,pre])
        g.screenshot(path='/tmp/t/_p.png'); im=Image.open('/tmp/t/_p.png').convert('RGB'); st=g.evaluate("(()=>{const r=__g.me,M=__g.track.main;return [+(r.path===M?M.W[Math.floor(r.s/M.ds)%M.N]:-1).toFixed(2),r.grind&&r.grind.id,r.trick&&r.trick.id,+r.v.toFixed(0)].join(' ')})()"); ImageDraw.Draw(im).text((90,4),st,fill='white',stroke_width=2,stroke_fill='black'); ims.append(im)
    c=min(6,n); S=Image.new('RGB',(390*c,844*(-(-n//c)))); [S.paste(x,(i%c*390,i//c*844)) for i,x in enumerate(ims)]; S.save(out); print(out,er[:3]); b.close()
