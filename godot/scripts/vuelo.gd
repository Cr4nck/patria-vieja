extends Node3D
## Vuelos de aros: uno por zona, desde una cumbre hasta un lugar conocido (VUELOS en e2_movimiento.js).
## La primera vez que se pasan todos los aros de un vuelo hay premio; el mejor tiempo queda guardado.

var main
var _vuelos: Array = []
var _v = null           # el vuelo de la zona donde está el jugador
var _t := -1.0          # tiempo de vuelo; -1 si no ha partido
var _n := 0
var _reloj := 0.0


func iniciar(m) -> void:
	main = m
	var aro := TorusMesh.new()
	aro.inner_radius = 2.93
	aro.outer_radius = 3.27
	aro.rings = 36
	aro.ring_segments = 8
	var brillo := TorusMesh.new()
	brillo.inner_radius = 2.68
	brillo.outer_radius = 3.52
	brillo.rings = 36
	brillo.ring_segments = 6
	for d in Mundo.lugares.vuelos:
		var g := Node3D.new()
		g.visible = false
		add_child(g)
		var v := {"d": d, "g": g, "aros": []}
		for i in d.aros.size():
			var p := _v3(d.aros[i])
			var q := _v3(d.aros[i + 1] if i + 1 < d.aros.size() else d.fin)
			var a := Node3D.new()
			g.add_child(a)
			a.look_at_from_position(p, q)
			var echado := Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3.ZERO)
			Efectos._pieza(a, aro, Efectos.plano(0xffc93a), echado)
			Efectos._pieza(a, brillo, Efectos.plano(0xff8a2a, 0.28), echado)
			v.aros.append({"m": a, "p": p, "ok": false})
		_vuelos.append(v)


static func _v3(a: Array) -> Vector3:
	return Vector3(a[0], a[1], a[2])


## Al acercarse de frente a un aro, el poncho sube o baja solo un poco para pasar por el medio.
func ayuda(j):
	if _v == null or not _v.g.visible:
		return null
	for o in _v.aros:
		if o.ok:
			continue
		var q: Vector3 = o.p - j.global_position
		var d := Vector2(q.x, q.z).length()
		if d < 2 or d > 32 or (q.x * sin(j.mirada()) + q.z * cos(j.mirada())) / d < 0.8:
			continue
		return clampf((q.y - 1.0) / (d / maxf(6.0, j.velocidad())), -7.0, 2.2)
	return null


func _process(dt: float) -> void:
	var j = main.jugador
	if j == null:
		return
	_reloj += dt
	var p: Vector3 = j.global_position
	var zona := Mundo.zona_de(p.x, p.z)
	if _v == null or _v.d.zona != zona:
		if _v != null:
			_v.g.visible = false
			_reponer(_v)
		_v = null
		_t = -1.0
		_n = 0
		for v in _vuelos:
			if v.d.zona == zona:
				_v = v
		if _v == null:
			return
	_v.g.visible = p.y > _v.d.alto or _t >= 0 or j.planea
	if not _v.g.visible:
		return
	if _t >= 0:
		_t += dt
		if (j.pisa and _t > 1.0) or _t > 90.0:
			_fin(false)
	for i in _v.aros.size():
		var o: Dictionary = _v.aros[i]
		o.m.scale = Vector3.ONE * (maxf(0.01, o.m.scale.x - dt * 4.0) if o.ok else 1.0 + sin(_reloj * 3.0 + i) * 0.04)
		if o.ok or (j.pisa and not j.planea) or (p + Vector3.UP).distance_to(o.p) > 3.4:
			continue
		o.ok = true
		if _t < 0:
			_t = 0.0
			_n = 0
		_n += 1
		j.impulso = 1.1
		j.velocity.y = maxf(j.velocity.y, 0.6)
		main.combate.aliento = minf(100.0, main.combate.aliento + 14.0)
		main.sonido.aro(i)
		main.efectos.chispas(o.p, {"n": 20, "col": 0xffd84a, "v": 7.0, "g": -4.0, "life": 0.7, "size": 0.4})
		main.combate.numero(p + Vector3(0, 2.6, 0), "%d de %d" % [_n, _v.aros.size()], Color(1, 0.85, 0.3))
		if i == _v.aros.size() - 1:
			_fin(true)


func _reponer(v: Dictionary) -> void:
	for o in v.aros:
		o.ok = false
		o.m.scale = Vector3.ONE


func _fin(meta: bool) -> void:
	var v: Dictionary = _v
	var n := _n
	var t := _t
	_t = -1.0
	_n = 0
	get_tree().create_timer(1.5).timeout.connect(_reponer.bind(v))
	if not meta or n < 1:
		return
	var id: String = v.d.id
	var todos: bool = n == v.aros.size()
	var antes: float = Partida.vuelos_t.get(id, 0.0)
	var cola := ""
	if todos and (antes <= 0 or t < antes):
		Partida.vuelos_t[id] = snappedf(t, 0.01)
		cola = " · ¡tu mejor tiempo!"
	elif todos:
		cola = " · tu mejor: %.1f s" % antes
	main.ui.aviso(v.d.nombre if todos else v.d.llega, "%d de %d aros · %.1f s%s" % [n, v.aros.size(), t, cola])
	main.sonido.efecto("nivel")
	if todos and not Partida.vuelos.has(id):
		Partida.vuelos.append(id)
		Partida.reales += 60
		main.combate.ganar_xp(120)
		get_tree().create_timer(4.0).timeout.connect(func(): main.ui.aviso("Primera vez con todos los aros", "+60 reales y experiencia"))
	if todos:
		Partida.guardar()
