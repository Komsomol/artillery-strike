/**
 * Mathematical utility functions for the artillery strike system
 */

/**
 * Generate a random float between min and max
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Random float in range
 */
export function randomFloat(min, max) {
	return min + Math.random() * (max - min);
}

/**
 * Generate a random integer between min and max (inclusive)
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Random integer in range
 */
export function randomInt(min, max) {
	return Math.floor(randomFloat(min, max + 1));
}

/**
 * Linear interpolation between two values
 * @param {number} a - Start value
 * @param {number} b - End value
 * @param {number} t - Interpolation factor (0-1)
 * @returns {number} Interpolated value
 */
export function lerp(a, b, t) {
	return a + (b - a) * t;
}

/**
 * Clamp a value between min and max
 * @param {number} value - Value to clamp
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @returns {number} Clamped value
 */
export function clamp(value, min, max) {
	return Math.max(min, Math.min(max, value));
}

/**
 * Get a random point on a hemisphere (dome shape)
 * Used for fireball particle emission
 * @param {number} radius - Hemisphere radius
 * @returns {THREE.Vector3} Random point on hemisphere
 */
export function randomPointOnHemisphere(radius = 1) {
	// Uniform distribution on hemisphere
	const u = Math.random();
	const v = Math.random();

	const theta = 2 * Math.PI * u; // Azimuth angle
	const phi = Math.acos(v); // Polar angle (0 to PI/2 for hemisphere)

	const x = radius * Math.sin(phi) * Math.cos(theta);
	const y = radius * Math.cos(phi); // Always positive for hemisphere
	const z = radius * Math.sin(phi) * Math.sin(theta);

	return new THREE.Vector3(x, y, z);
}

/**
 * Map a value from one range to another
 * @param {number} value - Input value
 * @param {number} fromMin - Input range minimum
 * @param {number} fromMax - Input range maximum
 * @param {number} toMin - Output range minimum
 * @param {number} toMax - Output range maximum
 * @returns {number} Mapped value
 */
export function mapRange(value, fromMin, fromMax, toMin, toMax) {
	const normalized = (value - fromMin) / (fromMax - fromMin);
	return lerp(toMin, toMax, normalized);
}
