shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled, fog_disabled, cull_disabled;
#include "res://shaders/efecto_base.gdshaderinc"
void fragment() {
	vec2 p = UV * 2.0 - 1.0;
	float r = length(p), a = atan(p.y, p.x), al = 0.0;
	vec3 o = c;
	if (r > 1.0) discard;
	if (m < 0.5) {   // onda que se abre
		float e = 1.0 - pow(1.0 - k, 3.0), an = 0.34 * (1.0 - k) + 0.03;
		float d = ruido(vec2(a * 5.0, k * 3.0)) * 0.1;
		al = smoothstep(e - an, e - 0.02, r + d) * step(r, e) * (1.0 - k * k);
		o = mix(c, vec3(1.0), smoothstep(e - 0.09, e - 0.02, r) * 0.8);
	} else if (m < 1.5) {   // zona que dura
		float s = smoothstep(0.0, 0.06, k) * (1.0 - smoothstep(0.92, 1.0, k));
		float an = smoothstep(0.9, 0.93, r) * (1.0 - smoothstep(0.98, 1.0, r));
		float ra = step(0.55, fract(a * 2.5465 + TIME * 0.35)) * smoothstep(0.78, 0.8, r) * (1.0 - smoothstep(0.84, 0.86, r));
		float on = (1.0 - smoothstep(0.0, 0.12, abs(fract(r * 1.5 - TIME * 0.6) - 0.5))) * (1.0 - r) * 0.5;
		al = (an * 0.95 + ra * 0.8 + on * 0.7 + 0.06 + 0.1 * r) * s;
		o = mix(c, vec3(1.0), an * 0.45);
	} else {   // grietas
		float g = abs(ruido(vec2(a * 3.5 + q * 9.0, r * 1.5)) - 0.5);
		float l = 1.0 - smoothstep(0.0, max(0.001, 0.085 * (1.0 - r)), g);
		float ab = step(r, min(1.0, k * 7.0));
		al = l * ab * (1.0 - k * k);
		o = mix(vec3(0.16, 0.09, 0.06), c, (1.0 - smoothstep(0.0, 0.35, k)) * 0.9);
		al += 0.28 * (1.0 - smoothstep(0.2, 1.0, r)) * ab * (1.0 - k) * 0.6;
	}
	ALBEDO = revelar(o);
	ALPHA = clamp(al, 0.0, 1.0);
}
