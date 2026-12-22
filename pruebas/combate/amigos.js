
/* =========================================================
   PRUEBA: YERBAS BUENAS CON AMIGOS (1 a 4 jugadores)
   · Un aparato calcula a los rivales (el «guía») y los demás los copian. Si el guía se va, sigue otro.
   · Cada jugador decide en su propio aparato si un golpe le dio: así esquivar siempre es justo, aunque la conexión sea lenta.
   · Todo viaja en el estado de presencia, unas 10 veces por segundo. Lo que pasa una sola vez (golpes, avisos)
     se repite numerado durante un segundo, para que no se pierda si falta un mensaje.
   Usa la sala de Claude («room») o el servidor de salas del juego, sin cambios en el servidor.
   ========================================================= */
LLAVE='pv3d-yb-amigos';mpTick=function(){};
const MAXJ=4;
const RED={on:false,sala:'',canal:null,yo:Math.random().toString(36).slice(2,8),nombre:'',cls:null,juego:0,orden:0,z:0,oculto:false,
  otros:new Map(),ev:[],n:0,t:0,q:0,caido:false,caidos:0,seq:0,idos:new Set(),golpes:[],cargas:[],dice:null};
const ANIM=['Idle','Walking_A','Running_A','Block','Hit_A','Throw','Spellcast_Raise','Spellcast_Long','Spellcast_Shoot','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Chop','1H_Melee_Attack_Stab','2H_Melee_Attack_Spin','Jump_Start','Jump_Idle','Jump_Land','Dodge_Forward','Sit_Floor_Down','Sit_Floor_Idle',...Object.keys(POSES)];
const SIGUE=new Set(['Idle','Walking_A','Running_A','Jump_Idle','Sit_Floor_Idle']);
const ROLES=Object.keys(ROL),TIPOS=['circulo','linea','cono'];
const PAPEL={guerrero:'Protege',cazador:'Ataca',hierbatero:'Cura'};
HAB.guerrero[1].d='Los rivales cercanos te atacan a ti, y tú y tus amigos reciben la mitad del daño por 5 segundos.';
HAB.hierbatero[0].d='Cura a todos los amigos que estén dentro y daña a los rivales.';
const nu=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d;
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;

/* ---------- Conexión ---------- */
const urlServidor=()=>new URLSearchParams(location.search).get('servidor')&&location.hostname==='localhost'?new URLSearchParams(location.search).get('servidor'):PV_SERVIDOR;
/* devuelve {manda(obj),deja()} o null si en esta página no se puede conectar */
async function abreSala(sala,recibe,seFue,vuelve){
  if(/^wss?:\/\//.test(urlServidor())){let ws=null,vivo=true,espera=1500,ya=false;
    const une=()=>new Promise(ok=>{ws=new WebSocket(urlServidor().replace(/\/$/,'')+'/sala/web-yb-'+sala);
      ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch{return;}
        if(m.t==='bienvenida'){for(const o of m.otros||[])recibe(o.id,o.d&&o.d.y);if(ya)vuelve();ya=true;espera=1500;ok(true);}else if(m.t==='estado')recibe(m.id,m.d&&m.d.y);else if(m.t==='chao')seFue(m.id);};
      ws.onclose=()=>{ok(false);if(!vivo)return;seFue(null);setTimeout(()=>vivo&&une(),espera);espera=Math.min(20000,espera*2);};});
    if(!await une()&&!ya){vivo=false;return null;}
    return{manda(o){if(ws.readyState===1)ws.send(JSON.stringify({t:'estado',d:{y:o}}));},deja(){vivo=false;ws.close();}};}
  let room=null;try{room=await Promise.race([window.claude?.use?.('room'),new Promise(r=>setTimeout(r,12000,null))]);}catch(e){}
  if(!room)return null;
  try{const s=await room.join('yb-'+sala);let antes=true;
    s.onPeers(c=>{for(const p of c.left)seFue(p.peer);for(const p of c.peers)if(!p.sameTab&&p.kind==='viewer')recibe(p.peer,p.presence&&p.presence.y);},()=>seFue(null));
    s.onConnection(si=>{if(si&&!antes)vuelve();antes=si;});
    return{manda(o){s.presence({y:o}).catch(()=>{});},deja(){s.leave().catch(()=>{});}};}catch(e){return null;}}

/* ---------- Quiénes están ---------- */
const reloj0=()=>performance.now()/1000;
const vigentes=()=>[...RED.otros.values()].filter(o=>reloj0()-o.visto<4);
const jugando=()=>vigentes().filter(o=>o.d.g===1&&!o.d.oc);
const cuantos=()=>Math.min(MAXJ,(RED.juego?1:0)+jugando().length);
function guia(){/* el que entró primero; si empatan, por nombre interno */let g=RED.juego===1&&!RED.oculto?{m:RED.orden,u:RED.yo,o:null}:null;
  for(const o of jugando())if(!g||o.d.m<g.m||(o.d.m===g.m&&o.d.u<g.u))g={m:o.d.m,u:o.d.u,o};return g;}
const alFinal=()=>1+Math.max(0,...jugando().map(o=>o.d.m));
JUG=()=>{const l=[];if(!RED.caido)l.push(pl);for(const o of jugando())if(!o.d.d)l.push({x:o.d.x,z:o.d.z,y:o.d.y,o});return l;};
function evento(k,...a){RED.ev.push([++RED.n,k,...a]);RED.ev[RED.ev.length-1].hasta=reloj0()+1.2;}
function lee(d){/* lo que llega de otro aparato nunca se usa sin revisar */
  if(!d||typeof d!=='object'||typeof d.u!=='string'||!HAB[d.c]&&d.c!==null)return null;
  return{u:d.u.slice(0,8),n:String(d.n||'').slice(0,12),c:d.c,g:d.g===1?1:0,m:nu(d.m,0,1e6),oc:!!d.oc,x:nu(d.x,AX-30,AX+30,AX),z:nu(d.z,-10,170,3),y:nu(d.y,0,20),r:nu(d.r,-100,100),a:ANIM[d.a]||'Idle',q:nu(d.q,0,1e9),h:nu(d.h,0,9999),H:nu(d.H,1,9999,1),d:!!d.d,l:Array.isArray(d.l)?[String(d.l[0]).slice(0,8),nu(d.l[1],0,1)]:null,
    k:d.k&&typeof d.k==='object'?d.k:null,ev:Array.isArray(d.ev)?d.ev.slice(0,60):[]};}
function recibe(id,crudo){const d=lee(crudo);if(!d||d.u===RED.yo)return;let o=RED.otros.get(id);
  if(!o){if(RED.otros.size>=12)return;o={id,d,ult:0,nuevo:true};RED.otros.set(id,o);}
  if(!o.nuevo&&d.q===o.d.q)return;/* repetido: no cuenta como señal de vida */
  o.d=d;o.visto=reloj0();
  let max=o.ult;const l=d.ev.filter(e=>Array.isArray(e)&&e[0]>o.ult).sort((a,b)=>a[0]-b[0]);
  for(const e of l){max=e[0];if(!o.nuevo||e[1]==='pt')try{oye(o,e[1],e.slice(2));}catch(err){console.error(err);}}
  o.ult=max;o.nuevo=false;
  if(d.k&&RED.juego&&ESPEJO){const g=guia();if(g&&g.o===o)copia(d.k);}}
function seFue(id){if(id===null){for(const k of [...RED.otros.keys()])seFue(k);return;}const o=RED.otros.get(id);if(!o)return;sinCuerpo(o);RED.otros.delete(id);if(o.d.g&&RED.juego)toast(`${o.d.n||'Un amigo'} salió de la partida`);}
/* al volver tras un corte: si los demás siguieron, me pongo al final y copio su partida */
function vuelve(){setTimeout(()=>{if(RED.juego&&jugando().length){RED.orden=alFinal();RED.z=-1;}},700);}
document.addEventListener('visibilitychange',()=>{if(!RED.canal)return;RED.oculto=document.hidden;if(!document.hidden&&RED.juego&&jugando().length){RED.orden=alFinal();RED.z=-1;}envia();});

function envia(){if(!RED.canal)return;const t=reloj0();RED.ev=RED.ev.filter(e=>e.hasta>t);const m=S&&S.party&&S.party[0],c=RED.juego&&m?activeC():null;
  const o={u:RED.yo,n:RED.nombre,c:RED.cls,g:RED.juego,m:RED.orden,q:++RED.q};if(RED.oculto)o.oc=1;
  if(c){const a=ANIM.indexOf(c.curName);Object.assign(o,{x:r2(pl.x),z:r2(pl.z),y:r1(pl.y),r:r2(pl.face),a:a<0?0:a,h:m.hp,H:maxHp(m)});if(RED.caido)o.d=1;if(RED.lev)o.l=[RED.lev.u,r2(RED.lev.k)];}
  if(RED.juego&&!ESPEJO)o.k={n:YB.n,z:RED.z,l:YB.libre?1:0,c:YB.can.map(c=>r2(Math.min(1,c.k))),a:YB.alarma,i:DU.intentos,t:Math.round(DU.t),f:foes.filter(f=>f.rol).map(cuenta)};
  o.ev=RED.ev.map(e=>e.slice());
  while(o.ev.length&&JSON.stringify(o).length>1950)o.ev.shift();
  RED.canal.manda(o);}
function cuenta(f){const b=(f.stun>0?1:0)|(f.abre>0?2:0)|(f.sana>0?4:0)|(f.vigia?8:0)|(f.state==='down'?16:0);const l=[f.id,ROLES.indexOf(f.rol),r1(f.x-AX),r1(f.z),r2(Math.atan2(Math.sin(f.face),Math.cos(f.face))),Math.round(f.hp),f.max,Math.max(0,ANIM.indexOf(f.c.curName)),b];if(f.alto>.05)l.push(r1(f.alto));return l;}

/* ---------- Copiar la partida del guía ---------- */
function copia(k){const n=nu(k.n,0,TR.length-1)|0,z=nu(k.z,0,1e6)|0;
  if(z!==RED.z||n!==YB.n){const re=z!==RED.z;RED.z=z;tramo(n,re);}
  if(k.l&&!YB.libre&&n<TR.length-1)abre(['','Avanza hacia los cañones.','Los cañones son nuestros. Falta el capitán.',''][n]||'');
  DU.intentos=nu(k.i,1,999,1);DU.t=nu(k.t,0,1e5);YB.alarma=nu(k.a,0,99);
  if(n===2&&Array.isArray(k.c))YB.can.forEach((c,i)=>{const v=nu(k.c[i],0,1);if(v>=1&&c.k<1)tomado(c);c.k=v;c.barra.scale.setScalar(Math.max(.01,3.6*v));});
  const vistos=new Set();
  for(const q of Array.isArray(k.f)?k.f.slice(0,24):[]){if(!Array.isArray(q))continue;const id=nu(q[0],0,1e9)|0,rol=ROLES[q[1]];if(!rol)continue;vistos.add(id);if(RED.idos.has(id))continue;
    let f=foes.find(f=>f.id===id);const x=AX+nu(q[2],-40,40),z=nu(q[3],-10,170),b=q[8]|0;
    if(!f){if(b&16)continue;f=ponBase(rol,x,z,rol==='maestro'?'yb_capitan':undefined);f.id=id;f.face=nu(q[4],-4,4);if(b&8){f.vigia={ruta:[[x-AX,z],[x-AX+2,z]],k:0,ve:0,luz:forma(conoGeo(ANCHO),matVista,x,z,0,.25)};f.vigia.luz.scale.set(VISTA,1,VISTA);f.el.querySelector('span').textContent='Centinela';}}
    f.mx=x;f.mz=z;f.mf=nu(q[4],-4,4);f.hp=nu(q[5],0,1e5);f.max=nu(q[6],1,1e5,1);f.ma=ANIM[q[7]]||'Idle';f.alto=nu(q[9],0,8);
    f.stun=b&1?Math.max(f.stun,.25):0;f.abre=b&2?.3:0;f.sana=b&4?.3:0;if(f.vigia&&!(b&8)){sinVigia(f);if(!(b&16))popNum(f.x,2.7,f.z,'¡Alto ahí!','p');}
    if(b&16&&f.state!=='down')rinde(f);}
  for(const f of [...foes])if(f.rol&&f.state!=='down'&&!vistos.has(f.id)){sinVigia(f);sueltaAviso(f);f.c.dispose();f.el.remove();foes.splice(foes.indexOf(f),1);}}
function tomado(c){c.zona.visible=false;SFX.chest();popNum(c.x,2.4,c.z,'¡Cañón tomado!','c');burst(c.x,1.5,c.z,0xffe08a,20,4,.8);}
function rinde(f){sinVigia(f);sueltaAviso(f);f.state='down';f.t=0;f.c.play('Sit_Floor_Down',{once:true});say3D(f,FOE_BYE[(rnd()*FOE_BYE.length)|0]);burst(f.x,2,f.z,0xffe28a,12,2,1,1);}
updEspejo=function(dt){for(let i=foes.length-1;i>=0;i--){const f=foes[i],c=f.c;if(!f.rol)continue;c.update(dt);
    if(f.state==='down'){f.t+=dt;if(f.t>.9&&c.curName!=='Sit_Floor_Idle'&&c.lock<=0)c.play('Sit_Floor_Idle');if(f.t>4)c.g.position.y-=dt*1.5;if(f.t>5.5){RED.idos.add(f.id);c.dispose();f.el.remove();foes.splice(i,1);}continue;}
    const k=Math.min(1,dt*11);if(f.mx!==undefined){if(Math.hypot(f.mx-f.x,f.mz-f.z)>9){f.x=f.mx;f.z=f.mz;}f.x+=(f.mx-f.x)*k;f.z+=(f.mz-f.z)*k;let g=f.mf-f.face;f.face+=Math.atan2(Math.sin(g),Math.cos(g))*k;}
    if(f.ma&&f.ma!==f.va){f.va=f.ma;f.c.play(f.ma,SIGUE.has(f.ma)?{}:{once:true,speed:1.2});}else if(c.lock<=0&&!SIGUE.has(c.curName))c.play(SIGUE.has(f.ma)?f.ma:'Idle');
    if(f.vigia){f.vigia.luz.position.set(f.x,.25,f.z);f.vigia.luz.rotation.y=f.face;}
    if(f.stun>0)f.stun-=dt;f.el.classList.toggle('stun',f.stun>0);if(f.sana>0&&rnd()<dt*8)burst(f.x,1.6,f.z,0x8af08a,2,2,.5);
    c.g.position.set(f.x,f.alto||0,f.z);c.g.rotation.y=f.face;}
  updAvisos(dt);updOndas(dt);updPeligros(dt);if(DU.activa){DU.t+=dt;camSigue(dt);}mira();};

/* ---------- Rivales: a quién persiguen, cuántos son y cuánto aguantan ---------- */
parado=()=>false;
const ponBase=pon;pon=function(rol,x,z,asp){const f=ponBase(rol,x,z,asp);f.id=++RED.seq;f.max=f.hp=Math.round(f.hp*(1+.8*(cuantos()-1)));return f;};
vidaJefe=()=>Math.round(2100*(1+1.3*(cuantos()-1)));
masRivales=n=>{const e=cuantos()-1;if(n===1)for(let i=0;i<e;i++)pon(['toro','sable','fusilero'][i],AX+[-10,10,0][i],[72,68,77][i]);if(n===2)for(let i=0;i<e;i++)pon(['sable','cura','toro'][i],AX+[-2,3,9][i],[104,111,103][i]);};
turno=f=>f.boss||foes.filter(o=>o!==f&&['tajo','toma','embiste'].includes(o.state)).length<1+cuantos();
blanco=function(f){const J=JUG();if(!J.length)return null;const es=j=>j.o?j.o.d.u:RED.yo,cls=j=>j.o?j.o.d.c:S.cls;let j=null;
  if(f.prov&&f.prov.hasta>T)j=J.find(j=>es(j)===f.prov.u);
  if(!j&&f.obj&&(f.state!=='chase'||f.objT>T))j=J.find(j=>es(j)===f.obj);
  if(!j){const p=j=>Math.hypot(j.x-f.x,j.z-f.z)*(cls(j)==='guerrero'?.55:1);j=J.reduce((a,b)=>p(b)<p(a)?b:a);f.obj=es(j);f.objT=T+(f.vigia?0:2.5);}
  if(!j.o)return null;const {x,y,z,inv}=pl;pl.x=j.x;pl.y=j.y;pl.z=j.z;pl.inv=0;return()=>{pl.x=x;pl.y=y;pl.z=z;pl.inv=inv;};};
/* los golpes no los decide el guía: cada aparato revisa si su jugador estaba en lo rojo */
pega=()=>{};
const HIERE={tajo:1,brinco:1.15,fusil:1,toma:0};
const prepBase=prepara;prepara=function(f,e,t,tipo,a,b,x=f.x,z=f.z){prepBase(f,e,t,tipo,a,b,x,z);evento('av',f.id,Object.keys(HIERE).indexOf(e),r2(t),TIPOS.indexOf(tipo),a,b,r2(x),r2(z),r2(f.face));anota(f,e,t,tipo,a,b,x,z,f.face);};
function anota(f,e,t,tipo,a,b,x,z,ang){RED.golpes.push({f,e,t,tipo,a,b,x,z,ang});}
const suelBase=sueltaAviso;sueltaAviso=function(f){const hay=RED.golpes.some(g=>g.f===f);suelBase(f);if(hay){RED.golpes=RED.golpes.filter(g=>g.f!==f);if(!ESPEJO&&f.state!=='down')evento('x',f.id);}};
const peliBase=peligro;peligro=function(tipo,x,z,ang,a,b,t,dmg,quien){peliBase(tipo,x,z,ang,a,b,t,dmg,quien);evento('pe',TIPOS.indexOf(tipo),r2(x),r2(z),r2(ang),r2(a),r2(b),r2(t),dmg,ROLES.indexOf(quien));};
const ondaBase=onda;onda=function(x,z){ondaBase(x,z);evento('on',r2(x),r2(z));};
const foeBase=foeThrow;foeThrow=function(f,d){foeBase(f,d);evento('tr',f.id,r2(pl.x),r2(pl.z));};
function golpeame(f,mult){if(RED.caido)return;DU.ultimo=f.rol;hurtPlayer(Math.round(ROL[f.rol].dmg*mult*(1+.2*(cuantos()-1))),f.x,f.z);}
function updGolpes(dt){for(let i=RED.golpes.length-1;i>=0;i--){const g=RED.golpes[i],f=g.f;g.t-=dt;if(g.t>0)continue;RED.golpes.splice(i,1);if(f.state==='down')continue;
    if(g.e==='toma'){RED.cargas.push({f,x:g.x,z:g.z,a:g.ang,t:f.boss?.72:.64,ed:0});continue;}
    const dx=pl.x-g.x,dz=pl.z-g.z,s=Math.sin(g.ang),c=Math.cos(g.ang),al=dx*s+dz*c,la=dx*c-dz*s,d=Math.hypot(dx,dz);let da=false;
    if(g.tipo==='circulo')da=d<g.a+.1;
    else if(g.tipo==='cono')da=d<g.a+.2&&Math.abs(Math.atan2(la,al))<g.b+.06;
    else{let largo=g.a;for(let k=1;k<g.a;k+=.5)if(tapa(g.x+s*k,g.z+c*k)){largo=k;break;}da=al>0&&al<largo+.3&&Math.abs(la)<.85;if(ESPEJO){tone(150,.18,'square',.06,-90);burst(g.x+s,1.3,g.z+c,0xe8e4dc,8,2.5,.7,1.6);}}
    if(ESPEJO&&g.e==='brinco'){ring(g.x,g.z,0xffb060,4.5,.5);burst(g.x,.3,g.z,0xd8c8a8,20,6,.7,1.4);}
    if(da)golpeame(f,HIERE[g.e]);}
  for(let i=RED.cargas.length-1;i>=0;i--){const g=RED.cargas[i];g.t-=dt;g.ed+=dt;g.x+=Math.sin(g.a)*20*dt;g.z+=Math.cos(g.a)*20*dt;
    if(g.t<=0||g.f.state==='down'||g.f.stun>0||(!ESPEJO&&g.ed>.12&&g.f.state!=='embiste')){RED.cargas.splice(i,1);continue;}
    if(Math.hypot(pl.x-g.x,pl.z-g.z)<1.75){RED.cargas.splice(i,1);golpeame(g.f,g.f.boss?1.3:1);}}}
/* el que copia muestra su golpe al tiro y le avisa al guía, que descuenta la vida de verdad */
aplicaDano=function(f,mult,stun,extra){if(!ESPEJO)return danoBase(f,mult,stun,extra);const h=f.hp,sorpresa=f.vigia&&h===1;f.hp=1e7;danoBase(f,mult,stun,extra);const d=Math.round(1e7-f.hp);f.hp=Math.max(1,h-d);evento('d',f.id,d,r2(stun),sorpresa?1:0);};
const alarBase=alarma;alarma=function(f){if(!ESPEJO)alarBase(f);};
const lastBase=hurtPlayer;hurtPlayer=function(...a){if(RED.caido||!DU.activa)return;lastBase(...a);};

/* ---------- Lo que se oye de los demás ---------- */
function oye(o,k,a){
  if(k==='pt'){if(!RED.juego&&RED.cls&&RED.canal&&!RED.llego)entra(a[0]);return;}
  if(!RED.juego||!o.d.g&&k!=='ll')return;const g=guia(),delGuia=ESPEJO&&g&&g.o===o,f=typeof a[0]==='number'?foes.find(f=>f.id===a[0]):null;
  if(k==='ll'){if(!RED.llego)llega();}
  else if(k==='am'){if(delGuia)amanece();}
  else if(k==='av'){if(!delGuia||!f||f.state==='down')return;const e=Object.keys(HIERE)[a[1]],tipo=TIPOS[a[3]];if(!e||!tipo)return;const t=nu(a[2],.05,3),A=nu(a[4],0,40),B=nu(a[5],0,40),x=nu(a[6],AX-30,AX+30),z=nu(a[7],-10,170),an=nu(a[8],-100,100);if(f.av)quitaAviso(f.av);f.av=aviso(tipo,x,z,an,A,B,t);anota(f,e,t,tipo,A,B,x,z,an);}
  else if(k==='x'){if(delGuia&&f)sueltaAviso(f);}
  else if(k==='pe'){if(delGuia&&TIPOS[a[0]])peliBase(TIPOS[a[0]],nu(a[1],AX-30,AX+30),nu(a[2],-10,170),nu(a[3],-100,100),nu(a[4],0,200),nu(a[5],0,40),nu(a[6],.05,4),nu(a[7],0,80),ROLES[a[8]]||'canon');}
  else if(k==='on'){if(delGuia)ondaBase(nu(a[0],AX-30,AX+30),nu(a[1],-10,170));}
  else if(k==='tr'){if(!delGuia||!f)return;const {x,z}=pl;pl.x=nu(a[1],AX-30,AX+30);pl.z=nu(a[2],-10,170);try{foeBase(f,ROL.cura.dmg);}finally{pl.x=x;pl.z=z;}}
  else if(k==='d'){if(ESPEJO||!f||f.state==='down')return;const d=nu(a[1],0,3000),st=nu(a[2],0,4);
    if(f.sana>0){f.sana=0;f.tSana=5;f.stun=Math.max(f.stun,.9);sueltaAviso(f);}if(a[3]&&f.vigia)f.hp=1;if(st&&!f.boss)sueltaAviso(f);if(st)f.stun=Math.max(f.stun,f.boss?st*.3:st);
    f.hp=Math.max(0,f.hp-d);if(!f.boss&&f.c.lock<=0)f.c.play('Hit_A',{once:true,speed:1.4});
    if(f.hp<=0)foeDown(f);else if(f.vigia)alarma(f);}
  else if(k==='at')atacaAmigo(o,nu(a[0],-100,100));
  else if(k==='hb')habAmigo(o,a[0]===2?2:1,nu(a[1],AX-30,AX+30),nu(a[2],-10,170),nu(a[3],-100,100),nu(a[4],0,20));
  else if(k==='lv'){if(a[0]===RED.yo&&RED.caido)levanta(o.d.n);}
  else if(k==='fr'){o.dice={t:SAYS[a[0]]||'',hasta:T+4};tone(980,.06,'triangle',.03);}}
/* ---------- Habilidades en grupo ---------- */
function grito(u,x,z,nombre){if(!ESPEJO)for(const f of foes)if(f.state!=='down'&&!f.vigia&&Math.hypot(f.x-x,f.z-z)<(f.boss?16:10))f.prov={u,hasta:T+5};
  ring(x,z,0x8ab8ff,9,.7);if(Math.hypot(pl.x-x,pl.z-z)<9){pl.buffDef=5;ring(pl.x,pl.z,0x8ab8ff,1.6,.6);if(nombre)toast(`${nombre} te protege por 5 segundos`);}}
const lanzaBase=lanza;lanza=function(s,ang,dist){if(!lista(s)||RED.caido)return;const x=pl.x,z=pl.z,h=hab(s);lanzaBase(s,ang,dist);evento('hb',s==='s1'?1:2,r2(x),r2(z),r2(ang),r2(Math.min(h.alcance||20,dist||0)));if(S.cls==='guerrero'&&s==='s2')grito(RED.yo,x,z,'');};
const ataqBase=attack;attack=function(){if(RED.caido)return;pl.comboT=Math.min(pl.comboT,1.05);const antes=pl.comboT;ataqBase();if(pl.comboT!==antes&&S.cls!=='guerrero')evento('at',r2(pl.face));};
function animaAmigo(o){if(o.c)o.anim='';}
function atacaAmigo(o,ang){if(!o.c)return;animaAmigo(o);const x=o.x,z=o.z,dx=Math.sin(ang),dz=Math.cos(ang);setTimeout(()=>{if(o.d.c==='cazador')flechazo(x,z,dx,dz,16);else if(o.d.c==='hierbatero')for(let i=1;i<9;i++)burst(x+dx*i*1.6,1.3,z+dz*i*1.6,0xffd66a,1,.6,.35,.8);},120);}
function habAmigo(o,s,x,z,ang,dist){animaAmigo(o);const dx=Math.sin(ang),dz=Math.cos(ang),X=x+dx*dist,Z=z+dz*dist,cls=o.d.c;SFX.skill();
  if(cls==='guerrero'){if(s===2)grito(o.d.u,x,z,o.d.n||'Un amigo');}
  else if(cls==='cazador'){if(s===1)flechazo(x,z,dx,dz,20);else for(let i=0;i<6;i++)setTimeout(()=>{lluvia('arco',X,Z,3.4,4);ring(X,Z,0xffe08a,4,.35);},60+i*260);}
  else if(s===1){ring(X,Z,0x8af08a,3.6,4);const v=DU.vez;for(let i=0;i<5;i++)setTimeout(()=>{if(DU.vez!==v)return;burst(X,.4,Z,0x8af08a,8,3.5,.6);const m=S.party[0];if(!RED.caido&&m.hp>0&&Math.hypot(pl.x-X,pl.z-Z)<3.6){const c=Math.round(maxHp(m)*.08);m.hp=Math.min(maxHp(m),m.hp+c);popNum(pl.x,pl.y+2.2,pl.z,'+'+c,'h');SFX.heal();refreshParty();}},200+i*750);}
  else for(let i=1;i<=10;i++)burst(x+dx*i*1.4,.4,z+dz*i*1.4,0x6ae06a,4,2,.7);}

/* ---------- Caer y levantar ---------- */
allDown=function(){if(RED.caido||!DU.activa)return;RED.caido=true;RED.lev=null;const c=activeC();c.lock=0;c.play('Sit_Floor_Down',{once:true,lock:.9});for(const k in keys)keys[k]=false;APU.hab=null;
  if(jugando().some(o=>!o.d.d))letrero('Caíste. Un amigo te levanta si se queda a tu lado.');envia();};
function levanta(quien){const m=S.party[0];RED.caido=false;m.hp=Math.round(maxHp(m)*.5);pl.inv=2;activeC().lock=0;SFX.heal();ring(pl.x,pl.z,0x8af08a,3,.7);toast(quien?`${quien} te levantó`:'¡De pie!');letrero();refreshParty();}
const updPl=updPlayer;updPlayer=function(dt){if(!RED.caido)return updPl(dt);const c=activeC();if(c.lock<=0)c.play('Sit_Floor_Idle');c.g.position.set(pl.x,pl.y=Math.max(0,pl.y-6*dt),pl.z);};
const salBase=jump;jump=function(){if(!RED.caido)salBase();};
const esqBase=dodge;dodge=function(){if(!RED.caido)esqBase();};
function socorre(dt){RED.lev=null;if(RED.caido||!DU.activa||S.party[0].hp<=0)return;const o=jugando().filter(o=>o.d.d&&Math.hypot(o.d.x-pl.x,o.d.z-pl.z)<2.6)[0];
  if(!o){RED.levK=0;return;}if(RED.levU!==o.d.u){RED.levU=o.d.u;RED.levK=0;}if(o.listo>T)return;RED.levK=(RED.levK||0)+dt/(S.cls==='hierbatero'?1.3:2.8);RED.lev={u:o.d.u,k:Math.min(1,RED.levK)};
  if(RED.levK>=1){evento('lv',o.d.u);o.listo=T+2;RED.levK=0;RED.lev=null;SFX.heal();}}

/* ---------- Los amigos en pantalla ---------- */
const matAyuda=matAviso(0x4af07a,.35);
function sinCuerpo(o){if(o.c){o.c.dispose();o.c=null;}if(o.el){o.el.remove();o.el=null;}if(o.aro){scene.remove(o.aro);o.aro=null;}}
function updAmigos(dt){for(const o of RED.otros.values()){const d=o.d,ve=RED.juego&&d.g===1&&reloj0()-o.visto<4;
    if(!ve){sinCuerpo(o);continue;}
    if(!o.c||o.cc!==d.c){sinCuerpo(o);o.cc=d.c;o.c=new Char(heroLook('patriotas',d.c,'m'));o.x=d.x;o.z=d.z;o.y=d.y;o.r=d.r;o.anim='';o.el=document.createElement('div');o.el.className='lbl ami';o.el.innerHTML='<span class="mk"></span><b></b><i><u></u></i>';$('labels').append(o.el);o.aro=forma(geoCirc,matAyuda,o.x,o.z,0,.25);o.aro.visible=false;if(playing)toast(`${d.n||'Un amigo'} se unió`);}
    if(Math.hypot(d.x-o.x,d.z-o.z)>12){o.x=d.x;o.z=d.z;}const k=Math.min(1,dt*11);o.x+=(d.x-o.x)*k;o.z+=(d.z-o.z)*k;o.y+=(d.y-o.y)*k;const dr=d.r-o.r;o.r+=Math.atan2(Math.sin(dr),Math.cos(dr))*k;
    o.c.g.position.set(o.x,o.y,o.z);o.c.g.rotation.y=o.r;if(d.a!==o.anim){o.anim=d.a;o.c.play(d.a,SIGUE.has(d.a)?{}:{once:true,speed:1.4});}o.c.update(dt);
    const lev=d.d?(RED.lev&&RED.lev.u===d.u?RED.lev.k:(jugando().find(p=>p.d.l&&p.d.l[0]===d.u)?.d.l[1]||0)):0;o.aro.visible=d.d;if(d.d){o.aro.position.set(o.x,.25,o.z);o.aro.scale.setScalar(Math.max(.15,2.6*(lev||1)));}
    const s=project(o.x,o.y+(d.d?1.7:2.3),o.z);if(s){o.el.style.display='';o.el.style.transform=`translate(${s[0]|0}px,${s[1]|0}px) translate(-50%,-100%)`;o.el.querySelector('.mk').textContent=d.d?(lev?'Levantando…':'¡Ayuda!'):o.dice&&o.dice.hasta>T?o.dice.t:'';o.el.querySelector('b').textContent=d.n||PAPEL[d.c];o.el.querySelector('u').style.width=Math.min(100,d.h/d.H*100)+'%';o.el.classList.toggle('caido',d.d);}else o.el.style.display='none';}}
{const st=document.createElement('style');st.textContent=`
.lbl.ami{text-align:center;color:#bfe0ff}.lbl.ami .mk{display:block;color:#ffe58a;font-weight:700}.lbl.ami b{display:block;font-size:13px}.lbl.ami i{display:block;width:54px;height:6px;margin:2px auto 0;border-radius:4px;background:#0008;overflow:hidden}.lbl.ami u{display:block;height:100%;background:#4ade6a}.lbl.ami.caido{color:#ff9a8a}
#duP{position:absolute;left:14px;top:96px;display:flex;flex-direction:column;gap:5px;font:600 13px system-ui;color:#fff;text-shadow:0 1px 3px #000}#duP div{width:128px}#duP i{display:block;height:7px;margin-top:2px;border-radius:4px;background:#0008;overflow:hidden}#duP u{display:block;height:100%;background:#4ade6a}#duP .ko{color:#ff9a8a}
#duS{position:absolute;left:50%;bottom:22%;transform:translateX(-50%);width:min(560px,74vw);padding:9px 16px;border-radius:14px;background:#0b1430cc;color:#fff;font:16px/1.35 system-ui;text-align:center;pointer-events:none}#duS b{display:block;color:#ffe58a;font:700 14px Georgia,serif}
#duF{pointer-events:auto;position:absolute;right:14px;top:58px;padding:7px 12px;border-radius:16px;background:#3b6fe0;border:2px solid #ffffffb0;color:#fff;font:700 13px system-ui;cursor:pointer}#duFs{position:absolute;right:14px;top:96px;display:grid;gap:5px;pointer-events:auto;z-index:5}#duFs button{padding:8px 12px;border-radius:12px;border:0;background:#eef4ff;color:#16307a;font:600 14px system-ui;cursor:pointer}
#duM label{display:block;text-align:left;font-size:14px;font-weight:600}#duM input{display:block;box-sizing:border-box;width:100%;margin-top:4px;padding:10px 12px;border-radius:12px;border:2px solid #ffffff80;background:#fff;color:#16307a;font:600 17px system-ui}#duM .fila{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 auto 12px;max-width:520px}
#duM .ir{border:0;border-radius:18px;padding:12px 28px;background:#ffd25a;color:#2a2050;font:700 18px system-ui;cursor:pointer;box-shadow:0 4px 0 #b98a1c}#duM .ir:disabled{opacity:.5;box-shadow:none;cursor:default}#duM .cs .sel{border-color:#ffd25a;background:#ffffff40}#duM .cs em{font:700 12px system-ui;color:#ffe58a}#duM .es{font-size:14px;margin:8px 0}
@media(max-height:480px){#duS{top:10px;bottom:auto;width:360px;padding:7px 12px;font-size:14px}}
`;document.head.append(st);for(const id of ['duP','duS','duF','duFs']){const d=document.createElement(id==='duF'?'button':'div');d.id=id;$('hud').append(d);}$('duS').classList.add('hide');$('duFs').classList.add('hide');$('duF').textContent='Avisar';}
/* frases fijas: no hay chat libre */
$('duF').onpointerdown=e=>{e.stopPropagation();e.preventDefault();$('duFs').classList.toggle('hide');};
[1,2,3,5].forEach(i=>{const b=document.createElement('button');b.textContent=SAYS[i];b.onpointerdown=e=>{e.stopPropagation();e.preventDefault();$('duFs').classList.add('hide');evento('fr',i);say3D({x:pl.x,z:pl.z,c:{g:{position:{y:pl.y}}}},SAYS[i]);};$('duFs').append(b);});
let grupoT=0;function pintaGrupo(){const el=$('duP'),l=jugando();while(el.children.length>l.length)el.lastChild.remove();while(el.children.length<l.length){const d=document.createElement('div');d.innerHTML='<span></span><i><u></u></i>';el.append(d);}
  l.forEach((o,i)=>{const d=el.children[i];d.classList.toggle('ko',o.d.d);d.firstChild.textContent=(o.d.n||'Amigo')+(o.d.d?' · en el suelo':' · '+PAPEL[o.d.c]);d.querySelector('u').style.width=Math.min(100,o.d.h/o.d.H*100)+'%';});}
/* los diálogos no detienen la partida: pasan como subtítulos */
let SUB=null;charla=function(id,name,role,l,cb){SUB={name,l:[...l],t:0,cb};};
function updSub(dt){if(!SUB)return;SUB.t-=dt;if(SUB.t>0)return;const el=$('duS');if(!SUB.l.length){const f=SUB.cb;SUB=null;el.classList.add('hide');f&&f();return;}
  const t=SUB.l.shift();SUB.t=1.6+t.length*.038;el.innerHTML='<b></b><span></span>';el.firstChild.textContent=SUB.name;el.lastChild.textContent=t;el.classList.remove('hide');}

/* ---------- La partida ---------- */
const tramoBase=tramo;tramo=function(n,re){if(re&&!ESPEJO)RED.z++;RED.golpes=[];RED.cargas=[];RED.caidos=0;const cayo=RED.caido;RED.caido=false;if(S.party[0]&&activeC()&&cayo)activeC().lock=0;
  if(SUB&&n>0){SUB=null;$('duS').classList.add('hide');}
  tramoBase(n,re);if(re){const i=[RED.yo,...jugando().map(o=>o.d.u)].sort().indexOf(RED.yo);pl.x=AX+[0,1.8,-1.8,3.4][i%4];}};
const amaBase=amanece;amanece=function(){if(!ESPEJO)evento('am');amaBase();/* al terminar los subtítulos, el guía parte la huida */};
{const cb=charla;charla=function(id,name,role,l,f){cb(id,name,role,l,f&&(()=>{if(!ESPEJO)f();}));};}
let llegaT=0;llegaron=dt=>{if(ESPEJO)return false;const J=JUG();if(!J.length)return false;const n=J.filter(p=>p.z<11).length;if(!n){llegaT=0;return false;}llegaT+=dt;return n===J.length&&llegaT>.4||llegaT>15;};
const lleBase=llega;llega=function(){if(RED.llego)return;RED.llego=true;evento('ll');RED.juego=0;ESPEJO=false;RED.caido=false;S.party[0].hp=Math.max(1,S.party[0].hp);SUB=null;$('duS').classList.add('hide');envia();lleBase();};
function redTick(dt){updAmigos(dt);if(RED.juego&&playing){
    const g=guia(),soy=!g||!g.o;
    if(soy&&ESPEJO){ESPEJO=false;RED.seq=Math.max(RED.seq,...foes.map(f=>f.id||0));if(RED.z<0)RED.z=0;for(const f of foes)if(f.state!=='down'){f.state=f.vigia?'ronda':'chase';f.t=1;f.alto=0;f.obj=null;if(f.boss)f.descarga=descarga;}}
    else if(!soy&&!ESPEJO){ESPEJO=true;for(const f of foes){f.mx=f.x;f.mz=f.z;f.mf=f.face;}if(g.o.d.k)copia(g.o.d.k);}
    if(DU.activa)updGolpes(dt);updSub(dt);socorre(dt);
    /* si caen todos, el guía reinicia esta parte para el grupo */
    const J=JUG();if(!J.length){RED.caidos+=dt;if(RED.caidos>.8&&!RED.aviso){RED.aviso=true;flashBanner('¡Casi!','Vuelven a intentarlo en un momento');letrero(CONSEJO_YB[DU.ultimo]||CONSEJO_YB.sable);}if(!ESPEJO&&RED.caidos>4.5){DU.intentos++;tramo(YB.n,true);}}else{RED.caidos=0;RED.aviso=false;}
    grupoT-=dt;if(grupoT<=0){grupoT=.2;pintaGrupo();}}}
const upF=updFoes;updFoes=function(dt){upF(dt);redTick(dt);};
/* el envío va por reloj propio: así también se avisa desde la sala de espera */
setInterval(()=>{if(RED.canal&&!RED.manual){envia();if(!RED.juego)pintaSala();}},100);
openMenu=function(){if(!playing||paused||!RED.juego)return;paused=true;for(const k in keys)keys[k]=false;if(document.pointerLockElement)document.exitPointerLock();info('Menú',`Sala ${RED.sala} · ${YB.n+1} de 5`,`<p>La partida sigue mientras lees esto.</p><p>${HAB[S.cls].map(h=>`<b>${esc(h.n)}:</b> ${esc(h.d)}`).join('<br>')}</p><p><button type="button" class="opt" id="duC">Salir de la partida</button></p>`,()=>captura());$('duC').onclick=()=>{$('info').classList.add('hide');paused=false;menuYB();};};

/* ---------- Entrada: código, papel y partir ---------- */
const PALABRAS=['copihue','condor','pudu','huemul','boldo','canelo','peumo','zorro','litre','quillay'];
const codigoNuevo=()=>PALABRAS[Math.random()*PALABRAS.length|0]+'-'+(10+Math.random()*90|0);
const recuerda=()=>{try{return JSON.parse(localStorage.getItem('pv3d-yb-sala')||'{}');}catch(e){return{};}};
menuYB=function(){playing=false;paused=false;DU.activa=false;DU.vez=(DU.vez||0)+1;SUB=null;$('duS').classList.add('hide');RED.juego=0;RED.caido=false;RED.llego=false;ESPEJO=false;for(const f of foes)sinVigia(f);limpia();for(const o of RED.otros.values())sinCuerpo(o);$('hud').classList.add('hide');$('title').classList.add('hide');
  const m=$('duM');m.classList.remove('hide');m.style.background='linear-gradient(#0b1430,#26406e 70%,#1c3322)';if(!RET)RET=portraits(Object.fromEntries(Object.keys(PAPEL).map(k=>[k,heroLook('patriotas',k,'m')])));
  if(RED.canal){envia();salaEspera();}else puerta();};
function puerta(msg){const r=recuerda(),q=limpiaSala(new URLSearchParams(location.search).get('sala')||'').slice(0,20),m=$('duM');
  m.innerHTML=`<div class="box"><h1>Yerbas Buenas con amigos</h1><p>De 2 a 4 jugadores, cada uno en su aparato. Todos escriben el <b>mismo código</b> para encontrarse.</p><div class="fila"><label>Código de la sala<input id="amC" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false"></label><label>Tu apodo<input id="amN" maxlength="12" autocomplete="off" placeholder="No uses tu nombre real"></label></div><button type="button" class="ir" id="amE">Entrar a la sala</button><p class="es" id="amS"></p></div>`;
  $('amC').value=q||r.sala||codigoNuevo();$('amN').value=r.n||'';$('amS').textContent=msg||'';
  for(const i of ['amC','amN'])$(i).addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('amE').click();});
  $('amE').onclick=async()=>{const sala=limpiaSala($('amC').value).slice(0,20)||codigoNuevo(),b=$('amE');RED.nombre=$('amN').value.trim().slice(0,12);b.disabled=true;$('amS').textContent='Conectando…';try{localStorage.setItem('pv3d-yb-sala',JSON.stringify({sala,n:RED.nombre}));}catch(e){}
    RED.otros.clear();const c=await abreSala(sala,recibe,seFue,vuelve);if(!c){puerta('No se pudo conectar. Revisa internet y prueba de nuevo.');return;}RED.canal=c;RED.sala=sala;salaEspera();};}
function salaEspera(){const m=$('duM'),sg=guardado();m.innerHTML=`<div class="box"><h1>Sala ${esc(RED.sala)}</h1><p id="amQ"></p><div class="cs">${Object.keys(PAPEL).map(k=>`<button type="button" data-c="${k}"><img src="${RET[k]||''}" alt=""><b>${PAPEL[k]} · ${esc(CLASSES[k].n.patriotas[0])}</b><em></em><span>${HAB[k].map(h=>`<b style="font:700 13px system-ui">${esc(h.n)}.</b> ${esc(h.d)}`).join('<br>')}</span></button>`).join('')}</div><p class="es"></p><button type="button" class="ir" id="amP" disabled>¡Partir!</button> ${sg?`<button type="button" class="opt" id="amG">Seguir en la parte ${sg.n+1}</button>`:''} <button type="button" class="opt" id="amX">Cambiar de sala</button></div>`;
  m.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{RED.cls=b.dataset.c;tone(659,.12);pintaSala();});
  const va=n=>{if(!RED.cls)return;const hay=jugando();if(hay.length){entra(0);return;}evento('pt',n);entra(n);};
  $('amP').onclick=()=>va(0);if(sg)$('amG').onclick=()=>va(sg.n);
  $('amX').onclick=()=>{RED.canal.deja();RED.canal=null;seFue(null);puerta();};pintaSala();}
function pintaSala(){const q=$('amQ');if(!q)return;const v=vigentes().slice(0,MAXJ-1),hay=jugando();q.textContent=v.length?`Están aquí: tú, ${v.map(o=>o.d.n||'un amigo').join(', ')}.`:'Aún no llega nadie más. Comparte el código, o parte y tus amigos se unen después.';
  $('duM').querySelectorAll('[data-c]').forEach(b=>{b.classList.toggle('sel',RED.cls===b.dataset.c);const l=v.filter(o=>o.d.c===b.dataset.c).map(o=>o.d.n||'un amigo');if(RED.cls===b.dataset.c)l.unshift('tú');b.querySelector('em').textContent=l.join(', ');});
  const lleno=hay.length>=MAXJ,p=$('amP');p.disabled=!RED.cls||lleno;p.textContent=lleno?'Sala llena':hay.length?'Unirse a la partida':'¡Partir!';$('amG')&&($('amG').disabled=!RED.cls||hay.length>0);
  $('duM').querySelector('.es').textContent=RED.cls?'':'Elige tu papel. Conviene que sean distintos.';}
function entra(n){if(jugando().length>=MAXJ)return;$('duM').classList.add('hide');RED.llego=false;RED.idos.clear();RED.golpes=[];RED.cargas=[];RED.orden=alFinal();const g=jugando().length>0;ESPEJO=g;RED.juego=1;RED.z=g?-1:RED.z;n=clamp(n|0,0,TR.length-1);
  if(g){const k=guia().o?.d.k;n=k?clamp(k.n|0,0,TR.length-1):n;}
  empieza(RED.cls,n>0?{n,t:0,intentos:1,alarma:0}:null);if(ESPEJO){const o=guia().o;if(o&&o.d.k){RED.z=-1;copia(o.d.k);}}envia();}
if(window.__du)Object.assign(window.__du,{RED,PV:{guia,jugando,JUG,envia,entra},lanza:(...a)=>lanza(...a),tramo:(...a)=>tramo(...a),dodge:()=>dodge()});
if(window.__du)Object.defineProperty(window.__du,'ESP',{get:()=>ESPEJO});
