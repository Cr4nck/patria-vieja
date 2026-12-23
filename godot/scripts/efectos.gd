class_name Efectos
extends Node3D
## Efectos dibujados de los ataques y habilidades, iguales a los de la web (e3_habilidades.js y c2_armas.js):
## ondas y grietas en el suelo, cúpulas, tajos, pilares, rayos, chispas, sombras que quedan atrás,
## la estela de la hoja y lo que vuela (flechas, boleadoras y piedras).
## Todo sale de grupos que se reutilizan, para que ande fluido en el celular.

const HOJAS := [0x6fd05a, 0x9be86a, 0x3fae5a, 0xf6e27a]
const FLOTAS := 20                     # números por chispa en el MultiMesh

var main
var _grupos := {}
var _todos: Array[Dictionary] = []
var _n := 420
var _mm: MultiMesh
var _mmi: MultiMeshInstance3D
var _ch: Array[Dictionary] = []
var _i := 0
var _vivas := 0
var _fant: Array[Dictionary] = []
var _max_fant := 5
var _caidas: Array[Dictionary] = []
# estela de la hoja
var _cinta: MeshInstance3D
var _cinta_m: ImmediateMesh
var _puntos: Array[Dictionary] = []
var _frena := 0.0

static var _flecha_m: ArrayMesh
static var _bola_m: SphereMesh
static var _cuerda_m: CylinderMesh
static var _cola_m: CylinderMesh
static var _planos := {}


static func lineal(col: int) -> Color:
	return Color.hex((col << 8) | 0xff).srgb_to_linear()


func iniciar(m) -> void:
	main = m
	var poco: bool = Partida.tactil()
	_n = 220 if poco else 420
	_max_fant = 3 if poco else 5
	var plano := PlaneMesh.new()
	plano.size = Vector2(2, 2)
	_grupo("suelo", 9 if poco else 14, plano)
	var cupula := SphereMesh.new()
	cupula.radius = 1.0
	cupula.height = 1.0
	cupula.is_hemisphere = true
	cupula.radial_segments = 28
	cupula.rings = 10
	_grupo("domo", 3 if poco else 5, cupula)
	_grupo("tajo", 7 if poco else 10, _media_luna())
	var tubo := CylinderMesh.new()
	tubo.top_radius = 1.0
	tubo.bottom_radius = 1.0
	tubo.height = 1.0
	tubo.radial_segments = 24
	tubo.rings = 0
	tubo.cap_top = false
	tubo.cap_bottom = false
	_grupo("pilar", 3 if poco else 5, tubo)
	_grupo("rayo", 2, tubo)
	# chispas
	_mm = MultiMesh.new()
	_mm.transform_format = MultiMesh.TRANSFORM_3D
	_mm.use_colors = true
	_mm.use_custom_data = true
	var q := QuadMesh.new()
	_mm.mesh = q
	_mm.instance_count = _n
	_mm.custom_aabb = AABB(Vector3.ONE * -9000, Vector3.ONE * 18000)
	_mm.visible_instance_count = 0
	_mmi = MultiMeshInstance3D.new()
	_mmi.multimesh = _mm
	_mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var mt := ShaderMaterial.new()
	mt.shader = load("res://shaders/chispa.gdshader")
	mt.render_priority = 4
	_mmi.material_override = mt
	_mmi.visible = false
	add_child(_mmi)
	for i in _n:
		_ch.append({"t": 1.0, "life": 1.0, "v": Vector3.ZERO, "p": Vector3.ZERO, "g": 0.0, "s": 0.0, "fr": 0.0, "k": 0, "c": Color.WHITE})
	# estela
	_cinta_m = ImmediateMesh.new()
	_cinta = MeshInstance3D.new()
	_cinta.mesh = _cinta_m
	_cinta.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var me := StandardMaterial3D.new()
	me.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	me.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	me.vertex_color_use_as_albedo = true
	me.vertex_color_is_srgb = true
	me.cull_mode = BaseMaterial3D.CULL_DISABLED
	_cinta.material_override = me
	add_child(_cinta)


func _grupo(nombre: String, cuantos: int, malla: Mesh) -> void:
	var l: Array[Dictionary] = []
	for i in cuantos:
		var o := MeshInstance3D.new()
		o.mesh = malla
		o.visible = false
		o.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mt := ShaderMaterial.new()
		mt.shader = load("res://shaders/efecto_%s.gdshader" % nombre)
		mt.render_priority = 3
		o.material_override = mt
		add_child(o)
		var e := {"o": o, "mt": mt, "on": false, "t": 1.0, "life": 1.0}
		l.append(e)
		_todos.append(e)
	_grupos[nombre] = l


## Media luna plana (RingGeometry de la web): UV.x da la vuelta, UV.y va de adentro hacia afuera.
func _media_luna() -> ArrayMesh:
	var p := PackedVector3Array()
	var u := PackedVector2Array()
	var ix := PackedInt32Array()
	for j in 4:
		var f := j / 3.0
		var r := lerpf(0.34, 1.0, f)
		for i in 57:
			var a := i / 56.0 * TAU
			p.append(Vector3(cos(a) * r, 0, -sin(a) * r))
			u.append(Vector2(i / 56.0, f))
	for j in 3:
		for i in 56:
			var a := j * 57 + i
			ix.append_array([a, a + 1, a + 57, a + 1, a + 58, a + 57])
	var l := []
	l.resize(Mesh.ARRAY_MAX)
	l[Mesh.ARRAY_VERTEX] = p
	l[Mesh.ARRAY_TEX_UV] = u
	l[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, l)
	return m


func _saca(nombre: String, p: Vector3, col: int, life: float) -> Dictionary:
	var l: Array = _grupos[nombre]
	var e: Dictionary = l[0]
	for x in l:
		if not x.on:
			e = x
			break
		if x.t / x.life > e.t / e.life:
			e = x
	e.on = true
	e.t = 0.0
	e.life = life
	e.sigue = null
	e.crece = 0.0
	e.avanza = Vector3.ZERO
	e.dy = 0.0
	e.o.visible = true
	e.o.transform = Transform3D(Basis(), p)
	var c := lineal(col)
	e.mt.set_shader_parameter("c", Vector3(c.r, c.g, c.b))
	e.mt.set_shader_parameter("k", 0.0)
	e.mt.set_shader_parameter("q", randf())
	return e


## m: 0 onda que se abre, 1 zona que dura, 2 grietas.
func suelo(p: Vector3, col: int, r: float, life := 0.6, m := 0) -> Dictionary:
	var y := Mundo.suelo(p.x, p.z)
	if y < p.y - 3.0 or y > p.y + 1.5:
		y = p.y
	var e := _saca("suelo", Vector3(p.x, y + 0.14, p.z), col, life)
	e.o.basis = Basis(Vector3.UP, randf() * 6.0 if m == 2 else 0.0).scaled(Vector3(r, 1, r))
	e.mt.set_shader_parameter("m", float(m))
	return e


func domo(p: Vector3, col: int, r: float, life: float, sigue = null) -> Dictionary:
	var e := _saca("domo", p, col, life)
	e.o.scale = Vector3.ONE * r
	e.sigue = sigue
	return e


## cara: hacia dónde pega; tilt: inclinación del corte; vueltas: .5 media luna, 1 giro completo.
func tajo(p: Vector3, cara: float, o := {}) -> Dictionary:
	var r: float = o.get("r", 2.6)
	var der: int = o.get("der", 1)
	var vueltas: float = o.get("vueltas", 0.5)
	var e := _saca("tajo", p, o.get("col", 0xffe6a0), o.get("life", 0.3))
	e.mt.set_shader_parameter("q", vueltas)
	var gira := cara - PI / 2 + ((-1.0 if der > 0 else 1.0) * PI * vueltas if vueltas < 1 else 0.0)
	e.o.basis = Basis.from_euler(Vector3(o.get("cabeceo", 0.0), gira, o.get("tilt", 0.0)), EULER_ORDER_YXZ) * Basis.from_scale(Vector3(r, 1, r * der))
	e.sigue = o.get("sigue")
	e.dy = o.get("dy", 0.0)
	return e


func pilar(p: Vector3, col: int, r: float, h: float, life: float, sigue = null) -> Dictionary:
	var e := _saca("pilar", p + Vector3(0, h / 2, 0), col, life)
	e.o.scale = Vector3(r, h, r)
	e.sigue = sigue
	e.dy = h / 2
	return e


func rayo(a: Vector3, b: Vector3, col: int, ancho: float, life: float) -> void:
	var e := _saca("rayo", (a + b) / 2, col, life)
	var d := (b - a).normalized()
	var x := d.cross(Vector3.UP if absf(d.y) < 0.9 else Vector3.RIGHT).normalized()
	e.o.basis = Basis(x * ancho, d * a.distance_to(b), x.cross(d) * ancho)


## kind: 0 estrella, 1 nubecita, 2 hoja, 3 humo grande. col: un color o una lista. cono: dirección hacia la que salen.
func chispas(p: Vector3, o := {}) -> void:
	var n: int = o.get("n", 8)
	if _n < 300 and n > 8:
		n = ceili(n * 0.65)
	var v: float = o.get("v", 3.0)
	var up: float = o.get("up", 0.0)
	var r: float = o.get("r", 0.0)
	var col = o.get("col", 0xffe08a)
	for j in n:
		_i = (_i + 1) % _n
		var d := _ch[_i]
		var a := randf() * TAU
		var b := randf() * 1.5 - 0.35
		var q := v * (0.5 + randf() * 0.7)
		d.t = 0.0
		d.life = o.get("life", 0.6) * (0.7 + randf() * 0.5)
		d.g = o.get("g", -6.0)
		d.s = o.get("size", 0.35) * (0.7 + randf() * 0.6)
		d.fr = o.get("fr", 1.5)
		d.k = o.get("kind", 0)
		if o.has("cono"):
			var c: float = o.cono
			d.v = Vector3(sin(c + (randf() - 0.5) * 1.1) * q, randf() * q * 0.5 + up, cos(c + (randf() - 0.5) * 1.1) * q)
		else:
			d.v = Vector3(cos(a) * cos(b) * q, sin(b) * q + up, sin(a) * cos(b) * q)
		var rr := r * sqrt(randf())
		d.p = p + Vector3(cos(a) * rr, 0, sin(a) * rr)
		d.c = lineal(col[randi() % col.size()] if col is Array else col)
	_vivas = 1


func polvo(p: Vector3, n := 6) -> void:
	chispas(p + Vector3(0, 0.15, 0), {"n": n, "col": 0xe6d3ad, "v": 2.6, "up": 0.4, "g": 0.6, "life": 0.5, "size": 0.5, "kind": 1})


func _mover_chispas(dt: float) -> void:
	if _vivas == 0:
		return
	var buf := PackedFloat32Array()
	buf.resize(_n * FLOTAS)
	var j := 0
	for d in _ch:
		if d.t >= 1.0:
			continue
		d.t += dt / d.life
		if d.t >= 1.0:
			continue
		var fr := maxf(0.0, 1.0 - dt * d.fr)
		var v: Vector3 = d.v
		v = Vector3(v.x * fr, v.y * fr + d.g * dt, v.z * fr)
		d.v = v
		var p: Vector3 = d.p + v * dt
		d.p = p
		var t: float = d.t
		var k: int = d.k
		var i := j * FLOTAS
		buf[i] = 1.0
		buf[i + 3] = p.x
		buf[i + 5] = 1.0
		buf[i + 7] = p.y
		buf[i + 10] = 1.0
		buf[i + 11] = p.z
		var c: Color = d.c
		buf[i + 12] = c.r
		buf[i + 13] = c.g
		buf[i + 14] = c.b
		buf[i + 15] = 1.0
		buf[i + 16] = t * 10.0 if t < 0.1 and k == 3 else (minf(1.0, (1.0 - t) * 2.5) if k == 0 or k == 2 else 1.0 - t * t)
		buf[i + 17] = k
		buf[i + 18] = d.s * (0.55 + t * 0.9 if k == 1 or k == 3 else 1.0 - t * 0.55)
		j += 1
	_vivas = j
	_mmi.visible = j > 0
	if j > 0:
		_mm.buffer = buf
		_mm.visible_instance_count = j


# ---------------------------------------------------------------- sombras que quedan atrás

## Copia la pose de ahora mismo de un personaje y la deja desvaneciéndose.
func fantasma(ap: AnimationPlayer, col: int) -> void:
	var de := ap.get_parent() as Persona
	if de == null or de.huesos == null:
		return
	var f: Dictionary
	if _fant.size() < _max_fant:
		var mi := MeshInstance3D.new()
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mt := ShaderMaterial.new()
		mt.shader = load("res://shaders/fantasma.gdshader")
		mt.render_priority = 2
		mi.material_override = mt
		f = {"mi": mi, "mt": mt, "esq": null, "de": null, "t": 1.0}
		_fant.append(f)
	else:
		f = _fant[0]
		for x in _fant:
			if x.t > f.t:
				f = x
	if f.de != de or not is_instance_valid(f.esq):
		if is_instance_valid(f.esq):
			f.esq.remove_child(f.mi)
			f.esq.queue_free()
		f.esq = Persona._esqueleto(de.tipo)
		add_child(f.esq)
		f.mi.mesh = de.malla.mesh
		f.mi.skin = de.malla.skin
		f.esq.add_child(f.mi)
		f.mi.skeleton = NodePath("..")
		f.mi.custom_aabb = de.malla.custom_aabb
		f.de = de
	for i in de.huesos.get_bone_count():
		f.esq.set_bone_pose(i, de.huesos.get_bone_pose(i))
	f.esq.global_transform = de.huesos.global_transform
	f.esq.visible = true
	f.t = 0.0
	var c := lineal(col)
	f.mt.set_shader_parameter("c", Vector3(c.r, c.g, c.b))
	f.mt.set_shader_parameter("a", 0.5)


# ---------------------------------------------------------------- estela de la hoja

const LARGO_HOJA := {"sword": 1.25, "axe": 1.05, "lance": 1.9, "halberd": 1.7, "stick": 1.3, "staff": 1.5}

func estela(ap: AnimationPlayer, arma: String, pega: bool, dt: float) -> void:
	for q in _puntos:
		q.t += dt
	while not _puntos.is_empty() and _puntos[-1].t > 0.17:
		_puntos.pop_back()
	var p := ap.get_parent() as Persona if ap else null
	if pega and p and p.huesos and LARGO_HOJA.has(arma):
		var h := p.hueso("handslotr")
		_puntos.push_front({"t": 0.0, "a": h * Vector3(0, LARGO_HOJA[arma], 0), "b": h * Vector3(0, LARGO_HOJA[arma] * 0.42, 0)})
	_cinta_m.clear_surfaces()
	var n := _puntos.size()
	if n < 3:
		return
	_cinta_m.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for j in 20:
		var x := j / 19.0 * (n - 1)
		var i := mini(n - 2, int(x))
		var f := x - i
		var k := maxf(0.0, 1.0 - lerpf(_puntos[i].t, _puntos[i + 1].t, f) / 0.17)
		var i0 := maxi(0, i - 1)
		var i3 := mini(n - 1, i + 2)
		_cinta_m.surface_set_color(Color(1.0, 0.98, 0.8, k * 0.9))
		_cinta_m.surface_add_vertex(_puntos[i].a.cubic_interpolate(_puntos[i + 1].a, _puntos[i0].a, _puntos[i3].a, f))
		_cinta_m.surface_set_color(Color(1.0, 0.98, 0.8, k * 0.12))
		_cinta_m.surface_add_vertex(_puntos[i].b.cubic_interpolate(_puntos[i + 1].b, _puntos[i0].b, _puntos[i3].b, f))
	_cinta_m.surface_end()


# ---------------------------------------------------------------- lo que vuela

static func plano(col: int, alfa := 1.0) -> StandardMaterial3D:
	var k := "%d %f" % [col, alfa]
	if not _planos.has(k):
		var m := StandardMaterial3D.new()
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.albedo_color = Color.hex((col << 8) | 0xff)
		m.cull_mode = BaseMaterial3D.CULL_DISABLED
		if alfa < 1.0:
			m.albedo_color.a = alfa
			m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
			m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
		_planos[k] = m
	return _planos[k]


static func _pieza(padre: Node3D, malla: Mesh, mat: Material, t := Transform3D()) -> MeshInstance3D:
	var m := MeshInstance3D.new()
	m.mesh = malla
	m.material_override = mat
	m.transform = t
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	padre.add_child(m)
	return m


## Flecha que apunta hacia +Z: palo, punta y plumas.
static func _flecha() -> ArrayMesh:
	if _flecha_m == null:
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		var tri := func(a: Vector3, b: Vector3, c: Vector3, col: Color):
			for v in [a, b, c]:
				st.set_color(col)
				st.add_vertex(v)
		var palo := Color("#a9743c")
		var fierro := Color("#c9d2dc")
		for i in 4:
			var a := i * PI / 2
			var b := (i + 1) * PI / 2
			var p := Vector3(cos(a), sin(a), 0) * 0.026
			var q := Vector3(cos(b), sin(b), 0) * 0.026
			var z0 := Vector3(0, 0, -0.55)
			var z1 := Vector3(0, 0, 0.45)
			tri.call(p + z0, q + z0, q + z1, palo)
			tri.call(p + z0, q + z1, p + z1, palo)
			tri.call(p * 2.8 + z1, q * 2.8 + z1, Vector3(0, 0, 0.72), fierro)
			tri.call(p * 2.8 + z1, z1, q * 2.8 + z1, fierro)
		for i in 3:
			var a := i * TAU / 3
			var d := Vector3(cos(a), sin(a), 0) * 0.12
			var col := Color("#e8443a") if i == 0 else Color("#fff6e4")
			tri.call(Vector3(0, 0, -0.55), d + Vector3(0, 0, -0.6), d + Vector3(0, 0, -0.38), col)
			tri.call(Vector3(0, 0, -0.55), d + Vector3(0, 0, -0.38), Vector3(0, 0, -0.26), col)
		_flecha_m = st.commit()
		var m := StandardMaterial3D.new()
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.vertex_color_use_as_albedo = true
		m.vertex_color_is_srgb = true
		m.cull_mode = BaseMaterial3D.CULL_DISABLED
		_flecha_m.surface_set_material(0, m)
	return _flecha_m


## tipo: "arco", "bolas", "honda" o "luz" (el orbe de los hierbateros). Vuela hacia su -Z, como mira look_at.
static func tiro(tipo: String) -> Node3D:
	if _bola_m == null:
		_bola_m = SphereMesh.new()
		_bola_m.radius = 1.0
		_bola_m.height = 2.0
		_bola_m.radial_segments = 8
		_bola_m.rings = 5
		_cuerda_m = CylinderMesh.new()
		_cuerda_m.top_radius = 0.02
		_cuerda_m.bottom_radius = 0.02
		_cuerda_m.height = 1.0
		_cuerda_m.radial_segments = 4
		_cuerda_m.rings = 0
		_cola_m = CylinderMesh.new()
		_cola_m.top_radius = 0.0
		_cola_m.bottom_radius = 0.13
		_cola_m.height = 2.6
		_cola_m.radial_segments = 6
		_cola_m.rings = 0
		_cola_m.cap_bottom = false
	var g := Node3D.new()
	match tipo:
		"bolas":
			var gira := Node3D.new()
			g.add_child(gira)
			g.set_meta("gira", gira)
			for i in 3:
				var a := i * TAU / 3
				var d := Vector3(sin(a), 0, cos(a))
				_pieza(gira, _bola_m, plano(0x6b625a), Transform3D(Basis.from_scale(Vector3.ONE * 0.13), d * 0.5))
				_pieza(gira, _cuerda_m, plano(0x8a5a32), Transform3D(Basis(Vector3(cos(a), 0, -sin(a)), d * 0.5, Vector3.UP), d * 0.25))
		"honda":
			_pieza(g, _bola_m, plano(0xb8b2a6), Transform3D(Basis.from_scale(Vector3(0.17, 0.14, 0.18)), Vector3.ZERO))
		"luz":
			_pieza(g, _bola_m, plano(0xfff2b0), Transform3D(Basis.from_scale(Vector3.ONE * 0.2), Vector3.ZERO))
			_pieza(g, _bola_m, plano(0xffc040, 0.4), Transform3D(Basis.from_scale(Vector3.ONE * 0.36), Vector3.ZERO))
		_:
			_pieza(g, _flecha(), null, Transform3D(Basis(Vector3.UP, PI).scaled(Vector3.ONE * 1.3), Vector3.ZERO))
	if tipo != "luz":
		g.set_meta("cola", _pieza(g, _cola_m, plano(0xffd98a, 0.22), Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(0, 0, 1.2))))
	return g


static func girar_tiro(g: Node3D, dt: float) -> void:
	if g.has_meta("gira"):
		g.get_meta("gira").rotation.y += dt * 22.0


## Caen flechas, bolas o piedras sobre un lugar (solo se ve: el daño lo pone la habilidad).
func lluvia(tipo: String, p: Vector3, r: float, cara: float) -> void:
	var n := 12 if _n < 300 else 20
	for i in n:
		var a := randf() * TAU
		var d := sqrt(randf()) * r
		var g := tiro(tipo)
		g.visible = false
		add_child(g)
		var x := p.x + cos(a) * d
		var z := p.z + sin(a) * d
		_caidas.append({"g": g, "p": Vector3(x, Mundo.suelo(x, z), z), "t": -(float(i) / n * 0.55 + 0.12), "fin": false, "dir": Vector3(sin(cara), 0, cos(cara))})


## Estrella donde pega el golpe.
func destello(p: Vector3, critico: bool) -> void:
	chispas(p, {"n": 1, "col": 0xffb52e if critico else 0xfff0c0, "v": 0.0, "g": 0.0, "life": 0.22, "size": 3.4 if critico else 2.2})
	chispas(p, {"n": 9 if critico else 5, "col": 0xffd65a if critico else 0xfff3c8, "v": 3.5, "life": 0.4, "size": 0.3})


## Un instante casi detenido cuando un golpe pega fuerte.
func frenar(s: float) -> void:
	if _frena <= 0:
		Engine.time_scale = 0.08
	_frena = maxf(_frena, s)


func _exit_tree() -> void:
	Engine.time_scale = 1.0


func _process(dt: float) -> void:
	if _frena > 0:
		_frena -= dt / Engine.time_scale
		if _frena <= 0:
			Engine.time_scale = 1.0
	for e in _todos:
		if not e.on:
			continue
		e.t += dt
		if e.t >= e.life:
			e.on = false
			e.o.visible = false
			continue
		e.mt.set_shader_parameter("k", e.t / e.life)
		if e.sigue != null and is_instance_valid(e.sigue):
			e.o.position = e.sigue.global_position + Vector3(0, e.dy, 0)
		if e.avanza != Vector3.ZERO:
			e.o.position += e.avanza * dt
		if e.crece != 0:
			e.o.scale *= 1.0 + e.crece * dt
	_mover_chispas(dt)
	for f in _fant:
		if f.t >= 1.0:
			continue
		f.t += dt / 0.32
		f.mt.set_shader_parameter("a", 0.5 * maxf(0.0, 1.0 - f.t))
		if f.t >= 1.0:
			f.esq.visible = false
	for c in _caidas.duplicate():
		c.t += dt
		if c.t < 0:
			continue
		var k := minf(1.0, c.t / 0.24)
		var alto := 9.0 * (1.0 - k)
		var g: Node3D = c.g
		g.visible = true
		var q: Vector3 = c.p + Vector3(0, alto + 0.75, 0) - c.dir * alto * 0.3
		if k < 1.0:
			g.look_at_from_position(q, c.p, Vector3.RIGHT)
			girar_tiro(g, dt)
		elif not c.fin:
			c.fin = true
			g.position = q
			if g.has_meta("cola"):
				g.get_meta("cola").visible = false
			chispas(c.p + Vector3(0, 0.3, 0), {"n": 3, "col": 0xffe6a8, "v": 3.0, "life": 0.35, "size": 0.3})
		if c.t > 0.75:
			g.queue_free()
			_caidas.erase(c)
