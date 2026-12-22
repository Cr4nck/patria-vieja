/* =========================================================
   LA CARA DEL JUGADOR: forma, ojos, cejas, nariz, boca y detalles.
   La forma y la nariz mueven los puntos de la malla. En los modelos detallados los ojos, las cejas y la boca
   están pintados, así que se estira la pintura; en los antiguos son piezas y se mueven igual que el resto.
   Ficha rostro de cada cuerpo, en medidas de la cabeza detallada (como k y craneo en CUERPOS):
     ojo [x,y]  ceja [x,y]  nariz y  boca y  menton y
     tx, ty     paso de la textura a la cabeza: x = tx[0]*u + tx[1]   (solo modelos detallados)
   ========================================================= */
CUERPOS.Vecino.rostro={ojo:[.083,.213],ceja:[.085,.272],nariz:.142,boca:.085,menton:-.02,tx:[2.6775,-.6722],ty:[-2.1827,.5867]};
CUERPOS.Mapuche.rostro={ojo:[.085,.286],ceja:[.093,.345],nariz:.21,boca:.15,menton:.025,tx:[2.8498,-.7158],ty:[-2.3051,.6776]};
CUERPOS.Rogue.rostro=CUERPOS.Mage.rostro={ojo:[.104,.188],ceja:[.1,.25],nariz:.152,boca:.07,menton:-.01};
/* Los números se guardan: agregar solo al final. */
const FORMAS=['Natural','Redonda','Alargada','Cuadrada','En punta'];
const OJOS_F=['Naturales','Grandes','Chicos','Rasgados','Alegres','Caídos'];
const CEJAS=['Naturales','Gruesas','Finas','Arqueadas','Firmes'];
const NARICES=['Natural','Chica','Ancha','Larga','Respingada'];
const BOCAS=['Natural','Sonriente','Seria','Chica','Labios gruesos','Con dientes'];
const DETALLES=['Nada','Pecas','Lunar','Cicatriz','Chapitas'];
Object.assign(AP_MAX,{r:FORMAS.length,j:OJOS_F.length,q:CEJAS.length,n:NARICES.length,m:BOCAS.length,d:DETALLES.length});
/* caras listas: un toque y después se ajusta lo que uno quiera */
const CARAS=[['Natural',{}],['Alegre',{r:1,j:4,q:3,n:1,m:1,d:4}],['Valiente',{r:3,j:3,q:4,n:2,m:2,d:3}],['Traviesa',{r:4,j:1,q:3,n:4,m:1,d:1}],['Serena',{r:2,j:5,q:2,n:3,m:3,d:2}],['Firme',{r:3,j:2,q:1,n:3,m:4}]];
const RASGOS=['r','j','q','n','m','d'];

/* qué hace cada opción: escala x, escala y, giro (hacia afuera), curva */
const OJO_T=[0,[1.38,1.38,0],[.74,.74,0],[1.2,.64,.14],[1.14,1.1,.27],[1.08,.9,-.27]];
const CEJA_T=[0,[1.08,1.7,0,0],[1,.55,0,0],[1.04,.95,0,.55],[1.06,1.25,.26,0]];
const BOCA_T=[0,[1.42,1.15,0,.42],[1.08,.95,0,-.32],[.72,1,0,0],[1.02,1.85,0,.05],[1,1,0,.3]];
const suaveR=(r,a=.55)=>r<=a?1:r>=1?0:(k=>k*k*(3-2*k))((1-r)/(1-a));
const campana=(x,c,s)=>Math.exp(-(((x-c)/s)**2));

/* borra pintura de una zona y la rellena con la piel de alrededor. m: 1 = borrar */
function rellenar(d,S,x0,y0,x1,y1,m){const w=x1-x0,h=y1-y0,A=new Float32Array(w*h*3),L=[];let n=0;const s=[0,0,0];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=j*w+i,p=((j+y0)*S+i+x0)*4;if(m[q]){if(i&&j&&i<w-1&&j<h-1)L.push(q);}else if(d[p]>150&&d[p]>d[p+2]*1.25){n++;for(let z=0;z<3;z++)s[z]+=d[p+z];}for(let z=0;z<3;z++)A[q*3+z]=d[p+z];}
  for(let q=0;q<m.length;q++)if(m[q])for(let z=0;z<3;z++)A[q*3+z]=s[z]/n;
  for(let k=0;k<50;k++)for(let e=0;e<L.length;e++){const q=L[k&1?L.length-1-e:e]*3;for(let z=0;z<3;z++)A[q+z]=(A[q-3+z]+A[q+3+z]+A[q-w*3+z]+A[q+w*3+z])/4;}
  for(const q of L){const p=(((q/w|0)+y0)*S+q%w+x0)*4;for(let z=0;z<3;z++)d[p+z]=A[q*3+z];}}
/* con otro peinado, la chasquilla y las patillas pintadas sobran (adelante y en los costados de atrás) */
function limpiarFrente(d,S,model){const C=CUERPOS[model],R=C&&C.rostro;if(!R||!R.tx)return;for(const at of [0,.5]){const X=u=>(u-at)*R.tx[0]+R.tx[1],U=x=>((x-R.tx[1])/R.tx[0]+at)*S|0,V=y=>(y-R.ty[1])/R.ty[0]*S|0,x0=Math.max(1,U(-.3)),x1=U(.3),y0=Math.max(1,V(at?.24:.56)),y1=V(R.menton-.03),w=x1-x0,h=y1-y0,m=new Uint8Array(w*h),g=S/1024*7|0;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const p=((j+y0)*S+i+x0)*4,x=Math.abs(X((i+x0)/S)),y=(j+y0)/S*R.ty[0]+R.ty[1];if(at?x<.12:y<R.ceja[1]+.032&&x<(y>R.boca+.07?.165:.105))continue;
    const r=d[p],G=d[p+1],b=d[p+2],M=Math.max(r,G,b),c=M-Math.min(r,G,b),H=c?(M===r?((G-b)/c+6)%6:M===G?(b-r)/c+2:(r-G)/c+4)/6:0,e=C.es(H,M?c/M:0,M/255,(i+x0)/S,(j+y0)/S);
    if(e==='pelo'||e==='cinta'||x>.15&&y>R.boca&&M>140&&c/M<.17)for(let a=-g;a<=g;a++)for(let q=-g;q<=g;q++){const Y=j+q,Z=i+a;if(Z>=0&&Y>=0&&Z<w&&Y<h)m[Y*w+Z]=1;}}
  rellenar(d,S,x0,y0,x1,y1,m);}}
/* sonrisa con dientes: borde de arriba y de abajo según t, de -1 a 1 */
const RISA={w:.082,arriba:t=>.004+.02*t*t,abajo:t=>.004+.02*t*t-.044*Math.pow(1-t*t,.7)};
function pintarRisa(d,S,R){const px=1/R.tx[0]*S,U=x=>(x-R.tx[1])*px,py=S/R.ty[0],V=y=>(y-R.ty[1])*py,x0=U(-.125)|0,x1=U(.125)|0,y0=V(R.boca+.036)|0,y1=V(R.boca-.055)|0,w=x1-x0,h=y1-y0,m=new Uint8Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(i+x0)/px+R.tx[1],y=(j+y0)/py+R.ty[1]-R.boca;if((x/.118)**2+((y-.004)/.024)**2<1)m[j*w+i]=1;}
  rellenar(d,S,x0,y0,x1,y1,m);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=(i+x0)/px+R.tx[1],y=(j+y0)/py+R.ty[1]-R.boca,t=x/RISA.w,p=((j+y0)*S+i+x0)*4;const pon=(c,a)=>{a=clamp(a,0,1);for(let z=0;z<3;z++)d[p+z]=d[p+z]*(1-a)+c[z]*a;};
    if(Math.abs(t)>=1){const e=Math.hypot(Math.abs(x)-RISA.w,y-.024);pon([120,58,48],(.0075-e)/.004);continue;}
    const a=RISA.arriba(t),b=RISA.abajo(t),D=Math.min(a-y,y-b);pon([158,74,66],(D+.0085)/.004);pon([92,34,34],(D+.001)/.0025);
    const diente=Math.min(a-.003-y,y-b-.0075);pon([250,246,236],diente/.003);if(diente>.002){const k=Math.abs(((x/.0165+.5)%1+1)%1-.5);pon([205,196,186],(k-.45)*9*(1-t*t));}}}

/* ---------- Pintura: se estira alrededor de cada rasgo ---------- */
function pintarRostro(d,S,model,F){const C=CUERPOS[model],R=C&&C.rostro;if(!R||!R.tx)return;const U=x=>(x-R.tx[1])/R.tx[0],V=y=>(y-R.ty[1])/R.ty[0],ax=1/R.tx[0],ay=1/-R.ty[0],Z=[];
  const zona=(x,y,rx,ry,T,lado,tope=0)=>T&&Z.push({x:U(x),y:V(y),rx:rx*ax,ry:ry*ay,sx:T[0],sy:T[1],g:(T[2]||0)*lado,c:T[3]||0,tope});
  for(const s of [-1,1]){zona(s*R.ojo[0],R.ojo[1],.068,.052,OJO_T[F.j],s,-.03*ay);zona(s*R.ceja[0],R.ceja[1],.082,.036,CEJA_T[F.q],s*-1,.018*ay);}
  zona(0,R.boca,.112,.05,BOCA_T[F.m],1);
  if(Z.length){const x0=Math.max(0,Math.min(...Z.map(z=>z.x-z.rx))*S|0),x1=Math.min(S-1,Math.max(...Z.map(z=>z.x+z.rx))*S+1|0),y0=Math.max(0,Math.min(...Z.map(z=>z.y-z.ry))*S|0),y1=Math.min(S-1,Math.max(...Z.map(z=>z.y+z.ry))*S+1|0),o=d.slice();
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const x=i/S,y=j/S;let qx=x,qy=y;
      for(const z of Z){const dx=x-z.x,dy=y-z.y,nx=dx/z.rx,ny=dy/z.ry,w=suaveR(Math.hypot(nx,ny));if(!w)continue;const co=Math.cos(z.g),si=Math.sin(z.g),cy=dy+(z.c?z.c*z.ry*(Math.abs(z.c)>.5?1-nx*nx*2.2:nx*nx*2.2-.35):0),a=(dx*co+cy*si)/z.sx,b0=(-dx*si+cy*co)/z.sy,b=z.tope>0?Math.min(b0,Math.max(dy,z.tope)):z.tope<0?Math.max(b0,Math.min(dy,z.tope)):b0;/* la ceja no copia pintura del ojo, ni al revés */qx+=(a-dx)*w;qy+=(b-dy)*w;}
      if(qx===x&&qy===y)continue;const X=clamp(qx*S,0,S-1.01),Y=clamp(qy*S,0,S-1.01),a=X|0,b=Y|0,f=X-a,g=Y-b,q=(j*S+i)*4,p=(b*S+a)*4;for(let k=0;k<3;k++)d[q+k]=(o[p+k]*(1-f)+o[p+4+k]*f)*(1-g)+(o[p+S*4+k]*(1-f)+o[p+S*4+4+k]*f)*g;}}
  if(F.m===5)pintarRisa(d,S,R);
  /* detalles de la piel, encima de todo */
  const gota=(x,y,rx,ry,col,k,duro)=>{const cx=U(x)*S,cy=V(y)*S,w=rx*ax*S,h=ry*ay*S;for(let j=Math.max(0,cy-h|0);j<=Math.min(S-1,cy+h+1);j++)for(let i=Math.max(0,cx-w|0);i<=Math.min(S-1,cx+w+1);i++){const r=Math.hypot((i-cx)/w,(j-cy)/h);if(r>=1)continue;const a=k*(duro?Math.min(1,(1-r)*3):(1-r)*(1-r*.4)),q=(j*S+i)*4;for(let z=0;z<3;z++)d[q+z]=d[q+z]*(1-a)+d[q+z]*col[z]*a;}};
  for(const [x,y,rx,ry,col,k,duro] of detalles(R,F.d))gota(x,y,rx,ry,col,k,duro);}
/* [x,y,ancho,alto,color que multiplica la piel,fuerza,borde duro] */
function detalles(R,d){const y=(R.ojo[1]+R.boca)/2+.005,L=[];
  if(d===1)for(const [x,q] of [[.052,.012],[.075,.02],[.1,.012],[.066,-.006],[.09,-.008],[.112,-.004],[.022,.022],[.04,.03]])for(const s of [-1,1])L.push([s*x+(s>0?.004:0),y+q*(s>0?1:.8),.0085,.0085,[.62,.45,.36],.85,1]);
  if(d===2)L.push([.072,R.boca+.026,.0105,.0105,[.3,.2,.17],.95,1]);
  if(d===3)for(let i=0;i<11;i++)L.push([-.118+i*.0052,y+.028-i*.0062,.0065,.0065,i%4===1?[.78,.52,.46]:[.62,.36,.33],.85,1]);
  if(d===4)for(const s of [-1,1])L.push([s*.1,y,.052,.044,[1.12,.6,.56],.75,0]);return L;}

/* ---------- Malla: forma de la cara y nariz (y ojos y cejas en los modelos antiguos) ---------- */
function moverPunto(v,R,F,pieza){const f=suaveR(clamp((.09-v.z)/.16,0,1),.01),t=(v.y-R.menton)/(R.ceja[1]-R.menton);
  if(f>0&&t>-.4){const abajo=t<0?1+t/.4:1,w=f*abajo,b=clamp(t,0,1);
    if(F.r===1){v.x*=1+w*.13*Math.sin(3.1416*clamp(t*.95+.08,0,1));v.z+=w*.012*campana(t,.35,.3);v.y+=w*.014*(1-b);}
    else if(F.r===2){v.x*=1-w*.09*(1-b*.6);v.y-=w*(R.tx?.048:.02)*(1-b);}
    else if(F.r===3){v.x*=1+w*.17*campana(t,.12,.3);v.y+=w*.006*(1-b);}
    else if(F.r===4){v.x*=1-w*.27*Math.pow(1-b,1.2)+w*.05*campana(t,.62,.22);v.y-=w*(R.tx?.02:.006)*(1-b);}}
  if(F.n&&v.z>.1){const y=(v.y-R.nariz)/(v.y>R.nariz?.075:.036),g=Math.exp(-((v.x/.058)**2)-y*y);
    if(F.n===1){v.z-=g*.03;v.x*=1-.36*g;}else if(F.n===2){v.x*=1+.68*g;v.z+=g*.006;}else if(F.n===3){v.z+=g*.036;v.y-=g*.02;v.x*=1-.08*g;}else if(F.n===4){v.z+=g*.014;v.y+=g*.027*(v.y<R.nariz+.02?1:.3);v.x*=1-.14*g;}}
  if(pieza){const T=pieza==='ojo'?OJO_T[F.j]:CEJA_T[F.q],c=pieza==='ojo'?R.ojo:R.ceja;if(T){const s=v.x<0?-1:1,g=(T[2]||0)*s*(pieza==='ojo'?1:-1),dx=v.x-s*c[0],dy=v.y-c[1],X=dx*T[0],Y=dy*T[1]+(T[3]?.022*(1-(dx/.055)**2):0);v.x=s*c[0]+X*Math.cos(g)-Y*Math.sin(g);v.y=c[1]+X*Math.sin(g)+Y*Math.cos(g);if(T[1]>1.2||T[0]>1.2)v.z+=.004;}}
  return v;}
const ROSTRO_GEO={},hayRostro=F=>!!F&&RASGOS.some(k=>F[k]);
const claveRostro=F=>RASGOS.map(k=>F[k]||0).join('');
function ponerRostro(root,def){const F=def.rostro,C=CUERPOS[def.model];if(!C||!hayRostro(F))return;const R=C.rostro,K=C.k,pint=F.j||F.q;
  if(F.r||F.n||!C.det&&pint)root.traverse(o=>{if(!o.isSkinnedMesh||o.userData.ropa||!C.det&&!/Head/.test(o.name))return;const key=def.model+o.name+(def.peinado?1:0)+F.r+F.n+(C.det?'':'-'+F.j+F.q);
    if(!ROSTRO_GEO[key]){const hb=o.skeleton.bones.findIndex(b=>b.name==='head'),M=new THREE.Matrix4().multiplyMatrices(o.skeleton.boneInverses[hb],o.bindMatrix),Mi=M.clone().invert(),g=o.geometry.clone(),P=g.attributes.position,U=g.attributes.uv,I=g.attributes.skinIndex,W=g.attributes.skinWeight,A=new Float32Array(P.count*3),v=new THREE.Vector3(),v0=new THREE.Vector3();
      for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);let w=0;for(let k=0;k<4;k++)if(I.getComponent(i,k)===hb)w+=W.getComponent(i,k);
        if(w>.05){v.applyMatrix4(M).divideScalar(K);v0.copy(v);let pieza=0;if(!C.det){const u=U.getX(i),y=U.getY(i);if(y<.25&&u>.25&&u<.375)pieza='ojo';else if(y<.25&&u>.125&&u<.25&&v.z>.14&&v.z<.232&&v.y>.222&&v.y<.28&&Math.abs(v.x)>.035&&Math.abs(v.x)<.165)pieza='ceja';}
          moverPunto(v,R,F,pieza);v.lerpVectors(v0,v,Math.min(1,w*1.2)).multiplyScalar(K).applyMatrix4(Mi);}
        v.toArray(A,i*3);}
      g.setAttribute('position',new THREE.BufferAttribute(A,3));ROSTRO_GEO[key]=g;}
    o.geometry=ROSTRO_GEO[key];});
  /* los modelos antiguos no tienen boca ni manchas pintadas: van como piezas chicas pegadas a la cara */
  if(!C.det&&(F.m||F.d)){const b=root.getObjectByName('head'),k='rasgos'+def.model+F.r+F.n+F.m+F.d;if(!ROPA_GEO[k]){const z=frenteZ(def.model),P=[],v=new THREE.Vector3(),en=(x,y,e)=>{v.set(x,y,z(x,y));moverPunto(v,R,F);return[v.x,v.y,v.z+e];};
      if(F.m===5){for(const [g,e,c] of [[.006,.002,0x8a3f38],[-.003,.006,BLANCO]])P.push(rp_pinta(sup(16,5,(u,v,o)=>{const t=(u*2-1)*.995,a=RISA.arriba(t)+g,b=Math.min(a-.001,RISA.abajo(t)-g);o.set(...en(t*(RISA.w*.8+g),R.boca-.004+b+(a-b)*v,e));}),c));}
      else if(F.m){const T=BOCA_T[F.m],w=.042*T[0],pts=[];for(let i=0;i<=12;i++){const t=i/6-1;pts.push(en(t*w,R.boca+T[3]*.045*(t*t-.4),.002));}P.push(rp_pinta(tubo(pts,.0045*T[1],24),0x8a3f38));}
      for(const [x,y,rx,ry,col,,duro] of detalles(R,F.d)){const q=en(x,y,.0025),n=new THREE.Vector3(q[0]*.9,0,q[2]+.04).normalize();P.push(rp_pinta(new THREE.CircleGeometry(1,12).scale(rx*(duro?.8:F.d===4?.62:.5),ry*(duro?.8:F.d===4?.5:.5),1).lookAt(n).translate(q[0]+n.x*.002,q[1],q[2]+(F.d===4?.004:.001)),F.d===4?0xf09a86:F.d===3?0xb8685a:F.d===2?0x4a2a22:0xb07850));}
      ROPA_GEO[k]=rp_junta(P);}
    const m=new THREE.Mesh(ROPA_GEO[k],ROPA_MAT);m.scale.setScalar(K);m.userData.sinBorde=true;m.name='rasgos';b.add(m);}}
/* altura de la cara vista de frente, para apoyar cosas en ella */
const FRENTE_Z={};
function frenteZ(model){if(FRENTE_Z[model])return FRENTE_Z[model];const C=CUERPOS[model],s=MODELS[model].scene,T=[];s.updateMatrixWorld(true);
  s.traverse(o=>{if(!o.isSkinnedMesh||!C.det&&!/Head/.test(o.name))return;const hb=o.skeleton.bones.findIndex(b=>b.name==='head'),M=new THREE.Matrix4().multiplyMatrices(o.skeleton.boneInverses[hb],o.bindMatrix),P=o.geometry.attributes.position,ix=o.geometry.index,v=k=>new THREE.Vector3().fromBufferAttribute(P,ix.getX(k)).applyMatrix4(M).divideScalar(C.k);
    for(let i=0;i<ix.count;i+=3){const t=[v(i),v(i+1),v(i+2)];if(t.some(q=>q.z>.05))T.push(t);}});
  const R=new THREE.Ray(new THREE.Vector3(),new THREE.Vector3(0,0,-1)),q=new THREE.Vector3();return FRENTE_Z[model]=(x,y)=>{R.origin.set(x,y,1);let z=-1;for(const t of T)if(R.intersectTriangle(t[0],t[1],t[2],false,q))z=Math.max(z,q.z);return z<0?.22:z;};}
/* la barba sigue la forma de la cara */
function barbaRostro(P,model,F){if(!F||!(F.r||F.n))return;const R=CUERPOS[model].rostro,v=new THREE.Vector3(),G={r:F.r,n:0};for(const g of P){const p=g.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);moverPunto(v,R,G);p.setXYZ(i,v.x,v.y,v.z);}}}

/* ---------- Dibujos para elegir ---------- */
function dibujoCara(F,piel,pelo,ojos,K){const h=c=>'#'+new THREE.Color(c).getHexString(),n=(a,i,z=0)=>a[i]?a[i][z]:1,
    cara=['M20 34C20 58 33 71 45 71S70 58 70 34C70 12 20 12 20 34Z','M16 36C14 58 30 70 45 70S76 58 74 36C73 12 17 12 16 36Z','M22 32C21 58 35 77 45 77S69 58 68 32C68 11 22 11 22 32Z','M19 32C18 52 21 66 32 70C40 72 50 72 58 70C69 66 72 52 71 32C70 12 20 12 19 32Z','M18 32C18 50 36 73 45 75C54 73 72 50 72 32C72 11 18 11 18 32Z'][F.r];
  const oj=OJO_T[F.j]||[1,1,0],ce=CEJA_T[F.q]||[1,1,0,0],bo=BOCA_T[F.m]||[1,1,0,.1];
  const ojo=s=>`<g transform="translate(${45+s*11.5} 38) rotate(${-s*oj[2]*57}) scale(${oj[0]} ${oj[1]})"><ellipse rx="5.6" ry="5.4" fill="#fff"/><circle r="3.6" fill="${h(ojos)}"/><circle r="1.7" fill="#1a1210"/></g>`;
  const cej=s=>`<path transform="translate(${45+s*11.5} 28) rotate(${s*ce[2]*57})" d="M${-7*ce[0]} 1Q0 ${-3-ce[3]*8} ${7*ce[0]} 1" fill="none" stroke="${h(pelo)}" stroke-width="${3*ce[1]}" stroke-linecap="round"/>`;
  const na=['M45 42Q49 51 44 52','M45 46Q47.500 51 44 51.500','M45 42L45 47M38.500 51Q41 54.500 45 52.500Q49 54.500 51.500 51','M45 40Q53 53 43 55','M44 42Q46 47 51 48Q49 53 43 52'][F.n],w=8.5*bo[0],c=F.m===0?3:bo[3]*(bo[3]<0?9:20);
  const de=['',[[-15,49],[-11,51],[-13,46],[15,49],[11,51],[13,46]].map(p=>`<circle cx="${45+p[0]}" cy="${p[1]}" r="1.300" fill="#8a4a2a"/>`).join(''),'<circle cx="55" cy="56" r="1.900" fill="#3a1f18"/>','<path d="M27 43L35 54M28 50L33 46" stroke="#a04a40" stroke-width="1.800" stroke-linecap="round"/>','<ellipse cx="29" cy="50" rx="6" ry="4.500" fill="#f0604a" opacity=".5"/><ellipse cx="61" cy="50" rx="6" ry="4.500" fill="#f0604a" opacity=".5"/>'][F.d];
  return `<svg viewBox="10 6 70 74" aria-hidden="true"><path d="M13 42C8 4 82 4 77 42L70 40L20 40Z" fill="${h(pelo)}"/><path d="${cara}" fill="${h(piel)}"/><path d="M19 30C24 14 66 14 71 30C60 22 32 22 19 30Z" fill="${h(pelo)}"/>${ojo(-1)}${ojo(1)}${cej(-1)}${cej(1)}<path d="${na}" fill="none" stroke="#0005" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>${F.m===5?'<path d="M35 57Q45 60 55 57Q53 67 45 67Q37 67 35 57Z" fill="#fff" stroke="#8a3f38" stroke-width="2" stroke-linejoin="round"/>':`<path d="M${45-w} ${60-c/2}Q45 ${60+c} ${45+w} ${60-c/2}" fill="none" stroke="#8a3f38" stroke-width="${2.2*Math.max(1,bo[1]*1.1)}" stroke-linecap="round"/>`}${de}</svg>`;}
