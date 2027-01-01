"""Anteprime vere: public/preview/<id>_1..4.jpg (def.shots) e <id>.mp4 (corsa vera senza HUD).
uso: flock /tmp/gl.lock python3 tools/anteprime.py <id> [foto|clip]"""
import sys,os,base64,subprocess,shutil
from playwright.sync_api import sync_playwright
id=sys.argv[1]; what=sys.argv[2] if len(sys.argv)>2 else 'tutto'; O=os.path.join(os.path.dirname(__file__),'../public/preview'); os.makedirs(O,exist_ok=True); T=f'/tmp/me/clip_{id}'; shutil.rmtree(T,ignore_errors=True); os.makedirs(T)
SEG={'egitto':[.02,.47,.60,.76],'inferno':[.03,.27,.40,.72],'paradiso':[.02,.17,.44,.63],'fantasia':[.03,.25,.45,.70],'baia':[.05,.22,.47,.72],'miniera':[.10,.165,.60,.90],'castello':[.10,.24,.42,.80],'neon':[.05,.29,.42,.85],'giungla':[.10,.26,.45,.60],'lunapark':[.14,.29,.60,.85],'ghiaccio':[.07,.30,.57,.90],'cosmo':[.08,.20,.45,.90]}[id]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def page(w,h):
        c=b.new_context(viewport={'width':w,'height':h}); c.route('**/fonts.g*/**',lambda r:r.abort()); c.add_init_script("localStorage.setItem('scia.seen','1');const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return G.call(this,t,/webgl/.test(t)?Object.assign({},o,{preserveDrawingBuffer:true}):o)}"); g=c.new_page(); g.on('pageerror',lambda e:print('ERR',str(e)[:200])); g.goto('http://localhost:8790/'); g.wait_for_function("window.__g&&__g.riders&&document.getElementById('load').hidden",timeout=90000); g.add_style_tag(content='body *{visibility:hidden!important}canvas.__c{visibility:visible!important}'); g.evaluate("id=>{window.__auto=1;__g.sel.track=TRACKS.findIndex(t=>t.id===id);__g.start()}",id); g.wait_for_function("__g.track&&__g.track.def.id==='%s'&&(__g.st==='count'||__g.st==='race')"%id,timeout=90000); g.evaluate("__g.ren.domElement.classList.add('__c');window.__fw=(cond,max=95)=>{let t=0;while(t<max&&!cond(__g.me)){__g.sim(1/60);t+=1/60}return t};window.__raf=window.requestAnimationFrame;0"); return g
    if what in('tutto','foto'):
        g=page(1280,720)
        for i in range(4):
            g.evaluate("i=>{Intro.cam=(l,c)=>{Intro.fo=SHOT(__g.track,i,c);return true};window.__si=i}",i)
            g.wait_for_timeout(1800); g.screenshot(path=f'{T}/s{i}.png'); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{T}/s{i}.png','-vf','scale=640:360:flags=lanczos','-q:v','4',f'{O}/{id}_{i+1}.jpg'],check=True)
        g.context.close()
    if what in('tutto','clip'):
        g=page(640,360); n=0; g.evaluate("window.requestAnimationFrame=()=>0;FX.drop=()=>false;0")
        for s in SEG:
            g.evaluate("a=>{__fw(m=>__g.st==='race'&&m.lap===0&&m.prog>=a*__g.track.len);window.__t=(window.__t||performance.now())+40;for(let k=0;k<26;k++)__g.draw(window.__t+=14)}",s)
            for f in range(36):
                g.evaluate("()=>{const R=__g.ren,r=R.render;R.render=()=>{};__g.draw(window.__t+=1000/72);__g.draw(window.__t+=1000/72);R.render=r;__g.draw(window.__t+=1000/72)}"); d=g.evaluate("__g.ren.domElement.toDataURL('image/jpeg',.92)"); open(f'{T}/f{n:04d}.jpg','wb').write(base64.b64decode(d.split(',')[1])); n+=1
        subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','24','-i',f'{T}/f%04d.jpg','-vf','scale=480:270:flags=lanczos,format=yuv420p','-c:v','libx264','-crf','27','-preset','slow','-an','-movflags','+faststart',f'{O}/{id}.mp4'],check=True)
        S=[f'{T}/f{k:04d}.jpg' for k in range(8,n,18)]
        from PIL import Image
        W=Image.new('RGB',(320*4,180*2)); [W.paste(Image.open(x).convert('RGB').resize((320,180)),((k%4)*320,(k//4)*180)) for k,x in enumerate(S[:8])]; W.save(f'/tmp/me/clip_{id}.png')
    b.close()
