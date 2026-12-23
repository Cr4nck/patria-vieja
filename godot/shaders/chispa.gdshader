shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled, fog_disabled, cull_disabled;
// Chispas: un solo dibujo para todas. INSTANCE_CUSTOM: x transparencia, y tipo, z tamaño.
#include "res://shaders/revelar.gdshaderinc"
varying flat vec3 d;
varying flat vec3 col;
void vertex() {
	d = INSTANCE_CUSTOM.xyz;
	col = COLOR.rgb;
	vec4 o = VIEW_MATRIX * vec4(MODEL_MATRIX[3].xyz, 1.0);
	o.xy += VERTEX.xy * d.z;
	POSITION = PROJECTION_MATRIX * o;
}
void fragment() {
	if (d.x <= 0.003) discard;
	vec2 p = UV * 2.0 - 1.0;
	float r = length(p), al;
	vec3 o = col;
	if (d.y < 0.5) {   // estrella
		float s = abs(p.x * p.y) * 9.0 + r * r * 0.7;
		al = (1.0 - smoothstep(0.35, 0.55, s)) * step(r, 1.0);
		o = mix(col, vec3(1.0), 1.0 - smoothstep(0.0, 0.4, r));
	} else if (d.y < 1.5) {   // nubecita
		al = (1.0 - smoothstep(0.72, 1.0, r)) * 0.85;
	} else if (d.y < 2.5) {   // hoja
		vec2 q = vec2(p.x + p.y, p.y - p.x) * 0.7071;
		al = 1.0 - smoothstep(0.0, 0.06, abs(q.x) - 0.42 * (1.0 - q.y * q.y));
		o *= 0.8 + 0.45 * step(0.0, q.x);
	} else {   // humo grande
		al = (1.0 - smoothstep(0.35, 1.0, r)) * 0.62;
		o *= 0.82 + 0.25 * (1.0 - smoothstep(-0.6, 0.6, p.y));
	}
	ALBEDO = revelar(o);
	ALPHA = al * d.x;
}
