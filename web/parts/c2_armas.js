
/* =========================================================
   ARMAS QUE SE NOTAN: arco, boleadoras y honda en la mano, posturas de tiro, estelas y golpes
   Los modelos no traen animación de arco: la postura se arma encima del reposo, hueso por hueso.
   ========================================================= */
/* d: cuánto dura; rel: cuándo sale el tiro (segundos, con velocidad 1). e_game dispara en ese mismo instante. */
const POSES={
  Tiro_Arco:{d:.8,rel:.2},Tiro_Arco_Alto:{d:1.05,rel:.3,alto:1},Tiro_Arco_Fuerte:{d:1.05,rel:.65},
  Tiro_Giro:{d:.62,rel:.2,giro:1},Tiro_Giro_Largo:{d:1.05,rel:.45,giro:1},
};
const poseTiro=(c,n,sp=1)=>{c.play(n,{once:true,speed:sp});return POSES[n].rel/sp*1000;};
const tv_tm=new Map();const tinta=col=>{if(!tv_tm.has(col))tv_tm.set(col,new THREE.MeshToonMaterial({color:col,gradientMap:GRAD}));return tv_tm.get(col);};
const CUERDA=new THREE.MeshBasicMaterial({color:0xf4ead0});
const cordel=(r=.018)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,4),CUERDA);m.userData.sinBorde=true;return m;};
const tv_a=new THREE.Vector3(),tv_b=new THREE.Vector3(),tv_c=new THREE.Vector3(),tv_d=new THREE.Vector3(),tv_e=new THREE.Vector3(),tv_q=new THREE.Quaternion(),tv_q2=new THREE.Quaternion(),tv_q3=new THREE.Quaternion(),tv_UP=new THREE.Vector3(0,1,0);
function tender(m,a,b){m.position.copy(a).add(b).multiplyScalar(.5);tv_d.copy(b).sub(a);const l=tv_d.length()||.001;m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(tv_UP,tv_d.divideScalar(l));}

/* ---------- Modelos (medidas en unidades del modelo KayKit: una persona mide ~2,5) ---------- */
function flechaGeo(L=1.25,g=1){ // punta hacia +Z, cola en el origen
  const pt=(geo,col)=>{const c=new THREE.Color(col),n=geo.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(a,i*3);geo.setAttribute('color',new THREE.BufferAttribute(a,3));return geo.index?geo.toNonIndexed():geo;};
  const P=[pt(new THREE.CylinderGeometry(.026*g,.026*g,L,5).rotateX(Math.PI/2).translate(0,0,L/2),0xc89a5a),pt(new THREE.ConeGeometry(.075*g,.24*g,4).rotateX(Math.PI/2).translate(0,0,L+.08*g),0xe8eef4)];
  for(let i=0;i<3;i++)P.push(pt(new THREE.BoxGeometry(.012*g,.13*g,.3*g).translate(0,.08*g,.17*g).rotateZ(i*2.094),i?0xfff4e0:0xe2483a));
  const pos=[],nor=[],col=[];for(const q of P){pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array);col.push(...q.attributes.color.array);}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));return G;}
const FLECHA=flechaGeo(),FLECHA_MAT=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD});
const ARCO={alto:.98,cuerda:-.3,tenso:-.86};
const arcoGeo=(()=>{const V=(y,z)=>new THREE.Vector3(0,y,z),h=ARCO.alto,z=ARCO.cuerda;
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-h-.06,z+.16),V(-h,z),V(-h*.72,-.06),V(-h*.32,.07),V(0,0),V(h*.32,.07),V(h*.72,-.06),V(h,z),V(h+.06,z+.16)]),28,.058,6);})();
function arcoNuevo(fino){const g=new THREE.Group();g.name='arco';g.scale.setScalar(fino?1.4:1.25); // grande a propósito: se tiene que ver desde atrás
  const palo=new THREE.Mesh(arcoGeo,tinta(fino?0x8a3a22:0xa8672e));g.add(palo);
  const puno=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.34,8),tinta(0x3a241a));puno.position.z=.02;g.add(puno);
  for(const s of [-1,1]){const v=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.09,8),tinta(fino?0xf2c14a:0xe2483a));v.position.set(0,s*.3,.06);g.add(v);}
  const c1=cordel(),c2=cordel(),fl=new THREE.Mesh(FLECHA,FLECHA_MAT);g.add(c1,c2,fl);
  const u={palo,c1,c2,fl};u.tensar=(z,conFlecha)=>{const k=(z-ARCO.cuerda)/(ARCO.tenso-ARCO.cuerda);palo.scale.set(1,1-.07*k,1+.55*k);
    const p=tv_e.set(0,0,z),y=ARCO.alto*(1-.07*k),zz=ARCO.cuerda*(1+.55*k);tender(c1,tv_a.set(0,y,zz),p);tender(c2,tv_a.set(0,-y,zz),p);fl.position.z=z;fl.visible=conFlecha;};
  u.tensar(ARCO.cuerda,false);g.userData=u;return g;}
function carcaj(col){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(.2,.15,.82,8),tinta(0x6a4024));g.add(t);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.215,.215,.1,8),tinta(col));b.position.y=.36;g.add(b);
  for(let i=0;i<4;i++){const f=new THREE.Mesh(FLECHA,FLECHA_MAT);f.scale.setScalar(.8);f.rotation.x=Math.PI/2;f.position.set(Math.cos(i*1.6)*.09,.86,Math.sin(i*1.6)*.09);f.userData.sinBorde=true;g.add(f);}
  return g;}
const BOLA=new THREE.IcosahedronGeometry(.17,1),PIEDRA=new THREE.DodecahedronGeometry(.15,0);
/* boleadoras: tres bolas con cordel; honda: dos cordeles y la piedra en su cuna */
function boleadorasNuevas(esHonda){const g=new THREE.Group();g.name='giro';const pts=[],cs=[],bs=[];const n=esHonda?1:3;
  for(let i=0;i<n;i++){const b=new THREE.Mesh(esHonda?PIEDRA:BOLA,tinta(esHonda?0xb8b2a6:[0xc9824a,0x8a4a2a,0xe0a860][i]));const p=new THREE.Vector3();pts.push(p);bs.push(b);const c=cordel(.026);cs.push(c);g.add(b,c);}
  let cuna=null;if(esHonda){cuna=new THREE.Mesh(new THREE.SphereGeometry(.17,8,5,0,6.3,1.5,1.7),tinta(0x7a4a2a));g.add(cuna);}
  const O=new THREE.Vector3();g.userData={L:esHonda?1.1:1.05,mostrar(v){for(let i=0;i<n;i++){bs[i].visible=v;if(!esHonda)cs[i].visible=v;}},
    poner(giro,ang){const L=this.L;for(let i=0;i<n;i++){const a=ang+i*.5,ab=(i-(n-1)/2)*.2;pts[i].set(Math.sin(a)*L*giro+ab*(1-giro),-.5*(1-giro)*(1-i*.14)+.7*giro,Math.cos(a)*L*giro);bs[i].position.copy(pts[i]);tender(cs[i],O,pts[i]);}if(cuna)cuna.position.copy(pts[0]);}};
  g.userData.poner(0,0);return g;}

/* ---------- Colgar el arma del personaje (antes de escalarlo) ---------- */
function colgarArmas(ch,def,root){const hr=root.getObjectByName('handslotr'),hl=root.getObjectByName('handslotl');
  if(def.weapon==='bow'&&hl){ch.arco=arcoNuevo(def.fino);hl.add(ch.arco);
    const pecho=root.getObjectByName('chest');if(pecho){root.updateMatrixWorld(true);const q=carcaj(def.fino?0xf2c14a:0xe2483a);pecho.getWorldPosition(tv_a);
      const m=new THREE.Matrix4().compose(tv_b.set(tv_a.x-.2,tv_a.y+.05,tv_a.z-.5),new THREE.Quaternion().setFromEuler(new THREE.Euler(-.12,0,.5)),tv_c.set(.82,.82,.82));
      m.premultiply(pecho.matrixWorld.clone().invert());m.decompose(q.position,q.quaternion,q.scale);pecho.add(q);}}
  if((def.weapon==='bolas'||def.weapon==='honda')&&hr){ch.giro=boleadorasNuevas(def.weapon==='honda');hr.add(ch.giro);}
  if(ch.arco||ch.giro){ch.hu={};for(const n of ['hips','spine','chest','head','upperarml','lowerarml','handl','handslotl','upperarmr','lowerarmr','handr','handslotr'])ch.hu[n]=root.getObjectByName(n);ch.guard=new Map();}}

/* ---------- Postura de tiro ---------- */
const suave=(a,b,x)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k);};
function girarMundo(b,q){b.parent.getWorldQuaternion(tv_q2);b.quaternion.premultiply(tv_q3.copy(tv_q2).invert().multiply(q).multiply(tv_q2));b.updateMatrixWorld(true);}
function apuntar(b,desde,actual,meta){tv_a.copy(actual).sub(desde).normalize();tv_b.copy(meta).sub(desde).normalize();girarMundo(b,tv_q.setFromUnitVectors(tv_a,tv_b));}
const tv_S=new THREE.Vector3(),tv_E=new THREE.Vector3(),tv_H=new THREE.Vector3(),tv_T=new THREE.Vector3(),tv_P=new THREE.Vector3(),tv_N=new THREE.Vector3();
/* brazo de dos huesos: lleva la mano a T con el codo hacia el lado P */
function brazo(sup,inf,mano,T,P){sup.getWorldPosition(tv_S);inf.getWorldPosition(tv_E);mano.getWorldPosition(tv_H);
  const l1=tv_S.distanceTo(tv_E),l2=tv_E.distanceTo(tv_H);tv_N.copy(T).sub(tv_S);const d=clamp(tv_N.length(),Math.abs(l1-l2)+.01,(l1+l2)*.995);tv_N.normalize();const meta=tv_T.copy(tv_S).addScaledVector(tv_N,d);
  const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));const perp=tv_P.copy(P).addScaledVector(tv_N,-P.dot(tv_N)).normalize();
  const codo=tv_c.copy(tv_S).addScaledVector(tv_N,x).addScaledVector(perp,h);
  apuntar(sup,tv_S,tv_E,codo);inf.getWorldPosition(tv_E);mano.getWorldPosition(tv_H);apuntar(inf,tv_E,tv_H,meta);}
const tv_u=new THREE.Vector3(),tv_v=new THREE.Vector3(),tv_w=new THREE.Vector3(),tv_qr=new THREE.Quaternion(),tv_qa=new THREE.Quaternion(),tv_eu=new THREE.Euler();
const enRoot=(ch,x,y,z,o)=>o.set(x,y,z).applyQuaternion(tv_qr); // dirección del personaje al mundo
function soltarPose(ch){for(const [b,q] of ch.guard)b.quaternion.copy(q);ch.guard.clear();}
function posar(ch,dt){const h=ch.hu,p=ch.pose;const esc=ch.root.scale.x*(ch.g.scale.x||1);let w=0,t=9,P=null;
  if(p){p.t+=dt*p.v;t=p.t;P=POSES[p.n];w=Math.max(suave(0,.07,t),p.w0*(1-suave(0,.07,t)))*(1-suave(P.d*.72,P.d,t));if(t>=P.d||ch.curName!==p.n){ch.pose=null;P=null;w=0;}}
  ch.pw=w;
  if(!ch.reposo){ // cómo cuelga el arma en reposo, medido una vez
    ch.g.updateMatrixWorld(true);ch.root.getWorldQuaternion(tv_qr);if(ch.arco){ch.arco.parent.getWorldQuaternion(tv_q2);ch.reposo=tv_q2.clone().invert().multiply(tv_qr).multiply(tv_qa.setFromEuler(tv_eu.set(.4,.35,-.6)));}else ch.reposo=new THREE.Quaternion();}
  if(w>.001){ch.g.updateMatrixWorld(true);ch.root.getWorldQuaternion(tv_qr);
    for(const n in h)ch.guard.set(h[n],h[n].quaternion.clone());
    if(ch.arco){const alto=P.alto?.75:0,rel=P.rel;const tira=suave(.03,rel-.02,t)*(t<rel?1:0),suelta=t<rel?0:1-suave(rel,rel+.1,t);
      const yaw=a=>tv_q.setFromAxisAngle(tv_UP,a);
      girarMundo(h.hips,yaw(-.35*w));girarMundo(h.spine,yaw(-.75*w));girarMundo(h.head,yaw(.95*w));
      // brazo del arco, estirado hacia el rival
      h.upperarml.getWorldPosition(tv_u);h.handslotl.getWorldPosition(tv_v);
      enRoot(ch,.42,Math.sin(alto)+.12,Math.cos(alto),tv_w).multiplyScalar(3*esc).add(tv_u);tv_v.lerp(tv_w.sub(tv_u).normalize().multiplyScalar(1.02*esc).add(tv_u),w);
      brazo(h.upperarml,h.lowerarml,h.handslotl,tv_v,enRoot(ch,.6,-1,0,tv_w));
      ch.arco.parent.getWorldQuaternion(tv_q2);tv_qa.copy(tv_q2).invert().multiply(tv_qr).multiply(tv_q3.setFromEuler(tv_eu.set(-alto,0,-.8)));
      ch.arco.quaternion.copy(ch.reposo).slerp(tv_qa,w);
      const z=ARCO.cuerda+(ARCO.tenso-ARCO.cuerda)*tira+(t>=rel&&t<rel+.16?Math.sin((t-rel)*110)*.05*suelta:0);
      ch.arco.userData.tensar(z,t<rel);ch.arco.updateMatrixWorld(true);
      // la otra mano tira la cuerda y al soltar se va hacia atrás
      tv_u.set(0,0,t<rel?z:ARCO.tenso-.22*(1-suelta)).applyMatrix4(ch.arco.matrixWorld);h.handslotr.getWorldPosition(tv_v);tv_v.lerp(tv_u,w*(1-suave(rel+.22,P.d*.8,t)));
      brazo(h.upperarmr,h.lowerarmr,h.handslotr,tv_v,enRoot(ch,-1,.15,-.5,tv_w));
    }else if(ch.giro){const rel=P.rel;const lanza=suave(rel-.05,rel+.07,t);
      girarMundo(h.spine,tv_q.setFromAxisAngle(tv_UP,(-.35+.95*lanza)*w));girarMundo(h.head,tv_q.setFromAxisAngle(tv_UP,(.3-.8*lanza)*w));
      h.upperarmr.getWorldPosition(tv_u);h.handslotr.getWorldPosition(tv_v);
      enRoot(ch,-.35*(1-lanza),1.05-1*lanza,.1+.95*lanza,tv_w).multiplyScalar(esc).add(tv_u);tv_v.lerp(tv_w,w);
      brazo(h.upperarmr,h.lowerarmr,h.handslotr,tv_v,enRoot(ch,-1,0,-.2,tv_w));
    }
  }else if(ch.arco){ch.arco.quaternion.copy(ch.reposo);if(ch._tz!==0)ch.arco.userData.tensar(ARCO.cuerda,false);}
  ch._tz=w>.001?1:0;
  if(ch.giro){const G=ch.giro,u=G.userData;const antes=P&&t<P.rel;u.mostrar(!P||antes||t>P.d*.8);
    ch.ga=(ch.ga||0)+dt*(p?p.v:1)*21;const k=P?(antes?suave(0,.1,t):ch.def.weapon==='honda'?.8*(1-suave(P.rel,P.rel+.25,t)):0):0;u.poner(k*.97,ch.ga);
    G.parent.updateWorldMatrix(true,false);G.parent.getWorldQuaternion(tv_q2);ch.root.getWorldQuaternion(tv_qr);G.quaternion.copy(tv_q2).invert().multiply(tv_qr);}
}

/* ---------- Estela del filo: cinta que sigue la hoja mientras pega ---------- */
const ESTELA_N=20,ESTELA_T=.17;
const ESTELA_MAT=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide});
class Estela{constructor(slot,col=0xffe6a0){this.slot=slot;this.h=[];this.c=new THREE.Color(col);
    // la hoja: el eje más largo del arma, medido en la mano
    slot.updateWorldMatrix(true,true);const inv=slot.matrixWorld.clone().invert(),bb=new THREE.Box3(),b1=new THREE.Box3();
    slot.traverse(o=>{if(o.isMesh&&o.visible&&o.material!==OUTLINE){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b1.copy(o.geometry.boundingBox).applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));bb.union(b1);}});
    this.ok=!bb.isEmpty();const s=bb.getSize(new THREE.Vector3()),m=bb.getCenter(new THREE.Vector3());const ax=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z';
    this.tip=m.clone();this.tip[ax]=Math.abs(bb.max[ax])>Math.abs(bb.min[ax])?bb.max[ax]:bb.min[ax];this.mid=m.clone();this.mid[ax]=this.tip[ax]*.42;
    const g=this.geo=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(ESTELA_N*6),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(ESTELA_N*8),4).setUsage(THREE.DynamicDrawUsage));
    const ix=[];for(let i=0;i<ESTELA_N-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}g.setIndex(ix);
    this.m=new THREE.Mesh(g,ESTELA_MAT);this.m.frustumCulled=false;this.m.visible=false;scene.add(this.m);}
  tick(dt,on){if(!this.ok)return;for(const q of this.h)q.t+=dt;while(this.h.length&&this.h[this.h.length-1].t>ESTELA_T)this.h.pop();
    if(on){this.slot.updateWorldMatrix(true,false);this.h.unshift({t:0,a:this.tip.clone().applyMatrix4(this.slot.matrixWorld),b:this.mid.clone().applyMatrix4(this.slot.matrixWorld)});}
    const H=this.h,n=H.length;this.m.visible=n>2;if(n<3)return;
    const p=this.geo.attributes.position.array,c=this.geo.attributes.color.array;const cr=(k,i,f)=>{const g=j=>H[clamp(j,0,n-1)][k],A=g(i-1),B=g(i),C=g(i+1),D=g(i+2),f2=f*f,f3=f2*f;
      return tv_a.set(0,0,0).addScaledVector(A,-.5*f3+f2-.5*f).addScaledVector(B,1.5*f3-2.5*f2+1).addScaledVector(C,-1.5*f3+2*f2+.5*f).addScaledVector(D,.5*f3-.5*f2);};
    for(let j=0;j<ESTELA_N;j++){const x=j/(ESTELA_N-1)*(n-1),i=Math.min(n-2,x|0),f=x-i;cr('a',i,f).toArray(p,j*6);cr('b',i,f).toArray(p,j*6+3);
      const k=Math.max(0,1-(H[i].t+(H[i+1].t-H[i].t)*f)/ESTELA_T),q=j*8;for(const o of [0,4]){c[q+o]=this.c.r*1.25;c[q+o+1]=this.c.g*1.25;c[q+o+2]=this.c.b*1.25;}c[q+3]=k*.9;c[q+7]=k*.12;}
    this.geo.attributes.position.needsUpdate=true;this.geo.attributes.color.needsUpdate=true;}
  quitar(){scene.remove(this.m);this.geo.dispose();}}

/* ---------- Lo que vuela ---------- */
const FLECHA_TIRO=flechaGeo(1.15,1.7);
const COLA_MAT=new THREE.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
const COLA_GEO=new THREE.ConeGeometry(.13,2.6,6,1,true).rotateX(-Math.PI/2).translate(0,0,-1.2);
function tiroNuevo(tipo){const g=new THREE.Group();
  if(tipo==='bolas'){const b=boleadorasNuevas(false);b.userData.L=.5;b.userData.poner(1,0);g.add(b);g.userData.gira=b;b.userData.poner=()=>{};const ch=b.children.filter(o=>o.geometry===BOLA),cs=b.children.filter(o=>o.geometry!==BOLA),O=new THREE.Vector3();ch.forEach((o,i)=>{const a=i*2.094;o.position.set(Math.sin(a)*.5,0,Math.cos(a)*.5);tender(cs[i],O,o.position);});}
  else if(tipo==='honda'){const p=new THREE.Mesh(PIEDRA,tinta(0xb8b2a6));p.scale.setScalar(1.2);g.add(p);g.userData.rueda=p;}
  else g.add(new THREE.Mesh(FLECHA_TIRO,FLECHA_MAT));
  const c=new THREE.Mesh(COLA_GEO,COLA_MAT);g.add(c);return g;}
function moverTiro(m,dt){const u=m.userData;if(u.gira)u.gira.rotation.y+=dt*22;if(u.rueda)u.rueda.rotation.x+=dt*14;}
/* lluvia: caen flechas, bolas o piedras sobre un lugar (solo se ve; el daño lo pone la habilidad) */
const caidas=[];
function lluvia(tipo,x,z,r,n=9){for(let i=0;i<n;i++){const m=tiroNuevo(tipo),a=rnd()*6.28,d=Math.sqrt(rnd())*r,tx=x+Math.cos(a)*d,tz=z+Math.sin(a)*d;m.visible=false;scene.add(m);caidas.push({m,x:tx,z:tz,y:H(tx,tz),t:-(i/n*.55+.12),fin:0});}}
function updCaidas(dt){for(let i=caidas.length-1;i>=0;i--){const c=caidas[i];c.t+=dt;if(c.t<0)continue;const k=Math.min(1,c.t/.24),alt=9*(1-k);c.m.visible=true;c.m.position.set(c.x-pl0(c).x*alt*.3,c.y+alt+.75,c.z-pl0(c).z*alt*.3);
    if(k<1){c.m.lookAt(c.x,c.y,c.z);moverTiro(c.m,dt);}else if(!c.fin){c.fin=1;c.m.children[c.m.children.length-1].visible=false;burst(c.x,c.y+.3,c.z,0xffe6a8,4,3,.35,.8);}
    if(c.t>.75){scene.remove(c.m);caidas.splice(i,1);}}}
const pl0=c=>c.dir||(c.dir={x:Math.sin(pl.face),z:Math.cos(pl.face)});
/* golpe: destello en estrella donde pega */
const CHISPA=(()=>{const s=new THREE.Shape();for(let i=0;i<16;i++){const a=i/16*6.283,r=i%2?.2:(i%4?.62:1);i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(r,0);}return new THREE.ShapeGeometry(s);})();
function destello(x,y,z,crit){const m=new THREE.Mesh(CHISPA,glowMat(crit?0xffb52e:0xfff0c0));const d=tv_a.set(camera.position.x-x,0,camera.position.z-z).normalize();m.position.set(x+d.x*.7,y,z+d.z*.7);m.quaternion.copy(camera.quaternion);m.rotateZ(rnd()*1.5);m.scale.setScalar(.3);scene.add(m);FX.push({m,pop:crit?1.7:1.1,life:.2,t:0});}
