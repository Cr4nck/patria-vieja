
/* ---------- Personajes 3D (modelos animados de uso libre, recoloreados) ---------- */
const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
const MODELS={};let CLIPS={};
const GRAD=(()=>{const d=new Uint8Array([70,150,215,255]);const t=new THREE.DataTexture(d,4,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
function toon(map){const m=new THREE.MeshToonMaterial({map,gradientMap:GRAD});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 vdir=normalize(vViewPosition);float rim=pow(1.0-clamp(dot(normal,vdir),0.,1.),3.0);
    outgoingLight+=rim*vec3(1.,.93,.8)*.32;
    #include <opaque_fragment>`);};return m;}
const OUTLINE=new THREE.MeshBasicMaterial({color:0x24181a,side:THREE.BackSide});
OUTLINE.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  #ifdef USE_SKINNING
  vec3 oN=objectNormal;
  #else
  vec3 oN=normal;
  #endif
  vec3 nv=normalize(normalMatrix*oN);float dz=clamp(-mvPosition.z*.0018,0.,.05);mvPosition.xyz+=nv*(0.022+dz);mvPosition.z-=.015;gl_Position=projectionMatrix*mvPosition;`);};
const TEXC={},MATC={};
function rgb2hsl(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0;const l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6;}return[h,s,l];}
function recolor(model,rules,tinte){const key=model+JSON.stringify(rules||[])+(tinte?JSON.stringify(tinte):'');if(MATC[key])return MATC[key];
  let base=null;MODELS[model].scene.traverse(o=>{if(o.isMesh&&o.material.map&&!base)base=o.material.map;});
  let tex=base;
  if(rules&&rules.length||tinte){rules=rules||[];const S=DETALLADOS.includes(model)?(LOW?512:1024):256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.drawImage(base.image,0,0,S,S);
    const id=g.getImageData(0,0,S,S),d=id.data,tc=new THREE.Color(),orig=tinte&&d.slice();
    const R=rules.map(r=>{tc.set(r.to);return{h0:r.h[0],h1:r.h[1],sMin:r.sMin??.18,hsl:tc.getHSL({}),l:r.l??.1,lMax:r.lMax??1,sMax:r.sMax??1,no:r.no,solo:r.solo}});
    for(let i=0;i<d.length;i+=4){const [h,s,l]=rgb2hsl(d[i]/255,d[i+1]/255,d[i+2]/255);
      for(const r of R){if(r.no||r.solo){const x=(i/4%S)/S,y=(i/4/S|0)/S;if(r.solo&&(y<r.solo[0]||y>r.solo[1]))continue;if(r.no&&x>r.no[0]&&y>r.no[1]&&x<r.no[2]&&y<r.no[3])continue;}if(s>=r.sMin&&s<=r.sMax&&h>=r.h0&&h<=r.h1&&l<=r.lMax){tc.setHSL(r.hsl.h,Math.min(1,r.hsl.s*(.6+s*.6)),clamp(r.hsl.l+(l-.42)*.85+r.l,0,1));d[i]=tc.r*255;d[i+1]=tc.g*255;d[i+2]=tc.b*255;break;}}}
    if(tinte){if(tinte.calvo)limpiarFrente(orig,S,model);tintar(orig,d,S,model,tinte);if(tinte.rostro)pintarRostro(d,S,model,tinte.rostro);}g.putImageData(id,0,0);tex=new THREE.CanvasTexture(c);tex.flipY=base.flipY;tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;}
  return MATC[key]=toon(tex);}
const ROG=['Knife_Offhand','1H_Crossbow','2H_Crossbow','Knife','Throwable'];
const ACC={Knight:['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Round_Shield','Spike_Shield','1H_Sword','2H_Sword','Knight_Helmet'],Barbarian:['1H_Axe_Offhand','Barbarian_Round_Shield','1H_Axe','2H_Axe','Mug','Barbarian_Hat'],Mage:['Spellbook','Spellbook_open','1H_Wand','2H_Staff','Mage_Hat'],Rogue:ROG,Rogue_Hooded:ROG};
const MHEIGHT={},ALTO_LISO=2.3;/* alto de una persona lisa con pelo, en medidas del modelo: igual para todos, lleven o no gorro */
function weaponFrom(model,node){const n=MODELS[model].scene.getObjectByName(node);const c=n.clone(true);c.traverse(o=>{if(o.isMesh){o.material=recolor(model);o.castShadow=true;}});c.visible=true;return c;}
function stickFrom(len=1.05,col=0x7a5232){const sw=weaponFrom('Knight','1H_Sword');const bb=new THREE.Box3().setFromObject(sw);const sz=bb.getSize(new THREE.Vector3());
  const g=new THREE.Group();g.position.copy(sw.position);g.quaternion.copy(sw.quaternion);g.scale.copy(sw.scale);
  let L=Math.max(sz.x,sz.y,sz.z);const ax=sz.x===L?'x':sz.y===L?'y':'z';const geo=new THREE.CylinderGeometry(L*.03,L*.045,L*len,7);
  if(ax==='x')geo.rotateZ(Math.PI/2);if(ax==='z')geo.rotateX(Math.PI/2);
  const mid=bb.getCenter(new THREE.Vector3());const m=new THREE.Mesh(geo,new THREE.MeshToonMaterial({color:col,gradientMap:GRAD}));
  sw.updateMatrix();const inv=new THREE.Matrix4().copy(sw.matrix).invert();m.position.copy(mid.applyMatrix4(inv));m.castShadow=true;g.add(m);return g;}
const ce_v=new THREE.Vector3(),aEspaldas=p=>{const e=camera.matrixWorld.elements;return ce_v.set(p.x-e[12],p.y+1-e[13],p.z-e[14]).dot(ce_v2.set(e[8],e[9],e[10]))>2;},ce_v2=new THREE.Vector3();
const masGrande=(o,k)=>{o.scale.multiplyScalar(k);o.position.multiplyScalar(k);return o;};
class Char{
  constructor(def){this.def=def;const src=MODELS[def.model].scene;const root=SkeletonUtils.clone(src);this.root=root;
    const mat=recolor(def.model,def.rules,def.tinte);const show=new Set(def.show||[]);
    root.traverse(o=>{if(o.isMesh){o.material=mat;o.castShadow=true;o.frustumCulled=false;}});if(def.ropa&&!def.liso)vestir(root,def.ropa,def.model);if(def.peinado&&!def.liso)peinar(root,def);if(def.mito)armarMito(root,def,this);else if(def.liso)armarLiso(root,def);else if(def.rostro)ponerRostro(root,def);
    for(const n of ACC[def.model]){if(!show.has(n)){const o=root.getObjectByName(n);if(o)o.visible=false;}}
    if(def.noCape){root.traverse(o=>{if(/_Cape$/.test(o.name))o.visible=false;});}
    const hr=root.getObjectByName('handslotr'),hl=root.getObjectByName('handslotl');
    const aL=def.liso&&armaLisa(def.weapon);if(aL&&hr)hr.add(aL);else if(def.weapon==='sword'&&hr)hr.add(masGrande(weaponFrom('Knight','1H_Sword'),1.25));
    if(def.weapon==='stick'&&hr)hr.add(stickFrom());
    if(def.weapon==='lance'&&hr)hr.add(stickFrom(2.6,0xc9b27a));
    if(!aL&&def.weapon==='axe'&&hr)hr.add(masGrande(weaponFrom('Barbarian','1H_Axe'),1.55));
    if(!aL&&def.weapon==='halberd'&&hr)hr.add(weaponFrom('Barbarian','2H_Axe'));
    if(def.weapon==='crossbow'&&hr)hr.add(weaponFrom('Rogue','1H_Crossbow'));
    if(!aL&&def.weapon==='staff'&&hr)hr.add(weaponFrom('Mage','2H_Staff'));
    colgarArmas(this,def,root);
    if(def.shield&&hl)hl.add(def.liso&&armaLisa(def.shield)||weaponFrom('Knight',def.shield));if(def.liso||def.mito)root.traverse(o=>{if(o.isMesh)o.userData.sinBorde=true;});
    if(def.band){const head=root.getObjectByName('head');if(head){const t=new THREE.Mesh(new THREE.TorusGeometry(1,.12,6,24),new THREE.MeshToonMaterial({color:def.band,gradientMap:GRAD}));t.rotation.x=Math.PI/2;t.name='band';t.userData.fit=true;head.add(t);}}
    const outs=[];root.traverse(o=>{if(o.isMesh&&o.material!==OUTLINE&&!o.userData.sinBorde)outs.push(o);});
    this.meshes=outs;this.outs=[];this.som=[];root.traverse(o=>{if(o.isMesh&&o.material!==OUTLINE&&o.castShadow)this.som.push(o);});/* también las piezas sin borde dejan de dar sombra de lejos */
    /* lo que queda fuera de la pantalla no se dibuja; el cuerpo lleva una esfera holgada para que quepan los golpes y saltos */
    if(def.liso)for(const m of this.som){m.frustumCulled=true;if(m.isSkinnedMesh)m.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),1.9);}for(const o of outs){let om;if(o.isSkinnedMesh){om=new THREE.SkinnedMesh(o.geometry,DETALLADOS.includes(def.model)?OUTLINE_FINO:OUTLINE);om.bind(o.skeleton,o.bindMatrix);om.bindMode=o.bindMode;}else om=new THREE.Mesh(o.geometry,o.userData.bordeFino||DETALLADOS.includes(def.model)?OUTLINE_FINO:OUTLINE);om.frustumCulled=false;om.castShadow=false;o.add(om);this.outs.push(om);}
    if(!MHEIGHT[def.model]&&!def.mito&&!def.liso){root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(root,true);MHEIGHT[def.model]=b.max.y-b.min.y||2.5;}
    const sc=(def.h||1.75)/(def.mito?2.2:def.liso?ALTO_LISO:MHEIGHT[def.model]);root.scale.setScalar(sc);
    if(def.band){const head=root.getObjectByName('head');head.updateMatrixWorld(true);const ws=new THREE.Vector3();head.getWorldScale(ws);const t=head.getObjectByName('band');t.scale.setScalar(.3/(ws.x*sc));t.position.y=.36/(ws.y*sc);}
    this.g=new THREE.Group();this.g.add(root);scene.add(this.g);
    if(def.liso)prepararBrazos(this);this.mixer=new THREE.AnimationMixer(root);this.acts={};this.cur=null;this.curName='';this.lock=0;this.base=def.idle||'Idle';this.play(this.base);
    this.g.traverse(o=>{if(o.isMesh)o.userData.char=this;});
    this.pares=[];this.finas=[];this.salta=1;this.nT=0;this.dT=0;if(def.liso){prepararLigero(this);for(const m of this.finas)m.castShadow=false;this.som=this.som.filter(m=>!this.finas.includes(m));CON_SOMBRA.add(this);}
  }
  act(n){return this.acts[n]||(this.acts[n]=this.mixer.clipAction(POSES[n]?clipDe(this.def.model,'Idle').clone():clipDe(this.def.model,n)));}
  play(n,{once=false,fade=.15,speed=1,lock=0}={}){const a=this.act(n);if(this.cur===a&&!once)return;
    a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;a.timeScale=speed;a.setEffectiveWeight(1);a.play();
    if(this.cur&&this.cur!==a)this.cur.crossFadeTo(a,fade,false);this.cur=a;this.curName=n;
    if(this.hu&&POSES[n])this.pose={n,t:0,v:speed,w0:this.pw||0};
    if(once)this.lock=lock||((POSES[n]?.d||CLIPS[n]?.duration||1)/speed);}
  /* los que están lejos o a tu espalda mueven los huesos menos veces por segundo; el tiempo se acumula, así que van a la misma velocidad */
  update(dt){if(this.salta>1){this.dT+=dt;if(++this.nT%this.salta)return;dt=this.dT;}else dt+=this.dT;this.dT=0;
    if(this.lock>0){this.lock-=dt;}if(this.guard)soltarPose(this);if(this.rel)tensar(this);this.mixer.update(dt);if(this.br)moverBrazos(this,dt);if(this.hu)posar(this,dt);if(this.mito)this.mito.tick(dt);
    if(this.filo)this.filo.tick(dt,this.lock>0&&/Melee/.test(this.curName));}
  conEstela(col){const s=this.root.getObjectByName('handslotr');if(s&&!this.filo&&!this.hu)this.filo=new Estela(s,col);}
  set visible(v){this.g.visible=v;}
  lod(d){const sh=d<(LOW?22:38),ol=d<(LOW?35:60);if(sh!==this._sh){this._sh=sh;for(const m of this.som)m.castShadow=sh;}if(ol!==this._ol){this._ol=ol;for(const m of this.outs)m.visible=ol;}
    const lj=d>(this._lj?1:1.12)*(LOW?12:17);if(lj!==this._lj){this._lj=lj;for(const [m,a,b] of this.pares)m.geometry=lj?b:a;for(const m of this.finas)m.visible=!lj;}
    this.salta=d<(LOW?14:24)?1:(d<(LOW?30:50)?2:3)*(aEspaldas(this.g.position)?2:1);}
  dispose(){CON_SOMBRA.delete(this);this.g.removeFromParent();if(this.filo)this.filo.quitar();this.mixer.stopAllAction();}
}
/* Retratos para la barra del equipo */
function portraits(defs,cuerpo){const out={};try{const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(cuerpo?220:128,cuerpo?280:128);r.setPixelRatio(1);r.toneMapping=THREE.ACESFilmicToneMapping;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x8899aa,2.2));const dl=new THREE.DirectionalLight(0xfff2dd,2);dl.position.set(1,2,3);sc.add(dl);
  const cam=new THREE.PerspectiveCamera(30,cuerpo?220/280:1,.1,20);
  for(const [k,def] of Object.entries(defs)){if(def.liso){out[k]=fotoLisa(def.liso,'retrato');continue;}const c=new Char(def);scene.remove(c.g);sc.add(c.g);c.mixer.update(.5);c.g.updateMatrixWorld(true);
    const hd=c.root.getObjectByName('head');const p=new THREE.Vector3();hd.getWorldPosition(p);const lejos=def.ropa?2.5:1.25;/* con gorro se aleja para que se vea entero */p.y+=(def.h||1.75)*(def.ropa?.19:.1);cam.position.set(p.x+.2*lejos,p.y+.05,p.z+lejos);cam.lookAt(p);if(cuerpo){c.g.rotation.y=.3;cam.position.set(0,1.3,4.3);cam.lookAt(0,1.13,0);}
    r.render(sc,cam);out[k]=r.domElement.toDataURL();sc.remove(c.g);}
  r.dispose();r.forceContextLoss();}catch(e){console.warn(e);}return out;}
