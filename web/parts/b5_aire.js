/* =========================================================
   AIRE: rayos de sol entre los árboles del sur y del cerro, y polen que flota.
   Todo quieto en la memoria: el movimiento lo hace el dibujante, no cuesta cálculo por cuadro.
   ========================================================= */
const ARS=(()=>{let s=13579;return()=>(s=(s*16807)%2147483647)/2147483647;})();
const rayoMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t:WIND,eje:{value:SUN},fu:{value:1}},
  /* cada rayo es una cinta inclinada como el sol que siempre da la cara; de muy cerca o muy lejos se apaga */
  vertexShader:`uniform float t,fu;uniform vec3 eje;varying vec2 u;varying float a;void main(){u=uv;vec3 c=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float an=length(instanceMatrix[0].xyz),al=length(instanceMatrix[1].xyz);
    vec3 p=c+eje*(position.y*al),l=normalize(cross(eje,cameraPosition-c));p+=l*position.x*an*(1.+.5*(1.-uv.y));float d=distance(c+eje*al*.3,cameraPosition);
    a=fu*smoothstep(4.,13.,d)*(1.-smoothstep(45.,75.,d))*(.65+.35*sin(t*.5+c.x*.7+c.z*.3));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 u;varying float a;uniform float t;void main(){float x=abs(u.x-.5)*2.,b=(1.-x*x);b*=b*(.75+.25*sin(u.x*21.+t*.25));float v=smoothstep(0.,.22,u.y)*smoothstep(1.,.45,u.y);gl_FragColor=vec4(vec3(1.,.93,.66)*b*v*a*.17,1.);
    #include <colorspace_fragment>
  }`});
/* se ponen junto a grupos de árboles, donde el sol se colaría entre las copas */
function ponerRayos(arboles,zona,cada){const M=new Map(),o=new THREE.Object3D();for(const t of arboles){const k=Math.floor(t.x/80)+','+Math.floor(t.z/80);if(!M.has(k))M.set(k,[]);M.get(k).push(t);}
  for(const L of M.values()){const n=Math.min(LOW?5:9,Math.floor(L.length/cada));if(!n)continue;const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).translate(0,.5,0),rayoMat,n);let cx=0,cz=0;
    for(let i=0;i<n;i++){const t=L[Math.floor(ARS()*L.length)],x=t.x+(ARS()-.5)*7,z=t.z+(ARS()-.5)*7;o.position.set(x,H(x,z)-.5,z);o.scale.set(1.3+ARS()*2.2,17+ARS()*8,1);o.updateMatrix();im.setMatrixAt(i,o.matrix);cx+=x/n;cz+=z/n;}
    im.computeBoundingSphere();im.boundingSphere.radius+=25;im.renderOrder=11;im.userData.noWarm=false;scene.add(im);im.visible=false;LOTES.push({m:im,x:cx,z:cz,lejos:LOW?60:95,zona});}}
ponerRayos(STREES,'sur',2);ponerRayos(TREES.filter(t=>t.kind!=='naranjo'),'stgo',3);
/* polen y semillas: una sola nube de puntos que acompaña a la cámara y se repite cada 26 m */
const polen=(()=>{const n=LOW?70:170,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=ARS()*26;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:WIND,fu:{value:0},alto:{value:700}},
    vertexShader:`uniform float t,fu,alto;varying float a;void main(){vec3 q=position+vec3(sin(t*.31+position.y)*1.4+t*.35,sin(t*.4+position.x*2.)*.8,cos(t*.27+position.z)*1.4);
      q=mod(q-cameraPosition,26.)-13.;vec4 v=viewMatrix*vec4(q+cameraPosition,1.);float d=-v.z;a=fu*smoothstep(1.,3.,d)*smoothstep(13.,8.,length(q))*(.55+.45*sin(t*1.7+position.x*9.));gl_Position=projectionMatrix*v;gl_PointSize=min(9.,(.035+.03*fract(position.z*7.))*alto/max(d,.5));}`,
    fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.||a<.01)discard;gl_FragColor=vec4(1.,.96,.72,a*(1.-r*r)*.85);
      #include <colorspace_fragment>
    }`}));m.frustumCulled=false;m.renderOrder=12;scene.add(m);return m;})();
/* cuánto polen hay en cada lugar */
const POLEN={wallmapu:1,cerro:.8,chimba:.8,chacras:.8,canada:.7,rio:.5};
function aireTick(dt,lugar){const f=polen.material.uniforms.fu;f.value+=((POLEN[lugar]||0)-f.value)*Math.min(1,dt);polen.visible=f.value>.02;polen.material.uniforms.alto.value=renderer.domElement.height;}
