// Efectos de las habilidades (los mismos de e3_habilidades.js): k avanza de 0 a 1, c es el color, t el reloj.
#include "res://shaders/revelar.gdshaderinc"
uniform float k = 0.0;
uniform float m = 0.0;
uniform float q = 0.0;
uniform vec3 c = vec3(1.0);
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
