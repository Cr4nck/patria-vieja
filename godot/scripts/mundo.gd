class_name Mundo
extends Node3D
## El mundo de Santiago, el Wallmapu, Valparaíso y Talca, copiado de la versión web (ver herramientas/hornear/).
## Aquí se cargan las escenas de cada zona, la luz de cada barrio, la sombra del sol,
## y las alturas y choques con que caminan el jugador y los rivales.

const VX := -3000.0
const SZ := 2400.0
const CAPA_SOMBRA := 1 << 19   # la sombra de lo que está quieto: solo la mira la cámara del sol
const CAPA_GENTE := 1 << 18    # la sombra de lo que se mueve
const PUNTOS_GENTE := 1024     # puntos por lado del mapa de sombras de la gente, que cubre lado_sombra
const PUNTOS_QUIETO := 1408    # el de lo quieto tiene el mismo detalle, pero cubre un poco más
const CUADRO := 20.0           # lado de cada cuadro de la grilla de choques

static var lugares: Dictionary = {}
static var _zonas := {}        # zona -> {x0, z0, x1, z1, w, h, alt, paso, techos, circ, rects}
static var _barcos: Array = [] # techos de los barcos, que suben y bajan con el mar

const LADO_SOMBRA := 64.0
var lado_sombra := LADO_SOMBRA   # metros que cubre la sombra alrededor del jugador (menos en celular)
var zona := ""
var _escenas := {}             # zona -> nodo ya cargado
var _env: Environment
var _cielo: ShaderMaterial
var _luz: DirectionalLight3D
var _ojo_sol: Camera3D          # sombra de lo quieto: se dibuja solo al avanzar unos metros
var _vp_sol: SubViewport
var _ojo_gente: Camera3D        # sombra de lo que se mueve: se dibuja en cada cuadro
var _vp_gente: SubViewport
var _centro_sol := Vector3.INF  # dónde se dibujó por última vez la sombra de lo quieto
var _hay_sombra := true
var _aire := {}
var _t := 0.0
var _vivos := {}               # zona -> cosas que se mueven
var _humos: Array = []


# ---------------------------------------------------------------- alturas y choques

static func zona_de(x: float, z: float) -> String:
	if x < -1500:
		return "valpo"
	return "sur" if z > 1500 else ("talca" if z < -1500 else "stgo")


static func _datos(z: String) -> Dictionary:
	if _zonas.has(z):
		return _zonas[z]
	if lugares.is_empty():
		lugares = JSON.parse_string(FileAccess.get_file_as_string("res://mundo/lugares.json"))
	var f := FileAccess.open_compressed("res://mundo/%s.choque" % z, FileAccess.READ, FileAccess.COMPRESSION_ZSTD)
	var q: Dictionary = f.get_var()
	f.close()
	var d := {"x0": float(q.caja[0]), "z0": float(q.caja[1]), "x1": float(q.caja[2]), "z1": float(q.caja[3]),
		"w": int(q.w), "h": int(q.h), "alt": q.alturas, "paso": q.paso, "techos": {}, "circ": {}, "rects": []}
	for t in q.techos:
		var c := absf(t[7])
		var s := absf(t[8])
		var mx: float = (c * t[2] + s * t[3]) / 2.0
		var mz: float = (s * t[2] + c * t[3]) / 2.0
		# 0-3 caja, 4-5 centro, 6-7 ancho y largo, 8 alto, 9 alto del tejado, 10 cumbrera, 11-12 giro
		var b: Array = [t[0] - mx, t[1] - mz, t[0] + mx, t[1] + mz, t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[7], t[8]]
		_en_grilla(d.techos, b, b[0], b[1], b[2], b[3])
		if t[9] >= 0:
			_barcos.append([b, int(t[9]), t[4]])
	for c in q.circ:
		_en_grilla(d.circ, c, c[0] - c[2], c[1] - c[2], c[0] + c[2], c[1] + c[2])
	for r in q.rects:
		d.rects.append(r)
	_zonas[z] = d
	return d


static func _en_grilla(g: Dictionary, cosa, x0: float, z0: float, x1: float, z1: float) -> void:
	for i in range(floori((x0 - 1) / CUADRO), floori((x1 + 1) / CUADRO) + 1):
		for j in range(floori((z0 - 1) / CUADRO), floori((z1 + 1) / CUADRO) + 1):
			var k := Vector2i(i, j)
			if not g.has(k):
				g[k] = []
			g[k].append(cosa)


## Altura del terreno (sin contar casas).
static func altura(x: float, z: float) -> float:
	var d := _datos(zona_de(x, z))
	var a: PackedByteArray = d.alt
	var w: int = d.w
	var u := clampf((x - d.x0) * 2.0, 0.0, w - 1.001)
	var v := clampf((z - d.z0) * 2.0, 0.0, d.h - 1.001)
	var i := int(u)
	var j := int(v)
	u -= i
	v -= j
	var o := (j * w + i) * 2
	var p := o + w * 2
	return lerpf(lerpf(a.decode_s16(o), a.decode_s16(o + 2), u), lerpf(a.decode_s16(p), a.decode_s16(p + 2), u), v) * 0.01


## Altura del techo en ese punto, o -99 si no hay.
static func techo(x: float, z: float) -> float:
	var l = _datos(zona_de(x, z)).techos.get(Vector2i(floori(x / CUADRO), floori(z / CUADRO)))
	if l == null:
		return -99.0
	var m := -99.0
	for b in l:
		if x < b[0] or x > b[2] or z < b[1] or z > b[3]:
			continue
		var u: float = x - b[4]
		var v: float = z - b[5]
		if b[12] != 0:
			var q: float = u * b[11] - v * b[12]
			v = u * b[12] + v * b[11]
			u = q
			if absf(u) > b[6] / 2 or absf(v) > b[7] / 2:
				continue
		var y: float = b[8]
		if b[9] != 0:
			y += b[9] * (1.0 - (absf(v) / (b[7] + 1.5) if b[10] == 0 else absf(u) / (b[6] + 1.5)) * 2.0)
		m = maxf(m, y)
	return m


## Donde se pisa: el terreno o el techo.
static func suelo(x: float, z: float) -> float:
	return maxf(altura(x, z), techo(x, z))


static func _paso(x: float, z: float) -> int:
	var d := _datos(zona_de(x, z))
	var i := roundi((x - d.x0) * 2.0)
	var j := roundi((z - d.z0) * 2.0)
	if i < 0 or j < 0 or i >= d.w or j >= d.h:
		return 1
	return d.paso[j * d.w + i]


## Por dónde no pasan los rivales ni los vecinos.
static func bloqueado(x: float, z: float) -> bool:
	return _paso(x, z) == 1


static func en_roca(x: float, z: float) -> bool:
	return _paso(x, z) == 2


## Los rivales no suben paredes de roca.
static func empinado(x: float, z: float, de: Vector3) -> bool:
	if not en_roca(x, z):
		return false
	var dx := x - de.x
	var dz := z - de.z
	return altura(x + dx * 4, z + dz * 4) - altura(de.x, de.z) > 1.4 * maxf(0.05, Vector2(dx, dz).length() * 5)


static func orilla(lx: float) -> float:
	var o: Array = lugares.orilla
	var u := clampf((lx + 325.0) / 5.0, 0.0, o.size() - 1.001)
	return lerpf(o[int(u)], o[int(u) + 1], u - int(u))


static func en_agua(x: float, z: float, r: float) -> bool:
	var s: Dictionary = lugares.sitios
	if x < -1500:
		return z < orilla(x - VX) - 1.5 and not (absf(x - s.MUELLE.x) < s.MUELLE.w / 2 - r and z > s.MUELLE.z0 + r)
	return (z > s.SRIVER.z0 - r and z < s.SRIVER.z1 + r and not (x > s.FORD.x0 + r and x < s.FORD.x1 - r)) or Vector2(x - s.LAGUNA.x, z - s.LAGUNA.z).length() < s.LAGUNA.r + r


## Orillas de Talca: el Maule al sur, el río Claro al poniente y los campos que cierran la zona (talcaBorde en la web).
static func borde_talca(x: float, z: float, r: float) -> bool:
	var b: Dictionary = lugares.sitios.TBALSA
	var lz: float = z - lugares.sitios.TZ
	if x > 292 or lz < -286:
		return true
	if absf(x - b.x) < 3 and z > b.z - 1 and z < b.z + 18:
		return absf(x - b.x) > 3 - r or z > b.z + 18 - r
	return lz > 152 + 9 * sin(x * 0.015) - 29 - r or x < -222 + 9 * sin(lz * 0.021) + 9 + r


## ¿Choca el jugador en ese punto, con los pies a la altura y? Las casas no van aquí: las resuelve techo().
static func choque(x: float, z: float, y: float, r: float, pisa: bool, desde: Vector3) -> bool:
	var zo := zona_de(x, z)
	var d := _datos(zo)
	if x < d.x0 + 2 or x > d.x1 - 2 or z < d.z0 + 2 or z > d.z1 - 2:
		return true
	if zo == "talca":
		if borde_talca(x, z, r):
			return true
	elif zo != "stgo" and pisa and y < 1.7 and en_agua(x, z, r) and techo(desde.x, desde.z) < -50:
		return true
	for q in d.rects:
		if x > q[0] - r and x < q[2] + r and z > q[1] - r and z < q[3] + r and y < (-9.0 if q[5] == 1 and not pisa else q[4]):
			return true
	var l = d.circ.get(Vector2i(floori(x / CUADRO), floori(z / CUADRO)))
	if l != null:
		for c in l:
			var dx: float = x - c[0]
			var dz: float = z - c[1]
			var rr: float = c[2] + r
			if dx * dx + dz * dz < rr * rr and y < c[3]:
				return true
	if zo == "stgo":
		var b: Dictionary = lugares.sitios.BRIDGE
		var ri: Dictionary = lugares.sitios.RIVER
		return y < 6 and x > b.x0 - r and x < b.x1 + r and z > ri.z0 - 1 and z < ri.z1 + 1.2 and (x < b.x0 + r or x > b.x1 - r)
	return false


static func en_viento(p: Vector3) -> bool:
	for v in lugares.vientos:
		if p.y < v.top and Vector2(p.x - v.x, p.z - v.z).length() < v.r:
			return true
	return false


# ---------------------------------------------------------------- barrios y luz

static func barrio(x: float, z: float) -> String:
	if x < -1500:
		return "valpo"
	if z > 1500:
		return "wallmapu"
	if z < -1500:
		return "talca"
	if z < -262:
		return "chimba"
	if Vector2(x - 228.0, z - 92.0).length() < 76.0:
		return "cerro"
	if z < -205:
		return "rio"
	if z > 192:
		return "canada"
	if x < -235 or x > 192:
		return "chacras"
	if z < -97:
		return "norte"
	if z > 97:
		return "sur"
	if x < -97:
		return "poniente"
	return "oriente" if x > 97 else "centro"


func _ready() -> void:
	_datos("stgo")
	_env = Environment.new()
	_env.background_mode = Environment.BG_SKY
	_env.sky = Sky.new()
	_env.sky.radiance_size = Sky.RADIANCE_SIZE_32
	_cielo = ShaderMaterial.new()
	_cielo.shader = preload("res://shaders/cielo.gdshader")
	_cielo.set_shader_parameter("ruido", _nubes())
	_env.sky.sky_material = _cielo
	# los colores ya salen revelados de los materiales; esto es para los efectos y objetos sueltos
	_env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	_env.ambient_light_color = Color(0.86, 0.9, 1.0)
	_env.ambient_light_energy = 0.55
	_env.reflected_light_source = Environment.REFLECTION_SOURCE_DISABLED
	_env.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	var we := WorldEnvironment.new()
	we.environment = _env
	add_child(we)
	var sol := Vector3(lugares.sun[0], lugares.sun[1], lugares.sun[2]).normalized()
	_luz = DirectionalLight3D.new()
	_luz.light_energy = 0.75
	_luz.shadow_enabled = false
	add_child(_luz)
	_luz.look_at_from_position(sol, Vector3.ZERO)
	RenderingServer.global_shader_parameter_set("g_sol_dir", sol)
	_crear_sombra()
	_crear_vientos()
	add_child(load("res://mundo/siempre.scn").instantiate())
	poner_zona("stgo")
	aire(0.0, Vector3.ZERO, true)


func _nubes() -> ImageTexture:
	var n := FastNoiseLite.new()
	n.noise_type = FastNoiseLite.TYPE_VALUE
	n.frequency = 0.0625
	n.fractal_octaves = 4
	var im := n.get_seamless_image(256, 256, false, false, 0.2, true)
	im.generate_mipmaps()
	return ImageTexture.create_from_image(im)


var _llegada := 0

## Recién cargada una zona el juego va lento un momento: no cuenta para medir la fluidez.
func recien_llega() -> bool:
	return Time.get_ticks_msec() - _llegada < 6000


## Deja a la vista solo la zona donde está el jugador. Las otras se cargan la primera vez que se visitan.
func poner_zona(z: String) -> void:
	if z == zona:
		return
	if _escenas.has(zona):
		remove_child(_escenas[zona])
	zona = z
	_llegada = Time.get_ticks_msec()
	if not _escenas.has(z):
		var n: Node3D = load("res://mundo/%s.scn" % z).instantiate()
		_escenas[z] = n
		_vivos[z] = []
		for h in n.get_children():
			if h.has_meta("vivo"):
				_vivos[z].append([h, h.get_meta("vivo"), h.transform])
				for s in h.find_children("*", "GeometryInstance3D", true, false):
					if s.layers == CAPA_SOMBRA:
						s.layers = CAPA_GENTE
		if z == "sur":
			_crear_humo(n)
	add_child(_escenas[z])
	_centro_sol = Vector3.INF
	for c in get_tree().get_nodes_in_group("cordillera"):
		c.position.z = lugares.sitios.TZ if z == "talca" else 0.0   # al oriente siempre está la cordillera
	_pasto()
	_hojas()


var _pasto_lejos := -1.0
var _hojas_lejos := 9999.0

## Hasta dónde se dibuja el pasto (Ajustes, calidad baja o alta).
func pasto(lejos: float) -> void:
	_pasto_lejos = lejos
	_pasto()


## Hasta dónde se dibujan las hojas de los árboles y qué ancho cubre la sombra. En celular, menos: es lo que más pesa.
func aligerar(hojas: float, sombra: float) -> void:
	_hojas_lejos = hojas
	lado_sombra = sombra
	_ojo_gente.size = sombra
	_ojo_sol.size = sombra * PUNTOS_QUIETO / PUNTOS_GENTE
	_centro_sol = Vector3.INF
	_hojas()


func _hojas() -> void:
	for n in _escenas[zona].get_children():
		if n is MultiMeshInstance3D and n.layers == 1 and n.material_override.shader.resource_path.ends_with("hoja.gdshader"):
			if not n.has_meta("lejos"):
				n.set_meta("lejos", n.visibility_range_end)
			var l: float = n.get_meta("lejos")
			n.visibility_range_end = _hojas_lejos if l <= 0 else minf(l, _hojas_lejos)


func _pasto() -> void:
	if _pasto_lejos < 0:
		return
	for g in get_tree().get_nodes_in_group("pasto"):
		g.visibility_range_end = maxf(1.0, _pasto_lejos)


## Luz, neblina y cielo del barrio, que cambian de a poco.
func aire(dt: float, p: Vector3, salto := false) -> void:
	var a: Dictionary = lugares.aire[barrio(p.x, p.z)]
	var k := 1.0 if salto or _aire.is_empty() else 1.0 - exp(-dt * 0.9)
	for n in a:
		var va = Vector3(a[n][0], a[n][1], a[n][2]) if a[n] is Array else float(a[n])
		_aire[n] = va if k >= 1.0 or not _aire.has(n) else lerp(_aire[n], va, k)
	var rs := RenderingServer
	rs.global_shader_parameter_set("g_sol", _aire.sol)
	rs.global_shader_parameter_set("g_cielo", _aire.cielo)
	rs.global_shader_parameter_set("g_suelo", _aire.suelo)
	rs.global_shader_parameter_set("g_niebla", _aire.niebla)
	rs.global_shader_parameter_set("g_ajuste", Vector4(_aire.fs, _aire.fh, _aire.n0, _aire.n1))
	_cielo.set_shader_parameter("alto", _aire.alto)
	_cielo.set_shader_parameter("medio", _aire.medio)
	_cielo.set_shader_parameter("hor", _aire.hor)



# ---------------------------------------------------------------- sombra del sol

## Hay dos mapas de sombras: uno con lo que está quieto (casas y árboles, que es lo pesado), que se vuelve a dibujar
## solo cuando el jugador avanza unos metros, y otro con la gente y lo que se mueve, que se dibuja siempre.
func _crear_sombra() -> void:
	_vp_sol = SubViewport.new()
	_vp_gente = SubViewport.new()
	_ojo_sol = _ojo_de_sombra(_vp_sol, PUNTOS_QUIETO, CAPA_SOMBRA)
	_ojo_gente = _ojo_de_sombra(_vp_gente, PUNTOS_GENTE, CAPA_GENTE)
	_ojo_gente.size = lado_sombra
	_ojo_sol.size = lado_sombra * PUNTOS_QUIETO / PUNTOS_GENTE
	RenderingServer.global_shader_parameter_set("g_sombra", _vp_sol.get_texture().get_rid())
	RenderingServer.global_shader_parameter_set("g_gente", _vp_gente.get_texture().get_rid())
	con_sombra(true)


func _ojo_de_sombra(vp: SubViewport, puntos: int, capa: int) -> Camera3D:
	vp.size = Vector2i(puntos, puntos)
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	vp.msaa_3d = Viewport.MSAA_DISABLED
	vp.positional_shadow_atlas_size = 0
	add_child(vp)
	var ojo := Camera3D.new()
	ojo.projection = Camera3D.PROJECTION_ORTHOGONAL
	ojo.near = 1.0
	ojo.far = 260.0
	ojo.cull_mask = capa
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color.WHITE
	e.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	ojo.environment = e
	vp.add_child(ojo)
	ojo.current = true
	return ojo


func con_sombra(si: bool) -> void:
	_hay_sombra = si
	_centro_sol = Vector3.INF
	RenderingServer.global_shader_parameter_set("g_con_sombra", 1.0 if si else 0.0)
	_vp_gente.render_target_update_mode = SubViewport.UPDATE_ALWAYS if si else SubViewport.UPDATE_DISABLED


func _mover_sombra(p: Vector3) -> void:
	if not _hay_sombra:
		return
	var b := _luz.global_basis
	# se mueve de a un punto de la imagen, para que el borde de la sombra no tiemble
	var paso := lado_sombra / PUNTOS_GENTE
	var q := b.inverse() * p
	q.x = snappedf(q.x, paso)
	q.y = snappedf(q.y, paso)
	_apuntar(_ojo_gente, b, q, "g_gente_m")
	# lo que el mapa de lo quieto cubre de más por cada lado, menos un poco de holgura
	var sobra := (_ojo_sol.size - lado_sombra) * 0.5 - 0.3
	var d := (q - _centro_sol).abs()
	if _centro_sol.is_finite() and maxf(d.x, d.y) < sobra and d.z < 30.0:
		return
	_centro_sol = q
	_apuntar(_ojo_sol, b, q, "g_sombra_m")
	_vp_sol.render_target_update_mode = SubViewport.UPDATE_ONCE


func _apuntar(ojo: Camera3D, b: Basis, q: Vector3, parametro: String) -> void:
	var t := Transform3D(b, b * q + b.z * 120.0)
	ojo.global_transform = t
	var a := Transform3D(Basis.from_scale(Vector3(1.0 / ojo.size, -1.0 / ojo.size, -1.0 / 260.0)), Vector3(0.5, 0.5, 0.0))
	RenderingServer.global_shader_parameter_set(parametro, Projection(a * t.affine_inverse()))


# ---------------------------------------------------------------- lo que se mueve

func _crear_vientos() -> void:
	var m := ShaderMaterial.new()
	m.shader = preload("res://shaders/viento.gdshader")
	for v in lugares.vientos:
		if zona_de(v.x, v.z) != "stgo":
			_datos(zona_de(v.x, v.z))
		var y := maxf(-0.3, altura(v.x, v.z))
		for k in [1.0, 0.55]:
			var c := CylinderMesh.new()
			c.top_radius = v.r * k
			c.bottom_radius = v.r * k * 0.8
			c.height = v.top - y
			c.radial_segments = 24
			c.rings = 1
			c.cap_top = false
			c.cap_bottom = false
			var n := MeshInstance3D.new()
			n.mesh = c
			n.material_override = m
			n.visibility_range_end = 260.0
			add_child(n)
			n.position = Vector3(v.x, (v.top + y) / 2, v.z)


func _crear_humo(padre: Node3D) -> void:
	var g := GradientTexture2D.new()
	g.fill = GradientTexture2D.FILL_RADIAL
	g.fill_from = Vector2(0.5, 0.5)
	g.fill_to = Vector2(1.0, 0.5)
	g.width = 64
	g.height = 64
	g.gradient = Gradient.new()
	g.gradient.set_color(0, Color(1, 1, 1, 1))
	g.gradient.set_color(1, Color(1, 1, 1, 0))
	var q := QuadMesh.new()
	q.size = Vector2(1.6, 1.6)
	for h in lugares.humos:
		for i in 4:
			var m := StandardMaterial3D.new()
			m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
			m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
			m.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
			m.billboard_keep_scale = true
			m.albedo_texture = g
			var n := MeshInstance3D.new()
			n.mesh = q
			n.material_override = m
			n.visibility_range_end = 140.0
			padre.add_child(n)
			_humos.append([n, m, h, i / 4.0])


func actualizar(dt: float, p: Vector3) -> void:
	var z := zona_de(p.x, p.z)
	var salto := z != zona
	poner_zona(z)
	aire(dt, p, salto)
	_mover_sombra(p)
	_t += dt
	for v in _vivos.get(zona, []):
		var n: Node3D = v[0]
		var i: Array = v[1]
		match i[0]:
			"caballo":
				var c := n.get_node_or_null("cabeza")
				if c:
					c.rotation.z = sin(_t * 1.3 + i[2]) * 0.12 - 0.15
			"balsa":
				n.position.y = i[2] + sin(_t * 1.1) * 0.07
				n.rotation.z = sin(_t * 0.8) * 0.015
			"fuego":
				n.visible = Partida.ta.m >= 4
				n.scale = Vector3(1 + sin(_t * 9.0) * 0.1, 1 + sin(_t * 11.0) * 0.14, 1 + cos(_t * 8.0) * 0.1)
			"barco":
				n.position.y = i[3] + sin(_t * 0.8 + i[2]) * 0.25
				n.rotation.z = sin(_t * 0.6 + i[2]) * 0.03
			"gaviota":
				var a: float = _t * i[6] + i[7]
				n.position = Vector3(i[2] + cos(a) * i[4], i[5] + sin(_t * 1.3 + i[7]) * 0.6, i[3] + sin(a) * i[4])
				n.rotation.y = -a
	if zona == "valpo":
		for b in _barcos:
			for v in _vivos.valpo:
				if v[1][0] == "barco" and int(v[1][1]) == b[1]:
					b[0][8] = b[2] + v[0].position.y - v[1][3]
	elif zona == "sur":
		for h in _humos:
			var k := fmod(_t * 0.18 + h[3], 1.0)
			h[0].position = Vector3(h[2].x + sin(k * 4.0 + h[2].t) * 0.6 * k + k * 2.0, h[2].y + k * 9.0, h[2].z)
			h[0].scale = Vector3.ONE * (0.6 + k * 2.4)
			h[1].albedo_color = Color(1, 1, 1, 0.35 * (1.0 - k))
