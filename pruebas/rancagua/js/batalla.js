/* =========================================================
   BATALLA: las reglas del juego (tropas, combate, recursos, fases). Tampoco dibuja nada.
   Todo cambia en paso(dt). Lo que pasa y hay que mostrar u oír se anota en `eventos`.
   ========================================================= */
import {MAPA as M,FRENTES,TIPOS,TRABAJOS,REPARAR,FASES,DIFICULTAD,MAX_GENTE,VIDA_BARRICADA} from './datos.js';
import {libre,seVe,sePasa,cercaLibre,paso as caminar,aFrente,deFrente,barricadaEn,zonaDe} from './mapa.js';

const azar=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const SALIDA={x:0,z:-136,r:11};

export class Batalla{
  constructor(dif='normal'){this.dif=dif;this.unidades=[];this.eventos=[];this.proyectiles=[];this.id=1;this.t=0;
    this.rec={viveres:180,adobe:120,cartuchos:260};this.cola=[];this.bandera=100;this.barricadas={};
    for(const f in FRENTES)this.barricadas[f]={vida:VIDA_BARRICADA,max:VIDA_BARRICADA};
    this.cuenta={rechazados:0,heridos:0,cañones:0};this.arenga=0;this.salvados=0;this.salio=0;this.fin=null;
    for(const f in FRENTES){for(let i=0;i<4;i++)this.crear('infante',...deFrente(f,M.trinchera-5,-4.5+i*3));this.crear('canon',...deFrente(f,M.trinchera-9,0));}
    for(let i=0;i<6;i++)this.crear('granadero',-6+i*2.4,9);for(let i=0;i<5;i++)this.crear('dragon',-7+i*3.4,-10);
    for(let i=0;i<6;i++)this.crear('vecino',-6+i*2.4,14);this.crear('ohiggins',0,-4);
    this.irAFase(0);}

  /* ---------- Tropas ---------- */
  crear(tipo,x,z,extra){const T=TIPOS[tipo],D=DIFICULTAD[this.dif],vida=T.vida;
    const u={id:this.id++,tipo,T,bando:T.bando,x,z,giro:0,vida,max:vida,rec:azar(0,1),orden:null,puesto:[x,z],blanco:null,pensar:azar(0,.4),anim:'quieto',fase:Math.random(),luz:0,dano:T.dano*(T.bando==='R'?D.d:1),variante:0,...extra};
    if(tipo==='vecino')u.variante=u.id%2;this.unidades.push(u);return u;}
  get mias(){return this.unidades.filter(u=>u.bando==='P'&&!u.fuera);}
  get rivales(){return this.unidades.filter(u=>u.bando==='R'&&!u.fuera);}
  get gente(){return this.mias.length+this.cola.length;}
  entrenar(tipo){const T=TIPOS[tipo];if(this.gente>=MAX_GENTE)return'No cabe más gente en la plaza';if(this.rec.viveres<T.precio)return'Faltan víveres';
    this.rec.viveres-=T.precio;this.cola.push({tipo,falta:T.demora});return null;}

  /* ---------- Órdenes del jugador ---------- */
  mover(us,x,z){[x,z]=cercaLibre(x,z);const n=us.length,col=Math.ceil(Math.sqrt(n*1.6)),sep=us.some(u=>u.T.radio>1)?3:2.1;
    /* formación: filas mirando hacia donde caminan; los de a mano adelante y los cañones atrás */
    const cx=us.reduce((s,u)=>s+u.x,0)/n,cz=us.reduce((s,u)=>s+u.z,0)/n;let ax=x-cx,az=z-cz;const f=zonaDe(x,z);if(f!=='P'){ax=FRENTES[f].dx;az=FRENTES[f].dz;}const L=Math.hypot(ax,az)||1;ax/=L;az/=L;
    const orden={mano:0,fusil:1,obrero:2,canon:3},fila=[...us].sort((a,b)=>orden[a.T.modo]-orden[b.T.modo]||a.id-b.id);
    fila.forEach((u,i)=>{const c=i%col-(Math.min(col,n-(i/col|0)*col)-1)/2,r=(i/col|0);let px=x+az*c*sep-ax*r*sep,pz=z-ax*c*sep-az*r*sep;if(!libre(px,pz)||!seVe(x,z,px,pz))[px,pz]=[x+azar(-1,1),z+azar(-1,1)];
      u.puesto=[px,pz];u.guia=[x,z];u.orden={tipo:'ir'};u.blanco=null;u.directo=0;});}
  atacar(us,e){for(const u of us)if(u.T.modo==='obrero')continue;else{u.orden={tipo:'atacar',e};u.blanco=e;u.directo=0;}}
  trabajar(us,que){const T=TRABAJOS[que];us.filter(u=>u.T.modo==='obrero').forEach((u,i)=>{const a=u.id*2.4;u.puesto=[T.x+Math.cos(a)*3.2,T.z+Math.sin(a)*3.2];u.guia=u.puesto;u.orden={tipo:'trabajo',que};u.directo=0;});}
  reparar(us,f){us.filter(u=>u.T.modo==='obrero').forEach((u,i)=>{u.puesto=deFrente(f,M.trinchera-3,((u.id*5)%11)-5);u.guia=deFrente(f,M.trinchera-5,0);u.orden={tipo:'reparar',f};u.directo=0;});}
  gritar(){const o=this.mias.find(u=>u.tipo==='ohiggins');if(!o||this.arenga>0)return false;this.arenga=40;for(const u of this.mias)if(dist(u,o)<18){u.animo=10;u.vida=Math.min(u.max,u.vida+u.max*.25);u.luz=.5;}this.ev('arenga',o);return true;}
  noche(que){if(que==='reparar')for(const f in FRENTES)this.barricadas[f].vida=VIDA_BARRICADA;if(que==='cartuchos')this.rec.cartuchos+=180;
    if(que==='curar'){for(const u of this.mias)u.vida=u.max;for(let i=0;i<5&&this.gente<MAX_GENTE;i++)this.crear('infante',-5+i*2.4,5);}}

  /* ---------- Fases ---------- */
  get F(){return FASES[this.fase];}
  irAFase(i){this.fase=i;this.tf=0;this.pend=this.F.oleadas.flatMap(([t,f,g])=>Object.entries(g).map(([tipo,n])=>({t,f,tipo,n:/canon/.test(tipo)?n:Math.max(1,Math.round(n*DIFICULTAD[this.dif].f))}))).sort((a,b)=>a.t-b.t);
    this.total=this.pend.reduce((s,p)=>s+p.n,0);this.retirada=false;this.terminada=false;this.antes=this.foto();this.ev('fase');}
  /* foto: lo mínimo para seguir después desde el comienzo de esta fase */
  foto(){return JSON.parse(JSON.stringify({v:1,dif:this.dif,fase:this.fase,rec:this.rec,barr:Object.fromEntries(Object.entries(this.barricadas).map(([k,b])=>[k,b.vida])),cuenta:this.cuenta,
    gente:this.mias.concat(this.cola.map(c=>({tipo:c.tipo,x:0,z:4,vida:TIPOS[c.tipo].vida,puesto:[0,4]}))).map(u=>[u.tipo,+u.x.toFixed(1),+u.z.toFixed(1),Math.round(u.vida),u.orden&&u.orden.tipo!=='atacar'&&u.orden.tipo!=='ir'?u.orden:null,u.puesto.map(p=>+p.toFixed(1))])}));}
  static desde(s){const b=new Batalla(DIFICULTAD[s.dif]?s.dif:'normal');b.unidades=[];b.rec={...b.rec,...s.rec};b.cuenta={...b.cuenta,...s.cuenta};for(const f in FRENTES)b.barricadas[f].vida=Math.max(s.barr[f]||0,VIDA_BARRICADA*.35);
    for(const [t,x,z,v,o,p] of s.gente)if(TIPOS[t]?.bando==='P')b.crear(t,x,z,{vida:Math.min(TIPOS[t].vida,Math.max(v,TIPOS[t].vida*.5)),orden:o,puesto:p,guia:p});
    if(!b.mias.some(u=>u.tipo==='ohiggins'))b.crear('ohiggins',0,-4);b.eventos=[];b.irAFase(Math.min(FASES.length-1,s.fase|0));return b;}
  ev(tipo,a={},extra){this.eventos.push({tipo,x:a.x,z:a.z,...extra});}

  /* ---------- Un paso del reloj ---------- */
  paso(dt){if(this.fin)return;this.t+=dt;this.tf+=dt;this.arenga=Math.max(0,this.arenga-dt);
    while(this.pend.length&&this.pend[0].t<=this.tf){const p=this.pend.shift();
      for(let i=0;i<p.n;i++){const [x,z]=deFrente(p.f,/canon/.test(p.tipo)?138:azar(130,143),azar(-6,6));this.crear(p.tipo,x,z,{frente:p.f,lado:azar(-5.5,5.5),asalto:Math.random()<.3});}this.ev('llegan',{},{f:p.f});}
    if(this.cola.length){const c=this.cola[0];if((c.falta-=dt)<=0){this.cola.shift();const u=this.crear(c.tipo,azar(-4,4),azar(3,6));u.puesto=[azar(-10,10),azar(4,12)];u.guia=u.puesto;u.orden={tipo:'ir'};this.ev('refuerzo',u);}}
    for(const u of this.unidades)this.unidad(u,dt);this.separar(dt);this.balas(dt);
    this.unidades=this.unidades.filter(u=>!(u.fuera&&(u.adios-=dt)<=0));this.plaza(dt);this.avance(dt);}

  avance(dt){const F=this.F,quedan=this.rivales;
    if(this.terminada)return;
    if(F.fin==='tiempo'){if(this.tf>=F.dura)this.terminar();return;}
    if(F.fin==='limpio'&&!this.pend.length){
      if(!this.retirada&&quedan.length<=Math.max(2,this.total*.12)){this.retirada=true;this.ev('retirada');}
      if(this.retirada&&!quedan.length)this.terminar();return;}
    if(F.fin==='salida'){for(const u of this.mias)if(Math.hypot(u.x-SALIDA.x,u.z-SALIDA.z)<SALIDA.r&&u.tipo!=='canon'){u.fuera=true;u.adios=0;u.salvado=true;this.salvados++;this.ev('salvado',u);if(u.tipo==='ohiggins')this.salio=this.tf;}
      if(this.salio&&(this.tf-this.salio>25||!this.mias.some(u=>u.tipo!=='canon')))this.acabar('escape');}}
  terminar(){this.terminada=true;this.ev('fase-lista');}
  siguiente(){if(this.fase<FASES.length-1)this.irAFase(this.fase+1);}
  acabar(como){this.fin=como;this.ev('fin');}

  /* La bandera de la plaza: si los realistas la rodean sin que nadie la defienda, se pierde. */
  plaza(dt){if(this.F.fin==='salida')return;let r=0,p=0;for(const u of this.unidades)if(!u.fuera&&Math.hypot(u.x,u.z)<12){if(u.bando==='R')r++;else if(u.T.modo!=='obrero')p++;}
    this.enPlaza=r;if(r>p)this.bandera-=dt*Math.min(9,2+r-p);else if(!r)this.bandera=Math.min(100,this.bandera+dt*3);if(this.bandera<=0){this.bandera=0;this.acabar('bandera');}}

  /* ---------- Comportamiento de cada uno ---------- */
  unidad(u,dt){u.luz=Math.max(0,u.luz-dt*4);if(u.fuera){u.fase+=dt/.7;return;}
    if(u.vida<u.max&&u.bando==='P'&&this.t-(u.tocado||-99)>6)u.vida=Math.min(u.max,u.vida+dt*(Math.max(Math.abs(u.x),Math.abs(u.z))<M.plaza?4:1)*(u.tipo==='ohiggins'?2:1));   // descansar cura, sobre todo en la plaza
    u.rec-=dt;u.animo=Math.max(0,(u.animo||0)-dt);u.pensar-=dt;
    if(u.gesto>0){u.gesto-=dt;u.fase+=dt/u.dura;if(u.gesto>0&&u.T.modo!=='mano')return;}
    if(u.bando==='R')this.rival(u,dt);else this.mia(u,dt);}
  velocidad(u){return u.T.vel*(u.animo?1.3:1);}
  /* camina hacia (x,z); devuelve true al llegar */
  ir(u,x,z,dt,cerca=.6,guia){const d=Math.hypot(x-u.x,z-u.z);if(d<cerca){this.quieto(u,dt);return true;}
    if((u.mirar=(u.mirar||0)-dt)<=0){u.mirar=.35;u.directo=sePasa(u.x,u.z,x,z);}
    let dx,dz;if(u.directo||d<3){dx=x-u.x;dz=z-u.z;}else [dx,dz]=caminar(u.x,u.z,...(guia||[x,z]));
    const l=Math.hypot(dx,dz)||1,v=Math.min(d,this.velocidad(u)*dt),nx=u.x+dx/l*v,nz=u.z+dz/l*v;
    if(u.bando==='R'){const f=barricadaEn(nx,nz);if(f&&this.barricadas[f].vida>0){this.derribar(u,f,dt);return false;}}
    if(libre(nx,nz)){u.x=nx;u.z=nz;}else if(libre(nx,u.z))u.x=nx;else if(libre(u.x,nz))u.z=nz;else u.mirar=0;
    this.girar(u,dx,dz,dt);if(u.anim!=='andar'){u.anim='andar';u.fase=Math.random();}u.fase+=dt*this.velocidad(u)/(u.T.radio>1.1?5.5:3.4);
    /* si queda trabado cerca del destino, se conforma */
    u.traba=(u.traba||0)+dt;if(u.traba>1){const q=Math.hypot(u.x-(u.ax??1e9),u.z-(u.az??1e9));u.ax=u.x;u.az=u.z;u.traba=0;if(q<.35&&d<6)return true;}
    return false;}
  girar(u,dx,dz,dt){let a=Math.atan2(dx,dz)-u.giro;a=Math.atan2(Math.sin(a),Math.cos(a));u.giro+=a*Math.min(1,dt*(u.T.modo==='canon'?3:10));}
  quieto(u,dt){if(u.gesto>0)return;if(u.anim!=='quieto'){u.anim='quieto';u.fase=Math.random();}u.fase+=dt/1.6;}
  gesto(u,anim,dura){u.anim=anim;u.fase=0;u.gesto=u.dura=dura;}

  mia(u,dt){const o=u.orden,T=u.T;
    if(T.modo==='obrero')return this.vecino(u,dt);
    if(o?.tipo==='atacar'){if(o.e.fuera){u.orden=null;u.puesto=[u.x,u.z];u.blanco=null;}else return this.pelear(u,o.e,dt);}
    if(o?.tipo==='ir'){if(this.ir(u,...u.puesto,dt,.7,u.guia))u.orden=null;return;}
    /* sin órdenes: defiende su puesto y no se aleja demasiado */
    const lejos=Math.hypot(u.x-u.puesto[0],u.z-u.puesto[1]);
    if(u.pensar<=0){u.pensar=.35;const r=T.modo==='mano'?15:T.alcance;if(u.blanco?.fuera||(u.blanco&&(dist(u,u.blanco)>r+3||lejos>18)))u.blanco=null;if(!u.blanco&&lejos<14)u.blanco=this.buscar(u,r);}
    if(u.blanco&&!u.blanco.fuera)return this.pelear(u,u.blanco,dt);
    if(lejos>1.2)this.ir(u,...u.puesto,dt);else this.quieto(u,dt);}

  vecino(u,dt){const o=u.orden;if(!o){this.quieto(u,dt);return;}
    if(o.tipo==='ir'){if(this.ir(u,...u.puesto,dt,.7,u.guia))u.orden=null;return;}
    if(!this.ir(u,...u.puesto,dt,.9,u.guia)&&Math.hypot(u.x-u.puesto[0],u.z-u.puesto[1])>2)return;
    const b=o.tipo==='reparar'?this.barricadas[o.f]:null;
    if(b&&(b.vida>=b.max||this.rec.adobe<=0)){this.quieto(u,dt);return;}
    if(b){b.vida=Math.min(b.max,b.vida+REPARAR.vida*dt);this.rec.adobe=Math.max(0,this.rec.adobe-REPARAR.adobe*dt);this.girar(u,FRENTES[o.f].dx,FRENTES[o.f].dz,dt);}
    else{const t=TRABAJOS[o.que];this.rec[o.que]+=t.rinde*dt;this.girar(u,t.x-u.x,t.z-u.z,dt);}
    if(u.anim!=='trabajo'){u.anim='trabajo';u.fase=Math.random();}u.fase+=dt/1.1;}

  rival(u,dt){const T=u.T,d=Math.max(Math.abs(u.x),Math.abs(u.z));
    if(this.retirada){const [x,z]=deFrente(u.frente,143,u.lado);if(this.ir(u,x,z,dt,4)||d>139){u.fuera=true;u.adios=0;this.cuenta.rechazados++;}return;}
    if(u.pensar<=0){u.pensar=.45;const r=T.modo==='mano'?9:T.alcance;if(u.blanco&&(u.blanco.fuera||dist(u,u.blanco)>r+2))u.blanco=null;if(!u.blanco)u.blanco=this.buscar(u,r);}
    const b=this.barricadas[u.frente],{r}=aFrente(u.frente,u.x,u.z);
    if(T.modo==='canon'){if(r>98)return void this.ir(u,...deFrente(u.frente,97,u.lado*.4),dt,1.5);
      const [bx,bz]=deFrente(u.frente,M.trinchera,0);if(b.vida>0)return this.cañonazo(u,{x:bx,z:bz,barricada:u.frente},dt);if(u.blanco)return this.pelear(u,u.blanco,dt);return void this.ir(u,...deFrente(u.frente,74,0),dt,3);}
    if(u.blanco&&!(u.asalto&&b.vida>0&&r>M.trinchera)){const e=u.blanco,f=zonaDe(u.x,u.z);
      /* a sable no puede alcanzar a quien está detrás de una barricada en pie: primero la derriba */
      if(T.modo!=='mano'||!(b.vida>0&&r>M.trinchera&&aFrente(u.frente,e.x,e.z).r<M.trinchera))return this.pelear(u,e,dt);}
    if(b.vida>0&&r>M.trinchera-1)return void this.ir(u,...deFrente(u.frente,M.trinchera-4,u.lado),dt,.5);
    this.ir(u,(u.id%5-2)*1.8,((u.id>>2)%5-2)*1.8,dt,1.5,[0,0]);}

  buscar(u,r){let m=null,md=1e9;for(const e of this.unidades){if(e.bando===u.bando||e.fuera)continue;let d=dist(u,e);if(d>r)continue;if(u.T.modo==='canon'&&d<5)continue;if(e.T.modo==='obrero'||e.T.modo==='canon')d+=5;if(d<md&&seVe(u.x,u.z,e.x,e.z)){m=e;md=d;}}return m;}

  pelear(u,e,dt){const T=u.T;let modo=T.modo;
    if(modo==='canon')return this.cañonazo(u,e,dt);
    const seco=modo==='fusil'&&u.bando==='P'&&this.rec.cartuchos<1,alc=(modo==='mano'||seco?2.4:T.alcance)+e.T.radio;   // sin cartuchos se pelea a la bayoneta
    const d=dist(u,e);if(d>alc||(d>3&&modo==='fusil'&&!seco&&!seVe(u.x,u.z,e.x,e.z))){this.ir(u,e.x,e.z,dt,.5);return;}
    this.girar(u,e.x-u.x,e.z-u.z,dt);
    if(u.rec>0){this.quieto(u,dt);return;}
    u.rec=T.cada*azar(.85,1.15);const fuerza=u.dano*(u.animo?1.4:1)*azar(.8,1.2);
    if(modo==='fusil'&&!seco&&d>2.6){if(u.bando==='P')this.rec.cartuchos--;this.gesto(u,'tiro',.55);this.ev('tiro',u,{giro:u.giro});this.golpear(e,fuerza,u,true);}
    else{this.gesto(u,'golpe',.5);this.ev('golpe',e);this.golpear(e,modo==='fusil'?fuerza*.7:fuerza,u,false);}}

  /* t puede ser un soldado o la barricada */
  cañonazo(u,t,dt){const d=Math.hypot(t.x-u.x,t.z-u.z);if(d>u.T.alcance+2){this.ir(u,t.x,t.z,dt,1);return;}this.girar(u,t.x-u.x,t.z-u.z,dt);if(u.rec>0){this.quieto(u,dt);return;}
    u.rec=u.T.cada*azar(.9,1.1)*(u.bando==='P'&&this.F.sinAgua?1.8:1);this.gesto(u,'tiro',.9);this.ev('cañon',u,{giro:u.giro});
    this.proyectiles.push({x0:u.x+Math.sin(u.giro)*2,z0:u.z+Math.cos(u.giro)*2,x1:t.x+azar(-.8,.8),z1:t.z+azar(-.8,.8),t:0,dura:d/45+.15,de:u,barricada:t.barricada});}
  balas(dt){for(const p of this.proyectiles){p.t+=dt;if(p.t<p.dura)continue;p.listo=true;this.ev('impacto',{x:p.x1,z:p.z1});
      if(p.barricada)this.dañarBarricada(p.barricada,p.de.dano);
      for(const e of this.unidades)if(e.bando!==p.de.bando&&!e.fuera){const d=Math.hypot(e.x-p.x1,e.z-p.z1);if(d<p.de.T.area)this.golpear(e,p.de.dano*(p.barricada?.35:1)*(1-d/p.de.T.area*.5),p.de,true);}}
    this.proyectiles=this.proyectiles.filter(p=>!p.listo);}

  derribar(u,f,dt){this.girar(u,-FRENTES[f].dx,-FRENTES[f].dz,dt);if(u.rec>0){this.quieto(u,dt);return;}u.rec=u.T.cada;this.gesto(u,'golpe',.5);this.dañarBarricada(f,u.dano*.8);this.ev('astillas',{x:u.x-FRENTES[f].dx*2,z:u.z-FRENTES[f].dz*2});}
  dañarBarricada(f,n){const b=this.barricadas[f];if(b.vida<=0)return;b.vida=Math.max(0,b.vida-n);b.golpe=this.t;if(b.vida<=0){const [x,z]=deFrente(f,M.trinchera,0);this.ev('cae-barricada',{x,z},{f});}}

  golpear(e,n,de,deLejos){if(e.fuera)return;
    /* la barricada en pie protege a los de adentro de los tiros de afuera */
    if(deLejos&&e.bando==='P'){const f=zonaDe(e.x,e.z);if(f!=='P'&&this.barricadas[f].vida>0&&aFrente(f,e.x,e.z).r<M.trinchera&&aFrente(f,de.x,de.z).r>M.trinchera)n*=.5;}
    e.vida-=n;e.luz=.7;e.tocado=this.t;if(e.vida>0){if(!e.blanco&&e.orden?.tipo!=='ir'&&e.T.modo!=='obrero'&&de.T.modo!=='canon'&&dist(e,de)<e.T.alcance+8)e.blanco=de;return;}
    e.vida=0;e.fuera=true;e.adios=2.2;e.anim='rendido';e.fase=0;e.gesto=0;
    if(e.bando==='R'){this.cuenta.rechazados++;if(e.tipo==='canonR'){this.cuenta.cañones++;this.rec.cartuchos+=70;this.ev('clavado',e);}else this.ev('rendido',e);}
    else{this.cuenta.heridos++;this.ev('herido',e);if(e.tipo==='ohiggins')this.acabar('ohiggins');}}

  separar(dt){const L=this.unidades;for(let i=0;i<L.length;i++){const a=L[i];if(a.fuera)continue;for(let j=i+1;j<L.length;j++){const b=L[j];if(b.fuera)continue;const dx=b.x-a.x,dz=b.z-a.z,m=a.T.radio+b.T.radio;if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz);if(d>=m)continue;
        const f=Math.min(.12,(m-d)*dt*4),ux=d>.01?dx/d:Math.cos(i),uz=d>.01?dz/d:Math.sin(i),pa=a.T.modo==='canon'?.1:1,pb=b.T.modo==='canon'?.1:1;
        this.empujar(a,-ux*f*pa,-uz*f*pa);this.empujar(b,ux*f*pb,uz*f*pb);}}}
  empujar(u,x,z){const nx=u.x+x,nz=u.z+z;if(!libre(nx,nz))return;if(u.bando==='R'){const f=barricadaEn(nx,nz);if(f&&this.barricadas[f].vida>0)return;}u.x=nx;u.z=nz;}
}
