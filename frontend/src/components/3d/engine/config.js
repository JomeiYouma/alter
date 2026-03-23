// ============================================================
// CONFIGURATION GLOBALE
// ============================================================

export const CONFIG = {
  skyline: {
  horizon: {
    texturePath: '/textures/auramgl.png',
    positionX:   -2,
    positionY:    22.3,
    positionZ:    80,   // ← positif : devant la caméra (qui regarde vers Z+)
    width:        70,
    height:       45,
    opacity:      1.0,
  },
  lateral: {
    texturePath: '/textures/lateral.png',
    positionX:   5,  // derrière la 2e rangée bg gauche
    positionY:    2,
    positionZ:    0,   // ← positif aussi
    width:        20,
    height:       5,
    opacity:      0.9,
  },
},
  // ── Caméra ───────────────────────────────────────────────────────────────────
  camera: {
    fov: 50,
    nearClip: 0.01,
    farClip: 1000,
    initialPreset: "a",
    travelDurationMs: 900,
    mouseRotateSpeed: 0.003,
    mousePanSpeed: 0.005,
    keyboardMoveSpeed: 0.02,
    /** Vitesse de zoom SHIFT+scroll (déplacement physique avant/arrière) */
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

  // ── Route ────────────────────────────────────────────────────────────────────
  road: {
    /**
     * Fichier GLB du segment de route (un carreau carré).
     * null → fallback geometry Three.js.
     */
    glbPath: "/source/new_road.gltf",

    /** Longueur Z d'un segment (doit correspondre à la taille du GLB). */
    segmentLength: 2,

    /** Largeur d'une voie. */
    laneWidth: 0.35,

    /** Espacement entre les bords intérieurs des deux voies. */
    laneGap: 0.05,

    /** Décalage X du centre de la chaussée complète. */
    centerOffsetX: -0.225,

    /** Léger offset Y anti z-fighting. */
    overlayY: 0.012,

    /** Nombre de segments visibles simultanément. */
    segmentCount: 25,

    /** Répétition de la texture route1.png sur le plane (x = largeur, y = longueur) */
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

  // ── Bâtiments ────────────────────────────────────────────────────────────────
  sidewalk: {
    /** Couleur du trottoir */
    color: 0x444444,
    /** Largeur de chaque trottoir (de chaque côté) */
    width: 6,
    /** Hauteur du trottoir */
    height: 0.03,
    /** Légèrement en dessous de la route */
    offsetY: -0.01,
  },

  buildings: {
    fog: {
    start: 20,   // distance où le fondu commence (ajustez selon votre scène)
    end:   40,   // distance où l'immeuble est totalement transparent
    color: 0x000000, // noir = fond de votre skybox
  },
    background: {
      rowOffsetX: 0.8, // distance X en plus vers l'extérieur vs foreground
      scaleMult: 2, // 2x plus grands
      poolSize: 8, // moins de slots (foreground en a ~15-20)
      spacingFixed: 6, // espacement plus grand → moins denses
      spacingRandom: false,
      spacingMin: 5,
      spacingMax: 10,
      spawnLeft: true,
      spawnRight: true,
    },
    /**
     * Liste des chemins GLB disponibles pour les bâtiments.
     * [] → uniquement fallback geometry.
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

    /** Taille cible (dimension max) appliquée à chaque bâtiment. */
    targetSize: 2,

    /** Distance fixe entre deux bâtiments successifs sur un même côté.
     *  Ignoré si spacingRandom = true. */
    spacingFixed: 4,

    /** Si true, espace entre bâtiments = aléatoire dans [spacingMin, spacingMax]. */
    spacingRandom: true,
    spacingMin: 1,
    spacingMax: 2.5,

    /** Décalage X depuis le bord extérieur de la chaussée. */
    sideOffsetX: 0.8,

    /** Offset Y après la pose au sol automatique. */
    heightOffset: 0.0,

    /** Activer la génération côté gauche / droit */
    spawnLeft: true,
    spawnRight: true,

    /** Nombre max de bâtiments actifs en scène par côté. */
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

  /** Seuil rotation Y caméra (radians, valeur brute HUD) :
   *  les bâtiments côté droit sont masqués si camera.rotation.y > seuil. */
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
    /** Rayon des roues (unités scène) — ajuster si la rotation est trop rapide/lente. */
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
