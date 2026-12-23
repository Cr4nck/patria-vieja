extends Node
## Misión «El parlamento de Arauco», verano de 1814, solo para el pueblo mapuche (d4_parlamento.js en la web).
## Se abre al terminar la historia principal (etapa 8). Partida.pa = {m: etapa, v: voces escuchadas, voto}
## m: 0 sin empezar, 1 escuchar cinco voces, 2 despejar el camino, 3 hablar en el parlamento, 4 volver con el lonko, 5 terminada.
## Las voces, los votos y la gente vienen de datos/web.json. Fuente: L. Enríquez, 2011 (ver la web).
## Reales: el parlamento, Gaínza, los acuerdos, el bastón y la medalla, Coñoepán aliado de los patriotas.
## Inventados: los diálogos, los mensajeros, los cuatreros y la decisión del lof.

const CORTE := Vector2(-40, Lugares.SZ + 156)   # donde los cuatreros cortan el camino a Arauco
const NOTICIA := ["Mari mari, {n}. Han pasado más de tres años. Es el verano de 1814, y al norte los patriotas y el ejército del rey están en guerra.",
	"El general Gaínza, jefe del ejército del rey, llama a los lonkos a un parlamento en el fuerte de Arauco. Los patriotas también buscan nuestro apoyo.",
	"Esta vez tú llevarás la palabra del lof. Pero antes hay que escuchar a todos: son cinco voces, y no piensan igual.",
	"Un buen werken no inventa: recuerda exactamente lo que cada uno dijo. Escucha con atención, porque en Arauco te lo van a preguntar."]

var main
var voces: Dictionary
var votos: Dictionary


func iniciar(m) -> void:
	main = m
	voces = Datos.web().VOCES
	votos = Datos.web().VOTOS


func activa() -> bool:
	return Partida.bando == "mapuche" and Partida.etapa == 8 and Partida.pa.m < 5


## ¿Tiene que estar esta persona en el mapa ahora?
func toca(d: Dictionary) -> bool:
	return Partida.bando == "mapuche" and Partida.etapa == 8 and d.pam.any(func(m): return int(m) == Partida.pa.m)


func _gente() -> void:
	for d in Datos.web().NPCS:
		if not d.has("pam"):
			continue
		var hay: bool = main.historia.npcs.has(d.id)
		if toca(d) and not hay:
			main.historia._poner_npc(d)
		elif hay and not toca(d):
			main.historia._quitar_npc(d.id)


func _etapa(m: int) -> void:
	Partida.pa.m = m
	_gente()
	if m == 2:
		rivales()
	main.historia.refrescar()
	Partida.guardar()


func objetivo() -> String:
	return ["Habla con el lonko: hay noticias del norte", "Escucha las cinco voces (%d/5)" % Partida.pa.v.size(), "Despeja el camino a Arauco",
		"Habla con el werken, en el parlamento de Arauco", "Vuelve con el lonko, en el centro del lof"][Partida.pa.m]


func marca(id: String) -> bool:
	if not activa():
		return false
	match Partida.pa.m:
		0, 4:
			return id == "lonko"
		1:
			return voces.has(id) and not Partida.pa.v.has(id)
		3:
			return id == "werken_p"
	return false


## Hacia dónde ir, o null si la misión no está en marcha.
func meta():
	if not activa():
		return null
	var de := func(id: String) -> Vector2:
		var d: Dictionary = main.historia._npc_d(id)
		return Vector2(d.pos[0], d.pos[1])
	match Partida.pa.m:
		2:
			return CORTE
		3:
			return de.call("werken_p")
		1:
			var p := Vector2(main.jugador.global_position.x, main.jugador.global_position.z)
			var mejor = null
			for id in voces:
				if not Partida.pa.v.has(id) and (mejor == null or p.distance_to(de.call(id)) < p.distance_to(mejor)):
					mejor = de.call(id)
			return mejor
	return de.call("lonko")


# ---------------------------------------------------------------- el camino cortado

func _quedan() -> bool:
	return main.combate.rivales.any(func(r): return is_instance_valid(r) and r.get_meta("grupo", "") == "pa" and r.estado != "down")


## Los cuatreros tienen el nivel del equipo.
func rivales() -> void:
	if not activa() or Partida.pa.m != 2 or _quedan():
		return
	var l := clampi(main.combate.nivel_equipo(), 5, 14)
	for q in [[-3, -3, l, "Cuatrero"], [4, -2, l, "Cuatrero"], [-5, 4, l - 1, "Hondero"], [5, 4, l - 1, "Hondero"], [0, 3, l, "Cuatrero", true]]:
		main.combate.aparecer(CORTE.x + q[0], CORTE.y + q[1], q[2], q[3], {"cabecilla": q.size() > 4}).set_meta("grupo", "pa")


func cayo() -> void:
	if Partida.pa.m != 2 or _quedan():
		return
	get_tree().create_timer(1.2).timeout.connect(func():
		if not activa() or Partida.pa.m != 2:
			return
		Partida.reales += 60
		main.combate.ganar_xp(150)
		main.sonido.efecto("nivel")
		main.ui.aviso("¡Camino libre!", "Sigue hasta el fuerte de Arauco")
		_etapa(3))


# ---------------------------------------------------------------- conversaciones

## Varias personas hablan por turnos: [[nombre, texto], …]
func _escena(turnos: Array, fin: Callable) -> void:
	main.ui.abrir_dialogo(turnos[0][0], [turnos[0][1]], func():
		if turnos.size() > 1:
			_escena(turnos.slice(1), fin)
		else:
			fin.call())


## Devuelve true si la misión se hizo cargo de la conversación.
func hablar(d: Dictionary) -> bool:
	if not activa():
		return false
	var q: Dictionary = Partida.pa
	var di := func(lineas: Array, luego := Callable()): main.historia._dialogo(d, lineas, luego)
	if d.id == "lonko":
		match q.m:
			0:
				di.call(NOTICIA, func():
					_etapa(1)
					main.ui.aviso("Misión nueva", "El parlamento de Arauco"))
			4:
				di.call(["Volviste, {n}. El werken ya me contó: hablaste claro y sin inventar nada.", votos.get(q.voto, votos.aparte).fin,
					"La tejedora hizo este makuñ para ti. Lo lleva quien sabe escuchar."], func():
					Partida.reales += 150
					if not Partida.inv.has("makun_p"):
						Partida.inv.append("makun_p")
					main.combate.ganar_xp(300)
					main.sonido.efecto("nivel")
					_etapa(5)
					main.ui.aviso("¡Misión cumplida!", "Ganaste el Makuñ del parlamento y 150 reales. Póntelo en el inventario."))
			1:
				di.call(["Todavía faltan voces por escuchar (%d/5). Búscalas en el mapa." % q.v.size()])
			2:
				di.call(["Unos cuatreros cortaron el camino a Arauco, al sur del lof. ¡Que se rindan!"])
			_:
				di.call(["Te esperan en Arauco, al suroeste. Lleva bien nuestra palabra."])
		return true
	if q.m == 1 and voces.has(d.id):
		var nueva: bool = not q.v.has(d.id)
		di.call(voces[d.id].d, func():
			if not nueva:
				return
			q.v.append(d.id)
			main.sonido.efecto("ficha")
			if q.v.size() >= 5:
				_etapa(2)
				main.ui.aviso("Ya escuchaste a todos", "Unos cuatreros cortan el camino a Arauco")
			else:
				main.ui.aviso("Voces escuchadas: %d/5" % q.v.size(), "")
				main.historia.refrescar()
				Partida.guardar())
		return true
	if d.id == "werken_p":
		di.call(["¡Llegaste, {n}! Los lonkos ya están reunidos. Lo que se dice en un parlamento se guarda en la memoria.",
			"Antes de entrar, muéstrame que recuerdas bien. ¿Quién dijo cada cosa?"], func():
			var ids: Array = voces.keys()
			ids.shuffle()
			_memoria(ids.slice(0, 3), 0, 0))
		return true
	if d.has("antes") and q.m == 3:
		di.call([d.antes])
		return true
	return false


## La memoria del werken: tres frases al azar, ¿quién la dijo?
func _memoria(ids: Array, k: int, bien: int) -> void:
	if k >= ids.size():
		Partida.reales += bien * 20
		if bien > 0:
			main.combate.ganar_xp(bien * 40)
		Partida.guardar()
		_voto(bien)
		return
	var otras: Array = voces.keys().filter(func(o): return o != ids[k])
	otras.shuffle()
	var ops: Array = [ids[k]] + otras.slice(0, 2)
	ops.shuffle()
	var buena := ops.find(ids[k])
	main.trivia.elegir("La memoria del werken", "Palabra %d de 3 · ¿Quién dijo esto?" % (k + 1), "«%s»" % voces[ids[k]].f,
		ops.map(func(o): return [voces[o].quien, ""]), buena, func(i): _memoria(ids, k + 1, bien + (1 if i == buena else 0)))


## La decisión: no hay una respuesta correcta.
func _voto(bien: int) -> void:
	var ks: Array = votos.keys()
	main.trivia.elegir("La palabra del lof", "Recordaste todo, palabra por palabra" if bien == 3 else "Recordaste %d de 3" % bien,
		"¿Qué dirás en el parlamento? No hay una respuesta correcta.", ks.map(func(k): return [votos[k].t, votos[k].d]), -1, func(i):
			Partida.pa.voto = ks[i]
			Partida.guardar()
			main.sonido.efecto("cofre")
			_parlamento())


func _parlamento() -> void:
	# entra al círculo, frente al general
	var a: Dictionary = Mundo.lugares.sitios.ARAUCO
	var j = main.jugador
	j.global_position = Vector3(a.x, Mundo.suelo(a.x, a.z - 2.5), a.z - 2.5)
	j.velocity = Vector3.ZERO
	j.modelo.rotation.y = 0.0
	j.yaw = PI + 0.25
	_escena([["General Gabino Gaínza", "Lonkos, les hablo en nombre del rey Fernando VII. Vengo a confirmar los acuerdos que hicieron nuestros antepasados en los parlamentos."],
		["El capitán de amigos", "(Repite cada frase en mapudungun. Los lonkos escuchan en silencio hasta el final.)"],
		["El lonko de la costa", "Esos acuerdos los conocemos bien. Si el rey los respeta, mi gente los respeta también."],
		[Partida.nombre, votos[Partida.pa.voto].yo],
		["El lonko de los llanos", "Se escuchó la palabra de tu lof. Cada uno habla por su gente, y nadie habla por todos."],
		["General Gabino Gaínza", "El virrey del Perú manda estos regalos a los lonkos: un bastón de mando y una medalla con la imagen del rey."]], func():
			main.combate.ganar_xp(250)
			main.sonido.efecto("nivel")
			_etapa(4)
			_verdad())


func _verdad() -> void:
	var t := "En febrero de 1814 el general realista [b]Gabino Gaínza[/b] se reunió con lonkos en el fuerte de Arauco. Ahí confirmó los acuerdos anteriores, y ellos recibieron [b]un bastón de mando y una medalla de Fernando VII[/b]. Muchos mapuche apoyaron entonces al rey.\n\n[b]¿Por qué?[/b] Los parlamentos con España tenían más de 150 años, y los realistas prometían mantener su libertad. Los patriotas también hicieron parlamentos, entre 1811 y 1813. Admiraban a los mapuche, pero querían que todos vivieran bajo un mismo gobierno.\n\n[b]No todos pensaban igual.[/b] Venancio Coñoepán, por ejemplo, fue aliado de los patriotas."
	if Partida.pa.voto != "rey":
		t += "\n\nTu lof eligió otro camino que los lonkos que pactaron ese día."
	t += "\n\n[color=#c8d0e0]Los diálogos, los mensajeros, los cuatreros y la decisión de tu lof son inventados. El fuerte de verdad está más lejos, junto al mar. Casi todo lo que se sabe lo escribieron españoles y criollos: a los historiadores todavía les falta estudiar mejor la mirada mapuche.\n\nFuente principal: Lucrecia Enríquez, «La república chilena ante la cuestión indígena (1810-1830)», 2011.[/color]"
	main.ui.mostrar_historia("Lo que pasó de verdad", t, func(): main.ui.aviso("Vuelve con el lonko del lof", ""), "El parlamento de Arauco, febrero de 1814")
