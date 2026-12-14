import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_NAMES = [
  'meadow_track',
  'battle_arena',
  'kart',
  'balloon',
  'castle_tower',
  'grandstand',
  'start_gantry',
  'mushroom',
  'power_mushroom',
  'pipe',
  'fence',
  'tree',
  'item_box',
  'coin',
  'shell',
  'blue_shell',
  'banana',
  'star',
  'boost_pad',
];

const cache = new Map();

export async function preloadAllAssets() {
  const loader = new GLTFLoader();
  await Promise.all(
    MODEL_NAMES.map(async (name) => {
      const gltf = await loader.loadAsync(`./assets/models/${name}.glb`);
      cache.set(name, gltf.scene);
    })
  );
}

export function cloneModel(name) {
  const base = cache.get(name);
  if (!base) {
    throw new Error(`Model "${name}" not preloaded.`);
  }
  return base.clone(true);
}
