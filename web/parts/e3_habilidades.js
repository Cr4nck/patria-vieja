/* =========================================================
   HABILIDADES: efectos dibujados (suelo, cúpula, tajo, luz, chispas, sombras),
   ataques en movimiento, golpe en picada y habilidades por clase.
   Todo sale de grupos que se reutilizan, para que ande fluido en el celular.
   ========================================================= */
const VFX={todos:[]};
const VERT='varying vec2 u;varying vec3 vN,vV;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}';
const RUIDO='float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}';
const vfxMat=frag=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{k:{value:0},c:{value:new THREE.Color()},m:{value:0},q:{value:0},t:{value:0}},vertexShader:VERT,fragmentShader:'varying vec2 u;varying vec3 vN,vV;uniform float k,m,q,t;uniform vec3 c;'+RUIDO+'void main(){'+frag+'\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
function grupo(nombre,cuantos,geo,frag){const mat=vfxMat(frag),L=[];for(let i=0;i<cuantos;i++){const o=new THREE.Mesh(geo,i?mat.clone():mat);o.visible=false;o.frustumCulled=false;o.renderOrder=3;scene.add(o);L.push({o,t:1,life:0,on:false});}VFX[nombre]=L;VFX.todos.push(...L);}
/* suelo: m=0 onda que se abre · 1 zona que dura · 2 grietas */
grupo('suelo',LOW?9:14,new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),`vec2 p=u*2.-1.;float r=length(p),a=atan(p.y,p.x),al=0.;vec3 col=c;if(r>1.)discard;
  if(m<.5){float e=1.-pow(1.-k,3.),w=.34*(1.-k)+.03;float d=n(vec2(a*5.,k*3.))*.1;al=smoothstep(e-w,e-.02,r+d)*step(r,e)*(1.-k*k);col=mix(c,vec3(1.),smoothstep(e-.09,e-.02,r)*.8);}
  else if(m<1.5){float s=smoothstep(0.,.06,k)*smoothstep(1.,.92,k);float an=smoothstep(.9,.93,r)*smoothstep(1.,.98,r);float ra=step(.55,fract(a*2.5465+t*.35))*smoothstep(.78,.8,r)*smoothstep(.86,.84,r);float on=smoothstep(.12,0.,abs(fract(r*1.5-t*.6)-.5))*(1.-r)*.5;al=(an*.95+ra*.8+on*.7+.06+.1*r)*s;col=mix(c,vec3(1.),an*.45);}
  else{float g=abs(n(vec2(a*3.5+q*9.,r*1.5))-.5);float l=smoothstep(.085*(1.-r),0.,g);float ab=step(r,min(1.,k*7.));al=l*ab*(1.-k*k);col=mix(vec3(.16,.09,.06),c,smoothstep(.35,0.,k)*.9);al+=.28*smoothstep(1.,.2,r)*ab*(1.-k)*.6;}
  gl_FragColor=vec4(col,al);`);
grupo('domo',LOW?3:5,new THREE.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI/2),`float f=pow(1.-abs(dot(vN,vV)),2.2);float b=smoothstep(.44,.5,n(vec2(u.x*14.+t*.7,u.y*5.-t*1.3)))*.22;float s=smoothstep(0.,.08,k)*(1.-smoothstep(.75,1.,k));float base=smoothstep(.12,0.,u.y)*.6;gl_FragColor=vec4(mix(c,vec3(1.),f*.75),(f*.9+b+base*.8)*s);`);for(const e of VFX.domo)e.o.material.side=THREE.FrontSide;   // desde adentro no tapa la vista
/* tajo: media luna que barre; q = cuánto gira (en vueltas) */
grupo('tajo',LOW?7:10,(()=>{const g=new THREE.RingGeometry(.34,1,56,3),p=g.attributes.position,v=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);v.setXY(i,(i%57)/56,(Math.hypot(x,y)-.34)/.66);}g.rotateX(-Math.PI/2);return g;})(),`float a=u.x/q;if(a>1.)discard;float e=1.-pow(1.-min(1.,k*1.5),2.);float cola=smoothstep(e-.62,e,a)*step(a,e);float fino=mix(.55,.05,cola);float al=cola*smoothstep(fino,fino+.18,u.y)*smoothstep(1.,.95,u.y)*(1.-smoothstep(.55,1.,k));float ray=n(vec2(u.y*16.,a*3.));al*=.65+.5*ray;gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.72,.97,u.y)*cola*.85),al);`);
grupo('pilar',LOW?3:5,new THREE.CylinderGeometry(1,1,1,28,1,true).translate(0,.5,0),`float s=smoothstep(0.,.12,k)*(1.-smoothstep(.55,1.,k));float r=smoothstep(.5,.72,n(vec2(u.x*22.,u.y*2.-t*2.6)));float f=pow(1.-u.y,1.5);gl_FragColor=vec4(mix(c,vec3(1.),r*.35),(f*.35+r*f*.7)*s);`);
/* rayo recto, del que dispara al blanco */
grupo('rayo',2,new THREE.CylinderGeometry(1,1,1,10,1,true).rotateX(Math.PI/2).translate(0,0,.5),`float s=1.-smoothstep(.15,1.,k);float r=smoothstep(.3,.8,n(vec2(u.x*8.,u.y*14.-t*8.)));gl_FragColor=vec4(mix(c,vec3(1.),.35+r*.5),s*(.55+r*.45));`);
function saca(nombre,x,y,z,col,life){const L=VFX[nombre];let e=L.find(q=>!q.on);if(!e){e=L[0];for(const q of L)if(q.t/q.life>e.t/e.life)e=q;}e.on=true;e.t=0;e.life=life;e.sigue=null;e.crece=null;e.gira=0;e.sube=0;e.o.visible=true;e.o.position.set(x,y,z);e.o.rotation.set(0,0,0);e.o.scale.set(1,1,1);const U=e.o.material.uniforms;U.c.value.set(col);U.k.value=0;U.q.value=rnd();return e;}
function vfxSuelo(x,z,col,r,life=.6,m=0,y){const e=saca('suelo',x,(y??Math.max(H(x,z),pl.ground?-99:H(x,z)))+.14,z,col,life);e.o.scale.set(r,1,r);e.o.material.uniforms.m.value=m;if(m===2)e.o.rotation.y=rnd()*6;return e;}
function vfxDomo(x,y,z,col,r,life,sigue){const e=saca('domo',x,y,z,col,life);e.o.scale.setScalar(r);e.sigue=sigue;return e;}
/* yaw: hacia dónde pega · tilt: inclinación del corte · vueltas: .5 media luna, 1 giro completo */
function vfxTajo(x,y,z,yaw,{r=2.6,tilt=0,vueltas=.5,col=0xffe6a0,life=.3,der=1,sigue,cabeceo=0}={}){const e=saca('tajo',x,y,z,col,life);e.o.material.uniforms.q.value=vueltas;e.o.rotation.set(cabeceo,yaw-Math.PI/2+(der>0?-1:1)*(vueltas<1?Math.PI*vueltas:0),tilt,'YXZ');e.o.scale.set(r,1,r*der);e.sigue=sigue;return e;}
function vfxPilar(x,y,z,col,r,h,life,sigue){const e=saca('pilar',x,y,z,col,life);e.o.scale.set(r,h,r);e.sigue=sigue;return e;}
function vfxRayo(a,b,col,w,life){const e=saca('rayo',a.x,a.y,a.z,col,life);e.o.scale.set(w,w,a.distanceTo(b));e.o.lookAt(b);return e;}

/* ---------- Chispas: un solo dibujo para todas ---------- */
const NCH=LOW?220:420,CH={i:0,p:new Float32Array(NCH*3),c:new Float32Array(NCH*3),s:new Float32Array(NCH),a:new Float32Array(NCH),k:new Float32Array(NCH),d:Array.from({length:NCH},()=>({t:1,life:0,v:new THREE.Vector3(),g:0,s:0,fr:0}))};
{const g=new THREE.BufferGeometry();for(const [n,a,s] of [['position',CH.p,3],['color',CH.c,3],['tam',CH.s,1],['alfa',CH.a,1],['tipo',CH.k,1]])g.setAttribute(n,new THREE.BufferAttribute(a,s).setUsage(THREE.DynamicDrawUsage));
  CH.m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alto:{value:700}},
    vertexShader:'attribute vec3 color;attribute float tam,alfa,tipo;varying vec3 c;varying float a,k;uniform float alto;void main(){c=color;a=alfa;k=tipo;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=tam*alto/max(.5,-p.z);}',
    /* 0 estrella · 1 nubecita · 2 hoja · 3 humo grande */
    fragmentShader:`varying vec3 c;varying float a,k;void main(){if(a<=.003)discard;vec2 p=gl_PointCoord*2.-1.;float r=length(p),al;vec3 col=c;
      if(k<.5){float s=abs(p.x*p.y)*9.+r*r*.7;al=smoothstep(.55,.35,s)*step(r,1.);col=mix(c,vec3(1.),smoothstep(.4,0.,r));}
      else if(k<1.5)al=smoothstep(1.,.72,r)*.85;
      else if(k<2.5){vec2 q=vec2(p.x+p.y,p.y-p.x)*.7071;al=smoothstep(.06,0.,abs(q.x)-.42*(1.-q.y*q.y));col*=.8+.45*step(0.,q.x);}
      else{al=smoothstep(1.,.35,r)*.62;col*=.82+.25*smoothstep(.6,-.6,p.y);}
      gl_FragColor=vec4(col,al*a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));CH.m.frustumCulled=false;CH.m.renderOrder=4;scene.add(CH.m);}
const chC=new THREE.Color();
function chispas(x,y,z,{n=8,col=0xffe08a,v=3,up=0,g=-6,life=.6,size=.35,kind=0,r=0,cono,fr=1.5}={}){if(LOW&&n>8)n=Math.ceil(n*.65);
  for(let j=0;j<n;j++){const i=CH.i=(CH.i+1)%NCH,d=CH.d[i],a=rnd()*6.28,b=rnd()*1.5-.35,q=v*(.5+rnd()*.7);d.t=0;d.life=life*(.7+rnd()*.5);d.g=g;d.s=size*(.7+rnd()*.6);d.fr=fr;
    if(cono!==undefined)d.v.set(Math.sin(cono+(rnd()-.5)*1.1)*q,rnd()*q*.5+up,Math.cos(cono+(rnd()-.5)*1.1)*q);else d.v.set(Math.cos(a)*Math.cos(b)*q,Math.sin(b)*q+up,Math.sin(a)*Math.cos(b)*q);
    const rr=r*Math.sqrt(rnd());CH.p[i*3]=x+Math.cos(a)*rr;CH.p[i*3+1]=y;CH.p[i*3+2]=z+Math.sin(a)*rr;chC.set(Array.isArray(col)?col[(rnd()*col.length)|0]:col);chC.toArray(CH.c,i*3);CH.k[i]=kind;CH.a[i]=1;}}
/* ---------- Sombras que quedan atrás al esquivar o cargar ---------- */
const FANT=[];
function fantasma(c,col){let f=FANT.find(q=>q.t>=1&&q.c===c);if(!f){if(FANT.length>=(LOW?3:5)){f=FANT.reduce((a,b)=>a.t>b.t?a:b);if(f.c!==c){for(const m of f.ms){scene.remove(m);m.skeleton.dispose();}FANT.splice(FANT.indexOf(f),1);f=null;}}
    if(!f){f={c,t:1,mat:new THREE.MeshBasicMaterial({transparent:true,depthWrite:false}),ms:[]};c.root.traverse(o=>{if(!o.isSkinnedMesh||c.outs.includes(o)||!o.visible)return;const s=new THREE.Skeleton(o.skeleton.bones,o.skeleton.boneInverses),m=new THREE.SkinnedMesh(o.geometry,f.mat);s.update=()=>{};m.bind(s,o.bindMatrix);m.frustumCulled=false;m.matrixAutoUpdate=false;m.userData.de=o;m.renderOrder=2;scene.add(m);f.ms.push(m);});FANT.push(f);}}
  f.t=0;f.mat.color.set(col);c.g.updateMatrixWorld(true);for(const m of f.ms){const o=m.userData.de,s=m.skeleton;THREE.Skeleton.prototype.update.call(o.skeleton);s.boneMatrices.set(o.skeleton.boneMatrices.subarray(0,s.boneMatrices.length));if(s.boneTexture)s.boneTexture.needsUpdate=true;m.matrix.copy(o.matrixWorld);m.matrixWorldNeedsUpdate=true;m.visible=true;}}

/* ---------- Levantar a los rivales ---------- */
function lanzar(f,v){if(f.boss||f.world||f.elite||f.state==='down')return;f.vAlt=v;f.stun=Math.max(f.stun,.35);}
function vfxTick(dt){
  for(const e of VFX.todos){if(!e.on)continue;e.t+=dt;const k=e.t/e.life;if(k>=1){e.on=false;e.o.visible=false;continue;}const U=e.o.material.uniforms;U.k.value=k;U.t.value=T;
    if(e.sigue)e.o.position.set(e.sigue.x,e.sigue.y+(e.dy||0),e.sigue.z);if(e.avanza)e.o.position.addScaledVector(e.avanza,dt);if(e.crece)e.o.scale.multiplyScalar(1+e.crece*dt);}
  let vivo=false;for(let i=0;i<NCH;i++){const d=CH.d[i];if(d.t>=1&&CH.a[i]===0)continue;d.t+=dt/(d.life||1);if(d.t>=1){d.t=1;CH.a[i]=0;vivo=true;continue;}vivo=true;const fr=Math.max(0,1-dt*d.fr);d.v.x*=fr;d.v.z*=fr;d.v.y=d.v.y*fr+d.g*dt;CH.p[i*3]+=d.v.x*dt;CH.p[i*3+1]+=d.v.y*dt;CH.p[i*3+2]+=d.v.z*dt;
    const t=d.t,h=CH.k[i];CH.s[i]=d.s*(h===1||h===3?.55+t*.9:1-t*.55);CH.a[i]=t<.1&&h===3?t*10:h===0||h===2?Math.min(1,(1-t)*2.5):1-t*t;}
  if(vivo)for(const n of ['position','color','tam','alfa','tipo'])CH.m.geometry.attributes[n].needsUpdate=true;CH.m.material.uniforms.alto.value=renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360));CH.m.visible=vivo;
  for(const f of FANT){if(f.t>=1)continue;f.t+=dt/.32;f.mat.opacity=.5*(1-f.t);if(f.t>=1)for(const m of f.ms)m.visible=false;}
  for(const f of foes){if(f.vAlt||f.alt>0){f.vAlt=(f.vAlt||0)-27*dt;f.alt=Math.max(0,(f.alt||0)+f.vAlt*dt);if(f.alt>0){f.stun=Math.max(f.stun,.15);}else{f.vAlt=0;chispas(f.x,f.c.g.position.y+.1,f.z,{n:5,col:0xe6d3ad,v:2.4,up:.4,g:.6,life:.45,size:.45,kind:1});}f.c.root.position.y=f.alt;}
    if(f.apl>0){f.apl=Math.max(0,f.apl-dt*6);const q=Math.sin(f.apl*3.14)*.16;f.c.g.scale.set(1+q,1-q,1+q);}}}

/* ---------- Ataque: se guarda el botón, se camina pegando y el tercer golpe remata ---------- */
const enCuerpo=k=>k.range==='melee';
function comboTick(dt,c){if(pl.guarda>0){pl.guarda-=dt;if(c.lock<=.12&&pl.dash<=0){pl.guarda=0;attack();}}
  if(pl.pica){pl.inv=Math.max(pl.inv,.1);pl.picaT=(pl.picaT||0)-dt;if(pl.picaT<0){pl.picaT=.05;pl.sombra=.05;}}}
/* golpe en picada: atacar en el aire con un arma de mano */
function picada(c){pl.pica=true;pl.picaY=pl.y;pl.vy=4.5;pl.giro=0;if(pl.glide)cerrarPoncho();c.play('1H_Melee_Attack_Chop',{once:true,speed:.75,lock:3});SFX.swing();setTimeout(()=>{if(pl.pica)pl.vy=-26;},130);}
function caerPicada(){pl.pica=false;const c=activeC(),h=Math.max(0,pl.picaY-pl.y),r=Math.min(5.2,3+h*.12),mult=Math.min(3.2,1.5+h*.09);c.lock=.24;sacudir(Math.min(.5,.26+h*.012));frenar(.05);
  vfxSuelo(pl.x,pl.z,0xffd25a,r+.8,.5,0,pl.y);vfxSuelo(pl.x,pl.z,0xffa030,r*.8,1.5,2,pl.y);if(!golpeTierra(pl.x,pl.z,.8+h*.05,pl.y))chispas(pl.x,pl.y+.2,pl.z,{n:16,col:0xe6d3ad,v:6,up:1,g:-3,life:.7,size:.7,kind:1});chispas(pl.x,pl.y+.4,pl.z,{n:12,col:0xffd84a,v:7,up:2,life:.5});
  tone(85,.3,'sawtooth',.08,-45);tone(180,.16,'square',.05,-90);if(OPT.vib&&navigator.vibrate)try{navigator.vibrate(40);}catch(e){}
  for(const f of foes){if(f.state==='down'||Math.abs(f.c.g.position.y-pl.y)>3||Math.hypot(f.x-pl.x,f.z-pl.z)>r)continue;damageFoe(f,mult,.5);lanzar(f,7);}}
function attack(){const c=activeC(),m=activeM();if(paused||pl.trepa||pl.sube||pl.pica||blk.on)return;const k=KIT[m.id];if(c.lock>.12||pl.dash>0){pl.guarda=.28;return;}
  if(!pl.ground&&enCuerpo(k)){if(pl.y-suelo(pl.x,pl.z)>1.1)picada(c);else pl.guarda=.2;return;}
  if(pl.glide)cerrarPoncho();if(!pl.ground)pl.flota=.35;
  if(pl.comboT<=0)pl.combo=0;const ci=pl.combo%3;pl.combo++;pl.comboT=1.1;pl.corre=false;
  const W=m.id==='yo'?wpn():null,sp=W?W.spd:1,st=W&&W.stun||0;
  if(k.range==='ranged'){const f=faceFoe(18);c.play('Spellcast_Shoot',{once:true,speed:1.6*sp});SFX.swing();setTimeout(()=>{shoot(f);chispas(pl.x+Math.sin(pl.face)*.8,pl.y+1.3,pl.z+Math.cos(pl.face)*.8,{n:5,col:[0x8af08a,0xffe58a],v:3,cono:pl.face,life:.35,size:.3});},220/sp);return;}
  if(k.range==='bolt'){const f=faceFoe(22);const th=k.bolas||k.sling;const ms=poseTiro(c,th?'Tiro_Giro':'Tiro_Arco',sp);setTimeout(()=>{tone(900,.06,'triangle',.04,-500);shoot(f,true);chispas(pl.x+Math.sin(pl.face)*.9,pl.y+1.3,pl.z+Math.cos(pl.face)*.9,{n:ci===2?8:4,col:0xffe6a0,v:4,cono:pl.face,life:.28,size:.26});},ms);return;}
  const reach=W?W.reach:2.7,f=faceFoe(reach+3);const an=W&&W.vis==='lance'?['1H_Melee_Attack_Stab','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Stab'][ci]:W&&W.vis==='axe'?['1H_Melee_Attack_Chop','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Chop'][ci]:['1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Chop','1H_Melee_Attack_Stab'][ci];c.play(an,{once:true,speed:1.55*sp});SFX.swing();
  if(f){const d=Math.hypot(f.x-pl.x,f.z-pl.z);if(d>reach*.7){const q=Math.min(15,(d-reach*.55)*7);pl.mx=Math.sin(pl.face)*q;pl.mz=Math.cos(pl.face)*q;}}   // un paso hacia el rival para no pegar al aire
  setTimeout(()=>{const y=pl.y+1.05,punta=/Stab/.test(an),x=pl.x+Math.sin(pl.face)*.3,z=pl.z+Math.cos(pl.face)*.3;
    if(ci<2)vfxTajo(x,y,z,pl.face,{r:reach*.95,tilt:/Horizontal/.test(an)?.12:ci?-.9:.55,vueltas:.5,der:ci%2?-1:1,life:.26,col:0xffe08a,cabeceo:/Chop/.test(an)?.1:0});
    else{vfxTajo(x,y,z,pl.face,{r:reach*1.15,tilt:.05,vueltas:.62,life:.32,col:0xffb83a});sacudir(.13);}
    if(punta)chispas(x+Math.sin(pl.face)*1.6,y,z+Math.cos(pl.face)*1.6,{n:6,col:0xfff0b8,v:6,cono:pl.face,life:.25,size:.3});
    if(meleeHit(reach,1.15,[1,1.15,1.5][ci],st)&&ci===2){frenar(.045);for(const q of foes)if(q.state!=='down'&&Math.hypot(q.x-pl.x,q.z-pl.z)<reach){q.kb.multiplyScalar(1.7);lanzar(q,4);}}},200/sp);}
function dashHits(){for(const f of foes){if(f.state==='down'||pl.dashHit.has(f)||Math.abs(f.c.g.position.y-pl.y)>3)continue;if(Math.hypot(f.x-pl.x,f.z-pl.z)<2.2){pl.dashHit.add(f);damageFoe(f,2.2,.6);lanzar(f,8);SFX.hit();sacudir(.2);frenar(.05);chispaSable(f.x,f.z,f.c.g.position.y+1.25,1.35);chispas(f.x,f.c.g.position.y+1,f.z,{n:10,col:0xffd84a,v:7,cono:pl.face,life:.4});}}
  if(pl.dash<=0){pl.skillDash=false;const y=pl.y+1;vfxTajo(pl.x,y,pl.z,pl.face,{r:3.6,tilt:.1,vueltas:.7,life:.36,col:0xffc040});vfxSuelo(pl.x,pl.z,0xffd25a,3.6,.45,0,pl.y);areaHit(pl.x+Math.sin(pl.face)*1.4,pl.z+Math.cos(pl.face)*1.4,2.6,.6);sacudir(.18);}}

/* ---------- Habilidad 1 y definitiva ---------- */
const HOJAS=[0x6fd05a,0x9be86a,0x3fae5a,0xf6e27a];
function listoPara(c){if(paused||pl.trepa||pl.sube||pl.pica||pl.dash>0)return false;if(c.lock>.15&&!/Attack|Tiro|Shoot|Hit|Jump/.test(c.curName))return false;if(pl.glide)cerrarPoncho();if(!pl.ground)pl.flota=.6;pl.corre=false;return true;}
function skill(){const m=activeM(),c=activeC(),k=KIT[m.id];if(m.cd>0||!listoPara(c))return;m.cd=k.skill.cd*(m.id==='yo'?1-TS('cd'):1);SFX.skill();const f=faceFoe(9);const y=pl.y;
  switch(k.skill.fn){
    case'dash':c.play('1H_Melee_Attack_Stab',{once:true,speed:1.1});pl.dash=.42;pl.inv=.5;pl.skillDash=true;pl.sombra=.45;pl.dashHit=new Set();pl.dashDir.set(Math.sin(pl.face),0,Math.cos(pl.face));vfxSuelo(pl.x,pl.z,0xffe6a0,2.4,.35,0,y);if(!efecto('polvo',pl.x,y,pl.z,{esc:1.2,sigue:pl,corta:25}))polvo(pl.x,y,pl.z,10);tone(150,.35,'sawtooth',.05,380);break;
    case'shield':c.play('Block',{once:true,lock:.5});pl.buffDef=8;vfxDomo(pl.x,y,pl.z,0x5aa8ff,1.55,8,pl).dy=.02;vfxDomo(pl.x,y,pl.z,0xa8d4ff,3.8,.45);
      setTimeout(()=>{vfxSuelo(pl.x,pl.z,0x5aa8ff,4.4,.55);sacudir(.2);for(const q of foes)if(q.state!=='down'&&Math.hypot(q.x-pl.x,q.z-pl.z)<=3.8)lanzar(q,6);areaHit(pl.x,pl.z,3.8,1.6,.8);},220);toast('Escudo: recibes la mitad del daño por 8 s');break;
    case'smoke':{c.play('Throw',{once:true,speed:1.4});const tx=f?f.x:pl.x+Math.sin(pl.face)*4,tz=f?f.z:pl.z+Math.cos(pl.face)*4;setTimeout(()=>{const ty=H(tx,tz);if(!efecto('cortina',tx,ty,tz))for(let i=0;i<3;i++)setTimeout(()=>chispas(tx,ty+.8,tz,{n:10,col:[0xe4dcf0,0xc4b8dc,0xa89cc8],v:4,up:.6,g:.3,life:2.2,size:2.6,kind:3,r:3,fr:2.5}),i*160);vfxSuelo(tx,tz,0xc8b4ff,5.4,.6);sacudir(.14);areaHit(tx,tz,5,1,3.5);},340);pl.inv=.7;break;}
    case'spinSkill':c.play('2H_Melee_Attack_Spin',{once:true,speed:1.25});for(const [t,mu,r] of [[180,1.5,3.8],[470,1.2,4]])setTimeout(()=>{vfxTajo(pl.x,pl.y+1,pl.z,pl.face+rnd()*6,{r,vueltas:.98,life:.36,col:0xffb45a,tilt:.08,sigue:pl}).dy=1;polvo(pl.x,pl.y,pl.z,6);if(areaHit(pl.x,pl.z,3.8,mu)){sacudir(.15);frenar(.03);}},t);break;
    case'volley':{poseTiro(c,k.bolas||k.sling?'Tiro_Giro_Largo':'Tiro_Arco_Alto');const tx=f?f.x:pl.x+Math.sin(pl.face)*8,tz=f?f.z:pl.z+Math.cos(pl.face)*8;vfxSuelo(tx,tz,0xffc23a,4.2,1.35,1);chispas(pl.x,pl.y+2,pl.z,{n:8,col:0xffe08a,v:2,up:9,g:-8,life:.5});lluvia(tipoTiro(k),tx,tz,3.6,LOW?12:20);
      for(let i=0;i<3;i++)setTimeout(()=>{vfxSuelo(tx+(rnd()-.5)*2,tz+(rnd()-.5)*2,0xffe08a,2.6,.4);chispas(tx,H(tx,tz)+.4,tz,{n:8,col:0xffe6a8,v:5,up:1.5,life:.45,r:3});sacudir(.1);areaHit(tx,tz,4,1.1);},340+i*250);break;}
    case'heal':{c.play('Spellcast_Raise',{once:true,speed:1.15});SFX.heal();const hm=m.id==='yo'?(wpn().heal||1)*(1+TS('heal')):1;for(const p of S.party){if(p.hp>0)p.hp=Math.min(maxHp(p),p.hp+Math.round(maxHp(p)*.3*hm));}popNum(pl.x,pl.y+2.2,pl.z,'+30%','h');
      vfxPilar(pl.x,y,pl.z,0x7af07a,1.7,6,1.1,pl);vfxSuelo(pl.x,pl.z,0x7af07a,5,.8,0,y);for(let i=0;i<4;i++)setTimeout(()=>chispas(pl.x,pl.y+.3+i*.3,pl.z,{n:7,col:HOJAS,v:2.4,up:3.2,g:-1.5,life:1.1,size:.42,kind:2,r:1.2}),i*130);refreshParty();break;}
  }refreshSkills();}
function burstAtk(){const m=activeM(),c=activeC(),k=KIT[m.id];if(m.energy<100||!listoPara(c))return;m.energy=0;SFX.burst();faceFoe(10);const y=pl.y;
  flashBanner(k.burst.n);chispas(pl.x,y+1,pl.z,{n:16,col:0xffe08a,v:-4,g:0,life:.4,size:.4,r:3});vfxPilar(pl.x,y,pl.z,0xffd25a,1.1,7,.55,pl);
  switch(k.burst.fn){
    case'wave':c.play('1H_Melee_Attack_Slice_Horizontal',{once:true,lock:.8,speed:.9});pl.buffAtk=10;pl.inv=1;setTimeout(()=>{sacudir(.55);frenar(.08);const Y=pl.y;vfxSuelo(pl.x,pl.z,0xffc23a,9.5,.8,0,Y);setTimeout(()=>vfxSuelo(pl.x,pl.z,0xfff0b8,7,.6,0,Y),110);vfxSuelo(pl.x,pl.z,0xff9a2a,6.5,2.4,2,Y);vfxDomo(pl.x,Y,pl.z,0xffd66a,6,.55).crece=1.1;
        for(let i=0;i<3;i++){const a=pl.face+(i-1)*.75,e=vfxTajo(pl.x+Math.sin(a),Y+1.1,pl.z+Math.cos(a),a,{r:3.2,vueltas:.5,life:.6,col:0xffb02a,der:i%2?-1:1});e.avanza=new THREE.Vector3(Math.sin(a)*14,0,Math.cos(a)*14);}
        chispas(pl.x,Y+.6,pl.z,{n:34,col:[0xffd84a,0xffffff,0xff9a3a],v:11,up:3,life:.9,size:.5});polvo(pl.x,Y,pl.z,14);
        for(const q of foes)if(q.state!=='down'&&Math.hypot(q.x-pl.x,q.z-pl.z)<=9)lanzar(q,10);areaHit(pl.x,pl.z,9,4,1.5);},330);break;
    case'spin':c.play('2H_Melee_Attack_Spin',{once:true,lock:1.6,speed:1.1});pl.inv=1.5;for(let i=0;i<5;i++)setTimeout(()=>{for(const q of [0,1])vfxTajo(pl.x,pl.y+.7+q*.8,pl.z,rnd()*6,{r:4.6-q,vueltas:.98,life:.42,col:q?0xffe6a0:0xff8a3a,tilt:(rnd()-.5)*.3,der:q?-1:1,sigue:pl}).dy=.7+q*.8;polvo(pl.x,pl.y,pl.z,7);sacudir(.18);
        if(i<4){for(const q of foes)if(q.state!=='down'&&Math.hypot(q.x-pl.x,q.z-pl.z)<=4.6)lanzar(q,4);areaHit(pl.x,pl.z,4.6,1.6);}},180+i*300);break;
    case'snipe':{const f=faceFoe(30);poseTiro(c,k.bolas||k.sling?'Tiro_Giro_Largo':'Tiro_Arco_Fuerte');pl.inv=.9;for(let i=0;i<4;i++)setTimeout(()=>chispas(pl.x+Math.sin(pl.face)*.8,pl.y+1.3,pl.z+Math.cos(pl.face)*.8,{n:6,col:0xffd84a,v:-3.4,g:0,life:.3,r:1.8}),i*140);
      setTimeout(()=>{sacudir(.4);const a=new THREE.Vector3(pl.x+Math.sin(pl.face)*.8,pl.y+1.3,pl.z+Math.cos(pl.face)*.8),ok=f&&f.state!=='down',b=ok?new THREE.Vector3(f.x,f.c.g.position.y+1.1,f.z):a.clone().add(new THREE.Vector3(Math.sin(pl.face)*24,0,Math.cos(pl.face)*24));
        vfxRayo(a,b,0xffc02a,.16,.5);for(let i=1;i<9;i++){const p=a.clone().lerp(b,i/9);chispas(p.x,p.y,p.z,{n:3,col:0xffe08a,v:1.6,g:0,life:.5,size:.32});}pl.mx=-Math.sin(pl.face)*8;pl.mz=-Math.cos(pl.face)*8;tone(1100,.18,'sawtooth',.05,-900);
        if(ok){frenar(.09);damageFoe(f,7,2);lanzar(f,9);vfxSuelo(f.x,f.z,0xffc02a,4,.55);vfxDomo(f.x,H(f.x,f.z),f.z,0xffd66a,2.2,.4).crece=2;chispas(b.x,b.y,b.z,{n:22,col:[0xffd84a,0xffffff],v:9,life:.6,size:.45});SFX.hit();}},650);break;}
    case'field':{c.play('Spellcast_Long',{once:true,lock:.8});const flag=makeFlag(S.fac),fx=pl.x+Math.sin(pl.face)*1.5,fz=pl.z+Math.cos(pl.face)*1.5,fy=H(fx,fz);flag.position.set(fx,fy,fz);scene.add(flag);sacudir(.22);
      vfxSuelo(fx,fz,0x7af07a,8,10,1);vfxDomo(fx,fy,fz,0x8af0a0,8,10);vfxSuelo(fx,fz,0xd8ffc8,9,.7);chispas(fx,fy+.5,fz,{n:26,col:HOJAS,v:7,up:3,g:-2,life:1.4,size:.5,kind:2});pl.fields.push({x:fx,z:fz,t:10,flag,tick:0});SFX.heal();break;}
  }refreshSkills();}
