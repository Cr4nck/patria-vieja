extends SceneTree
## Convierte lo que sacó mundo.js (/tmp/hornear) en escenas livianas de Godot: godot/mundo/{stgo,sur,valpo,talca,siempre}.scn,
## alturas y choques. Uso (con las texturas ya copiadas e importadas, ver hornear.sh):
##   godot --path godot --script ../herramientas/hornear/mundo.gd
const TOPE := 1.3
const GAMA := 1.0 / 2.2
var sale := OS.get_environment("PV_SALE") if OS.get_environment("PV_SALE") != "" else "/tmp/hornear"
var datos: Dictionary
var _bin: Array = []      # [inicio, bytes]
var _mat := {}
var _geos := {}
var _sombra: ShaderMaterial


func _initialize() -> void:
	datos = JSON.parse_string(FileAccess.get_file_as_string(sale + "/mundo.json"))
	var ini := 0
	for i in 99:
		var ruta := "%s/mundo_%d.bin" % [sale, i]
		if not FileAccess.file_exists(ruta):
			break
		var b := FileAccess.get_file_as_bytes(ruta)
		_bin.append([ini, b])
		ini += b.size()
	_sombra = ShaderMaterial.new()
	_sombra.shader = load("res://shaders/sombra.gdshader")
	for z in ["stgo", "sur", "valpo", "talca", "siempre"]:
		_zona(z)
	_choques()
	quit()


func _bytes(o: int, n: int) -> PackedByteArray:
	for b in _bin:
		if o >= b[0] and o < b[0] + b[1].size():
			return b[1].slice(o - b[0], o - b[0] + n)
	return PackedByteArray()


func _fl(r) -> PackedFloat32Array:
	return _bytes(int(r[0]), int(r[1]) * 4).to_float32_array()


func _v3(r) -> PackedVector3Array:
	return _bytes(int(r[0]), int(r[1]) * 4).to_vector3_array()


func _color(r: float, g: float, b: float) -> Color:
	return Color(pow(clampf(r / TOPE, 0, 1), GAMA), pow(clampf(g / TOPE, 0, 1), GAMA), pow(clampf(b / TOPE, 0, 1), GAMA))


func _malla(g: Dictionary, grande := false) -> ArrayMesh:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = _v3(g.p)
	a[Mesh.ARRAY_NORMAL] = _v3(g.no)
	var co := _v3(g.co)
	var c := PackedColorArray()
	c.resize(co.size())
	for i in co.size():
		c[i] = _color(co[i].x, co[i].y, co[i].z)
	a[Mesh.ARRAY_COLOR] = c
	if g.uv is Array:
		var f := _fl(g.uv)
		var u := PackedVector2Array()
		u.resize(f.size() / 2)
		for i in u.size():
			u[i] = Vector2(f[i * 2], 1.0 - f[i * 2 + 1])
		a[Mesh.ARRAY_TEX_UV] = u
	var ix := _bytes(int(g.ix[0]), int(g.ix[1]) * 4).to_int32_array()
	for i in range(0, ix.size(), 3):   # Godot mira los triángulos al revés que three.js
		var t := ix[i + 1]
		ix[i + 1] = ix[i + 2]
		ix[i + 2] = t
	a[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, 0 if grande else Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES)
	return m


func _tex(id) -> Texture2D:
	return load("res://mundo/tex/t_%s.webp" % str(id))


func _material(m: Dictionary) -> ShaderMaterial:
	var k := str(m)
	if _mat.has(k):
		return _mat[k]
	var s := ShaderMaterial.new()
	var n := ""
	match m.t:
		"hoja", "mata":
			n = m.t
			s.set_shader_parameter("hojas", _tex("hoja"))
		"pasto", "agua", "rayo":
			n = m.t
		"mar":
			n = "agua"
			s.set_shader_parameter("hondo", Vector3(0.08, 0.38, 0.66))
			s.set_shader_parameter("claro", Vector3(0.45, 0.78, 0.96))
		"fach":
			n = "fachada"
			s.set_shader_parameter("tex", _tex(int(m.tex)))
			s.set_shader_parameter("mascara", _tex(int(m.mas)))
		_:
			if not m.luz:
				n = "plano"
			elif m.sinNiebla:
				n = "lejano"
			elif int(m.tex) < 0:
				n = "solido_doble" if m.ds else "solido"
			else:
				n = "detalle" if m.det else ("textura_doble" if m.ds else "textura")
				s.set_shader_parameter("tex", _tex(int(m.tex)))
			if m.det:
				s.set_shader_parameter("detalle", _tex("detalle"))
				s.set_shader_parameter("escala", m.det)
			if m.em is Array:
				s.set_shader_parameter("emite", Vector3(m.em[0], m.em[1], m.em[2]))
	s.shader = load("res://shaders/%s.gdshader" % n)
	if m.t == "agua" or m.t == "mar":
		s.render_priority = 1
	if m.has("po") and m.po:
		s.render_priority = 1
	_mat[k] = s
	return s


func _xf(e, o := 0) -> Transform3D:
	return Transform3D(Vector3(e[o], e[o + 1], e[o + 2]), Vector3(e[o + 4], e[o + 5], e[o + 6]), Vector3(e[o + 8], e[o + 9], e[o + 10]), Vector3(e[o + 12], e[o + 13], e[o + 14]))


## agrega una malla visible y, si da sombra, su doble que solo ve el sol
func _pon(raiz: Node3D, duenio: Node, n: GeometryInstance3D, mat: Material, da_sombra: bool, lejos: float) -> void:
	n.material_override = mat
	n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	n.gi_mode = GeometryInstance3D.GI_MODE_DISABLED
	if lejos > 0:
		n.visibility_range_end = lejos + 15.0
	raiz.add_child(n)
	n.owner = duenio
	if da_sombra:
		var s: GeometryInstance3D = n.duplicate()
		s.material_override = _sombra
		s.layers = 1 << 19
		s.visibility_range_end = 0
		raiz.add_child(s)
		s.owner = duenio


func _zona(z: String) -> void:
	var raiz := Node3D.new()
	raiz.name = z
	var vivos := {}
	var tri := 0
	for d in datos.mallas:
		if d.z != z:
			continue
		var mat := _material(d.mat)
		if d.has("inst"):
			if d.mat.t == "pasto" and z == "x":
				continue
			var mm := MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.use_colors = d.ic is Array
			mm.use_custom_data = d.det is Array
			if d.has("gid"):
				if not _geos.has(d.gid):
					_geos[d.gid] = _malla(d.g)
				mm.mesh = _geos[d.gid]
			else:
				mm.mesh = _malla(d.g)
			mm.instance_count = int(d.inst)
			var e := _fl(d.xf)
			var c := _fl(d.ic) if d.ic is Array else PackedFloat32Array()
			var det := _fl(d.det) if d.det is Array else PackedFloat32Array()
			var base := _xf(d.mw)
			var centro := Vector3.ZERO
			for i in mm.instance_count:
				centro += (base * _xf(e, i * 16)).origin / mm.instance_count
			for i in mm.instance_count:
				var x := base * _xf(e, i * 16)
				x.origin -= centro
				mm.set_instance_transform(i, x)
				if c.size():
					# el color del punto y el de cada copia se multiplican antes de volver a lineal: el tope se cuenta una vez
					mm.set_instance_color(i, Color(pow(c[i * 3], GAMA), pow(c[i * 3 + 1], GAMA), pow(c[i * 3 + 2], GAMA)))
				if det.size():
					mm.set_instance_custom_data(i, Color(det[i * 3], det[i * 3 + 1], det[i * 3 + 2]))
			var n := MultiMeshInstance3D.new()
			n.multimesh = mm
			n.position = centro
			if d.mat.t == "pasto":
				n.add_to_group("pasto", true)
			if d.mat.t == "rayo":
				n.extra_cull_margin = 25.0
			_pon(raiz, raiz, n, mat, bool(d.s), d.lejos)
			continue
		var padre: Node3D = raiz
		if d.get("vivo") is Array:
			var k := str(d.vivo[0], "_", d.vivo[1])
			if not vivos.has(k):
				var g := Node3D.new()
				g.name = k
				g.transform = _xf(d.xf)
				g.set_meta("vivo", d.vivo)
				raiz.add_child(g)
				g.owner = raiz
				vivos[k] = g
			padre = vivos[k]
			if d.cab is Array:
				var cab := padre.get_node_or_null("cabeza")
				if cab == null:
					cab = Node3D.new()
					cab.name = "cabeza"
					padre.add_child(cab)
					cab.owner = raiz
					cab.position = Vector3(d.cab[0], d.cab[1], d.cab[2])
				padre = cab
		var mi := MeshInstance3D.new()
		mi.mesh = _malla(d.g, z == "siempre" or d.mat.t in ["agua", "mar"])
		if padre.name == "cabeza":
			mi.position = -padre.position
		tri += int(d.g.ix[1]) / 3
		if d.get("vivo") is Array and d.vivo[0] == "fuego":
			var f := ShaderMaterial.new()
			f.shader = load("res://shaders/fuego.gdshader")
			mi.material_override = f
			padre.add_child(mi)
			mi.owner = raiz
			continue
		if d.get("cord", 0):
			mi.add_to_group("cordillera", true)   # en Talca se corre, para que también quede al oriente
		_pon(padre, raiz, mi, mat, bool(d.s), d.get("lejos", 0.0))
	var ps := PackedScene.new()
	ps.pack(raiz)
	var err := ResourceSaver.save(ps, "res://mundo/%s.scn" % z, ResourceSaver.FLAG_COMPRESS)
	print(z, " error=", err, " nodos=", raiz.get_child_count(), " triángulos=", tri, " KB=", FileAccess.get_file_as_bytes("res://mundo/%s.scn" % z).size() / 1024)
	raiz.free()


## alturas (centímetros, cada medio metro) y choques, comprimidos en un solo archivo por zona
func _choques() -> void:
	for z in datos.choq:
		var q: Dictionary = datos.choq[z]
		q["alturas"] = FileAccess.get_file_as_bytes("%s/alt_%s.bin" % [sale, z])
		q["paso"] = FileAccess.get_file_as_bytes("%s/paso_%s.bin" % [sale, z])
		var f := FileAccess.open_compressed("res://mundo/%s.choque" % z, FileAccess.WRITE, FileAccess.COMPRESSION_ZSTD)
		f.store_var(q)
		f.close()
	var f := FileAccess.open("res://mundo/lugares.json", FileAccess.WRITE)
	f.store_string(JSON.stringify({"aire": datos.aire, "sun": datos.sun, "vientos": datos.vientos, "vuelos": datos.vuelos, "humos": datos.humos, "sitios": datos.sitios, "orilla": datos.orilla, "mapas": datos.mapas}))
	f.close()
