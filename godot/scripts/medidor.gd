class_name Medidor
extends CanvasLayer
## Medición de fluidez en el equipo mismo, celular o computador: se abre con ?medir al final de la dirección del juego.
## Se para solo en la Plaza de Armas, apaga cosas por turnos y muestra cuánto demora cada cuadro sin ellas.
## No guarda la partida ni manda nada: el resultado queda en la pantalla para sacarle una captura.

const SEGUNDOS := 3.0

var main
var _texto: RichTextLabel
var _filas: Array[String] = []
var _t_dibujo := 0
var _suma_dibujo := 0


static func pedido() -> bool:
	if OS.has_feature("web"):
		return str(JavaScriptBridge.eval("location.search")).contains("medir")
	return OS.get_environment("PV_MEDIR") == "1"


static func preparar_partida() -> void:
	Partida.de_prueba = true
	Partida.en_linea = false
	Partida.calidad = "media"
	Partida.nueva("Prueba", "f", "guerrero", "patriotas")


func iniciar(m) -> void:
	main = m
	layer = 20
	process_mode = Node.PROCESS_MODE_ALWAYS
	var fondo := PanelContainer.new()
	var st := StyleBoxFlat.new()
	st.bg_color = Color(0.04, 0.06, 0.12, 0.88)
	st.set_content_margin_all(12)
	fondo.add_theme_stylebox_override("panel", st)
	fondo.position = Vector2(8, 8)
	add_child(fondo)
	_texto = RichTextLabel.new()
	_texto.bbcode_enabled = true
	_texto.fit_content = true
	_texto.scroll_active = false
	_texto.custom_minimum_size = Vector2(minf(560.0, get_viewport().get_visible_rect().size.x - 40.0), 0)
	_texto.add_theme_font_size_override("normal_font_size", 15)
	_texto.add_theme_font_size_override("bold_font_size", 15)
	fondo.add_child(_texto)
	RenderingServer.frame_pre_draw.connect(func(): _t_dibujo = Time.get_ticks_usec())
	RenderingServer.frame_post_draw.connect(func(): _suma_dibujo += Time.get_ticks_usec() - _t_dibujo)
	_medir_todo()


func _mostrar(pie: String) -> void:
	_texto.text = "[b]Medición de fluidez[/b]\n" + "\n".join(_filas) + "\n" + pie


func _medir_todo() -> void:
	_mostrar("Preparando...")
	main.menu.quieta = true   # que la calidad no cambie sola a mitad de la medición
	await _esperar(1.0)
	for i in 6:   # la bienvenida trae varias pantallas
		main.ui.cerrar_historia()
		await _esperar(0.2)
	get_tree().paused = false
	main.jugador.global_position = Vector3(0, Mundo.suelo(0, 30), 30)
	main.jugador.yaw = 0.0
	await _esperar(6.0)
	var tam := DisplayServer.window_get_size()
	_filas.append("%s · %d x %d" % [_chip(), tam.x, tam.y])
	var vp := get_viewport()
	await _medir("Normal", func(_si): pass)
	await _medir("Sin sombras", func(si): main.mundo.con_sombra(si))
	await _medir("Sin suavizado", func(si): vp.msaa_3d = Viewport.MSAA_2X if si else Viewport.MSAA_DISABLED)
	await _medir("Mitad de puntos", func(si):
		if si:
			main.menu.aplicar_calidad()
		else:
			vp.scaling_3d_scale *= 0.7)
	await _medir("Sin gente", _gente)
	await _medir("Sin botones", func(si):
		main.hud.visible = si
		main.hud.set_process(si))
	await _medir("Sin detalles chicos", func(si):
		for n in main.mundo.find_children("*", "MultiMeshInstance3D", true, false):
			n.visible = si)
	await _medir("Sin casas ni suelo", func(si): main.mundo.visible = si)
	await _medir("Sin nada en 3D", func(si): vp.disable_3d = not si)
	Partida.calidad = "auto"
	main.menu.quieta = false
	_mostrar("Buscando la calidad automática...")
	await _esperar(20.0)
	main.menu.quieta = true
	await _medir("Automática", func(_si): pass)
	_filas.append("Quedó en el paso %d de %d" % [Partida.paso, main.menu.PASOS.size() - 1])
	_mostrar("[b]Listo.[/b] Saca una captura de esta pantalla.")


## El chip gráfico. El navegador lo esconde y hay que pedírselo aparte.
func _chip() -> String:
	var n := RenderingServer.get_video_adapter_name()
	if OS.has_feature("web"):
		var c = JavaScriptBridge.eval("(()=>{try{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)}catch(e){return ''}})()")
		if c:
			n = str(c)
	return n.left(60)


func _gente(si: bool) -> void:
	for p in main.find_children("*", "Persona", true, false):
		p.visible = si


## Apaga algo, mide y lo vuelve a prender.
func _medir(nombre: String, poner: Callable) -> void:
	poner.call(false)
	await _esperar(0.7)
	_mostrar("Midiendo: %s..." % nombre)
	await get_tree().process_frame
	var tiempos: Array[float] = []
	var desde := Time.get_ticks_usec()
	var antes := desde
	_suma_dibujo = 0
	while Time.get_ticks_usec() - desde < SEGUNDOS * 1000000.0:
		await get_tree().process_frame
		var ya := Time.get_ticks_usec()
		tiempos.append((ya - antes) / 1000.0)
		antes = ya
	var n := tiempos.size()
	var medio := (antes - desde) / 1000.0 / n
	tiempos.sort()
	_filas.append("%s: [b]%d por segundo[/b] · %.0f ms · lento %.0f · dibujo %.0f" % [nombre, roundi(1000.0 / medio), medio,
		tiempos[mini(n - 1, int(n * 0.95))], _suma_dibujo / 1000.0 / n])
	poner.call(true)


func _esperar(s: float) -> void:
	await get_tree().create_timer(s).timeout
