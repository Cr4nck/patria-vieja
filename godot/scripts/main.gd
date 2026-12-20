extends Node3D
## Patria Vieja: Santiago 1810 (versión Godot).
## Construye el mundo por código (mismo trazado que la versión web),
## pone al jugador, a Javiera Carrera y los lugares para descubrir.

const MUNDO := 1200.0          # lado del mapa en metros (igual que la versión web)
const PASO := 4.0              # separación de la grilla del terreno
const CERRO := {"x": 228.0, "z": 92.0, "r": 64.0, "h": 44.0}   # cerro Santa Lucía
const RIO := {"z0": -266.0, "z1": -222.0}                       # río Mapocho
const PUENTE := {"x0": -35.0, "x1": -25.0}                      # Puente de Cal y Canto

const LUGARES := [
	{"nombre": "Plaza de Armas", "x": 0.0, "z": 0.0,
		"dato": "Corazón de Santiago. Aquí se reunía la gente para enterarse de las noticias."},
	{"nombre": "Catedral (en construcción)", "x": -40.0, "z": 0.0,
		"dato": "En 1810 la Catedral llevaba décadas en obras: se terminó recién en el siglo XIX."},
	{"nombre": "Real Audiencia", "x": -14.0, "z": -42.0,
		"dato": "El tribunal del rey. Hoy es el Museo Histórico Nacional."},
	{"nombre": "Cabildo", "x": 14.0, "z": -42.0,
		"dato": "El 18 de septiembre de 1810 aquí se formó la Primera Junta Nacional de Gobierno."},
	{"nombre": "Real Tribunal del Consulado", "x": -120.0, "z": 38.0,
		"dato": "Allí se reunió el Primer Congreso Nacional en 1811."},
	{"nombre": "Real Casa de Moneda", "x": -180.0, "z": 205.0,
		"dato": "Se acuñaban monedas. Hoy es La Moneda, el palacio de gobierno."},
	{"nombre": "Puente de Cal y Canto", "x": -30.0, "z": -244.0,
		"dato": "El gran puente de piedra sobre el Mapocho. Se dice que su mezcla llevaba huevos."},
	{"nombre": "Cerro Santa Lucía", "x": 228.0, "z": 92.0,
		"dato": "Los mapuche lo llamaban Huelén. Pedro de Valdivia fundó Santiago a sus pies."},
]

const FAROLES := [
	{"id": "plaza", "nombre": "Plaza de Armas", "x": 16.0, "z": -10.0},
	{"id": "puente", "nombre": "Puente de Cal y Canto", "x": -40.0, "z": -212.0},
	{"id": "lucia", "nombre": "Cumbre del Santa Lucía", "x": 233.0, "z": 97.0},
	{"id": "moneda", "nombre": "Casa de Moneda", "x": -150.0, "z": 175.0},
]

var jugador: CharacterBody3D
var ui: CanvasLayer
var npcs: Array = []           # personajes y faroles con los que se puede interactuar
var faroles := {}              # id -> {nodo, luz, llama}
var anim_lib: AnimationLibrary
var combate


func _ready() -> void:
	randomize()
	seed(1810)
	_crear_ambiente()
	_crear_terreno()
	_crear_rio()
	_crear_plaza()
	_crear_edificios()
	_crear_ciudad()
	_crear_arboles()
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
	_crear_npcs()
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
	inicio.y = altura(inicio.x, inicio.z) + 1.0
	jugador.global_position = inicio
	jugador.yaw = mira + PI
	combate = preload("res://scripts/combate.gd").new()
	add_child(combate)
	combate.iniciar(self)
	var red = preload("res://scripts/multijugador.gd").new()
	add_child(red)
	red.iniciar(self)
	jugador.modelo.rotation.y = mira

	ui.visible = true
	ui.mostrar_jugador(Partida.nombre, Partida.rol(), b.color)
	ui.actualizar_lugares(Partida.descubiertos.size(), LUGARES.size())
	if continuar:
		ui.aviso("¡Hola de nuevo, %s!" % Partida.nombre, "Sigues donde guardaste. Te faltan %d lugares por descubrir." % (LUGARES.size() - Partida.descubiertos.size()))
	else:
		ui.mostrar_historia(b.titulo, "%s, %s.\n\n%s\n\nRecorre la ciudad, habla con su gente y descubre los %d lugares icónicos de nuestra historia. Los faroles guardan tu avance." % [Partida.nombre, Partida.rol().to_lower(), b.historia, LUGARES.size()])


func _process(_dt: float) -> void:
	if jugador == null:
		return
	var p := jugador.global_position
	for l in LUGARES:
		if Partida.descubiertos.has(l.nombre):
			continue
		if Vector2(p.x - l.x, p.z - l.z).length() < 22.0:
			Partida.descubiertos.append(l.nombre)
			Partida.guardar()
			ui.aviso("¡Descubriste: %s!" % l.nombre, l.dato)
			ui.actualizar_lugares(Partida.descubiertos.size(), LUGARES.size())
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
		texto = "Encender farol" if cerca.has_meta("farol") else "Hablar"
		if cerca.has_meta("farol") and Partida.faroles.has(cerca.get_meta("farol")):
			texto = "Guardar"
	ui.mostrar_boton_hablar(cerca != null, texto)


## Interactuar con lo que está cerca: hablar o encender un farol.
func interactuar(n: Node3D) -> void:
	if n.has_meta("farol"):
		var id: String = n.get_meta("farol")
		var nuevo := not Partida.faroles.has(id)
		_encender(id, true)
		Partida.farol_actual = id
		Partida.guardar()
		ui.aviso(("¡Farol encendido!" if nuevo else "Partida guardada"), "%s. Si sales del juego, con Continuar vuelves aquí." % n.get_meta("nombre"))
	else:
		var lineas: Array = []
		for l in n.get_meta("lineas"):
			lineas.append(l.replace("{n}", Partida.nombre))
		ui.abrir_dialogo(n.get_meta("nombre"), lineas)


# ---------------------------------------------------------------- terreno

## Altura del suelo en (x, z): plano, con el cerro y el cauce del río.
func altura(x: float, z: float) -> float:
	var h := 0.0
	var d := Vector2(x - CERRO.x, z - CERRO.z).length()
	if d < CERRO.r:
		var t := 1.0 - d / CERRO.r
		h = CERRO.h * t * t * (3.0 - 2.0 * t) + sin(x * 0.21) * cos(z * 0.17) * 2.0 * t
	if z > RIO.z0 - 6 and z < RIO.z1 + 6:
		var c := (RIO.z0 + RIO.z1) * 0.5
		var a := (RIO.z1 - RIO.z0) * 0.5 + 6
		var k := clampf(1.0 - absf(z - c) / a, 0.0, 1.0)
		h -= 4.0 * smoothstep(0.0, 0.35, k)
	return h


func _color_suelo(x: float, z: float, h: float) -> Color:
	var n := (sin(x * 0.13) * cos(z * 0.11) + sin(x * 0.041 + z * 0.037)) * 0.25 + 0.5
	if h > 6.0:
		return Color(0.55, 0.53, 0.45).lerp(Color(0.42, 0.55, 0.30), n)
	if h < -1.0:
		return Color(0.55, 0.48, 0.36)
	# calles de tierra en la ciudad
	if absf(x) < 360 and z > -215 and z < 330:
		var gx := fposmod(x + 50.0, 100.0)
		var gz := fposmod(z + 50.0, 100.0)
		if gx < 12.0 or gz < 12.0:
			return Color(0.72, 0.62, 0.46).lerp(Color(0.66, 0.56, 0.42), n)
	return Color(0.40, 0.58, 0.27).lerp(Color(0.50, 0.63, 0.30), n)


func _crear_terreno() -> void:
	var lado := int(MUNDO / PASO) + 1
	var alturas := PackedFloat32Array()
	alturas.resize(lado * lado)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var mitad := MUNDO * 0.5
	for j in lado:
		for i in lado:
			var x := -mitad + i * PASO
			var z := -mitad + j * PASO
			alturas[j * lado + i] = altura(x, z)
	for j in lado - 1:
		for i in lado - 1:
			var v := []
			for o in [Vector2i(0, 0), Vector2i(1, 0), Vector2i(0, 1), Vector2i(1, 1)]:
				var x: float = -mitad + (i + o.x) * PASO
				var z: float = -mitad + (j + o.y) * PASO
				var h := alturas[(j + o.y) * lado + i + o.x]
				v.append([Vector3(x, h, z), _color_suelo(x, z, h)])
			for k in [0, 1, 2, 1, 3, 2]:
				st.set_color(v[k][1])
				st.add_vertex(v[k][0])
	st.generate_normals()
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.95
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = mat
	add_child(mi)

	var cuerpo := StaticBody3D.new()
	var forma := CollisionShape3D.new()
	var hm := HeightMapShape3D.new()
	hm.map_width = lado
	hm.map_depth = lado
	hm.map_data = alturas
	forma.shape = hm
	forma.scale = Vector3(PASO, 1, PASO)
	cuerpo.add_child(forma)
	add_child(cuerpo)


func _crear_ambiente() -> void:
	var env := Environment.new()
	var cielo := Sky.new()
	var sm := ProceduralSkyMaterial.new()
	sm.sky_top_color = Color(0.32, 0.55, 0.88)
	sm.sky_horizon_color = Color(0.74, 0.83, 0.92)
	sm.ground_horizon_color = Color(0.74, 0.83, 0.92)
	cielo.sky_material = sm
	env.background_mode = Environment.BG_SKY
	env.sky = cielo
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 0.5
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 0.95
	env.fog_enabled = true
	env.fog_light_color = Color(0.74, 0.83, 0.9)
	env.fog_density = 0.0012
	env.fog_sky_affect = 0.25
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)

	var sol := DirectionalLight3D.new()
	sol.rotation_degrees = Vector3(-48, -35, 0)
	sol.light_energy = 0.25   # con sombras en modo Compatibilidad la luz se ve ~3 veces más fuerte
	sol.light_color = Color(1.0, 0.96, 0.88)
	sol.shadow_enabled = true
	sol.directional_shadow_max_distance = 90.0
	add_child(sol)


# ---------------------------------------------------------------- piezas básicas

func _mat(c: Color, rugosidad := 0.9) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rugosidad
	return m


## Caja visible y sólida.
func caja(pos: Vector3, tam: Vector3, color: Color, solida := true, rot_y := 0.0) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = tam
	mi.mesh = bm
	mi.material_override = _mat(color)
	mi.position = pos
	mi.rotation.y = rot_y
	add_child(mi)
	if solida:
		var sb := StaticBody3D.new()
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = tam
		cs.shape = bs
		sb.add_child(cs)
		mi.add_child(sb)
	return mi


## Techo a dos aguas de tejas.
func techo(pos: Vector3, tam: Vector3, color := Color(0.70, 0.33, 0.22), rot_y := 0.0) -> void:
	var mi := MeshInstance3D.new()
	var pm := PrismMesh.new()
	pm.size = tam
	mi.mesh = pm
	mi.material_override = _mat(color)
	mi.position = pos
	mi.rotation.y = rot_y
	add_child(mi)


## Casa colonial: muros de adobe encalado, techo de tejas.
func casa(x: float, z: float, ancho: float, fondo: float, rot_y := 0.0, alto := 4.2) -> void:
	var y := altura(x, z)
	var muros := [Color(0.95, 0.93, 0.86), Color(0.93, 0.86, 0.72), Color(0.90, 0.80, 0.66), Color(0.84, 0.88, 0.90)]
	caja(Vector3(x, y + alto * 0.5, z), Vector3(ancho, alto, fondo), muros[randi() % muros.size()], true, rot_y)
	techo(Vector3(x, y + alto + 1.0, z), Vector3(ancho + 0.8, 2.0, fondo + 0.8), Color(0.70, 0.33, 0.22), rot_y)
	# puerta
	var puerta := Vector3(0, 1.1, fondo * 0.5 + 0.03).rotated(Vector3.UP, rot_y)
	caja(Vector3(x, y, z) + puerta, Vector3(1.3, 2.2, 0.1), Color(0.38, 0.24, 0.14), false, rot_y)


# ---------------------------------------------------------------- lugares

func _crear_rio() -> void:
	var agua := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(MUNDO, RIO.z1 - RIO.z0 + 4)
	agua.mesh = pm
	var m := _mat(Color(0.30, 0.52, 0.62, 0.85), 0.15)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.metallic = 0.2
	agua.material_override = m
	agua.position = Vector3(0, -1.6, (RIO.z0 + RIO.z1) * 0.5)
	add_child(agua)
	# Puente de Cal y Canto: tablero y arcos de piedra
	var largo := RIO.z1 - RIO.z0 + 16
	var cx := (PUENTE.x0 + PUENTE.x1) * 0.5
	var cz := (RIO.z0 + RIO.z1) * 0.5
	var piedra := Color(0.66, 0.60, 0.52)
	caja(Vector3(cx, 0.35, cz), Vector3(PUENTE.x1 - PUENTE.x0, 0.7, largo), piedra)
	for s in [-1, 1]:
		caja(Vector3(cx + s * 5.2, 1.2, cz), Vector3(0.5, 1.0, largo), piedra.darkened(0.1))
	for k in range(-2, 3):
		caja(Vector3(cx, -1.8, cz + k * 9.0), Vector3(8.0, 3.6, 2.4), piedra.darkened(0.15))


func _crear_plaza() -> void:
	# empedrado
	var suelo := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(76, 76)
	suelo.mesh = pm
	suelo.material_override = _mat(Color(0.56, 0.51, 0.44))
	suelo.position.y = 0.03
	add_child(suelo)
	# pila de agua al centro
	var pila := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 3.2
	cm.bottom_radius = 3.4
	cm.height = 0.9
	pila.mesh = cm
	pila.material_override = _mat(Color(0.7, 0.66, 0.58))
	pila.position = Vector3(0, 0.45, 0)
	add_child(pila)
	var sb := StaticBody3D.new()
	var cs := CollisionShape3D.new()
	var cyl := CylinderShape3D.new()
	cyl.radius = 3.4
	cyl.height = 0.9
	cs.shape = cyl
	sb.add_child(cs)
	pila.add_child(sb)
	var agua := MeshInstance3D.new()
	var am := CylinderMesh.new()
	am.top_radius = 2.9
	am.bottom_radius = 2.9
	am.height = 0.1
	agua.mesh = am
	agua.material_override = _mat(Color(0.35, 0.6, 0.72), 0.1)
	agua.position = Vector3(0, 0.92, 0)
	add_child(agua)
	caja(Vector3(0, 1.6, 0), Vector3(0.7, 2.2, 0.7), Color(0.68, 0.64, 0.56))
	# faroles en las esquinas
	for sx in [-1, 1]:
		for sz in [-1, 1]:
			caja(Vector3(sx * 34, 1.8, sz * 34), Vector3(0.25, 3.6, 0.25), Color(0.15, 0.13, 0.12))
			var luz := OmniLight3D.new()
			luz.light_color = Color(1.0, 0.8, 0.5)
			luz.light_energy = 0.6
			luz.omni_range = 9
			luz.position = Vector3(sx * 34, 3.8, sz * 34)
			add_child(luz)
			caja(Vector3(sx * 34, 3.8, sz * 34), Vector3(0.6, 0.7, 0.6), Color(1.0, 0.85, 0.5), false)


func _crear_edificios() -> void:
	# Catedral en construcción (lado poniente de la Plaza)
	caja(Vector3(-62, 7, 0), Vector3(34, 14, 60), Color(0.80, 0.74, 0.64))
	caja(Vector3(-46, 11, -12), Vector3(6, 22, 6), Color(0.78, 0.72, 0.62))   # torre a medio hacer
	for k in range(-2, 3):
		caja(Vector3(-44.5, 9 + (k % 2) * 2, k * 6.0), Vector3(0.3, 18, 0.3), Color(0.55, 0.40, 0.25), false)   # andamios
	# Real Audiencia y Cabildo (lado norte)
	for d in [[-14.0, Color(0.92, 0.90, 0.84)], [14.0, Color(0.96, 0.94, 0.88)]]:
		caja(Vector3(d[0], 4.5, -52), Vector3(26, 9, 16), d[1])
		techo(Vector3(d[0], 10, -52), Vector3(27, 2, 17))
		for a in range(-2, 3):
			caja(Vector3(d[0] + a * 5.0, 2.2, -43.6), Vector3(0.7, 4.4, 0.7), Color(0.85, 0.82, 0.76))
		caja(Vector3(d[0], 4.6, -43.6), Vector3(26, 0.5, 1.4), Color(0.85, 0.82, 0.76))
	caja(Vector3(14, 12.5, -52), Vector3(4, 5, 4), Color(0.96, 0.94, 0.88))   # torre del Cabildo
	# Consulado
	casa(-120, 50, 30, 18, 0.0, 7.0)
	# Real Casa de Moneda (grande, con patio)
	var y := altura(-180, 205)
	for lado in [[0.0, -24.0, 60.0, 8.0], [0.0, 24.0, 60.0, 8.0], [-26.0, 0.0, 8.0, 40.0], [26.0, 0.0, 8.0, 40.0]]:
		caja(Vector3(-180 + lado[0], y + 4.5, 205 + lado[1]), Vector3(lado[2], 9, lado[3]), Color(0.94, 0.92, 0.86))
	# Santa Lucía: ermita en la cima
	casa(CERRO.x, CERRO.z, 6, 6, 0.3, 3.5)


func _crear_ciudad() -> void:
	## Manzanas de 100 m (calle de 12 m) alrededor de la Plaza, como el damero de Santiago.
	var ocupados := [Vector2(0, 0), Vector2(-62, 0), Vector2(0, -50), Vector2(-120, 50), Vector2(-180, 205)]
	for ix in range(-3, 4):
		for iz in range(-2, 4):
			var cx := ix * 100.0 + 6.0
			var cz := iz * 100.0 + 6.0
			if ix == 0 and iz == 0:
				continue
			if Vector2(cx - CERRO.x, cz - CERRO.z).length() < CERRO.r + 40:
				continue
			var saltar := false
			for o in ocupados:
				if Vector2(cx - o.x, cz - o.y).length() < 55:
					saltar = true
			if saltar:
				continue
			# casas por el borde de la manzana, mirando a la calle
			for k in 5:
				var t := -36.0 + k * 18.0
				var w := randf_range(12, 16)
				casa(cx + t, cz - 38, w, 10, PI)
				casa(cx + t, cz + 38, w, 10, 0.0)
			for k in range(1, 4):
				var t := -36.0 + k * 18.0
				casa(cx - 38, cz + t, 10, randf_range(12, 16), -PI / 2)
				casa(cx + 38, cz + t, 10, randf_range(12, 16), PI / 2)


func _crear_arboles() -> void:
	var tronco := CylinderMesh.new()
	tronco.top_radius = 0.25
	tronco.bottom_radius = 0.35
	tronco.height = 3.0
	var copa := SphereMesh.new()
	copa.radius = 2.2
	copa.height = 3.6
	var mt := _mat(Color(0.40, 0.28, 0.18))
	var mc := _mat(Color(0.28, 0.48, 0.22))
	for i in 260:
		var x := randf_range(-560, 560)
		var z := randf_range(-560, 560)
		var en_ciudad := absf(x) < 360 and z > -215 and z < 360
		var cerca_cerro := Vector2(x - CERRO.x, z - CERRO.z).length() < CERRO.r
		if (en_ciudad and not cerca_cerro) or (z > RIO.z0 - 8 and z < RIO.z1 + 8):
			continue
		var y := altura(x, z)
		var t := MeshInstance3D.new()
		t.mesh = tronco
		t.material_override = mt
		t.position = Vector3(x, y + 1.5, z)
		add_child(t)
		var c := MeshInstance3D.new()
		c.mesh = copa
		c.material_override = mc
		c.position = Vector3(x, y + 4.2, z)
		var s := randf_range(0.8, 1.4)
		c.scale = Vector3(s, s, s)
		add_child(c)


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
func poner_modelo(padre: Node3D, archivo: String, lib: AnimationLibrary) -> AnimationPlayer:
	var m: Node3D = load("res://assets/personajes/%s.glb" % archivo).instantiate()
	m.scale = Vector3.ONE * 0.75
	padre.add_child(m)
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
		var luz := OmniLight3D.new()
		luz.light_color = Color(1.0, 0.75, 0.4)
		luz.light_energy = 1.2
		luz.omni_range = 10
		luz.position.y = 3.8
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


func _crear_npcs() -> void:
	var aguatero := {"nombre": "Aguatero", "modelo": "Barbarian", "reglas": [], "pos": Vector3(4, 0, -4), "rot": -0.6,
		"lineas": ["¡Agua fresca del Mapocho, {n}! Bueno... casi fresca."]}
	var datos: Array
	if Partida.bando == "patriotas":
		datos = [
			{"nombre": "Javiera Carrera", "modelo": "Rogue_Hooded", "reglas": [[Datos.VERDE, Color("#2c4f9e")]], "pos": Vector3(8, 0, 10), "rot": PI * 0.8,
				"lineas": [
					"¡Hola, {n}! Soy Javiera Carrera.",
					"Hoy es 18 de septiembre de 1810. Los vecinos se reúnen en cabildo abierto para formar una Junta de Gobierno.",
					"Recorre Santiago y descubre sus lugares: la Catedral, el Cabildo, la Casa de Moneda, el puente sobre el Mapocho y el cerro Santa Lucía.",
					"Y enciende los faroles: así guardas tu avance.",
				]},
			{"nombre": "Manuel Rodríguez", "modelo": "Rogue", "reglas": [[Datos.VERDE, Color("#3a3a6a")]], "pos": Vector3(-24, 0, -30), "rot": 0.4,
				"lineas": [
					"Psst... Manuel Rodríguez, para servirle, {n}.",
					"Dicen que desde la cima del Santa Lucía se ve toda la ciudad. Queda al oriente, sigue el camino.",
				]},
			aguatero,
		]
	else:
		datos = [
			{"nombre": "Doña Josefa", "modelo": "Rogue_Hooded", "reglas": [[Datos.VERDE, Color("#8a2430")]], "pos": Vector3(-20, 0, -22), "rot": PI * 0.9,
				"lineas": [
					"Buenos días, {n}. Soy doña Josefa, vecina fiel al rey.",
					"Dicen que los criollos quieren formar una junta. La Real Audiencia no está de acuerdo.",
					"Mientras tanto, conoce la ciudad: la Catedral, el Cabildo, la Casa de Moneda, el puente sobre el Mapocho y el cerro Santa Lucía.",
					"Y enciende los faroles: así guardas tu avance.",
				]},
			{"nombre": "Sargento Ruiz", "modelo": "Knight", "reglas": [[[0.93, 1.0], Color("#9a2028")], [[0.0, 0.04], Color("#9a2028")]], "pos": Vector3(-6, 0, -34), "rot": 0.3,
				"lineas": [
					"¡Firmes, {n}! Sargento Ruiz, del Regimiento del Rey.",
					"Desde la cima del Santa Lucía se vigila toda la ciudad. Queda al oriente, sigue el camino.",
				]},
			aguatero,
		]
	for d in datos:
		var n := Node3D.new()
		n.name = d.nombre
		n.set_meta("nombre", d.nombre)
		n.set_meta("lineas", d.lineas)
		add_child(n)
		n.position = Vector3(d.pos.x, altura(d.pos.x, d.pos.z), d.pos.z)
		n.rotation.y = d.rot
		var ap := poner_modelo(n, d.modelo, anim_lib)
		Recolor.aplicar(n, d.reglas)
		ap.play("Idle")
		var etiqueta := Label3D.new()
		etiqueta.text = "!\n" + d.nombre
		etiqueta.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		etiqueta.font_size = 48
		etiqueta.outline_size = 12
		etiqueta.modulate = Color(1.0, 0.85, 0.2)
		etiqueta.position.y = 2.6
		etiqueta.pixel_size = 0.006
		n.add_child(etiqueta)
		var sb := StaticBody3D.new()
		var cs := CollisionShape3D.new()
		var cap := CapsuleShape3D.new()
		cap.radius = 0.5
		cap.height = 1.8
		cs.shape = cap
		cs.position.y = 0.9
		sb.add_child(cs)
		n.add_child(sb)
		npcs.append(n)
