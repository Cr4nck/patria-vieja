extends CanvasLayer
## Inventario: tu personaje con lo que lleva puesto y todo lo que hay en la mochila (openPerfil en f2_creador.js).
## Desde aquí también se le cambia el aspecto. La tienda de los armeros sigue en extras.gd.

var main
var _raiz: Control
var _vista: Vista
var _panel: PanelContainer
var _sel := ["w", ""]
var _ancho := 0.0


func iniciar(m) -> void:
	main = m
	layer = 6
	process_mode = Node.PROCESS_MODE_ALWAYS
	get_viewport().size_changed.connect(func():
		if abierto() and _panel:
			_dibujar())


func abierto() -> bool:
	return _raiz != null


func abrir() -> void:
	if abierto():
		return
	get_tree().paused = true
	_raiz = Control.new()
	_raiz.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(_raiz)
	_vista = Vista.new()
	_raiz.add_child(_vista)
	_sel = ["w", Partida.eq.w]
	_vista.poner(_look())
	_dibujar()


func cerrar() -> void:
	if not abierto():
		return
	_raiz.queue_free()
	_raiz = null
	_panel = null
	get_tree().paused = false


func _unhandled_input(e: InputEvent) -> void:
	if abierto() and e.is_action_pressed("ui_cancel"):
		cerrar()
		get_viewport().set_input_as_handled()


func _look(eq := {}) -> Dictionary:
	return Datos.aspecto(Partida.bando, Partida.clase, Partida.genero, Partida.ap, eq.get("w", Partida.eq.w), eq.get("a", Partida.eq.a))


func _limpiar() -> void:
	for c in _raiz.get_children():
		if c != _vista:
			c.queue_free()
	_panel = null


func _libre() -> Rect2:
	var t := get_viewport().get_visible_rect().size
	if t.y > t.x:
		return Rect2(0, 0, t.x, t.y * 0.42 - 54)
	return Rect2(0, 0, t.x - _ancho - 12, t.y - 54)


func _nombre(k: String, id: String) -> String:
	return Datos.nombre_arma(id, Partida.bando) if k == "w" else Datos.nombre_armadura(id, Partida.bando)


func _foto(k: String, id: String) -> TextureRect:
	var f := TextureRect.new()
	f.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	f.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	f.mouse_filter = Control.MOUSE_FILTER_IGNORE
	f.set_anchors_preset(Control.PRESET_FULL_RECT)
	var l := _look({k: id})
	if k == "a":
		l.arma = ""
	_vista.foto(f, l, "arma" if k == "w" else "ropa")
	return f


func _dibujar() -> void:
	var bajada := 0
	if _panel:
		bajada = (_panel.get_child(0).get_child(1) as ScrollContainer).scroll_vertical
	_limpiar()
	_vista.olvidar_cola()
	_vista.cerca = 0.0
	_vista.libre = _libre
	var t := get_viewport().get_visible_rect().size
	var parado := t.y > t.x
	var bajo := t.y < 520
	_ancho = t.x if parado else minf(470, t.x * 0.52)
	_panel = PanelContainer.new()
	_raiz.add_child(_panel)
	if parado:
		var s := Tema.estilo(Color("#2b4cb0"), Tema.ORO, 20, 0, 0, 0)
		s.border_width_top = 4
		_panel.add_theme_stylebox_override("panel", s)
		_panel.position = Vector2(0, t.y * 0.42)
		_panel.size = Vector2(t.x, t.y * 0.58)
	else:
		var m := 6.0 if bajo else 12.0
		_panel.add_theme_stylebox_override("panel", Tema.panel(3 if bajo else 4))
		_panel.position = Vector2(t.x - _ancho - 12, m)
		_panel.size = Vector2(_ancho, t.y - m * 2)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 0)
	_panel.add_child(v)
	var cab := MarginContainer.new()
	for q in [["left", 14], ["right", 10], ["top", 8], ["bottom", 6]]:
		cab.add_theme_constant_override("margin_" + q[0], q[1])
	v.add_child(cab)
	var h := HBoxContainer.new()
	cab.add_child(h)
	var tt := VBoxContainer.new()
	tt.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tt.add_theme_constant_override("separation", -2)
	h.add_child(tt)
	var yo: Dictionary = main.combate.miembros[0]
	tt.add_child(Tema.texto(Partida.nombre, 20, Color("#ffe9a8")))
	tt.add_child(Tema.texto("%s · Nivel %d" % [Partida.rol(), yo.lvl], 13, Tema.CLARO))
	h.add_child(main.extras.boton_cerrar(cerrar))
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v.add_child(sc)
	var mg := MarginContainer.new()
	mg.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	for q in [["left", 12], ["right", 12], ["top", 4], ["bottom", 12]]:
		mg.add_theme_constant_override("margin_" + q[0], q[1])
	sc.add_child(mg)
	var caja := VBoxContainer.new()
	caja.add_theme_constant_override("separation", 8)
	mg.add_child(caja)
	_estadisticas(caja, yo)
	var fm := HBoxContainer.new()
	caja.add_child(fm)
	var a := Tema.texto("Mochila", 14, Color("#ffe9a8"))
	a.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	fm.add_child(a)
	fm.add_child(Tema.texto("%d reales" % Partida.reales, 14, Color("#ffe9a8")))
	_mochila(caja)
	_detalle(caja)
	caja.add_child(Tema.texto("Consigue más en el armero de la Plaza o con el rütrafe del lof.", 13, Tema.CLARO, true))
	_casillas(t, bajo)
	var ba := Tema.accion("Cambiar aspecto", false, 16)
	_raiz.add_child(ba)
	var l := _libre()
	ba.reset_size()
	ba.position = Vector2(l.get_center().x - ba.size.x / 2, l.end.y + 2)
	ba.pressed.connect(_cambiar_aspecto)
	if bajada > 0:
		await get_tree().process_frame
		if is_instance_valid(sc):
			sc.scroll_vertical = bajada


func _estadisticas(caja: Control, yo: Dictionary) -> void:
	var w := Datos.arma()
	var cb = main.combate
	var l := [["Ataque", str(roundi(cb._ataque_de(yo)))], ["Vida", str(int(yo.max))], ["Defensa", "%d%%" % roundi(minf(0.7, Datos.armadura().def + cb.ts("def")) * 100)], ["Velocidad", "%d%%" % roundi(float(w.vel) * 100)]]
	if w.has("alcance"):
		l.append(["Alcance", "%s m" % str(w.alcance)])
	if w.has("aturde"):
		l.append(["Aturdir", "%d%%" % roundi(float(w.aturde) * 100)])
	if w.get("cura", 1.0) != 1.0:
		l.append(["Curación", "%d%%" % roundi(float(w.cura) * 100)])
	var g := GridContainer.new()
	g.columns = mini(l.size(), 5) if _ancho > 380 else 3
	g.add_theme_constant_override("h_separation", 6)
	g.add_theme_constant_override("v_separation", 6)
	caja.add_child(g)
	for q in l:
		var p := PanelContainer.new()
		p.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		p.add_theme_stylebox_override("panel", Tema.estilo(Tema.AZUL, Color(0, 0, 0, 0), 11, 0, 8, 4))
		var v := VBoxContainer.new()
		v.add_theme_constant_override("separation", -5)
		p.add_child(v)
		v.add_child(Tema.texto(q[0], 12, Tema.CLARO))
		v.add_child(Tema.texto(q[1], 18))
		g.add_child(p)


func _mochila(caja: Control) -> void:
	var g := GridContainer.new()
	g.columns = 6
	g.add_theme_constant_override("h_separation", 6)
	g.add_theme_constant_override("v_separation", 6)
	caja.add_child(g)
	var cosas := []
	for k in Partida.inv:
		if Datos.ARMAS.has(k):
			cosas.append(["w", k])
	for k in Partida.inv:
		if Datos.ARMADURAS.has(k):
			cosas.append(["a", k])
	var lado := (_ancho - 24 - 8 - 5 * 6 - 14) / 6
	for i in maxi(12, ceili(cosas.size() / 6.0) * 6):
		var b := Button.new()
		b.custom_minimum_size = Vector2(lado, lado)
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		if i < cosas.size():
			var q: Array = cosas[i]
			var puesto: bool = Partida.eq[q[0]] == q[1]
			Tema.poner_estilo(b, Tema.estilo(Color("#2f7d55") if puesto else Tema.AZUL, Tema.ORO if _sel == q else Color(1, 1, 1, 0.17), 11, 3, 2, 2))
			b.tooltip_text = _nombre(q[0], q[1])
			b.add_child(_foto(q[0], q[1]))
			b.pressed.connect(func():
				_sel = q
				_dibujar())
		else:
			Tema.poner_estilo(b, Tema.estilo(Color(Tema.AZUL, 0.45), Color(1, 1, 1, 0.08), 11, 3, 2, 2))
			b.disabled = true
		g.add_child(Tema.deslizable(b))


func _dif(v: float, txt: String) -> String:
	if absf(v) < 0.001:
		return " [color=#cddcff]igual[/color]"
	return " [color=%s]%s %s[/color]" % ["#9df0a4" if v > 0 else "#ffb3a6", "+" if v > 0 else "−", txt]


func _detalle(caja: Control) -> void:
	var k: String = _sel[0]
	var id: String = _sel[1]
	var puesto: bool = Partida.eq[k] == id
	var o: Dictionary = Datos.ARMAS[id] if k == "w" else Datos.ARMADURAS[id]
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", Tema.estilo(Color("#1c3488"), Color(0, 0, 0, 0), 13, 0, 12, 9))
	caja.add_child(p)
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	p.add_child(h)
	var r := RichTextLabel.new()
	r.bbcode_enabled = true
	r.fit_content = true
	r.scroll_active = false
	r.mouse_filter = Control.MOUSE_FILTER_PASS
	r.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	r.add_theme_font_size_override("normal_font_size", 14)
	r.add_theme_font_size_override("bold_font_size", 17)
	var s := PackedStringArray()
	if k == "w":
		var e := Datos.arma()
		s.append("Ataque %s%d" % ["+" if o.atk >= 0 else "−", absi(o.atk)] + ("" if puesto else _dif(o.atk - e.atk, str(absi(o.atk - e.atk)))))
		s.append("Velocidad %d%%" % roundi(o.vel * 100) + ("" if puesto else _dif(o.vel - e.vel, "%d%%" % absi(roundi((o.vel - e.vel) * 100)))))
		if o.has("alcance"):
			var q: float = float(o.alcance) - float(e.get("alcance", o.alcance))
			s.append("Alcance %s m" % str(o.alcance) + ("" if puesto else _dif(q, "%.1f m" % absf(q))))
		if o.has("aturde"):
			s.append("Aturde %d%%" % roundi(o.aturde * 100))
		if o.get("cura", 1.0) != 1.0:
			s.append("Curación %d%%" % roundi(o.cura * 100))
	else:
		var e := Datos.armadura()
		s.append("Defensa %d%%" % roundi(o.def * 100) + ("" if puesto else _dif(o.def - e.def, "%d%%" % absi(roundi((o.def - e.def) * 100)))))
	r.text = "[b]%s[/b]\n%s\n[color=#dce7ff]%s[/color]" % [_nombre(k, id), o.d, "   ".join(s)]
	h.add_child(r)
	if puesto:
		var l := Tema.texto("Puesto", 15, Color("#9df0a4"))
		l.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		h.add_child(l)
	else:
		var b := Tema.accion("Equipar", true, 16)
		b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		b.pressed.connect(func():
			Partida.eq[k] = id
			main.combate.refrescar_heroe()
			main.sonido.efecto("ficha")
			Partida.guardar()
			_vista.poner(_look(), "Cheer")
			_dibujar())
		h.add_child(b)


## A la izquierda lo que lleva puesto; a la derecha los poderes de los mitos.
func _casillas(t: Vector2, bajo: bool) -> void:
	var lado := 56.0 if bajo else 72.0
	var libre := _libre()
	for i in 4:
		var v := VBoxContainer.new()
		v.mouse_filter = Control.MOUSE_FILTER_IGNORE
		v.add_theme_constant_override("separation", 1)
		var p := Panel.new()
		p.mouse_filter = Control.MOUSE_FILTER_IGNORE
		p.custom_minimum_size = Vector2(lado, lado)
		p.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		p.add_theme_stylebox_override("panel", Tema.estilo(Color("#1c3488", 0.88), Tema.ORO, 15, 3))
		v.add_child(p)
		var nombre := ""
		if i < 2:
			nombre = ["Arma", "Armadura"][i]
			p.add_child(_foto(["w", "a"][i], Partida.eq[["w", "a"][i]]))
		else:
			var id: String = Partida.ranuras_mito[i - 2]
			nombre = Datos.PODERES[id].n if id != "" else "Vence a un mito"
			var ic := Iconos.control("aturde" if id != "" else "candado", lado * 0.55, Color(1, 1, 1, 1.0 if id != "" else 0.6))
			ic.position = Vector2.ONE * lado * 0.225
			p.add_child(ic)
		var l := Tema.texto(nombre, 12, Color.WHITE, true)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		l.add_theme_constant_override("outline_size", 5)
		l.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.7))
		l.custom_minimum_size.x = lado + 14
		v.add_child(l)
		_raiz.add_child(v)
		var y0 := (libre.size.y - lado * 2 - 60) / 2
		v.position = Vector2(10 if i < 2 else libre.end.x - lado - 24, maxf(6, y0) + (i % 2) * (lado + 36))


func _cambiar_aspecto() -> void:
	_limpiar()
	var ed := EditorAspecto.new()
	ed.vista = _vista
	ed.editar = true
	ed.bando = Partida.bando
	ed.genero = Partida.genero
	ed.clase = Partida.clase
	ed.arma = Partida.eq.w
	ed.armadura = Partida.eq.a
	ed.ap = Partida.ap.duplicate()
	_raiz.add_child(ed)
	var fin := func():
		ed.queue_free()
		_vista.poner(_look())
		_dibujar()
	ed.volver.connect(fin)
	ed.listo.connect(func(_n):
		Partida.ap = Vestuario.limpiar(ed.ap)
		Partida.guardar()
		main.combate.refrescar_heroe()
		fin.call())
