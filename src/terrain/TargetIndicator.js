/**
 * Target indicator - hover ring that follows mouse cursor on terrain
 */
import { INDICATOR } from '../utils/Config.js';

export class TargetIndicator {
	constructor(engine) {
		this.engine = engine;
		this.mesh = null;
		this.visible = false;

		this.createIndicator();
	}

	/**
	 * Create the ring indicator mesh
	 */
	createIndicator() {
		// Create ring geometry
		const geometry = new THREE.RingGeometry(
			INDICATOR.RADIUS * 0.8, // Inner radius
			INDICATOR.RADIUS, // Outer radius
			INDICATOR.SEGMENTS // Segments for smooth circle
		);

		// Create material with transparency
		const material = new THREE.MeshBasicMaterial({
			color: INDICATOR.COLOR,
			transparent: true,
			opacity: INDICATOR.OPACITY,
			side: THREE.DoubleSide,
		});

		// Create mesh
		this.mesh = new THREE.Mesh(geometry, material);

		// Rotate to be horizontal on the ground
		this.mesh.rotation.x = -Math.PI / 2;
		this.mesh.position.y = 0.01; // Slightly above terrain to avoid z-fighting

		// Start invisible
		this.mesh.visible = false;

		// Add to scene
		this.engine.addToScene(this.mesh);
	}

	/**
	 * Show the indicator at a specific position
	 * @param {THREE.Vector3} position - World position to show indicator
	 */
	showAt(position) {
		if (position) {
			this.mesh.position.x = position.x;
			this.mesh.position.z = position.z;
			this.mesh.visible = true;
			this.visible = true;
		}
	}

	/**
	 * Hide the indicator
	 */
	hide() {
		this.mesh.visible = false;
		this.visible = false;
	}

	/**
	 * Update indicator position (called from mouse hover)
	 * @param {THREE.Vector3|null} position - Mouse world position or null
	 */
	updatePosition(position) {
		if (position) {
			this.showAt(position);
		} else {
			this.hide();
		}
	}

	/**
	 * Get current indicator position
	 * @returns {THREE.Vector3} Current position
	 */
	getPosition() {
		return new THREE.Vector3(
			this.mesh.position.x,
			0, // Always at ground level
			this.mesh.position.z
		);
	}

	/**
	 * Check if indicator is currently visible
	 * @returns {boolean} True if visible
	 */
	isVisible() {
		return this.visible;
	}

	/**
	 * Update method for animation (if needed later)
	 * @param {number} deltaTime - Time since last frame
	 */
	update(deltaTime) {
		// Could add pulsing animation or other effects here
		// For Phase 1, we keep it simple
	}
}
