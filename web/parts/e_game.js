
/* =========================================================
   ESTADO Y JUEGO
   ========================================================= */
const fresh=fac=>({fac,name:'',gen:'m',cls:'guerrero',stage:0,deliv:[],fichas:[],side:0,sc:[],chests:[],faroles:[fac==='mapuche'?'s_lof':'plaza'],eq:{},inv:[],bounties:[],reales:0,party:[],active:0,pos:null,vp:{imp:0,cajas:[]}});
let S=fresh(null);
let playing=false,paused=false,T=0;
const xpNeed=l=>l*90;
function newMember(id,lvl=2){const m={id,lvl,xp:0,energy:0,cd:0};m.hp=maxHp(m);return m;}
const maxHp=m=>Math.round((KIT[m.id].hp+m.lvl*22)*(m.id==='yo'?1+TS('hp'):1));
const atkOf=m=>m.id==='yo'?(KIT[m.id].atk+m.lvl*3+wpn().atk)*(1+TS('atk')):KIT[m.id].atk+m.lvl*3;
const nm=id=>id==='yo'?(S.name||KIT.yo.name):KIT[id].name;

/* ---------- Sonido ---------- */
let AC=null;function tone(f,d=.1,type='sine',v=.08,slide=0){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();if(!OPT.sfx)return;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),AC.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}
const SFX={hit:()=>{tone(220,.08,'square',.05,-120);tone(660,.05,'triangle',.04)},swing:()=>tone(500,.09,'sine',.03,-300),pick:()=>{tone(880,.08);setTimeout(()=>tone(1320,.12),70)},lvl:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.18,'triangle',.07),i*90)),skill:()=>tone(330,.3,'sawtooth',.04,500),burst:()=>{tone(196,.5,'sawtooth',.05,400);tone(392,.6,'triangle',.05,300)},heal:()=>[660,880,990].forEach((f,i)=>setTimeout(()=>tone(f,.2,'sine',.05),i*70)),hurt:()=>tone(160,.15,'square',.05,-60),chest:()=>[392,523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.16,'triangle',.06),i*80))};

/* ---------- Música y ambiente (todo sintetizado, sin archivos) ---------- */
const OPT=Object.assign({music:true,sfx:true,vib:true},(()=>{try{return JSON.parse(localStorage.getItem('pv3d-opt')||'{}');}catch(e){return{};}})());
let MINISPAN=150;  // metros que muestra el minimapa (la lupa lo cambia)
function saveOpt(){try{localStorage.setItem('pv3d-opt',JSON.stringify(OPT));}catch(e){}if(musicG)musicG.gain.value=OPT.music?.5:0;if(ambG)ambG.gain.value=OPT.sfx?1:0;}
let master=null,musicG,ambG,riverG,windG;
const MUS={next:0,beat:0,style:''};const AMB={bird:2,bell:25};
const NOTE=m=>440*Math.pow(2,(m-69)/12);
function audioInit(){if(master||!AC)return;master=AC.createGain();master.connect(AC.destination);
  musicG=AC.createGain();musicG.connect(master);ambG=AC.createGain();ambG.connect(master);saveOpt();
  const buf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=buf.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){b=b*.97+(Math.random()*2-1)*.03;d[i]=(Math.random()*2-1)*.5+b*4;}
  const mk=(type,f,q)=>{const src=AC.createBufferSource();src.buffer=buf;src.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=0;src.connect(fl).connect(g).connect(ambG);src.start();return g;};
  riverG=mk('bandpass',700,.6);windG=mk('lowpass',380,.5);MUS.next=AC.currentTime+.2;}
function env(node,t,a,v,d){const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);node.connect(g);return g;}
function pluck(f,t,d=1,v=.05,type='triangle'){const o=AC.createOscillator();o.type=type;o.frequency.value=f;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;o.connect(lp);env(lp,t,.008,v,d).connect(musicG);o.start(t);o.stop(t+d+.05);}
function kultrun(t,v){const o=AC.createOscillator();o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(48,t+.3);env(o,t,.005,v,.45).connect(musicG);o.start(t);o.stop(t+.5);}
function trutruka(t,f,d){const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*.94,t);o.frequency.linearRampToValueAtTime(f,t+.15);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=f*4;o.connect(lp);
  const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.12);g.gain.setValueAtTime(.035,t+d-.2);g.gain.linearRampToValueAtTime(0,t+d);lp.connect(g).connect(musicG);o.start(t);o.stop(t+d+.05);}
function schedBeat(t,style){const k=MUS.beat++;
  if(style==='stgo'){const bar=(k/3|0)%8,b=k%3;const prog=[[50,0],[55,0],[57,0],[50,0],[55,0],[50,0],[57,0],[50,0]];const r=prog[bar][0];
    if(b===0)pluck(NOTE(r-12),t,1.6,.06);else for(let i=0;i<3;i++)pluck(NOTE(r+[0,4,7][i]),t+i*.018,.8,.028);
    if(rnd()<.55){const sc=[62,64,66,69,71,74,76];const tones=[r+12,r+16,r+19].map(n=>((n-62)%12+12)%12);let m=sc[(rnd()*sc.length)|0];if(rnd()<.6){const c=sc.filter(n=>tones.includes(((n-62)%12+12)%12));if(c.length)m=c[(rnd()*c.length)|0];}pluck(NOTE(m),t+(rnd()<.3?.3:0),1.1,.035,'sine');}
    return 60/100;}
  const b=k%4,bar=(k/4|0)%8;kultrun(t,b===0?.2:b===2?.14:.08);if(rnd()<.25)kultrun(t+.36,.05);
  if(bar%4===0&&b===0){const base=116;[[3,.7],[4,.7],[3,.5],[2,1.4]].forEach(([h,d],i,arr)=>{const st=arr.slice(0,i).reduce((a,x)=>a+x[1],0);trutruka(t+st,base*h,d);});}
  return 60/84;}
function audioTick(dt,zone,px,pz){if(!AC)return;audioInit();if(AC.state!=='running')return;const now=AC.currentTime;
  if(MUS.style!==zone){MUS.style=zone;MUS.beat=0;MUS.next=Math.max(MUS.next,now+.1);}
  if(MUS.next<now-1)MUS.next=now+.05;
  while(OPT.music&&MUS.next<now+.3){MUS.next+=schedBeat(MUS.next,zone);}
  if(!OPT.music)MUS.next=now+.1;
  const rd=zone==='sur'?Math.abs(pz-(SZ-228)):Math.abs(pz+244);riverG.gain.value=lerp(riverG.gain.value,clamp(1-rd/70,0,1)*.06,.05);
  windG.gain.value=lerp(windG.gain.value,zone==='sur'?.05:.025,.02);
  if(!OPT.sfx)return;AMB.bird-=dt;if(AMB.bird<0){AMB.bird=(zone==='sur'?1.5:4)+rnd()*4;const t=now+.05,f=2200+rnd()*1600,n=2+(rnd()*3|0);
    for(let i=0;i<n;i++){const o=AC.createOscillator();o.type='sine';o.frequency.setValueAtTime(f,t+i*.13);o.frequency.exponentialRampToValueAtTime(f*(1.25+rnd()*.3),t+i*.13+.08);env(o,t+i*.13,.01,.012,.11).connect(ambG);o.start(t+i*.13);o.stop(t+i*.13+.15);}}
  if(zone==='stgo'){AMB.bell-=dt;if(AMB.bell<0){AMB.bell=45+rnd()*40;for(let r=0;r<3;r++)for(const [m,v] of [[1,.03],[2.4,.012],[3,.01],[4.2,.006]]){const t=now+.1+r*1.4,o=AC.createOscillator();o.frequency.value=392*m;env(o,t,.005,v*clamp(1-Math.hypot(px+40,pz)/400,.25,1),3.2).connect(ambG);o.start(t);o.stop(t+3.3);}}}}
/* ---------- Efectos ---------- */
const FX=[];
const glowMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
const starGeo=new THREE.OctahedronGeometry(.12,0),orbGeo=new THREE.IcosahedronGeometry(.25,1),ringGeo=new THREE.RingGeometry(.9,1,48);ringGeo.rotateX(-Math.PI/2);
function burst(x,y,z,col=0xffe08a,n=10,spd=4,life=.6,size=1){for(let i=0;i<n;i++){const m=new THREE.Mesh(starGeo,glowMat(col));m.position.set(x,y,z);m.scale.setScalar(size*(.6+rnd()*.8));scene.add(m);
  const a=rnd()*6.28,b=rnd()*1.4-.2;FX.push({m,v:new THREE.Vector3(Math.cos(a)*Math.cos(b)*spd,Math.sin(b)*spd+1.5,Math.sin(a)*Math.cos(b)*spd),life,t:0,g:-6});}}
function ring(x,z,col,r1,life=.5,y){const m=new THREE.Mesh(ringGeo,glowMat(col));m.position.set(x,(y??H(x,z))+.15,z);scene.add(m);FX.push({m,ring:r1,life,t:0});return m;}
function updFX(dt){for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;const k=f.t/f.life;
  if(f.v){f.v.y+=f.g*dt;f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=dt*6;f.m.rotation.y+=dt*5;}
  if(f.ring){const s=.3+f.ring*Math.sqrt(k);f.m.scale.set(s,1,s);}
  if(f.pop)f.m.scale.setScalar(f.pop*(.35+.65*Math.sqrt(k)));
  if(f.follow){f.m.position.copy(f.follow.position);}
  f.m.material.opacity=1-k*k;if(k>=1){scene.remove(f.m);f.m.material.dispose();FX.splice(i,1);}}}

/* ---------- Marcadores, objetos ---------- */
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,60,12,1,true),new THREE.MeshBasicMaterial({color:0xffd66a,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
beam.visible=false;scene.add(beam);
let fichaObjs=[],itemObjs=[],chestObjs=[],farolObjs=[];
const orbMat=new THREE.MeshStandardMaterial({color:0x9fe3ff,emissive:0x4ac8ff,emissiveIntensity:2.2,roughness:.2});
const leafMat=new THREE.MeshStandardMaterial({color:0xe9fbff,emissive:0x6ad8ff,emissiveIntensity:1.6,side:THREE.DoubleSide});
function makeFichas(){fichaObjs.forEach(o=>scene.remove(o.m));fichaObjs=FICHAS.map((f,i)=>{if(S.fichas.includes(i))return null;const g=new THREE.Group();const core=new THREE.Mesh(new THREE.OctahedronGeometry(.42,0),orbMat);g.add(core);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(.8,16,12),glowMat(0x6ad8ff));halo.material.opacity=.18;g.add(halo);const x=f.pos[0],z=f.pos[1];g.position.set(x,H(x,z)+1.4,z);scene.add(g);return{i,m:g,x,z};}).filter(Boolean);}
function makeItems(){itemObjs.forEach(o=>scene.remove(o.m));itemObjs=[];if(S.side!==1)return;SIDE[S.fac].pos.forEach((p,i)=>{if(S.sc.includes(i))return;const m=new THREE.Mesh(S.fac==='patriotas'?new THREE.PlaneGeometry(.5,.65):S.fac==='mapuche'?new THREE.CapsuleGeometry(.14,.3,4,8):new THREE.BoxGeometry(.6,.45,.4),leafMat);m.position.set(p[0],H(p[0],p[1])+1,p[1]);scene.add(m);itemObjs.push({i,m,x:p[0],z:p[1]});});}
function makeChests(){chestObjs.forEach(o=>scene.remove(o.g));chestObjs=CHESTS.map((p,i)=>{const g=new THREE.Group();const x=p[0],z=p[1];g.position.set(x,H(x,z),z);g.rotation.y=rnd()*6;
  const b=new THREE.Mesh(new THREE.BoxGeometry(1.1,.6,.7),M.wood);b.position.y=.3;b.castShadow=true;g.add(b);
  const lid=new THREE.Group();lid.position.set(0,.6,-.35);const lm=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1.1,10,1,false,0,Math.PI),M.wood);lm.rotation.z=Math.PI/2;lm.position.z=.35;lid.add(lm);g.add(lid);
  for(const xx of [-.45,.45]){const t=new THREE.Mesh(new THREE.BoxGeometry(.1,.62,.74),M.gold);t.position.set(xx,.3,0);g.add(t);}
  const lk=new THREE.Mesh(new THREE.BoxGeometry(.2,.22,.06),M.gold);lk.position.set(0,.55,.37);g.add(lk);
  const open=S.chests.includes(i);if(open)lid.rotation.x=-1.9;scene.add(g);CIRC.push([x,z,.7]);return{i,g,lid,x,z,open};});}
function makeFaroles(){farolObjs.forEach(o=>scene.remove(o.g));farolObjs=FAROLES.map(f=>{const g=new THREE.Group();const [x,z]=f.pos;g.position.set(x,H(x,z),z);
  if(f.sur){for(let i=0;i<8;i++){const a=i/8*6.28;const st=new THREE.Mesh(new THREE.DodecahedronGeometry(.32,0),M.stoneP);st.position.set(Math.cos(a)*.9,.15,Math.sin(a)*.9);st.castShadow=true;g.add(st);}
    for(let i=0;i<4;i++){const l=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,1.4,5),MS.log);l.position.y=.25;l.rotation.set(Math.PI/2-.3,i*1.57,0,'YXZ');g.add(l);}
    const fl=new THREE.Mesh(new THREE.ConeGeometry(.45,1.3,8),new THREE.MeshStandardMaterial({color:0xffc060,emissive:0xff7a1a,emissiveIntensity:0,transparent:true,opacity:.9}));fl.position.y=.75;g.add(fl);
    scene.add(g);CIRC.push([x,z,1.1]);const o={f,g,fl,x,z};setFarol(o);return o;}
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.7,.9,.6,8),M.stoneP);base.position.y=.3;g.add(base);const col=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,2.6,8),M.stone);col.position.y=1.9;g.add(col);
  const cage=new THREE.Mesh(new THREE.CylinderGeometry(.45,.35,.8,6,1,true),new THREE.MeshStandardMaterial({color:0x3a3530,metalness:.6,roughness:.4,wireframe:true}));cage.position.y=3.6;g.add(cage);
  const fl=new THREE.Mesh(new THREE.SphereGeometry(.3,12,8),new THREE.MeshStandardMaterial({color:0xbfe8ff,emissive:0x4aa8ff,emissiveIntensity:0}));fl.position.y=3.6;g.add(fl);
  for(const m of [base,col])m.castShadow=true;scene.add(g);CIRC.push([x,z,.9]);const o={f,g,fl,x,z};setFarol(o);return o;});}
function setFarol(o){const on=S.faroles.includes(o.f.id);if(o.f.sur){o.fl.visible=on;o.fl.material.emissiveIntensity=3;return;}o.fl.material.emissiveIntensity=on?3:0.15;o.fl.material.color.set(on?0xbfe8ff:0x555a66);}

/* ---------- Actores ---------- */
let npcs=[],foes=[],walkers=[],partyChars={};
const pl={x:0,z:0,y:0,vy:0,yaw:0,face:0,ground:true,glide:false,dash:0,dashDir:new THREE.Vector3(),inv:0,stam:100,combo:0,comboT:0,atkT:0,buffDef:0,buffAtk:0,fields:[]};
let glider=null;
function activeM(){return S.party[S.active];}
function activeC(){return partyChars[activeM().id];}
function ensurePartyChars(){for(const m of S.party){if(!partyChars[m.id]){partyChars[m.id]=new Char(LOOK[m.id]);partyChars[m.id].conEstela(KIT[m.id].range==='ranged'?0xffd27a:0xfff0b8);partyChars[m.id].visible=false;}}}
function setActive(i,fx){if(!S.party[i]||S.party[i].hp<=0)return false;const old=partyChars[activeM()?.id];if(old)old.visible=false;S.active=i;const c=activeC();c.visible=true;c.g.position.set(pl.x,pl.y,pl.z);c.g.rotation.y=pl.face;c.play('Idle');
  if(fx){burst(pl.x,pl.y+1,pl.z,0xfff0b0,14,3,.5);tone(740,.1,'triangle',.05);}refreshParty();refreshSkills();return true;}
function spawnNPCs(){npcs.forEach(n=>n.c.dispose());npcs=[];
  for(const d of NPCS){if(d.only&&d.only!==S.fac)continue;if(d.join&&S.party.some(m=>m.id===d.id))continue;
    const c=new Char(d.look);const [x,z]=d.pos;c.g.position.set(x,H(x,z),z);c.play(d.id==='vendedora'||d.id==='lavandera'?'Unarmed_Idle':'Idle');c.mixer.update(rnd()*3);
    const el=document.createElement('div');el.className='lbl';el.innerHTML=`<span class="mk"></span>${esc(d.name)}<em>${esc(d.role)}</em>`;$('labels').append(el);
    const n={d,c,x,z,el,mk:el.querySelector('.mk')};n.face=Math.atan2(-x*.0001+(d.id==='mapuche'?1:0),1);npcs.push(n);
    c.g.rotation.y=d.face??faceToStreet(x,z);CIRC.push([x,z,.5]);n.circ=CIRC[CIRC.length-1];}}
function faceToStreet(x,z){if(Math.abs(x)<HB&&Math.abs(z)<HB)return Math.atan2(-x,-z);const sx=Math.round((x-30)/P)*P+30,sz=Math.round((z-30)/P)*P+30;if(Math.abs(x-sx)<Math.abs(z-sz))return x<sx?Math.PI/2:-Math.PI/2;return z<sz?0:Math.PI;}
function removeNPC(id){const k=npcs.findIndex(n=>n.d.id===id);if(k<0)return;const n=npcs[k];n.c.dispose();n.el.remove();const ci=CIRC.indexOf(n.circ);if(ci>=0)CIRC.splice(ci,1);npcs.splice(k,1);}
function spawnWalkers(){walkers.forEach(w=>w.c.dispose());walkers=WALKERS.map((p,i)=>{const c=new Char(Object.assign({h:1.62+rnd()*.2},p[2]||WALK_LOOKS[i%WALK_LOOKS.length]));const t=rnd();const w={c,a:p[0],b:p[1],t,dir:rnd()>.5?1:-1,sp:1.3+rnd()*.4};c.play('Walking_A');return w;});}
function spawnFoe(x,z,lvl,kind,opts={}){const c=new Char(LOOK[opts.jefe?'jefe':opts.elite?.world&&LOOK['mito_'+kind]?'mito_'+kind:kind]);const el=document.createElement('div');el.className='ehp';el.innerHTML=`<span></span><div class="b"><i></i></div>`;$('labels').append(el);
  const mx=Math.round((45+lvl*26)*(opts.jefe?1.6:1)*(opts.elite?3.4:1)*DF().hp);const f={c,x,z,hx:x,hz:z,lvl:lvl+(opts.jefe?1:0),hp:mx,max:mx,state:'idle',t:rnd()*2,face:rnd()*6,el,name:(opts.jefe?'Jefe ':'')+kind,quest:!!opts.quest,camp:opts.camp,stun:0,wind:null,kb:new THREE.Vector3(),ranged:kind==='Hondero',elite:opts.elite||null,slam:4};
  if(f.elite){f.name='★ '+f.elite.name;c.root.scale.multiplyScalar(1.3);el.classList.add('elite');}
  el.querySelector('span').textContent=`${f.name} · Nv. ${f.lvl}`;c.g.position.set(x,H(x,z),z);foes.push(f);return f;}
function campKind(cp,k){return cp.n>=3&&k===cp.n-1?'Hondero':cp.kind||(k%2?'Salteador':'Alborotador');}
function spawnCamps(){for(const cp of CAMPS){if(cp.alive&&cp.alive>0)continue;cp.alive=0;spawnCampOne(cp);}}
function spawnQuestFoes(){const F=FAC[S.fac];F.spawn.forEach((s,i)=>spawnFoe(s[0],s[1],3,i===1?'Hondero':F.foe,{quest:true,jefe:!!s[2]}));}
function clearFoes(){foes.forEach(f=>{f.c.dispose();f.el.remove();});foes=[];CAMPS.forEach(c=>c.alive=0);}

/* ---------- Entrada ---------- */
const keys={};let mouseLocked=false;
const camS={yaw:Math.PI,pitch:.32,dist:7.5};
addEventListener('keydown',e=>{const mv=['up','down','left','right'].some(a=>BIND[a]===e.code);if(e.repeat&&!mv)return;keys[e.code]=true;if(!playing)return;
  if(e.code==='Tab'||e.code==='Space'||/^Arrow/.test(e.code))e.preventDefault();
  if(!$('dlg').classList.contains('hide')){if(['Space','Enter',BIND.talk,BIND.s1].includes(e.code)){e.preventDefault();advDlg();}return;}
  if(!$('info').classList.contains('hide')){if(['Enter','Escape',BIND.talk].includes(e.code)){e.preventDefault();$('iOk').click();}return;}
  if(!$('menuP').classList.contains('hide')){if(['Escape',BIND.menu].includes(e.code))closeMenu();return;}
  if(!$('keysP').classList.contains('hide')){if(e.code==='Escape')closeKeys();return;}
  if(!$('treeP').classList.contains('hide')){if(['Escape',BIND.tree].includes(e.code))closeTree();return;}
  if(!$('ajP').classList.contains('hide')){if(e.code==='Escape')closeAj();return;}
  if(!$('create').classList.contains('hide')){if(e.code==='Escape'&&playing)$('cBack').onclick();return;}
  if(!$('perfP').classList.contains('hide')){if(['Escape','KeyI'].includes(e.code))closePerfil();return;}
  if(!$('shopP').classList.contains('hide')){if(e.code==='Escape')closeShop();return;}
  if(e.code===BIND.map){toggleMap();return;}
  if(!$('map').classList.contains('hide')){if(e.code==='Escape')toggleMap(false);return;}
  if(!$('helpP').classList.contains('hide')){if(e.code==='Escape')$('helpP').classList.add('hide');return;}
  if(paused)return;
  if(e.code==='Escape'||e.code===BIND.menu){openMenu();return;}
  if(e.code===BIND.tree){openTree();return;}
  actDown(e.code);
});
function actDown(code){
  if(code===BIND.jump)jump();
  if(code===BIND.talk)interact();
  if(code===BIND.atk)attack();
  for(const s of ['s1','s2','s3','s4'])if(code===BIND[s])useSlot(s);
  if(isKey('dodge',code))dodge();
  for(let i=0;i<3;i++)if(code===BIND['p'+(i+1)]&&i!==S.active)setActive(i,true);}
addEventListener('keyup',e=>{keys[e.code]=false;});
const cvs=renderer.domElement;
cvs.addEventListener('mousedown',e=>{if(!playing||isTouch)return;if(!mouseLocked){cvs.requestPointerLock?.();return;}const code='Mouse'+e.button;keys[code]=true;if(!paused)actDown(code);});
addEventListener('mouseup',e=>{keys['Mouse'+e.button]=false;});
document.addEventListener('pointerlockchange',()=>{mouseLocked=document.pointerLockElement===cvs;if(!mouseLocked&&playing&&!paused&&!isTouch)openMenu();$('lock').classList.toggle('hide',mouseLocked||!playing||isTouch);});
document.addEventListener('mousemove',e=>{if(!mouseLocked)return;camS.yaw-=e.movementX*.0032;camS.pitch=clamp(camS.pitch+e.movementY*.0028,-.25,1.25);});
addEventListener('wheel',e=>{if(playing)camS.dist=clamp(camS.dist+e.deltaY*.006,3.5,14);},{passive:true});
// táctil
const joy={id:null,x:0,y:0,ox:0,oy:0},look={id:null,x:0,y:0};
const J=$('joy'),K=$('knob');
J.addEventListener('pointerdown',e=>{joy.id=e.pointerId;const r=J.getBoundingClientRect();joy.ox=r.left+r.width/2;joy.oy=r.top+r.height/2;J.setPointerCapture(e.pointerId);moveJoy(e);});
J.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)moveJoy(e);});
const endJoy=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;K.style.transform='';}};J.addEventListener('pointerup',endJoy);J.addEventListener('pointercancel',endJoy);
function moveJoy(e){let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const d=Math.hypot(dx,dy),m=52;if(d>m){dx*=m/d;dy*=m/d;}joy.x=dx/m;joy.y=dy/m;K.style.transform=`translate(${dx}px,${dy}px)`;}
cvs.addEventListener('pointerdown',e=>{if(!isTouch||!playing)return;look.id=e.pointerId;look.x=e.clientX;look.y=e.clientY;look.sx=e.clientX;look.sy=e.clientY;look.t=performance.now();});
addEventListener('pointermove',e=>{if(e.pointerId!==look.id)return;camS.yaw-=(e.clientX-look.x)*.006;camS.pitch=clamp(camS.pitch+(e.clientY-look.y)*.005,-.25,1.25);look.x=e.clientX;look.y=e.clientY;});
addEventListener('pointerup',e=>{if(e.pointerId===look.id){look.id=null;}});
const tapBtn=(id,fn)=>{$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(playing&&!paused)fn();});};
tapBtn('bAtk',()=>{attack();keys.__atk=true;});$('bAtk').addEventListener('pointerup',()=>keys.__atk=false);$('bAtk').addEventListener('pointerleave',()=>keys.__atk=false);
tapBtn('bSkill',skill);tapBtn('bBurst',burstAtk);tapBtn('bJump',jump);tapBtn('bTalk',interact);
tapBtn('bDash',()=>{dodge();keys.__run=true;});$('bDash').addEventListener('pointerup',()=>keys.__run=false);$('bDash').addEventListener('pointerleave',()=>keys.__run=false);

/* ---------- Movimiento ---------- */
function jump(){if(paused)return;if(pl.ground&&activeC().lock<=0.15){pl.vy=8.2;pl.ground=false;activeC().play('Jump_Start',{once:true,lock:.01});}
  else if(!pl.ground&&!pl.glide&&pl.y-H(pl.x,pl.z)>2.2&&pl.stam>5){pl.glide=true;glider.visible=true;}
  else if(pl.glide){pl.glide=false;glider.visible=false;}}
function dodge(){if(!pl.ground||pl.dash>0||pl.stam<18)return;pl.stam-=18;pl.dash=.32;pl.inv=.4;const v=moveVec();if(v.lengthSq()<.01)v.set(Math.sin(pl.face),0,Math.cos(pl.face));pl.dashDir.copy(v.normalize());pl.face=Math.atan2(v.x,v.z);activeC().play('Dodge_Forward',{once:true,speed:1.4});tone(300,.12,'sine',.03,200);}
const _v=new THREE.Vector3();
function moveVec(){let ix=0,iy=0;if(held('up')||keys.ArrowUp)iy+=1;if(held('down')||keys.ArrowDown)iy-=1;if(held('left')||keys.ArrowLeft)ix-=1;if(held('right')||keys.ArrowRight)ix+=1;
  if(joy.id!==null){ix=joy.x;iy=-joy.y;}const fx=-Math.sin(camS.yaw),fz=-Math.cos(camS.yaw);const rx=-fz,rz=fx;
  return _v.set(fx*iy+rx*ix,0,fz*iy+rz*ix);}
function tryMove(dx,dz,r=.42){const hi=pl.y>14;if(hi||!blocked(pl.x+dx,pl.z,r))pl.x+=dx;if(hi||!blocked(pl.x,pl.z+dz,r))pl.z+=dz;}
function pushOut(){if(!blocked(pl.x,pl.z,.42)||pl.y>14)return;for(let r=1;r<40;r+=1)for(let a=0;a<16;a++){const x=pl.x+Math.cos(a/16*6.28)*r,z=pl.z+Math.sin(a/16*6.28)*r;if(!blocked(x,z,.45)){pl.x=x;pl.z=z;return;}}}
function updPlayer(dt){const c=activeC();const v=moveVec();let mag=Math.min(1,v.length());
  const attacking=c.lock>0&&/Attack|Spell|Throw|Tiro|Block|Cheer|Spin/.test(c.curName);
  const run=(held('dodge')||(BIND.dodge==='ShiftLeft'&&keys.ShiftRight)||keys.__run)&&mag>.1&&pl.ground&&pl.stam>0&&pl.dash<=0;
  if(pl.dash>0){pl.dash-=dt;tryMove(pl.dashDir.x*15*dt,pl.dashDir.z*15*dt);if(pl.skillDash)dashHits();}
  else if(mag>.05&&!attacking){const sp=(pl.glide?9:run?8.6:mag>.55?5.6:2.4)*(blk.on?.45:1)*(mythSpeed>0?1.75:1);v.normalize();tryMove(v.x*sp*dt,v.z*sp*dt);const tf=Math.atan2(v.x,v.z);let d=tf-pl.face;d=Math.atan2(Math.sin(d),Math.cos(d));pl.face+=d*Math.min(1,dt*14);}
  if(pl.glide){tryMove(Math.sin(pl.face)*4*dt,Math.cos(pl.face)*4*dt);}
  if(run)pl.stam-=dt*16;else if(pl.glide)pl.stam-=dt*9;else if(pl.dash<=0&&!blk.on)pl.stam=Math.min(100,pl.stam+dt*(pl.ground?24:0)*(1+TS('stam')));
  if(pl.stam<=0&&pl.glide){pl.glide=false;glider.visible=false;}
  pl.vy-=(pl.glide?0:24)*dt;if(pl.glide)pl.vy=Math.max(pl.vy-6*dt,-2.4);pl.y+=pl.vy*dt;
  const g=H(pl.x,pl.z);if(pl.y<=g){if(!pl.ground&&pl.vy<-14)burst(pl.x,g+.2,pl.z,0xd8c8a8,8,2,.5);if(!pl.ground&&c.lock<=0)c.play('Jump_Land',{once:true,speed:1.6,lock:.12});pl.y=g;pl.vy=0;pl.ground=true;if(pl.glide){pl.glide=false;glider.visible=false;}}
  else if(pl.y>g+.25)pl.ground=false;
  pushOut();
  if(pl.inv>0)pl.inv-=dt;pl.comboT-=dt;pl.atkT-=dt;pl.buffDef-=dt;pl.buffAtk-=dt;
  if(c.lock<=0){if(!pl.ground)c.play(pl.glide?'Jump_Idle':'Jump_Idle',{fade:.2});else if(mag>.05&&pl.dash<=0)c.play(run?'Running_A':mag>.55?'Running_A':'Walking_A',{fade:.18,speed:run?1.25:1});else c.play('Idle',{fade:.25});}
  c.g.position.set(pl.x,pl.y,pl.z);c.g.rotation.y=pl.face;
  if(glider.visible){glider.position.set(pl.x,pl.y+2.05,pl.z);glider.rotation.set(-.12,pl.face,0,'YXZ');}
  if(keys.__atk&&c.lock<=.05)attack();
}

/* ---------- Combate ---------- */
function nearestFoe(r){let best=null,bd=r;for(const f of foes){if(f.state==='down')continue;const d=Math.hypot(f.x-pl.x,f.z-pl.z);if(d<bd){bd=d;best=f;}}return best;}
function faceFoe(r=6){const f=nearestFoe(r);if(f)pl.face=Math.atan2(f.x-pl.x,f.z-pl.z);return f;}
function attack(){const c=activeC(),m=activeM();if(!pl.ground||pl.dash>0||c.lock>.12)return;const k=KIT[m.id];
  if(pl.comboT<=0)pl.combo=0;const ci=pl.combo%3;pl.combo++;pl.comboT=1.1;
  const W=m.id==='yo'?wpn():null,sp=W?W.spd:1,st=W&&W.stun||0;
  if(k.range==='ranged'){const f=faceFoe(18);c.play('Spellcast_Shoot',{once:true,speed:1.6*sp});SFX.swing();setTimeout(()=>shoot(f),220/sp);return;}
  if(k.range==='bolt'){const f=faceFoe(22);const th=k.bolas||k.sling;const ms=poseTiro(c,th?'Tiro_Giro':'Tiro_Arco',sp);setTimeout(()=>{tone(900,.06,'triangle',.04,-500);shoot(f,true);},ms);return;}
  const reach=W?W.reach:2.7;faceFoe(reach+3);const an=W&&W.vis==='lance'?['1H_Melee_Attack_Stab','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Stab'][ci]:W&&W.vis==='axe'?['1H_Melee_Attack_Chop','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Chop'][ci]:['1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Chop','1H_Melee_Attack_Stab'][ci];c.play(an,{once:true,speed:1.55*sp});SFX.swing();
  setTimeout(()=>meleeHit(reach,1.15,[1,1.15,1.5][ci],st),200/sp);}
function meleeHit(r,cone,mult,st=0){let hit=false;for(const f of foes){if(f.state==='down')continue;const dx=f.x-pl.x,dz=f.z-pl.z,d=Math.hypot(dx,dz);if(d>r)continue;let a=Math.atan2(dx,dz)-pl.face;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>cone&&d>1.2)continue;damageFoe(f,mult,st&&rnd()<st?1.4:0);hit=true;}if(hit)SFX.hit();return hit;}
function areaHit(x,z,r,mult,stun=0){let n=0;for(const f of foes){if(f.state==='down')continue;if(Math.hypot(f.x-x,f.z-z)<=r){damageFoe(f,mult,stun);n++;}}if(n)SFX.hit();return n;}
const shots=[];
const tipoTiro=K=>K.sling?'honda':K.bolas?'bolas':'arco';
function shoot(target,bolt){const K=KIT[activeM().id];const m=bolt?tiroNuevo(tipoTiro(K)):new THREE.Mesh(orbGeo,new THREE.MeshStandardMaterial({color:0xfff2b0,emissive:0xffc040,emissiveIntensity:3}));m.position.set(pl.x+Math.sin(pl.face)*.6,pl.y+1.3,pl.z+Math.cos(pl.face)*.6);scene.add(m);
  const dir=new THREE.Vector3(Math.sin(pl.face),0,Math.cos(pl.face));shots.push({m,dir,target,t:0,bolt,st:activeM().id==='yo'?wpn().stun||0:0,mult:(bolt?[1,1.1,1.4]:[.9,1,1.3])[(pl.combo-1)%3]});}
function updShots(dt){updCaidas(dt);for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.t+=dt;if(s.target&&s.target.state!=='down'){const tp=new THREE.Vector3(s.target.x,s.target.c.g.position.y+1.1,s.target.z);s.dir.copy(tp.sub(s.m.position).normalize());}
  s.m.position.addScaledVector(s.dir,(s.bolt?34:24)*dt);if(s.bolt){s.m.lookAt(s.m.position.clone().add(s.dir));moverTiro(s.m,dt);}if(!s.bolt&&rnd()<.6)burst(s.m.position.x,s.m.position.y,s.m.position.z,0xffd66a,1,.5,.3,.6);
  let hit=null;for(const f of foes){if(f.state==='down')continue;if(Math.hypot(f.x-s.m.position.x,f.z-s.m.position.z)<1&&Math.abs(s.m.position.y-(f.c.g.position.y+1))<1.4){hit=f;break;}}
  if(hit){damageFoe(hit,s.mult,s.st&&rnd()<s.st?1.6:0);SFX.hit();}
  if(hit||s.t>1.2){scene.remove(s.m);shots.splice(i,1);}}}
function damageFoe(f,mult,stun=0,extra){const m=activeM(),yo=m.id==='yo';const crit=rnd()<.15+(yo?TS('crit'):0);
  if(yo&&blk.contra>0&&!extra){mult*=2;blk.contra=0;popNum(pl.x,pl.y+2.4,pl.z,'¡Contraataque!','c');}
  if(yo&&!extra&&rnd()<TS('luna')){mult*=1.7;popNum(f.x,f.c.g.position.y+2.6,f.z,'Luna','c');}
  let d=Math.round(atkOf(m)*mult*(.9+rnd()*.2)*(crit?1.8:1)*(pl.buffAtk>0?1.25:1));const h0=f.hp;f.hp=Math.max(0,f.hp-d);if(f.world)f.own=(f.own||0)+(h0-f.hp);
  if(yo&&!extra&&rnd()<TS('sol')){m.hp=Math.min(maxHp(m),m.hp+Math.round(d*.5));popNum(pl.x,pl.y+2.2,pl.z,'Sol +'+Math.round(d*.5),'h');}
  if(yo&&!extra&&rnd()<TS('astra'))setTimeout(()=>{if(f.state!=='down'){popNum(f.x,f.c.g.position.y+2.6,f.z,'Astra','c');damageFoe(f,mult*.6,0,1);}},160);
  popNum(f.x,f.c.g.position.y+2.1,f.z,d,crit?'c':'');burst(f.x,f.c.g.position.y+1.1,f.z,crit?0xffd65a:0xfff3c8,crit?9:5,3.5,.4,.8);destello(f.x,f.c.g.position.y+1.2,f.z,crit);
  m.energy=Math.min(100,m.energy+(KIT[m.id].range!=='melee'?7:6)*(yo?1+TS('energy'):1));
  if(stun)f.stun=Math.max(f.stun,f.boss?stun*.3:stun);
  const dx=f.x-pl.x,dz=f.z-pl.z,dl=Math.hypot(dx,dz)||1,kb=f.boss?.4:3;f.kb.set(dx/dl*kb,0,dz/dl*kb);
  if(!f.boss&&(f.state!=='wind'||crit||stun))f.c.play('Hit_A',{once:true,speed:1.4});if(f.state==='wind'&&(crit||stun)){f.state='chase';if(f.wind){scene.remove(f.wind);f.wind=null;}}
  if(f.state==='idle')f.state='chase';
  if(f.boss&&!f.called&&f.hp<f.max*.5){f.called=true;toast(f.name+' pide refuerzos');for(const a of [-1,1])spawnFoe(f.x+a*5,f.z+3,5,FAC[S.fac].bossFoe||FAC[S.fac].foe,{quest:true});}
  if(f.hp<=0)foeDown(f);}
function foeDown(f){f.state='down';f.t=0;f.c.play('Sit_Floor_Down',{once:true});if(f.wind){scene.remove(f.wind);f.wind=null;}
  say3D(f,FOE_BYE[(rnd()*FOE_BYE.length)|0]);burst(f.x,f.c.g.position.y+2,f.z,0xffe28a,12,2,1,1);
  gainXP(f.lvl*16);S.reales+=3+f.lvl*2;
  if(f.camp)f.camp.alive--;
  if(f.world)wbDown(f);
  if(f.spar){gainXP(f.lvl*30);setTimeout(()=>flashBanner('¡Buen entrenamiento!','Ganaste experiencia extra'),600);}
  if(f.elite&&!f.elite.world&&!S.bounties.includes(f.elite.id)){const b=f.elite;S.bounties.push(b.id);setTimeout(()=>{S.reales+=b.r;gainXP(b.lvl*40);flashBanner('¡Encargo cumplido!',`${b.name} se rindió · +${b.r} reales`);SFX.lvl();refreshParty();save();},900);}
  if(f.boss&&S.stage===6){$('bossbar').classList.add('hide');setTimeout(()=>{S.stage=7;flashBanner('¡Victoria!',f.name+' se rindió');SFX.lvl();gainXP(300);S.reales+=150;toast('Vuelve con '+FAC[S.fac].giverName);refreshQuest();save();},1800);}
  if(f.quest&&!f.boss&&S.stage===3&&!foes.some(o=>o.quest&&o.state!=='down')){setTimeout(()=>{S.stage=4;toast('¡Se rindieron todos! Vuelve a hablar con '+FAC[S.fac].giverName);refreshQuest();save();},1500);}}
function say3D(f,txt){const el=document.createElement('div');el.className='dmg';el.style.color='#fff';el.style.font='600 14px system-ui';el.textContent=txt;el.style.animationDuration='2.4s';$('labels').append(el);dmgEls.push({el,x:f.x,y:f.c.g.position.y+2.6,z:f.z,t:0,life:2.4});}
const dmgEls=[];
function popNum(x,y,z,v,cls){const el=document.createElement('div');el.className='dmg '+cls;el.textContent=v;$('labels').append(el);dmgEls.push({el,x:x+(rnd()-.5)*.6,y,z,t:0,life:.9});}
function hurtPlayer(dmg,fromX,fromZ){if(pl.inv>0)return;const m=activeM();dmg=blockDmg(dmg,fromX,fromZ);if(dmg<=0){pl.inv=.2;return;}if(pl.buffDef>0)dmg=Math.round(dmg*.5);if(m.id==='yo')dmg=Math.max(1,Math.round(dmg*(1-Math.min(.7,armorDef()+TS('def')))));m.hp=Math.max(0,m.hp-dmg);popNum(pl.x,pl.y+2,pl.z,dmg,'p');SFX.hurt();if(OPT.vib&&navigator.vibrate)try{navigator.vibrate(60);}catch(e){}
  const c=activeC();if(c.lock<=.2)c.play('Hit_A',{once:true,speed:1.5});pl.inv=.35;
  if(m.hp<=0){toast(nm(m.id)+' quedó fuera de combate');const nx=S.party.findIndex(p=>p.hp>0);if(nx>=0)setActive(nx,true);else allDown();}refreshParty();}
function allDown(){paused=true;fade(()=>{const f=nearestFarol();S.party.forEach(m=>m.hp=Math.round(maxHp(m)*.6));pl.x=f.pos[0]+2;pl.z=f.pos[1]+2;pl.y=H(pl.x,pl.z);setActive(0);paused=false;toast('Tu equipo descansó junto al farol de '+f.name);});}
function nearestFarol(){let b=FAROLES[0],bd=1e9;for(const f of FAROLES){if(!S.faroles.includes(f.id))continue;const d=Math.hypot(f.pos[0]-pl.x,f.pos[1]-pl.z);if(d<bd){bd=d;b=f;}}return b;}
function dashHits(){for(const f of foes){if(f.state==='down'||pl.dashHit.has(f))continue;if(Math.hypot(f.x-pl.x,f.z-pl.z)<2.2){pl.dashHit.add(f);damageFoe(f,2.2,.6);SFX.hit();}}if(pl.dash<=0)pl.skillDash=false;}
function skill(){const m=activeM(),c=activeC(),k=KIT[m.id];if(m.cd>0||c.lock>.15||!pl.ground)return;m.cd=k.skill.cd*(m.id==='yo'?1-TS('cd'):1);SFX.skill();const f=faceFoe(9);
  switch(k.skill.fn){
    case'dash':c.play('1H_Melee_Attack_Stab',{once:true,speed:1.3});pl.dash=.4;pl.inv=.45;pl.skillDash=true;pl.dashHit=new Set();pl.dashDir.set(Math.sin(pl.face),0,Math.cos(pl.face));ring(pl.x,pl.z,0x8ab8ff,3,.4);break;
    case'shield':c.play('Block',{once:true,lock:.6});pl.buffDef=8;ring(pl.x,pl.z,0x8ab8ff,4,.5);setTimeout(()=>areaHit(pl.x,pl.z,3.8,1.6,.8),250);toast('Escudo: recibes la mitad del daño por 8 s');break;
    case'smoke':{c.play('Throw',{once:true,speed:1.3});const tx=f?f.x:pl.x+Math.sin(pl.face)*4,tz=f?f.z:pl.z+Math.cos(pl.face)*4;setTimeout(()=>{for(let i=0;i<4;i++)burst(tx,H(tx,tz)+1,tz,0xcfc8d8,10,3.5,1.4,4);ring(tx,tz,0xd0c0ff,5,.6);areaHit(tx,tz,5,1,3.5);},380);pl.inv=.6;break;}
    case'spinSkill':c.play('2H_Melee_Attack_Spin',{once:true,speed:1.2});ring(pl.x,pl.z,0xffd0a0,3.8,.5);setTimeout(()=>areaHit(pl.x,pl.z,3.8,1.5),250);setTimeout(()=>areaHit(pl.x,pl.z,3.8,1.2),550);break;
    case'volley':{poseTiro(c,k.bolas||k.sling?'Tiro_Giro_Largo':'Tiro_Arco_Alto');const tx=f?f.x:pl.x+Math.sin(pl.face)*8,tz=f?f.z:pl.z+Math.cos(pl.face)*8;ring(tx,tz,0xffe08a,4,.5);lluvia(tipoTiro(k),tx,tz,3.4);for(let i=0;i<3;i++)setTimeout(()=>{burst(tx,H(tx,tz)+.5,tz,0xfff0b0,10,4,.5);areaHit(tx,tz,4,1.1);},300+i*250);break;}
    case'heal':c.play('Spellcast_Raise',{once:true});SFX.heal();const hm=m.id==='yo'?(wpn().heal||1)*(1+TS('heal')):1;for(const p of S.party){if(p.hp>0)p.hp=Math.min(maxHp(p),p.hp+Math.round(maxHp(p)*.3*hm));}popNum(pl.x,pl.y+2.2,pl.z,'+30%','h');burst(pl.x,pl.y+1,pl.z,0x8af08a,18,3,.9);ring(pl.x,pl.z,0x8af08a,5,.7);refreshParty();break;
  }refreshSkills();}
function burstAtk(){const m=activeM(),c=activeC(),k=KIT[m.id];if(m.energy<100||c.lock>.15)return;m.energy=0;SFX.burst();faceFoe(10);
  flashBanner(k.burst.n);
  switch(k.burst.fn){
    case'wave':c.play('1H_Melee_Attack_Slice_Horizontal',{once:true,lock:.9});pl.buffAtk=10;pl.inv=.9;setTimeout(()=>{ring(pl.x,pl.z,0xffd66a,9,.8);ring(pl.x,pl.z,0xfff4c8,6,.6);areaHit(pl.x,pl.z,9,4,1.5);burst(pl.x,pl.y+1,pl.z,0xffd66a,30,7,.8);},350);break;
    case'spin':c.play('2H_Melee_Attack_Spin',{once:true,lock:1.6,speed:1.1});pl.inv=1.4;for(let i=0;i<4;i++)setTimeout(()=>{ring(pl.x,pl.z,0xffb070,4.6,.4);areaHit(pl.x,pl.z,4.6,1.6);},200+i*330);break;
    case'snipe':{const f=faceFoe(30);poseTiro(c,k.bolas||k.sling?'Tiro_Giro_Largo':'Tiro_Arco_Fuerte');pl.inv=.8;setTimeout(()=>{if(f&&f.state!=='down'){const a=new THREE.Vector3(pl.x,pl.y+1.3,pl.z),b=new THREE.Vector3(f.x,f.c.g.position.y+1.1,f.z);for(let i=0;i<=12;i++){const p=a.clone().lerp(b,i/12);burst(p.x,p.y,p.z,0xffe08a,2,.8,.4,.8);}damageFoe(f,7,2);ring(f.x,f.z,0xffe08a,3,.5);SFX.hit();}},650);break;}
    case'field':{c.play('Spellcast_Long',{once:true,lock:1});const flag=makeFlag(S.fac);flag.position.set(pl.x+Math.sin(pl.face)*1.5,H(pl.x,pl.z),pl.z+Math.cos(pl.face)*1.5);scene.add(flag);
      const fr=ring(flag.position.x,flag.position.z,0x8af08a,8,10);pl.fields.push({x:flag.position.x,z:flag.position.z,t:10,flag,tick:0});SFX.heal();break;}
  }refreshSkills();}
function makeFlag(fac){const g=new THREE.Group();
  if(fac==='mapuche'){const st=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,3,6),M.wood);st.position.y=1.5;g.add(st);const lm=new THREE.MeshStandardMaterial({color:0x6faa48,roughness:.8,emissive:0x1a3a10});
    const cl=new THREE.Group();for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.ConeGeometry(.35,1.4,6),lm);b.position.set(Math.cos(i*1.3)*.3,2.4+i*.18,Math.sin(i*1.3)*.3);b.rotation.z=Math.cos(i)*.4;cl.add(b);}g.add(cl);g.userData.cloth=cl;return g;}
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,3.2,6),M.wood);pole.position.y=1.6;g.add(pole);
  const c=document.createElement('canvas');c.width=96;c.height=64;const x=c.getContext('2d');
  if(fac==='patriotas'){x.fillStyle='#1f4fb5';x.fillRect(0,0,96,22);x.fillStyle='#fff';x.fillRect(0,21,96,22);x.fillStyle='#f2c62a';x.fillRect(0,42,96,22);}
  else{x.fillStyle='#fff';x.fillRect(0,0,96,64);x.strokeStyle='#c8262f';x.lineWidth=8;x.beginPath();x.moveTo(8,8);x.lineTo(88,56);x.moveTo(88,8);x.lineTo(8,56);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const cl=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}));cl.position.set(.76,2.6,0);g.add(cl);g.userData.cloth=cl;return g;}
function updFields(dt){for(let i=pl.fields.length-1;i>=0;i--){const f=pl.fields[i];f.t-=dt;f.tick-=dt;f.flag.userData.cloth.rotation.y=Math.sin(T*3)*.25;
  if(f.tick<=0){f.tick=1;if(Math.hypot(pl.x-f.x,pl.z-f.z)<8){const m=activeM();m.hp=Math.min(maxHp(m),m.hp+Math.round(maxHp(m)*.06));burst(pl.x,pl.y+1,pl.z,0x8af08a,4,1.5,.6);refreshParty();}areaHit(f.x,f.z,8,.5);}
  if(f.t<=0){scene.remove(f.flag);pl.fields.splice(i,1);}}}
function gainXP(n){for(const m of S.party){m.xp+=n;while(m.xp>=xpNeed(m.lvl)){m.xp-=xpNeed(m.lvl);m.lvl++;const mh=maxHp(m);m.hp=mh;if(m===activeM()){SFX.lvl();burst(pl.x,pl.y+1,pl.z,0xffe08a,24,4,1);}toast(`${nm(m.id)} sube a nivel ${m.lvl}`);if(m.id==='yo')setTimeout(()=>toast(`Tienes ${treePts()} punto${treePts()===1?'':'s'} de habilidad: abre el árbol (${keyName(BIND.tree)} o Menú)`),900);}}refreshParty();}

/* ---------- Enemigos ---------- */
function updFoes(dt){const cam=camera.position;for(let i=foes.length-1;i>=0;i--){const f=foes[i];const c=f.c;const dpl=Math.hypot(f.x-pl.x,f.z-pl.z);
  const dc=Math.hypot(f.x-cam.x,f.z-cam.z),near=dc<(LOW?100:140);c.g.visible=near;c.lod(dc);if(near)c.update(dt);
  if(f.state==='down'){f.t+=dt;if(f.t>.9&&c.curName!=='Sit_Floor_Idle'&&c.lock<=0)c.play('Sit_Floor_Idle');if(f.t>5){c.g.position.y-=dt*1.5;}if(f.t>6.5){c.dispose();f.el.remove();foes.splice(i,1);}continue;}
  if(f.kb.lengthSq()>.01){const nx=f.x+f.kb.x*dt,nz=f.z+f.kb.z*dt;if(!blocked(nx,nz,.4)){f.x=nx;f.z=nz;}f.kb.multiplyScalar(Math.max(0,1-dt*8));}
  if(f.stun>0){f.stun-=dt;f.el.classList.add('stun');if(c.lock<=0)c.play('Idle');if(f.wind){scene.remove(f.wind);f.wind=null;f.state='chase';}c.g.position.set(f.x,H(f.x,f.z),f.z);continue;}else f.el.classList.remove('stun');
  if(paused){c.g.position.set(f.x,H(f.x,f.z),f.z);continue;}
  f.t-=dt;if(f.boss||f.elite)f.slam-=dt;const D=DF();if(isBoss(f)){f.sp=(f.sp??3)-dt;if(bossStates(f,dt,dpl)){c.g.position.set(f.x,H(f.x,f.z),f.z);let d=f.face-c.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));c.g.rotation.y+=d*Math.min(1,dt*10);continue;}}
  if(f.state==='idle'){if(dpl<13&&playing)f.state='chase';else{if(f.t<0){f.t=2+rnd()*3;f.tgt=[f.hx+(rnd()-.5)*8,f.hz+(rnd()-.5)*8];}if(f.tgt){const dx=f.tgt[0]-f.x,dz=f.tgt[1]-f.z,d=Math.hypot(dx,dz);if(d>.5){stepFoe(f,dx/d,dz/d,1.4*dt);if(c.lock<=0)c.play('Walking_A');}else if(c.lock<=0)c.play('Idle');}}}
  else if(f.state==='chase'){if(dpl>26&&!f.quest||Math.hypot(f.x-f.hx,f.z-f.hz)>40){f.state='idle';f.tgt=[f.hx,f.hz];}
    else if(isBoss(f)&&f.sp<=0&&dpl<16&&dpl>.5)bossSpecial(f,dpl);
    else if((f.boss||f.elite)&&f.slam<=0&&dpl<10){f.state='slam';f.t=1.3*Math.max(.75,D.wind/.66);f.slam=(f.boss&&f.hp<f.max*.5?4:f.elite?6:7)*D.cd;f.wind=ring(f.x,f.z,0xff3a2a,6,1.3);c.play('Spellcast_Raise',{once:true});}
    else if(f.ranged&&dpl<6){stepFoe(f,-(pl.x-f.x)/dpl,-(pl.z-f.z)/dpl,3*D.sp*dt);if(c.lock<=0)c.play('Running_A');}
    else if(f.ranged&&dpl<19&&f.t<=0){f.state='aim';f.t=.65*D.wind/.66;f.face=Math.atan2(pl.x-f.x,pl.z-f.z);c.play('Throw',{once:true,speed:1.1});}
    else if(f.ranged&&dpl<19){f.face=Math.atan2(pl.x-f.x,pl.z-f.z);if(c.lock<=0)c.play('Idle');}
    else if(dpl>(f.boss?2.8:f.elite?2.4:1.9)){stepFoe(f,(pl.x-f.x)/dpl,(pl.z-f.z)/dpl,(f.boss?3.9:3.4)*D.sp*(isBoss(f)&&f.hp<f.max*.4?1.3:1)*dt);if(c.lock<=0)c.play('Running_A');}
    else if(f.t<=0){f.state='wind';f.t=1.1*D.wind;f.face=Math.atan2(pl.x-f.x,pl.z-f.z);f.wind=ring(f.x,f.z,0xff5a4a,2.3,.75);if(c.lock<=0)c.play('Idle');}
    else if(c.lock<=0)c.play('Idle');}
  else if(f.state==='slam'){if(f.t<=0){f.wind=null;c.play('2H_Melee_Attack_Spin',{once:true,speed:1.3});ring(f.x,f.z,0xffb060,6.5,.5);burst(f.x,H(f.x,f.z)+.3,f.z,0xd8c8a8,24,6,.7,1.5);tone(90,.4,'sawtooth',.07,-40);if(Math.hypot(f.x-pl.x,f.z-pl.z)<6)hurtPlayer(Math.round((10+f.lvl*5)*D.dmg*(isBoss(f)?BK().dmg:1)*(.9+rnd()*.2)),f.x,f.z);f.state='chase';f.t=1.2*D.cd;}}
  else if(f.state==='aim'){f.face=Math.atan2(pl.x-f.x,pl.z-f.z);if(f.t<=0){foeThrow(f,Math.round((5+f.lvl*3.2)*D.dmg*(.9+rnd()*.2)));f.state='chase';f.t=(1.5+rnd()*1.1)*D.cd;}}
  else if(f.state==='wind'){if(f.t<=.35&&!f.swung){f.swung=true;c.play('1H_Melee_Attack_Chop',{once:true,speed:1.3});}
    if(f.t<=0){f.swung=false;if(Math.hypot(f.x-pl.x,f.z-pl.z)<(f.boss?3.6:2.5)){let a=Math.atan2(pl.x-f.x,pl.z-f.z)-f.face;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<1.3)hurtPlayer(Math.round((7+f.lvl*4)*(f.boss?1.3:f.elite?1.25:1)*(isBoss(f)?BK().dmg:1)*D.dmg*(.9+rnd()*.2)),f.x,f.z);}
      f.wind=null;f.state='chase';f.t=(1.1+rnd()*.9)*D.cd;}}
  c.g.position.set(f.x,H(f.x,f.z),f.z);let d=f.face-c.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));c.g.rotation.y+=d*Math.min(1,dt*10);}
  for(const cp of CAMPS){if(cp.alive<=0){cp.respawn=(cp.respawn||0)+dt;if(cp.respawn>90&&Math.hypot(cp.x-pl.x,cp.z-pl.z)>80){cp.respawn=0;cp.alive=0;spawnCampOne(cp);}}}}
const fshots=[],fsGeo=new THREE.DodecahedronGeometry(.16,0),fsMat=new THREE.MeshStandardMaterial({color:0x7a7468,emissive:0x2a1a10});
function foeThrow(f,dmg){const m=new THREE.Mesh(fsGeo,fsMat);const y0=f.c.g.position.y+1.5;m.position.set(f.x,y0,f.z);scene.add(m);
  const dx=pl.x-f.x,dz=pl.z-f.z,d=Math.hypot(dx,dz),T=Math.max(.25,d/16),dy=pl.y+1-y0;
  fshots.push({m,v:new THREE.Vector3(dx/T,(dy+4.5*T*T)/T,dz/T),t:0,dmg,fx:f.x,fz:f.z});tone(420,.08,'triangle',.03,-200);}
function updFoeShots(dt){for(let i=fshots.length-1;i>=0;i--){const s=fshots[i];s.t+=dt;if(!paused){s.v.y-=9*dt;s.m.position.addScaledVector(s.v,dt);s.m.rotation.x+=dt*8;}
  const p=s.m.position;let done=s.t>2.5||p.y<H(p.x,p.z);
  if(!done&&Math.hypot(p.x-pl.x,p.z-pl.z)<.9&&p.y>pl.y-.2&&p.y<pl.y+2.2){hurtPlayer(s.dmg,s.fx,s.fz);done=true;}
  if(done){burst(p.x,p.y,p.z,0xc8b8a0,5,2,.4,.7);scene.remove(s.m);fshots.splice(i,1);}}}
function spawnCampOne(cp){cp.alive=cp.n;for(let k=0;k<cp.n;k++){const a=k/cp.n*6.28;spawnFoe(cp.x+Math.cos(a)*4,cp.z+Math.sin(a)*4,cp.lvl,campKind(cp,k),{camp:cp});}}
function spawnBounties(){for(const b of BOUNTIES){if(S.bounties.includes(b.id)||foes.some(f=>f.elite===b))continue;spawnFoe(b.pos[0],b.pos[1],b.lvl,b.kind,{elite:b});}}
function stepFoe(f,dx,dz,s){f.face=Math.atan2(dx,dz);const nx=f.x+dx*s,nz=f.z+dz*s;if(!blocked(nx,f.z,.4))f.x=nx;if(!blocked(f.x,nz,.4))f.z=nz;
  for(const o of foes){if(o===f||o.state==='down')continue;const ox=f.x-o.x,oz=f.z-o.z,d=Math.hypot(ox,oz);if(d<1.1&&d>0){f.x+=ox/d*(1.1-d)*.5;f.z+=oz/d*(1.1-d)*.5;}}}

/* ---------- Interacción y misiones ---------- */
function interactTarget(){let best=null,bd=3.2;
  for(const n of npcs){const d=Math.hypot(n.x-pl.x,n.z-pl.z);if(d<bd){bd=d;best={kind:'npc',o:n,label:'Hablar con '+n.d.name};}}
  for(const c of chestObjs){if(c.open)continue;const d=Math.hypot(c.x-pl.x,c.z-pl.z);if(d<2.6&&d<bd){bd=d;best={kind:'chest',o:c,label:'Abrir cofre'};}}
  for(const f of farolObjs){const d=Math.hypot(f.x-pl.x,f.z-pl.z);if(d<3&&d<bd){bd=d;best={kind:'farol',o:f,label:S.faroles.includes(f.f.id)?(f.f.sur?'Descansar junto al fogón':'Descansar junto al farol'):(f.f.sur?'Encender fogón':'Encender farol')};}}
  return best;}
function interact(){if(paused)return;const t=interactTarget();if(!t)return;
  if(t.kind==='npc')talk(t.o);
  else if(t.kind==='chest'){const c=t.o;c.open=true;S.chests.push(c.i);SFX.chest();const r=25+((rnd()*35)|0);S.reales+=r;gainXP(40);burst(c.x,H(c.x,c.z)+1,c.z,0xffd66a,26,4,1.1);toast(`Cofre: +${r} reales y experiencia`);openLid(c);save();}
  else if(t.kind==='farol'){const f=t.o;if(!S.faroles.includes(f.f.id)){S.faroles.push(f.f.id);setFarol(f);burst(f.x,H(f.x,f.z)+3.6,f.z,0x8ad0ff,30,4,1.2);SFX.chest();toast((f.f.sur?'Fogón encendido: ':'Farol encendido: ')+f.f.name+'. Ya puedes viajar aquí desde el mapa.');}
    S.party.forEach(m=>m.hp=maxHp(m));refreshParty();SFX.heal();S.pos=[pl.x,pl.z+1.5,pl.face];save(true);toast('Partida guardada. Tu equipo recuperó toda la vida');}}
function openLid(c){let t=0;const iv=setInterval(()=>{t+=.05;c.lid.rotation.x=-1.9*Math.min(1,t);if(t>=1)clearInterval(iv);},16);}
function talk(n){const d=n.d,F=FAC[S.fac];const c=n.c;c.g.rotation.y=Math.atan2(pl.x-n.x,pl.z-n.z);c.play('Interact',{once:true});
  if(d.id===F.giver){
    if(S.stage===0)return openDlg(d,F.lines[0],()=>{S.stage=1;refreshQuest();save();});
    if(S.stage===1)return openDlg(d,['Todavía faltan entregas. Revisa tu misión, arriba a la izquierda.']);
    if(S.stage===2)return openDlg(d,F.lines[2],()=>{if(!S.party.some(m=>m.id===F.ally)){addMember(F.ally);}S.stage=3;spawnQuestFoes();refreshQuest();save();});
    if(S.stage===3)return openDlg(d,['¡Rápido, que nos están esperando!']);
    if(S.stage===4)return openDlg(d,F.lines[4].concat(F.next),()=>{S.stage=5;S.reales+=100;gainXP(150);refreshQuest();save();showTruth();});
    if(S.stage===5||S.stage===6)return openDlg(d,[F.obj[S.stage]+'. ¡Ánimo!']);
    if(S.stage===7)return openDlg(d,F.lines[7],()=>{S.stage=8;refreshQuest();save();showTruth(true);});
    return openDlg(d,['Gracias otra vez, {n}. Recorre la ciudad: hay fichas de historia, cofres y faroles por encender.']);}
  if(d.champ){if(S.stage===5)return openDlg(d,[d.say],()=>{addMember(d.id,n);S.stage=6;spawnBoss();refreshQuest();save();});return openDlg(d,[d.wait]);}
  if(F.helpers.includes(d.id)&&S.stage===1&&!S.deliv.includes(d.id)){return openDlg(d,[d.say],()=>{S.deliv.push(d.id);toast(F.token+` (${S.deliv.length}/3)`);
    if(d.join){addMember(d.id,n);}if(S.deliv.length>=3){S.stage=2;}refreshQuest();save();});}
  const sd=SIDE[S.fac];if(d.id===sd.giver){
    if(S.side===0)return openDlg(d,sd.offer,()=>{S.side=1;makeItems();refreshQuest();save();});
    if(S.side===1&&S.sc.length>=5)return openDlg(d,[sd.done],()=>{S.side=2;S.reales+=50;gainXP(80);refreshQuest();save();});
    if(S.side===1)return openDlg(d,[sd.wait+` (${S.sc.length}/5)`]);}
  if(d.vimp){const V=S.vp=S.vp||{imp:0,cajas:[]};V.cajas=V.cajas||[];
    if(!V.imp)return openDlg(d,d.offer,()=>{V.imp=1;makeVCajas();refreshQuest();save();});
    if(V.imp===1&&V.cajas.length>=5)return openDlg(d,d.done,()=>{V.imp=2;S.reales+=80;gainXP(120);refreshQuest();save();
      info('Lo que pasó de verdad','La primera imprenta de Chile','<p>La imprenta llegó a Valparaíso en noviembre de 1811, en la fragata Galloway, desde Estados Unidos. Con ella vinieron tres tipógrafos, entre ellos Samuel Burr Johnston.</p><p>El 13 de febrero de 1812 salió en Santiago el primer número de la <b>Aurora de Chile</b>, el primer periódico del país. Lo escribía fray Camilo Henríquez.</p><p>Antes, en Chile casi todo lo impreso llegaba de afuera. Con la imprenta, las ideas y las noticias empezaron a circular mucho más rápido.</p>');});
    if(V.imp===1)return openDlg(d,[d.wait+` (${V.cajas.length}/5)`]);
    return openDlg(d,[d.after]);}
  if(d.travel){return openDlg(d,[d.say],()=>travelTo(d.travel,zoneOf(n.x,n.z)));}
  if(d.shop){return openDlg(d,[d.say],()=>openShop(d));}
  if(d.train){return openDlg(d,[d.say],()=>openTrainer(d));}
  if(d.board){return openDlg(d,[d.say],()=>openBounties(d));}
  if(d.heal){return openDlg(d,[d.say],()=>{S.party.forEach(m=>m.hp=maxHp(m));SFX.heal();burst(pl.x,pl.y+1,pl.z,0x8af08a,16,3,.8);refreshParty();});}
  openDlg(d,[d.say||'Buenos días.']);}
function travelTo(dest,desde){paused=true;fade(()=>{const p=dest==='sur'?[36,SZ-290,0]:dest==='valpo'?[VX+244,12,-Math.PI/2]:desde==='valpo'?[-148,229,Math.PI]:[-100,229,Math.PI];pl.x=p[0];pl.z=p[1];pl.face=p[2];pl.y=H(pl.x,pl.z);pl.vy=0;camS.yaw=pl.face+Math.PI;camTgt.set(pl.x,pl.y+1.4,pl.z);paused=false;flashBanner(dest==='sur'?'Río Biobío':dest==='valpo'?'Valparaíso':'Santiago',dest==='sur'?'La frontera del Wallmapu':dest==='valpo'?'El puerto del reino':'Vuelves a La Cañada');if(dest==='valpo')makeVCajas();});}
function addMember(id,npc){if(S.party.some(m=>m.id===id))return;const lvl=Math.max(2,...S.party.map(m=>m.lvl));S.party.push(newMember(id,lvl));ensurePartyChars();
  if(npc)removeNPC(id);else removeNPC(id);burst(pl.x,pl.y+1,pl.z,0xffe08a,20,3,.9);SFX.lvl();
  toast(`${nm(id)} se une a tu equipo. Cámbialo con la tecla ${S.party.length} o tocando su retrato`);refreshParty();}
function questTarget(){const F=FAC[S.fac];const g=NPCS.find(n=>n.id===F.giver);
  if(S.stage===0||S.stage===2||S.stage===4)return{x:g.pos[0],z:g.pos[1],name:g.name};
  if(S.stage===1){let best=null,bd=1e9;for(const id of F.helpers){if(S.deliv.includes(id))continue;const n=NPCS.find(q=>q.id===id);const d=Math.hypot(n.pos[0]-pl.x,n.pos[1]-pl.z);if(d<bd){bd=d;best={x:n.pos[0],z:n.pos[1],name:n.name};}}return best;}
  if(S.stage===3)return{x:F.fight[0],z:F.fight[1],name:F.foe+'es'};
  if(S.stage===5){const c=NPCS.find(n=>n.id===F.champ);return{x:c.pos[0],z:c.pos[1],name:c.name};}
  if(S.stage===6)return{x:F.boss.pos[0],z:F.boss.pos[1],name:F.boss.name};
  if(S.stage===7)return{x:g.pos[0],z:g.pos[1],name:g.name};return null;}
function spawnBoss(){const F=FAC[S.fac];if(foes.some(f=>f.boss))return;const b=spawnFoe(F.boss.pos[0],F.boss.pos[1],7,F.foe,{quest:true});b.c.dispose();b.c=new Char(LOOK['boss_'+S.fac]);b.c.g.position.set(b.x,0,b.z);b.boss=true;b.slam=3;b.max=b.hp=Math.round(950*DF().hp);b.name=F.boss.name;bossScale(b,7);b.el.querySelector('span').textContent=b.name+' · Nv. '+b.lvl;b.el.style.display='none';b.el.classList.add('bossel');
  for(const a of [-1,1])spawnFoe(b.x+a*5,b.z+2,5,F.bossFoe||F.foe,{quest:true});b.intro=F.boss.intro;}

/* ---------- Diálogo y paneles ---------- */
let dlgQ=[],dlgDone=null;
function openDlg(d,lines,done){paused=true;dlgQ=lines.map(l=>l.replace(/\{n\}/g,S.name||'amigo'));dlgDone=done||null;$('dWho').textContent=d.name;$('dRole').textContent=d.role||'';$('dTxt').textContent=dlgQ.shift();$('dlg').classList.remove('hide');tone(600,.05,'triangle',.03);}
function advDlg(){if(dlgQ.length){$('dTxt').textContent=dlgQ.shift();tone(600,.05,'triangle',.03);return;}$('dlg').classList.add('hide');paused=false;const f=dlgDone;dlgDone=null;if(f)f();}
$('dlg').addEventListener('pointerdown',e=>{e.stopPropagation();advDlg();});
function info(t,sub,html,cb){paused=true;$('iT').textContent=t;$('iS').textContent=sub||'';$('iB').innerHTML=html;$('iOk').textContent='Seguir';$('info').classList.remove('hide');$('iOk').onclick=()=>{$('info').classList.add('hide');paused=false;cb&&cb();};}
function showTruth(two){const F=FAC[S.fac];info('Lo que pasó de verdad',(two?'El motín de Figueroa, 1811':F.quest)+' · '+F.name,(two?F.truth2:F.truth).map(t=>`<p>${esc(t)}</p>`).join('')+`<p style="opacity:.8">Sigue explorando: quedan fichas de historia, cofres, faroles y salteadores por las afueras.</p>`);}
function toast(t){const el=document.createElement('div');el.className='toast';el.textContent=t;$('toasts').append(el);setTimeout(()=>el.remove(),3300);while($('toasts').children.length>3)$('toasts').firstChild.remove();}
let bannerT=0;function flashBanner(a,b=''){$('bn1').textContent=a;$('bn2').textContent=b;$('banner').classList.add('show');bannerT=2.6;}
function fade(mid){const f=$('fade');f.style.opacity=1;setTimeout(()=>{mid();setTimeout(()=>f.style.opacity=0,150);},420);}
