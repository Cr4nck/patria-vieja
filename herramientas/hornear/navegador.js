// Abre el juego web sin ventana y deja ejecutar código dentro de él, para copiar sus mallas a Godot.
// Necesita: npm i three@0.170.0 playwright (en la carpeta que diga PV_NODE, o instalados aparte).
const http=require('http'),fs=require('fs'),path=require('path');
const RAIZ=path.join(__dirname,'../..'),WEB=path.join(RAIZ,'web'),MOD=process.env.PV_NODE||path.join(process.cwd(),'node_modules');
const busca=n=>{for(const d of [MOD,...(process.env.NODE_PATH||'').split(':')]){const p=path.join(d,n);if(d&&fs.existsSync(p))return p;}throw new Error('Falta '+n);};
exports.SALE=process.env.PV_SALE||'/tmp/hornear';fs.mkdirSync(exports.SALE,{recursive:true});
const TIPO={'.html':'text/html','.js':'text/javascript','.json':'application/json','.jpg':'image/jpeg'};
function servir(){const T=busca('three');return new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);
  if(q.method==='POST'){const f=fs.createWriteStream(path.join(exports.SALE,path.basename(u)));q.pipe(f);f.on('finish',()=>r.end('ok'));return;}
  if(u==='/')u='/index.html';const f=u.startsWith('/three/')?T+u.slice(6):WEB+u;
  try{let b=fs.readFileSync(f);if(f.endsWith('.html')){b=b.toString().replace('https://cdn.jsdelivr.net/npm/three@0.170.0/build/','/three/build/').replace('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/','/three/examples/');
      // mallas del modo celular con texturas del modo computador; la partida nunca empieza
      b=b.replace('const LOW=isTouch;','const LOW=true;').replace(/(GTX|STX|VTX|TTX)=LOW\?\d+:/g,'$1=').replace('S=LOW?.5:1;const mk','S=1;const mk').replace('const N=LOW?512:1024;return canvasTex','const N=1024;return canvasTex').replace('canvasTex(LOW?512:1024,LOW?512:1024','canvasTex(1024,1024')
        // cada pieza chica repetida (teja, reja, caja) se anota como copia, no como malla: el archivo queda mucho más liviano
        .replace("if(!b)this.m.set(k,b={p:[],n:[],c:[],i:[]});","if(!b)this.m.set(k,b={p:[],n:[],c:[],i:[],L:[]});").replace("Lote.nm.getNormalMatrix(o.matrix),v=Lote.v,c=Lote.c.set(color);","Lote.nm.getNormalMatrix(o.matrix),v=Lote.v,c=Lote.c.set(color);b.L.push([geo,o.matrix.toArray(),c.r,c.g,c.b]);")
        .replace("LOTES.push({m,x:g.boundingSphere","LOTES.push({L:b.L,nv:b.p.length/3,m,x:g.boundingSphere")
        .replace(/<\/script>\s*<\/body>/,()=>'\nwindow.EV=c=>(0,eval)?eval(c):0;window.LISTO=1;\n</script></body>');}
    r.setHeader('content-type',TIPO[path.extname(f)]||'application/octet-stream');r.end(b);}catch(e){r.statusCode=404;r.end();}}).listen(0,()=>ok(s));});}
exports.abrir=async(op={})=>{const {chromium}=require(busca('playwright')),s=await servir(),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:640,height:360},...op});
  p.on('pageerror',e=>console.log('Error en la página:',e.message.slice(0,400)));await p.goto('http://localhost:'+s.address().port+'/');await p.waitForFunction('window.LISTO',null,{timeout:180000});
  await p.waitForFunction(()=>{try{return EV('MODELS.Vecino&&MODELS.Knight&&npcs.length>3');}catch(e){return false;}},null,{timeout:180000});
  await p.evaluate(()=>{window.requestAnimationFrame=()=>0;});/* el juego deja de dibujar: así todo va rápido */
  return{p,ev:c=>p.evaluate(c=>EV(c),c),cerrar:async()=>{await b.close();s.close();}};};
