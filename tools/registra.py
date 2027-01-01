"""python3 tools/registra.py <id> [--foto N] [--video] [--l] [--chi pilota|fermo] — gioca un giro vero a passo fisso (60 al secondo) e:
   misura la camera a ogni fotogramma (scatti di posizione e di rotazione), salva N foto in /tmp/reg/<id>.png oppure un filmato /tmp/reg/<id>.mp4 (20 fps, tempo reale). PORTA = porta del server dei file."""
import sys, os, json, io, subprocess; from playwright.sync_api import sync_playwright; from PIL import Image, ImageDraw
A=sys.argv; id=A[1]; land='--l' in A; N=int(A[A.index('--foto')+1]) if '--foto' in A else 0; vid='--video' in A; W,H=(844,390) if land else (390,844); os.makedirs('/tmp/reg',exist_ok=True); chi=A[A.index('--chi')+1] if '--chi' in A else 'pilota'; da=float(A[A.index('--da')+1]) if '--da' in A else 0; a_=float(A[A.index('--a')+1]) if '--a' in A else 1
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True); c.route('**/fonts.g*/**',lambda r:r.abort()); c.add_init_script("localStorage.setItem('scia.seen','1');localStorage.setItem('scia.seen2','1');localStorage.setItem('scia.lez','9');localStorage.setItem('scia.volo2','9');window.__raf=window.requestAnimationFrame;window.__stop=false;window.requestAnimationFrame=f=>__raf(t=>{if(window.__stop)window.__f=f;else f(t)});performance.__n=performance.now.bind(performance)"); g=c.new_page(); E=[]
    g.on('pageerror',lambda e:E.append(str(e)[:300])); g.on('console',lambda m:E.append(m.text[:200]) if m.type=='error' and 'net::' not in m.text and '404' not in m.text else None)
    g.goto(f'http://localhost:{os.environ.get("PORTA","8790")}/'); g.wait_for_function("window.__g&&__g.riders&&document.getElementById('load').hidden",timeout=90000)
    g.evaluate("""([id,chi])=>{window.__auto=1;__g.sel.track=TRACKS.findIndex(t=>t.id===id);window.__R=FX.render;FX.render=()=>{};__g.start()}""",[id,chi]); g.wait_for_function("__g.track&&__g.track.def.id==='%s'&&(__g.st==='count'||__g.st==='race')"%id,timeout=90000)
    g.evaluate("""chi=>{window.__stop=true;let t=performance.now()+50;const L=window.__log=[];window.__chi=chi;const V=new THREE.Vector3(),D=new THREE.Vector3();window.__passo=(disegna)=>{t+=1000/60;FX.render=disegna?__R:()=>{};__g.draw(t);if(__g.st!=='race')return;const c=__g.cam,m=__g.me;c.getWorldDirection(D);V.set(0,1,0).applyQuaternion(c.quaternion);const q=new THREE.Vector3().copy(m.w).project(c);L.push([m.prog,c.position.x,c.position.y,c.position.z,D.x,D.y,D.z,m.w.x,m.w.y,m.w.z,c.fov,m.path.kind==='main'?0:m.path.kind==='rail'?2:1,m.mode,m.v,V.x,V.y,V.z,q.x,q.y,m.stun>0||m.fall||m.inv>1.5?1:0,m.x,m.h,m.urtoT||0])}}""",chi)
    if chi=='fermo': g.evaluate("window.__auto=0;__g.inp.k.ArrowUp=1;0")
    shots=[]; L=g.evaluate("__g.track.len")
    if vid:
        os.system(f'rm -rf /tmp/reg/v_{id};mkdir -p /tmp/reg/v_{id}'); g.evaluate("t=>{let n=0;while(n++<20000&&!(__g.st==='race'&&__g.me.lap>=0&&__g.me.prog>=t))__passo(false)}",da*L); i=0
        while i<4000:
            if g.evaluate("([t])=>{for(let k=0;k<3;k++)__passo(k===2);return __g.me.prog>=t}",[a_*L]): break
            g.screenshot(path=f'/tmp/reg/v_{id}/{i:04d}.jpg',type='jpeg',quality=72); i+=1
        subprocess.run(['ffmpeg','-y','-loglevel','error','-r','20','-i',f'/tmp/reg/v_{id}/%04d.jpg','-c:v','libx264','-pix_fmt','yuv420p','-crf','26',f'/tmp/reg/{id}.mp4'])
    else:
        for i in range(max(N,1)):
            g.evaluate("t=>{let n=0;while(n++<9000&&!(__g.st==='race'&&__g.me.lap>=0&&__g.me.prog>=t))__passo(false)}",(da+(a_-da)*(i+.3)/max(N,1))*L if N else a_*L)
            if N:
                g.evaluate("for(let k=0;k<3;k++)__passo(k===2)"); im=Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=80))); u=g.evaluate("(()=>{const m=__g.track.main;return [m.W[Math.min(m.N-1,Math.round((__g.me.path===m?__g.me.s:__g.me.path.s0)/m.ds))],__g.me.mode,Math.round(__g.me.v),__g.me.path.kind]})()"); shots.append((im,f'{i} u{u[0]:.1f} {u[1]} {u[2]} {u[3]}'))
    log=g.evaluate("__log"); json.dump(log,open(f'/tmp/reg/{id}.json','w')); print(id,'passi',len(log),'errori',sorted(set(E))[:5]); b.close()
if shots:
    k=6 if not land else 3; w,h=(W*2//3,H*2//3); R=(len(shots)+k-1)//k; S=Image.new('RGB',(w*k,(h+16)*R),'#111'); d=ImageDraw.Draw(S)
    for i,(im,t) in enumerate(shots): x,y=i%k*w,i//k*(h+16); S.paste(im.convert('RGB').resize((w,h)),(x,y+16)); d.text((x+4,y+2),t,fill='#fff')
    S.save(f'/tmp/reg/{id}{"_l" if land else ""}.png')
