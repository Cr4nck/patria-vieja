shader_type spatial;
render_mode unshaded, fog_disabled, cull_disabled, shadows_disabled;
// Salto de agua del fondo: franjas que bajan.
void fragment() {
	float x = floor(UV.x * 16.0);
	float r = fract(sin(x * 12.9898) * 43758.5453);
	float y = fract(UV.y * 1.4 + r * 5.0 - TIME * 0.55 * (0.8 + r * 0.4));
	vec3 c = vec3(0.388, 0.827, 0.812);
	c = mix(c, vec3(0.663, 0.933, 0.902), step(0.35, y));
	ALBEDO = mix(c, vec3(1.0), step(0.75, y) * step(0.4, r));
}
