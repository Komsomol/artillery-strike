/**
 * Smoke particle system with realistic wind effects and buoyancy
 * Features: Rising smoke that drifts with wind, expansion, and atmospheric fade
 */
import { SMOKE, WIND } from '../utils/Config.js';
import { randomFloat } from '../utils/MathUtils.js';

export class SmokeParticles {
	constructor(engine) {
		this.engine = engine;

		// Particle system properties
		this.particles = [];
		this.geometry = null;
		this.material = null;
		this.points = null;

		// Wind properties (can be changed dynamically)
		this.windForce = WIND.FORCE;
		this.windDirection = WIND.DIRECTION; // Degrees
		this.windVector = this.calculateWindVector();

		// Pre-allocate arrays for performance
		this.positions = null;
		this.colors = null;
		this.sizes = null;

		this.createParticleSystem();
	}

	/**
	 * Calculate wind vector from direction and force
	 */
	calculateWindVector() {
		const radians = (this.windDirection * Math.PI) / 180;
		return new THREE.Vector3(
			Math.cos(radians) * this.windForce,
			0, // Wind is horizontal
			Math.sin(radians) * this.windForce
		);
	}

	/**
	 * Update wind parameters
	 * @param {number} force - Wind strength
	 * @param {number} direction - Wind direction in degrees (0-360)
	 */
	setWind(force, direction) {
		this.windForce = force;
		this.windDirection = direction;
		this.windVector = this.calculateWindVector();
	}

	/**
	 * Create the smoke particle system geometry and material
	 */
	createParticleSystem() {
		this.geometry = new THREE.BufferGeometry();

		// Use alpha blending for realistic smoke
		this.material = new THREE.PointsMaterial({
			size: 1.0,
			transparent: true,
			opacity: 0.6,
			vertexColors: true,
			sizeAttenuation: true,
			blending: THREE.NormalBlending,
		});

		this.points = new THREE.Points(this.geometry, this.material);
		this.initializeBuffers();
	}

	/**
	 * Initialize buffer arrays for smoke particles
	 */
	initializeBuffers() {
		// Start with capacity for multiple explosions
		const initialCapacity = SMOKE.PARTICLE_COUNT * 5; // Support 5 simultaneous explosions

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

			console.log(`💨 Smoke buffer expanded to ${newCapacity} particles`);
		}
	}

	/**
	 * Emit smoke from explosion center
	 * @param {THREE.Vector3} position - Explosion center position
	 */
	emit(position) {
		// DON'T clear existing particles - allow multiple simultaneous explosions
		const startIndex = this.particles.length;

		for (let i = 0; i < SMOKE.PARTICLE_COUNT; i++) {
			this.createSmokeParticle(position, startIndex + i);
		}

		// Expand buffer arrays if needed
		this.ensureBufferCapacity(this.particles.length);

		if (!this.points.parent) {
			this.engine.addToScene(this.points);
		}

		this.updateGeometry();

		console.log(
			`💨 Smoke: ${this.particles.length} total particles active`
		);
	}

	/**
	 * Create a single smoke particle with realistic properties
	 * @param {THREE.Vector3} center - Explosion center
	 * @param {number} index - Particle index
	 */
	createSmokeParticle(center, index) {
		// Create random initial direction (upward bias for smoke)
		const theta = Math.random() * Math.PI * 2; // Random horizontal direction
		const upwardBias = 0.8 + Math.random() * 0.4; // Strong upward tendency

		const dirX = Math.cos(theta) * (0.3 + Math.random() * 0.4); // Slight horizontal spread
		const dirY = upwardBias; // Mostly upward
		const dirZ = Math.sin(theta) * (0.3 + Math.random() * 0.4);

		const direction = new THREE.Vector3(dirX, dirY, dirZ).normalize();
		const speed = randomFloat(
			SMOKE.INITIAL_SPEED_MIN,
			SMOKE.INITIAL_SPEED_MAX
		);

		// Spawn at slightly random positions around center
		const spawnRadius = 1.0;
		const spawnOffset = new THREE.Vector3(
			(Math.random() - 0.5) * spawnRadius,
			Math.random() * 0.5, // Slight vertical spread
			(Math.random() - 0.5) * spawnRadius
		);

		const particle = {
			// Position and physics
			position: center.clone().add(spawnOffset),
			velocity: direction.multiplyScalar(speed),

			// Smoke-specific properties
			buoyancy: SMOKE.RISE_SPEED + Math.random() * 2, // Random buoyancy
			expansion: SMOKE.EXPANSION_RATE + Math.random() * 0.5,
			turbulence: Math.random() * WIND.TURBULENCE,

			// Life properties
			life: 1.0,
			maxLife: randomFloat(SMOKE.LIFETIME_MIN, SMOKE.LIFETIME_MAX),

			// Visual properties
			size: SMOKE.SIZE_MIN,
			opacity: 0.8 + Math.random() * 0.2,

			index: index,
		};

		this.particles.push(particle);
	}

	/**
	 * Update all smoke particles with wind effects
	 * @param {number} deltaTime - Time since last frame
	 */
	update(deltaTime) {
		if (this.particles.length === 0) return;

		for (let i = this.particles.length - 1; i >= 0; i--) {
			const particle = this.particles[i];

			this.updateSmokePhysics(particle, deltaTime);

			// Remove dead particles first
			if (particle.life <= 0) {
				this.particles.splice(i, 1);
				continue;
			}

			// Update visual properties using array index
			this.updateSmokeVisuals(particle, i);
		}

		this.updateGeometry();

		// Remove from scene if no particles left
		if (this.particles.length === 0 && this.points.parent) {
			this.engine.removeFromScene(this.points);
		}
	}

	/**
	 * Update smoke physics with wind and buoyancy
	 * @param {Object} particle - Smoke particle
	 * @param {number} deltaTime - Time delta
	 */
	updateSmokePhysics(particle, deltaTime) {
		// Apply buoyancy (upward force)
		particle.velocity.y += particle.buoyancy * deltaTime;

		// Apply wind with height-based variation
		const heightFactor = Math.min(particle.position.y / 10.0, 1.0); // Wind stronger at height
		const windEffect = this.windVector.clone().multiplyScalar(heightFactor);

		// Add turbulence for realistic smoke behavior
		const turbulenceForce = new THREE.Vector3(
			(Math.random() - 0.5) * particle.turbulence,
			(Math.random() - 0.5) * particle.turbulence * 0.5, // Less vertical turbulence
			(Math.random() - 0.5) * particle.turbulence
		);

		// Apply forces
		particle.velocity.add(windEffect.multiplyScalar(deltaTime));
		particle.velocity.add(turbulenceForce);

		// Apply drag (smoke slows down over time)
		particle.velocity.multiplyScalar(0.98);

		// Update position
		particle.position.add(
			particle.velocity.clone().multiplyScalar(deltaTime)
		);

		// Expand smoke size over time
		particle.size += particle.expansion * deltaTime;
		particle.size = Math.min(particle.size, SMOKE.SIZE_MAX);

		// Update life
		particle.life -= deltaTime / particle.maxLife;
		particle.life = Math.max(0, particle.life);
	}

	/**
	 * Update smoke visual properties
	 * @param {Object} particle - Smoke particle
	 * @param {number} index - Array index of the particle
	 */
	updateSmokeVisuals(particle, index) {
		const agePercent = 1.0 - particle.life;

		// Color transition from dark to light smoke
		const darkColor = new THREE.Color(SMOKE.COLOR_DARK);
		const lightColor = new THREE.Color(SMOKE.COLOR_LIGHT);
		const color = darkColor.lerp(lightColor, agePercent * 0.7);

		// Opacity fade - smoke becomes more transparent as it ages and rises
		const heightFade = Math.min(particle.position.y / 20.0, 1.0); // Fade with altitude
		const ageFade = particle.life * particle.life; // Quadratic age fade
		const finalOpacity =
			particle.opacity * ageFade * (1.0 - heightFade * 0.5);

		// Position
		this.positions[index * 3] = particle.position.x;
		this.positions[index * 3 + 1] = particle.position.y;
		this.positions[index * 3 + 2] = particle.position.z;

		// Color with opacity
		this.colors[index * 3] = color.r * finalOpacity;
		this.colors[index * 3 + 1] = color.g * finalOpacity;
		this.colors[index * 3 + 2] = color.b * finalOpacity;

		// Size
		this.sizes[index] = particle.size;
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
	 * Check if smoke system is active
	 * @returns {boolean} True if particles are active
	 */
	isActive() {
		return this.particles.length > 0;
	}

	/**
	 * Get number of active smoke particles
	 * @returns {number} Particle count
	 */
	getParticleCount() {
		return this.particles.length;
	}

	/**
	 * Get current wind settings
	 * @returns {Object} Wind configuration
	 */
	getWindSettings() {
		return {
			force: this.windForce,
			direction: this.windDirection,
		};
	}
}
