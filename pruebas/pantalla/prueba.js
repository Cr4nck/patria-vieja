/* ---------- PRUEBA DE LA PANTALLA EN CELULAR: partir en la Plaza con pocos o con todos los botones. No guarda partidas ---------- */
{const st=document.createElement('style');st.textContent=`#panI{position:fixed;inset:0;z-index:150;overflow:auto;background:linear-gradient(#0b1b34b0,#0b1b34e8);display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:12px;padding:14px;color:#fff;font:15px/1.4 system-ui;text-align:center}
#panI h1{font:700 clamp(22px,4vw,36px)/1.1 Georgia,serif;margin:0;color:#ffe08a}#panI p{margin:0;max-width:560px}#panI .f{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#panI button{width:220px;padding:12px;border-radius:16px;border:3px solid #ffffff90;background:#2456b8;color:#fff;font:14px/1.35 system-ui;cursor:pointer}#panI button b{display:block;font:700 18px Georgia,serif}#panI a{color:#ffe08a;font-weight:700;padding:10px}
@media (max-height:520px){#panI{gap:8px}}`;document.head.append(st);}
function panMenu(){let e=$('panI');if(!e){e=document.createElement('div');e.id='panI';document.body.append(e);}
  e.innerHTML=`<h1>${PAN_ANTES?'Pantalla de antes':'Pantalla despejada'}</h1><p>Prueba para el celular, acostado. No toca tus partidas del juego.</p><div class="f"><button data-m="0"><b>Recién empezando</b>Un personaje, pocos botones.</button><button data-m="1"><b>Partida avanzada</b>Equipo completo y poderes de mitos.</button></div><a href="${PAN_ANTES?'index.html':'antes.html'}">${PAN_ANTES?'Ver la pantalla despejada':'Ver cómo es ahora en el juego'}</a>`;
  e.querySelectorAll('button').forEach(b=>b.onclick=()=>panParte(b.dataset.m==='1'));}
function panParte(todo){$('panI')?.remove();for(const c of Object.values(partyChars))c.dispose();partyChars={};const w=startW('guerrero','realistas')[0];
  S=fresh('realistas');Object.assign(S,{name:'Prueba',gen:'m',cls:'guerrero',eq:{w,a:'ropa'},inv:[w,'ropa'],pos:[-14,50,Math.PI*.8],stage:1});
  if(todo)Object.assign(S,{reales:120,fichas:[0,1,2,3],myths:['caicai','cherufe'],mslot:['caicai','cherufe']});
  ensureGear();buildHero();S.party=todo?[newMember('yo',7),newMember('ruiz',7),newMember('josefa',7),newMember('figueroa',7)]:[newMember('yo',2)];startGame('realistas',true);audioInit();}
save=()=>{};exitToTitle=(f=>()=>{f();$('title').classList.add('hide');panMenu();})(exitToTitle);
Object.assign(window.__g,{panParte,openMenu,refreshQuest});
boot({}).then(()=>{$('title').classList.add('hide');document.getElementById('portada')?.remove();panMenu();});
if(0)
