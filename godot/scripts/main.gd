extends Node3D
## Patria Vieja: Santiago 1810 (versión Godot).
## Construye el mundo por código (mismo trazado que la versión web),
## pone al jugador, a Javiera Carrera y los lugares para descubrir.

## Faroles para guardar y viajar (FAROLES de la web: Santiago y el Wallmapu).
var FAROLES: Array = []

var jugador: Node3D
var ui: CanvasLayer
var npcs: Array = []           # personajes y faroles con los que se puede interactuar
var faroles := {}              # id -> {nodo, luz, llama}
var anim_lib: AnimationLibrary
var combate
var historia
var mapa
var menu
var extras
var ajustes
var trivia
var arbol
var sonido
var mundo: Mundo
var red
var hud


func _ready() -> void:
	randomize()
	seed(1810)
	get_tree().root.theme = Tema.crear()
	mundo = Mundo.new()
	add_child(mundo)
	for f in Datos.web().FAROLES:
		FAROLES.append({"id": f.id, "nombre": f.name, "x": float(f.pos[0]), "z": float(f.pos[1])})
	_crear_faroles()
	anim_lib = _cargar_animaciones()
	randomize()

	ui = preload("res://scripts/ui.gd").new()
	add_child(ui)
	ui.visible = false

	# cámara de portada mientras se crea el personaje
	var cam := Camera3D.new()
	cam.name = "CamaraPortada"
	add_child(cam)
	cam.global_position = Vector3(40, 22, 70)
	cam.look_at(Vector3(-10, 4, -20))
	cam.make_current()

	var creacion := preload("res://scripts/creacion.gd").new()
	creacion.listo.connect(_comenzar)
	add_child(creacion)


## Se llama al terminar la creación de personaje (o al continuar una partida).
func _comenzar(continuar: bool) -> void:
	get_node("CamaraPortada").queue_free()
	var b: Dictionary = Datos.BANDOS[Partida.bando]
	for id in Partida.faroles:
		_encender(id, false)

	jugador = preload("res://scripts/jugador.gd").new()
	jugador.anim_lib = anim_lib
	jugador.ui = ui
	add_child(jugador)
	var inicio: Vector3 = b.inicio
	var mira: float = b.mira
	if continuar and Partida.farol_actual != "":
		for f in FAROLES:
			if f.id == Partida.farol_actual:
				inicio = Vector3(f.x + 2.5, 0, f.z + 2.5)
	inicio.y = Mundo.suelo(inicio.x, inicio.z)
	jugador.global_position = inicio
	jugador.yaw = mira + PI
	combate = preload("res://scripts/combate.gd").new()
	add_child(combate)
	combate.iniciar(self)
	extras = preload("res://scripts/extras.gd").new()
	add_child(extras)
	extras.iniciar(self)
	sonido = preload("res://scripts/sonido.gd").new()
	add_child(sonido)
	sonido.iniciar(self)
	arbol = preload("res://scripts/arbol.gd").new()
	add_child(arbol)
	arbol.iniciar(self)
	historia = preload("res://scripts/historia.gd").new()
	add_child(historia)
	historia.iniciar(self, not continuar)
	mapa = preload("res://scripts/mapa.gd").new()
	add_child(mapa)
	mapa.iniciar(self)
	menu = preload("res://scripts/menu.gd").new()
	add_child(menu)
	menu.iniciar(self)
	ajustes = preload("res://scripts/ajustes.gd").new()
	add_child(ajustes)
	ajustes.iniciar(self)
	trivia = preload("res://scripts/trivia.gd").new()
	add_child(trivia)
	trivia.iniciar(self)
	red = preload("res://scripts/multijugador.gd").new()
	add_child(red)
	red.iniciar(self)
	hud = preload("res://scripts/hud.gd").new()
	add_child(hud)
	hud.iniciar(self)
	jugador.modelo.rotation.y = mira

	ui.visible = true
	ui.mostrar_jugador(Partida.nombre, Partida.rol(), b.color)
	if continuar:
		ui.aviso("¡Hola de nuevo, %s!" % Partida.nombre, "Sigues donde guardaste la partida.")


## Personajes lejanos: no se dibujan ni se animan (eran la mitad del trabajo del celular).
var distancia_personajes := 60.0
var _modelos: Array = []        # [raíz del modelo, AnimationPlayer o null]
var _t_modelos := 0.0
var _t_cerca := 0.0


func _ocultar_lejanos(dt: float) -> void:
	_t_modelos -= dt
	if _t_modelos <= 0:
		_t_modelos = 3.0
		_modelos.clear()
		# cada personaje entero (cuerpo, nombre, barra de vida): rivales y vecinos
		var cuerpos: Array = []
		for c in get_tree().get_nodes_in_group("cuerpos"):
			cuerpos.append(c)
		for c in get_children():
			if c is Node3D and String(c.name).begins_with("npc_"):
				cuerpos.append(c)
		for c in cuerpos:
			var lista := (c as Node).find_children("*", "AnimationPlayer", true, false)
			_modelos.append([c, lista[0] if not lista.is_empty() else null])
	_t_cerca -= dt
	if _t_cerca > 0:
		return
	_t_cerca = 0.25
	var cam := get_viewport().get_camera_3d()
	var o: Vector3 = cam.global_position if cam else jugador.global_position
	var lim := distancia_personajes * distancia_personajes
	for m in _modelos:
		var raiz: Node3D = m[0]
		if not is_instance_valid(raiz):
			continue
		var cerca := raiz.global_position.distance_squared_to(o) < lim
		if raiz.visible != cerca:
			raiz.visible = cerca
		var ap = m[1]
		if ap and is_instance_valid(ap):
			ap.process_mode = Node.PROCESS_MODE_INHERIT if cerca else Node.PROCESS_MODE_DISABLED


func _process(_dt: float) -> void:
	if jugador == null:
		mundo.actualizar(_dt, Vector3(0, 0, 10))
		return
	mundo.actualizar(_dt, jugador.global_position)
	_ocultar_lejanos(_dt)
	var p := jugador.global_position
	# personaje o farol más cercano
	var cerca = null
	var mejor := 4.5
	for n in npcs:
		var d: float = n.global_position.distance_to(p)
		if d < mejor:
			mejor = d
			cerca = n
	jugador.npc_cerca = cerca
	var texto := ""
	if cerca != null:
		texto = "Encender farol" if cerca.has_meta("farol") else ("Abrir cofre" if cerca.has_meta("cofre") else "Hablar")
		if cerca.has_meta("farol") and Partida.faroles.has(cerca.get_meta("farol")):
			texto = "Guardar"
	ui.mostrar_boton_hablar(cerca != null, texto)


## Interactuar con lo que está cerca: hablar o encender un farol.
func interactuar(n: Node3D) -> void:
	if n.has_meta("farol"):
		var id: String = n.get_meta("farol")
		var nuevo := not Partida.faroles.has(id)
		_encender(id, true)
		if nuevo:
			sonido.efecto("cofre")
		Partida.farol_actual = id
		Partida.guardar()
		ui.aviso(("¡Farol encendido!" if nuevo else "Partida guardada"), "%s. Si sales del juego, con Continuar vuelves aquí." % n.get_meta("nombre"))
	elif n.has_meta("cofre"):
		extras.abrir_cofre(n)
	elif n.has_meta("npc"):
		historia.hablar(n.get_meta("npc"))


## Viaje en carreta entre Santiago, el Wallmapu y Valparaíso (travelTo en la web).
func viajar(destino: String) -> void:
	var desde := Mundo.zona_de(jugador.global_position.x, jugador.global_position.z)
	var p := Vector3(-100, 0, 229)
	var mira := PI
	var titulo := "Santiago"
	var texto := "Llegaste en carreta a La Cañada de Santiago."
	if destino == "sur":
		p = Vector3(36, 0, Lugares.SZ - 290)
		mira = 0.0
		titulo = "Río Biobío"
		texto = "Llegaste en carreta a la orilla norte del Biobío. Al sur, cruzando el vado, está el Wallmapu."
	elif destino == "valpo":
		p = Vector3(Lugares.VX + 244, 0, 12)
		mira = -PI / 2
		titulo = "Valparaíso"
		texto = "El puerto del reino. Por aquí llegan los barcos con telas, herramientas, libros… y noticias del mundo."
	elif desde == "valpo":
		p = Vector3(-148, 0, 229)
	p.y = Mundo.suelo(p.x, p.z)
	jugador.global_position = p
	jugador.velocity = Vector3.ZERO
	jugador.modelo.rotation.y = mira
	jugador.yaw = mira + PI
	ui.aviso(titulo, texto)
	if destino == "valpo":
		historia.crear_cajas()


# ---------------------------------------------------------------- terreno

## Altura del suelo en (x, z): plano, con el cerro y el cauce del río.
func altura(x: float, z: float) -> float:
	return Mundo.altura(x, z)


# ---------------------------------------------------------------- piezas básicas

func _mat(c: Color, rugosidad := 0.9) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rugosidad
	return m



# ---------------------------------------------------------------- personajes

func _cargar_animaciones() -> AnimationLibrary:
	## Solo el modelo Knight trae animaciones; todos comparten el mismo esqueleto.
	var k = load("res://assets/personajes/Knight.glb").instantiate()
	var ap: AnimationPlayer = k.find_child("AnimationPlayer", true, false)
	var lib: AnimationLibrary = ap.get_animation_library("").duplicate(true)
	for n in ["Idle", "Walking_A", "Running_A", "Jump_Idle", "Sit_Floor_Idle"]:
		if lib.has_animation(n):
			lib.get_animation(n).loop_mode = Animation.LOOP_LINEAR
	k.free()
	return lib


## Pone un modelo con animaciones dentro de "padre". Devuelve su AnimationPlayer.
## Pone un personaje dentro de padre. "que" es un look (ver aspecto.gd) o el nombre de un modelo.
func poner_modelo(padre: Node3D, que, lib: AnimationLibrary) -> AnimationPlayer:
	var look: Dictionary = que if que is Dictionary else {"model": que}
	var m: Node3D = load("res://assets/personajes/%s.glb" % look.get("model", "Knight")).instantiate()
	m.scale = Vector3.ONE * Aspecto.escala(look)
	padre.add_child(m)
	Aspecto.armar(m, look)
	var ap: AnimationPlayer = m.find_child("AnimationPlayer", true, false)
	if ap == null:
		ap = AnimationPlayer.new()
		ap.name = "AnimationPlayer"
		m.add_child(ap)
	if ap.has_animation_library(""):
		ap.remove_animation_library("")
	ap.add_animation_library("", lib)
	return ap


func _crear_faroles() -> void:
	for f in FAROLES:
		var n := Node3D.new()
		add_child(n)
		n.position = Vector3(f.x, altura(f.x, f.z), f.z)
		n.set_meta("farol", f.id)
		n.set_meta("nombre", f.nombre)
		var poste := MeshInstance3D.new()
		var pm := CylinderMesh.new()
		pm.top_radius = 0.12
		pm.bottom_radius = 0.18
		pm.height = 3.4
		poste.mesh = pm
		poste.material_override = _mat(Color(0.15, 0.13, 0.12))
		poste.position.y = 1.7
		n.add_child(poste)
		var llama := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = Vector3(0.6, 0.75, 0.6)
		llama.mesh = bm
		var mat := _mat(Color(0.35, 0.3, 0.25))
		llama.material_override = mat
		llama.position.y = 3.7
		n.add_child(llama)
		# sin luz real: en el modo Compatibilidad cada luz vuelve a dibujar todo lo que toca (muy lento en celular)
		var luz := Node3D.new()
		luz.visible = false
		n.add_child(luz)
		var etiqueta := Label3D.new()
		etiqueta.text = "FAROL"
		etiqueta.modulate = Color(1.0, 0.8, 0.4)
		etiqueta.outline_size = 10
		etiqueta.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		etiqueta.font_size = 40
		etiqueta.pixel_size = 0.008
		etiqueta.position.y = 4.8
		n.add_child(etiqueta)
		faroles[f.id] = {"luz": luz, "llama": llama}
		npcs.append(n)


func _encender(id: String, con_efecto: bool) -> void:
	if not faroles.has(id):
		return
	var f: Dictionary = faroles[id]
	f.luz.visible = true
	var m := _mat(Color(0.9, 0.55, 0.2))
	m.emission_enabled = true
	m.emission = Color(1.0, 0.6, 0.2)
	m.emission_energy_multiplier = 0.6
	f.llama.material_override = m
	if not Partida.faroles.has(id):
		Partida.faroles.append(id)
	if con_efecto:
		var t := create_tween()
		f.llama.scale = Vector3.ONE * 1.8
		t.tween_property(f.llama, "scale", Vector3.ONE, 0.5).set_trans(Tween.TRANS_BACK)


