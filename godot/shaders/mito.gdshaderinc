// Cómo se mueven los mitos (BICHOS en web/parts/c10_historicos.js). e: x tiempo, y paso, z ataque, w caído (0 a 1)
uniform vec4 e = vec4(0.0);
float paso_m(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
vec3 mover_mito(vec3 p) {
	float x = p.x; float y = p.y; float z = p.z;
#if MITO == 1
	vec3 q = p;
	float cruz = (x > 0.0 ? 1.0 : -1.0) * (z > 0.0 ? 1.0 : -1.0);
	if (y < 0.62) {
		float g = e.y * sin(e.x * 9.0) * cruz * 0.5 * paso_m(0.66, 0.5, y);
		q.z += (0.72 - y) * sin(g);
		q.y += (0.72 - y) * (1.0 - cos(g));
	}
	float h = paso_m(0.42, 0.66, z) * paso_m(0.8, 1.05, y);
	q.y += h * (0.03 * sin(e.x * 1.6) - 0.2 * e.z) + 0.02 * sin(e.x * 2.0 + z * 2.0) * paso_m(0.6, 0.9, y) + e.y * 0.04 * abs(sin(e.x * 9.0));
	q.z += h * 0.3 * e.z + 0.22 * e.z * paso_m(0.5, 0.9, y);
	if (e.w > 0.0) {
		q.y = max(0.04, q.y - e.w * 0.62 * paso_m(0.0, 0.9, y) - e.w * 0.2 * h);
		if (y < 0.62) {
			q.z += e.w * 0.25 * (0.62 - y) * (z > 0.0 ? 1.0 : -1.0);
			q.x += e.w * 0.3 * (0.62 - y) * sign(x);
		}
	}
	return q;
#elif MITO == 2
	float Y = y - 1.22;
	float r = length(vec2(x, Y));
	float onda = sin(e.x * 2.4 - r * 3.2 + x) * 0.075 * r + sin(e.x * 1.7 + Y * 2.5) * 0.05;
	float g = e.z * 1.25;
	float X = g > 0.01 ? sin(x * g) / g : x;
	float zz = g > 0.01 ? (1.0 - cos(x * g)) / g : 0.0;
	float yy = 1.22 + Y * (1.0 - 0.12 * e.z);
	float z2 = z + onda + zz + e.z * 0.35 * (1.0 + 0.5 * Y);
	if (e.w > 0.0) {
		float t = e.w * 1.35;
		z2 += (yy - 0.1) * sin(t);
		yy = 0.1 + (yy - 0.1) * cos(t);
	}
	return vec3(X, yy + 0.1 + 0.05 * sin(e.x * 1.8) * (1.0 - e.w), z2 + e.y * 0.09 * (Y + 0.9));
#else
	float s = max(0.0, (y - 0.42) / 2.2);
	float k = s * s;
	return vec3(x + sin(e.x * 1.5 - s * 2.6) * 0.24 * k * (1.0 - e.z) + sin(e.x * 2.0 + z * 3.0) * 0.012,
		y - e.w * 1.75 * k - e.z * 0.55 * k + sin(e.x * 1.5) * 0.03 * s,
		z + cos(e.x * 1.1 - s * 2.0) * 0.07 * k + e.z * 1.15 * k + e.w * 1.1 * k + e.y * sin(e.x * 5.0 - s * 4.0) * 0.06 * k);
#endif
}
