/* =========================================================
   CABEZA PROPIA: malla lisa hecha aquí, con la cara dibujada a su medida (no usa la cabeza del modelo).
   Medidas en el espacio del hueso de la cabeza, igual que CUERPOS (k = 1).
   ========================================================= */
const CAB={cy:.29,arriba:.3,abajo:.312,x:.25,z:.238,zb:.262,ojo:[.094,.232],ceja:[.097,.302],nariz:.158,boca:.082};
/* dos tonos lisos, luz y sombra, con el corte apenas suavizado */
const GRAD_PIEL=(()=>{const n=128,d=new Uint8Array(n);for(let i=0;i<n;i++){const t=clamp((i/(n-1)-.55)/.035,0,1);d[i]=70+185*t*t*(3-2*t);}const t=new THREE.DataTexture(d,n,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;})();
const gau=(x,s)=>Math.exp(-(x/s)*(x/s));
/* punto de la cabeza: a = giro (0 al frente), p = altura (-pi/2 a pi/2) */
function cabPunto(a,p,w,extra=0,cara=true){const s=Math.sin(p),c=Math.pow(Math.max(0,Math.cos(p)),.86),y=CAB.cy+s*(s>0?CAB.arriba:CAB.abajo),f=Math.cos(a),
    mej=1+.15*gau(s+.56,.3),X=CAB.x*c*mej,Z=(f>0?CAB.z:CAB.zb)*c*(f>0?1+.24*gau(s+.8,.3):1);
  let x=Math.sin(a)*X,z=f*Z;if(extra){const l=Math.hypot(x,(y-CAB.cy)*.8,z)||1,e=1+extra/l;x*=e;z*=e;w.set(x,CAB.cy+(y-CAB.cy)*(1+extra/.3*Math.abs(s)),z);return w;}
  if(cara&&f>0){z+=.04*gau(x,.046)*gau(y-CAB.nariz,.036)+.012*gau(x,.026)*gau(y-.215,.05);/* nariz */
    z+=.012*gau(x,.07)*gau(y-.012,.035);/* mentón */z-=.012*(gau(x-CAB.ojo[0],.05)+gau(x+CAB.ojo[0],.05))*gau(y-CAB.ojo[1],.045);/* cuencas */}
  return w.set(x,y,z);}
const CAB_UV=[.32,.64];/* medio ancho y alto que cubre el dibujo */
function geoCabeza(){const nu=120,nv=84,g=sup(nu,nv,(u,v,w)=>{const t=u*2-1,a=Math.sign(t)*Math.pow(Math.abs(t),1.35)*Math.PI;cabPunto(a,(v-.5)*Math.PI,w);}),P=g.attributes.position,U=g.attributes.uv,N=g.attributes.normal;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);U.setXY(i,z<-.02?(x<0?.002:.998):.5+x/CAB_UV[0]/2,clamp((y+.04)/CAB_UV[1],0,1));}
  for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,n=new THREE.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(b,n.x,n.y,n.z);}
  /* luz pareja: las normales siguen la forma redonda, y la nariz casi no corta la sombra */
  const A=vec3();for(let i=0;i<P.count;i++){const y=P.getY(i),z=P.getZ(i);if(z<0)continue;const n=vec3(P.getX(i)/.066,(y-CAB.cy)/.11,z/.052).normalize();A.fromBufferAttribute(N,i).lerp(n,.78).normalize();N.setXYZ(i,A.x,A.y,A.z);}
  return g;}
const mez=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
function dibujarCabeza(piel,pelo,ojos){const S=1024,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),k=S/CAB_UV[1],hx=n=>'#'+new THREE.Color(n).getHexString();
  g.fillStyle=hx(piel);g.fillRect(0,0,S,S);g.setTransform(k,0,0,-k,S/2,S-.04*k);g.lineCap=g.lineJoin='round';
  const mancha=(x,y,rx,ry,col,a)=>{g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1),C=new THREE.Color(col),r=t=>`rgba(${C.getStyle().match(/\d+/g).join(',')},${t})`;q.addColorStop(0,r(a));q.addColorStop(.5,r(a*.55));q.addColorStop(1,r(0));g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();};
  const som=mez(piel,0x7a3418,.42),osc=mez(piel,0x4a1c10,.72);
  for(const s of [-1,1])mancha(s*.142,.13,.055,.04,0xe0604a,.26);
  mancha(0,.15,.05,.03,0xd8624a,.2);
  /* nariz: sombra suave abajo y dos hoyitos */
  mancha(0,.128,.05,.016,som,.6);for(const s of [-1,1]){g.fillStyle=osc;g.globalAlpha=.75;g.beginPath();g.ellipse(s*.0185,.1335,.0085,.0042,s*.35,0,7);g.fill();g.globalAlpha=1;}
  for(const s of [-1,1]){g.save();g.translate(s*CAB.ojo[0],CAB.ojo[1]);g.scale(s*1.02,.93);
    mancha(0,.006,.066,.056,som,.3);
    const forma=()=>{g.beginPath();g.moveTo(-.047,-.008);g.bezierCurveTo(-.034,.036,.022,.045,.05,.005);g.bezierCurveTo(.036,-.026,-.02,-.034,-.047,-.008);g.closePath();};
    forma();g.fillStyle='#fffdf8';g.fill();g.save();g.clip();
    const ir=g.createRadialGradient(0,-.008,.004,0,.002,.033);ir.addColorStop(0,mez(ojos,0xd08a4a,.45));ir.addColorStop(.7,hx(ojos));ir.addColorStop(1,mez(ojos,0,.6));g.fillStyle=ir;g.beginPath();g.arc(0,.003,.032,0,7);g.fill();g.fillStyle='#120a08';g.beginPath();g.arc(0,.003,.0165,0,7);g.fill();
    g.fillStyle='rgba(40,16,10,.28)';g.beginPath();g.ellipse(0,.04,.06,.02,0,0,7);g.fill();g.restore();
    g.fillStyle='#fff';g.beginPath();g.arc(-s*.011,.015,.0088,0,7);g.fill();g.globalAlpha=.75;g.beginPath();g.arc(s*.012,-.009,.0045,0,7);g.fill();g.globalAlpha=1;
    /* párpado de arriba, con pestaña hacia afuera */
    g.fillStyle='#1c100d';g.beginPath();g.moveTo(-.049,-.01);g.bezierCurveTo(-.036,.038,.022,.047,.052,.004);g.lineTo(.057,.011);g.bezierCurveTo(.028,.058,-.038,.05,-.049,-.01);g.fill();
    g.strokeStyle=som;g.lineWidth=.0035;g.beginPath();g.moveTo(-.03,-.0265);g.quadraticCurveTo(.006,-.036,.037,-.016);g.stroke();
    /* ceja */g.restore();g.save();g.translate(s*CAB.ceja[0],CAB.ceja[1]);g.scale(s,1);g.fillStyle=mez(pelo,0x000000,.15);g.beginPath();g.moveTo(-.055,-.004);g.bezierCurveTo(-.05,.02,-.01,.028,.03,.021);g.quadraticCurveTo(.054,.014,.068,-.01);g.quadraticCurveTo(.042,-.003,.016,-.006);g.bezierCurveTo(-.012,-.006,-.034,-.01,-.047,-.016);g.quadraticCurveTo(-.057,-.015,-.055,-.004);g.fill();g.restore();}
  /* sonrisa */
  g.save();g.translate(0,CAB.boca);const boca=()=>{g.beginPath();g.moveTo(-.083,.017);g.bezierCurveTo(-.045,.002,.045,.002,.083,.017);g.bezierCurveTo(.066,-.04,.03,-.05,0,-.05);g.bezierCurveTo(-.03,-.05,-.066,-.04,-.083,.017);g.closePath();};
  mancha(0,-.066,.045,.012,som,.5);boca();g.fillStyle='#7a2a2c';g.fill();g.save();g.clip();g.fillStyle='#fffaf0';g.beginPath();g.moveTo(-.09,.03);g.lineTo(.09,.03);g.lineTo(.076,.0);g.bezierCurveTo(.045,-.034,-.045,-.034,-.076,.0);g.fill();
  g.fillStyle='#d9686a';g.beginPath();g.ellipse(0,-.054,.036,.014,0,0,7);g.fill();g.strokeStyle='rgba(150,120,110,.35)';g.lineWidth=.0018;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*.0175,.02);g.lineTo(i*.0168,-.024);g.stroke();}g.restore();
  boca();g.strokeStyle='#8c3f38';g.lineWidth=.0055;g.stroke();for(const s of [-1,1]){g.strokeStyle=som;g.lineWidth=.005;g.beginPath();g.moveTo(s*.084,.028);g.quadraticCurveTo(s*.095,.016,s*.088,.004);g.stroke();}g.restore();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
/* mechón: cinta gruesa que nace en la línea del pelo, sigue una curva y termina en punta */
function mecha(P,pts,w,gr=.4,k0=.9){const cur=new THREE.CatmullRomCurve3(pts),t=new THREE.Vector3(),q=new THREE.Vector3(),l=new THREE.Vector3(),n=new THREE.Vector3(),o0=new THREE.Vector3(0,CAB.cy,-.01),col=new THREE.Color();
  const g=sup(10,16,(u,v,o)=>{const s=1-v;cur.getPoint(s,q);cur.getTangent(s,t);n.copy(q).sub(o0).normalize();l.crossVectors(t,n).normalize();n.crossVectors(l,t).normalize();const R=w*(s<.45?.55+.45*Math.sin(s/.45*1.5708):Math.pow(Math.max(0,1-((s-.45)/.55)**1.8),.8))+.0006,A=u*6.2832,c=Math.cos(A),z=Math.sin(A);o.copy(q).addScaledVector(l,Math.sign(c)*Math.pow(Math.abs(c),.8)*R).addScaledVector(n,z*R*gr);});
  P.push(rp_pinta(g,(p,i)=>col.setScalar(k0*(.86+.4*clamp((p.getY(i)-.42)/.24,0,1)))));}
function peloPropio(P){const w=new THREE.Vector3(),col=new THREE.Color();
  const linea=a=>{const s=Math.abs(a),T=[[0,.412],[.5,.416],[.82,.392],[.98,.35],[1.1,.29],[1.2,.225],[1.32,.215],[1.42,.262],[1.75,.26],[1.98,.17],[2.4,.075],[3.15,.06]];for(let i=1;i<T.length;i++)if(s<=T[i][0]){const t=(s-T[i-1][0])/(T[i][0]-T[i-1][0]);return T[i-1][1]+(T[i][1]-T[i-1][1])*t;}return .06;};
  const alt=y=>Math.asin(clamp((y-CAB.cy)/(y>CAB.cy?CAB.arriba:CAB.abajo),-1,1));
  const pt=(a,f,e,o=new THREE.Vector3())=>{const p0=alt(linea(a));return cabPunto(a,p0+(1.5708-p0)*f,o,e,false);};
  /* base corta, más gruesa arriba */
  P.push(rp_pinta(sup(120,30,(u,v,o)=>{const a=(u*2-1)*Math.PI,s=Math.abs(a);pt(a,v,v<=0?-.006:.012+.03*clamp((v-.25)/.4,0,1)+.006*clamp(v*10,0,1),o);}),(p,i)=>col.setScalar(p.getY(i)<.4?.8:.9)));
  /* copete: cintas grandes desde la frente hacia arriba y atrás, un poco al lado */
  const alto=(a,k,z,h,ladeo)=>{const b=pt(a,.02,.004),m=pt(a*.96+ladeo*.25,.24,.055*h),e=pt(a*.9+ladeo*.6,.5,.09*h),f=pt(a*.8+ladeo,z,.092*h);f.y+=.012*h;return[b,m,e,f];};
  for(const [a,w0,z,h] of [[-1.0,.062,.62,.62],[-.72,.072,.7,.85],[-.42,.078,.76,1.02],[-.1,.08,.78,1.12],[.22,.08,.76,1.08],[.54,.074,.7,.92],[.84,.066,.62,.7]])mecha(P,alto(a,1,z,h,.3),w0,.46,.95+.1*Math.sin(a*9));
  /* segunda capa: puntas que asoman detrás del copete */
  for(const [a,f,h,w0] of [[-.95,.42,.8,.06],[-.45,.5,1.12,.066],[.1,.52,1.25,.068],[.62,.46,1.05,.062],[1.5,.5,.65,.055],[-1.5,.5,.6,.055],[2.2,.5,.7,.066],[-2.2,.5,.7,.066],[3.0,.5,.75,.068],[2.65,.3,.45,.06],[-2.65,.3,.45,.06],[1.85,.3,.4,.055],[-1.85,.3,.4,.055]]){const b=pt(a,f,.0),m=pt(a,f+.12,.07*h),e=pt(a+.12,f+.26,.085*h),t=e.clone().add(new THREE.Vector3(.03,.025*h,-.015));mecha(P,[b,m,e,t],w0,.5,.88);}
}
const CABEZAS={};
function cabezaPropia(root,def){const hb=root.getObjectByName('head'),G=CABEZAS,ap=def.cabeza;
  G.geo??=geoCabeza();const km='mat'+[ap.piel,ap.pelo,ap.ojos];G[km]??=new THREE.MeshToonMaterial({map:dibujarCabeza(ap.piel,ap.pelo,ap.ojos),gradientMap:GRAD_PIEL});const kp='piel'+ap.piel;G[kp]??=new THREE.MeshToonMaterial({color:ap.piel,vertexColors:true,gradientMap:GRAD_PIEL});
  if(!G.extra){const P=[];for(const s of [-1,1]){P.push(rp_pinta(new THREE.SphereGeometry(1,20,16).scale(.022,.05,.036).rotateY(s*.45).rotateZ(-s*.12).translate(s*.262,.205,-.02),0xffffff));P.push(rp_pinta(new THREE.SphereGeometry(1,14,12).scale(.012,.031,.021).rotateY(s*.45).rotateZ(-s*.12).translate(s*.272,.207,-.002),0xd9a08c));}G.extra=rp_junta(P);}
  const c=new THREE.Mesh(G.geo,G[km]);c.name='cabeza';c.userData.sinBorde=true;const x=new THREE.Mesh(G.extra,G[kp]);x.userData.sinBorde=true;const cab=new THREE.Group();cab.scale.setScalar(1.1);cab.position.set(0,-.045,.012);cab.add(c,x);hb.add(cab);
  if(!G.pelo){const P=[];peloPropio(P);G.pelo=rp_junta(P);}const p=new THREE.Mesh(G.pelo,(G['pelo'+ap.pelo]??=new THREE.MeshToonMaterial({color:ap.pelo,vertexColors:true,gradientMap:GRAD_PIEL,side:THREE.DoubleSide})));p.name='pelo';p.userData.sinBorde=true;cab.add(p);}

/* =========================================================
   CUERPO PROPIO: volúmenes lisos sobre los huesos del modelo Vecino (mismas animaciones, armas y tamaño).
   aro: {p centro, r [ancho, fondo], w pesos por hueso}
   ========================================================= */
const vec3=(x,y,z)=>new THREE.Vector3(x,y,z),paso=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const PESO={
  torso:p=>{const h=1-paso(.82,1.0,p.y),c=paso(1.08,1.3,p.y);return[['hips',h],['chest',c],['spine',Math.max(0,1-h-c)]];},
  brazo:s=>p=>{const e=paso(1.24,1.07,p.y),m=paso(.95,.87,p.y),k=paso(.2,.31,Math.abs(p.x));return p.y>1.24?[['chest',1-k],['upperarm'+s,k]]:[['upperarm'+s,1-e],['lowerarm'+s,e*(1-m)],['hand'+s,e*m]];},
  mano:s=>()=>[['hand'+s,1]],
  pierna:s=>p=>{const h=paso(.64,.8,p.y),r=1-paso(.36,.52,p.y),f=1-paso(.07,.16,p.y);return h>0?[['hips',h],['upperleg'+s,1-h]]:[['upperleg'+s,1-r],['lowerleg'+s,r*(1-f)],['foot'+s,r*f]];},
  pie:s=>p=>{const t=paso(.17,.24,p.z);return[['foot'+s,1-t],['toes'+s,t]];}};
/* tubo con aros: lado fija hacia dónde mira el ancho */
function tuboAros(A,{lado=vec3(1,0,0),nu=28,nv=24,cua=1,arco=[0,1],tapa=true}={}){const C=new THREE.CatmullRomCurve3(A.map(a=>vec3(...a.p)),false,'centripetal'),R=t=>{const k=t*(A.length-1),i=Math.min(A.length-2,k|0),f=k-i,s=f*f*(3-2*f);return[0,1].map(j=>A[i].r[j]+(A[i+1].r[j]-A[i].r[j])*s);},c=vec3(),t=vec3(),x=vec3(),z=vec3();
  return sup(nu,nv,(u,v,o)=>{const s=1-v;C.getPoint(s,c);C.getTangent(s,t);z.crossVectors(lado,t).normalize();x.crossVectors(t,z).normalize();const [a,b]=R(s),g=(arco[0]+(arco[1]-arco[0])*u)*6.2832,X=Math.sin(g),Z=-Math.cos(g),q=e=>Math.sign(e)*Math.pow(Math.abs(e),cua);o.copy(c).addScaledVector(x,q(X)*a).addScaledVector(z,q(Z)*b);});}
const esfera=(x,y,z,a,b,c)=>new THREE.SphereGeometry(1,22,16).scale(a,b,c).translate(x,y,z);
function armarCuerpo(D){const Q=[],pon=(g,col,peso)=>Q.push([rp_pinta(g,col),peso]),lat=[['l',1],['r',-1]];const {piel,camisa,camisa2,chaleco,borde,faja,pant,pant2,cuero,cuero2}=D;
  const tor=(e=0,y0=.76,y1=1.56)=>[[.76,.176,.135,-.03],[.86,.17,.128,-.02],[.98,.172,.128,-.005],[1.12,.195,.142,0],[1.26,.225,.152,-.005],[1.36,.235,.145,-.012],[1.43,.205,.125,-.018],[1.485,.135,.105,-.02],[1.53,.098,.093,-.018]].filter(a=>a[0]>=y0-.001&&a[0]<=y1).map(([y,a,b,z])=>({p:[0,y,z],r:[a+e,b+e]}));
  pon(tuboAros(tor(),{nu:44,nv:40}),camisa,PESO.torso);
  /* cuello y escote en V */
  pon(tuboAros([{p:[0,1.4,-.02],r:[.09,.085]},{p:[0,1.52,-.018],r:[.078,.076]},{p:[0,1.66,-.015],r:[.078,.076]}]),piel,p=>{const k=paso(1.5,1.6,p.y);return[['chest',1-k],['head',k]];});
  const frente=(x,y)=>{const T=tor(),i=Math.max(0,Math.min(T.length-2,T.findIndex((a,j)=>j+1<T.length&&T[j+1].p[1]>=y))),f=(y-T[i].p[1])/(T[i+1].p[1]-T[i].p[1]),s=f*f*(3-2*f),a=T[i].r[0]+(T[i+1].r[0]-T[i].r[0])*s,b=T[i].r[1]+(T[i+1].r[1]-T[i].r[1])*s,z=T[i].p[2]+(T[i+1].p[2]-T[i].p[2])*f;return z+b*Math.sqrt(Math.max(0,1-(x/a)**2));};
  pon(sup(12,12,(u,v,o)=>{const y=1.315+.2*v,x=(u*2-1)*.07*v;o.set(x,y,frente(x,y)+.007);}),piel,PESO.torso);
  for(const s of [-1,1]){/* solapa del cuello */pon(sup(10,14,(u0,v,o)=>{const u=s>0?u0:1-u0,t=v,x=s*(.004+.092*t),y=1.305+.225*t,k=u*(.05-.018*t);const X=x+s*k,Y=Math.min(1.5,y-k*.35);o.set(X,y-k*.35,frente(Math.min(.12,Math.abs(X)),Y)+.024*(1-t*.3)+.006*Math.sin(u*3.14)-.05*paso(.75,1,t));}),camisa2,PESO.torso);}
  /* chaleco abierto */
  if(chaleco){const T=tor(.014,.86,1.44);for(const s of [-1,1]){
      const cha=(e,a0,a1,y0,y1,n=26)=>sup(n,26,(u,v,o)=>{const y=y0+(y1-y0)*v,i=Math.max(0,T.findIndex((a,j)=>j+1<T.length&&T[j+1].p[1]>=y)),A=T[i],B=T[i+1]||A,f=clamp((y-A.p[1])/((B.p[1]-A.p[1])||1),0,1),k=f*f*(3-2*f),rx=A.r[0]+(B.r[0]-A.r[0])*k+e,rz=A.r[1]+(B.r[1]-A.r[1])*k+e,z=A.p[2]+(B.p[2]-A.p[2])*f,g=a0(v)+(a1(v)-a0(v))*u;o.set(s*Math.sin(g)*rx,y,z+Math.cos(g)*rz);});
      const orilla=v=>.52-.12*Math.sin(v*2.6)+.1*paso(.7,1,v);
      if(s>0)pon(cha(0,orilla,v=>6.2832-orilla(v),.9,1.44,56),chaleco,PESO.torso);pon(cha(.006,v=>orilla(v)-.02,v=>orilla(v)+.085,.9,1.44,4),borde,PESO.torso);if(s>0)pon(cha(.005,orilla,v=>6.2832-orilla(v),.9,.925,56),borde,PESO.torso);
      for(let i=0;i<4;i++){const v=.15+i*.17,y=.9+.54*v,g=orilla(v)+.17;pon(esfera(s*Math.sin(g)*.2,y,frente(Math.sin(g)*.19,y)+.02,.012,.012,.007),0xe6b548,PESO.torso);}}}
  /* faja con caída */
  pon(tuboAros([{p:[0,.8,-.026],r:[.186,.146]},{p:[0,.825,-.024],r:[.196,.155]},{p:[0,.87,-.018],r:[.194,.152]},{p:[0,.9,-.015],r:[.182,.142]}],{nu:44,nv:10}),faja,PESO.torso);
  pon(tuboAros([{p:[0,.852,-.02],r:[.199,.158]},{p:[0,.86,-.02],r:[.199,.158]}],{nu:44,nv:2}),D.faja2,PESO.torso);
  for(const [dx,l,g] of [[0,.2,.1],[.05,.16,.3]])pon(sup(5,8,(u,v,o)=>{const t=1-v;o.set(-.135-dx*.7+(u-.5)*(.05+.02*t)-t*.02,.85-l*t,.105-dx*.5+.03*Math.sin(t*2));}),(p,i)=>new THREE.Color(p.getY(i)<.85-l*.82?D.faja2:faja),()=>[['hips',1]]);
  /* cadera */
  pon(tuboAros([{p:[0,.6,-.045],r:[.05,.08]},{p:[0,.66,-.045],r:[.165,.13]},{p:[0,.74,-.035],r:[.187,.146]},{p:[0,.84,-.025],r:[.178,.137]}],{nu:40}),pant,()=>[['hips',1]]);
  for(const [n,s] of lat){const X=(x,y,z)=>[s*x,y,z];
    /* manga arremangada, antebrazo y mano que empuña */
    pon(tuboAros([{p:X(.15,1.415,-.02),r:[.06,.06]},{p:X(.21,1.42,-.026),r:[.085,.092]},{p:X(.283,1.385,-.037),r:[.088,.092]},{p:X(.35,1.29,-.05),r:[.078,.08]},{p:X(.41,1.175,-.062),r:[.076,.076]},{p:X(.445,1.105,-.062),r:[.07,.07]}],{lado:vec3(0,0,1)}),camisa,PESO.brazo(n));
    pon(tuboAros([{p:X(.425,1.15,-.063),r:[.074,.074]},{p:X(.43,1.14,-.063),r:[.09,.09]},{p:X(.448,1.1,-.06),r:[.091,.091]},{p:X(.46,1.075,-.058),r:[.08,.08]},{p:X(.455,1.08,-.058),r:[.05,.05]}],{lado:vec3(0,0,1),nv:16}),camisa2,PESO.brazo(n));
    pon(tuboAros([{p:X(.42,1.16,-.066),r:[.052,.052]},{p:X(.47,1.06,-.056),r:[.06,.058]},{p:X(.52,.965,-.04),r:[.05,.048]},{p:X(.557,.89,-.024),r:[.038,.042]},{p:X(.58,.82,-.008),r:[.036,.046]},{p:X(.596,.77,.008),r:[.032,.044]}],{lado:vec3(0,0,1)}),piel,PESO.brazo(n));
    const cen=vec3(...X(.611,.703,.019)),eje=vec3(0,.12,1).normalize(),afu=vec3(s*.95,.28,0).normalize(),arr=vec3().crossVectors(eje,afu).normalize();if(arr.y<0)arr.negate();
    pon(esfera(0,0,0,.034,.062,.056).applyMatrix4(new THREE.Matrix4().makeBasis(afu,arr,eje)).translate(...cen.clone().addScaledVector(arr,.052).addScaledVector(afu,.012).toArray()),piel,PESO.mano(n));
    for(let i=0;i<4;i++){const z=-.042+i*.028,pts=[];for(let k=0;k<=8;k++){const g=.75-k/8*3.5,R=.04-.003*Math.abs(i-1.5);pts.push(cen.clone().addScaledVector(afu,Math.cos(g)*R).addScaledVector(arr,Math.sin(g)*R).addScaledVector(eje,z).toArray());}pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>vec3(...p))),12,.0165,10),piel,PESO.mano(n));pon(esfera(...pts[8],.0165,.0165,.0165),piel,PESO.mano(n));}
    {const b=cen.clone().addScaledVector(arr,.055).addScaledVector(eje,.035),pts=[b.clone().addScaledVector(afu,-.01),b.clone().addScaledVector(afu,-.036).addScaledVector(eje,.014).addScaledVector(arr,-.022),cen.clone().addScaledVector(afu,-.036).addScaledVector(eje,.05).addScaledVector(arr,.002)];pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),10,.019,10),piel,PESO.mano(n));pon(esfera(...pts[2].toArray(),.019,.019,.019),piel,PESO.mano(n));}
    /* calzón corto abombado */
    pon(tuboAros([{p:X(.098,.77,-.04),r:[.09,.12]},{p:X(.125,.7,-.045),r:[.11,.128]},{p:X(.165,.57,-.028),r:[.112,.118]},{p:X(.198,.45,-.008),r:[.108,.112]},{p:X(.212,.37,.008),r:[.096,.1]},{p:X(.217,.335,.016),r:[.07,.075]}],{nv:30}),pant,PESO.pierna(n));
    pon(tuboAros([{p:X(.213,.36,.01),r:[.085,.09]},{p:X(.214,.35,.012),r:[.09,.095]},{p:X(.219,.322,.02),r:[.088,.093]},{p:X(.221,.312,.022),r:[.07,.075]}],{nv:10}),pant2,PESO.pierna(n));
    pon(tuboAros([{p:X(.21,.38,.004),r:[.058,.06]},{p:X(.23,.28,.03),r:[.064,.068]},{p:X(.258,.18,.066),r:[.052,.054]},{p:X(.278,.1,.085),r:[.044,.046]}]),piel,PESO.pierna(n));
    /* botín de cuero */
    pon(tuboAros([{p:X(.25,.205,.052),r:[.055,.057]},{p:X(.251,.2,.053),r:[.069,.071]},{p:X(.258,.165,.062),r:[.067,.07]},{p:X(.272,.1,.078),r:[.058,.064]},{p:X(.278,.05,.085),r:[.055,.066]}],{nv:16}),(p,i)=>new THREE.Color(p.getY(i)>.168?cuero2:cuero),PESO.pierna(n));
    const di=vec3(s*.44,0,.9).normalize(),pe=vec3(di.z,0,-di.x),o=vec3(s*.272,0,.075),pp=(d,y)=>o.clone().addScaledVector(di,d).setY(y).toArray();
    pon(tuboAros([{p:pp(-.075,.045),r:[.012,.012]},{p:pp(-.062,.05),r:[.045,.042]},{p:pp(0,.062),r:[.056,.056]},{p:pp(.07,.056),r:[.057,.05]},{p:pp(.14,.045),r:[.063,.04]},{p:pp(.2,.038),r:[.052,.034]},{p:pp(.232,.034),r:[.012,.014]}],{lado:pe,nv:28}),cuero,PESO.pie(n));
    pon(tuboAros([{p:pp(-.082,.012),r:[.01,.011]},{p:pp(-.068,.012),r:[.05,.013]},{p:pp(.05,.012),r:[.06,.013]},{p:pp(.15,.012),r:[.068,.013]},{p:pp(.215,.012),r:[.055,.013]},{p:pp(.243,.012),r:[.012,.011]}],{lado:pe,nv:20,cua:.6}),cuero2,PESO.pie(n));}
  return Q;}
const CUERPO_MAT=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:GRAD_PIEL,side:THREE.DoubleSide}),CUERPO_GEO={};
function cuerpoPropio(root,D){let sk;root.traverse(o=>{if(o.isSkinnedMesh){sk??=o;o.visible=false;}});const k=JSON.stringify(D);
  if(!CUERPO_GEO[k]){const Q=armarCuerpo(D),g=rp_junta(Q.map(q=>q[0])),N=g.attributes.position.count,I=new Uint16Array(N*4),W=new Float32Array(N*4),id={};sk.skeleton.bones.forEach((b,i)=>id[b.name]=i);let n=0;const v=vec3(),p=g.attributes.position;
    for(const [q,f] of Q)for(let i=0,m=q.attributes.position.count;i<m;i++,n++){const L=f(v.fromBufferAttribute(p,n)).filter(x=>x[1]>.001).slice(0,4),s=L.reduce((a,x)=>a+x[1],0)||1;L.forEach(([b,w],j)=>{I[n*4+j]=id[b];W[n*4+j]=w/s;});}
    g.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));CUERPO_GEO[k]=g;}
  const m=new THREE.SkinnedMesh(CUERPO_GEO[k],CUERPO_MAT);m.name='cuerpo';m.userData.ropa=true;m.userData.sinBorde=true;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;sk.parent.add(m);m.bind(sk.skeleton,sk.bindMatrix);}

/* sable propio: hoja curva y lisa, guarda de latón y empuñadura de cuero. Sale hacia +y desde la mano. */
let SABLE_GEO=null;
function sableLiso(){if(!SABLE_GEO){const P=[],cx=y=>-.16*Math.pow(Math.max(0,y-.1)/1,2);
  P.push(rp_pinta(new THREE.CylinderGeometry(.021,.024,.17,12).translate(0,.0,0),0x4a2c22));for(let i=0;i<4;i++)P.push(rp_pinta(new THREE.TorusGeometry(.0235,.004,6,14).rotateX(1.5708).translate(0,-.055+i*.035,0),0xd9a93e));
  P.push(rp_pinta(new THREE.SphereGeometry(.033,14,10).translate(0,-.1,0),0xe6b548));P.push(rp_pinta(new THREE.CylinderGeometry(.058,.05,.022,18).scale(1.25,1,.62).translate(.01,.095,0),0xe6b548));
  P.push(rp_pinta(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.055,.095,0],[.088,.04,0],[.075,-.06,0],[.01,-.105,0]].map(p=>vec3(...p))),20,.0095,8),0xe6b548));
  const hoja=(e0,e1,z)=>sup(1,26,(u,v,o)=>{const y=.1+.78*v,w=.036*(1-paso(.82,1,v)*.98),x=cx(y);o.set(x+(e0+(e1-e0)*u)*w,y,z*(1-paso(.85,1,v)));});
  for(const k of [1,-1]){P.push(rp_pinta(hoja(-1,.15,.0).applyMatrix4(new THREE.Matrix4()).translate(0,0,k*.007),0xc9d6de));P.push(rp_pinta(hoja(.15,1,.0).translate(0,0,k*.005),0xf4f9fb));}
  P.push(rp_pinta(hoja(1,1.001,0),0xffffff));SABLE_GEO=rp_junta(P);}
  const m=new THREE.Mesh(SABLE_GEO,CUERPO_MAT);m.userData.sinBorde=true;m.castShadow=true;return m;}

/* brazos relajados junto al cuerpo, para posar en el inicio y la creación */
const rl_q=new THREE.Quaternion(),rl_r=new THREE.Quaternion(),rl_e=new THREE.Euler();
function relajar(ch,k=1){for(const [n,s] of [['l',1],['r',-1]])for(const [h,x,z] of [['upperarm',0,-.42],['lowerarm',-.12,-.1]]){const b=ch.root.getObjectByName(h+n);if(!b)continue;ch.root.updateMatrixWorld(true);b.parent.getWorldQuaternion(rl_q);ch.g.getWorldQuaternion(rl_r);rl_q.premultiply(rl_r.invert());rl_r.setFromEuler(rl_e.set(x*k,0,s*z*k));b.quaternion.premultiply(rl_q.clone().invert().multiply(rl_r).multiply(rl_q));}}
