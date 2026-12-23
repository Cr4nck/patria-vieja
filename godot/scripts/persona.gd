class_name Persona
extends Node3D
## Un personaje del juego en estilo liso, igual que en la web. "look" puede ser:
##   {"persona": "npc_ramon"}  uno ya armado, de personajes/lista.json (vecinos, rivales, jefes y mitos)
##   {"bando", "clase", "genero", "ap", "arma", "fino", "escudo", "armadura"}  un jugador, que se viste con Vestuario
## Se mueve con el AnimationPlayer que devuelve crear(); las animaciones ya traen los brazos, el arco y las posturas.


static var _tipos: Tipos
static var _lista: Dictionary
static var _pieles := {}
static var _mats := {}
static var _mat_sol: ShaderMaterial
static var _vacias: AnimationLibrary

var malla: MeshInstance3D
var oscura: MeshInstance3D      # la misma forma, pero solo la mira la cámara de sombras
var huesos: Skeleton3D
var anim: AnimationPlayer
var alto := 1.75
var tipo := "nada"
var _mito: ShaderMaterial
var _mito_sol: ShaderMaterial
var _e := Vector4(randf() * 9.0, 0, 0, 0)
var _ta := 9.0
var _ult := ""


static func tipos() -> Tipos:
	if _tipos == null:
		_tipos = load("res://personajes/tipos.res")
	return _tipos


static func lista() -> Dictionary:
	if _lista.is_empty():
		_lista = JSON.parse_string(FileAccess.get_file_as_string("res://personajes/lista.json"))
	return _lista


static func existe(k: String) -> bool:
	return lista().personajes.has(k)


## Cuánto mide el personaje, para poner su nombre encima.
static func alto_de(look: Dictionary) -> float:
	if look.has("persona"):
		return float(lista().personajes.get(look.persona, {"h": 1.75}).h)
	return Vestuario.receta(look).h


static func crear(padre: Node3D, look: Dictionary) -> AnimationPlayer:
	var p := Persona.new()
	padre.add_child(p)
	p._armar(look)
	return p.anim


## Tipo de animaciones según lo que lleva en las manos (tipoDe en personajes.js).
static func tipo_de(arma: String, escudo: String) -> String:
	match arma:
		"bow":
			return "arco"
		"bolas", "honda":
			return arma
	var t: String = {"sword": "filo", "axe": "filo", "lance": "palo", "stick": "palo", "staff": "palo", "halberd": "palo"}.get(arma, "nada")
	return t + ("_escudo" if escudo != "" else "")


func _armar(look: Dictionary) -> void:
	malla = MeshInstance3D.new()
	malla.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var cara: Texture2D
	if look.has("persona"):
		var d: Dictionary = lista().personajes.get(look.persona, lista().personajes.paseo_1)
		alto = d.h
		tipo = d.tipo
		scale = Vector3.ONE * float(d.esc)
		malla.mesh = load("res://personajes/m/%s.res" % d.malla)
		if d.mito != "" and d.mito != "cherufe":
			_mito = ShaderMaterial.new()
			_mito.shader = load("res://shaders/mito_%s.gdshader" % d.mito)
			malla.material_override = _mito
			malla.custom_aabb = AABB(Vector3(-2.5, -0.5, -2.5), Vector3(5, 5, 5))
			add_child(malla)
			_mito_sol = ShaderMaterial.new()
			_mito_sol.shader = load("res://shaders/mito_%s_sol.gdshader" % d.mito)
			_poner_oscura(self, _mito_sol)
			anim = AnimationPlayer.new()   # sin huesos: solo cuenta el tiempo de cada movimiento
			anim.name = "AnimationPlayer"
			add_child(anim)
			anim.add_animation_library("", _solo_tiempos())
			set_process(true)
			return
		if d.cara >= 0:
			cara = load("res://personajes/c/%d.webp" % int(d.cara))
	else:
		var r := Vestuario.receta(look)
		alto = r.h
		tipo = tipo_de(look.get("arma", ""), look.get("escudo", ""))
		scale = Vector3.ONE * float(r.h) / 2.3
		malla.mesh = Vestuario.malla(r)
		cara = Rostro.textura(r.cara)
	set_process(false)
	huesos = _esqueleto(tipo)
	add_child(huesos)
	malla.material_override = _material(cara)
	malla.skin = _piel(tipo)
	huesos.add_child(malla)
	malla.skeleton = NodePath("..")
	malla.custom_aabb = AABB(Vector3(-1.6, -0.6, -1.6), Vector3(3.2, 4.0, 3.2))
	if _mat_sol == null:
		_mat_sol = ShaderMaterial.new()
		_mat_sol.shader = load("res://shaders/sombra.gdshader")
	_poner_oscura(huesos, _mat_sol)
	anim = AnimationPlayer.new()
	anim.name = "AnimationPlayer"
	add_child(anim)
	anim.add_animation_library("", tipos().libs[tipo])


## La malla que hace sombra va aparte: el navegador no deja leer el mapa de sombras mientras se dibuja en él,
## y el material que se ve lo lee.
func _poner_oscura(padre: Node3D, mat: ShaderMaterial) -> void:
	oscura = MeshInstance3D.new()
	oscura.layers = Mundo.CAPA_SOMBRA
	oscura.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	oscura.mesh = malla.mesh
	oscura.skin = malla.skin
	oscura.material_override = mat
	oscura.custom_aabb = malla.custom_aabb
	padre.add_child(oscura)
	if padre == huesos:
		oscura.skeleton = NodePath("..")


static func _material(cara: Texture2D) -> ShaderMaterial:
	if not _mats.has(cara):
		if _mats.size() > 120:
			_mats.clear()
		var m := ShaderMaterial.new()
		m.shader = load("res://shaders/persona.gdshader")
		m.set_shader_parameter("cara", cara)
		_mats[cara] = m
	return _mats[cara]


static func _esqueleto(t: String) -> Skeleton3D:
	var r := tipos()
	var s := Skeleton3D.new()
	s.name = "E"
	for i in r.nombres[t].size():
		s.add_bone(r.nombres[t][i])
		var p: int = r.padres[t][i]
		s.set_bone_parent(i, p)
		var l: Transform3D = r.nace[t][i] if p < 0 else r.nace[t][p].affine_inverse() * r.nace[t][i]
		s.set_bone_rest(i, l)
		s.set_bone_pose(i, l)
	return s


## Las mismas animaciones, vacías: guardan el nombre y la duración.
static func _solo_tiempos() -> AnimationLibrary:
	if _vacias == null:
		_vacias = AnimationLibrary.new()
		var l: AnimationLibrary = tipos().libs.nada
		for n in l.get_animation_list():
			var a := Animation.new()
			a.length = l.get_animation(n).length
			a.loop_mode = l.get_animation(n).loop_mode
			_vacias.add_animation(n, a)
	return _vacias


static func _piel(t: String) -> Skin:
	if not _pieles.has(t):
		var k := Skin.new()
		for i in tipos().nace[t].size():
			k.add_bind(i, tipos().nace[t][i].affine_inverse())
		_pieles[t] = k
	return _pieles[t]


## Dónde está un hueso en el mundo (la mano, la cabeza...).
func hueso(n: String) -> Transform3D:
	if huesos == null:
		return global_transform.translated_local(Vector3(0, 1.4, 0))
	return huesos.global_transform * huesos.get_bone_global_pose(huesos.find_bone(n))


## Los mitos no tienen huesos: su forma se mueve según lo que están haciendo.
func _process(dt: float) -> void:
	var n := anim.current_animation
	_e.x += dt
	if n != _ult:
		_ult = n
		if "Attack" in n or "Throw" in n or "Spell" in n:
			_ta = 0.0
	_ta += dt
	_e.y = move_toward(_e.y, _e.y + (float("Walk" in n or "Run" in n) - _e.y) * minf(1.0, dt * 8.0), 1.0)
	_e.z += (float(_ta < 0.45) - _e.z) * minf(1.0, dt * (11.0 if _ta < 0.45 else 6.0))
	_e.w += (float("Sit" in n) - _e.w) * minf(1.0, dt * 4.0)
	_mito.set_shader_parameter("e", _e)
	_mito_sol.set_shader_parameter("e", _e)
