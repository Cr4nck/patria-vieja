shader_type spatial;
// Lo que ve el sol: guarda la distancia en tres canales de 32 pasos cada uno (Godot retoca un poco los colores,
// y con pasos anchos no se pierde el valor). Solo lo mira la cámara de sombras (capa 20).
render_mode unshaded, fog_disabled, cull_disabled, shadows_disabled;
#include "res://shaders/empaca.gdshaderinc"
varying float z;
void vertex() {
	vec4 v = MODELVIEW_MATRIX * vec4(VERTEX, 1.0);
	POSITION = PROJECTION_MATRIX * v;
	z = -v.z / 260.0;
}
void fragment() { ALBEDO = empacar(z); }
