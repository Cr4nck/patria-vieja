/* =========================================================
   VILLA: dibuja Rancagua (suelo, casas, iglesias, árboles, acequias y barricadas).
   Todo se junta en pocas mallas grandes para que ande fluido en celular.
   ========================================================= */
import * as THREE from 'three';
import {MAPA as M,FRENTES,TRABAJOS} from './datos.js';
import {CUADRAS,deFrente} from './mapa.js';
import {pintar,unir,toon} from './modelos.js';

let semilla=1814;const az=(a=0,b=1)=>{semilla=(semilla*16807)%2147483647;return a+(b-a)*semilla/2147483647;};   // siempre la misma villa
const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};

const texMuro=()=>lienzo(256,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){g.fillStyle=`rgba(120,90,60,${az(0,.07)})`;g.beginPath();g.arc(az(0,w),az(0,h),az(3,16),0,7);g.fill();}
  g.fillStyle='rgba(110,70,45,.55)';g.fillRect(0,h-16,w,16);
  g.fillStyle='#fff6e2';g.fillRect(28,34,58,94);g.fillStyle='#6d4326';g.fillRect(34,40,46,88);g.fillStyle='#55321b';for(let y=52;y<128;y+=22)g.fillRect(34,y,46,3);g.fillRect(55,40,4,88);
  g.fillStyle='#fff6e2';g.fillRect(152,32,62,60);g.fillStyle='#3b2f38';g.fillRect(159,39,48,46);g.fillStyle='#2a7a6a';g.fillRect(150,36,10,54);g.fillRect(206,36,10,54);g.strokeStyle='#17131a';g.lineWidth=3;for(let i=1;i<5;i++){g.beginPath();g.moveTo(159+i*9.6,39);g.lineTo(159+i*9.6,85);g.stroke();}});
const texTeja=()=>lienzo(128,128,(g,w,h)=>{g.fillStyle='#b8694a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=16){const c=az(186,214)|0;g.fillStyle=`rgb(${c},${c*.56|0},${c*.39|0})`;g.beginPath();g.ellipse(x+8,y+14,7,18,0,0,7);g.fill();g.fillStyle='rgba(90,35,20,.22)';g.fillRect(x,y+28,16,4);}});

/* Lista de caras con textura y color por punto */
class Caras{constructor(){this.p=[];this.u=[];this.c=[];}
  cara(a,b,c,d,u,v,col){const k=new THREE.Color(col).toArray();const P=[a,b,c,a,c,d],U=[[0,0],[u,0],[u,v],[0,0],[u,v],[0,v]];P.forEach((q,i)=>{this.p.push(...q);this.u.push(...U[i]);this.c.push(...k);});}
  tri(a,b,c,u,v,col){const k=new THREE.Color(col).toArray();[[a,0,0],[b,u,0],[c,u/2,v]].forEach(([q,U,V])=>{this.p.push(...q);this.u.push(U,V);this.c.push(...k);});}
  malla(mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m;}}
const TEJAS=[0xffffff,0xf2ded2,0xffe9d2,0xe6cdc4];
const PASTEL=[0xfff2dc,0xffe3b0,0xf7c9a4,0xf2b8a0,0xcfe3d2,0xbfdcec,0xf6e08c,0xffffff];

export class Villa{
  constructor(escena,liviano){this.escena=escena;this.muros=new Caras();this.tejas=new Caras();this.solidos=[];this.fuegos=[];this.arboles=[];this.reloj={value:0};
    this.suelo(liviano);this.especiales=[];
    /* edificios con nombre: [x0,z0,x1,z1] reservado para que las casas no los pisen */
    const merced=[8,-65,24,-34],sanfco=[-26,80,-8,103],pilar=[7,78,19,90],cabildo=[-25,-36,-8,-26.5],matriz=[27,8,42,25];
    this.especiales=[merced,sanfco,pilar,cabildo,matriz];
    for(const q of CUADRAS)this.cuadra(q);
    this.iglesia(16,-49,13,28,0xfff0d0,1,[0,1]);this.iglesia(-17,92,13,20,0xffe0b8,-1,[0,-1]);this.iglesiaE(35,16.5);
    this.casa(13,84,11.5,11.5,6.4,0xf7c9a4,0);this.solidos.push(pintar(new THREE.CylinderGeometry(.5,.6,3,8).translate(7.6,1.5,78.6),0xf3ead6));   // la casa del pilar de esquina
    this.casa(-16.5,-31,16,9,6.8,0xfff2dc,0);
    escena.add(this.muros.malla(toon({map:texMuro(),vertexColors:true})),this.tejas.malla(toon({map:texTeja(),vertexColors:true,side:THREE.DoubleSide})));
    this.puestos();this.arboleda();this.agua();this.barreras();
    const s=new THREE.Mesh(unir(this.solidos),toon({vertexColors:true}));s.castShadow=s.receiveShadow=true;escena.add(s);
    this.bandera();}

  suelo(liviano){const S=liviano?1024:2048,L=M.lado*2,k=S/L,p=v=>(v+M.lado)*k;
    const t=lienzo(S,S,(g)=>{g.fillStyle='#8fbf52';g.fillRect(0,0,S,S);
      for(let i=0;i<2600;i++){g.fillStyle=['rgba(120,170,60,.35)','rgba(175,205,90,.3)','rgba(95,150,60,.3)'][i%3];g.beginPath();g.ellipse(az(0,S),az(0,S),az(4,26)*k/6,az(3,14)*k/6,az(0,3),0,7);g.fill();}
      /* chacras: surcos en las afueras */
      for(const [x,z,w,h,c] of [[-146,-146,46,40,'#b9a04e'],[104,-146,42,44,'#a9c04a'],[-146,104,44,42,'#a9b648'],[102,104,44,42,'#c4a552']]){g.fillStyle=c;g.fillRect(p(x),p(z),w*k,h*k);g.fillStyle='rgba(90,70,30,.28)';for(let i=0;i<h;i+=3)g.fillRect(p(x),p(z+i),w*k,1.1*k);}
      const tierra=(x0,z0,x1,z1)=>{g.fillStyle='#d9b27a';g.fillRect(p(x0),p(z0),(x1-x0)*k,(z1-z0)*k);};
      const A=M.afuera-8;tierra(-A-5,-A-5,A+5,A+5);tierra(-M.calle,-150,M.calle,150);tierra(-150,-M.calle,150,M.calle);
      for(const q of CUADRAS){g.fillStyle='#c9b184';g.fillRect(p(q[0]),p(q[1]),(q[2]-q[0])*k,(q[3]-q[1])*k);g.fillStyle='#86b04e';g.fillRect(p(q[0]+8),p(q[1]+8),Math.max(0,q[2]-q[0]-16)*k,Math.max(0,q[3]-q[1]-16)*k);}
      g.fillStyle='#e6c892';g.fillRect(p(-M.plaza),p(-M.plaza),M.plaza*2*k,M.plaza*2*k);
      g.strokeStyle='#c79d62';g.lineWidth=1.2*k;g.beginPath();g.arc(p(0),p(0),12*k,0,7);g.stroke();
      for(let i=0;i<9000;i++){const x=az(-A,A),z=az(-A,A);g.fillStyle=i%2?'rgba(120,80,40,.10)':'rgba(255,235,190,.13)';g.beginPath();g.arc(p(x),p(z),az(.15,.7)*k,0,7);g.fill();}
      g.fillStyle='rgba(120,80,45,.16)';for(const s of [-1.6,1.6]){g.fillRect(p(s-.25),0,.5*k,S);g.fillRect(0,p(s-.25),S,.5*k);}});   // huellas de carreta
    const g=new THREE.PlaneGeometry(L,L).rotateX(-Math.PI/2),m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t}));m.receiveShadow=true;this.escena.add(m);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(900,900).rotateX(-Math.PI/2).translate(0,-.15,0),new THREE.MeshLambertMaterial({color:0x8fbf52}));this.escena.add(f);}

  /* casa de adobe con techo de tejas a dos aguas */
  casa(x,z,w,d,h,col){const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,W=this.muros,n=v=>Math.max(1,Math.round(v/6));
    W.cara([a,0,e],[b,0,e],[b,h,e],[a,h,e],n(w),1,col);W.cara([b,0,c],[a,0,c],[a,h,c],[b,h,c],n(w),1,col);W.cara([b,0,e],[b,0,c],[b,h,c],[b,h,e],n(d),1,col);W.cara([a,0,c],[a,0,e],[a,h,e],[a,h,c],n(d),1,col);
    this.techo(a,b,c,e,h);}
  techo(a,b,c,e,h,col=TEJAS[az(0,TEJAS.length)|0]){const o=.7,T=this.tejas,w=b-a,d=e-c;a-=o;b+=o;c-=o;e+=o;const y=h-.15;
    if(w>=d){const r=d*.36,m=(c+e)/2,i=Math.min(w*.3,d*.45);T.cara([a,y,e],[b,y,e],[b-i,y+r,m],[a+i,y+r,m],w/3,d/6,col);T.cara([b,y,c],[a,y,c],[a+i,y+r,m],[b-i,y+r,m],w/3,d/6,col);T.tri([b,y,e],[b,y,c],[b-i,y+r,m],d/3,d/6,col);T.tri([a,y,c],[a,y,e],[a+i,y+r,m],d/3,d/6,col);}
    else{const r=w*.36,m=(a+b)/2,i=Math.min(d*.3,w*.45);T.cara([b,y,e],[b,y,c],[m,y+r,c+i],[m,y+r,e-i],d/3,w/6,col);T.cara([a,y,c],[a,y,e],[m,y+r,e-i],[m,y+r,c+i],d/3,w/6,col);T.tri([a,y,e],[b,y,e],[m,y+r,e-i],w/3,w/6,col);T.tri([b,y,c],[a,y,c],[m,y+r,c+i],w/3,w/6,col);}}
  /* una hilera de casas por cada borde de la cuadra; adentro queda el patio */
  cuadra([x0,z0,x1,z1]){const D=6.6,pon=(cx,cz,w,d)=>{if(this.especiales.some(e=>cx+w/2>e[0]&&cx-w/2<e[2]&&cz+d/2>e[1]&&cz-d/2<e[3]))return;this.casa(cx,cz,w-.15,d-.15,az(3.5,4.7),PASTEL[az(0,PASTEL.length)|0]);if(az()<.09)this.fuegos.push([cx,cz]);};
    const fila=(a,b,f)=>{const n=Math.max(1,Math.round((b-a)/9.5)),l=(b-a)/n;for(let i=0;i<n;i++)f(a+l*(i+.5),l);};
    fila(x0,x1,(c,l)=>{pon(c,z0+D/2,l,D);pon(c,z1-D/2,l,D);});fila(z0+D,z1-D,(c,l)=>{pon(x0+D/2,c,D,l);pon(x1-D/2,c,D,l);});
    const n=((x1-x0-18)*(z1-z0-18)/70)|0;for(let i=0;i<n;i++)this.arboles.push([az(x0+9,x1-9),az(z0+9,z1-9),az(.8,1.15),i%4?0:1]);}
  /* iglesia a lo largo del eje z, con la torre mirando hacia la calle (dir) */
  iglesia(x,z,w,l,col,dir){this.casa(x,z,w,l,7.5,col);const tz=z-dir*(-l/2+3)*1,tx=x-w/2+2.6;this.torre(tx,tz,col);}
  iglesiaE(x,z){this.casa(x,z,14,15,7.2,0xffffff);this.torre(x-4.5,z-4.5,0xffffff);}
  torre(x,z,col){const S=this.solidos;S.push(pintar(new THREE.BoxGeometry(4.6,12,4.6).translate(x,6,z),col),pintar(new THREE.BoxGeometry(5.2,.5,5.2).translate(x,12.1,z),0xd8a860),pintar(new THREE.BoxGeometry(3.6,3.4,3.6).translate(x,14,z),col),pintar(new THREE.ConeGeometry(3.3,3.4,4).rotateY(Math.PI/4).translate(x,17.4,z),0xc2502f),
      pintar(new THREE.BoxGeometry(.22,1.9,.22).translate(x,19.8,z),0x5a3a22),pintar(new THREE.BoxGeometry(1.1,.22,.22).translate(x,20.1,z),0x5a3a22));
    for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]])S.push(pintar(new THREE.BoxGeometry(a?.2:1.5,2.1,b?.2:1.5).translate(x+a*1.78,14,z+b*1.78),0x4a3540));
    S.push(pintar(new THREE.SphereGeometry(.7,10,8).translate(x,14,z),0xd9a24e));}

  /* los tres lugares de trabajo de la plaza */
  puestos(){const S=this.solidos,{viveres:v,adobe:a,cartuchos:c}=TRABAJOS,B=(w,h,d,x,y,z,k,r=0)=>S.push(pintar(new THREE.BoxGeometry(w,h,d).rotateY(r).translate(x,y,z),k));
    const toldo=(x,z,k)=>{for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])S.push(pintar(new THREE.CylinderGeometry(.09,.09,3.2,6).translate(x+i*1.7,1.6,z+j*1.5),0x7a4a2a));S.push(pintar(new THREE.ConeGeometry(3,1.2,4).rotateY(Math.PI/4).translate(x,3.7,z),k));};
    toldo(v.x+.4,v.z+.4,0xf0b53c);for(let i=0;i<7;i++)S.push(pintar(new THREE.SphereGeometry(.55,9,6).scale(1,.75,1).translate(v.x+(i%3-1)*.95,.4+(i>5?.7:0),v.z+(i/3|0)*.8-.5),i%2?0xe9d3a2:0xd8b878));
    for(let i=0;i<5;i++)S.push(pintar(new THREE.SphereGeometry(.24,8,6).translate(v.x-1.5+i*.45,.3,v.z-1.5),[0xe8622a,0xf2c230,0x6fae3c][i%3]));
    for(let i=0;i<16;i++)B(1.1,.4,.6,a.x+(i%4-1.5)*1.2,.2+(i/8|0)*.42,a.z+((i/4|0)%2-.5)*.8,i%3?0xb98352:0xa8713f);B(3,.12,1.8,a.x,.07,a.z+2,0x7a5232);
    toldo(c.x-.2,c.z-.4,0x3a6ee8);for(let i=0;i<5;i++)S.push(pintar(new THREE.CylinderGeometry(.46,.46,1.05,10).translate(c.x-1+i%3*1.05,.52+(i>2?0:0),c.z-.8+(i/3|0)*1.05),0x8a5530),pintar(new THREE.CylinderGeometry(.48,.48,.12,10).translate(c.x-1+i%3*1.05,.8,c.z-.8+(i/3|0)*1.05),0x4a3a34));B(1.3,.7,.8,c.x+1.2,.35,c.z+1,0x6a4326,.3);}

  arboleda(){for(const f in FRENTES)for(const l of [-10.5,10.5])for(let r=116;r<150;r+=8)this.arboles.push([...deFrente(f,r,l),az(.95,1.25),2]);
    for(let i=0;i<70;i++){const a=az(0,6.283),r=az(150,240);this.arboles.push([Math.cos(a)*r,Math.sin(a)*r,az(1,1.6),i%3?0:2]);}
    for(const [x,z] of [[-20,-20],[21,-3+12],[-21,-9],[-21,10],[-9,-21],[10,-21],[-9,21],[9,21]])this.arboles.push([x,z,.9,1]);
    const copa=(col,k)=>[pintar(new THREE.CylinderGeometry(.18,.28,1.8,6).translate(0,.9,0),0x7a5232),pintar(new THREE.IcosahedronGeometry(1.7,1).translate(0,2.9,0),col),pintar(new THREE.IcosahedronGeometry(1.15,1).translate(.7,3.7,.3),k)];
    const naranjas=Array.from({length:12},(_,i)=>pintar(new THREE.IcosahedronGeometry(.2,0).translate(Math.cos(i*2.4)*1.6,2.4+i%4*.45,Math.sin(i*2.4)*1.6),0xff9a2a));
    const tipos=[unir(copa(0x4f9a3c,0x6cb848)),unir([...copa(0x3c8a44,0x58a84a),...naranjas]),unir([pintar(new THREE.CylinderGeometry(.16,.24,1.6,6).translate(0,.8,0),0x8a6a48),pintar(new THREE.ConeGeometry(1.25,8.5,8).translate(0,5.2,0),0x6fae3c)])];
    const m=new THREE.Matrix4(),mat=toon({vertexColors:true});tipos.forEach((g,t)=>{const L=this.arboles.filter(a=>a[3]===t),I=new THREE.InstancedMesh(g,mat,L.length);L.forEach(([x,z,s],i)=>{m.makeRotationY(i*1.7).scale(new THREE.Vector3(s,s,s)).setPosition(x,0,z);I.setMatrixAt(i,m);});I.castShadow=true;I.frustumCulled=false;this.escena.add(I);});}

  /* las acequias que rodeaban la villa; el segundo día se secan */
  agua(){this.matAgua=new THREE.MeshLambertMaterial({color:0x4fb4e6});const g=[],R=M.acequia,S=this.solidos,B=M.calle+2;
    for(const f in FRENTES){for(const s of [-1,1]){const l0=B,l1=R+2,c=deFrente(f,R,s*(l0+l1)/2),L=l1-l0;const w=FRENTES[f].dx?3.6:L,d=FRENTES[f].dx?L:3.6;g.push(pintar(new THREE.BoxGeometry(w,.1,d).translate(c[0],.02,c[1]),0xffffff));
        for(const o of [-2.2,2.2]){const p=deFrente(f,R+o,s*(l0+l1)/2);S.push(pintar(new THREE.BoxGeometry(FRENTES[f].dx?.9:L,.45,FRENTES[f].dx?L:.9).translate(p[0],.1,p[1]),0xa9824f));}}
      for(let i=-5;i<=5;i++){const p=deFrente(f,R+i*.9*.45,0);S.push(pintar(new THREE.BoxGeometry(FRENTES[f].dx?.36:B*2,.14,FRENTES[f].dx?B*2:.36).translate(p[0],.07,p[1]),i%2?0x9a6a3c:0x86592f));}}
    this.escena.add(new THREE.Mesh(unir(g),this.matAgua));}
  secar(si){this.matAgua.color.set(si?0x8a6a44:0x4fb4e6);}

  /* barricadas: los adobes desaparecen de arriba hacia abajo según el daño */
  barreras(){this.barr={};const geo=pintar(new THREE.BoxGeometry(1.52,.62,.9),0xffffff),mat=toon({vertexColors:true}),m=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();
    const tela=this.telaBandera=lienzo(96,64,(g)=>{['#2f62c8','#f6f2ea','#f4c93a'].forEach((k,i)=>{g.fillStyle=k;g.fillRect(0,i*21.4,96,22);});});this.banderas=[];
    for(const f in FRENTES){const I=new THREE.InstancedMesh(geo,mat,88);let n=0;const giro=FRENTES[f].dx?Math.PI/2:0;
      for(let y=0;y<4;y++)for(let k=0;k<2;k++)for(let i=0;i<11;i++){const [x,z]=deFrente(f,M.trinchera+(k-.5)*.95+az(-.07,.07),(i-5+(y%2)*.4)*1.5+az(-.06,.06));q.setFromEuler(new THREE.Euler(az(-.03,.03),giro+az(-.08,.08),az(-.04,.04)));m.compose(new THREE.Vector3(x,.31+y*.62,z),q,new THREE.Vector3(1,1,1));I.setMatrixAt(n,m);I.setColorAt(n++,c.set([0xc9935c,0xb98352,0xd6a56c][az(0,3)|0]));}
      I.castShadow=I.receiveShadow=true;I.frustumCulled=false;this.escena.add(I);this.barr[f]=I;
      const [bx,bz]=deFrente(f,M.trinchera-1.6,6.6);this.solidos.push(pintar(new THREE.CylinderGeometry(.09,.11,7,6).translate(bx,3.5,bz),0x7a5232));this.pano(bx,6.2,bz,2.6,1.6);}}
  pano(x,y,z,w,h){const g=new THREE.PlaneGeometry(w,h,8,1).translate(w/2,0,0),mt=new THREE.MeshLambertMaterial({map:this.telaBandera,side:THREE.DoubleSide});mt.onBeforeCompile=s=>{s.uniforms.t=this.reloj;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.z+=sin(position.x*2.2-t*5.)*.22*position.x/2.;');};
    const b=new THREE.Mesh(g,mt);b.position.set(x,y,z);b.rotation.y=-.35;this.escena.add(b);const luto=new THREE.Mesh(new THREE.BoxGeometry(.18,h*1.25,.12),new THREE.MeshBasicMaterial({color:0x17131a}));luto.position.set(x+.12,y,z+.06);luto.visible=false;this.escena.add(luto);b.luto=luto;this.banderas.push(b);return b;}
  bandera(){const a=new THREE.Mesh(unir([pintar(new THREE.CylinderGeometry(.14,.2,13,8).translate(0,6.5,0),0x8a5a34),pintar(new THREE.CylinderGeometry(2,2.4,.7,10).translate(0,.35,0),0xe9dcc0),pintar(new THREE.CylinderGeometry(1.3,1.5,.6,10).translate(0,.95,0),0xd9c49c),pintar(new THREE.SphereGeometry(.28,8,6).translate(0,13.1,0),0xe8b63a)]),toon({vertexColors:true}));a.castShadow=true;this.escena.add(a);this.central=this.pano(0,11.2,0,4.6,2.9);}
  /* cada cuadro */
  actualizar(b,t){this.reloj.value=t;for(const f in this.barr){const x=b.barricadas[f];this.barr[f].count=x.vida<=0?5:Math.max(11,Math.ceil(88*x.vida/x.max));}
    this.central.position.y=3.4+7.8*b.bandera/100;this.central.luto.position.y=this.central.position.y;}
  luto(si){for(const b of this.banderas)b.luto.visible=si;}
}
