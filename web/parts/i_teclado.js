/* =========================================================
   MENÚS SIN MOUSE.
   Flechas (o las teclas de moverse) para pasar de un botón a otro; Enter, Espacio o la tecla de hablar para elegir;
   en las preguntas también sirven los números.
   ========================================================= */
const PANELES=['portada','ajP','keysP','create','treeP','shopP','perfP','helpP','map','menuP','info','hojaP','title'];
const panelArriba=()=>{for(const id of PANELES){const e=$(id);if(e&&!e.classList.contains('hide')&&e.getClientRects().length)return e;}return null;};
const elegibles=p=>[...p.querySelectorAll('button,input[type=range]')].filter(b=>!b.disabled&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden');
function pasar(p,dx,dy){const L=elegibles(p);if(!L.length)return;const a=document.activeElement;
  if(!L.includes(a)){L[0].focus();L[0].scrollIntoView({block:'nearest'});return;}
  const c=e=>{const r=e.getBoundingClientRect();return[(r.left+r.right)/2,(r.top+r.bottom)/2,r];},[ax,ay,ar]=c(a);let mejor=null,mp=1e9;
  for(const b of L){if(b===a)continue;const [x,y,r]=c(b);/* cuánto avanza en la dirección pedida y cuánto se desvía hacia el lado */
    const av=dx?(x-ax)*dx:(y-ay)*dy;if(av<4)continue;const lado=dx?Math.max(0,r.top-ar.bottom,ar.top-r.bottom):Math.max(0,r.left-ar.right,ar.left-r.right),pt=av+lado*4+(dx?Math.abs(y-ay):Math.abs(x-ax))*.3;if(pt<mp){mp=pt;mejor=b;}}
  if(mejor){mejor.focus();mejor.scrollIntoView({block:'nearest'});tone(520,.03,'triangle',.02);}}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||rebinding)return;const t=e.target;if(t&&t.tagName==='INPUT'&&t.type!=='range')return;
  if(playing&&!paused||!$('dlg').classList.contains('hide'))return;const p=panelArriba();if(!p)return;const usa=()=>{e.preventDefault();e.stopImmediatePropagation();};
  const c=e.code,dx=(c==='ArrowRight'||c===BIND.right)-(c==='ArrowLeft'||c===BIND.left),dy=(c==='ArrowDown'||c===BIND.down)-(c==='ArrowUp'||c===BIND.up);
  if(dx||dy){if(dx&&t&&t.type==='range'){usa();t.value=+t.value+dx*(+t.step||1);t.dispatchEvent(new Event('input',{bubbles:true}));return;}usa();pasar(p,dx,dy);return;}
  const n=/^(?:Digit|Numpad)([1-9])$/.exec(c);if(n){const o=p.querySelectorAll('.tops .opt')[n[1]-1];if(o&&!o.disabled){usa();o.click();}return;}
  if(['Enter','NumpadEnter','Space',BIND.talk].includes(c)){if(e.repeat){usa();return;}if(p.id==='portada'){usa();p.click();return;}
    const L=elegibles(p),i=L.indexOf(document.activeElement);if(i<0){/* sin nada marcado: las ventanas de solo leer siguen de largo; en las demás se marca el primer botón */if(p.id!=='info'||$('iOk').style.display==='none'){usa();if(L[0])L[0].focus();}return;}
    usa();const b=L[i];if(b.type==='range')return;b.click();
    /* si la ventana se volvió a dibujar, la marca queda en el mismo lugar */
    if(!b.isConnected&&panelArriba()===p){const M=elegibles(p);M[Math.min(i,M.length-1)]?.focus();}}},true);
$('dlg').querySelector('.nx').textContent=isTouch?'▼ toca para seguir':'▼ clic o Espacio para seguir';
