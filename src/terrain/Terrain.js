/**
 * Terrain system - flat green plane for artillery strikes
 */
import { SCENE } from '../utils/Config.js';

export class Terrain {
	constructor(engine) {
		this.engine = engine;
		this.mesh = null;

		this.createTerrain();
	}

	/**
	 * Create the flat terrain plane
	 */
	createTerrain() {
		// Create plane geometry
		const geometry = new THREE.PlaneGeometry(
			SCENE.TERRAIN_SIZE,
			SCENE.TERRAIN_SIZE,
			10,
			10 // Segments for better lighting
		);

		// Create material with grass-like color
		const material = new THREE.MeshLambertMaterial({
			color: SCENE.TERRAIN_COLOR,
		});

		// Create mesh
		this.mesh = new THREE.Mesh(geometry, material);

		// Rotate to be horizontal (Three.js planes are vertical by default)
		this.mesh.rotation.x = -Math.PI / 2;
		this.mesh.position.y = 0;

		// Enable shadow receiving
		this.mesh.receiveShadow = true;

		// Add to scene
		this.engine.addToScene(this.mesh);
	}

	/**
	 * Get the terrain mesh for raycasting
	 * @returns {THREE.Mesh} The terrain mesh
	 */
	getMesh() {
		return this.mesh;
	}

	/**
	 * Get a random position on the terrain
	 * @returns {THREE.Vector3} Random position on terrain
	 */
	getRandomPosition() {
		const halfSize = SCENE.TERRAIN_SIZE / 2;
		return new THREE.Vector3(
			(Math.random() - 0.5) * SCENE.TERRAIN_SIZE,
			0,
			(Math.random() - 0.5) * SCENE.TERRAIN_SIZE
		);
	}

	/**
	 * Check if a position is within terrain bounds
	 * @param {THREE.Vector3} position - Position to check
	 * @returns {boolean} True if within bounds
	 */
	isPositionValid(position) {
		const halfSize = SCENE.TERRAIN_SIZE / 2;
		return (
			Math.abs(position.x) <= halfSize && Math.abs(position.z) <= halfSize
		);
	}
}
