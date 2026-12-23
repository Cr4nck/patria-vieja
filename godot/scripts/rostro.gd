class_name Rostro
## Pinta la cara del jugador igual que dibujarCabeza (web/parts/c7_liso.js): ojos, cejas, nariz, boca y detalles.
## Se escribe como dibujo SVG y Godot lo convierte en imagen, así cada combinación se arma al momento.

const LADO := 512
const OJO := [[1, 0.93, 0, 1], [1.14, 1.16, 0, 1.12], [0.86, 0.82, 0, 0.92], [1.08, 0.7, 0.1, 0.96], [1.04, 1, 0.13, 1.02], [1.04, 0.88, -0.14, 1]]
const CEJA := [[1, 1, 0, 0], [1.08, 1.5, 0, 0], [0.98, 0.55, 0, 0.004], [1, 0.85, 0.05, 0.014], [1.04, 1.25, -0.24, -0.004]]
const NARIZ := [[0.046, 0.158], [0.036, 0.16], [0.062, 0.156], [0.04, 0.15], [0.038, 0.166]]

static var _hechas := {}
static var _s: PackedStringArray
static var _d: PackedStringArray


## Mezcla dos colores como la web (en luz lineal) y lo escribe como #rrggbb.
static func _mez(a: int, b: int, t: float) -> String:
	return "#" + _lin(a).lerp(_lin(b), t).linear_to_srgb().to_html(false)


static func _lin(c: int) -> Color:
	return Color.hex((c << 8) | 0xff).srgb_to_linear()


static func _hx(c: int) -> String:
	return "#%06x" % c


## Mancha suave ovalada.
static func _mancha(x: float, y: float, rx: float, ry: float, col: String, a: float) -> void:
	var id := "m%d" % _d.size()
	_d.append('<radialGradient id="%s" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1"><stop offset="0" stop-color="%s" stop-opacity="%.3f"/><stop offset="0.5" stop-color="%s" stop-opacity="%.3f"/><stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient>' % [id, col, a, col, a * 0.55, col])
	_s.append('<g transform="matrix(%.5f 0 0 %.5f %.5f %.5f)"><circle cx="0" cy="0" r="1" fill="url(#%s)"/></g>' % [rx, ry, x, y, id])


static func _f(v: Array) -> String:
	var r := PackedStringArray()
	for x in v:
		r.append(x if x is String else "%.5f" % x)
	return " ".join(r)


static func _linea(col: String, w: float, p: Array) -> void:
	_s.append('<path d="%s" fill="none" stroke="%s" stroke-width="%.5f" stroke-linecap="round" stroke-linejoin="round"/>' % [_f(p), col, w])


static func _forma(col: String, p: Array, op := 1.0) -> void:
	_s.append('<path d="%s Z" fill="%s" fill-opacity="%.3f"/>' % [_f(p), col, op])


static func _punto(x: float, y: float, rx: float, ry: float, col: String, op := 1.0, giro := 0.0) -> void:
	_s.append('<ellipse cx="0" cy="0" rx="%.5f" ry="%.5f" fill="%s" fill-opacity="%.3f" transform="matrix(%.5f %.5f %.5f %.5f %.5f %.5f)"/>' % [rx, ry, col, op, cos(giro), sin(giro), -sin(giro), cos(giro), x, y])


## C: {piel, pelo, ojos (0xRRGGBB), j ojos, q cejas, n nariz, m boca, d detalle, mujer, ms}
static func textura(C: Dictionary) -> Texture2D:
	var clave := str(C)
	if _hechas.has(clave):
		return _hechas[clave]
	var im := Image.new()
	im.load_svg_from_string(svg(C))
	im.convert(Image.FORMAT_RGB8)
	im.generate_mipmaps()
	if _hechas.size() > 60:
		_hechas.clear()
	_hechas[clave] = ImageTexture.create_from_image(im)
	return _hechas[clave]


static func svg(C: Dictionary) -> String:
	_s = PackedStringArray()
	_d = PackedStringArray()
	var piel: int = C.piel
	var pelo: int = C.pelo
	var ojos: int = C.ojos
	var f: bool = C.get("mujer", 0) == 1
	var k := LADO / 0.64
	var som := _mez(piel, 0x7a3418, 0.42)
	var osc := _mez(piel, 0x4a1c10, 0.72)
	var lab := _mez(piel, 0xb8323e, 0.62) if f else "#8c3f38"
	var ny: float = NARIZ[C.n][1] - 0.158
	var na: float = NARIZ[C.n][0] / 0.046
	for s in [-1, 1]:
		_mancha(s * 0.142, 0.13, 0.055, 0.04, "#e0604a", 0.62 if C.d == 4 else 0.26)
	_mancha(0, 0.15 + ny, 0.05, 0.03, "#d8624a", 0.18)
	_mancha(0, 0.128 + ny, 0.05 * na, 0.016, som, 0.6)
	for s in [-1, 1]:
		_punto(s * 0.0185 * na, 0.1335 + ny, 0.0085, 0.0042, osc, 0.75, s * 0.35)
	var y0 := 0.158 + ny
	_forma(som, ["M", 0.016, 0.262, "C", 0.02, 0.22, 0.022, y0 + 0.03, 0.036 * na, y0 - 0.004, "C", 0.03 * na, y0 - 0.02, 0.02, y0 - 0.012, 0.016, y0 + 0.006, "C", 0.012, 0.21, 0.011, 0.23, 0.016, 0.262], 0.5)
	for s in [-1, 1]:
		_linea(osc, 0.0042, ["M", s * 0.034 * na, y0 + 0.008, "Q", s * 0.045 * na, y0 - 0.012, s * 0.031 * na, y0 - 0.021])
	_mancha(-0.004, y0 + 0.012, 0.016, 0.013, "#ffffff", 0.5)
	_mancha(-0.004, 0.215, 0.007, 0.04, "#ffffff", 0.22)
	var O: Array = OJO[C.j]
	var E: Array = CEJA[C.q]
	var forma := ["M", -0.047, -0.008, "C", -0.034, 0.036, 0.022, 0.045, 0.05, 0.005, "C", 0.036, -0.026, -0.02, -0.034, -0.047, -0.008]
	_d.append('<clipPath id="ojo"><path d="%s Z"/></clipPath>' % _f(forma))
	_d.append('<radialGradient id="iris" gradientUnits="userSpaceOnUse" cx="0" cy="0.002" r="0.033" fx="0" fy="-0.004"><stop offset="0.1" stop-color="%s"/><stop offset="0.7" stop-color="%s"/><stop offset="1" stop-color="%s"/></radialGradient>' % [_mez(ojos, 0xe0a868, 0.4), _hx(ojos), _mez(ojos, 0, 0.6)])
	for s in [-1, 1]:
		_s.append('<g transform="matrix(%.5f 0 0 %.5f %.5f 0.232)">' % [s * O[0] * 1.02, O[1], s * 0.094])
		_mancha(0, 0.006, 0.066, 0.056, som, 0.3)
		_s.append('<g transform="rotate(%.3f)">' % rad_to_deg(O[2]))
		_forma("#fffdf8", forma)
		_s.append('<g clip-path="url(#ojo)"><g transform="scale(%.5f %.5f)"><circle cx="0" cy="0.003" r="0.032" fill="url(#iris)"/><circle cx="0" cy="0.003" r="0.0165" fill="#120a08"/></g><ellipse cx="0" cy="0.04" rx="0.06" ry="0.02" fill="#28100a" fill-opacity="0.28"/></g>' % [O[3] / float(O[0]), O[3] / float(O[1])])
		_punto(-s * 0.011, 0.015, 0.0088, 0.0088, "#ffffff")
		_punto(s * 0.012, -0.009, 0.0045, 0.0045, "#ffffff", 0.75)
		_forma("#1c100d", ["M", -0.049, -0.01, "C", -0.036, 0.038, 0.022, 0.047, 0.052, 0.004, "L", 0.066 if f else 0.057, 0.02 if f else 0.011, "C", 0.028, 0.064 if f else 0.058, -0.038, 0.05, -0.049, -0.01])
		if f:
			for q in [[0.042, 0.022, 0.017], [0.028, 0.036, 0.013]]:
				_linea("#1c100d", 0.005, ["M", q[0], q[1], "L", q[0] + q[2], q[1] + q[2] * 0.8])
		_linea(som, 0.0035, ["M", -0.03, -0.0265, "Q", 0.006, -0.036, 0.037, -0.016])
		_s.append("</g></g>")
		_s.append('<g transform="matrix(%.5f 0 0 1 %.5f %.5f) rotate(%.3f)">' % [s * E[0], s * 0.097, 0.302 + (0.01 if C.j == 1 else 0.0), rad_to_deg(E[2])])
		var t: float = E[1] * (0.74 if f else 1.0)
		var u: float = E[3]
		_forma(_mez(pelo, 0, 0.15), ["M", -0.055, -0.004 * t, "C", -0.05, 0.02 * t + u * 0.5, -0.01, 0.028 * t + u, 0.03, 0.021 * t + u, "Q", 0.054, 0.014 * t + u * 0.6, 0.068, -0.01, "Q", 0.042, -0.003 * t + u, 0.016, -0.006 * t + u,
			"C", -0.012, -0.006 * t + u, -0.034, -0.01 * t + u * 0.5, -0.047, -0.016 * t, "Q", -0.057, -0.015 * t, -0.055, -0.004 * t])
		var claro := _mez(pelo, 0xc09070, 0.07)
		for i in 7:
			var x := -0.04 + i * 0.014
			_linea(claro, 0.0022, ["M", x, -0.006 * t + u * 0.6, "L", x + 0.013, 0.013 * t + u * 0.8 - i * 0.0008])
		_s.append("</g>")
	_boca(C, f, piel, som, lab)
	if C.d == 1:   # pecas
		for p in [[0.075, 0.158], [0.1, 0.168], [0.125, 0.158], [0.09, 0.143], [0.115, 0.14], [0.14, 0.147], [0.05, 0.165]]:
			for s in [-1, 1]:
				_punto(s * p[0] + (0.003 if s > 0 else 0.0), p[1] + (0.0 if s > 0 else 0.002), 0.0052, 0.0052, _mez(piel, 0x8a3c18, 0.55), 0.9)
	elif C.d == 2:   # lunar
		_punto(0.082, 0.112, 0.0072, 0.0072, "#3a1f18")
	elif C.d == 3:   # cicatriz
		_linea(_mez(piel, 0xa03028, 0.55), 0.0085, ["M", -0.158, 0.172, "L", -0.108, 0.112])
		for t in [0.3, 0.65]:
			_linea(_mez(piel, 0xa03028, 0.5), 0.005, ["M", -0.158 + 0.05 * t - 0.011, 0.172 - 0.06 * t - 0.009, "L", -0.158 + 0.05 * t + 0.011, 0.172 - 0.06 * t + 0.009])
	return '<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d"><defs>%s</defs><rect width="%d" height="%d" fill="%s"/><g transform="matrix(%.4f 0 0 %.4f %.4f %.4f)">%s</g></svg>' % [
		LADO, LADO, LADO, LADO, "".join(_d), LADO, LADO, _hx(piel), k, -k, LADO / 2.0, LADO - 0.04 * k, "".join(_s)]


static func _boca(C: Dictionary, f: bool, piel: int, som: String, lab: String) -> void:
	var m: int = C.m
	var ms := float(C.get("ms", 1.0))
	_s.append('<g transform="matrix(%.4f 0 0 %.4f 0 0.088)">' % [ms, ms])
	_mancha(0, -0.05, 0.04, 0.011, som, 0.45)
	if m == 5:   # sonrisa abierta
		var B := ["M", -0.07, 0.016, "C", -0.04, 0.004, 0.04, 0.004, 0.07, 0.016, "C", 0.056, -0.03, 0.026, -0.039, 0, -0.039, "C", -0.026, -0.039, -0.056, -0.03, -0.07, 0.016]
		_d.append('<clipPath id="boca"><path d="%s Z"/></clipPath>' % _f(B))
		_forma("#7a2a2c", B)
		_s.append('<g clip-path="url(#boca)">')
		_forma("#fffaf0", ["M", -0.08, 0.03, "L", 0.08, 0.03, "L", 0.066, 0.002, "C", 0.04, -0.027, -0.04, -0.027, -0.066, 0.002])
		_punto(0, -0.043, 0.03, 0.012, "#d9686a")
		for i in range(-3, 4):
			_s.append('<path d="M %.5f 0.02 L %.5f -0.02" fill="none" stroke="#96786e" stroke-opacity="0.3" stroke-width="0.0016"/>' % [i * 0.0155, i * 0.0148])
		_s.append("</g>")
		_linea(lab, 0.0075 if f else 0.0055, B + ["Z"])
	else:
		var q: Array = [[0.04, -0.011, 0.006], [0.056, -0.022, 0.0065], [0.042, 0.007, 0.006], [0.026, -0.006, 0.006], [0.042, -0.01, 0.006]][m]
		var w: float = q[0]
		var cu: float = q[1]
		if m == 4 or f:
			var G := 1.25 if m == 4 else 0.9
			_forma(_mez(piel, 0xa8483c, 0.55) if m == 4 and not f else lab, ["M", -w, 0, "C", -w * 0.5, cu * 0.3 + 0.011 * G, -w * 0.15, cu + 0.018 * G, 0, cu * 0.7 + 0.011 * G,
				"C", w * 0.15, cu + 0.018 * G, w * 0.5, cu * 0.3 + 0.011 * G, w, 0, "C", w * 0.5, cu * 1.6 - 0.016 * G, -w * 0.5, cu * 1.6 - 0.016 * G, -w, 0])
		_linea("#6e2628" if m == 4 or f else lab, q[2], ["M", -w, 0, "Q", 0, cu * 2, w, 0])
		_mancha(0, -0.036, 0.03, 0.008, som, 0.35)
		if m == 4 or f:
			_mancha(-0.008, -0.016, 0.014, 0.005, "#ffffff", 0.45)
	var bx: float = [0.043, 0.06, 0.046, 0.03, 0.046, 0.072][m]
	var by := 0.016 if m == 5 else 0.0
	if m != 2:
		for s in [-1, 1]:
			_linea(som, 0.0045, ["M", s * bx, by + 0.01, "Q", s * (bx + 0.01), by, s * (bx + 0.004), by - 0.01])
	_s.append("</g>")
