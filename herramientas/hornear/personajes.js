// Copia los personajes de la web para Godot: cada vecino, rival y mito ya armado, las piezas para vestir al jugador,
// los huesos y las animaciones con los brazos, el arco, trepar y planear ya calculados. Lo convierte personajes.gd.
const N=require('./navegador.js'),fs=require('fs');
// lo que sigue corre dentro del juego web
const DENTRO=`(async()=>{
usarLisos();
const bin=[];let tam=0;const pone=(A,T)=>{const a=T?T.from(A):A,b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),r=[tam,a.length];bin.push(b.slice());tam+=b.length;if(tam%4){const f=4-tam%4;bin.push(new Uint8Array(f));tam+=f;}return r;};
const sube=async(n,b)=>{await fetch('/'+n,{method:'POST',body:b});};
const HUESO=['hips','spine','chest','upperarml','lowerarml','wristl','handl','handslotl','upperarmr','lowerarmr','wristr','handr','handslotr','head','upperlegl','lowerlegl','footl','toesl','upperlegr','lowerlegr','footr','toesr'];
const col=c=>[c.r,c.g,c.b];
const EXTRA=ch=>{const o={};if(ch.arco){const u=ch.arco.userData;Object.assign(o,{arco:ch.arco,arco_palo:u.palo,arco_1:u.c1,arco_2:u.c2,arco_flecha:u.fl});}
  if(ch.giro){o.giro=ch.giro;ch.giro.children.forEach((m,i)=>o['giro_'+i]=m);}return o;};
/* huesos con su lugar de nacimiento, en medidas del modelo */
function esqueleto(ch){let sk;ch.root.traverse(o=>{if(!sk&&o.isSkinnedMesh)sk=o.skeleton;});ch.root.position.set(0,0,0);ch.root.rotation.set(0,0,0);ch.root.scale.setScalar(1);ch.g.position.set(0,0,0);ch.g.rotation.set(0,0,0);
  const L=HUESO.map(n=>{const i=sk.bones.findIndex(b=>b.name===n);return{n,o:sk.bones[i],m:sk.boneInverses[i].clone().invert()};}),por=new Map(L.map(h=>[h.o,h]));
  if(ch.arco)ch.arco.userData.tensar(ARCO.cuerda-.1,true);const E=EXTRA(ch);for(const n in E){const o=E[n];o.updateMatrix();let p=o.parent,m=o.matrix.clone();while(!por.has(p)){p.updateMatrix();m.premultiply(p.matrix);p=p.parent;}m.premultiply(por.get(p).m);const h={n,o,m};L.push(h);por.set(o,h);}
  for(const h of L){let p=h.o.parent;while(p&&!por.has(p))p=p.parent;h.p=p?L.indexOf(por.get(p)):-1;}return{L,por,sk};}
/* junta todas las mallas en una, en la pose de nacimiento. salta: nombres que no van */
function unir(ch,E,{sin=()=>false,ex=false}={}){const P=[],No=[],C=[],U=[],B=[],W=[],I=[],v=vec3(),n=vec3(),nm=new THREE.Matrix3();let cara=null;const visto=new Set();
  const visible=o=>{while(o&&o!==ch.root){if(!o.visible)return false;o=o.parent;}return true;};
  ch.root.traverse(o=>{if(!o.isMesh||o.material===OUTLINE||o.material===OUTLINE_FINO||!visible(o)||sin(o)||o.material.transparent)return;const g=o.geometry,A=g.attributes,base=P.length/3,N=A.position.count,mc=o.material.color||new THREE.Color(1,1,1),luz=o.material.isMeshBasicMaterial&&o.material!==CUERDA?0:1;
    let M=null,hb=0;if(!o.isSkinnedMesh){let p=o,m=new THREE.Matrix4();while(!E.por.has(p)){p.updateMatrix();m.premultiply(p.matrix);p=p.parent;}const h=E.por.get(p);m.premultiply(h.m);M=m;hb=E.L.indexOf(h);nm.getNormalMatrix(M);}
    if(o.material.map){if(o.name!=='cara')throw new Error('textura en '+o.name);cara=o.material.map.image;}
    const id=o.isSkinnedMesh?o.skeleton.bones.map(b=>{let h=E.por.get(b);while(!h&&b){b=b.parent;h=E.por.get(b);}return h?E.L.indexOf(h):0;}):null;
    for(let i=0;i<N;i++){v.fromBufferAttribute(A.position,i);n.fromBufferAttribute(A.normal,i);if(M){v.applyMatrix4(M);n.applyMatrix3(nm).normalize();}P.push(v.x,v.y,v.z);No.push(n.x,n.y,n.z);
      const c=A.color?[A.color.getX(i),A.color.getY(i),A.color.getZ(i)]:[1,1,1];C.push(c[0]*mc.r,c[1]*mc.g,c[2]*mc.b,luz);if(o.material.map)U.push(A.uv.getX(i),1-A.uv.getY(i));else U.push(-1,-1);
      if(id){for(let k=0;k<4;k++){B.push(id[A.skinIndex.array[i*4+k]]);W.push(A.skinWeight.array[i*4+k]);}}else{B.push(hb,0,0,0);W.push(1,0,0,0);}}
    const x=g.index;for(let i=0;i<(x?x.count:N);i++)I.push(base+(x?x.getX(i):i));});return{P,N:No,C,U,B,W,I,cara};}
/* une los puntos iguales; con lado>0 también los que caen en el mismo cubito y tienen el mismo color */
function soldar(m,lado){const n=m.P.length/3,M=new Map(),de=new Uint32Array(n),pri=[];for(let i=0;i<n;i++){let k='';for(let q=0;q<3;q++)k+=Math.floor(m.P[i*3+q]/lado+.5)+',';for(let q=0;q<m.K;q++)k+=Math.round(m.C[i*m.K+q]*(m.K===4?12:40))+',';if(m.U[i*2]>=0)k+='u'+Math.round(m.U[i*2]*3);
    if(m.B)k+=m.B[i*4]+',';if(m.K!==4)for(let q=0;q<3;q++)k+=Math.round(m.N[i*3+q]*.9);let j=M.get(k);if(j===undefined){M.set(k,j=pri.length);pri.push(i);}de[i]=j;}
  const o={K:m.K,P:[],N:[],C:[],U:[],B:m.B&&[],W:m.W&&[],I:[]},c=pri.length,ps=new Float64Array(c*3),ns=new Float64Array(c*3),us=new Float64Array(c*2),ct=new Uint32Array(c);
  for(let i=0;i<n;i++){const j=de[i];ct[j]++;for(let q=0;q<3;q++){ps[j*3+q]+=m.P[i*3+q];ns[j*3+q]+=m.N[i*3+q];}us[j*2]+=m.U[i*2];us[j*2+1]+=m.U[i*2+1];}
  for(let j=0;j<c;j++){const i=pri[j],l=Math.hypot(ns[j*3],ns[j*3+1],ns[j*3+2]);for(let q=0;q<3;q++){o.P.push(ps[j*3+q]/ct[j]);o.N.push(l>1e-4?ns[j*3+q]/l:m.N[i*3+q]);}o.U.push(us[j*2]/ct[j],us[j*2+1]/ct[j]);for(let q=0;q<m.K;q++)o.C.push(m.C[i*m.K+q]);if(m.B)for(let q=0;q<4;q++){o.B.push(m.B[i*4+q]);o.W.push(m.W[i*4+q]);}}
  for(let i=0;i<m.I.length;i+=3){const a=de[m.I[i]],b=de[m.I[i+1]],d=de[m.I[i+2]];if(a!==b&&b!==d&&a!==d)o.I.push(a,b,d);}return o;}
const guarda=m=>{const r={P:pone(m.P,Float32Array),N:pone(m.N,Float32Array),C:pone(m.C,Float32Array),K:m.K,U:pone(m.U,Float32Array),I:pone(m.I,Uint32Array)};if(m.B){r.B=pone(m.B,Int32Array);r.W=pone(m.W,Float32Array);}if(m.S)r.S=pone(m.S,Int32Array);return r;};
const S={looks:{},caras:0,tipos:{},anim:[],clips:{}};
const tipoDe=d=>{const w=d.weapon||'';return w==='bow'?'arco':w==='bolas'?'bolas':w==='honda'?'honda':(/lance|staff|stick|halberd/.test(w)?'palo':/sword|axe/.test(w)?'filo':'nada')+(d.shield?'_escudo':'');};
const CARAS_=new Map(),MALLAS=new Map();
const png=c=>new Promise(r=>c.toBlob(r,'image/png'));
async function look(k,d){const ch=new Char(d);ch.mixer.stopAllAction();const t=tipoDe(d),r={h:d.h,esc:d.h/(d.mito?2.2:ALTO_LISO),tipo:t,mito:d.mito||''};
  if(d.mito&&d.mito!=='cherufe'){const g=ch.root.getObjectByName('mito').geometry,B=BICHOS[d.mito],A=geoLiso('mito'+d.mito,()=>0).attributes,m={K:4,P:[...A.position.array],N:[...A.normal.array],C:[],U:[],I:[]},c=A.color.array;for(let i=0;i<A.position.count;i++){m.C.push(c[i*3],c[i*3+1],c[i*3+2],1);m.U.push(-1,-1);m.I.push(i);}r.malla=guarda(soldar(m,.001));S.looks[k]=r;ch.dispose();return;}
  const E=esqueleto(ch),m=unir(ch,E);m.K=4;const cerca=(d.cal||1)>.7;const s=soldar(m,cerca?.026:.034);r.malla=guarda(s);r.v=s.P.length/3;r.t=s.I.length/3;
  if(m.cara){let i=CARAS_.get(m.cara);if(i===undefined){CARAS_.set(m.cara,i=S.caras++);const L=cerca?512:256,c=document.createElement('canvas');c.width=c.height=L;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(m.cara,0,0,L,L);await sube('cara_'+i+'.png',await png(c));}r.cara=i;}
  S.looks[k]=r;ch.dispose();}
const D={};for(const k in LOOK)if(LOOK[k].liso||LOOK[k].mito)D[k]=LOOK[k];for(const n of NPCS)if(n.look&&n.look.liso)D['npc_'+n.id]=n.look;WALK_LOOKS.forEach((l,i)=>D['paseo_'+i]=l);WALKERS.filter(p=>p[2]).forEach((p,i)=>D['lof_'+i]=p[2]);
if(!window.SOLO)for(const k in D)await look(k,D[k]);
/* ---------- Animaciones por tipo de arma ---------- */
const DEF={nada:{},filo:{weapon:'sword'},palo:{weapon:'stick'},filo_escudo:{weapon:'sword',shield:'Round_Shield'},palo_escudo:{weapon:'lance',shield:'Round_Shield'},nada_escudo:{shield:'Round_Shield'},arco:{weapon:'bow'},bolas:{weapon:'bolas'},honda:{weapon:'honda'}};
const FPS=30,CICLO=/^(Idle|Unarmed_Idle|Walking|Running|Jump_Idle|Sit_Floor_Idle|Sit_Chair_Idle|Trepar|Planear)/,yaA=new Map();
for(const t in DEF){const ch=new Char({model:'Vecino',h:ALTO_LISO,cal:.42,noCape:true,...DEF[t],liso:WALK_LOOKS[1].liso});const E=esqueleto(ch);S.tipos[t]={huesos:E.L.map(h=>({n:h.n,p:h.p,m:h.m.toArray()})),clips:{}};
  const nombres=[...Object.keys(CLIPS),'Trepar','Planear',...(t==='arco'?['Tiro_Arco','Tiro_Arco_Alto','Tiro_Arco_Fuerte']:t==='bolas'||t==='honda'?['Tiro_Giro','Tiro_Giro_Largo']:[])];
  for(const n of nombres){const mov=n==='Trepar'||n==='Planear',real=n==='Trepar'?'Idle':n==='Planear'?'Jump_Idle':n,ciclo=CICLO.test(n),dur=n==='Trepar'?1:n==='Planear'?Math.PI/2:POSES[n]?POSES[n].d:clipDe('Vecino',n).duration,F=Math.max(2,Math.round(dur*FPS)+1),dt=dur/(F-1),Q=[];
    if(ch.guard)soltarPose(ch);if(ch.gm&&ch.gm.size){for(const [b,q] of ch.gm)b.quaternion.copy(q);ch.gm.clear();}if(ch.rel)tensar(ch);
    ch.mixer.stopAllAction();ch.mixer.time=0;ch.cur=null;ch.lock=0;ch.pose=null;ch.pw=0;ch.mov=null;ch.br.nuevo=0;ch.br.w=ch.br.wl=0;Object.assign(ch.br.cur,BRAZOS_EN.Idle);ch.ga=0;
    if(!ciclo){ch.play('Idle');ch.update(0);ch.mixer.stopAllAction();ch.cur=null;}
    ch.play(real,{once:!ciclo,fade:0});ch.mov=mov?n:null;const vu=Math.max(1,Math.round(dur*1.9/6.2832));
    for(let i=0;i<F;i++){ch.br.t=(ciclo?i/(F-1)*vu*6.2832:i*dt*1.9)/1.9;if(mov){ch.fase=i/(F-1)*6.2832;T=i/(F-1)*Math.PI/2;}
      const paso1=i===0?0:mov?0:dt;if(ciclo&&!mov){/* sin arrastre entre vueltas: se fija el tiempo */if(ch.rel)tensar(ch);ch.cur.time=Math.min(i*dt,dur-1e-4);ch.update(0);}else ch.update(paso1);
      ch.g.updateMatrixWorld(true);for(const h of E.L){let m=h.o.matrix.clone(),p=h.o.parent;while(p&&!E.por.has(p)&&p!==ch.root.parent){m.premultiply(p.matrix);p=p.parent;}const a=vec3(),q=new THREE.Quaternion(),s=vec3();if(h.o.visible===false)m.scale(vec3(.001,.001,.001));m.decompose(a,q,s);Q.push(a.x,a.y,a.z,q.x,q.y,q.z,q.w,s.x,s.y,s.z);}}
    let hs=0;const f=Float32Array.from(Q);for(const x of f)hs=(hs*31+Math.round(x*2000))|0;const cl=n+hs+'_'+E.L.length;let id=yaA.get(cl);if(id===undefined){yaA.set(cl,id=S.anim.length);S.anim.push({n,F,dur,ciclo:ciclo?1:0,h:E.L.length,d:pone(f)});}S.tipos[t].clips[n]=id;}
  ch.dispose();}
/* ---------- Piezas del jugador: cada punto guarda de qué color depende (S) y cómo (color = elegido x A + B) ---------- */
const P0=0x707070,P1=0xb0b0b0,lin=h=>new THREE.Color(h).r,DP=lin(P1)-lin(P0),PZ_={};
function ajustar(args,hacer){/* hacer({arg:color}) -> malla {P,N,C(rgb),U,B,W,I} */const b=Object.fromEntries(args.map(a=>[a,P0])),m0=hacer(b),n=m0.P.length/3,A=new Float32Array(n*3),S_=new Int32Array(n).fill(-1);
  args.forEach((a,i)=>{const m=hacer({...b,[a]:P1});if(m.C.length!==m0.C.length)throw new Error('pieza cambia con '+a);for(let j=0;j<n;j++){let d=0;for(let q=0;q<3;q++)d=Math.max(d,Math.abs(m.C[j*3+q]-m0.C[j*3+q]));if(d>.004){S_[j]=i;for(let q=0;q<3;q++)A[j*3+q]=(m.C[j*3+q]-m0.C[j*3+q])/DP;}}});
  const C=[];for(let j=0;j<n;j++){C.push(S_[j]);for(let q=0;q<3;q++)C.push(A[j*3+q]);for(let q=0;q<3;q++){const x=S_[j]<0?m0.C[j*3+q]:m0.C[j*3+q]-A[j*3+q]*lin(P0);C.push(Math.abs(x)<.008?0:x);}}
  return{...m0,C,K:7};}
const deGeo=(g,mc=[1,1,1])=>{const a=g.attributes,n=a.position.count,C=[],U=[];for(let i=0;i<n;i++){C.push((a.color?a.color.getX(i):1)*mc[0],(a.color?a.color.getY(i):1)*mc[1],(a.color?a.color.getZ(i):1)*mc[2]);U.push(-1,-1);}const I=[];for(let i=0;i<(g.index?g.index.count:n);i++)I.push(g.index?g.index.getX(i):i);return{P:[...a.position.array],N:[...a.normal.array],C,U,I};};
const esColor=(k,v)=>typeof v==='number'&&(v>=4096||/^c\\d?$/.test(k));
function mete(cl,args,hacer,lado=.016){if(PZ_[cl])return;const c0=CAL;CAL=window.CALJ||.7;try{const m=soldar(ajustar(args,hacer),lado);PZ_[cl]={args,...guarda(m),v:m.P.length/3,t:m.I.length/3};}finally{CAL=c0;}}
const idh=Object.fromEntries(HUESO.map((n,i)=>[n,i]));
function pieza(n,o,B){const fijo={},args=[];for(const k in o)if(o[k]===undefined)continue;else if(esColor(k,o[k]))args.push(k);else fijo[k]=o[k];args.sort();if(n==='piel'&&!args.includes('c'))args.push('c');
  const orden=Object.keys(fijo).sort(),cl='prenda '+n+' '+orden.map(k=>k+'='+(+fijo[k]===fijo[k]?+fijo[k].toFixed(3):fijo[k]===true?1:fijo[k]===false?0:fijo[k])).concat(args.filter(a=>a!=='c').map(a=>'#'+a)).join(',')+' m'+B.mujer+' a'+B.ancho;
  mete(cl,[...args,'piel'],c=>{const K=herramientas(B);K.piel=c.piel;PRENDAS[n](K,{...fijo,...Object.fromEntries(args.map(a=>[a,c[a]]))});const g=rp_junta(K.Q.map(q=>q[0])),m=deGeo(g);m.B=[];m.W=[];const v=vec3();let i=0;for(const [q,f] of K.Q)for(let j=0;j<q.attributes.position.count;j++,i++){const L=f(v.fromBufferAttribute(g.attributes.position,i)).filter(x=>x[1]>.001).sort((a,b)=>b[1]-a[1]).slice(0,4),s=L.reduce((a,x)=>a+x[1],0)||1;for(let k=0;k<4;k++){m.B.push(L[k]?idh[L[k][0]]:0);m.W.push(L[k]?L[k][1]/s:0);}}return m;});}
const gorros=new Map();
for(const fac of ['patriotas','realistas','mapuche'])for(const cls of ['guerrero','cazador','hierbatero'])for(const gen of ['m','f'])for(const arma of Object.keys(ARMORS))for(const tela of [0,TELAS[1]])for(const x of gen==='m'?[0,1]:[0]){
  for(const ancho of ANCHO_L)for(const [n,o] of ropaL(fac,cls,gen,arma,tela,x))if(PRENDAS[n])pieza(n,o||{},{edad:'joven',mujer:gen==='f'?1:0,ancho});
  for(const g of [0,1,2,3])for(const h of [...PEINADOS.map(p=>p[0]).filter(p=>p!=='propio'),'mechones','trenza_lado','melena_suelta','trenzas_largas']){const G=gorroL(fac,cls,gen,arma,g,tela,h,x);if(G)gorros.set(JSON.stringify(G),G);}}
for(const G of gorros.values()){const args=Object.keys(G).filter(k=>esColor(k,G[k])).sort(),fijo={...G};for(const a of args)delete fijo[a];const esc=G.esc?Object.keys(ESC).find(k=>ESC[k]===G.esc):'';
  mete('gorro '+G.gorro+' '+[G.ancho||'',esc].join('_'),args,c=>{const P=[];GORROS_DET[G.gorro](P,{...G,...c});return deGeo(rp_junta(P));});}
for(const mujer of [0,1]){for(let r=0;r<FORMA_L.length;r++)for(let n=0;n<NARIZ_L.length;n++){const F={r,n,mujer,edad:'joven'};const c0=CAL;CAL=.7;const g=geoCabeza(F);CAL=c0;const m=deGeo(g);m.U=[];for(let i=0;i<m.P.length/3;i++)m.U.push(g.attributes.uv.getX(i),1-g.attributes.uv.getY(i));m.K=3;const s=m;PZ_['cab '+r+' '+n+' m'+mujer]={args:[],...guarda(s)};
    if(!mujer)for(const b of ['barba','chiva'])mete('barba '+b+' '+r+' '+n,['pelo'],c=>{const P=[];barbaLisa(P,b,F);return deGeo(rp_junta(P),col(new THREE.Color(c.pelo)));});}
  for(const h of [...PEINADOS.map(p=>p[0]).filter(p=>p!=='propio'),'mechones','trenza_lado','melena_suelta','trenzas_largas'])for(const bajo of [false,true])mete('pelo '+h+' m'+mujer+' b'+(bajo?1:0),['pelo'],c=>{const P=[];(PELOS_LISOS[h]||PELOS_LISOS.corto)(P,{mujer,bajo,largo:0});const a=deGeo(rp_junta(P),col(new THREE.Color(c.pelo)));if(AMARRAS[h]){const Q=[];AMARRAS[h](Q);const b=deGeo(rp_junta(Q)),n=a.P.length/3;for(const x of b.I)a.I.push(x+n);for(const k of ['P','N','C','U'])for(const x of b[k])a[k].push(x);}return a;});}
{const o=D.carrera,ch=new Char(o),c=ch.root.getObjectByName('cabeza');let or;c.traverse(q=>{if(q.isMesh&&!or&&q.material.color&&q.name===''&&q.geometry===geoLiso('orejas',()=>{throw 0;}))or=q;});}
mete('orejas',['piel'],c=>{const P=[];for(const s of [-1,1]){P.push(rp_pinta(bolaL(0,0,0,.022,.05,.036).rotateY(s*.45).rotateZ(-s*.12).translate(s*.262,.205,-.02),0xffffff));P.push(rp_pinta(bolaL(0,0,0,.012,.031,.021).rotateY(s*.45).rotateZ(-s*.12).translate(s*.272,.207,-.002),0xd9a08c));}return deGeo(rp_junta(P),col(new THREE.Color(c.piel)));});
/* aros, armas y escudos: se sacan de un personaje ya armado */
for(const [w,o] of [['sword',{}],['axe',{}],['staff',{}],['stick',{}],['lance',{}],['bow',{}],['bow',{fino:1}],['bolas',{}],['honda',{}],['',{shield:'Round_Shield'}],['',{shield:'Badge_Shield'}],['aros',{}]]){const aros=w==='aros',L=elegible({weapon:aros?null:w||null,...o},'mapuche','guerrero','f','ropa',{});L.cal=.7;const ch=new Char(L);ch.mixer.stopAllAction();const E=esqueleto(ch);
  const en=(o,n)=>{while(o&&o.name!==n)o=o.parent;return !!o;};const m=unir(ch,E,{sin:q=>q.isSkinnedMesh||(aros?!(en(q,'cabeza')&&q.name===''&&q.geometry!==geoLiso('orejas',()=>0)&&!q.material.map):en(q,'cabeza'))});const C=[];for(let i=0;i<m.P.length/3;i++)C.push(-1,0,0,0,m.C[i*4],m.C[i*4+1],m.C[i*4+2]);
  const s=soldar({...m,C,K:7},.004);PZ_[aros?'aros':o.shield?'escudo '+o.shield:'arma '+w+(o.fino?' fino':'')]={args:[],...guarda(s),v:s.P.length/3};ch.dispose();}
S.piezas=PZ_;S.colores={PIELES,PELOS,OJOS,TELAS,PEINADOS,BARBAS,GORRAS,CONTEXTURAS,ESTATURAS,ESTATURA,ANCHO:ANCHO_L,BASE:BASE_L,LISTOS,FORMAS,OJOS_F,CEJAS,NARICES,BOCAS,DETALLES,RASGOS,CARAS,CAB_K:EDAD_L.joven};
await sube('personajes.bin',new Blob(bin));await sube('personajes.json',JSON.stringify(S));
const sum=(f)=>Object.entries(PZ_).filter(([k])=>k.startsWith(f)).reduce((a,[k,p])=>[a[0]+1,a[1]+p.N[1]/3],[0,0]).join('/');
return 'looks '+Object.keys(S.looks).length+' puntos '+Object.values(S.looks).reduce((a,l)=>a+l.malla.P[1]/3,0)+' tris '+Object.values(S.looks).reduce((a,l)=>a+l.malla.I[1]/3,0)+' caras '+S.caras+' anim '+S.anim.length+' MB '+(tam/1e6).toFixed(1)+' piezas/puntos: prenda '+sum('prenda')+' gorro '+sum('gorro')+' pelo '+sum('pelo')+' cab '+sum('cab')+' barba '+sum('barba')+' arma '+sum('arma');
})()`;
(async()=>{const {ev,cerrar}=await N.abrir();try{console.log(await ev(DENTRO));}finally{await cerrar();}})().catch(e=>{console.error(e);process.exit(1);});
