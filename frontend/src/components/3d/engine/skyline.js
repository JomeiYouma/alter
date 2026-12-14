// ============================================================
// MODULE: SKYLINE (fixed background planes)
//
// - horizonMesh: facing the road (negative Z axis)
// - lateralMesh: left side backdrop, along Z
//
// No per-frame update: the planes are static.
// ============================================================

import * as THREE from 'three';
import { scene }  from './scene.js';
import { CONFIG } from './config.js';

const cfg = CONFIG.skyline;

// ── Material factory ──────────────────────────────────────────────────────────

function makePlane(texturePath, width, height, opacity) {
  const mat = new THREE.MeshBasicMaterial({
    transparent: opacity < 1.0,
    opacity,
    depthWrite:  false, // no z-fighting artefacts with the buildings
    side:        THREE.FrontSide,
  });

  new THREE.TextureLoader().load(
    texturePath,
    (tex) => { tex.colorSpace = THREE.SRGBColorSpace; mat.map = tex; mat.needsUpdate = true; },
    undefined,
    (err) => console.error('[skyline] Texture introuvable :', texturePath, err)
  );

  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
}

// ── Plane horizon ─────────────────────────────────────────────────────────────
// Placed far along negative Z, facing the camera (rotation Y = π because the
// camera looks towards negative Z and an unrotated plane faces positive Z).

const horizonMesh = makePlane(
  cfg.horizon.texturePath,
  cfg.horizon.width,
  cfg.horizon.height,
  cfg.horizon.opacity
);
horizonMesh.rotation.y = Math.PI;
horizonMesh.position.set(
  cfg.horizon.positionX,  // centred on the road
  cfg.horizon.positionY,  // horizon height
  cfg.horizon.positionZ   // far ahead (negative value, e.g. -80)
);
scene.add(horizonMesh);

// ── Left side plane ───────────────────────────────────────────────────────────
// Perpendicular to the road, facing inwards (towards positive X).
// rotation Y = +π/2 → faces right (towards the road).
// If the image is mirrored, use -Math.PI / 2.

const lateralMesh = makePlane(
  cfg.lateral.texturePath,
  cfg.lateral.width,
  cfg.lateral.height,
  cfg.lateral.opacity
);
lateralMesh.rotation.y = -Math.PI / 2;
lateralMesh.position.set(
  cfg.lateral.positionX,  // behind the second left bg row
  cfg.lateral.positionY,
  cfg.lateral.positionZ   // centred in Z, e.g. -20
);
scene.add(lateralMesh);

// ── Right side plane (mirror of the horizon, opposite side) ─────────────────
const lateralRightMesh = makePlane(
  cfg.horizon.texturePath,   // same image as the horizon
  cfg.lateral.width,
  cfg.lateral.height,
  cfg.lateral.opacity
);
lateralRightMesh.rotation.y = Math.PI / 2;  // faces left (towards the road)
lateralRightMesh.position.set(
  -cfg.lateral.positionX,    // mirrored in X from the left plane
  cfg.lateral.positionY,
  cfg.lateral.positionZ
);
scene.add(lateralRightMesh);