extends CanvasLayer
## Interfaz del juego igual a la versión web (f_ui.js + head.html):
## minimapa redondo con el nombre del lugar, misión, botones de arriba (Solo tú, frases,
## Menú, Reales, Fichas, Mapa, ?), equipo a la derecha, vida y experiencia abajo,
## casillas de habilidades 1-4 y botones redondos (Atacar, Bloquear, Saltar, Correr, Hablar).
## Se dibuja todo en un solo lienzo, en «píxeles de la web», y se escala a la pantalla.

const ORO := Color("#f6d98a")
const FONDO := Color(0.043, 0.063, 0.125, 0.69)
## Cada botón de arriba con su color (más alegre, para niños).
const COLOR_PILL := {"menu": Color("#3b6fe0"), "reales": Color("#e88a1e"), "fichas": Color("#9a5be0"), "mapa": Color("#2fa860"),
	"ayuda": Color("#e0508a"), "ajustes": Color("#5d6f9a"), "linea": Color("#1f9fc0"), "frases": Color("#1f9fc0")}
const FRASES := ["¡Hola!", "¡Sígueme!", "¡Ayuda!", "¡Gracias!", "¡Bien hecho!", "¡Vamos!", "¡Mari mari!", "¡Espérame!"]

var main
var k := 1.0                 # escala: píxeles de pantalla por píxel de la web
var vw := 1280.0
var vh := 720.0
var chico := false
var tactil := false
var vertical := false
var lienzo: Control
var mini: Control
var _f: Font
var _fb: FontVariation
var _metros := 170.0         # zona que muestra el minimapa (la lupa la cambia)
var _zonas: Array = []       # [{r: Rect2 o círculo, id, mantener}]
var _apretados := {}         # índice de toque (o -10 = mouse) -> id
var _frases_abiertas := false
var _t := 0.0
var _lugar := ""
var _lugar_t := 0.0
var _dist := ""
var _dibuja_t := 0.0
var _dibujado := []


func iniciar(m) -> void:
	main = m
	layer = 2
	tactil = main.ui.es_tactil()
	_f = ThemeDB.fallback_font
	_fb = FontVariation.new()
	_fb.base_font = _f
	_fb.variation_embolden = 0.7
	lienzo = Control.new()
	lienzo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lienzo.draw.connect(_dibujar)
	add_child(lienzo)
	mini = Control.new()
	mini.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var sh := Shader.new()
	sh.code = """
shader_type canvas_item;
uniform vec2 centro;
uniform float radio;
varying vec2 lp;
void vertex(){ lp = VERTEX; }
void fragment(){
	if (distance(lp, centro) > radio) discard;
	COLOR = texture(TEXTURE, UV) * COLOR;
}
"""
	var mt := ShaderMaterial.new()
	mt.shader = sh
	mini.material = mt
	mini.draw.connect(_dibujar_mini)
	add_child(mini)
	move_child(mini, 0)
	_esconder_viejo()


## Esconde los controles anteriores (quedan funcionando por dentro).
func _esconder_viejo() -> void:
	var ui = main.ui
	for c in [ui._quien, ui._lugares, ui._mision_t.get_parent(), ui._ayuda, ui._btn_hablar, ui._btn_saltar]:
		if c:
			c.visible = false
			c.set_meta("oculto", true)
	var cb = main.combate
	cb._caja_retratos.visible = false
	for b in [cb._btn_hab, cb._btn_esp, cb._btn_atacar, cb._btn_bloq] + cb._btn_mito:
		if b:
			b.visible = false
			b.set_meta("oculto", true)
	main.mapa.mini.set_meta("oculto", true)
	main.mapa._btn_mapa.set_meta("oculto", true)
	main.menu._btn_abrir.visible = false
	main.menu._btn_abrir.set_meta("oculto", true)
	if main.red and main.red._estado_lbl:
		main.red._estado_lbl.visible = false
		main.red._estado_lbl.set_meta("oculto", true)


## Con el juego en pausa hay una pantalla encima: se guarda todo lo demás.
func _notification(que: int) -> void:
	if lienzo and que in [NOTIFICATION_PAUSED, NOTIFICATION_UNPAUSED]:
		lienzo.visible = que == NOTIFICATION_UNPAUSED


func _modal() -> bool:
	return main.ui.dialogo_abierto() or main.menu._panel.visible or main.menu._album.visible or main.mapa.grande.visible \
		or main.extras.abierta() or main.inventario.abierto() or main.arbol.abierto() or (main.ajustes and main.ajustes.abierto()) or (main.trivia and main.trivia.abierto()) or get_tree().paused


func _process(dt: float) -> void:
	if main == null or main.jugador == null:
		return
	_t += dt
	if main.combate._caja_retratos.visible:
		_esconder_viejo()   # el equipo cambió y se rearmaron los botones viejos
	var vp := get_viewport().get_visible_rect().size
	vertical = vp.y > vp.x
	if tactil:
		k = vp.x / 400.0 if vertical else vp.y / 330.0
	else:
		k = maxf(vp.y / 800.0, 0.8)
	vw = vp.x / k
	vh = vp.y / k
	chico = vh < 520 or vw < 700
	transform = Transform2D(0, Vector2(k, k), 0, Vector2.ZERO)
	lienzo.size = Vector2(vw, vh)
	var oculto := _modal()
	visible = not main.mapa.grande.visible and not main.menu._panel.visible
	lienzo.visible = true
	# nombre del lugar (cada tanto, como la web)
	_lugar_t -= dt
	if _lugar_t <= 0:
		_lugar_t = 0.2
		var p: Vector3 = main.jugador.global_position
		_lugar = Lugares.nombre(p.x, p.z)
		_dist = _distancia_objetivo()
	if oculto:
		_apretados.clear()
	mini.queue_redraw()
	# En celular los botones se vuelven a dibujar 20 veces por segundo, o al tiro si se aprieta algo: el ojo no lo nota
	# y armar todas esas figuras en cada cuadro es caro.
	_dibuja_t -= dt
	var ahora := [_apretados.values(), lienzo.size, oculto, _frases_abiertas]
	if not tactil or _dibuja_t <= 0 or ahora != _dibujado:
		_dibuja_t = 0.05
		_dibujado = ahora
		lienzo.queue_redraw()


func _distancia_objetivo() -> String:
	var obj = main.historia.objetivo()
	if obj == null:
		return ""
	var p: Vector3 = main.jugador.global_position
	var d := Vector2(obj.x - p.x, obj.y - p.z).length()
	var quien := ""
	for id in main.historia.npcs:
		var n = main.historia.npcs[id]
		var q: Vector3 = n.nodo.global_position
		if Vector2(q.x - obj.x, q.z - obj.y).length() < 3.0:
			quien = n.d.name
			break
	return ("%s · %d m" % [quien, int(d)]) if quien != "" else "a %d m" % int(d)


# ---------------------------------------------------------------- dibujo

func _texto(pos: Vector2, t: String, tam: int, col := Color.WHITE, fuente: Font = null, alin := HORIZONTAL_ALIGNMENT_LEFT, ancho := -1.0) -> void:
	var f := fuente if fuente else _f
	lienzo.draw_string_outline(f, pos, t, alin, ancho, tam, 4, Color(0, 0, 0, 0.55))
	lienzo.draw_string(f, pos, t, alin, ancho, tam, col)


func _ancho(t: String, tam: int, fuente: Font = null) -> float:
	return (fuente if fuente else _f).get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, tam).x


var _cajas := {}
func _caja_redonda(r: Rect2, col: Color, radio: float, borde := Color(0, 0, 0, 0), grosor := 1.0) -> void:
	var clave := "%s|%s|%s|%s|%s" % [col.to_html(), radio, borde.to_html(), grosor, minf(r.size.x, r.size.y) < radio * 2]
	if _cajas.has(clave):
		lienzo.draw_style_box(_cajas[clave], r)
		return
	var sb := StyleBoxFlat.new()
	_cajas[clave] = sb
	sb.bg_color = col
	sb.set_corner_radius_all(int(radio))
	sb.corner_detail = 6
	if borde.a > 0:
		sb.border_color = borde
		sb.set_border_width_all(int(ceil(grosor)))
	sb.anti_aliasing = true
	lienzo.draw_style_box(sb, r)


func _zona(id: String, r, mantener := false) -> void:
	_zonas.append({"r": r, "id": id, "mantener": mantener})


# ---------------------------------------------------------------- celular
## En celular queda a la vista solo lo que se usa al jugar (bloque «celular» de head.html); lo demás va en el Menú.
## Los botones van en dos arcos alrededor de Atacar: centro medido desde la esquina de abajo a la derecha, y diámetro.
const ARCOS := {"atacar": [52, 52, 78], "saltar": [125, 32, 48], "correr": [115, 85, 48], "bloquear": [69, 126, 54],
	"casilla0": [177, 52, 48], "casilla1": [163, 108, 48], "casilla2": [123, 149, 48], "casilla3": [69, 178, 48]}


func u() -> float:
	return 1.0 if vertical else clampf(0.0036 * vh, 0.92, 1.15)


func abajo_extra() -> float:
	return 52.0 if vertical else 0.0


func _lugar_arco(id: String) -> Array:
	var a: Array = ARCOS[id]
	return [Vector2(vw - a[0] * u(), vh - abajo_extra() - a[1] * u()), a[2] * u()]


func _dibujar() -> void:
	_zonas.clear()
	if _modal() and not main.ui.dialogo_abierto():
		return
	_dibujar_minimapa_marco()
	_dibujar_mision()
	_dibujar_arriba()
	_dibujar_equipo()
	if main.ui.dialogo_abierto():
		return   # la conversación va abajo: que nada la tape
	_dibujar_abajo()
	if tactil:
		_dibujar_arcos()
	else:
		_dibujar_casillas()
	_dibujar_acciones()
	if _frases_abiertas:
		_dibujar_frases()


func _mini_rect() -> Rect2:
	var s := 86.0 * u() if tactil else (104.0 if chico else 150.0)
	var m := 8.0 if tactil else (10.0 if chico else 14.0)
	return Rect2(m, m, s, s)


func _dibujar_minimapa_marco() -> void:
	var r := _mini_rect()
	var c := r.get_center()
	lienzo.draw_circle(c + Vector2(0, 2), r.size.x / 2 + 4, Color(0, 0, 0, 0.3))
	lienzo.draw_arc(c, r.size.x / 2 - 1.5, 0, TAU, 64, Color("#e9d7a3"), 3.0, true)
	_texto(Vector2(c.x - 4, r.position.y + 14), "N", 11, Color("#e9d7a3"), _fb)
	# lupa para acercar o alejar
	var lc := c + Vector2(r.size.x * 0.36, r.size.y * 0.36)
	var lr := 13.0 if chico else 16.0
	lienzo.draw_circle(lc, lr, Color(0.043, 0.063, 0.125, 0.9))
	lienzo.draw_arc(lc, lr, 0, TAU, 32, Color("#e9d7a3"), 2.0, true)
	Iconos.dibujar(lienzo, "lupa_menos" if _metros < 300 else "lupa_mas", lc, lr * 0.62, Color.WHITE)
	_zona("zoom", {"c": lc, "r": lr + 4})
	_zona("mapa", {"c": c, "r": r.size.x / 2})
	# el nombre va centrado, pero nunca se sale por la izquierda
	var tam := 11 if chico else 12
	_texto(Vector2(maxf(4.0, c.x - _ancho(_lugar, tam) / 2), r.end.y + 15), _lugar, tam, Color(1, 1, 1, 0.95))


func _dibujar_mini() -> void:
	var r := _mini_rect()
	mini.position = r.position
	mini.size = r.size
	(mini.material as ShaderMaterial).set_shader_parameter("centro", r.size / 2)
	(mini.material as ShaderMaterial).set_shader_parameter("radio", r.size.x / 2 - 2)
	if _modal() and not main.ui.dialogo_abierto():
		return
	var rr := Rect2(Vector2.ZERO, r.size)
	var metros := _metros
	var j: Vector3 = main.jugador.global_position
	var o := Vector2(j.x, j.z) - Vector2(metros, metros) * 0.5
	mini.draw_rect(rr, Color("#2a3a2a"))
	var rg: Dictionary = main.mapa.region()
	var src := Rect2((o - Vector2(rg.x0, rg.z0)) / rg.res, Vector2(metros, metros) / rg.res)
	mini.draw_texture_rect_region(rg.tex, rr, src)
	main.mapa._marcas(mini, rr, o, metros, false)


func _dibujar_mision() -> void:
	var ui = main.ui
	var titulo: String = ui._mision_t.text
	if titulo == "" or (tactil and (ui._aviso.visible or ui._historia.visible)):   # en celular el aviso y las fichas usan ese espacio
		return
	var x := 6.0 if chico else 14.0
	var y := (138.0 if chico else 196.0)
	var ancho := 210.0 if chico else 280.0
	if tactil and not vertical:
		x = _mini_rect().end.x + 10
		y = 8.0
		ancho = minf(230.0, vw * 0.3)
	elif tactil:
		x = 8.0
		y = 124.0
		ancho = minf(ancho, vw * 0.6)
	var pad := Vector2(8, 6) if chico else Vector2(12, 8)
	var tt := 13 if chico else 15
	var to := 12 if chico else 14
	var lineas := []
	lineas.append([titulo, tt, ORO, _fb, true])
	lineas.append([ui._mision_o.text, to, Color.WHITE, _f, false])
	if _dist != "":
		lineas.append([_dist, 12, Color(1, 1, 1, 0.75), _f, false])
	if ui._mision_s.visible and ui._mision_s.text != "":
		lineas.append([ui._mision_s.text, 13 if not chico else 12, Color("#9fe3ff"), _f, false])
	# alto total con ajuste de líneas
	var alto := pad.y * 2
	var bloques := []
	for l in lineas:
		var w: float = ancho - pad.x * 2 - (16.0 if l[4] else 0.0)
		var sz: Vector2 = l[3].get_multiline_string_size(l[0], HORIZONTAL_ALIGNMENT_LEFT, w, l[1])
		bloques.append([l, sz.y, w])
		alto += sz.y + 2
	var r := Rect2(x, y, ancho, alto)
	var pts := PackedVector2Array([r.position, Vector2(r.end.x, r.position.y), r.end, Vector2(r.position.x, r.end.y)])
	var c0 := Color(0.043, 0.063, 0.125, 0.75)
	var c1 := Color(0.043, 0.063, 0.125, 0.0)
	lienzo.draw_polygon(pts, PackedColorArray([c0, c1, c1, c0]))
	var cy := y + pad.y
	for b in bloques:
		var l: Array = b[0]
		var lx := x + pad.x
		if l[4]:
			var d := Vector2(lx + 5, cy + l[1] * 0.55)
			lienzo.draw_colored_polygon(PackedVector2Array([d + Vector2(0, -4.5), d + Vector2(4.5, 0), d + Vector2(0, 4.5), d + Vector2(-4.5, 0)]), ORO)
			lx += 16
		lienzo.draw_multiline_string_outline(l[3], Vector2(lx, cy + l[1] * 0.95), l[0], HORIZONTAL_ALIGNMENT_LEFT, b[2], l[1], -1, 4, Color(0, 0, 0, 0.5))
		lienzo.draw_multiline_string(l[3], Vector2(lx, cy + l[1] * 0.95), l[0], HORIZONTAL_ALIGNMENT_LEFT, b[2], l[1], -1, l[2])
		cy += b[1] + 2


func _pastilla(x_der: float, y: float, partes: Array, id: String) -> float:
	## partes: [[texto, color], ...]; devuelve el borde izquierdo
	var tam := 13
	var w := 24.0
	for p in partes:
		w += _ancho(p[0], tam, _fb if p[1] == ORO else _f)
	w += 6.0 * (partes.size() - 1)
	var r := Rect2(x_der - w, y, w, 28)
	var fondo: Color = COLOR_PILL.get(id, FONDO)
	_caja_redonda(r, Color(fondo, 0.92), 14, Color(1, 1, 1, 0.55), 2)
	var cx := r.position.x + 12
	for p in partes:
		var f := _fb if p[1] == ORO else _f
		_texto(Vector2(cx, y + 19), p[0], tam, Color("#fff4b8") if p[1] == ORO else p[1], f)
		cx += _ancho(p[0], tam, f) + 6
	_zona(id, r)
	return r.position.x


var _alto_arriba := 36.0
func _dibujar_arriba() -> void:
	var m := 8.0 if chico else 14.0
	var y := 8.0 if chico else 12.0
	var pills := []
	var red = main.red
	if red and red.url != "" and Partida.en_linea:
		var n: int = red.otros.size() + 1
		var txt := "Solo tú" if n == 1 else "%d en línea" % n
		if not red.conectado:
			txt = "Conectando…"
		pills.append([[[txt, Color.WHITE]], "linea"])
		pills.append([[["Frases", Color.WHITE]], "frases"])
	var puntos := maxi(0, main.combate.puntos_arbol())
	if tactil:
		_dibujar_arriba_celular(pills, puntos)
		return
	if puntos > 0 and not main.ui.dialogo_abierto():
		_aviso_puntos(puntos, Vector2(vw / 2, vh - (150.0 if chico else 178.0)), 32, "Tienes %d punto%s para mejorar  (T)" % [puntos, "" if puntos == 1 else "s"])
	pills.append([[["Menú", Color.WHITE]], "menu"])
	pills.append([[["Reales", Color.WHITE], [str(Partida.reales), ORO]], "reales"])
	pills.append([[["Fichas", Color.WHITE], ["%d/%d" % [main.ui.fichas_n, main.ui.fichas_total], ORO]], "fichas"])
	pills.append([[["Mapa", Color.WHITE]], "mapa"])
	pills.append([[["?", Color.WHITE]], "ayuda"])
	pills.append([[["     ", Color.WHITE]], "ajustes"])
	var limite := _mini_rect().end.x + 10
	var x := vw - m
	var fila := 0
	for i in range(pills.size() - 1, -1, -1):
		var p: Array = pills[i]
		var w := 24.0
		for q in p[0]:
			w += _ancho(q[0], 13, _fb) + 6
		if x - w < limite and x < vw - m:
			fila += 1
			x = vw - m
		var izq := _pastilla(x, y + fila * 34, p[0], p[1])
		if p[1] == "ajustes":
			Iconos.dibujar(lienzo, "engranaje", Vector2((izq + x) / 2, y + fila * 34 + 14), 9, Color.WHITE)
		if p[1] == "linea":
			_icono_personas(Vector2(izq - 2, y + fila * 34 + 14))
		x = izq - 8
	_alto_arriba = y + (fila + 1) * 34


## Botón dorado que avisa que hay puntos de habilidad sin usar (updPuntos en la web). Devuelve su borde izquierdo.
func _aviso_puntos(_n: int, centro: Vector2, alto: float, texto: String) -> float:
	var w := _ancho(texto, 14, _fb) + 44
	var r := Rect2(centro.x - w / 2, centro.y - alto / 2, w, alto)
	_caja_redonda(r.grow(3 + sin(_t * 3.5) * 1.5), Color(1, 0.82, 0.35, 0.28), alto / 2 + 3)
	_caja_redonda(Rect2(r.position + Vector2(0, 3), r.size), Color("#a87414"), alto / 2)
	_caja_redonda(r, Color("#f7c548"), alto / 2, Color("#fff4c8"), 2)
	var c := Vector2(r.position.x + 19, r.get_center().y)
	lienzo.draw_colored_polygon(PackedVector2Array([c + Vector2(0, -7), c + Vector2(7, 0), c + Vector2(3, 0), c + Vector2(3, 6), c + Vector2(-3, 6), c + Vector2(-3, 0), c + Vector2(-7, 0)]), Color("#3a2806"))
	lienzo.draw_string(_fb, Vector2(r.position.x + 32, c.y + 5), texto, HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color("#3a2806"))
	_zona("arbol", r)
	return r.position.x


func _dibujar_arriba_celular(pills: Array, puntos: int) -> void:
	var y := 8.0
	var x := vw - 8
	# menú
	var r := Rect2(x - 84, y, 84, 44)
	_caja_redonda(r, Color(COLOR_PILL.menu, 0.92), 22, Color(1, 1, 1, 0.55), 2)
	for i in 3:
		lienzo.draw_line(r.position + Vector2(14, 16 + i * 6), r.position + Vector2(27, 16 + i * 6), Color.WHITE, 2.0)
	_texto(r.position + Vector2(33, 27), "Menú", 14, Color.WHITE, _fb)
	_zona("menu", r)
	x = r.position.x - 6
	# mochila
	var c := Vector2(x - 22, y + 22)
	lienzo.draw_circle(c, 22, Color("#a8662a", 0.92))
	lienzo.draw_arc(c, 21, 0, TAU, 40, Color(1, 1, 1, 0.55), 2.0, true)
	Iconos.dibujar(lienzo, "bolsa", c, 13, ORO)
	_zona("inventario", {"c": c, "r": 23.0})
	x -= 50
	# compañeros para cambiar (el que está peleando se ve al centro)
	var cb = main.combate
	for i in range(cb.miembros.size() - 1, -1, -1):
		if i == cb.activo:
			continue
		_cabeza_equipo(cb.miembros[i], i, Vector2(x - 22, y + 22), 44.0)
		_zona("equipo%d" % i, {"c": Vector2(x - 22, y + 22), "r": 23.0})
		x -= 50
	if puntos > 0:
		var t := str(puntos) + (" punto" if puntos == 1 else " puntos")
		if cb.miembros.size() > 2:
			t = str(puntos)
		x = _aviso_puntos(puntos, Vector2(x - (_ancho(t, 14, _fb) + 44) / 2, y + 22), 44, t) - 6
	_alto_arriba = y + 50
	if not pills.is_empty():
		var x2 := vw - 8
		for i in range(pills.size() - 1, -1, -1):
			x2 = _pastilla(x2, _alto_arriba, pills[i][0], pills[i][1]) - 6
		_alto_arriba += 34


func _cabeza_equipo(mb: Dictionary, i: int, centro: Vector2, foto: float) -> void:
	var col: Color = Datos.BANDOS[Partida.bando].color if mb.id == "yo" else Color.from_hsv(fposmod(0.08 + i * 0.27, 1.0), 0.45, 0.6)
	if mb.vida <= 0:
		col = Color(0.35, 0.35, 0.35)
	lienzo.draw_circle(centro, foto / 2, Color("#2a3550"))
	lienzo.draw_circle(centro, foto / 2 - 3, col.darkened(0.15))
	_texto(centro + Vector2(-foto / 2, foto * 0.2), str(mb.kit.nombre).left(1).to_upper(), int(foto * 0.5), Color(1, 1, 1, 0.95), _fb, HORIZONTAL_ALIGNMENT_CENTER, foto)
	var frac: float = clampf(mb.vida / mb.max, 0.0, 1.0)
	lienzo.draw_arc(centro, foto / 2 - 1, 0, TAU, 40, Color(1, 1, 1, 0.27), 2.0, true)
	if frac > 0:
		lienzo.draw_arc(centro, foto / 2 - 1, -PI / 2, -PI / 2 + TAU * frac, 40, Color("#7ee07a"), 2.5, true)


## Habilidad, especial y poderes de mito como botones redondos; las casillas cerradas no se muestran.
func _dibujar_arcos() -> void:
	var cb = main.combate
	var mb: Dictionary = cb.m_activo()
	for i in 4:
		if i >= 2 and Partida.ranuras_mito[i - 2] == "":
			continue
		var l := _lugar_arco("casilla%d" % i)
		var c: Vector2 = l[0]
		var r: float = l[1] / 2
		var cd: float = mb.cd if i == 0 else (0.0 if i == 1 else cb.mito_cd.get(Partida.ranuras_mito[i - 2], 0.0))
		var listo: bool = cd <= 0 and (i != 1 or mb.energia >= 100)
		var tinte: Color = [Color("#3b6fe0"), Color("#9a5be0"), Color("#e0508a"), Color("#2fa860")][i]
		if listo:
			lienzo.draw_circle(c, r + 4, Color(ORO, 0.22))
		lienzo.draw_circle(c, r, Color(tinte.darkened(0.15 if listo else 0.6), 0.9))
		lienzo.draw_arc(c, r - 1, 0, TAU, 40, ORO if listo else tinte.lightened(0.2), 2.5, true)
		if i == 1 and not listo:
			lienzo.draw_arc(c, r - 1, -PI / 2, -PI / 2 + TAU * mb.energia / 100.0, 40, Color.WHITE, 2.5, true)
			_texto(Vector2(c.x - r, c.y + 6), "%d%%" % int(mb.energia), 15, Color.WHITE, _fb, HORIZONTAL_ALIGNMENT_CENTER, r * 2)
		elif cd > 0:
			_texto(Vector2(c.x - r, c.y + 7), str(ceili(cd)), 18, Color.WHITE, _fb, HORIZONTAL_ALIGNMENT_CENTER, r * 2)
		else:
			_icono_casilla(i, c, r * 0.42)
		_zona("casilla%d" % i, {"c": c, "r": r + 3})


func _icono_personas(p: Vector2) -> void:
	pass


func _dibujar_equipo() -> void:
	if tactil:
		return   # van arriba, junto al menú
	var cb = main.combate
	var m := 8.0 if chico else 14.0
	var y := _alto_arriba + (6.0 if chico else 8.0)
	var foto := 38.0 if chico else 44.0
	for i in cb.miembros.size():
		var mb: Dictionary = cb.miembros[i]
		var activo: bool = i == cb.activo
		var vivo: bool = mb.vida > 0
		var ancho := foto + 26.0 if chico else 230.0
		var r := Rect2(vw - m - ancho, y, ancho, foto + 8)
		var c0 := Color(0.23, 0.2, 0.125, 0.88) if activo else Color(0.043, 0.063, 0.125, 0.82)
		var c1 := Color(0.043, 0.063, 0.125, 0.38)
		_caja_redonda(r, c0.lerp(c1, 0.35), (foto + 8) / 2, ORO if activo else Color(0, 0, 0, 0), 1.5)
		var centro := Vector2(r.end.x - 6 - foto / 2, r.position.y + 4 + foto / 2)
		var col: Color = Datos.BANDOS[Partida.bando].color if mb.id == "yo" else Color.from_hsv(fposmod(0.08 + i * 0.27, 1.0), 0.45, 0.6)
		if not vivo:
			col = Color(0.35, 0.35, 0.35)
		lienzo.draw_circle(centro, foto / 2, Color("#2a3550"))
		lienzo.draw_circle(centro, foto / 2 - 3, col.darkened(0.15))
		var ini: String = str(mb.kit.nombre).left(1).to_upper()
		_texto(centro + Vector2(-foto / 2, foto * 0.2), ini, int(foto * 0.5), Color(1, 1, 1, 0.95), _fb, HORIZONTAL_ALIGNMENT_CENTER, foto)
		var frac: float = clampf(mb.vida / mb.max, 0.0, 1.0)
		lienzo.draw_arc(centro, foto / 2 - 1, 0, TAU, 40, Color(1, 1, 1, 0.27), 2.0, true)
		if frac > 0:
			lienzo.draw_arc(centro, foto / 2 - 1, -PI / 2, -PI / 2 + TAU * frac, 40, Color("#7ee07a"), 2.5, true)
		_texto(Vector2(r.position.x + 6, centro.y + 4), str(i + 1), 11, Color(1, 1, 1, 0.7))
		if not chico:
			var nx := r.position.x + 22
			var nw := centro.x - foto / 2 - 8 - nx
			_texto(Vector2(nx, r.position.y + 20), "%s · Nv.%d" % [mb.kit.nombre, mb.lvl], 13, Color.WHITE, _fb, HORIZONTAL_ALIGNMENT_RIGHT, nw)
			var hb := Rect2(nx, r.position.y + 28, nw, 4)
			lienzo.draw_rect(hb, Color(1, 1, 1, 0.15))
			lienzo.draw_rect(Rect2(hb.position, Vector2(hb.size.x * frac, 4)), Color("#7ee07a"))
		_zona("equipo%d" % i, r)
		y += foto + 8 + 8


func _dibujar_abajo() -> void:
	var cb = main.combate
	var mb: Dictionary = cb.m_activo()
	var ancho := vw * 0.44 if chico else minf(420.0, vw * 0.6)
	if vertical:
		ancho = vw * 0.6
	var abajo := 10.0 if chico else 18.0
	if tactil:
		abajo = 8.0
		ancho = minf(300.0, vw * 0.8) if vertical else clampf(vw - u() * 420, 150, 240)
	var x := (vw - ancho) / 2
	var yb := vh - abajo - 3
	# xp
	var xp_frac: float = clampf(float(mb.xp) / float(Datos.xp_nivel(mb.lvl)), 0.0, 1.0)
	_caja_redonda(Rect2(x, yb, ancho, 3), Color(1, 1, 1, 0.11), 2)
	if xp_frac > 0:
		_caja_redonda(Rect2(x, yb, ancho * xp_frac, 3), ORO, 2)
	# vida
	var hy := yb - 5 - 9
	var frac: float = clampf(mb.vida / mb.max, 0.0, 1.0)
	_caja_redonda(Rect2(x, hy, ancho, 9), Color(0, 0, 0, 0.5), 5, Color(1, 1, 1, 0.2))
	if frac > 0:
		var w := (ancho - 2) * frac
		var pts := PackedVector2Array([Vector2(x + 1, hy + 1), Vector2(x + 1 + w, hy + 1), Vector2(x + 1 + w, hy + 8), Vector2(x + 1, hy + 8)])
		var a := Color("#55c95a")
		var b := Color("#55c95a").lerp(Color("#9df08f"), frac)
		lienzo.draw_polygon(pts, PackedColorArray([a, b, b, a]))
	_texto(Vector2(x, hy + 8), "%d / %d" % [int(mb.vida), int(mb.max)], 9, Color.WHITE, null, HORIZONTAL_ALIGNMENT_CENTER, ancho)
	# nombre y nivel
	var nombre: String = Partida.nombre if mb.id == "yo" else str(mb.kit.nombre)
	var t1 := nombre + " · "
	var t2 := "Nv. %d" % mb.lvl
	var w1 := _ancho(t1, 13)
	var w2 := _ancho(t2, 13, _fb)
	var tx := (vw - w1 - w2) / 2
	_texto(Vector2(tx, hy - 6), t1, 13)
	_texto(Vector2(tx + w1, hy - 6), t2, 13, ORO, _fb)


func _casillas_rect() -> Array:
	var s := 52.0 if vh < 500 else 62.0
	var gap := 6.0 if vh < 500 else 8.0
	var total := s * 4 + gap * 3
	var x := (vw - total) / 2
	var y := vh - (50.0 if vh < 500 else 64.0) - s
	if vertical:
		y = vh - 270.0 - s
	var out := []
	for i in 4:
		out.append(Rect2(x + i * (s + gap), y, s, s))
	return out


func _dibujar_casillas() -> void:
	var cb = main.combate
	var mb: Dictionary = cb.m_activo()
	var rs := _casillas_rect()
	for i in 4:
		var r: Rect2 = rs[i]
		var nombre := ""
		var listo := false
		var vacio := false
		var cd := 0.0
		var pct := -1
		match i:
			0:
				nombre = mb.kit.habilidad.n
				cd = mb.cd
				listo = cd <= 0
			1:
				nombre = mb.kit.especial.n
				listo = mb.energia >= 100
				if not listo:
					pct = int(mb.energia)
			_:
				var id: String = Partida.ranuras_mito[i - 2]
				if id == "":
					vacio = true
				else:
					nombre = Datos.PODERES[id].n
					cd = cb.mito_cd.get(id, 0.0)
					listo = cd <= 0
		var a := 0.45 if vacio else 1.0
		if listo:
			lienzo.draw_rect(r.grow(3), Color(ORO, 0.18))
		var tinte: Color = [Color("#3b6fe0"), Color("#9a5be0"), Color("#e0508a"), Color("#2fa860")][i]
		_caja_redonda(r, Color("#4a5270", 0.75) if vacio else Color(tinte.darkened(0.15), 0.9), 12, ORO if listo else Color(1, 1, 1, 0.45 * a), 3 if listo else 2)
		var c := r.get_center() + Vector2(0, -3 if not chico else 0)
		if vacio:
			Iconos.dibujar(lienzo, "candado", c, r.size.x * 0.2, Color(1, 1, 1, 0.7))
		elif pct >= 0:
			_texto(Vector2(r.position.x, c.y + 8), "%d%%" % pct, 20, Color.WHITE, _fb, HORIZONTAL_ALIGNMENT_CENTER, r.size.x)
		else:
			_icono_casilla(i, c, r.size.x * 0.2)
		if not vacio and r.size.x > 56 and pct < 0:
			_texto(Vector2(r.position.x + 2, r.end.y - 6), nombre, 9, Color(1, 1, 1, 0.85), null, HORIZONTAL_ALIGNMENT_CENTER, r.size.x - 4)
		_texto(Vector2(r.position.x + 5, r.position.y + 13), str(i + 1) if tactil else ["Q", "R", "Z", "X"][i], 11, ORO, _fb)
		if cd > 0:
			_caja_redonda(r, Color(0, 0, 0, 0.62), 10)
			_texto(Vector2(r.position.x, c.y + 6), str(ceili(cd)), 16, Color.WHITE, _fb, HORIZONTAL_ALIGNMENT_CENTER, r.size.x)
		_zona("casilla%d" % i, r)
	_dibujar_equipo_casillas(rs)


## Un solo botón de inventario (mochila), a la izquierda de las habilidades.
func _dibujar_equipo_casillas(rs: Array) -> void:
	var r0: Rect2 = rs[0]
	var s := r0.size.x
	var x := r0.position.x - 14 - s
	var y := r0.position.y
	if x < 8:
		# no cabe al lado (celular vertical): va encima de las habilidades
		x = r0.position.x
		y = r0.position.y - s - 10
	var r := Rect2(x, y, s, s)
	_caja_redonda(r, Color("#7a4a1c").lerp(Color("#0b1020"), 0.15), 12, ORO, 2)
	Iconos.dibujar(lienzo, "bolsa", r.get_center() + Vector2(0, -4), s * 0.24, ORO)
	_texto(Vector2(r.position.x, r.end.y - 6), "Inventario", 9, Color.WHITE, _fb, HORIZONTAL_ALIGNMENT_CENTER, r.size.x)
	_zona("inventario", r)

func _estrella(c: Vector2, r: float, puntas: int, col: Color, adentro := 0.45) -> void:
	var pts := PackedVector2Array()
	for q in puntas * 2:
		var rr := r if q % 2 == 0 else r * adentro
		var a := -PI / 2 + q * PI / puntas
		pts.append(c + Vector2(cos(a), sin(a)) * rr)
	lienzo.draw_colored_polygon(pts, col)


func _icono_casilla(i: int, c: Vector2, s: float) -> void:
	match i:
		0:
			_estrella(c, s * 1.1, 6, Color.WHITE, 0.4)
		1:
			_estrella(c, s * 1.2, 8, ORO, 0.45)
		_:
			var p := PackedVector2Array([c + Vector2(-s, s * 0.6), c + Vector2(-s, -s * 0.5), c + Vector2(-s * 0.5, 0), c + Vector2(0, -s * 0.9), c + Vector2(s * 0.5, 0), c + Vector2(s, -s * 0.5), c + Vector2(s, s * 0.6)])
			lienzo.draw_colored_polygon(p, Color(0.8, 0.7, 1.0))


## Botones redondos de la derecha (#acts en la web).
func _acciones() -> Array:
	var der := 22.0
	var abajo := 22.0 + (40.0 if vertical else 0.0)
	var base := Vector2(vw - der, vh - abajo)    # esquina inferior derecha del bloque
	var out := []
	# [id, centro, diámetro, texto, mantener, borde]
	out.append(["atacar", base + Vector2(-42, -42), 84.0, "Atacar", false])
	if tactil:
		out.clear()
		for q in [["atacar", "Atacar", false], ["saltar", "Saltar", false], ["correr", "Correr", true], ["bloquear", "Bloquear", true]]:
			var l := _lugar_arco(q[0])
			out.append([q[0], l[0], l[1], q[1], q[2]])
	return out


func _dibujar_acciones() -> void:
	for a in _acciones():
		var c: Vector2 = a[1]
		var r: float = a[2] / 2
		var apretado: bool = _apretados.values().has(a[0])
		var fondo: Color = {"atacar": Color("#e04848", 0.85), "bloquear": Color("#3b6fe0", 0.85), "saltar": Color("#2fa860", 0.85), "correr": Color("#e88a1e", 0.85), "hablar": Color("#9a5be0", 0.9)}.get(a[0], Color(0.043, 0.063, 0.125, 0.66))
		if apretado:
			fondo = fondo.lightened(0.25)
		lienzo.draw_circle(c, r, fondo)
		var borde := Color(1, 1, 1, 0.6)
		if a[0] == "bloquear":
			borde = Color("#8ab8ff")
		elif a[0] == "hablar":
			borde = ORO
		lienzo.draw_arc(c, r - 1, 0, TAU, 48, borde, 2.0, true)
		var s := r * 0.36
		var ic := c + Vector2(0, -r * 0.2)
		match a[0]:
			"atacar":
				for sgn in [-1.0, 1.0]:
					lienzo.draw_line(ic + Vector2(-s * sgn, s), ic + Vector2(s * sgn, -s), Color.WHITE, 3.0, true)
					lienzo.draw_line(ic + Vector2(-s * sgn * 0.75, s * 0.35) , ic + Vector2(-s * sgn * 0.2, s * 0.9), Color.WHITE, 2.5, true)
			"bloquear":
				var p := PackedVector2Array([ic + Vector2(-s, -s * 0.9), ic + Vector2(s, -s * 0.9), ic + Vector2(s, 0), ic + Vector2(0, s * 1.1), ic + Vector2(-s, 0)])
				lienzo.draw_colored_polygon(p, Color("#b8d4ff"))
				# barra de aliento
				var al: float = main.combate._barra_aliento.value / 100.0 if main.combate._barra_aliento else 1.0
				if al < 0.999:
					lienzo.draw_arc(c, r + 3, -PI / 2, -PI / 2 + TAU * al, 40, Color("#8ab8ff"), 2.5, true)
			"saltar":
				lienzo.draw_line(ic + Vector2(0, s), ic + Vector2(0, -s * 0.8), Color.WHITE, 2.5, true)
				lienzo.draw_colored_polygon(PackedVector2Array([ic + Vector2(0, -s * 1.1), ic + Vector2(s * 0.6, -s * 0.4), ic + Vector2(-s * 0.6, -s * 0.4)]), Color.WHITE)
				lienzo.draw_line(ic + Vector2(-s * 0.7, -s * 1.2), ic + Vector2(s * 0.7, -s * 1.2), Color.WHITE, 2.0, true)
			"correr":
				for dx in [-s * 0.5, s * 0.3]:
					lienzo.draw_polyline(PackedVector2Array([ic + Vector2(dx - s * 0.3, -s * 0.6), ic + Vector2(dx + s * 0.3, 0), ic + Vector2(dx - s * 0.3, s * 0.6)]), Color.WHITE, 2.5, true)
			"hablar":
				_caja_redonda(Rect2(ic - Vector2(s, s * 0.7), Vector2(s * 2, s * 1.3)), Color.WHITE, 4)
				lienzo.draw_colored_polygon(PackedVector2Array([ic + Vector2(-s * 0.4, s * 0.5), ic + Vector2(-s * 0.7, s * 1.1), ic + Vector2(0, s * 0.5)]), Color.WHITE)
		var tam := 13 if r > 35 else 10
		_texto(Vector2(c.x - r, c.y + r * 0.62), a[3], tam, Color.WHITE, null, HORIZONTAL_ALIGNMENT_CENTER, r * 2)
		_zona(a[0], {"c": c, "r": r + 4}, a[4])
	if main.ui.hablar_si and tactil:
		var s: String = main.ui.hablar_texto
		var w := _ancho(s, 15, _fb) + 40
		var rh := Rect2((vw - w) / 2, vh - 46 - 44 - (abajo_extra() + 174 if vertical else 0.0), w, 44)
		_caja_redonda(rh, Color(0.043, 0.063, 0.125, 0.85), 22, ORO, 2)
		_texto(rh.position + Vector2(0, 28), s, 15, Color.WHITE, _fb, HORIZONTAL_ALIGNMENT_CENTER, w)
		_zona("hablar", rh)
	# en computador: aviso de tecla para hablar (#prompt de la web)
	if not tactil and main.ui.hablar_si:
		var t: String = main.ui.hablar_texto
		var r := Rect2(vw * 0.58, vh * 0.52, maxf(180, _ancho(t, 15) + 56), 40)
		_caja_redonda(r, Color(0.043, 0.063, 0.125, 0.78), 6)
		lienzo.draw_rect(Rect2(r.position, Vector2(3, r.size.y)), ORO)
		_caja_redonda(Rect2(r.position + Vector2(10, 8), Vector2(24, 24)), Color("#f2ead4"), 5)
		_texto(r.position + Vector2(16, 26), "E", 13, Color(0.13, 0.13, 0.13), _fb)
		_texto(r.position + Vector2(44, 26), t, 15)
		_zona("hablar", r)


func _dibujar_frases() -> void:
	var y := _alto_arriba + 4
	var x := vw - 14 - 160
	for i in FRASES.size():
		var r := Rect2(x, y + i * 34, 160, 30)
		_caja_redonda(r, Color(0.043, 0.063, 0.125, 0.9), 8, Color(1, 1, 1, 0.2))
		_texto(r.position + Vector2(12, 20), FRASES[i], 14)
		_zona("frase%d" % i, r)


# ---------------------------------------------------------------- toques y clics

func _buscar(p: Vector2) -> Dictionary:
	var q := p / k
	for i in range(_zonas.size() - 1, -1, -1):
		var z: Dictionary = _zonas[i]
		if z.r is Rect2:
			if (z.r as Rect2).has_point(q):
				return z
		elif q.distance_to(z.r.c) <= z.r.r:
			return z
	return {}


func sobre_boton(p: Vector2) -> bool:
	return not _buscar(p).is_empty()


func _input(e: InputEvent) -> void:
	if main == null or main.jugador == null or not visible:
		return
	if _modal():
		return
	var idx := -99
	var pos := Vector2.ZERO
	var apretado := false
	if e is InputEventScreenTouch:
		idx = e.index
		pos = e.position
		apretado = e.pressed
	elif e is InputEventMouseButton and e.device != InputEvent.DEVICE_ID_EMULATION and e.button_index == MOUSE_BUTTON_LEFT:
		idx = -10
		pos = e.position
		apretado = e.pressed
	else:
		return
	if apretado:
		var z := _buscar(pos)
		if z.is_empty():
			if _frases_abiertas:
				_frases_abiertas = false
			return
		_apretados[idx] = z.id
		_accion(z.id, true)
		get_viewport().set_input_as_handled()
	elif _apretados.has(idx):
		_accion(_apretados[idx], false)
		_apretados.erase(idx)
		get_viewport().set_input_as_handled()


func mantiene(id: String) -> bool:
	return _apretados.values().has(id)


func _accion(id: String, abajo: bool) -> void:
	if not abajo:
		return
	var cb = main.combate
	match id:
		"atacar":
			if not main.ui.dialogo_abierto():
				cb.atacar()
		"saltar":
			main.ui._salto_pedido = true
		"hablar":
			main.jugador.hablar()
		"mapa":
			main.mapa.abrir(true)
		"menu":
			main.menu.mostrar(true)
		"reales", "inventario":
			main.inventario.abrir()
		"arbol":
			main.arbol.abrir_arbol()
		"ajustes":
			main.ajustes.abrir()
		"zoom":
			_metros = 340.0 if _metros < 300 else 170.0
		"fichas":
			main.menu.mostrar(true)
			main.menu._mostrar_album()
		"ayuda":
			main.ui.mostrar_historia("Cómo se juega", main.historia.ayuda(), Callable(), "", "Seguir")
		"frases":
			_frases_abiertas = not _frases_abiertas
		"linea":
			var sala := Partida.sala if Partida.sala != "" else "santiago"
			main.ui.aviso("Jugando en línea", "Sala «%s». Para jugar con amigos, entren todos con el mismo código de sala." % sala)
		"casilla0":
			cb.habilidad()
		"casilla1":
			cb.especial()
		"casilla2", "casilla3":
			var k := 0 if id == "casilla2" else 1
			if Partida.ranuras_mito[k] == "":
				main.ui.aviso("Casilla cerrada", "Vence a un mito de Chile para ganar su poder y abrir esta casilla.")
			else:
				cb.usar_mito(k)
		_:
			if id.begins_with("equipo"):
				cb.cambiar(int(id.substr(6)))
			elif id.begins_with("frase"):
				_frases_abiertas = false
				if main.red:
					main.red.decir(int(id.substr(5)))
