// Exporta los datos de la versión web (web/parts/d_data.js) a godot/datos/web.json,
// para que la versión Godot use exactamente los mismos textos, posiciones y personajes.
// Uso: node herramientas/exportar_datos.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(raiz,'web/parts/d_data.js'),'utf8');
const pre=`const HILL={x:228,z:92,r:64,h:44};const SZ=2400;
const LOF={x:0,z:SZ+60}, REWE={x:-64,z:SZ+20}, PALIN={x:110,z:SZ+125,w:96,d:28}, CORRAL={x:165,z:SZ-60};
const MIRA={x:-205,z:SZ-120,r:72,h:28}, FUERTE={x:-60,z:SZ-312}, LAGUNA={x:190,z:SZ+205,r:34}, TELAR={x:24,z:SZ+30}, ARAUCO={x:-85,z:SZ+186,r:27};\n`;
// constantes de Valparaíso, copiadas tal cual de b3_valpo.js
const vsrc=fs.readFileSync(path.join(raiz,'web/parts/b3_valpo.js'),'utf8').split('\n');
const vconst=vsrc.filter(l=>/^const (VBAY|shoreZ)/.test(l)||/^  ADUANA=/.test(l)).join('\n');
// colores de ropa que usan los LOOK (ORO, PLATA...), copiados tal cual de c3_ropa.js
const csrc=fs.readFileSync(path.join(raiz,'web/parts/c3_ropa.js'),'utf8').split('\n');
const cconst=csrc.filter(l=>/^const ORO=/.test(l)).join('\n');
// personajes históricos (HISTORICOS) de c10_historicos.js: solo la parte de datos, desde «Fichas» hasta HISTORICOS
const hsrc=fs.readFileSync(path.join(raiz,'web/parts/c10_historicos.js'),'utf8');
const hi=hsrc.indexOf('const OROL='),hf=hsrc.indexOf('\n',hsrc.indexOf('Object.assign(HISTORICOS.javiera'));
const hconst=hi>=0&&hf>hi?hsrc.slice(hi,hf):'const HISTORICOS={};';
// constantes de Talca, copiadas tal cual de b5_talca.js (Godot todavía no tiene esa zona: ver filtro más abajo)
const tsrc=fs.readFileSync(path.join(raiz,'web/parts/b5_talca.js'),'utf8').split('\n');
const tconst='const TZ=-3000;\n'+tsrc.filter(l=>/^const (TPLAZA|TP|TIGLESIA)=/.test(l)).join('\n')+'\n';
const pre2=`const VX=-3000;const lerp=(a,b,t)=>a+(b-a)*t;\n`+vconst+'\n'+cconst+'\n';
const post=`\n;({LOOK,KIT,FAC,NPCS,FICHAS,SIDE,CHESTS,FAROLES,CAMPS,WALKERS,WALK_LOOKS:typeof WALK_LOOKS!=='undefined'?WALK_LOOKS:null,FOE_BYE,CLASSES,GR,PU,BL})`;
// HISTORICOS va justo después de ESC (lo usa) y antes de NPCS (que lo usa)
const iEsc=src.indexOf('\n',src.indexOf('const ESC='))+1;
const src2=iEsc>0?src.slice(0,iEsc)+hconst+'\n'+src.slice(iEsc):src;
const d=vm.runInNewContext(pre+pre2+tconst+src2+post,{Math});
// Godot no tiene Talca (z < -1500): se quita lo de esa zona y el carretero que viaja allá
const enTalca=p=>p[1]<-1500;
d.NPCS=d.NPCS.filter(n=>!enTalca(n.pos)&&n.travel!=='talca');d.FICHAS=d.FICHAS.filter(f=>!enTalca(f.pos));d.FAROLES=d.FAROLES.filter(f=>!enTalca(f.pos));
d.CHESTS=d.CHESTS.filter(c=>!enTalca(c));d.CAMPS=d.CAMPS.filter(c=>c.z>-1500);d.WALKERS=d.WALKERS.filter(w=>!enTalca(w[0]));
// colores numéricos (0xRRGGBB) -> "#rrggbb"
const hex=v=>'#'+v.toString(16).padStart(6,'0');
const conv=(o,k)=>{if(Array.isArray(o))return o.map(x=>conv(x));if(o&&typeof o==='object'){const r={};for(const[kk,v]of Object.entries(o))r[kk]=conv(v,kk);return r;}
  if(typeof o==='number'&&['to','band'].includes(k))return hex(o);return o;};
// Godot usa los personajes ya armados de godot/personajes (herramientas/hornear/personajes.js): aquí va solo su nombre.
const armados=JSON.parse(fs.readFileSync(path.join(raiz,'godot/personajes/lista.json'),'utf8')).personajes,persona=k=>{if(!armados[k])console.log('Falta armar',k);return{persona:k};};
for(const k in d.LOOK)d.LOOK[k]=persona(k);for(const k in armados)if(!/^(npc|paseo|lof)_/.test(k))d.LOOK[k]=persona(k);
for(const n of d.NPCS)if(n.look)n.look=persona('npc_'+n.id);let lof=0;for(const w of d.WALKERS)if(w[2])w[2]=persona('lof_'+(lof++));
d.WALK_LOOKS=d.WALK_LOOKS.map((_,i)=>persona('paseo_'+i));
fs.mkdirSync(path.join(raiz,'godot/datos'),{recursive:true});
fs.writeFileSync(path.join(raiz,'godot/datos/web.json'),JSON.stringify(conv(d),null,1));
console.log('ok',Object.keys(d).join(' '));
