/* =========================================================
   TU PERSONAJE EN GRANDE: menú de inicio, creación de personaje e inventario.
   Los tres usan la misma VISTA: el personaje de pie en el mundo y la cámara al frente, corrida para dejar lugar al panel.
   ========================================================= */
const VISTA={on:'',ch:null,x:0,z:0,cara:0,giro:.25,cerca:0,k:0,panel:null,t:0};
const LUGAR={criollo:[-7,30,Math.PI*.98],mapuche:[14,SZ+47,-2.45]};
const lugarDe=fac=>LUGAR[fac==='mapuche'?'mapuche':'criollo'];
/* se quitan de la vista los vecinos que estorban; vuelven solos al empezar a jugar */
function despejar(){for(const n of npcs)n.c.visible=Math.hypot(n.x-VISTA.x,n.z-VISTA.z)>9;for(const w of walkers)w.c.visible=Math.hypot(w.c.g.position.x-VISTA.x,w.c.g.position.z-VISTA.z)>11;}
function verVista(modo,fac,def,panel){const [x,z,f]=lugarDe(fac);Object.assign(VISTA,{on:modo,x,z,cara:f,panel});setZone(fac==='mapuche'?'sur':'stgo');ponerVista(def);despejar();document.body.classList.add('vista');}
function ponerVista(def){if(VISTA.ch&&VISTA.on!=='perfil')VISTA.ch.dispose();const c=VISTA.ch=new Char(def);c.g.position.set(VISTA.x,H(VISTA.x,VISTA.z),VISTA.z);c.update(.4);}
function cerrarVista(){if(VISTA.ch&&VISTA.on!=='perfil')VISTA.ch.dispose();VISTA.ch=null;VISTA.on='';VISTA.panel=null;camera.clearViewOffset();document.body.classList.remove('vista');soltarTintes();}
const vv_p=new THREE.Vector3();
function vistaTick(dt){const c=VISTA.ch;if(!c)return;VISTA.t+=dt;if(VISTA.on!=='perfil')c.update(dt);else if(c.lock<=0&&c.curName!==c.base)c.play(c.base);
  const g=c.g.position,alto=(c.def.h||1.75);c.g.rotation.y=VISTA.cara+VISTA.giro;VISTA.k+=(VISTA.cerca-VISTA.k)*Math.min(1,dt*6);const k=VISTA.k;
  const W=innerWidth,A=innerHeight,r=VISTA.panel&&VISTA.panel.getBoundingClientRect(),parado=W/A<.95;let ox=0,oy=0,libreW=W,libreH=A;
  if(r&&r.width){if(parado){const te=VISTA.on==='titulo'?88:0;libreH=Math.max(80,r.top-te);oy=(A-libreH)/2-te;}else if(r.left<W-r.right){libreW=W-r.right;ox=-(W-libreW)/2;}else{libreW=r.left;ox=(W-libreW)/2;}}
  /* la distancia sale del alto libre, y del ancho si es angosto */
  const tan=Math.tan(camera.fov*Math.PI/360),cab=CUERPOS[c.def.model]&&!CUERPOS[c.def.model].det?.62:.4,ve=lerp(alto*(cab>.5?1.62:1.38),alto*cab*1.55,k),an=lerp(alto*.95,alto*cab*1.5,k);
  const d=Math.max(ve*A/libreH,an*A/libreW)/(2*tan),y=g.y+lerp(alto*(cab>.5?.6:.5),alto*(cab>.5?.76:.87),k);
  camera.position.set(g.x+Math.sin(VISTA.cara)*d,y+lerp(.16,.03,k)*d*.5,g.z+Math.cos(VISTA.cara)*d);const su=H(camera.position.x,camera.position.z)+.25;if(camera.position.y<su)camera.position.y=su;
  camera.lookAt(vv_p.set(g.x,y,g.z));camera.setViewOffset(W,A,ox,oy,W,A);sky.position.copy(camera.position);
  sun.position.set(g.x+SUN.x*120,g.y+SUN.y*120,g.z+SUN.z*120);sun.target.position.copy(g);}
/* girar al personaje con el dedo o el mouse, en el espacio libre */
function girable(el){el.addEventListener('pointerdown',e=>{if(e.target!==el&&!e.target.classList.contains('libre'))return;let x=e.clientX;el.setPointerCapture(e.pointerId);const mv=ev=>{VISTA.giro+=(ev.clientX-x)*.011;x=ev.clientX;},up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);};
  el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);});}
/* Probar muchos colores crea muchas texturas: al cerrar se borran las que nadie usa. */
function soltarTintes(){const uso=new Set();scene.traverse(o=>{if(o.isMesh)uso.add(o.material);});for(const k in MATC)if(k.includes('"piel"')||k.includes('"pelo"')||k.includes('"ojos"')||k.includes('"cinta"')||k.includes('"rostro"')||k.includes('"calvo"')){const m=MATC[k];if(!uso.has(m)){m.map&&m.map.dispose();m.dispose();delete MATC[k];}}
  const geo=new Set();scene.traverse(o=>{if(o.isMesh)geo.add(o.geometry);});for(const k in ROSTRO_GEO)if(!geo.has(ROSTRO_GEO[k])){ROSTRO_GEO[k].dispose();delete ROSTRO_GEO[k];}}

/* ---------- Aspecto completo del jugador ---------- */
const aspectoYo=()=>conAspecto(gearLook(S.fac,S.cls,S.gen),S.fac,S.gen,S.ap);
const conEq=(eq,f)=>{const v=S.eq;S.eq=eq;try{return f();}finally{S.eq=v;}};
const aspectoDe=d=>conEq({w:d.eq&&WEAPONS[d.eq.w]?d.eq.w:startW(d.cls,d.fac)[0],a:d.eq&&ARMORS[d.eq.a]?d.eq.a:'ropa'},()=>conAspecto(gearLook(d.fac,d.cls,d.gen),d.fac,d.gen,d.ap));

/* ---------- Creación ---------- */
const CR={fac:null,gen:'m',cls:'guerrero',w:'',ap:limpiaAp(),tab:'clase',editar:false};
const CR_TABS=[['clase','Clase'],['cara','Cara'],['pelo','Pelo'],['cuerpo','Cuerpo'],['ropa','Ropa']];
const crDef=()=>CR.editar?conAspecto(gearLook(S.fac,S.cls,S.gen),S.fac,S.gen,CR.ap):aspectoDe({fac:CR.fac,cls:CR.cls,gen:CR.gen,ap:CR.ap,eq:{w:CR.w,a:'ropa'}});
function openCreate(fac){Object.assign(CR,{fac,w:startW(CR.cls,fac)[0],ap:limpiaAp(),tab:'clase',editar:false});VISTA.giro=.25;VISTA.cerca=VISTA.k=0;
  $('create').classList.remove('hide','editar');$('title').classList.add('hide');$('cGo').textContent='Comenzar';drawCreate();verVista('crear',fac,crDef(),$('cBox'));}
/* desde el inventario: cambiar cara, pelo y ropa sin tocar la clase */
function openAspecto(){Object.assign(CR,{fac:S.fac,cls:S.cls,gen:S.gen,w:S.eq.w,ap:limpiaAp(S.ap),tab:'cara',editar:true});$('perfP').classList.add('hide');$('create').classList.remove('hide');$('create').classList.add('editar');$('cGo').textContent='Guardar';VISTA.cerca=1;VISTA.panel=$('cBox');const c=VISTA.ch;c.lock=0;c.play(c.base,{fade:.2});drawCreate();}
let CR_MINI={k:'',f:{}};
function minisPelo(){const k=CR.fac+CR.gen+CR.cls;if(CR_MINI.k!==k){const base=Object.assign({},heroLook(CR.fac,CR.cls,CR.gen),{weapon:null,shield:null});base.ropa=undefined;const D={};PEINADOS.forEach(([n],i)=>{const L=conAspecto(base,CR.fac,CR.gen,{h:i,g:1});L.ropa=undefined;L.h=CUERPOS[L.model].det?1.62:1.05;D[n]=L;});CR_MINI={k,f:portraits(D)};}return CR_MINI.f;}
let CR_CARA={k:'',f:{}};
function minisCara(){const k=CR.fac+CR.gen+CR.cls;if(CR_CARA.k!==k){const base=Object.assign({},heroLook(CR.fac,CR.cls,CR.gen),{weapon:null,shield:null});base.ropa=undefined;const D={};CARAS.forEach(([,F],i)=>{const L=conAspecto(base,CR.fac,CR.gen,F);L.ropa=undefined;L.h=CUERPOS[L.model].det?2.1:1.15;D['c'+i]=L;});CR_CARA={k,f:portraits(D)};}return CR_CARA.f;}
function drawCreate(){const F=FAC[CR.fac],C=CLASSES[CR.cls],L=heroLook(CR.fac,CR.cls,CR.gen),K={...CUERPOS[L.model],nat:natDe(L.model)},ap=CR.ap,md=CR.fac==='mapuche',hex=n=>'#'+n.toString(16).padStart(6,'0');
  if(!startW(CR.cls,CR.fac).includes(CR.w)&&!CR.editar)CR.w=startW(CR.cls,CR.fac)[0];
  $('cSub').textContent=CR.editar?S.name:F.name;$('cT').textContent=CR.editar?'Tu aspecto':'Crea tu personaje';
  $('cTabs').innerHTML=CR_TABS.filter(t=>!CR.editar||t[0]!=='clase').map(([k,t])=>`<button role="tab" aria-selected="${CR.tab===k}" class="${CR.tab===k?'on':''}" data-tab="${k}">${t}</button>`).join('');
  const ops=(k,L)=>`<div class="ops">${L.map(([,t],i)=>`<button class="op${ap[k]===i?' on':''}" data-ap="${k}:${i}" aria-pressed="${ap[k]===i}">${t}</button>`).join('')}</div>`;
  const cols=(k,L,nat,n)=>`<div class="cols">${L.map((c,i)=>`<button class="co${ap[k]===i?' on':''}${i?'':' nat'}" data-ap="${k}:${i}" aria-pressed="${ap[k]===i}" aria-label="${n} ${i||'natural'}" style="--c:${hex(i?c:nat)}"></button>`).join('')}</div>`;
  const lab=t=>`<div class="lab">${t}</div>`;let h='';
  if(CR.tab==='clase'){h=`<div class="ops dos">${[['m','Hombre'],['f','Mujer']].map(([k,t])=>`<button class="op${CR.gen===k?' on':''}" data-g="${k}">${t}</button>`).join('')}</div>`
    +lab('Clase')+`<div class="cl3">${Object.entries(CLASSES).map(([k,c])=>`<button class="cl${CR.cls===k?' on':''}" data-c="${k}"><span class="ci">${c.ic}</span><b>${esc(c.n[CR.fac][CR.gen==='f'?1:0])}</b></button>`).join('')}</div><p class="ex">${esc(md&&C.dm?C.dm:C.d)}</p>`
    +lab('Arma')+`<div class="cl3">${startW(CR.cls,CR.fac).map(k=>`<button class="cl${CR.w===k?' on':''}" data-w="${k}"><img src="${fotoArma(k)}" alt=""><b>${esc(wName(k,CR.fac))}</b></button>`).join('')}</div><p class="ex">${esc(WEAPONS[CR.w].d)}</p>`;}
  else if(CR.tab==='pelo'){const M=minisPelo();h=lab('Peinado')+`<div class="pei">${PEINADOS.map(([n,t],i)=>`<button class="cl${ap.h===i?' on':''}" data-ap="h:${i}" aria-pressed="${ap.h===i}"><img src="${M[n]||''}" alt=""><b>${t}</b></button>`).join('')}</div>`+lab('Color del pelo')+cols('c',PELOS,K.nat.pelo,'Pelo')+(K.det&&CR.gen==='m'?lab('Barba')+ops('b',BARBAS):'');}
  else if(CR.tab==='cara'){const M=minisCara(),piel=ap.p?PIELES[ap.p]:K.nat.piel,pelo=ap.c?PELOS[ap.c]:K.nat.pelo,oj=ap.o?OJOS[ap.o]:K.nat.ojos,F0={};for(const k of RASGOS)F0[k]=ap[k];const act=claveRostro(F0);
    const ras=(t,k,L)=>lab(t)+`<div class="ras">${L.map((n,i)=>`<button class="cl${ap[k]===i?' on':''}" data-ap="${k}:${i}" aria-pressed="${ap[k]===i}">${dibujoCara(conBase(L.model,{...F0,[k]:i}),piel,pelo,oj)}<b>${n}</b></button>`).join('')}</div>`;
    h=lab('Caras listas')+`<div class="pei">${CARAS.map(([n,F],i)=>`<button class="cl${act===RASGOS.map(k=>F[k]||0).join('')?' on':''}" data-cara="${i}"><img src="${M['c'+i]||''}" alt=""><b>${n}</b></button>`).join('')}</div><p class="ex">Elige una y cámbiale lo que quieras aquí abajo.</p>`
      +ras('Forma de la cara','r',FORMAS)+ras('Ojos','j',OJOS_F)+lab('Color de ojos')+cols('o',OJOS,K.nat.ojos,'Ojos')+ras('Cejas','q',CEJAS)+ras('Nariz','n',NARICES)+ras('Boca','m',BOCAS)+ras('Detalles','d',DETALLES);}
  else if(CR.tab==='cuerpo')h=lab('Piel')+cols('p',PIELES,K.nat.piel,'Piel')+lab('Estatura')+ops('e',ESTATURAS.map(t=>['',t]))+(K.det?'<p class="ex">Modelo 3D creado con Meshy (CC BY 4.0).</p>':'');
  else h=lab(md?'Trarilonko':'Gorro')+ops('g',md?GORRAS.mapuche:GORRAS.criollo)+lab(md?'Color de la manta':K.det?'Color de la faja y el gorro':'Color de la ropa')+cols('t',TELAS,md?(L.rules[0].to):FCOL[CR.fac],'Tela')+'<p class="ex">Cuando consigas armaduras, tu ropa va a cambiar con ellas.</p>';
  const B=$('cB'),st=B.dataset.t===CR.tab?B.scrollTop:0;B.dataset.t=CR.tab;B.innerHTML=h;B.scrollTop=st;
  const cambio=()=>{drawCreate();if(CR.editar)vestirVista();else ponerVista(crDef());};
  $('cTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{CR.tab=b.dataset.tab;VISTA.cerca=/pelo|cara/.test(CR.tab)?1:0;tone(620,.05,'triangle',.03);drawCreate();});
  B.querySelectorAll('[data-cara]').forEach(b=>b.onclick=()=>{const F=CARAS[+b.dataset.cara][1];for(const k of RASGOS)CR.ap[k]=F[k]||0;tone(700,.06,'triangle',.03);cambio();});
  B.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{CR.gen=b.dataset.g;if(CR.gen==='f')CR.ap.b=0;cambio();});
  B.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{CR.cls=b.dataset.c;cambio();});
  B.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{CR.w=b.dataset.w;cambio();});
  B.querySelectorAll('[data-ap]').forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.ap.split(':');CR.ap[k]=+i;tone(560+i*30,.05,'triangle',.03);cambio();});}
$('cDado').onclick=()=>{const az=n=>Math.floor(Math.random()*n),a=CR.ap;a.h=az(PEINADOS.length);a.c=az(PELOS.length);a.p=az(PIELES.length);a.o=az(OJOS.length);a.t=az(TELAS.length);a.g=az(4);a.e=az(3);for(const k of RASGOS)a[k]=az(AP_MAX[k]);if(az(2))a.d=0;
  a.b=CR.gen==='m'&&az(3)===0?1+az(2):0;tone(700,.06);setTimeout(()=>tone(930,.08),70);drawCreate();if(CR.editar)vestirVista();else ponerVista(crDef());};
$('cBack').onclick=()=>{$('create').classList.add('hide');if(CR.editar){VISTA.cerca=0;vestirVista(aspectoYo());drawPerfil();$('perfP').classList.remove('hide');VISTA.panel=$('perfB');return;}cerrarVista();setZone('stgo');$('title').classList.remove('hide');showNew(true);};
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
function fotosRopa(ids){fotos3D(ids.map(id=>[claveRopa(id),()=>{const L=conEq({w:S.eq.w,a:id},aspectoYo);L.weapon=null;const c=new Char(L);scene.remove(c.g);c.update(.4);c.g.rotation.y=.35;return c.g;},g=>{const b=new THREE.Box3(),h=1.75;b.min.set(-.36,h*.3,-.1);b.max.set(.36,h*.78,.1);return b;}]));}

/* ---------- Inventario: tu personaje con lo que lleva puesto, y todo lo que tienes en la mochila ---------- */
let PF={sel:null};
function openPerfil(){if(!playing||paused)return;paused=true;if(document.pointerLockElement)document.exitPointerLock();
  for(const k in partyChars)partyChars[k].visible=false;const c=partyChars.yo;c.visible=true;c.g.position.set(pl.x,pl.y,pl.z);
  /* la cámara busca un lado despejado */
  const libre=a=>{let d=0;while(d<6&&!blocked(pl.x+Math.sin(a)*(d+.5),pl.z+Math.cos(a)*(d+.5),.3))d+=.5;return d;};let mejor=pl.face,md=-1;for(let i=0;i<12;i++){const a=pl.face+(i%2?-1:1)*Math.ceil(i/2)*.524,d=Math.min(5.5,libre(a));if(d>md+.4){md=d;mejor=a;}}
  Object.assign(VISTA,{on:'perfil',ch:c,cara:mejor,giro:.2,cerca:0,k:0,panel:$('perfB')});PF.sel=null;document.body.classList.add('vista');$('perfP').classList.remove('hide');drawPerfil();}
function closePerfil(){$('perfP').classList.add('hide');$('create').classList.add('hide');cerrarVista();for(const k in partyChars)partyChars[k].visible=false;const c=activeC();c.visible=true;c.g.rotation.y=pl.face;c.g.position.set(pl.x,pl.y,pl.z);paused=false;camTgt.set(pl.x,pl.y+1.45,pl.z);if(!isTouch&&!mouseLocked)$('lock').classList.remove('hide');}
/* cambia la ropa del personaje que está en el mundo mientras se prueba */
function vestirVista(def){LOOK.yo=def||crDef();partyChars.yo.dispose();const c=partyChars.yo=VISTA.ch=new Char(LOOK.yo);c.conEstela(KIT.yo.range==='ranged'?0xffd27a:0xfff0b8);c.g.position.set(pl.x,pl.y,pl.z);c.update(.4);}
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
  if(VISTA.on!=='titulo'){VISTA.giro=.25;VISTA.cerca=VISTA.k=0;}else VISTA.ch.dispose(),VISTA.ch=null;verVista('titulo',d.fac,aspectoDe(d),$('cont'));
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{if(+b.dataset.s===ELEGIDA)return;ELEGIDA=+b.dataset.s;tone(620,.05,'triangle',.04);showContinue();});
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{SLOT=+b.dataset.n;tone(523,.1);showNew(true);});
  $('tJugar').onclick=()=>{const d=loadSlot(ELEGIDA);if(!d)return;SLOT=ELEGIDA;tone(659,.1);cerrarVista();S=Object.assign(fresh(d.fac),d);startGame(d.fac,true);};
  $('tBorra').onclick=e=>{const x=e.target;if(!x.dataset.arm){x.dataset.arm=1;x.textContent='¿Seguro? Toca otra vez para borrar';return;}try{localStorage.removeItem('pv3d-save-'+ELEGIDA);}catch(er){}ELEGIDA=0;showContinue();};}
function showNew(v){$('title').classList.toggle('choosing',v);$('title').classList.toggle('heroe',!v);$('newWrap').classList.toggle('hide',!v);$('newNote').classList.add('hide');$('newBack').classList.toggle('hide',!v||!anySlot());$('cont').classList.toggle('hide',v);if(v&&VISTA.on==='titulo'){cerrarVista();setZone('stgo');}}
$('newBack').onclick=()=>showContinue();girable($('title'));
