
/* =========================================================
   COMBATE CON HABILIDAD (prueba, no es parte del juego publicado)
   · los ataques van hacia donde apuntas, sin perseguir al rival;
   · cada rival tiene un papel y avisa en el suelo antes de golpear.
   Lo comparten las pruebas de esta carpeta: duelo.js y yerbas.js.
   Las funciones del juego se reemplazan por asignación, sin tocar web/.
   ========================================================= */
let ARENA={x0:-17,x1:17,z0:-18,z1:14,obst:[[0,0,4.5]]};  /* límites de la pelea y obstáculos redondos que los rivales rodean */
const DU={ronda:0,intentos:1,t:0,activa:false,cls:'guerrero',ultimo:''};

/* ---------- Lo que esta prueba no usa ---------- */
save=function(){};drawMini=function(){};updPrompt=function(){};interact=function(){};toggleMap=function(){};openTree=function(){};
questTarget=function(){return null;};regionOf=function(){return null;};refreshQuest=function(){refreshParty();};gainXP=function(){};
$('portada')?.remove();
const toastBase=toast;toast=function(t){if(!/fuera de combate/.test(t))toastBase(t);};
{const st=document.createElement('style');st.textContent=`
#mini,#mZoom,#place,#quest,#party,#prompt,#bTalk,#bJump .kk,#pReales,#pFichas,#pMap,#pHelp,#pOn,#pSay,#modo,.eqg,.xpbar,.ajt:has([data-d]){display:none!important}
#duR{position:absolute;left:14px;top:14px;font:700 17px Georgia,serif;color:#fff4b8;text-shadow:0 2px 6px #000}#duR small{display:block;font:13px system-ui;color:#fff;margin-top:2px;max-width:230px}
#duM{position:fixed;inset:0;z-index:52;display:flex;align-items:center;justify-content:center;padding:14px;background:#0b1020a0;overflow:auto}
#duM .box{width:min(820px,100%);background:linear-gradient(180deg,#3058c0,#2340a0);border:4px solid #ffd25a;border-radius:24px;padding:18px 22px;text-align:center}
#duM h1{margin:0;font:700 clamp(24px,4vw,36px) Georgia,serif;color:#ffe58a}#duM p{margin:6px 0 12px;font-size:15px;line-height:1.4}
#duM .cs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
#duM .cs button{all:unset;cursor:pointer;box-sizing:border-box;padding:12px 10px;border-radius:16px;background:#ffffff1c;border:3px solid #ffffff50;display:flex;flex-direction:column;gap:4px;align-items:center}
#duM .cs button:hover,#duM .cs button:focus-visible{border-color:#ffd25a;background:#ffffff30}#duM .cs img{width:76px;height:76px}#duM .cs b{font:700 19px Georgia,serif}#duM .cs span{font-size:13px;line-height:1.3}
.ab,.sq{touch-action:none}.sq.apunta,.ab.apunta{outline:4px solid #ffe58a}
.duA{position:fixed;z-index:40;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;border:3px solid #ffe58acc;background:#ffe58a1c;pointer-events:none}.duA i{position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px 0 0 -21px;border-radius:50%;background:#ffe58acc}
.touch .sq .kk{display:none}.touch #bossbar{width:36vw}#duM .cs img{border-radius:50%;background:#9fc4ff}.touch #sbar{left:auto;right:18px;bottom:182px;transform:none}.touch #sbar .sq{width:64px;height:64px;border-radius:50%!important}
@media (max-height:520px){#duM .box{padding:10px 16px}#duM p{margin:3px 0 8px;font-size:13px}#duM .cs img{width:54px;height:54px}#duM .cs b{font-size:16px}#duM .cs button{padding:7px 8px}}
#banner{top:12%}#banner b{font-size:clamp(20px,3vw,34px)}#info .box{overflow-x:hidden}#info button.ok{box-shadow:none!important;box-sizing:border-box;text-align:center}
@media (max-aspect-ratio:3/4){.touch #bossbar{top:92px;width:80vw}#duM .cs{grid-template-columns:1fr}#duM .cs button{display:grid;grid-template-columns:64px 1fr;text-align:left;gap:0 12px}#duM .cs img{width:60px;height:60px;grid-row:span 2}#bottom{left:62%}}
`;document.head.append(st);}
if(isTouch)document.body.classList.add('touch');
{const d=document.createElement('div');d.id='duR';$('hud').append(d);const m=document.createElement('div');m.id='duM';m.className='hide';document.body.append(m);}

/* ---------- Apariencia de los rivales ---------- */
const cara_=(p,...a)=>caraL([0xf0c09c,0xe4ae84,0xd69a6c][p],0x4a2a16,...a),corto_=c=>({estilo:'corto',color:c}),ROJO_=0xc22f3a,AMA_=0xf0c04a;
/* el jugador, con el mismo aspecto liso del juego */
const ROPA_={guerrero:'casaca',cazador:'cuero',hierbatero:'poncho'},heroe=k=>elegible(heroLook('patriotas',k,'m'),'patriotas',k,'m',ROPA_[k]);
Object.assign(LOOK,{
  du_sable:vecinoL({weapon:'sword',h:1.76},{c:0xb58a2e,c2:0x6a4a1c,cara:cara_(1,2,3,4,1,2,1),pelo:0x33261e,gorro:{gorro:'panuelo',c:0xc9962e,c2:0x6a4a1c}}),
  du_escudo:vecinoL({weapon:'sword',shield:'Rectangle_Shield',h:1.9},{c:0x4a5a7a,c2:0xc8d0e0,ancho:1.16,cara:cara_(0,3,0,1,2,2,0,'barba'),pelo:0x2a2020,bota:1}),
  du_toro:vecinoL({weapon:'lance',h:2},{c:0xa8481e,c2:0x5a2a1e,poncho:0xe8c890,ancho:1.16,cara:cara_(2,3,0,1,2,1,0,'bigote'),pelo:0x2a2020,gorro:{gorro:'bonete',c:0x8a3626,c2:0xe8c890}}),
  du_cura:vecinoL({weapon:'stick',h:1.76},{c:0x2f8a4a,c2:0xe8dcc0,delantal:0xd8e4c0,edad:'viejo',cara:cara_(0,1,4,2,2,1,4),pelo:0xb8b2aa}),
  du_fusilero:soldadoL({fusil:1,h:1.76},{c:ROJO_,vivos:AMA_,solapa:0x2b4690,cara:cara_(1,1,0,1,0,2),pelo:corto_(0x2a2020),gorro:{gorro:'chaco',c:0x2a2a34,c2:ORO,esc:ESC.realistas,pluma:AMA_}}),
  du_maestro:{...lisos().N.maestro,h:2.7,cal:.8}
});
/* vida, velocidad, daño y tiempo de aviso de cada papel */
const ROL={
  sable:{n:'Aprendiz',hp:220,v:3.8,dmg:42,aviso:.62},
  escudo:{n:'Escudero',hp:310,v:3.1,dmg:46,aviso:.7},
  toro:{n:'Arriero',hp:310,v:3.3,dmg:78,aviso:.8},
  fusilero:{n:'Fusilero',hp:170,v:3.6,dmg:48,aviso:1},
  cura:{n:'Curandero',hp:230,v:4,dmg:26,aviso:.6},
  maestro:{n:'El maestro de armas',hp:1900,v:4.1,dmg:58,aviso:.62}
};
/* al irse un personaje se libera también su esqueleto: si no, cada rival deja memoria ocupada */
const bota=Char.prototype.dispose;Char.prototype.dispose=function(){bota.call(this);this.root.traverse(o=>{if(o.skeleton)o.skeleton.dispose();});};
/* ---------- Avisos en el suelo ---------- */
/* Rojo = va a golpear ahí. Se llena mientras queda tiempo. Amarillo = lo que apuntas tú. */
const AV=[];
const matAviso=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
const matBase=matAviso(0xff2a1a,.4),matLleno=matAviso(0xe80c00,.6),matApunta=matAviso(0xffe04a,.4),matOnda=matAviso(0xff6a1a,.8),matSana=matAviso(0x4af07a,.7);
const geoCirc=new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2);
const geoLinea=new THREE.PlaneGeometry(1,1).translate(0,.5,0).rotateX(Math.PI/2);  /* ancho 1, largo 1 hacia +z */
const geoCono=new Map();
function conoGeo(a){const k=a.toFixed(2);if(!geoCono.has(k))geoCono.set(k,new THREE.CircleGeometry(1,24,Math.PI/2-a,a*2).rotateX(Math.PI/2));return geoCono.get(k);}
function forma(g,mat,x,z,ang,y=.26){const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);m.rotation.y=ang;m.userData.noWarm=true;m.renderOrder=2;scene.add(m);return m;}
function aviso(tipo,x,z,ang,a,b,t){const g=tipo==='circulo'?geoCirc:tipo==='linea'?geoLinea:conoGeo(b);
  const sx=tipo==='linea'?b:a,sz=a;const m=forma(g,matBase,x,z,ang),n=forma(g,matLleno,x,z,ang,.28);m.scale.set(sx,1,sz);
  const v={m,n,sx,sz,linea:tipo==='linea',t:0,T:t};n.scale.set(v.linea?sx:.01,1,.01);AV.push(v);return v;}
function quitaAviso(v){const i=AV.indexOf(v);if(i>=0)AV.splice(i,1);if(v){scene.remove(v.m);scene.remove(v.n);}}
function updAvisos(dt){for(let i=AV.length-1;i>=0;i--){const v=AV[i];v.t+=dt;const k=Math.min(1,v.t/v.T);v.n.scale.set(v.linea?v.sx:Math.max(.01,v.sx*k),1,Math.max(.01,v.sz*k));if(v.t>v.T+.05)quitaAviso(v);}}

/* ---------- Arena ---------- */
const dentro=(x,z,r=.5)=>x>ARENA.x0+r&&x<ARENA.x1-r&&z>ARENA.z0+r&&z<ARENA.z1-r;
const tryMoveBase=tryMove;
tryMove=function(dx,dz,r){const muro=tryMoveBase(dx,dz,r);pl.x=clamp(pl.x,ARENA.x0+.6,ARENA.x1-.6);pl.z=clamp(pl.z,ARENA.z0+.6,ARENA.z1-.6);return muro;};
/* ---------- Apuntar ---------- */
/* PC: se apunta hacia donde mira la cámara. Celular: se arrastra el botón; un toque corto apunta al más cercano. */
const APU={hab:null,ang:0,dist:6,tactil:false,cancela:false,m:null};
const camAng=()=>camS.yaw+Math.PI;
const distPC=()=>clamp(1.45/Math.tan(Math.max(.1,camS.pitch)),2,13);
const HAB={
  guerrero:[{ic:'➹',n:'Carga',cd:6,tipo:'linea',largo:6.4,ancho:2.4,d:'Embiste en línea recta y rompe escudos.'},{ic:'✦',n:'Grito de batalla',tipo:'propio',radio:6,d:'Golpea fuerte a todos los que te rodean.'}],
  cazador:[{ic:'➶',n:'Tiro perforante',cd:6,tipo:'linea',largo:20,ancho:1.5,d:'Atraviesa a todos en línea y rompe escudos.'},{ic:'✦',n:'Lluvia de flechas',tipo:'zona',radio:4,alcance:13,d:'Cae donde apuntas y el escudo no la para.'}],
  hierbatero:[{ic:'✚',n:'Jardín de hierbas',cd:9,tipo:'zona',radio:3.6,alcance:9,d:'Te cura si estás dentro y daña a los rivales.'},{ic:'✦',n:'Raíces',tipo:'linea',largo:14,ancho:3,d:'Amarra a todos los que alcanza y rompe escudos.'}]
};
const hab=s=>HAB[S.cls][s==='s1'?0:1];
const lista=s=>{const m=activeM();return !paused&&DU.activa&&m.hp>0&&pl.ground&&(s==='s1'?m.cd<=0:m.energy>=100);};
function haciaCercano(r=22){const f=nearestFoe(r);return f?{ang:Math.atan2(f.x-pl.x,f.z-pl.z),dist:Math.hypot(f.x-pl.x,f.z-pl.z)}:{ang:pl.face,dist:6};}
function mira(){/* dibuja lo que se está apuntando */
  if(APU.m){scene.remove(APU.m);APU.m=null;}
  if(paused||!DU.activa)return;
  if(!APU.hab){if(!isTouch){APU.m=forma(geoLinea,matApunta,pl.x+Math.sin(camAng())*1.2,pl.z+Math.cos(camAng())*1.2,camAng());APU.m.scale.set(.16,1,S.cls==='guerrero'?2:7);}return;}
  if(!APU.tactil){APU.ang=camAng();APU.dist=distPC();}
  if(APU.cancela)return;const h=hab(APU.hab);
  if(h.tipo==='linea'){APU.m=forma(geoLinea,matApunta,pl.x,pl.z,APU.ang,.3);APU.m.scale.set(h.ancho,1,h.largo);}
  else{const d=h.tipo==='propio'?0:Math.min(h.alcance,APU.dist);APU.m=forma(geoCirc,matApunta,pl.x+Math.sin(APU.ang)*d,pl.z+Math.cos(APU.ang)*d,0,.3);APU.m.scale.set(h.radio,1,h.radio);}}
function lanza(s,ang,dist){if(!lista(s))return;const m=activeM(),c=activeC(),h=hab(s);
  if(s==='s1')m.cd=h.cd;else m.energy=0;
  pl.face=ang;const dx=Math.sin(ang),dz=Math.cos(ang),x0=pl.x,z0=pl.z,cero=DU.vez;(s==='s1'?SFX.skill:SFX.burst)();
  const luego=(ms,fn)=>setTimeout(()=>{if(DU.vez===cero&&DU.activa)fn();},ms);
  const enLinea=(largo,ancho,mult,st)=>{for(const f of foes){if(f.state==='down')continue;const ex=f.x-x0,ez=f.z-z0,a=ex*dx+ez*dz,l=Math.abs(ex*dz-ez*dx);if(a>-.5&&a<largo+.5&&l<ancho/2+.5)golpea(f,mult,st,{rompe:true});}};
  if(S.cls==='guerrero'&&s==='s1'){c.play('1H_Melee_Attack_Stab',{once:true,speed:1.3});pl.dash=.42;pl.inv=.45;pl.skillDash=true;pl.dashHit=new Set();pl.dashDir.set(dx,0,dz);}
  else if(S.cls==='guerrero'){c.play('2H_Melee_Attack_Spin',{once:true,lock:.7,speed:1.3});pl.inv=.7;luego(300,()=>{ring(pl.x,pl.z,0xffd66a,h.radio,.6);for(const f of foes)if(f.state!=='down'&&Math.hypot(f.x-pl.x,f.z-pl.z)<h.radio+.4)golpea(f,4,1.4,{rompe:true});SFX.hit();});}
  else if(S.cls==='cazador'&&s==='s1'){const ms=poseTiro(c,'Tiro_Arco_Fuerte',2.2);luego(ms,()=>{flechazo(x0,z0,dx,dz,h.largo);tone(900,.08,'triangle',.05,-600);for(let i=1;i<=14;i++)burst(x0+dx*i*h.largo/14,1.2,z0+dz*i*h.largo/14,0xffe08a,2,.8,.4,.8);enLinea(h.largo,h.ancho,2.8,.5);SFX.hit();});}
  else if(S.cls==='cazador'){poseTiro(c,'Tiro_Arco_Alto',1.4);const d=Math.min(h.alcance,dist),x=x0+dx*d,z=z0+dz*d;for(let i=0;i<6;i++)luego(60+i*260,()=>lluvia('arco',x,z,h.radio*.85,4));for(let i=0;i<6;i++)luego(350+i*260,()=>{ring(x,z,0xffe08a,h.radio,.35);for(let k=0;k<4;k++){const a=rnd()*6.28,r=rnd()*h.radio;burst(x+Math.sin(a)*r,.4,z+Math.cos(a)*r,0xfff0b0,4,4,.4);}for(const f of foes)if(f.state!=='down'&&Math.hypot(f.x-x,f.z-z)<h.radio+.3)golpea(f,1.05,.15,{arriba:true});});}
  else if(s==='s1'){c.play('Spellcast_Raise',{once:true,speed:1.3,lock:.5});const d=Math.min(h.alcance,dist),x=x0+dx*d,z=z0+dz*d;ring(x,z,0x8af08a,h.radio,4);
    for(let i=0;i<5;i++)luego(200+i*750,()=>{burst(x,.4,z,0x8af08a,8,3.5,.6);if(Math.hypot(pl.x-x,pl.z-z)<h.radio){const me=activeM(),v=Math.round(maxHp(me)*.08);me.hp=Math.min(maxHp(me),me.hp+v);popNum(pl.x,pl.y+2.2,pl.z,'+'+v,'h');SFX.heal();}for(const f of foes)if(f.state!=='down'&&Math.hypot(f.x-x,f.z-z)<h.radio+.3)golpea(f,.7,0,{arriba:true});});}
  else{c.play('Spellcast_Shoot',{once:true,lock:.5});luego(220,()=>{for(let i=1;i<=10;i++)burst(x0+dx*i*1.4,.4,z0+dz*i*1.4,0x6ae06a,4,2,.7);enLinea(h.largo,h.ancho,2.6,2.4);SFX.hit();});}
  refreshSkills();}
/* la flecha del tiro perforante: solo se ve; el daño lo pone la habilidad */
const FLECHAS=[];
function flechazo(x,z,dx,dz,largo){const m=tiroNuevo('arco');m.scale.setScalar(1.7);m.position.set(x+dx,1.3,z+dz);m.lookAt(x+dx*9,1.3,z+dz*9);scene.add(m);FLECHAS.push({m,dx,dz,q:largo});}
const tirosBase=updShots;updShots=function(dt){tirosBase(dt);for(let i=FLECHAS.length-1;i>=0;i--){const f=FLECHAS[i],p=75*dt;f.q-=p;f.m.position.x+=f.dx*p;f.m.position.z+=f.dz*p;if(f.q<=0){scene.remove(f.m);FLECHAS.splice(i,1);}}};
/* ataque normal: siempre sale hacia donde apuntas */
const ATQ={ang:null};
function angAtaque(){if(ATQ.ang!==null)return ATQ.ang;return isTouch?haciaCercano(S.cls==='guerrero'?6:20).ang:camAng();}
attack=function(){const c=activeC(),m=activeM();if(!DU.activa||paused||!pl.ground||pl.dash>0||c.lock>.12||blk.on||m.hp<=0)return;const k=KIT.yo,W=wpn(),sp=W.spd||1,vez=DU.vez;
  if(pl.comboT<=0)pl.combo=0;const ci=pl.combo%3;pl.combo++;pl.comboT=1.1;const ang=pl.face=angAtaque();
  const luego=(ms,fn)=>setTimeout(()=>{if(DU.vez===vez&&DU.activa){pl.face=ang;fn();}},ms);
  if(k.range==='melee'){c.play(['1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Chop','1H_Melee_Attack_Stab'][ci],{once:true,speed:1.55*sp});SFX.swing();luego(200/sp,()=>meleeHit(W.reach||2.7,1,[1,1.15,1.5][ci],0));return;}
  if(k.range==='bolt'){const ms=poseTiro(c,'Tiro_Arco',1.25*sp);luego(ms,()=>{tone(900,.06,'triangle',.04,-500);shoot(null,true);});return;}
  c.play('Spellcast_Shoot',{once:true,speed:1.5*sp});SFX.swing();luego(220,()=>shoot(null,false));};
useSlot=function(s){if(s!=='s1'&&s!=='s2')return;if(!lista(s)){if(DU.activa&&!paused)tone(200,.08,'square',.03);return;}APU.hab=s;APU.tactil=false;APU.cancela=false;};
function sueltaHab(s){if(APU.hab!==s||APU.tactil)return;APU.hab=null;lanza(s,camAng(),distPC());}
addEventListener('keydown',e=>{if(!playing||paused||e.repeat)return;if(e.code==='KeyQ')useSlot('s1');if(e.code==='KeyE')useSlot('s2');});
addEventListener('keyup',e=>{for(const s of ['s1','s2'])if(e.code===BIND[s]||e.code===(s==='s1'?'KeyQ':'KeyE'))sueltaHab(s);});
/* si el navegador no deja capturar el mouse, igual se gira la cámara moviéndolo */
let sinCaptura=false;document.addEventListener('pointerlockerror',()=>{sinCaptura=true;$('lock').classList.add('hide');});
document.addEventListener('mousemove',e=>{if(!sinCaptura||mouseLocked||!playing||paused||isTouch)return;camS.yaw-=e.movementX*.005;camS.pitch=clamp(camS.pitch+e.movementY*.003,.1,1.1);});
cvs.addEventListener('mousedown',e=>{if(sinCaptura&&!mouseLocked&&!paused&&playing)actDown('Mouse'+e.button);});
/* joystick de apuntar: se usa igual en Atacar y en las habilidades */
function apuntador(el,{empieza,mueve,suelta}){let id=null,ox=0,oy=0,lejos=false,base=null;
  const mover=e=>{const dx=e.clientX-ox,dy=e.clientY-oy,d=Math.hypot(dx,dy);if(d>16)lejos=true;const k=Math.min(1,d/65);
    if(lejos&&!base){base=document.createElement('div');base.className='duA';base.innerHTML='<i></i>';base.style.left=ox+'px';base.style.top=oy+'px';document.body.append(base);}
    if(base)base.firstChild.style.transform=`translate(${dx/(d||1)*k*48}px,${dy/(d||1)*k*48}px)`;
    if(lejos)mueve(Math.atan2(dx,dy)+camS.yaw,k,d<16);};
  el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(id!==null||!playing||paused||!isTouch)return;if(empieza()===false)return;id=e.pointerId;const r=el.getBoundingClientRect();ox=r.left+r.width/2;oy=r.top+r.height/2;ox=e.clientX;oy=e.clientY;lejos=false;el.setPointerCapture(id);el.classList.add('apunta');});
  el.addEventListener('pointermove',e=>{if(e.pointerId===id)mover(e);});
  const fin=(e,anula)=>{if(e.pointerId!==id)return;id=null;base?.remove();base=null;el.classList.remove('apunta');suelta(lejos,anula);};
  el.addEventListener('pointerup',e=>fin(e,false));el.addEventListener('pointercancel',e=>fin(e,true));}
{const viejo=$('bAtk'),b=viejo.cloneNode(true);viejo.replaceWith(b);
  apuntador(b,{empieza(){ATQ.ang=null;keys.__atk=true;attack();},mueve(a,k,centro){ATQ.ang=centro?null:a;},suelta(){keys.__atk=false;ATQ.ang=null;}});}
drawSbar=function(){let el=$('sbar');if(!el){el=document.createElement('div');el.id='sbar';$('hud').append(el);}if(!S.cls||!HAB[S.cls])return;
  el.innerHTML=HAB[S.cls].map((h,i)=>`<div class="sq" data-s="s${i+1}"><span class="ic">${h.ic}</span><span class="nm">${esc(h.n)}</span><span class="kk">${i?'E':'Q'}</span><div class="cd hide"></div></div>`).join('');
  el.querySelectorAll('.sq').forEach(b=>{const s=b.dataset.s;apuntador(b,{
    empieza(){if(!lista(s)){tone(200,.08,'square',.03);return false;}const c=haciaCercano();Object.assign(APU,{hab:s,tactil:true,cancela:false,ang:c.ang,dist:c.dist});},
    mueve(a,k,centro){const h=hab(s);APU.cancela=centro;APU.ang=a;APU.dist=k*(h.alcance||6);},
    suelta(arrastro,anula){if(APU.hab!==s)return;APU.hab=null;if(anula||(arrastro&&APU.cancela))return;lanza(s,APU.ang,APU.dist);}});});};
updSbar=function(){const m=activeM(),q=document.querySelectorAll('#sbar .sq');if(!m||q.length<2)return;
  const set=(b,no,txt,pct)=>{const c=b.querySelector('.cd');b.classList.toggle('ready',!no);c.classList.toggle('hide',!no);if(no){c.textContent=txt;c.style.background=pct!==undefined?`linear-gradient(0deg,#f6d98a55 ${pct}%,#000a ${pct}%)`:'';}};
  set(q[0],m.cd>0,Math.ceil(m.cd));set(q[1],m.energy<100,Math.floor(m.energy)+'%',m.energy);};
/* en el celular el pulgar está ocupado apuntando: la cámara gira sola, despacio, hacia los rivales */
let mirando=0;addEventListener('pointermove',e=>{if(e.pointerId===look.id)mirando=1.5;});
function camSigue(dt){mirando-=dt;if(!isTouch||mirando>0||look.id!==null||ATQ.ang!==null||APU.hab)return;const f=DU.guia||foes.find(o=>o.boss&&o.state!=='down')||nearestFoe(30);if(!f)return;
  let d=Math.atan2(f.x-pl.x,f.z-pl.z)-camAng();d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>.45)camS.yaw+=Math.sign(d)*Math.min(Math.abs(d)-.45,1.3*dt);}

/* saltar corta tu propio ataque: si no, pegado al rival no alcanzas a saltar los anillos */
const saltoBase=jump;jump=function(){if(!playing||paused)return;const c=activeC();if(pl.ground&&/Attack|Spell|Throw|Tiro|Block/.test(c.curName))c.lock=0;saltoBase();};
{const v=$('bJump'),b=v.cloneNode(true);v.replaceWith(b);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();jump();});}

/* ---------- Daño a los rivales: escudo, romper guardia y cortar la curación ---------- */
const danoBase=damageFoe;let GOLPE=null;
function golpea(f,mult,st,g){GOLPE=g;try{damageFoe(f,mult,st);}finally{GOLPE=null;}}
damageFoe=function(f,mult,stun=0,extra){if(f.state==='down'||!f.rol)return;const g=GOLPE||{},rompe=g.rompe||pl.skillDash;
  if(f.rol==='escudo'&&f.stun<=0&&!(f.abre>0)&&!g.arriba){let a=Math.atan2(pl.x-f.x,pl.z-f.z)-f.face;a=Math.atan2(Math.sin(a),Math.cos(a));
    if(Math.abs(a)<1.15){if(!rompe){popNum(f.x,2.2,f.z,'¡Escudo!','p');tone(700,.05,'square',.03);tone(1100,.07,'triangle',.03);burst(f.x+Math.sin(f.face)*.7,1.2,f.z+Math.cos(f.face)*.7,0x9fc8ff,5,2.5,.3);return;}
      stun=2.2;popNum(f.x,2.7,f.z,'¡Guardia rota!','c');}}
  if(f.vigia&&Math.hypot(f.x-pl.x,f.z-pl.z)<6.5){f.hp=1;popNum(f.x,2.7,f.z,'¡Sorpresa!','c');}
  if(f.sana>0){f.sana=0;f.tSana=5;f.stun=Math.max(f.stun,.9);popNum(f.x,2.7,f.z,'¡Curación cortada!','c');}
  if(stun&&!f.boss)sueltaAviso(f);
  (aplicaDano||danoBase)(f,mult,stun,extra);activeM().energy=Math.min(100,activeM().energy+3);};
foeDown=function(f){f.state='down';f.t=0;sueltaAviso(f);f.c.play('Sit_Floor_Down',{once:true});say3D(f,FOE_BYE[(rnd()*FOE_BYE.length)|0]);burst(f.x,2,f.z,0xffe28a,12,2,1,1);
  if(f.boss)for(const o of foes)if(o!==f&&o.state!=='down')foeDown(o);
  if(DU.activa)alCaer(f,!foes.some(o=>o.state!=='down'));};

/* ---------- Rivales ---------- */
function sueltaAviso(f){if(f.av){quitaAviso(f.av);f.av=null;}if(f.hilo){scene.remove(f.hilo);f.hilo=null;}if(f.state!=='down'&&f.state!=='chase'){f.state='chase';f.t=.5;}}
function daFusil(c){const m=c.root.getObjectByName('handslotr');if(!m)return;const caja=stickFrom(1.35,0x6a4024),canon=stickFrom(2,0x4a4e58);canon.scale.multiplyScalar(1);canon.children[0]&&canon.children[0].scale.set(.6,1,.6);m.add(caja,canon);}
function pon(rol,x,z,aspecto){const R=ROL[rol],f=spawnFoe(x,z,5,aspecto||'du_'+rol,{});if(LOOK[aspecto||'du_'+rol].fusil)daFusil(f.c);Object.assign(f,{rol,name:R.n,max:R.hp,hp:R.hp,ranged:false,face:0,state:'chase',t:.8+rnd()*.8,abre:0,sana:0,tSana:3,lado:rnd()<.5?-1:1,n:0});
  f.el.querySelector('span').textContent=R.n;if(rol==='maestro')Object.assign(f,{boss:true,met:true,called:true,intro:[]}),f.el.style.display='none';return f;}
const gira=(f,ang,vel,dt)=>{let d=ang-f.face;d=Math.atan2(Math.sin(d),Math.cos(d));f.face+=clamp(d,-vel*dt,vel*dt);return Math.abs(d);};
function anda(f,ang,vel,dt,cara=true){const nx=f.x+Math.sin(ang)*vel*dt,nz=f.z+Math.cos(ang)*vel*dt;const fc=f.face;let choca=false;
  if(dentro(nx,f.z)&&!blocked(nx,f.z,.4))f.x=nx;else choca=true;if(dentro(f.x,nz)&&!blocked(f.x,nz,.4))f.z=nz;else choca=true;
  for(const o of foes){if(o===f||o.state==='down')continue;const ox=f.x-o.x,oz=f.z-o.z,d=Math.hypot(ox,oz);if(d<1.3&&d>0){f.x+=ox/d*(1.3-d)*.5;f.z+=oz/d*(1.3-d)*.5;}}
  f.face=cara?fc:fc;return choca;}
/* rodea los obstáculos redondos en vez de quedarse pegado a ellos */
function rumbo(f,tx,tz){const a=Math.atan2(tx-f.x,tz-f.z),d=Math.hypot(tx-f.x,tz-f.z);let mejor=null;
  for(const [ox,oz,or] of ARENA.obst){const qx=ox-f.x,qz=oz-f.z,t=qx*Math.sin(a)+qz*Math.cos(a);if(t<=0||t>=d+or)continue;if(Math.abs(qx*Math.cos(a)-qz*Math.sin(a))>or+.9)continue;if(!mejor||t<mejor[0])mejor=[t,qx,qz,or];}
  if(!mejor)return a;const [,qx,qz,or]=mejor,r=Math.hypot(qx,qz),lado=(qx*Math.cos(a)-qz*Math.sin(a))>=0?-1:1;return Math.atan2(qx,qz)+lado*Math.min(1.75,Math.asin(Math.min(1,(or+1)/Math.max(r,or+1)))+.1);}
const enCono=(f,r,a)=>{const dx=pl.x-f.x,dz=pl.z-f.z;if(Math.hypot(dx,dz)>r)return false;let d=Math.atan2(dx,dz)-f.face;d=Math.atan2(Math.sin(d),Math.cos(d));return Math.abs(d)<a;};
let pega=(f,mult=1)=>{DU.ultimo=f.rol;hurtPlayer(Math.round(ROL[f.rol].dmg*mult),f.x,f.z);};
function prepara(f,estado,t,tipo,a,b,x=f.x,z=f.z){f.state=estado;f.t=t;f.av=aviso(tipo,x,z,f.face,a,b,t);}
function corre(f,a,v,dt){f.quieto=anda(f,a,v,dt);if(f.c.lock<=0)f.c.play(v>2.2?'Running_A':'Walking_A');}
const PERS={
  sable(f,R,d,a,dt){if(d>2.1)return gira(f,rumbo(f,pl.x,pl.z),9,dt),corre(f,rumbo(f,pl.x,pl.z),R.v,dt);gira(f,a,9,dt);if(f.t<=0&&turno(f)){prepara(f,'tajo',R.aviso,'cono',2.9,.95);}else if(f.c.lock<=0)f.c.play('Idle');},
  escudo(f,R,d,a,dt){const g=gira(f,a,1.7,dt);if(f.abre>0){f.abre-=dt;return;}if(d>2.3){corre(f,rumbo(f,pl.x,pl.z),R.v,dt);return;}if(f.t<=0&&g<.5&&turno(f))prepara(f,'tajo',R.aviso,'cono',3.1,1);else if(f.c.lock<=0)f.c.play('Block',{once:true,speed:.4,lock:.5});},
  toro(f,R,d,a,dt){if(f.t<=0&&d>3.5&&d<15&&turno(f)){f.face=a;prepara(f,'toma',R.aviso,'linea',13,2.2);f.c.play('Spellcast_Raise',{once:true});tone(140,.3,'sawtooth',.04,60);return;}
    gira(f,a,8,dt);if(d<6)corre(f,a+Math.PI+f.lado*.7,R.v,dt),f.quieto&&(f.lado*=-1);else if(d>11)corre(f,rumbo(f,pl.x,pl.z),R.v,dt);else corre(f,a+f.lado*1.57,2,dt),f.quieto&&(f.lado*=-1);
    if(f.t<=-1.5&&d<=3.5)prepara(f,'tajo',.6,'cono',2.9,1);},
  cura(f,R,d,a,dt){f.tSana-=dt;const h=foes.filter(o=>o!==f&&o.state!=='down'&&o.hp<o.max*.85&&Math.hypot(o.x-f.x,o.z-f.z)<18).sort((p,q)=>p.hp/p.max-q.hp/q.max)[0];
    if(f.tSana<=0&&h){f.state='sana';f.t=f.sana=1.9;f.aQuien=h;f.hilo=forma(geoLinea,matSana,f.x,f.z,0,1.3);f.c.play('Spellcast_Long',{once:true});tone(520,.6,'sine',.04,200);return;}
    gira(f,a,9,dt);if(d<8)corre(f,a+Math.PI+f.lado*(f.quieto?1.3:.4),R.v,dt),f.quieto&&(f.lado*=-1);else if(d>14)corre(f,rumbo(f,pl.x,pl.z),R.v,dt);
    else if(f.t<=0){f.state='tira';f.t=R.aviso;f.c.play('Throw',{once:true,speed:1.1});}else if(f.c.lock<=0)f.c.play('Idle');},
  fusilero(f,R,d,a,dt){gira(f,a,9,dt);if(d<6){corre(f,a+Math.PI+f.lado*(f.quieto?1.3:.4),R.v,dt);if(f.quieto)f.lado*=-1;}else if(d>17)corre(f,rumbo(f,pl.x,pl.z),R.v,dt);
    else if(f.t<=0){f.face=a;prepara(f,'fusil',R.aviso,'linea',22,1.3);f.c.play('1H_Melee_Attack_Stab',{once:true,speed:.5,lock:R.aviso});}else if(f.c.lock<=0)f.c.play('Idle');},
  maestro(f,R,d,a,dt){const furia=f.hp<f.max*.5;if(furia&&!f.pidio){f.pidio=true;flashBanner('¡Ahora en serio!','Llega un curandero a ayudarlo');pon('cura',(ARENA.x0+ARENA.x1)/2+(pl.x>(ARENA.x0+ARENA.x1)/2?-1:1)*(ARENA.x1-ARENA.x0)*.35,ARENA.z1-3);}
    if(f.t<=0){const op=[];if(d<4.5)op.push('tajo','tajo');if(d>4)op.push('carga','brinco');op.push('onda');if(f.descarga)op.push('descarga','descarga');let e=op[(rnd()*op.length)|0];if(e===f.antes)e=op[(rnd()*op.length)|0];f.antes=e;f.face=a;f.n=0;const w=furia?.85:1;
      if(e==='tajo'){prepara(f,'tajo',R.aviso*w,'cono',4.3,1.05);return;}
      if(e==='carga'){prepara(f,'toma',.78*w,'linea',15,2.8);f.c.play('Spellcast_Raise',{once:true});return;}
      if(e==='descarga'){f.descarga(f,w);f.state='chase';f.t=1.5*w;return;}
      if(e==='brinco'){f.salto=[f.x,f.z,clamp(pl.x,ARENA.x0+1,ARENA.x1-1),clamp(pl.z,ARENA.z0+1,ARENA.z1-1)];f.dur=.95*w;prepara(f,'brinco',f.dur,'circulo',4.2,0,f.salto[2],f.salto[3]);f.c.play('Jump_Start',{once:true,lock:.9});return;}
      f.state='pisa';f.t=.7*w;f.c.play('Spellcast_Raise',{once:true});tone(110,.5,'sawtooth',.05,80);return;}
    gira(f,a,7,dt);if(d>3.2)corre(f,rumbo(f,pl.x,pl.z),R.v*(furia?1.2:1),dt);else if(f.c.lock<=0)f.c.play('Idle');}
};
/* como mucho dos rivales atacan a la vez: difícil, pero siempre hay cómo esquivar */
let turno=f=>f.boss||foes.filter(o=>o!==f&&['tajo','toma','embiste'].includes(o.state)).length<2;
/* golpes que no vienen de un rival a la vista: descargas y cañonazos */
let tapa=()=>false;const PELIGROS=[];
function peligro(tipo,x,z,ang,a,b,t,dmg,quien){PELIGROS.push({v:aviso(tipo,x,z,ang,a,b,t),tipo,x,z,ang,a,b,t,dmg,quien});}
function updPeligros(dt){for(let i=PELIGROS.length-1;i>=0;i--){const p=PELIGROS[i];p.t-=dt;if(p.t>0)continue;PELIGROS.splice(i,1);const dx=pl.x-p.x,dz=pl.z-p.z;let da;
  if(p.tipo==='circulo'){da=Math.hypot(dx,dz)<p.a+.1;ring(p.x,p.z,0xffb060,p.a+.3,.45);if(!(p.quien==='canon'&&efecto('impacto',p.x,.05,p.z)))burst(p.x,.3,p.z,0xc8a878,12,6,.7,1.3);tone(70,.3,'sawtooth',.05,-30);}
  else{const s=Math.sin(p.ang),c=Math.cos(p.ang),al=dx*s+dz*c;da=al>0&&al<p.a&&Math.abs(dx*c-dz*s)<p.b/2+.2;for(let k=1;k<6;k++)burst(p.x+s*p.a*k/6,.8,p.z+c*p.a*k/6,0xffe0a0,1,2,.3);tone(150,.15,'square',.04,-90);}
  if(da){DU.ultimo=p.quien;hurtPlayer(p.dmg,p.x,p.z);}}}
const ONDAS=[],geoOnda=new THREE.CylinderGeometry(1,1,.55,56,1,true);
function onda(x,z){const m=forma(geoOnda,matOnda,x,z,0,.3);m.scale.set(.5,1,.5);ONDAS.push({m,x,z,r:.5,ok:false});tone(90,.4,'sawtooth',.07,-40);}
function updOndas(dt){for(let i=ONDAS.length-1;i>=0;i--){const o=ONDAS[i];o.r+=Math.min(10,4.5+o.r*.9)*dt; /* parte lento para que de cerca también alcances a saltar */ o.m.scale.set(o.r,1,o.r);const d=Math.hypot(pl.x-o.x,pl.z-o.z);
  if(!o.ok&&Math.abs(d-o.r)<.55){if(pl.y<.45&&pl.inv<=0){o.ok=true;DU.ultimo='onda';hurtPlayer(38,undefined,undefined);}}if(o.r>24){scene.remove(o.m);ONDAS.splice(i,1);}}}
updFoes=function(dt){if(!DU.activa&&!foes.length)return;const quieto=parado()||!DU.activa;
  for(let i=foes.length-1;i>=0;i--){const f=foes[i],c=f.c;if(!f.rol)continue;const vuelve=blanco&&f.state!=='down'?blanco(f):null,R=ROL[f.rol],dx=pl.x-f.x,dz=pl.z-f.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz);if(!parado())c.update(dt);
    if(f.state==='down'){f.t+=dt;if(f.t>.9&&c.curName!=='Sit_Floor_Idle'&&c.lock<=0)c.play('Sit_Floor_Idle');if(f.t>4)c.g.position.y-=dt*1.5;if(f.t>5.5){c.dispose();f.el.remove();foes.splice(i,1);}continue;}
    if(!quieto){
      if(f.kb.lengthSq()>.01){const nx=f.x+f.kb.x*dt,nz=f.z+f.kb.z*dt;if(dentro(nx,nz)&&!blocked(nx,nz,.4)){f.x=nx;f.z=nz;}f.kb.multiplyScalar(Math.max(0,1-dt*8));}
      if(f.stun>0){f.stun-=dt;f.el.classList.add('stun');if(c.lock<=0)c.play('Idle');}
      else{f.el.classList.remove('stun');f.t-=dt;
        if(f.state==='chase'||f.state==='idle'){f.state='chase';PERS[f.rol](f,R,d,a,dt);}
        else ESTADO[f.state]?.(f,R,d,a,dt);}}
    else if(!parado()&&c.lock<=0)c.play('Idle');
    if(vuelve)vuelve();
    c.g.position.set(f.x,f.alto||0,f.z);let g=f.face-c.g.rotation.y;g=Math.atan2(Math.sin(g),Math.cos(g));c.g.rotation.y+=g*Math.min(1,dt*14);}
  if(!parado()){updAvisos(dt);updOndas(dt);updPeligros(dt);if(DU.activa){DU.t+=dt;camSigue(dt);}}mira();};
const ESTADO={
  tajo(f,R){if(f.t<=.18&&!f.ya){f.ya=true;f.c.play(f.boss?'2H_Melee_Attack_Spin':'1H_Melee_Attack_Slice_Horizontal',{once:true,speed:1.5});}
    if(f.t>0)return;f.ya=false;f.av=null;SFX.swing();if(enCono(f,f.boss?4.5:f.rol==='escudo'?3.3:3.1,f.boss?1.1:1.05))pega(f);
    if(f.boss&&f.n<(f.hp<f.max*.5?2:1)){f.n++;f.face=Math.atan2(pl.x-f.x,pl.z-f.z);prepara(f,'tajo',.46,'cono',4.3,1.05);return;}
    f.state='chase';f.t=f.boss?1:1.1+rnd()*.7;f.abre=1.15;},
  toma(f,R){if(f.t>0)return;f.av=null;f.state='embiste';f.t=f.boss?.72:.64;f.dio=false;f.c.play('Running_A',{speed:2.2});if(!estela(f,f.boss?43:38))burst(f.x,.3,f.z,0xd8c8a8,10,4,.5,1);},
  embiste(f,R,d,a,dt){const ch=anda(f,f.face,20,dt);if(!f.dio&&Math.hypot(pl.x-f.x,pl.z-f.z)<1.75){f.dio=true;pega(f,f.boss?1.3:1);}
    if(ch){ring(f.x,f.z,0xffe0a0,3,.4);tone(80,.25,'square',.07,-30);popNum(f.x,2.7,f.z,'¡Se estrelló!','c');f.stun=f.boss?1.7:2.5;f.state='chase';f.t=.6;return;}
    if(f.t<=0){if(f.boss&&f.hp<f.max*.5&&!f.n){f.n=1;f.face=a;prepara(f,'toma',.5,'linea',15,2.8);return;}f.n=0;f.state='chase';f.t=f.boss?1.1:1.9+rnd();}},
  brinco(f){const k=clamp(1-f.t/f.dur,0,1),[x0,z0,x1,z1]=f.salto;f.x=lerp(x0,x1,k);f.z=lerp(z0,z1,k);f.alto=Math.sin(k*Math.PI)*5;
    if(f.t>0)return;f.alto=0;f.av=null;for(const [ox,oz,or] of ARENA.obst){const qx=f.x-ox,qz=f.z-oz||.1,r=Math.hypot(qx,qz);if(r<or+.5){f.x=ox+qx/r*(or+.6);f.z=oz+qz/r*(or+.6);}}
    ring(f.x,f.z,0xffb060,4.5,.5);if(!golpeTierra(f.x,f.z,1.2))burst(f.x,.3,f.z,0xd8c8a8,20,6,.7,1.4);tone(90,.4,'sawtooth',.07,-40);if(Math.hypot(pl.x-f.salto[2],pl.z-f.salto[3])<4.3)pega(f,1.15);f.state='chase';f.t=1.1;},
  pisa(f){if(f.t>0)return;f.c.play('2H_Melee_Attack_Spin',{once:true,speed:1.4});onda(f.x,f.z);const otra=f.hp<f.max*.5&&f.n<1;if(otra){f.n++;f.t=.75;return;}f.n=0;f.state='chase';f.t=1.2;},
  sana(f,R,d,a,dt){const o=f.aQuien;if(!o||o.state==='down'){f.sana=0;f.tSana=2;sueltaAviso(f);return;}f.sana=Math.max(.01,f.t);const x=o.x-f.x,z=o.z-f.z;f.face=Math.atan2(x,z);if(f.hilo){f.hilo.position.set(f.x,1.3,f.z);f.hilo.rotation.y=f.face;f.hilo.scale.set(.25,1,Math.hypot(x,z));}
    if(f.t>0)return;const v=Math.min(o.max-o.hp,Math.round(o.boss?170:o.max*.5));o.hp+=v;popNum(o.x,2.4,o.z,'+'+v,'h');burst(o.x,1,o.z,0x8af08a,16,3,.8);SFX.heal();f.sana=0;f.tSana=5.5;sueltaAviso(f);},
  fusil(f,R){if(f.t>0)return;f.av=null;const dx=Math.sin(f.face),dz=Math.cos(f.face);tone(150,.18,'square',.06,-90);if(!efecto('canon',f.x+dx*1.4,1.35,f.z+dz*1.4,{ang:f.face,esc:.4}))burst(f.x+dx,1.3,f.z+dz,0xe8e4dc,8,2.5,.7,1.6);
    let largo=22;for(let k=1;k<22;k+=.5)if(tapa(f.x+dx*k,f.z+dz*k)){largo=k;break;}/* las carretas y barriles paran la bala */
    burst(f.x+dx*largo,1,f.z+dz*largo,0xffe0a0,3,2,.3);const ex=pl.x-f.x,ez=pl.z-f.z,al=ex*dx+ez*dz;if(al>0&&al<largo+.3&&Math.abs(ex*dz-ez*dx)<.85)pega(f);f.state='chase';f.t=2+rnd();},
  tira(f,R){f.face=Math.atan2(pl.x-f.x,pl.z-f.z);if(f.t>0)return;foeThrow(f,R.dmg);DU.ultimo='cura';f.state='chase';f.t=1.7+rnd();}
};

let parado=()=>paused;    /* ¿el mundo está detenido? (con amigos no se detiene) */
let blanco=null;          /* con amigos: a quién persigue cada rival */
let aplicaDano=null;      /* con amigos: quién descuenta la vida */
let alCaer=function(){};  /* cada prueba decide qué pasa cuando un rival se rinde */
/* ---------- Limpieza ---------- */
function limpia(){for(const f of foes)sueltaAviso(f);clearFoes();while(AV.length)quitaAviso(AV[0]);for(const o of ONDAS)scene.remove(o.m);ONDAS.length=0;PELIGROS.length=0;for(const l of [shots,fshots]){for(const s of l)scene.remove(s.m);l.length=0;}
  APU.hab=null;ATQ.ang=null;for(const k in keys)keys[k]=false;$('bossbar').classList.add('hide');}
function captura(){if(!isTouch&&!sinCaptura)try{const p=cvs.requestPointerLock();p?.catch?.(()=>{sinCaptura=true;$('lock').classList.add('hide');});}catch(e){sinCaptura=true;}}
