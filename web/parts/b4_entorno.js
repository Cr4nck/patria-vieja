/* =========================================================
   ENTORNO: cada barrio de Santiago con sus casas, su suelo, sus cosas y su luz.
   También los árboles, el pasto y la luz de las tres zonas.
   Va después de los datos (d_*.js) para no tapar personajes, fichas ni cofres.
   ========================================================= */
/* azar propio: no altera la secuencia de rnd() que usan las otras partes */
const erng=(()=>{let s=7654321;return()=>(s=(s*16807)%2147483647)/2147483647;})();
const de=a=>a[(erng()*a.length)|0];

/* ---------- Barrios ---------- */
function barrioDe(x,z){if(x<-1500)return 'valpo';if(z>1500)return 'wallmapu';if(z<-1500)return 'talca';if(z<-262)return 'chimba';
  if(Math.hypot(x-HILL.x,z-HILL.z)<HILL.r+12)return 'cerro';if(z<-205)return 'rio';
  if(z>192)return 'canada';if(x<-235||x>192)return 'chacras';
  if(z<-97)return 'norte';if(z>97)return 'sur';if(x<-97)return 'poniente';if(x>97)return 'oriente';return 'centro';}
const BARRIO={
  talca:{pared:[0xfffaf0,0xfff0d2,0xf6dcb0,0xffffff,0xf0c896],det:[0x3f6a4a,0x8a3a26,0x2f5f8a,0x6a4228],teja:[0xffd8c0,0xf0c0a8,0xffe8d8],suelo:0xffffff},
  centro:{pared:[0xfff6e0,0xffe08a,0xffd0a8,0xbfe4ff,0xffd2de,0xffffff],det:[0x3f78c4,0x9a4a2a,0x3f8a60,0x8a3048],teja:[0xffffff,0xfff0e8,0xf0dcd4],suelo:0xffffff},
  norte:{pared:[0xe88a58,0xe0a45a,0xd2744c,0xeebc78,0xf2cc92],det:[0x6a4228,0x2f7a7a,0x8a3426,0x4a5a30],teja:[0xc8b0a0,0xb8a498,0xd8bca8],suelo:0xf0c8a8},
  sur:{pared:[0xffffff,0xfffaf0,0xfff2d2],det:[0x2a72dc,0xdc4632,0x2fa45c,0xf0ac20],teja:[0xffe0c0,0xfff0d8,0xffd0b0],suelo:0xfff0cc},
  poniente:{pared:[0xb6ebab,0x9fdcff,0xd3c6ff,0xffc2dc,0xfff3d6],det:[0x2f7f9f,0x8450aa,0xc04c60,0x3a8a50],teja:[0xe8d8d8,0xffffff,0xf0d0d0],suelo:0xe4dccc},
  oriente:{pared:[0xf8c850,0xf0dcae,0xffb478,0xf6e6c4],det:[0x7a6450,0x9c4430,0x566a44],teja:[0xffffff,0xf0d8c0],suelo:0xf2dcb4}};

const hojaTex=(()=>{let q=2468;const N=256,al=()=>(q=(q*16807)%2147483647)/2147483647,t=canvasTex(N,N,g=>{g.fillStyle='#6a6a6a';g.fillRect(0,0,N,N);for(let i=0;i<620;i++){const v=[70,120,170,225][(i/155)|0]+al()*26|0,x=al()*N,y=al()*N,a=al()*6.28,l=8+al()*6;g.fillStyle=`rgb(${v},${v},${v})`;
    for(const dx of [-N,0,N])for(const dy of [-N,0,N]){if(x+dx<-20||x+dx>N+20||y+dy<-20||y+dy>N+20)continue;g.save();g.translate(x+dx,y+dy);g.rotate(a);g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,-l*.6,l,0);g.quadraticCurveTo(0,l*.6,-l,0);g.fill();g.restore();}}},true);t.colorSpace=THREE.NoColorSpace;return t;})();
/* motas de hojas pintadas, en dos tonos, para que las copas no se vean de plástico */
function motas(s){s.uniforms.dTex={value:hojaTex};s.fragmentShader='uniform sampler2D dTex;varying vec3 vHo,vNo;varying float vCo;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 an=abs(vNo);vec2 uh=an.y>max(an.x,an.z)?vHo.xz:an.x>an.z?vHo.zy:vHo.xy;float m=texture2D(dTex,uh*.23).r;diffuseColor.rgb*=mix(1.,.80+.46*m,vCo);diffuseColor.r*=mix(1.,.94+.16*m,vCo);}`).replace('#include <opaque_fragment>',LUZ_HOJA);}
/* matas y arbustos quietos: van en su propio lote, con luz de hoja */
const mataMat=new THREE.MeshLambertMaterial({vertexColors:true});
mataMat.onBeforeCompile=s=>{s.vertexShader='varying vec3 vHo,vNo;varying float vCo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vHo=position*1.7;vNo=normal;vCo=1.;');motas(s);};mataMat.customProgramCacheKey=()=>'mata';
const lt_c=new THREE.Color(),esVerde=c=>{lt_c.set(c);return lt_c.g>lt_c.r&&lt_c.g>lt_c.b*1.5;};
/* ---------- Lote: junta muchas piezas quietas en pocas mallas, por cuadros del mapa ----------
   Los cuadros lejanos no se dibujan, así se puede llenar la calle de cosas sin ponerla lenta. */
const LCEL=90,LOTES=[];
class Lote{
  constructor(lejos,sombra,mat){this.lejos=lejos;this.mat=mat;if(!mat)this.verde=new Lote(lejos,sombra,mataMat);this.sombra=sombra;this.m=new Map();}
  pon(geo,x,y,z,sx,sy,sz,color,ry=0,rx=0,rz=0){if(this.verde&&geo===G.mata&&esVerde(color))return this.verde.pon(geo,x,y,z,sx,sy,sz,color,ry,rx,rz);const k=Math.floor(x/LCEL)+','+Math.floor(z/LCEL);let b=this.m.get(k);if(!b)this.m.set(k,b={p:[],n:[],c:[],i:[]});
    const o=Lote.o;o.position.set(x,y+Lote.base,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(sx,sy,sz);o.updateMatrix();const nm=Lote.nm.getNormalMatrix(o.matrix),v=Lote.v,c=Lote.c.set(color);
    const P=geo.attributes.position,N=geo.attributes.normal,C=geo.attributes.color,b0=b.p.length/3;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrix);b.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.n.push(v.x,v.y,v.z);const s=C?C.getX(i):1;b.c.push(c.r*s,c.g*s,c.b*s);}
    if(geo.index)for(let i=0;i<geo.index.count;i++)b.i.push(b0+geo.index.getX(i));else for(let i=0;i<P.count;i++)b.i.push(b0+i);}
  listo(){if(this.verde)this.verde.listo();for(const b of this.m.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setIndex(b.i);g.computeBoundingSphere();
      const m=new THREE.Mesh(g,this.mat||Lote.mat);m.castShadow=this.sombra;m.receiveShadow=true;scene.add(m);LOTES.push({m,x:g.boundingSphere.center.x,z:g.boundingSphere.center.z,lejos:this.lejos,zona:zoneOf(g.boundingSphere.center.x,g.boundingSphere.center.z)});}this.m.clear();}
}
Lote.base=0;Lote.o=new THREE.Object3D();Lote.nm=new THREE.Matrix3();Lote.v=new THREE.Vector3();Lote.c=new THREE.Color();Lote.mat=new THREE.MeshLambertMaterial({vertexColors:true});
const claro=(g,a=.62)=>{const p=g.attributes.position,c=[];g.computeBoundingBox();const {min,max}=g.boundingBox;for(let i=0;i<p.count;i++){const s=lerp(a,1.12,(p.getY(i)-min.y)/(max.y-min.y||1));c.push(s,s,s);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g;};
const G={caja:new THREE.BoxGeometry(1,1,1).translate(0,.5,0),tubo:new THREE.CylinderGeometry(.5,.5,1,8).translate(0,.5,0),olla:new THREE.CylinderGeometry(.5,.34,1,8).translate(0,.5,0),
  barril:new THREE.CylinderGeometry(.42,.42,1,9,2).translate(0,.5,0),mata:claro(new THREE.IcosahedronGeometry(.5,1)),bola:new THREE.IcosahedronGeometry(.5,0),techo:PRISM,rueda:new THREE.TorusGeometry(.5,.07,5,12).rotateY(Math.PI/2)};
{const p=G.barril.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-.5)<.1){p.setX(i,p.getX(i)*1.2);p.setZ(i,p.getZ(i)*1.2);}G.barril.computeVertexNormals();}
const grande=new Lote(LOW?130:260,true),chico=new Lote(LOW?62:100,false),chicoS=new Lote(LOW?62:100,true);

/* ---------- Choques de las cosas nuevas (en grilla) y lugares que deben quedar libres ---------- */
const LIBRES=[[ARAUCO.x,ARAUCO.z,ARAUCO.r],[ARAUCO.x,ARAUCO.z+28,22],[CORTE.x,CORTE.z,8],...VCAJAS.map(c=>[...c,3]),...NPCS.map(n=>[...n.pos,3.6]),...FICHAS.map(f=>[...f.pos,2.6]),...FAROLES.map(f=>[...f.pos,4]),...CHESTS.map(c=>[...c,3.5]),...BOUNTIES.map(b=>[...b.pos,6]),...WBOSS.map(b=>[...b.pos,14]),
  ...CAMPS.map(c=>[c.x,c.z,7]),...Object.values(SIDE).flatMap(s=>s.pos.map(p=>[...p,3])),...Object.values(FAC).flatMap(f=>[[f.start[0],f.start[1],4],[...f.fight,8],[...f.boss.pos,9]])];
const libre=(x,z,r=0)=>!LIBRES.some(l=>Math.hypot(x-l[0],z-l[1])<l[2]+r);
const eAdd=(x,z,r)=>{if(x<-1500)return vAdd(x,z,r);if(z>1500)return sAdd(x,z,r);if(z<-1500)return tAdd(x,z,r);const k0=Math.floor((x-r-1)/20),k1=Math.floor((x+r+1)/20),j0=Math.floor((z-r-1)/20),j1=Math.floor((z+r+1)/20);for(let i=k0;i<=k1;i++)for(let j=j0;j<=j1;j++){const k=i+','+j;if(!EGRID.has(k))EGRID.set(k,[]);EGRID.get(k).push([x,z,r]);}};

/* ---------- Fachadas: 5 modelos. Una máscara dice qué se pinta con el color de la casa y qué con el del zócalo y las puertas ---------- */
function fachada(h,dibuja){const w=512,S=LOW?.5:1;const mk=()=>{const c=document.createElement('canvas');c.width=w*S;c.height=h*S;const g=c.getContext('2d');g.scale(S,S);return g;};const a=mk(),m=mk();
  const R=(x,y,ww,hh,col,q='n')=>{a.fillStyle=col;a.fillRect(x,y,ww,hh);m.fillStyle=q==='p'?'#f00':q==='d'?'#0f0':'#000';m.fillRect(x,y,ww,hh);};
  R(0,0,w,h,'#f7f3ea','p');
  for(let i=0;i<h*2;i++){a.fillStyle=erng()<.5?`rgba(255,255,255,${erng()*.12})`:`rgba(120,90,60,${erng()*.07})`;a.beginPath();a.ellipse(erng()*w,erng()*h,4+erng()*26,2+erng()*9,0,0,7);a.fill();}
  const T={R,a,h,
    vent(x,y,ww=62,hh=92){R(x-ww/2-7,y-7,ww+14,hh+14,'#efe4cc');R(x-ww/2,y,ww,hh,'#2c3444');const g=a.createLinearGradient(x-ww/2,y,x+ww/2,y+hh);g.addColorStop(0,'rgba(170,215,255,.55)');g.addColorStop(.5,'rgba(120,160,210,.08)');a.fillStyle=g;a.fillRect(x-ww/2,y,ww,hh);
      for(const s of [-1,1]){const X=s<0?x-ww/2-29:x+ww/2+7;R(X,y-4,22,hh+8,'#e2e2e2','d');for(let k=0;k<8;k++){a.fillStyle='rgba(0,0,0,.2)';a.fillRect(X+3,y+2+k*(hh/8),16,3);}}
      a.fillStyle='#232326';for(let i=1;i<5;i++)a.fillRect(x-ww/2+i*ww/5-1.5,y,3,hh);a.fillRect(x-ww/2,y+hh/2,ww,3);},
    puerta(x,ww=62,hh=168){R(x-ww/2-9,h-hh-10,ww+18,hh+10,'#e6d8bc');R(x-ww/2,h-hh,ww,hh,'#d6d6d6','d');a.fillStyle='rgba(0,0,0,.4)';a.fillRect(x-1.5,h-hh,3,hh);
      for(const s of [0,1])for(let k=0;k<3;k++){a.strokeStyle='rgba(0,0,0,.3)';a.lineWidth=3;a.strokeRect(x-ww/2+6+s*ww/2,h-hh+10+k*hh/3.1,ww/2-12,hh/3.1-13);}a.fillStyle='#e8c050';a.beginPath();a.arc(x+8,h-hh*.48,4,0,7);a.fill();},
    porton(x){const ww=118,hh=184;m.fillStyle='#000';a.fillStyle='#d8c8a8';for(const g of [a,m]){g.beginPath();g.moveTo(x-ww/2-12,h);g.lineTo(x-ww/2-12,h-hh+50);g.quadraticCurveTo(x,h-hh-36,x+ww/2+12,h-hh+50);g.lineTo(x+ww/2+12,h);g.fill();}
      a.fillStyle='#7a5232';a.beginPath();a.moveTo(x-ww/2,h);a.lineTo(x-ww/2,h-hh+56);a.quadraticCurveTo(x,h-hh-18,x+ww/2,h-hh+56);a.lineTo(x+ww/2,h);a.fill();
      a.fillStyle='rgba(30,15,5,.45)';for(let k=-2;k<=2;k++)a.fillRect(x+k*22-1.5,h-hh+22,3,hh);a.fillStyle='#d8b050';for(let k=0;k<5;k++)for(let q=0;q<4;q++){a.beginPath();a.arc(x-44+k*22,h-120+q*32,3,0,7);a.fill();}},
    tienda(x){const ww=104,hh=158;R(x-ww/2-10,h-hh-12,ww+20,hh+12,'#8a5c36');R(x-ww/2,h-hh,ww,hh,'#3a2618');for(let r=0;r<3;r++){a.fillStyle='#9a6c40';a.fillRect(x-ww/2+4,h-hh+34+r*32,ww-8,5);for(let k=0;k<5;k++){const cx=x-ww/2+14+k*19,y=h-hh+34+r*32,b=8+erng()*4;a.fillStyle=de(['#c8703c','#e0b860','#a8583a','#e8dcc0','#5a8a70','#d89040']);a.beginPath();a.ellipse(cx,y-b,7,b,0,0,7);a.fill();a.fillRect(cx-4,y-b*2-3,8,5);}}   // cántaros y frascos
      R(x-ww/2,h-46,ww,46,'#dcdcdc','d');a.fillStyle='#b8844c';a.fillRect(x-ww/2-4,h-54,ww+8,10);},
    fin(z=36){for(const [x0,x1] of T.huecos){R(x0,h-z,x1-x0,z,'#dedede','d');a.fillStyle='rgba(255,255,255,.35)';a.fillRect(x0,h-z,x1-x0,4);}
      let g=a.createLinearGradient(0,0,0,46);g.addColorStop(0,'rgba(60,30,40,.42)');g.addColorStop(1,'rgba(60,30,40,0)');a.fillStyle=g;a.fillRect(0,0,w,46);
      g=a.createLinearGradient(0,h-70,0,h);g.addColorStop(0,'rgba(90,60,30,0)');g.addColorStop(1,'rgba(90,60,30,.34)');a.fillStyle=g;a.fillRect(0,h-70,w,70);}};
  dibuja(T);const tex=(c,srgb)=>{const t=new THREE.CanvasTexture(c.canvas);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
  const mt=tex(m,false),mat=new THREE.MeshLambertMaterial({map:tex(a,true)});
  mat.onBeforeCompile=s=>{s.uniforms.mTex={value:mt};s.vertexShader='attribute vec3 aDet;varying vec3 vDet;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vDet=aDet;');
    s.fragmentShader='uniform sampler2D mTex;varying vec3 vDet;\n'+s.fragmentShader.replace('#include <color_fragment>','vec2 mk=texture2D(mTex,vMapUv).rg;diffuseColor.rgb*=mix(vec3(1.),vColor,mk.r)*mix(vec3(1.),vDet,mk.g);');};
  mat.customProgramCacheKey=()=>'fachada';return mat;}
const FACH=[
  fachada(256,T=>{T.huecos=[[0,216],[296,512]];T.fin();T.puerta(256);T.vent(104,74);T.vent(408,74);}),
  fachada(256,T=>{T.huecos=[[0,86],[232,512]];T.fin();T.porton(158);T.vent(390,72,74,96);}),
  fachada(256,T=>{T.huecos=[[0,84],[208,318],[388,512]];T.fin();T.tienda(146);T.puerta(353);}),
  fachada(256,T=>{T.huecos=[[0,92],[172,512]];T.fin(48);T.puerta(132,58,164);T.vent(276,82,50,74);T.vent(412,82,50,74);}),
  fachada(512,T=>{T.huecos=[[0,216],[296,512]];T.fin(40);T.puerta(256,66,172);T.vent(104,328);T.vent(408,328);T.R(0,246,512,14,'#f0e6d0');for(const x of [104,256,408])T.vent(x,70,58,140);})];

/* cada casa recibe modelo, colores y alto según su barrio */
for(const h of HOUSES){const b=barrioDe(h.x,h.z);h.b=BARRIO[b]?b:b==='canada'?'sur':'norte';const B=BARRIO[h.b],q=erng();h.c=de(B.pared);h.det=de(B.det);h.teja=de(B.teja);
  const p2={centro:.5,oriente:.22,poniente:.2,norte:.1,sur:0}[h.b];h.two=h.w>8&&erng()<p2;
  h.mod=h.two?4:{centro:q<.35?0:q<.6?1:2,norte:q<.55?2:q<.75?1:3,sur:q<.5?3:q<.8?0:1,talca:q<.45?3:q<.7?0:q<.86?1:2,poniente:q<.5?0:q<.8?3:1,oriente:q<.45?1:q<.8?0:2}[h.b];
  h.h=h.two?7.6+erng()*1:{centro:5,norte:4.1,sur:4.2,talca:4,poniente:4.5,oriente:4.7}[h.b]+erng()*.9;h.th={centro:2.1,norte:2.6,sur:1.9,talca:2.4,poniente:2.2,oriente:2.3}[h.b]+erng()*.5;
  h.paja=h.b==='norte'&&!h.two&&erng()<.3;}
for(const h of HOUSES)if(h.esp)Object.assign(h,h.esp,{two:false,paja:false});   // edificios con forma propia, en b7_edificios.js

/* Valparaíso: las mismas fachadas en los cerros, con colores fuertes y puertas de otro color */
(function casasPuerto(){const o=new THREE.Object3D(),c=new THREE.Color(),DET=[0x2f78c8,0xd8483a,0x2f9a5c,0xe8a828,0x7a4ab0,0xffffff];
  for(const h of VHOUSES){const q=erng();h.mod=h.h>5.6&&h.w>6?4:q<.4?0:q<.7?3:h.z<50?2:1;h.det=de(DET);h.base=Math.min(H(h.x-h.w/2,h.z-h.d/2),H(h.x+h.w/2,h.z-h.d/2),H(h.x,h.z+h.d/2))-.3;h.alto=h.h+.3+Math.max(0,H(h.x,h.z)-h.base);}
  for(let k=0;k<5;k++){const L=VHOUSES.filter(h=>h.mod===k);if(!L.length)continue;const g=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),im=new THREE.InstancedMesh(g,FACH[k],L.length),det=new Float32Array(L.length*3);
    L.forEach((h,i)=>{o.position.set(h.x,h.base,h.z);o.rotation.set(0,h.ry+Math.PI,0);o.scale.set(h.w,h.alto,h.d);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(h.c));c.set(h.det).toArray(det,i*3);});
    g.setAttribute('aDet',new THREE.InstancedBufferAttribute(det,3));im.castShadow=im.receiveShadow=true;im.visible=false;scene.add(im);ZOBJ.valpo.push(im);}
  const im=new THREE.InstancedMesh(PRISM,M.roof,VHOUSES.length);VHOUSES.forEach((h,i)=>{o.position.set(h.x,h.base+h.alto-.05,h.z);o.rotation.set(0,h.ry,0);o.scale.set(h.w+.5,h.th=1.4+erng()*1.1,h.d+1);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(de([0xffffff,0xffe0c8,0xd8c0b8,0xb8c8d8])));});
  im.castShadow=im.receiveShadow=true;im.visible=false;scene.add(im);ZOBJ.valpo.push(im);})();

/* ---------- Suelo de las calles: empedrado con lajas en el centro, tierra con huellas en los barrios ---------- */
function calleTex(tipo,cruce){const N=LOW?512:1024;return canvasTex(N,N,g=>{const u=N/14;const wrap=(y,r,f)=>{f(y);if(y<r)f(y+14);if(y>14-r)f(y-14);};
  const mancha=(n,cols,r0,r1)=>{for(let i=0;i<n;i++){const x=erng()*14,r=r0+erng()*(r1-r0),col=de(cols);wrap(erng()*14,r,y=>{g.fillStyle=col;g.beginPath();g.ellipse(x*u,y*u,r*u,r*u*.7,0,0,7);g.fill();});}};
  const laja=(x0,x1,alto,cols)=>{for(let y=0;y<14-.01;y+=alto){g.fillStyle=de(cols);g.fillRect(x0*u+1,y*u+1,(x1-x0)*u-2,alto*u-2);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x0*u+1,y*u+1,(x1-x0)*u-2,2);}};
  if(tipo==='piedra'){g.fillStyle='#98876f';g.fillRect(0,0,N,N);const p=.3,n=Math.round(14/p);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5+(j%2)*.5+(erng()-.5)*.35)*14/n,y0=(j+.5+(erng()-.5)*.3)*14/n,r=.125+erng()*.035,t=168+erng()*34|0,k=erng();const col=k<.15?`rgb(${t},${t*.86|0},${t*.72|0})`:`rgb(${t},${t*.95|0},${t*.87|0})`;
      wrap(y0,.3,y=>{g.fillStyle='rgba(70,52,36,.3)';g.beginPath();g.ellipse(x*u,(y+.035)*u,r*1.12*u,r*u,0,0,7);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(x*u,y*u,r*1.06*u,r*.92*u,0,0,7);g.fill();g.fillStyle='rgba(255,250,235,.25)';g.beginPath();g.ellipse((x-.04)*u,(y-.05)*u,r*.55*u,r*.38*u,0,0,7);g.fill();});}
    if(!cruce){g.fillStyle='#5c5148';g.fillRect(6.4*u,0,1.2*u,N);laja(6.45,7.55,1,['#a59a8a','#988c7c','#b0a594']);}}
  else{g.fillStyle='#b4946a';g.fillRect(0,0,N,N);mancha(150,['rgba(214,184,136,.28)','rgba(140,108,72,.2)','rgba(196,160,112,.3)'],.4,2);
    if(!cruce)for(const x of [4.6,6.1,8,9.5]){for(let k=0;k<140;k++){g.fillStyle='rgba(112,82,54,.075)';g.beginPath();g.ellipse((x+Math.sin(k/140*6.283)*.12+(erng()-.5)*.12)*u,k/10*u,.16*u,.3*u,0,0,7);g.fill();}}
    mancha(120,['#cbb89a','#9c8a70','#d8c8ac'],.03,.1);mancha(26,['rgba(120,150,60,.55)','rgba(150,170,80,.5)'],.06,.2);}
  if(!cruce){for(const [a,b,c] of [[0,1.9,1.9],[12.1,14,11.95]]){g.fillStyle='rgba(50,36,26,.5)';g.fillRect((c-.02)*u,0,.14*u,N);const cs=tipo==='piedra'?['#d8ccb4','#cabda4','#e2d8c2','#c0b49c']:['#cdb58e','#c2a880','#d6c09c'];laja(a,(a+b)/2,14/9,cs);laja((a+b)/2,b,14/11,cs);}}
 },true);}
(function calles(){const mk=(tipo,cruce)=>({p:[],u:[],c:[],i:[],mat:new THREE.MeshLambertMaterial({map:calleTex(tipo,cruce),vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})});
  const B={piedra0:mk('piedra',false),piedra1:mk('piedra',true),tierra0:mk('tierra',false),tierra1:mk('tierra',true)},c=new THREE.Color();
  const quad=(k,x0,z0,x1,z1,gira,x,z)=>{const b=B[k],n=b.p.length/3,b0=BARRIO[barrioDe(x,z)];c.set(k[0]==='t'?(b0?b0.suelo:0xffffff):0xffffff);b.p.push(x0,.03,z0,x1,.03,z0,x1,.03,z1,x0,.03,z1);const w=(x1-x0)/14,h=(z1-z0)/14;b.u.push(...(gira?[0,0,0,w,h,w,h,0]:[0,0,w,0,w,h,0,h]));for(let i=0;i<4;i++)b.c.push(c.r,c.g,c.b);b.i.push(n,n+2,n+1,n,n+3,n+2);};
  // el eje de Ahumada (del puente a La Cañada) y el centro van empedrados
  const piedra=(x,z)=>(Math.abs(x)<97&&Math.abs(z)<97)||Math.abs(x+30)<8;const t=(x,z,cr)=>(piedra(x,z)?'piedra':'tierra')+(cr?1:0);
  const XS=[-210,-150,-90,-30,30,90,150],ZS=[-210,-150,-90,-30,30,90,150];
  for(const x of XS)for(const z of ZS){quad(t(x,z,1),x-7,z-7,x+7,z+7,false,x,z);quad(t(x,z+30),x-7,z+7,x+7,z===150?205:z+53,false,x,z+30);if(x<150)quad(t(x+30,z),x+7,z-7,x+53,z+7,true,x+30,z);}
  for(const k in B){const b=B[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.p.map((_,i)=>i%3===1?1:0),3));g.setIndex(b.i);const m=new THREE.Mesh(g,b.mat);m.receiveShadow=true;scene.add(m);ZOBJ.stgo.push(m);}
  // Plaza de Armas: tierra clara con caminos de laja en cruz y borde de piedra
  const pt=canvasTex(LOW?512:1024,LOW?512:1024,(g,w)=>{const u=w/46;g.fillStyle='#d2b27c';g.fillRect(0,0,w,w);for(let i=0;i<500;i++){g.fillStyle=de(['rgba(240,214,160,.3)','rgba(160,126,84,.16)']);g.beginPath();g.ellipse(erng()*w,erng()*w,erng()*2.4*u,erng()*1.4*u,0,0,7);g.fill();}
    const lj=(x0,y0,x1,y1,p)=>{g.fillStyle='#83735f';g.fillRect(x0*u,y0*u,(x1-x0)*u,(y1-y0)*u);for(let y=y0;y<y1-.01;y+=p)for(let x=x0;x<x1-.01;x+=p){g.fillStyle=de(['#dccfb6','#cfc1a6','#e6dcc6','#c4b498']);g.fillRect(x*u+1,y*u+1,p*u-2,p*u-2);}};
    lj(0,0,46,2,1);lj(0,44,46,46,1);lj(0,0,2,46,1);lj(44,0,46,46,1);lj(21,2,25,44,1);lj(2,21,44,25,1);
    for(let r=9;r>5;r-=1){const n=Math.round(r*6);for(let i=0;i<n;i++){g.fillStyle=(r%2)?de(['#b8533c','#c4604a']):de(['#e6dcc6','#d8ccb2']);g.beginPath();g.arc(23*u,23*u,r*u-1,i/n*6.283+.012,(i+1)/n*6.283-.012);g.arc(23*u,23*u,(r-1)*u+1,(i+1)/n*6.283-.012,i/n*6.283+.012,true);g.fill();}}});
  const pm=new THREE.Mesh(new THREE.PlaneGeometry(46,46),new THREE.MeshLambertMaterial({map:pt,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));pm.rotation.x=-Math.PI/2;pm.position.y=.03;pm.receiveShadow=true;scene.add(pm);ZOBJ.stgo.push(pm);
})();

/* ---------- Piezas ---------- */
const FLOR=[0xff4f6a,0xff8ab0,0xffd23c,0xffffff,0xff7a2a,0xb070f0];
const COSA={
  maceta(x,z,y=0,s=1){chico.pon(G.olla,x,y,z,.55*s,.5*s,.55*s,0xc4623a);chico.pon(G.mata,x,y+.72*s,z,.75*s,.7*s,.75*s,de([0x5fae3c,0x4a9a40]));const c=de(FLOR);for(let k=0;k<5;k++){const a=k*1.257+erng();chico.pon(G.bola,x+Math.cos(a)*.27*s,y+(.85+erng()*.22)*s,z+Math.sin(a)*.27*s,.17*s,.17*s,.17*s,c);}},
  barril(x,z){chicoS.pon(G.barril,x,0,z,.95,1.15,.95,0x9a6436);for(const y of [.2,.86])chico.pon(G.tubo,x,y,z,.96,.08,.96,0x4a4a50);eAdd(x,z,.5);},
  cajon(x,z,ry){chicoS.pon(G.caja,x,0,z,.95,.75,.8,0xb98a50,ry);for(let k=0;k<6;k++)chico.pon(G.bola,x+(erng()-.5)*.6,.8,z+(erng()-.5)*.5,.28,.28,.28,de([0xf08a1a,0xe04434,0x9ccc3c,0xf6d23c]));eAdd(x,z,.55);},
  sacos(x,z){for(const [a,b,c] of [[-.4,0,0],[.42,.1,0],[0,.05,.5]])chicoS.pon(G.mata,x+a,.32+c,z+b,.95,.68,.7,de([0xe8d4a4,0xdcc490]),erng());eAdd(x,z,.7);},
  lena(x,z,ry){for(let f=0;f<3;f++)for(let k=0;k<5-f;k++){const t=(k-(4-f)/2)*.32;chico.pon(G.tubo,x+Math.cos(ry)*t,.16+f*.28,z-Math.sin(ry)*t,.3,1,.3,de([0x8a5c38,0x9c6c44,0x74492c]),ry,Math.PI/2);}eAdd(x,z,.8);},
  banca(x,z,ry){chicoS.pon(G.caja,x,.42,z,2,.12,.55,0x9a6a40,ry);for(const s of [-.8,.8])chico.pon(G.caja,x+Math.cos(ry)*s,0,z-Math.sin(ry)*s,.16,.42,.5,0x6a4a30,ry);eAdd(x,z,.7);},
  tinaja(x,z){chicoS.pon(G.mata,x,.6,z,1.05,1.25,1.05,de([0xc86c40,0xb85a34]));chico.pon(G.olla,x,1.05,z,.6,.3,.6,0xa85030);eAdd(x,z,.55);},
  carretela(x,z,ry,col){const p=(a,b)=>[x+Math.cos(ry)*a+Math.sin(ry)*b,z-Math.sin(ry)*a+Math.cos(ry)*b];chicoS.pon(G.caja,x,.75,z,1.5,.16,2.6,0x9a6436,ry);for(const s of [-.72,.72]){let q=p(s,0);chicoS.pon(G.caja,q[0],.9,q[1],.1,.5,2.6,col,ry);q=p(s*1.25,0);chico.pon(G.rueda,q[0],.7,q[1],1.4,1.4,1.4,0x5a3a24,ry);}
    for(let k=0;k<7;k++){const q=p((erng()-.5)*1,(erng()-.5)*2);chico.pon(G.mata,q[0],1.1,q[1],.75,.7,.75,de([0xf2d066,0xe8c24e,0x8ccc48,0xf08a2a]));}for(const s of [-.45,.45]){const q=p(s,-2);chico.pon(G.caja,q[0],.72,q[1],.1,.1,1.7,0x7a5232,ry);}eAdd(x,z,1.3);},
  pozo(x,z){grande.pon(G.tubo,x,0,z,2.2,.95,2.2,0xb8ac98);grande.pon(G.tubo,x,.96,z,1.6,.02,1.6,0x1c3a48);for(const s of [-1,1])grande.pon(G.caja,x+s,0,z,.18,2.6,.18,0x7a5232);grande.pon(G.techo,x,2.6,z,2.9,.9,2,0xc8583a);chico.pon(G.tubo,x,1.7,z,.4,.4,.4,0x9a6436);eAdd(x,z,1.3);},
  fardo(x,z,s=1){const y=0;grande.pon(G.mata,x,y+.8*s,z,3.4*s,3.4*s,3.4*s,de([0xf0cc5c,0xe4bc4c]));eAdd(x,z,1.5*s);}};

/* pone una cosa apoyada en el terreno, si el lugar está libre */
function cosaEn(f,x,z,...r){if(!libre(x,z,.8))return;Lote.base=H(x,z);COSA[f](x,z,...r);Lote.base=0;}

/* ---------- Cosas de cada casa, según el barrio ---------- */
const TOLDO=[[0xe0483a,0xfff4e0],[0x2f86d0,0xfff4e0],[0xf2b52c,0xfff4e0],[0x3fa85a,0xfff4e0]];
for(const h of HOUSES){if(h.esp)continue;const c=Math.cos(h.ry),s=Math.sin(h.ry),F=h.d/2;   // P(a,b): a a lo largo del frente, b hacia la calle
  const P=(a,b)=>[h.x+c*a+s*(F+b),h.z-s*a+c*(F+b)];const enCalle=h.z<CANADA.z1&&h.z>-262||h.b==='talca';const pon=(L,g,a,y,b,sx,sy,sz,col,rx=0,rz=0)=>{const q=P(a,b);L.pon(g,q[0],y,q[1],sx,sy,sz,col,h.ry,rx,rz);};
  const cosa=(f,a,b,...r)=>{const q=P(a,b);if(enCalle&&libre(q[0],q[1],.6))COSA[f](q[0],q[1],...r);};const w=h.w,al=h.h;
  if(h.two){for(const a of [-.297,0,.297]){const x=a*w;pon(grande,G.caja,x,al/2-.12,.42,1.75,.14,.85,0x8a5a36);pon(chico,G.caja,x,al/2+.72,.8,1.75,.09,.09,0x3a2c26);for(let k=0;k<7;k++)pon(chico,G.caja,x-.78+k*.26,al/2,.8,.05,.74,.05,0x3a2c26);
      if(erng()<.6)for(let k=0;k<4;k++){pon(chico,G.mata,x-.6+k*.4,al/2+.28,.88,.46,.42,.36,0x5fae3c);pon(chico,G.bola,x-.6+k*.4,al/2+.44,1,.2,.2,.2,de(FLOR));}}
    pon(grande,G.caja,0,al-.35,.1,w,.3,.24,0xfff2d8);}
  if(h.mod===2){const x=-.215*w,[A,B]=de(TOLDO),n=6;if(h.b!=='norte'||erng()<.5)for(let k=0;k<n;k++)pon(chicoS,G.caja,x+(k-(n-1)/2)*.42,al*.68,.75,.42,.07,1.7,k%2?B:A,.32);
    cosa('cajon',x-1.1,.75,h.ry);cosa(de(['sacos','barril','tinaja']),x+1.4,.75);
    // letrero colgante
    pon(chico,G.caja,.06*w,al*.72,.6,.09,.09,1.2,0x3a2c26);pon(chico,G.caja,.06*w,al*.72-.85,.75,.1,.8,.9,de([0xd8a040,0x4a86b0,0xb84a3a,0x5a9a50]));pon(chico,G.bola,.06*w,al*.72-.45,.75,.16,.4,.4,0xfff4dc);}
  if(h.b==='centro'){pon(chico,G.caja,.11*w,2.7,.3,.08,.08,.5,0x2a2a2e);pon(chico,G.caja,.11*w,2.25,.5,.3,.42,.3,0xffdf90);if(erng()<.45){cosa('maceta',-.12*w,.4);cosa('maceta',.12*w,.4);}}
  else if(h.b==='norte'){const q=erng();if(q<.3)cosa('lena',.3*w,.6,h.ry);else if(q<.5)cosa('barril',.36*w,.7);else if(q<.62)cosa('tinaja',.34*w,.7);if(erng()<.3)cosa('barril',.36*w-1.1,.7);
    pon(grande,G.caja,(erng()-.5)*w*.5,al+h.th*.35,-F-1.5,.7,1.7,.7,0xa8705a);}
  else if(h.b==='sur'||h.b==='talca'){   // corredor con pilares, típico de las casas de campo
    if(erng()<.62){const n=Math.max(3,Math.round(w/2.6));for(let k=0;k<n;k++){const a=(k/(n-1)-.5)*(w-.4);pon(grande,G.caja,a,0,1.45,.2,al*.7,.2,h.det);pon(chico,G.caja,a,0,1.45,.36,.35,.36,0xd8ccb4);}pon(grande,G.caja,0,al*.79,.72,w,.14,2.2,0xc8603c,.2);pon(chico,G.caja,0,al*.67,1.45,w,.16,.18,h.det);
      if(erng()<.6)for(let k=0;k<7;k++){const a=(erng()-.5)*w;pon(chico,G.mata,a,al*.7-.1,1.55,.95,.55,.6,0x55a53a);for(let j=0;j<3;j++)pon(chico,G.bola,a+(erng()-.5)*.7,al*.7-.1+(erng()-.5)*.3,1.8,.2,.2,.2,0xff4f8a);}}
    for(let k=0;k<3;k++)if(erng()<.6)cosa('maceta',(erng()-.5)*w*.85,.45,0,.8+erng()*.4);}
  else if(h.b==='poniente'){for(const a of [-.297,.297])if(h.mod===0){pon(chico,G.caja,a*w,al*.27,.2,1.4,.24,.36,0x9a6436);for(let k=0;k<4;k++){pon(chico,G.mata,a*w-.5+k*.33,al*.27+.36,.22,.42,.4,.36,0x5fae3c);pon(chico,G.bola,a*w-.5+k*.33,al*.27+.5,.36,.19,.19,.19,de(FLOR));}}if(erng()<.25)cosa('banca',.2*w,.6,h.ry);}
  else if(h.b==='oriente'){for(const a of [-.5,.5])pon(chico,G.caja,a*w,0,0,.5,al,.3,0xb8a890);if(erng()<.3)cosa('tinaja',.36*w,.7);if(erng()<.25)cosa('sacos',-.36*w,.7);}
}
/* guirnaldas de banderines en el centro y ropa tendida en el barrio del río */
(function colgado(){const tira=(x0,z0,x1,z1,y,f)=>{const n=13,dx=(x1-x0)/n,dz=(z1-z0)/n,ry=Math.atan2(-dz,dx),L=Math.hypot(dx,dz);for(let k=0;k<n;k++){const t=(k+.5)/n,yy=y-Math.sin(t*Math.PI)*1.1;chico.pon(G.caja,x0+dx*(k+.5),yy,z0+dz*(k+.5),L,.04,.04,0x5a4636,ry,0,Math.cos(t*Math.PI)*-1.1*Math.PI/n/L);f(x0+dx*(k+.5),yy,z0+dz*(k+.5),ry,k);}};
  const col=[0xe8463c,0xffd23c,0x2f8ae0,0xffffff,0x48b45c];const band=(x,y,z,ry,k)=>chico.pon(G.caja,x,y-.52,z,.42,.5,.04,col[k%5],ry);
  const ropa=(x,y,z,ry,k)=>{if(k%3!==2)chico.pon(G.caja,x,y-(k%2?1.15:.85),z,.75,k%2?1.15:.85,.05,de([0xffffff,0xe86a50,0x6ab4e0,0xf4d46a,0xb8e0a0]),ry);};
  for(const z of [-75,-60,-45,45,60,75])for(const x of [-30,30])tira(x-7.2,z,x+7.2,z,4.4,band);for(const x of [-75,-60,45,60,75])tira(x,22.8,x,37.2,4.4,band);
  for(const x of [-150,-90,30,90,150])for(const z of [-172,-126])tira(x-7.2,z,x+7.2,z,3.9,ropa);for(const x of [-128,-68,52,112])tira(x,-157.2,x,-142.8,3.9,ropa);
})();
/* carretelas estacionadas, pozos, tajamar, La Cañada y la Plaza */
for(const [x,z,ry,c] of [[-155,-66,0,0x3a7ac8],[-85,-122,Math.PI,0xc84a3a],[95,-172,0,0x48a05a],[145,58,Math.PI,0xe0a030],[-214,60,0,0xc84a3a],[35,122,Math.PI,0x3a7ac8],[-95,175,0,0xe0a030],[155,-60,0,0x8a5ac0]])if(libre(x,z,1))COSA.carretela(x,z,ry,c);
for(const [x,z] of [[-150,-150],[90,150],[-150,150],[150,-90]])if(libre(x,z,1))COSA.pozo(x,z);
for(let x=-240;x<185;x+=17){for(const z of [214,236.5])if(libre(x,z,1)&&Math.abs(x+108)>7){if((x|0)%2)COSA.banca(x,z,z>220?Math.PI:0);
    for(let k=0;k<9;k++){const a=x+4+erng()*9,b=z+(z>220?2.4:-2.4)+(erng()-.5)*1.6;chico.pon(G.mata,a,.22,b,.8,.6,.7,0x5fae3c);for(let j=0;j<3;j++)chico.pon(G.bola,a+(erng()-.5)*.6,.5+erng()*.16,b+(erng()-.5)*.5,.22,.22,.22,FLOR[(k+x|0)%6&7]||0xffd23c);}}}
for(const [x,z,f] of [[-20.6,14,'cajon'],[-20.8,16,'sacos'],[17.8,15.2,'barril'],[19,16.5,'cajon'],[20.6,-14,'tinaja'],[20.8,-16,'tinaja'],[-20.5,-14,'barril']])if(libre(x,z))COSA[f](x,z,0);
for(const [x,z] of [[-20.5,3.5],[-20.5,-3.5],[20.5,3.5],[20.5,-3.5],[3.5,-20.5],[-3.5,-20.5]]){chicoS.pon(G.caja,x,0,z,1.5,.6,1.5,0xe6dcc6);chico.pon(G.mata,x,.95,z,1.6,1.1,1.6,0x4a9a40);const c=de(FLOR);for(let k=0;k<8;k++)chico.pon(G.bola,x+Math.cos(k*.785)*.62,1.05+erng()*.3,z+Math.sin(k*.785)*.62,.24,.24,.24,c);eAdd(x,z,.95);}

/* ---------- La Chimba y las chacras: viñas, huertas, trigo y pircas ---------- */
const TRIGO=[[-190,-340,-96,-304],[84,-346,150,-318],[-312,40,-262,120],[206,176,300,240]];
const enTrigo=(x,z)=>TRIGO.some(t=>x>t[0]&&x<t[2]&&z>t[1]&&z<t[3]);
(function campo(){const llano=(x,z)=>libre(x,z,.5)&&!blocked(x,z,.6)&&Math.abs(H(x+1,z)-H(x-1,z))<1.6;
  const vina=(x0,z0,x1,z1)=>{for(let z=z0;z<=z1;z+=3.2)for(let x=x0;x<=x1;x+=1.7){if(!llano(x,z))continue;const y=H(x,z);chico.pon(G.caja,x,y,z,.12,1.25,.12,0x7a5232);chicoS.pon(G.mata,x,y+1.02,z,1.75,.95,.95,de([0x6cb83c,0x5aa634,0x7cc448]));if(erng()<.6)for(let k=0;k<3;k++)chico.pon(G.bola,x+(erng()-.5),y+.72-k*.1,z+.42,.2,.26,.2,0x7a3a9a);}};
  const huerta=(x0,z0,x1,z1)=>{for(let z=z0;z<=z1;z+=1.7){const c=de([[0x7cc84a,0xa4e06a],[0x4a9a48,0xe04434],[0x8ab84a,0xf08a2a]]);for(let x=x0;x<=x1;x+=1.25){if(!llano(x,z))continue;const y=H(x,z);chico.pon(G.mata,x,y+.2,z,.75,.6,.75,c[0]);chico.pon(G.bola,x+.1,y+.42,z,.26,.26,.26,c[1]);}}};
  const pirca=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/1.05);for(let k=0;k<=n;k++){const x=lerp(x0,x1,k/n),z=lerp(z0,z1,k/n);if(k%14>11||!libre(x,z,1.5)||z>-268&&z<-218)continue;const y=H(x,z);chicoS.pon(G.bola,x,y+.35,z,1.25,.95,1,de([0xb8aa94,0xa89a86,0xc8bca6]),erng()*3);chico.pon(G.bola,x+.3,y+.85,z,.8,.6,.75,de([0xc8bca6,0xa89a86]),erng()*3);eAdd(x,z,.55);}};
  vina(-46,-346,-14,-322);vina(-300,-346,-236,-318);vina(-300,150,-256,196);huerta(-86,-344,-52,-318);huerta(32,-306,56,-290);huerta(206,262,262,292);
  for(const t of TRIGO){pirca(t[0],t[1],t[2],t[1]);pirca(t[0],t[3],t[2],t[3]);for(let k=0;k<4;k++){const x=lerp(t[0],t[2],.15+erng()*.7),z=lerp(t[1],t[3],.2+erng()*.6);if(llano(x,z))cosaEn('fardo',x,z,.8+erng()*.4);}}
  pirca(-14,-322,40,-322);pirca(-300,146,-252,146);
  // matorrales y piedras en las laderas y las afueras
  for(let k=0;k<(LOW?420:800);k++){const q=erng();let x,z;if(q<.3){x=HILL.x+(erng()-.5)*140;z=HILL.z+(erng()-.5)*140;}else if(q<.75){x=-320+erng()*670;z=-272-erng()*100;}else if(q<.85){x=174+erng()*14;z=-210+erng()*400;}else{x=-320+erng()*670;z=252+erng()*76;}
    if(enTrigo(x,z)||blocked(x,z,.5)||!libre(x,z,.6)||(x<172&&x>-222&&z>-262&&z<252))continue;const y=H(x,z);if(erng()<.24){const s=.5+erng()*1.1;chicoS.pon(G.bola,x,y+s*.2,z,s*1.4,s,s*1.1,de([0xb8aa94,0xa89a86,0xc8bca6]),erng()*3);continue;}
    const s=.8+erng()*1.1,c=de(z<-262?[0x8aa83c,0xa8b044,0x6c9a3a]:[0x5fa83c,0x74b844,0x4e963a]);chicoS.pon(G.mata,x,y+s*.36,z,s*1.4,s,s*1.3,c);chicoS.pon(G.mata,x+s*.6,y+s*.24,z+s*.3,s*.9,s*.7,s*.9,c);if(erng()<.45){const f=de(FLOR);for(let j=0;j<5;j++)chico.pon(G.bola,x+(erng()-.5)*s,y+s*(.68+erng()*.16),z+(erng()-.5)*s,.2,.2,.2,f);}}
  // piedras y juncos en la orilla del Mapocho
  for(let k=0;k<(LOW?150:260);k++){const x=-330+erng()*680,lado=erng()<.5,z=lado?RIVER.z0+3+erng()*7:RIVER.z1-3-erng()*7;if(x>BRIDGE.x0-3&&x<BRIDGE.x1+3)continue;const s=.7+erng()*2.2;chico.pon(G.bola,x,-1,z,s*1.3,s*.8,s,de([0xc8c0b0,0xa8a296,0xd8cfbe]),erng()*3);}
})();

/* carretelas de fruta en La Cañada */
for(const [x,c] of [[-215,0xc84a3a],[-172,0x3a7ac8],[-28,0x48a05a],[14,0xe0a030],[95,0xc84a3a],[140,0x8a5ac0]]){cosaEn('carretela',x,231.5,Math.PI/2,c);cosaEn('cajon',x+3.2,232,0);cosaEn('sacos',x-3.4,232,0);}

/* ---------- Valparaíso: carga del puerto y flores en las casas ---------- */
for(const h of VHOUSES){const fx=-Math.sin(h.ry),fz=-Math.cos(h.ry),P=(a,b)=>[h.x+Math.cos(h.ry)*a+fx*(h.d/2+b),h.z-Math.sin(h.ry)*a+fz*(h.d/2+b)];const q=erng();let p=P(-h.w*.36,.7);
  if(h.z<48){if(q<.75)cosaEn(de(['barril','cajon','sacos','tinaja','barril']),p[0],p[1],h.ry);if(erng()<.5){p=P(h.w*.38,.6);cosaEn('barril',p[0],p[1]);}}else if(q<.5)cosaEn('maceta',p[0],p[1]);}
for(const [lx,z,ry,c] of [[-62,-22,.4,0xc84a3a],[-5,-20,1.2,0x3a7ac8],[80,-12,-.5,0x48a05a],[-140,-20,.9,0xe0a030],[105,-22,.2,0x8a5ac0]])cosaEn('carretela',VX+lx,z,ry,c);
for(let k=0;k<26;k++){const lx=-190+erng()*330,z=shoreZ(lx)+9+erng()*10;if(Math.abs(VX+lx-MUELLE.x)<6||blockedValpo(VX+lx,z,1))continue;for(let j=0;j<3;j++)cosaEn(de(['barril','cajon','sacos']),VX+lx+j*1.3-1.3,z+(j%2)*.9,erng());}
/* ---------- Wallmapu: leña, cántaros y tejidos junto a las rukas ---------- */
for(const r of RUKAS){const R1=r.r*1.5+1.2;cosaEn('lena',r.x-1.5,r.z+R1+.6,erng());cosaEn('tinaja',r.x+r.r+1.4,r.z+2.4);if(erng()<.7)cosaEn('sacos',r.x+r.r+1.5,r.z-2.5);
  const x=r.x+r.r+3.5,z=r.z+R1;if(!libre(x,z,2.4)||blockedSur(x,z,1))continue;Lote.base=H(x,z);for(const s of [-1.7,1.7])chicoS.pon(G.tubo,x+s,0,z,.14,2.1,.14,0x7a5a3c);chico.pon(G.caja,x,1.95,z,3.6,.07,.07,0x7a5a3c);
  const F=[[0xc02c2c,0xf6ecd8],[0x23233f,0xe8c24a],[0x3a5a9a,0xf6ecd8]][RUKAS.indexOf(r)%3];for(const s of [-.85,.85]){chicoS.pon(G.caja,x+s,.7,z,1.4,1.3,.06,F[0]);for(const y of [.85,1.25,1.65])chico.pon(G.caja,x+s,y,z,1.42,.1,.09,F[1]);}Lote.base=0;for(const s of [-1.7,0,1.7])eAdd(x+s,z,.3);}

/* ---------- Árboles: cada especie con su silueta ---------- */
function especie(partes,tronco,base=.55){const P=[],N=[],C=[],v=new THREE.Vector3(),c=new THREE.Color();
  const mete=(g,col,centro,a)=>{const q=g.index?g.toNonIndexed():g,p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);P.push(v.x,v.y,v.z);let s=1;if(centro){s=clamp(lerp(a[2],a[3],(v.y-a[0])/(a[1]-a[0])),.4,1.4);v.sub(centro).normalize();N.push(v.x,v.y,v.z);}else N.push(n.getX(i),n.getY(i),n.getZ(i));c.set(col);C.push(c.r*s,c.g*s,c.b*s);}};
  mete(new THREE.CylinderGeometry(tronco[0]*.6,tronco[0],tronco[1],6).translate(0,tronco[1]/2,0),tronco[2]);
  let y0=1e9,y1=-1e9,cy=0;for(const q of partes){y0=Math.min(y0,q[1]-q[4]);y1=Math.max(y1,q[1]+q[4]);cy+=q[1]/partes.length;}
  for(const [x,y,z,rx,ry,rz,col,suelta] of partes){const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+.3*(vnoise(v.x*2.1+x*3+9,v.y*2.1+v.z*1.9+z*3+9)-.5);p.setXYZ(i,v.x*n*rx+x,v.y*n*ry+y,v.z*n*rz+z);}
    mete(g,col,suelta?new THREE.Vector3(0,y,0):new THREE.Vector3(x*.45,lerp(y,cy,.4)-.3,z*.45),[y0,y1,base,1.22]);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;}
const ESP={
  naranjo:especie([[0,3.3,0,2,1.8,2,0x4f9c38],[1.2,2.8,.5,1.3,1.1,1.3,0x5fae40],[-1,2.9,-.8,1.4,1.2,1.4,0x458c34]],[.24,2.3,0x7a5638]),
  alamo:especie([[0,4.4,0,1.35,3,1.35,0x5c9a34],[.15,8.4,.1,1.35,3.8,1.35,0x74b23e],[0,12.6,0,.85,3.2,.85,0x90c84c]],[.3,3,0x8a7a62]),
  alamo_oro:especie([[0,4.4,0,1.35,3,1.35,0xffc94a],[.15,8.4,.1,1.35,3.8,1.35,0xecb62e],[0,12.6,0,.85,3.2,.85,0xf8d450]],[.3,3,0x8a7a62],.84),
  sauce:especie([[0,5.6,0,2.8,1.7,2.8,0x8cc048],[1.5,5.1,.9,1.8,1.3,1.8,0x9ccc54],[-1.4,5.2,-.8,1.8,1.3,1.8,0x82b444],...[0,1,2,3,4,5,6,7].map(k=>[Math.cos(k*.785)*(2.7+k%2*.5),3.5-k%3*.3,Math.sin(k*.785)*(2.7+k%2*.5),.62,2.1,.62,k%2?0xa4d25c:0x90c44c,1])],[.42,4.6,0x7a644a]),
  quillay:especie([[0,5.6,0,2.4,2,2.4,0x3f8038],[2,4.6,.6,1.8,1.4,1.8,0x4a9040],[-1.7,4.9,1.1,1.8,1.5,1.8,0x468a3c],[-.4,4.5,-2,1.9,1.4,1.8,0x387634]],[.42,4.2,0x6a4e38]),
  espino:especie([[0,3.3,0,2.5,.85,2.5,0xc8b43a],[1.7,2.9,.8,1.5,.7,1.5,0xf0c832],[-1.6,3,-.9,1.7,.7,1.6,0xdcc036],[.2,3.8,-.6,1.4,.6,1.4,0xffdc4a]],[.22,2.9,0x5a4434]),
  araucaria:especie([[0,12.6,0,4,.8,4,0x4c8a3c],[.3,13.6,0,2.6,.8,2.6,0x5c9c44],[-.2,11.2,.2,2.8,.55,2.8,0x3c7434]],[.45,13,0x7a5e48]),
  coigue:especie([[0,7.4,0,3.6,2.6,3.6,0x3a7c38],[1.5,5.5,-.8,2.7,2,2.7,0x2f6c32],[-1.2,9.6,.6,2.4,2,2.4,0x52983e]],[.5,7,0x64503e]),
  canelo:especie([[0,3.2,0,1.8,1.8,1.8,0x6cae44],[.1,5.2,0,1.3,1.9,1.3,0x8ac850]],[.26,3,0x7a6650]),
  maqui:especie([[0,1.5,0,1.5,1.1,1.5,0x4a9238],[.7,1.2,.5,.9,.8,.9,0x60a844]],[.16,1.2,0x64503e]),
  palma:palmaGeo()};
function palmaGeo(){const P=[],N=[],C=[],c=new THREE.Color(),mete=(g,col,arriba)=>{const q=g.toNonIndexed(),p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));if(arriba)N.push(0,1,0);else N.push(n.getX(i),n.getY(i),n.getZ(i));c.set(col);const s=arriba?clamp(.7+(p.getY(i)-6.6)*.16,.6,1.2):1;C.push(c.r*s,c.g*s,c.b*s);}};
  mete(new THREE.CylinderGeometry(.38,.66,8.6,8).translate(0,4.3,0),0xa89478);mete(new THREE.SphereGeometry(.55,7,5).translate(0,8.6,0),0x8a6a40);
  for(let k=0;k<18;k++){const a=k*2.399,cae=k<7?.15:k<13?-.2:-.65;let x=0,y=8.8,inc=.95+cae;for(let j=0;j<3;j++){const L=1.25,x1=x+Math.cos(inc)*L,y1=y+Math.sin(inc)*L,g=new THREE.BoxGeometry(L*1.08,.05,[.7,.95,.5][j]).rotateZ(inc).translate((x+x1)/2,(y+y1)/2,0).rotateY(a);mete(g,k%2?0x6cb044:0x5a9c3c,true);x=x1;y=y1;inc-=.62;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;}
const hojaMat=new THREE.MeshLambertMaterial({vertexColors:true});
hojaMat.onBeforeCompile=s=>{s.uniforms.t=WIND;s.vertexShader='uniform float t;varying vec3 vHo,vNo;varying float vCo;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);transformed.xz+=vec2(sin(t*1.1+wp.x*.2+position.y*.5),cos(t*.9+wp.z*.2+position.x*.6))*.035*max(position.y-1.5,0.)*.5;vHo=position;vNo=normal;vCo=step(color.r,color.g*1.35);`);
  motas(s);};
function planta(lista,zona,celda){const M2=new Map(),o=new THREE.Object3D(),c=new THREE.Color();for(const t of lista){const k=t.esp+','+Math.floor(t.x/celda)+','+Math.floor(t.z/celda);if(!M2.has(k))M2.set(k,[]);M2.get(k).push(t);}
  for(const [k,L] of M2){const im=new THREE.InstancedMesh(ESP[k.split(',')[0]],hojaMat,L.length);L.forEach((t,i)=>{const s=t.s*(t.kind==='naranjo'?1:.92+erng()*.2);o.position.set(t.x,H(t.x,t.z)-.15,t.z);o.rotation.set(0,erng()*6.28,0);o.scale.set(s,s*(.9+erng()*.25),s);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHSL(.18+erng()*.1,.25,.86+erng()*.1));});
    im.computeBoundingSphere();im.castShadow=im.receiveShadow=true;scene.add(im);ZOBJ[zona].push(im);if(zona!=='stgo')im.visible=false;}}
for(const t of TREES){const q=erng(),campo=t.kind==='quillay'&&Math.hypot(t.x-HILL.x,t.z-HILL.z)>HILL.r;t.esp=campo&&q<.4?'espino':campo&&q<.5?'palma':t.kind;}
/* espinos y quillayes en la ladera del cerro del norte, que se ve desde toda la ciudad (fuera del mapa jugable, sin choques) */
const LADERA=[];for(let k=0;k<2000&&LADERA.length<(LOW?55:240);k++){const x=-60+erng()*400,z=-376-erng()*200,y=baseH(x,z);if(y<8||erng()>.35+.5*vnoise(x*.03,z*.03))continue;LADERA.push({x,z,s:.8+erng()*.7,esp:erng()<.6?'espino':'quillay'});}
planta(TREES.concat(LADERA),'stgo',170);
planta(STREES.map(t=>({...t,esp:t.kind})),'sur',170);
planta(TTREES,'talca',170);

/* ---------- Pasto: matas bajas, con el color de cada lugar ---------- */
const mataGeo=(()=>{const p=[],c=[],n=LOW?6:10;for(let k=0;k<n;k++){const a=k*2.4+.3,r=.03+.2*((k*.618)%1),x=Math.cos(a)*r,z=Math.sin(a)*r,w=.034,dx=-Math.sin(a+.5)*w,dz=Math.cos(a+.5)*w,al=.27+(k%3)*.1,inc=.09+.11*(k%2),mx=x+Math.cos(a)*inc*.35,mz=z+Math.sin(a)*inc*.35;
    /* cada hoja: base ancha, cintura y punta */
    const P=[[x-dx,0,z-dz,.72],[x+dx,0,z+dz,.72],[mx-dx*.8,al*.55,mz-dz*.8,1],[mx+dx*.8,al*.55,mz+dz*.8,1],[x+Math.cos(a)*inc,al,z+Math.sin(a)*inc,1.3]];for(const i of [0,1,2,1,3,2,2,3,4]){p.push(P[i][0],P[i][1],P[i][2]);c.push(P[i][3],P[i][3],P[i][3]);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));return g;})();
const pastoMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
pastoMat.onBeforeCompile=s=>{s.uniforms.t=WIND;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);float sw=sin(t*1.8+wp.x*.15+wp.z*.1)*.5+sin(t*3.1+wp.x*.4)*.2;transformed.x+=sw*position.y*.35;transformed.z+=sw*position.y*.18;`);
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>',LUZ_HOJA);};
/* sitios: función que da un punto al azar con su color, alto y ancho (o null) */
function siembra(N,zona,punto){const M3=new Map(),c=new THREE.Color(),o=new THREE.Object3D();let k=0;for(let i=0;i<N*5&&k<N;i++){const q=punto();if(!q)continue;k++;const key=Math.floor(q.x/50)+','+Math.floor(q.z/50);if(!M3.has(key))M3.set(key,[]);M3.get(key).push(q);}
  for(const L of M3.values()){const im=new THREE.InstancedMesh(mataGeo,pastoMat,L.length);L.forEach((q,i)=>{o.position.set(q.x,H(q.x,q.z)-.03,q.z);o.rotation.set(0,erng()*6.28,0);o.scale.set(q.s,q.s*q.a,q.s);if(enRoca(q.x,q.z)&&Math.abs(H(q.x+.6,q.z)-H(q.x-.6,q.z))+Math.abs(H(q.x,q.z+.6)-H(q.x,q.z-.6))>1.4)o.scale.setScalar(0);/* nada de pasto en la pared */o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(q.c).offsetHSL((erng()-.5)*.03,0,(erng()-.5)*.08));});
    im.computeBoundingSphere();im.receiveShadow=true;im.userData.grass=L.length;scene.add(im);LOTES.push({m:im,x:im.boundingSphere.center.x,z:im.boundingSphere.center.z,lejos:LOW?58:95,zona});}}
siembra(LOW?20000:80000,'stgo',()=>{const r=erng();let x,z;if(r<.2){x=HILL.x+(erng()-.5)*132;z=HILL.z+(erng()-.5)*132;}else if(r<.4){x=-250+erng()*450;z=erng()<.5?205+erng()*7:237.5+erng()*7;}else if(r<.62){const t=de(TRIGO);x=lerp(t[0],t[2],erng());z=lerp(t[1],t[3],erng());}else if(r<.78){x=-320+erng()*680;z=RIVER.z0-6-erng()*100;}else{x=-320+erng()*680;z=-370+erng()*700;}
  if(x>-242&&x<192&&z>-220&&z<CANADA.z0)return null;if(z>RIVER.z0-5&&z<RIVER.z1+3)return null;if(z>213&&z<236.5&&x<195&&x>-255)return null;const y=H(x,z);if(y<-.3)return null;
  if(!enTrigo(x,z)&&erng()>.25+1.3*vnoise(x*.09,z*.09))return null;
  if(enTrigo(x,z))return{x,z,c:erng()<.02?0xf04a3a:de([0xf0c850,0xe8b840,0xf8d868]),s:1.15+erng()*.4,a:1.7+erng()*.4};
  if(erng()<.05)return{x,z,c:de([0xffd23c,0xffffff,0xff8a3a,0xc080f0]),s:.9,a:1.1};
  const seco=z<RIVER.z0-6?clamp((y-2)/18,0,1):0;return{x,z,c:erng()<seco*.85?de([0xd8c060,0xc8b050]):de([0x86c040,0x78b43a,0x98cc4c]),s:.6+erng()*.5,a:.8+erng()*.5};});
siembra(LOW?16000:60000,'sur',()=>{const x=-300+erng()*560,z=SZ-200+erng()*440,y=surH(x,z);if(y<-.25||y>24)return null;if(Math.hypot(x-LOF.x,z-LOF.z)<50&&erng()<.6||erng()>.2+1.3*vnoise(x*.09,z*.09))return null;if(Math.abs(x-PALIN.x)<PALIN.w/2&&Math.abs(z-PALIN.z)<PALIN.d/2)return null;
  if(erng()<.06)return{x,z,c:de([0xffd23c,0xffffff,0xffb0c8,0xc0a0f0]),s:.9,a:1.1};return{x,z,c:de([0x6aa840,0x7cb448,0x5c9a3c,0x8cba50]),s:.75+erng()*.5,a:.75+erng()*.5};});

siembra(LOW?9000:26000,'valpo',()=>{const lx=-300+erng()*600,z=40+erng()*200,x=VX+lx,y=valpoH(x,z);if(y<2.5||y>58)return null;if(Math.hypot(x-CASTILLO.x,z-CASTILLO.z)<13)return null;
  if(erng()<.1)return{x,z,c:de([0xffd23c,0xffffff,0xff5a8a,0xff8a3a]),s:1,a:1.1};return{x,z,c:de([0x7cc044,0x92cc4c,0x68b040]),s:.6+erng()*.5,a:.8+erng()*.5};});

siembra(LOW?11000:32000,'talca',()=>{const x=-205+erng()*490,lz=-282+erng()*400,z=TZ+lz;if(Math.abs(x)<112&&lz>-218&&lz<-42||Math.abs(x-caminoX(lz))<5||z>mauleZ(x)-34||x<claroX(lz)+12)return null;if(TVINAS.some(v=>x>v[0]-2&&x<v[2]+2&&lz>v[1]-2&&lz<v[3]+2)||enRisco(x,z)>.1)return null;
  const t=TTRIGO.some(v=>x>v[0]&&x<v[2]&&lz>v[1]&&lz<v[3]);if(!t&&erng()>.2+1.3*vnoise(x*.09,z*.09))return null;return t?{x,z,c:de([0xf0c850,0xe8b840]),s:1.1+erng()*.4,a:1.5}:{x,z,c:erng()<.05?de([0xff8a3a,0xffffff]):de([0xd8b048,0xc89a3c,0xb8a848,0xa0a040]),s:.6+erng()*.5,a:.8+erng()*.6};});

/* ---------- Palomas en la Plaza y gallinas en el barrio sur ----------
   Caminan, picotean y miran; si te acercas, la bandada vuela en círculo y se posa en otro lado.
   Cada ave son varias piezas (cuerpo, cabeza, alas y patas) y cada pieza se dibuja de una vez para todas. */
const AVES=[];
(function aves(){const grupos=[[-12,-14,14,0],[13,-2,8,0],[-90,120,6,1],[60,168,7,1],[-60,-306,7,1],[-30,-190,8,0]];
  const junta=(...L)=>{const P=[],N=[],C=[];for(const [g,col] of L){const q=g.index?g.toNonIndexed():g,p=q.attributes.position,c=new THREE.Color();P.push(...p.array);N.push(...q.attributes.normal.array);for(let i=0;i<p.count;i++){c.set(typeof col==='function'?col(p.getX(i),p.getY(i),p.getZ(i)):col);C.push(c.r,c.g,c.b);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;};
  const bola=(r,sx,sy,sz,x,y,z,a=10,b=7)=>new THREE.SphereGeometry(r,a,b).scale(sx,sy,sz).translate(x,y,z);
  /* cuerpo con forma de gota: pecho lleno y cola fina */
  const gota=(an,al,la,y,sube)=>{const g=new THREE.SphereGeometry(1,12,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),k=z<0?1+z*.55:1;p.setXYZ(i,p.getX(i)*an*k,y+p.getY(i)*al*k+(z<0?-z*sube:0),z*la);}g.computeVertexNormals();return g;};
  const cola=(an,la,x,y,z,rx)=>{const g=new THREE.BoxGeometry(an,.022,la,1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>0)p.setX(i,p.getX(i)*.5);g.rotateX(rx);g.translate(x,y,z);g.computeVertexNormals();return g;};
  const pico=(r,l,y,z)=>new THREE.ConeGeometry(r,l,5).rotateX(Math.PI/2+.15).translate(0,y,z),ojos=(x,y,z,r)=>[[bola(r,1,1,1,x,y,z,6,4),0x1c1c22],[bola(r,1,1,1,-x,y,z,6,4),0x1c1c22]];
  const G={cuerpoP:junta([gota(.115,.12,.21,.215,.02),(x,y,z)=>z>.09?0xa9a2c4:0xffffff],[cola(.13,.2,0,.235,-.25,.06),(x,y,z)=>z<-.31?0x5c6478:0xe2e4ec]),
    cabezaP:junta([bola(1,.062,.1,.062,0,.045,.015),(x,y)=>y<.03?0x8f7cc0:0x5fa08c],[bola(.062,.95,1,1.05,0,.125,.045),0xc4c8dc],[pico(.018,.07,.115,.125),0x4a4450],[bola(.016,1.1,.7,1,0,.135,.098,6,4),0xffffff],...ojos(.054,.137,.062,.013)),
    cuerpoG:junta([gota(.16,.16,.22,.27,.07),0xffffff],[cola(.05,.22,0,.42,-.21,.95),0xb8b0a8],[cola(.05,.18,.03,.4,-.23,.7),0xd8d0c8]),
    cabezaG:junta([bola(1,.07,.13,.075,0,.05,.02),0xffffff],[bola(.068,.95,1,1.05,0,.16,.05),0xffffff],[pico(.024,.08,.15,.145),0xf0a030],[bola(.03,.45,1.1,1.5,0,.235,.05,6,5),0xe03a34],[bola(.022,.6,1.3,.7,0,.095,.105,6,5),0xe03a34],...ojos(.06,.17,.07,.013)),
    pata:junta([new THREE.CylinderGeometry(.011,.011,.12,5).translate(0,-.055,0),0xffffff],[new THREE.BoxGeometry(.045,.012,.085).translate(0,-.112,.018),0xffffff])};
  /* ala: sale del hombro, se afina hacia la punta y lleva dos franjas oscuras */
  const ala=s=>{const P=[],C=[],L=[[0,.06,-.13],[.16,.07,-.15],[.31,.035,-.15],[.45,-.06,-.13]],c=new THREE.Color(),v=(x,z,col)=>{P.push(x*s,.012*Math.sin(x*6),z);c.set(col);C.push(c.r,c.g,c.b);};
    for(let i=0;i<3;i++){const [x0,a0,b0]=L[i],[x1,a1,b1]=L[i+1];for(let k=0;k<3;k++){const z=(a,b,t)=>a+(b-a)*t,t0=[0,.5,.72][k],t1=[.5,.72,1][k],col=i===2?0x6a7288:k===1?0x565e76:0xf2f3f8;const q=[[x0,z(a0,b0,t0)],[x1,z(a1,b1,t0)],[x1,z(a1,b1,t1)],[x0,z(a0,b0,t1)]];for(const j of s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])v(q[j][0],q[j][1],col);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g;};
  G.alaL=ala(1);G.alaR=ala(-1);
  grupos.forEach(([gx,gz,n,gallina],gr)=>{for(let i=0;i<n;i++){let x,z,q=0;do{x=gx+(erng()-.5)*7;z=gz+(erng()-.5)*7;}while(blocked(x,z,.3)&&++q<20);if(blocked(x,z,.3))continue;
    AVES.push({x,z,hx:x,hz:z,gx,gz,gr,y:0,r:erng()*6.28,rr:0,t:erng()*3,m:'pie',gallina,paso:erng()*6,vel:0,ab:0,al:erng()*6,pk:0,cab:0,lad:0,inc:0,e:gallina?1.35:1.1+erng()*.15,sem:erng()*9});}});
  for(const a of AVES)a.rr=a.r;
  const alaMat=Lote.mat.clone();alaMat.side=THREE.DoubleSide;const nP=AVES.filter(a=>!a.gallina).length,nG=AVES.length-nP,c=new THREE.Color();let iP=0,iG=0;
  const M=AVES.M={};for(const [k,n] of [['cuerpoP',nP],['cabezaP',nP],['cuerpoG',nG],['cabezaG',nG],['alaL',AVES.length],['alaR',AVES.length],['pata',AVES.length*2]]){const im=M[k]=new THREE.InstancedMesh(G[k],/^ala/.test(k)?alaMat:Lote.mat,n);im.frustumCulled=false;im.castShadow=false;scene.add(im);ZOBJ.stgo.push(im);}
  AVES.forEach((a,i)=>{const col=a.gallina?de([0xffffff,0xc8703a,0x9a5a34]):de([0xaab6cc,0x8e9cb8,0xeef0f6,0xb8a89c]);a.j=a.gallina?iG++:iP++;c.set(col);M[a.gallina?'cuerpoG':'cuerpoP'].setColorAt(a.j,c);M[a.gallina?'cabezaG':'cabezaP'].setColorAt(a.j,a.gallina?c:c.lerp(new THREE.Color(0xffffff),.3));c.set(col);M.alaL.setColorAt(i,c);M.alaR.setColorAt(i,c);c.set(a.gallina?0xf0b040:0xe07a6a);M.pata.setColorAt(i*2,c);M.pata.setColorAt(i*2+1,c);});
})();
const av_b=new THREE.Matrix4(),av_l=new THREE.Matrix4(),av_o=new THREE.Object3D(),av_p=new THREE.Vector3(),av_s=new THREE.Vector3(),av_q=new THREE.Quaternion(),av_e=new THREE.Euler(),av_v=new THREE.Vector3();
/* ala recogida contra el costado: apunta hacia atrás y queda de canto */
const AV_REC=[1,-1].map(s=>{const x=new THREE.Vector3(-.16,s*-.04,-s).normalize(),y=new THREE.Vector3(s*.12,-1,0).cross(x).normalize(),z=x.clone().cross(y);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));});
const avGira=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
/* la bandada comparte la vuelta: se aleja de ti, rodea y baja en un lugar libre lejos de ti */
function aveVuela(a,px,pz){const V=AVES.vuelta||(AVES.vuelta={});let g=V[a.gr];if(!g||T-g.t>4)g=V[a.gr]={t:T,a0:Math.atan2(a.gx-px,a.gz-pz),s:rnd()<.5?1:-1};
  let lx=a.hx,lz=a.hz;for(let i=0;i<14;i++){const x=a.gx+(rnd()-.5)*13,z=a.gz+(rnd()-.5)*13;if(blocked(x,z,.35)||Math.hypot(x-px,z-pz)<5)continue;lx=x;lz=z;break;}
  const y0=H(a.x,a.z),j=()=>(rnd()-.5)*3,h=(rnd()-.5)*1.6,pt=(an,R,y)=>{const w=g.a0+g.s*an;return new THREE.Vector3(a.gx+Math.sin(w)*R+j(),y0+y+h,a.gz+Math.cos(w)*R+j());};
  const ida=Math.atan2(a.x-px,a.z-pz),fin=pt(4.1,11,7),d=Math.hypot(fin.x-lx,fin.z-lz)||1,ly=H(lx,lz);
  a.c=new THREE.CatmullRomCurve3([new THREE.Vector3(a.x,y0,a.z),new THREE.Vector3(a.x+Math.sin(ida)*3.2,y0+3,a.z+Math.cos(ida)*3.2),pt(.5,11,8.5),pt(1.8,14,10),pt(3,13.5,9.5),fin,new THREE.Vector3(lx+(fin.x-lx)/d*3.4,ly+1.7,lz+(fin.z-lz)/d*3.4),new THREE.Vector3(lx,ly,lz)],false,'centripetal');a.c.arcLengthDivisions=80;
  a.L=a.c.getLength();a.s=0;a.m='vuela';a.susto=0;}
function aveTick(a,dt,px,pz){const d=Math.hypot(a.x-px,a.z-pz);let quiere=0,vel=0,sube=0;
  if(a.m!=='vuela'&&a.m!=='corre'){
    if(d<(a.gallina?2.6:3.6)&&!a.susto){a.susto=.01;if(!a.gallina)for(const b of AVES)if(b.gr===a.gr&&!b.susto&&b.m!=='vuela'&&Math.hypot(b.x-a.x,b.z-a.z)<6)b.susto=.08+rnd()*.6;}
    if(a.susto){a.susto-=dt;if(a.susto<=0){a.susto=0;if(a.gallina){a.m='corre';a.t=1.1+rnd()*.7;a.rr=Math.atan2(a.x-px,a.z-pz)+(rnd()-.5)*.9;}else aveVuela(a,px,pz);}}}
  if(a.m==='vuela'){const u=a.s/a.L,v=lerp(2.2,9,suav(0,.16,u))*lerp(.2,1,1-suav(.8,1,u));a.s=Math.min(a.L,a.s+v*dt);const k=a.s/a.L;a.c.getPointAt(k,av_p);const dx=av_p.x-a.x,dz=av_p.z-a.z,r0=a.r;a.x=av_p.x;a.z=av_p.z;a.y=av_p.y-H(a.x,a.z);
    if(dx*dx+dz*dz>1e-7)a.r=avGira(a.r,Math.atan2(dx,dz),Math.min(1,dt*7));const giro=Math.atan2(Math.sin(a.r-r0),Math.cos(a.r-r0))/Math.max(dt,.001);a.lad=lerp(a.lad,clamp(-giro*.45,-.75,.75),Math.min(1,dt*5));
    const frena=suav(.84,.97,k),sale=1-suav(.05,.22,k);sube=-.55*sale-.75*frena+.08;quiere=1;
    /* aletea fuerte al salir y al posarse; en el aire alterna aleteo y planeo */
    const planea=suav(.35,.8,Math.sin(T*1.3+a.sem))*(1-frena)*(1-sale);a.al+=dt*lerp(46,31,Math.min(1,1-Math.max(sale,frena)));a.fu=lerp(a.fu||0,lerp(lerp(.75,1.05,Math.max(sale,frena)),.06,planea),Math.min(1,dt*7));a.pat=lerp(1,0,suav(.86,.95,k));
    if(k>=1){a.m='pie';a.y=0;a.t=.8+rnd();a.rr=a.r;a.hx=a.x;a.hz=a.z;a.pat=0;}}
  else if(a.m==='corre'){a.t-=dt;vel=3.1;quiere=.32;a.al+=dt*34;a.fu=.45;if(a.t<0){a.m='pie';a.t=.6+rnd();}}
  else{a.t-=dt;
    if(a.m==='anda'){vel=a.gallina?.6:.5;const ex=a.tx-a.x,ez=a.tz-a.z;a.rr=Math.atan2(ex,ez);if(ex*ex+ez*ez<.03)a.t=0;}
    if(a.t<0){const q=rnd();a.pk=0;if(q<.42){a.m='pica';a.t=(2+(rnd()*3|0))*.46;a.pk=a.t;}else if(q<.8){a.m='pie';for(let i=0;i<6;i++){const x=a.hx+(rnd()-.5)*4,z=a.hz+(rnd()-.5)*4;if(!blocked(x,z,.3)){a.tx=x;a.tz=z;a.m='anda';a.t=4;break;}}if(a.m==='pie')a.t=1;}else{a.m='pie';a.t=.6+rnd()*1.8;a.mira=(rnd()-.5)*1.5;}}}
  /* en el suelo: gira y acelera de a poco, sin pasar por las paredes */
  if(a.m!=='vuela'){a.vel=lerp(a.vel,vel,Math.min(1,dt*8));a.r=avGira(a.r,a.rr,Math.min(1,dt*(a.m==='corre'?9:4.5)));a.lad=lerp(a.lad,0,Math.min(1,dt*8));
    if(a.vel>.02){const nx=a.x+Math.sin(a.r)*a.vel*dt,nz=a.z+Math.cos(a.r)*a.vel*dt;if(!blocked(nx,nz,.25)){a.x=nx;a.z=nz;}else{a.rr=a.r+1.6;if(a.m==='anda')a.t=0;}a.paso+=a.vel*dt*(a.gallina?13:19);}a.y=a.m==='corre'?Math.abs(Math.sin(a.paso*.5))*.05:0;}
  a.ab=lerp(a.ab,quiere,Math.min(1,dt*(quiere?11:6)));a.inc=lerp(a.inc,sube,Math.min(1,dt*6));}
function aveDibuja(a,i,dt){const M=AVES.M,vuela=a.m==='vuela',anda=Math.min(1,a.vel*3),s=a.gallina;
  const pic=a.m==='pica'?Math.pow(Math.sin(Math.PI*((a.pk-a.t)%.46)/.46),2):0;a.pic=lerp(a.pic||0,pic,Math.min(1,dt*22));
  /* bajo el picoteo el cuerpo se inclina; al andar se mece con cada paso */
  av_o.position.set(a.x,H(a.x,a.z)+a.y+(vuela?Math.sin(a.al)*-.03*a.fu:Math.abs(Math.sin(a.paso))*.012*anda),a.z);av_o.rotation.set(a.inc+a.pic*.5,a.r,a.lad+Math.sin(a.paso)*.05*anda,'YXZ');av_o.scale.setScalar(a.e);av_o.updateMatrix();av_b.copy(av_o.matrix);
  M[s?'cuerpoG':'cuerpoP'].setMatrixAt(a.j,av_b);
  /* cabeza: queda fija en el aire mientras el cuerpo avanza y luego se adelanta de golpe */
  const f=(a.paso/Math.PI)%1,bob=(f<.62?lerp(1,-1,f/.62):lerp(-1,1,suav(.62,1,f)))*anda;a.cab=lerp(a.cab,a.m==='pie'?(a.mira||0):0,Math.min(1,dt*9));
  av_l.compose(av_p.set(0,s?.36:.27,(s?.13:.125)+bob*.03),av_q.setFromEuler(av_e.set(vuela?.75-a.inc:a.pic*1.25,a.cab,0,'YXZ')),av_s.set(1,1,1)).premultiply(av_b);M[s?'cabezaG':'cabezaP'].setMatrixAt(a.j,av_l);
  const k=a.ab,gol=(Math.sin(a.al)*.95+.18)*(a.fu||0);
  for(const [n,l] of [['alaL',1],['alaR',-1]]){av_q.setFromEuler(av_e.set(vuela?Math.cos(a.al)*-.22*a.fu:0,l*.12,l*gol,'YXZ'));av_q.slerp(AV_REC[l>0?0:1],1-k);const e=s?.9:1;av_l.compose(av_p.set(l*(s?.135:.088),s?.31:.25,s?.08:.085),av_q,av_s.set(lerp(s?.72:.74,1.05,k)*e,1,lerp(s?.95:.8,1,k)*e)).premultiply(av_b);M[n].setMatrixAt(i,av_l);}
  const pat=vuela?a.pat||0:0;for(const [n,l] of [[0,1],[1,-1]]){av_l.compose(av_p.set(l*.045,s?.135:.12,-.01),av_q.setFromEuler(av_e.set(pat*1.35-a.pic*.5+Math.sin(a.paso+(l>0?0:Math.PI))*.6*anda,0,0)),av_s.set(1,s?1.12:1,1)).premultiply(av_b);M.pata.setMatrixAt(i*2+n,av_l);}}
function avesTick(dt,px,pz){if(ZONE!=='stgo')return;let cerca=false;AVES.forEach((a,i)=>{const d=Math.hypot(a.x-px,a.z-pz);if(d<(LOW?60:95))cerca=true;if(d>70&&a.m!=='vuela'&&a.listo)return;a.listo=1;aveTick(a,dt,px,pz);aveDibuja(a,i,dt);});
  for(const k in AVES.M){const m=AVES.M[k];m.visible=cerca;if(cerca)m.instanceMatrix.needsUpdate=true;}}
cosasTalca();
for(const [x,y,z] of NARANJAS)chico.pon(G.bola,x,y-.17,z,.34,.34,.34,0xf5921e);
/* los lotes se cierran al final de b7_edificios.js, que les agrega rejas, molduras y tejas */

/* ---------- Luz y aire de cada lugar ---------- */
const V3=(r,g,b)=>new THREE.Color().setRGB(r,g,b);
const AIRE={
  centro:{sol:0xfff0d2,fs:2.9,cielo:0xd6e8ff,suelo:0xb09470,fh:1.45,niebla:0xcfe2f0,n0:150,n1:1900,alto:V3(.16,.46,.90),medio:V3(.44,.74,.98),hor:V3(.82,.92,.97)},
  rio:{sol:0xfff6e8,fs:2.7,cielo:0xc8ecff,suelo:0x90a080,fh:1.5,niebla:0xbfe2ea,n0:110,n1:1500,alto:V3(.10,.48,.82),medio:V3(.40,.78,.94),hor:V3(.78,.94,.95)},
  canada:{sol:0xffdca0,fs:3.1,cielo:0xffecd0,suelo:0xb08a50,fh:1.35,niebla:0xf6dfb8,n0:90,n1:1300,alto:V3(.26,.50,.84),medio:V3(.66,.78,.90),hor:V3(.99,.88,.70)},
  chimba:{sol:0xffe2ae,fs:3.05,cielo:0xf0f0d8,suelo:0xb09a50,fh:1.4,niebla:0xeee6c0,n0:120,n1:1500,alto:V3(.20,.50,.86),medio:V3(.56,.78,.92),hor:V3(.96,.92,.76)},
  cerro:{sol:0xfff4dc,fs:3,cielo:0xd0e6ff,suelo:0x98a468,fh:1.45,niebla:0xc8def2,n0:240,n1:3000,alto:V3(.12,.40,.88),medio:V3(.38,.68,.98),hor:V3(.80,.90,.98)},
  wallmapu:{sol:0xfff2cc,fs:2.75,cielo:0xd2ecec,suelo:0x7c8c58,fh:1.55,niebla:0xc2e0d4,n0:46,n1:720,alto:V3(.30,.52,.68),medio:V3(.56,.76,.80),hor:V3(.80,.91,.86)},
  talca:{sol:0xffe2b4,fs:2.9,cielo:0xe6ecff,suelo:0xa88c58,fh:1.4,niebla:0xeee0cc,n0:110,n1:1300,alto:V3(.24,.44,.78),medio:V3(.56,.74,.92),hor:V3(.97,.88,.74)},
  valpo:{sol:0xfff2d0,fs:3.1,cielo:0xc0ecff,suelo:0xc0a880,fh:1.5,niebla:0xbce8f6,n0:140,n1:1500,alto:V3(.04,.42,.90),medio:V3(.26,.74,.98),hor:V3(.76,.94,.99)}};
Object.assign(AIRE,{norte:AIRE.rio,sur:AIRE.canada,poniente:AIRE.centro,oriente:AIRE.cerro,chacras:AIRE.chimba});
for(const a of new Set(Object.values(AIRE)))for(const k of ['sol','cielo','suelo','niebla'])a[k]=new THREE.Color(a[k]);
let loteT=0,aireLugar='';
/* se llama en cada cuadro con la posición desde donde se mira */
function entornoTick(dt,x,z){const b=barrioDe(x,z),A=AIRE[b],zona=zoneOf(x,z),salto=aireLugar!==zona;aireLugar=zona;const k=salto?1:1-Math.exp(-dt*.9);
  sun.color.lerp(A.sol,k);sun.intensity=lerp(sun.intensity,A.fs,k);hemi.color.lerp(A.cielo,k);hemi.groundColor.lerp(A.suelo,k);hemi.intensity=lerp(hemi.intensity,A.fh,k);
  scene.fog.color.lerp(A.niebla,k);scene.fog.near=lerp(scene.fog.near,A.n0,k);scene.fog.far=lerp(scene.fog.far,A.n1,k);const u=sky.material.uniforms;u.cAlto.value.lerp(A.alto,k);u.cMedio.value.lerp(A.medio,k);u.cHor.value.lerp(A.hor,k);
  loteT-=dt;if(salto||loteT<=0){loteT=.25;for(const l of LOTES)l.m.visible=l.zona===zona&&Math.hypot(l.x-x,l.z-z)<l.lejos+(l.zona==='stgo'?20:10);}
  avesTick(dt,x,z);aireTick(dt,b);}
