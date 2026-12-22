/* ---------- PRUEBA DE TALCA: elegir y partir en el camino real. Guarda aparte, sin tocar las partidas del juego ---------- */
SLOT='talca';
const PRT=[['guerrero','Granadero','Sable y golpes fuertes.'],['cazador','Cazador','Arco: pega desde lejos.'],['hierbatero','Hierbatero','Cura y lanza chispas.']];
{const st=document.createElement('style');st.textContent=`#prT{position:fixed;inset:0;z-index:150;overflow:auto;background:linear-gradient(#5a3a1ae0,#2a1a10f0);display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:12px;padding:16px;color:#fff;font:15px/1.4 system-ui;text-align:center}
#prT h1{font:700 clamp(24px,4vw,38px)/1.1 Georgia,serif;margin:0;color:#ffd86a}#prT p{margin:0;max-width:620px}#prT .f{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#prT button{width:210px;padding:14px;border-radius:16px;border:3px solid #ffffff90;background:#a8522a;color:#fff;font:15px/1.35 system-ui;cursor:pointer}#prT button b{display:block;font:700 20px Georgia,serif}#prT .g button{width:auto;padding:8px 18px;background:#0008}#prT .g .on{background:#2456b8}#prT .sg{width:min(430px,90%);background:#ffd25a;color:#3a2410}
@media (max-height:520px){#prT{gap:8px}#prT button{padding:9px;width:200px;font-size:13px}}`;document.head.append(st);}
let prGen='m';
function prMenu(){let e=$('prT');if(!e){e=document.createElement('div');e.id='prT';document.body.append(e);}const g=loadSlot(SLOT);
  e.innerHTML=`<h1>Talca y el río Maule</h1><p>Otoño de 1813. Una zona nueva de Patria Vieja: pueblo, viñas, un cerro para trepar y una misión. Busca el <b>!</b> en la plaza. No toca tus partidas del juego.</p>${g?'<button class="sg" id="prS"><b>Seguir donde quedé</b></button>':''}<div class="f g">${[['m','Hombre'],['f','Mujer']].map(([k,t])=>`<button data-g="${k}" class="${prGen===k?'on':''}">${t}</button>`).join('')}</div><div class="f">${PRT.map(([k,n,d])=>`<button data-c="${k}"><b>${CLASSES[k].n.patriotas[prGen==='f'?1:0]}</b>${d}</button>`).join('')}</div>`;
  if(g)$('prS').onclick=()=>{S=Object.assign(fresh(g.fac),g);prEntra();};
  e.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{prGen=b.dataset.g;prMenu();});
  e.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const cls=b.dataset.c,w=startW(cls,'patriotas')[0];S=fresh('patriotas');
    Object.assign(S,{name:CLASSES[cls].n.patriotas[prGen==='f'?1:0],gen:prGen,cls,eq:{w,a:'poncho'},inv:[w,'poncho','ropa'],pos:[0,TPLAZA.z+13,Math.PI],stage:5,side:2,reales:80,faroles:['t_plaza']});
    ensureGear();buildHero();S.party=[newMember('yo',6),newMember('rodriguez',6)];prEntra();});}
function prEntra(){$('prT')?.remove();cerrarVista();startGame(S.fac,true);audioInit();}
/* aquí la aventura está en otro link */
cruzaMaule=async function(){info('La sorpresa de Yerbas Buenas','Aventura de 5 a 8 minutos','<p>Es de noche, el 26 de abril de 1813. Una columna patriota cruzó el Maule para sorprender un campamento realista.</p><p><a href="https://claude.ai/artifact/VWX6e2PNReXN4bdbNxdxxw" target="_blank" rel="noopener" style="color:#ffd86a;font-weight:700">Abrir la aventura en otra pestaña</a></p><p style="opacity:.8">En el juego se pasará directo desde aquí.</p>');};
exitToTitle=(f=>()=>{f();$('title').classList.add('hide');prMenu();})(exitToTitle);
boot({}).then(()=>{$('title').classList.add('hide');document.getElementById('portada')?.remove();prMenu();});
if(0)
