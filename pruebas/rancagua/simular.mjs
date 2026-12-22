/* Juega la batalla sola, muchas veces y sin pantalla, para revisar la dificultad.
   Uso: node simular.mjs [partidas] [facil|normal|dificil]
   "quieto" no da ninguna orden; "basico" reparte vecinos, entrena y refuerza; "bueno" además sale a clavar cañones. */
import {Batalla} from './js/batalla.js';import {FASES,FRENTES,VIDA_BARRICADA} from './js/datos.js';import {aFrente,deFrente,zonaDe} from './js/mapa.js';
const veces=+process.argv[2]||6;
function jugar(dif,como){const b=new Batalla(dif);let t=0,peor=0;const bueno=como==='bueno',activo=como!=='quieto';
  while(!b.fin&&t<2400){const a=performance.now();b.paso(.05);peor=Math.max(peor,performance.now()-a);t+=.05;b.eventos.length=0;
    if(b.terminada){b.siguiente();if(b.F.eleccion&&activo)b.noche('reparar');continue;}
    if(!activo||Math.round(t*20)%60)continue;         // piensa cada 3 segundos
    const M=b.mias,R=b.rivales,vec=M.filter(u=>u.tipo==='vecino'),res=M.filter(u=>['granadero','dragon'].includes(u.tipo));
    if(b.F.fin==='salida'){const g=M.filter(u=>u.tipo!=='canon');if(g.length)b.tf<8?b.mover(g,0,-45):b.mover(g.filter(u=>u.orden?.tipo!=='ir'&&!u.blanco||b.tf>28),0,-136);if(b.tf>12)b.gritar();continue;}
    const rota=Object.keys(FRENTES).sort((x,y)=>b.barricadas[x].vida-b.barricadas[y].vida)[0],mal=b.barricadas[rota].vida<VIDA_BARRICADA*.7;
    vec.forEach((u,i)=>{const q=mal&&i<3&&b.rec.adobe>5?null:['viveres','cartuchos','viveres','cartuchos','adobe','viveres','cartuchos'][i%7];if(!q){if(u.orden?.f!==rota)b.reparar([u],rota);}else if(u.orden?.que!==q)b.trabajar([u],q);});
    if(vec.length<9)b.entrenar('vecino');else if(b.rec.viveres>=65)b.entrenar(M.filter(u=>u.tipo==='infante').length<26?'infante':'granadero');
    const peligro=f=>R.filter(u=>u.frente===f&&aFrente(f,u.x,u.z).r<95).length*3-M.filter(u=>zonaDe(u.x,u.z)===f).length;
    const f=Object.keys(FRENTES).sort((x,y)=>peligro(y)-peligro(x))[0];
    const c=bueno&&R.find(u=>u.tipo==='canonR'&&aFrente(u.frente,u.x,u.z).r<105);
    if(c)b.atacar(res,c);else if(R.length){const [x,z]=deFrente(f,50,0);const v=res.filter(u=>!u.orden&&!u.blanco&&zonaDe(u.x,u.z)!==f);if(v.length)b.mover(v,x,z);}
    M.filter(u=>u.tipo==='infante'&&!u.orden&&zonaDe(u.x,u.z)==='P').forEach((u,i)=>b.mover([u],...deFrente(f,54,(u.id%5-2)*2.2)));}
  return{fin:b.fin||'tiempo',fase:b.fase,t:Math.round(t),salvados:b.salvados,cart:Math.round(b.rec.cartuchos),peor};}
for(const dif of process.argv[3]?[process.argv[3]]:['facil','normal','dificil'])for(const como of ['quieto','basico','bueno']){const R=Array.from({length:veces},()=>jugar(dif,como));
  console.log(dif.padEnd(8),como.padEnd(7),'escapa',R.filter(r=>r.fin==='escape').length+'/'+veces,'| fin:',R.map(r=>r.fin[0]+r.fase+':'+r.t+'s'+(r.salvados?'('+r.salvados+')':'')+'c'+r.cart).join(' '),'| paso más lento',Math.max(...R.map(r=>r.peor)).toFixed(0)+'ms');}
