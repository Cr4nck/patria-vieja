/* =========================================================
   ASPECTO DEL JUGADOR: piel, pelo, ojos, barba, gorro, color de la ropa y estatura.
   CUERPOS es la ficha de cada modelo. Para enchufar un modelo nuevo basta con agregar su ficha aquí.
     det     modelo detallado: textura con el frente a la izquierda y la espalda a la derecha
     k, y    escala y altura de los peinados sobre la cabeza (medidas de la cabeza detallada)
     craneo  [ancho, alto, fondo, altura del centro, centro en z] sin pelo
     frente  altura donde nace el pelo
     ojos    centro de cada iris en la textura (0 a 1) y su radio
     es      dice qué es cada punto de la textura: 'piel', 'pelo', 'cinta' o nada (h,s,v de 0 a 1)
     nat     colores propios del modelo
   ========================================================= */
const celdas=(h,s,v,x,y)=>y<.25?(x<.125?'piel':x<.25?'pelo':x<.375?'ojo':0):0;
const CUERPOS={
  Mage:{k:1.95,y:.0,craneo:[.247,.262,.25,.245,0],frente:.335,es:celdas,nat:{piel:0xf6c3a0,pelo:0x2a2628,ojos:0x1c2226}},
  Rogue:{k:1.95,y:.0,craneo:[.247,.262,.25,.245,0],frente:.335,es:celdas,nat:{piel:0xf6c3a0,pelo:0x4a2c1c,ojos:0x1c2226}},
  Mapuche:{det:1,k:1,y:0,craneo:[.222,.285,.225,.31,.012],frente:.425,ojos:[[.221,.17],[.281,.17],.0105],
    es:(h,s,v,x,y)=>{if(y<.34&&v<.42&&(s<.3||v<.16))return'pelo';if(y<.215&&(x>.5||y<.142)&&(h>.93||h<.02||s<.3)&&v>.3)return'cinta';return h>.005&&h<.105&&s>.28&&s<.8&&v>.45&&(y<.34||Math.abs(x%.5-.25)>.1&&y>.38)?'piel':0;},
    nat:{piel:0xc98a60,pelo:0x23201f,ojos:0x2e1c14},base:{o:1,r:1,j:4,q:1,n:2,m:5}},
  Vecino:{det:1,k:1,y:0,craneo:[.215,.29,.222,.33,-.005],frente:.402,ovalo:[.196,.165,.215],ojos:[[.22,.171],[.28,.172],.0115],
    es:(h,s,v,x,y)=>{const u=Math.abs(x%.5-.25);if(y>.12&&y<.156&&x<.5&&u>.008&&u<.06&&(v<.6||v<.85&&(h>.92||h<.035)))return'pelo';if(y<.262&&v<.5&&h<.13&&s>.15&&!(x<.5&&y>.185&&u<.042))return'pelo';return(y<.31||u<.035&&y<.36&&x<.5||u>.11&&y>.55&&y<.87)&&(h<.11||h>.97)&&s>.12&&s<.72&&v>.42?'piel':0;},
    nat:{piel:0xdca888,pelo:0x4a3524,ojos:0x5a3820},
    base:{p:7,h:9,c:1,o:1,r:1,j:4,q:1,n:2,m:5}}/* cara inicial de los hombres: redonda, cejas gruesas y sonrisa grande */
};
/* 0 siempre es «como viene el modelo», para que las partidas antiguas se vean igual. Los números se guardan: agregar solo al final. */
const PIELES=[0,0xf3cdb0,0xe2ae86,0xc98d62,0xa66c46,0x7d4d32,0x5a3625,0xd8a47c];
const PELOS=[0,0x2b2529,0x3b261b,0x6e4527,0xa2582b,0xc99a4c,0xb9b4ae];
const OJOS=[0,0x4a2a16,0x8a5a26,0x4f7a3a,0x3f7fb8,0x6f7f8c];
const TELAS=[0,0xb3262f,0xe07b2a,0xe2b23c,0x3f8a4a,0x1f8f96,0x2f62c8,0x6d48a8,0xd05a8c,0x6b5140,0x3a3f4a];
const PEINADOS=[['propio','Natural'],['corto','Corto'],['lado','De lado'],['rulos','Rulos'],['cola','Cola baja'],['melena','Melena'],['trenza','Trenza'],['trenzas','Dos trenzas'],['mono','Moño'],['parado','Parado'],['chasquilla','Chasquilla']];
const BARBAS=[['','Sin barba'],['barba','Barba'],['chiva','Chiva']];
const GORRAS={criollo:[['','De tu clase'],['nada','Sin gorro'],['panuelo','Pañuelo'],['bonete','Bonete']],mapuche:[['','De tu clase'],['nada','Sin cintillo'],['trarilonko','Trarilonko'],['trariplata','De plata']]};
const CONTEXTURAS=['Mediana','Delgada','Fuerte'];
const ESTATURAS=['Mediana','Baja','Alta'],ESTATURA=[1,.94,1.06];
/* x: personaje listo (0 = ninguno, 1 = el arquero homenaje) */
const AP_MAX={x:2,p:PIELES.length,h:PEINADOS.length,c:PELOS.length,o:OJOS.length,b:BARBAS.length,g:4,t:TELAS.length,e:3,w:3};
/* deja solo números conocidos: sirve para partidas antiguas y para lo que mandan otros jugadores */
function limpiaAp(a){const o={};for(const k in AP_MAX){const v=a&&a[k];o[k]=Number.isInteger(v)&&v>=0&&v<AP_MAX[k]?v:0;}return o;}
/* el aspecto propio de un modelo (base) reemplaza a los 0: así cambia su cara sin tocar lo que se guarda */
const conBase=(model,ap)=>{const B=CUERPOS[model]&&CUERPOS[model].base,o={...ap};if(B)for(const k in B)if(!o[k])o[k]=B[k];return o;};
const natDe=model=>{const C=CUERPOS[model],B=C.base||{};return{piel:B.p?PIELES[B.p]:C.nat.piel,pelo:B.c?PELOS[B.c]:C.nat.pelo,ojos:B.o?OJOS[B.o]:C.nat.ojos};};
const rgbDe=hex=>[hex>>16&255,hex>>8&255,hex&255];

/* ---------- Colores: se tiñe conservando las sombras pintadas ---------- */
function tintar(o,d,S,model,t){const C=CUERPOS[model];if(!C)return;const piel=t.piel&&rgbDe(t.piel),pelo=t.pelo&&rgbDe(t.pelo),ojos=t.ojos&&rgbDe(t.ojos),np=rgbDe(C.nat.piel),ref=C.det?(rgbDe(C.nat.pelo).reduce((a,b)=>a+b)/765):.25,peloN=pelo||rgbDe(C.nat.pelo);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const q=(j*S+i)*4,r=o[q],g=o[q+1],b=o[q+2],M=Math.max(r,g,b),m=Math.min(r,g,b),c=M-m,x=i/S,y=j/S;
    if(C.det&&ojos){let dentro=9;for(const e of [C.ojos[0],C.ojos[1]])dentro=Math.min(dentro,Math.hypot(x-e[0],y-e[1])/C.ojos[2]);
      if(dentro<1){if(M<165&&dentro>.36){const k=clamp(.45+M/170,.5,1.25)*(dentro>.84?.55:1);for(let z=0;z<3;z++)d[q+z]=Math.min(255,ojos[z]*k);}continue;}}
    else if(C.det&&C.ojos.slice(0,2).some(e=>Math.hypot(x-e[0],y-e[1])<C.ojos[2]*1.5))continue;
    const h=c?(M===r?((g-b)/c+6)%6:M===g?(b-r)/c+2:(r-g)/c+4)/6:0,q2=C.es(h,M?c/M:0,M/255,x,y);if(!q2)continue;
    if(q2==='piel'){if(piel){const f=C.det?clamp((M/255-.4)/.1,0,1):1;for(let z=0;z<3;z++)d[q+z]=o[q+z]*(1-f+f*piel[z]/np[z]);}}
    else if(q2==='pelo'){if(t.manta&&y>.27){const w=rgbDe(t.manta);for(let z=0;z<3;z++)d[q+z]=w[z]*.6;}else if(pelo){const l=(r+g+b)/765,k=clamp(C.det?.72+(l-ref)*2.4:.65+l*1.6,.4,1.6);for(let z=0;z<3;z++)d[q+z]=Math.min(255,pelo[z]*k);}}
    else if(q2==='cinta'){if(t.cinta){const w=t.cinta==='piel'?(piel||np):peloN,k=t.cinta==='piel'?.97:.8+.12*Math.sin(x*520);for(let z=0;z<3;z++)d[q+z]=w[z]*k;}}
    else if(q2==='ojo'&&ojos)for(let z=0;z<3;z++)d[q+z]=ojos[z]*.5;}}

/* ---------- Cabeza sin el pelo del modelo: esos puntos se recogen al cráneo ---------- */
const SINPELO={};
function sinPelo(root,model){const C=CUERPOS[model];root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isSkinnedMesh||o.userData.ropa||!C.det&&!/Head/.test(o.name))return;const key=model+o.name;
    if(!SINPELO[key]){const S=512,cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d',{willReadFrequently:true});let img;MODELS[model].scene.traverse(q=>{if(q.isMesh&&q.material.map&&!img)img=q.material.map.image;});x.drawImage(img,0,0,S,S);const D=x.getImageData(0,0,S,S).data;
      const hb=o.skeleton.bones.findIndex(b=>b.name==='head'),M=new THREE.Matrix4().multiplyMatrices(o.skeleton.boneInverses[hb],o.bindMatrix),Mi=M.clone().invert(),g=o.geometry.clone(),P=g.attributes.position,U=g.attributes.uv,I=g.attributes.skinIndex,W=g.attributes.skinWeight,A=new Float32Array(P.count*3),v=new THREE.Vector3(),[rx,ry,rz,cy,cz]=C.craneo,K=C.k,mov=new Uint8Array(P.count),B=new Float32Array(P.count*3);
      for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);let w=0;for(let k=0;k<4;k++)if(I.getComponent(i,k)===hb)w+=W.getComponent(i,k);
        if(w>.35||C.det){const X=clamp(U.getX(i),0,.999),Y=clamp(U.getY(i),0,.999),q=((Y*S|0)*S+(X*S|0))*4,r=D[q],G=D[q+1],b=D[q+2],mx=Math.max(r,G,b),c=mx-Math.min(r,G,b),h=c?(mx===r?((G-b)/c+6)%6:mx===G?(b-r)/c+2:(r-G)/c+4)/6:0,e=C.es(h,mx?c/mx:0,mx/255,X,Y);
          v.applyMatrix4(M).divideScalar(K);v.y-=C.y;
          const cara=v.z>.13&&v.y<(C.det?C.rostro.ceja[1]+.035:C.frente-.04)&&Math.abs(v.x)<.2&&v.y>.0;/* cejas y ojos se quedan */
          if((e==='pelo'||e==='cinta'||!e&&w>.6&&(!C.det||v.y>.12))&&v.y>-.4&&Math.abs(v.x)<.34&&!cara){mov[i]=1;if(v.y<.1){const l=Math.hypot(v.x,v.z)||1,R=.115;if(l>R){v.x*=R/l;v.z*=R/l;}v.y=Math.max(v.y,-.02);}
            else{const dx=v.x/rx,dy=(v.y-cy)/ry,dz=(v.z-cz)/rz,l=Math.hypot(dx,dy,dz);if(l>1){v.x/=l;v.y=cy+(v.y-cy)/l;v.z=cz+(v.z-cz)/l;}}}
          if(C.ovalo&&w>.5&&v.z>-.03&&v.y<C.ovalo[1]&&v.y>-.06){/* mandíbula redonda, sin el bulto de las patillas */const [ow,oy,oh]=C.ovalo,lim=ow*Math.sqrt(Math.max(.2,1-((v.y-oy)/oh)**2)),e=Math.abs(v.x)-lim;if(e>0)v.x=Math.sign(v.x)*(lim+e*.15);}
          if(C.det&&!mov[i]&&v.z>.05&&v.y>C.rostro.ceja[1]+.03){/* frente lisa, sin los rizos del modelo */const l=Math.hypot(v.x/rx,(v.y-cy)/ry,(v.z-cz)/rz),k=clamp((v.y-C.rostro.ceja[1]-.03)/.04,0,1);if(l>1){const e=1+(1/l-1)*k;v.x*=e;v.y=cy+(v.y-cy)*e;v.z=cz+(v.z-cz)*e;}}
          v.toArray(B,i*3);v.y+=C.y;v.multiplyScalar(K).applyMatrix4(Mi);}
        v.toArray(A,i*3);}
      if(C.det){/* los puntos vecinos que quedaron afuera se acercan, para que no asomen picos */
        const id={},gr=new Int32Array(P.count),ix=g.index;let n=0;for(let i=0;i<P.count;i++){const k=P.getX(i)+','+P.getY(i)+','+P.getZ(i);gr[i]=id[k]??(id[k]=n++);}
        const pos=[],fijo=new Uint8Array(n).fill(1),movido=new Uint8Array(n),vec=Array.from({length:n},()=>new Set());
        for(let i=0;i<P.count;i++){const q=gr[i];if(!pos[q]||mov[i])pos[q]=[B[i*3],B[i*3+1],B[i*3+2]];if(mov[i])movido[q]=1;}
        for(let i=0;i<ix.count;i+=3){const a=gr[ix.getX(i)],b=gr[ix.getX(i+1)],c=gr[ix.getX(i+2)];vec[a].add(b).add(c);vec[b].add(a).add(c);vec[c].add(a).add(b);}
        let borde=movido;for(let k=0;k<2;k++){const m=new Uint8Array(borde);for(let q=0;q<n;q++)if(borde[q])for(const o of vec[q]){const p=pos[o];if(!m[o]&&p[1]<.16&&p[1]>-.16&&Math.hypot(p[0],p[2])<.32&&!(p[2]>.07&&Math.abs(p[0])<.17)){m[o]=1;fijo[o]=0;}}borde=m;}
        for(let k=0;k<14;k++)for(let q=0;q<n;q++)if(!fijo[q]){const s=[0,0,0];for(const o of vec[q])for(let z=0;z<3;z++)s[z]+=pos[o][z];for(let z=0;z<3;z++)pos[q][z]=s[z]/vec[q].size;}
        for(let i=0;i<P.count;i++){const q=gr[i];if(fijo[q]&&!movido[q])continue;v.fromArray(pos[q]);v.y+=C.y;v.multiplyScalar(K).applyMatrix4(Mi).toArray(A,i*3);}}
      if(C.det){/* luz pareja en la cara: las normales siguen un óvalo, y la nariz conserva parte de las suyas */const N=g.attributes.normal.clone(),n=new THREE.Vector3(),R=C.rostro,yc=(R.ceja[1]+R.menton)/2;
        for(let i=0;i<P.count;i++){v.fromArray(A,i*3).applyMatrix4(M).divideScalar(K);const k=clamp((v.y-R.menton+.005)/.03,0,1)*clamp((v.z+.06)/.06,0,1)*(Math.abs(v.x)>.25?0:1);let w=0;for(let j=0;j<4;j++)if(I.getComponent(i,j)===hb)w+=W.getComponent(i,j);if(!k||w<.5)continue;
          const nar=Math.exp(-((v.x/.06)**2)-((v.y-R.nariz)/.06)**2);n.fromBufferAttribute(N,i);v.set(v.x/.05,(v.y-yc)/.09,(v.z+.05)/.055).normalize().transformDirection(Mi);n.lerp(v,k*(.92-.45*nar)).normalize();N.setXYZ(i,n.x,n.y,n.z);}
        g.setAttribute('normal',N);}
      g.setAttribute('position',new THREE.BufferAttribute(A,3));SINPELO[key]=g;}
    o.geometry=SINPELO[key];});}

/* ---------- Peinados ---------- */
const PELO_MAT=new Map();
const peloMat=col=>{if(!PELO_MAT.has(col))PELO_MAT.set(col,new THREE.MeshToonMaterial({color:col,vertexColors:true,gradientMap:GRAD,side:THREE.DoubleSide}));return PELO_MAT.get(col);};
/* mechas: vetas claras y oscuras según el ángulo, con la raíz más oscura */
const EJE={caida:(x,y,z)=>Math.atan2(x,z),atras:(x,y,z,cy)=>Math.atan2(x,Math.max(.02,y-cy+.16)),lados:(x,y,z,cy)=>Math.atan2(z,Math.max(.02,y-cy+.2))};
const vetas=(n=26,k=.22,dir='caida',cy=.3)=>{const c=new THREE.Color();return(p,i)=>{const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,a=EJE[dir](x,y,z,cy);if(dir==='lados'&&Math.abs(x)<.012&&z>-.06&&y>cy)return c.setScalar(.42);/* partidura */return c.setScalar(clamp(.86+k*Math.sin(a*n+(dir==='caida'?y*9:0))*.5+.22*(y-.25),.55,1.2));};};
/* mechón: tubo aplanado que se afina, siguiendo una curva */
function mechon(P,pts,w,gr=.45,n=8,pico=0){const cur=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),t=new THREE.Vector3(),q=new THREE.Vector3(),l=new THREE.Vector3(),nn=new THREE.Vector3(),fuera=new THREE.Vector3();
  P.push(rp_pinta(sup(6,n,(u,v,o)=>{const s=1-v;cur.getPoint(s,q);cur.getTangent(s,t);fuera.set(q.x,q.y-.3,q.z).normalize();l.crossVectors(t,fuera).normalize();nn.crossVectors(l,t).normalize();const a=u*6.2832,R=w*(pico?Math.pow(1-s,.7):Math.pow(Math.max(0,1-s*s),.6))+.002;o.copy(q).addScaledVector(l,Math.cos(a)*R).addScaledVector(nn,Math.sin(a)*R*gr);}),vetas(9,.16)));}
/* casco de pelo: cubre el cráneo desde la línea del pelo hacia arriba. grosor(a,f): a es el ángulo (0 al frente), f la altura de 0 a 1 */
function casco(P,E,grosor,{raya=0,largo=null,n=26,k=.22,dir='caida',surco=.005}={}){const [rx,ry,rz,cy,cz]=E.craneo;
  const orilla=a=>{const s=Math.abs(a),pts=[[0,E.frente],[.45,E.frente+.004],[.85,E.frente-.035],[1.1,E.frente-.12],[1.22,E.frente-.215],[1.36,E.frente-.2],[1.62,E.frente-.17],[1.95,E.frente-.23],[2.3,E.frente-.33],[3.15,E.frente-.385]];
    for(let i=1;i<pts.length;i++)if(s<=pts[i][0]){const t=(s-pts[i-1][0])/(pts[i][0]-pts[i-1][0]);return pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t*t*(3-2*t);}return pts[pts.length-1][1];};
  const punto=(a,f,w,extra=0)=>{const y0=orilla(a),p0=Math.asin(clamp((y0-cy)/ry,-.98,.98)),p=p0+(1.5708-p0)*f,g=E.bajo&&f>.12?Math.min(.012,grosor(a,f)):grosor(a,f),e=Math.min(1,f*9+.12),ca=Math.cos(p),sp=Math.sin(p),G=g*e+.008+extra+(dir==='caida'?0:surco*e*Math.sin(n*EJE[dir](Math.sin(a)*ca*rx,cy+sp*ry,Math.cos(a)*ca*rz,cy))),bajo=p<0?1:0,R=bajo?Math.max(ca,.8):ca;
    const hun=raya&&!E.bajo?.018*Math.exp(-Math.pow((a-raya)*7*Math.max(.25,ca),2))*(f>.02?1:0):0;
    w.set(Math.sin(a)*R*(rx+G-hun),cy+Math.sin(p)*(ry+G-hun),cz+Math.cos(a)*R*(rz+G-hun));return w;};
  P.push(rp_pinta(sup(104,26,(u,v,w)=>punto((u-.5)*6.2832,v,w)),vetas(n,k,dir,cy)));
  if(largo){const A=largo.desde,w0=new THREE.Vector3();for(const s of [0]){P.push(rp_pinta(sup(64,14,(u,v,w)=>{const a=A+u*(6.2832-2*A),aa=a>3.1416?a-6.2832:a;punto(aa,.1,w0);const t=1-v,y1=largo.y+largo.onda*Math.sin(aa*13)*.5,yy=w0.y+(y1-w0.y)*t,l=Math.hypot(w0.x,w0.z-cz)||1,abre=1+(.03+largo.abre*Math.sin(t*2.4)+.012*Math.sin(aa*n))/l;w.set(w0.x*abre,yy,cz+(w0.z-cz)*abre);}),vetas(n,k)));}}
  return punto;}
function trenza(P,pts,r,n=11){const cur=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),q=new THREE.Vector3();for(let i=0;i<n;i++){const t=i/(n-1),R=r*(1-.35*t);cur.getPoint(t,q);for(const s of [-1,1])P.push(rp_pinta(new THREE.SphereGeometry(R,9,7).scale(.95,1.25,.8).rotateZ(s*.65).translate(q.x+s*R*.55,q.y+(s>0?R*.35:0),q.z),(p,k)=>new THREE.Color().setScalar(.78+.22*((k/3|0)%3)/2)));}return cur.getPoint(1);}
const CINTA_PELO=0xb3262f;
const PEINAR={
  corto(P,E){const pt=casco(P,E,(a,f)=>.02+.022*Math.sin(f*2.6));if(E.bajo)return;const w=new THREE.Vector3(),q=new THREE.Vector3(),m=new THREE.Vector3();
    /* mechones cortos en capas, peinados hacia adelante y un poco al lado; el flequillo apenas pasa la línea del pelo */
    for(let j=0;j<5;j++){const N=[13,13,11,9,6][j];for(let i=0;i<N;i++){const a=(i+.5*(j%2)-(N-1)/2)*(6.2832/N),fr=Math.abs(a)<1.1,f=[.24,.4,.56,.72,.88][j],t=fr?[.015,.16,.33,.5,.66][j]:[.05,.18,.34,.5,.66][j];
      pt(a,f,w,.004);pt(a+.1,(f+t)/2,m,.034+.006*Math.sin(i*2.3));pt(a+.2,t,q,fr&&j===0?.03:.016);mechon(P,[[w.x,w.y,w.z],[m.x,m.y,m.z],[q.x,q.y-(j===0&&fr?.012*(1+Math.sin(i*4)):0),q.z]],.062-.004*j,.38,7);}}},
  /* corto a los lados y arriba peinado hacia arriba, en puntas gruesas */
  parado(P,E){const pt=casco(P,E,(a,f)=>.006+.02*Math.min(1,f*1.5),{n:46,k:.14,surco:.002});if(E.bajo)return;const w=new THREE.Vector3(),c=new THREE.Vector3(0,E.craneo[3],E.craneo[4]),d=new THREE.Vector3();
    for(let j=0;j<6;j++){const N=[19,19,17,14,10,5][j],f=[.1,.32,.47,.62,.77,.92][j];for(let i=0;i<N;i++){const a=(i+.5*(j%2)-(N-1)/2)*(6.2832/N),fr=Math.max(0,Math.cos(a));if(j<2&&fr<.62)continue;/* los lados van cortos */const s=Math.sin(i*5.1+j*2.7),lado=1-fr*.6,L=(.062+.028*fr+.014*s)*(j===0?.8:1);
      pt(a,f,w,-.012);d.copy(w).sub(c).normalize();d.y+=.35+.75*fr;d.x+=.22+.16*s;d.z+=.18;d.normalize();const m=w.clone().addScaledVector(d,L*.55),q=w.clone().addScaledVector(d,L);q.x+=.012;q.z-=.012*lado;mechon(P,[[w.x,w.y,w.z],[m.x,m.y,m.z],[q.x,q.y,q.z]],.037,.6,7,1);}}},
  lado(P,E){const pt=casco(P,E,(a,f)=>.026+.024*Math.sin(Math.min(1,f*1.2)*2.4)+.012*Math.sin(a+.6)*(1-f),{raya:.6,n:24,dir:'lados'});if(E.bajo)return;const w=new THREE.Vector3(),q=new THREE.Vector3(),r=new THREE.Vector3();
    for(let i=0;i<7;i++){pt(.56,.1+i*.075,w,.004);pt(-.2-i*.13,.13+i*.06,q,.024);pt(-.98-i*.13,.04+i*.03,r,.018);mechon(P,[[w.x,w.y,w.z],[q.x,q.y,q.z],[r.x,r.y,r.z]],.05,.4,10);}
    for(let i=0;i<4;i++){pt(.66,.12+i*.13,w,.004);pt(.95+i*.05,.16+i*.06,q,.022);pt(1.25+i*.12,.03,r,.012);mechon(P,[[w.x,w.y,w.z],[q.x,q.y,q.z],[r.x,r.y,r.z]],.045,.4);}},
  rulos(P,E){const pt=casco(P,E,()=>.022);const w=new THREE.Vector3(),n=130;let s=7;const az=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<n;i++){const f=1-Math.sqrt((i+.5)/n),a=((i*2.39996)%6.2832)-3.1416;if(E.bajo&&f>.1)continue;pt(a,Math.max(.035,f),w,.018+az()*.014);const r=.032+az()*.02;
      P.push(rp_pinta(new THREE.TorusGeometry(r*.72,r*.55,6,9).rotateX(az()*6).rotateY(az()*6).translate(w.x,w.y,w.z),(p,k)=>new THREE.Color().setScalar(.74+.4*clamp((p.getY(k)-w.y)/r*.5+.5,0,1)*.8)));}},
  cola(P,E){casco(P,E,(a,f)=>.022+.014*Math.sin(f*3),{n:24,dir:'atras',surco:.007});const z=E.craneo[4]-E.craneo[2],y=E.frente-.33;
    for(const s of [-1,0,1])mechon(P,[[s*.02,y+.03,z-.01],[s*.045,y-.05,z-.075],[s*.035,y-.17,z-.075],[s*.012,y-.27,z-.05]],.05,.8,12);
    P.push(rp_pinta(new THREE.TorusGeometry(.04,.02,7,14).rotateX(1.2).translate(0,y-.0,z-.035),CINTA_PELO));for(const s of [-1,1])P.push(rp_pinta(new THREE.SphereGeometry(.035,8,6).scale(1.3,.7,.4).rotateZ(s*.4).translate(s*.05,y+.005,z-.055),CINTA_PELO));},
  melena(P,E){const y=E.frente,pt=casco(P,E,(a,f)=>.026+.02*Math.sin(f*2.7),{raya:.0001,largo:{desde:1.0,y:y-.52,abre:.04,onda:.03},n:22});if(E.bajo)return;const w=new THREE.Vector3(),q=new THREE.Vector3(),r=new THREE.Vector3();
    for(const s of [-1,1])for(let i=0;i<4;i++){pt(s*.1,.1+i*.14,w,.0);pt(s*(.62+i*.08),.12+i*.09,q,.016);pt(s*(1.04+i*.1),.03,r,.014);mechon(P,[[w.x,w.y,w.z],[q.x,q.y,q.z],[r.x,r.y,r.z],[r.x*1.03,r.y-.13,r.z*.98]],.05,.32,12);}},
  trenza(P,E){casco(P,E,(a,f)=>.02+.014*Math.sin(f*3),{raya:.0001,n:24,dir:'lados',surco:.006});const z=E.craneo[4]-E.craneo[2],y=E.frente-.33,f=trenza(P,[[0,y+.04,z-.0],[0,y-.06,z-.06],[0,y-.22,z-.075],[0,y-.42,z-.06]],.046,10);
    P.push(rp_pinta(new THREE.TorusGeometry(.026,.013,6,12).rotateX(1.57).translate(f.x,f.y-.035,f.z),CINTA_PELO));mechon(P,[[f.x,f.y-.03,f.z],[f.x,f.y-.07,f.z-.005],[f.x,f.y-.11,f.z+.005]],.035,.8);},
  trenzas(P,E){casco(P,E,(a,f)=>.02+.014*Math.sin(f*3),{raya:.0001,n:24,dir:'lados',surco:.006});const X=E.craneo[0],y=E.frente-.25;
    for(const s of [-1,1]){const f=trenza(P,[[s*(X+.0),y+.04,-.04],[s*(X+.035),y-.06,.02],[s*(X-.01),y-.2,.1],[s*(X-.04),y-.36,.17]],.038,10);P.push(rp_pinta(new THREE.TorusGeometry(.022,.012,6,12).rotateX(1.57).translate(f.x,f.y-.03,f.z),CINTA_PELO));mechon(P,[[f.x,f.y-.02,f.z],[f.x,f.y-.06,f.z],[f.x,f.y-.09,f.z+.005]],.03,.8);}},
  mono(P,E){casco(P,E,(a,f)=>.022+.016*Math.sin(f*3),{n:24,dir:'atras',surco:.007});const z=E.craneo[4]-E.craneo[2],y=E.bajo?E.frente-.22:E.frente+.02,q=new THREE.Color();
    P.push(rp_pinta(sup(28,14,(u,v,w)=>{const a=u*6.2832,b=(v-.5)*3.1416,R=.088*(1+.06*Math.sin(a*5+b*4));w.set(Math.cos(b)*Math.cos(a)*R,y+Math.cos(b)*Math.sin(a)*R,z-.045+Math.sin(b)*R*.8);}),(p,i)=>{const a=Math.atan2(p.getY(i)-y,p.getX(i)),l=Math.hypot(p.getY(i)-y,p.getX(i));return q.setScalar(.84+.2*Math.sin(a*3+l*60));}));
    P.push(rp_pinta(new THREE.TorusGeometry(.062,.014,6,20).translate(0,y,z-.0),CINTA_PELO));}
};
function peinar(root,def){const C=CUERPOS[def.model],e=def.peinado;if(!C||!PEINAR[e])return;sinPelo(root,def.model);const b=root.getObjectByName('head');if(!b)return;
  const r=def.ropa||{},bajo=!!r.gorro&&r.gorro!=='trarilonko',k='pelo'+def.model+e+bajo;
  if(!ROPA_GEO[k]){const P=[];PEINAR[e](P,{craneo:C.craneo,frente:C.frente,bajo});ROPA_GEO[k]=rp_junta(P);}
  const m=new THREE.Mesh(ROPA_GEO[k],peloMat(def.colorPelo??C.nat.pelo));m.scale.setScalar(C.k);m.position.y=C.y*C.k;m.name='pelo';m.userData.bordeFino=true;m.userData.pelo=true;b.add(m);}
/* trarilonko sobre los peinados de los modelos detallados: tejido, o de plata con colgantes */
GORROS_DET.trarilonko=(P,o)=>{const Y=.405,rx=.262*(o.ancho||1),rz=.27*(o.ancho||1);const nu=112,nv=6;let k=0;P.push(rp_pinta(sup(nu,nv,(u,v,w)=>{const a=u*6.2832;w.set(Math.sin(a)*rx,Y+(v-.5)*.066,.004+Math.cos(a)*rz);}),()=>{const t=k++>>1,c=t%nu,j=t/nu|0;/* zigzag tejido */return o.plata?PLATA:Math.abs(j-Math.abs(c%8-4)*1.1-.6)<1.1?BLANCO:0xc22f36;}));
  for(const s of [-1,1]){const pts=[];for(let i=0;i<32;i++){const a=i/32*6.2832;pts.push([Math.sin(a)*(rx+.002),Y+s*.033,.004+Math.cos(a)*(rz+.002)]);}P.push(rp_pinta(tubo(pts,.007,64,true),o.plata?PLATA:0x8a1f28));}
  if(o.plata)for(let i=0;i<9;i++){const a=(i-4)*.26;P.push(rp_pinta(new THREE.CylinderGeometry(.021,.021,.007,12).rotateX(1.5708).rotateY(a).translate(Math.sin(a)*(rx+.012),Y-.055,.004+Math.cos(a)*(rz+.012)),PLATA));}
  else for(const s of [-1,1])P.push(rp_pinta(new THREE.BoxGeometry(.03,.15,.01).rotateZ(s*.14).translate(s*.025,Y-.09,-rz-.012),0xc22f36));};

/* ---------- Une el aspecto elegido con la ropa de la clase ---------- */
function conAspecto(L,fac,gen,ap){const C=CUERPOS[L.model];if(!C||!ap&&!C.base)return L;ap=conBase(L.model,limpiaAp(ap));L=Object.assign({},L);const r=L.ropa=Object.assign({},L.ropa),M=fac==='mapuche',de=(M?GORRAS.mapuche:GORRAS.criollo)[ap.g][0],t={};
  if(ap.t){const c=TELAS[ap.t],cr=C.det&&M?new THREE.Color(c).lerp(new THREE.Color(0xffffff),.38).getHex():c;/* la manta es oscura de base */L.rules=(L.rules||[]).map((q,i)=>i<(C.det?2:1)?{...q,to:cr}:q);r.c=c;if(r.c2===c)r.c2=BLANCO;}
  if(de){delete r.plata;r.gorro=de==='nada'?undefined:de==='trariplata'?'trarilonko':de;if(de==='trariplata')r.plata=1;}
  const suelto=PEINADOS[ap.h][0];
  if(C.det&&M){/* este modelo trae el trarilonko tejido pintado sobre el pelo */if(suelto!=='propio'){t.cinta='piel';if(!de)r.gorro='trarilonko';if(L.rules&&L.rules[0])t.manta=L.rules[0].to;}else if(de==='nada'||de==='trariplata')t.cinta='pelo';else r.gorro=undefined;}
  if(r.gorro==='trarilonko'&&/corto|lado|rulos|melena/.test(suelto))r.ancho={lado:1.1,melena:1.07}[suelto]||1.15;
  if(ap.p)t.piel=PIELES[ap.p];if(ap.c)t.pelo=PELOS[ap.c];if(ap.o)t.ojos=OJOS[ap.o];const F={};for(const k of RASGOS)F[k]=ap[k];
  if(hayRostro(F)){L.rostro=F;Object.defineProperty(r,'rostro',{value:F});/* no enumerable: no cambia la clave de la ropa */if(C.det&&(F.j||F.q||F.m||F.d))t.rostro={...F,r:0,n:0};}
  if(Object.keys(t).length)L.tinte=t;
  if(suelto!=='propio'){L.peinado=suelto;if(C.det)L.tinte={...L.tinte,calvo:1};}L.colorPelo=ap.c?PELOS[ap.c]:C.nat.pelo;
  if(C.det&&gen!=='f'&&ap.b){r.barba=new THREE.Color(L.colorPelo).multiplyScalar(.85).getHex();if(BARBAS[ap.b][0]==='chiva')r.chiva=1;}
  L.h*=ESTATURA[ap.e];return L;}
