extends Node3D
## Rival (alborotador o salteador). Pasea cerca de su campamento, persigue al jugador,
## avisa su golpe con un anillo rojo y, cuando se le acaba la vida, se rinde y se sienta.

var velocity := Vector3.ZERO
var combate                 # el nodo de combate (para dañar al jugador)
var nombre := "Rival"
var nivel := 1
var vida := 60.0
var vida_max := 60.0
var estado := "idle"        # idle, chase, wind, down
var t := 0.0
var casa := Vector3.ZERO    # centro del campamento
var meta = null             # punto al que camina paseando
var empuje := Vector3.ZERO
var aturdido := 0.0
var anim: AnimationPlayer
var cuerpo: Node3D
var anillo: MeshInstance3D
var _anim_actual := ""
var _bloqueo := 0.0
var alt := 0.0               # altura cuando un golpe lo levanta
var _valt := 0.0
var _aplasta := 0.0
var mision := false          # rival de la misión principal
var jefe := false            # jefe de la misión (más grande y fuerte)
var mult_dano := 1.0
var mito := {}            # datos del mito, si es un jefe de mundo
var _slam_t := 7.0
var _sp_t := 2.5
var _cdir := Vector3.ZERO
var _golpeo := false
var _otra := false
var _carril: MeshInstance3D
var _fase1 := false
var _fase2 := false
var practica := false     # rival del maestro de entrenamiento
var encargo := ""          # id del encargo «Se busca», si es uno de esos bandidos


func preparar(c, n: String, lv: int, look: Dictionary) -> void:
	combate = c
	nombre = n
	nivel = lv
	vida_max = roundf((45.0 + lv * 26.0) * Datos.dif().vida)
	vida = vida_max
	add_to_group("cuerpos")
	cuerpo = Node3D.new()
	add_child(cuerpo)
	anim = combate.main.poner_modelo(cuerpo, look)
	_tocar("Idle")


func _tocar(n: String, vel := 1.0) -> void:
	if n == _anim_actual or anim == null:
		return
	_anim_actual = n
	anim.play(n, 0.2, vel)


func una_vez(n: String, vel := 1.0, bloquea := 0.4) -> void:
	if anim == null:
		return
	anim.play(n, 0.08, vel)
	anim.seek(0.0, true)
	_anim_actual = n
	_bloqueo = bloquea


## Lejos y paseando no se ve ni molesta a nadie: se queda quieto. Son 90 en todo el mapa y pensar con todos a la vez
## era lo que más frenaba el juego en celular.
func _dormido(dpl: float) -> bool:
	return estado == "idle" and dpl > combate.main.distancia_personajes + 15.0 and aturdido <= 0 and _bloqueo <= 0 \
		and _valt == 0 and alt <= 0 and _aplasta <= 0 and empuje.length_squared() < 0.0025


func _physics_process(dt: float) -> void:
	var jugador: Node3D = combate.main.jugador
	var dpl := 999.0
	if jugador:
		dpl = Vector2(jugador.global_position.x - global_position.x, jugador.global_position.z - global_position.z).length()
	if _dormido(dpl):
		return
	_bloqueo = maxf(0.0, _bloqueo - dt)
	_levantado(dt)
	var mover := Vector3.ZERO

	if estado == "down":
		t += dt
		if t > 0.9 and _bloqueo <= 0:
			_tocar("Sit_Floor_Idle")
		if t > 6.0:
			cuerpo.position.y -= dt * 1.5
		if t > 7.0:
			queue_free()
		velocity.x = 0
		velocity.z = 0
		_avanzar(dt)
		return

	if aturdido > 0:
		aturdido -= dt
		_quitar_anillo()
		if estado != "chase" and estado != "idle":
			estado = "chase"
			_quitar_carril()
		if _bloqueo <= 0:
			_tocar("Idle")
	else:
		t -= dt
		match estado:
			"idle":
				if dpl < 13.0 and combate.activo_vivo():
					estado = "chase"
				else:
					if t < 0:
						t = 2.0 + randf() * 3.0
						meta = casa + Vector3(randf_range(-8, 8), 0, randf_range(-8, 8))
					if meta != null:
						var d: Vector3 = meta - global_position
						d.y = 0
						if d.length() > 0.5:
							mover = d.normalized() * 1.4
			"chase":
				var lejos_casa := Vector2(global_position.x - casa.x, global_position.z - casa.z).length() > 40.0
				var grande := es_grande()
				if grande:
					_sp_t -= dt
				if grande or encargo != "":
					_slam_t -= dt
				if dpl > 26.0 or lejos_casa or not combate.activo_vivo():
					estado = "idle"
					meta = casa
				elif grande and _sp_t <= 0 and dpl < 22.0:
					_especial(jugador, dpl)
				elif (grande or encargo != "") and _slam_t <= 0 and dpl < 10.0:
					# golpe al suelo: anillo rojo grande, hay que alejarse
					estado = "slam"
					t = 1.3 * maxf(0.75, 1.0 / combate.dificultad_vel())
					_slam_t = (4.0 if jefe and vida < vida_max * 0.5 else (6.0 if encargo != "" else 7.0))
					if _fase2:
						_slam_t = minf(_slam_t, 2.0)
					_quitar_anillo()
					anillo = combate.anillo(global_position, Color(1, 0.23, 0.16), 6.0, t)
					una_vez("Spellcast_Raise", 1.0, t)
				elif dpl > (2.8 if grande else (2.4 if encargo != "" else 1.9)):
					var d := jugador.global_position - global_position
					d.y = 0
					mover = d.normalized() * (3.9 if grande else 3.4) * combate.dificultad_vel() * (1.3 if furioso() else 1.0)
				elif t <= 0:
					estado = "wind"
					t = 1.1
					_mirar(jugador.global_position)
					anillo = combate.anillo(global_position, Color(1, 0.35, 0.3), 2.3, 1.1)
			"wind":
				if t <= 0:
					_quitar_anillo()
					una_vez("1H_Melee_Attack_Chop", 1.4, 0.5)
					if dpl < (3.6 if es_grande() else 2.6):
						combate.herir_jugador(round((7 + nivel * 4) * Datos.dif().dano * mult_dano * (0.9 + randf() * 0.2)), global_position)
					estado = "chase"
					t = 1.2 + randf() * 0.8
			"slam":
				if t <= 0:
					_quitar_anillo()
					una_vez("1H_Melee_Attack_Chop", 1.2, 0.5)
					combate.anillo(global_position, Color(1, 0.6, 0.3), 6.0, 0.3)
					if dpl < 6.0:
						combate.herir_jugador(round((9 + nivel * 4) * Datos.dif().dano * mult_dano), global_position)
					estado = "chase"
					t = 1.0
			"volley":
				if t <= 0:
					var n := 7 if furioso() else 5
					var a0 := atan2(jugador.global_position.x - global_position.x, jugador.global_position.z - global_position.z)
					var dano := roundf((6 + nivel * 3.4) * Datos.dif().dano * Datos.dif().jefe_dano)
					for i in n:
						var a := a0 + (i - (n - 1) / 2.0) * 0.2
						var r := minf(18.0, dpl) + randf_range(-1, 1)
						combate.lanzar_piedra(global_position + Vector3(0, 1.5, 0), global_position + Vector3(sin(a) * r, 0, cos(a) * r), dano)
					estado = "chase"
					t = 0.9
			"chargeW":
				if t <= 0:
					_quitar_carril()
					estado = "charge"
					t = 0.62
					_tocar("Running_A", 2.0)
			"charge":
				mover = _cdir * 19.0 * combate.dificultad_vel()
				if not _golpeo and dpl < 2.0:
					_golpeo = true
					combate.herir_jugador(round((12 + nivel * 5) * Datos.dif().dano * Datos.dif().jefe_dano), global_position)
				if t <= 0:
					if furioso() and not _otra:
						_otra = true
						_embestir(jugador)
						t = 0.55
					else:
						_otra = false
						estado = "chase"
						t = 1.1
	_fases()

	# no amontonarse: se separan un poco de los otros rivales
	for o in combate.cercanos():
		if o == self or not is_instance_valid(o) or o.estado == "down":
			continue
		var sep: Vector3 = global_position - o.global_position
		sep.y = 0
		var ds := sep.length()
		if ds < 1.6 and ds > 0.01:
			mover += sep / ds * (1.6 - ds) * 3.0
	if empuje.length() > 0.05:
		mover += empuje
		empuje *= maxf(0.0, 1.0 - dt * 8.0)
	velocity.x = mover.x
	velocity.z = mover.z
	_avanzar(dt)
	if Vector2(mover.x, mover.z).length() > 0.3 and estado != "wind":
		_mirar(global_position + mover)
	if _bloqueo <= 0 and aturdido <= 0 and estado != "charge":
		var v := Vector2(mover.x, mover.z).length()
		_tocar("Running_A" if v > 2.5 else ("Walking_A" if v > 0.4 else "Idle"))


## Un golpe fuerte lo levanta un poco del suelo (a los jefes no).
func lanzar(v: float) -> void:
	if es_grande() or encargo != "" or estado == "down":
		return
	_valt = v
	aturdido = maxf(aturdido, 0.35)


func _levantado(dt: float) -> void:
	if _valt != 0 or alt > 0:
		_valt -= 27.0 * dt
		alt = maxf(0.0, alt + _valt * dt)
		if alt > 0:
			aturdido = maxf(aturdido, 0.15)
		else:
			_valt = 0.0
			combate.main.efectos.polvo(global_position, 5)
		cuerpo.position.y = alt
	if _aplasta > 0:
		_aplasta = maxf(0.0, _aplasta - dt * 6.0)
		var q := sin(_aplasta * PI) * 0.16
		cuerpo.scale = Vector3(1 + q, 1 - q, 1 + q)


## Camina pegado al suelo. No atraviesa casas, árboles ni agua, y si topa resbala por el costado.
func _avanzar(dt: float) -> void:
	var p := global_position
	var x := p.x + velocity.x * dt
	var z := p.z + velocity.z * dt
	var dentro := Mundo.bloqueado(p.x, p.z)   # si quedó atrapado, que pueda salir
	if dentro or not (Mundo.bloqueado(x, p.z) or Mundo.empinado(x, p.z, p)):
		p.x = x
	if dentro or not (Mundo.bloqueado(p.x, z) or Mundo.empinado(p.x, z, p)):
		p.z = z
	p.y = Mundo.altura(p.x, p.z)
	global_position = p


## Jefes grandes: el jefe final y los mitos (isBoss en la web).
func es_grande() -> bool:
	return jefe or not mito.is_empty()


func furioso() -> bool:
	return es_grande() and vida < vida_max * 0.4


## Ataque especial de jefe: lluvia de piedras en abanico o embestida marcada en el suelo (bossSpecial en la web).
func _especial(jugador: Node3D, dpl: float) -> void:
	_sp_t = (3.0 if furioso() else 4.6)
	_mirar(jugador.global_position)
	if dpl > 5.0 and randf() < 0.5:
		estado = "volley"
		t = 0.75
		una_vez("Throw", 0.9, 0.75)
		_quitar_anillo()
		anillo = combate.anillo(global_position, Color(1, 0.63, 0.25), 2.5, 0.75)
	else:
		_embestir(jugador)
		t = 0.85


func _embestir(jugador: Node3D) -> void:
	var d := jugador.global_position - global_position
	d.y = 0
	_cdir = d.normalized() if d.length() > 0.1 else Vector3(sin(cuerpo.rotation.y), 0, cos(cuerpo.rotation.y))
	cuerpo.rotation.y = atan2(_cdir.x, _cdir.z)
	estado = "chargeW"
	_golpeo = false
	una_vez("Spellcast_Raise", 1.0, 0.8)
	_quitar_carril()
	_carril = MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(2.6, 13.0)
	_carril.mesh = pm
	var mt := StandardMaterial3D.new()
	mt.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mt.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mt.albedo_color = Color(1, 0.23, 0.16, 0.38)
	_carril.material_override = mt
	combate.main.add_child(_carril)
	var c := global_position + _cdir * 6.5
	_carril.global_position = Vector3(c.x, combate.main.altura(c.x, c.z) + 0.25, c.z)
	_carril.rotation.y = atan2(_cdir.x, _cdir.z)


func _quitar_carril() -> void:
	if _carril and is_instance_valid(_carril):
		_carril.queue_free()
	_carril = null


## Mitos: a 2/3 de vida llaman secuaces y a 1/3 se enfurecen (wbTick en la web).
func _fases() -> void:
	if mito.is_empty() or estado == "down":
		return
	var ph := vida / vida_max
	if not _fase1 and ph < 0.66:
		_fase1 = true
		combate.main.ui.aviso(mito.n + " llama a sus secuaces", "")
		for a in [-1, 1]:
			combate.aparecer(global_position.x + a * 5, global_position.z + 4, maxi(3, nivel - 3), "Hondero" if a < 0 else mito.tipo)
	if not _fase2 and ph < 0.33:
		_fase2 = true
		combate.main.ui.aviso(mito.n + " se enfurece", "¡Golpea más seguido!")
		for a in [-1, 0, 1]:
			combate.aparecer(global_position.x + a * 5, global_position.z - 4, maxi(3, nivel - 2), mito.tipo)


func _mirar(p: Vector3) -> void:
	var d := p - global_position
	if Vector2(d.x, d.z).length() > 0.1:
		cuerpo.rotation.y = lerp_angle(cuerpo.rotation.y, atan2(d.x, d.z), 0.35)


func _quitar_anillo() -> void:
	if is_instance_valid(anillo):
		anillo.queue_free()
	anillo = null


## Recibe daño. Devuelve true si con esto se rindió.
func recibir(dano: float, desde: Vector3, aturde := 0.0) -> bool:
	if estado == "down":
		return false
	vida = maxf(0.0, vida - dano)
	_aplasta = 1.0
	var d := global_position - desde
	d.y = 0
	empuje = d.normalized() * 3.0
	if aturde > 0:
		aturdido = maxf(aturdido, aturde)
	if estado == "idle":
		estado = "chase"
	if vida <= 0:
		estado = "down"
		t = 0.0
		_quitar_anillo()
		_quitar_carril()
		una_vez("Sit_Floor_Down", 1.0, 0.9)
		return true
	if es_grande() and aturde <= 0:
		empuje *= 0.2
	elif estado in ["idle", "chase"] or aturde > 0:
		una_vez("Hit_A", 1.4, 0.3)
		if estado == "wind":
			estado = "chase"
			_quitar_anillo()
	return false
