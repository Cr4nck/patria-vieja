extends Node
## Multijugador: se conecta al servidor de salas en Cloudflare y muestra a los demás jugadores.
## Solo se comparten nombre, bando, clase, aspecto, posición y animación. No hay chat libre.
## La dirección del servidor viene en res://servidor.cfg (la escribe GitHub Actions al publicar).

const ANIMS := ["Idle", "Walking_A", "Running_A", "Jump_Idle", "Hit_A", "Block", "Throw", "Spellcast_Shoot",
	"Spellcast_Raise", "Spellcast_Long", "1H_Melee_Attack_Chop", "1H_Melee_Attack_Slice_Diagonal",
	"1H_Melee_Attack_Slice_Horizontal", "1H_Melee_Attack_Stab", "2H_Melee_Attack_Spin", "Sit_Floor_Down", "Sit_Floor_Idle", "Trepar", "Planear",
	"Tiro_Arco", "Tiro_Arco_Alto", "Tiro_Arco_Fuerte", "Tiro_Giro", "Tiro_Giro_Largo"]
const UNA_VEZ := ["Hit_A", "Block", "Throw", "Spellcast_Shoot", "Spellcast_Raise", "Spellcast_Long", "1H_Melee_Attack_Chop",
	"1H_Melee_Attack_Slice_Diagonal", "1H_Melee_Attack_Slice_Horizontal", "1H_Melee_Attack_Stab", "2H_Melee_Attack_Spin", "Sit_Floor_Down"]

const FRASES_N := 8

var main
var url := ""
var ws := WebSocketPeer.new()
var conectado := false
var mi_id := ""
var otros := {}              # id -> {nodo, cuerpo, anim, etiqueta, aspecto, pos, rot, anim_nombre}
var _envio := 0.0
var _reintento := 0.0
var _espera := 3.0
var _estado_lbl: Label
var _frase := -1
var _frase_n := 0


func iniciar(m) -> void:
	main = m
	var cfg := ConfigFile.new()
	if cfg.load("res://servidor.cfg") == OK:
		url = str(cfg.get_value("red", "url", "")).strip_edges()
	_estado_lbl = Label.new()
	_estado_lbl.add_theme_font_size_override("font_size", 17)
	_estado_lbl.add_theme_color_override("font_outline_color", Color(0, 0, 0, 0.8))
	_estado_lbl.add_theme_constant_override("outline_size", 5)
	_estado_lbl.anchor_left = 1.0
	_estado_lbl.anchor_right = 1.0
	_estado_lbl.offset_left = -260
	_estado_lbl.offset_right = -118
	_estado_lbl.offset_top = 10
	_estado_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	main.ui.get_child(0).add_child(_estado_lbl)
	if url == "" or not Partida.en_linea:
		_estado_lbl.text = "Modo un jugador"
		return
	_conectar()


func _conectar() -> void:
	ws = WebSocketPeer.new()
	var sala := Partida.sala if Partida.sala != "" else "santiago"
	var err := ws.connect_to_url("%s/sala/godot-%s" % [url.trim_suffix("/"), sala])
	_estado_lbl.text = "Conectando a la sala «%s»…" % sala
	if err != OK:
		_reintento = _espera


func _process(dt: float) -> void:
	# en celular vertical la etiqueta va bajo los botones de Mapa y Menú
	if _estado_lbl:
		var vp := get_viewport().get_visible_rect().size
		var v := vp.y > vp.x
		_estado_lbl.offset_top = 52 if v else 10
		_estado_lbl.offset_right = -12 if v else -118
	if url == "" or not Partida.en_linea or main == null or main.jugador == null:
		return
	ws.poll()
	var st := ws.get_ready_state()
	if st == WebSocketPeer.STATE_OPEN:
		while ws.get_available_packet_count() > 0:
			_recibir(ws.get_packet().get_string_from_utf8())
		_envio -= dt
		if _envio <= 0 and conectado:
			_envio = 0.1
			_enviar_estado()
	elif st == WebSocketPeer.STATE_CLOSED:
		if conectado:
			conectado = false
			_limpiar_otros()
			main.ui.aviso("Te desconectaste del servidor", "Intentando volver a entrar…")
		_reintento -= dt
		if _reintento <= 0:
			_reintento = _espera
			_espera = minf(60.0, _espera * 2.0)
			_conectar()
		else:
			_estado_lbl.text = "Sin conexión. Reintento en %d s" % ceili(_reintento)
	_mover_otros(dt)


func _enviar_estado() -> void:
	var j = main.jugador
	var p: Vector3 = j.global_position
	var d := {
		"n": Partida.nombre, "b": Partida.bando, "c": Partida.clase, "g": Partida.genero,
		"k": main.combate.m_activo().id if main.combate else "yo",
		"x": snappedf(p.x, 0.01), "y": snappedf(p.y, 0.01), "z": snappedf(p.z, 0.01),
		"r": snappedf(j.mirada(), 0.01), "a": j.anim_actual, "s": _frase, "st": _frase_n,
		"ap": Partida.ap, "w": Partida.eq.w, "ar": Partida.eq.a,
	}
	ws.send_text(JSON.stringify({"t": "estado", "d": d}))


func _recibir(txt: String) -> void:
	var m = JSON.parse_string(txt)
	if typeof(m) != TYPE_DICTIONARY:
		return
	match str(m.get("t", "")):
		"bienvenida":
			conectado = true
			_espera = 3.0
			mi_id = str(m.get("id", ""))
			for o in m.get("otros", []):
				if typeof(o) == TYPE_DICTIONARY:
					_estado_otro(str(o.get("id", "")), o.get("d"), false)
			_actualizar_lbl()
		"estado":
			_estado_otro(str(m.get("id", "")), m.get("d"), true)
		"chao":
			var id := str(m.get("id", ""))
			if otros.has(id):
				main.ui.aviso("%s salió del juego" % otros[id].nombre, "")
				otros[id].nodo.queue_free()
				otros.erase(id)
				_actualizar_lbl()


## Valida lo que manda otro jugador antes de usarlo (puede venir cualquier cosa).
func _validar(d) -> Dictionary:
	if typeof(d) != TYPE_DICTIONARY:
		return {}
	var b := str(d.get("b", ""))
	var c := str(d.get("c", ""))
	if not Datos.EQUIPO.has(b) or not Datos.CLASES.has(c):
		return {}
	var k := str(d.get("k", "yo"))
	if k != "yo" and not Datos.KITS.has(k):
		k = "yo"
	var nums := []
	for clave in ["x", "y", "z", "r"]:
		var v = d.get(clave, 0.0)
		if typeof(v) != TYPE_FLOAT and typeof(v) != TYPE_INT:
			return {}
		nums.append(clampf(float(v), -4000.0, 4000.0))
	var a := str(d.get("a", "Idle"))
	var fs = d.get("s", -1)
	var fn = d.get("st", 0)
	var frase := int(fs) if (typeof(fs) == TYPE_INT or typeof(fs) == TYPE_FLOAT) else -1
	var ap = d.get("ap", {})
	var w := str(d.get("w", ""))
	var ar := str(d.get("ar", "ropa"))
	return {
		"s": frase if frase >= 0 and frase < FRASES_N else -1,
		"st": int(fn) if (typeof(fn) == TYPE_INT or typeof(fn) == TYPE_FLOAT) else 0,
		"n": str(d.get("n", "Jugador")).strip_edges().left(16), "b": b, "c": c,
		"g": "f" if str(d.get("g", "m")) == "f" else "m", "k": k,
		"pos": Vector3(nums[0], nums[1], nums[2]), "r": nums[3], "a": a if a in ANIMS else "Idle",
		"ap": Vestuario.limpiar(ap if typeof(ap) == TYPE_DICTIONARY else {}),
		"w": w if Datos.ARMAS.has(w) and Datos.ARMAS[w].clase == c else "", "ar": ar if Datos.ARMADURAS.has(ar) else "ropa",
	}


func _estado_otro(id: String, datos, avisar: bool) -> void:
	if id == "" or id == mi_id:
		return
	var d := _validar(datos)
	if d.is_empty():
		return
	var aspecto := "%s|%s|%s|%s|%s|%s|%s" % [d.b, d.c, d.g, d.k, d.w, d.ar, d.ap]
	var o = otros.get(id)
	if o != null and o.aspecto != aspecto:
		o.nodo.queue_free()
		otros.erase(id)
		o = null
	if o == null:
		o = _crear_otro(d, aspecto)
		otros[id] = o
		if avisar:
			main.ui.aviso("%s entró al juego" % d.n, Datos.BANDOS[d.b].nombre)
		_actualizar_lbl()
	o.nombre = d.n
	if d.s >= 0 and d.st != o.get("st", 0):
		burbuja(o.nodo, main.hud.FRASES[d.s])
	o.st = d.st
	o.etiqueta.text = "%s\n%s" % [d.n, Datos.rol_completo(d.b, d.c, d.g)]
	o.pos = d.pos
	o.rot = d.r
	if d.a != o.anim_nombre:
		o.anim_nombre = d.a
		if o.anim.has_animation(d.a):
			o.anim.play(d.a, 0.15)


func _crear_otro(d: Dictionary, aspecto: String) -> Dictionary:
	var nodo := Node3D.new()
	main.add_child(nodo)
	nodo.global_position = d.pos
	var cuerpo := Node3D.new()
	nodo.add_child(cuerpo)
	var look: Dictionary = Datos.aspecto(d.b, d.c, d.g, d.ap, d.w, d.ar) if d.k == "yo" else Datos.look(d.k)
	var ap: AnimationPlayer = main.poner_modelo(cuerpo, look)
	ap.play("Idle")
	var et := Tema.rotulo("", 40.0)
	et.position.y = 2.5
	et.modulate = Datos.BANDOS[d.b].color.lightened(0.35)
	et.no_depth_test = true
	nodo.add_child(et)
	return {"nodo": nodo, "cuerpo": cuerpo, "anim": ap, "etiqueta": et, "aspecto": aspecto,
		"pos": d.pos, "rot": d.r, "anim_nombre": "", "nombre": d.n}


func _mover_otros(dt: float) -> void:
	for id in otros:
		var o: Dictionary = otros[id]
		var n: Node3D = o.nodo
		if n.global_position.distance_to(o.pos) > 25.0:
			n.global_position = o.pos   # salto grande (por ejemplo, viajó a un farol)
		else:
			n.global_position = n.global_position.lerp(o.pos, minf(1.0, dt * 10.0))
		o.cuerpo.rotation.y = lerp_angle(o.cuerpo.rotation.y, o.rot, minf(1.0, dt * 12.0))


func _limpiar_otros() -> void:
	for id in otros:
		otros[id].nodo.queue_free()
	otros.clear()
	_actualizar_lbl()


func _actualizar_lbl() -> void:
	var sala := Partida.sala if Partida.sala != "" else "santiago"
	if conectado:
		_estado_lbl.text = "Sala «%s» · %d jugador%s" % [sala, otros.size() + 1, "" if otros.size() == 0 else "es"]


## Frase rápida (sin chat libre): se muestra sobre tu cabeza y la ven los demás.
func decir(i: int) -> void:
	_frase = i
	_frase_n += 1
	burbuja(main.jugador, main.hud.FRASES[i])
	_envio = 0.0


func burbuja(nodo: Node3D, texto: String) -> void:
	var vieja = nodo.get_node_or_null("Burbuja")
	if vieja:
		vieja.queue_free()
	var et := Label3D.new()
	et.name = "Burbuja"
	et.text = texto
	et.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	et.font_size = 44
	et.outline_size = 12
	et.pixel_size = 0.007
	et.position.y = 3.1
	et.no_depth_test = true
	et.modulate = Color(1, 0.95, 0.8)
	nodo.add_child(et)
	var t := et.create_tween()
	t.tween_interval(3.5)
	t.tween_property(et, "modulate:a", 0.0, 0.5)
	t.tween_callback(et.queue_free)
