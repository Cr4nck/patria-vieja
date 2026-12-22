/* =========================================================
   CONTROLES: mouse, teclado y dedos.
   ========================================================= */
import {TRABAJOS} from './datos.js';
import {barricadaEn} from './mapa.js';
import {$,GRUPOS} from './pantalla.js';

export class Controles{
  constructor(j){this.j=j;this.dedos=new Map();this.teclas=new Set();this.zona=false;const l=j.e.lienzo;
    l.addEventListener('pointerdown',e=>this.baja(e));addEventListener('pointermove',e=>this.mueve(e));addEventListener('pointerup',e=>this.sube(e));addEventListener('pointercancel',e=>{this.dedos.delete(e.pointerId);this.cuadro(null);});
    l.addEventListener('contextmenu',e=>e.preventDefault());l.addEventListener('wheel',e=>{e.preventDefault();if(j.activo)j.e.zoom(Math.exp(e.deltaY*.0011),e.clientX,e.clientY);},{passive:false});
    l.addEventListener('dblclick',e=>{const u=this.quien(e.clientX,e.clientY,false,'P');if(u)j.elegir(j.b.mias.filter(v=>v.tipo===u.tipo&&this.enPantalla(v)));});
    const m=$('#mini'),ir=e=>{const r=m.getBoundingClientRect();j.e.irA((e.clientX-r.left)/r.width*300-150,(e.clientY-r.top)/r.height*300-150);};
    m.addEventListener('pointerdown',e=>{m.setPointerCapture(e.pointerId);ir(e);});m.addEventListener('pointermove',e=>{if(e.buttons)ir(e);});m.addEventListener('contextmenu',e=>e.preventDefault());
    addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey)return;if(!j.activo)return;const k=e.key.toLowerCase();if(e.target.tagName==='BUTTON'&&(k===' '||k==='enter'))e.target.blur();
      if('1234567'.includes(k))j.grupo(GRUPOS[+k-1],e.shiftKey);else if(k==='escape')j.elegir([]);else if(k==='g')j.arengar();else if(k===' ')j.pausar();else this.teclas.add(k);if(k===' '||k.startsWith('arrow'))e.preventDefault();});
    addEventListener('keyup',e=>this.teclas.delete(e.key.toLowerCase()));addEventListener('blur',()=>{this.teclas.clear();this.dedos.clear();});}
  enPantalla(u){const p=this.j.e.pantalla(u.x,1,u.z);return p.x>0&&p.x<this.j.e.w&&p.y>0&&p.y<this.j.e.h;}
  /* el soldado más cercano al punto tocado */
  quien(x,y,dedo,bando){let m=null,md=dedo?34:26;for(const u of this.j.b.unidades){if(u.fuera||(bando&&u.bando!==bando))continue;const p=this.j.e.pantalla(u.x,1.3*(u.T.radio>1.1?1.4:1),u.z),d=Math.hypot(p.x-x,p.y-y)-(u.T.radio>1.1?8:0);if(d<md){md=d;m=u;}}return m;}

  baja(e){if(!this.j.activo)return;this.j.e.lienzo.setPointerCapture?.(e.pointerId);const p={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,b:e.button,dedo:e.pointerType!=='mouse',lejos:false,shift:e.shiftKey};this.dedos.set(e.pointerId,p);
    if(this.dedos.size===2){for(const d of this.dedos.values())d.lejos=true;this.cuadro(null);this.sep=null;}}
  mueve(e){const p=this.dedos.get(e.pointerId);if(!p)return;const E=this.j.e,ax=p.x,ay=p.y;p.x=e.clientX;p.y=e.clientY;
    if(this.dedos.size===2){const [a,b]=[...this.dedos.values()],s=Math.hypot(a.x-b.x,a.y-b.y);if(this.sep)E.zoom(this.sep/s,(a.x+b.x)/2,(a.y+b.y)/2);this.sep=s;return this.arrastra(ax,ay,p.x,p.y,.5);}
    if(!p.lejos&&Math.hypot(p.x-p.x0,p.y-p.y0)<(p.dedo?11:5))return;p.lejos=true;
    if(p.b===0&&(!p.dedo||this.zona))this.cuadro(p);else this.arrastra(ax,ay,p.x,p.y,1);}
  arrastra(ax,ay,bx,by,k){const E=this.j.e,a=E.suelo(ax,ay),b=E.suelo(bx,by);if(a&&b)E.mover((a.x-b.x)*k,(a.z-b.z)*k);}
  cuadro(p){const c=$('#cuadro');c.style.display=p?'block':'none';if(p)Object.assign(c.style,{left:Math.min(p.x,p.x0)+'px',top:Math.min(p.y,p.y0)+'px',width:Math.abs(p.x-p.x0)+'px',height:Math.abs(p.y-p.y0)+'px'});}
  sube(e){const p=this.dedos.get(e.pointerId);if(!p)return;this.dedos.delete(e.pointerId);this.sep=null;const j=this.j;if(!j.activo)return this.cuadro(null);
    if(p.lejos){if(p.b===0&&(!p.dedo||this.zona)&&$('#cuadro').style.display==='block'){const x0=Math.min(p.x,p.x0),x1=Math.max(p.x,p.x0),y0=Math.min(p.y,p.y0),y1=Math.max(p.y,p.y0);
        let L=j.b.mias.filter(u=>{const q=j.e.pantalla(u.x,1.2,u.z);return q.x>x0&&q.x<x1&&q.y>y0&&q.y<y1;});if(L.some(u=>u.T.modo!=='obrero'))L=L.filter(u=>u.T.modo!=='obrero');   // si hay soldados en el cuadro, los vecinos siguen trabajando
        j.elegir(L,p.shift);if(this.zona)j.zona();}return this.cuadro(null);}
    if(p.dedo||p.b===0){const u=this.quien(p.x,p.y,p.dedo,'P');
      if(u){j.elegir(p.dedo&&u.tipo!=='ohiggins'?j.b.mias.filter(v=>v.tipo===u.tipo&&Math.hypot(v.x-u.x,v.z-u.z)<9):[u],p.shift);return;}
      if(!p.dedo){j.elegir([]);return;}if(!j.elegidos.size)return;}
    if(p.b===2||p.dedo)this.orden(p.x,p.y,p.dedo);}
  orden(x,y,dedo){const j=this.j,us=[...j.elegidos];if(!us.length)return;const g=j.e.suelo(x,y);if(!g)return;const en=this.quien(x,y,dedo,'R'),obr=us.filter(u=>u.T.modo==='obrero'),tro=us.filter(u=>u.T.modo!=='obrero');
    if(en&&tro.length){j.b.atacar(tro,en);j.e.marcar(en.x,en.z,0xff5a4a);return j.ordenado();}
    if(obr.length){const f=barricadaEn(g.x,g.z),t=Object.entries(TRABAJOS).find(([,t])=>Math.hypot(t.x-g.x,t.z-g.z)<5);if(f)j.b.reparar(obr,f);else if(t)j.b.trabajar(obr,t[0]);else j.b.mover(obr,g.x,g.z);if(tro.length)j.b.mover(tro,g.x,g.z);}
    else j.b.mover(us,g.x,g.z);j.e.marcar(g.x,g.z);j.ordenado();}
  /* mover la cámara con el teclado */
  teclado(dt){const T=this.teclas,q=(...k)=>k.some(x=>T.has(x))?1:0,v=this.j.e.mira.d*.9*dt,x=q('d','arrowright')-q('a','arrowleft'),z=q('s','arrowdown')-q('w','arrowup');if(x||z)this.j.e.mover(x*v,z*v);if(q('+','='))this.j.e.zoom(1-dt);if(q('-'))this.j.e.zoom(1+dt);}
}
