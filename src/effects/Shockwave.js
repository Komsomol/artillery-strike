/**
 * Shockwave effect - expanding ring on ground (supports multiple simultaneous shockwaves)
 */
import { SHOCKWAVE } from '../utils/Config.js';

export class Shockwave {
	constructor(engine) {
		this.engine = engine;
		this.activeShockwaves = []; // Array to track multiple shockwave instances

		// Shared geometry for efficiency
		this.geometry = new THREE.RingGeometry(0.1, 1, 32, 1);
	}

	/**
	 * Trigger shockwave at position
	 * @param {THREE.Vector3} position - Shockwave center position
	 */
	trigger(position) {
		// Create new shockwave instance
		const material = new THREE.MeshBasicMaterial({
			color: SHOCKWAVE.COLOR,
			transparent: true,
			opacity: SHOCKWAVE.OPACITY_START,
			side: THREE.DoubleSide,
			blending: THREE.AdditiveBlending,
		});

		const mesh = new THREE.Mesh(this.geometry, material);
		mesh.position.copy(position);
		mesh.position.y = SHOCKWAVE.HEIGHT; // Slightly above ground
		mesh.rotation.x = -Math.PI / 2; // Lay flat on ground
		mesh.scale.setScalar(0.1);

		// Add to scene
		this.engine.addToScene(mesh);

		// Track this shockwave instance
		const shockwaveInstance = {
			mesh: mesh,
			timer: 0,
			active: true,
		};

		this.activeShockwaves.push(shockwaveInstance);
		console.log(
			`💥 Shockwave triggered. Total active: ${this.activeShockwaves.length}`
		);
	}

	/**
	 * Update all active shockwave animations
	 * @param {number} deltaTime - Time since last frame
	 */
	update(deltaTime) {
		for (let i = this.activeShockwaves.length - 1; i >= 0; i--) {
			const shockwave = this.activeShockwaves[i];

			shockwave.timer += deltaTime;
			const progress = shockwave.timer / SHOCKWAVE.DURATION;

			if (progress >= 1.0) {
				// Shockwave completed - remove from scene and array
				this.engine.removeFromScene(shockwave.mesh);
				shockwave.mesh.material.dispose(); // Clean up material
				this.activeShockwaves.splice(i, 1);
				continue;
			}

			// Expand ring
			const scale = progress * SHOCKWAVE.MAX_RADIUS;
			shockwave.mesh.scale.setScalar(scale);

			// Fade opacity
			shockwave.mesh.material.opacity =
				SHOCKWAVE.OPACITY_START * (1.0 - progress);
		}
	}

	/**
	 * Check if any shockwaves are currently active
	 * @returns {boolean} True if any shockwave is active
	 */
	isShockwaveActive() {
		return this.activeShockwaves.length > 0;
	}

	/**
	 * Get number of active shockwaves
	 * @returns {number} Number of active shockwaves
	 */
	getActiveCount() {
		return this.activeShockwaves.length;
	}
}
