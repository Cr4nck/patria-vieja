
/* ---------- Suelo pintado ---------- */
const _zs0=scene.children.length;
const GW=1200,GTX=LOW?1024:2048;
const groundCanvas=document.createElement('canvas');groundCanvas.width=groundCanvas.height=GTX;
(function paintGround(){const g=groundCanvas.getContext('2d');const s=GTX/GW;const X=x=>(x+GW/2)*s,Z=z=>(z+GW/2)*s;
  const im=g.createImageData(GTX,GTX);const d=im.data;
  for(let py=0;py<GTX;py++)for(let px=0;px<GTX;px++){const x=px/s-GW/2,z=py/s-GW/2;const n=fbm(x*.02,z*.02),m=vnoise(x*.15,z*.15);
    let r=92+n*60+m*14,gg=138+n*50+m*12,b=62+n*20;
    if(z<RIVER.z0-6){const k=clamp((baseH(x,z)-1)/16,0,1)*clamp(.45+n*1.2,0,1);r=lerp(r,214,k);gg=lerp(gg,186,k);b=lerp(b,96,k);const f=Math.floor((x+z*.3)/22);if(z>-420&&Math.abs(x)<300&&hash(f,3)>.35&&baseH(x,z)<4){const st=Math.sin((x*.9+z*.25))>.0;r=st?150:128;gg=st?140:118;b=st?70:60;if(hash(f,9)>.6){r=180;gg=150;b=80;}}}
    const i=(py*GTX+px)*4;d[i]=r;d[i+1]=gg;d[i+2]=b;d[i+3]=255;}
  g.putImageData(im,0,0);
  const dirt='#b39a74',dirt2='#a48c68';
  g.fillStyle=dirt;g.fillRect(X(-240),Z(-218),(430)*s,(470)*s);
  for(const i of BI)for(const j of BJ){if(i===0&&j===0)continue;g.fillStyle='#7f8f58';g.fillRect(X(i*P-HB),Z(j*P-HB),46*s,46*s);}
  g.fillStyle='#c2ad88';g.fillRect(X(-HB),Z(-HB),46*s,46*s);
  g.strokeStyle='#a89371';g.lineWidth=2;for(let k=-HB;k<=HB;k+=4){g.beginPath();g.moveTo(X(-HB),Z(k));g.lineTo(X(HB),Z(k));g.stroke();}
  g.fillStyle=dirt2;g.fillRect(X(-260),Z(CANADA.z0),460*s,(CANADA.z1-CANADA.z0)*s);
  g.fillStyle='#8cb850';g.fillRect(X(-260),Z(CANADA.z0),460*s,8.5*s);g.fillRect(X(-260),Z(CANADA.z1-8.5),460*s,8.5*s);
  g.fillStyle='#e0c48e';g.fillRect(X(-260),Z(228),460*s,7.5*s);g.fillStyle='#d2b47c';g.fillRect(X(-260),Z(214.5),460*s,8.5*s);
  for(const [x0,x1] of [[172,190],[-240,-222]]){g.fillStyle='#8cb850';g.fillRect(X(x0),Z(-218),(x1-x0)*s,420*s);}   // borde verde de la ciudad
  g.fillStyle='#5f8a96';g.fillRect(X(-260),Z(224.3),460*s,1.6*s);
  g.fillStyle='#9a8a6a';g.fillRect(X(-600),Z(RIVER.z0-6),1200*s,(RIVER.z1-RIVER.z0+12)*s);
  g.fillStyle=dirt2;g.fillRect(X(BRIDGE.x0-1),Z(-300),12*s,40*s);
  g.beginPath();g.strokeStyle='#a89272';g.lineWidth=5*s;g.moveTo(X(HILL.x-70),Z(HILL.z+30));g.quadraticCurveTo(X(HILL.x-20),Z(HILL.z+60),X(HILL.x),Z(HILL.z));g.stroke();
  for(let i=0;i<4000;i++){const x=(rnd()-.5)*GW,z=(rnd()-.5)*GW;if(!(x>-240&&x<190&&z>-218&&z<252)){g.fillStyle=rnd()>.5?'rgba(240,220,120,.5)':'rgba(255,255,255,.4)';g.fillRect(X(x),Z(z),1.5,1.5);}}
})();
const groundTex=new THREE.CanvasTexture(groundCanvas);groundTex.colorSpace=THREE.SRGBColorSpace;groundTex.anisotropy=8;
{const geo=new THREE.PlaneGeometry(GW,GW,LOW?150:220,LOW?150:220);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,baseH(p.getX(i),p.getZ(i)));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,withDetail(new THREE.MeshStandardMaterial({map:groundTex,roughness:.95}),260));m.receiveShadow=true;scene.add(m);
  const far=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),new THREE.MeshStandardMaterial({color:0x7d8f58,roughness:1}));far.rotation.x=-Math.PI/2;far.position.y=-1.5;far.userData.keep=1;scene.add(far);}
/* cerro Santa Lucía */
{const geo=new THREE.PlaneGeometry(HILL.r*2+6,HILL.r*2+6,LOW?60:90,LOW?60:90);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;const col=[];
  for(let i=0;i<p.count;i++){const x=p.getX(i)+HILL.x,z=p.getZ(i)+HILL.z,h=hillH(x,z);p.setY(i,h>0?h-3*suav(.05,.4,enPenon(x,z)):-.3);const r=h/HILL.h,n=vnoise(x*.2,z*.2);
    const rock=r>.45&&n>.55;const c=new THREE.Color().setRGB(rock?.6:.40+n*.08,rock?.57:.58+n*.06,rock?.5:.27);col.push(c.r,c.g,c.b);}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,withDetail(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,map:detailTex}),40));m.position.set(HILL.x,0,HILL.z);m.receiveShadow=true;m.castShadow=true;scene.add(m);
  const rg=new THREE.DodecahedronGeometry(1,0);const rm=new THREE.InstancedMesh(rg,new THREE.MeshStandardMaterial({color:0x9c9080,roughness:.9,flatShading:true}),70);const o=new THREE.Object3D();
  for(let i=0;i<70;i++){const a=rnd()*6.28,d=8+rnd()*48;let x=HILL.x+Math.cos(a)*d,z=HILL.z+Math.sin(a)*d;const s=1.2+rnd()*3.5;if(enPenon(x,z)){x=2*HILL.x-x;z=2*HILL.z-z;}   /* el peñón queda libre para trepar */ o.position.set(x,hillH(x,z)-s*.3,z);o.rotation.set(rnd()*3,rnd()*3,rnd()*3);o.scale.set(s,s*.7,s);o.updateMatrix();rm.setMatrixAt(i,o.matrix);if(s>2.5)CIRC.push([x,z,s*.8]);}
  rm.castShadow=rm.receiveShadow=true;scene.add(rm);}

/* el peñón: malla propia, más fina y con facetas de roca */
{const nr=LOW?84:130,na=LOW?64:104,v=[],c=[],ix=[],A=PENON.borde+.04,R=HILL.r+1,col=new THREE.Color();
  for(let i=0;i<=nr;i++)for(let k=0;k<=na;k++){const a=PENON.a-A+2*A*k/na+(i%2)*A/na*.6,r=3+(R-3)*i/nr,x=HILL.x+Math.cos(a)*r,z=HILL.z+Math.sin(a)*r,h=hillH(x,z),e=.7;
    const p=Math.hypot(hillH(x+e,z)-hillH(x-e,z),hillH(x,z+e)-hillH(x,z-e))/(2*e),roca=suav(1.1,1.9,p),n=vnoise(x*.5,z*.5+h*.35),m=vnoise(a*30,h*.25);
    const q=roca*.35;v.push(x+(hash(i,k)-.5)*q,h-(enPenon(x,z)<.03?.25:0),z+(hash(k,i)-.5)*q);
    col.setRGB(lerp(.40+n*.08,.50+m*.20+n*.05,roca),lerp(.60+n*.06,.40+m*.17+n*.05,roca),lerp(.27,.31+m*.14,roca));c.push(col.r,col.g,col.b);
    if(i<nr&&k<na){const o=i*(na+1)+k;ix.push(o,o+1,o+na+1,o+1,o+na+2,o+na+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true,side:THREE.DoubleSide}));m.receiveShadow=m.castShadow=true;scene.add(m);}

/* ---------- Agua ---------- */
const waterMat=new THREE.ShaderMaterial({uniforms:{t:WIND,sunDir:{value:SUN}},transparent:true,
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 vW;uniform float t;uniform vec3 sunDir;
  void main(){vec2 p=vW.xz;float w=sin(p.x*.35+t*1.3+sin(p.y*.3))*.5+sin(p.y*.8-t*2.1+p.x*.2)*.5;
    vec3 n=normalize(vec3(cos(p.x*.35+t*1.3)*.18,1.,cos(p.y*.8-t*2.1)*.22));
    vec3 v=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(n,v),0.),3.);
    vec3 c=mix(vec3(.05,.34,.42),vec3(.32,.66,.80),fr*.8+.05);
    float sp=pow(max(dot(reflect(-sunDir,n),v),0.),90.);c+=vec3(1.,.95,.8)*sp*2.2;
    c+=vec3(.9)*smoothstep(.93,1.,w)*.25;
    gl_FragColor=vec4(c,.93);}`});
{const r=new THREE.Mesh(new THREE.PlaneGeometry(1200,RIVER.z1-RIVER.z0+4),waterMat);r.rotation.x=-Math.PI/2;r.position.set(0,-.7,(RIVER.z0+RIVER.z1)/2);scene.add(r);
 const ac=new THREE.Mesh(new THREE.PlaneGeometry(460,1.6),waterMat);ac.rotation.x=-Math.PI/2;ac.position.set(-30,.04,225.1);scene.add(ac);}

/* ---------- Materiales ---------- */
const M={
  stone:withDetail(new THREE.MeshStandardMaterial({map:stoneTex,roughness:.9}),3),
  stoneP:new THREE.MeshStandardMaterial({color:0xd8ccb3,roughness:.85}),
  white:new THREE.MeshStandardMaterial({color:0xf3eee2,roughness:.85}),
  ochre:new THREE.MeshStandardMaterial({color:0xe6c48a,roughness:.85}),
  wood:new THREE.MeshStandardMaterial({color:0x6b4a30,roughness:.85}),
  dark:new THREE.MeshStandardMaterial({color:0x2e2a30,roughness:.8}),
  roof:new THREE.MeshStandardMaterial({map:roofTex,roughness:.8}),
  gold:new THREE.MeshStandardMaterial({color:0xd8b04a,roughness:.35,metalness:.7}),
  iron:new THREE.MeshStandardMaterial({color:0x2a2a2a,roughness:.5,metalness:.6}),
};
const box=(w,h,d,mat,x,y,z,parent,ry=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y+h/2,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;(parent||scene).add(m);return m;};
const cyl=(r1,r2,h,mat,x,y,z,parent,seg=12)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),mat);m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;(parent||scene).add(m);return m;};
function prismGeo(){const g=new THREE.BufferGeometry();const v=[-.5,0,-.5, .5,0,-.5, .5,1,0, -.5,1,0,  .5,0,.5, -.5,0,.5, -.5,1,0, .5,1,0,  -.5,0,.5,-.5,0,-.5,-.5,1,0,  .5,0,-.5,.5,0,.5,.5,1,0,  -.5,0,-.5,.5,0,-.5,.5,0,.5,-.5,0,.5];
  const uv=[0,0,1,0,1,1,0,1, 0,0,1,0,1,1,0,1, 0,0,1,0,.5,1, 0,0,1,0,.5,1, 0,0,1,0,1,1,0,1];const idx=[0,2,1,0,3,2, 4,6,5,4,7,6, 8,10,9, 11,13,12, 14,15,16,14,16,17];
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
const PRISM=prismGeo();
function gable(w,h,d,mat,x,y,z,parent,ry=0){const m=new THREE.Mesh(PRISM,mat);m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=true;(parent||scene).add(m);return m;}
function pyramid(w,h,mat,x,y,z,parent){const m=new THREE.Mesh(new THREE.ConeGeometry(w*.72,h,4),mat);m.rotation.y=Math.PI/4;m.position.set(x,y+h/2,z);m.castShadow=true;(parent||scene).add(m);return m;}

/* ---------- Casas coloniales (instanciadas) ---------- */
const HOUSES=[];
const PAL=[0xfff3d6,0xffd978,0xffb59e,0x9fdcff,0xb6ebab,0xffc2dc,0xffc98a,0xd3c6ff];  /* colores alegres (juego para niños) */
function blockHouses(i,j,skip){const cx=i*P,cz=j*P;const out=[];const D=9;
  const side=(n,dir)=>{for(let k=0;k<n;k++){const two=rnd()<.16;let x,z,w,ry;
    if(dir<2){w=46/n;x=cx-HB+w*(k+.5);z=dir===0?cz-HB+D/2:cz+HB-D/2;ry=dir===0?Math.PI:0;}
    else{w=(46-2*D)/n;z=cz-HB+D+w*(k+.5);x=dir===2?cx-HB+D/2:cx+HB-D/2;ry=dir===2?-Math.PI/2:Math.PI/2;}
    if(skip&&skip(x,z))continue;out.push({x,z,w,d:D,h:two?8:4.6+rnd()*.6,two,ry,c:PAL[(rnd()*PAL.length)|0]});}};
  side(5,0);side(5,1);side(3,2);side(3,3);return out;}
for(const i of BI)for(const j of BJ){const k=i+','+j,sp=SPECIAL[k];if(sp==='plaza'||sp==='moneda'||sp==='catedral'||sp==='cabildo')continue;
  let skip=null;if(sp==='consulado')skip=(x,z)=>z<j*P-HB+12&&Math.abs(x-i*P)<16;
  if(sp==='santodomingo'||sp==='merced'||sp==='sanagustin')skip=(x,z)=>Math.abs(x-i*P)<15&&z>j*P-14;
  HOUSES.push(...blockHouses(i,j,skip));}
// casas del lado sur de La Cañada y de La Chimba
for(let x=-230;x<170;x+=11){if(Math.abs(x-30)<26)continue;   /* termina antes del cofre de (180,250) */ HOUSES.push({x,z:CANADA.z1+6,w:10,d:9,h:4.6,ry:0,c:PAL[(rnd()*8)|0]});RECTS.push([x-5,CANADA.z1+1.5,x+5,CANADA.z1+10.5]);}
for(const [x,z] of [[-60,-300],[-48,-312],[10,-296],[25,-320],[-110,-292],[70,-305]]){HOUSES.push({x,z,w:10,d:8,h:4.4,ry:rnd()*.3,c:0xeadbbd});CIRC.push([x,z,5.5]);}
/* las casas se dibujan en b4_entorno.js, según el barrio */

/* ---------- Árboles ---------- */
const TREES=[];
function addTree(x,z,kind,s=1){TREES.push({x,z,kind,s});}
for(const i of BI)for(const j of BJ){const sp=SPECIAL[i+','+j];if(sp==='plaza')continue;const n=sp?1:2+((rnd()*3)|0);for(let k=0;k<n;k++)addTree(i*P+(rnd()-.5)*20,j*P+(rnd()-.5)*20,'naranjo',1+rnd()*.5);}
for(let x=-250;x<200;x+=9){addTree(x,CANADA.z0+4,'alamo',1+rnd()*.25);addTree(x+4,CANADA.z1-4,'alamo',1+rnd()*.25);}
for(let x=-300;x<340;x+=14+rnd()*12){if(x>BRIDGE.x0-12&&x<BRIDGE.x1+12)continue;addTree(x,RIVER.z1+6+rnd()*4,'sauce',1+rnd()*.3);addTree(x+5,RIVER.z0-7-rnd()*5,'sauce',1+rnd()*.3);}
for(let k=0;k<26;k++){const a=rnd()*6.28,d=10+rnd()*50;let x=HILL.x+Math.cos(a)*d,z=HILL.z+Math.sin(a)*d;if(enPenon(x,z)){x=2*HILL.x-x;z=2*HILL.z-z;}addTree(x,z,rnd()>.5?'quillay':'naranjo',1+rnd()*.6);}
for(let k=0;k<160;k++){const x=-320+rnd()*680,z=-370+rnd()*700;if(x>-250&&x<200&&z>-228&&z<255)continue;if(z>RIVER.z0-10&&z<RIVER.z1+10)continue;if(Math.hypot(x-HILL.x,z-HILL.z)<HILL.r+4)continue;addTree(x,z,rnd()>.3?'quillay':'alamo',1+rnd()*.7);}
for(const [x,z] of [[-15,-15],[15,-15],[-15,8],[15,8]])addTree(x,z,'naranjo',1.25);
(function buildTrees(){   // los árboles se dibujan en b4_entorno.js; aquí van los choques y las naranjas
  const o=new THREE.Object3D();for(const t of TREES)if(t.kind!=='naranjo'||Math.abs(t.x)>200)CIRC.push([t.x,t.z,.6*t.s]);
  const nar=TREES.filter(t=>t.kind==='naranjo');const fm=new THREE.InstancedMesh(new THREE.SphereGeometry(.16,6,4),new THREE.MeshStandardMaterial({color:0xf08a1a,roughness:.5,emissive:0x401800}),nar.length*6);let fi=0;
  nar.forEach(t=>{for(let q=0;q<6;q++){const a=rnd()*6.28,b=rnd()*1.2;o.position.set(t.x+Math.cos(a)*1.75*t.s*Math.cos(b),H(t.x,t.z)+2.9*t.s+Math.sin(b)*1.5*t.s,t.z+Math.sin(a)*1.75*t.s*Math.cos(b));o.scale.set(1,1,1);o.updateMatrix();fm.setMatrixAt(fi++,o.matrix);}});scene.add(fm);
})();

/* ---------- Cordillera ---------- */
const CORDILLERA=[];                   // en Talca se corre para que también quede al oriente
(function mountains(){
  const mk=(x0,len,depth,hmax,seed,snow)=>{const geo=new THREE.PlaneGeometry(depth,len,40,120);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;const col=[];
    for(let i=0;i<p.count;i++){const u=p.getX(i)/depth+.5,z=p.getZ(i);let h=hmax*Math.pow(Math.sin(u*Math.PI),1.3)*(.55+.6*fbm(z*.0025+seed,u*2+seed))*(.85+.3*vnoise(z*.01,seed));
      h=Math.max(h,0);p.setY(i,h-20);const t=h/hmax,n=vnoise(z*.02,u*9);const c=new THREE.Color();
      if(snow){if(t>.40+.22*n)c.setRGB(.80,.87,.98);else c.setRGB(lerp(.24,.34,t),lerp(.32,.40,t),lerp(.46,.60,t));}   // cordillera nevada, azulada por la distancia
      else c.setRGB(lerp(.46,.40,t)+n*.05,lerp(.52,.44,t)+n*.05,lerp(.36,.46,t));col.push(c.r,c.g,c.b);}
    geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,fog:false}));m.position.set(x0,0,0);m.userData.keep=1;scene.add(m);CORDILLERA.push(m);};
  mk(1700,6000,1100,820,3,true);mk(1150,5000,500,260,9,false);mk(-1500,6000,900,300,5,false);
})();

/* ---------- Edificios importantes ---------- */
const LANDMARKS=[];
function church(x,z,ry,name,col=0xf1eadb){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  const wm=new THREE.MeshStandardMaterial({color:col,roughness:.85});
  box(14,12,30,wm,0,0,0,g);gable(31,5,14.8,M.roof,0,12,0,g,Math.PI/2);
  box(16,15,2,wm,0,0,15.5,g);gable(16,4,2,wm,0,15,15.5,g);box(4,7,.4,M.wood,0,0,16.6,g);
  box(6.5,24,6.5,wm,-9,0,13,g);box(7,1,7,M.stoneP,-9,24,13,g);box(5,5,5,wm,-9,25,13,g);pyramid(5.6,5,M.roof,-9,30,13,g);
  const bell=new THREE.Mesh(new THREE.SphereGeometry(.9,10,8,0,6.3,0,1.7),M.gold);bell.position.set(-9,26.6,15.6);g.add(bell);
  const cr=box(.25,2.2,.25,M.iron,-9,35,13,g);box(1.4,.25,.25,M.iron,-9,36.2,13,g);
  LANDMARKS.push({x,z,name});return g;}
(function landmarks(){
  // Catedral (en construcción, mira a la Plaza)
  {const g=new THREE.Group();g.position.set(-61,0,0);scene.add(g);const sm=M.stone;
    box(34,15,40,sm,4,0,0,g);gable(40.5,6,35,M.roof,4,15,0,g,Math.PI/2);
    box(3,22,44,sm,22,0,0,g);for(const zz of [-14,14]){box(8,26,8,sm,19,0,zz,g);}
    box(7.6,4,7.6,M.stoneP,19,26,-14,g);pyramid(7,6,M.roof,19,30,-14,g);
    for(let k=0;k<5;k++){box(.25,30,.25,M.wood,15+k*2,0,10,g);box(.25,30,.25,M.wood,15+k*2,0,18,g);}
    for(let y=4;y<30;y+=5){box(9,.2,.25,M.wood,19,y,10,g);box(9,.2,.25,M.wood,19,y,18,g);box(.25,.2,8,M.wood,15,y,14,g);box(.25,.2,8,M.wood,23,y,14,g);}
    box(2,10,7,M.dark,23.2,0,0,g);const arch=new THREE.Mesh(new THREE.CylinderGeometry(3.5,3.5,2,16,1,false,0,Math.PI),M.dark);arch.rotation.z=Math.PI/2;arch.rotation.y=Math.PI/2;arch.position.set(23.2,10,0);g.add(arch);
    for(const zz of [-7,-4.5,4.5,7])cyl(.7,.7,12,M.stoneP,23.6,0,zz,g);
    box(1,4,3,M.stoneP,24,15,0,g);
    LANDMARKS.push({x:-40,z:0,name:'Catedral (en construcción)'});}
  // Real Audiencia, Cabildo y Palacio (lado norte de la Plaza)
  {const g=new THREE.Group();g.position.set(0,0,-60);scene.add(g);
    box(46,11,30,M.white,0,0,-4,g);gable(46.6,4,31,M.roof,0,11,-4,g);
    for(let k=0;k<12;k++){cyl(.55,.55,5,M.stoneP,-20.6+k*3.75,0,19.2,g);}box(46,.8,4,M.white,0,5,19.2,g);
    for(let k=0;k<11;k++){box(1.6,2.4,.3,M.dark,-18.8+k*3.75,6.8,11.2,g);box(2.4,.3,1,M.wood,-18.8+k*3.75,6.6,11.6,g);}
    box(7,8,7,M.white,0,11,6,g);box(7.6,.8,7.6,M.stoneP,0,19,6,g);pyramid(6.6,4,M.roof,0,19.8,6,g);
    const clk=new THREE.Mesh(new THREE.CircleGeometry(1.6,24),new THREE.MeshStandardMaterial({color:0xf8f2e0,emissive:0x302818}));clk.position.set(0,15.5,9.55);g.add(clk);
    const hand=box(.18,1.3,.05,M.iron,0,14.9,9.6,g);
    const flag=new THREE.Mesh(new THREE.PlaneGeometry(3,2),new THREE.MeshStandardMaterial({color:0xc8262f,side:THREE.DoubleSide}));flag.position.set(1.6,26,6);g.add(flag);cyl(.08,.08,6,M.iron,0,23.6,6,g);
    LANDMARKS.push({x:-14,z:-42,name:'Real Audiencia'},{x:14,z:-42,name:'Cabildo'});}
  // Consulado (calle Compañía)
  {const g=new THREE.Group();g.position.set(-120,0,48);scene.add(g);box(30,12,22,M.white,0,0,0,g);gable(30.6,4,23,M.roof,0,12,0,g);
    for(let k=0;k<6;k++)box(1.2,12,1,M.stoneP,-12.5+k*5,0,-11.3,g);gable(14,3.5,1.4,M.stoneP,0,12,-11.4,g);box(3,6,.4,M.wood,0,0,-11.4,g);
    for(let k=0;k<5;k++)box(1.6,2.6,.3,M.dark,-10+k*5,7,-11.2,g);
    LANDMARKS.push({x:-120,z:38,name:'Real Tribunal del Consulado'});}
  // La Moneda (Toesca, 1805)
  {const g=new THREE.Group();g.position.set(-180,0,180);scene.add(g);box(44,13,44,M.white,0,0,0,g);box(45,1.2,45,M.stoneP,0,13,0,g);
    box(14,15.5,2,M.white,0,0,22.6,g);gable(15,3.5,2,M.white,0,15.5,22.6,g);for(let k=0;k<4;k++)cyl(.6,.6,13,M.stoneP,-4.5+k*3,0,24,g);
    for(let k=0;k<12;k++){if(Math.abs(-20+k*3.6)<8)continue;box(1.4,2.4,.3,M.dark,-20+k*3.6,3,22.1,g);box(1.4,2.4,.3,M.dark,-20+k*3.6,8.5,22.1,g);}
    box(3.4,5,.4,M.wood,0,0,23.4,g);
    const flag=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.7),new THREE.MeshStandardMaterial({color:0xf3f0e6,side:THREE.DoubleSide}));flag.position.set(1.4,22,22.6);g.add(flag);cyl(.08,.08,4.5,M.iron,0,18.5,22.6,g);
    LANDMARKS.push({x:-180,z:205,name:'Real Casa de Moneda'});}
  church(60,-113.5,0,'Iglesia de Santo Domingo');church(60,66.5,0,'Iglesia de La Merced',0xf0e2c8);church(60,126.5,0,'Iglesia de San Agustín',0xe8dcc8);
  church(30,272,Math.PI,'Iglesia de San Francisco',0xd8a07a);RECTS.push([20,254,40,290]);
  // Puente de Cal y Canto (11 arcos)
  {const zm=(RIVER.z0+RIVER.z1)/2,len=RIVER.z1-RIVER.z0+16;const geo=new THREE.BoxGeometry(10,1,1,1,1,60);const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const z=p.getZ(i)*len+zm;p.setZ(i,z);p.setY(i,p.getY(i)*1.2+bridgeH(-30,z)-.6);}geo.computeVertexNormals();
    const deck=new THREE.Mesh(geo,M.stone);deck.position.x=-30;deck.castShadow=deck.receiveShadow=true;scene.add(deck);
    for(let k=0;k<11;k++){const z=RIVER.z0+2+k*(RIVER.z1-RIVER.z0-4)/10;box(10.6,bridgeH(-30,z)+1,2.2,M.stone,-30,-2.4,z);}
    for(const s of [-1,1]){const pg=new THREE.BoxGeometry(.6,1,1,1,1,60);const q=pg.attributes.position;for(let i=0;i<q.count;i++){const z=q.getZ(i)*len+zm;q.setZ(i,z);q.setY(i,q.getY(i)*1+bridgeH(-30,z)+.6);}pg.computeVertexNormals();
      const par=new THREE.Mesh(pg,M.stoneP);par.position.x=-30+s*4.7;par.castShadow=true;scene.add(par);}
    LANDMARKS.push({x:-30,z:-244,name:'Puente de Cal y Canto'});}
  // Tajamares
  for(const zz of [RIVER.z1+.6,RIVER.z0-.6]){for(const [a,b] of [[-600,BRIDGE.x0],[BRIDGE.x1,600]]){const w=b-a;const m=new THREE.Mesh(new THREE.BoxGeometry(w,3.4,1.4),M.stone);m.position.set((a+b)/2,-.9,zz);m.receiveShadow=true;m.castShadow=true;scene.add(m);}}
  // Plaza: pila, puestos, faroles, bancas
  {const g=new THREE.Group();scene.add(g);
    const b=cyl(4.2,4.4,.8,M.stoneP,0,0,0,g,8);cyl(3.7,3.7,.2,waterMat,0,.65,0,g,8);cyl(.5,.7,2.6,M.stoneP,0,0,0,g,8);cyl(1.4,.6,.5,M.stoneP,0,2.6,0,g,8);cyl(.25,.3,1.2,M.stoneP,0,3.1,0,g,8);
    CIRC.push([0,0,4.5]);
    const awn=[0xc8463a,0xe8c25a,0x3a7ac8,0x5aa84a,0xe87a3a,0xf0ece0];
    for(let k=0;k<6;k++){const x=-15+k*6,z=17;for(const dx of [-1.3,1.3])for(const dz of [-1,1])box(.15,2.4,.15,M.wood,x+dx,0,z+dz,g);box(3,.9,2.2,M.wood,x,0,z,g);
      const cl=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.8),new THREE.MeshStandardMaterial({color:awn[k],side:THREE.DoubleSide,roughness:.9}));cl.rotation.x=-Math.PI/2+.25;cl.position.set(x,2.6,z);cl.castShadow=true;g.add(cl);
      for(let q=0;q<5;q++){const f=new THREE.Mesh(new THREE.SphereGeometry(.18,6,4),new THREE.MeshStandardMaterial({color:[0xf08a1a,0xd83a2a,0x8ac83a,0xf2d04a][q%4]}));f.position.set(x-1+q*.5,.98,z+(q%2)*.4-.2);g.add(f);}
      RECTS.push([x-1.6,z-1.2,x+1.6,z+1.2]);}
    for(const [x,z] of [[-20,-20],[20,-20],[-20,20],[20,20],[0,-20],[0,20]]){lamp(x,z,g);}
    for(const [x,z,r] of [[-9,0,Math.PI/2],[9,0,Math.PI/2],[0,-9,0],[0,9,0]]){box(3,.5,.8,M.wood,x,.5,z,g,r);}
    LANDMARKS.push({x:0,z:0,name:'Plaza de Armas'});}
})();
function lamp(x,z,parent){const g=parent||scene;cyl(.12,.16,3.6,M.iron,x,0,z,g,6);const l=new THREE.Mesh(new THREE.BoxGeometry(.5,.6,.5),new THREE.MeshStandardMaterial({color:0xffe2a0,emissive:0xffb040,emissiveIntensity:1.5}));l.position.set(x,3.9,z);g.add(l);pyramid(.7,.4,M.iron,x,4.2,z,g);CIRC.push([x,z,.3]);}

for(const o of scene.children.slice(_zs0))if(!o.userData.keep)ZOBJ.stgo.push(o);
