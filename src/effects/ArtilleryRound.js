/**
 * Artillery Round effect - projectile that travels from artillery position to target
 * Features: Realistic artillery shell with targeting line
 */
import { ARTILLERY_ROUND } from '../utils/Config.js';

export class ArtilleryRound {
	constructor(engine) {
		this.engine = engine;

		// Active rounds in flight
		this.activeRounds = [];
	}

	/**
	 * Fire an artillery round at the target position
	 * @param {THREE.Vector3} targetPosition - Where the round will hit
	 * @param {Function} onImpactCallback - Called when round hits target
	 */
	fireRound(targetPosition, onImpactCallback) {
		console.log(
			`🎯 Firing artillery round at (${targetPosition.x.toFixed(
				1
			)}, ${targetPosition.z.toFixed(1)})`
		);

		// Calculate artillery position (behind camera with some variation)
		const cameraPos = this.engine.camera.position;
		const artilleryX =
			cameraPos.x +
			(Math.random() - 0.5) * ARTILLERY_ROUND.ARTILLERY_SPREAD;
		const artilleryZ =
			cameraPos.z +
			ARTILLERY_ROUND.ARTILLERY_DISTANCE_BEHIND +
			(Math.random() - 0.5) * ARTILLERY_ROUND.ARTILLERY_SPREAD;
		const artilleryY = ARTILLERY_ROUND.ARTILLERY_HEIGHT;

		const artilleryPosition = new THREE.Vector3(
			artilleryX,
			artilleryY + ARTILLERY_ROUND.FLIGHT_HEIGHT, // Add flight height
			artilleryZ
		);

		// Target position also at flight height
		const flightTargetPosition = targetPosition.clone();
		flightTargetPosition.y = ARTILLERY_ROUND.FLIGHT_HEIGHT;

		console.log(`🎯 Artillery at:`, artilleryPosition);
		console.log(`🎯 Flight target:`, flightTargetPosition);
		console.log(`🎯 Ground target:`, targetPosition);

		// 1. CREATE STRAIGHT TARGETING LINE (from artillery position to GROUND target)
		let targetingLine = null;
		if (ARTILLERY_ROUND.SHOW_TARGETING_LINE) {
			const lineGeometry = new THREE.BufferGeometry();
			const linePositions = new Float32Array([
				artilleryPosition.x,
				artilleryPosition.y,
				artilleryPosition.z, // Artillery position (at flight height)
				targetPosition.x,
				targetPosition.y,
				targetPosition.z, // GROUND target position
			]);
			lineGeometry.setAttribute(
				'position',
				new THREE.BufferAttribute(linePositions, 3)
			);

			const lineMaterial = new THREE.LineBasicMaterial({
				color: ARTILLERY_ROUND.TARGETING_LINE_COLOR,
				transparent: true,
				opacity: ARTILLERY_ROUND.TARGETING_LINE_OPACITY,
				linewidth: 5, // Make line thicker for visibility
			});

			targetingLine = new THREE.Line(lineGeometry, lineMaterial);
			this.engine.addToScene(targetingLine);
		}

		// 2. CREATE BULLET (proper artillery shell with cone nose)
		const bulletMaterial = new THREE.MeshBasicMaterial({
			color: ARTILLERY_ROUND.PROJECTILE_COLOR, // Use config color - bright orange
			transparent: false,
		});

		console.log(
			`🔴 Creating bullet with color:`,
			ARTILLERY_ROUND.PROJECTILE_COLOR.toString(16)
		);
		console.log(
			`🔴 Bullet size - nose radius:`,
			ARTILLERY_ROUND.PROJECTILE_NOSE_RADIUS,
			`body height:`,
			ARTILLERY_ROUND.PROJECTILE_BODY_HEIGHT
		);

		// Create bullet group
		const bullet = new THREE.Group();

		// Add nose cone (pointing down) - using config parameters
		const noseGeometry = new THREE.ConeGeometry(
			ARTILLERY_ROUND.PROJECTILE_NOSE_RADIUS,
			ARTILLERY_ROUND.PROJECTILE_NOSE_HEIGHT,
			8
		);
		const nose = new THREE.Mesh(noseGeometry, bulletMaterial);
		nose.position.y = ARTILLERY_ROUND.PROJECTILE_NOSE_HEIGHT / 2; // Position at front
		nose.rotation.x = Math.PI; // Point down
		nose.castShadow = true;
		bullet.add(nose);

		// Add body cylinder - using config parameters
		const bodyGeometry = new THREE.CylinderGeometry(
			ARTILLERY_ROUND.PROJECTILE_BODY_RADIUS,
			ARTILLERY_ROUND.PROJECTILE_BODY_RADIUS,
			ARTILLERY_ROUND.PROJECTILE_BODY_HEIGHT,
			8
		);
		const body = new THREE.Mesh(bodyGeometry, bulletMaterial);
		body.position.y = -ARTILLERY_ROUND.PROJECTILE_BODY_HEIGHT / 2;
		body.castShadow = true;
		bullet.add(body);

		// Position bullet at artillery position to start
		bullet.position.copy(artilleryPosition);

		// Ensure visibility
		bullet.visible = true;

		this.engine.addToScene(bullet);

		console.log(
			`🚀 Shell created at artillery position Y=${artilleryPosition.y}`
		);

		// 3. CREATE ROUND OBJECT - starts at artillery, travels toward ground target
		const direction = new THREE.Vector3()
			.subVectors(targetPosition, artilleryPosition)
			.normalize();

		const round = {
			bullet: bullet,
			targetingLine: targetingLine,
			currentPosition: artilleryPosition.clone(),
			targetPosition: targetPosition.clone(), // Explode at ground target
			flightTargetPosition: flightTargetPosition.clone(), // Not used for trajectory now
			artilleryPosition: artilleryPosition.clone(),
			velocity: direction.multiplyScalar(
				ARTILLERY_ROUND.PROJECTILE_SPEED
			),
			onImpact: onImpactCallback,
		};

		this.activeRounds.push(round);

		console.log(
			`🚀 Artillery round launched from height ${artilleryPosition.y}!`
		);
		return round;
	}

	/**
	 * Update all active artillery rounds
	 * @param {number} deltaTime - Time since last frame
	 */
	update(deltaTime) {
		if (this.activeRounds.length > 0) {
			console.log(
				`🚀 UPDATE CALLED: ${this.activeRounds.length} active rounds, deltaTime=${deltaTime}`
			);
		}

		for (let i = this.activeRounds.length - 1; i >= 0; i--) {
			const round = this.activeRounds[i];

			// Update round physics
			this.updateRoundPhysics(round, deltaTime);

			// Check for impact (when bullet reaches ground target area)
			const distanceToGroundTarget = round.currentPosition.distanceTo(
				round.targetPosition
			);
			if (distanceToGroundTarget <= 30) {
				// Close enough to target area
				console.log(
					`🎯 BULLET HIT GROUND TARGET: distance=${distanceToGroundTarget.toFixed(
						1
					)}`
				);
				this.impactRound(round, i);
			}
		}
	}

	/**
	 * Update physics for a single round
	 * @param {Object} round - Round to update
	 * @param {number} deltaTime - Time delta
	 */
	updateRoundPhysics(round, deltaTime) {
		// Store old position for comparison
		const oldPosition = round.currentPosition.clone();

		// Move bullet along velocity vector (straight line trajectory)
		round.currentPosition.add(
			round.velocity.clone().multiplyScalar(deltaTime)
		);

		// Update bullet visual position
		round.bullet.position.copy(round.currentPosition);

		// Orient bullet along velocity vector (nose pointing forward)
		const direction = round.velocity.clone().normalize();

		// Create a matrix to orient the bullet along the velocity direction
		const matrix = new THREE.Matrix4();
		const up = new THREE.Vector3(0, 1, 0);

		// If direction is parallel to up vector, use a different up vector
		if (Math.abs(direction.dot(up)) > 0.99) {
			up.set(0, 0, 1);
		}

		// Create rotation matrix to align bullet with velocity direction
		matrix.lookAt(new THREE.Vector3(0, 0, 0), direction, up);

		// Apply rotation to bullet (nose cone points in direction of travel)
		round.bullet.setRotationFromMatrix(matrix);

		// Adjust for cone orientation (nose cone is created pointing up, so rotate to point forward)
		round.bullet.rotateX(-Math.PI / 2);

		// Log movement periodically
		console.log(
			`📍 Bullet moving: (${round.currentPosition.x.toFixed(
				1
			)}, ${round.currentPosition.y.toFixed(
				1
			)}, ${round.currentPosition.z.toFixed(1)})`
		);
	}

	/**
	 * Handle round impact - cleanup and trigger explosion
	 * @param {Object} round - Round that impacted
	 * @param {number} index - Array index to remove
	 */
	impactRound(round, index) {
		console.log(`💥 Artillery round impacted!`);

		// Remove bullet and targeting line from scene
		if (round.bullet) {
			this.engine.removeFromScene(round.bullet);

			// Dispose of geometry and materials
			round.bullet.traverse((child) => {
				if (child.geometry) child.geometry.dispose();
				if (child.material) child.material.dispose();
			});
		}

		if (round.targetingLine) {
			this.engine.removeFromScene(round.targetingLine);
			round.targetingLine.geometry.dispose();
			round.targetingLine.material.dispose();
		}

		// Trigger explosion at original ground target position
		if (round.onImpact) {
			round.onImpact(round.targetPosition);
		}

		// Remove from active rounds
		this.activeRounds.splice(index, 1);

		console.log(
			`🗑️ Artillery round cleaned up. ${this.activeRounds.length} rounds remaining.`
		);
	}

	/**
	 * Clean up all active rounds
	 */
	dispose() {
		console.log(
			`🗑️ Disposing ${this.activeRounds.length} artillery rounds`
		);

		for (const round of this.activeRounds) {
			// Remove from scene
			if (round.bullet) {
				this.engine.removeFromScene(round.bullet);
				round.bullet.traverse((child) => {
					if (child.geometry) child.geometry.dispose();
					if (child.material) child.material.dispose();
				});
			}

			if (round.targetingLine) {
				this.engine.removeFromScene(round.targetingLine);
				round.targetingLine.geometry.dispose();
				round.targetingLine.material.dispose();
			}
		}

		this.activeRounds = [];
	}
}
