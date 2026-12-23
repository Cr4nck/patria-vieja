vec3 empacar(float z) {
	float d = floor(clamp(z, 0.0, 0.9999) * 32768.0);
	return 0.2 + 0.8 / 31.0 * vec3(floor(d / 1024.0), mod(floor(d / 32.0), 32.0), mod(d, 32.0));
}
