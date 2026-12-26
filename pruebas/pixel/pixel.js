/* =========================================================
   MUNDO EN PÍXELES: el mismo juego, dibujado como un juego de píxeles en 3D.
   Va al final de todas las piezas. No cambia historia, combate ni datos: solo cómo se ve y desde dónde se mira.
   1. La imagen se dibuja chica (unas 300 líneas) y se agranda sin suavizar.
   2. Una pasada final pone contornos, tonos por escalones, sombra morada, noche y luz de los fuegos.
   3. La cámara mira desde más arriba y se abre un hueco en lo que tapa al personaje.
   ========================================================= */
const PIX={lineas:LOW?290:330,on:true,hora:.36,corre:true,noche:0,tarde:0,dist:{value:15},hueco:{value:1},nocheU:{value:0}};
const DIA_S=420;   // segundos que dura un día completo

/* ---------- Tamaño del píxel: siempre un número entero de puntos de la pantalla ---------- */
let pixRT=null;
function pixTam(){const alto=Math.min(innerWidth,innerHeight)*DPR,grande=VISTA.on||!PIX.on,k=PIX.on?Math.max(1,Math.round(alto/(grande?PIX.lineas*1.7:PIX.lineas))):1;
  PR=PIX.on?DPR/k:Math.min(DPR,LOW?1.25:1.75);renderer.setPixelRatio(PR);renderer.setSize(innerWidth,innerHeight);composer.setPixelRatio(PR);composer.setSize(innerWidth,innerHeight);
  const e=renderer.domElement;e.style.imageRendering=PIX.on?'pixelated':'';PIX.k=k;
  if(pixRT){pixRT.depthTexture.dispose();pixRT.dispose();}pixRT=new THREE.WebGLRenderTarget(e.width,e.height,{type:THREE.HalfFloatType,samples:4,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
  pixRT.depthTexture=new THREE.DepthTexture(e.width,e.height,THREE.UnsignedIntType);pixMat.uniforms.tC.value=pixRT.texture;pixMat.uniforms.tD.value=pixRT.depthTexture;pixMat.uniforms.px.value.set(1/e.width,1/e.height);}
addEventListener('resize',()=>pixTam());

/* ---------- Pasada final ---------- */
const NLUZ=10;
const pixMat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:null},tD:{value:null},px:{value:new THREE.Vector2()},inv:{value:new THREE.Matrix4()},cam:{value:camera.position},nf:{value:new THREE.Vector2(.3,5000)},t:WIND,noche:PIX.nocheU,tarde:{value:0},luz:{value:Array.from({length:NLUZ},()=>new THREE.Vector4())}},
  vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 u;uniform sampler2D tC;uniform highp sampler2D tD;uniform vec2 px,nf;uniform mat4 inv;uniform vec3 cam;uniform float t,noche,tarde;uniform vec4 luz[${NLUZ}];
  float zl(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
  float prof(vec2 p){return zl(texture2D(tD,p).r);}
  float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}float bay(vec2 a){return b2(.5*a)*.25+b2(a);}
  vec3 aces(vec3 v){v*=1.05/.6;v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){vec4 q=texture2D(tC,u);vec3 c=max(q.rgb,0.);float d0=texture2D(tD,u).r,z=zl(d0);bool cielo=d0>=.99999;
    vec4 w=inv*vec4(u*2.-1.,d0*2.-1.,1.);vec3 p=w.xyz/w.w;
    /* vidrios: de noche se encienden */
    float lla=1.-step(.2,q.a),vid=(1.-smoothstep(.55,.75,q.a))*(1.-lla);
    vec3 fuego=vec3(0.);if(noche>.01&&!cielo)for(int i=0;i<${NLUZ};i++){vec4 l=luz[i];if(l.w<=0.)continue;float r=length(p-l.xyz)/l.w;if(r<1.){float a=1.-r;a*=a;fuego+=vec3(1.,.44,.13)*a*1.35+vec3(1.,.8,.45)*a*a*a*1.6;}}
    if(!cielo){float lc=dot(c,vec3(.33));c+=mix(c,vec3(lc),.35)*fuego*9.*noche*(1.-lla)/(1.+lc*7.);}
    c=aces(c);c=pow(c,vec3(1./2.2));
    /* color: sombras moradas, luces doradas, más vivo */
    float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,mix(1.02,.78,noche));
    vec3 som=mix(vec3(.93,.90,1.26),vec3(1.03,1.01,.95),smoothstep(.12,.62,l));c*=mix(som,vec3(1.),cielo?1.:0.);c=(c-.5)*1.10+.5;
    c=mix(c,c*vec3(1.02,.95,.95)+vec3(.015,.0,.025),tarde);
    c=mix(c,vec3(1.,.72,.30)*(.88+.12*step(.5,fract(p.y*1.7))),vid*noche);
    /* contornos: oscuro por fuera de lo que está delante, claro en la arista de arriba */
    if(!cielo){float zu=prof(u+vec2(0.,px.y)),zd=prof(u-vec2(0.,px.y)),zi=prof(u-vec2(px.x,0.)),zr=prof(u+vec2(px.x,0.));
      float um=.22+z*.022,lej=1.-smoothstep(45.,95.,z);float del=max(max(z-zu,z-zd),max(z-zi,z-zr));/* algo delante de mí */
      float plano=abs(zu+zd-2.*z)+abs(zi+zr-2.*z);
      float bor=step(um,del)*step(um*.8,plano);c=mix(c,c*vec3(.50,.43,.60),bor*.85*lej);
      float ari=step(um,zu-z)*step(um*.8,plano)*(1.-bor);c+=c*vec3(.30,.24,.12)*ari*lej*(1.-noche*.75);}
    else{/* estrellas */vec2 e=floor(gl_FragCoord.xy);vec3 dir=normalize(p-cam);vec2 g=floor(dir.xz/(abs(dir.y)+.35)*150.);float s=step(.992,h(g))*smoothstep(.02,.2,dir.y);c+=vec3(.8,.85,1.)*s*noche*(.6+.4*sin(t*2.+h(g+3.)*40.));}
    /* tonos por escalones, con un punteado suave entre uno y otro */
    float n=17.;c=floor(clamp(c,0.,1.)*n+.5+(bay(gl_FragCoord.xy)-.5)*.62)/n;
    gl_FragColor=vec4(c,1.);}`});
const pixQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),pixMat);pixQ.frustumCulled=false;const pixS=new THREE.Scene(),pixC=new THREE.Camera();pixS.add(pixQ);

/* ---------- Luces: faroles, fogones, fogatas y ventanas; se usan las más cercanas ---------- */
const PLUZ=[];const pl_a=new THREE.Matrix4();
function pixLuces(){const L=pixMat.uniforms.luz.value,x=pl.x,z=pl.z;for(const l of PLUZ)l.q=Math.hypot(l.x-x,l.z-z)-l.r;const S2=PLUZ.filter(l=>l.q<30&&(!l.si||l.si())).sort((a,b)=>a.q-b.q);
  L[NLUZ-1].set(x,pl.y+2.2,z,6.2);/* la luz propia: de noche siempre se ve al personaje */
  for(let i=0;i<NLUZ-1;i++){const l=S2[i];if(l)L[i].set(l.x,l.y,l.z,l.r*(1+(l.v?.05*Math.sin(T*9+i*2)+.04*Math.sin(T*23+i):0)));else L[i].w=0;}}

dibujar=(antes=>function(){if(!PIX.on)return antes();if(PIX.vista!==VISTA.on){PIX.vista=VISTA.on;pixTam();}
  const sm=renderer.shadowMap;sm.autoUpdate=false;sm.needsUpdate=true;pixLuces();
  renderer.setRenderTarget(pixRT);renderer.render(scene,camera);renderer.setRenderTarget(null);sm.autoUpdate=true;
  pixMat.uniforms.inv.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);pixMat.uniforms.nf.value.set(camera.near,camera.far);
  renderer.render(pixS,pixC);})(dibujar);
vistaDibuja=(antes=>function(){if(PIX.vista!==VISTA.on){PIX.vista=VISTA.on;pixTam();}antes();})(vistaDibuja);

/* la calidad ya no cambia la resolución (la pone el píxel): solo pasto y sombras */
applyQuality=m=>{QMODE=m;const q={baja:[false,.3],media:[true,.65],alta:[true,1]}[m]||[true,LOW?.7:1];if(sun.castShadow!==q[0]){sun.castShadow=q[0];warmShaders();}scene.traverse(o=>{if(o.userData.grass)o.count=Math.floor(o.userData.grass*q[1]);});pixTam();};
adaptQuality=()=>{};
warmShaders=()=>{if(warming)return warming;const hid=[];scene.traverse(o=>{if(!o.visible&&(o.isMesh||o.isGroup)&&!o.userData.noWarm){hid.push(o);o.visible=true;}});let pr;renderer.setRenderTarget(pixRT);try{pr=renderer.compileAsync(scene,camera);}catch(e){pr=Promise.resolve();}renderer.setRenderTarget(null);for(const o of hid)o.visible=false;const fin=()=>{warming=null;};return warming=pr.then(fin,fin);};

/* copas con ramitos de hojas: cartas recortadas que salen de cada copa, con la misma luz que ella */
{const q=(()=>{let s=777;return()=>(s=(s*16807)%2147483647)/2147483647;})(),A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3(),N=new THREE.Vector3(),X=new THREE.Vector3(),Y=new THREE.Vector3(),R=new THREE.Vector3(),listo=new Set();
  for(const k in ESP){const g=ESP[k];if(k==='palma'||listo.has(g))continue;listo.add(g);const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,P=[...p.array],Nn=[...n.array],C=[...c.array],U=new Array(p.count*2).fill(9);
    for(let i=0;i<p.count;i+=3){if(c.getZ(i)>c.getY(i)*.33)continue;A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1);D.fromBufferAttribute(p,i+2);const ar=X.subVectors(B,A).cross(Y.subVectors(D,A)).length()/2;if(ar<.02||q()<(LOW?.38:.12))continue;
      N.set(0,0,0);for(let j=0;j<3;j++)N.add(R.fromBufferAttribute(n,i+j));N.normalize();const t=clamp(Math.sqrt(ar)*1.0,.45,1.05)*(.8+q()*.5);A.add(B).add(D).divideScalar(3).addScaledVector(N,t*.25);
      R.set(q()-.5,q()-.5,q()-.5).normalize();X.crossVectors(N,R).normalize();Y.crossVectors(N,X).addScaledVector(N,(q()-.35)*1.6).normalize();const f=.78+q()*.52,cx=c.getX(i)*f,cy=c.getY(i)*f,cz=c.getZ(i)*f;
      for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){P.push(A.x+(X.x*a+Y.x*b)*t,A.y+(X.y*a+Y.y*b)*t,A.z+(X.z*a+Y.z*b)*t);Nn.push(N.x,N.y,N.z);C.push(cx,cy,cz);U.push(a,b);}}
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aRam',new THREE.Float32BufferAttribute(U,2));g.computeBoundingSphere();}
  ESP.palma.setAttribute('aRam',new THREE.Float32BufferAttribute(new Array(ESP.palma.attributes.position.count*2).fill(9),2));
  const antes=hojaMat.onBeforeCompile;hojaMat.side=THREE.DoubleSide;hojaMat.onBeforeCompile=function(s,r){antes.call(this,s,r);s.vertexShader='attribute vec2 aRam;varying vec2 vRam;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRam=aRam;');
    /* la carta se recorta en forma de ramito de cinco hojas redondas */
    s.fragmentShader='varying vec2 vRam;\n'+s.fragmentShader.replace('#include <color_fragment>',`if(vRam.x<5.){vec2 a=vec2(atan(vRam.y,vRam.x),length(vRam));if(a.y>.66+.30*abs(sin(a.x*2.5+vHo.y*.0)))discard;}
  #include <color_fragment>`).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);');};
  hojaMat.customProgramCacheKey=()=>'ramas';hojaMat.shadowSide=THREE.FrontSide;}
/* ---------- Matorral de flor y rocas de orilla ----------
   Colores de plantas chilenas: notro (rojo), chilco (fucsia), espino (amarillo), maqui y boldo (verdes). Son adorno: no estorban al caminar. */
{const q=(()=>{let s=9191;return()=>(s=(s*16807)%2147483647)/2147483647;})(),o=new THREE.Object3D(),c=new THREE.Color();
  const reparte=(zona,N,pt)=>{const M=new Map();let k=0;for(let i=0;i<N*8&&k<N;i++){const p=pt();if(!p||blocked(p[0],p[1],1.3)||!libre(p[0],p[1],1.5)||vnoise(p[0]*.045+5,p[1]*.045)<.47)continue;const y=H(p[0],p[1]);if(y<-.2||Math.abs(H(p[0]+1,p[1])-y)+Math.abs(H(p[0],p[1]+1)-y)>2.2)continue;k++;const g=Math.floor(p[0]/45)+','+Math.floor(p[1]/45);if(!M.has(g))M.set(g,[]);M.get(g).push([p[0],y,p[1]]);}
    for(const L of M.values()){const im=new THREE.InstancedMesh(ESP.maqui,hojaMat,L.length);L.forEach(([x,y,z],i)=>{const e=.55+q()*.75,t=vnoise(x*.06+20,z*.06)+(q()-.5)*.35;o.position.set(x,y-.25,z);o.rotation.set(0,q()*6.28,0);o.scale.set(e*1.15,e*(.75+q()*.4),e*1.15);o.updateMatrix();im.setMatrixAt(i,o.matrix);
        /* la geometría es verde: el color de la planta se logra multiplicando */
        if(t<.30)c.setRGB(9,.55,3.2);else if(t<.42)c.setRGB(9.5,.75,.55);else if(t>.72)c.setRGB(10,1.9,.6);else if(q()<.3)c.setRGB(.8,.85,2.2);else c.setRGB(1.5+q(),1.15,.9);im.setColorAt(i,c);});
      im.computeBoundingSphere();im.castShadow=!LOW;im.receiveShadow=true;im.visible=false;scene.add(im);im.userData.quieto=1;im.updateMatrixWorld(true);const b=im.boundingSphere.center;LOTES.push({m:im,x:b.x,z:b.z,lejos:LOW?55:85,zona});}};
  reparte('sur',LOW?2400:3600,()=>{const x=-300+q()*580,z=SZ-300+q()*560;return Math.hypot(x-LOF.x,z-LOF.z)<30||Math.abs(x-PALIN.x)<PALIN.w/2+3&&Math.abs(z-PALIN.z)<PALIN.d/2+3||x>50&&x<104&&z<SZ-120?null:[x,z];});
  reparte('stgo',LOW?900:1500,()=>{const x=-320+q()*670,z=-370+q()*690;return x>-244&&x<194&&z>-268&&z<250||enTrigo(x,z)?null:[x,z];});
  reparte('talca',LOW?700:1200,()=>{const x=-205+q()*490,lz=-282+q()*400,z=TZ+lz;return Math.abs(x)<116&&lz>-222&&lz<-38||Math.abs(x-caminoX(lz))<7||z>mauleZ(x)-34||x<claroX(lz)+12||TVINAS.some(v=>x>v[0]-3&&x<v[2]+3&&lz>v[1]-3&&lz<v[3]+3)?null:[x,z];});
  /* rocas grandes de caras planas en las orillas */
  const R={sur:[],stgo:[]},roca=(zn,x,y,z,e)=>R[zn].push([x,y,z,e]);
  for(const [z,s] of [[SRIVER.z0,-1],[SRIVER.z1,1]])for(let x=-300;x<300;x+=1.5+q()*1.3){if(x>FORD.x0-5&&x<FORD.x1+5)continue;roca('sur',x,-.35+q()*.3,z+s*(q()-.35)*1.5,.5+Math.pow(q(),1.6)*.85);if(q()<.4)roca('sur',x,-.6,z-s*(2+q()*3),.5+q()*.5);}
  for(let a=0;a<6.28;a+=.042+q()*.03)roca('sur',LAGUNA.x+Math.cos(a)*(LAGUNA.r+q()*1.3),-.25+q()*.25,LAGUNA.z+Math.sin(a)*(LAGUNA.r+q()*1.3),.45+Math.pow(q(),1.6)*.8);
  for(let x=-320;x<340;x+=1.6+q()*1.6)if(x<BRIDGE.x0-3||x>BRIDGE.x1+3)roca('stgo',x,-.6+q()*.4,RIVER.z0-3+q()*2,.8+q()*.9);
  const g=new THREE.DodecahedronGeometry(1,0),mt=new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true});
  for(const zn in R){const M=new Map();for(const p of R[zn]){const k=Math.floor(p[0]/50)+','+Math.floor(p[2]/50);if(!M.has(k))M.set(k,[]);M.get(k).push(p);}
    for(const L of M.values()){const im=new THREE.InstancedMesh(g,mt,L.length);L.forEach(([x,y,z,e],i)=>{o.position.set(x,y,z);o.rotation.set((q()-.5)*.5,q()*6.28,(q()-.5)*.5);o.scale.set(e*1.15,e*(.8+q()*.5),e);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set([0xb9a48c,0x9a8a90,0xc8b090,0x857a8c][q()*4|0]));});
      im.computeBoundingSphere();im.castShadow=im.receiveShadow=true;im.visible=false;scene.add(im);im.userData.quieto=1;im.updateMatrixWorld(true);const b=im.boundingSphere.center;LOTES.push({m:im,x:b.x,z:b.z,lejos:LOW?65:110,zona:zn});}}}
/* ---------- Hueco: lo que tapa al personaje se dibuja con puntitos; y los vidrios quedan marcados para la noche ---------- */
{const C=THREE.ShaderChunk,V=new THREE.Color(VIDRIO);const f=n=>n.toFixed(5);
  C.opaque_fragment=C.opaque_fragment.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`gl_FragColor = vec4( outgoingLight, diffuseColor.a );
  #if defined(PIXEL)
  #if defined(USE_COLOR)
    {vec3 vk=vColor.rgb/max(${f(V.b)},1e-4);float r=vk.b;if(r>.55&&r<1.02&&abs(vk.r/r-${f(V.r/V.b)})<.03&&abs(vk.g/r-${f(V.g/V.b)})<.03)gl_FragColor.a=.5;}
  #endif
    {float zz=vViewPosition.z,lim=pixDist-1.9;if(pixHueco>0.&&zz<lim&&zz>.5){float R=1.75*pixHueco*(.35+.65*zz/pixDist),rr=length(vViewPosition.xy)/R;vec2 g=floor(gl_FragCoord.xy);float b=fract(g.x/2.+g.y*g.y*.75)+.12;if(rr<1.35&&(1.35-rr)*2.4>b)discard;}}
  #endif`);
  /* suelo pintado a pinceladas: manchas y briznas en puntitos del mundo, solo donde la tierra es verde o de campo */
  const SUELO=`#include <color_fragment>
  {vec3 wp=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition;vec2 g=floor(wp.xz*9.);vec2 m=wp.xz;
    float a=pn(m*.55),b=pn(vec2(g.x*.34,g.y*.13)),k=pn(m*2.1+7.);float ver=smoothstep(-.13,-.03,diffuseColor.g-diffuseColor.r);
    float ton=.80+.16*step(.42,a*.6+k*.4)+.18*step(.58,a*.55+k*.45);float bri=step(.70,b)*step(.38,k);
    vec3 v=diffuseColor.rgb*ton*mix(vec3(1.),vec3(.84,.93,1.12),ver);v=mix(v,v*vec3(.70,.86,.86),step(a,.34)*.8);v+=diffuseColor.rgb*vec3(.38,.36,.10)*bri;v-=diffuseColor.rgb*.22*step(b,.26)*step(.45,k);
    float fl=step(.988,ph(floor(wp.xz*4.5)))*step(.55,pn(m*.16+3.))*ver;float q=ph(floor(wp.xz*.35));v=mix(v,q<.35?vec3(.9,.42,.62):q<.7?vec3(.95,.85,.35):vec3(.92),fl);
    diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,ton,.55),v,ver);}`,RUIDO=`float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float pn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1,0)),f.x),mix(ph(i+vec2(0,1)),ph(i+vec2(1,1)),f.x),f.y);}\n`;
  const pone=(s,suelo)=>{if(suelo)s.fragmentShader=RUIDO+s.fragmentShader.replace('#include <color_fragment>',SUELO);s.uniforms.pixDist=PIX.dist;s.uniforms.pixHueco=PIX.hueco;s.fragmentShader='#define PIXEL\nuniform float pixDist,pixHueco;\n'+s.fragmentShader;};
  const hecho=new Set();
  scene.traverse(o=>{for(const m of [].concat(o.material||[]))if((m.isMeshLambertMaterial||m.isMeshStandardMaterial)&&!m.transparent&&!hecho.has(m)&&!o.userData.char){hecho.add(m);const su=o.name==='suelo'&&!!m.map,a=m.onBeforeCompile,k=m.customProgramCacheKey.call(m);m.onBeforeCompile=function(s,r){a.call(this,s,r);pone(s,su);};m.customProgramCacheKey=()=>'pix|'+(su?'s|':'')+k;m.needsUpdate=true;}});}

/* ---------- Agua: olas en celdas, espuma y brillos ---------- */
for(const [m,a,b,e] of [[waterMat,'vec3(.045,.085,.135)','vec3(.10,.19,.235)','vec3(.55,.74,.82)'],[seaMat,'vec3(.03,.10,.19)','vec3(.075,.24,.34)','vec3(.62,.84,.92)']]){m.fragmentShader=`varying vec3 vW;uniform float t;uniform vec3 sunDir;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=floor(vW.xz*7.)/7.;float tt=floor(t*8.)/8.;float a=n(vec2(p.x*.32-tt*.55,p.y*1.1)+n(p*.35)*2.5),b=n(vec2(p.x*.9-tt*1.1,p.y*2.3+3.));
    vec3 c=mix(${a},${b},floor(smoothstep(.25,.8,a)*3.+.5)/3.);c=mix(c,${b}*1.35,step(.70,a*.6+b*.4)*.55);
    float es=step(.80,n(vec2(p.x*.42-tt*.9,p.y*3.1))*.75+b*.25);c=mix(c,${e},es*.75);
    float br=step(.985,h(floor(p*3.5)+floor(tt*2.)));c=mix(c,vec3(1.3,1.25,1.),br*.8);
    gl_FragColor=vec4(c,.95);
    #include <colorspace_fragment>
  }`;m.needsUpdate=true;}

/* ---------- Árboles y pasto con más colores ---------- */
{const r=(()=>{let s=4242;return()=>(s=(s*16807)%2147483647)/2147483647;})(),c=new THREE.Color(),h={};
  for(const o of scene.children)if(o.isInstancedMesh&&o.material&&o.userData.quieto&&ZOBJ.stgo.concat(ZOBJ.sur,ZOBJ.valpo,ZOBJ.talca).includes(o)&&o.geometry.attributes.position.count>60&&o.instanceColor&&o.material===hojaMat){
    for(let i=0;i<o.count;i++){o.getColorAt(i,c);c.getHSL(h);const q=r();if(q<.14){c.setRGB(1.55,.92,.30);}else if(q<.24)c.setRGB(1.5,1.25,.34);else if(q<.42)c.multiply(new THREE.Color().setRGB(.62,.98,1.12));else if(q<.6)c.multiply(new THREE.Color().setRGB(1.2,1.12,.7));o.setColorAt(i,c);}o.instanceColor.needsUpdate=true;}}

/* pasto más grande, para que se lea en píxeles */
{const m=new THREE.Matrix4(),e=new THREE.Vector3(1.7,1.55,1.7);for(const o of scene.children)if(o.userData.grass){for(let i=0;i<o.userData.grass;i++){o.getMatrixAt(i,m);m.scale(e);o.setMatrixAt(i,m);}o.instanceMatrix.needsUpdate=true;}}
/* el brillo de las fichas es más suave: aquí la noche es oscura de verdad */
makeFichas=(f=>()=>{f();for(const o of fichaObjs)o.m.children[1].material.opacity=.05;})(makeFichas);

/* ---------- Personajes: cabeza grande y animación por cuadros ---------- */
Char=class extends Char{constructor(d){super(d);this.pixA=0;const s=this.root.scale;s.multiplyScalar(1.22);this.cab=this.root.getObjectByName('head');this.cabS=this.cab?this.cab.scale.x*1.34:1;if(this.cab)this.cab.scale.setScalar(this.cabS);}
  update(dt){this.pixA+=dt;if(this.pixA<1/14)return;super.update(this.pixA);this.pixA=0;if(this.cab)this.cab.scale.setScalar(this.cabS);}};

/* ---------- Fogatas ---------- */
const FOGATAS=[];
const llamaMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:WIND},vertexShader:`varying vec2 u;varying float s;void main(){u=uv;vec3 c=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;s=c.x;vec3 d=normalize(vec3(cameraPosition.x-c.x,0.,cameraPosition.z-c.z)),r=vec3(d.z,0.,-d.x);gl_Position=projectionMatrix*viewMatrix*vec4(c+r*position.x*1.7+vec3(0.,position.y*2.1+.95,0.),1.);}`,
  fragmentShader:`varying vec2 u;varying float s;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=floor(u*vec2(18.,22.))/vec2(18.,22.);float tt=floor(t*12.)/12.;float x=(p.x-.5)*2.,y=p.y;float k=n(vec2(p.x*5.+s,y*4.-tt*3.6))*.75+n(vec2(p.x*10.,y*8.-tt*6.))*.35;float f=(1.-abs(x)*(1.05+y*1.1))*(1.15-y)-(.75-k)*(.35+y*1.25);
    if(f<.08)discard;vec3 c=f>.52?vec3(1.9,1.35,.55):f>.33?vec3(1.5,.62,.10):f>.19?vec3(1.1,.27,.03):vec3(.62,.08,.02);gl_FragColor=vec4(c,0.);/* 0 = llama: la pasada final no la ilumina */
    #include <colorspace_fragment>
  }`});
function fogata(x,z){const y=H(x,z),g=new THREE.Group();g.position.set(x,y,z);g.userData.vivo=1;const pi=new THREE.MeshLambertMaterial({color:0x9a90a4,flatShading:true}),le=new THREE.MeshLambertMaterial({color:0x6a4228,flatShading:true});
  for(let i=0;i<10;i++){const a=i/10*6.283,m=new THREE.Mesh(new THREE.DodecahedronGeometry(.27,0),pi);m.position.set(Math.cos(a)*.95,.13,Math.sin(a)*.95);m.rotation.set(i,i*2,0);m.castShadow=m.receiveShadow=true;g.add(m);}
  for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,1.3,6),le);m.position.y=.2;m.rotation.set(Math.PI/2-.35,i*.785*2,0,'YXZ');m.castShadow=true;g.add(m);}
  const f=new THREE.Mesh(new THREE.PlaneGeometry(1,1),llamaMat);f.frustumCulled=false;g.add(f);scene.add(g);eAdd(x,z,1.1);const o={x,z,g};FOGATAS.push(o);PLUZ.push({x,y:y+1,z,r:12,v:1});return o;}
const PFOG=[[-13,-13],[12,14],[-30,-196],[-70,232],[-52,-300],[HILL.x-3,HILL.z+9],[60,SZ+70],[-30,SZ+52],[ARAUCO.x+8,ARAUCO.z+16],[TPLAZA.x+10,TPLAZA.z+12]];
for(let [x,z] of PFOG){for(let i=0;i<40&&(blocked(x,z,1.8)||!libre(x,z,1));i++){const a=i*2.4;x+=Math.cos(a)*(.6+i*.12);z+=Math.sin(a)*(.6+i*.12);}if(!blocked(x,z,1.6))fogata(x,z);}
for(const f of FAROLES)PLUZ.push({x:f.pos[0],y:H(...f.pos)+(f.sur?1:3.4),z:f.pos[1],r:f.sur?11:10,v:f.sur,si:()=>S.faroles&&S.faroles.includes(f.id)});
/* ventanas: un charco de luz delante de cada casa */
for(const h of HOUSES){const F=h.d/2+1.2;PLUZ.push({x:h.x+Math.sin(h.ry)*F,y:1.7,z:h.z+Math.cos(h.ry)*F,r:7});}

/* ---------- Hora del día ---------- */
const LB={i:0,h:0,c:new THREE.Color(),hc:new THREE.Color(),g:new THREE.Color(),n:new THREE.Color(),a:new THREE.Color(),m:new THREE.Color(),o:new THREE.Color(),ok:false};
const NOC={sol:new THREE.Color(0x9fb0f0),cie:new THREE.Color(0x5f6cae),sue:new THREE.Color(0x3a3a5c),nie:new THREE.Color(0x141c40),a:new THREE.Color(.008,.014,.06),m:new THREE.Color(.016,.03,.11),o:new THREE.Color(.05,.07,.18)},TAR={sol:new THREE.Color(0xffb060),nie:new THREE.Color(0xf0b890)};
entornoTick=(antes=>function(dt,x,z){const u=sky.material.uniforms;if(LB.ok){sun.color.copy(LB.c);sun.intensity=LB.i;hemi.color.copy(LB.hc);hemi.groundColor.copy(LB.g);hemi.intensity=LB.h;scene.fog.color.copy(LB.n);u.cAlto.value.copy(LB.a);u.cMedio.value.copy(LB.m);u.cHor.value.copy(LB.o);}
  antes(dt,x,z);LB.ok=true;LB.c.copy(sun.color);LB.i=sun.intensity;LB.hc.copy(hemi.color);LB.g.copy(hemi.groundColor);LB.h=hemi.intensity;LB.n.copy(scene.fog.color);LB.a.copy(u.cAlto.value);LB.m.copy(u.cMedio.value);LB.o.copy(u.cHor.value);
  if(PIX.corre&&playing&&!paused)PIX.hora=(PIX.hora+dt/DIA_S*(1+PIX.noche*1.6))%1;/* la noche dura menos que el día */
  /* 0 medianoche, .25 amanece, .5 mediodía, .75 atardece */
  const q=PIX.hora,al=Math.sin((q-.25)*6.2832),n=1-suav(-.12,.16,al),t=suav(-.05,.2,al)*(1-suav(.25,.75,al));PIX.noche=n;PIX.tarde=t;PIX.nocheU.value=n;pixMat.uniforms.tarde.value=t;
  sun.color.lerp(TAR.sol,t*.28).lerp(NOC.sol,n);sun.intensity=lerp(LB.i*.92,.55,n);hemi.color.lerp(NOC.cie,n);hemi.groundColor.lerp(NOC.sue,n);hemi.intensity=lerp(LB.h*.70,1.0,n);
  scene.fog.color.lerp(TAR.nie,t*.5).lerp(NOC.nie,n);u.cAlto.value.lerp(NOC.a,n);u.cMedio.value.lerp(NOC.m,n);u.cHor.value.lerp(TAR.nie,t*.6).lerp(NOC.o,n);
  rayoMat.uniforms.fu.value=1-n;})(entornoTick);

/* ---------- Cámara ---------- */
Object.assign(camS,{pitch:.78,dist:22});
camFx=dt=>{const f=innerHeight>innerWidth?52:36;if(Math.abs(camera.fov-f)>.05){camera.fov=f;camera.updateProjectionMatrix();}CF.tb=Math.max(0,CF.tb-dt*1.5);return dt;};
updCamera=(antes=>function(dt){if(!PIX.on)return antes(dt);dt=camFx(dt);seguir(_p.set(pl.x,pl.y+1.25,pl.z),dt);camS.pitch=clamp(camS.pitch,.3,1.25);camS.dist=clamp(camS.dist,9,30);const cp=Math.cos(camS.pitch);
  const dir=new THREE.Vector3(Math.sin(camS.yaw)*cp,Math.sin(camS.pitch),Math.cos(camS.yaw)*cp);let d=camS.dist;for(let s=1;s<=d;s+=.5)if(camTgt.y+dir.y*s<suelo(camTgt.x+dir.x*s,camTgt.z+dir.z*s)+.3){d=Math.max(2.5,s-.5);break;}
  CF.dist=lerp(CF.dist||d,d,Math.min(1,dt*(d<CF.dist?14:3.5)));camera.position.copy(camTgt).addScaledVector(dir,CF.dist);PIX.dist.value=CF.dist;PIX.hueco.value=suav(.32,.55,camS.pitch);
  camera.lookAt(camTgt);camTiembla();})(updCamera);
Object.assign(window.__g,{PIX,pixTam,camera,scene,renderer,FOGATAS,PLUZ,get T(){return T},FAROLES,HOUSES});
