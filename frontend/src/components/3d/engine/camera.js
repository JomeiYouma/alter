// ============================================================
// MODULE : CAMÉRA
// ============================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { renderer } from './scene.js';

export const camera = new THREE.PerspectiveCamera(
  CONFIG.camera.fov,
  window.innerWidth / window.innerHeight,
  CONFIG.camera.nearClip,
  CONFIG.camera.farClip
);
camera.rotation.order = 'YXZ';

export function applyCameraPreset(key) {
  const preset = CONFIG.camera.presets[key];
  if (!preset) return;
  camera.position.set(preset.position.x, preset.position.y, preset.position.z);
  camera.rotation.set(preset.rotation.x, preset.rotation.y, preset.rotation.z);
}

// ── Travel ────────────────────────────────────────────────────────────────────

export const cameraTravel = {
  active:     false,
  durationMs: CONFIG.camera.travelDurationMs,
  startTime:  0,
  startPos:   new THREE.Vector3(),
  targetPos:  new THREE.Vector3(),
  startQuat:  new THREE.Quaternion(),
  targetQuat: new THREE.Quaternion(),
  onComplete: null,
};

export function startCameraTravel(key, onComplete = null) {
  const preset = CONFIG.camera.presets[key];
  if (!preset) return;
  cameraTravel.active     = true;
  cameraTravel.onComplete = onComplete;
  cameraTravel.startTime  = performance.now();
  cameraTravel.startPos.copy(camera.position);
  cameraTravel.targetPos.set(preset.position.x, preset.position.y, preset.position.z);
  cameraTravel.startQuat.copy(camera.quaternion);
  cameraTravel.targetQuat.setFromEuler(
    new THREE.Euler(preset.rotation.x, preset.rotation.y, preset.rotation.z, 'YXZ')
  );
}

export function updateCameraTravel() {
  if (!cameraTravel.active) return;
  const elapsed = performance.now() - cameraTravel.startTime;
  const tRaw    = Math.min(elapsed / cameraTravel.durationMs, 1);
  const t       = tRaw * (2 - tRaw); // easeOutQuad

  camera.position.lerpVectors(cameraTravel.startPos, cameraTravel.targetPos, t);
  camera.quaternion.slerpQuaternions(cameraTravel.startQuat, cameraTravel.targetQuat, t);

  if (tRaw >= 1) {
    cameraTravel.active = false;
    const cb = cameraTravel.onComplete;
    cameraTravel.onComplete = null;
    if (cb) cb();
  }
}

// ── Resize ────────────────────────────────────────────────────────────────────

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});