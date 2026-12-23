shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_back, fog_disabled;
// Llama de la señal del cerro: tres conos que se suman, claros abajo y transparentes arriba.
varying float alto;

void vertex() {
	alto = clamp((VERTEX.y + 0.2) / 3.4, 0.0, 1.0);
	float m = alto * alto * 0.35;
	VERTEX.x += sin(TIME * 7.0 + VERTEX.y * 2.0) * m;
	VERTEX.z += cos(TIME * 5.5 + VERTEX.y * 2.4) * m;
}

void fragment() {
	ALBEDO = mix(vec3(1.0, 0.72, 0.25), vec3(1.0, 0.3, 0.05), alto);
	ALPHA = (1.0 - alto * 0.85) * 0.6 * smoothstep(0.0, 0.7, abs(dot(NORMAL, VIEW)));
}
