// ============================================================
// MODULE : LOADER PARTAGÉ
// ============================================================

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';

// Extensions de textures connues référencées par les GLB
const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.basis', '.ktx2'];

function isImageUrl(url) {
  const lower = url.toLowerCase().split('?')[0];
  return IMAGE_EXTS.some((ext) => lower.endsWith(ext));
}

// Remappe uniquement les textures image vers /textures/.
// Les blobs Three.js internes, .glb, .gltf et .bin ne sont pas touchés.
const manager = new THREE.LoadingManager();
manager.setURLModifier((url) => {
  if (url.startsWith('blob:')) return url; // buffers internes Three.js → intacts
  if (url.startsWith('/'))     return url; // chemins absolus déjà corrects → intacts
  if (!isImageUrl(url))        return url; // .glb, .gltf, .bin → intacts

  const filename = url.split('/').pop();
  return `/textures/${filename}`;
});

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

export const gltfLoader = new GLTFLoader(manager);
gltfLoader.setDRACOLoader(dracoLoader);