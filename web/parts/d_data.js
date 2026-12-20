
/* ---------- Datos del juego ---------- */
const GR=[.2,.56],PU=[.62,.92],BL=[.5,.72];
const LOOK={
  rodriguez:{model:'Rogue_Hooded',rules:[{h:GR,to:0x7c2727}],weapon:'stick',h:1.78},
  javiera:{model:'Mage',rules:[{h:PU,to:0x2f7d68}],h:1.66},
  josefa:{model:'Mage',rules:[{h:PU,to:0x6a3a8c}],h:1.66},
  ruiz:{model:'Barbarian',rules:[{h:BL,to:0xb02a33}],weapon:'halberd',h:1.86},
  Alborotador:{model:'Barbarian',rules:[{h:BL,to:0x7a6a55}],weapon:'stick',h:1.76,noCape:true},
  Salteador:{model:'Barbarian',rules:[{h:BL,to:0x4d4842}],weapon:'stick',h:1.76},
  carrera:{model:'Knight',rules:[{h:[.93,1],to:0x2650b0},{h:[0,.04],to:0x2650b0}],weapon:'sword',h:1.85},
  figueroa:{model:'Knight',show:['Knight_Helmet','1H_Sword','Round_Shield'],h:1.9},
  boss_patriotas:{model:'Knight',show:['Knight_Helmet','2H_Sword'],h:3.1},
  boss_realistas:{model:'Barbarian',rules:[{h:BL,to:0x2650b0}],weapon:'halberd',h:3.1,show:['Barbarian_Hat']},
  jefe:{model:'Barbarian',rules:[{h:BL,to:0x5a2a2a}],weapon:'stick',h:2.0,show:['Barbarian_Hat']},
  weychafe:{model:'Barbarian',rules:[{h:BL,to:0x23233f}],weapon:'lance',band:0xdadbe4,h:1.84,noCape:true},
  lawentuchefe:{model:'Rogue_Hooded',rules:[{h:GR,to:0x3c6a3a}],weapon:'stick',band:0xdadbe4,h:1.66,noCape:true},
  toki:{model:'Barbarian',rules:[{h:BL,to:0x7a1c22}],weapon:'lance',band:0xe8e8f0,h:1.95},
  Cuatrero:{model:'Rogue_Hooded',rules:[{h:GR,to:0x5a4a3a}],weapon:'stick',h:1.76},
  Hondero:{model:'Rogue',rules:[{h:GR,to:0x6a5a3a}],h:1.7},
  'Dragón':{model:'Knight',rules:[{h:[.93,1],to:0x2a4a9a},{h:[0,.04],to:0x2a4a9a}],show:['Knight_Helmet'],weapon:'sword',h:1.82},
  boss_mapuche:{model:'Knight',rules:[{h:[.93,1],to:0x2a4a9a},{h:[0,.04],to:0x2a4a9a}],show:['Knight_Helmet','Badge_Shield'],weapon:'sword',h:3.1},
};
const KIT={
  rodriguez:{name:'Manuel Rodríguez',role:'Joven abogado patriota',hp:110,atk:14,range:'melee',skill:{n:'Disfraz',cd:9,fn:'smoke'},burst:{n:'Montonera',fn:'spin'}},
  ruiz:{name:'Sargento Ruiz',role:'Guardia de La Moneda',hp:150,atk:12,range:'melee',skill:{n:'Molinete',cd:8,fn:'spinSkill'},burst:{n:'Carga de dragones',fn:'spin'}},
  javiera:{name:'Javiera Carrera',role:'Patriota de Santiago',hp:95,atk:10,range:'ranged',skill:{n:'Ánimo',cd:10,fn:'heal'},burst:{n:'Bandera',fn:'field'}},
  carrera:{name:'José Miguel Carrera',role:'El mejor soldado patriota',hp:150,atk:16,range:'melee',skill:{n:'Sablazo de húsar',cd:6,fn:'dash'},burst:{n:'Carga de caballería',fn:'wave'}},
  figueroa:{name:'Tomás de Figueroa',role:'El mejor soldado del rey',hp:170,atk:15,range:'melee',skill:{n:'Muro de escudo',cd:7,fn:'shield'},burst:{n:'Molinete del coronel',fn:'spin'}},
  josefa:{name:'Doña Josefa',role:'Vecina realista',hp:95,atk:10,range:'ranged',skill:{n:'Remedio',cd:10,fn:'heal'},burst:{n:'Cuidados',fn:'field'}},
  weychafe:{name:'El weychafe',role:'Guerrero del lof',hp:150,atk:13,range:'melee',skill:{n:'Molinete de lanza',cd:8,fn:'spinSkill'},burst:{n:'Malón',fn:'spin'}},
  lawentuchefe:{name:'La lawentuchefe',role:'Sabia de las hierbas',hp:95,atk:10,range:'ranged',skill:{n:'Lawen',cd:10,fn:'heal'},burst:{n:'Ramas de canelo',fn:'field'}},
  toki:{name:'El toki',role:'Jefe de los weychafe',hp:170,atk:16,range:'melee',skill:{n:'Carga de lanza',cd:6,fn:'dash'},burst:{n:'Fuerza del butalmapu',fn:'wave'}},
};
const FAC={
  patriotas:{name:'Patriotas',place:'Plaza de Armas',year:'Septiembre de 1810',color:'#3a6ee8',hero:'yo',ally:'rodriguez',giverName:'el alcalde',token:'Invitación entregada',introTitle:'Santiago, septiembre de 1810',
    blurb:'Ayuda a reunir a los vecinos para el cabildo abierto del 18 de septiembre.',start:[0,26,Math.PI],
    giver:'alcalde',helpers:['ramon','javiera','tomas'],quest:'El cabildo abierto',foe:'Alborotador',
    spawn:[[-128,29],[-117,27],[-108,31],[-120,33,1]],fight:[-118,30],
    lines:{
      0:['¡Bienvenido a Santiago, {n}! Es septiembre de 1810 y la ciudad está revuelta.','El rey Fernando VII está preso en Francia por orden de Napoleón. Muchos vecinos quieren formar una junta que gobierne en su nombre.','Habrá un cabildo abierto en el Real Tribunal del Consulado, en la calle Compañía. Lleva invitaciones a tres vecinos: Ramón en el mercado de la Plaza, Javiera Carrera en la calle Huérfanos y el maestro Tomás en la calle Santo Domingo.'],
      2:['¡Llegaron las tres invitaciones! Bien hecho.','Pero unos alborotadores quieren impedir la reunión frente al Consulado, en la calle Compañía.','Te presento a Manuel Rodríguez, un joven abogado que conoce cada rincón de Santiago. Irá contigo. ¡Defiendan la entrada!'],
      4:['¡El Consulado está a salvo! El cabildo abierto puede comenzar.','Gracias a ti, Santiago da su primer paso para gobernarse a sí mismo.'],
      7:['¡Lo lograste, {n}! El motín terminó y la Junta sigue en pie.','Santiago no olvidará lo que hiciste junto a Carrera.']},
    obj:{0:'Habla con el alcalde, frente al Cabildo',1:'Entrega las invitaciones',2:'Vuelve con el alcalde',3:'Defiende el Consulado (calle Compañía)',4:'Vuelve con el alcalde',5:'Busca a José Miguel Carrera en La Cañada',6:'Detén el motín de Figueroa en la Plaza de Armas',7:'Vuelve con el alcalde',8:'¡Ganaste! Explora la ciudad'},
    champ:'carrera',boss:{name:'Coronel Figueroa',pos:[0,-13],intro:['¡Abajo la Junta! ¡Viva el rey!','Esta plaza es mía. ¡Nadie me detendrá!']},
    next:['Pero escucha: dicen que el coronel Tomás de Figueroa, el mejor soldado del rey, prepara un motín para derribar la Junta.','Busca a José Miguel Carrera en La Cañada. Es el mejor soldado patriota: con él, podrán detenerlo.'],
    truth2:['El 1 de abril de 1811, el coronel realista Tomás de Figueroa encabezó un motín en Santiago para derribar la Junta. Las tropas de la Junta lo vencieron en la Plaza de Armas.','Después del motín, la Junta disolvió la Real Audiencia.','José Miguel Carrera no estuvo en esa pelea: volvió de España en julio de 1811. Pero pronto se convirtió en el líder más importante de la Patria Vieja.'],
    truth:['El 18 de septiembre de 1810 se reunió un cabildo abierto en el edificio del Real Tribunal del Consulado, en Santiago, con unos 400 vecinos.','Formaron la Primera Junta Nacional de Gobierno, presidida por Mateo de Toro y Zambrano, que gobernaría en nombre del rey preso.','Fue el primer paso hacia la independencia, que Chile declaró en 1818. Por eso celebramos el 18 de septiembre.','Javiera Carrera y Manuel Rodríguez fueron personas reales: ella fue una gran patriota y él, años después, un famoso guerrillero de la independencia.']},
  realistas:{name:'Realistas',place:'Real Audiencia',year:'Septiembre de 1810',color:'#d8343f',hero:'yo',ally:'ruiz',giverName:'el oidor',token:'Carta entregada',introTitle:'Santiago, septiembre de 1810',
    blurb:'Trabajas para la Real Audiencia, que quiere que el reino siga obedeciendo a España.',start:[-14,-26,Math.PI*.9],
    giver:'oidor',helpers:['pedro','josefa','ruiz'],quest:'Fieles al rey',foe:'Salteador',
    spawn:[[-112,224],[-101,221],[-93,228],[-103,230,1]],fight:[-102,225],
    lines:{
      0:['Buenos días, {n}. Soy oidor de la Real Audiencia, el tribunal más alto del reino.','Muchos vecinos quieren formar una junta. La Audiencia piensa que el reino debe obedecer al Consejo de Regencia, que gobierna España mientras el rey está preso.','Lleva estas cartas a tres vecinos fieles al rey: don Pedro en la calle Huérfanos, doña Josefa en la calle Agustinas y el sargento Ruiz, que vigila La Moneda.'],
      2:['Cartas entregadas. Muy bien.','Ahora hay que mandar la respuesta al virrey del Perú, pero unos salteadores asaltan a los correos en La Cañada. ¡Despejen el camino!'],
      4:['El correo ya salió por La Cañada. Buen trabajo.','Aunque, entre nosotros, presiento que la junta se formará igual…'],
      7:['¡Victoria, {n}! El comandante se rindió en la Plaza.','El rey sabrá de tu valor. Aunque la historia real, ya verás, fue distinta…']},
    obj:{0:'Habla con el oidor, frente a la Real Audiencia',1:'Entrega las cartas',2:'Vuelve con el oidor',3:'Despeja La Cañada de salteadores',4:'Vuelve con el oidor',5:'Busca al coronel Figueroa junto al Puente de Cal y Canto',6:'Vence al comandante de la Junta en la Plaza de Armas',7:'Vuelve con el oidor',8:'¡Ganaste! Explora la ciudad'},
    champ:'figueroa',boss:{name:'Comandante de la Junta',pos:[0,-13],intro:['¡La Junta no se toca!','Ríndanse, soldados del rey. ¡Esta plaza es nuestra!']},
    next:['Pero hay algo más. El coronel Tomás de Figueroa, el mejor soldado del rey, quiere recuperar la Plaza de Armas para la Audiencia.','Búscalo junto al Puente de Cal y Canto y únete a él.'],
    truth2:['El 1 de abril de 1811 el coronel Tomás de Figueroa encabezó un motín realista en Santiago. En la historia real fracasó: las tropas de la Junta lo vencieron en la Plaza de Armas.','Después, la Junta disolvió la Real Audiencia.','En el juego tú puedes cambiar el final, pero esa vez ganaron los patriotas.'],
    truth:['En 1810 la Real Audiencia se opuso a formar una junta y quiso que Chile obedeciera al Consejo de Regencia de España.','Aun así, el 18 de septiembre de 1810 se formó la Primera Junta de Gobierno.','En abril de 1811, después de un intento de golpe realista llamado el motín de Figueroa, la Junta disolvió la Real Audiencia.']},
  mapuche:{name:'Pueblo mapuche',place:'Lof al sur del Biobío',year:'Primavera de 1810',color:'#8a5ad8',hero:'yo',ally:'weychafe',giverName:'el lonko',token:'Llamado al trawün entregado',introTitle:'Wallmapu, primavera de 1810',
    blurb:'Vives en un lof del Wallmapu. Llegan noticias de Santiago y tu comunidad debe decidir qué hacer.',start:[16,SZ+44,-Math.PI/2],
    giver:'lonko',helpers:['machi','tejedora','lawentuchefe'],quest:'El trawün del lof',foe:'Cuatrero',bossFoe:'Dragón',
    spawn:[[CORRAL.x-18,CORRAL.z-6],[CORRAL.x-16,CORRAL.z+6],[CORRAL.x-22,CORRAL.z],[CORRAL.x-26,CORRAL.z+3,1]],fight:[CORRAL.x-18,CORRAL.z],
    lines:{
      0:['Mari mari, {n}. Soy el lonko de este lof.','Llegó un werken con noticias de Santiago: los criollos formaron una Junta y dicen que van a gobernar mientras el rey de España está preso.','Tenemos que decidir qué hacer, y eso se decide entre todos, en un trawün. Lleva el llamado a tres personas: la machi, junto al rewe; la tejedora, junto a su witral; y la lawentuchefe, que junta hierbas cerca de la laguna.'],
      2:['¡Todos vendrán al trawün! Bien hecho.','Pero hay un problema: unos cuatreros, ladrones de caballos, aprovechan el revuelo para robar los caballos del corral.','Te presento al weychafe del lof. Irá contigo. ¡Que se rindan y devuelvan los caballos!'],
      4:['¡Los caballos están de vuelta en el corral! Gracias, {n}.','En el trawün conversamos mucho. Decidimos que queremos paz y comercio, pero que todos deben respetar nuestra tierra, como dicen los parlamentos.'],
      7:['¡Lo lograste, {n}! El capitán se rindió y aceptó hacer un parlamento antes de cruzar el río.','Nuestro lof te recordará, como recordamos a los grandes weychafe.']},
    obj:{0:'Habla con el lonko, en el centro del lof',1:'Lleva el llamado al trawün',2:'Vuelve con el lonko',3:'Detén a los cuatreros junto al corral',4:'Vuelve con el lonko',5:'Busca al toki en el cerro mirador',6:'Defiende el vado del Biobío',7:'Vuelve con el lonko',8:'¡Ganaste! Explora el Wallmapu'},
    champ:'toki',boss:{name:'Capitán de la frontera',pos:[78,SZ-186],intro:['¡Abran paso! Tengo órdenes de cruzar el río.','Levantaremos un fuerte nuevo, con o sin parlamento.']},
    next:['Pero escucha: un werken avisa que un capitán de la frontera quiere cruzar el Biobío con sus dragones para levantar un fuerte nuevo, sin hacer parlamento.','Busca al toki en el cerro mirador, al oeste. Cuando hay peligro, los lonkos lo eligen para guiar a los weychafe. Con él, defiendan el vado.'],
    truth:['En 1810 el pueblo mapuche vivía libre al sur del río Biobío. Cada lof tenía su lonko, y para decidir cosas importantes se reunían en un trawün o en grandes parlamentos.','Cuando se formó la Junta de Santiago, la noticia llegó al sur. Para los lonkos lo más importante era que se respetaran su territorio y los acuerdos de los parlamentos.','Durante la Patria Vieja, patriotas y realistas buscaron el apoyo mapuche. Muchas comunidades apoyaron al rey, que había firmado esos acuerdos; otras se mantuvieron aparte o se acercaron a los patriotas.'],
    truth2:['El capitán de la frontera y la defensa del vado son parte del juego, no de la historia.','Lo real: la frontera del Biobío duró hasta la segunda mitad del siglo XIX. En 1825 la república de Chile y los lonkos firmaron el Parlamento de Tapihue.','Entre 1861 y 1883 el Estado de Chile ocupó la Araucanía con su ejército. Hoy el pueblo mapuche es el pueblo originario más numeroso de Chile y mantiene vivos su idioma, el mapudungun, y sus tradiciones.']}
};
const NPCS=[
  {id:'alcalde',only:'patriotas',name:'El alcalde',role:'Cabildo de Santiago',pos:[9,-33],look:{model:'Mage',rules:[{h:PU,to:0x26243a}],h:1.8}},
  {id:'ramon',only:'patriotas',name:'Ramón',role:'Comerciante',pos:[11,13.6],look:{model:'Barbarian',rules:[{h:BL,to:0x8a4b2a}],h:1.8},say:'¿Una invitación al cabildo? Yo dudaba… pero si el Cabildo nos llama, iré. Quiero poder comerciar con otros países, no solo con España.'},
  {id:'javiera',only:'patriotas',name:'Javiera Carrera',role:'Patriota de Santiago',pos:[-60,90],look:LOOK.javiera,join:1,say:'¿Una invitación al cabildo? ¡Claro que iré! Y te acompaño: hacen falta manos y valor. Sé curar heridas y dar ánimo.'},
  {id:'tomas',only:'patriotas',name:'El maestro Tomás',role:'Maestro de escuela',pos:[66,-91],look:{model:'Mage',rules:[{h:PU,to:0x3b3b5e}],h:1.75},say:'¡Gracias! Mañana les contaré a mis alumnos que en Santiago se está escribiendo historia.'},
  {id:'oidor',only:'realistas',name:'El oidor',role:'Real Audiencia',pos:[-12,-33],look:{model:'Mage',rules:[{h:PU,to:0x1c1a26}],h:1.8}},
  {id:'pedro',only:'realistas',name:'Don Pedro',role:'Comerciante español',pos:[60,90],look:{model:'Barbarian',rules:[{h:BL,to:0x6a2a4a}],h:1.8},say:'¿Una carta de la Audiencia? Llegué de Cádiz hace veinte años y sigo fiel al rey. Cuente conmigo.'},
  {id:'josefa',only:'realistas',name:'Doña Josefa',role:'Vecina realista',pos:[-60,150],look:LOOK.josefa,join:1,say:'Mi familia sirve al rey desde hace generaciones. Iré contigo: sé de remedios y de cuidar a los heridos.'},
  {id:'ruiz',only:'realistas',name:'Sargento Ruiz',role:'Guardia de La Moneda',pos:[-188,211],look:LOOK.ruiz,join:1,say:'¿Carta del oidor? Dígale que la guardia es leal. Y yo mismo lo acompaño: un sargento no deja solo a un compañero.'},
  {id:'carrera',only:'patriotas',name:'José Miguel Carrera',role:'El mejor soldado patriota',pos:[60,222],look:LOOK.carrera,join:1,champ:1,say:'¿Figueroa quiere derribar la Junta? Entonces vamos juntos, {n}. ¡A la Plaza de Armas!',wait:'Soy José Miguel Carrera, soldado. Si algún día la Patria me necesita, aquí estaré.'},
  {id:'figueroa',only:'realistas',name:'Tomás de Figueroa',role:'El mejor soldado del rey',pos:[-22,-208],look:LOOK.figueroa,join:1,champ:1,say:'El oidor te manda, ¿eh? Bien, {n}. Marchemos a la Plaza de Armas. ¡Por el rey!',wait:'Soy el coronel Tomás de Figueroa. Vigilo el puente por orden del rey.'},
  {id:'nina',name:'Catalina',role:'Niña de Santiago',pos:[-9,11],look:{model:'Rogue',rules:[{h:GR,to:0xd0607a}],h:1.3},say:'¿Sabías que en las tertulias la gente conversa de política hasta tarde? Mi mamá dice que antes eso no pasaba.'},
  {id:'centinela',name:'Centinela',role:'Dragón de la guardia',pos:[-168,212],look:{model:'Knight',show:['Knight_Helmet'],h:1.85},say:'Esta es la Real Casa de Moneda. La diseñó el arquitecto Joaquín Toesca y se terminó en 1805.'},
  {id:'aguatero',name:'El aguatero',role:'Vende agua',pos:[6,6],heal:1,look:{model:'Barbarian',rules:[{h:BL,to:0xb08a5a}],h:1.75,noCape:true},say:'¡Agua fresquita de la pila! Tome, que el día está caluroso. (Tu equipo recupera toda la vida.)'},
  {id:'vendedora',name:'La vendedora',role:'Mercado de la Plaza',pos:[-3,13.6],look:{model:'Rogue',rules:[{h:GR,to:0xd89a40}],h:1.62},say:'En la Plaza de Armas se hace el mercado: hay frutas, verduras, pan y mote con huesillo. ¡Pase, vea!'},
  {id:'lavandera',name:'Lavandera',role:'Orilla del Mapocho',pos:[-90,-214],look:{model:'Rogue',rules:[{h:GR,to:0x4a6a8a}],h:1.62},say:'Lavamos la ropa en el Mapocho. Cuando llueve mucho, el río crece, y por eso construyeron los tajamares.'},
  {id:'fraile',name:'Fray Andrés',role:'Convento de San Francisco',pos:[30,251],heal:1,look:{model:'Rogue_Hooded',rules:[{h:GR,to:0x6a5a48}],h:1.75,noCape:true},say:'Esta iglesia de San Francisco es de las más antiguas de Santiago. Descansen un poco. (Tu equipo recupera toda la vida.)'},
  {id:'arriero',name:'Arriero',role:'La Chimba',pos:[-22,-292],look:{model:'Barbarian',rules:[{h:BL,to:0x9a3a2a}],h:1.8},say:'Traigo mulas con carga desde el norte. Para entrar a la ciudad hay que cruzar el Puente de Cal y Canto.'},
  {id:'mapuche',name:'Werken',role:'Mensajero de un lof del sur',pos:[166,98],look:{model:'Rogue',rules:[{h:GR,to:0x2a2a44}],band:0xd8d8e0,h:1.75},say:'Mari mari. Vengo del sur del Biobío. Este cerro mi gente lo llamaba Huelén. Escucho lo que pasa en Santiago, y mi pueblo decidirá en un trawün qué hacer con esta guerra de los huinca. Si quieres conocer mi tierra, el carretero de La Cañada viaja al sur.'},
  {id:'carretero',name:'Carretero',role:'Viaja al sur del Biobío',pos:[-104,237],face:Math.PI,travel:'sur',look:{model:'Barbarian',rules:[{h:BL,to:0x8a6a3a}],h:1.8,noCape:true},say:'Mi carreta va por el camino real hasta la frontera del Biobío. Es un viaje largo, pero aquí lo hacemos en un ratito. ¿Subes?'},
  {id:'carretero2',name:'Carretero',role:'Viaja a Santiago',pos:[28,SZ-298],face:0,travel:'stgo',look:{model:'Barbarian',rules:[{h:BL,to:0x8a6a3a}],h:1.8,noCape:true},say:'Esta es la orilla norte del Biobío. Al sur del río empieza el territorio mapuche. ¿Volvemos a Santiago?'},
  {id:'lonko',only:'mapuche',name:'El lonko',role:'Autoridad del lof',pos:[LOF.x-1,LOF.z-4],face:Math.PI/2,look:{model:'Barbarian',rules:[{h:BL,to:0x1f1f38}],band:0xe8e8f0,h:1.85,noCape:true}},
  {id:'machi',only:'mapuche',name:'La machi',role:'Autoridad espiritual y sanadora',pos:[REWE.x+3,REWE.z+3],face:Math.PI/4,look:{model:'Mage',rules:[{h:PU,to:0x2a2a5a}],band:0xe8e8f0,h:1.66},say:'El trawün es importante. Iré, y pediré por que nuestra gente tome una buena decisión. Gracias por traer el llamado.'},
  {id:'tejedora',only:'mapuche',name:'La tejedora',role:'Teje en su witral',pos:[TELAR.x+2.4,TELAR.z+1],face:-Math.PI/2,look:{model:'Rogue',rules:[{h:GR,to:0x8a2a2a}],band:0xe8e8f0,h:1.62},say:'¿Un trawün? Allí estaré. Mira este makuñ que tejo: cada dibujo tiene un significado. Las tejedoras guardamos la memoria de nuestro pueblo en la lana.'},
  {id:'lawentuchefe',only:'mapuche',name:'La lawentuchefe',role:'Sabia de las hierbas',pos:[150,SZ+168],face:0,look:LOOK.lawentuchefe,join:1,say:'¿Un trawün? Iré, y te acompaño desde ya: conozco el lawen, las hierbas que curan. Si hay peligro, yo cuido al equipo.'},
  {id:'toki',only:'mapuche',name:'El toki',role:'Jefe de los weychafe',pos:[MIRA.x+4,MIRA.z+2],face:Math.PI/2,look:LOOK.toki,join:1,champ:1,say:'El lonko te manda, ¿eh? Bien, {n}. Vamos al vado: nadie cruza nuestra tierra sin parlamento.',wait:'Soy el toki. Desde este cerro vigilo el Biobío. Cuando hay peligro, los lonkos me eligen para guiar a los weychafe.'},
  {id:'rayen',name:'Rayén',role:'Niña del lof',pos:[LOF.x+10,LOF.z+14],face:Math.PI/2,look:{model:'Rogue',rules:[{h:GR,to:0x6a3a8a}],h:1.3},say:'Mi abuela dice que el pehuén es un árbol sagrado. ¡Los piñones cocidos son lo más rico que hay!'},
  {id:'kuku',name:'La kuku',role:'Abuela que cuenta epew',pos:[LOF.x-18,LOF.z+16],face:Math.PI/2,heal:1,look:{model:'Mage',rules:[{h:PU,to:0x4a2a3a}],band:0xe8e8f0,h:1.58},say:'Te cuento un epew, un relato antiguo: hace mucho, la serpiente del agua, Kai Kai, hizo subir el mar, y la serpiente de la tierra, Treng Treng, levantó los cerros para salvar a la gente. Toma esta agüita de hierbas. (Tu equipo recupera toda la vida.)'},
  {id:'palife',name:'Jugador de palín',role:'Cancha de palín',pos:[PALIN.x-20,PALIN.z-16],face:0,look:{model:'Rogue',rules:[{h:GR,to:0x2a4a6a}],weapon:'stick',band:0xdadbe4,h:1.75},say:'¿Juegas palín? Se juega con un wiño, un palo curvo, y una pelotita llamada pali. Antes de un partido grande, los dos lof se visitan y se hacen amigos.'},
  {id:'armero',name:'El armero',role:'Armas y armaduras',shop:1,pos:[-16,-6],face:Math.PI/2,look:{model:'Barbarian',rules:[{h:BL,to:0x4a3a2a}],h:1.85,noCape:true,show:['Barbarian_Hat']},say:'¡Pase, pase! Aquí tengo sables, lanzas, ballestas y armaduras.'},
  {id:'maestro',name:'El maestro de armas',role:'Entrenamiento y habilidades',train:1,pos:[-16,9],face:Math.PI/2,look:{model:'Knight',rules:[{h:BL,to:0x3a3a4a}],h:1.8,noCape:true},say:'Un buen soldado entrena todos los días. ¿Practicamos?',say2:'Te pongo un rival de tu nivel. Si lo haces rendirse, aprendes el doble. También puedo ayudarte a ordenar tus habilidades.'},
  {id:'pregonero',name:'El pregonero',role:'Encargos «Se busca»',board:1,pos:[15,4],face:-Math.PI/2,look:{model:'Mage',rules:[{h:PU,to:0x7a5a2a}],h:1.75},say:'¡Se buscan bandidos! Quien los haga rendirse recibirá una recompensa.'},
  {id:'rutrafe',name:'El rütrafe',role:'Platero y armero del lof',shop:1,pos:[LOF.x+14,LOF.z-16],face:Math.PI,look:{model:'Barbarian',rules:[{h:BL,to:0x3a2a3a}],band:0xe8e8f0,h:1.8,noCape:true},say:'Mari mari. Hago joyas de plata, lanzas y corazas de cuero. ¿Qué necesitas?'},
  {id:'kimche',name:'El kimche',role:'Sabio y maestro del lof',train:1,pos:[LOF.x-16,LOF.z-14],face:Math.PI*.75,look:{model:'Mage',rules:[{h:PU,to:0x3a2a22}],band:0xd8d8e0,h:1.75},say:'Mari mari. El que sabe escuchar y practicar se vuelve fuerte. ¿Entrenamos?',say2:'Te traigo un compañero de práctica de tu nivel. Si ganas, aprendes el doble. También puedo ayudarte a ordenar tus habilidades.'},
  {id:'werken2',name:'El werken',role:'Encargos «Se busca»',board:1,pos:[LOF.x+20,LOF.z+2],face:-Math.PI/2,look:{model:'Rogue',rules:[{h:GR,to:0x2a2a44}],band:0xd8d8e0,h:1.75},say:'Traigo noticias de todo el territorio: hay bandidos que nadie ha podido detener.'},
  {id:'centinela2',name:'Centinela',role:'Fuerte de la frontera',pos:[FUERTE.x,FUERTE.z+21],face:0,look:{model:'Knight',show:['Knight_Helmet'],h:1.85},say:'Este es un fuerte de la frontera. Al sur del Biobío está el territorio mapuche. Para cruzar con soldados, primero hay que hacer un parlamento con los lonkos.'}
];
const FICHAS=[
  {pos:[-7,-7],t:'La Plaza de Armas',q:['¿Quién fundó Santiago en 1541?', 'Pedro de Valdivia', 'Bernardo O\'Higgins', 'José Miguel Carrera'],d:'Pedro de Valdivia fundó Santiago el 12 de febrero de 1541. La ciudad se trazó como un tablero de ajedrez alrededor de esta plaza, y así sigue hasta hoy.'},
  {pos:[-30,-244],t:'El Puente de Cal y Canto',q:['¿Qué río cruzaba el puente de Cal y Canto?', 'El Mapocho', 'El Maipo', 'El Biobío'],d:'Este puente de piedra sobre el Mapocho se terminó en 1782 y tenía 11 arcos. Unía la ciudad con La Chimba. Fue demolido en 1888.'},
  {pos:[HILL.x,HILL.z],t:'El cerro Santa Lucía',q:['¿Cómo llamaban los pueblos originarios al cerro Santa Lucía?', 'Huelén', 'Manquehue', 'Aconcagua'],d:'Los pueblos originarios lo llamaban Huelén. A sus pies Pedro de Valdivia fundó Santiago en 1541.'},
  {pos:[-170,210],t:'La Real Casa de Moneda',q:['¿Qué es hoy la antigua Real Casa de Moneda?', 'La casa de gobierno: el Palacio de La Moneda', 'Un museo de trenes', 'La Catedral de Santiago'],d:'Aquí se acuñaban las monedas del reino. Se terminó en 1805 y desde 1846 es la casa de gobierno: el Palacio de La Moneda.'},
  {pos:[-33,9],t:'La Catedral',q:['¿Qué arquitecto trabajó durante años en la Catedral?', 'Joaquín Toesca', 'Pedro de Valdivia', 'Diego Portales'],d:'En 1810 la Catedral de Santiago todavía se estaba construyendo. El arquitecto Joaquín Toesca trabajó en ella durante años.'},
  {pos:[60,-217],t:'Los tajamares',q:['¿Para qué servían los tajamares?', 'Para proteger la ciudad de las crecidas del río', 'Para guardar el trigo', 'Para vigilar los barcos'],d:'Son murallas de piedra a la orilla del Mapocho, hechas para proteger la ciudad de las crecidas del río.'},
  {pos:[40,SZ-194],t:'El río Biobío',q:['Desde 1641, ¿qué separaba el río Biobío?', 'El reino de España y el territorio mapuche', 'Chile y Argentina', 'Santiago y Valparaíso'],d:'Desde el Parlamento de Quilín, en 1641, este río fue la frontera entre el reino de España y el territorio mapuche. Al norte mandaba el rey; al sur, los lonkos.'},
  {pos:[LOF.x-16,LOF.z+4],t:'La ruka',q:['¿Hacia dónde mira la puerta de la ruka?', 'Hacia el oriente, por donde sale el sol', 'Hacia el mar', 'Hacia el río'],d:'Es la casa tradicional mapuche, hecha de madera y paja. Su puerta mira hacia el oriente, por donde sale el sol, y en el centro tiene un fogón donde la familia cocina y conversa.'},
  {pos:[REWE.x-4,REWE.z-5],t:'El rewe y la machi',q:['¿Quién sube al rewe en las ceremonias?', 'La machi', 'El gobernador', 'El capitán del fuerte'],d:'El rewe es un tronco tallado con escalones. La machi, autoridad espiritual y sanadora, sube a él en las ceremonias, rodeada de ramas de canelo, el árbol sagrado.'},
  {pos:[PALIN.x+10,PALIN.z],t:'El palín',q:['¿A qué deporte se parece el palín?', 'Al hockey', 'Al fútbol', 'Al básquetbol'],d:'Es un deporte mapuche muy antiguo, parecido al hockey: se juega con un palo curvo (wiño) y una pelota pequeña (pali). Servía también para unir a las comunidades.'},
  {pos:[FUERTE.x+24,FUERTE.z+28],t:'Los parlamentos',q:['¿Cuál fue el último parlamento de la colonia?', 'El Parlamento de Negrete, en 1803', 'El Parlamento de Quilín, en 1641', 'El cabildo abierto de 1810'],d:'Eran grandes reuniones entre autoridades españolas y lonkos mapuche para acordar paz, comercio y fronteras. Hubo muchos. El último de la colonia fue el Parlamento de Negrete, en 1803.'},
  {pos:[MIRA.x+10,MIRA.z-10],t:'La araucaria',q:['¿Qué alimento importante da la araucaria?', 'Los piñones', 'Las manzanas', 'El maíz'],d:'La araucaria o pehuén puede vivir más de mil años. Sus piñones fueron un alimento muy importante, sobre todo para los pewenche, la «gente del pehuén».'},
  {pos:[TELAR.x-3,TELAR.z-5],t:'La platería mapuche',q:['¿Qué es un trarilonko?', 'Un cintillo de plata para la cabeza', 'Un instrumento musical', 'Un tipo de ruka'],d:'Los rütrafe, orfebres mapuche, hacían joyas de plata como el trarilonko, un cintillo para la cabeza, y el trapelakucha, un adorno para el pecho.'}
];
const SIDE={
  patriotas:{giver:'nina',title:'Las hojas de Catalina',item:'hojas de cuaderno',
    offer:['¡Ay! El viento se llevó las hojas de mi cuaderno por toda la ciudad.','¿Me ayudas a juntar 5? Brillan de color celeste. Mira el mapa.'],
    wait:'¿Encontraste mis hojas? Todavía me faltan.',done:'¡Mis hojas! Gracias. Aquí anoto todo lo que la gente dice del cabildo. Toma, te regalo 50 reales.',
    pos:[[-90,-60],[90,0],[-30,120],[150,150],[-150,-30]]},
  realistas:{giver:'centinela',title:'Provisiones para la guardia',item:'sacos de harina',
    offer:['Se cayeron sacos de harina de una carreta por toda la ciudad.','Tráeme 5, o la guardia se quedará sin pan. Brillan de color celeste en el mapa.'],
    wait:'Todavía faltan sacos.',done:'¡Bien! Con esto comemos toda la semana. Toma 50 reales de recompensa.',
    pos:[[-210,180],[30,225],[90,210],[-90,150],[150,90]]},
  mapuche:{giver:'rayen',title:'Los piñones de Rayén',item:'piñones',
    offer:['¡Se me rompió el canasto y se cayeron los piñones por el camino al cerro!','¿Me ayudas a juntar 5? Brillan de color celeste. Mira el mapa.'],
    wait:'¿Encontraste mis piñones? Todavía me faltan.',done:'¡Mis piñones! Mi abuela los va a cocer para todos. Toma, te regalo 50 reales.',
    pos:[[-60,SZ-20],[-110,SZ-60],[-150,SZ-100],[-180,SZ-80],[-90,SZ+90]]}
};
const CHESTS=[[-200,-305],[300,60],[262,128],[-300,240],[120,-305],[-270,-150],[180,250],[-150,-340],[-250,SZ+120],[230,SZ+120],[-30,SZ+240],[-230,SZ-200],[150,SZ-300],[-120,SZ+200]];
const FAROLES=[{id:'plaza',name:'Plaza de Armas',pos:[16,-10]},{id:'puente',name:'Puente de Cal y Canto',pos:[-40,-212]},{id:'lucia',name:'Cumbre del Santa Lucía',pos:[HILL.x+5,HILL.z+5]},{id:'canada',name:'La Cañada',pos:[-60,226]},{id:'chimba',name:'La Chimba',pos:[-40,-292]},{id:'s_paso',sur:1,name:'Paso de la frontera',pos:[52,SZ-290]},{id:'s_vado',sur:1,name:'Vado del Biobío',pos:[104,SZ-188]},{id:'s_lof',sur:1,name:'Fogón del lof',pos:[24,SZ+48]},{id:'s_mira',sur:1,name:'Cerro mirador',pos:[MIRA.x+9,MIRA.z+9]},{id:'s_laguna',sur:1,name:'Laguna',pos:[LAGUNA.x-44,LAGUNA.z-8]}];
const CAMPS=[{x:60,z:-312,lvl:2,n:3},{x:-285,z:20,lvl:3,n:3},{x:305,z:150,lvl:4,n:3},{x:150,z:226,lvl:3,n:2},{x:-200,z:-318,lvl:5,n:3},{x:-120,z:-300,lvl:4,n:2},{x:-150,z:SZ+180,lvl:3,n:3,kind:'Cuatrero'},{x:235,z:SZ+40,lvl:4,n:3,kind:'Cuatrero'},{x:-250,z:SZ-30,lvl:5,n:3,kind:'Cuatrero'},{x:200,z:SZ-160,lvl:4,n:2,kind:'Cuatrero'},{x:-110,z:SZ-175,lvl:2,n:2,kind:'Cuatrero'},
  {x:320,z:-340,lvl:7,n:4},{x:-315,z:300,lvl:6,n:4},{x:330,z:200,lvl:5,n:3},{x:250,z:SZ+255,lvl:7,n:4,kind:'Cuatrero'},{x:-255,z:SZ+90,lvl:8,n:4,kind:'Cuatrero'},{x:10,z:SZ-345,lvl:6,n:3,kind:'Dragón'},{x:-270,z:SZ-160,lvl:9,n:4,kind:'Cuatrero'}];
const WALKERS=[[[-30,-150],[-30,150]],[[30,-180],[30,180]],[[-200,90],[160,90]],[[-200,-90],[160,-90]],[[-150,-30],[-40,-30]],[[90,-150],[90,190]],[[-230,226],[170,226]],[[-60,-290],[60,-290]],
  [[30,SZ+60],[110,SZ+125],{model:'Rogue',rules:[{h:GR,to:0x2a2a5a}],band:0xdadbe4}],[[-40,SZ+70],[-64,SZ+26],{model:'Mage',rules:[{h:PU,to:0x5a1a2a}],band:0xdadbe4}],
  [[PALIN.x-40,PALIN.z],[PALIN.x+40,PALIN.z],{model:'Rogue',rules:[{h:GR,to:0x7a2a2a}],weapon:'stick',band:0xdadbe4}],[[PALIN.x+40,PALIN.z+5],[PALIN.x-40,PALIN.z+5],{model:'Rogue',rules:[{h:GR,to:0x2a4a6a}],weapon:'stick',band:0xdadbe4}],
  [[60,SZ-110],[40,SZ+20],{model:'Barbarian',rules:[{h:BL,to:0x3a2a2a}],noCape:true,band:0xdadbe4}],[[-20,SZ+100],[120,SZ+190],{model:'Rogue_Hooded',rules:[{h:GR,to:0x4a3a5a}],noCape:true}]];
const WALK_LOOKS=[{model:'Rogue',rules:[{h:GR,to:0x8a6a3a}]},{model:'Barbarian',rules:[{h:BL,to:0x5a6a7a}],noCape:true},{model:'Mage',rules:[{h:PU,to:0x7a3a3a}]},{model:'Rogue_Hooded',rules:[{h:GR,to:0x3a5a3a}],noCape:true},{model:'Barbarian',rules:[{h:BL,to:0x8a7a5a}]},{model:'Mage',rules:[{h:PU,to:0x3a4a7a}]},{model:'Rogue',rules:[{h:GR,to:0xa04a6a}]},{model:'Barbarian',rules:[{h:BL,to:0x6a4a3a}],noCape:true}];
const FOE_BYE=['¡Me rindo, me rindo!','¡Está bien, ya nos vamos!','¡Basta! ¡Me rindo!','¡Uf! Tú ganas.'];

/* ---------- Creación de personaje: clases con nombres de época ---------- */
const CLASSES={
  guerrero:{n:{patriotas:['Granadero','Granadera'],realistas:['Dragón','Dragona'],mapuche:['Weychafe','Weychafe']},d:'Lucha cuerpo a cuerpo con sable. Mucha vida.',dm:'Guerrero del lof, con lanza de colihue. Mucha vida.',ic:'⚔'},
  cazador:{n:{patriotas:['Cazador','Cazadora'],realistas:['Cazador','Cazadora'],mapuche:['Werken','Werken']},d:'Ataca a distancia con ballesta de caza. Rápido y certero.',dm:'Mensajero veloz que ataca a distancia con boleadoras.',ic:'➶'},
  hierbatero:{n:{patriotas:['Hierbatero','Hierbatera'],realistas:['Hierbatero','Hierbatera'],mapuche:['Lawentuchefe','Lawentuchefe']},d:'Cura al equipo y lanza chispas de ánimo con su bastón de hierbas.',dm:'Conoce el lawen, las hierbas que curan. Cuida al equipo.',ic:'✿'}
};
const FCOL={patriotas:0x2650b0,realistas:0xb3262f,mapuche:0x23233f};
function heroLook(fac,cls,gen){const col=FCOL[fac];const f=gen==='f';
  if(fac==='mapuche'){const B=0xdadbe4;
    if(cls==='guerrero')return f?{model:'Rogue',rules:[{h:GR,to:0x23233f}],weapon:'lance',band:B,h:1.72}:{model:'Barbarian',rules:[{h:BL,to:0x23233f}],weapon:'lance',band:B,h:1.82,noCape:true};
    if(cls==='cazador')return f?{model:'Rogue',rules:[{h:GR,to:0x8a2a2a}],band:B,h:1.72}:{model:'Rogue_Hooded',rules:[{h:GR,to:0x8a2a2a}],band:B,h:1.78,noCape:true};
    return f?{model:'Rogue_Hooded',rules:[{h:GR,to:0x3c6a3a}],weapon:'stick',band:B,h:1.7,noCape:true}:{model:'Mage',rules:[{h:PU,to:0x3c6a3a}],weapon:'stick',band:B,h:1.78};}
  if(cls==='guerrero')return f?{model:'Rogue',rules:[{h:GR,to:col}],weapon:'sword',shield:fac==='realistas'?'Round_Shield':null,h:1.72}:{model:'Knight',rules:[{h:[.93,1],to:col},{h:[0,.04],to:col}],weapon:'sword',shield:fac==='realistas'?'Round_Shield':null,h:1.8};
  if(cls==='cazador')return f?{model:'Rogue',rules:[{h:GR,to:col}],weapon:'crossbow',h:1.72}:{model:'Barbarian',rules:[{h:BL,to:col}],weapon:'crossbow',h:1.8};
  return f?{model:'Rogue_Hooded',rules:[{h:GR,to:fac==='patriotas'?0x2f7d68:0x6a3a8c}],weapon:'staff',h:1.72}:{model:'Mage',rules:[{h:PU,to:fac==='patriotas'?0x2f7d68:0x6a3a8c},{h:[.9,1],to:0x7a5a3a}],weapon:'staff',h:1.78};}
function heroKit(fac,cls,gen){const role=CLASSES[cls].n[fac][gen==='f'?1:0];const base={name:role,role:role+({patriotas:' patriota',realistas:' realista',mapuche:' mapuche'})[fac]};
  if(fac==='mapuche'){if(cls==='guerrero')return Object.assign(base,{hp:140,atk:14,range:'melee',skill:{n:'Carga de lanza',cd:7,fn:'dash'},burst:{n:'Fuerza del lof',fn:'wave'}});
    if(cls==='cazador')return Object.assign(base,{hp:110,atk:13,range:'bolt',bolas:1,skill:{n:'Lluvia de boleadoras',cd:8,fn:'volley'},burst:{n:'Tiro certero',fn:'snipe'}});
    return Object.assign(base,{hp:105,atk:11,range:'ranged',skill:{n:'Lawen',cd:9,fn:'heal'},burst:{n:'Ramas de canelo',fn:'field'}});}
  if(cls==='guerrero')return Object.assign(base,{hp:135,atk:14,range:'melee',skill:fac==='patriotas'?{n:'Carga',cd:7,fn:'dash'}:{n:'Escudo',cd:8,fn:'shield'},burst:{n:fac==='patriotas'?'¡Viva la Junta!':'¡Por el Rey!',fn:'wave'}});
  if(cls==='cazador')return Object.assign(base,{hp:110,atk:13,range:'bolt',skill:{n:'Lluvia de virotes',cd:8,fn:'volley'},burst:{n:'Tiro certero',fn:'snipe'}});
  return Object.assign(base,{hp:105,atk:11,range:'ranged',skill:{n:'Hierbas curativas',cd:9,fn:'heal'},burst:{n:'Jardín de ánimo',fn:'field'}});}
