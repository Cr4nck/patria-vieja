class_name Lugares
## Nombres de los lugares del mapa: calles de Santiago, el Wallmapu y Valparaíso (placeName en la web).

const VX := -3000.0
const SZ := 2400.0
const P := 60.0
const HB := 23.0
const NS := {-210: "Calle Teatinos", -150: "Calle Morandé", -90: "Calle Bandera", -30: "Calle Ahumada", 30: "Calle del Estado", 90: "Calle San Antonio", 150: "Camino del Santa Lucía"}
const EW := {-150: "Calle de las Rosas", -90: "Calle Santo Domingo", -30: "Calle Catedral", 30: "Calle Compañía", 90: "Calle Huérfanos", 150: "Calle Agustinas"}
const PUENTE := {"x0": -35.0, "x1": -25.0}
const CANADA := {"z0": 205.0, "z1": 245.0}
const CERRO := {"x": 228.0, "z": 92.0, "r": 64.0, "h": 44.0}
const VADO := {"x0": 58.0, "x1": 96.0}
const LOF := Vector2(0, SZ + 60)
const REWE := Vector2(-64, SZ + 20)
const PALIN := {"x": 110.0, "z": SZ + 125.0, "w": 96.0, "d": 28.0}
const CORRAL := Vector2(165, SZ - 60)
const MIRA := {"x": -205.0, "z": SZ - 120.0, "r": 72.0, "h": 28.0}
const FUERTE := Vector2(-60, SZ - 312)
const LAGUNA := {"x": 190.0, "z": SZ + 205.0, "r": 34.0}
const MUELLE := {"x": VX + 10, "z0": -150.0, "w": 6.0}
const MATRIZ := Vector2(VX - 80, -8)
const CASTILLO := {"x": VX - 170, "z": 52.0, "r": 34.0, "h": 16.0}
const ADUANA := Vector2(VX + 45, -30)
const CAJAS := [[VX - 20, -45], [VX + 95, -40], [VX - 150, -38], [VX + 150, -25], [VX - 245, -35]]
const MAPOCHO := {"z0": -266.0, "z1": -222.0}
const BIOBIO := {"z0": SZ - 252.0, "z1": SZ - 203.0}


static func nombre(x: float, z: float) -> String:
	match Mundo.zona_de(x, z):
		"valpo":
			return _valpo(x, z)
		"sur":
			return _sur(x, z)
		"talca":
			return _talca(x, z)
	return _santiago(x, z)


static func _santiago(x: float, z: float) -> String:
	if absf(x) < HB and absf(z) < HB:
		return "Plaza de Armas"
	if z < MAPOCHO.z0 - 2:
		return "La Chimba"
	if z < -216:
		return "Puente de Cal y Canto" if (x > PUENTE.x0 - 6 and x < PUENTE.x1 + 6) else "Río Mapocho"
	if Vector2(x - CERRO.x, z - CERRO.z).length() < CERRO.r:
		return "Cerro Santa Lucía (Huelén)"
	if z > CANADA.z0 - 6 and z < CANADA.z1 + 4:
		return "La Cañada"
	if z > CANADA.z1:
		return "Afueras, junto a San Francisco"
	if x < -240 or x > 190:
		return "Chacras de las afueras"
	var sx := int(roundf((x - 30) / P) * P + 30)
	var sz := int(roundf((z - 30) / P) * P + 30)
	var nx: String = NS.get(sx, "")
	var nz: String = EW.get(sz, "")
	var en_x := absf(x - sx) < 8
	var en_z := absf(z - sz) < 8
	if en_x and en_z and nx != "" and nz != "":
		return nx.replace("Calle ", "") + " esquina " + nz.replace("Calle ", "")
	if en_x and nx != "":
		return nx
	if en_z and nz != "":
		return nz
	return "Santiago"


static func _sur(x: float, z: float) -> String:
	if z > BIOBIO.z0 - 3 and z < BIOBIO.z1 + 3:
		return "Vado del Biobío" if (x > VADO.x0 - 8 and x < VADO.x1 + 8) else "Río Biobío"
	if z < BIOBIO.z0:
		return "Fuerte de la frontera" if Vector2(x, z).distance_to(FUERTE) < 50 else "Orilla norte del Biobío"
	if Vector2(x, z).distance_to(LOF) < 62:
		return "Lof mapuche"
	if Vector2(x, z).distance_to(REWE) < 16:
		return "Rewe de la machi"
	if absf(x - PALIN.x) < PALIN.w / 2 + 6 and absf(z - PALIN.z) < PALIN.d / 2 + 6:
		return "Cancha de palín"
	if Vector2(x, z).distance_to(CORRAL) < 26:
		return "Corral del lof"
	if Vector2(x - MIRA.x, z - MIRA.z).length() < MIRA.r:
		return "Cerro mirador"
	if Vector2(x - LAGUNA.x, z - LAGUNA.z).length() < LAGUNA.r + 18:
		return "Laguna"
	if x < -150:
		return "Bosques de la cordillera de la costa"
	return "Wallmapu"


static func _talca(x: float, z: float) -> String:
	var s: Dictionary = Mundo.lugares.sitios
	var lz: float = z - s.TZ
	var cerca := func(p: Dictionary, r: float) -> bool: return Vector2(x - p.x, z - p.z).length() < r
	if cerca.call(s.TCERRO, s.TCERRO.r):
		return "Cerro de la señal"
	if absf(x) < 22 and absf(z - s.TPLAZA.z) < 22:
		return "Plaza de Talca"
	if cerca.call(s.TCAMPO, 34.0):
		return "Campamento patriota"
	if lz > 92 and absf(x - s.TBALSA.x) < 30:
		return "Balseadero del Maule"
	if lz > 96:
		return "Orilla del río Maule"
	if x < -198 + 9 * sin(lz * 0.021):
		return "Río Claro"
	if cerca.call(s.TPOSTA, 26.0):
		return "Posta de los arrieros"
	if absf(x) < 112 and lz > -216 and lz < -44:
		return "Talca"
	return "Viñas del Maule" if lz > -44 else "Campos de Talca"


static func _valpo(x: float, z: float) -> String:
	var lx := x - VX
	if absf(x - MUELLE.x) < MUELLE.w and z < Mundo.orilla(lx) + 2:
		return "Muelle del puerto"
	if z < Mundo.orilla(lx) + 5:
		return "Caleta de pescadores" if lx < -200 else "Playa del puerto"
	if Vector2(x - CASTILLO.x, z - CASTILLO.z).length() < CASTILLO.r + 6:
		return "Castillo San José"
	if Vector2(x, z).distance_to(MATRIZ) < 16:
		return "Iglesia La Matriz"
	if Vector2(x, z).distance_to(ADUANA) < 20:
		return "Bodegas del puerto"
	if lx > 130:
		return "El Almendral"
	if z > 60:
		return "Cerros de Valparaíso"
	return "Valparaíso"
