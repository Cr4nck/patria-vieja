/* =========================================================
   EFECTOS DE BATALLA con Effekseer: chispas de sable, humo de cañón, impacto y polvo de caballos.
   Se bajan recién al empezar a jugar (web/efectos/). Mientras no estén, o si el equipo va lento,
   efecto() devuelve null y se ven los efectos de siempre: el juego nunca depende de esto.
   Los efectos se hacen con herramientas/efectos/hacer.py.
   ========================================================= */
const EFE={ctx:null,fx:{},vivos:[],pide:0,cal:0,luz:1,MAX:LOW?8:16};
const EFE_N={canon:150,impacto:90,sable:26,polvo:Infinity};   /* cuadros que dura cada uno */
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
/* ang: hacia dónde sale (como pl.face) · esc: tamaño · dura: cuadros, si se corta antes */
function efecto(n,x,y,z,{ang=0,esc=1,dura}={}){if(!efePuede()||EFE.vivos.length>=EFE.MAX||Math.hypot(x-pl.x,z-pl.z)>70)return null;
  const h=EFE.ctx.play(EFE.fx[n],x,y,z);h.setRotation(0,ang,0);if(esc!==1)h.setScale(esc,esc,esc);
  /* con brillo la imagen pasa después por el ajuste de luz y saldría más clara: se compensa */
  const k=EFE.luz*(directo()?1:.62);h.setAllColor(k*255,k*255,k*255,255);
  const e={h,t:dura||EFE_N[n]};EFE.vivos.push(e);efeM.visible=true;return e;}
/* deja de echar y espera a que se deshaga lo que ya salió */
function efectoFin(e){if(e&&e.t===Infinity){e.h.stopRoot();e.t=60;}}
function efectosTick(dt){if(!EFE.pide&&playing&&(EFE.cal+=dt)>2&&QMODE!=='baja')cargaEfectos();if(!EFE.vivos.length)return;const f=dt*60;
  for(let i=EFE.vivos.length-1;i>=0;i--){const e=EFE.vivos[i];if((e.t-=f)<=0){e.h.stop();EFE.vivos.splice(i,1);}}
  EFE.ctx.update(f);efeM.visible=EFE.vivos.length>0;}

/* ---------- Sables ---------- */
const conSable=()=>{const m=activeM();return m.id==='yo'?wpn().vis==='sword':LOOK[m.id]?.weapon==='sword';};
function chispaSable(x,z,y,esc=1){if(conSable()){const a=Math.atan2(x-pl.x,z-pl.z),d=Math.max(.7,Math.hypot(x-pl.x,z-pl.z)-.55);efecto('sable',pl.x+Math.sin(a)*d,y,pl.z+Math.cos(a)*d,{ang:a,esc});}}
