/* =========================================================
   ESCENA: cámara, luces, soldados, humo y marcas en el suelo.
   ========================================================= */
import * as THREE from 'three';
import {Tropa} from './modelos.js';
import {Villa} from './villa.js';
import {SALIDA} from './batalla.js';

export const LIVIANO=matchMedia('(pointer:coarse)').matches;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const TALLA=1.16;   // un poco más grandes que lo real, para que se distingan en el celular
const TOPE={infante:40,granadero:30,dragon:24,canon:6,vecino:20,vecina:20,ohiggins:1,chilote:60,talavera:60,jinete:40,canonR:6};

export class Escena{
  constructor(padre){const r=this.r=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});this.px=Math.min(devicePixelRatio||1,LIVIANO?1.5:2);r.setPixelRatio(this.px);
    r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.12;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;padre.prepend(r.domElement);this.lienzo=r.domElement;
    const s=this.s=new THREE.Scene();s.background=new THREE.Color(0x8fbf52);this.cam=new THREE.PerspectiveCamera(34,1,5,420);this.mira={x:0,z:4,d:78};this.temblor=0;
    this.hemi=new THREE.HemisphereLight(0xdcecff,0xa89a72,1.5);this.sol=new THREE.DirectionalLight(0xfff0d0,2.7);this.sol.position.set(-85,120,70);const c=this.sol.shadow.camera;c.left=c.bottom=-140;c.right=c.top=140;c.near=10;c.far=330;this.sol.castShadow=true;this.sol.shadow.mapSize.set(LIVIANO?2048:4096,LIVIANO?2048:4096);this.sol.shadow.bias=-.0008;this.sol.shadow.normalBias=.12;s.add(this.hemi,this.sol);
    this.hora=0;this.horaMeta=0;}
  /* se llama después de cargar los modelos */
  async armar(avance){this.villa=new Villa(this.s,LIVIANO);this.tropas={};const T=Object.keys(TOPE);
    for(let i=0;i<T.length;i++){this.tropas[T[i]]=new Tropa(T[i],this.s,TOPE[T[i]],!LIVIANO);avance((i+1)/T.length);await new Promise(r=>setTimeout(r));}
    this.marcas();this.humo();this.r.shadowMap.needsUpdate=true;this.tamaño();addEventListener('resize',()=>this.tamaño());}
  tamaño(){this.w=innerWidth;this.h=innerHeight;this.r.setSize(this.w,this.h);this.cam.aspect=this.w/this.h;this.cam.fov=this.w<this.h?48:34;this.cam.updateProjectionMatrix();}

  /* ---------- Marcas: sombra redonda, anillo de selección, barra de vida, destino ---------- */
  marcas(){const inst=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.count=0;m.setColorAt(0,new THREE.Color());this.s.add(m);return m;},plano=(a,b,n)=>new THREE.RingGeometry(a,b,n).rotateX(-Math.PI/2);
    this.sombra=inst(new THREE.CircleGeometry(1,16).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x2a1a10,transparent:true,opacity:.3,depthWrite:false}),220);this.sombra.renderOrder=1;
    this.anillo=inst(plano(.86,1.1,28),new THREE.MeshBasicMaterial({transparent:true,opacity:.95,depthWrite:false}),220);this.anillo.renderOrder=2;
    this.barra=inst(new THREE.PlaneGeometry(1,1).translate(.5,0,0),new THREE.MeshBasicMaterial({depthTest:false,transparent:true,toneMapped:false}),440);this.barra.renderOrder=9;
    this.meta=new THREE.Mesh(plano(.75,1,32),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,depthWrite:false}));this.meta.visible=false;this.s.add(this.meta);
    const rayo=new THREE.Group();const mt=new THREE.MeshBasicMaterial({color:0xffd25a,transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide});rayo.add(new THREE.Mesh(new THREE.CylinderGeometry(SALIDA.r*.8,SALIDA.r*.8,16,28,1,true).translate(0,8,0),mt),new THREE.Mesh(plano(SALIDA.r-1,SALIDA.r,40).translate(0,.15,0),new THREE.MeshBasicMaterial({color:0xffd25a})));rayo.position.set(SALIDA.x,0,SALIDA.z);rayo.visible=false;this.s.add(rayo);this.salida=rayo;
    this.bolas=inst(new THREE.SphereGeometry(.35,8,6),new THREE.MeshBasicMaterial({color:0x2a2228}),12);}
  marcar(x,z,color=0xffe08a){this.meta.position.set(x,.2,z);this.meta.material.color.set(color);this.meta.visible=true;this.metaT=0;}

  /* ---------- Humo, fuego y polvo: hasta 700 puntos ---------- */
  humo(){const n=this.nH=700,g=new THREE.BufferGeometry();this.H=Array.from({length:n},()=>({v:0}));this.hi=0;for(const [k,s] of [['position',3],['aColor',4],['aTam',1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*s),s).setUsage(THREE.DynamicDrawUsage));
    this.puntos=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alto:{value:800}},vertexShader:'attribute vec4 aColor;attribute float aTam;uniform float alto;varying vec4 c;void main(){c=aColor;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=aTam*alto/-p.z;}',
      fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||c.a<.01)discard;gl_FragColor=vec4(c.rgb*(1.-.25*smoothstep(.2,1.,gl_PointCoord.y)),c.a*smoothstep(1.,.75,d));\n#include <colorspace_fragment>\n}'}));this.puntos.frustumCulled=false;this.puntos.renderOrder=5;this.s.add(this.puntos);}
  soplo(x,y,z,o={}){const p=this.H[this.hi=(this.hi+1)%this.nH];Object.assign(p,{x,y,z,vx:0,vy:1,vz:0,tam:1,crece:1,a:.8,r:1,g:1,b:1,dura:1,frena:2},o);p.v=p.dura;}
  efecto(e){const R=()=>Math.random()-.5,sx=Math.sin(e.giro||0),cz=Math.cos(e.giro||0);
    if(e.tipo==='tiro'){this.soplo(e.x+sx*2.1,1.7,e.z+cz*2.1,{tam:1,dura:.09,r:1,g:.85,b:.35,a:1,crece:0});for(let i=0;i<3;i++)this.soplo(e.x+sx*(2.2+i*.5),1.7,e.z+cz*(2.2+i*.5),{vx:sx*3+R(),vz:cz*3+R(),vy:.7,tam:.7,crece:1.3,a:.75,r:.96,g:.94,b:.9,dura:1.1});}
    if(e.tipo==='cañon'){this.soplo(e.x+sx*3,1.4,e.z+cz*3,{tam:3,dura:.12,r:1,g:.8,b:.3,a:1,crece:0});for(let i=0;i<12;i++)this.soplo(e.x+sx*3,1.4,e.z+cz*3,{vx:sx*(4+i)+R()*4,vz:cz*(4+i)+R()*4,vy:1+Math.random(),tam:1.3,crece:2,a:.85,r:.95,g:.93,b:.9,dura:1.6+Math.random()});this.temblor=Math.max(this.temblor,.25);}
    if(e.tipo==='impacto'||e.tipo==='cae-barricada'){const n=e.tipo==='impacto'?12:34;for(let i=0;i<n;i++)this.soplo(e.x+R()*(n>20?14:1.5),.4,e.z+R()*2,{vx:R()*8,vz:R()*8,vy:2+Math.random()*4,tam:.9,crece:1.6,a:.8,r:.76,g:.58,b:.38,dura:.9+Math.random()*.7});this.temblor=Math.max(this.temblor,n>20?.8:.3);}
    if(e.tipo==='golpe')for(let i=0;i<4;i++)this.soplo(e.x+R(),1.6,e.z+R(),{vx:R()*6,vz:R()*6,vy:2,tam:.32,crece:0,a:1,r:1,g:.9,b:.45,dura:.28});
    if(e.tipo==='astillas')for(let i=0;i<4;i++)this.soplo(e.x+R()*2,1.2,e.z+R()*2,{vx:R()*5,vz:R()*5,vy:3,tam:.45,crece:.4,a:.9,r:.76,g:.58,b:.38,dura:.5});
    if(e.tipo==='rendido'||e.tipo==='herido')for(let i=0;i<5;i++)this.soplo(e.x+R()*1.4,.4,e.z+R()*1.4,{vx:R()*2,vz:R()*2,vy:.8,tam:.8,crece:1,a:.6,r:.9,g:.82,b:.66,dura:.8});
    if(e.tipo==='arenga'||e.tipo==='clavado'||e.tipo==='salvado')for(let i=0;i<26;i++){const a=i/26*6.283,q=e.tipo==='arenga'?12:4;this.soplo(e.x,1,e.z,{vx:Math.cos(a)*q,vz:Math.sin(a)*q,vy:2.5,tam:.6,crece:0,a:1,r:1,g:.82,b:.3,dura:.9});}}

  /* ---------- Cámara ---------- */
  mover(dx,dz){this.mira.x=lim(this.mira.x+dx,-125,125);this.mira.z=lim(this.mira.z+dz,-138,125);this.ida=null;}
  irA(x,z,d){this.ida={x:lim(x,-125,125),z:lim(z,-138,125),d:d||this.mira.d};}
  zoom(k,sx,sz){const a=sx!==undefined&&this.suelo(sx,sz);this.mira.d=lim(this.mira.d*k,24,150);if(a){this.camara(0);const b=this.suelo(sx,sz);if(b)this.mover(a.x-b.x,a.z-b.z);}}
  camara(dt){const m=this.mira;if(this.ida){const k=1-Math.exp(-dt*7);for(const e of ['x','z','d'])m[e]+=(this.ida[e]-m[e])*k;if(Math.hypot(this.ida.x-m.x,this.ida.z-m.z)<.3)this.ida=null;}
    this.temblor*=Math.exp(-dt*6);const t=this.quieta?0:this.temblor,q=()=>(Math.random()-.5)*t;this.cam.position.set(m.x+q(),m.d*.8+q(),m.z+m.d*.62);this.cam.lookAt(m.x,0,m.z);this.cam.updateMatrixWorld();}
  suelo(sx,sy){const v=new THREE.Vector3(sx/this.w*2-1,1-sy/this.h*2,.5).unproject(this.cam).sub(this.cam.position);if(v.y>-.01)return null;const k=-this.cam.position.y/v.y;return{x:this.cam.position.x+v.x*k,z:this.cam.position.z+v.z*k};}
  pantalla(x,y,z){const v=this._v||(this._v=new THREE.Vector3());v.set(x,y,z).project(this.cam);return{x:(v.x+1)/2*this.w,y:(1-v.y)/2*this.h,z:v.z};}

  /* día, noche y amanecer: 0 = día, 1 = noche */
  luz(dt){this.hora+=(this.horaMeta-this.hora)*Math.min(1,dt*1.2);const h=this.hora;this.sol.intensity=2.7-h*2.15;this.sol.color.setRGB(1-h*.45,.93-h*.25,.78+h*.22);this.hemi.intensity=1.5-h*.55;this.hemi.color.setRGB(.8-h*.45,.88-h*.38,1);}

  dibujar(b,elegidos,dt,t){this.luz(dt);this.camara(dt);this.villa.actualizar(b,t);
    const m=new THREE.Matrix4(),c=new THREE.Color();let ns=0,na=0,nb=0;const lejos=this.mira.d*1.35+30;
    const cam=this.cam.quaternion,vp=new THREE.Vector3(),ve=new THREE.Vector3();
    const barra=(x,y,z,w,h,k,color)=>{if(nb>=440)return;vp.set(-w/2,0,0).applyQuaternion(cam);m.compose(vp.add(ve.set(x,y,z)),cam,new THREE.Vector3(Math.max(.01,w*k),h,1));this.barra.setMatrixAt(nb,m);this.barra.setColorAt(nb++,c.set(color));};
    const pulso=1+Math.sin(t*6)*.05;
    for(const u of b.unidades){if(u.salvado||(Math.abs(u.x-this.mira.x)>lejos||Math.abs(u.z-this.mira.z)>lejos))continue;
      const esc=u.fuera&&u.adios<.5?Math.max(.01,u.adios*2):1;this.tropas[u.tipo==='vecino'&&u.variante?'vecina':u.tipo].poner(u.x,0,u.z,u.giro,u.anim,u.fase,u.luz*.6,esc*TALLA);
      const R=u.T.radio;m.makeScale(R*1.15*esc,1,R*1.15*esc).setPosition(u.x,.07,u.z);this.sombra.setMatrixAt(ns++,m);
      if(u.fuera)continue;const el=elegidos.has(u);
      const q=el?R*1.45*pulso:R*1.12;m.makeScale(q,1,q).setPosition(u.x,.1,u.z);this.anillo.setMatrixAt(na,m);this.anillo.setColorAt(na++,c.set(el?0xffffff:u.bando==='P'?0x3a7bff:0xf0303c));
      if(el||u.vida<u.max*.98){const y=u.tipo==='dragon'||u.tipo==='jinete'||u.tipo==='ohiggins'?4.9:3.4,w=u.tipo==='ohiggins'?3:1.9,k=u.vida/u.max;barra(u.x,y,u.z,w+.16,.42,1,0x1a1216);barra(u.x,y,u.z,w,.26,k,u.bando==='R'?0xff5a4a:k>.5?0x5fe07a:k>.25?0xffd25a:0xff8a5a);}}
    for(const [I,n] of [[this.sombra,ns],[this.anillo,na],[this.barra,nb]]){I.count=n;I.instanceMatrix.needsUpdate=true;if(I.instanceColor)I.instanceColor.needsUpdate=true;}
    for(const k in this.tropas)this.tropas[k].listo();
    let n=0;for(const p of b.proyectiles){if(n>=12)break;const k=p.t/p.dura;m.makeTranslation(p.x0+(p.x1-p.x0)*k,1.3*(1-k)+Math.sin(k*Math.PI)*5+.3,p.z0+(p.z1-p.z0)*k);this.bolas.setMatrixAt(n++,m);}this.bolas.count=n;this.bolas.instanceMatrix.needsUpdate=true;
    if(this.meta.visible){this.metaT+=dt;const s=1+this.metaT*4;this.meta.scale.set(s,1,s);this.meta.material.opacity=Math.max(0,1-this.metaT*2);if(this.metaT>.5)this.meta.visible=false;}
    if(this.salida.visible)this.salida.children[0].material.opacity=.32+Math.sin(t*4)*.12;
    this.particulas(b,dt);this.puntos.material.uniforms.alto.value=this.h*this.px/(2*Math.tan(this.cam.fov*Math.PI/360));this.r.render(this.s,this.cam);}
  particulas(b,dt){if(dt>0){const R=()=>Math.random()-.5;
      if(b.F.fuego)for(const [x,z] of this.villa.fuegos){if(Math.random()<dt*18)this.soplo(x+R()*5,5.4+R(),z+R()*5,{vy:3,tam:1.9,crece:-.5,r:1,g:.45+Math.random()*.35,b:.12,a:.95,dura:.8});if(Math.random()<dt*4)this.soplo(x+R()*3,7,z+R()*3,{vy:3.4,vx:1.6,tam:1.6,crece:1.5,r:.3,g:.27,b:.27,a:.5,dura:2.8,frena:0});}
      if(b.F.esperanza&&b.tf>14&&b.tf<48&&Math.random()<dt*16)this.soplo(R()*60,1,-146+R()*8,{vy:1.6,vx:R()*3,tam:3,crece:2.4,r:.88,g:.74,b:.52,a:.6,dura:2.4});
      for(const u of b.unidades)if(u.anim==='andar'&&!u.fuera&&u.T.radio>1.1&&Math.random()<dt*5)this.soplo(u.x+R(),.3,u.z+R(),{vy:.6,tam:.6,crece:1.2,r:.85,g:.7,b:.48,a:.5,dura:.7});}
    const g=this.puntos.geometry,P=g.attributes.position.array,C=g.attributes.aColor.array,T=g.attributes.aTam.array;
    this.H.forEach((p,i)=>{if(p.v>0){p.v-=dt;const f=Math.exp(-p.frena*dt);p.vx*=f;p.vz*=f;p.x+=p.vx*dt;p.y=Math.max(.2,p.y+p.vy*dt);p.z+=p.vz*dt;p.tam=Math.max(.05,p.tam+p.crece*dt);const k=Math.max(0,p.v/p.dura);P[i*3]=p.x;P[i*3+1]=p.y;P[i*3+2]=p.z;C[i*4]=p.r;C[i*4+1]=p.g;C[i*4+2]=p.b;C[i*4+3]=p.a*Math.min(1,k*1.8);T[i]=p.tam;}else C[i*4+3]=0;});
    for(const k in g.attributes)g.attributes[k].needsUpdate=true;}
}
