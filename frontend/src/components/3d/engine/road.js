// ============================================================
// MODULE : ROUTE (segments infinis, deux voies + trottoirs)
// Texture appliquée directement sur le plan — pas de GLB.
// ============================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { scene } from './scene.js';

const cfg = CONFIG.road;
const sw  = CONFIG.sidewalk;

// ── Texture de route ──────────────────────────────────────────────────────────

const roadTexture = new THREE.TextureLoader().load('/textures/route1.png');
roadTexture.wrapS = THREE.RepeatWrapping;
roadTexture.wrapT = THREE.RepeatWrapping;
roadTexture.repeat.set(cfg.textureRepeat.x, cfg.textureRepeat.y);

// ── Géométrie d'un segment ────────────────────────────────────────────────────

function createSidewalk(side) {
  const roadHalfWidth = cfg.laneWidth + cfg.laneGap / 2;
  const x = side === 'left'
    ? cfg.centerOffsetX - roadHalfWidth - sw.width / 2
    : cfg.centerOffsetX + roadHalfWidth + sw.width / 2;

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sw.width, sw.height, cfg.segmentLength),
    new THREE.MeshStandardMaterial({ color: sw.color })
  );
  mesh.position.set(x, sw.offsetY + sw.height / 2, 0);
  return mesh;
}

function createSegment() {
  const group = new THREE.Group();

  const totalWidth = cfg.laneWidth * 2 + cfg.laneGap;
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(totalWidth, cfg.segmentLength),
    new THREE.MeshStandardMaterial({ map: roadTexture })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(cfg.centerOffsetX, cfg.overlayY, 0);
  group.add(road);

  group.add(createSidewalk('left'));
  group.add(createSidewalk('right'));

  return group;
}

// ── Pool de segments ──────────────────────────────────────────────────────────

/** @type {THREE.Group[]} */
export const segments = [];

const recycleMinZ = -cfg.segmentLength;
const recycleSpan = cfg.segmentCount * cfg.segmentLength;

for (let i = 0; i < cfg.segmentCount; i++) {
  const seg = new THREE.Group();
  seg.add(createSegment());
  seg.position.set(0, 0, i * cfg.segmentLength);
  scene.add(seg);
  segments.push(seg);
}

// ── Update ────────────────────────────────────────────────────────────────────

export function updateRoadSegments(delta) {
  for (const seg of segments) {
    seg.position.z -= delta;
    if (seg.position.z < recycleMinZ) {
      seg.position.z += recycleSpan;
    }
  }
}