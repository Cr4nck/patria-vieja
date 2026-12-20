class_name Sur
extends Node3D
## Wallmapu, al sur del río Biobío (b2_sur.js en la versión web).
## Mismo trazado que la web: el lof con sus rukas, el rewe de la machi, el witral, la cancha de palín,
## el corral con caballos, la laguna, el cerro mirador, el vado y el fuerte español en la orilla norte.

const SZ := 2400.0
const LIMITE := {"x0": -330.0, "x1": 330.0, "z0": SZ - 390.0, "z1": SZ + 310.0}
const VADO := {"x0": 58.0, "x1": 96.0}
const RIO := {"z0": SZ - 252.0, "z1": SZ - 203.0}
const LOF := Vector2(0, SZ + 60)
const REWE := Vector2(-64, SZ + 20)
const PALIN := {"x": 110.0, "z": SZ + 125.0, "w": 96.0, "d": 28.0}
const CORRAL := Vector2(165, SZ - 60)
const MIRA := {"x": -205.0, "z": SZ - 120.0, "r": 72.0, "h": 28.0}
const FUERTE := Vector2(-60, SZ - 312)
const LAGUNA := {"x": 190.0, "z": SZ + 205.0, "r": 34.0}
const TELAR := Vector2(24, SZ + 30)
const CAMINOS := [
	[[40, SZ - 300], [77, SZ - 262], [77, SZ - 195], [50, SZ - 120], [22, SZ + 30]],
	[[0, SZ + 60], [-64, SZ + 20]], [[30, SZ + 80], [110, SZ + 125]], [[40, SZ + 20], [165, SZ - 60]],
	[[-30, SZ + 40], [-120, SZ - 40], [-200, SZ - 118]], [[20, SZ + 90], [-30, SZ + 150], [150, SZ + 205]],
]
## Suelo: cuadrado de LADO metros centrado en CENTRO.
const CENTRO := Vector2(0, SZ - 40)
const LADO := 720.0
const PASO := 4.0
const PIX := 384           # resolución de la textura del suelo

var main
var solido: StaticBody3D
var imagen_mapa: Image     # para el minimapa (agua en azul)
var _rng := RandomNumberGenerator.new()
var M := {}                # materiales


static func en_sur(z: float) -> bool:
	return z > 1200.0


# ---------------------------------------------------------------- altura (surH en la web)

static func _hash(x: float, y: float) -> float:
	var h := sin(x * 127.1 + y * 311.7) * 43758.5453
	return h - floor(h)


static func _vnoise(x: float, y: float) -> float:
	var ix := floorf(x)
	var iy := floorf(y)
	var fx := x - ix
	var fy := y - iy
	var u := fx * fx * (3 - 2 * fx)
	var v := fy * fy * (3 - 2 * fy)
	return lerpf(lerpf(_hash(ix, iy), _hash(ix + 1, iy), u), lerpf(_hash(ix, iy + 1), _hash(ix + 1, iy + 1), u), v)


static func _fbm(x: float, y: float) -> float:
	return _vnoise(x, y) * 0.5 + _vnoise(x * 2.03, y * 2.03) * 0.25 + _vnoise(x * 4.1, y * 4.1) * 0.125 + _vnoise(x * 8.3, y * 8.3) * 0.0625


static func altura(x: float, z: float) -> float:
	var lz := z - SZ
	if z > RIO.z0 and z < RIO.z1:
		return -0.55 if (x > VADO.x0 and x < VADO.x1) else -2.6
	var dl := Vector2(x - LAGUNA.x, z - LAGUNA.z).length()
	if dl < LAGUNA.r:
		return -2.2
	var h := (_fbm(x * 0.007 + 3, z * 0.007 + 1) - 0.42) * 12
	var f := minf(clampf((Vector2(x, z).distance_to(LOF) - 70) / 80, 0, 1), clampf((absf(lz + 228) - 28) / 45, 0, 1))
	f = minf(f, clampf((Vector2(x - PALIN.x, z - PALIN.z).length() - 62) / 40, 0, 1))
	f = minf(f, clampf((Vector2(x, z).distance_to(CORRAL) - 26) / 30, 0, 1))
	f = minf(f, clampf((dl - LAGUNA.r) / 30, 0, 1))
	f = minf(f, clampf((Vector2(x, z).distance_to(FUERTE) - 34) / 30, 0, 1))
	h *= f
	var w := clampf((-x - 140) / 170, 0, 1)
	h += w * w * (46 + 22 * _fbm(x * 0.01, z * 0.01))
	var dm := Vector2(x - MIRA.x, z - MIRA.z).length() / MIRA.r
	if dm < 1:
		var t := 1 - dm
		h = maxf(h, MIRA.h * t * t * (3 - 2 * t) + w * w * 10)
	h += pow(clampf((-lz - 322) / 60, 0, 1), 2) * 60 + pow(clampf((lz - 235) / 70, 0, 1), 2) * 55 + pow(clampf((x - 245) / 80, 0, 1), 2) * 50
	return maxf(h, -0.3)


## Nombre del lugar (placeSur en la web).
static func lugar(x: float, z: float) -> String:
	if z > RIO.z0 - 3 and z < RIO.z1 + 3:
		return "Vado del Biobío" if (x > VADO.x0 - 8 and x < VADO.x1 + 8) else "Río Biobío"
	if z < RIO.z0:
		return "Fuerte de la frontera" if Vector2(x, z).distance_to(FUERTE) < 50 else "Orilla norte del Biobío"
	if Vector2(x, z).distance_to(LOF) < 62:
		return "Lof mapuche"
	if Vector2(x, z).distance_to(REWE) < 16:
		return "Rewe de la machi"
	if absf(x - PALIN.x) < PALIN.w / 2 + 6 and absf(z - PALIN.z) < PALIN.d / 2 + 6:
		return "Cancha de palín"
	if Vector2(x, z).distance_to(CORRAL) < 26:
		return "Corral del lof"
	if Vector2(x - MIRA.x, z - MIRA.z).length() < MIRA.r:
		return "Cerro mirador"
	if Vector2(x - LAGUNA.x, z - LAGUNA.z).length() < LAGUNA.r + 18:
		return "Laguna"
	if x < -150:
		return "Bosques de la cordillera de la costa"
	return "Wallmapu"


# ---------------------------------------------------------------- construcción

func construir(m) -> void:
	main = m
	name = "Wallmapu"
	_rng.seed = 2400
	M.paja = _mat(Color("#b99a5a"), 0.95)
	M.tronco = _mat(Color("#7a5a3c"))
	M.oscuro = _mat(Color("#4a3424"))
	M.puerta = _mat(Color("#2a2018"))
	M.blanco = _mat(Color("#e8e0d0"))
	M.teja = _mat(Color(0.70, 0.33, 0.22))
	M.hierro = _mat(Color("#2a2a2e"), 0.5)
	solido = StaticBody3D.new()
	add_child(solido)
	_suelo()
	_agua()
	_muros()
	_rukas()
	_rewe()
	_telar()
	_palin()
	_corral()
	_fuerte()
	_carreta(32, SZ - 304, 0.3)
	_arboles()


func _mat(c: Color, rug := 0.9) -> StandardMaterial3D:
	var mt := StandardMaterial3D.new()
	mt.albedo_color = c
	mt.roughness = rug
	return mt


func _forma(shape: Shape3D, pos: Vector3, rot_y := 0.0) -> void:
	var cs := CollisionShape3D.new()
	cs.shape = shape
	cs.position = pos
	cs.rotation.y = rot_y
	solido.add_child(cs)


func _circulo(x: float, z: float, r: float, alto := 6.0) -> void:
	var c := CylinderShape3D.new()
	c.radius = r
	c.height = alto
	_forma(c, Vector3(x, altura(x, z) + alto * 0.5 - 0.5, z))


func _rect(x0: float, z0: float, x1: float, z1: float, alto := 6.0, y := INF) -> void:
	var b := BoxShape3D.new()
	b.size = Vector3(x1 - x0, alto, z1 - z0)
	var cx := (x0 + x1) * 0.5
	var cz := (z0 + z1) * 0.5
	_forma(b, Vector3(cx, (altura(cx, cz) if y == INF else y) + alto * 0.5 - 0.5, cz))


## Caja visible (centro en pos).
func _caja(pos: Vector3, tam: Vector3, mt: Material, padre: Node3D = null, rot := Vector3.ZERO) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = tam
	mi.mesh = bm
	mi.material_override = mt
	mi.position = pos
	mi.rotation = rot
	(padre if padre else self).add_child(mi)
	return mi


## Cilindro visible apoyado en pos.
func _cil(pos: Vector3, r_arriba: float, r_abajo: float, alto: float, mt: Material, padre: Node3D = null, lados := 8) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var c := CylinderMesh.new()
	c.top_radius = r_arriba
	c.bottom_radius = r_abajo
	c.height = alto
	c.radial_segments = lados
	c.rings = 1
	mi.mesh = c
	mi.material_override = mt
	mi.position = pos + Vector3(0, alto * 0.5, 0)
	(padre if padre else self).add_child(mi)
	return mi


func _grupo(x: float, z: float, rot_y := 0.0, dy := 0.0) -> Node3D:
	var g := Node3D.new()
	g.position = Vector3(x, altura(x, z) + dy, z)
	g.rotation.y = rot_y
	add_child(g)
	return g


# ---------------------------------------------------------------- suelo, agua y límites

func _dist_camino(x: float, z: float) -> float:
	var mejor := 1e9
	for p in CAMINOS:
		for i in range(1, p.size()):
			var a := Vector2(p[i - 1][0], p[i - 1][1])
			var b := Vector2(p[i][0], p[i][1])
			var d := b - a
			var t := clampf((Vector2(x, z) - a).dot(d) / d.length_squared(), 0, 1)
			mejor = minf(mejor, Vector2(x, z).distance_to(a + d * t))
	return mejor


func _suelo() -> void:
	var n := int(LADO / PASO) + 1
	var alturas := PackedFloat32Array()
	alturas.resize(n * n)
	var x0 := CENTRO.x - LADO * 0.5
	var z0 := CENTRO.y - LADO * 0.5
	for j in n:
		for i in n:
			alturas[j * n + i] = altura(x0 + i * PASO, z0 + j * PASO)
	# malla con UV para la textura pintada
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for j in n:
		for i in n:
			st.set_uv(Vector2(float(i) / (n - 1), float(j) / (n - 1)))
			st.add_vertex(Vector3(x0 + i * PASO, alturas[j * n + i], z0 + j * PASO))
	for j in n - 1:
		for i in n - 1:
			var a := j * n + i
			st.add_index(a)
			st.add_index(a + 1)
			st.add_index(a + n)
			st.add_index(a + 1)
			st.add_index(a + n + 1)
			st.add_index(a + n)
	st.generate_normals()
	var mt := StandardMaterial3D.new()
	mt.albedo_texture = ImageTexture.create_from_image(_pintar_suelo(alturas, n))
	mt.roughness = 0.95
	mt.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = mt
	add_child(mi)
	var cuerpo := StaticBody3D.new()
	var forma := CollisionShape3D.new()
	var hm := HeightMapShape3D.new()
	hm.map_width = n
	hm.map_depth = n
	hm.map_data = alturas
	forma.shape = hm
	forma.scale = Vector3(PASO, 1, PASO)
	cuerpo.position = Vector3(CENTRO.x, 0, CENTRO.y)
	cuerpo.add_child(forma)
	add_child(cuerpo)


## Textura del suelo: pasto con manchas, cerros más oscuros, cauces, caminos y lugares (paintSur en la web).
func _pintar_suelo(alturas: PackedFloat32Array, n: int) -> Image:
	var img := Image.create(PIX, PIX, true, Image.FORMAT_RGB8)
	imagen_mapa = Image.create(PIX, PIX, false, Image.FORMAT_RGB8)
	var ruido := FastNoiseLite.new()
	ruido.seed = 7
	ruido.frequency = 0.02
	ruido.fractal_octaves = 3
	var fino := FastNoiseLite.new()
	fino.seed = 11
	fino.frequency = 0.15
	var mpp := LADO / PIX
	var x0 := CENTRO.x - LADO * 0.5
	var z0 := CENTRO.y - LADO * 0.5
	# caminos: se marcan los píxeles cercanos recorriendo cada tramo (mucho más rápido que medir por píxel)
	var camino := PackedByteArray()
	camino.resize(PIX * PIX)
	var rad := int(ceil(2.3 / mpp))
	for p in CAMINOS:
		for i in range(1, p.size()):
			var a := Vector2(p[i - 1][0], p[i - 1][1])
			var b := Vector2(p[i][0], p[i][1])
			var pasos := int(a.distance_to(b) / (mpp * 0.7)) + 1
			for s in pasos + 1:
				var q := a.lerp(b, float(s) / pasos)
				var cx := int((q.x - x0) / mpp)
				var cy := int((q.y - z0) / mpp)
				for dy in range(-rad, rad + 1):
					for dx in range(-rad, rad + 1):
						var px2 := cx + dx
						var py2 := cy + dy
						if px2 >= 0 and py2 >= 0 and px2 < PIX and py2 < PIX and Vector2(dx, dy).length() * mpp < 2.3:
							camino[py2 * PIX + px2] = 1
	for py in PIX:
		for px in PIX:
			var x := x0 + (px + 0.5) * mpp
			var z := z0 + (py + 0.5) * mpp
			# altura interpolada de la grilla
			var gx := clampf((x - x0) / PASO, 0, n - 1.001)
			var gz := clampf((z - z0) / PASO, 0, n - 1.001)
			var i := int(gx)
			var j := int(gz)
			var fx := gx - i
			var fz := gz - j
			var h := lerpf(lerpf(alturas[j * n + i], alturas[j * n + i + 1], fx), lerpf(alturas[(j + 1) * n + i], alturas[(j + 1) * n + i + 1], fx), fz)
			var nn := ruido.get_noise_2d(x, z) * 0.5 + 0.5
			var mm := fino.get_noise_2d(x, z) * 0.5 + 0.5
			var c := Color8(int(70 + nn * 50 + mm * 12), int(128 + nn * 50 + mm * 14), int(56 + nn * 22))
			if h > 8:
				c = c.lerp(Color8(58, 92, 50), clampf((h - 8) / 20, 0, 1))
			var agua := false
			if z > RIO.z0 - 7 and z < RIO.z1 + 7:
				c = Color("#a89a78")
				agua = z > RIO.z0 and z < RIO.z1
			elif h < -0.4:
				c = Color8(140, 128, 104)
				agua = true
			var dlof := Vector2(x, z).distance_to(LOF)
			if dlof < 58:
				c = c.lerp(Color8(150, 128, 92), 0.55)
			if absf(x - PALIN.x) < PALIN.w / 2 and absf(z - PALIN.z) < PALIN.d / 2:
				var borde := absf(x - PALIN.x) > PALIN.w / 2 - 1.2 or absf(z - PALIN.z) > PALIN.d / 2 - 1.2
				c = Color("#d8e0b8") if borde else Color("#8fae5a")
			if absf(x - CORRAL.x) < 13 and absf(z - CORRAL.y) < 9:
				c = c.lerp(Color8(140, 112, 78), 0.7)
			if absf(x - FUERTE.x) < 20 and absf(z - FUERTE.y) < 20:
				c = c.lerp(Color8(150, 130, 100), 0.8)
			if not agua and h < 14 and camino[py * PIX + px] == 1:
				c = c.lerp(Color8(160, 132, 96), 0.85)
			img.set_pixel(px, py, c.darkened(0.12))
			imagen_mapa.set_pixel(px, py, Color(0.32, 0.55, 0.68) if agua else c)
	# flores sueltas
	var flores := [Color(0.94, 0.82, 0.35), Color(1, 1, 1), Color(0.86, 0.35, 0.47), Color(0.59, 0.47, 0.86)]
	for k in 2500:
		var px := _rng.randi_range(0, PIX - 1)
		var py := _rng.randi_range(0, PIX - 1)
		img.set_pixel(px, py, img.get_pixel(px, py).lerp(flores[k % 4], 0.55))
	img.generate_mipmaps()
	return img


func _agua() -> void:
	var mt := _mat(Color(0.30, 0.52, 0.62, 0.85), 0.15)
	mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mt.metallic = 0.2
	var rio := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(LADO, RIO.z1 - RIO.z0 + 4)
	rio.mesh = pm
	rio.material_override = mt
	rio.position = Vector3(0, -0.25, (RIO.z0 + RIO.z1) * 0.5)
	add_child(rio)
	var lag := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = LAGUNA.r + 1
	cm.bottom_radius = LAGUNA.r + 1
	cm.height = 0.05
	cm.radial_segments = 40
	lag.mesh = cm
	lag.material_override = mt
	lag.position = Vector3(LAGUNA.x, -0.25, LAGUNA.z)
	add_child(lag)


## Límites invisibles: el río (salvo el vado), la laguna y los bordes de la zona (blockedSur en la web).
func _muros() -> void:
	var b := BoxShape3D.new()
	b.size = Vector3(VADO.x0 + 400, 30, RIO.z1 - RIO.z0)
	_forma(b, Vector3((VADO.x0 - 400) * 0.5, 0, (RIO.z0 + RIO.z1) * 0.5))
	var b2 := BoxShape3D.new()
	b2.size = Vector3(400 - VADO.x1, 30, RIO.z1 - RIO.z0)
	_forma(b2, Vector3((VADO.x1 + 400) * 0.5, 0, (RIO.z0 + RIO.z1) * 0.5))
	var lag := CylinderShape3D.new()
	lag.radius = LAGUNA.r
	lag.height = 30
	_forma(lag, Vector3(LAGUNA.x, 0, LAGUNA.z))
	var ancho: float = LIMITE.x1 - LIMITE.x0
	var largo: float = LIMITE.z1 - LIMITE.z0
	var cz: float = (LIMITE.z0 + LIMITE.z1) * 0.5
	for lado in [[Vector3(LIMITE.x0 - 2, 50, cz), Vector3(4, 200, largo + 8)], [Vector3(LIMITE.x1 + 2, 50, cz), Vector3(4, 200, largo + 8)],
			[Vector3(0, 50, LIMITE.z0 - 2), Vector3(ancho + 8, 200, 4)], [Vector3(0, 50, LIMITE.z1 + 2), Vector3(ancho + 8, 200, 4)]]:
		var bb := BoxShape3D.new()
		bb.size = lado[1]
		_forma(bb, lado[0])


# ---------------------------------------------------------------- el lof

func _rukas() -> void:
	var rukas := []
	for k in 7:
		var a := k / 7.0 * TAU + 0.4
		var d := 30.0 + (k % 3) * 9
		rukas.append([LOF.x + cos(a) * d, LOF.y + sin(a) * d, 4.2 + _rng.randf() * 1.2])
	rukas.append([LOF.x - 8, LOF.y - 2, 5.8])   # ruka del lonko, al centro
	var domo := SphereMesh.new()
	domo.radius = 1.0
	domo.height = 1.0
	domo.is_hemisphere = true
	domo.radial_segments = 22
	domo.rings = 8
	for r in rukas:
		var x: float = r[0]
		var z: float = r[1]
		var rr: float = r[2]
		var g := _grupo(x, z, 0, -0.1)
		var mi := MeshInstance3D.new()
		mi.mesh = domo
		mi.material_override = M.paja
		mi.scale = Vector3(rr, rr * 0.95, rr * 1.35)
		g.add_child(mi)
		_cil(Vector3(0, rr * 0.8, 0), 0.0, rr * 0.35, rr * 0.35, M.paja, g, 10)
		# puerta al oriente, por donde sale el sol
		_caja(Vector3(rr - 0.05, 1.05, 0), Vector3(0.5, 2.1, 1.5), M.puerta, g)
		_caja(Vector3(rr + 0.05, 2.2, 0), Vector3(0.7, 0.25, 1.9), M.tronco, g)
		_circulo(x, z, rr * 1.0)
		_circulo(x, z + rr * 0.45, rr * 0.95)
		_circulo(x, z - rr * 0.45, rr * 0.95)
		if _rng.randf() < 0.7:
			_humo(g, rr * 1.15)
	# fogón del lof
	var fx := LOF.x + 22
	var fz := LOF.y - 12
	var fg := _grupo(fx, fz)
	for k in 6:
		var a := k / 6.0 * TAU
		_caja(Vector3(cos(a) * 0.7, 0.15, sin(a) * 0.7), Vector3(0.9, 0.18, 0.18), M.oscuro, fg, Vector3(0, -a, 0))
	var fuego := _mat(Color("#ffb040"))
	fuego.emission_enabled = true
	fuego.emission = Color("#ff7a1a")
	fuego.emission_energy_multiplier = 2.0
	var llama := _cil(Vector3(0, 0.1, 0), 0.0, 0.4, 0.9, fuego, fg, 6)
	llama.name = "llama"
	var luz := OmniLight3D.new()
	luz.light_color = Color(1.0, 0.6, 0.3)
	luz.omni_range = 8
	luz.light_energy = 1.0
	luz.position.y = 1.2
	fg.add_child(luz)


## Columna de humo sencilla sobre una ruka.
func _humo(g: Node3D, y: float) -> void:
	var p := CPUParticles3D.new()
	p.amount = 6
	p.lifetime = 4.0
	var sm := SphereMesh.new()
	sm.radius = 0.5
	sm.height = 1.0
	sm.radial_segments = 8
	sm.rings = 4
	p.mesh = sm
	var mt := StandardMaterial3D.new()
	mt.albedo_color = Color(0.85, 0.85, 0.85, 0.3)
	mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mt.vertex_color_use_as_albedo = true
	p.material_override = mt
	p.direction = Vector3(0.2, 1, 0)
	p.spread = 8
	p.gravity = Vector3(0.4, 0.3, 0)
	p.initial_velocity_min = 1.2
	p.initial_velocity_max = 1.8
	p.scale_amount_min = 0.6
	p.scale_amount_max = 1.0
	var curva := Curve.new()
	curva.add_point(Vector2(0, 0.6))
	curva.add_point(Vector2(1, 3.0))
	p.scale_amount_curve = curva
	var grad := Gradient.new()
	grad.set_color(0, Color(1, 1, 1, 0.35))
	grad.set_color(1, Color(1, 1, 1, 0.0))
	p.color_ramp = grad
	p.position.y = y
	g.add_child(p)


func _rewe() -> void:
	var g := _grupo(REWE.x, REWE.y)
	_cil(Vector3.ZERO, 0.38, 0.45, 3.4, M.tronco, g)
	for k in 5:
		_caja(Vector3(0, 0.5 + k * 0.6, 0.32), Vector3(0.7, 0.14, 0.42), M.oscuro, g)
	var cabeza := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 0.34
	sm.height = 0.68
	cabeza.mesh = sm
	cabeza.material_override = M.tronco
	cabeza.position.y = 3.55
	g.add_child(cabeza)
	var hoja := _mat(Color("#5f9a3e"), 0.8)
	for k in 6:
		var a := k / 6.0 * TAU
		var p := Vector3(cos(a) * 1.1, 0, sin(a) * 1.1)
		_cil(p + Vector3(0, 0.0, 0), 0.0, 0.5, 2.6, hoja, g, 6).position.y = 1.3 + 0.0
		_cil(p, 0.05, 0.05, 1.2, M.tronco, g, 5)
	_circulo(REWE.x, REWE.y, 1.6)


func _telar() -> void:
	var g := _grupo(TELAR.x, TELAR.y, PI / 2)
	for x in [-1.1, 1.1]:
		_cil(Vector3(x, 0, 0), 0.08, 0.1, 2.4, M.tronco, g, 6)
	for y in [0.35, 2.2]:
		_caja(Vector3(0, y, 0), Vector3(2.5, 0.12, 0.12), M.tronco, g)
	# tejido a medio hacer: franjas de colores mapuche
	var colores := [Color("#7a1a1a"), Color("#f2ead8"), Color("#1a1a2a"), Color("#7a1a1a"), Color("#c8402a"), Color("#f2ead8"), Color("#7a1a1a")]
	for k in colores.size():
		_caja(Vector3(0, 0.5 + k * 0.24, 0), Vector3(1.9, 0.24, 0.03), _mat(colores[k]), g)
	_circulo(TELAR.x, TELAR.y, 1.3)


func _palin() -> void:
	for sx in [-1, 1]:
		for sz in [-1, 1]:
			var x: float = PALIN.x + sx * PALIN.w / 2
			var z: float = PALIN.z + sz * 5
			_cil(Vector3(x, altura(x, z), z), 0.12, 0.14, 1.6, M.tronco, null, 6)


func _corral() -> void:
	var y := altura(CORRAL.x, CORRAL.y)
	var W := 26.0
	var D := 18.0
	var postes := []
	var x := -W / 2
	while x <= W / 2:
		postes.append(Vector2(x, -D / 2))
		postes.append(Vector2(x, D / 2))
		x += 2.6
	var z := -D / 2 + 2.6
	while z < D / 2:
		postes.append(Vector2(W / 2, z))
		if absf(z) > 2.5:
			postes.append(Vector2(-W / 2, z))
		z += 2.6
	var cm := CylinderMesh.new()
	cm.top_radius = 0.1
	cm.bottom_radius = 0.12
	cm.height = 1.5
	cm.radial_segments = 6
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = cm
	mm.instance_count = postes.size()
	for i in postes.size():
		mm.set_instance_transform(i, Transform3D(Basis(), Vector3(CORRAL.x + postes[i].x, y + 0.75, CORRAL.y + postes[i].y)))
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.material_override = M.tronco
	add_child(mmi)
	for zz in [-D / 2, D / 2]:
		for yy in [0.6, 1.2]:
			_caja(Vector3(CORRAL.x, y + yy, CORRAL.y + zz), Vector3(W, 0.1, 0.1), M.tronco)
	for yy in [0.6, 1.2]:
		_caja(Vector3(CORRAL.x + W / 2, y + yy, CORRAL.y), Vector3(0.1, 0.1, D), M.tronco)
		_caja(Vector3(CORRAL.x - W / 2, y + yy, CORRAL.y - D / 4 - 1.25), Vector3(0.1, 0.1, D / 2 - 2.5), M.tronco)
		_caja(Vector3(CORRAL.x - W / 2, y + yy, CORRAL.y + D / 4 + 1.25), Vector3(0.1, 0.1, D / 2 - 2.5), M.tronco)
	var cx := CORRAL.x
	var cz := CORRAL.y
	_rect(cx - W / 2, cz - D / 2 - 0.2, cx + W / 2, cz - D / 2 + 0.2, 2.5, y)
	_rect(cx - W / 2, cz + D / 2 - 0.2, cx + W / 2, cz + D / 2 + 0.2, 2.5, y)
	_rect(cx + W / 2 - 0.2, cz - D / 2, cx + W / 2 + 0.2, cz + D / 2, 2.5, y)
	_rect(cx - W / 2 - 0.2, cz - D / 2, cx - W / 2 + 0.2, cz - 2.5, 2.5, y)
	_rect(cx - W / 2 - 0.2, cz + 2.5, cx - W / 2 + 0.2, cz + D / 2, 2.5, y)
	for c in [[-5, -3, 0.4, "#6a3e22"], [4, 2, 2.6, "#e8e0d0"], [7, -4, 1.2, "#2a2220"], [-3, 4, -1.0, "#a0703a"]]:
		_caballo(CORRAL.x + c[0], CORRAL.y + c[1], c[2], Color(c[3]))


## Caballo sencillo hecho de cápsulas y cilindros (makeHorse en la web).
func _caballo(x: float, z: float, ry: float, col: Color) -> void:
	var g := _grupo(x, z, ry)
	var mt := _mat(col)
	var oscuro := _mat(Color("#2a1e18"))
	var cuerpo := MeshInstance3D.new()
	var cap := CapsuleMesh.new()
	cap.radius = 0.48
	cap.height = 2.26
	cuerpo.mesh = cap
	cuerpo.material_override = mt
	cuerpo.rotation.z = PI / 2
	cuerpo.position.y = 1.35
	g.add_child(cuerpo)
	for p in [Vector2(-0.65, -0.25), Vector2(-0.65, 0.25), Vector2(0.65, -0.25), Vector2(0.65, 0.25)]:
		_cil(Vector3(p.x, 0.0, p.y), 0.09, 0.07, 1.15, mt, g, 6)
		_cil(Vector3(p.x, 0.0, p.y), 0.09, 0.1, 0.14, oscuro, g, 6)
	var cabeza := Node3D.new()
	cabeza.position = Vector3(0.95, 1.6, 0)
	g.add_child(cabeza)
	var cuello := _cil(Vector3(0.28, 0, 0), 0.2, 0.3, 0.95, mt, cabeza)
	cuello.position = Vector3(0.28, 0.32, 0)
	cuello.rotation.z = -0.7
	_caja(Vector3(0.72, 0.62, 0), Vector3(0.75, 0.3, 0.3), mt, cabeza, Vector3(0, 0, -0.5))
	_caja(Vector3(0.18, 0.58, 0), Vector3(0.7, 0.12, 0.08), oscuro, cabeza, Vector3(0, 0, -0.7))
	var cola := _cil(Vector3.ZERO, 0.0, 0.12, 0.9, oscuro, g, 6)
	cola.position = Vector3(-1.12, 1.05, 0)
	cola.rotation.z = -0.45
	_circulo(x, z, 1.1)


# ---------------------------------------------------------------- fuerte español de la frontera

func _fuerte() -> void:
	var y := altura(FUERTE.x, FUERTE.y)
	var S2 := 36.0
	var n := int(round(S2 / 0.7))
	var troncos := []
	for i in n + 1:
		var t := -S2 / 2 + i * S2 / n
		troncos.append(Vector2(t, -S2 / 2))
		troncos.append(Vector2(-S2 / 2, t))
		troncos.append(Vector2(S2 / 2, t))
		if absf(t) > 3:
			troncos.append(Vector2(t, S2 / 2))
	var cm := CylinderMesh.new()
	cm.top_radius = 0.34
	cm.bottom_radius = 0.36
	cm.height = 5.0
	cm.radial_segments = 6
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = cm
	mm.instance_count = troncos.size()
	for i in troncos.size():
		var s := 0.85 + _rng.randf() * 0.3
		mm.set_instance_transform(i, Transform3D(Basis().scaled(Vector3(1, s, 1)), Vector3(FUERTE.x + troncos[i].x, y - 0.2 + 2.5 * s, FUERTE.y + troncos[i].y)))
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.material_override = M.tronco
	add_child(mmi)
	var fx := FUERTE.x
	var fz := FUERTE.y
	var h := S2 / 2
	_rect(fx - h - 0.5, fz - h - 0.5, fx + h + 0.5, fz - h + 0.5, 6, y)
	_rect(fx - h - 0.5, fz - h, fx - h + 0.5, fz + h, 6, y)
	_rect(fx + h - 0.5, fz - h, fx + h + 0.5, fz + h, 6, y)
	_rect(fx - h, fz + h - 0.5, fx - 3, fz + h + 0.5, 6, y)
	_rect(fx + 3, fz + h - 0.5, fx + h, fz + h + 0.5, 6, y)
	# torre de vigía con la bandera del rey
	var tw := Node3D.new()
	tw.position = Vector3(fx + h - 3, y, fz + h - 3)
	add_child(tw)
	for p in [Vector2(-2, -2), Vector2(2, -2), Vector2(-2, 2), Vector2(2, 2)]:
		_cil(Vector3(p.x, 0, p.y), 0.25, 0.25, 8, M.tronco, tw, 6)
	_caja(Vector3(0, 7.2, 0), Vector3(5.4, 0.4, 5.4), M.oscuro, tw)
	for p in [[Vector3(-2.6, 7.9, 0), Vector3(0.2, 1, 5.2)], [Vector3(2.6, 7.9, 0), Vector3(0.2, 1, 5.2)], [Vector3(0, 7.9, -2.6), Vector3(5.2, 1, 0.2)], [Vector3(0, 7.9, 2.6), Vector3(5.2, 1, 0.2)]]:
		_caja(p[0], p[1], M.tronco, tw)
	_techo(Vector3(0, 8.6, 0), Vector3(6, 2.2, 6), tw)
	_bandera(Vector3(fx + h - 3, y + 10.8, fz + h - 3))
	# cuartel
	var hut := Node3D.new()
	hut.position = Vector3(fx - 6, y, fz - 6)
	add_child(hut)
	_caja(Vector3(0, 2, 0), Vector3(14, 4, 9), M.blanco, hut)
	_techo(Vector3(0, 4, 0), Vector3(14.6, 2.4, 9.8), hut)
	_caja(Vector3(0, 1.3, 4.6), Vector3(2, 2.6, 0.3), M.oscuro, hut)
	_rect(fx - 13, fz - 10.5, fx + 1, fz - 1.5, 6, y)
	# cañón
	var can := _cil(Vector3.ZERO, 0.22, 0.3, 2.2, M.hierro)
	can.position = Vector3(fx + 8, y + 0.8, fz + h - 2.5)
	can.rotation.x = PI / 2 - 0.1
	for xx in [-0.6, 0.6]:
		var rueda := MeshInstance3D.new()
		var tm := TorusMesh.new()
		tm.inner_radius = 0.37
		tm.outer_radius = 0.53
		rueda.mesh = tm
		rueda.material_override = M.oscuro
		rueda.rotation.z = PI / 2
		rueda.position = Vector3(fx + 8 + xx, y + 0.45, fz + h - 2.5)
		add_child(rueda)


## Techo a dos aguas (prisma) con su base centrada en pos.
func _techo(pos: Vector3, tam: Vector3, padre: Node3D) -> void:
	var mi := MeshInstance3D.new()
	var pm := PrismMesh.new()
	pm.size = Vector3(tam.x, tam.y, tam.z)
	mi.mesh = pm
	mi.material_override = M.teja
	mi.position = pos + Vector3(0, tam.y * 0.5, 0)
	padre.add_child(mi)


## Bandera del rey (cruz de Borgoña: aspa roja sobre blanco), en su asta.
func _bandera(tope: Vector3) -> void:
	_cil(tope - Vector3(0, 3.2, 0), 0.05, 0.05, 3.3, M.oscuro)
	var g := Node3D.new()
	g.position = tope + Vector3(0.9, -0.5, 0)
	add_child(g)
	_caja(Vector3.ZERO, Vector3(1.8, 1.2, 0.04), M.blanco, g)
	var rojo := _mat(Color("#b3262f"))
	for a in [0.59, -0.59]:
		_caja(Vector3(0, 0, 0.03), Vector3(2.0, 0.16, 0.03), rojo, g, Vector3(0, 0, a))


## Carreta para viajar entre Santiago y el sur.
func _carreta(x: float, z: float, ry: float) -> void:
	var g := _grupo(x, z, ry)
	var madera := _mat(Color(0.55, 0.40, 0.26))
	_caja(Vector3(0, 1.1, 0), Vector3(2.4, 0.9, 3.6), madera, g)
	var techo := MeshInstance3D.new()
	var pm := PrismMesh.new()
	pm.size = Vector3(2.6, 1.4, 3.8)
	techo.mesh = pm
	techo.material_override = M.paja
	techo.position.y = 2.25
	g.add_child(techo)
	for s in [-1.35, 1.35]:
		var rueda := MeshInstance3D.new()
		var tm := TorusMesh.new()
		tm.inner_radius = 0.73
		tm.outer_radius = 0.97
		rueda.mesh = tm
		rueda.material_override = M.oscuro
		rueda.rotation.z = PI / 2
		rueda.position = Vector3(s, 0.9, 0)
		g.add_child(rueda)
	_caja(Vector3(0, 1, -3.2), Vector3(0.15, 0.15, 3), madera, g)
	_circulo(x, z, 2.6)


# ---------------------------------------------------------------- bosque del sur

func _libre(x: float, z: float) -> bool:
	if z > RIO.z0 - 10 and z < RIO.z1 + 10:
		return false
	if Vector2(x, z).distance_to(LOF) < 64:
		return false
	if absf(x - PALIN.x) < PALIN.w / 2 + 8 and absf(z - PALIN.z) < PALIN.d / 2 + 8:
		return false
	if Vector2(x, z).distance_to(CORRAL) < 24 or Vector2(x - LAGUNA.x, z - LAGUNA.z).length() < LAGUNA.r + 4:
		return false
	if Vector2(x, z).distance_to(FUERTE) < 30 or Vector2(x, z).distance_to(REWE) < 10:
		return false
	return _dist_camino(x, z) >= 5


func _arboles() -> void:
	var lista := []
	var tries := 0
	while lista.size() < 900 and tries < 8000:
		tries += 1
		var x: float = LIMITE.x0 + _rng.randf() * (LIMITE.x1 - LIMITE.x0)
		var z: float = LIMITE.z0 + _rng.randf() * (LIMITE.z1 - LIMITE.z0)
		var h := altura(x, z)
		var en_mira := Vector2(x - MIRA.x, z - MIRA.z).length() < MIRA.r
		var bosque := clampf((-x - 120) / 80, 0, 1) + clampf((absf(z - SZ + 40) - 250) / 40, 0, 1) + clampf((x - 230) / 40, 0, 1) + (0.6 if en_mira else 0.0) + 0.08
		if _rng.randf() > bosque or not _libre(x, z):
			continue
		var tipo := ""
		if h > 16 or en_mira:
			tipo = "araucaria" if _rng.randf() < 0.65 else "coigue"
		else:
			tipo = "coigue" if _rng.randf() < 0.6 else ("canelo" if _rng.randf() < 0.6 else "maqui")
		lista.append([x, z, tipo, 0.85 + _rng.randf() * 0.5])
	for i in 12:
		var a := _rng.randf() * TAU
		var d := 5 + _rng.randf() * 6
		lista.append([REWE.x + cos(a) * d, REWE.y + sin(a) * d, "canelo", 0.8 + _rng.randf() * 0.3])
	for i in 10:
		var a := _rng.randf() * TAU
		lista.append([LAGUNA.x + cos(a) * (LAGUNA.r + 7), LAGUNA.z + sin(a) * (LAGUNA.r + 7), "canelo" if _rng.randf() < 0.5 else "coigue", 1 + _rng.randf() * 0.3])
	for i in 8:
		var a := i / 8.0 * TAU
		lista.append([MIRA.x + cos(a) * 14, MIRA.z + sin(a) * 14, "araucaria", 1.1 + _rng.randf() * 0.3])
	var K := {"araucaria": [0.45, 13.0, Color("#3e6a34")], "coigue": [0.5, 7.0, Color("#2f5a2a")],
		"canelo": [0.3, 3.2, Color("#6f9e48")], "maqui": [0.2, 1.4, Color("#4a7a36")]}
	var tm := CylinderMesh.new()
	tm.top_radius = 0.6
	tm.bottom_radius = 1.0
	tm.height = 1.0
	tm.radial_segments = 6
	tm.rings = 1
	var copa := SphereMesh.new()
	copa.radius = 1.0
	copa.height = 2.0
	copa.radial_segments = 8
	copa.rings = 5
	var troncos := MultiMesh.new()
	troncos.transform_format = MultiMesh.TRANSFORM_3D
	troncos.mesh = tm
	troncos.instance_count = lista.size()
	var copas := MultiMesh.new()
	copas.transform_format = MultiMesh.TRANSFORM_3D
	copas.use_colors = true
	copas.mesh = copa
	copas.instance_count = lista.size() * 3
	var ci := 0
	for k in lista.size():
		var t: Array = lista[k]
		var q: Array = K[t[2]]
		var x: float = t[0]
		var z: float = t[1]
		var s: float = t[3]
		var y := altura(x, z) - 0.2
		var alto: float = q[1] * s
		var rt: float = q[0] * s
		troncos.set_instance_transform(k, Transform3D(Basis().rotated(Vector3.UP, _rng.randf() * 6).scaled(Vector3(rt, alto, rt)), Vector3(x, y + alto * 0.5, z)))
		var piezas := []
		match t[2]:
			"araucaria":
				piezas = [[Vector3(0, alto, 0), Vector3(4.6, 1.3, 4.6)], [Vector3(0, alto - 1.6 * s, 0), Vector3(3.4, 0.8, 3.4)]]
			"coigue":
				piezas = [[Vector3(0, 7.6 * s, 0), Vector3(4, 3.6, 4)], [Vector3(1.4 * s, 5.6 * s, -0.8 * s), Vector3(3, 2.6, 3)], [Vector3(-1.2 * s, 9.6 * s, 0.6 * s), Vector3(2.6, 2.2, 2.6)]]
			"canelo":
				piezas = [[Vector3(0, 4.4 * s, 0), Vector3(1.9, 3, 1.9)]]
			_:
				piezas = [[Vector3(0, 1.6 * s, 0), Vector3(1.6, 1.2, 1.6)]]
		for p in piezas:
			var col: Color = q[2]
			col = col.lightened((_rng.randf() - 0.5) * 0.12) if _rng.randf() < 0.5 else col.darkened(_rng.randf() * 0.08)
			copas.set_instance_transform(ci, Transform3D(Basis().rotated(Vector3.UP, _rng.randf() * 6).scaled(p[1] * s), Vector3(x, y, z) + p[0]))
			copas.set_instance_color(ci, col)
			ci += 1
		if t[2] != "maqui":
			_circulo(x, z, rt * 1.1, 4.0)
	copas.visible_instance_count = ci
	var mt := _mat(Color("#5e4634"))
	var mc := StandardMaterial3D.new()
	mc.vertex_color_use_as_albedo = true
	mc.roughness = 0.85
	for par in [[troncos, mt], [copas, mc]]:
		var mmi := MultiMeshInstance3D.new()
		mmi.multimesh = par[0]
		mmi.material_override = par[1]
		add_child(mmi)
