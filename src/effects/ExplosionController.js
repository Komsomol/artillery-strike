/**
 * ExplosionController - orchestrates the complete dramatic explosion sequence
 * Sequence: Artillery Round → Impact → Flash → Shockwave → Fireball → Debris → Smoke (with proper timing)
 */
import { FireballParticles } from './FireballParticles.js';
import { DebrisParticles } from './DebrisParticles.js';
import { SmokeParticles } from './SmokeParticles.js';
import { Flash } from './Flash.js';
import { Shockwave } from './Shockwave.js';
import { ArtilleryRound } from './ArtilleryRound.js';
import { SMOKE, DEBRIS } from '../utils/Config.js';

export class ExplosionController {
	constructor(engine) {
		this.engine = engine;

		// Initialize all effect systems
		this.artilleryRound = new ArtilleryRound(engine);
		this.flash = new Flash(engine);
		this.shockwave = new Shockwave(engine);
		this.fireball = new FireballParticles(engine);
		this.debris = new DebrisParticles(engine);
		this.smoke = new SmokeParticles(engine);

		// Timing system for sequential effects
		this.activeExplosions = [];

		console.log(
			'💥 ExplosionController initialized with artillery rounds and all effects'
		);
	}

	/**
	 * Fire an artillery round that will explode on impact
	 * @param {THREE.Vector3} position - Target position for artillery strike
	 */
	triggerArtilleryStrike(position) {
		console.log(
			`🚀 ARTILLERY STRIKE called on (${position.x.toFixed(
				2
			)}, ${position.z.toFixed(2)})`
		);

		// Fire artillery round with explosion callback
		this.artilleryRound.fireRound(position, (impactPosition) => {
			this.triggerExplosion(impactPosition);
		});
	}

	/**
	 * Trigger a complete dramatic explosion sequence (called on artillery impact)
	 * @param {THREE.Vector3} position - Explosion center position
	 */
	triggerExplosion(position) {
		console.log(
			`🔥 DRAMATIC EXPLOSION at (${position.x.toFixed(
				2
			)}, ${position.z.toFixed(2)})`
		);

		// Create explosion timing sequence
		const explosion = {
			position: position.clone(),
			timer: 0,
			phase: 'flash', // flash → shockwave → fireball → debris → smoke
		};

		// Immediate effects (impact)
		this.flash.trigger(position);
		this.shockwave.trigger(position);

		// Start fireball immediately for dramatic effect
		this.fireball.emit(position);

		this.activeExplosions.push(explosion);
	}

	/**
	 * Update all explosion effects and manage timing
	 * @param {number} deltaTime - Time since last frame
	 */
	update(deltaTime) {
		// Update all effect systems (including artillery rounds)
		this.artilleryRound.update(deltaTime);
		this.flash.update(deltaTime);
		this.shockwave.update(deltaTime);
		this.fireball.update(deltaTime);
		this.debris.update(deltaTime);
		this.smoke.update(deltaTime);

		// Manage explosion sequences
		for (let i = this.activeExplosions.length - 1; i >= 0; i--) {
			const explosion = this.activeExplosions[i];
			explosion.timer += deltaTime;

			// Trigger debris after brief delay (for realism)
			if (explosion.phase === 'flash' && explosion.timer >= 0.05) {
				this.debris.emit(explosion.position);
				explosion.phase = 'debris';
				console.log('💎 Debris launched');
			}

			// Trigger smoke after debris starts
			if (
				explosion.phase === 'debris' &&
				explosion.timer >= SMOKE.SPAWN_DELAY
			) {
				this.smoke.emit(explosion.position);
				explosion.phase = 'smoke';
				console.log('💨 Smoke billowing');
			}

			// Remove completed explosions (when all effects are done)
			if (explosion.phase === 'smoke' && explosion.timer >= 10.0) {
				this.activeExplosions.splice(i, 1);
			}
		}
	}

	/**
	 * Get current wind settings from smoke system
	 * @returns {Object} Wind configuration
	 */
	getWindSettings() {
		return this.smoke.getWindSettings();
	}

	/**
	 * Set wind parameters for smoke effects
	 * @param {number} force - Wind strength
	 * @param {number} direction - Wind direction in degrees (0-360)
	 */
	setWind(force, direction) {
		this.smoke.setWind(force, direction);
		console.log(`🌬️ Wind updated: ${force} force, ${direction}° direction`);
	}

	/**
	 * Check if any effects are currently active
	 * @returns {boolean} True if any explosion effects are running
	 */
	hasActiveEffects() {
		return (
			this.artilleryRound.hasActiveRounds() ||
			this.flash.isFlashActive() ||
			this.shockwave.isShockwaveActive() ||
			this.fireball.isActive() ||
			this.debris.isActive() ||
			this.smoke.isActive()
		);
	}

	/**
	 * Get total active particle count across all systems
	 * @returns {number} Total particles
	 */
	getTotalParticleCount() {
		return (
			this.fireball.getParticleCount() +
			this.debris.getParticleCount() +
			this.smoke.getParticleCount()
		);
	}

	/**
	 * Get performance stats
	 * @returns {Object} Performance information
	 */
	getPerformanceStats() {
		return {
			activeExplosions: this.activeExplosions.length,
			activeArtilleryRounds: this.artilleryRound.getActiveRoundCount(),
			totalParticles: this.getTotalParticleCount(),
			fireballParticles: this.fireball.getParticleCount(),
			debrisParticles: this.debris.getParticleCount(),
			smokeParticles: this.smoke.getParticleCount(),
			flashActive: this.flash.isFlashActive(),
			shockwaveActive: this.shockwave.isShockwaveActive(),
		};
	}

	/**
	 * Cleanup all effects (for testing/debugging)
	 */
	clearAllEffects() {
		this.activeExplosions = [];
		this.artilleryRound.clearAllRounds();
		// Note: Individual systems will clean up their own particles naturally
		console.log('🧹 All explosion effects cleared');
	}
}
