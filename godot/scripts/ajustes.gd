extends CanvasLayer
## Ajustes (botón de engranaje): música, sonidos, vibración, calidad de imagen y dificultad,
## con íconos grandes y un botón rojo para cerrar, como en los juegos de celular.

const ORO := Color("#f6d98a")
var main
var _panel: PanelContainer
var _grilla: GridContainer
var _cuerpo: VBoxContainer


func iniciar(m) -> void:
	main = m
	layer = 7
	process_mode = Node.PROCESS_MODE_ALWAYS
	var centro := CenterContainer.new()
	centro.set_anchors_preset(Control.PRESET_FULL_RECT)
	centro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(centro)
	_panel = PanelContainer.new()
	var st := StyleBoxFlat.new()
	st.bg_color = Color(0.09, 0.1, 0.16, 0.97)
	st.border_color = Color(0.85, 0.68, 0.3)
	st.set_border_width_all(2)
	st.set_corner_radius_all(18)
	st.set_content_margin_all(18)
	_panel.add_theme_stylebox_override("panel", st)
	centro.add_child(_panel)
	_cuerpo = VBoxContainer.new()
	_cuerpo.add_theme_constant_override("separation", 12)
	_panel.add_child(_cuerpo)
	_panel.visible = false


func abierto() -> bool:
	return _panel.visible


func abrir() -> void:
	_dibujar()
	_panel.visible = true
	get_tree().paused = true


func cerrar() -> void:
	_panel.visible = false
	if not main.menu._panel.visible:
		get_tree().paused = false


func _unhandled_input(e: InputEvent) -> void:
	if _panel.visible and e.is_action_pressed("ui_cancel"):
		cerrar()
		get_viewport().set_input_as_handled()


func _estilo(col: Color, borde := Color(0, 0, 0, 0), radio := 12) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = col
	if borde.a > 0:
		s.border_color = borde
		s.set_border_width_all(2)
	s.set_corner_radius_all(radio)
	s.set_content_margin_all(10)
	return s


func _dibujar() -> void:
	for c in _cuerpo.get_children():
		c.queue_free()
	var vp := get_viewport().get_visible_rect().size
	var cab := HBoxContainer.new()
	_cuerpo.add_child(cab)
	var t := Label.new()
	t.text = "Ajustes"
	t.add_theme_font_size_override("font_size", 28)
	t.add_theme_color_override("font_color", ORO)
	t.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cab.add_child(t)
	cab.add_child(main.extras.boton_cerrar(cerrar))
	var g := GridContainer.new()
	g.columns = 2 if vp.x > 560 else 1
	g.add_theme_constant_override("h_separation", 10)
	g.add_theme_constant_override("v_separation", 10)
	_cuerpo.add_child(g)
	var ancho := minf(300.0, (minf(vp.x, 680.0) - 70) / g.columns)
	g.add_child(_interruptor("Música", "nota", Partida.musica, ancho, func(si):
		Partida.musica = si))
	g.add_child(_interruptor("Sonidos", "parlante", Partida.sonidos, ancho, func(si):
		Partida.sonidos = si))
	g.add_child(_interruptor("Vibración al recibir golpes", "vibra", Partida.vibracion, ancho, func(si):
		Partida.vibracion = si
		if si:
			Input.vibrate_handheld(80)))
	g.add_child(_selector("Calidad de imagen", "imagen", ["baja", "media", "alta"], ["Baja", "Media", "Alta"], Partida.calidad, ancho, func(v):
		Partida.calidad = v
		main.menu.aplicar_calidad()))
	g.add_child(_selector("Dificultad", "dificultad", ["facil", "normal", "dificil"], ["Fácil", "Normal", "Difícil"], Partida.dificultad, ancho, func(v):
		Partida.dificultad = v))
	var nota := Label.new()
	nota.text = "Si el juego se pega en tu celular, baja la calidad de imagen."
	nota.add_theme_font_size_override("font_size", 13)
	nota.add_theme_color_override("font_color", Color(1, 1, 1, 0.6))
	nota.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	nota.custom_minimum_size.x = ancho * g.columns
	_cuerpo.add_child(nota)


func _tarjeta(titulo: String, icono: String, ancho: float) -> Array:
	var p := PanelContainer.new()
	p.custom_minimum_size.x = ancho
	p.add_theme_stylebox_override("panel", _estilo(Color(1, 1, 1, 0.06)))
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 6)
	p.add_child(v)
	var l := Label.new()
	l.text = titulo
	l.add_theme_font_size_override("font_size", 15)
	l.add_theme_color_override("font_color", Color(1, 0.9, 0.75))
	v.add_child(l)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	v.add_child(h)
	h.add_child(Iconos.control(icono, 40, Color("#9fc8ff")))
	return [p, h]


func _interruptor(titulo: String, icono: String, valor: bool, ancho: float, al_cambiar: Callable) -> Control:
	var t := _tarjeta(titulo, icono, ancho)
	var b := Button.new()
	b.text = "SÍ" if valor else "NO"
	b.custom_minimum_size = Vector2(92, 40)
	b.size_flags_horizontal = Control.SIZE_EXPAND | Control.SIZE_SHRINK_END
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	b.add_theme_font_size_override("font_size", 18)
	b.focus_mode = Control.FOCUS_NONE
	var col := Color("#4caf50") if valor else Color("#555b6e")
	for e in ["normal", "hover", "pressed"]:
		b.add_theme_stylebox_override(e, _estilo(col, col.lightened(0.3), 20))
	b.pressed.connect(func():
		al_cambiar.call(not valor)
		Partida.guardar_ajustes()
		_dibujar())
	t[1].add_child(b)
	return t[0]


func _selector(titulo: String, icono: String, claves: Array, nombres: Array, actual: String, ancho: float, al_cambiar: Callable) -> Control:
	var t := _tarjeta(titulo, icono, ancho)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 4)
	h.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	t[1].add_child(h)
	for i in claves.size():
		var b := Button.new()
		b.text = nombres[i]
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.custom_minimum_size.y = 38
		b.add_theme_font_size_override("font_size", 14)
		b.focus_mode = Control.FOCUS_NONE
		var si: bool = claves[i] == actual
		for e in ["normal", "hover", "pressed"]:
			b.add_theme_stylebox_override(e, _estilo(Color("#3a7ac8") if si else Color(0, 0, 0, 0.35), Color("#9fc8ff") if si else Color(0, 0, 0, 0), 10))
		var clave: String = claves[i]
		b.pressed.connect(func():
			al_cambiar.call(clave)
			Partida.guardar_ajustes()
			_dibujar())
		h.add_child(b)
	return t[0]
