/* =========================================================
   PEÑONES: laderas convertidas en paredes de roca con descansos de pasto, para trepar.
   Cada uno es una elipse (rx, rz); L es el alto de cada pared. Los costados se funden con el cerro,
   así que siempre se puede rodear caminando. El del Santa Lucía está en hillH (a_world.js).
   ========================================================= */
const ROCAS=[
  {x:VX+14,z:150,rx:25,rz:49,L:11,pasto:[.42,.62,.28]},          // Valparaíso: cerro que mira a la bahía
  {x:VX-170,z:10,rx:21,rz:12,L:8,pasto:[.50,.62,.30]},           // Valparaíso: barranco al pie del Castillo San José
  {x:-272,z:SZ-115,rx:46,rz:27,L:11,pasto:[.27,.46,.22]},        // Wallmapu: cordillera, detrás del cerro mirador
  {x:-164,z:SZ-128,rx:25,rz:20,L:9,pasto:[.30,.50,.23]}];        // Wallmapu: cara oriente del cerro mirador
const rocaE=(q,x,z)=>Math.hypot((x-q.x)/q.rx,(z-q.z)/q.rz);
/* cuánto manda la roca en un punto: 0 afuera, 1 al centro */
function enRoca(x,z){if(z<-1500)return enRisco(x,z);/* Talca: cerro de la señal, en b5_talca.js */if(x>-1500&&z<1500)return enPenon(x,z);for(const q of ROCAS)if(Math.abs(x-q.x)<q.rx&&Math.abs(z-q.z)<q.rz){const e=rocaE(q,x,z);if(e<1)return 1-suav(.74,1,e);}return 0;}
/* convierte la altura lisa h en escalones de roca */
function conRoca(x,z,h){for(const q of ROCAS)if(Math.abs(x-q.x)<q.rx&&Math.abs(z-q.z)<q.rz){const e=rocaE(q,x,z);if(e>=1)return h;
    const c=Math.max(0,h+(vnoise(x*.11+50,z*.11)-.5)*3*suav(0,4,h))/q.L,i=Math.floor(c),f=c-i;return lerp(h,q.L*(i+suav(.36,.45,f)*.88+f*.12),1-suav(.74,1,e));}return h;}
/* la malla gruesa del suelo se hunde bajo la roca, que lleva su propia malla fina */
function bajoRoca(x,z,h){if(!enRoca(x,z))return h;for(let k=0;k<8;k++)h=Math.min(h,H(x+Math.cos(k*.785)*3.8,z+Math.sin(k*.785)*3.8));return h-.9;}
function mallaRoca(q){const p=LOW?1.35:.95,nx=Math.ceil((q.rx+2)*2/p),nz=Math.ceil((q.rz+2)*2/p),id=new Map(),v=[],c=[],ix=[],e=.7;
  const pt=(i,k)=>{const key=i*1000+k;if(id.has(key))return id.get(key);const x=q.x-q.rx-2+i*p,z=q.z-q.rz-2+k*p,h=H(x,z);
    const pen=Math.hypot(H(x+e,z)-H(x-e,z),H(x,z+e)-H(x,z-e))/(2*e),roca=suav(1.1,1.9,pen),n=vnoise(x*.5,z*.5+h*.35),m=vnoise((x+z)*.35,h*.25),j=roca*.4,P=q.pasto;
    v.push(x+(hash(i,k)-.5)*j,h-(enRoca(x,z)<.03?.3:0),z+(hash(k,i)-.5)*j);
    c.push(lerp(P[0]+n*.08,.62+m*.22+n*.05,roca),lerp(P[1]+n*.06,.50+m*.19+n*.05,roca),lerp(P[2],.38+m*.15,roca));id.set(key,v.length/3-1);return v.length/3-1;};
  for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){if(rocaE(q,q.x-q.rx-2+(i+.5)*p,q.z-q.rz-2+(k+.5)*p)>1.05)continue;const a=pt(i,k),b=pt(i+1,k),d=pt(i,k+1),f=pt(i+1,k+1);ix.push(a,d,b,b,d,f);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true}));m.receiveShadow=m.castShadow=true;scene.add(m);return m;}
