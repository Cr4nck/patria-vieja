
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
PRENDAS.uniforme=(K,{c,vivos,solapa=c,oro=0xe6b548})=>{const {pon}=K,sol=v=>.3+.42*v,co=new THREE.Color();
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
    /* charretera: placa abombada con flecos parejos */
    const e=.105,cx=s*.272,g=new THREE.Matrix4().makeRotationZ(-s*.36);pon(new THREE.SphereGeometry(e,20,8,0,6.2832,0,1.5708).scale(1.05,.42,1).applyMatrix4(g).translate(cx,1.478,-.03),oro,PESO.brazo(n));
    pon(new THREE.BoxGeometry(.13,.02,.07).applyMatrix4(new THREE.Matrix4().makeRotationZ(-s*.3)).translate(s*.18,1.512,-.022),oro,PESO.brazo(n));
    for(let i=0;i<18;i++){const a=(i/17-.5)*3.7,x=Math.cos(a)*e*1.03;pon(new THREE.CylinderGeometry(.0135,.011,.062,6).translate(cx+s*x*.94,1.462-x*.36,-.03+Math.sin(a)*e*.98),i%2?0xf4cf6a:oro,PESO.brazo(n));}}};

/* Fajín ancho con nudo al costado y punta que cae */
PRENDAS.fajin=(K,{c,c2})=>{const {pon}=K,os=new THREE.Color(c).multiplyScalar(.82).getHex();pon(K.manto((u,v)=>.026+.012*Math.sin(v*3.14),()=>0,()=>6.2832,.815,.945,36,8),c,PESO.torso);for(const y of [.858,.902])pon(K.manto(.0385,()=>0,()=>6.2832,y-.004,y+.004,36,2),os,PESO.torso);
  const x=.12*K.w,z=K.frente(.12,.88,.04);pon(bolaL(x,.88,z,.034,.048,.024),c,PESO.cadera);
  for(const [dx,l,d] of [[.022,.36,0],[-.018,.27,.012]])pon(supL(12,10,(u,v,o)=>{const t=1-v,g=u*6.2832;o.set(x+dx*(1+t*.8)+Math.sin(g)*(.026+.014*t),.88-l*t,z+d+.035*Math.sin(t*1.6)+Math.cos(g)*.009);}),(p,i)=>new THREE.Color(altoQ(p,i)<.88-l*.84?c2:c),PESO.cadera);};

const HISTORICOS={
  ohiggins:{model:'Vecino',h:1.9,noCape:true,weapon:'sword',liso:{
    cuerpo:{edad:'adulto',ancho:1.08,mujer:0},
    cara:{piel:0xf2c3a2,ojos:0x3f7fc0,r:3,j:0,q:1,n:0,m:1,d:4,barba:'patillas'},
    pelo:{estilo:'rizos',color:0x8f3d24},
    ropa:[
      ['piel',{brazo:1,pierna:0}],
      ['camisa',{c:0xf3ead6,c2:0x2c2a34,manga:'larga',escote:0}],
      ['pantalon',{c:0xf2eee2,c2:0xdcd4c2,largo:'metido'}],
      ['calzado',{c:0x2e2a30,c2:0x201c22,tipo:'bota'}],
      ['uniforme',{c:0x27468f,vivos:0xcf3036}],
      ['fajin',{c:0xcf3036,c2:0xe6b548}]]}}
};
