/* =========================================================
   TU PERSONAJE EN GRANDE: menú de inicio, creación de personaje e inventario.
   Los tres usan la misma VISTA: el personaje en el MIRADOR (c8_mirador.js), un paisaje aparte del mundo del juego,
   con su propia cámara corrida para dejar lugar al panel. Mientras está abierta, el mundo no se dibuja.
   ========================================================= */
const VISTA={on:'',ch:null,giro:.12,cerca:0,k:0,panel:null,abajo:null,x:0,z:0};
let MIR=null;
function abrirMirador(){if(MIR)return MIR;const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,200),G=crearMirador();sc.add(G);if(LOW)G.traverse(o=>{if(o.isDirectionalLight)o.shadow.mapSize.set(1024,1024);});
  const comp=new EffectComposer(renderer,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));comp.addPass(new RenderPass(sc,cam));comp.addPass(new OutputPass());return MIR={sc,cam,G,comp,w:0,h:0,pr:0};}
function cerrarMirador(){if(!MIR)return;MIR.G.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map&&o.material.map.dispose();o.material!==LISO_MAT&&o.material.dispose();}if(o.isLight&&o.shadow&&o.shadow.map)o.shadow.map.dispose();});MIR.comp.renderTarget1.dispose();MIR.comp.renderTarget2.dispose();MIR.comp.dispose();MIR=null;}
function verVista(modo,fac,def,panel,abajo){Object.assign(VISTA,{on:modo,panel,abajo});abrirMirador();ponerVista(def);document.body.classList.add('vista');}
function ponerVista(def){if(VISTA.ch&&VISTA.on!=='perfil')VISTA.ch.dispose();const c=VISTA.ch=new Char(def);MIR.sc.add(c.g);c.update(.4);}
function cerrarVista(){if(VISTA.ch&&VISTA.on!=='perfil')VISTA.ch.dispose();VISTA.ch=null;VISTA.on='';VISTA.panel=null;document.body.classList.remove('vista');cerrarMirador();soltarMini();MINI_Q.length=0;soltarLisos(scene);soltarTintes();}
const vv_p=new THREE.Vector3();
function vistaTick(dt){const c=VISTA.ch;if(!c)return;if(VISTA.on!=='perfil')c.update(dt);else if(c.lock<=0&&c.curName!==c.base)c.play(c.base);
  if(c.g.parent!==MIR.sc)MIR.sc.add(c.g);c.g.position.set(0,0,0);c.g.rotation.y=VISTA.giro;
  VISTA.k+=(VISTA.cerca-VISTA.k)*Math.min(1,dt*6);const k=VISTA.k,cam=MIR.cam,W=innerWidth,A=innerHeight,r=VISTA.panel&&VISTA.panel.getBoundingClientRect(),b=VISTA.abajo&&VISTA.abajo.getBoundingClientRect(),parado=W/A<.95;let x0=0,x1=W,y0=0,y1=A;
  /* el espacio que queda libre entre el panel y los botones */
  if(r&&r.width){if(parado){y0=VISTA.on==='titulo'?88:0;y1=Math.max(y0+80,r.top);}else if(r.left<W-r.right)x0=r.right;else x1=r.left;}
  if(!parado){if(b&&b.height)y1=b.top;if(VISTA.on==='perfil')y1=A-54;}
  const h=c.def.h||1.84,tan=Math.tan(cam.fov*Math.PI/360),ve=lerp(h*1.32,h*.62,k),an=lerp(h*.62,h*.52,k),d=Math.min(9.5,Math.max(ve*A/(y1-y0),an*A/(x1-x0))/(2*tan)),y=h*lerp(.555,.83,k);
  cam.aspect=W/A;cam.position.set(0,y+lerp(.075,.05,k)*d,d);cam.lookAt(vv_p.set(0,y,0));cam.setViewOffset(W,A,(W-x0-x1)/2,(A-y0-y1)/2,W,A);MIR.G.userData.tick(dt);sacarMini();}
function vistaDibuja(){const W=innerWidth,A=innerHeight,pr=Math.min(renderer.getPixelRatio()*(LOW?1.25:1),devicePixelRatio||1),m=MIR;if(m.w!==W||m.h!==A||m.pr!==pr){m.w=W;m.h=A;m.pr=pr;m.comp.setPixelRatio(pr);m.comp.setSize(W,A);}
  const t=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;m.comp.render();renderer.toneMapping=t;}
/* las fotos de los botones salen de a una por cuadro, para no trabar la pantalla */
const MINI_F={},MINI_Q=[];
function pideMini(D,zona){const k=zona+JSON.stringify([D.cuerpo,D.cara,D.pelo,D.gorro,D.aros]);if(!MINI_F[k]&&!MINI_Q.some(q=>q[0]===k))MINI_Q.push([k,D,zona]);return k;}
const imgMini=(D,zona)=>{const k=pideMini(D,zona);return `<img ${MINI_F[k]?`src="${MINI_F[k]}"`:`class="esp" data-mini="${esc(k)}"`} alt="">`;};
function sacarMini(){if(!MINI_Q.length)return;/* primero las que se están viendo */const B=$('cB').getBoundingClientRect(),ve=[...$('cB').querySelectorAll('img.esp')].find(i=>{const r=i.getBoundingClientRect();return r.bottom>B.top&&r.top<B.bottom;}),j=ve?MINI_Q.findIndex(q=>q[0]===ve.dataset.mini):0,q=MINI_Q.splice(Math.max(0,j),1)[0];MINI_F[q[0]]=fotoLisa(q[1],q[2],112);document.querySelectorAll('img.esp').forEach(i=>{if(i.dataset.mini===q[0]){i.src=MINI_F[q[0]];i.classList.remove('esp');}});}
/* girar al personaje con el dedo o el mouse, en el espacio libre */
function girable(el){el.addEventListener('pointerdown',e=>{if(e.target!==el&&!e.target.classList.contains('libre'))return;let x=e.clientX;el.setPointerCapture(e.pointerId);const mv=ev=>{VISTA.giro+=(ev.clientX-x)*.011;x=ev.clientX;},up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);};
  el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);});}
/* Probar muchos colores crea muchas texturas: al cerrar se borran las que nadie usa. */
function soltarTintes(){const uso=new Set();scene.traverse(o=>{if(o.isMesh)uso.add(o.material);});for(const k in MATC)if(k.includes('"piel"')||k.includes('"pelo"')||k.includes('"ojos"')||k.includes('"cinta"')||k.includes('"rostro"')||k.includes('"calvo"')){const m=MATC[k];if(!uso.has(m)){m.map&&m.map.dispose();m.dispose();delete MATC[k];}}
  const geo=new Set();scene.traverse(o=>{if(o.isMesh)geo.add(o.geometry);});for(const k in ROSTRO_GEO)if(!geo.has(ROSTRO_GEO[k])){ROSTRO_GEO[k].dispose();delete ROSTRO_GEO[k];}}

/* ---------- Aspecto completo del jugador ---------- */
const eqA=()=>ARMORS[S.eq.a]?S.eq.a:'ropa',aspectoCon=(fac,cls,gen,ap)=>elegible(gearLook(fac,cls,gen),fac,cls,gen,eqA(),ap);
const aspectoYo=()=>aspectoCon(S.fac,S.cls,S.gen,S.ap);
const conEq=(eq,f)=>{const v=S.eq;S.eq=eq;try{return f();}finally{S.eq=v;}};
const aspectoDe=d=>conEq({w:d.eq&&WEAPONS[d.eq.w]?d.eq.w:startW(d.cls,d.fac)[0],a:d.eq&&ARMORS[d.eq.a]?d.eq.a:'ropa'},()=>aspectoCon(d.fac,d.cls,d.gen,d.ap));

/* ---------- Creación ---------- */
const CR={fac:null,gen:'m',cls:'guerrero',w:'',ap:limpiaAp(),tab:'clase',editar:false};
const CR_TABS=[['clase','Clase'],['cuerpo','Cuerpo'],['pelo','Pelo'],['cara','Cara'],['ropa','Ropa']];
const crDef=()=>CR.editar?aspectoCon(S.fac,S.cls,S.gen,CR.ap):aspectoDe({fac:CR.fac,cls:CR.cls,gen:CR.gen,ap:CR.ap,eq:{w:CR.w,a:'ropa'}});
function openCreate(fac){Object.assign(CR,{fac,w:startW(CR.cls,fac)[0],ap:limpiaAp(),tab:'clase',editar:false});VISTA.giro=.12;VISTA.cerca=VISTA.k=0;
  $('create').classList.remove('hide','editar');$('title').classList.add('hide');$('cGo').textContent='Comenzar';drawCreate();verVista('crear',fac,crDef(),$('cBox'),$('cPie'));}
/* desde el inventario: cambiar cara, pelo y ropa sin tocar la clase */
function openAspecto(){Object.assign(CR,{fac:S.fac,cls:S.cls,gen:S.gen,w:S.eq.w,ap:limpiaAp(S.ap),tab:'cara',editar:true});$('perfP').classList.add('hide');$('create').classList.remove('hide');$('create').classList.add('editar');$('cGo').textContent='Guardar';VISTA.cerca=1;VISTA.panel=$('cBox');VISTA.abajo=$('cPie');const c=VISTA.ch;c.lock=0;c.play(c.base,{fade:.2});drawCreate();}
function drawCreate(){const F=FAC[CR.fac],nat=natL(CR.fac,CR.gen,CR.ap.x),ap=CR.ap,md=CR.fac==='mapuche',hex=n=>'#'+n.toString(16).padStart(6,'0'),f=CR.gen==='f';
  if(!startW(CR.cls,CR.fac).includes(CR.w)&&!CR.editar)CR.w=startW(CR.cls,CR.fac)[0];MINI_Q.length=0;
  $('cSub').textContent=CR.editar?S.name:F.name;$('cT').textContent=CR.editar?'Tu aspecto':'Crea tu personaje';
  $('cTabs').innerHTML=CR_TABS.filter(t=>!CR.editar||t[0]!=='clase').map(([k,t])=>`<button role="tab" aria-selected="${CR.tab===k}" class="${CR.tab===k?'on':''}" data-tab="${k}">${t}</button>`).join('');
  /* foto de cómo quedaría con otra opción: sin gorro, y solo con los colores elegidos */
  const foto=(zona,x)=>imgMini(lisoDe(CR.fac,CR.cls,CR.gen,'ropa',{x:ap.x,p:ap.p,c:ap.c,o:ap.o,h:zona==='todo'?0:ap.h,g:md?0:1,...x}),zona);
  const ops=(k,L)=>`<div class="ops">${L.map((t,i)=>`<button class="op${ap[k]===i?' on':''}" data-ap="${k}:${i}" aria-pressed="${ap[k]===i}">${t}</button>`).join('')}</div>`;
  const cols=(k,L,n0,n)=>`<div class="cols">${L.map((c,i)=>`<button class="co${ap[k]===i?' on':''}${i?'':' nat'}" data-ap="${k}:${i}" aria-pressed="${ap[k]===i}" aria-label="${n} ${i||'natural'}" style="--c:${hex(i?c:n0)}"></button>`).join('')}</div>`;
  const ras=(t,k,L,zona=k)=>lab(t)+`<div class="pei">${L.map((n,i)=>`<button class="cl${ap[k]===i?' on':''}" data-ap="${k}:${i}" aria-pressed="${ap[k]===i}">${foto(zona,{[k]:i})}<b>${n}</b></button>`).join('')}</div>`;
  const lab=t=>`<div class="lab">${t}</div>`;let h='';
  if(CR.tab==='clase'){h=`<div class="ops dos">${[['m','Hombre'],['f','Mujer']].map(([k,t])=>`<button class="op${CR.gen===k?' on':''}" data-g="${k}">${t}</button>`).join('')}</div>`
    +lab('Personaje listo')+LISTOS.map((L,i)=>i?`<button class="cla listo${ap.x===i?' on':''}" data-listo="${i}" aria-pressed="${ap.x===i}"><span class="ci">${imgMini(lisoDe(CR.fac,L.cls,L.gen,'ropa',{x:i,g:md?0:1}),'cara')}</span><span><b>${esc(L.n)}</b><small>${esc(L.d)}</small></span></button>`:'').join('')
    +lab('Clase')+Object.entries(CLASSES).map(([k,c])=>{const on=CR.cls===k,K=on&&heroKit(CR.fac,k,CR.gen);return `<button class="cla${on?' on':''}" data-c="${k}" aria-pressed="${on}"><span class="ci">${c.ic}</span><span><b>${esc(c.n[CR.fac][f?1:0])}</b>${on?`<small>${esc(md&&c.dm?c.dm:c.d)}</small><small class="hab"><i>${esc(K.skill.n)}</i><i>${esc(K.burst.n)}</i></small>`:''}</span></button>`;}).join('')
    +lab('Arma')+`<div class="pei">${startW(CR.cls,CR.fac).map(k=>`<button class="cl${CR.w===k?' on':''}" data-w="${k}"><img src="${fotoArma(k)}" alt=""><b>${esc(wName(k,CR.fac))}</b></button>`).join('')}</div><p class="ex">${esc(WEAPONS[CR.w].d)}</p>`;}
  else if(CR.tab==='pelo')h=ras('Peinado','h',PEINADOS.map(p=>p[1]),'todo')+lab('Color del pelo')+cols('c',PELOS,nat.pelo,'Pelo')+(f?'':ras('Barba','b',BARBAS.map(b=>b[1]),'cara'));
  else if(CR.tab==='cara'){const act=claveRostro(ap);h=lab('Caras listas')+`<div class="pei">${CARAS.map(([n,C],i)=>`<button class="cl${act===claveRostro(C)?' on':''}" data-cara="${i}">${foto('cara',Object.fromEntries(RASGOS.map(k=>[k,C[k]||0])))}<b>${n}</b></button>`).join('')}</div>`
      +ras('Forma de la cara','r',FORMAS)+ras('Ojos','j',OJOS_F)+lab('Color de ojos')+cols('o',OJOS,nat.ojos,'Ojos')+ras('Cejas','q',CEJAS)+ras('Nariz','n',NARICES)+ras('Boca','m',BOCAS)+ras('Detalles','d',DETALLES);}
  else if(CR.tab==='cuerpo')h=lab('Contextura')+ops('w',CONTEXTURAS)+lab('Estatura')+ops('e',ESTATURAS)+lab('Piel')+cols('p',PIELES,nat.piel,'Piel');
  else h=lab(md?'Trarilonko':'Gorro')+ops('g',(md?GORRAS.mapuche:GORRAS.criollo).map(g=>g[1]))+lab(md?'Color de los tejidos':'Color de la ropa')+cols('t',TELAS,CR.fac==='realistas'?0xb8323e:md?{guerrero:0x2f6f9f,cazador:0xb5344a,hierbatero:0x4f8a4a}[CR.cls]:0x2f6fb5,'Tela')+'<p class="ex">Cuando consigas armaduras, tu ropa va a cambiar con ellas.</p>';
  const B=$('cB'),st=B.dataset.t===CR.tab?B.scrollTop:0;B.dataset.t=CR.tab;B.innerHTML=h;B.scrollTop=st;
  const cambio=()=>{drawCreate();if(CR.editar)vestirVista();else ponerVista(crDef());};
  $('cTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{CR.tab=b.dataset.tab;VISTA.cerca=/pelo|cara/.test(CR.tab)?1:0;tone(620,.05,'triangle',.03);drawCreate();});
  B.querySelectorAll('[data-cara]').forEach(b=>b.onclick=()=>{const F=CARAS[+b.dataset.cara][1];for(const k of RASGOS)CR.ap[k]=F[k]||0;tone(700,.06,'triangle',.03);cambio();});
  B.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{CR.gen=b.dataset.g;CR.ap.x=0;if(CR.gen==='f')CR.ap.b=0;cambio();});
  B.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{CR.cls=b.dataset.c;CR.ap.x=0;cambio();});
  /* un toque deja listo al personaje; otro toque lo quita */
  B.querySelectorAll('[data-listo]').forEach(b=>b.onclick=()=>{const i=+b.dataset.listo,L=LISTOS[i];if(CR.ap.x===i)CR.ap.x=0;else{CR.ap=limpiaAp({x:i});CR.gen=L.gen;CR.cls=L.cls;CR.w=startW(L.cls,CR.fac)[0];}tone(760,.07,'triangle',.04);cambio();});
  B.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{CR.w=b.dataset.w;cambio();});
  B.querySelectorAll('[data-ap]').forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.ap.split(':');CR.ap[k]=+i;tone(560+i*30,.05,'triangle',.03);cambio();});}
$('cDado').onclick=()=>{const az=n=>Math.floor(Math.random()*n),a=CR.ap;if(!CR.editar)a.x=0;a.h=az(PEINADOS.length);a.c=az(PELOS.length);a.p=az(PIELES.length);a.o=az(OJOS.length);a.t=az(TELAS.length);a.g=az(4);a.e=az(3);a.w=az(3);for(const k of RASGOS)a[k]=az(AP_MAX[k]);if(az(2))a.d=0;
  a.b=CR.gen==='m'&&az(3)===0?1+az(2):0;tone(700,.06);setTimeout(()=>tone(930,.08),70);drawCreate();if(CR.editar)vestirVista();else ponerVista(crDef());};
$('cBack').onclick=()=>{$('create').classList.add('hide');if(CR.editar){VISTA.cerca=0;vestirVista(aspectoYo());drawPerfil();$('perfP').classList.remove('hide');VISTA.panel=$('perfB');VISTA.abajo=null;return;}cerrarVista();$('title').classList.remove('hide');showNew(true);};
$('cGo').onclick=()=>{if(CR.editar){S.ap=limpiaAp(CR.ap);save();buildHero();tone(880,.1);$('cBack').onclick();return;}
  let n=$('cName').value.trim().slice(0,18);if(!n)n=CLASSES[CR.cls].n[CR.fac][CR.gen==='f'?1:0];tone(659,.12);const o={name:n,gen:CR.gen,cls:CR.cls,ap:limpiaAp(CR.ap),eq:{w:CR.w,a:'ropa'},inv:[...new Set([CR.w,'ropa'])]};cerrarVista();startGame(CR.fac,false,o);};
$('cName').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.target.blur();if(!isTouch)$('cGo').click();}});
girable($('create'));

/* ---------- Fotos de armas y armaduras para las casillas ---------- */
const FOTO={};
function fotos3D(lista){const falta=lista.filter(([k])=>!FOTO[k]);if(!falta.length)return;try{const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(128,128);r.toneMapping=THREE.ACESFilmicToneMapping;
    const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x8899aa,2.6));const dl=new THREE.DirectionalLight(0xfff2dd,2);dl.position.set(1,2,3);sc.add(dl);const cam=new THREE.PerspectiveCamera(24,1,.01,60);
    for(const [k,arma,marco] of falta){const o=arma();sc.add(o);o.updateMatrixWorld(true);const b=marco?marco(o):new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3()),R=b.getSize(new THREE.Vector3()).length()/2;cam.position.set(c.x,c.y,c.z+R/Math.sin(.209)*.92);cam.lookAt(c);r.render(sc,cam);FOTO[k]=r.domElement.toDataURL();sc.remove(o);}
    r.dispose();r.forceContextLoss();}catch(e){console.warn(e);}}
function armaSuelta(id){const w=WEAPONS[id],g=new THREE.Group();let o;
  if(w.vis==='sword')o=weaponFrom('Knight','1H_Sword');else if(w.vis==='axe')o=weaponFrom('Barbarian','1H_Axe');else if(w.vis==='staff')o=weaponFrom('Mage','2H_Staff');else if(w.vis==='bow')o=arcoNuevo(w.fino);
  else if(w.vis==='bolas'||w.vis==='honda'){o=boleadorasNuevas(w.vis==='honda');o.userData.poner(.55,.3);}
  else o=id.startsWith('lanza')?stickFrom(2.6,0xc9b27a):stickFrom(1.05,{canelo:0x6f8a4a,canelo2:0x4f7a34,varilla:0x9a5a3a}[id]||0x7a5232);
  if(id.startsWith('lanza')){const p=new THREE.Mesh(new THREE.ConeGeometry(.09,.42,5),tinta(0xd4dae2)),b=new THREE.Box3().setFromObject(o);p.position.set((b.min.x+b.max.x)/2,b.max.y+.16,(b.min.z+b.max.z)/2);const h=new THREE.Group();h.add(o,p);o=h;}
  o.rotation.z+=0;g.add(o);g.rotation.set(0,/bow/.test(w.vis)?-1.1:.35,/bolas|honda/.test(w.vis)?0:-.7);if(w.lvl){const a=new THREE.Mesh(new THREE.TorusGeometry(.13,.035,6,16),tinta(ORO));a.rotation.x=Math.PI/2;if(!/bolas/.test(w.vis))o.add(a);}return g;}
const listaArmas=()=>Object.keys(WEAPONS).map(id=>['w:'+id,()=>armaSuelta(id),id.startsWith('lanza')?g=>{const b=new THREE.Box3().setFromObject(g),s=b.getSize(new THREE.Vector3());b.min.x=b.max.x-s.x*.42;b.min.y=b.max.y-s.y*.42;return b;}:null]);
function fotoArma(id){if(!FOTO['w:'+id])fotos3D(listaArmas());return FOTO['w:'+id]||'';}
const claveRopa=id=>'a:'+id+S.fac+S.cls+S.gen+JSON.stringify(limpiaAp(S.ap));
function fotosRopa(ids){fotos3D(ids.map(id=>[claveRopa(id),()=>{const L=conEq({w:S.eq.w,a:id},aspectoYo);L.weapon=null;const c=new Char(L);scene.remove(c.g);c.update(.4);c.root.getObjectByName('cabeza').visible=false;c.g.rotation.y=.35;return c.g;},g=>{const b=new THREE.Box3();b.min.set(-.42,.5,-.1);b.max.set(.42,1.3,.1);return b;}]));}

/* ---------- Inventario: tu personaje con lo que lleva puesto, y todo lo que tienes en la mochila ---------- */
let PF={sel:null};
function openPerfil(){if(!playing||paused)return;paused=true;if(document.pointerLockElement)document.exitPointerLock();
  for(const k in partyChars)partyChars[k].visible=false;const c=partyChars.yo;c.visible=true;c.g.position.set(pl.x,pl.y,pl.z);
  abrirMirador();Object.assign(VISTA,{on:'perfil',ch:c,giro:.12,cerca:0,k:0,panel:$('perfB'),abajo:null});PF.sel=null;document.body.classList.add('vista');$('perfP').classList.remove('hide');drawPerfil();}
function closePerfil(){$('perfP').classList.add('hide');$('create').classList.add('hide');scene.add(partyChars.yo.g);cerrarVista();for(const k in partyChars)partyChars[k].visible=false;const c=activeC();c.visible=true;c.g.rotation.y=pl.face;c.g.position.set(pl.x,pl.y,pl.z);paused=false;camTgt.set(pl.x,pl.y+1.45,pl.z);if(!isTouch&&!mouseLocked)$('lock').classList.remove('hide');}
/* cambia la ropa del personaje que está en el mundo mientras se prueba */
function vestirVista(def){LOOK.yo=def||crDef();partyChars.yo.dispose();const c=partyChars.yo=VISTA.ch=new Char(LOOK.yo);c.conEstela(KIT.yo.range==='ranged'?0xffd27a:0xfff0b8);c.update(.4);}
function drawPerfil(){const m0=S.party.find(m=>m.id==='yo')||S.party[0],w=wpn(),def=armorDef(),pc=v=>Math.round(v*100)+'%',cn=CLASSES[S.cls].n[S.fac][S.gen==='f'?1:0];
  const armas=S.inv.filter(k=>WEAPONS[k]),ropas=S.inv.filter(k=>ARMORS[k]);fotosRopa(ropas);
  const foto=(k,id)=>k==='w'?fotoArma(id):FOTO[claveRopa(id)]||'',nombre=(k,id)=>k==='w'?wName(id,S.fac):armorName(id,S.fac),puesto=(k,id)=>(k==='w'?S.eq.w:S.eq.a)===id;
  $('pfN').textContent=S.name||'Tu personaje';$('pfS').textContent=`${cn} · Nivel ${m0.lvl}`;
  const est=[['Ataque',Math.round(atkOf(m0))],['Vida',maxHp(m0)],['Defensa',pc(def)],['Velocidad',pc(w.spd||1)]];if(w.reach)est.push(['Alcance',w.reach+' m']);if(w.stun)est.push(['Aturdir',pc(w.stun)]);if(w.heal&&w.heal!==1)est.push(['Curación',pc(w.heal)]);
  const items=[...armas.map(id=>['w',id]),...ropas.map(id=>['a',id])],sd=SIDE[S.fac];if(S.side===1&&S.sc.length)items.push(['m','m']);
  if(!PF.sel||!items.some(i=>i.join()===PF.sel.join()))PF.sel=['w',S.eq.w];const [sk,si]=PF.sel;
  const dif=(v,t)=>Math.abs(v)<.001?'<em>igual</em>':`<em class="${v>0?'up':'dn'}">${v>0?'▲':'▼'} ${t(Math.abs(v))}</em>`,lin=(n,v,d)=>`<span>${n} <b>${v}</b>${puesto(sk,si)||d===undefined?'':' '+d}</span>`;
  let det='';if(sk==='w'){const x=WEAPONS[si];det=lin('Ataque',(x.atk>=0?'+':'−')+Math.abs(x.atk),dif(x.atk-w.atk,v=>v))+lin('Velocidad',pc(x.spd),dif(x.spd-w.spd,pc))+(x.reach?lin('Alcance',x.reach+' m',dif(x.reach-w.reach,v=>v.toFixed(1)+' m')):'')+(x.stun?lin('Aturde',pc(x.stun)):'')+(x.heal&&x.heal!==1?lin('Curación',pc(x.heal)):'');}
  else if(sk==='a'){const x=ARMORS[si];det=lin('Defensa',pc(x.def),dif(x.def-def,pc));}
  const M=sk==='m',celda=([k,id])=>k==='m'?`<button class="ce${M?' on':''}" data-it="m:m"><span class="ic">📜</span><small>${S.sc.length}/5</small></button>`:`<button class="ce${sk===k&&si===id?' on':''}${puesto(k,id)?' eq':''}" data-it="${k}:${id}" aria-label="${esc(nombre(k,id))}"><img src="${foto(k,id)}" alt="" draggable="false"></button>`;
  const vac=Math.max(0,Math.ceil(Math.max(items.length,12)/6)*6-items.length);
  $('pfB').innerHTML=`<div class="est">${est.map(([n,v])=>`<div><small>${n}</small><b>${v}</b></div>`).join('')}</div>
    <div class="lab moc"><span>Mochila</span><span>${S.reales} reales</span></div><div class="gri">${items.map(celda).join('')}${'<div class="ce v"></div>'.repeat(vac)}</div>
    <div class="det"><div class="dt"><b>${esc(M?sd.item:nombre(sk,si))}</b><p>${esc(M?`Para la misión «${sd.title}».`:(sk==='w'?WEAPONS:ARMORS)[si].d)}</p><div class="dl">${det}</div></div>${M?'':puesto(sk,si)?'<span class="pst">Puesto</span>':'<button class="ok" id="pfEq">Equipar</button>'}</div>
    <p class="ex">Consigue más en el armero de la Plaza o con el rütrafe del lof.</p>`;
  S.mslot=S.mslot||[null,null];const cas=(t,cont,k)=>`<div class="cas" data-k="${k||''}"><div class="bx">${cont}</div><small>${esc(t)}</small></div>`;
  $('pfI').innerHTML=cas('Arma',`<img src="${foto('w',S.eq.w)}" alt="">`,'w')+cas('Armadura',`<img src="${foto('a',S.eq.a)}" alt="">`,'a');
  $('pfD').innerHTML=S.mslot.map(id=>id?cas(MYTHPOW[id].n,`<span class="ic">${MYTHPOW[id].ic}</span>`):cas('Vence a un mito','<span class="ic no">🔒</span>')).join('');
  const poner=(k,id)=>{if(k==='w')S.eq.w=id;else S.eq.a=id;PF.sel=[k,id];buildHero();VISTA.ch=partyChars.yo;VISTA.ch.visible=true;VISTA.ch.play('Cheer',{once:true});tone(740,.1,'triangle',.05);save();drawPerfil();};
  if($('pfEq'))$('pfEq').onclick=()=>poner(sk,si);
  $('pfB').querySelectorAll('[data-it]').forEach(b=>{const [k,id]=b.dataset.it.split(':');b.onclick=()=>{PF.sel=[k,id];tone(620,.04,'triangle',.03);const st=$('pfB').scrollTop;drawPerfil();$('pfB').scrollTop=st;};
    /* también se puede arrastrar hasta la casilla (con mouse, para no estorbar al deslizar en el celular) */
    if(k!=='m'&&!puesto(k,id))b.onpointerdown=e=>{if(e.pointerType!=='mouse')return;let g=null;const cs=$('pfI').querySelector(`[data-k="${k}"]`),x0=e.clientX,y0=e.clientY;
      const mv=ev=>{if(!g&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>8){g=document.createElement('div');g.className='ghost';g.innerHTML=`<img src="${foto(k,id)}" width="72" alt="">`;document.body.append(g);cs.classList.add('drop');}if(g){g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px';}};
      const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(!g)return;g.remove();cs.classList.remove('drop');const r=cs.getBoundingClientRect();if(Math.hypot(ev.clientX-(r.left+r.right)/2,ev.clientY-(r.top+r.bottom)/2)<90)poner(k,id);};addEventListener('pointermove',mv);addEventListener('pointerup',up);};});}
$('pfX').onclick=closePerfil;$('pfA').onclick=()=>openAspecto();girable($('perfP'));

/* ---------- Menú de inicio: eliges tu partida y ves a tu personaje ---------- */
let ELEGIDA=0;
function showContinue(){const el=$('cont'),slots=[1,2,3].map(loadSlot);
  if(!slots.some(Boolean)){SLOT=1;el.classList.add('hide');if(VISTA.on)cerrarVista();showNew(true);return;}
  if(!slots[ELEGIDA-1])ELEGIDA=slots[SLOT-1]?SLOT:slots.findIndex(Boolean)+1;showNew(false);
  const d=slots[ELEGIDA-1],cl=x=>CLASSES[x.cls].n[x.fac][x.gen==='f'?1:0];
  el.innerHTML=`<div class="par">${slots.map((x,i)=>x?`<button class="pa${i+1===ELEGIDA?' on':''}" data-s="${i+1}" style="--c:${FAC[x.fac].color}"><b>${esc(x.name||'Tu personaje')}</b><span>${esc(cl(x))} · Nivel ${x.party[0].lvl}</span><small>${esc(FAC[x.fac].name)}</small></button>`:`<button class="pa nu" data-n="${i+1}"><b>+ Nueva partida</b></button>`).join('')}</div>
    <button class="jugar" id="tJugar">Jugar</button><button class="borra" id="tBorra">Borrar a ${esc(d.name||'tu personaje')}</button>`;
  if(VISTA.on!=='titulo'){VISTA.giro=.12;VISTA.cerca=VISTA.k=0;}else VISTA.ch.dispose(),VISTA.ch=null;verVista('titulo',d.fac,aspectoDe(d),$('cont'));
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(+b.dataset.s===ELEGIDA)return;ELEGIDA=+b.dataset.s;tone(620,.05,'triangle',.04);showContinue();});
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{SLOT=+b.dataset.n;tone(523,.1);showNew(true);});
  $('tJugar').onclick=()=>{const d=loadSlot(ELEGIDA);if(!d)return;SLOT=ELEGIDA;tone(659,.1);cerrarVista();S=Object.assign(fresh(d.fac),d);startGame(d.fac,true);};
  $('tBorra').onclick=e=>{const x=e.target;if(!x.dataset.arm){x.dataset.arm=1;x.textContent='¿Seguro? Toca otra vez para borrar';return;}try{localStorage.removeItem('pv3d-save-'+ELEGIDA);}catch(er){}ELEGIDA=0;showContinue();};}
function showNew(v){$('title').classList.toggle('choosing',v);$('title').classList.toggle('heroe',!v);$('newWrap').classList.toggle('hide',!v);$('newNote').classList.add('hide');$('newBack').classList.toggle('hide',!v||!anySlot());$('cont').classList.toggle('hide',v);if(v&&VISTA.on==='titulo')cerrarVista();}
$('newBack').onclick=()=>showContinue();girable($('title'));
