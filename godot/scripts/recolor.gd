class_name Recolor
## Cambia el color de la ropa de un modelo (igual que recolor() en la versión web):
## los píxeles de la textura cuyo tono cae en un rango toman el color nuevo, conservando luces y sombras.

static var _cache := {}


## reglas: [[ [tono_min, tono_max], Color ], ...]
static func aplicar(modelo: Node, reglas: Array) -> void:
	if reglas.is_empty():
		return
	for mi in modelo.find_children("*", "MeshInstance3D", true, false):
		var orig = mi.mesh.surface_get_material(0)
		if not (orig is StandardMaterial3D) or orig.albedo_texture == null:
			continue
		var clave := str(orig.albedo_texture.resource_path, orig.albedo_texture.get_rid(), reglas)
		if not _cache.has(clave):
			var mat: StandardMaterial3D = orig.duplicate()
			mat.albedo_texture = _teñir(orig.albedo_texture, reglas)
			_cache[clave] = mat
		mi.material_override = _cache[clave]


static func _teñir(tex: Texture2D, reglas: Array) -> Texture2D:
	var img := tex.get_image()
	if img == null:
		return tex
	if img.is_compressed():
		img.decompress()
	img = img.duplicate()
	img.clear_mipmaps()
	img.convert(Image.FORMAT_RGBA8)
	img.resize(256, 256, Image.INTERPOLATE_BILINEAR)
	var objetivos := []
	for r in reglas:
		objetivos.append([r[0][0], r[0][1], _a_hsl(r[1])])
	for y in 256:
		for x in 256:
			var c := img.get_pixel(x, y)
			var hsl := _a_hsl(c)
			if hsl.y < 0.18:
				continue
			for o in objetivos:
				if hsl.x >= o[0] and hsl.x <= o[1]:
					var t: Vector3 = o[2]
					var n := _de_hsl(t.x, minf(1.0, t.y * (0.6 + hsl.y * 0.6)), clampf(t.z + (hsl.z - 0.42) * 0.85 + 0.1, 0.0, 1.0))
					n.a = c.a
					img.set_pixel(x, y, n)
					break
	img.generate_mipmaps()
	return ImageTexture.create_from_image(img)


static func _a_hsl(c: Color) -> Vector3:
	var mx := maxf(c.r, maxf(c.g, c.b))
	var mn := minf(c.r, minf(c.g, c.b))
	var l := (mx + mn) / 2.0
	var h := 0.0
	var s := 0.0
	if mx != mn:
		var d := mx - mn
		s = d / (2.0 - mx - mn) if l > 0.5 else d / (mx + mn)
		if mx == c.r:
			h = (c.g - c.b) / d + (6.0 if c.g < c.b else 0.0)
		elif mx == c.g:
			h = (c.b - c.r) / d + 2.0
		else:
			h = (c.r - c.g) / d + 4.0
		h /= 6.0
	return Vector3(h, s, l)


static func _de_hsl(h: float, s: float, l: float) -> Color:
	if s == 0.0:
		return Color(l, l, l)
	var q := l * (1.0 + s) if l < 0.5 else l + s - l * s
	var p := 2.0 * l - q
	return Color(_canal(p, q, h + 1.0 / 3.0), _canal(p, q, h), _canal(p, q, h - 1.0 / 3.0))


static func _canal(p: float, q: float, t: float) -> float:
	t = fposmod(t, 1.0)
	if t < 1.0 / 6.0:
		return p + (q - p) * 6.0 * t
	if t < 0.5:
		return q
	if t < 2.0 / 3.0:
		return p + (q - p) * (2.0 / 3.0 - t) * 6.0
	return p
