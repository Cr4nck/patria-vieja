class_name Datos
## Datos del juego: bandos, clases con nombres de época y aspecto de cada héroe.
## Copiados de la versión web (web/parts/d_data.js) para que ambas versiones digan lo mismo.

# rangos de tono (0..1) que se recolorean en las texturas de los modelos
const VERDE := [0.2, 0.56]
const MORADO := [0.62, 0.92]
const AZUL := [0.5, 0.72]

const BANDOS := {
	"patriotas": {
		"nombre": "Patriotas", "lugar": "Plaza de Armas", "color": Color("#3a6ee8"),
		"titulo": "Santiago, septiembre de 1810",
		"resumen": "Ayuda a reunir a los vecinos para el cabildo abierto del 18 de septiembre.",
		"historia": "El rey Fernando VII está preso en Francia por orden de Napoleón. Muchos vecinos quieren formar una junta que gobierne en su nombre, y tú quieres ayudarlos.",
		"inicio": Vector3(0, 0, 26), "mira": PI,
		"disponible": true,
	},
	"realistas": {
		"nombre": "Realistas", "lugar": "Real Audiencia", "color": Color("#d8343f"),
		"titulo": "Santiago, septiembre de 1810",
		"resumen": "Trabajas para la Real Audiencia, que quiere que el reino siga obedeciendo a España.",
		"historia": "El rey Fernando VII está preso en Francia. La Real Audiencia piensa que el reino debe obedecer al Consejo de Regencia de España, y no a una junta de vecinos.",
		"inicio": Vector3(-14, 0, -26), "mira": PI * 0.9,
		"disponible": true,
	},
	"mapuche": {
		"nombre": "Pueblo mapuche", "lugar": "Lof al sur del Biobío", "color": Color("#8a5ad8"),
		"titulo": "Wallmapu, primavera de 1810",
		"resumen": "Vives en un lof del Wallmapu. Llegan noticias de Santiago y tu comunidad debe decidir qué hacer.",
		"historia": "Al norte del río Biobío manda el rey de España; al sur, los lonkos. Un werken trae noticias de Santiago y tu lof debe decidir, entre todos, qué hacer.",
		"inicio": Vector3(16, 0, 2444), "mira": -PI / 2,
		"disponible": true,
	},
}

const CLASES := {
	"guerrero": {
		"icono": "⚔",
		"nombres": {"patriotas": ["Granadero", "Granadera"], "realistas": ["Dragón", "Dragona"], "mapuche": ["Weychafe", "Weychafe"]},
		"texto": "Lucha cuerpo a cuerpo con sable. Mucha vida.",
		"texto_mapuche": "Guerrero del lof, con lanza de colihue. Mucha vida.",
		"vida": 135, "ataque": 14,
	},
	"cazador": {
		"icono": "➶",
		"nombres": {"patriotas": ["Cazador", "Cazadora"], "realistas": ["Cazador", "Cazadora"], "mapuche": ["Werken", "Werken"]},
		"texto": "Ataca a distancia con ballesta de caza. Rápido y certero.",
		"texto_mapuche": "Mensajero veloz que ataca a distancia con boleadoras.",
		"vida": 110, "ataque": 13,
	},
	"hierbatero": {
		"icono": "✿",
		"nombres": {"patriotas": ["Hierbatero", "Hierbatera"], "realistas": ["Hierbatero", "Hierbatera"], "mapuche": ["Lawentuchefe", "Lawentuchefe"]},
		"texto": "Cura al equipo y lanza chispas de ánimo con su bastón de hierbas.",
		"texto_mapuche": "Conoce el lawen, las hierbas que curan. Cuida al equipo.",
		"vida": 105, "ataque": 11,
	},
}

const NOMBRES_SUGERIDOS := ["Agustín", "Josefa", "Tomás", "Rayén", "Matías", "Antonia", "Benjamín", "Isidora", "Vicente", "Florencia", "Lautaro", "Amanda"]


## Nombre del rol según bando, clase y género ("m" o "f"). Ej: "Granadera".
static func rol(bando: String, clase: String, genero: String) -> String:
	return CLASES[clase].nombres[bando][1 if genero == "f" else 0]


static func rol_completo(bando: String, clase: String, genero: String) -> String:
	var sufijo := {"patriotas": " patriota", "realistas": " realista", "mapuche": " mapuche"}
	return rol(bando, clase, genero) + sufijo[bando]


static func texto_clase(bando: String, clase: String) -> String:
	return CLASES[clase].texto_mapuche if bando == "mapuche" else CLASES[clase].texto


## Modelo y colores del héroe (igual que heroLook en la versión web).
## Aspecto del héroe (heroLook en la web), en formato "look" (ver aspecto.gd).
static func aspecto(bando: String, clase: String, genero: String) -> Dictionary:
	var f := genero == "f"
	var col: String = {"patriotas": "#2650b0", "realistas": "#b3262f", "mapuche": "#23233f"}[bando]
	var verde := [0.2, 0.56]
	var morado := [0.62, 0.92]
	var azul := [0.5, 0.72]
	if bando == "mapuche":
		var b := "#dadbe4"
		if clase == "guerrero":
			return {"model": "Rogue", "rules": [{"h": verde, "to": "#23233f"}], "weapon": "lance", "band": b, "h": 1.72} if f else \
				{"model": "Barbarian", "rules": [{"h": azul, "to": "#23233f"}], "weapon": "lance", "band": b, "h": 1.82, "noCape": true}
		if clase == "cazador":
			return {"model": "Rogue", "rules": [{"h": verde, "to": "#8a2a2a"}], "band": b, "h": 1.72} if f else \
				{"model": "Rogue_Hooded", "rules": [{"h": verde, "to": "#8a2a2a"}], "band": b, "h": 1.78, "noCape": true}
		return {"model": "Rogue_Hooded", "rules": [{"h": verde, "to": "#3c6a3a"}], "weapon": "stick", "band": b, "h": 1.7, "noCape": true} if f else \
			{"model": "Mage", "rules": [{"h": morado, "to": "#3c6a3a"}], "weapon": "stick", "band": b, "h": 1.78}
	var escudo = "Round_Shield" if bando == "realistas" else null
	if clase == "guerrero":
		return {"model": "Rogue", "rules": [{"h": verde, "to": col}], "weapon": "sword", "shield": escudo, "h": 1.72} if f else \
			{"model": "Knight", "rules": [{"h": [0.93, 1.0], "to": col}, {"h": [0.0, 0.04], "to": col}], "weapon": "sword", "shield": escudo, "h": 1.8}
	if clase == "cazador":
		return {"model": "Rogue", "rules": [{"h": verde, "to": col}], "weapon": "crossbow", "h": 1.72} if f else \
			{"model": "Barbarian", "rules": [{"h": azul, "to": col}], "weapon": "crossbow", "h": 1.8}
	var c2 := "#2f7d68" if bando == "patriotas" else "#6a3a8c"
	return {"model": "Rogue_Hooded", "rules": [{"h": verde, "to": c2}], "weapon": "staff", "h": 1.72} if f else \
		{"model": "Mage", "rules": [{"h": morado, "to": c2}, {"h": [0.9, 1.0], "to": "#7a5a3a"}], "weapon": "staff", "h": 1.78}


# ---------------------------------------------------------------- datos de la versión web
## Textos, personajes y posiciones exportados de la web (herramientas/exportar_datos.js -> datos/web.json).
static var _web := {}


static func web() -> Dictionary:
	if _web.is_empty():
		_web = JSON.parse_string(FileAccess.get_file_as_string("res://datos/web.json"))
	return _web


## Aspecto de un personaje con nombre (LOOK en la web).
static func look(clave: String) -> Dictionary:
	return web().LOOK.get(clave, {"model": "Barbarian"})


# ---------------------------------------------------------------- combate (de KIT y LOOK en la versión web)

## Compañeros del equipo de 3, según bando.
const EQUIPO := {
	"patriotas": ["yo", "rodriguez", "javiera"],
	"realistas": ["yo", "ruiz", "josefa"],
}

const KITS := {
	"rodriguez": {"nombre": "Manuel Rodríguez", "vida": 110, "ataque": 14, "alcance": "melee",
		"habilidad": {"n": "Disfraz", "cd": 9.0, "fn": "humo"}, "especial": {"n": "Montonera", "fn": "giro"}},
	"javiera": {"nombre": "Javiera Carrera", "vida": 95, "ataque": 10, "alcance": "ranged",
		"habilidad": {"n": "Ánimo", "cd": 10.0, "fn": "curar"}, "especial": {"n": "Bandera", "fn": "campo"}},
	"ruiz": {"nombre": "Sargento Ruiz", "vida": 150, "ataque": 12, "alcance": "melee",
		"habilidad": {"n": "Molinete", "cd": 8.0, "fn": "molinete"}, "especial": {"n": "Carga de dragones", "fn": "giro"}},
	"weychafe": {"nombre": "El weychafe", "vida": 150, "ataque": 13, "alcance": "melee",
		"habilidad": {"n": "Molinete de lanza", "cd": 8.0, "fn": "molinete"}, "especial": {"n": "Malón", "fn": "giro"}},
	"lawentuchefe": {"nombre": "La lawentuchefe", "vida": 95, "ataque": 10, "alcance": "ranged",
		"habilidad": {"n": "Lawen", "cd": 10.0, "fn": "curar"}, "especial": {"n": "Ramas de canelo", "fn": "campo"}},
	"toki": {"nombre": "El toki", "vida": 170, "ataque": 16, "alcance": "melee",
		"habilidad": {"n": "Carga de lanza", "cd": 6.0, "fn": "carga"}, "especial": {"n": "Fuerza del butalmapu", "fn": "onda"}},
	"josefa": {"nombre": "Doña Josefa", "vida": 95, "ataque": 10, "alcance": "ranged",
		"habilidad": {"n": "Remedio", "cd": 10.0, "fn": "curar"}, "especial": {"n": "Cuidados", "fn": "campo"}},
	"carrera": {"nombre": "José Miguel Carrera", "vida": 150, "ataque": 16, "alcance": "melee",
		"habilidad": {"n": "Sablazo de húsar", "cd": 6.0, "fn": "carga"}, "especial": {"n": "Carga de caballería", "fn": "onda"}},
	"figueroa": {"nombre": "Tomás de Figueroa", "vida": 170, "ataque": 15, "alcance": "melee",
		"habilidad": {"n": "Muro de escudo", "cd": 7.0, "fn": "escudo"}, "especial": {"n": "Molinete del coronel", "fn": "giro"}},
}

## Rivales de cada bando y dónde acampan (se rinden, no hay sangre).
const RIVALES := {
	"patriotas": {"nombre": "Alborotador",
		"campamentos": [Vector2(-118, 30), Vector2(-60, -195), Vector2(150, 40)]},
	"realistas": {"nombre": "Salteador",
		"campamentos": [Vector2(-102, 225), Vector2(-60, -195), Vector2(150, 40)]},
}

## Dificultad (DIFF y BOSSK en la web): vida y daño de los rivales y de los jefes.
const DIFICULTAD := {
	"facil": {"n": "Fácil", "vida": 0.8, "dano": 0.75, "jefe_vida": 1.1, "jefe_dano": 1.1},
	"normal": {"n": "Normal", "vida": 1.4, "dano": 1.4, "jefe_vida": 1.6, "jefe_dano": 1.3},
	"dificil": {"n": "Difícil", "vida": 2.0, "dano": 2.0, "jefe_vida": 2.3, "jefe_dano": 1.6},
}


static func dif() -> Dictionary:
	return DIFICULTAD.get(Partida.dificultad, DIFICULTAD.normal)


## Experiencia para pasar del nivel l al siguiente (xpNeed en la web).
static func xp_nivel(l: int) -> int:
	return l * 90


## Árbol de habilidades (TREE en la web, como en Fire Emblem): 3 ramas por clase, 4 habilidades por rama.
## Cada nivel del héroe da un punto; cada habilidad pide la anterior y un nivel mínimo (ARBOL_NIVEL).
const ARBOL := {
	"guerrero": [
		{"n": "Espada", "nodos": [
			{"id": "g1", "n": "Filo", "d": "+8% de ataque.", "fx": {"atk": 0.08}},
			{"id": "g2", "n": "Golpe certero", "d": "+7% de golpe crítico.", "fx": {"crit": 0.07}},
			{"id": "g3", "n": "Astra", "d": "25% de probabilidad de dar un golpe extra.", "fx": {"astra": 0.25}},
			{"id": "g4", "n": "Luna", "d": "20% de probabilidad de un golpe que ignora la defensa (+70% de daño).", "fx": {"luna": 0.2}},
		]},
		{"n": "Escudo", "nodos": [
			{"id": "g5", "n": "Aguante", "d": "+12% de vida máxima.", "fx": {"hp": 0.12}},
			{"id": "g6", "n": "Escudo firme", "d": "El escudo bloquea 8% más.", "fx": {"block": 0.08}},
			{"id": "g7", "n": "Contraataque", "d": "Después de bloquear, tu siguiente golpe hace el doble.", "fx": {"contra": 1.0}},
			{"id": "g8", "n": "Pavés", "d": "15% de probabilidad de bloquear todo el daño.", "fx": {"pavis": 0.15}},
		]},
		{"n": "Mando", "nodos": [
			{"id": "g9", "n": "Disciplina", "d": "Habilidad 1 se recarga 15% más rápido.", "fx": {"cd": 0.15}},
			{"id": "g10", "n": "Coraje", "d": "La definitiva (habilidad 2) se carga 25% más rápido.", "fx": {"energy": 0.25}},
			{"id": "g11", "n": "Coraza", "d": "+8% de defensa.", "fx": {"def": 0.08}},
			{"id": "g12", "n": "Ira", "d": "Con menos del 40% de vida, +30% de crítico.", "fx": {"ira": 0.3}},
		]},
	],
	"cazador": [
		{"n": "Puntería", "nodos": [
			{"id": "c1", "n": "Buen ojo", "d": "+8% de ataque.", "fx": {"atk": 0.08}},
			{"id": "c2", "n": "Tiro al punto", "d": "+9% de golpe crítico.", "fx": {"crit": 0.09}},
			{"id": "c3", "n": "Luna", "d": "20% de probabilidad de un tiro que ignora la defensa (+70% de daño).", "fx": {"luna": 0.2}},
			{"id": "c4", "n": "Astra", "d": "30% de probabilidad de un disparo extra.", "fx": {"astra": 0.3}},
		]},
		{"n": "Agilidad", "nodos": [
			{"id": "c5", "n": "Piernas ligeras", "d": "Recuperas el aliento 30% más rápido.", "fx": {"stam": 0.3}},
			{"id": "c6", "n": "Reflejos", "d": "La parada perfecta tiene más margen.", "fx": {"parry": 0.15}},
			{"id": "c7", "n": "Contraataque", "d": "Después de bloquear, tu siguiente golpe hace el doble.", "fx": {"contra": 1.0}},
			{"id": "c8", "n": "Desvío", "d": "La parada bloquea 15% más.", "fx": {"block": 0.15}},
		]},
		{"n": "Supervivencia", "nodos": [
			{"id": "c9", "n": "Resistencia", "d": "+12% de vida máxima.", "fx": {"hp": 0.12}},
			{"id": "c10", "n": "Cuero curtido", "d": "+8% de defensa.", "fx": {"def": 0.08}},
			{"id": "c11", "n": "Sol", "d": "25% de probabilidad de curarte la mitad del daño que haces.", "fx": {"sol": 0.25}},
			{"id": "c12", "n": "Ira", "d": "Con menos del 40% de vida, +30% de crítico.", "fx": {"ira": 0.3}},
		]},
	],
	"hierbatero": [
		{"n": "Hierbas", "nodos": [
			{"id": "h1", "n": "Manos sanadoras", "d": "Curas 20% más.", "fx": {"heal": 0.2}},
			{"id": "h2", "n": "Renovación", "d": "Recuperas 1% de vida por segundo.", "fx": {"regen": 0.01}},
			{"id": "h3", "n": "Remedio fuerte", "d": "Curas otro 25% más.", "fx": {"heal": 0.25}},
			{"id": "h4", "n": "Sol", "d": "30% de probabilidad de curarte la mitad del daño que haces.", "fx": {"sol": 0.3}},
		]},
		{"n": "Barrera", "nodos": [
			{"id": "h5", "n": "Burbuja firme", "d": "La barrera bloquea 10% más.", "fx": {"block": 0.1}},
			{"id": "h6", "n": "Calma", "d": "La barrera gasta 40% menos energía.", "fx": {"drain": 0.4}},
			{"id": "h7", "n": "Piel de corteza", "d": "+10% de defensa.", "fx": {"def": 0.1}},
			{"id": "h8", "n": "Égida", "d": "Al bloquear, devuelves 30% del daño al rival.", "fx": {"aegis": 1.0}},
		]},
		{"n": "Espíritu", "nodos": [
			{"id": "h9", "n": "Chispa", "d": "+10% de ataque.", "fx": {"atk": 0.1}},
			{"id": "h10", "n": "Concentración", "d": "Habilidad 1 se recarga 15% más rápido.", "fx": {"cd": 0.15}},
			{"id": "h11", "n": "Inspiración", "d": "La definitiva (habilidad 2) se carga 25% más rápido.", "fx": {"energy": 0.25}},
			{"id": "h12", "n": "Luna", "d": "20% de probabilidad de un golpe que ignora la defensa (+70% de daño).", "fx": {"luna": 0.2}},
		]},
	],
}
const ARBOL_NIVEL := [2, 4, 6, 8]

## Bloqueo de cada clase (BLOCKS en la web): de frente o burbuja, cuánto reduce, cuánto aliento gasta.
const BLOQUEOS := {
	"guerrero": {"n": "Escudo", "d": "Bloquea de frente casi todo el daño. Cada golpe gasta un poco de aliento.", "frente": true, "red": 0.85, "costo": 12.0, "gasto": 0.0, "color": Color("#8ab8ff")},
	"cazador": {"n": "Parada", "d": "Desvía con el arma. Si bloqueas justo antes del golpe, haces una parada perfecta y el rival queda aturdido.", "frente": true, "red": 0.55, "costo": 8.0, "gasto": 0.0, "parada": 0.35, "color": Color("#ffd27a")},
	"hierbatero": {"n": "Barrera de hierbas", "d": "Una burbuja que protege por todos lados, pero gasta aliento mientras la mantienes.", "frente": false, "red": 0.6, "costo": 4.0, "gasto": 11.0, "color": Color("#8af08a")},
}


## Jefes de mundo: MITOS Y LEYENDAS DE CHILE (WBOSS en la web). Al vencer a uno por primera vez
## se cuenta su mito y se gana su poder para las casillas 3 y 4.
const MITOS := [
	{"id": "w1", "mito": "calchona", "n": "La Calchona", "nivel": 9, "pos": [-280, -120], "tipo": "Alborotador", "tinte": Color("#1c1c24"), "brillo": Color("#9a8aff"), "escala": 1.55, "r": 500,
		"d": "Una oveja negra enorme que balando recorre las chacras del poniente de noche.",
		"historia": ["Cuentan en el campo de Chile central que había una mujer que guardaba unos [b]ungüentos mágicos[/b] en frascos. Cuando se los untaba, se convertía en animal —casi siempre en una [b]oveja negra[/b]— y salía a recorrer los campos de noche.", "Una noche, alguien de su familia encontró los frascos y los vació o los cambió de lugar. Cuando la mujer quiso volver a ser persona, ya no pudo: se quedó convertida en oveja para siempre.", "Desde entonces, dicen, se escucha su balido en los caminos oscuros. Muchos campesinos le dejaban un plato de comida en la puerta para que pasara de largo sin hacer daño.", "[i]Es una leyenda popular del valle central; hay muchas versiones distintas según quién la cuente.[/i]"]},
	{"id": "w2", "mito": "cuero", "n": "El Cuero", "nivel": 10, "pos": [180, -212], "tipo": "Cuatrero", "tinte": Color("#6a4a2a"), "brillo": Color("#6ad0ff"), "escala": 1.5, "r": 560,
		"d": "Una criatura del río Mapocho, plana como un cuero de vaca estirado, con garras en los bordes.",
		"historia": ["En lagos, ríos y lagunas del centro y del sur de Chile se cuenta la historia de [b]El Cuero[/b]: un ser que parece un cuero de vaca estirado flotando en el agua.", "Dicen que tiene ojos y garras a lo largo de sus bordes. Cuando alguien se acerca a bañarse o a sacar agua, se enrolla de golpe para atraparlo y arrastrarlo al fondo.", "Por eso los abuelos advertían a los niños que no se metieran solos al agua de los ríos y lagunas. En el sur, los mapuche hablan de un ser parecido llamado [b]trülke wekufe[/b].", "[i]Su poder en el juego: atrapar a los rivales cercanos y dejarlos quietos un momento.[/i]"]},
	{"id": "w3", "mito": "caicai", "n": "Kai Kai Filu, la serpiente del agua", "nivel": 11, "pos": [150, 2600], "tipo": "Hondero", "tinte": Color("#1f6a7a"), "brillo": Color("#4ae0ff"), "escala": 1.7, "r": 620,
		"d": "La gran serpiente del mar despertó en la laguna y lanza chorros de agua.",
		"historia": ["Este es uno de los relatos más importantes del pueblo mapuche: la lucha entre dos grandes serpientes, [b]Kai Kai Filu[/b] y [b]Treng Treng Filu[/b].", "Kai Kai, la serpiente del mar, se enojó con las personas y empezó a hacer subir las aguas para inundar toda la tierra. Treng Treng, la serpiente de la tierra, quiso salvarlas e hizo crecer los cerros para que la gente subiera a lo alto.", "Pelearon durante mucho tiempo: mientras más subía el agua, más subían los cerros. Al final ganó Treng Treng, las aguas bajaron y la gente que se salvó en los cerros volvió a poblar el territorio.", "Por eso se dice que Chile tiene tantos cerros, islas y canales. En distintos lugares se escribe Kai Kai o Caicai Vilu, y Treng Treng o Tenten Vilu."]},
	{"id": "w4", "mito": "cherufe", "n": "El Cherufe", "nivel": 12, "pos": [-205, 2280], "tipo": "Dragón", "tinte": Color("#4a1608"), "brillo": Color("#ff7a1a"), "escala": 1.75, "r": 700,
		"d": "Un gigante de piedra y fuego bajó del volcán al cerro mirador.",
		"historia": ["Los mapuche cuentan que en lo más profundo de los [b]volcanes[/b] vive el [b]Cherufe[/b], un ser gigante hecho de roca y magma.", "Cuando el Cherufe se enoja, la tierra tiembla, el volcán ruge y lanza piedras encendidas que vuelan por el cielo como estrellas de fuego.", "Para el pueblo mapuche, los volcanes son lugares poderosos y sagrados. Esta historia ayudaba a explicar las erupciones y los terremotos, tan comunes en Chile.", "[i]La pelea contra el Cherufe es inventada para el juego; el mito es real y se cuenta hasta hoy.[/i]"]},
]
const PODERES := {
	"calchona": {"n": "Carrera de la Calchona", "cd": 18.0, "d": "Durante 6 s corres muchísimo más rápido y los golpes casi no te tocan."},
	"cuero": {"n": "Abrazo del Cuero", "cd": 18.0, "d": "Atrapa a los rivales cercanos, los acerca y los deja quietos 2,5 s."},
	"caicai": {"n": "Ola de Kai Kai", "cd": 15.0, "d": "Una ola enorme hacia adelante que empuja y golpea a todos."},
	"cherufe": {"n": "Fuego del Cherufe", "cd": 22.0, "d": "Haces llover piedras de fuego a tu alrededor."},
}

const FRASES_RENDICION := ["¡Me rindo, me rindo!", "¡Está bien, ya nos vamos!", "¡Basta! ¡Me rindo!", "¡Uf! Tú ganas."]


# ---------------------------------------------------------------- armas, armaduras y encargos (d2_gear.js en la web)

const ARMAS := {
	# guerrero
	"sable": {"n": "Sable", "clase": "guerrero", "vis": "sword", "atk": 0, "vel": 1.0, "alcance": 2.7, "precio": 40, "d": "Equilibrado y rápido."},
	"lanza": {"n": "Lanza", "clase": "guerrero", "vis": "lance", "atk": 2, "vel": 0.85, "alcance": 3.7, "precio": 40, "d": "Golpea desde más lejos, pero más lento."},
	"macana": {"n": "Macana", "clase": "guerrero", "vis": "stick", "atk": 1, "vel": 0.95, "alcance": 2.6, "aturde": 0.35, "precio": 40, "d": "A veces deja mareado al rival."},
	"hacha": {"n": "Hacha de leñador", "clase": "guerrero", "vis": "axe", "atk": 7, "vel": 0.72, "alcance": 2.9, "precio": 180, "nivel": 3, "d": "Golpe fortísimo, pero lento."},
	"sable2": {"n": "Sable de húsar", "clase": "guerrero", "vis": "sword", "atk": 9, "vel": 1.12, "alcance": 2.8, "precio": 320, "nivel": 5, "d": "El sable de los mejores jinetes."},
	"lanza2": {"n": "Lanza del toki", "clase": "guerrero", "vis": "lance", "atk": 13, "vel": 0.9, "alcance": 3.9, "aturde": 0.15, "precio": 480, "nivel": 7, "d": "Larga, firme y certera."},
	# cazador
	"ballesta": {"n": "Ballesta de caza", "clase": "cazador", "vis": "crossbow", "atk": 0, "vel": 1.0, "precio": 40, "d": "Virotes rápidos y certeros."},
	"boleadoras": {"n": "Boleadoras", "clase": "cazador", "vis": "", "atk": 1, "vel": 0.9, "aturde": 0.3, "precio": 40, "d": "Enredan las piernas: a veces el rival queda quieto."},
	"honda": {"n": "Honda", "clase": "cazador", "vis": "", "atk": -2, "vel": 1.35, "precio": 40, "d": "Dispara muy rápido, pero cada piedra pega menos."},
	"ballesta2": {"n": "Ballesta pesada", "clase": "cazador", "vis": "crossbow", "atk": 9, "vel": 0.88, "precio": 300, "nivel": 4, "d": "Más lenta, pero cada virote pega fuerte."},
	"boleadoras2": {"n": "Boleadoras de piedra", "clase": "cazador", "vis": "", "atk": 11, "vel": 0.95, "aturde": 0.4, "precio": 460, "nivel": 7, "d": "Las de los mejores cazadores."},
	# hierbatero
	"baston": {"n": "Bastón de hierbas", "clase": "hierbatero", "vis": "staff", "atk": 0, "vel": 1.0, "cura": 1.0, "precio": 40, "d": "Equilibrado."},
	"canelo": {"n": "Rama de canelo", "clase": "hierbatero", "vis": "stick", "atk": -2, "vel": 1.0, "cura": 1.5, "precio": 40, "d": "Cura mucho más, pero pega menos."},
	"varilla": {"n": "Varilla de maqui", "clase": "hierbatero", "vis": "stick", "atk": -1, "vel": 1.3, "cura": 0.9, "precio": 40, "d": "Lanza chispas más seguido."},
	"baston2": {"n": "Bastón de boldo", "clase": "hierbatero", "vis": "staff", "atk": 8, "vel": 1.05, "cura": 1.25, "precio": 280, "nivel": 4, "d": "Más fuerte y cura mejor."},
	"canelo2": {"n": "Rama de foye sagrado", "clase": "hierbatero", "vis": "stick", "atk": 10, "vel": 1.1, "cura": 1.8, "precio": 440, "nivel": 7, "d": "La mejor rama para curar."},
}
const ARMAS_INICIO := {"guerrero": ["sable", "lanza", "macana"], "cazador": ["ballesta", "boleadoras", "honda"], "hierbatero": ["baston", "canelo", "varilla"]}
const ARMAS_INICIO_MAPUCHE := {"guerrero": ["lanza", "macana", "sable"], "cazador": ["boleadoras", "honda", "ballesta"], "hierbatero": ["canelo", "baston", "varilla"]}

const ARMADURAS := {
	"ropa": {"n": "Ropa de diario", "def": 0.0, "precio": 0, "d": "Sin protección."},
	"poncho": {"n": "Poncho grueso de lana", "nm": "Makuñ grueso de lana", "def": 0.1, "precio": 80, "nivel": 1, "tinte": "#8a3a2a", "d": "Abriga y protege un poco."},
	"cuero": {"n": "Coleto de cuero", "def": 0.18, "precio": 170, "nivel": 3, "tinte": "#6a4428", "d": "Chaqueta gruesa de cuero."},
	"casaca": {"n": "Casaca reforzada y rodela", "nm": "Coraza de cuero de lobo marino y rodela", "def": 0.27, "precio": 320, "nivel": 5, "tinte": "bando", "escudo": "Round_Shield", "d": "Con escudo redondo si eres guerrero."},
	"coraza": {"n": "Coraza de acero y casco", "nm": "Coraza doble de cuero y escudo", "def": 0.36, "precio": 540, "nivel": 7, "tinte": "#8a9098", "tinte_m": "#4a3222", "escudo": "Badge_Shield", "casco": true, "d": "La mejor protección del juego."},
}

const ENCARGOS := [
	{"id": "b1", "n": "El Cuervo del Mapocho", "nivel": 4, "pos": [-250, -305], "tipo": "Salteador", "d": "Asalta a los arrieros que llegan por La Chimba.", "r": 120},
	{"id": "b2", "n": "Doña Ventarrón", "nivel": 5, "pos": [300, 270], "tipo": "Salteador", "d": "Roba gallinas y sacos de trigo en las chacras del sur de la ciudad.", "r": 160},
	{"id": "b3", "n": "El Tuerto Matías", "nivel": 7, "pos": [-310, 160], "tipo": "Alborotador", "d": "Se esconde en las chacras del poniente y no le teme a nadie.", "r": 240},
	{"id": "b4", "n": "El Gigante de Huelén", "nivel": 9, "pos": [300, 20], "tipo": "Alborotador", "d": "Dicen que mide casi tres metros. Vive al oriente del cerro Santa Lucía.", "r": 340},
	{"id": "b5", "n": "El Ñato Rojas", "nivel": 6, "pos": [-230, 2620], "tipo": "Cuatrero", "d": "Jefe de cuatreros escondido en el bosque del suroeste.", "r": 200},
	{"id": "b6", "n": "La Sombra del Biobío", "nivel": 8, "pos": [230, 2080], "tipo": "Cuatrero", "d": "Cruza el río de noche para robar caballos. Ronda la orilla norte.", "r": 300},
	{"id": "b8", "n": "El capitán Malasombra", "nivel": 8, "pos": [-3250, 30], "tipo": "Contrabandista", "d": "Jefe de los contrabandistas: esconde mercaderías en la caleta de Valparaíso.", "r": 300},
	{"id": "b7", "n": "El Capitán Sinmapa", "nivel": 10, "pos": [-200, 2095], "tipo": "Dragón", "d": "Un oficial perdido en la orilla norte que no acepta rendirse… todavía.", "r": 450},
]


static func armas_inicio(clase: String, bando: String) -> Array:
	return (ARMAS_INICIO_MAPUCHE if bando == "mapuche" else ARMAS_INICIO)[clase]


static func nombre_arma(k: String, bando: String) -> String:
	return "Lanza de colihue" if k == "lanza" and bando == "mapuche" else ARMAS[k].n


static func nombre_armadura(k: String, bando: String) -> String:
	return ARMADURAS[k].get("nm", ARMADURAS[k].n) if bando == "mapuche" else ARMADURAS[k].n


static func arma() -> Dictionary:
	return ARMAS.get(Partida.eq.get("w", ""), ARMAS.sable)


static func armadura() -> Dictionary:
	return ARMADURAS.get(Partida.eq.get("a", ""), ARMADURAS.ropa)


## Aspecto del héroe con el arma y la armadura que lleva puestas (gearLook en la web).
static func aspecto_equipado(bando: String, clase: String, genero: String) -> Dictionary:
	var L := aspecto(bando, clase, genero).duplicate(true)
	var w := arma()
	var a := armadura()
	L.weapon = w.vis if w.vis != "" else null
	if a.has("tinte"):
		var col: String = a.tinte
		if col == "bando":
			col = Color({"patriotas": "#2650b0", "realistas": "#b3262f", "mapuche": "#23233f"}[bando]).darkened(0.3).to_html(false)
		elif bando == "mapuche" and a.has("tinte_m"):
			col = a.tinte_m
		if L.rules.size() > 0:
			L.rules[0] = {"h": L.rules[0].h, "to": "#" + col.trim_prefix("#")}
		if bando != "mapuche" and not L.has("band"):
			L.band = {"patriotas": "#2650b0", "realistas": "#b3262f"}[bando]
	if a.has("escudo") and clase == "guerrero":
		L.shield = a.escudo
	if a.get("casco", false) and L.model == "Knight":
		L.show = ["Knight_Helmet"]
	return L


## Kit del héroe del jugador según bando, clase y género (heroKit en la web).
static func kit_heroe(bando: String, clase: String, genero: String) -> Dictionary:
	var k := {"nombre": rol(bando, clase, genero)}
	if bando == "mapuche":
		if clase == "guerrero":
			k.merge({"vida": 140, "ataque": 14, "alcance": "melee",
				"habilidad": {"n": "Carga de lanza", "cd": 7.0, "fn": "carga"}, "especial": {"n": "Fuerza del lof", "fn": "onda"}})
		elif clase == "cazador":
			k.merge({"vida": 110, "ataque": 13, "alcance": "bolt",
				"habilidad": {"n": "Lluvia de boleadoras", "cd": 8.0, "fn": "lluvia"}, "especial": {"n": "Tiro certero", "fn": "certero"}})
		else:
			k.merge({"vida": 105, "ataque": 11, "alcance": "ranged",
				"habilidad": {"n": "Lawen", "cd": 9.0, "fn": "curar"}, "especial": {"n": "Ramas de canelo", "fn": "campo"}})
	elif clase == "guerrero":
		k.merge({"vida": 135, "ataque": 14, "alcance": "melee",
			"habilidad": {"n": "Carga", "cd": 7.0, "fn": "carga"} if bando != "realistas" else {"n": "Escudo", "cd": 8.0, "fn": "escudo"},
			"especial": {"n": "¡Viva la Junta!" if bando == "patriotas" else "¡Por el Rey!", "fn": "onda"}})
	elif clase == "cazador":
		k.merge({"vida": 110, "ataque": 13, "alcance": "bolt",
			"habilidad": {"n": "Lluvia de virotes", "cd": 8.0, "fn": "lluvia"}, "especial": {"n": "Tiro certero", "fn": "certero"}})
	else:
		k.merge({"vida": 105, "ataque": 11, "alcance": "ranged",
			"habilidad": {"n": "Hierbas curativas", "cd": 9.0, "fn": "curar"}, "especial": {"n": "Jardín de ánimo", "fn": "campo"}})
	k.look = aspecto_equipado(bando, clase, genero)
	return k


## Kit de un miembro del equipo, con su aspecto.
static func kit(clave: String, bando := "", clase := "", genero := "") -> Dictionary:
	if clave == "yo":
		return kit_heroe(bando, clase, genero)
	var k: Dictionary = KITS[clave].duplicate()
	k.look = look(clave)
	return k
