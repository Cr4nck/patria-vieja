extends Node
## Combate sin sangre y equipo de 3 (como la versión web).
## - Ataque según el alcance del personaje: cuerpo a cuerpo (combo de 3), disparo de hierbas o virote.
## - Habilidad (Q) con enfriamiento y Especial (R) que se carga al golpear.
## - Equipo de 3 que se cambia en plena pelea (1, 2, 3 o tocando su retrato).
## - Los rivales se rinden; si todo tu equipo queda fuera de combate, descansa junto al último farol.

const RivalScript := preload("res://scripts/rival.gd")

var main
var miembros: Array = []     # [{id, kit, vida, max, energia, cd}]
var activo := 0
var rivales: Array = []
var proyectiles: Array = []  # [{nodo, dir, objetivo, t, mult, rapido}]
var campos: Array = []       # [{nodo, pos, t, tick}]
var campamentos: Array = []  # [{pos, rivales:[], espera}]
var combo := 0
var combo_t := 0.0
var escudo := 0.0
var animo := 0.0             # +25% de ataque

var capa: CanvasLayer
var dibujo: Control
var _numeros: Array = []     # números de daño flotantes [{pos, texto, color, t}]
var _retratos: Array = []
var _caja_retratos: VBoxContainer
var _btn_hab: Button
var _btn_esp: Button
var _barra_esp: ProgressBar
# bloqueo y aliento (BLOCKS en la web)
var bloqueando := false
var aliento := 100.0
var contra := 0.0             # después de bloquear, el siguiente golpe hace el doble
var _bloq_t := 0.0
var _burbuja: MeshInstance3D
var _btn_bloq: Button
var _btn_atacar: Button
var _barra_aliento: ProgressBar
var _regen_t := 0.0
# mitos: jefes de mundo y sus poderes
var piedras: Array = []       # piedras que lanzan los jefes [{nodo, v, t, dano, desde}]
var _mito_espera := {}        # id -> ms en que vuelve a aparecer
var mito_cd := {}             # poder -> segundos de recarga
var _btn_mito: Array = []
# árbol de habilidades: efectos sumados de lo aprendido
var _ts := {}
var _ts_clave := ""


signal rival_rendido(r)


func iniciar(m) -> void:
	main = m
	if not InputMap.has_action("bloquear"):
		InputMap.add_action("bloquear")
		var k := InputEventKey.new()
		k.physical_keycode = KEY_K
		InputMap.action_add_event("bloquear", k)
	for par in [["mito1", KEY_Z], ["mito2", KEY_X]]:
		if not InputMap.has_action(par[0]):
			InputMap.add_action(par[0])
			var km := InputEventKey.new()
			km.physical_keycode = par[1]
			InputMap.action_add_event(par[0], km)
	# empiezas solo; los compañeros se unen durante la historia (como en la web)
	for id in ["yo"] + Partida.equipo:
		_nuevo_miembro(id)
	_crear_hud()
	cambiar(0, true)
	# campamentos de rivales en las afueras de Santiago y en el Wallmapu (CAMPS en la web)
	var foe: String = Datos.web().FAC[Partida.bando].foe
	for c in Datos.web().CAMPS:
		campamentos.append({"pos": Vector3(c.x, 0, c.z), "rivales": [], "espera": 0.0, "nivel": int(c.lvl), "n": int(c.n), "tipo": c.get("kind", foe)})
		_poblar(campamentos[-1])
	aparecer_encargos()
	aparecer_mitos()


## Bandidos de los encargos «Se busca» que faltan (spawnBounties en la web).
func aparecer_encargos() -> void:
	for b in Datos.ENCARGOS:
		if Partida.encargos.has(b.id) or rivales.any(func(r): return is_instance_valid(r) and r.encargo == b.id):
			continue
		aparecer(float(b.pos[0]), float(b.pos[1]), int(b.nivel), b.tipo, {"encargo": b})


## Jefes de mundo: los mitos de Chile (spawnWorldBosses en la web). Vuelven 3 minutos después de rendirse.
func aparecer_mitos() -> void:
	if main == null:
		return
	for w in Datos.MITOS:
		if rivales.any(func(r): return is_instance_valid(r) and r.estado != "down" and r.mito.get("id", "") == w.id):
			continue
		if _mito_espera.get(w.id, 0) > Time.get_ticks_msec():
			continue
		aparecer(float(w.pos[0]), float(w.pos[1]), int(w.nivel), w.tipo, {"mito": w})


func encargo_d(id: String) -> Dictionary:
	for b in Datos.ENCARGOS:
		if b.id == id:
			return b
	return {}


## Vuelve a armar al héroe con el arma y la armadura nuevas.
func refrescar_heroe() -> void:
	for i in miembros.size():
		if miembros[i].id == "yo":
			var kit: Dictionary = Datos.kit("yo", Partida.bando, Partida.clase, Partida.genero)
			miembros[i].kit.look = kit.look
			if i == activo:
				cambiar(i, true)


func _nuevo_miembro(id: String) -> void:
	var kit: Dictionary = Datos.kit(id, Partida.bando, Partida.clase, Partida.genero)
	if id == "yo":
		kit.nombre = Partida.nombre
	# los que se unen llegan al nivel del más alto del equipo (addMember en la web)
	var lv := 2
	for m in miembros:
		lv = maxi(lv, m.lvl)
	var xp := 0
	if Partida.niveles.has(id):
		lv = int(Partida.niveles[id][0])
		xp = int(Partida.niveles[id][1])
	var m := {"id": id, "kit": kit, "lvl": lv, "xp": xp, "energia": 0.0, "cd": 0.0}
	m.max = _vida_max(m)
	m.vida = m.max
	miembros.append(m)
	Partida.niveles[id] = [lv, xp]


func _vida_max(m: Dictionary) -> float:
	return roundf(float(m.kit.vida + m.lvl * 22) * (1.0 + (ts("hp") if m.id == "yo" else 0.0)))


## Efecto sumado de las habilidades aprendidas del árbol (TS en la web).
func ts(k: String) -> float:
	var clave := str(Partida.arbol) + Partida.clase
	if clave != _ts_clave:
		_ts_clave = clave
		_ts = {}
		for br in Datos.ARBOL.get(Partida.clase, []):
			for n in br.nodos:
				if Partida.arbol.has(n.id):
					for s in n.fx:
						_ts[s] = _ts.get(s, 0.0) + float(n.fx[s])
	var v: float = _ts.get(k, 0.0)
	if k == "crit" and _ts.has("ira") and not miembros.is_empty():
		var h := m_activo()
		if h.id == "yo" and h.vida < h.max * 0.4:
			v += _ts.ira
	return v


## Puntos libres del árbol: uno por nivel del héroe (treePts en la web).
func puntos_arbol() -> int:
	for m in miembros:
		if m.id == "yo":
			return m.lvl - 1 + Partida.puntos_extra - Partida.arbol.size()
	return 0


## Vuelve a calcular la vida máxima (al aprender «Aguante», por ejemplo).
func refrescar_vida() -> void:
	for m in miembros:
		var antes: float = m.max
		m.max = _vida_max(m)
		m.vida = minf(m.max, m.vida + maxf(0.0, m.max - antes))
	_refrescar_hud()


func nivel_equipo() -> int:
	var l := 1
	for m in miembros:
		l = maxi(l, m.lvl)
	return l


## Todo el equipo gana experiencia (gainXP en la web).
func ganar_xp(n: int) -> void:
	for m in miembros:
		m.xp += n
		while m.xp >= Datos.xp_nivel(m.lvl):
			m.xp -= Datos.xp_nivel(m.lvl)
			m.lvl += 1
			m.max = _vida_max(m)
			m.vida = m.max
			main.ui.aviso("%s sube a nivel %d" % [m.kit.nombre, m.lvl], "Más vida y más fuerza." + (" Tienes un punto nuevo para el árbol de habilidades (Menú o tecla T)." if m.id == "yo" else ""))
			if m == m_activo():
				anillo(main.jugador.global_position, Color(1, 0.88, 0.45), 2.8, 0.7)
				main.sonido.efecto("nivel")
		Partida.niveles[m.id] = [m.lvl, m.xp]
	_refrescar_hud()


func tiene(id: String) -> bool:
	return miembros.any(func(m): return m.id == id)


## Un personaje de la historia se une al equipo (addMember en la web).
func agregar_miembro(id: String) -> void:
	if tiene(id) or miembros.size() >= 4:
		return
	_nuevo_miembro(id)
	if not Partida.equipo.has(id):
		Partida.equipo.append(id)
	for c in _retratos:
		c.queue_free()
	_retratos.clear()
	if dibujo.draw.is_connected(_dibujar):
		dibujo.draw.disconnect(_dibujar)
	capa.queue_free()
	_btn_hab = null
	_btn_esp = null
	_btn_atacar = null
	_btn_mito.clear()
	_crear_hud()
	_refrescar_hud()
	anillo(main.jugador.global_position, Color(1, 0.88, 0.5), 2.6, 0.6)
	var n := miembros.size()
	main.ui.aviso("%s se une a tu equipo" % miembros[-1].kit.nombre, ("Cámbialo con la tecla %d o tocando su retrato." % n) if not main.ui.es_tactil() else "Cámbialo tocando su retrato.")


## Todo el equipo recupera su vida (aguatero, fraile).
func curar_equipo() -> void:
	for m in miembros:
		m.vida = m.max
	anillo(main.jugador.global_position, Color(0.55, 0.95, 0.55), 2.4, 0.6)
	_refrescar_hud()


## Hace aparecer un rival de la historia en (x, z). opciones: mision, jefe, vida, escala, nombre.
func aparecer(x: float, z: float, nivel: int, tipo: String, opciones := {}):
	var r = RivalScript.new()
	main.add_child(r)
	var cab: bool = opciones.get("cabecilla", false)
	var look: Dictionary = opciones.get("look", Datos.look("jefe" if cab else tipo))
	r.preparar(self, opciones.get("nombre", ("Jefe " + tipo) if cab else tipo), nivel + (1 if cab else 0), look, main.anim_lib)
	if cab:
		r.vida_max = roundf(r.vida_max * 1.6)
		r.vida = r.vida_max
	r.mision = opciones.get("mision", false)
	if opciones.has("mito"):
		var w: Dictionary = opciones.mito
		r.mito = w
		r.nombre = "Mito: " + w.n
		var base := nivel
		r.nivel = maxi(base, nivel_equipo() + 2)
		r.vida_max = roundf((45.0 + base * 26.0) * Datos.dif().vida * 3.4 * 3.2 * Datos.dif().jefe_vida * (1.0 + 0.1 * (r.nivel - base)))
		r.vida = r.vida_max
		r.mult_dano = 1.25 * Datos.dif().jefe_dano
		r.cuerpo.scale *= float(w.escala)
		# color del mito y un brillo
		var capa_color := StandardMaterial3D.new()
		capa_color.albedo_color = Color(w.tinte, 0.62)
		capa_color.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		capa_color.emission_enabled = true
		capa_color.emission = w.brillo
		capa_color.emission_energy_multiplier = 0.25
		for mi in r.cuerpo.find_children("*", "MeshInstance3D", true, false):
			mi.material_overlay = capa_color
		var aro := MeshInstance3D.new()
		var tm := TorusMesh.new()
		tm.inner_radius = 2.4
		tm.outer_radius = 2.9
		aro.mesh = tm
		var ma := StandardMaterial3D.new()
		ma.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		ma.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		ma.albedo_color = Color(w.brillo, 0.45)
		aro.material_override = ma
		aro.scale = Vector3(1, 0.05, 1)
		aro.position.y = 0.12
		r.add_child(aro)
	if opciones.has("encargo"):
		# bandido de un encargo «Se busca»: más grande, con mucha más vida (elite en la web)
		var b: Dictionary = opciones.encargo
		r.encargo = b.id
		r.nombre = "Se busca: " + b.n
		r.vida_max = roundf(r.vida_max * 3.4)
		r.vida = r.vida_max
		r.mult_dano = 1.25
		r.cuerpo.scale *= 1.3
	r.jefe = opciones.get("jefe", false)
	if r.jefe:
		# el jefe sube con el equipo (bossScale en la web)
		var base := nivel
		r.nivel = maxi(base, nivel_equipo() + 2)
		r.vida_max = roundf(950.0 * Datos.dif().vida * Datos.dif().jefe_vida * (1.0 + 0.1 * (r.nivel - base)))
		r.vida = r.vida_max
		r.mult_dano = Datos.dif().jefe_dano * 1.3
	var p := Vector3(x, 0, z)
	p.y = main.altura(x, z)
	r.global_position = p
	r.casa = p
	rivales.append(r)
	return r


func m_activo() -> Dictionary:
	return miembros[activo]


func activo_vivo() -> bool:
	return m_activo().vida > 0


func dificultad_vel() -> float:
	return 1.0


# ---------------------------------------------------------------- equipo

func cambiar(i: int, forzar := false) -> void:
	if i < 0 or i >= miembros.size() or (i == activo and not forzar):
		return
	if miembros[i].vida <= 0:
		main.ui.aviso(miembros[i].kit.nombre + " está fuera de combate", "Descansa junto a un farol para recuperarte.")
		return
	activo = i
	var k: Dictionary = miembros[i].kit
	var j = main.jugador
	var mira: float = j.mirada()
	j.poner_cuerpo(k.look)
	j.modelo.rotation.y = mira
	if not forzar:
		anillo(j.global_position, Color(1, 0.9, 0.5), 2.0, 0.4)
	_refrescar_hud()


func _unhandled_input(e: InputEvent) -> void:
	if main == null or main.jugador == null or main.ui.dialogo_abierto():
		return
	if e.is_action_pressed("atacar"):
		atacar()
	elif e.is_action_pressed("habilidad"):
		habilidad()
	elif e.is_action_pressed("especial"):
		especial()
	elif e.is_action_pressed("mito1"):
		usar_mito(0)
	elif e.is_action_pressed("mito2"):
		usar_mito(1)
	for n in 4:
		if e.is_action_pressed("miembro%d" % (n + 1)):
			cambiar(n)


# ---------------------------------------------------------------- ataques

func rival_cercano(radio: float):
	var j = main.jugador
	var mejor = null
	var md := radio
	for r in rivales:
		if not is_instance_valid(r) or r.estado == "down":
			continue
		var d: float = r.global_position.distance_to(j.global_position)
		if d < md:
			md = d
			mejor = r
	return mejor


func _encarar(radio: float):
	var r = rival_cercano(radio)
	if r:
		main.jugador.mirar_a(r.global_position)
	return r


func _ataque_de(m: Dictionary) -> float:
	var base: float = m.kit.ataque + m.lvl * 3 + (Datos.arma().atk if m.id == "yo" else 0)
	if m.id == "yo":
		base *= 1.0 + ts("atk")
	return base * (1.25 if animo > 0 else 1.0)


## Probabilidad de aturdir del arma (solo el héroe la usa).
func _aturde_arma(m: Dictionary) -> float:
	return 1.2 if m.id == "yo" and randf() < float(Datos.arma().get("aturde", 0.0)) else 0.0


func atacar() -> void:
	var j = main.jugador
	var m := m_activo()
	if m.vida <= 0 or j.bloqueo > 0.12 or j.carga > 0 or not j.is_on_floor():
		return
	if combo_t <= 0:
		combo = 0
	var ci := combo % 3
	combo += 1
	combo_t = 1.1
	var alcance: String = m.kit.alcance
	main.sonido.efecto("tajo")
	# el arma cambia la velocidad, el alcance y si aturde (WEAPONS en la web)
	var w := Datos.arma() if m.id == "yo" else {}
	var vel: float = w.get("vel", 1.0)
	var aturde := _aturde_arma(m)
	if alcance == "ranged":
		var r = _encarar(18.0)
		j.tocar_una_vez("Spellcast_Shoot", 1.6 * vel, 0.35 / vel)
		await get_tree().create_timer(0.2 / vel).timeout
		_disparar(r, false, [0.9, 1.0, 1.3][ci], aturde)
	elif alcance == "bolt":
		var r = _encarar(22.0)
		j.tocar_una_vez("Throw" if m.id == "yo" and w.vis == "" else "1H_Melee_Attack_Stab", 2.0 * vel, 0.3 / vel)
		await get_tree().create_timer(0.13 / vel).timeout
		_disparar(r, true, [1.0, 1.1, 1.4][ci], aturde)
	else:
		var radio: float = w.get("alcance", 2.7)
		_encarar(radio + 3.0)
		j.tocar_una_vez(["1H_Melee_Attack_Slice_Diagonal", "1H_Melee_Attack_Chop", "1H_Melee_Attack_Slice_Horizontal"][ci], 1.5 * vel, 0.42 / vel)
		await get_tree().create_timer(0.2 / vel).timeout
		_golpe_cono(radio, 1.15, [1.0, 1.15, 1.5][ci], aturde)


func _golpe_cono(radio: float, cono: float, mult: float, aturde := 0.0) -> void:
	var j = main.jugador
	var cara: float = j.mirada()
	for r in rivales.duplicate():
		if not is_instance_valid(r) or r.estado == "down":
			continue
		var d: Vector3 = r.global_position - j.global_position
		var dist := Vector2(d.x, d.z).length()
		if dist > radio:
			continue
		var a := wrapf(atan2(d.x, d.z) - cara, -PI, PI)
		if absf(a) > cono and dist > 1.2:
			continue
		danar(r, mult, aturde)


func golpe_area(centro: Vector3, radio: float, mult: float, aturde := 0.0) -> int:
	var n := 0
	for r in rivales.duplicate():
		if not is_instance_valid(r) or r.estado == "down":
			continue
		if Vector2(r.global_position.x - centro.x, r.global_position.z - centro.z).length() <= radio:
			danar(r, mult, aturde)
			n += 1
	return n


func danar(r, mult: float, aturde := 0.0, extra := false) -> void:
	var m := m_activo()
	var yo: bool = m.id == "yo"
	var critico := randf() < 0.15 + (ts("crit") if yo else 0.0)
	var luna := yo and randf() < ts("luna")
	if contra > 0 and not extra:
		mult *= 2.0
		contra = 0.0
	var d := roundf(_ataque_de(m) * mult * randf_range(0.9, 1.1) * (1.8 if critico else 1.0) * (1.7 if luna else 1.0))
	var arriba: Vector3 = r.global_position + Vector3(0, 2.1, 0)
	if not extra:
		main.sonido.efecto("golpe")
	numero(arriba, str(int(d)), Color(1, 0.85, 0.3) if critico or luna else Color.WHITE)
	if luna:
		numero(arriba + Vector3(0, 0.5, 0), "¡Luna!", Color(0.75, 0.8, 1.0))
	m.energia = minf(100.0, m.energia + (7.0 if m.kit.alcance != "melee" else 6.0) * (1.0 + (ts("energy") if yo else 0.0)))
	if yo and randf() < ts("sol"):
		var cura := roundf(d * 0.5)
		m.vida = minf(m.max, m.vida + cura)
		numero(main.jugador.global_position + Vector3(0, 2.2, 0), "+%d" % int(cura), Color(0.55, 0.95, 0.55))
	if r.recibir(d, main.jugador.global_position, aturde):
		_rendido(r)
	elif yo and not extra and randf() < ts("astra"):
		numero(arriba + Vector3(0, 0.5, 0), "¡Astra!", Color(1, 0.9, 0.5))
		danar(r, mult, 0.0, true)
	_refrescar_hud()


func _rendido(r) -> void:
	ganar_xp(r.nivel * 16)
	Partida.reales += 3 + r.nivel * 2
	rival_rendido.emit(r)
	if r.practica:
		ganar_xp(r.nivel * 30)
		main.ui.aviso("¡Buen entrenamiento!", "Ganaste experiencia extra.")
	if not r.mito.is_empty():
		_mito_vencido(r.mito)
	if r.encargo != "" and not Partida.encargos.has(r.encargo):
		var b := encargo_d(r.encargo)
		Partida.encargos.append(b.id)
		Partida.reales += int(b.r)
		ganar_xp(int(b.nivel) * 40)
		main.ui.aviso("¡Encargo cumplido!", "%s se rindió · +%d reales" % [b.n, b.r])
		Partida.guardar()
	numero(r.global_position + Vector3(0, 2.6, 0), Datos.FRASES_RENDICION[randi() % Datos.FRASES_RENDICION.size()], Color(0.9, 0.95, 1.0), 2.4)


func _disparar(objetivo, rapido: bool, mult: float, aturde := 0.0) -> void:
	var j = main.jugador
	var mi := MeshInstance3D.new()
	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	if rapido:
		var cm := CylinderMesh.new()
		cm.top_radius = 0.04
		cm.bottom_radius = 0.04
		cm.height = 0.9
		mi.mesh = cm
		mat.albedo_color = Color(0.55, 0.4, 0.25)
	else:
		var sm := SphereMesh.new()
		sm.radius = 0.22
		sm.height = 0.44
		mi.mesh = sm
		mat.albedo_color = Color(1.0, 0.85, 0.4)
	mi.material_override = mat
	main.add_child(mi)
	var cara: float = j.mirada()
	mi.global_position = j.global_position + Vector3(sin(cara) * 0.6, 1.3, cos(cara) * 0.6)
	proyectiles.append({"nodo": mi, "dir": Vector3(sin(cara), 0, cos(cara)), "objetivo": objetivo, "t": 0.0, "mult": mult, "rapido": rapido, "aturde": aturde})


func habilidad() -> void:
	var j = main.jugador
	var m := m_activo()
	if m.vida <= 0 or m.cd > 0 or j.bloqueo > 0.15 or not j.is_on_floor():
		return
	var h: Dictionary = m.kit.habilidad
	main.sonido.efecto("curar" if h.fn == "curar" else "habilidad")
	m.cd = h.cd * (1.0 - (ts("cd") if m.id == "yo" else 0.0))
	var r = _encarar(9.0)
	var p: Vector3 = j.global_position
	match h.fn:
		"carga":
			j.tocar_una_vez("1H_Melee_Attack_Stab", 1.3, 0.4)
			j.carga = 0.4
			j.invulnerable = 0.45
			j.dir_carga = Vector3(sin(j.mirada()), 0, cos(j.mirada()))
			anillo(p, Color(0.55, 0.72, 1.0), 3.0, 0.4)
			var tocados := {}
			for k in 8:
				await get_tree().create_timer(0.05).timeout
				for x in rivales.duplicate():
					if is_instance_valid(x) and x.estado != "down" and not tocados.has(x) and x.global_position.distance_to(j.global_position) < 2.2:
						tocados[x] = true
						danar(x, 2.2, 0.6)
		"escudo":
			j.tocar_una_vez("Block", 1.0, 0.6)
			escudo = 8.0
			anillo(p, Color(0.55, 0.72, 1.0), 4.0, 0.5)
			main.ui.aviso("Escudo", "Recibes la mitad del daño por 8 segundos.")
			await get_tree().create_timer(0.25).timeout
			golpe_area(j.global_position, 3.8, 1.6, 0.8)
		"humo":
			j.tocar_una_vez("Throw", 1.3, 0.4)
			j.invulnerable = 0.6
			var objetivo: Vector3 = r.global_position if r else p + Vector3(sin(j.mirada()), 0, cos(j.mirada())) * 4
			await get_tree().create_timer(0.38).timeout
			anillo(objetivo, Color(0.82, 0.75, 1.0), 5.0, 0.6)
			golpe_area(objetivo, 5.0, 1.0, 3.5)
		"molinete":
			j.tocar_una_vez("2H_Melee_Attack_Spin", 1.2, 0.7)
			anillo(p, Color(1, 0.82, 0.63), 3.8, 0.5)
			await get_tree().create_timer(0.25).timeout
			golpe_area(j.global_position, 3.8, 1.5)
			await get_tree().create_timer(0.3).timeout
			golpe_area(j.global_position, 3.8, 1.2)
		"lluvia":
			j.tocar_una_vez("Throw", 1.3, 0.4)
			var objetivo: Vector3 = r.global_position if r else p + Vector3(sin(j.mirada()), 0, cos(j.mirada())) * 8
			anillo(objetivo, Color(1, 0.88, 0.54), 4.0, 0.5)
			for k in 3:
				await get_tree().create_timer(0.3 if k == 0 else 0.25).timeout
				golpe_area(objetivo, 4.0, 1.1)
		"curar":
			j.tocar_una_vez("Spellcast_Raise", 1.0, 0.6)
			var hm: float = Datos.arma().get("cura", 1.0) * (1.0 + ts("heal")) if m.id == "yo" else 1.0
			for x in miembros:
				if x.vida > 0:
					x.vida = minf(x.max, x.vida + x.max * 0.3 * hm)
			numero(p + Vector3(0, 2.2, 0), "+%d%%" % roundi(30 * hm), Color(0.55, 0.95, 0.55))
			anillo(p, Color(0.55, 0.95, 0.55), 5.0, 0.7)
	_refrescar_hud()


func especial() -> void:
	var j = main.jugador
	var m := m_activo()
	if m.vida <= 0 or m.energia < 100 or j.bloqueo > 0.15:
		return
	m.energia = 0
	main.sonido.efecto("especial")
	var e: Dictionary = m.kit.especial
	main.ui.aviso(e.n, "")
	_encarar(10.0)
	var p: Vector3 = j.global_position
	match e.fn:
		"onda":
			j.tocar_una_vez("1H_Melee_Attack_Slice_Horizontal", 1.0, 0.9)
			animo = 10.0
			j.invulnerable = 0.9
			await get_tree().create_timer(0.35).timeout
			anillo(j.global_position, Color(1, 0.84, 0.42), 9.0, 0.8)
			golpe_area(j.global_position, 9.0, 4.0, 1.5)
		"giro":
			j.tocar_una_vez("2H_Melee_Attack_Spin", 1.1, 1.6)
			j.invulnerable = 1.4
			for k in 4:
				await get_tree().create_timer(0.2 if k == 0 else 0.33).timeout
				anillo(j.global_position, Color(1, 0.69, 0.44), 4.6, 0.4)
				golpe_area(j.global_position, 4.6, 1.6)
		"certero":
			var r = _encarar(30.0)
			j.tocar_una_vez("1H_Melee_Attack_Stab", 0.8, 0.9)
			j.invulnerable = 0.8
			await get_tree().create_timer(0.5).timeout
			if r and is_instance_valid(r) and r.estado != "down":
				anillo(r.global_position, Color(1, 0.88, 0.54), 2.5, 0.5)
				danar(r, 6.0, 2.0)
		"campo":
			j.tocar_una_vez("Spellcast_Long", 1.0, 1.0)
			var bandera := _bandera()
			main.add_child(bandera)
			var pos: Vector3 = p + Vector3(sin(j.mirada()), 0, cos(j.mirada())) * 1.5
			pos.y = main.altura(pos.x, pos.z)
			bandera.global_position = pos
			var aro := anillo(pos, Color(0.55, 0.95, 0.55), 8.0, 10.0)
			campos.append({"nodo": bandera, "pos": pos, "t": 10.0, "tick": 0.0})
	_refrescar_hud()


func _bandera() -> Node3D:
	var g := Node3D.new()
	var palo := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 0.05
	cm.bottom_radius = 0.05
	cm.height = 3.2
	palo.mesh = cm
	palo.position.y = 1.6
	palo.material_override = main._mat(Color(0.45, 0.3, 0.18))
	g.add_child(palo)
	var colores := [Color("#1f4fb5"), Color.WHITE, Color("#f2c62a")] if Partida.bando == "patriotas" else [Color.WHITE, Color("#c8262f"), Color.WHITE]
	for i in 3:
		var franja := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = Vector3(1.5, 0.33, 0.03)
		franja.mesh = bm
		franja.material_override = main._mat(colores[i])
		franja.position = Vector3(0.78, 2.93 - i * 0.33, 0)
		g.add_child(franja)
	return g


# ---------------------------------------------------------------- daño al jugador

func herir_jugador(dano: float, desde: Vector3) -> void:
	var j = main.jugador
	var m := m_activo()
	if j.invulnerable > 0 or m.vida <= 0:
		return
	if j.turbo > 0 and randf() < 0.5:
		numero(j.global_position + Vector3(0, 2.2, 0), "Esquiva", Color(0.75, 0.7, 1.0))
		return
	dano = _bloquear_dano(dano, desde)
	if dano <= 0:
		j.invulnerable = 0.2
		return
	if escudo > 0:
		dano = roundf(dano * 0.5)
	if m.id == "yo":
		dano = maxf(1.0, roundf(dano * (1.0 - minf(0.7, Datos.armadura().def + ts("def")))))
	m.vida = maxf(0.0, m.vida - dano)
	main.sonido.efecto("dolor")
	if Partida.vibracion:
		Input.vibrate_handheld(60)
	numero(j.global_position + Vector3(0, 2.0, 0), str(int(dano)), Color(1, 0.4, 0.35))
	if j.bloqueo <= 0.2:
		j.tocar_una_vez("Hit_A", 1.5, 0.25)
	j.invulnerable = 0.35
	if m.vida <= 0:
		main.ui.aviso(m.kit.nombre + " quedó fuera de combate", "")
		var siguiente := -1
		for i in miembros.size():
			if miembros[i].vida > 0:
				siguiente = i
				break
		if siguiente >= 0:
			cambiar(siguiente)
		else:
			_todos_fuera()
	_refrescar_hud()


func _todos_fuera() -> void:
	var j = main.jugador
	var destino: Vector3 = Datos.BANDOS[Partida.bando].inicio
	var nombre := "tu punto de partida"
	var mejor := INF
	for f in main.FAROLES:
		if not Partida.faroles.has(f.id):
			continue
		var d := Vector2(f.x - j.global_position.x, f.z - j.global_position.z).length()
		if d < mejor:
			mejor = d
			destino = Vector3(f.x + 2.5, 0, f.z + 2.5)
			nombre = "el farol de " + f.nombre
	for m in miembros:
		m.vida = roundf(m.max * 0.6)
	destino.y = Mundo.suelo(destino.x, destino.z)
	j.global_position = destino
	j.velocity = Vector3.ZERO
	cambiar(0, true)
	main.ui.aviso("Tu equipo descansó", "Despertaron junto a " + nombre + ".")


# ---------------------------------------------------------------- rivales

func _poblar(c: Dictionary) -> void:
	for k in c.n:
		var x = RivalScript.new()
		main.add_child(x)
		x.preparar(self, c.tipo, c.nivel, Datos.look(c.tipo), main.anim_lib)
		var p: Vector3 = c.pos + Vector3(randf_range(-6, 6), 0, randf_range(-6, 6))
		p.y = main.altura(p.x, p.z)
		x.global_position = p
		x.casa = c.pos
		c.rivales.append(x)
		rivales.append(x)


# ---------------------------------------------------------------- efectos

## Anillo en el suelo que se desvanece (aviso de golpe o efecto de habilidad).
func anillo(pos: Vector3, color: Color, radio: float, dura: float) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = radio - 0.18
	tm.outer_radius = radio
	tm.rings = 32
	tm.ring_segments = 6
	mi.mesh = tm
	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.albedo_color = color
	mi.material_override = mat
	mi.scale = Vector3(1, 0.15, 1)
	main.add_child(mi)
	var piso := Mundo.suelo(pos.x, pos.z)
	mi.global_position = Vector3(pos.x, (piso if piso < pos.y + 1.0 else Mundo.altura(pos.x, pos.z)) + 0.08, pos.z)
	var t := mi.create_tween()
	t.tween_property(mat, "albedo_color:a", 0.0, dura).set_ease(Tween.EASE_IN)
	t.tween_callback(mi.queue_free)
	return mi


# ---------------------------------------------------------------- mitos

func _mito_vencido(w: Dictionary) -> void:
	_mito_espera[w.id] = Time.get_ticks_msec() + 180000
	get_tree().create_timer(181.0, false).timeout.connect(aparecer_mitos)
	Partida.reales += int(w.r)
	ganar_xp(int(w.nivel) * 60)
	main.ui.aviso("¡Mito vencido!", "%s se rindió · +%d reales" % [w.n, w.r])
	if not Partida.mitos.has(w.mito):
		Partida.mitos.append(w.mito)
		var libre := Partida.ranuras_mito.find("")
		if libre >= 0:
			Partida.ranuras_mito[libre] = w.mito
		var p: Dictionary = Datos.PODERES[w.mito]
		var donde := ("Quedó en la casilla %s." % (["Z", "X"][libre] if not main.ui.es_tactil() else str(libre + 3))) if libre >= 0 else "Cámbialo en el árbol de habilidades."
		var texto := "\n\n".join(PackedStringArray(w.historia)) + "\n\n[b][color=#f6d98a]Nuevo poder: %s[/color][/b]\n%s %s" % [p.n, p.d, donde]
		get_tree().create_timer(2.6).timeout.connect(func(): main.ui.mostrar_historia("Mito de Chile: " + w.n, texto, Callable(), "Venciste a una leyenda · Nuevo poder"))
	Partida.guardar()
	_refrescar_botones()


## Piedra que lanza un jefe: vuela en arco y golpea donde cae (foeThrowTo en la web).
func lanzar_piedra(desde: Vector3, hacia: Vector3, dano: float) -> void:
	hacia.y = main.altura(hacia.x, hacia.z)
	var mi := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 0.35
	sm.height = 0.7
	sm.radial_segments = 8
	sm.rings = 4
	mi.mesh = sm
	var mt := StandardMaterial3D.new()
	mt.albedo_color = Color(0.45, 0.38, 0.32)
	mi.material_override = mt
	main.add_child(mi)
	mi.global_position = desde
	var d := hacia - desde
	var tt := maxf(0.3, Vector2(d.x, d.z).length() / 14.0)
	var v := Vector3(d.x / tt, (d.y + 4.5 * tt * tt) / tt, d.z / tt)
	anillo(hacia, Color(1, 0.55, 0.3), 1.6, tt)
	piedras.append({"nodo": mi, "v": v, "t": 0.0, "dura": tt, "dano": dano, "desde": desde, "hacia": hacia})


func _bucle_piedras(dt: float) -> void:
	var j = main.jugador
	for p in piedras.duplicate():
		p.t += dt
		p.v.y -= 9.0 * dt
		p.nodo.global_position += p.v * dt
		if p.t >= p.dura:
			if Vector2(j.global_position.x - p.hacia.x, j.global_position.z - p.hacia.z).length() < 1.6:
				herir_jugador(p.dano, p.desde)
			p.nodo.queue_free()
			piedras.erase(p)


## Usa el poder de mito de la casilla 0 (Z) o 1 (X). useMyth en la web.
func usar_mito(casilla: int) -> void:
	var id: String = Partida.ranuras_mito[casilla]
	if id == "" or not Datos.PODERES.has(id):
		return
	var j = main.jugador
	var m := m_activo()
	if m.vida <= 0 or main.ui.dialogo_abierto():
		return
	var P: Dictionary = Datos.PODERES[id]
	if mito_cd.get(id, 0.0) > 0:
		main.ui.aviso(P.n, "Espera %d s" % ceili(mito_cd[id]))
		return
	mito_cd[id] = P.cd * (1.0 - ts("cd"))
	main.sonido.efecto("especial")
	var p: Vector3 = j.global_position
	var cara: float = j.mirada()
	match id:
		"calchona":
			j.turbo = 6.0
			j.invulnerable = 0.6
			j.tocar_una_vez("Dodge_Forward", 1.4, 0.3)
			anillo(p, Color("#9a8aff"), 2.5, 0.6)
		"cuero":
			j.tocar_una_vez("Spellcast_Raise", 1.0, 0.5)
			anillo(p, Color("#6ad0ff"), 7.5, 0.7)
			for r in rivales.duplicate():
				if not is_instance_valid(r) or r.estado == "down":
					continue
				var d: Vector3 = r.global_position - p
				if Vector2(d.x, d.z).length() < 7.5:
					r.global_position -= Vector3(d.x, 0, d.z) * 0.5
					danar(r, 1.2, 0.8 if r.es_grande() else 2.5)
		"caicai":
			j.tocar_una_vez("Spellcast_Shoot", 1.0, 0.5)
			var dir := Vector3(sin(cara), 0, cos(cara))
			for i in range(1, 6):
				var q := p + dir * i * 2.0
				get_tree().create_timer(i * 0.07).timeout.connect(func(): anillo(q, Color("#4ae0ff"), 2.6, 0.5))
			await get_tree().create_timer(0.25).timeout
			for r in rivales.duplicate():
				if not is_instance_valid(r) or r.estado == "down":
					continue
				var d: Vector3 = r.global_position - p
				var dist := Vector2(d.x, d.z).length()
				if dist > 10.5:
					continue
				var a := wrapf(atan2(d.x, d.z) - cara, -PI, PI)
				if absf(a) > 0.75 and dist > 1.5:
					continue
				danar(r, 2.4, 0.8)
				if is_instance_valid(r):
					r.empuje = dir * 9.0
		"cherufe":
			j.tocar_una_vez("Spellcast_Long", 1.0, 0.8)
			for i in 6:
				await get_tree().create_timer(0.2 if i == 0 else 0.17).timeout
				var a := randf() * TAU
				var rr := 1.5 + randf() * 4.5
				var q: Vector3 = j.global_position + Vector3(sin(a) * rr, 0, cos(a) * rr)
				anillo(q, Color("#ff7a1a"), 2.8, 0.5)
				golpe_area(q, 2.8, 1.4, 0.3)
	_refrescar_botones()


# ---------------------------------------------------------------- bloqueo (botón Bloquear, tecla K o clic derecho)

func _info_bloqueo() -> Dictionary:
	var b: Dictionary = Datos.BLOQUEOS.get(Partida.clase, Datos.BLOQUEOS.guerrero).duplicate()
	b.red = minf(0.95, b.red + ts("block"))
	if b.has("parada"):
		b.parada += ts("parry")
	b.gasto *= 1.0 - ts("drain")
	return b


func _bucle_bloqueo(dt: float) -> void:
	var j = main.jugador
	var m := m_activo()
	var pide: bool = Input.is_action_pressed("bloquear") or j.bloquear_raton or (_btn_bloq != null and _btn_bloq.button_pressed) or (main.hud != null and main.hud.mantiene("bloquear"))
	var quiere: bool = pide and j.is_on_floor() and j.carga <= 0 and aliento > 2 and m.vida > 0 and not main.ui.dialogo_abierto()
	if quiere and not bloqueando:
		bloqueando = true
		_bloq_t = 0.0
		j.tocar_una_vez("Block", 1.2, 0.25)
	elif not quiere:
		bloqueando = false
	var b := _info_bloqueo()
	if bloqueando:
		_bloq_t += dt
		aliento = maxf(0.0, aliento - b.gasto * dt)
		if j.bloqueo <= 0.05:
			j.tocar_una_vez("Block", 0.35, 0.4)
	else:
		aliento = clampf(aliento + j.gasto_aliento(ts("stam")) * dt, 0.0, 100.0)
	contra = maxf(0.0, contra - dt)
	if _barra_aliento:
		_barra_aliento.value = aliento
	# burbuja o escudo de luz
	if _burbuja == null:
		_burbuja = MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 1.25
		sm.height = 1.25
		sm.is_hemisphere = true
		_burbuja.mesh = sm
		var mt := StandardMaterial3D.new()
		mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		mt.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
		mt.cull_mode = BaseMaterial3D.CULL_DISABLED
		mt.no_depth_test = false
		_burbuja.material_override = mt
		main.add_child(_burbuja)
	_burbuja.visible = bloqueando
	if bloqueando:
		var cara: float = j.mirada()
		var mt: StandardMaterial3D = _burbuja.material_override
		mt.albedo_color = Color(b.color, 0.16 + sin(Time.get_ticks_msec() * 0.008) * 0.04)
		var adelante := Vector3(sin(cara), 0, cos(cara)) * (0.55 if b.frente else 0.0)
		_burbuja.global_position = j.global_position + adelante + Vector3(0, 0.1, 0)
		_burbuja.rotation.y = cara
		_burbuja.scale = Vector3(1.1, 1.5, 0.45) if b.frente else Vector3(1.15, 1.6, 1.15)
	# habilidad pasiva: renovación
	var rg := ts("regen")
	if rg > 0 and m.id == "yo" and m.vida > 0:
		_regen_t += dt
		if _regen_t > 1.0:
			_regen_t = 0.0
			m.vida = minf(m.max, m.vida + maxf(1.0, roundf(m.max * rg)))
			_refrescar_hud()


func _rival_mas_cerca(p: Vector3):
	var mejor = null
	var md := INF
	for r in rivales:
		if not is_instance_valid(r) or r.estado == "down":
			continue
		var d: float = Vector2(r.global_position.x - p.x, r.global_position.z - p.z).length()
		if d < md:
			md = d
			mejor = r
	return mejor


## Daño que queda después de bloquear (0 = bloqueado del todo). blockDmg en la web.
func _bloquear_dano(dano: float, desde: Vector3) -> float:
	if not bloqueando:
		return dano
	var j = main.jugador
	var b := _info_bloqueo()
	if b.frente:
		var a := wrapf(atan2(desde.x - j.global_position.x, desde.z - j.global_position.z) - j.mirada(), -PI, PI)
		if absf(a) > 1.3:
			return dano
	aliento = maxf(0.0, aliento - b.costo)
	var arriba: Vector3 = j.global_position + Vector3(0, 2.3, 0)
	var at = _rival_mas_cerca(desde)
	var dist: float = INF if at == null else at.global_position.distance_to(j.global_position)
	if b.has("parada") and _bloq_t < b.parada:
		if at and dist < 5.0:
			at.aturdido = maxf(at.aturdido, 0.5 if at.jefe else 1.6)
		numero(arriba, "¡Parada perfecta!", Color(1, 0.9, 0.5))
		if ts("contra") > 0:
			contra = 3.0
		return 0.0
	if randf() < ts("pavis"):
		numero(arriba, "¡Pavés!", Color(0.75, 0.85, 1.0))
		return 0.0
	var queda := maxf(0.0, roundf(dano * (1.0 - b.red)))
	numero(arriba, "Bloqueo", Color(0.75, 0.85, 1.0))
	if ts("contra") > 0:
		contra = 3.0
	if ts("aegis") > 0 and at and dist < 6.0:
		var dev := roundf(dano * 0.3)
		numero(at.global_position + Vector3(0, 2.1, 0), str(int(dev)), Color.WHITE)
		if at.recibir(dev, j.global_position):
			_rendido(at)
	return queda


func numero(pos: Vector3, texto: String, color: Color, dura := 0.9) -> void:
	_numeros.append({"pos": pos + Vector3(randf_range(-0.3, 0.3), 0, 0), "texto": texto, "color": color, "t": 0.0, "dura": dura})


# ---------------------------------------------------------------- bucle

func _process(dt: float) -> void:
	if main == null or main.jugador == null:
		return
	combo_t -= dt
	escudo = maxf(0.0, escudo - dt)
	animo = maxf(0.0, animo - dt)
	for m in miembros:
		m.cd = maxf(0.0, m.cd - dt)
	var j = main.jugador
	_bucle_bloqueo(dt)
	_bucle_piedras(dt)
	for k in mito_cd:
		if mito_cd[k] > 0:
			mito_cd[k] = maxf(0.0, mito_cd[k] - dt)
	if j.atacar_pedido:
		j.atacar_pedido = false
		if not main.ui.dialogo_abierto():
			atacar()

	# proyectiles
	for p in proyectiles.duplicate():
		p.t += dt
		var n: MeshInstance3D = p.nodo
		if p.objetivo and is_instance_valid(p.objetivo) and p.objetivo.estado != "down":
			p.dir = (p.objetivo.global_position + Vector3(0, 1.1, 0) - n.global_position).normalized()
		n.global_position += p.dir * (34.0 if p.rapido else 24.0) * dt
		if p.rapido:
			n.look_at(n.global_position + p.dir, Vector3.UP)
			n.rotate_object_local(Vector3.RIGHT, PI / 2)
		var golpeado = null
		for r in rivales:
			if is_instance_valid(r) and r.estado != "down" and Vector2(r.global_position.x - n.global_position.x, r.global_position.z - n.global_position.z).length() < 1.0 and absf(n.global_position.y - r.global_position.y - 1.0) < 1.4:
				golpeado = r
				break
		if golpeado:
			danar(golpeado, p.mult, p.get("aturde", 0.0))
		if golpeado or p.t > 1.2:
			n.queue_free()
			proyectiles.erase(p)

	# campos de ánimo (bandera o jardín): curan y molestan a los rivales
	for c in campos.duplicate():
		c.t -= dt
		c.tick -= dt
		if c.tick <= 0:
			c.tick = 1.0
			if j.global_position.distance_to(c.pos) < 8.0:
				var m := m_activo()
				if m.vida > 0:
					m.vida = minf(m.max, m.vida + m.max * 0.06)
			golpe_area(c.pos, 8.0, 0.5)
			_refrescar_hud()
		if c.t <= 0:
			c.nodo.queue_free()
			campos.erase(c)

	# reaparecen los rivales de un campamento cuando todos se rindieron
	rivales = rivales.filter(func(r): return is_instance_valid(r))
	for c in campamentos:
		c.rivales = c.rivales.filter(func(r): return is_instance_valid(r) and r.estado != "down")
		if c.rivales.is_empty():
			c.espera += dt
			if c.espera > 30.0 and j.global_position.distance_to(c.pos) > 35.0:
				c.espera = 0.0
				_poblar(c)

	# números flotantes
	for n in _numeros.duplicate():
		n.t += dt
		if n.t > n.dura:
			_numeros.erase(n)
	_refrescar_botones()
	var vp := get_viewport().get_visible_rect().size
	_caja_retratos.offset_top = 80 if vp.y > vp.x else 236
	dibujo.queue_redraw()


# ---------------------------------------------------------------- interfaz de combate

func _crear_hud() -> void:
	capa = CanvasLayer.new()
	capa.layer = 2
	add_child(capa)
	dibujo = Control.new()
	dibujo.set_anchors_preset(Control.PRESET_FULL_RECT)
	dibujo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	dibujo.draw.connect(_dibujar)
	capa.add_child(dibujo)

	var tactil: bool = main.ui.es_tactil()
	# retratos del equipo (a la derecha, como en la web)
	var caja := VBoxContainer.new()
	caja.anchor_left = 1.0
	caja.anchor_right = 1.0
	caja.offset_left = -262
	caja.offset_top = 236
	caja.add_theme_constant_override("separation", 4)
	_caja_retratos = caja
	capa.add_child(caja)
	for i in miembros.size():
		var b := Button.new()
		b.custom_minimum_size = Vector2(250, 42)
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		b.add_theme_font_size_override("font_size", 16)
		b.focus_mode = Control.FOCUS_NONE
		var idx := i
		b.pressed.connect(func(): cambiar(idx))
		caja.add_child(b)
		_retratos.append(b)

	# botones de acción (abajo a la derecha)
	var acciones := [
		["Atacar" if tactil else "Atacar (J)", Vector2(-170, -175), Vector2(150, 110), func(): atacar()],
		["", Vector2(-330, -150), Vector2(150, 80), func(): habilidad()],
		["", Vector2(-170, -285), Vector2(150, 96), func(): especial()],
	]
	for a in acciones:
		var b := Button.new()
		b.text = a[0]
		b.add_theme_font_size_override("font_size", 18)
		b.custom_minimum_size = a[2]
		b.focus_mode = Control.FOCUS_NONE
		b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		b.button_down.connect(a[3])
		capa.add_child(b)
		b.anchor_left = 1.0
		b.anchor_right = 1.0
		b.anchor_top = 1.0
		b.anchor_bottom = 1.0
		b.offset_left = a[1].x
		b.offset_top = a[1].y
		b.offset_right = a[1].x + a[2].x
		b.offset_bottom = a[1].y + a[2].y
		main.ui.registrar_boton(b)
		if _btn_atacar == null:
			_btn_atacar = b
		if a[0] == "":
			if _btn_hab == null:
				_btn_hab = b
			else:
				_btn_esp = b
	# poderes de mito (casillas 3 y 4 en la web): aparecen al vencer a un mito
	for i in 2:
		var bm := Button.new()
		bm.add_theme_font_size_override("font_size", 14)
		bm.focus_mode = Control.FOCUS_NONE
		bm.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		bm.anchor_left = 1.0
		bm.anchor_right = 1.0
		bm.anchor_top = 1.0
		bm.anchor_bottom = 1.0
		bm.offset_left = -466
		bm.offset_right = -340
		bm.offset_top = -150 - i * 80
		bm.offset_bottom = -80 - i * 80
		var ci := i
		bm.button_down.connect(func(): usar_mito(ci))
		bm.add_theme_color_override("font_color", Color(0.8, 0.75, 1.0))
		bm.visible = false
		capa.add_child(bm)
		main.ui.registrar_boton(bm)
		_btn_mito.append(bm)
	# botón de bloqueo: se mantiene apretado
	_btn_bloq = Button.new()
	_btn_bloq.text = "Bloquear" if tactil else "Bloquear (K)"
	_btn_bloq.add_theme_font_size_override("font_size", 17)
	_btn_bloq.focus_mode = Control.FOCUS_NONE
	_btn_bloq.anchor_left = 1.0
	_btn_bloq.anchor_right = 1.0
	_btn_bloq.anchor_top = 1.0
	_btn_bloq.anchor_bottom = 1.0
	_btn_bloq.offset_left = -330
	_btn_bloq.offset_top = -240
	_btn_bloq.offset_right = -180
	_btn_bloq.offset_bottom = -165
	capa.add_child(_btn_bloq)
	main.ui.registrar_boton(_btn_bloq)
	_barra_aliento = ProgressBar.new()
	_barra_aliento.show_percentage = false
	_barra_aliento.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_barra_aliento.max_value = 100
	_btn_bloq.add_child(_barra_aliento)
	_barra_aliento.position = Vector2(10, 63)
	_barra_aliento.size = Vector2(130, 6)
	var rel2 := StyleBoxFlat.new()
	rel2.bg_color = Color(0.55, 0.8, 1.0)
	_barra_aliento.add_theme_stylebox_override("fill", rel2)
	_barra_esp = ProgressBar.new()
	_barra_esp.show_percentage = false
	_barra_esp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_barra_esp.max_value = 100
	_barra_esp.custom_minimum_size = Vector2(130, 8)
	_btn_esp.add_child(_barra_esp)
	_barra_esp.position = Vector2(10, 84)
	_barra_esp.size = Vector2(130, 8)
	var relleno := StyleBoxFlat.new()
	relleno.bg_color = Color(1, 0.8, 0.3)
	_barra_esp.add_theme_stylebox_override("fill", relleno)


func _refrescar_hud() -> void:
	for i in _retratos.size():
		var m: Dictionary = miembros[i]
		var b: Button = _retratos[i]
		b.text = "%d  %s  Nv.%d   %d/%d" % [i + 1, m.kit.nombre, m.lvl, int(m.vida), int(m.max)]
		var sb := StyleBoxFlat.new()
		var frac: float = m.vida / m.max
		sb.bg_color = Color(0.1, 0.08, 0.07, 0.8)
		sb.border_color = Color(1, 0.85, 0.3) if i == activo else Color(0.4, 0.4, 0.4)
		sb.set_border_width_all(3 if i == activo else 1)
		sb.border_width_bottom = 6
		sb.set_corner_radius_all(8)
		sb.set_content_margin_all(8)
		b.add_theme_stylebox_override("normal", sb)
		b.add_theme_stylebox_override("hover", sb)
		b.add_theme_stylebox_override("pressed", sb)
		b.modulate = Color(1, 1, 1) if m.vida > 0 else Color(0.55, 0.55, 0.55)
		b.set_meta("frac", frac)
	_refrescar_botones()


func _refrescar_botones() -> void:
	if _btn_hab == null:
		return
	var m := m_activo()
	var tactil: bool = main.ui.es_tactil()
	var h: Dictionary = m.kit.habilidad
	_btn_hab.text = h.n + ("" if tactil else " (Q)") + ("\n%d s" % ceili(m.cd) if m.cd > 0 else "")
	_btn_hab.disabled = m.cd > 0
	_btn_esp.text = m.kit.especial.n + ("" if tactil else " (R)")
	_btn_esp.disabled = m.energia < 100
	_barra_esp.value = m.energia
	for i in _btn_mito.size():
		var id: String = Partida.ranuras_mito[i]
		var b: Button = _btn_mito[i]
		b.visible = id != ""
		if id != "":
			var cd: float = mito_cd.get(id, 0.0)
			b.text = Datos.PODERES[id].n + ("" if tactil else " (%s)" % ["Z", "X"][i]) + ("\n%d s" % ceili(cd) if cd > 0 else "")
			b.disabled = cd > 0


func _dibujar() -> void:
	var cam: Camera3D = main.jugador.camara
	var fuente := ThemeDB.fallback_font
	# vida bajo cada retrato
	for b in _retratos:
		if not b.is_visible_in_tree():
			continue
		var r: Rect2 = b.get_global_rect()
		var f: float = b.get_meta("frac", 1.0)
		dibujo.draw_rect(Rect2(r.position.x + 4, r.end.y - 6, (r.size.x - 8), 4), Color(0.2, 0.05, 0.05))
		dibujo.draw_rect(Rect2(r.position.x + 4, r.end.y - 6, (r.size.x - 8) * f, 4), Color(0.4, 0.85, 0.35))
	# barras de vida de los rivales
	for x in rivales:
		if not is_instance_valid(x) or x.estado == "down":
			continue
		var p: Vector3 = x.global_position + Vector3(0, 2.3, 0)
		if cam.is_position_behind(p) or p.distance_to(cam.global_position) > 45.0:
			continue
		var s := cam.unproject_position(p)
		var ancho := 70.0
		dibujo.draw_rect(Rect2(s.x - ancho / 2 - 1, s.y - 1, ancho + 2, 9), Color(0, 0, 0, 0.7))
		dibujo.draw_rect(Rect2(s.x - ancho / 2, s.y, ancho * x.vida / x.vida_max, 7), Color(0.9, 0.25, 0.2))
		var txt := "%s · Nv %d" % [x.nombre, x.nivel]
		var col_txt := Color(1, 0.85, 0.35) if x.encargo != "" else Color.WHITE
		dibujo.draw_string_outline(fuente, Vector2(s.x - ancho / 2, s.y - 4), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, 14, 4, Color.BLACK)
		dibujo.draw_string(fuente, Vector2(s.x - ancho / 2, s.y - 4), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, 14, col_txt)
		if x.aturdido > 0:
			dibujo.draw_string(fuente, Vector2(s.x + ancho / 2 + 4, s.y + 8), "aturdido", HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color(0.7, 0.8, 1))
	# números flotantes
	for n in _numeros:
		var p: Vector3 = n.pos + Vector3(0, n.t * 1.2, 0)
		if cam.is_position_behind(p):
			continue
		var s := cam.unproject_position(p)
		var a := 1.0 - clampf((n.t - n.dura * 0.6) / (n.dura * 0.4), 0.0, 1.0)
		var tam := 26 if n.texto.length() < 5 else 18
		var w := fuente.get_string_size(n.texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tam).x
		dibujo.draw_string_outline(fuente, s - Vector2(w / 2, 0), n.texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tam, 6, Color(0, 0, 0, a))
		dibujo.draw_string(fuente, s - Vector2(w / 2, 0), n.texto, HORIZONTAL_ALIGNMENT_LEFT, -1, tam, Color(n.color, a))
