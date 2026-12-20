extends CanvasLayer
## Pregunta de historia después de leer una ficha: si aciertas ganas 20 reales (5 por intentarlo).

const ORO := Color("#ffd25a")
var main
var _panel: PanelContainer
var _cuerpo: VBoxContainer


func iniciar(m) -> void:
	main = m
	layer = 8
	process_mode = Node.PROCESS_MODE_ALWAYS
	var centro := CenterContainer.new()
	centro.set_anchors_preset(Control.PRESET_FULL_RECT)
	centro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(centro)
	_panel = PanelContainer.new()
	var st := StyleBoxFlat.new()
	st.bg_color = Color("#2a4aa8")
	st.border_color = ORO
	st.set_border_width_all(4)
	st.set_corner_radius_all(22)
	st.set_content_margin_all(18)
	_panel.add_theme_stylebox_override("panel", st)
	centro.add_child(_panel)
	_cuerpo = VBoxContainer.new()
	_cuerpo.add_theme_constant_override("separation", 10)
	_panel.add_child(_cuerpo)
	_panel.visible = false


func abierto() -> bool:
	return _panel.visible


func _etiqueta(t: String, tam: int, col := Color.WHITE) -> Label:
	var l := Label.new()
	l.text = t
	l.add_theme_font_size_override("font_size", tam)
	l.add_theme_color_override("font_color", col)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return l


func _estilo(col: Color) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = col
	s.border_color = col.lightened(0.4)
	s.set_border_width_all(2)
	s.border_width_bottom = 4
	s.set_corner_radius_all(14)
	s.set_content_margin_all(10)
	return s


func preguntar(ficha: Dictionary) -> void:
	var q: Array = ficha.get("q", [])
	if q.size() < 3:
		return
	for c in _cuerpo.get_children():
		c.queue_free()
	var vp := get_viewport().get_visible_rect().size
	var ancho := minf(560.0, vp.x - 60)
	_cuerpo.add_child(_etiqueta("Pregunta de historia", 26, ORO))
	_cuerpo.add_child(_etiqueta(str(ficha.t), 14, Color(1, 1, 1, 0.7)))
	var preg := _etiqueta(str(q[0]), 20, Color("#fff4b8"))
	preg.custom_minimum_size.x = ancho
	_cuerpo.add_child(preg)
	var bien: String = q[1]
	var ops: Array = q.slice(1)
	ops.shuffle()
	var botones: Array = []
	var resultado := _etiqueta("", 16)
	resultado.custom_minimum_size.x = ancho
	var seguir := Button.new()
	seguir.text = "Seguir"
	seguir.visible = false
	seguir.focus_mode = Control.FOCUS_NONE
	seguir.custom_minimum_size = Vector2(160, 44)
	seguir.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	seguir.add_theme_font_size_override("font_size", 18)
	seguir.pressed.connect(cerrar)
	for o in ops:
		var b := Button.new()
		b.text = str(o)
		b.focus_mode = Control.FOCUS_NONE
		b.custom_minimum_size = Vector2(ancho, 46)
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		b.add_theme_font_size_override("font_size", 17)
		botones.append(b)
		_cuerpo.add_child(b)
		var opcion: String = o
		b.pressed.connect(func():
			var acierto := opcion == bien
			for x in botones:
				x.disabled = true
				if x.text == bien:
					for e in ["normal", "disabled", "hover", "pressed"]:
						x.add_theme_stylebox_override(e, _estilo(Color("#2fa860")))
					x.add_theme_color_override("font_disabled_color", Color.WHITE)
			if not acierto:
				for e in ["normal", "disabled", "hover", "pressed"]:
					b.add_theme_stylebox_override(e, _estilo(Color("#c84040")))
				b.add_theme_color_override("font_disabled_color", Color.WHITE)
			var premio := 20 if acierto else 5
			Partida.reales += premio
			Partida.guardar()
			main.sonido.efecto("nivel" if acierto else "golpe")
			resultado.text = ("¡Correcto! Ganaste %d reales." % premio) if acierto else ("¡Casi! La respuesta era: %s. Por intentarlo ganas %d reales." % [bien, premio])
			resultado.add_theme_color_override("font_color", Color("#a8f0a8") if acierto else Color("#ffc0b0"))
			seguir.visible = true)
	_cuerpo.add_child(resultado)
	_cuerpo.add_child(seguir)
	_panel.visible = true
	get_tree().paused = true


func cerrar() -> void:
	_panel.visible = false
	get_tree().paused = false
