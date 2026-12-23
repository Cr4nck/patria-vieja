shader_type spatial;
// La sombra de este mito (ver sombra.gdshader).
render_mode unshaded, fog_disabled, cull_disabled, shadows_disabled;
#include "res://shaders/empaca.gdshaderinc"
#define MITO 1
#include "res://shaders/mito.gdshaderinc"
varying float z;
void vertex() {
	vec4 v = MODELVIEW_MATRIX * vec4(mover_mito(VERTEX), 1.0);
	POSITION = PROJECTION_MATRIX * v;
	z = -v.z / 260.0;
}
void fragment() { ALBEDO = empacar(z); }
