/**
 * Core Three.js engine managing scene, renderer, camera and render loop
 */
import { SCENE, RENDERER } from '../utils/Config.js';

// Import OrbitControls from CDN (since Three.js is loaded from CDN)
// Note: OrbitControls will be available as THREE.OrbitControls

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

		// Add orbit controls for debugging (with error handling)
		try {
			this.controls = new THREE.OrbitControls(
				this.camera,
				this.renderer.domElement
			);
			this.controls.enableDamping = true;
			this.controls.dampingFactor = 0.05;
			this.controls.target.set(0, 0, 0);

			// Configure mouse controls: left-click orbit, right-click for explosions
			this.controls.mouseButtons = {
				LEFT: THREE.MOUSE.ROTATE,
				MIDDLE: THREE.MOUSE.DOLLY,
				RIGHT: null, // Disable right-click rotation
			};

			console.log(
				'✅ OrbitControls loaded successfully - Left click to orbit, right click to fire'
			);
		} catch (error) {
			console.warn('⚠️ OrbitControls failed to load:', error.message);
			console.log('🎮 Mouse controls disabled');
		}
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

		// Configure ultra high-res shadow properties
		directionalLight.shadow.mapSize.width = 8192;
		directionalLight.shadow.mapSize.height = 8192;
		directionalLight.shadow.camera.near = 0.5;
		directionalLight.shadow.camera.far = 2000; // Much larger shadow distance
		directionalLight.shadow.camera.left = -6000; // Expanded shadow bounds
		directionalLight.shadow.camera.right = 6000;
		directionalLight.shadow.camera.top = 6000;
		directionalLight.shadow.camera.bottom = -6000;

		this.scene.add(directionalLight);

		// Add debug helpers
		this.addDebugHelpers();
	}

	/**
	 * Add visual debugging helpers
	 */
	addDebugHelpers() {
		// Ground grid
		const groundGridSize = 1000;
		const groundGrid = new THREE.GridHelper(
			groundGridSize,
			50,
			0x888888,
			0x444444
		);
		groundGrid.position.y = 0.1; // Slightly above ground to avoid z-fighting
		this.scene.add(groundGrid);

		// Vertical grid for height reference
		const verticalGrid = new THREE.GridHelper(600, 20, 0x888888, 0x444444);
		verticalGrid.rotation.x = Math.PI / 2; // Rotate to vertical
		verticalGrid.position.y = 300; // Center at 300 units height
		this.scene.add(verticalGrid);

		// Axis helper
		const axesHelper = new THREE.AxesHelper(200);
		this.scene.add(axesHelper);

		console.log('🔧 Debug helpers added: grid, vertical reference, axes');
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

		// Update orbit controls
		if (this.controls) {
			this.controls.update();
		}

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
