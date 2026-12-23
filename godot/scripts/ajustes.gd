extends CanvasLayer
## Ajustes (botón de engranaje): música, sonidos, vibración, calidad de imagen, dificultad y sensibilidad,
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
	st.bg_color = Color("#2a4aa8")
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
	Partida.guardar_ajustes()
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
	g.columns = 3 if Partida.tactil() and vp.x > 800 else (2 if vp.x > 560 else 1)
	g.add_theme_constant_override("h_separation", 10)
	g.add_theme_constant_override("v_separation", 10)
	_cuerpo.add_child(g)
	var ancho := minf(300.0, (minf(vp.x, 340.0 * g.columns) - 80) / g.columns)
	g.add_child(_interruptor("Música", "nota", Partida.musica, ancho, func(si):
		Partida.musica = si))
	g.add_child(_interruptor("Sonidos", "parlante", Partida.sonidos, ancho, func(si):
		Partida.sonidos = si))
	g.add_child(_interruptor("Vibración al recibir golpes", "vibra", Partida.vibracion, ancho, func(si):
		Partida.vibracion = si
		if si:
			Input.vibrate_handheld(80)))
	g.add_child(_selector("Calidad de imagen", "imagen", ["auto", "baja", "media", "alta"], ["Auto", "Baja", "Media", "Alta"], Partida.calidad, ancho, func(v):
		Partida.calidad = v
		main.menu.reiniciar_auto()
		main.menu.aplicar_calidad()))
	g.add_child(_selector("Dificultad", "dificultad", ["facil", "normal", "dificil"], ["Fácil", "Normal", "Difícil"], Partida.dificultad, ancho, func(v):
		Partida.dificultad = v))
	g.add_child(_deslizador("Sensibilidad de la cámara" if Partida.tactil() else "Sensibilidad del mouse", "dedo", Partida.sens, 20, 300, ancho, func(v):
		Partida.sens = v))
	if Partida.tactil():
		g.add_child(_deslizador("Sensibilidad al moverse", "palanca", Partida.sens_mov, 50, 200, ancho, func(v):
			Partida.sens_mov = v))
	var nota := Label.new()
	nota.text = "En «Auto», la imagen se ajusta sola para que el juego ande fluido en tu equipo."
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


## Barra que se arrastra, en porcentaje. al_cambiar recibe 1.0 para 100 %.
func _deslizador(titulo: String, icono: String, valor: float, desde: int, hasta: int, ancho: float, al_cambiar: Callable) -> Control:
	var t := _tarjeta(titulo, icono, ancho)
	var b := HSlider.new()
	b.min_value = desde
	b.max_value = hasta
	b.step = 10
	b.value = roundf(valor * 100.0)
	b.custom_minimum_size = Vector2(60, 40)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	b.focus_mode = Control.FOCUS_NONE
	var fondo := _estilo(Color(0, 0, 0, 0.4), Color(0, 0, 0, 0), 5)
	fondo.set_content_margin_all(5)
	var lleno := _estilo(ORO, Color(0, 0, 0, 0), 5)
	lleno.set_content_margin_all(5)
	b.add_theme_stylebox_override("slider", fondo)
	b.add_theme_stylebox_override("grabber_area", lleno)
	b.add_theme_stylebox_override("grabber_area_highlight", lleno)
	for q in ["grabber", "grabber_highlight"]:
		b.add_theme_icon_override(q, _perilla())
	t[1].add_child(b)
	var n := Label.new()
	n.text = "%d%%" % int(b.value)
	n.custom_minimum_size.x = 50
	n.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	n.add_theme_font_size_override("font_size", 16)
	t[1].add_child(n)
	b.value_changed.connect(func(v: float):
		n.text = "%d%%" % int(v)
		al_cambiar.call(v / 100.0))
	b.drag_ended.connect(func(_cambio): Partida.guardar_ajustes())
	return t[0]


static var _img_perilla: GradientTexture2D

## Bolita grande para poder tomarla con el dedo.
func _perilla() -> Texture2D:
	if _img_perilla == null:
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.88, 1.0])
		g.colors = PackedColorArray([Color.WHITE, Color.WHITE, Color(1, 1, 1, 0)])
		_img_perilla = GradientTexture2D.new()
		_img_perilla.gradient = g
		_img_perilla.fill = GradientTexture2D.FILL_RADIAL
		_img_perilla.fill_from = Vector2(0.5, 0.5)
		_img_perilla.fill_to = Vector2(1.0, 0.5)
		_img_perilla.width = 28
		_img_perilla.height = 28
	return _img_perilla
