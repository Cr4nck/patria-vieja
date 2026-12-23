/* =========================================================
   MULTIJUGADOR: ver a quienes tienen el juego abierto ahora
   (capacidad "room": solo presencia, sin servidor propio)
   ========================================================= */
const SAYS=['¡Hola!','¡Sígueme!','¡Ayuda!','¡Gracias!','¡Bien hecho!','¡Vamos!','¡Mari mari!','¡Espérame!'];
const MPANIM=new Set(['Idle','Walking_A','Running_A','Jump_Idle','Jump_Start','Jump_Land','Dodge_Forward','Hit_A','Interact','Block','Throw','Spellcast_Shoot','Spellcast_Raise','Spellcast_Long','1H_Melee_Attack_Chop','1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Stab','2H_Melee_Attack_Spin','Sit_Floor_Down','Sit_Floor_Idle','Unarmed_Idle','Trepar','Planear',...Object.keys(POSES)]);
const MP={room:null,others:new Map(),t:0,say:-1,sayAt:0,count:0};
const num=(v,a,b)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):null;
function validP(p){if(!p||typeof p!=='object')return null;const f=p.f,c=p.c,g=p.g==='f'?'f':'m';if(!FAC[f]||!CLASSES[c])return null;
  const x=num(p.x,-400,400),z=num(p.z,-450,SZ+400),y=num(p.y,-10,200),r=num(p.r,-50,50);if(x===null||z===null||y===null)return null;
  return{f,c,g,x,z,y,r:r||0,n:String(p.n||'Jugador').slice(0,18),lv:num(p.lv,1,99)||1,a:MPANIM.has(p.a)?p.a:'Idle',s:Number.isInteger(p.s)&&p.s>=0&&p.s<SAYS.length?p.s:-1,st:num(p.st,0,1e13)||0,wb:validWB(p.wb),k:limpiaAp(p.k)};}
function validWB(w){const o={};if(!w||typeof w!=='object')return o;for(const b of WBOSS){const v=w[b.id];if(Array.isArray(v)&&Number.isInteger(v[0])&&v[0]>=0&&v[0]<1e6&&typeof v[1]==='number'&&isFinite(v[1])&&v[1]>=0&&v[1]<1e7)o[b.id]=[v[0],v[1]];}return o;}
function mpOther(peer,p){let o=MP.others.get(peer);const key=p.f+p.c+p.g+JSON.stringify(p.k);
  if(o&&o.key!==key){o.c.dispose();o.el.remove();MP.others.delete(peer);o=null;}
  if(!o){const c=new Char({...elegible(heroLook(p.f,p.c,p.g),p.f,p.c,p.g,'ropa',p.k),cal:.62});const el=document.createElement('div');el.className='lbl mp';el.innerHTML='<span class="mk"></span><b></b><em></em>';$('labels').append(el);
    o={c,el,key,x:p.x,z:p.z,y:p.y,r:p.r,anim:''};c.g.position.set(p.x,p.y,p.z);MP.others.set(peer,o);
    if(playing)toast(`${p.n} entró al juego`);}
  o.p=p;o.el.querySelector('b').textContent=p.n;o.el.querySelector('em').textContent=`${FAC[p.f].name} · Nv. ${p.lv}`;
  const fresh=p.s>=0&&Date.now()-p.st<6000;o.el.querySelector('.mk').textContent=fresh?SAYS[p.s]:'';o.el.classList.toggle('talk',fresh);
  if(fresh&&o.lastSay!==p.st){o.lastSay=p.st;tone(980,.06,'triangle',.03);}}
function mpRemove(peer){const o=MP.others.get(peer);if(!o)return;if(o.gl)scene.remove(o.gl);o.c.dispose();o.el.remove();MP.others.delete(peer);}
function mpBadge(){const n=MP.others.size;$('pOn').textContent=n?`👥 ${n+1}${isTouch?'':' en línea'}`:'👥 Solo tú';$('pOn').classList.toggle('on',n>0);}
/* Fuera de Claude (GitHub Pages) se usa el servidor de salas en Cloudflare con la misma forma que "room".
   La dirección la escribe GitHub Actions al publicar. La sala se elige en la portada o con ?sala=codigo en el link. */
const PV_SERVIDOR='__PV_SERVIDOR__';
/* Modo de juego: solo o en línea (sala pública o con código). Se elige en la portada y se recuerda. */
const limpiaSala=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9-]/g,'').slice(0,24);
const PV_MODO=(()=>{const q=new URLSearchParams(location.search).get('sala');let g={};try{g=JSON.parse(localStorage.getItem('pv_modo')||'{}');}catch(e){}
  if(q!==null)return{enLinea:true,sala:limpiaSala(q)};return{enLinea:!!g.enLinea,sala:limpiaSala(g.sala)};})();
function modoUI(){const m=$('modo');if(!m)return;if(!/^wss?:\/\//.test(PV_SERVIDOR)){m.remove();return;}m.classList.remove('hide');
  const pinta=()=>{$('mSolo').classList.toggle('sel',!PV_MODO.enLinea);$('mLinea').classList.toggle('sel',PV_MODO.enLinea);$('mSala').classList.toggle('hide',!PV_MODO.enLinea);
    $('mAyuda').textContent=!PV_MODO.enLinea?'Juegas tú solo, sin conexión con otros jugadores.':PV_MODO.sala?`Sala privada «${PV_MODO.sala}»: entran solo quienes usen el mismo código.`:'Sala pública: te encuentras con cualquier jugador. Escribe un código para jugar únicamente con tus amigos.';
    try{localStorage.setItem('pv_modo',JSON.stringify(PV_MODO));}catch(e){}};
  $('mCodigo').value=PV_MODO.sala;
  $('mSolo').onclick=()=>{PV_MODO.enLinea=false;pinta();};$('mLinea').onclick=()=>{PV_MODO.enLinea=true;pinta();};
  $('mCodigo').oninput=()=>{PV_MODO.sala=limpiaSala($('mCodigo').value);pinta();};pinta();}
modoUI();
function salaCloudflare(){if(!/^wss?:\/\//.test(PV_SERVIDOR))return null;
  const peers=new Map();let cb=null,ws=null,espera=3000,ultimo=null;
  const avisar=left=>{if(cb)cb({peers:[...peers].map(([peer,presence])=>({peer,kind:'viewer',sameTab:false,presence})),left:left.map(peer=>({peer}))});};
  const conectar=()=>{if(!PV_MODO.enLinea){ws=null;return;}const sala=PV_MODO.sala||'santiago';ws=new WebSocket(PV_SERVIDOR.replace(/\/$/,'')+'/sala/web-'+sala);ws._sala=sala;
    ws.onopen=()=>{espera=3000;if(ultimo)ws.send(ultimo);};
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch{return;}
      if(m.t==='bienvenida'){const viejos=[...peers.keys()];peers.clear();for(const o of m.otros||[])peers.set(o.id,o.d);avisar(viejos.filter(k=>!peers.has(k)));}
      else if(m.t==='estado'){peers.set(m.id,m.d);avisar([]);}
      else if(m.t==='chao'){peers.delete(m.id);avisar([m.id]);}};
    ws.onclose=()=>{const viejos=[...peers.keys()];peers.clear();avisar(viejos);if(!PV_MODO.enLinea){ws=null;return;}setTimeout(conectar,espera);espera=Math.min(60000,espera*2);};};
  /* se conecta recién al empezar a jugar, cuando los modelos ya están cargados */
  return{get sala(){return PV_MODO.sala||'santiago';},onPeers(f){cb=f;},presence(o){const on=PV_MODO.enLinea;$('pOn').classList.toggle('hide',!on);$('pSay').classList.toggle('hide',!on);if(!on){if(ws){const w=ws;ws=null;w.close();}return Promise.resolve();}if(ws&&ws._sala!==(PV_MODO.sala||'santiago')){const w=ws;ws=null;w.onclose=null;w.close();const v=[...peers.keys()];peers.clear();avisar(v);}ultimo=JSON.stringify({t:'estado',d:o});if(!ws)conectar();else if(ws.readyState===1)ws.send(ultimo);return Promise.resolve();}};}
(async()=>{try{let room=null;try{room=await window.claude?.use?.('room');}catch(e){}room=room||salaCloudflare();if(!room)return;MP.room=room;$('pOn').classList.remove('hide');$('pSay').classList.remove('hide');mpBadge();
  room.onPeers(ch=>{for(const p of ch.left)mpRemove(p.peer);
    for(const p of ch.peers){if(p.sameTab||p.kind!=='viewer')continue;const v=validP(p.presence&&p.presence.p);if(v)mpOther(p.peer,v);else mpRemove(p.peer);}
    for(const k of [...MP.others.keys()])if(!ch.peers.some(p=>p.peer===k))mpRemove(k);mpBadge();},()=>{});
}catch(e){}})();
function mpTick(dt){
  for(const o of MP.others.values()){const p=o.p,same=zoneOf(p.x,p.z)===zoneOf(pl.x,pl.z)&&playing;const d=Math.hypot(p.x-pl.x,p.z-pl.z);
    const vis=same&&d<170;o.c.visible=vis;if(!vis){o.el.style.display='none';if(o.gl)o.gl.visible=false;continue;}
    if(Math.hypot(p.x-o.x,p.z-o.z)>30){o.x=p.x;o.z=p.z;o.y=p.y;}
    const k=Math.min(1,dt*10);o.x+=(p.x-o.x)*k;o.z+=(p.z-o.z)*k;o.y+=(p.y-o.y)*k;let dr=p.r-o.r;dr=Math.atan2(Math.sin(dr),Math.cos(dr));o.r+=dr*k;
    o.c.g.position.set(o.x,o.y,o.z);o.c.g.rotation.y=o.r;
    if(p.a!==o.anim){o.anim=p.a;o.c.mov=p.a==='Trepar'||p.a==='Planear'?p.a:null;if(o.c.mov)o.c.play('Jump_Idle',{fade:.2});else{const once=!/^(Idle|Walking_A|Running_A|Jump_Idle|Sit_Floor_Idle|Unarmed_Idle)$/.test(p.a);o.c.play(p.a,once?{once:true,speed:POSES[p.a]?1:1.4}:{fade:.2});}}
    if(o.c.mov==='Trepar')o.c.fase=(o.c.fase||0)+Math.abs(p.y-o.y)*dt*22;
    if(o.c.mov==='Planear'&&!o.gl){o.gl=glider.clone();scene.add(o.gl);}if(o.gl){o.gl.visible=vis&&o.c.mov==='Planear';o.gl.position.set(o.x,o.y+2.05,o.z);o.gl.rotation.set(-.12,o.r,0,'YXZ');}
    o.c.lod(d);o.c.update(dt);
    const s=d<60&&project(o.x,o.y+2.3,o.z);if(s){o.el.style.display='';o.el.style.transform=`translate(${s[0]|0}px,${s[1]|0}px) translate(-50%,-100%)`;}else o.el.style.display='none';}
  if(!MP.room)return;MP.t-=dt;if(MP.t>0)return;MP.t=.1;
  if(!playing){if(MP.sent){MP.sent=false;MP.room.presence({p:null}).catch(()=>{});}return;}
  const m=activeM(),c=activeC();
  MP.room.presence({p:{n:S.name||'Jugador',f:S.fac,c:S.cls,g:S.gen,k:S.ap,lv:m?m.lvl:1,x:+pl.x.toFixed(2),z:+pl.z.toFixed(2),y:+pl.y.toFixed(2),r:+pl.face.toFixed(2),a:c?c.mov||c.curName:'Idle',s:MP.say,st:MP.sayAt,wb:wbPresence()}}).catch(()=>{});MP.sent=true;}
function mpSay(i){MP.say=i;MP.sayAt=Date.now();say3D({x:pl.x,z:pl.z,c:{g:{position:{y:pl.y}}}},SAYS[i]);$('sayBox').classList.add('hide');MP.t=0;}
$('pSay').onpointerdown=e=>{e.stopPropagation();if(!playing)return;const b=$('sayBox');b.innerHTML=SAYS.map((t,i)=>`<button class="opt" data-i="${i}">${esc(t)}</button>`).join('');b.classList.toggle('hide');
  b.querySelectorAll('button').forEach(x=>x.onpointerdown=ev=>{ev.stopPropagation();mpSay(+x.dataset.i);});};
