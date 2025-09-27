/**
 * Fireball particle system - core explosion effect with physics simulation
 */
import { FIREBALL } from '../utils/Config.js';
import { randomFloat, randomPointOnHemisphere } from '../utils/MathUtils.js';

export class FireballParticles {
	constructor(engine) {
		this.engine = engine;

		// Particle system properties
		this.particles = [];
		this.geometry = null;
		this.material = null;
		this.points = null;

		// Pre-allocate arrays for performance
		this.positions = null;
		this.colors = null;
		this.sizes = null;

		this.createParticleSystem();

		// Debug: Verify method exists
		console.log(
			'🔥 FireballParticles constructor - ensureBufferCapacity method:',
			typeof this.ensureBufferCapacity
		);
	}

	/**
	 * Create the particle system geometry and material
	 */
	createParticleSystem() {
		// Create buffer geometry for particles
		this.geometry = new THREE.BufferGeometry();

		// Create point material
		this.material = new THREE.PointsMaterial({
			size: 1.0,
			transparent: true,
			opacity: 1.0,
			vertexColors: true,
			sizeAttenuation: true, // Size decreases with distance
			blending: THREE.AdditiveBlending, // Additive blending for fire effect
		});

		// Create points mesh
		this.points = new THREE.Points(this.geometry, this.material);

		// Initialize with empty arrays
		this.initializeBuffers();
	}

	/**
	 * Initialize buffer arrays for particles
	 */
	initializeBuffers() {
		// Start with capacity for multiple explosions
		const initialCapacity = FIREBALL.PARTICLE_COUNT * 5; // Support 5 simultaneous explosions

		// Allocate arrays
		this.positions = new Float32Array(initialCapacity * 3); // x, y, z
		this.colors = new Float32Array(initialCapacity * 3); // r, g, b
		this.sizes = new Float32Array(initialCapacity); // size

		// Set buffer attributes
		this.geometry.setAttribute(
			'position',
			new THREE.BufferAttribute(this.positions, 3)
		);
		this.geometry.setAttribute(
			'color',
			new THREE.BufferAttribute(this.colors, 3)
		);
		this.geometry.setAttribute(
			'size',
			new THREE.BufferAttribute(this.sizes, 1)
		);

		// Set draw range to 0 initially (no particles)
		this.geometry.setDrawRange(0, 0);
	}

	/**
	 * Ensure buffer arrays have enough capacity for all particles
	 * @param {number} requiredCapacity - Required number of particles
	 */
	ensureBufferCapacity(requiredCapacity) {
		const currentCapacity = this.positions.length / 3;

		if (requiredCapacity > currentCapacity) {
			// Double the capacity to accommodate growth
			const newCapacity = Math.max(requiredCapacity, currentCapacity * 2);

			// Create new larger arrays
			const newPositions = new Float32Array(newCapacity * 3);
			const newColors = new Float32Array(newCapacity * 3);
			const newSizes = new Float32Array(newCapacity);

			// Copy existing data
			newPositions.set(this.positions);
			newColors.set(this.colors);
			newSizes.set(this.sizes);

			// Update arrays
			this.positions = newPositions;
			this.colors = newColors;
			this.sizes = newSizes;

			// Update buffer attributes
			this.geometry.setAttribute(
				'position',
				new THREE.BufferAttribute(this.positions, 3)
			);
			this.geometry.setAttribute(
				'color',
				new THREE.BufferAttribute(this.colors, 3)
			);
			this.geometry.setAttribute(
				'size',
				new THREE.BufferAttribute(this.sizes, 1)
			);

			console.log(
				`🔥 Fireball buffer expanded to ${newCapacity} particles`
			);
		}
	}

	/**
	 * Emit particles from a specific position
	 * @param {THREE.Vector3} position - Explosion center position
	 */
	emit(position) {
		// DON'T clear existing particles - allow multiple simultaneous explosions
		// this.particles = []; // REMOVED - this was causing explosions to disappear

		const startIndex = this.particles.length; // Start index for new particles

		// Create new particles and add to existing array
		for (let i = 0; i < FIREBALL.PARTICLE_COUNT; i++) {
			this.createParticle(position, startIndex + i);
		}

		// Expand buffer arrays if needed
		this.ensureBufferCapacity(this.particles.length);

		// Add to scene
		if (!this.points.parent) {
			this.engine.addToScene(this.points);
		}

		// Update geometry with new particle data
		this.updateGeometry();

		console.log(
			`🔥 Fireball: ${this.particles.length} total particles active`
		);
	}

	/**
	 * Create a single particle
	 * @param {THREE.Vector3} center - Explosion center
	 * @param {number} index - Particle index
	 */
	createParticle(center, index) {
		// Get random point on hemisphere for initial direction
		const direction = randomPointOnHemisphere();
		const speed = randomFloat(
			FIREBALL.INITIAL_SPEED_MIN,
			FIREBALL.INITIAL_SPEED_MAX
		);

		const particle = {
			// Position
			position: center.clone(),

			// Velocity (direction * speed)
			velocity: direction.multiplyScalar(speed),

			// Life properties
			life: 1.0, // Start at full life
			maxLife: randomFloat(FIREBALL.LIFETIME_MIN, FIREBALL.LIFETIME_MAX),

			// Visual properties
			size: FIREBALL.SIZE_MIN,

			// Index in buffer arrays
			index: index,
		};

		this.particles.push(particle);
	}

	/**
	 * Update all particles
	 * @param {number} deltaTime - Time since last frame
	 */
	update(deltaTime) {
		if (this.particles.length === 0) return;

		// Update each particle
		for (let i = this.particles.length - 1; i >= 0; i--) {
			const particle = this.particles[i];

			// Update physics
			this.updateParticlePhysics(particle, deltaTime);

			// Remove dead particles first
			if (particle.life <= 0) {
				this.particles.splice(i, 1);
				continue;
			}

			// Update visual properties using array index
			this.updateParticleVisuals(particle, i);
		}

		// Update geometry with new particle data
		this.updateGeometry();

		// Remove from scene if no particles left
		if (this.particles.length === 0 && this.points.parent) {
			this.engine.removeFromScene(this.points);
		}
	}

	/**
	 * Update particle physics (position, velocity, life)
	 * @param {Object} particle - Particle to update
	 * @param {number} deltaTime - Time since last frame
	 */
	updateParticlePhysics(particle, deltaTime) {
		// Apply gravity
		particle.velocity.y += FIREBALL.GRAVITY * deltaTime;

		// Apply drag
		particle.velocity.multiplyScalar(FIREBALL.DRAG);

		// Update position
		particle.position.add(
			particle.velocity.clone().multiplyScalar(deltaTime)
		);

		// Update life
		particle.life -= deltaTime / particle.maxLife;

		// Clamp life to 0-1 range
		particle.life = Math.max(0, particle.life);
	}

	/**
	 * Update particle visual properties (color, size)
	 * @param {Object} particle - Particle to update
	 * @param {number} index - Array index of the particle
	 */
	updateParticleVisuals(particle, index) {
		const lifePercent = particle.life;
		const agePercent = 1.0 - lifePercent; // 0 = just born, 1 = about to die

		// Calculate color based on age
		const color = this.getParticleColor(agePercent);

		// Calculate size based on age
		particle.size = this.getParticleSize(agePercent);

		// Set particle data in buffers using array index
		// Position
		this.positions[index * 3] = particle.position.x;
		this.positions[index * 3 + 1] = particle.position.y;
		this.positions[index * 3 + 2] = particle.position.z;

		// Color
		this.colors[index * 3] = color.r;
		this.colors[index * 3 + 1] = color.g;
		this.colors[index * 3 + 2] = color.b;

		// Size
		this.sizes[index] = particle.size;
	}

	/**
	 * Get particle color based on age percentage
	 * @param {number} agePercent - Age from 0 (new) to 1 (old)
	 * @returns {Object} RGB color object
	 */
	getParticleColor(agePercent) {
		const color = new THREE.Color();

		if (agePercent <= FIREBALL.PHASE_1_END) {
			// Phase 1: White to Yellow (0.0 - 0.2)
			const t = agePercent / FIREBALL.PHASE_1_END;
			color
				.setHex(FIREBALL.COLOR_WHITE)
				.lerp(new THREE.Color(FIREBALL.COLOR_YELLOW), t);
		} else if (agePercent <= FIREBALL.PHASE_2_END) {
			// Phase 2: Yellow to Orange (0.2 - 0.5)
			const t =
				(agePercent - FIREBALL.PHASE_1_END) /
				(FIREBALL.PHASE_2_END - FIREBALL.PHASE_1_END);
			color
				.setHex(FIREBALL.COLOR_YELLOW)
				.lerp(new THREE.Color(FIREBALL.COLOR_ORANGE_2), t);
		} else {
			// Phase 3: Orange to Red (0.5 - 1.0)
			const t =
				(agePercent - FIREBALL.PHASE_2_END) /
				(1.0 - FIREBALL.PHASE_2_END);
			color
				.setHex(FIREBALL.COLOR_ORANGE_2)
				.lerp(new THREE.Color(FIREBALL.COLOR_RED_2), t);
		}

		return color;
	}

	/**
	 * Get particle size based on age percentage
	 * @param {number} agePercent - Age from 0 (new) to 1 (old)
	 * @returns {number} Particle size
	 */
	getParticleSize(agePercent) {
		if (agePercent <= FIREBALL.PHASE_2_END) {
			// Grow during first two phases (0.0 - 0.5)
			const t = agePercent / FIREBALL.PHASE_2_END;
			return (
				FIREBALL.SIZE_MIN + (FIREBALL.SIZE_MAX - FIREBALL.SIZE_MIN) * t
			);
		} else {
			// Shrink during final phase (0.5 - 1.0)
			const t =
				(agePercent - FIREBALL.PHASE_2_END) /
				(1.0 - FIREBALL.PHASE_2_END);
			return (
				FIREBALL.SIZE_MAX + (FIREBALL.SIZE_MIN - FIREBALL.SIZE_MAX) * t
			);
		}
	}

	/**
	 * Update geometry buffers with current particle data
	 */
	updateGeometry() {
		// Set draw range to current particle count
		this.geometry.setDrawRange(0, this.particles.length);

		// Mark attributes as needing update
		if (this.particles.length > 0) {
			this.geometry.attributes.position.needsUpdate = true;
			this.geometry.attributes.color.needsUpdate = true;
			this.geometry.attributes.size.needsUpdate = true;
		}
	}

	/**
	 * Check if particle system has active particles
	 * @returns {boolean} True if particles are active
	 */
	isActive() {
		return this.particles.length > 0;
	}

	/**
	 * Get number of active particles
	 * @returns {number} Particle count
	 */
	getParticleCount() {
		return this.particles.length;
	}
}
