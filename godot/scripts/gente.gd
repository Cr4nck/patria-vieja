extends Node3D
## Vecinos que pasean por las calles, ida y vuelta por su camino (WALKERS en la web).

var main
var _l: Array[Dictionary] = []


func iniciar(m) -> void:
	main = m
	var caminos: Array = Datos.web().WALKERS
	var looks: Array = Datos.web().WALK_LOOKS
	for i in caminos.size():
		var c: Array = caminos[i]
		var look: Dictionary = c[2] if c.size() > 2 and c[2] else looks[i % looks.size()]
		var n := Node3D.new()
		n.visible = false
		add_child(n)
		_l.append({"n": n, "look": look, "anim": null, "a": Vector2(c[0][0], c[0][1]), "b": Vector2(c[1][0], c[1][1]), "t": randf(), "dir": 1.0 if randf() > 0.5 else -1.0, "vel": randf_range(1.3, 1.7)})


func _process(dt: float) -> void:
	if main.jugador == null:
		return
	var j: Vector3 = main.jugador.global_position
	var lim: float = main.distancia_personajes
	for w in _l:
		var largo: float = w.a.distance_to(w.b)
		w.t += w.dir * w.vel * dt / largo
		if w.t > 1.0 or w.t < 0.0:
			w.dir = -w.dir
			w.t = clampf(w.t, 0.0, 1.0)
		var d: Vector2 = (w.b - w.a) / largo * w.dir
		# cada sentido va por su lado de la calle
		var p: Vector2 = w.a.lerp(w.b, w.t) + Vector2(-d.y, d.x) * 1.5
		var cerca := Vector2(j.x, j.z).distance_to(p) < lim
		if cerca and w.anim == null:   # se arma recién cuando hace falta
			w.anim = main.poner_modelo(w.n, w.look)
			w.anim.play("Walking_A")
			w.anim.seek(randf())
		if w.n.visible != cerca:
			w.n.visible = cerca
			w.anim.process_mode = Node.PROCESS_MODE_INHERIT if cerca else Node.PROCESS_MODE_DISABLED
		if cerca:
			w.n.position = Vector3(p.x, Mundo.altura(p.x, p.y), p.y)
			w.n.rotation.y = atan2(d.x, d.y)
