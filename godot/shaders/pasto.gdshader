shader_type spatial;
render_mode unshaded, fog_disabled, cull_disabled;
#include "res://shaders/luz.gdshaderinc"
varying vec3 w;
varying vec3 col;
void vertex() {
	col = a_lineal(COLOR.rgb);
	vec3 o = MODEL_MATRIX[3].xyz;
	float s = sin(TIME * 1.8 + o.x * 0.15 + o.z * 0.1) * 0.5 + sin(TIME * 3.1 + o.x * 0.4) * 0.2;
	VERTEX.x += s * VERTEX.y * 0.35;
	VERTEX.z += s * VERTEX.y * 0.18;
	w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
void fragment() {
	const vec3 n = vec3(0.0, 1.0, 0.0);
	vec3 v = normalize(CAMERA_POSITION_WORLD - w);
	ALBEDO = final(iluminar(col, n, w) + luz_hoja(col, n, v), w, CAMERA_POSITION_WORLD, -VERTEX.z);
}
