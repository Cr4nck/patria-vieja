/* =========================================================
   EQUIPO: armas y armaduras · DIFICULTAD · ENCARGOS «SE BUSCA»
   ========================================================= */
const WEAPONS={
  // guerrero
  sable:{n:'Sable',cls:'guerrero',vis:'sword',atk:0,spd:1,reach:2.7,price:40,d:'Equilibrado y rápido.'},
  lanza:{n:'Lanza',cls:'guerrero',vis:'lance',atk:2,spd:.85,reach:3.7,price:40,d:'Golpea desde más lejos, pero más lento.'},
  macana:{n:'Macana',cls:'guerrero',vis:'stick',atk:1,spd:.95,reach:2.6,stun:.35,price:40,d:'A veces deja mareado al rival.'},
  hacha:{n:'Hacha de leñador',cls:'guerrero',vis:'axe',atk:7,spd:.72,reach:2.9,price:180,lvl:3,d:'Golpe fortísimo, pero lento.'},
  sable2:{n:'Sable de húsar',cls:'guerrero',vis:'sword',atk:9,spd:1.12,reach:2.8,price:320,lvl:5,d:'El sable de los mejores jinetes.'},
  lanza2:{n:'Lanza del toki',cls:'guerrero',vis:'lance',atk:13,spd:.9,reach:3.9,stun:.15,price:480,lvl:7,d:'Larga, firme y certera.'},
  // cazador (ballesta y ballesta2 son arcos: se conserva el id para no romper partidas guardadas)
  ballesta:{n:'Arco de caza',cls:'cazador',vis:'bow',atk:0,spd:1,price:40,d:'Flechas rápidas y certeras.'},
  boleadoras:{n:'Boleadoras',cls:'cazador',vis:'bolas',bolas:1,atk:1,spd:.9,stun:.3,price:40,d:'Enredan las piernas: a veces el rival queda quieto.'},
  honda:{n:'Honda',cls:'cazador',vis:'honda',sling:1,atk:-2,spd:1.35,price:40,d:'Dispara muy rápido, pero cada piedra pega menos.'},
  ballesta2:{n:'Arco grande',cls:'cazador',vis:'bow',fino:1,atk:9,spd:.88,price:300,lvl:4,d:'Más lento, pero cada flecha pega fuerte.'},
  boleadoras2:{n:'Boleadoras de piedra',cls:'cazador',vis:'bolas',bolas:1,atk:11,spd:.95,stun:.4,price:460,lvl:7,d:'Las de los mejores cazadores.'},
  // hierbatero
  baston:{n:'Bastón de hierbas',cls:'hierbatero',vis:'staff',atk:0,spd:1,heal:1,price:40,d:'Equilibrado.'},
  canelo:{n:'Rama de canelo',cls:'hierbatero',vis:'stick',atk:-2,spd:1,heal:1.5,price:40,d:'Cura mucho más, pero pega menos.'},
  varilla:{n:'Varilla de maqui',cls:'hierbatero',vis:'stick',atk:-1,spd:1.3,heal:.9,price:40,d:'Lanza chispas más seguido.'},
  baston2:{n:'Bastón de boldo',cls:'hierbatero',vis:'staff',atk:8,spd:1.05,heal:1.25,price:280,lvl:4,d:'Más fuerte y cura mejor.'},
  canelo2:{n:'Rama de foye sagrado',cls:'hierbatero',vis:'stick',atk:10,spd:1.1,heal:1.8,price:440,lvl:7,d:'La mejor rama para curar.'}
};
const START_W={guerrero:['sable','lanza','macana'],cazador:['ballesta','boleadoras','honda'],hierbatero:['baston','canelo','varilla']};
const START_WM={guerrero:['lanza','macana','sable'],cazador:['boleadoras','honda','ballesta'],hierbatero:['canelo','baston','varilla']};
function startW(cls,fac){return (fac==='mapuche'?START_WM:START_W)[cls];}
function wName(k,fac){return k==='lanza'&&fac==='mapuche'?'Lanza de colihue':WEAPONS[k].n;}
const ARMORS={
  ropa:{n:'Ropa de diario',def:0,price:0,d:'Sin protección.'},
  poncho:{n:'Poncho grueso de lana',nm:'Makuñ grueso de lana',def:.1,price:80,lvl:1,ve:'manta',d:'Abriga y protege un poco.'},
  cuero:{n:'Coleto de cuero',def:.18,price:170,lvl:3,ve:'coleto',d:'Chaqueta gruesa de cuero.'},
  casaca:{n:'Casaca reforzada y rodela',nm:'Coraza de cuero de lobo marino y rodela',def:.27,price:320,lvl:5,ve:'charreteras',shield:'Round_Shield',d:'Con escudo redondo si eres guerrero.'},
  makun_p:{n:'Makuñ del parlamento',def:.3,price:0,premio:1,lvl:1,ve:'manta',d:'Premio de la misión del parlamento de Arauco. Lo lleva quien sabe escuchar.'},
  manta_t:{n:'Manta de arriero',def:.24,price:0,premio:1,lvl:1,ve:'manta',d:'Premio de la misión de Talca. Gruesa y firme, como las de los arrieros.'},
  coraza:{n:'Coraza de acero',nm:'Coraza doble de cuero y escudo',def:.36,price:540,lvl:7,ve:'coraza',shield:'Badge_Shield',d:'La mejor protección del juego.'}
};
const armorName=(id,fac)=>fac==='mapuche'&&ARMORS[id].nm||ARMORS[id].n;
function ensureGear(){S.eq=S.eq||{};S.inv=S.inv||[];if(!S.eq.w||!WEAPONS[S.eq.w]||WEAPONS[S.eq.w].cls!==S.cls)S.eq.w=startW(S.cls,S.fac)[0];if(!S.eq.a||!ARMORS[S.eq.a])S.eq.a='ropa';
  for(const k of [S.eq.w,S.eq.a])if(!S.inv.includes(k))S.inv.push(k);if(!S.inv.includes('ropa'))S.inv.push('ropa');}
function gearLook(fac,cls,gen){const L=Object.assign({},heroLook(fac,cls,gen));const w=WEAPONS[S.eq.w],a=ARMORS[S.eq.a];
  if(w){L.weapon=w.vis;L.fino=w.fino;}
  /* la armadura se ve encima, sin quitar el gorro ni los colores propios del personaje */
  if(a&&a.ve){const r=L.ropa=Object.assign({},L.ropa);if(a.ve==='manta'){r.torso=fac==='mapuche'?'makun':'manta';r.grueso=1;}else if(!(a.ve==='charreteras'&&r.torso==='correaje'))r.torso=a.ve;if(fac==='mapuche'){r.cuero=1;if(a.ve==='charreteras')r.torso='coleto';}}
  if(a&&a.shield&&cls==='guerrero')L.shield=a.shield;
  return L;}
const wpn=()=>WEAPONS[S.eq&&S.eq.w]||WEAPONS.sable;
const armorDef=()=>(ARMORS[S.eq&&S.eq.a]||ARMORS.ropa).def;

/* ---------- Dificultad ---------- */
const DIFF={facil:{n:'Fácil',hp:.8,dmg:.75,wind:.85,cd:1.25,sp:.95},normal:{n:'Normal',hp:1.4,dmg:1.4,wind:.66,cd:.85,sp:1.12},dificil:{n:'Difícil',hp:2,dmg:2,wind:.52,cd:.65,sp:1.25}};
const DF=()=>DIFF[OPT.diff]||DIFF.normal;

/* ---------- Encargos «Se busca»: jefes opcionales repartidos por el mapa ---------- */
const BOUNTIES=[
  {id:'b9',name:'El Zorro del Maule',lvl:7,pos:[150,TZ-255],kind:'Cuatrero',d:'Jefe de cuatreros. Se esconde en los campos al norte de Talca y conoce todos los senderos.',r:260},
  {id:'b8',name:'El capitán Malasombra',lvl:8,pos:[VX-250,30],kind:'Contrabandista',d:'Jefe de los contrabandistas: esconde mercaderías en la caleta de Valparaíso.',r:300},
  {id:'b1',name:'El Cuervo del Mapocho',lvl:4,pos:[-250,-305],kind:'Salteador',d:'Asalta a los arrieros que llegan por La Chimba.',r:120},
  {id:'b2',name:'Doña Ventarrón',lvl:5,pos:[300,270],kind:'Salteador',d:'Roba gallinas y sacos de trigo en las chacras del sur de la ciudad.',r:160},
  {id:'b3',name:'El Tuerto Matías',lvl:7,pos:[-310,160],kind:'Alborotador',d:'Se esconde en las chacras del poniente y no le teme a nadie.',r:240},
  {id:'b4',name:'El Gigante de Huelén',lvl:9,pos:[300,20],kind:'Alborotador',d:'Dicen que mide casi tres metros. Vive al oriente del cerro Santa Lucía.',r:340},
  {id:'b5',name:'El Ñato Rojas',lvl:6,pos:[-230,SZ+220],kind:'Cuatrero',d:'Jefe de cuatreros escondido en el bosque del suroeste.',r:200},
  {id:'b6',name:'La Sombra del Biobío',lvl:8,pos:[230,SZ-320],kind:'Cuatrero',d:'Cruza el río de noche para robar caballos. Ronda la orilla norte.',r:300},
  {id:'b7',name:'El Capitán Sinmapa',lvl:10,pos:[-200,SZ-305],kind:'Dragón',d:'Un oficial perdido en la orilla norte que no acepta rendirse… todavía.',r:450}
];
