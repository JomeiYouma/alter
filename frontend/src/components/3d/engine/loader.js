// ============================================================
// MODULE: SHARED LOADER
// ============================================================

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';

// Known texture extensions referenced by the GLB files
const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.basis', '.ktx2'];

function isImageUrl(url) {
  const lower = url.toLowerCase().split('?')[0];
  return IMAGE_EXTS.some((ext) => lower.endsWith(ext));
}

// Only image textures are remapped to /textures/.
// Internal Three.js blobs, .glb, .gltf and .bin are left untouched.
const manager = new THREE.LoadingManager();
manager.setURLModifier((url) => {
  if (url.startsWith('blob:')) return url; // internal Three.js buffers: untouched
  if (url.startsWith('/'))     return url; // absolute paths are already correct: untouched
  if (!isImageUrl(url))        return url; // .glb, .gltf, .bin: untouched

  const filename = url.split('/').pop();
  return `/textures/${filename}`;
});

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');

export const gltfLoader = new GLTFLoader(manager);
gltfLoader.setDRACOLoader(dracoLoader);