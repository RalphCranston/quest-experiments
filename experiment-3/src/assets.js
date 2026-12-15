import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const textures = new Map();
const models = new Map();

const TEXTURE_DEFS = [
  { name: 'wall_acoustic_slats', url: './textures/wall_acoustic_slats.jpg', repeatU: 3, repeatV: 1.4 },
  { name: 'wall_plaster_warm', url: './textures/wall_plaster_warm.jpg', repeatU: 3, repeatV: 1.5 },
  { name: 'wall_window_vista', url: './textures/wall_window_vista.jpg', repeatU: 1, repeatV: 1 },
  { name: 'floor_oak_planks', url: './textures/floor_oak_planks.jpg', repeatU: 3.5, repeatV: 3.5 },
  { name: 'rug_woven', url: './textures/rug_woven.jpg', repeatU: 1, repeatV: 1 },
  { name: 'ceiling_warm_plaster', url: './textures/ceiling_warm_plaster.jpg', repeatU: 3, repeatV: 3 },
  { name: 'fretboard_rosewood', url: './textures/fretboard_rosewood.jpg', repeatU: 1, repeatV: 1 },
];

const MODEL_NAMES = [
  'fretboard_pedestal',
  'chord_pedestal',
  'acoustic_guitar_wall',
  'electric_guitar_wall',
  'tube_amp',
  'floor_lamp',
  'studio_stool',
  'potted_plant',
  'credenza_vinyl',
];

function loadTextureAsync(loader, def) {
  return new Promise((resolve) => {
    loader.load(
      def.url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        if (def.repeatU > 1 || def.repeatV > 1) {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(def.repeatU, def.repeatV);
        } else {
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
        }
        textures.set(def.name, tex);
        resolve();
      },
      undefined,
      (err) => {
        console.warn(`[assets] Failed to load texture ${def.url}`, err);
        resolve();
      }
    );
  });
}

function loadModelAsync(loader, name) {
  return new Promise((resolve) => {
    loader.load(
      `./models/${name}.glb`,
      (gltf) => {
        models.set(name, gltf.scene);
        resolve();
      },
      undefined,
      (err) => {
        console.warn(`[assets] Failed to load model ${name}.glb`, err);
        resolve();
      }
    );
  });
}

export async function preloadAssets() {
  const texLoader = new THREE.TextureLoader();
  const gltfLoader = new GLTFLoader();
  await Promise.all([
    ...TEXTURE_DEFS.map((d) => loadTextureAsync(texLoader, d)),
    ...MODEL_NAMES.map((n) => loadModelAsync(gltfLoader, n)),
  ]);
}

export function getTexture(name) {
  return textures.get(name) || null;
}

export function cloneModel(name) {
  const src = models.get(name);
  if (!src) return null;
  return src.clone(true);
}
