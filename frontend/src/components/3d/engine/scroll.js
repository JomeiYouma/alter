// ============================================================
// MODULE : DÉFILEMENT (scroll / accélération)
// ============================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { cameraTravel, startCameraTravel } from './camera.js';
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
  scrollAnimation.speed = THREE.MathUtils.lerp(scrollAnimation.stepStartSpeed, step.targetSpeed, progress);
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

/**
 * Met à jour la vitesse et déplace la route + bâtiments.
 * @param {number} deltaMs
 */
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

updateBuildings(delta); // toujours appelé → visibilité mise à jour même à l'arrêt

if (delta <= 0) return;
updateRoadSegments(delta);
}
