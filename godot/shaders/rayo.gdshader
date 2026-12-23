shader_type spatial;
// Rayos de sol entre los árboles: cintas inclinadas que siempre dan la cara.
render_mode unshaded, fog_disabled, blend_add, depth_draw_never, cull_disabled;
global uniform vec3 g_sol_dir;
varying vec2 u;
varying float a;
void vertex() {
	u = UV;
	vec3 c = MODEL_MATRIX[3].xyz;
	float an = length(MODEL_MATRIX[0].xyz);
	float al = length(MODEL_MATRIX[1].xyz);
	vec3 p = c + g_sol_dir * (VERTEX.y * al);
	p += normalize(cross(g_sol_dir, CAMERA_POSITION_WORLD - c)) * VERTEX.x * an * (1.0 + 0.5 * (1.0 - UV.y));
	float d = distance(c + g_sol_dir * al * 0.3, CAMERA_POSITION_WORLD);
	a = smoothstep(4.0, 13.0, d) * (1.0 - smoothstep(45.0, 75.0, d)) * (0.65 + 0.35 * sin(TIME * 0.5 + c.x * 0.7 + c.z * 0.3));
	POSITION = PROJECTION_MATRIX * VIEW_MATRIX * vec4(p, 1.0);
}
void fragment() {
	float x = abs(u.x - 0.5) * 2.0;
	float b = 1.0 - x * x;
	b *= b * (0.75 + 0.25 * sin(u.x * 21.0 + TIME * 0.25));
	ALBEDO = vec3(1.0, 0.93, 0.66) * b * smoothstep(0.0, 0.22, u.y) * smoothstep(1.0, 0.45, u.y) * a * 0.17;
}
