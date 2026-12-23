extends Node
## La historia del juego, igual que en la versión web (talk, questTarget, foeDown y showTruth en e_game.js):
## misión principal por bando en 8 etapas, personajes que hablan y se unen al equipo, fichas de historia,
## misión secundaria, el campeón, el jefe de la Plaza y las pantallas de «Lo que pasó de verdad».
## Los textos vienen de datos/web.json, exportado de la web, para que las dos versiones digan lo mismo.

## Introducción de cada bando (STORY en web/parts/f_ui.js).
const INTRO := {
	"patriotas": "Estamos en [b]Santiago de Chile, en 1810[/b]. Chile todavía es una colonia del rey de España, pero el rey Fernando VII está preso de Napoleón y nadie sabe quién debe gobernar.\n\nEn las calles de tierra, los vecinos discuten: ¿y si los chilenos formamos nuestra propia [b]Junta de Gobierno[/b] mientras el rey no vuelva?\n\nTú eres [b]{n}[/b], y te unes a los [b][color=#f08a6a]patriotas[/color][/b]. Tu primera tarea: ayudar a reunir a los vecinos para el cabildo abierto del 18 de septiembre.",
	"realistas": "Estamos en [b]Santiago de Chile, en 1810[/b]. Chile es parte del reino de España, pero el rey Fernando VII está preso de Napoleón y en la ciudad hay rumores de cambios.\n\nAlgunos vecinos quieren formar una Junta de Gobierno propia. La [b]Real Audiencia[/b] cree que el reino debe seguir obedeciendo al rey.\n\nTú eres [b]{n}[/b], y te unes a los [b][color=#7aa8f0]realistas[/color][/b]. Tu primera tarea: ayudar a mantener el orden en la ciudad.",
	"mapuche": "Estamos en el [b]Wallmapu, al sur del río Biobío, en 1810[/b]. Esta es tierra mapuche. Desde hace más de 150 años el río es la frontera con el reino de España, y los lonkos y las autoridades españolas firman acuerdos en grandes reuniones llamadas [b]parlamentos[/b].\n\nUn werken, un mensajero, trae noticias de Santiago: los criollos formaron una [b]Junta de Gobierno[/b]. ¿Qué hará tu pueblo?\n\nTú eres [b]{n}[/b], del [b][color=#c8a0f0]pueblo mapuche[/color][/b]. Tu primera tarea: ayudar al lonko a reunir a la comunidad en un [b]trawün[/b].",
}

var main
var W: Dictionary          # todos los datos de la web
var F: Dictionary          # datos del bando (FAC)
var npcs := {}             # id -> {nodo, d, marca}
var fichas: Array = []     # [{i, nodo, x, z}]
var items: Array = []      # objetos de la misión secundaria [{i, nodo, x, z}]
var cajas: Array = []      # cajas de letras de la imprenta, en Valparaíso [{i, nodo, x, z}]
var rayo: MeshInstance3D   # rayo de luz dorada que marca la misión
var _jefe = null
var _jefe_hablo := false
var _t := 0.0
var _zona := ""

const IMPRENTA := "La imprenta llegó a Valparaíso en noviembre de 1811, en la fragata Galloway, desde Estados Unidos. Con ella vinieron tres tipógrafos, entre ellos Samuel Burr Johnston.\n\nEl 13 de febrero de 1812 salió en Santiago el primer número de la [b]Aurora de Chile[/b], el primer periódico del país. Lo escribía fray Camilo Henríquez.\n\nAntes, en Chile casi todo lo impreso llegaba de afuera. Con la imprenta, las ideas y las noticias empezaron a circular mucho más rápido."


func iniciar(m, nueva: bool) -> void:
	main = m
	W = Datos.web()
	F = W.FAC[Partida.bando]
	_crear_npcs()
	_crear_fichas()
	if Partida.lado == 1:
		_crear_items()
	crear_cajas()
	_crear_rayo()
	main.combate.rival_rendido.connect(_rendido)
	if Partida.etapa == 3:
		_rivales_mision()
	elif Partida.etapa == 6:
		_aparecer_jefe()
	main.parlamento.rivales()
	main.talca.rivales()
	refrescar()
	if nueva:
		_intro()


func _n(t: String) -> String:
	return t.replace("{n}", Partida.nombre)


# ---------------------------------------------------------------- personajes

func _crear_npcs() -> void:
	for d in W.NPCS:
		if d.has("only") and d.only != Partida.bando:
			continue
		if Partida.equipo.has(d.id):
			continue
		if d.has("pam") and not main.parlamento.toca(d):
			continue
		_poner_npc(d)


func _poner_npc(d: Dictionary) -> void:
	var nodo := Node3D.new()
	nodo.name = "npc_" + d.id
	main.add_child(nodo)
	var x := float(d.pos[0])
	var z := float(d.pos[1])
	nodo.global_position = Vector3(x, main.altura(x, z), z)
	nodo.set_meta("npc", d.id)
	nodo.set_meta("nombre", d.name)
	var cuerpo := Node3D.new()
	nodo.add_child(cuerpo)
	cuerpo.rotation.y = float(d.get("face", randf() * TAU))
	var ap: AnimationPlayer = main.poner_modelo(cuerpo, d.look)
	ap.play("Idle")
	ap.seek(randf() * 2.0)
	var alto := Persona.alto_de(d.look)
	var et := Tema.rotulo("%s\n%s" % [d.name, d.get("role", "")], 15.0)
	et.position.y = alto + 0.35
	nodo.add_child(et)
	var marca := Label3D.new()
	marca.text = "!"
	marca.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	marca.font_size = 150
	marca.pixel_size = 0.008
	marca.outline_size = 22
	marca.modulate = Color(1, 0.85, 0.25)
	marca.no_depth_test = true
	marca.position.y = alto + 1.5
	marca.visible = false
	nodo.add_child(marca)
	npcs[d.id] = {"nodo": nodo, "d": d, "marca": marca, "anim": ap, "cuerpo": cuerpo}
	main.npcs.append(nodo)


func _quitar_npc(id: String) -> void:
	if not npcs.has(id):
		return
	var nodo: Node3D = npcs[id].nodo
	main.npcs.erase(nodo)
	nodo.queue_free()
	npcs.erase(id)


func _npc_d(id: String) -> Dictionary:
	for d in W.NPCS:
		if d.id == id:
			return d
	return {}


func _dialogo(d: Dictionary, lineas: Array, luego := Callable()):
	main.ui.abrir_dialogo(d.name, lineas.map(func(l): return _n(str(l))), luego)


## Hablar con un personaje (talk en la web).
func hablar(id: String):
	var n: Dictionary = npcs.get(id, {})
	if n.is_empty():
		return
	var d: Dictionary = n.d
	var j = main.jugador
	n.cuerpo.rotation.y = atan2(j.global_position.x - n.nodo.global_position.x, j.global_position.z - n.nodo.global_position.z)
	n.anim.play("Interact")
	n.anim.queue("Idle")
	if main.parlamento.hablar(d):
		return
	var e := Partida.etapa
	if id == F.giver:
		match e:
			0:
				return _dialogo(d, F.lines["0"], func(): _etapa(1))
			1:
				return _dialogo(d, ["Todavía faltan entregas. Revisa tu misión, arriba a la izquierda."])
			2:
				return _dialogo(d, F.lines["2"], func():
					main.combate.agregar_miembro(F.ally)
					_quitar_npc(F.ally)
					_etapa(3)
					_rivales_mision())
			3:
				return _dialogo(d, ["¡Rápido, que nos están esperando!"])
			4:
				return _dialogo(d, F.lines["4"] + F.next, func():
					Partida.reales += 100
					main.combate.ganar_xp(150)
					_etapa(5)
					_verdad(false))
			5, 6:
				return _dialogo(d, [F.obj[str(e)] + ". ¡Ánimo!"])
			7:
				return _dialogo(d, F.lines["7"], func():
					_etapa(8)
					_verdad(true))
		return _dialogo(d, ["Gracias otra vez, {n}. Recorre " + ("el Wallmapu" if Partida.bando == "mapuche" else "la ciudad") + ": hay fichas de historia, cofres y faroles por encender."])
	if d.get("champ", 0):
		if e == 5:
			return _dialogo(d, [d.say], func():
				main.combate.agregar_miembro(id)
				_quitar_npc(id)
				_etapa(6)
				_aparecer_jefe())
		return _dialogo(d, [d.wait])
	if id in F.helpers and e == 1 and not Partida.entregas.has(id):
		return _dialogo(d, [d.say], func():
			Partida.entregas.append(id)
			main.ui.aviso("%s (%d/3)" % [F.token, Partida.entregas.size()], "")
			if d.get("join", 0):
				main.combate.agregar_miembro(id)
				_quitar_npc(id)
			if Partida.entregas.size() >= 3:
				Partida.etapa = 2
			refrescar()
			Partida.guardar())
	var sd: Dictionary = W.SIDE[Partida.bando]
	if id == sd.giver:
		if Partida.lado == 0:
			return _dialogo(d, sd.offer, func():
				Partida.lado = 1
				_crear_items()
				refrescar()
				Partida.guardar())
		if Partida.lado == 1 and Partida.recogidos.size() >= 5:
			return _dialogo(d, [sd.done], func():
				Partida.lado = 2
				Partida.reales += 50
				main.combate.ganar_xp(80)
				refrescar()
				Partida.guardar())
		if Partida.lado == 1:
			return _dialogo(d, [sd.wait + " (%d/5)" % Partida.recogidos.size()])
	if d.get("vimp", 0):
		if Partida.vp_imp == 0:
			return _dialogo(d, d.offer, func():
				Partida.vp_imp = 1
				crear_cajas()
				refrescar()
				Partida.guardar())
		if Partida.vp_imp == 1 and Partida.vp_cajas.size() >= 5:
			return _dialogo(d, d.done, func():
				Partida.vp_imp = 2
				Partida.reales += 80
				main.combate.ganar_xp(120)
				refrescar()
				Partida.guardar()
				main.ui.mostrar_historia("Lo que pasó de verdad", IMPRENTA, Callable(), "La primera imprenta de Chile"))
		if Partida.vp_imp == 1:
			return _dialogo(d, [d.wait + " (%d/5)" % Partida.vp_cajas.size()])
		return _dialogo(d, [d.after])
	if d.get("tal", 0):
		return main.talca.hablar(d)
	if d.get("travel", "") == "talca" and e < 5:
		return _dialogo(d, [d.cerrado])
	if d.has("travel"):
		return _dialogo(d, [d.say], func(): main.viajar(d.travel))
	if d.get("shop", 0):
		return _dialogo(d, [d.say], func(): main.extras.abrir_tienda(d))
	if d.get("board", 0):
		return _dialogo(d, [d.say], func(): main.extras.abrir_encargos())
	if d.get("train", 0):
		return _dialogo(d, [d.say], func(): main.arbol.abrir_maestro(d))
	if d.get("heal", 0):
		return _dialogo(d, [d.say], func(): main.combate.curar_equipo())
	_dialogo(d, [d.get("say", "Buenos días.")])


func _etapa(e: int) -> void:
	Partida.etapa = e
	refrescar()
	Partida.guardar()


# ---------------------------------------------------------------- rivales y jefe

func _rivales_mision() -> void:
	var i := 0
	for s in F.spawn:
		var tipo: String = "Hondero" if i == 1 else F.foe
		main.combate.aparecer(float(s[0]), float(s[1]), 3, tipo, {"mision": true, "cabecilla": s.size() > 2})
		i += 1


func _aparecer_jefe() -> void:
	var b: Dictionary = F.boss
	var x := float(b.pos[0])
	var z := float(b.pos[1])
	_jefe = main.combate.aparecer(x, z, 7, F.foe, {"mision": true, "jefe": true, "nombre": b.name,
		"look": W.LOOK["boss_" + Partida.bando]})
	for a in [-1, 1]:
		main.combate.aparecer(x + a * 5, z + 2, 5, F.get("bossFoe", F.foe), {"mision": true})
	_jefe_hablo = false


func _rendido(r) -> void:
	if r.has_meta("grupo"):
		{"pa": main.parlamento, "talca": main.talca}[r.get_meta("grupo")].cayo()
		return
	if r.jefe and Partida.etapa == 6:
		get_tree().create_timer(1.8).timeout.connect(func():
			Partida.reales += 150
			main.combate.ganar_xp(300)
			_etapa(7)
			main.ui.aviso("¡Victoria!", "%s se rindió. Vuelve con %s." % [r.nombre, F.giverName]))
		return
	if r.mision and Partida.etapa == 3:
		var quedan: bool = main.combate.rivales.any(func(o): return is_instance_valid(o) and o.mision and o.estado != "down")
		if not quedan:
			get_tree().create_timer(1.5).timeout.connect(func():
				_etapa(4)
				main.ui.aviso("¡Se rindieron todos!", "Vuelve a hablar con %s." % F.giverName))


# ---------------------------------------------------------------- fichas y objetos

func _brillo(color: Color, tam: float) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var sm := SphereMesh.new()   # con 4 lados y 2 anillos queda como un octaedro
	sm.radius = tam
	sm.height = tam * 2.0
	sm.radial_segments = 4
	sm.rings = 2
	mi.mesh = sm
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color.darkened(0.2)
	mat.emission_enabled = true
	mat.emission = color
	mat.emission_energy_multiplier = 0.7
	mi.material_override = mat
	main.add_child(mi)
	return mi


func _crear_fichas() -> void:
	for i in W.FICHAS.size():
		var f: Dictionary = W.FICHAS[i]
		var x := float(f.pos[0])
		var z := float(f.pos[1])
		if Partida.fichas.has(i):
			continue
		var mi := _brillo(Color(0.35, 0.78, 1.0), 0.42)
		mi.global_position = Vector3(x, main.altura(x, z) + 1.4, z)
		fichas.append({"i": i, "nodo": mi, "x": x, "z": z})


## Cajas con letras de imprenta (misión de Samuel, el tipógrafo).
func crear_cajas() -> void:
	for c in cajas:
		c.nodo.queue_free()
	cajas.clear()
	if Partida.vp_imp != 1:
		return
	for i in Lugares.CAJAS.size():
		if Partida.vp_cajas.has(i):
			continue
		var x := float(Lugares.CAJAS[i][0])
		var z := float(Lugares.CAJAS[i][1])
		var mi := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = Vector3(0.8, 0.6, 0.6)
		mi.mesh = bm
		var mt := StandardMaterial3D.new()
		mt.albedo_color = Color("#c8964a")
		mt.emission_enabled = true
		mt.emission = Color("#6ac8ff")
		mt.emission_energy_multiplier = 0.6
		mi.material_override = mt
		main.add_child(mi)
		mi.global_position = Vector3(x, main.altura(x, z) + 0.9, z)
		cajas.append({"i": i, "nodo": mi, "x": x, "z": z})


func _crear_items() -> void:
	var sd: Dictionary = W.SIDE[Partida.bando]
	for i in sd.pos.size():
		if Partida.recogidos.has(i):
			continue
		var x := float(sd.pos[i][0])
		var z := float(sd.pos[i][1])
		var mi := _brillo(Color(0.35, 0.78, 1.0), 0.3)
		mi.global_position = Vector3(x, main.altura(x, z) + 1.0, z)
		items.append({"i": i, "nodo": mi, "x": x, "z": z})


func _crear_rayo() -> void:
	rayo = MeshInstance3D.new()
	var c := CylinderMesh.new()
	c.top_radius = 0.5
	c.bottom_radius = 0.9
	c.height = 70.0
	c.radial_segments = 12
	rayo.mesh = c
	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.albedo_color = Color(1.0, 0.85, 0.35, 0.28)
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	rayo.material_override = mat
	rayo.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	main.add_child(rayo)


## Dónde está el objetivo de la misión (questTarget en la web).
func objetivo():
	for m in [main.talca, main.parlamento]:
		var q = m.meta()
		if q != null:
			return q
	var g := _npc_d(F.giver)
	var e := Partida.etapa
	if e in [0, 2, 4, 7]:
		return Vector2(g.pos[0], g.pos[1])
	if e == 1:
		var mejor = null
		var md := INF
		var p: Vector3 = main.jugador.global_position
		for id in F.helpers:
			if Partida.entregas.has(id):
				continue
			var n := _npc_d(id)
			var d := Vector2(n.pos[0] - p.x, n.pos[1] - p.z).length()
			if d < md:
				md = d
				mejor = Vector2(n.pos[0], n.pos[1])
		return mejor
	if e == 3:
		return Vector2(F.fight[0], F.fight[1])
	if e == 5:
		var c := _npc_d(F.champ)
		return Vector2(c.pos[0], c.pos[1])
	if e == 6:
		return Vector2(F.boss.pos[0], F.boss.pos[1])
	return null


## Actualiza la misión en pantalla y las marcas «!» (refreshQuest en la web).
func refrescar() -> void:
	var e := Partida.etapa
	var o: String = F.obj.get(str(e), "¡Misión cumplida! Sigue explorando Santiago.")
	if e == 1:
		o += " (%d/3)" % Partida.entregas.size()
	var sd: Dictionary = W.SIDE[Partida.bando]
	var extra := ""
	if Partida.lado == 1:
		extra = "%s: %d/5 %s" % [sd.title, Partida.recogidos.size(), sd.item]
	if Partida.vp_imp == 1:
		extra += ("\n" if extra != "" else "") + "La imprenta del Galloway: %d/5 cajas" % Partida.vp_cajas.size()
	var titulo: String = F.quest
	if main.talca.objetivo() != "":
		titulo = "La señal del Maule"
		o = main.talca.objetivo()
	elif main.parlamento.activa():
		titulo = "El parlamento de Arauco"
		o = main.parlamento.objetivo()
	main.ui.mostrar_mision(titulo, o, extra)
	main.ui.mostrar_fichas(Partida.fichas.size(), W.FICHAS.size())
	for id in npcs:
		var d: Dictionary = npcs[id].d
		var mk := ""
		var celeste := false
		if main.parlamento.marca(id):
			mk = "!"
		elif d.get("tal", 0) and main.talca.marca(id):
			mk = "!"
			celeste = true
		elif id == F.giver and e in [0, 2, 4, 7]:
			mk = "!"
		elif d.get("champ", 0) and e == 5:
			mk = "!"
		elif id in F.helpers and e == 1 and not Partida.entregas.has(id):
			mk = "!"
		elif id == sd.giver and (Partida.lado == 0 or (Partida.lado == 1 and Partida.recogidos.size() >= 5)):
			mk = "!"
			celeste = true
		elif d.get("vimp", 0) and (Partida.vp_imp == 0 or (Partida.vp_imp == 1 and Partida.vp_cajas.size() >= 5)):
			mk = "!"
			celeste = true
		var marca: Label3D = npcs[id].marca
		marca.visible = mk != ""
		marca.modulate = Color(0.55, 0.85, 1.0) if celeste else Color(1, 0.85, 0.25)


func _process(dt: float) -> void:
	if main == null or main.jugador == null:
		return
	_t += dt
	var p: Vector3 = main.jugador.global_position
	if main.mundo.zona != _zona:   # en Talca se muestra la misión de allá
		_zona = main.mundo.zona
		refrescar()
	var obj = objetivo()
	rayo.visible = obj != null
	if obj != null:
		rayo.global_position = Vector3(obj.x, main.altura(obj.x, obj.y) + 35.0, obj.y)
	for f in fichas.duplicate():
		var n: MeshInstance3D = f.nodo
		n.rotation.y += dt * 1.5
		n.position.y = main.altura(f.x, f.z) + 1.4 + sin(_t * 2.0 + f.i) * 0.18
		if Vector2(f.x - p.x, f.z - p.z).length() < 1.8 and absf(p.y + 1.0 - n.position.y) < 2.5:
			_recoger_ficha(f)
	for it in items.duplicate():
		var n: MeshInstance3D = it.nodo
		n.rotation.y += dt * 2.0
		if Vector2(it.x - p.x, it.z - p.z).length() < 1.6:
			items.erase(it)
			n.queue_free()
			Partida.recogidos.append(it.i)
			main.ui.aviso("%s: %d/5" % [W.SIDE[Partida.bando].item, Partida.recogidos.size()], "")
			refrescar()
			Partida.guardar()
	for c in cajas.duplicate():
		var n: MeshInstance3D = c.nodo
		n.rotation.y += dt * 1.5
		n.position.y = main.altura(c.x, c.z) + 0.9 + sin(_t * 2.5 + c.i) * 0.15
		if Vector2(c.x - p.x, c.z - p.z).length() < 1.8:
			cajas.erase(c)
			n.queue_free()
			Partida.vp_cajas.append(c.i)
			main.sonido.efecto("ficha")
			main.ui.aviso("Cajas de letras de imprenta: %d/5" % Partida.vp_cajas.size(), "")
			refrescar()
			Partida.guardar()
	for id in npcs:
		var m: Label3D = npcs[id].marca
		if m.visible:
			m.position.y = Persona.alto_de(npcs[id].d.look) + 1.5 + sin(_t * 3.0) * 0.12
	# el jefe habla cuando te acercas
	if is_instance_valid(_jefe) and not _jefe_hablo and _jefe.global_position.distance_to(p) < 16.0:
		_jefe_hablo = true
		main.ui.abrir_dialogo(F.boss.name, F.boss.intro)


func _recoger_ficha(f: Dictionary) -> void:
	fichas.erase(f)
	f.nodo.queue_free()
	Partida.fichas.append(f.i)
	main.sonido.efecto("ficha")
	main.combate.ganar_xp(30)
	refrescar()
	Partida.guardar()
	var d: Dictionary = W.FICHAS[f.i]
	var texto: String = d.d
	if d.has("q"):
		texto += "\n\nLee con atención: ahora viene una pregunta. Si aciertas, ganas 20 reales."
	main.ui.mostrar_historia(d.t, texto, func(): main.trivia.preguntar(d), "Ficha de historia %d de %d" % [Partida.fichas.size(), W.FICHAS.size()])


# ---------------------------------------------------------------- pantallas

func _verdad(dos: bool) -> void:
	var textos: Array = F.truth2 if dos else F.truth
	var cuerpo := "\n\n".join(textos) + "\n\n[color=#c8d0e0]Sigue explorando: quedan fichas de historia, faroles y rivales por las afueras.[/color]"
	var sub: String = ("El motín de Figueroa, 1811" if dos else F.quest) + " · " + F.name
	main.ui.mostrar_historia("Lo que pasó de verdad", cuerpo, Callable(), sub)


func ayuda() -> String:
	var tactil: bool = main.ui.es_tactil()
	var ayuda: String = ("[b]Moverse:[/b] joystick a la izquierda. [b]Cámara:[/b] arrastra el dedo por la pantalla.\n\n[b]Atacar[/b], [b]habilidad[/b] y [b]especial[/b] (se carga golpeando) con los botones de la derecha. Mantén [b]Bloquear[/b] para protegerte. Toca un retrato para cambiar de personaje. [b]Hablar[/b] aparece cuando tienes a alguien cerca." if tactil else
		"[b]WASD[/b] moverse · [b]Mouse[/b] cámara (arrastra) · [b]Shift[/b] correr · [b]Espacio[/b] saltar\n\n[b]J[/b] o clic atacar · [b]Q[/b] habilidad · [b]R[/b] especial (se carga golpeando) · [b]K[/b] o clic derecho bloquear · [b]T[/b] árbol de habilidades · [b]1 2 3 4[/b] cambiar de personaje · [b]E[/b] hablar · [b]M[/b] mapa · [b]Esc[/b] menú")
	ayuda += "\n\nBusca el [b][color=#f6d98a]![/color][/b] amarillo y sigue el rayo de luz dorada: te lleva a tu misión. Las fichas celestes cuentan la historia de cada lugar. Los faroles guardan tu partida y, desde el [b]mapa[/b], te llevan rápido de uno a otro. En el [b]Menú[/b] están el álbum, la dificultad y la calidad de imagen."
	return ayuda


func _intro() -> void:
	main.ui.mostrar_historia(F.introTitle, _n(INTRO[Partida.bando]), func():
		main.ui.mostrar_historia("Cómo se juega", ayuda(), Callable(), "", "¡A jugar!"), F.name)
