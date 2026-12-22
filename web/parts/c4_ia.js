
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
/* Gorros sobre los modelos detallados, que tienen la cabeza más chica: se achican y se apoyan sobre la frente. */
const BIGOTE=(P,o)=>{for(const s of [-1,1])P.push(rp_pinta(new THREE.SphereGeometry(.05,10,6).scale(1.25,.42,.5).rotateZ(-s*.35).rotateY(s*.35).translate(s*.05,.145,.262),o.bigote));};
function vestirDetallado(root,r){const b=root.getObjectByName('head');if(!b)return;
  const pon=(k,arma)=>{if(!ROPA_GEO[k]){const P=[];arma(P);ROPA_GEO[k]=rp_junta(P);}const m=new THREE.Mesh(ROPA_GEO[k],ROPA_MAT);m.name='ropa_det';m.userData.ropa=m.userData.bordeFino=true;b.add(m);return m;};
  if(r.gorro){const m=pon('det'+r.gorro+JSON.stringify(r),P=>GORROS[r.gorro](P,r));m.scale.setScalar(.58);m.position.set(0,.41-1.94*.58,.015);}
  if(r.bigote)pon('bigote'+r.bigote,P=>BIGOTE(P,r)).userData.sinBorde=true;}
/* Soldados: el modelo de O'Higgins con otro uniforme, pelo, gorro y bigote. */
const uniforme=(casaca,vivos,pelo)=>[{h:[0,.09],sMin:.25,lMax:.5,solo:[0,.262],to:pelo,l:0},...(casaca?[{h:[.54,.74],sMin:.2,solo:[.262,1],to:casaca,l:.02}]:[]),...(vivos?[{h:[.86,1],sMin:.25,solo:[.262,1],to:vivos,l:0},{h:[0,.035],sMin:.5,lMax:.6,solo:[.262,1],to:vivos,l:0}]:[])];
const NEGRO_P=0x6a5a50,CASTANO=0xa8744c,GRIS_P=0xe4e0da,ROJO=0xe8343c,AZUL_M=0x4a5a9c;
const oficial=(esc,pluma,mas)=>Object.assign({gorro:'bicornio',c2:ORO,esc,pluma},mas);
const SOLDADOS={
  'Dragón':{model:'OHiggins',rules:uniforme(ROJO,AZUL_M,NEGRO_P),weapon:'sword',ropa:oficial(ESC_R,0xf0c04a,{bigote:0x2a2020}),h:1.82},
  figueroa:{model:'OHiggins',rules:uniforme(ROJO,AZUL_M,GRIS_P),weapon:'sword',shield:'Round_Shield',ropa:oficial(ESC_R,0xd22c34,{bigote:0xb8b2aa}),h:1.9},
  ruiz:{model:'OHiggins',rules:uniforme(ROJO,AZUL_M,CASTANO),weapon:'halberd',ropa:{gorro:'chaco',c:0xb02a33,c2:ORO,esc:ESC_R,pluma:0xf0c04a,pluma2:0xd22c34,bigote:0x4a3020},h:1.86},
  boss_patriotas:{model:'OHiggins',rules:uniforme(ROJO,AZUL_M,GRIS_P),weapon:'sword',ropa:oficial(ESC_R,0xd22c34,{bigote:0xb8b2aa}),h:3.1},
  boss_mapuche:{model:'OHiggins',rules:uniforme(ROJO,AZUL_M,NEGRO_P),weapon:'sword',shield:'Badge_Shield',ropa:oficial(ESC_R,0xf0c04a,{bigote:0x2a2020}),h:3.1},
  boss_realistas:{model:'OHiggins',rules:uniforme(0,0,NEGRO_P),weapon:'halberd',ropa:oficial(ESC_P,0x4a86ea,{bigote:0x2a2020}),h:3.1}};
const GUARDIAS={centinela:SOLDADOS['Dragón'],artillero:{...SOLDADOS['Dragón'],rules:uniforme(ROJO,AZUL_M,CASTANO),ropa:oficial(ESC_R,0xf0c04a)},
  capitan:{model:'OHiggins',rules:uniforme(0x68c8d8,0,GRIS_P),ropa:oficial(ESC_R,0xf6f2ea),h:1.85},
  maestro:{model:'OHiggins',rules:uniforme(0x8a8a98,0,GRIS_P),weapon:'sword',ropa:{bigote:0xb8b2aa},h:1.85}};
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
