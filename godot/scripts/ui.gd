extends CanvasLayer
## Interfaz: historia inicial, avisos, contador de lugares, diálogos y controles táctiles.

var joystick := Vector2.ZERO
var _perilla := Vector2.ZERO    # dónde va el dedo dentro de la palanca (joystick ya trae la sensibilidad)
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
var _historia_texto: RichTextLabel
var _historia_sub: Label
var _historia_scroll: ScrollContainer
var _historia_boton: Button
var _al_cerrar := Callable()
var _al_terminar := Callable()
var _mision_t: Label
var _mision_o: Label
var _mision_s: Label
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
var _ayuda: Label
var _franja_aviso: Control
var _btn_saltar: Button
var fichas_n := 0
var fichas_total := 0
var hablar_si := false
var hablar_texto := "Hablar"


func _ready() -> void:
	_es_tactil = Partida.tactil()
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
	_estilo_texto(_lugares, 17)
	raiz.add_child(_lugares)
	# misión actual (arriba a la izquierda, como en la web)
	var vm := VBoxContainer.new()
	vm.position = Vector2(16, 70)
	vm.add_theme_constant_override("separation", 2)
	vm.mouse_filter = Control.MOUSE_FILTER_IGNORE
	raiz.add_child(vm)
	_mision_t = Label.new()
	_estilo_texto(_mision_t, 19)
	_mision_t.modulate = Color(1, 0.85, 0.3)
	vm.add_child(_mision_t)
	_mision_o = Label.new()
	_estilo_texto(_mision_o, 17)
	_mision_o.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vm.add_child(_mision_o)
	_mision_s = Label.new()
	_estilo_texto(_mision_s, 15)
	_mision_s.modulate = Color(0.75, 0.9, 1.0)
	_mision_s.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vm.add_child(_mision_s)

	var ayuda := Label.new()
	_ayuda = ayuda
	ayuda.text = "Joystick: moverse · Arrastra a la derecha: cámara" if _es_tactil else "WASD: moverse · Shift: correr · Espacio: saltar · E: hablar · Arrastra el mouse: cámara"
	_estilo_texto(ayuda, 15)
	_abajo.call_deferred(ayuda, false, Vector2(16, -34))
	ayuda.modulate = Color(1, 1, 1, 0.8)
	raiz.add_child(ayuda)

	# aviso de lugar descubierto
	var arriba := _franja(raiz, 0.0, 56.0)
	_franja_aviso = arriba
	_aviso = _panel(arriba)
	var st_av := StyleBoxFlat.new()
	st_av.bg_color = Color(0.043, 0.063, 0.125, 0.85)
	st_av.border_color = Color(0.965, 0.851, 0.541, 0.45)
	st_av.set_border_width_all(1)
	st_av.set_corner_radius_all(20)
	st_av.set_content_margin_all(12)
	st_av.content_margin_left = 22
	st_av.content_margin_right = 22
	_aviso.add_theme_stylebox_override("panel", st_av)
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
		_btn_saltar = saltar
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
	_estilo_texto(t, 28)
	t.modulate = Color(1, 0.85, 0.3)
	t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vh.add_child(t)
	_historia_sub = Label.new()
	_estilo_texto(_historia_sub, 16)
	_historia_sub.modulate = Color(0.8, 0.85, 1.0)
	vh.add_child(_historia_sub)
	_historia_scroll = ScrollContainer.new()
	_historia_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	vh.add_child(_historia_scroll)
	var h := RichTextLabel.new()
	_historia_texto = h
	h.bbcode_enabled = true
	h.fit_content = true
	h.scroll_active = false
	h.add_theme_font_size_override("normal_font_size", 19)
	h.add_theme_font_size_override("bold_font_size", 19)
	h.add_theme_color_override("default_color", Color.WHITE)
	h.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.custom_minimum_size = Vector2(580, 0)
	_historia_scroll.add_child(h)
	var b := Button.new()
	_historia_boton = b
	b.text = "Seguir"
	b.add_theme_font_size_override("font_size", 24)
	b.pressed.connect(cerrar_historia)
	registrar_boton(b)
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
	if _joy_base:
		_joy_base.queue_redraw()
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
	var alto := get_viewport().get_visible_rect().size.y
	_historia_scroll.custom_minimum_size.y = minf(_historia_texto.get_content_height() + 4, alto * 0.52)
	_mision_o.custom_minimum_size.x = minf(360, get_viewport().get_visible_rect().size.x * 0.5)
	_mision_s.custom_minimum_size.x = _mision_o.custom_minimum_size.x
	_dialogo.custom_minimum_size.x = _ancho(640)
	_dialogo_texto.custom_minimum_size.x = _ancho(640) - 40
	_aviso.custom_minimum_size.x = _ancho(520)
	var vps := get_viewport().get_visible_rect().size
	_franja_aviso.offset_top = vps.y * 0.2 if vps.y > vps.x else vps.y * 0.13


## Panel grande con título y texto (admite [b]negrita[/b]). al_cerrar se llama al tocar el botón.
func mostrar_historia(titulo: String, texto: String, al_cerrar := Callable(), subtitulo := "", boton := "Seguir") -> void:
	_historia_titulo.text = titulo
	_historia_sub.text = subtitulo
	_historia_sub.visible = subtitulo != ""
	_historia_texto.text = texto
	_historia_boton.text = boton
	_historia_scroll.scroll_vertical = 0
	_al_cerrar = al_cerrar
	_historia.visible = true
	_dialogo.visible = false


func cerrar_historia() -> void:
	_historia.visible = false
	var f := _al_cerrar
	_al_cerrar = Callable()
	if f.is_valid():
		f.call()


func mostrar_mision(titulo: String, objetivo: String, extra := "") -> void:
	_mision_t.text = titulo
	_mision_o.text = objetivo
	_mision_s.text = extra
	_mision_s.visible = extra != ""


func mostrar_fichas(n: int, total: int) -> void:
	_lugares.text = "Fichas de historia: %d / %d" % [n, total]
	fichas_n = n
	fichas_total = total

func mostrar_jugador(nombre: String, rol: String, color: Color) -> void:
	_quien.text = "%s · %s" % [nombre, rol]
	_quien.add_theme_color_override("font_color", color.lightened(0.45))


func aviso(titulo: String, texto: String) -> void:
	_aviso_titulo.text = titulo
	_aviso_texto.text = texto
	_aviso.visible = true
	_aviso_tiempo = 6.0

func mostrar_boton_hablar(si: bool, texto := "Hablar") -> void:
	_btn_hablar.visible = si and not _dialogo.visible and not _btn_hablar.has_meta("oculto")
	hablar_si = si and not _dialogo.visible
	hablar_texto = texto
	_btn_hablar.text = texto if _es_tactil else texto + " (E)"

func dialogo_abierto() -> bool:
	return _dialogo.visible or _historia.visible

func abrir_dialogo(nombre: String, lineas: Array, al_terminar := Callable()) -> void:
	_al_terminar = al_terminar
	_lineas = lineas
	_linea = 0
	_dialogo_nombre.text = nombre
	_dialogo_texto.text = lineas[0]
	_dialogo.visible = true

func siguiente_linea() -> void:
	if _historia.visible:
		cerrar_historia()
		return
	_linea += 1
	if _linea >= _lineas.size():
		_dialogo.visible = false
		var f := _al_terminar
		_al_terminar = Callable()
		if f.is_valid():
			f.call()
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
		if is_instance_valid(b) and b.is_visible_in_tree() and (b.get_global_transform_with_canvas() * Rect2(Vector2.ZERO, b.size)).has_point(p):
			return true
	var m = get_tree().current_scene
	if m and m.get("hud") and m.hud.sobre_boton(p):
		return true
	return false


func _input(e: InputEvent) -> void:
	if not _es_tactil:
		return
	var ancho := get_viewport().get_visible_rect().size.x
	if e is InputEventScreenTouch:
		if e.pressed:
			var alto := get_viewport().get_visible_rect().size.y
			if e.position.x < ancho * 0.4 and e.position.y > alto * 0.3 and _joy_dedo == -1 and not _sobre_boton(e.position):
				_joy_dedo = e.index
				_joy_centro = e.position
			elif e.position.x >= ancho * 0.4 and _cam_dedo == -1 and not _sobre_boton(e.position):
				_cam_dedo = e.index
		else:
			if e.index == _joy_dedo:
				_joy_dedo = -1
				joystick = Vector2.ZERO
				_perilla = Vector2.ZERO
			if e.index == _cam_dedo:
				_cam_dedo = -1
		_joy_base.queue_redraw()
	elif e is InputEventScreenDrag:
		if e.index == _joy_dedo:
			var d: Vector2 = e.position - _joy_centro
			_perilla = (d / 60.0).limit_length(1.0)
			joystick = (d / 60.0 * Partida.sens_mov).limit_length(1.0)
			_joy_base.queue_redraw()
		elif e.index == _cam_dedo:
			get_tree().current_scene.jugador.girar_camara(e.relative * 1.4)


## Joystick como en la web: un círculo fijo abajo a la izquierda; al tocar, se centra bajo el dedo.
func _dibujar_joystick() -> void:
	var m = get_tree().current_scene
	var k: float = m.hud.k if m and m.get("hud") else 1.0
	var radio: float = (56.0 * m.hud.u() if m and m.get("hud") else 65.0) * k
	var c := _joy_centro
	if _joy_dedo == -1:
		var alto := get_viewport().get_visible_rect().size.y
		c = Vector2(20 * k + radio, alto - 14 * k - radio)
		if m and m.get("hud"):
			c.y -= m.hud.abajo_extra() * k
	_joy_base.draw_circle(c, radio, Color(1, 1, 1, 0.08))
	_joy_base.draw_arc(c, radio, 0, TAU, 48, Color(1, 1, 1, 0.2), 2.0 * k, true)
	_joy_base.draw_circle(c + _perilla * radio, 28 * k, Color(1, 1, 1, 0.33))
	_joy_base.draw_arc(c + _perilla * radio, 28 * k, 0, TAU, 32, Color(1, 1, 1, 0.5), 2.0 * k, true)
