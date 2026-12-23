class_name Vista
extends SubViewportContainer
## Tu personaje en grande sobre el MIRADOR (VISTA en f2_creador.js): lo usan el menú de inicio, la creación y el inventario.
## Es un mundo aparte: mientras está abierta, el mundo del juego no se dibuja.
## También saca las fotos chicas de los botones, de a una por cuadro para no trabar la pantalla.

const ZONAS := {"todo": [0.33, 0.98, 0.32], "retrato": [0.36, 1.12, 0.32], "cara": [0.24, 0.7, 0.28], "r": [0.2, 0.72, 0.1], "j": [0.235, 0.36, 0.12],
	"q": [0.29, 0.36, 0.12], "n": [0.17, 0.34, 0.5], "m": [0.1, 0.34, 0.12], "d": [0.17, 0.56, 0.25]}

static var _fotos := {}

var giro := 0.12
var cerca := 0.0            # 1 = cámara en la cara
var titulo := false
var libre := Callable()     # devuelve el Rect2 de la pantalla que queda para el personaje
var anim: AnimationPlayer
var _k := 0.0
var _alto := 1.84
var _sv: SubViewport
var _cam: Camera3D
var _pie: Node3D
var _mini: SubViewport
var _mini_cam: Camera3D
var _mini_pie: Node3D
var _cola: Array = []
var _sacando: Array = []
var _dedo := false


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	stretch = true
	process_mode = Node.PROCESS_MODE_ALWAYS
	_sv = SubViewport.new()
	_sv.own_world_3d = true
	_sv.msaa_3d = Viewport.MSAA_4X
	_sv.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(_sv)
	_cam = Camera3D.new()
	_sv.add_child(_cam)
	_pie = Node3D.new()
	_sv.add_child(_pie)
	_malla(load("res://mundo/mirador.res"), _mat("vista"))
	var cielo := SphereMesh.new()
	cielo.radius = 95
	cielo.height = 190
	_malla(cielo, _mat("vista_cielo"))
	var salto := QuadMesh.new()
	salto.size = Vector2(1.9, 4.2)
	_malla(salto, _mat("vista_agua")).transform = Transform3D(Basis(Vector3.RIGHT, -0.22), Vector3(5.3, 1.85, -10.7))
	_mini = SubViewport.new()
	_mini.own_world_3d = true
	_mini.transparent_bg = true
	_mini.size = Vector2i(112, 112)
	_mini.msaa_3d = Viewport.MSAA_4X
	_mini.render_target_update_mode = SubViewport.UPDATE_DISABLED
	var aparte := Node.new()   # fuera del contenedor, que si no la dibuja encima
	add_child(aparte)
	aparte.add_child(_mini)
	_mini_cam = Camera3D.new()
	_mini_cam.fov = 16
	_mini_cam.near = 0.05
	_mini_cam.far = 30
	_mini.add_child(_mini_cam)
	get_viewport().disable_3d = true


func _exit_tree() -> void:
	get_viewport().disable_3d = false


static func _mat(n: String) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/%s.gdshader" % n)
	return m


func _malla(m: Mesh, mt: Material) -> MeshInstance3D:
	var o := MeshInstance3D.new()
	o.mesh = m
	o.material_override = mt
	o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_sv.add_child(o)
	return o


## Arma un personaje con la luz de la vista.
static func _vestir(padre: Node3D, look: Dictionary, sombra: bool) -> Persona:
	var ap := Persona.crear(padre, look)
	var p := ap.get_parent() as Persona
	var m := _mat("vista")
	m.set_shader_parameter("con_cara", 1.0)
	m.set_shader_parameter("cara", (p.malla.material_override as ShaderMaterial).get_shader_parameter("cara"))
	p.malla.material_override = m
	p.oscura.queue_free()   # aquí la sombra se hace de otra forma
	if sombra and p.huesos:
		var s := MeshInstance3D.new()
		s.mesh = p.malla.mesh
		s.skin = p.malla.skin
		s.material_override = _mat("vista_sombra")
		s.custom_aabb = AABB(Vector3.ONE * -6, Vector3.ONE * 12)
		p.huesos.add_child(s)
		s.skeleton = NodePath("..")
	return p


func poner(look: Dictionary, gesto := "") -> void:
	for c in _pie.get_children():
		c.queue_free()
	var p := _vestir(_pie, look, true)
	_alto = p.alto
	anim = p.anim
	anim.play("Idle")
	if gesto != "" and anim.has_animation(gesto):
		anim.play(gesto)
		anim.queue("Idle")


func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		_dedo = e.pressed
	elif e is InputEventMouseMotion and _dedo:
		giro += e.relative.x * 0.011


func _process(dt: float) -> void:
	_pie.rotation.y = giro
	_k += (cerca - _k) * minf(1.0, dt * 6.0)
	var t := size
	if t.x < 2 or t.y < 2:
		return
	var r: Rect2 = libre.call() if libre.is_valid() else Rect2(Vector2.ZERO, t)
	r.size = r.size.max(Vector2(60, 80))
	var h := _alto
	var tang := tan(deg_to_rad(16.0))
	var ve := lerpf(h * 1.32, h * 0.62, _k)
	var an := lerpf(h * 0.62, h * 0.52, _k)
	var d := minf(9.5, maxf(ve * t.y / r.size.y, an * t.x / r.size.x) / (2.0 * tang))
	var y := h * lerpf(0.555, 0.83, _k)
	_cam.look_at_from_position(Vector3(0, y + lerpf(0.075, 0.05, _k) * d, d), Vector3(0, y, 0))
	var n := 0.1
	var alto_n := 2.0 * n * tang
	var c := t / 2 - r.get_center()
	_cam.set_frustum(alto_n, Vector2(c.x, -c.y) / t.y * alto_n, n, 200.0)
	_sacar_fotos()


# ---------------------------------------------------------------- fotos de los botones

## Pone en "donde" la foto de cómo se vería ese personaje. zona: una de ZONAS, "arma" o "ropa".
func foto(donde: TextureRect, look: Dictionary, zona: String) -> void:
	var k := zona + str(look)
	if _fotos.has(k):
		donde.texture = _fotos[k]
	else:
		_cola.append([k, look, zona, donde])


func olvidar_cola() -> void:
	_cola.clear()


func _sacar_fotos() -> void:
	if not _sacando.is_empty():   # la que se pidió el cuadro anterior ya está dibujada
		var tx := ImageTexture.create_from_image(_mini.get_texture().get_image())
		if _fotos.size() > 260:
			_fotos.clear()
		_fotos[_sacando[0]] = tx
		if is_instance_valid(_sacando[3]):
			_sacando[3].texture = tx
		_mini_pie.queue_free()
		_mini_pie = null
		_sacando = []
	while not _cola.is_empty():
		# primero las que se están viendo
		var j := 0
		for i in _cola.size():
			if is_instance_valid(_cola[i][3]) and _a_la_vista(_cola[i][3]):
				j = i
				break
		var q: Array = _cola.pop_at(j)
		if not is_instance_valid(q[3]):
			continue
		if _fotos.has(q[0]):
			q[3].texture = _fotos[q[0]]
			continue
		_mini_pie = Node3D.new()
		_mini.add_child(_mini_pie)
		_encuadrar(q[1], q[2])
		_mini.render_target_update_mode = SubViewport.UPDATE_ONCE
		_sacando = q
		return


func _a_la_vista(c: Control) -> bool:
	var p := c.get_parent()
	while p and not p is ScrollContainer:
		p = p.get_parent()
	return p == null or (p as Control).get_global_rect().intersects(c.get_global_rect())


func _encuadrar(look: Dictionary, zona: String) -> void:
	var l := look.duplicate()
	var de_cabeza := ZONAS.has(zona)
	if de_cabeza:
		l.solo_cabeza = true
		l.sin_gorro = look.get("sin_gorro", true)
	elif zona == "arma":
		l.solo_arma = true
	var p := _vestir(_mini_pie, l, false)
	var e := p.scale.x
	if de_cabeza:
		var z: Array = ZONAS[zona]
		var nace: Transform3D = Persona.tipos().nace[p.tipo][Persona.tipos().nombres[p.tipo].find("head")]
		_mini_pie.rotation.y = z[2]
		var x: float = sin(z[2]) * 0.25 if zona in ["j", "q", "n", "m"] else 0.0
		var c: Vector3 = (nace.origin + Vector3(x, z[0] * 1.1 - 0.045, 0)) * e
		var d: float = (z[1] * 1.1 / 2 / tan(deg_to_rad(8.0)) + 0.2) * e
		_mini_cam.look_at_from_position(c + Vector3(0, 0, d), c)
	elif zona == "arma":
		var b := p.malla.mesh.get_aabb()
		if look.get("arma", "") == "lance":   # de la lanza se ve la punta
			var a := b.get_longest_axis()
			b.position += a * b.get_longest_axis_size() * 0.62
			b.size -= a * b.get_longest_axis_size() * 0.62
		var c := b.get_center() * e
		var r := b.size.length() / 2 * e
		var ladeada := Vector3(-0.75, 0.25, 0.6).normalized()
		_mini_cam.look_at_from_position(c + ladeada * r / sin(deg_to_rad(8.0)) * 0.95, c, Vector3(0.5, 1, 0).normalized())
	else:
		_mini_pie.rotation.y = 0.35
		var c := Vector3(0, 0.52 * p.alto, 0)
		_mini_cam.look_at_from_position(c + Vector3(0, 0, 0.62 * p.alto / 2 / tan(deg_to_rad(8.0))), c)
