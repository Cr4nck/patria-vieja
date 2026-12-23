/* ---------- MUESTRA DEL INICIO NUEVO: dos partidas de ejemplo que viven solo en la memoria. No toca las partidas guardadas ---------- */
{const p=(o,...eq)=>({...fresh(o.fac),...o,eq:{w:eq[0],a:eq[1]},inv:[...new Set([...eq,startW(o.cls,o.fac)[0],'ropa'])]}),n=k=>[...Array(k).keys()],wm=Object.keys(WEAPONS).filter(k=>WEAPONS[k].cls==='guerrero'),ar=Object.keys(ARMORS);
const MEM=[null,
  p({fac:'patriotas',name:'Alonso',gen:'m',cls:'guerrero',stage:6,side:2,deliv:FAC.patriotas.helpers,fichas:n(12),chests:n(7),faroles:FAROLES.slice(0,6).map(f=>f.id),bounties:BOUNTIES.slice(0,3).map(b=>b.id),myths:['calchona','cuero'],mslot:['calchona','cuero'],reales:340,party:[{id:'yo',lvl:11,xp:640,energy:0,cd:0,hp:200},{id:'rodriguez',lvl:10,xp:0,energy:0,cd:0,hp:200},{id:'carrera',lvl:10,xp:0,energy:0,cd:0,hp:200}]},wm[Math.min(2,wm.length-1)],ar[Math.min(2,ar.length-1)]),
  p({fac:'mapuche',name:'Millaray',gen:'f',cls:'hierbatero',stage:1,fichas:[7],chests:[8],reales:45,party:[{id:'yo',lvl:3,xp:120,energy:0,cd:0,hp:200}]},startW('hierbatero','mapuche')[0],'ropa'),null];
loadSlot=k=>MEM[k]?JSON.parse(JSON.stringify(MEM[k])):null;save=()=>{if(S.fac&&S.cls)MEM[SLOT]=JSON.parse(JSON.stringify(S));};borrarSlot=k=>{MEM[k]=null;};SLOT=1;}
hayLinea=()=>true;invitado=false;
startGame=(f=>(...a)=>{f(...a);if(PV_MODO.enLinea)setTimeout(()=>toast('En esta muestra juegas solo: la sala funciona en el juego publicado'),900);})(startGame);
