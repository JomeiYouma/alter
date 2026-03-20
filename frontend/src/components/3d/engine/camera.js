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

export let cameraYaw   = 0;
export let cameraPitch = 0;

export function applyCameraPreset(key) {
  const preset = CONFIG.camera.presets[key];
  if (!preset) return;
  camera.position.set(preset.position.x, preset.position.y, preset.position.z);
  camera.rotation.set(preset.rotation.x, preset.rotation.y, preset.rotation.z);
  cameraYaw   = camera.rotation.y;
  cameraPitch = camera.rotation.x;
}

// ── Travel ───────────────────────────────────────────────────────────────────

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
  cameraYaw   = camera.rotation.y;
  cameraPitch = camera.rotation.x;

  if (tRaw >= 1) {
    cameraTravel.active = false;
    const cb = cameraTravel.onComplete;
    cameraTravel.onComplete = null;
    if (cb) cb();
  }
}

// ── Keyboard ZQSD ────────────────────────────────────────────────────────────

export function updateCameraKeyboard(keyState) {
  if (cameraTravel.active) return;
  const speed   = CONFIG.camera.keyboardMoveSpeed;
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();
  const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();

  if (keyState['z']) camera.position.add(forward.clone().multiplyScalar( speed));
  if (keyState['s']) camera.position.add(forward.clone().multiplyScalar(-speed));
  if (keyState['q']) camera.position.add(right.clone().multiplyScalar(  -speed));
  if (keyState['d']) camera.position.add(right.clone().multiplyScalar(   speed));
}

// ── Resize ───────────────────────────────────────────────────────────────────

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
