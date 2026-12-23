import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const $=id=>document.getElementById(id);
const isTouch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&innerWidth<1000);
if(!isTouch)document.body.classList.add('desk');
const LOW=isTouch;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(()=>{let s=1234567;return()=>(s=(s*16807)%2147483647)/2147483647;})();
const hash=(x,y)=>{let h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h);};
function vnoise(x,y){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
  return lerp(lerp(hash(ix,iy),hash(ix+1,iy),u),lerp(hash(ix,iy+1),hash(ix+1,iy+1),u),v);}
const fbm=(x,y)=>vnoise(x,y)*.5+vnoise(x*2.03,y*2.03)*.25+vnoise(x*4.1,y*4.1)*.125+vnoise(x*8.3,y*8.3)*.0625;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- Render ---------- */
const renderer=new THREE.WebGLRenderer({antialias:LOW,powerPreference:'high-performance'});
const DPR=Math.max(1,devicePixelRatio||1),PRMAX=Math.min(DPR,LOW?1.5:2),PRMIN=Math.min(DPR,LOW?.8:1);
let PR=Math.min(DPR,LOW?1.25:1.75);  /* en celular se parte más liviano: la pantalla tiene muchísimos píxeles */
renderer.setPixelRatio(PR);
renderer.setSize(innerWidth,innerHeight);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=LOW?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,0.3,5000);
const FOGC=new THREE.Color(0xbcd3e6);
scene.fog=new THREE.Fog(FOGC,260,3400);
const composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(innerWidth*PR,innerHeight*PR,{type:THREE.HalfFloatType,samples:LOW?2:4}));
composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),0.32,0.55,0.86);
composer.addPass(bloom);composer.addPass(new OutputPass());if(LOW)bloom.enabled=false;  /* el brillo cuesta varias pasadas: en celular solo con calidad Media o Alta */
/* En celular, sin brillo, se dibuja directo en la pantalla: se ahorran dos copias completas de la imagen por cuadro. */
const directo=()=>LOW&&!bloom.enabled;
function dibujar(){const sm=renderer.shadowMap;sm.autoUpdate=false;sm.needsUpdate=true;/* en todos los cuadros: three.js pone los huesos al día al dibujar las sombras, y si se salta un cuadro el personaje se dibuja en su pose anterior y vibra */
  if(directo())renderer.render(scene,camera);else composer.render();sm.autoUpdate=true;}
/* calidad automática: ajusta la resolución según la fluidez del equipo */
const QA={acc:0,n:0,t:0,slow:0,cool:0,drops:0,ups:0,bad:0};
/* Calidad automática: cambiar la resolución recrea los buffers y produce un tirón,
   así que se cambia pocas veces: solo baja si va lento de forma sostenida y sube como máximo una vez. */
function adaptQuality(dt){if(QMODE!=='auto')return;QA.cool-=dt;QA.acc+=dt;QA.n++;QA.t+=dt;if(QA.t<2.5)return;const ms=QA.acc/QA.n*1000;QA.acc=QA.n=QA.t=0;
  if(document.hidden||QA.cool>0)return;
  QA.bad=ms>26?QA.bad+1:0;let np=PR;
  if(QA.bad>=2){np=Math.max(PRMIN,Math.round((PR-.25)*20)/20);QA.bad=0;QA.drops++;if(PR<=PRMIN+.01&&bloom.enabled)bloom.enabled=false;}
  else if(ms<11&&QA.drops===0&&QA.ups<1&&PR<PRMAX)np=Math.min(PRMAX,PR+.25),QA.ups++;
  if(Math.abs(np-PR)>.001){PR=np;renderer.setPixelRatio(PR);composer.setPixelRatio(PR);QA.cool=8;}}
let QMODE='auto';try{QMODE=localStorage.getItem('pv3d-q')||'auto';}catch(e){}
const QNAME={auto:'Automática',baja:'Baja',media:'Media',alta:'Alta'};
function applyQuality(m){QMODE=m;try{localStorage.setItem('pv3d-q',m);}catch(e){}
  const q={baja:{pr:Math.min(DPR,.9),bloom:false,shadow:false,grass:.3},media:{pr:Math.min(DPR,1.3),bloom:true,shadow:true,grass:.65},alta:{pr:Math.min(DPR,2),bloom:true,shadow:true,grass:1}}[m]||{pr:Math.min(DPR,LOW?1.25:1.75),bloom:!LOW,shadow:true,grass:LOW?.6:1};
  if(Math.abs(q.pr-PR)>.001){PR=q.pr;renderer.setPixelRatio(PR);composer.setPixelRatio(PR);}bloom.enabled=q.bloom;if(sun.castShadow!==q.shadow){sun.castShadow=q.shadow;warmShaders();}Object.assign(QA,{slow:0,drops:0,ups:0,bad:0,cool:4});
  scene.traverse(o=>{if(o.userData.grass)o.count=Math.floor(o.userData.grass*q.grass);});}
const ZOBJ={stgo:[],sur:[],valpo:[],talca:[]};
/* Precompila todos los shaders (las dos zonas) para que no se compilen en medio del juego. */
let warming=null;
function warmShaders(){if(warming)return warming;const hid=[];scene.traverse(o=>{if(!o.visible&&(o.isMesh||o.isGroup||o.isInstancedMesh)&&!o.userData.noWarm){hid.push(o);o.visible=true;}});
  /* se compilan para el mismo destino en que después se dibuja; si no, habría que compilar todo de nuevo jugando */
  const dest=directo()?null:composer.readBuffer;let pr;renderer.setRenderTarget(dest);try{pr=renderer.compileAsync(scene,camera);}catch(e){pr=Promise.resolve();}renderer.setRenderTarget(null);
  for(const o of hid)o.visible=false;/* compileAsync arma la lista de programas al llamarlo; luego solo espera */
  const end=()=>{try{for(const o of hid)o.visible=true;renderer.setRenderTarget(directo()?null:composer.readBuffer);renderer.render(scene,camera);}catch(e){}renderer.setRenderTarget(null);for(const o of hid)o.visible=false;warming=null;};warming=pr.then(end,end);return warming;}
function showZone(z){for(const k in ZOBJ)for(const o of ZOBJ[k])o.visible=k===z;}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);});

/* ---------- Luz y cielo ---------- */
const SUN=new THREE.Vector3(-0.55,0.62,0.42).normalize();
const hemi=new THREE.HemisphereLight(0xcfe6ff,0x6f7a52,1.15);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d6,2.6);sun.castShadow=true;
sun.shadow.mapSize.set(LOW?1024:2048,LOW?1024:2048);
const SC=LOW?32:46;Object.assign(sun.shadow.camera,{left:-SC,right:SC,top:SC,bottom:-SC,near:1,far:260});
sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.04;
scene.add(sun,sun.target);
/* centra las sombras un poco delante de la cámara (donde se mira) y las mueve a saltos de un punto del mapa, para que el borde no tiemble */
const so_x=new THREE.Vector3(0,1,0).cross(SUN).normalize(),so_y=SUN.clone().cross(so_x),so_p=new THREE.Vector3(),so_d=new THREE.Vector3();
function moverSol(x,y,z){camera.getWorldDirection(so_d);so_d.y=0;so_d.normalize();so_p.set(x,y,z).addScaledVector(so_d,SC*.42);const u=2*SC/sun.shadow.mapSize.x,a=so_p.dot(so_x),b=so_p.dot(so_y);
  so_p.addScaledVector(so_x,Math.round(a/u)*u-a).addScaledVector(so_y,Math.round(b/u)*u-b);sun.target.position.copy(so_p);sun.position.copy(so_p).addScaledVector(SUN,130);}
const WIND={value:0};
const sky=new THREE.Mesh(new THREE.SphereGeometry(4000,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{sunDir:{value:SUN},t:WIND,cAlto:{value:new THREE.Color().setRGB(.16,.46,.90)},cMedio:{value:new THREE.Color().setRGB(.44,.74,.98)},cHor:{value:new THREE.Color().setRGB(.82,.92,.97)}},
  vertexShader:`varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
  fragmentShader:`varying vec3 vP;uniform vec3 sunDir,cAlto,cMedio,cHor;uniform float t;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.05;a*=.5;}return s;}
  void main(){vec3 d=normalize(vP);float y=max(d.y,0.);
    vec3 top=cAlto,mid=cMedio,hor=cHor;
    vec3 c=mix(hor,mid,smoothstep(0.,.18,y));c=mix(c,top,smoothstep(.15,.75,y));
    float s=max(dot(d,sunDir),0.);c+=vec3(1.,.85,.6)*pow(s,8.)*.35+vec3(1.,.95,.8)*pow(s,900.)*6.;
    if(d.y>0.){vec2 uv=d.xz/(d.y+.12)*1.2+vec2(t*.004,t*.002);float cl=smoothstep(.5,.78,fb(uv*1.3));
      vec3 cc=mix(vec3(1.),vec3(.78,.84,.92),smoothstep(.6,.95,fb(uv*1.3+.2)));c=mix(c,cc,cl*smoothstep(0.,.18,d.y)*.92);}
    if(d.y<0.)c=mix(hor,vec3(.55,.6,.55),clamp(-d.y*4.,0.,1.));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`}));
sky.renderOrder=9;/* se pinta al final: solo donde no hay nada delante */scene.add(sky);

/* ---------- Texturas pintadas ---------- */
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;}return t;}
const detailTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const im=g.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){const v=160+60*(fbm(x/16,y/16)-.5)+30*(hash(x,y)-.5);const i=(y*256+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}
  g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
function withDetail(mat,scale){mat.onBeforeCompile=s=>{s.uniforms.dTex={value:detailTex};
  s.fragmentShader='uniform sampler2D dTex;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\n diffuseColor.rgb*=texture2D(dTex,vMapUv*${scale.toFixed(1)}).r*1.6;`);};mat.customProgramCacheKey=()=>'detalle'+scale;/* sin esto, todos usarían la escala del primero */return mat;}
const wallTex=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f4efe4';g.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){g.fillStyle=`rgba(${120+rnd()*40},${100+rnd()*30},${80},${rnd()*.06})`;g.beginPath();g.arc(rnd()*w,rnd()*h,2+rnd()*14,0,7);g.fill();}
  const gr=g.createLinearGradient(0,h*.7,0,h);gr.addColorStop(0,'rgba(120,90,60,0)');gr.addColorStop(1,'rgba(120,90,60,.35)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='#8a6e58';g.fillRect(0,h-22,w,22);
  const door=(x)=>{g.fillStyle='#d9cdb4';g.fillRect(x-38,h-190,76,190);g.fillStyle='#5a3a22';g.fillRect(x-30,h-182,60,182);g.fillStyle='#4a2e1a';for(let i=0;i<4;i++)g.fillRect(x-30,h-182+i*46,60,4);g.fillRect(x-2,h-182,4,182);g.fillStyle='#c9a24a';g.beginPath();g.arc(x+12,h-90,4,0,7);g.fill();};
  const win=(x)=>{g.fillStyle='#d9cdb4';g.fillRect(x-34,62,68,96);g.fillStyle='#2b2a33';g.fillRect(x-27,69,54,82);g.fillStyle='#6a4a30';g.fillRect(x-27,69,8,82);g.fillRect(x+19,69,8,82);
    g.strokeStyle='#1a1a1a';g.lineWidth=3;for(let i=1;i<5;i++){g.beginPath();g.moveTo(x-27+i*11,66);g.lineTo(x-27+i*11,156);g.stroke();}g.beginPath();g.moveTo(x-30,110);g.lineTo(x+30,110);g.stroke();
    g.fillStyle='#5a3a22';g.fillRect(x-38,156,76,7);};
  door(w/2);win(w*.2);win(w*.8);
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,0,w,8);});
const wall2Tex=canvasTex(512,512,(g,w,h)=>{g.drawImage(wallTex.image,0,256,512,0);g.drawImage(wallTex.image,0,256,512,256);
  g.fillStyle='#f0eadc';g.fillRect(0,0,w,256);for(let i=0;i<500;i++){g.fillStyle=`rgba(120,100,80,${rnd()*.05})`;g.beginPath();g.arc(rnd()*w,rnd()*256,2+rnd()*12,0,7);g.fill();}
  for(const x of [w*.2,w*.5,w*.8]){g.fillStyle='#d9cdb4';g.fillRect(x-34,60,68,150);g.fillStyle='#2b2a33';g.fillRect(x-26,68,52,142);g.fillStyle='#6a4a30';g.fillRect(x-26,68,52,10);
    g.fillStyle='#3a2a1e';g.fillRect(x-48,196,96,10);g.strokeStyle='#3a2a1e';g.lineWidth=4;for(let i=0;i<9;i++){g.beginPath();g.moveTo(x-46+i*11.5,206);g.lineTo(x-46+i*11.5,244);g.stroke();}g.fillRect(x-48,240,96,8);}
  g.fillStyle='#d9cdb4';g.fillRect(0,248,w,10);});
const roofTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#9a4a2e';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=16)for(let x=-(y/16%2)*8;x<w;x+=16){const c=150+rnd()*45|0;g.fillStyle=`rgb(${c},${c*.48|0},${c*.3|0})`;g.beginPath();g.ellipse(x+8,y+9,7.5,9,0,0,7);g.fill();g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+1,y+14,14,2);}
},true);
const stoneTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#bfb39b';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=32)for(let x=-(y/32%2)*32;x<w;x+=64){const c=170+rnd()*40|0;g.fillStyle=`rgb(${c},${c*.95|0},${c*.84|0})`;g.fillRect(x+2,y+2,60,28);}
},true);
const cobTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8f8070';g.fillRect(0,0,w,h);
  for(let i=0;i<420;i++){const c=120+rnd()*60|0;g.fillStyle=`rgb(${c},${c*.93|0},${c*.85|0})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,5+rnd()*5,4+rnd()*4,rnd()*3,0,7);g.fill();}
},true);

/* ---------- Trazado de la ciudad ---------- */
const P=60,HB=23;                      // cuadra de 46 m, calles de 14 m
const BI=[-3,-2,-1,0,1,2], BJ=[-3,-2,-1,0,1,2,3];
const NS={'-210':'Calle Teatinos','-150':'Calle Morandé','-90':'Calle Bandera','-30':'Calle Ahumada','30':'Calle del Estado','90':'Calle San Antonio','150':'Camino del Santa Lucía'};
const EW={'-150':'Calle de las Rosas','-90':'Calle Santo Domingo','-30':'Calle Catedral','30':'Calle Compañía','90':'Calle Huérfanos','150':'Calle Agustinas'};
const RIVER={z0:-266,z1:-222}, BRIDGE={x0:-35,x1:-25};
const CANADA={z0:205,z1:245};
const HILL={x:228,z:92,r:64,h:44};
const SPECIAL={'0,0':'plaza','-1,0':'catedral','0,-1':'cabildo','-2,1':'consulado','-3,3':'moneda','1,-2':'santodomingo','1,1':'merced','1,2':'sanagustin'};
/* El lado norponiente del cerro es un peñón: paredes de roca con descansos de pasto, para trepar.
   Por el sur sigue el sendero de siempre. PENON.a es hacia dónde mira. */
const PENON={a:-2.45,ancho:.7,borde:1.02,alto:11};
const suav=(a,b,v)=>{const k=clamp((v-a)/(b-a),0,1);return k*k*(3-2*k);};
function enPenon(x,z){const dx=x-HILL.x,dz=z-HILL.z,d=Math.hypot(dx,dz);if(d>=HILL.r||d<4)return 0;let a=Math.atan2(dz,dx)-PENON.a;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));return 1-suav(PENON.ancho,PENON.borde,a);}
function hillH(x,z){const d=Math.hypot(x-HILL.x,z-HILL.z)/HILL.r;if(d>=1)return 0;const t=1-d;const h=HILL.h*(t*t*(3-2*t))*(0.86+0.28*vnoise(x*.08,z*.08));
  const w=enPenon(x,z);if(!w)return h;const a=Math.atan2(z-HILL.z,x-HILL.x),L=PENON.alto,q=Math.max(0,h+(vnoise(a*20+50,3.3)-.5)*2.6*suav(0,4,h))/L,i=Math.floor(q),f=q-i;
  return lerp(h,L*(i+suav(.36,.45,f)*.88+f*.12),w);}
function baseH(x,z){
  const inCity=x>-240&&x<190&&z>-218&&z<252;if(inCity)return 0;
  if(z<RIVER.z1+4&&z>RIVER.z0-4)return -2.2;
  let h=(fbm(x*.006+7,z*.006)-.45)*16;
  const dc=Math.max(0,Math.max(-240-x,x-190,-218-z,z-252));h*=clamp(dc/60,0,1);
  if(z<RIVER.z0-4){h=Math.max(h,0);const sc=Math.hypot(x-140,z+520);h+=Math.max(0,170*(1-sc/260));}
  return Math.max(h,-.5);
}
function bridgeH(x,z){if(x<BRIDGE.x0||x>BRIDGE.x1||z<RIVER.z0-8||z>RIVER.z1+8)return -9;const m=(RIVER.z0+RIVER.z1)/2,half=(RIVER.z1-RIVER.z0)/2+8;return 3.2*(1-Math.pow(Math.abs(z-m)/half,2));}
const SZ=2400;                         // centro de la zona sur (Wallmapu)
const SUR={x0:-330,x1:330,z0:SZ-390,z1:SZ+310}, FORD={x0:58,x1:96};
const inSur=z=>z>1500;
const VX=-3000;                        // centro de Valparaíso (al poniente, detrás de la cordillera de la costa)
const inValpo=x=>x<-1500;
const TZ=-3000;                        // centro de Talca
const inTalca=z=>z<-1500;
const zoneOf=(x,z)=>x<-1500?'valpo':z>1500?'sur':z<-1500?'talca':'stgo';
const ZNOM={stgo:'Santiago',sur:'Wallmapu',valpo:'Valparaíso',talca:'Talca'};
function H(x,z){if(x<-1500)return valpoH(x,z);if(z>1500)return surH(x,z);if(z<-1500)return talcaH(x,z);return Math.max(baseH(x,z),hillH(x,z),bridgeH(x,z));}

/* colisiones: rectángulos [x0,z0,x1,z1] y círculos */
const RECTS=[],CIRC=[],EGRID=new Map();   // EGRID: cosas chicas de b4_entorno.js, en grilla de 20 m
for(const i of BI)for(const j of BJ){const k=i+','+j;if(k==='0,0')continue;RECTS.push([i*P-HB,j*P-HB,i*P+HB,j*P+HB]);}
RECTS.push([-600,RIVER.z0-1,BRIDGE.x0,RIVER.z1+1.2],[BRIDGE.x1,RIVER.z0-1,600,RIVER.z1+1.2]);
function blocked(x,z,r){
  if(x<-1500)return blockedValpo(x,z,r);
  if(z>1500)return blockedSur(x,z,r);
  if(z<-1500)return blockedTalca(x,z,r);
  if(x<-330||x>360||z<-380||z>330)return true;
  for(const q of RECTS)if(x>q[0]-r&&x<q[2]+r&&z>q[1]-r&&z<q[3]+r)return true;
  for(const c of CIRC)if(Math.hypot(x-c[0],z-c[1])<c[2]+r)return true;
  const e=EGRID.get(Math.floor(x/20)+','+Math.floor(z/20));if(e)for(const c of e)if(Math.hypot(x-c[0],z-c[1])<c[2]+r)return true;
  if(x>BRIDGE.x0-r&&x<BRIDGE.x1+r&&z>RIVER.z0-1&&z<RIVER.z1+1.2&&(x<BRIDGE.x0+r||x>BRIDGE.x1-r))return true;
  return false;
}
function placeName(x,z){
  if(x<-1500)return placeValpo(x,z);
  if(z>1500)return placeSur(x,z);
  if(z<-1500)return placeTalca(x,z);
  if(Math.abs(x)<HB&&Math.abs(z)<HB)return 'Plaza de Armas';
  if(z<RIVER.z0-2)return 'La Chimba';
  if(z<-216)return x>BRIDGE.x0-6&&x<BRIDGE.x1+6?'Puente de Cal y Canto':'Río Mapocho';
  if(Math.hypot(x-HILL.x,z-HILL.z)<HILL.r)return 'Cerro Santa Lucía (Huelén)';
  if(z>CANADA.z0-6&&z<CANADA.z1+4)return 'La Cañada';
  if(z>CANADA.z1)return 'Afueras, junto a San Francisco';
  if(x<-240||x>190)return 'Chacras de las afueras';
  const sx=Math.round((x-30)/P)*P+30,sz=Math.round((z-30)/P)*P+30;
  const nx=NS[sx],nz=EW[sz],onX=Math.abs(x-sx)<8,onZ=Math.abs(z-sz)<8;
  if(onX&&onZ&&nx&&nz)return nx.replace('Calle ','')+' esquina '+nz.replace('Calle ','');
  if(onX&&nx)return nx;if(onZ&&nz)return nz;return 'Santiago';
}
const REGIONS=[['Plaza de Armas','El corazón de la ciudad'],['Puente de Cal y Canto','Sobre el río Mapocho'],['La Chimba','Al otro lado del río'],['Cerro Santa Lucía (Huelén)','Donde se fundó Santiago'],['La Cañada','La gran avenida de los álamos'],['Río Biobío','La frontera del Wallmapu'],['Lof mapuche','Tierra de la comunidad'],['Cancha de palín','Donde se juega el palín'],['Cerro mirador','Bosque de araucarias, para trepar y planear'],['Fuerte de la frontera','Orilla norte del Biobío'],['Laguna','Entre canelos y coigües'],['Fuerte de Arauco','Lugar de parlamentos'],['Cerros de Valparaíso','Trepa las rocas y planea hasta el muelle'],['Plaza de Talca','Otoño de 1813'],['Cerro de la señal','Trepa las rocas del poniente'],['Campamento patriota','Las tropas que llegaron en abril'],['Balseadero del Maule','El paso hacia el sur'],['Posta de los arrieros','Mulas, carga y descanso'],['Viñas del Maule','Uvas de otoño']];
function regionOf(x,z){const p=placeName(x,z);return REGIONS.find(r=>r[0]===p)||null;}
