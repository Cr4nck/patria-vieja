class_name Santiago
extends Node3D
## Santiago de 1810, armado igual que en la versión web (b_build.js):
## suelo pintado, damero de cuadras de 46 m con casas coloniales, Plaza de Armas con
## pila y puestos del mercado, Catedral en obras, Real Audiencia y Cabildo, Consulado,
## La Moneda, iglesias, Puente de Cal y Canto, cerro Santa Lucía, árboles, pasto y cordillera.
## Para que ande fluido en celular, casi todo se junta en pocas mallas (una por material).

const P := 60.0
const HB := 23.0
const BI := [-3, -2, -1, 0, 1, 2]
const BJ := [-3, -2, -1, 0, 1, 2, 3]
const NS := {-210: "Calle Teatinos", -150: "Calle Morandé", -90: "Calle Bandera", -30: "Calle Ahumada", 30: "Calle del Estado", 90: "Calle San Antonio", 150: "Camino del Santa Lucía"}
const EW := {-150: "Calle de las Rosas", -90: "Calle Santo Domingo", -30: "Calle Catedral", 30: "Calle Compañía", 90: "Calle Huérfanos", 150: "Calle Agustinas"}
const RIO := {"z0": -266.0, "z1": -222.0}
const PUENTE := {"x0": -35.0, "x1": -25.0}
const CANADA := {"z0": 205.0, "z1": 245.0}
const CERRO := {"x": 228.0, "z": 92.0, "r": 64.0, "h": 44.0}
const ESPECIAL := {"0,0": "plaza", "-1,0": "catedral", "0,-1": "cabildo", "-2,1": "consulado", "-3,3": "moneda", "1,-2": "santodomingo", "1,1": "merced", "1,2": "sanagustin"}
const GW := 1200.0
const PASO := 6.0
const PAL := ["#fff3d6", "#ffd978", "#ffb59e", "#9fdcff", "#b6ebab", "#ffc2dc", "#ffc98a", "#d3c6ff"]   # colores alegres (juego para niños)

var main
var imagen_mapa: Image          # para el minimapa y el mapa grande (de -340,-360 a 360,340, 2 m por píxel)
var solido: StaticBody3D
var _s := 1234567               # mismo generador que la web
var _lotes := {}                # material -> arreglos de la malla juntada
var M := {}
var _casas: Array = []
var _rects: Array = []           # [x0, z0, x1, z1] para el mapa
var _caja_arr: Array
var _prisma_arr: Array
var _zonas: Image


func rnd() -> float:
	_s = (_s * 16807) % 2147483647
	return float(_s) / 2147483647.0


# ---------------------------------------------------------------- alturas y nombres (igual que la web)

static func cerro_h(x: float, z: float) -> float:
	var d := Vector2(x - CERRO.x, z - CERRO.z).length() / CERRO.r
	if d >= 1.0:
		return 0.0
	var t := 1.0 - d
	return CERRO.h * (t * t * (3 - 2 * t)) * (0.86 + 0.28 * Sur._vnoise(x * 0.08, z * 0.08))


static func base_h(x: float, z: float) -> float:
	if x > -240 and x < 190 and z > -218 and z < 252:
		return 0.0
	if z < RIO.z1 + 4 and z > RIO.z0 - 4:
		return -2.2
	var h := (Sur._fbm(x * 0.006 + 7, z * 0.006) - 0.45) * 16.0
	var dc := maxf(0.0, maxf(maxf(-240 - x, x - 190), maxf(-218 - z, z - 252)))
	h *= clampf(dc / 60.0, 0.0, 1.0)
	if z < RIO.z0 - 4:
		h = maxf(h, 0.0)
		var sc := Vector2(x - 140, z + 520).length()
		h += maxf(0.0, 170.0 * (1.0 - sc / 260.0))
	return maxf(h, -0.5)


static func puente_h(x: float, z: float) -> float:
	if x < PUENTE.x0 or x > PUENTE.x1 or z < RIO.z0 - 8 or z > RIO.z1 + 8:
		return -9.0
	var m := (RIO.z0 + RIO.z1) * 0.5
	var half := (RIO.z1 - RIO.z0) * 0.5 + 8
	return 3.2 * (1.0 - pow(absf(z - m) / half, 2))


static func altura(x: float, z: float) -> float:
	return maxf(maxf(base_h(x, z), cerro_h(x, z)), puente_h(x, z))


static func lugar(x: float, z: float) -> String:
	if absf(x) < HB and absf(z) < HB:
		return "Plaza de Armas"
	if z < RIO.z0 - 2:
		return "La Chimba"
	if z < -216:
		return "Puente de Cal y Canto" if (x > PUENTE.x0 - 6 and x < PUENTE.x1 + 6) else "Río Mapocho"
	if Vector2(x - CERRO.x, z - CERRO.z).length() < CERRO.r:
		return "Cerro Santa Lucía (Huelén)"
	if z > CANADA.z0 - 6 and z < CANADA.z1 + 4:
		return "La Cañada"
	if z > CANADA.z1:
		return "Afueras, junto a San Francisco"
	if x < -240 or x > 190:
		return "Chacras de las afueras"
	var sx := int(roundf((x - 30) / P) * P + 30)
	var sz := int(roundf((z - 30) / P) * P + 30)
	var nx: String = NS.get(sx, "")
	var nz: String = EW.get(sz, "")
	var en_x := absf(x - sx) < 8
	var en_z := absf(z - sz) < 8
	if en_x and en_z and nx != "" and nz != "":
		return nx.replace("Calle ", "") + " esquina " + nz.replace("Calle ", "")
	if en_x and nx != "":
		return nx
	if en_z and nz != "":
		return nz
	return "Santiago"


# ---------------------------------------------------------------- armado

func construir(m) -> void:
	main = m
	name = "Santiago"
	solido = StaticBody3D.new()
	add_child(solido)
	_caja_arr = _hacer_caja()
	_prisma_arr = _hacer_prisma()
	_materiales()
	_suelo()
	_cerro()
	_agua()
	_casas_coloniales()
	_arboles()
	_pasto()
	_edificios()
	_plaza()
	_limites()
	_juntar()
	_mapa()


func _mat(c: Color, rug := 0.85) -> StandardMaterial3D:
	var mt := StandardMaterial3D.new()
	mt.albedo_color = c
	mt.roughness = rug
	return mt


func _materiales() -> void:
	M.stone = _mat(Color.WHITE, 0.9)
	M.stone.albedo_texture = ImageTexture.create_from_image(_tex_piedra())
	M.stoneP = _mat(Color("#d8ccb3"))
	M.white = _mat(Color("#f3eee2"))
	M.wood = _mat(Color("#6b4a30"))
	M.dark = _mat(Color("#2e2a30"), 0.8)
	M.roof = _mat(Color.WHITE, 0.8)
	M.roof.albedo_texture = ImageTexture.create_from_image(_tex_teja())
	M.gold = _mat(Color("#d8b04a"), 0.35)
	M.gold.metallic = 0.7
	M.iron = _mat(Color("#2a2a2a"), 0.5)
	M.iron.metallic = 0.6
	M.lamp = _mat(Color("#ffe2a0"))
	M.lamp.emission_enabled = true
	M.lamp.emission = Color("#ffb040")
	M.lamp.emission_energy_multiplier = 1.5
	for mt in [M.stone, M.roof]:
		mt.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS


func _mat_color(hex: String, doble := false) -> String:
	var k := "c" + hex + ("d" if doble else "")
	if not M.has(k):
		M[k] = _mat(Color(hex), 0.9)
		if doble:
			M[k].cull_mode = BaseMaterial3D.CULL_DISABLED
	return k


# ---------------------------------------------------------------- mallas juntadas

## Agrega una pieza (arreglos de malla) al lote de un material, con su transformación.
func _agregar(clave: String, arr: Array, xf: Transform3D) -> void:
	if not _lotes.has(clave):
		_lotes[clave] = {"v": PackedVector3Array(), "n": PackedVector3Array(), "uv": PackedVector2Array(), "i": PackedInt32Array()}
	var L: Dictionary = _lotes[clave]
	var base: int = L.v.size()
	var nb := xf.basis.inverse().transposed()
	var vs: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
	var ns: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
	var uvs = arr[Mesh.ARRAY_TEX_UV]
	for k in vs.size():
		L.v.append(xf * vs[k])
		L.n.append((nb * ns[k]).normalized())
		L.uv.append(uvs[k] if uvs != null else Vector2.ZERO)
	var idx = arr[Mesh.ARRAY_INDEX]
	if idx == null:
		for k in vs.size():
			L.i.append(base + k)
	else:
		for k in idx:
			L.i.append(base + k)


func _juntar() -> void:
	for clave in _lotes:
		var L: Dictionary = _lotes[clave]
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = L.v
		arr[Mesh.ARRAY_NORMAL] = L.n
		arr[Mesh.ARRAY_TEX_UV] = L.uv
		arr[Mesh.ARRAY_INDEX] = L.i
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var mi := MeshInstance3D.new()
		mi.mesh = am
		mi.material_override = M[clave]
		add_child(mi)
	_lotes.clear()


## Cara de 4 vértices con su normal hacia afuera (orienta sola los triángulos para Godot).
func _cara(v: PackedVector3Array, n: PackedVector3Array, uv: PackedVector2Array, idx: PackedInt32Array, pts: Array, uvs: Array, normal: Vector3) -> void:
	var b := v.size()
	for k in pts.size():
		v.append(pts[k])
		n.append(normal)
		uv.append(uvs[k])
	var tris := [[0, 1, 2]] if pts.size() == 3 else [[0, 1, 2], [0, 2, 3]]
	for t in tris:
		var a: Vector3 = pts[t[0]]
		var c1: Vector3 = pts[t[1]]
		var c2: Vector3 = pts[t[2]]
		if (c1 - a).cross(c2 - a).dot(normal) < 0:
			idx.append_array([b + t[0], b + t[1], b + t[2]])
		else:
			idx.append_array([b + t[0], b + t[2], b + t[1]])


func _arr(v, n, uv, idx) -> Array:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = v
	a[Mesh.ARRAY_NORMAL] = n
	a[Mesh.ARRAY_TEX_UV] = uv
	a[Mesh.ARRAY_INDEX] = idx
	return a


## Caja unitaria centrada, con la textura completa en cada cara (como BoxGeometry de three.js).
func _hacer_caja() -> Array:
	var v := PackedVector3Array()
	var n := PackedVector3Array()
	var uv := PackedVector2Array()
	var idx := PackedInt32Array()
	var u4 := [Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]
	for eje in [Vector3.RIGHT, Vector3.LEFT, Vector3.BACK, Vector3.FORWARD]:
		var lado: Vector3 = Vector3.UP.cross(eje)   # hacia la derecha mirando la cara
		var c: Vector3 = eje * 0.5
		_cara(v, n, uv, idx, [c - lado * 0.5 + Vector3.UP * 0.5, c + lado * 0.5 + Vector3.UP * 0.5, c + lado * 0.5 - Vector3.UP * 0.5, c - lado * 0.5 - Vector3.UP * 0.5], u4, eje)
	for s in [1.0, -1.0]:
		var y: float = 0.5 * s
		_cara(v, n, uv, idx, [Vector3(-0.5, y, -0.5), Vector3(0.5, y, -0.5), Vector3(0.5, y, 0.5), Vector3(-0.5, y, 0.5)], u4, Vector3(0, s, 0))
	return _arr(v, n, uv, idx)


## Techo a dos aguas unitario (PRISM de la web): base en y=0, cumbrera en y=1 a lo largo de x.
func _hacer_prisma() -> Array:
	var v := PackedVector3Array()
	var n := PackedVector3Array()
	var uv := PackedVector2Array()
	var idx := PackedInt32Array()
	var u4 := [Vector2(0, 1), Vector2(1, 1), Vector2(1, 0), Vector2(0, 0)]
	_cara(v, n, uv, idx, [Vector3(-0.5, 0, -0.5), Vector3(0.5, 0, -0.5), Vector3(0.5, 1, 0), Vector3(-0.5, 1, 0)], u4, Vector3(0, 0.5, -1).normalized())
	_cara(v, n, uv, idx, [Vector3(0.5, 0, 0.5), Vector3(-0.5, 0, 0.5), Vector3(-0.5, 1, 0), Vector3(0.5, 1, 0)], u4, Vector3(0, 0.5, 1).normalized())
	var u3 := [Vector2(0, 1), Vector2(1, 1), Vector2(0.5, 0)]
	_cara(v, n, uv, idx, [Vector3(-0.5, 0, 0.5), Vector3(-0.5, 0, -0.5), Vector3(-0.5, 1, 0)], u3, Vector3.LEFT)
	_cara(v, n, uv, idx, [Vector3(0.5, 0, -0.5), Vector3(0.5, 0, 0.5), Vector3(0.5, 1, 0)], u3, Vector3.RIGHT)
	return _arr(v, n, uv, idx)


var _cache_prim := {}
func _cil_arr(r1: float, r2: float, lados: int) -> Array:
	var k := "%s_%s_%d" % [r1, r2, lados]
	if not _cache_prim.has(k):
		var cm := CylinderMesh.new()
		cm.top_radius = r1
		cm.bottom_radius = r2
		cm.height = 1.0
		cm.radial_segments = lados
		cm.rings = 0
		_cache_prim[k] = cm.get_mesh_arrays()
	return _cache_prim[k]


func _esfera_arr() -> Array:
	if not _cache_prim.has("esf"):
		var sm := SphereMesh.new()
		sm.radius = 1.0
		sm.height = 2.0
		sm.radial_segments = 6
		sm.rings = 4
		_cache_prim["esf"] = sm.get_mesh_arrays()
	return _cache_prim["esf"]


func _xf(g: Transform3D, pos: Vector3, tam: Vector3, ry := 0.0) -> Transform3D:
	return g * Transform3D(Basis.from_euler(Vector3(0, ry, 0)) * Basis.from_scale(tam), pos)


func _grupo(x: float, z: float, ry := 0.0) -> Transform3D:
	return Transform3D(Basis.from_euler(Vector3(0, ry, 0)), Vector3(x, 0, z))


## box(w,h,d,mat,x,y,z) de la web: y es la base.
func box(w: float, h: float, d: float, mat: String, x: float, y: float, z: float, g := Transform3D.IDENTITY, ry := 0.0) -> void:
	_agregar(mat, _caja_arr, _xf(g, Vector3(x, y + h / 2, z), Vector3(w, h, d), ry))


func cyl(r1: float, r2: float, h: float, mat: String, x: float, y: float, z: float, g := Transform3D.IDENTITY, lados := 12) -> void:
	_agregar(mat, _cil_arr(r1, r2, lados), _xf(g, Vector3(x, y + h / 2, z), Vector3(1, h, 1)))


func gable(w: float, h: float, d: float, mat: String, x: float, y: float, z: float, g := Transform3D.IDENTITY, ry := 0.0) -> void:
	_agregar(mat, _prisma_arr, _xf(g, Vector3(x, y, z), Vector3(w, h, d), ry))


func pyramid(w: float, h: float, mat: String, x: float, y: float, z: float, g := Transform3D.IDENTITY) -> void:
	_agregar(mat, _cil_arr(0.0, w * 0.72, 4), _xf(g, Vector3(x, y + h / 2, z), Vector3(1, h, 1), PI / 4))


func _rect_solido(x0: float, z0: float, x1: float, z1: float, alto := 12.0) -> void:
	var cs := CollisionShape3D.new()
	var b := BoxShape3D.new()
	b.size = Vector3(x1 - x0, alto, z1 - z0)
	cs.shape = b
	cs.position = Vector3((x0 + x1) * 0.5, alto * 0.5 - 1.0, (z0 + z1) * 0.5)
	solido.add_child(cs)


func _circ_solido(x: float, z: float, r: float, alto := 6.0) -> void:
	var cs := CollisionShape3D.new()
	var c := CylinderShape3D.new()
	c.radius = r
	c.height = alto
	cs.shape = c
	cs.position = Vector3(x, altura(x, z) + alto * 0.5 - 0.5, z)
	solido.add_child(cs)


# ---------------------------------------------------------------- texturas pintadas

func _tex_muro(img: Image, oy: int) -> void:
	var w := 512
	var h := 256
	img.fill_rect(Rect2i(0, oy, w, h), Color("#f4efe4"))
	for i in 160:
		var c := Color(0.5 + rnd() * 0.15, 0.42 + rnd() * 0.1, 0.32, 1)
		var p := Vector2i(int(rnd() * w), oy + int(rnd() * h))
		var r := 2 + int(rnd() * 10)
		var a := Rect2i(p - Vector2i(r, r), Vector2i(r * 2, r * 2)).intersection(Rect2i(0, oy, w, h))
		if a.size.x <= 0 or a.size.y <= 0:
			continue
		var base := img.get_pixelv(a.position)
		img.fill_rect(a, base.lerp(c, 0.05 + rnd() * 0.04))
	for y in range(int(h * 0.7), h):
		var t := float(y - h * 0.7) / (h * 0.3) * 0.35
		for x in w:
			img.set_pixel(x, oy + y, img.get_pixel(x, oy + y).lerp(Color(120 / 255.0, 90 / 255.0, 60 / 255.0), t))
	img.fill_rect(Rect2i(0, oy + h - 22, w, 22), Color("#8a6e58"))
	var puerta := func(x: int):
		img.fill_rect(Rect2i(x - 38, oy + h - 190, 76, 190), Color("#d9cdb4"))
		img.fill_rect(Rect2i(x - 30, oy + h - 182, 60, 182), Color("#5a3a22"))
		for i in 4:
			img.fill_rect(Rect2i(x - 30, oy + h - 182 + i * 46, 60, 4), Color("#4a2e1a"))
		img.fill_rect(Rect2i(x - 2, oy + h - 182, 4, 182), Color("#4a2e1a"))
		img.fill_rect(Rect2i(x + 9, oy + h - 93, 6, 6), Color("#c9a24a"))
	var ventana := func(x: int):
		img.fill_rect(Rect2i(x - 34, oy + 62, 68, 96), Color("#d9cdb4"))
		img.fill_rect(Rect2i(x - 27, oy + 69, 54, 82), Color("#2b2a33"))
		img.fill_rect(Rect2i(x - 27, oy + 69, 8, 82), Color("#6a4a30"))
		img.fill_rect(Rect2i(x + 19, oy + 69, 8, 82), Color("#6a4a30"))
		for i in range(1, 5):
			img.fill_rect(Rect2i(x - 28 + i * 11, oy + 66, 3, 90), Color("#1a1a1a"))
		img.fill_rect(Rect2i(x - 30, oy + 109, 60, 3), Color("#1a1a1a"))
		img.fill_rect(Rect2i(x - 38, oy + 156, 76, 7), Color("#5a3a22"))
	puerta.call(w / 2)
	ventana.call(int(w * 0.2))
	ventana.call(int(w * 0.8))
	for y in 8:
		for x in w:
			img.set_pixel(x, oy + y, img.get_pixel(x, oy + y).darkened(0.18))


func _tex_muro1() -> Image:
	var img := Image.create(512, 256, false, Image.FORMAT_RGBA8)
	_tex_muro(img, 0)
	img.generate_mipmaps()
	return img


func _tex_muro2() -> Image:
	var img := Image.create(512, 512, false, Image.FORMAT_RGBA8)
	_tex_muro(img, 256)
	img.fill_rect(Rect2i(0, 0, 512, 256), Color("#f0eadc"))
	for x in [102, 256, 410]:
		img.fill_rect(Rect2i(x - 34, 60, 68, 150), Color("#d9cdb4"))
		img.fill_rect(Rect2i(x - 26, 68, 52, 142), Color("#2b2a33"))
		img.fill_rect(Rect2i(x - 26, 68, 52, 10), Color("#6a4a30"))
		img.fill_rect(Rect2i(x - 48, 196, 96, 10), Color("#3a2a1e"))
		for i in 9:
			img.fill_rect(Rect2i(int(x - 48 + i * 11.5), 206, 4, 38), Color("#3a2a1e"))
		img.fill_rect(Rect2i(x - 48, 240, 96, 8), Color("#3a2a1e"))
	img.fill_rect(Rect2i(0, 248, 512, 10), Color("#d9cdb4"))
	img.generate_mipmaps()
	return img


func _tex_teja() -> Image:
	var img := Image.create(256, 256, false, Image.FORMAT_RGBA8)
	img.fill(Color("#9a4a2e"))
	for y in range(0, 256, 16):
		var x := -int((y / 16) % 2) * 8
		while x < 256:
			var c := (150 + rnd() * 45) / 255.0
			var col := Color(c, c * 0.48, c * 0.3)
			for py in range(y, mini(y + 18, 256)):
				for px in range(maxi(x, 0), mini(x + 16, 256)):
					var dx := (px + 0.5 - (x + 8)) / 7.5
					var dy := (py + 0.5 - (y + 9)) / 9.0
					if dx * dx + dy * dy <= 1.0:
						img.set_pixel(px, py, col)
			var sombra := Rect2i(x + 1, y + 14, 14, 2).intersection(Rect2i(0, 0, 256, 256))
			if sombra.size.x > 0:
				for py in range(sombra.position.y, sombra.end.y):
					for px in range(sombra.position.x, sombra.end.x):
						img.set_pixel(px, py, img.get_pixel(px, py).darkened(0.22))
			x += 16
	img.generate_mipmaps()
	return img


func _tex_piedra() -> Image:
	var img := Image.create(256, 256, false, Image.FORMAT_RGBA8)
	img.fill(Color("#bfb39b"))
	for y in range(0, 256, 32):
		var x := -int((y / 32) % 2) * 32
		while x < 256:
			var c := (170 + rnd() * 40) / 255.0
			var r := Rect2i(x + 2, y + 2, 60, 28).intersection(Rect2i(0, 0, 256, 256))
			if r.size.x > 0:
				img.fill_rect(r, Color(c, c * 0.95, c * 0.84))
			x += 64
	img.generate_mipmaps()
	return img


## Textura de detalle (granos de tierra): gris alrededor de 0.63, como detailTex de la web.
func _tex_detalle() -> Image:
	var img := Image.create(128, 128, false, Image.FORMAT_L8)
	for y in 128:
		for x in 128:
			var v := 160.0 + 60.0 * (Sur._fbm(x / 8.0, y / 8.0) - 0.5) + 30.0 * (Sur._hash(x, y) - 0.5)
			img.set_pixel(x, y, Color(v / 255.0, v / 255.0, v / 255.0))
	img.generate_mipmaps()
	return img


# ---------------------------------------------------------------- suelo

func _suelo() -> void:
	var n := int(GW / PASO) + 1
	var alturas := PackedFloat32Array()
	alturas.resize(n * n)
	var x0 := -GW * 0.5
	for j in n:
		for i in n:
			alturas[j * n + i] = base_h(x0 + i * PASO, x0 + j * PASO)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for j in n:
		for i in n:
			st.add_vertex(Vector3(x0 + i * PASO, alturas[j * n + i], x0 + j * PASO))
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
	_pintar_zonas()
	var sh := Shader.new()
	sh.code = """
shader_type spatial;
render_mode diffuse_lambert, specular_disabled;
uniform sampler2D zonas : source_color, filter_linear, repeat_disable;
uniform sampler2D detalle : filter_linear_mipmap, repeat_enable;
varying vec3 wp;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), u.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), u.x), u.y); }
void vertex(){ wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment(){
	vec2 p = wp.xz;
	float n = vn(p * 0.02) * 0.5 + vn(p * 0.0406) * 0.25 + vn(p * 0.082) * 0.125 + vn(p * 0.166) * 0.0625;
	float m = vn(p * 0.15);
	vec3 pasto = vec3(92.0 + n * 60.0 + m * 14.0, 138.0 + n * 50.0 + m * 12.0, 62.0 + n * 20.0) / 255.0;
	pasto = pow(pasto, vec3(2.2));
	vec4 z = texture(zonas, (p + 600.0) / 1200.0);
	vec3 c = mix(pasto, z.rgb, z.a);
	if (abs(p.x) < 23.0 && abs(p.y) < 23.0 && fract((p.y + 23.0) / 4.0) < 0.05) c = pow(vec3(0.66, 0.576, 0.443), vec3(2.2));
	float d = texture(detalle, p / 4.6).r;
	ALBEDO = c * d * 1.25;
	ROUGHNESS = 0.95;
}
"""
	var mt := ShaderMaterial.new()
	mt.shader = sh
	mt.set_shader_parameter("zonas", ImageTexture.create_from_image(_zonas))
	var det := ImageTexture.create_from_image(_tex_detalle())
	mt.set_shader_parameter("detalle", det)
	M.detalle = det
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = mt
	add_child(mi)
	var forma := CollisionShape3D.new()
	var hm := HeightMapShape3D.new()
	hm.map_width = n
	hm.map_depth = n
	hm.map_data = alturas
	forma.shape = hm
	forma.scale = Vector3(PASO, 1, PASO)
	var cuerpo := StaticBody3D.new()
	cuerpo.add_child(forma)
	add_child(cuerpo)
	# más allá del mapa
	var lejos := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(9000, 9000)
	lejos.mesh = pm
	lejos.material_override = _mat(Color("#7d8f58"), 1.0)
	lejos.position.y = -1.5
	add_child(lejos)


## Colores de las zonas (calles de tierra, plaza, Cañada, orillas): 2 m por píxel, alfa 0 = pasto.
func _pintar_zonas() -> void:
	var img := Image.create(600, 600, false, Image.FORMAT_RGBA8)
	img.fill(Color(0, 0, 0, 0))
	var R := func(x0: float, z0: float, w: float, d: float, col: Color):
		img.fill_rect(Rect2i(int((x0 + 600) / 2), int((z0 + 600) / 2), maxi(1, int(ceil(w / 2))), maxi(1, int(ceil(d / 2)))), col)
	var tierra := Color("#b39a74")
	var tierra2 := Color("#a48c68")
	# chacras de La Chimba (franjas cultivadas)
	for py in range(int((-420 + 600) / 2), int((RIO.z0 - 6 + 600) / 2)):
		for px in range(0, 600):
			var x := px * 2.0 - 600
			var z := py * 2.0 - 600
			if absf(x) >= 300:
				continue
			var f := floorf((x + z * 0.3) / 22.0)
			if Sur._hash(f, 3) > 0.35 and base_h(x, z) < 4:
				var st := sin(x * 0.9 + z * 0.25) > 0.0
				var c := Color8(150, 140, 70) if st else Color8(128, 118, 60)
				if Sur._hash(f, 9) > 0.6:
					c = Color8(180, 150, 80)
				img.set_pixel(px, py, c)
	R.call(-240, -218, 430, 470, tierra)
	for i in BI:
		for j in BJ:
			if i == 0 and j == 0:
				continue
			R.call(i * P - HB, j * P - HB, 46, 46, Color("#7f8f58"))
	R.call(-HB, -HB, 46, 46, Color("#c2ad88"))
	R.call(-260, CANADA.z0, 460, CANADA.z1 - CANADA.z0, tierra2)
	R.call(-260, CANADA.z0 + 2, 460, 4, Color("#86a25a"))
	R.call(-260, CANADA.z1 - 6, 460, 4, Color("#86a25a"))
	R.call(-260, 224.3, 460, 1.6, Color("#5f8a96"))
	R.call(-600, RIO.z0 - 6, 1200, RIO.z1 - RIO.z0 + 12, Color("#9a8a6a"))
	R.call(PUENTE.x0 - 1, -300, 12, 40, tierra2)
	# sendero que sube al Santa Lucía
	var a := Vector2(CERRO.x - 70, CERRO.z + 30)
	var b := Vector2(CERRO.x - 20, CERRO.z + 60)
	var c := Vector2(CERRO.x, CERRO.z)
	for k in 60:
		var t := k / 59.0
		var q := a.lerp(b, t).lerp(b.lerp(c, t), t)
		R.call(q.x - 2.5, q.y - 2.5, 5, 5, Color("#a89272"))
	_zonas = img


func _cerro() -> void:
	var segs := 60
	var lado: float = CERRO.r * 2 + 6
	var paso := lado / segs
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var alturas := PackedFloat32Array()
	alturas.resize((segs + 1) * (segs + 1))
	for j in segs + 1:
		for i in segs + 1:
			var lx := -lado / 2 + i * paso
			var lz := -lado / 2 + j * paso
			var x: float = lx + CERRO.x
			var z: float = lz + CERRO.z
			var h := cerro_h(x, z)
			alturas[j * (segs + 1) + i] = h
			var r: float = h / CERRO.h
			var nn := Sur._vnoise(x * 0.2, z * 0.2)
			var roca := r > 0.45 and nn > 0.55
			var col := Color(0.6, 0.57, 0.5) if roca else Color(0.40 + nn * 0.08, 0.58 + nn * 0.06, 0.27)
			st.set_color(col)
			st.set_uv(Vector2(x, z) / 4.6)
			st.add_vertex(Vector3(lx, h if h > 0 else -0.3, lz))
	var n := segs + 1
	for j in segs:
		for i in segs:
			var a := j * n + i
			st.add_index(a)
			st.add_index(a + 1)
			st.add_index(a + n)
			st.add_index(a + 1)
			st.add_index(a + n + 1)
			st.add_index(a + n)
	st.generate_normals()
	var mt := StandardMaterial3D.new()
	mt.vertex_color_use_as_albedo = true
	mt.vertex_color_is_srgb = true
	mt.albedo_texture = M.detalle
	mt.albedo_color = Color(1.55, 1.55, 1.55)
	mt.roughness = 0.95
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = mt
	mi.position = Vector3(CERRO.x, 0, CERRO.z)
	add_child(mi)
	var forma := CollisionShape3D.new()
	var hm := HeightMapShape3D.new()
	hm.map_width = n
	hm.map_depth = n
	hm.map_data = alturas
	forma.shape = hm
	forma.scale = Vector3(paso, 1, paso)
	forma.position = Vector3(CERRO.x, 0, CERRO.z)
	solido.add_child(forma)
	# rocas
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	var sm := SphereMesh.new()
	sm.radial_segments = 5
	sm.rings = 3
	mm.mesh = sm
	mm.instance_count = 70
	for i in 70:
		var ang := rnd() * 6.28
		var d := 8 + rnd() * 48
		var x: float = CERRO.x + cos(ang) * d
		var z: float = CERRO.z + sin(ang) * d
		var s := 1.2 + rnd() * 3.5
		var bs := Basis.from_euler(Vector3(rnd() * 3, rnd() * 3, rnd() * 3)) * Basis.from_scale(Vector3(s, s * 0.7, s) * 2.0)
		mm.set_instance_transform(i, Transform3D(bs, Vector3(x, cerro_h(x, z) - s * 0.3, z)))
		if s > 2.5:
			_circ_solido(x, z, s * 0.8)
	var rm := MultiMeshInstance3D.new()
	rm.multimesh = mm
	rm.material_override = _mat(Color("#9c9080"), 0.9)
	add_child(rm)


func _agua() -> void:
	var mt := _mat(Color(0.42, 0.62, 0.66, 0.9), 0.1)
	mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mt.metallic = 0.25
	var r := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(1200, RIO.z1 - RIO.z0 + 4)
	r.mesh = pm
	r.material_override = mt
	r.position = Vector3(0, -0.7, (RIO.z0 + RIO.z1) / 2)
	add_child(r)
	var ac := MeshInstance3D.new()
	var pa := PlaneMesh.new()
	pa.size = Vector2(460, 1.6)
	ac.mesh = pa
	ac.material_override = mt
	ac.position = Vector3(-30, 0.04, 225.1)
	add_child(ac)


# ---------------------------------------------------------------- casas coloniales

func _cuadra(i: int, j: int, saltar: Callable) -> void:
	var cx := i * P
	var cz := j * P
	var D := 9.0
	for dir in 4:
		var nn := 5 if dir < 2 else 3
		for k in nn:
			var dos := rnd() < 0.16
			var x: float
			var z: float
			var w: float
			var ry: float
			if dir < 2:
				w = 46.0 / nn
				x = cx - HB + w * (k + 0.5)
				z = cz - HB + D / 2 if dir == 0 else cz + HB - D / 2
				ry = PI if dir == 0 else 0.0
			else:
				w = (46.0 - 2 * D) / nn
				z = cz - HB + D + w * (k + 0.5)
				x = cx - HB + D / 2 if dir == 2 else cx + HB - D / 2
				ry = -PI / 2 if dir == 2 else PI / 2
			if saltar.is_valid() and saltar.call(x, z):
				continue
			_casas.append({"x": x, "z": z, "w": w, "d": D, "h": 8.0 if dos else 4.6 + rnd() * 0.6, "dos": dos, "ry": ry, "c": PAL[int(rnd() * PAL.size())]})


func _casas_coloniales() -> void:
	for i in BI:
		for j in BJ:
			var sp: String = ESPECIAL.get("%d,%d" % [i, j], "")
			if sp in ["plaza", "moneda", "catedral", "cabildo"]:
				continue
			var saltar := Callable()
			if sp == "consulado":
				saltar = func(x, z): return z < j * P - HB + 12 and absf(x - i * P) < 16
			if sp in ["santodomingo", "merced", "sanagustin"]:
				saltar = func(x, z): return absf(x - i * P) < 15 and z > j * P - 14
			_cuadra(i, j, saltar)
			_rect_solido(i * P - HB, j * P - HB, i * P + HB, j * P + HB)
	var x := -230.0
	while x < 190:
		if absf(x - 30) >= 26:
			_casas.append({"x": x, "z": CANADA.z1 + 6, "w": 10.0, "d": 9.0, "h": 4.6, "ry": 0.0, "dos": false, "c": PAL[int(rnd() * 8)]})
			_rect_solido(x - 5, CANADA.z1 + 1.5, x + 5, CANADA.z1 + 10.5)
		x += 11
	for p in [[-60, -300], [-48, -312], [10, -296], [25, -320], [-110, -292], [70, -305]]:
		_casas.append({"x": float(p[0]), "z": float(p[1]), "w": 10.0, "d": 8.0, "h": 4.4, "ry": rnd() * 0.3, "dos": false, "c": "#eadbbd"})
		_circ_solido(p[0], p[1], 5.5)
	var caja := ArrayMesh.new()
	caja.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, _caja_arr)
	var prisma := ArrayMesh.new()
	prisma.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, _prisma_arr)
	for dos in [false, true]:
		var lista := _casas.filter(func(c): return c.dos == dos)
		var muros := MultiMesh.new()
		muros.transform_format = MultiMesh.TRANSFORM_3D
		muros.use_colors = true
		muros.mesh = caja
		muros.instance_count = lista.size()
		var techos := MultiMesh.new()
		techos.transform_format = MultiMesh.TRANSFORM_3D
		techos.mesh = prisma
		techos.instance_count = lista.size()
		for k in lista.size():
			var c: Dictionary = lista[k]
			var y := altura(c.x, c.z)
			var b := Basis.from_euler(Vector3(0, c.ry, 0))
			muros.set_instance_transform(k, Transform3D(b * Basis.from_scale(Vector3(c.w, c.h, c.d)), Vector3(c.x, y + c.h / 2, c.z)))
			muros.set_instance_color(k, Color(c.c))
			techos.set_instance_transform(k, Transform3D(b * Basis.from_scale(Vector3(c.w + 0.6, 2.2, c.d + 1.2)), Vector3(c.x, y + c.h, c.z)))
			var ancho: float = c.w if absf(sin(c.ry)) < 0.5 else c.d
			var fondo: float = c.d if absf(sin(c.ry)) < 0.5 else c.w
			_rects.append([c.x - ancho / 2, c.z - fondo / 2, c.x + ancho / 2, c.z + fondo / 2])
		var mt := StandardMaterial3D.new()
		mt.albedo_texture = ImageTexture.create_from_image(_tex_muro2() if dos else _tex_muro1())
		mt.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
		mt.vertex_color_use_as_albedo = true
		mt.vertex_color_is_srgb = true
		mt.roughness = 0.9
		var mi := MultiMeshInstance3D.new()
		mi.multimesh = muros
		mi.material_override = mt
		add_child(mi)
		var ti := MultiMeshInstance3D.new()
		ti.multimesh = techos
		ti.material_override = M.roof
		add_child(ti)


# ---------------------------------------------------------------- árboles y pasto

func _arboles() -> void:
	var arboles := []
	var add := func(x: float, z: float, tipo: String, s: float): arboles.append({"x": x, "z": z, "t": tipo, "s": s})
	for i in BI:
		for j in BJ:
			var sp: String = ESPECIAL.get("%d,%d" % [i, j], "")
			if sp == "plaza":
				continue
			var n := 1 if sp != "" else 2 + int(rnd() * 3)
			for k in n:
				add.call(i * P + (rnd() - 0.5) * 20, j * P + (rnd() - 0.5) * 20, "naranjo", 1 + rnd() * 0.5)
	var x := -250.0
	while x < 200:
		add.call(x, CANADA.z0 + 4, "alamo", 1 + rnd() * 0.25)
		add.call(x + 4, CANADA.z1 - 4, "alamo", 1 + rnd() * 0.25)
		x += 9
	x = -300.0
	while x < 340:
		if not (x > PUENTE.x0 - 12 and x < PUENTE.x1 + 12):
			add.call(x, RIO.z1 + 6 + rnd() * 4, "sauce", 1 + rnd() * 0.3)
			add.call(x + 5, RIO.z0 - 7 - rnd() * 5, "sauce", 1 + rnd() * 0.3)
		x += 14 + rnd() * 12
	for k in 26:
		var a := rnd() * 6.28
		var d := 10 + rnd() * 50
		add.call(CERRO.x + cos(a) * d, CERRO.z + sin(a) * d, "quillay" if rnd() > 0.5 else "naranjo", 1 + rnd() * 0.6)
	for k in 160:
		var ax := -320 + rnd() * 680
		var az := -370 + rnd() * 700
		if ax > -250 and ax < 200 and az > -228 and az < 255:
			continue
		if az > RIO.z0 - 10 and az < RIO.z1 + 10:
			continue
		if Vector2(ax - CERRO.x, az - CERRO.z).length() < CERRO.r + 4:
			continue
		add.call(ax, az, "quillay" if rnd() > 0.3 else "alamo", 1 + rnd() * 0.7)
	for p in [[-15, -15], [15, -15], [-15, 8], [15, 8]]:
		add.call(p[0], p[1], "naranjo", 1.25)
	var tipos := {
		"naranjo": {"tr": [0.25, 2.2], "co": [2.6, 2.3, 2.6], "cy": 3.4, "col": Color("#4e8a3a")},
		"alamo": {"tr": [0.3, 3.0], "co": [1.7, 8.0, 1.7], "cy": 8.0, "col": Color("#6a9a3e")},
		"sauce": {"tr": [0.4, 3.0], "co": [4.0, 3.2, 4.0], "cy": 4.6, "col": Color("#86a84e")},
		"quillay": {"tr": [0.45, 3.2], "co": [4.2, 3.4, 4.2], "cy": 5.2, "col": Color("#4f7d3a")},
	}
	var tronco := CylinderMesh.new()
	tronco.top_radius = 0.6
	tronco.bottom_radius = 1.0
	tronco.height = 1.0
	tronco.radial_segments = 6
	tronco.rings = 0
	var copa := SphereMesh.new()
	copa.radius = 1.0
	copa.height = 2.0
	copa.radial_segments = 8
	copa.rings = 5
	var tm := MultiMesh.new()
	tm.transform_format = MultiMesh.TRANSFORM_3D
	tm.mesh = tronco
	tm.instance_count = arboles.size()
	var cm := MultiMesh.new()
	cm.transform_format = MultiMesh.TRANSFORM_3D
	cm.use_colors = true
	cm.mesh = copa
	cm.instance_count = arboles.size() * 2
	var naranjos := []
	var ci := 0
	for k in arboles.size():
		var t: Dictionary = arboles[k]
		var K: Dictionary = tipos[t.t]
		var y := altura(t.x, t.z) - 0.2
		var s: float = t.s
		tm.set_instance_transform(k, Transform3D(Basis.from_euler(Vector3(0, rnd() * 6, 0)) * Basis.from_scale(Vector3(K.tr[0] * s, K.tr[1] * s, K.tr[0] * s)), Vector3(t.x, y + K.tr[1] * s * 0.5, t.z)))
		var partes := 1 if t.t == "alamo" else 2
		for q in 2:
			if q >= partes:
				cm.set_instance_transform(ci, Transform3D(Basis.from_scale(Vector3.ONE * 0.001), Vector3(t.x, -50, t.z)))
				cm.set_instance_color(ci, Color.BLACK)
				ci += 1
				continue
			var off := Vector3((rnd() - 0.5) * 1.6, -0.6, (rnd() - 0.5) * 1.6) if q == 1 else Vector3.ZERO
			var ss := 0.75 if q == 1 else 1.0
			var pos := Vector3(t.x + off.x * s, y + K.cy * s + off.y * s, t.z + off.z * s)
			cm.set_instance_transform(ci, Transform3D(Basis.from_euler(Vector3(0, rnd() * 6, 0)) * Basis.from_scale(Vector3(K.co[0], K.co[1], K.co[2]) * s * ss), pos))
			var col: Color = K.col
			col = Color.from_hsv(col.h + (rnd() - 0.5) * 0.04, col.s, clampf(col.v + (rnd() - 0.5) * 0.08 + (0.04 if q == 1 else 0.0), 0, 1))
			cm.set_instance_color(ci, col)
			ci += 1
		if t.t != "naranjo" or absf(t.x) > 200:
			_circ_solido(t.x, t.z, 0.6 * s)
		if t.t == "naranjo":
			naranjos.append(t)
	var ti := MultiMeshInstance3D.new()
	ti.multimesh = tm
	ti.material_override = _mat(Color("#6b4f38"), 0.9)
	add_child(ti)
	var mc := StandardMaterial3D.new()
	mc.vertex_color_use_as_albedo = true
	mc.vertex_color_is_srgb = true
	mc.roughness = 0.85
	var co := MultiMeshInstance3D.new()
	co.multimesh = cm
	co.material_override = mc
	add_child(co)
	# naranjas
	var fm := MultiMesh.new()
	fm.transform_format = MultiMesh.TRANSFORM_3D
	var esf := SphereMesh.new()
	esf.radius = 0.16
	esf.height = 0.32
	esf.radial_segments = 6
	esf.rings = 3
	fm.mesh = esf
	fm.instance_count = naranjos.size() * 6
	var fi := 0
	for t in naranjos:
		for q in 6:
			var a := rnd() * 6.28
			var b := rnd() * 1.2
			fm.set_instance_transform(fi, Transform3D(Basis(), Vector3(t.x + cos(a) * 2.3 * t.s * cos(b), altura(t.x, t.z) + 3.4 * t.s + sin(b) * 1.9 * t.s, t.z + sin(a) * 2.3 * t.s * cos(b))))
			fi += 1
	var fmi := MultiMeshInstance3D.new()
	fmi.multimesh = fm
	var mn := _mat(Color("#f08a1a"), 0.5)
	mn.emission_enabled = true
	mn.emission = Color("#401800")
	fmi.material_override = mn
	add_child(fmi)


func _hsl(h: float, s: float, l: float) -> Color:
	var v := l + s * minf(l, 1 - l)
	return Color.from_hsv(fposmod(h, 1.0), 0.0 if v == 0 else 2 * (1 - l / v), v)


func _pasto() -> void:
	var N := 9000 if Partida.tactil() else 26000
	var v := PackedVector3Array([Vector3(-0.12, 0, 0), Vector3(0.12, 0, 0), Vector3(0.03, 0.5, 0),
		Vector3(0, 0, -0.12), Vector3(0, 0, 0.12), Vector3(0, 0.5, 0.03),
		Vector3(-0.09, 0, -0.09), Vector3(0.09, 0, 0.09), Vector3(-0.02, 0.42, 0.02)])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	var nrm := PackedVector3Array()
	for k in 9:
		nrm.append(Vector3.UP)
	arr[Mesh.ARRAY_NORMAL] = nrm
	var hoja := ArrayMesh.new()
	hoja.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = hoja
	mm.instance_count = N
	var k := 0
	var intentos := 0
	while k < N and intentos < N * 6:
		intentos += 1
		var x: float
		var z: float
		var r := rnd()
		if r < 0.3:
			x = CERRO.x + (rnd() - 0.5) * 130
			z = CERRO.z + (rnd() - 0.5) * 130
		elif r < 0.55:
			x = -250 + rnd() * 450
			z = CANADA.z0 + rnd() * (CANADA.z1 - CANADA.z0)
			if z > CANADA.z0 + 7 and z < CANADA.z1 - 7:
				continue
		elif r < 0.75:
			x = -300 + rnd() * 600
			z = RIO.z0 - 6 - rnd() * 90
		else:
			x = -320 + rnd() * 680
			z = -370 + rnd() * 700
		if x > -242 and x < 192 and z > -220 and z < CANADA.z0:
			continue
		if z > RIO.z0 - 5 and z < RIO.z1 + 3:
			continue
		var y := altura(x, z)
		if y < -0.3:
			continue
		var s := 0.6 + rnd() * 0.9
		mm.set_instance_transform(k, Transform3D(Basis.from_euler(Vector3(0, rnd() * 3, 0)) * Basis.from_scale(Vector3(s, s * (0.8 + rnd() * 0.7), s)), Vector3(x, y, z)))
		var c := _hsl(0.2 + rnd() * 0.07, 0.5 + rnd() * 0.2, 0.42 + rnd() * 0.14)
		if rnd() < 0.03:
			c = Color("#f2d04a") if rnd() > 0.5 else Color("#f4f0f0")
		mm.set_instance_color(k, c)
		k += 1
	mm.visible_instance_count = k
	var sh := Shader.new()
	sh.code = """
shader_type spatial;
render_mode cull_disabled, specular_disabled;
void vertex(){
	vec3 w = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
	float sw = sin(TIME * 1.8 + w.x * 0.15 + w.z * 0.1) * 0.5 + sin(TIME * 3.1 + w.x * 0.4) * 0.2;
	VERTEX.x += sw * VERTEX.y * 0.5;
	VERTEX.z += sw * VERTEX.y * 0.25;
}
void fragment(){
	ALBEDO = pow(COLOR.rgb, vec3(2.2));
	ROUGHNESS = 1.0;
}
"""
	var mt := ShaderMaterial.new()
	mt.shader = sh
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	mi.material_override = mt
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.name = "Pasto"
	add_child(mi)


# ---------------------------------------------------------------- edificios importantes

func _iglesia(x: float, z: float, ry: float, col: String) -> void:
	var g := _grupo(x, z, ry)
	var wm := _mat_color(col)
	box(14, 12, 30, wm, 0, 0, 0, g)
	gable(14.8, 5, 31, "roof", 0, 12, 0, g, PI / 2)
	box(16, 15, 2, wm, 0, 0, 15.5, g)
	gable(16, 4, 2, wm, 0, 15, 15.5, g)
	box(4, 7, 0.4, "wood", 0, 0, 16.6, g)
	box(6.5, 24, 6.5, wm, -9, 0, 13, g)
	box(7, 1, 7, "stoneP", -9, 24, 13, g)
	box(5, 5, 5, wm, -9, 25, 13, g)
	pyramid(5.6, 5, "roof", -9, 30, 13, g)
	_agregar("gold", _esfera_arr(), _xf(g, Vector3(-9, 26.6, 15.6), Vector3(0.9, 0.9, 0.9)))
	box(0.25, 2.2, 0.25, "iron", -9, 35, 13, g)
	box(1.4, 0.25, 0.25, "iron", -9, 36.2, 13, g)
	_huella(g, Vector3(0, 0, 0), Vector2(14, 34))


func _huella(g: Transform3D, c: Vector3, tam: Vector2) -> void:
	var p := g * c
	var girado := absf(sin(g.basis.get_euler().y)) > 0.5
	var t := Vector2(tam.y, tam.x) if girado else tam
	_rects.append([p.x - t.x / 2, p.z - t.y / 2, p.x + t.x / 2, p.z + t.y / 2])


func _edificios() -> void:
	# Catedral en construcción
	var g := _grupo(-61, 0)
	box(34, 15, 40, "stone", 4, 0, 0, g)
	gable(40.5, 6, 35, "roof", 4, 15, 0, g, PI / 2)
	box(3, 22, 44, "stone", 22, 0, 0, g)
	for zz in [-14, 14]:
		box(8, 26, 8, "stone", 19, 0, zz, g)
	box(7.6, 4, 7.6, "stoneP", 19, 26, -14, g)
	pyramid(7, 6, "roof", 19, 30, -14, g)
	for k in 5:
		box(0.25, 30, 0.25, "wood", 15 + k * 2, 0, 10, g)
		box(0.25, 30, 0.25, "wood", 15 + k * 2, 0, 18, g)
	var y := 4
	while y < 30:
		box(9, 0.2, 0.25, "wood", 19, y, 10, g)
		box(9, 0.2, 0.25, "wood", 19, y, 18, g)
		box(0.25, 0.2, 8, "wood", 15, y, 14, g)
		box(0.25, 0.2, 8, "wood", 23, y, 14, g)
		y += 5
	box(2, 13, 7, "dark", 23.2, 0, 0, g)
	for zz in [-7, -4.5, 4.5, 7]:
		cyl(0.7, 0.7, 12, "stoneP", 23.6, 0, zz, g)
	box(1, 4, 3, "stoneP", 24, 15, 0, g)
	_huella(g, Vector3(4, 0, 0), Vector2(40, 44))
	# Real Audiencia, Cabildo y Palacio (lado norte)
	g = _grupo(0, -60)
	box(46, 11, 30, "white", 0, 0, -4, g)
	gable(46.6, 4, 31, "roof", 0, 11, -4, g)
	for k in 12:
		cyl(0.55, 0.55, 5, "stoneP", -20.6 + k * 3.75, 0, 19.2, g)
	box(46, 0.8, 4, "white", 0, 5, 19.2, g)
	for k in 11:
		box(1.6, 2.4, 0.3, "dark", -18.8 + k * 3.75, 6.8, 11.2, g)
		box(2.4, 0.3, 1, "wood", -18.8 + k * 3.75, 6.6, 11.6, g)
	box(7, 8, 7, "white", 0, 11, 6, g)
	box(7.6, 0.8, 7.6, "stoneP", 0, 19, 6, g)
	pyramid(6.6, 4, "roof", 0, 19.8, 6, g)
	box(3.2, 3.2, 0.1, _mat_color("#f8f2e0"), 0, 13.9, 9.5, g)
	box(0.18, 1.3, 0.05, "iron", 0, 14.9, 9.6, g)
	box(3, 2, 0.05, _mat_color("#c8262f", true), 1.6, 25, 6, g)
	cyl(0.08, 0.08, 6, "iron", 0, 23.6, 6, g, 6)
	_huella(g, Vector3(0, 0, 0), Vector2(46, 40))
	# Consulado
	g = _grupo(-120, 48)
	box(30, 12, 22, "white", 0, 0, 0, g)
	gable(30.6, 4, 23, "roof", 0, 12, 0, g)
	for k in 6:
		box(1.2, 12, 1, "stoneP", -12.5 + k * 5, 0, -11.3, g)
	gable(14, 3.5, 1.4, "stoneP", 0, 12, -11.4, g)
	box(3, 6, 0.4, "wood", 0, 0, -11.4, g)
	for k in 5:
		box(1.6, 2.6, 0.3, "dark", -10 + k * 5, 7, -11.2, g)
	_huella(g, Vector3.ZERO, Vector2(30, 22))
	# La Moneda
	g = _grupo(-180, 180)
	box(44, 13, 44, "white", 0, 0, 0, g)
	box(45, 1.2, 45, "stoneP", 0, 13, 0, g)
	box(14, 15.5, 2, "white", 0, 0, 22.6, g)
	gable(15, 3.5, 2, "white", 0, 15.5, 22.6, g)
	for k in 4:
		cyl(0.6, 0.6, 13, "stoneP", -4.5 + k * 3, 0, 24, g)
	for k in 12:
		if absf(-20 + k * 3.6) < 8:
			continue
		box(1.4, 2.4, 0.3, "dark", -20 + k * 3.6, 3, 22.1, g)
		box(1.4, 2.4, 0.3, "dark", -20 + k * 3.6, 8.5, 22.1, g)
	box(3.4, 5, 0.4, "wood", 0, 0, 23.4, g)
	box(2.6, 1.7, 0.05, _mat_color("#f3f0e6", true), 1.4, 21.2, 22.6, g)
	cyl(0.08, 0.08, 4.5, "iron", 0, 18.5, 22.6, g, 6)
	_huella(g, Vector3.ZERO, Vector2(44, 44))
	_iglesia(60, -113.5, 0, "#f1eadb")
	_iglesia(60, 66.5, 0, "#f0e2c8")
	_iglesia(60, 126.5, 0, "#e8dcc8")
	_iglesia(30, 272, PI, "#d8a07a")
	_rect_solido(20, 254, 40, 290)
	_puente()


func _puente() -> void:
	var zm := (RIO.z0 + RIO.z1) / 2
	var largo := RIO.z1 - RIO.z0 + 16
	# tablero curvo: malla propia (también sirve de piso para caminar)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var segs := 40
	var arriba := func(z: float) -> float: return puente_h(-30, z)
	for k in segs:
		var za := zm - largo / 2 + largo * k / segs
		var zb := zm - largo / 2 + largo * (k + 1) / segs
		var ya: float = maxf(arriba.call(za), -0.4)
		var yb: float = maxf(arriba.call(zb), -0.4)
		var q := [Vector3(-5, ya, za), Vector3(5, ya, za), Vector3(5, yb, zb), Vector3(-5, yb, zb)]
		var nrm: Vector3 = (q[1] - q[0]).cross(q[3] - q[0]).normalized()
		if nrm.y < 0:
			nrm = -nrm
		for t in [[0, 1, 2], [0, 2, 3]]:
			for i in t:
				st.set_normal(nrm)
				st.set_uv(Vector2(q[i].x / 10.0 + 0.5, q[i].z / 6.0))
				st.add_vertex(q[i])
		for s in [-1.0, 1.0]:
			var lado := [Vector3(5 * s, ya, za), Vector3(5 * s, yb, zb), Vector3(5 * s, yb - 1.2, zb), Vector3(5 * s, ya - 1.2, za)]
			var nl := Vector3(s, 0, 0)
			for t in [[0, 1, 2], [0, 2, 3]]:
				var a: Vector3 = lado[t[0]]
				var b: Vector3 = lado[t[1]]
				var c: Vector3 = lado[t[2]]
				var orden: Array = t if (b - a).cross(c - a).dot(nl) < 0 else [t[0], t[2], t[1]]
				for i in orden:
					st.set_normal(nl)
					st.set_uv(Vector2(lado[i].z / 6.0, lado[i].y / 2.0))
					st.add_vertex(lado[i])
			# pretiles
			box(0.6, 1.0, zb - za + 0.05, "stoneP", -30 + s * 4.7, (ya + yb) / 2, (za + zb) / 2)
	var am := st.commit()
	var mi := MeshInstance3D.new()
	mi.mesh = am
	mi.material_override = M.stone
	mi.position.x = -30
	add_child(mi)
	var cs := CollisionShape3D.new()
	cs.shape = am.create_trimesh_shape()
	cs.position.x = -30
	solido.add_child(cs)
	for k in 11:
		var z := RIO.z0 + 2 + k * (RIO.z1 - RIO.z0 - 4) / 10.0
		box(10.6, puente_h(-30, z) + 1, 2.2, "stone", -30, -2.4, z)
	# tajamares
	for zz in [RIO.z1 + 0.6, RIO.z0 - 0.6]:
		for ab in [[-600.0, PUENTE.x0], [PUENTE.x1, 600.0]]:
			box(ab[1] - ab[0], 3.4, 1.4, "stone", (ab[0] + ab[1]) / 2, -2.6, zz)
	_rect_solido(-600, RIO.z0 - 1, PUENTE.x0, RIO.z1 + 1.2, 20)
	_rect_solido(PUENTE.x1, RIO.z0 - 1, 600, RIO.z1 + 1.2, 20)


func _plaza() -> void:
	cyl(4.2, 4.4, 0.8, "stoneP", 0, 0, 0, Transform3D.IDENTITY, 8)
	var agua := _mat_color("#4f8a96")
	cyl(3.7, 3.7, 0.2, agua, 0, 0.65, 0, Transform3D.IDENTITY, 8)
	cyl(0.5, 0.7, 2.6, "stoneP", 0, 0, 0, Transform3D.IDENTITY, 8)
	cyl(1.4, 0.6, 0.5, "stoneP", 0, 2.6, 0, Transform3D.IDENTITY, 8)
	cyl(0.25, 0.3, 1.2, "stoneP", 0, 3.1, 0, Transform3D.IDENTITY, 8)
	_circ_solido(0, 0, 4.5)
	var toldos := ["#c8463a", "#e8c25a", "#3a7ac8", "#5aa84a", "#e87a3a", "#f0ece0"]
	var frutas := ["#f08a1a", "#d83a2a", "#8ac83a", "#f2d04a"]
	var quad := _arr(PackedVector3Array([Vector3(-0.5, 0, -0.5), Vector3(0.5, 0, -0.5), Vector3(0.5, 0, 0.5), Vector3(-0.5, 0, 0.5)]),
		PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP]), PackedVector2Array([Vector2.ZERO, Vector2.RIGHT, Vector2.ONE, Vector2.DOWN]), PackedInt32Array([0, 1, 2, 0, 2, 3]))
	for k in 6:
		var x := -15.0 + k * 6
		var z := 17.0
		for dx in [-1.3, 1.3]:
			for dz in [-1, 1]:
				box(0.15, 2.4, 0.15, "wood", x + dx, 0, z + dz)
		box(3, 0.9, 2.2, "wood", x, 0, z)
		_agregar(_mat_color(toldos[k], true), quad, Transform3D(Basis.from_euler(Vector3(0.25, 0, 0)) * Basis.from_scale(Vector3(3.4, 1, 2.8)), Vector3(x, 2.6, z)))
		for q in 5:
			_agregar(_mat_color(frutas[q % 4]), _esfera_arr(), Transform3D(Basis.from_scale(Vector3.ONE * 0.18), Vector3(x - 1 + q * 0.5, 0.98, z + (q % 2) * 0.4 - 0.2)))
		_rect_solido(x - 1.6, z - 1.2, x + 1.6, z + 1.2, 3)
	for p in [[-20, -20], [20, -20], [-20, 20], [20, 20], [0, -20], [0, 20]]:
		farol(p[0], p[1])
	for b in [[-9, 0, PI / 2], [9, 0, PI / 2], [0, -9, 0.0], [0, 9, 0.0]]:
		box(3, 0.5, 0.8, "wood", b[0], 0.5, b[1], Transform3D.IDENTITY, b[2])


func farol(x: float, z: float) -> void:
	cyl(0.12, 0.16, 3.6, "iron", x, 0, z, Transform3D.IDENTITY, 6)
	box(0.5, 0.6, 0.5, "lamp", x, 3.6, z)
	pyramid(0.7, 0.4, "iron", x, 4.2, z)
	_circ_solido(x, z, 0.3)


func _limites() -> void:
	_rect_solido(-700, -700, -330, 700, 60)
	_rect_solido(360, -700, 700, 700, 60)
	_rect_solido(-330, -700, 360, -380, 60)
	_rect_solido(-330, 330, 360, 700, 60)


# ---------------------------------------------------------------- imagen del mapa

func _mapa() -> void:
	var img := Image.create(350, 350, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.42, 0.58, 0.29))
	# zonas: el mapa va de x -340 a 360 y z -360 a 340; las zonas, de -600 a 600 (2 m por píxel)
	img.blend_rect(_zonas, Rect2i(130, 120, 350, 350), Vector2i.ZERO)
	var R := func(x0: float, z0: float, x1: float, z1: float, col: Color):
		img.fill_rect(Rect2i(int((x0 + 340) / 2), int((z0 + 360) / 2), maxi(1, int((x1 - x0) / 2)), maxi(1, int((z1 - z0) / 2))), col)
	R.call(-340, RIO.z0, 360, RIO.z1, Color(0.32, 0.55, 0.68))
	R.call(PUENTE.x0, RIO.z0 - 4, PUENTE.x1, RIO.z1 + 4, Color(0.72, 0.66, 0.56))
	for j in range(-34, 35):
		for i in range(-34, 35):
			var x: float = CERRO.x + i * 2
			var z: float = CERRO.z + j * 2
			var h := cerro_h(x, z)
			if h > 2:
				var px := int((x + 340) / 2)
				var pz := int((z + 360) / 2)
				if px >= 0 and px < 350 and pz >= 0 and pz < 350:
					img.set_pixel(px, pz, Color(0.36, 0.52, 0.27).lerp(Color(0.62, 0.6, 0.52), h / CERRO.h))
	for r in _rects:
		R.call(r[0], r[1], r[2], r[3], Color(0.80, 0.48, 0.36))
	imagen_mapa = img


func _crear_montanas(padre: Node3D) -> void:
	var mk := func(x0: float, largo: float, fondo: float, hmax: float, semilla: float, nieve: bool):
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		var nx := 40
		var nz := 120
		var pts := []
		for j in nz + 1:
			var fila := []
			for i in nx + 1:
				var lx := -fondo / 2 + fondo * i / nx
				var z := -largo / 2 + largo * j / nz
				var u := lx / fondo + 0.5
				var h := hmax * pow(sin(u * PI), 1.3) * (0.55 + 0.6 * Sur._fbm(z * 0.0025 + semilla, u * 2 + semilla)) * (0.85 + 0.3 * Sur._vnoise(z * 0.01, semilla))
				h = maxf(h, 0.0)
				var t := h / hmax
				var c: Color
				if nieve and t > 0.42 + 0.1 * Sur._vnoise(z * 0.02, u * 9):
					c = Color(0.95, 0.96, 0.99)
				else:
					c = Color(lerpf(0.43, 0.5, t), lerpf(0.42, 0.44, t), lerpf(0.38, 0.47, t))
				fila.append([Vector3(lx, h - 20, z), c])
			pts.append(fila)
		for j in nz:
			for i in nx:
				var a = pts[j][i]
				var b = pts[j][i + 1]
				var c = pts[j + 1][i]
				var d = pts[j + 1][i + 1]
				for tri in [[a, b, c], [b, d, c]]:
					var nrm: Vector3 = (tri[1][0] - tri[0][0]).cross(tri[2][0] - tri[0][0]).normalized()
					var orden: Array = tri
					if nrm.y > 0:
						orden = [tri[0], tri[2], tri[1]]
						nrm = -nrm
					for vtx in orden:
						st.set_color(vtx[1])
						st.set_normal(-nrm)
						st.add_vertex(vtx[0])
		var mt := StandardMaterial3D.new()
		mt.vertex_color_use_as_albedo = true
		mt.vertex_color_is_srgb = true
		mt.roughness = 1.0
		var mi := MeshInstance3D.new()
		mi.mesh = st.commit()
		mi.material_override = mt
		mi.position = Vector3(x0, 0, 0)
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		padre.add_child(mi)
	mk.call(1700.0, 6000.0, 1100.0, 820.0, 3.0, true)
	mk.call(1150.0, 5000.0, 500.0, 260.0, 9.0, false)
	mk.call(-1500.0, 6000.0, 900.0, 300.0, 5.0, false)


## La cordillera se ve desde Santiago y desde el sur: se pone en la escena principal.
static func montanas(padre: Node3D) -> void:
	var s := Santiago.new()
	s._crear_montanas(padre)
	s.free()
