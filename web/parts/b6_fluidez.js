/* =========================================================
   FLUIDEZ: el mundo quieto se junta en pocas mallas y no se vuelve a calcular.
   Va al final de todo lo que construye el mundo (b_*, b2_*, b3_*, b4_*), porque recorre ZOBJ.
   Un objeto que se mueve o que cambia después NO debe juntarse: ponerle userData.vivo=1
   (o tenerlo dentro de un grupo con userData.vivo).
   ========================================================= */
for(const h of HORSES)h.g.userData.vivo=1;for(const s of SHIPS)s.g.userData.vivo=1;for(const g of GULLS)g.g.userData.vivo=1;for(const p of smokeP)p.m.userData.vivo=1;TAL.balsa.userData.vivo=TAL.fuego.userData.vivo=1;
/* material sin brillo: se ve casi igual que el estándar rugoso y cuesta cerca de la mitad por punto de pantalla */
const MATES=new Map();
function mate(m){if(!m.isMeshStandardMaterial||m.metalness>0||m.roughness<.7)return m;if(MATES.has(m))return MATES.get(m);
  const l=new THREE.MeshLambertMaterial({map:m.map,color:m.color,vertexColors:m.vertexColors,flatShading:m.flatShading,side:m.side,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity});
  l.onBeforeCompile=m.onBeforeCompile;l.customProgramCacheKey=m.customProgramCacheKey;MATES.set(m,l);return l;}
const PINTADO=[Lote.mat,Object.assign(Lote.mat.clone(),{side:THREE.DoubleSide})];
/* junta las piezas sueltas de una zona por material y por cuadro del mapa */
function juntarZona(zona,CU=130){const B=new Map(),v=new THREE.Vector3(),nm=new THREE.Matrix3(),c=new THREE.Color(),fuera=[],caja=new THREE.Box3();
  const mira=o=>{if(o.userData.vivo||o.isInstancedMesh||o.isSkinnedMesh||o.isPoints||o.isLight)return;if(o.isMesh&&pieza(o))fuera.push(o);for(const h of o.children)mira(h);};
  const pieza=o=>{const g=o.geometry,m=o.material;if(!o.visible&&o.parent!==scene||Array.isArray(m)||m.isShaderMaterial||m.transparent||!g.attributes.normal||g.attributes.position.count>4000||o.children.length)return false;
    const liso=!m.map&&!(m.metalness>0)&&!m.flatShading&&m.emissive&&m.emissive.getHex()===0&&!g.attributes.color,mt=liso?PINTADO[m.side===THREE.DoubleSide?1:0]:mate(m);if(!liso&&!!g.attributes.color)return false;
    caja.setFromObject(o);const ctr=caja.getCenter(v),k=mt.uuid+'|'+(o.castShadow?1:0)+'|'+Math.floor(ctr.x/CU)+','+Math.floor(ctr.z/CU);let b=B.get(k);if(!b)B.set(k,b={mt,s:o.castShadow,p:[],n:[],u:[],c:[],i:[],liso});
    const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,b0=b.p.length/3;nm.getNormalMatrix(o.matrixWorld);c.copy(m.color);
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);b.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.n.push(v.x,v.y,v.z);if(liso)b.c.push(c.r,c.g,c.b);else b.u.push(U?U.getX(i):0,U?U.getY(i):0);}
    if(g.index)for(let i=0;i<g.index.count;i++)b.i.push(b0+g.index.getX(i));else for(let i=0;i<P.count;i++)b.i.push(b0+i);return true;};
  for(const o of ZOBJ[zona]){o.updateMatrixWorld(true);mira(o);}
  const van=new Set(fuera);for(const o of fuera)o.removeFromParent();ZOBJ[zona]=ZOBJ[zona].filter(o=>!van.has(o)&&!(o.isGroup&&!o.children.length&&(o.removeFromParent(),1)));
  for(const b of B.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));if(b.liso)g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));else g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setIndex(b.i);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,b.mt);m.castShadow=b.s;m.receiveShadow=true;m.visible=zona==='stgo';scene.add(m);ZOBJ[zona].push(m);}}
/* parte un terreno grande en baldosas que comparten los mismos puntos: lo que queda a tu espalda no se dibuja */
function trozar(o,n){const g=o.geometry,p=g.attributes.position,ix=g.index;if(!ix)return[o];g.computeBoundingBox();const {min,max}=g.boundingBox,L=Array.from({length:n*n},()=>[]);
  for(let i=0;i<ix.count;i+=3){const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2),x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;L[Math.min(n-1,Math.floor((x-min.x)/(max.x-min.x)*n))*n+Math.min(n-1,Math.floor((z-min.z)/(max.z-min.z)*n))].push(a,b,c);}
  const out=[],e=new THREE.Vector3();for(const t of L){if(!t.length)continue;const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(t);const bx=new THREE.Box3();for(const i of t)bx.expandByPoint(e.fromBufferAttribute(p,i));q.boundingBox=bx;q.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());
    const m=new THREE.Mesh(q,o.material);m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.visible=o.visible;m.name='suelo';o.parent.add(m);out.push(m);}
  o.removeFromParent();return out;}
const _monte=[];
for(const zona in ZOBJ){juntarZona(zona);
  ZOBJ[zona]=ZOBJ[zona].flatMap(o=>{if(!o.isMesh||o.isInstancedMesh)return[o];o.material=mate(o.material);return !o.userData.entero&&o.geometry.attributes.position.count>12000?trozar(o,5):[o];});
  for(const o of ZOBJ[zona])if(o.isInstancedMesh)o.material=mate(o.material);}
for(const o of [...scene.children])if(o.isMesh&&o.userData.keep&&o.geometry.attributes.position.count>3000)for(const m of trozar(o,4)){m.userData.keep=1;_monte.push(m);}   // cordillera
/* cofres, fogones, fichas y objetos de misión: solo los que están cerca */
let chicosT=0;
function chicosTick(dt,x,z){chicosT-=dt;if(chicosT>0)return;chicosT=.3;const R=LOW?110:170,v=(o,m)=>{m.visible=Math.hypot(o.x-x,o.z-z)<R;};for(const o of fichaObjs)v(o,o.m);for(const o of itemObjs)v(o,o.m);for(const o of chestObjs)v(o,o.g);for(const o of farolObjs)v(o,o.g);}
/* lo quieto se calcula una vez y nunca más; lo que no se ve, tampoco */
function esQuieto(o){if(o.userData.vivo)return false;if(o.isInstancedMesh)return o.position.lengthSq()===0;return o.isMesh&&!o.children.length&&!o.material.isShaderMaterial&&!o.material.transparent;}
const _quietos=new Set();for(const zona in ZOBJ)for(const o of ZOBJ[zona])if(esQuieto(o))_quietos.add(o);for(const l of LOTES)_quietos.add(l.m);
for(const m of _monte)_quietos.add(m);
for(const o of _quietos){o.updateMatrixWorld(true);o.userData.quieto=1;}
scene.matrixAutoUpdate=false;scene.updateMatrixWorld=function(){for(const o of this.children)if(o.visible&&!o.userData.quieto)o.updateMatrixWorld();};
