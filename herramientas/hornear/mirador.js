// Copia el MIRADOR (web/parts/c8_mirador.js), el paisaje que se ve detrás del personaje al crearlo y en el inventario.
const N=require('./navegador.js');
const DENTRO=`(async()=>{
const G=crearMirador();G.updateMatrixWorld(true);const P=[],No=[],C=[],I=[],v=vec3(),n=vec3(),c=new THREE.Color(),m=new THREE.Matrix4(),nm=new THREE.Matrix3();
G.traverse(o=>{if(!o.isMesh||o.material.isShaderMaterial||o.material.map)return;const g=o.geometry,A=g.attributes,luz=o.material.isMeshBasicMaterial?0:1,x=g.index,K=A.position.count;
  for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){m.copy(o.matrixWorld);if(o.isInstancedMesh){const q=new THREE.Matrix4();o.getMatrixAt(k,q);m.multiply(q);}nm.getNormalMatrix(m);const b=P.length/3;const ic=new THREE.Color(1,1,1);if(o.instanceColor)o.getColorAt(k,ic);
    for(let i=0;i<K;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(m);n.fromBufferAttribute(A.normal,i).applyMatrix3(nm).normalize();P.push(v.x,v.y,v.z);No.push(n.x,n.y,n.z);c.copy(o.material.color).multiply(ic);if(A.color&&o.material.vertexColors){c.r*=A.color.getX(i);c.g*=A.color.getY(i);c.b*=A.color.getZ(i);}C.push(c.r,c.g,c.b,luz);}
    for(let i=0;i<(x?x.count:K);i++)I.push(b+(x?x.getX(i):i));}});
/* une los puntos iguales */
const M=new Map(),de=[],pri=[];for(let i=0;i<P.length/3;i++){const k=[0,1,2].map(q=>P[i*3+q].toFixed(3)+No[i*3+q].toFixed(1)+C[i*4+q].toFixed(2)).join();let j=M.get(k);if(j===undefined){M.set(k,j=pri.length);pri.push(i);}de.push(j);}
const p=pri.flatMap(i=>[P[i*3],P[i*3+1],P[i*3+2]]),q=pri.flatMap(i=>[No[i*3],No[i*3+1],No[i*3+2]]),k=pri.flatMap(i=>C.slice(i*4,i*4+4)),t=I.map(i=>de[i]);
await fetch('/mirador.bin',{method:'POST',body:new Blob([new Int32Array([pri.length,t.length]),new Float32Array(p),new Float32Array(q),new Float32Array(k),new Int32Array(t)])});return pri.length+' puntos, '+t.length/3+' triángulos';})()`;
(async()=>{const {ev,cerrar}=await N.abrir();try{console.log(await ev(DENTRO));}finally{await cerrar();}})().catch(e=>{console.error(e);process.exit(1);});
