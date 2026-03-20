// ============================================================
// MODULE : SCENE & RENDERER
// ============================================================

import * as THREE from 'three';

export const scene = new THREE.Scene();

export const renderer = new THREE.WebGLRenderer({ antialias: true });

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 10, 7.5);
scene.add(directionalLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);
