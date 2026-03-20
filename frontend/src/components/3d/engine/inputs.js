// ============================================================
// MODULE : INPUTS (clavier + souris)
// ============================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { camera, startCameraTravel, updateCameraKeyboard } from './camera.js';
import { renderer } from './scene.js';
import { scrollAnimation, resetAccelerationSteps, requestStart, requestStop } from './scroll.js';

// ── Souris ────────────────────────────────────────────────────────────────────

let isRightMouseDown = false;
let isLeftMouseDown  = false;
let lastMouseX = 0;
let lastMouseY = 0;
let _yaw   = 0;
let _pitch = 0;

renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

renderer.domElement.addEventListener('mousedown', (e) => {
  if (e.button === 2) isRightMouseDown = true;
  if (e.button === 0) isLeftMouseDown  = true;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
  _yaw   = camera.rotation.y;
  _pitch = camera.rotation.x;
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 2) isRightMouseDown = false;
  if (e.button === 0) isLeftMouseDown  = false;
});

window.addEventListener('mousemove', (e) => {
  const dx = e.clientX - lastMouseX;
  const dy = e.clientY - lastMouseY;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;

  if (isRightMouseDown) {
    _yaw   -= dx * CONFIG.camera.mouseRotateSpeed;
    _pitch -= dy * CONFIG.camera.mouseRotateSpeed;
    _pitch  = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, _pitch));
    camera.rotation.set(_pitch, _yaw, 0);
  }

  if (isLeftMouseDown) {
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
    const up    = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
    camera.position.add(right.multiplyScalar(-dx * CONFIG.camera.mousePanSpeed));
    camera.position.add(up.multiplyScalar(   dy * CONFIG.camera.mousePanSpeed));
  }
});

renderer.domElement.addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaY) === 0) return;

  if (e.shiftKey) {
    // SHIFT+scroll → zoom physique (déplacement avant/arrière)
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    const direction = e.deltaY < 0 ? 1 : -1;
    camera.position.add(forward.multiplyScalar(direction * CONFIG.camera.shiftScrollSpeed));
  } else {
    // Scroll normal → démarrage
    requestStart();
  }
}, { passive: true });

// ── Clavier ───────────────────────────────────────────────────────────────────

export const keyState = {};

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  keyState[key] = true;

  if (key === 'a') {
    scrollAnimation.state = 'idleA';
    resetAccelerationSteps(0);
    startCameraTravel('a');
  }
  if (key === 'b') requestStart();
  if (key === 'c') requestStop();
});

window.addEventListener('keyup', (e) => { keyState[e.key.toLowerCase()] = false; });

export function processKeyboardInput() {
  updateCameraKeyboard(keyState);
}
