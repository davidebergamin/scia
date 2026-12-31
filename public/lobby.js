/* Scia: stanza online. Palco 3D con gli avatar di tutti, saluti, pronti, voto della mappa, regole. La rete è in net.js, i dati in più in room.js (RoomX) */
{
const $=id=>document.getElementById(id),MAX=5;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const trackName=i=>(typeof TRACKS!=='undefined'&&TRACKS[i]&&TRACKS[i].name)||'Mappa';
const text=(id,t)=>{const e=$(id);if(e.textContent!==t)e.textContent=t};
const seen={};
const fill=(id,data,build)=>{const k=JSON.stringify(data);if(seen[id]===k)return false;seen[id]=k;$(id).replaceChildren(...build());return true};
const net=()=>window.Net,X=window.RoomX||{of:()=>({}),mine:{},set(){},on(){}};
const okAv=a=>UI.okAv(a)?a:'',okBd=b=>typeof BOARDS!=='undefined'&&BOARDS.some(q=>q.id===b)?b:undefined;
const int=(v,a,b,d)=>Number.isInteger(v)&&v>=a&&v<=b?v:d;
const LAPS=[0,1,2,3,5],BOT=['Nessuno','Facili','Normali','Folli'];
let was='',shown=-1,emN={},emC=Math.random()*1e6|0,lastEm=0,wasRoom='';

/* regole decise dall'host, ripulite: arrivano dalla rete */
function rules(R){const h=R.players.find(p=>p.host),c=(h&&X.of(h.peer).c)||{},n=TRACKS.length,o=Array.isArray(c.opts)?c.opts.filter(i=>int(i,0,n-1,-1)>=0).slice(0,3):[];return{vote:!!c.vote&&o.length>1,laps:LAPS.includes(c.laps)?c.laps:0,bot:int(c.bot,0,3,2),opts:o}}
const setRules=(R,p)=>{const c={...rules(R),...p};c.diff=c.bot?c.bot-1:1;X.set({c});if(p.bot!=null)net().setBots(p.bot>0)};
const three=()=>{const a=TRACKS.map((_,i)=>i);for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,3)};
const votes=(R,c)=>c.opts.map(i=>R.players.filter(p=>X.of(p.peer).v===i).length);

function stageList(R){
  const L=UI.look();if(!R)return[{id:'me',me:true,av:L.av,bd:L.bd}];
  return R.players.map(p=>{const x=X.of(p.peer),av=okAv(p.me?L.av:x.av||p.av),bd=p.me?L.bd:okBd(x.bd||p.bd);return{id:p.peer,me:p.me,name:p.name||'Rider',av,bd,ready:!!x.rd,sub:[p.host&&'Host',x.rd&&'Pronto'].filter(Boolean).join(', ')}});
}
/* spazio libero per il palco: sopra il pannello in verticale, a sinistra in orizzontale */
function rect(){const b=document.querySelector('#lobby .box').getBoundingClientRect();return innerHeight>innerWidth?{x:0,y:14,w:innerWidth,h:Math.max(150,b.top-22)}:{x:0,y:20,w:Math.max(200,b.left),h:innerHeight-46}}

function render(){
  const N=net();if(!N)return;const R=N.room,err=N.error||'',here=document.body.dataset.s==='lobby';
  if($('lbIn').hidden===!!R&&here&&window.Tap)Tap.changed(260);$('lbOut').hidden=!!R;$('lbIn').hidden=!R;text('lbErr',err);$('lbErr').hidden=!err;
  if(R)inRoom(R);else outside(N);
  if(here){Stage.open({id:'lobby',rect,tags:$('lobby')});Stage.set(stageList(R))}
  if(R)for(const p of R.players){const e=X.of(p.peer).em;if(!Array.isArray(e))continue;const[n,k]=e;if(emN[p.peer]!==undefined&&emN[p.peer]!==n&&Stage.EM[k]&&here)Stage.emote(p.peer,k);emN[p.peer]=n}
}
function outside(N){
  const st=N.status,ready=st==='ready';
  const msg=ready?'':st==='unavailable'?"Il server non risponde. Controlla la connessione e riapri il gioco.":'Mi collego…';const busy=!!N.busy;
  text('lbMsg',msg||(busy?'Entro nella stanza…':''));$('lbMsg').hidden=!msg&&!busy;for(const i of['lbNew','lbJoin'])$(i).disabled=busy;$('lbRooms').inert=busy;$('lbForm').hidden=!ready;
  const nick=$('nick');if(document.activeElement!==nick&&nick.value!==(N.name||''))nick.value=N.name||'';
  if(wasRoom){wasRoom='';emN={};__g.sel.laps=0;__g.sel.diff=Math.min(2,Math.max(0,__g.store.get('diff',1)|0))} /* giri e bot della stanza non restano nelle gare da solo */
  if(!ready)return;
  const rooms=(N.rooms()||[]).map(r=>[r.code,r.host,r.n,r.track]);
  fill('lbRooms',rooms,()=>rooms.length?rooms.map(([code,host,n,track])=>{
    const b=el('button'),s=el('span',host||'Stanza '+code);b.type='button';b.dataset.code=code;b.disabled=n>=MAX;
    s.append(el('small',trackName(track)));b.append(s,el('b',n>=MAX?'Piena':n+'/'+MAX));return b;
  }):[el('p','Nessuna stanza aperta: creane una')]);
}
function inRoom(R){
  const c=rules(R),host=R.isHost,mine=X.mine,go=$('lbStart'),others=R.players.filter(p=>!p.me),rd=others.filter(p=>X.of(p.peer).rd).length;
  if(wasRoom!==R.code){wasRoom=R.code;emN={};shown=-1}
  text('lbCode',R.code);__g.sel.laps=c.laps;if(c.bot)__g.sel.diff=c.bot-1;
  $('lbEm').hidden=!others.length;$('lbEm').inert=$('lbLook').disabled=R.racing;
  /* mappe: le sceglie l'host, oppure si vota fra tre */
  const list=c.vote?c.opts:host?TRACKS.map((_,i)=>i):[R.track],vt=c.vote?votes(R,c):[],T=$('lbTracks');T.classList.toggle('vo',c.vote);
  fill('lbTracks',[c.vote,list,vt,c.vote?mine.v:R.track,R.racing],()=>list.map((i,j)=>{
    const on=c.vote?mine.v===i:i===R.track,b=el('button',null,on?'on':'');b.append(UI.shot(TRACKS[i],1),el('span',trackName(i),'nm'));if(c.vote&&vt[j])b.append(el('em',vt[j]));
    b.type='button';b.dataset.i=i;b.disabled=R.racing||(!host&&!c.vote);b.setAttribute('aria-pressed',String(on));if(vt[j])b.setAttribute('aria-label',`${trackName(i)}, voti ${vt[j]}`);return b;
  }));
  if(!c.vote&&host&&shown!==R.track){shown=R.track;const q=T.children[R.track];if(q)T.scrollLeft=q.offsetLeft-T.offsetLeft-60}
  const O=$('lbOpt');O.hidden=!host;O.inert=R.racing;
  fill('lbOpt',[c.vote,c.laps,c.bot,host],()=>[['vote','Mappa',c.vote?'Si vota':host?'Scelgo io':"Sceglie l'host"],['laps','Giri',c.laps||'Standard'],['bot','Bot',BOT[c.bot]]].map(([k,a,b])=>{const e=el('button',null,'sec');e.type='button';e.dataset.k=k;e.append(el('small',a),document.createTextNode(b));return e}));
  go.disabled=R.racing;go.classList.toggle('rd',!host&&!!mine.rd);go.classList.toggle('gs',!host);
  text('lbStart',host?'Via!':mine.rd?'Pronto':'Sono pronto');go.setAttribute('aria-pressed',String(!!mine.rd));
  text('lbWait',R.racing?'Gara in corso, entri alla prossima':!others.length?'Invita gli amici o parti contro i bot':host?rd===others.length?'Tutti pronti':`Pronti ${rd} su ${others.length}`:c.vote&&mine.v==null?'Vota una mappa':`Giri: ${c.laps||'standard'}, bot: ${BOT[c.bot].toLowerCase()}. Il via lo dà l'host`);
}
const on=(id,fn)=>$(id).addEventListener('click',e=>{const N=net();if(N){fn(N,e);render()}});
const saveName=N=>{const n=$('nick').value.trim().slice(0,12);N.setName(n);if(n&&window.Account&&Account.save&&n!==Account.user.name){const q=Account.save({name:n});q&&q.catch&&q.catch(()=>{})}};
const join=(N,code)=>{if(!code)return;saveName(N);document.activeElement.blur();N.join(code)};
$('lbEm').replaceChildren(...Object.entries(Stage.EM).map(([k,e])=>{const b=el('button');b.type='button';b.dataset.k=k;b.setAttribute('aria-label',e.t);b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${e.ic}</svg>`;return b}));
on('online',N=>{const u=window.Account&&Account.user;if(u&&u.name&&u.name!=='Rider'&&u.name!==N.name)N.setName(u.name);__g.sel.mode='online';N.enter()});
on('lbBack',N=>{document.activeElement.blur();N.exit()});
on('lbNew',N=>{saveName(N);N.create()});
on('lbJoin',N=>{const c=$('code').value.trim().toUpperCase();if(c.length===4)join(N,c);else $('code').focus()});
on('lbRooms',(N,e)=>{const b=e.target.closest('button');if(b&&!b.disabled)join(N,b.dataset.code)});
on('lbLeave',N=>N.leave());
on('lbEm',(N,e)=>{const b=e.target.closest('button'),t=performance.now();if(!b||t-lastEm<700)return;lastEm=t;X.set({em:[++emC,b.dataset.k]})});
on('lbTracks',(N,e)=>{const b=e.target.closest('button'),R=N.room;if(!b||!R)return;const i=+b.dataset.i;Snd.play('vote');if(rules(R).vote)X.set({v:i});else if(R.isHost)N.track(i)});
on('lbOpt',(N,e)=>{const b=e.target.closest('button'),R=N.room;if(!b||!R||!R.isHost)return;const c=rules(R),k=b.dataset.k;Snd.play('tap');
  if(k==='vote')setRules(R,c.vote?{vote:false}:{vote:true,opts:three()});else if(k==='laps')setRules(R,{laps:LAPS[(LAPS.indexOf(c.laps)+1)%LAPS.length]});else setRules(R,{bot:(c.bot+1)%4})});
on('lbLook',N=>{if(!N.room||N.room.racing)return;Snd.play('tap');Stage.close();Garage.fromRoom(()=>{UI.go('home');__g.show('lobby');render()})});
on('lbStart',N=>{
  const R=N.room;if(!R||R.racing)return;if(!R.isHost){X.set({rd:X.mine.rd?null:1});if(X.mine.rd)Snd.play('ready');return}
  const c=rules(R);if(c.vote){const v=votes(R,c),m=Math.max(...v),w=c.opts.filter((_,j)=>v[j]===m),i=w[Math.random()*w.length|0];N.track(i)}N.setBots(c.bot>0);X.set({c:{...c,diff:c.bot?c.bot-1:1}});__g.sel.mode='online';N.start();
});
$('nick').addEventListener('change',()=>{const N=net();if(N)saveName(N)});
for(const id of ['nick','code'])for(const t of ['keydown','keyup'])$(id).addEventListener(t,e=>{e.stopPropagation();if(t==='keydown'&&e.key==='Enter'&&!e.isComposing){if(id==='code')$('lbJoin').click();else $(id).blur()}});
/* il palco vive solo dentro la stanza; quando si torna dalla gara si riparte da "non pronto" e con mappe nuove da votare */
new MutationObserver(()=>{const s=document.body.dataset.s;if(s===was)return;const p=was;was=s;
  if(s==='lobby'){const N=net(),R=N&&N.room;if(R&&/end|race|pause/.test(p)){X.set({rd:null,v:null});if(R.isHost&&rules(R).vote)setRules(R,{opts:three()})}render()}
  else{if(s!=='menu'&&window.Garage)Garage.drop();if(!(s==='menu'&&UI.view==='garage'))Stage.close()}
}).observe(document.body,{attributes:true,attributeFilter:['data-s']});
addEventListener('resize',()=>{if(document.body.dataset.s==='lobby')render()});
window.__g&&(__g.stage=l=>Stage.set(l));
if(net()){net().onChange(render);X.on(()=>render());render()}else $('online').hidden=true;
}
