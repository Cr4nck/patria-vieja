/* =========================================================
   PERSONAJES PARA ELEGIR en estilo liso: une bando, clase, armadura y aspecto elegido en un dato para c7_liso.js.
   Los 0 del aspecto (S.ap) son la cara y el pelo iniciales, así las partidas antiguas siguen sirviendo.
   ========================================================= */
const BASE_L={/* cara inicial por bando y género */
  criollo_m:{piel:0xe6ad80,pelo:0x2e2628,ojos:0x4a2a16,h:'mechones',cara:{r:0,j:0,q:1,n:0,m:1}},
  criollo_f:{piel:0xeeba92,pelo:0x46302a,ojos:0x5a3820,h:'trenza_lado',cara:{r:0,j:1,q:1,n:0,m:4}},
  mapuche_m:{piel:0xd69a6c,pelo:0x2c2426,ojos:0x3c2214,h:'melena_suelta',cara:{r:0,j:0,q:1,n:0,m:4}},
  mapuche_f:{piel:0xd4966a,pelo:0x2c2426,ojos:0x3c2214,h:'trenzas_largas',cara:{r:0,j:0,q:1,n:0,m:4}}};
/* personajes listos: cara, pelo y ropa propios; van en S.ap.x */
const LISTOS=[0,{n:'GerD',d:'El mejor. Arquero alegre y de buena puntería.',cls:'cazador',gen:'m',piel:0xdca077,pelo:0x231d20,ojos:0x3a2114,h:'chasquilla',cara:{r:1,j:0,q:1,n:2,m:5,ms:1.18}}];
const baseL=(fac,gen,x)=>gen!=='f'&&LISTOS[x]||BASE_L[(fac==='mapuche'?'mapuche_':'criollo_')+(gen==='f'?'f':'m')];
const natL=(fac,gen,x)=>{const B=baseL(fac,gen,x);return{piel:B.piel,pelo:B.pelo,ojos:B.ojos};};
const tono=(c,k)=>k>0?new THREE.Color(c).lerp(new THREE.Color(0xffffff),k).getHex():new THREE.Color(c).multiplyScalar(1+k).getHex();
/* ropa de partida según los dibujos; si se elige un color de ropa, se usa la versión con chaleco, corpiño o ikülla de ese color */
function ropaInicial(fac,cls,gen){const f=gen==='f',R=fac==='realistas',LINO=0xf1e6cd,LINO2=0xfbf4e2,CU=0x8a5a38,CU2=0x5a3626,W=[['piel',{brazo:f?0:1,pierna:!f}]];
  if(fac==='mapuche'&&!f)W.push(['camisa',{c:LINO,c2:LINO2,manga:'nada',escote:0}],['pantalon_suelto',{c:0x423d42,c2:0x342f34}],['ojota_tiras',{c:CU,c2:CU2}],['makun_gris',{c:0x98938c,c2:0x4a4440,c3:0xe9e1cf,largo:1.5}]);
  else if(fac==='mapuche')W.push(['camisa_lino',{c:LINO,c2:LINO2,manga:'puno',cuello:'bajo',caida:0}],['kupam_blusa',{c:0x35323a}],['trapelakucha',{}],['ikulla_larga',{c:0x333a5c}],['ojota_tiras',{c:CU,c2:CU2}]);
  else if(f)W.push(['camisa_lino',{c:LINO,c2:LINO2,manga:'puno',cuello:'bajo'}],['falda_larga',{c:0x8a5c40}],['faja_ancha',{c:R?0xd9982e:0x2f6fb5}],['botin_cordon',{c:0x8a5230,c2:0x3e241a}]);
  else W.push(['camisa_lino',{c:LINO,c2:LINO2}],['pantalon_suelto',{c:0x7d5c42,c2:0x694a34}],['faja_ancha',{c:R?0xd9982e:0xc8353c}],['ojota_tiras',{c:CU,c2:CU2}]);
  if(cls==='hierbatero')W.push(['canasto',{e:fac==='mapuche'?.075:.04}]);return W;}
/* arquero homenaje: camisa oscura, coleto de cuero, muñequera de arquero y faja del color del bando */
const ropaArquero=(fac,cls)=>[['piel',{brazo:1,pierna:1}],['camisa',{c:0x39465a,c2:0x4a5a72,escote:1}],['pantalon_suelto',{c:0x7d5c42,c2:0x694a34}],['coleto',{c:0x9a6438,c2:0x6a4026}],['faja_ancha',{c:fac==='realistas'?0xd9982e:0xc8353c}],['munequera',{c:0x7a4a2c,c2:0x4a2a1c}],['botin_cordon',{c:0x7a4a2c,c2:0x3e241a}],...(cls==='hierbatero'?[['canasto',{e:.05}]]:[])];
/* uniforme realista: azul con cuello y vueltas rojas y calzón azul, como los dragones de la Frontera (ver docs/PERSONAJES.md). La ropa de civil sigue en el rojo del bando. */
const UNIF_R={c:0x2c55b4,vivos:0xc0392f,pant:0x274a9c};
function ropaL(fac,cls,gen,arma,tela,x){if(arma==='ropa'&&!tela)return x&&gen!=='f'&&fac!=='mapuche'?ropaArquero(fac,cls):ropaInicial(fac,cls,gen);const R=fac==='realistas',M=fac==='mapuche',f=gen==='f',mil=arma==='casaca'||arma==='coraza',LINO=0xf3ead6,LINO2=0xfffaf0,CU=0x5a3626,CU2=0x8c5a38;
  if(M){const c=tela||{guerrero:0x2f6f9f,cazador:0xb5344a,hierbatero:0x4f8a4a}[cls],W=[];
    if(f){W.push(['piel',{brazo:2}],['kupam',{c:0x33303c,borde:c}]);if(arma==='poncho')W.push(['poncho',{c,c2:0x33303c,dibujo:'cruces',largo:.85}]);else if(arma==='ropa')W.push(['ikulla',{c,borde:0xf0c95a}]);
      if(arma==='cuero'||arma==='casaca')W.push(['coleto',{c:0x9a6a40,c2:0x6a4428}]);if(arma==='coraza')W.push(['coraza',{c:0x7a4e30,borde:0xc9d2da}]);W.push(['plata',{}],['calzado',{c:CU,c2:CU2,tipo:'ojota'}]);}
    else{W.push(['piel',{brazo:2}],['camisa',{c:0xe9dcc0,c2:0xf6ecd4,manga:'nada',escote:0}],['pantalon',{c:0x4a3a3c,c2:0x34282c}],['calzado',{c:CU,c2:CU2,tipo:'ojota'}]);
      if(arma==='cuero'||arma==='casaca')W.push(['coleto',{c:0x9a6a40,c2:0x6a4428}],['faja',{c,c2:0xf6f0e0}]);else if(arma==='coraza')W.push(['coraza',{c:0x7a4e30,borde:0xc9d2da}],['faja',{c,c2:0xf6f0e0}]);
      else W.push(['faja',{c:0xb3262f,c2:0xf6f0e0}],['poncho',{c:arma==='poncho'?tono(c,-.35):c,c2:arma==='poncho'?0xf0b84a:0xb3262f,dibujo:'cruces',largo:arma==='poncho'?1.15:1}]);}
    if(cls==='hierbatero')W.push(['canasto',{e:arma==='coraza'?.075:mil||arma==='cuero'?.04:.03}]);return W;}
  const c=tela||(R?mil?UNIF_R.c:0xb8323e:0x2f6fb5),pm=R?tela?tono(tela,-.15):UNIF_R.pant:0xf0ead8,o=R?0xf0c04a:0xf0c95a,fa=R?0xe0a030:0xc8353c,W=[['piel',{brazo:mil?0:1,pierna:!f&&!mil}]];
  if(f){W.push(['camisa',{c:LINO,c2:LINO2,manga:mil?'larga':'arremangada'}],['falda',{c:mil?R?pm:LINO:tono(c,-.12),c2:tono(c,-.4),franja:o}],['calzado',{c:CU,c2:CU2}]);
    if(!mil)W.push(['corpino',{c:tono(c,-.45),borde:o}]);if(arma==='ropa'&&cls!=='guerrero')W.push(['delantal',{c:LINO2,c2:c}]);}
  else W.push(['camisa',{c:LINO,c2:LINO2,manga:mil?'larga':'arremangada',escote:!mil}],['pantalon',{c:mil?pm:0x8a5a3c,c2:mil&&R?pm:0x6e4430,largo:mil?'metido':'corto'}],['calzado',{c:mil?0x34282a:CU,c2:mil?0x5a3626:CU2,tipo:mil?'bota':'botin'}]);
  if(arma==='ropa'&&!f&&cls!=='hierbatero')W.push(['chaleco',{c,borde:o}]);if(arma==='ropa'||arma==='cuero')if(!f||arma==='cuero')W.push(['faja',{c:fa,c2:0xf3e3c0,caida:!f}]);
  if(cls==='hierbatero'&&!mil&&arma!=='poncho')W.push(['panuelo',{c,c2:o}]);
  if(arma==='poncho')W.push(['poncho',{c,c2:o,dibujo:'listas'}]);if(arma==='cuero')W.splice(W.length-(cls==='hierbatero'?2:1),0,['coleto',{c:0x9a6438,c2:0x6a4026}]);
  if(mil){W.push(['casaca',{c,vivos:R?UNIF_R.vivos:0xd8433c,peto:R?0:1,charreteras:cls==='guerrero'?0xe6b548:0}]);W.push(arma==='coraza'?['coraza',{c:0xb9c7d2,borde:0xe6b548}]:['correaje',{}],['cinturon',{c:0x34282a,e:arma==='coraza'?.05:.03}]);}
  if(cls==='hierbatero')W.push(['canasto',{e:arma==='coraza'?.075:mil||arma==='cuero'?.04:.03}]);return W;}
function gorroL(fac,cls,gen,arma,g,tela,h,x){const R=fac==='realistas',M=fac==='mapuche',f=gen==='f',mil=arma==='casaca'||arma==='coraza',c=tela||(R?0xb8323e:0x2f6fb5),c2=R?0xf0c04a:0xf0c95a,op=(M?GORRAS.mapuche:GORRAS.criollo)[g][0];
  const an={lado:1.06,melena:1.06,melena_suelta:1.14,parado:1,chasquilla:1.17,trenzas:1.02,trenzas_largas:1.05,corto:1.08,rulos:1.12}[h]||1.02;
  if(M)return op==='nada'?null:{gorro:op==='trariplata'||!op&&f?'trarilonko_plata':tela?'trarilonko':'trarilonko_tejido',ancho:an};
  if(op==='nada')return null;if(op)return{gorro:op,c,c2,esc:ESC[fac]};
  if(mil&&cls==='guerrero')return{gorro:R?'chaco':'birretina',c,c2:ORO,esc:ESC[fac],pluma:R?0xf0c04a:0xf6f2ea,pluma2:R?0xd22c34:0x4a86ea};
  return cls==='cazador'&&!f&&!x&&(arma!=='ropa'||tela)?{gorro:'bonete',c,c2,esc:ESC[fac]}:null;}
/* dato completo de un personaje elegible */
function lisoDe(fac,cls,gen,arma,ap){ap=limpiaAp(ap);const B=baseL(fac,gen,ap.x),cara={v:1,piel:ap.p?PIELES[ap.p]:B.piel,ojos:ap.o?OJOS[ap.o]:B.ojos,d:ap.d};for(const k of ['r','j','q','n','m'])cara[k]=ap[k]?ap[k]:B.cara[k]||0;if(!ap.m&&B.cara.ms)cara.ms=B.cara.ms;
  if(gen!=='f'&&ap.b)cara.barba=BARBAS[ap.b][0];const tela=ap.t?TELAS[ap.t]:0,h=ap.h?PEINADOS[ap.h][0]:B.h;
  const g=gorroL(fac,cls,gen,arma,ap.g,tela,h,ap.x);return{cuerpo:{edad:'joven',mujer:gen==='f'?1:0},cara,pelo:{estilo:h,color:ap.c?PELOS[ap.c]:B.pelo,largo:0},gorro:g||undefined,ropa:ropaL(fac,cls,gen,arma,tela,ap.x),aros:gen==='f'&&fac==='mapuche'?0xdfe5ea:0,chaway:1};}
/* pasa el aspecto del jugador (arma y escudo ya elegidos en L) al estilo liso */
const ANCHO_L=[1,.9,1.16];
function elegible(L,fac,cls,gen,arma,ap){ap=limpiaAp(ap);const D=lisoDe(fac,cls,gen,arma,ap);D.cuerpo.ancho=ANCHO_L[ap.w];return{model:'Vecino',h:(gen==='f'?1.8:1.84)*ESTATURA[ap.e],weapon:L.weapon,fino:L.fino,shield:L.shield,noCape:true,liso:D};}
/* borra de la memoria las caras, pelos y ropas que ya nadie lleva puestos */
function soltarLisos(...mundos){const m=new Set([LISO_MAT]),g=new Set();for(const w of mundos)w&&w.traverse(o=>{if(o.isMesh){m.add(o.material);g.add(o.userData.llena||o.geometry);}});
  for(const k in LISO_M)if(!m.has(LISO_M[k])){LISO_M[k].map&&LISO_M[k].map.dispose();LISO_M[k].dispose();delete LISO_M[k];}for(const k in LISO_G)if(!g.has(LISO_G[k])&&!/^(arma|orejas)/.test(k)){LISO_G[k].userData.lig?.dispose();LISO_G[k].dispose();delete LISO_G[k];}}

/* ---------- Fotos chicas de la cabeza, para los botones de la creación y los retratos ---------- */
const MINI={};
/* zona: [altura que se mira, alto que se ve, giro] */
const ZONAS={todo:[.33,.98,.32],retrato:[.36,1.12,.32],cara:[.24,.7,.28],r:[.2,.72,.1],j:[.235,.36,.12],q:[.29,.36,.12],n:[.17,.34,.5],m:[.1,.34,.12],d:[.17,.56,.25]};
function fotoLisa(D,zona='todo',px=128){if(!MINI.r){const r=MINI.r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(px,px);const sc=MINI.sc=new THREE.Scene(),dl=new THREE.DirectionalLight(0xfff0d2,2.15);dl.position.set(-2.2,3,5);sc.add(new THREE.HemisphereLight(0xeaf6ff,0xc2b48a,1.35),dl);MINI.cam=new THREE.PerspectiveCamera(16,1,.1,20);}
  const [y,al,gi]=ZONAS[zona],raiz=new THREE.Group(),h=new THREE.Group(),antes=new Set(Object.keys(LISO_M)),c0=CAL;h.name='head';raiz.add(h);CAL=.7;try{cabezaLisa(raiz,D);}finally{CAL=c0;}
  raiz.rotation.y=gi;MINI.sc.add(raiz);const d=al*1.1/2/Math.tan(8*Math.PI/180);const x=/[jqnm]/.test(zona)&&zona.length<2?Math.sin(gi)*.25:0;MINI.cam.position.set(x,y*1.1-.045,d+.2);MINI.cam.lookAt(x,y*1.1-.045,0);MINI.r.render(MINI.sc,MINI.cam);const u=MINI.r.domElement.toDataURL();MINI.sc.remove(raiz);
  for(const k in LISO_M)if(k.startsWith('cara')&&!antes.has(k)){LISO_M[k].map.dispose();LISO_M[k].dispose();delete LISO_M[k];}return u;}
function soltarMini(){if(MINI.r){MINI.r.dispose();MINI.r.forceContextLoss();MINI.r=null;}}
