/* =========================================================
   DATOS DE LA BATALLA: tropas, precios, fases y textos.
   Para cambiar la dificultad o la historia, casi siempre basta con tocar este archivo.
   ========================================================= */

/* Medidas del mapa en metros. La plaza de Rancagua es distinta a las demás de Chile:
   las calles llegan al medio de cada costado y forman una cruz. */
export const MAPA={lado:150,plaza:26,calle:7,trinchera:60,anillo0:66,anillo1:78,afuera:112,acequia:121};

/* Los cuatro frentes. (dx,dz) apunta desde la plaza hacia afuera. El norte es -z. */
export const FRENTES={
  N:{dx:0,dz:-1,corto:'Norte',nombre:'Trinchera de la Merced',jefe:'Capitán Santiago Sánchez'},
  S:{dx:0,dz:1,corto:'Sur',nombre:'Trinchera de San Francisco',jefe:'Capitanes Astorga y Millán'},
  E:{dx:1,dz:0,corto:'Oriente',nombre:'Trinchera oriente',jefe:'Capitán Hilario Vial'},
  O:{dx:-1,dz:0,corto:'Poniente',nombre:'Trinchera de la Cuadra',jefe:'Capitán Francisco Molina'},
};

/* bando: P patriota, R realista. alcance en metros, cada = segundos entre ataques, vel en m/s.
   modo: fusil (dispara y gasta cartuchos), mano (bayoneta o sable), canon (daño en área), obrero. */
export const TIPOS={
  infante:  {bando:'P',nombre:'Infante',plural:'Infantes',modo:'fusil',vida:75,dano:10,alcance:20,cada:2.6,vel:5,radio:.8,precio:50,demora:5},
  granadero:{bando:'P',nombre:'Granadero',plural:'Granaderos',modo:'mano',vida:135,dano:17,alcance:2.4,cada:1.1,vel:5.6,radio:.85,precio:65,demora:6},
  dragon:   {bando:'P',nombre:'Dragón',plural:'Dragones',modo:'mano',vida:140,dano:22,alcance:3,cada:1.2,vel:10,radio:1.2,precio:90,demora:8},
  canon:    {bando:'P',nombre:'Cañón',plural:'Cañones',modo:'canon',vida:170,dano:30,alcance:36,cada:5,vel:2.4,radio:1.6,area:4},
  vecino:   {bando:'P',nombre:'Vecino',plural:'Vecinos',modo:'obrero',vida:45,dano:4,alcance:2,cada:1.3,vel:5,radio:.7,precio:40,demora:4},
  ohiggins: {bando:'P',nombre:"Bernardo O'Higgins",plural:"O'Higgins",modo:'mano',vida:420,dano:30,alcance:3,cada:1.1,vel:8.5,radio:1.2},
  chilote:  {bando:'R',nombre:'Infante realista',plural:'Infantes realistas',modo:'fusil',vida:62,dano:8,alcance:19,cada:2.9,vel:4.4,radio:.8},
  talavera: {bando:'R',nombre:'Talavera',plural:'Talaveras',modo:'mano',vida:125,dano:15,alcance:2.4,cada:1.2,vel:5,radio:.85},
  jinete:   {bando:'R',nombre:'Jinete realista',plural:'Jinetes realistas',modo:'mano',vida:120,dano:17,alcance:3,cada:1.2,vel:8.5,radio:1.2},
  canonR:   {bando:'R',nombre:'Cañón realista',plural:'Cañones realistas',modo:'canon',vida:130,dano:46,alcance:42,cada:6,vel:2.8,radio:1.6,area:3.5},
};
export const MAX_GENTE=60, VIDA_BARRICADA=600;

/* Trabajos de los vecinos: dónde se hacen y cuánto rinde cada vecino por segundo. */
export const TRABAJOS={
  viveres:  {x:17,z:17,nombre:'Bodega de víveres',verbo:'Juntar víveres',rinde:.8},
  adobe:    {x:-17,z:17,nombre:'Taller de adobe',verbo:'Hacer adobes',rinde:.6},
  cartuchos:{x:17,z:-17,nombre:'Parque de municiones',verbo:'Armar cartuchos',rinde:.5},
};
export const REPARAR={vida:14,adobe:.8};   // por segundo y por vecino

/* f = cuántos enemigos llegan, d = cuánto daño hacen */
export const DIFICULTAD={
  facil:  {nombre:'Fácil',texto:'Para conocer la batalla',f:.65,d:.75},
  normal: {nombre:'Normal',texto:'Hay que cuidar las cuatro trincheras',f:.85,d:1},
  dificil:{nombre:'Difícil',texto:'Para quien ya sabe de estrategia',f:1.02,d:1.1},
};

/* Fases. oleadas: [segundo, frente, {tipo: cantidad}].
   fin: 'limpio' = termina al rechazar el ataque; 'tiempo' = dura lo que dice; 'salida' = romper el cerco. */
export const FASES=[
  {id:'preparar',hora:'1 de octubre de 1814, al amanecer',titulo:'Prepara la defensa',fin:'tiempo',dura:75,oleadas:[],
    objetivo:'Pon a trabajar a los vecinos y reparte tus tropas',
    historia:"El ejército del rey, al mando de Mariano Osorio, viene sobre Rancagua. Bernardo O'Higgins y Juan José Carrera se encierran en la villa. En las cuatro calles que llegan a la plaza, a una cuadra de distancia, levantan trincheras de adobe.",
    consejo:'Toca un botón de abajo para elegir un grupo y luego toca el mapa para mandarlo. Puedes empezar el combate cuando quieras.'},
  {id:'cuatro',hora:'1 de octubre, en la mañana',titulo:'Primer ataque',fin:'limpio',
    oleadas:[[2,'S',{chilote:5}],[6,'E',{chilote:4}],[10,'O',{chilote:4}],[14,'N',{chilote:3}],[32,'S',{talavera:3,chilote:3}],[36,'O',{chilote:4}]],
    objetivo:'Rechaza el ataque en las cuatro trincheras',
    historia:'Los realistas atacan por las cuatro calles a la vez. En cada trinchera hay un capitán: Astorga y Millán al sur, Molina al poniente, Vial al oriente y Sánchez al norte.',
    consejo:'Detrás de una barricada en pie, tus soldados reciben la mitad del daño.'},
  {id:'talaveras',hora:'1 de octubre, cerca del mediodía',titulo:'Los Talaveras en San Francisco',fin:'limpio',
    oleadas:[[2,'S',{canonR:1,chilote:4}],[8,'S',{talavera:6}],[18,'E',{chilote:5}],[30,'S',{talavera:5,chilote:4}],[34,'O',{jinete:4}],[48,'N',{chilote:4,talavera:3}]],
    objetivo:'Aguanta en el sur y clava el cañón enemigo',
    historia:'Los Talaveras, soldados veteranos que venían de España, atacan por la calle de San Francisco. Desde ahí un cañón realista castiga la trinchera. Los patriotas salieron de su trinchera a pelear por esas piezas.',
    consejo:'El cañón enemigo dispara más lejos que tus fusiles. Manda dragones o granaderos a clavarlo: además ganas cartuchos.'},
  {id:'tarde',hora:'1 de octubre, en la tarde',titulo:'Asalto por los cuatro costados',fin:'limpio',
    oleadas:[[2,'N',{chilote:5,talavera:3}],[4,'E',{canonR:1,chilote:4}],[10,'O',{chilote:6,talavera:3}],[16,'S',{talavera:6,chilote:4}],[36,'E',{talavera:5,jinete:3}],[42,'N',{chilote:5}],[52,'O',{canonR:1,talavera:4}],[60,'S',{chilote:7}]],
    objetivo:'Resiste hasta que caiga la noche',
    historia:'Osorio ordena otro asalto general. Las balas de fusil empiezan a escasear dentro de la plaza. Para los cañones, en cambio, todavía quedan tiros.',
    consejo:'Si se acaban los cartuchos, los infantes pelean a la bayoneta. Pon más vecinos en el parque de municiones.'},
  {id:'noche',hora:'Noche del 1 al 2 de octubre',titulo:'El mensajero',fin:'tiempo',dura:50,noche:true,oleadas:[],eleccion:true,
    objetivo:'Aprovecha la noche para prepararte',
    historia:"De noche, un mensajero logra cruzar las líneas enemigas. O'Higgins le pide a José Miguel Carrera municiones y que ataque con la Tercera División. La respuesta: las municiones solo pueden ir «en la punta de las bayonetas». Al amanecer vendrán a ayudar.",
    consejo:'Elige en qué trabaja la gente esta noche.'},
  {id:'sinagua',hora:'2 de octubre, al amanecer',titulo:'Sin agua',fin:'limpio',sinAgua:true,fuego:true,
    oleadas:[[2,'O',{talavera:5,chilote:5}],[5,'E',{chilote:6,talavera:3}],[14,'S',{canonR:1,talavera:6}],[24,'N',{jinete:5}],[36,'E',{talavera:6,canonR:1}],[44,'O',{chilote:7,jinete:3}],[56,'S',{talavera:7,chilote:5}]],
    objetivo:'Resiste: tus cañones disparan más lento',
    historia:'Los realistas cortaron las acequias que traían agua a la villa. No hay qué beber ni con qué enfriar los cañones. También hay casas en llamas alrededor de la plaza.',
    consejo:'Sin agua, los cañones tardan casi el doble en volver a disparar.'},
  {id:'tercera',hora:'2 de octubre, cerca de las diez',titulo:'¡Polvo en el camino!',fin:'limpio',sinAgua:true,fuego:true,esperanza:true,
    oleadas:[[4,'N',{chilote:5,talavera:4}],[26,'S',{talavera:7,chilote:5}],[30,'E',{talavera:6,jinete:4}],[34,'O',{talavera:6,chilote:6}],[52,'N',{talavera:6,canonR:1}],[62,'S',{jinete:6,talavera:4}]],
    objetivo:'Aguanta: podría venir la Tercera División',
    historia:'Desde la torre de la Merced se ve una nube de polvo al norte: es la Tercera División de Carrera. ¡Hay esperanza! Pero la división se retira sin llegar a la plaza. Todavía hoy los historiadores discuten por qué.',
    consejo:'Guarda a tus dragones: los vas a necesitar para salir.'},
  {id:'salida',hora:'2 de octubre, en la tarde',titulo:'Romper el cerco',fin:'salida',sinAgua:true,fuego:true,
    oleadas:[[1,'N',{chilote:8,talavera:7}],[12,'N',{jinete:5}],[26,'N',{talavera:6}],[24,'S',{talavera:8}],[30,'O',{talavera:7}],[36,'E',{talavera:7}],[50,'S',{talavera:8,jinete:4}],[60,'O',{talavera:8,jinete:4}],[70,'E',{talavera:8,jinete:4}],[82,'S',{talavera:12}],[92,'O',{talavera:12}],[102,'E',{talavera:12}],[115,'S',{jinete:12}],[125,'O',{jinete:12}],[135,'E',{jinete:12}]],
    objetivo:"Saca a O'Higgins y a tu gente por el norte",
    historia:"Ya no se puede defender la plaza. O'Higgins decide abrirse paso a caballo con los que quedan, por la calle de la Merced.",
    consejo:"Toca «¡Todos a la salida!», o manda primero a tus dragones a abrir el paso. Cuando salga O'Higgins, los demás tendrán 25 segundos para seguirlo."},
];
export const NOCHE=[
  {id:'reparar',titulo:'Levantar barricadas',texto:'Las cuatro barricadas quedan como nuevas.'},
  {id:'cartuchos',titulo:'Armar cartuchos',texto:'Amaneces con 180 cartuchos más.'},
  {id:'curar',titulo:'Cuidar a los heridos',texto:'Toda tu gente recupera la vida y vuelven 5 infantes.'},
];

export const REAL=[
  ['Lo que pasó',"El 1 y el 2 de octubre de 1814, O'Higgins y Juan José Carrera resistieron en la plaza de Rancagua contra un ejército más grande. El segundo día, sin agua y casi sin balas, O'Higgins rompió el cerco a caballo por la calle de la Merced."],
  ['Lo que vino después','La batalla se perdió, y con ella terminó la Patria Vieja. Muchos patriotas cruzaron la cordillera hasta Mendoza. Volvieron con el Ejército de los Andes y ganaron en Chacabuco, el 12 de febrero de 1817.'],
  ['Lo que se discute','Las fuentes no están de acuerdo en cuántos soldados hubo ni en por qué se retiró la Tercera División. Cuando dos fuentes se contradicen, los historiadores comparan más documentos.'],
  ['Lo que inventamos','La cantidad de soldados, los recursos, los uniformes simplificados y las casas del mapa son del juego. Las cuatro trincheras, sus capitanes, la falta de agua y de balas, y la salida por la Merced están en las fuentes.'],
];
export const PREGUNTA={texto:'¿Por qué los cañones patriotas disparaban cada vez menos el segundo día?',
  opciones:['Porque no había agua para enfriarlos','Porque se acabó el fierro','Porque era de noche'],buena:0,
  bien:'¡Eso! Sin las acequias no había agua para beber ni para enfriar los cañones.',mal:'Fue por el agua: los realistas cortaron las acequias y no había con qué enfriar los cañones.'};
