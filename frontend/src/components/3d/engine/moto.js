// ============================================================
// MODULE : MOTO (chargement GLB + animations)
// ============================================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { scene } from './scene.js';
import { gltfLoader } from './loader.js';
import { scrollAnimation } from './scroll.js';

// ── Groupes scène ─────────────────────────────────────────────────────────────

export const motoAnchor = new THREE.Group();
motoAnchor.position.set(CONFIG.moto.baseX, 0, CONFIG.moto.baseZ);
scene.add(motoAnchor);

export const motoVisual = new THREE.Group();
motoAnchor.add(motoVisual);

let motoBaseY      = 0;
let motoHalfHeight = 0;

/** Groupe parent des roues — rotation X appliquée chaque frame. */
let wheelGroup = [];

gltfLoader.load(
  '/source/moto67.glb',
  (gltf) => {
    const moto = gltf.scene;
    const box    = new THREE.Box3().setFromObject(moto);
    const center = box.getCenter(new THREE.Vector3());
    const size   = box.getSize(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale  = CONFIG.moto.targetSize / maxDim;
    moto.scale.setScalar(scale);
    moto.position.sub(center);
    moto.position.multiplyScalar(scale);
    moto.rotation.y = 1.5;

    const fittedBox = new THREE.Box3().setFromObject(moto);
    moto.position.y -= fittedBox.min.y - CONFIG.moto.wheelGroundOffset;

    const finalBox = new THREE.Box3().setFromObject(moto);
    motoHalfHeight = (finalBox.max.y - finalBox.min.y) * 0.5;
    motoBaseY      = motoVisual.position.y;

    // Récupérer le groupe parent des roues
// Par
moto.traverse((child) => {
  if (child.name === 'roue-arriere' || child.name === 'roue-a') {
    wheelGroup = wheelGroup || [];
    wheelGroup.push(child);
  }
});

    motoVisual.add(moto);
  },
  undefined,
  (e) => console.error('[moto67.glb]', e)
);

// ── Surge ─────────────────────────────────────────────────────────────────────

const motoSurge = {
  active: false,
  phase:  'surge',
  elapsedMs: 0,
  startZ: CONFIG.moto.baseZ,
  peakZ:  CONFIG.moto.baseZ,
};

export function triggerMotoSurge() {
  motoSurge.phase     = 'surge';
  motoSurge.startZ    = motoAnchor.position.z;
  motoSurge.peakZ     = CONFIG.moto.baseZ + CONFIG.moto.surge.distance;
  motoSurge.elapsedMs = 0;
  motoSurge.active    = true;
}

export function updateMotoSurge(deltaMs) {
  if (!motoSurge.active) return;
  motoSurge.elapsedMs += deltaMs;
  const { surgeDurationMs, pauseDurationMs, returnDurationMs } = CONFIG.moto.surge;

  if (motoSurge.phase === 'surge') {
    const t = Math.min(motoSurge.elapsedMs / surgeDurationMs, 1);
    motoAnchor.position.z = THREE.MathUtils.lerp(motoSurge.startZ, motoSurge.peakZ, 1 - (1-t)*(1-t));
    if (t >= 1) { motoSurge.phase = 'pause'; motoSurge.elapsedMs = 0; }

  } else if (motoSurge.phase === 'pause') {
    motoAnchor.position.z = motoSurge.peakZ;
    if (motoSurge.elapsedMs >= pauseDurationMs) { motoSurge.phase = 'return'; motoSurge.elapsedMs = 0; }

  } else {
    const t = Math.min(motoSurge.elapsedMs / returnDurationMs, 1);
    motoAnchor.position.z = THREE.MathUtils.lerp(motoSurge.peakZ, CONFIG.moto.baseZ, 1 - Math.pow(1-t, 3));
    if (t >= 1) { motoAnchor.position.z = CONFIG.moto.baseZ; motoSurge.active = false; }
  }
}

// ── High-speed motion ─────────────────────────────────────────────────────────

const motoHSM = { timeMs: 0, intensity: 0 };

export function updateMotoHighSpeedMotion(deltaMs) {
  const cfg = CONFIG.moto.highSpeedMotion;
  motoHSM.timeMs += deltaMs;

  const minSpeed        = scrollAnimation.maxSpeed * cfg.minSpeedRatio;
  const targetIntensity = scrollAnimation.speed >= minSpeed ? 1 : 0;
  const rate            = targetIntensity > motoHSM.intensity ? cfg.fadeInPerSec : cfg.fadeOutPerSec;
  const step            = (deltaMs / 1000) * rate;
  motoHSM.intensity     = THREE.MathUtils.clamp(
    motoHSM.intensity + (targetIntensity > motoHSM.intensity ? step : -step), 0, 1
  );

  const leanAngle   = Math.sin((motoHSM.timeMs / cfg.leanLoopMs)    * Math.PI * 2) * cfg.leanAmplitudeRad * motoHSM.intensity;
  const foreAftWave = Math.sin((motoHSM.timeMs / cfg.foreAftLoopMs) * Math.PI * 2);

  motoVisual.rotation.z = leanAngle;
  motoVisual.position.z = foreAftWave * cfg.foreAftAmplitude * motoHSM.intensity;
  motoVisual.position.y = motoBaseY + motoHalfHeight * (1 - Math.cos(leanAngle));

  // ── Rotation des roues synchronisée avec la vitesse ──────────────────────
if (wheelGroup && wheelGroup.length > 0) {
  const frameScale = deltaMs / (1000 / 60);
  const rot = (scrollAnimation.speed / CONFIG.moto.wheelRadius) * frameScale;
  for (const wheel of wheelGroup) wheel.rotation.z -= rot;
}
  }

