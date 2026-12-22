/* =========================================================
   PANTALLA: botones, recursos, mapa chico, avisos y tarjetas de historia.
   ========================================================= */
import {MAPA as M,FRENTES,TIPOS,TRABAJOS,FASES,DIFICULTAD,NOCHE,REAL,PREGUNTA,MAX_GENTE} from './datos.js';
import {CUADRAS,zonaDe,aFrente,deFrente} from './mapa.js';
import {paginas} from './manual.js';
import {sonar,estaMudo} from './sonido.js';

export const $=q=>document.querySelector(q);
const svg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="2" aria-hidden="true">${d}</svg>`;
const ICONO={
  viveres:svg('<path d="M12 21V8" stroke="#f2c230"/><path d="M12 9c-3 0-4-2-4-5 3 0 4 2 4 5zm0 0c3 0 4-2 4-5-3 0-4 2-4 5zm0 6c-3 0-5-2-5-5 3 0 5 2 5 5zm0 0c3 0 5-2 5-5-3 0-5 2-5 5z" fill="#f2c230" stroke="#a87a10" stroke-width="1"/>'),
  adobe:svg('<path d="M3 14h9v6H3zM12 14h9v6h-9zM7 7h10v6H7z" fill="#d6a56c" stroke="#7a4a26"/>'),
  cartuchos:svg('<circle cx="8" cy="15" r="5" fill="#aab4c4" stroke="#566"/><circle cx="16" cy="15" r="5" fill="#c4ccd8" stroke="#566"/><circle cx="12" cy="8" r="5" fill="#d8dee8" stroke="#566"/>'),
  gente:svg('<circle cx="12" cy="8" r="4.5" fill="#ffd8b0" stroke="#8a5a34"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7z" fill="#5a8cf5" stroke="#1d3a86"/>'),
  pausa:svg('<path d="M8 5v14M16 5v14" stroke="#fff" stroke-width="4"/>'),seguir:svg('<path d="M7 4l13 8-13 8z" fill="#fff"/>'),
  son:svg('<path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M16.5 8.5a5 5 0 010 7M19 6a9 9 0 010 12" stroke="#fff"/>'),mudo:svg('<path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="M17 9l5 6M22 9l-5 6" stroke="#ff9d8a"/>')};
/* grupos de los botones de abajo; las tropas se agrupan por el lugar donde están */
export const GRUPOS=[...['N','S','E','O'].map(f=>({id:f,nombre:FRENTES[f].corto,frente:f,es:u=>u.T.modo!=='obrero'&&u.tipo!=='ohiggins'&&zonaDe(u.x,u.z)===f})),
  {id:'P',nombre:'Reserva',es:u=>u.T.modo!=='obrero'&&u.tipo!=='ohiggins'&&zonaDe(u.x,u.z)==='P'},{id:'V',nombre:'Vecinos',es:u=>u.T.modo==='obrero'},{id:'H',nombre:"O'Higgins",es:u=>u.tipo==='ohiggins'}];
const num=(n,uno,muchos)=>n+' '+(n===1?uno:muchos).toLowerCase();

export class Pantalla{
  constructor(j){this.j=j;this.clave='';
    $('#recursos').innerHTML=['viveres','adobe','cartuchos','gente'].map(k=>`<div class="rec" data-r="${k}" title="${{viveres:'Víveres: para traer más gente',adobe:'Adobe: para reparar barricadas',cartuchos:'Cartuchos: cada tiro de fusil gasta uno',gente:'Gente en la plaza'}[k]}">${ICONO[k]}<span></span></div>`).join('');
    $('#grupos').innerHTML=GRUPOS.map((g,i)=>`<button data-g="${g.id}" title="Tecla ${i+1}">${g.nombre}<b></b><i></i></button>`).join('');
    this.bg=Object.fromEntries(GRUPOS.map(g=>[g.id,$(`[data-g="${g.id}"]`)]));
    for(const g of GRUPOS)this.bg[g.id].onclick=e=>j.grupo(g,e.shiftKey);
    $('#acciones').onclick=e=>{const b=e.target.closest('button');if(b)j.accion(b.dataset.a,b.dataset.v);};
    $('#bPausa').onclick=()=>j.pausar();$('#bSon').onclick=()=>j.sonido();$('#bVel').onclick=()=>j.velocidad();$('#bAyuda').onclick=()=>this.ayuda();$('#bArenga').onclick=()=>j.arengar();$('#bListo').onclick=()=>j.listo();$('#bZona').onclick=()=>j.zona();
    this.iconos();this.nombres();this.fondoMini();}
  iconos(){$('#bPausa').innerHTML=ICONO.pausa;$('#bSon').innerHTML=estaMudo()?ICONO.mudo:ICONO.son;}

  /* nombres sobre el mapa */
  nombres(){const L=[];for(const f in FRENTES){const [x,z]=deFrente(f,M.trinchera+1,0);L.push([x,3.8,z,`${FRENTES[f].nombre}<small>${FRENTES[f].jefe}</small>`,'']);}
    for(const k in TRABAJOS){const T=TRABAJOS[k];L.push([T.x,5.6,T.z,T.nombre,'']);}
    L.push([17,11,-40,'Iglesia de la Merced','lugar'],[-17,11,96,'Iglesia de San Francisco','lugar'],[13,9,86,'Casa del Pilar de Esquina','lugar'],[-16,9,-31,'Cabildo','lugar'],[0,3,-136,'Salida hacia Santiago','salida']);
    $('#nombres').innerHTML=L.map(l=>`<div class="${l[4]}">${l[3]}</div>`).join('');this.L=L.map((l,i)=>({x:l[0],y:l[1],z:l[2],c:l[4],el:$('#nombres').children[i]}));}
  moverNombres(e,b){const cerca=e.mira.d<115;for(const n of this.L){const p=e.pantalla(n.x,n.y,n.z),v=(n.c==='salida'?b.F.fin==='salida':cerca)&&p.x>-80&&p.x<e.w+80&&p.y>60&&p.y<e.h;n.el.style.display=v?'':'none';if(v)n.el.style.transform=`translate(-50%,-100%) translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;}}

  /* se llama unas 6 veces por segundo */
  refrescar(){const {b,elegidos}=this.j,r=b.rec,F=b.F;
    for(const el of document.querySelectorAll('.rec')){const k=el.dataset.r;el.lastElementChild.textContent=k==='gente'?`${b.gente}/${MAX_GENTE}`:Math.floor(r[k]);el.classList.toggle('poco',k==='cartuchos'&&r[k]<60);}
    $('#fase b').textContent=F.titulo;$('#fase span').textContent=F.fin==='tiempo'?`Quedan ${Math.max(0,Math.ceil(F.dura-b.tf))} segundos`:F.fin==='salida'?(b.salio?`¡Rápido! ${Math.max(0,Math.ceil(25-(b.tf-b.salio)))} segundos · a salvo: ${b.salvados}`:`A salvo: ${b.salvados}`):b.retirada?'¡Se retiran!':b.bandera<99?`¡La bandera de la plaza! ${Math.ceil(b.bandera)}%`:`Enemigos: ${b.rivales.length+b.pend.reduce((s,p)=>s+p.n,0)}`;
    $('#objetivo span').textContent=this.j.pista||F.objetivo;$('#bListo').classList.toggle('oculto',F.fin!=='tiempo');
    const mias=b.mias;for(const g of GRUPOS){const el=this.bg[g.id],us=mias.filter(g.es);el.children[0].textContent=g.id==='H'?(us[0]?Math.ceil(us[0].vida/us[0].max*100)+'%':'—'):us.length;el.classList.toggle('vacio',!us.length);el.classList.toggle('sel',us.length>0&&elegidos.size>0&&us.every(u=>elegidos.has(u)));
      const i=el.children[1];if(g.frente){const q=b.barricadas[g.frente],k=q.vida/q.max;i.style.width=k*100+'%';i.style.background=k>.5?'#5fe07a':k>.25?'#ffd25a':'#ff6a5a';el.classList.toggle('alerta',b.t-(q.golpe??-9)<3||(q.vida<=0&&b.rivales.some(u=>u.frente===g.frente)));}else if(g.id==='H'){i.style.width=(us[0]?us[0].vida/us[0].max*100:0)+'%';}else i.style.width='0';}
    $('#bArenga i').style.height=b.arenga/40*100+'%';this.acciones();this.mini();}

  acciones(){const {b,elegidos}=this.j,us=[...elegidos],obr=us.filter(u=>u.T.modo==='obrero');let h='';
    const B=(a,v,t,s,c='')=>`<button data-a="${a}" data-v="${v}" class="${c}">${t}${s?`<small>${s}</small>`:''}</button>`;
    if(!us.length)h=(b.F.fin==='salida'?B('todos','','¡Todos a la salida!','','oro'):'')+'<div class="quien">Traer a la plaza</div>'+['vecino','infante','granadero','dragon'].map(t=>{const n=b.cola.filter(c=>c.tipo===t).length;return B('traer',t,TIPOS[t].nombre+(n?` (${n} en camino)`:''),TIPOS[t].precio+' víveres',b.rec.viveres<TIPOS[t].precio||b.gente>=MAX_GENTE?'no':'');}).join('');
    else if(obr.length===us.length){const en=q=>obr.every(u=>u.orden?.que===q)?'ya':'';h=`<div class="quien">${num(us.length,'vecino','vecinos')}</div>`+Object.entries(TRABAJOS).map(([k,t])=>B('trabajo',k,t.verbo,'',en(k))).join('')+(b.F.fin==='salida'?B('mandar','fuera','¡A la salida!','','oro'):'')+B('reparar','','Reparar la más dañada','gasta adobe',obr.every(u=>u.orden?.tipo==='reparar')?'ya':'')+B('soltar','','Soltar','','sol');}
    else{const c={};for(const u of us)c[u.tipo]=(c[u.tipo]||0)+1;const k=Object.keys(c);h=`<div class="quien">${k.length>2?us.length+' en total':k.map(t=>t==='ohiggins'?"O'Higgins":num(c[t],TIPOS[t].nombre,TIPOS[t].plural)).join(' y ')}</div>`+(b.F.fin==='salida'?B('mandar','fuera','¡A la salida!','','oro'):'')+['N','S','E','O'].map(f=>B('mandar',f,'Al '+FRENTES[f].corto.toLowerCase())).join('')+B('mandar','P','A la plaza')+B('soltar','','Soltar','','sol');}
    if(h!==this.clave){this.clave=h;$('#acciones').innerHTML=h;}}

  /* ---------- Mapa chico ---------- */
  fondoMini(){const c=this.fondo=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d'),k=v=>v+150;g.fillStyle='#8fbf52';g.fillRect(0,0,300,300);g.fillStyle='#e6c892';g.fillRect(k(-109),k(-109),218,218);g.fillRect(k(-7),0,14,300);g.fillRect(0,k(-7),300,14);g.fillStyle='#b5563a';for(const q of CUADRAS)g.fillRect(k(q[0]),k(q[1]),q[2]-q[0],q[3]-q[1]);}
  mini(){const {b,e}=this.j,c=$('#mini'),g=c.getContext('2d'),k=v=>v+150;g.drawImage(this.fondo,0,0);g.strokeStyle=b.F.sinAgua?'#8a6a44':'#4fb4e6';g.lineWidth=4;g.strokeRect(k(-121),k(-121),242,242);
    for(const f in FRENTES){const [x,z]=deFrente(f,M.trinchera,0),q=b.barricadas[f],w=FRENTES[f].dx?5:18,h=FRENTES[f].dx?18:5;g.fillStyle=q.vida<=0?'#3a2a26':b.t-(q.golpe??-9)<2&&b.t%.6<.3?'#fff':'#f6d98a';g.fillRect(k(x)-w/2,k(z)-h/2,w,h);}
    if(b.F.fin==='salida'){g.strokeStyle='#ffd25a';g.lineWidth=5;g.beginPath();g.arc(150,k(-136),9,0,7);g.stroke();}
    for(const u of b.unidades){if(u.fuera)continue;const r=/canon|ohig/.test(u.tipo)?6:4;g.fillStyle=u.tipo==='ohiggins'?'#fff':u.bando==='R'?'#e0202c':u.T.modo==='obrero'?'#ffd25a':'#1f52e0';g.beginPath();g.arc(k(u.x),k(u.z),r,0,7);g.fill();}
    const P=[[0,60],[e.w,60],[e.w,e.h],[0,e.h]].map(p=>e.suelo(...p));if(P.every(Boolean)){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](k(p.x),k(p.z)));g.closePath();g.stroke();}}

  aviso(t,mal,seg=3.2){const d=document.createElement('div');d.textContent=t;if(mal)d.className='mal';const A=$('#avisos');A.append(d);while(A.children.length>2)A.firstChild.remove();setTimeout(()=>d.remove(),seg*1000);}

  /* ---------- Tarjetas ---------- */
  carta(h,c=''){$('#carta').className=c;$('#carta').innerHTML=`<section class="${c}">${h}</section>`;$('#carta').scrollTop=0;return $('#carta');}
  cerrar(){$('#carta').className='vacia';$('#carta').innerHTML='';}
  /* conecta los botones de una tarjeta: data-b → función */
  botones(f){$('#carta').onclick=e=>{const b=e.target.closest('[data-b]');if(b){sonar('toque');f(b.dataset.b,b);}};}
  inicio(guardada){return new Promise(ok=>{const ver=()=>{this.carta(`<h1>Rancagua <em>1814</em></h1><p>Defiende la plaza junto a O'Higgins durante dos días. Cuida cuatro trincheras, junta lo que falta y saca a tu gente de ahí.</p>
      ${guardada?`<div class="fila" style="margin-bottom:14px"><button class="btn oro" data-b="seguir">Continuar: ${FASES[guardada.fase].titulo}</button></div>`:''}
      <div class="fila">${Object.entries(DIFICULTAD).map(([k,d])=>`<button class="op" data-b="${k}">${d.nombre}<small>${d.texto}</small></button>`).join('')}</div>
      <button class="btn oro" data-b="manual" style="margin-top:14px">Cómo se juega</button>
      <p class="nota">Una partida dura unos 15 minutos y se guarda sola en cada etapa. Evento especial, aparte del juego Patria Vieja. Personajes: KayKit Adventurers (CC0). O'Higgins: modelo creado con <a href="https://www.meshy.ai" target="_blank" rel="noopener">Meshy</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>), adaptado.</p>`,'inicio');this.botones(k=>{if(k==='manual')return this.manual(ver,'Volver al inicio');this.cerrar();ok(k);});};ver();});}
  fase(F){return new Promise(ok=>{this.carta(`<div class="hora">${F.hora}</div><h2>${F.titulo}</h2><p>${F.historia}</p><p class="consejo">${F.consejo}</p>${F.eleccion?`<div class="fila">${NOCHE.map(n=>`<button class="op" data-b="${n.id}">${n.titulo}<small>${n.texto}</small></button>`).join('')}</div>`:`<div class="fila"><button class="btn" data-b="">${F.fin==='tiempo'?'Preparar la defensa':'¡A sus puestos!'}</button></div>`}`);this.botones(k=>{this.cerrar();ok(k);});});}
  /* el manual sirve desde el inicio y en medio de la partida (ahí la deja en pausa) */
  manual(alCerrar,pie){const P=paginas(matchMedia('(pointer:coarse)').matches);let n=0;
    const ver=()=>{this.carta(`<nav aria-label="Páginas del manual">${P.map(([t],i)=>`<button data-b="p${i}"${i===n?' aria-current="page"':''}>${t}</button>`).join('')}</nav><h2>${P[n][0]}</h2>${P[n][1]}<div class="fila pie">${n?'<button class="btn gris" data-b="menos">Anterior</button>':''}${n<P.length-1?'<button class="btn" data-b="mas">Siguiente</button>':''}<button class="btn oro" data-b="cerrar">${pie}</button>${this.j.activa?'<button class="btn gris" data-b="menu">Salir al inicio</button>':''}</div>`,'manual');
      const a=$('#carta nav [aria-current]'),v=a.parentElement;v.scrollLeft=a.offsetLeft-(v.clientWidth-a.offsetWidth)/2;};
    ver();this.botones(k=>{if(k==='cerrar'||k==='menu'){this.cerrar();alCerrar(k);return;}n=k==='mas'?n+1:k==='menos'?n-1:+k[1];ver();});}
  ayuda(){if(!this.j.activo)return;this.j.congelar(true);this.j.activa=true;this.manual(k=>{this.j.activa=false;k==='menu'?this.j.menu():this.j.congelar(false);},'Seguir jugando');}
  derrota(b){return new Promise(ok=>{const F=b.F;this.carta(`<div class="hora">${F.hora}</div><h2>${b.fin==='ohiggins'?"O'Higgins cayó herido":'Tomaron la plaza'}</h2><p>${b.fin==='ohiggins'?'Sin su jefe, la defensa se desarma. Cuando le quede poca vida, llévalo a la plaza a descansar.':'Los realistas bajaron la bandera. Deja siempre una reserva cerca de la plaza y manda vecinos a reparar.'}</p><p class="consejo">Si lo intentas de nuevo, partes desde el comienzo de esta etapa con más víveres y cartuchos.</p><div class="fila"><button class="btn oro" data-b="otra">Intentar de nuevo</button><button class="btn gris" data-b="menu">Volver al inicio</button></div>`);this.botones(k=>{this.cerrar();ok(k);});});}
  final(b){const n=b.salvados,est=n>=35?3:n>=18?2:1;return new Promise(ok=>{this.carta(`<div class="estrellas" aria-label="${est} de 3 estrellas">${'★'.repeat(est)}<i>${'★'.repeat(3-est)}</i></div><h2>¡Rompiste el cerco!</h2><p>O'Higgins y los suyos galopan hacia el norte. La plaza se perdió, pero la historia sigue.</p><div class="cifras"><div><b>${n}</b>a salvo</div><div><b>${b.cuenta.rechazados}</b>enemigos rechazados</div><div><b>${b.cuenta.cañones}</b>cañones clavados</div></div><div class="fila"><button class="btn" data-b="real">Lo que pasó de verdad</button></div>`);
    this.botones((k,el)=>{if(k==='real'){this.carta(`<h2>Lo que pasó de verdad</h2>${REAL.map(([t,x])=>`<h3>${t}</h3><p>${x}</p>`).join('')}<div class="fila"><button class="btn" data-b="preg">Una pregunta</button></div>`);}
      else if(k==='preg')this.carta(`<h2>${PREGUNTA.texto}</h2><div class="fila">${PREGUNTA.opciones.map((o,i)=>`<button class="op" data-b="r${i}">${o}</button>`).join('')}</div><p id="resp" class="consejo oculto" style="margin-top:14px"></p><div class="fila"><button class="btn oro oculto" data-b="otra">Jugar otra vez</button></div>`);
      else if(k[0]==='r'){const bien=+k[1]===PREGUNTA.buena;for(const o of document.querySelectorAll('.op')){o.disabled=true;o.classList.add(+o.dataset.b[1]===PREGUNTA.buena?'bien':'mal');}const r=$('#resp');r.textContent=bien?PREGUNTA.bien:PREGUNTA.mal;r.classList.remove('oculto');$('[data-b=otra]').classList.remove('oculto');sonar(bien?'clavado':'no');}
      else{this.cerrar();ok();}});});}
}
