// ============================================================
// MODULE: BUILDINGS (fixed pool, recycled in sync with the road)
//
// Two rows per side:
//   - foreground: main row (close to the road)
//   - background: back row (further out, larger, sparser)
//     Background buildings are shifted in Z by half the fg spacing so they
//     fall between two fg buildings and fill the visual gaps.
// ============================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { scene } from './scene.js';
import { gltfLoader } from './loader.js';
import { camera } from './camera.js';

// ── Distance fog (buildings only) ─────────────────────────────────────────────
// Injected via onBeforeCompile so it does not affect the background planes
// (MeshBasicMaterial) or the road.
//
// CONFIG.buildings.fog:
//   start: Z distance (from the camera) where the fog starts           e.g. 20
//   end:   Z distance where buildings are fully invisible             e.g. 40
//   color: fog colour (must match the skybox)                         e.g. 0x000000

function applyDistanceFog(material) {
  const fogCfg = CONFIG.buildings.fog;
  material.transparent = true;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.fogStart = { value: fogCfg.start };
    shader.uniforms.fogEnd   = { value: fogCfg.end };
    shader.uniforms.fogColor = { value: new THREE.Color(fogCfg.color) };

    // Prepend the uniforms to the fragment shader
    shader.fragmentShader = `
      uniform float fogStart;
      uniform float fogEnd;
      uniform vec3  fogColor;
    ` + shader.fragmentShader;

    // Apply the fog to the final gl_FragColor
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
      float depth    = gl_FragCoord.z / gl_FragCoord.w;
      float fogFactor = smoothstep(fogStart, fogEnd, depth);
      gl_FragColor.a  *= (1.0 - fogFactor);
      if (gl_FragColor.a < 0.01) discard;
      `
    );
  };
}

const cfg  = CONFIG.buildings;
const road = CONFIG.road;

const halfRoadWidth = road.laneWidth + road.laneGap / 2;
const leftEdgeX     = road.centerOffsetX - halfRoadWidth - cfg.sideOffsetX;
const rightEdgeX    = road.centerOffsetX + halfRoadWidth + cfg.sideOffsetX;

// Background row: pushed outwards by rowOffsetX
const leftBgX  = leftEdgeX  - cfg.background.rowOffsetX;
const rightBgX = rightEdgeX + cfg.background.rowOffsetX;

// ── Templates GLB ─────────────────────────────────────────────────────────────

const glbTemplates = [];
let glbReady = cfg.glbPaths.length === 0;

if (cfg.glbPaths.length > 0) {
  let loaded = 0;
  for (const path of cfg.glbPaths) {
    gltfLoader.load(
  path,
  (gltf) => {
    const model = gltf.scene;
    const box    = new THREE.Box3().setFromObject(model);
    const size   = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    model.scale.setScalar(cfg.targetSize / maxDim);
    model.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(model);
    model.position.y -= b2.min.y - cfg.heightOffset;

    // Apply the fog to every material of the model
    model.traverse((child) => {
      if (!child.isMesh) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const mat of mats) applyDistanceFog(mat);
    });

    glbTemplates.push(model);
        loaded++;
        if (loaded === cfg.glbPaths.length) {
          glbReady = true;
          for (const slot of [...leftSlots, ...rightSlots, ...leftBgSlots, ...rightBgSlots]) {
            _replaceSlotMesh(slot);
          }
        }
      },
      undefined,
      (e) => { console.error('[building GLB]', path, e); loaded++; if (loaded === cfg.glbPaths.length) glbReady = true; }
    );
  }
}

// ── Fallback & createBuilding ─────────────────────────────────────────────────

function rand(min, max) { return min + Math.random() * (max - min); }

function createFallbackBuilding(scaleMult = 1) {
  const fb  = cfg.fallback;
  const w   = rand(fb.widthMin,  fb.widthMax)  * scaleMult;
  const h   = rand(fb.heightMin, fb.heightMax) * scaleMult;
  const d   = rand(fb.depthMin,  fb.depthMax)  * scaleMult;
  const col = fb.colors[Math.floor(Math.random() * fb.colors.length)];
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: col })
  );
  mesh.position.y = h / 2;
  const group = new THREE.Group();
  group.add(mesh);
  return group;
}

function createBuilding(scaleMult = 1) {
  if (glbReady && glbTemplates.length > 0) {
    const clone = glbTemplates[Math.floor(Math.random() * glbTemplates.length)].clone(true);

    if (scaleMult !== 1) {
      clone.scale.multiplyScalar(scaleMult);
      // After scaling, the bottom of the model is no longer at Y=0 because the
      // pivot is not necessarily at its base: recompute and put it back on the ground.
      clone.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(clone);
      clone.position.y -= box.min.y;
    }

    return clone;
  }
  return createFallbackBuilding(scaleMult);
}

// ── Spacing ───────────────────────────────────────────────────────────────────

function nextSpacing(slotCfg = cfg) {
  if (slotCfg.spacingRandom) return rand(slotCfg.spacingMin, slotCfg.spacingMax);
  return slotCfg.spacingFixed;
}

// ── Slots ─────────────────────────────────────────────────────────────────────

function createSlot(x, z, side, scaleMult = 1, slotCfg = cfg) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.userData.side = side;
  group.add(createBuilding(scaleMult));
  scene.add(group);
  return { group, spacing: nextSpacing(slotCfg), side, scaleMult, slotCfg };
}

function _replaceSlotMesh(slot) {
  while (slot.group.children.length) slot.group.remove(slot.group.children[0]);
  slot.group.add(createBuilding(slot.scaleMult));
}

const leftSlots    = [];
const rightSlots   = [];
const leftBgSlots  = [];
const rightBgSlots = [];

// ── Init ──────────────────────────────────────────────────────────────────────

export function initBuildings() {
  const bgCfg = cfg.background;

  // Foreground
  if (cfg.spawnLeft) {
    let z = 0;
    for (let i = 0; i < cfg.poolSize; i++) {
      leftSlots.push(createSlot(leftEdgeX, z, 'left', 1, cfg));
      z += nextSpacing(cfg);
    }
  }
  if (cfg.spawnRight) {
    let z = 0;
    for (let i = 0; i < cfg.poolSize; i++) {
      rightSlots.push(createSlot(rightEdgeX, z, 'right', 1, cfg));
      z += nextSpacing(cfg);
    }
  }

  // Background: initial offset = half the bg spacing, so it falls between two fg buildings
  const bgHalfSpacing = bgCfg.spacingFixed / 2;

  if (bgCfg.spawnLeft) {
    let z = bgHalfSpacing;
    for (let i = 0; i < bgCfg.poolSize; i++) {
      leftBgSlots.push(createSlot(leftBgX, z, 'left', bgCfg.scaleMult, bgCfg));
      z += nextSpacing(bgCfg);
    }
  }
  if (bgCfg.spawnRight) {
    let z = bgHalfSpacing;
    for (let i = 0; i < bgCfg.poolSize; i++) {
      rightBgSlots.push(createSlot(rightBgX, z, 'right', bgCfg.scaleMult, bgCfg));
      z += nextSpacing(bgCfg);
    }
  }
}

// ── Recycling ─────────────────────────────────────────────────────────────────

const RECYCLE_BEHIND = -2;

function recycleSlots(slots) {
  let maxZ = -Infinity;
  for (const s of slots) maxZ = Math.max(maxZ, s.group.position.z);
  for (const slot of slots) {
    if (slot.group.position.z < RECYCLE_BEHIND) {
      _replaceSlotMesh(slot);
      slot.spacing = nextSpacing(slot.slotCfg);
      slot.group.position.z = maxZ + slot.spacing;
    }
  }
}

// ── Visibility ────────────────────────────────────────────────────────────────

function updateVisibility() {
  const hide = camera.rotation.y > CONFIG.buildingRightHideThresholdRad;
  for (const s of leftSlots)   s.group.visible = !hide;
  for (const s of leftBgSlots) s.group.visible = !hide;
}

// ── Update ────────────────────────────────────────────────────────────────────

export function updateBuildings(delta) {
  for (const s of leftSlots)    s.group.position.z -= delta;
  for (const s of rightSlots)   s.group.position.z -= delta;
  for (const s of leftBgSlots)  s.group.position.z -= delta;
  for (const s of rightBgSlots) s.group.position.z -= delta;

  recycleSlots(leftSlots);
  recycleSlots(rightSlots);
  recycleSlots(leftBgSlots);
  recycleSlots(rightBgSlots);

  updateVisibility();
}