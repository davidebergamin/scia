import sys; from playwright.sync_api import sync_playwright
id=sys.argv[1]; land=len(sys.argv)>2 and sys.argv[2]=='l'; W,H=(844,390) if land else (390,844); N=32
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True); c.route('**/fonts.g*/**',lambda r:r.abort()); c.add_init_script("localStorage.setItem('scia.seen','1')"); g=c.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); g.on('console',lambda m:E.append(m.text[:200]) if m.type=='error' and 'net::' not in m.text else None)
    g.goto(f'http://localhost:{__import__("os").environ.get("PORTA","8790")}/'); g.wait_for_function("window.__g&&__g.riders&&document.getElementById('load').hidden",timeout=90000)
    g.evaluate("id=>{window.__auto=1;__g.sel.track=TRACKS.findIndex(t=>t.id===id);window.__r=__g.ren.render.bind(__g.ren);__g.ren.render=()=>{};__g.start()}",id); g.wait_for_function("__g.track&&__g.track.def.id==='%s'&&(__g.st==='count'||__g.st==='race')"%id,timeout=60000)
    g.evaluate("window.__fw=(cond,max=90)=>{let t=0;while(t<max&&!cond(__g.me)){__g.sim(1/60);t+=1/60}return t};0")
    out=[]
    for i in range(N):
        g.evaluate("([i,n])=>{const L=__g.track.len,a=(i+.35)/n*L;__fw(m=>__g.st==='race'&&m.lap===0&&m.prog>=a,120);for(let k=0;k<3;k++)__g.tick();}",[i,N])
        g.evaluate("__g.ren.render=__r;0"); g.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))"); g.screenshot(path=f'/tmp/chiaro/{id}_{i}.png'); out.append(g.evaluate("[Math.round(__g.me.prog),__g.me.path.kind,Math.round(__g.me.v),(__g.me.mode||''),__g.ren.info.render.calls,Math.round(__g.ren.info.render.triangles/1000)]")); g.evaluate("__g.ren.render=()=>{};0")
    print(id,out,set(E)); b.close()
from PIL import Image
I=[Image.open(f'/tmp/chiaro/{id}_{i}.png') for i in range(N)]; w,h=W,H
from PIL import ImageDraw
tw,th=(422,195) if land else (195,422); col=4 if land else 8
S=Image.new('RGB',(tw*col,th*(N//col)))
for k,im in enumerate(I):
    im=im.convert('RGB').resize((tw,th)); ImageDraw.Draw(im).text((tw//2-20,th-14),f"{k} {(k+.35)/N:.2f}",fill='yellow',stroke_width=2,stroke_fill='black'); S.paste(im,((k%col)*tw,(k//col)*th))
S.save(f'/tmp/chiaro/{id}{"_l" if land else ""}.png')
