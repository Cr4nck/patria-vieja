
/* =========================================================
   PERSONAJES HISTÓRICOS EN ESTILO LISO (constructor en c7_liso.js, guía en docs/PERSONAJES.md)
   La ropa y los rasgos siguen los dibujos aprobados por Josi.
   ========================================================= */
/* Rizos: mechones que salen de la cabeza y se enroscan, más ordenados que 'rulos' */
PELOS_LISOS.rizos=(P,o)=>{const pt=baseLisa(P,o.mujer?LINEA_M:LINEA_H,(a,v)=>.014+.03*Math.sin(Math.min(1,v*1.3)*1.57),o.bajo);if(o.bajo)return;
  /* cada rizo es un caracol de una vuelta y media, apoyado en la cabeza y con el centro levantado */
  const rizo=(a,f,s,R,g0,t)=>{const c=pt(a,f,.03),n=c.clone().sub(vec3(0,CAB.cy-.02,-.01)).normalize(),x=vec3().crossVectors(vec3(0,1,0),n).normalize(),y=vec3().crossVectors(n,x),q=[];if(x.lengthSq()<.5){x.set(1,0,0);y.crossVectors(n,x).normalize();}
    for(let k=0;k<=7;k++){const u=k/7,g=g0+s*u*8.6,r=R*(1.05-.85*u);q.push(c.clone().addScaledVector(x,Math.cos(g)*r).addScaledVector(y,Math.sin(g)*r).addScaledVector(n,.012+.05*u));}mecha(P,q,R*.62,.95,t,0);};
  for(let j=0;j<5;j++){const N=[13,12,10,7,3][j],f=[.1,.29,.48,.68,.9][j];for(let i=0;i<N;i++){const a=(i+(j%2)*.5)/N*6.2832-Math.PI;rizo(a,f+.035*Math.sin(i*2.7+j),(i+j)%2?1:-1,.05+.007*Math.sin(i*5+j*3),i*1.9+j,.88+.07*((i+j)%3));}}};

/* Uniforme de general: casaca con solapa ribeteada en oro, cuello alto bordado, charreteras macizas y faldones */
PRENDAS.uniforme=(K,{c,vivos,solapa=c,oro=0xe6b548,hombreras=1,forro})=>{const {pon}=K,sol=v=>.3+.42*v,co=new THREE.Color();
  pon(K.manto(.016,()=>0,()=>6.2832,forro!=null?.872:.82,1.5,36,16),c,PESO.torso);
  pon(K.manto(.022,v=>-sol(v)-.07,v=>sol(v)+.07,.92,1.425,14),oro,PESO.torso);pon(K.manto(.028,v=>-sol(v),sol,.93,1.412,14),solapa,PESO.torso);
  pon(K.manto(.031,()=>-.025,()=>.025,.93,1.412,2),oro,PESO.torso);
  for(const s of [-1,1])for(let i=0;i<5;i++){const y=.975+i*.095,g=sol((y-.92)/.5)-.11,[a]=K.en(y,.028);K.boton(s*Math.sin(g)*a,y,.028,oro,.0145);}
  const cue=(e,y0,y1,k=0)=>supL(30,6,(u,v,o)=>{const g=.2+k+u*(6.2832-.4-2*k),y=y0+(y1-y0)*v,r=.128+e+.012*v;o.set(Math.sin(g)*r*1.08,y+.012*Math.cos(g)*-1,-.018+Math.cos(g)*r);});
  pon(cue(0,1.455,1.585),vivos,PESO.pecho);pon(cue(.004,1.572,1.594),oro,PESO.pecho);for(const s of [-1,1])pon(supL(3,6,(u,v,o)=>{const g=s*(.2+(s>0?u:1-u)*.1),r=.133+.012*v;o.set(Math.sin(g)*r*1.08,1.455+.13*v-.012,-.018+Math.cos(g)*r);}),oro,PESO.pecho);
  const F=.13,faldon=(s,n,u0,u1,col)=>pon(supL(n,12,(u,v,o)=>{const t=1-v,g=s*(1.0+2.1*(u0+(u1-u0)*u)),y=.875-.42*t,[w,d,z]=K.en(.875,.024);o.set(Math.sin(g)*(w+.105*Math.sqrt(t)),y,z+Math.cos(g)*(d+.115*Math.sqrt(t))-.03*t);}),col,PESO.falda);
  for(const s of [-1,1])if(forro!=null){faldon(s,3,0,F,forro);faldon(s,14,F,1,c);}else faldon(s,16,0,1,(p,i)=>co.set(altoQ(p,i)<.482?oro:altoQ(p,i)<.525?vivos:c));
  for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z],L={lado:vec3(0,0,1),nv:8};pon(K.manga(s,.008,1),c,PESO.brazo(n));
    pon(K.tubo([{p:X(.497,1.005,-.048),r:[.07,.07]},{p:X(.5,1,-.047),r:[.087,.087]},{p:X(.56,.88,-.02),r:[.08,.081]},{p:X(.566,.868,-.018),r:[.05,.052]}],L),vivos,PESO.brazo(n));
    pon(K.tubo([{p:X(.494,1.012,-.049),r:[.07,.07]},{p:X(.496,1.007,-.048),r:[.091,.091]},{p:X(.503,.992,-.046),r:[.091,.091]},{p:X(.505,.988,-.045),r:[.07,.07]}],L),oro,PESO.brazo(n));
    if(!hombreras)continue;
    /* charretera: placa abombada con flecos parejos */
    const e=.105,cx=s*.272,g=new THREE.Matrix4().makeRotationZ(-s*.36);pon(new THREE.SphereGeometry(e,20,8,0,6.2832,0,1.5708).scale(1.05,.42,1).applyMatrix4(g).translate(cx,1.478,-.03),oro,PESO.brazo(n));
    pon(new THREE.BoxGeometry(.13,.02,.07).applyMatrix4(new THREE.Matrix4().makeRotationZ(-s*.3)).translate(s*.18,1.512,-.022),oro,PESO.brazo(n));
    for(let i=0;i<18;i++){const a=(i/17-.5)*3.7,x=Math.cos(a)*e*1.03;pon(new THREE.CylinderGeometry(.0135,.011,.062,6).translate(cx+s*x*.94,1.462-x*.36,-.03+Math.sin(a)*e*.98),i%2?tono(oro,.12):oro,PESO.brazo(n));}}};

/* Fajín ancho con nudo al costado y punta que cae */
PRENDAS.fajin=(K,{c,c2})=>{const {pon}=K,os=new THREE.Color(c).multiplyScalar(.82).getHex();pon(K.manto((u,v)=>.026+.012*Math.sin(v*3.14),()=>0,()=>6.2832,.815,.945,36,8),c,PESO.torso);for(const y of [.858,.902])pon(K.manto(.0385,()=>0,()=>6.2832,y-.004,y+.004,36,2),os,PESO.torso);
  const x=.12*K.w,z=K.frente(.12,.88,.04);pon(bolaL(x,.88,z,.034,.048,.024),c,PESO.cadera);
  for(const [dx,l,d] of [[.022,.36,0],[-.018,.27,.012]])pon(supL(12,10,(u,v,o)=>{const t=1-v,g=u*6.2832;o.set(x+dx*(1+t*.8)+Math.sin(g)*(.026+.014*t),.88-l*t,z+d+.035*Math.sin(t*1.6)+Math.cos(g)*.009);}),(p,i)=>new THREE.Color(altoQ(p,i)<.88-l*.84?c2:c),PESO.cadera);};

/* Dormán de húsar: chaqueta corta con cordones de lado a lado */
PRENDAS.dorman=(K,{c,oro=0xe6b548})=>{const {pon}=K;pon(K.manto(.018,()=>0,()=>6.2832,.85,1.5,36,16),c,PESO.torso);
  for(let i=0;i<8;i++){const y=.925+i*.066,A=.5+.045*i;for(const s of [-1,1]){pon(K.manto(.027,()=>s*.015,()=>s*A,y-.0085,y+.0085,12,2),oro,PESO.torso);const [a]=K.en(y,.024);K.boton(s*Math.sin(A)*a,y,.024,oro,.016);}K.boton(0,y,.026,oro,.015);}
  pon(K.manto(.024,()=>0,()=>6.2832,.85,.872,36,2),oro,PESO.torso);
  const cue=(e,y0,y1)=>supL(30,5,(u,v,o)=>{const g=.16+u*5.96,r=.128+e+.012*v;o.set(Math.sin(g)*r*1.08,y0+(y1-y0)*v-.012*Math.cos(g),-.018+Math.cos(g)*r);});pon(cue(0,1.455,1.585),c,PESO.pecho);for(const y of [1.468,1.572])pon(cue(.005,y,y+.018),oro,PESO.pecho);
  for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z],L={lado:vec3(0,0,1),nv:5};pon(K.manga(s,.008,1),c,PESO.brazo(n));for(const [q,r] of [[0,.083],[.045,.079]])pon(K.tubo([{p:X(.513+q,.98-q*2,-.043+q*.4),r:[.06,.06]},{p:X(.515+q,.975-q*2,-.042+q*.4),r:[r,r]},{p:X(.522+q,.96-q*2,-.039+q*.4),r:[r,r]},{p:X(.524+q,.955-q*2,-.038+q*.4),r:[.06,.06]}],L),oro,PESO.brazo(n));
    for(let i=0;i<3;i++)pon(new THREE.TorusGeometry(.036,.011,6,16).rotateX(1.5708).rotateZ(-s*.36).translate(s*(.215+i*.036),1.505-i*.011,-.026),oro,PESO.brazo(n));}};
/* banda ancha cruzada al pecho */
PRENDAS.banda=(K,{c,c2})=>{const co=new THREE.Color(),W=.098;K.pon(supL(56,4,(u,v,o)=>{const g=u*6.2832,y=1.17-.235*Math.sin(g)+(v-.5)*W,[a,b,z]=K.en(y,.036);o.set(Math.sin(g)*a,y,z+Math.cos(g)*b);}),(p,i)=>co.set((i/6|0)>=(Math.max(2,Math.round(4*CAL))-1)*Math.max(4,Math.round(56*CAL))?c2:c),PESO.torso);};
/* vestido de una pieza o hábito: corte alto, falda hasta 'y1' y mangas 'globo' o 'larga' */
PRENDAS.vestido=(K,{c,borde,talle=1.14,y1=.15,manga='globo',vuelo=1,escote=1.4})=>{const {pon}=K,co=new THREE.Color(),oc=new THREE.Color(c).multiplyScalar(.86).getHex();
  pon(K.manto(.014,()=>0,()=>6.2832,talle-.02,escote,36,8),c,PESO.torso);pon(K.manto(.022,()=>0,()=>6.2832,escote-.02,escote+.012,36,2),borde,PESO.torso);
  pon(supL(52,20,(u,v,o)=>{const t=1-v,g=u*6.2832,y=talle-(talle-y1)*t,[w,d,z]=K.en(Math.max(y,.9),.02),k=Math.pow(t,1.15)*vuelo,pl=.013*Math.sin(g*12)*Math.min(1,t*2.2);o.set(Math.sin(g)*(w+.2*k+pl),y,z+.03*t+Math.cos(g)*(d+.2*k+pl));}),(p,i)=>{const y=altoQ(p,i),q=(y-y1)/(talle-y1);return co.set(q<.035||q>.075&&q<.1?borde:c);},p=>p.y>.95?PESO.torso(p):PESO.falda(p));
  pon(K.manto(.03,()=>0,()=>6.2832,talle-.03,talle+.022,36,3),borde,PESO.torso);
  for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z],L={lado:vec3(0,0,1),nv:10};if(manga==='larga'){pon(K.manga(s,.014,1),c,PESO.brazo(n));pon(K.tubo([{p:X(.53,.945,-.034),r:[.06,.06]},{p:X(.533,.935,-.033),r:[.088,.09]},{p:X(.566,.86,-.016),r:[.094,.096]},{p:X(.567,.855,-.016),r:[.06,.06]}],L),oc,PESO.brazo(n));}
    else if(manga==='globo'){pon(K.tubo([{p:X(.15,1.415,-.02),r:[.05,.05]},{p:X(.21,1.425,-.026),r:[.1,.104]},{p:X(.29,1.39,-.036),r:[.112,.114]},{p:X(.345,1.3,-.048),r:[.086,.088]},{p:X(.352,1.285,-.05),r:[.06,.06]}],L),c,PESO.brazo(n));pon(K.tubo([{p:X(.338,1.315,-.046),r:[.07,.07]},{p:X(.342,1.305,-.047),r:[.087,.09]},{p:X(.354,1.28,-.05),r:[.085,.087]},{p:X(.356,1.275,-.05),r:[.06,.06]}],L),borde,PESO.brazo(n));}}};
/* cordón a la cintura, con punta que cuelga (fraile) */
PRENDAS.cordon=(K,{c})=>{K.pon(K.manto(.04,()=>0,()=>6.2832,.9,.93,34,3),c,PESO.torso);const z=K.frente(.08,.9,.05);for(const [x,l] of [[.07,.42],[.1,.34]]){K.pon(new THREE.CylinderGeometry(.011,.011,l,7).translate(x,.9-l/2,z+.05),c,PESO.falda);for(const q of [.55,.8,1])K.pon(bolaL(x,.9-l*q,z+.05,.018),c,PESO.falda);}};

/* pretina: tapa el ruedo de la camisa metida en el pantalón */
PRENDAS.pretina=(K,{c})=>K.pon(K.manto(v=>.016,()=>0,()=>6.2832,.765,.885,34,4),c,PESO.torso);
/* peinado de dama: moño alto y rizos que caen a los lados de la cara */
PELOS_LISOS.recogido=(P,o)=>{const pt=baseLisa(P,LINEA_M,(a,v)=>.014+.03*Math.sin(Math.min(1,v*1.2)*1.57),0),c=new THREE.Color();
  for(const s of [-1,1])for(let i=0;i<5;i++)mecha(P,[pt(s*.04,.05+i*.17,.008),pt(s*(.5+i*.14),.16+i*.12,.05),pt(s*(1.1+i*.24),.1+i*.1,.03)],.07,.42,1-.05*(i%2));
  P.push(rp_pinta(supL(26,14,(u,v,w)=>{const a=u*6.2832,b=(v-.5)*3.1416,R=.125*(1+.07*Math.sin(a*4+b*5));w.set(Math.cos(b)*Math.sin(a)*R,.655+Math.sin(b)*R*.82,-.075+Math.cos(b)*Math.cos(a)*R);}),(p,i)=>c.setScalar(p.getY(i)>.66?1.06:.88)));P.push(rp_pinta(new THREE.TorusGeometry(.1,.02,6,22).rotateX(1.35).translate(0,.585,-.06),o.cinta||0xb3262f));
  for(const s of [-1,1])for(const [a,l] of [[1.0,.2],[1.28,.27]]){const b=pt(s*a,.05,.02),q=[];for(let i=0;i<=8;i++){const t=i/8;q.push(vec3(b.x*1.04+Math.sin(t*13)*.02*s,b.y-l*t,b.z+.012+Math.cos(t*13)*.02));}mecha(P,q,.024,.9,.95,0);}};

/* ---------- Manuel Rodríguez: abogado de frac, según el dibujo que mandó Josi ---------- */
/* pelo ondulado, partido al lado, con ondas que se levantan en las sienes y la nuca */
PELOS_LISOS.ondas=(P,o)=>{const pt=baseLisa(P,LINEA_H,(a,v)=>.014+.024*Math.sin(Math.min(1,v*1.2)*1.57),o.bajo);if(o.bajo)return;
  for(let i=0;i<7;i++){const f=.0+i*.125,k=i%2?.03:-.01;mecha(P,[pt(.5,f+.04,.02),pt(.26-i*.03,f+.17,.074),pt(-.14-i*.06,f+.08+k,.066),pt(-.5-i*.09,f+.14,.07),pt(-.86-i*.12,f+.02,.048),pt(-1.1-i*.13,f+.07,.078)],.066,.6,[1.12,.84,1][i%3]);}
  /* un rizo suelto sobre la frente */mecha(P,[pt(-.3,.12,.06),pt(-.5,.0,.05),pt(-.62,-.1,.03),pt(-.52,-.16,.024),pt(-.44,-.11,.03)],.026,.6,1.05);
  for(let i=0;i<4;i++){const f=.06+i*.17;mecha(P,[pt(.52,f,.03),pt(.74,f+.16,.062),pt(1.02+i*.1,f+.05,.05),pt(1.28+i*.1,f+.1,.078)],.06,.55,i%2?.84:1.08);}
  for(const s of [-1,1])for(let j=0;j<3;j++)for(let i=0;i<6;i++){const a=s*(1.3+i*.34+(j%2)*.15),f=.6-j*.24+.03*Math.sin(i*3+j);mecha(P,[pt(a-s*.08,f+.2,.035),pt(a,f+.06,.058),pt(a+s*.04,f-.1,.042),pt(a+s*.16,f-.15+(j===2?.02:0),.088)],.056,.55,[1.1,.84,.98][(i+j)%3]);}
  for(const s of [-1,1])for(let i=0;i<3;i++){const b=pt(s*(1.62+i*.42),.0,.03);mecha(P,[b.clone().add(vec3(0,.05,0)),b.clone().add(vec3(s*.022,-.02,-.004)),b.clone().add(vec3(s*.05,-.045,-.01)),b.clone().add(vec3(s*.075,-.02,-.012))],.04,.5,.92);}};
/* chaleco cerrado con escote en V para el corbatín */
PRENDAS.chaleco_cerrado=(K,{c,boton})=>{const {pon}=K,ab=v=>.012+.5*Math.pow(paso(.62,1,v),1.2),os=new THREE.Color(c).multiplyScalar(.78).getHex();pon(K.manto(.016,ab,v=>6.2832-ab(v),.8,1.47,36,18),c,PESO.torso);for(const s of [-1,1])pon(K.manto(.024,v=>s*(ab(v)-.01),v=>s*(ab(v)+.12*paso(.55,.75,v)+.012),1.16,1.46,4,12),os,PESO.torso);
  pon(K.manto(.017,()=>-.03,()=>.03,.8,1.24,2,8),c,PESO.torso);for(let i=0;i<5;i++)K.boton(0,.86+i*.085,.018,boton,.0135);};
/* corbatín blanco: cuello envuelto, nudo y dos puntas */
PRENDAS.corbatin=(K,{c})=>{const {pon}=K,s2=new THREE.Color(c).multiplyScalar(.88).getHex();for(const [y,r,k] of [[1.475,.128,c],[1.515,.122,s2],[1.553,.117,c]])pon(K.tubo([{p:[0,y-.026,-.012],r:[r-.02,r-.02]},{p:[0,y-.012,-.01],r:[r+.004,r+.002]},{p:[0,y+.012,-.008],r:[r+.002,r]},{p:[0,y+.026,-.006],r:[r-.02,r-.02]}],{fijo:1,nv:5}),k,PESO.pecho);
  const z=K.frente(0,1.42,.05);pon(bolaL(0,1.445,z+.012,.04,.034,.028),c,PESO.pecho);for(const s of [-1,1])pon(supL(6,10,(u,v,o)=>{const t=1-v,x=s*(.004+.034*t)+(u-.5)*(.034+.075*Math.sin(t*2.2)),y=1.44-.21*t;o.set(x,y,K.frente(Math.min(.1,Math.abs(x)),y,.034)+.014*Math.sin(u*9.4)*t+.012);}),s>0?c:s2,PESO.pecho);
  for(const s of [-1,1])pon(supL(5,4,(u,v,o)=>{const g=s*(.24+.85*(s>0?u:1-u));o.set(Math.sin(g)*(.13+.022*v),1.545+.07*v-.05*Math.abs(u*0)-.03*(Math.abs(g)-.24),-.008+Math.cos(g)*(.128+.024*v));}),0xffffff,PESO.pecho);};
/* frac: abierto adelante, corto a la cintura, solapas anchas, dos filas de botones y faldones atrás */
PRENDAS.frac=(K,{c,boton=0xd9a93e})=>{const {pon}=K,cl=new THREE.Color(c).multiplyScalar(1.45).getHex(),os=tono(c,-.35),ab=v=>.46+.1*Math.sin(v*3.14)-.02*v;
  pon(K.manto(.03,ab,v=>6.2832-ab(v),.86,1.49,38,16),c,PESO.torso);pon(K.manto(.033,v=>ab(v),v=>6.2832-ab(v),.86,.874,38,2),os,PESO.torso);
  /* solapa: ancha arriba, con muesca, y se cierra hacia la cintura */
  for(const s of [-1,1]){const an=v=>.05+.42*Math.sin(Math.min(1,v*1.18)*1.5708)*(v>.8?1-(v-.8)*1.5:1);for(const [e,k,co] of [[.04,.028,os],[.048,0,cl]])pon(K.manto(e,v=>s*(ab(.38+.62*v)-.03-k*.5),v=>s*(ab(.38+.62*v)-.03+an(v)+k),1.1,1.455,6,16),co,PESO.torso);
    for(let i=0;i<3;i++){const y=.92+i*.082,g=ab((y-.86)/.63)+.2,[a]=K.en(y,.03);K.boton(s*Math.sin(g)*a,y,.03,boton,.0165);}}
  const cue=(e,y1,co)=>pon(supL(28,6,(u,v,o)=>{const g=.78+u*(6.2832-1.56),r=.142+e+.028*v;o.set(Math.sin(g)*r*1.1,1.45+(y1-1.45)*v,-.022+Math.cos(g)*r);}),co,PESO.pecho);cue(0,1.575,c);cue(.008,1.566,cl);
  const q=new THREE.Color();for(const s of [-1,1])pon(supL(16,14,(u,v,o)=>{const t=1-v,g=s*(1.25+.5*t+(1.86-.5*t)*u),y=.885-.5*t,[w,d,z]=K.en(.885,.03);o.set(Math.sin(g)*(w+.085*Math.sqrt(t)),y,z+Math.cos(g)*(d+.1*Math.sqrt(t))-.03*t);}),(p,i)=>q.set(altoQ(p,i)<.405?os:c),PESO.falda);
  for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z],L={lado:vec3(0,0,1),nv:8};pon(K.manga(s,.012,1),c,PESO.brazo(n));pon(K.tubo([{p:X(.5,1,-.047),r:[.07,.07]},{p:X(.503,.993,-.046),r:[.09,.09]},{p:X(.548,.905,-.026),r:[.083,.084]},{p:X(.552,.897,-.024),r:[.05,.052]}],L),cl,PESO.brazo(n));}};
/* escarapela de 1812 en la solapa: blanco al centro, azul y amarillo al borde */
PRENDAS.escarapela=(K,{x=.135,y=1.265,cols=[0xf4c93a,0x2f62c8,0xf6f2ea],r=.05})=>{const z=K.frente(x,y,.05)+.006,a=Math.asin(Math.min(1,x/K.en(y,.05)[0]))*.8,p=(g,co)=>K.pon(g.rotateY(a).translate(x,y,z),co,PESO.torso);
  for(const [s,co] of [[-1,cols[0]],[1,cols[1]]])p(new THREE.BoxGeometry(.024,.085,.006).rotateZ(s*.3).translate(s*.02,-.066,.002),co);
  cols.forEach((co,i)=>{const R=r*(1-i*.31);p(sup(36,1,(u,v,o)=>{const g=u*6.2832,k=(v?R:0)*(1+(i?0:.05*Math.cos(g*12)));o.set(Math.cos(g)*k,Math.sin(g)*k,.012+i*.006);}),co);});};
/* pergamino enrollado, en la mano izquierda, y bastón de caballero */
ARMAS_L.pergamino=P=>{for(const [x,z,r,c] of [[0,0,.034,0xf0dfb4],[.03,.018,.026,0xe6d09c]]){P.push(rp_pinta(new THREE.CylinderGeometry(r,r,.44,14,1,true).translate(x,.06,z),c));for(const y of [-.16,.28])P.push(rp_pinta(new THREE.TorusGeometry(r*.6,r*.28,5,14).rotateX(1.5708).translate(x,y,z),0xc8a868));}P.push(rp_pinta(new THREE.TorusGeometry(.046,.009,6,18).rotateX(1.5708).translate(.012,.1,.008),0x8a2440));P.forEach(g=>g.rotateX(-1.32));/* parado cuando el brazo cuelga */};
ARMAS_L.staff_baston=P=>{P.push(rp_pinta(new THREE.CylinderGeometry(.019,.014,1.02,10).translate(0,-.18,0),0x4a2a1c),rp_pinta(bolaL(0,.36,0,.036),0xe6b548),rp_pinta(new THREE.CylinderGeometry(.023,.021,.05,10).translate(0,.31,0),0xe6b548),rp_pinta(new THREE.CylinderGeometry(.016,.012,.07,10).translate(0,-.7,0),0xd9a93e));};

/* ---------- O'Higgins, Carrera, Javiera y Coñoepán, según los dibujos que mandó Josi ---------- */
const ondaCorta=(P,pt,f0)=>{for(let i=0;i<6;i++){const f=f0+i*.14,k=i%2?.035:-.01;mecha(P,[pt(.62,f+.03,.02),pt(.36-i*.03,f+.16,.07),pt(-.02-i*.05,f+.07+k,.062),pt(-.38-i*.08,f+.15,.068),pt(-.72-i*.11,f+.03,.05),pt(-.95-i*.12,f+.1,.082)],.062,.6,[1.12,.84,1][i%3]);}};
/* pelo corto y ondulado, frente amplia y mechones que se levantan en las sienes */
PELOS_LISOS.ondas_cortas=(P,o)=>{const pt=baseLisa(P,LINEA_H.map(([a,y])=>[a,a<.9?y+.03:y]),(a,v)=>.014+.02*Math.sin(Math.min(1,v*1.2)*1.57),o.bajo);if(o.bajo)return;ondaCorta(P,pt,.02);
  for(const s of [-1,1]){for(let j=0;j<3;j++)for(let i=0;i<5;i++){const a=s*(1.18+i*.4+(j%2)*.18),f=.62-j*.2+.02*Math.sin(i*3+j);mecha(P,[pt(a-s*.06,f+.18,.03),pt(a+s*.04,f+.06,.05),pt(a+s*.14,f-.04,.044),pt(a+s*.26,f-.04,.082)],.05,.55,[1.1,.84,.98][(i+j)%3]);}}};
/* peinado de Javiera: partido al medio, ondas a los lados, moño alto trenzado y rizos sueltos */
PELOS_LISOS.dama=(P,o)=>{const pt=baseLisa(P,LINEA_M,(a,v)=>.014+.034*Math.sin(Math.min(1,v*1.2)*1.57),0),c=new THREE.Color();
  for(const s of [-1,1]){for(let i=0;i<5;i++)mecha(P,[pt(s*.03,.03+i*.17,.006),pt(s*(.34+i*.1),.16+i*.13,.056),pt(s*(.7+i*.16),.05+i*.13,.05),pt(s*(1.05+i*.2),.13+i*.1,.064),pt(s*(1.4+i*.24),.03+i*.1,.03)],.072,.5,[1.06,.86,.97][i%3]);
    for(let i=0;i<4;i++)mecha(P,[pt(s*(1.2+i*.42),.5,.03),pt(s*(1.34+i*.42),.26,.074),pt(s*(1.3+i*.42),.06,.05)],.07,.6,i%2?.86:1.05);
    /* rizo pegado a la sien y rizos que caen junto a la oreja */
    mecha(P,[pt(s*.72,.05,.02),pt(s*.74,-.03,.018),pt(s*.66,-.09,.016),pt(s*.58,-.06,.016),pt(s*.62,-.02,.016)],.017,.7,.9);
    for(const [a,l] of [[1.12,.25],[1.6,.33]]){const b=pt(s*a,.03,.02),q=[];for(let i=0;i<=9;i++){const t=i/9;q.push(vec3(b.x*1.05+Math.sin(t*14)*.018*s,b.y-l*t,b.z+.01+Math.cos(t*14)*.018));}mecha(P,q,.017,.9,.95,0);}}
  for(let k=0;k<3;k++)for(let i=0;i<9;i++){const a=i/9*6.2832+k*.35,R=[.115,.085,.04][k],y=[.565,.63,.675][k];P.push(rp_pinta(bolaL(0,0,0,.062,.042,.046).rotateZ(.5).rotateY(a).translate(Math.sin(a)*R,y,-.09+Math.cos(a)*R),c.setScalar(i%2?.86:1.06).getHex()));}
  P.push(rp_pinta(bolaL(0,.61,-.09,.11,.09,.11),0xe0e0e0));};
/* charretera: placa con borde, estrella y flecos */
const charreteraL=(K,n,s,oro)=>{const {pon}=K,e=.102,cx=s*.27,cy=1.488,W=PESO.brazo(n),R=new THREE.Matrix4().makeRotationZ(-s*.3),en=g=>g.applyMatrix4(R).translate(cx,cy,-.03),os=0xb98428,cl=0xf4cf6a;
  pon(en(new THREE.CylinderGeometry(e,e*1.06,.034,24).scale(1.05,1,1)),oro,W);pon(en(new THREE.TorusGeometry(e*.92,.014,6,26).rotateX(1.5708).translate(0,.018,0)),cl,W);pon(en(new THREE.CylinderGeometry(.034,.034,.012,5).translate(0,.022,0)),cl,W);
  pon(new THREE.BoxGeometry(.13,.02,.066).applyMatrix4(R).translate(s*.17,1.518,-.022),oro,W);pon(bolaL(s*.13,1.54,-.02,.015),cl,W);
  for(let i=0;i<20;i++){const a=(i/19-.5)*4.2,x=Math.cos(a)*e*1.02;pon(new THREE.CylinderGeometry(.0135,.0115,.082,6).translate(cx+s*x*.96,cy-.05-x*.3,-.03+Math.sin(a)*e*.98),i%2?cl:os,W);}};
/* cuello alto abierto adelante, con ribete y hojas doradas; puntas blancas de la camisa */
const cuelloL=(K,c,oro)=>{const {pon}=K,W=PESO.pecho,A=v=>.3+.2*v,f=(e,y0,y1,a0,a1)=>supL(32,5,(u,v,o)=>{const y=y0+(y1-y0)*v,t=(y-1.455)/.14,l=A(t),g=a0===undefined?l+u*(6.2832-2*l):a0(t)+(a1(t)-a0(t))*u,r=.13+e+.016*t;o.set(Math.sin(g)*r*1.08,y-.012*Math.cos(g),-.018+Math.cos(g)*r);});
  pon(f(0,1.455,1.595),c,W);pon(f(.004,1.583,1.6),oro,W);
  for(const s of [-1,1]){pon(f(.005,1.455,1.597,t=>s>0?A(t):-A(t)-.09,t=>s>0?A(t)+.09:-A(t)),oro,W);
    for(let i=0;i<4;i++)for(const k of [-1,1]){const g=s*(.66+i*.17),y=1.512+i*.008,r=.147;pon(bolaL(0,0,0,.021,.0085,.006).rotateZ(k*.75).rotateY(g).translate(Math.sin(g)*r*1.08,y+k*.017-.012*Math.cos(g),-.018+Math.cos(g)*r),oro,W);}
    pon(supL(5,4,(u,v,o)=>{const g=s*(.3+.75*(s>0?u:1-u));o.set(Math.sin(g)*(.122+.022*v)*1.08,1.57+.06*v-.035*(Math.abs(g)-.3),-.014+Math.cos(g)*(.122+.022*v));}),0xffffff,W);}};
/* faldones de la casaca, con ribete */
const faldonesL=(K,c,oro,l=.42)=>{const {pon}=K,co=new THREE.Color();for(const s of [-1,1])pon(supL(16,14,(u0,v,o)=>{const u=s>0?u0:1-u0,t=1-v,g=s*(1.15+.5*t+(1.96-.5*t)*u),y=.875-l*t,[w,d,z]=K.en(.875,.026);o.set(Math.sin(g)*(w+.09*Math.sqrt(t)),y,z+Math.cos(g)*(d+.105*Math.sqrt(t))-.03*t);}),(p,i)=>co.set(altoQ(p,i)<.875-l+.03?oro:c),PESO.falda);};
/* bocamanga ancha con ribete y hojas */
const bocamangaL=(K,n,s,c,oro)=>{const {pon}=K,X=(x,y,z)=>[s*x,y,z],L={lado:vec3(0,0,1),nv:8},W=PESO.brazo(n);pon(K.tubo([{p:X(.497,1.005,-.048),r:[.07,.07]},{p:X(.5,1,-.047),r:[.087,.087]},{p:X(.56,.88,-.02),r:[.08,.081]},{p:X(.566,.868,-.018),r:[.05,.052]}],L),c,W);
  pon(K.tubo([{p:X(.494,1.012,-.049),r:[.07,.07]},{p:X(.496,1.007,-.048),r:[.091,.091]},{p:X(.503,.992,-.046),r:[.091,.091]},{p:X(.505,.988,-.045),r:[.07,.07]}],L),oro,W);
  for(let i=0;i<9;i++)for(const k of [-1,1]){const a=i/9*6.2832,q=.5+k*.13,cx=.5+.06*q,cy=1-.12*q;pon(bolaL(0,0,0,.008,.019,.008).rotateX(k*.7).rotateY(a).rotateZ(s*.46).translate(s*(cx+Math.sin(a)*s*.076),cy+Math.sin(a)*.036,-.047+.027*q+Math.cos(a)*.085),oro,W);}};
/* casaca de general: lisa, una fila de botones, cuello y bocamangas bordados */
PRENDAS.guerrera=(K,{c,oro=0xe6b548})=>{const {pon}=K;pon(K.manto(.018,()=>0,()=>6.2832,.85,1.5,36,16),c,PESO.torso);pon(K.manto(.0225,()=>-.09,()=>.02,.87,1.44,3,12),new THREE.Color(c).multiplyScalar(1.22).getHex(),PESO.torso);
  for(let i=0;i<5;i++)K.boton(-.012,.985+i*.098,.026,oro,.0205);cuelloL(K,c,oro);faldonesL(K,c,oro);for(const [n,s] of K.lados){pon(K.manga(s,.01,1),c,PESO.brazo(n));bocamangaL(K,n,s,c,oro);charreteraL(K,n,s,oro);}};
/* dormán de Carrera: se suma al dormán con charreteras, cordón de ayudante, cuello bordado y faldones */
PRENDAS.gala=(K,{c,oro=0xe6b548})=>{const {pon}=K;cuelloL(K,c,oro);faldonesL(K,c,oro,.38);for(const [n,s] of K.lados)charreteraL(K,n,s,oro);
  for(const [a,b,h] of [[-.2,1.43,.13],[-.19,1.41,.2],[-.165,1.42,.08]])pon(tubo([[a,b,K.frente(a,b,.035)],[a+.02,b-h*.75,K.frente(a+.02,b-h*.75,.05)],[a+.1,b-h,K.frente(a+.1,b-h,.055)],[-.02,1.36,K.frente(.02,1.36,.05)]],.0115,22),h>.15?0xf4cf6a:oro,PESO.torso);
  for(const [x,l] of [[-.03,.13],[.005,.17]]){pon(tubo([[x*.5,1.36,K.frente(0,1.36,.055)],[x,1.36-l,K.frente(0,1.36-l,.058)]],.007,6),oro,PESO.torso);pon(bolaL(x,1.35-l,K.frente(0,1.35-l,.058),.015,.026,.015),0xf4cf6a,PESO.torso);}};
/* tahalí dorado del hombro izquierdo a la cadera derecha, con placa */
PRENDAS.tahali=(K,{c,c2})=>{const co=new THREE.Color(),W=.082;K.pon(supL(56,5,(u,v,o)=>{const g=u*6.2832,y=1.18+.24*Math.sin(g)+(v-.5)*W,[a,b,z]=K.en(y,.043);o.set(Math.sin(g)*a,y,z+Math.cos(g)*b);}),(p,i)=>{const nu=Math.max(4,Math.round(56*CAL)),nv=Math.max(2,Math.round(5*CAL)),j=i/6/nu|0;return co.set(j===0||j===nv-1?c2:c);},PESO.torso);
  const x=.075,y=1.26,z=K.frente(x,y,.05);K.pon(new THREE.CylinderGeometry(.045,.045,.014,4).rotateX(1.5708).scale(1.15,.8,1).rotateZ(.75).rotateY(.3).translate(x,y,z),0xf6d67a,PESO.torso);K.pon(bolaL(x,y,z+.008,.017,.017,.01),c2,PESO.torso);};
/* fajín de tres franjas */
PRENDAS.fajin3=(K,{c})=>{for(let i=0;i<3;i++){const a=.945-i*.043;K.pon(K.manto((u,v)=>.03+.009*Math.sin(v*3.14),()=>0,()=>6.2832,a-.044,a,36,4),c[i],PESO.torso);}};
/* franja dorada al costado del pantalón, y ribete en la caña de la bota */
PRENDAS.franja=(K,{c,bota})=>{const a=1+(K.w-1)*.8,C=new THREE.CatmullRomCurve3([[.196,.8,-.035],[.233,.7,-.045],[.268,.57,-.028],[.285,.45,-.006]].map(p=>vec3(p[0]*a,p[1],p[2]))),q=vec3();for(const [n,s] of K.lados){K.pon(sup(2,14,(u,v,o)=>{C.getPoint(1-v,q);o.set(s*(q.x+.004),q.y,q.z+(s>0?.5-u:u-.5)*.034);}),c,PESO.pierna(n));
    if(bota)K.pon(K.tubo([{p:[s*.2,.436,-.005],r:[.08,.085]},{p:[s*.201,.43,-.004],r:[.099,.104]},{p:[s*.204,.412,0],r:[.099,.104]},{p:[s*.205,.408,0],r:[.08,.085]}],{nv:5}),bota,PESO.pierna(n));}};
/* chal: rodea la espalda, cubre los brazos hasta el codo y cae a los lados */
PRENDAS.chal=(K,{c})=>{const {pon}=K,os=new THREE.Color(c).multiplyScalar(.8).getHex(),cl=new THREE.Color(c).multiplyScalar(1.18).getHex(),ab=v=>.98-.32*v;
  pon(K.manto(.034,ab,v=>6.2832-ab(v),1.08,1.475,40,12),c,PESO.torso);for(const s of [-1,1])pon(K.manto((u,v)=>.046+.012*Math.sin(u*3.14),v=>s*(ab(v)-.03),v=>s*(ab(v)+.22),1.08,1.47,4,12),cl,PESO.torso);
  for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z],W=PESO.brazo(n);pon(K.tubo([{p:X(.12,1.43,-.02),r:[.07,.075]},{p:X(.19,1.435,-.026),r:[.1,.11]},{p:X(.27,1.39,-.037),r:[.116,.122]},{p:X(.34,1.29,-.05),r:[.108,.114]},{p:X(.4,1.185,-.062),r:[.112,.118]},{p:X(.44,1.105,-.062),r:[.122,.128]},{p:X(.452,1.08,-.06),r:[.1,.106]},{p:X(.45,1.09,-.06),r:[.06,.06]}],{lado:vec3(0,0,1),nv:20}),c,W);
    for(const [y,x,r] of [[1.25,.365,.112],[1.14,.425,.12]])pon(new THREE.TorusGeometry(r,.011,5,22).rotateX(1.5708).rotateZ(s*.5).translate(s*x,y,-.055),os,W);
    /* caída: cola larga con pliegues, siempre por fuera del vestido */
    pon(supL(26,18,(u0,v,o)=>{const u=s>0?u0:1-u0,t=1-v,g=s*(.9+2.26*u),y=1.14-(.68+.05*Math.cos(u*9))*t,q=clamp((1.14-y)/.99,0,1),[w,d,z]=K.en(Math.max(y,.9),.055),k=.2*Math.pow(q,1.15)+.016*Math.sin(u*24)*(.2+t);o.set(Math.sin(g)*(w+k),y,z+.03*q+Math.cos(g)*(d+k));}),c,p=>p.y>.95?PESO.torso(p):PESO.falda(p));}};
/* mantón de mujer: pañuelo grande doblado en punta por la espalda, con flecos y cruzado en el pecho */
PRENDAS.manton=(K,{c})=>{const cl=tono(c,.1),os=tono(c,-.18),f=(u,t,o,e=0)=>{const g=.16+u*5.963,s=Math.sin(g),q=Math.cos(g),as=Math.abs(s),lar=q<0?.42+.2*Math.pow(-q,1.5):.42-.02*q;return o.set(s*(.125+(.4+e)*Math.pow(t,.68-.12*as)+.006*Math.sin(u*40)*t),1.53+.012*as*Math.sin(t*3.14)-lar*Math.pow(t,1.25+1.1*as),-.02+q*(.13+(.19+e)*Math.sqrt(t)));};
  K.pon(supL(52,14,(u,v,o)=>f(u,1-v,o)),c,PESO.poncho);
  const a=vec3(),pts=[];for(let i=0;i<=52;i++){f(i/52,.9,a,.012);pts.push([a.x,a.y,a.z]);}K.pon(tubo(pts,.007,80),cl,PESO.poncho);
  for(let i=0;i<46;i++){f((i+.5)/46,1,a);K.pon(new THREE.CylinderGeometry(.009,.005,.06,5).translate(a.x,a.y-.026,a.z),i%2?cl:os,PESO.poncho);}
  K.pon(bolaL(0,1.4,K.frente(0,1.4,.06),.034,.03,.022),os,PESO.pecho);};
/* makuñ de lonko: negro, con cuello bordado y cuatro franjas labradas que bajan del hombro al ruedo */
PRENDAS.makun_lonko=(K,{c,c2,c3,largo=1.15})=>{const NU=160,NV=40,co=new THREE.Color(),w=vec3(),f=(u,v,o)=>{const a=u*6.2832,s=Math.sin(a),q=Math.cos(a),as=Math.abs(s),k=Math.pow(v,.72);return o.set(s*(.115+.43*k),1.525-.075*as*Math.min(1,v*2)-(.6*largo-.2*as)*Math.pow(v,1.35)+.01*Math.sin(a*8)*v,-.018+q*(.115+.17*Math.sqrt(v)*K.w+.03*v+.016*Math.sin(a*6)*v));},
    rombo=(x,y)=>{const d=Math.abs(x)+Math.abs(((y%10)+10)%10-4.5);return d<1.4?c:d<3?c3:d<4.4?c:d<5.8?c3:c;};
  K.pon(sup(NU,NV,f),(p,i)=>{const q=i/6|0,x=q%NU,r=NV-1-(q/NU|0),dx=Math.min(x,NU-1-x),de=Math.abs(x-79.5)|0,d=Math.min(dx,de)-19;
    if(dx<16&&r<14){if(dx>14||r>12)return co.set(c3);if(dx===14||r===12||dx===0)return co.set(c2);return co.set(rombo(dx-7,r));}
    if(d>=0&&d<14&&r>1){if(d===0||d===13||d===2||d===11)return co.set(c3);if(d===1||d===12)return co.set(c2);return co.set(rombo(d-6.5,r));}return co.set(c);},PESO.poncho);
  const cu=[];for(let i=0;i<20;i++){f(i/20,0,w);cu.push([w.x,w.y,w.z]);}K.pon(tubo(cu,.016,36,true),c2,PESO.pecho);for(let i=0;i<72;i++){f(i/72,1,w);K.pon(new THREE.CylinderGeometry(.008,.005,.065,4).translate(w.x,w.y-.027,w.z),i%2?0x8a7450:0x5c4c38,PESO.poncho);}};
/* trarilonko ancho, tejido con rombos rojos y grises */
GORROS_DET.trarilonko_ancho=(P,o)=>{const nu=144,nv=14,rx=.268*(o.ancho||1),rz=.277*(o.ancho||1);let k=0;P.push(rp_pinta(sup(nu,nv,(u,v,w)=>{const a=u*6.2832;w.set(Math.sin(a)*rx*(1-.05*v),.41+(v-.5)*.115,.004+Math.cos(a)*rz*(1-.05*v));}),()=>{const t=k++>>1,x=(t%nu+12)%24-11.5,j=(t/nu|0)-6.5,b=Math.abs(j),d=Math.abs(x)*.75+b;
  if(b>6)return 0xb3363a;if(b>5)return 0xf0e6d2;return d<1.6?0xf0e6d2:d<3.2?0xb3363a:d<4.2?0xf0e6d2:d<6?0xb3363a:d<7.2?0xf0e6d2:d<8.6?0x4a3f4a:0xf0e6d2;}));
  for(const y of [.352,.468])P.push(rp_pinta(new THREE.TorusGeometry(1,.02,5,60).rotateX(1.5708).scale(rx*(y>.4?.955:1.003),.3,rz*(y>.4?.955:1.003)).translate(0,y,.004),0xe2d4ba));};

/* ---------- Fichas ---------- */
const OROL=0xe6b548,BL_L=0xf3ead6,CUL=0x5a3626,NEGL=0x2e2a30;
const caraL=(piel,ojos,r,j,q,n,m,d=0,barba)=>({piel,ojos,r,j,q,n,m,d,...(barba?{barba}:{})});
const fichaL=(o,L)=>({model:'Vecino',noCape:true,cal:.42,h:1.82,...o,liso:L});
/* soldado: casaca de solapa ribeteada, pantalón claro y botas */
const soldadoL=(o,{c,vivos,solapa=vivos,pant=0xefe8d8,ancho=1.08,edad='adulto',cara,pelo,gorro,faja,hombreras=0,oro=0xe6b548,forro,corbata=NEGL,cinto=0xf6f2ea,mas=[]})=>fichaL(o,{cuerpo:{edad,ancho,mujer:0},cara,pelo,gorro,ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:pant,c2:corbata,manga:'larga',escote:0}],['pantalon',{c:pant,c2:pant,largo:'metido'}],['pretina',{c:pant}],['calzado',{c:NEGL,c2:0x201c22,tipo:'bota'}],['uniforme',{c,vivos,solapa,hombreras,oro,forro}],...(faja?[['fajin',faja]]:[['correaje',{}],['cinturon',{c:cinto,e:.036}]]),...mas]});
const bicornioL=(esc,pluma)=>({gorro:'bicornio',c2:ORO,esc,pluma});
/* hombre mapuche: manta con greca, trarilonko, faja y ojotas */
const mapucheL=(o,{c,c2=0xb3262f,c3=0xf6f0e0,edad='adulto',ancho=1.06,cara,pelo=0x2c2426,estilo='melena',largo=1,pant=0x5a4636,faja=0xb3262f,pies='ojota',plata,dibujo='cruces',man=1})=>fichaL(o,{cuerpo:{edad,ancho,mujer:0},cara,pelo:{estilo,color:pelo,largo},gorro:{gorro:'trarilonko',ancho:1.06,...(plata?{plata:1}:{})},ropa:[['piel',{brazo:2}],['camisa',{c:0xe9dcc0,c2:0xf6ecd4,manga:'nada',escote:0}],['pantalon',{c:pant,c2:pant}],['pretina',{c:pant}],['calzado',{c:CUL,c2:0x8c5a38,tipo:pies}],['faja',{c:faja,c2:c3}],['poncho',{c,c2,c3,dibujo,largo:man}]]});
/* mujer mapuche: küpam, ikülla, faja labrada y joyas */
const mapuchitaL=(o,{c,edad='adulto',cara,pelo=0x2c2426,estilo='trenzas',cinta=0xb3262f,ancho=1,plata=1,canasto})=>fichaL(o,{cuerpo:{edad,ancho,mujer:1},cara,pelo:{estilo,color:pelo,cinta},gorro:{gorro:'trarilonko',ancho:1.02,...(plata?{plata:1}:{})},aros:0xdfe5ea,ropa:[['piel',{brazo:2}],['kupam',{c:0x33303c,borde:c}],['ikulla',{c,borde:0xf0c95a}],...(plata?[['plata',{}]]:[]),['calzado',{c:CUL,c2:0x8c5a38,tipo:'ojota'}],...(canasto?[['canasto',{e:.03}]]:[])]});
/* hombre de pueblo */
const vecinoL=(o,{c,c2=0xf0c95a,edad='adulto',ancho=1.06,cara,pelo,estilo='corto',gorro,pant=0x6a4a34,poncho,chaleco=1,delantal,panuelo,camisa=BL_L,faja,bota})=>fichaL(o,{cuerpo:{edad,ancho,mujer:0},cara,pelo:{estilo,color:pelo},gorro,ropa:[['piel',{brazo:1}],['camisa',{c:camisa,c2:camisa}],['pantalon',{c:pant,c2:tono(pant,-.25),largo:bota?'metido':'corto'}],['pretina',{c:pant}],['calzado',{c:CUL,c2:0x8c5a38,tipo:bota?'bota':'botin'}],...(chaleco&&!poncho?[['chaleco',{c,borde:c2}]]:[]),...(faja?[['faja',{c:faja,c2:0xf3e3c0}]]:[['cinturon',{c:CUL}]]),...(delantal?[['delantal',{c:delantal,c2:tono(delantal,-.3)}]]:[]),...(panuelo?[['panuelo',{c:panuelo,c2}]]:[]),...(poncho?[['poncho',{c,c2,c3:poncho===1?0xf6f0e0:poncho,dibujo:'listas'}]]:[])]});
/* señor de casaca larga: autoridades y comerciantes */
const senorL=(o,{c,vivos,edad='adulto',ancho=1.08,cara,pelo,estilo='lado',gorro,oro=OROL,mas=[]})=>fichaL(o,{cuerpo:{edad,ancho,mujer:0},cara,pelo:{estilo,color:pelo},gorro,ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:0xfaf5ea,c2:0xfffaf0,manga:'larga',escote:0}],['pantalon',{c:0xe6dcc8,c2:0xe6dcc8,largo:'metido'}],['calzado',{c:NEGL,c2:0x201c22,tipo:'bota'}],['casaca',{c,vivos,boton:oro,peto:0}],...mas]});
/* mujer de pueblo */
const vecinaL=(o,{c,c2=0xf0c95a,edad='adulto',ancho=1,cara,pelo,estilo='mono',gorro,delantal,falda,cinta,panuelo,manton})=>fichaL(o,{cuerpo:{edad,ancho,mujer:1},cara,pelo:{estilo,color:pelo,cinta},gorro,ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:BL_L,c2:0xfffaf0}],['falda',{c:falda||c,c2:tono(falda||c,-.35),franja:c2}],['calzado',{c:CUL,c2:0x8c5a38}],['corpino',{c:tono(c,-.35),borde:c2}],...(delantal?[['delantal',{c:delantal,c2:tono(delantal,-.25)}]]:[]),...(panuelo?[['panuelo',{c:panuelo,c2}]]:[]),...(manton?[['manton',{c:manton}]]:[])]});
const damaL=(o,{c,borde=OROL,cara,pelo,estilo='recogido',edad='adulto',cinta,manga,mas=[]})=>fichaL(o,{cuerpo:{edad,ancho:1,mujer:1},cara,pelo:{estilo,color:pelo,cinta},aros:OROL,ropa:[['piel',{brazo:2,pierna:0}],['vestido',{c,borde,manga}],['calzado',{c:0xe8d8b8,c2:0xc8b088}],...mas]});

/* azul, blanco y amarillo: los colores de la Patria Vieja (en los dibujos el fajín salió rojo y dorado) */
const FAJA_P=[0x3f74c8,0xf6f2ea,0xf0c23c];
const HISTORICOS={
  ohiggins:fichaL({cal:.8,h:1.9,weapon:'sword'},{cuerpo:{edad:'adulto',ancho:1.12,mujer:0},cara:caraL(0xf2c0a0,0x4a86c4,3,0,1,2,1,4,'patillas'),pelo:{estilo:'rizos',color:0x7e4626},
    ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:BL_L,c2:0x24222a,manga:'larga',escote:0}],['pantalon',{c:0xf4f0e6,c2:0xf4f0e6,largo:'metido'}],['pretina',{c:0xf4f0e6}],['franja',{c:OROL}],['calzado',{c:NEGL,c2:NEGL,tipo:'bota'}],['guerrera',{c:0x25365e}],['fajin3',{c:FAJA_P}]]}),
  carrera:fichaL({h:1.86,weapon:'sword',cal:.8},{cuerpo:{edad:'adulto',ancho:1.02,mujer:0},cara:caraL(0xf0c09c,0x5a4028,2,0,1,3,0,0,'patillas'),pelo:{estilo:'ondas_cortas',color:0x3a2a22},
    ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:BL_L,c2:0x24222a,manga:'larga',escote:0}],['pantalon',{c:0x2f6448,c2:0x2f6448,largo:'metido'}],['pretina',{c:0x2f6448}],['franja',{c:OROL,bota:OROL}],['calzado',{c:NEGL,c2:NEGL,tipo:'bota'}],['dorman',{c:0x24543c}],['gala',{c:0x24543c}],['tahali',{c:0xdcb964,c2:0xb98428}],['fajin3',{c:FAJA_P}]]}),
  rodriguez:fichaL({h:1.8,weapon:'staff_baston',shield:'pergamino',cal:.8},{cuerpo:{edad:'adulto',ancho:1.02,mujer:0},cara:caraL(0xe6ae84,0x4a2a16,2,0,1,3,1,0,'patillas'),pelo:{estilo:'ondas',color:0x3f2c24},
    ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:0xfaf5ea,c2:0xffffff,manga:'larga',escote:0}],['pantalon',{c:0x39405a,c2:0x39405a,largo:'largo'}],['calzado',{c:NEGL,c2:0x201c22}],['chaleco_cerrado',{c:0x86264a,boton:0xc85a78}],['corbatin',{c:0xfbf8f0}],['frac',{c:0x2c3a60}],['escarapela',{}]]}),
  venancio:fichaL({h:1.84,cal:.8},{cuerpo:{edad:'adulto',ancho:1.08,mujer:0},cara:caraL(0xc4835a,0x3c2214,3,2,1,3,0),pelo:{estilo:'melena',color:0x2a2628,largo:0},gorro:{gorro:'trarilonko_ancho',ancho:1.06},
    ropa:[['piel',{brazo:2}],['camisa',{c:0x322c2a,c2:0x322c2a,escote:0}],['pantalon',{c:0x443c38,c2:0x443c38,largo:'metido'}],['pretina',{c:0x443c38}],['calzado',{c:0x7e5838,c2:0x8a6240,tipo:'bota'}],['makun_lonko',{c:0x322c2a,c2:0xa8442e,c3:0xd0b27e,largo:1.32}]]}),
  javiera:damaL({h:1.7,cal:.8},{c:0xf3e8cc,borde:0xe4d3aa,cara:caraL(0xf4c8a8,0x4a3422,0,0,1,3,4),pelo:0x3a2a24,estilo:'dama',manga:'nada',mas:[['chal',{c:0x34569a}]]})
};

Object.assign(HISTORICOS.javiera.liso,{aros:0xf6efdc});HISTORICOS.javiera.liso.ropa.find(q=>q[0]==='calzado')[1].c=0x3a363e;

/* =========================================================
   MITOS. El Cherufe usa los huesos de una persona, cubiertos de roca. Los otros tres no son personas: una sola malla
   que se mueve punto a punto. mito.tick mira la animación en curso del Char (caminar, atacar, rendirse) y la imita.
   ========================================================= */
const azarM=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const rocaM=(x,y,z,a,b,c,k)=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),q=.8+.34*azarM(Math.round(X*50)+Math.round(Y*50)*3.1+Math.round(Z*50)*7.7+k*13);p.setXYZ(i,X*q,Y*q,Z*q);}g.rotateY(k*1.7).rotateX(k);g.scale(a,b,c).translate(x,y,z);g.computeVertexNormals();return g;};
const PIEDRA_M=[0x6f6660,0x7c726a,0x5f5752,0x877c72];
PRENDAS.lava=K=>{const {pon}=K,c=(p,i)=>new THREE.Color(azarM(i/18|0)>.5?0xff7a14:0xffb030);pon(new THREE.SphereGeometry(1,20,14).scale(.36,.33,.29).translate(0,1.27,-.03),c,PESO.torso);pon(new THREE.SphereGeometry(1,16,12).scale(.26,.2,.22).translate(0,.92,-.02),c,PESO.torso);for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z];
    pon(K.tubo([{p:X(.22,1.4,-.02),r:[.13,.13]},{p:X(.35,1.29,-.05),r:[.13,.13]},{p:X(.445,1.105,-.06),r:[.095,.095]},{p:X(.53,.94,-.035),r:[.09,.09]},{p:X(.6,.76,.01),r:[.07,.07]}],{lado:vec3(0,0,1)}),c,PESO.brazo(n));
    pon(K.tubo([{p:X(.1,.82,-.04),r:[.14,.15]},{p:X(.17,.57,-.028),r:[.115,.115]},{p:X(.2,.44,0),r:[.095,.095]},{p:X(.26,.14,.07),r:[.09,.09]}]),c,PESO.pierna(n));}};
PRENDAS.roca=K=>{const {pon}=K;let k=1;const R=(x,y,z,a,b,c,w)=>{pon(rocaM(x,y,z,a*1.08,b*1.08,c*1.08,++k),PIEDRA_M[k%4],w);},T=PESO.torso;
  /* placas grandes como músculos, con la lava a la vista entre ellas: pecho, vientre, costados y espalda */
  for(const s of [-1,1]){R(s*.172,1.345,.155,.165,.135,.14,T);R(s*.085,1.125,.225,.078,.062,.08,T);R(s*.225,1.13,.15,.068,.085,.1,T);R(s*.085,.995,.205,.078,.058,.08,T);R(s*.215,.985,.13,.066,.066,.1,T);
    R(s*.32,1.2,.04,.085,.13,.12,T);R(s*.17,1.5,.05,.1,.06,.09,T);R(s*.18,1.42,-.2,.18,.15,.15,T);R(s*.17,1.16,-.23,.155,.12,.1,T);R(s*.31,1.05,-.08,.09,.12,.13,T);R(s*.12,.92,-.19,.12,.1,.09,T);}
  R(0,1.225,.24,.05,.045,.06,T);R(0,.86,.15,.17,.075,.12,T);R(0,.76,.1,.11,.09,.1,T);R(0,1.54,-.14,.17,.09,.14,T);R(0,1.3,-.27,.06,.16,.07,T);
  for(const [n,s] of K.lados){const b=PESO.brazo(n),p=PESO.pierna(n),m=PESO.mano(n),t=PESO.pie(n);R(s*.35,1.45,-.02,.2,.17,.2,b);R(s*.27,1.56,-.1,.1,.08,.11,b);R(s*.47,1.36,.02,.09,.11,.12,b);
    for(const [x,y,z,r] of [[.38,1.23,.07,.115],[.42,1.21,-.16,.115],[.51,1.21,-.04,.1],[.39,1.09,-.05,.085],[.57,.99,-.02,.125],[.47,.98,.085,.11],[.48,.96,-.15,.12],[.42,.91,-.03,.09],[.62,.88,-.06,.085]])R(s*x,y,z,r,r*1.15,r,b);
    R(s*.5,1.08,.03,.075,.09,.07,b);R(s*.55,1.08,-.09,.07,.1,.08,b);R(s*.18,.56,.08,.085,.075,.07,p);R(s*.1,.5,-.02,.07,.12,.09,p);R(s*.29,.52,-.0,.07,.11,.1,p);R(s*.19,.46,-.11,.1,.1,.07,p);
    /* mano enorme, con pulgar y cuatro dedos */
    R(s*.63,.73,.02,.12,.13,.15,m);R(s*.6,.7,.17,.05,.1,.055,m);for(let i=0;i<4;i++){R(s*(.655+.01*i),.6,.12-i*.072,.05,.075,.04,m);R(s*(.625+.01*i),.515,.125-i*.074,.043,.055,.037,m);}
    for(const [x,y,z,r] of [[.13,.7,.09,.125],[.26,.66,-.02,.115],[.14,.67,-.18,.12],[.06,.6,-.04,.08],[.22,.485,.1,.1],[.26,.33,.12,.12],[.34,.28,.02,.11],[.22,.28,-.07,.115],[.17,.3,.05,.09],[.27,.17,.08,.125]])R(s*x,y,z,r,r*1.15,r,p);
    R(s*.28,.08,.07,.15,.085,.15,t);for(let i=0;i<4;i++)R(s*(.2+i*.055),.045,.26-i*.018,.034+(i?0:.012),.045,.06,t);}};
const LAVA_MAT=new THREE.MeshBasicMaterial({vertexColors:true});
function cabezaCherufe(hb){const P=[],Q=[];let k=40;const R=(x,y,z,a,b,c,co)=>P.push(rp_pinta(rocaM(x,y,z,a,b,c,++k),co??PIEDRA_M[k%4])),E=(x,y,z,a,b,c,co,rz=0)=>P.push(rp_pinta(new THREE.IcosahedronGeometry(1,2).scale(a,b,c).rotateZ(rz).translate(x,y,z),co));Q.push(rp_pinta(bolaL(0,.25,0,.222,.25,.2),0xff8a1a));
  /* cráneo pelado en placas, con grietas de lava entre medio */
  R(0,.45,.06,.125,.125,.15);R(0,.47,-.12,.17,.1,.12);for(const s of [-1,1]){R(s*.185,.42,.0,.085,.13,.17);R(s*.2,.27,-.08,.075,.15,.15);R(s*.165,.13,.07,.095,.095,.14);E(s*.262,.26,-.01,.035,.075,.05,0x6a615b);E(s*.272,.26,.01,.018,.045,.03,0x4a4340);}R(0,.24,-.2,.2,.2,.09);
  /* cara: ceño pesado, nariz ancha, pómulos, labios y mentón */
  for(const s of [-1,1]){E(s*.098,.335,.185,.112,.042,.06,0x877c72,s*.3);E(s*.135,.2,.165,.075,.055,.06,0x7c726a,-s*.25);E(s*.04,.2,.235,.03,.024,.03,0x6f6660);}
  for(const s of [-1,1]){R(s*.215,.3,.1,.05,.1,.08);E(s*.03,.285,.2,.03,.05,.035,0x6f6660);}
  E(0,.255,.215,.036,.075,.04,0x7c726a);E(0,.205,.25,.042,.034,.04,0x877c72);E(0,.135,.19,.13,.045,.065,0x6f6660);E(0,.112,.222,.098,.018,.03,0x9a8e84);E(0,.092,.232,.085,.012,.02,0x2e2826);E(0,.072,.222,.09,.02,.03,0x9a8e84);R(0,.015,.15,.15,.065,.1);
  for(const s of [-1,1]){Q.push(rp_pinta(bolaL(s*.094,.268,.2,.052,.03,.03),0xff5a10));Q.push(rp_pinta(bolaL(s*.094,.268,.214,.036,.021,.024),0xffc23a));Q.push(rp_pinta(bolaL(s*.092,.268,.23,.018,.013,.012),0xfffbe0));}
  for(const [q,m] of [[P,LISO_MAT],[Q,LAVA_MAT]]){const o=new THREE.Mesh(geoLiso('cheru'+(m===LISO_MAT),()=>rp_junta(q)),m);o.castShadow=true;hb.add(o);}}
/* humo que sale de los hombros del Cherufe */
const HUMO_G=new THREE.SphereGeometry(1,10,8);
function humoCherufe(pecho){const L=[];for(const [x,z,h] of [[-.4,-.08,.75],[-.21,-.2,1],[.22,-.2,1.15],[.41,-.08,.75]])for(let i=0;i<4;i++){const m=new THREE.Mesh(HUMO_G,new THREE.MeshBasicMaterial({color:0x8c8684,transparent:true,depthWrite:false}));m.userData.sinBorde=true;pecho.add(m);L.push({m,x,z,h,f:i/4});}
  let t=0;return dt=>{t+=dt;for(const q of L){const u=(t*.32+q.f+q.x)%1,k=u<0?u+1:u;q.m.position.set(q.x+.07*Math.sin(k*7+q.x*9),.42+q.h*.62*k,q.z-.12*k);q.m.scale.setScalar(.035+.085*k);q.m.material.opacity=.8*Math.sin(Math.min(1,k*3)*1.57)*(1-k);}};}

/* Cada bicho: construir() da las piezas; mover(o,x,y,z,e) deja en o el punto movido. e: t tiempo, p paso, a ataque, c caído (0 a 1) */
const PZ=(P,g,c)=>P.push(rp_pinta(g,c));
const curvaKai=s=>{/* s de 0 (cola) a 1 (cabeza): dos vueltas en el suelo y luego se levanta */
  if(s<.55){const q=s/.55,a=q*11.4,R=.95-.36*q;return[Math.sin(a)*R,.17+.3*q*q+.06*Math.sin(q*3),-.15+Math.cos(a)*R];}
  const q=(s-.55)/.45,a=11.4,x0=Math.sin(a)*.59,z0=-.15+Math.cos(a)*.59,k=q*q*(3-2*q);return[x0*(1-k)+.0*q,.5+1.95*q,z0*(1-k)-.35*Math.sin(q*3.14)+.25*k*q];};
const BICHOS={
  caicai:{construir(P){const C=new THREE.CatmullRomCurve3(Array.from({length:34},(_,i)=>vec3(...curvaKai(i/33)))),co=new THREE.Color(),R=s=>s<.12?.03+.13*s/.12:.16+.11*Math.sin(Math.min(1,(s-.12)/.5)*1.57)-.07*paso(.72,1,s),t=vec3(),c=vec3(),l=vec3(),n=vec3(),NU=20,NV=120;
      const marco=s=>{C.getPoint(s,c);C.getTangent(s,t);l.crossVectors(vec3(0,1,0),t);if(l.lengthSq()<.02)l.set(1,0,0);l.normalize();if(s>.62)l.lerp(vec3(1,0,0),paso(.62,.78,s)).normalize();n.crossVectors(t,l).normalize();};
      /* lomo azul, costados verdes con escamas y vientre claro en anillos */
      PZ(P,sup(NU,NV,(u,v,o)=>{marco(1-v);const a=u*6.2832,r=R(1-v);o.copy(c).addScaledVector(l,Math.sin(a)*r).addScaledVector(n,Math.cos(a)*r);}),(p,i)=>{const q=i/6|0,x=q%NU,y=q/NU|0,d=Math.abs(x-9.5)|0;return co.set(d<3?(y%4?0xe6ecd2:0xb9cdb8):d<4?0x8fc7b0:d<6?((x+y)%2?0x5fb294:0x4a9c92):d<8?((x+y)%2?0x3a7fa0:0x326f98):(x+y)%2?0x2b5a92:0x244c80);});
      /* aletas: lenguas de ola que se doblan hacia atrás, con la punta blanca */
      const ola=(b,dir,at,an,h,w)=>{const W=an.clone();PZ(P,sup(4,7,(u,v,o)=>{const k=Math.pow(1-v,.75)*w;o.copy(b).addScaledVector(dir,h*Math.sin(v*1.75)).addScaledVector(at,h*1.05*v*v-(u-.5)*k*2+.0).addScaledVector(W,.03*Math.sin(u*6.28)*(1-v));}),(p,i)=>co.set((i/6|0)<8?0xf2fcf8:(i/6|0)<16?0xa6dccb:(i/6|0)%4<2?0x5cb5a8:0x79c8b4));};
      for(let i=0;i<34;i++){const s=.07+i*.0268;marco(s);ola(c.clone().addScaledVector(n,R(s)*.9),n.clone(),t.clone().negate(),l.clone(),(.15+.1*Math.sin(s*3.1))*(1+.35*(i%2))*(s>.7?1.25:1),.085);}
      /* cola en forma de hoja */
      {marco(.02);const b=C.getPoint(0),d=t.clone().negate(),up=vec3(0,1,0);for(const [k,h] of [[.9,.5],[.35,.62],[-.2,.42]])PZ(P,sup(5,9,(u,v,o)=>{const e=Math.sin(Math.min(1,v*1.02)*3.0)*.12+.02*(1-v);o.copy(b).addScaledVector(d,h*v*Math.cos(k)).addScaledVector(up,h*v*Math.sin(k)*1.1+.06+(u-.5)*e*2).addScaledVector(l,.05*Math.sin(v*5));}),(p,i)=>co.set((i/6|0)<10?0xf2fcf8:(i/6|0)%5===2?0x4a9c92:0x8fd0bd));}
      const H0=C.getPoint(1),q=(x,y,z,a,b,d)=>bolaL(H0.x+x,H0.y+y,H0.z+z,a,b,d),T=(p0,r,col)=>PZ(P,tubo(p0.map(([x,y,z])=>[H0.x+x,H0.y+y,H0.z+z]),r,14),col);
      /* cabeza: frente azul, hocico largo, boca cerrada que sonríe */
      PZ(P,q(0,.11,.08,.245,.2,.29),0x2f6699);PZ(P,q(0,.03,.1,.235,.14,.28),0x5fb294);PZ(P,q(0,.06,.4,.165,.105,.26),0x4f9fae);PZ(P,q(0,.1,.36,.12,.09,.24),0x3a7fa0);PZ(P,q(0,-.035,.32,.17,.07,.29),0xe6ecd2);PZ(P,q(0,.065,.6,.115,.075,.075),0x6fbcc0);
      T([[-.215,.07,.16],[-.19,-.005,.3],[-.145,.0,.48],[-.075,-.005,.625],[0,-.012,.66],[.075,-.005,.625],[.145,.0,.48],[.19,-.005,.3],[.215,.07,.16]],.0105,0x1c3f5c);
      for(const s of [-1,1]){PZ(P,q(s*.175,.17,.25,.07,.07,.055),0x1f3d60);PZ(P,q(s*.188,.17,.268,.056,.058,.046),0xf09a1e);PZ(P,q(s*.2,.172,.292,.036,.04,.026),0xffc84a);PZ(P,q(s*.21,.172,.307,.011,.036,.014),0x140c08);PZ(P,q(s*.2,.19,.318,.01,.01,.008),0xffffff);
        PZ(P,bolaL(0,0,0,.09,.026,.06).rotateZ(-s*.28).translate(H0.x+s*.165,H0.y+.243,H0.z+.25),0x79c8b4);PZ(P,q(s*.05,.115,.655,.024,.018,.016),0x4f9fae);PZ(P,q(s*.053,.114,.667,.013,.01,.01),0x12283c);
        /* oreja: abanico con varillas */
        PZ(P,sup(12,5,(u,v,o)=>{const g=-.75+1.75*u,h=v*(.3+.05*Math.abs(((u*4)%1)-.5)*4*(v>.9?1:0));o.set(H0.x+s*(.19+h*.72*Math.cos(g*.55)),H0.y+.08+h*Math.sin(g)*1.05,H0.z+.02-h*.55);}),(p,i)=>co.set((i/6|0)<12?0xf2fcf8:0x9ad6c2));
        for(let i=0;i<5;i++){const g=-.75+1.75*i/4,h=.34;T([[s*.19,.08,.03],[s*(.19+h*.36*Math.cos(g*.55)),.08+h*.52*Math.sin(g),.03-h*.27],[s*(.19+h*.72*Math.cos(g*.55)),.08+h*1.05*Math.sin(g),.02-h*.55]],.011,0x3a7fa0);}}
      for(let i=0;i<5;i++)ola(vec3(H0.x,H0.y+.27-.02*Math.abs(i-2),H0.z+.22-i*.1),vec3(0,1,0),vec3(0,.05,-1),vec3(1,0,0),.2+.05*i,.09);},
    mover(o,x,y,z,e){const s=Math.max(0,(y-.42)/2.2),k=s*s;o[0]=x+Math.sin(e.t*1.5-s*2.6)*.24*k*(1-e.a)+Math.sin(e.t*2+z*3)*.012;o[1]=y-e.c*1.75*k-e.a*.55*k+Math.sin(e.t*1.5)*.03*s;o[2]=z+Math.cos(e.t*1.1-s*2)*.07*k+e.a*1.15*k+e.c*1.1*k+(e.p?Math.sin(e.t*5-s*4)*.06*k:0);}},
  cuero:{construir(P){const co=new THREE.Color(),borde=a=>{/* cuero estirado: cuello arriba, cuatro patas y cola */const g=(c,w,h)=>{let d=Math.atan2(Math.sin(a-c),Math.cos(a-c));return h*Math.exp(-d*d/w);};return .78+.05*Math.cos(2*a)+g(0,.035,.24)+g(.8,.022,.5)+g(-.8,.022,.5)+g(2.35,.022,.5)+g(-2.35,.022,.5)+g(3.1416,.006,.22);};
      const pt=(a,r,z,o)=>o.set(Math.sin(a)*borde(a)*r*.98,1.22+Math.cos(a)*borde(a)*r*1.1,z+.1*r*r),mancha=(x,y)=>Math.sin(x*4.1+1.3)*Math.cos(y*3.7-.6)+.6*Math.sin(x*7.3+y*5.1)+.25*Math.sin(x*13-y*11)>.42;
      /* cuerpo carnoso: más grueso al centro */
      for(const c of [1,-1])PZ(P,sup(80,14,(u,v,o)=>pt(c*u*6.2832,v,c*(c>0?.13:.05)*Math.pow(1-v*v*.98,.7),o)),(p,i)=>{const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,r=Math.hypot(x,y-1.22)/borde(Math.atan2(x,y-1.22));return co.set(c<0?(r>.9?0xb88a68:0xd8b090):r>.94?0x5a3420:mancha(x,y)?0xf4e8d2:Math.sin(x*9+y*4)*Math.cos(y*8)>.55?0x7a4526:0x9a5f36);});
      /* garras curvas en todo el borde, cada una con su base */
      const q=vec3(),q2=vec3(),N=36;for(let i=0;i<N;i++){const a=(i+.5)/N*6.2832;pt(a-.02,1,0,q2);pt(a+.02,1,0,q);const d=vec3(-(q.y-q2.y),q.x-q2.x,0).normalize();pt(a,1,0,q);if(d.x*q.x+d.y*(q.y-1.22)<0)d.negate();const h=.15+.05*(i%3===0),cu=(i%2?1:-1)*.0+Math.sign(q.x||1)*.06,L=vec3(-d.y,d.x,0);
        PZ(P,bolaL(q.x,q.y,q.z,.047,.047,.04),0x6a3e26);PZ(P,sup(7,6,(u,v,o)=>{const g=u*6.2832,k=.036*(1-v*.94);o.copy(q).addScaledVector(d,h*v).addScaledVector(L,-cu*v*v+Math.cos(g)*k);o.z+=Math.sin(g)*k+.05*v*v;}),(p,i)=>co.set((i/6|0)<14?0xf4e8cc:0xc4a87e));}
      /* dos ojos rojos con tallo */
      for(const [x,y,dx,dy] of [[-.3,1.66,-.13,.1],[.2,1.72,.07,.15]]){const T=[[x,y,.08],[x+dx*.35,y+dy*.3,.17],[x+dx,y+dy,.27]];PZ(P,new THREE.TorusGeometry(.062,.024,7,18).translate(x,y,.1),0x8e3a34);PZ(P,tubo(T,.043,12),0xb8443e);const [a,b,c]=T[2];PZ(P,bolaL(a,b,c,.092,.092,.09),0xe2574e);PZ(P,bolaL(a,b,c+.03,.074,.074,.07),0xf49a8c);PZ(P,bolaL(a,b,c+.078,.043,.045,.03),0xa81e22);PZ(P,bolaL(a,b,c+.1,.022,.026,.014),0x160808);PZ(P,bolaL(a+.022,b+.026,c+.1,.012,.012,.008),0xffffff);}
      /* boca al centro, con labios y dientes */
      const bo=(g,k)=>[.02+Math.cos(g)*.225*k,1.24+Math.sin(g)*(.115+.03*Math.cos(g*2))*k],lab=[];for(let i=0;i<20;i++){const [x,y]=bo(i/20*6.2832,1);lab.push([x,y,.145]);}PZ(P,tubo(lab,.031,40,true),0xc87a6c);PZ(P,bolaL(.02,1.24,.125,.215,.115,.026),0x35141a);PZ(P,bolaL(.02,1.19,.145,.11,.04,.018),0xc65a62);
      for(let i=0;i<7;i++)for(const s of [1,-1]){if(s<0&&i%6===0)continue;const x=-.14+i*.047,y=1.24+s*.1*Math.sqrt(Math.max(.1,1-(x/.22)**2)),c=i===1||i===5;PZ(P,(c?new THREE.ConeGeometry(.021,.085,6):new THREE.BoxGeometry(.035,.045,.02)).rotateZ(s>0&&c?Math.PI:0).translate(x+.02,y-s*(c?.035:.02),.163),0xf4e4b8);}},
    mover(o,x,y,z,e){const Y=y-1.22,r=Math.hypot(x,Y),w=Math.sin(e.t*2.4-r*3.2+x)*.075*r+Math.sin(e.t*1.7+Y*2.5)*.05,g=e.a*1.25,X=g>.01?Math.sin(x*g)/g:x,zz=g>.01?(1-Math.cos(x*g))/g:0;let yy=1.22+Y*(1-.12*e.a),z2=z+w+zz+e.a*.35*(1+.5*Y);if(e.c>0){const t=e.c*1.35;z2+=(yy-.1)*Math.sin(t)*1;yy=.1+(yy-.1)*Math.cos(t);}o[0]=X;o[1]=yy+.1+.05*Math.sin(e.t*1.8)*(1-e.c);o[2]=z2+(e.p?.18*(Y+.9)*.5:0);}},
  calchona:{construir(P){const co=new THREE.Color(),LA=[0x3a322f,0x463c37,0x2e2829,0x524640,0x343340];let k=0;
      PZ(P,bolaL(0,1.05,-.1,.47,.45,.74),0x2e2829);PZ(P,bolaL(0,1.17,.42,.34,.38,.36),0x2e2829);
      /* lana: mechones ondulados que caen por filas, de abajo hacia arriba para que se monten */
      const mechon=(b,n,l,w,j)=>{const ab=vec3(0,-1,0).addScaledVector(n,n.y).normalize(),L=vec3().crossVectors(ab,n).normalize();if(L.lengthSq()<.5)L.set(0,0,1);PZ(P,sup(4,6,(u,v,o)=>{const e=w*Math.pow(Math.sin(Math.min(1,.18+v*.82)*3.0),.8),x=u*2-1;o.copy(b).addScaledVector(ab,l*(v-.15)).addScaledVector(n,.03+.05*Math.sin(v*2.8)*(1-x*x*.8)+.035*v*v).addScaledVector(L,x*e+.03*Math.sin(v*6+j*2));}),LA[k++%5]);};
      const EL=(c,R,F,C,l,w,cond)=>{for(let f=0;f<F;f++){const ph=1.25-f/(F-1)*2.15;const nn=Math.max(5,Math.round(C*Math.cos(ph)));for(let i=0;i<nn;i++){const a=(i+(f%2)*.5)/nn*6.2832,n=vec3(Math.sin(a)*Math.cos(ph),Math.sin(ph),Math.cos(a)*Math.cos(ph));if(cond&&!cond(n))continue;const b=vec3(c[0]+n.x*R[0],c[1]+n.y*R[1],c[2]+n.z*R[2]);n.set(n.x/R[0],n.y/R[1],n.z/R[2]).normalize();mechon(b,n,l*(.85+.35*azarM(i*3+f*17)),w,i+f);}}};
      EL([0,1.06,-.12],[.46,.44,.76],8,20,.27,.085);EL([0,1.2,.44],[.34,.4,.36],6,13,.27,.075,n=>n.z>-.3);
      /* patas y pezuñas partidas */
      for(const [x,z] of [[-.23,.4],[.23,.4],[-.23,-.58],[.23,-.58]]){PZ(P,new THREE.CylinderGeometry(.085,.058,.66,9).translate(x,.45,z),0x353031);PZ(P,bolaL(x,.36,z+.01,.072,.07,.072),0x413a39);PZ(P,bolaL(x,.14,z,.075,.05,.075),0x2e2829);for(const s of [-1,1])PZ(P,bolaL(x+s*.035,.045,z+.03,.036,.05,.075),0x8a7862);}
      /* cola lanuda */
      PZ(P,bolaL(0,0,0,.075,.23,.085).rotateX(.35).translate(0,1.05,-.98),0x2e2829);for(let i=0;i<9;i++){const a=i/9*6.2832;mechon(vec3(Math.sin(a)*.05,1.2-(i%3)*.13,-.95-(i%3)*.05+Math.cos(a)*.05),vec3(Math.sin(a),.1,Math.cos(a)-.4).normalize(),.26,.07,i);}
      /* cabeza: cara larga con hocico gris, casi humana y triste */
      const X=bolaL;PZ(P,X(0,1.43,.74,.2,.22,.2),0x3a3333);PZ(P,X(0,1.32,.88,.145,.19,.16),0x413939);PZ(P,X(0,1.38,.935,.075,.17,.1),0x5e5654);PZ(P,X(0,1.19,.955,.115,.095,.115),0x7a706c);PZ(P,X(0,1.13,.95,.085,.05,.095),0x8a7f7a);PZ(P,X(0,1.225,1.045,.062,.04,.04),0x5a4f4e);
      PZ(P,tubo([[-.075,1.15,1.035],[-.03,1.137,1.062],[0,1.15,1.07],[.03,1.137,1.062],[.075,1.15,1.035]],.0065,12),0x241c1c);
      for(const s of [-1,1]){PZ(P,X(0,0,0,.021,.011,.01).rotateZ(s*.6).translate(s*.031,1.226,1.08),0x140e0e);
        PZ(P,X(s*.122,1.425,.885,.062,.05,.045),0x1c1616);PZ(P,X(s*.128,1.422,.905,.047,.038,.036),0xf2b81c);PZ(P,X(s*.13,1.42,.925,.032,.028,.022),0xffdc4a);PZ(P,X(s*.13,1.424,.94,.019,.011,.012),0x120c08);PZ(P,X(s*.118,1.435,.944,.007,.007,.005),0xffffff);
        /* párpado y ceja caídos hacia afuera: mirada triste */
        PZ(P,X(0,0,0,.072,.02,.045).rotateZ(-s*.32).translate(s*.128,1.466,.9),0x413939);PZ(P,X(0,0,0,.058,.011,.02).rotateZ(-s*.5).translate(s*.115,1.51,.9),0x1a1415);PZ(P,X(0,0,0,.05,.01,.02).rotateZ(-s*.25).translate(s*.125,1.38,.905),0x8a6460);
        /* orejas largas hacia los lados, rosadas por dentro */
        PZ(P,X(0,0,0,.175,.062,.035).rotateZ(-s*.06).translate(s*.33,1.47,.72),0x3a3333);PZ(P,X(0,0,0,.135,.04,.022).rotateZ(-s*.06).translate(s*.34,1.465,.745),0xa87a72);
        /* cuernos curvos con anillos */
        const cu=new THREE.CatmullRomCurve3([[.1,1.58,.68],[.17,1.72,.66],[.29,1.76,.67],[.38,1.68,.7],[.39,1.58,.73]].map(q=>vec3(s*q[0],q[1],q[2]))),t=vec3(),c=vec3(),l=vec3(),n=vec3();PZ(P,sup(9,20,(u,v,o)=>{const w=1-v;cu.getPoint(w,c);cu.getTangent(w,t);l.set(0,0,1).cross(t).normalize();n.crossVectors(t,l).normalize();const g=u*6.2832,q=.062*(1-w*.86)*(1+.05*(Math.round(w*20)%2));o.copy(c).addScaledVector(l,Math.cos(g)*q).addScaledVector(n,Math.sin(g)*q);}),(p,i)=>co.set((i/54|0)%2?0xb8925e:0xd2ae78));}
      /* copete y melena de rizos alrededor de la cara */
      for(let i=0;i<15;i++){const a=(i/14-.5)*4.6,b=vec3(Math.sin(a)*.18,1.6+.06*Math.cos(a)-.012*Math.abs(a)*4,.72+Math.cos(a)*.1);mechon(b,vec3(Math.sin(a)*.8,.25,Math.cos(a)*.9).normalize(),Math.abs(a)<.9?.16:.3,.055,i);}
      for(let i=0;i<9;i++){const a=i/9*6.2832;mechon(vec3(Math.sin(a)*.09,1.66,.68+Math.cos(a)*.09),vec3(Math.sin(a)*.7,.8,Math.cos(a)*.7).normalize(),.17,.055,i);}},
    mover(o,x,y,z,e){let X=x,Y=y,Z=z;if(y<.62){const f=paso(.66,.5,y),s=(x>0?1:-1)*(z>0?1:-1),g=e.p*Math.sin(e.t*9)*s*.5*f;Z+=(.72-y)*Math.sin(g);Y+=(.72-y)*(1-Math.cos(g));}
      const h=paso(.42,.66,z)*paso(.8,1.05,y);Y+=h*(.03*Math.sin(e.t*1.6)-.2*e.a)+.02*Math.sin(e.t*2+z*2)*paso(.6,.9,y)+e.p*.04*Math.abs(Math.sin(e.t*9));Z+=h*.3*e.a+.22*e.a*paso(.5,.9,y);if(e.c>0){Y=Math.max(.04,Y-e.c*.62*paso(.0,.9,y)-e.c*.2*h);if(y<.62){Z+=e.c*.25*(.62-y)*(z>0?1:-1);X+=e.c*.3*(.62-y)*Math.sign(x);}}o[0]=X;o[1]=Y;o[2]=Z;}}};
function armarMito(root,def,ch){let sk;root.traverse(o=>{if(o.isSkinnedMesh){sk??=o;o.visible=false;}});ch.mito={tick(){}};
  if(def.mito==='cherufe'){const D=r=>({cuerpo:{edad:'adulto',ancho:1.16},ropa:[[r,{}]],cara:{piel:0}}),pa=sk.parent;cuerpoLiso(root,D('lava'));const lava=pa.children[pa.children.length-1];lava.material=LAVA_MAT;cuerpoLiso(root,D('roca'));lava.visible=true;cabezaCherufe(root.getObjectByName('head'));const humo=humoCherufe(root.getObjectByName('chest'));ch.mito.tick=humo;humo(0);return;}
  const B=BICHOS[def.mito],base=geoLiso('mito'+def.mito,()=>{const P=[],c0=CAL;CAL=.45;try{B.construir(P);}finally{CAL=c0;}const g=rp_junta(P),a=g.attributes.position.array,M=new Map(),pu=[],de=new Uint16Array(a.length/3);/* puntos sin repetir: se mueve cada uno una sola vez */for(let i=0;i<de.length;i++){const k=[a[i*3],a[i*3+1],a[i*3+2]].map(v=>Math.round(v*2e3)).join();let n=M.get(k);if(n===undefined){M.set(k,n=pu.length/3);pu.push(a[i*3],a[i*3+1],a[i*3+2]);}de[i]=n;}g.userData={pu:new Float32Array(pu),de};return g;}),g=base.clone(),{pu:b,de}=base.userData,q=new Float32Array(b.length),p=g.attributes.position,m=new THREE.Mesh(g,LISO_MAT),e={t:rnd()*9,p:0,a:0,c:0},o=[0,0,0];
  p.setUsage(THREE.DynamicDrawUsage);m.castShadow=true;m.frustumCulled=false;m.name='mito';root.add(m);let ult='',ta=9;
  ch.mito={e,tick(dt){const n=ch.curName||'',va=(k,v,r)=>{e[k]+=(v-e[k])*Math.min(1,dt*r);};e.t+=dt;if(n!==ult){ult=n;if(/Attack|Throw|Spell/.test(n))ta=0;}else if(ch.lock<=0&&ta>1)ta=9;
    ta+=dt;va('p',/Walk|Run/.test(n)?1:0,8);va('a',ta<.45?1:0,ta<.45?11:6);va('c',/Sit|Death|Lie/.test(n)?1:0,4);
    const a=p.array;for(let i=0;i<b.length;i+=3){B.mover(o,b[i],b[i+1],b[i+2],e);q[i]=o[0];q[i+1]=o[1];q[i+2]=o[2];}for(let i=0,j=0;i<de.length;i++){const k=de[i]*3;a[j++]=q[k];a[j++]=q[k+1];a[j++]=q[k+2];}p.needsUpdate=true;}};ch.mito.tick(0);}
/* h: alto parecido al que tenían en el juego, porque tintBoss no los agranda */
const MITOS={Alborotador:{model:'Vecino',mito:'calchona',noCape:true,h:2.9},Cuatrero:{model:'Vecino',mito:'cuero',noCape:true,h:2.7},Hondero:{model:'Vecino',mito:'caicai',noCape:true,h:2.7},'Dragón':{model:'Vecino',mito:'cherufe',noCape:true,h:3.6}};

/* ---------- Todos los demás: rivales, compañeros y vecinos ---------- */
/* se arma al usarla, porque ESC se define más adelante */
let LISOS_;const lisos=()=>LISOS_??=(()=>{const R=ESC.realistas,A=ESC.patriotas,AM=0xf0c04a,T=[0xf0c09c,0xe4ae84,0xd69a6c,0xc48458],MO=0xcf9264,cr=(p,...a)=>caraL(T[p],0x4a2a16,...a),mp=(...a)=>caraL(MO,0x3c2214,...a);
  /* Uniformes según las láminas de «4 siglos de Uniformes en Chile» (A. y A. Márquez, 1977): los dragones de la Frontera, azul vivo con cuello, vueltas y forro rojos y calzón azul; los Granaderos de Chile, azul oscuro con rojo y calzón blanco */
  const DRA=0x2c55b4,GRA=0x22315e,LAC=0xc0392f,PLATA=0xcdd5de;
  const drag=(o,x={})=>soldadoL({weapon:'sword',h:1.84,...o},{c:DRA,vivos:LAC,solapa:DRA,forro:LAC,pant:0x274a9c,cinto:0x2a2426,cara:cr(1,3,0,1,0,2,0,'barba'),pelo:{estilo:'corto',color:0x2a2020},gorro:bicornioL(R,0xd22c34),...x});
  /* Tomás de Figueroa según su retrato: casaca azul noche, chupa y vueltas rojas, charreteras de plata, pelo empolvado y sin barba */
  const figueroa=(o,x={})=>drag({h:1.9,shield:'Round_Shield',cal:.8,...o},{c:0x232c48,solapa:LAC,pant:0xefe8d8,oro:PLATA,hombreras:1,corbata:0xfaf6ee,ancho:1.14,cara:caraL(T[0],0x4a3524,3,1,0,3,2),pelo:{estilo:'cola',color:0xdcd8d2,cinta:0x2a2426},faja:{c:0x5a6070,c2:PLATA},...x});
  const L={
    'Dragón':drag({}),figueroa:figueroa({}),
    ruiz:drag({weapon:'halberd',h:1.86,cal:.8},{cara:cr(2,1,0,1,2,1,0,'barba'),pelo:{estilo:'corto',color:0x5a3620},ancho:1.16,gorro:bicornioL(R,AM),faja:{c:LAC,c2:AM}}),
    boss_patriotas:figueroa({h:3.1,cal:1}),boss_mapuche:drag({h:3.1,cal:1,shield:'Badge_Shield'},{ancho:1.14,hombreras:1,cara:caraL(T[1],0x3c2a20,3,3,4,3,2,0,'barba'),gorro:bicornioL(R,AM),faja:{c:LAC,c2:AM}}),
    boss_realistas:soldadoL({h:3.1,cal:1,weapon:'halberd'},{c:GRA,vivos:LAC,solapa:LAC,forro:LAC,ancho:1.14,cara:cr(1,3,3,4,0,2,0,'barba'),pelo:{estilo:'corto',color:0x3a2a22},gorro:bicornioL(A,0xf6f2ea),hombreras:1}),
    carrera:HISTORICOS.carrera,rodriguez:HISTORICOS.rodriguez,javiera:HISTORICOS.javiera,
    josefa:damaL({h:1.66,cal:.8},{c:0x7a3f9a,cara:cr(0,1,0,3,4,0,4),pelo:0x7a6a62,edad:'viejo',cinta:0x7a3f9a,mas:[['manton',{c:0x33283a}]]}),
    /* bandidos: ponchos oscuros, pañuelo o bonete, y barba */
    Alborotador:vecinoL({h:1.78,weapon:'stick'},{c:0x7a6a4a,c2:0x4a3c2a,poncho:0xa89468,cara:cr(2,3,2,4,2,2,0,'barba'),pelo:0x33261e,gorro:{gorro:'panuelo',c:0x6a7a3a,c2:0x3a4422},pant:0x4a4038}),
    Salteador:vecinoL({h:1.78,weapon:'stick'},{c:0x4a4650,c2:0x8a2a30,poncho:0x6a6670,cara:cr(1,4,3,4,3,2,3,'chiva'),pelo:0x241e20,gorro:{gorro:'panuelo',c:0x3a363e,c2:0x8a2a30},pant:0x3a343a,bota:1}),
    Cuatrero:vecinoL({h:1.78,weapon:'stick'},{c:0x5e4630,c2:0xc89a5a,chaleco:1,camisa:0xcbb894,cara:cr(2,1,3,1,1,2,0,'barba'),pelo:0x5a3a24,gorro:{gorro:'bonete',c:0x6a4a30,c2:0xb08a5a},faja:0x3a2a20,panuelo:0x9a3a2a}),
    Hondero:vecinoL({h:1.72},{c:0xb58a2e,c2:0x6a4a1c,camisa:0xd8c49a,ancho:.96,edad:'joven',cara:cr(3,2,3,4,1,2,1),pelo:0x2a2020,gorro:{gorro:'panuelo',c:0xc9962e,c2:0x6a4a1c},faja:0x6a4a1c}),
    Contrabandista:vecinoL({h:1.78,weapon:'stick'},{c:0x2a4a5a,c2:0xc8d0d4,camisa:0xb8c4c8,cara:cr(1,2,3,4,3,2,2,'barba'),pelo:0x2a2628,gorro:{gorro:'panuelo',c:0x2a5a70,c2:0x1a3444},faja:0x8a2430,pant:0x34343e,bota:1}),
    jefe:vecinoL({h:2,weapon:'stick',cal:.8},{c:0x6a2028,c2:0x2a2226,poncho:0x3a2e32,ancho:1.2,cara:cr(2,3,3,4,2,2,3,'barba'),pelo:0x241e20,gorro:{gorro:'panuelo',c:0x8a2430,c2:0x2a2226},pant:0x2e2a30,bota:1}),
    weychafe:mapucheL({h:1.86,weapon:'lance',cal:.8},{c:0x2a4a8a,edad:'joven',cara:mp(3,0,4,2,0)}),
    toki:mapucheL({h:1.95,weapon:'lance',cal:.8},{c:0xa82a30,c2:0x2c2830,faja:0x2c2830,ancho:1.16,cara:mp(3,3,4,3,2)}),
    lawentuchefe:mapuchitaL({h:1.66,weapon:'stick',cal:.8},{c:0x3f8a4a,cara:mp(1,0,3,2,1),canasto:1})};
  /* vecinos, por el id que tienen en NPCS */
  const N={
    carretero5:vecinoL({h:1.8},{c:0x6a7a3a,cara:cr(2,1,0,1,2,2,0,'barba'),pelo:0x3a2a20,poncho:0xe8d8a8}),carretero6:vecinoL({h:1.8},{c:0x8a5a3a,cara:cr(1,2,0,1,1,1),pelo:0x5a3a24,poncho:0xf0dcb0}),
    rosario:vecinaL({h:1.68,cal:.8},{c:0xc8582c,c2:0xf4d27a,cara:cr(2,1,1,0,2,1,4),pelo:0x33241c,estilo:'trenzas',cinta:0xf4d27a,panuelo:0x2f6a8a}),
    herrero_t:vecinoL({h:1.84},{c:0x5a4a44,ancho:1.18,delantal:0x6e4a30,cara:cr(2,3,2,1,2,2,0,'barba'),pelo:0x2a2020,chaleco:0}),
    lavandera_t:vecinaL({h:1.62},{c:0x4a86a8,cara:cr(3,2,1,0,1,1),pelo:0x2a2020,delantal:0xf0e8d8}),
    vigia_t:soldadoL({h:1.84,weapon:'halberd'},{c:0x2b4690,vivos:0xcf3036,solapa:0xcf3036,edad:'joven',cara:cr(1,2,0,1,0,1),pelo:{estilo:'corto',color:0x3a2a22},gorro:bicornioL(A,0x4a86ea)}),
    balsero:vecinoL({h:1.8},{c:0x2f5a7a,camisa:0xe0d4b8,cara:cr(3,1,3,1,2,2,0,'barba'),edad:'viejo',pelo:0xb8b0a8,faja:0xb8323e,gorro:{gorro:'panuelo',c:0xb8323e,c2:0xf0dcb0}}),
    armero_t:vecinaL({h:1.72},{c:0x7a3a3a,cara:cr(1,2,2,0,2,1),pelo:0x5a3a24,delantal:0x6e4a30}),
    nino_t:vecinaL({h:1.3},{c:0xe0a030,edad:'nino',cara:cr(2,1,1,0,1,5,4),pelo:0x33241c,estilo:'trenzas',cinta:0xe04a3a}),
    alcalde:senorL({},{c:0x33305a,vivos:0xb8323e,edad:'viejo',ancho:1.14,cara:cr(0,1,0,1,3,1,0,'patillas'),pelo:0xd8d2ca,mas:[['banda',{c:0xb8323e,c2:0xf0c95a}]]}),
    ramon:senorL({},{c:0x9a5530,vivos:0xe8c47a,ancho:1.18,cara:cr(1,1,4,1,2,1,4),pelo:0x5a3a24}),
    tomas:senorL({h:1.76},{c:0x46507e,vivos:0xc8d0e0,ancho:.94,cara:cr(0,2,5,2,3,0,0,'chiva'),pelo:0x8a8078,estilo:'corto'}),
    oidor:fichaL({},{cuerpo:{edad:'viejo',ancho:1.06,mujer:0},cara:cr(0,2,3,3,3,2),pelo:{estilo:'melena',color:0xe8e2d8},ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:0xfaf5ea,c2:0xffffff,manga:'larga',escote:0}],['calzado',{c:NEGL,c2:0x201c22}],['vestido',{c:0x2a2834,borde:0xb8323e,manga:'larga',talle:.95,escote:1.46,vuelo:.7}]]}),
    pedro:senorL({},{c:0x6e2e50,vivos:0xe6b548,edad:'viejo',ancho:1.12,cara:cr(0,3,0,1,3,0,0,'barba'),pelo:0xb8b0a8}),
    nina:vecinaL({h:1.3},{c:0xd8607e,edad:'nino',cara:cr(0,1,1,0,1,5,4),pelo:0x7a4a2c,estilo:'trenzas',cinta:0xd8607e}),
    centinela:drag({}),centinela2:drag({},{cara:cr(2,1,0,1,2,0,0,'barba'),pelo:{estilo:'corto',color:0x5a3620}}),
    artillero:soldadoL({h:1.84},{c:0x2a3f7c,vivos:LAC,solapa:0x2a3f7c,forro:LAC,pant:0x26386e,cara:cr(2,2,0,1,0,1),pelo:{estilo:'corto',color:0x3a2a22},gorro:bicornioL(R,AM),ancho:1.02}),
    capitan:soldadoL({h:1.86},{c:0x24405e,vivos:0xf0ead8,solapa:0x24405e,edad:'viejo',cara:caraL(T[1],0x4a6a7a,3,0,1,3,0),pelo:{estilo:'corto',color:0xc8c2ba},gorro:bicornioL(R,0xf6f2ea),hombreras:1,faja:{c:0xf0ead8,c2:0xe6b548}}),
    maestro:soldadoL({h:1.86,weapon:'sword'},{c:0x565a6a,vivos:0xc8a050,solapa:0x565a6a,edad:'viejo',cara:cr(1,3,0,1,2,2,3,'barba'),pelo:{estilo:'corto',color:0xc0bab2},pant:0x4a4450}),
    aguatero:vecinoL({h:1.76},{c:0x3f86a8,cara:cr(2,1,4,0,2,1),pelo:0x33261e,faja:0xc8953a}),
    vendedora:vecinaL({h:1.64},{c:0xdc8a34,cara:cr(2,1,4,0,2,1),pelo:0x33241e,delantal:0xfaf5ea,gorro:{gorro:'panuelo',c:0xdc8a34,c2:0xb8603a}}),
    lavandera:vecinaL({h:1.64},{c:0x4a7aa8,cara:cr(3,0,0,0,2,1),pelo:0x2a2020,estilo:'trenza',delantal:0xd8e4ec,cinta:0x4a7aa8}),
    fraile:fichaL({h:1.76},{cuerpo:{edad:'viejo',ancho:1.14,mujer:0},cara:cr(0,1,4,2,2,1,4),pelo:{estilo:'calvo',color:0x9a9088},ropa:[['piel',{brazo:1,pierna:0}],['calzado',{c:CUL,c2:0x8c5a38,tipo:'ojota'}],['vestido',{c:0x7a6248,borde:0x5a4632,manga:'larga',talle:.93,escote:1.5,vuelo:.62}],['cordon',{c:0xf0e6d0}]]}),
    arriero:vecinoL({},{c:0xb0482e,c2:0x5a2a1e,poncho:0xe8c890,cara:cr(2,3,0,1,2,1,0,'bigote'),pelo:0x2a2020,gorro:{gorro:'bonete',c:0x8a3626,c2:0xe8c890}}),
    tipografo:vecinoL({},{c:0x34466e,c2:0xc8d0e0,cara:caraL(T[0],0x3f7fc0,2,0,0,3,1,1,'patillas'),pelo:0xb8783a,delantal:0x5a4a3e,estilo:'lado'}),
    pescadora:vecinaL({h:1.64},{manton:0x8a4a38,c:0x2a8a96,cara:cr(3,3,4,0,0,1),pelo:0x2a2020,estilo:'trenza',cinta:0xe0a030,panuelo:0xe0a030}),
    nino_puerto:vecinoL({h:1.3},{c:0xe0a030,edad:'nino',ancho:.96,cara:cr(1,1,1,0,1,5,1),pelo:0x6a4228,estilo:'lado',pant:0x4a6a8a}),
    armero2:vecinaL({h:1.76},{c:0x2f5478,cara:cr(1,3,0,4,0,1),pelo:0x7a3a22,estilo:'cola',delantal:0x7a5436,ancho:1.1,cinta:0x2f5478}),
    armero:vecinoL({h:1.86},{c:0x5a4636,delantal:0x7a5436,chaleco:0,ancho:1.2,cara:cr(2,3,0,1,2,0,0,'barba'),pelo:0x2e2422,camisa:0xd8c8a8}),
    pregonero:vecinoL({h:1.76},{c:0xc88a2e,c2:0x7a2a2a,cara:cr(0,2,1,3,4,5),pelo:0x4a3020,faja:0x7a2a2a,estilo:'lado'}),
    lonko:mapucheL({h:1.87},{c:0x26232c,edad:'viejo',cara:mp(3,0,1,3,2),pelo:0x8a8486,plata:1,man:1.15}),
    machi:mapuchitaL({h:1.68},{c:0x3a4a9a,edad:'viejo',cara:mp(1,0,0,2,0),pelo:0x9a9496}),
    tejedora:mapuchitaL({h:1.64},{c:0xb0343c,cara:mp(2,4,3,0,1)}),
    rayen:mapuchitaL({h:1.3},{c:0x8a4aa8,edad:'nino',cara:mp(1,1,0,1,5,4),plata:0}),
    kuku:mapuchitaL({h:1.58},{c:0x8a3f5e,edad:'viejo',cara:mp(1,4,2,2,1),pelo:0xd8d4d0,ancho:1.12}),
    palife:mapucheL({h:1.8,weapon:'stick'},{c:0xd0902c,edad:'joven',cara:mp(1,0,1,2,5),man:.85}),
    rutrafe:mapucheL({h:1.82},{c:0xb0602c,ancho:1.16,cara:mp(3,0,1,2,0),plata:1,dibujo:'liso'}),
    kimche:mapucheL({h:1.76},{c:0x6a4a9a,edad:'viejo',cara:mp(2,5,2,3,1),pelo:0xd0ccc8}),
    mapuche:mapucheL({h:1.8},{c:0x2f8a68,edad:'joven',cara:mp(2,4,0,2,1)})};
  N.werken2=N.mapuche;const car=(c,b,p)=>vecinoL({},{c,c2:0xe8dcc0,poncho:1,cara:cr(b,b?3:1,0,1,2,1,0,b?'barba':'bigote'),pelo:p,gorro:{gorro:'bonete',c:tono(c,-.3),c2:0xe8dcc0}});
  N.carretero=N.carretero2=car(0x9a7436,1,0x4a3020);N.carretero3=N.carretero4=car(0x5a7a3a,0,0x7a6a5e);
  /* paseantes de Santiago y del lof */
  const S=[vecinaL({},{manton:0x5a4438,c:0xa87a3a,cara:cr(1,0,0,0,0,1),pelo:0x4a3020}),vecinoL({},{c:0x5a7088,cara:cr(0,3,0,0,0,0,0,'bigote'),pelo:0x5a3a24,faja:0x8a2430}),damaL({},{c:0xa83e4a,borde:0xf6e6c8,cara:cr(0,2,1,3,1,4),pelo:0x33241e,cinta:0xa83e4a,mas:[['manton',{c:0x2c2630}]]}),vecinoL({},{c:0x3f6a48,c2:0xe8dcc0,poncho:1,cara:cr(2,1,4,0,2,1),pelo:0x2a2020}),
    senorL({},{c:0x6a5a44,vivos:0xe8dcc0,cara:cr(0,2,0,3,3,0,0,'patillas'),pelo:0x3a2a22}),damaL({},{c:0x3f5a9a,borde:0xf0e6d0,cara:cr(1,1,0,3,0,1),pelo:0x5a3524,cinta:0xf0e6d0}),vecinaL({},{c:0xb8527a,cara:cr(2,1,4,0,2,1),pelo:0x2a2020,estilo:'trenza',delantal:0xfaf5ea}),vecinoL({},{c:0x7a5236,cara:cr(3,3,0,1,2,2),pelo:0x241e20,delantal:0xc8b48a})];
  const W=[mapuchitaL({},{c:0x3f5ab0,cara:mp(1,0,0,1,1)}),mapuchitaL({},{c:0xa82a4a,edad:'viejo',cara:mp(2,0,0,2,0),pelo:0x8a8486}),mapucheL({weapon:'stick'},{c:0xb0343c,edad:'joven',cara:mp(4,0,1,2,1),man:.85}),mapucheL({weapon:'stick'},{c:0x3a6a9a,edad:'joven',cara:mp(1,4,0,2,5),man:.85}),mapucheL({},{c:0x4a3a3a,c2:0xe0a030,cara:mp(3,0,1,2,0)}),mapuchitaL({},{c:0x6a4a8a,cara:mp(1,1,0,0,1),plata:0})];
  for(const l of [...S,...W])l.h=(l.liso.cuerpo.mujer?1.62:1.74)+(l.liso.cara.r%3)*.03;
  return{L,N,S,W};})();
/* Todos los vecinos, soldados, rivales y mitos pasan al estilo liso. Se llama una vez, al cargar el juego. */
function usarLisos(){const LISOS=lisos();const poner=(o,n)=>{for(const k in o)delete o[k];Object.assign(o,n);};
  for(const k in LISOS.L)poner(LOOK[k]??(LOOK[k]={}),LISOS.L[k]);for(const n of NPCS){const k=LISOS.N[n.id]||LISOS.N[n.id.replace(/_t$/,"")];if(k)n.look=k;}
  WALK_LOOKS.splice(0,WALK_LOOKS.length,...LISOS.S);WALKERS.filter(p=>p[2]).forEach((p,i)=>{p[2]=LISOS.W[i%LISOS.W.length];});
  for(const k in MITOS)LOOK['mito_'+k]=MITOS[k];}
