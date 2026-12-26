
/* ---------- Jefes más desafiantes (vista cenital) ----------
   Los jefes (jefe final y mitos 👑) suben de nivel contigo, tienen más vida según la dificultad
   y usan ataques especiales marcados en el suelo: embestida en línea y lluvia de piedras en abanico. */
const BOSSK={facil:{hp:1.1,dmg:1.1},normal:{hp:1.6,dmg:1.3},dificil:{hp:2.3,dmg:1.6}};
const BK=()=>BOSSK[OPT.diff]||BOSSK.normal;
const isBoss=f=>!!(f.boss||f.world);
const partyLvl=()=>Math.max(1,...S.party.map(m=>m.lvl||1));
function bossScale(f,baseLvl){const pl0=partyLvl();f.lvl=Math.max(baseLvl,pl0+2);const k=BK();f.max=f.hp=Math.round(f.max*k.hp*(1+.1*Math.max(0,f.lvl-baseLvl)));f.sp=2.5;
  const sp=f.el&&f.el.querySelector('span');if(sp&&f.world)sp.textContent=`${f.name} · Nv. ${f.lvl}`;}
const teleMat=new THREE.MeshBasicMaterial({color:0xff3a2a,transparent:true,opacity:.38,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
function laneTele(x,z,dx,dz,L,w){const g=new THREE.PlaneGeometry(w,L);g.translate(0,-L/2,0);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,teleMat);
  m.position.set(x,H(x,z)+.25,z);m.rotation.y=Math.atan2(dx,dz);m.userData.noWarm=true;scene.add(m);return m;}
function foeThrowTo(f,tx,tz,dmg){const m=new THREE.Mesh(fsGeo,fsMat);const y0=f.c.g.position.y+1.5;m.position.set(f.x,y0,f.z);m.scale.setScalar(1.5);scene.add(m);
  const dx=tx-f.x,dz=tz-f.z,d=Math.hypot(dx,dz),T=Math.max(.3,d/14),dy=H(tx,tz)+1-y0;
  fshots.push({m,v:new THREE.Vector3(dx/T,(dy+4.5*T*T)/T,dz/T),t:0,dmg,fx:f.x,fz:f.z});}
function bossSpecial(f,dpl){const D=DF(),c=f.c,rage=f.hp<f.max*.4;f.sp=(rage?3:4.6)*D.cd;
  const dx=(pl.x-f.x)/dpl,dz=(pl.z-f.z)/dpl;f.face=Math.atan2(dx,dz);
  if(dpl>5&&rnd()<.5){f.state='volley';f.t=.75*Math.max(.75,D.wind/.66);c.play('Throw',{once:true,speed:.9});ring(f.x,f.z,0xffa040,2.5,.75);}
  else{f.state='chargeW';f.cdir=[dx,dz];f.t=.85*Math.max(.75,D.wind/.66);f.hitC=false;f.wind=laneTele(f.x,f.z,dx,dz,13,2.6);c.play('Spellcast_Raise',{once:true});tone(140,.3,'sawtooth',.04,60);}}
function bossStates(f,dt,dpl){const D=DF(),c=f.c,rage=f.hp<f.max*.4;
  if(f.state==='volley'){if(f.t<=0){const n=rage?7:5,a0=Math.atan2(pl.x-f.x,pl.z-f.z),dmg=Math.round((6+f.lvl*3.4)*D.dmg*BK().dmg);
      for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.2,r=Math.min(18,dpl)+(rnd()-.5)*2;foeThrowTo(f,f.x+Math.sin(a)*r,f.z+Math.cos(a)*r,dmg);}
      tone(380,.12,'triangle',.05,-200);f.state='chase';f.t=.9*D.cd;}return true;}
  if(f.state==='chargeW'){if(f.t<=0){if(f.wind){scene.remove(f.wind);f.wind.geometry.dispose();f.wind=null;}f.state='charge';f.t=.62;c.play('Running_A',{speed:2});f.pol=estela(f,38,1.7);burst(f.x,H(f.x,f.z)+.3,f.z,0xd8c8a8,f.pol?3:10,4,.5,1);}return true;}
  if(f.state==='charge'){stepFoe(f,f.cdir[0],f.cdir[1],19*D.sp*dt);if(!f.pol&&rnd()<.4)burst(f.x,H(f.x,f.z)+.2,f.z,0xd8c8a8,1,2,.4,.8);
    if(!f.hitC&&Math.hypot(f.x-pl.x,f.z-pl.z)<2){f.hitC=true;hurtPlayer(Math.round((12+f.lvl*5)*D.dmg*BK().dmg),f.x,f.z);}
    if(f.t<=0){if(rage&&!f.again){f.again=true;const d=Math.hypot(pl.x-f.x,pl.z-f.z)||1;const dx=(pl.x-f.x)/d,dz=(pl.z-f.z)/d;f.state='chargeW';f.cdir=[dx,dz];f.face=Math.atan2(dx,dz);f.t=.55;f.hitC=false;f.wind=laneTele(f.x,f.z,dx,dz,13,2.6);}
      else{f.again=false;f.state='chase';f.t=1.1*D.cd;c.play('Idle');}}return true;}
  return false;}
/* gancho solo para pruebas automáticas (?prueba en la dirección) */
if(new URLSearchParams(location.search).has("prueba"))window.__pv={travelTo,toggleMap,get S(){return S;},get pl(){return pl;},get foes(){return foes;}};
