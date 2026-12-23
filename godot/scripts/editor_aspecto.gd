class_name EditorAspecto
extends Control
## Panel para crear al personaje o cambiarle el aspecto (drawCreate en f2_creador.js).
## Pestañas: clase, cuerpo, pelo, cara y ropa. Se usa encima de una Vista, que muestra al personaje.

signal listo(nombre: String)
signal volver

const PESTANAS := [["clase", "Clase"], ["cuerpo", "Cuerpo"], ["pelo", "Pelo"], ["cara", "Cara"], ["ropa", "Ropa"]]

var vista: Vista
var editar := false          # true: cambia a tu personaje sin tocar la clase
var bando := "patriotas"
var genero := "m"
var clase := "guerrero"
var arma := ""
var armadura := "ropa"
var ap := {}
var tab := "clase"
var _panel: PanelContainer
var _tabs: HBoxContainer
var _sc: ScrollContainer
var _caja: VBoxContainer
var _pie: PanelContainer
var _nombre: LineEdit
var _ancho := 320.0


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	ap = Vestuario.limpiar(ap)
	if editar:
		tab = "cara"
	elif arma == "":
		arma = Datos.armas_inicio(clase, bando)[0]
	_panel = PanelContainer.new()
	add_child(_panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 0)
	_panel.add_child(v)
	var cab := MarginContainer.new()
	for m in [["left", 14], ["right", 12], ["top", 8], ["bottom", 6]]:
		cab.add_theme_constant_override("margin_" + m[0], m[1])
	v.add_child(cab)
	var h := HBoxContainer.new()
	cab.add_child(h)
	var tt := VBoxContainer.new()
	tt.add_theme_constant_override("separation", -2)
	tt.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	h.add_child(tt)
	tt.add_child(Tema.texto("Tu aspecto" if editar else "Crea tu personaje", 20, Color("#ffe9a8")))
	tt.add_child(Tema.texto(Partida.nombre if editar else Datos.BANDOS[bando].nombre, 13, Tema.CLARO))
	var dado := Button.new()
	dado.custom_minimum_size = Vector2(46, 42)
	dado.tooltip_text = "Al azar"
	Tema.poner_estilo(dado, Tema.estilo(Color("#fff2c8"), Color("#d9b45a"), 13, 0, 4, 4, 4))
	dado.draw.connect(func():
		var c := dado.size / 2 - Vector2(0, 2)
		var o := Color("#33240a")
		dado.draw_rect(Rect2(c - Vector2(11, 11), Vector2(22, 22)), o, false, 2.5)
		for q in [Vector2(-5, -5), Vector2(5, 5), Vector2.ZERO, Vector2(5, -5), Vector2(-5, 5)]:
			dado.draw_circle(c + q, 2.3, Color("#c8353c")))
	dado.pressed.connect(_al_azar)
	h.add_child(dado)
	_tabs = HBoxContainer.new()
	_tabs.add_theme_constant_override("separation", 4)
	var mt := MarginContainer.new()
	mt.add_theme_constant_override("margin_left", 10)
	mt.add_theme_constant_override("margin_right", 10)
	mt.add_child(_tabs)
	v.add_child(mt)
	var raya := ColorRect.new()
	raya.color = Tema.ORO
	raya.custom_minimum_size.y = 3
	v.add_child(raya)
	_sc = ScrollContainer.new()
	_sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	_sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v.add_child(_sc)
	var mg := MarginContainer.new()
	mg.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	for m in [["left", 12], ["right", 12], ["top", 8], ["bottom", 12]]:
		mg.add_theme_constant_override("margin_" + m[0], m[1])
	_sc.add_child(mg)
	_caja = VBoxContainer.new()
	_caja.add_theme_constant_override("separation", 7)
	mg.add_child(_caja)
	# abajo: nombre, volver y comenzar
	_pie = PanelContainer.new()
	add_child(_pie)
	var p := HBoxContainer.new()
	p.alignment = BoxContainer.ALIGNMENT_CENTER
	p.add_theme_constant_override("separation", 8)
	_pie.add_child(p)
	if not editar:
		_nombre = LineEdit.new()
		_nombre.placeholder_text = "Tu nombre"
		_nombre.max_length = 16
		_nombre.custom_minimum_size = Vector2(150, 44)
		_nombre.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		_nombre.alignment = HORIZONTAL_ALIGNMENT_CENTER
		_nombre.add_theme_font_size_override("font_size", 17)
		_nombre.add_theme_stylebox_override("normal", Tema.estilo(Color(0.043, 0.063, 0.125, 0.9), Color(1, 1, 1, 0.4), 12, 2))
		_nombre.text_submitted.connect(func(_t): _nombre.release_focus())
		p.add_child(_nombre)
	var bv := Tema.accion("Volver", false)
	bv.pressed.connect(func(): volver.emit())
	p.add_child(bv)
	var bl := Tema.accion("Guardar" if editar else "Comenzar", true)
	bl.pressed.connect(func():
		var n := _nombre.text.strip_edges() if _nombre else ""
		listo.emit(n if n != "" else Datos.rol(bando, clase, genero)))
	p.add_child(bl)
	get_viewport().size_changed.connect(_acomodar)
	_acomodar()
	vista.libre = _libre
	vista.poner(look())
	vista.cerca = 1.0 if editar else 0.0


func _acomodar() -> void:
	var t := get_viewport().get_visible_rect().size
	if t.y > t.x:   # celular parado: el panel abajo
		_panel.add_theme_stylebox_override("panel", Tema.estilo(Color("#2b4cb0"), Tema.ORO, 20, 0, 0, 0))
		(_panel.get_theme_stylebox("panel") as StyleBoxFlat).border_width_top = 4
		_panel.position = Vector2(0, t.y * 0.44)
		_panel.size = Vector2(t.x, t.y * 0.56 - 66)
		_pie.add_theme_stylebox_override("panel", Tema.estilo(Color("#1c3488"), Color(0, 0, 0, 0), 0, 0, 12, 10))
		_pie.position = Vector2(0, t.y - 66)
		_pie.size = Vector2(t.x, 66)
		_ancho = t.x
	else:
		_ancho = minf(350, t.x * 0.42)
		_panel.add_theme_stylebox_override("panel", Tema.panel(3 if t.y < 520 else 4))
		var m := 6.0 if t.y < 520 else 12.0
		_panel.position = Vector2(12, m)
		_panel.size = Vector2(_ancho, t.y - m * 2)
		_pie.add_theme_stylebox_override("panel", StyleBoxEmpty.new())
		var libre := t.x - _ancho - 24
		var w := minf(libre - 16, 460)
		_pie.position = Vector2(_ancho + 24 + (libre - w) / 2, t.y - 58)
		_pie.size = Vector2(w, 44)
	_dibujar()


func _libre() -> Rect2:
	var t := get_viewport().get_visible_rect().size
	if t.y > t.x:
		return Rect2(0, 0, t.x, _panel.position.y)
	return Rect2(_ancho + 12, 0, t.x - _ancho - 12, _pie.position.y)


func look() -> Dictionary:
	return Datos.aspecto(bando, clase, genero, ap, arma, armadura)


# ---------------------------------------------------------------- opciones

func _cambio() -> void:
	_dibujar()
	vista.poner(look())


func _elegir(k: String, i: int) -> void:
	ap[k] = i
	_cambio()


func _rotulo(t: String) -> void:
	_caja.add_child(Tema.texto(t, 14, Color("#ffe9a8")))


## Aspecto para la foto de un botón: sin gorro, con los colores elegidos y lo que cambie ese botón.
func _para_foto(cambia: Dictionary, zona: String) -> Dictionary:
	var a := {}
	for k in ["x", "p", "c", "o"]:
		a[k] = ap[k]
	a.h = 0 if zona == "todo" else ap.h
	a.merge(cambia, true)
	return {"bando": bando, "clase": clase, "genero": genero, "ap": Vestuario.limpiar(a), "arma": "", "armadura": "ropa", "sin_gorro": bando != "mapuche"}


## Botón con foto y nombre abajo.
func _con_foto(nombre: String, elegido: bool, l: Dictionary, zona: String, al_tocar: Callable) -> Button:
	var b := Tema.opcion("", elegido)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.custom_minimum_size = Vector2(0, 88)
	b.clip_contents = true
	var v := VBoxContainer.new()
	v.set_anchors_preset(Control.PRESET_FULL_RECT)
	v.offset_top = 5
	v.offset_bottom = -5
	v.add_theme_constant_override("separation", 0)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	b.add_child(v)
	var f := TextureRect.new()
	f.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	f.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	f.size_flags_vertical = Control.SIZE_EXPAND_FILL
	f.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.add_child(f)
	var t := Tema.texto(nombre, 13)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	t.clip_text = true
	v.add_child(t)
	vista.foto(f, l, zona)
	b.pressed.connect(al_tocar)
	Tema.deslizable(b)
	return b


func _grilla(columnas := 3) -> GridContainer:
	var g := GridContainer.new()
	g.columns = columnas
	g.add_theme_constant_override("h_separation", 7)
	g.add_theme_constant_override("v_separation", 7)
	_caja.add_child(g)
	return g


func _rasgo(titulo: String, k: String, nombres: Array, zona := "") -> void:
	_rotulo(titulo)
	var g := _grilla()
	for i in nombres.size():
		g.add_child(_con_foto(nombres[i], ap[k] == i, _para_foto({k: i}, k if zona == "" else zona), k if zona == "" else zona, _elegir.bind(k, i)))


func _opciones(titulo: String, k: String, nombres: Array) -> void:
	_rotulo(titulo)
	var f := HFlowContainer.new()
	f.add_theme_constant_override("h_separation", 7)
	f.add_theme_constant_override("v_separation", 7)
	_caja.add_child(f)
	for i in nombres.size():
		var b := Tema.opcion(nombres[i], ap[k] == i)
		b.pressed.connect(_elegir.bind(k, i))
		f.add_child(Tema.deslizable(b))


func _colores(titulo: String, k: String, lista: Array, natural: int) -> void:
	_rotulo(titulo)
	var g := _grilla(6)
	for i in lista.size():
		var b := Button.new()
		b.custom_minimum_size = Vector2(0, 44)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		var c := int(lista[i]) if i else natural
		Tema.poner_estilo(b, Tema.estilo(Color.hex((c << 8) | 0xff), Tema.ORO if ap[k] == i else Color(1, 1, 1, 0.25), 13, 4 if ap[k] == i else 3))
		b.pressed.connect(_elegir.bind(k, i))
		g.add_child(Tema.deslizable(b))


## Los rasgos de la cara elegidos, para saber qué cara lista está puesta.
func _rostro(a: Dictionary) -> String:
	return str(Vestuario.colores().RASGOS.map(func(k): return int(a.get(k, 0))))


func _dibujar() -> void:
	if _caja == null:
		return
	vista.olvidar_cola()
	for c in _tabs.get_children():
		c.queue_free()
	for p in PESTANAS:
		if editar and p[0] == "clase":
			continue
		var on: bool = tab == p[0]
		var b := Button.new()
		b.text = p[1]
		b.clip_text = true
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.add_theme_font_size_override("font_size", 14)
		var s := Tema.estilo(Tema.ORO if on else Tema.AZUL, Color(0, 0, 0, 0), 11, 0, 2, 7)
		s.corner_radius_bottom_left = 0
		s.corner_radius_bottom_right = 0
		Tema.poner_estilo(b, s)
		if on:
			b.add_theme_color_override("font_color", Color("#33240a"))
			b.add_theme_color_override("font_hover_color", Color("#33240a"))
			b.add_theme_constant_override("outline_size", 0)
		b.pressed.connect(func():
			tab = p[0]
			vista.cerca = 1.0 if tab in ["pelo", "cara"] else 0.0
			_sc.scroll_vertical = 0
			_dibujar())
		_tabs.add_child(b)
	for c in _caja.get_children():
		_caja.remove_child(c)
		c.queue_free()
	var C := Vestuario.colores()
	var md := bando == "mapuche"
	var f := genero == "f"
	var nat := Vestuario.base(bando, genero, ap.x)
	match tab:
		"clase":
			_dibujar_clase()
		"pelo":
			_rasgo("Peinado", "h", C.PEINADOS.map(func(p): return p[1]), "todo")
			_colores("Color del pelo", "c", C.PELOS, int(nat.pelo))
			if not f:
				_rasgo("Barba", "b", C.BARBAS.map(func(p): return p[1]), "cara")
		"cara":
			_rotulo("Caras listas")
			var g := _grilla()
			for q in C.CARAS:
				var rasgos := {}
				for k in C.RASGOS:
					rasgos[k] = int(q[1].get(k, 0))
				g.add_child(_con_foto(q[0], _rostro(ap) == _rostro(rasgos), _para_foto(rasgos, "cara"), "cara", func():
					ap.merge(rasgos, true)
					_cambio()))
			_rasgo("Forma de la cara", "r", C.FORMAS)
			_rasgo("Ojos", "j", C.OJOS_F)
			_colores("Color de ojos", "o", C.OJOS, int(nat.ojos))
			_rasgo("Cejas", "q", C.CEJAS)
			_rasgo("Nariz", "n", C.NARICES)
			_rasgo("Boca", "m", C.BOCAS)
			_rasgo("Detalles", "d", C.DETALLES)
		"cuerpo":
			_opciones("Contextura", "w", C.CONTEXTURAS)
			_opciones("Estatura", "e", C.ESTATURAS)
			_colores("Piel", "p", C.PIELES, int(nat.piel))
		"ropa":
			_opciones("Trarilonko" if md else "Gorro", "g", C.GORRAS["mapuche" if md else "criollo"].map(func(p): return p[1]))
			var tela := 0x2f6fb5
			if bando == "realistas":
				tela = 0xb8323e
			elif md:
				tela = {"guerrero": 0x2f6f9f, "cazador": 0xb5344a, "hierbatero": 0x4f8a4a}[clase]
			_colores("Color de los tejidos" if md else "Color de la ropa", "t", C.TELAS, tela)
			_caja.add_child(Tema.texto("Cuando consigas armaduras, tu ropa va a cambiar con ellas.", 14, Tema.CLARO, true))


func _dibujar_clase() -> void:
	var C := Vestuario.colores()
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 7)
	_caja.add_child(h)
	for q in [["m", "Hombre"], ["f", "Mujer"]]:
		var b := Tema.opcion(q[1], genero == q[0], 16)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.pressed.connect(func():
			genero = q[0]
			ap.x = 0
			if genero == "f":
				ap.b = 0
			_cambio())
		h.add_child(b)
	_rotulo("Personaje listo")
	for i in range(1, C.LISTOS.size()):
		var l: Dictionary = C.LISTOS[i]
		var foto := TextureRect.new()
		foto.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		foto.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		foto.custom_minimum_size = Vector2(48, 48)
		vista.foto(foto, {"bando": bando, "clase": l.cls, "genero": l.gen, "ap": Vestuario.limpiar({"x": i}), "arma": "", "armadura": "ropa", "sin_gorro": bando != "mapuche"}, "cara")
		# un toque deja listo al personaje; otro toque lo quita
		_tarjeta(foto, l.n, l.d, "", ap.x == i, func():
			if ap.x == i:
				ap.x = 0
			else:
				ap = Vestuario.limpiar({"x": i})
				genero = l.gen
				clase = l.cls
				arma = Datos.armas_inicio(clase, bando)[0]
			_cambio())
	_rotulo("Clase")
	for c in Datos.CLASES:
		var on: bool = clase == c
		var kit := Datos.kit_heroe(bando, c, genero)
		_tarjeta(Iconos.control(Iconos.de_arma("", c), 34, Tema.ORO), Datos.rol(bando, c, genero), Datos.texto_clase(bando, c) if on else "", "%s  ·  %s" % [kit.habilidad.n, kit.especial.n] if on else "", on, func():
			clase = c
			ap.x = 0
			arma = Datos.armas_inicio(clase, bando)[0]
			_cambio())
	_rotulo("Arma")
	var g := _grilla()
	for k in Datos.armas_inicio(clase, bando):
		var l := Datos.aspecto(bando, clase, genero, {}, k)
		g.add_child(_con_foto(Datos.nombre_arma(k, bando), arma == k, l, "arma", func():
			arma = k
			_cambio()))
	_caja.add_child(Tema.texto(Datos.ARMAS[arma].d, 14, Tema.CLARO, true))


func _tarjeta(icono: Control, titulo: String, texto: String, extra: String, on: bool, al_tocar: Callable) -> void:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", Tema.estilo(Color("#3a66d4") if on else Tema.AZUL, Tema.ORO if on else Color(0, 0, 0, 0), 14, 3, 10, 7))
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	p.add_child(h)
	icono.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	h.add_child(icono)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 0)
	h.add_child(v)
	v.add_child(Tema.texto(titulo, 17))
	if texto != "":
		v.add_child(Tema.texto(texto, 13, Tema.CLARO, true))
	if extra != "":
		v.add_child(Tema.texto(extra, 13, Color("#ffe9a8"), true))
	var b := Button.new()
	b.flat = true
	b.focus_mode = Control.FOCUS_NONE
	for e in ["normal", "hover", "pressed"]:
		b.add_theme_stylebox_override(e, StyleBoxEmpty.new())
	b.pressed.connect(al_tocar)
	p.add_child(Tema.deslizable(b))
	_caja.add_child(p)


func _al_azar() -> void:
	var C := Vestuario.colores()
	if not editar:
		ap.x = 0
	for k in ["h", "c", "p", "o", "t", "g", "e", "w"] + Array(C.RASGOS):
		ap[k] = randi() % int(Vestuario.MAX[k])
	if randi() % 2:
		ap.d = 0
	ap.b = 1 + randi() % 2 if genero == "m" and randi() % 3 == 0 else 0
	_cambio()
