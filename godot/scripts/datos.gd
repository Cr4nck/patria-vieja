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
		"historia": "",
		"inicio": Vector3.ZERO, "mira": 0.0,
		"disponible": false,   # llega cuando pasemos el Wallmapu a Godot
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
static func aspecto(bando: String, clase: String, genero: String) -> Dictionary:
	var f := genero == "f"
	var col: Color = BANDOS[bando].color.darkened(0.25)
	if bando == "mapuche":
		var negro := Color("#23233f")
		if clase == "guerrero":
			return {"modelo": "Rogue" if f else "Barbarian", "reglas": [[VERDE if f else AZUL, negro]]}
		if clase == "cazador":
			return {"modelo": "Rogue" if f else "Rogue_Hooded", "reglas": [[VERDE, Color("#8a2a2a")]]}
		return {"modelo": "Rogue_Hooded" if f else "Mage", "reglas": [[VERDE if f else MORADO, Color("#3c6a3a")]]}
	if clase == "guerrero":
		if f:
			return {"modelo": "Rogue", "reglas": [[VERDE, col]]}
		return {"modelo": "Knight", "reglas": [[[0.93, 1.0], col], [[0.0, 0.04], col]]}
	if clase == "cazador":
		return {"modelo": "Rogue" if f else "Barbarian", "reglas": [[VERDE if f else AZUL, col]]}
	var verde_o_morado := Color("#2f7d68") if bando == "patriotas" else Color("#6a3a8c")
	if f:
		return {"modelo": "Rogue_Hooded", "reglas": [[VERDE, verde_o_morado]]}
	return {"modelo": "Mage", "reglas": [[MORADO, verde_o_morado], [[0.9, 1.0], Color("#7a5a3a")]]}


# ---------------------------------------------------------------- combate (de KIT y LOOK en la versión web)

## Compañeros del equipo de 3, según bando.
const EQUIPO := {
	"patriotas": ["yo", "rodriguez", "javiera"],
	"realistas": ["yo", "ruiz", "josefa"],
}

const KITS := {
	"rodriguez": {"nombre": "Manuel Rodríguez", "vida": 110, "ataque": 14, "alcance": "melee",
		"habilidad": {"n": "Disfraz", "cd": 9.0, "fn": "humo"}, "especial": {"n": "Montonera", "fn": "giro"},
		"modelo": "Rogue_Hooded", "reglas": [[VERDE, Color("#7c2727")]]},
	"javiera": {"nombre": "Javiera Carrera", "vida": 95, "ataque": 10, "alcance": "ranged",
		"habilidad": {"n": "Ánimo", "cd": 10.0, "fn": "curar"}, "especial": {"n": "Bandera", "fn": "campo"},
		"modelo": "Mage", "reglas": [[MORADO, Color("#2f7d68")]]},
	"ruiz": {"nombre": "Sargento Ruiz", "vida": 150, "ataque": 12, "alcance": "melee",
		"habilidad": {"n": "Molinete", "cd": 8.0, "fn": "molinete"}, "especial": {"n": "Carga de dragones", "fn": "giro"},
		"modelo": "Barbarian", "reglas": [[AZUL, Color("#b02a33")]]},
	"josefa": {"nombre": "Doña Josefa", "vida": 95, "ataque": 10, "alcance": "ranged",
		"habilidad": {"n": "Remedio", "cd": 10.0, "fn": "curar"}, "especial": {"n": "Cuidados", "fn": "campo"},
		"modelo": "Mage", "reglas": [[MORADO, Color("#6a3a8c")]]},
}

## Rivales de cada bando y dónde acampan (se rinden, no hay sangre).
const RIVALES := {
	"patriotas": {"nombre": "Alborotador", "modelo": "Barbarian", "reglas": [[AZUL, Color("#7a6a55")]],
		"campamentos": [Vector2(-118, 30), Vector2(-60, -195), Vector2(150, 40)]},
	"realistas": {"nombre": "Salteador", "modelo": "Barbarian", "reglas": [[AZUL, Color("#4d4842")]],
		"campamentos": [Vector2(-102, 225), Vector2(-60, -195), Vector2(150, 40)]},
}

const FRASES_RENDICION := ["¡Me rindo, me rindo!", "¡Está bien, ya nos vamos!", "¡Basta! ¡Me rindo!", "¡Uf! Tú ganas."]


## Kit del héroe del jugador según bando, clase y género (heroKit en la web).
static func kit_heroe(bando: String, clase: String, genero: String) -> Dictionary:
	var k := {"nombre": rol(bando, clase, genero)}
	if clase == "guerrero":
		k.merge({"vida": 135, "ataque": 14, "alcance": "melee",
			"habilidad": {"n": "Carga", "cd": 7.0, "fn": "carga"} if bando != "realistas" else {"n": "Escudo", "cd": 8.0, "fn": "escudo"},
			"especial": {"n": "¡Viva la Junta!" if bando == "patriotas" else "¡Por el Rey!", "fn": "onda"}})
	elif clase == "cazador":
		k.merge({"vida": 110, "ataque": 13, "alcance": "bolt",
			"habilidad": {"n": "Lluvia de virotes", "cd": 8.0, "fn": "lluvia"}, "especial": {"n": "Tiro certero", "fn": "certero"}})
	else:
		k.merge({"vida": 105, "ataque": 11, "alcance": "ranged",
			"habilidad": {"n": "Hierbas curativas", "cd": 9.0, "fn": "curar"}, "especial": {"n": "Jardín de ánimo", "fn": "campo"}})
	var a := aspecto(bando, clase, genero)
	k.modelo = a.modelo
	k.reglas = a.reglas
	return k
