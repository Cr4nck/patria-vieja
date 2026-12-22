/* =========================================================
   PERSONAJES PARA ELEGIR en estilo liso: une bando, clase, armadura y aspecto elegido en un dato para c7_liso.js.
   Los 0 del aspecto (S.ap) son la cara y el pelo iniciales, así las partidas antiguas siguen sirviendo.
   ========================================================= */
const BASE_L={/* cara inicial por bando y género */
  criollo_m:{piel:0xe9b48c,pelo:0x3a2e30,ojos:0x4a2a16,h:'parado',cara:{r:1,j:0,q:1,n:0,m:5}},
  criollo_f:{piel:0xf0c09a,pelo:0x5a3524,ojos:0x5a3820,h:'trenza',cara:{r:1,j:1,q:0,n:1,m:5}},
  mapuche_m:{piel:0xd69a6c,pelo:0x2c2426,ojos:0x3c2214,h:'melena',cara:{r:1,j:0,q:1,n:2,m:5}},
  mapuche_f:{piel:0xd9a074,pelo:0x2c2426,ojos:0x3c2214,h:'trenzas',cara:{r:1,j:1,q:0,n:1,m:5}}};
const baseL=(fac,gen)=>BASE_L[(fac==='mapuche'?'mapuche_':'criollo_')+(gen==='f'?'f':'m')];
const natL=(fac,gen)=>{const B=baseL(fac,gen);return{piel:B.piel,pelo:B.pelo,ojos:B.ojos};};
const tono=(c,k)=>k>0?new THREE.Color(c).lerp(new THREE.Color(0xffffff),k).getHex():new THREE.Color(c).multiplyScalar(1+k).getHex();
function ropaL(fac,cls,gen,arma,tela){const R=fac==='realistas',M=fac==='mapuche',f=gen==='f',mil=arma==='casaca'||arma==='coraza',LINO=0xf3ead6,LINO2=0xfffaf0,CU=0x5a3626,CU2=0x8c5a38;
  if(M){const c=tela||{guerrero:0x2f6f9f,cazador:0xb5344a,hierbatero:0x4f8a4a}[cls],W=[];
    if(f){W.push(['piel',{brazo:2}],['kupam',{c:0x33303c,borde:c}]);if(arma==='poncho')W.push(['poncho',{c,c2:0x33303c,dibujo:'cruces',largo:.85}]);else if(arma==='ropa')W.push(['ikulla',{c,borde:0xf0c95a}]);
      if(arma==='cuero'||arma==='casaca')W.push(['coleto',{c:0x9a6a40,c2:0x6a4428}]);if(arma==='coraza')W.push(['coraza',{c:0x7a4e30,borde:0xc9d2da}]);W.push(['plata',{}],['calzado',{c:CU,c2:CU2,tipo:'ojota'}]);}
    else{W.push(['piel',{brazo:2}],['camisa',{c:0xe9dcc0,c2:0xf6ecd4,manga:'nada',escote:0}],['pantalon',{c:0x4a3a3c,c2:0x34282c}],['calzado',{c:CU,c2:CU2,tipo:'ojota'}]);
      if(arma==='cuero'||arma==='casaca')W.push(['coleto',{c:0x9a6a40,c2:0x6a4428}],['faja',{c,c2:0xf6f0e0}]);else if(arma==='coraza')W.push(['coraza',{c:0x7a4e30,borde:0xc9d2da}],['faja',{c,c2:0xf6f0e0}]);
      else W.push(['faja',{c:0xb3262f,c2:0xf6f0e0}],['poncho',{c:arma==='poncho'?tono(c,-.35):c,c2:arma==='poncho'?0xf0b84a:0xb3262f,dibujo:'cruces',largo:arma==='poncho'?1.15:1}]);}
    if(cls==='hierbatero')W.push(['canasto',{e:arma==='coraza'?.075:mil||arma==='cuero'?.04:.03}]);return W;}
  const c=tela||(R?0xb8323e:0x2f6fb5),o=R?0xf0c04a:0xf0c95a,fa=R?0xe0a030:0xc8353c,W=[['piel',{brazo:mil?0:1,pierna:!f&&!mil}]];
  if(f){W.push(['camisa',{c:LINO,c2:LINO2,manga:mil?'larga':'arremangada'}],['falda',{c:mil?LINO:tono(c,-.12),c2:tono(c,-.4),franja:o}],['calzado',{c:CU,c2:CU2}]);
    if(!mil)W.push(['corpino',{c:tono(c,-.45),borde:o}]);if(arma==='ropa'&&cls!=='guerrero')W.push(['delantal',{c:LINO2,c2:c}]);}
  else W.push(['camisa',{c:LINO,c2:LINO2,manga:mil?'larga':'arremangada',escote:!mil}],['pantalon',{c:mil?0xf0ead8:0x8a5a3c,c2:0x6e4430,largo:mil?'metido':'corto'}],['calzado',{c:mil?0x34282a:CU,c2:mil?0x5a3626:CU2,tipo:mil?'bota':'botin'}]);
  if(arma==='ropa'&&!f&&cls!=='hierbatero')W.push(['chaleco',{c,borde:o}]);if(arma==='ropa'||arma==='cuero')if(!f||arma==='cuero')W.push(['faja',{c:fa,c2:0xf3e3c0,caida:!f}]);
  if(cls==='hierbatero'&&!mil&&arma!=='poncho')W.push(['panuelo',{c,c2:o}]);
  if(arma==='poncho')W.push(['poncho',{c,c2:o,dibujo:'listas'}]);if(arma==='cuero')W.splice(W.length-(cls==='hierbatero'?2:1),0,['coleto',{c:0x9a6438,c2:0x6a4026}]);
  if(mil){W.push(['casaca',{c,vivos:R?0xf0c04a:0xd8433c,charreteras:cls==='guerrero'?0xe6b548:0}]);W.push(arma==='coraza'?['coraza',{c:0xb9c7d2,borde:0xe6b548}]:['correaje',{}],['cinturon',{c:0x34282a,e:arma==='coraza'?.05:.03}]);}
  if(cls==='hierbatero')W.push(['canasto',{e:arma==='coraza'?.075:mil||arma==='cuero'?.04:.03}]);return W;}
function gorroL(fac,cls,gen,arma,g,tela,h){const R=fac==='realistas',M=fac==='mapuche',f=gen==='f',mil=arma==='casaca'||arma==='coraza',c=tela||(R?0xb8323e:0x2f6fb5),c2=R?0xf0c04a:0xf0c95a,op=(M?GORRAS.mapuche:GORRAS.criollo)[g][0];
  const an={lado:1.06,melena:1.06,parado:1,trenzas:1.02,corto:1.08,rulos:1.12}[h]||1.02;
  if(M)return op==='nada'?null:{gorro:'trarilonko',ancho:an,...(op==='trariplata'||!op&&f?{plata:1}:{})};
  if(op==='nada')return null;if(op)return{gorro:op,c,c2,esc:ESC[fac]};
  if(mil&&cls==='guerrero')return{gorro:R?'chaco':'birretina',c,c2:ORO,esc:ESC[fac],pluma:R?0xf0c04a:0xf6f2ea,pluma2:R?0xd22c34:0x4a86ea};
  return cls==='cazador'&&!f?{gorro:'bonete',c,c2,esc:ESC[fac]}:null;}
/* dato completo de un personaje elegible */
function lisoDe(fac,cls,gen,arma,ap){ap=limpiaAp(ap);const B=baseL(fac,gen),cara={piel:ap.p?PIELES[ap.p]:B.piel,ojos:ap.o?OJOS[ap.o]:B.ojos,d:ap.d};for(const k of ['r','j','q','n','m'])cara[k]=ap[k]?ap[k]:B.cara[k]||0;
  if(gen!=='f'&&ap.b)cara.barba=BARBAS[ap.b][0];const tela=ap.t?TELAS[ap.t]:0,h=ap.h?PEINADOS[ap.h][0]:B.h;
  const g=gorroL(fac,cls,gen,arma,ap.g,tela,h);return{cuerpo:{edad:'joven',mujer:gen==='f'?1:0},cara,pelo:{estilo:h,color:ap.c?PELOS[ap.c]:B.pelo,largo:fac==='mapuche'&&!ap.h?1:0},gorro:g||undefined,ropa:ropaL(fac,cls,gen,arma,tela),aros:gen==='f'?(fac==='mapuche'?0xdfe5ea:0xe6b548):0};}
