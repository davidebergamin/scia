#!/usr/bin/env python3
"""Banco di prova di una mappa. Uso (sempre sotto lock):
flock /tmp/gl.lock timeout 200 python3 /home/claude/scia3/tools/mappa.py <id> <cartella> [viste...] [--check] [--land] [--shots]
viste: '3.5' = inseguimento a u=3.5 | '3.5:x=4,h=2,t=8,rev=1' | 'k0:f=.4' = figlio 0 al 40% | 'free:x,y,z>x,y,z@u'
Senza viste ne fa 12 a passo regolare. Produce foglio.png (tutte insieme) e v_*.png."""
import sys,json,os,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
a=[x for x in sys.argv[1:] if not x.startswith('--')]; fl=set(x for x in sys.argv[1:] if x.startswith('--'))
mid,out=a[0],a[1]; vs=a[2:]; os.makedirs(out,exist_ok=True); W,H=(844,390) if '--land' in fl else (390,844)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    try:
        pg=b.new_page(viewport={'width':W,'height':H}); er=[]
        pg.on('console',lambda m: er.append(m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text else None); pg.on('pageerror',lambda e: er.append('PE '+str(e)+' '+str(e.stack)[:500]))
        pg.goto('http://localhost:'+__import__('os').environ.get('PORTA','8790')+'/_lab.html?map='+mid+('&new' if '--new' in fl else '')); 
        try: pg.wait_for_function('window.LAB&&window.MAPS!==0&&typeof MAPS!=="undefined"&&MAPS["'+mid+'"]',timeout=20000)
        except Exception: print('ERR caricamento',er,pg.evaluate('window.ERR')); sys.exit(1)
        print('costruzione',pg.evaluate('LAB.build()'))
        n=pg.evaluate('LAB.track.def.pts.length')
        if '--shots' in fl: vs+=['shot%d'%i for i in range(pg.evaluate('(LAB.track.def.shots||[]).length'))]
        if not vs and '--check' not in fl: vs=['%.2f'%(i*n/12+.2) for i in range(12)]
        ims=[]
        for i,v in enumerate(vs):
            if v.startswith('js:'): js=v[3:]
            elif v.startswith('wake'): js='LAB.wake(%s)'%v[4:]
            elif v.startswith('shot'): js='LAB.shot(%s)'%v[4:]
            elif v.startswith('free:'):
                q,u=(v[5:].split('@')+['0'])[:2]; c,d=q.split('>'); js='LAB.free([%s],[%s],%s)'%(c,d,u)
            else:
                u,_,o=v.partition(':'); o=','.join(k.replace('=',':') for k in o.split(',') if k)
                if u[0]=='k': js='LAB.view(0,{kid:%s,%s})'%(u[1:],o)
                else: js='LAB.view(%s,{%s})'%(u,o)
            r=pg.evaluate(js); f='%s/v_%02d.png'%(out,i); pg.screenshot(path=f); im=Image.open(f).convert('RGB'); ImageDraw.Draw(im).text((6,6),'%s  %s/%dk'%(v,r['calls'],r['tris']//1000),fill='white',stroke_width=2,stroke_fill='black'); ims.append(im)
        if ims:
            c=(3 if W>H else 6); r=-(-len(ims)//c); k=.75 if W>H else .8; w,h=int(W*k),int(H*k); S=Image.new('RGB',(w*min(c,len(ims)),h*r)); [S.paste(m.resize((w,h)),(j%c*w,j//c*h)) for j,m in enumerate(ims)]; S.save(out+'/foglio.png'); print(out+'/foglio.png')
        if '--check' in fl:
            for q in pg.evaluate('LAB.check()'): print(q['k'].ljust(10),'u=%-6s'%q['u'],q['t'])
        for e in list(dict.fromkeys(er+pg.evaluate('ERR')))[:12]: print('ERR',e)
    finally: b.close()
