/**
 * Artillery Strike 3D - DRAMATIC EXPLOSION SYSTEM
 *
 * Features complete multi-layered explosion effects:
 * - Three.js engine with scene, camera, renderer
 * - Flat terrain plane with mouse interaction
 * - Target indicator (hover ring)
 * - DRAMATIC explosion sequence:
 *   → Flash (bright impact burst)
 *   → Shockwave (expanding ground ring)
 *   → Fireball particles (600 particles, high velocity)
 *   → Debris particles (150 realistic fragments)
 *   → Smoke particles (200 with wind effects)
 */

import { Engine } from './core/Engine.js';
import { InputManager } from './core/InputManager.js';
import { Terrain } from './terrain/Terrain.js';
import { TargetIndicator } from './terrain/TargetIndicator.js';
import { ExplosionController } from './effects/ExplosionController.js';

class ArtilleryStrike {
	constructor() {
		this.engine = null;
		this.inputManager = null;
		this.terrain = null;
		this.targetIndicator = null;
		this.explosionController = null;

		this.init();
	}

	/**
	 * Initialize all systems
	 */
	init() {
		console.log('Artillery Strike 3D - Phase 1 Starting...');

		// Initialize core engine
		this.engine = new Engine();
		console.log('✓ Engine initialized');

		// Create terrain
		this.terrain = new Terrain(this.engine);
		console.log('✓ Terrain created');

		// Create target indicator
		this.targetIndicator = new TargetIndicator(this.engine);
		console.log('✓ Target indicator created');

		// Create dramatic explosion system
		this.explosionController = new ExplosionController(this.engine);
		console.log('✓ Dramatic explosion system initialized');

		// Set up input manager
		this.inputManager = new InputManager(this.engine, this.terrain);
		this.setupInputCallbacks();
		console.log('✓ Input manager configured');

		// Set up update loop
		this.engine.setUpdateCallback((deltaTime) => this.update(deltaTime));

		console.log(
			'🎯 ARTILLERY STRIKE SYSTEM READY! Right-click terrain to fire, left-click to orbit camera!'
		);

		// Setup keyboard controls for wind
		this.setupKeyboardControls();

		// Log current wind settings
		const windSettings = this.explosionController.getWindSettings();
		console.log(
			`🌬️ Wind: ${windSettings.force} force, ${windSettings.direction}° direction`
		);
		console.log(
			'🎮 Controls: Arrow keys to change wind direction, +/- to change wind force'
		);
	}

	/**
	 * Set up input event callbacks
	 */
	setupInputCallbacks() {
		// Handle terrain hover for target indicator
		this.inputManager.setTerrainHoverCallback((position) => {
			this.targetIndicator.updatePosition(position);
		});

		// Handle terrain clicks for dramatic explosions
		this.inputManager.setTerrainClickCallback((position) => {
			this.triggerExplosion(position);
		});
	}

	/**
	 * Trigger an artillery strike at the specified position
	 * @param {THREE.Vector3} position - World position for artillery target
	 */
	triggerExplosion(position) {
		// Ensure position is at ground level
		const targetPos = position.clone();
		targetPos.y = 0;

		// Fire artillery round that will explode on impact
		this.explosionController.triggerArtilleryStrike(targetPos);

		// Log performance stats
		const stats = this.explosionController.getPerformanceStats();
		console.log(
			`� Artillery fired! Active rounds: ${stats.activeArtilleryRounds}`
		);
	}

	/**
	 * Setup keyboard controls for wind effects
	 */
	setupKeyboardControls() {
		document.addEventListener('keydown', (event) => {
			const windSettings = this.explosionController.getWindSettings();
			let newForce = windSettings.force;
			let newDirection = windSettings.direction;

			switch (event.key) {
				case 'ArrowUp':
					newDirection = 90; // North
					break;
				case 'ArrowDown':
					newDirection = 270; // South
					break;
				case 'ArrowLeft':
					newDirection = 180; // West
					break;
				case 'ArrowRight':
					newDirection = 0; // East
					break;
				case '+':
				case '=':
					newForce = Math.min(newForce + 0.5, 10); // Max wind force
					break;
				case '-':
					newForce = Math.max(newForce - 0.5, 0); // Min wind force
					break;
			}

			if (
				newForce !== windSettings.force ||
				newDirection !== windSettings.direction
			) {
				this.explosionController.setWind(newForce, newDirection);
			}
		});
	}

	/**
	 * Update all systems
	 * @param {number} deltaTime - Time since last frame
	 */
	update(deltaTime) {
		// Update target indicator
		this.targetIndicator.update(deltaTime);

		// Update dramatic explosion system
		this.explosionController.update(deltaTime);
	}
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
	new ArtilleryStrike();
});
