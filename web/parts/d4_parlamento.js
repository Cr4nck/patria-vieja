/* =========================================================
   MISIÓN «EL PARLAMENTO DE ARAUCO», verano de 1814 (solo pueblo mapuche)
   Se abre al terminar la historia principal (S.stage 8). El lugar está en b2_sur.js (ARAUCO).
   S.pa = {m: etapa, v: [voces ya escuchadas], voto: '' | 'rey' | 'patria' | 'aparte'}
   m: 0 sin empezar · 1 escuchar cinco voces · 2 despejar el camino · 3 hablar en el parlamento
      4 volver con el lonko · 5 terminada
   Fuente: L. Enríquez, «La república chilena ante la cuestión indígena (1810-1830)», Hispania Sacra 63, 2011.
   Reales: el parlamento, Gaínza, los acuerdos, el bastón y la medalla, Coñoepán aliado de los patriotas.
   Inventados: los diálogos, los mensajeros, los cuatreros y la decisión del lof.
   ========================================================= */
const pa=()=>{const q=S.pa=S.pa||{};q.m=q.m||0;q.v=q.v||[];q.voto=q.voto||'';return q;};
const paOn=()=>S.fac==='mapuche'&&S.stage===8&&pa().m<5;
const CORTE={x:-40,z:SZ+156};   // donde los cuatreros cortan el camino a Arauco

/* Las cinco voces: lo que dicen y la frase que hay que recordar */
const VOCES={
  amigos_p:{quien:'El capitán de amigos, por el rey',f:'El rey confirmará los acuerdos de los parlamentos.',
    d:['Mari mari, {n}. Soy capitán de amigos: vivo entre ustedes hace años, hablo mapudungun y llevo los mensajes del rey.','El general Gaínza manda decir esto: el rey confirmará los acuerdos de los parlamentos, y ustedes seguirán libres en su tierra. A cambio, pide su apoyo en la guerra.']},
  mensajero_p:{quien:'El mensajero de los patriotas',f:'Queremos ser una sola familia, con las mismas leyes para todos.',
    d:['Vengo de parte de los patriotas. En Santiago los periódicos cuentan con admiración cómo los mapuche defendieron su libertad.','Queremos ser una sola familia, con las mismas leyes para todos. Por eso pedimos que nos acompañen contra el ejército del rey.']},
  costa_p:{quien:'El lonko de la costa',f:'Prefiero los acuerdos antiguos, que ponen la frontera en el Biobío.',
    d:['Mi gente vive cerca del mar, en Arauco. Con los enviados del rey hacemos parlamentos desde los tiempos de los abuelos de mis abuelos.','Con los patriotas también conversamos en Arauco, hace poco más de un año. Pero dicen «las mismas leyes para todos», y yo pregunto: ¿qué pasará entonces con nuestra tierra?','Prefiero los acuerdos antiguos, que ponen la frontera en el Biobío. Eso voy a decir.']},
  venancio:{quien:'Venancio Coñoepán',f:'Conviene ser aliados de los patriotas desde ahora.',
    d:['Yo pienso distinto a muchos lonkos. Creo que conviene ser aliados de los patriotas desde ahora.','No es por obedecerles. Cada lonko habla por su gente, y así es como yo busco cuidar a la mía.']},
  machi:{quien:'La machi',f:'Esa guerra no es nuestra: cuidemos las siembras y a los niños.',
    d:['Dos ejércitos de afuera pelean, y los dos quieren nuestras lanzas.','Esa guerra no es nuestra: cuidemos las siembras y a los niños. Que peleen ellos, y que los dos respeten la tierra.']}
};
const VOTOS={
  rey:{t:'Renovar los acuerdos con el rey',d:'Sus parlamentos reconocen la frontera del Biobío.',
    yo:'Mi lof escuchó todas las voces. Queremos que se respeten los acuerdos de los parlamentos, y por eso renovamos la palabra con el rey.',
    fin:'Renovamos la palabra antigua. Ahora hay que estar atentos a que el general también cumpla la suya.'},
  patria:{t:'Buscar un acuerdo con los patriotas',d:'Como Coñoepán. Pero habrá que hablar de la tierra.',
    yo:'Mi lof escuchó todas las voces. No firmaremos con el general: queremos conversar con los patriotas, y que prometan respetar nuestra tierra.',
    fin:'Pensamos parecido a Venancio Coñoepán. Habrá que hablar claro con los patriotas sobre la tierra.'},
  aparte:{t:'No entrar en esa guerra',d:'Como la machi: cuidar el lof y pedir respeto a los dos.',
    yo:'Mi lof escuchó todas las voces. No iremos a esa guerra. Pedimos a los dos ejércitos que respeten nuestra tierra y a nuestra gente.',
    fin:'Nos quedamos a cuidar el lof. No siempre es fácil mantenerse aparte cuando otros pelean cerca.'}
};

/* ---------- Personas de la misión: aparecen solo cuando hacen falta (campo «si») ---------- */
{const MO=0xcf9264,cm=(...a)=>caraL(MO,0x3c2214,...a),R=ESC.realistas,en=(...ms)=>()=>S.stage===8&&ms.includes(pa().m),A=ARAUCO;
  const amigo=vecinoL({h:1.8},{c:0x6a4a3a,c2:0xe8dcc0,poncho:0xb0482e,cara:caraL(0xd69a6c,0x4a2a16,2,0,1,2,2,0,'barba'),pelo:0x3a2a20,edad:'viejo',gorro:{gorro:'bonete',c:0x5a3a28,c2:0xe8dcc0}});
  const costa=mapucheL({h:1.84,cal:.8},{c:0x2a5a78,c2:0xf0ead8,edad:'viejo',cara:cm(2,0,2,2,1),pelo:0xb8b2ae,plata:1,man:1.15});
  const p=(id,name,role,x,z,face,si,look,mas={})=>NPCS.push({id,only:'mapuche',pa:1,name,role,pos:[x,z],face,si,look,...mas});
  p('amigos_p','El capitán de amigos','Mensajero del rey',LOF.x+34,LOF.z+20,-Math.PI/2,en(1),amigo);
  p('mensajero_p','El mensajero patriota','Viene del norte del Biobío',LOF.x+22,LOF.z-34,-.4,en(1),
    soldadoL({h:1.8},{c:0x2b4690,vivos:0xcf3036,solapa:0xcf3036,edad:'joven',cara:caraL(0xe4ae84,0x4a2a16,1,0,0,1,1),pelo:{estilo:'corto',color:0x3a2a22},gorro:bicornioL(ESC.patriotas,0x4a86ea)}));
  p('costa_p','El lonko de la costa','Viene de Arauco',LOF.x-8,LOF.z+30,0,en(1),costa);
  p('werken_p','El werken','Espera a los que llegan',A.x+19,A.z-13,Math.PI/2+.5,en(3),mapucheL({h:1.8},{c:0xd0902c,edad:'joven',cara:cm(1,4,0,2,1)}));
  /* el círculo del parlamento */
  const ve='Estamos por empezar. Habla primero con el werken, a la entrada.',des='Aquí cada uno habla y nadie interrumpe. Así se hace un parlamento.';
  const cir=(id,name,role,a,look)=>p(id,name,role,A.x+Math.sin(a)*6.8,A.z-Math.cos(a)*6.8,-a,en(3,4),look,{antes:ve,say:des});
  cir('lonko_p1','El lonko de la costa','Butalmapu de la costa',-1.05,costa);
  cir('lonko_p2','El lonko de los llanos','Butalmapu de los llanos',-.36,mapucheL({h:1.86,cal:.8},{c:0x7a2a34,edad:'adulto',cara:cm(3,3,4,3,2),plata:1,man:1.15}));
  cir('lonko_p3','El lonko del valle','Escucha antes de hablar',.36,mapucheL({h:1.8,cal:.8},{c:0x3a5a3a,c2:0xe0a030,edad:'viejo',cara:cm(1,2,0,2,0),pelo:0xd0ccc8,plata:1}));
  p('gainza_p','General Gabino Gaínza','Jefe del ejército del rey en Chile',A.x,A.z+6.4,Math.PI,en(3,4),
    soldadoL({h:1.86,cal:.8,weapon:'sword'},{c:0x26365e,vivos:0xc22f3a,solapa:0xc22f3a,edad:'viejo',cara:caraL(0xf0c09c,0x4a3a2a,2,0,1,3,0,0,'patillas'),pelo:{estilo:'corto',color:0xb8b0a8},gorro:bicornioL(R,0xf6f2ea),hombreras:1,faja:{c:0xc22f3a,c2:0xf0c95a}}),
    {antes:ve,say:'Confirmo en nombre del rey los acuerdos de los parlamentos. Que esta paz dure.'});
  p('amigos_p2','El capitán de amigos','Traduce al mapudungun',A.x-2.8,A.z+6,Math.PI-.3,en(3,4),amigo,{antes:ve,say:'Traducir es delicado: una palabra mal dicha puede romper un acuerdo.'});
  p('guardia_p','Guardia del fuerte','Fuerte de Arauco',A.x+5,A.z+16.5,Math.PI,en(3,4),soldadoL({weapon:'sword',h:1.84},{c:0x26365e,vivos:0xc22f3a,solapa:0xc22f3a,cara:caraL(0xe4ae84,0x4a2a16,1,3,0,1,0),pelo:{estilo:'corto',color:0x2a2020},gorro:bicornioL(R,0xf0c04a)}),
    {antes:ve,say:'El fuerte de Arauco es muy antiguo. En un día de parlamento nadie levanta un arma.'});}

/* pone o saca a las personas de la misión según la etapa */
function paGente(){for(const d of NPCS){if(!d.pa)continue;const hay=npcs.some(n=>n.d===d),toca=S.fac==='mapuche'&&d.si();if(toca&&!hay)ponNPC(d);else if(!toca&&hay)removeNPC(d.id);}}
function paEtapa(m){pa().m=m;paGente();if(m===2)paRivales();refreshQuest();save();}

/* ---------- Objetivo, marca «!» y hacia dónde ir ---------- */
const paObj=()=>{const q=pa();return ['Habla con el lonko: hay noticias del norte',`Escucha las cinco voces (${q.v.length}/5)`,'Despeja el camino a Arauco','Habla con el werken, en el parlamento de Arauco','Vuelve con el lonko, en el centro del lof'][q.m];};
const paMarca=id=>{if(!paOn())return false;const q=pa();return id==='lonko'?!q.m||q.m===4:q.m===1?!!VOCES[id]&&!q.v.includes(id):q.m===3&&id==='werken_p';};
function paMeta(){if(!paOn())return null;const q=pa(),de=id=>{const n=NPCS.find(n=>n.id===id);return{x:n.pos[0],z:n.pos[1],name:n.name};};
  if(!q.m||q.m===4)return de('lonko');if(q.m===2)return{x:CORTE.x,z:CORTE.z,name:'Los cuatreros'};if(q.m===3)return de('werken_p');
  return Object.keys(VOCES).filter(k=>!q.v.includes(k)).map(de).sort((a,b)=>Math.hypot(a.x-pl.x,a.z-pl.z)-Math.hypot(b.x-pl.x,b.z-pl.z))[0]||null;}

/* ---------- El camino cortado: rivales del nivel del jugador ---------- */
function paRivales(){if(!paOn()||pa().m!==2||foes.some(f=>f.pa))return;const L=clamp(Math.max(...S.party.map(m=>m.lvl)),5,14);
  [[-3,-3,L,'Cuatrero'],[4,-2,L,'Cuatrero'],[-5,4,L-1,'Hondero'],[5,4,L-1,'Hondero'],[0,3,L,'Cuatrero',1]].forEach(([a,b,l,k,j])=>{spawnFoe(CORTE.x+a,CORTE.z+b,l,k,{jefe:!!j}).pa=1;});}
function paCae(f){if(!f.pa||pa().m!==2||foes.some(o=>o.pa&&o.state!=='down'))return;setTimeout(()=>{if(!playing||!paOn()||pa().m!==2)return;S.reales+=60;gainXP(150);flashBanner('¡Camino libre!','Sigue hasta el fuerte de Arauco');SFX.lvl();paEtapa(3);},1200);}

/* ---------- Conversaciones ---------- */
/* varias personas hablan por turnos: [[nombre, papel, texto], …] */
function escena(l,fin){const [a,...r]=l;openDlg({name:a[0],role:a[1]},[a[2]],()=>r.length?escena(r,fin):fin());}
/* devuelve true si la misión se hizo cargo de la conversación */
function hablaPa(d){if(!paOn())return false;const q=pa();
  if(d.id==='lonko'){
    if(!q.m)openDlg(d,['Mari mari, {n}. Han pasado más de tres años. Es el verano de 1814, y al norte los patriotas y el ejército del rey están en guerra.','El general Gaínza, jefe del ejército del rey, llama a los lonkos a un parlamento en el fuerte de Arauco. Los patriotas también buscan nuestro apoyo.','Esta vez tú llevarás la palabra del lof. Pero antes hay que escuchar a todos: son cinco voces, y no piensan igual.','Un buen werken no inventa: recuerda exactamente lo que cada uno dijo. Escucha con atención, porque en Arauco te lo van a preguntar.'],()=>{paEtapa(1);toast('Misión nueva: El parlamento de Arauco');});
    else if(q.m===4)openDlg(d,['Volviste, {n}. El werken ya me contó: hablaste claro y sin inventar nada.',VOTOS[q.voto]?.fin||VOTOS.aparte.fin,'La tejedora hizo este makuñ para ti. Lo lleva quien sabe escuchar.'],()=>{S.reales+=150;gainXP(300);if(!S.inv.includes('makun_p'))S.inv.push('makun_p');SFX.lvl();flashBanner('¡Misión cumplida!','El parlamento de Arauco');paEtapa(5);toast('Ganaste el Makuñ del parlamento y 150 reales. Póntelo en el inventario');});
    else openDlg(d,[q.m===1?`Todavía faltan voces por escuchar (${q.v.length}/5). Búscalas en el mapa.`:q.m===2?'Unos cuatreros cortaron el camino a Arauco, al sur del lof. ¡Que se rindan!':'Te esperan en Arauco, al suroeste. Lleva bien nuestra palabra.']);
    return true;}
  if(q.m===1&&VOCES[d.id]){const v=VOCES[d.id],nueva=!q.v.includes(d.id);
    openDlg(d,v.d,()=>{if(!nueva)return;q.v.push(d.id);SFX.pick();if(q.v.length<5)toast(`Voces escuchadas: ${q.v.length}/5`);
      if(q.v.length>=5){paEtapa(2);flashBanner('Ya escuchaste a todos','Unos cuatreros cortan el camino a Arauco');}else{refreshQuest();save();}});return true;}
  if(d.id==='werken_p'){openDlg(d,['¡Llegaste, {n}! Los lonkos ya están reunidos. Lo que se dice en un parlamento se guarda en la memoria.','Antes de entrar, muéstrame que recuerdas bien. ¿Quién dijo cada cosa?'],()=>paMemoria());return true;}
  if(d.antes&&q.m===3){openDlg(d,[d.antes]);return true;}
  return false;}

/* ---------- La memoria del werken: tres frases al azar, ¿quién la dijo? ---------- */
function mezcla(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
const paTecla=i=>isTouch?'':`<kbd>${i+1}</kbd> `;
function paMemoria(){const ids=mezcla(Object.keys(VOCES)).slice(0,3);let bien=0;
  const va=k=>{if(k>=3){S.reales+=bien*20;if(bien)gainXP(bien*40);save();return paVoto(bien);}
    const id=ids[k],v=VOCES[id],ops=mezcla([id,...mezcla(Object.keys(VOCES).filter(o=>o!==id)).slice(0,2)]);
    info('La memoria del werken',`Palabra ${k+1} de 3`,`<p style="margin:0">¿Quién dijo esto?</p><p class="tq" style="margin:4px 0">«${esc(v.f)}»</p><p class="tres" style="margin:0 0 6px;min-height:1.4em"></p><div class="tops" style="gap:7px;margin:0">${ops.map((o,i)=>`<button class="opt" style="padding:7px 12px" data-o="${i}">${paTecla(i)}${esc(VOCES[o].quien)}</button>`).join('')}</div>`,()=>va(k+1));
    $('iOk').style.display='none';
    $('iB').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const ok=ops[+b.dataset.o]===id;if(ok)bien++;else b.classList.add('mal');
      $('iB').querySelectorAll('[data-o]').forEach(x=>{x.disabled=true;x.classList.toggle('bien',ops[+x.dataset.o]===id);});tone(ok?1046:330,.12,'triangle',.05);
      $('iB').querySelector('.tres').innerHTML=ok?'<b style="color:#8fe08f">¡Así fue!</b> Ganas 20 reales.':`<b style="color:#ffb0a0">No fue así.</b> Lo dijo: <b>${esc(v.quien)}</b>.`;$('iOk').style.display='';});};
  va(0);}

/* ---------- La decisión: no hay una respuesta correcta ---------- */
function paVoto(bien){const ks=Object.keys(VOTOS);
  info('La palabra del lof',bien===3?'Recordaste todo, palabra por palabra':`Recordaste ${bien} de 3`,`<p style="margin:0 0 6px">¿Qué dirás en el parlamento? <b>No hay una respuesta correcta.</b></p><div class="tops" style="gap:7px;margin:0">${ks.map((k,i)=>`<button class="opt" style="padding:7px 12px" data-v="${k}">${paTecla(i)}<b>${esc(VOTOS[k].t)}</b><br><small>${esc(VOTOS[k].d)}</small></button>`).join('')}</div>`);
  $('iOk').style.display='none';
  $('iB').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{pa().voto=b.dataset.v;save();$('info').classList.add('hide');paused=false;SFX.chest();paParlamento();});}
function paParlamento(){const v=VOTOS[pa().voto],yo=S.name||'Tú';
  /* entra al círculo, frente al general */
  pl.x=ARAUCO.x;pl.z=ARAUCO.z-2.5;pl.y=H(pl.x,pl.z);pl.face=0;camS.yaw=Math.PI+.25;$('toasts').innerHTML='';
  escena([['General Gabino Gaínza','Jefe del ejército del rey en Chile','Lonkos, les hablo en nombre del rey Fernando VII. Vengo a confirmar los acuerdos que hicieron nuestros antepasados en los parlamentos.'],
    ['El capitán de amigos','Traduce al mapudungun','(Repite cada frase en mapudungun. Los lonkos escuchan en silencio hasta el final.)'],
    ['El lonko de la costa','Butalmapu de la costa','Esos acuerdos los conocemos bien. Si el rey los respeta, mi gente los respeta también.'],
    [yo,'Lleva la palabra de su lof',v.yo],
    ['El lonko de los llanos','Butalmapu de los llanos','Se escuchó la palabra de tu lof. Cada uno habla por su gente, y nadie habla por todos.'],
    ['General Gabino Gaínza','Jefe del ejército del rey en Chile','El virrey del Perú manda estos regalos a los lonkos: un bastón de mando y una medalla con la imagen del rey.']],
  ()=>{gainXP(250);SFX.lvl();paEtapa(4);paVerdad();});}
function paVerdad(){info('Lo que pasó de verdad','El parlamento de Arauco, febrero de 1814',`<p>En febrero de 1814 el general realista <b>Gabino Gaínza</b> se reunió con lonkos en el fuerte de Arauco. Ahí confirmó los acuerdos anteriores, y ellos recibieron <b>un bastón de mando y una medalla de Fernando VII</b>. Muchos mapuche apoyaron entonces al rey.</p>
<p><b>¿Por qué?</b> Los parlamentos con España tenían más de 150 años, y los realistas prometían mantener su libertad. Los patriotas también hicieron parlamentos, entre 1811 y 1813. Admiraban a los mapuche, pero querían que todos vivieran bajo un mismo gobierno.</p>
<p><b>No todos pensaban igual.</b> Venancio Coñoepán, por ejemplo, fue aliado de los patriotas.</p>
${pa().voto==='rey'?'':'<p>Tu lof eligió otro camino que los lonkos que pactaron ese día.</p>'}
<p style="opacity:.8">Los diálogos, los mensajeros, los cuatreros y la decisión de tu lof son inventados. El fuerte de verdad está más lejos, junto al mar. Casi todo lo que se sabe lo escribieron españoles y criollos: a los historiadores todavía les falta estudiar mejor la mirada mapuche.</p>
<p style="font-size:12px;opacity:.75">Fuente principal: Lucrecia Enríquez, «La república chilena ante la cuestión indígena (1810-1830)», 2011.</p>`,()=>toast('Vuelve con el lonko del lof'));}
