/* =========================================================
   LUZ: neblina con sol, sombras de borde suave y hojas que dejan pasar la luz.
   Cambia trozos de los dibujantes de three.js, así que vale para todos los materiales.
   Va antes de que se compile el primero.
   ========================================================= */
{const C=THREE.ShaderChunk,V=v=>`vec3(${v.toArray().map(n=>n.toFixed(4)).join(',')})`;
  /* neblina: hacia el sol se pone dorada. Se mezcla antes del revelado, para que quede igual en celular y en PC */
  C.fog_pars_vertex='#ifdef USE_FOG\n varying vec3 vNb;\n#endif';C.fog_vertex='#ifdef USE_FOG\n vNb=mvPosition.xyz;\n#endif';
  C.fog_pars_fragment='#ifdef USE_FOG\n uniform vec3 fogColor;uniform float fogNear,fogFar;varying vec3 vNb;\n#endif';C.fog_fragment='';
  C.tonemapping_fragment=`#ifdef USE_FOG
  {vec3 nb=fogColor;
  #ifdef TONE_MAPPING
    nb=mix(nb/12.92,pow((nb+.055)/1.055,vec3(2.4)),step(.04045,nb));
  #endif
  float sl=max(dot(normalize(vNb),(viewMatrix*vec4(${V(SUN)},0.)).xyz),0.);nb=mix(nb,nb*vec3(1.3,1.14,.86)+vec3(.06,.035,0.),sl*sl*sl*.8);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,nb,smoothstep(fogNear,fogFar,-vNb.z));}
#endif
`+C.tonemapping_fragment;
  /* sombras: en celular se leen 9 puntos en vez de 17; en todos, se desvanecen al llegar al borde del cuadro */
  let s=C.shadowmap_pars_fragment;const a=s.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),b=s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  if(a>0&&b>a)s=s.slice(0,a)+`#if defined( SHADOWMAP_TYPE_PCF )
      vec2 tx=1./shadowMapSize,uv=shadowCoord.xy*shadowMapSize,f=fract(uv);uv=(floor(uv)+.5)*tx;vec3 wx=vec3(1.-f.x,1.,f.x)*.5,wy=vec3(1.-f.y,1.,f.y)*.5;shadow=0.;
      for(int i=0;i<3;i++)for(int j=0;j<3;j++)shadow+=wx[i]*wy[j]*texture2DCompare(shadowMap,uv+vec2(float(i-1),float(j-1))*tx,shadowCoord.z);
    `+s.slice(b);
  C.shadowmap_pars_fragment=s.replace('return mix( 1.0, shadow, shadowIntensity );','vec2 bd=abs(shadowCoord.xy-.5)*2.;return mix( 1.0, mix(shadow,1.,smoothstep(.8,1.,max(bd.x,bd.y))), shadowIntensity );');}
/* hojas y pasto: la luz del sol los atraviesa cuando se miran contra el sol, y el lado en sombra no queda negro */
const LUZ_HOJA=`{vec3 ld=(viewMatrix*vec4(${SUN.toArray().map(n=>n.toFixed(4)).join(',')},0.)).xyz,vd=normalize(vViewPosition);float verde=smoothstep(.0,.05,diffuseColor.g-diffuseColor.b)*smoothstep(-.04,.02,diffuseColor.g-diffuseColor.r);
  float tras=pow(max(dot(-vd,ld),0.),3.),env=.5-.5*dot(normal,ld);outgoingLight+=diffuseColor.rgb*vec3(1.15,1.1,.42)*verde*(env*.30+tras*(.3+env*.6));}
  #include <opaque_fragment>`;
