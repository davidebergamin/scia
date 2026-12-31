import sys,time,json
from playwright.sync_api import sync_playwright
port=sys.argv[1]; N=3
DEL="""(()=>{const D=%d,W=window.WebSocket;if(!D)return;const add=W.prototype.addEventListener;const d=Object.getOwnPropertyDescriptor(W.prototype,'onmessage');
Object.defineProperty(W.prototype,'onmessage',{set(f){d.set.call(this,e=>setTimeout(()=>f.call(this,e),performance.now()>(window.__lagFrom||1e12)?D:0))},get(){return d.get.call(this)}});
W.prototype.addEventListener=function(t,f,o){return add.call(this,t,t==='message'?e=>setTimeout(()=>f.call(this,e),performance.now()>(window.__lagFrom||1e12)?D:0):f,o)}})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
    P=[];er=[]
    for i in range(N):
        c=b.new_context(viewport={'width':195,'height':422}); g=c.new_page(); g.add_init_script(DEL%(3500 if i==1 else 0)); g.on('pageerror',lambda e:er.append(str(e)))
        g.goto(f'http://localhost:{port}/'); g.wait_for_function('window.__g&&window.Net&&Net.status==="ready"&&__g.st==="menu"',timeout=90000); P.append(g)
        g.evaluate(f"Net.setName('P{i}')")
        if i==0: g.evaluate('Net.enter();Net.create()'); g.wait_for_function('Net.room',timeout=30000); code=g.evaluate('Net.room.code')
        else: g.evaluate(f"Net.enter();Net.join('{code}')"); g.wait_for_function('Net.room',timeout=30000)
    P[0].wait_for_function('Net.room.players.length==3',timeout=30000); P[0].evaluate('Net.start()')
    for g in P: g.wait_for_function('__g.st==="race"',timeout=120000); g.evaluate('window.__auto=true')
    time.sleep(3)
    for i,g in enumerate(P): g.evaluate("i=>{window.__lagFrom=performance.now();for(const r of __g.riders)if(!r.rem){r.path=__g.track.main;r.lap=__g.laps-1;r.s=__g.track.main.len-260-r.i*2-(i==1?60:0);r.h=0;r.v=50}}",i)
    for i,g in enumerate(P):
        g.wait_for_function("document.body.dataset.s==='end'",timeout=120000); g.screenshot(path=f'/tmp/t/on{port}_{i}_a.png')
    print('subito'); f="()=>{const n=+document.getElementById('eT').textContent.match(/\\d+/)[0],p=[...document.querySelectorAll('#eP .pd')].find(e=>e.classList.contains('me')),l=[...document.querySelectorAll('#eL li')].find(e=>e.classList.contains('me'));return {titolo:n,riga:+(p?p.querySelector('.st b'):l.querySelector('b')).textContent,ordine:[...__g.riders].sort((a,b)=>a.pl-b.pl).map(r=>(r.nm||'bot'+r.i)+' '+r.fin).join(' | ')}}"
    for g in P: print(g.evaluate(f))
    time.sleep(9); print('dopo')
    R=[g.evaluate(f) for g in P]
    for r in R: print(r)
    print('titolo=riga',all(r['titolo']==r['riga'] for r in R),'| stesso ordine su tutti',len({r['ordine'] for r in R})==1,'| errori',er[:3]); b.close()
