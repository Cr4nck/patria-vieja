
/* =========================================================
   PRUEBA: LA SORPRESA DE YERBAS BUENAS (madrugada del 27 de abril de 1813)
   Aventura corta en cinco tramos: centinelas, fogatas, cañones, capitán y huida.
   Lo real: el ataque de noche de Puga, la neblina, la confusión, los cañones tomados,
   el error (era el ejército completo) y la retirada con Bueras. Lo inventado: el capitán de la guardia.
   ========================================================= */
const AX=3000,enYB=x=>x>1500;
const TR=[
  {t:'Los centinelas',z0:0,z1:46,o:'Cruza el campamento sin que te vean. La luz amarilla es lo que miran. De cerca y por sorpresa, un golpe basta.'},
  {t:'Las fogatas',z0:44,z1:80,o:'¡Los descubrieron! Vence a la guardia. Las carretas paran las balas.'},
  {t:'Los cañones',z0:80,z1:114,o:'Quédate junto a cada cañón hasta tomarlo.'},
  {t:'El capitán de la guardia',z0:112,z1:149,o:'Mira el suelo rojo. Los anillos de polvo se saltan.'},
  {t:'¡Son miles!',z0:0,z1:149,o:'Amaneció. Corre de vuelta, hacia la luz dorada. No tienes que pelear.'}
];
let ESPEJO=false,updEspejo=null;      /* con amigos: este aparato copia a los rivales que calcula otro */
let JUG=()=>[pl];                    /* quiénes juegan y siguen de pie */
let vidaJefe=()=>S.cls==='guerrero'?1450:2100,masRivales=()=>{},llegaron=()=>pl.z<8,LLAVE='pv3d-yb';
const YB={n:0,libre:false,luz:0,luzA:0,alarma:0,can:[],cae:0,trivia:false,armado:false,prueba:false};

/* ---------- El lugar ---------- */
const OB=[],CASA=[AX-9,153,AX+9,162];   /* obstáculos redondos y la casa donde alojaba el mando */
const _H=H,_bl=blocked,_sz=setZone,_pn=placeName,_at=audioTick;
H=function(x,z){return enYB(x)?0:_H(x,z);};
blocked=function(x,z,r){if(!enYB(x))return _bl(x,z,r);if(x>CASA[0]-r&&x<CASA[2]+r&&z>CASA[1]-r&&z<CASA[3]+r)return true;if(r<=.1)return false;/* la cámara pasa sobre las cosas bajas */
  for(const o of OB)if(Math.hypot(x-o[0],z-o[1])<o[2]+r)return true;return false;};
const _ch=choque;choque=function(x,z,y,r){return enYB(x)?blocked(x,z,r):_ch(x,z,y,r);};
setZone=function(z){_sz(enYB(pl.x)?'yb':z);};placeName=function(x,z){return enYB(x)?'Yerbas Buenas':_pn(x,z);};
const _et=entornoTick;entornoTick=function(dt,x,z){if(!enYB(x)){aireLugar='';return _et(dt,x,z);}for(const l of LOTES)l.m.visible=false;hemi.groundColor.setHex(0x33402e);};/* aquí la luz la pone luz() */
audioTick=function(dt,z,x,y){AMB.bell=99;_at(dt,z==='yb'?'stgo':z,x,y);};
tapa=(x,z)=>{for(const o of OB)if(Math.hypot(x-o[0],z-o[1])<o[2])return true;return false;};
const matVista=matAviso(0xffd84a,.3),matNiebla=new THREE.MeshBasicMaterial({color:0xbfd0ea,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}),matBrillo=new THREE.MeshBasicMaterial({color:0xff9a3a,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending});
/* degradados pintados: resplandor redondo y neblina que se deshace arriba y a los lados */
function degrade(radial){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),im=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const u=(x-64)/64,v=(y-64)/64,i=(y*128+x)*4;let a=radial?Math.max(0,1-Math.hypot(u,v))**1.6:Math.min(1,y/80)*Math.min(1,(1-Math.abs(u))*5)*(.8+.2*Math.sin(x*.21+Math.sin(y*.09)*3));im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=a*255;}g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);return t;}
matBrillo.map=degrade(true);matNiebla.map=degrade(false);matNiebla.opacity=.7;const geoBrillo=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
const FUEGOS=[],COSAS=new THREE.Group();let muro=null,estrellas=null;
function instancias(geo,mat,l,sombra=true){const m=new THREE.InstancedMesh(geo,mat,l.length),o=new THREE.Object3D();l.forEach(([x,y,z,ry=0,sx=1,sy=sx,sz=sx],i)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.castShadow=sombra;m.receiveShadow=true;m.frustumCulled=false;COSAS.add(m);return m;}
/* si una carpa queda entre la cámara y el personaje, se vuelve transparente */
const CARPAS=[],transp=m=>{const v=m.clone();v.transparent=true;v.opacity=.2;v.depthWrite=false;return v;};
function velaCarpas(){const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,dx=pl.x-cx,dz=pl.z-cz,l2=dx*dx+dz*dz||1;
  for(const c of CARPAS){const k=clamp(((c.x-cx)*dx+(c.z-cz)*dz)/l2,0,1),y=cy+(pl.y+1-cy)*k,oc=y<3.3&&Math.hypot(cx+dx*k-c.x,cz+dz*k-c.z)<2.3&&Math.hypot(cx-c.x,cz-c.z)<Math.sqrt(l2)+1;if(oc!==c.oc){c.oc=oc;c.t.material=oc?c.v:c.m;c.d.visible=!oc;}}}
function armaLugar(){if(YB.armado)return;YB.armado=true;COSAS.userData.noWarm=true;scene.add(COSAS);
  const suelo=new THREE.Mesh(new THREE.PlaneGeometry(700,700),new THREE.MeshStandardMaterial({color:0x6f8a45,map:detailTex.clone(),roughness:1}));suelo.material.map.repeat.set(60,60);suelo.material.map.needsUpdate=true;suelo.rotation.x=-Math.PI/2;suelo.position.set(AX,-.02,120);suelo.receiveShadow=true;COSAS.add(suelo);
  const senda=new THREE.Mesh(new THREE.PlaneGeometry(9,152),new THREE.MeshStandardMaterial({color:0xb89a6a,roughness:1}));senda.rotation.x=-Math.PI/2;senda.position.set(AX,.01,76);senda.receiveShadow=true;COSAS.add(senda);
  const lona=new THREE.MeshStandardMaterial({color:0xe9dcc0,roughness:.9}),lona2=new THREE.MeshStandardMaterial({color:0xc98f6a,roughness:.9}),geoT=new THREE.ConeGeometry(2.1,2.9,4),paso=new THREE.MeshStandardMaterial({color:0x3a2a20});
  /* carpas donde se juega: tapan la vista y las balas */
  const T0=[[-9,14],[8,20],[-12,29],[2,31],[12,36],[-5,40],[-13,54],[13,56],[-13,74],[13,73],[-13,90],[13,92],[-14,118],[14,120],[-14,142],[14,143]],geoP=new THREE.BoxGeometry(.9,1.4,.12),velo=transp(lona),velo2=transp(lona2);
  T0.forEach(([x,z],i)=>{const g=new THREE.Group(),m=i%3?lona:lona2,t=new THREE.Mesh(geoT,m),d=new THREE.Mesh(geoP,paso);g.position.set(AX+x,0,z);g.rotation.y=i;t.position.y=1.45;t.rotation.y=Math.PI/4;d.position.set(0,.7,1.35);t.castShadow=t.receiveShadow=true;g.add(t,d);COSAS.add(g);CARPAS.push({x:AX+x,z,t,d,m,v:i%3?velo:velo2,oc:false});OB.push([AX+x,z,1.9]);});
  /* las que solo se ven cuando aclara: ahí se entiende el tamaño del ejército */
  const lejos=[],gente=[],cabezas=[];for(let i=0;i<330;i++){const lado=i%3,x=lado===0?-24-rnd()*95:lado===1?24+rnd()*95:(rnd()-.5)*230,z=lado===2?172+rnd()*110:4+rnd()*210;if(Math.abs(x)<22&&z<172)continue;lejos.push([AX+x,1.45,z,rnd()*3,.9+rnd()*.3]);
    for(let k=0;k<2;k++){const gx=x+(rnd()-.5)*8,gz=z+(rnd()-.5)*8;if(Math.abs(gx)<20&&gz<168)continue;gente.push([AX+gx,.75,gz]);cabezas.push([AX+gx,1.65,gz]);}}
  instancias(geoT,lona,lejos,false);
  YB.gente=[instancias(new THREE.CapsuleGeometry(.36,.8,3,7),new THREE.MeshStandardMaterial({color:0xb3322c,roughness:.9}),gente,false),instancias(new THREE.SphereGeometry(.34,8,6),new THREE.MeshStandardMaterial({color:0xe0b08a,roughness:.9}),cabezas,false)];
  /* carretas, barriles y sacos */
  const cajas=[],ruedas=[],barr=[];for(const [x,z,r] of [[-3,22,.3],[5,11,1.2],[-7,61,.2],[7,63,-.3],[0,69,1.57],[-4,97,.5],[4,104,-.4],[-8,131,.2],[8,131,-.2]]){cajas.push([AX+x,1,z,r]);OB.push([AX+x,z,1.35]);for(const s of [-1,1])ruedas.push([AX+x+Math.cos(r)*s*.85,.65,z-Math.sin(r)*s*.85,r]);}
  for(const [x,z] of [[-14,8],[13,9],[7,29],[-8,35],[-11,66],[11,67],[10,86],[-10,109],[11,110]]){for(const [i,j] of [[0,0],[.9,.2],[.3,.85]])barr.push([AX+x+i,.5,z+j]);OB.push([AX+x+.4,z+.35,1]);}
  instancias(new THREE.BoxGeometry(1.5,.8,2.6),M.wood,cajas);instancias(new THREE.CylinderGeometry(.65,.65,.14,14).rotateZ(Math.PI/2),M.dark,ruedas);instancias(new THREE.CylinderGeometry(.42,.38,1,10),new THREE.MeshStandardMaterial({color:0x8a5a32,roughness:.85}),barr);
  /* fogatas: el brillo es un disco pintado, sin luces de verdad, para que ande liviano */
  const llama=new THREE.MeshBasicMaterial({color:0xffb23a}),llama2=new THREE.MeshBasicMaterial({color:0xfff0a0});
  for(const [x,z] of [[-6,18],[9,42],[-9,49],[0,58],[9,49],[-9,84],[9,100],[-10,125],[10,125]]){const g=new THREE.Group();g.position.set(AX+x,0,z);for(let i=0;i<4;i++){const l=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,1.2,5),M.wood);l.rotation.set(Math.PI/2,0,i*.8);l.position.y=.12;g.add(l);}
    const f=new THREE.Mesh(new THREE.ConeGeometry(.42,1.2,7),llama),f2=new THREE.Mesh(new THREE.ConeGeometry(.22,.7,6),llama2);f.position.y=.7;f2.position.y=.55;const br=new THREE.Mesh(geoBrillo,matBrillo);br.scale.setScalar(5.5);br.position.y=.05;g.add(f,f2,br);COSAS.add(g);FUEGOS.push({f,f2,ph:x+z});OB.push([AX+x,z,.7]);}
  /* cerco de ramas a los lados */
  const ramas=[];for(let z=0;z<=150;z+=1.5)for(const s of [-1,1])ramas.push([AX+s*(17.3+rnd()*.5),.45,z,rnd()*3,1+rnd()*.5]);for(let x=-17;x<=17;x+=1.5)ramas.push([AX+x,.45,-1.2,rnd()*3,1.1]);instancias(new THREE.IcosahedronGeometry(.75,0),new THREE.MeshStandardMaterial({color:0x4c6a34,roughness:1}),ramas,false);
  /* casa de adobe y tejas al fondo */
  box(18,4,9,M.white,AX,0,157.5,COSAS);gable(20,2.6,11,M.roof,AX,4,157.5,COSAS);for(const x of [-6,0,6])box(1.6,x?1.5:2.8,.2,M.dark,AX+x,x?1.3:0,152.95,COSAS);for(let x=-8.5;x<=8.5;x+=4.25)box(.25,3.4,.25,M.wood,AX+x,0,150.8,COSAS);box(19,.2,3,M.roof,AX,3.4,151.4,COSAS);
  /* cañones */
  YB.can=[[-9,97],[9,95]].map(([x,z])=>{const g=new THREE.Group();g.position.set(AX+x,0,z);const tubo=new THREE.Mesh(new THREE.CylinderGeometry(.24,.36,2.6,12),M.gold);tubo.rotation.x=-Math.PI/2+.12;tubo.position.set(0,1,-.5);tubo.castShadow=true;g.add(tubo);
    for(const s of [-1,1]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.16,16),M.wood);r.rotation.z=Math.PI/2;r.position.set(s*.65,.75,0);r.castShadow=true;g.add(r);}box(.4,.3,2,M.wood,0,.45,1,g);COSAS.add(g);OB.push([AX+x,z,1.1]);
    const zona=new THREE.Mesh(geoCirc,matAviso(0x4ab8ff,.25)),barra=new THREE.Mesh(geoCirc,matAviso(0x4af07a,.5));zona.position.y=.24;barra.position.y=.27;zona.scale.setScalar(3.6);barra.scale.setScalar(.01);g.add(zona,barra);return{g,x:AX+x,z,zona,barra,k:0};});
  muro=new THREE.Mesh(new THREE.PlaneGeometry(36,5),matNiebla);muro.position.set(AX,2.5,46);COSAS.add(muro);
  const v=[];for(let i=0;i<500;i++){const a=rnd()*6.28,h=.12+rnd()*1.3;v.push(Math.cos(a)*Math.cos(h)*600,Math.sin(h)*600,Math.sin(a)*Math.cos(h)*600);}estrellas=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(v,3)),new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false}));estrellas.frustumCulled=false;scene.add(estrellas);
  /* deja listos los gráficos de todo lo que aparece después, para que no se pegue a mitad de una pelea */
  const previa=[velo,velo2,matVista].map(m=>{const x=new THREE.Mesh(geoP,m);x.position.set(AX,-9,0);scene.add(x);return x;});warmShaders().then(()=>previa.forEach(x=>scene.remove(x)));}
/* de noche cerrada (0) a amanecer (1) */
const C0={cielo:new THREE.Color(0x1c2c52),luna:new THREE.Color(0xa8c0ff),hemi:new THREE.Color(0x9fb6ee)},C1={cielo:new THREE.Color(0xf6c79a),luna:new THREE.Color(0xffe4c4),hemi:new THREE.Color(0xe6ecff)};
const cielo=new THREE.Color();
function luz(dt){YB.luz+=clamp(YB.luzA-YB.luz,-dt*.35,dt*.35);const k=YB.luz;cielo.lerpColors(C0.cielo,C1.cielo,k);scene.background=cielo;scene.fog.color.copy(cielo);scene.fog.near=lerp(20,55,k);scene.fog.far=lerp(78,330,k);sky.visible=false;
  sun.color.lerpColors(C0.luna,C1.luna,k);sun.intensity=lerp(1.1,1.9,k);hemi.color.lerpColors(C0.hemi,C1.hemi,k);hemi.intensity=lerp(.95,1.05,k);matBrillo.opacity=lerp(.75,.15,k);EFE.luz=lerp(.42,1,k);
  estrellas.material.opacity=1-k;estrellas.position.copy(camera.position);for(const g of YB.gente)g.visible=k>.3;
  for(const f of FUEGOS){const s=1+Math.sin(T*9+f.ph)*.14;f.f.scale.set(s,1.1+Math.sin(T*13+f.ph)*.2,s);f.f2.scale.y=1+Math.sin(T*17+f.ph)*.25;}}

/* ---------- La huida: los cañones truenan otra vez y los caballos sueltos escapan asustados (inventado, solo adorno) ---------- */
let turnoCan=0;
const _pe=peligro;peligro=function(...a){_pe(...a);if(a[8]!=='canon'||!YB.can.length)return;const c=YB.can[turnoCan++%2];if(T-(c.tiro||-9)<1.5)return;c.tiro=T;efecto('canon',c.x,1.2,c.z-1.9,{ang:Math.PI});tone(58,.35,'sawtooth',.05,-20);};
/* corren por fuera del cerco: no chocan con nadie ni pegan */
const GALOPE=[];
function galopeTick(dt){const va=YB.n===4&&DU.activa;
  if(va&&!GALOPE.length)for(let i=0;i<(LOW?2:4);i++){const c=caballo([0x6a3e22,0x3a2a22,0xb08050,0x8a8078][i]);c.g.rotation.y=Math.PI/2;if(LOW)c.g.traverse(o=>{o.castShadow=false;});c.x=AX+(i%2?19.3:-19.3);c.z=null;c.i=i;c.g.visible=false;COSAS.add(c.g);GALOPE.push(c);}
  for(const c of GALOPE){if(!va){c.g.visible=false;c.z=null;efectoFin(c.e);c.e=null;continue;}if(parado())continue;
    if(c.z===null)c.z=pl.z+6+c.i*9;c.z-=(10.5+c.i*.7)*dt;
    if(c.z<pl.z-48||c.z<-30){c.z=pl.z+16+rnd()*14;efectoFin(c.e);c.e=null;}
    const f=T*13+c.i*1.9;c.g.visible=true;c.g.position.set(c.x,Math.abs(Math.sin(f*.5))*.28,c.z);c.g.rotation.z=Math.sin(f)*.07;c.head.rotation.z=-.2-Math.sin(f)*.12;c.patas.forEach((p,k)=>{p.rotation.z=Math.sin(f+(k<2?0:2.2)+(k%2)*.6)*.85;});
    if(!c.e)c.e=efecto('polvo',c.x,.05,c.z+.9,{esc:1.7});else if(c.e.t<=0)c.e=null;else c.e.h.setLocation(c.x,.05,c.z+.9);}}

/* ---------- Soldados del campamento ---------- */
const RE_=ESC.realistas,azul_=(o,x)=>soldadoL({weapon:'sword',h:1.86,cal:.8,...o},{c:0x2b4690,vivos:0xcf3036,solapa:0xcf3036,pelo:corto_(0x3a2a22),gorro:bicornioL(ESC.patriotas,0x4a86ea),...x});
Object.assign(LOOK,{
  du_sable:lisos().L['Dragón'],
  du_escudo:soldadoL({weapon:'sword',shield:'Round_Shield',h:1.9},{c:ROJO_,vivos:AMA_,solapa:0x2b4690,ancho:1.18,cara:cara_(2,3,0,1,2,2,0,'barba'),pelo:corto_(0x2a2020),gorro:{gorro:'chaco',c:0xb02a33,c2:ORO,esc:RE_,pluma:AMA_}}),
  du_toro:vecinoL({weapon:'lance',h:1.98},{c:0x7a1c22,c2:0xf0c04a,poncho:0xe8c890,ancho:1.16,bota:1,cara:cara_(2,3,0,1,2,1,0,'bigote'),pelo:0x2a2020,gorro:{gorro:'bonete',c:0x7a1c22,c2:0xe8c890}}),
  du_cura:vecinoL({weapon:'stick',h:1.76},{c:0xe8e2d2,c2:0x8a2430,delantal:0xfaf5ea,edad:'viejo',cara:cara_(0,1,3,2,2,1,4),pelo:0xb8b2aa}),
  yb_capitan:{...lisos().L.boss_patriotas,h:2.6},
  yb_puga:azul_({},{edad:'viejo',hombreras:1,cara:cara_(0,3,0,1,3,1,0,'patillas'),pelo:corto_(0xb8b2aa),faja:{c:0xf4c93a,c2:0xf6f0e0}}),
  yb_bueras:azul_({h:1.9},{ancho:1.14,cara:cara_(1,3,3,4,2,2,0,'barba')})
});
ROL.sable.n='Soldado';ROL.escudo.n='Guardia';ROL.toro.n='Lancero';ROL.cura.n='Cirujano';ROL.maestro.n='El capitán de la guardia';ROL.maestro.hp=1700;
const amigos=[];
function amigo(id,name,role,x,z,face){const c=new Char(LOOK[id]);c.g.position.set(AX+x,0,z);c.g.rotation.y=face;const el=document.createElement('div');el.className='lbl';el.innerHTML=`<span class="mk"></span>${esc(name)}<em>${esc(role)}</em>`;$('labels').append(el);const n={d:{id,name,role,look:LOOK[id]},c,x:AX+x,z,el,mk:el.querySelector('.mk')};npcs.push(n);amigos.push(n);return n;}
function sinAmigos(){for(const n of amigos){n.c.dispose();n.el.remove();}amigos.length=0;npcs=[];}
/* centinela: pasea con su luz; si te mira un momento seguido, da la alarma */
const VISTAC=8.5,ANCHO=.55;
function centinela(ruta){const f=pon('sable',AX+ruta[0][0],ruta[0][1]);f.vigia={ruta,k:1,ve:0,luz:forma(conoGeo(ANCHO),matVista,f.x,f.z,0,.25)};f.vigia.luz.scale.set(VISTAC,1,VISTAC);f.name='Centinela';f.el.querySelector('span').textContent='Centinela';f.state='ronda';f.t=0;return f;}
function sinVigia(f){if(f.vigia){scene.remove(f.vigia.luz);f.vigia=null;}}
function alarma(f){if(!f.vigia)return;sinVigia(f);f.state='chase';f.t=.6;YB.alarma++;popNum(f.x,2.7,f.z,'¡Alto ahí!','p');tone(880,.12,'square',.05);setTimeout(()=>tone(880,.2,'square',.05),160);for(const o of foes)if(o.vigia&&Math.hypot(o.x-f.x,o.z-f.z)<11)alarma(o);}
ESTADO.ronda=function(f,R,d,a,dt){const v=f.vigia;if(!v){f.state='chase';return;}const [x,z]=v.ruta[v.k],dx=AX+x-f.x,dz=z-f.z,l=Math.hypot(dx,dz);
  if(f.t>0){f.face+=Math.sin(T*1.5+f.hx)*dt*.9;if(f.c.lock<=0)f.c.play('Idle');}else if(l<.4){v.k=(v.k+1)%v.ruta.length;f.t=1.5;}
  else{const r=Math.atan2(dx,dz);if(gira(f,r,2.4,dt)<.3){f.x+=dx/l*1.7*dt;f.z+=dz/l*1.7*dt;if(f.c.lock<=0)f.c.play('Walking_A');}}
  v.luz.position.set(f.x,.25,f.z);v.luz.rotation.y=f.face;let ve=enCono(f,VISTAC,ANCHO)||d<1.3;
  if(ve)for(let k=1;k<d;k+=.6)if(tapa(f.x+Math.sin(a)*k,f.z+Math.cos(a)*k)){ve=false;break;}
  v.ve=clamp(v.ve+(ve?dt/.6:-dt*.8),0,1);f.name='Centinela';const s=v.ve>.05?'¿Quién anda?':'Centinela';if(f.txt!==s){f.txt=s;f.el.querySelector('span').textContent=s;}if(v.ve>=1)alarma(f);};
/* el capitán ordena una descarga: tres franjas, con hueco para meterse */
function descarga(f,w){say3D(f,'¡Fuego!');const cx=pl.x,off=(rnd()<.5?-1:1)*1.2;for(const k of [-1,0,1])peligro('linea',clamp(cx+off+k*4.6,ARENA.x0+1,ARENA.x1-1),ARENA.z1,Math.PI,ARENA.z1-ARENA.z0,2.5,1.05*w,46,'fusilero');}

/* el golpe crece con la aventura: las primeras peleas perdonan más */
const DURO=[.6,.55,.65,1,.7],_hp=hurtPlayer;hurtPlayer=function(d,...r){return _hp(Math.round(d*DURO[YB.n]),...r);};
/* un tiro de lejos no sorprende a nadie: si el centinela sigue de pie, grita */
const _hf=damageFoe;damageFoe=function(f,...r){const v=f.vigia,x=_hf(f,...r);if(v&&f.state!=='down')alarma(f);return x;};

/* ---------- Avance: si la página se cierra o se recarga, se sigue en la misma parte ---------- */
const guarda=()=>{try{localStorage.setItem(LLAVE,JSON.stringify({n:YB.n,cls:S.cls,t:DU.t,intentos:DU.intentos,alarma:YB.alarma}));}catch(e){}};
const olvida=()=>{try{localStorage.removeItem(LLAVE);}catch(e){}};
const guardado=()=>{try{const g=JSON.parse(localStorage.getItem(LLAVE)||'null');return g&&g.n>0&&g.n<TR.length&&HAB[g.cls]?{n:g.n|0,cls:g.cls,t:+g.t||0,intentos:g.intentos|0||1,alarma:g.alarma|0}:null;}catch(e){return null;}};

/* ---------- Tramos ---------- */
function pared(z){muro.position.z=z;muro.visible=true;}
function limites(n,z1){const t=TR[n];ARENA={x0:AX-17,x1:AX+17,z0:t.z0,z1:z1||t.z1,obst:OB.filter(o=>o[1]>t.z0-3&&o[1]<(z1||t.z1)+3)};}
function letrero(x){const t=TR[YB.n];$('duR').innerHTML=`${YB.n+1} de 5 · ${esc(t.t)}<small>${esc(x||t.o)}</small>`;}
function meta(x,z){YB.meta={x:AX+x,z,name:''};}
questTarget=function(){return YB.meta||null;};
/* empieza un tramo; con reinicio, vuelve al principio de ese tramo con todo sano */
function tramo(n,reinicio){YB.n=n;YB.libre=false;DU.activa=true;const t=TR[n],m=S.party[0];m.hp=maxHp(m);
  if(reinicio){DU.vez=(DU.vez||0)+1;for(const f of foes)sinVigia(f);limpia();m.cd=0;const z=n===4?143:t.z0+3.5;Object.assign(pl,{x:AX,z,y:0,vy:0,mx:0,mz:0,face:n===4?Math.PI:0,ground:true,glide:false,dash:0,skillDash:false,inv:0,stam:100,combo:0});camS.yaw=n===4?0:Math.PI;camS.pitch=.42;camS.dist=9;camTgt.set(pl.x,1.45,pl.z);paused=false;}
  limites(n);DU.guia=null;YB.meta=null;pared(t.z1);letrero();flashBanner(t.t,n===4?'¡A correr!':`Parte ${n+1} de 5`);YB.luzA=n<3?0:n===3?.22:1;
  if(n===0)meta(0,45);
  if(n===2){for(const c of YB.can){c.k=0;c.zona.visible=true;c.barra.scale.setScalar(.01);}meta(-9,97);YB.refuerzo=0;}
  if(n===4){sinAmigos();amigo('yb_bueras','Santiago Bueras','Capitán patriota',3,5,0);meta(0,5);DU.guia={x:AX,z:5};muro.visible=false;YB.cae=1.5;}
  if(!ESPEJO){rivales(n);masRivales(n);}
  refreshParty();guarda();}
function rivales(n){
  if(n===0){centinela([[-10,20],[3,20]]);centinela([[9,27],[-4,27]]);centinela([[-9,34],[-9,24]]);centinela([[6,40],[-2,36]]);}
  if(n===1){pon('sable',AX-5,70);pon('escudo',AX+3,66);pon('fusilero',AX+9,75);pon('cura',AX-9,76);}
  if(n===2){pon('escudo',AX-7,103);pon('fusilero',AX+8,106);pon('toro',AX+2,108);}
  if(n===3){const f=pon('maestro',AX,142,'yb_capitan');f.descarga=descarga;f.max=f.hp=vidaJefe();}
  if(n===4){for(const x of [-10,-4,4,10])pon('sable',AX+x,148);pon('toro',AX-6,104);pon('fusilero',AX+7,92);pon('toro',AX+6,62);pon('escudo',AX-3,60);pon('fusilero',AX-6,30);pon('toro',AX+5,20);}}
function abre(txt){YB.libre=true;const s=TR[YB.n+1];limites(YB.n,s.z0+6);muro.visible=false;meta(0,s.z0+5);letrero(txt);SFX.lvl();flashBanner('¡Camino libre!','Sigue la luz dorada');}
alCaer=function(f,todos){sinVigia(f);if(YB.n===1&&todos)abre('Avanza hacia los cañones.');if(YB.n===2)revisaCan();if(YB.n===3&&f.boss)amanece();};
function revisaCan(){if(YB.n===2&&!YB.libre&&YB.can.every(c=>c.k>=1)&&!foes.some(f=>f.state!=='down'))abre('Los cañones son nuestros. Falta el capitán.');}
function charla(id,name,role,l,cb){if(document.pointerLockElement){paused=true;document.exitPointerLock();}for(const k in keys)keys[k]=false;openDlg({name,role},l,()=>{captura();cb&&cb();});}
function amanece(){DU.activa=false;YB.luzA=1;const v=DU.vez;setTimeout(()=>{if(v!==DU.vez)return;charla('b','Santiago Bueras','Capitán patriota',['¡Mira allá atrás! Está aclarando…','Creímos que era una avanzada. ¡Es el ejército realista completo, son miles!','Ya vieron que somos pocos. ¡Atrás todos, al Maule! ¡Yo les muestro el camino!'],()=>tramo(4,true));},3200);}
function tickYB(dt){luz(dt);galopeTick(dt);velaCarpas();if(!DU.activa||parado())return;const n=YB.n;
  if(YB.meta)DU.guia=(n===4||YB.libre||n===0)&&!(n===0&&nearestFoe(7))?YB.meta:null;
  if(!ESPEJO&&n===0&&JUG().some(p=>p.z>42.5)){if(foes.some(f=>f.state!=='down'&&!f.vigia)){letrero('Primero ríndelos: te siguen.');return;}for(const f of [...foes]){sinVigia(f);if(f.state!=='down'){f.c.dispose();f.el.remove();foes.splice(foes.indexOf(f),1);}}tramo(1);return;}
  if(!ESPEJO&&YB.libre&&JUG().some(p=>p.z>TR[n+1].z0+2.5)){tramo(n+1);return;}
  if(n===2){let faltan=0;for(const c of YB.can){if(c.k>=1)continue;faltan++;if(!ESPEJO&&JUG().some(p=>Math.hypot(p.x-c.x,p.z-c.z)<3.7)){c.k+=dt/4;c.barra.scale.setScalar(Math.max(.01,3.6*Math.min(1,c.k)));if(c.k>=1){c.zona.visible=false;SFX.chest();popNum(c.x,2.4,c.z,'¡Cañón tomado!','c');burst(c.x,1.5,c.z,0xffe08a,20,4,.8);if(YB.refuerzo++===0){toast('¡Vienen refuerzos!');pon('toro',AX-3,112);pon('sable',AX+5,112);pon('cura',AX,113);}revisaCan();}}}
    const c=YB.can.filter(c=>c.k<1).sort((a,b)=>Math.hypot(pl.x-a.x,pl.z-a.z)-Math.hypot(pl.x-b.x,pl.z-b.z))[0];if(!YB.libre){YB.meta=c?{x:c.x,z:c.z,name:''}:null;const s=faltan?`Quédate junto a cada cañón hasta tomarlo. Van ${2-faltan} de 2.`:'¡Tomados los dos! Vence a los que quedan.';if(YB.tx!==s){YB.tx=s;letrero(s);}}}
  if(n===4&&!ESPEJO){YB.cae-=dt;if(YB.cae<=0){const js=JUG(),p=js[(rnd()*js.length)|0]||pl;YB.cae=.8/Math.max(1,js.length*.75);const x=p.x+(rnd()-.5)*7,z=p.z-3-rnd()*9;peligro('circulo',clamp(x,ARENA.x0+1,ARENA.x1-1),Math.max(8,z),0,2.7,0,1,40,'canon');}if(llegaron(dt))llega();}}
const _uf=updFoes;updFoes=function(dt){(ESPEJO?updEspejo:_uf)(dt);if(YB.armado&&playing&&!document.hidden)tickYB(dt);};

/* ---------- Perder, llegar y contar la historia ---------- */
const CONSEJO_YB={sable:'Cuando el suelo se pinte rojo, sal de ahí y golpea después.',escudo:'Rodéalo, o rómpele la guardia con tu habilidad 1.',toro:'Si lo esquivas junto a una carreta, choca y queda mareado.',cura:'No te quedes quieto, y golpéalo mientras cura.',fusilero:'Sal de la franja roja o ponte detrás de una carreta.',maestro:'Esquiva hacia el lado, no hacia atrás.',onda:'Los anillos de polvo se saltan justo cuando llegan a tus pies.',canon:'Corre en zigzag y guarda energía para esquivar.'};
allDown=function(){if(!DU.activa)return;DU.activa=false;const c=activeC();c.play('Sit_Floor_Down',{once:true,lock:9});const j=foes.find(f=>f.boss),jv=j&&j.state!=='down'?Math.ceil(j.hp/j.max*100):null,vez=DU.vez;
  setTimeout(()=>{if(vez!==DU.vez)return;if(document.pointerLockElement){paused=true;document.exitPointerLock();}info('¡Casi!',jv!==null?`Al capitán le quedaba ${jv}% de vida`:TR[YB.n].t,`<p>${CONSEJO_YB[DU.ultimo]||CONSEJO_YB.sable}</p><p>Vuelves al comienzo de esta parte.</p>`,()=>{DU.intentos++;c.lock=0;captura();tramo(YB.n,true);});$('iOk').textContent='Intentar de nuevo';},1300);};
function llega(){olvida();DU.activa=false;DU.vez++;SFX.lvl();for(const f of foes)sinVigia(f);limpia();if(document.pointerLockElement){paused=true;document.exitPointerLock();}
  info('Lo que pasó de verdad','Yerbas Buenas, madrugada del 27 de abril de 1813',`<p>Unos 600 patriotas, al mando del coronel <b>Juan de Dios Puga</b>, atacaron de noche un campamento en Yerbas Buenas, cerca de Linares. Con la oscuridad y la neblina creyeron que era una avanzada.</p>
   <p>Era el <b>ejército realista completo</b>, el del brigadier Antonio Pareja: miles de hombres. En la confusión, los patriotas alcanzaron a tomar cañones y prisioneros.</p>
   <p>Al aclarar, los realistas vieron que los atacantes eran pocos, contraatacaron y recuperaron los cañones y a casi todos los prisioneros. Al capitán <b>Santiago Bueras</b> se le recuerda por guiar a los que lograron volver a Talca, donde estaba José Miguel Carrera.</p>
   <p>Los realistas ganaron el combate, pero después parte de su tropa no quiso cruzar el río Maule, y Pareja tuvo que volver hacia el sur.</p>
   <p><i>En el juego los rivales se rinden, pero fue un combate real y murió gente de los dos lados. El capitán de la guardia es inventado.</i></p>`,()=>{const antes=S.reales;
     trivia({t:'Yerbas Buenas, 1813',q:['¿Qué descubrieron los patriotas cuando amaneció?','Que era el ejército realista completo','Que el campamento estaba vacío','Que habían atacado a otros patriotas']});
     const sigue=$('iOk').onclick;$('iOk').onclick=()=>{sigue();premio(S.reales-antes>=20);};});}
/* si llegaste desde la zona de Talca del juego, el balsero te da el premio al volver */
const DESDE_TALCA=/[?&]desde=talca/.test(location.search);
function premio(bien){try{localStorage.setItem('pv3d-yb','1');}catch(e){}
  const e=[[YB.alarma===0,'Cruzaste sin que sonara la alarma'],[DU.intentos<=2,'Terminaste en 2 intentos o menos'],[bien,'Acertaste la pregunta']],n=e.filter(x=>x[0]).length;
  info('¡Volviste a Talca!',`Tiempo ${reloj(DU.t)} · ${DU.intentos===1?'1 intento':DU.intentos+' intentos'}`,`<div style="font-size:42px;text-align:center;letter-spacing:6px;color:#ffd25a">${'★'.repeat(n)}<span style="opacity:.3">${'★'.repeat(3-n)}</span></div>${e.map(([k,t])=>`<p style="opacity:${k?1:.6}">${k?'★':'☆'} ${esc(t)}</p>`).join('')}<div class="bty"><b>Premio: capote azul de granadero</b><p>${DESDE_TALCA?'Además, el balsero de Talca te espera con 200 reales.':'En esta prueba no se guarda. Será tuyo cuando la aventura entre al juego.'}</p></div>`,()=>menuYB());$('iOk').textContent='Jugar otra vez';if(DESDE_TALCA){$('iB').insertAdjacentHTML('beforeend','<div class="tops"><button class="opt" id="ybTalca">Volver a Talca por mi premio</button></div>');$('ybTalca').onclick=()=>{location.href='../';};}}
const reloj=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;

/* ---------- Entrada ---------- */
let RET=null;
function menuYB(){playing=false;DU.activa=false;DU.vez=(DU.vez||0)+1;for(const f of foes)sinVigia(f);limpia();$('hud').classList.add('hide');$('title').classList.add('hide');const ks=['guerrero','cazador','hierbatero'];
  if(!RET)RET=portraits(Object.fromEntries(ks.map(k=>[k,heroe(k)])));const sg=guardado(),m=$('duM');m.classList.remove('hide');m.style.background='linear-gradient(#0b1430,#26406e 70%,#1c3322)';
  m.innerHTML=`<div class="box"><h1>La sorpresa de Yerbas Buenas</h1><p>27 de abril de 1813, de madrugada. Un campamento realista duerme en la neblina. ${isTouch?'<b>Arrastra</b> Atacar o una habilidad para apuntar. Un toque corto apunta al más cercano.':'Apuntas con el <b>mouse</b>. <b>Clic</b> ataca, <b>Q</b> y <b>E</b> son tus habilidades (mantén para apuntar), <b>Shift</b> esquiva y corre, <b>Espacio</b> salta y <b>clic derecho</b> bloquea.'}</p>
    ${sg?`<button type="button" class="opt" id="ybSigue" style="font-size:17px;margin:0 0 12px"><b>Seguir en la parte ${sg.n+1}: ${esc(TR[sg.n].t)}</b></button>`:''}
    <div class="cs">${ks.map(k=>`<button type="button" data-c="${k}"><img src="${RET[k]||''}" alt=""><b>${esc(CLASSES[k].n.patriotas[0])}</b><span>${HAB[k].map(h=>`<b style="font:700 13px system-ui">${esc(h.n)}.</b> ${esc(h.d)}`).join('<br>')}</span></button>`).join('')}</div></div>`;
  if(sg)$('ybSigue').onclick=()=>{m.classList.add('hide');tone(659,.12);empieza(sg.cls,sg);};
  m.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{m.classList.add('hide');tone(659,.12);empieza(b.dataset.c);});}
function empieza(cls,sg){S=fresh('patriotas');Object.assign(S,{name:'Tú',cls,stage:0,tree:[],mslot:[null,null]});if(cls==='guerrero')S.eq={w:'sable',a:'cuero'};ensureGear();buildHero();LOOK.yo={...LOOK.yo,liso:heroe(cls).liso};S.party=[newMember('yo',5)];
  $('hud').classList.remove('hide');for(const n of npcs){n.c.dispose();n.el.remove();}npcs=[];amigos.length=0;for(const w of walkers)w.c.dispose();walkers=[];for(const k in partyChars){partyChars[k].dispose();delete partyChars[k];}
  armaLugar();ensurePartyChars();S.active=0;activeC().visible=true;playing=true;Object.assign(DU,{t:0,intentos:1,cls});YB.alarma=0;YB.luz=YB.luzA=0;refreshSkills();refreshKeyHints();
  if(sg){Object.assign(DU,{t:sg.t,intentos:sg.intentos});YB.alarma=sg.alarma;tramo(sg.n,true);YB.luz=YB.luzA;captura();return;}
  tramo(0,true);amigo('yb_puga','Juan de Dios Puga','Coronel patriota',2.6,6.5,-2.4);
  charla('p','Juan de Dios Puga','Coronel patriota',['Silencio… Ahí están las fogatas. Con esta neblina no nos esperan.','Debe ser solo una avanzada del brigadier Pareja. Entramos, tomamos los cañones y salimos.','Que no te vean los centinelas. Si los sorprenden de cerca, se rinden al primer golpe.']);}
openMenu=function(){if(!playing||paused||!DU.activa)return;paused=true;if(document.pointerLockElement)document.exitPointerLock();info('Pausa',`${YB.n+1} de 5 · ${TR[YB.n].t}`,`<p>${esc(TR[YB.n].o)}</p><p>${HAB[S.cls].map(h=>`<b>${esc(h.n)}:</b> ${esc(h.d)}`).join('<br>')}</p><p><button type="button" class="opt" id="duC">Empezar de nuevo</button></p>`,()=>captura());$('duC').onclick=()=>{$('info').classList.add('hide');paused=false;menuYB();};};
showContinue=function(){setTimeout(menuYB,0);};
/* gancho solo para pruebas automáticas (?prueba en la dirección) */
if(new URLSearchParams(location.search).has('prueba'))window.__du={info:()=>({prog:renderer.info.programs.length,geo:renderer.info.memory.geometries,tex:renderer.info.memory.textures,hijos:scene.children.length,dom:$('labels').children.length,fx:FX.length}),llamadas:()=>{renderer.info.autoReset=false;renderer.info.reset();composer.render();const c=[renderer.info.render.calls,renderer.info.render.triangles];renderer.info.autoReset=true;return c;},CARPAS,DU,YB,caer:f=>foeDown(f),TR,ROL,OB,AX,foes:()=>foes,pl,camS,keys,APU,ATQ,ONDAS,AV,PELIGROS,empieza,tramo,lanza,advDlg:()=>advDlg(),attack:()=>attack(),dodge,jump:()=>jump(),activeM,maxHp,blocked:(...a)=>blocked(...a),get ARENA(){return ARENA;},render:()=>{updCamera(1);luz(0);composer.render();},paso(dt){T+=dt;setZone('stgo');if(!paused)updPlayer(dt);updBlock(dt);if(!paused){const m=S.party[0];if(m.cd>0)m.cd=Math.max(0,m.cd-dt);updShots(dt);}activeC().update(dt);updFoes(dt);updFoeShots(dt);updFX(dt);for(const n of npcs)n.c.update(dt);const q=questTarget();beam.visible=!!q&&Math.hypot(q.x-pl.x,q.z-pl.z)>12;if(q)beam.position.set(q.x,30,q.z);updCamera(dt);sun.position.set(pl.x+SUN.x*120,SUN.y*120,pl.z+SUN.z*120);sun.target.position.set(pl.x,0,pl.z);updLabels(dt);},get S(){return S;},get paused(){return paused;}};
