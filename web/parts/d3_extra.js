/* =========================================================
   CONTROLES CONFIGURABLES · BLOQUEO · ÁRBOL DE HABILIDADES
   MAESTROS DE ENTRENAMIENTO · JEFES DE MUNDO (en grupo)
   ========================================================= */

/* ---------- Teclas ---------- */
const ACTIONS=[['up','Avanzar','KeyW'],['down','Retroceder','KeyS'],['left','Izquierda','KeyA'],['right','Derecha','KeyD'],
  ['atk','Atacar','Mouse0'],['block','Bloquear / escudo','Mouse2'],
  ['s1','Habilidad 1 (de tu clase)','Digit1'],['s2','Habilidad 2 (definitiva)','Digit2'],['s3','Habilidad 3 (poder de mito)','Digit3'],['s4','Habilidad 4 (poder de mito)','Digit4'],
  ['p1','Cambiar al personaje 1','KeyZ'],['p2','Cambiar al personaje 2','KeyX'],['p3','Cambiar al personaje 3','KeyC'],
  ['dodge','Esquivar / correr','ShiftLeft'],['jump','Saltar / planear','Space'],['talk','Hablar / abrir','KeyF'],
  ['map','Mapa','KeyM'],['tree','Árbol de habilidades','KeyK'],['menu','Menú y pausa','KeyP']];
const BIND_DEF=Object.fromEntries(ACTIONS.map(a=>[a[0],a[2]]));
let BIND=Object.assign({},BIND_DEF);
try{const b=JSON.parse(localStorage.getItem('pv3d-keys')||'{}');for(const k in b)if(k in BIND_DEF&&typeof b[k]==='string'&&b[k].length<24)BIND[k]=b[k];}catch(e){}
const held=a=>!!keys[BIND[a]];
const isKey=(a,code)=>BIND[a]===code||(a==='dodge'&&BIND.dodge==='ShiftLeft'&&code==='ShiftRight');
function keyName(c){if(!c)return '—';if(c==='Mouse0')return 'Clic izq.';if(c==='Mouse2')return 'Clic der.';if(c==='Mouse1')return 'Clic rueda';
  if(/^Key/.test(c))return c.slice(3);if(/^Digit/.test(c))return c.slice(5);
  return {Space:'Espacio',ShiftLeft:'Shift',ShiftRight:'Shift der.',ControlLeft:'Ctrl',ControlRight:'Ctrl der.',AltLeft:'Alt',Tab:'Tab',CapsLock:'Bloq Mayús',
    ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:'Enter',Backquote:'º',Minus:'-',Equal:'=',Comma:',',Period:'.',Semicolon:'Ñ'}[c]||c;}
let rebinding=null;
function saveBinds(){try{localStorage.setItem('pv3d-keys',JSON.stringify(BIND));}catch(e){}refreshKeyHints();}
function refreshKeyHints(){const s=(id,a)=>{const el=$(id)&&$(id).querySelector('.kk');if(el)el.textContent=keyName(BIND[a]);};s('bAtk','atk');s('bBlock','block');if(S.fac)drawSbar();}
function closeKeys(){rebinding=null;$('keysP').classList.add('hide');paused=false;if(!isTouch)$('lock').classList.remove('hide');}
function openKeys(){paused=true;if(document.pointerLockElement)document.exitPointerLock();rebinding=null;drawKeys();$('keysP').classList.remove('hide');}
function drawKeys(){
  $('kB').innerHTML=sensFila()+ACTIONS.map(([a,n])=>`<div class="it krow"><div class="tx"><b>${esc(n)}</b></div><button class="${rebinding===a?'ok':'opt'}" data-k="${a}">${rebinding===a?'Presiona una tecla…':esc(keyName(BIND[a]))}</button></div>`).join('')
    +'<p class="sub" style="margin-top:10px">Toca un botón y luego presiona la tecla o el botón del mouse que quieras. Esc cancela. Las flechas siempre sirven para moverse.</p>';
  sensLista($('kB'));$('kB').querySelectorAll('[data-k]').forEach(b=>b.onclick=e=>{e.stopPropagation();rebinding=b.dataset.k;drawKeys();});}
function setBind(code){const a=rebinding;rebinding=null;if(!a)return;
  for(const k in BIND)if(BIND[k]===code&&k!==a)BIND[k]=BIND[a];/* si la tecla ya estaba en uso, se intercambian */
  BIND[a]=code;saveBinds();drawKeys();tone(740,.08,'triangle',.04);}
addEventListener('keydown',e=>{if(!rebinding)return;e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape'){rebinding=null;drawKeys();return;}setBind(e.code);},true);
addEventListener('mousedown',e=>{if(!rebinding)return;if(e.target.closest&&e.target.closest('[data-k]'))return;e.preventDefault();e.stopImmediatePropagation();setBind('Mouse'+e.button);},true);
addEventListener('contextmenu',e=>{if(playing||rebinding)e.preventDefault();});

/* ---------- Bloqueo (clic derecho): distinto según la clase ---------- */
const BLOCKS={
  guerrero:{n:'Escudo',d:'Bloquea de frente casi todo el daño. Cada golpe gasta un poco de energía.',front:1,red:.85,cost:12,drain:0,col:0x8ab8ff},
  cazador:{n:'Parada',d:'Desvía con el arma. Si bloqueas justo antes del golpe, haces una parada perfecta y el rival queda aturdido.',front:1,red:.55,cost:8,drain:0,parry:.35,col:0xffd27a},
  hierbatero:{n:'Barrera de hierbas',d:'Una burbuja que protege por todos lados, pero gasta energía mientras la mantienes.',front:0,red:.6,cost:4,drain:11,col:0x8af08a}
};
const blk={on:false,t:0,mesh:null,contra:0};
function blockInfo(){const b=Object.assign({},BLOCKS[S.cls]||BLOCKS.guerrero);b.red=Math.min(.95,b.red+TS('block'));if(b.parry)b.parry+=TS('parry');b.drain*=1-TS('drain');return b;}
function updBlock(dt){const m=activeM();const want=(held('block')||keys.__blk)&&playing&&!paused&&pl.ground&&pl.dash<=0&&pl.stam>2&&m&&m.hp>0;
  const c=activeC();
  if(want&&!blk.on){blk.on=true;blk.t=0;c.play('Block',{once:true,speed:1.2,lock:.25});tone(330,.06,'triangle',.03);}
  if(!want&&blk.on){blk.on=false;}
  if(blk.on){blk.t+=dt;const b=blockInfo();pl.stam=Math.max(0,pl.stam-b.drain*dt);if(c.lock<=.05)c.play('Block',{once:true,speed:.35,lock:.4});}
  if(!blk.mesh){blk.mesh=new THREE.Mesh(new THREE.SphereGeometry(1.25,20,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({color:0x8ab8ff,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));blk.mesh.userData.noWarm=false;blk.mesh.visible=false;scene.add(blk.mesh);}
  const b=BLOCKS[S.cls]||BLOCKS.guerrero;blk.mesh.visible=blk.on;
  if(blk.on){blk.mesh.material.color.setHex(b.col);blk.mesh.position.set(pl.x+(b.front?Math.sin(pl.face)*.55:0),pl.y+.1,pl.z+(b.front?Math.cos(pl.face)*.55:0));
    blk.mesh.scale.set(b.front?1.1:1.15,b.front?1.5:1.6,b.front?.45:1.15);blk.mesh.rotation.y=pl.face;blk.mesh.material.opacity=.14+Math.sin(T*8)*.04;}
  /* habilidad pasiva: regeneración */
  const rg=TS('regen');if(rg&&m&&m.id==='yo'&&!paused&&m.hp>0){blk.rt=(blk.rt||0)+dt;if(blk.rt>1){blk.rt=0;m.hp=Math.min(maxHp(m),m.hp+Math.max(1,Math.round(maxHp(m)*rg)));}}}
/* devuelve el daño después de bloquear (0 = bloqueado del todo) */
function blockDmg(dmg,fx,fz){if(!blk.on||fx===undefined)return dmg;const b=blockInfo();
  if(b.front){let a=Math.atan2(fx-pl.x,fz-pl.z)-pl.face;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>1.3)return dmg;}
  pl.stam=Math.max(0,pl.stam-b.cost);
  const att=nearestFoeTo(fx,fz);if(att&&Math.hypot(att.x-pl.x,att.z-pl.z)<4)chispaSable(att.x,att.z,pl.y+1.3,1.2);
  if(b.parry&&blk.t<b.parry){if(att&&Math.hypot(att.x-pl.x,att.z-pl.z)<5)att.stun=Math.max(att.stun,att.boss?.5:1.6);popNum(pl.x,pl.y+2.3,pl.z,'¡Parada perfecta!','c');tone(1200,.08,'square',.04);tone(1600,.1,'triangle',.04);blk.contra=TS('contra')?3:0;burst(pl.x+Math.sin(pl.face),pl.y+1.2,pl.z+Math.cos(pl.face),0xffe08a,10,3,.4);return 0;}
  if(rnd()<TS('pavis')){popNum(pl.x,pl.y+2.3,pl.z,'¡Pavés!','c');tone(900,.08,'square',.04);return 0;}
  const out=Math.max(0,Math.round(dmg*(1-b.red)));
  popNum(pl.x,pl.y+2.3,pl.z,'Bloqueo','p');tone(260,.06,'square',.04);burst(pl.x+Math.sin(pl.face)*.8,pl.y+1.2,pl.z+Math.cos(pl.face)*.8,b.col,6,2.5,.3);
  if(TS('contra'))blk.contra=3;
  if(TS('aegis')&&att&&Math.hypot(att.x-pl.x,att.z-pl.z)<6){const r=Math.round(dmg*.3);att.hp=Math.max(0,att.hp-r);if(att.world)att.own=(att.own||0)+r;popNum(att.x,att.c.g.position.y+2.1,att.z,r,'');if(att.hp<=0&&att.state!=='down')foeDown(att);}
  return out;}
function nearestFoeTo(x,z){let b=null,bd=1e9;for(const f of foes){if(f.state==='down')continue;const d=Math.hypot(f.x-x,f.z-z);if(d<bd){bd=d;b=f;}}return b;}

/* ---------- Árbol de habilidades (como en Fire Emblem: cada nivel da un punto) ---------- */
/* 3 ramas por clase, 4 habilidades por rama; cada una pide la anterior y un nivel mínimo */
const TREE={
  guerrero:[
    {n:'Espada',ic:'⚔',nodes:[{id:'g1',n:'Filo',d:'+8% de ataque.',fx:{atk:.08}},{id:'g2',n:'Golpe certero',d:'+7% de golpe crítico.',fx:{crit:.07}},{id:'g3',n:'Astra',d:'25% de probabilidad de dar un golpe extra.',fx:{astra:.25}},{id:'g4',n:'Luna',d:'20% de probabilidad de un golpe que ignora la defensa (+70% de daño).',fx:{luna:.2}}]},
    {n:'Escudo',ic:'🛡',nodes:[{id:'g5',n:'Aguante',d:'+12% de vida máxima.',fx:{hp:.12}},{id:'g6',n:'Escudo firme',d:'El escudo bloquea 8% más.',fx:{block:.08}},{id:'g7',n:'Contraataque',d:'Después de bloquear, tu siguiente golpe hace el doble.',fx:{contra:1}},{id:'g8',n:'Pavés',d:'15% de probabilidad de bloquear todo el daño.',fx:{pavis:.15}}]},
    {n:'Mando',ic:'✦',nodes:[{id:'g9',n:'Disciplina',d:'Habilidad 1 se recarga 15% más rápido.',fx:{cd:.15}},{id:'g10',n:'Coraje',d:'La definitiva (habilidad 2) se carga 25% más rápido.',fx:{energy:.25}},{id:'g11',n:'Coraza',d:'+8% de defensa.',fx:{def:.08}},{id:'g12',n:'Ira',d:'Con menos del 40% de vida, +30% de crítico.',fx:{ira:.3}}]}],
  cazador:[
    {n:'Puntería',ic:'🎯',nodes:[{id:'c1',n:'Buen ojo',d:'+8% de ataque.',fx:{atk:.08}},{id:'c2',n:'Tiro al punto',d:'+9% de golpe crítico.',fx:{crit:.09}},{id:'c3',n:'Luna',d:'20% de probabilidad de un tiro que ignora la defensa (+70% de daño).',fx:{luna:.2}},{id:'c4',n:'Astra',d:'30% de probabilidad de un disparo extra.',fx:{astra:.3}}]},
    {n:'Agilidad',ic:'»',nodes:[{id:'c5',n:'Piernas ligeras',d:'Recuperas el aliento 30% más rápido.',fx:{stam:.3}},{id:'c6',n:'Reflejos',d:'La parada perfecta tiene más margen.',fx:{parry:.15}},{id:'c7',n:'Contraataque',d:'Después de bloquear, tu siguiente golpe hace el doble.',fx:{contra:1}},{id:'c8',n:'Desvío',d:'La parada bloquea 15% más.',fx:{block:.15}}]},
    {n:'Supervivencia',ic:'♥',nodes:[{id:'c9',n:'Resistencia',d:'+12% de vida máxima.',fx:{hp:.12}},{id:'c10',n:'Cuero curtido',d:'+8% de defensa.',fx:{def:.08}},{id:'c11',n:'Sol',d:'25% de probabilidad de curarte la mitad del daño que haces.',fx:{sol:.25}},{id:'c12',n:'Ira',d:'Con menos del 40% de vida, +30% de crítico.',fx:{ira:.3}}]}],
  hierbatero:[
    {n:'Hierbas',ic:'❀',nodes:[{id:'h1',n:'Manos sanadoras',d:'Curas 20% más.',fx:{heal:.2}},{id:'h2',n:'Renovación',d:'Recuperas 1% de vida por segundo.',fx:{regen:.01}},{id:'h3',n:'Remedio fuerte',d:'Curas otro 25% más.',fx:{heal:.25}},{id:'h4',n:'Sol',d:'30% de probabilidad de curarte la mitad del daño que haces.',fx:{sol:.3}}]},
    {n:'Barrera',ic:'◎',nodes:[{id:'h5',n:'Burbuja firme',d:'La barrera bloquea 10% más.',fx:{block:.1}},{id:'h6',n:'Calma',d:'La barrera gasta 40% menos energía.',fx:{drain:.4}},{id:'h7',n:'Piel de corteza',d:'+10% de defensa.',fx:{def:.1}},{id:'h8',n:'Égida',d:'Al bloquear, devuelves 30% del daño al rival.',fx:{aegis:1}}]},
    {n:'Espíritu',ic:'✧',nodes:[{id:'h9',n:'Chispa',d:'+10% de ataque.',fx:{atk:.1}},{id:'h10',n:'Concentración',d:'Habilidad 1 se recarga 15% más rápido.',fx:{cd:.15}},{id:'h11',n:'Inspiración',d:'La definitiva (habilidad 2) se carga 25% más rápido.',fx:{energy:.25}},{id:'h12',n:'Luna',d:'20% de probabilidad de un golpe que ignora la defensa (+70% de daño).',fx:{luna:.2}}]}]
};
const TREE_LV=[2,4,6,8];
function heroM(){return S.party&&S.party.find(m=>m.id==='yo');}
function treePts(){const h=heroM();const tot=(h?h.lvl-1:0)+(S.bonusPts||0);return tot-(S.tree||[]).length;}
let _ts=null,_tsKey='';
function TS(k){const key=(S.tree||[]).join(',')+S.cls;if(key!==_tsKey){_tsKey=key;_ts={};for(const br of TREE[S.cls]||[])for(const n of br.nodes)if((S.tree||[]).includes(n.id))for(const s in n.fx)_ts[s]=(_ts[s]||0)+n.fx[s];}
  let v=_ts[k]||0;if(k==='crit'&&_ts.ira){const h=activeM();if(h&&h.id==='yo'&&h.hp<maxHp(h)*.4)v+=_ts.ira;}return v;}
function canLearn(br,i){const n=br.nodes[i],h=heroM();if((S.tree||[]).includes(n.id))return false;if(i>0&&!S.tree.includes(br.nodes[i-1].id))return false;return h&&h.lvl>=TREE_LV[i]&&treePts()>0;}
/* cuántos puntos se pueden gastar ahora mismo (0 si ninguna habilidad está al alcance todavía) */
function porAprender(){return S.cls&&heroM()&&(TREE[S.cls]||[]).some(br=>br.nodes.some((n,i)=>canLearn(br,i)))?treePts():0;}
/* aviso sobre la barra de habilidades mientras quede algún punto por usar */
function updPuntos(){let el=$('ptsB');if(!el){el=document.createElement('button');el.id='ptsB';el.type='button';el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(playing&&!paused)openTree();});$(isTouch?'topr':'hud').prepend(el);}
  const n=porAprender(),k=n?n+BIND.tree:'';if(el.dataset.k===k)return;el.dataset.k=k;el.classList.toggle('hide',!n);if(n)el.innerHTML=isTouch?`<i>⬆</i>${n}<span>&nbsp;punto${n===1?'':'s'}</span>`:`<i>⬆</i>${n===1?'Tienes 1 punto':`Tienes ${n} puntos`} para mejorar <kbd>${esc(keyName(BIND.tree))}</kbd>`;}
function openTree(){if(!playing)return;paused=true;if(document.pointerLockElement)document.exitPointerLock();S.tree=S.tree||[];drawTree();$('treeP').classList.remove('hide');}
function drawTree(){const h=heroM(),pts=treePts();const cn=CLASSES[S.cls].n[S.fac][S.gen==='f'?1:0];const B=BLOCKS[S.cls];
  $('trS').innerHTML=`${esc(S.name)} · ${esc(cn)} · Nivel ${h?h.lvl:1} · <b style="color:#f6d98a">${pts} punto${pts===1?'':'s'} libre${pts===1?'':'s'}</b>`;
  $('trB').innerHTML=`<div class="tcols">${(TREE[S.cls]||[]).map((br,bi)=>`<div class="tcol"><div class="thd"><span>${br.ic}</span>${esc(br.n)}</div>${br.nodes.map((n,i)=>{const own=S.tree.includes(n.id),can=canLearn(br,i),lock=h&&h.lvl<TREE_LV[i];
      return `${i?'<div class="tln'+(own?' on':'')+'"></div>':''}<button class="tnode${own?' own':can?' can':''}" data-b="${bi}" data-i="${i}"${own||!can?' disabled':''}><b>${esc(n.n)}</b><span>${esc(n.d)}</span><em>${own?'Aprendida':lock?'Nivel '+TREE_LV[i]:can?'Aprender':i&&!S.tree.includes(br.nodes[i-1].id)?'Requiere la anterior':'Sin puntos'}</em></button>`;}).join('')}</div>`).join('')}</div>
    ${mythSection()}<p class="sub" style="margin-top:12px">Cada nivel te da un punto. Las habilidades de abajo piden la de arriba. Bloqueo de tu clase: <b>${esc(B.n)}</b> (${esc(keyName(BIND.block))}): ${esc(B.d)}</p>`;
  $('trB').querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>{const [i,id]=b.dataset.ms.split(':');const o=S.mslot.indexOf(id);if(o>=0)S.mslot[o]=S.mslot[+i];S.mslot[+i]=id;save();drawSbar();drawTree();});
  $('trB').querySelectorAll('.tnode.can').forEach(b=>b.onclick=()=>{const br=TREE[S.cls][+b.dataset.b],i=+b.dataset.i;if(!canLearn(br,i))return;S.tree.push(br.nodes[i].id);SFX.lvl();save();refreshParty();drawTree();});}
function closeTree(){$('treeP').classList.add('hide');paused=false;if(!isTouch&&!mouseLocked)$('lock').classList.remove('hide');}

/* ---------- Maestros de entrenamiento ---------- */
function openTrainer(d){paused=true;const h=heroM(),lv=h?h.lvl:1;const cost=40+lv*10,reset=60+lv*10;
  info(d.name,d.role,`<p>${esc(d.say2||'¿Quieres entrenar? Te pongo un rival de tu nivel. Si ganas, aprendes el doble.')}</p>
    <div class="mcol"><button class="ok" id="trDuel">Combate de práctica · ${cost} reales</button><button class="opt" id="trTree">Ver mi árbol de habilidades</button><button class="opt" id="trReset">Olvidar habilidades y repartir de nuevo · ${reset} reales</button></div>`);
  $('iOk').textContent='Cerrar';
  $('trDuel').onclick=()=>{if(S.reales<cost){toast('Te faltan reales');return;}if(foes.some(f=>f.spar&&f.state!=='down')){toast('Ya tienes un rival de práctica esperando');return;}
    S.reales-=cost;$('info').classList.add('hide');paused=false;const a=Math.random()*6.28;const f=spawnFoe(d.pos[0]+Math.sin(a)*6,d.pos[1]+Math.cos(a)*6,lv+1,S.fac==='realistas'?'Alborotador':S.fac==='mapuche'?'Cuatrero':'Salteador',{});
    f.spar=true;f.name='Rival de práctica';f.el.querySelector('span').textContent=`Rival de práctica · Nv. ${f.lvl}`;f.state='chase';flashBanner('¡Combate de práctica!','Haz que se rinda');refreshParty();};
  $('trTree').onclick=()=>{$('info').classList.add('hide');openTree();};
  $('trReset').onclick=()=>{if(!(S.tree||[]).length){toast('Aún no has aprendido habilidades');return;}if(S.reales<reset){toast('Te faltan reales');return;}S.reales-=reset;S.tree=[];save();refreshParty();toast('Olvidaste tus habilidades: tienes '+treePts()+' puntos para repartir');};}

/* ---------- Jefes de mundo: MITOS Y LEYENDAS DE CHILE ----------
   Se juegan en grupo (vida compartida con quienes estén cerca).
   Al vencer a uno por primera vez se cuenta su mito y se gana su poder. */
const WBOSS=[
  {id:'w1',myth:'calchona',name:'La Calchona',lvl:9,pos:[-280,-120],kind:'Alborotador',tint:0x1c1c24,glow:0x9a8aff,scale:1.55,r:500,
    d:'Una oveja negra enorme que balando recorre las chacras del poniente de noche.',
    story:['Cuentan en el campo de Chile central que había una mujer que guardaba unos <b>ungüentos mágicos</b> en frascos. Cuando se los untaba, se convertía en animal —casi siempre en una <b>oveja negra</b>— y salía a recorrer los campos de noche.',
      'Una noche, alguien de su familia encontró los frascos y los vació o los cambió de lugar. Cuando la mujer quiso volver a ser persona, ya no pudo: se quedó convertida en oveja para siempre.',
      'Desde entonces, dicen, se escucha su balido en los caminos oscuros. Muchos campesinos le dejaban un plato de comida en la puerta para que pasara de largo sin hacer daño.',
      '<i>Es una leyenda popular del valle central; hay muchas versiones distintas según quién la cuente.</i>']},
  {id:'w2',myth:'cuero',name:'El Cuero',lvl:10,pos:[180,-212],kind:'Cuatrero',tint:0x6a4a2a,glow:0x6ad0ff,scale:1.5,r:560,
    d:'Una criatura del río Mapocho, plana como un cuero de vaca estirado, con garras en los bordes.',
    story:['En lagos, ríos y lagunas del centro y del sur de Chile se cuenta la historia de <b>El Cuero</b>: un ser que parece un cuero de vaca estirado flotando en el agua.',
      'Dicen que tiene ojos y garras a lo largo de sus bordes. Cuando alguien se acerca a bañarse o a sacar agua, se enrolla de golpe para atraparlo y arrastrarlo al fondo.',
      'Por eso los abuelos advertían a los niños que no se metieran solos al agua de los ríos y lagunas. En el sur, los mapuche hablan de un ser parecido llamado <b>trülke wekufe</b>.',
      '<i>Su poder en el juego: atrapar a los rivales cercanos y dejarlos quietos un momento.</i>']},
  {id:'w3',myth:'caicai',name:'Kai Kai Filu, la serpiente del agua',lvl:11,pos:[150,SZ+200],kind:'Hondero',tint:0x1f6a7a,glow:0x4ae0ff,scale:1.7,r:620,
    d:'La gran serpiente del mar despertó en la laguna y lanza chorros de agua.',
    story:['Este es uno de los relatos más importantes del pueblo mapuche: la lucha entre dos grandes serpientes, <b>Kai Kai Filu</b> y <b>Treng Treng Filu</b>.',
      'Kai Kai, la serpiente del mar, se enojó con las personas y empezó a hacer subir las aguas para inundar toda la tierra. Treng Treng, la serpiente de la tierra, quiso salvarlas e hizo crecer los cerros para que la gente subiera a lo alto.',
      'Pelearon durante mucho tiempo: mientras más subía el agua, más subían los cerros. Al final ganó Treng Treng, las aguas bajaron y la gente que se salvó en los cerros volvió a poblar el territorio.',
      'Por eso se dice que Chile tiene tantos cerros, islas y canales. En distintos lugares se escribe Kai Kai o Caicai Vilu, y Treng Treng o Tenten Vilu.']},
  {id:'w4',myth:'cherufe',name:'El Cherufe',lvl:12,pos:[MIRA.x,MIRA.z],kind:'Dragón',tint:0x4a1608,glow:0xff7a1a,scale:1.75,r:700,
    d:'Un gigante de piedra y fuego bajó del volcán al cerro mirador.',
    story:['Los mapuche cuentan que en lo más profundo de los <b>volcanes</b> vive el <b>Cherufe</b>, un ser gigante hecho de roca y magma.',
      'Cuando el Cherufe se enoja, la tierra tiembla, el volcán ruge y lanza piedras encendidas que vuelan por el cielo como estrellas de fuego.',
      'Para el pueblo mapuche, los volcanes son lugares poderosos y sagrados. Esta historia ayudaba a explicar las erupciones y los terremotos, tan comunes en Chile.',
      '<i>La pelea contra el Cherufe es inventada para el juego; el mito es real y se cuenta hasta hoy.</i>']}
];
/* Poderes de mito: se ponen en las casillas 3 y 4 */
const MYTHPOW={
  calchona:{n:'Carrera de la Calchona',ic:'🐑',cd:18,d:'Durante 6 s corres muchísimo más rápido y los golpes casi no te tocan.'},
  cuero:{n:'Abrazo del Cuero',ic:'🌀',cd:18,d:'Atrapa a los rivales cercanos, los acerca y los deja quietos 2,5 s.'},
  caicai:{n:'Ola de Kai Kai',ic:'🌊',cd:15,d:'Una ola enorme hacia adelante que empuja y golpea a todos.'},
  cherufe:{n:'Fuego del Cherufe',ic:'🌋',cd:22,d:'Haces llover piedras de fuego a tu alrededor.'}
};
const mcd={};let mythSpeed=0;
function useMyth(id){if(!id||!MYTHPOW[id]||paused||!playing)return;const P=MYTHPOW[id],c=activeC();if((mcd[id]||0)>0){toast(P.n+': espera '+Math.ceil(mcd[id])+' s');return;}
  mcd[id]=P.cd*(1-TS('cd'));flashBanner(P.n);SFX.skill();
  if(id==='calchona'){mythSpeed=6;pl.inv=.6;c.play('Dodge_Forward',{once:true,speed:1.4});for(let i=0;i<3;i++)burst(pl.x,pl.y+1,pl.z,0x9a8aff,8,3,.6);}
  if(id==='cuero'){c.play('Spellcast_Raise',{once:true,lock:.5});ring(pl.x,pl.z,0x6ad0ff,7.5,.7);for(const f of foes){if(f.state==='down')continue;const d=Math.hypot(f.x-pl.x,f.z-pl.z);if(d<7.5){f.x+=(pl.x-f.x)*.5;f.z+=(pl.z-f.z)*.5;f.stun=Math.max(f.stun,f.boss||f.world?.8:2.5);damageFoe(f,1.2);}}}
  if(id==='caicai'){c.play('Spellcast_Shoot',{once:true,lock:.5});const fx=Math.sin(pl.face),fz=Math.cos(pl.face);for(let i=1;i<=5;i++)setTimeout(()=>{const x=pl.x+fx*i*2,z=pl.z+fz*i*2;ring(x,z,0x4ae0ff,2.6,.5);burst(x,H(x,z)+.6,z,0x9af0ff,8,3,.5);},i*70);
    setTimeout(()=>{for(const f of foes){if(f.state==='down')continue;const dx=f.x-pl.x,dz=f.z-pl.z,d=Math.hypot(dx,dz);if(d>10.5)continue;let a=Math.atan2(dx,dz)-pl.face;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>.75&&d>1.5)continue;damageFoe(f,2.4,.8);f.kb.set(fx*9,0,fz*9);}SFX.hit();},250);}
  if(id==='cherufe'){c.play('Spellcast_Long',{once:true,lock:.8});for(let i=0;i<6;i++)setTimeout(()=>{const a=rnd()*6.28,r=1.5+rnd()*4.5,x=pl.x+Math.sin(a)*r,z=pl.z+Math.cos(a)*r;ring(x,z,0xff7a1a,2.8,.5);burst(x,H(x,z)+.4,z,0xffa040,12,4,.6);areaHit(x,z,2.8,1.4,.3);tone(110,.2,'sawtooth',.05,-40);},200+i*170);}
  refreshParty();}
function mythTick(dt){for(const k in mcd)if(mcd[k]>0)mcd[k]=Math.max(0,mcd[k]-dt);if(mythSpeed>0){mythSpeed-=dt;if(pl.inv<.15&&rnd()<.5)pl.inv=.15;}}
function mythDefeated(w){S.myths=S.myths||[];if(S.myths.includes(w.myth))return false;S.myths.push(w.myth);S.mslot=S.mslot||[null,null];
  const free=S.mslot[0]?S.mslot[1]?null:1:0;if(free!==null)S.mslot[free]=w.myth;const P=MYTHPOW[w.myth];
  setTimeout(()=>info('Mito de Chile: '+w.name,'Venciste a una leyenda · Nuevo poder',w.story.map(t=>`<p>${t}</p>`).join('')+
    `<div class="bty"><b>${P.ic} Nuevo poder: ${esc(P.n)}</b><p>${esc(P.d)} ${free!==null?'Quedó en la casilla '+(free+3)+' (tecla '+esc(keyName(BIND['s'+(free+3)]))+').':'Cámbialo en el árbol de habilidades.'}</p></div>`,()=>drawSbar()),2600);
  return true;}
function tintBoss(f,w){if(!f.c.def.mito)f.c.root.scale.multiplyScalar(w.scale/1.3);if(!f.c.def.mito)f.c.g.traverse(o=>{if(o.userData.ropa)o.visible=false;/* los mitos no llevan gorro */if(o.isMesh&&o.material){o.material=o.material.clone();o.material.color&&o.material.color.lerp(new THREE.Color(w.tint),.75);if('emissive' in o.material){o.material.emissive=new THREE.Color(w.glow);o.material.emissiveIntensity=.18;}}});
  const r=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:w.glow,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending}));r.scale.set(3,1,3);r.position.y=.12;f.c.g.add(r);}
/* Barra de habilidades 1-2-3-4: teclas en el PC y casillas en el celular */
function drawSbar(){let el=$('sbar');if(!el){el=document.createElement('div');el.id='sbar';$('hud').append(el);}
  const m=activeM();if(!m||!S.fac){el.innerHTML='';return;}const k=KIT[m.id];S.mslot=S.mslot||[null,null];
  const SKIC={dash:'➹',shield:'🛡',smoke:'💨',heal:'✚',spinSkill:'🌀'};const sl=[{ic:SKIC[k.skill.fn]||'✶',n:k.skill.n,fn:'s1'},{ic:'✦',n:k.burst.n,fn:'s2'},...S.mslot.map((id,i)=>id?{ic:MYTHPOW[id].ic,n:MYTHPOW[id].n,fn:'s'+(i+3),id}:{ic:'🔒',n:'Vence a un mito',fn:'s'+(i+3),empty:1})];
  el.innerHTML=`<div class="eqg"><div class="sq inv" data-inv="1" title="Inventario"><span class="ic">🎒</span><span class="nm">Inventario</span></div></div>`+sl.map((s,i)=>`<div class="sq${s.empty?' empty':''}" data-s="${s.fn}"><span class="ic">${s.ic}</span><span class="nm">${esc(s.n)}</span><span class="kk">${esc(keyName(BIND[s.fn]))}</span><div class="cd hide"></div></div>`).join('');
  el.querySelectorAll('.sq').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!playing||paused)return;if(b.dataset.inv)return openShop(null);if(b.classList.contains('empty'))return toast('Casilla cerrada: vence a un mito de Chile 👑 para ganar su poder');useSlot(b.dataset.s);}));el.dataset.k=m.id+S.mslot.join()+S.eq.w+S.eq.a;}
function useSlot(s){if(s==='s1')skill();else if(s==='s2')burstAtk();else useMyth((S.mslot||[])[+s.slice(1)-3]);}
function updSbar(){updPuntos();const el=$('sbar'),m=activeM();if(!el||!m)return;if(el.dataset.k!==m.id+(S.mslot||[]).join()+S.eq.w+S.eq.a)drawSbar();const q=el.querySelectorAll('.sq:not([data-inv])');if(q.length<4)return;
  const set=(b,v,txt,pct)=>{const c=b.querySelector('.cd');b.classList.toggle('ready',!v);if(v){c.classList.remove('hide');c.textContent=txt;c.style.background=pct!==undefined?`linear-gradient(0deg,#f6d98a55 ${pct}%,#000a ${pct}%)`:'';}else c.classList.add('hide');};
  set(q[0],m.cd>0,m.cd.toFixed(m.cd<1?1:0));set(q[1],m.energy<100,Math.floor(m.energy)+'%',m.energy);
  for(let i=0;i<2;i++){const id=(S.mslot||[])[i];if(id)set(q[2+i],(mcd[id]||0)>0,Math.ceil(mcd[id]||0));}}
function mythSection(){S.myths=S.myths||[];S.mslot=S.mslot||[null,null];
  if(!S.myths.length)return `<div class="shh">Poderes de mito</div><p class="sub">Vence a los jefes de mundo 👑 (mitos de Chile) para ganar sus poderes y ponerlos en las casillas 3 y 4.</p>`;
  return `<div class="shh">Poderes de mito · casillas 3 y 4</div>`+S.myths.map(id=>{const P=MYTHPOW[id],at=S.mslot.indexOf(id);return `<div class="it"><span class="ii">${P.ic}</span><div class="tx"><b>${esc(P.n)}</b><span>${esc(P.d)} Recarga ${P.cd} s.</span></div><button class="${at===0?'opt':'ok'}" data-ms="0:${id}"${at===0?' disabled':''}>${at===0?'En 3':'Poner en 3'}</button><button class="${at===1?'opt':'ok'}" data-ms="1:${id}"${at===1?' disabled':''}>${at===1?'En 4':'Poner en 4'}</button></div>`;}).join('');}
function spawnWorldBosses(){S.wb=S.wb||{};for(const w of WBOSS){if(foes.some(f=>f.world===w))continue;const st=S.wb[w.id];if(st&&st.next&&Date.now()<st.next)continue;
  const f=spawnFoe(w.pos[0],w.pos[1],w.lvl,w.kind,{elite:Object.assign({world:1},w)});f.world=w;f.own=0;f.life=(st&&st.life)||0;
  f.max=f.hp=Math.round(f.max*3.2);tintBoss(f,w);f.name='👑 '+w.name;f.el.classList.add('world');bossScale(f,w.lvl);f.el.querySelector('span').textContent=`${f.name} · Nv. ${f.lvl}`;}}
function wbOthers(f){let s=0,n=0;if(typeof MP==='undefined')return [0,0];for(const o of MP.others.values()){const w=o.p&&o.p.wb&&o.p.wb[f.world.id];if(w&&w[0]===f.life&&Math.hypot(o.p.x-f.x,o.p.z-f.z)<90){s+=w[1];n++;}}return [s,n];}
function wbTick(dt){const bar=foes.find(f=>f.world&&f.state!=='down'&&Math.hypot(f.x-pl.x,f.z-pl.z)<40);
  for(const f of foes){if(!f.world||f.state==='down')continue;const [o,n]=wbOthers(f);f.helpers=n;const hp=Math.max(0,f.max-f.own-o);if(hp<f.hp||o>0)f.hp=hp;
    if(f.hp<=0){foeDown(f);continue;}
    const ph=f.hp/f.max;if(!f.ph1&&ph<.66){f.ph1=true;toast(f.world.name+' llama a sus secuaces');for(const a of [-1,1])spawnFoe(f.x+a*5,f.z+4,Math.max(3,f.lvl-3),a<0?'Hondero':f.world.kind,{});}
    if(!f.ph2&&ph<.33){f.ph2=true;toast(f.world.name+' se enfurece: ¡golpea más seguido!');for(const a of [-1,0,1])spawnFoe(f.x+a*5,f.z-4,Math.max(3,f.lvl-2),f.world.kind,{});}
    if(f.ph2&&f.slam>2)f.slam=2;}
  if(bar&&!$('bossbar').dataset.q){$('bossbar').classList.remove('hide');$('bbn').textContent=bar.name+(bar.helpers?` · con ${bar.helpers} aliado${bar.helpers>1?'s':''}`:'');$('bbi').style.width=(bar.hp/bar.max*100)+'%';$('bossbar').dataset.w='1';}
  else if(!bar&&$('bossbar').dataset.w){delete $('bossbar').dataset.w;if(!foes.some(f=>f.boss&&f.state!=='down'&&Math.hypot(f.x-pl.x,f.z-pl.z)<30))$('bossbar').classList.add('hide');}}
function wbDown(f){const w=f.world;S.wb=S.wb||{};S.wb[w.id]={life:f.life+1,next:Date.now()+180000,wins:((S.wb[w.id]||{}).wins||0)+1};
  mythDefeated(w);setTimeout(()=>{S.reales+=w.r;gainXP(w.lvl*60);flashBanner('¡Jefe de mundo derrotado!',`${w.name} se rindió · +${w.r} reales`);SFX.lvl();refreshParty();save();},900);
  setTimeout(()=>{if(playing)spawnWorldBosses();},181000);}
function wbPresence(){const o={};for(const f of foes)if(f.world&&f.state!=='down'&&f.own>0)o[f.world.id]=[f.life,Math.round(f.own)];return o;}
function groupGuide(){info('Cómo jugar en grupo','Multijugador · jefes de mundo',`
  <p><b>1. Entrar juntos.</b> Abran el juego en dos aparatos con una sesión de Claude iniciada (pueden ser la misma cuenta en el PC y en el celular). Arriba aparece «👥 2 en línea». Quien entra por el link público sin sesión juega solo.</p>
  <p><b>2. Juntarse.</b> Abran el mapa: los compañeros aparecen en el mundo con su nombre. Usen el botón 💬 para decir «¡Sígueme!» o «¡Ayuda!». Viajen con los faroles y los fogones.</p>
  <p><b>3. Repartir los papeles</b>, como en los juegos de rol en línea:</p>
  <div class="bty"><b>🛡 Tanque: guerrero</b> (Granadero, Dragón, Weychafe). Va adelante con el escudo (${esc(keyName(BIND.block))}) y aguanta los golpes del jefe.</div>
  <div class="bty"><b>🎯 Daño a distancia: cazador</b> (Cazador, Werken). Dispara desde lejos y hace paradas perfectas.</div>
  <div class="bty"><b>❀ Sanador: hierbatero</b> (Hierbatero/a, Lawentuchefe). Cura al equipo y pone la barrera.</div>
  <p><b>4. Jefes de mundo 👑: mitos de Chile.</b> Son cuatro y están marcados en el mapa. Al vencer a cada uno por primera vez se cuenta su mito y ganas su poder para las casillas 3 y 4. Su vida es <b>compartida</b>: el daño de cada jugador cercano se suma. Cuando bajan a 2/3 y a 1/3 llaman refuerzos y se enfurecen. Al rendirse, todos los que pelearon reciben la recompensa. Vuelven a aparecer a los 3 minutos.</p>
  ${WBOSS.map(w=>`<div class="bty"><b>👑 ${esc(w.name)}</b> · Nivel ${w.lvl} · ${w.r} reales<p>${esc(w.d)} (${ZNOM[zoneOf(w.pos[0],w.pos[1])]})</p></div>`).join('')}
  <p class="sub">Consejo: solo también se puede, pero conviene llegar con nivel ${WBOSS[0].lvl}+ y buena armadura, o bajar la dificultad en el Menú.</p>`);}
/* botón de bloqueo en pantallas táctiles: mantener apretado */
{const b=$('bBlock');const off=()=>{keys.__blk=false;};b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();keys.__blk=true;});b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);}
