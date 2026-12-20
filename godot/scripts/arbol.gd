extends CanvasLayer
## Árbol de habilidades (tecla T o desde el Menú) y maestros de entrenamiento, como en la web
## (openTree, drawTree y openTrainer en web/parts/d3_extra.js).

var main
var _panel: PanelContainer
var _sub: RichTextLabel
var _cols: HBoxContainer
var _pie: Label
var _maestro: PanelContainer
var _maestro_txt: RichTextLabel
var _maestro_cajas: VBoxContainer
var _d_maestro = null


func iniciar(m) -> void:
	main = m
	layer = 5
	process_mode = Node.PROCESS_MODE_ALWAYS
	_panel = _crear_panel("Árbol de habilidades")
	var v: VBoxContainer = _panel.get_child(0)
	_sub = RichTextLabel.new()
	_sub.bbcode_enabled = true
	_sub.fit_content = true
	_sub.scroll_active = false
	_sub.add_theme_font_size_override("normal_font_size", 15)
	v.add_child(_sub)
	v.move_child(_sub, 1)
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.name = "scroll"
	v.add_child(sc)
	v.move_child(sc, 2)
	_cols = HBoxContainer.new()
	_cols.add_theme_constant_override("separation", 8)
	_cols.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sc.add_child(_cols)
	_pie = Label.new()
	_pie.add_theme_font_size_override("font_size", 14)
	_pie.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_pie.add_theme_color_override("font_color", Color(0.8, 0.82, 0.88))
	v.add_child(_pie)
	v.move_child(_pie, 3)
	_panel.visible = false

	_maestro = _crear_panel("")
	var vm: VBoxContainer = _maestro.get_child(0)
	_maestro_txt = RichTextLabel.new()
	_maestro_txt.bbcode_enabled = true
	_maestro_txt.fit_content = true
	_maestro_txt.scroll_active = false
	_maestro_txt.custom_minimum_size.x = 420
	_maestro_txt.add_theme_font_size_override("normal_font_size", 16)
	vm.add_child(_maestro_txt)
	vm.move_child(_maestro_txt, 1)
	_maestro_cajas = VBoxContainer.new()
	_maestro_cajas.add_theme_constant_override("separation", 8)
	vm.add_child(_maestro_cajas)
	vm.move_child(_maestro_cajas, 2)
	_maestro.visible = false


func _crear_panel(titulo: String) -> PanelContainer:
	var centro := CenterContainer.new()
	centro.set_anchors_preset(Control.PRESET_FULL_RECT)
	centro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(centro)
	var p := PanelContainer.new()
	var st := StyleBoxFlat.new()
	st.bg_color = Color(0.09, 0.1, 0.16, 0.97)
	st.border_color = Color(0.85, 0.68, 0.3)
	st.set_border_width_all(2)
	st.set_corner_radius_all(14)
	st.set_content_margin_all(16)
	p.add_theme_stylebox_override("panel", st)
	centro.add_child(p)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	p.add_child(v)
	var t := Label.new()
	t.text = titulo
	t.name = "titulo"
	t.add_theme_font_size_override("font_size", 26)
	t.add_theme_color_override("font_color", Color(1, 0.85, 0.3))
	v.add_child(t)
	var cerrar := Button.new()
	cerrar.text = "Cerrar"
	cerrar.add_theme_font_size_override("font_size", 20)
	cerrar.custom_minimum_size.y = 44
	cerrar.pressed.connect(func():
		p.visible = false
		get_tree().paused = false)
	v.add_child(cerrar)
	return p


func abierto() -> bool:
	return _panel.visible or _maestro.visible


func _unhandled_input(e: InputEvent) -> void:
	if abierto() and e.is_action_pressed("ui_cancel"):
		_panel.visible = false
		_maestro.visible = false
		get_tree().paused = false
		get_viewport().set_input_as_handled()
	elif e is InputEventKey and e.pressed and not e.echo and e.physical_keycode == KEY_T:
		if _panel.visible:
			_panel.visible = false
			get_tree().paused = false
		elif not get_tree().paused and not main.ui.dialogo_abierto():
			abrir_arbol()
		get_viewport().set_input_as_handled()


# ---------------------------------------------------------------- árbol

func abrir_arbol() -> void:
	_maestro.visible = false
	var vp := get_viewport().get_visible_rect().size
	_panel.custom_minimum_size.x = minf(760.0, vp.x - 20)
	(_panel.get_child(0).get_node("scroll") as ScrollContainer).custom_minimum_size = Vector2(0, clampf(vp.y - 260, 220, 560))
	_dibujar()
	_panel.visible = true
	get_tree().paused = true


func _nivel_heroe() -> int:
	for m in main.combate.miembros:
		if m.id == "yo":
			return m.lvl
	return 1


func _puede(br: Dictionary, i: int) -> bool:
	var n: Dictionary = br.nodos[i]
	if Partida.arbol.has(n.id):
		return false
	if i > 0 and not Partida.arbol.has(br.nodos[i - 1].id):
		return false
	return _nivel_heroe() >= Datos.ARBOL_NIVEL[i] and main.combate.puntos_arbol() > 0


func _dibujar() -> void:
	for c in _cols.get_children():
		c.queue_free()
	var pts: int = main.combate.puntos_arbol()
	var lvl := _nivel_heroe()
	_sub.text = "%s · %s · Nivel %d · [b][color=#f6d98a]%d punto%s libre%s[/color][/b]" % [Partida.nombre, Partida.rol(), lvl, pts, "" if pts == 1 else "s", "" if pts == 1 else "s"]
	var ancho := (_panel.custom_minimum_size.x - 60) / 3.0
	for br in Datos.ARBOL.get(Partida.clase, []):
		var col := VBoxContainer.new()
		col.custom_minimum_size.x = ancho
		col.add_theme_constant_override("separation", 6)
		var hd := Label.new()
		hd.text = br.n
		hd.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		hd.add_theme_font_size_override("font_size", 19)
		hd.add_theme_color_override("font_color", Color(0.75, 0.85, 1.0))
		col.add_child(hd)
		for i in br.nodos.size():
			var n: Dictionary = br.nodos[i]
			var tiene := Partida.arbol.has(n.id)
			var puede := _puede(br, i)
			var estado := ""
			if tiene:
				estado = "Aprendida"
			elif lvl < Datos.ARBOL_NIVEL[i]:
				estado = "Nivel %d" % Datos.ARBOL_NIVEL[i]
			elif puede:
				estado = "Aprender"
			elif i > 0 and not Partida.arbol.has(br.nodos[i - 1].id):
				estado = "Requiere la anterior"
			else:
				estado = "Sin puntos"
			var b := Button.new()
			b.text = "%s\n%s\n[%s]" % [n.n, n.d, estado]
			b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			b.custom_minimum_size = Vector2(ancho, 96)
			b.add_theme_font_size_override("font_size", 14)
			b.focus_mode = Control.FOCUS_NONE
			if tiene:
				b.add_theme_color_override("font_disabled_color", Color(0.6, 0.95, 0.6))
			elif puede:
				b.add_theme_color_override("font_color", Color(1, 0.88, 0.45))
			b.disabled = not puede
			var nid: String = n.id
			b.pressed.connect(func():
				if not Partida.arbol.has(nid) and main.combate.puntos_arbol() > 0:
					Partida.arbol.append(nid)
					main.combate.refrescar_vida()
					Partida.guardar()
					_dibujar())
			col.add_child(b)
		_cols.add_child(col)
	# poderes de mito: elegir cuáles van en las casillas Z y X
	if not Partida.mitos.is_empty():
		var col := VBoxContainer.new()
		col.custom_minimum_size.x = ancho
		var hd := Label.new()
		hd.text = "Poderes de mito"
		hd.add_theme_font_size_override("font_size", 19)
		hd.add_theme_color_override("font_color", Color(0.8, 0.75, 1.0))
		col.add_child(hd)
		var teclas := ["3", "4"] if main.ui.es_tactil() else ["Z", "X"]
		for id in Partida.mitos:
			var P: Dictionary = Datos.PODERES[id]
			var l := Label.new()
			l.text = "%s: %s Recarga %d s." % [P.n, P.d, int(P.cd)]
			l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			l.custom_minimum_size.x = ancho
			l.add_theme_font_size_override("font_size", 14)
			col.add_child(l)
			var h := HBoxContainer.new()
			for k in 2:
				var b := Button.new()
				var ya: bool = Partida.ranuras_mito[k] == id
				b.text = ("En " if ya else "Poner en ") + teclas[k]
				b.disabled = ya
				b.add_theme_font_size_override("font_size", 14)
				var kk := k
				var pid: String = id
				b.pressed.connect(func():
					var otra: int = Partida.ranuras_mito.find(pid)
					if otra >= 0:
						Partida.ranuras_mito[otra] = Partida.ranuras_mito[kk]
					Partida.ranuras_mito[kk] = pid
					Partida.guardar()
					_dibujar())
				h.add_child(b)
			col.add_child(h)
		_cols.add_child(col)
	var bl: Dictionary = Datos.BLOQUEOS[Partida.clase]
	_pie.text = "Cada nivel te da un punto. Las habilidades de abajo piden la de arriba. Bloqueo de tu clase: %s (%s): %s" % [bl.n, "botón Bloquear" if main.ui.es_tactil() else "tecla K o clic derecho", bl.d]


# ---------------------------------------------------------------- maestros

func abrir_maestro(d: Dictionary) -> void:
	_d_maestro = d
	_panel.visible = false
	var lv := _nivel_heroe()
	var costo := 40 + lv * 10
	var olvido := 60 + lv * 10
	(_maestro.get_child(0).get_node("titulo") as Label).text = d.name
	_maestro_txt.text = "[color=#c8d0e0]%s[/color]\n\n%s\n\nTienes [b][color=#f6d98a]%d reales[/color][/b]." % [d.role, d.get("say2", "¿Quieres entrenar? Te pongo un rival de tu nivel. Si ganas, aprendes el doble."), Partida.reales]
	for c in _maestro_cajas.get_children():
		c.queue_free()
	_boton_maestro("Combate de práctica · %d reales" % costo, func():
		if Partida.reales < costo:
			main.ui.aviso("Te faltan reales", "")
			return
		if main.combate.rivales.any(func(r): return is_instance_valid(r) and r.practica and r.estado != "down"):
			main.ui.aviso("Ya tienes un rival de práctica esperando", "")
			return
		Partida.reales -= costo
		_maestro.visible = false
		get_tree().paused = false
		var a := randf() * TAU
		var tipo: String = {"realistas": "Alborotador", "mapuche": "Cuatrero"}.get(Partida.bando, "Salteador")
		var r = main.combate.aparecer(float(d.pos[0]) + sin(a) * 6, float(d.pos[1]) + cos(a) * 6, lv + 1, tipo, {"nombre": "Rival de práctica"})
		r.practica = true
		main.ui.aviso("¡Combate de práctica!", "Haz que se rinda"))
	_boton_maestro("Ver mi árbol de habilidades", func(): abrir_arbol())
	_boton_maestro("Olvidar habilidades y repartir de nuevo · %d reales" % olvido, func():
		if Partida.arbol.is_empty():
			main.ui.aviso("Aún no has aprendido habilidades", "")
			return
		if Partida.reales < olvido:
			main.ui.aviso("Te faltan reales", "")
			return
		Partida.reales -= olvido
		Partida.arbol = []
		main.combate.refrescar_vida()
		Partida.guardar()
		main.ui.aviso("Olvidaste tus habilidades", "Tienes %d puntos para repartir." % main.combate.puntos_arbol())
		abrir_maestro(d))
	_maestro.visible = true
	get_tree().paused = true


func _boton_maestro(t: String, f: Callable) -> void:
	var b := Button.new()
	b.text = t
	b.add_theme_font_size_override("font_size", 18)
	b.custom_minimum_size = Vector2(420, 46)
	b.pressed.connect(f)
	_maestro_cajas.add_child(b)
