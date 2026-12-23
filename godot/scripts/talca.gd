extends Node
## Talca, otoño de 1813: misión «La señal del Maule» y paso a Yerbas Buenas (e4_talca.js en la web).
## Partida.ta = {m: etapa, v: vecinos ya consultados}
## m: 0 sin empezar, 1 preguntar a tres vecinos, 2 rescatar las mulas, 3 encender la señal, 4 volver con Rosario,
##    5 cruzar el Maule, 6 terminada. Rosario, las mulas y la señal son inventadas.

const NOTICIAS := ["herrero_t", "lavandera_t", "vigia_t"]
const YERBAS := "https://cr4nck.github.io/patria-vieja/amigos/index.html?desde=talca"

var main
var _pira: Node3D


func iniciar(m) -> void:
	main = m
	_poner_pira()


func aqui() -> bool:
	var p: Vector3 = main.jugador.global_position
	return Mundo.zona_de(p.x, p.z) == "talca"


## Texto de la misión, solo mientras el jugador esté en Talca.
func objetivo() -> String:
	if not aqui() or Partida.ta.m > 5:
		return ""
	return ["Habla con Rosario, en la Plaza de Talca", "Pregunta por las mulas en Talca: %d/3" % Partida.ta.v.size(), "Rescata las mulas junto al río Claro",
		"Trepa el cerro y enciende la señal", "Vuelve con Rosario, en la Plaza de Talca", "Habla con el balsero del Maule"][Partida.ta.m]


func marca(id: String) -> bool:
	match Partida.ta.m:
		0, 4:
			return id == "rosario"
		1:
			return NOTICIAS.has(id) and not Partida.ta.v.has(id)
		5:
			return id == "balsero"
	return false


func meta():
	if objetivo() == "":
		return null
	var s: Dictionary = Mundo.lugares.sitios
	var de := func(id: String) -> Vector2:
		var d: Dictionary = main.historia._npc_d(id)
		return Vector2(d.pos[0], d.pos[1])
	match Partida.ta.m:
		1:
			var p := Vector2(main.jugador.global_position.x, main.jugador.global_position.z)
			var mejor = null
			for id in NOTICIAS:
				if not Partida.ta.v.has(id) and (mejor == null or p.distance_to(de.call(id)) < p.distance_to(mejor)):
					mejor = de.call(id)
			return mejor
		2:
			return Vector2(s.TASALTO.x, s.TASALTO.z)
		3:
			return Vector2(s.TCERRO.x, s.TCERRO.z)
		5:
			return de.call("balsero")
	return de.call("rosario")


func _sigue(m: int) -> void:
	Partida.ta.m = m
	_poner_pira()
	main.historia.refrescar()
	Partida.guardar()


# ---------------------------------------------------------------- las mulas y la señal

func _quedan() -> bool:
	return main.combate.rivales.any(func(r): return is_instance_valid(r) and r.get_meta("grupo", "") == "talca" and r.estado != "down")


func rivales() -> void:
	if Partida.ta.m != 2 or _quedan():
		return
	var a: Dictionary = Mundo.lugares.sitios.TASALTO
	for q in [[-3, -3, 5, "Cuatrero"], [4, -2, 5, "Cuatrero"], [-5, 4, 5, "Hondero"], [2, 5, 6, "Cuatrero", true]]:
		main.combate.aparecer(a.x + q[0], a.z + q[1], q[2], q[3], {"cabecilla": q.size() > 4}).set_meta("grupo", "talca")


func cayo() -> void:
	if Partida.ta.m != 2 or _quedan():
		return
	get_tree().create_timer(1.2).timeout.connect(func():
		if Partida.ta.m != 2:
			return
		Partida.reales += 60
		main.combate.ganar_xp(120)
		main.ui.aviso("¡Mulas a salvo!", "Ahora, avisa desde el cerro")
		_sigue(3))


## La pira de la cumbre se puede encender solo cuando toca.
func _poner_pira() -> void:
	if Partida.ta.m == 3 and _pira == null:
		var c: Dictionary = Mundo.lugares.sitios.TCERRO
		_pira = Node3D.new()
		_pira.set_meta("senal", 1)
		main.add_child(_pira)
		_pira.global_position = Vector3(c.x, Mundo.altura(c.x, c.z), c.z)
		main.npcs.append(_pira)
	elif Partida.ta.m != 3 and _pira != null:
		main.npcs.erase(_pira)
		_pira.queue_free()
		_pira = null


func encender() -> void:
	if Partida.ta.m != 3:
		return
	main.sonido.efecto("cofre")
	main.combate.ganar_xp(100)
	_sigue(4)
	main.ui.aviso("¡Señal encendida!", "Vuelve con Rosario. Desde aquí puedes planear hasta el pueblo.")


# ---------------------------------------------------------------- conversaciones

func hablar(d: Dictionary) -> void:
	var q: Dictionary = Partida.ta
	var di := func(lineas: Array, luego := Callable()): main.historia._dialogo(d, lineas, luego)
	if d.id == "rosario":
		match q.m:
			0:
				di.call(d.offer, func(): _sigue(1))
			1:
				di.call(["¿Preguntaste por mis mulas? Habla con el herrero, la lavandera del río Claro y el vigía del campamento. (%d/3)" % q.v.size()])
			2:
				di.call(["¿Las tienen junto al río Claro? ¡Corre, antes de que se las lleven!"])
			3:
				di.call(["¡Mis mulas volvieron solas a la posta! Falta la señal: la pira está arriba del cerro, al oriente."])
			4:
				di.call(d.done, _premio)
			_:
				di.call([d.after])
		return
	if q.m == 1 and NOTICIAS.has(d.id) and not q.v.has(d.id):
		di.call([d.noticia], func():
			q.v.append(d.id)
			main.sonido.efecto("ficha")
			if q.v.size() >= 3:
				_sigue(2)
				rivales()
				main.ui.aviso("Noticias de las mulas: 3/3", "Las tienen en las viñas del poniente, junto al río Claro")
			else:
				main.ui.aviso("Noticias de las mulas: %d/3" % q.v.size(), "")
				_sigue(1))
		return
	if d.id == "balsero" and q.m >= 5:
		di.call(["¡Volviste! ¿Cruzamos otra vez el Maule?"] if q.m == 6 else d.cruza, _cruzar)
		return
	di.call([d.say])


func _premio() -> void:
	Partida.reales += 120
	if not Partida.inv.has("manta_t"):
		Partida.inv.append("manta_t")
	main.combate.ganar_xp(200)
	main.sonido.efecto("nivel")
	_sigue(5)
	main.ui.mostrar_historia("Lo que pasó de verdad", "En 1813 no había camiones ni trenes. Los [b]arrieros[/b] llevaban la carga en tropas de mulas y unían Santiago con el sur, pasando por el Maule.\n\nEse otoño empezó la guerra. En abril, [b]José Miguel Carrera[/b] llegó a Talca y desde ahí preparó al ejército patriota.\n\n[color=#c8d0e0]Rosario, las mulas robadas y la señal del cerro son inventadas para el juego.[/color]\n\nGanaste la [b]Manta de arriero[/b] y 120 reales. Póntela en el inventario.", Callable(), "Los arrieros y el camino a Talca")


## Yerbas Buenas es una página aparte de la versión web: aquí se abre en el navegador.
## Desde Godot no se puede saber si la terminaste, así que el premio se da al cruzar la primera vez.
func _cruzar() -> void:
	main.trivia.elegir("La sorpresa de Yerbas Buenas", "Aventura de 5 a 8 minutos, solo o con amigos",
		"Es de noche, el 26 de abril de 1813. Una columna patriota cruzó el Maule para sorprender un campamento realista en Yerbas Buenas. Se abre en el navegador, y tu partida queda guardada aquí.",
		[["Cruzar a Yerbas Buenas", ""], ["Ahora no", ""]], -1, func(i):
			if i != 0:
				return
			if Partida.ta.m == 5:
				Partida.reales += 200
				main.combate.ganar_xp(300)
				_sigue(6)
				main.ui.aviso("¡Cruzaste el Maule!", "Yerbas Buenas · +200 reales")
			Partida.guardar()
			OS.shell_open(YERBAS))
