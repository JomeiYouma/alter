// ============================================================
// MODULE : HUD (position/rotation caméra)
// ============================================================

import { camera } from './camera.js';

const div = (() => {
  let el = document.getElementById('camera-info');
  if (!el) {
    el = document.createElement('div');
    el.id = 'camera-info';
    Object.assign(el.style, {
      position: 'fixed', top: '10px', right: '20px',
      background: 'rgba(0,0,0,0.7)', color: '#fff',
      padding: '8px 14px', borderRadius: '8px',
      fontFamily: 'monospace', zIndex: '1000',
    });
    document.body.appendChild(el);
  }
  return el;
})();

export function updateCameraInfo() {
  const p = camera.position;
  const r = camera.rotation;
  div.innerHTML =
    `Position: x=${p.x.toFixed(2)} y=${p.y.toFixed(2)} z=${p.z.toFixed(2)}<br>` +
    `Rotation: x=${r.x.toFixed(2)} y=${r.y.toFixed(2)} z=${r.z.toFixed(2)}`;
}
