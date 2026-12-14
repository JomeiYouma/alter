// ============================================================
// GLOBAL CONFIGURATION
// ============================================================

export const CONFIG = {
  skyline: {
  horizon: {
    texturePath: '/textures/auramgl.png',
    positionX:   -2,
    positionY:    22.3,
    positionZ:    80,   // positive: in front of the camera (which looks towards Z+)
    width:        70,
    height:       45,
    opacity:      1.0,
  },
  lateral: {
    texturePath: '/textures/lateral.png',
    positionX:   5,  // behind the second left bg row
    positionY:    2,
    positionZ:    0,   // positive as well
    width:        20,
    height:       5,
    opacity:      0.9,
  },
},
  // ── Camera ───────────────────────────────────────────────────────────────────
  camera: {
    fov: 50,
    nearClip: 0.01,
    farClip: 1000,
    initialPreset: "a",
    travelDurationMs: 900,
    mouseRotateSpeed: 0.003,
    mousePanSpeed: 0.005,
    keyboardMoveSpeed: 0.02,
    /** SHIFT+scroll zoom speed (physical forward/backward move) */
    shiftScrollSpeed: 0.3,
    presets: {
      a: {
        position: { x: -0.4, y: 0.1, z: 0.04 },
        rotation: { x: 0.07, y: 4.39, z: 0.0 },
      },
      b: {
        position: { x: -0.28, y: 0.19, z: -0.57 },
        rotation: { x: 0.03, y: 3.31, z: 0.0 },
      },
      c: {
        position: { x: -0.63, y: 0.12, z: 0.75 },
        rotation: { x: 0.14, y: -1.29, z: 0.0 },
      },
    },
  },

  // ── Road ─────────────────────────────────────────────────────────────────────
  road: {
    /**
     * GLB/glTF file for one road segment (a square tile).
     * null → Three.js fallback geometry.
     */
    glbPath: "/source/new_road.gltf",

    /** Z length of a segment (must match the GLB size). */
    segmentLength: 2,

    /** Lane width. */
    laneWidth: 0.35,

    /** Gap between the inner edges of the two lanes. */
    laneGap: 0.05,

    /** X offset of the centre of the whole roadway. */
    centerOffsetX: -0.225,

    /** Small Y offset against z-fighting. */
    overlayY: 0.012,

    /** Number of segments visible at once. */
    segmentCount: 25,

    /** Road texture repeat on the plane (x = width, y = length) */
    textureRepeat: { x: 1, y: 1 },

    // ── Fallback geometry ──────────────────────────────────────────────────
    fallback: {
      roadColor: 0x222222,
      markingColor: 0xffffff,
      markingWidth: 0.03,
      markingDashLength: 0.4,
      markingDashGap: 0.4,
    },
  },

  // ── Sidewalk & buildings ──────────────────────────────────────────────────────────
  sidewalk: {
    /** Sidewalk colour */
    color: 0x444444,
    /** Width of each sidewalk (on each side) */
    width: 6,
    /** Sidewalk height */
    height: 0.03,
    /** Slightly below the road */
    offsetY: -0.01,
  },

  buildings: {
    fog: {
    start: 20,   // distance where the fade starts
    end:   40,   // distance where a building is fully transparent
    color: 0x000000, // black = skybox background
  },
    background: {
      rowOffsetX: 0.8, // extra X distance outwards compared to the foreground row
      scaleMult: 2, // twice as large
      poolSize: 8, // fewer slots (foreground has ~15-20)
      spacingFixed: 6, // wider spacing → sparser
      spacingRandom: false,
      spacingMin: 5,
      spacingMax: 10,
      spawnLeft: true,
      spawnRight: true,
    },
    /**
     * GLB paths available for buildings.
     * [] → fallback geometry only.
     */
    glbPaths: [
      "/source/bat1.glb",
      "/source/bat3.glb",
      "/source/bat4.glb",
      "/source/bat5.glb",
      "/source/bat6.glb",
      "/source/bat7.glb",
      "/source/bat8.glb",
      "/source/bat9.glb",
      "/source/bat10.glb",
      "/source/bat11.glb",
      "/source/bat12.glb",
      "/source/bat13.glb",
    ],

    /** Target size (largest dimension) applied to each building. */
    targetSize: 2,

    /** Fixed distance between two consecutive buildings on the same side.
     *  Ignored when spacingRandom = true. */
    spacingFixed: 4,

    /** When true, spacing is random within [spacingMin, spacingMax]. */
    spacingRandom: true,
    spacingMin: 1,
    spacingMax: 2.5,

    /** X offset from the outer edge of the roadway. */
    sideOffsetX: 0.8,

    /** Y offset applied after automatic grounding. */
    heightOffset: 0.0,

    /** Enable spawning on the left / right side */
    spawnLeft: true,
    spawnRight: true,

    /** Max number of active buildings per side. */
    poolSize: 15,

    // ── Fallback geometry ──────────────────────────────────────────────────
    fallback: {
      colors: [0x445566, 0x334455, 0x556677, 0x223344, 0x667788],
      widthMin: 0.6,
      widthMax: 1.2,
      heightMin: 0.8,
      heightMax: 2.5,
      depthMin: 0.6,
      depthMax: 1.4,
    },
  },

  /** Camera Y rotation threshold (radians, raw HUD value):
   *  right-side buildings are hidden when camera.rotation.y > threshold. */
 buildingRightHideThresholdRad: -2.20,

  // ── Scroll ───────────────────────────────────────────────────────────────────
  scroll: {
    maxSpeed: 0.1,
    deceleration: 0.0012,
    accelerationSteps: [
      { targetSpeed: 0.018, durationMs: 280 },
      { targetSpeed: 0.024, durationMs: 320 },
      { targetSpeed: 0.031, durationMs: 480 },
      { targetSpeed: 0.046, durationMs: 840 },
      { targetSpeed: 0.13, durationMs: 1020 },
    ],
  },

  // ── Moto ─────────────────────────────────────────────────────────────────────
  moto: {
    /** Wheel radius (scene units); adjust if the rotation looks too fast or too slow. */
    wheelRadius: 0.05,
    targetSize: 0.35,
    wheelGroundOffset: 0.007,
    baseZ: 0.25,
    baseX: -0.1,
    surge: {
      distance: 2,
      surgeDurationMs: 1170,
      pauseDurationMs: 900,
      returnDurationMs: 2000,
    },
    highSpeedMotion: {
      minSpeedRatio: 0.1,
      leanAmplitudeRad: 0.06,
      leanLoopMs: 7000,
      foreAftAmplitude: 0.03,
      foreAftLoopMs: 9000,
      fadeInPerSec: 3.5,
      fadeOutPerSec: 2.0,
    },
  },
};
