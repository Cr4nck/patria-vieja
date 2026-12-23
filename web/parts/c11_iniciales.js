/* =========================================================
   PERSONAJES INICIALES: peinados y ropa de partida según los dibujos que mandó Josi
   (joven campesino, joven campesina y joven mapuche). Los usa c9_elegibles.js.
   ========================================================= */
/* pelo corto y desordenado: mechones en punta que suben y se van hacia un lado */
PELOS_LISOS.mechones=(P,o)=>{const pt=baseLisa(P,o.mujer?LINEA_M:LINEA_H,(a,v)=>.012+.026*clamp((v-.15)/.4,0,1),o.bajo);if(o.bajo)return;
  const pico=(a,f,l,alto,w,t,g=.3)=>{const b=pt(a,f,.012),m=pt(a+g*.35,f+l*.45,.05+.03*alto),n=pt(a+g*.8,f+l*.85,.075+.05*alto),e=n.clone().add(vec3(Math.sign(g)*.012,.05*alto,.012*Math.cos(a)));mecha(P,[b,m,n,e],w,.5,t);};
  /* copete, de adelante hacia atrás */
  [[-.92,.0,.5,.75],[-.62,.0,.58,1.15],[-.34,.0,.55,.9],[-.06,.0,.6,1.1],[.2,.0,.52,.8],[.46,.0,.5,.7],[.72,.02,.42,.55]].forEach(([a,f,l,h],i)=>pico(a,f,l,h,.066,[1.6,.8,1.1][i%3],.42));
  [[-1,.34],[-.55,.38],[-.1,.36],[.35,.38],[.85,.34],[1.35,.36],[-1.45,.36],[1.95,.4],[-1.95,.4],[2.6,.4],[-2.6,.4],[3.14,.42]].forEach(([a,f],i)=>pico(a,f,.36,.55+.35*((i*7)%5)/4,.066,[.82,1.5,1.1][i%3],Math.abs(a)>2?.15:.4));
  [[-.5,.66],[.1,.66],[.7,.66],[1.8,.68],[-1.6,.68],[3,.68]].forEach(([a,f],i)=>pico(a,f,.24,.5,.062,[1.5,.85][i%2],.5));
  /* costados y nuca: puntas cortas que se separan */
  for(const s of [-1,1]){for(let j=0;j<2;j++)for(let i=0;i<5;i++){const a=s*(1.16+i*.42+(j?.2:0)),f=.42-j*.24;mecha(P,[pt(a-s*.06,f+.16,.026),pt(a,f,.036),pt(a+s*.1,f-.13,.03),pt(a+s*.2,f-.2,.052)],.052,.45,[.8,1.4,1][(i+j)%3]);}
    mecha(P,[pt(s*1.1,.16,.02),pt(s*1.14,.02,.016),pt(s*1.16,-.12,.012),pt(s*1.15,-.26,.008)],.028,.4,.9);}};
/* pelo corto con chasquilla en puntas, que cae hacia un lado y deja ver parte de la frente */
PELOS_LISOS.chasquilla=(P,o)=>{const pt=baseLisa(P,o.mujer?LINEA_M:LINEA_H,(a,v)=>.014+.026*Math.sin(Math.min(1,v*1.3)*1.57),o.bajo);if(o.bajo)return;const T=[1.6,.8,1.15];
  /* puntas cortas paradas en la coronilla */
  for(let j=0;j<3;j++){const N=[11,9,5][j],f=[.4,.6,.82][j];for(let i=0;i<N;i++){const a=(i+(j%2)*.5)/N*6.2832-Math.PI,g=.22+.12*Math.sin(i*2.3+j),b=pt(a,f,.014),m=pt(a+g*.5,f+.1,.05),e=pt(a+g,f+.17,.082+.02*Math.sin(i*4.1+j));mecha(P,[b,m,e,e.clone().add(vec3(.01,.022,.008))],.05,.5,T[(i+j)%3]);}}
  /* chasquilla: nace arriba y cae en puntas; más larga hacia su izquierda */
  [[-.86,.1,.05,.038],[-.6,.12,.09,.04],[-.36,.1,.05,.042],[-.12,.16,-.1,.04],[.08,.18,-.2,.036],[.25,.2,-.27,.034],[.42,.2,-.33,.034],[.6,.18,-.27,.034],[.8,.14,-.32,.034]].forEach(([a,g,f1,w],i)=>mecha(P,[pt(a-g*1.5,.5,.03),pt(a-g*.8,.26,.056),pt(a-g*.2,.08,.05),pt(a+g*.25,f1*.6,.03),pt(a+g*.55,f1,.012)],w*1.25,.42,T[i%3]));
  [[-.02,-.16],[.18,-.28],[.37,-.37],[.55,-.31],[.74,-.4]].forEach(([a,f1],i)=>mecha(P,[pt(a-.2,.3,.05),pt(a-.06,.08,.056),pt(a+.03,f1,.02)],.024,.5,T[(i+1)%3]));
  for(const s of [-1,1]){for(let j=0;j<2;j++)for(let i=0;i<5;i++){const a=s*(1.14+i*.42+(j?.2:0)),f=.4-j*.22;mecha(P,[pt(a-s*.05,f+.16,.024),pt(a,f,.034),pt(a+s*.06,f-.14,.026),pt(a+s*.12,f-.24,.03)],.052,.42,T[(i+j)%3]);}
    mecha(P,[pt(s*1.12,.14,.018),pt(s*1.14,.0,.014),pt(s*1.15,-.16,.008)],.026,.4,.9);}};
/* partido al medio, con ondas hacia atrás y mechones sueltos junto a la cara */
const partido=(P,o,suelto)=>{const pt=baseLisa(P,LINEA_M,(a,v)=>.012+.028*Math.sin(Math.min(1,v*1.2)*1.57),o.bajo);
  for(const s of [-1,1]){if(!o.bajo){for(let i=0;i<7;i++){const k=i/6;mecha(P,[pt(s*.02,.02+k*.86,.006),pt(s*(.3+k*.25),.1+k*.62,.044),pt(s*(.72+k*.4),.02+k*.4,.046),pt(s*(1.14+k*.5),-.02+k*.26,.038),pt(s*(1.62+k*.5),-.04+k*.14,.022)],.056,.45,[1.4,.82,1.08][i%3]);}
      for(let i=0;i<4;i++)mecha(P,[pt(s*(1.7+i*.36),.62,.03),pt(s*(1.76+i*.36),.34,.04),pt(s*(1.8+i*.34),.08,.024)],.07,.32,i%2?.84:1.25);}
    for(const [a,l,w,c] of suelto){const b=pt(s*a,o.bajo?-.02:.08,.02);mecha(P,[b,vec3(b.x*1.07,b.y-l*.35,b.z+.012),vec3(b.x*1.1,b.y-l*.7,b.z+.018),vec3(b.x*1.03+s*c,b.y-l,b.z+.03)],w,.6,.96);}}return pt;};
/* trenza gruesa: tres cabos que se cruzan, amarrados abajo */
const trenzaGruesa=(P,pts,r,n,l=.1)=>{const cur=new THREE.CatmullRomCurve3(pts),q=vec3(),t=vec3(),x=vec3(),c=new THREE.Color(),Z=vec3(0,0,1);for(let i=0;i<n;i++){const k=i/(n-1),R=r*(1-.34*k);cur.getPoint(k,q);cur.getTangent(k,t);x.crossVectors(t,Z).normalize();const s=i%2?1:-1,g=Math.atan2(-t.x,-t.y);P.push(rp_pinta(new THREE.SphereGeometry(R,CAL<.8?8:12,CAL<.8?6:9).scale(.82,1.42,.86).rotateZ(s*.62-g).translate(q.x+x.x*s*R*.42,q.y+x.y*s*R*.42,q.z+(i%3-1)*.004),c.setScalar([1.4,.84,1.05][i%3]).getHex()));}
  cur.getPoint(1,q);const R=r*.66;for(const s of [-1,0,1])mecha(P,[vec3(q.x,q.y-R*1.3,q.z),vec3(q.x+s*R*.5,q.y-l*.6,q.z+.004),vec3(q.x+s*R*.35,q.y-l-R,q.z)],R*.72,.8,s?.86:1.05);};
PELOS_LISOS.trenza_lado=(P,o)=>{partido(P,o,[[1.0,.26,.017,.012],[1.16,.33,.013,-.02]]);trenzaGruesa(P,[vec3(.225,.12,-.13),vec3(.285,.03,-.05),vec3(.262,-.1,.075),vec3(.215,-.3,.135)],.062,10);};
PELOS_LISOS.trenzas_largas=(P,o)=>{partido(P,o,[[1.04,.24,.015,.014]]);for(const s of [-1,1])trenzaGruesa(P,[vec3(s*.235,.13,-.09),vec3(s*.29,.03,-.01),vec3(s*.262,-.12,.1),vec3(s*.21,-.31,.15)],.054,11);};
/* melena hasta los hombros, partida al medio, con puntas disparejas */
PELOS_LISOS.melena_suelta=(P,o)=>{const pt=partido(P,o,[]),c=new THREE.Color();P.push(rp_pinta(supL(44,12,(u,v,q)=>{const a=1.12+u*(6.2832-2.24),t=1-v,b=pt(a>Math.PI?a-6.2832:a,.1,.016),k=1+.09*Math.sin(t*2.2);q.set(b.x*k,b.y+(-.01-b.y)*t,b.z*k-.02*t);}),(p,i)=>c.setScalar(.82+.12*clamp((p.getY(i)+.1)/.5,0,1))));
  for(const s of [-1,1])for(let j=0;j<2;j++)for(let i=0;i<8;i++){const a=s*(1.12+i*.27+j*.13),b=pt(a,.0,.026+j*.008),l=-.03-.05*Math.sin(i*2.6+j*2+s),e=.03+.03*Math.abs(Math.sin(i*1.7+j));mecha(P,[b,vec3(b.x*1.09,b.y-.1,b.z*1.07+.004),vec3(b.x*1.13,(b.y+l)/2-.04,b.z*1.08),vec3(b.x*1.09,l+.03,b.z*1.05),vec3(b.x*1.09+s*e*Math.abs(Math.sin(a)),l-.035,b.z*1.05+e*Math.cos(a))],.054,.4,[1.45,.82,1.05][(i+j)%3]);}
  for(const s of [-1,1])mecha(P,[pt(s*1.0,.1,.02),pt(s*1.06,-.05,.03),vec3(s*.262,.12,.075),vec3(s*.285,.02,.07)],.022,.5,1.05);};
/* amarras de las trenzas: van aparte porque no llevan el color del pelo */
const amarra=(P,x,y,z,R,c)=>{for(const d of [0,1])P.push(rp_pinta(new THREE.TorusGeometry(R*.72,R*.36,6,14).rotateX(1.57).translate(x,y-R*(1+d*.6),z),c));};
Object.assign(AMARRAS,{trenza_lado:P=>amarra(P,.215,-.3,.135,.041,0x8a5230),trenzas_largas:P=>{for(const s of [-1,1])amarra(P,s*.21,-.31,.15,.0356,0xc0283a);}});

/* trarilonko de plata: placas unidas por argollas, cada una con su medalla */
GORROS_DET.trarilonko_plata=(P,o)=>{const A=0xe4eaee,B=0xaab4be,k=o.ancho||1,rx=.272*k,rz=.281*k,N=26,L=0xc6ced6;for(let i=0;i<N;i++){const a=(i+.5)/N*6.2832,en=(g,y,e=0,c=A)=>P.push(rp_pinta(g.rotateY(a).translate(Math.sin(a)*(rx+e),y,.004+Math.cos(a)*(rz+e)),c));
    en(new THREE.CylinderGeometry(.034,.034,.012,8).rotateY(.39).rotateX(1.5708).scale(1,.86,1),.412,.004,A);en(new THREE.CylinderGeometry(.02,.02,.012,8).rotateX(1.5708),.412,.009,L);
    en(new THREE.TorusGeometry(.0085,.003,5,10),.376,.01,B);en(new THREE.CylinderGeometry(.0235,.0235,.008,16).rotateX(1.5708).scale(1,1.12,1),.346,.012,A);en(new THREE.CylinderGeometry(.013,.013,.008,12).rotateX(1.5708),.346,.016,L);}
  P.push(rp_pinta(sup(48,1,(u,v,w)=>{const a=u*6.2832;w.set(Math.sin(a)*rx,.404+.016*v,.004+Math.cos(a)*rz);}),B));};

/* ---------- Ropa ---------- */
/* camisa de lino suelta: cuello, abertura corta y mangas anchas. manga 'subida' (remangada al codo) o 'puno' (hasta la muñeca) */
PRENDAS.camisa_lino=(K,{c,c2,manga='subida',cuello='solapa',alto=1.53,caida=1})=>{const {pon}=K,os=tono(c,-.1),W=PESO.torso,L={lado:vec3(0,0,1)};
  /* el cuerpo de la camisa cae un poco sobre la faja */
  pon(supL(48,20,(u,v,o)=>{const y=.86+(alto-.86)*v,[a,b,z]=K.en(y,.004),g=u*6.2832,k=caida*.032*gau(y-.985,.045),r=.006*Math.sin(g*9+1)*paso(1.15,.95,y);o.set(Math.sin(g)*(a+k+r),y,z+Math.cos(g)*(b+k+r));}),c,W);
  const ho=cuello==='solapa',y0=ho?1.25:1.345,an=ho?.074:.04;pon(supL(8,10,(u,v,o)=>{const y=y0+(1.52-y0)*v,x=(u*2-1)*an*Math.pow(v,.8);o.set(x,y,K.frente(x,y,.004)+.007);}),K.piel,W);
  if(ho){for(const s of [-1,1])pon(supL(8,12,(u0,v,o)=>{const u=s>0?u0:1-u0,t=v,x=s*(.002+.088*Math.pow(t,.8)),y=1.3+.232*t,an=(.035+.05*Math.sin(Math.min(1,t*1.15)*3.0))*(t>.02?1:0),X=x+s*u*an,Y=Math.min(1.5,y-u*an*.7);o.set(X,y-u*an*.75,K.frente(Math.min(.13,Math.abs(X)),Y,.004)+.02*(1-t*.3)+.008*Math.sin(u*3.14)-.05*paso(.78,1,t));}),c2,W);
    pon(supL(3,8,(u,v,o)=>{const y=1.1+.17*v,x=(u-.5)*.034;o.set(x,y,K.frente(x,y,.004)+.007);}),c2,W);for(const y of [1.13,1.2])K.boton(0,y,.014,0xb99a68,.0085);}
  else{pon(supL(30,4,(u,v,o)=>{const g=.24+u*(6.2832-.48),r=.112+.006*v;o.set(Math.sin(g)*r*1.04,1.475+.066*v-.014*Math.cos(g),-.016+Math.cos(g)*r);}),c2,PESO.pecho);for(const s of [-1,1])pon(supL(3,8,(u,v,o)=>{const x=s*(.004+an*Math.pow(v,.8))+(u-.5)*.018,y=y0+(1.5-y0)*v;o.set(x,y,K.frente(x,y,.004)+.013);}),c2,W);
    for(let i=0;i<8;i++){const x=(i-3.5)*.034;if(Math.abs(x)<.05)continue;const q=[];for(let j=0;j<4;j++){const y=1.41-j*.03;q.push([x*(1+j*.06),y,K.frente(x,y,.004)+.002]);}pon(tubo(q,.004,6),os,W);}}
  for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z],m=K.B.mujer?.9:1,W=PESO.brazo(n),r=(a,b=a)=>[a*m,b*m];
    if(manga==='subida'){pon(K.tubo([{p:X(.15*m,1.415,-.02),r:r(.062)},{p:X(.21*m,1.422,-.026),r:r(.088,.094)},{p:X(.283*m+.005,1.385,-.037),r:r(.094,.098)},{p:X(.35,1.29,-.05),r:r(.091,.093)},{p:X(.405,1.185,-.06),r:r(.094,.095)},{p:X(.44,1.11,-.062),r:r(.082)}],{...L,nv:14}),c,W);
      for(const [d,q] of [[0,.004],[.045,0]])pon(K.tubo([{p:X(.418+d*.62,1.15-d,-.063),r:r(.07)},{p:X(.421+d*.62,1.142-d,-.063),r:r(.1+q)},{p:X(.445+d*.6,1.095-d,-.06),r:r(.1+q)},{p:X(.45+d*.6,1.085-d,-.059),r:r(.066)}],{...L,nv:9}),d?c2:tono(c2,-.04),W);}
    else{pon(K.tubo([{p:X(.14*m,1.415,-.02),r:r(.06)},{p:X(.21*m,1.43,-.026),r:r(.092,.098)},{p:X(.283*m+.005,1.385,-.037),r:r(.095,.1)},{p:X(.35,1.29,-.05),r:r(.09,.092)},{p:X(.41,1.175,-.062),r:r(.092)},{p:X(.46,1.075,-.058),r:r(.097)},{p:X(.505,.99,-.045),r:r(.098)},{p:X(.53,.94,-.034),r:r(.08)},{p:X(.538,.925,-.03),r:r(.06)}],{...L,nv:20}),c,W);
      pon(K.tubo([{p:X(.53,.94,-.034),r:r(.05)},{p:X(.532,.935,-.033),r:r(.072)},{p:X(.557,.885,-.02),r:r(.07)},{p:X(.56,.878,-.019),r:r(.05)}],{...L,nv:7}),c2,W);}}};
/* faja ancha de tela, enrollada, sin puntas */
PRENDAS.faja_ancha=(K,{c})=>{const os=tono(c,-.22),cl=tono(c,.08);[[.83,.868,cl],[.862,.905,c],[.898,.945,cl]].forEach(([a,b,k],i)=>K.pon(supL(44,5,(u,v,o)=>{const g=u*6.2832,y=a+(b-a)*v+.008*Math.sin(g+i*2),[w,d,z]=K.en(y,.028+.014*Math.sin(v*3.14));o.set(Math.sin(g)*w,y,z+Math.cos(g)*d);}),k,PESO.torso));for(const y of [.866,.902])K.pon(K.manto(.03,()=>0,()=>6.2832,y-.004,y+.004,40,2),os,PESO.torso);};
/* pantalón suelto a media pierna, con el ruedo gastado */
PRENDAS.pantalon_suelto=(K,{c,c2})=>{const {pon}=K,os=tono(c,-.25);pon(K.tubo([{p:[0,.6,-.045],r:[.05,.08]},{p:[0,.66,-.045],r:[.175,.138]},{p:[0,.74,-.035],r:[.194,.153]},{p:[0,.86,-.022],r:[.18,.14]}],{nu:28,nv:9}),c,PESO.cadera);
  for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z],W=PESO.pierna(n);pon(K.tubo([{p:X(.098,.77,-.04),r:[.095,.125]},{p:X(.125,.7,-.045),r:[.116,.134]},{p:X(.165,.57,-.028),r:[.116,.124]},{p:X(.198,.45,-.008),r:[.11,.116]},{p:X(.218,.35,.012),r:[.107,.113]},{p:X(.236,.262,.036),r:[.108,.114]},{p:X(.238,.255,.038),r:[.09,.096]}],{nu:24,nv:18}),c,W);
    pon(K.tubo([{p:X(.232,.285,.03),r:[.1,.106]},{p:X(.233,.28,.031),r:[.111,.117]},{p:X(.238,.252,.038),r:[.112,.118]},{p:X(.239,.246,.039),r:[.09,.096]}],{nu:24,nv:6}),c2,W);
    /* bolsillo */pon(tubo([[s*.115,.85,K.frente(.115,.85,.012)],[s*.15,.8,.085],[s*.178,.765,.045]],.0045,8),os,PESO.cadera);}};
/* falda larga y plisada, sin adornos */
PRENDAS.falda_larga=(K,{c,y1=.15,vuelo=1,pliegues=13})=>{const os=tono(c,-.2),co=new THREE.Color(),nu=Math.max(4,Math.round(104*CAL));K.pon(supL(104,18,(u,v,o)=>{const g=u*6.2832,t=1-v,y=.89-(.89-y1)*t,[w,d,z]=K.en(.89,.012),e=.17*Math.pow(t,.8)*vuelo+(.004+.015*t)*Math.sin(g*pliegues);o.set(Math.sin(g)*(w+e),y+.012*t*Math.sin(g*pliegues)*(t>.98?1:0),z+.02*t+Math.cos(g)*(d+e));}),(p,i)=>{const x=((i/6|0)%nu+.5)/nu*6.2832;return co.set(Math.sin(x*pliegues+.6)<-.55?os:c);},PESO.falda);};
/* botín de cuero con cordones, u ojota de tiras cruzadas hasta el tobillo */
PRENDAS.botin_cordon=(K,{c,c2})=>{const {pon}=K;PRENDAS.calzado(K,{c,c2:tono(c,-.35)});for(const [n,s] of K.lados)for(let i=0;i<4;i++){const y=.095+i*.031,x=s*(.284-i*.005),z=.158-i*.014-(i>1?.004:0);for(const k of [-1,1])pon(new THREE.CylinderGeometry(.0052,.0052,.05,5).rotateZ(1.5708+k*.42).rotateY(s*.45).translate(x+s*.01,y,z),c2,PESO.pierna(n));}};
PRENDAS.ojota_tiras=(K,{c,c2})=>{const {pon}=K;PRENDAS.calzado(K,{c,c2,tipo:'ojota'});const m=K.B.mujer?.88:1;for(const [n,s] of K.lados){const W=PESO.pierna(n);if(K.B.mujer)pon(K.tubo([{p:[s*.25,.23,.045],r:[.046,.048]},{p:[s*.258,.18,.066],r:[.047,.049]},{p:[s*.278,.09,.085],r:[.04,.043]}],{nv:6}),K.piel,W);const aro=(y,x,z,r,inc)=>pon(new THREE.TorusGeometry(r*m+.004,.0085,5,20).rotateX(1.5708+inc).translate(s*x,y,z),c,W);aro(.17,.26,.068,.055,0);aro(.125,.27,.077,.056,.55);aro(.125,.27,.077,.056,-.45);}};
/* küpam negro con blusa debajo, y trarüwe rojo con rombos, nudo y puntas con flecos */
PRENDAS.kupam_blusa=(K,{c,c2=0xc0303c,c3=0xf3d9cf})=>{const {pon}=K,co=new THREE.Color(),es=g=>1.325+.1*Math.pow(Math.abs(Math.sin(g)),1.5);pon(supL(44,14,(u,v,o)=>{const g=u*6.2832,y=.87+(es(g)-.87)*v,[a,b,z]=K.en(y,.018);o.set(Math.sin(g)*a,y,z+Math.cos(g)*b);}),c,PESO.torso);
  for(const [n,s] of K.lados)pon(tubo([[s*.13,1.32,K.frente(.13,1.32)+.016],[s*.145,1.445,.075],[s*.14,1.48,-.02],[s*.14,1.42,-.13],[s*.13,1.3,-.155]],.03,16),c,PESO.pecho);PRENDAS.falda_larga(K,{c,y1:.17,vuelo:.86,pliegues:11});
  const rombo=(x,y)=>{const a=Math.abs((x%8+8)%8-3.5),b=Math.abs(y-3),d=a+b;return d<.9||d>2.9&&d<3.9;};pon(sup(96,7,(u,v,o)=>{const g=u*6.2832,y=.845+.1*v,[a,b,z]=K.en(y,.03+.008*Math.sin(v*3.14));o.set(Math.sin(g)*a,y,z+Math.cos(g)*b);}),(p,i)=>{const q=i/6|0,x=q%96,y=q/96|0;return co.set(y===0||y===6?tono(c2,-.2):rombo(x,y)?c3:c2);},PESO.torso);
  const x0=.085,z0=K.frente(x0,.895,.045);pon(bolaL(x0,.895,z0,.034,.042,.024),c2,PESO.cadera);
  for(const [dx,l,dz] of [[-.022,.32,.004],[.036,.25,-.004]]){const W=PESO.falda,f=(u,v,o)=>{const t=1-v,y=.885-l*t;o.set(x0+dx*(1+t*.5)+(u-.5)*.062,y,z0+dz+.03+.135*Math.pow(t,.8)-.012*Math.abs(u-.5)-.03*(1-t));};pon(sup(7,22,f),(p,i)=>{const q=i/6|0,x=q%7,y=21-(q/7|0);return co.set(x===0||x===6?tono(c2,-.2):(Math.abs(x-3)+Math.abs(y%8-3.5)|0)===2||x===3&&(y%8===3||y%8===4)?c3:c2);},W);
    const w=vec3();for(let i=0;i<6;i++){f(i/5,0,w);pon(new THREE.CylinderGeometry(.006,.004,.05,4).translate(w.x,w.y-.024,w.z),tono(c2,-.12),W);}}};
/* ikülla larga: cubre los hombros, se prende adelante y cae por la espalda con flecos */
PRENDAS.ikulla_larga=(K,{c,largo=.98})=>{const {pon}=K,os=tono(c,-.3),cl=tono(c,.1),W=p=>p.y>.95?PESO.poncho(p):(L=>[...PESO.falda(p).map(([b,w])=>[b,w*L]),['spine',1-L]])(paso(.95,.7,p.y));
  /* u recorre de un borde al otro por detrás; adelante es corta y atrás larga */
  const f=(u,v,o)=>{const t=1-v,k=Math.abs(u*2-1),g=Math.PI+(u*2-1)*(2.86-.95*paso(.12,.6,t)),s=Math.sin(g),q=Math.cos(g),l=.3+(largo-.3)*paso(1,.62,k),y=1.5-.05*Math.abs(s)-l*t,h=Math.pow(Math.min(1,t*l*2.6),.6);return o.set(s*(.13+.245*h+.03*t),y,-.02+q*(.125+(q<0?.15:.115)*h+(q<0?.07*t:0))+.012*Math.sin(u*40)*t);};
  const co=new THREE.Color(),nu=Math.max(4,Math.round(80*CAL));pon(supL(80,20,(u,v,o)=>f(u,v,o)),(p,i)=>co.set(Math.sin(((i/6|0)%nu+.5)/nu*40+.5)<-.6?os:c),W);
  const w=vec3(),e=[];for(let i=0;i<=24;i++){f(i/24,1,w);e.push([w.x*1.02,w.y+.004,w.z]);}pon(tubo(e,.022,36),cl,PESO.pecho);for(const u of [0,1]){const b=[];for(let i=0;i<=8;i++){f(u,1-i/8,w);b.push([w.x,w.y,w.z]);}pon(tubo(b,.009,14),cl,PESO.poncho);}
  for(let i=0;i<=46;i++){const u=.17+.66*i/46;f(u,0,w);pon(new THREE.CylinderGeometry(.006,.004,.06,4).translate(w.x,w.y-.026,w.z),i%2?c:os,W);}};
/* trapelakucha grande, con placa de arriba, tres cadenas, placa de abajo y medallas; y tupu (alfiler) al lado */
PRENDAS.trapelakucha=K=>{const {pon}=K,A=0xe4eaee,B=0xaab4be,W=PESO.torso,E=.05,z=(x,y)=>K.frente(x,y,E);
  const pl=(pts,y,d=.012)=>{const s=new THREE.Shape();pts.forEach(([x,q],i)=>i?s.lineTo(x,q):s.moveTo(x,q));s.closePath();return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,y,z(0,y)-.004);};
  pon(pl([[-.075,.03],[-.05,.022],[-.022,.034],[0,.024],[.022,.034],[.05,.022],[.075,.03],[.066,-.032],[-.066,-.032]],1.37),A,W);pon(pl([[-.05,.008],[.05,.008],[.045,-.018],[-.045,-.018]],1.37,.016),0xc6ced6,W);
  for(const s of [-1,0,1])for(let i=0;i<6;i++){const y=1.315-i*.027;pon(new THREE.BoxGeometry(.026,.02,.009).translate(s*.042,y,z(s*.042,y)),i%2?B:A,W);}
  pon(pl([[-.05,.026],[.05,.026],[.07,-.028],[-.07,-.028]],1.125),A,W);pon(pl([[-.03,.012],[.03,.012],[.04,-.012],[-.04,-.012]],1.125,.016),0xc6ced6,W);for(let i=-2;i<=2;i++)pon(new THREE.CylinderGeometry(.0145,.0145,.009,12).rotateX(1.5708).translate(i*.029,1.075,z(i*.029,1.075)),i%2?B:A,W);
  pon(new THREE.CylinderGeometry(.033,.033,.012,18).rotateX(1.5708).translate(.125,1.385,z(.125,1.385)+.012),A,W);pon(bolaL(.125,1.385,z(.125,1.385)+.02,.014,.014,.008),B,W);pon(tubo([[.06,1.355,z(.06,1.355)+.012],[.125,1.385,z(.125,1.385)+.01]],.005,4),B,W);};
/* makuñ gris con guardas de rombos: dos franjas a lo largo, el borde de los brazos y el cuello */
PRENDAS.makun_gris=(K,{c,c2,c3,largo=1.2})=>{const NU=176,NV=44,co=new THREE.Color(),w=vec3(),os=tono(c,-.12),cl=tono(c2,.12),f=(u,v,o)=>{const a=u*6.2832,s=Math.sin(a),q=Math.cos(a),as=Math.abs(s),k=Math.pow(v,.5);return o.set(s*(.115+.475*k),1.525-.075*as*Math.min(1,v*2)-(.6*largo-.24*as)*Math.pow(v,1.35)+.01*Math.sin(a*8)*v,-.018+q*(.115+.17*Math.sqrt(v)*K.w+.03*v+.016*Math.sin(a*6)*v));},
    rombo=(x,y)=>{const d=Math.abs(x)+Math.abs(((y%10)+10)%10-4.5);return d<1.4?c3:d<2.9?c2:d<4.4?c3:d<5.6?c2:c3;},franja=(d,y,n)=>d===0||d===n?c2:d===1||d===n-1?c3:d===2||d===n-2?cl:rombo(d-n/2,y);
  K.pon(sup(NU,NV,f),(p,i)=>{const q=i/6|0,x=q%NU,r=NV-1-(q/NU|0),dx=Math.min(x,NU-1-x),de=Math.abs(x-(NU-1)/2)|0,m=Math.min(dx,de),d=m-17;
    if(dx<13&&r<15){if(r>13)return co.set(c2);if(dx<1)return co.set(c);return co.set(franja(dx-1,r,11));}
    if(d>=0&&d<13&&r>4)return co.set(franja(d,r,12));if(m>=31&&r>20&&r<34)return co.set(franja(r-21,m,12));if(r===NV-3&&x%4<2)return co.set(c2);return co.set(Math.sin(x*.55)<-.75&&r>16?os:c);},PESO.poncho);
  const cu=[];for(let i=0;i<20;i++){f(i/20,0,w);cu.push([w.x,w.y-(i===0?.045:i===1||i===19?.016:0),w.z+(i===0?.008:0)]);}K.pon(tubo(cu,.014,40,true),c2,PESO.pecho);K.pon(sup(6,4,(u,v,o)=>{const x=(u*2-1)*.05*v;o.set(x,1.475+.055*v,.118+.012*(1-v)-Math.abs(x)*.25);}),0xf1e6cd,PESO.pecho);
  for(let i=0;i<72;i++){f(i/72,1,w);if(Math.abs(w.x)>.46)continue;K.pon(new THREE.CylinderGeometry(.008,.005,.07,4).translate(w.x,w.y-.029,w.z),i%2?os:tono(c,-.3),PESO.poncho);}};
/* trarilonko tejido: rombos escalonados rojos sobre crema */
GORROS_DET.trarilonko_tejido=(P,o)=>{const nu=176,nv=13,k0=o.ancho||1,rx=.268*k0,rz=.277*k0;let k=0;P.push(rp_pinta(sup(nu,nv,(u,v,w)=>{const a=u*6.2832;w.set(Math.sin(a)*rx*(1-.05*v),.41+(v-.5)*.108,.004+Math.cos(a)*rz*(1-.05*v));}),()=>{const t=k++>>1,x=(t%nu+11)%22-10.5,j=(t/nu|0)-6,b=Math.abs(j);if(b>5)return 0xf0e6d2;const d=(Math.abs(x)|0)+b,R=0xb8323a,B=0xf0e6d2;return d<2?R:d<4?B:d<6?R:d<8?B:R;}));
  for(const y of [.355,.465])P.push(rp_pinta(new THREE.TorusGeometry(1,.016,5,60).rotateX(1.5708).scale(rx*(y>.4?.955:1.003),.3,rz*(y>.4?.955:1.003)).translate(0,y,.004),0xe2d4ba));};
/* muñequera de cuero del arquero, en el brazo que sostiene el arco */
PRENDAS.munequera=(K,{c,c2})=>{const s=1,W=PESO.brazo('l'),T=(a,b,r,k)=>{const L=t=>[s*(.51+.064*t),.985-.145*t,-.042+.032*t],q=[.0,.12,.88,1].map((u,i)=>({p:L(a+(b-a)*u),r:[r-(i%3?0:.014),r+.002-(i%3?0:.014)]}));K.pon(K.tubo(q,{lado:vec3(0,0,1),nv:7}),k,W);};T(.02,.86,.066,c);for(const t of [.12,.42,.7])T(t,t+.1,.0705,c2);};
