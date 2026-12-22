// Exporta los datos de la versión web (web/parts/d_data.js) a godot/datos/web.json,
// para que la versión Godot use exactamente los mismos textos, posiciones y personajes.
// Uso: node herramientas/exportar_datos.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const raiz=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(raiz,'web/parts/d_data.js'),'utf8');
const pre=`const HILL={x:228,z:92,r:64,h:44};const SZ=2400;
const LOF={x:0,z:SZ+60}, REWE={x:-64,z:SZ+20}, PALIN={x:110,z:SZ+125,w:96,d:28}, CORRAL={x:165,z:SZ-60};
const MIRA={x:-205,z:SZ-120,r:72,h:28}, FUERTE={x:-60,z:SZ-312}, LAGUNA={x:190,z:SZ+205,r:34}, TELAR={x:24,z:SZ+30};\n`;
// constantes de Valparaíso, copiadas tal cual de b3_valpo.js
const vsrc=fs.readFileSync(path.join(raiz,'web/parts/b3_valpo.js'),'utf8').split('\n');
const vconst=vsrc.filter(l=>/^const (VBAY|shoreZ)/.test(l)||/^  ADUANA=/.test(l)).join('\n');
const pre2=`const VX=-3000;const lerp=(a,b,t)=>a+(b-a)*t;\n`+vconst+'\n';
const post=`\n;({LOOK,KIT,FAC,NPCS,FICHAS,SIDE,CHESTS,FAROLES,CAMPS,WALKERS,WALK_LOOKS:typeof WALK_LOOKS!=='undefined'?WALK_LOOKS:null,FOE_BYE,CLASSES,GR,PU,BL})`;
const d=vm.runInNewContext(pre+pre2+src+post,{Math});
// colores numéricos (0xRRGGBB) -> "#rrggbb"
const hex=v=>'#'+v.toString(16).padStart(6,'0');
const conv=(o,k)=>{if(Array.isArray(o))return o.map(x=>conv(x));if(o&&typeof o==='object'){const r={};for(const[kk,v]of Object.entries(o))r[kk]=conv(v,kk);return r;}
  if(typeof o==='number'&&['to','band','sombrero'].includes(k))return hex(o);return o;};
fs.mkdirSync(path.join(raiz,'godot/datos'),{recursive:true});
fs.writeFileSync(path.join(raiz,'godot/datos/web.json'),JSON.stringify(conv(d),null,1));
console.log('ok',Object.keys(d).join(' '));
