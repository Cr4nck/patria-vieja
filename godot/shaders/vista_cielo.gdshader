shader_type spatial;
render_mode unshaded, fog_disabled, cull_disabled, shadows_disabled, depth_draw_never;
varying float h;
void vertex() { h = normalize(VERTEX).y; }
void fragment() {
	float t = clamp(h * 2.2, 0.0, 1.0);
	vec3 a = vec3(0.906, 0.973, 0.987), b = vec3(0.62, 0.876, 0.969), c = vec3(0.437, 0.768, 0.936);
	ALBEDO = t < 0.5 ? mix(a, b, t * 2.0) : mix(b, c, t * 2.0 - 1.0);
}
