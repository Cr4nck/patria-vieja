shader_type spatial;
render_mode unshaded, fog_disabled, cull_disabled, shadows_disabled;
// Personaje y paisaje de la creación y el inventario.
#include "res://shaders/vista.gdshaderinc"
uniform sampler2D cara : source_color, filter_linear_mipmap;
uniform float con_cara = 0.0;
varying vec3 nw;
varying vec4 col;
void vertex() {
	nw = MODEL_NORMAL_MATRIX * NORMAL;
	col = vec4(a_lineal(COLOR.rgb), COLOR.a);
}
void fragment() {
	vec3 n = normalize(nw);
	if (!FRONT_FACING) n = -n;
	vec3 c = col.rgb;
	if (con_cara > 0.5 && UV.x > -0.5) c = de_srgb(texture(cara, UV).rgb);
	vec3 o = v_luz(c, n, smoothstep(0.55, 0.585, dot(n, V_SOL) * 0.5 + 0.5));
	ALBEDO = v_final(mix(c, o, col.a));
}
