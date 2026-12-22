
/* =========================================================
   PERSONAJES DETALLADOS (O'Higgins y la base de los personajes mapuche). En prueba: solo aparecen con ?personajes en el link.
   Modelos creados con Meshy (CC BY 4.0), aligerados y pintados para el juego (herramientas en herramientas/personajes/).
   Usan los mismos huesos que los demás, pero con otras medidas: por eso las animaciones se adaptan al cargar.
   ========================================================= */
const DETALLADOS=['OHiggins','Mapuche'];for(const n of DETALLADOS)ACC[n]=[];
/* Borde más delgado: con el normal se tapan los detalles de la cara y la ropa. */
const OUTLINE_FINO=OUTLINE.clone();OUTLINE_FINO.onBeforeCompile=s=>{OUTLINE.onBeforeCompile(s);s.vertexShader=s.vertexShader.replace('(0.022+dz)','(0.009+dz*.4)');};
const VER_DETALLADOS=new URLSearchParams(location.search).has('personajes');
const SUELO={OHiggins:.035,Mapuche:.018};/* para que los pies no se hundan */
/* Copia las animaciones comunes: conserva los giros de cada hueso y solo ajusta el vaivén de la cadera al largo de sus piernas. */
function adaptarClips(model){
  const de=n=>MODELS.Knight.scene.getObjectByName(n),a=MODELS[model].scene.getObjectByName('hips').position,b=de('hips').position,k=a.y/b.y;const out={};
  for(const [n,c] of Object.entries(CLIPS)){const tr=[];
    for(const t of c.tracks){if(t.name==='hips.position'){const q=t.clone();for(let i=0;i<q.values.length;i+=3){q.values[i]=a.x+(q.values[i]-b.x)*k;q.values[i+1]=a.y+SUELO[model]+(q.values[i+1]-b.y)*k;q.values[i+2]=a.z+(q.values[i+2]-b.z)*k;}tr.push(q);}
      else if(t.name.endsWith('.quaternion'))tr.push(t);}
    out[n]=new THREE.AnimationClip(n,c.duration,tr);}
  return out;}
const CLIPS_DE={};
const clipDe=(model,n)=>{const C=DETALLADOS.includes(model)?(CLIPS_DE[model]||(CLIPS_DE[model]=adaptarClips(model))):CLIPS;return C[n]||C.Idle;};
const ESC_R=[0xd22c34,0xf0c04a],ESC_P=[0xf4c93a,0xf6f2ea,0x2f62c8];
/* Un mismo modelo para los personajes mapuche; cambian el color de la manta y el pelo. */
const MANTA=[.6,.8],GASTADA={h:[0,1],sMin:0,sMax:.22,lMax:.5,solo:[.35,.56]},CANAS={h:[0,1],sMin:0,sMax:.3,lMax:.2,to:0xdedbd6,l:0,solo:[0,.35],no:[.19,.155,.31,.19]};/* solo: franja de la textura; no: los ojos no se tocan */
const MAPUCHES={weychafe:{model:'Mapuche',weapon:'lance',h:1.84},
  toki:{model:'Mapuche',rules:[{h:MANTA,to:0xd8383c,l:0,sMin:.06},{...GASTADA,to:0xd8383c,l:0}],weapon:'lance',h:1.95},
  lonko:{model:'Mapuche',rules:[{h:MANTA,to:0x6a6460,l:.02,sMin:.06},{...GASTADA,to:0x6a6460,l:.02},CANAS],h:1.85},
  werken:{model:'Mapuche',rules:[{h:MANTA,to:0x58d890,l:.06,sMin:.06},{...GASTADA,to:0x58d890,l:.06}],h:1.78},
  rutrafe:{model:'Mapuche',rules:[{h:MANTA,to:0xe09050,l:.03,sMin:.06},{...GASTADA,to:0xe09050,l:.03}],h:1.82},
  kimche:{model:'Mapuche',rules:[{h:MANTA,to:0xa878e0,l:.04,sMin:.06},{...GASTADA,to:0xa878e0,l:.04},CANAS],h:1.76},
  palife:{model:'Mapuche',rules:[{h:MANTA,to:0xe0a030,l:0,sMin:.06},{...GASTADA,to:0xe0a030,l:0}],weapon:'stick',h:1.8}};
/* ---------- Gorros con forma de sombrero de verdad ----------
   Medidas de la cabeza detallada (frente a .36 de alto, radio .28). En los personajes KayKit se agrandan (ver vestir). */
const sup=(nu,nv,f)=>{const g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,v=new THREE.Vector3();for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){f(i/nu,1-j/nv,v);p.setXYZ(j*(nu+1)+i,v.x,v.y,v.z);}g.computeVertexNormals();return g;};
const tubo=(pts,r,n=40,cerrado=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),cerrado),n,r,5,cerrado);
const aro=(rx,rz,y,r)=>new THREE.TorusGeometry(1,r/rx,6,40).rotateX(Math.PI/2).scale(rx,rx,rz).translate(0,y,0);
/* fieltro: el color se aclara hacia arriba y varía apenas, como paño gastado */
const pano=(col,y0,y1,k=.35)=>{const c=new THREE.Color(col),o=new THREE.Color();let n=0;return (p,i)=>{const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3;n=(n*73+19)%97;return o.copy(c).multiplyScalar(1-k/2+k*clamp((y-y0)/(y1-y0),0,1)+(n/97-.5)*.05);};};
const FIELTRO=0x3a3640,CUERO=0x2c2220,DORADO=0xd9a232,LATON=0xe6b548;
function roseta(P,cols,x,y,z,ry,r=.05){cols.forEach((c,i)=>{const R=r*(1-i*.3),g=sup(28,1,(u,v,o)=>{const a=u*6.2832,k=v?R:0;o.set(Math.cos(a)*k,Math.sin(a)*k,(v?Math.cos(a*14)*.005:.006)+i*.007);});P.push(rp_pinta(g.rotateY(ry).translate(x,y,z),c));});
  P.push(rp_pinta(new THREE.SphereGeometry(r*.2,8,6).translate(0,0,cols.length*.008+.004).rotateY(ry).translate(x,y,z),LATON));}
/* penacho de plumas: barbas finas alrededor de un tallo que se curva */
function penacho(P,x,y,z,h,c1,c2){const n=9;for(let i=0;i<n;i++){const t=i/(n-1),r=.034*Math.sin(.5+t*2.2)+.006;for(let k=0;k<5;k++){const a=k*1.2566+i*.7;P.push(rp_pinta(new THREE.ConeGeometry(r*.75,h*.3,4).rotateZ(-Math.cos(a)*.35).rotateX(Math.sin(a)*.35).translate(x+Math.cos(a)*r*.6,y+h*(.12+t*.82),z+Math.sin(a)*r*.6-t*t*h*.16),t<.45?c2:c1));}}}
const GORROS_DET={
  bicornio(P,o){ // dos alas de fieltro levantadas que se juntan en las puntas
    const L=.47,borde=(l,u,v,q)=>{const s=u*2-1,k=1-s*s,h=(l>0?.2:.28)*Math.pow(k,.8)+.055;
      q.set(L*s,.345-.035*s*s+h*v,l*(.012+(.318+.05*v*v)*Math.pow(k,.72)));return q;};
    P.push(rp_pinta(new THREE.SphereGeometry(1,24,8,0,6.2832,0,1.5708).scale(.285,.3,.3).translate(0,.35,-.005),pano(FIELTRO,.3,.6)));
    const q=new THREE.Vector3();
    for(const l of [1,-1]){P.push(rp_pinta(sup(36,5,(u,v,w)=>borde(l,l>0?u:1-u,v,w)),pano(FIELTRO,.3,.62,.5)));
      P.push(rp_pinta(sup(36,1,(u,v,w)=>{borde(l,u,1,w);w.y+=(v-.75)*.032;w.z+=l*.006;}),o.c2===NEGRO?FIELTRO:DORADO));
      const pts=[];for(let i=0;i<=24;i++){borde(l,i/24,1,q);pts.push([q.x,q.y+.008,q.z]);}P.push(rp_pinta(tubo(pts,.009,48),CUERO));}
    P.push(rp_pinta(aro(.283,.3,.352,.014),CUERO));
    borde(1,.67,.55,q);const ry=.42,Z=q.z+.012;roseta(P,o.esc,q.x,q.y,Z,ry,.052);
    borde(1,.67,1,q);P.push(rp_pinta(new THREE.BoxGeometry(.016,.1,.006).rotateY(ry).translate(q.x,q.y-.045,q.z+.008),DORADO));
    penacho(P,q.x,q.y-.05,q.z-.02,.2,o.pluma,o.pluma2??o.pluma);
    for(const s of [-1,1])for(let i=0;i<5;i++)P.push(rp_pinta(new THREE.CylinderGeometry(.004,.006,.05,4).translate(s*(L-.004)+(i-2)*.007,.29,(i%2)*.008),DORADO));},
  chaco(P,o){ // copa de paño más ancha arriba, visera de cuero, chapa de latón y cordones
    const r=v=>.292-.012*Math.sin(v*3.14)+.03*v;
    P.push(rp_pinta(sup(36,6,(u,v,w)=>{const a=u*6.2832;w.set(Math.sin(a)*r(v),.335+v*.3,Math.cos(a)*r(v)*1.05);}),pano(o.c,.33,.64,.3)));
    P.push(rp_pinta(new THREE.CylinderGeometry(.318,.322,.012,36).scale(1,1,1.05).translate(0,.636,0),CUERO),rp_pinta(aro(.324,.34,.625,.012),CUERO),rp_pinta(aro(.32,.336,.592,.009),DORADO),rp_pinta(aro(.296,.311,.35,.017),CUERO));
    P.push(rp_pinta(sup(24,4,(u,v,w)=>{v=1-v;const a=(u-.5)*2.5,k=Math.cos(a*1.2566);w.set(Math.sin(a)*(.295+.1*v*k),.345-(.02+.045*v)*k*v-.0*v,Math.cos(a)*(.31+.125*v*k));}),CUERO));
    const vis=[];for(let i=0;i<=16;i++){const a=(i/16-.5)*2.5,k=Math.cos(a*1.2566);vis.push([Math.sin(a)*(.295+.1*k),.345-.065*k,Math.cos(a)*(.31+.125*k)]);}P.push(rp_pinta(tubo(vis,.006),DORADO));
    P.push(rp_pinta(new THREE.SphereGeometry(.062,14,8).scale(1,1.1,.22).translate(0,.44,.318),LATON),rp_pinta(new THREE.TorusGeometry(.05,.006,5,20).scale(1,1.1,1).translate(0,.44,.33),DORADO));
    roseta(P,o.esc,0,.565,.337,0,.044);penacho(P,0,.6,.325,.19,o.pluma,o.pluma2);
    for(const [d,c] of [[.1,BLANCO],[.135,BLANCO]]){const pts=[];for(let i=0;i<=12;i++){const t=i/12,a=(t-.5)*3.1,y=.58-d*Math.sin(t*3.1416),R=r((y-.335)/.3)+.01;pts.push([Math.sin(a)*R,y,Math.cos(a)*R*1.05]);}P.push(rp_pinta(tubo(pts,.0085),c));}
    for(const y of [.55,.47])P.push(rp_pinta(new THREE.SphereGeometry(.017,8,6).translate(.325,y,.01),BLANCO));P.push(rp_pinta(new THREE.CylinderGeometry(.007,.02,.075,8).translate(.325,.42,.01),BLANCO));},
  birretina(P,o){ // gorra alta de granadero: frente rígido bordado, manga de paño que cae hacia atrás y vuelta de piel
    const alto=a=>.37*Math.pow(Math.max(0,Math.cos(a*1.35)),.7);
    const fr=(u,v,w)=>{const a=(u-.5)*2.1;w.set(Math.sin(a)*(.31-.09*v*v),.345+alto(a)*v+.02,Math.cos(a)*(.325-.06*v*v));return w;},q=new THREE.Vector3();
    P.push(rp_pinta(sup(36,8,fr),pano(o.c,.33,.7,.3)));
    for(const [k,r] of [[1,.013],[.86,.005]]){const pts=[];for(let i=0;i<=28;i++){fr(.5+(i/28-.5)*k,k,q);pts.push([q.x,q.y,q.z+.004]);}P.push(rp_pinta(tubo(pts,r,60),DORADO));}
    P.push(rp_pinta(sup(28,8,(u,v,w)=>{const a=-u*6.2832,R=.29*Math.pow(1-v,.62)+.004;w.set(-Math.sin(a)*R,.345+v*.31,Math.cos(a)*R*1.03-v*v*.1);}),pano(o.c,.33,.68,.45)));
    for(const a of [1.9,3.1416,4.38]){const pts=[];for(let i=0;i<=10;i++){const v=i/10,R=.29*Math.pow(1-v,.62)+.008;pts.push([Math.sin(a)*R,.345+v*.31,Math.cos(a)*R*1.03-v*v*.1]);}P.push(rp_pinta(tubo(pts,.007,20),DORADO));}
    P.push(rp_pinta(aro(.297,.312,.362,.026),pano(CUERO,.33,.39,.5)),rp_pinta(aro(.303,.318,.392,.007),DORADO));
    roseta(P,o.esc,0,.5,.32,0,.056);penacho(P,0,.68,.24,.17,o.pluma,o.pluma2);}
};
/* Barba: una malla que sigue la forma de la cara, más gruesa en el mentón, con mechones. */
const CARA={};
function radioCara(model){if(CARA[model])return CARA[model];let m;const s=MODELS[model].scene;s.updateMatrixWorld(true);s.traverse(o=>{if(o.isSkinnedMesh)m=o;});
  const hb=m.skeleton.bones.findIndex(b=>b.name==='head'),M=new THREE.Matrix4().multiplyMatrices(m.skeleton.boneInverses[hb],m.bindMatrix),p=m.geometry.attributes.position,ix=m.geometry.index,T=[];
  const v=k=>new THREE.Vector3().fromBufferAttribute(p,ix.getX(k)).applyMatrix4(M);
  for(let i=0;i<ix.count;i+=3){const t=[v(i),v(i+1),v(i+2)];if(t.every(q=>q.y>-.08&&q.y<.32&&Math.abs(q.x)<.32&&q.length()<.5))T.push(t);}
  const R=new THREE.Ray(),q=new THREE.Vector3();
  return CARA[model]=(a,y)=>{R.origin.set(0,y,0);R.direction.set(Math.sin(a),0,Math.cos(a));let d=0;for(const t of T)if(R.intersectTriangle(t[0],t[1],t[2],false,q))d=Math.max(d,q.distanceTo(R.origin));return d||.2;};}
function barba(P,col,model){const cara=radioCara(model),c=new THREE.Color(col),o=new THREE.Color(),nu=44,nv=15,A=1.62;
  const arriba=a=>{const s=Math.abs(a);return s<.32?.142-.03*s:s<.95?.132-.045*Math.sin((s-.32)/.63*1.5708)+.0*s:.087+.125*Math.min(1,(s-.95)/.5);};
  const g=sup(nu,nv,(u,v,w)=>{const a=(u-.5)*2*A,y1=arriba(a),y0=-.055*Math.max(0,Math.cos(a*.9))+.01,y=y0+(y1-y0)*v,r=cara(a,Math.max(y,.028));
    const orilla=Math.min(v*6,(1-v)*5,(1-Math.abs(u*2-1))*9,1),bx=Math.sin(a)*r,boca=Math.hypot(bx/.062,(y-.098)/.019)-1,m=Math.min(orilla,clamp(boca*1.6,-.6,1));
    const mechon=(Math.sin(a*31+Math.sin(y*47)*1.6)+Math.sin(a*53-y*70)*.7)*.003,e=-.01+m*(.03+.016*(1-v)*Math.max(0,Math.cos(a)))+(m>0?mechon*m:0),R=r+e-(y<.028?(.028-y)*.9:0);w.set(Math.sin(a)*R,y,Math.cos(a)*R);});
  let n=0;P.push(rp_pinta(g,(p,i)=>{const x=p.getX(i),z=p.getZ(i);n=(n*31+7)%53;return o.copy(c).multiplyScalar(.88+.12*Math.sin(Math.atan2(x,z)*31+Math.sin(p.getY(i)*47)*1.6)+(n/53-.5)*.14);}));}
function colgarDetalle(b,k,arma){if(!ROPA_GEO[k]){const P=[];arma(P);ROPA_GEO[k]=rp_junta(P);}const m=new THREE.Mesh(ROPA_GEO[k],ROPA_MAT);m.name='ropa_det';m.userData.ropa=m.userData.bordeFino=true;b.add(m);return m;}
function vestirDetallado(root,r,model){const b=root.getObjectByName('head');if(!b)return;
  if(GORROS_DET[r.gorro])colgarDetalle(b,'det'+JSON.stringify(r),P=>GORROS_DET[r.gorro](P,r));
  if(r.barba)colgarDetalle(b,'barba'+model+r.barba,P=>barba(P,r.barba,model)).userData.sinBorde=true;}
/* En prueba: los mismos gorros en los personajes comunes, agrandados a su cabeza. */
const gorroNuevo=r=>VER_DETALLADOS&&!!GORROS_DET[r.gorro];
function gorroGrande(b,r){const m=colgarDetalle(b,'det'+JSON.stringify(r),P=>GORROS_DET[r.gorro](P,r));m.scale.setScalar(1.95);m.position.y=.7-.35*1.95;}
/* Soldados: el modelo de O'Higgins con otro uniforme, pelo, gorro y bigote. */
const uniforme=(casaca,vivos,pelo)=>[{h:[0,.09],sMin:.25,lMax:.5,solo:[0,.262],to:pelo,l:0,no:[.225,.165,.28,.2135]}/* la nariz no se tiñe */,...(casaca?[{h:[.54,.74],sMin:.2,solo:[.262,1],to:casaca,l:.02}]:[]),...(vivos?[{h:[.86,1],sMin:.25,solo:[.262,1],to:vivos,l:0},{h:[0,.035],sMin:.5,lMax:.6,solo:[.262,1],to:vivos,l:0}]:[])];
const NEGRO_P=0x6a5a50,CASTANO=0xa8744c,GRIS_P=0xe4e0da,ROJO=0xe8343c,AZUL_M=0x4a5a9c;
const oficial=(esc,pluma,mas)=>Object.assign({gorro:'bicornio',c2:ORO,esc,pluma},mas);
const SOLDADOS={
  'Dragón':{model:'OHiggins',rules:uniforme(ROJO,AZUL_M,NEGRO_P),weapon:'sword',ropa:oficial(ESC_R,0xf0c04a,{barba:0x2a2020}),h:1.82},
  figueroa:{model:'OHiggins',rules:uniforme(ROJO,AZUL_M,GRIS_P),weapon:'sword',shield:'Round_Shield',ropa:oficial(ESC_R,0xd22c34,{barba:0xb8b2aa}),h:1.9},
  ruiz:{model:'OHiggins',rules:uniforme(ROJO,AZUL_M,CASTANO),weapon:'halberd',ropa:{gorro:'chaco',c:0xb02a33,c2:ORO,esc:ESC_R,pluma:0xf0c04a,pluma2:0xd22c34,barba:0x4a3020},h:1.86},
  boss_patriotas:{model:'OHiggins',rules:uniforme(ROJO,AZUL_M,GRIS_P),weapon:'sword',ropa:oficial(ESC_R,0xd22c34,{barba:0xb8b2aa}),h:3.1},
  boss_mapuche:{model:'OHiggins',rules:uniforme(ROJO,AZUL_M,NEGRO_P),weapon:'sword',shield:'Badge_Shield',ropa:oficial(ESC_R,0xf0c04a,{barba:0x2a2020}),h:3.1},
  boss_realistas:{model:'OHiggins',rules:uniforme(0,0,NEGRO_P),weapon:'halberd',ropa:oficial(ESC_P,0x4a86ea,{barba:0x2a2020}),h:3.1}};
const GUARDIAS={centinela:SOLDADOS['Dragón'],artillero:{...SOLDADOS['Dragón'],rules:uniforme(ROJO,AZUL_M,CASTANO),ropa:oficial(ESC_R,0xf0c04a)},
  capitan:{model:'OHiggins',rules:uniforme(0x68c8d8,0,GRIS_P),ropa:oficial(ESC_R,0xf6f2ea),h:1.85},
  maestro:{model:'OHiggins',rules:uniforme(0x8a8a98,0,GRIS_P),weapon:'sword',ropa:{barba:0xb8b2aa},h:1.85}};
function usarDetallados(){if(!VER_DETALLADOS)return;
  const poner=(o,n)=>{for(const k in o)delete o[k];Object.assign(o,n);};
  poner(LOOK.weychafe,MAPUCHES.weychafe);poner(LOOK.toki,MAPUCHES.toki);poner(NPCS.find(n=>n.id==='lonko').look,MAPUCHES.lonko);
  LOOK['mito_Dragón']={...LOOK['Dragón']};/* El Cherufe no es un soldado: conserva su cuerpo hasta tener uno propio */
  for(const k in SOLDADOS)poner(LOOK[k],SOLDADOS[k]);
  for(const [k,l] of Object.entries({...GUARDIAS,mapuche:MAPUCHES.werken,werken2:MAPUCHES.werken,rutrafe:MAPUCHES.rutrafe,kimche:MAPUCHES.kimche,palife:MAPUCHES.palife})){const n=NPCS.find(n=>n.id===k);if(n)n.look=l;}}
/* Zona de prueba: todos en la Plaza, junto a la partida, turnándose posturas para verlos moverse. */
const POSTURAS=['1H_Melee_Attack_Chop','Block','Cheer','1H_Melee_Attack_Slice_Diagonal'];
function zonaDetallados(){
  if(!VER_DETALLADOS)return;const nota='Estoy a prueba: dime si te gusta cómo me veo. (Modelo creado con Meshy, CC BY 4.0)';
  const x0=pl.x,z0=pl.z,f=pl.face,ad=[Math.sin(f),Math.cos(f)],la=[ad[1],-ad[0]];
  [['ohiggins',"Bernardo O'Higgins",{model:'OHiggins',h:1.85,weapon:'sword'},4.2],['weychafe','El weychafe',MAPUCHES.weychafe,1.4],['toki','El toki',MAPUCHES.toki,-1.4],['lonko','El lonko',MAPUCHES.lonko,-4.2]].forEach(([id,name,look,s],i)=>{
    const x=x0+ad[0]*4.5+la[0]*s,z=z0+ad[1]*4.5+la[1]*s,c=new Char(look);c.g.position.set(x,H(x,z),z);
    const el=document.createElement('div');el.className='lbl';el.innerHTML=`<span class="mk"></span>${esc(name)}<em>Personaje de prueba</em>`;$('labels').append(el);
    const n={d:{id:'prueba_'+id,name,role:'Personaje de prueba',pos:[x,z],look,say:nota},c,x,z,el,mk:el.querySelector('.mk')};
    n.face=c.g.rotation.y=f+Math.PI;npcs.push(n);CIRC.push([x,z,.5]);n.circ=CIRC[CIRC.length-1];
    let k=i*4;const reloj=setInterval(()=>{if(!npcs.includes(n)){clearInterval(reloj);return;}if(paused)return;if(k%2)c.play('Idle');else c.play(POSTURAS[k/2%POSTURAS.length],{once:true});k++;},2300);});}
