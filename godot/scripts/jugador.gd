extends Node3D
## Jugador en tercera persona, con el mismo movimiento de la versión web (e2_movimiento.js):
## correr con impulso, doble salto, esquivar, trepar rocas y casas, caminar por los techos,
## planear con el poncho y subir por las corrientes de viento.
## PC: WASD o flechas, Shift esquiva y corre, Espacio salta (dos veces, y planea), E habla, J/F o clic ataca,
##     Q habilidad, R especial, 1-2-3 cambia de compañero, arrastrar el mouse gira la cámara, rueda acerca.
## Celular: joystick a la izquierda, arrastrar a la derecha gira la cámara, botones a la derecha.

const ESCALON := 0.95        # escalón que se sube caminando
const RADIO := 0.42

var ui
var npc_cerca = null

var modelo: Node3D           # contenedor que gira hacia donde camina
var anim: AnimationPlayer
var camara: Camera3D
var yaw := PI
var pitch := -0.32
var dist := 7.0
var arrastrando := false
var _arrastre := 0.0
var anim_actual := ""

# movimiento
var velocity := Vector3.ZERO
var pisa := true
var trepa = null             # normal del muro (Vector2) mientras trepa
var sube = null              # subida al borde: {t, de, a}
var planea := false
var corre := false
var empuja := 0.0            # tiempo caminando contra una roca
var _entrada := Vector2.ZERO # hacia dónde se aprieta (x: derecha, y: arriba)
var _mirando := 0.0
var _saltos := 0
var _coyote := 0.0           # todavía se puede saltar justo después del borde
var _quiere_salto := 0.0
var _quiere_muro := 0.0
var _sin_muro := 0.0
var _giro := 0.0             # voltereta del doble salto
var _brinco := 0.0
var _esquiva := 0.0
var _esquiva_aire := false
var _dir_esquiva := Vector3.ZERO
var _t_trepa := 0.0
var _ladeo := 0.0
var _adelanta := 0.0
var _apretaba_correr := false
var _seco = null             # última orilla que pisó
var impulso := 0.0           # empujón de los aros
var _poncho: Node3D
var _cam_foco := Vector3.INF
var _cam_dist := 7.0
var _temblor := 0.0
var _t := 0.0

# combate
var bloqueo := 0.0           # mientras > 0, una animación de ataque no se interrumpe
var invulnerable := 0.0
var turbo := 0.0             # Carrera de la Calchona: corre mucho más rápido
var carga := 0.0             # tiempo restante de una carga
var dir_carga := Vector3.ZERO
var pica := false            # cae pegando (golpe en picada)
var pica_y := 0.0
var flota := 0.0             # al atacar en el aire queda un momento suspendido
var _sombra := 0.0           # sombras que quedan atrás
var _sombra_t := 0.0
var _sombra_col := 0xbfe4ff
var _raya := 0.0
var atacar_pedido := false
var bloquear_raton := false  # clic derecho mantenido = bloquear


func _ready() -> void:
	modelo = Node3D.new()
	add_child(modelo)
	_poncho = _crear_poncho()
	_poncho.visible = false
	add_child(_poncho)
	camara = Camera3D.new()
	camara.top_level = true
	camara.fov = 55
	camara.near = 0.2
	camara.far = 3600
	camara.cull_mask = 0xFFFFF & ~(Mundo.CAPA_SOMBRA | Mundo.CAPA_GENTE)
	add_child(camara)
	camara.make_current()
	var v := get_viewport().get_visible_rect().size
	if v.y > v.x:
		dist = 9.5   # en celular vertical, la cámara un poco más lejos


## Cambia el cuerpo visible (al crear el héroe o al cambiar de compañero).
func poner_cuerpo(look: Dictionary) -> void:
	for c in modelo.get_children():
		c.queue_free()
	anim = get_parent().poner_modelo(modelo, look)
	anim_actual = ""
	bloqueo = 0.0
	_tocar("Idle")


func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseButton:
		if e.button_index == MOUSE_BUTTON_RIGHT:
			bloquear_raton = e.pressed
		elif e.button_index == MOUSE_BUTTON_LEFT:
			arrastrando = e.pressed
			if e.pressed:
				_arrastre = 0.0
			elif _arrastre < 8.0:
				atacar_pedido = true   # un clic corto (sin arrastrar) es un ataque
		elif e.button_index == MOUSE_BUTTON_WHEEL_UP and e.pressed:
			dist = maxf(3.0, dist - 0.6)
		elif e.button_index == MOUSE_BUTTON_WHEEL_DOWN and e.pressed:
			dist = minf(14.0, dist + 0.6)
	elif e is InputEventMouseMotion and arrastrando:
		_arrastre += e.relative.length()
		girar_camara(e.relative)
	elif e.is_action_pressed("hablar"):
		hablar()


func girar_camara(rel: Vector2) -> void:
	yaw -= rel.x * 0.006 * Partida.sens
	pitch = clampf(pitch - rel.y * 0.004 * Partida.sens, -1.2, 0.35)


func hablar() -> void:
	if ui.dialogo_abierto():
		ui.siguiente_linea()
	elif npc_cerca != null:
		get_parent().interactuar(npc_cerca)


## Hacia dónde mira el personaje (radianes, 0 = +Z).
func mirada() -> float:
	return modelo.rotation.y


func mirar_a(p: Vector3) -> void:
	var d := p - global_position
	if Vector2(d.x, d.z).length() > 0.1:
		modelo.rotation.y = atan2(d.x, d.z)


func is_on_floor() -> bool:
	return pisa


func persona() -> Persona:
	return anim.get_parent() as Persona if anim else null


## Antes de atacar: guarda el poncho, deja de correr y, en el aire, flota un momento.
func preparar_ataque(t_flota: float) -> void:
	if planea:
		_cerrar_poncho()
	if not pisa:
		flota = t_flota
	corre = false
	_giro = 0.0


## Si puede usar una habilidad ahora (listoPara en la web).
func listo_para() -> bool:
	if ui.dialogo_abierto() or trepa != null or sube != null or pica or carga > 0:
		return false
	return bloqueo <= 0.15 or anim_actual.contains("Attack") or anim_actual.begins_with("Tiro") or anim_actual.begins_with("Jump") or anim_actual == "Spellcast_Shoot" or anim_actual == "Hit_A"


func sombra(t: float, col: int) -> void:
	_sombra = t
	_sombra_col = col


func velocidad() -> float:
	return Vector2(velocity.x, velocity.z).length()


## Animación de una vez (ataque, habilidad). "bloquea" segundos sin interrumpirla.
func tocar_una_vez(nombre: String, vel := 1.0, bloquea := 0.45) -> void:
	if anim == null or not anim.has_animation(nombre):
		return
	anim.play(nombre, 0.08, vel)
	anim.seek(0.0, true)
	anim_actual = nombre
	bloqueo = bloquea


func _tocar(nombre: String, vel := 1.0) -> void:
	if anim == null:
		return
	if nombre == anim_actual:
		anim.speed_scale = vel
		return
	anim_actual = nombre
	anim.speed_scale = vel
	anim.play(nombre, 0.16)


# ---------------------------------------------------------------- aliento

func _aliento() -> float:
	return get_parent().combate.aliento


func _gastar(n: float) -> void:
	var c = get_parent().combate
	c.aliento = clampf(c.aliento - n, 0.0, 100.0)


## Aliento que gana (+) o gasta (-) por segundo, según lo que esté haciendo.
func gasto_aliento(mejora: float) -> float:
	if trepa != null:
		if _brinco > 0:
			return 0.0
		return -7.5 if _entrada.length() > 0.2 else -1.2
	if planea:
		return 20.0 if Mundo.en_viento(global_position) else -3.8
	if not pisa or _esquiva > 0:
		return 0.0
	if corre and velocidad() > 2.0:
		return -9.0
	return 30.0 * (1.0 + mejora)


# ---------------------------------------------------------------- choques

func _alto(x: float, z: float) -> bool:
	return Mundo.suelo(x, z) > global_position.y + ESCALON


func _choca(x: float, z: float, r := RADIO) -> bool:
	return Mundo.choque(x, z, global_position.y, r, pisa, global_position)


## Mueve por ejes. Devuelve true si topó con un muro.
func _intentar(dx: float, dz: float) -> bool:
	var muro := false
	var p := global_position
	if dx != 0:
		var s := signf(dx) * RADIO
		var x := p.x + dx
		if _alto(x + s, p.z) or _alto(x + s, p.z + 0.26) or _alto(x + s, p.z - 0.26):
			muro = true
			velocity.x *= 0.2
		elif not _choca(x, p.z):
			global_position.x = x
		else:
			velocity.x *= 0.2
	p = global_position
	if dz != 0:
		var s := signf(dz) * RADIO
		var z := p.z + dz
		if _alto(p.x, z + s) or _alto(p.x + 0.26, z + s) or _alto(p.x - 0.26, z + s):
			muro = true
			velocity.z *= 0.2
		elif not _choca(p.x, z):
			global_position.z = z
		else:
			velocity.z *= 0.2
	return muro


## Si quedó dentro de algo (al cargar la partida o aterrizar), lo saca al lugar libre más cercano.
func _sacar() -> void:
	var p := global_position
	if not _choca(p.x, p.z, 0.36) and not _alto(p.x, p.z):
		return
	var r := 0.4
	while r < 42.0:
		for a in 16:
			var x := p.x + cos(a / 16.0 * TAU) * r
			var z := p.z + sin(a / 16.0 * TAU) * r
			if not _choca(x, z, 0.45) and not _alto(x, z):
				global_position = Vector3(x, p.y, z)
				return
		r += 0.4 if r < 3 else 1.0


# ---------------------------------------------------------------- saltar, planear, esquivar

func _ayuda(k: String, texto: String) -> void:
	if not has_meta("ayuda_" + k):
		set_meta("ayuda_" + k, true)
		ui.aviso(texto, "")


func saltar() -> void:
	if sube != null:
		return
	if trepa != null:
		if _entrada.y < -0.35:
			_soltar_muro(7.0, 7.5)
		elif _aliento() >= 12 and _brinco <= 0:
			_gastar(12)
			_brinco = 0.26
		return
	if planea:
		_cerrar_poncho()
		return
	if pisa or _coyote > 0:
		if bloqueo > 0.15 and not _golpeando():
			_quiere_salto = 0.16
			return
		velocity.y = 9.4
		pisa = false
		_coyote = 0.0
		_saltos = 1
		_quiere_muro = 0.55
		bloqueo = 0.0
		_tocar("Jump_Start")
		return
	var p := global_position
	if _saltos < 2:
		_saltos = 2
		velocity.y = 8.8
		_giro = 0.42
		_quiere_muro = 0.55
		return
	if p.y - Mundo.suelo(p.x, p.z) > 1.7 or Mundo.en_viento(p):
		_abrir_poncho()
		return
	_quiere_salto = 0.16


func _abrir_poncho() -> void:
	if _aliento() < 5:
		return
	planea = true
	_poncho.visible = true
	velocity.y = maxf(velocity.y, -1.0)
	_ayuda("planea", "Planeas con el poncho: guía hacia los lados y busca las corrientes de viento")


func _cerrar_poncho() -> void:
	planea = false
	_poncho.visible = false


func esquivar() -> void:
	if sube != null:
		return
	if trepa != null:
		_soltar_muro(5.0, 2.0)
		return
	if planea or _esquiva > 0 or carga > 0 or _aliento() < 14 or (not pisa and _esquiva_aire):
		return
	_gastar(14)
	_esquiva = 0.3 if pisa else 0.24
	sombra(0.3, 0xbfe4ff)
	invulnerable = maxf(invulnerable, 0.4)
	if not pisa:
		_esquiva_aire = true
		velocity.y = 1.5
	var v := _direccion()
	if v.length_squared() < 0.01:
		v = Vector3(sin(mirada()), 0, cos(mirada()))
	else:
		corre = true   # si se sigue apretando hacia un lado, sale corriendo
	_dir_esquiva = v.normalized()
	modelo.rotation.y = atan2(v.x, v.z)
	tocar_una_vez("Dodge_Forward", 1.5, 0.05)


# ---------------------------------------------------------------- trepar

## Dirección que sale del muro a la altura del pecho, o null si no hay muro cerca.
func _normal_muro(d := 0.95):
	var p := global_position
	var s := Vector2.ZERO
	for i in 16:
		var c := Vector2.from_angle(i * TAU / 16.0)
		if Mundo.suelo(p.x + c.x * d, p.z + c.y * d) > p.y + 1.0:
			s -= c
	return null if s.length() < 0.4 else s.normalized()


func _agarrar(n: Vector2) -> bool:
	if _aliento() < 6:
		return false
	trepa = n
	_t_trepa = 0.0
	_brinco = 0.0
	velocity = Vector3.ZERO
	_cerrar_poncho()
	_esquiva = 0.0
	_giro = 0.0
	_saltos = 2
	pica = false
	_esquiva_aire = false
	corre = false
	bloqueo = 0.0
	_tocar("Trepar", 0.0)
	_ayuda("trepa", "¡Trepas! %s para subir. Cuida tu aliento: descansa en las repisas" % ("Joystick arriba" if ui.es_tactil() else "W"))
	return true


func _soltar_muro(v: float, vy: float) -> void:
	var n: Vector2 = trepa
	trepa = null
	velocity = Vector3(n.x * v, vy, n.y * v)
	modelo.rotation.y = atan2(n.x, n.y)
	pisa = false
	_sin_muro = 0.45
	_saltos = 1
	_tocar("Jump_Start")


func _trepar(dt: float) -> void:
	_t_trepa += dt
	var n: Vector2 = trepa
	var der := Vector2(cos(yaw), -sin(yaw))
	var t := Vector2(-n.y, n.x)
	if t.dot(der) < 0:
		t = -t
	var arriba := _entrada.y * 3.6 if absf(_entrada.y) >= 0.15 else 0.0
	var lado := _entrada.x * 3.0 if absf(_entrada.x) >= 0.2 else 0.0
	if _brinco > 0:
		_brinco -= dt
		arriba = 9.5
	if _aliento() <= 0.1:
		_soltar_muro(1.5, 0.0)
		_sin_muro = 1.2
		ui.aviso("Te quedaste sin aliento", "")
		return
	var p := global_position
	global_position += Vector3(t.x * lado, arriba, t.y * lado) * dt
	if _choca(global_position.x, global_position.z, 0.3):
		global_position.x = p.x
		global_position.z = p.z
	_tocar("Trepar", maxf(absf(arriba), absf(lado)) * 2.5 / TAU)
	p = global_position
	var g := Mundo.suelo(p.x, p.z)
	if p.y <= g + 0.02 and arriba <= 0 and _t_trepa > 0.2:
		global_position.y = g
		trepa = null
		pisa = true
		_sin_muro = 0.3
		return
	var m = _normal_muro(1.15)
	if m == null:
		# no hay más muro al frente: arriba está el borde
		for q in [0.9, 1.3, 1.8]:
			var x: float = p.x - n.x * q
			var z: float = p.z - n.y * q
			var y := Mundo.suelo(x, z)
			if y > p.y - 0.6 and y < p.y + 2.2 and not Mundo.choque(x, z, y, 0.36, false, p):
				trepa = null
				sube = {"t": 0.0, "de": p, "a": Vector3(x, y, z)}
				_tocar("Trepar", 2.0)
				return
		trepa = null
		_sin_muro = 0.25
		pisa = false
		return
	n = n.lerp(m, minf(1.0, dt * 9.0)).normalized()
	trepa = n
	var d := 0.0
	while d < 1.6 and Mundo.suelo(p.x - n.x * d, p.z - n.y * d) <= p.y + 1.0:
		d += 0.08
	if d < 1.6:
		var e := (d - 0.5) * minf(1.0, dt * 16.0)
		global_position -= Vector3(n.x * e, 0, n.y * e)
	modelo.rotation.y = lerp_angle(mirada(), atan2(-n.x, -n.y), minf(1.0, dt * 14.0))


func _subir(dt: float) -> void:
	sube.t += dt / 0.34
	var k := minf(1.0, sube.t)
	var a := smoothstep(0.0, 0.65, k)
	var b := smoothstep(0.3, 1.0, k)
	global_position = Vector3(lerpf(sube.de.x, sube.a.x, b), lerpf(sube.de.y, sube.a.y + 0.25 * sin(k * PI), a), lerpf(sube.de.z, sube.a.z, b))
	if k >= 1.0:
		sube = null
		global_position.y = Mundo.suelo(global_position.x, global_position.z)
		pisa = true
		velocity = Vector3.ZERO
		_saltos = 0
		tocar_una_vez("Jump_Land", 1.8, 0.08)


# ---------------------------------------------------------------- un paso

## Dirección del joystick o las teclas, según hacia dónde mira la cámara.
func _direccion() -> Vector3:
	var ad := Vector3(-sin(yaw), 0, -cos(yaw))
	var de := Vector3(cos(yaw), 0, -sin(yaw))
	return (de * _entrada.x + ad * _entrada.y).limit_length(1.0)


func _golpeando() -> bool:
	return bloqueo > 0 and not anim_actual.begins_with("Jump") and not anim_actual.begins_with("Dodge") and anim_actual != "Hit_A"


func _physics_process(dt: float) -> void:
	_t += dt
	bloqueo = maxf(0.0, bloqueo - dt)
	invulnerable = maxf(0.0, invulnerable - dt)
	turbo = maxf(0.0, turbo - dt)
	_coyote -= dt
	_quiere_salto -= dt
	_quiere_muro -= dt
	_sin_muro -= dt
	_giro -= dt
	impulso -= dt
	flota -= dt
	var e := Input.get_vector("izquierda", "derecha", "adelante", "atras")
	if ui.joystick != Vector2.ZERO:
		e = ui.joystick
	if ui.dialogo_abierto():
		e = Vector2.ZERO
	_entrada = Vector2(e.x, -e.y)
	var hud = get_parent().hud
	var aprieta: bool = Input.is_action_pressed("correr") or (hud != null and hud.mantiene("correr"))
	if aprieta and not _apretaba_correr:
		esquivar()
	_apretaba_correr = aprieta
	if Input.is_action_just_pressed("saltar") or ui.pidio_salto():
		saltar()
	if sube != null:
		_subir(dt)
	elif trepa != null:
		_trepar(dt)
	else:
		_andar(dt, aprieta)
	_agua()
	_postura(dt)


func _andar(dt: float, aprieta: bool) -> void:
	var v := _direccion()
	var mag := v.length()
	if mag > 0.02:
		v = v.normalized()
	var golpe := _golpeando()
	var bloqueando: bool = get_parent().combate.bloqueando
	if mag < 0.45 or _aliento() <= 0.1:
		corre = false
	elif aprieta:
		corre = true
	var corriendo := corre and _esquiva <= 0 and not bloqueando
	var tope := (9.8 if corriendo else (6.4 if mag > 0.55 else 2.6)) if mag > 0.05 else 0.0
	tope *= (0.45 if bloqueando else 1.0) * (1.6 if turbo > 0 else 1.0)
	if golpe:
		tope *= 0.3 if anim_actual.begins_with("Spell") else (0.95 if "Spin" in anim_actual else 0.55)
	if carga > 0:
		carga -= dt
		velocity.x = dir_carga.x * 17.0
		velocity.z = dir_carga.z * 17.0
	elif _esquiva > 0:
		_esquiva -= dt
		velocity.x = _dir_esquiva.x * 14.5
		velocity.z = _dir_esquiva.z * 14.5
		if _esquiva <= 0 and not corre:
			velocity.x *= 0.4
			velocity.z *= 0.4
	elif planea:
		_planear(dt, v, mag)
	elif pica:
		velocity.x *= 1.0 - dt * 6.0
		velocity.z *= 1.0 - dt * 6.0
		invulnerable = maxf(invulnerable, 0.1)
		sombra(0.1, 0xffd25a)
	else:
		# parte y frena suave; en el aire se corrige menos
		var ac := (52.0 if tope > 0 else 44.0) if pisa else 18.0
		var d := Vector2(v.x * tope - velocity.x, v.z * tope - velocity.z)
		if not pisa and mag < 0.05:
			d *= 0.3
		d = d.limit_length(ac * dt)
		velocity.x += d.x
		velocity.z += d.y
	if mag > 0.05 and not golpe and not planea and not pica and _esquiva <= 0 and carga <= 0:
		var f := wrapf(atan2(v.x, v.z) - mirada(), -PI, PI) * minf(1.0, dt * 15.0)
		modelo.rotation.y += f
		_ladeo = lerpf(_ladeo, clampf(f / dt * 0.035, -0.3, 0.3) * (1.0 if corriendo else 0.6), minf(1.0, dt * 8.0))
	elif not planea:
		_ladeo = lerpf(_ladeo, 0.0, minf(1.0, dt * 8.0))
	var muro := false
	var pasos := maxi(1, ceili(velocidad() * dt / 0.4))
	for i in pasos:
		muro = _intentar(velocity.x * dt / pasos, velocity.z * dt / pasos) or muro
	if planea and _aliento() <= 0.1:
		_cerrar_poncho()
	# agarrarse: saltando contra el muro, o caminando un momento contra la roca
	var p := global_position
	if _sin_muro <= 0 and not pica and _esquiva <= 0 and carga <= 0:
		var roca := pisa and muro and mag > 0.6 and Mundo.en_roca(p.x, p.z)
		empuja = empuja + dt if roca else 0.0
		if (not pisa and velocity.y < 7.0 and (muro or _quiere_muro > 0)) or empuja > 0.22:
			var n = _normal_muro()
			var u := Vector2(v.x, v.z) if mag > 0.3 else Vector2(sin(mirada()), cos(mirada()))
			if n != null and -u.dot(n) > 0.55 and _agarrar(n):
				return
	# subir y caer
	if not planea:
		velocity.y -= (20.0 if pica else (24.0 if velocity.y > 0 else 31.0)) * dt
		if flota > 0:
			velocity.y = maxf(velocity.y, -1.2)
		velocity.y = maxf(velocity.y, -34.0 if pica else -26.0)
	var antes := p.y
	global_position.y += velocity.y * dt
	var g := Mundo.suelo(p.x, p.z)
	if g > antes + 1.3 and global_position.y < g:
		_sacar()
		p = global_position
		g = Mundo.suelo(p.x, p.z)
	if global_position.y <= g or (pisa and velocity.y <= 0 and global_position.y - g < 0.3 + velocidad() * dt * 1.8):
		var cae := velocity.y
		global_position.y = g
		velocity.y = 0.0
		if not pisa:
			pisa = true
			_saltos = 0
			_esquiva_aire = false
			_giro = 0.0
			_cerrar_poncho()
			if pica:
				get_parent().combate.caer_picada(self)
			elif bloqueo <= 0:
				tocar_una_vez("Jump_Land", 1.8, 0.02 if mag > 0.3 else 0.12)
			if cae < -9:
				get_parent().efectos.polvo(p, 12 if cae < -16 else 6)
			if cae < -20:
				temblar(0.18)
			if _quiere_salto > 0:
				_quiere_salto = 0.0
				saltar()
	elif pisa:
		pisa = false
		_coyote = 0.13
		_saltos = maxi(1, _saltos)
	if pisa:
		_sacar()
	# animación
	if bloqueo <= 0:
		if planea:
			_tocar("Planear")
		elif not pisa:
			if anim_actual != "Jump_Start" or not anim.is_playing():
				_tocar("Jump_Idle")
		elif mag > 0.05 and _esquiva <= 0:
			_tocar("Running_A" if mag > 0.55 or corriendo else "Walking_A", clampf(velocidad() / 6.6, 0.8, 1.5) if mag > 0.55 or corriendo else 1.0)
		else:
			_tocar("Idle")


func _planear(dt: float, v: Vector3, mag: float) -> void:
	var viento := Mundo.en_viento(global_position)
	var g := 0.0
	if mag > 0.1:
		g = wrapf(atan2(v.x, v.z) - mirada(), -PI, PI)
		modelo.rotation.y += clampf(g, -2.9 * dt, 2.9 * dt)
	_ladeo = lerpf(_ladeo, clampf(g, -1, 1) * 0.55, minf(1.0, dt * 5.0))
	var atras := absf(g) > 2.2 and mag > 0.3   # hacia atrás frena y baja
	var s := (5.0 if atras else (11.5 if mag > 0.3 else 8.5)) + (6.0 if impulso > 0 else 0.0)
	var k := minf(1.0, dt * 2.6)
	velocity.x = lerpf(velocity.x, sin(mirada()) * s, k)
	velocity.z = lerpf(velocity.z, cos(mirada()) * s, k)
	var vuelo = get_parent().get("vuelo")
	var aro = vuelo.ayuda(self) if vuelo and not viento else null
	if viento:
		velocity.y = lerpf(velocity.y, 9.0, minf(1.0, dt * 3.0))
	elif aro != null:
		velocity.y = lerpf(velocity.y, aro, minf(1.0, dt * 4.0))
	else:
		velocity.y = lerpf(velocity.y, -5.5 if atras else -1.9, minf(1.0, dt * (1.4 if velocity.y > 0 else 4.0)))


## Si cae al agua: de vuelta a la última orilla que pisó.
func _agua() -> void:
	var p := global_position
	var h := Mundo.altura(p.x, p.z)
	if pisa and h > -0.7 and p.y < h + 0.5 and not Mundo.bloqueado(p.x, p.z):
		_seco = p
		return
	if h > -1.0 or p.y > -0.5 or _seco == null or p.distance_to(_seco) > 500:
		return
	var fx: Efectos = get_parent().efectos
	fx.chispas(Vector3(p.x, 0, p.z), {"n": 26, "col": 0xbfe8ff, "v": 5.0, "up": 5.0, "g": -12.0, "life": 0.7, "size": 0.4, "kind": 1})
	pica = false
	_cerrar_poncho()
	trepa = null
	sube = null
	global_position = _seco
	velocity = Vector3.ZERO
	_esquiva = 0.0
	pisa = true
	_saltos = 0
	ui.aviso("¡Al agua! Volviste a la orilla", "")


# ---------------------------------------------------------------- postura y cámara

func _postura(dt: float) -> void:
	var ad := clampf((velocidad() - 6.5) * 0.045, 0.0, 0.16) if pisa and _esquiva <= 0 else 0.0
	if planea:
		ad = 0.62 if impulso > 0 else 0.42
	if pica:
		ad = 0.5
	_adelanta = lerpf(_adelanta, ad, minf(1.0, dt * 9.0))
	var vuelta := smoothstep(0.0, 1.0, 1.0 - _giro / 0.42) * TAU if _giro > 0 else 0.0
	var alto := 0.95 if vuelta > 0 else (1.1 if planea else 0.0)
	var b := Basis.from_euler(Vector3(_adelanta + vuelta, 0, -_ladeo))
	for c in modelo.get_children():
		var k: float = c.scale.x
		c.transform = Transform3D(b.scaled(Vector3.ONE * k), Vector3(0, alto, 0) - b * Vector3(0, alto, 0))
	if _poncho.visible:
		var f := mirada()
		_poncho.position = Vector3(-sin(f) * 0.1, 2.35, -cos(f) * 0.1)
		_poncho.rotation = Vector3(-0.42 + sin(_t * 5.0) * 0.03, f, -_ladeo * 1.1)
		for c in _poncho.get_children():
			if c.has_meta("fleco"):
				c.rotation.x = sin(_t * 14.0 + c.position.x * 4.0) * 0.35
		_raya -= dt
		if _raya < 0 and (impulso > 0 or velocidad() > 9.0):
			_raya = 0.05
			for k in [-1.7, 1.7]:
				get_parent().efectos.chispas(global_position + Vector3(cos(f) * k, 1.9, -sin(f) * k), {"n": 1, "col": 0xffffff, "v": 0.0, "g": 0.0, "life": 0.35, "size": 0.16, "kind": 1})
	if _sombra > 0:
		_sombra -= dt
		_sombra_t -= dt
		if _sombra_t <= 0 and anim:
			_sombra_t = 0.07
			get_parent().efectos.fantasma(anim, _sombra_col)
	var p = persona()
	var arma: String = get_parent().combate.m_activo().kit.look.get("arma", {"filo": "sword", "filo_escudo": "sword", "palo": "lance"}.get(p.tipo if p else "", ""))
	get_parent().efectos.estela(anim, arma, bloqueo > 0 and "Melee_Attack" in anim_actual, dt)


func temblar(a: float) -> void:
	_temblor = minf(0.6, maxf(_temblor, a))


func _process(dt: float) -> void:
	var foco := global_position + Vector3(0, 1.45, 0)
	if _cam_foco == Vector3.INF or _cam_foco.distance_to(foco) > 8.0:
		_cam_foco = foco
	_cam_foco = _cam_foco.lerp(foco, 1.0 - exp(-14.0 * dt))
	var cp := cos(pitch)
	var dir := Vector3(sin(yaw) * cp, -sin(pitch), cos(yaw) * cp)
	var d := dist + (2.2 if planea else 0.0)
	var s := 0.5
	while s <= d:
		var q := _cam_foco + dir * s
		if q.y < Mundo.suelo(q.x, q.z) + 0.2 or q.y < Mundo.techo(q.x + dir.x * 1.2, q.z + dir.z * 1.2):
			d = maxf(1.6, s - 0.4)
			break
		s += 0.5
	_cam_dist = lerpf(_cam_dist, d, minf(1.0, dt * (18.0 if d < _cam_dist else 3.5)))
	var c := _cam_foco + dir * _cam_dist
	c.y = maxf(c.y, Mundo.altura(c.x, c.z) + 0.5)
	camara.look_at_from_position(c, _cam_foco)
	camara.fov = lerpf(camara.fov, 55.0 + clampf((velocidad() - 6.0) * 1.25, 0.0, 13.0) + (4.0 if _esquiva > 0 else 0.0), minf(1.0, dt * 5.0))
	if _temblor > 0:
		_temblor = maxf(0.0, _temblor - dt * 1.5)
		var a := _temblor * _temblor * 1.6 + _temblor * 0.12
		camara.position += Vector3(sin(_t * 71.0), sin(_t * 93.0 + 1.0), 0) * a


# ---------------------------------------------------------------- poncho

func _crear_poncho() -> Node3D:
	var g := Node3D.new()
	g.scale = Vector3(1.2, 1.2, 1.4)
	# el paño: franjas curvas, como una vela
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var colores := [Color("#8a2a2a"), Color("#e8d8b0"), Color("#1f4f8a"), Color("#e8d8b0"), Color("#8a2a2a")]
	var n := 10
	for i in n:
		var x0 := lerpf(-1.6, 1.6, float(i) / n)
		var x1 := lerpf(-1.6, 1.6, float(i + 1) / n)
		st.set_color(colores[i / 2])
		st.set_normal(Vector3.UP)
		var a := Vector3(x0, -x0 * x0 * 0.12, -0.8)
		var b := Vector3(x1, -x1 * x1 * 0.12, -0.8)
		var c := Vector3(x1, -x1 * x1 * 0.12, 0.8)
		var d := Vector3(x0, -x0 * x0 * 0.12, 0.8)
		for v in [a, b, c, a, c, d]:
			st.add_vertex(v)
	var tela := StandardMaterial3D.new()
	tela.vertex_color_use_as_albedo = true
	tela.vertex_color_is_srgb = true
	tela.cull_mode = BaseMaterial3D.CULL_DISABLED
	var m := MeshInstance3D.new()
	m.mesh = st.commit()
	m.material_override = tela
	g.add_child(m)
	var palo := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 0.035
	cm.bottom_radius = 0.035
	cm.height = 1.5
	palo.mesh = cm
	palo.rotation.z = PI / 2
	palo.position = Vector3(0, -0.42, 0.1)
	var mt := StandardMaterial3D.new()
	mt.albedo_color = Color("#7a5232")
	palo.material_override = mt
	g.add_child(palo)
	for s in [-1.35, -0.45, 0.45, 1.35]:
		for i in 2:
			var f := MeshInstance3D.new()
			var pm := PlaneMesh.new()
			pm.size = Vector2(0.1, 0.55)
			f.mesh = pm
			var tm := StandardMaterial3D.new()
			tm.albedo_color = Color("#e8d8b0") if i else Color("#8a2a2a")
			tm.cull_mode = BaseMaterial3D.CULL_DISABLED
			f.material_override = tm
			f.position = Vector3(s + i * 0.12, -s * s * 0.12, -1.05)
			f.set_meta("fleco", true)
			g.add_child(f)
	return g
