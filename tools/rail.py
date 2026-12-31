#!/usr/bin/env python3
"""Fotografa ogni rail di una rete a 4 punti. Uso: rail.py <id> <out.png>"""
import sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
m,out=sys.argv[1:3]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':300,'height':420}); er=[]; g.on('pageerror',lambda e:er.append(str(e)+str(e.stack)[:300]))
    g.route('**/game.js*',lambda r:(lambda x:r.fulfill(response=x,body=x.text().replace('window.__g = {','window.__g = { simT: d => { sim(d); }, start: (a,b,c)=>START_(a,b,c), sel, get inp(){return inp},',1).replace('START_','start').replace('function frame(t) { requestAnimationFrame(frame); draw(t); }','function frame(t) { requestAnimationFrame(frame); if(!window.__man) draw(t); }')))(r.fetch()))
    g.goto('http://localhost:8790/'); g.wait_for_function('window.__g&&__g.st==="menu"',timeout=60000)
    n=g.evaluate("""async m=>{const g=__g;g.sel.mode='solo';g.sel.track=TRACKS.findIndex(t=>t.id===m);await g.start();for(let k=0;k<300&&g.st!=='count';k++)await new Promise(r=>setTimeout(r,100));window.__man=true;if(window.Intro)Intro.skipped=true;while(g.st==='count')g.simT(.05);window.TT=performance.now()+1e5;window.__K=g.track.main.kids.filter(k=>k.kind==='rail');document.querySelectorAll('#race>*').forEach(e=>e.style.visibility='hidden');return __K.map(k=>k.net?'rete'+(k.secret?' segreta':''):'singolo')}""",m)
    ims=[]
    for i,nm in enumerate(n):
        for f in(.14,.36,.54,.76):
            g.evaluate("""([i,f])=>{const g=__g,k=__K[i],me=g.me;g.switchTo(me,k,Math.max(2,k.len*f-14),0,0);Object.assign(me,{air:false,h:0,vy:0,v:50,trick:null,fall:false,stun:0,glide:false});me.grind={id:'boardslide',t:0};for(let q=0;q<8;q++){me.c.je=false;window.__auto=false;g.draw(TT+=33)}}""",[i,f]); g.screenshot(path='/tmp/t/_r.png'); im=Image.open('/tmp/t/_r.png').convert('RGB'); ImageDraw.Draw(im).text((5,5),f'{nm} {i} {int(f*100)}%',fill='white',stroke_width=2,stroke_fill='black'); ims.append(im)
    c=8; S=Image.new('RGB',(300*c,420*(-(-len(ims)//c)))); [S.paste(x,(i%c*300,i//c*420)) for i,x in enumerate(ims)]; S.resize((S.width*2//3,S.height*2//3)).save(out); print(m,n,er[:3]); b.close()
