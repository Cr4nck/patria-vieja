// Copia el mundo ya armado de la web (mallas, árboles, pasto, alturas y choques) a archivos que lee mundo.gd.
// Uso: node herramientas/hornear/mundo.js   (después, mundo.gd los convierte en godot/mundo/)
const {abrir}=require('./navegador'),fs=require('fs');
const DENTRO=`(async()=>{
const subir=(n,b)=>fetch('/'+n,{method:'POST',body:b}),M_=[],TEX=new Map(),texs=[];
let trozos=[],pos=0;const mete=a=>{const o=pos;trozos.push(new Uint8Array(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength)));pos+=a.byteLength;return[o,a.length];};
const tex=t=>{if(!t)return -1;if(TEX.has(t.source))return TEX.get(t.source);const id=texs.length;TEX.set(t.source,id);const c=document.createElement('canvas'),im=t.image;c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);texs.push(c);return id;};
const hsuelo=o=>o.name==='suelo'||o.userData.keep;
const mat=m=>{const k=m.customProgramCacheKey?m.customProgramCacheKey():'';if(m===hojaMat)return{t:'hoja'};if(m===pastoMat)return{t:'pasto'};if(m===mataMat)return{t:'mata'};if(m===waterMat)return{t:'agua'};if(m===seaMat)return{t:'mar'};if(m===rayoMat)return{t:'rayo'};
  const f=FACH.indexOf(m);if(f>=0||k==='fachada')return{t:'fach',f,tex:tex(m.map),mas:tex(FM[f])};if(m.isShaderMaterial)return{t:'nada'};
  const e=m.emissive&&m.emissive.getHex()?m.emissive.clone().multiplyScalar(m.emissiveIntensity).toArray():0;
  return{t:'normal',tex:tex(m.map),rep:m.map?[m.map.repeat.x,m.map.repeat.y]:0,det:/^detalle/.test(k)?+k.slice(7):0,ds:m.side===2?1:0,em:e,luz:m.isMeshBasicMaterial?0:1,alfa:m.transparent?m.opacity:1,sinNiebla:m.fog===false?1:0,po:m.polygonOffset?1:0};};
/* máscara de cada fachada: se pide compilando el material */
const FM=FACH.map(m=>{const s={uniforms:{},vertexShader:'',fragmentShader:''};m.onBeforeCompile(s);return s.uniforms.mTex.value;});
const v=new THREE.Vector3(),n3=new THREE.Matrix3(),c=new THREE.Color();
function geo(g,m,mw,color,flat){const P=g.attributes.position,N=g.attributes.normal,C=m.vertexColors&&g.attributes.color,U=g.attributes.uv,I=g.index,usa=new Map(),ord=[],ix=[];const tot=I?I.count:P.count;
  if(!flat)for(let i=0;i<tot;i++){const a=I?I.getX(i):i;let j=usa.get(a);if(j===undefined){usa.set(a,j=ord.length);ord.push(a);}ix.push(j);}else for(let i=0;i<tot;i++){ord.push(I?I.getX(i):i);ix.push(i);}
  const p=new Float32Array(ord.length*3),n=new Float32Array(ord.length*3),co=new Float32Array(ord.length*3),u=U?new Float32Array(ord.length*2):null;if(mw)n3.getNormalMatrix(mw);const b=color||m.color||c.set(0xffffff);
  ord.forEach((a,j)=>{v.fromBufferAttribute(P,a);if(mw)v.applyMatrix4(mw);v.toArray(p,j*3);if(N){v.fromBufferAttribute(N,a);if(mw)v.applyMatrix3(n3).normalize();v.toArray(n,j*3);}
    co[j*3]=b.r*(C?C.getX(a):1);co[j*3+1]=b.g*(C?C.getY(a):1);co[j*3+2]=b.b*(C?C.getZ(a):1);if(u){u[j*2]=U.getX(a);u[j*2+1]=U.getY(a);}});
  if(flat){const A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3();for(let i=0;i<ix.length;i+=3){A.fromArray(p,i*3);B.fromArray(p,i*3+3).sub(A);D.fromArray(p,i*3+6).sub(A);B.cross(D).normalize();for(let k=0;k<3;k++)B.toArray(n,(i+k)*3);}}
  /* puntos iguales en todo se guardan una vez */
  if(!flat){const M=new Map(),de=new Uint32Array(ord.length),q=[];for(let j=0;j<ord.length;j++){const r=(x,e)=>Math.round(x*e);const k=r(p[j*3],500)+','+r(p[j*3+1],500)+','+r(p[j*3+2],500)+','+(((r(n[j*3],60)+64)*128+r(n[j*3+1],60)+64)*128+r(n[j*3+2],60)+64)+','+((r(co[j*3],250)*512+r(co[j*3+1],250))*512+r(co[j*3+2],250))+(u&&m.map?','+r(u[j*2],4000)+','+r(u[j*2+1],4000):'');let t=M.get(k);if(t===undefined){M.set(k,t=q.length);q.push(j);}de[j]=t;}
    const toma=(a,t)=>{const o=new Float32Array(q.length*t);q.forEach((j,i)=>{for(let z=0;z<t;z++)o[i*t+z]=a[j*t+z];});return o;};const jx=[];for(let i=0;i<ix.length;i+=3){const a=de[ix[i]],b=de[ix[i+1]],d=de[ix[i+2]];if(a!==b&&b!==d&&a!==d)jx.push(a,b,d);}
    return{n:q.length,p:mete(toma(p,3)),no:mete(toma(n,3)),co:mete(toma(co,3)),uv:u&&m.map?mete(toma(u,2)):0,ix:mete(new Uint32Array(jx))};}
  return{n:ord.length,p:mete(p),no:mete(n),co:mete(co),uv:u&&m.map?mete(u):0,ix:mete(new Uint32Array(ix))};}
/* la pira del cerro de Talca se prende en la misión: va aparte de los leños */
scene.attach(TAL.fuego);ZOBJ.talca.push(TAL.fuego);
const lote=new Map(LOTES.map(l=>[l.m,l])),deZona=new Map();for(const z in ZOBJ)for(const o of ZOBJ[z])deZona.set(o,z);
const vivos=new Map();HORSES.forEach((h,i)=>vivos.set(h.g,['caballo',i,h.ph]));SHIPS.forEach((s,i)=>vivos.set(s.g,['barco',i,s.ph,s.y]));GULLS.forEach((g,i)=>vivos.set(g.g,['gaviota',i,g.cx,g.cz,g.r,g.y,g.sp,g.ph]));
vivos.set(TAL.balsa,['balsa',0,TAL.balsa.position.y]);vivos.set(TAL.fuego,['fuego',0]);
const aves=new Set(Object.values(AVES.M));
let nv=0,subido=0;const GID=new Map(),caja1=g=>{if(g.attributes.position.count!==24||g.attributes.color)return 0;g.computeBoundingBox();const {min,max}=g.boundingBox;return Math.abs(min.x+.5)+Math.abs(min.y)+Math.abs(min.z+.5)+Math.abs(max.x-.5)+Math.abs(max.y-1)+Math.abs(max.z-.5)<1e-4&&g.index.count<=36;};
for(const o of [...scene.children]){if(o.userData.char||o===sky||o===glider||o.isLight||o.isPoints||aves.has(o))continue;const L=lote.get(o),z=L?L.zona:deZona.get(o)||(o.userData.keep?'siempre':0);
  if(!z)continue;if(o.isGroup||vivos.has(o)){o.updateMatrixWorld(true);const vv=vivos.get(o),inv=o.matrixWorld.clone().invert(),h=HORSES.find(h=>h.g===o);
    o.traverse(q=>{if(!q.isMesh)return;let cab=0;if(h)for(let a=q;a;a=a.parent)if(a===h.head)cab=1;const info=mat(q.material);if(info.t==='nada')return;const mw=vv?inv.clone().multiply(q.matrixWorld):q.matrixWorld;
      M_.push({z,mat:info,s:q.castShadow?1:0,vivo:vv||0,cab:cab?h.head.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv).toArray():0,xf:vv?o.matrixWorld.toArray():0,g:geo(q.geometry,q.material,mw,0,q.material.flatShading)});});continue;}
  if(!o.isMesh)continue;o.updateMatrixWorld(true);if(smokeP.some(s=>s.m===o))continue;const info=mat(o.material);if(info.t==='nada')continue;const d={z,mat:info,s:o.castShadow?1:0,lejos:L?L.lejos:0,cord:CORDILLERA.includes(o)?1:0};
  if(L&&L.L){/* piezas repetidas: una malla y muchas copias. Las cajas sin tapa usan la caja entera */
    const G2=new Map();for(const e of L.L){let g=e[0];const m=caja1(g);if(m)g=G.caja;if(!G2.has(g))G2.set(g,[]);G2.get(g).push(e);}
    for(const [g,l] of G2){if(!GID.has(g))GID.set(g,GID.size);const k=GID.get(g)+(info.t==='mata'?'m':''),X=new Float32Array(l.length*16),K=new Float32Array(l.length*3);l.forEach((e,i)=>{X.set(e[1].map(v=>Math.round(v*1000)/1000),i*16);K.set([e[2],e[3],e[4]],i*3);});
      M_.push({...d,gid:k,g:geo(g,{vertexColors:!!g.attributes.color,color:c.set(0xffffff)},0,0,0),inst:l.length,xf:mete(X),ic:mete(K),det:0,mw:new THREE.Matrix4().toArray()});}continue;}
  if(o.isInstancedMesh){const n=o.count;d.g=geo(o.geometry,o.material,0,0,o.material.flatShading);if(info.t==='fach'||n<1);d.inst=n;d.xf=mete(new Float32Array(o.instanceMatrix.array.slice(0,n*16)));d.ic=o.instanceColor?mete(new Float32Array(o.instanceColor.array.slice(0,n*3))):0;const q=o.geometry.attributes.aDet;d.det=q?mete(new Float32Array(q.array)):0;d.mw=o.matrixWorld.toArray();}
  else d.g=geo(o.geometry,o.material,o.matrixWorld,0,o.material.flatShading);
  M_.push(d);
  if(pos-subido>5e7){await subir('mundo_'+(nv++)+'.bin',new Blob(trozos));trozos=[];subido=pos;}}
await subir('mundo_'+(nv++)+'.bin',new Blob(trozos));
for(const t of [detailTex,hojaTex]){const c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(t.image,0,0);texs.push(c);}
const nt=texs.length;for(let i=0;i<nt;i++)await subir(i===nt-2?'t_detalle.png':i===nt-1?'t_hoja.png':'t_'+i+'.png',await (await fetch(texs[i].toDataURL('image/png'))).blob());
/* alturas cada medio metro, en centímetros, y por dónde no pasan los rivales */
const Z={stgo:[-332,-382,362,332],sur:[SUR.x0-2,SUR.z0-2,SUR.x1+2,SUR.z1+2],valpo:[VX-322,-242,VX+322,272],talca:[-262,TZ-292,298,TZ+176]},choq={};
for(const k in Z){const [x0,z0,x1,z1]=Z[k],w=(x1-x0)*2+1,h=(z1-z0)*2+1,A=new Int16Array(w*h),B=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i/2,z=z0+j/2;A[j*w+i]=Math.round(clamp(H(x,z),-300,300)*100);B[j*w+i]=blocked(x,z,.45)?1:enRoca(x,z)>0?2:0;}
  await subir('alt_'+k+'.bin',new Blob([A]));await subir('paso_'+k+'.bin',new Blob([B]));
  const T=[],R=[],Ci=[],enZ=(x,z)=>zoneOf(x,z)===k,vist=new Set();for(const l of TECHO.values())for(const b of l)if(!vist.has(b)&&enZ(b.x,b.z)){vist.add(b);const s=SHIPS.findIndex(s=>s.cajas&&s.cajas.includes(b));T.push([b.x,b.z,b.w,b.d,b.h,b.th,b.eje==='x'?0:1,b.c,b.s,s]);}
  if(k==='stgo'){for(const q of RECTS.slice(NCUADRAS)){const rio=Math.abs(q[2]-q[0])>200,t=techo((q[0]+q[2])/2,(q[1]+q[3])/2)>1;if(!t)R.push([...q.slice(0,4),rio?4:2.7,rio?1:0]);}
    for(const c of CIRC)if(enZ(c[0],c[1]))Ci.push([c[0],c[1],c[2],H(c[0],c[1])+(c[2]>4?5:2.9)]);const s=new Set();for(const l of EGRID.values())for(const c of l){const q=c.join();if(s.has(q))continue;s.add(q);if(enZ(c[0],c[1]))Ci.push([c[0],c[1],c[2],H(c[0],c[1])+(c[2]<.8?1.3:2.4)]);}}
  else if(k==='talca'){const s=new Set();for(const c of CIRC)if(enZ(c[0],c[1]))Ci.push([c[0],c[1],c[2],H(c[0],c[1])+2.9]);for(const l of [...EGRID.values(),...TGRID.values()])for(const c of l){const q=c.join();if(s.has(q)||!enZ(c[0],c[1]))continue;s.add(q);Ci.push([c[0],c[1],c[2],H(c[0],c[1])+(c[2]<.8?1.3:2.4)]);}}
  else{for(const q of k==='valpo'?VRECT:SRECT){const cx=(q[0]+q[2])/2,cz=(q[1]+q[3])/2,a=q[4]!==undefined?q[4]:techo(cx,cz)>-50?-99:12;if(a>-50)R.push([q[0],q[1],q[2],q[3],H(cx,cz)+a,0]);}
    const s=new Set();for(const l of (k==='valpo'?VGRID:SGRID).values())for(const c of l){const q=c[0]+','+c[1]+','+c[2];if(s.has(q))continue;s.add(q);if(c[3]>-50)Ci.push([c[0],c[1],c[2],H(c[0],c[1])+c[3]]);}
    for(const c of CIRC)if(enZ(c[0],c[1]))Ci.push([c[0],c[1],c[2],H(c[0],c[1])+2.9]);}
  choq[k]={caja:Z[k],w,h,techos:T,rects:R,circ:Ci};}
const lin=c=>c.toArray(),aire={};for(const k in AIRE){const a=AIRE[k];aire[k]={sol:lin(a.sol),fs:a.fs,cielo:lin(a.cielo),suelo:lin(a.suelo),fh:a.fh,niebla:lin(a.niebla),n0:a.n0,n1:a.n1,alto:lin(a.alto),medio:lin(a.medio),hor:lin(a.hor)};}
for(const [n,c] of [['stgo',mapBase0],['sur',mapBaseSur],['valpo',mapBaseValpo],['talca',mapBaseTalca]])await subir('mapa_'+n+'.png',await (await fetch(c.toDataURL('image/png'))).blob());
await subir('mundo.json',JSON.stringify({mallas:M_,aire,sun:SUN.toArray(),vientos:VIENTOS,vuelos:VUELOS.map(v=>({id:v.id,zona:v.zona,nombre:v.nombre,llega:v.llega,alto:v.alto,fin:v.fin,aros:v.aros})),humos:SMOKES,choq,
  sitios:{FORD,SRIVER,LAGUNA,MUELLE,VX,SZ,BRIDGE,RIVER,LOF,REWE,ARAUCO,MIRA,HILL,TZ,TPLAZA,TCERRO,TBALSA,TCAMPO,TPOSTA,TASALTO},mapas:{stgo:MB0,sur:MBS,valpo:MBV,talca:MBT},orilla:Array.from({length:131},(_,i)=>shoreZ(-325+i*5))}));
return M_.length+' mallas, '+nt+' texturas, '+(pos/1e6|0)+' MB';})()`;
(async()=>{const j=await abrir();console.log(await j.ev(DENTRO));await j.cerrar();})();
