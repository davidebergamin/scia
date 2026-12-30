{
const $=id=>document.getElementById(id),MAX=5;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const trackName=i=>(typeof TRACKS!=='undefined'&&TRACKS[i]&&TRACKS[i].name)||'Pista';
const riderOf=i=>(typeof RIDERS!=='undefined'&&RIDERS[i])||{name:'Rider',suit:0x999999};
const text=(id,t)=>{const e=$(id);if(e.textContent!==t)e.textContent=t};
// Rebuild a container only when its data really changed.
const seen={};
const fill=(id,data,build)=>{const k=JSON.stringify(data);if(seen[id]===k)return;seen[id]=k;$(id).replaceChildren(...build())};
const net=()=>window.Net;

function render(){
  const N=net();if(!N)return;
  const R=N.room,err=N.error||'';
  $('lbOut').hidden=!!R;$('lbIn').hidden=!R;
  text('lbErr',err);$('lbErr').hidden=!err;
  if(R)inRoom(R);else outside(N);
}
function outside(N){
  const st=N.status,ready=st==='ready';
  const msg=ready?'':st==='unavailable'?"L'online funziona solo per chi apre il gioco da un account Claude con accesso: tu, i tuoi colleghi o chi hai invitato per email.":'Mi collego…';
  text('lbMsg',msg);$('lbMsg').hidden=!msg;$('lbForm').hidden=!ready;
  const nick=$('nick');
  if(document.activeElement!==nick&&nick.value!==(N.name||''))nick.value=N.name||'';
  if(!ready)return;
  const rooms=(N.rooms()||[]).map(r=>[r.code,r.host,r.n,r.track]);
  fill('lbRooms',rooms,()=>rooms.length?rooms.map(([code,host,n,track])=>{
    const b=el('button'),s=el('span',host||'Stanza '+code);
    b.type='button';b.dataset.code=code;b.disabled=n>=MAX;
    s.append(el('small',trackName(track)));
    b.append(s,el('b',n>=MAX?'Piena':n+'/'+MAX));
    return b;
  }):[el('p','Nessuna stanza aperta: creane una')]);
}
function inRoom(R){
  text('lbCode',R.code);
  const ps=R.players.map(p=>[p.name,p.rider,!!p.me,!!p.host]);
  fill('lbSlots',ps,()=>Array.from({length:MAX},(_,i)=>{
    const p=ps[i],li=el('li',null,p?(p[2]?'me':''):'no'),sw=el('i');
    if(!p){li.append(sw,el('span','Libero'));return li}
    const r=riderOf(p[1]);
    sw.style.background='#'+(r.suit>>>0).toString(16).padStart(6,'0');
    li.append(sw,el('span',p[0]||'Senza nome'),el('small',[r.name,p[3]&&'Host',p[2]&&'tu'].filter(Boolean).join(' · ')));
    return li;
  }));
  const me=R.players.find(p=>p.me);
  text('lbRName',me?riderOf(me.rider).name:'');
  $('lbRider').hidden=!me||R.racing;
  const host=R.isHost&&!R.racing;
  $('lbHost').hidden=!host;$('lbWait').hidden=host;
  text('lbWait',R.racing?'Gara in corso, entri alla prossima':"Aspetta che l'host faccia partire");
  if(host){
    fill('lbTracks',R.track,()=>[0,1,2].map(i=>{
      const b=el('button',trackName(i),i===R.track?'on':'');
      b.type='button';b.dataset.i=i;b.setAttribute('aria-pressed',String(i===R.track));return b;
    }));
    text('lbBots',R.bots?'Bot: sì':'Bot: no');$('lbBots').setAttribute('aria-pressed',String(!!R.bots));
  }
}

const on=(id,fn)=>$(id).addEventListener('click',e=>{const N=net();if(N){fn(N,e);render()}});
const saveName=N=>N.setName($('nick').value.trim().slice(0,12));
const join=(N,code)=>{if(!code)return;saveName(N);document.activeElement.blur();N.join(code)};
const typed=()=>$('code').value.trim().toUpperCase();
on('online',N=>N.enter());
on('lbBack',N=>{document.activeElement.blur();N.exit()});
on('lbNew',N=>{saveName(N);N.create()});
on('lbJoin',N=>{const c=typed();if(c.length===4)join(N,c);else $('code').focus()});
on('lbRooms',(N,e)=>{const b=e.target.closest('button');if(b&&!b.disabled)join(N,b.dataset.code)});
on('lbLeave',N=>N.leave());
on('lbPrev',N=>N.rider(-1));
on('lbNext',N=>N.rider(1));
on('lbTracks',(N,e)=>{const b=e.target.closest('button');if(b)N.track(+b.dataset.i)});
on('lbBots',N=>{if(N.room)N.setBots(!N.room.bots)});
on('lbStart',N=>N.start());
$('nick').addEventListener('change',()=>{const N=net();if(N)saveName(N)});
for(const id of ['nick','code']){
  // Keep the game's WASD/space shortcuts away from the text fields.
  for(const t of ['keydown','keyup'])$(id).addEventListener(t,e=>{
    e.stopPropagation();
    if(t==='keydown'&&e.key==='Enter'&&!e.isComposing){if(id==='code')$('lbJoin').click();else $(id).blur()}
  });
}
if(net()){net().onChange(render);render()}else $('online').hidden=true;
}
