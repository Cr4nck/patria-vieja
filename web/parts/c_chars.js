
/* ---------- Personajes 3D (modelos animados de uso libre, recoloreados) ---------- */
const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
const MODELS={};let CLIPS={};
const GRAD=(()=>{const d=new Uint8Array([70,150,215,255]);const t=new THREE.DataTexture(d,4,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
function toon(map){const m=new THREE.MeshToonMaterial({map,gradientMap:GRAD});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>',`
    vec3 vdir=normalize(vViewPosition);float rim=pow(1.0-clamp(dot(normal,vdir),0.,1.),3.0);
    gl_FragColor.rgb+=rim*vec3(1.,.93,.8)*.32;
    #include <dithering_fragment>`);};return m;}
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
function recolor(model,rules){const key=model+JSON.stringify(rules||[]);if(MATC[key])return MATC[key];
  let base=null;MODELS[model].scene.traverse(o=>{if(o.isMesh&&o.material.map&&!base)base=o.material.map;});
  let tex=base;
  if(rules&&rules.length){const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.drawImage(base.image,0,0,S,S);
    const id=g.getImageData(0,0,S,S),d=id.data,tc=new THREE.Color();
    const R=rules.map(r=>{tc.set(r.to);return{h0:r.h[0],h1:r.h[1],sMin:r.sMin??.18,hsl:tc.getHSL({}),l:r.l??.1}});
    for(let i=0;i<d.length;i+=4){const [h,s,l]=rgb2hsl(d[i]/255,d[i+1]/255,d[i+2]/255);
      for(const r of R){if(s>=r.sMin&&h>=r.h0&&h<=r.h1){tc.setHSL(r.hsl.h,Math.min(1,r.hsl.s*(.6+s*.6)),clamp(r.hsl.l+(l-.42)*.85+r.l,0,1));d[i]=tc.r*255;d[i+1]=tc.g*255;d[i+2]=tc.b*255;break;}}}
    g.putImageData(id,0,0);tex=new THREE.CanvasTexture(c);tex.flipY=base.flipY;tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;}
  return MATC[key]=toon(tex);}
const ROG=['Knife_Offhand','1H_Crossbow','2H_Crossbow','Knife','Throwable'];
const ACC={Knight:['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Round_Shield','Spike_Shield','1H_Sword','2H_Sword','Knight_Helmet'],Barbarian:['1H_Axe_Offhand','Barbarian_Round_Shield','1H_Axe','2H_Axe','Mug','Barbarian_Hat'],Mage:['Spellbook','Spellbook_open','1H_Wand','2H_Staff','Mage_Hat'],Rogue:ROG,Rogue_Hooded:ROG};
const MHEIGHT={};
function weaponFrom(model,node){const n=MODELS[model].scene.getObjectByName(node);const c=n.clone(true);c.traverse(o=>{if(o.isMesh){o.material=recolor(model);o.castShadow=true;}});c.visible=true;return c;}
function stickFrom(len=1.05,col=0x7a5232){const sw=weaponFrom('Knight','1H_Sword');const bb=new THREE.Box3().setFromObject(sw);const sz=bb.getSize(new THREE.Vector3());
  const g=new THREE.Group();g.position.copy(sw.position);g.quaternion.copy(sw.quaternion);g.scale.copy(sw.scale);
  let L=Math.max(sz.x,sz.y,sz.z);const ax=sz.x===L?'x':sz.y===L?'y':'z';const geo=new THREE.CylinderGeometry(L*.03,L*.045,L*len,7);
  if(ax==='x')geo.rotateZ(Math.PI/2);if(ax==='z')geo.rotateX(Math.PI/2);
  const mid=bb.getCenter(new THREE.Vector3());const m=new THREE.Mesh(geo,new THREE.MeshToonMaterial({color:col,gradientMap:GRAD}));
  sw.updateMatrix();const inv=new THREE.Matrix4().copy(sw.matrix).invert();m.position.copy(mid.applyMatrix4(inv));m.castShadow=true;g.add(m);return g;}
/* sombrero de paja (en vez del gorro de oso del modelo original: en Chile no hay osos) */
const SOMBRERO_Y=.98;
function sombreroPaja(col){const g=new THREE.Group(),paja=new THREE.MeshToonMaterial({color:col,gradientMap:GRAD}),cinta=new THREE.MeshToonMaterial({color:0x4a2a1a,gradientMap:GRAD});
  for(const [r1,r2,h,y,m] of [[.98,1.04,.07,0,paja],[.5,.6,.36,.2,paja],[.605,.615,.1,.08,cinta]]){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,24),m);o.position.y=y;o.castShadow=true;g.add(o);}
  g.rotation.x=-.08;return g;}
class Char{
  constructor(def){this.def=def;const src=MODELS[def.model].scene;const root=SkeletonUtils.clone(src);this.root=root;
    const mat=recolor(def.model,def.rules);const show=new Set(def.show||[]);
    root.traverse(o=>{if(o.isMesh){o.material=mat;o.castShadow=true;o.frustumCulled=false;}});
    for(const n of ACC[def.model]){if(!show.has(n)){const o=root.getObjectByName(n);if(o)o.visible=false;}}
    if(def.noCape){root.traverse(o=>{if(/_Cape$/.test(o.name))o.visible=false;});}
    const hr=root.getObjectByName('handslotr'),hl=root.getObjectByName('handslotl');
    if(def.weapon==='sword'&&hr)hr.add(weaponFrom('Knight','1H_Sword'));
    if(def.weapon==='stick'&&hr)hr.add(stickFrom());
    if(def.weapon==='lance'&&hr)hr.add(stickFrom(2.6,0xc9b27a));
    if(def.weapon==='axe'&&hr)hr.add(weaponFrom('Barbarian','1H_Axe'));
    if(def.weapon==='halberd'&&hr)hr.add(weaponFrom('Barbarian','2H_Axe'));
    if(def.weapon==='crossbow'&&hr)hr.add(weaponFrom('Rogue','1H_Crossbow'));
    if(def.weapon==='staff'&&hr)hr.add(weaponFrom('Mage','2H_Staff'));
    if(def.shield&&hl)hl.add(weaponFrom('Knight',def.shield));
    if(def.band){const head=root.getObjectByName('head');if(head){const t=new THREE.Mesh(new THREE.TorusGeometry(1,.12,6,24),new THREE.MeshToonMaterial({color:def.band,gradientMap:GRAD}));t.rotation.x=Math.PI/2;t.name='band';t.userData.fit=true;head.add(t);}}
    const outs=[];root.traverse(o=>{if(o.isMesh&&o.material!==OUTLINE)outs.push(o);});
    this.meshes=outs;this.outs=[];for(const o of outs){let om;if(o.isSkinnedMesh){om=new THREE.SkinnedMesh(o.geometry,OUTLINE);om.bind(o.skeleton,o.bindMatrix);om.bindMode=o.bindMode;}else om=new THREE.Mesh(o.geometry,OUTLINE);om.frustumCulled=false;om.castShadow=false;o.add(om);this.outs.push(om);}
    if(!MHEIGHT[def.model]){root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(root,true);MHEIGHT[def.model]=b.max.y-b.min.y||2.5;}
    const sc=(def.h||1.75)/MHEIGHT[def.model];root.scale.setScalar(sc);
    if(def.band){const head=root.getObjectByName('head');head.updateMatrixWorld(true);const ws=new THREE.Vector3();head.getWorldScale(ws);const t=head.getObjectByName('band');t.scale.setScalar(.3/(ws.x*sc));t.position.y=.36/(ws.y*sc);}
    if(def.sombrero){const head=root.getObjectByName('head');if(head){head.updateMatrixWorld(true);const ws=new THREE.Vector3();head.getWorldScale(ws);const t=sombreroPaja(def.sombrero);t.scale.setScalar(sc/ws.x);t.position.y=SOMBRERO_Y*sc/ws.y;head.add(t);}}
    this.g=new THREE.Group();this.g.add(root);scene.add(this.g);
    this.mixer=new THREE.AnimationMixer(root);this.acts={};this.cur=null;this.curName='';this.lock=0;this.base=def.idle||'Idle';this.play(this.base);
    this.g.traverse(o=>{if(o.isMesh)o.userData.char=this;});
  }
  act(n){return this.acts[n]||(this.acts[n]=this.mixer.clipAction(CLIPS[n]||CLIPS.Idle));}
  play(n,{once=false,fade=.15,speed=1,lock=0}={}){const a=this.act(n);if(this.cur===a&&!once)return;
    a.reset();a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;a.timeScale=speed;a.setEffectiveWeight(1);a.play();
    if(this.cur&&this.cur!==a)this.cur.crossFadeTo(a,fade,false);this.cur=a;this.curName=n;
    if(once)this.lock=lock||((CLIPS[n]?.duration||1)/speed);}
  update(dt){if(this.lock>0){this.lock-=dt;}this.mixer.update(dt);}
  set visible(v){this.g.visible=v;}
  lod(d){const sh=d<(LOW?22:38),ol=d<(LOW?35:60);if(sh!==this._sh){this._sh=sh;for(const m of this.meshes)m.castShadow=sh;}if(ol!==this._ol){this._ol=ol;for(const m of this.outs)m.visible=ol;}}
  dispose(){scene.remove(this.g);this.mixer.stopAllAction();}
}
/* Retratos para la barra del equipo */
function portraits(defs){const out={};try{const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(128,128);r.setPixelRatio(1);r.toneMapping=THREE.ACESFilmicToneMapping;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x8899aa,2.2));const dl=new THREE.DirectionalLight(0xfff2dd,2);dl.position.set(1,2,3);sc.add(dl);
  const cam=new THREE.PerspectiveCamera(30,1,.1,20);
  for(const [k,def] of Object.entries(defs)){const c=new Char(def);scene.remove(c.g);sc.add(c.g);c.mixer.update(.5);c.g.updateMatrixWorld(true);
    const hd=c.root.getObjectByName('head');const p=new THREE.Vector3();hd.getWorldPosition(p);p.y+=(def.h||1.75)*.1;cam.position.set(p.x+.25,p.y+.05,p.z+1.25);cam.lookAt(p);
    r.render(sc,cam);out[k]=r.domElement.toDataURL();sc.remove(c.g);}
  r.dispose();r.forceContextLoss();}catch(e){console.warn(e);}return out;}
