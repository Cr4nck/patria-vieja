class_name Aspecto
## Arma un personaje igual que la clase Char de la versión web (web/parts/c_chars.js):
## oculta los accesorios que trae el modelo (hachas, sombreros, escudos...), quita la capa si corresponde,
## pone el arma y el escudo correctos en las manos y el cintillo (trarilonko o de color del bando).
##
## El "look" usa el mismo formato que LOOK/heroLook en la web:
## {model, rules:[{h:[min,max], to:"#rrggbb"}], weapon, shield, show:[...], noCape, band:"#rrggbb", h}

const ACC := {
	"Knight": ["1H_Sword_Offhand", "Badge_Shield", "Rectangle_Shield", "Round_Shield", "Spike_Shield", "1H_Sword", "2H_Sword", "Knight_Helmet"],
	"Barbarian": ["1H_Axe_Offhand", "Barbarian_Round_Shield", "1H_Axe", "2H_Axe", "Mug", "Barbarian_Hat"],
	"Mage": ["Spellbook", "Spellbook_open", "1H_Wand", "2H_Staff", "Mage_Hat"],
	"Rogue": ["Knife_Offhand", "1H_Crossbow", "2H_Crossbow", "Knife", "Throwable"],
	"Rogue_Hooded": ["Knife_Offhand", "1H_Crossbow", "2H_Crossbow", "Knife", "Throwable"],
}

## arma -> [modelo de donde se saca, nodo]
const ARMAS := {
	"sword": ["Knight", "1H_Sword"],
	"axe": ["Barbarian", "1H_Axe"],
	"halberd": ["Barbarian", "2H_Axe"],
	"crossbow": ["Rogue", "1H_Crossbow"],
	"staff": ["Mage", "2H_Staff"],
}

static var _modelos := {}


static func _fuente(modelo: String) -> Node3D:
	if not _modelos.has(modelo):
		_modelos[modelo] = load("res://assets/personajes/%s.glb" % modelo).instantiate()
	return _modelos[modelo]


## Escala del modelo para que mida look.h metros (la web usa 1,75 por defecto).
static func escala(look: Dictionary) -> float:
	return 0.75 * float(look.get("h", 1.75)) / 1.78


## Reglas de color en el formato de Recolor.
static func reglas(look: Dictionary) -> Array:
	var r := []
	for x in look.get("rules", []):
		r.append([x.h, Color(x.to)])
	return r


static func armar(m: Node3D, look: Dictionary) -> void:
	var modelo: String = look.get("model", "Knight")
	var mostrar: Array = look.get("show", [])
	for n in ACC.get(modelo, []):
		if n in mostrar:
			continue
		var o := m.find_child(n, true, false)
		if o:
			o.queue_free()
	if look.get("noCape", false):
		for o in m.find_children("*_Cape", "MeshInstance3D", true, false):
			o.queue_free()
	Recolor.aplicar(m, reglas(look))
	var mano_d := m.find_child("handslot_r", true, false)
	var mano_i := m.find_child("handslot_l", true, false)
	var arma = look.get("weapon")
	if arma != null and mano_d:
		if ARMAS.has(arma):
			mano_d.add_child(_copia(ARMAS[arma][0], ARMAS[arma][1]))
		elif arma == "stick":
			mano_d.add_child(_palo(1.05, Color("#7a5232")))
		elif arma == "lance":
			mano_d.add_child(_palo(2.6, Color("#c9b27a")))
	var escudo = look.get("shield")
	if escudo != null and mano_i:
		mano_i.add_child(_copia("Knight", escudo))
	var banda = look.get("band")
	if banda != null:
		var cabeza := m.find_child("head", true, false)
		if cabeza:
			var t := MeshInstance3D.new()
			var tm := TorusMesh.new()
			tm.inner_radius = 0.34
			tm.outer_radius = 0.42
			tm.rings = 24
			tm.ring_segments = 6
			t.mesh = tm
			var mat := StandardMaterial3D.new()
			mat.albedo_color = Color(banda)
			mat.roughness = 0.9
			t.material_override = mat
			t.position.y = 0.48
			cabeza.add_child(t)


## Copia un arma o escudo de otro modelo, con su misma posición en la mano.
static func _copia(modelo: String, nodo: String) -> Node3D:
	var o: Node3D = _fuente(modelo).find_child(nodo, true, false)
	var c: Node3D = o.duplicate()
	c.transform = o.transform
	c.visible = true
	return c


## Palo o lanza de madera, alineado como la espada del caballero (stickFrom en la web).
static func _palo(largo: float, col: Color) -> Node3D:
	var sw: MeshInstance3D = _fuente("Knight").find_child("1H_Sword", true, false)
	var caja: AABB = sw.mesh.get_aabb()
	var L: float = max(caja.size.x, max(caja.size.y, caja.size.z))
	var g := Node3D.new()
	g.transform = sw.transform
	var cil := CylinderMesh.new()
	cil.top_radius = L * 0.03
	cil.bottom_radius = L * 0.045
	cil.height = L * largo
	cil.radial_segments = 7
	var mi := MeshInstance3D.new()
	mi.mesh = cil
	var mat := StandardMaterial3D.new()
	mat.albedo_color = col
	mat.roughness = 0.9
	mi.material_override = mat
	if caja.size.x == L:
		mi.rotation.z = PI / 2
	elif caja.size.z == L:
		mi.rotation.x = PI / 2
	mi.position = caja.get_center()
	g.add_child(mi)
	return g
