// ============================================================
// MODULE : DÉFILEMENT (scroll / accélération)
// ============================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { cameraTravel, startCameraTravel, applyCameraPreset } from './camera.js';
import { triggerMotoSurge } from './moto.js';
import { updateRoadSegments } from './road.js';
import { updateBuildings } from './buildings.js';

export const scrollAnimation = {
  /** @type {'idleA'|'toB'|'running'|'decelerating'|'stoppedC'} */
  state:            'idleA',
  speed:            0,
  maxSpeed:         CONFIG.scroll.maxSpeed,
  currentStepIndex: 0,
  stepElapsedMs:    0,
  stepStartSpeed:   0,
};

export function resetAccelerationSteps(startSpeed = 0) {
  scrollAnimation.speed            = startSpeed;
  scrollAnimation.currentStepIndex = 0;
  scrollAnimation.stepElapsedMs    = 0;
  scrollAnimation.stepStartSpeed   = startSpeed;
}

function updateStepAcceleration(deltaMs) {
  const steps = CONFIG.scroll.accelerationSteps;
  if (scrollAnimation.currentStepIndex >= steps.length) {
    scrollAnimation.speed = scrollAnimation.maxSpeed;
    return;
  }
  const step     = steps[scrollAnimation.currentStepIndex];
  scrollAnimation.stepElapsedMs += deltaMs;
  const progress = Math.min(scrollAnimation.stepElapsedMs / step.durationMs, 1);
  scrollAnimation.speed = THREE.MathUtils.lerp(
    scrollAnimation.stepStartSpeed, step.targetSpeed, progress
  );
  if (progress >= 1) {
    scrollAnimation.speed            = step.targetSpeed;
    scrollAnimation.currentStepIndex += 1;
    scrollAnimation.stepElapsedMs    = 0;
    scrollAnimation.stepStartSpeed   = scrollAnimation.speed;
  }
}

export function requestStart() {
  if (scrollAnimation.state === 'idleA' || scrollAnimation.state === 'stoppedC') {
    scrollAnimation.state = 'toB';
    resetAccelerationSteps(0);
    triggerMotoSurge();
    startCameraTravel('b', () => {
      scrollAnimation.state = 'running';
      resetAccelerationSteps(0);
    });
  }
}

export function requestStop() {
  if (scrollAnimation.state === 'running' || scrollAnimation.state === 'toB') {
    scrollAnimation.state = 'decelerating';
    scrollAnimation.stepElapsedMs = 0;
    startCameraTravel('c');
    return;
  }
  scrollAnimation.state = 'stoppedC';
  resetAccelerationSteps(0);
  startCameraTravel('c');
}

/** Remet la scène dans l'état initial : stop immédiat + caméra A */
export function requestReset() {
  // Annuler tout travel en cours
  if (cameraTravel.active) {
    cameraTravel.active     = false;
    cameraTravel.onComplete = null;
  }
  resetAccelerationSteps(0);
  scrollAnimation.state = 'idleA';
  // Appliquer immédiatement le preset A sans interpolation
  applyCameraPreset('a');
}

export function updateScroll(deltaMs) {
  const frameScale = deltaMs / (1000 / 60);

  if (scrollAnimation.state === 'running') {
    updateStepAcceleration(deltaMs);
  } else if (scrollAnimation.state === 'decelerating') {
    scrollAnimation.speed = Math.max(
      scrollAnimation.speed - CONFIG.scroll.deceleration * frameScale, 0
    );
    if (scrollAnimation.speed <= 0 && !cameraTravel.active) {
      scrollAnimation.state = 'stoppedC';
      resetAccelerationSteps(0);
    }
  }

  const delta = scrollAnimation.speed * frameScale;

  // Toujours appeler updateBuildings pour maintenir la visibilité à jour
  updateBuildings(delta);

  if (delta <= 0) return;
  updateRoadSegments(delta);
}

// ── Écoute des CustomEvents depuis React ──────────────────────────────────────

window.addEventListener('scene:start', () => requestStart());
window.addEventListener('scene:stop',  () => requestStop());
window.addEventListener('scene:reset', () => requestReset());
window.addEventListener('scene:goto',  (e) => {
  const { preset } = e.detail;
  startCameraTravel(preset);
});