extends CanvasLayer
## Menú de pausa (botón «Menú» arriba a la derecha o tecla Esc), como el de la web:
## seguir, guardar, álbum de historia, cómo se juega, dificultad, calidad y salir al inicio.

var main
var _panel: PanelContainer
var _sub: Label
var _caja: VBoxContainer
var _album: PanelContainer
var _album_texto: RichTextLabel
var _btn_dif: Button
var _btn_cal: Button
var _btn_mus: Button
var _grilla: GridContainer
var _btn_son: Button

const CALIDADES := {"auto": "Automática", "baja": "Baja", "media": "Media", "alta": "Alta"}


var _btn_abrir: Button


func iniciar(m) -> void:
	main = m
	layer = 6
	process_mode = Node.PROCESS_MODE_ALWAYS
	var abrir := Button.new()
	_btn_abrir = abrir
	abrir.text = "Menú"
	abrir.add_theme_font_size_override("font_size", 18)
	abrir.focus_mode = Control.FOCUS_NONE
	abrir.anchor_left = 1.0
	abrir.anchor_right = 1.0
	abrir.offset_left = -112
	abrir.offset_right = -12
	abrir.offset_top = 8
	abrir.offset_bottom = 48
	abrir.pressed.connect(func(): mostrar(true))
	add_child(abrir)
	main.ui.registrar_boton(abrir)

	var centro := CenterContainer.new()
	centro.set_anchors_preset(Control.PRESET_FULL_RECT)
	centro.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(centro)
	_panel = _caja_panel(centro)
	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 8)
	_panel.add_child(v)
	var t := Label.new()
	t.text = "Juego en pausa"
	t.add_theme_font_size_override("font_size", 28)
	t.add_theme_color_override("font_color", Color(1, 0.85, 0.3))
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(t)
	_sub = Label.new()
	_sub.add_theme_font_size_override("font_size", 16)
	_sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_sub.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(_sub)
	_grilla = GridContainer.new()
	_grilla.add_theme_constant_override("h_separation", 8)
	_grilla.add_theme_constant_override("v_separation", 8)
	v.add_child(_grilla)
	_caja = v
	_boton("Seguir jugando", func(): mostrar(false), true)
	_boton("Guardar partida", func():
		Partida.guardar()
		mostrar(false)
		main.ui.aviso("Partida guardada", "Ranura %d. Con Continuar vuelves a este punto." % Partida.ranura))
	_boton("Mapa", func():
		mostrar(false)
		main.mapa.abrir(true))
	_boton("Inventario (armas y armaduras)", func():
		mostrar(false)
		main.inventario.abrir())
	_boton("Árbol de habilidades", func():
		mostrar(false)
		main.arbol.abrir_arbol())
	_boton("Encargos «Se busca»", func():
		mostrar(false)
		main.extras.abrir_encargos())
	_boton("Álbum de historia", func(): _mostrar_album())
	_boton("Cómo se juega", func():
		mostrar(false)
		main.ui.mostrar_historia("Cómo se juega", main.historia.ayuda(), Callable(), "", "Seguir"))
	_boton("Créditos y licencias", func():
		mostrar(false)
		main.ui.mostrar_historia("Créditos y licencias", _creditos(), Callable(), "", "Volver"))
	_boton("Privacidad", func(): OS.shell_open("https://cr4nck.github.io/patria-vieja/privacidad.html"))
	_boton("Reglas del juego", func(): OS.shell_open("https://cr4nck.github.io/patria-vieja/reglas.html"))
	_btn_dif = _boton("", func():
		var orden := ["facil", "normal", "dificil"]
		Partida.dificultad = orden[(orden.find(Partida.dificultad) + 1) % 3]
		Partida.guardar_ajustes()
		_refrescar())
	_btn_cal = _boton("", func():
		var orden := ["auto", "baja", "media", "alta"]
		Partida.calidad = orden[(orden.find(Partida.calidad) + 1) % 4]
		reiniciar_auto()
		Partida.guardar_ajustes()
		aplicar_calidad()
		_refrescar())
	_btn_mus = _boton("", func():
		Partida.musica = not Partida.musica
		Partida.guardar_ajustes()
		_refrescar())
	_btn_son = _boton("", func():
		Partida.sonidos = not Partida.sonidos
		Partida.guardar_ajustes()
		_refrescar())
	_boton("Ajustes (música, sonido, imagen)", func():
		main.ajustes.abrir())
	for b in [_btn_dif, _btn_cal, _btn_mus, _btn_son]:
		b.visible = false
	_boton("Guardar y salir al inicio", func():
		Partida.guardar()
		get_tree().paused = false
		get_tree().reload_current_scene())
	_panel.visible = false

	# álbum de fichas
	var centro2 := CenterContainer.new()
	centro2.set_anchors_preset(Control.PRESET_FULL_RECT)
	centro2.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(centro2)
	_album = _caja_panel(centro2)
	var va := VBoxContainer.new()
	va.add_theme_constant_override("separation", 10)
	_album.add_child(va)
	var ta := Label.new()
	ta.text = "Álbum de historia"
	ta.add_theme_font_size_override("font_size", 26)
	ta.add_theme_color_override("font_color", Color(1, 0.85, 0.3))
	va.add_child(ta)
	var sc := ScrollContainer.new()
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	sc.custom_minimum_size = Vector2(560, 380)
	va.add_child(sc)
	_album_texto = RichTextLabel.new()
	_album_texto.bbcode_enabled = true
	_album_texto.fit_content = true
	_album_texto.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_album_texto.add_theme_font_size_override("normal_font_size", 17)
	_album_texto.add_theme_font_size_override("bold_font_size", 18)
	sc.add_child(_album_texto)
	var cerrar := Button.new()
	cerrar.text = "Volver"
	cerrar.add_theme_font_size_override("font_size", 20)
	cerrar.pressed.connect(func():
		_album.visible = false
		_panel.visible = true)
	va.add_child(cerrar)
	_album.visible = false
	aplicar_calidad()


func _caja_panel(padre: Control) -> PanelContainer:
	var p := PanelContainer.new()
	var st := StyleBoxFlat.new()
	st.bg_color = Color("#2a4aa8")
	st.border_color = Color(0.85, 0.68, 0.3)
	st.set_border_width_all(2)
	st.set_corner_radius_all(14)
	st.set_content_margin_all(20)
	p.add_theme_stylebox_override("panel", st)
	padre.add_child(p)
	return p


func _boton(t: String, f: Callable, principal := false) -> Button:
	var b := Button.new()
	b.text = t
	b.add_theme_font_size_override("font_size", 19)
	b.custom_minimum_size = Vector2(320, 44)
	if principal:
		b.add_theme_color_override("font_color", Color(1, 0.85, 0.3))
	b.pressed.connect(f)
	_grilla.add_child(b)
	return b


func mostrar(si: bool) -> void:
	if si and main.ajustes and main.ajustes.abierto():
		return
	if si and (main.mapa.grande.visible or main.ui.dialogo_abierto() or main.extras.abierta() or main.arbol.abierto()):
		return
	_refrescar()
	var vp := get_viewport().get_visible_rect().size
	_grilla.columns = 1 if vp.y > 760 else (3 if vp.y < 560 and vp.x > 1000 else 2)
	var bajo := vp.y < 560
	for b in _grilla.get_children():
		b.custom_minimum_size = Vector2(300 if bajo else 320, 38 if bajo else 44)
		b.add_theme_font_size_override("font_size", 17 if bajo else 19)
	var sc := _album_texto.get_parent() as ScrollContainer
	sc.custom_minimum_size = Vector2(minf(560, vp.x - 60), clampf(vp.y - 160, 200, 380))
	_panel.visible = si
	_album.visible = false
	get_tree().paused = si


func _refrescar() -> void:
	var yo: Dictionary = main.combate.miembros[0]
	_sub.text = "%s · %s · Nv. %d\nReales: %d · Fichas: %d / %d · Ranura %d" % [Partida.nombre, Partida.rol(), yo.lvl, Partida.reales, Partida.fichas.size(), Datos.web().FICHAS.size(), Partida.ranura]
	_btn_dif.text = "Dificultad: %s" % Datos.dif().n
	_btn_cal.text = "Calidad de imagen: %s" % CALIDADES.get(Partida.calidad, "Automática")
	_btn_mus.text = "Música: %s" % ("sí" if Partida.musica else "no")
	_btn_son.text = "Sonidos: %s" % ("sí" if Partida.sonidos else "no")


func _mostrar_album() -> void:
	var W := Datos.web()
	var t := ""
	for i in W.FICHAS.size():
		var f: Dictionary = W.FICHAS[i]
		if Partida.fichas.has(i):
			t += "[b][color=#f6d98a]%s[/color][/b]\n%s\n\n" % [f.t, f.d]
		else:
			t += "[b][color=#7f8796]???[/color][/b]\n[color=#7f8796]Busca esta ficha: brilla celeste en %s.[/color]\n\n" % {"valpo": "Valparaíso", "sur": "el sur, al otro lado del Biobío", "stgo": "Santiago", "talca": "Talca"}[Mundo.zona_de(float(f.pos[0]), float(f.pos[1]))]
	_album_texto.text = "Encontraste %d de %d fichas.\n\n%s" % [Partida.fichas.size(), W.FICHAS.size(), t]
	_panel.visible = false
	_album.visible = true


## Pasos de la calidad automática, de más bonita a más liviana: e = puntos del 3D, lienzo = puntos de toda la pantalla.
const PASOS := [
	{"e": 1.0, "suave": true, "sombra": true, "lejos": 1.0, "lienzo": 1.0},
	{"e": 1.0, "suave": false, "sombra": true, "lejos": 1.0, "lienzo": 1.0},
	{"e": 0.8, "suave": false, "sombra": true, "lejos": 0.8, "lienzo": 1.0},
	{"e": 0.65, "suave": false, "sombra": true, "lejos": 0.6, "lienzo": 1.0},
	{"e": 0.6, "suave": false, "sombra": false, "lejos": 0.5, "lienzo": 0.85},
	{"e": 0.5, "suave": false, "sombra": false, "lejos": 0.4, "lienzo": 0.7},
]


## Calidad: sombras, pasto, cuánta gente se dibuja y con cuántos puntos. «auto» parte como «media» y se ajusta sola.
func aplicar_calidad() -> void:
	var vp := get_viewport()
	var cal: String = "media" if Partida.calidad == "auto" else Partida.calidad
	var p: Dictionary = PASOS[Partida.paso] if Partida.calidad == "auto" else PASOS[1 if cal == "baja" else 0]
	var lejos: float = p.lejos
	main.mundo.con_sombra(p.sombra and cal != "baja")
	vp.msaa_3d = Viewport.MSAA_2X if p.suave else Viewport.MSAA_DISABLED
	if Partida.tactil():
		# en celular la pantalla tiene muchísimos puntos: se dibuja con menos y se ve gente más cerca
		if _puntos({"baja": 1.0, "alta": 1.75}.get(cal, 1.25), 1200.0, maxf(p.e, 0.6)):
			# en el navegador se achica todo el lienzo, como hace la web: achicar solo el 3D no basta,
			# porque igual hay que copiarlo a pantalla completa en cada cuadro
			vp.scaling_3d_scale = 1.0
		else:
			var tam := DisplayServer.window_get_size()
			var meta: float = {"baja": 360.0, "alta": 720.0}.get(cal, 540.0) * p.e
			vp.scaling_3d_scale = clampf(meta / maxf(float(mini(tam.x, tam.y)), 1.0), 0.3, 1.0)
		main.mundo.aligerar({"baja": 170.0, "alta": 420.0}.get(cal, 260.0) * lejos, 44.0)
		main.mundo.pasto({"baja": 25.0, "alta": 70.0}.get(cal, 45.0) * lejos)
		main.distancia_personajes = {"baja": 45.0, "alta": 85.0}.get(cal, 60.0) * maxf(lejos, 0.7)
		return
	_puntos({"baja": 1.0, "alta": 2.0}.get(cal, 1.5), {"baja": 900.0, "alta": 2160.0}.get(cal, 1200.0), p.lienzo)
	vp.scaling_3d_scale = {"baja": 0.6, "alta": 1.0}.get(cal, 0.85) * p.e
	main.mundo.aligerar({"baja": 260.0}.get(cal, 5000.0) if lejos >= 1.0 else 420.0 * lejos, main.mundo.LADO_SOMBRA)
	main.mundo.pasto({"baja": 45.0, "alta": 100.0}.get(cal, 75.0) * lejos)
	main.distancia_personajes = {"baja": 70.0, "alta": 140.0}.get(cal, 100.0) * lejos


## Puntos de todo el lienzo en el navegador (pvPuntos está en export_presets.cfg). Falso si no es navegador.
func _puntos(por_punto: float, alto: float, parte: float) -> bool:
	return OS.has_feature("web") and JavaScriptBridge.eval("!!(window.pvPuntos && pvPuntos(%.3f, %.0f, %.2f))" % [por_punto, alto, parte]) == true


## Calidad automática: mide cuánto demora cada cuadro y busca el paso más bonito que ande fluido en este equipo.
## Si aligerar no sirve de nada (el freno está en otra parte), vuelve atrás y no insiste.
var quieta := false          # para la medición: que no cambie sola
var _cuadros := 0
var _desde := 0
var _espera := 0.0
var _malas := 0
var _buenas := 0
var _antes_ms := 0.0         # cuánto demoraba antes del último cambio (0 = ya revisado)
var _inutiles := 0
var _vuelta := 0
var _piso := 0               # de este paso no se sube: más bonito ya se probó y no anduvo
var _rendido := false

func reiniciar_auto() -> void:
	Partida.paso = 0
	_malas = 0
	_buenas = 0
	_antes_ms = 0.0
	_inutiles = 0
	_piso = 0
	_rendido = false
	_desde = 0


func _process(dt: float) -> void:
	if main == null or quieta or _rendido or Partida.calidad != "auto" or get_tree().paused or main.mundo.recien_llega():
		_desde = 0
		return
	var ya := Time.get_ticks_usec()
	_espera -= dt
	if _espera > 0.0 or dt > 2.0:   # recién cambió, o la pestaña estuvo escondida
		_desde = 0
		return
	if _desde == 0:
		_desde = ya
		_cuadros = 0
		return
	_cuadros += 1
	if ya - _desde < 2500000:
		return
	var ms := (ya - _desde) / 1000.0 / _cuadros
	_desde = 0
	if decidir(ms):
		_espera = 1.5
		aplicar_calidad()
		Partida.guardar_ajustes()


## Con lo que demora un cuadro (ms), elige el paso. Verdadero si cambió.
func decidir(ms: float) -> bool:
	var paso: int = Partida.paso
	if _antes_ms > 0.0:
		if ms > _antes_ms * 0.93:
			_inutiles += 1
		else:
			_inutiles = 0
			_vuelta = paso
		_antes_ms = 0.0
		if _inutiles >= 3 or (_inutiles > 0 and paso == PASOS.size() - 1):
			_rendido = true
			Partida.paso = _vuelta
			return Partida.paso != paso
	_malas = _malas + 1 if ms > 26.0 else 0
	_buenas = _buenas + 1 if ms < 17.5 else 0
	if paso < PASOS.size() - 1 and (_malas >= 2 or ms > 60.0):
		if _inutiles == 0:
			_vuelta = paso
		_antes_ms = ms
		_malas = 0
		Partida.paso = mini(PASOS.size() - 1, paso + (3 if ms > 150.0 else 2 if ms > 60.0 else 1))
		_piso = maxi(_piso, paso + 1)
	elif paso > _piso and _buenas >= 8:
		_buenas = 0
		Partida.paso = paso - 1
	return Partida.paso != paso


func _unhandled_input(e: InputEvent) -> void:
	if e.is_action_pressed("ui_cancel") and not main.mapa.grande.visible:
		if _album.visible:
			_album.visible = false
			_panel.visible = true
		else:
			mostrar(not _panel.visible)
		get_viewport().set_input_as_handled()


## Créditos de lo que usa el juego. La licencia MIT de Godot pide mostrar su aviso dentro del juego.
func _creditos() -> String:
	var t := "Un juego de [b]Mambitos Studio by jivl[/b].\n\n"
	t += "[b]Movimientos de los personajes:[/b] [i]KayKit Adventurers[/i], de Kay Lousberg (kaylousberg.itch.io). Licencia CC0: de uso libre.\n\n"
	t += "[b]Motor del juego:[/b] Godot Engine (godotengine.org). Licencia MIT.\n\n"
	t += "[b]Imagen de portada:[/b] creada con Claude (Anthropic) para Mambitos Studio.\n\n"
	t += "[b]Música y sonidos:[/b] los crea el propio juego mientras juegas.\n\n"
	t += "[b]Historia:[/b] los personajes y hechos de 1810 a 1814 son reales; los diálogos y las aventuras son inventados para el juego.\n\n"
	t += "[font_size=13]" + Engine.get_license_text().replace("[", "[lb]") + "\n\n"
	t += "Portions of this software are copyright © The FreeType Project (www.freetype.org). All rights reserved.[/font_size]"
	return t
