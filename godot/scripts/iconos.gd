class_name Iconos
## Íconos dibujados a mano (la letra del juego no trae emojis): se usan en la interfaz,
## los ajustes y el inventario. c = centro, s = medio tamaño.


static func dibujar(ci: CanvasItem, tipo: String, c: Vector2, s: float, col := Color.WHITE) -> void:
	var w := maxf(1.5, s * 0.16)
	match tipo:
		"nota":
			ci.draw_line(c + Vector2(-s * 0.35, s * 0.55), c + Vector2(-s * 0.35, -s * 0.6), col, w, true)
			ci.draw_line(c + Vector2(s * 0.55, s * 0.4), c + Vector2(s * 0.55, -s * 0.8), col, w, true)
			ci.draw_line(c + Vector2(-s * 0.35, -s * 0.6), c + Vector2(s * 0.55, -s * 0.8), col, w * 1.6, true)
			ci.draw_circle(c + Vector2(-s * 0.6, s * 0.6), s * 0.3, col)
			ci.draw_circle(c + Vector2(s * 0.3, s * 0.45), s * 0.3, col)
		"parlante":
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-s * 0.9, -s * 0.3), c + Vector2(-s * 0.45, -s * 0.3), c + Vector2(0, -s * 0.75), c + Vector2(0, s * 0.75), c + Vector2(-s * 0.45, s * 0.3), c + Vector2(-s * 0.9, s * 0.3)]), col)
			ci.draw_arc(c + Vector2(s * 0.1, 0), s * 0.45, -0.9, 0.9, 12, col, w, true)
			ci.draw_arc(c + Vector2(s * 0.1, 0), s * 0.8, -0.9, 0.9, 12, col, w, true)
		"vibra":
			var r := Rect2(c - Vector2(s * 0.4, s * 0.75), Vector2(s * 0.8, s * 1.5))
			ci.draw_rect(r, col, false, w)
			ci.draw_line(c + Vector2(-s * 0.15, s * 0.55), c + Vector2(s * 0.15, s * 0.55), col, w)
			for sg in [-1.0, 1.0]:
				ci.draw_polyline(PackedVector2Array([c + Vector2(sg * s * 0.65, -s * 0.5), c + Vector2(sg * s * 0.85, -s * 0.25), c + Vector2(sg * s * 0.65, 0), c + Vector2(sg * s * 0.85, s * 0.25), c + Vector2(sg * s * 0.65, s * 0.5)]), col, w, true)
		"dedo":
			ci.draw_circle(c + Vector2(0, -s * 0.35), s * 0.3, col)
			ci.draw_arc(c + Vector2(0, -s * 0.35), s * 0.55, PI, TAU, 16, col, w, true)
			ci.draw_line(c + Vector2(0, -s * 0.35), c + Vector2(0, s * 0.8), col, s * 0.5)
		"palanca":
			ci.draw_arc(c, s * 0.85, 0, TAU, 32, col, w, true)
			ci.draw_circle(c + Vector2(s * 0.25, -s * 0.2), s * 0.4, col)
		"imagen":
			var r := Rect2(c - Vector2(s * 0.85, s * 0.65), Vector2(s * 1.7, s * 1.3))
			ci.draw_rect(r, col, false, w)
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-s * 0.7, s * 0.5), c + Vector2(-s * 0.2, -s * 0.1), c + Vector2(s * 0.15, s * 0.25), c + Vector2(s * 0.4, 0), c + Vector2(s * 0.7, s * 0.5)]), col)
			ci.draw_circle(c + Vector2(s * 0.4, -s * 0.3), s * 0.15, col)
		"escudo", "defensa":
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-s * 0.8, -s * 0.8), c + Vector2(s * 0.8, -s * 0.8), c + Vector2(s * 0.8, 0), c + Vector2(0, s * 0.95), c + Vector2(-s * 0.8, 0)]), col)
		"corazon", "vida":
			ci.draw_circle(c + Vector2(-s * 0.38, -s * 0.2), s * 0.44, col)
			ci.draw_circle(c + Vector2(s * 0.38, -s * 0.2), s * 0.44, col)
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-s * 0.8, -s * 0.05), c + Vector2(s * 0.8, -s * 0.05), c + Vector2(0, s * 0.85)]), col)
		"mas", "regen":
			ci.draw_rect(Rect2(c - Vector2(s * 0.22, s * 0.75), Vector2(s * 0.44, s * 1.5)), col)
			ci.draw_rect(Rect2(c - Vector2(s * 0.75, s * 0.22), Vector2(s * 1.5, s * 0.44)), col)
		"flechas", "velocidad":
			for dx in [-s * 0.45, s * 0.25]:
				ci.draw_polyline(PackedVector2Array([c + Vector2(dx - s * 0.3, -s * 0.6), c + Vector2(dx + s * 0.3, 0), c + Vector2(dx - s * 0.3, s * 0.6)]), col, w * 1.4, true)
		"diana", "alcance":
			ci.draw_arc(c, s * 0.8, 0, TAU, 24, col, w, true)
			ci.draw_arc(c, s * 0.45, 0, TAU, 20, col, w, true)
			ci.draw_circle(c, s * 0.15, col)
		"aturde":
			for k in 3:
				var a := k * TAU / 3
				Iconos.estrella(ci, c + Vector2(cos(a), sin(a)) * s * 0.5, s * 0.35, 5, col)
		"espada", "ataque", "guerrero":
			ci.draw_line(c + Vector2(-s * 0.7, s * 0.7), c + Vector2(s * 0.75, -s * 0.75), col, w * 1.6, true)
			ci.draw_line(c + Vector2(-s * 0.7, s * 0.15), c + Vector2(-s * 0.15, s * 0.7), col, w * 1.4, true)
			ci.draw_line(c + Vector2(-s * 0.85, s * 0.85), c + Vector2(-s * 0.6, s * 0.6), col, w * 2.2, true)
		"ballesta", "cazador":
			ci.draw_arc(c + Vector2(0, s * 0.3), s * 0.8, PI + 0.5, TAU - 0.5, 16, col, w * 1.3, true)
			ci.draw_line(c + Vector2(0, -s * 0.85), c + Vector2(0, s * 0.85), col, w * 1.3, true)
			ci.draw_line(c + Vector2(-s * 0.7, -s * 0.05), c + Vector2(s * 0.7, -s * 0.05), col, w * 0.7, true)
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(0, -s * 1.0), c + Vector2(-s * 0.2, -s * 0.65), c + Vector2(s * 0.2, -s * 0.65)]), col)
		"baston", "hechicero":
			ci.draw_line(c + Vector2(-s * 0.55, s * 0.85), c + Vector2(s * 0.35, -s * 0.45), col, w * 1.6, true)
			Iconos.estrella(ci, c + Vector2(s * 0.5, -s * 0.6), s * 0.38, 4, col)
		"armadura":
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-s * 0.85, -s * 0.55), c + Vector2(-s * 0.35, -s * 0.8), c + Vector2(0, -s * 0.55), c + Vector2(s * 0.35, -s * 0.8), c + Vector2(s * 0.85, -s * 0.55), c + Vector2(s * 0.6, -s * 0.1), c + Vector2(s * 0.5, s * 0.85), c + Vector2(-s * 0.5, s * 0.85), c + Vector2(-s * 0.6, -s * 0.1)]), col)
		"candado":
			ci.draw_arc(c + Vector2(0, -s * 0.2), s * 0.42, PI, TAU, 14, col, w * 1.3, true)
			ci.draw_line(c + Vector2(-s * 0.42, -s * 0.2), c + Vector2(-s * 0.42, s * 0.05), col, w * 1.3)
			ci.draw_line(c + Vector2(s * 0.42, -s * 0.2), c + Vector2(s * 0.42, s * 0.05), col, w * 1.3)
			ci.draw_rect(Rect2(c + Vector2(-s * 0.65, 0), Vector2(s * 1.3, s * 0.85)), col)
		"engranaje":
			var pts := PackedVector2Array()
			for q in 32:
				var a := q * TAU / 32
				var r := s * (0.95 if (q / 2) % 2 == 0 else 0.7)
				pts.append(c + Vector2(cos(a), sin(a)) * r)
			ci.draw_colored_polygon(pts, col)
			ci.draw_circle(c, s * 0.3, Color(0.1, 0.12, 0.2))
		"lupa":
			ci.draw_arc(c + Vector2(-s * 0.15, -s * 0.15), s * 0.5, 0, TAU, 20, col, w * 1.3, true)
			ci.draw_line(c + Vector2(s * 0.2, s * 0.2), c + Vector2(s * 0.8, s * 0.8), col, w * 2.0, true)
		"lupa_mas", "lupa_menos":
			Iconos.dibujar(ci, "lupa", c, s, col)
			ci.draw_line(c + Vector2(-s * 0.4, -s * 0.15), c + Vector2(s * 0.1, -s * 0.15), col, w, true)
			if tipo == "lupa_mas":
				ci.draw_line(c + Vector2(-s * 0.15, -s * 0.4), c + Vector2(-s * 0.15, s * 0.1), col, w, true)
		"x":
			ci.draw_line(c + Vector2(-s * 0.55, -s * 0.55), c + Vector2(s * 0.55, s * 0.55), col, w * 2.2, true)
			ci.draw_line(c + Vector2(s * 0.55, -s * 0.55), c + Vector2(-s * 0.55, s * 0.55), col, w * 2.2, true)
		"bolsa":
			ci.draw_colored_polygon(PackedVector2Array([c + Vector2(-s * 0.3, -s * 0.55), c + Vector2(s * 0.3, -s * 0.55), c + Vector2(s * 0.8, s * 0.2), c + Vector2(s * 0.6, s * 0.8), c + Vector2(-s * 0.6, s * 0.8), c + Vector2(-s * 0.8, s * 0.2)]), col)
			ci.draw_line(c + Vector2(-s * 0.4, -s * 0.75), c + Vector2(s * 0.4, -s * 0.75), col, w * 1.5, true)
		"dificultad":
			Iconos.dibujar(ci, "espada", c + Vector2(-s * 0.1, 0), s * 0.9, col)
			Iconos.dibujar(ci, "escudo", c + Vector2(s * 0.45, s * 0.35), s * 0.45, col)
		_:
			ci.draw_circle(c, s * 0.5, col)


static func estrella(ci: CanvasItem, c: Vector2, r: float, puntas: int, col: Color, adentro := 0.45) -> void:
	var pts := PackedVector2Array()
	for q in puntas * 2:
		var rr := r if q % 2 == 0 else r * adentro
		var a := -PI / 2 + q * PI / puntas
		pts.append(c + Vector2(cos(a), sin(a)) * rr)
	ci.draw_colored_polygon(pts, col)


## Ícono del arma según cómo se ve (vis de Datos.ARMAS).
static func de_arma(_vis: String, clase: String) -> String:
	return {"cazador": "ballesta", "hierbatero": "baston"}.get(clase, "espada")


## Un Control cuadrado que solo dibuja un ícono.
static func control(tipo: String, tam: float, col := Color.WHITE) -> Control:
	var c := Control.new()
	c.custom_minimum_size = Vector2(tam, tam)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.draw.connect(func(): Iconos.dibujar(c, tipo, c.size / 2, minf(c.size.x, c.size.y) * 0.42, col))
	return c
