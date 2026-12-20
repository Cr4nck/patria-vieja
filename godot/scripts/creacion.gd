extends CanvasLayer
## Portada y creación de personaje: dónde partir (define el bando), nombre, género y clase.
## Al terminar emite "listo". Si el jugador continúa una partida, Partida ya viene cargada.

signal listo(continuar: bool)

var _fondo: ColorRect
var _imagen: TextureRect
var _caja: VBoxContainer
var _bando := "patriotas"
var _genero := "m"
var _clase := "guerrero"
var _nombre: LineEdit
var _tarjetas_clase := {}
var _btn_comenzar: Button


func _ready() -> void:
	layer = 10
	var negro := ColorRect.new()
	negro.color = Color(0.04, 0.04, 0.06)
	negro.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(negro)
	# portada del juego: se ve completa al inicio y luego queda de fondo, oscurecida
	_imagen = TextureRect.new()
	_imagen.texture = preload("res://assets/portada.jpg")
	_imagen.set_anchors_preset(Control.PRESET_FULL_RECT)
	_imagen.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_imagen.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	add_child(_imagen)
	_fondo = ColorRect.new()
	_fondo.color = Color(0.07, 0.06, 0.08, 0.82)
	_fondo.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(_fondo)
	var scroll := ScrollContainer.new()
	scroll.set_anchors_preset(Control.PRESET_FULL_RECT)
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_fondo.add_child(scroll)
	var centro := CenterContainer.new()
	centro.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	centro.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.add_child(centro)
	var margen := MarginContainer.new()
	for lado in ["left", "right", "top", "bottom"]:
		margen.add_theme_constant_override("margin_" + lado, 20)
	centro.add_child(margen)
	_caja = VBoxContainer.new()
	_caja.add_theme_constant_override("separation", 14)
	_caja.custom_minimum_size.x = minf(700, get_viewport().get_visible_rect().size.x - 40)
	margen.add_child(_caja)
	_mostrar_portada()


## Pantalla de inicio: la portada completa y un botón para empezar.
func _mostrar_portada() -> void:
	_fondo.visible = false
	var b := _boton("Toca para comenzar", 26)
	b.custom_minimum_size = Vector2(320, 64)
	var abajo := CenterContainer.new()
	abajo.anchor_left = 0.0
	abajo.anchor_right = 1.0
	abajo.anchor_top = 1.0
	abajo.anchor_bottom = 1.0
	abajo.offset_top = -110
	abajo.offset_bottom = -30
	add_child(abajo)
	abajo.add_child(b)
	b.pressed.connect(func():
		abajo.queue_free()
		_imagen.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
		_fondo.visible = true
		_portada())


func _limpiar() -> void:
	for c in _caja.get_children():
		c.queue_free()
	_tarjetas_clase.clear()


func _texto(t: String, tam: int, color := Color.WHITE, centrado := false) -> Label:
	var l := Label.new()
	l.text = t
	l.add_theme_font_size_override("font_size", tam)
	l.add_theme_color_override("font_color", color)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	if centrado:
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_caja.add_child(l)
	return l


func _boton(t: String, tam := 24, color := Color(0.85, 0.68, 0.3)) -> Button:
	var b := Button.new()
	b.text = t
	b.add_theme_font_size_override("font_size", tam)
	b.custom_minimum_size.y = 58
	var n := StyleBoxFlat.new()
	n.bg_color = color.darkened(0.72)
	n.border_color = color
	n.set_border_width_all(2)
	n.set_corner_radius_all(12)
	n.set_content_margin_all(12)
	var h: StyleBoxFlat = n.duplicate()
	h.bg_color = color.darkened(0.35)
	var p: StyleBoxFlat = n.duplicate()
	p.bg_color = color.darkened(0.05)
	p.border_color = Color.WHITE
	p.set_border_width_all(4)
	b.add_theme_stylebox_override("normal", n)
	b.add_theme_stylebox_override("hover", h)
	b.add_theme_stylebox_override("pressed", p)
	b.add_theme_stylebox_override("hover_pressed", p)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.add_theme_color_override("font_pressed_color", Color(0.1, 0.08, 0.05))
	b.add_theme_color_override("font_hover_pressed_color", Color(0.1, 0.08, 0.05))
	var d: StyleBoxFlat = n.duplicate()
	d.bg_color = Color(0.15, 0.15, 0.15)
	d.border_color = Color(0.35, 0.35, 0.35)
	b.add_theme_stylebox_override("disabled", d)
	return b


# ---------------------------------------------------------------- 1. portada

func _portada() -> void:
	_limpiar()
	_texto("PATRIA VIEJA", 54, Color(1, 0.85, 0.3), true)
	_texto("Una aventura en el Chile de 1810", 22, Color(0.9, 0.9, 0.9), true)
	_caja.add_child(HSeparator.new())
	# tres ranuras de guardado (como en la web)
	for r in [1, 2, 3]:
		var d := Partida.resumen(r)
		var fila := HBoxContainer.new()
		fila.add_theme_constant_override("separation", 8)
		_caja.add_child(fila)
		if d.is_empty():
			var b := _boton("Ranura %d · vacía\nNueva partida" % r, 20, Color(0.55, 0.6, 0.7))
			b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			b.pressed.connect(func():
				Partida.ranura = r
				_elegir_bando())
			fila.add_child(b)
		else:
			var b_: String = d.get("bando", "patriotas")
			var nv := 2
			if d.get("niveles", {}).has("yo"):
				nv = int(d.niveles.yo[0])
			var et := int(d.get("etapa", 0))
			var obj: String = Datos.web().FAC[b_].obj.get(str(et), "¡Misión cumplida!") if Datos.web().FAC.has(b_) else ""
			var b := _boton("Continuar · %s, %s · Nv. %d\n%s" % [d.get("nombre", "?"), Datos.rol_completo(b_, d.get("clase", "guerrero"), d.get("genero", "m")), nv, obj], 19)
			b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.pressed.connect(func():
				if Partida.cargar(r):
					_terminar(true))
			fila.add_child(b)
			var n := _boton("Nueva", 17, Color(0.55, 0.6, 0.7))
			n.custom_minimum_size.x = 96
			n.pressed.connect(func():
				Partida.ranura = r
				_elegir_bando())
			fila.add_child(n)
	_texto("«Nueva» en una ranura ocupada reemplaza esa partida.", 15, Color(0.75, 0.75, 0.75), true)
	_caja.add_child(HSeparator.new())
	# jugar solo o en línea (como en la web)
	var modo := HBoxContainer.new()
	modo.alignment = BoxContainer.ALIGNMENT_CENTER
	modo.add_theme_constant_override("separation", 10)
	_caja.add_child(modo)
	var solo := _boton("Jugar solo", 20, Color(0.85, 0.68, 0.3))
	var linea := _boton("Jugar en línea", 20, Color(0.85, 0.68, 0.3))
	solo.toggle_mode = true
	linea.toggle_mode = true
	modo.add_child(solo)
	modo.add_child(linea)
	var sala := LineEdit.new()
	sala.placeholder_text = "Código de sala (opcional)"
	sala.text = Partida.sala
	sala.max_length = 24
	sala.alignment = HORIZONTAL_ALIGNMENT_CENTER
	sala.add_theme_font_size_override("font_size", 20)
	sala.custom_minimum_size.y = 48
	_caja.add_child(sala)
	var ayuda := _texto("", 16, Color(0.85, 0.85, 0.85), true)
	ayuda.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	var pintar := func():
		solo.set_pressed_no_signal(not Partida.en_linea)
		linea.set_pressed_no_signal(Partida.en_linea)
		sala.visible = Partida.en_linea
		if not Partida.en_linea:
			ayuda.text = "Juegas tú solo, sin conexión con otros jugadores."
		elif Partida.sala != "":
			ayuda.text = "Sala privada «%s»: entran solo quienes usen el mismo código." % Partida.sala
		else:
			ayuda.text = "Sala pública: te encuentras con cualquier jugador. Escribe un código para jugar únicamente con tus amigos."
		Partida.guardar_ajustes()
	solo.pressed.connect(func():
		Partida.en_linea = false
		pintar.call())
	linea.pressed.connect(func():
		Partida.en_linea = true
		pintar.call())
	sala.text_changed.connect(func(t):
		Partida.sala = Partida.limpiar_sala(t)
		pintar.call())
	pintar.call()


# ---------------------------------------------------------------- 2. dónde partir

func _elegir_bando() -> void:
	_limpiar()
	_texto("¿Dónde quieres partir?", 34, Color(1, 0.85, 0.3), true)
	_texto("El lugar donde empiezas decide tu bando.", 19, Color(0.85, 0.85, 0.85), true)
	for clave in Datos.BANDOS:
		var b: Dictionary = Datos.BANDOS[clave]
		var t := "%s  ·  %s\n%s" % [b.lugar, b.nombre, b.resumen]
		if not b.disponible:
			t += "\n(Próximamente en esta versión)"
		var btn := _boton(t, 20, b.color)
		btn.alignment = HORIZONTAL_ALIGNMENT_LEFT
		btn.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		btn.custom_minimum_size.y = 100
		btn.disabled = not b.disponible
		btn.pressed.connect(func():
			_bando = clave
			_crear_personaje())
		_caja.add_child(btn)
	var volver := _boton("Volver", 18, Color(0.6, 0.6, 0.6))
	volver.pressed.connect(_portada)
	_caja.add_child(volver)


# ---------------------------------------------------------------- 3. personaje

func _crear_personaje() -> void:
	_limpiar()
	var b: Dictionary = Datos.BANDOS[_bando]
	_texto("Tu personaje", 34, Color(1, 0.85, 0.3), true)
	_texto("Bando: %s (%s)" % [b.nombre, b.lugar], 19, b.color.lightened(0.3), true)

	_texto("Nombre", 22)
	var fila := HBoxContainer.new()
	_caja.add_child(fila)
	_nombre = LineEdit.new()
	_nombre.placeholder_text = "Escribe tu nombre"
	_nombre.max_length = 16
	_nombre.add_theme_font_size_override("font_size", 24)
	_nombre.custom_minimum_size.y = 56
	_nombre.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_nombre.text_changed.connect(func(_t): _revisar())
	fila.add_child(_nombre)
	var dado := _boton("Al azar", 20)
	dado.custom_minimum_size.x = 110
	dado.pressed.connect(func():
		_nombre.text = Datos.NOMBRES_SUGERIDOS[randi() % Datos.NOMBRES_SUGERIDOS.size()]
		_revisar())
	fila.add_child(dado)

	_texto("Género", 22)
	var gen := HBoxContainer.new()
	gen.add_theme_constant_override("separation", 12)
	_caja.add_child(gen)
	var grupo_g := ButtonGroup.new()
	for g in [["m", "Hombre"], ["f", "Mujer"]]:
		var bt := _boton(g[1], 22)
		bt.toggle_mode = true
		bt.button_group = grupo_g
		bt.button_pressed = g[0] == _genero
		bt.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		bt.pressed.connect(func():
			_genero = g[0]
			_actualizar_clases())
		gen.add_child(bt)

	_texto("Clase", 22)
	var grupo_c := ButtonGroup.new()
	for c in Datos.CLASES:
		var bt := _boton("", 20)
		bt.toggle_mode = true
		bt.button_group = grupo_c
		bt.button_pressed = c == _clase
		bt.alignment = HORIZONTAL_ALIGNMENT_LEFT
		bt.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		bt.custom_minimum_size.y = 90
		bt.pressed.connect(func(): _clase = c)
		_caja.add_child(bt)
		_tarjetas_clase[c] = bt
	_actualizar_clases()

	_btn_comenzar = _boton("¡Comenzar!", 28, Color(0.35, 0.75, 0.35))
	_btn_comenzar.pressed.connect(func():
		Partida.nueva(_nombre.text.strip_edges(), _genero, _clase, _bando)
		_terminar(false))
	_caja.add_child(_btn_comenzar)
	var volver := _boton("Cambiar lugar de partida", 18, Color(0.6, 0.6, 0.6))
	volver.pressed.connect(_elegir_bando)
	_caja.add_child(volver)
	_revisar()


func _actualizar_clases() -> void:
	for c in _tarjetas_clase:
		var d: Dictionary = Datos.CLASES[c]
		_tarjetas_clase[c].text = "%s\n%s" % [Datos.rol(_bando, c, _genero), Datos.texto_clase(_bando, c)]


func _revisar() -> void:
	if _btn_comenzar:
		_btn_comenzar.disabled = _nombre.text.strip_edges() == ""


func _terminar(continuar: bool) -> void:
	visible = false
	listo.emit(continuar)
	queue_free()
