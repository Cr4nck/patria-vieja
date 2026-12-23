extends Node
## La partida del jugador (autoload "Partida"): quién es, qué descubrió y dónde guardó.
## Se guarda en user://partida_N.json (3 ranuras) y los ajustes en user://ajustes.json.

const AJUSTES := "user://ajustes.json"

var nombre := ""
var genero := "m"
var clase := "guerrero"
var bando := "patriotas"
var descubiertos: Array = []
var faroles: Array = []        # faroles encendidos
var cofres: Array = []         # cofres abiertos (índices de CHESTS)
var eq := {}                   # arma (w) y armadura (a) puestas
var ap := {}                   # aspecto elegido: cara, pelo, piel, ropa y porte (números, como S.ap en la web)
var inv: Array = []            # armas y armaduras que tiene
var encargos: Array = []       # encargos «Se busca» cumplidos
var arbol: Array = []          # habilidades aprendidas del árbol
var puntos_extra := 0          # puntos de árbol ganados con los mitos
var mitos: Array = []          # mitos vencidos (sus poderes)
var ranuras_mito := ["", ""]   # poderes de mito puestos en las casillas Z y X
var vuelos: Array = []         # vuelos de aros completados con todos los aros
var vuelos_t := {}             # mejor tiempo de cada vuelo
var farol_actual := ""         # donde reaparece al continuar
# historia (mismos campos que S en la web: stage, deliv, fichas, side, sc, reales, party)
var etapa := 0
var pa := {"m": 0, "v": [], "voto": ""}   # misión del parlamento de Arauco (S.pa en la web)
var ta := {"m": 0, "v": []}               # misión de Talca (S.ta en la web)
var entregas: Array = []
var fichas: Array = []
var lado := 0
var recogidos: Array = []
var vp_imp := 0                  # misión de la imprenta en Valparaíso: 0 sin empezar, 1 buscando cajas, 2 lista
var vp_cajas: Array = []         # cajas de letras recogidas
var reales := 0
var equipo: Array = []           # compañeros que se unieron (además de ti)
var niveles := {}                # id -> [nivel, experiencia]
# ajustes (no dependen de la partida)
var ranura := 1                  # ranura de guardado en uso (1 a 3)
var dificultad := "normal"
var calidad := "auto"
var paso := 0               # hasta dónde se aligeró sola la calidad automática (menu.gd, PASOS)
var en_linea := false            # jugar con otros en una sala
var musica := true
var sonidos := true
var vibracion := true             # vibrar el celular al recibir un golpe
var sens := 1.0                  # sensibilidad de la cámara (0.2 a 3), como OPT.sens en la web
var sens_mov := 1.0              # sensibilidad de la palanca para moverse (0.5 a 2), como OPT.sensMov
var de_prueba := false           # la medición de fluidez (medidor.gd) no guarda nada
var sala := ""                   # sala del multijugador ("" = sala pública «santiago»)


func _ready() -> void:
	_cargar_ajustes()
	get_tree().root.size_changed.connect(_ajustar_pantalla)
	_ajustar_pantalla()


## En celular vertical la interfaz se agranda para que se pueda leer.
func _ajustar_pantalla() -> void:
	var v := get_tree().root
	var tam := DisplayServer.window_get_size()
	if tam.y > tam.x:
		v.content_scale_size = Vector2i(600, 600)
	elif tactil():
		v.content_scale_size = Vector2i(854, 480)   # celular acostado: letra más grande
	else:
		v.content_scale_size = Vector2i(1280, 720)


## Pantalla táctil (celular o tableta). PV_TACTIL=1 lo simula en las pruebas.
func tactil() -> bool:
	return DisplayServer.is_touchscreen_available() or OS.get_environment("PV_TACTIL") == "1"


func rol() -> String:
	return Datos.rol_completo(bando, clase, genero)


## Archivo de una ranura de guardado (hay 3, como en la web).
func archivo(r := -1) -> String:
	return "user://partida_%d.json" % (ranura if r < 0 else r)


func hay_guardada(r := -1) -> bool:
	return FileAccess.file_exists(archivo(r))


func guardar() -> void:
	if de_prueba:
		return
	var f := FileAccess.open(archivo(), FileAccess.WRITE)
	if f == null:
		return
	f.store_string(JSON.stringify({
		"version": 2, "nombre": nombre, "genero": genero, "clase": clase, "bando": bando,
		"descubiertos": descubiertos, "faroles": faroles, "farol_actual": farol_actual,
		"etapa": etapa, "entregas": entregas, "fichas": fichas, "lado": lado, "recogidos": recogidos, "vp_imp": vp_imp, "vp_cajas": vp_cajas, "reales": reales, "equipo": equipo, "niveles": niveles,
		"pa": pa, "ta": ta, "vuelos": vuelos, "vuelos_t": vuelos_t, "cofres": cofres, "ap": ap, "eq": eq, "inv": inv, "encargos": encargos, "arbol": arbol, "puntos_extra": puntos_extra, "mitos": mitos, "ranuras_mito": ranuras_mito,
	}))
	guardar_ajustes()


## Ajustes que no dependen de la partida: sala, jugar en línea, dificultad, calidad y última ranura.
func guardar_ajustes() -> void:
	if de_prueba:
		return
	var f := FileAccess.open(AJUSTES, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify({"sala": sala, "en_linea": en_linea, "dificultad": dificultad, "imagen": calidad, "paso": paso, "ranura": ranura, "musica": musica, "sonidos": sonidos, "vibracion": vibracion, "sens": sens, "sens_mov": sens_mov}))


func _cargar_ajustes() -> void:
	# partida antigua (una sola ranura) -> ranura 1
	if FileAccess.file_exists("user://partida.json") and not FileAccess.file_exists("user://partida_1.json"):
		DirAccess.rename_absolute(ProjectSettings.globalize_path("user://partida.json"), ProjectSettings.globalize_path("user://partida_1.json"))
	if not FileAccess.file_exists(AJUSTES):
		return
	var d = JSON.parse_string(FileAccess.get_file_as_string(AJUSTES))
	if typeof(d) != TYPE_DICTIONARY:
		return
	sala = limpiar_sala(str(d.get("sala", "")))
	en_linea = bool(d.get("en_linea", false))
	musica = bool(d.get("musica", true))
	sonidos = bool(d.get("sonidos", true))
	vibracion = bool(d.get("vibracion", true))
	sens = clampf(float(d.get("sens", 1.0)), 0.2, 3.0)
	sens_mov = clampf(float(d.get("sens_mov", 1.0)), 0.5, 2.0)
	dificultad = str(d.get("dificultad", "normal"))
	# antes no había «auto» y todos partían en «media»: esas pasan a automática
	var vieja := str(d.get("calidad", "media"))
	calidad = str(d.get("imagen", "auto" if vieja == "media" else vieja))
	if calidad not in ["auto", "baja", "media", "alta"]:
		calidad = "auto"
	paso = clampi(int(d.get("paso", 0)), 0, 5)
	ranura = clampi(int(d.get("ranura", 1)), 1, 3)


## Datos de una ranura para mostrarla en la portada ({} si está vacía).
func resumen(r: int) -> Dictionary:
	if not hay_guardada(r):
		return {}
	var d = JSON.parse_string(FileAccess.get_file_as_string(archivo(r)))
	return d if typeof(d) == TYPE_DICTIONARY else {}


func cargar(r := -1) -> bool:
	if r > 0:
		ranura = r
	if not hay_guardada():
		return false
	var d = JSON.parse_string(FileAccess.get_file_as_string(archivo()))
	if typeof(d) != TYPE_DICTIONARY:
		return false
	nombre = d.get("nombre", "")
	genero = d.get("genero", "m")
	clase = d.get("clase", "guerrero")
	bando = d.get("bando", "patriotas")
	descubiertos = d.get("descubiertos", [])
	faroles = d.get("faroles", [])
	farol_actual = d.get("farol_actual", "")
	etapa = int(d.get("etapa", 0))
	var q: Dictionary = d.get("pa", {})
	pa = {"m": int(q.get("m", 0)), "v": q.get("v", []), "voto": str(q.get("voto", ""))}
	q = d.get("ta", {})
	ta = {"m": int(q.get("m", 0)), "v": q.get("v", [])}
	entregas = d.get("entregas", [])
	fichas = d.get("fichas", []).map(func(x): return int(x))
	lado = int(d.get("lado", 0))
	recogidos = d.get("recogidos", []).map(func(x): return int(x))
	vp_imp = int(d.get("vp_imp", 0))
	vp_cajas = d.get("vp_cajas", []).map(func(x): return int(x))
	reales = int(d.get("reales", 0))
	equipo = d.get("equipo", [])
	vuelos = d.get("vuelos", [])
	vuelos_t = d.get("vuelos_t", {})
	niveles = d.get("niveles", {})
	cofres = d.get("cofres", []).map(func(x): return int(x))
	eq = d.get("eq", {})
	ap = Vestuario.limpiar(d.get("ap", {}))
	inv = d.get("inv", [])
	encargos = d.get("encargos", [])
	arbol = d.get("arbol", [])
	puntos_extra = int(d.get("puntos_extra", 0))
	mitos = d.get("mitos", [])
	ranuras_mito = d.get("ranuras_mito", ["", ""])
	asegurar_equipo()
	return nombre != "" and Datos.BANDOS.has(bando) and Datos.CLASES.has(clase)


## Arma y armadura válidas para la clase (ensureGear en la web).
func asegurar_equipo() -> void:
	if not Datos.CLASES.has(clase):
		return
	if not Datos.ARMAS.has(eq.get("w", "")) or Datos.ARMAS[eq.w].clase != clase:
		eq.w = Datos.armas_inicio(clase, bando)[0]
	if not Datos.ARMADURAS.has(eq.get("a", "")):
		eq.a = "ropa"
	for k in [eq.w, eq.a, "ropa"]:
		if not inv.has(k):
			inv.append(k)


## Deja el código de sala en minúsculas, sin espacios ni tildes (a-z, 0-9 y guion).
static func limpiar_sala(t: String) -> String:
	t = t.strip_edges().to_lower()
	for par in [["á", "a"], ["é", "e"], ["í", "i"], ["ó", "o"], ["ú", "u"], ["ñ", "n"], [" ", "-"]]:
		t = t.replace(par[0], par[1])
	var r := ""
	for ch in t:
		if (ch >= "a" and ch <= "z") or (ch >= "0" and ch <= "9") or ch == "-":
			r += ch
	return r.left(24)


func nueva(n: String, g: String, c: String, b: String, aspecto := {}, arma := "") -> void:
	nombre = n
	ap = Vestuario.limpiar(aspecto)
	genero = g
	clase = c
	bando = b
	descubiertos = []
	faroles = ["s_lof" if b == "mapuche" else "plaza"]   # el farol de partida ya está encendido (como en la web)
	farol_actual = ""
	etapa = 0
	pa = {"m": 0, "v": [], "voto": ""}
	ta = {"m": 0, "v": []}
	entregas = []
	fichas = []
	lado = 0
	recogidos = []
	vp_imp = 0
	vp_cajas = []
	reales = 0
	equipo = []
	niveles = {}
	cofres = []
	vuelos = []
	vuelos_t = {}
	eq = {"w": arma} if arma != "" else {}
	inv = []
	encargos = []
	arbol = []
	puntos_extra = 0
	mitos = []
	ranuras_mito = ["", ""]
	asegurar_equipo()
	# la sala se conserva entre partidas
	guardar()
