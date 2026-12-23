shader_type spatial;
render_mode unshaded, fog_disabled, cull_disabled, shadows_disabled;
// La sombra del personaje aplastada contra el camino.
#include "res://shaders/vista.gdshaderinc"
void vertex() {
	vec3 w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	w.xz -= V_SOL.xz / V_SOL.y * w.y;
	w.y = 0.03;
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(w, 1.0);
}
void fragment() {
	ALBEDO = v_final(v_luz(vec3(0.74, 0.52, 0.26), vec3(0.0, 1.0, 0.0), 0.0));
}
