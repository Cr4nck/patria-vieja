extends CharacterBody3D
## Rival (alborotador o salteador). Pasea cerca de su campamento, persigue al jugador,
## avisa su golpe con un anillo rojo y, cuando se le acaba la vida, se rinde y se sienta.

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
var mision := false          # rival de la misión principal
var jefe := false            # jefe de la misión (más grande y fuerte)
var mult_dano := 1.0
var practica := false     # rival del maestro de entrenamiento
var encargo := ""          # id del encargo «Se busca», si es uno de esos bandidos


func preparar(c, n: String, lv: int, look: Dictionary, lib: AnimationLibrary) -> void:
	combate = c
	nombre = n
	nivel = lv
	vida_max = roundf((45.0 + lv * 26.0) * Datos.dif().vida)
	vida = vida_max
	var forma := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.45
	cap.height = 1.8
	forma.shape = cap
	forma.position.y = 0.9
	add_child(forma)
	collision_layer = 2
	collision_mask = 1
	cuerpo = Node3D.new()
	add_child(cuerpo)
	anim = combate.main.poner_modelo(cuerpo, look, lib)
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


func _physics_process(dt: float) -> void:
	_bloqueo = maxf(0.0, _bloqueo - dt)
	var jugador: Node3D = combate.main.jugador
	if not is_on_floor():
		velocity.y -= 22.0 * dt
	else:
		velocity.y = 0.0
	var mover := Vector3.ZERO
	var dpl := 999.0
	if jugador:
		dpl = Vector2(jugador.global_position.x - global_position.x, jugador.global_position.z - global_position.z).length()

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
		move_and_slide()
		return

	if aturdido > 0:
		aturdido -= dt
		_quitar_anillo()
		if estado == "wind":
			estado = "chase"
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
				if dpl > 26.0 or lejos_casa or not combate.activo_vivo():
					estado = "idle"
					meta = casa
				elif dpl > 1.9:
					var d := jugador.global_position - global_position
					d.y = 0
					mover = d.normalized() * 3.4 * combate.dificultad_vel()
				elif t <= 0:
					estado = "wind"
					t = 1.1
					_mirar(jugador.global_position)
					anillo = combate.anillo(global_position, Color(1, 0.35, 0.3), 2.3, 1.1)
			"wind":
				if t <= 0:
					_quitar_anillo()
					una_vez("1H_Melee_Attack_Chop", 1.4, 0.5)
					if dpl < 2.6:
						combate.herir_jugador(round((7 + nivel * 4) * Datos.dif().dano * mult_dano * (0.9 + randf() * 0.2)), global_position)
					estado = "chase"
					t = 1.2 + randf() * 0.8

	# no amontonarse: se separan un poco de los otros rivales
	for o in combate.rivales:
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
	move_and_slide()
	if Vector2(mover.x, mover.z).length() > 0.3 and estado != "wind":
		_mirar(global_position + mover)
	if _bloqueo <= 0 and aturdido <= 0:
		var v := Vector2(mover.x, mover.z).length()
		_tocar("Running_A" if v > 2.5 else ("Walking_A" if v > 0.4 else "Idle"))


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
		una_vez("Sit_Floor_Down", 1.0, 0.9)
		collision_layer = 0
		return true
	if estado != "wind" or aturde > 0:
		una_vez("Hit_A", 1.4, 0.3)
		if estado == "wind":
			estado = "chase"
			_quitar_anillo()
	return false
