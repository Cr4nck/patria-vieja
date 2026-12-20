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


const FRASES_RENDICION := ["¡Me rindo, me rindo!", "¡Está bien, ya nos vamos!", "¡Basta! ¡Me rindo!", "¡Uf! Tú ganas."]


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
	k.look = aspecto(bando, clase, genero)
	return k


## Kit de un miembro del equipo, con su aspecto.
static func kit(clave: String, bando := "", clase := "", genero := "") -> Dictionary:
	if clave == "yo":
		return kit_heroe(bando, clase, genero)
	var k: Dictionary = KITS[clave].duplicate()
	k.look = look(clave)
	return k
