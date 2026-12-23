class_name Vestuario
## Viste al jugador con las piezas de personajes/piezas.dat, según bando, clase, género, armadura, arma y aspecto elegido.
## Es la misma receta de la web (web/parts/c9_elegibles.js): ropa_de = ropaL, gorro_de = gorroL, receta = lisoDe.
## Cada punto de una pieza sabe de qué color elegido depende: color final = elegido × A + B.

const ESC_BANDO := {"patriotas": "patriotas", "realistas": "realistas", "mapuche": "mapuche"}
const ORO := 0xe6b548
const MAX := {"x": 2, "p": 8, "h": 11, "c": 7, "o": 6, "b": 3, "g": 4, "t": 11, "e": 3, "w": 3, "r": 5, "j": 6, "q": 5, "n": 5, "m": 6, "d": 5}

static var _indice := {}
static var _inicio := 0
static var _abiertas := {}
static var _mallas := {}
static var _col: Dictionary


## Colores y nombres para elegir, sacados de la web.
static func colores() -> Dictionary:
	if _col.is_empty():
		_col = Persona.lista().colores
	return _col


## Deja solo números conocidos: sirve para partidas antiguas y para lo que mandan otros jugadores (limpiaAp en la web).
static func limpiar(a) -> Dictionary:
	var o := {}
	for k in MAX:
		var v = a.get(k, 0) if a is Dictionary else 0
		o[k] = int(v) if (v is int or v is float) and is_finite(float(v)) and float(v) == floorf(float(v)) and v >= 0 and v < MAX[k] else 0
	return o


static func base(bando: String, gen: String, x: int) -> Dictionary:
	var c := colores()
	if gen != "f" and x > 0:
		return c.LISTOS[x]
	return c.BASE[("mapuche_" if bando == "mapuche" else "criollo_") + ("f" if gen == "f" else "m")]


static func _tono(c: int, k: float) -> int:
	var l := Color.hex((c << 8) | 0xff).srgb_to_linear()
	l = l.lerp(Color.WHITE, k) if k > 0 else Color(l.r * (1 + k), l.g * (1 + k), l.b * (1 + k))
	return l.linear_to_srgb().to_rgba32() >> 8


static func _ropa_inicial(bando: String, clase: String, f: bool) -> Array:
	var R := bando == "realistas"
	var W := [["piel", {"brazo": 0 if f else 1, "pierna": 0 if f else 1}]]
	var ojota := ["ojota_tiras", {"c": 0x8a5a38, "c2": 0x5a3626}]
	if bando == "mapuche" and not f:
		W += [["camisa", {"c": 0xf1e6cd, "c2": 0xfbf4e2, "manga": "nada", "escote": 0}], ["pantalon_suelto", {"c": 0x423d42, "c2": 0x342f34}], ojota, ["makun_gris", {"c": 0x98938c, "c2": 0x4a4440, "c3": 0xe9e1cf, "largo": 1.5}]]
	elif bando == "mapuche":
		W += [["camisa_lino", {"c": 0xf1e6cd, "c2": 0xfbf4e2, "manga": "puno", "cuello": "bajo", "caida": 0}], ["kupam_blusa", {"c": 0x35323a}], ["trapelakucha", {}], ["ikulla_larga", {"c": 0x333a5c}], ojota]
	elif f:
		W += [["camisa_lino", {"c": 0xf1e6cd, "c2": 0xfbf4e2, "manga": "puno", "cuello": "bajo"}], ["falda_larga", {"c": 0x8a5c40}], ["faja_ancha", {"c": 0xd9982e if R else 0x2f6fb5}], ["botin_cordon", {"c": 0x8a5230, "c2": 0x3e241a}]]
	else:
		W += [["camisa_lino", {"c": 0xf1e6cd, "c2": 0xfbf4e2}], ["pantalon_suelto", {"c": 0x7d5c42, "c2": 0x694a34}], ["faja_ancha", {"c": 0xd9982e if R else 0xc8353c}], ojota]
	if clase == "hierbatero":
		W.append(["canasto", {"e": 0.075 if bando == "mapuche" else 0.04}])
	return W


static func _ropa_arquero(bando: String, clase: String) -> Array:
	var W := [["piel", {"brazo": 1, "pierna": 1}], ["camisa", {"c": 0x39465a, "c2": 0x4a5a72, "escote": 1}], ["pantalon_suelto", {"c": 0x7d5c42, "c2": 0x694a34}], ["coleto", {"c": 0x9a6438, "c2": 0x6a4026}],
		["faja_ancha", {"c": 0xd9982e if bando == "realistas" else 0xc8353c}], ["munequera", {"c": 0x7a4a2c, "c2": 0x4a2a1c}], ["botin_cordon", {"c": 0x7a4a2c, "c2": 0x3e241a}]]
	if clase == "hierbatero":
		W.append(["canasto", {"e": 0.05}])
	return W


static func ropa_de(bando: String, clase: String, gen: String, arma: String, tela: int, x: int) -> Array:
	if arma == "makun_p" or arma == "manta_t":
		arma = "poncho"   # los premios de Arauco y Talca se ven como la manta gruesa
	var f := gen == "f"
	var M := bando == "mapuche"
	var R := bando == "realistas"
	if arma == "ropa" and tela == 0:
		return _ropa_arquero(bando, clase) if x > 0 and not f and not M else _ropa_inicial(bando, clase, f)
	var mil := arma == "casaca" or arma == "coraza"
	const LINO := 0xf3ead6
	const LINO2 := 0xfffaf0
	const CU := 0x5a3626
	const CU2 := 0x8c5a38
	var canasto := ["canasto", {"e": 0.075 if arma == "coraza" else (0.04 if mil or arma == "cuero" else 0.03)}]
	var W := []
	if M:
		var c: int = tela if tela else {"guerrero": 0x2f6f9f, "cazador": 0xb5344a, "hierbatero": 0x4f8a4a}[clase]
		if f:
			W += [["piel", {"brazo": 2}], ["kupam", {"c": 0x33303c, "borde": c}]]
			if arma == "poncho":
				W.append(["poncho", {"c": c, "c2": 0x33303c, "dibujo": "cruces", "largo": 0.85}])
			elif arma == "ropa":
				W.append(["ikulla", {"c": c, "borde": 0xf0c95a}])
			if arma == "cuero" or arma == "casaca":
				W.append(["coleto", {"c": 0x9a6a40, "c2": 0x6a4428}])
			if arma == "coraza":
				W.append(["coraza", {"c": 0x7a4e30, "borde": 0xc9d2da}])
			W += [["plata", {}], ["calzado", {"c": CU, "c2": CU2, "tipo": "ojota"}]]
		else:
			W += [["piel", {"brazo": 2}], ["camisa", {"c": 0xe9dcc0, "c2": 0xf6ecd4, "manga": "nada", "escote": 0}], ["pantalon", {"c": 0x4a3a3c, "c2": 0x34282c}], ["calzado", {"c": CU, "c2": CU2, "tipo": "ojota"}]]
			if arma == "cuero" or arma == "casaca":
				W += [["coleto", {"c": 0x9a6a40, "c2": 0x6a4428}], ["faja", {"c": c, "c2": 0xf6f0e0}]]
			elif arma == "coraza":
				W += [["coraza", {"c": 0x7a4e30, "borde": 0xc9d2da}], ["faja", {"c": c, "c2": 0xf6f0e0}]]
			else:
				var p := arma == "poncho"
				W += [["faja", {"c": 0xb3262f, "c2": 0xf6f0e0}], ["poncho", {"c": _tono(c, -0.35) if p else c, "c2": 0xf0b84a if p else 0xb3262f, "dibujo": "cruces", "largo": 1.15 if p else 1}]]
		if clase == "hierbatero":
			W.append(canasto)
		return W
	var c: int = tela if tela else ((0x2c55b4 if mil else 0xb8323e) if R else 0x2f6fb5)
	var pm: int = (_tono(tela, -0.15) if tela else 0x274a9c) if R else 0xf0ead8
	var o: int = 0xf0c04a if R else 0xf0c95a
	var fa: int = 0xe0a030 if R else 0xc8353c
	W.append(["piel", {"brazo": 0 if mil else 1, "pierna": 1 if not f and not mil else 0}])
	if f:
		W += [["camisa", {"c": LINO, "c2": LINO2, "manga": "larga" if mil else "arremangada"}], ["falda", {"c": (pm if R else LINO) if mil else _tono(c, -0.12), "c2": _tono(c, -0.4), "franja": o}], ["calzado", {"c": CU, "c2": CU2}]]
		if not mil:
			W.append(["corpino", {"c": _tono(c, -0.45), "borde": o}])
		if arma == "ropa" and clase != "guerrero":
			W.append(["delantal", {"c": LINO2, "c2": c}])
	else:
		W += [["camisa", {"c": LINO, "c2": LINO2, "manga": "larga" if mil else "arremangada", "escote": 0 if mil else 1}], ["pantalon", {"c": pm if mil else 0x8a5a3c, "c2": pm if mil and R else 0x6e4430, "largo": "metido" if mil else "corto"}],
			["calzado", {"c": 0x34282a if mil else CU, "c2": 0x5a3626 if mil else CU2, "tipo": "bota" if mil else "botin"}]]
	if arma == "ropa" and not f and clase != "hierbatero":
		W.append(["chaleco", {"c": c, "borde": o}])
	if arma == "cuero" or (arma == "ropa" and not f):
		W.append(["faja", {"c": fa, "c2": 0xf3e3c0, "caida": 0 if f else 1}])
	if clase == "hierbatero" and not mil and arma != "poncho":
		W.append(["panuelo", {"c": c, "c2": o}])
	if arma == "poncho":
		W.append(["poncho", {"c": c, "c2": o, "dibujo": "listas"}])
	if arma == "cuero":
		W.append(["coleto", {"c": 0x9a6438, "c2": 0x6a4026}])
	if mil:
		W.append(["casaca", {"c": c, "vivos": 0xc0392f if R else 0xd8433c, "peto": 0 if R else 1, "charreteras": 0xe6b548 if clase == "guerrero" else 0}])
		W.append(["coraza", {"c": 0xb9c7d2, "borde": 0xe6b548}] if arma == "coraza" else ["correaje", {}])
		W.append(["cinturon", {"c": 0x34282a, "e": 0.05 if arma == "coraza" else 0.03}])
	if clase == "hierbatero":
		W.append(canasto)
	return W


## [nombre de la pieza, colores] o [] si va sin gorro.
static func gorro_de(bando: String, clase: String, gen: String, arma: String, g: int, tela: int, h: String, x: int) -> Array:
	var R := bando == "realistas"
	var f := gen == "f"
	var op: String = colores().GORRAS["mapuche" if bando == "mapuche" else "criollo"][g][0]
	if op == "nada":
		return []
	if bando == "mapuche":
		var an: float = {"lado": 1.06, "melena": 1.06, "melena_suelta": 1.14, "parado": 1.0, "chasquilla": 1.17, "trenzas_largas": 1.05, "corto": 1.08, "rulos": 1.12}.get(h, 1.02)
		var n := "trarilonko_plata" if op == "trariplata" or (op == "" and f) else ("trarilonko" if tela else "trarilonko_tejido")
		return ["gorro %s %s_" % [n, _num(an)], {}]
	var c: int = tela if tela else (0xb8323e if R else 0x2f6fb5)
	var c2: int = 0xf0c04a if R else 0xf0c95a
	if op != "":
		return ["gorro %s _%s" % [op, bando], {"c": c, "c2": c2}]
	if (arma == "casaca" or arma == "coraza") and clase == "guerrero":
		return ["gorro %s _%s" % ["chaco" if R else "birretina", bando], {"c": c, "c2": ORO, "pluma": 0xf0c04a if R else 0xf6f2ea, "pluma2": 0xd22c34 if R else 0x4a86ea}]
	if clase == "cazador" and not f and x == 0 and (arma != "ropa" or tela):
		return ["gorro bonete _" + bando, {"c": c, "c2": c2}]
	return []


## El personaje completo: qué piezas lleva, de qué colores, y los datos de la cara.
static func receta(d: Dictionary) -> Dictionary:
	var ap := limpiar(d.get("ap", {}))
	var C := colores()
	var gen: String = d.get("genero", "m")
	var bando: String = d.get("bando", "patriotas")
	var clase: String = d.get("clase", "guerrero")
	var armadura: String = d.get("armadura", "ropa")
	var B := base(bando, gen, ap.x)
	var f := 1 if gen == "f" else 0
	var piel := int(C.PIELES[ap.p]) if ap.p else int(B.piel)
	var pelo := int(C.PELOS[ap.c]) if ap.c else int(B.pelo)
	var tela := int(C.TELAS[ap.t]) if ap.t else 0
	var h: String = C.PEINADOS[ap.h][0] if ap.h else B.h
	var cara := {"piel": piel, "pelo": pelo, "ojos": int(C.OJOS[ap.o]) if ap.o else int(B.ojos), "d": ap.d, "mujer": f}
	for k in ["r", "j", "q", "n", "m"]:
		cara[k] = ap[k] if ap[k] else int(B.cara.get(k, 0))
	if ap.m == 0 and B.cara.has("ms"):
		cara.ms = B.cara.ms
	var P := []
	if not d.get("solo_cabeza", false):
		for q in ropa_de(bando, clase, gen, armadura, tela, ap.x):
			var col := {"piel": piel}
			if q[0] == "piel":
				col.c = piel
			for k in q[1]:
				if q[1][k] is int and (q[1][k] >= 4096 or k in ["c", "c2", "c3"]):
					col[k] = q[1][k]
			P.append([clave_prenda(q[0], q[1], f, float(C.ANCHO[ap.w])), col, false])
	P.append(["cab %d %d m%d" % [cara.r, cara.n, f], {}, true])
	P.append(["orejas", {"piel": piel}, true])
	var g := [] if d.get("sin_gorro", false) else gorro_de(bando, clase, gen, armadura, ap.g, tela, h, ap.x)
	var bajo := 0 if g.is_empty() or "trarilonko" in g[0] else 1
	P.append(["pelo %s m%d b%d" % [h, f, bajo], {"pelo": pelo}, true])
	if not f and ap.b:
		P.append(["barba %s %d %d" % [C.BARBAS[ap.b][0], cara.r, cara.n], {"pelo": pelo}, true])
	if f and bando == "mapuche":
		P.append(["aros", {}, false])
	if not g.is_empty():
		P.append([g[0], g[1], true])
	if not d.get("solo_cabeza", false):
		if d.get("arma", "") != "":
			P.append(["arma " + d.arma + (" fino" if d.get("fino", false) else ""), {}, false])
		if d.get("escudo", "") != "":
			P.append(["escudo " + d.escudo, {}, false])
	if d.get("solo_arma", false):
		P = P.filter(func(q): return q[0].begins_with("arma "))
	return {"piezas": P, "cara": cara, "h": (1.8 if f else 1.84) * float(C.ESTATURA[ap.e])}


static func _num(x) -> String:
	if x is String:
		return x
	var v := snappedf(float(x), 0.001)
	return str(int(v)) if v == floorf(v) else str(v)


## Mismo nombre que arma personajes.js: prenda, medidas y qué colores recibe.
static func clave_prenda(n: String, o: Dictionary, mujer: int, ancho: float) -> String:
	var fijo := []
	var args := []
	for k in o:
		if o[k] is int and (o[k] >= 4096 or k in ["c", "c2", "c3"]):
			args.append(k)
		else:
			fijo.append(k)
	fijo.sort()
	args.sort()
	var t := PackedStringArray()
	for k in fijo:
		t.append("%s=%s" % [k, _num(o[k])])
	for a in args:
		if a != "c":
			t.append("#" + a)
	return "prenda %s %s m%d a%s" % [n, ",".join(t), mujer, _num(ancho)]


static func _pieza(k: String) -> Dictionary:
	if _abiertas.has(k):
		return _abiertas[k]
	var f := FileAccess.open("res://personajes/piezas.dat", FileAccess.READ)
	if _indice.is_empty():
		_indice = f.get_var()
		_inicio = f.get_position()
	if not _indice.has(k):
		push_warning("Falta la pieza " + k)
		return {}
	var r: Array = _indice[k]
	f.seek(_inicio + r[0])
	var o: Dictionary = bytes_to_var(f.get_buffer(r[1]).decompress(r[2], FileAccess.COMPRESSION_ZSTD))
	if o.has("p"):
		var b: PackedByteArray = o.p
		var v := PackedVector3Array()
		v.resize(b.size() / 6)
		for i in v.size():
			v[i] = Vector3(b.decode_s16(i * 6), b.decode_s16(i * 6 + 2), b.decode_s16(i * 6 + 4)) / 8000.0
		o.p = v
		b = o.n
		var n := PackedVector3Array()
		n.resize(b.size() / 3)
		for i in n.size():
			n[i] = Vector3(b.decode_s8(i * 3), b.decode_s8(i * 3 + 1), b.decode_s8(i * 3 + 2)) / 127.0
		o.n = n
	if o.has("i"):
		o.i = _enteros(o.i)
	if o.has("ci"):
		o.ci = _enteros(o.ci)
	if o.has("u"):
		var u := PackedVector2Array()
		var b: PackedByteArray = o.u
		u.resize(b.size() / 4)
		for i in u.size():
			u[i] = Vector2(b.decode_u16(i * 4), b.decode_u16(i * 4 + 2)) / 65535.0
		o.u = u
	if o.has("b"):
		o.b = PackedInt32Array(Array(o.b))
		var w := PackedFloat32Array()
		w.resize(o.w.size())
		for i in w.size():
			w[i] = o.w[i] / 255.0
		o.w = w
	if _abiertas.size() > 40:
		_abiertas.clear()
	_abiertas[k] = o
	return o


static func _enteros(b: PackedByteArray) -> PackedInt32Array:
	var r := PackedInt32Array()
	r.resize(b.size() / 2)
	for i in r.size():
		r[i] = b.decode_u16(i * 2)
	return r


static func _pintar(o: Dictionary, col: Dictionary) -> PackedColorArray:
	var pal := []
	var b: PackedByteArray = o.pal
	for i in b.size() / 7:
		var c := Color.WHITE
		if b[i * 7] != 255:
			c = Color.hex((int(col.get(o.args[b[i * 7]], 0x808080)) << 8) | 0xff).srgb_to_linear()
		var q := Color()
		for j in 3:
			var A := pow(b[i * 7 + 1 + j] / 255.0, 2.0) * 2.0 if b[i * 7] != 255 else 0.0
			q[j] = pow(clampf((c[j] * A + pow(b[i * 7 + 4 + j] / 255.0, 2.0) * 2.0) / 1.3, 0.0, 1.0), 1.0 / 2.2)
		q.a = 1.0
		pal.append(q)
	var r := PackedColorArray()
	r.resize(o.ci.size())
	var ci: PackedInt32Array = o.ci
	for i in ci.size():
		r[i] = pal[ci[i]]
	return r


## Junta las piezas en una sola malla con los huesos de Tipos.
static func malla(r: Dictionary) -> ArrayMesh:
	var clave := str(r.piezas)
	if _mallas.has(clave):
		return _mallas[clave]
	var V := PackedVector3Array()
	var N := PackedVector3Array()
	var C := PackedColorArray()
	var U := PackedVector2Array()
	var B := PackedInt32Array()
	var W := PackedFloat32Array()
	var I := PackedInt32Array()
	var tipos := Persona.tipos()
	var cabeza: int = tipos.nombres.nada.find("head")
	var K := 1.1
	var en_cabeza: Transform3D = tipos.nace.nada[cabeza] * Transform3D(Basis.from_scale(Vector3.ONE * K), Vector3(0, -0.045, 0.012))
	for q in r.piezas:
		var es_cab: bool = q[0].begins_with("cab ")
		var o := _pieza(q[0])
		if o.is_empty():
			continue
		var n0 := V.size()
		var n: int = o.p.size()
		if q[2]:
			V.append_array(en_cabeza * (o.p as PackedVector3Array))
			N.append_array(Transform3D(tipos.nace.nada[cabeza].basis.orthonormalized(), Vector3.ZERO) * (o.n as PackedVector3Array))
		else:
			V.append_array(o.p)
			N.append_array(o.n)
		var ix: PackedInt32Array
		if es_cab:
			var comun := _pieza("cab")
			ix = comun.i.duplicate()
			U.append_array(comun.u)
			var blanco := PackedColorArray()
			blanco.resize(n)
			blanco.fill(Color.WHITE)
			C.append_array(blanco)
		else:
			ix = o.i.duplicate()
			var sin_cara := PackedVector2Array()
			sin_cara.resize(n)
			sin_cara.fill(Vector2(-1, -1))
			U.append_array(sin_cara)
			C.append_array(_pintar(o, q[1]))
		if o.has("b"):
			B.append_array(o.b)
			W.append_array(o.w)
		else:
			var b := PackedInt32Array()
			var w := PackedFloat32Array()
			b.resize(n * 4)
			w.resize(n * 4)
			for i in n:
				b[i * 4] = cabeza
				w[i * 4] = 1.0
			B.append_array(b)
			W.append_array(w)
		for i in ix.size():
			ix[i] += n0
		I.append_array(ix)
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	a[Mesh.ARRAY_VERTEX] = V
	a[Mesh.ARRAY_NORMAL] = N
	a[Mesh.ARRAY_COLOR] = C
	a[Mesh.ARRAY_TEX_UV] = U
	a[Mesh.ARRAY_BONES] = B
	a[Mesh.ARRAY_WEIGHTS] = W
	a[Mesh.ARRAY_INDEX] = I
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	if _mallas.size() > 12:
		_mallas.clear()
	_mallas[clave] = m
	return m
