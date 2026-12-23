// revelado ACES de three.js, con exposición 1,05
vec3 revelar(vec3 c) {
	c *= 1.05 / 0.6;
	c = vec3(dot(c, vec3(0.59719, 0.35458, 0.04823)), dot(c, vec3(0.07600, 0.90834, 0.01566)), dot(c, vec3(0.02840, 0.13383, 0.83777)));
	c = (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.4329510) + 0.238081);
	c = vec3(dot(c, vec3(1.60475, -0.53108, -0.07367)), dot(c, vec3(-0.10208, 1.10813, -0.00605)), dot(c, vec3(-0.00327, -0.07276, 1.07602)));
	// Godot lo recibe en sRGB
	return 1.055 * pow(clamp(c, 0.0, 1.0), vec3(0.4166667)) - 0.055 * step(0.0031308, c);
}

