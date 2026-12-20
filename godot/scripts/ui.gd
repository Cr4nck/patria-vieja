extends CanvasLayer
## Interfaz: historia inicial, avisos, contador de lugares, diálogos y controles táctiles.

var joystick := Vector2.ZERO
var _salto_pedido := false
var _es_tactil := false

var _lugares: Label
var _quien: Label
var _aviso: PanelContainer
var _aviso_titulo: Label
var _aviso_texto: Label
var _aviso_tiempo := 0.0
var _historia: PanelContainer
var _historia_titulo: Label
var _historia_texto: Label
var _dialogo: PanelContainer
var _dialogo_nombre: Label
var _dialogo_texto: Label
var _lineas: Array = []
var _linea := 0
var _btn_hablar: Button
var _joy_base: Control
var _joy_dedo := -1
var _joy_centro := Vector2.ZERO
var _cam_dedo := -1
var _botones: Array = []     # botones táctiles: tocarlos no gira la cámara


func _ready() -> void:
	_es_tactil = DisplayServer.is_touchscreen_available()
	var raiz := Control.new()
	raiz.set_anchors_preset(Control.PRESET_FULL_RECT)
	raiz.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(raiz)

	_quien = Label.new()
	_quien.position = Vector2(16, 10)
	_estilo_texto(_quien, 22)
	raiz.add_child(_quien)
	_lugares = Label.new()
	_lugares.position = Vector2(16, 42)
	_estilo_texto(_lugares, 19)
	raiz.add_child(_lugares)

	var ayuda := Label.new()
	ayuda.text = "Joystick: moverse · Arrastra a la derecha: cámara" if _es_tactil else "WASD: moverse · Shift: correr · Espacio: saltar · E: hablar · Arrastra el mouse: cámara"
	_estilo_texto(ayuda, 15)
	_abajo.call_deferred(ayuda, false, Vector2(16, -34))
	ayuda.modulate = Color(1, 1, 1, 0.8)
	raiz.add_child(ayuda)

	# aviso de lugar descubierto
	var arriba := _franja(raiz, 0.0, 56.0)
	_aviso = _panel(arriba)
	_aviso.custom_minimum_size = Vector2(520, 0)
	var va := VBoxContainer.new()
	_aviso.add_child(va)
	_aviso_titulo = Label.new()
	_estilo_texto(_aviso_titulo, 24)
	_aviso_titulo.modulate = Color(1, 0.85, 0.3)
	_aviso_titulo.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	va.add_child(_aviso_titulo)
	_aviso_texto = Label.new()
	_estilo_texto(_aviso_texto, 17)
	_aviso_texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_aviso_texto.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	va.add_child(_aviso_texto)
	_aviso.visible = false

	# diálogo
	var abajo := _franja(raiz, 1.0, -230.0)
	_dialogo = _panel(abajo)
	_dialogo.custom_minimum_size = Vector2(640, 150)
	var vd := VBoxContainer.new()
	_dialogo.add_child(vd)
	_dialogo_nombre = Label.new()
	_estilo_texto(_dialogo_nombre, 22)
	_dialogo_nombre.modulate = Color(1, 0.85, 0.3)
	vd.add_child(_dialogo_nombre)
	_dialogo_texto = Label.new()
	_estilo_texto(_dialogo_texto, 19)
	_dialogo_texto.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_dialogo_texto.custom_minimum_size = Vector2(600, 70)
	vd.add_child(_dialogo_texto)
	var seguir := Button.new()
	seguir.text = "Seguir"
	seguir.size_flags_horizontal = Control.SIZE_SHRINK_END
	seguir.pressed.connect(siguiente_linea)
	vd.add_child(seguir)
	_dialogo.visible = false

	# controles táctiles
	_btn_hablar = Button.new()
	_btn_hablar.text = "Hablar (E)" if not _es_tactil else "Hablar"
	_btn_hablar.add_theme_font_size_override("font_size", 24)
	_abajo.call_deferred(_btn_hablar, true, Vector2(-330, -345))
	_btn_hablar.custom_minimum_size = Vector2(150, 64)
	_btn_hablar.pressed.connect(func(): get_tree().current_scene.jugador.hablar())
	_btn_hablar.visible = false
	registrar_boton(_btn_hablar)
	raiz.add_child(_btn_hablar)
	if _es_tactil:
		var saltar := Button.new()
		saltar.text = "Saltar"
		saltar.add_theme_font_size_override("font_size", 24)
		_abajo.call_deferred(saltar, true, Vector2(-330, -250))
		saltar.custom_minimum_size = Vector2(150, 80)
		registrar_boton(saltar)
		saltar.button_down.connect(func(): _salto_pedido = true)
		raiz.add_child(saltar)
		_joy_base = Control.new()
		_joy_base.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_joy_base.draw.connect(_dibujar_joystick)
		raiz.add_child(_joy_base)

	var centro := CenterContainer.new()
	centro.set_anchors_preset(Control.PRESET_FULL_RECT)
	centro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	raiz.add_child(centro)
	_historia = _panel(centro)
	_historia.custom_minimum_size = Vector2(620, 0)
	var vh := VBoxContainer.new()
	vh.add_theme_constant_override("separation", 12)
	_historia.add_child(vh)
	var t := Label.new()
	_historia_titulo = t
	_estilo_texto(t, 30)
	t.modulate = Color(1, 0.85, 0.3)
	vh.add_child(t)
	var h := Label.new()
	_historia_texto = h
	_estilo_texto(h, 19)
	h.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	h.custom_minimum_size = Vector2(580, 0)
	vh.add_child(h)
	var b := Button.new()
	b.text = "¡A jugar!"
	b.add_theme_font_size_override("font_size", 24)
	b.pressed.connect(func(): _historia.visible = false)
	vh.add_child(b)
	_historia.visible = false


## Ancla un control a la esquina inferior (izquierda o derecha) con un desplazamiento.
func _abajo(c: Control, der: bool, off: Vector2) -> void:
	var x := 1.0 if der else 0.0
	c.anchor_left = x
	c.anchor_right = x
	c.anchor_top = 1.0
	c.anchor_bottom = 1.0
	var tam := c.get_combined_minimum_size()
	c.offset_left = off.x
	c.offset_top = off.y
	c.offset_right = off.x + tam.x
	c.offset_bottom = off.y + tam.y


## Franja horizontal de ancho completo que centra su contenido (arriba: ancla 0, abajo: ancla 1).
func _franja(padre: Control, ancla: float, desde: float) -> HBoxContainer:
	var h := HBoxContainer.new()
	h.alignment = BoxContainer.ALIGNMENT_CENTER
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	h.anchor_left = 0.0
	h.anchor_right = 1.0
	h.anchor_top = ancla
	h.anchor_bottom = ancla
	h.offset_top = desde
	h.offset_bottom = desde + 10
	padre.add_child(h)
	return h


func _panel(padre: Control) -> PanelContainer:
	var p := PanelContainer.new()
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.10, 0.08, 0.07, 0.86)
	sb.border_color = Color(0.85, 0.68, 0.3)
	sb.set_border_width_all(3)
	sb.set_corner_radius_all(14)
	sb.set_content_margin_all(18)
	p.add_theme_stylebox_override("panel", sb)
	padre.add_child(p)
	return p


func _estilo_texto(l: Label, tam: int) -> void:
	l.add_theme_font_size_override("font_size", tam)
	l.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.8))
	l.add_theme_constant_override("outline_size", 6)


func _process(dt: float) -> void:
	_process_anchos()
	if _aviso.visible:
		_aviso_tiempo -= dt
		if _aviso_tiempo <= 0:
			_aviso.visible = false


# ---------------------------------------------------------------- API para el juego

## Ancho de los paneles: se achica en celular vertical.
func _ancho(maximo: float) -> float:
	return minf(maximo, get_viewport().get_visible_rect().size.x - 24)


func _process_anchos() -> void:
	_historia.custom_minimum_size.x = _ancho(620)
	_historia_texto.custom_minimum_size.x = _ancho(620) - 40
	_dialogo.custom_minimum_size.x = _ancho(640)
	_dialogo_texto.custom_minimum_size.x = _ancho(640) - 40
	_aviso.custom_minimum_size.x = _ancho(520)


func mostrar_historia(titulo: String, texto: String) -> void:
	_historia_titulo.text = titulo
	_historia_texto.text = texto
	_historia.visible = true

func mostrar_jugador(nombre: String, rol: String, color: Color) -> void:
	_quien.text = "%s · %s" % [nombre, rol]
	_quien.add_theme_color_override("font_color", color.lightened(0.45))

func actualizar_lugares(n: int, total: int) -> void:
	_lugares.text = "Lugares: %d / %d" % [n, total]
	if n == total and total > 0:
		aviso("¡Descubriste todo Santiago!", "Vuelve a la Plaza y cuéntale a Javiera Carrera.")

func aviso(titulo: String, texto: String) -> void:
	_aviso_titulo.text = titulo
	_aviso_texto.text = texto
	_aviso.visible = true
	_aviso_tiempo = 6.0

func mostrar_boton_hablar(si: bool, texto := "Hablar") -> void:
	_btn_hablar.visible = si and not _dialogo.visible
	_btn_hablar.text = texto if _es_tactil else texto + " (E)"

func dialogo_abierto() -> bool:
	return _dialogo.visible or _historia.visible

func abrir_dialogo(nombre: String, lineas: Array) -> void:
	_lineas = lineas
	_linea = 0
	_dialogo_nombre.text = nombre
	_dialogo_texto.text = lineas[0]
	_dialogo.visible = true

func siguiente_linea() -> void:
	if _historia.visible:
		_historia.visible = false
		return
	_linea += 1
	if _linea >= _lineas.size():
		_dialogo.visible = false
	else:
		_dialogo_texto.text = _lineas[_linea]

func pidio_salto() -> bool:
	var s := _salto_pedido
	_salto_pedido = false
	return s


# ---------------------------------------------------------------- táctil: joystick y cámara

func es_tactil() -> bool:
	return _es_tactil


func registrar_boton(b: Control) -> void:
	_botones.append(b)


func _sobre_boton(p: Vector2) -> bool:
	for b in _botones:
		if is_instance_valid(b) and b.is_visible_in_tree() and b.get_global_rect().has_point(p):
			return true
	return false


func _input(e: InputEvent) -> void:
	if not _es_tactil:
		return
	var ancho := get_viewport().get_visible_rect().size.x
	if e is InputEventScreenTouch:
		if e.pressed:
			if e.position.x < ancho * 0.4 and _joy_dedo == -1:
				_joy_dedo = e.index
				_joy_centro = e.position
			elif e.position.x >= ancho * 0.4 and _cam_dedo == -1 and not _sobre_boton(e.position):
				_cam_dedo = e.index
		else:
			if e.index == _joy_dedo:
				_joy_dedo = -1
				joystick = Vector2.ZERO
			if e.index == _cam_dedo:
				_cam_dedo = -1
		_joy_base.queue_redraw()
	elif e is InputEventScreenDrag:
		if e.index == _joy_dedo:
			var d: Vector2 = e.position - _joy_centro
			joystick = (d / 70.0).limit_length(1.0)
			_joy_base.queue_redraw()
		elif e.index == _cam_dedo:
			get_tree().current_scene.jugador.girar_camara(e.relative * 1.4)


func _dibujar_joystick() -> void:
	if _joy_dedo == -1:
		return
	_joy_base.draw_circle(_joy_centro, 70, Color(1, 1, 1, 0.18))
	_joy_base.draw_circle(_joy_centro + joystick * 70, 30, Color(1, 1, 1, 0.5))
