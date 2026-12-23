/* =========================================================
   INICIO Y FICHA DEL JUGADOR.
   Inicio: tu personaje al centro, dos botones grandes (Jugar y Con amigos) y cuatro accesos con dibujo.
   La hoja (#hojaP) es un panel al lado del personaje que sirve para la ficha, los personajes guardados y jugar con amigos.
   La ficha se arma solo con lo que ya está guardado en la partida, y no sale de este aparato.
   ========================================================= */
/* usa otra partida guardada como si fuera la actual, sin empezar a jugarla */
const conPartida=(d,f)=>{const v=S;S=Object.assign(fresh(d.fac),d);ensureGear();try{return f();}finally{S=v;}};
function borrarSlot(n){try{localStorage.removeItem('pv3d-save-'+n);}catch(e){}}
const claseDe=d=>CLASSES[d.cls].n[d.fac][d.gen==='f'?1:0];
const CARA_F={};
const caraDe=d=>{const L=aspectoDe(d),k=JSON.stringify([d.fac,d.cls,d.gen,d.ap,d.eq]);return CARA_F[k]||(CARA_F[k]=fotoLisa(L.liso,'cara',128));};

/* ---------- Dibujos propios ---------- */
const DIB={
  jugar:'<path d="M7 4.5v15l13-7.5z" fill="currentColor"/>',
  amigos:'<circle cx="8.5" cy="8" r="3.6" fill="#fff"/><path d="M2 20c0-4.4 2.8-7 6.5-7s6.5 2.6 6.5 7z" fill="#fff"/><circle cx="16.8" cy="9" r="3" fill="#d6ffe4"/><path d="M16 19.9h6c0-3.9-2-6.2-5.2-6.2-.8 0-1.5.1-2.1.4 1 1.4 1.4 3.3 1.3 5.8z" fill="#d6ffe4"/>',
  album:'<path d="M3 5c3.5-1.3 6.5-1 9 1v14c-2.5-2-5.5-2.3-9-1z" fill="#fff"/><path d="M21 5c-3.5-1.3-6.5-1-9 1v14c2.5-2 5.5-2.3 9-1z" fill="#ffe3b0"/><path d="M5.5 9c1.6-.4 3-.3 4.3.3M5.5 12.5c1.6-.4 3-.3 4.3.3" stroke="#b0402c" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M15 3.8v6.7l1.7-1.3 1.7 1.3V4z" fill="#c8402f"/>',
  gente:'<ellipse cx="12" cy="16" rx="10.5" ry="3.6" fill="#ffe3b0"/><path d="M6.5 15.5c0-6 1.5-9 5.5-9s5.5 3 5.5 9c-3 1.5-8 1.5-11 0z" fill="#fff0cf"/><path d="M6.5 13c3 1.5 8 1.5 11 0v2.6c-3 1.5-8 1.5-11 0z" fill="#c8402f"/>',
  ajustes:'<path d="M10.3 2h3.4l.5 2.8 1.9.8 2.4-1.6 2.4 2.4-1.6 2.4.8 1.9 2.9.6v3.4l-2.9.5-.8 1.9 1.6 2.4-2.4 2.4-2.4-1.6-1.9.8-.5 2.9h-3.4l-.5-2.9-1.9-.8-2.4 1.6-2.4-2.4 1.6-2.4-.8-1.9L1.1 14.7v-3.4l2.9-.6.8-1.9-1.6-2.4L5.6 4 8 5.6l1.9-.8z" transform="translate(1.2 -.7) scale(.9)" fill="#fff"/><circle cx="12" cy="11" r="3.4" fill="#5d6f9a"/>',
  ayuda:'<path d="M9.5 3h5l1 2.5h-7z" fill="#fff"/><path d="M7.5 6h9l-1.3 12H8.8z" fill="#ffe9a8"/><path d="M12 8.5c2 2.3 2.4 3.6 2.4 4.8a2.4 2.4 0 0 1-4.8 0c0-1.2.4-2.5 2.4-4.8z" fill="#f08a24"/><path d="M8 18.5h8V21H8z" fill="#fff"/>',
  bandera:'<path d="M6 3v18" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M7 4c4-1.5 7 1.5 12 0v8.5c-5 1.5-8-1.5-12 0z" fill="#fff"/>',
  estrella:'<path d="m12 2.5 2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8z" fill="#fff"/>',
  libro:'<path d="M3 5.5c3.5-1.3 6.5-1 9 1v13c-2.5-2-5.5-2.3-9-1zM21 5.5c-3.5-1.3-6.5-1-9 1v13c2.5-2 5.5-2.3 9-1z" fill="#fff" stroke="#0003"/>',
  pluma:'<path d="M20.5 3C12 3.5 7 8 6 15.5L3.5 21l1.6.5L7.8 17C15 16.5 20 12 20.5 3z" fill="#fff"/>',
  mito:'<path d="M12 2.5c1 3.5 6 5.5 6 11a6 6 0 0 1-12 0c0-2.4 1.2-3.8 2.2-5 .3 1.5.9 2.3 1.8 2.8C9.6 8 10.3 5 12 2.5z" fill="#fff"/>',
  busca:'<path d="M5 3h14v16l-2.3 2-2.4-1.8L12 21l-2.3-1.8L7.3 21 5 19z" fill="#fff"/><circle cx="12" cy="9" r="2.6" fill="#0007"/><path d="M7.8 16c.3-2.7 2-3.7 4.2-3.7s3.9 1 4.2 3.7z" fill="#0007"/>',
  cofre:'<path d="M3 11c0-4 2-6 4.5-6h9C19 5 21 7 21 11z" fill="#fff"/><path d="M3 12.3h18V20H3z" fill="#fff"/><path d="M10 10.5h4v5h-4z" fill="#0008"/>',
  ave:'<path d="M1.5 8.5C6 6 9.5 8 12 12c2.5-4 6-6 10.5-3.5-4 .3-6.5 3-8 7.5L12 19l-2.5-3c-1.5-4.5-4-7.2-8-7.5z" fill="#fff"/>',
  farol:'<path d="M9.5 3h5l1 3h-7zM7.5 7h9L15 18H9zM8 19h8v2H8z" fill="#fff"/>',real:'<circle cx="12" cy="12" r="9" fill="#ffd25a"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#a87414" stroke-width="1.5"/><path d="M12 8v8M8.5 12h7" stroke="#a87414" stroke-width="1.8"/>'};
const dib=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${DIB[k]}</svg>`;
/* medalla con forma de escarapela: cinta plisada, como las que se prendían en la ropa y el sombrero */
const PLIEGUES=(()=>{let s='';for(let i=0;i<16;i++){const a=i*Math.PI/8;s+=`<circle cx="${(32+22*Math.cos(a)).toFixed(1)}" cy="${(28+22*Math.sin(a)).toFixed(1)}" r="5.4"/>`;}return s;})();
const medalla=(ic,c)=>`<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M20 44 14 71l9-5 6 6 4-24zM44 44l6 27-9-5-6 6-4-24z" fill="${c}"/><path d="M20 44 14 71l9-5 6 6 4-24zM44 44l6 27-9-5-6 6-4-24z" fill="#0002"/><g fill="${c}">${PLIEGUES}</g><circle cx="32" cy="28" r="22" fill="${c}"/><circle cx="32" cy="28" r="19" fill="#fff6dc"/><circle cx="32" cy="28" r="15.5" fill="${c}"/><circle cx="32" cy="28" r="15.5" fill="#0002"/><g transform="translate(21 17) scale(.917)">${DIB[ic]}</g></svg>`;

/* ---------- Medallas: se calculan de la partida, no se guardan aparte. v = [cuánto llevas, cuánto se necesita] ---------- */
const MEDALLAS=[
  {t:'Primer capítulo',ic:'bandera',c:'#d8433f',d:'Termina la primera misión de tu historia.',v:d=>[d.stage,5]},
  {t:'Historia completa',ic:'estrella',c:'#e09a1c',d:'Termina toda la historia de tu bando.',v:d=>[d.stage,8]},
  {t:'Curioso',ic:'pluma',c:'#2f8fd0',d:'Descubre 10 fichas de historia.',v:d=>[d.fichas.length,10]},
  {t:'Gran historiador',ic:'libro',c:'#8a5ad8',d:'Completa el álbum de historia.',v:d=>[d.fichas.length,FICHAS.length]},
  {t:'Los cuatro mitos',ic:'mito',c:'#e0662a',d:'Vence a los cuatro mitos de Chile.',v:d=>[(d.myths||[]).length,WBOSS.length]},
  {t:'Se busca',ic:'busca',c:'#8a6238',d:'Cumple todos los encargos del cartel «Se busca».',v:d=>[(d.bounties||[]).length,BOUNTIES.length]},
  {t:'Buscatesoros',ic:'cofre',c:'#2f9a5c',d:'Abre 10 cofres.',v:d=>[d.chests.length,10]},
  {t:'Como el cóndor',ic:'ave',c:'#3d62c8',d:'Planea por todos los aros de un vuelo.',v:d=>[(d.vuelo?1:0)+(d.vuelos||[]).length,1]}];
function misionesDe(d){const L=[d.stage>=5,d.stage>=8,d.side===2,!!d.ta&&d.ta.m>=5];if(d.fac==='mapuche')L.push(!!d.pa&&d.pa.m>=5);return[L.filter(Boolean).length,L.length];}

/* ---------- Hoja al lado del personaje ---------- */
function abrirHoja(t,sub,color,html){$('hjT').textContent=t;$('hjS').textContent=sub||'';$('hojaP').style.setProperty('--c',color);$('hjB').innerHTML=html;$('hjB').scrollTop=0;$('title').classList.add('hide');$('hojaP').classList.remove('hide');VISTA.panel=$('hojaP').firstElementChild;tone(620,.05,'triangle',.04);}
function cerrarHoja(){$('hojaP').classList.add('hide');$('title').classList.remove('hide');VISTA.panel=$('cont');}
$('hjX').onclick=()=>{cerrarHoja();showContinue();};girable($('hojaP'));
addEventListener('keydown',e=>{if(e.code==='Escape'&&!$('hojaP').classList.contains('hide')){e.preventDefault();$('hjX').click();}});

function abrirFicha(d){d=conPartida(d,()=>S);const m0=d.party[0],nec=xpNeed(m0.lvl),F=FAC[d.fac],ve=MEDALLAS.map(m=>{const [a,b]=m.v(d);return{...m,a:Math.min(a,b),b,ok:a>=b};});
  let sel=0,mejor=-1;ve.forEach((m,i)=>{const p=m.ok?-1:m.a/m.b;if(p>mejor){mejor=p;sel=i;}});
  const num=(ic,v,t,de)=>`<div class="nu"><i>${dib(ic)}</i><b>${v}${de?`<small>/${de}</small>`:''}</b><span>${t}</span></div>`,[mi,mt]=misionesDe(d),ms=d.myths||[];
  const armas=conPartida(d,()=>{fotosRopa([d.eq.a]);return[[fotoArma(d.eq.w),wName(d.eq.w,d.fac),'Arma'],[FOTO[claveRopa(d.eq.a)]||'',armorName(d.eq.a,d.fac),'Armadura']];});
  abrirHoja(d.name||'Tu personaje',`${claseDe(d)} · ${F.name}`,F.color,`<div class="niv"><b>Nivel ${m0.lvl}</b><div class="xpb"><i style="width:${Math.min(100,m0.xp/nec*100)}%"></i></div><span>${nec-m0.xp} para subir</span></div>
    <h4>Medallas <span>${ve.filter(m=>m.ok).length} de ${ve.length}</span></h4><div class="mds">${ve.map((m,i)=>`<button class="md${m.ok?' gano':''}" data-m="${i}" aria-label="${esc(m.t)}${m.ok?', ganada':''}">${medalla(m.ic,m.c)}</button>`).join('')}</div><div class="mdd" id="hjM"></div>
    <h4>Tu aventura</h4><div class="nus">${num('bandera',mi,'Misiones',mt)+num('libro',d.fichas.length,'Fichas',FICHAS.length)+num('busca',(d.bounties||[]).length,'Encargos',BOUNTIES.length)+num('cofre',d.chests.length,'Cofres',CHESTS.length)+num('farol',d.faroles.length,'Faroles',FAROLES.length)+num('real',d.reales,'Reales')}</div>
    <h4>Mitos vencidos <span>${ms.length} de ${WBOSS.length}</span></h4><div class="mts">${WBOSS.map(w=>{const ok=ms.includes(w.myth);return `<div class="mt${ok?' gano':''}"><i>${MYTHPOW[w.myth].ic}</i><span>${ok?esc(w.name.split(',')[0]):'Por descubrir'}</span></div>`;}).join('')}</div>
    <h4>Llevas puesto</h4><div class="eqs">${armas.map(([f,n,t])=>`<div><img src="${f}" alt=""><span><small>${t}</small>${esc(n)}</span></div>`).join('')}</div>
    ${d.party.length>1?`<h4>Tu equipo</h4><div class="eqs">${d.party.slice(1).map(m=>`<div><img src="${PORT[m.id]||''}" alt=""><span><small>Nivel ${m.lvl}</small>${esc(KIT[m.id].name)}</span></div>`).join('')}</div>`:''}
    <p class="ex">Esta ficha es solo para ti: nadie más la puede ver.</p>`);
  const pon=i=>{const m=ve[i];$('hjM').innerHTML=`<div><b>${esc(m.t)}</b><p>${esc(m.d)}</p></div><strong>${m.ok?'¡Ganada!':`${m.a} de ${m.b}`}</strong>`;$('hjB').querySelectorAll('.md').forEach((b,j)=>b.classList.toggle('on',j===i));};pon(sel);
  $('hjB').querySelectorAll('.md').forEach(b=>b.onclick=()=>{pon(+b.dataset.m);tone(620,.04,'triangle',.03);});}

function abrirPartidas(){const L=[1,2,3].map(loadSlot);
  abrirHoja('Tus personajes','Puedes tener hasta tres','#2f6fd0',L.map((d,i)=>d?`<div class="pj${i+1===ELEGIDA?' on':''}" style="--c:${FAC[d.fac].color}"><button class="pjb" data-s="${i+1}"><img src="${caraDe(d)}" alt=""><span><b>${esc(d.name||'Tu personaje')}</b>${esc(claseDe(d))} · Nivel ${d.party[0].lvl}<small>${esc(FAC[d.fac].name)}</small></span></button><button class="bo" data-b="${i+1}">Borrar</button></div>`:`<button class="pj nu" data-n="${i+1}"><b>+</b>Nuevo personaje</button>`).join(''));
  const B=$('hjB');B.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ELEGIDA=+b.dataset.s;tone(659,.08);cerrarHoja();showContinue();});
  B.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{SLOT=+b.dataset.n;tone(523,.1);cerrarHoja();showNew(true);});
  B.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{if(!b.dataset.arm){b.dataset.arm=1;b.textContent='¿Seguro?';b.classList.add('ya');return;}borrarSlot(+b.dataset.b);if(+b.dataset.b===ELEGIDA)ELEGIDA=0;cerrarHoja();showContinue();if(anySlot())abrirPartidas();});}

function abrirAmigos(d){abrirHoja('Con amigos','Se juega por internet','#2fa860',`<p class="ex gr">Pónganse de acuerdo en un código y escríbanlo todos igual. Así se encuentran en la misma sala.</p><label class="cod" for="hjC">Código de la sala</label><input id="hjC" maxlength="24" placeholder="Por ejemplo: copihue" autocomplete="off" autocapitalize="off"><button class="gran verde" id="hjV">${dib('amigos')}<span><b>Entrar a la sala</b><small id="hjQ"></small></span></button><button class="opt" id="hjP">Ir a la sala pública</button><p class="ex">En la sala pública te encuentras con cualquier jugador, y los demás ven el nombre de tu personaje. No hay chat: solo frases ya escritas.</p>`);
  const C=$('hjC'),pinta=()=>{const s=limpiaSala(C.value);$('hjV').disabled=!s;$('hjQ').textContent=s?`Sala «${s}»`:'Primero escribe el código';};C.value=PV_MODO.sala;pinta();C.oninput=pinta;C.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')$('hjV').click();};
  $('hjV').onclick=()=>{const s=limpiaSala(C.value);if(s)jugar(d,true,s);};$('hjP').onclick=()=>jugar(d,true,'');}
function modo(enLinea,sala){PV_MODO.enLinea=enLinea;if(enLinea)PV_MODO.sala=sala;try{localStorage.setItem('pv_modo',JSON.stringify(PV_MODO));}catch(e){}}
function jugar(d,enLinea,sala){modo(enLinea,sala);SLOT=ELEGIDA;tone(659,.1);$('hojaP').classList.add('hide');cerrarVista();S=Object.assign(fresh(d.fac),d);startGame(d.fac,true);}

/* ---------- Inicio ---------- */
let ELEGIDA=0,invitado=PV_INVITA;
function showContinue(){const el=$('cont'),slots=[1,2,3].map(loadSlot);
  if(!slots.some(Boolean)){SLOT=1;el.classList.add('hide');if(VISTA.on)cerrarVista();showNew(true);return;}
  if(!slots[ELEGIDA-1])ELEGIDA=slots[SLOT-1]?SLOT:slots.findIndex(Boolean)+1;showNew(false);
  const d=slots[ELEGIDA-1],m=d.party[0],F=FAC[d.fac],acc=(id,ic,t,c,n)=>`<button class="acc" id="${id}" style="--c:${c}"><i>${dib(ic)}</i>${t}${n?`<em>${n}</em>`:''}</button>`;
  el.innerHTML=`<button class="yo" id="tFicha" style="--c:${F.color}"><img src="${caraDe(d)}" alt=""><span><b>${esc(d.name||'Tu personaje')}</b><span class="xpb"><i style="width:${Math.min(100,m.xp/xpNeed(m.lvl)*100)}%"></i></span><small>Nivel ${m.lvl} · Ver mi ficha</small></span></button>
    <button class="gran" id="tJugar">${dib('jugar')}<span><b>Jugar</b><small>${esc(F.obj[d.stage]||'Sigue tu aventura')}</small></span></button>
    ${hayLinea()?`<button class="gran verde" id="tAmigos">${dib('amigos')}<span><b>Con amigos</b></span></button>`:''}
    <div class="accs">${acc('tAlbum','album','Álbum','#c8402f',`${d.fichas.length}/${FICHAS.length}`)+acc('tGente','gente','Personajes','#2f6fd0')+acc('tAj','ajustes','Ajustes','#5d6f9a')+acc('tAyuda','ayuda','Ayuda','#8a4fd0')}</div>`;
  if(VISTA.on!=='titulo'){VISTA.giro=.12;VISTA.cerca=VISTA.k=0;}else VISTA.ch.dispose(),VISTA.ch=null;verVista('titulo',d.fac,aspectoDe(d),el);
  $('tFicha').onclick=()=>abrirFicha(d);$('tJugar').onclick=()=>jugar(d,false);$('tGente').onclick=abrirPartidas;$('tAj').onclick=openAj;$('tAyuda').onclick=showHelp;$('tAlbum').onclick=()=>conPartida(d,showAlbum);
  if($('tAmigos'))$('tAmigos').onclick=()=>abrirAmigos(d);
  /* quien llega por un link con ?sala= ve de inmediato la entrada a esa sala */
  if(invitado&&hayLinea()){invitado=false;setTimeout(()=>abrirAmigos(d));}}
function showNew(v){$('title').classList.toggle('choosing',v);$('title').classList.toggle('heroe',!v);$('newWrap').classList.toggle('hide',!v);$('newBack').classList.toggle('hide',!v||!anySlot());$('cont').classList.toggle('hide',v);if(v&&VISTA.on==='titulo')cerrarVista();}
$('newBack').onclick=()=>showContinue();girable($('title'));
