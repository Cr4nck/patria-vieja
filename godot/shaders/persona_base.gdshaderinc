// Personajes en estilo liso: color por punto, cara pintada y sombra de dibujo animado (GRAD_LISO en la web).
// La misma malla sirve para la cámara de sombras: ahí solo anota la distancia al sol.
#include "res://shaders/luz.gdshaderinc"
#include "res://shaders/empaca.gdshaderinc"
#ifdef MITO
#include "res://shaders/mito.gdshaderinc"
#endif
uniform sampler2D cara : source_color, filter_linear_mipmap;
uniform vec4 velo = vec4(1.0, 1.0, 1.0, 0.0);   // color que lo cubre (golpe, fantasma)
varying vec3 w;
varying vec3 nw;
varying vec4 col;
varying float sol;
void vertex() {
#ifdef MITO
	VERTEX = mover_mito(VERTEX);
#endif
	w = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	nw = normalize(MODEL_NORMAL_MATRIX * NORMAL);
	col = vec4(a_lineal(COLOR.rgb), COLOR.a);
	sol = PROJECTION_MATRIX[3][3] > 0.5 ? 1.0 : 0.0;
}
void fragment() {
	if (sol > 0.5) {
		ALBEDO = empacar(-VERTEX.z / 260.0);
	} else {
		vec3 n = normalize(nw);
		if (!FRONT_FACING) n = -n;
		vec3 c = col.rgb;
#ifndef MITO
		if (UV.x > -0.5) c = de_srgb(texture(cara, UV).rgb);
#endif
		float nl = dot(n, g_sol_dir);
		float g = smoothstep(0.55, 0.585, nl * 0.5 + 0.5);
		float s = nl > -0.05 ? sombra(w, n) : 1.0;
		vec3 o = c * 0.31831 * (g_sol * (g_ajuste.x * mix(0.2745, 1.0, g) * s) + cielo_en(n));
		o = mix(c, o, col.a);
		o = mix(o, velo.rgb, velo.a);
		ALBEDO = final(o, w, CAMERA_POSITION_WORLD, -VERTEX.z);
	}
}
