extends Node
## La partida del jugador (autoload "Partida"): quién es, qué descubrió y dónde guardó.
## Se guarda en user://partida.json (en la web queda en el navegador).

const ARCHIVO := "user://partida.json"

var nombre := ""
var genero := "m"
var clase := "guerrero"
var bando := "patriotas"
var descubiertos: Array = []
var faroles: Array = []        # faroles encendidos
var farol_actual := ""         # donde reaparece al continuar
# historia (mismos campos que S en la web: stage, deliv, fichas, side, sc, reales, party)
var etapa := 0
var entregas: Array = []
var fichas: Array = []
var lado := 0
var recogidos: Array = []
var reales := 0
var equipo: Array = []           # compañeros que se unieron (además de ti)
var sala := ""                 # sala del multijugador ("" = sala pública «santiago»)


func _ready() -> void:
	get_tree().root.size_changed.connect(_ajustar_pantalla)
	_ajustar_pantalla()


## En celular vertical la interfaz se agranda para que se pueda leer.
func _ajustar_pantalla() -> void:
	var v := get_tree().root
	var tam := DisplayServer.window_get_size()
	v.content_scale_size = Vector2i(600, 600) if tam.y > tam.x else Vector2i(1280, 720)


func rol() -> String:
	return Datos.rol_completo(bando, clase, genero)


func hay_guardada() -> bool:
	return FileAccess.file_exists(ARCHIVO)


func guardar() -> void:
	var f := FileAccess.open(ARCHIVO, FileAccess.WRITE)
	if f == null:
		return
	f.store_string(JSON.stringify({
		"version": 1, "nombre": nombre, "genero": genero, "clase": clase, "bando": bando,
		"descubiertos": descubiertos, "faroles": faroles, "farol_actual": farol_actual, "sala": sala,
		"etapa": etapa, "entregas": entregas, "fichas": fichas, "lado": lado, "recogidos": recogidos, "reales": reales, "equipo": equipo,
	}))


## Guarda solo la sala si todavía no hay partida (para recordarla).
func guardar_ajustes() -> void:
	if hay_guardada():
		var d = JSON.parse_string(FileAccess.get_file_as_string(ARCHIVO))
		if typeof(d) == TYPE_DICTIONARY:
			d["sala"] = sala
			var f := FileAccess.open(ARCHIVO, FileAccess.WRITE)
			if f:
				f.store_string(JSON.stringify(d))


func cargar() -> bool:
	if not hay_guardada():
		return false
	var d = JSON.parse_string(FileAccess.get_file_as_string(ARCHIVO))
	if typeof(d) != TYPE_DICTIONARY:
		return false
	nombre = d.get("nombre", "")
	genero = d.get("genero", "m")
	clase = d.get("clase", "guerrero")
	bando = d.get("bando", "patriotas")
	descubiertos = d.get("descubiertos", [])
	faroles = d.get("faroles", [])
	farol_actual = d.get("farol_actual", "")
	sala = limpiar_sala(str(d.get("sala", "")))
	etapa = int(d.get("etapa", 0))
	entregas = d.get("entregas", [])
	fichas = d.get("fichas", []).map(func(x): return int(x))
	lado = int(d.get("lado", 0))
	recogidos = d.get("recogidos", []).map(func(x): return int(x))
	reales = int(d.get("reales", 0))
	equipo = d.get("equipo", [])
	return nombre != "" and Datos.BANDOS.has(bando) and Datos.CLASES.has(clase)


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


func nueva(n: String, g: String, c: String, b: String) -> void:
	nombre = n
	genero = g
	clase = c
	bando = b
	descubiertos = []
	faroles = []
	farol_actual = ""
	etapa = 0
	entregas = []
	fichas = []
	lado = 0
	recogidos = []
	reales = 0
	equipo = []
	# la sala se conserva entre partidas
	guardar()
