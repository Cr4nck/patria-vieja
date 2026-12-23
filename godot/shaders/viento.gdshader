shader_type spatial;
// Corrientes de viento: rayas blancas que suben. Planeando dentro de ellas se gana altura.
render_mode unshaded, fog_disabled, cull_disabled, depth_draw_never;
float azar(float n) { return fract(sin(n * 91.7) * 4375.5); }
void fragment() {
	vec2 u = vec2(UV.x, 1.0 - UV.y);
	float a = 0.0;
	for (int i = 0; i < 2; i++) {
		float n = i == 0 ? 18.0 : 11.0;
		float x = u.x * n + u.y * (i == 0 ? 3.0 : -2.0);
		float c = floor(x);
		float s = azar(c + float(i) * 37.0);
		float y = fract(u.y * 1.6 - TIME * (0.35 + s * 0.45) + s);
		a += smoothstep(0.5, 0.16, abs(fract(x) - 0.5) * 2.2) * smoothstep(0.0, 0.25, y) * smoothstep(0.42, 0.3, y) * step(0.35, s);
	}
	ALBEDO = vec3(1.0);
	ALPHA = clamp(a * 0.5 * smoothstep(0.0, 0.06, u.y) * smoothstep(1.0, 0.7, u.y), 0.0, 1.0);
}
