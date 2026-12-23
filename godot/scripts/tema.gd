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


# ---------------------------------------------------------------- piezas de la creación, el inicio y el inventario

const ORO := Color("#ffd25a")
const AZUL := Color("#1a3282")
const CLARO := Color("#dce7ff")


static func estilo(col: Color, borde := Color(0, 0, 0, 0), radio := 14, ancho := 3, mx := 10, my := 7, abajo := -1) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = col
	s.border_color = borde
	s.set_border_width_all(ancho)
	if abajo >= 0:
		s.border_width_bottom = abajo
	s.set_corner_radius_all(radio)
	s.content_margin_left = mx
	s.content_margin_right = mx
	s.content_margin_top = my
	s.content_margin_bottom = my
	return s


static func poner_estilo(b: Button, s: StyleBox) -> void:
	for e in ["normal", "hover", "pressed", "hover_pressed", "disabled"]:
		b.add_theme_stylebox_override(e, s)
	b.focus_mode = Control.FOCUS_NONE


## Botón que se elige entre varios: el elegido va con borde dorado.
static func opcion(texto: String, elegido: bool, tam := 15) -> Button:
	var b := Button.new()
	b.text = texto
	b.add_theme_font_size_override("font_size", tam)
	b.custom_minimum_size.y = 44
	poner_estilo(b, estilo(Color("#3a66d4") if elegido else AZUL, ORO if elegido else Color(0, 0, 0, 0), 14, 3, 14, 6))
	return b


## Botón amarillo (seguir) o azul (volver).
static func accion(texto: String, amarillo: bool, tam := 17) -> Button:
	var b := Button.new()
	b.text = texto
	b.add_theme_font_size_override("font_size", tam)
	b.custom_minimum_size.y = 44
	poner_estilo(b, estilo(ORO if amarillo else Color("#3b6fe0"), Color("#c49a2a") if amarillo else Color("#1e429c"), 22, 0, 20, 7, 4))
	if amarillo:
		for c in ["font_color", "font_hover_color", "font_pressed_color"]:
			b.add_theme_color_override(c, Color("#33240a"))
		b.add_theme_constant_override("outline_size", 0)
	return b


static func texto(t: String, tam := 14, col := Color.WHITE, ajusta := false) -> Label:
	var l := Label.new()
	l.text = t
	l.add_theme_font_size_override("font_size", tam)
	l.add_theme_color_override("font_color", col)
	if ajusta:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return l


static func panel(ancho := 4, radio := 22) -> StyleBoxFlat:
	return estilo(Color("#2b4cb0"), ORO, radio, ancho, 0, 0)


## Ayuda para los botones de una lista: que el dedo pueda deslizar encima.
static func deslizable(c: Control) -> Control:
	c.mouse_filter = Control.MOUSE_FILTER_PASS
	return c


## Nombre sobre la cabeza: del mismo tamaño en la pantalla esté cerca o lejos, y solo a menos de «lejos» metros.
static func rotulo(t: String, lejos: float) -> Label3D:
	var l := Label3D.new()
	l.text = t
	l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	l.fixed_size = true
	l.font_size = 40
	l.pixel_size = 0.0009
	l.outline_size = 10
	l.visibility_range_begin = 2.5
	l.visibility_range_end = lejos
	return l
