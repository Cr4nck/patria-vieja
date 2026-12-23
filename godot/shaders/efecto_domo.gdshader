shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled, fog_disabled, cull_back;
#include "res://shaders/efecto_base.gdshaderinc"
void fragment() {
	float f = pow(1.0 - abs(dot(normalize(NORMAL), VIEW)), 2.2);
	float b = smoothstep(0.44, 0.5, ruido(vec2(UV.x * 14.0 + TIME * 0.7, (1.0 - UV.y) * 5.0 - TIME * 1.3))) * 0.22;
	float s = smoothstep(0.0, 0.08, k) * (1.0 - smoothstep(0.75, 1.0, k));
	float base = smoothstep(0.88, 1.0, UV.y) * 0.6;
	ALBEDO = revelar(mix(c, vec3(1.0), f * 0.75));
	ALPHA = clamp((f * 0.9 + b + base * 0.8) * s, 0.0, 1.0);
}
