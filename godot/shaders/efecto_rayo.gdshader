shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled, fog_disabled, cull_disabled;
#include "res://shaders/efecto_base.gdshaderinc"
void fragment() {
	float s = 1.0 - smoothstep(0.15, 1.0, k);
	float r = smoothstep(0.3, 0.8, ruido(vec2(UV.x * 8.0, UV.y * 14.0 - TIME * 8.0)));
	ALBEDO = revelar(mix(c, vec3(1.0), 0.35 + r * 0.5));
	ALPHA = clamp(s * (0.55 + r * 0.45), 0.0, 1.0);
}
