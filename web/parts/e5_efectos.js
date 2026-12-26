/* =========================================================
   EFECTOS DE BATALLA con Effekseer: chispas de sable, humo de cañón, impacto y polvo de caballos.
   Se bajan recién al empezar a jugar (web/efectos/). Mientras no estén, o si el equipo va lento,
   efecto() devuelve null y se ven los efectos de siempre: el juego nunca depende de esto.
   Los efectos se hacen con herramientas/efectos/hacer.py.
   ========================================================= */
const EFE={ctx:null,fx:{},vivos:[],pide:0,cal:0,luz:1,MAX:LOW?8:16};
const EFE_N={canon:150,impacto:90,tierra:75,cortina:165,sable:26,polvo:Infinity};   /* cuadros que dura cada uno */
/* los efectos se dibujan dentro de la escena, al final, para que casas y personajes los tapen */
const efeM=new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(9),3)),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}));
efeM.frustumCulled=false;efeM.renderOrder=9;efeM.visible=false;efeM.userData.noWarm=true;scene.add(efeM);
const efeV=new THREE.Vector4();
efeM.onAfterRender=(r,sc,cam)=>{if(!EFE.ctx||!EFE.vivos.length)return;const gl=r.getContext(),st=r.state,fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vao=gl.getParameter(gl.VERTEX_ARRAY_BINDING);r.getCurrentViewport(efeV);
  EFE.ctx.setProjectionMatrix(cam.projectionMatrix.elements);EFE.ctx.setCameraMatrix(cam.matrixWorldInverse.elements);EFE.ctx.draw();
  /* Effekseer deja la tarjeta gráfica a su manera: three.js vuelve a poner lo suyo y sigue con el mismo destino */
  st.reset();gl.bindVertexArray(vao);st.bindFramebuffer(gl.FRAMEBUFFER,fb);st.viewport(efeV);};
async function cargaEfectos(){EFE.pide=1;try{
    await new Promise((si,no)=>{const s=document.createElement('script');s.src='efectos/effekseer.min.js';s.onload=si;s.onerror=no;document.head.append(s);});
    const E=window.effekseer;await new Promise((si,no)=>E.initRuntime('efectos/effekseer.wasm',si,no));
    const c=E.createContext();c.init(renderer.getContext(),{instanceMaxCount:800,squareMaxCount:1600});c.setRestorationOfStatesFlag(false);
    const fx={};await Promise.all(Object.keys(EFE_N).map(n=>new Promise((si,no)=>{fx[n]=c.loadEffect('efectos/'+n+'.efk',1,si,no);})));
    renderer.resetState();EFE.fx=fx;EFE.ctx=c;
    for(const n in fx)efecto(n,pl.x,pl.y-30,pl.z,{dura:4});   /* se dibujan una vez bajo tierra, para que el primero de verdad no pegue un tirón */
  }catch(e){EFE.ctx=null;renderer.resetState();}}
/* si el equipo ya tuvo que bajar la calidad dos veces, o se eligió calidad baja, no se usan */
const efePuede=()=>EFE.ctx&&QMODE!=='baja'&&QA.drops<2;
/* ang: hacia dónde sale (como pl.face) · esc: tamaño · dura: cuadros, si se corta antes
   sigue: a quién acompaña (algo con x, z) · corta: a los cuántos cuadros deja de echar */
function efecto(n,x,y,z,{ang=0,esc=1,dura,sigue,corta}={}){if(!efePuede()||EFE.vivos.length>=EFE.MAX||Math.hypot(x-pl.x,z-pl.z)>70)return null;
  const h=EFE.ctx.play(EFE.fx[n],x,y,z);h.setRotation(0,ang,0);if(esc!==1)h.setScale(esc,esc,esc);
  /* con brillo la imagen pasa después por el ajuste de luz y saldría más clara: se compensa */
  const k=EFE.luz*(directo()?1:.62);h.setAllColor(k*255,k*255,k*255,255);
  const e={h,t:dura||EFE_N[n],sigue,corta};EFE.vivos.push(e);efeM.visible=true;return e;}
/* deja de echar y espera a que se deshaga lo que ya salió */
function efectoFin(e){if(e&&e.t===Infinity){e.h.stopRoot();e.t=60;}}
function efectosTick(dt){if(playing){salvasTick(dt);manadaTick(dt);}if(!EFE.pide&&playing&&(EFE.cal+=dt)>2&&QMODE!=='baja')cargaEfectos();if(!EFE.vivos.length)return;const f=dt*60;
  for(let i=EFE.vivos.length-1;i>=0;i--){const e=EFE.vivos[i];if(e.sigue)e.h.setLocation(e.sigue.x,(e.sigue===pl?pl.y:H(e.sigue.x,e.sigue.z))+.05,e.sigue.z);if(e.corta&&(e.corta-=f)<=0){e.corta=0;e.sigue=null;efectoFin(e);}if((e.t-=f)<=0){e.h.stop();EFE.vivos.splice(i,1);}}
  EFE.ctx.update(f);efeM.visible=EFE.vivos.length>0;}

/* ---------- Sables, lanzas y hachas: metal contra metal (la macana es de madera) ---------- */
const METAL=/^(sword|lance|axe)$/,conSable=()=>{const m=activeM();return METAL.test(m.id==='yo'?wpn().vis:LOOK[m.id]?.weapon||'');};
function chispaSable(x,z,y,esc=1){if(conSable()){const a=Math.atan2(x-pl.x,z-pl.z),d=Math.max(.7,Math.hypot(x-pl.x,z-pl.z)-.55);efecto('sable',pl.x+Math.sin(a)*d,y,pl.z+Math.cos(a)*d,{ang:a,esc});}}
/* polvo que levanta alguien que embiste; tierra que salta con un golpe fuerte */
const estela=(o,cuadros,esc=1.3)=>efecto('polvo',o.x,H(o.x,o.z)+.05,o.z,{esc,sigue:o,corta:cuadros});
const golpeTierra=(x,z,esc=1,y=H(x,z))=>efecto('tierra',x,y+.1,z,{esc});

/* ---------- Salvas: cañones que ya estaban en el Castillo San José y en el campamento de Talca. Solo se ven: no pegan ---------- */
const SALVAS=[...[-6,0,6].map(x=>({x:CASTILLO.x+x,y:()=>CASTILLO.h+.95,z:CASTILLO.z-13.4,ang:Math.PI})),...[2,8].map(a=>({x:TCAMPO.x+a,y:()=>H(TCAMPO.x+a,TCAMPO.z+15)+1.05,z:TCAMPO.z+15.6,ang:0}))];
let salvaT=5,salvaI=0;
function salvasTick(dt){if((salvaT-=dt)>0)return;salvaT=1;const L=SALVAS.filter(c=>Math.hypot(c.x-pl.x,c.z-pl.z)<58);if(!L.length||paused||EFE.vivos.length>EFE.MAX-4)return;
  const c=L[salvaI++%L.length];if(!efecto('canon',c.x,c.y(),c.z,{ang:c.ang}))return;salvaT=salvaI%L.length?1.6:14+rnd()*8;   // una tanda y después silencio
  tone(58,.4,'sawtooth',.05*clamp(1.2-Math.hypot(c.x-pl.x,c.z-pl.z)/58,.2,1),-20);}

/* ---------- Caballos al galope: dan vueltas por fuera del corral del Wallmapu. No chocan con nadie ---------- */
function galopa(c,f){c.g.rotation.z=Math.sin(f)*.07;c.head.rotation.z=-.2-Math.sin(f)*.12;c.patas.forEach((p,k)=>{p.rotation.z=Math.sin(f+(k<2?0:2.2)+(k%2)*.6)*.85;});return Math.abs(Math.sin(f*.5))*.28;}
const MANADA=[];
function manadaTick(dt){const cerca=ZONE==='sur'&&Math.hypot(CORRAL.x-pl.x,CORRAL.z-pl.z)<(LOW?85:120);
  if(cerca&&!MANADA.length)for(let i=0;i<(LOW?2:3);i++){const c=caballo([0x6a3e22,0xe8e0d0,0x2a2220][i]);if(LOW)c.g.traverse(o=>{o.castShadow=false;});c.a=-i*.26;c.i=i;scene.add(c.g);MANADA.push(c);}
  for(const c of MANADA){c.g.visible=cerca;if(!cerca){efectoFin(c.e);c.e=null;continue;}if(paused)continue;
    const rx=19+c.i*.7,rz=15+c.i*.7;c.a+=9.5*dt/Math.hypot(rx*Math.sin(c.a),rz*Math.cos(c.a));c.x=CORRAL.x+Math.cos(c.a)*rx;c.z=CORRAL.z+Math.sin(c.a)*rz;
    c.g.position.set(c.x,H(c.x,c.z)+galopa(c,T*13+c.i*1.9),c.z);c.g.rotation.y=Math.atan2(-Math.cos(c.a)*rz,-Math.sin(c.a)*rx);
    if(!c.e||c.e.t<=0||c.e.t<=60)c.e=efecto('polvo',c.x,H(c.x,c.z)+.05,c.z,{esc:1.5,sigue:c});}}
