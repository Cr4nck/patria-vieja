shader_type sky;
// El cielo de la web: tres colores que cambian con el lugar, sol y nubes.
global uniform vec3 g_sol_dir;
#include "res://shaders/revelar.gdshaderinc"
uniform vec3 alto = vec3(0.16, 0.46, 0.90);
uniform vec3 medio = vec3(0.44, 0.74, 0.98);
uniform vec3 hor = vec3(0.82, 0.92, 0.97);
uniform sampler2D ruido : filter_linear_mipmap, repeat_enable;
float fb(vec2 p) { return texture(ruido, p / 16.0).r; }
void sky() {
	vec3 d = EYEDIR;
	float y = max(d.y, 0.0);
	vec3 c = mix(hor, medio, smoothstep(0.0, 0.18, y));
	c = mix(c, alto, smoothstep(0.15, 0.75, y));
	float s = max(dot(d, g_sol_dir), 0.0);
	c += vec3(1.0, 0.85, 0.6) * pow(s, 8.0) * 0.35 + vec3(1.0, 0.95, 0.8) * pow(s, 900.0) * 6.0;
	if (d.y > 0.0) {
		vec2 uv = d.xz / (d.y + 0.12) * 1.2 + vec2(TIME * 0.004, TIME * 0.002);
		float cl = smoothstep(0.5, 0.78, fb(uv * 1.3));
		vec3 cc = mix(vec3(1.0), vec3(0.78, 0.84, 0.92), smoothstep(0.6, 0.95, fb(uv * 1.3 + 0.2)));
		c = mix(c, cc, cl * smoothstep(0.0, 0.18, d.y) * 0.92);
	} else {
		c = mix(hor, vec3(0.55, 0.6, 0.55), clamp(-d.y * 4.0, 0.0, 1.0));
	}
	COLOR = revelar(c);
}
