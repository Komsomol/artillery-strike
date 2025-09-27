/**
 * Debris particle system - realistic flying fragments with different materials
 * Features: Metal chunks, sparks, dirt particles with ballistic trajectories
 */
import { DEBRIS } from '../utils/Config.js';
import { randomFloat } from '../utils/MathUtils.js';

export class DebrisParticles {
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
	}

	/**
	 * Create the debris particle system geometry and material
	 */
	createParticleSystem() {
		this.geometry = new THREE.BufferGeometry();

		// Use regular blending for realistic debris
		this.material = new THREE.PointsMaterial({
			size: 1.0,
			transparent: true,
			vertexColors: true,
			sizeAttenuation: true,
		});

		this.points = new THREE.Points(this.geometry, this.material);
		this.initializeBuffers();
	}

	/**
	 * Initialize buffer arrays for debris particles
	 */
	initializeBuffers() {
		// Start with capacity for multiple explosions
		const initialCapacity = DEBRIS.PARTICLE_COUNT * 5; // Support 5 simultaneous explosions

		this.positions = new Float32Array(initialCapacity * 3);
		this.colors = new Float32Array(initialCapacity * 3);
		this.sizes = new Float32Array(initialCapacity);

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

		this.geometry.setDrawRange(0, 0);
	}

	/**
	 * Ensure buffer arrays have enough capacity for all particles
	 * @param {number} requiredCapacity - Required number of particles
	 */
	ensureBufferCapacity(requiredCapacity) {
		const currentCapacity = this.positions.length / 3;

		if (requiredCapacity > currentCapacity) {
			const newCapacity = Math.max(requiredCapacity, currentCapacity * 2);

			const newPositions = new Float32Array(newCapacity * 3);
			const newColors = new Float32Array(newCapacity * 3);
			const newSizes = new Float32Array(newCapacity);

			newPositions.set(this.positions);
			newColors.set(this.colors);
			newSizes.set(this.sizes);

			this.positions = newPositions;
			this.colors = newColors;
			this.sizes = newSizes;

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
				`💎 Debris buffer expanded to ${newCapacity} particles`
			);
		}
	}

	/**
	 * Emit debris from explosion center
	 * @param {THREE.Vector3} position - Explosion center position
	 */
	emit(position) {
		// DON'T clear existing particles - allow multiple simultaneous explosions
		const startIndex = this.particles.length;

		for (let i = 0; i < DEBRIS.PARTICLE_COUNT; i++) {
			this.createDebrisParticle(position, startIndex + i);
		}

		// Expand buffer arrays if needed
		this.ensureBufferCapacity(this.particles.length);

		if (!this.points.parent) {
			this.engine.addToScene(this.points);
		}

		this.updateGeometry();

		console.log(
			`💎 Debris: ${this.particles.length} total particles active`
		);
	}

	/**
	 * Create a single debris particle with realistic properties
	 * @param {THREE.Vector3} center - Explosion center
	 * @param {number} index - Particle index
	 */
	createDebrisParticle(center, index) {
		// Determine debris type based on probability
		const rand = Math.random();
		let debrisType = 'spark';

		if (rand < DEBRIS.CHUNK_PROBABILITY) {
			debrisType = 'chunk';
		} else if (rand < DEBRIS.CHUNK_PROBABILITY + DEBRIS.DIRT_PROBABILITY) {
			debrisType = 'dirt';
		}

		// Create random ejection direction (full sphere for debris)
		const theta = Math.random() * Math.PI * 2; // 0 to 360 degrees
		const phi = Math.acos(1 - Math.random()); // Proper sphere distribution

		// Convert to cartesian coordinates
		const dirX = Math.sin(phi) * Math.cos(theta);
		const dirY = Math.cos(phi); // Bias upward slightly
		const dirZ = Math.sin(phi) * Math.sin(theta);

		// Add upward bias for more dramatic effect
		const upwardBias = 0.3;
		const finalDirY = Math.max(dirY, -0.2) + upwardBias;

		const direction = new THREE.Vector3(dirX, finalDirY, dirZ).normalize();

		// Speed varies by debris type
		let speed = randomFloat(
			DEBRIS.INITIAL_SPEED_MIN,
			DEBRIS.INITIAL_SPEED_MAX
		);
		if (debrisType === 'chunk') {
			speed *= 0.8; // Heavier chunks slower
		} else if (debrisType === 'spark') {
			speed *= 1.3; // Sparks faster
		}

		const particle = {
			// Position and physics
			position: center.clone(),
			velocity: direction.multiplyScalar(speed),

			// Rotation for realism
			rotation: Math.random() * Math.PI * 2,
			rotationSpeed: (Math.random() - 0.5) * 10, // Spinning debris

			// Life properties
			life: 1.0,
			maxLife: randomFloat(DEBRIS.LIFETIME_MIN, DEBRIS.LIFETIME_MAX),

			// Visual properties
			debrisType: debrisType,
			size: this.getDebrisSizeByType(debrisType),

			// Ground collision
			hasHitGround: false,

			index: index,
		};

		this.particles.push(particle);
	}

	/**
	 * Get size based on debris type
	 * @param {string} type - Debris type ('chunk', 'spark', 'dirt')
	 * @returns {number} Particle size
	 */
	getDebrisSizeByType(type) {
		switch (type) {
			case 'chunk':
				return randomFloat(0.4, 0.8); // Large chunks
			case 'spark':
				return randomFloat(0.1, 0.3); // Small sparks
			case 'dirt':
				return randomFloat(0.2, 0.5); // Medium dirt
			default:
				return randomFloat(DEBRIS.SIZE_MIN, DEBRIS.SIZE_MAX);
		}
	}

	/**
	 * Get color based on debris type and age
	 * @param {string} type - Debris type
	 * @param {number} agePercent - Age from 0 (new) to 1 (old)
	 * @returns {THREE.Color} Debris color
	 */
	getDebrisColor(type, agePercent) {
		const color = new THREE.Color();

		switch (type) {
			case 'chunk':
				// Metal chunks - grey with hot glow initially
				if (agePercent < 0.1) {
					color.setHex(0xff4400); // Hot orange initially
				} else {
					color
						.setHex(DEBRIS.COLOR_METAL)
						.lerp(new THREE.Color(0x222222), agePercent * 0.5);
				}
				break;

			case 'spark':
				// Sparks - bright orange fading to dark
				color
					.setHex(DEBRIS.COLOR_SPARK)
					.lerp(new THREE.Color(0x440000), agePercent);
				break;

			case 'dirt':
				// Dirt - brown fading to darker
				color
					.setHex(DEBRIS.COLOR_DIRT)
					.lerp(new THREE.Color(0x221111), agePercent * 0.3);
				break;

			default:
				color.setHex(DEBRIS.COLOR_ROCK);
		}

		return color;
	}

	/**
	 * Update all debris particles
	 * @param {number} deltaTime - Time since last frame
	 */
	update(deltaTime) {
		if (this.particles.length === 0) return;

		for (let i = this.particles.length - 1; i >= 0; i--) {
			const particle = this.particles[i];

			this.updateDebrisPhysics(particle, deltaTime);

			// Remove dead particles first
			if (particle.life <= 0) {
				this.particles.splice(i, 1);
				continue;
			}

			// Update visual properties using array index
			this.updateDebrisVisuals(particle, i);
		}

		this.updateGeometry();

		// Remove from scene if no particles left
		if (this.particles.length === 0 && this.points.parent) {
			this.engine.removeFromScene(this.points);
		}
	}

	/**
	 * Update debris physics with ground collision
	 * @param {Object} particle - Debris particle
	 * @param {number} deltaTime - Time delta
	 */
	updateDebrisPhysics(particle, deltaTime) {
		// Apply gravity
		particle.velocity.y += DEBRIS.GRAVITY * deltaTime;

		// Apply minimal drag
		particle.velocity.multiplyScalar(DEBRIS.DRAG);

		// Update rotation
		particle.rotation += particle.rotationSpeed * deltaTime;

		// Update position
		particle.position.add(
			particle.velocity.clone().multiplyScalar(deltaTime)
		);

		// Ground collision detection
		if (particle.position.y <= 0 && !particle.hasHitGround) {
			particle.hasHitGround = true;
			particle.position.y = 0;

			// Bounce with energy loss
			particle.velocity.y = Math.abs(particle.velocity.y) * 0.3;
			particle.velocity.x *= 0.7;
			particle.velocity.z *= 0.7;

			// Slow down rotation after hitting ground
			particle.rotationSpeed *= 0.5;

			// Sparks die quickly after hitting ground
			if (particle.debrisType === 'spark') {
				particle.maxLife = Math.min(
					particle.maxLife,
					(1.0 - particle.life) * particle.maxLife + 0.5
				);
			}
		}

		// Update life
		particle.life -= deltaTime / particle.maxLife;
		particle.life = Math.max(0, particle.life);
	}

	/**
	 * Update debris visual properties
	 * @param {Object} particle - Debris particle
	 * @param {number} index - Array index of the particle
	 */
	updateDebrisVisuals(particle, index) {
		const agePercent = 1.0 - particle.life;
		const color = this.getDebrisColor(particle.debrisType, agePercent);

		// Size changes based on type and age
		let size = particle.size;
		if (particle.debrisType === 'spark') {
			// Sparks shrink as they cool
			size *= 0.3 + 0.7 * particle.life;
		}

		// Fade alpha as particle ages
		const alpha = particle.life * particle.life; // Quadratic fade for realism

		// Position
		this.positions[index * 3] = particle.position.x;
		this.positions[index * 3 + 1] = particle.position.y;
		this.positions[index * 3 + 2] = particle.position.z;

		// Color with alpha fade
		this.colors[index * 3] = color.r * alpha;
		this.colors[index * 3 + 1] = color.g * alpha;
		this.colors[index * 3 + 2] = color.b * alpha;

		// Size
		this.sizes[index] = size;
	}

	/**
	 * Update geometry buffers
	 */
	updateGeometry() {
		this.geometry.setDrawRange(0, this.particles.length);

		if (this.particles.length > 0) {
			this.geometry.attributes.position.needsUpdate = true;
			this.geometry.attributes.color.needsUpdate = true;
			this.geometry.attributes.size.needsUpdate = true;
		}
	}

	/**
	 * Check if debris system is active
	 * @returns {boolean} True if particles are active
	 */
	isActive() {
		return this.particles.length > 0;
	}

	/**
	 * Get number of active debris particles
	 * @returns {number} Particle count
	 */
	getParticleCount() {
		return this.particles.length;
	}
}
