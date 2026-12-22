
/* =========================================================
   PRUEBA: DUELO DE ENTRENAMIENTO CON EL MAESTRO DE ARMAS
   ========================================================= */
const RONDAS=[
  {t:'El escudo',c:'De frente, el escudero lo para todo. Rodéalo, o rómpele la guardia con tu habilidad 1.',r:[['escudo',0,10],['sable',6,9],['sable',-6,9]]},
  {t:'El curandero',c:'Sana a sus compañeros. Golpéalo mientras lanza su magia para cortarla. Al arriero, haz que choque al embestir.',r:[['cura',0,12],['toro',-7,8],['escudo',6,8]]},
  {t:'El maestro de armas',c:'Mira el suelo rojo antes de moverte. Los anillos de polvo se saltan.',r:[['maestro',0,10]]}
];

function cerco(){const pts=[];const {x0,x1,z0,z1}=ARENA;for(let x=x0;x<=x1;x+=4.25)pts.push([x,z0],[x,z1]);for(let z=z0+4;z<z1;z+=4)pts.push([x0,z],[x1,z]);
  const p=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.11,1.2,6),M.wood,pts.length),q=new THREE.Matrix4();pts.forEach(([x,z],i)=>p.setMatrixAt(i,q.makeTranslation(x,.6,z)));p.castShadow=true;scene.add(p);
  const cu=new THREE.MeshStandardMaterial({color:0xe8d8b0,roughness:.9});
  for(const [w,d,x,z] of [[x1-x0,.06,0,z0],[x1-x0,.06,0,z1],[.06,z1-z0,x0,(z0+z1)/2],[.06,z1-z0,x1,(z0+z1)/2]])for(const y of [.55,1.05]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.06,d),cu);m.position.set(x,y,z);scene.add(m);}
  /* banderines de colores para que se vea dónde termina la arena */
  const n=pts.length,b=new THREE.InstancedMesh(new THREE.ConeGeometry(.2,.4,3),new THREE.MeshStandardMaterial({roughness:.8}),n),co=new THREE.Color();
  pts.forEach(([x,z],i)=>{b.setMatrixAt(i,q.makeTranslation(x,1.4,z));b.setColorAt(i,co.set([0xe04848,0xffd25a,0x3b6fe0,0x2fa860][i%4]));});scene.add(b);}

/* ---------- Rondas ---------- */
function ronda(n){DU.ronda=n;DU.vez=(DU.vez||0)+1;limpia();const R=RONDAS[n],m=S.party[0];m.hp=maxHp(m);m.cd=0;m.energy=n===2?50:Math.min(m.energy,60);
  Object.assign(pl,{x:0,z:-11,y:0,vy:0,face:0,ground:true,glide:false,dash:0,skillDash:false,inv:0,stam:100,combo:0});camS.yaw=Math.PI;camS.pitch=.42;camS.dist=9;camTgt.set(pl.x,1.45,pl.z);
  for(const [r,x,z] of R.r)pon(r,x,z);DU.activa=true;paused=false;refreshParty();drawSbar();
  $('duR').innerHTML=`Ronda ${n+1} de 3 · ${esc(R.t)}<small>${esc(R.c)}</small>`;flashBanner(R.t,`Ronda ${n+1} de 3`);}
alCaer=function(f,todos){if(todos)ganaRonda();};
function ganaRonda(){DU.activa=false;const vez=DU.vez;SFX.lvl();flashBanner('¡Ronda ganada!','Todos se rindieron');if(!isTouch)APU.hab=null;setTimeout(()=>{if(vez!==DU.vez)return;if(DU.ronda<2)fade(()=>ronda(DU.ronda+1));else fin();},2200);}
const reloj=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const CONSEJO={sable:'Cuando el suelo se pinte rojo, sal de ahí y golpea después.',escudo:'Después de su golpe baja el escudo un momento: ahí pega.',toro:'Ponte delante de la pila: si esquivas, choca y queda mareado.',cura:'No te quedes quieto: sus piedras van a donde estabas.',maestro:'Esquiva hacia el lado, no hacia atrás. Si embiste, haz que choque con el cerco o la pila.',onda:'Los anillos de polvo se saltan justo cuando llegan a tus pies.'};
allDown=function(){if(!DU.activa)return;DU.activa=false;const c=activeC();c.play('Sit_Floor_Down',{once:true,lock:9});const j=foes.find(f=>f.boss),jv=j&&j.state!=='down'?Math.ceil(j.hp/j.max*100):null,vez=DU.vez;
  setTimeout(()=>{if(vez!==DU.vez)return;if(document.pointerLockElement){paused=true;document.exitPointerLock();}
    info('¡Casi!',jv!==null?`Al maestro le quedaba ${jv}% de vida`:`Ronda ${DU.ronda+1} de 3`,`<p>${CONSEJO[DU.ultimo]||CONSEJO.sable}</p><p>La ronda empieza de nuevo, con todos descansados.</p>`,()=>{DU.intentos++;c.lock=0;captura();ronda(DU.ronda);});$('iOk').textContent='Intentar de nuevo';},1300);};
function fin(){if(document.pointerLockElement){paused=true;document.exitPointerLock();}
  info('¡Venciste al maestro de armas!',`Tiempo ${reloj(DU.t)} · ${DU.intentos===1?'a la primera':DU.intentos+' intentos'}`,'<p>¿Puedes hacerlo más rápido, o con otra clase?</p>',()=>menuDuelo());$('iOk').textContent='Jugar otra vez';}

/* ---------- Entrada ---------- */
let RET=null;
function menuDuelo(){playing=false;DU.activa=false;limpia();$('hud').classList.add('hide');$('title').classList.add('hide');
  const defs={guerrero:'patriotas',cazador:'patriotas',hierbatero:'patriotas'};if(!RET)RET=portraits(Object.fromEntries(Object.keys(defs).map(k=>[k,heroe(k)])));
  const m=$('duM');m.classList.remove('hide');m.innerHTML=`<div class="box"><h1>Duelo con el maestro de armas</h1><p>Tres rondas de entrenamiento en la Plaza de Armas. ${isTouch?'<b>Arrastra</b> Atacar o una habilidad para apuntar. Un toque corto apunta al más cercano.':'Apuntas con el <b>mouse</b>. <b>Clic</b> ataca, <b>Q</b> y <b>E</b> son tus habilidades (mantén para apuntar), <b>Shift</b> esquiva, <b>Espacio</b> salta y <b>clic derecho</b> bloquea.'}</p>
    <div class="cs">${Object.keys(defs).map(k=>`<button type="button" data-c="${k}"><img src="${RET[k]||''}" alt=""><b>${esc(CLASSES[k].n.patriotas[0])}</b><span>${HAB[k].map(h=>`<b style="font:700 13px system-ui">${esc(h.n)}.</b> ${esc(h.d)}`).join('<br>')}</span></button>`).join('')}</div></div>`;
  m.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{m.classList.add('hide');tone(659,.12);captura();empieza(b.dataset.c);});}
function empieza(cls){S=fresh('patriotas');Object.assign(S,{name:'Tú',cls,stage:8,tree:[],mslot:[null,null]});if(cls==='guerrero')S.eq={w:'sable',a:'cuero'}; /* pelea pegado al rival: aguanta un poco más */
  ensureGear();buildHero();LOOK.yo={...LOOK.yo,liso:heroe(cls).liso};S.party=[newMember('yo',5)];
  $('hud').classList.remove('hide');for(const n of npcs){n.c.dispose();n.el.remove();}npcs=[];for(const w of walkers)w.c.dispose();walkers=[];
  for(const k in partyChars){partyChars[k].dispose();delete partyChars[k];}ensurePartyChars();S.active=0;activeC().visible=true;playing=true;Object.assign(DU,{t:0,intentos:1,cls});
  refreshSkills();refreshKeyHints();ronda(0);}
/* pausa sencilla: el menú del juego completo no aplica aquí */
openMenu=function(){if(!playing||paused||!DU.activa)return;paused=true;if(document.pointerLockElement)document.exitPointerLock();info('Pausa',`Ronda ${DU.ronda+1} de 3`,`<p>${esc(RONDAS[DU.ronda].c)}</p><p>${HAB[S.cls].map(h=>`<b>${esc(h.n)}:</b> ${esc(h.d)}`).join('<br>')}</p><p><button type="button" class="opt" id="duC">Cambiar de clase</button></p>`,()=>captura());$('duC').onclick=()=>{$('info').classList.add('hide');paused=false;menuDuelo();};};
let cercado=false;
showContinue=function(){if(!cercado){cercado=true;cerco();}setTimeout(menuDuelo,0);};
/* gancho solo para pruebas automáticas (?prueba en la dirección) */
if(new URLSearchParams(location.search).has('prueba'))window.__du={DU,ROL,foes:()=>foes,pl,camS,keys,APU,ATQ,ONDAS,AV,empieza,ronda,lanza,attack:()=>attack(),dodge,jump:()=>jump(),activeM,maxHp,render:()=>{updCamera(1);composer.render();},paso(dt){T+=dt;if(!paused){updPlayer(dt);}updBlock(dt);if(!paused){const m=S.party[0];if(m.cd>0)m.cd=Math.max(0,m.cd-dt);updShots(dt);}activeC().update(dt);updFoes(dt);updFoeShots(dt);updFX(dt);updCamera(dt);updLabels(dt);},get S(){return S;},get paused(){return paused;}};
