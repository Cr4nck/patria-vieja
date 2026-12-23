/* =========================================================
   TALCA: viaje, misión «La señal del Maule» y paso a Yerbas Buenas
   S.ta = {m: etapa, v: [vecinos ya consultados]}
   m: 0 sin empezar · 1 preguntar a tres vecinos · 2 rescatar las mulas · 3 encender la señal
      4 volver con Rosario · 5 cruzar el Maule · 6 terminada
   ========================================================= */
const TNOTICIAS=['herrero_t','lavandera_t','vigia_t'];
const ta=()=>{const q=S.ta=S.ta||{};q.m=q.m||0;q.v=q.v||[];return q;};
const TOBJ={0:()=>'Habla con Rosario, en la Plaza de Talca',1:q=>`Pregunta por las mulas en Talca: ${q.v.length}/3`,2:()=>'Rescata las mulas junto al río Claro',3:()=>'Trepa el cerro y enciende la señal',4:()=>'Vuelve con Rosario, en la Plaza de Talca',5:()=>'Habla con el balsero del Maule'};
const talcaObj=()=>{const q=ta();return TOBJ[q.m]?TOBJ[q.m](q):'';};
function talcaMarca(d){const q=ta();return d.id==='rosario'&&(!q.m||q.m===4)||q.m===1&&TNOTICIAS.includes(d.id)&&!q.v.includes(d.id)||d.id==='balsero'&&q.m===5;}
/* hacia dónde ir, mientras el jugador esté en Talca */
function talcaMeta(){const q=ta(),de=id=>{const n=NPCS.find(n=>n.id===id);return{x:n.pos[0],z:n.pos[1],name:n.name};};
  if(!q.m||q.m===4)return de('rosario');if(q.m===1)return TNOTICIAS.filter(i=>!q.v.includes(i)).map(de).sort((a,b)=>Math.hypot(a.x-pl.x,a.z-pl.z)-Math.hypot(b.x-pl.x,b.z-pl.z))[0]||null;
  if(q.m===2)return{x:TASALTO.x,z:TASALTO.z,name:'Las mulas'};if(q.m===3)return{x:TCERRO.x,z:TCERRO.z,name:'La señal'};if(q.m===5)return de('balsero');return null;}
function talcaRivales(){if(ta().m!==2||foes.some(f=>f.talca))return;[[-3,-3,5,'Cuatrero'],[4,-2,5,'Cuatrero'],[-5,4,5,'Hondero'],[2,5,6,'Cuatrero',1]].forEach(([a,b,l,k,j])=>{spawnFoe(TASALTO.x+a,TASALTO.z+b,l,k,{jefe:!!j}).talca=1;});}
function talcaCae(f){if(!f.talca||ta().m!==2||foes.some(o=>o.talca&&o.state!=='down'))return;setTimeout(()=>{if(ta().m!==2)return;ta().m=3;S.reales+=60;gainXP(120);flashBanner('¡Mulas a salvo!','Ahora, avisa desde el cerro');refreshQuest();save();},1200);}
function enciendeSenal(){ta().m=4;SFX.chest();burst(TCERRO.x,H(TCERRO.x,TCERRO.z)+2,TCERRO.z,0xffb040,40,6,1.4);gainXP(100);flashBanner('¡Señal encendida!','Los arrieros la ven desde el camino');toast('Vuelve con Rosario. Desde aquí puedes planear hasta el pueblo');refreshQuest();save();}
function hablaTalca(d){const q=ta();
  if(d.id==='rosario'){
    if(!q.m)return openDlg(d,d.offer,()=>{q.m=1;refreshQuest();save();});
    if(q.m===4)return openDlg(d,d.done,()=>{q.m=5;S.reales+=120;gainXP(200);if(!S.inv.includes('manta_t'))S.inv.push('manta_t');refreshQuest();save();SFX.lvl();
      info('Lo que pasó de verdad','Los arrieros y el camino a Talca',`<p>En 1813 no había camiones ni trenes. Los <b>arrieros</b> llevaban la carga en tropas de mulas y unían Santiago con el sur, pasando por el Maule.</p><p>Ese otoño empezó la guerra. En abril, <b>José Miguel Carrera</b> llegó a Talca y desde ahí preparó al ejército patriota.</p><p style="opacity:.8">Rosario, las mulas robadas y la señal del cerro son inventadas para el juego.</p><p>🧥 Ganaste la <b>Manta de arriero</b> y 120 reales. Póntela en el inventario.</p>`);});
    return openDlg(d,[q.m===5||q.m===6?d.after:q.m===1?`¿Preguntaste por mis mulas? Habla con el herrero, la lavandera del río Claro y el vigía del campamento. (${q.v.length}/3)`:q.m===2?'¿Las tienen junto al río Claro? ¡Corre, antes de que se las lleven!':'¡Mis mulas volvieron solas a la posta! Falta la señal: la pira está arriba del cerro, al oriente.']);}
  if(q.m===1&&TNOTICIAS.includes(d.id)&&!q.v.includes(d.id))return openDlg(d,[d.noticia],()=>{q.v.push(d.id);toast(`Noticias de las mulas: ${q.v.length}/3`);if(q.v.length>=3){q.m=2;talcaRivales();toast('Las tienen en las viñas del poniente, junto al río Claro');}refreshQuest();save();});
  if(d.id==='balsero'&&q.m>=5)return openDlg(d,q.m===6?['¡Volviste! ¿Cruzamos otra vez el Maule?']:d.cruza,cruzaMaule);
  openDlg(d,[d.say]);}
/* La aventura vive en su propia página, en el mismo sitio. Si todavía no está publicada, el balsero espera. */
async function cruzaMaule(){let hay=false;try{hay=(await fetch('amigos/index.html',{method:'HEAD'})).ok;}catch(e){}
  if(!playing)return;
  if(!hay)return info('Balseadero del Maule','El río viene crecido','<p>El balsero mira el agua y niega con la cabeza: hoy no se puede cruzar.</p><p>La aventura de <b>Yerbas Buenas</b> se abrirá aquí pronto.</p>');
  S.pos=[pl.x,pl.z,pl.face];save();
  info('La sorpresa de Yerbas Buenas','Aventura de 5 a 8 minutos, solo o con amigos',`<p>Es de noche, el 26 de abril de 1813. Una columna patriota cruzó el Maule para sorprender un campamento realista en Yerbas Buenas.</p><p>Tu partida queda guardada aquí. En la aventura juegas con un personaje aparte, del bando patriota.</p><div class="tops"><button class="opt" id="irYB">Cruzar a Yerbas Buenas</button></div>`);
  $('irYB').onclick=()=>{location.href='amigos/index.html?desde=talca';};}
/* al volver de la aventura: premio una sola vez por partida */
function talcaPremio(){let ok=false;try{ok=localStorage.getItem('pv3d-yb')==='1';}catch(e){}if(!ok||ta().m!==5)return;ta().m=6;S.reales+=200;gainXP(300);save();refreshQuest();setTimeout(()=>{flashBanner('¡Cruzaste el Maule!','Yerbas Buenas · +200 reales');SFX.lvl();},1500);}
