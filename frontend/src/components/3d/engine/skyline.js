// ============================================================
// MODULE : SKYLINE (deux plans de fond fixes)
//
// - horizonMesh  : face à la route (axe Z négatif)
// - lateralMesh  : fond latéral gauche, le long de Z
//
// Aucune mise à jour par frame — les deux planes sont statiques.
// ============================================================

import * as THREE from 'three';
import { scene }  from './scene.js';
import { CONFIG } from './config.js';

const cfg = CONFIG.skyline;

// ── Matériau factory ──────────────────────────────────────────────────────────

function makePlane(texturePath, width, height, opacity) {
  const mat = new THREE.MeshBasicMaterial({
    transparent: opacity < 1.0,
    opacity,
    depthWrite:  false, // pas d'artefacts z-fighting avec les bâtiments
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
// Placé loin en Z négatif, face à la caméra (rotation Y = π car la caméra
// regarde vers Z négatif et un plane non-rotaté fait face à Z positif).

const horizonMesh = makePlane(
  cfg.horizon.texturePath,
  cfg.horizon.width,
  cfg.horizon.height,
  cfg.horizon.opacity
);
horizonMesh.rotation.y = Math.PI;
horizonMesh.position.set(
  cfg.horizon.positionX,  // centré sur la route
  cfg.horizon.positionY,  // hauteur de l'horizon
  cfg.horizon.positionZ   // loin devant (valeur négative, ex: -80)
);
scene.add(horizonMesh);

// ── Plane latéral gauche ──────────────────────────────────────────────────────
// Perpendiculaire à la route, face vers l'intérieur (vers X positif).
// rotation Y = +π/2 → face vers la droite (vers la route).
// Si l'image est à l'envers, passer à -Math.PI / 2.

const lateralMesh = makePlane(
  cfg.lateral.texturePath,
  cfg.lateral.width,
  cfg.lateral.height,
  cfg.lateral.opacity
);
lateralMesh.rotation.y = -Math.PI / 2;
lateralMesh.position.set(
  cfg.lateral.positionX,  // derrière la 2e rangée bg gauche
  cfg.lateral.positionY,
  cfg.lateral.positionZ   // centré en Z, ex: -20
);
scene.add(lateralMesh);

// ── Plane latéral droit (miroir de l'horizon, côté opposé) ───────────────────
const lateralRightMesh = makePlane(
  cfg.horizon.texturePath,   // même image que l'horizon
  cfg.lateral.width,
  cfg.lateral.height,
  cfg.lateral.opacity
);
lateralRightMesh.rotation.y = Math.PI / 2;  // face vers la gauche (vers la route)
lateralRightMesh.position.set(
  -cfg.lateral.positionX,    // symétrique en X par rapport au lateral gauche
  cfg.lateral.positionY,
  cfg.lateral.positionZ
);
scene.add(lateralRightMesh);