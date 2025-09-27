/**
 * Core Three.js engine managing scene, renderer, camera and render loop
 */
import { SCENE, RENDERER } from '../utils/Config.js';

export class Engine {
	constructor() {
		this.scene = null;
		this.renderer = null;
		this.camera = null;
		this.clock = new THREE.Clock();

		this.initScene();
		this.initRenderer();
		this.initCamera();
		this.initLighting();

		// Handle window resize
		window.addEventListener('resize', () => this.onWindowResize());

		// Start render loop
		this.animate();
	}

	/**
	 * Initialize the Three.js scene
	 */
	initScene() {
		this.scene = new THREE.Scene();
		this.scene.background = new THREE.Color(RENDERER.CLEAR_COLOR);
	}

	/**
	 * Initialize the WebGL renderer
	 */
	initRenderer() {
		this.renderer = new THREE.WebGLRenderer({
			antialias: RENDERER.ANTIALIAS,
			alpha: RENDERER.ALPHA,
		});
		this.renderer.setSize(window.innerWidth, window.innerHeight);
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

		// Add renderer to DOM
		document.body.appendChild(this.renderer.domElement);
	}

	/**
	 * Initialize the camera with proper positioning
	 */
	initCamera() {
		this.camera = new THREE.PerspectiveCamera(
			SCENE.CAMERA_FOV,
			window.innerWidth / window.innerHeight,
			SCENE.NEAR_PLANE,
			SCENE.FAR_PLANE
		);

		// Position camera at an angle to see the terrain
		this.camera.position.set(0, SCENE.CAMERA_HEIGHT, SCENE.CAMERA_DISTANCE);
		this.camera.lookAt(0, 0, 0);
	}

	/**
	 * Add lighting to the scene
	 */
	initLighting() {
		// Ambient light for general illumination
		const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
		this.scene.add(ambientLight);

		// Directional light (sun) with shadows
		const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
		directionalLight.position.set(500, 500, 500); // Higher position for large terrain
		directionalLight.castShadow = true;

		// Configure shadow properties for large terrain
		directionalLight.shadow.mapSize.width = 2048;
		directionalLight.shadow.mapSize.height = 2048;
		directionalLight.shadow.camera.near = 0.5;
		directionalLight.shadow.camera.far = 2000; // Much larger shadow distance
		directionalLight.shadow.camera.left = -6000; // Expanded shadow bounds
		directionalLight.shadow.camera.right = 6000;
		directionalLight.shadow.camera.top = 6000;
		directionalLight.shadow.camera.bottom = -6000;

		this.scene.add(directionalLight);
	}

	/**
	 * Handle window resize events
	 */
	onWindowResize() {
		this.camera.aspect = window.innerWidth / window.innerHeight;
		this.camera.updateProjectionMatrix();
		this.renderer.setSize(window.innerWidth, window.innerHeight);
	}

	/**
	 * Main render loop
	 */
	animate() {
		requestAnimationFrame(() => this.animate());

		const deltaTime = this.clock.getDelta();

		// Notify all registered update callbacks
		if (this.onUpdate) {
			this.onUpdate(deltaTime);
		}

		this.renderer.render(this.scene, this.camera);
	}

	/**
	 * Set the update callback for the render loop
	 * @param {function} callback - Function to call each frame with deltaTime
	 */
	setUpdateCallback(callback) {
		this.onUpdate = callback;
	}

	/**
	 * Get the renderer's DOM element for raycasting
	 * @returns {HTMLElement} Canvas element
	 */
	getRendererDomElement() {
		return this.renderer.domElement;
	}

	/**
	 * Add an object to the scene
	 * @param {THREE.Object3D} object - Object to add
	 */
	addToScene(object) {
		this.scene.add(object);
	}

	/**
	 * Remove an object from the scene
	 * @param {THREE.Object3D} object - Object to remove
	 */
	removeFromScene(object) {
		this.scene.remove(object);
	}

	/**
	 * Get the main camera for raycasting
	 * @returns {THREE.Camera} The camera
	 */
	getCamera() {
		return this.camera;
	}

	/**
	 * Get the scene for raycasting
	 * @returns {THREE.Scene} The scene
	 */
	getScene() {
		return this.scene;
	}
}
