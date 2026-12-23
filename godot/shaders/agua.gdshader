shader_type spatial;
render_mode unshaded, fog_disabled, cull_back;
#include "res://shaders/luz.gdshaderinc"
uniform vec3 hondo = vec3(0.05, 0.34, 0.42);
uniform vec3 claro = vec3(0.32, 0.66, 0.80);
varying vec3 w;
void vertex() { w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	vec2 p = w.xz;
	float t = TIME;
	float o = sin(p.x * 0.35 + t * 1.3 + sin(p.y * 0.3)) * 0.5 + sin(p.y * 0.8 - t * 2.1 + p.x * 0.2) * 0.5;
	vec3 n = normalize(vec3(cos(p.x * 0.35 + t * 1.3) * 0.18, 1.0, cos(p.y * 0.8 - t * 2.1) * 0.22));
	vec3 v = normalize(CAMERA_POSITION_WORLD - w);
	float fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
	vec3 c = mix(hondo, claro, fr * 0.8 + 0.05);
	c += vec3(1.0, 0.95, 0.8) * pow(max(dot(reflect(-g_sol_dir, n), v), 0.0), 90.0) * 2.2;
	c += vec3(0.9) * smoothstep(0.93, 1.0, o) * 0.25;
	ALBEDO = revelar(c);
}
