/* =========================================================
   EXPANSIÓN: VALPARAÍSO, EL PUERTO DEL REINO (1810)
   La zona está al poniente del mapa (x < -1500): x = VX + lx.
   Al norte el mar (la bahía), una franja plana con el pueblo y el muelle,
   y al sur los cerros con casas de colores. Al oriente, El Almendral.
   ========================================================= */
const _zv1=scene.children.length;
const VBAY={x:VX,z:0}, MUELLE={x:VX+10,z0:-150,w:6}, MATRIZ={x:VX-80,z:-8}, CASTILLO={x:VX-170,z:52,r:34,h:16},
  ADUANA={x:VX+45,z:-30}, ALMENDRAL={x:VX+200,z:20}, CALETA={x:VX-235,z:-30}, VPLAZA={x:VX-40,z:5};
/* orilla del mar: una curva suave, como una bahía */
const shoreZ=lx=>-52+9*Math.sin(lx*.012)+(lx<-200?(lx+200)*.08:0);
function valpoH(x,z){const lx=x-VX;
  if(lx>MUELLE.x-VX-MUELLE.w/2&&lx<MUELLE.x-VX+MUELLE.w/2&&z>MUELLE.z0&&z<shoreZ(lx)+2)return 1.3;   // muelle de madera
  const s=shoreZ(lx);if(z<s-3)return -3;
  if(z<s+5)return lerp(-.4,.35,(z-s+3)/8);   // playa
  let h=.35+(fbm(x*.03,z*.03)-.5)*.5;
  // cerros: suben hacia el sur, con quebradas entre ellos
  const pie=lx>120?95:42;
  const t=clamp((z-pie)/170,0,1);const cerro=t*t*(3-2*t)*(52+14*fbm(x*.012+4,z*.012))*(.72+.28*Math.cos(lx*.028));
  h+=cerro;
  // promontorio del Castillo San José
  const dc=Math.hypot(x-CASTILLO.x,z-CASTILLO.z)/CASTILLO.r;if(dc<1.6){const k=clamp(1.6-dc,0,1);h=Math.max(h,Math.min(CASTILLO.h,CASTILLO.h*k*1.6));}
  // bordes: acantilados y cerros altos
  h+=Math.pow(clamp((Math.abs(lx)-285)/50,0,1),2)*60;
  return h;}
const VRECT=[],VGRID=new Map();
function vAdd(x,z,r){const k0=Math.floor((x-r)/20),k1=Math.floor((x+r)/20),j0=Math.floor((z-r)/20),j1=Math.floor((z+r)/20);for(let i=k0;i<=k1;i++)for(let j=j0;j<=j1;j++){const k=i+','+j;if(!VGRID.has(k))VGRID.set(k,[]);VGRID.get(k).push([x,z,r]);}}
function blockedValpo(x,z,r){const lx=x-VX;if(lx<-320||lx>320||z<-240||z>270)return true;
  const enMuelle=lx>MUELLE.x-VX-MUELLE.w/2+r&&lx<MUELLE.x-VX+MUELLE.w/2-r&&z>MUELLE.z0+r;
  if(!enMuelle&&z<shoreZ(lx)-1.5)return true;
  for(const q of VRECT)if(x>q[0]-r&&x<q[2]+r&&z>q[1]-r&&z<q[3]+r)return true;
  const c=VGRID.get(Math.floor(x/20)+','+Math.floor(z/20));if(c)for(const o of c)if(Math.hypot(x-o[0],z-o[1])<o[2]+r)return true;
  for(const o of CIRC)if(o[0]<-1500&&Math.hypot(x-o[0],z-o[1])<o[2]+r)return true;
  return false;}
function placeValpo(x,z){const lx=x-VX;
  if(Math.abs(x-MUELLE.x)<MUELLE.w&&z<shoreZ(lx)+2)return 'Muelle del puerto';
  if(z<shoreZ(lx)+5)return lx<-200?'Caleta de pescadores':'Playa del puerto';
  if(Math.hypot(x-CASTILLO.x,z-CASTILLO.z)<CASTILLO.r+6)return 'Castillo San José';
  if(Math.hypot(x-MATRIZ.x,z-MATRIZ.z)<16)return 'Iglesia La Matriz';
  if(Math.hypot(x-ADUANA.x,z-ADUANA.z)<20)return 'Bodegas del puerto';
  if(lx>130)return 'El Almendral';
  if(z>60)return 'Cerros de Valparaíso';
  return 'Valparaíso';}

/* ---------- Suelo ---------- */
const VG=680,VGC={x:VX,z:15},VTX=LOW?768:1280;
const valpoCanvas=document.createElement('canvas');valpoCanvas.width=valpoCanvas.height=VTX;
const VPATHS=[[[VX+300,10],[VX+150,12],[VX+40,8],[VX-120,4],[VX-240,-18]],[[VX-40,8],[VX-60,60],[VX-20,110],[VX-70,170]],[[VX+60,10],[VX+90,70],[VX+50,130],[VX+110,200]],[[VX-120,4],[VX-150,40]],[[VX-130,8],[VX-190,80],[VX-150,150]]];
(function paintValpo(){const g=valpoCanvas.getContext('2d');const s=VTX/VG;const X=x=>(x-VGC.x+VG/2)*s,Z=z=>(z-VGC.z+VG/2)*s;
  const im=g.createImageData(VTX,VTX);const d=im.data;
  for(let py=0;py<VTX;py++)for(let px=0;px<VTX;px++){const x=px/s-VG/2+VGC.x,z=py/s-VG/2+VGC.z;const n=fbm(x*.02,z*.02),m=vnoise(x*.15,z*.15);const h=valpoH(x,z);const lx=x-VX;
    let r=96+n*50+m*12,gg=150+n*45+m*14,b=60+n*22;   // pasto verde de cerro
    const sh=shoreZ(lx);
    if(z<sh+5){r=236+m*14;gg=214+m*12;b=160+m*10;}   // arena
    else if(z<(lx>120?95:48)&&lx<130){r=206+n*20;gg=180+n*18;b=136+n*14;}   // tierra del plan
    if(h>30){const k=clamp((h-30)/25,0,1);r=lerp(r,120,k);gg=lerp(gg,150,k);b=lerp(b,80,k);}
    const i=(py*VTX+px)*4;d[i]=r;d[i+1]=gg;d[i+2]=b;d[i+3]=255;}
  g.putImageData(im,0,0);
  g.lineCap='round';g.lineJoin='round';
  for(const p of VPATHS){g.strokeStyle='rgba(196,160,112,.95)';g.lineWidth=5*s;g.beginPath();p.forEach(([x,z],k)=>k?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke();}
  g.fillStyle='rgba(200,180,150,.9)';g.fillRect(X(VPLAZA.x-14),Z(VPLAZA.z-12),28*s,24*s);
  for(let i=0;i<6000;i++){const x=VGC.x+(rnd()-.5)*VG,z=VGC.z+(rnd()-.5)*VG;if(valpoH(x,z)<3)continue;g.fillStyle=['rgba(250,220,80,.7)','rgba(255,255,255,.6)','rgba(240,110,150,.6)','rgba(160,120,230,.6)'][i%4];g.fillRect(X(x),Z(z),1.6,1.6);}
})();
const seaMat=new THREE.ShaderMaterial({uniforms:waterMat.uniforms,transparent:true,vertexShader:waterMat.vertexShader,
  fragmentShader:waterMat.fragmentShader.replace('vec3(.27,.46,.45),vec3(.62,.79,.86)','vec3(.08,.38,.66),vec3(.45,.78,.96)')});
{const tex=new THREE.CanvasTexture(valpoCanvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const geo=new THREE.PlaneGeometry(VG,VG,LOW?140:200,LOW?140:200);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,valpoH(p.getX(i)+VGC.x,p.getZ(i)+VGC.z));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,withDetail(new THREE.MeshStandardMaterial({map:tex,roughness:.95}),200));m.position.set(VGC.x,0,VGC.z);m.receiveShadow=true;scene.add(m);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(2400,1300),seaMat);sea.rotation.x=-Math.PI/2;sea.position.set(VX,-.3,-700);scene.add(sea);}

/* ---------- Casas de colores: en el plan y colgando de los cerros ---------- */
const VPAL=[0xffd978,0xffb59e,0x9fdcff,0xb6ebab,0xffc2dc,0xffc98a,0xd3c6ff,0xfff3d6,0xff8f8f,0x8fe3d0];
const VHOUSES=[];
(function placeHouses(){const libre=(x,z,r)=>{if(Math.hypot(x-CASTILLO.x,z-CASTILLO.z)<CASTILLO.r+r+4)return false;if(Math.hypot(x-MATRIZ.x,z-MATRIZ.z)<18)return false;
    if(Math.abs(x-VPLAZA.x)<20&&Math.abs(z-VPLAZA.z)<18)return false;if(Math.hypot(x-ADUANA.x,z-ADUANA.z)<22)return false;if(x-VX>130&&z<100)return false;
    for(const p of VPATHS)for(let i=1;i<p.length;i++){const [ax,az]=p[i-1],[bx,bz]=p[i];const dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz;const t=clamp(((x-ax)*dx+(z-az)*dz)/L,0,1);if(Math.hypot(x-ax-dx*t,z-az-dz*t)<r+4)return false;}
    for(const h of VHOUSES)if(Math.hypot(x-h.x,z-h.z)<r+h.r+1.5)return false;return true;};
  // dos filas en el plan, mirando al mar
  for(const fila of [22,34])for(let lx=-210;lx<120;lx+=11+rnd()*3){const x=VX+lx,z=fila+(rnd()-.5)*2;const w=8+rnd()*3;if(!libre(x,z,w/2))continue;VHOUSES.push({x,z,w,d:7,h:4+rnd()*2.5,r:w/2,ry:0,c:VPAL[(rnd()*VPAL.length)|0]});}
  // casas en los cerros: muchas, pequeñas, de colores
  let k=0,tries=0;const N=LOW?150:230;
  while(k<N&&tries<N*12){tries++;const lx=-280+rnd()*400,z=55+rnd()*190;const x=VX+lx;const y=valpoH(x,z);if(y<4||y>62)continue;const w=5+rnd()*3;if(!libre(x,z,w/2))continue;
    VHOUSES.push({x,z,w,d:5+rnd()*2,h:3.5+rnd()*3.5,r:w/2,ry:(rnd()-.5)*.5,c:VPAL[(rnd()*VPAL.length)|0]});k++;}
})();
(function buildHouses(){const L=VHOUSES.length;const o=new THREE.Object3D(),c=new THREE.Color();
  const wg=new THREE.BoxGeometry(1,1,1);wg.translate(0,.5,0);
  const walls=new THREE.InstancedMesh(wg,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}),L);
  const roofs=new THREE.InstancedMesh(PRISM,M.roof,L);
  const doorG=new THREE.BoxGeometry(1,1,1);doorG.translate(0,.5,0);const doors=new THREE.InstancedMesh(doorG,M.wood,L*2);
  const winM=new THREE.MeshStandardMaterial({color:0x3a5a8a,roughness:.4});const wins=new THREE.InstancedMesh(doorG,winM,L*2);let di=0,wi=0;
  VHOUSES.forEach((h,i)=>{const y=valpoH(h.x,h.z)-.6;  // en pendiente la casa se apoya en pilotes (la base queda bajo tierra)
    const base=Math.min(valpoH(h.x-h.w/2,h.z-h.d/2),valpoH(h.x+h.w/2,h.z-h.d/2),valpoH(h.x,h.z+h.d/2))-.4;const hh=h.h+(y-base);
    o.position.set(h.x,base,h.z);o.rotation.set(0,h.ry,0);o.scale.set(h.w,hh,h.d);o.updateMatrix();walls.setMatrixAt(i,o.matrix);walls.setColorAt(i,c.set(h.c));
    o.position.set(h.x,base+hh,h.z);o.scale.set(h.w+.6,1.8,h.d+.8);o.updateMatrix();roofs.setMatrixAt(i,o.matrix);
    // puerta y ventana hacia el norte (el mar)
    const fx=Math.sin(h.ry),fz=-Math.cos(h.ry);
    o.position.set(h.x+fx*(h.d/2+.02),y+.6,h.z+fz*(h.d/2+.02));o.scale.set(1.1,2.1,.08);o.updateMatrix();doors.setMatrixAt(di++,o.matrix);
    o.position.set(h.x+fx*(h.d/2+.02)+Math.cos(h.ry)*h.w*.28,y+1.6,h.z+fz*(h.d/2+.02)+Math.sin(h.ry)*h.w*.28);o.scale.set(1.1,1.1,.08);o.updateMatrix();wins.setMatrixAt(wi++,o.matrix);
    vAdd(h.x,h.z,h.r*1.05);});
  doors.count=di;wins.count=wi;
  for(const m of [walls,roofs,doors,wins]){m.castShadow=true;m.receiveShadow=true;scene.add(m);}})();

/* ---------- Muelle, bodegas, iglesia La Matriz y Castillo San José ---------- */
const SHIPS=[],GULLS=[];
(function valpoProps(){
  // muelle de madera con pilotes
  {const len=shoreZ(MUELLE.x-VX)+2-MUELLE.z0;box(MUELLE.w,.3,len,M.wood,MUELLE.x,1,MUELLE.z0+len/2);
    for(let z=MUELLE.z0+2;z<MUELLE.z0+len;z+=6)for(const s of [-1,1])cyl(.2,.2,4.5,M.wood,MUELLE.x+s*(MUELLE.w/2-.3),-3.2,z,null,6);
    for(let z=MUELLE.z0+6;z<MUELLE.z0+len-4;z+=14){const b=box(1,.7,1,M.wood,MUELLE.x+1.6,1.3,z);}  // cajones
    LANDMARKS.push({x:MUELLE.x,z:-80,name:'Muelle'});}
  // bodegas del puerto (largas, de piedra)
  {const g=new THREE.Group();g.position.set(ADUANA.x,valpoH(ADUANA.x,ADUANA.z),ADUANA.z);scene.add(g);box(30,6,12,M.stoneP,0,0,0,g);gable(31,3,13,M.roof,0,6,0,g);
    for(const xx of [-10,0,10])box(3,3.6,.3,M.wood,xx,0,-6.1,g);VRECT.push([ADUANA.x-15.5,ADUANA.z-6.5,ADUANA.x+15.5,ADUANA.z+6.5]);
    for(let i=0;i<8;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,1.1,10),M.wood);b.position.set(ADUANA.x-13+i*2.2,valpoH(ADUANA.x,ADUANA.z-9)+.55,ADUANA.z-9);b.castShadow=true;scene.add(b);}   // barriles
    vAdd(ADUANA.x,ADUANA.z-9,1);LANDMARKS.push({x:ADUANA.x,z:ADUANA.z,name:'Bodegas'});}
  // iglesia La Matriz
  {const y=valpoH(MATRIZ.x,MATRIZ.z);const g=new THREE.Group();g.position.set(MATRIZ.x,y,MATRIZ.z);scene.add(g);
    box(10,7,18,M.white,0,0,0,g);gable(10.6,3.4,18.6,M.roof,0,7,0,g,Math.PI/2*0);box(4.6,13,4.6,M.white,0,0,-10,g);pyramid(4.8,4,M.roof,0,13,-10,g);
    box(2.4,4,.3,M.wood,0,0,-12.4,g);const cr=box(.25,1.6,.25,M.gold,0,17,-10,g);box(1,.25,.25,M.gold,0,17.9,-10,g);
    VRECT.push([MATRIZ.x-5.5,MATRIZ.z-12.5,MATRIZ.x+5.5,MATRIZ.z+9.5]);LANDMARKS.push({x:MATRIZ.x,z:MATRIZ.z,name:'La Matriz'});}
  // Castillo San José: murallas de piedra con cañones mirando a la bahía
  {const y=CASTILLO.h-.3;const cx=CASTILLO.x,cz=CASTILLO.z;const S2=22,h=S2/2;const g=new THREE.Group();g.position.set(cx,y,cz);scene.add(g);
    box(S2,3,1.2,M.stone,0,0,-h,g);box(1.2,3,S2,M.stone,-h,0,0,g);box(1.2,3,S2,M.stone,h,0,0,g);box(8,3,1.2,M.stone,-7,0,h,g);box(8,3,1.2,M.stone,7,0,h,g);
    for(let i=-4;i<=4;i++)box(1,.8,1.3,M.stone,i*2.4,3,-h,g);
    for(const [a,b] of [[-h,-h],[h,-h],[-h,h],[h,h]]){cyl(2,2.2,5,M.stone,a,0,b,g,10);}
    box(8,4,6,M.white,-3,0,3,g);gable(8.6,2,6.6,M.roof,-3,4,3,g);
    for(const xx of [-6,0,6]){const can=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.4,10),M.iron);can.rotation.x=Math.PI/2;can.position.set(xx,1.2,-h-1);g.add(can);
      for(const s of [-.6,.6]){const w=new THREE.Mesh(new THREE.TorusGeometry(.42,.08,6,14),M.wood);w.rotation.y=Math.PI/2;w.position.set(xx+s,.42,-h+.2);g.add(w);}}
    const flag=makeFlag('realistas');flag.position.set(h-1,3,h-1);g.add(flag);
    const fx=cx,fz=cz;VRECT.push([fx-h-.6,fz-h-.6,fx+h+.6,fz-h+.6],[fx-h-.6,fz-h,fx-h+.6,fz+h],[fx+h-.6,fz-h,fx+h+.6,fz+h],[fx-h,fz+h-.6,fx-3,fz+h+.6],[fx+3,fz+h-.6,fx+h,fz+h+.6],[fx-7,fz-.2,fx+1,fz+6.2]);
    LANDMARKS.push({x:cx,z:cz,name:'Castillo San José'});}
  // caleta de pescadores: botes y redes
  for(let i=0;i<4;i++){const x=CALETA.x+i*9-12,z=shoreZ(x-VX)+3;const b=new THREE.Group();b.position.set(x,valpoH(x,z)+.1,z);b.rotation.y=.3*i;scene.add(b);
    const hull=new THREE.Mesh(new THREE.CylinderGeometry(.9,.5,4.4,8,1,false,0,Math.PI),new THREE.MeshStandardMaterial({color:[0xe85a4a,0x3b8ee0,0xf2c440,0x46b06a][i],roughness:.8}));hull.rotation.set(Math.PI/2,0,Math.PI/2);hull.position.y=.6;hull.castShadow=true;b.add(hull);vAdd(x,z,2);}
  // El Almendral: almendros en flor
  {const N=LOW?60:110;const tg=new THREE.CylinderGeometry(.18,.28,1,6);tg.translate(0,.5,0);const cg=new THREE.IcosahedronGeometry(1,1);
    const tm=new THREE.InstancedMesh(tg,new THREE.MeshStandardMaterial({color:0x6a4a34,roughness:.9}),N),cm=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8}),N);
    const o=new THREE.Object3D(),c=new THREE.Color();let k=0;
    for(let i=0;i<N*4&&k<N;i++){const x=VX+140+rnd()*150,z=-10+rnd()*100;if(z<shoreZ(x-VX)+10)continue;if(Math.abs(z-12)<6)continue;const y=valpoH(x,z);const s=.8+rnd()*.5;
      o.position.set(x,y-.1,z);o.rotation.set(0,rnd()*6,0);o.scale.set(s,2.2*s,s);o.updateMatrix();tm.setMatrixAt(k,o.matrix);
      o.position.set(x,y+2.6*s,z);o.scale.set(2.2*s,1.7*s,2.2*s);o.updateMatrix();cm.setMatrixAt(k,o.matrix);cm.setColorAt(k,c.set(rnd()<.6?0xffd6e6:0xfff4f8));vAdd(x,z,.4);k++;}
    tm.count=cm.count=k;for(const m of [tm,cm]){m.castShadow=true;m.receiveShadow=true;scene.add(m);}}
  // barcos fondeados en la bahía
  const sail=new THREE.MeshStandardMaterial({color:0xfff8ea,roughness:.9,side:THREE.DoubleSide});
  [[VX-90,-175,.4,1],[VX+70,-205,-.3,1.25],[VX+180,-160,.9,.85],[VX-200,-140,-.6,.7]].forEach(([x,z,ry,s],k)=>{const g=new THREE.Group();g.position.set(x,-.2,z);g.rotation.y=ry;g.scale.setScalar(s);scene.add(g);
    const hm=new THREE.MeshStandardMaterial({color:[0x6a3a22,0x2a3a5a,0x7a2a2a,0x4a4a2a][k],roughness:.8});
    const hull=box(4.4,2.4,16,hm,0,-.6,0,g);const bow=new THREE.Mesh(new THREE.ConeGeometry(2.2,4,4),hm);bow.rotation.x=-Math.PI/2;bow.rotation.y=Math.PI/4;bow.scale.set(1,1,.55);bow.position.set(0,.6,-9.8);g.add(bow);
    box(4.6,.4,16.2,new THREE.MeshStandardMaterial({color:0xe8c060}),0,1.6,0,g);box(4,1.4,3.6,hm,0,1.8,6.4,g);
    for(const [mz,mh] of [[-4,13],[1.5,15],[6,10]]){cyl(.16,.2,mh,M.wood,0,1.6,mz,g,6);
      for(const [yy,w] of [[.45,1],[.75,.75]]){const sl=new THREE.Mesh(new THREE.PlaneGeometry(6*w,mh*.26),sail);sl.position.set(0,1.6+mh*yy,mz+.25);g.add(sl);}}
    const fl=makeFlag(k%2?'patriotas':'realistas');fl.scale.setScalar(.8);fl.position.set(0,15.5,1.5);g.add(fl);
    SHIPS.push({g,ph:k*1.3,y:-.2});});
  // gaviotas que vuelan en círculos
  const gm=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
  for(let i=0;i<8;i++){const g=new THREE.Group();for(const s of [-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(.9,.25),gm);w.position.x=s*.42;w.rotation.z=s*.25;g.add(w);}scene.add(g);
    GULLS.push({g,cx:VX-150+rnd()*300,cz:-120+rnd()*100,r:12+rnd()*25,y:10+rnd()*10,sp:.25+rnd()*.25,ph:rnd()*6});}
})();
function valpoTick(dt){if(!inValpo(pl.x)&&playing)return;
  for(const s of SHIPS){s.g.position.y=s.y+Math.sin(T*.8+s.ph)*.25;s.g.rotation.z=Math.sin(T*.6+s.ph)*.03;}
  for(const g of GULLS){const a=T*g.sp+g.ph;g.g.position.set(g.cx+Math.cos(a)*g.r,g.y+Math.sin(T*1.3+g.ph)*.6,g.cz+Math.sin(a)*g.r);g.g.rotation.y=-a;
    g.g.children[0].rotation.z=-.25+Math.sin(T*6+g.ph)*.4;g.g.children[1].rotation.z=.25-Math.sin(T*6+g.ph)*.4;}
  vCajasTick(dt);}
/* ---------- Pasto de los cerros ---------- */
(function valpoGrass(){const N=LOW?9000:26000;const bg=new THREE.BufferGeometry();
  bg.setAttribute('position',new THREE.Float32BufferAttribute([-.12,0,0,.12,0,0,.03,.55,0, 0,0,-.12,0,0,.12,0,.55,.03],3));bg.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:1});
  const im=new THREE.InstancedMesh(bg,mat,N);const o=new THREE.Object3D(),c=new THREE.Color();let k=0,tries=0;
  while(k<N&&tries<N*5){tries++;const x=VX-300+rnd()*600,z=40+rnd()*220;const y=valpoH(x,z);if(y<2||y>70)continue;
    o.position.set(x,y,z);o.rotation.set(0,rnd()*3,0);const s=.45+rnd()*.6;o.scale.set(s,s*(.8+rnd()*.7),s);o.updateMatrix();im.setMatrixAt(k,o.matrix);
    c.setHSL(.25+rnd()*.06,.55+rnd()*.2,.38+rnd()*.14);if(rnd()<.05)c.set([0xf2d04a,0xf4f0f0,0xd8506a,0x9a6ad8][(rnd()*4)|0]);im.setColorAt(k,c);k++;}
  im.count=k;im.userData.grass=k;im.receiveShadow=true;scene.add(im);})();

/* ---------- Misión: la imprenta del Galloway ---------- */
const VCAJAS=[[VX-20,-45],[VX+95,-40],[VX-150,-38],[VX+150,-25],[VX-245,-35]];
let vCajaObjs=[];
const cajaMat=new THREE.MeshStandardMaterial({color:0xc8964a,emissive:0x6ac8ff,emissiveIntensity:.35,roughness:.7});
function makeVCajas(){vCajaObjs.forEach(o=>scene.remove(o.m));vCajaObjs=[];const V=S.vp||{};if(V.imp!==1)return;
  VCAJAS.forEach((p,i)=>{if((V.cajas||[]).includes(i))return;const m=new THREE.Mesh(new THREE.BoxGeometry(.8,.6,.6),cajaMat);m.position.set(p[0],valpoH(p[0],p[1])+.9,p[1]);scene.add(m);vCajaObjs.push({i,m,x:p[0],z:p[1]});});}
function vCajasTick(dt){for(const o of vCajaObjs){o.m.rotation.y+=dt*1.5;o.m.position.y=valpoH(o.x,o.z)+.9+Math.sin(T*2.5+o.i)*.15;
  if(Math.hypot(pl.x-o.x,pl.z-o.z)<1.8){const V=S.vp;V.cajas.push(o.i);scene.remove(o.m);vCajaObjs=vCajaObjs.filter(q=>q!==o);SFX.pick();burst(o.x,o.m.position.y,o.z,0x9fe3ff,14,2.5,.8);
    toast(`Cajas de letras de imprenta: ${V.cajas.length}/5`);refreshQuest();save();break;}}}
/* carretas: Santiago ⇄ Valparaíso */
carreta(VX+250,6,-Math.PI/2);
for(const o of scene.children.slice(_zv1))ZOBJ.valpo.push(o);
ZOBJ.stgo.push(carreta(-152,233,Math.PI/2));
showZone('stgo');
