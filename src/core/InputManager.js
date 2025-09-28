/**
 * Input manager for handling mouse interactions and raycasting
 */

export class InputManager {
	constructor(engine, terrain) {
		this.engine = engine;
		this.terrain = terrain;
		this.raycaster = new THREE.Raycaster();
		this.mouse = new THREE.Vector2();

		// Current mouse world position (for hover indicator)
		this.mouseWorldPos = new THREE.Vector3();
		this.isMouseOverTerrain = false;

		// Event callbacks
		this.onTerrainClick = null;
		this.onTerrainHover = null;

		this.initEventListeners();
	}

	/**
	 * Set up mouse event listeners
	 */
	initEventListeners() {
		const canvas = this.engine.getRendererDomElement();

		canvas.addEventListener('mousemove', (event) =>
			this.onMouseMove(event)
		);
		canvas.addEventListener('contextmenu', (event) => {
			event.preventDefault(); // Prevent right-click menu
			this.onRightClick(event);
		});
		canvas.addEventListener('mouseleave', () => this.onMouseLeave());
	}

	/**
	 * Handle mouse move events for hover effects
	 * @param {MouseEvent} event - Mouse event
	 */
	onMouseMove(event) {
		this.updateMousePosition(event);
		this.performRaycast();
	}

	/**
	 * Handle right-click events for explosions
	 * @param {MouseEvent} event - Mouse event
	 */
	onRightClick(event) {
		this.updateMousePosition(event);
		const intersection = this.performRaycast();

		if (intersection && this.onTerrainClick) {
			this.onTerrainClick(intersection.point);
		}
	}

	/**
	 * Handle mouse leaving the canvas
	 */
	onMouseLeave() {
		this.isMouseOverTerrain = false;
		if (this.onTerrainHover) {
			this.onTerrainHover(null);
		}
	}

	/**
	 * Update normalized mouse coordinates from screen coordinates
	 * @param {MouseEvent} event - Mouse event
	 */
	updateMousePosition(event) {
		const rect = this.engine
			.getRendererDomElement()
			.getBoundingClientRect();

		this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
		this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
	}

	/**
	 * Perform raycasting to detect terrain intersection
	 * @returns {Object|null} Intersection object or null
	 */
	performRaycast() {
		this.raycaster.setFromCamera(this.mouse, this.engine.getCamera());

		// Check intersection with terrain mesh
		const terrainMesh = this.terrain.getMesh();
		const intersects = this.raycaster.intersectObject(terrainMesh);

		if (intersects.length > 0) {
			const intersection = intersects[0];
			this.mouseWorldPos.copy(intersection.point);
			this.isMouseOverTerrain = true;

			// Notify hover callback
			if (this.onTerrainHover) {
				this.onTerrainHover(this.mouseWorldPos);
			}

			return intersection;
		} else {
			this.isMouseOverTerrain = false;

			// Notify hover callback with null (no hover)
			if (this.onTerrainHover) {
				this.onTerrainHover(null);
			}

			return null;
		}
	}

	/**
	 * Set callback for terrain click events
	 * @param {function} callback - Function to call with world position
	 */
	setTerrainClickCallback(callback) {
		this.onTerrainClick = callback;
	}

	/**
	 * Set callback for terrain hover events
	 * @param {function} callback - Function to call with world position or null
	 */
	setTerrainHoverCallback(callback) {
		this.onTerrainHover = callback;
	}

	/**
	 * Get current mouse world position (if over terrain)
	 * @returns {THREE.Vector3} World position
	 */
	getMouseWorldPosition() {
		return this.mouseWorldPos.clone();
	}

	/**
	 * Check if mouse is currently over terrain
	 * @returns {boolean} True if over terrain
	 */
	isOverTerrain() {
		return this.isMouseOverTerrain;
	}
}
