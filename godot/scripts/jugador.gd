extends CharacterBody3D
## Jugador en tercera persona con cámara que se mueve (como la versión web).
## PC: WASD o flechas, Shift corre, Espacio salta, E habla, arrastrar el mouse gira la cámara, rueda acerca.
## Celular: joystick a la izquierda, arrastrar a la derecha gira la cámara, botones Saltar y Hablar.

const VEL_CAMINAR := 5.0
const VEL_CORRER := 9.5
const SALTO := 7.5
const GRAVEDAD := 22.0

var anim_lib: AnimationLibrary
var ui
var npc_cerca = null

var modelo: Node3D
var anim: AnimationPlayer
var pivote: Node3D
var brazo: SpringArm3D
var camara: Camera3D
var yaw := PI
var pitch := -0.32
var dist := 7.0
var arrastrando := false
var anim_actual := ""


func _ready() -> void:
	var forma := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.45
	cap.height = 1.8
	forma.shape = cap
	forma.position.y = 0.9
	add_child(forma)

	modelo = Node3D.new()
	add_child(modelo)
	var a: Dictionary = Datos.aspecto(Partida.bando, Partida.clase, Partida.genero)
	anim = get_parent().poner_modelo(modelo, a.modelo, anim_lib)
	Recolor.aplicar(modelo, a.reglas)

	pivote = Node3D.new()
	pivote.top_level = true
	add_child(pivote)
	brazo = SpringArm3D.new()
	brazo.spring_length = dist
	brazo.margin = 0.3
	brazo.collision_mask = 1
	var esfera := SphereShape3D.new()
	esfera.radius = 0.3
	brazo.shape = esfera
	brazo.add_excluded_object(get_rid())
	pivote.add_child(brazo)
	camara = Camera3D.new()
	camara.fov = 60
	camara.far = 1500
	brazo.add_child(camara)
	camara.make_current()
	var v := get_viewport().get_visible_rect().size
	if v.y > v.x:
		dist = 9.5   # en celular vertical, la cámara un poco más lejos
	_tocar("Idle")


func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseButton:
		if e.button_index == MOUSE_BUTTON_LEFT or e.button_index == MOUSE_BUTTON_RIGHT:
			arrastrando = e.pressed
		elif e.button_index == MOUSE_BUTTON_WHEEL_UP and e.pressed:
			dist = maxf(3.0, dist - 0.6)
		elif e.button_index == MOUSE_BUTTON_WHEEL_DOWN and e.pressed:
			dist = minf(14.0, dist + 0.6)
	elif e is InputEventMouseMotion and arrastrando:
		girar_camara(e.relative)
	elif e.is_action_pressed("hablar"):
		hablar()


func girar_camara(rel: Vector2) -> void:
	yaw -= rel.x * 0.006
	pitch = clampf(pitch - rel.y * 0.004, -1.2, 0.35)


func hablar() -> void:
	if ui.dialogo_abierto():
		ui.siguiente_linea()
	elif npc_cerca != null:
		get_parent().interactuar(npc_cerca)


func _physics_process(dt: float) -> void:
	var entrada := Input.get_vector("izquierda", "derecha", "adelante", "atras")
	if ui.joystick != Vector2.ZERO:
		entrada = ui.joystick
	if ui.dialogo_abierto():
		entrada = Vector2.ZERO
	var corre: bool = Input.is_action_pressed("correr") or entrada.length() > 0.92 and ui.joystick != Vector2.ZERO

	# dirección relativa a la cámara
	var adelante := Vector3(-sin(yaw), 0, -cos(yaw))
	var derecha := Vector3(cos(yaw), 0, -sin(yaw))
	var dir := (derecha * entrada.x - adelante * entrada.y)
	if dir.length() > 1.0:
		dir = dir.normalized()
	var vel: float = VEL_CORRER if corre else VEL_CAMINAR
	velocity.x = lerpf(velocity.x, dir.x * vel, 12.0 * dt)
	velocity.z = lerpf(velocity.z, dir.z * vel, 12.0 * dt)

	if is_on_floor():
		if Input.is_action_just_pressed("saltar") or ui.pidio_salto():
			velocity.y = SALTO
	else:
		velocity.y -= GRAVEDAD * dt
	move_and_slide()

	# no caer fuera del mapa
	if global_position.y < -30:
		global_position = Vector3(0, 3, 18)
		velocity = Vector3.ZERO

	# girar el modelo hacia donde camina
	var plano := Vector2(velocity.x, velocity.z)
	if plano.length() > 0.3:
		var objetivo := atan2(velocity.x, velocity.z)
		modelo.rotation.y = lerp_angle(modelo.rotation.y, objetivo, 12.0 * dt)

	# animaciones
	if not is_on_floor():
		_tocar("Jump_Idle")
	elif plano.length() > VEL_CAMINAR + 0.8:
		_tocar("Running_A")
	elif plano.length() > 0.4:
		_tocar("Walking_A")
	else:
		_tocar("Idle")

	# cámara
	pivote.global_position = global_position + Vector3(0, 1.6, 0)
	pivote.rotation = Vector3(pitch, yaw, 0)
	brazo.spring_length = lerpf(brazo.spring_length, dist, 8.0 * dt)


func _tocar(nombre: String) -> void:
	if nombre == anim_actual or anim == null:
		return
	anim_actual = nombre
	anim.play(nombre, 0.2)
