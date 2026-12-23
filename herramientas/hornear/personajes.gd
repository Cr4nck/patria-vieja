extends SceneTree
## Convierte lo que sacó personajes.js (/tmp/hornear) en archivos de Godot dentro de godot/personajes/:
##   m/<nombre>.res   malla de cada vecino, rival o mito, con versiones livianas para verlo de lejos
##   c/<n>.webp       caras
##   tipos.res        huesos y animaciones según el arma (nada, filo, palo, arco, bolas, honda, con o sin escudo)
##   piezas.dat       ropa, pelo, cabezas, gorros y armas para vestir al jugador (ver vestuario.gd)
##   lista.json       qué malla, cara, alto y arma usa cada personaje, y los colores para elegir
const TOPE := 1.3
var sale := OS.get_environment("PV_SALE") if OS.get_environment("PV_SALE") != "" else "/tmp/hornear"
var bin: PackedByteArray


func _fl(r) -> PackedFloat32Array:
	return bin.slice(int(r[0]), int(r[0]) + int(r[1]) * 4).to_float32_array()


func _it(r) -> PackedInt32Array:
	return bin.slice(int(r[0]), int(r[0]) + int(r[1]) * 4).to_int32_array()


func _v3(r) -> PackedVector3Array:
	return bin.slice(int(r[0]), int(r[0]) + int(r[1]) * 4).to_vector3_array()


func _dar_vuelta(ix: PackedInt32Array) -> PackedInt32Array:
	for i in range(0, ix.size(), 3):
		var t := ix[i + 1]
		ix[i + 1] = ix[i + 2]
		ix[i + 2] = t
	return ix


func _guardado(x: float) -> float:
	return pow(clampf(x / TOPE, 0, 1), 1.0 / 2.2)


func _initialize() -> void:
	bin = FileAccess.get_file_as_bytes(sale + "/personajes.bin")
	var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(sale + "/personajes.json"))
	for c in ["m", "c"]:
		DirAccess.make_dir_recursive_absolute("res://personajes/" + c)
	var lista := {}
	var iguales := {}
	var total := 0
	for k in d.looks:
		var l: Dictionary = d.looks[k]
		var m := _malla(l.malla, l.mito != "" and l.mito != "cherufe")
		var h := hash(m)
		var n: String = k.to_lower().replace("ó", "o")
		if iguales.has(h):
			n = iguales[h]
		else:
			iguales[h] = n
			var im := ImporterMesh.new()
			im.add_surface(Mesh.PRIMITIVE_TRIANGLES, m, [], {}, null, "", Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES if l.mito != "" and l.mito != "cherufe" else 0)   # con huesos no se puede comprimir
			im.generate_lods(30.0, 60.0, [])
			var am := im.get_mesh()
			var ruta := "res://personajes/m/%s.res" % n
			ResourceSaver.save(am, ruta, ResourceSaver.FLAG_COMPRESS)
			total += FileAccess.get_file_as_bytes(ruta).size()
			print(n, " puntos ", m[0].size(), " tris ", m[Mesh.ARRAY_INDEX].size() / 3, " lods ", range(im.get_surface_lod_count(0)).map(func(i): return im.get_surface_lod_indices(0, i).size() / 3))
		lista[k] = {"malla": n, "h": l.h, "esc": snappedf(l.esc, 0.0001), "tipo": l.tipo, "mito": l.mito, "cara": int(l.get("cara", -1))}
	print("mallas KB ", total / 1024)
	_tipos(d)
	_piezas(d)
	var f := FileAccess.open("res://personajes/lista.json", FileAccess.WRITE)
	f.store_string(JSON.stringify({"personajes": lista, "colores": d.colores}))
	quit()


func _malla(g: Dictionary, quieta: bool) -> Array:
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = _v3(g.P)
	a[Mesh.ARRAY_NORMAL] = _v3(g.N)
	var c := _fl(g.C)
	var co := PackedColorArray()
	for i in c.size() / 4:
		co.append(Color(_guardado(c[i * 4]), _guardado(c[i * 4 + 1]), _guardado(c[i * 4 + 2]), c[i * 4 + 3]))
	a[Mesh.ARRAY_COLOR] = co
	if not quieta:
		var u := _fl(g.U)
		var uv := PackedVector2Array()
		for i in u.size() / 2:
			uv.append(Vector2(u[i * 2], u[i * 2 + 1]))
		a[Mesh.ARRAY_TEX_UV] = uv
		a[Mesh.ARRAY_BONES] = _it(g.B)
		a[Mesh.ARRAY_WEIGHTS] = _fl(g.W)
	a[Mesh.ARRAY_INDEX] = _dar_vuelta(_it(g.I))
	return a


func _tipos(d: Dictionary) -> void:
	var anims := []
	for q in d.anim:
		anims.append(q)
	var hechas := {}
	var r := Tipos.new()
	for t in d.tipos:
		var hs: Array = d.tipos[t].huesos
		var nombres := PackedStringArray()
		var padres := PackedInt32Array()
		var pos: Array[Transform3D] = []
		for h in hs:
			nombres.append(h.n)
			padres.append(int(h.p))
			var e: Array = h.m
			pos.append(Transform3D(Vector3(e[0], e[1], e[2]), Vector3(e[4], e[5], e[6]), Vector3(e[8], e[9], e[10]), Vector3(e[12], e[13], e[14])))
		var lib := AnimationLibrary.new()
		for n in d.tipos[t].clips:
			var id := int(d.tipos[t].clips[n])
			if not hechas.has(id):
				hechas[id] = _anim(anims[id], nombres, padres, pos)
			lib.add_animation(n, hechas[id])
		r.nombres[t] = nombres
		r.padres[t] = padres
		r.nace[t] = pos
		r.libs[t] = lib
	ResourceSaver.save(r, "res://personajes/tipos.res", ResourceSaver.FLAG_COMPRESS)
	print("tipos KB ", FileAccess.get_file_as_bytes("res://personajes/tipos.res").size() / 1024)


func _anim(q: Dictionary, nombres: PackedStringArray, padres: PackedInt32Array, nace: Array[Transform3D]) -> Animation:
	var a := Animation.new()
	a.length = q.dur
	a.loop_mode = Animation.LOOP_LINEAR if q.ciclo else Animation.LOOP_NONE
	var v := _fl(q.d)
	var nh := int(q.h)
	var nf := int(q.F)
	for h in nh:
		var local: Transform3D = nace[h] if padres[h] < 0 else nace[padres[h]].affine_inverse() * nace[h]
		var ps := []
		var rs := []
		var es := []
		var dp := 0.0
		var dr := 0.0
		var de := 0.0
		for f in nf:
			var o := (f * nh + h) * 10
			var p := Vector3(v[o], v[o + 1], v[o + 2])
			var r := Quaternion(v[o + 3], v[o + 4], v[o + 5], v[o + 6]).normalized()
			var e := Vector3(v[o + 7], v[o + 8], v[o + 9])
			ps.append(p)
			rs.append(r)
			es.append(e)
			dp = maxf(dp, p.distance_to(local.origin))
			dr = maxf(dr, r.angle_to(rs[0]))
			de = maxf(de, e.distance_to(local.basis.get_scale()))
		var camino := NodePath("E:" + nombres[h])
		# la posición y el giro siempre van en la cadera; en los demás, solo si se mueven
		if dp > 0.002:
			var t := a.add_track(Animation.TYPE_POSITION_3D)
			a.track_set_path(t, camino)
			for f in nf:
				a.position_track_insert_key(t, q.dur * f / (nf - 1), ps[f])
		var t2 := a.add_track(Animation.TYPE_ROTATION_3D)
		a.track_set_path(t2, camino)
		for f in (nf if dr > 0.002 else 1):
			a.rotation_track_insert_key(t2, q.dur * f / (nf - 1), rs[f])
		if de > 0.004:
			var t3 := a.add_track(Animation.TYPE_SCALE_3D)
			a.track_set_path(t3, camino)
			for f in nf:
				a.scale_track_insert_key(t3, q.dur * f / (nf - 1), es[f])
	a.optimize(0.004, 0.006, 3)
	return a


## Cada pieza va comprimida por su cuenta (así el celular solo abre las que usa): puntos de 1/8000, normales en bytes
## y una lista corta de colores, cada uno con el color elegido del que depende (ver vestuario.gd).
func _piezas(d: Dictionary) -> void:
	var indice := {}
	var todo := PackedByteArray()
	for k in d.piezas:
		var g: Dictionary = d.piezas[k]
		var o := {"args": PackedStringArray(g.args), "i": _cortos(_dar_vuelta(_it(g.I)))}
		var cab: bool = k.begins_with("cab ")
		if cab:   # todas las cabezas comparten triángulos y dibujo: se guardan una vez
			var base := "cab"
			if not indice.has(base):
				indice[base] = _meter(todo, {"i": o.i, "u": _medios(_fl(g.U))})
			o.erase("i")
		var p := _fl(g.P)
		var pp := PackedByteArray()
		pp.resize(p.size() * 2)
		for i in p.size():
			pp.encode_s16(i * 2, int(round(p[i] * 8000.0)))
		o.p = pp
		var n := _fl(g.N)
		var nn := PackedByteArray()
		nn.resize(n.size())
		for i in n.size():
			nn.encode_s8(i, int(round(n[i] * 127.0)))
		o.n = nn
		if not cab:
			var c := _fl(g.C)
			var vistos := {}
			var pal := PackedByteArray()
			var ci := PackedByteArray()
			for i in c.size() / 7:
				var q := PackedByteArray([255 if c[i * 7] < 0 else int(c[i * 7])])
				for j in 6:
					q.append(int(round(sqrt(clampf(c[i * 7 + 1 + j] / 2.0, 0, 1)) * 255.0)))
				if not vistos.has(q):
					vistos[q] = vistos.size()
					pal.append_array(q)
				ci.append(vistos[q] & 255)
				ci.append(vistos[q] >> 8)
			o.pal = pal
			o.ci = ci
		if g.has("B"):
			o.b = PackedByteArray(Array(_it(g.B)))
			o.w = PackedByteArray(Array(_fl(g.W)).map(func(x): return int(round(x * 255.0))))
		indice[k] = _meter(todo, o)
	var f := FileAccess.open("res://personajes/piezas.dat", FileAccess.WRITE)
	f.store_var(indice)
	f.store_buffer(todo)
	f.close()
	print("piezas ", indice.size(), " KB ", FileAccess.get_file_as_bytes("res://personajes/piezas.dat").size() / 1024)


func _meter(todo: PackedByteArray, o: Dictionary) -> Array:
	var b := var_to_bytes(o)
	var z := b.compress(FileAccess.COMPRESSION_ZSTD)
	var r := [todo.size(), z.size(), b.size()]
	todo.append_array(z)
	return r


func _medios(u: PackedFloat32Array) -> PackedByteArray:
	var uv := PackedByteArray()
	uv.resize(u.size() * 2)
	for i in u.size():
		uv.encode_u16(i * 2, int(round(clampf(u[i], 0, 1) * 65535.0)))
	return uv


func _cortos(ix: PackedInt32Array) -> PackedByteArray:
	var b := PackedByteArray()
	b.resize(ix.size() * 2)
	for i in ix.size():
		b.encode_u16(i * 2, ix[i])
	return b
