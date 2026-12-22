/* =========================================================
   PRINCIPAL: carga todo, lleva el reloj y une las piezas.
   datos → textos y números · mapa → caminos · batalla → reglas · modelos/villa/escena → dibujo · pantalla/controles → jugador
   ========================================================= */
import {FASES,FRENTES,MAPA as M} from './datos.js';
import {deFrente} from './mapa.js';
import {Batalla,SALIDA} from './batalla.js';
import {cargarModelos} from './modelos.js';
import {Escena} from './escena.js';
import {Pantalla,$,GRUPOS} from './pantalla.js';
import {Controles} from './controles.js';
import {sonar,despertar,silenciar,estaMudo} from './sonido.js';

const GUARDA='pv-rancagua-v1',PASO=1/30;
const leer=()=>{try{const s=JSON.parse(localStorage.getItem(GUARDA));return s&&s.v===1&&FASES[s.fase]&&Array.isArray(s.gente)?s:null;}catch(e){return null;}};
const guardar=s=>{try{s?localStorage.setItem(GUARDA,JSON.stringify(s)):localStorage.removeItem(GUARDA);}catch(e){}};

class Juego{
  constructor(){this.elegidos=new Set();this.activo=false;this.vel=1;this.resto=0;this.pista='';this.t=0;}
  async iniciar(){const barra=k=>{const i=$('#carga i');if(i)i.style.width=k*100+'%';};
    this.e=new Escena(document.body);await cargarModelos(location.pathname.includes('/pruebas/')?'../../web/m/':'m/',k=>barra(k*.6));await this.e.armar(k=>barra(.6+k*.4));
    this.b=new Batalla('normal');this.p=new Pantalla(this);this.c=new Controles(this);
    addEventListener('pointerdown',despertar,true);addEventListener('keydown',despertar,true);
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.activo)this.pausar();});
    let antes=performance.now();const cuadro=ahora=>{requestAnimationFrame(cuadro);const dt=Math.min(.1,(ahora-antes)/1000);antes=ahora;if(!this.detenido)this.cuadro(dt);};requestAnimationFrame(cuadro);
    this.menu();}

  /* ---------- Partida ---------- */
  async menu(){this.activo=false;$('#juego').classList.add('oculto');this.elegidos.clear();this.b=new Batalla('normal');this.e.horaMeta=0;this.ambiente();this.e.mira=this.e.w<this.e.h?{x:0,z:12,d:58}:{x:-13,z:4,d:46};
    const g=leer(),k=await this.p.inicio(g);if(k==='seguir')this.empezar(Batalla.desde(g));else{guardar(null);this.empezar(new Batalla(k));}}
  empezar(b){this.b=b;b.eventos=[];this.elegidos.clear();this.tuto=b.fase===0?0:9;this.pista='';$('#juego').classList.remove('oculto');this.e.mira={x:0,z:3,d:this.e.w<this.e.h?84:this.e.h<560?62:78};this.entrarFase();}
  async entrarFase(){const b=this.b,F=b.F;if(b.fase>0)this.pista='';if(b.fase>0)guardar(b.antes);this.activo=false;this.ambiente();this.p.refrescar();sonar(F.noche?'noche':b.fase?'campana':'triunfo');
    const k=await this.p.fase(F);if(F.eleccion)b.noche(k);if(F.fin==='salida')this.e.irA(0,-30,95);this.activo=true;if(b.fase===0)this.guia();}
  ambiente(){const F=this.b.F;this.e.horaMeta=F.noche?1:0;this.e.villa.secar(!!F.sinAgua);this.e.villa.luto(this.b.fase>=5);this.e.salida.visible=F.fin==='salida';}
  async terminar(){const b=this.b;this.activo=false;this.p.refrescar();if(b.fin==='escape'){guardar(null);sonar('triunfo');await new Promise(r=>setTimeout(r,900));await this.p.final(b);this.menu();return;}
    sonar('pena');const s=b.antes;await new Promise(r=>setTimeout(r,1300));if(await this.p.derrota(b)==='menu')return this.menu();
    s.rec.viveres+=150;s.rec.cartuchos+=150;s.rec.adobe+=60;this.empezar(Batalla.desde(s));}   // una ayuda para el segundo intento

  /* ---------- Reloj ---------- */
  cuadro(dt){const b=this.b;let d=0;if(this.activo){this.c.teclado(dt);this.resto+=dt*this.vel;let n=0;while(this.resto>=PASO&&n++<6){b.paso(PASO);this.resto-=PASO;d+=PASO;}if(n>6)this.resto=0;
      if(b.eventos.length){for(const e of b.eventos)this.suceso(e);b.eventos=[];}for(const u of this.elegidos)if(u.fuera)this.elegidos.delete(u);
      if(b.fin){this.activo=false;this.terminar();}else if(b.terminada){b.siguiente();b.eventos=[];this.entrarFase();}}
    this.t+=dt;this.e.dibujar(b,this.elegidos,d||(this.activo?0:dt*.0001),this.t);
    if(!$('#juego').classList.contains('oculto')){this.p.moverNombres(this.e,b);if((this.ui=(this.ui||0)-dt)<=0){this.ui=.16;this.p.refrescar();if(this.tuto<3)this.guia();}}}
  /* lo que pasó en la batalla se ve y se oye; lejos de la cámara suena más bajo */
  suceso(e){if(e.x!==undefined)this.e.efecto(e);const v=e.x===undefined?1:Math.max(.12,1-Math.hypot(e.x-this.e.mira.x,e.z-this.e.mira.z)/110);
    if(['tiro','cañon','impacto','golpe','cae-barricada','refuerzo','clavado'].includes(e.tipo))sonar(e.tipo,v);
    const p=this.p,q=f=>FRENTES[f].corto.toLowerCase();
    if(e.tipo==='llegan'){if(this.b.t-(this.ult?.[e.f]??-99)>12){(this.ult||(this.ult={}))[e.f]=this.b.t;p.aviso('Vienen por el '+q(e.f));sonar('llegan');}}
    if(e.tipo==='cae-barricada')p.aviso(`¡Cayó la barricada del ${q(e.f)}!`,true,4);if(e.tipo==='clavado')p.aviso('¡Cañón clavado! Ganas 70 cartuchos');if(e.tipo==='retirada'){p.aviso('¡Se retiran!');sonar('triunfo');}
    if(e.tipo==='salvado'&&this.b.salio===this.b.tf)p.aviso("¡O'Higgins pasó! Que lo sigan todos",false,5);
    if(this.b.rec.cartuchos<1&&!this.seco){this.seco=true;p.aviso('¡Sin cartuchos! Pelean a la bayoneta',true,4);}if(this.b.rec.cartuchos>30)this.seco=false;}

  /* ---------- Órdenes que vienen de los botones ---------- */
  elegir(L,sumar){if(!sumar)this.elegidos.clear();for(const u of L)this.elegidos.add(u);if(L.length)sonar('toque');this.p.refrescar();}
  grupo(g,sumar){if(!this.activo)return;const L=this.b.mias.filter(g.es),igual=L.length&&L.every(u=>this.elegidos.has(u));
    /* tocar dos veces el mismo grupo lleva la cámara hasta ahí */
    if(igual||!L.length){if(g.frente)this.e.irA(...deFrente(g.frente,M.trinchera-4,0));else if(L.length)this.e.irA(L.reduce((s,u)=>s+u.x,0)/L.length,L.reduce((s,u)=>s+u.z,0)/L.length);}
    if(L.length)this.elegir(L,sumar);else if(!g.frente)this.p.aviso('No queda nadie en ese grupo');}
  accion(a,v){if(!this.activo)return;const b=this.b,us=[...this.elegidos];
    if(a==='traer'){const no=b.entrenar(v);if(no){sonar('no');this.p.aviso(no);}else sonar('toque');this.p.refrescar();return;}
    if(a==='todos'){b.mover(b.mias.filter(u=>u.tipo!=='canon'),SALIDA.x,SALIDA.z);this.ordenado();return;}   // los cañones se quedan: no pueden seguir el galope
    if(a==='soltar')return this.elegir([]);if(!us.length)return;
    if(a==='trabajo')b.trabajar(us,v);
    if(a==='reparar'){const f=Object.keys(FRENTES).sort((x,y)=>b.barricadas[x].vida-b.barricadas[y].vida)[0];b.reparar(us,f);this.p.aviso(b.barricadas[f].vida>=b.barricadas[f].max?'Las barricadas están enteras':`Van a reparar la del ${FRENTES[f].corto.toLowerCase()}`);}
    if(a==='mandar'){const [x,z]=v==='P'?[0,5]:v==='fuera'?[SALIDA.x,SALIDA.z]:deFrente(v,M.trinchera-7,0);b.mover(us,x,z);this.e.marcar(x,z);}
    this.ordenado();this.p.refrescar();}
  ordenado(){sonar('orden');this.hubo=true;}
  arengar(){if(!this.activo)return;const o=this.b.mias.find(u=>u.tipo==='ohiggins');if(this.b.gritar()){sonar('arenga');this.p.aviso('¡A la carga! Más fuerza y velocidad por 10 segundos');this.e.irA(o.x,o.z);}else sonar('no');}
  listo(){if(this.activo&&this.b.F.fin==='tiempo')this.b.tf=1e3;}
  zona(){this.c.zona=!this.c.zona;$('#bZona').classList.toggle('sel',this.c.zona);if(this.c.zona)this.p.aviso('Dibuja un cuadro sobre tus tropas');}
  congelar(si){this.activo=!si;}
  pausar(){if(!this.activo)return;this.p.ayuda();}
  velocidad(){this.vel=this.vel===1?2:1;$('#bVel').textContent='x'+this.vel;}
  sonido(){silenciar(!estaMudo());this.p.iconos();}

  /* ---------- Los primeros pasos, señalados uno por uno ---------- */
  guia(){const ob=[...this.elegidos].some(u=>u.T.modo==='obrero'),q=s=>{for(const x of document.querySelectorAll('.pista'))x.classList.remove('pista');if(s)$(s)?.classList.add('pista');};
    if(this.b.fase>0){this.tuto=9;this.pista='';return q();}
    if(this.tuto===0){this.pista='Toca «Vecinos» para elegirlos';q('[data-g=V]');if(ob){this.tuto=1;this.hubo=false;}}
    else if(this.tuto===1){if(!ob&&!this.hubo){this.tuto=0;return;}this.pista='Ahora dales un trabajo: por ejemplo, juntar víveres';q('[data-v=viveres]');if(this.hubo){this.tuto=2;this.hubo=false;this.elegir([]);}}
    else if(this.tuto===2){this.pista='Elige la «Reserva» y mándala al sur';q(this.elegidos.size?'[data-a=mandar][data-v=S]':'[data-g=P]');if(this.hubo){this.tuto=3;this.pista='¡Bien! Trae más gente y, cuando estés listo, toca «¡Que vengan!»';q();this.elegir([]);}}}
}
const juego=new Juego();
juego.iniciar().catch(e=>{console.error(e);const c=$('#carga p');if(c)c.textContent='No se pudo cargar el juego. Revisa tu conexión y vuelve a abrir la página.';});
if(location.hash==='#prueba')window.juego=juego;   // para las pruebas automáticas
