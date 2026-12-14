import * as THREE from 'three';
import { getModel, getTexture } from './assets.js';

/**
 * BalloonForest: Dedicated Pacific Northwest Temperate Rain Forest Biome
 * - Opaque curved AR cyclorama backdrop strictly behind z <= -1.6 mapped with './backdrops/temperate.jpg'
 * - Matching THREE.FogExp2(0x4a5b51, 0.036) + misty overhead canopy cap
 * - Undulating ground (x in [-18, 18], z in [-1.6, -28]) mapped with './textures/forest_ground.jpg'
 * - Cloned geometries extracted from Blender-sculpted GLB models (pine_tree, moss_boulder, fallen_log, fern)
 *   with baked matrixWorld into InstancedMeshes (< 15 draw calls total)
 * - Dense tree lines on sides (|x| >= 4.4) and deep back (z <= -10.8)
 * - Open, clean sightlines in center clearing (x in [-3.8, 3.8], z in [-3.0, -10.2])
 */

export function getGroundHeight(x, z) {
  if (z > -1.6) return 0;
  const edgeTaper = Math.min(1.0, Math.max(0.0, (-1.6 - z) / 1.8));
  const h =
    Math.sin(x * 0.25) * Math.cos(z * 0.2) * 0.22 +
    Math.sin(x * 0.52 + z * 0.38) * 0.09 +
    Math.cos(x * 0.12 - z * 0.15) * 0.05;
  return h * edgeTaper;
}

function extractMeshParts(model, fallbackName = 'prop') {
  if (!model) {
    // Minimal headless fallback
    const geom = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const mat = new THREE.MeshPhongMaterial({ color: 0x334155, shininess: 12 });
    return [{ name: fallbackName, geometry: geom, material: mat }];
  }

  const parts = [];
  model.updateWorldMatrix(true, true);
  model.traverse((child) => {
    if (child.isMesh) {
      const geom = child.geometry.clone();
      geom.applyMatrix4(child.matrixWorld);
      parts.push({
        name: child.name,
        geometry: geom,
        material: child.material,
      });
    }
  });

  if (parts.length === 0) {
    const geom = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const mat = new THREE.MeshPhongMaterial({ color: 0x334155, shininess: 12 });
    return [{ name: fallbackName, geometry: geom, material: mat }];
  }

  return parts;
}

function createBatchedInstances(parts, transforms) {
  const count = Math.max(1, transforms.length);
  const dummy = new THREE.Object3D();
  const instances = [];

  parts.forEach((part) => {
    const inst = new THREE.InstancedMesh(part.geometry, part.material, count);
    inst.castShadow = false;
    inst.receiveShadow = false;

    transforms.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z);
      dummy.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0);
      dummy.scale.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });

    inst.instanceMatrix.needsUpdate = true;
    instances.push(inst);
  });

  return instances;
}

export class BalloonForest {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Apply PNW misty rain forest fog to the scene
    this.fogColor = 0x4a5b51;
    this.scene.fog = new THREE.FogExp2(this.fogColor, 0.036);

    // AR Portal Group (strictly z <= -1.6)
    this.portalGroup = new THREE.Group();
    this.group.add(this.portalGroup);

    this.obstacles = [];
    this.entryRoutes = [];
    this.popUpSpots = [];

    this._buildARCycloramaAndCap();
    this._buildGround();
    this._buildVegetationAndProps();
    this._setupRoutesAndObstacles();
  }

  _buildARCycloramaAndCap() {
    const uSegments = 36;
    const vSegments = 12;
    const geom = new THREE.BufferGeometry();
    const positions = [];
    const uvs = [];
    const indices = [];

    const minY = -0.5;
    const maxY = 14.0;

    for (let j = 0; j <= vSegments; j++) {
      const v = j / vSegments;
      const y = THREE.MathUtils.lerp(minY, maxY, v);

      for (let i = 0; i <= uSegments; i++) {
        const u = i / uSegments;
        const angle = u * Math.PI;

        const x = -16.0 * Math.cos(angle);
        const z = -1.6 - 25.4 * Math.sin(angle); // strictly z <= -1.6

        positions.push(x, y, z);
        uvs.push(u, 1.0 - v);
      }
    }

    for (let j = 0; j < vSegments; j++) {
      for (let i = 0; i < uSegments; i++) {
        const a = j * (uSegments + 1) + i;
        const b = a + 1;
        const c = a + (uSegments + 1);
        const d = c + 1;

        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }

    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    const backdropTex = getTexture('temperate');
    this.cycloramaMat = new THREE.MeshBasicMaterial({
      map: backdropTex,
      side: THREE.DoubleSide,
      depthWrite: true,
      fog: true,
    });
    this.cycloramaMesh = new THREE.Mesh(geom, this.cycloramaMat);
    this.portalGroup.add(this.cycloramaMesh);

    // Overhead Misty Canopy Cap at y = 14.0 (strictly z <= -1.6)
    const capGeom = new THREE.BufferGeometry();
    const capPos = [];
    const capIndices = [];

    capPos.push(0, maxY, -14.2);

    for (let i = 0; i <= uSegments; i++) {
      const u = i / uSegments;
      const angle = u * Math.PI;
      const x = -16.0 * Math.cos(angle);
      const z = -1.6 - 25.4 * Math.sin(angle);
      capPos.push(x, maxY, z);

      if (i > 0) capIndices.push(0, i, i + 1);
    }

    capPos.push(0, maxY, -1.6);
    const frontCenterIdx = uSegments + 2;
    for (let i = 1; i <= uSegments; i++) {
      capIndices.push(frontCenterIdx, i + 1, i);
    }

    capGeom.setAttribute('position', new THREE.Float32BufferAttribute(capPos, 3));
    capGeom.setIndex(capIndices);
    capGeom.computeVertexNormals();

    this.capMat = new THREE.MeshBasicMaterial({
      color: this.fogColor,
      side: THREE.DoubleSide,
      depthWrite: true,
      fog: true,
    });
    this.capMesh = new THREE.Mesh(capGeom, this.capMat);
    this.portalGroup.add(this.capMesh);
  }

  _buildGround() {
    const nx = 48;
    const nz = 38;
    const minX = -18.0;
    const maxX = 18.0;
    const minZ = -28.0;
    const maxZ = -1.6;

    const positions = [];
    const uvs = [];
    const colors = [];
    const indices = [];

    for (let j = 0; j <= nz; j++) {
      const tz = j / nz;
      const z = THREE.MathUtils.lerp(maxZ, minZ, tz);

      for (let i = 0; i <= nx; i++) {
        const tx = i / nx;
        const x = THREE.MathUtils.lerp(minX, maxX, tx);
        const y = getGroundHeight(x, z);

        positions.push(x, y, z);
        uvs.push(tx * 7.0, tz * 7.0);

        // Vertex tint: darken outer borders and counter junction
        const edgeDistX = Math.max(0, (Math.abs(x) - 10.5) / 7.5);
        const edgeDistZ = Math.max(0, (-z - 19.5) / 8.5);
        const frontEdge = Math.max(0, (z - (-2.4)) / 0.8);
        const borderFactor = Math.min(1.0, Math.max(edgeDistX, edgeDistZ, frontEdge));

        const r = 0.88 * (1.0 - 0.45 * borderFactor);
        const g = 0.94 * (1.0 - 0.40 * borderFactor);
        const b = 0.86 * (1.0 - 0.48 * borderFactor);
        colors.push(r, g, b);
      }
    }

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i;
        const b = a + 1;
        const c = a + (nx + 1);
        const d = c + 1;

        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const groundGeom = new THREE.BufferGeometry();
    groundGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    groundGeom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    groundGeom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    groundGeom.setIndex(indices);
    groundGeom.computeVertexNormals();

    const groundTex = getTexture('forest_ground');
    this.groundMat = new THREE.MeshLambertMaterial({
      map: groundTex,
      vertexColors: true,
    });

    this.groundMesh = new THREE.Mesh(groundGeom, this.groundMat);
    this.portalGroup.add(this.groundMesh);
  }

  _buildVegetationAndProps() {
    const pineTreeModel = getModel('pine_tree');
    const boulderModel = getModel('moss_boulder');
    const logModel = getModel('fallen_log');
    const fernModel = getModel('fern');

    const pineParts = extractMeshParts(pineTreeModel, 'PineTree');
    const boulderParts = extractMeshParts(boulderModel, 'Boulder');
    const logParts = extractMeshParts(logModel, 'FallenLog');
    const fernParts = extractMeshParts(fernModel, 'Fern');

    // 1. PINE TREES (Dense sides |x| >= 4.4 and dense deep back z <= -10.8)
    const treeTransforms = [];
    const rnd = (seed) => {
      const s = Math.sin(seed) * 10000;
      return s - Math.floor(s);
    };

    let seed = 12.34;
    const nextRnd = () => {
      seed += 3.71;
      return rnd(seed);
    };

    // Dense side tree lines
    for (let i = 0; i < 34; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (4.5 + nextRnd() * 10.5);
      const z = -2.6 - nextRnd() * 22.0;
      const y = getGroundHeight(x, z);
      const s = 0.85 + nextRnd() * 0.45;
      const rotY = nextRnd() * Math.PI * 2;
      treeTransforms.push({ x, y, z, ry: rotY, sx: s, sy: s, sz: s });

      // Add to obstacle list if near the active clearing
      if (Math.abs(x) < 7.5 && z > -12.0) {
        this.obstacles.push({ x, z, radius: 0.65 * s });
      }
    }

    // Dense deep back forest (z <= -10.8)
    for (let i = 0; i < 28; i++) {
      const x = (nextRnd() - 0.5) * 28.0;
      const z = -11.2 - nextRnd() * 14.5;
      const y = getGroundHeight(x, z);
      const s = 0.9 + nextRnd() * 0.55;
      const rotY = nextRnd() * Math.PI * 2;
      treeTransforms.push({ x, y, z, ry: rotY, sx: s, sy: s, sz: s });

      if (z > -13.5 && Math.abs(x) < 5.0) {
        this.obstacles.push({ x, z, radius: 0.7 * s });
      }
    }

    createBatchedInstances(pineParts, treeTransforms).forEach((inst) =>
      this.portalGroup.add(inst)
    );

    // 2. MOSS BOULDERS
    // 2 low mossy boulders in the center clearing + scattered boulders in woods
    const boulderTransforms = [
      // Sparse clearing boulders (clean sightlines)
      { x: 2.3, y: getGroundHeight(2.3, -5.6), z: -5.6, ry: 0.4, sx: 0.85, sy: 0.75, sz: 0.85 },
      { x: -2.1, y: getGroundHeight(-2.1, -8.4), z: -8.4, ry: 1.8, sx: 0.95, sy: 0.8, sz: 0.9 },
    ];
    this.obstacles.push(
      { x: 2.3, z: -5.6, radius: 0.65 },
      { x: -2.1, z: -8.4, radius: 0.7 }
    );
    this.popUpSpots.push({ x: 2.3, z: -5.6 }, { x: -2.1, z: -8.4 });

    // Additional deep wood boulders
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (4.2 + nextRnd() * 9.0);
      const z = -4.0 - nextRnd() * 18.0;
      const y = getGroundHeight(x, z);
      const s = 0.8 + nextRnd() * 0.5;
      boulderTransforms.push({ x, y, z, ry: nextRnd() * Math.PI * 2, sx: s, sy: s, sz: s });
      if (Math.abs(x) < 6.0 && z > -11.0) {
        this.obstacles.push({ x, z, radius: 0.5 * s });
      }
    }

    createBatchedInstances(boulderParts, boulderTransforms).forEach((inst) =>
      this.portalGroup.add(inst)
    );

    // 3. FALLEN LOGS
    // 1 low mossy log in clearing + scattered logs on sides
    const logTransforms = [
      { x: -1.7, y: getGroundHeight(-1.7, -6.4), z: -6.4, rx: 0.05, ry: 0.35, rz: 0.02, sx: 1.05, sy: 1.0, sz: 1.05 },
    ];
    this.obstacles.push({ x: -1.7, z: -6.4, radius: 0.75 });
    this.popUpSpots.push({ x: -1.7, z: -6.4 });

    for (let i = 0; i < 10; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (4.8 + nextRnd() * 8.0);
      const z = -3.5 - nextRnd() * 18.0;
      const y = getGroundHeight(x, z);
      const s = 0.9 + nextRnd() * 0.4;
      logTransforms.push({
        x,
        y,
        z,
        rx: (nextRnd() - 0.5) * 0.1,
        ry: nextRnd() * Math.PI * 2,
        rz: (nextRnd() - 0.5) * 0.1,
        sx: s,
        sy: s,
        sz: s,
      });
    }

    createBatchedInstances(logParts, logTransforms).forEach((inst) =>
      this.portalGroup.add(inst)
    );

    // 4. FERNS (clustered around boulders, logs, and tree bases)
    const fernTransforms = [];
    // 3 gentle ferns in clearing near the props
    fernTransforms.push(
      { x: 2.8, y: getGroundHeight(2.8, -5.3), z: -5.3, ry: 0.5, sx: 0.8, sy: 0.8, sz: 0.8 },
      { x: -2.6, y: getGroundHeight(-2.6, -8.1), z: -8.1, ry: 2.1, sx: 0.9, sy: 0.9, sz: 0.9 },
      { x: -1.2, y: getGroundHeight(-1.2, -6.8), z: -6.8, ry: 1.2, sx: 0.85, sy: 0.85, sz: 0.85 }
    );

    for (let i = 0; i < 38; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (3.8 + nextRnd() * 10.0);
      const z = -2.8 - nextRnd() * 20.0;
      const y = getGroundHeight(x, z);
      const s = 0.75 + nextRnd() * 0.55;
      fernTransforms.push({ x, y, z, ry: nextRnd() * Math.PI * 2, sx: s, sy: s, sz: s });
    }

    createBatchedInstances(fernParts, fernTransforms).forEach((inst) =>
      this.portalGroup.add(inst)
    );
  }

  _setupRoutesAndObstacles() {
    // Deep tree-line entry routes into clearing and exit targets across the opposite tree line
    this.entryRoutes = [
      {
        entry: { x: -7.2, z: -5.2 },
        interior: { x: -1.2, z: -5.8 },
        exit: { x: 7.6, z: -7.2 },
      },
      {
        entry: { x: 7.2, z: -6.6 },
        interior: { x: 0.8, z: -6.8 },
        exit: { x: -7.6, z: -5.2 },
      },
      {
        entry: { x: -7.2, z: -8.5 },
        interior: { x: -1.8, z: -7.5 },
        exit: { x: 7.6, z: -5.5 },
      },
      {
        entry: { x: 7.2, z: -4.8 },
        interior: { x: 1.5, z: -5.2 },
        exit: { x: -7.6, z: -8.2 },
      },
      {
        entry: { x: -4.2, z: -13.2 },
        interior: { x: -1.0, z: -8.2 },
        exit: { x: 6.8, z: -4.8 },
      },
      {
        entry: { x: 4.2, z: -13.2 },
        interior: { x: 1.2, z: -8.0 },
        exit: { x: -6.8, z: -4.8 },
      },
      {
        entry: { x: 0.0, z: -13.2 },
        interior: { x: -0.5, z: -6.5 },
        exit: { x: 0.0, z: -14.2 },
      },
    ];
  }

  getObstacles() {
    return this.obstacles;
  }

  getEntryRoutes() {
    return this.entryRoutes;
  }

  getPopUpSpots() {
    return this.popUpSpots;
  }

  getTreeSpawnSpots() {
    return [
      { x: -7.2, z: -5.2 },
      { x: 7.2, z: -6.6 },
      { x: -7.2, z: -8.5 },
      { x: 7.2, z: -4.8 },
      { x: 0.0, z: -13.2 },
    ];
  }

  setBiome() {
    // Temperate Rain Forest only — safe no-op for API compatibility
  }

  setARMode(isAR) {
    if (this.cycloramaMesh) {
      this.cycloramaMesh.visible = true; // Always opaque behind z <= -1.6
    }
  }

  update(elapsedTime) {
    // Subtle atmospheric sway or light shimmer if needed
  }
}
