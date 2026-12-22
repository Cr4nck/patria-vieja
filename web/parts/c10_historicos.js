
/* =========================================================
   PERSONAJES HISTÓRICOS EN ESTILO LISO (constructor en c7_liso.js, guía en docs/PERSONAJES.md)
   La ropa y los rasgos siguen los dibujos aprobados por Josi. En prueba: solo aparecen con ?personajes en el link.
   ========================================================= */
/* Rizos: mechones que salen de la cabeza y se enroscan, más ordenados que 'rulos' */
PELOS_LISOS.rizos=(P,o)=>{const pt=baseLisa(P,o.mujer?LINEA_M:LINEA_H,(a,v)=>.014+.03*Math.sin(Math.min(1,v*1.3)*1.57),o.bajo);if(o.bajo)return;
  /* cada rizo es un caracol de una vuelta y media, apoyado en la cabeza y con el centro levantado */
  const rizo=(a,f,s,R,g0,t)=>{const c=pt(a,f,.03),n=c.clone().sub(vec3(0,CAB.cy-.02,-.01)).normalize(),x=vec3().crossVectors(vec3(0,1,0),n).normalize(),y=vec3().crossVectors(n,x),q=[];if(x.lengthSq()<.5){x.set(1,0,0);y.crossVectors(n,x).normalize();}
    for(let k=0;k<=7;k++){const u=k/7,g=g0+s*u*8.6,r=R*(1.05-.85*u);q.push(c.clone().addScaledVector(x,Math.cos(g)*r).addScaledVector(y,Math.sin(g)*r).addScaledVector(n,.012+.05*u));}mecha(P,q,R*.62,.95,t,0);};
  for(let j=0;j<5;j++){const N=[13,12,10,7,3][j],f=[.1,.29,.48,.68,.9][j];for(let i=0;i<N;i++){const a=(i+(j%2)*.5)/N*6.2832-Math.PI;rizo(a,f+.035*Math.sin(i*2.7+j),(i+j)%2?1:-1,.05+.007*Math.sin(i*5+j*3),i*1.9+j,.88+.07*((i+j)%3));}}};

/* Uniforme de general: casaca con solapa ribeteada en oro, cuello alto bordado, charreteras macizas y faldones */
PRENDAS.uniforme=(K,{c,vivos,solapa=c,oro=0xe6b548,hombreras=1})=>{const {pon}=K,sol=v=>.3+.42*v,co=new THREE.Color();
  pon(K.manto(.016,()=>0,()=>6.2832,.82,1.5,36,16),c,PESO.torso);
  pon(K.manto(.022,v=>-sol(v)-.07,v=>sol(v)+.07,.92,1.425,14),oro,PESO.torso);pon(K.manto(.028,v=>-sol(v),sol,.93,1.412,14),solapa,PESO.torso);
  pon(K.manto(.031,()=>-.025,()=>.025,.93,1.412,2),oro,PESO.torso);
  for(const s of [-1,1])for(let i=0;i<5;i++){const y=.975+i*.095,g=sol((y-.92)/.5)-.11,[a]=K.en(y,.028);K.boton(s*Math.sin(g)*a,y,.028,oro,.0145);}
  const cue=(e,y0,y1,k=0)=>supL(30,6,(u,v,o)=>{const g=.2+k+u*(6.2832-.4-2*k),y=y0+(y1-y0)*v,r=.128+e+.012*v;o.set(Math.sin(g)*r*1.08,y+.012*Math.cos(g)*-1,-.018+Math.cos(g)*r);});
  pon(cue(0,1.455,1.585),vivos,PESO.pecho);pon(cue(.004,1.572,1.594),oro,PESO.pecho);for(const s of [-1,1])pon(supL(3,6,(u,v,o)=>{const g=s*(.2+(s>0?u:1-u)*.1),r=.133+.012*v;o.set(Math.sin(g)*r*1.08,1.455+.13*v-.012,-.018+Math.cos(g)*r);}),oro,PESO.pecho);
  for(const s of [-1,1])pon(supL(16,12,(u,v,o)=>{const t=1-v,g=s*(1.0+2.1*u),y=.875-.42*t,[w,d,z]=K.en(.875,.024);o.set(Math.sin(g)*(w+.105*Math.sqrt(t)),y,z+Math.cos(g)*(d+.115*Math.sqrt(t))-.03*t);}),(p,i)=>co.set(altoQ(p,i)<.482?oro:altoQ(p,i)<.525?vivos:c),PESO.falda);
  for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z],L={lado:vec3(0,0,1),nv:8};pon(K.manga(s,.008,1),c,PESO.brazo(n));
    pon(K.tubo([{p:X(.497,1.005,-.048),r:[.07,.07]},{p:X(.5,1,-.047),r:[.087,.087]},{p:X(.56,.88,-.02),r:[.08,.081]},{p:X(.566,.868,-.018),r:[.05,.052]}],L),vivos,PESO.brazo(n));
    pon(K.tubo([{p:X(.494,1.012,-.049),r:[.07,.07]},{p:X(.496,1.007,-.048),r:[.091,.091]},{p:X(.503,.992,-.046),r:[.091,.091]},{p:X(.505,.988,-.045),r:[.07,.07]}],L),oro,PESO.brazo(n));
    if(!hombreras)continue;
    /* charretera: placa abombada con flecos parejos */
    const e=.105,cx=s*.272,g=new THREE.Matrix4().makeRotationZ(-s*.36);pon(new THREE.SphereGeometry(e,20,8,0,6.2832,0,1.5708).scale(1.05,.42,1).applyMatrix4(g).translate(cx,1.478,-.03),oro,PESO.brazo(n));
    pon(new THREE.BoxGeometry(.13,.02,.07).applyMatrix4(new THREE.Matrix4().makeRotationZ(-s*.3)).translate(s*.18,1.512,-.022),oro,PESO.brazo(n));
    for(let i=0;i<18;i++){const a=(i/17-.5)*3.7,x=Math.cos(a)*e*1.03;pon(new THREE.CylinderGeometry(.0135,.011,.062,6).translate(cx+s*x*.94,1.462-x*.36,-.03+Math.sin(a)*e*.98),i%2?0xf4cf6a:oro,PESO.brazo(n));}}};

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
    else{pon(K.tubo([{p:X(.15,1.415,-.02),r:[.05,.05]},{p:X(.21,1.425,-.026),r:[.1,.104]},{p:X(.29,1.39,-.036),r:[.112,.114]},{p:X(.345,1.3,-.048),r:[.086,.088]},{p:X(.352,1.285,-.05),r:[.06,.06]}],L),c,PESO.brazo(n));pon(K.tubo([{p:X(.338,1.315,-.046),r:[.07,.07]},{p:X(.342,1.305,-.047),r:[.087,.09]},{p:X(.354,1.28,-.05),r:[.085,.087]},{p:X(.356,1.275,-.05),r:[.06,.06]}],L),borde,PESO.brazo(n));}}};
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

/* ---------- Fichas ---------- */
const OROL=0xe6b548,BL_L=0xf3ead6,CUL=0x5a3626,NEGL=0x2e2a30;
const caraL=(piel,ojos,r,j,q,n,m,d=0,barba)=>({piel,ojos,r,j,q,n,m,d,...(barba?{barba}:{})});
const fichaL=(o,L)=>({model:'Vecino',noCape:true,cal:.42,h:1.82,...o,liso:L});
/* soldado: casaca de solapa ribeteada, pantalón claro y botas */
const soldadoL=(o,{c,vivos,solapa=vivos,pant=0xefe8d8,ancho=1.08,edad='adulto',cara,pelo,gorro,faja,hombreras=0,mas=[]})=>fichaL(o,{cuerpo:{edad,ancho,mujer:0},cara,pelo,gorro,ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:BL_L,c2:NEGL,manga:'larga',escote:0}],['pantalon',{c:pant,c2:pant,largo:'metido'}],['pretina',{c:pant}],['calzado',{c:NEGL,c2:0x201c22,tipo:'bota'}],['uniforme',{c,vivos,solapa,hombreras}],...(faja?[['fajin',faja]]:[['correaje',{}],['cinturon',{c:0xf6f2ea,e:.036}]]),...mas]});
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
const vecinaL=(o,{c,c2=0xf0c95a,edad='adulto',ancho=1,cara,pelo,estilo='mono',gorro,delantal,falda,cinta,panuelo})=>fichaL(o,{cuerpo:{edad,ancho,mujer:1},cara,pelo:{estilo,color:pelo,cinta},gorro,ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:BL_L,c2:0xfffaf0}],['falda',{c:falda||c,c2:tono(falda||c,-.35),franja:c2}],['calzado',{c:CUL,c2:0x8c5a38}],['corpino',{c:tono(c,-.35),borde:c2}],...(delantal?[['delantal',{c:delantal,c2:tono(delantal,-.25)}]]:[]),...(panuelo?[['panuelo',{c:panuelo,c2}]]:[])]});
const damaL=(o,{c,borde=OROL,cara,pelo,estilo='recogido',edad='adulto',cinta,mas=[]})=>fichaL(o,{cuerpo:{edad,ancho:1,mujer:1},cara,pelo:{estilo,color:pelo,cinta},aros:OROL,ropa:[['piel',{brazo:2,pierna:0}],['vestido',{c,borde}],['calzado',{c:0xe8d8b8,c2:0xc8b088}],...mas]});

const HISTORICOS={
  ohiggins:{model:'Vecino',cal:.8,h:1.9,noCape:true,weapon:'sword',liso:{
    cuerpo:{edad:'adulto',ancho:1.08,mujer:0},
    cara:{piel:0xf2c3a2,ojos:0x3f7fc0,r:3,j:0,q:1,n:0,m:1,d:4,barba:'patillas'},
    pelo:{estilo:'rizos',color:0x8f3d24},
    ropa:[
      ['piel',{brazo:1,pierna:0}],
      ['camisa',{c:0xf3ead6,c2:0x2c2a34,manga:'larga',escote:0}],
      ['pantalon',{c:0xf2eee2,c2:0xdcd4c2,largo:'metido'}],
      ['calzado',{c:0x2e2a30,c2:0x201c22,tipo:'bota'}],
      ['uniforme',{c:0x27468f,vivos:0xcf3036}],
      ['fajin',{c:0xcf3036,c2:0xe6b548}]]}},
  carrera:fichaL({h:1.85,weapon:'sword',cal:.7},{cuerpo:{edad:'adulto',ancho:1.04,mujer:0},cara:caraL(0xf0c09c,0x5a3820,2,0,4,3,1,0,'patillas'),pelo:{estilo:'lado',color:0x2a2426},
    ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:BL_L,c2:0xfaf5ea,manga:'larga',escote:0}],['pantalon',{c:0xf4efe2,c2:0xf4efe2,largo:'metido'}],['calzado',{c:NEGL,c2:0x201c22,tipo:'bota'}],['dorman',{c:0x23704a}],['banda',{c:0x7ab4ea,c2:0x7ab4ea}]]}),
  rodriguez:fichaL({h:1.8,weapon:'staff_baston',shield:'pergamino',cal:.8},{cuerpo:{edad:'adulto',ancho:1.02,mujer:0},cara:caraL(0xe6ae84,0x4a2a16,2,0,1,3,1,0,'patillas'),pelo:{estilo:'ondas',color:0x3f2c24},
    ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:0xfaf5ea,c2:0xffffff,manga:'larga',escote:0}],['pantalon',{c:0x39405a,c2:0x39405a,largo:'largo'}],['calzado',{c:NEGL,c2:0x201c22}],['chaleco_cerrado',{c:0x86264a,boton:0xc85a78}],['corbatin',{c:0xfbf8f0}],['frac',{c:0x2c3a60}],['escarapela',{}]]}),
  venancio:mapucheL({h:1.86,cal:.8},{c:0x2c2830,c2:0xb3262f,pant:0x38323a,edad:'viejo',cara:caraL(0xc08058,0x3c2214,3,3,4,3,2),pelo:0x6a6468,man:1.18}),
  javiera:damaL({h:1.68,cal:.8},{c:0x2a7a50,cara:caraL(0xf2c4a0,0x5a3418,2,1,3,1,4),pelo:0x4a2c20,cinta:0x2a7a50})
};

/* =========================================================
   MITOS. El Cherufe usa los huesos de una persona, cubiertos de roca. Los otros tres no son personas: una sola malla
   que se mueve punto a punto. mito.tick mira la animación en curso del Char (caminar, atacar, rendirse) y la imita.
   ========================================================= */
const azarM=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const rocaM=(x,y,z,a,b,c,k)=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),q=.8+.34*azarM(Math.round(X*50)+Math.round(Y*50)*3.1+Math.round(Z*50)*7.7+k*13);p.setXYZ(i,X*q,Y*q,Z*q);}g.rotateY(k*1.7).rotateX(k);g.scale(a,b,c).translate(x,y,z);g.computeVertexNormals();return g;};
const PIEDRA_M=[0x3a343c,0x453d45,0x2f2a32,0x51474c];
PRENDAS.lava=K=>{const {pon}=K,c=(p,i)=>new THREE.Color(azarM(i/18|0)>.5?0xff7a14:0xffb030);pon(new THREE.SphereGeometry(1,20,14).scale(.36,.33,.29).translate(0,1.27,-.03),c,PESO.torso);pon(new THREE.SphereGeometry(1,16,12).scale(.26,.2,.22).translate(0,.92,-.02),c,PESO.torso);for(const [n,s] of K.lados){const X=(x,y,z)=>[s*x,y,z];
    pon(K.tubo([{p:X(.22,1.4,-.02),r:[.15,.15]},{p:X(.35,1.29,-.05),r:[.15,.15]},{p:X(.445,1.105,-.06),r:[.1,.1]},{p:X(.53,.94,-.035),r:[.105,.105]},{p:X(.6,.76,.01),r:[.11,.11]}],{lado:vec3(0,0,1)}),c,PESO.brazo(n));
    pon(K.tubo([{p:X(.1,.82,-.04),r:[.15,.16]},{p:X(.17,.57,-.028),r:[.125,.125]},{p:X(.2,.44,0),r:[.1,.1]},{p:X(.26,.14,.07),r:[.12,.12]}]),c,PESO.pierna(n));}};
PRENDAS.roca=K=>{const {pon}=K;let k=1;const R=(x,y,z,a,b,c,w)=>{pon(rocaM(x,y,z,a,b,c,++k),PIEDRA_M[k%4],w);},T=PESO.torso;
  /* placas grandes con grietas entre medio: pecho, espalda, vientre */
  for(const s of [-1,1]){R(s*.17,1.36,.17,.165,.15,.12,T);R(s*.13,1.12,.2,.12,.1,.1,T);R(s*.31,1.17,.08,.1,.14,.13,T);R(s*.18,1.42,-.2,.18,.17,.15,T);R(s*.17,1.13,-.23,.16,.13,.1,T);R(s*.31,1.14,-.12,.1,.13,.12,T);R(s*.11,.91,.17,.105,.085,.09,T);R(s*.24,.92,.02,.09,.11,.13,T);R(s*.12,.9,-.19,.12,.1,.09,T);}
  R(0,1.24,.24,.06,.07,.07,T);R(0,1.52,-.14,.17,.1,.14,T);for(const [x,y,z,h] of [[-.2,1.62,-.24,.26],[.21,1.62,-.24,.26],[0,1.68,-.27,.34],[-.12,1.38,-.36,.22],[.13,1.36,-.36,.22]])pon(new THREE.ConeGeometry(.085,h,5).rotateX(-.65).rotateZ(-x*1.2).translate(x,y,z),0x2f2a32,T);
  for(const [n,s] of K.lados){const b=PESO.brazo(n),p=PESO.pierna(n),m=PESO.mano(n),t=PESO.pie(n);R(s*.33,1.5,-.03,.21,.16,.22,b);
    for(const [x,y,z,r] of [[.36,1.27,.08,.1],[.4,1.25,-.17,.11],[.49,1.24,-.05,.1],[.37,1.12,-.05,.085],[.56,.98,-.03,.12],[.47,1.0,.08,.115],[.48,.98,-.15,.115],[.42,.93,-.03,.09]])R(s*x,y,z,r,r*1.12,r,b);
    R(s*.63,.71,.02,.17,.16,.17,m);R(s*.67,.63,.15,.085,.09,.08,m);R(s*.57,.62,.14,.08,.09,.08,m);R(s*.75,.68,.06,.07,.09,.09,m);
    for(const [x,y,z,r] of [[.13,.72,.1,.115],[.24,.68,-.03,.11],[.14,.68,-.18,.115],[.05,.62,-.04,.08],[.21,.49,.09,.1],[.26,.33,.13,.115],[.33,.28,.02,.105],[.22,.28,-.07,.11],[.17,.3,.05,.085]])R(s*x,y,z,r,r*1.15,r,p);
    R(s*.28,.08,.07,.16,.09,.15,t);R(s*.37,.06,.22,.085,.065,.09,t);R(s*.27,.06,.25,.085,.06,.09,t);}};
const LAVA_MAT=new THREE.MeshBasicMaterial({vertexColors:true});
function cabezaCherufe(hb){const P=[],Q=[];let k=40;const R=(x,y,z,a,b,c)=>P.push(rp_pinta(rocaM(x,y,z,a,b,c,++k),PIEDRA_M[k%4]));Q.push(rp_pinta(bolaL(0,.21,0,.21,.2,.19),0xff9a22));
  R(0,.42,-.03,.24,.13,.22);R(-.2,.27,-.05,.09,.17,.16);R(.2,.27,-.05,.09,.17,.16);R(0,.27,-.19,.22,.2,.1);R(-.1,.345,.17,.125,.05,.08);R(.1,.345,.17,.125,.05,.08);R(0,.225,.21,.05,.075,.05);R(-.13,.175,.17,.085,.055,.075);R(.13,.175,.17,.085,.055,.075);R(0,.03,.12,.2,.07,.14);
  for(const [x,y,z,h] of [[-.17,.52,-.03,.2],[.17,.52,-.03,.2],[0,.56,-.05,.24],[-.07,.52,-.16,.16],[.08,.51,-.16,.15]])P.push(rp_pinta(new THREE.ConeGeometry(.062,h,5).rotateZ(-x*2.4).translate(x,y,z),0x2f2a32));
  for(const s of [-1,1]){Q.push(rp_pinta(bolaL(s*.092,.262,.205,.05,.026,.025),0xfff6b8));for(const x of [.035,.1])P.push(rp_pinta(new THREE.ConeGeometry(.022,.06,4).translate(s*x,.115,.2-x*.2),0x6a5c62));}
  for(const [q,m] of [[P,LISO_MAT],[Q,LAVA_MAT]]){const o=new THREE.Mesh(geoLiso('cheru'+(m===LISO_MAT),()=>rp_junta(q)),m);o.castShadow=true;hb.add(o);}}

/* Cada bicho: construir() da las piezas; mover(o,x,y,z,e) deja en o el punto movido. e: t tiempo, p paso, a ataque, c caído (0 a 1) */
const PZ=(P,g,c)=>P.push(rp_pinta(g,c));
const curvaKai=s=>{/* s de 0 (cola) a 1 (cabeza): dos vueltas en el suelo y luego se levanta */
  if(s<.55){const q=s/.55,a=q*11.4,R=.95-.36*q;return[Math.sin(a)*R,.17+.3*q*q+.06*Math.sin(q*3),-.15+Math.cos(a)*R];}
  const q=(s-.55)/.45,a=11.4,x0=Math.sin(a)*.59,z0=-.15+Math.cos(a)*.59,k=q*q*(3-2*q);return[x0*(1-k)+.0*q,.5+1.95*q,z0*(1-k)-.35*Math.sin(q*3.14)+.25*k*q];};
const BICHOS={
  caicai:{construir(P){const C=new THREE.CatmullRomCurve3(Array.from({length:34},(_,i)=>vec3(...curvaKai(i/33)))),co=new THREE.Color(),R=s=>s<.12?.03+.13*s/.12:.16+.11*Math.sin(Math.min(1,(s-.12)/.5)*1.57)-.07*paso(.72,1,s),t=vec3(),c=vec3(),l=vec3(),n=vec3(),NU=16,NV=96;
      const marco=s=>{C.getPoint(s,c);C.getTangent(s,t);l.crossVectors(vec3(0,1,0),t);if(l.lengthSq()<.02)l.set(1,0,0);l.normalize();if(s>.62)l.lerp(vec3(1,0,0),paso(.62,.78,s)).normalize();n.crossVectors(t,l).normalize();};
      PZ(P,sup(NU,NV,(u,v,o)=>{marco(1-v);const a=u*6.2832,r=R(1-v);o.copy(c).addScaledVector(l,Math.sin(a)*r).addScaledVector(n,Math.cos(a)*r);}),(p,i)=>{const q=i/6|0,x=q%NU,y=q/NU|0,vi=x>=6&&x<=9;return co.set(vi?(y%3?0xd8f0dc:0xb0dcc8):(x+y)%4===0?0x2fa8a0:y%6<3?0x1f7f8a:0x238f94);});
      /* aletas del lomo, como olas */
      for(let i=0;i<30;i++){const s=.1+i*.029;marco(s);const r=R(s),h=(.13+.09*Math.sin(s*3.1))*(1+.25*(i%2)),b=c.clone().addScaledVector(n,r*.9),g=new THREE.BufferGeometry(),A=b.clone().addScaledVector(t,-.07),B=b.clone().addScaledVector(t,.07),T=b.clone().addScaledVector(n,h).addScaledVector(t,-.1),w=l.clone().multiplyScalar(.022),v=[];const tri=(...q)=>q.forEach(z=>v.push(z.x,z.y,z.z));tri(A.clone().add(w),B.clone().add(w),T);tri(B.clone().sub(w),A.clone().sub(w),T);tri(B.clone().add(w),B.clone().sub(w),T);tri(A.clone().sub(w),A.clone().add(w),T);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();PZ(P,g,i%2?0x7fe0e0:0x4ac4d0);}
      const H0=C.getPoint(1),q=(x,y,z,a,b,d)=>bolaL(H0.x+x,H0.y+y,H0.z+z,a,b,d);
      PZ(P,q(0,.08,.1,.25,.2,.3),0x238f94);PZ(P,q(0,.07,.36,.18,.115,.24),0x2fa8a0);PZ(P,q(0,-.055,.3,.16,.06,.24),0xd8f0dc);PZ(P,q(0,0,.33,.165,.03,.235),0x8a2a4a);
      for(const s of [-1,1]){PZ(P,q(s*.17,.17,.24,.062,.066,.05),0xf4ffff);PZ(P,q(s*.182,.172,.268,.042,.05,.034),0x3ad0ff);PZ(P,q(s*.186,.174,.293,.014,.038,.014),0x0c2030);PZ(P,q(s*.16,.235,.24,.08,.022,.07).rotateZ(0),0x1a6a78);PZ(P,q(s*.055,.155,.55,.018,.014,.014),0x14505c);
        for(let i=0;i<2;i++)PZ(P,new THREE.ConeGeometry(.018,.085,6).rotateX(3.1416).translate(H0.x+s*(.07+i*.05),H0.y-.015,H0.z+.52-i*.12),0xfffaf0);
        for(let i=0;i<4;i++)PZ(P,sup(3,6,(u,v,o)=>{const e=(u-.5)*.13*(1-v*.92);o.set(H0.x+s*(.2+.3*v),H0.y+.2-.13*i+e+(.26-.13*i)*v,H0.z+.06-.22*v-.05*Math.sin(v*3)*(i%2));}),i%2?0x4ac4d0:0x7fe0e0);}
      for(let i=0;i<5;i++)PZ(P,sup(3,6,(u,v,o)=>o.set(H0.x+(i-2)*.055+(i-2)*.1*v,H0.y+.24+.28*v*(1-.12*Math.abs(i-2)),H0.z+.12-.06*i%2-.3*v*v+(u-.5)*.13*(1-v))),i%2?0x4ac4d0:0x7fe0e0);},
    mover(o,x,y,z,e){const s=Math.max(0,(y-.42)/2.2),k=s*s;o[0]=x+Math.sin(e.t*1.5-s*2.6)*.24*k*(1-e.a)+Math.sin(e.t*2+z*3)*.012;o[1]=y-e.c*1.75*k-e.a*.55*k+Math.sin(e.t*1.5)*.03*s;o[2]=z+Math.cos(e.t*1.1-s*2)*.07*k+e.a*1.15*k+e.c*1.1*k+(e.p?Math.sin(e.t*5-s*4)*.06*k:0);}},
  cuero:{construir(P){const co=new THREE.Color(),borde=a=>{/* cuero estirado: cuello arriba, cuatro patas y cola */const g=(c,w,h)=>{let d=Math.atan2(Math.sin(a-c),Math.cos(a-c));return h*Math.exp(-d*d/w);};return .78+.05*Math.cos(2*a)+g(0,.035,.24)+g(.8,.022,.5)+g(-.8,.022,.5)+g(2.35,.022,.5)+g(-2.35,.022,.5)+g(3.1416,.006,.22);};
      const pt=(a,r,z,o)=>o.set(Math.sin(a)*borde(a)*r*.98,1.22+Math.cos(a)*borde(a)*r*1.1,z+.1*r*r),mancha=(x,y)=>Math.sin(x*4.1+1.3)*Math.cos(y*3.7-.6)+.6*Math.sin(x*7.3+y*5.1)+.25*Math.sin(x*13-y*11)>.42;
      for(const c of [1,-1])PZ(P,sup(72,14,(u,v,o)=>pt(c*u*6.2832,v,c*.035*Math.sqrt(1-v*v*.98),o)),(p,i)=>{const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,r=Math.hypot(x,y-1.22)/borde(Math.atan2(x,y-1.22));return co.set(c<0?(r>.9?0xb88a68:0xd8b090):r>.93?0x4a2a1c:mancha(x,y)?0xf6ead2:0x7a4628);});
      const q=vec3(),N=22;for(let i=0;i<N;i++){const a=(i+.5)/N*6.2832;pt(a,1,0,q);const d=vec3(Math.sin(a),Math.cos(a)*1.1,0).normalize(),an=-Math.atan2(d.x,d.y);
        PZ(P,new THREE.ConeGeometry(.04,.2,7).translate(0,.1,0).rotateX(.5).rotateZ(an).translate(q.x-d.x*.02,q.y-d.y*.02,q.z),0xf4ecd8);
        const b=(i+1)/N*6.2832;pt(b,.86,0,q);PZ(P,bolaL(q.x,q.y,q.z+.035,.058,.058,.035),0xfff6d8);PZ(P,bolaL(q.x,q.y,q.z+.058,.032,.036,.022),0xf0a020);PZ(P,bolaL(q.x,q.y,q.z+.076,.012,.028,.01),0x1a100c);}},
    mover(o,x,y,z,e){const Y=y-1.22,r=Math.hypot(x,Y),w=Math.sin(e.t*2.4-r*3.2+x)*.075*r+Math.sin(e.t*1.7+Y*2.5)*.05,g=e.a*1.25,X=g>.01?Math.sin(x*g)/g:x,zz=g>.01?(1-Math.cos(x*g))/g:0;let yy=1.22+Y*(1-.12*e.a),z2=z+w+zz+e.a*.35*(1+.5*Y);if(e.c>0){const t=e.c*1.35;z2+=(yy-.1)*Math.sin(t)*1;yy=.1+(yy-.1)*Math.cos(t);}o[0]=X;o[1]=yy+.1+.05*Math.sin(e.t*1.8)*(1-e.c);o[2]=z2+(e.p?.18*(Y+.9)*.5:0);}},
  calchona:{construir(P){const co=new THREE.Color(),LA=[0x2c2836,0x37323f,0x221f2b,0x423b4e];let k=0;const lana=(x,y,z,r)=>PZ(P,bolaL(x,y,z,r,r*.92,r),LA[k++%4]);
      PZ(P,bolaL(0,1.05,-.1,.46,.44,.72),0x262230);
      for(let j=0;j<7;j++){const z=-.72+j*.21,R=.47*Math.sqrt(Math.max(.2,1-((z+.1)/.86)**2));for(let i=0;i<10;i++){const a=(i+(j%2)*.5)/10*6.2832;lana(Math.sin(a)*R,1.07+Math.cos(a)*R*.95,z,.15+.03*azarM(i+j*10));}}
      /* mechones largos y enredados que cuelgan */
      for(let i=0;i<26;i++){const s=i%2?1:-1,z=-.72+(i>>1)*.105,l=.34+.16*azarM(i),x=s*(.4-.09*Math.abs(z+.1));PZ(P,sup(6,5,(u,v,o)=>{const t=1-v,a=u*6.2832,r=.055*Math.pow(1-t*.96,.7);o.set(x+Math.sin(a)*r+s*.03*Math.sin(t*3),.95-l*t,z+Math.cos(a)*r+.045*Math.sin(t*5+i));}),LA[i%4]);}
      for(const [x,z] of [[-.23,.36],[.23,.36],[-.23,-.56],[.23,-.56]]){PZ(P,new THREE.CylinderGeometry(.075,.055,.72,9).translate(x,.42,z),0x1c1924);PZ(P,new THREE.CylinderGeometry(.06,.078,.1,9).translate(x,.05,z),0x6a6070);}
      /* cabeza: cara larga, orejas caídas, copete y ojos tristes */
      PZ(P,bolaL(0,1.25,.58,.23,.25,.24),LA[1]);PZ(P,bolaL(0,1.4,.8,.165,.175,.2),0x1c1924);PZ(P,bolaL(0,1.27,.97,.105,.11,.17),0x2a2532);PZ(P,bolaL(0,1.3,1.115,.055,.036,.03),0x8a6a80);
      for(const s of [-1,1]){PZ(P,bolaL(0,0,0,.15,.05,.075).rotateZ(-s*.55).translate(s*.26,1.41,.74),0x2c2836);PZ(P,bolaL(s*.112,1.42,.932,.058,.054,.036),0xf0e4ff);PZ(P,bolaL(s*.116,1.416,.955,.038,.042,.024),0x9a6aff);PZ(P,bolaL(s*.118,1.414,.973,.016,.022,.01),0x140c20);PZ(P,bolaL(0,0,0,.075,.02,.04).rotateZ(-s*.42).translate(s*.115,1.482,.94),0x2c2836);PZ(P,bolaL(s*.035,1.25,1.125,.012,.012,.01),0x100c14);}
      for(let i=0;i<9;i++)lana(Math.sin(i*2.4)*.12,1.56+.05*azarM(i),.7+Math.cos(i*2.4)*.11,.09);for(let i=0;i<8;i++){const a=i/8*6.2832;lana(Math.sin(a)*.24,1.22+Math.cos(a)*.24,.46,.13);}lana(0,1.1,-.9,.13);lana(0,1,-.98,.1);},
    mover(o,x,y,z,e){let X=x,Y=y,Z=z;if(y<.62){const f=paso(.66,.5,y),s=(x>0?1:-1)*(z>0?1:-1),g=e.p*Math.sin(e.t*9)*s*.5*f;Z+=(.72-y)*Math.sin(g);Y+=(.72-y)*(1-Math.cos(g));}
      const h=paso(.42,.66,z)*paso(.8,1.05,y);Y+=h*(.03*Math.sin(e.t*1.6)-.2*e.a)+.02*Math.sin(e.t*2+z*2)*paso(.6,.9,y)+e.p*.04*Math.abs(Math.sin(e.t*9));Z+=h*.3*e.a+.22*e.a*paso(.5,.9,y);if(e.c>0){Y=Math.max(.04,Y-e.c*.62*paso(.0,.9,y)-e.c*.2*h);if(y<.62){Z+=e.c*.25*(.62-y)*(z>0?1:-1);X+=e.c*.3*(.62-y)*Math.sign(x);}}o[0]=X;o[1]=Y;o[2]=Z;}}};
function armarMito(root,def,ch){let sk;root.traverse(o=>{if(o.isSkinnedMesh){sk??=o;o.visible=false;}});ch.mito={tick(){}};
  if(def.mito==='cherufe'){const D=r=>({cuerpo:{edad:'adulto',ancho:1.16},ropa:[[r,{}]],cara:{piel:0}}),pa=sk.parent;cuerpoLiso(root,D('lava'));const lava=pa.children[pa.children.length-1];lava.material=LAVA_MAT;cuerpoLiso(root,D('roca'));lava.visible=true;cabezaCherufe(root.getObjectByName('head'));return;}
  const B=BICHOS[def.mito],base=geoLiso('mito'+def.mito,()=>{const P=[],c0=CAL;CAL=.45;try{B.construir(P);}finally{CAL=c0;}const g=rp_junta(P),a=g.attributes.position.array,M=new Map(),pu=[],de=new Uint16Array(a.length/3);/* puntos sin repetir: se mueve cada uno una sola vez */for(let i=0;i<de.length;i++){const k=[a[i*3],a[i*3+1],a[i*3+2]].map(v=>Math.round(v*2e3)).join();let n=M.get(k);if(n===undefined){M.set(k,n=pu.length/3);pu.push(a[i*3],a[i*3+1],a[i*3+2]);}de[i]=n;}g.userData={pu:new Float32Array(pu),de};return g;}),g=base.clone(),{pu:b,de}=base.userData,q=new Float32Array(b.length),p=g.attributes.position,m=new THREE.Mesh(g,LISO_MAT),e={t:rnd()*9,p:0,a:0,c:0},o=[0,0,0];
  p.setUsage(THREE.DynamicDrawUsage);m.castShadow=true;m.frustumCulled=false;m.name='mito';root.add(m);let ult='',ta=9;
  ch.mito={e,tick(dt){const n=ch.curName||'',va=(k,v,r)=>{e[k]+=(v-e[k])*Math.min(1,dt*r);};e.t+=dt;if(n!==ult){ult=n;if(/Attack|Throw|Spell/.test(n))ta=0;}else if(ch.lock<=0&&ta>1)ta=9;
    ta+=dt;va('p',/Walk|Run/.test(n)?1:0,8);va('a',ta<.45?1:0,ta<.45?11:6);va('c',/Sit|Death|Lie/.test(n)?1:0,4);
    const a=p.array;for(let i=0;i<b.length;i+=3){B.mover(o,b[i],b[i+1],b[i+2],e);q[i]=o[0];q[i+1]=o[1];q[i+2]=o[2];}for(let i=0,j=0;i<de.length;i++){const k=de[i]*3;a[j++]=q[k];a[j++]=q[k+1];a[j++]=q[k+2];}p.needsUpdate=true;}};ch.mito.tick(0);}
/* h: alto parecido al que tenían en el juego, porque tintBoss no los agranda */
const MITOS={Alborotador:{model:'Vecino',mito:'calchona',noCape:true,h:2.9},Cuatrero:{model:'Vecino',mito:'cuero',noCape:true,h:2.7},Hondero:{model:'Vecino',mito:'caicai',noCape:true,h:2.7},'Dragón':{model:'Vecino',mito:'cherufe',noCape:true,h:3.6}};

/* ---------- Todos los demás: rivales, compañeros y vecinos ---------- */
/* se arma al usarla, porque ESC se define más adelante */
let LISOS_;const lisos=()=>LISOS_??=(()=>{const R=ESC.realistas,A=ESC.patriotas,ROJ=0xc22f3a,AZ=0x2b4690,AM=0xf0c04a,T=[0xf0c09c,0xe4ae84,0xd69a6c,0xc48458],MO=0xcf9264,cr=(p,...a)=>caraL(T[p],0x4a2a16,...a),mp=(...a)=>caraL(MO,0x3c2214,...a);
  const drag=(o,x={})=>soldadoL({weapon:'sword',h:1.84,...o},{c:ROJ,vivos:AM,solapa:AZ,cara:cr(1,3,0,1,0,2,0,'barba'),pelo:{estilo:'corto',color:0x2a2020},gorro:bicornioL(R,AM),...x});
  const figueroa=(o,x={})=>drag({h:1.9,shield:'Round_Shield',cal:.8,...o},{edad:'viejo',ancho:1.14,cara:caraL(T[0],0x4a6a7a,3,3,4,3,2,3,'barba'),pelo:{estilo:'corto',color:0xb8b2aa},gorro:bicornioL(R,0xd22c34),hombreras:1,faja:{c:AM,c2:0xf6f0e0},...x});
  const L={
    'Dragón':drag({}),figueroa:figueroa({}),
    ruiz:drag({weapon:'halberd',h:1.86,cal:.8},{cara:cr(2,1,0,1,2,1,0,'barba'),pelo:{estilo:'corto',color:0x5a3620},ancho:1.16,gorro:{gorro:'chaco',c:0xb02a33,c2:ORO,esc:R,pluma:AM,pluma2:0xd22c34}}),
    boss_patriotas:figueroa({h:3.1,cal:1}),boss_mapuche:figueroa({h:3.1,cal:1,shield:'Badge_Shield'},{edad:'adulto',cara:caraL(T[1],0x3c2a20,3,3,4,3,2,0,'barba'),pelo:{estilo:'corto',color:0x2a2020},gorro:bicornioL(R,AM)}),
    boss_realistas:soldadoL({h:3.1,cal:1,weapon:'halberd'},{c:AZ,vivos:0xcf3036,solapa:0xcf3036,ancho:1.14,cara:cr(1,3,3,4,0,2,0,'barba'),pelo:{estilo:'corto',color:0x3a2a22},gorro:bicornioL(A,0x4a86ea),hombreras:1,faja:{c:0xf4c93a,c2:0xf6f0e0}}),
    carrera:HISTORICOS.carrera,rodriguez:HISTORICOS.rodriguez,javiera:HISTORICOS.javiera,
    josefa:damaL({h:1.66,cal:.8},{c:0x7a3f9a,cara:cr(0,1,0,3,4,0,4),pelo:0x7a6a62,edad:'viejo',cinta:0x7a3f9a}),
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
    alcalde:senorL({},{c:0x33305a,vivos:0xb8323e,edad:'viejo',ancho:1.14,cara:cr(0,1,0,1,3,1,0,'patillas'),pelo:0xd8d2ca,mas:[['banda',{c:0xb8323e,c2:0xf0c95a}]]}),
    ramon:senorL({},{c:0x9a5530,vivos:0xe8c47a,ancho:1.18,cara:cr(1,1,4,1,2,1,4),pelo:0x5a3a24}),
    tomas:senorL({h:1.76},{c:0x46507e,vivos:0xc8d0e0,ancho:.94,cara:cr(0,2,5,2,3,0,0,'chiva'),pelo:0x8a8078,estilo:'corto'}),
    oidor:fichaL({},{cuerpo:{edad:'viejo',ancho:1.06,mujer:0},cara:cr(0,2,3,3,3,2),pelo:{estilo:'melena',color:0xe8e2d8},ropa:[['piel',{brazo:1,pierna:0}],['camisa',{c:0xfaf5ea,c2:0xffffff,manga:'larga',escote:0}],['calzado',{c:NEGL,c2:0x201c22}],['vestido',{c:0x2a2834,borde:0xb8323e,manga:'larga',talle:.95,escote:1.46,vuelo:.7}]]}),
    pedro:senorL({},{c:0x6e2e50,vivos:0xe6b548,edad:'viejo',ancho:1.12,cara:cr(0,3,0,1,3,0,0,'barba'),pelo:0xb8b0a8}),
    nina:vecinaL({h:1.3},{c:0xd8607e,edad:'nino',cara:cr(0,1,1,0,1,5,4),pelo:0x7a4a2c,estilo:'trenzas',cinta:0xd8607e}),
    centinela:drag({}),centinela2:drag({},{cara:cr(2,1,0,1,2,0,0,'barba'),pelo:{estilo:'corto',color:0x5a3620}}),
    artillero:soldadoL({h:1.84},{c:AZ,vivos:0xcf3036,solapa:0xcf3036,cara:cr(2,2,0,1,0,1),pelo:{estilo:'corto',color:0x3a2a22},gorro:bicornioL(R,AM),ancho:1.02}),
    capitan:soldadoL({h:1.86},{c:0x24405e,vivos:0xf0ead8,solapa:0x24405e,edad:'viejo',cara:caraL(T[1],0x4a6a7a,3,0,1,3,0),pelo:{estilo:'corto',color:0xc8c2ba},gorro:bicornioL(R,0xf6f2ea),hombreras:1,faja:{c:0xf0ead8,c2:0xe6b548}}),
    maestro:soldadoL({h:1.86,weapon:'sword'},{c:0x565a6a,vivos:0xc8a050,solapa:0x565a6a,edad:'viejo',cara:cr(1,3,0,1,2,2,3,'barba'),pelo:{estilo:'corto',color:0xc0bab2},pant:0x4a4450}),
    aguatero:vecinoL({h:1.76},{c:0x3f86a8,cara:cr(2,1,4,0,2,1),pelo:0x33261e,faja:0xc8953a}),
    vendedora:vecinaL({h:1.64},{c:0xdc8a34,cara:cr(2,1,4,0,2,1),pelo:0x33241e,delantal:0xfaf5ea,gorro:{gorro:'panuelo',c:0xdc8a34,c2:0xb8603a}}),
    lavandera:vecinaL({h:1.64},{c:0x4a7aa8,cara:cr(3,0,0,0,2,1),pelo:0x2a2020,estilo:'trenza',delantal:0xd8e4ec,cinta:0x4a7aa8}),
    fraile:fichaL({h:1.76},{cuerpo:{edad:'viejo',ancho:1.14,mujer:0},cara:cr(0,1,4,2,2,1,4),pelo:{estilo:'calvo',color:0x9a9088},ropa:[['piel',{brazo:1,pierna:0}],['calzado',{c:CUL,c2:0x8c5a38,tipo:'ojota'}],['vestido',{c:0x7a6248,borde:0x5a4632,manga:'larga',talle:.93,escote:1.5,vuelo:.62}],['cordon',{c:0xf0e6d0}]]}),
    arriero:vecinoL({},{c:0xb0482e,c2:0x5a2a1e,poncho:0xe8c890,cara:cr(2,3,0,1,2,1,0,'bigote'),pelo:0x2a2020,gorro:{gorro:'bonete',c:0x8a3626,c2:0xe8c890}}),
    tipografo:vecinoL({},{c:0x34466e,c2:0xc8d0e0,cara:caraL(T[0],0x3f7fc0,2,0,0,3,1,1,'patillas'),pelo:0xb8783a,delantal:0x5a4a3e,estilo:'lado'}),
    pescadora:vecinaL({h:1.64},{c:0x2a8a96,cara:cr(3,3,4,0,0,1),pelo:0x2a2020,estilo:'trenza',cinta:0xe0a030,panuelo:0xe0a030}),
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
  const S=[vecinaL({},{c:0xa87a3a,cara:cr(1,0,0,0,0,1),pelo:0x4a3020}),vecinoL({},{c:0x5a7088,cara:cr(0,3,0,0,0,0,0,'bigote'),pelo:0x5a3a24,faja:0x8a2430}),damaL({},{c:0xa83e4a,borde:0xf6e6c8,cara:cr(0,2,1,3,1,4),pelo:0x33241e,cinta:0xa83e4a}),vecinoL({},{c:0x3f6a48,c2:0xe8dcc0,poncho:1,cara:cr(2,1,4,0,2,1),pelo:0x2a2020}),
    senorL({},{c:0x6a5a44,vivos:0xe8dcc0,cara:cr(0,2,0,3,3,0,0,'patillas'),pelo:0x3a2a22}),damaL({},{c:0x3f5a9a,borde:0xf0e6d0,cara:cr(1,1,0,3,0,1),pelo:0x5a3524,cinta:0xf0e6d0}),vecinaL({},{c:0xb8527a,cara:cr(2,1,4,0,2,1),pelo:0x2a2020,estilo:'trenza',delantal:0xfaf5ea}),vecinoL({},{c:0x7a5236,cara:cr(3,3,0,1,2,2),pelo:0x241e20,delantal:0xc8b48a})];
  const W=[mapuchitaL({},{c:0x3f5ab0,cara:mp(1,0,0,1,1)}),mapuchitaL({},{c:0xa82a4a,edad:'viejo',cara:mp(2,0,0,2,0),pelo:0x8a8486}),mapucheL({weapon:'stick'},{c:0xb0343c,edad:'joven',cara:mp(4,0,1,2,1),man:.85}),mapucheL({weapon:'stick'},{c:0x3a6a9a,edad:'joven',cara:mp(1,4,0,2,5),man:.85}),mapucheL({},{c:0x4a3a3a,c2:0xe0a030,cara:mp(3,0,1,2,0)}),mapuchitaL({},{c:0x6a4a8a,cara:mp(1,1,0,0,1),plata:0})];
  for(const l of [...S,...W])l.h=(l.liso.cuerpo.mujer?1.62:1.74)+(l.liso.cara.r%3)*.03;
  return{L,N,S,W};})();
/* Con ?personajes en el link: todos pasan al estilo liso. Se llama desde usarDetallados (c4_ia.js). */
function usarLisos(){const LISOS=lisos();const poner=(o,n)=>{for(const k in o)delete o[k];Object.assign(o,n);};
  for(const k in LISOS.L)poner(LOOK[k]??(LOOK[k]={}),LISOS.L[k]);for(const n of NPCS)if(LISOS.N[n.id])n.look=LISOS.N[n.id];
  WALK_LOOKS.splice(0,WALK_LOOKS.length,...LISOS.S);WALKERS.filter(p=>p[2]).forEach((p,i)=>{p[2]=LISOS.W[i%LISOS.W.length];});
  for(const k in MITOS)LOOK['mito_'+k]=MITOS[k];}
