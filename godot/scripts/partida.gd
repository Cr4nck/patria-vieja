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
		"descubiertos": descubiertos, "faroles": faroles, "farol_actual": farol_actual,
	}))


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
	return nombre != "" and Datos.BANDOS.has(bando) and Datos.CLASES.has(clase)


func nueva(n: String, g: String, c: String, b: String) -> void:
	nombre = n
	genero = g
	clase = c
	bando = b
	descubiertos = []
	faroles = []
	farol_actual = ""
	guardar()
