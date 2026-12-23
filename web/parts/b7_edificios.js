/* =========================================================
   EDIFICIOS de Santiago con forma de verdad: muros gruesos de adobe con puertas y ventanas hundidas,
   techos de teja con alero, rejas, balcones y arcos.
   Plaza de Armas hacia 1810-1814: la Catedral de Toesca sin sus torres (son de 1897-1906) y con campanario
   provisorio (1789); la Real Audiencia (1808) con torre baja y sin reloj (es de 1868), entre el palacio de los
   gobernadores y el Cabildo (1790); el Portal de Sierra Bella con sus 22 pilares; y la Casa Colorada (1769-1779).
   Va después de b4_entorno.js, que elige modelo, colores y alto de cada casa. El choque de los techos está en e2_movimiento.js.
   ========================================================= */
const tejaTex=canvasTex(256,256,(g,w,h)=>{const n=6,u=w/n,r=h/5;g.fillStyle='#5c2a1c';g.fillRect(0,0,w,h);
  for(let i=0;i<n;i++)for(let j=-1;j<6;j++){const y=j*r+(i%2)*r*.35,t=erng(),l=62+t*13,o=`hsl(${13+t*9},${46+erng()*14}%`;const q=g.createLinearGradient(i*u,0,(i+1)*u,0);q.addColorStop(0,`${o},${l*.42}%)`);q.addColorStop(.2,`${o},${l*.86}%)`);q.addColorStop(.45,`${o},${l*1.1}%)`);q.addColorStop(.78,`${o},${l*.72}%)`);q.addColorStop(.88,`${o},${l*.3}%)`);q.addColorStop(1,`${o},${l*.26}%)`);
    g.fillStyle=q;g.fillRect(i*u,y,u,r+1);g.fillStyle='rgba(40,14,8,.5)';g.fillRect(i*u,y+r-4,u*.88,4);g.fillStyle='rgba(255,225,190,.28)';g.fillRect(i*u+u*.2,y,u*.5,3);}},true);
const sillarTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#b9ae9c';g.fillRect(0,0,w,h);const f=5,r=h/f;
  for(let j=0;j<f;j++)for(let i=-1;i<3;i++){const x=i*w/2+(j%2)*w/4,k=226+erng()*29|0;g.fillStyle=`rgb(${k},${k-3},${k-9})`;g.fillRect(x+1.5,j*r+1.5,w/2-3,r-3);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+1.5,j*r+1.5,w/2-3,3);g.fillStyle='rgba(90,70,50,.16)';g.fillRect(x+1.5,(j+1)*r-5,w/2-3,3.5);}},true);
tejaTex.anisotropy=8;
const EMAT={liso:new THREE.MeshLambertMaterial({vertexColors:true}),teja:new THREE.MeshLambertMaterial({map:tejaTex,vertexColors:true}),sillar:new THREE.MeshLambertMaterial({map:sillarTex,vertexColors:true})};
const ECEL=120,EDIF=new Map(),ed1=grande,ed2=chico;
const CALB=0xf4ecdc,CANTERA=0xecd9ae,MADERA=0x6e4a30,FIERRO=0x2a2628,VIDRIO=0x24303e;
const tinte=(c,k,m=0,con=CALB)=>{const o=new THREE.Color(c);if(m)o.lerp(new THREE.Color(con),m);return o.multiplyScalar(k);};
/* caja sin las caras que no se ven: barra = frente y costados; tabla = además arriba y abajo */
const recorta=(g,quita)=>{const i=[...g.index.array].filter((_,k)=>!quita.includes(Math.floor(k/6)));const q=g.clone();q.setIndex(i);return q;},Gbarra=recorta(G.caja,[2,3,5]),Gtabla=recorta(G.caja,[5]);
const Gc=G.caja,G_barra=new THREE.BoxGeometry(1,1,1),G_camp=new THREE.CylinderGeometry(.24,.5,1,8);
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_n=new THREE.Vector3();

/* Obra: dibuja en coordenadas de la fachada. a = a lo largo (derecha del que mira), y = alto, b = hacia la calle */
class Obra{
  constructor(x,z,ry=0){this.x=x;this.z=z;this.ry=ry;this.c=Math.cos(ry);this.s=Math.sin(ry);this.k=Math.floor(x/ECEL)+','+Math.floor(z/ECEL);}
  P(a,b){return[this.x+this.c*a+this.s*b,this.z-this.s*a+this.c*b];}
  gira(a,b,r){const q=this.P(a,b);return new Obra(q[0],q[1],this.ry+r);}
  /* polígono convexo; n = hacia dónde mira (a,y,b); col = un color o uno por punto; uv solo para las tejas */
  poli(m,p,n,col,uv){const k=m+'|'+this.k;let g=EDIF.get(k);if(!g)EDIF.set(k,g={m,p:[],n:[],c:[],u:[],i:[]});
    _n.set(0,0,0);for(let i=2;i<p.length;i++){_a.set(p[i-1][0]-p[0][0],p[i-1][1]-p[0][1],p[i-1][2]-p[0][2]);_b.set(p[i][0]-p[0][0],p[i][1]-p[0][1],p[i][2]-p[0][2]);_n.add(_a.cross(_b));}
    if(_n.lengthSq()<1e-9)return;/* sin superficie: una normal vacía mancha de negro toda la pantalla */_n.normalize();const rev=_n.x*n[0]+_n.y*n[1]+_n.z*n[2]<0;if(rev)_n.negate();
    const o=g.p.length/3,nx=_n.x*this.c+_n.z*this.s,nz=-_n.x*this.s+_n.z*this.c,la=Math.abs(_n.x)>Math.abs(_n.z)&&Math.abs(_n.x)>.5;
    p.forEach((q,i)=>{const w=this.P(q[0],q[2]),c=Array.isArray(col)?col[i]:col;g.p.push(w[0],q[1],w[1]);g.n.push(nx,_n.y,nz);g.c.push(c.r,c.g,c.b);if(uv)g.u.push(uv[i][0],uv[i][1]);else g.u.push((la?q[2]:q[0])/2.2,(Math.abs(_n.y)>.7?q[2]:q[1])/2.2);});
    for(let i=2;i<p.length;i++)rev?g.i.push(o,o+i,o+i-1):g.i.push(o,o+i-1,o+i);}
  caja(m,a0,a1,y0,y1,b0,b1,col){const c=col.isColor?col:tinte(col,1),d=c.clone().multiplyScalar(.72);
    this.poli(m,[[a0,y0,b1],[a1,y0,b1],[a1,y1,b1],[a0,y1,b1]],[0,0,1],c);this.poli(m,[[a0,y0,b0],[a0,y0,b1],[a0,y1,b1],[a0,y1,b0]],[-1,0,0],c);this.poli(m,[[a1,y0,b0],[a1,y0,b1],[a1,y1,b1],[a1,y1,b0]],[1,0,0],c);
    this.poli(m,[[a0,y1,b0],[a1,y1,b0],[a1,y1,b1],[a0,y1,b1]],[0,1,0],c);if(y0>.3)this.poli(m,[[a0,y0,b0],[a1,y0,b0],[a1,y0,b1],[a0,y0,b1]],[0,-1,0],d);}
  /* perfil (a,y) convexo con espesor, para frontones y remates */
  perfil(m,q,b0,b1,col){const c=col.isColor?col:tinte(col,1),cx=q.reduce((s,v)=>s+v[0],0)/q.length,cy=q.reduce((s,v)=>s+v[1],0)/q.length;this.poli(m,q.map(v=>[v[0],v[1],b1]),[0,0,1],c);this.poli(m,q.map(v=>[v[0],v[1],b0]),[0,0,-1],c);
    q.forEach((v,i)=>{const w=q[(i+1)%q.length],ex=w[0]-v[0],ey=w[1]-v[1];let nx=ey,ny=-ex;if(nx*((v[0]+w[0])/2-cx)+ny*((v[1]+w[1])/2-cy)<0){nx=-nx;ny=-ny;}this.poli(m,[[v[0],v[1],b0],[w[0],w[1],b0],[w[0],w[1],b1],[v[0],v[1],b1]],[nx,ny,0],c);});}
  columna(m,a,b,r,y0,y1,col,n=8){const c=tinte(col,1),d=tinte(col,.86);for(let i=0;i<n;i++){const t0=i/n*6.283,t1=(i+1)/n*6.283,A=a+Math.cos(t0)*r,B=b+Math.sin(t0)*r,A1=a+Math.cos(t1)*r,B1=b+Math.sin(t1)*r;this.poli(m,[[A,y0,B],[A1,y0,B1],[A1,y1,B1],[A,y1,B]],[Math.cos((t0+t1)/2),0,Math.sin((t0+t1)/2)],[d,d,c,c]);}
    this.caja('liso',a-r*1.3,a+r*1.3,y0-.25,y0+.1,b-r*1.3,b+r*1.3,tinte(col,1.04));this.caja('liso',a-r*1.35,a+r*1.35,y1-.35,y1,b-r*1.35,b+r*1.35,tinte(col,1.06));}
  /* muro con huecos de verdad. hueco: {a,w,y0,y1,f(alto del arco),rel(color del fondo),jam} */
  muro(m,A0,A1,Y0,Y1,b,H,col,o={}){const pr=o.pr||.42,top=(h,x)=>h.f?h.y1+h.f*Math.sqrt(Math.max(0,1-Math.pow((x-h.a)/(h.w/2),2))):h.y1,cc=tinte(col,1);
    const som=y=>cc.clone().multiplyScalar((o.alero?1-.36*suav(Y1-.95,Y1,y):1)*(Y0<.1?1-.2*(1-suav(0,1.1,y)):1)),cortes=[];if(Y0<.1)cortes.push(1.1);if(o.alero)cortes.push(Y1-.95);
    const xs=[A0,A1],seg=h=>{const n=h.f?(h.w>3?12:LOW?6:8):1,r=[];for(let i=0;i<=n;i++)r.push(h.a-Math.cos(i/n*Math.PI)*h.w/2);return r;};for(const h of H)xs.push(...(h.x=seg(h)));xs.sort((p,q)=>p-q);
    const tira=(x0,x1,l0,l1,t0,t1)=>{let a=l0,c=l1;x0-=.004;x1+=.004;/* se montan un pelo, para que no se vean puntitos en las uniones */for(const y of [...cortes,null]){if(y!==null&&(y<=Math.max(a,c)+.02||y>=Math.min(t0,t1)-.02))continue;const p=y===null?t0:y,q=y===null?t1:y;this.poli(m,[[x0,a,b],[x1,c,b],[x1,q,b],[x0,p,b]],[0,0,1],[som(a),som(c),som(q),som(p)]);a=p;c=q;}};
    for(let i=1;i<xs.length;i++){const x0=xs[i-1],x1=xs[i];if(x1-x0<1e-4)continue;const mx=(x0+x1)/2;let l0=Y0,l1=Y0;for(const h of H.filter(h=>Math.abs(mx-h.a)<h.w/2).sort((p,q)=>p.y0-q.y0)){if(h.y0>Math.max(l0,l1)+.01)tira(x0,x1,l0,l1,h.y0,h.y0);l0=top(h,x0);l1=top(h,x1);}tira(x0,x1,l0,l1,Y1,Y1);}
    for(const h of H){const p=h.pr||pr,B=b-p,j=tinte(h.jam||col,.8),js=tinte(h.jam||col,.55),x0=h.a-h.w/2,x1=h.a+h.w/2,r=tinte(h.rel??VIDRIO,1),rs=tinte(h.rel??VIDRIO,.6);
      this.poli(m,[[x0,h.y0,b],[x0,h.y0,B],[x0,h.y1,B],[x0,h.y1,b]],[1,0,0],[j,js,js,j]);this.poli(m,[[x1,h.y0,b],[x1,h.y0,B],[x1,h.y1,B],[x1,h.y1,b]],[-1,0,0],[j,js,js,j]);if(h.y0>.05)this.poli(m,[[x0,h.y0,b],[x1,h.y0,b],[x1,h.y0,B],[x0,h.y0,B]],[0,1,0],tinte(h.jam||col,1.04));
      for(let i=1;i<h.x.length;i++){const p0=h.x[i-1],p1=h.x[i],t0=top(h,p0),t1=top(h,p1);this.poli(m,[[p0,t0,b],[p1,t1,b],[p1,t1,B],[p0,t0,B]],[0,-1,0],js);this.poli('liso',[[p0,h.y0,B],[p1,h.y0,B],[p1,t1,B],[p0,t0,B]],[0,0,1],[r,r,rs,rs]);}}}
  /* marco que sigue la forma del hueco */
  marco(h,b,g,sale,col,m='liso'){const c=tinte(col,1),n=h.f?(h.w>3?12:LOW?6:8):1,x0=h.a-h.w/2,x1=h.a+h.w/2;for(const s of [x0-g,x1])this.caja(m,s,s+g,h.y0,h.y1,b,b+sale,c);if(!h.f){this.caja(m,x0-g,x1+g,h.y1,h.y1+g,b,b+sale,c);return;}
    const p=(t,e)=>[h.a-Math.cos(t)*(h.w/2+e),h.y1+Math.sin(t)*(h.f+e)];for(let i=0;i<n;i++){const t0=i/n*Math.PI,t1=(i+1)/n*Math.PI,q=[p(t0,0),p(t1,0),p(t1,g),p(t0,g)],mt=(t0+t1)/2;this.poli(m,q.map(v=>[...v,b+sale]),[0,0,1],c);this.poli(m,[[...q[2],b+sale],[...q[3],b+sale],[...q[3],b],[...q[2],b]],[-Math.cos(mt),Math.sin(mt),0],c);this.poli(m,[[...q[0],b+sale],[...q[1],b+sale],[...q[1],b],[...q[0],b]],[Math.cos(mt),-Math.sin(mt),0],tinte(col,.6));}}
  /* techo de tejas a dos aguas; ci y cd = la punta izquierda o derecha termina en faldón. El frente del muro está en b=0 y el fondo en -d */
  tejado(a0,a1,d,y,th,col,{ci,cd,v=.75,lado=.25,paja}={}){const m=paja?'liso':'teja',R=d/2+v,bm=-d/2,A0=a0-(ci?v:lado),A1=a1+(cd?v:lado),r0=ci?A0+R:A0,r1=cd?A1-R:A1,Y=y-.05,L=Math.hypot(R,th)/2.4,c=tinte(col,1),c2=tinte(col,.9),ma=tinte(MADERA,.75);
    for(const s of [1,-1]){const e=bm+s*R;this.poli(m,[[A0,Y,e],[A1,Y,e],[r1,Y+th,bm],[r0,Y+th,bm]],[0,1,s*.3],[c2,c2,c,c],[[A0/2.4,0],[A1/2.4,0],[r1/2.4,L],[r0/2.4,L]]);
      this.poli('liso',[[A0,Y-.13,e],[A1,Y-.13,e],[A1,Y,e],[A0,Y,e]],[0,0,s],paja?c2:tinte(0x9c4a30,.8));this.poli('liso',[[A0,Y-.13,e],[A1,Y-.13,e],[A1,Y-.13+v*th/R,e-s*v],[A0,Y-.13+v*th/R,e-s*v]],[0,-1,0],ma);}
    for(const [si,A,r,s] of [[ci,A0,r0,-1],[cd,A1,r1,1]])if(si){this.poli(m,[[A,Y,bm+R],[A,Y,bm-R],[r,Y+th,bm]],[s,1,0],[c2,c2,c],[[-R/2.4,0],[R/2.4,0],[0,L]]);this.poli('liso',[[A,Y-.13,bm+R],[A,Y-.13,bm-R],[A,Y,bm-R],[A,Y,bm+R]],[s,0,0],tinte(0x9c4a30,.8));this.poli('liso',[[A,Y-.13,bm+R],[A,Y-.13,bm-R],[A-s*v,Y-.13+v*th/R,bm-R],[A-s*v,Y-.13+v*th/R,bm+R]],[0,-1,0],ma);}
    if(!paja)this.perfilL(r0,r1,Y+th,bm,tinte(0xc4694a,1));}
  /* caballete: la fila de tejas de la cumbrera */
  perfilL(a0,a1,y,b,c){const w=.2,h=.17;for(const s of [1,-1])this.poli('liso',[[a0,y-.05,b+s*w],[a1,y-.05,b+s*w],[a1,y+h,b],[a0,y+h,b]],[0,1,s],c);}
  perfilB(a,y,b0,b1){const c=tinte(0xc4694a,1);for(const s of [1,-1])this.poli('liso',[[a+s*.2,y-.07,b0],[a+s*.2,y-.07,b1],[a,y+.15,b1],[a,y+.15,b0]],[s,1,0],c);}
  /* cosas chicas, que de lejos no se dibujan */
  pon(L,g,a,y,b,sx,sy,sz,col,rx=0,rz=0,ry=0){const q=this.P(a,b);L.pon(g,q[0],y,q[1],sx,sy,sz,col,this.ry+ry,rx,rz);}
  tejitas(a0,a1,y,v,inc){for(let a=a0+.2;a<a1;a+=.4)this.pon(ed2,TEJITA,a,y-.02,v-.1,1,1,1,de([0xc4694a,0xb35a3c,0xd07a56,0xa85034]),inc);}
  canes(a0,a1,y,v,p=.92){const n=Math.max(1,Math.round((a1-a0)/p));for(let i=0;i<=n;i++)this.pon(ed2,Gtabla,lerp(a0+.12,a1-.12,i/n),y-.34,v/2-.05,.13,.17,v-.02,MADERA);}
  reja(a,w,y0,y1,b,vuelo=.3){const n=Math.round(w/.2),F=FIERRO;for(let i=0;i<=n;i++)this.pon(ed2,Gbarra,a-w/2+i*w/n,y0,b+vuelo,.045,y1-y0,.045,F);for(const y of [y0,(y0+y1)/2,y1-.05])this.pon(ed2,Gtabla,a,y,b+vuelo,w+.05,.05,.06,F);if(vuelo>.1)for(const s of [-1,1])for(const y of [y0,y1-.05])this.pon(ed2,Gtabla,a+s*w/2,y,b+vuelo/2,.05,.05,vuelo,F);
    if(vuelo>.1){this.pon(ed1,G.caja,a,y0-.14,b+.2,w+.3,.14,.42,0xd8c8a8);this.pon(ed1,G.caja,a,y1,b+.2,w+.3,.1,.42,0xd8c8a8);}}
  hojas(a,w,y0,y1,b,col,clavos){const c=new THREE.Color(col).getHex(),k=new THREE.Color(col).multiplyScalar(.6).getHex();this.pon(ed2,Gtabla,a,y0,b,.05,y1-y0,.06,k);for(const s of [-1,1])for(let j=0;j<3;j++)this.pon(ed2,Gbarra,a+s*w/4,y0+(y1-y0)*(j+.12)/3,b,w*.34,(y1-y0)*.25,.07,c);if(clavos&&!LOW)for(let i=0;i<4;i++)for(let j=0;j<5;j++)this.pon(ed2,G.bola,a+(i-1.5)*w/4.4,y0+.35+j*(y1-y0)/5.2,b+.05,.09,.09,.06,0xd8b050);}
  balcon(a,w,y,b,vuelo,L=ed2,col=FIERRO){this.caja('liso',a-w/2,a+w/2,y-.16,y,b,b+vuelo,tinte(MADERA,1.1));for(const yy of [y+.06,y+.92])this.pon(L,G.caja,a,yy,b+vuelo-.05,w,.06,.06,col);const n=Math.round(w/.24);for(let i=0;i<=n;i++)this.pon(L,Gbarra,a-w/2+.03+i*(w-.06)/n,y,b+vuelo-.05,.04,.95,.04,col);for(const s of [-1,1])this.pon(L,G.caja,a+s*(w/2-.03),y+.92,b+vuelo/2,.06,.06,vuelo,col);
    for(const s of [-1,1])this.pon(L,G.caja,a+s*w*.36,y-.5,b+vuelo*.3,.14,.36,vuelo*.6,MADERA);}
  balaustrada(a0,a1,y,b,col){const c=tinte(col,1);this.caja('liso',a0,a1,y,y+.18,b-.2,b+.2,c);this.caja('liso',a0,a1,y+.86,y+1.04,b-.2,b+.2,c);const n=Math.round((a1-a0)/.42);for(let i=0;i<n;i++)this.pon(ed1,G.barril,a0+(i+.5)*(a1-a0)/n,y+.18,b,.22,.68,.22,col);}
  jarron(a,y,b,col){this.caja('liso',a-.24,a+.24,y,y+1.12,b-.24,b+.24,tinte(col,1));this.pon(ed1,G.mata,a,y+1.42,b,.5,.62,.5,col);this.pon(ed1,G.bola,a,y+1.8,b,.2,.3,.2,col);}
  cruz(a,y,b,k=1){this.caja('liso',a-.07*k,a+.07*k,y,y+1.8*k,b-.07*k,b+.07*k,tinte(FIERRO,1));this.caja('liso',a-.5*k,a+.5*k,y+1.15*k,y+1.29*k,b-.07*k,b+.07*k,tinte(FIERRO,1));}
}
const TEJITA=new THREE.CylinderGeometry(.19,.19,.34,LOW?3:5,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateY(Math.PI/2);
{const g=TEJITA,p=g.attributes.position;let lo=1e9;for(let i=0;i<p.count;i++)lo=Math.min(lo,p.getY(i));if(lo<-.1)g.rotateZ(Math.PI);const N=g.attributes.normal,ix=[...g.index.array];g.setIndex(ix.filter((_,k)=>N.getZ(ix[k-k%3])>-.9));}

/* cuerpo de casa: cuatro muros, mojinetes de los lados y techo. (x,z) es el centro */
function cuerpo(x,z,ry,w,d,h,th,{m='liso',col=CALB,teja=0xffffff,frente=[],atras=[],izq=[],der=[],ci,cd,paja,sinTecho,piso=0}={}){const F=new Obra(x+Math.sin(ry)*d/2,z+Math.cos(ry)*d/2,ry),Y=h+.24;
  F.muro(m,-w/2,w/2,piso,Y,0,frente,col,{alero:1});F.gira(0,-d,Math.PI).muro(m,-w/2,w/2,piso,Y,0,atras,col,{alero:1});
  for(const [s,H,c] of [[-1,izq,ci],[1,der,cd]]){const L=F.gira(s*w/2,-d/2,s*Math.PI/2);L.muro(m,-d/2,d/2,piso,c?Y:h,0,H,col,{alero:c});if(!c&&!sinTecho)F.poli(m,[[s*w/2,h,0],[s*w/2,h,-d],[s*w/2,h+th*.985,-d/2]],[s,0,0],tinte(col,.94));}
  if(!sinTecho)F.tejado(-w/2,w/2,d,h,th,teja,{ci,cd,paja});return F;}

/* ---------- Las casas ---------- */
const zocalo=(O,w,H,det,alto=.72)=>{let a=-w/2;const c=tinte(det,.92,.12);for(const h of H.filter(h=>h.y0<.05).sort((p,q)=>p.a-q.a)){O.caja('liso',a,h.a-h.w/2,0,alto,0,.07,c);a=h.a+h.w/2;}O.caja('liso',a,w/2,0,alto,0,.07,c);};
for(const h of HOUSES){if(h.esp)continue;const w=h.w,al=h.h,k=Math.min(1,w/9.2),col=tinte(h.c,1,.12),pue=tinte(h.det,.8,.45,MADERA),P=[],V=[],B=[],P2=[];let porton=null,tienda=null;
  const pu=a=>P.push({a:a*w,w:1.3,y0:0,y1:2.45,rel:pue}),ve=(a,W=1.2)=>V.push({a:a*w,w:W*k,y0:1.05,y1:2.6}),al2=al/2;
  if(h.mod===0){pu(0);ve(-.297);ve(.297);}else if(h.mod===1){porton={a:-.191*w,w:2.3,y0:0,y1:2.3,f:.62,rel:tinte(0x7a5232,1)};ve(.262,1.4);}
  else if(h.mod===2){tienda={a:-.215*w,w:2.1*k,y0:.8,y1:2.6,rel:0x3a2618,pr:.7};pu(.19);}else if(h.mod===3){pu(-.242);ve(.04,1);ve(.305,1);}
  else{pu(0);ve(-.297);ve(.297);for(const a of [-.297,0,.297])B.push({a:a*w,w:1.15,y0:al2,y1:al2+2.35,f:.18});}
  const HF=[...P,...V,...B,...(porton?[porton]:[]),...(tienda?[tienda]:[])];
  /* ¿es casa de esquina? el lado que da a la otra calle lleva ventanas y el techo termina en faldón */
  const lado=s=>{if(Math.abs(Math.sin(h.ry)*Math.cos(h.ry))>.01||h.z>CANADA.z1||h.z<-262)return false;const x=h.x+Math.cos(h.ry)*s*w/2,z=h.z-Math.sin(h.ry)*s*w/2;return Math.abs(x-Math.round(x/P0)*P0)>HB-.1&&Math.abs(h.z-Math.round(h.z/P0)*P0)>HB-h.d;},P0=60,ci=lado(-1),cd=lado(1);
  const HL=()=>[{a:-h.d*.22,w:1.1,y0:1.05,y1:2.6},{a:h.d*.22,w:1.1,y0:1.05,y1:2.6},...(h.two?[{a:-h.d*.22,w:1.1,y0:al2+.7,y1:al2+2.2},{a:h.d*.22,w:1.1,y0:al2+.7,y1:al2+2.2}]:[])],izq=ci?HL():[],der=cd?HL():[];
  const F=cuerpo(h.x,h.z,h.ry,w,h.d,al,h.th,{col,teja:h.paja?0xd9b866:h.teja,frente:HF,atras:[{a:w*.2,w:1.2,y0:0,y1:2.3,rel:0x5a3e2a},{a:-w*.2,w:1,y0:1.1,y1:2.3}],izq,der,ci,cd,paja:h.paja});
  zocalo(F,w,HF,h.det);const inc=Math.atan2(h.th,h.d/2+.75),r0=-w/2-(ci?.75:.2),r1=w/2+(cd?.75:.2);if(!h.paja)F.tejitas(r0,r1,al,.75,inc);F.canes(-w/2,w/2,al,.75);
  for(const p of P){F.marco(p,0,.16,.07,0xe6d8bc);F.hojas(p.a,p.w,0,p.y1,-.36,pue);F.pon(ed1,G.caja,p.a,0,.12,p.w+.4,.13,.5,0xc8b898);}
  for(const v of V)F.reja(v.a,v.w,v.y0,v.y1,0,h.b==='norte'?.02:.28);
  for(const b of B){F.marco(b,0,.17,.08,0xf0e6d0);F.hojas(b.a,b.w,b.y0,b.y1,-.36,0x3a4656);}
  if(porton){F.marco(porton,0,.3,.12,0xd8c4a0);F.hojas(porton.a,porton.w,0,porton.y1,-.36,0x8a5e3a,1);
    /* mojinete: el remate de la portada que sube sobre el alero */
    if(!h.two&&w>8&&(h.b==='centro'||h.b==='oriente'||h.b==='poniente')){const a=porton.a,W=1.95,T=al+1.15;h.moj=a;F.caja('liso',a-W,a+W,3.3,al+.1,-.4,.1,col);F.perfil('liso',[[a-W,al+.1],[a+W,al+.1],[a+W,al+.35],[a,T],[a-W,al+.35]],-.4,.1,col);
      for(const s of [-1,1]){F.poli('teja',[[a+s*(W+.3),al+.22,.75],[a,T+.12,.75],[a,T+.12,-3.4],[a+s*(W+.3),al+.22,-3.4]],[s*.4,1,0],tinte(h.teja,1),[[0,0],[0,.9],[1.7,.9],[1.7,0]]);F.poli('liso',[[a+s*(W+.3),al+.08,.75],[a,T-.02,.75],[a,T+.12,.75],[a+s*(W+.3),al+.22,.75]],[0,0,1],tinte(0x9c4a30,.9));F.poli('liso',[[a+s*(W+.3),al+.08,.75],[a,T-.02,.75],[a,T-.02,0],[a+s*(W+.3),al+.08,0]],[0,-1,0],tinte(MADERA,.8));}F.perfilB(a,T+.12,.78,-3.4);}}
  if(tienda){F.caja('liso',tienda.a-tienda.w/2-.1,tienda.a+tienda.w/2+.1,.72,.84,-.05,.22,tinte(0xb8844c,1));for(let r=0;r<3;r++){F.pon(ed2,G.caja,tienda.a,1.2+r*.5,-.55,tienda.w,.05,.28,0x9a6c40);for(let q=0;q<5;q++)F.pon(ed2,q%2?G.barril:G.olla,tienda.a+(q-2)*tienda.w*.19,1.25+r*.5,-.52,.26,.24+erng()*.12,.24,de([0xc8703c,0xe0b860,0xa8583a,0xe8dcc0,0x5a8a70,0xd89040]));}}
  for(const [es,s,H] of [[ci,-1,izq],[cd,1,der]])if(es){const L=F.gira(s*w/2,-h.d/2,s*Math.PI/2);zocalo(L,h.d,[],h.det);for(const v of H)L.reja(v.a,v.w,v.y0,v.y1,0,v.y0>3?.02:.28);if(!h.paja)L.tejitas(-h.d/2-.75,h.d/2+.75,al,.75,inc);L.canes(-h.d/2,h.d/2,al,.75);
    /* pilar de esquina, de piedra */
    if(h.mod===2||h.mod===1&&!h.two)F.columna('sillar',s*(w/2-.02),0,.36,.25,2.9,0xd8c8a8);}
}

/* ---------- Catedral: arco de triunfo de Toesca en piedra a la vista, sin torres ---------- */
(function catedral(){const F=new Obra(-38.6,0,Math.PI/2),S='sillar',C=CANTERA,c=tinte(C,1),cl=tinte(0xf2e4c2,1.06),os=tinte(C,.88),PU=0x6a4428;
  /* centro, que avanza medio metro */
  const PT={a:0,w:4.8,y0:0,y1:6.6,f:2.4,rel:0x3a3028,pr:1.3,jam:0xcdbb94};F.muro(S,-7,7,0,14.4,.5,[PT],C);for(const s of [-1,1])F.caja(S,s<0?-7:6.9,s<0?-6.9:7,0,14.4,-.1,.49,c);F.marco(PT,.5,.55,.18,0xeadcb8);
  F.caja('liso',-2.4,2.4,5.7,6.1,-.7,-.2,cl);F.caja('liso',-2.3,2.3,0,5.7,-.8,-.55,tinte(PU,1));F.hojas(0,4.6,0,5.6,-.52,PU,1);for(let k=1;k<6;k++){const t=k/6*Math.PI;F.pon(ed1,G_barra,Math.cos(t)*1.15,6.15+Math.sin(t)*1.15,-.6,.09,2.3,.09,0xd8c8a0,0,t-Math.PI/2);}
  F.perfil('liso',[[-.5,8.5],[.5,8.5],[.75,9.75],[-.75,9.75]],.5,.85,cl);
  for(const s of [-1,1])for(const a of [3.75,5.75]){F.caja(S,s*a-.85,s*a+.85,0,1.7,.5,1.55,os);F.columna('liso',s*a,1.05,.52,1.95,12.4,C,LOW?8:12);}
  /* costados */
  for(const s of [-1,1]){const D={a:s*14.5,w:3.4,y0:0,y1:5,f:1.7,rel:0x3a3028,pr:1,jam:0xcdbb94},N={a:s*14.5,w:1.9,y0:8.9,y1:10.6,f:.95,rel:tinte(C,.62),pr:.7,jam:C},A=[7,22].map(v=>s*v).sort((p,q)=>p-q);F.muro(S,A[0],A[1],0,14.4,0,[D,N],C);F.marco(D,0,.42,.15,0xeadcb8);F.marco(N,0,.28,.14,0xeadcb8);
    F.caja('liso',D.a-1.7,D.a+1.7,4.4,4.75,-.6,-.2,cl);F.caja('liso',D.a-1.65,D.a+1.65,0,4.4,-.7,-.5,tinte(PU,1));F.hojas(D.a,3.3,0,4.3,-.47,PU,1);
    /* frontón curvo sobre la puerta */
    F.caja('liso',D.a-2.7,D.a+2.7,7.1,7.45,0,.5,cl);const q=[[D.a-2.6,7.45],[D.a+2.6,7.45]];for(let i=0;i<=8;i++){const t=i/8*Math.PI;q.push([D.a+Math.cos(t)*2.6,7.45+Math.sin(t)*1.05]);}F.perfil('liso',q,0,.35,c);
    F.caja('liso',N.a-1.35,N.a+1.35,8.55,8.9,0,.45,cl);F.perfil('liso',[[N.a-.35,8.9],[N.a+.35,8.9],[N.a+.28,10.3],[N.a,10.9],[N.a-.28,10.3]],-.6,-.25,cl);
    for(const a of [8,11.2,17.8,21.2]){F.caja(S,s*a-.55,s*a+.55,1.3,12.5,0,.32,cl);F.caja('liso',s*a-.72,s*a+.72,0,1.3,0,.48,os);F.caja('liso',s*a-.72,s*a+.72,11.9,12.5,0,.46,cl);}}
  /* cornisa corrida */
  for(const [a0,a1,b] of [[-22.2,-7,0],[-7.15,7.15,.95],[7,22.2,0]]){F.caja('liso',a0,a1,12.5,13,-.2,b+.4,cl);F.caja('liso',a0,a1,13,13.75,-.2,b+.28,c);F.caja('liso',a0,a1,13.75,14.05,-.2,b+.75,cl);F.caja('liso',a0,a1,14.05,14.4,-.2,b+1.02,cl);const n=Math.round((a1-a0)/.7);for(let i=0;i<n;i++)F.pon(ed1,Gc,a0+(i+.5)*(a1-a0)/n,13.45,b+.45,.3,.3,.36,0xf0e4c4);}
  /* remate central en curva, con el escudo liso y la cruz */
  F.caja(S,-6.8,6.8,14.4,16.6,-2.2,.6,c);F.caja('liso',-7.1,7.1,16.6,16.95,-2.3,.95,cl);const arc=(r,h,y)=>{const q=[[-r,y],[r,y]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;q.push([Math.cos(t)*r,y+Math.sin(t)*h]);}return q;};F.perfil('liso',arc(6.9,2.5,16.95),-2.1,.85,cl);F.perfil('liso',arc(5.7,1.75,17.05),.8,.9,os);F.caja('liso',-.7,.7,19.3,20.1,-1,.2,cl);F.cruz(0,20.1,-.4,1.15);
  F.perfil('liso',Array.from({length:12},(_,i)=>[Math.cos(i*.5236)*.75,17.95+Math.sin(i*.5236)*.75]),.88,1.05,cl);
  for(const s of [-1,1]){F.perfil('liso',[[s*6.8,14.4],[s*9.6,14.4],[s*8.6,14.9],[s*7.6,15.7],[s*6.8,16.6]],-1.4,.2,c);F.jarron(s*21.4,14.4,.1,0xeadcb8);F.jarron(s*11.2,14.4,.1,0xeadcb8);}
  F.caja('liso',12,20.8,14.4,15.2,-.3,.2,c);
  /* cuerpo del muro hacia atrás */
  F.caja(S,-22,-21.9,0,14.4,-3,0,c);F.caja(S,21.9,22,0,14.4,-3,0,c);F.poli(S,[[-22,14.4,-3],[22,14.4,-3],[22,14.4,0],[-22,14.4,0]],[0,1,0],c);F.poli(S,[[-22,0,-3],[22,0,-3],[22,14.4,-3],[-22,14.4,-3]],[0,0,-1],os);
  F.caja('liso',-7.5,7.5,0,.18,0,1.6,tinte(0xc8bca4,1));for(const s of [-1,1])F.caja('liso',s*14.5-3,s*14.5+3,0,.16,0,.9,tinte(0xc8bca4,1));
  /* costado sur, todavía en obra: hiladas sin terminar y andamio de palos */
  for(let j=0;j<4;j++)for(let i=0;i<6-j;i++)F.pon(ed1,Gc,-19.4+i*1.55+j*.5*(j%2),14.4+j*.55,-1.2,1.46,.52,1.9,de([0xe0d0aa,0xd2c298,0xeadcb8]));
  for(const a of [-20.4,-17.2,-14,-10.8])for(const b of [-2.7,.45])F.pon(ed1,Gc,a,14.4,b,.17,6.4,.17,0x8a6440);
  for(const y of [16.9,19.2]){for(const b of [-2.7,.45])F.pon(ed1,Gc,-15.6,y,b,10.4,.14,.14,0x9a7048);for(const a of [-20.4,-17.2,-14,-10.8])F.pon(ed1,Gc,a,y,-1.12,.14,.14,3.3,0x9a7048);F.pon(ed1,Gc,-16.6,y+.14,-1.1,6.6,.08,2.6,0xb98c58);}
  F.pon(ed1,Gc,-12.2,14.4,1,.1,7.4,.1,0x7a5636,-.1);F.pon(ed1,Gc,-11.6,14.4,1,.1,7.4,.1,0x7a5636,-.1);for(let i=0;i<12;i++)F.pon(ed2,Gc,-11.9,15+i*.55,.94-i*.055,.6,.06,.08,0x7a5636);
  /* campanario provisorio (1789), detrás de la fachada */
  {const T=F.gira(14.5,-1.6,0),bl=0xefe4cc,w=3.1;for(let k=0;k<4;k++){const L=T.gira(k===1?w:k===3?-w:0,k===0?0:k===2?-2*w:-w,k*Math.PI/2);L.muro('liso',-w,w,14.4,20,0,[{a:0,w:2.5,y0:15.7,y1:17.4,f:1.25,rel:0x4a3e34,pr:1,jam:bl}],bl);L.caja('liso',-w-.25,w+.25,19.6,20,-.1,.3,tinte(0xf6eedc,1));L.caja('liso',-w-.1,w+.1,15.1,15.4,0,.14,tinte(0xf6eedc,1));L.pon(ed1,G_camp,0,16.35,-.5,1.15,1.2,1.15,0xb8893a);L.pon(ed1,Gc,0,17.5,-.5,2.5,.14,.14,MADERA);
      T.poli('teja',[[...(k===0?[-w-.5,20,.5]:k===1?[w+.5,20,.5]:k===2?[w+.5,20,-2*w-.5]:[-w-.5,20,-2*w-.5])],[...(k===0?[w+.5,20,.5]:k===1?[w+.5,20,-2*w-.5]:k===2?[-w-.5,20,-2*w-.5]:[-w-.5,20,.5])],[0,23.4,-w]],k===0?[0,1,1]:k===1?[1,1,0]:k===2?[0,1,-1]:[-1,1,0],tinte(0xffffff,1),[[0,0],[3,0],[1.5,2]]);}T.cruz(0,23.2,-w,.85);T.caja('liso',-w,w,20,20.05,-2*w,0,tinte(bl,.7));}
  /* tres naves: la central más alta, con contrafuertes a los lados */
  const vt=n=>Array.from({length:n},(_,i)=>({a:-16.5+i*33/(n-1),w:1.3,y0:13.4,y1:14.6,f:.6}));cuerpo(-61.2,0,0,39.5,16,16.2,4,{m:S,col:C,frente:vt(6),atras:vt(6)});
  for(const s of [-1,1]){const V=Array.from({length:6},(_,i)=>({a:-16.5+i*6.6,w:1.4,y0:4.6,y1:7.4,f:.7})),L=cuerpo(-61.2,s*14.6,s>0?0:Math.PI,39.5,13.2,10.4,2.3,{m:S,col:C,frente:V});for(const v of V)L.marco(v,0,.25,.1,0xeadcb8);for(let i=0;i<7;i++){const a=-19.6+i*6.53;L.caja(S,a-.55,a+.55,0,7.6,0,.8,c);L.poli('liso',[[a-.55,7.6,.8],[a+.55,7.6,.8],[a+.55,8.8,0],[a-.55,8.8,0]],[0,1,1],cl);}}
})();

/* ---------- Lado norte de la Plaza: palacio de los gobernadores, Real Audiencia y Cabildo ---------- */
(function ladoNorte(){const Z=-38.2;
  /* Palacio de los gobernadores: caserón de dos pisos con balcón largo de madera */
  {const w=11,h=8.2,col=0xe9b48c,U=[-3.7,-1.25,1.25,3.7].map(a=>({a,w:1.15,y0:4.5,y1:6.8,f:.15})),V=[-3.7,3.7].map(a=>({a,w:1.35,y0:1.1,y1:2.9})),D={a:0,w:2.5,y0:0,y1:2.7,f:.75,rel:0x6a4428};
    const O=[-3,3].flatMap(a=>[{a,w:1.2,y0:1.1,y1:2.8},{a,w:1.15,y0:4.9,y1:6.7}]),F=cuerpo(-17.5,Z-5.5,0,w,11,h,2.4,{col,frente:[...U,...V,D],izq:O,atras:O,ci:1});zocalo(F,w,[D],0xb8a488,.9);F.marco(D,0,.45,.2,0xe4d6b6,'sillar');F.hojas(0,2.5,0,2.7,-.36,0x7a5232,1);F.caja('liso',-2.1,2.1,3.75,4.05,0,.4,tinte(0xeadcb8,1));
    for(const u of U){F.marco(u,0,.16,.08,0xf4ead4);F.hojas(u.a,u.w,u.y0,u.y1,-.36,0x4a5a4a);}for(const v of V)F.reja(v.a,v.w,v.y0,v.y1,0);F.balcon(0,9.4,4.45,0,1.05,ed1,MADERA);for(const a of [-4.6,-2.4,0,2.4,4.6])F.pon(ed1,Gc,a,4.45,1,.13,h-4.7,.13,MADERA);const i=Math.atan2(2.4,6.25);F.tejitas(-w/2-.75,w/2,h,.75,i);F.canes(-w/2,w/2,h,.75);}
  /* Real Audiencia */
  {const w=18,h=10.8,col=0xf1dfae,cl=0xfaf0d2,X=[4,6,8].flatMap(a=>[-a,a]),F=new Obra(-3,Z,0),U=X.map(a=>({a,w:1.05,y0:5.7,y1:8,rel:VIDRIO})),V=X.map(a=>({a,w:1.05,y0:1.4,y1:3.4})),D={a:0,w:2.7,y0:0,y1:3.2,f:1.35,rel:0x3a3028,pr:1.2,jam:0xd8c8a0},A={a:0,w:1.7,y0:5.8,y1:7.5,f:.85};
    const l=[{a:-3,w:1.05,y0:1.4,y1:3.4},{a:3,w:1.05,y0:1.4,y1:3.4}];cuerpo(-3,Z-7,0,w,8,h-.3,2.1,{col,sinTecho:1,atras:l});for(const s of [-1,1])F.poli('liso',[[s*9,0,0],[s*9,0,-3],[s*9,h,-3],[s*9,h,0]],[s,0,0],tinte(col,.94));new Obra(-3,Z-1.4,0).tejado(-w/2+.3,w/2-.3,8.6,h-.1,2.1,0xffffff);F.caja('liso',-w/2,w/2,h-.2,h-.1,-11,0,tinte(0xb89a78,1));
    F.muro('liso',-9,-2.7,0,h,0,[...U,...V].filter(v=>v.a<0),col);F.muro('liso',2.7,9,0,h,0,[...U,...V].filter(v=>v.a>0),col);F.muro('liso',-2.7,2.7,0,h,.5,[D,A],cl);for(const s of [-1,1])F.poli('liso',[[s*2.7,0,0],[s*2.7,0,.5],[s*2.7,h,.5],[s*2.7,h,0]],[s,0,0],tinte(cl,.95));
    for(const [a0,a1,b] of [[-9,-2.7,0],[-2.7,2.7,.5],[2.7,9,0]]){if(!b)F.caja('sillar',a0,a1,0,.95,-.05,.12,tinte(0xcdbd9c,1));F.caja('liso',a0,a1,4.75,5.05,b-.1,b+.2,tinte(cl,1.02));F.caja('liso',a0-.05,a1+.05,h-.75,h-.4,b-.1,b+.25,tinte(cl,1));F.caja('liso',a0-.1,a1+.1,h-.4,h,b-.1,b+.6,tinte(cl,1.04));const n=Math.round((a1-a0)/.5);for(let i=0;i<n;i++)F.pon(ed2,Gc,a0+(i+.5)*(a1-a0)/n,h-.62,b+.36,.22,.2,.22,cl);}
    F.pon(ed1,Gc,0,0,1.15,3.3,.17,1.1,0xc8bca4);
    for(const a of [3.05,5,7,8.8].flatMap(a=>[-a,a])){F.caja('liso',a-.24,a+.24,.95,h-.75,0,.2,tinte(cl,1.02));F.caja('liso',a-.34,a+.34,h-1.15,h-.75,0,.28,tinte(cl,1.05));}for(const s of [-1,1]){F.caja('liso',s*2.15-.3,s*2.15+.3,.95,h-.75,.5,.78,tinte(cl,1.04));F.caja('liso',s*2.15-.42,s*2.15+.42,0,1.2,.5,.9,tinte(0xd8c8a4,1));}
    F.marco(D,.5,.3,.14,0xfdf4dc);F.hojas(0,2.6,0,3.2,-.6,0x7a5232,1);F.marco(A,.5,.22,.12,0xfdf4dc);F.hojas(0,1.6,5.8,7.5,.12,0x5a6a5c);F.balcon(0,3.1,5.75,.5,.85,ed1);
    for(const v of V){F.marco(v,0,.16,.08,cl);F.reja(v.a,v.w,v.y0,v.y1,0,.05);}for(const u of U){F.marco(u,0,.16,.09,cl);F.caja('liso',u.a-.8,u.a+.8,8.3,8.48,0,.3,tinte(cl,1));F.hojas(u.a,u.w,u.y0,u.y1,-.36,0x5a6a5c);F.balcon(u.a,1.5,5.62,0,.55);}
    F.balaustrada(-8.8,-2.9,h,.15,cl);F.balaustrada(2.9,8.8,h,.15,cl);for(const a of [3.05,5,7,8.8].flatMap(a=>[-a,a]))F.jarron(a,h,.15,cl);
    /* frontón y torre baja, con campana y sin reloj */
    F.caja('liso',-2.8,2.8,h,h+.5,-5,.5,tinte(cl,1));F.perfil('liso',[[-3,h+.5],[3,h+.5],[0,h+2.1]],-.3,.85,tinte(cl,1.04));F.perfil('liso',[[-2.2,h+.68],[2.2,h+.68],[0,h+1.75]],.8,.88,tinte(col,.9));
    const y=h+.5,q=2.15;F.caja('liso',-q-.2,q+.2,y,y+2.3,-4.9,-.35,tinte(col,1));F.caja('liso',-q-.4,q+.4,y+2.3,y+2.65,-5.1,-.15,tinte(cl,1.04));const T=new Obra(-3,Z-.5,0),y1=y+2.65;
    for(let k=0;k<4;k++){const L=T.gira(k===1?q:k===3?-q:0,k===0?0:k===2?-2*q:-q,k*Math.PI/2);L.muro('liso',-q,q,y1,y1+4.1,0,[{a:0,w:1.7,y0:y1+.6,y1:y1+2.2,f:.85,rel:0x4a3e34,pr:.8,jam:cl}],col);for(const s of [-1,1])L.caja('liso',s*(q-.25)-.25,s*(q-.25)+.25,y1,y1+3.6,0,.14,tinte(cl,1.03));L.caja('liso',-q-.3,q+.3,y1+3.6,y1+4.1,-.1,.35,tinte(cl,1.05));L.pon(ed1,G_camp,0,y1+1.35,-.4,.85,.9,.85,0xb8893a);}
    const cu=(r,yy,al,co)=>{for(let j=0;j<3;j++)for(let i=0;i<8;i++){const f=(j,i)=>{const p=j/3*Math.PI/2,t=(i+.5)*Math.PI/4;return[Math.cos(t)*Math.cos(p)*r,yy+Math.sin(p)*al,-q+Math.sin(t)*Math.cos(p)*r];},a=f(j,i),b=f(j,i+1),d=f(j+1,i+1),e=f(j+1,i);T.poli('liso',j===2?[a,b,e]:[a,b,d,e],[Math.cos((i+1)*Math.PI/4),.6+j*.5,Math.sin((i+1)*Math.PI/4)],tinte(co,.92+j*.08));}};
    T.caja('liso',-q,q,y1+4.1,y1+4.12,-2*q,0,tinte(cl,.9));cu(2.05,y1+4.1,1.7,0x9aa0a4);T.caja('liso',-.2,.2,y1+5.6,y1+6.2,-q-.2,-q+.2,tinte(cl,1));
    T.caja('liso',-.06,.06,y1+6.1,y1+9.6,-q-.06,-q+.06,tinte(FIERRO,1));T.pon(ed1,Gc,1.05,y1+8.3,-q,1.9,1.2,.05,0xc8262f);}
  /* Cabildo: dos corridas de arcos de medio punto y un balcón corrido */
  {const w=17,h=9.4,col=0xfbf6ea,p=2.36,X=[-3,-2,-1,0,1,2,3].map(k=>k*p),F=new Obra(14.5,Z,0),D=X.map(a=>({a,w:1.66,y0:0,y1:2.75,f:.83,rel:0x7a6a58,pr:2.3,jam:0xf4ecda})),U=X.map(a=>({a,w:1.4,y0:5.05,y1:7,f:.7,rel:VIDRIO,pr:.6}));
    const O=[-3,3].flatMap(a=>[{a,w:1.2,y0:1.2,y1:3},{a,w:1.15,y0:5.4,y1:7.2}]);cuerpo(14.5,Z-5.5,0,w,11,h,2.4,{col,frente:[...D,...U],der:O,atras:O,cd:1});
    for(const d of D){F.marco(d,0,.14,.08,0xe0cfa8);F.pon(ed1,Gc,d.a,0,-2.2,1.2,2.4,.12,d.a%2?0x6a4428:0x5a3a26);}for(const u of U){F.marco(u,0,.15,.08,0xe0cfa8);F.hojas(u.a,u.w,u.y0,u.y1,-.5,0x5a7a68);}
    for(let k=-4;k<4;k++){const a=(k+.5)*p;F.caja('sillar',a-.4,a+.4,0,.9,0,.14,tinte(0xc8b894,1));F.caja('liso',a-.38,a+.38,2.6,2.8,0,.12,tinte(0xe0cfa8,1));F.caja('liso',a-.2,a+.2,5.05,h-.7,0,.12,tinte(0xf0e4c8,1));}
    F.caja('liso',-w/2,w/2,4.35,4.7,-.05,.24,tinte(0xe8d9b4,1));F.balcon(0,w-.6,4.95,0,.95,ed1);F.caja('liso',-w/2,w/2,h-.7,h-.35,-.05,.28,tinte(0xe8d9b4,1));
    const e=[[-1.5,h-.2],[1.5,h-.2],[1.5,h+.7]];for(let i=0;i<=8;i++){const t=i/8*Math.PI;e.push([Math.cos(t)*1.5,h+.7+Math.sin(t)*1.1]);}e.push([-1.5,h+.7]);F.perfil('liso',e,.35,.8,tinte(col,1));F.perfil('liso',[[-.5,h+1.35],[.5,h+1.35],[.46,h+.6],[0,h+.15],[-.46,h+.6]],.8,.9,tinte(0xcdb88c,1));F.caja('liso',-.62,.62,h+1.35,h+1.5,.8,.95,tinte(0xe0cfa8,1));
    const i=Math.atan2(2.4,6.25);F.tejitas(-w/2,w/2+.75,h,.75,i);F.canes(-w/2,w/2,h,.75);}
  /* patios de atrás: casas bajas de adobe alrededor */
  const v=n=>Array.from({length:n},(_,i)=>({a:(i-(n-1)/2)*4.4,w:1.2,y0:1.1,y1:2.8}));const a=cuerpo(-18.75,-60.1,-Math.PI/2,21.8,8.5,5.6,2,{col:0xf0dcc0,frente:v(4)}),b=cuerpo(18.75,-60.1,Math.PI/2,21.8,8.5,5.6,2,{col:0xf6eedc,frente:v(4)}),c=cuerpo(0,-77,Math.PI,46,12,5.6,2.4,{col:0xf2e2c4,frente:[...v(9).filter(q=>Math.abs(q.a)>1),{a:0,w:2.4,y0:0,y1:2.6,f:.6,rel:0x6a4428}],ci:1,cd:1});
  for(const [O,w,n] of [[a,21.8,4],[b,21.8,4],[c,46,9]]){zocalo(O,w,n===9?[{a:0,w:2.4,y0:0}]:[],0xa8896a,.8);for(const q of v(n))if(n===4||Math.abs(q.a)>1)O.reja(q.a,q.w,q.y0,q.y1,0);O.canes(-w/2,w/2,5.6,.75);}
})();

/* ---------- Portal de Sierra Bella, lado sur: 22 pilares de cal y ladrillo y las tiendas detrás ---------- */
(function portal(){const w=46,h=5.4,p=(w-.7)/21,X=Array.from({length:21},(_,i)=>(i-10)*p),D=X.map(a=>({a,w:p-.68,y0:0,y1:2.7,f:(p-.68)/2,rel:0x8a6a4c,pr:2.7,jam:0xf4e8d0})),F=cuerpo(0,41.5,Math.PI,w,9,h,2.3,{col:0xfaf2e0,frente:D,izq:[-2,2].map(a=>({a,w:1.2,y0:1.1,y1:2.8})),der:[-2,2].map(a=>({a,w:1.2,y0:1.1,y1:2.8})),ci:1,cd:1});
  for(let i=0;i<22;i++){const a=(i-10.5)*p;F.caja('liso',a-.38,a+.38,0,.8,0,.1,tinte(0xb8583c,1));F.caja('liso',a-.4,a+.4,2.55,2.76,0,.12,tinte(0xe8d4ac,1));}for(const d of D)F.marco(d,0,.12,.06,0xeedcb8);F.caja('liso',-w/2,w/2,4.45,4.7,0,.2,tinte(0xeedcb8,1));
  const tela=[0xc8463a,0x3a7ac8,0xe8c25a,0x5aa84a,0xf0e6d4,0x8a4a7a];X.forEach((a,i)=>{if(i%3===1){F.pon(ed1,Gc,a,0,-2.6,1.1,2.4,.12,0x5a3a26);return;}F.pon(ed1,Gc,a,0,-1.9,1.35,.85,.7,0x9a6a40);for(let k=0;k<3;k++){F.pon(ed2,i%3?G.olla:Gc,a+(k-1)*.42,.85,-1.9,.34,.3+erng()*.2,.4,i%3?de([0xc8703c,0xa8583a,0xe0b860]):de(tela));F.pon(ed2,Gc,a+(k-1)*.42,1.75,-2.6,.38,.85,.08,de(tela));}});
  const i=Math.atan2(2.3,5.25);F.tejitas(-w/2-.75,w/2+.75,h,.75,i);F.canes(-w/2,w/2,h,.75);})();

/* ---------- Casa Colorada, de Mateo de Toro y Zambrano: abajo piedra canteada, arriba muro rojo ---------- */
(function colorada(){const w=27.6,h=8.6,th=2.4,ST=0xc4ae92,RO=0xc9503c,BL=0xf6ead0,A=[6,9,12].flatMap(a=>[-a,a]),P=A.map(a=>({a,w:1.35,y0:0,y1:2.6,f:.35,rel:0x5e3d28,pr:.36})),U=A.map(a=>({a,w:1.3,y0:4.75,y1:6.9,f:.4,rel:VIDRIO,pr:.36})),R=[-3.7,3.7],O=[-3.8,3.8];
  const F=cuerpo(60,41.5,Math.PI,w,9,h,th,{col:RO,atras:[-9,-3,3,9].map(a=>({a,w:1.2,y0:1,y1:2.7}))});   // el muro de color queda detrás; la fachada se dibuja un poco delante
  const D={a:0,w:3,y0:0,y1:3.3,f:.95,rel:0x6e4a30,pr:.56,jam:ST};
  for(const s of [-1,1]){const x=s<0?-w/2:2.6,y=s<0?-2.6:w/2,su=v=>v.filter(q=>q.a*s>0);F.muro('sillar',x,y,0,4.3,.42,su(P),ST);F.muro('liso',x,y,4.3,h+.2,.42,su(U),RO,{alero:1});F.poli('liso',[[s*w/2,0,0],[s*w/2,0,.42],[s*w/2,h+.2,.42],[s*w/2,h+.2,0]],[s,0,0],tinte(ST,.9));F.caja('liso',x,y,4.2,4.48,.42,.64,tinte(ST,1.12));F.caja('sillar',x,y,0,.01,.42,.5,tinte(ST,.9));F.caja('liso',x,y,h-.5,h-.18,.4,.62,tinte(BL,1));}
  for(const p of P){F.marco(p,.42,.26,.09,0xd6c2a4);F.hojas(p.a,p.w,0,p.y1,.06,0x7a5034);F.pon(ed1,Gc,p.a,3.05,.5,.3,.42,.2,0xe0ceb0);}const giro=(a,y,r,n,z)=>Array.from({length:n},(_,i)=>[a+Math.cos((i+z)/n*6.283)*r,y+Math.sin((i+z)/n*6.283)*r*(n>4?1.25:1)]);for(const r of R){F.perfil('liso',giro(r,2.2,.62,4,0),.42,.52,tinte(0xd6c2a4,1));F.perfil('liso',giro(r,2.2,.4,4,0),.52,.53,tinte(0x3a3028,1));}
  for(const u of U){F.marco(u,.42,.3,.12,BL);F.hojas(u.a,u.w,u.y0,u.y1,.06,0x6a4a34);F.balcon(u.a,2.3,4.68,.42,.85,ed1);}for(const o of O){F.perfil('liso',giro(o,6.3,.74,14,0),.42,.56,tinte(BL,1));F.perfil('liso',giro(o,6.3,.47,14,0),.56,.57,tinte(VIDRIO,1));}   // óculos
  /* portada de piedra de doble alto, con el tejado que se levanta y el escudo tallado */
  F.muro('sillar',-2.6,2.6,0,5.3,.62,[D],ST);for(const s of [-1,1]){F.poli('sillar',[[s*2.6,0,.4],[s*2.6,0,.62],[s*2.6,5.3,.62],[s*2.6,5.3,.4]],[s,0,0],tinte(ST,.9));F.caja('sillar',s*2.15-.32,s*2.15+.32,0,4.7,.62,.84,tinte(ST,1.1));F.caja('liso',s*2.15-.44,s*2.15+.44,0,.9,.62,.94,tinte(ST,.95));F.caja('liso',s*2.15-.44,s*2.15+.44,4.35,4.7,.62,.94,tinte(ST,1.16));}
  F.marco(D,.62,.24,.1,0xd6c2a4);F.hojas(0,3,0,3.3,.1,0x7e5436,1);F.caja('liso',-2.9,2.9,4.7,5,.4,1,tinte(ST,1.14));F.caja('liso',-2.75,2.75,5,5.35,.4,.9,tinte(ST,1.05));
  const T=h+2.15,perf=(r,t,y0)=>{const q=[[-r,y0],[r,y0]];for(const k of [0,.12,.3,.55,.8,1])q.push([r*(1-k),y0+(t-y0)*Math.pow(Math.sin(k*Math.PI/2),1)*(.35+.65*k)]);for(const k of [.8,.55,.3,.12,0])q.push([-r*(1-k),y0+(t-y0)*Math.pow(Math.sin(k*Math.PI/2),1)*(.35+.65*k)]);return q;};
  F.caja('liso',-2.6,2.6,5.3,h+.12,.1,.5,tinte(RO,1));F.perfil('liso',[[-2.6,h+.1],[2.6,h+.1],[0,T]],.1,.5,tinte(RO,1));
  for(const s of [-1,1]){const pt=k=>[s*2.6*(1-k),h-.1+(T-h-.05)*(1-Math.pow(1-k,1.35))-.12*Math.sin(k*3.14)],n=7;for(let i=0;i<n;i++){const a=pt(i/n),b=pt((i+1)/n);F.poli('liso',[[a[0],a[1]-.42,.66],[b[0],b[1]-.42,.66],[b[0],b[1],.66],[a[0],a[1],.66]],[0,0,1],tinte(BL,1));F.poli('liso',[[a[0],a[1]-.42,.66],[b[0],b[1]-.42,.66],[b[0],b[1]-.42,.5],[a[0],a[1]-.42,.5]],[0,-1,0],tinte(BL,.7));}
    F.caja('liso',s*2.45-.17,s*2.45+.17,5.35,h-.05,.5,.66,tinte(BL,1));
    F.poli('teja',[[s*3.25,h-.12,1.25],[0,T+.2,1.25],[0,T+.2,-4],[s*3.25,h-.12,-4]],[s*.6,1,0],tinte(0xffffff,1),[[0,0],[0,1.6],[2.2,1.6],[2.2,0]]);F.poli('liso',[[s*3.25,h-.28,1.25],[0,T+.04,1.25],[0,T+.2,1.25],[s*3.25,h-.12,1.25]],[0,0,1],tinte(0x9c4a30,.95));F.poli('liso',[[s*3.25,h-.28,1.25],[0,T+.04,1.25],[0,T+.04,.4],[s*3.25,h-.28,.4]],[0,-1,0],tinte(MADERA,.8));}
  F.perfilB(0,T+.2,1.28,-4);F.perfil('liso',[[-.62,6],[-.35,5.65],[0,5.5],[.35,5.65],[.62,6],[.66,7.1],[-.66,7.1]],.5,.68,tinte(ST,1.15));F.pon(ed1,G.mata,0,6.42,.7,.8,.95,.16,0xa8927a);F.caja('liso',-.85,.85,7.1,7.28,.5,.74,tinte(ST,1.2));for(const a of [-.45,.45])F.pon(ed1,Gc,a,7.7,.52,.42,.62,.06,VIDRIO);
  const i=Math.atan2(th,5.25);for(const [a,b] of [[-w/2-.2,-3.3],[3.3,w/2+.2]]){F.tejitas(a,b,h,.75,i);F.canes(a,b,h,.75,.7);}
  for(const a of [-7.5,7.5]){F.pon(ed2,Gc,a,3.35,.7,.07,.07,.5,FIERRO);F.pon(ed2,Gc,a,2.85,.95,.3,.42,.3,0xffdf90);}
})();

/* veredas de laja al pie de los edificios grandes y piso de los portales */
for(const [x0,x1,z0,z1] of [[-23,23,-41,-37],[-38.7,-37,-23,23],[-83,-38.7,21,23],[-83,-38.7,-23,-21],[-23,23,37,40],[-23.3,-22.7,-83,-38],[22.7,23.3,-83,-38]]){const O=new Obra((x0+x1)/2,(z0+z1)/2),a=(x1-x0)/2,b=(z1-z0)/2;O.poli('sillar',[[-a,.05,-b],[a,.05,-b],[a,.05,b],[-a,.05,b]],[0,1,0],tinte(0xd6cab2,1));}
for(const l of [grande,chico,chicoS])l.listo();   // cierra los lotes de b4_entorno.js: así las rejas y molduras no agregan dibujos aparte
for(const b of EDIF.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));if(b.m!=='liso')g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setIndex(b.i);g.computeBoundingSphere();
  const m=new THREE.Mesh(g,EMAT[b.m]);m.castShadow=m.receiveShadow=true;m.userData.entero=1;/* ya viene por cuadros: b6_fluidez.js no lo parte más */scene.add(m);ZOBJ.stgo.push(m);}EDIF.clear();
