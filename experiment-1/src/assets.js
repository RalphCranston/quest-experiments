import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const models = new Map();
const textures = new Map();

const GLB_NAMES = [
  'pistol',
  'pine_tree',
  'moss_boulder',
  'fallen_log',
  'fern',
  'tree_stump',
  'forest_bush',
  'mushroom_cluster',
  'tall_grass',
  'buck',
  'doe',
  'bear',
  'squirrel',
  'rabbit',
];

const TEXTURE_DEFS = [
  { name: 'forest_ground', url: './textures/forest_ground.jpg', repeatU: 7, repeatV: 7 },
  { name: 'tree_bark', url: './textures/tree_bark.jpg', repeatU: 1, repeatV: 4 },
  { name: 'temperate', url: './backdrops/temperate.jpg', repeatU: 1, repeatV: 1 },
];

function convertMaterials(name, root, loadedTextures) {
  const isAnimal = ['buck', 'doe', 'bear', 'squirrel', 'rabbit'].includes(name);
  const isProp = [
    'pine_tree',
    'moss_boulder',
    'fallen_log',
    'fern',
    'tree_stump',
    'forest_bush',
    'mushroom_cluster',
    'tall_grass',
  ].includes(name);
  const isPistol = name === 'pistol';

  root.traverse((child) => {
    if (child.isMesh && child.material) {
      const origList = Array.isArray(child.material) ? child.material : [child.material];
      const convertedList = origList.map((orig) => {
        if (isAnimal) {
          // Glossy inflated latex look
          return new THREE.MeshPhongMaterial({
            name: orig.name,
            color: orig.color ? orig.color.clone() : new THREE.Color(0xffffff),
            map: orig.map || null,
            shininess: 105,
            specular: 0x555555,
          });
        }

        if (isProp) {
          // Matte natural forest look
          const matName = orig.name || '';
          const childName = child.name || '';
          const isTrunk =
            matName === 'TrunkMat' ||
            matName === 'LogBarkMat' ||
            childName === 'PineTrunk' ||
            childName === 'StumpBark';
          const isFoliageCard = matName === 'FernMat' || matName === 'GrassMat';
          const barkTex = loadedTextures.get('tree_bark');
          return new THREE.MeshPhongMaterial({
            name: orig.name,
            color: orig.color ? orig.color.clone() : new THREE.Color(0xffffff),
            map: isTrunk && barkTex ? barkTex : (orig.map || null),
            side: isFoliageCard ? THREE.DoubleSide : THREE.FrontSide,
            shininess: 12,
            specular: 0x111111,
          });
        }

        if (isPistol) {
          const matName = orig.name || '';
          const isMetallic =
            matName.includes('Slide') ||
            matName.includes('Barrel') ||
            matName.includes('Chamber') ||
            matName.includes('Steel');
          const isSight =
            matName.includes('Tritium') ||
            matName.includes('Sight') ||
            matName.includes('Dot');

          if (isSight) {
            return new THREE.MeshBasicMaterial({
              name: orig.name,
              color: 0x4ade80,
            });
          }
          if (isMetallic) {
            // Metallic slide sheen
            return new THREE.MeshPhongMaterial({
              name: orig.name,
              color: orig.color ? orig.color.clone() : new THREE.Color(0x22252a),
              shininess: 80,
              specular: 0x888888,
            });
          }
          // Matte polymer frame / walnut grip
          return new THREE.MeshPhongMaterial({
            name: orig.name,
            color: orig.color ? orig.color.clone() : new THREE.Color(0x18181b),
            shininess: 20,
            specular: 0x222222,
          });
        }

        return new THREE.MeshPhongMaterial({
          name: orig.name,
          color: orig.color ? orig.color.clone() : new THREE.Color(0xffffff),
          shininess: 30,
          specular: 0x333333,
        });
      });

      child.material = Array.isArray(child.material) ? convertedList : convertedList[0];
      child.castShadow = false;
      child.receiveShadow = false;
    }
  });
}

/**
 * Load all 14 GLB models and 3 textures.
 * Resolves immediately in headless Node environments.
 */
export async function loadAllAssets() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve();
  }

  const textureLoader = new THREE.TextureLoader();
  const gltfLoader = new GLTFLoader();

  // 1. Load Textures
  const texturePromises = TEXTURE_DEFS.map((def) => {
    return new Promise((resolve) => {
      textureLoader.load(
        def.url,
        (tex) => {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(def.repeatU, def.repeatV);
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          textures.set(def.name, tex);
          resolve();
        },
        undefined,
        (err) => {
          console.warn(`[Assets] Failed to load texture ${def.url}:`, err);
          resolve(); // do not reject so app continues
        }
      );
    });
  });

  await Promise.all(texturePromises);

  // 2. Load GLB Models
  const glbPromises = GLB_NAMES.map((name) => {
    return new Promise((resolve) => {
      gltfLoader.load(
        `./models/${name}.glb`,
        (gltf) => {
          const root = gltf.scene || gltf.scenes[0];
          convertMaterials(name, root, textures);
          models.set(name, root);
          resolve();
        },
        undefined,
        (err) => {
          console.warn(`[Assets] Failed to load model ./models/${name}.glb:`, err);
          resolve(); // do not reject so app continues
        }
      );
    });
  });

  await Promise.all(glbPromises);
}

export function getModel(name) {
  return models.get(name) || null;
}

export function cloneModel(name) {
  const m = models.get(name);
  if (!m) return null;
  return m.clone(true);
}

export function getTexture(name) {
  return textures.get(name) || null;
}
