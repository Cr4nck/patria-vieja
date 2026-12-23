// La luz de la web (three.js), copiada: sol + cielo, sombra propia, neblina dorada hacia el sol y el mismo revelado.
// Todos los materiales son "unshaded": la cuenta se hace aquí, en una sola pasada (la sombra de Godot dibuja todo dos veces).
global uniform vec3 g_sol_dir;
global uniform vec3 g_sol;
global uniform vec3 g_cielo;
global uniform vec3 g_suelo;
global uniform vec3 g_niebla;
global uniform vec4 g_ajuste;          // x: fuerza del sol, y: fuerza del cielo, z y w: dónde empieza y termina la neblina
global uniform mat4 g_sombra_m;          // sombra de lo quieto (ver _crear_sombra en mundo.gd)
global uniform sampler2D g_sombra : filter_linear, repeat_disable;
global uniform mat4 g_gente_m;           // sombra de la gente y lo que se mueve
global uniform sampler2D g_gente : filter_linear, repeat_disable;
global uniform float g_con_sombra;
const float TOPE = 1.3;                // los colores de los puntos se guardan divididos por esto

// el modo Compatibilidad entrega y recibe los colores en sRGB
vec3 de_srgb(vec3 c) { return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }
vec3 a_lineal(vec3 c) { return pow(c, vec3(2.2)) * TOPE; }

float leer_sombra(vec3 c, float z) {
	vec3 t = floor((c - 0.2) / 0.8 * 31.0 + 0.5);   // ver sombra.gdshader
	return step(z, dot(t, vec3(1.0 / 32.0, 1.0 / 1024.0, 1.0 / 32768.0)));
}

// Cuánta luz llega (0 a 1), mezclando los cuatro puntos vecinos del mapa.
float mirar_sombra(sampler2D mapa, float N, vec3 q) {
	vec2 p = q.xy * N - 0.5;
	vec2 f = fract(p);
	ivec2 b = clamp(ivec2(floor(p)), ivec2(0), ivec2(int(N) - 2));
	float z = q.z - 0.0012;
	return mix(mix(leer_sombra(texelFetch(mapa, b, 0).rgb, z), leer_sombra(texelFetch(mapa, b + ivec2(1, 0), 0).rgb, z), f.x),
		mix(leer_sombra(texelFetch(mapa, b + ivec2(0, 1), 0).rgb, z), leer_sombra(texelFetch(mapa, b + ivec2(1, 1), 0).rgb, z), f.x), f.y);
}

float sombra(vec3 w, vec3 n) {
	if (g_con_sombra < 0.5) return 1.0;
	vec4 pos = vec4(w + n * 0.06, 1.0);
	vec3 g = (g_gente_m * pos).xyz;
	vec2 bd = abs(g.xy - 0.5) * 2.0;
	float borde = max(bd.x, bd.y);
	if (borde > 0.99) return 1.0;
	float a = mirar_sombra(g_sombra, 1408.0, (g_sombra_m * pos).xyz);
	// casi siempre no hay nadie cerca y basta una mirada: el mapa está en blanco
	if (a > 0.0 && textureLod(g_gente, g.xy, 0.0).r < 0.999) a = min(a, mirar_sombra(g_gente, 1024.0, g));
	return mix(a, 1.0, smoothstep(0.8, 1.0, borde));
}

vec3 cielo_en(vec3 n) { return mix(g_suelo, g_cielo, n.y * 0.5 + 0.5) * g_ajuste.y; }

vec3 iluminar(vec3 color, vec3 n, vec3 w) {
	float nl = max(dot(n, g_sol_dir), 0.0);
	float s = nl > 0.0 ? sombra(w, n) : 0.0;
	return color * 0.31831 * (g_sol * (g_ajuste.x * nl * s) + cielo_en(n));
}

vec3 niebla(vec3 c, vec3 w, vec3 cam, float hondo) {
	float sl = max(dot(normalize(w - cam), g_sol_dir), 0.0);
	vec3 nb = mix(g_niebla, g_niebla * vec3(1.3, 1.14, 0.86) + vec3(0.06, 0.035, 0.0), sl * sl * sl * 0.8);
	return mix(c, nb, smoothstep(g_ajuste.z, g_ajuste.w, hondo));
}

#include "res://shaders/revelar.gdshaderinc"

vec3 final(vec3 c, vec3 w, vec3 cam, float hondo) { return revelar(niebla(c, w, cam, hondo)); }

// hojas y pasto: la luz los atraviesa cuando se miran contra el sol
vec3 luz_hoja(vec3 d, vec3 n, vec3 v) {
	float verde = smoothstep(0.0, 0.05, d.g - d.b) * smoothstep(-0.04, 0.02, d.g - d.r);
	float tras = pow(max(dot(-v, g_sol_dir), 0.0), 3.0);
	float env = 0.5 - 0.5 * dot(n, g_sol_dir);
	return d * vec3(1.15, 1.1, 0.42) * verde * (env * 0.30 + tras * (0.3 + env * 0.6));
}
