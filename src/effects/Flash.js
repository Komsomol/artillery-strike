/**
 * Flash effect - bright initial impact burst (supports multiple simultaneous flashes)
 */
import { FLASH } from '../utils/Config.js';

export class Flash {
	constructor(engine) {
		this.engine = engine;
		this.activeFlashes = []; // Array to track multiple flash instances

		// Shared geometry for efficiency
		this.geometry = new THREE.SphereGeometry(1, 16, 12);
	}

	/**
	 * Trigger flash at position
	 * @param {THREE.Vector3} position - Flash center position
	 */
	trigger(position) {
		// Create new flash instance
		const material = new THREE.MeshBasicMaterial({
			color: FLASH.COLOR,
			transparent: true,
			opacity: 1.0,
			blending: THREE.AdditiveBlending,
		});

		const mesh = new THREE.Mesh(this.geometry, material);
		mesh.position.copy(position);
		mesh.scale.setScalar(FLASH.SIZE_START);

		// Add to scene
		this.engine.addToScene(mesh);

		// Track this flash instance
		const flashInstance = {
			mesh: mesh,
			timer: 0,
			active: true,
		};

		this.activeFlashes.push(flashInstance);
		console.log(
			`⚡ Flash triggered. Total active: ${this.activeFlashes.length}`
		);
	}

	/**
	 * Update all active flash animations
	 * @param {number} deltaTime - Time since last frame
	 */
	update(deltaTime) {
		for (let i = this.activeFlashes.length - 1; i >= 0; i--) {
			const flash = this.activeFlashes[i];

			flash.timer += deltaTime;
			const progress = flash.timer / FLASH.DURATION;

			if (progress >= 1.0) {
				// Flash completed - remove from scene and array
				this.engine.removeFromScene(flash.mesh);
				flash.mesh.material.dispose(); // Clean up material
				this.activeFlashes.splice(i, 1);
				continue;
			}

			// Expand and fade
			const scale =
				FLASH.SIZE_START +
				(FLASH.SIZE_END - FLASH.SIZE_START) * progress;
			flash.mesh.scale.setScalar(scale);

			// Rapid fade
			flash.mesh.material.opacity = (1.0 - progress) * FLASH.INTENSITY;
		}
	}

	/**
	 * Check if any flashes are currently active
	 * @returns {boolean} True if any flash is active
	 */
	isFlashActive() {
		return this.activeFlashes.length > 0;
	}

	/**
	 * Get number of active flashes
	 * @returns {number} Number of active flashes
	 */
	getActiveCount() {
		return this.activeFlashes.length;
	}
}
