extends SceneTree
## Convierte /tmp/hornear/mirador.bin en godot/mundo/mirador.res (ver mirador.js).
func _initialize() -> void:
	var sale := OS.get_environment("PV_SALE") if OS.get_environment("PV_SALE") != "" else "/tmp/hornear"
	var b := FileAccess.get_file_as_bytes(sale + "/mirador.bin")
	var n := b.decode_s32(0)
	var t := b.decode_s32(4)
	var a := []
	a.resize(Mesh.ARRAY_MAX)
	var d := 8
	a[Mesh.ARRAY_VERTEX] = b.slice(d, d + n * 12).to_vector3_array()
	d += n * 12
	a[Mesh.ARRAY_NORMAL] = b.slice(d, d + n * 12).to_vector3_array()
	d += n * 12
	var c := b.slice(d, d + n * 16).to_float32_array()
	d += n * 16
	var col := PackedColorArray()
	for i in n:
		col.append(Color(pow(minf(c[i * 4] / 1.3, 1), 1 / 2.2), pow(minf(c[i * 4 + 1] / 1.3, 1), 1 / 2.2), pow(minf(c[i * 4 + 2] / 1.3, 1), 1 / 2.2), c[i * 4 + 3]))
	a[Mesh.ARRAY_COLOR] = col
	var ix := b.slice(d, d + t * 4).to_int32_array()
	for i in range(0, t, 3):
		var q := ix[i + 1]
		ix[i + 1] = ix[i + 2]
		ix[i + 2] = q
	a[Mesh.ARRAY_INDEX] = ix
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES)
	print(ResourceSaver.save(m, "res://mundo/mirador.res", ResourceSaver.FLAG_COMPRESS), " puntos ", n)
	quit()
