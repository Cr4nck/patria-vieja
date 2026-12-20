class_name Tema
## Estilo alegre para botones y paneles (es un juego para niños).

static func _caja(col: Color, borde: Color, sombra: Color) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = col
	s.border_color = borde
	s.set_border_width_all(3)
	s.border_width_bottom = 5
	s.set_corner_radius_all(16)
	s.content_margin_left = 16
	s.content_margin_right = 16
	s.content_margin_top = 8
	s.content_margin_bottom = 10
	s.shadow_color = sombra
	s.shadow_size = 2
	s.shadow_offset = Vector2(0, 2)
	return s


static func crear() -> Theme:
	var t := Theme.new()
	var verde := Color("#46c06a")
	t.set_stylebox("normal", "Button", _caja(Color("#3b6fe0"), Color("#9cc4ff"), Color(0, 0, 0, 0.3)))
	t.set_stylebox("hover", "Button", _caja(Color("#4a80f0"), Color("#c4dcff"), Color(0, 0, 0, 0.3)))
	t.set_stylebox("pressed", "Button", _caja(verde, Color("#b8f5c8"), Color(0, 0, 0, 0.3)))
	t.set_stylebox("disabled", "Button", _caja(Color("#5a6488"), Color("#7a84a8"), Color(0, 0, 0, 0.2)))
	t.set_stylebox("focus", "Button", StyleBoxEmpty.new())
	for c in ["font_color", "font_hover_color", "font_pressed_color", "font_focus_color"]:
		t.set_color(c, "Button", Color.WHITE)
	t.set_color("font_disabled_color", "Button", Color(1, 1, 1, 0.6))
	t.set_color("font_outline_color", "Button", Color(0, 0, 0, 0.35))
	t.set_constant("outline_size", "Button", 4)
	t.set_color("font_outline_color", "Label", Color(0, 0, 0, 0.25))
	# barras de desplazamiento gruesas y amarillas (más fáciles con el dedo)
	var barra := StyleBoxFlat.new()
	barra.bg_color = Color("#ffd25a")
	barra.set_corner_radius_all(6)
	barra.content_margin_left = 6
	barra.content_margin_right = 6
	t.set_stylebox("grabber", "VScrollBar", barra)
	t.set_stylebox("grabber_highlight", "VScrollBar", barra)
	t.set_stylebox("grabber_pressed", "VScrollBar", barra)
	return t
