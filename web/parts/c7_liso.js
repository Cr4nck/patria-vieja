/* =========================================================
   ESTILO LISO: personajes hechos por código, en dos tonos y sin texturas de foto.
   Usan los huesos del modelo Vecino, así que sirven las animaciones y las armas de siempre.
   Cómo se arma uno: ver docs/PERSONAJES.md. En corto, es un dato así:
     {model:'Vecino', h:1.84, weapon:'sword', liso:{
        cuerpo:{edad:'nino|joven|adulto|viejo', ancho:1, mujer:0},
        cara:{piel, ojos, r,j,q,n,m,d (rasgos, ver c6_rostro), barba:'barba|chiva|bigote|patillas'},
        pelo:{estilo, color}, gorro:{gorro:'bicornio', ...},
        ropa:[['camisa',{c,c2}],['chaleco',{c,borde}],...] }}      (de adentro hacia afuera)
   Para agregar una prenda, un peinado o un gorro basta con sumarlo a PRENDAS, PELOS_LISOS o GORROS_DET desde otro archivo.
   ========================================================= */
const AMARRAS={};/* cintas de los peinados, por nombre: van con su propio color */
let CAL=1;/* cuánto detalle lleva la malla: 1 en primer plano, menos para los que se ven de lejos */
const vec3=(x,y,z)=>new THREE.Vector3(x,y,z),paso=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},gau=(x,s)=>Math.exp(-(x/s)*(x/s));
const supL=(nu,nv,f)=>sup(Math.max(4,Math.round(nu*CAL)),Math.max(2,Math.round(nv*CAL)),f);
const bolaL=(x,y,z,a,b,c)=>new THREE.SphereGeometry(1,Math.max(8,18*CAL|0),Math.max(6,12*CAL|0)).scale(a,b??a,c??a).translate(x,y,z);
/* dos tonos lisos, luz y sombra, con el corte apenas suavizado */
const GRAD_LISO=(()=>{const n=128,d=new Uint8Array(n);for(let i=0;i<n;i++){const t=clamp((i/(n-1)-.55)/.035,0,1);d[i]=70+185*t*t*(3-2*t);}const t=new THREE.DataTexture(d,n,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;})();
const LISO_MAT=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD_LISO,side:THREE.DoubleSide}),LISO_M={},LISO_G={};
const matLiso=(k,f)=>LISO_M[k]??(LISO_M[k]=f()),geoLiso=(k,f)=>LISO_G[k+'|'+CAL]??(LISO_G[k+'|'+CAL]=indexar(f()));

/* ---------- Cabeza ---------- */
const CAB={cy:.29,arriba:.3,abajo:.312,x:.25,z:.238,zb:.262,ojo:[.094,.232],ceja:[.097,.302],nariz:.158,boca:.09};
/* forma: [ancho de mejillas, ancho de mandíbula, largo del mentón, cara más angosta] */
const FORMA_L=[[.15,0,0,0],[.2,.06,-.012,-.02],[.07,-.02,.03,.05],[.12,.2,.004,0],[.12,-.16,.018,0]];
/* nariz: [saliente, ancho, alto, altura, puente] */
const NARIZ_L=[[.04,.046,.036,.158,.012],[.026,.036,.03,.16,.006],[.038,.062,.036,.156,.012],[.054,.04,.046,.15,.022],[.042,.038,.03,.166,.004]];
function cabPunto(a,p,w,extra=0,F={}){const s=Math.sin(p),c=Math.pow(Math.max(0,Math.cos(p)),.86),[mj,md,mt,an]=FORMA_L[F.r||0],[ns,nx,ny,ny0,np]=NARIZ_L[F.n||0],f=Math.cos(a),ad=F.edad==='adulto'||F.edad==='viejo';
  const y=CAB.cy+s*(s>0?CAB.arriba:CAB.abajo+mt+(ad?.014:0)),mej=1+(mj-(F.mujer?.03:0))*gau(s+.56,.3)+(md+(ad&&!F.mujer?.07:0))*gau(s+.86,.16)-an,X=CAB.x*c*mej,Z=(f>0?CAB.z:CAB.zb)*c*(f>0?1+.24*gau(s+.8,.3):1);
  let x=Math.sin(a)*X,z=f*Z;if(f>0)z+=(1-Math.abs(Math.sin(a)))*0;
  if(extra){const l=Math.hypot(x,(y-CAB.cy)*.8,z)||1,e=1+extra/l;return w.set(x*e,CAB.cy+(y-CAB.cy)*(1+extra/.3*Math.abs(s)),z*e);}
  if(f>0&&!F.lisa){z+=ns*gau(x,nx)*gau(y-ny0,ny)+np*gau(x,.026)*gau(y-.215,.05);
    z+=.016*gau(x,.085)*gau(y-CAB.boca,.042)+.012*gau(x,.07)*gau(y-.012,.035);z-=.012*(gau(x-CAB.ojo[0],.05)+gau(x+CAB.ojo[0],.05))*gau(y-CAB.ojo[1],.045);}
  return w.set(x,y,z);}
const CAB_UV=[.32,.64];/* medio ancho y alto que cubre el dibujo */
function geoCabeza(F){const nu=Math.round(84*Math.max(.7,CAL)),nv=Math.round(58*Math.max(.7,CAL)),g=sup(nu,nv,(u,v,w)=>{const t=u*2-1,a=Math.sign(t)*Math.pow(Math.abs(t),1.35)*Math.PI;cabPunto(a,(v-.5)*Math.PI,w,0,F);}),P=g.attributes.position,U=g.attributes.uv,N=g.attributes.normal,A=vec3();
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);U.setXY(i,z<-.02?(x<0?.002:.998):.5+x/CAB_UV[0]/2,clamp((y+.04)/CAB_UV[1],0,1));}
  for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,n=vec3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(b,n.x,n.y,n.z);}
  /* luz pareja: las normales siguen la forma redonda, y la nariz casi no corta la sombra */
  for(let i=0;i<P.count;i++){const y=P.getY(i),z=P.getZ(i);if(z<0)continue;const n=vec3(P.getX(i)/.066,(y-CAB.cy)/.11,z/.052).normalize();A.fromBufferAttribute(N,i).lerp(n,.78).normalize();N.setXYZ(i,A.x,A.y,A.z);}
  return g;}
const mez=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
/* ojos: [ancho, alto, giro, tamaño del iris]; cejas: [largo, grosor, giro, curva] */
const OJO_L=[[1,.93,0,1],[1.14,1.16,0,1.12],[.86,.82,0,.92],[1.08,.7,.1,.96],[1.04,1,.13,1.02],[1.04,.88,-.14,1]];
const CEJA_L=[[1,1,0,0],[1.08,1.5,0,0],[.98,.55,0,.004],[1,.85,.05,.014],[1.04,1.25,-.24,-.004]];
function dibujarCabeza(C,tam=1024){const {piel,pelo,ojos}=C,S=tam,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),k=S/CAB_UV[1],hx=n=>'#'+new THREE.Color(n).getHexString(),viejo=C.edad==='viejo',ad=viejo||C.edad==='adulto';
  g.fillStyle=hx(piel);g.fillRect(0,0,S,S);g.setTransform(k,0,0,-k,S/2,S-.04*k);g.lineCap=g.lineJoin='round';
  const mancha=(x,y,rx,ry,col,a)=>{g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1),R=new THREE.Color(col).getStyle().match(/\d+/g).join(','),r=t=>`rgba(${R},${t})`;q.addColorStop(0,r(a));q.addColorStop(.5,r(a*.55));q.addColorStop(1,r(0));g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();};
  const linea=(col,w,f)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();f();g.stroke();};
  const som=mez(piel,0x7a3418,.42),osc=mez(piel,0x4a1c10,.72),lab=C.mujer?mez(piel,0xb8323e,.62):'#8c3f38',ny=NARIZ_L[C.n||0][3]-.158,na=NARIZ_L[C.n||0][1]/.046;
  for(const s of [-1,1])mancha(s*.142,.13,.055,.04,0xe0604a,C.d===4?.62:ad&&!C.mujer?.14:.26);mancha(0,.15+ny,.05,.03,0xd8624a,.18);
  mancha(0,.128+ny,.05*na,.016,som,.6);for(const s of [-1,1]){g.fillStyle=osc;g.globalAlpha=.75;g.beginPath();g.ellipse(s*.0185*na,.1335+ny,.0085,.0042,s*.35,0,7);g.fill();g.globalAlpha=1;}
  if(C.v){/* costado, punta y aletas de la nariz */const y0=.158+ny;g.save();g.globalAlpha=.5;g.fillStyle=som;g.beginPath();g.moveTo(.016,.262);g.bezierCurveTo(.02,.22,.022,y0+.03,.036*na,y0-.004);g.bezierCurveTo(.03*na,y0-.02,.02,y0-.012,.016,y0+.006);g.bezierCurveTo(.012,.21,.011,.23,.016,.262);g.fill();g.restore();
    for(const s of [-1,1])linea(osc,.0042,()=>{g.moveTo(s*.034*na,y0+.008);g.quadraticCurveTo(s*.045*na,y0-.012,s*.031*na,y0-.021);});mancha(-.004,y0+.012,.016,.013,0xffffff,.5);mancha(-.004,.215,.007,.04,0xffffff,.22);}
  const O=OJO_L[C.j||0],E=CEJA_L[C.q||0];
  for(const s of [-1,1]){g.save();g.translate(s*CAB.ojo[0],CAB.ojo[1]);g.scale(s*O[0]*1.02,O[1]);mancha(0,.006,.066,.056,som,.3);g.rotate(O[2]);
    const forma=()=>{g.beginPath();g.moveTo(-.047,-.008);g.bezierCurveTo(-.034,.036,.022,.045,.05,.005);g.bezierCurveTo(.036,-.026,-.02,-.034,-.047,-.008);g.closePath();};
    forma();g.fillStyle='#fffdf8';g.fill();g.save();g.clip();g.save();g.scale(O[3]/O[0],O[3]/O[1]);
    const ir=g.createRadialGradient(0,-.008,.004,0,.002,.033);ir.addColorStop(0,mez(ojos,0xe0a868,.4));ir.addColorStop(.7,hx(ojos));ir.addColorStop(1,mez(ojos,0,.6));g.fillStyle=ir;g.beginPath();g.arc(0,.003,.032,0,7);g.fill();g.fillStyle='#120a08';g.beginPath();g.arc(0,.003,.0165,0,7);g.fill();g.restore();
    g.fillStyle='rgba(40,16,10,.28)';g.beginPath();g.ellipse(0,.04,.06,.02,0,0,7);g.fill();g.restore();
    g.fillStyle='#fff';g.beginPath();g.arc(-s*.011,.015,.0088,0,7);g.fill();g.globalAlpha=.75;g.beginPath();g.arc(s*.012,-.009,.0045,0,7);g.fill();g.globalAlpha=1;
    g.fillStyle='#1c100d';g.beginPath();g.moveTo(-.049,-.01);g.bezierCurveTo(-.036,.038,.022,.047,.052,.004);g.lineTo(C.mujer?.066:.057,C.mujer?.02:.011);g.bezierCurveTo(.028,C.mujer?.064:.058,-.038,.05,-.049,-.01);g.fill();
    if(C.mujer)for(const [x,y,l] of [[.042,.022,.017],[.028,.036,.013]])linea('#1c100d',.005,()=>{g.moveTo(x,y);g.lineTo(x+l,y+l*.8);});
    linea(som,.0035,()=>{g.moveTo(-.03,-.0265);g.quadraticCurveTo(.006,-.036,.037,-.016);});if(viejo)for(const d of [0,1])linea(som,.0035,()=>{g.moveTo(.06,-.002-d*.014);g.lineTo(.078,.004-d*.022);});
    g.restore();
    g.save();g.translate(s*CAB.ceja[0],CAB.ceja[1]+(C.j===1?.01:0));g.scale(s*E[0],1);g.rotate(E[2]);const t=E[1]*(C.mujer?C.v?.74:.62:1),u=E[3];g.fillStyle=mez(pelo,0x000000,.15);g.beginPath();g.moveTo(-.055,-.004*t);g.bezierCurveTo(-.05,.02*t+u*.5,-.01,.028*t+u,.03,.021*t+u);g.quadraticCurveTo(.054,.014*t+u*.6,.068,-.01);g.quadraticCurveTo(.042,-.003*t+u,.016,-.006*t+u);g.bezierCurveTo(-.012,-.006*t+u,-.034,-.01*t+u*.5,-.047,-.016*t);g.quadraticCurveTo(-.057,-.015*t,-.055,-.004*t);g.fill();if(C.v)for(let i=0;i<7;i++){const x=-.04+i*.014;linea(mez(pelo,0xc09070,.07),.0022,()=>{g.moveTo(x,-.006*t+u*.6);g.lineTo(x+.013,.013*t+u*.8-i*.0008);});}g.restore();}
  /* boca */
  g.save();g.translate(0,CAB.boca-.002);if(C.ms)g.scale(C.ms,C.ms);const m=C.m||0;mancha(0,-.05,.04,.011,som,.45);
  if(m===5||m===1&&0){const B=()=>{g.beginPath();g.moveTo(-.07,.016);g.bezierCurveTo(-.04,.004,.04,.004,.07,.016);g.bezierCurveTo(.056,-.03,.026,-.039,0,-.039);g.bezierCurveTo(-.026,-.039,-.056,-.03,-.07,.016);g.closePath();};
    B();g.fillStyle='#7a2a2c';g.fill();g.save();g.clip();g.fillStyle='#fffaf0';g.beginPath();g.moveTo(-.08,.03);g.lineTo(.08,.03);g.lineTo(.066,.002);g.bezierCurveTo(.04,-.027,-.04,-.027,-.066,.002);g.fill();g.fillStyle='#d9686a';g.beginPath();g.ellipse(0,-.043,.03,.012,0,0,7);g.fill();for(let i=-3;i<=3;i++)linea('rgba(150,120,110,.3)',.0016,()=>{g.moveTo(i*.0155,.02);g.lineTo(i*.0148,-.02);});g.restore();B();g.strokeStyle=lab;g.lineWidth=C.mujer?.0075:.0055;g.stroke();}
  else{const [w,cu,gr]=[[.04,-.011,.006],[.056,-.022,.0065],[.042,.007,.006],[.026,-.006,.006],[.042,-.01,.006]][m];if(m===4||C.mujer){const G=m===4?1.25:.9;g.fillStyle=m===4&&!C.mujer?mez(piel,0xa8483c,.55):lab;g.beginPath();g.moveTo(-w,0);g.bezierCurveTo(-w*.5,cu*.3+.011*G,-w*.15,cu+.018*G,0,cu*.7+.011*G);g.bezierCurveTo(w*.15,cu+.018*G,w*.5,cu*.3+.011*G,w,0);g.bezierCurveTo(w*.5,cu*1.6-.016*G,-w*.5,cu*1.6-.016*G,-w,0);g.fill();}
    linea(m===4||C.mujer?'#6e2628':lab,gr,()=>{g.moveTo(-w,0);g.quadraticCurveTo(0,cu*2,w,0);});}
  if(C.v&&m!==5){mancha(0,-.036,.03,.008,som,.35);if(m===4||C.mujer)mancha(-.008,-.016,.014,.005,0xffffff,.45);}
  const bx=[.043,.06,.046,.03,.046,.072][m],by=m===5?.016:0;if(m!==2)for(const s of [-1,1])linea(som,.0045,()=>{g.moveTo(s*bx,by+.01);g.quadraticCurveTo(s*(bx+.01),by,s*(bx+.004),by-.01);});g.restore();
  if(viejo)for(const s of [-1,1]){linea(som,.005,()=>{g.moveTo(s*.05,.145);g.quadraticCurveTo(s*.085,.12,s*.09,.085);});linea(som,.004,()=>{g.moveTo(s*.012,.36);g.quadraticCurveTo(s*.05,.368,s*.09,.358);});}
  /* detalles */
  const pto=(x,y,r,col,a)=>{g.globalAlpha=a;g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1;};
  if(C.d===1)for(const [x,y] of [[.075,.158],[.1,.168],[.125,.158],[.09,.143],[.115,.14],[.14,.147],[.05,.165]])for(const s of [-1,1])pto(s*x+(s>0?.003:0),y+(s>0?0:.002),.0052,mez(piel,0x8a3c18,.55),.9);
  if(C.d===2)pto(.082,.112,.0072,'#3a1f18',1);
  if(C.d===3){linea(mez(piel,0xa03028,.55),.0085,()=>{g.moveTo(-.158,.172);g.lineTo(-.108,.112);});for(const t of [.3,.65])linea(mez(piel,0xa03028,.5),.005,()=>{const x=-.158+.05*t,y=.172-.06*t;g.moveTo(x-.011,y-.009);g.lineTo(x+.011,y+.009);});}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
/* barba: una capa lisa que sigue la cara, con la boca libre */
function barbaLisa(P,tipo,F){const w=vec3(),chi=tipo==='chiva',A=chi?.42:tipo==='patillas'?1.6:1.62,col=new THREE.Color();
  if(tipo!=='patillas'&&tipo!=='bigote')P.push(rp_pinta(supL(48,16,(u,v,o)=>{const a=(u*2-1)*A,s=Math.abs(a),y1=chi?.056:s<.4?.062-.0*s:.062+.15*paso(.4,1.5,s),y0=-.028+.05*paso(.3,1.5,s),y=y0+(y1-y0)*v,p=Math.asin(clamp((y-CAB.cy)/CAB.abajo,-1,1)),or=Math.min(1,v*5+.3,(1-v)*6,(1-Math.abs(u*2-1))*8);cabPunto(a,p,o,0,{...F,lisa:1});const l=Math.hypot(o.x,o.z)||1,e=1+(-.008+or*(.026+.014*gau(a,.5)*(1-v)))/l;o.x*=e;o.z*=e;o.y-=.02*gau(a,.45)*(1-v);}),(p,i)=>col.setScalar(p.getY(i)>.03?1:.9)));
  if(tipo==='patillas')for(const s of [-1,1])P.push(rp_pinta(supL(8,12,(u,v,o)=>{const a=s*(1.12+.4*u*(1-.3*v)),y=.06+.19*v,p=Math.asin(clamp((y-CAB.cy)/CAB.abajo,-1,1));cabPunto(a,p,o,0,{...F,lisa:1});const l=Math.hypot(o.x,o.z),e=1+(-.006+.026*Math.min(1,u*5,(1-u)*5,v*6+.2))/l;o.x*=e;o.z*=e;}),0xffffff));
  if(tipo!=='patillas')for(const s of [-1,1]){const q=[];for(const [x,y] of [[.004,.124],[.035,.122],[.066,.108],tipo==='bigote'?[.09,.116]:[.078,.07]]){const p=Math.asin((y-CAB.cy)/CAB.abajo);let a=0;for(let i=0;i<12;i++){cabPunto(a,p,w,0,F);a+=(x-w.x)*3;}cabPunto(a,p,w,0,F);q.push(vec3(s*w.x,w.y,w.z+.008));}mecha(P,q,.017,.7,.95);}}
/* ---------- Pelo ----------
   mecha: cinta gruesa que sigue una curva y termina en punta (pico) o redonda */
function mecha(P,pts,w,gr=.4,k0=.9,pico=1){const cur=new THREE.CatmullRomCurve3(pts),t=vec3(),q=vec3(),l=vec3(),n=vec3(),o0=vec3(0,CAB.cy,-.01),col=new THREE.Color();
  const g=supL(9,12,(u,v,o)=>{const s=1-v;cur.getPoint(s,q);cur.getTangent(s,t);n.copy(q).sub(o0);if(q.y<.1)n.y*=.2;n.normalize();l.crossVectors(t,n).normalize();n.crossVectors(l,t).normalize();const R=w*(s<.45?.55+.45*Math.sin(s/.45*1.5708):Math.pow(Math.max(0,1-((s-.45)/.55)**(pico?1.8:5)),pico?.8:.5))+.0006,A=u*6.2832,c=Math.cos(A);o.copy(q).addScaledVector(l,Math.sign(c)*Math.pow(Math.abs(c),.8)*R).addScaledVector(n,Math.sin(A)*R*gr);});
  P.push(rp_pinta(g,(p,i)=>col.setScalar(k0*(.86+.4*clamp((p.getY(i)-.42)/.24,0,1)))));}
const LINEA_H=[[0,.412],[.5,.416],[.82,.392],[.98,.35],[1.1,.29],[1.2,.225],[1.32,.215],[1.42,.262],[1.75,.26],[1.98,.17],[2.4,.075],[3.15,.06]],LINEA_M=[[0,.425],[.5,.418],[.82,.385],[1,.33],[1.15,.27],[1.35,.255],[1.6,.25],[1.98,.15],[2.4,.05],[3.15,.03]];
/* E: herramientas de cada peinado. pt(a,f,e): punto a un ángulo a (0 al frente), altura f (0 en la línea del pelo, 1 arriba) y separación e */
function baseLisa(P,L,grosor,bajo){const col=new THREE.Color(),linea=a=>{const s=Math.abs(a);for(let i=1;i<L.length;i++)if(s<=L[i][0]){const t=(s-L[i-1][0])/(L[i][0]-L[i-1][0]);return L[i-1][1]+(L[i][1]-L[i-1][1])*t;}return L[L.length-1][1];},alt=y=>Math.asin(clamp((y-CAB.cy)/(y>CAB.cy?CAB.arriba:CAB.abajo),-1,1));
  const pt=(a,f,e=0,o=vec3())=>{const p0=alt(linea(a));return cabPunto(a,p0+(1.5708-p0)*f,o,e||1e-5,{});};
  P.push(rp_pinta(supL(84,20,(u,v,o)=>{const a=(u*2-1)*Math.PI;pt(a,v,v<=0?-.006:(bajo?.01:grosor(a,v))+.006*clamp(v*10,0,1),o);}),(p,i)=>col.setScalar(p.getY(i)<.4?.84:.92)));return pt;}
const trenzaLisa=(P,pts,r,n=10,cinta=0xb3262f)=>{const cur=new THREE.CatmullRomCurve3(pts),q=vec3(),c=new THREE.Color();for(let i=0;i<n;i++){const t=i/(n-1),R=r*(1-.3*t);cur.getPoint(t,q);for(const s of [-1,1])P.push(rp_pinta(new THREE.SphereGeometry(R,8,6).scale(.95,1.25,.85).rotateZ(s*.65).translate(q.x+s*R*.5,q.y+(s>0?R*.35:0),q.z),c.clone().setScalar(i%2?.86:1).getHex()));}
  cur.getPoint(1,q);P.push(rp_pinta(new THREE.TorusGeometry(r*.62,r*.3,6,12).rotateX(1.57).translate(q.x,q.y-r*.9,q.z),cinta));mecha(P,[vec3(q.x,q.y-r*.8,q.z),vec3(q.x,q.y-r*1.8,q.z+.004),vec3(q.x,q.y-r*3,q.z)],r*.75,.8);};
const PELOS_LISOS={
  parado(P,o){const pt=baseLisa(P,o.mujer?LINEA_M:LINEA_H,(a,v)=>.012+.03*clamp((v-.25)/.4,0,1),o.bajo);if(o.bajo)return;
    for(const [a,w,z,h] of [[-1,.062,.62,.62],[-.72,.072,.7,.85],[-.42,.078,.76,1.02],[-.1,.08,.78,1.12],[.22,.08,.76,1.08],[.54,.074,.7,.92],[.84,.066,.62,.7]]){const l=.3,f=pt(a*.8+l,z,.092*h);f.y+=.012*h;mecha(P,[pt(a,.02,.004),pt(a*.96+l*.25,.24,.055*h),pt(a*.9+l*.6,.5,.09*h),f],w,.46,.95+.1*Math.sin(a*9));}
    for(const [a,f,h,w] of [[-.95,.42,.8,.06],[-.45,.5,1.12,.066],[.1,.52,1.25,.068],[.62,.46,1.05,.062],[1.5,.5,.65,.055],[-1.5,.5,.6,.055],[2.2,.5,.7,.066],[-2.2,.5,.7,.066],[3,.5,.75,.068],[2.65,.3,.45,.06],[-2.65,.3,.45,.06],[1.85,.3,.4,.055],[-1.85,.3,.4,.055]]){const e=pt(a+.12,f+.26,.085*h);mecha(P,[pt(a,f),pt(a,f+.12,.07*h),e,e.clone().add(vec3(.03,.025*h,-.015))],w,.5,.88);}},
  corto(P,o){const pt=baseLisa(P,o.mujer?LINEA_M:LINEA_H,(a,v)=>.016+.022*Math.sin(Math.min(1,v*1.3)*1.57),o.bajo);if(o.bajo)return;
    for(let j=0;j<3;j++){const N=[8,7,5][j];for(let i=0;i<N;i++){const a=(i-(N-1)/2)*(2.3/N)+.1*(j%2),k=Math.sin(i*4.1+j);mecha(P,[pt(a*.7-.1,.72-j*.02+j*.12,.03),pt(a*.9,.42+j*.14,.05),pt(a+.08,.16+j*.17,.04),pt(a+.14+.04*k,.02+j*.17-.03*(j===0?1+k:0),.022)],.06,.42,.96-.05*j);}}
    for(const s of [-1,1])for(let i=0;i<5;i++)mecha(P,[pt(s*(1.25+i*.38),.75,.03),pt(s*(1.3+i*.38),.45,.036),pt(s*(1.34+i*.38),.14,.02)],.066,.32,.84);},
  lado(P,o){const pt=baseLisa(P,o.mujer?LINEA_M:LINEA_H,(a,v)=>.014+.026*Math.sin(Math.min(1,v*1.2)*1.57),o.bajo);if(o.bajo)return;
    for(let i=0;i<6;i++)mecha(P,[pt(.56,.05+i*.13,.012),pt(.15-i*.05,.16+i*.12,.062-i*.004),pt(-.5-i*.09,.16+i*.1,.056),pt(-1.05-i*.16,.05+i*.05,.024)],.07,.42,1-.03*i);
    for(let i=0;i<4;i++)mecha(P,[pt(.62,.08+i*.17,.01),pt(.92+i*.06,.2+i*.12,.034),pt(1.24+i*.12,.06+i*.03,.018)],.06,.36,.88);
    for(let i=0;i<5;i++)mecha(P,[pt(2+i*.57,.8,.02),pt(2+i*.57,.45,.034),pt(2+i*.57,.08,.014)],.085,.28,.84);},
  rulos(P,o){const pt=baseLisa(P,o.mujer?LINEA_M:LINEA_H,()=>.02,o.bajo),n=o.bajo?0:78,c=new THREE.Color();for(let i=0;i<n;i++){const f=1-Math.sqrt((i+.5)/n),a=((i*2.39996)%6.2832)-Math.PI,k=.5+.5*Math.sin(i*12.9),q=pt(a,Math.max(.05,f),.022+k*.016),r=.042+k*.02,h=.84+.2*k*clamp((q.y-.3)/.25,.2,1);P.push(rp_pinta(new THREE.SphereGeometry(r,CAL<.8?7:10,CAL<.8?5:7).translate(q.x,q.y,q.z),c.setScalar(h).getHex()));}},
  tirante(P,o,f1=.95){const pt=baseLisa(P,o.mujer?LINEA_M:LINEA_H,(a,v)=>.014+.014*Math.sin(v*2.8),o.bajo);if(!o.bajo)for(let i=0;i<11;i++){const a=(i-5)*.27;mecha(P,[pt(a,.02,.006),pt(a*1.05,.36,.03),pt(a*1.25,.7,.03),pt(a*1.7,f1,.012)],.052,.3,.94+.06*(i%2));}return pt;},
  cola(P,o){PELOS_LISOS.tirante(P,o);P.push(rp_pinta(new THREE.TorusGeometry(.042,.02,7,14).rotateX(1.15).translate(0,.13,-.275),0xb3262f));for(const s of [-1,0,1])mecha(P,[vec3(s*.02,.14,-.25),vec3(s*.05,.07,-.33),vec3(s*.05,-.06,-.34),vec3(s*.015,-.19,-.29)],.05,.8,.95);},
  melena(P,o){const L=o.mujer?LINEA_M:LINEA_H.map(([a,y])=>[a,a>1.05&&a<1.8?Math.min(y,.24):y]),pt=baseLisa(P,L,(a,v)=>.018+.02*Math.sin(v*2.7),o.bajo),y1=o.largo?-.34:-.17,c=new THREE.Color();
    P.push(rp_pinta(supL(44,14,(u,v,q)=>{const a=1.02+u*(6.2832-2.04),t=1-v,b=pt(a>Math.PI?a-6.2832:a,.12,.014),k=1+(.02+.1*Math.sin(t*2.2))*(1-.3*t);q.set(b.x*k,b.y+(y1+.02*Math.sin(a*9)-b.y)*t,b.z*k-.02*t);}),(p,i)=>c.setScalar(.8+.14*clamp((p.getY(i)+.1)/.5,0,1))));
    if(!o.bajo)for(const s of [-1,1])for(let i=0;i<5;i++)mecha(P,[pt(s*.06,.06+i*.18,.01),pt(s*(.55+i*.09),.2+i*.12,.05),pt(s*(1.02+i*.12),.03+i*.05,.034)],.066,.38,.97-.03*i);
    for(const s of [-1,1])for(let i=0;i<7;i++){const a=s*(1.08+i*.32),b=pt(a,.16,.03),l=y1-.03*Math.sin(i*3+s);mecha(P,[b,vec3(b.x*1.1,b.y-.13,b.z*1.08+.004),vec3(b.x*1.12,(b.y+l)/2-.03,b.z*1.06),vec3(b.x*1.0,l-.02,b.z*1.0-.01)],.068,.34,.9+.07*(i%2));}},
  trenza(P,o){PELOS_LISOS.tirante(P,o);trenzaLisa(P,[vec3(0,.12,-.27),vec3(0,.02,-.325),vec3(0,-.14,-.32),vec3(0,-.32,-.27)],.05,11);},
  trenzas(P,o){const pt=baseLisa(P,LINEA_M,(a,v)=>.014+.016*Math.sin(v*2.8),o.bajo);if(!o.bajo)for(const s of [-1,1])for(let i=0;i<6;i++)mecha(P,[pt(s*.05,.04+i*.16,.006),pt(s*(.6+i*.12),.24+i*.1,.036),pt(s*(1.15+i*.2),.05+i*.03,.016)],.066,.32,.97-.04*(i%2));
    for(const s of [-1,1])trenzaLisa(P,[vec3(s*.255,.14,-.05),vec3(s*.285,.05,.02),vec3(s*.25,-.1,.1),vec3(s*.2,-.27,.15)],.042,10,o.cinta);},
  mono(P,o){PELOS_LISOS.tirante(P,o,1);const y=o.bajo?.2:.53,z=o.bajo?-.3:-.12,c=new THREE.Color();P.push(rp_pinta(supL(26,14,(u,v,w)=>{const a=u*6.2832,b=(v-.5)*3.1416,R=.095*(1+.05*Math.sin(a*4+b*5));w.set(Math.cos(b)*Math.sin(a)*R,y+Math.sin(b)*R*.85,z+Math.cos(b)*Math.cos(a)*R);}),(p,i)=>c.setScalar(p.getY(i)>y?1.05:.88)));P.push(rp_pinta(new THREE.TorusGeometry(.066,.016,6,20).rotateX(o.bajo?0:1.3).translate(0,y-(o.bajo?0:.06),z+(o.bajo?.05:.02)),o.cinta||0xb3262f));},
  calvo(P,o){baseLisa(P,LINEA_H.map(([a,y])=>[a,a<1.05?.56-.2*a:y]),(a,v)=>.014*(1-v),1);}
};

/* ---------- Une cabeza, pelo, barba y gorro ---------- */
const EDAD_L={nino:1.2,joven:1.1,adulto:1.02,viejo:1.02};
function cabezaLisa(root,D){const hb=root.getObjectByName('head'),B=D.cuerpo||{},ed=B.edad||'joven',F={...D.cara,edad:ed,mujer:B.mujer?1:0},pel=D.pelo||{},col=pel.color??0x3a2e30,g=D.gorro,k=EDAD_L[ed];F.pelo=col;
  const cab=new THREE.Group();cab.name='cabeza';cab.scale.setScalar(k);cab.position.set(0,-.045*(k/1.1),.012);hb.add(cab);const pon=(geo,mat,en=cab,n='')=>{const m=new THREE.Mesh(geo,mat);m.userData.sinBorde=true;m.castShadow=true;m.name=n;en.add(m);return m;};
  const tx=JSON.stringify([F.piel,F.ojos,col,F.j,F.q,F.n,F.m,F.d,ed,F.mujer,F.v,F.ms]);
  pon(geoLiso('cab'+[F.r||0,F.n||0,ed==='adulto'||ed==='viejo',F.mujer],()=>geoCabeza(F)),matLiso('cara'+tx,()=>new THREE.MeshToonMaterial({map:dibujarCabeza(F,CAL<.8?512:1024),gradientMap:GRAD_LISO})),cab,'cara');
  pon(geoLiso('orejas',()=>{const P=[];for(const s of [-1,1]){P.push(rp_pinta(bolaL(0,0,0,.022,.05,.036).rotateY(s*.45).rotateZ(-s*.12).translate(s*.262,.205,-.02),0xffffff));P.push(rp_pinta(bolaL(0,0,0,.012,.031,.021).rotateY(s*.45).rotateZ(-s*.12).translate(s*.272,.207,-.002),0xd9a08c));}return rp_junta(P);}),matLiso('piel'+F.piel,()=>new THREE.MeshToonMaterial({color:F.piel,vertexColors:true,gradientMap:GRAD_LISO})));
  const mp=matLiso('pelo'+col,()=>new THREE.MeshToonMaterial({color:col,vertexColors:true,gradientMap:GRAD_LISO,side:THREE.DoubleSide})),bajo=!!g&&!/trarilonko/.test(g.gorro),est=pel.estilo||'parado',po={mujer:F.mujer,bajo,largo:pel.largo,cinta:pel.cinta};
  pon(geoLiso('pelo'+est+JSON.stringify(po),()=>{const P=[];(PELOS_LISOS[est]||PELOS_LISOS.corto)(P,po);return rp_junta(P);}),mp,cab,'pelo');
  if(AMARRAS[est])pon(geoLiso('amarra'+est,()=>{const P=[];AMARRAS[est](P);return rp_junta(P);}),LISO_MAT,cab,'pelo');
  if(F.barba)pon(geoLiso('barba'+[F.barba,F.r,F.n,ed],()=>{const P=[];barbaLisa(P,F.barba,F);return rp_junta(P);}),mp,cab,'barba');
  if(D.aros&&D.chaway)pon(geoLiso('chaway'+D.aros,()=>{const P=[],e=()=>sup(28,3,(u,v,o)=>{const g=u*6.2832,k=v,x=Math.sin(g),y=Math.cos(g);o.set(x*(.046-.022*k),y*(.046-.022*k)+.013*k,.007*Math.sin(k*3.14));});
    for(const s of [-1,1]){P.push(rp_pinta(new THREE.TorusGeometry(.013,.0035,6,14).translate(s*.268,.15,.012),D.aros),rp_pinta(e().rotateY(s*.45).translate(s*.284,.092,.016),D.aros));}return rp_junta(P);}),LISO_MAT);
  else if(D.aros)pon(geoLiso('aros'+D.aros,()=>{const P=[];for(const s of [-1,1]){P.push(rp_pinta(new THREE.TorusGeometry(.016,.004,6,14).translate(s*.27,.145,0),D.aros));P.push(rp_pinta(new THREE.CylinderGeometry(.018,.026,.03,4).translate(s*.272,.112,0),D.aros));}return rp_junta(P);}),LISO_MAT);
  if(g&&GORROS_DET[g.gorro])pon(geoLiso('gorro'+JSON.stringify(g),()=>{const P=[];GORROS_DET[g.gorro](P,g);return rp_junta(P);}),LISO_MAT,cab,'gorro');}

/* =========================================================
   CUERPO Y ROPA. Cada prenda de PRENDAS recibe K (herramientas) y sus colores, y agrega piezas con K.pon(malla, color, peso).
   peso(p) dice a qué huesos sigue cada punto; PESO trae los de torso, brazo, mano, pierna y pie.
   ========================================================= */
/* altura media del cuadro al que pertenece el vértice: así los colores cambian en línea recta */
const altoQ=(p,i)=>{const b=i-i%6;return(p.getY(b)+p.getY(b+1)+p.getY(b+2)+p.getY(b+3)+p.getY(b+4)+p.getY(b+5))/6;};
const PESO={
  torso:p=>{const h=1-paso(.82,1.0,p.y),c=paso(1.08,1.3,p.y);return[['hips',h],['chest',c],['spine',Math.max(0,1-h-c)]];},
  cadera:()=>[['hips',1]],pecho:()=>[['chest',1]],
  brazo:s=>p=>{const e=paso(1.24,1.07,p.y),m=paso(.95,.87,p.y),k=paso(.2,.31,Math.abs(p.x));return p.y>1.24?[['chest',1-k],['upperarm'+s,k]]:[['upperarm'+s,1-e],['lowerarm'+s,e*(1-m)],['hand'+s,e*m]];},
  mano:s=>()=>[['hand'+s,1]],
  pierna:s=>p=>{const h=paso(.64,.8,p.y),r=1-paso(.36,.52,p.y),f=1-paso(.07,.16,p.y);return h>0?[['hips',h],['upperleg'+s,1-h]]:[['upperleg'+s,1-r],['lowerleg'+s,r*(1-f)],['foot'+s,r*f]];},
  pie:s=>p=>{const t=paso(.17,.24,p.z);return[['foot'+s,1-t],['toes'+s,t]];},
  falda:p=>{const t=(1-paso(.42,.84,p.y))*.96,l=paso(-.12,.12,p.x);return[['hips',1-t],['upperlegl',t*l],['upperlegr',t*(1-l)]];},
  poncho:p=>{const x=Math.abs(p.x),b=.5*paso(.2,.44,x),a=paso(1.02,.84,p.y)*(1-b);return[['chest',1-b-a],['spine',a],[p.x>0?'upperarml':'upperarmr',b]];}};
/* tubo con aros {p centro, r [ancho, fondo]}: lado fija hacia dónde mira el ancho */
function tuboAros(A,{lado=vec3(1,0,0),nu=18,nv=12,cua=1}={}){const C=new THREE.CatmullRomCurve3(A.map(a=>vec3(...a.p)),false,'centripetal'),R=t=>{const k=t*(A.length-1),i=Math.min(A.length-2,k|0),f=k-i,s=f*f*(3-2*f);return[0,1].map(j=>A[i].r[j]+(A[i+1].r[j]-A[i].r[j])*s);},c=vec3(),t=vec3(),x=vec3(),z=vec3();
  return supL(nu,nv,(u,v,o)=>{const s=1-v;C.getPoint(s,c);C.getTangent(s,t);z.crossVectors(lado,t).normalize();x.crossVectors(t,z).normalize();const [a,b]=R(s),g=u*6.2832,X=Math.sin(g),Z=-Math.cos(g),q=e=>Math.sign(e)*Math.pow(Math.abs(e),cua);o.copy(c).addScaledVector(x,q(X)*a).addScaledVector(z,q(Z)*b);});}
const TORSO_H=[[.76,.176,.135,-.03],[.86,.172,.13,-.02],[.98,.176,.132,-.005],[1.12,.2,.146,0],[1.26,.23,.156,-.005],[1.36,.24,.148,-.012],[1.43,.208,.127,-.018],[1.485,.137,.106,-.02],[1.53,.098,.093,-.018]],
  TORSO_M=[[.76,.182,.14,-.03],[.86,.163,.124,-.02],[.98,.152,.118,-.005],[1.12,.168,.13,.002],[1.26,.198,.15,0],[1.36,.208,.14,-.012],[1.43,.186,.118,-.018],[1.485,.125,.1,-.02],[1.53,.09,.088,-.018]];
function herramientas(B){const Q=[],w=B.ancho||1,T0=(B.mujer?TORSO_M:TORSO_H).map(([y,a,b,z])=>[y,a*(1+(w-1)*(y<1.4?1:.4)),b*(1+(w-1)*(y<1.4?1.35:.4)),z]),X=B.mujer?.9:1;
  const en=(y,e=0)=>{let i=T0.findIndex((a,j)=>j+1<T0.length&&T0[j+1][0]>=y);if(i<0)i=T0.length-2;const A=T0[i],C=T0[i+1],f=clamp((y-A[0])/(C[0]-A[0]),0,1),s=f*f*(3-2*f);return[A[1]+(C[1]-A[1])*s+e,A[2]+(C[2]-A[2])*s+e,A[3]+(C[3]-A[3])*f];};
  const K={B,Q,w,lados:[['l',1],['r',-1]],en,pon:(g,col,peso)=>Q.push([rp_pinta(g,col),peso]),
    /* aros del torso entre dos alturas, separados e de la piel */
    torso:(e,y0,y1,nv=14)=>supL(34,nv,(u,v,o)=>{const y=y0+(y1-y0)*v,[a,b,z]=en(y,e),g=u*6.2832;o.set(Math.sin(g)*a,y,z+Math.cos(g)*b);}),
    /* lámina alrededor del torso, desde el ángulo a0(v) hasta a1(v); 0 es adelante */
    manto:(e,a0,a1,y0,y1,nu=34,nv=14)=>supL(nu,nv,(u,v,o)=>{const y=y0+(y1-y0)*v,[a,b,z]=en(y,typeof e==='function'?e(u,v):e),g=a0(v)+(a1(v)-a0(v))*u;o.set(Math.sin(g)*a,y,z+Math.cos(g)*b);}),
    frente:(x,y,e=0)=>{const [a,b,z]=en(y,e);return z+b*Math.sqrt(Math.max(0,1-(x/a)**2));},
    tubo:(A,o={})=>tuboAros(A.map(q=>({p:q.p,r:q.r.map(r=>r*(o.fijo?1:1+(w-1)*.8))})),o),
    boton:(x,y,e,c=0xe6b548,r=.012)=>K.pon(bolaL(x,y,K.frente(x,y,e)+.004,r,r,r*.6),c,PESO.torso),
    /* hombro a muneca: tramo de manga con radio extra */
    manga:(s,e,largo)=>{const L=[[.15*X,1.415,-.02,.06,.06],[.21*X,1.42,-.026,.083,.09],[.283*X+.005,1.385,-.037,.088,.092],[.35,1.29,-.05,.08,.082],[.41,1.175,-.062,.077,.077],[.445,1.105,-.062,.073,.073],[.482,1.03,-.052,.07,.07],[.53,.94,-.035,.06,.06],[.556,.885,-.022,.055,.057]];const m=B.mujer?.88:1;return K.tubo(L.slice(0,largo?9:6).map(q=>({p:[s*q[0],q[1],q[2]],r:[q[3]*m+e,q[4]*m+e]})),{lado:vec3(0,0,1),nv:largo?18:12});}};
  return K;}
const PRENDAS={
  /* piel que queda a la vista: cuello, brazos, manos, pantorrillas */
  piel(K,{c,brazo=1,pierna=1,pie}){const {pon,tubo}=K,m=K.B.mujer?.86:1,b=m*(K.B.edad==='nino'?.92:1);
    pon(tubo([{p:[0,1.4,-.02],r:[.09*m,.085*m]},{p:[0,1.52,-.018],r:[.078*m,.076*m]},{p:[0,1.66,-.015],r:[.078*m,.076*m]}],{fijo:1,nv:8}),c,p=>{const k=paso(1.5,1.6,p.y);return[['chest',1-k],['head',k]];});
    for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z];
      if(brazo)pon(tubo([...(brazo>1?[{p:X(.2,1.4,-.026),r:[.05*b,.05*b]},{p:X(.27,1.375,-.036),r:[.069*b,.072*b]},{p:X(.35,1.27,-.054),r:[.064*b,.066*b]}]:[]),{p:X(.415,1.16,-.066),r:[.058*b,.058*b]},{p:X(.462,1.075,-.058),r:[.066*b,.064*b]},{p:X(.51,.985,-.042),r:[.06*b,.058*b]},{p:X(.55,.905,-.026),r:[.047*b,.05*b]},{p:X(.574,.84,-.01),r:[.046*b,.052*b]},{p:X(.592,.785,.004),r:[.04*b,.05*b]}],{lado:vec3(0,0,1)}),c,PESO.brazo(n));
      if(pierna)pon(tubo([{p:X(.21,.38,.004),r:[.06*b,.062*b]},{p:X(.23,.28,.03),r:[.066*b,.07*b]},{p:X(.258,.18,.066),r:[.053*b,.055*b]},{p:X(.278,.09,.085),r:[.045*b,.048*b]}],{nv:9}),c,PESO.pierna(n));
      /* mano que empuña: palma, cuatro dedos y pulgar alrededor del arma */
      const h=b*1.12,cen=vec3(...X(.611,.703,.019)),eje=vec3(0,.12,1).normalize(),afu=vec3(s*.95,.28,0).normalize(),arr=vec3().crossVectors(eje,afu).normalize(),PM=PESO.mano(n);if(arr.y<0)arr.negate();const L=(a,r,e)=>cen.clone().addScaledVector(afu,a*h).addScaledVector(arr,r*h).addScaledVector(eje,e*h);
      const pal=L(.018,.05,0);pon(bolaL(0,0,0,.038*h,.066*h,.064*h).applyMatrix4(new THREE.Matrix4().makeBasis(afu,arr,eje)).translate(pal.x,pal.y,pal.z),c,PM);
      for(let i=0;i<4;i++){const z=-.044+i*.0295,q=[],l=[.9,1,1,.92][i];for(let k=0;k<=5;k++){const g=.95-k/5*3.35*l,R=.0375;q.push(L(Math.cos(g)*R,Math.sin(g)*R*1.08,z));}pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),CAL<.8?5:8,.0185*h,CAL<.8?6:8),c,PM);pon(bolaL(q[5].x,q[5].y,q[5].z,.0185*h),c,PM);}
      {const q=[L(.004,.062,.034),L(-.03,.05,.05),L(-.043,.018,.05),L(-.032,-.012,.044)];pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),CAL<.8?5:8,.0205*h,CAL<.8?6:8),c,PM);pon(bolaL(q[3].x,q[3].y,q[3].z,.0205*h),c,PM);}}},
  camisa(K,{c,c2,manga='arremangada',escote=1}){const {pon}=K,piel=K.piel;pon(K.torso(0,.76,1.53,18),c,PESO.torso);
    if(escote){pon(supL(8,8,(u,v,o)=>{const y=1.315+.2*v,x=(u*2-1)*.07*v;o.set(x,y,K.frente(x,y)+.007);}),piel,PESO.torso);
      for(const s of [-1,1])pon(supL(7,10,(u0,v,o)=>{const u=s>0?u0:1-u0,t=v,x=s*(.004+.092*t),y=1.305+.225*t,k=u*(.05-.018*t),X=x+s*k,Y=Math.min(1.5,y-k*.35);o.set(X,y-k*.35,K.frente(Math.min(.12,Math.abs(X)),Y)+.024*(1-t*.3)+.006*Math.sin(u*3.14)-.05*paso(.75,1,t));}),c2,PESO.torso);}
    else pon(K.tubo([{p:[0,1.47,-.02],r:[.115,.105]},{p:[0,1.5,-.018],r:[.1,.098]},{p:[0,1.545,-.014],r:[.098,.096]},{p:[0,1.55,-.014],r:[.085,.084]}],{fijo:1,nv:6}),c2,PESO.pecho);
    for(const [n,s] of K.lados){if(manga==='nada')continue;pon(K.manga(s,0,manga==='larga'),c,PESO.brazo(n));const X=(x,y,z)=>[s*x,y,z];
      if(manga==='larga')pon(K.tubo([{p:X(.535,.93,-.032),r:[.06,.062]},{p:X(.54,.92,-.03),r:[.068,.07]},{p:X(.562,.87,-.018),r:[.066,.068]},{p:X(.566,.86,-.016),r:[.05,.05]}],{lado:vec3(0,0,1),nv:7}),c2,PESO.brazo(n));
      else pon(K.tubo([{p:X(.425,1.15,-.063),r:[.074,.074]},{p:X(.43,1.14,-.063),r:[.09,.09]},{p:X(.448,1.1,-.06),r:[.091,.091]},{p:X(.46,1.075,-.058),r:[.082,.082]},{p:X(.455,1.08,-.058),r:[.05,.05]}],{lado:vec3(0,0,1),nv:9}),c2,PESO.brazo(n));}},
  chaleco(K,{c,borde,botones=0xe6b548}){const or=v=>.52-.12*Math.sin(v*2.6)+.1*paso(.7,1,v),{pon}=K;pon(K.manto(.014,or,v=>6.2832-or(v),.9,1.44),c,PESO.torso);pon(K.manto(.019,or,v=>6.2832-or(v),.9,.925,34,2),borde,PESO.torso);
    for(const s of [-1,1]){pon(K.manto(.02,v=>s*(or(v)-.02),v=>s*(or(v)+.085),.9,1.44,3),borde,PESO.torso);for(let i=0;i<4;i++){const y=.98+i*.095,g=or((y-.9)/.54)+.17,[a]=K.en(y,.014);K.boton(s*Math.sin(g)*a,y,.014,botones);}}},
  faja(K,{c,c2,caida=1}){const {pon}=K;pon(K.manto((u,v)=>.012+.012*Math.sin(v*3.14),()=>0,()=>6.2832,.8,.905,34,5),c,PESO.torso);pon(K.manto(.0265,()=>0,()=>6.2832,.848,.858,34,2),c2,PESO.torso);
    if(caida)for(const [dx,l] of [[0,.2],[.05,.16]])pon(sup(4,8,(u,v,o)=>{const t=1-v;o.set(-.135-dx*.7+(u-.5)*(.05+.02*t)-t*.02,.85-l*t,.112-dx*.5+.03*Math.sin(t*2)+(K.w-1)*.15);}),(p,i)=>new THREE.Color(altoQ(p,i)<.85-l*.82?c2:c),PESO.cadera);},
  pantalon(K,{c,c2,largo='corto'}){const {pon,tubo}=K;pon(tubo([{p:[0,.6,-.045],r:[.05,.08]},{p:[0,.66,-.045],r:[.165,.13]},{p:[0,.74,-.035],r:[.187,.146]},{p:[0,.84,-.025],r:[.178,.137]}],{nu:28,nv:9}),c,PESO.cadera);
    for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z];
      if(largo==='corto'){pon(tubo([{p:X(.098,.77,-.04),r:[.09,.12]},{p:X(.125,.7,-.045),r:[.11,.128]},{p:X(.165,.57,-.028),r:[.112,.118]},{p:X(.198,.45,-.008),r:[.108,.112]},{p:X(.212,.37,.008),r:[.096,.1]},{p:X(.217,.335,.016),r:[.07,.075]}],{nu:20,nv:15}),c,PESO.pierna(n));
        pon(tubo([{p:X(.213,.36,.01),r:[.085,.09]},{p:X(.214,.35,.012),r:[.09,.095]},{p:X(.219,.322,.02),r:[.088,.093]},{p:X(.221,.312,.022),r:[.07,.075]}],{nv:6}),c2,PESO.pierna(n));}
      else pon(tubo([{p:X(.098,.77,-.04),r:[.09,.12]},{p:X(.125,.7,-.045),r:[.106,.125]},{p:X(.165,.57,-.028),r:[.1,.106]},{p:X(.2,.44,-.006),r:[.082,.087]},...(largo==='metido'?[{p:X(.212,.38,.008),r:[.07,.075]}]:[{p:X(.235,.28,.035),r:[.077,.082]},{p:X(.268,.13,.078),r:[.07,.076]},{p:X(.27,.12,.08),r:[.055,.06]}])],{nu:20,nv:18}),c,PESO.pierna(n));}},
  /* botin, bota (alta) u ojota (pie desnudo con correas) */
  calzado(K,{c,c2,tipo='botin'}){const {pon,tubo}=K,oj=tipo==='ojota';for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z],pi=oj?K.piel:c;
      if(tipo==='botin')pon(tubo([{p:X(.25,.205,.052),r:[.055,.057]},{p:X(.251,.2,.053),r:[.069,.071]},{p:X(.258,.165,.062),r:[.067,.07]},{p:X(.272,.1,.078),r:[.058,.064]},{p:X(.278,.05,.085),r:[.055,.066]}],{nv:9}),(p,i)=>new THREE.Color(altoQ(p,i)>.168?c2:c),PESO.pierna(n));
      if(tipo==='bota'){pon(tubo([{p:X(.2,.43,-.004),r:[.07,.075]},{p:X(.204,.42,-.002),r:[.093,.098]},{p:X(.222,.33,.02),r:[.09,.095]},{p:X(.25,.2,.053),r:[.074,.077]},{p:X(.272,.1,.078),r:[.06,.066]},{p:X(.278,.05,.085),r:[.056,.067]}],{nv:14}),(p,i)=>new THREE.Color(altoQ(p,i)>.375?c2:c),PESO.pierna(n));}
      const di=vec3(s*.44,0,.9).normalize(),pe=vec3(di.z,0,-di.x),o=vec3(s*.272,0,.075),pp=(d,y)=>o.clone().addScaledVector(di,d).setY(y).toArray();
      pon(tubo([{p:pp(-.075,.045),r:[.012,.012]},{p:pp(-.062,.05),r:[.045,.042]},{p:pp(0,.062),r:[.056,.056]},{p:pp(.07,.056),r:[.057,.05]},{p:pp(.14,.045),r:[.063,.04]},{p:pp(.2,.038),r:[.052,.034]},{p:pp(.232,.034),r:[.012,.014]}],{lado:pe,fijo:1,nv:16}),pi,PESO.pie(n));
      pon(tubo([{p:pp(-.082,.012),r:[.01,.011]},{p:pp(-.068,.012),r:[.05,.013]},{p:pp(.05,.012),r:[.06,.013]},{p:pp(.15,.012),r:[.068,.013]},{p:pp(.215,.012),r:[.055,.013]},{p:pp(.243,.012),r:[.012,.011]}],{lado:pe,nu:14,nv:12,cua:.6,fijo:1}),c2,PESO.pie(n));
      if(oj)for(const [d,r,h] of [[.03,.062,.058],[.135,.068,.044]])pon(tubo([{p:pp(d-.014,h),r:[r,h]},{p:pp(d+.014,h-.004),r:[r,h-.004]}],{lado:pe,fijo:1,nv:2}),c,PESO.pie(n));}},
  falda(K,{c,c2,franja,y1=.17,vuelo=1}){const {pon}=K,f=(u,v,o)=>{const a=u*6.2832,t=1-v,y=.89-(.89-y1)*t,[w,d,z]=K.en(.89,.012),pl=.012*Math.sin(a*11)*t*t*vuelo;o.set(Math.sin(a)*(w+(.17+pl)*Math.pow(t,.8)*vuelo),y,z+.02*t+Math.cos(a)*(d+(.17+pl)*Math.pow(t,.8)*vuelo));};
    pon(supL(48,16,f),(p,i)=>{const y=altoQ(p,i),z=(y-y1)/(.89-y1);return new THREE.Color(franja&&z>.1&&z<.17?franja:z<.075?c2:c);},PESO.falda);},
  delantal(K,{c,c2}){K.pon(supL(12,10,(u,v,o)=>{const t=1-v,y=.88-.48*t,a=(u*2-1)*(.62-.05*t),[w,d,z]=K.en(.89,.024);o.set(Math.sin(a)*(w+.15*Math.pow(t,.8)),y,z+.02*t+Math.cos(a)*(d+.162*Math.pow(t,.8)));}),(p,i)=>new THREE.Color(altoQ(p,i)<.44?c2:c),PESO.falda);},
  corpino(K,{c,borde,cordon=0xf3e3c0}){const {pon}=K,or=v=>.2+.24*v;pon(K.manto(.012,or,v=>6.2832-or(v),.87,1.33),c,PESO.torso);for(const s of [-1,1])pon(K.manto(.018,v=>s*(or(v)-.02),v=>s*(or(v)+.07),.87,1.33,3),borde,PESO.torso);
    for(let i=0;i<4;i++){const y=.95+i*.095,x=Math.sin(or((y-.87)/.46))*K.en(y)[0];pon(tubo([[-x,y-.03,K.frente(x,y)+.018],[0,y,K.frente(0,y)+.024],[x,y+.03,K.frente(x,y)+.018]],.005,8),cordon,PESO.torso);}
    for(const [n,s] of K.lados)pon(tubo([[s*.13,1.32,K.frente(.13,1.32)+.012],[s*.145,1.44,.075],[s*.14,1.475,-.02],[s*.14,1.42,-.13],[s*.13,1.3,-.155]],.02,16),c,PESO.pecho);},
  panuelo(K,{c,c2}){const {pon}=K;pon(tubo(Array.from({length:14},(_,i)=>{const a=i/14*6.2832;return[Math.sin(a)*.125,1.5-.035*Math.cos(a),-.018+Math.cos(a)*.122];}),.03,28,true),c,PESO.pecho);
    pon(supL(10,6,(u,v,o)=>{const a=Math.PI+(u-.5)*2.1*(1-v*.95),y=1.5-.26*v,[w,d,z]=K.en(y,.024);o.set(Math.sin(a)*w,y,z+Math.cos(a)*d);}),(p,i)=>new THREE.Color(altoQ(p,i)<1.32&&c2?c2:c),PESO.torso);pon(bolaL(0,1.452,.118,.034,.03,.026),c,PESO.pecho);for(const s of [-1,1])pon(sup(3,5,(u,v,o)=>o.set(s*(.014+.05*v)+(u-.5)*(.024+.055*Math.sin(v*2.5)),1.445-.12*v,.128+.02*v)),c,PESO.torso);},
  /* casaca militar: cerrada, peto de otro color, cuello alto, faldones y puños */
  casaca(K,{c,vivos,boton=0xe6b548,charreteras,peto=1}){const {pon}=K;pon(K.manto(.016,()=>0,()=>6.2832,.82,1.52,36,16),c,PESO.torso);
    if(peto){const pa=v=>.34+.38*v;pon(K.manto(.024,v=>-pa(v),pa,.92,1.44,14),vivos,PESO.torso);for(const s of [-1,1])for(let i=0;i<5;i++){const y=.96+i*.1,g=pa((y-.92)/.52)-.09,[a]=K.en(y,.024);K.boton(s*Math.sin(g)*a,y,.024,boton);}}else for(let i=0;i<7;i++)K.boton(0,.92+i*.082,.016,boton);
    pon(K.tubo([{p:[0,1.45,-.02],r:[.15,.13]},{p:[0,1.48,-.018],r:[.12,.115]},{p:[0,1.56,-.012],r:[.112,.108]},{p:[0,1.565,-.012],r:[.09,.088]}],{fijo:1,nv:7}),vivos,PESO.pecho);
    for(const s of [-1,1])pon(supL(12,10,(u,v,o)=>{const t=1-v,g=s*(1.15+1.92*u),y=.86-.36*t,[w,d,z]=K.en(.86,.02);o.set(Math.sin(g)*(w+.075*t),y,z+Math.cos(g)*(d+.085*t)-.02*t);}),(p,i)=>new THREE.Color(altoQ(p,i)<.535?vivos:c),PESO.falda);
    for(const [n,s] of K.lados){pon(K.manga(s,.008,1),c,PESO.brazo(n));const X=(x,y,z)=>[s*x,y,z];pon(K.tubo([{p:X(.505,.99,-.045),r:[.07,.07]},{p:X(.508,.98,-.043),r:[.084,.084]},{p:X(.56,.88,-.02),r:[.076,.077]},{p:X(.565,.87,-.018),r:[.05,.052]}],{lado:vec3(0,0,1),nv:8}),vivos,PESO.brazo(n));
      if(charreteras){pon(new THREE.CylinderGeometry(.078,.085,.026,18).scale(1.15,1,.95).rotateZ(-s*.42).translate(s*.262,1.487,-.03),charreteras,PESO.brazo(n));for(let i=0;i<13;i++){const a=(i/12-.5)*3.3;pon(new THREE.CylinderGeometry(.011,.009,.075,6).rotateZ(s*.12).translate(s*(.268+Math.cos(a)*.088),1.435,-.03+Math.sin(a)*.08),i%2?0xf4cf6a:charreteras,PESO.brazo(n));}}}},
  correaje(K,{c=0xf6f2ea,hebilla=0xe6b548}){for(const s of [-1,1])K.pon(supL(44,2,(u,v,o)=>{const g=u*6.2832,y=1.19+s*.2*Math.sin(g)+(v-.5)*.05,[a,b,z]=K.en(y,.031);o.set(Math.sin(g)*a,y,z+Math.cos(g)*b);}),c,PESO.torso);K.pon(new THREE.CylinderGeometry(.036,.036,.014,16).rotateX(1.5708).translate(0,1.19,K.frente(0,1.19,.04)),hebilla,PESO.torso);},
  cinturon(K,{c,hebilla=0xe6b548,e=.03}){K.pon(K.manto(e,()=>0,()=>6.2832,.865,.92,34,3),c,PESO.torso);K.pon(new THREE.BoxGeometry(.075,.062,.014).translate(0,.892,K.frente(0,.892,e)+.004),hebilla,PESO.torso);},
  coleto(K,{c,c2}){const {pon}=K;pon(K.manto(v=>.02,()=>.03,()=>6.2532,.84,1.46,36,14),c,PESO.torso);for(const s of [-1,1]){pon(K.manto(.026,()=>s*.02,()=>s*.12,.84,1.44,2),c2,PESO.torso);for(let i=0;i<5;i++)K.boton(s*.03,.98+i*.095,.03,0xd9b46a,.01);}
    pon(supL(36,5,(u,v,o)=>{const t=1-v,g=.06+u*6.16,y=.86-.14*t,[w,d,z]=K.en(.86,.022);o.set(Math.sin(g)*(w+.035*t),y,z+Math.cos(g)*(d+.04*t));}),(p,i)=>new THREE.Color(altoQ(p,i)<.745?c2:c),PESO.falda);
    for(const [n,s] of K.lados)pon(K.tubo([{p:[s*.19,1.43,-.024],r:[.085,.095]},{p:[s*.27,1.41,-.035],r:[.103,.108]},{p:[s*.325,1.335,-.044],r:[.1,.1]},{p:[s*.33,1.325,-.045],r:[.08,.08]}],{lado:vec3(0,0,1),nv:7}),c2,PESO.brazo(n));},
  coraza(K,{c,borde}){const {pon}=K;pon(K.manto((u,v)=>.034+.02*Math.max(0,Math.cos(u*6.2832))*Math.sin(v*3.14),()=>0,()=>6.2832,.9,1.42,36,16),c,PESO.torso);for(const [y0,y1] of [[.885,.92],[1.4,1.435]])pon(K.manto(.046,()=>0,()=>6.2832,y0,y1,36,2),borde,PESO.torso);
    for(const s of [-1,1]){for(const y of [1.34,1.12])K.boton(s*.13,y,.05,borde,.015);pon(tubo([[s*.12,1.4,K.frente(.12,1.4,.05)],[s*.145,1.47,.06],[s*.145,1.49,-.03],[s*.13,1.4,-.17]],.024,14),borde,PESO.pecho);}
    for(const [n,s] of K.lados)for(let i=0;i<2;i++)pon(K.tubo([{p:[s*(.2+i*.05),1.44-i*.045,-.026-i*.006],r:[.095,.103]},{p:[s*(.28+i*.045),1.41-i*.06,-.036-i*.006],r:[.115,.118]},{p:[s*(.33+i*.035),1.335-i*.06,-.045-i*.004],r:[.108,.108]}],{lado:vec3(0,0,1),nv:5}),i?borde:c,PESO.brazo(n));},
  /* poncho, manta o makuñ. dibujo: 'listas' (a lo largo), 'cruces' (guemil escalonado) o 'liso' */
  poncho(K,{c,c2,c3=0xf6f0e0,dibujo='listas',largo=1}){const NU=96,NV=26,f=(u,v,o)=>{const a=u*6.2832,s=Math.sin(a),q=Math.cos(a),as=Math.abs(s),k=Math.pow(v,.72);o.set(s*(.115+.43*k),1.525-.075*as*Math.min(1,v*2)-(.6*largo-.2*as)*Math.pow(v,1.35)+.01*Math.sin(a*8)*v,-.018+q*(.115+.17*Math.sqrt(v)*K.w+.03*v+.016*Math.sin(a*6)*v));},co=new THREE.Color();
    K.pon(sup(NU,NV,(u,v,o)=>f(u,v,o)),(p,i)=>{const q=i/6|0,x=q%NU,y=q/NU|0,/* 0 abajo del cuello */ r=NV-1-y;const dx=Math.min(x,NU-x-1),de=Math.abs(x-47.5)|0;
      if(r>NV-3)return co.set(c2);if(dibujo==='listas'){const t=x%16;return co.set(t<6?c:t<8?c3:t<10?c2:t<12?c3:c);}
      if(dibujo==='cruces'){for(const d of [dx,de]){const yy=r-12.5,g=Math.abs(yy)+d*.9;if(d<9&&g<9.5){const e=Math.max(Math.abs(yy)|0,0)+d|0;if(e<9)return co.set(e<2?c2:e<4?c3:e<6?c:e<8?c3:c);}}const l=Math.min(dx,de);if(l===12||l===13)return co.set(c3);return co.set(c);}return co.set(c);},PESO.poncho);
    const w=vec3(),cu=[];for(let i=0;i<20;i++){f(i/20,.0,w);cu.push([w.x,w.y,w.z]);}K.pon(tubo(cu,.016,36,true),c2,PESO.pecho);for(let i=0;i<56;i++){f(i/56,1,w);K.pon(new THREE.CylinderGeometry(.008,.005,.055,4).translate(w.x,w.y-.022,w.z),i%2?c3:c2,PESO.poncho);}},
  /* küpam: vestido oscuro que cruza y deja un hombro libre, con trarüwe (faja labrada) */
  kupam(K,{c,borde,f1=0xb3262f,f2=0xf6f0e0}){const {pon}=K,co=new THREE.Color(),alto=g=>1.42+.03*Math.sin(g)-.02*Math.cos(g);pon(supL(40,16,(u,v,o)=>{const g=u*6.2832,y=.86+(alto(g)-.86)*v,[a,b,z]=K.en(y,.013);o.set(Math.sin(g)*a,y,z+Math.cos(g)*b);}),c,PESO.torso);
    pon(supL(40,2,(u,v,o)=>{const g=u*6.2832,y=alto(g)-.012+.02*v,[a,b,z]=K.en(y,.019);o.set(Math.sin(g)*a,y,z+Math.cos(g)*b);}),borde,PESO.torso);
    pon(tubo([[.1,1.42,K.frente(.1,1.42,.015)],[.135,1.475,.05],[.14,1.49,-.03],[.12,1.42,-.135]],.034,14),c,PESO.pecho);pon(new THREE.CylinderGeometry(.03,.03,.01,16).rotateX(1.2).translate(.12,1.462,.098),0xd8dee4,PESO.pecho);
    PRENDAS.falda(K,{c,c2:borde,franja:borde,y1:.2,vuelo:.72});
    pon(sup(60,5,(u,v,o)=>{const g=u*6.2832,y=.83+.095*v,[a,b,z]=K.en(y,.03);o.set(Math.sin(g)*a,y,z+Math.cos(g)*b);}),(p,i)=>{const q=i/6|0,x=q%60,y=q/60|0;return co.set(y===0||y===4?f1:(Math.abs(x%6-2.5)|0)+Math.abs(y-2)<2?f2:f1);},PESO.torso);},
  /* ikülla: paño sobre los hombros, prendido adelante */
  ikulla(K,{c,borde}){const f=(u,v,o)=>{const g=.42+u*(6.2832-.84),t=1-v,s=Math.sin(g),q=Math.cos(g);o.set(s*(.13+.25*Math.pow(t,.6)),1.49-.06*Math.abs(s)-(.36+.13*(1-Math.abs(s)))*t,-.02+q*(.12+.14*Math.sqrt(t)));};K.pon(supL(44,14,f),(p,i)=>new THREE.Color(c),PESO.poncho);K.pon(supL(44,2,(u,v,o)=>{f(u,.0+v*.09,o);o.x*=1.012;o.z*=1.012;}),borde,PESO.poncho);},
  /* joyas de plata */
  plata(K,{tipo='trapelakucha'}){const {pon}=K,P=0xdfe5ea,S=0xb8c2cc,z=(y,e=.03)=>K.frente(0,y,e);pon(new THREE.CylinderGeometry(.052,.052,.012,20).rotateX(1.5708).scale(1,.72,1).translate(0,1.36,z(1.36)),P,PESO.torso);for(let i=0;i<3;i++)for(const s of [-1,0,1])pon(new THREE.BoxGeometry(.014,.05,.007).translate(s*.027,1.3-i*.055,z(1.3-i*.055)),i%2?P:S,PESO.torso);
    pon(new THREE.BoxGeometry(.095,.03,.01).translate(0,1.155,z(1.155)),P,PESO.torso);for(let i=-2;i<=2;i++)pon(new THREE.CylinderGeometry(.013,.013,.007,12).rotateX(1.5708).translate(i*.021,1.12-.008*(2-Math.abs(i)),z(1.12)),S,PESO.torso);},
  collar(K,{c=0xd8432f,c2=0xf6f0e0}){for(let i=0;i<13;i++){const a=(i-6)*.24,y=1.45-.075*Math.cos(a);K.pon(bolaL(Math.sin(a)*.1,y,K.frente(Math.sin(a)*.1,y,.012)+.002,.013),i%2?c2:c,PESO.torso);}},
  canasto(K,{c=0xc79a5c,c2=0x8a5f34,verde=0x5fae4e,e=.035}){const {pon}=K,cx=0,cy=1.12,cz=-.27;pon(supL(22,8,(u,v,o)=>{const a=u*6.2832,r=.115+.05*v;o.set(cx+Math.sin(a)*r,cy-.17+.32*v,cz+Math.cos(a)*r*.8);}),(p,i)=>new THREE.Color(((altoQ(p,i)*40)|0)%2?c:c2),PESO.pecho);pon(tubo(Array.from({length:14},(_,i)=>{const a=i/14*6.2832;return[Math.sin(a)*.168,cy+.15,cz+Math.cos(a)*.136];}),.014,28,true),c2,PESO.pecho);
    for(let i=0;i<14;i++){const a=i*2.4,r=.02+.007*i;pon(bolaL(cx+Math.sin(a)*r,cy+.17+.035*Math.sin(i*3),cz+Math.cos(a)*r*.8,.045,.06,.035),i%4===3?0xffd23c:i%2?verde:0x7cc45a,PESO.pecho);}for(const s of [-1,1])pon(tubo([[s*.1,1.24,-.17],[s*.13,1.48,-.04],[s*.13,1.38,K.frente(.13,1.38,e)],[s*.15,1.12,K.frente(.13,1.12,e)-.01],[s*.17,1.0,-.12]],.013,18),c2,PESO.torso);},
  vello(){}
};
function cuerpoLiso(root,D){let sk;root.traverse(o=>{if(o.isSkinnedMesh){sk??=o;o.visible=false;}});const k='cuerpo'+JSON.stringify([D.cuerpo,D.ropa,D.cara.piel]);
  const g=geoLiso(k,()=>{const K=herramientas(D.cuerpo||{});K.piel=D.cara.piel;for(const [n,o] of D.ropa)if(PRENDAS[n])PRENDAS[n](K,n==='piel'?{c:K.piel,...o}:o||{});
    const Q=K.Q,g=rp_junta(Q.map(q=>q[0])),N=g.attributes.position.count,I=new Uint16Array(N*4),W=new Float32Array(N*4),id={};sk.skeleton.bones.forEach((b,i)=>id[b.name]=i);let n=0;const v=vec3(),p=g.attributes.position;
    for(const [q,f] of Q)for(let i=0,m=q.attributes.position.count;i<m;i++,n++){const L=f(v.fromBufferAttribute(p,n)).filter(x=>x[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,x)=>a+x[1],0)||1;L.forEach(([b,w],j)=>{I[n*4+j]=id[b];W[n*4+j]=w/s;});}
    g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));return g;});
  const m=new THREE.SkinnedMesh(g,LISO_MAT);m.name='cuerpo';m.userData.ropa=m.userData.sinBorde=true;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;sk.parent.add(m);m.bind(sk.skeleton,sk.bindMatrix);}
/* quita del dibujo la malla del modelo y arma el personaje liso sobre sus huesos */
function armarLiso(root,def){const c0=CAL;CAL=def.cal||1;try{cuerpoLiso(root,def.liso);cabezaLisa(root,def.liso);}finally{CAL=c0;}}

/* ---------- Armas y escudos lisos. Nacen en la mano; el filo o la punta va hacia +y ---------- */
const ARMAS_L={
  sword(P){const cx=y=>-.16*Math.pow(Math.max(0,y-.1),2);P.push(rp_pinta(new THREE.CylinderGeometry(.021,.024,.17,12),0x4a2c22));for(let i=0;i<4;i++)P.push(rp_pinta(new THREE.TorusGeometry(.0235,.004,6,14).rotateX(1.5708).translate(0,-.055+i*.035,0),0xd9a93e));
    P.push(rp_pinta(bolaL(0,-.1,0,.033),0xe6b548),rp_pinta(new THREE.CylinderGeometry(.058,.05,.022,18).scale(1.25,1,.62).translate(.01,.095,0),0xe6b548),rp_pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.055,.095,0],[.088,.04,0],[.075,-.06,0],[.01,-.105,0]].map(p=>vec3(...p))),16,.0095,8),0xe6b548));
    const hoja=(e0,e1)=>sup(1,20,(u,v,o)=>{const y=.1+.82*v,w=.038*(1-paso(.82,1,v)*.98);o.set(cx(y)+(e0+(e1-e0)*u)*w,y,0);});for(const k of [1,-1])P.push(rp_pinta(hoja(-1,.15).translate(0,0,k*.007),0xc9d6de),rp_pinta(hoja(.15,1).translate(0,0,k*.005),0xf4f9fb));},
  axe(P){P.push(rp_pinta(new THREE.CylinderGeometry(.02,.026,.95,10).translate(0,.22,0),0x9a6238),rp_pinta(new THREE.CylinderGeometry(.028,.028,.05,10).translate(0,-.24,0),0x6e4430));const s=new THREE.Shape();s.moveTo(-.03,-.05);s.lineTo(.05,-.055);s.quadraticCurveTo(.13,-.08,.19,-.14);s.quadraticCurveTo(.235,0,.19,.13);s.quadraticCurveTo(.13,.07,.05,.055);s.lineTo(-.03,.05);s.closePath();P.push(rp_pinta(new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false,curveSegments:8}).translate(0,.6,-.015),(p,i)=>new THREE.Color((p.getX(i)+p.getX(i+1)+p.getX(i+2))/3>.12?0xf1f6f8:0x9fb0bc)));},
  halberd(P){P.push(rp_pinta(new THREE.CylinderGeometry(.02,.024,2,10).translate(0,.35,0),0x9a6238),rp_pinta(new THREE.ConeGeometry(.045,.32,4).translate(0,1.5,0),0xe4edf1));const Q=[];ARMAS_L.axe(Q);P.push(Q[2].translate(0,.66,0));},
  staff(P){P.push(rp_pinta(tubo([[0,-.75,0],[.015,-.2,0],[-.01,.35,.01],[.02,.8,0],[.09,.98,0],[.05,1.12,0],[-.05,1.1,0],[-.04,.99,0]],.024,40),0x8a5a38));for(let i=0;i<7;i++)P.push(rp_pinta(bolaL(0,0,0,.022,.062,.012).rotateZ(-1+i*.36).translate(-.02+Math.sin(i*1.9)*.07,.9+.035*i,.02*Math.cos(i*2)),i%2?0x5fae4e:0x86cc5e));P.push(rp_pinta(bolaL(.01,1.045,0,.036),0xffd23c));for(const y of [.62,.68])P.push(rp_pinta(new THREE.TorusGeometry(.028,.009,6,14).rotateX(1.5708).translate(.012,y,0),0xc8353c));},
  Round_Shield(P){P.push(rp_pinta(new THREE.SphereGeometry(.62,26,8,0,6.2832,0,.55).rotateX(1.5708).translate(0,0,-.5),0x9a6238),rp_pinta(new THREE.TorusGeometry(.324,.022,8,36).translate(0,0,.03),0x5a3626),rp_pinta(bolaL(0,0,.12,.07,.07,.04),0xe6b548));for(let i=0;i<10;i++){const a=i*.6283;P.push(rp_pinta(bolaL(Math.sin(a)*.255,Math.cos(a)*.255,.075,.016),0xe6b548));}},
  Badge_Shield(P){const s=new THREE.Shape();s.moveTo(0,-.46);s.quadraticCurveTo(-.31,-.2,-.31,.2);s.quadraticCurveTo(-.15,.3,0,.33);s.quadraticCurveTo(.15,.3,.31,.2);s.quadraticCurveTo(.31,-.2,0,-.46);const g=(k,z,c)=>P.push(rp_pinta(new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false,curveSegments:10}).scale(k,k,1).translate(0,0,z),c));g(1,0,0xe6b548);g(.88,.012,0xb8c6d0);P.push(rp_pinta(bolaL(0,.02,.05,.075,.075,.035),0xe6b548));}
};
function armaLisa(n){if(!ARMAS_L[n])return null;const m=new THREE.Mesh(geoLiso('arma'+n,()=>{const P=[];ARMAS_L[n](P);return rp_junta(P);}),LISO_MAT);m.userData.sinBorde=true;m.castShadow=true;return m;}

/* =========================================================
   BRAZOS NATURALES. Las animaciones del kit llevan los brazos abiertos y casi quietos; aquí se rehacen encima:
   cuelgan junto al cuerpo en reposo y, al andar, cada brazo va adelante con la pierna contraria y el codo se dobla al correr.
   Solo actúa en BRAZOS_EN; en ataques, saludos y demás manda la animación, con un paso suave entre una y otra.
   ========================================================= */
/* sep: cuánto se separan del cuerpo; ade: hacia adelante; vai: vaivén; codo: doblez; do: doblez extra al ir adelante; den: antebrazo hacia adentro */
const BRAZOS_EN={Idle:{sep:.2,ade:-.05,vai:0,codo:.3,do:0,den:.03},Walking_A:{sep:.19,ade:-.05,vai:.5,codo:.38,do:.22,den:.06},Running_A:{sep:.24,ade:-.12,vai:.72,codo:1.4,do:.2,den:.28},Jump_Idle:{sep:.62,ade:.3,vai:.25,codo:.75,do:0,den:.1}};
BRAZOS_EN.Unarmed_Idle=BRAZOS_EN.Idle;for(const n of ['Walking_B','Walking_C','Walking_D_Skeletons','Walking_Backwards'])BRAZOS_EN[n]=BRAZOS_EN.Walking_A;BRAZOS_EN.Running_B=BRAZOS_EN.Running_A;
/* en un golpe con la derecha, la izquierda queda recogida en guardia */
const GUARDIA={sep:.3,ade:-.15,vai:0,codo:1.35,do:0,den:.25};
const br_v=vec3(),br_w=vec3(),br_x=vec3(1,0,0),br_y=vec3(0,1,0),br_q=new THREE.Quaternion(),br_r=new THREE.Quaternion(),br_t=new THREE.Quaternion(),br_e=new THREE.Euler();
/* guarda la pose de nacimiento de cada hueso del brazo; se llama antes de la primera animación */
function prepararBrazos(ch){const R=ch.root,B=ch.br={w:0,wl:0,t:Math.random()*6,cur:{...BRAZOS_EN.Idle},L:[]};let sk;R.traverse(o=>{if(!sk&&o.isSkinnedMesh)sk=o.skeleton;});
  const mu=n=>{const i=sk.bones.findIndex(b=>b.name===n),m=sk.boneInverses[i].clone().invert(),p=vec3(),q=new THREE.Quaternion();m.decompose(p,q,vec3());return{b:sk.bones[i],p,q};};
  const w=ch.def.weapon||'',palo=/lance|staff|stick|halberd/.test(w),filo=/sword|axe/.test(w);
  for(const [n,s] of [['l',1],['r',-1]]){const pa=mu('chest'),u=mu('upperarm'+n),l=mu('lowerarm'+n),m=mu('wrist'+n),h=R.getObjectByName('handslot'+n);if(u.b.parent!==pa.b)Object.assign(pa,mu(u.b.parent.name));
    B.L.push({s,u,l,h,pi:pa.q.clone().invert(),du:l.p.clone().sub(u.p).normalize(),dl:m.p.clone().sub(l.p).normalize(),muslo:mu('upperleg'+n),rod:R.getObjectByName('lowerleg'+n),muneca:R.getObjectByName('wrist'+n),mano:R.getObjectByName('hand'+n),
      /* una mano cargada se mueve menos */ carga:n==='l'?(w==='bow'||ch.def.shield?.45:1):palo?.35:filo?.75:1,palo:n==='r'&&palo,filo:n==='r'&&filo});}
  for(const a of B.L)for(const b of [a.muneca,a.mano,a.h]){b.userData.q0=b.quaternion.clone();const m=b.name.startsWith('handslot')?b:null;if(m){ch.root.updateMatrixWorld(true);m.userData.w0=ch.root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(m.getWorldQuaternion(new THREE.Quaternion()));}}
  const j=B.L[0];br_v.copy(j.rod.position).applyQuaternion(j.muslo.b.quaternion);B.pi=br_v.length();}
function moverBrazos(ch,dt){const B=ch.br,golpe=ch.lock>0&&/^1H_Melee/.test(ch.curName),E=golpe?GUARDIA:BRAZOS_EN[ch.curName],on=E&&!golpe&&!(ch.lock>0)&&!ch.pose;B.w+=((on?1:0)-B.w)*(1-Math.exp(-dt*(on?9:22)));B.wl+=((on||golpe&&!ch.def.shield&&!ch.arco?1:0)-B.wl)*(1-Math.exp(-dt*(on?9:22)));if(!B.nuevo){B.nuevo=1;if(on){B.w=B.wl=1;Object.assign(B.cur,E);}}B.t+=dt;if(E)for(const k in B.cur)B.cur[k]+=(E[k]-B.cur[k])*(1-Math.exp(-dt*10));
  ch.rel=[];if(B.w<.01&&B.wl<.01)return;const c=B.cur;
  /* el paso se lee de las piernas: así calza con cualquier velocidad o mezcla */
  const pz=B.L.map(a=>br_v.copy(a.rod.position).applyQuaternion(a.muslo.b.quaternion).z),paso_=clamp((pz[0]-pz[1])/(B.pi*1.05),-1,1),res=Math.sin(B.t*1.9);
  for(const a of B.L){const W=a.s>0?B.wl:B.w,peso=W*W*(3-2*W);if(W<.01)continue;const g=paso_*-a.s,cg=a.carga;for(const b of [a.u.b,a.l.b,a.muneca,a.mano,a.h])ch.rel.push([b,b.quaternion.clone()]);
    const th=c.ade+g*c.vai*cg+res*.015,co=(c.codo+Math.max(0,g)*c.do)*(cg<.5&&c.codo>1?.75:1),se=c.sep+res*.012+(a.palo?.08:0),f=th+co,de=c.den;
    /* direcciones en el espacio del pecho: +z adelante, +x a la izquierda */
    br_v.set(a.s*Math.sin(se),-Math.cos(se)*Math.cos(th),Math.cos(se)*Math.sin(th)).normalize();br_w.set(a.s*(Math.sin(se)*.6-de),-Math.cos(f),Math.sin(f)).normalize();
    br_q.setFromUnitVectors(a.du,br_v);br_t.copy(br_q).multiply(a.u.q);br_r.copy(a.pi).multiply(br_t);a.u.b.quaternion.slerp(br_r,peso);
    br_r.setFromUnitVectors(br_x.copy(a.dl).applyQuaternion(br_q),br_w).multiply(br_q).multiply(a.l.q);a.l.b.quaternion.slerp(br_t.invert().multiply(br_r),peso);
    for(const b of [a.muneca,a.mano])b.quaternion.slerp(b.userData.q0,peso);
    /* el arma: los palos van parados y el filo descansa hacia abajo y afuera, salvo al correr */
    a.h.quaternion.slerp(a.h.userData.q0,peso);if(a.palo||a.filo){const k=a.palo?-(1.5708-clamp(f,0,1.5)):.75*(1-clamp((f-.35)/.9,0,1));br_e.set(k*peso,(a.filo?-.7:0)*peso,0,'YXZ');br_t.setFromEuler(br_e);
      /* girar alrededor de los ejes del personaje: se pasa por la orientación de nacimiento de la mano */a.h.quaternion.multiply(br_q.copy(a.h.userData.w0).invert().multiply(br_t).multiply(a.h.userData.w0));}}}
/* deshace moverBrazos, para que la animación siga desde su propia pose */
function tensar(ch){for(const [b,q] of ch.rel)b.quaternion.copy(q);ch.rel=null;}
