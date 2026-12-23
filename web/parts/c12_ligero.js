/* =========================================================
   PERSONAJES LIVIANOS: la misma figura con menos trabajo para el equipo.
   1. indexar: los puntos repetidos se guardan una vez (el dibujo queda idéntico).
   2. ligera: versión con menos triángulos, para los que están lejos y para las sombras.
   3. prepararLigero: le deja a cada personaje sus dos versiones; Char.lod() elige.
   ========================================================= */
const ATR_N=['normal','color','uv','skinIndex','skinWeight'];
function reducir(g,clave,promedio){const A=ATR_N.filter(k=>g.attributes[k]),P=g.attributes.position,n=P.count,M=new Map(),de=new Uint32Array(n),primero=[];
  for(let i=0;i<n;i++){const k=clave(i);let j=M.get(k);if(j===undefined){M.set(k,j=primero.length);primero.push(i);}de[i]=j;}
  const m=primero.length,o=new THREE.BufferGeometry();
  for(const k of ['position',...A]){const s=g.attributes[k],t=s.itemSize,a=new s.array.constructor(m*t);
    if(promedio&&(k==='position'||k==='normal'||k==='uv')){const c=new Uint32Array(m);for(let i=0;i<n;i++){const j=de[i];c[j]++;for(let q=0;q<t;q++)a[j*t+q]+=s.array[i*t+q];}
      for(let j=0;j<m;j++){let d=c[j];if(k==='normal'){d=Math.hypot(a[j*3],a[j*3+1],a[j*3+2]);if(d<1e-4){for(let q=0;q<3;q++)a[j*3+q]=s.array[primero[j]*3+q];d=1;}}for(let q=0;q<t;q++)a[j*t+q]/=d;}}
    else for(let j=0;j<m;j++)for(let q=0;q<t;q++)a[j*t+q]=s.array[primero[j]*t+q];
    o.setAttribute(k,new THREE.BufferAttribute(a,t,s.normalized));}
  const I=[],ix=g.index,N=ix?ix.count:n;for(let i=0;i<N;i+=3){const a=de[ix?ix.getX(i):i],b=de[ix?ix.getX(i+1):i+1],c=de[ix?ix.getX(i+2):i+2];if(a!==b&&b!==c&&a!==c)I.push(a,b,c);}
  o.setIndex(I);return o;}
/* junta solo los puntos que son iguales en todo */
function indexar(g){if(g.userData.de)return g;/* los mitos mueven sus puntos por su cuenta */
  const L=['position',...ATR_N].filter(k=>g.attributes[k]).map(k=>[g.attributes[k].array,g.attributes[k].itemSize,k==='position'?2e4:k==='uv'?4e3:k==='skinIndex'?1:250]);
  const r=reducir(g,i=>{let s='';for(const [a,t,e] of L)for(let q=0;q<t;q++)s+=String.fromCharCode((Math.round(a[i*t+q]*e)+32768)&65535);return s;},false);r.userData=g.userData;g.dispose();return r;}
/* junta los puntos que caen en el mismo cubito, sin mezclar colores: así la ropa conserva sus bordes */
function ligera(g,lado){const p=g.attributes.position.array,c=g.attributes.color?.array,u=g.attributes.uv?.array,s=g.attributes.skinIndex?.array;
  return reducir(g,i=>((Math.floor(p[i*3]/lado)+512)*1024+Math.floor(p[i*3+1]/lado)+512)*1024+Math.floor(p[i*3+2]/lado)+512+':'+(c?((c[i*3]*12|0)*16+(c[i*3+1]*12|0))*16+(c[i*3+2]*12|0):0)+':'+(u&&!c?Math.floor(u[i*2]*4):0)+(s?':'+s[i*4]:''),true);}
function prepararLigero(ch){ch.pares=[];
  for(const m of ch.som){const g=m.geometry;if(!g.index||g.userData.de||!m.material.isMeshToonMaterial)continue;
    let l=g.userData.lig;if(l===undefined){if(g.index.count<600)l=null;else{l=ligera(g,.042);if(l.index.count>g.index.count*.75){l.dispose();l=null;}}g.userData.lig=l;}
    if(l){m.userData.llena=g;ch.pares.push([m,g,l]);}}
  /* orejas, aros y otras piezas mínimas: no dan sombra propia y de lejos no se dibujan */
  ch.finas=ch.som.filter(m=>{if(m.isSkinnedMesh)return false;const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();return m.name==='barba'||g.index&&g.index.count<3200&&g.boundingBox===null&&(g.computeBoundingBox(),g.boundingBox.max.y-g.boundingBox.min.y<.16);});}
/* mientras se dibujan las sombras, todos usan su versión liviana: el borde de la sombra no cambia */
const CON_SOMBRA=new Set();
{const sm=renderer.shadowMap,normal=sm.render;sm.render=function(luces,esc_,cam){if(luces.length===0||!sm.enabled||sm.autoUpdate===false&&!sm.needsUpdate)return normal.call(sm,luces,esc_,cam);
  const v=[];for(const ch of CON_SOMBRA)if(ch.g.visible&&ch._sh&&!ch._lj)for(const p of ch.pares){p[0].geometry=p[2];v.push(p);}
  normal.call(sm,luces,esc_,cam);for(const p of v)p[0].geometry=p[1];};}
