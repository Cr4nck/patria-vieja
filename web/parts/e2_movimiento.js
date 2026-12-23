/* =========================================================
   MOVIMIENTO LIBRE: impulso, doble salto, trepar rocas y casas,
   caminar por los techos, planear con el poncho y corrientes de viento.
   El jugador choca con la altura real de cada casa, muro y barco; los rivales usan blocked().
   Las rukas y el rewe no se trepan, por respeto.
   ========================================================= */

/* ---------- Altura de techos ---------- */
const TECHO=new Map();
function techoAdd(b){for(let i=Math.floor((b.x0-1)/20);i<=Math.floor((b.x1+1)/20);i++)for(let j=Math.floor((b.z0-1)/20);j<=Math.floor((b.z1+1)/20);j++){const k=i+','+j;if(!TECHO.has(k))TECHO.set(k,[]);TECHO.get(k).push(b);}}
/* caja con techo a dos aguas: h = alto del muro, th = alto del techo, eje = hacia dónde corre la cumbrera */
const cajaT=(x,z,w,d,h,th=0,eje='x',ry=0)=>{const c=Math.cos(ry),s=Math.sin(ry),X=(Math.abs(c)*w+Math.abs(s)*d)/2,Z=(Math.abs(s)*w+Math.abs(c)*d)/2,b={x0:x-X,x1:x+X,z0:z-Z,z1:z+Z,x,z,w,d,h,th,eje,c,s};techoAdd(b);return b;};
for(const h of HOUSES){const g=Math.abs(Math.sin(h.ry));if(g>.01&&g<.99)continue;/* las casas giradas de La Chimba siguen como obstáculo redondo */const v=g>.5;cajaT(h.x,h.z,v?h.d:h.w,v?h.w:h.d,h.h,h.th,v?'z':'x');}
for(const h of HOUSES)if(h.moj!==undefined){const c=Math.cos(h.ry),s=Math.sin(h.ry),b=h.d/2-1.4;cajaT(h.x+c*h.moj+s*b,h.z-s*h.moj+c*b,Math.abs(c)>.5?3.9:2.8,Math.abs(c)>.5?2.8:3.9,h.h+.22,1.05,Math.abs(c)>.5?'z':'x');}   // mojinetes de los portones
cajaT(-39.6,0,3,44,14.4);cajaT(-39.4,0,2.8,13.6,17,2.5,'x');cajaT(-43.3,-14.5,6.2,6.2,20,3);cajaT(-61.2,0,39.5,16,16.2,4);cajaT(-61.2,-14.6,39.5,13.2,10.4,2.3);cajaT(-61.2,14.6,39.5,13.2,10.4,2.3);   // Catedral
cajaT(-17.5,-43.7,11,11,8.2,2.4);cajaT(-3,-43.7,18,11,10.7);cajaT(-3,-43.9,17.4,8.6,10.7,2.1);cajaT(-3,-38.1,18,.6,11.8);cajaT(-3,-40.9,4.8,4.8,18);cajaT(14.5,-43.7,17,11,9.4,2.4);   // palacio, Real Audiencia y Cabildo
cajaT(-18.75,-60.1,8.5,21.8,5.6,2,'z');cajaT(18.75,-60.1,8.5,21.8,5.6,2,'z');cajaT(0,-77,46,12,5.6,2.4);cajaT(60,39.3,5,5.4,8.4,2.4,'z');   // patios de atrás y portada de la Casa Colorada
cajaT(-120,48,30,22,12,4);cajaT(-180,180,45,45,14.2);cajaT(-180,202.6,14,2,15.5,3.5);                          // Consulado y Moneda
for(const [x,z,s] of [[60,-113.5,1],[60,66.5,1],[60,126.5,1],[30,272,-1]]){cajaT(x,z,14,30,12,5,'z');cajaT(x,z+15.5*s,16,2,15,4);cajaT(x-9*s,z+13*s,7,7,25);}   // iglesias
/* Valparaíso: casas de los cerros (giradas y con base en la ladera), bodegas, La Matriz, castillo y barcos */
for(const h of VHOUSES)cajaT(h.x,h.z,h.w,h.d,h.base+h.alto,h.th,'x',h.ry);
{const y=H(ADUANA.x,ADUANA.z);cajaT(ADUANA.x,ADUANA.z,31,13,y+6,3);}
{const y=H(MATRIZ.x,MATRIZ.z);cajaT(MATRIZ.x,MATRIZ.z,10,18,y+7,3.4,'z');cajaT(MATRIZ.x,MATRIZ.z-10,4.6,4.6,y+14.5);}
{const y=CASTILLO.h-.3,x=CASTILLO.x,z=CASTILLO.z,h=11;cajaT(x,z-h,23,1.2,y+3);cajaT(x-h,z,1.2,22,y+3);cajaT(x+h,z,1.2,22,y+3);cajaT(x-7,z+h,8,1.2,y+3);cajaT(x+7,z+h,8,1.2,y+3);for(const a of [-h,h])for(const b of [-h,h])cajaT(x+a,z+b,3.6,3.6,y+5);cajaT(x-3,z+3,8,6,y+4,2);}
for(const s of SHIPS){const k=s.g.scale.x,ry=s.g.rotation.y,px=s.g.position.x,pz=s.g.position.z;s.cajas=[cajaT(px,pz,4.6*k,16.2*k,2*k+s.y,0,'x',ry),cajaT(px+Math.sin(ry)*6.4*k,pz+Math.cos(ry)*6.4*k,4*k,3.6*k,3.2*k+s.y,0,'x',ry)];for(const c of s.cajas)c.h0=c.h-s.y;}
/* Wallmapu: empalizada, torre y casa del fuerte de la frontera */
{const x=FUERTE.x,z=FUERTE.z,y=H(x,z),h=18;cajaT(x,z-h,37,1,y+4.7);cajaT(x-h,z,1,36,y+4.7);cajaT(x+h,z,1,36,y+4.7);cajaT(x-10.5,z+h,15,1,y+4.7);cajaT(x+10.5,z+h,15,1,y+4.7);cajaT(x+h-3,z+h-3,5.4,5.4,y+8.4,2.2);cajaT(x-6,z-6,14,9,y+4,2.4);}
/* Fuerte de Arauco: muro, torres y casa */
{const x=ARAUCO.x,z=ARAUCO.z,y=H(x,z);cajaT(x,z+19,30,1.2,y+4.4);cajaT(x,z+37,30,1.2,y+4.2);for(const s of [-15,15]){cajaT(x+s,z+28,1.2,18,y+4.2);cajaT(x+s,z+19,5,5,y+6,2);}cajaT(x,z+31,18,7,y+3.6,2.6);}
function techo(x,z){const c=TECHO.get(Math.floor(x/20)+','+Math.floor(z/20));let m=-99;if(c)for(const b of c){if(x<b.x0||x>b.x1||z<b.z0||z>b.z1)continue;let u=x-b.x,v=z-b.z;
  if(b.s){const q=u*b.c-v*b.s;v=u*b.s+v*b.c;u=q;if(Math.abs(u)>b.w/2||Math.abs(v)>b.d/2)continue;}
  const y=b.h+(b.th?b.th*(1-(b.eje==='x'?Math.abs(v)/(b.d+1.5):Math.abs(u)/(b.w+1.5))*2):0);if(y>m)m=y;}return m;}
/* donde pisa el jugador */
const suelo=(x,z)=>Math.max(H(x,z),techo(x,z));

/* ---------- Obstáculos que no son casas ---------- */
let OTROS=null;const NCUADRAS=BI.length*BJ.length-1;
/* alto de cada obstáculo redondo fuera de Santiago: las casas las resuelve techo(); árboles, rukas y rewe no se saltan */
{const ALTO=new Map(),pon=(x,z,h)=>ALTO.set(x+','+z,h);for(const h of VHOUSES)pon(h.x,h.z,-99);for(const t of STREES)pon(t.x,t.z,5);for(const k of RUKAS)for(const d of [0,.45,-.45])pon(k.x,k.z+k.r*d,k.r*1.3);pon(REWE.x,REWE.z,5);for(const h of HORSES)pon(h.g.position.x,h.g.position.z,2.4);
  for(const G of [VGRID,SGRID])for(const L of G.values())for(const c of L)c[3]=ALTO.get(c[0]+','+c[1])??(c[2]<.8?1.3:2.6);
  for(const q of SRECT)if(Math.hypot((q[0]+q[2])/2-CORRAL.x,(q[1]+q[3])/2-CORRAL.z)<16)q[4]=1.4;}
const enAgua=(x,z,r)=>x<-1500?z<shoreZ(x-VX)-1.5&&!(Math.abs(x-MUELLE.x)<MUELLE.w/2-r&&z>MUELLE.z0+r):z>SRIVER.z0-r&&z<SRIVER.z1+r&&!(x>FORD.x0+r&&x<FORD.x1-r)||Math.hypot(x-LAGUNA.x,z-LAGUNA.z)<LAGUNA.r+r;
function choqueZona(x,z,y,r){const v=x<-1500;if(v?Math.abs(x-VX)>320||z<-240||z>270:x<SUR.x0||x>SUR.x1||z<SUR.z0||z>SUR.z1)return true;
  /* caminando no se entra al agua; por el aire sí, y al caer se vuelve a la orilla */
  if(pl.ground&&y<1.7&&enAgua(x,z,r)&&techo(pl.x,pl.z)<-50)return true;
  for(const q of v?VRECT:SRECT){if(q[4]===undefined)q[4]=techo((q[0]+q[2])/2,(q[1]+q[3])/2)>-50?-99:12;if(x>q[0]-r&&x<q[2]+r&&z>q[1]-r&&z<q[3]+r&&y<H((q[0]+q[2])/2,(q[1]+q[3])/2)+q[4])return true;}
  const L=(v?VGRID:SGRID).get(Math.floor(x/20)+','+Math.floor(z/20));if(L)for(const c of L)if(Math.hypot(x-c[0],z-c[1])<c[2]+r&&y<H(c[0],c[1])+c[3])return true;
  for(const c of CIRC)if((v?c[0]<-1500:c[1]>1500)&&Math.hypot(x-c[0],z-c[1])<c[2]+r&&y<H(c[0],c[1])+2.9)return true;
  return false;}
/* si cae al agua: chapuzón y de vuelta a la última orilla que pisó */
function aguaTick(){const h=H(pl.x,pl.z);if(pl.ground&&h>-.7&&pl.y<h+.5&&!blocked(pl.x,pl.z,.45)){pl.seco=[pl.x,pl.z];return;}
  if(h>-1||pl.y>-.5||!pl.seco||Math.hypot(pl.seco[0]-pl.x,pl.seco[1]-pl.z)>500)return;
  chispas(pl.x,0,pl.z,{n:26,col:0xbfe8ff,v:5,up:5,g:-12,life:.7,size:.4,kind:1});vfxSuelo(pl.x,pl.z,0xbfe8ff,2.6,.6,0,-.1);tone(180,.3,'sine',.06,-90);if(pl.glide)cerrarPoncho();
  pl.trepa=pl.sube=null;pl.x=pl.seco[0];pl.z=pl.seco[1];pl.y=H(pl.x,pl.z);pl.mx=pl.mz=pl.vy=0;pl.dash=0;pl.ground=true;pl.saltos=0;pl.pica=null;toast('¡Al agua! Volviste a la orilla');}
/* los barcos suben y bajan con el mar, y su cubierta también */
function barcosTick(){for(const s of SHIPS)for(const c of s.cajas)c.h=c.h0+s.g.position.y;}
function choque(x,z,y,r){if(x<-1500||z>1500)return choqueZona(x,z,y,r);
  if(x<-330||x>360||z<-380||z>330)return true;
  if(!OTROS)OTROS=RECTS.slice(NCUADRAS).map(q=>[...q,Math.abs(q[2]-q[0])>200?4:techo((q[0]+q[2])/2,(q[1]+q[3])/2)>1?-9:2.7]);
  for(const q of OTROS)if(y<(q[4]===4&&!pl.ground?-9:q[4])&&x>q[0]-r&&x<q[2]+r&&z>q[1]-r&&z<q[3]+r)return true;
  const c1=c=>Math.hypot(x-c[0],z-c[1])<c[2]+r;
  for(const c of CIRC)if(c1(c)&&y<H(c[0],c[1])+(c[2]>4?5:2.9))return true;
  const e=EGRID.get(Math.floor(x/20)+','+Math.floor(z/20));if(e)for(const c of e)if(c1(c)&&y<H(c[0],c[1])+(c[2]<.8?1.3:2.4))return true;
  return y<6&&x>BRIDGE.x0-r&&x<BRIDGE.x1+r&&z>RIVER.z0-1&&z<RIVER.z1+1.2&&(x<BRIDGE.x0+r||x>BRIDGE.x1-r);}
/* los rivales no suben paredes de roca */
const empinado=(x,z,f)=>enRoca(x,z)>0&&H(x+(x-f.x)*4,z+(z-f.z)*4)-H(f.x,f.z)>1.4*Math.max(.05,Math.hypot(x-f.x,z-f.z)*5);

/* ---------- Entrada ---------- */
const _v=new THREE.Vector3();
function moveVec(){let ix=0,iy=0;if(held('up')||keys.ArrowUp)iy+=1;if(held('down')||keys.ArrowDown)iy-=1;if(held('left')||keys.ArrowLeft)ix-=1;if(held('right')||keys.ArrowRight)ix+=1;
  if(joy.id!==null){ix=joy.x;iy=-joy.y;}pl.ix=ix;pl.iy=iy;const fx=-Math.sin(camS.yaw),fz=-Math.cos(camS.yaw);const rx=-fz,rz=fx;
  return _v.set(fx*iy+rx*ix,0,fz*iy+rz*ix);}
const PASO=.95;                        // escalón que se sube caminando
const alto=(x,z,y)=>suelo(x,z)>y+PASO;
/* mueve por ejes; devuelve true si topó con un muro */
function tryMove(dx,dz,r=.42){let muro=false;
  if(dx){const s=Math.sign(dx)*r,x=pl.x+dx;if(alto(x+s,pl.z,pl.y)||alto(x+s,pl.z+.26,pl.y)||alto(x+s,pl.z-.26,pl.y)){muro=true;pl.mx*=.2;}else if(!choque(x,pl.z,pl.y,r))pl.x=x;else pl.mx*=.2;}
  if(dz){const s=Math.sign(dz)*r,z=pl.z+dz;if(alto(pl.x,z+s,pl.y)||alto(pl.x+.26,z+s,pl.y)||alto(pl.x-.26,z+s,pl.y)){muro=true;pl.mz*=.2;}else if(!choque(pl.x,z,pl.y,r))pl.z=z;else pl.mz*=.2;}
  return muro;}
/* si quedó dentro de algo (al cargar la partida o aterrizar), lo saca al lugar libre más cercano */
function pushOut(){const malo=(x,z,r)=>choque(x,z,pl.y,r)||alto(x,z,pl.y);if(!malo(pl.x,pl.z,.36))return;
  for(let r=.4;r<42;r+=r<3?.4:1)for(let a=0;a<16;a++){const x=pl.x+Math.cos(a/16*6.28)*r,z=pl.z+Math.sin(a/16*6.28)*r;if(!malo(x,z,.45)&&suelo(x,z)<=pl.y+PASO){pl.x=x;pl.z=z;return;}}}

/* ---------- Saltar, planear, esquivar ---------- */
const AYUDAS={};let ayudaT=0;
function ayuda(k,t){if(AYUDAS[k]||ayudaT>0)return;AYUDAS[k]=1;ayudaT=6;toast(t);}
const teclaSalto=()=>isTouch?'el botón de saltar':keyName(BIND.jump);
function abrirPoncho(){if(pl.stam<5)return;pl.glide=true;glider.visible=true;pl.vy=Math.max(pl.vy,-1);tone(260,.25,'sine',.04,260);ayuda('planea',isTouch?'Planeas con el poncho: guía con el joystick y busca las corrientes de viento':'Planeas con el poncho: guía con las teclas de moverte y busca las corrientes de viento');}
function cerrarPoncho(){pl.glide=false;glider.visible=false;}
function jump(){if(paused||pl.sube)return;const c=activeC();
  if(pl.trepa){if(pl.iy<-.35){soltarMuro(7,7.5);return;}if(pl.stam>=12&&!(pl.brinco>0)){pl.stam-=12;pl.brinco=.26;tone(360,.1,'sine',.04,240);polvo(pl.x,pl.y+.3,pl.z,4);}return;}
  if(pl.glide){cerrarPoncho();return;}
  if(pl.ground||pl.coyote>0){if(c.lock>.15&&!/Attack|Tiro|Spell/.test(c.curName)){pl.quiereSalto=.16;return;}
    pl.vy=9.4;pl.ground=false;pl.coyote=0;pl.saltos=1;pl.quiereMuro=.55;c.play('Jump_Start',{once:true,lock:.01});c.lock=0;tone(300,.09,'sine',.035,180);polvo(pl.x,pl.y,pl.z,5);return;}
  const alt=pl.y-suelo(pl.x,pl.z);
  if((pl.saltos||0)<2){pl.saltos=2;pl.vy=8.8;pl.giro=.42;pl.quiereMuro=.55;tone(420,.12,'sine',.045,260);chispas(pl.x,pl.y+.2,pl.z,{n:10,col:0xffffff,v:3.4,up:-.6,g:0,life:.35,size:.34,kind:1});vfxSuelo(pl.x,pl.z,0xffffff,1.5,.3,0,pl.y);return;}
  if(alt>1.7||enViento()){abrirPoncho();return;}
  pl.quiereSalto=.16;}
function dodge(){if(paused||pl.sube)return;if(pl.trepa){soltarMuro(5,2);return;}if(pl.glide||pl.dash>0||pl.stam<14||(!pl.ground&&pl.dashAire))return;
  pl.stam-=14;pl.dash=pl.ground?.3:.24;pl.inv=.4;if(!pl.ground){pl.dashAire=true;pl.vy=1.5;}
  const v=moveVec();if(v.lengthSq()<.01)v.set(Math.sin(pl.face),0,Math.cos(pl.face));else pl.corre=true;/* si sigues apretando hacia un lado, sales corriendo */
  pl.dashDir.copy(v.normalize());pl.face=Math.atan2(v.x,v.z);const c=activeC();c.lock=0;c.play('Dodge_Forward',{once:true,speed:1.5});tone(300,.12,'sine',.03,200);pl.sombra=.3;if(pl.ground)polvo(pl.x,pl.y,pl.z,7);}

/* ---------- Trepar ---------- */
/* dirección que sale del muro a la altura del pecho, o null si no hay muro cerca */
function normalMuro(x,z,y,d=.95){let sx=0,sz=0;for(let i=0;i<16;i++){const a=i*.3927,cx=Math.cos(a),cz=Math.sin(a);if(suelo(x+cx*d,z+cz*d)>y+1){sx-=cx;sz-=cz;}}const l=Math.hypot(sx,sz);return l<.4?null:[sx/l,sz/l];}
function agarrar(n){if(pl.stam<6)return false;pl.trepa={nx:n[0],nz:n[1],t:0};pl.brinco=0;pl.vy=pl.mx=pl.mz=0;pl.glide&&cerrarPoncho();pl.dash=0;pl.giro=0;pl.saltos=2;pl.dashAire=false;pl.corre=false;const c=activeC();c.lock=0;c.play('Jump_Idle',{fade:.12});tone(200,.06,'square',.03);
  ayuda('trepa',isTouch?'¡Trepas! Joystick arriba para subir. El círculo amarillo es tu aliento: descansa en las repisas':'¡Trepas! '+keyName(BIND.up)+' sube, '+keyName(BIND.jump)+' da un brinco. El círculo amarillo es tu aliento: descansa en las repisas');return true;}
function soltarMuro(v,vy){const t=pl.trepa;pl.trepa=null;pl.mx=t.nx*v;pl.mz=t.nz*v;pl.vy=vy;pl.face=Math.atan2(t.nx,t.nz);pl.ground=false;pl.sinMuro=.45;pl.saltos=1;activeC().play('Jump_Start',{once:true,lock:.01});tone(340,.1,'sine',.04,200);}
function updTrepa(dt,c){const w=pl.trepa;w.t+=dt;const rx=Math.cos(camS.yaw),rz=-Math.sin(camS.yaw);let tx=-w.nz,tz=w.nx;if(tx*rx+tz*rz<0){tx=-tx;tz=-tz;}
  let sube=pl.iy*3.6,lado=pl.ix*3;if(Math.abs(pl.iy)<.15)sube=0;if(Math.abs(pl.ix)<.2)lado=0;if(pl.brinco>0){pl.brinco-=dt;sube=9.5;}
  const mueve=Math.hypot(sube,lado);pl.stam-=dt*(pl.brinco>0?0:mueve>.2?7.5:1.2);
  if(pl.stam<=0){pl.stam=0;soltarMuro(1.5,0);pl.sinMuro=1.2;toast('Te quedaste sin aliento');return;}
  pl.y+=sube*dt;const px=pl.x,pz=pl.z;pl.x+=tx*lado*dt;pl.z+=tz*lado*dt;if(choque(pl.x,pl.z,pl.y,.3)){pl.x=px;pl.z=pz;}
  c.fase=(c.fase||0)+Math.max(Math.abs(sube),Math.abs(lado))*dt*2.5;
  const g=suelo(pl.x,pl.z);if(pl.y<=g+.02&&sube<=0&&w.t>.2){pl.y=g;pl.trepa=null;pl.ground=true;pl.sinMuro=.3;return;}
  const n=normalMuro(pl.x,pl.z,pl.y,1.15);
  if(n){const k=Math.min(1,dt*9);w.nx+=(n[0]-w.nx)*k;w.nz+=(n[1]-w.nz)*k;const l=Math.hypot(w.nx,w.nz)||1;w.nx/=l;w.nz/=l;
    let d=0;for(;d<1.6;d+=.08)if(suelo(pl.x-w.nx*d,pl.z-w.nz*d)>pl.y+1)break;if(d<1.6){const e=(d-.5)*Math.min(1,dt*16);pl.x-=w.nx*e;pl.z-=w.nz*e;}
  }else{ // no hay más muro al frente: arriba está el borde
    for(const q of [.9,1.3,1.8]){const x=pl.x-w.nx*q,z=pl.z-w.nz*q,y=suelo(x,z);if(y>pl.y-.6&&y<pl.y+2.2&&!choque(x,z,y,.36)){pl.trepa=null;pl.sube={t:0,x0:pl.x,y0:pl.y,z0:pl.z,x,y,z};c.play('Jump_Start',{once:true,speed:1.2,lock:.01});return;}}
    pl.trepa=null;pl.sinMuro=.25;pl.ground=false;return;}
  const tf=Math.atan2(-w.nx,-w.nz);let a=tf-pl.face;a=Math.atan2(Math.sin(a),Math.cos(a));pl.face+=a*Math.min(1,dt*14);}
function updSube(dt,c){const s=pl.sube;s.t+=dt/.34;const k=Math.min(1,s.t),a=suav(0,.65,k),b=suav(.3,1,k);pl.y=lerp(s.y0,s.y+.25*Math.sin(k*3.14),a);pl.x=lerp(s.x0,s.x,b);pl.z=lerp(s.z0,s.z,b);
  if(k>=1){pl.sube=null;pl.y=suelo(pl.x,pl.z);pl.ground=true;pl.vy=0;pl.saltos=0;c.play('Jump_Land',{once:true,speed:1.8,lock:.08});polvo(pl.x,pl.y,pl.z,6);}}

/* ---------- Corrientes de viento ---------- */
const VIENTOS=[{x:VX+62,z:44,r:5,top:46},{x:VX-58,z:-38,r:5,top:40},{x:VX+24,z:-104,r:5,top:34},{x:-250,z:SZ-30,r:5,top:50},{x:-118,z:SZ+34,r:5,top:42},{x:58,z:SZ+92,r:5,top:36},
  {x:166,z:22,r:5,top:40},{x:182,z:64,r:5,top:46},{x:30,z:30,r:4.5,top:34},{x:-30,z:216,r:5,top:36},{x:-30,z:-206,r:5,top:36}];
const enViento=()=>VIENTOS.find(v=>Math.hypot(pl.x-v.x,pl.z-v.z)<v.r&&pl.y<v.top);
function hacerViento(){const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:WIND},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform float t;float h(float n){return fract(sin(n*91.7)*4375.5);}
      void main(){float a=0.;for(int i=0;i<2;i++){float n=i==0?18.:11.;float x=u.x*n+u.y*(i==0?3.:-2.);float c=floor(x),s=h(c+float(i)*37.);float y=fract(u.y*1.6-t*(.35+s*.45)+s);float l=smoothstep(.5,.16,abs(fract(x)-.5)*2.2);a+=l*smoothstep(0.,.25,y)*smoothstep(.42,.3,y)*step(.35,s);}
      gl_FragColor=vec4(vec3(1.),a*.5*smoothstep(0.,.06,u.y)*smoothstep(1.,.7,u.y));
    #include <colorspace_fragment>
  }`});
  for(const v of VIENTOS){const y=Math.max(-.3,H(v.x,v.z)),z=zoneOf(v.x,v.z);for(const k of [1,.55]){const m=new THREE.Mesh(new THREE.CylinderGeometry(v.r*k,v.r*k*.8,v.top-y,24,1,true),mat);m.position.set(v.x,(v.top+y)/2,v.z);m.visible=z==='stgo';scene.add(m);ZOBJ[z].push(m);}}}
hacerViento();

/* ---------- Vuelos de aros: uno por zona, desde una cumbre hasta un lugar conocido ---------- */
const VUELOS=[
  {id:'huelen',zona:'stgo',nombre:'¡Vuelo del Huelén!',llega:'¡Llegaste a la Plaza!',alto:20,fin:[-8,11,4],aros:[[190,43,86],[166,39.5,68],[142,36,50],[117,32.5,37],[92,29,31],[67,25.5,29],[44,22,26],[24,18.5,18],[8,15,9]]},
  {id:'bahia',zona:'valpo',nombre:'¡Vuelo de la bahía!',llega:'¡Llegaste al muelle!',alto:28,fin:[VX+10,4,-140],aros:[[VX+12,58,170],[VX+10,53.5,138],[VX+4,49,106],[VX-4,44.5,74],[VX-8,40,42],[VX-6,35.5,10],[VX,31,-22],[VX+8,26,-54],[VX+12,20.5,-84],[VX+10,14,-112]]},
  {id:'mirador',zona:'sur',nombre:'¡Vuelo del mirador!',llega:'¡Llegaste al lof!',alto:24,fin:[-10,3,SZ+66],aros:[[-292,54,SZ-104],[-262,50,SZ-88],[-232,46,SZ-70],[-200,42,SZ-54],[-168,37.5,SZ-38],[-137,33,SZ-22],[-107,28.5,SZ-4],[-79,23.5,SZ+17],[-54,18,SZ+37],[-32,12.5,SZ+54]]}];
const VU={v:null,g:null,o:[],t:-1,n:0};
function hacerVuelo(){if(VUELOS[0].g)return;const geo=new THREE.TorusGeometry(3.1,.17,8,36),gb=new THREE.TorusGeometry(3.1,.42,6,36);
  for(const V of VUELOS){V.g=new THREE.Group();V.g.visible=false;scene.add(V.g);V.o=V.aros.map((p,i)=>{const q=V.aros[i+1]||V.fin,m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xffc93a})),b=new THREE.Mesh(gb,new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.28,depthWrite:false}));m.add(b);m.position.set(...p);m.lookAt(q[0],q[1],q[2]);V.g.add(m);return{m,b,p,ok:false};});}}
/* al acercarse de frente a un aro, el poncho sube o baja solo un poco para pasar por el medio */
function aroCerca(){if(!VU.g||!VU.g.visible)return null;for(const o of VU.o){if(o.ok)continue;const dx=o.p[0]-pl.x,dz=o.p[2]-pl.z,d=Math.hypot(dx,dz);if(d<2||d>32||(dx*Math.sin(pl.face)+dz*Math.cos(pl.face))/d<.8)continue;return clamp((o.p[1]-1-pl.y)/(d/Math.max(6,Math.hypot(pl.mx,pl.mz))),-7,2.2);}return null;}
function vueloTick(dt){const V=VUELOS.find(v=>v.zona===zoneOf(pl.x,pl.z))||null;if(V!==VU.v){if(VU.g)VU.g.visible=false;for(const o of VU.o)o.ok=false;Object.assign(VU,{v:V,g:V&&V.g||null,o:V&&V.o||[],t:-1,n:0});}
  if(!VU.g)return;const ver=pl.y>V.alto||VU.t>=0||pl.glide;VU.g.visible=ver;if(!ver)return;
  if(VU.t>=0){VU.t+=dt;if((pl.ground&&VU.t>1)||VU.t>90)finVuelo(false);}
  for(let i=0;i<VU.o.length;i++){const o=VU.o[i];const s=1+Math.sin(T*3+i)*.04;o.m.scale.setScalar(o.ok?Math.max(.01,o.m.scale.x-dt*4):s);if(o.ok)continue;
    if(!pl.glide&&pl.ground)continue;if(Math.hypot(pl.x-o.p[0],pl.y+1-o.p[1],pl.z-o.p[2])<3.4){o.ok=true;if(VU.t<0){VU.t=0;VU.n=0;}VU.n++;pl.impulso=1.1;pl.vy=Math.max(pl.vy,.6);pl.stam=Math.min(100,pl.stam+14);tone(523*Math.pow(1.122,i),.16,'triangle',.07);tone(784*Math.pow(1.122,i),.2,'sine',.04);
      chispas(o.p[0],o.p[1],o.p[2],{n:20,col:0xffd84a,v:7,g:-4,life:.7,size:.4});popNum(pl.x,pl.y+2.6,pl.z,`${VU.n} de ${VU.o.length}`,'c');if(i===VU.o.length-1)finVuelo(true);}}}
/* el del Santa Lucía guarda su premio en S.vuelo; los demás, en la lista S.vuelos */
function finVuelo(meta){const V=VU.v,n=VU.n,t=VU.t;VU.t=-1;VU.n=0;setTimeout(()=>V.o.forEach(o=>{o.ok=false;}),1500);if(!meta||n<1)return;VU.meta=true;const hu=V.id==='huelen',k='pv3d-vuelo'+(hu?'':'-'+V.id),total=V.o.length;
  let rec=0;try{rec=+localStorage.getItem(k)||0;}catch(e){}const todos=n===total,mejor=todos&&(!rec||t<rec);if(mejor)try{localStorage.setItem(k,t.toFixed(2));}catch(e){}
  flashBanner(todos?V.nombre:V.llega,`${n} de ${total} aros · ${t.toFixed(1)} s${mejor?' · ¡tu mejor tiempo!':todos&&rec?` · tu mejor: ${rec.toFixed(1)} s`:''}`);SFX.lvl();
  if(todos&&!(hu?S.vuelo:(S.vuelos||[]).includes(V.id))){if(hu)S.vuelo=1;else S.vuelos=[...(S.vuelos||[]),V.id];S.reales+=60;gainXP(120);setTimeout(()=>toast('Primera vez con todos los aros: +60 reales y experiencia'),1200);save();}}

/* ---------- Poncho para planear ---------- */
function armarPoncho(g){const palo=new THREE.MeshStandardMaterial({color:0x7a5232,roughness:.8});g.scale.set(1.2,1.2,1.4);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.5,6).rotateZ(Math.PI/2),palo);b.position.set(0,-.42,.1);g.add(b);
  for(const s of [-1,1]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.62,4),CUERDA);c.position.set(s*.86,-.27,.1);c.rotation.z=-s*.55;g.add(c);}
  for(const s of [-1.35,-.45,.45,1.35])for(let i=0;i<2;i++){const f=new THREE.Mesh(new THREE.PlaneGeometry(.1,.55).translate(0,0,0).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:i?0xe8d8b0:0x8a2a2a,side:THREE.DoubleSide}));f.position.set(s+(i?.12:0),-s*s*.12,-1.05);f.name='fleco';g.add(f);}}

/* ---------- Un paso de movimiento ---------- */
function updPlayer(dt){const c=activeC();const v=moveVec();let mag=Math.min(1,v.length());if(mag>.02)v.normalize();
  for(const k of ['coyote','quiereSalto','quiereMuro','sinMuro','giro','sombra','impulso','flota'])if(pl[k]>0)pl[k]-=dt;if(ayudaT>0)ayudaT-=dt;
  if(pl.inv>0)pl.inv-=dt;pl.comboT-=dt;pl.atkT-=dt;pl.buffDef-=dt;pl.buffAtk-=dt;
  if(pl.sube)updSube(dt,c);
  else if(pl.trepa)updTrepa(dt,c);
  else andar(dt,c,v,mag);
  aguaTick();if(pl.x<-1500)barcosTick();posturaJugador(dt,c);vueloTick(dt);comboTick(dt,c);
  $('bJump').lastElementChild.textContent=pl.trepa?'Brinco':pl.glide?'Soltar':!pl.ground&&(pl.saltos||0)>=2?'Planear':'Saltar';}
function andar(dt,c,v,mag){
  const golpe=c.lock>0&&/Attack|Spell|Throw|Tiro|Block|Cheer|Spin/.test(c.curName);
  const lento=!golpe?1:/Spin/.test(c.curName)?.95:/Spell|Cheer|Long|Alto|Fuerte/.test(c.curName)?.3:.55;   // se puede atacar caminando
  if(mag<.45||pl.stam<=0)pl.corre=false;
  const run=(pl.corre||held('dodge')||(BIND.dodge==='ShiftLeft'&&keys.ShiftRight)||keys.__run)&&mag>.1&&pl.stam>0&&pl.dash<=0&&!blk.on;
  const tope=(run?9.8:mag>.55?6.4:2.6)*(mag>.05?1:0)*(blk.on?.45:1)*(mythSpeed>0?1.6:1)*lento;
  let muro=false;
  if(pl.dash>0){pl.dash-=dt;const s=pl.skillDash?17:14.5;pl.mx=pl.dashDir.x*s;pl.mz=pl.dashDir.z*s;if(pl.dash<=0&&!pl.corre){pl.mx*=.4;pl.mz*=.4;}}
  else if(pl.pica){pl.mx*=1-dt*6;pl.mz*=1-dt*6;}
  else if(pl.glide){const w=enViento();let g=0;if(mag>.1){g=Math.atan2(v.x,v.z)-pl.face;g=Math.atan2(Math.sin(g),Math.cos(g));pl.face+=clamp(g,-2.9*dt,2.9*dt);}
    pl.ladeo=lerp(pl.ladeo||0,clamp(g,-1,1)*.55,Math.min(1,dt*5));const atras=Math.abs(g)>2.2&&mag>.3,s=(atras?5:mag>.3?11.5:8.5)+(pl.impulso>0?6:0),k=Math.min(1,dt*2.6);
    pl.mx=lerp(pl.mx,Math.sin(pl.face)*s,k);pl.mz=lerp(pl.mz,Math.cos(pl.face)*s,k);const a=!w&&aroCerca();if(w)pl.vy=lerp(pl.vy,9,Math.min(1,dt*3));else if(a!==null&&a!==false)pl.vy=lerp(pl.vy,a,Math.min(1,dt*4));else pl.vy=lerp(pl.vy,atras?-5.5:-1.9,Math.min(1,dt*(pl.vy>0?1.4:4)));/* hacia atrás frena y baja */if(w)pl.stam=Math.min(100,pl.stam+dt*20);}
  else{ // correr con impulso: parte y frena suave, en el aire se corrige menos
    const ac=pl.ground?(tope>0?52:44):18,tx=v.x*tope,tz=v.z*tope;let dx=(mag>.05?tx:0)-pl.mx,dz=(mag>.05?tz:0)-pl.mz;const d=Math.hypot(dx,dz),m=ac*dt;if(!pl.ground&&mag<.05){dx*=.3;dz*=.3;}if(d>m){dx*=m/d;dz*=m/d;}pl.mx+=dx;pl.mz+=dz;}
  if(mag>.05&&!golpe&&!pl.glide&&pl.dash<=0&&!pl.pica){let d=Math.atan2(v.x,v.z)-pl.face;d=Math.atan2(Math.sin(d),Math.cos(d));const f=d*Math.min(1,dt*15);pl.face+=f;pl.ladeo=lerp(pl.ladeo||0,clamp(f/dt*.035,-.3,.3)*(run?1:.6),Math.min(1,dt*8));}else if(!pl.glide)pl.ladeo=lerp(pl.ladeo||0,0,Math.min(1,dt*8));
  const pasos=Math.ceil(Math.hypot(pl.mx,pl.mz)*dt/.4)||1;for(let i=0;i<pasos;i++)muro=tryMove(pl.mx*dt/pasos,pl.mz*dt/pasos)||muro;
  if(pl.dash>0||pl.skillDash)if(pl.skillDash)dashHits();
  /* aliento */
  if(run&&pl.ground)pl.stam-=dt*9;else if(pl.glide)pl.stam-=dt*3.8;else if(pl.dash<=0&&!blk.on&&pl.ground)pl.stam=Math.min(100,pl.stam+dt*30*(1+TS('stam')));
  if(pl.stam<=0&&pl.glide)cerrarPoncho();
  /* agarrarse: saltando contra el muro, o caminando un momento contra la roca */
  if(!(pl.sinMuro>0)&&!pl.pica&&pl.dash<=0){const aire=!pl.ground&&pl.vy<7&&(muro||pl.quiereMuro>0),roca=pl.ground&&muro&&mag>.6&&enRoca(pl.x,pl.z)>0;pl.empuja=roca?(pl.empuja||0)+dt:0;
    if(aire||pl.empuja>.22){const n=normalMuro(pl.x,pl.z,pl.y);const ux=mag>.3?v.x:Math.sin(pl.face),uz=mag>.3?v.z:Math.cos(pl.face);if(n&&-(n[0]*ux+n[1]*uz)>.55&&agarrar(n))return;}}
  /* vertical */
  if(!pl.glide){pl.vy-=(pl.pica?20:pl.vy>0?24:31)*dt;if(pl.flota>0)pl.vy=Math.max(pl.vy,-1.2);pl.vy=Math.max(pl.vy,pl.pica?-34:-26);}
  const antes=pl.y;pl.y+=pl.vy*dt;const g=suelo(pl.x,pl.z);
  if(g>antes+1.3&&pl.y<g){pushOut();}
  const g2=suelo(pl.x,pl.z);
  if(pl.y<=g2||(pl.ground&&pl.vy<=0&&pl.y-g2<.3+Math.hypot(pl.mx,pl.mz)*dt*1.8)){const cae=pl.vy;pl.y=g2;pl.vy=0;
    if(!pl.ground){pl.ground=true;pl.saltos=0;pl.dashAire=false;pl.giro=0;if(pl.glide)cerrarPoncho();
      if(pl.pica)caerPicada(cae);else if(c.lock<=0||/Jump/.test(c.curName)){c.play('Jump_Land',{once:true,speed:1.8,lock:mag>.3?.02:.12});if(cae<-9)polvo(pl.x,pl.y,pl.z,cae<-16?12:6);if(cae<-20)sacudir(.18);tone(130,.07,'sine',.05,-40);}
      if(pl.quiereSalto>0){pl.quiereSalto=0;jump();}}}
  else if(pl.ground){pl.ground=false;pl.coyote=.13;pl.saltos=Math.max(1,pl.saltos||0);}
  else if(held('jump')&&!pl.glide&&!pl.pica&&pl.vy<-9&&pl.y-g2>5)abrirPoncho();
  if(pl.ground)pushOut();
  /* animación */
  c.corrida=golpe&&pl.ground&&Math.hypot(pl.mx,pl.mz)>1.2?Math.hypot(pl.mx,pl.mz)/6:0;
  if(c.lock<=0){const s=Math.hypot(pl.mx,pl.mz);if(!pl.ground)c.play('Jump_Idle',{fade:.16});else if(mag>.05&&pl.dash<=0){c.play(mag>.55||run?'Running_A':'Walking_A',{fade:.14});if(/Running/.test(c.curName))c.cur.timeScale=clamp(s/6.6,.8,1.5);}else c.play('Idle',{fade:.2});}
  if(run&&pl.ground){pl.pisa=(pl.pisa||0)-dt;if(pl.pisa<0){pl.pisa=.17;polvo(pl.x-Math.sin(pl.face)*.4,pl.y,pl.z-Math.cos(pl.face)*.4,1);}}
  if(keys.__atk&&c.lock<=.05)attack();}
const polvo=(x,y,z,n)=>chispas(x,y+.15,z,{n,col:0xe6d3ad,v:1.9,up:.5,g:.6,life:.5,size:.42,kind:1});

/* ---------- Postura: inclinarse, voltereta, manos y pies al trepar y al planear ---------- */
const PIV=new THREE.Vector3(),PIV2=new THREE.Vector3();
function inclinar(c,px,rz,h){const r=c.root;r.rotation.set(px,0,rz);PIV.set(0,h,0);PIV2.copy(PIV).applyEuler(r.rotation);r.position.copy(PIV).sub(PIV2);}
function posturaJugador(dt,c){c.mov=pl.trepa||pl.sube?'Trepar':pl.glide?'Planear':null;
  const s=Math.hypot(pl.mx,pl.mz);let ad=pl.ground&&pl.dash<=0?clamp((s-6.5)*.045,0,.16):0,giro=0;
  if(pl.giro>0)giro=suav(0,1,1-pl.giro/.42)*Math.PI*2;if(pl.glide)ad=.42+(pl.impulso>0?.2:0);if(pl.pica)ad=.5;
  pl.ad=lerp(pl.ad||0,ad,Math.min(1,dt*9));inclinar(c,pl.ad+giro,-(pl.ladeo||0),giro?.95:pl.glide?1.1:0);
  c.g.position.set(pl.x,pl.y,pl.z);c.g.rotation.y=pl.face;
  if(glider.visible){glider.position.set(pl.x-Math.sin(pl.face)*.1,pl.y+2.35,pl.z-Math.cos(pl.face)*.1);glider.rotation.set(-.42+Math.sin(T*5)*.03,pl.face,-(pl.ladeo||0)*1.1,'YXZ');for(const f of glider.children)if(f.name==='fleco')f.rotation.x=Math.sin(T*14+f.position.x*4)*.35;
    pl.raya=(pl.raya||0)-dt;if(pl.raya<0&&(pl.impulso>0||s>9)){pl.raya=.05;for(const k of [-1.7,1.7])chispas(pl.x+Math.cos(pl.face)*k,pl.y+1.9,pl.z-Math.sin(pl.face)*k,{n:1,col:0xffffff,v:0,g:0,life:.35,size:.16,kind:1});}}
  if(pl.sombra>0){pl.sombraT=(pl.sombraT||0)-dt;if(pl.sombraT<=0){pl.sombraT=.07;fantasma(c,pl.skillDash?0xffd25a:0xbfe4ff);}}}
const PIERNA=/upperleg|lowerleg|foot|toes/;
const HUESOS=['upperarml','lowerarml','handslotl','upperarmr','lowerarmr','handslotr','upperlegl','lowerlegl','footl','upperlegr','lowerlegr','footr','head'];
const pz_a=new THREE.Vector3(),pz_t=new THREE.Vector3(),pz_p=new THREE.Vector3(),pz_q=new THREE.Quaternion();
function posarMov(ch){const h=ch.hm||(ch.hm=Object.fromEntries(HUESOS.map(n=>[n,ch.root.getObjectByName(n)])));if(!h.upperarml||!h.footl)return;
  ch.g.updateMatrixWorld(true);ch.root.getWorldQuaternion(pz_q);for(const n of HUESOS)if(h[n])ch.gm.set(h[n],h[n].quaternion.clone());
  const largo=(a,b,c2)=>{a.getWorldPosition(tv_S);b.getWorldPosition(tv_E);c2.getWorldPosition(tv_H);return tv_S.distanceTo(tv_E)+tv_E.distanceTo(tv_H);};
  const f=ch.fase||0,trepa=ch.mov==='Trepar';
  for(const [l,s] of [['l',1],['r',-1]]){const o=Math.sin(f+(s>0?0:Math.PI)),br=[h['upperarm'+l],h['lowerarm'+l],h['handslot'+l]],pi=[h['upperleg'+l],h['lowerleg'+l],h['foot'+l]];
    let L=largo(...br);br[0].getWorldPosition(pz_a);if(trepa)pz_t.set(s*.42,.72+.26*o,.5);else pz_t.set(s*.42,.95,.12);pz_t.applyQuaternion(pz_q).multiplyScalar(L).add(pz_a);brazo(...br,pz_t,pz_p.set(s,-.5,-.2).applyQuaternion(pz_q));
    L=largo(...pi);pi[0].getWorldPosition(pz_a);if(trepa)pz_t.set(s*.3,-.68+.24*o,.4);else pz_t.set(s*.12,-.84,-.42+.12*Math.sin(T*4+s));pz_t.applyQuaternion(pz_q).multiplyScalar(L).add(pz_a);brazo(...pi,pz_t,pz_p.set(s*.5,.2,1).applyQuaternion(pz_q));}
  if(trepa&&h.head)girarMundo(h.head,tv_q.setFromAxisAngle(pz_p.set(1,0,0).applyQuaternion(pz_q),-.35));}
/* se suma a la animación normal: piernas que corren mientras los brazos atacan, y las posturas de arriba */
{const base=Char.prototype.update;Char.prototype.update=function(dt){
  if(this.gm&&this.gm.size){for(const [b,q] of this.gm)b.quaternion.copy(q);this.gm.clear();}
  base.call(this,dt);
  if(this.mov){this.gm=this.gm||new Map();posarMov(this);}
  else if(this.corrida>0){this.gm=this.gm||new Map();if(!this.mix2){const k=clipDe(this.def.model,'Running_A');this.mix2=new THREE.AnimationMixer(this.root);this.a2=this.mix2.clipAction(new THREE.AnimationClip('piernas',k.duration,k.tracks.filter(t=>PIERNA.test(t.name)&&/quaternion/.test(t.name))));this.p2=[];this.root.traverse(o=>{if(o.isBone&&PIERNA.test(o.name))this.p2.push(o);});this.a2.play();}
    for(const b of this.p2)this.gm.set(b,b.quaternion.clone());this.mix2.update(dt*this.corrida);}};}

/* ---------- Cámara: velocidad, temblor y zoom suave ---------- */
const CF={fov:55,tb:0,dist:0,freno:0,hs:0};
const sacudir=a=>{CF.tb=Math.min(.6,Math.max(CF.tb,a));};
const frenar=t=>{if(CF.hs<=0&&CF.freno<=0)CF.freno=t;};
/* un golpe fuerte congela la acción un instante */
function ritmo(dt){if(CF.freno>0){CF.freno-=dt;CF.hs=.12;return dt*.12;}if(CF.hs>0)CF.hs-=dt;return dt;}
function camFx(dt){const s=Math.hypot(pl.mx,pl.mz),f=55+clamp((s-6)*1.25,0,13)+(pl.dash>0?4:0);CF.fov=lerp(CF.fov,f,Math.min(1,dt*5));if(Math.abs(camera.fov-CF.fov)>.05){camera.fov=CF.fov;camera.updateProjectionMatrix();}CF.tb=Math.max(0,CF.tb-dt*1.5);return dt;}
function camDist(d,dt){const q=d+(pl.glide?2.2:0)*(d>=camS.dist-.01?1:0);CF.dist=q<CF.dist?lerp(CF.dist,q,Math.min(1,dt*18)):lerp(CF.dist||q,q,Math.min(1,dt*3.5));return Math.min(CF.dist,q+.6);}
function camTiembla(){if(CF.tb<=0)return;const a=CF.tb*CF.tb*1.6+CF.tb*.12;camera.position.x+=Math.sin(T*71)*a;camera.position.y+=Math.sin(T*93+1)*a;camera.rotateZ(Math.sin(T*63)*a*.05);}
