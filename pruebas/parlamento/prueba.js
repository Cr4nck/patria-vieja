/* ---------- PRUEBA DEL PARLAMENTO DE ARAUCO: elegir y partir en el lof. Guarda aparte, sin tocar las partidas del juego ---------- */
SLOT='parlamento';
const PRT=[['guerrero','Weychafe','Lanza de colihue.'],['cazador','Werken','Boleadoras: pega desde lejos.'],['hierbatero','Lawentuchefe','Cura y lanza chispas.']];
{const st=document.createElement('style');st.textContent=`#prT{position:fixed;inset:0;z-index:150;overflow:auto;background:linear-gradient(#2a4a3ae0,#16201cf0);display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:12px;padding:16px;color:#fff;font:15px/1.4 system-ui;text-align:center}
#prT h1{font:700 clamp(24px,4vw,38px)/1.1 Georgia,serif;margin:0;color:#ffd86a}#prT p{margin:0;max-width:620px}#prT .f{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#prT button{width:210px;padding:14px;border-radius:16px;border:3px solid #ffffff90;background:#3a6a4a;color:#fff;font:15px/1.35 system-ui;cursor:pointer}#prT button b{display:block;font:700 20px Georgia,serif}#prT .g button{width:auto;padding:8px 18px;background:#0008}#prT .g .on{background:#2456b8}#prT .sg{width:min(430px,90%);background:#ffd25a;color:#3a2410}
@media (max-height:520px){#prT{gap:8px}#prT button{padding:9px;width:200px;font-size:13px}}`;document.head.append(st);}
let prGen='m';
function prMenu(){let e=$('prT');if(!e){e=document.createElement('div');e.id='prT';document.body.append(e);}const g=loadSlot(SLOT);
  e.innerHTML=`<h1>El parlamento de Arauco</h1><p>Verano de 1814. Misión nueva del pueblo mapuche: escucha cinco voces y lleva la palabra de tu lof. Habla con el lonko, marcado con <b>!</b>. No toca tus partidas del juego.</p>${g?'<button class="sg" id="prS"><b>Seguir donde quedé</b></button>':''}<div class="f g">${[['m','Hombre'],['f','Mujer']].map(([k,t])=>`<button data-g="${k}" class="${prGen===k?'on':''}">${t}</button>`).join('')}</div><div class="f">${PRT.map(([k,n,d])=>`<button data-c="${k}"><b>${CLASSES[k].n.mapuche[prGen==='f'?1:0]}</b>${d}</button>`).join('')}</div>`;
  if(g)$('prS').onclick=()=>{S=Object.assign(fresh(g.fac),g);prEntra();};
  e.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{prGen=b.dataset.g;prMenu();});
  e.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const cls=b.dataset.c,w=startW(cls,'mapuche')[0];S=fresh('mapuche');
    Object.assign(S,{name:CLASSES[cls].n.mapuche[prGen==='f'?1:0],gen:prGen,cls,eq:{w,a:'poncho'},inv:[w,'poncho','ropa'],pos:[LOF.x+16,LOF.z-14,-Math.PI/2],stage:8,side:2,reales:80,faroles:['s_lof']});
    ensureGear();buildHero();S.party=[newMember('yo',7),newMember('lawentuchefe',7),newMember('weychafe',7),newMember('toki',7)];prEntra();});}
function prEntra(){$('prT')?.remove();cerrarVista();startGame(S.fac,true);audioInit();}
exitToTitle=(f=>()=>{f();$('title').classList.add('hide');prMenu();})(exitToTitle);
boot({}).then(()=>{$('title').classList.add('hide');document.getElementById('portada')?.remove();prMenu();});
if(0)
