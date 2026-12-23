extends CanvasLayer
## Inicio y creación de personaje (f2_creador.js): eliges tu partida viendo a tu personaje, o creas uno nuevo:
## dónde partir (define el bando) y luego clase, cuerpo, pelo, cara, ropa y nombre.
## Al terminar emite "listo". Si el jugador continúa una partida, Partida ya viene cargada.

signal listo(continuar: bool)

var _imagen: TextureRect
var _capa: Control           # la pantalla de ahora
var _vista: Vista
var _elegida := 0
var _libre_r := Rect2()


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
	get_viewport().size_changed.connect(func():
		if _elegida > 0:
			_inicio())
	_mostrar_portada()


## Pantalla de inicio: la portada completa y un botón para empezar.
func _mostrar_portada() -> void:
	_nueva_capa()
	var b := Tema.accion("Toca para comenzar", true, 26)
	b.custom_minimum_size = Vector2(320, 64)
	b.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM, Control.PRESET_MODE_MINSIZE, 30)
	_capa.add_child(b)
	b.pressed.connect(_inicio)


func _nueva_capa() -> void:
	if _capa:
		_capa.queue_free()
	_capa = Control.new()
	_capa.set_anchors_preset(Control.PRESET_FULL_RECT)
	_capa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(_capa)


func _abrir_vista() -> void:
	if _vista == null:
		_vista = Vista.new()
		add_child(_vista)
		move_child(_vista, 2)


func _cerrar_vista() -> void:
	if _vista:
		_vista.queue_free()
		_vista = null


# ---------------------------------------------------------------- 1. tus partidas

func _inicio() -> void:
	var partidas := {}
	for r in [1, 2, 3]:
		var d := Partida.resumen(r)
		if not d.is_empty() and Datos.BANDOS.has(d.get("bando", "")) and Datos.CLASES.has(d.get("clase", "")):
			partidas[r] = d
	if partidas.is_empty():
		Partida.ranura = 1
		_elegir_bando(false)
		return
	if not partidas.has(_elegida):
		_elegida = Partida.ranura if partidas.has(Partida.ranura) else partidas.keys()[0]
	_nueva_capa()
	_abrir_vista()
	var d: Dictionary = partidas[_elegida]
	var eq: Dictionary = d.get("eq", {})
	_vista.cerca = 0.0
	_vista.poner(Datos.aspecto(d.bando, d.clase, d.get("genero", "m"), Vestuario.limpiar(d.get("ap", {})), eq.get("w", ""), eq.get("a", "ropa")))
	var t := get_viewport().get_visible_rect().size
	var parado := t.y > t.x
	var bajo := t.y < 520
	# sombra para que se lea el texto
	var g := Gradient.new()
	g.set_color(0, Color(0.043, 0.063, 0.125, 0.8))
	g.set_color(1, Color(0.043, 0.063, 0.125, 0.0))
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.fill_from = Vector2(0, 1) if parado else Vector2.ZERO
	gt.fill_to = Vector2(0, 0.4) if parado else Vector2(0.62, 0)
	var velo := TextureRect.new()
	velo.texture = gt
	velo.set_anchors_preset(Control.PRESET_FULL_RECT)
	velo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_capa.add_child(velo)
	var ancho := t.x - 32 if parado else minf(340, t.x * 0.44)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 5 if bajo else 9)
	v.custom_minimum_size.x = ancho
	_capa.add_child(v)
	v.add_child(Tema.texto("Patria Vieja", 30 if bajo else 50))
	if not bajo:
		v.add_child(Tema.texto("Santiago y el Wallmapu, 1810", 18, Tema.CLARO))
	for r in [1, 2, 3]:
		var b := Button.new()
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		b.add_theme_font_size_override("font_size", 15)
		if partidas.has(r):
			var q: Dictionary = partidas[r]
			var nv := int(q.niveles.yo[0]) if q.get("niveles", {}).has("yo") else 2
			b.text = "%s\n%s · Nivel %d" % [q.get("nombre", "Tu personaje"), Datos.rol_completo(q.bando, q.clase, q.get("genero", "m")), nv]
			b.clip_text = true
			Tema.poner_estilo(b, Tema.estilo(Color("#3b6fe0") if r == _elegida else Color(0.137, 0.25, 0.63, 0.9), Tema.ORO if r == _elegida else Color(1, 1, 1, 0.2), 15, 3, 12, 4 if bajo else 7))
			b.pressed.connect(func():
				_elegida = r
				_inicio())
		else:
			b.text = "+ Nueva partida"
			Tema.poner_estilo(b, Tema.estilo(Color(0.043, 0.063, 0.125, 0.65), Color(1, 1, 1, 0.25), 15, 2, 12, 4 if bajo else 8))
			b.pressed.connect(func():
				Partida.ranura = r
				_elegir_bando(true))
		v.add_child(b)
	var jugar := Tema.accion("Jugar", true, 20 if bajo else 25)
	jugar.pressed.connect(func():
		if Partida.cargar(_elegida):
			_terminar(true))
	v.add_child(jugar)
	_modo(v, bajo)
	var borrar := Button.new()
	borrar.text = "Borrar a %s" % d.get("nombre", "tu personaje")
	borrar.flat = true
	borrar.add_theme_font_size_override("font_size", 13)
	for e in ["normal", "hover", "pressed"]:
		borrar.add_theme_stylebox_override(e, Tema.estilo(Color(0, 0, 0, 0), Color(0, 0, 0, 0), 4, 0, 4, 2))
	borrar.pressed.connect(func():
		if not borrar.has_meta("seguro"):
			borrar.set_meta("seguro", true)
			borrar.text = "¿Seguro? Toca otra vez para borrar"
			return
		DirAccess.remove_absolute(ProjectSettings.globalize_path(Partida.archivo(_elegida)))
		_inicio())
	v.add_child(borrar)
	var alto := v.get_combined_minimum_size().y
	v.position = Vector2(16, t.y - alto - 16) if parado else Vector2(24, maxf(6, (t.y - alto) / 2))
	_libre_r = Rect2(0, 20, t.x, t.y - alto - 40) if parado else Rect2(ancho + 36, 0, t.x - ancho - 36, t.y)
	_vista.libre = func(): return _libre_r


## Jugar solo o en línea (sala pública, o privada con un código).
func _modo(v: VBoxContainer, bajo: bool) -> void:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 7)
	v.add_child(h)
	var bs: Array[Button] = []
	for q in [[false, "Jugar solo"], [true, "Jugar en línea"]]:
		var b := Tema.opcion(q[1], Partida.en_linea == q[0], 14)
		b.custom_minimum_size.y = 34 if bajo else 42
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		h.add_child(b)
		bs.append(b)
	var sala := LineEdit.new()
	sala.placeholder_text = "Código de sala (opcional)"
	sala.tooltip_text = "Sin código entras a la sala pública. Con código juegan solo tus amigos."
	sala.text = Partida.sala
	sala.max_length = 24
	sala.alignment = HORIZONTAL_ALIGNMENT_CENTER
	sala.visible = Partida.en_linea
	v.add_child(sala)
	sala.text_changed.connect(func(x):
		Partida.sala = Partida.limpiar_sala(x)
		Partida.guardar_ajustes())
	for i in 2:
		bs[i].pressed.connect(func():
			Partida.en_linea = i == 1
			Partida.guardar_ajustes()
			_inicio())


# ---------------------------------------------------------------- 2. dónde partir

func _elegir_bando(con_volver: bool) -> void:
	_cerrar_vista()
	_nueva_capa()
	_imagen.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
	var velo := ColorRect.new()
	velo.color = Color(0.043, 0.063, 0.125, 0.72)
	velo.set_anchors_preset(Control.PRESET_FULL_RECT)
	_capa.add_child(velo)
	var t := get_viewport().get_visible_rect().size
	var parado := t.y > t.x
	var centro := CenterContainer.new()
	centro.set_anchors_preset(Control.PRESET_FULL_RECT)
	_capa.add_child(centro)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 12)
	centro.add_child(v)
	var tt := Tema.texto("¿Dónde quieres partir?", 28, Tema.ORO)
	tt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(tt)
	var g := GridContainer.new()
	g.columns = 1 if parado else 3
	g.add_theme_constant_override("h_separation", 10)
	g.add_theme_constant_override("v_separation", 10)
	v.add_child(g)
	var w := t.x - 40 if parado else minf(300, (t.x - 60) / 3)
	for clave in Datos.BANDOS:
		var b: Dictionary = Datos.BANDOS[clave]
		var btn := Button.new()
		btn.text = "%s\n%s\n\n%s" % [b.lugar, b.nombre, b.resumen]
		btn.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		btn.add_theme_font_size_override("font_size", 16)
		btn.custom_minimum_size = Vector2(w, 120 if parado else 190)
		btn.disabled = not b.disponible
		Tema.poner_estilo(btn, Tema.estilo((b.color as Color).darkened(0.35), b.color.lightened(0.35), 18, 3, 14, 10))
		btn.pressed.connect(_crear_personaje.bind(clave))
		g.add_child(btn)
	if con_volver:
		var bv := Tema.accion("Volver", false)
		bv.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		bv.pressed.connect(_inicio)
		v.add_child(bv)


# ---------------------------------------------------------------- 3. personaje

func _crear_personaje(bando: String) -> void:
	_nueva_capa()
	_abrir_vista()
	_elegida = 0
	_vista.giro = 0.12
	var ed := EditorAspecto.new()
	ed.vista = _vista
	ed.bando = bando
	_capa.add_child(ed)
	ed.volver.connect(_elegir_bando.bind(true))
	ed.listo.connect(func(nombre: String):
		Partida.nueva(nombre, ed.genero, ed.clase, ed.bando, ed.ap, ed.arma)
		_terminar(false))


func _terminar(continuar: bool) -> void:
	visible = false
	_cerrar_vista()
	listo.emit(continuar)
	queue_free()
