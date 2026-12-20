class_name Valpo
extends Node3D
## Valparaíso, el puerto del reino (b3_valpo.js en la versión web).
## La zona está al poniente del mapa (x < -1500): x = VX + lx.
## Al norte el mar (la bahía), una franja plana con el pueblo y el muelle,
## y al sur los cerros con casas de colores. Al oriente, El Almendral.

const VX := -3000.0
const MUELLE := {"x": VX + 10, "z0": -150.0, "w": 6.0}
const MATRIZ := Vector2(VX - 80, -8)
const CASTILLO := {"x": VX - 170, "z": 52.0, "r": 34.0, "h": 16.0}
const ADUANA := Vector2(VX + 45, -30)
const ALMENDRAL := Vector2(VX + 200, 20)
const CALETA := Vector2(VX - 235, -30)
const VPLAZA := Vector2(VX - 40, 5)
const CAMINOS := [
	[[VX + 300, 10], [VX + 150, 12], [VX + 40, 8], [VX - 120, 4], [VX - 240, -18]],
	[[VX - 40, 8], [VX - 60, 60], [VX - 20, 110], [VX - 70, 170]],
	[[VX + 60, 10], [VX + 90, 70], [VX + 50, 130], [VX + 110, 200]],
	[[VX - 120, 4], [VX - 150, 40]],
	[[VX - 130, 8], [VX - 190, 80], [VX - 150, 150]],
]
## Misión de la imprenta: 5 cajas de letras en la playa.
const CAJAS := [[VX - 20, -45], [VX + 95, -40], [VX - 150, -38], [VX + 150, -25], [VX - 245, -35]]
const PALETA := ["#ffd978", "#ffb59e", "#9fdcff", "#b6ebab", "#ffc2dc", "#ffc98a", "#d3c6ff", "#fff3d6", "#ff8f8f", "#8fe3d0"]
## Suelo: cuadrado de LADO metros centrado en CENTRO.
const CENTRO := Vector2(VX, 15)
const LADO := 680.0
const PASO := 4.0
const PIX := 384

var main
var solido: StaticBody3D
var imagen_mapa: Image
var _rng := RandomNumberGenerator.new()
var M := {}
var _casas: Array = []
var _barcos: Array = []
var _gaviotas: Array = []
var _t := 0.0


static func en_valpo(x: float) -> bool:
	return x < -1500.0


## Zona del mapa: "valpo", "sur" o "stgo" (zoneOf en la web).
static func zona(x: float, z: float) -> String:
	if en_valpo(x):
		return "valpo"
	if Sur.en_sur(z):
		return "sur"
	return "stgo"


static func orilla(lx: float) -> float:
	return -52.0 + 9.0 * sin(lx * 0.012) + ((lx + 200.0) * 0.08 if lx < -200.0 else 0.0)


static func altura(x: float, z: float) -> float:
	var lx := x - VX
	var mx: float = MUELLE.x - VX
	if lx > mx - MUELLE.w * 0.5 and lx < mx + MUELLE.w * 0.5 and z > MUELLE.z0 and z < orilla(lx) + 2:
		return 1.3
	var s := orilla(lx)
	if z < s - 3:
		return -3.0
	if z < s + 5:
		return lerpf(-0.4, 0.35, (z - s + 3) / 8.0)
	var h := 0.35 + (Sur._fbm(x * 0.03, z * 0.03) - 0.5) * 0.5
	var pie := 95.0 if lx > 120 else 42.0
	var t := clampf((z - pie) / 170.0, 0, 1)
	h += t * t * (3 - 2 * t) * (52 + 14 * Sur._fbm(x * 0.012 + 4, z * 0.012)) * (0.72 + 0.28 * cos(lx * 0.028))
	var dc := Vector2(x - CASTILLO.x, z - CASTILLO.z).length() / CASTILLO.r
	if dc < 1.6:
		var k := clampf(1.6 - dc, 0, 1)
		h = maxf(h, minf(CASTILLO.h, CASTILLO.h * k * 1.6))
	h += pow(clampf((absf(lx) - 285) / 50.0, 0, 1), 2) * 60
	return h


## Nombre del lugar (placeValpo en la web).
static func lugar(x: float, z: float) -> String:
	var lx := x - VX
	if absf(x - MUELLE.x) < MUELLE.w and z < orilla(lx) + 2:
		return "Muelle del puerto"
	if z < orilla(lx) + 5:
		return "Caleta de pescadores" if lx < -200 else "Playa del puerto"
	if Vector2(x - CASTILLO.x, z - CASTILLO.z).length() < CASTILLO.r + 6:
		return "Castillo San José"
	if Vector2(x, z).distance_to(MATRIZ) < 16:
		return "Iglesia La Matriz"
	if Vector2(x, z).distance_to(ADUANA) < 20:
		return "Bodegas del puerto"
	if lx > 130:
		return "El Almendral"
	if z > 60:
		return "Cerros de Valparaíso"
	return "Valparaíso"


# ---------------------------------------------------------------- construcción

func construir(m) -> void:
	main = m
	name = "Valparaiso"
	_rng.seed = 3000
	M.madera = _mat(Color("#8a6038"))
	M.oscuro = _mat(Color("#4a3424"))
	M.piedra = _mat(Color("#a89a86"))
	M.piedra2 = _mat(Color("#c8b89c"))
	M.blanco = _mat(Color("#f4eee2"))
	M.teja = _mat(Color(0.78, 0.36, 0.24))
	M.hierro = _mat(Color("#2a2a2e"), 0.5)
	M.oro = _mat(Color("#e8c060"), 0.4)
	M.paja = _mat(Color("#c9a45a"), 0.95)
	solido = StaticBody3D.new()
	add_child(solido)
	_suelo()
	_mar()
	_muros()
	_ubicar_casas()
	_construir_casas()
	_muelle()
	_bodegas()
	_matriz()
	_castillo()
	_caleta()
	_almendros()
	_barcos_bahia()
	_aves()
	_carreta(VX + 250, 6, -PI / 2, self)
	# la carreta de Santiago a Valparaíso, junto a La Cañada
	_carreta(-152, 233, PI / 2, main.santiago)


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


func _rect(x0: float, z0: float, x1: float, z1: float, alto := 8.0, y := INF) -> void:
	var b := BoxShape3D.new()
	b.size = Vector3(x1 - x0, alto, z1 - z0)
	var cx := (x0 + x1) * 0.5
	var cz := (z0 + z1) * 0.5
	_forma(b, Vector3(cx, (altura(cx, cz) if y == INF else y) + alto * 0.5 - 1.0, cz))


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


## Techo a dos aguas: la cumbrera va a lo largo de x.
func _techo(pos: Vector3, tam: Vector3, mt: Material, padre: Node3D) -> void:
	var mi := MeshInstance3D.new()
	var pm := PrismMesh.new()
	pm.size = Vector3(tam.z, tam.y, tam.x)
	mi.mesh = pm
	mi.material_override = mt
	mi.position = pos + Vector3(0, tam.y * 0.5, 0)
	mi.rotation.y = PI / 2
	padre.add_child(mi)


func _piramide(pos: Vector3, ancho: float, alto: float, mt: Material, padre: Node3D) -> void:
	var mi := MeshInstance3D.new()
	var c := CylinderMesh.new()
	c.top_radius = 0.0
	c.bottom_radius = ancho * 0.7071
	c.height = alto
	c.radial_segments = 4
	c.rings = 1
	mi.mesh = c
	mi.material_override = mt
	mi.position = pos + Vector3(0, alto * 0.5, 0)
	mi.rotation.y = PI / 4
	padre.add_child(mi)


func _grupo(x: float, z: float, rot_y := 0.0, y := INF) -> Node3D:
	var g := Node3D.new()
	g.position = Vector3(x, altura(x, z) if y == INF else y, z)
	g.rotation.y = rot_y
	add_child(g)
	return g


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


# ---------------------------------------------------------------- suelo, mar y límites

func _suelo() -> void:
	var n := int(LADO / PASO) + 1
	var alturas := PackedFloat32Array()
	alturas.resize(n * n)
	var x0 := CENTRO.x - LADO * 0.5
	var z0 := CENTRO.y - LADO * 0.5
	for j in n:
		for i in n:
			alturas[j * n + i] = altura(x0 + i * PASO, z0 + j * PASO)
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


func _pintar_suelo(alturas: PackedFloat32Array, n: int) -> Image:
	var img := Image.create(PIX, PIX, true, Image.FORMAT_RGB8)
	imagen_mapa = Image.create(PIX, PIX, false, Image.FORMAT_RGB8)
	var ruido := FastNoiseLite.new()
	ruido.seed = 5
	ruido.frequency = 0.02
	ruido.fractal_octaves = 3
	var fino := FastNoiseLite.new()
	fino.seed = 13
	fino.frequency = 0.15
	var mpp := LADO / PIX
	var x0 := CENTRO.x - LADO * 0.5
	var z0 := CENTRO.y - LADO * 0.5
	var camino := PackedByteArray()
	camino.resize(PIX * PIX)
	var rad := int(ceil(2.5 / mpp))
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
						if px2 >= 0 and py2 >= 0 and px2 < PIX and py2 < PIX and Vector2(dx, dy).length() * mpp < 2.5:
							camino[py2 * PIX + px2] = 1
	for py in PIX:
		for px in PIX:
			var x := x0 + (px + 0.5) * mpp
			var z := z0 + (py + 0.5) * mpp
			var lx := x - VX
			var gx := clampf((x - x0) / PASO, 0, n - 1.001)
			var gz := clampf((z - z0) / PASO, 0, n - 1.001)
			var i := int(gx)
			var j := int(gz)
			var fx := gx - i
			var fz := gz - j
			var h := lerpf(lerpf(alturas[j * n + i], alturas[j * n + i + 1], fx), lerpf(alturas[(j + 1) * n + i], alturas[(j + 1) * n + i + 1], fx), fz)
			var nn := ruido.get_noise_2d(x, z) * 0.5 + 0.5
			var mm := fino.get_noise_2d(x, z) * 0.5 + 0.5
			var c := Color8(int(96 + nn * 50 + mm * 12), int(150 + nn * 45 + mm * 14), int(60 + nn * 22))
			var sh := orilla(lx)
			var agua := z < sh - 1.5
			if z < sh + 5:
				c = Color8(int(196 + mm * 14), int(166 + mm * 12), int(112 + mm * 10))
			elif z < (95.0 if lx > 120 else 48.0) and lx < 130:
				c = Color8(int(150 + nn * 20), int(122 + nn * 18), int(86 + nn * 14))
			if h > 30:
				c = c.lerp(Color8(120, 150, 80), clampf((h - 30) / 25.0, 0, 1))
			if absf(x - VPLAZA.x) < 14 and absf(z - VPLAZA.y) < 12:
				c = Color8(176, 150, 116)
			if not agua and camino[py * PIX + px] == 1 and z > sh + 4:
				c = c.lerp(Color8(160, 122, 82), 0.9)
			img.set_pixel(px, py, c.darkened(0.12))
			imagen_mapa.set_pixel(px, py, Color(0.2, 0.5, 0.78) if agua else c)
	# el muelle en el mapa
	for py in PIX:
		var z := z0 + (py + 0.5) * mpp
		if z < MUELLE.z0 or z > orilla(MUELLE.x - VX):
			continue
		for px in PIX:
			var x := x0 + (px + 0.5) * mpp
			if absf(x - MUELLE.x) < MUELLE.w * 0.5:
				imagen_mapa.set_pixel(px, py, Color8(138, 96, 56))
	img.generate_mipmaps()
	return img


func _mar() -> void:
	var mt := _mat(Color(0.05, 0.33, 0.62, 0.9), 0.35)
	mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mt.metallic_specular = 0.2
	var mar := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(2400, 1300)
	mar.mesh = pm
	mar.material_override = mt
	mar.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mar.position = Vector3(VX, -0.3, -700)
	add_child(mar)


## Límites invisibles: el mar (salvo el muelle) y los bordes de la zona (blockedValpo en la web).
func _muros() -> void:
	var mx0: float = MUELLE.x - MUELLE.w * 0.5
	var mx1: float = MUELLE.x + MUELLE.w * 0.5
	var x := VX - 320.0
	while x < VX + 320.0:
		var x1 := minf(x + 6.0, VX + 320.0)
		if x < mx1 and x1 > mx0:
			# al lado del muelle el tramo se parte en dos
			if x < mx0:
				_tramo_mar(x, mx0)
			if x1 > mx1:
				_tramo_mar(mx1, x1)
		else:
			_tramo_mar(x, x1)
		x = x1
	# barandas del muelle y su punta
	var largo: float = orilla(MUELLE.x - VX) + 2 - MUELLE.z0
	for lado in [mx0 - 0.3, mx1 + 0.3]:
		var b := BoxShape3D.new()
		b.size = Vector3(0.6, 30, largo)
		_forma(b, Vector3(lado, 0, MUELLE.z0 + largo * 0.5))
	var punta := BoxShape3D.new()
	punta.size = Vector3(MUELLE.w + 1.2, 30, 0.6)
	_forma(punta, Vector3(MUELLE.x, 0, MUELLE.z0 - 0.3))
	# piso del muelle (más firme que el terreno)
	var piso := BoxShape3D.new()
	piso.size = Vector3(MUELLE.w, 0.6, largo)
	_forma(piso, Vector3(MUELLE.x, 1.0, MUELLE.z0 + largo * 0.5))
	# bordes de la zona
	var cz := 15.0
	for l in [[Vector3(VX - 322, 50, cz), Vector3(4, 200, 520)], [Vector3(VX + 322, 50, cz), Vector3(4, 200, 520)],
			[Vector3(VX, 50, -242), Vector3(652, 200, 4)], [Vector3(VX, 50, 272), Vector3(652, 200, 4)]]:
		var bb := BoxShape3D.new()
		bb.size = l[1]
		_forma(bb, l[0])


func _tramo_mar(xa: float, xb: float) -> void:
	var zs := minf(orilla(xa - VX), orilla(xb - VX)) - 1.5
	var b := BoxShape3D.new()
	b.size = Vector3(xb - xa, 30, zs + 240)
	_forma(b, Vector3((xa + xb) * 0.5, 0, (zs - 240) * 0.5))


# ---------------------------------------------------------------- casas de colores

func _libre_casa(x: float, z: float, r: float) -> bool:
	if Vector2(x - CASTILLO.x, z - CASTILLO.z).length() < CASTILLO.r + r + 4:
		return false
	if Vector2(x, z).distance_to(MATRIZ) < 18:
		return false
	if absf(x - VPLAZA.x) < 20 and absf(z - VPLAZA.y) < 18:
		return false
	if Vector2(x, z).distance_to(ADUANA) < 22:
		return false
	if x - VX > 130 and z < 100:
		return false
	if _dist_camino(x, z) < r + 4:
		return false
	for h in _casas:
		if Vector2(x - h.x, z - h.z).length() < r + h.r + 1.5:
			return false
	return true


func _ubicar_casas() -> void:
	# dos filas en el plan, mirando al mar
	for fila in [22.0, 34.0]:
		var lx := -210.0
		while lx < 120.0:
			var x := VX + lx
			var z: float = fila + (_rng.randf() - 0.5) * 2
			var w := 8 + _rng.randf() * 3
			if _libre_casa(x, z, w / 2):
				_casas.append({"x": x, "z": z, "w": w, "d": 7.0, "h": 4 + _rng.randf() * 2.5, "r": w / 2, "ry": 0.0, "c": PALETA[_rng.randi() % PALETA.size()]})
			lx += 11 + _rng.randf() * 3
	# casas en los cerros: muchas, pequeñas, de colores
	var k := 0
	var tries := 0
	var total := 150 if Partida.tactil() else 220
	while k < total and tries < total * 12:
		tries += 1
		var x := VX - 280 + _rng.randf() * 400
		var z := 55 + _rng.randf() * 190
		var y := altura(x, z)
		if y < 4 or y > 62:
			continue
		var w := 5 + _rng.randf() * 3
		if not _libre_casa(x, z, w / 2):
			continue
		_casas.append({"x": x, "z": z, "w": w, "d": 5 + _rng.randf() * 2, "h": 3.5 + _rng.randf() * 3.5, "r": w / 2, "ry": (_rng.randf() - 0.5) * 0.5, "c": PALETA[_rng.randi() % PALETA.size()]})
		k += 1


func _construir_casas() -> void:
	var L := _casas.size()
	var muros := _multi(BoxMesh.new(), L, true)
	var pm := PrismMesh.new()
	var techos := _multi(pm, L, false)
	var puertas := _multi(BoxMesh.new(), L, false)
	var ventanas := _multi(BoxMesh.new(), L, false)
	for i in L:
		var h: Dictionary = _casas[i]
		var x: float = h.x
		var z: float = h.z
		var w: float = h.w
		var d: float = h.d
		var ry: float = h.ry
		var y := altura(x, z) - 0.6
		# en pendiente la casa se apoya en la parte más baja (la base queda bajo tierra)
		var base := minf(minf(altura(x - w / 2, z - d / 2), altura(x + w / 2, z - d / 2)), altura(x, z + d / 2)) - 0.4
		var hh: float = h.h + (y - base)
		var rot := Basis(Vector3.UP, ry)
		muros.multimesh.set_instance_transform(i, Transform3D(rot * Basis.from_scale(Vector3(w, hh, d)), Vector3(x, base + hh * 0.5, z)))
		muros.multimesh.set_instance_color(i, Color(h.c))
		# PrismMesh: el triángulo está en XY, así que se gira para que la cumbrera vaya a lo largo de x
		techos.multimesh.set_instance_transform(i, Transform3D(rot * Basis(Vector3.UP, PI / 2) * Basis.from_scale(Vector3(d + 0.8, 1.8, w + 0.6)), Vector3(x, base + hh + 0.9, z)))
		# puerta y ventana hacia el norte (el mar)
		var f := Vector3(-sin(ry), 0, -cos(ry))
		var lado := Vector3(cos(ry), 0, -sin(ry))
		var frente := Vector3(x, 0, z) + f * (d / 2 + 0.03)
		puertas.multimesh.set_instance_transform(i, Transform3D(rot * Basis.from_scale(Vector3(1.1, 2.1, 0.08)), frente + Vector3(0, y + 1.65, 0)))
		ventanas.multimesh.set_instance_transform(i, Transform3D(rot * Basis.from_scale(Vector3(1.1, 1.1, 0.08)), frente + lado * w * 0.28 + Vector3(0, y + 2.15, 0)))
		_circulo(x, z, h.r * 1.05)
	var mc := StandardMaterial3D.new()
	mc.vertex_color_use_as_albedo = true
	mc.roughness = 0.85
	muros.material_override = mc
	techos.material_override = M.teja
	puertas.material_override = M.oscuro
	ventanas.material_override = _mat(Color("#3a5a8a"), 0.4)


func _multi(malla: Mesh, n: int, colores: bool) -> MultiMeshInstance3D:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = colores
	mm.mesh = malla
	mm.instance_count = n
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	add_child(mmi)
	return mmi


# ---------------------------------------------------------------- muelle, bodegas, iglesia y castillo

func _muelle() -> void:
	var largo: float = orilla(MUELLE.x - VX) + 2 - MUELLE.z0
	var cz: float = MUELLE.z0 + largo * 0.5
	_caja(Vector3(MUELLE.x, 1.15, cz), Vector3(MUELLE.w, 0.3, largo), M.madera)
	var z: float = MUELLE.z0 + 2
	while z < MUELLE.z0 + largo:
		for s in [-1, 1]:
			_cil(Vector3(MUELLE.x + s * (MUELLE.w / 2 - 0.3), -3.2, z), 0.2, 0.2, 4.5, M.oscuro, null, 6)
		z += 6
	z = MUELLE.z0 + 6
	while z < MUELLE.z0 + largo - 4:
		_caja(Vector3(MUELLE.x + 1.6, 1.65, z), Vector3(1, 0.7, 1), M.madera)
		z += 14


func _bodegas() -> void:
	var g := _grupo(ADUANA.x, ADUANA.y)
	_caja(Vector3(0, 3, 0), Vector3(30, 6, 12), M.piedra2, g)
	_techo(Vector3(0, 6, 0), Vector3(31, 3, 13), M.teja, g)
	for xx in [-10, 0, 10]:
		_caja(Vector3(xx, 1.8, -6.1), Vector3(3, 3.6, 0.3), M.oscuro, g)
	_rect(ADUANA.x - 15.5, ADUANA.y - 6.5, ADUANA.x + 15.5, ADUANA.y + 6.5)
	for i in 8:
		var bx := ADUANA.x - 13 + i * 2.2
		_cil(Vector3(bx, altura(ADUANA.x, ADUANA.y - 9), ADUANA.y - 9), 0.45, 0.45, 1.1, M.madera, null, 10)
	_rect(ADUANA.x - 14, ADUANA.y - 10, ADUANA.x + 4, ADUANA.y - 8)


func _matriz() -> void:
	var g := _grupo(MATRIZ.x, MATRIZ.y)
	_caja(Vector3(0, 3.5, 0), Vector3(10, 7, 18), M.blanco, g)
	_techo(Vector3(0, 7, 0), Vector3(18.6, 3.4, 10.6), M.teja, g)
	_caja(Vector3(0, 6.5, -10), Vector3(4.6, 13, 4.6), M.blanco, g)
	_piramide(Vector3(0, 13, -10), 4.8, 4, M.teja, g)
	_caja(Vector3(0, 2, -12.4), Vector3(2.4, 4, 0.3), M.oscuro, g)
	_caja(Vector3(0, 17.8, -10), Vector3(0.25, 1.6, 0.25), M.oro, g)
	_caja(Vector3(0, 18.1, -10), Vector3(1, 0.25, 0.25), M.oro, g)
	_rect(MATRIZ.x - 5.5, MATRIZ.y - 12.5, MATRIZ.x + 5.5, MATRIZ.y + 9.5, 14)


func _castillo() -> void:
	var cx: float = CASTILLO.x
	var cz: float = CASTILLO.z
	var y: float = CASTILLO.h - 0.3
	var S := 22.0
	var h := S / 2
	var g := _grupo(cx, cz, 0.0, y)
	_caja(Vector3(0, 1.5, -h), Vector3(S, 3, 1.2), M.piedra, g)
	_caja(Vector3(-h, 1.5, 0), Vector3(1.2, 3, S), M.piedra, g)
	_caja(Vector3(h, 1.5, 0), Vector3(1.2, 3, S), M.piedra, g)
	_caja(Vector3(-7, 1.5, h), Vector3(8, 3, 1.2), M.piedra, g)
	_caja(Vector3(7, 1.5, h), Vector3(8, 3, 1.2), M.piedra, g)
	for i in range(-4, 5):
		_caja(Vector3(i * 2.4, 3.4, -h), Vector3(1, 0.8, 1.3), M.piedra, g)
	for esq in [[-h, -h], [h, -h], [-h, h], [h, h]]:
		_cil(Vector3(esq[0], 0, esq[1]), 2, 2.2, 5, M.piedra, g, 10)
	_caja(Vector3(-3, 2, 3), Vector3(8, 4, 6), M.blanco, g)
	_techo(Vector3(-3, 4, 3), Vector3(8.6, 2, 6.6), M.teja, g)
	for xx in [-6, 0, 6]:
		var can := _cil(Vector3.ZERO, 0.22, 0.32, 2.4, M.hierro, g, 10)
		can.rotation.x = PI / 2
		can.position = Vector3(xx, 1.2, -h - 1)
		for s in [-0.6, 0.6]:
			var r := MeshInstance3D.new()
			var tm := TorusMesh.new()
			tm.inner_radius = 0.34
			tm.outer_radius = 0.5
			r.mesh = tm
			r.material_override = M.madera
			r.rotation.z = PI / 2
			r.position = Vector3(xx + s, 0.42, -h + 0.2)
			g.add_child(r)
	_bandera(g, Vector3(h - 1, 3, h - 1))
	var yy := y + 0.5
	_rect(cx - h - 0.6, cz - h - 0.6, cx + h + 0.6, cz - h + 0.6, 8, yy)
	_rect(cx - h - 0.6, cz - h, cx - h + 0.6, cz + h, 8, yy)
	_rect(cx + h - 0.6, cz - h, cx + h + 0.6, cz + h, 8, yy)
	_rect(cx - h, cz + h - 0.6, cx - 3, cz + h + 0.6, 8, yy)
	_rect(cx + 3, cz + h - 0.6, cx + h, cz + h + 0.6, 8, yy)
	_rect(cx - 7, cz - 0.2, cx + 1, cz + 6.2, 8, yy)


## Bandera realista (cruz de Borgoña) en lo alto del castillo.
func _bandera(g: Node3D, base: Vector3) -> void:
	_cil(base, 0.06, 0.06, 5, M.oscuro, g)
	var b := Node3D.new()
	b.position = base + Vector3(0.9, 4.4, 0)
	g.add_child(b)
	_caja(Vector3.ZERO, Vector3(1.8, 1.2, 0.04), M.blanco, b)
	var rojo := _mat(Color("#b3262f"))
	for a in [0.59, -0.59]:
		_caja(Vector3(0, 0, 0.03), Vector3(2.0, 0.16, 0.03), rojo, b, Vector3(0, 0, a))


func _caleta() -> void:
	var colores := ["#e85a4a", "#3b8ee0", "#f2c440", "#46b06a"]
	for i in 4:
		var x := CALETA.x + i * 9 - 12
		var z := orilla(x - VX) + 3
		var g := _grupo(x, z, 0.3 * i, altura(x, z) + 0.1)
		var casco := MeshInstance3D.new()
		var c := CylinderMesh.new()
		c.top_radius = 0.9
		c.bottom_radius = 0.5
		c.height = 4.4
		c.radial_segments = 8
		casco.mesh = c
		casco.scale = Vector3(1, 1, 0.55)
		casco.material_override = _mat(Color(colores[i]), 0.8)
		casco.rotation = Vector3(0, 0, PI / 2)
		casco.position.y = 0.5
		g.add_child(casco)
		_circulo(x, z, 2.0)


## El Almendral: almendros en flor.
func _almendros() -> void:
	var lista := []
	var total := 60 if Partida.tactil() else 110
	var i := 0
	while i < total * 4 and lista.size() < total:
		i += 1
		var x := VX + 140 + _rng.randf() * 150
		var z := -10 + _rng.randf() * 100
		if z < orilla(x - VX) + 10 or absf(z - 12) < 6:
			continue
		lista.append([x, z, 0.8 + _rng.randf() * 0.5])
	var tm := CylinderMesh.new()
	tm.top_radius = 0.18
	tm.bottom_radius = 0.28
	tm.height = 1.0
	tm.radial_segments = 6
	tm.rings = 1
	var copa := SphereMesh.new()
	copa.radius = 1.0
	copa.height = 2.0
	copa.radial_segments = 8
	copa.rings = 5
	var troncos := _multi(tm, lista.size(), false)
	var copas := _multi(copa, lista.size(), true)
	for k in lista.size():
		var x: float = lista[k][0]
		var z: float = lista[k][1]
		var s: float = lista[k][2]
		var y := altura(x, z) - 0.1
		troncos.multimesh.set_instance_transform(k, Transform3D(Basis(Vector3.UP, _rng.randf() * 6) * Basis.from_scale(Vector3(s, 2.2 * s, s)), Vector3(x, y + 1.1 * s, z)))
		copas.multimesh.set_instance_transform(k, Transform3D(Basis.from_scale(Vector3(2.2 * s, 1.7 * s, 2.2 * s)), Vector3(x, y + 2.6 * s, z)))
		copas.multimesh.set_instance_color(k, Color("#ffd6e6") if _rng.randf() < 0.6 else Color("#fff4f8"))
		_circulo(x, z, 0.4, 4.0)
	troncos.material_override = _mat(Color("#6a4a34"))
	var mc := StandardMaterial3D.new()
	mc.vertex_color_use_as_albedo = true
	mc.roughness = 0.8
	copas.material_override = mc


## Barcos fondeados en la bahía, con la bandera de cada bando.
func _barcos_bahia() -> void:
	var vela := _mat(Color("#fff8ea"))
	vela.cull_mode = BaseMaterial3D.CULL_DISABLED
	var cascos := ["#6a3a22", "#2a3a5a", "#7a2a2a", "#4a4a2a"]
	var lista := [[VX - 90, -175, 0.4, 1.0], [VX + 70, -205, -0.3, 1.25], [VX + 180, -160, 0.9, 0.85], [VX - 200, -140, -0.6, 0.7]]
	for k in lista.size():
		var b: Array = lista[k]
		var g := Node3D.new()
		g.position = Vector3(b[0], -0.2, b[1])
		g.rotation.y = b[2]
		g.scale = Vector3.ONE * float(b[3])
		add_child(g)
		var hm := _mat(Color(cascos[k]), 0.8)
		_caja(Vector3(0, 0.6, 0), Vector3(4.4, 2.4, 16), hm, g)
		var proa := MeshInstance3D.new()
		var cm := CylinderMesh.new()
		cm.top_radius = 0.0
		cm.bottom_radius = 2.2
		cm.height = 4.0
		cm.radial_segments = 4
		proa.mesh = cm
		proa.material_override = hm
		proa.rotation = Vector3(-PI / 2, 0, PI / 4)
		proa.scale = Vector3(1, 1, 0.55)
		proa.position = Vector3(0, 0.6, -9.8)
		g.add_child(proa)
		_caja(Vector3(0, 1.8, 0), Vector3(4.6, 0.4, 16.2), M.oro, g)
		_caja(Vector3(0, 2.5, 6.4), Vector3(4, 1.4, 3.6), hm, g)
		for mastil in [[-4.0, 13.0], [1.5, 15.0], [6.0, 10.0]]:
			var mz: float = mastil[0]
			var mh: float = mastil[1]
			_cil(Vector3(0, 1.6, mz), 0.16, 0.2, mh, M.madera, g, 6)
			for v in [[0.45, 1.0], [0.75, 0.75]]:
				var sl := MeshInstance3D.new()
				var qm := QuadMesh.new()
				qm.size = Vector2(6 * v[1], mh * 0.26)
				sl.mesh = qm
				sl.material_override = vela
				sl.position = Vector3(0, 1.6 + mh * v[0], mz + 0.25)
				g.add_child(sl)
		# bandera: patriota (azul, blanco y amarillo, la de 1812) o realista
		var fl := Node3D.new()
		fl.position = Vector3(0.9, 16.4, 1.5)
		g.add_child(fl)
		if k % 2 == 1:
			_caja(Vector3(0, 0.4, 0), Vector3(1.8, 0.4, 0.04), _mat(Color("#2a4a9a")), fl)
			_caja(Vector3(0, 0, 0), Vector3(1.8, 0.4, 0.04), M.blanco, fl)
			_caja(Vector3(0, -0.4, 0), Vector3(1.8, 0.4, 0.04), _mat(Color("#f2c440")), fl)
		else:
			_caja(Vector3.ZERO, Vector3(1.8, 1.2, 0.04), M.blanco, fl)
			for a in [0.59, -0.59]:
				_caja(Vector3(0, 0, 0.03), Vector3(2.0, 0.16, 0.03), _mat(Color("#b3262f")), fl, Vector3(0, 0, a))
		_barcos.append({"g": g, "ph": k * 1.3})


func _aves() -> void:
	var mt := StandardMaterial3D.new()
	mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mt.albedo_color = Color.WHITE
	mt.cull_mode = BaseMaterial3D.CULL_DISABLED
	for i in 8:
		var g := Node3D.new()
		add_child(g)
		var alas := []
		for s in [-1, 1]:
			var w := MeshInstance3D.new()
			var qm := QuadMesh.new()
			qm.size = Vector2(0.9, 0.25)
			w.mesh = qm
			w.material_override = mt
			w.position.x = s * 0.42
			w.rotation.x = -PI / 2
			w.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			g.add_child(w)
			alas.append(w)
		_gaviotas.append({"g": g, "alas": alas, "cx": VX - 150 + _rng.randf() * 300, "cz": -120 + _rng.randf() * 100,
			"r": 12 + _rng.randf() * 25, "y": 10 + _rng.randf() * 10, "sp": 0.25 + _rng.randf() * 0.25, "ph": _rng.randf() * 6})


## Carreta para viajar entre Santiago y Valparaíso.
func _carreta(x: float, z: float, ry: float, padre: Node3D) -> void:
	var g := Node3D.new()
	g.position = Vector3(x, main.altura(x, z), z)
	g.rotation.y = ry
	padre.add_child(g)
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
	var c := CylinderShape3D.new()
	c.radius = 2.6
	c.height = 6.0
	_forma(c, Vector3(x, main.altura(x, z) + 2.5, z))


func _process(dt: float) -> void:
	if not visible:
		return
	_t += dt
	for b in _barcos:
		var g: Node3D = b.g
		g.position.y = -0.2 + sin(_t * 0.8 + b.ph) * 0.25
		g.rotation.z = sin(_t * 0.6 + b.ph) * 0.03
	for a in _gaviotas:
		var g: Node3D = a.g
		var an: float = _t * a.sp + a.ph
		g.position = Vector3(a.cx + cos(an) * a.r, a.y + sin(_t * 1.3 + a.ph) * 0.6, a.cz + sin(an) * a.r)
		g.rotation.y = -an
		var aleteo := sin(_t * 6 + a.ph) * 0.4
		a.alas[0].rotation.z = -0.25 + aleteo
		a.alas[1].rotation.z = 0.25 - aleteo
