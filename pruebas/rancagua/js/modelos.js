/* =========================================================
   MODELOS: convierte los personajes 3D del juego en tropas livianas.
   Dibujar 100 personajes con esqueleto es muy pesado para un celular. Por eso, al cargar,
   se calcula cada animación una sola vez y se guarda en una textura (cada fila es un cuadro).
   Después la tarjeta gráfica dibuja a todos los soldados iguales de una sola vez.
   ========================================================= */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const MODELOS={};let CLIPS={};
const cargador=new GLTFLoader();cargador.setMeshoptDecoder(MeshoptDecoder);
const GRAD=(()=>{const t=new THREE.DataTexture(new Uint8Array([95,165,220,255]),4,1,THREE.RedFormat);t.needsUpdate=true;return t;})();
export const toon=o=>new THREE.MeshToonMaterial({gradientMap:GRAD,...o});

export async function cargarModelos(base,avance){
  const nombres=['Knight','Mage','Rogue','Barbarian','OHiggins'];let listos=0;
  await Promise.all(nombres.map(async n=>{
    const r=await fetch(base+n+'.json');if(!r.ok)throw new Error('No se pudo cargar '+n);
    const bin=Uint8Array.from(atob((await r.json()).glb),c=>c.charCodeAt(0)).buffer;
    /* las páginas de Claude no dejan leer imágenes con fetch: sin createImageBitmap, Three.js las carga como <img> */
    const cib=window.createImageBitmap;window.createImageBitmap=undefined;let p;try{p=cargador.parseAsync(bin,'');}finally{window.createImageBitmap=cib;}
    MODELOS[n]=await p;
    if(n==='Knight')for(const a of MODELOS[n].animations)CLIPS[a.name]=a;
    avance(++listos/nombres.length);}));
}

/* ---------- Color de la ropa: cambia un rango de tonos de la textura por otro color ---------- */
function teñir(modelo,reglas){
  let base;MODELOS[modelo].scene.traverse(o=>{if(o.isMesh&&o.material.map&&!base)base=o.material.map;});
  const L=modelo==='OHiggins'?512:256,c=document.createElement('canvas');c.width=c.height=L;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(base.image,0,0,L,L);
  if(reglas.length){const id=g.getImageData(0,0,L,L),d=id.data,k=new THREE.Color(),hsl={};
    const R=reglas.map(r=>({...r,...new THREE.Color(r.a).getHSL({})}));
    for(let i=0;i<d.length;i+=4){k.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255).getHSL(hsl);
      for(const r of R)if(hsl.h>=r.de&&hsl.h<=r.hasta&&hsl.s>=(r.sMin??.18)&&hsl.s<=(r.sMax??1)){
        k.setHSL(r.h,Math.min(1,r.s*(.6+hsl.s*.6)),Math.min(1,Math.max(0,r.l+(r.luz??.1)+(hsl.l-.42)*.7)));d[i]=k.r*255;d[i+1]=k.g*255;d[i+2]=k.b*255;break;}}
    g.putImageData(id,0,0);}
  const t=new THREE.CanvasTexture(c);t.flipY=base.flipY;t.colorSpace=THREE.SRGBColorSpace;return t;}

/* ---------- Piezas hechas con código: armas, gorros, caballo y cañón ---------- */
export function pintar(geo,color){const g=geo.index?geo.toNonIndexed():geo,n=g.attributes.position.count,c=new THREE.Color(color),a=new Float32Array(n*3);
  for(let i=0;i<n;i++)c.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g;}
export function unir(lista){const G=new THREE.BufferGeometry();
  for(const [k,s] of [['position',3],['normal',3],['color',3]]){let n=0;for(const g of lista)n+=g.attributes[k].array.length;
    const a=new Float32Array(n);n=0;for(const g of lista){a.set(g.attributes[k].array,n);n+=g.attributes[k].array.length;}G.setAttribute(k,new THREE.BufferAttribute(a,s));}return G;}
const caja=(w,h,d,x,y,z,c)=>pintar(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c);
const cil=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n);
const bola=(r,x,y,z,sx,sy,sz,c)=>pintar(new THREE.SphereGeometry(r,10,7).scale(sx,sy,sz).translate(x,y,z),c);
const ORO=0xe8b63a,NEGRO=0x25222b,FIERRO=0x8a93a0,MADERA=0x7a4a2a,BLANCO=0xf2ede0;
/* el cañón del arma apunta a +z y el origen es donde va la mano */
const ARMAS={
  fusil:()=>unir([caja(.09,.17,.55,0,-.05,-.28,MADERA),caja(.08,.1,1,0,0,.4,MADERA),pintar(cil(.035,.035,1.35,6).rotateX(Math.PI/2).translate(0,.06,.6),FIERRO),pintar(new THREE.ConeGeometry(.045,.5,4).rotateX(Math.PI/2).translate(0,.03,1.5),0xdfe6ee)]),
  sable:()=>unir([caja(.05,.1,1.15,0,0,.72,0xdfe6ee),caja(.22,.12,.06,0,0,.13,ORO),caja(.07,.08,.24,0,0,0,NEGRO)]),
  pala:()=>unir([pintar(cil(.04,.04,1.3,6).rotateX(Math.PI/2).translate(0,0,.4),MADERA),caja(.32,.05,.4,0,0,1.15,FIERRO)]),
};
/* medidas del cuerpo KayKit: la cabeza va de 1,2 a 2,2 de alto (se restan 1,242 al colgarlo del hueso) */
const escarapela=(cols,x,y,z,r)=>cols.map((c,i)=>pintar(cil(r*(1-i*.32),r*(1-i*.32),.05,12).rotateX(Math.PI/2).translate(x,y,z+i*.025),c));
const PATRIA=[0xf4c93a,0xf6f2ea,0x2f62c8],REY=[0xd22c34,0xf0c04a];
const GORROS={
  chaco:(c,c2,esc,pluma)=>[pintar(cil(.6,.55,.5,18).translate(0,2.2,0),c),pintar(cil(.63,.62,.08,18).translate(0,2.45,0),c2),pintar(cil(.6,.6,.03,18).translate(0,2.49,0),c),pintar(cil(.58,.57,.1,18).translate(0,1.98,0),c2),
    pintar(new THREE.CylinderGeometry(.68,.68,.05,16,1,false,-1.05,2.1).scale(1,1,1.18).translate(0,1.98,.02),NEGRO),...escarapela(esc,0,2.24,.6,.15),bola(.13,0,2.6,.5,1,1.8,1,pluma)],
  birretina:(c,c2,esc,pluma)=>[pintar(new THREE.ConeGeometry(.58,1,16).scale(1,1,.9).translate(0,2.42,0),c),pintar(new THREE.CircleGeometry(.52,20).scale(1,1.35,1).rotateX(-.16).translate(0,2.3,.52),c2),pintar(new THREE.CircleGeometry(.44,20).scale(1,1.35,1).rotateX(-.16).translate(0,2.3,.55),c),
    pintar(new THREE.TorusGeometry(.56,.08,6,20).rotateX(Math.PI/2).translate(0,1.95,0),c2),...escarapela(esc,0,2.25,.58,.17),bola(.1,0,3,.36,1,1.8,1,pluma)],
  bicornio:(c,c2,esc,pluma)=>{const s=new THREE.Shape();s.moveTo(-.98,-.02);s.quadraticCurveTo(-.55,.12,-.42,.42);s.quadraticCurveTo(0,.78,.42,.42);s.quadraticCurveTo(.55,.12,.98,-.02);s.quadraticCurveTo(0,-.2,-.98,-.02);
    const ala=(z,k,col,d)=>pintar(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:6}).scale(k,k,1).translate(0,2.02,z),col);
    return[ala(.42,1,c,.1),ala(-.52,1,c,.1),ala(.4,1.06,c2,.04),bola(.56,0,2,0,1,.8,.95,c),...escarapela(esc,.3,2.3,.54,.16),bola(.11,.3,2.65,.48,1,2,1,pluma)];},
  bonete:(c,c2)=>[pintar(new THREE.ConeGeometry(.57,.8,14).rotateX(-.25).translate(0,2.24,-.1),c),pintar(new THREE.TorusGeometry(.56,.09,6,20).rotateX(Math.PI/2).translate(0,1.94,0),c2)],
  panuelo:c=>[pintar(new THREE.SphereGeometry(.6,16,8,0,6.284,0,1.62).scale(1,.9,1).rotateX(-.3).translate(0,1.72,-.02),c)],
};
const PECHO={
  correas:()=>[-1,1].map(s=>pintar(new THREE.TorusGeometry(1,.075,4,24).scale(.49,.47,.62).rotateY(Math.PI/2).rotateZ(s*.6).translate(0,.93,0),BLANCO)),
  manta:(c,c2)=>[pintar(new THREE.CylinderGeometry(.28,.6,.62,16,1,true).scale(1,1,.92).translate(0,.98,0),c),pintar(new THREE.CylinderGeometry(.5,.54,.1,16,1,true).scale(1,1,.94).translate(0,.8,0),c2)],
};
function caballo(col,manta){ // devuelve las piezas fijas y las cuatro patas por separado
  const crin=0x2b2024,fijo=unir([bola(.52,0,1.35,0,1,1,1.75,col),pintar(cil(.24,.36,1,10).rotateX(.7).translate(0,1.95,.95),col),bola(.26,0,2.4,1.42,.85,.9,1.6,col),bola(.17,0,2.28,1.78,1,.9,1,0x4a3630),
    ...[-1,1].map(s=>pintar(new THREE.ConeGeometry(.08,.24,5).translate(s*.13,2.72,1.2),col)),...[-1,1].map(s=>bola(.05,s*.2,2.47,1.55,1,1,1,NEGRO)),
    caja(.12,.85,.3,0,2.15,.68,crin),pintar(new THREE.ConeGeometry(.17,1,7).rotateX(.35).translate(0,1.15,-1.1),crin),
    pintar(new THREE.SphereGeometry(.56,14,8,0,6.284,0,1.7).scale(1,1,1.05).translate(0,1.37,-.05),manta),bola(.3,0,1.9,-.08,1.1,.4,1.2,0x5a3520)]);
  const pata=()=>unir([pintar(cil(.15,.1,1,7).translate(0,-.5,0),col),pintar(cil(.12,.14,.18,7).translate(0,-1.02,0),NEGRO)]);
  return{fijo,patas:[[.27,.62,0],[-.27,.62,Math.PI],[.27,-.62,Math.PI*.8],[-.27,-.62,-Math.PI*.2]].map(p=>({geo:pata(),x:p[0],z:p[1],f:p[2]}))};}
function cañon(col){const rueda=x=>[pintar(new THREE.TorusGeometry(.62,.09,6,18).rotateY(Math.PI/2).translate(x,.65,0),col),...[0,1,2].map(i=>pintar(new THREE.BoxGeometry(.07,1.15,.08).rotateX(i*1.047).translate(x,.65,0),col)),pintar(cil(.13,.13,.18,8).rotateZ(Math.PI/2).translate(x,.65,0),FIERRO)];
  return unir([...rueda(-.62),...rueda(.62),pintar(cil(.07,.07,1.3,6).rotateZ(Math.PI/2).translate(0,.65,0),MADERA),caja(.3,.24,1.9,0,.55,-.85,col),
    pintar(cil(.2,.3,1.9,14).rotateX(Math.PI/2).translate(0,.98,.35),0xb5803a),pintar(new THREE.TorusGeometry(.2,.06,6,14).translate(0,.98,1.28),0xd9a24e),bola(.17,0,.98,-.68,1,1,1,0xb5803a),pintar(cil(.13,.13,.04,10).rotateX(Math.PI/2).translate(0,.98,1.31),NEGRO)]);}

/* ---------- Cómo se ve cada tropa ---------- */
const AZUL=0x2650b0,ROJO=0xb3262f;
const TELA_KNIGHT=c=>[{de:.93,hasta:1,a:c},{de:0,hasta:.04,a:c}],TELA_ROGUE=c=>[{de:.2,hasta:.56,a:c}],TELA_BARB=c=>[{de:.5,hasta:.72,a:c}],TELA_MAGE=c=>[{de:.62,hasta:.92,a:c}];
const ASPECTO={
  infante:  {cuerpo:'Rogue',tela:TELA_ROGUE(AZUL),gorro:['chaco',AZUL,ORO,PATRIA,0x5a9aff],pecho:['correas'],arma:'fusil'},
  granadero:{cuerpo:'Rogue',tela:TELA_ROGUE(0x1d3a86),gorro:['birretina',0x1d3a86,ORO,PATRIA,0xf4c93a],pecho:['correas'],arma:'fusil',alto:1.08},
  dragon:   {cuerpo:'Rogue',tela:TELA_ROGUE(AZUL),gorro:['bicornio',NEGRO,ORO,PATRIA,0x4a86ea],arma:'sable',caballo:[0x8a5a34,AZUL]},
  canon:    {cuerpo:'Rogue',tela:TELA_ROGUE(AZUL),gorro:['chaco',AZUL,ORO,PATRIA,0x5a9aff],cañon:0x2f5f9a},
  vecino:   {cuerpo:'Barbarian',tela:TELA_BARB(0x8a6a4a),gorro:['bonete',0x3a78c8,0xc8463a],pecho:['manta',0xb5763a,0xf0dcae],arma:'pala'},
  vecina:   {cuerpo:'Mage',tela:TELA_MAGE(0x2f7d68),gorro:['panuelo',0xf0c25a],arma:'pala'},
  ohiggins: {cuerpo:'OHiggins',tela:[],arma:'sable',caballo:[0xe9e2d6,AZUL],alto:1.1},
  chilote:  {cuerpo:'Rogue',tela:TELA_ROGUE(ROJO),gorro:['chaco',NEGRO,ROJO,REY,0xf0c04a],pecho:['correas'],arma:'fusil'},
  talavera: {cuerpo:'Rogue',tela:[{de:.2,hasta:.56,a:0xe6dfd2,luz:.22}],gorro:['birretina',NEGRO,ROJO,REY,0xd22c34],pecho:['correas'],arma:'fusil',alto:1.08},
  jinete:   {cuerpo:'Rogue',tela:TELA_ROGUE(ROJO),gorro:['bicornio',NEGRO,ORO,REY,0xf0c04a],arma:'sable',caballo:[0x4a3228,ROJO]},
  canonR:   {cuerpo:'Rogue',tela:TELA_ROGUE(ROJO),gorro:['chaco',NEGRO,ROJO,REY,0xf0c04a],cañon:0x8a3a34},
};
/* animación: [clip, cuadros, desde, hasta (parte del clip)] */
const ANIM={quieto:['Idle',6,0,1],andar:['Running_A',10,0,1],tiro:['Spellcast_Shoot',7,.1,.8],golpe:['1H_Melee_Attack_Stab',8,.05,.85],trabajo:['1H_Melee_Attack_Chop',8,0,.95],rendido:['Sit_Floor_Down',7,0,1]};
const ANIM_JINETE={...ANIM,golpe:['1H_Melee_Attack_Slice_Diagonal',8,.05,.85]};
const CICLO=new Set(['quieto','andar','trabajo']);
const PIERNAS=['hips','upperlegl','lowerlegl','footl','upperlegr','lowerlegr','footr'];
const ANCHO=1024,ALTO_M=2.5;   // ANCHO de la textura; ALTO_M: altura de un soldado en metros (exagerada, para verlo de lejos)

/* Guarda el esqueleto de un cuerpo listo para calcular dónde queda cada punto en cada cuadro. */
function cuerpoListo(nombre){
  const raiz=SkeletonUtils.clone(MODELOS[nombre].scene);raiz.updateMatrixWorld(true);const mallas=[];
  raiz.traverse(o=>{if(!o.isSkinnedMesh||/Cape/.test(o.name))return;
    const g=o.geometry,p=g.attributes.position,nr=g.attributes.normal,n=p.count,P=new Float32Array(n*3),Nn=new Float32Array(n*3),J=new Uint16Array(n*4),W=new Float32Array(n*4),v=V(),nm=new THREE.Matrix3().getNormalMatrix(o.bindMatrix);
    for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.bindMatrix).toArray(P,i*3);v.fromBufferAttribute(nr,i).applyMatrix3(nm).normalize().toArray(Nn,i*3);
      let s=0;for(let k=0;k<4;k++){J[i*4+k]=g.attributes.skinIndex.getComponent(i,k);s+=W[i*4+k]=g.attributes.skinWeight.getComponent(i,k);}for(let k=0;k<4;k++)W[i*4+k]/=s||1;}
    mallas.push({o,n,P,N:Nn,J,W,uv:g.attributes.uv,ix:g.index});});
  /* O'Higgins tiene otras medidas: se usan los giros de los huesos y se corrige la cadera */
  const cad=raiz.getObjectByName('hips').position.clone(),cadBase=MODELOS.Knight.scene.getObjectByName('hips').position,clips={};
  for(const k in CLIPS){if(nombre!=='OHiggins'){clips[k]=CLIPS[k];continue;}
    const e=cad.y/cadBase.y;clips[k]=new THREE.AnimationClip(k,CLIPS[k].duration,CLIPS[k].tracks.flatMap(t=>{if(t.name==='hips.position'){const q=t.clone();for(let i=0;i<q.values.length;i+=3){q.values[i]=cad.x+(q.values[i]-cadBase.x)*e;q.values[i+1]=cad.y+(q.values[i+1]-cadBase.y)*e;q.values[i+2]=cad.z+(q.values[i+2]-cadBase.z)*e;}return[q];}return t.name.endsWith('.quaternion')?[t]:[];}));}
  return{raiz,mallas,clips,mezcla:new THREE.AnimationMixer(raiz)};}
const CUERPOS={};

/* Hornea una tropa: une cuerpo, gorro, arma y montura, y calcula todos sus cuadros. */
export function hornear(tipo){
  const A=ASPECTO[tipo],C=CUERPOS[A.cuerpo]||(CUERPOS[A.cuerpo]=cuerpoListo(A.cuerpo)),{raiz,mezcla}=C;
  const h=n=>raiz.getObjectByName(n),huesos={cabeza:h('head'),pecho:h('chest'),mano:h('handslotr')};
  const medida=A.cuerpo==='OHiggins'?ALTO_M/1.95:ALTO_M/2.5,esc=medida*(A.alto||1),montado=!!A.caballo,anim=montado?ANIM_JINETE:ANIM;
  /* piezas rígidas: geometría + función que dice dónde está en cada cuadro */
  const piezas=[],colgar=(geos,hueso,baja)=>{const g=unir(geos).translate(0,-baja,0);piezas.push({g,m:()=>hueso.matrixWorld});};
  if(A.gorro)colgar(GORROS[A.gorro[0]](...A.gorro.slice(1)),huesos.cabeza,1.242);
  if(A.pecho)colgar(PECHO[A.pecho[0]](...A.pecho.slice(1)),huesos.pecho,.973);
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),pos=V(),uno=V(1,1,1),kArma=A.cuerpo==='OHiggins'?.8:1.15;
  if(A.arma)piezas.push({g:ARMAS[A.arma]().scale(kArma,kArma,kArma),m:(nom,f)=>{pos.setFromMatrixPosition(huesos.mano.matrixWorld);
    let giro=-1.25;   // al hombro
    if(A.arma==='fusil'){if(nom==='tiro'){pos.set(pos.x*.4,1.25,.35);giro=-.04;}else if(nom==='golpe'){giro=-.05;pos.y=1;}else if(nom==='rendido')giro=.35;}
    else if(nom==='golpe'||nom==='trabajo'){return M.copy(huesos.mano.matrixWorld).multiply(new THREE.Matrix4().makeRotationX(-Math.PI/2));}
    else giro=A.arma==='sable'?-.9:-1.1;
    return M.compose(pos,Q.setFromEuler(E.set(giro,0,0)),uno);}});
  const bestia=montado&&caballo(...A.caballo);
  if(bestia){const s=V(1,1,1).multiplyScalar(1.05*ALTO_M/2.5/esc);
    const bote=(nom,f)=>nom==='andar'?Math.abs(Math.sin(f*Math.PI*2))*.14:0;
    piezas.push({g:bestia.fijo,m:(nom,f)=>new THREE.Matrix4().compose(V(0,bote(nom,f)*s.y,0),new THREE.Quaternion().setFromEuler(new THREE.Euler(nom==='andar'?Math.sin(f*Math.PI*2)*.05:0,0,0)),s)});
    for(const p of bestia.patas)piezas.push({g:p.geo,m:(nom,f)=>new THREE.Matrix4().compose(V(p.x*s.x,(1.12+bote(nom,f))*s.y,p.z*s.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(nom==='andar'?Math.sin(f*Math.PI*2+p.f)*.85:0,0,0)),s)});}
  if(A.cañon!==undefined){const g=cañon(A.cañon),s=1.25/esc;piezas.push({g,m:(nom,f)=>new THREE.Matrix4().compose(V(0,0,(nom==='tiro'?-Math.sin(Math.min(1,f*1.6)*Math.PI)*.45:0)*s+.55*s),new THREE.Quaternion(),V(s,s,s))});}
  /* un artillero a cada lado del cañón; los demás, al centro */
  const puestos=A.cañon!==undefined?[V(1.45,0,-.5),V(-1.45,0,-.7)]:[V()];
  const nCuerpo=C.mallas.reduce((s,m)=>s+m.n,0),nP=piezas.reduce((s,p)=>s+p.g.attributes.position.count,0);
  /* las piezas rígidas que cuelgan del cuerpo se repiten por artillero; el cañón, una vez */
  const rep=puestos.length,total=nCuerpo*rep+piezas.reduce((s,p)=>s+p.g.attributes.position.count*(p.g===piezas[piezas.length-1].g&&A.cañon!==undefined?1:rep),0);
  const filas=Math.ceil(total/ANCHO),cuadros=Object.values(anim).reduce((s,a)=>s+a[1],0),D=new Float32Array(ANCHO*filas*cuadros*4);
  const uv=new Float32Array(total*2),color=new Float32Array(total*3).fill(1),conTex=new Float32Array(total),indice=[];
  const empaca=(x,y,z)=>Math.round((x*.5+.5)*255)+256*Math.round((y*.5+.5)*255)+65536*Math.round((z*.5+.5)*255);
  const info={};let cuadro=0,primera=true;const v=V(),n=V(),m3=new THREE.Matrix3(),bm=[];
  const sentado=montado&&(()=>{mezcla.stopAllAction();mezcla.clipAction(C.clips.Sit_Chair_Idle).reset().play();mezcla.setTime(0);
    const r=PIERNAS.map(k=>[h(k),h(k).position.clone(),h(k).quaternion.clone()]);mezcla.stopAllAction();
    for(const [b,,q] of r)if(/upperleg/.test(b.name))q.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),b.name.endsWith('l')?.45:-.45));return r;})();
  const altoSilla=montado?1.72*1.05*ALTO_M/2.5/esc:0;   // la cadera va justo sobre la montura
  for(const [nom,[clip,nc,a,b]] of Object.entries(anim)){info[nom]={ini:cuadro,n:nc,ciclo:CICLO.has(nom)};
    const dur=C.clips[clip].duration;mezcla.stopAllAction();const accion=mezcla.clipAction(C.clips[clip]);accion.reset();accion.play();
    for(let i=0;i<nc;i++,cuadro++){const f=i/(CICLO.has(nom)?nc:nc-1);mezcla.setTime((a+(b-a)*Math.min(f,.999))*dur);
      if(sentado){for(const [b,p,q] of sentado){b.position.copy(p);b.quaternion.copy(q);}}
      raiz.position.set(0,0,0);
      if(montado){raiz.updateMatrixWorld(true);const c=V().setFromMatrixPosition(h('hips').matrixWorld);raiz.position.set(-c.x,altoSilla-c.y+(nom==='andar'?Math.abs(Math.sin(f*Math.PI*2))*.12:0),-.1/esc-c.z);}
      raiz.updateMatrixWorld(true);
      let vi=0;const base=cuadro*filas*ANCHO*4;
      const pon=(px,py,pz,nx,ny,nz)=>{const o=base+vi*4;D[o]=px*esc;D[o+1]=py*esc;D[o+2]=pz*esc;D[o+3]=empaca(nx,ny,nz);vi++;};
      for(const off of puestos){const ox=off.x/esc,oz=off.z/esc;
        for(const s of C.mallas){const B=s.o.skeleton.bones,inv=s.o.skeleton.boneInverses;for(let k=0;k<B.length;k++)(bm[k]||(bm[k]=new THREE.Matrix4())).multiplyMatrices(B[k].matrixWorld,inv[k]);
          if(primera){const b0=vi;for(let k=0;k<s.ix.count;k++)indice.push(b0+s.ix.getX(k));for(let k=0;k<s.n;k++){uv[(b0+k)*2]=s.uv.getX(k);uv[(b0+k)*2+1]=s.uv.getY(k);conTex[b0+k]=1;}}
          for(let k=0;k<s.n;k++){const px=s.P[k*3],py=s.P[k*3+1],pz=s.P[k*3+2],nx=s.N[k*3],ny=s.N[k*3+1],nz=s.N[k*3+2];let X=0,Y=0,Z=0,A1=0,B1=0,C1=0;
            for(let j=0;j<4;j++){const w=s.W[k*4+j];if(!w)continue;const e=bm[s.J[k*4+j]].elements;
              X+=w*(e[0]*px+e[4]*py+e[8]*pz+e[12]);Y+=w*(e[1]*px+e[5]*py+e[9]*pz+e[13]);Z+=w*(e[2]*px+e[6]*py+e[10]*pz+e[14]);
              A1+=w*(e[0]*nx+e[4]*ny+e[8]*nz);B1+=w*(e[1]*nx+e[5]*ny+e[9]*nz);C1+=w*(e[2]*nx+e[6]*ny+e[10]*nz);}
            const l=Math.hypot(A1,B1,C1)||1;pon(X+ox,Y,Z+oz,A1/l,B1/l,C1/l);}}
        for(const p of piezas){const esCañon=A.cañon!==undefined&&p===piezas[piezas.length-1];if(esCañon&&off!==puestos[0])continue;
          const mt=p.m(nom,f),pa=p.g.attributes.position,na=p.g.attributes.normal,ca=p.g.attributes.color;m3.getNormalMatrix(mt);
          for(let k=0;k<pa.count;k++){if(primera){indice.push(vi);color.set([ca.getX(k),ca.getY(k),ca.getZ(k)],vi*3);}
            v.fromBufferAttribute(pa,k).applyMatrix4(mt);n.fromBufferAttribute(na,k).applyMatrix3(m3).normalize();pon(v.x+(esCañon?0:ox),v.y,v.z+(esCañon?0:oz),n.x,n.y,n.z);}}}
      primera=false;}}
  const t=new THREE.DataTexture(D,ANCHO,filas*cuadros,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(total*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(total*3),3));
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('aColor',new THREE.BufferAttribute(color,3));g.setAttribute('aTex',new THREE.BufferAttribute(conTex,1));g.setIndex(indice);
  return{geo:g,anim:info,tAnim:t,filas,mapa:teñir(A.cuerpo,A.tela)};}

/* ---------- Material que lee los cuadros desde la textura ---------- */
const LEER=(filas)=>`
  attribute vec3 aColor;attribute float aTex;attribute vec4 iCuadro;uniform highp sampler2D tAnim;varying vec3 vCol;varying float vTex,vLuz;
  vec4 cuadro(float f){int fila=int(f+.5)*${filas}+gl_VertexID/${ANCHO};return texelFetch(tAnim,ivec2(gl_VertexID%${ANCHO},fila),0);}
  vec3 normalDe(float w){return normalize(vec3(mod(w,256.),mod(floor(w/256.),256.),floor(w/65536.))/255.*2.-1.);}`;
function parchar(mat,H,borde){mat.onBeforeCompile=s=>{s.uniforms.tAnim={value:H.tAnim};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>'+LEER(H.filas))
      .replace('#include <uv_vertex>','#include <uv_vertex>\n vec4 q0=cuadro(iCuadro.x),q1=cuadro(iCuadro.y);vCol=aColor;vTex=aTex;vLuz=iCuadro.w;')
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalDe(q0.w);')
      .replace('#include <begin_vertex>',`vec3 transformed=mix(q0.xyz,q1.xyz,iCuadro.z)${borde?'+normalDe(q0.w)*.045':''};`);
    if(!borde)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCol;varying float vTex,vLuz;')
      .replace('#include <map_fragment>','diffuseColor.rgb*=mix(vCol,texture2D(map,vMapUv).rgb,step(.5,vTex));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),vLuz);');};
  mat.customProgramCacheKey=()=>'tropa'+H.filas+(borde?'b':'');return mat;}

/* Un ejército de soldados iguales. Cada cuadro del juego se llama a poner() por soldado y luego a listo(). */
export class Tropa{
  constructor(tipo,escena,max,conBorde){const H=hornear(tipo);this.anim=H.anim;this.n=0;
    this.iCuadro=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);this.iCuadro.setUsage(THREE.DynamicDrawUsage);H.geo.setAttribute('iCuadro',this.iCuadro);
    this.malla=new THREE.InstancedMesh(H.geo,parchar(toon({map:H.mapa}),H,false),max);this.malla.frustumCulled=false;this.malla.receiveShadow=true;this.malla.count=0;escena.add(this.malla);
    if(conBorde){this.borde=new THREE.InstancedMesh(H.geo,parchar(new THREE.MeshBasicMaterial({color:0x2a1c1c,side:THREE.BackSide}),H,true),max);this.borde.instanceMatrix=this.malla.instanceMatrix;this.borde.frustumCulled=false;this.borde.count=0;escena.add(this.borde);}
    this.max=max;}
  /* fase: 0 a 1 dentro de la animación */
  poner(x,y,z,giro,nombre,fase,luz=0,esc=1){if(this.n>=this.max)return;const a=this.anim[nombre],i=this.n++,e=this.malla.instanceMatrix.array,o=i*16,c=Math.cos(giro)*esc,s=Math.sin(giro)*esc;
    e[o]=c;e[o+1]=0;e[o+2]=-s;e[o+3]=0;e[o+4]=0;e[o+5]=esc;e[o+6]=0;e[o+7]=0;e[o+8]=s;e[o+9]=0;e[o+10]=c;e[o+11]=0;e[o+12]=x;e[o+13]=y;e[o+14]=z;e[o+15]=1;
    let f;if(a.ciclo){f=(fase%1)*a.n;}else f=Math.min(.9999,fase)*(a.n-1);
    const f0=Math.floor(f),q=this.iCuadro.array;q[i*4]=a.ini+f0;q[i*4+1]=a.ini+(a.ciclo?(f0+1)%a.n:Math.min(a.n-1,f0+1));q[i*4+2]=f-f0;q[i*4+3]=luz;}
  listo(){this.malla.count=this.n;if(this.borde)this.borde.count=this.n;this.malla.instanceMatrix.needsUpdate=true;this.iCuadro.needsUpdate=true;this.n=0;}
}
