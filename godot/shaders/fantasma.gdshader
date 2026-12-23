shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled, fog_disabled;
// Sombra de color que queda atrás al esquivar o cargar.
#include "res://shaders/revelar.gdshaderinc"
uniform vec3 c = vec3(1.0);
uniform float a = 0.5;
void fragment() {
	ALBEDO = revelar(c);
	ALPHA = a;
}
