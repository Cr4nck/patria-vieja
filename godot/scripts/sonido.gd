extends Node
## Música y sonidos sintetizados, sin archivos, como en la web (tone, pluck, kultrun, trutruka y audioTick en e_game.js):
## en Santiago una guitarra con acordes y melodía; en el Wallmapu el kultrun y la trutruka.
## También el río, el viento, los pájaros y los efectos (golpe, cofre, subir de nivel...).
## Cada sonido se genera una vez como AudioStreamWAV y después solo se reproduce.

const RATE := 22050

var main
var _cache := {}
var _musica: Array = []        # reproductores para la música
var _efectos: Array = []       # reproductores para los efectos
var _cola: Array = []          # [{t, s, vol, musica}] sonidos programados
var _ahora := 0.0
var _sig := 0.3                # cuándo toca el próximo pulso de música
var _pulso := 0
var _estilo := ""
var _rio: AudioStreamPlayer
var _viento: AudioStreamPlayer
var _pajaro := 2.0
var _rng := RandomNumberGenerator.new()


func iniciar(m) -> void:
	main = m
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in 10:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_musica.append(p)
	for i in 10:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_efectos.append(p)
	_rio = _ruido_en_bucle("rio", 0.6)
	_viento = _ruido_en_bucle("viento", 0.04)


# ---------------------------------------------------------------- síntesis

func _onda(tipo: String, fase: float) -> float:
	var x := fposmod(fase, 1.0)
	match tipo:
		"square":
			return 1.0 if x < 0.5 else -1.0
		"triangle":
			return 4.0 * absf(x - 0.5) - 1.0
		"sawtooth":
			return 2.0 * x - 1.0
	return sin(fase * TAU)


func _wav(d: PackedFloat32Array, bucle := false) -> AudioStreamWAV:
	var b := PackedByteArray()
	b.resize(d.size() * 2)
	for i in d.size():
		b.encode_s16(i * 2, int(clampf(d[i], -1.0, 1.0) * 32000.0))
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = RATE
	w.data = b
	if bucle:
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_end = d.size()
	return w


## Tono con caída exponencial y deslizamiento de frecuencia (tone en la web).
func _tono(f: float, dur: float, tipo := "sine", vol := 0.08, desliza := 0.0) -> AudioStreamWAV:
	var clave := "t%s_%s_%s_%s_%s" % [f, dur, tipo, vol, desliza]
	if _cache.has(clave):
		return _cache[clave]
	var n := int(dur * RATE)
	var d := PackedFloat32Array()
	d.resize(n)
	var k := log(vol / 0.0001) / dur
	var fase := 0.0
	var f2 := maxf(30.0, f + desliza)
	for i in n:
		var t := float(i) / RATE
		var fr := f * pow(f2 / f, t / dur) if desliza != 0.0 else f
		fase += fr / RATE
		d[i] = _onda(tipo, fase) * vol * exp(-k * t) * 4.0
	_cache[clave] = _wav(d)
	return _cache[clave]


## Cuerda pulsada con un filtro suave (pluck en la web).
func _cuerda(f: float, dur: float, vol: float, tipo := "triangle") -> AudioStreamWAV:
	var clave := "p%s_%s_%s_%s" % [f, dur, vol, tipo]
	if _cache.has(clave):
		return _cache[clave]
	var n := int((dur + 0.05) * RATE)
	var d := PackedFloat32Array()
	d.resize(n)
	var k := log(vol / 0.0001) / dur
	var a := 1.0 - exp(-TAU * 2200.0 / RATE)
	var y := 0.0
	for i in n:
		var t := float(i) / RATE
		var env := (t / 0.008) * vol if t < 0.008 else vol * exp(-k * (t - 0.008))
		y += (_onda(tipo, f * t) - y) * a
		d[i] = y * env * 4.0
	_cache[clave] = _wav(d)
	return _cache[clave]


## Kultrun: tambor mapuche, un golpe grave que baja de 95 a 48 Hz.
func _kultrun() -> AudioStreamWAV:
	if _cache.has("kultrun"):
		return _cache.kultrun
	var n := int(0.5 * RATE)
	var d := PackedFloat32Array()
	d.resize(n)
	var fase := 0.0
	var k := log(1.0 / 0.0001) / 0.45
	for i in n:
		var t := float(i) / RATE
		fase += (95.0 * pow(48.0 / 95.0, minf(t, 0.3) / 0.3)) / RATE
		var env := t / 0.005 if t < 0.005 else exp(-k * (t - 0.005))
		d[i] = sin(fase * TAU) * env
	_cache.kultrun = _wav(d)
	return _cache.kultrun


## Trutruka: trompeta larga mapuche, áspera y con una subida al empezar.
func _trutruka(f: float, dur: float) -> AudioStreamWAV:
	var clave := "tr%s_%s" % [f, dur]
	if _cache.has(clave):
		return _cache[clave]
	var n := int((dur + 0.05) * RATE)
	var d := PackedFloat32Array()
	d.resize(n)
	var a := 1.0 - exp(-TAU * f * 4.0 / RATE)
	var y := 0.0
	var fase := 0.0
	for i in n:
		var t := float(i) / RATE
		var fr := f * (0.94 + 0.06 * minf(t / 0.15, 1.0))
		fase += fr / RATE
		y += (_onda("sawtooth", fase) - y) * a
		var g := 0.035
		if t < 0.12:
			g = 0.035 * t / 0.12
		elif t > dur - 0.2:
			g = 0.035 * clampf((dur - t) / 0.2, 0, 1)
		d[i] = y * g * 4.0
	_cache[clave] = _wav(d)
	return _cache[clave]


func _ruido_en_bucle(tipo: String, vol: float) -> AudioStreamPlayer:
	var n := RATE * 2
	var d := PackedFloat32Array()
	d.resize(n)
	var b := 0.0
	var lp1 := 0.0
	var lp2 := 0.0
	var a1 := 1.0 - exp(-TAU * (900.0 if tipo == "rio" else 380.0) / RATE)
	var a2 := 1.0 - exp(-TAU * 450.0 / RATE)
	for i in n:
		b = b * 0.97 + _rng.randf_range(-1, 1) * 0.03
		var x := _rng.randf_range(-1, 1) * 0.5 + b * 4.0
		lp1 += (x - lp1) * a1
		lp2 += (x - lp2) * a2
		d[i] = (lp1 - lp2) * 1.5 if tipo == "rio" else lp1 * 0.8
	# que el final empalme con el inicio
	for i in 400:
		var t := i / 400.0
		d[n - 400 + i] = lerpf(d[n - 400 + i], d[i], t)
	var p := AudioStreamPlayer.new()
	p.stream = _wav(d, true)
	p.volume_db = -80
	add_child(p)
	p.play()
	return p


func _pajaro_wav(f: float) -> AudioStreamWAV:
	var clave := "b%d" % int(f)
	if _cache.has(clave):
		return _cache[clave]
	var n := int(0.15 * RATE)
	var d := PackedFloat32Array()
	d.resize(n)
	var fase := 0.0
	var k := log(1.0 / 0.0001) / 0.11
	for i in n:
		var t := float(i) / RATE
		fase += f * pow(1.3, minf(t, 0.08) / 0.08) / RATE
		var env := t / 0.01 if t < 0.01 else exp(-k * (t - 0.01))
		d[i] = sin(fase * TAU) * env * 0.05
	_cache[clave] = _wav(d)
	return _cache[clave]


# ---------------------------------------------------------------- reproducción

func _tocar(s: AudioStream, musica: bool, retraso := 0.0, db := 0.0) -> void:
	if musica and not Partida.musica:
		return
	if not musica and not Partida.sonidos:
		return
	if retraso > 0.0:
		_cola.append({"t": _ahora + retraso, "s": s, "musica": musica, "db": db})
		return
	var lista: Array = _musica if musica else _efectos
	var mejor: AudioStreamPlayer = lista[0]
	for p in lista:
		if not p.playing:
			mejor = p
			break
	mejor.stream = s
	mejor.volume_db = db + (-4.0 if musica else 0.0)
	mejor.play()


static func _nota(m: float) -> float:
	return 440.0 * pow(2.0, (m - 69.0) / 12.0)


## Efectos de sonido (SFX en la web).
func efecto(n: String) -> void:
	match n:
		"golpe":
			_tocar(_tono(220, 0.08, "square", 0.05, -120), false)
			_tocar(_tono(660, 0.05, "triangle", 0.04), false)
		"tajo":
			_tocar(_tono(500, 0.09, "sine", 0.03, -300), false)
		"ficha":
			_tocar(_tono(880, 0.08), false)
			_tocar(_tono(1320, 0.12), false, 0.07)
		"nivel":
			for i in 4:
				_tocar(_tono([523, 659, 784, 1046][i], 0.18, "triangle", 0.07), false, i * 0.09)
		"habilidad":
			_tocar(_tono(330, 0.3, "sawtooth", 0.04, 500), false)
		"especial":
			_tocar(_tono(196, 0.5, "sawtooth", 0.05, 400), false)
			_tocar(_tono(392, 0.6, "triangle", 0.05, 300), false)
		"curar":
			for i in 3:
				_tocar(_tono([660, 880, 990][i], 0.2, "sine", 0.05), false, i * 0.07)
		"picada":
			_tocar(_tono(85, 0.3, "sawtooth", 0.08, -45), false)
			_tocar(_tono(180, 0.16, "square", 0.05, -90), false)
		"dolor":
			_tocar(_tono(160, 0.15, "square", 0.05, -60), false)
		"cofre":
			for i in 5:
				_tocar(_tono([392, 523, 659, 784, 1046][i], 0.16, "triangle", 0.06), false, i * 0.08)


## Los aros del vuelo suben de nota uno tras otro.
func aro(i: int) -> void:
	_tocar(_tono(523.0 * pow(1.122, i), 0.16, "triangle", 0.07), false)
	_tocar(_tono(784.0 * pow(1.122, i), 0.2, "sine", 0.04), false)


## Un pulso de música; devuelve cuánto dura (schedBeat en la web).
func _pulso_musica(estilo: String) -> float:
	var k := _pulso
	_pulso += 1
	if estilo == "stgo":
		var compas := int(k / 3.0) % 8
		var b := k % 3
		var r: int = [50, 55, 57, 50, 55, 50, 57, 50][compas]
		if b == 0:
			_tocar(_cuerda(_nota(r - 12), 1.6, 0.06), true)
		else:
			for i in 3:
				_tocar(_cuerda(_nota(r + [0, 4, 7][i]), 0.8, 0.028), true, i * 0.018)
		if _rng.randf() < 0.55:
			var escala := [62, 64, 66, 69, 71, 74, 76]
			var del_acorde := escala.filter(func(n): return [(r + 12 - 62) % 12, (r + 16 - 62) % 12, (r + 19 - 62) % 12].has(posmod(n - 62, 12)))
			var mel: int = escala[_rng.randi() % escala.size()]
			if _rng.randf() < 0.6 and not del_acorde.is_empty():
				mel = del_acorde[_rng.randi() % del_acorde.size()]
			_tocar(_cuerda(_nota(mel), 1.1, 0.035, "sine"), true, 0.3 if _rng.randf() < 0.3 else 0.0)
		return 60.0 / 100.0
	var b2 := k % 4
	var compas2 := int(k / 4.0) % 8
	_tocar(_kultrun(), true, 0.0, linear_to_db(0.2 if b2 == 0 else (0.14 if b2 == 2 else 0.08)) + 6.0)
	if _rng.randf() < 0.25:
		_tocar(_kultrun(), true, 0.36, linear_to_db(0.05) + 6.0)
	if compas2 % 4 == 0 and b2 == 0:
		var st := 0.0
		for par in [[3, 0.7], [4, 0.7], [3, 0.5], [2, 1.4]]:
			_tocar(_trutruka(116.0 * par[0], par[1]), true, st)
			st += par[1]
	return 60.0 / 84.0


func _process(dt: float) -> void:
	if main == null or main.jugador == null:
		return
	_ahora += dt
	for c in _cola.duplicate():
		if c.t <= _ahora:
			_cola.erase(c)
			_tocar(c.s, c.musica, 0.0, c.db)
	var p: Vector3 = main.jugador.global_position
	var estilo := "sur" if p.z > 1500 else "stgo"
	if estilo != _estilo:
		_estilo = estilo
		_pulso = 0
		_sig = _ahora + 0.1
	if Partida.musica:
		while _sig < _ahora + 0.05:
			_sig += _pulso_musica(estilo)
	else:
		_sig = _ahora + 0.1
	# río, viento y pájaros
	var dr := absf(p.z - (Lugares.SZ - 228.0)) if estilo == "sur" else absf(p.z + 244.0)
	if p.z < -1500 and p.x > -1500:   # el Maule y el río Claro
		dr = maxf(0.0, minf(absf(p.z + 2848.0) - 25.0, absf(p.x + 222.0)))
	var vr := clampf(1.0 - dr / 70.0, 0, 1) * 0.5 if Partida.sonidos else 0.0
	var vv := (0.35 if estilo == "sur" else 0.2) if Partida.sonidos else 0.0
	_rio.volume_db = linear_to_db(maxf(vr, 0.0001))
	_viento.volume_db = linear_to_db(maxf(vv, 0.0001))
	_pajaro -= dt
	if _pajaro < 0 and Partida.sonidos:
		_pajaro = (1.5 if estilo == "sur" else 4.0) + _rng.randf() * 4.0
		var f := 2200.0 + floorf(_rng.randf() * 8) * 200.0
		for i in 2 + _rng.randi() % 3:
			_tocar(_pajaro_wav(f), false, i * 0.13, -6.0)
