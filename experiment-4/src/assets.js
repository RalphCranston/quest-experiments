import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const models = new Map();
const textures = new Map();

const GLB_NAMES = [
  'vintage_pistol',
  'vintage_uzi',
  'bullseye_paddle',
  'gallery_lantern',
  'trolley_hinge',
  'cutout_buck',
  'cutout_doe',
  'cutout_squirrel',
  'cutout_rabbit',
  'cutout_bear_charge',
  'cutout_bear_maul',
  'scenery_pine',
  'scenery_cedar',
  'scenery_stump_bush',
  'scenery_log_rock',
  'cutout_ibex_male',
  'cutout_ibex_female',
  'cutout_hawk',
  'cutout_marmot',
  'cutout_yeti_charge',
  'cutout_yeti_maul',
  'scenery_snow_pine',
  'scenery_snow_boulder',
  'cutout_boar_male',
  'cutout_boar_female',
  'cutout_monkey',
  'cutout_snake',
  'cutout_gorilla_charge',
  'cutout_gorilla_maul',
  'scenery_jungle_tree',
  'scenery_jungle_bush',
  'cutout_frog',
  'cutout_snow_hare',
  'cutout_morpho',
  'cutout_shark',
  'cutout_dolphin',
  'cutout_crab',
  'cutout_eel',
  'cutout_barracuda',
  'cutout_kraken_charge',
  'cutout_kraken_maul',
  'scenery_kelp',
  'scenery_coral',
  'cutout_jellyfish',
  'cutout_anglerfish',
];

const TEXTURE_DEFS = [
  { name: 'wood_backdrop_forest', url: './textures/wood_backdrop_forest.jpg', repeatU: 1, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_side_wall', url: './textures/wood_side_wall.jpg', repeatU: 2, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_stage_floor', url: './textures/wood_stage_floor.jpg', repeatU: 5, repeatV: 6, srgb: true, flipY: true },
  { name: 'wood_backdrop_mountain', url: './textures/wood_backdrop_mountain.jpg', repeatU: 1, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_side_wall_mountain', url: './textures/wood_side_wall_mountain.jpg', repeatU: 2, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_stage_floor_mountain', url: './textures/wood_stage_floor_mountain.jpg', repeatU: 5, repeatV: 6, srgb: true, flipY: true },
  { name: 'wood_backdrop_jungle', url: './textures/wood_backdrop_jungle.jpg', repeatU: 1, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_side_wall_jungle', url: './textures/wood_side_wall_jungle.jpg', repeatU: 2, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_stage_floor_jungle', url: './textures/wood_stage_floor_jungle.jpg', repeatU: 5, repeatV: 6, srgb: true, flipY: true },
  { name: 'wood_ceiling_forest', url: './textures/wood_ceiling_forest.jpg', repeatU: 1, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_floor_forest', url: './textures/wood_floor_forest.jpg', repeatU: 3, repeatV: 3, srgb: true, flipY: true },
  { name: 'wood_ceiling_mountain', url: './textures/wood_ceiling_mountain.jpg', repeatU: 1, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_floor_mountain', url: './textures/wood_floor_mountain.jpg', repeatU: 3, repeatV: 3, srgb: true, flipY: true },
  { name: 'wood_ceiling_jungle', url: './textures/wood_ceiling_jungle.jpg', repeatU: 1, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_floor_jungle', url: './textures/wood_floor_jungle.jpg', repeatU: 3, repeatV: 3, srgb: true, flipY: true },
  { name: 'wood_plywood_raw', url: './textures/wood_plywood_raw.jpg', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_buck', url: './textures/cutout_buck.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_doe', url: './textures/cutout_doe.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_squirrel', url: './textures/cutout_squirrel.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_rabbit', url: './textures/cutout_rabbit.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_bear_charge', url: './textures/cutout_bear_charge.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_bear_maul', url: './textures/cutout_bear_maul.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'scenery_pine', url: './textures/scenery_pine.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'scenery_cedar', url: './textures/scenery_cedar.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'scenery_stump_bush', url: './textures/scenery_stump_bush.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'scenery_log_rock', url: './textures/scenery_log_rock.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_ibex_male', url: './textures/cutout_ibex_male.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_ibex_female', url: './textures/cutout_ibex_female.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_hawk', url: './textures/cutout_hawk.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_marmot', url: './textures/cutout_marmot.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_yeti_charge', url: './textures/cutout_yeti_charge.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_yeti_maul', url: './textures/cutout_yeti_maul.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'scenery_snow_pine', url: './textures/scenery_snow_pine.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'scenery_snow_boulder', url: './textures/scenery_snow_boulder.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_boar_male', url: './textures/cutout_boar_male.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_boar_female', url: './textures/cutout_boar_female.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_monkey', url: './textures/cutout_monkey.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_snake', url: './textures/cutout_snake.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_gorilla_charge', url: './textures/cutout_gorilla_charge.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_gorilla_maul', url: './textures/cutout_gorilla_maul.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'scenery_jungle_tree', url: './textures/scenery_jungle_tree.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'scenery_jungle_bush', url: './textures/scenery_jungle_bush.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_frog', url: './textures/cutout_frog.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_snow_hare', url: './textures/cutout_snow_hare.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_morpho', url: './textures/cutout_morpho.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'wood_backdrop_underwater', url: './textures/wood_backdrop_underwater.jpg', repeatU: 1, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_side_wall_underwater', url: './textures/wood_side_wall_underwater.jpg', repeatU: 2, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_ceiling_underwater', url: './textures/wood_ceiling_underwater.jpg', repeatU: 1, repeatV: 1, srgb: true, flipY: true },
  { name: 'wood_floor_underwater', url: './textures/wood_floor_underwater.jpg', repeatU: 3, repeatV: 3, srgb: true, flipY: true },
  { name: 'cutout_shark', url: './textures/cutout_shark.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_dolphin', url: './textures/cutout_dolphin.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_crab', url: './textures/cutout_crab.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_eel', url: './textures/cutout_eel.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_barracuda', url: './textures/cutout_barracuda.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_kraken_charge', url: './textures/cutout_kraken_charge.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_kraken_maul', url: './textures/cutout_kraken_maul.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'scenery_kelp', url: './textures/scenery_kelp.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'scenery_coral', url: './textures/scenery_coral.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_jellyfish', url: './textures/cutout_jellyfish.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
  { name: 'cutout_anglerfish', url: './textures/cutout_anglerfish.png', repeatU: 1, repeatV: 1, srgb: true, flipY: false },
];

function convertMaterials(name, root, loadedTextures) {
  const isCutout = name.startsWith('cutout_') || name.startsWith('scenery_');
  const isPistol = name === 'vintage_pistol' || name === 'vintage_uzi';
  const isLantern = name === 'gallery_lantern';

  const cutoutTex = isCutout ? loadedTextures.get(name) || null : null;
  const rawWoodTex = loadedTextures.get('wood_plywood_raw') || null;

  root.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    const origList = Array.isArray(child.material) ? child.material : [child.material];

    const convertedList = origList.map((orig) => {
      const matName = orig.name || '';

      if (isCutout) {
        if (matName.includes('FrontMat') && cutoutTex) {
          return new THREE.MeshLambertMaterial({
            name: matName,
            map: cutoutTex,
            alphaTest: 0.35,
            transparent: false,
            side: THREE.DoubleSide,
          });
        }
        if (matName.includes('WoodBackMat') || matName.includes('WoodEdgeMat')) {
          return new THREE.MeshLambertMaterial({
            name: matName,
            color: matName.includes('Edge') ? 0x7a5c3d : 0x6b4f34,
            map: rawWoodTex,
            side: THREE.DoubleSide,
          });
        }
        if (matName.includes('Iron')) {
          return new THREE.MeshPhongMaterial({
            name: matName,
            color: 0x26282c,
            shininess: 48,
            specular: 0x444444,
          });
        }
        return new THREE.MeshLambertMaterial({
          name: matName,
          color: orig.color ? orig.color.clone() : new THREE.Color(0xc8a97e),
          map: rawWoodTex,
        });
      }

      if (isPistol) {
        if (matName.includes('Sight')) {
          return new THREE.MeshBasicMaterial({ name: matName, color: 0xfacc15 });
        }
        if (matName.includes('Brass')) {
          return new THREE.MeshPhongMaterial({
            name: matName,
            color: 0xd9a441,
            shininess: 110,
            specular: 0xfef08a,
          });
        }
        if (matName.includes('Walnut')) {
          return new THREE.MeshPhongMaterial({
            name: matName,
            color: 0x5c341d,
            map: rawWoodTex,
            shininess: 28,
            specular: 0x3b2416,
          });
        }
        // Blued target steel
        return new THREE.MeshPhongMaterial({
          name: matName,
          color: 0x1e2530,
          shininess: 95,
          specular: 0x6b829e,
        });
      }

      if (isLantern) {
        if (matName.includes('Bulb')) {
          return new THREE.MeshBasicMaterial({ name: matName, color: 0xffd08a });
        }
        if (matName.includes('Brass')) {
          return new THREE.MeshPhongMaterial({ name: matName, color: 0xb8862d, shininess: 70 });
        }
        return new THREE.MeshPhongMaterial({ name: matName, color: 0x23201e, shininess: 35 });
      }

      if (matName.includes('Wood')) {
        return new THREE.MeshLambertMaterial({
          name: matName,
          color: 0xd8be94,
          map: rawWoodTex,
        });
      }

      return new THREE.MeshPhongMaterial({
        name: matName,
        color: orig.color ? orig.color.clone() : new THREE.Color(0x3a3b3e),
        shininess: 35,
      });
    });

    child.material = Array.isArray(child.material) ? convertedList : convertedList[0];
    // Cast & receive real shadows on wooden cutouts, paddles, and hardware (zero shadows on pistol/lantern glow)
    const cast = isCutout || name === 'bullseye_paddle' || name === 'trolley_hinge';
    child.castShadow = cast;
    child.receiveShadow = isCutout || name === 'bullseye_paddle';
  });
}

/**
 * Load all 21 GLB models and 24 textures.
 * Resolves immediately in headless Node environments.
 */
export async function loadAllAssets() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve();
  }

  const textureLoader = new THREE.TextureLoader();
  const gltfLoader = new GLTFLoader();
  const CONCURRENCY = 8;
  const MAX_ATTEMPTS = 3;

  async function runQueue(items, worker) {
    let idx = 0;
    const runners = Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (idx < items.length) {
        const cur = items[idx++];
        await worker(cur);
      }
    });
    await Promise.all(runners);
  }

  async function loadTextureWithRetry(def) {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const ok = await new Promise((resolve) => {
        textureLoader.load(
          def.url,
          (tex) => {
            if (def.url.endsWith('.jpg')) {
              tex.wrapS = THREE.RepeatWrapping;
              tex.wrapT = THREE.RepeatWrapping;
            } else {
              tex.wrapS = THREE.ClampToEdgeWrapping;
              tex.wrapT = THREE.ClampToEdgeWrapping;
            }
            tex.flipY = def.flipY !== undefined ? def.flipY : true;
            tex.repeat.set(def.repeatU, def.repeatV);
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            tex.magFilter = THREE.LinearFilter;
            if (def.srgb) tex.colorSpace = THREE.SRGBColorSpace;
            tex.needsUpdate = true;
            textures.set(def.name, tex);
            resolve(true);
          },
          undefined,
          (err) => {
            if (attempt === MAX_ATTEMPTS) {
              console.warn(`[Assets] Failed to load texture ${def.url}:`, err);
            }
            resolve(false);
          }
        );
      });
      if (ok) return;
      await new Promise((r) => setTimeout(r, 350));
    }
  }

  async function loadGlbWithRetry(name) {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const ok = await new Promise((resolve) => {
        gltfLoader.load(
          `./models/${name}.glb`,
          (gltf) => {
            const root = gltf.scene || gltf.scenes[0];
            convertMaterials(name, root, textures);
            models.set(name, root);
            resolve(true);
          },
          undefined,
          (err) => {
            if (attempt === MAX_ATTEMPTS) {
              console.warn(`[Assets] Failed to load model ./models/${name}.glb:`, err);
            }
            resolve(false);
          }
        );
      });
      if (ok) return;
      await new Promise((r) => setTimeout(r, 350));
    }
  }

  await runQueue(TEXTURE_DEFS, loadTextureWithRetry);
  await runQueue(GLB_NAMES, loadGlbWithRetry);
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
