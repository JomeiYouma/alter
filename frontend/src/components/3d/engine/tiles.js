// ============================================================
// MODULE : TUILES INFINIES (sol + routes)
// ============================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { scene } from './scene.js';

/**
 * Crée un groupe «tuile» composé du sol gris et des deux routes noires.
 * Les ensembles immeuble+route (SDM.glb) sont ajoutés séparément via
 * applyBuildingToTile() une fois le modèle chargé.
 * @param {number} x
 * @param {number} z
 * @returns {THREE.Group}
 */
export function createTileGroup(x = 0, z = 0) {
  const group = new THREE.Group();

  // Sol
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.MeshStandardMaterial({ color: 0xcccccc })
  );
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);

  // Voie gauche
  const roadLeft = new THREE.Mesh(
    new THREE.PlaneGeometry(CONFIG.road.laneWidth, CONFIG.road.tileLength),
    new THREE.MeshStandardMaterial({ color: 0x222222 })
  );
  roadLeft.position.set(CONFIG.road.laneCenterX.left, CONFIG.road.overlayY, 0);
  roadLeft.rotation.x = -Math.PI / 2;
  group.add(roadLeft);

  // Voie droite
  const roadRight = new THREE.Mesh(
    new THREE.PlaneGeometry(CONFIG.road.laneWidth, CONFIG.road.tileLength),
    new THREE.MeshStandardMaterial({ color: 0x222222 })
  );
  roadRight.position.set(CONFIG.road.laneCenterX.right, CONFIG.road.overlayY, 0);
  roadRight.rotation.x = -Math.PI / 2;
  group.add(roadRight);

  group.position.set(CONFIG.road.centerOffsetX, 0, z);
  return group;
}

// ── Pool de tuiles ────────────────────────────────────────────────────────────

const { spacing, backwardRows, forwardRows } = CONFIG.tiles;
const totalRows = backwardRows + forwardRows + 1;

/** Z minimum avant recyclage */
export const recycleMinZ  = -(backwardRows + 1) * spacing;
/** Span total de recyclage */
export const recycleSpanZ = totalRows * spacing;

/** @type {THREE.Group[]} */
export const tiles = [];

for (let row = -backwardRows; row <= forwardRows; row++) {
  const tile = createTileGroup(0, row * spacing);
  scene.add(tile);
  tiles.push(tile);
}
