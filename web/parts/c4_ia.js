
/* =========================================================
   PERSONAJES DETALLADOS (O'Higgins y Lautaro). En prueba: solo aparecen con ?personajes en el link.
   Modelos creados con Meshy (CC BY 4.0), aligerados y pintados para el juego (herramientas en herramientas/personajes/).
   Usan los mismos huesos que los demás, pero con otras medidas: por eso las animaciones se adaptan al cargar.
   ========================================================= */
const DETALLADOS=['OHiggins','Lautaro'];for(const n of DETALLADOS)ACC[n]=[];
/* Borde más delgado: con el normal se tapan los detalles de la cara y la ropa. */
const OUTLINE_FINO=OUTLINE.clone();OUTLINE_FINO.onBeforeCompile=s=>{OUTLINE.onBeforeCompile(s);s.vertexShader=s.vertexShader.replace('(0.022+dz)','(0.009+dz*.4)');};
const VER_DETALLADOS=new URLSearchParams(location.search).has('personajes');
const SUELO={OHiggins:.035,Lautaro:.018};/* para que los pies no se hundan */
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
/* Zona de prueba: los dos en la Plaza, junto a la partida, turnándose posturas para verlos moverse. */
const POSTURAS=['1H_Melee_Attack_Chop','Block','Cheer','1H_Melee_Attack_Slice_Diagonal'];
function zonaDetallados(){
  if(!VER_DETALLADOS)return;const nota='Estoy a prueba: dime si te gusta cómo me veo. (Modelo creado con Meshy, CC BY 4.0)';
  const x0=pl.x,z0=pl.z,f=pl.face,ad=[Math.sin(f),Math.cos(f)],la=[ad[1],-ad[0]];
  [['ohiggins',"Bernardo O'Higgins",{model:'OHiggins',h:1.85,weapon:'sword'},1.5],['lautaro','Lautaro',{model:'Lautaro',h:1.85,weapon:'lance'},-1.5]].forEach(([id,name,look,s],i)=>{
    const x=x0+ad[0]*4.5+la[0]*s,z=z0+ad[1]*4.5+la[1]*s,c=new Char(look);c.g.position.set(x,H(x,z),z);
    const el=document.createElement('div');el.className='lbl';el.innerHTML=`<span class="mk"></span>${esc(name)}<em>Personaje de prueba</em>`;$('labels').append(el);
    const n={d:{id:'prueba_'+id,name,role:'Personaje de prueba',pos:[x,z],look,say:nota},c,x,z,el,mk:el.querySelector('.mk')};
    n.face=c.g.rotation.y=f+Math.PI;npcs.push(n);CIRC.push([x,z,.5]);n.circ=CIRC[CIRC.length-1];
    let k=i*4;const reloj=setInterval(()=>{if(!npcs.includes(n)){clearInterval(reloj);return;}if(paused)return;if(k%2)c.play('Idle');else c.play(POSTURAS[k/2%POSTURAS.length],{once:true});k++;},2300);});}
