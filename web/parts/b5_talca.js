/* =========================================================
   TALCA Y EL RÍO MAULE (otoño de 1813)
   La zona está en z < -1500: z = TZ + lz. El norte es -z.
   Al centro el pueblo, al poniente el río Claro, al oriente un cerro para trepar,
   y al sur las viñas, el camino real y el embarcadero del Maule.
   Las distancias están achicadas: en la realidad el Maule queda a unos 20 km de Talca.
   ========================================================= */
const _zt1=scene.children.length;
const TRND=(()=>{let s=1813;return()=>(s=(s*16807)%2147483647)/2147483647;})();   // azar propio
const TPLAZA={x:0,z:TZ-110}, TCERRO={x:205,z:TZ-30,r:62,h:36}, TBALSA={x:22,z:TZ+112}, TCAMPO={x:120,z:TZ+78}, TPOSTA={x:-95,z:TZ+18}, TASALTO={x:-140,z:TZ+82};
const TP=44,THB=17;                    // cuadra de 34 m, calles de 10 m
const mauleZ=lx=>TZ+152+9*Math.sin(lx*.015), claroX=lz=>-222+9*Math.sin(lz*.021);
/* el cerro: por el poniente, paredes de roca con descansos; por el oriente se sube caminando */
const enRisco=(x,z)=>{const dx=x-TCERRO.x,dz=z-TCERRO.z,d=Math.hypot(dx,dz);if(d>=TCERRO.r||d<5)return 0;return 1-suav(.8,1.12,Math.abs(Math.atan2(dz,-dx)));};
function cerroH(x,z){const dx=x-TCERRO.x,dz=z-TCERRO.z,d=Math.hypot(dx,dz)/TCERRO.r;if(d>=1)return 0;const t=1-d,h=TCERRO.h*Math.min(1,t*t*(3-2*t)*1.12)*(.9+.2*vnoise(x*.07,z*.07)),w=enRisco(x,z);if(!w)return h;
  const L=9,a=Math.atan2(dz,-dx),q=Math.max(0,h+((vnoise(a*18+40,7.7)-.5)*2.4+(vnoise(a*3.2+11,2.1)-.5)*7)*suav(0,6,h)*suav(9,24,d*TCERRO.r))/L,i=Math.floor(q),f=q-i;return lerp(h,L*(i+suav(.36,.45,f)*.88+f*.12),w);}
function talcaLlano(x,z){const lx=x,lz=z-TZ;const m=Math.abs(z-mauleZ(lx));if(m<30)return -2.3;
  const c=Math.abs(x-claroX(lz));if(c<9&&lz<150)return -2.3;
  let h=(fbm(x*.011+3,lz*.011)-.42)*11;
  const dp=Math.max(0,Math.max(Math.abs(lx)-112,-216-lz,lz+44));h*=clamp(dp/70,0,1);           // el pueblo es plano
  h=Math.max(h,-.3)*clamp((m-30)/26,0,1)*clamp((c-9)/16,0,1);
  if(lz>-60&&lz<125)h*=clamp((Math.abs(lx-caminoX(lz))-5)/22,0,1);                              // y el camino real también
  const loma=(v,a)=>Math.sin(clamp(v/82,0,1)*Math.PI)*a;                                         // lomas que cierran el valle y bajan por detrás
  h+=Math.max(loma(lx-264,30),loma(-lz-258,24),loma(-lx-250,26))*(.75+.5*vnoise(x*.02,z*.02))*suav(30,95,m)*suav(9,45,c);
  return h;}
const caminoX=lz=>lz<-44?0:22*suav(-30,96,lz)+7*Math.sin(clamp((lz+44)/150,0,1)*Math.PI*2);
const enMuelleT=(x,z)=>Math.abs(x-TBALSA.x)<3&&z>TBALSA.z-1&&z<TBALSA.z+18;
function talcaH(x,z){if(enMuelleT(x,z))return .55;return Math.max(talcaLlano(x,z),cerroH(x,z));}

/* ---------- Choques ---------- */
const TRECT=[],TGRID=new Map();
function tAdd(x,z,r){for(let i=Math.floor((x-r-1)/20);i<=Math.floor((x+r+1)/20);i++)for(let j=Math.floor((z-r-1)/20);j<=Math.floor((z+r+1)/20);j++){const k=i+','+j;if(!TGRID.has(k))TGRID.set(k,[]);TGRID.get(k).push([x,z,r]);}}
function talcaBorde(x,z,r){const lz=z-TZ;if(x>292||lz<-286)return true;if(enMuelleT(x,z))return Math.abs(x-TBALSA.x)>3-r||z>TBALSA.z+18-r;
  return z>mauleZ(x)-29-r||x<claroX(lz)+9+r;}
function blockedTalca(x,z,r){if(talcaBorde(x,z,r))return true;
  for(const q of TRECT)if(x>q[0]-r&&x<q[2]+r&&z>q[1]-r&&z<q[3]+r)return true;
  const c=TGRID.get(Math.floor(x/20)+','+Math.floor(z/20));if(c)for(const o of c)if(Math.hypot(x-o[0],z-o[1])<o[2]+r)return true;
  for(const o of CIRC)if(o[1]<-1500&&Math.hypot(x-o[0],z-o[1])<o[2]+r)return true;
  return false;}
/* para el jugador: las casas tienen altura (ver suelo() en e2_movimiento.js), así que aquí solo van las cosas chicas */
function choqueTalca(x,z,y,r){if(talcaBorde(x,z,r))return true;const c1=(c,a)=>Math.hypot(x-c[0],z-c[1])<c[2]+r&&y<talcaH(c[0],c[1])+a;
  for(const c of CIRC)if(c[1]<-1500&&c1(c,2.9))return true;
  const e=TGRID.get(Math.floor(x/20)+','+Math.floor(z/20));if(e)for(const c of e)if(c1(c,c[2]<.8?1.3:2.4))return true;return false;}
function placeTalca(x,z){const lz=z-TZ;
  if(Math.hypot(x-TCERRO.x,z-TCERRO.z)<TCERRO.r)return 'Cerro de la señal';
  if(Math.abs(x)<THB+5&&Math.abs(z-TPLAZA.z)<THB+5)return 'Plaza de Talca';
  if(Math.hypot(x-TCAMPO.x,z-TCAMPO.z)<34)return 'Campamento patriota';
  if(lz>92&&Math.abs(x-TBALSA.x)<30)return 'Balseadero del Maule';
  if(lz>96)return 'Orilla del río Maule';
  if(x<claroX(lz)+24)return 'Río Claro';
  if(Math.hypot(x-TPOSTA.x,z-TPOSTA.z)<26)return 'Posta de los arrieros';
  if(Math.abs(x)<112&&lz>-216&&lz<-44)return 'Talca';
  return lz>-44?'Viñas del Maule':'Campos de Talca';}

/* ---------- Suelo pintado ---------- */
const TG=720,TGC={x:35,z:TZ-60},TTX=LOW?1024:1536;
const talcaCanvas=document.createElement('canvas');talcaCanvas.width=talcaCanvas.height=TTX;
/* viñas y trigales: [x0,lz0,x1,lz1] */
const TVINAS=[[-70,-26,-12,34],[42,-30,120,22],[-190,-30,-128,26]],TTRIGO=[[-60,52,2,98],[-205,-190,-135,-120],[130,-200,210,-125]];
(function(){const g=talcaCanvas.getContext('2d'),s=TTX/TG,X=x=>(x-TGC.x+TG/2)*s,Z=z=>(z-TGC.z+TG/2)*s,im=g.createImageData(TTX,TTX),d=im.data;
  for(let py=0;py<TTX;py++)for(let px=0;px<TTX;px++){const x=px/s-TG/2+TGC.x,z=py/s-TG/2+TGC.z,n=fbm(x*.02,z*.02),m=vnoise(x*.16,z*.16);
    let r=152+n*58+m*14,q=148+n*40+m*12,b=72+n*24;                                                // pasto dorado de otoño
    const w=vnoise(x*.012+9,z*.012);if(w>.46){const k=clamp((w-.46)*4,0,.9);r=lerp(r,128,k);q=lerp(q,150,k);b=lerp(b,66,k);}
    const dm=Math.abs(z-mauleZ(x)),dc=Math.abs(x-claroX(z-TZ));if(dm<37||dc<14){r=196+m*24;q=186+m*20;b=162+m*18;}   // ripio de las orillas
    const i=(py*TTX+px)*4;d[i]=r;d[i+1]=q;d[i+2]=b;d[i+3]=255;}
  g.putImageData(im,0,0);
  for(const v of TVINAS){g.fillStyle='#a8794c';g.fillRect(X(v[0]-2),Z(TZ+v[1]-2),(v[2]-v[0]+4)*s,(v[3]-v[1]+4)*s);}
  for(const v of TTRIGO){g.fillStyle='#d8b45c';g.fillRect(X(v[0]),Z(TZ+v[1]),(v[2]-v[0])*s,(v[3]-v[1])*s);}
  const tierra='#c39a6c',borde='#a98458';g.lineCap=g.lineJoin='round';
  const via=(P,w)=>{for(const [c,e] of [[borde,1.6],[tierra,0]]){g.strokeStyle=c;g.lineWidth=(w+e)*s;g.beginPath();P.forEach(([x,z],k)=>k?g.lineTo(X(x),Z(z)):g.moveTo(X(x),Z(z)));g.stroke();}};
  const cam=[];for(let lz=-60;lz<=114;lz+=6)cam.push([caminoX(lz),TZ+lz]);via(cam,8);
  via([[0,TZ-210],[-4,TZ-250],[6,TZ-290]],8);via([[110,TZ-88],[150,TZ-74],[TCERRO.x-TCERRO.r-3,TZ-42]],5);via([[caminoX(43),TZ+43],[-40,TZ+42],[TPOSTA.x,TPOSTA.z+2],[TASALTO.x,TASALTO.z]],5);
  via([[caminoX(70),TZ+70],[70,TZ+74],[TCAMPO.x,TCAMPO.z]],5);via([[-110,TZ-88],[-160,TZ-84],[-206,TZ-80]],5);via([[TCERRO.x-50,TZ+30],[TCERRO.x+20,TZ+38],[TCERRO.x+62,TZ+4],[TCERRO.x+46,TZ-22]],4);
  g.fillStyle=tierra;g.fillRect(X(-110),Z(TZ-216),220*s,172*s);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=1;j++){if(!i&&!j)continue;g.fillStyle='#93905a';g.fillRect(X(i*TP-THB),Z(TPLAZA.z+j*TP-THB),2*THB*s,2*THB*s);}
  g.fillStyle='#d9ba8a';g.fillRect(X(-THB),Z(TPLAZA.z-THB),2*THB*s,2*THB*s);
  g.strokeStyle='#b8946a';g.lineWidth=2.4*s;for(const k of [-1,1]){g.beginPath();g.moveTo(X(-THB),Z(TPLAZA.z-k*THB));g.lineTo(X(THB),Z(TPLAZA.z+k*THB));g.stroke();}
  g.beginPath();g.arc(X(0),Z(TPLAZA.z),5*s,0,7);g.fillStyle='#b8946a';g.fill();
  for(let i=0;i<5000;i++){const x=TGC.x+(TRND()-.5)*TG,z=TGC.z+(TRND()-.5)*TG;if(Math.abs(x)<112&&z<TZ-42&&z>TZ-218)continue;g.fillStyle=['rgba(236,150,50,.5)','rgba(250,226,130,.6)','rgba(190,80,40,.4)'][i%3];g.fillRect(X(x),Z(z),2,2);}
})();
{const tex=new THREE.CanvasTexture(talcaCanvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const N=LOW?150:220,geo=new THREE.PlaneGeometry(TG,TG,N,N);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,talcaLlano(p.getX(i)+TGC.x,p.getZ(i)+TGC.z));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,withDetail(new THREE.MeshStandardMaterial({map:tex,roughness:.95}),190));m.position.set(TGC.x,0,TGC.z);m.receiveShadow=true;scene.add(m);
  const ag=(w,l,x,z)=>{const a=new THREE.Mesh(new THREE.PlaneGeometry(w,l),waterMat);a.rotation.x=-Math.PI/2;a.position.set(x,-.7,z);scene.add(a);};ag(TG+200,82,35,TZ+152);ag(40,420,-222,TZ-100);}
/* el cerro, con facetas de roca donde se trepa */
{const nr=LOW?70:110,na=LOW?110:180,v=[],c=[],ix=[],R=TCERRO.r+1,col=new THREE.Color();
  for(let i=0;i<=nr;i++)for(let k=0;k<=na;k++){const a=k/na*Math.PI*2+(i%2)*Math.PI/na,r=R*i/nr,x=TCERRO.x+Math.cos(a)*r,z=TCERRO.z+Math.sin(a)*r,h=cerroH(x,z),e=.7,j=k%na;
    const p=Math.hypot(cerroH(x+e,z)-cerroH(x-e,z),cerroH(x,z+e)-cerroH(x,z-e))/(2*e),roca=suav(1.05,1.8,p),n=vnoise(x*.5,z*.5+h*.35),q=roca*.35;
    v.push(x+(hash(i,j)-.5)*q,(h>.02?h:-.5),z+(hash(j,i)-.5)*q);
    col.setRGB(lerp(.60+n*.12,.58+n*.2,roca),lerp(.47+n*.1,.42+n*.15,roca),lerp(.12+n*.05,.32+n*.12,roca));c.push(col.r,col.g,col.b);
    if(i<nr&&k<na){const o=i*(na+1)+k;ix.push(o,o+1,o+na+1,o+1,o+na+2,o+na+1);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true,side:THREE.DoubleSide}));m.receiveShadow=m.castShadow=true;scene.add(m);}

/* ---------- Casas de adobe: se suman a HOUSES y se dibujan en b4_entorno.js con el estilo «talca» ---------- */
const TIGLESIA={x:0,z:TPLAZA.z-TP},TCABILDO={x:TP,z:TPLAZA.z},TCONVENTO={x:-TP,z:TPLAZA.z-2*TP};
(function(){const D=8,pon=(x,z,w,ry)=>{HOUSES.push({x,z,w,d:D,h:4.4,ry,c:0xffffff});const v=Math.abs(Math.sin(ry))>.5;TRECT.push(v?[x-D/2,z-w/2,x+D/2,z+w/2]:[x-w/2,z-D/2,x+w/2,z+D/2]);};
  for(let i=-2;i<=2;i++)for(let j=-2;j<=1;j++){if((!i&&!j)||(!i&&j===-1))continue;const cx=i*TP,cz=TPLAZA.z+j*TP,conv=i===-1&&j===-2,cab=i===1&&!j,borde=Math.abs(i)===2||j===-2;
    for(const dir of [0,1,2,3]){if(conv&&dir===1||cab&&dir===2)continue;const lat=dir>1,L=lat?2*THB-2*D:2*THB,n=lat?2:3;
      for(let k=0;k<n;k++){if(borde&&TRND()<.24)continue;const t=-L/2+L/n*(k+.5);lat?pon(cx+(dir===2?-1:1)*(THB-D/2),cz+t,L/n,dir===2?-Math.PI/2:Math.PI/2):pon(cx+t,cz+(dir?1:-1)*(THB-D/2),L/n,dir?0:Math.PI);}}}
  pon(TPOSTA.x-14,TPOSTA.z-8,11,0);pon(TBALSA.x-20,TBALSA.z-14,9,0);pon(-178,TZ-104,10,Math.PI/2);})();
const TTECHOS=[];                      // [x,z,w,d,h,th,eje]: se pasan a cajaT en e2_movimiento.js
const tEdificio=(x,z,w,d,h,th=0,eje='x')=>{TTECHOS.push([x,z,w,d,h,th,eje]);TRECT.push([x-w/2,z-d/2,x+w/2,z+d/2]);};

/* ---------- Iglesia, cabildo, convento de San Agustín y balseadero ---------- */
const TAL={balsa:null,llamas:[]};
(function(){const adobe=new THREE.MeshStandardMaterial({color:0xfaf0dc,roughness:.9}),zoc=new THREE.MeshStandardMaterial({color:0xa8482e,roughness:.9});
  /* iglesia parroquial, mirando a la plaza */
  {const g=new THREE.Group();g.position.set(TIGLESIA.x,0,TIGLESIA.z);scene.add(g);box(13,9,27,adobe,0,0,-2,g);box(13.3,1,27.3,zoc,0,0,-2,g);gable(28,4,14.4,M.roof,0,9,-2,g,Math.PI/2);
    box(15,11,2,adobe,0,0,12,g);gable(15,3.4,2,adobe,0,11,12,g);box(3.6,5.6,.4,M.wood,0,0,13,g);box(5.6,17,5.6,adobe,-9.6,0,10.6,g);box(6.2,.8,6.2,zoc,-9.6,17,10.6,g);for(const s of [-1,1])for(const t of [-1,1])box(1,3,1,adobe,-9.6+s*2,17.8,10.6+t*2,g);pyramid(5.4,4,M.roof,-9.6,20.8,10.6,g);
    const c=new THREE.Mesh(new THREE.SphereGeometry(.8,10,8,0,6.3,0,1.7),M.gold);c.position.set(-9.6,19,10.6);g.add(c);box(.24,2,.24,M.wood,-9.6,24.6,10.6,g);box(1.2,.24,.24,M.wood,-9.6,25.7,10.6,g);
    tEdificio(TIGLESIA.x,TIGLESIA.z-2,13,27,9,4,'z');tEdificio(TIGLESIA.x,TIGLESIA.z+12,15,2,11.5);tEdificio(TIGLESIA.x-9.6,TIGLESIA.z+10.6,5.8,5.8,21);LANDMARKS.push({x:TIGLESIA.x,z:TIGLESIA.z,name:'Iglesia'});}
  /* cabildo con corredor de arcos y bandera */
  {const x=TCABILDO.x-THB+4.5,z=TCABILDO.z,g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(7,5.4,17,adobe,1,0,0,g);box(7.2,.9,17.2,zoc,1,0,0,g);gable(18,2.4,10.6,M.roof,-.2,5.4,0,g,Math.PI/2);
    for(let k=0;k<6;k++)box(.45,5.2,.45,M.wood,-4.6,0,-7.8+k*3.12,g);box(.3,3.4,2.2,M.wood,-2.6,0,0,g);for(const s of [-5,5])box(.2,1.7,1.4,M.dark,-2.55,1.5,s,g);
    const f=makeFlag('patriotas');f.position.set(-4.4,6.4,0);g.add(f);tEdificio(x+1,z,7,17,5.4,2.4,'z');for(let k=0;k<6;k++)tAdd(x-4.6,z-7.8+k*3.12,.3);LANDMARKS.push({x,z,name:'Cabildo'});}
  /* convento de San Agustín */
  {const x=TCONVENTO.x,z=TCONVENTO.z+THB-4,g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(34,6,8,adobe,0,0,0,g);box(34.2,.9,8.2,zoc,0,0,0,g);gable(35,2.6,9.6,M.roof,0,6,0,g);box(2.8,4.2,.3,M.wood,0,0,4.05,g);
    box(5,3.6,1.2,adobe,0,7.4,3.4,g);const c=new THREE.Mesh(new THREE.SphereGeometry(.6,10,8,0,6.3,0,1.7),M.gold);c.position.set(0,9,4.1);g.add(c);box(.2,1.8,.2,M.wood,0,11,3.4,g);box(1,.2,.2,M.wood,0,12,3.4,g);tEdificio(x,z,34,8,6,2.6);LANDMARKS.push({x,z,name:'San Agustín'});}
  /* balseadero: muelle corto y balsa de troncos amarrada a una cuerda */
  {const {x,z}=TBALSA;box(6,.3,19,M.wood,x,.25,z+8.5);for(let k=0;k<4;k++)for(const s of [-1,1])cyl(.2,.2,3.6,M.wood,x+s*2.7,-2.4,z+3+k*4.6,null,6);
    const b=new THREE.Group();b.position.set(x,-.45,z+22.6);scene.add(b);for(let k=0;k<9;k++){const t=cyl(.36,.36,8,MS.log,-3.2+k*.8,0,0,b,7);t.rotation.x=Math.PI/2;t.position.y=.1;}for(const s of [-3,0,3])box(7.4,.14,.5,M.wood,0,.4,s,b);
    for(const s of [-3.5,3.5]){box(.14,1,.14,M.wood,s,.4,-3.6,b);box(.14,1,.14,M.wood,s,.4,3.6,b);box(.1,.1,7.2,M.wood,s,1.3,0,b);}box(1.1,.8,1,M.wood,-2,.5,1.6,b);TAL.balsa=b;LANDMARKS.push({x,z:z+10,name:'Balseadero'});
    for(const [w,l,q] of [[.16,3,x-4],[.16,3,x+4]]){cyl(w,w,l,M.wood,q,0,z+1,null,6);tAdd(q,z+1,.3);}}
  /* campamento patriota: tiendas y bandera */
  {const lona=new THREE.MeshStandardMaterial({color:0xf0e4c8,roughness:.95,side:THREE.DoubleSide}),{x,z}=TCAMPO;for(const [a,b,ry] of [[-16,-14,0],[-5,-17,0],[7,-16,0],[18,-10,.5],[-18,2,1.57]]){gable(6,3.6,5,lona,x+a,H(x+a,z+b)-.1,z+b,null,ry);tAdd(x+a,z+b,2.7);}
    const f=makeFlag('patriotas');f.position.set(x,H(x,z),z);f.scale.setScalar(1.5);scene.add(f);tAdd(x,z,.4);LANDMARKS.push({x,z,name:'Campamento'});}
  /* la señal del cerro: una pira que se enciende en la misión */
  {const {x,z}=TCERRO,g=new THREE.Group();g.position.set(x,cerroH(x,z)-.1,z);scene.add(g);for(let k=0;k<7;k++){const l=cyl(.12,.15,2.6,MS.log,0,0,0,g,6);l.rotation.set(.5,k*.9,0,'YXZ');l.position.set(Math.sin(k*.9)*-.5,1,Math.cos(k*.9)*-.5);}
    for(let k=0;k<9;k++){const s=new THREE.Mesh(new THREE.DodecahedronGeometry(.4,0),M.stoneP);s.position.set(Math.cos(k*.7)*1.5,.15,Math.sin(k*.7)*1.5);s.castShadow=true;g.add(s);}
    const fu=new THREE.Group();for(const [r,h,c] of [[.95,3.4,0xff8a1a],[.6,2.4,0xffc43a],[.3,1.5,0xfff0a0]]){const f=new THREE.Mesh(new THREE.ConeGeometry(r,h,8),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9}));f.position.y=1.2+h/2;fu.add(f);}fu.visible=false;fu.userData.noWarm=1;g.add(fu);TAL.fuego=fu;tAdd(x,z,1.3);}
  /* nichos de piedra sueltos al pie del cerro */
})();

/* ---------- Árboles: álamos amarillos de otoño, sauces, espinos y quillayes ---------- */
const TTREES=[];
(function(){const pon=(x,z,kind,s=1)=>{if(blockedTalca(x,z,1.4))return;TTREES.push({x,z,kind,esp:kind,s});tAdd(x,z,.55*s);};
  for(let lz=-34;lz<92;lz+=8)for(const s of [-1,1])pon(caminoX(lz)+s*8.5,TZ+lz,'alamo_oro',.85+TRND()*.25);            // alameda del camino real
  for(let lz=-280;lz<118;lz+=9+TRND()*8)pon(claroX(lz)+13+TRND()*5,TZ+lz,'sauce',.9+TRND()*.4);
  for(let x=-195;x<285;x+=11+TRND()*12)if(Math.abs(x-TBALSA.x)>16)pon(x,mauleZ(x)-35-TRND()*5,TRND()<.7?'sauce':'canelo',.9+TRND()*.4);
  for(const [a,b] of [[-12,-12],[12,-12],[-12,12],[12,12]])pon(a,TPLAZA.z+b,'naranjo',1.2);
  const campo=(x,lz)=>[...TVINAS,...TTRIGO].some(v=>x>v[0]-4&&x<v[2]+4&&lz>v[1]-4&&lz<v[3]+4),lejos=(x,z)=>[[TCAMPO,30],[TPOSTA,24],[TASALTO,16],[TBALSA,22]].every(([p,r])=>Math.hypot(x-p.x,z-p.z)>r);
  for(let k=0;k<(LOW?150:230);k++){const x=-200+TRND()*485,lz=-280+TRND()*390,z=TZ+lz;if(Math.abs(x)<122&&lz<-36&&lz>-226||campo(x,lz)||!lejos(x,z)||Math.abs(x-caminoX(lz))<14&&lz>-60||lz<-200&&Math.abs(x)<14)continue;if(enRisco(x,z)||Math.hypot(x-TCERRO.x,z-TCERRO.z)<16||Math.abs(lz+78)<7||Math.hypot(x-TCERRO.x+TCERRO.r,z-TCERRO.z)<34)continue;
    pon(x,z,['espino','quillay','quillay','alamo_oro'][(TRND()*4)|0],.8+TRND()*.5);}
})();
function talcaTick(dt){if(!inTalca(pl.z)&&playing)return;TAL.balsa.position.y=-.45+Math.sin(T*1.1)*.07;TAL.balsa.rotation.z=Math.sin(T*.8)*.015;
  const f=TAL.fuego;f.visible=(S.ta?.m||0)>=4;if(f.visible)f.children.forEach((c,i)=>{c.scale.set(1+Math.sin(T*9+i*2)*.12,1+Math.sin(T*11+i*1.7)*.16,1+Math.cos(T*8+i)*.12);});}
carreta(-9,TZ-222,0);tAdd(-9,TZ-222,2.6);
for(const o of scene.children.slice(_zt1))ZOBJ.talca.push(o);
ZOBJ.stgo.push(carreta(-196,233,Math.PI/2));
showZone('stgo');

/* ---------- Cosas chicas: b4_entorno.js llama esto cuando sus piezas ya existen ---------- */
function cosasTalca(){
  const mula=(x,z,ry,col,carga)=>{Lote.base=H(x,z);const p=(a,b)=>[x+Math.sin(ry)*a+Math.cos(ry)*b,z+Math.cos(ry)*a-Math.sin(ry)*b],q=(g,a,y,b,sx,sy,sz,c,rx=0)=>{const [u,w]=p(a,b);chicoS.pon(g,u,y,w,sx,sy,sz,c,ry,rx);};
    q(G.mata,0,1.25,0,.85,.95,1.9,col);for(const a of [-.6,.6])for(const b of [-.24,.24]){q(G.tubo,a,0,b,.19,1.05,.19,col);q(G.tubo,a,0,b,.22,.14,.22,0x2c2420);}
    q(G.caja,.82,1.35,0,.34,.95,.4,col,.55);q(G.mata,1.42,2.2,0,.38,.42,.8,col);q(G.mata,1.75,2.1,0,.32,.32,.36,0xe8dcc8);for(const b of [-.13,.13])q(G.caja,1.2,2.35,b,.09,.5,.12,col);q(G.caja,-.98,.75,0,.1,.7,.1,0x2c2420);
    if(carga){q(G.caja,0,1.62,0,.95,.1,1,0xb8323e);for(const b of [-.55,.55])q(G.mata,0,1.35,b,.6,.85,1.1,carga);}Lote.base=0;eAdd(x,z,1);};
  for(const [a,b,ry,c,g] of [[6,-6,.4,0x8a6446,0xe8d4a4],[11,-2,-.5,0x6e5440,0xdcc490],[14,6,2.4,0xa88a68,0],[3,8,1.2,0x7a5a42,0]])mula(TPOSTA.x+a,TPOSTA.z+b,ry,c,g);
  mula(TBALSA.x-9,TBALSA.z-4,.3,0x8a6446,0xe8d4a4);mula(11,TPLAZA.z+3,-1,0x6e5440,0xc87a4a);mula(TASALTO.x+9,TASALTO.z-5,2,0xa88a68,0xe8d4a4);mula(TASALTO.x+11,TASALTO.z+1,1.6,0x8a6446,0xdcc490);
  /* corral de la posta */
  const valla=(x0,z0,x1,z1)=>{const n=Math.round(Math.hypot(x1-x0,z1-z0)/2.4),ry=Math.atan2(x1-x0,z1-z0);for(let k=0;k<=n;k++){const x=lerp(x0,x1,k/n),z=lerp(z0,z1,k/n),y=H(x,z);chicoS.pon(G.tubo,x,y,z,.2,1.4,.2,0x7a5a3c);tAdd(x,z,.35);if(k<n){const u=lerp(x0,x1,(k+.5)/n),w=lerp(z0,z1,(k+.5)/n);for(const h of [.6,1.15])chico.pon(G.caja,u,H(u,w)+h,w,.1,.12,2.4,0x9a7450,ry);tAdd(u,w,.6);}}};
  {const {x,z}=TPOSTA;valla(x-2,z-12,x+20,z-12);valla(x+20,z-12,x+20,z+13);valla(x-2,z+13,x+8,z+13);cosaEn('fardo',x+16,z-8,.55);cosaEn('lena',x-16,z-1,0);cosaEn('barril',x-10,z-2);cosaEn('sacos',x-8,z-1);cosaEn('pozo',x-6,z+9);}
  /* viñas de otoño: hojas rojas y naranjas, uvas oscuras */
  for(const v of TVINAS)for(let lz=v[1];lz<=v[3];lz+=3.4)for(let x=v[0];x<=v[2];x+=LOW?2.6:1.9){const z=TZ+lz;if(!libre(x,z,.6)||blockedTalca(x,z,.5))continue;const y=H(x,z);chico.pon(G.caja,x,y,z,.12,1.25,.12,0x6a4a30);chicoS.pon(G.mata,x,y+1.02,z,1.9,.95,.95,de([0xd86a2c,0xc8482c,0xe89a34,0xb8a03c]));if(erng()<.5)for(let k=0;k<2;k++)chico.pon(G.bola,x+(erng()-.5),y+.7-k*.1,z+.42,.24,.3,.24,0x5a2a6a);}
  for(const v of TTRIGO)for(let k=0;k<5;k++)cosaEn('fardo',lerp(v[0],v[2],.12+erng()*.76),TZ+lerp(v[1],v[3],.15+erng()*.7),.8+erng()*.4);
  /* campamento: fogón, barriles y cañones */
  {const {x,z}=TCAMPO;for(const [f,a,b] of [['barril',-9,-9],['barril',-10.4,-9.6],['cajon',-7,-10],['sacos',12,-10],['lena',9,2],['carretela',-10,9]])cosaEn(f,x+a,z+b,.4,0x3a7ac8);
    for(const a of [2,8]){const u=x+a,w=z+15;Lote.base=H(u,w);chicoS.pon(G.tubo,u,.95,w-.8,.5,2.6,.5,0x3a3c40,0,Math.PI/2-.08);for(const s of [-.6,.6])chicoS.pon(G.rueda,u+s,.65,w,1.3,1.3,1.3,0x6a4a30);chico.pon(G.caja,u,.5,w-.9,.35,.3,2.2,0x7a5232);Lote.base=0;eAdd(u,w,1.3);}}
  /* mercado en la plaza y carga en el balseadero */
  for(const [a,b,f] of [[8,-9,'carretela'],[-9,-8,'carretela'],[10.4,-6.4,'cajon'],[-6,-9.6,'sacos'],[-11,6,'tinaja'],[-12.3,5,'tinaja'],[9.5,9,'pozo']])cosaEn(f,a,TPLAZA.z+b,erng()*.6,de([0xc84a3a,0x48a05a,0xe0a030]));
  for(const [a,b,f] of [[6,-5,'barril'],[7.4,-5.4,'barril'],[6.6,-3.6,'cajon'],[-6.6,-7,'sacos'],[9,-8,'carretela']])cosaEn(f,TBALSA.x+a,TBALSA.z+b,.3,0xe0a030);
  /* piedras del Maule, juncos y matorral */
  for(let k=0;k<(LOW?120:220);k++){const x=-190+erng()*470,z=mauleZ(x)-27-erng()*9,s=.5+erng()*1.7;if(Math.abs(x-TBALSA.x)<7)continue;chico.pon(G.bola,x,H(x,z)<-1?-1:H(x,z),z,s*1.3,s*.7,s,de([0xd8d0c0,0xb8b2a6,0xe4dccc]),erng()*3);}
  for(let k=0;k<(LOW?220:420);k++){const x=-200+erng()*485,z=TZ-280+erng()*390;if(Math.abs(x)<116&&z<TZ-40&&z>TZ-220||blockedTalca(x,z,.6)||!libre(x,z,1)||Math.abs(x-caminoX(z-TZ))<7||enRisco(x,z)||[...TVINAS,...TTRIGO].some(v=>x>v[0]&&x<v[2]&&z-TZ>v[1]&&z-TZ<v[3]))continue;const y=H(x,z),s=.7+erng();
    if(erng()<.25)chicoS.pon(G.bola,x,y+s*.2,z,s*1.4,s,s*1.1,de([0xc8b8a0,0xb0a08a]),erng()*3);else{chicoS.pon(G.mata,x,y+s*.36,z,s*1.4,s,s*1.3,de([0xa8a040,0x8a9a40,0xc0a848]));chicoS.pon(G.mata,x+s*.6,y+s*.24,z+s*.3,s*.9,s*.7,s*.9,0x9a9c42);}}
}
