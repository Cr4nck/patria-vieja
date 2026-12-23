// Copas de árboles y matas: motas pintadas, viento y sol que atraviesa las hojas.
#include "res://shaders/luz.gdshaderinc"
uniform sampler2D hojas : filter_linear_mipmap, repeat_enable;
varying vec3 w;
varying vec3 nw;
varying vec3 ho;
varying vec3 no;
varying vec3 col;
varying float copa;
void vertex() {
#ifdef QUIETA
	ho = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz * 1.7;
	copa = 1.0;
	col = a_lineal(COLOR.rgb);
#else
	vec3 b = a_lineal(COLOR.rgb);
	copa = step(b.r, b.g * 1.35);
	col = b;
	vec3 o = MODEL_MATRIX[3].xyz;
	VERTEX.xz += vec2(sin(TIME * 1.1 + o.x * 0.2 + VERTEX.y * 0.5), cos(TIME * 0.9 + o.z * 0.2 + VERTEX.x * 0.6)) * 0.0175 * max(VERTEX.y - 1.5, 0.0);
	ho = VERTEX;
#endif
	nw = normalize(MODEL_NORMAL_MATRIX * NORMAL);
#ifdef QUIETA
	no = nw;
#else
	no = NORMAL;
#endif
	w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
void fragment() {
	vec3 n = normalize(nw);
	vec3 an = abs(no);
	vec2 u = an.y > max(an.x, an.z) ? ho.xz : (an.x > an.z ? ho.zy : ho.xy);
	float m = texture(hojas, u * 0.23).r;
	vec3 c = col * mix(1.0, 0.80 + 0.46 * m, copa);
	c.r *= mix(1.0, 0.94 + 0.16 * m, copa);
	vec3 v = normalize(CAMERA_POSITION_WORLD - w);
	ALBEDO = final(iluminar(c, n, w) + luz_hoja(c, n, v), w, CAMERA_POSITION_WORLD, -VERTEX.z);
}
