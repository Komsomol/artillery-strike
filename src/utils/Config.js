/**
 * Configuration constants for the Artillery Strike 3D system
 * All magic numbers should be defined here for easy tweaking
 */

export const SCENE = {
	TERRAIN_SIZE: 10000,
	TERRAIN_COLOR: 0x3a7d44,
	CAMERA_HEIGHT: 200, // Lower camera for closer view
	CAMERA_DISTANCE: 300, // Closer camera position
	CAMERA_FOV: 75,
	NEAR_PLANE: 0.1,
	FAR_PLANE: 15000, // Increased to accommodate larger terrain
};

export const INDICATOR = {
	RADIUS: 2,
	COLOR: 0xffaa00,
	OPACITY: 0.5,
	SEGMENTS: 32,
};

// DRAMATIC EXPLOSION SYSTEM CONFIGURATION
export const FIREBALL = {
	PARTICLE_COUNT: 600,
	INITIAL_SPEED_MIN: 15, // Much faster initial burst
	INITIAL_SPEED_MAX: 35, // High velocity for dramatic height
	GRAVITY: -8, // Stronger gravity for better arcs
	DRAG: 0.98, // Less drag for more distance
	SIZE_MIN: 0.5,
	SIZE_MAX: 2.5, // Larger particles for visibility
	LIFETIME_MIN: 1.5, // Much longer duration
	LIFETIME_MAX: 2.8,

	// Color transition phases (slower transitions)
	PHASE_1_END: 0.15, // Quick white-hot flash
	PHASE_2_END: 0.4, // Extended fireball phase

	// Enhanced colors for dramatic effect
	COLOR_WHITE: 0xffffff,
	COLOR_YELLOW: 0xffff00,
	COLOR_ORANGE_1: 0xff8800,
	COLOR_ORANGE_2: 0xff4400,
	COLOR_RED_1: 0xff2200,
	COLOR_RED_2: 0x880000,
};

export const DEBRIS = {
	PARTICLE_COUNT: 150,
	INITIAL_SPEED_MIN: 20, // Fast debris ejection
	INITIAL_SPEED_MAX: 45, // Very high velocity
	GRAVITY: -10, // Strong gravity for ballistic arcs
	DRAG: 0.99, // Minimal air resistance
	SIZE_MIN: 0.2,
	SIZE_MAX: 0.8,
	LIFETIME_MIN: 2.0, // Long flight time
	LIFETIME_MAX: 4.0,

	// Different debris types
	CHUNK_PROBABILITY: 0.3, // 30% large chunks
	SPARK_PROBABILITY: 0.4, // 40% sparks
	DIRT_PROBABILITY: 0.3, // 30% dirt/dust

	// Colors for different materials
	COLOR_METAL: 0x404040, // Dark grey metal
	COLOR_SPARK: 0xffaa00, // Orange sparks
	COLOR_DIRT: 0x4a2c2a, // Brown dirt
	COLOR_ROCK: 0x666666, // Grey rock
};

export const SMOKE = {
	PARTICLE_COUNT: 200,
	INITIAL_SPEED_MIN: 3, // Gentle initial rise
	INITIAL_SPEED_MAX: 8,
	RISE_SPEED: 5, // Buoyancy effect
	EXPANSION_RATE: 1.5, // How fast smoke expands
	LIFETIME_MIN: 4.0, // Long-lasting smoke
	LIFETIME_MAX: 8.0,
	SIZE_MIN: 1.0,
	SIZE_MAX: 6.0, // Large smoke clouds

	// Spawn timing after explosion start
	SPAWN_DELAY: 0.2,

	// Colors
	COLOR_DARK: 0x222222, // Dark smoke
	COLOR_LIGHT: 0x888888, // Light smoke
};

export const WIND = {
	FORCE: 2.0, // Wind strength (adjustable)
	DIRECTION: 45, // Wind direction in degrees (0-360)
	TURBULENCE: 0.5, // Random variation strength
	GROUND_EFFECT: 0.3, // Reduced wind near ground
};

export const FLASH = {
	DURATION: 0.15, // Brief bright flash
	SIZE_START: 0.5,
	SIZE_END: 8.0, // Large flash radius
	COLOR: 0xffffff,
	INTENSITY: 2.0,
};

export const SHOCKWAVE = {
	MAX_RADIUS: 15, // Large ground shockwave
	DURATION: 0.4,
	COLOR: 0xffaa44,
	OPACITY_START: 0.8,
	HEIGHT: 0.1, // Slightly raised ring
};

export const ARTILLERY_ROUND = {
	TIME_TO_IMPACT: 1.0, // Very fast 1-second impact
	PROJECTILE_SPEED: 1000, // Much faster for 1-second flight time
	SPEED_MULTIPLIER: 1.0, // Easy speed control (adjust this to change speed)

	// Trajectory from artillery position
	ARTILLERY_DISTANCE_BEHIND: 800, // Distance behind camera where artillery is located
	ARTILLERY_HEIGHT: 50, // Height of artillery unit
	ARTILLERY_SPREAD: 200, // Random variation in artillery position
	FLIGHT_HEIGHT: 500, // Fixed height above ground for round travel

	// 180mm Artillery Shell appearance (larger and brighter for visibility)
	PROJECTILE_NOSE_RADIUS: 1.5, // Larger pointed nose for visibility
	PROJECTILE_NOSE_HEIGHT: 3, // Taller nose cone
	PROJECTILE_BODY_RADIUS: 1.5, // Larger body for visibility
	PROJECTILE_BODY_HEIGHT: 6, // Longer shell body
	PROJECTILE_COLOR: 0xff4400, // Bright orange for high visibility

	// Smoke trail
	TRAIL_LENGTH: 30, // Number of trail segments
	TRAIL_COLOR: 0xffffff, // White smoke trail
	TRAIL_OPACITY: 1.0, // Full opacity
	TRAIL_WIDTH: 2.0, // Wider trail

	// Targeting line
	SHOW_TARGETING_LINE: true, // Show the trajectory line
	TARGETING_LINE_COLOR: 0x00ff00, // Bright green targeting line
	TARGETING_LINE_OPACITY: 1.0, // Full opacity for visibility
};

export const RENDERER = {
	ANTIALIAS: true,
	ALPHA: false,
	CLEAR_COLOR: 0x87ceeb, // Sky blue background
};
