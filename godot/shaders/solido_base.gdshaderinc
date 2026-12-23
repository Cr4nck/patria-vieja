// Cuerpo de los materiales quietos. Lo eligen los #define de cada .gdshader.
#include "res://shaders/luz.gdshaderinc"
varying vec3 w;
varying vec3 nw;
varying vec3 col;
uniform vec3 emite = vec3(0.0);
#ifdef TEXTURA
uniform sampler2D tex : source_color, filter_linear_mipmap_anisotropic, repeat_enable;

#endif
#ifdef DETALLE
uniform sampler2D detalle : filter_linear_mipmap, repeat_enable;
uniform float escala = 1.0;
#endif
#ifdef FACHADA
uniform sampler2D mascara : filter_linear_mipmap, repeat_disable;
varying vec3 det;
#endif
void vertex() {
	w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	nw = normalize(MODEL_NORMAL_MATRIX * NORMAL);
	col = a_lineal(COLOR.rgb);
#ifdef FACHADA
	det = INSTANCE_CUSTOM.rgb;
#endif
}
void fragment() {
	vec3 n = normalize(nw);
#ifdef DOBLE
	if (!FRONT_FACING) n = -n;
#endif
	vec3 c = col;
#ifdef FACHADA
	vec2 mk = texture(mascara, UV).rg;
	c = de_srgb(texture(tex, UV).rgb) * mix(vec3(1.0), col, mk.r) * mix(vec3(1.0), det, mk.g);
#elif defined(TEXTURA)
	c *= de_srgb(texture(tex, UV).rgb);
#endif
#ifdef DETALLE
	c *= texture(detalle, UV * escala).r * 1.6;
#endif
#ifdef PLANO
	vec3 o = c;
#else
	vec3 o = iluminar(c, n, w) + emite;
#endif
#ifdef SIN_NIEBLA
	ALBEDO = revelar(o);
#else
	ALBEDO = final(o, w, CAMERA_POSITION_WORLD, -VERTEX.z);
#endif
}
