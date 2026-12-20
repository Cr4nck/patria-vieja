extends CanvasLayer
## Minimapa (arriba a la derecha) y mapa grande (tecla M o tocando el minimapa), como en la web.
## Muestra al jugador, el objetivo de la misión, los «!», las fichas y los faroles.
## En el mapa grande, tocar un farol encendido te lleva hasta él (viaje rápido).

const X0 := -340.0
const Z0 := -360.0
const LADO := 700.0      # metros que cubre la imagen del mapa
const RES := 2.0         # metros por píxel

var main
var tex: ImageTexture
var regiones: Array = []          # Santiago y el Wallmapu: {x0, z0, lado, res, tex, titulo}
var mini: Control
var grande: Control
var _btn_mapa: Button
var _faroles_pantalla: Array = []   # [{id, pos}] en el mapa grande


func iniciar(m) -> void:
	main = m
	layer = 3
	process_mode = Node.PROCESS_MODE_ALWAYS
	tex = ImageTexture.create_from_image(_dibujar_base())
	regiones.append({"x0": X0, "z0": Z0, "lado": LADO, "res": RES, "tex": tex, "titulo": "Santiago, 1810"})
	var s = main.sur
	regiones.append({"x0": s.CENTRO.x - s.LADO * 0.5, "z0": s.CENTRO.y - s.LADO * 0.5, "lado": s.LADO, "res": s.LADO / s.PIX,
		"tex": ImageTexture.create_from_image(s.imagen_mapa), "titulo": "Wallmapu, al sur del Biobío"})
	mini = Control.new()
	mini.custom_minimum_size = Vector2(170, 170)
	mini.size = Vector2(170, 170)
	mini.anchor_left = 1.0
	mini.anchor_right = 1.0
	mini.offset_left = -182
	mini.offset_right = -12
	mini.offset_top = 56
	mini.offset_bottom = 226
	mini.draw.connect(_dibujar_mini)
	mini.gui_input.connect(func(e):
		if (e is InputEventMouseButton and e.pressed) or (e is InputEventScreenTouch and e.pressed):
			abrir(true))
	add_child(mini)
	main.ui.registrar_boton(mini)
	# en celular vertical no hay espacio para el minimapa: se usa un botón
	_btn_mapa = Button.new()
	_btn_mapa.text = "Mapa"
	_btn_mapa.add_theme_font_size_override("font_size", 18)
	_btn_mapa.focus_mode = Control.FOCUS_NONE
	_btn_mapa.anchor_left = 1.0
	_btn_mapa.anchor_right = 1.0
	_btn_mapa.offset_left = -222
	_btn_mapa.offset_right = -122
	_btn_mapa.offset_top = 8
	_btn_mapa.offset_bottom = 48
	_btn_mapa.pressed.connect(func(): abrir(true))
	add_child(_btn_mapa)
	main.ui.registrar_boton(_btn_mapa)
	grande = Control.new()
	grande.set_anchors_preset(Control.PRESET_FULL_RECT)
	grande.mouse_filter = Control.MOUSE_FILTER_STOP
	grande.draw.connect(_dibujar_grande)
	grande.gui_input.connect(_toque_grande)
	grande.visible = false
	add_child(grande)


## Región del mapa donde está el jugador.
func region() -> Dictionary:
	return regiones[1] if Sur.en_sur(main.jugador.global_position.z) else regiones[0]


func vertical() -> bool:
	var v := get_viewport().get_visible_rect().size
	return v.y > v.x


func abrir(si: bool) -> void:
	grande.visible = si
	get_tree().paused = si
	grande.queue_redraw()


func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo and e.physical_keycode == KEY_M:
		if main.ui.dialogo_abierto() and not grande.visible:
			return
		abrir(not grande.visible)
		get_viewport().set_input_as_handled()
	elif grande.visible and e.is_action_pressed("ui_cancel"):
		abrir(false)
		get_viewport().set_input_as_handled()


func _process(_dt: float) -> void:
	if main == null or main.jugador == null:
		return
	var v := vertical()
	mini.visible = not v and not grande.visible
	_btn_mapa.visible = v and not grande.visible
	if mini.visible:
		mini.queue_redraw()


# ---------------------------------------------------------------- imagen base

func _dibujar_base() -> Image:
	var n := int(LADO / RES)
	var img := Image.create(n, n, false, Image.FORMAT_RGBA8)
	for j in n:
		for i in n:
			var x := X0 + i * RES
			var z := Z0 + j * RES
			var h: float = main.altura(x, z)
			var c: Color = main._color_suelo(x, z, h)
			if z > main.RIO.z0 and z < main.RIO.z1 and h < -0.5:
				c = Color(0.32, 0.55, 0.68)
			img.set_pixel(i, j, c)
	# edificios
	for b in main.huellas:
		var cx: float = b[0]
		var cz: float = b[1]
		var ancho: float = b[2]
		var fondo: float = b[3]
		if absf(fposmod(b[4], PI)) > 0.3 and absf(fposmod(b[4], PI) - PI) > 0.3:
			var t := ancho
			ancho = fondo
			fondo = t
		var x0 := int((cx - ancho * 0.5 - X0) / RES)
		var x1 := int((cx + ancho * 0.5 - X0) / RES)
		var z0 := int((cz - fondo * 0.5 - Z0) / RES)
		var z1 := int((cz + fondo * 0.5 - Z0) / RES)
		for j in range(maxi(z0, 0), mini(z1 + 1, n)):
			for i in range(maxi(x0, 0), mini(x1 + 1, n)):
				img.set_pixel(i, j, Color(0.80, 0.48, 0.36))
	return img


# ---------------------------------------------------------------- dibujo

## Pasa una posición del mundo (x, z) a un punto en un rectángulo de pantalla que muestra [o, o + metros].
func _a_pantalla(x: float, z: float, r: Rect2, o: Vector2, metros: float) -> Vector2:
	return r.position + (Vector2(x, z) - o) / metros * r.size.x


func _marcas(c: Control, r: Rect2, o: Vector2, metros: float, grande_: bool) -> void:
	var h = main.historia
	var esc := 1.5 if grande_ else 1.0
	# fichas por encontrar
	for f in h.fichas:
		var p := _a_pantalla(f.x, f.z, r, o, metros)
		if r.has_point(p):
			c.draw_circle(p, 3.5 * esc, Color(0.55, 0.85, 1.0))
	for it in h.items:
		var p := _a_pantalla(it.x, it.z, r, o, metros)
		if r.has_point(p):
			c.draw_circle(p, 3.0 * esc, Color(0.35, 0.7, 1.0))
	# cofres sin abrir
	for cf in main.extras.cofres:
		if cf.abierto:
			continue
		var p := _a_pantalla(cf.x, cf.z, r, o, metros)
		if r.has_point(p):
			c.draw_rect(Rect2(p - Vector2(3, 3) * esc, Vector2(6, 6) * esc), Color(0.95, 0.72, 0.3))
	# encargos «Se busca» pendientes: estrella dorada
	for b in Datos.ENCARGOS:
		if Partida.encargos.has(b.id):
			continue
		var p := _a_pantalla(float(b.pos[0]), float(b.pos[1]), r, o, metros)
		if r.has_point(p):
			var pts := PackedVector2Array()
			for k in 10:
				var rr := (7.0 if k % 2 == 0 else 3.0) * esc
				var a := -PI / 2 + k * PI / 5
				pts.append(p + Vector2(cos(a), sin(a)) * rr)
			c.draw_colored_polygon(pts, Color(1, 0.82, 0.25))
			pts.append(pts[0])
			c.draw_polyline(pts, Color(0, 0, 0, 0.8), 1.2)
	# mitos (jefes de mundo): círculo morado con corona
	for rv in main.combate.rivales:
		if not is_instance_valid(rv) or rv.mito.is_empty() or rv.estado == "down":
			continue
		var p := _a_pantalla(rv.global_position.x, rv.global_position.z, r, o, metros)
		if r.has_point(p):
			var s := 6.0 * esc
			c.draw_circle(p, s + 1.5, Color(0, 0, 0, 0.8))
			c.draw_circle(p, s, Color(0.6, 0.45, 1.0))
			c.draw_colored_polygon(PackedVector2Array([p + Vector2(-s * 0.7, s * 0.3), p + Vector2(-s * 0.7, -s * 0.4), p + Vector2(-s * 0.35, 0), p + Vector2(0, -s * 0.6), p + Vector2(s * 0.35, 0), p + Vector2(s * 0.7, -s * 0.4), p + Vector2(s * 0.7, s * 0.3)]), Color(1, 0.85, 0.3))
	# faroles
	_faroles_pantalla.clear()
	for fa in main.FAROLES:
		var p := _a_pantalla(fa.x, fa.z, r, o, metros)
		if not r.has_point(p):
			continue
		var encendido: bool = Partida.faroles.has(fa.id)
		c.draw_circle(p, 5.0 * esc, Color(1.0, 0.65, 0.2) if encendido else Color(0.35, 0.35, 0.35))
		c.draw_arc(p, 5.0 * esc, 0, TAU, 16, Color(0, 0, 0, 0.6), 1.5)
		if grande_:
			_faroles_pantalla.append({"id": fa.id, "pos": p, "nombre": fa.nombre, "encendido": encendido})
	# personajes con «!»
	for id in h.npcs:
		var nd = h.npcs[id]
		if not nd.marca.visible:
			continue
		var pos: Vector3 = nd.nodo.global_position
		var p := _a_pantalla(pos.x, pos.z, r, o, metros)
		if r.has_point(p):
			c.draw_circle(p, 5.0 * esc, nd.marca.modulate)
			c.draw_arc(p, 5.0 * esc, 0, TAU, 16, Color(0, 0, 0, 0.7), 1.5)
	# objetivo de la misión
	var obj = h.objetivo()
	if obj != null:
		var p := _a_pantalla(obj.x, obj.y, r, o, metros)
		p = p.clamp(r.position + Vector2(6, 6), r.end - Vector2(6, 6))
		var s := 7.0 * esc
		c.draw_colored_polygon(PackedVector2Array([p + Vector2(0, -s), p + Vector2(s, 0), p + Vector2(0, s), p + Vector2(-s, 0)]), Color(1, 0.85, 0.25))
	# jugador: flecha hacia donde mira
	var j: Vector3 = main.jugador.global_position
	var pj := _a_pantalla(j.x, j.z, r, o, metros)
	var ang: float = main.jugador.modelo.rotation.y
	var dir := Vector2(sin(ang), cos(ang))
	var lado := Vector2(dir.y, -dir.x)
	var s2 := 8.0 * esc
	c.draw_colored_polygon(PackedVector2Array([pj + dir * s2, pj - dir * s2 * 0.6 + lado * s2 * 0.7, pj - dir * s2 * 0.6 - lado * s2 * 0.7]), Color.WHITE)
	c.draw_polyline(PackedVector2Array([pj + dir * s2, pj - dir * s2 * 0.6 + lado * s2 * 0.7, pj - dir * s2 * 0.6 - lado * s2 * 0.7, pj + dir * s2]), Color(0, 0, 0, 0.8), 1.5)


func _dibujar_mini() -> void:
	var r := Rect2(Vector2.ZERO, mini.size)
	var metros := 240.0
	var j: Vector3 = main.jugador.global_position
	var o := Vector2(j.x, j.z) - Vector2(metros, metros) * 0.5
	mini.draw_rect(r, Color(0.1, 0.12, 0.1))
	# parte de la imagen que se ve
	var rg := region()
	var src := Rect2((o - Vector2(rg.x0, rg.z0)) / rg.res, Vector2(metros, metros) / rg.res)
	mini.draw_texture_rect_region(rg.tex, r, src)
	_marcas(mini, r, o, metros, false)
	mini.draw_rect(r, Color(0.85, 0.68, 0.3), false, 3.0)
	mini.draw_string(ThemeDB.fallback_font, Vector2(6, 16), "N", HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color.WHITE)


func _dibujar_grande() -> void:
	var v := grande.size
	grande.draw_rect(Rect2(Vector2.ZERO, v), Color(0, 0, 0, 0.7))
	var tam := minf(v.x, v.y - 90) * 0.94
	var r := Rect2(Vector2((v.x - tam) * 0.5, 60), Vector2(tam, tam))
	var rg := region()
	grande.draw_texture_rect(rg.tex, r, false)
	_marcas(grande, r, Vector2(rg.x0, rg.z0), rg.lado, true)
	grande.draw_rect(r, Color(0.85, 0.68, 0.3), false, 3.0)
	var f := ThemeDB.fallback_font
	grande.draw_string(f, Vector2(0, 36), rg.titulo, HORIZONTAL_ALIGNMENT_CENTER, v.x, 28, Color(1, 0.85, 0.3))
	var leyenda := "Rombo dorado: tu misión · Estrella: se busca · Corona: mito · Celeste: fichas · Cuadrito: cofre · Naranja: faroles (tócalos para viajar) · Toca afuera o M para cerrar"
	grande.draw_string(f, Vector2(8, r.end.y + 24), leyenda, HORIZONTAL_ALIGNMENT_CENTER, v.x - 16, 15, Color(0.9, 0.9, 0.9))
	for fa in _faroles_pantalla:
		if fa.encendido:
			grande.draw_string(f, fa.pos + Vector2(10, 5), fa.nombre, HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color(1, 0.9, 0.7))


func _toque_grande(e: InputEvent) -> void:
	var p = null
	if e is InputEventMouseButton and e.pressed:
		p = e.position
	elif e is InputEventScreenTouch and e.pressed:
		p = e.position
	if p == null:
		return
	for fa in _faroles_pantalla:
		if fa.encendido and p.distance_to(fa.pos) < 24.0:
			_viajar(fa.id)
			return
	abrir(false)


## Viaje rápido a un farol encendido.
func _viajar(id: String) -> void:
	for fa in main.FAROLES:
		if fa.id == id:
			var j = main.jugador
			var d := Vector3(fa.x + 2.5, 0, fa.z + 2.5)
			d.y = main.altura(d.x, d.z) + 1.0
			j.global_position = d
			j.velocity = Vector3.ZERO
			abrir(false)
			main.ui.aviso("Viajaste a %s" % fa.nombre, "")
			return
