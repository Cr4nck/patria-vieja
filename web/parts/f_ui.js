
/* ---------- HUD ---------- */
let PORT={};
function refreshParty(){const el=$('party');el.innerHTML=S.party.map((m,i)=>{const k=KIT[m.id];const p=m.hp/maxHp(m)*100;
  return `<div class="pm${i===S.active?' on':''}${m.hp<=0?' ko':''}" data-i="${i}"><div class="info"><div class="nm">${esc(nm(m.id))}</div><div class="hpb"><i style="width:${p}%"></i></div></div><img src="${PORT[m.id]||''}" alt=""><span class="k">${i+1}</span></div>`;}).join('');
  el.querySelectorAll('.pm').forEach(d=>d.onpointerdown=e=>{e.stopPropagation();const i=+d.dataset.i;if(i!==S.active&&!paused)setActive(i,true);});
  const m=activeM();if(!m)return;const mh=maxHp(m);$('hpi').style.width=(m.hp/mh*100)+'%';$('hpt').textContent=`${m.hp} / ${mh}`;
  $('lv').innerHTML=`${esc(nm(m.id))} · <b>Nv. ${m.lvl}</b>`;$('xpi').style.width=(m.xp/xpNeed(m.lvl)*100)+'%';$('reales').textContent=S.reales;}
function refreshSkills(){const m=activeM();if(!m)return;const k=KIT[m.id];$('sNm').textContent=k.skill.n;$('qNm').textContent=k.burst.n;}
function refreshQuest(){const F=FAC[S.fac];$('qt').textContent=F.quest;let o=F.obj[S.stage];if(S.stage===1)o+=` (${S.deliv.length}/3)`;const tq=ZONE==='talca'&&talcaObj();if(tq){$('qt').textContent='La señal del Maule';o=tq;}else if(paOn()){$('qt').textContent='El parlamento de Arauco';o=paObj();}$('qo').textContent=o;
  const sd=SIDE[S.fac];const V=S.vp||{};$('qs').textContent=tq?'':V.imp===1?`La imprenta del Galloway: ${(V.cajas||[]).length}/5 cajas`:S.side===1?`${sd.title}: ${S.sc.length}/5 ${sd.item}`:S.side===2?'':'';$('nf').textContent=`${S.fichas.length}/${FICHAS.length}`;
  for(const n of npcs){const d=n.d;let mk='',q=false;if(d.id===F.giver&&[0,2,4,7].includes(S.stage))mk='!';else if(paMarca(d.id))mk='!';else if(d.champ&&S.stage===5)mk='!';else if(F.helpers.includes(d.id)&&S.stage===1&&!S.deliv.includes(d.id))mk='!';
    else if(d.id===sd.giver&&(S.side===0||(S.side===1&&S.sc.length>=5))){mk='!';q=true;}
    else if(d.vimp&&(!V.imp||(V.imp===1&&(V.cajas||[]).length>=5))){mk='!';q=true;}else if(d.tal&&talcaMarca(d)){mk='!';q=true;}n.mk.textContent=mk;n.mk.classList.toggle('q',q);n.hasMk=!!mk;}
  refreshParty();}
const _p=new THREE.Vector3();
function project(x,y,z){_p.set(x,y,z).project(camera);if(_p.z>1)return null;return[(_p.x*.5+.5)*innerWidth,(-_p.y*.5+.5)*innerHeight];}
function updLabels(dt){/* solo se escribe en el DOM cuando algo cambia */for(const n of npcs){const d=Math.hypot(n.x-pl.x,n.z-pl.z);const show=d<(n.hasMk?90:24);let s=show&&project(n.x,n.c.g.position.y+2.25*(n.d.look.h||1.75)/1.75,n.z);
    if(s){if(n.el._d!==1){n.el._d=1;n.el.style.display='';}n.el.style.transform=`translate(${s[0]|0}px,${s[1]|0}px) translate(-50%,-100%)`;n.el.style.opacity=d<24?1:.85;n.el.style.fontSize=d<24?'':'0px';}else {if(n.el._d!==0){n.el._d=0;n.el.style.display='none';}}}
  for(const f of foes){const d=Math.hypot(f.x-pl.x,f.z-pl.z);if(f.boss){const on=d<30&&f.state!=='down';$('bossbar').classList.toggle('hide',!on);if(on){$('bbn').textContent=f.name;$('bbi').style.width=(f.hp/f.max*100)+'%';if(!f.met){f.met=true;f.intro.forEach((t,i)=>setTimeout(()=>say3D(f,t),i*2200));flashBanner(f.name,'Jefe final');}}continue;}const s=d<40&&f.state!=='down'&&project(f.x,f.c.g.position.y+(f.name.startsWith('Jefe')?2.6:2.3),f.z);
    if(s){if(f.el._d!==1){f.el._d=1;f.el.style.display='';}f.el.style.transform=`translate(${s[0]|0}px,${s[1]|0}px) translate(-50%,-100%)`;f.el.querySelector('i').style.width=(f.hp/f.max*100)+'%';}else {if(f.el._d!==0){f.el._d=0;f.el.style.display='none';}}}
  for(let i=dmgEls.length-1;i>=0;i--){const e=dmgEls[i];e.t+=dt;const s=project(e.x,e.y,e.z);if(s){e.el.style.left=s[0]+'px';e.el.style.top=s[1]+'px';}if(e.t>e.life){e.el.remove();dmgEls.splice(i,1);}}}
let promptKey='';
function updPrompt(){const t=paused?null:interactTarget();const k=t?t.label:'';if(k!==promptKey){promptKey=k;$('prompt').innerHTML=t?`<div class="pr"><kbd>F</kbd>${esc(t.label)}</div>`:'';const pr=$('prompt').firstChild;if(pr)pr.onpointerdown=e=>{e.stopPropagation();interact();};}
  $('bTalk').style.display=isTouch&&t?'flex':'none';}
const stc=$('stam').getContext('2d');let stamShow=0;
function updStam(dt){const show=pl.stam<99.5;stamShow=show?1:Math.max(0,stamShow-dt);$('stam').style.opacity=stamShow;if(!stamShow)return;const s=project(pl.x,pl.y+1.2,pl.z);if(!s)return;
  const el=$('stam');el.style.left=(s[0]+60)+'px';el.style.top=s[1]+'px';stc.clearRect(0,0,92,92);stc.lineWidth=9;stc.strokeStyle='#00000066';stc.beginPath();stc.arc(46,46,36,0,6.283);stc.stroke();
  stc.strokeStyle=pl.stam<25?'#ff7a5a':'#f6d98a';stc.beginPath();stc.arc(46,46,36,-Math.PI/2,-Math.PI/2+6.283*pl.stam/100);stc.stroke();}
function updSkillBtns(){const m=activeM();if(!m)return;const sc=$('sCd');if(m.cd>0){sc.classList.remove('hide');sc.textContent=m.cd.toFixed(m.cd<1?1:0);}else sc.classList.add('hide');
  const qb=$('bBurst'),qc=$('qCd');qb.classList.toggle('ready',m.energy>=100);if(m.energy<100){qc.classList.remove('hide');qc.textContent=Math.floor(m.energy)+'%';qc.style.background=`linear-gradient(0deg,#f6d98a55 ${m.energy}%,#000a ${m.energy}%)`;}else qc.classList.add('hide');
  $('bSkill').classList.toggle('ready',m.cd<=0);}

/* ---------- Mapas ---------- */
let MB={x0:-340,z0:-390,x1:370,z1:340,s:1.6};
let mapBase=document.createElement('canvas');
const MB0=MB,mapBase0=mapBase,MBS={x0:-330,z0:SZ-390,x1:330,z1:SZ+310,s:1.6},mapBaseSur=document.createElement('canvas');
const MBV={x0:VX-320,z0:-240,x1:VX+320,z1:270,s:1.6},mapBaseValpo=document.createElement('canvas');
const MBT={x0:-250,z0:TZ-290,x1:310,z1:TZ+200,s:1.8},mapBaseTalca=document.createElement('canvas');
const fzone=f=>zoneOf(f.pos[0],f.pos[1]);
const ZTIT={stgo:'Santiago, 1810',sur:'Wallmapu, 1810',valpo:'Valparaíso, 1810',talca:'Talca y el río Maule, 1813'};
let ZONE='stgo';
function setZone(z){if(z===ZONE)return;ZONE=z;showZone(z);for(const m of CORDILLERA)m.position.z=z==='talca'?TZ:0;MB={sur:MBS,valpo:MBV,talca:MBT}[z]||MB0;mapBase={sur:mapBaseSur,valpo:mapBaseValpo,talca:mapBaseTalca}[z]||mapBase0;
  const t=document.querySelector('#map .mh b');if(t)t.textContent=ZTIT[z];$('mapHint').textContent=z==='sur'?'Toca un fogón encendido para viajar':'Toca un farol encendido para viajar';if(playing)refreshQuest();}
function paintMapValpo(){const B=MBV,W=(B.x1-B.x0)*B.s,Hh=(B.z1-B.z0)*B.s;mapBaseValpo.width=W;mapBaseValpo.height=Hh;const g=mapBaseValpo.getContext('2d');
  const k=VTX/VG;g.fillStyle='#2a6aa8';g.fillRect(0,0,W,Hh);
  g.drawImage(valpoCanvas,(B.x0-(VGC.x-VG/2))*k,(B.z0-(VGC.z-VG/2))*k,(B.x1-B.x0)*k,(B.z1-B.z0)*k,0,0,W,Hh);
  // el mar en azul y las casas como puntos de colores
  g.fillStyle='#3a86c8';g.beginPath();g.moveTo(0,0);for(let lx=-320;lx<=320;lx+=8)g.lineTo((lx+320)*B.s,(shoreZ(lx)-2-B.z0)*B.s);g.lineTo(W,0);g.closePath();g.fill();
  g.fillStyle='#8a6a4a';g.fillRect((MUELLE.x-MUELLE.w/2-B.x0)*B.s,(MUELLE.z0-B.z0)*B.s,MUELLE.w*B.s,(shoreZ(MUELLE.x-VX)-MUELLE.z0)*B.s);
  for(const h of VHOUSES){g.fillStyle='#'+h.c.toString(16).padStart(6,'0');g.fillRect((h.x-h.w/2-B.x0)*B.s,(h.z-h.d/2-B.z0)*B.s,h.w*B.s,h.d*B.s);}
  for(const s of SHIPS){g.fillStyle='#6a3a22';g.fillRect((s.g.position.x-2-B.x0)*B.s,(s.g.position.z-8-B.z0)*B.s,4*B.s,16*B.s);}}
paintMapValpo();
function paintMapTalca(){const B=MBT,W=(B.x1-B.x0)*B.s,Hh=(B.z1-B.z0)*B.s;mapBaseTalca.width=W;mapBaseTalca.height=Hh;const g=mapBaseTalca.getContext('2d'),X=x=>(x-B.x0)*B.s,Z=z=>(z-B.z0)*B.s,k=TTX/TG;
  g.drawImage(talcaCanvas,(B.x0-(TGC.x-TG/2))*k,(B.z0-(TGC.z-TG/2))*k,(B.x1-B.x0)*k,(B.z1-B.z0)*k,0,0,W,Hh);g.strokeStyle='#5f9aa8';g.lineJoin='round';
  g.lineWidth=58*B.s;g.beginPath();for(let x=B.x0-40;x<=B.x1+40;x+=10)g.lineTo(X(x),Z(mauleZ(x)));g.stroke();g.lineWidth=18*B.s;g.beginPath();for(let lz=-300;lz<=130;lz+=10)g.lineTo(X(claroX(lz)),Z(TZ+lz));g.stroke();
  for(const [r,c] of [[1,'rgba(176,140,74,.8)'],[.6,'rgba(150,118,72,.8)'],[.28,'rgba(196,166,110,.9)']]){g.fillStyle=c;g.beginPath();g.arc(X(TCERRO.x),Z(TCERRO.z),TCERRO.r*r*B.s,0,7);g.fill();}
  for(const t of TTREES){g.fillStyle=t.kind==='alamo_oro'?'#d8a02c':'#5c7a34';g.beginPath();g.arc(X(t.x),Z(t.z),1.8*B.s,0,7);g.fill();}
  g.fillStyle='#b5593a';for(const h of HOUSES)if(h.z<-1500){const v=Math.abs(Math.sin(h.ry))>.5,w=v?h.d:h.w,d=v?h.w:h.d;g.fillRect(X(h.x-w/2),Z(h.z-d/2),w*B.s,d*B.s);}
  g.fillStyle='#f4ead2';for(const [x,z,w,d] of TTECHOS)g.fillRect(X(x-w/2),Z(z-d/2),w*B.s,d*B.s);g.fillStyle='#6b4a30';g.fillRect(X(TBALSA.x-3),Z(TBALSA.z),6*B.s,18*B.s);
  g.font='700 15px Georgia';g.textAlign='center';g.lineWidth=3.5;g.strokeStyle='rgba(255,246,222,.85)';g.fillStyle='#24303a';for(const [t,x,z] of [['Plaza',TPLAZA.x,TPLAZA.z+15],['Iglesia',TIGLESIA.x,TIGLESIA.z],['San Agustín',TCONVENTO.x,TCONVENTO.z],['Río Maule',150,mauleZ(150)],['Río Claro',claroX(-60)+34,TZ-60],['Cerro de la señal',TCERRO.x,TCERRO.z+44],['Campamento',TCAMPO.x,TCAMPO.z-24],['Posta',TPOSTA.x,TPOSTA.z],['Balseadero',TBALSA.x+38,TBALSA.z+4],['Viñas',-160,TZ-2]]){g.strokeText(t,X(x),Z(z));g.fillText(t,X(x),Z(z));}}
paintMapTalca();
function paintMapSur(){const B=MBS,W=(B.x1-B.x0)*B.s,Hh=(B.z1-B.z0)*B.s;mapBaseSur.width=W;mapBaseSur.height=Hh;const g=mapBaseSur.getContext('2d');
  const X=x=>(x-B.x0)*B.s,Z=z=>(z-B.z0)*B.s,k=STX/SG;
  g.drawImage(surCanvas,(B.x0-(SGC.x-SG/2))*k,(B.z0-(SGC.z-SG/2))*k,(B.x1-B.x0)*k,(B.z1-B.z0)*k,0,0,W,Hh);
  g.fillStyle='rgba(240,230,200,.2)';g.fillRect(0,0,W,Hh);
  g.fillStyle='#5f9aa8';g.fillRect(0,Z(SRIVER.z0),W,(SRIVER.z1-SRIVER.z0)*B.s);g.fillStyle='#9fc4c8';g.fillRect(X(FORD.x0),Z(SRIVER.z0),(FORD.x1-FORD.x0)*B.s,(SRIVER.z1-SRIVER.z0)*B.s);
  g.fillStyle='#5f9aa8';g.beginPath();g.arc(X(LAGUNA.x),Z(LAGUNA.z),LAGUNA.r*B.s,0,7);g.fill();
  for(const t of STREES){g.fillStyle=t.kind==='araucaria'?'#2f5a2a':t.kind==='coigue'?'#2a4a26':'#4e7a3a';g.beginPath();g.arc(X(t.x),Z(t.z),(t.kind==='maqui'?1:2)*B.s,0,7);g.fill();}
  for(const r of RUKAS){g.fillStyle='#c9a45a';g.strokeStyle='#5a4020';g.lineWidth=1.5;g.beginPath();g.ellipse(X(r.x),Z(r.z),r.r*B.s,r.r*1.35*B.s,0,0,7);g.fill();g.stroke();}
  g.strokeStyle='#5a4020';g.lineWidth=3;g.strokeRect(X(FUERTE.x-18),Z(FUERTE.z-18),36*B.s,36*B.s);g.strokeRect(X(ARAUCO.x-15),Z(ARAUCO.z+19),30*B.s,18*B.s);g.strokeRect(X(CORRAL.x-13),Z(CORRAL.z-9),26*B.s,18*B.s);
  g.font='700 14px Georgia';g.textAlign='center';g.fillStyle='#24303a';
  for(const [t,x,z] of [['Río Biobío',-180,SZ-226],['Vado',77,SZ-262],['Fuerte de la frontera',FUERTE.x,FUERTE.z-24],['Lof',LOF.x,LOF.z+64],['Rewe',REWE.x,REWE.z-12],['Cancha de palín',PALIN.x,PALIN.z+26],['Corral',CORRAL.x,CORRAL.z-13],['Cerro mirador',MIRA.x,MIRA.z+MIRA.r-6],['Laguna',LAGUNA.x,LAGUNA.z+LAGUNA.r+14],['Fuerte de Arauco',ARAUCO.x,ARAUCO.z+50]])g.fillText(t,X(x),Z(z));}
function paintMap(){const W=(MB.x1-MB.x0)*MB.s,Hh=(MB.z1-MB.z0)*MB.s;mapBase.width=W;mapBase.height=Hh;const g=mapBase.getContext('2d');
  const X=x=>(x-MB.x0)*MB.s,Z=z=>(z-MB.z0)*MB.s;
  g.drawImage(groundCanvas,(MB.x0+GW/2)/GW*GTX,(MB.z0+GW/2)/GW*GTX,(MB.x1-MB.x0)/GW*GTX,(MB.z1-MB.z0)/GW*GTX,0,0,W,Hh);
  g.fillStyle='rgba(240,230,200,.25)';g.fillRect(0,0,W,Hh);
  g.fillStyle='#5f9aa8';g.fillRect(0,Z(RIVER.z0),W,(RIVER.z1-RIVER.z0)*MB.s);g.fillStyle='#b8ab92';g.fillRect(X(BRIDGE.x0),Z(RIVER.z0-6),(BRIDGE.x1-BRIDGE.x0)*MB.s,(RIVER.z1-RIVER.z0+12)*MB.s);
  g.fillStyle='rgba(120,150,80,.5)';g.beginPath();g.arc(X(HILL.x),Z(HILL.z),HILL.r*MB.s,0,7);g.fill();g.fillStyle='rgba(150,140,110,.6)';g.beginPath();g.arc(X(HILL.x),Z(HILL.z),HILL.r*.45*MB.s,0,7);g.fill();
  for(const h of HOUSES){g.save();g.translate(X(h.x),Z(h.z));g.rotate(-h.ry);g.fillStyle='#b5593a';g.fillRect(-h.w/2*MB.s,-h.d/2*MB.s,h.w*MB.s,h.d*MB.s);g.restore();}
  g.fillStyle='#e9e2d0';const L=(x,z,w,d)=>g.fillRect(X(x-w/2),Z(z-d/2),w*MB.s,d*MB.s);
  L(-61+4,0,34,40);L(0,-64,46,30);L(-120,48,30,22);L(-180,180,44,44);for(const [x,z] of [[60,-113.5],[60,66.5],[60,126.5],[30,272]])L(x,z,16,32);
  g.fillStyle='#4e8a3a';for(const t of TREES){if(t.kind==='alamo'||t.kind==='naranjo')continue;g.beginPath();g.arc(X(t.x),Z(t.z),1.6*MB.s,0,7);g.fill();}
  g.font=`600 ${11*MB.s/1.6}px Georgia`;g.textAlign='center';g.fillStyle='#3a2a1a';
  for(const [k,v] of Object.entries(NS)){g.save();g.translate(X(+k),Z(-180));g.rotate(-Math.PI/2);g.fillText(v.replace('Calle ',''),0,3);g.restore();}
  for(const [k,v] of Object.entries(EW)){g.fillText(v.replace('Calle ',''),X(-180),Z(+k)+4);}
  g.font=`700 ${14*MB.s/1.6}px Georgia`;g.fillStyle='#24303a';g.fillText('Río Mapocho',X(140),Z(-240));g.fillText('La Chimba',X(-160),Z(-330));g.fillText('La Cañada',X(100),Z(228));g.fillText('Santa Lucía',X(HILL.x),Z(HILL.z+HILL.r+14));g.fillText('Plaza de Armas',X(0),Z(4));}
const mini=$('mini'),mx=mini.getContext('2d');
function drawMini(){const R=150,S2=mini.width;mx.clearRect(0,0,S2,S2);mx.save();mx.beginPath();mx.arc(S2/2,S2/2,S2/2,0,7);mx.clip();
  const span=MINISPAN;const k=S2/(span*MB.s);mx.fillStyle='#6f8a52';mx.fillRect(0,0,S2,S2);
  mx.drawImage(mapBase,(pl.x-span/2-MB.x0)*MB.s,(pl.z-span/2-MB.z0)*MB.s,span*MB.s,span*MB.s,0,0,S2,S2);
  const P2=(x,z)=>[(x-pl.x)/span*S2+S2/2,(z-pl.z)/span*S2+S2/2];
  for(const f of farolObjs){const [a,b]=P2(f.x,f.z);dot(a,b,S.faroles.includes(f.f.id)?'#6ad0ff':'#667',7,'◆');}
  for(const it of itemObjs){const [a,b]=P2(it.x,it.z);dot(a,b,'#9fe3ff',5);}
  for(const f of foes){if(f.state==='down')continue;const [a,b]=P2(f.x,f.z);if(f.elite){const ch=f.world?'👑':'★';mx.font='bold 22px system-ui';mx.textAlign='center';mx.lineWidth=3;mx.strokeStyle='#000';mx.strokeText(ch,a,b+8);mx.fillStyle='#ffb347';mx.fillText(ch,a,b+8);}else dot(a,b,'#e8534a',4);}
  for(const n of npcs){if(!n.hasMk)continue;const [a,b]=P2(n.x,n.z);dot(a,b,n.mk.classList.contains('q')?'#9fe3ff':'#f6d98a',7);}
  const q=questTarget();if(q){let [a,b]=P2(q.x,q.z);const dx=a-S2/2,dy=b-S2/2,d=Math.hypot(dx,dy),lim=S2/2-14;if(d>lim){a=S2/2+dx/d*lim;b=S2/2+dy/d*lim;}mx.save();mx.translate(a,b);mx.rotate(Math.PI/4);mx.fillStyle='#f6d98a';mx.strokeStyle='#000';mx.lineWidth=2;mx.fillRect(-8,-8,16,16);mx.strokeRect(-8,-8,16,16);mx.restore();}
  mx.save();mx.translate(S2/2,S2/2);mx.rotate(-camS.yaw+Math.PI);const gr=mx.createRadialGradient(0,0,0,0,0,90);gr.addColorStop(0,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');mx.fillStyle=gr;mx.beginPath();mx.moveTo(0,0);mx.arc(0,0,90,-Math.PI/2-.6,-Math.PI/2+.6);mx.fill();mx.restore();
  mx.save();mx.translate(S2/2,S2/2);mx.rotate(-pl.face+Math.PI);mx.fillStyle='#fff';mx.strokeStyle='#000';mx.lineWidth=2;mx.beginPath();mx.moveTo(0,-14);mx.lineTo(10,10);mx.lineTo(0,4);mx.lineTo(-10,10);mx.closePath();mx.fill();mx.stroke();mx.restore();
  mx.restore();mx.fillStyle='#e9d7a3';mx.font='bold 22px Georgia';mx.textAlign='center';mx.fillText('N',S2/2,24);}
function dot(a,b,c,r,ch){mx.fillStyle=c;mx.strokeStyle='#000';mx.lineWidth=2;mx.beginPath();mx.arc(a,b,r,0,7);mx.fill();mx.stroke();}
const mapc=$('mapc'),mc=mapc.getContext('2d');
function toggleMap(v){const el=$('map');const show=v??el.classList.contains('hide');el.classList.toggle('hide',!show);paused=show;if(show){if(document.pointerLockElement)document.exitPointerLock();drawMap();}}
function mapXY(x,z){return[(x-MB.x0)/(MB.x1-MB.x0)*mapc.width,(z-MB.z0)/(MB.z1-MB.z0)*mapc.height];}
function drawMap(){mapc.height=Math.round(mapc.width*(MB.z1-MB.z0)/(MB.x1-MB.x0));mc.drawImage(mapBase,0,0,mapc.width,mapc.height);
  const mk=(x,z,c,r,label)=>{const [a,b]=mapXY(x,z);mc.fillStyle=c;mc.strokeStyle='#000';mc.lineWidth=2;mc.beginPath();mc.arc(a,b,r,0,7);mc.fill();mc.stroke();if(label){mc.font='600 14px system-ui';mc.fillStyle='#fff';mc.strokeStyle='#000';mc.lineWidth=3;mc.strokeText(label,a+r+4,b+5);mc.fillText(label,a+r+4,b+5);}};
  for(const f of FAROLES){if(fzone(f)!==ZONE)continue;const on=S.faroles.includes(f.id);mk(f.pos[0],f.pos[1],on?'#6ad0ff':'#7a7f8a',on?10:7,on?f.name:'');}
  for(const it of itemObjs)mk(it.x,it.z,'#9fe3ff',6);
  for(const f of foes)if(f.elite&&f.state!=='down'){const [a,b]=mapXY(f.x,f.z);mc.font='bold 26px system-ui';mc.textAlign='center';mc.lineWidth=4;mc.strokeStyle='#000';const ch=f.world?'👑':'★';mc.strokeText(ch,a,b+9);mc.fillStyle='#ffb347';mc.fillText(ch,a,b+9);mc.font='600 13px system-ui';mc.lineWidth=3;mc.strokeText(f.elite.name+' · Nv. '+f.lvl,a,b+26);mc.fillStyle='#ffd9a0';mc.fillText(f.elite.name+' · Nv. '+f.lvl,a,b+26);}
  for(const n of npcs)if(n.hasMk)mk(n.x,n.z,n.mk.classList.contains('q')?'#9fe3ff':'#f6d98a',8,n.d.name);
  const q=questTarget();if(q){const [a,b]=mapXY(q.x,q.z);mc.save();mc.translate(a,b);mc.rotate(Math.PI/4);mc.fillStyle='#f6d98a';mc.fillRect(-10,-10,20,20);mc.strokeRect(-10,-10,20,20);mc.restore();}
  const [a,b]=mapXY(pl.x,pl.z);mc.save();mc.translate(a,b);mc.rotate(-pl.face+Math.PI);mc.fillStyle='#fff';mc.strokeStyle='#000';mc.lineWidth=2;mc.beginPath();mc.moveTo(0,-14);mc.lineTo(10,10);mc.lineTo(0,4);mc.lineTo(-10,10);mc.closePath();mc.fill();mc.stroke();mc.restore();}
mapc.addEventListener('pointerdown',e=>{const r=mapc.getBoundingClientRect();const px=(e.clientX-r.left)/r.width*mapc.width,py=(e.clientY-r.top)/r.height*mapc.height;
  for(const f of FAROLES){if(!S.faroles.includes(f.id)||fzone(f)!==ZONE)continue;const [a,b]=mapXY(f.pos[0],f.pos[1]);if(Math.hypot(a-px,b-py)<22){toggleMap(false);fade(()=>{pl.x=f.pos[0]+2.2;pl.z=f.pos[1]+1.5;pl.y=H(pl.x,pl.z);pl.vy=0;});toast('Viajaste a '+f.name);return;}}});
$('mapX').onclick=()=>toggleMap(false);$('pMap').onclick=()=>toggleMap(true);mini.onclick=()=>toggleMap(true);
$('pHelp').onclick=()=>showHelp();
/* celular: mochila, equipo y aviso de puntos van en la fila de arriba (ver el bloque «celular» de head.html) */
if(isTouch)$('topr').prepend($('party'));
$('pInv').onpointerdown=e=>{e.stopPropagation();if(playing&&!paused)openShop(null);};
$('mMap').onclick=()=>{$('menuP').classList.add('hide');paused=false;toggleMap(true);};
/* ---------- Menú de pausa ---------- */
function openMenu(){if(!playing||paused)return;paused=true;refreshMenuOpts();if(document.pointerLockElement)document.exitPointerLock();
  const F=FAC[S.fac];$('mSub').textContent=`${S.name||'Tu personaje'} · ${F.name} · ${placeName(pl.x,pl.z)}${isTouch?` · ${S.reales} reales · ${S.fichas.length}/${FICHAS.length} fichas`:''}`;$('menuP').classList.remove('hide');}
function closeMenu(){$('menuP').classList.add('hide');paused=false;if(!isTouch)$('lock').classList.remove('hide');}
$('pMenu').onpointerdown=e=>{e.stopPropagation();openMenu();};
$('mResume').onclick=closeMenu;
$('mSave').onclick=()=>{S.pos=[pl.x,pl.z,pl.face];save();tone(880,.08);$('mSave').textContent='¡Partida guardada!';setTimeout(()=>$('mSave').textContent='Guardar partida',1600);};
function refreshMenuOpts(){const np=porAprender();$('mTree').textContent='Árbol de habilidades y poderes'+(np?` · ${np} punto${np===1?'':'s'} por usar`:'');$('mDiff').textContent='Dificultad: '+DF().n;$('mQ').textContent='Calidad: '+QNAME[QMODE];$('mMus').textContent='Música: '+(OPT.music?'sí':'no');$('mSfx').textContent='Sonidos: '+(OPT.sfx?'sí':'no');}
$('mDiff').onclick=()=>{const o=['facil','normal','dificil'];OPT.diff=o[(o.indexOf(OPT.diff||'normal')+1)%3];saveOpt();refreshMenuOpts();toast('Dificultad '+DF().n+': se nota en los rivales que aparezcan desde ahora');};
$('mKeys').onclick=()=>{$('menuP').classList.add('hide');openKeys();};
$('mTree').onclick=()=>{$('menuP').classList.add('hide');paused=false;openTree();};
$('mGroup').onclick=()=>{$('menuP').classList.add('hide');paused=false;groupGuide();};
$('kX').onclick=()=>closeKeys();$('kR').onclick=()=>{BIND=Object.assign({},BIND_DEF);saveBinds();drawKeys();toast('Teclas como al principio');};$('trX').onclick=()=>closeTree();
$('mEquip').onclick=()=>{$('menuP').classList.add('hide');paused=false;openShop(null);};
$('mQ').onclick=()=>{const o=['auto','baja','media','alta'];applyQuality(o[(o.indexOf(QMODE)+1)%4]);refreshMenuOpts();};
$('mMus').onclick=()=>{OPT.music=!OPT.music;saveOpt();refreshMenuOpts();};
$('mSfx').onclick=()=>{OPT.sfx=!OPT.sfx;saveOpt();refreshMenuOpts();};
$('mAlbum').onclick=()=>{$('menuP').classList.add('hide');paused=false;showAlbum();};
$('pFichas').onpointerdown=e=>{e.stopPropagation();if(playing&&!paused)showAlbum();};
function showAlbum(){if(document.pointerLockElement)document.exitPointerLock();const ZDONDE={stgo:'en Santiago',sur:'en el Wallmapu',valpo:'en Valparaíso',talca:'en Talca'};const grp=(z)=>FICHAS.map((f,i)=>[f,i]).filter(([f])=>zoneOf(f.pos[0],f.pos[1])===z).map(([f,i])=>S.fichas.includes(i)?`<div class="alb"><b>${esc(f.t)}</b><p>${esc(f.d)}</p></div>`:`<div class="alb no"><b>???</b><p>Todavía no la encuentras. Búscala ${ZDONDE[z]}: brilla de color celeste.</p></div>`).join('');
  info('Álbum de historia',`${S.fichas.length} de ${FICHAS.length} fichas descubiertas`,`<div class="albh">Santiago</div>${grp('stgo')}<div class="albh">Wallmapu, al sur del Biobío</div>${grp('sur')}<div class="albh">Valparaíso, el puerto</div>${grp('valpo')}<div class="albh">Talca y el río Maule</div>${grp('talca')}`);}
$('mHelp').onclick=()=>{$('menuP').classList.add('hide');paused=false;showHelp();};
$('mExit').onclick=()=>{S.pos=[pl.x,pl.z,pl.face];save();$('menuP').classList.add('hide');exitToTitle();};
function exitToTitle(){playing=false;paused=false;
  for(const n of npcs){n.c.dispose();n.el.remove();}npcs=[];clearFoes();
  for(const k in partyChars){partyChars[k].dispose();delete partyChars[k];}
  for(const o of fichaObjs)scene.remove(o.m);fichaObjs=[];for(const o of itemObjs)scene.remove(o.m);itemObjs=[];
  for(const o of chestObjs)scene.remove(o.g);chestObjs=[];for(const o of farolObjs)scene.remove(o.g);farolObjs=[];
  for(const f of pl.fields)scene.remove(f.flag);pl.fields=[];for(const s of shots)scene.remove(s.m);shots.length=0;for(const s of fshots)scene.remove(s.m);fshots.length=0;$('shopP').classList.add('hide');$('perfP').classList.add('hide');
  for(const e of dmgEls)e.el.remove();dmgEls.length=0;$('labels').querySelectorAll(':scope>:not(.mp)').forEach(e=>e.remove());$('sayBox').classList.add('hide');
  beam.visible=false;glider.visible=false;pl.glide=false;pl.trepa=pl.sube=null;$('bossbar').classList.add('hide');$('lock').classList.add('hide');$('hud').classList.add('hide');
  setZone('stgo');
  S=fresh(null);spawnNPCsTitle();showContinue();$('title').classList.remove('hide');}
function helpHTML(){return (isTouch?`<p><b>Moverse:</b> joystick a la izquierda. <b>Cámara:</b> arrastra el dedo por la pantalla.</p><p><b>⚔</b> atacar · <b>🛡</b> mantén para bloquear · botones redondos con dibujo: habilidad de tu clase, definitiva (se carga golpeando) y poderes de mito · <b>»</b> esquivar y correr · <b>⤒</b> saltar; otra vez en el aire, doble salto; una más, planear con el poncho. Salta contra un muro o una roca para <b>trepar</b>. Atacar en el aire es un golpe en picada.</p><p>Toca un retrato arriba para cambiar de personaje. Cuando puedes hablar o abrir algo, aparece un botón al centro: tócalo. Toca el mapa redondo para verlo en grande. La mochila 🎒 y el <b>☰ Menú</b> tienen todo lo demás: reales, fichas y ajustes.</p>`
  :`<p>${['up','left','down','right'].map(a=>'<kbd>'+esc(keyName(BIND[a]))+'</kbd>').join('')} moverse · <b>Mouse</b> cámara (haz clic para capturarlo) · <b>Rueda</b> acercar</p><p><kbd>${esc(keyName(BIND.atk))}</kbd> atacar · <kbd>${esc(keyName(BIND.block))}</kbd> bloquear (escudo, parada o barrera según tu clase) · <kbd>${esc(keyName(BIND.dodge))}</kbd> esquivar; mantenlo para correr</p><p><b>Habilidades:</b> <kbd>${esc(keyName(BIND.s1))}</kbd> de tu clase · <kbd>${esc(keyName(BIND.s2))}</kbd> definitiva (se carga golpeando) · <kbd>${esc(keyName(BIND.s3))}</kbd> <kbd>${esc(keyName(BIND.s4))}</kbd> poderes de mito</p><p><kbd>${esc(keyName(BIND.jump))}</kbd> saltar; otra vez en el aire, doble salto; una más, planear con el poncho. Contra un muro o una roca, <b>trepar</b>. Atacar en el aire es un golpe en picada · <kbd>${esc(keyName(BIND.talk))}</kbd> hablar y abrir · <kbd>${esc(keyName(BIND.p1))}</kbd><kbd>${esc(keyName(BIND.p2))}</kbd><kbd>${esc(keyName(BIND.p3))}</kbd> cambiar de personaje · <kbd>${esc(keyName(BIND.map))}</kbd> mapa · <kbd>${esc(keyName(BIND.tree))}</kbd> árbol de habilidades</p><p>Todas las teclas se cambian en ☰ Menú → Controles.</p>`)+`<p><b>Mundo libre:</b> el <b>armero</b> de la Plaza (o el rütrafe del lof) vende armas y armaduras. El <b>pregonero</b> tiene encargos de «Se busca»: rivales fuertes marcados con <b style="color:#ffb347">★</b> en el mapa. Mientras más lejos del centro, más fuertes los campamentos. La dificultad se cambia en el ☰ Menú.</p>`;}
const STORY={
  patriotas:n=>`<p>Estamos en <b>Santiago de Chile, en 1810</b>. Chile todavía es una colonia del rey de España, pero el rey Fernando VII está preso de Napoleón y nadie sabe quién debe gobernar.</p><p>En las calles de tierra, los vecinos discuten: ¿y si los chilenos formamos nuestra propia <b>Junta de Gobierno</b> mientras el rey no vuelva?</p><p>Tú eres <b>${esc(n)}</b>, y te unes a los <b style="color:#f08a6a">patriotas</b>. Tu primera tarea: ayudar a reunir a los vecinos para el cabildo abierto del 18 de septiembre.</p>`,
  realistas:n=>`<p>Estamos en <b>Santiago de Chile, en 1810</b>. Chile es parte del reino de España, pero el rey Fernando VII está preso de Napoleón y en la ciudad hay rumores de cambios.</p><p>Algunos vecinos quieren formar una Junta de Gobierno propia. La <b>Real Audiencia</b> cree que el reino debe seguir obedeciendo al rey.</p><p>Tú eres <b>${esc(n)}</b>, y te unes a los <b style="color:#7aa8f0">realistas</b>. Tu primera tarea: ayudar a mantener el orden en la ciudad.</p>`};
STORY.mapuche=n=>`<p>Estamos en el <b>Wallmapu, al sur del río Biobío, en 1810</b>. Esta es tierra mapuche. Desde hace más de 150 años el río es la frontera con el reino de España, y los lonkos y las autoridades españolas firman acuerdos en grandes reuniones llamadas <b>parlamentos</b>.</p><p>Un werken, un mensajero, trae noticias de Santiago: los criollos formaron una <b>Junta de Gobierno</b>. ¿Qué hará tu pueblo?</p><p>Tú eres <b>${esc(n)}</b>, del <b style="color:#c8a0f0">pueblo mapuche</b>. Tu primera tarea: ayudar al lonko a reunir a la comunidad en un <b>trawün</b>.</p>`;
function introHTML(first){const F=FAC[S.fac],sd=SIDE[S.fac];const sur=S.fac==='mapuche';const c=(a,b)=>`<span class="oc${a>=b?' ok':''}">${Math.min(a,b)}/${b}</span>`;
  const goals=[
    sur?['🗺️','Recorre el Wallmapu: el lof y sus rukas, el rewe, la cancha de palín, el cerro de las araucarias y el vado del Biobío. La carreta del norte te lleva a Santiago.','']:['🗺️','Muévete por el mapa y recorre Santiago: la Plaza de Armas, el río Mapocho, el cerro Santa Lucía y la Cañada. En La Cañada, un carretero te lleva al sur del Biobío.',''],
    ['📜','Descubre <b>lugares icónicos de nuestra historia</b>: busca las fichas que brillan celeste.',c(S.fichas.length,FICHAS.length)],
    ['🏮','Enciende los <b>faroles y fogones</b>: guardan tu partida y te dejan viajar rápido.',c(S.faroles.length,FAROLES.length)],
    ['🎒',`Junta <b>${esc(sd.item)}</b> para la misión «${esc(sd.title)}».`,c(S.side===2?5:S.sc.length,5)],
    ['🎁','Abre los <b>cofres</b> escondidos en Santiago y en el sur.',c(S.chests.length,CHESTS.length)],
    ['⭐',sur?`Suma a tu equipo al toki y defiende el <b>vado del Biobío</b> del jefe final.`:`Suma a tu equipo al mejor de tu bando y vence al <b>jefe final</b> en la Plaza de Armas.`,S.stage>=7?'<span class="oc ok">✓</span>':'']];
  return (first?STORY[S.fac](S.name):'')+`<div class="goals"><div class="gh">Tu aventura</div>${goals.map(g=>`<div class="g"><span class="gi">${g[0]}</span><span class="gt">${g[1]}</span>${g[2]}</div>`).join('')}</div>`;}
/* Créditos y licencias de lo que usa el juego (las licencias MIT piden mostrar el aviso de copyright) */
function showCredits(){$('helpBox').innerHTML=`<h3>Créditos y licencias</h3>
<p>Un juego de <b>Mambitos Studio by jivl</b>.</p>
<p><b>Efectos de batalla:</b> <i>Effekseer</i>, © 2011 Effekseer Project. Licencia MIT.</p>
<p><b>Personajes 3D:</b> <i>KayKit Adventurers</i>, de Kay Lousberg (kaylousberg.itch.io). Licencia CC0: de uso libre.</p>
<p><b>Motor 3D:</b> Three.js, © 2010-2024 three.js authors. Licencia MIT.</p>
<p><b>Imagen de portada:</b> creada con Claude (Anthropic) para Mambitos Studio.</p>
<p><b>Música y sonidos:</b> los crea el propio juego mientras juegas.</p>
<p><b>Historia:</b> los personajes y hechos de 1810 a 1814 son reales; los diálogos y las aventuras son inventados para el juego.</p>
<p style="font-size:12px;opacity:.8">Licencia MIT de Three.js: Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.</p>
<button class="ok" id="hOk">Volver</button>`;$('helpP').classList.remove('hide');paused=true;if(document.pointerLockElement)document.exitPointerLock();$('hOk').onclick=()=>{$('helpP').classList.add('hide');paused=false;};}
$('mReglas').onclick=()=>window.open('reglas.html','_blank','noopener');
$('mPriv').onclick=()=>window.open('privacidad.html','_blank','noopener');
$('mCred').onclick=()=>{$('menuP').classList.add('hide');paused=false;showCredits();};
function showHelp(){$('helpBox').innerHTML=`<h3>Cómo se juega</h3>${helpHTML()}<p>Los rivales no se lastiman: cuando pierden, <b>se rinden</b>. Si tu personaje pierde toda la vida, queda fuera de combate y entra otro del equipo.</p>${playing?introHTML(false):''}<button class="ok" id="hOk">Entendido</button>`;$('helpP').classList.remove('hide');paused=true;if(document.pointerLockElement)document.exitPointerLock();$('hOk').onclick=()=>{$('helpP').classList.add('hide');paused=false;};}

/* ---------- Bucle principal ---------- */
let curRegion=null,hudT=0,saveT=0;
const camPos=new THREE.Vector3(),camTgt=new THREE.Vector3();
/* La cámara sigue al personaje con un retraso que no depende de cuánto duró el cuadro; si dependiera, al correr con cuadros disparejos el personaje temblaría. */
const segA=new THREE.Vector3(),segV=new THREE.Vector3();
function seguir(p,dt){if(dt<=0)return;if(segA.distanceTo(p)>3)segA.copy(p);/* viaje o salto de lugar */
  segV.subVectors(p,segA).multiplyScalar(1/(12*dt));camTgt.sub(segA).add(segV).multiplyScalar(Math.exp(-12*dt)).sub(segV).add(p);segA.copy(p);}
function updCamera(dt){const tx=pl.x,ty=pl.y+1.45,tz=pl.z;dt=camFx(dt);seguir(_p.set(tx,ty,tz),dt);
  const cp=Math.cos(camS.pitch);let d=camS.dist;const dir=new THREE.Vector3(Math.sin(camS.yaw)*cp,Math.sin(camS.pitch),Math.cos(camS.yaw)*cp);
  for(let s=.5;s<=d;s+=.5){const px=camTgt.x+dir.x*s,pz=camTgt.z+dir.z*s,py=camTgt.y+dir.y*s;if(py<suelo(px,pz)+.2||py<techo(px+dir.x*1.2,pz+dir.z*1.2)||pz>1500&&RUKAS.some(k=>py<H(k.x,k.z)+k.r&&Math.hypot(px-k.x,(pz-k.z)*.74)<k.r+.2)){d=Math.max(1.6,s-.4);break;}}
  d=camDist(d,dt);  camera.position.copy(camTgt).addScaledVector(dir,d);const gh=H(camera.position.x,camera.position.z)+.5;if(camera.position.y<gh)camera.position.y=gh;camera.lookAt(camTgt);camTiembla();}
let titleA=0;
function loop(now){requestAnimationFrame(loop);const dt=ritmo(Math.min(.05,(now-(loop.last||now))/1000));loop.last=now;T+=dt;WIND.value=T;
  if(!playing){entornoTick(dt,VISTA.on?VISTA.x:0,VISTA.on?VISTA.z:0);if(ZONE==='sur')surTick(dt);audioTick(dt,ZONE,0,0);mpTick(dt);titleA+=dt*.05;camera.position.set(Math.sin(titleA)*95,48,Math.cos(titleA)*95+10);camera.lookAt(0,6,-10);sky.position.copy(camera.position);
    for(const n of npcs)n.c.update(dt);moverSol(camera.position.x,0,camera.position.z);if(VISTA.on){vistaTick(dt);vistaDibuja();}else dibujar();return;}
  tomarMouse();setZone(zoneOf(pl.x,pl.z));valpoTick(dt);entornoTick(dt,pl.x,pl.z);surTick(dt);talcaTick(dt);
  chicosTick(dt,pl.x,pl.z);adaptQuality(dt);audioTick(dt,ZONE,pl.x,pl.z);mpTick(dt);
  if(!paused){updPlayer(dt);mythTick(dt);}updBlock(dt);
  if(!paused){for(const m of S.party){if(m.cd>0)m.cd=Math.max(0,m.cd-dt);}updShots(dt);updFields(dt);}
  activeC().update(dt);updFoes(dt);wbTick(dt);updFoeShots(dt);updFX(dt);
  for(const n of npcs){const d=Math.hypot(n.x-pl.x,n.z-pl.z);n.c.g.visible=d<(LOW?110:160);n.c.lod(d);if(n.c.curName==='Interact'&&n.c.lock<=0)n.c.play('Idle',{fade:.3});/* tras saludar, baja los brazos */if(d<70)n.c.update(dt);else if(d<160&&(T*10|0)%4===0)n.c.update(dt*4);}
  for(const w of walkers){w.t+=w.dir*w.sp*dt/Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]);if(w.t>1||w.t<0){w.dir*=-1;w.t=clamp(w.t,0,1);}const x=lerp(w.a[0],w.b[0],w.t),z=lerp(w.a[1],w.b[1],w.t);
    w.c.g.position.set(x+(w.dir>0?1.5:-1.5)*(Math.abs(w.b[0]-w.a[0])>1?0:1),H(x,z),z+(w.dir>0?1.5:-1.5)*(Math.abs(w.b[0]-w.a[0])>1?1:0));w.c.g.rotation.y=Math.atan2((w.b[0]-w.a[0])*w.dir,(w.b[1]-w.a[1])*w.dir);
    const d=Math.hypot(x-pl.x,z-pl.z);w.c.g.visible=d<(LOW?80:120);w.c.lod(d);if(d<60)w.c.update(dt);}
  for(const f of fichaObjs){f.m.position.y=H(f.x,f.z)+1.4+Math.sin(T*2+f.i)*.18;f.m.rotation.y+=dt*1.5;if(Math.hypot(f.x-pl.x,f.z-pl.z)<1.8&&Math.abs(pl.y+1-f.m.position.y)<2.5){collectFicha(f);break;}}
  for(const it of itemObjs){it.m.rotation.y+=dt*2;it.m.position.y=H(it.x,it.z)+1+Math.sin(T*3+it.i)*.12;if(Math.hypot(it.x-pl.x,it.z-pl.z)<1.6){collectItem(it);break;}}
  const q=questTarget();if(q){beam.visible=Math.hypot(q.x-pl.x,q.z-pl.z)>12;beam.position.set(q.x,H(q.x,q.z)+30,q.z);beam.material.opacity=.16+Math.sin(T*3)*.05;}else beam.visible=false;
  if(VISTA.on)vistaTick(dt);else updCamera(dt);sky.position.copy(camera.position);
  moverSol(pl.x,pl.y,pl.z);
  updLabels(dt);updStam(dt);
  hudT-=dt;if(hudT<=0){hudT=.12;drawMini();updPrompt();updSkillBtns();updSbar();const pn=placeName(pl.x,pl.z);$('place').textContent=pn;
    const rg=regionOf(pl.x,pl.z);if(rg&&rg!==curRegion){flashBanner(rg[0],rg[1]);}curRegion=rg||curRegion&&(placeName(pl.x,pl.z)===curRegion[0]?curRegion:null);
    const dq=q?Math.round(Math.hypot(q.x-pl.x,q.z-pl.z)):0;$('qd').textContent=q?`${q.name} · ${dq} m`:'';refreshPartyHP();}
  if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').classList.remove('show');}
  saveT-=dt;if(saveT<=0){saveT=4;S.pos=[pl.x,pl.z,pl.face];save();}
  if(VISTA.on)vistaDibuja();else dibujar();}
function refreshPartyHP(){const bars=$('party').querySelectorAll('.pm');S.party.forEach((m,i)=>{const b=bars[i];if(!b)return;b.querySelector('.hpb i').style.width=(m.hp/maxHp(m)*100)+'%';b.classList.toggle('ko',m.hp<=0);});
  const m=activeM();const mh=maxHp(m);$('hpi').style.width=(m.hp/mh*100)+'%';$('hpt').textContent=`${m.hp} / ${mh}`;$('xpi').style.width=(m.xp/xpNeed(m.lvl)*100)+'%';$('reales').textContent=S.reales;
  if(!paused){for(const p of S.party){if(p!==m&&p.hp>0&&p.hp<maxHp(p))p.hp=Math.min(maxHp(p),p.hp+1);}}}
function collectFicha(f){S.fichas.push(f.i);scene.remove(f.m);fichaObjs=fichaObjs.filter(o=>o!==f);SFX.pick();burst(f.x,f.m.position.y,f.z,0x9fe3ff,20,3,.9);gainXP(30);refreshQuest();save();
  const d=FICHAS[f.i];info(d.t,`Ficha de historia ${S.fichas.length} de ${FICHAS.length}`,`<p>${esc(d.d)}</p>`+(d.q?'<p style="opacity:.8">Lee con atención: ahora viene una pregunta. Si aciertas, ganas 20 reales.</p>':''),()=>{if(d.q)trivia(d);});}
/* Trivia: una pregunta sobre la ficha recién leída, con premio en reales */
function trivia(d){const [q,ok,...malas]=d.q;const ops=[ok,...malas].sort(()=>rnd()-.5);
  info('Pregunta de historia',d.t,`<p class="tq">${esc(q)}</p><div class="tops">${ops.map((o,i)=>`<button class="opt" data-o="${i}">${isTouch?'':`<kbd>${i+1}</kbd> `}${esc(o)}</button>`).join('')}</div>${isTouch?'':'<p class="sub ayk">Elige con el mouse, con los números, o con las flechas y Enter.</p>'}<p class="tres"></p>`);
  const okBtn=$('iOk');okBtn.style.display='none';
  $('iB').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const bien=ops[+b.dataset.o]===ok;
    $('iB').querySelectorAll('[data-o]').forEach(x=>{x.disabled=true;x.classList.toggle('bien',ops[+x.dataset.o]===ok);});if(!bien)b.classList.add('mal');
    const premio=bien?20:5;S.reales+=premio;$('reales').textContent=S.reales;save();
    if(bien){SFX.chest();tone(1046,.12,'triangle',.05);}else tone(330,.15,'triangle',.04);
    $('iB').querySelector('.tres').innerHTML=bien?`<b style="color:#8fe08f">¡Correcto!</b> Ganaste ${premio} reales.`:`<b style="color:#ffb0a0">¡Casi!</b> La respuesta era: <b>${esc(ok)}</b>. Por intentarlo ganas ${premio} reales.`;
    okBtn.style.display='';});}
function collectItem(it){S.sc.push(it.i);scene.remove(it.m);itemObjs=itemObjs.filter(o=>o!==it);SFX.pick();burst(it.x,it.m.position.y,it.z,0x9fe3ff,12,2.5,.7);toast(`${SIDE[S.fac].item}: ${S.sc.length}/5`);refreshQuest();save();}

/* ---------- Inicio ---------- */
let SLOT=1;try{SLOT=+localStorage.getItem('pv3d-last')||1;
  const old=localStorage.getItem('pv3d-save');if(old&&!localStorage.getItem('pv3d-save-1')){localStorage.setItem('pv3d-save-1',old);}if(old)localStorage.removeItem('pv3d-save');}catch(e){}
function save(){window.claude?.hot?.snapshot?.(()=>S);try{if(S.fac&&S.cls){localStorage.setItem('pv3d-save-'+SLOT,JSON.stringify(S));localStorage.setItem('pv3d-last',SLOT);}}catch(e){}}
function loadSlot(n){try{const d=JSON.parse(localStorage.getItem('pv3d-save-'+n)||'null');return validSave(d)?d:null;}catch(e){return null;}}
function loadLocal(){return loadSlot(SLOT);}
const anySlot=()=>[1,2,3].some(n=>loadSlot(n));
function validSave(d){return d&&d.fac&&FAC[d.fac]&&d.cls&&CLASSES[d.cls]&&d.party&&d.party.length&&d.party.every(m=>m.id==='yo'||KIT[m.id]);}
function startGame(fac,keep,opt){if(!keep){S=fresh(fac);Object.assign(S,opt);}S.fac=fac;const F=FAC[fac];
  ensureGear();buildHero();
  if(!S.party.length)S.party=[newMember(F.hero,2)];
  $('title').classList.add('hide');$('hud').classList.remove('hide');
  for(const n of npcs){n.c.dispose();n.el.remove();}npcs=[];
  $('create').classList.add('hide');spawnNPCs();ensurePartyChars();clearFoes();spawnCamps();spawnBounties();spawnWorldBosses();if(S.stage===3)spawnQuestFoes();if(S.stage===6)spawnBoss();paRivales();talcaRivales();makeFichas();makeItems();makeVCajas();makeChests();makeFaroles();
  const st=S.pos||F.start;pl.x=st[0];pl.z=st[1];pl.face=st[2]||0;pl.y=H(pl.x,pl.z);camS.yaw=pl.face+Math.PI;
  for(const m of S.party){const c=partyChars[m.id];c.visible=false;}
  if(!S.party[S.active]||S.party[S.active].hp<=0)S.active=Math.max(0,S.party.findIndex(m=>m.hp>0));
  activeC().visible=true;playing=true;paused=false;refreshQuest();refreshSkills();S.tree=S.tree||[];S.mslot=S.mslot||[null,null];drawSbar();refreshKeyHints();
  camTgt.set(pl.x,pl.y+1.4,pl.z);pl.mx=pl.mz=pl.vy=0;pl.trepa=pl.sube=null;hacerVuelo();if(keep)talcaPremio();
  if(!keep)setTimeout(()=>{info(F.introTitle,F.name,introHTML(true),()=>{info('Cómo se juega','',`${helpHTML()}<p>Busca el <b style="color:#f6d98a">!</b> amarillo y sigue el rayo de luz dorada: te lleva a tu misión.</p>`,()=>{if(!isTouch)$('lock').classList.remove('hide');});});$('iOk').textContent='¡Vamos!';flashBanner(F.place,F.year);},300);
  else if(!isTouch)$('lock').classList.remove('hide');
  save();}
$('cards').innerHTML=Object.entries(FAC).map(([k,f])=>`<button class="card" data-f="${k}" style="--c:${f.color}"><span class="y">${esc(f.year)}</span><b>${esc(f.place)}</b><span><strong>${esc(f.name)}.</strong> ${esc(f.blurb)}</span></button>`).join('');
$('cards').querySelectorAll('button[data-f]').forEach(b=>b.onclick=()=>{tone(523,.1);openCreate(b.dataset.f);});
$('thelp').textContent=isTouch?'Joystick para moverte, arrastra para mirar. Recomendado: celular en horizontal.':'WASD para moverte, mouse para mirar, clic para atacar, E y Q para habilidades.';
async function boot(saved){
  const names=['Knight','Barbarian','Mage','Rogue','Rogue_Hooded','Vecino'];let done=0;
  await Promise.all(names.map(n=>fetch('m/'+n+'.json?v=2').then(r=>r.json()).then(j=>new Promise((res,rej)=>{const bin=Uint8Array.from(atob(j.glb),c=>c.charCodeAt(0)).buffer;
    window.createImageBitmap=undefined;try{loader.parse(bin,'',g=>{MODELS[n]=g;if(n==='Knight')for(const a of g.animations)CLIPS[a.name]=a;done++;$('lbar').style.width=(30+done/names.length*60)+'%';res();},rej);}finally{delete window.createImageBitmap;}}))));
  $('ltxt').textContent='Preparando a los personajes…';await new Promise(r=>setTimeout(r,20));
  glider=new THREE.Group();{const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');const cols=['#8a2a2a','#e8d8b0','#2a4a8a','#e8d8b0','#8a2a2a','#d8a03a','#8a2a2a'];cols.forEach((cc,i)=>{x.fillStyle=cc;x.fillRect(0,i*64/7,128,64/7+1);});
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const geo=new THREE.PlaneGeometry(3.2,1.6,8,1);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,-x*x*.12);}geo.rotateX(-Math.PI/2);geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}));m.castShadow=true;glider.add(m);}
  glider.visible=false;scene.add(glider);armarPoncho(glider);
  usarLisos();PORT=portraits(Object.fromEntries(Object.keys(KIT).map(k=>[k,LOOK[k]])));
  paintMap();paintMapSur();applyQuality(QMODE);
  $('ltxt').textContent='Preparando los gráficos…';await Promise.race([warmShaders(),new Promise(r=>setTimeout(r,8000))]);
  S=fresh(null);spawnNPCsTitle();
  $('ltxt').textContent='Preparando los gráficos…';{const d=[];for(const c of [0xffe08a,0xff5a4a]){const m=new THREE.Mesh(ringGeo,glowMat(c));m.position.set(0,-50,0);scene.add(m);d.push(m);}for(const t of ['arco','bolas','honda']){const m=tiroNuevo(t);m.position.set(0,-50,0);scene.add(m);d.push(m);}{const m=new THREE.Mesh(CHISPA,ESTELA_MAT);m.position.set(0,-50,0);scene.add(m);d.push(m);}const f=new THREE.Mesh(fsGeo,fsMat);f.position.set(0,-50,0);scene.add(f);d.push(f);
    await Promise.race([warmShaders(),new Promise(r=>setTimeout(r,8000))]);d.forEach(m=>scene.remove(m));}
  $('lbar').style.width='100%';$('load').classList.add('hide');requestAnimationFrame(loop);
  if(validSave(saved)){S=Object.assign(fresh(saved.fac),saved);startGame(saved.fac,true);}else{showContinue();$('title').classList.remove('hide');}}
function spawnNPCsTitle(){for(const d of NPCS){if(d.only)continue;const c=new Char(d.look);const [x,z]=d.pos;c.g.position.set(x,H(x,z),z);c.g.rotation.y=d.face??faceToStreet(x,z);c.mixer.update(rnd()*3);npcs.push({d,c,x,z,el:document.createElement('div'),mk:document.createElement('span')});}spawnWalkers();}
window.__g={renderer,openShop,openBounties,equip,get fshots(){return fshots},DF,openTree,openKeys,openTrainer,useSlot,foeDown,hurtPlayer,blk,get BIND(){return BIND},TS,gainXP,groupGuide,get S(){return S},pl,get foes(){return foes},get npcs(){return npcs},get partyChars(){return partyChars},interact,attack,skill,burstAtk,setActive,talk,keys,camS,startGame,get paused(){return paused},advDlg,toggleMap,H,blocked};
const go=()=>window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
go();

/* ---------- Equipo: armería y encargos ---------- */
function buildHero(){KIT.yo=heroKit(S.fac,S.cls,S.gen);const w=wpn();if(S.cls==='cazador'){KIT.yo.bolas=w.bolas?1:0;KIT.yo.sling=w.sling?1:0;}
  KIT.yo.skill=Object.assign({},KIT.yo.skill);
  LOOK.yo=aspectoYo();const was=partyChars.yo&&partyChars.yo.g.visible;if(partyChars.yo){partyChars.yo.dispose();delete partyChars.yo;}Object.assign(PORT,portraits({yo:LOOK.yo}));
  if(playing){ensurePartyChars();const c=partyChars.yo;c.visible=!!was;if(was){c.g.position.set(pl.x,pl.y,pl.z);c.g.rotation.y=pl.face;}refreshParty();refreshSkills();}}
let shopNPC=null;
function openShop(d){if(!d)return openPerfil();shopNPC=d;paused=true;if(document.pointerLockElement)document.exitPointerLock();drawShop();$('shopP').classList.remove('hide');}
function closeShop(){$('shopP').classList.add('hide');paused=false;}
$('shX').onclick=closeShop;
let shopTab='w';
function drawShop(){const d=shopNPC,m0=S.party[0],lvl=m0?m0.lvl:1;
  $('shT').textContent=d?d.name:'Inventario';$('shS').textContent=`${S.name} · Nivel ${lvl} · ${S.reales} reales`+(d?'':' · Compra más en el armero de la Plaza o con el rütrafe del lof');
  const w=wpn(),def=armorDef(),pc=v=>Math.round(v*100)+'%';
  const chip=(ic,v,n)=>`<div class="chip"><i>${ic}</i><div><b>${v}</b><small>${n}</small></div></div>`;
  let st=chip('⚔',m0?Math.round(atkOf(m0)):0,'Ataque')+chip('❤',m0?maxHp(m0):0,'Vida')+chip('🛡',pc(def),'Defensa')+chip('»',pc(w.spd||1),'Velocidad');
  if(w.reach)st+=chip('◎',w.reach+' m','Alcance');if(w.stun)st+=chip('💫',pc(w.stun),'Aturdir');if(w.heal&&w.heal!==1)st+=chip('✚',pc(w.heal),'Curación');
  const df=(v,t)=>Math.abs(v)<.001?'':` <em class="${v>0?'up':'dn'}">(${v>0?'+':'−'}${t(Math.abs(v))})</em>`;
  const row=(kind,id,o,stat,name)=>{const own=S.inv.includes(id),on=(kind==='w'?S.eq.w:S.eq.a)===id;const need=o.lvl||1;
    let btn;if(on)btn='<button class="opt" disabled>Equipado</button>';else if(own)btn=`<button class="ok" data-eq="${kind}:${id}">Equipar</button>`;
    else if(!d)btn='<button class="opt" disabled>No lo tienes</button>';else if(lvl<need)btn=`<button class="opt" disabled>🔒 Nivel ${need}</button>`;
    else btn=`<button class="ok" data-buy="${kind}:${id}"${S.reales<o.price?' disabled':''}>Comprar · ${o.price}</button>`;
    return `<div class="it${on?' eq':''}"${own&&!on?` data-drag="${kind}:${id}"`:''}><span class="ii">${kind==='w'?(S.cls==='cazador'?'🏹':S.cls==='hierbatero'?'🌿':'⚔'):'🧥'}</span><div class="tx"><b>${esc(name)}${on?' <small style="color:#f6d98a">(puesto)</small>':''}</b><span>${esc(o.d)}</span><div class="st">${stat}</div></div>${btn}</div>`;};
  const ws=Object.entries(WEAPONS).filter(([k,x])=>x.cls===S.cls&&(d||S.inv.includes(k)));
  const as=Object.entries(ARMORS).filter(([k,a])=>d&&!a.premio||S.inv.includes(k));
  const sg=v=>(v>=0?'+':'')+v,n0=x=>x;
  const list=shopTab==='w'?ws.map(([k,x])=>row('w',k,x,`Ataque ${sg(x.atk)}${df(x.atk-(w.atk||0),n0)} · Velocidad ${pc(x.spd)}${df(x.spd-(w.spd||1),pc)}`+(x.reach?` · Alcance ${x.reach} m${df(x.reach-(w.reach||x.reach),v=>v.toFixed(1)+' m')}`:'')+(x.stun?` · Aturde ${pc(x.stun)}`:'')+(x.heal&&x.heal!==1?` · Curación ${pc(x.heal)}`:''),wName(k,S.fac))).join('')
    :as.map(([k,a])=>row('a',k,a,`Defensa ${pc(a.def)}${df(a.def-def,pc)}`,armorName(k,S.fac))).join('');
  S.mslot=S.mslot||[null,null];
  const eqc=(ic,n,lk,k)=>`<div class="eqc${lk?' lk':''}"${k?` data-k="${k}"`:''}><div class="bx">${ic}</div>${esc(n)}</div>`;
  $('shB').innerHTML=`<div class="stats">${st}</div><div class="tabs"><button data-tab="w" class="${shopTab==='w'?'on':''}">⚔ Armas</button><button data-tab="a" class="${shopTab==='a'?'on':''}">🧥 Armaduras</button></div>`
    +(list||'<p class="sub">Todavía no tienes otras. Búscalas en el armero de la Plaza o con el rütrafe del lof.</p>')
    +`<div class="shh" style="text-align:center">Equipado · arrastra aquí un arma o armadura</div><div class="eqr" style="border:0;margin-top:2px">${eqc(S.cls==='cazador'?'🏹':S.cls==='hierbatero'?'🌿':'⚔',wName(S.eq.w,S.fac),0,'w')}${eqc('🧥',armorName(S.eq.a,S.fac),0,'a')}<div class="eqsep"></div>${S.mslot.map(id=>id?eqc(MYTHPOW[id].ic,MYTHPOW[id].n,0):eqc('🔒','Vence un mito',1)).join('')}</div>`;
  $('shB').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{shopTab=b.dataset.tab;drawShop();});
  $('shB').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const [kind,id]=b.dataset.buy.split(':');const o=kind==='w'?WEAPONS[id]:ARMORS[id];if(S.reales<o.price)return;S.reales-=o.price;S.inv.push(id);SFX.chest();equip(kind,id);});
  $('shB').querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{const [kind,id]=b.dataset.eq.split(':');equip(kind,id);});
  $('shB').querySelectorAll('[data-drag]').forEach(it=>it.onpointerdown=e=>{if(e.target.closest('button'))return;const [kind,id]=it.dataset.drag.split(':');
    const g=document.createElement('div');g.className='ghost';g.textContent=it.querySelector('.ii').textContent;document.body.append(g);
    const slot=$('shB').querySelector(`.eqc[data-k="${kind}"]`);slot&&slot.classList.add('drop');const mv=ev=>{g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px';};mv(e);
    const up=ev=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);g.remove();slot&&slot.classList.remove('drop');
      const t=document.elementFromPoint(ev.clientX,ev.clientY);const s=t&&t.closest('.eqc[data-k]');if(s&&s.dataset.k===kind)equip(kind,id);};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);e.preventDefault();});}
/* Ajustes (engranaje): música, sonidos, vibración, calidad y dificultad */
function openAj(){paused=true;if(document.pointerLockElement)document.exitPointerLock();drawAj();$('ajP').classList.remove('hide');}
function closeAj(){$('ajP').classList.add('hide');if($('menuP').classList.contains('hide'))paused=false;else refreshMenuOpts();}
function drawAj(){const sw=(k,t,ic)=>`<div class="ajt"><div class="tt">${t}</div><div class="rw"><span class="ic">${ic}</span><button class="sw${OPT[k]?' on':''}" data-sw="${k}">${OPT[k]?'SÍ':'NO'}</button></div></div>`;
  const seg=(t,ic,id,keys,names,cur)=>`<div class="ajt"><div class="tt">${t}</div><div class="rw"><span class="ic">${ic}</span><div class="seg">${keys.map((k,i)=>`<button data-${id}="${k}" class="${k===cur?'on':''}">${names[i]}</button>`).join('')}</div></div></div>`;
  $('ajB').innerHTML=`<div class="ajg">${sw('music','Música','🎵')}${sw('sfx','Sonidos','🔊')}${navigator.vibrate?sw('vib','Vibración al recibir golpes','📳'):''}`
    +seg('Calidad de imagen','🖼','q',['auto','baja','media','alta'],['Auto','Baja','Media','Alta'],QMODE)
    +seg('Dificultad','⚔','d',['facil','normal','dificil'],['Fácil','Normal','Difícil'],OPT.diff||'normal')+sensFila()+`</div><div class="ajn">Si el juego se pega en tu celular, baja la calidad de imagen.</div>`;
  sensLista($('ajB'));$('ajB').querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{const k=b.dataset.sw;OPT[k]=!OPT[k];saveOpt();if(k==='vib'&&OPT.vib)try{navigator.vibrate(80);}catch(e){}drawAj();});
  $('ajB').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{applyQuality(b.dataset.q);drawAj();});
  $('ajB').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{OPT.diff=b.dataset.d;saveOpt();drawAj();});}
$('ajX').onclick=closeAj;$('mAj').onclick=()=>openAj();
$('pAj').onpointerdown=e=>{e.stopPropagation();if(playing&&!paused)openAj();};
$('mZoom').onpointerdown=e=>{e.stopPropagation();e.preventDefault();MINISPAN=MINISPAN<250?300:150;$('mZoom').textContent=MINISPAN<250?'🔍':'🔎';};
function equip(kind,id){if(kind==='w')S.eq.w=id;else S.eq.a=id;buildHero();tone(740,.1,'triangle',.05);save();drawShop();}
function openBounties(d){paused=true;if(document.pointerLockElement)document.exitPointerLock();
  const done=S.bounties.length;info('Se busca',`${done} de ${BOUNTIES.length} encargos cumplidos · Puedes hacerlos en cualquier orden`,
    '<p>Bandidos que nadie ha podido detener. Están marcados con ★ en el mapa. Cuando pierden, se rinden y te dan la recompensa.</p>'+
    BOUNTIES.map(b=>{const ok=S.bounties.includes(b.id);return `<div class="bty${ok?' done':''}"><b>${ok?'✓ ':'★ '}${esc(b.name)}</b> · Nivel ${b.lvl} · ${b.r} reales<p>${esc(b.d)} (${ZNOM[zoneOf(b.pos[0],b.pos[1])]})</p></div>`;}).join(''));}
