
/* =========================================================
   ROPA DE ÉPOCA: gorros, mantas, correajes y canastos hechos aquí, colgados de los huesos.
   Regla: el personaje del jugador usa los cuerpos Mage y Rogue; ningún rival los usa (ver LOOK en d_data).
   def.ropa={gorro,torso,espalda,joya,c,c2}. Medidas en unidades del modelo KayKit (cabeza: 1,2 a 2,2 de alto).
   ========================================================= */
const ROPA_MAT=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD,side:THREE.DoubleSide});
const ORO=0xe8b63a,PLATA=0xd4dae2,BLANCO=0xf2ede0,NEGRO=0x25222b;
const rp_pinta=(geo,col)=>{const g=geo.index?geo.toNonIndexed():geo,n=g.attributes.position.count,a=new Float32Array(n*3),c=new THREE.Color();
  for(let i=0;i<n;i+=3){c.set(typeof col==='function'?col(g.attributes.position,i):col);for(let k=0;k<3;k++)c.toArray(a,(i+k)*3);}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
function rp_junta(P){const G=new THREE.BufferGeometry();for(const [k,s] of [['position',3],['normal',3],['color',3]]){let n=0;for(const g of P)n+=g.attributes[k].array.length;const a=new Float32Array(n);n=0;for(const g of P){a.set(g.attributes[k].array,n);n+=g.attributes[k].array.length;}G.setAttribute(k,new THREE.BufferAttribute(a,s));}return G;}
const cil=(r1,r2,h,y,n=20,abierto=false)=>new THREE.CylinderGeometry(r1,r2,h,n,1,abierto).translate(0,y,0);
const caja=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
const bola=(r,x,y,z,sx=1,sy=1,sz=1)=>new THREE.SphereGeometry(r,10,7).scale(sx,sy,sz).translate(x,y,z);
/* escarapela: tricolor de 1812 (azul, blanco y amarillo) para patriotas, roja para realistas */
function escarapela(P,cols,x,y,z,r=.13){cols.forEach((c,i)=>P.push(rp_pinta(new THREE.CylinderGeometry(r*(1-i*.32),r*(1-i*.32),.04,14).rotateX(Math.PI/2).translate(x,y,z+i*.022),c)));}

const GORROS={
  chaco(P,o){ // chacó de infantería, con pompón y escarapela
    P.push(rp_pinta(cil(.59,.55,.42,2.16),o.c),rp_pinta(cil(.615,.605,.07,2.38),o.c2),rp_pinta(cil(.575,.565,.09,1.97),o.c2));
    P.push(rp_pinta(new THREE.CylinderGeometry(.66,.66,.05,20,1,false,-1.05,2.1).scale(1,1,1.18).rotateX(.16).translate(0,2.03,.02),NEGRO));
    escarapela(P,o.esc,0,2.2,.58);
    P.push(rp_pinta(bola(.12,0,2.46,.5),o.pluma),rp_pinta(bola(.1,0,2.62,.49,1,1.5,1),o.pluma2));},
  birretina(P,o){ // gorra alta de granadero: el batallón de Granaderos de Chile (1810) la usaba en vez del morrión
    const f=(k,z,d,c)=>{const s=new THREE.Shape();s.moveTo(-.5*k,0);s.quadraticCurveTo(-.5*k,.45*k,0,.92*k);s.quadraticCurveTo(.5*k,.45*k,.5*k,0);s.lineTo(-.5*k,0);
      P.push(rp_pinta(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:10}).rotateX(-.14).translate(0,1.93,z),c));};
    f(1.12,.47,.05,ORO);f(.98,.5,.05,o.c);f(.98,.44,.05,o.c);
    P.push(rp_pinta(new THREE.ConeGeometry(.56,.8,18,1,true).scale(1,1,.95).rotateX(-.05).translate(0,2.3,0),o.c),rp_pinta(new THREE.TorusGeometry(.555,.07,6,24).rotateX(Math.PI/2).translate(0,1.95,0),o.c2));
    escarapela(P,o.esc,0,2.24,.545,.15);P.push(rp_pinta(bola(.1,0,2.88,.36),o.pluma),rp_pinta(bola(.08,0,3.0,.35),o.pluma2));},
  bonete(P,o){ // bonete arribano: gorro de paño en punta, rojo o azul, de los campesinos del Maule al sur
    const n=6,g=new THREE.CylinderGeometry(.12,.57,.66,18,n,true).translate(0,2.27,0),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const k=Math.max(0,(p.getY(i)-1.94)/.66);p.setZ(i,p.getZ(i)-k*k*.34);p.setY(i,p.getY(i)-k*k*.08);}g.computeVertexNormals();
    P.push(rp_pinta(g,(q,i)=>{const f=n-1-((i/6|0)%n);return f===2?o.c2:f===3?BLANCO:o.c;}));
    P.push(rp_pinta(new THREE.TorusGeometry(.56,.075,7,24).rotateX(Math.PI/2).translate(0,1.95,0),o.c2),rp_pinta(bola(.13,0,2.52,-.36),o.c2));},
  bicornio(P,o){ // sombrero de dos picos de los oficiales
    const s=new THREE.Shape();s.moveTo(-.95,-.02);s.quadraticCurveTo(-.55,.12,-.42,.42);s.quadraticCurveTo(0,.78,.42,.42);s.quadraticCurveTo(.55,.12,.95,-.02);s.quadraticCurveTo(0,-.2,-.95,-.02);
    const e=(d,z,k,c)=>P.push(rp_pinta(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:8}).scale(k,k,1).translate(0,2.02,z),c));
    e(.1,.42,1,NEGRO);e(.1,-.52,1,NEGRO);e(.04,.4,1.05,o.c2);P.push(rp_pinta(bola(.56,0,2,0,1,.8,.95),NEGRO));escarapela(P,o.esc,.3,2.3,.53,.14);
    P.push(rp_pinta(bola(.1,.3,2.62,.48,1,2,1),o.pluma));},
  panuelo(P,o){ // pañuelo amarrado atrás, con lunares
    P.push(rp_pinta(new THREE.SphereGeometry(.575,20,9,0,6.284,0,1.62).scale(1,.9,1).rotateX(-.3).translate(0,1.72,-.02),o.c));
    P.push(rp_pinta(new THREE.TorusGeometry(.572,.03,5,24).rotateX(Math.PI/2-.3).translate(0,1.71,-.02),o.c2));
    for(const [t,f] of [[.75,0],[.75,.9],[.75,-.9],[1.15,.42],[1.15,-.42],[1.15,1.3],[1.15,-1.3],[.8,2.2],[.8,-2.2],[1.15,3.1],[1.2,2.4],[1.2,-2.4]])P.push(rp_pinta(new THREE.CircleGeometry(.05,8).rotateX(-Math.PI/2).translate(0,.582,0).rotateX(t).rotateY(f).scale(1,.9,1).rotateX(-.3).translate(0,1.72,-.02),BLANCO));
    P.push(rp_pinta(bola(.1,0,1.53,-.6),o.c));for(const s of [-1,1])P.push(rp_pinta(new THREE.ConeGeometry(.12,.42,6).scale(1,1,.4).rotateZ(s*.5).translate(s*.13,1.34,-.62),o.c));},
  flores(P,o){ // pañuelo con flores de copihue
    GORROS.panuelo(P,o);for(let i=0;i<5;i++){const a=-.9+i*.45;P.push(rp_pinta(new THREE.ConeGeometry(.085,.19,7).rotateX(Math.PI-.25).rotateY(a).translate(Math.sin(a)*.56,1.95-Math.abs(a)*.05,Math.cos(a)*.56),i%2?0xf4f0f0:0xe0365a));}},
  trarilonko(P,o){ // cintillo mapuche: tejido, o de plata con colgantes
    const hw=new THREE.CylinderGeometry(.585,.585,.13,28,1,true).translate(0,1.94,0);let k=0;P.push(rp_pinta(hw,()=>o.plata?PLATA:(k++>>1)%4<2?o.c2:BLANCO));
    if(o.plata)for(let i=0;i<7;i++){const a=-1.2+i*.4;P.push(rp_pinta(new THREE.CylinderGeometry(.06,.06,.025,10).rotateX(Math.PI/2).rotateY(a).translate(Math.sin(a)*.6,1.83,Math.cos(a)*.6),PLATA));}
    else for(const s of [0,1])P.push(rp_pinta(caja(.07,.4,.03,.05+s*.11,1.72-s*.05,-.6),s?BLANCO:o.c2));}
};
/* poncho grueso (el que se compra): lana color tierra con flecos */
function flecos(P,o,y,r){for(let i=0;i<26;i++){const a=i/26*6.283;P.push(rp_pinta(new THREE.ConeGeometry(.045,.17,4).rotateX(Math.PI).translate(Math.sin(a)*r,y-.08,Math.cos(a)*r*.92),i%2?o.c2:BLANCO));}}
const TORSOS={
  correaje(P,o){for(const s of [-1,1])P.push(rp_pinta(new THREE.TorusGeometry(1,.075,4,28).scale(.47,.445,.62).rotateY(Math.PI/2).rotateZ(s*.6).translate(0,.93,0),BLANCO));
    P.push(rp_pinta(caja(.15,.15,.05,0,.95,.44),ORO));TORSOS.charreteras(P,o);},
  charreteras(P,o){for(const s of [-1,1]){P.push(rp_pinta(new THREE.CylinderGeometry(.15,.15,.06,14).translate(s*.36,1.27,0),ORO));for(let i=0;i<6;i++){const a=i/5*3.14-1.57;P.push(rp_pinta(new THREE.CylinderGeometry(.026,.026,.13,5).translate(s*(.36+Math.cos(a)*.14),1.18,Math.sin(a)*.14),ORO));}}},
  manta(P,o){ // manta corta con listas de colores
    P.push(rp_pinta(new THREE.CylinderGeometry(.27,.58,.62,18,7,true).scale(1,1,.92).translate(0,.99,0),(p,i)=>{const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,f=Math.min(6,Math.floor((y-.68)/.62*7));return f===1?o.c2:f===2?BLANCO:f===3?o.c2:o.grueso?0x9a4a2a:o.c;}));if(o.grueso)flecos(P,o,.7,.57);
    P.push(rp_pinta(new THREE.TorusGeometry(.28,.055,6,16).rotateX(Math.PI/2).translate(0,1.28,0),o.c2));},
  makun(P,o){ // makuñ: manta mapuche con dibujos escalonados
    P.push(rp_pinta(new THREE.CylinderGeometry(.27,.6,.68,24,8,true).scale(1,1,.92).translate(0,.96,0),(p,i)=>{const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,x=Math.atan2(p.getX(i)+p.getX(i+1)+p.getX(i+2),p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/6.2832+.5;
      const f=Math.min(7,Math.floor((y-.62)/.68*8)),q=Math.floor(x*24+.001)%6,d=Math.abs(q-2.5);return f===0?o.c2:f>=1&&f<=5&&d+Math.abs(f-3)<2.6?(f===3&&d<1?o.c2:BLANCO):o.grueso?0x6a3428:o.c;}));if(o.grueso)flecos(P,o,.64,.59);
    P.push(rp_pinta(new THREE.TorusGeometry(.28,.05,6,16).rotateX(Math.PI/2).translate(0,1.28,0),o.c2));},
  coleto(P,o){P.push(rp_pinta(new THREE.CylinderGeometry(.33,.47,.66,16,1,true).scale(1,1,.95).translate(0,.94,0),0x7a4c2a),rp_pinta(new THREE.TorusGeometry(.46,.05,5,20).scale(1,.94,1).rotateX(Math.PI/2).translate(0,.63,0),0x54321c));
    for(let i=0;i<4;i++)P.push(rp_pinta(bola(.036,0,1.17-i*.14,.35+i*.036),ORO));},
  coraza(P,o){const c=o.cuero?0x5a3a24:0xaab4c0,b=o.cuero?PLATA:ORO;P.push(rp_pinta(new THREE.SphereGeometry(.5,18,10).scale(.95,.82,.92).translate(0,.92,0),c),rp_pinta(new THREE.TorusGeometry(.47,.045,6,22).scale(1,.94,1).rotateX(Math.PI/2).translate(0,.7,0),b));
    for(const s of [-1,1]){P.push(rp_pinta(bola(.045,s*.2,1.14,.36),b));P.push(rp_pinta(bola(.18,s*.36,1.2,0,1,.7,1),c));}}
};
const ESPALDAS={
  canasto(P,o){P.push(rp_pinta(new THREE.CylinderGeometry(.3,.22,.46,12,3).translate(0,.98,-.58),(p,i)=>Math.floor(p.getY(i)*9)%2?0xc08a4a:0x9a6a34),rp_pinta(new THREE.TorusGeometry(.3,.04,5,14).rotateX(Math.PI/2).translate(0,1.21,-.58),0x7a4c24));
    for(let i=0;i<7;i++){const a=i*.9;P.push(rp_pinta(new THREE.ConeGeometry(.1,.36,5).rotateZ(Math.cos(a)*.5).rotateX(Math.sin(a)*.5).translate(Math.cos(a)*.16,1.36,-.58+Math.sin(a)*.14),[0x5fae4a,0x3f8a3c,0x86c65a][i%3]));}
    for(let i=0;i<3;i++)P.push(rp_pinta(bola(.055,Math.cos(i*2.1)*.17,1.52,-.58+Math.sin(i*2.1)*.12),[0xf4d04a,0xe0365a,0xf4f0f0][i]));}
};
const JOYAS={trapelacucha(P){ // joya de plata del pecho
  P.push(rp_pinta(caja(.26,.05,.03,0,1.15,.37),PLATA),rp_pinta(new THREE.CylinderGeometry(.09,.09,.03,14).rotateX(Math.PI/2-.4).translate(0,.93,.47),PLATA));for(const s of [-1,0,1])P.push(rp_pinta(new THREE.BoxGeometry(.03,.18,.02).rotateX(-.4).translate(s*.08,1.05,.42),PLATA),rp_pinta(bola(.032,s*.07,.81,.52),PLATA));}};
const ROPA_GEO={};
function vestir(root,r,model){const det=DETALLADOS.includes(model);if(det){vestirDetallado(root,r,model);return;}root.updateMatrixWorld(true);
  const pon=(hueso,lista,tipo,d)=>{const b=root.getObjectByName(hueso);if(!b||!lista[tipo])return;const k=hueso+tipo+JSON.stringify(r);
    if(!ROPA_GEO[k]){const P=[];lista[tipo](P,r);ROPA_GEO[k]=rp_junta(P).translate(0,-d,0);}
    const m=new THREE.Mesh(ROPA_GEO[k],ROPA_MAT);m.name='ropa_'+tipo;m.userData.ropa=true;b.add(m);};
  if(gorroNuevo(r))gorroGrande(root.getObjectByName('head'),r);else pon('head',GORROS,r.gorro,1.242);pon('chest',TORSOS,r.torso,.973);pon('chest',ESPALDAS,r.espalda,.973);pon('chest',JOYAS,r.joya,.973);}
