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


# ---------------------------------------------------------------- inventario y tienda
## Como en los juegos de celular: arriba tus estadísticas, al medio pestañas (armas o
## armaduras) con tarjetas que comparan con lo que llevas puesto, y abajo lo equipado.

const ORO := Color("#f6d98a")
const VERDE := "#8fe08f"
const ROJO := "#ff8a7a"
var _stats: HFlowContainer
var _pestanas: HBoxContainer
var _pestana := "w"
var _equipado: HBoxContainer
var _cerrar_x: Button


func _estilo(col: Color, borde := Color(0, 0, 0, 0), radio := 12, ancho := 2, margen := 10) -> StyleBoxFlat:
	var st := StyleBoxFlat.new()
	st.bg_color = col
	if borde.a > 0:
		st.border_color = borde
		st.set_border_width_all(ancho)
	st.set_corner_radius_all(radio)
	st.set_content_margin_all(margen)
	return st


## Botón rojo grande con una X para cerrar (se usa también en Ajustes).
static func boton_cerrar(al_tocar: Callable) -> Button:
	var b := Button.new()
	b.custom_minimum_size = Vector2(64, 44)
	b.focus_mode = Control.FOCUS_NONE
	for estado in ["normal", "hover", "pressed"]:
		var st := StyleBoxFlat.new()
		st.bg_color = Color("#d8344f") if estado != "pressed" else Color("#a82a40")
		st.border_color = Color("#ff9aa8") if estado == "hover" else Color("#7a1828")
		st.set_border_width_all(2)
		st.border_width_bottom = 5
		st.set_corner_radius_all(12)
		b.add_theme_stylebox_override(estado, st)
	var x := Iconos.control("x", 30)
	x.set_anchors_preset(Control.PRESET_CENTER)
	x.position = Vector2(-15, -17)
	b.add_child(x)
	b.pressed.connect(al_tocar)
	return b


func _crear_panel() -> void:
	var centro := CenterContainer.new()
	centro.set_anchors_preset(Control.PRESET_FULL_RECT)
	centro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(centro)
	_panel = PanelContainer.new()
	_panel.add_theme_stylebox_override("panel", _estilo(Color("#2a4aa8"), Color("#ffd25a"), 22, 4, 16))
	centro.add_child(_panel)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	_panel.add_child(v)
	var cab := HBoxContainer.new()
	v.add_child(cab)
	var tv := VBoxContainer.new()
	tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tv.add_theme_constant_override("separation", 0)
	cab.add_child(tv)
	_titulo = Label.new()
	_titulo.add_theme_font_size_override("font_size", 26)
	_titulo.add_theme_color_override("font_color", ORO)
	tv.add_child(_titulo)
	_sub = Label.new()
	_sub.add_theme_font_size_override("font_size", 14)
	_sub.add_theme_color_override("font_color", Color(0.8, 0.84, 0.95))
	_sub.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	tv.add_child(_sub)
	_cerrar_x = boton_cerrar(cerrar_tienda)
	_cerrar_x.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	cab.add_child(_cerrar_x)
	# estadísticas
	var caja_st := PanelContainer.new()
	caja_st.add_theme_stylebox_override("panel", _estilo(Color(0.04, 0.05, 0.1, 0.8), Color(0, 0, 0, 0), 12, 0, 8))
	v.add_child(caja_st)
	_stats = HFlowContainer.new()
	_stats.add_theme_constant_override("h_separation", 8)
	_stats.add_theme_constant_override("v_separation", 6)
	caja_st.add_child(_stats)
	# pestañas
	_pestanas = HBoxContainer.new()
	_pestanas.add_theme_constant_override("separation", 8)
	v.add_child(_pestanas)
	for p in [["w", "Armas"], ["a", "Armaduras"]]:
		var b := Button.new()
		b.text = "   " + p[1]
		b.custom_minimum_size = Vector2(150, 40)
		b.add_theme_font_size_override("font_size", 17)
		b.focus_mode = Control.FOCUS_NONE
		var ic := Iconos.control("espada" if p[0] == "w" else "armadura", 22, ORO)
		ic.position = Vector2(10, 9)
		b.add_child(ic)
		var id: String = p[0]
		b.pressed.connect(func():
			_pestana = id
			_dibujar_tienda())
		b.set_meta("id", id)
		_pestanas.add_child(b)
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.name = "scroll"
	v.add_child(sc)
	_lista = VBoxContainer.new()
	_lista.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_lista.add_theme_constant_override("separation", 8)
	sc.add_child(_lista)
	# equipado
	var et := Label.new()
	et.text = "Equipado  ·  arrastra aquí un arma o armadura"
	et.add_theme_font_size_override("font_size", 17)
	et.add_theme_color_override("font_color", ORO)
	et.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(et)
	_equipado = HBoxContainer.new()
	_equipado.alignment = BoxContainer.ALIGNMENT_CENTER
	_equipado.add_theme_constant_override("separation", 8)
	v.add_child(_equipado)
	_panel.visible = false


func abierta() -> bool:
	return _panel.visible


## Abre la tienda de un armero (d) o, con d = null, tu inventario.
func abrir_tienda(d = null) -> void:
	_tienda_npc = d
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


func _icono_clase() -> String:
	return {"guerrero": "espada", "cazador": "ballesta", "hierbatero": "baston"}.get(Partida.clase, "espada")


func _chip(tipo: String, valor: String, nombre: String) -> Control:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _estilo(Color(1, 1, 1, 0.06), Color(0, 0, 0, 0), 10, 0, 6))
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 6)
	p.add_child(h)
	var col: Color = {"ataque": Color("#ffd27a"), "vida": Color("#ff6b6b"), "defensa": Color("#8ab8ff"), "velocidad": Color("#9fe3ff"), "alcance": Color("#c9b8ff"), "regen": Color("#7ee07a"), "aturde": Color("#b48cff")}.get(tipo, Color.WHITE)
	h.add_child(Iconos.control(tipo, 26, col))
	var vv := VBoxContainer.new()
	vv.add_theme_constant_override("separation", -4)
	h.add_child(vv)
	var a := Label.new()
	a.text = valor
	a.add_theme_font_size_override("font_size", 18)
	vv.add_child(a)
	var b := Label.new()
	b.text = nombre
	b.add_theme_font_size_override("font_size", 11)
	b.add_theme_color_override("font_color", Color(1, 1, 1, 0.65))
	vv.add_child(b)
	return p


func _dibujar_tienda() -> void:
	var vp := get_viewport().get_visible_rect().size
	var ancho := minf(760.0, vp.x - 24)
	_panel.custom_minimum_size.x = ancho
	var bajo := vp.y < 560
	for c in _lista.get_children():
		c.queue_free()
	for c in _stats.get_children():
		c.queue_free()
	for c in _equipado.get_children():
		c.queue_free()
	var cb = main.combate
	var yo: Dictionary = cb.miembros[0]
	var lvl: int = yo.lvl
	var d = _tienda_npc
	_titulo.text = d.name if d else "Inventario"
	_sub.text = "%s · Nivel %d · %d reales" % [Partida.nombre, lvl, Partida.reales]
	if d == null:
		_sub.text += " · Compra más en el armero de la Plaza o con el rütrafe del lof"
	# estadísticas del héroe
	var w := Datos.arma()
	var regen: float = cb.ts("regen")
	_stats.add_child(_chip("ataque", str(roundi(cb._ataque_de(yo))), "Ataque"))
	_stats.add_child(_chip("vida", str(int(yo.max)), "Vida"))
	_stats.add_child(_chip("defensa", "%d%%" % roundi(minf(0.7, Datos.armadura().def + cb.ts("def")) * 100), "Defensa"))
	_stats.add_child(_chip("velocidad", "%d%%" % roundi(float(w.vel) * 100), "Velocidad"))
	if w.has("alcance"):
		_stats.add_child(_chip("alcance", "%s m" % str(w.alcance), "Alcance"))
	if w.has("aturde"):
		_stats.add_child(_chip("aturde", "%d%%" % roundi(float(w.aturde) * 100), "Aturdir"))
	if w.has("cura"):
		_stats.add_child(_chip("regen", "%d%%" % roundi(float(w.cura) * 100), "Curación"))
	elif regen > 0:
		_stats.add_child(_chip("regen", "+%s" % str(snappedf(regen, 0.1)), "Regeneración"))
	# pestañas
	for b in _pestanas.get_children():
		var activa: bool = b.get_meta("id") == _pestana
		b.add_theme_stylebox_override("normal", _estilo(Color(0.23, 0.2, 0.125, 0.95) if activa else Color(1, 1, 1, 0.05), ORO if activa else Color(1, 1, 1, 0.15), 10, 2, 6))
		b.add_theme_stylebox_override("hover", b.get_theme_stylebox("normal"))
		b.add_theme_color_override("font_color", ORO if activa else Color(1, 1, 1, 0.8))
	# tarjetas
	var grilla := GridContainer.new()
	grilla.columns = 2 if ancho >= 640 else 1
	grilla.add_theme_constant_override("h_separation", 8)
	grilla.add_theme_constant_override("v_separation", 8)
	grilla.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_lista.add_child(grilla)
	var hay := false
	if _pestana == "w":
		for k in Datos.ARMAS:
			var o: Dictionary = Datos.ARMAS[k]
			if o.clase != Partida.clase or (d == null and not Partida.inv.has(k)):
				continue
			grilla.add_child(_tarjeta("w", k, o, Datos.nombre_arma(k, Partida.bando), lvl, (ancho - 50) / grilla.columns))
			hay = true
	else:
		for k in Datos.ARMADURAS:
			var o: Dictionary = Datos.ARMADURAS[k]
			if d == null and not Partida.inv.has(k):
				continue
			grilla.add_child(_tarjeta("a", k, o, Datos.nombre_armadura(k, Partida.bando), lvl, (ancho - 50) / grilla.columns))
			hay = true
	if not hay:
		var l := Label.new()
		l.text = "Todavía no tienes otras. Búscalas en el armero de la Plaza o con el rütrafe del lof."
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size.x = ancho - 60
		_lista.add_child(l)
	var sc := _lista.get_parent() as ScrollContainer
	sc.custom_minimum_size = Vector2(0, clampf(vp.y - (330 if not bajo else 385), 95, 460))
	# casillas de lo equipado (las de mito tienen candado hasta vencer a un mito)
	var tam := 44.0 if bajo else 68.0
	_equipado.add_child(_casilla(_icono_clase(), Datos.nombre_arma(Partida.eq.get("w", ""), Partida.bando), tam, false, "w"))
	_equipado.add_child(_casilla("armadura", Datos.nombre_armadura(Partida.eq.get("a", "ropa"), Partida.bando), tam, false, "a"))
	var sep := VSeparator.new()
	_equipado.add_child(sep)
	for i in 2:
		var id: String = Partida.ranuras_mito[i]
		_equipado.add_child(_casilla("aturde" if id != "" else "candado", Datos.PODERES[id].n if id != "" else "Vence un mito", tam, id == ""))


func _casilla(icono: String, nombre: String, tam: float, cerrada: bool, acepta := "") -> Control:
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 2)
	var p := PanelContainer.new()
	if acepta != "":
		p.set_meta("acepta", acepta)
		p.set_drag_forwarding(Callable(), func(_pos, d):
			return d is Dictionary and d.get("tipo", "") == acepta, func(_pos, d):
			_equipar(d.tipo, d.id))
	p.custom_minimum_size = Vector2(tam, tam)
	p.add_theme_stylebox_override("panel", _estilo(Color(0.04, 0.05, 0.1, 0.85), Color(1, 1, 1, 0.2) if cerrada else ORO, 12, 2, 4))
	p.add_child(Iconos.control(icono, tam - 12, Color(1, 1, 1, 0.45) if cerrada else Color.WHITE))
	v.add_child(p)
	var l := Label.new()
	l.text = nombre
	l.add_theme_font_size_override("font_size", 11)
	l.add_theme_color_override("font_color", Color(1, 1, 1, 0.55 if cerrada else 0.85))
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.custom_minimum_size.x = tam + 30
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(l)
	return v


func _dif(v: float, txt: String) -> String:
	if absf(v) < 0.001:
		return ""
	return " [color=%s](%s%s)[/color]" % [VERDE if v > 0 else ROJO, "+" if v > 0 else "−", txt]


func _tarjeta(tipo: String, id: String, o: Dictionary, nombre: String, lvl: int, ancho: float) -> Control:
	var puesto: bool = Partida.eq.get(tipo, "") == id
	var tiene := Partida.inv.has(id)
	var p := PanelContainer.new()
	p.custom_minimum_size.x = ancho
	p.add_theme_stylebox_override("panel", _estilo(Color(0.23, 0.2, 0.125, 0.55) if puesto else Color(1, 1, 1, 0.05), ORO if puesto else Color(1, 1, 1, 0.12), 12, 2, 10))
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	p.add_child(h)
	var ic := PanelContainer.new()
	ic.add_theme_stylebox_override("panel", _estilo(Color(0.04, 0.05, 0.1, 0.8), Color(0, 0, 0, 0), 10, 0, 4))
	ic.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	ic.add_child(Iconos.control(_icono_clase() if tipo == "w" else "armadura", 44, ORO if puesto else Color.WHITE))
	h.add_child(ic)
	var v := VBoxContainer.new()
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_theme_constant_override("separation", 4)
	h.add_child(v)
	var tx := RichTextLabel.new()
	tx.bbcode_enabled = true
	tx.fit_content = true
	tx.scroll_active = false
	tx.add_theme_font_size_override("normal_font_size", 13)
	tx.add_theme_font_size_override("bold_font_size", 16)
	var st := ""
	if tipo == "w":
		var e := Datos.arma()
		st = "Ataque %s%d%s · Velocidad %d%%%s" % ["+" if o.atk >= 0 else "", o.atk, _dif(o.atk - e.atk, str(absi(o.atk - e.atk))), roundi(o.vel * 100), _dif(o.vel - e.vel, "%d%%" % absi(roundi((o.vel - e.vel) * 100)))]
		if o.has("alcance"):
			st += " · Alcance %s m%s" % [str(o.alcance), _dif(float(o.alcance) - float(e.get("alcance", o.alcance)), str(snappedf(absf(float(o.alcance) - float(e.get("alcance", o.alcance))), 0.1)))]
		if o.has("aturde"):
			st += " · Aturde %d%%" % roundi(o.aturde * 100)
		if o.has("cura") and o.cura != 1.0:
			st += " · Curación %d%%" % roundi(o.cura * 100)
	else:
		var e := Datos.armadura()
		st = "Defensa %d%%%s" % [roundi(o.def * 100), _dif(o.def - e.def, "%d%%" % absi(roundi((o.def - e.def) * 100)))]
	tx.text = "[b]%s[/b]%s\n[color=#c8d0e0]%s[/color]\n[color=#f6d98a]%s[/color]" % [nombre, "  [color=#f6d98a](puesto)[/color]" if puesto else "", o.d, st]
	v.add_child(tx)
	tx.mouse_filter = Control.MOUSE_FILTER_PASS
	if tiene and not puesto:
		# se puede arrastrar a su casilla de «Equipado»
		var icono := _icono_clase() if tipo == "w" else "armadura"
		p.set_drag_forwarding(func(_pos):
			var prev := Iconos.control(icono, 56, ORO)
			prev.modulate.a = 0.9
			p.set_drag_preview(prev)
			_resaltar(tipo, true)
			return {"tipo": tipo, "id": id}, Callable(), Callable())
	var b := Button.new()
	b.add_theme_font_size_override("font_size", 15)
	b.custom_minimum_size = Vector2(130, 38)
	b.size_flags_horizontal = Control.SIZE_SHRINK_END
	b.focus_mode = Control.FOCUS_NONE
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
	v.add_child(b)
	return p


## Mientras se arrastra, la casilla que recibe brilla.
func _resaltar(tipo: String, si: bool) -> void:
	for v in _equipado.get_children():
		if v.get_child_count() > 0 and v.get_child(0).has_meta("acepta"):
			var c: Control = v.get_child(0)
			c.modulate = Color(1.4, 1.3, 0.8) if si and c.get_meta("acepta") == tipo else Color.WHITE


func _notification(what: int) -> void:
	if what == NOTIFICATION_DRAG_END and _equipado:
		_resaltar("", false)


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
		t += "[b][color=%s]%s%s[/color][/b] · Nivel %d · %d reales\n%s %s\n\n" % ["#8fd88f" if ok else "#f6d98a", "Cumplido: " if ok else "", b.n, b.nivel, b.r, b.d, {"valpo": "(Valparaíso)", "sur": "(Wallmapu)", "stgo": "(Santiago)"}[Valpo.zona(float(b.pos[0]), float(b.pos[1]))]]
	main.ui.mostrar_historia("Se busca", t, Callable(), "%d de %d encargos cumplidos · Puedes hacerlos en cualquier orden" % [Partida.encargos.size(), Datos.ENCARGOS.size()])
