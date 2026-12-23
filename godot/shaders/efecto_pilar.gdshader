shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled, fog_disabled, cull_disabled;
#include "res://shaders/efecto_base.gdshaderinc"
void fragment() {
	float v = 1.0 - UV.y;
	float s = smoothstep(0.0, 0.12, k) * (1.0 - smoothstep(0.55, 1.0, k));
	float r = smoothstep(0.5, 0.72, ruido(vec2(UV.x * 22.0, v * 2.0 - TIME * 2.6)));
	float f = pow(1.0 - v, 1.5);
	ALBEDO = revelar(mix(c, vec3(1.0), r * 0.35));
	ALPHA = clamp((f * 0.35 + r * f * 0.7) * s, 0.0, 1.0);
}
