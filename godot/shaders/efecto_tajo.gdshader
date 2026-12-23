shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled, fog_disabled, cull_disabled;
#include "res://shaders/efecto_base.gdshaderinc"
void fragment() {
	float a = UV.x / q;
	if (a > 1.0) discard;
	float e = 1.0 - pow(1.0 - min(1.0, k * 1.5), 2.0);
	float cola = smoothstep(e - 0.62, e, a) * step(a, e);
	float fino = mix(0.55, 0.05, cola);
	float al = cola * smoothstep(fino, fino + 0.18, UV.y) * (1.0 - smoothstep(0.95, 1.0, UV.y)) * (1.0 - smoothstep(0.55, 1.0, k));
	al *= 0.65 + 0.5 * ruido(vec2(UV.y * 16.0, a * 3.0));
	ALBEDO = revelar(mix(c, vec3(1.0), smoothstep(0.72, 0.97, UV.y) * cola * 0.85));
	ALPHA = clamp(al, 0.0, 1.0);
}
