// Luz del MIRADOR (c8_mirador.js): sol y cielo fijos, sin revelado ni neblina.
#include "res://shaders/luz.gdshaderinc"
const vec3 V_SOL = vec3(-0.4, 0.71, 0.58);
vec3 v_cielo(vec3 n) { return mix(vec3(0.539, 0.456, 0.254), vec3(0.823, 0.922, 1.0), n.y * 0.5 + 0.5) * 1.35; }
vec3 v_luz(vec3 c, vec3 n, float g) { return c * 0.31831 * (vec3(1.0, 0.871, 0.645) * 2.15 * mix(0.2745, 1.0, g) + v_cielo(n)); }
vec3 v_final(vec3 c) { c = clamp(c, 0.0, 1.0); return 1.055 * pow(c, vec3(0.4166667)) - 0.055 * step(0.0031308, c); }
