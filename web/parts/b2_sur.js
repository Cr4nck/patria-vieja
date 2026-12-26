/* =========================================================
   EXPANSIÓN: WALLMAPU, AL SUR DEL BIOBÍO
   ========================================================= */
const _zs1=scene.children.length;
const LOF={x:0,z:SZ+60}, REWE={x:-64,z:SZ+20}, PALIN={x:110,z:SZ+125,w:96,d:28}, CORRAL={x:165,z:SZ-60};
const MIRA={x:-205,z:SZ-120,r:72,h:28}, FUERTE={x:-60,z:SZ-312}, LAGUNA={x:190,z:SZ+205,r:34}, TELAR={x:24,z:SZ+30}, ARAUCO={x:-85,z:SZ+186,r:27};
const SRIVER={z0:SZ-252,z1:SZ-203};
function surH(x,z){const lz=z-SZ;
  if(z>SRIVER.z0&&z<SRIVER.z1)return (x>FORD.x0&&x<FORD.x1)?-.55:-2.6;
  const dl=Math.hypot(x-LAGUNA.x,z-LAGUNA.z);if(dl<LAGUNA.r)return -2.2;
  let h=(fbm(x*.007+3,z*.007+1)-.42)*12;
  const f=Math.min(clamp((Math.hypot(x-LOF.x,z-LOF.z)-70)/80,0,1),clamp((Math.abs(lz+228)-28)/45,0,1),clamp((Math.hypot(x-PALIN.x,z-PALIN.z)-62)/40,0,1),
    clamp((Math.hypot(x-CORRAL.x,z-CORRAL.z)-26)/30,0,1),clamp((dl-LAGUNA.r)/30,0,1),clamp((Math.hypot(x-FUERTE.x,z-FUERTE.z)-34)/30,0,1),clamp((Math.hypot(x-ARAUCO.x,z-ARAUCO.z-8)-34)/26,0,1));
  h*=f;
  const w=clamp((-x-140)/170,0,1);h+=w*w*(46+22*fbm(x*.01,z*.01));
  const dm=Math.hypot(x-MIRA.x,z-MIRA.z)/MIRA.r;if(dm<1){const t=1-dm;h=Math.max(h,MIRA.h*t*t*(3-2*t)+w*w*10);}
  h+=Math.pow(clamp((-lz-322)/60,0,1),2)*60+Math.pow(clamp((lz-235)/70,0,1),2)*55+Math.pow(clamp((x-245)/80,0,1),2)*50;
  return conRoca(x,z,Math.max(h,-.3));}
/* colisiones de la zona sur, en grilla para que sea rápido */
const SGRID=new Map(),SRECT=[];
function sAdd(x,z,r){const k0=Math.floor((x-r)/20),k1=Math.floor((x+r)/20),j0=Math.floor((z-r)/20),j1=Math.floor((z+r)/20);for(let i=k0;i<=k1;i++)for(let j=j0;j<=j1;j++){const k=i+','+j;if(!SGRID.has(k))SGRID.set(k,[]);SGRID.get(k).push([x,z,r]);}}
function blockedSur(x,z,r){if(x<SUR.x0||x>SUR.x1||z<SUR.z0||z>SUR.z1)return true;
  if(z>SRIVER.z0-r&&z<SRIVER.z1+r&&!(x>FORD.x0+r&&x<FORD.x1-r))return true;
  if(Math.hypot(x-LAGUNA.x,z-LAGUNA.z)<LAGUNA.r+r)return true;
  for(const q of SRECT)if(x>q[0]-r&&x<q[2]+r&&z>q[1]-r&&z<q[3]+r)return true;
  const c=SGRID.get(Math.floor(x/20)+','+Math.floor(z/20));if(c)for(const o of c)if(Math.hypot(x-o[0],z-o[1])<o[2]+r)return true;
  for(const o of CIRC)if(o[1]>1500&&Math.hypot(x-o[0],z-o[1])<o[2]+r)return true;
  return false;}
function placeSur(x,z){
  if(z>SRIVER.z0-3&&z<SRIVER.z1+3)return x>FORD.x0-8&&x<FORD.x1+8?'Vado del Biobío':'Río Biobío';
  if(z<SRIVER.z0)return Math.hypot(x-FUERTE.x,z-FUERTE.z)<50?'Fuerte de la frontera':'Orilla norte del Biobío';
  if(Math.hypot(x-LOF.x,z-LOF.z)<62)return 'Lof mapuche';
  if(Math.hypot(x-REWE.x,z-REWE.z)<16)return 'Rewe de la machi';
  if(Math.abs(x-PALIN.x)<PALIN.w/2+6&&Math.abs(z-PALIN.z)<PALIN.d/2+6)return 'Cancha de palín';
  if(Math.hypot(x-CORRAL.x,z-CORRAL.z)<26)return 'Corral del lof';
  if(Math.hypot(x-MIRA.x,z-MIRA.z)<MIRA.r)return 'Cerro mirador';
  if(Math.hypot(x-LAGUNA.x,z-LAGUNA.z)<LAGUNA.r+18)return 'Laguna';
  if(Math.hypot(x-ARAUCO.x,z-ARAUCO.z-6)<36)return 'Fuerte de Arauco';
  if(x<-150)return 'Bosques de la cordillera de la costa';
  return 'Wallmapu';}

/* ---------- Suelo del sur ---------- */
const SG=720,SGC={x:0,z:SZ-40},STX=LOW?768:1280;
const surCanvas=document.createElement('canvas');surCanvas.width=surCanvas.height=STX;
const SPATHS=[[[40,SZ-300],[77,SZ-262],[77,SZ-195],[50,SZ-120],[22,SZ+30]],[[0,SZ+60],[-64,SZ+20]],[[30,SZ+80],[110,SZ+125]],[[40,SZ+20],[165,SZ-60]],[[-30,SZ+40],[-120,SZ-40],[-200,SZ-118]],[[20,SZ+90],[-30,SZ+150],[150,SZ+205]]];
const SENDA=[[-30,SZ+150],[-50,SZ+160],[ARAUCO.x+18,ARAUCO.z-13]];   // camino a Arauco (aparte de SPATHS, para no mover los árboles que ya existen)
(function paintSur(){const g=surCanvas.getContext('2d');const s=STX/SG;const X=x=>(x-SGC.x+SG/2)*s,Z=z=>(z-SGC.z+SG/2)*s;
  const im=g.createImageData(STX,STX);const d=im.data;
  for(let py=0;py<STX;py++)for(let px=0;px<STX;px++){const x=px/s-SG/2+SGC.x,z=py/s-SG/2+SGC.z;const n=fbm(x*.02,z*.02),m=vnoise(x*.15,z*.15);const h=surH(x,z);
    const q=suav(.42,.62,vnoise(x*.035+40,z*.035));let r=84+n*58+m*14+q*26,gg=124+n*46+m*14+q*12,b=58+n*24;
    if(h>8){const k=clamp((h-8)/20,0,1);r=lerp(r,58,k);gg=lerp(gg,92,k);b=lerp(b,50,k);}
    if(h<-.4){r=140;gg=128;b=104;}
    const i=(py*STX+px)*4;d[i]=r;d[i+1]=gg;d[i+2]=b;d[i+3]=255;}
  g.putImageData(im,0,0);
  g.fillStyle='#a89a78';g.fillRect(X(-400),Z(SRIVER.z0-7),800*s,(SRIVER.z1-SRIVER.z0+14)*s);
  g.fillStyle='rgba(150,128,92,.55)';g.beginPath();g.arc(X(LOF.x),Z(LOF.z),58*s,0,7);g.fill();
  g.fillStyle='#8fae5a';g.fillRect(X(PALIN.x-PALIN.w/2),Z(PALIN.z-PALIN.d/2),PALIN.w*s,PALIN.d*s);g.strokeStyle='#d8e0b8';g.lineWidth=2*s/1.6;g.strokeRect(X(PALIN.x-PALIN.w/2),Z(PALIN.z-PALIN.d/2),PALIN.w*s,PALIN.d*s);
  g.fillStyle='rgba(140,112,78,.7)';g.fillRect(X(CORRAL.x-13),Z(CORRAL.z-9),26*s,18*s);
  g.fillStyle='rgba(150,130,100,.8)';g.fillRect(X(FUERTE.x-20),Z(FUERTE.z-20),40*s,40*s);
  g.lineCap='round';g.lineJoin='round';
  g.fillStyle='rgba(158,134,98,.75)';g.beginPath();g.arc(X(ARAUCO.x),Z(ARAUCO.z),19*s,0,7);g.fill();g.fillRect(X(ARAUCO.x-17),Z(ARAUCO.z+14),34*s,26*s);
  for(const p of [...SPATHS,SENDA]){g.strokeStyle='rgba(160,132,96,.85)';g.lineWidth=4.5*s;g.beginPath();p.forEach(([x,z],k)=>k?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke();}
  for(let i=0;i<5000;i++){const x=SGC.x+(rnd()-.5)*SG,z=SGC.z+(rnd()-.5)*SG;g.fillStyle=['rgba(240,210,90,.6)','rgba(255,255,255,.5)','rgba(220,90,120,.5)','rgba(150,120,220,.5)'][i%4];g.fillRect(X(x),Z(z),1.6,1.6);}
})();
{const tex=new THREE.CanvasTexture(surCanvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const geo=new THREE.PlaneGeometry(SG,SG,LOW?140:200,LOW?140:200);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i)+SGC.x,z=p.getZ(i)+SGC.z;p.setY(i,bajoRoca(x,z,surH(x,z)));}geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,withDetail(new THREE.MeshStandardMaterial({map:tex,roughness:.95}),200));m.position.set(SGC.x,0,SGC.z);m.receiveShadow=true;scene.add(m);
  const r=new THREE.Mesh(new THREE.PlaneGeometry(SG,SRIVER.z1-SRIVER.z0+4),waterMat);r.rotation.x=-Math.PI/2;r.position.set(0,-.25,(SRIVER.z0+SRIVER.z1)/2);scene.add(r);
  const l=new THREE.Mesh(new THREE.CircleGeometry(LAGUNA.r+1,40),waterMat);l.rotation.x=-Math.PI/2;l.position.set(LAGUNA.x,-.25,LAGUNA.z);scene.add(l);}

/* ---------- Materiales del sur ---------- */
const strawTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#b99a5a';g.fillRect(0,0,w,h);
  for(let i=0;i<1600;i++){const c=150+rnd()*70|0;g.strokeStyle=`rgba(${c},${c*.82|0},${c*.48|0},.8)`;g.lineWidth=1+rnd()*1.5;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*4,y+10+rnd()*16);g.stroke();}
  for(let y=0;y<h;y+=32){g.fillStyle='rgba(80,60,30,.25)';g.fillRect(0,y,w,3);}},true);
const MS={straw:withDetail(new THREE.MeshStandardMaterial({map:strawTex,roughness:.95}),2),log:new THREE.MeshStandardMaterial({color:0x7a5a3c,roughness:.9}),
  darkwood:new THREE.MeshStandardMaterial({color:0x4a3424,roughness:.9}),fire:new THREE.MeshStandardMaterial({color:0xffb040,emissive:0xff7a1a,emissiveIntensity:2.4})};
const weaveTex=canvasTex(128,160,(g,w,h)=>{const C=['#7a1a1a','#f2ead8','#1a1a2a','#c8402a'];g.fillStyle=C[0];g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=20){g.fillStyle=C[(y/20|0)%2?1:2];g.fillRect(0,y,w,6);}
  for(let k=0;k<3;k++){const cy=30+k*50;g.fillStyle=C[1];g.beginPath();g.moveTo(w/2,cy-16);g.lineTo(w/2+22,cy);g.lineTo(w/2,cy+16);g.lineTo(w/2-22,cy);g.closePath();g.fill();g.fillStyle=C[2];g.fillRect(w/2-5,cy-5,10,10);}});

/* ---------- Rukas ---------- */
const RUKAS=[];
for(let k=0;k<7;k++){const a=k/7*6.28+.4,d=k===6?44:30+(k%3)*9;RUKAS.push({x:LOF.x+Math.cos(a)*d,z:LOF.z+Math.sin(a)*d,r:4.2+rnd()*1.2,ry:0});}
RUKAS.push({x:LOF.x-8,z:LOF.z-2,r:5.8,ry:0});  // ruka del lonko, al centro
const SMOKES=[],HORSES=[];
(function buildRukas(){const dome=new THREE.SphereGeometry(1,22,12,0,Math.PI*2,0,Math.PI/2);
  for(const r of RUKAS){const g=new THREE.Group();g.position.set(r.x,surH(r.x,r.z)-.1,r.z);scene.add(g);
    const m=new THREE.Mesh(dome,MS.straw);m.scale.set(r.r,r.r*.95,r.r*1.35);m.castShadow=m.receiveShadow=true;g.add(m);
    const top=new THREE.Mesh(new THREE.ConeGeometry(r.r*.35,r.r*.35,10),MS.straw);top.position.y=r.r*.98;g.add(top);
    box(.5,2.1,1.5,M.dark,r.r-.05,0,0,g);box(.7,.25,1.9,MS.log,r.r+.05,2.1,0,g);   // puerta al oriente
    sAdd(r.x,r.z,r.r*1.05);sAdd(r.x,r.z+r.r*.45,r.r);sAdd(r.x,r.z-r.r*.45,r.r);
    if(rnd()<.7)SMOKES.push({x:r.x,y:g.position.y+r.r*1.15,z:r.z,t:rnd()*3});}
})();
const smokeGeo=new THREE.SphereGeometry(.5,8,6),smokeMat=new THREE.MeshBasicMaterial({color:0xd8d8d8,transparent:true,opacity:.35,depthWrite:false});
const smokeP=[];for(const s of SMOKES)for(let i=0;i<5;i++){const m=new THREE.Mesh(smokeGeo,smokeMat.clone());scene.add(m);smokeP.push({s,m,t:i/5});}
function surTick(dt){if(!inSur(pl.z)&&playing)return;for(const p of smokeP){p.t+=dt*.18;if(p.t>1)p.t-=1;p.m.position.set(p.s.x+Math.sin(p.t*4+p.s.t)*.6*p.t+p.t*2,p.s.y+p.t*9,p.s.z);p.m.scale.setScalar(.6+p.t*2.4);p.m.material.opacity=.35*(1-p.t);}
  for(const h of HORSES){h.g.rotation.z=0;h.head.rotation.z=Math.sin(T*1.3+h.ph)*.12-.15;}}

/* ---------- Rewe, telar, palín, corral, fuerte ---------- */
(function surProps(){
  // rewe: tronco tallado con escalones y ramas de canelo
  {const y=surH(REWE.x,REWE.z);const g=new THREE.Group();g.position.set(REWE.x,y,REWE.z);scene.add(g);
    cyl(.38,.45,3.4,MS.log,0,0,0,g,8);for(let k=0;k<5;k++){const s=box(.7,.14,.42,MS.darkwood,0,.5+k*.6,.32,g);s.rotation.y=0;}
    const head=new THREE.Mesh(new THREE.SphereGeometry(.34,10,8),MS.log);head.position.y=3.55;g.add(head);
    const leaf=new THREE.MeshStandardMaterial({color:0x5f9a3e,roughness:.8});
    for(let k=0;k<6;k++){const a=k/6*6.28;const b=new THREE.Mesh(new THREE.ConeGeometry(.5,2.6,6),leaf);b.position.set(Math.cos(a)*1.1,1.3,Math.sin(a)*1.1);b.castShadow=true;g.add(b);cyl(.05,.05,1.2,MS.log,Math.cos(a)*1.1,0,Math.sin(a)*1.1,g,5);}
    sAdd(REWE.x,REWE.z,1.6);LANDMARKS.push({x:REWE.x,z:REWE.z,name:'Rewe'});}
  // witral (telar) con un tejido a medio hacer
  {const y=surH(TELAR.x,TELAR.z);const g=new THREE.Group();g.position.set(TELAR.x,y,TELAR.z);g.rotation.y=Math.PI/2;scene.add(g);
    for(const x of [-1.1,1.1])cyl(.08,.1,2.4,MS.log,x,0,0,g,6);for(const yy of [.35,2.2]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.5,6),MS.log);b.rotation.z=Math.PI/2;b.position.y=yy;g.add(b);}
    const cl=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.75),new THREE.MeshStandardMaterial({map:weaveTex,side:THREE.DoubleSide,roughness:.9}));cl.position.y=1.28;g.add(cl);sAdd(TELAR.x,TELAR.z,1.3);}
  // cancha de palín: postes en los extremos
  for(const sx of [-1,1])for(const sz of [-1,1])cyl(.12,.14,1.6,MS.log,PALIN.x+sx*PALIN.w/2,surH(PALIN.x,PALIN.z),PALIN.z+sz*5,null,6);
  // corral con caballos
  {const y=surH(CORRAL.x,CORRAL.z);const W=26,D=18;const post=[];
    for(let x=-W/2;x<=W/2;x+=2.6){post.push([x,-D/2],[x,D/2]);}for(let z=-D/2+2.6;z<D/2;z+=2.6){post.push([W/2,z]);if(Math.abs(z)>2.5)post.push([-W/2,z]);}
    const pm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.1,.12,1.5,6).translate(0,.75,0),MS.log,post.length);const o=new THREE.Object3D();
    post.forEach(([x,z],i)=>{o.position.set(CORRAL.x+x,y,CORRAL.z+z);o.updateMatrix();pm.setMatrixAt(i,o.matrix);});pm.castShadow=true;scene.add(pm);
    for(const zz of [-D/2,D/2])for(const yy of [.6,1.2])box(W,.1,.1,MS.log,CORRAL.x,y+yy,CORRAL.z+zz);
    for(const yy of [.6,1.2]){box(.1,.1,D,MS.log,CORRAL.x+W/2,y+yy,CORRAL.z);box(.1,.1,D/2-2.5,MS.log,CORRAL.x-W/2,y+yy,CORRAL.z-D/4-1.25);box(.1,.1,D/2-2.5,MS.log,CORRAL.x-W/2,y+yy,CORRAL.z+D/4+1.25);}
    SRECT.push([CORRAL.x-W/2,CORRAL.z-D/2-.2,CORRAL.x+W/2,CORRAL.z-D/2+.2],[CORRAL.x-W/2,CORRAL.z+D/2-.2,CORRAL.x+W/2,CORRAL.z+D/2+.2],[CORRAL.x+W/2-.2,CORRAL.z-D/2,CORRAL.x+W/2+.2,CORRAL.z+D/2],
      [CORRAL.x-W/2-.2,CORRAL.z-D/2,CORRAL.x-W/2+.2,CORRAL.z-2.5],[CORRAL.x-W/2-.2,CORRAL.z+2.5,CORRAL.x-W/2+.2,CORRAL.z+D/2]);
    [[-5,-3,.4,0x6a3e22],[4,2,2.6,0xe8e0d0],[7,-4,1.2,0x2a2220],[-3,4,-1,0xa0703a]].forEach(([x,z,ry,c],k)=>makeHorse(CORRAL.x+x,CORRAL.z+z,ry,c,k));}
  // fuerte español de la frontera, en la orilla norte
  {const y=surH(FUERTE.x,FUERTE.z);const S2=36,n=Math.round(S2/.7);const logs=[];
    for(let i=0;i<=n;i++){const t=-S2/2+i*S2/n;logs.push([t,-S2/2],[-S2/2,t],[S2/2,t]);if(Math.abs(t)>3)logs.push([t,S2/2]);}
    const lm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.34,.36,5,6).translate(0,2.5,0),MS.log,logs.length);const o=new THREE.Object3D();
    logs.forEach(([x,z],i)=>{o.position.set(FUERTE.x+x,y-.2,FUERTE.z+z);o.scale.set(1,.85+rnd()*.3,1);o.updateMatrix();lm.setMatrixAt(i,o.matrix);});lm.castShadow=lm.receiveShadow=true;scene.add(lm);
    const fx=FUERTE.x,fz=FUERTE.z,h=S2/2;SRECT.push([fx-h-.5,fz-h-.5,fx+h+.5,fz-h+.5],[fx-h-.5,fz-h,fx-h+.5,fz+h],[fx+h-.5,fz-h,fx+h+.5,fz+h],[fx-h,fz+h-.5,fx-3,fz+h+.5],[fx+3,fz+h-.5,fx+h,fz+h+.5]);
    const tw=new THREE.Group();tw.position.set(fx+h-3,y,fz+h-3);scene.add(tw);for(const [a,b] of [[-2,-2],[2,-2],[-2,2],[2,2]])cyl(.25,.25,8,MS.log,a,0,b,tw,6);box(4.2,7,4.2,MS.log,0,0,0,tw);box(5.4,.4,5.4,MS.darkwood,0,7,0,tw);gable(6,2.2,6,M.roof,0,8.6,0,tw);
    for(const [a,b] of [[-2.6,0],[2.6,0],[0,-2.6],[0,2.6]])box(a?.2:5.2,1,a?5.2:.2,MS.log,a,7.4,b,tw);
    const flag=makeFlag('realistas');flag.position.set(fx+h-3,y+9.6,fz+h-3);scene.add(flag);
    const hut=new THREE.Group();hut.position.set(fx-6,y,fz-6);scene.add(hut);box(14,4,9,M.white,0,0,0,hut);gable(14.6,2.4,9.8,M.roof,0,4,0,hut);box(2,2.6,.3,M.wood,0,0,4.6,hut);
    SRECT.push([fx-13,fz-10.5,fx+1,fz-1.5]);
    const can=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,2.2,10),M.iron);can.rotation.x=Math.PI/2-.1;can.position.set(fx+8,y+.8,fz+h-2.5);scene.add(can);
    for(const xx of [-.6,.6]){const w=new THREE.Mesh(new THREE.TorusGeometry(.45,.08,6,14),MS.darkwood);w.rotation.y=Math.PI/2;w.position.set(fx+8+xx,y+.45,fz+h-2.5);scene.add(w);}
    LANDMARKS.push({x:fx,z:fz,name:'Fuerte de la frontera'});}
})();
/* Fuerte de Arauco y el lugar del parlamento: círculo de troncos, ramada y mesa con los regalos */
(function arauco(){const {x:ax,z:az}=ARAUCO,y=surH(ax,az),g=new THREE.Group();g.position.set(ax,y,az);scene.add(g);
  const piedra=new THREE.MeshStandardMaterial({color:0xf0e4c8,emissive:0x4a4030,roughness:.95}),hoja=new THREE.MeshStandardMaterial({color:0x5f9a3e,roughness:.8}),plata=new THREE.MeshStandardMaterial({color:0xe4e8ee,roughness:.35,metalness:.4});
  /* fuerte: muro con puerta, dos torres y almenas */
  const W=30,z0=19,z1=37,zm=(z0+z1)/2;
  for(const s of [-1,1]){box(W/2-2.2,4.2,1.2,piedra,s*(W/4+1.1),0,z0,g);box(1.2,4.2,z1-z0,piedra,s*W/2,0,zm,g);box(5,6,5,piedra,s*W/2,0,z0,g);gable(5.8,2,5.8,M.roof,s*W/2,6,z0,g);
    for(let k=0;k<4;k++)box(1.1,.7,1.2,piedra,s*(3.6+k*2.3),4.2,z0,g);}
  box(W,4.2,1.2,piedra,0,0,z1,g);box(4.6,.9,1.3,piedra,0,4,z0,g);box(3.9,4,.3,MS.darkwood,0,0,z0+.2,g);for(const k of [1,2.6])box(3.9,.18,.4,MS.log,0,k,z0+.15,g);
  box(18,3.6,7,M.white,0,0,z1-6,g);gable(18.8,2.6,7.8,M.roof,0,3.6,z1-6,g);
  const bandera=makeFlag('realistas');bandera.position.set(ax+W/2,y+7.6,az+z0);scene.add(bandera);
  SRECT.push([ax-W/2-2.5,az+z0-2.5,ax-W/2+2.5,az+z1+.6],[ax+W/2-2.5,az+z0-2.5,ax+W/2+2.5,az+z1+.6],[ax-W/2,az+z0-.7,ax+W/2,az+z1+.6]);
  /* ramada y mesa con el bastón y la medalla */
  for(const [a,b] of [[-4.5,10.5],[4.5,10.5],[-4.5,15],[4.5,15]])cyl(.14,.17,3.1,MS.log,a,0,b,g,6);box(10.4,.35,5.8,MS.straw,0,3.1,12.7,g);
  for(let k=0;k<7;k++){const r=new THREE.Mesh(new THREE.ConeGeometry(.55,1.5,5),hoja);r.position.set(-4.6+k*1.53,3.35,9.9);r.rotation.x=2.5;g.add(r);}
  for(const [a,b] of [[-4.5,10.5],[4.5,10.5],[-4.5,15],[4.5,15]])sAdd(ax+a,az+b,.25);
  box(2.6,.14,1.1,MS.darkwood,3.4,.85,8.4,g);for(const a of [2.3,4.5])box(.14,.85,.9,MS.darkwood,a,0,8.4,g);sAdd(ax+3.4,az+8.4,1.2);
  const vara=new THREE.Mesh(new THREE.CylinderGeometry(.045,.035,1.7,7),MS.log);vara.rotation.z=Math.PI/2;vara.position.set(3.3,1.05,8.2);g.add(vara);const pomo=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),plata);pomo.position.set(2.42,1.05,8.2);g.add(pomo);
  const med=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.04,18),plata);med.position.set(4.1,1.02,8.6);g.add(med);
  /* troncos para sentarse, en medio círculo */
  for(let k=0;k<5;k++){const a=-1.4+k*.7,t=new THREE.Mesh(new THREE.CylinderGeometry(.32,.34,2.8,8),MS.log);t.rotation.set(0,-a,Math.PI/2,'YXZ');t.position.set(Math.sin(a)*8.6,.3,-Math.cos(a)*8.6);t.castShadow=true;g.add(t);sAdd(ax+Math.sin(a)*8.6,az-Math.cos(a)*8.6,.9);}
  LANDMARKS.push({x:ax,z:az,name:'Fuerte de Arauco'});
  makeHorse(ax-19,az-9,.6,0x6a3e22,5);makeHorse(ax-21,az-4,1.1,0xe8e0d0,6);
})();
/* caballos sencillos */
function caballo(col){const g=new THREE.Group(),patas=[];
  const mat=new THREE.MeshToonMaterial({color:col,gradientMap:GRAD}),dark=new THREE.MeshToonMaterial({color:0x2a1e18,gradientMap:GRAD});
  const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,1.3,6,12),mat);body.rotation.z=Math.PI/2;body.position.y=1.35;body.castShadow=true;g.add(body);
  for(const [a,b] of [[-.65,-.25],[-.65,.25],[.65,-.25],[.65,.25]]){const p=new THREE.Group();p.position.set(a,1.15,b);g.add(p);patas.push(p);/* giran desde arriba, para galopar */const l=new THREE.Mesh(new THREE.CylinderGeometry(.09,.07,1.15,6),mat);l.position.y=-.57;l.castShadow=true;p.add(l);const hf=new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,.14,6),dark);hf.position.y=-1.08;p.add(hf);}
  const head=new THREE.Group();head.position.set(.95,1.6,0);g.add(head);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,.95,8),mat);neck.rotation.z=-.7;neck.position.set(.28,.32,0);head.add(neck);
  const hd=new THREE.Mesh(new THREE.BoxGeometry(.75,.3,.3),mat);hd.position.set(.72,.62,0);hd.rotation.z=-.5;head.add(hd);
  const mane=new THREE.Mesh(new THREE.BoxGeometry(.7,.12,.08),dark);mane.position.set(.18,.58,0);mane.rotation.z=-.7;head.add(mane);
  for(const s of [-.09,.09]){const e=new THREE.Mesh(new THREE.ConeGeometry(.06,.18,4),mat);e.position.set(.5,.86,s);head.add(e);}
  const tail=new THREE.Mesh(new THREE.ConeGeometry(.12,.9,6),dark);tail.position.set(-1.12,1.05,0);tail.rotation.z=-.45;g.add(tail);return {g,head,patas};}
function makeHorse(x,z,ry,col,k){const {g,head}=caballo(col);g.position.set(x,surH(x,z),z);g.rotation.y=ry;scene.add(g);HORSES.push({g,head,ph:k*1.7});sAdd(x,z,1.1);}

/* ---------- Bosque del sur: araucarias, coigües y canelos ---------- */
const STREES=[];
(function placeSurTrees(){const ok=(x,z,pad=0)=>{if(z>SRIVER.z0-10&&z<SRIVER.z1+10)return false;if(Math.hypot(x-LOF.x,z-LOF.z)<64+pad)return false;if(Math.abs(x-PALIN.x)<PALIN.w/2+8&&Math.abs(z-PALIN.z)<PALIN.d/2+8)return false;
    if(Math.hypot(x-CORRAL.x,z-CORRAL.z)<24)return false;if(Math.hypot(x-LAGUNA.x,z-LAGUNA.z)<LAGUNA.r+4)return false;if(Math.hypot(x-FUERTE.x,z-FUERTE.z)<30)return false;if(Math.hypot(x-REWE.x,z-REWE.z)<10)return false;
    for(const p of SPATHS)for(let i=1;i<p.length;i++){const [ax,az]=p[i-1],[bx,bz]=p[i];const dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz;const t=clamp(((x-ax)*dx+(z-az)*dz)/L,0,1);if(Math.hypot(x-ax-dx*t,z-az-dz*t)<5)return false;}return true;};
  const N=LOW?650:1000;let k=0,tries=0;
  while(k<N&&tries<N*8){tries++;const x=SUR.x0+rnd()*(SUR.x1-SUR.x0),z=SUR.z0+rnd()*(SUR.z1-SUR.z0);const h=surH(x,z);
    const forest=clamp((-x-120)/80,0,1)+clamp((Math.abs(z-SZ+40)-250)/40,0,1)+clamp((x-230)/40,0,1)+(Math.hypot(x-MIRA.x,z-MIRA.z)<MIRA.r?.6:0)+.08;
    if(rnd()>forest)continue;if(!ok(x,z))continue;
    const kind=h>16||Math.hypot(x-MIRA.x,z-MIRA.z)<MIRA.r?(rnd()<.65?'araucaria':'coigue'):(rnd()<.6?'coigue':rnd()<.6?'canelo':'maqui');
    const t={x,z,kind,s:.85+rnd()*.5};k++;if(!enRoca(x,z))STREES.push(t);}
  for(let i=0;i<12;i++){const a=rnd()*6.28,d=5+rnd()*6;STREES.push({x:REWE.x+Math.cos(a)*d,z:REWE.z+Math.sin(a)*d,kind:'canelo',s:.8+rnd()*.3});}
  for(let i=0;i<10;i++){const a=rnd()*6.28;STREES.push({x:LAGUNA.x+Math.cos(a)*(LAGUNA.r+7),z:LAGUNA.z+Math.sin(a)*(LAGUNA.r+7),kind:rnd()<.5?'canelo':'coigue',s:1+rnd()*.3});}
  for(let i=0;i<8;i++){const a=i/8*6.28;STREES.push({x:MIRA.x+Math.cos(a)*14,z:MIRA.z+Math.sin(a)*14,kind:'araucaria',s:1.1+rnd()*.3});}
})();
{const enSenda=(x,z)=>SENDA.some((p,i)=>{if(!i)return false;const [ax,az]=SENDA[i-1],dx=p[0]-ax,dz=p[1]-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-ax-dx*t,z-az-dz*t)<5;});
  for(let i=STREES.length-1;i>=0;i--){const t=STREES[i];if(Math.hypot(t.x-ARAUCO.x,t.z-ARAUCO.z)<ARAUCO.r||Math.abs(t.x-ARAUCO.x)<21&&t.z>ARAUCO.z&&t.z<ARAUCO.z+43||enSenda(t.x,t.z))STREES.splice(i,1);}}
for(const x of [-8,8.5])STREES.push({x:ARAUCO.x+x,z:ARAUCO.z+4.5,kind:'canelo',s:.8});   // canelos del parlamento: sus ramas son señal de paz
for(const t of STREES)if(t.kind!=='maqui')sAdd(t.x,t.z,{araucaria:.45,coigue:.5,canelo:.3}[t.kind]*t.s*1.1);   // se dibujan en b4_entorno.js
/* carretas para viajar entre Santiago y el sur */
function carreta(x,z,ry){const g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=ry;scene.add(g);
  box(2.4,.9,3.6,M.wood,0,1.1,0,g);gable(2.6,1.4,3.8,MS.straw,0,2,0,g);
  for(const s of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.TorusGeometry(.85,.12,6,16),MS.darkwood);w.rotation.y=Math.PI/2;w.position.set(s,.9,0);w.castShadow=true;g.add(w);}
  const pole=box(.15,.15,3,M.wood,0,1,-3.2,g);
  if(z>1500)sAdd(x,z,2.6);else if(z<-1500)tAdd(x,z,2.6);else CIRC.push([x,z,2.6]);return g;}
carreta(32,SZ-304,.3);
for(const q of ROCAS)if(q.z>1500)mallaRoca(q);
for(const o of scene.children.slice(_zs1))ZOBJ.sur.push(o);
ZOBJ.stgo.push(carreta(-108,233,Math.PI/2));
showZone('stgo');
