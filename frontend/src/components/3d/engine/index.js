import { scene, renderer } from './scene.js';
import { camera, applyCameraPreset, updateCameraTravel } from './camera.js';
import { CONFIG } from './config.js';
import { updateMotoSurge, updateMotoHighSpeedMotion } from './moto.js';
import { updateScroll } from './scroll.js';
import { processKeyboardInput } from './inputs.js';
import { updateCameraInfo } from './hud.js';
import { initBuildings } from './buildings.js';

import './road.js';
import './moto.js';
import './skyline.js';

export function initScene(container) {
  // Brancher le renderer sur le container React
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  applyCameraPreset(CONFIG.camera.initialPreset);
  initBuildings();

  const handleResize = () => {
    renderer.setSize(container.clientWidth, container.clientHeight);
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', handleResize);

  let rafId;
  let lastFrameTime = performance.now();

  function tick() {
    const now     = performance.now();
    const deltaMs = Math.min(now - lastFrameTime, 100);
    lastFrameTime = now;

    updateCameraTravel();
    updateMotoSurge(deltaMs);
    updateMotoHighSpeedMotion(deltaMs);
    updateScroll(deltaMs);
    processKeyboardInput();
    updateCameraInfo();

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  }

  tick();

  // Cleanup appelé par React au démontage du composant
  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', handleResize);
    renderer.dispose();
    if (container.contains(renderer.domElement)) {
      container.removeChild(renderer.domElement);
    }
  };
}