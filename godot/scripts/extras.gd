extends CanvasLayer
## Cofres, tienda de armas y armaduras y tablero de encargos «Se busca», como en la web
## (makeChests en e_game.js, drawShop y openBounties en f_ui.js, d2_gear.js).

var main
var cofres: Array = []          # [{i, nodo, tapa, x, z}]
var _panel: PanelContainer
var _titulo: Label
var _sub: Label
var _lista: VBoxContainer
var _tienda_npc = null          # null = solo ver tu equipo (desde el menú)


func iniciar(m) -> void:
	main = m
	layer = 5
	process_mode = Node.PROCESS_MODE_ALWAYS
	_crear_cofres()
	_crear_panel()


# ---------------------------------------------------------------- cofres

func _crear_cofres() -> void:
	var madera := StandardMaterial3D.new()
	madera.albedo_color = Color(0.55, 0.34, 0.18)
	var oro := StandardMaterial3D.new()
	oro.albedo_color = Color(0.95, 0.75, 0.25)
	oro.metallic = 0.6
	oro.roughness = 0.4
	var lista: Array = Datos.web().CHESTS
	for i in lista.size():
		var x := float(lista[i][0])
		var z := float(lista[i][1])
		var g := Node3D.new()
		main.add_child(g)
		g.global_position = Vector3(x, main.altura(x, z), z)
		g.rotation.y = randf() * TAU
		g.set_meta("cofre", i)
		_caja(g, Vector3(0, 0.3, 0), Vector3(1.1, 0.6, 0.7), madera)
		_caja(g, Vector3(0, 0.3, 0.36), Vector3(0.2, 0.25, 0.04), oro)
		var tapa := Node3D.new()           # gira desde el borde de atrás
		tapa.position = Vector3(0, 0.6, -0.35)
		g.add_child(tapa)
		_caja(tapa, Vector3(0, 0.12, 0.35), Vector3(1.14, 0.24, 0.74), madera)
		for bx in [-0.4, 0.4]:
			_caja(tapa, Vector3(bx, 0.12, 0.35), Vector3(0.08, 0.26, 0.76), oro)
		var abierto := Partida.cofres.has(i)
		if abierto:
			tapa.rotation.x = -1.9
		else:
			main.npcs.append(g)
		cofres.append({"i": i, "nodo": g, "tapa": tapa, "x": x, "z": z, "abierto": abierto})
		var sb := StaticBody3D.new()
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = Vector3(1.1, 0.8, 0.7)
		cs.shape = bs
		cs.position.y = 0.4
		sb.add_child(cs)
		g.add_child(sb)


func _caja(padre: Node3D, pos: Vector3, tam: Vector3, mt: Material) -> void:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = tam
	mi.mesh = bm
	mi.material_override = mt
	mi.position = pos
	padre.add_child(mi)


## Abre un cofre: reales y experiencia.
func abrir_cofre(n: Node3D) -> void:
	var i: int = n.get_meta("cofre")
	if Partida.cofres.has(i):
		return
	Partida.cofres.append(i)
	main.sonido.efecto("cofre")
	main.npcs.erase(n)
	var r := 25 + randi() % 35
	Partida.reales += r
	main.combate.ganar_xp(40)
	for c in cofres:
		if c.i == i:
			c.abierto = true
			var t := create_tween()
			t.tween_property(c.tapa, "rotation:x", -1.9, 0.5).set_trans(Tween.TRANS_BACK)
	main.combate.anillo(n.global_position, Color(1, 0.84, 0.4), 1.6, 0.6)
	main.ui.aviso("¡Cofre!", "+%d reales y experiencia" % r)
	Partida.guardar()


# ---------------------------------------------------------------- tienda y equipo

func _crear_panel() -> void:
	var centro := CenterContainer.new()
	centro.set_anchors_preset(Control.PRESET_FULL_RECT)
	centro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(centro)
	_panel = PanelContainer.new()
	var st := StyleBoxFlat.new()
	st.bg_color = Color(0.09, 0.1, 0.16, 0.97)
	st.border_color = Color(0.85, 0.68, 0.3)
	st.set_border_width_all(2)
	st.set_corner_radius_all(14)
	st.set_content_margin_all(18)
	_panel.add_theme_stylebox_override("panel", st)
	centro.add_child(_panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	_panel.add_child(v)
	_titulo = Label.new()
	_titulo.add_theme_font_size_override("font_size", 26)
	_titulo.add_theme_color_override("font_color", Color(1, 0.85, 0.3))
	v.add_child(_titulo)
	_sub = Label.new()
	_sub.add_theme_font_size_override("font_size", 15)
	_sub.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(_sub)
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.name = "scroll"
	v.add_child(sc)
	_lista = VBoxContainer.new()
	_lista.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_lista.add_theme_constant_override("separation", 6)
	sc.add_child(_lista)
	var cerrar := Button.new()
	cerrar.text = "Cerrar"
	cerrar.add_theme_font_size_override("font_size", 20)
	cerrar.custom_minimum_size.y = 44
	cerrar.pressed.connect(cerrar_tienda)
	v.add_child(cerrar)
	_panel.visible = false


func abierta() -> bool:
	return _panel.visible


## Abre la tienda de un armero (d) o, con d = null, solo tu equipo.
func abrir_tienda(d = null) -> void:
	_tienda_npc = d
	var vp := get_viewport().get_visible_rect().size
	_panel.custom_minimum_size.x = minf(640.0, vp.x - 24)
	(_lista.get_parent() as ScrollContainer).custom_minimum_size = Vector2(0, clampf(vp.y - 230, 220, 520))
	_dibujar_tienda()
	_panel.visible = true
	get_tree().paused = true


func cerrar_tienda() -> void:
	_panel.visible = false
	get_tree().paused = false


func _unhandled_input(e: InputEvent) -> void:
	if _panel.visible and e.is_action_pressed("ui_cancel"):
		cerrar_tienda()
		get_viewport().set_input_as_handled()


func _dibujar_tienda() -> void:
	for c in _lista.get_children():
		c.queue_free()
	var lvl: int = main.combate.miembros[0].lvl
	var d = _tienda_npc
	_titulo.text = d.name if d else "Tu equipo"
	_sub.text = "%s · Nivel %d · %d reales" % [Partida.nombre, lvl, Partida.reales]
	if d == null:
		_sub.text += " · Compra más en el armero de la Plaza o con el rütrafe del lof"
	var sg := func(v): return ("+" if v >= 0 else "") + str(v)
	_encabezado("Armas de " + Partida.rol().to_lower())
	for k in Datos.ARMAS:
		var w: Dictionary = Datos.ARMAS[k]
		if w.clase != Partida.clase or (d == null and not Partida.inv.has(k)):
			continue
		var stat := "Ataque %s · Velocidad %d%%" % [sg.call(w.atk), roundi(w.vel * 100)]
		if w.has("alcance"):
			stat += " · Alcance %s m" % str(w.alcance)
		if w.has("aturde"):
			stat += " · Aturde %d%%" % roundi(w.aturde * 100)
		if w.has("cura") and w.cura != 1.0:
			stat += " · Curación %d%%" % roundi(w.cura * 100)
		_fila("w", k, w, stat, Datos.nombre_arma(k, Partida.bando), lvl)
	_encabezado("Armaduras")
	for k in Datos.ARMADURAS:
		var a: Dictionary = Datos.ARMADURAS[k]
		if d == null and not Partida.inv.has(k):
			continue
		_fila("a", k, a, "Defensa %d%%" % roundi(a.def * 100), Datos.nombre_armadura(k, Partida.bando), lvl)


func _encabezado(t: String) -> void:
	var l := Label.new()
	l.text = t
	l.add_theme_font_size_override("font_size", 18)
	l.add_theme_color_override("font_color", Color(0.75, 0.85, 1.0))
	_lista.add_child(l)


func _fila(tipo: String, id: String, o: Dictionary, stat: String, nombre: String, lvl: int) -> void:
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	var puesto: bool = Partida.eq.get(tipo, "") == id
	var tiene := Partida.inv.has(id)
	var tx := RichTextLabel.new()
	tx.bbcode_enabled = true
	tx.fit_content = true
	tx.scroll_active = false
	tx.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tx.add_theme_font_size_override("normal_font_size", 15)
	tx.add_theme_font_size_override("bold_font_size", 17)
	tx.text = "[b]%s%s[/b]\n%s\n[color=#f6d98a]%s[/color]" % [nombre, "  (puesto)" if puesto else "", o.d, stat]
	h.add_child(tx)
	var b := Button.new()
	b.add_theme_font_size_override("font_size", 16)
	b.custom_minimum_size = Vector2(130, 44)
	b.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	var necesita := int(o.get("nivel", 1))
	if puesto:
		b.text = "Equipado"
		b.disabled = true
	elif tiene:
		b.text = "Equipar"
		b.pressed.connect(func(): _equipar(tipo, id))
	elif _tienda_npc == null:
		b.text = "No lo tienes"
		b.disabled = true
	elif lvl < necesita:
		b.text = "Nivel %d" % necesita
		b.disabled = true
	else:
		b.text = "Comprar · %d" % int(o.precio)
		b.disabled = Partida.reales < int(o.precio)
		b.pressed.connect(func():
			if Partida.reales < int(o.precio):
				return
			Partida.reales -= int(o.precio)
			Partida.inv.append(id)
			_equipar(tipo, id))
	h.add_child(b)
	_lista.add_child(h)


func _equipar(tipo: String, id: String) -> void:
	Partida.eq[tipo] = id
	main.combate.refrescar_heroe()
	Partida.guardar()
	_dibujar_tienda()


# ---------------------------------------------------------------- encargos «Se busca»

func abrir_encargos() -> void:
	var t := "Bandidos que nadie ha podido detener. En el mapa están marcados con una estrella dorada. Cuando pierden, se rinden y te dan la recompensa.\n\n"
	for b in Datos.ENCARGOS:
		var ok: bool = Partida.encargos.has(b.id)
		t += "[b][color=%s]%s%s[/color][/b] · Nivel %d · %d reales\n%s %s\n\n" % ["#8fd88f" if ok else "#f6d98a", "Cumplido: " if ok else "", b.n, b.nivel, b.r, b.d, "(Wallmapu)" if Sur.en_sur(float(b.pos[1])) else "(Santiago)"]
	main.ui.mostrar_historia("Se busca", t, Callable(), "%d de %d encargos cumplidos · Puedes hacerlos en cualquier orden" % [Partida.encargos.size(), Datos.ENCARGOS.size()])
