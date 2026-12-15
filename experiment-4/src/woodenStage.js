import * as THREE from 'three';
import { getModel, getTexture } from './assets.js';

/**
 * Timberline Shooting Gallery — Deep Lantern-Lit Wooden Stage
 * - Half-AR / Half-VR portal strictly behind z <= -1.6 (in front stays passthrough)
 * - 16m wide x 18m deep x 5.8m tall enclosed painted-wood gallery hall
 * - Gently raked wooden plank floor (0.05m front -> 0.42m back) for unobstructed ground-critter views
 * - 4 mechanical wrought-iron cross-hall target lanes (z = -4.8, -8.2, -12.0, -16.0)
 * - 3 forward bear tracks (x = -3.8, 0, +3.8)
 * - 5 heavy overhead timber roof trusses + 10 instanced hanging brass lanterns
 * - Layered 2.5D wooden pine, stump+bush, and log+boulder scenery cutouts casting real shadows
 */

export const STAGE_BOUNDS = {
  minX: -8.0,
  maxX: 8.0,
  frontZ: -1.6,
  backZ: -19.5,
  height: 5.8,
};

export const TRACK_LANES = [-4.8, -8.2, -12.0, -16.0];
export const BEAR_LANES_X = [-3.8, 0.0, 3.8];

export function getStageFloorY(z) {
  if (z >= STAGE_BOUNDS.frontZ) return 0.05;
  const t = Math.min(
    1.0,
    Math.max(0.0, (STAGE_BOUNDS.frontZ - z) / (STAGE_BOUNDS.frontZ - STAGE_BOUNDS.backZ))
  );
  return 0.05 + t * 0.37; // 0.05m at counter -> 0.42m at far back mural
}

function extractParts(model, fallbackSize = [1, 1, 0.03], fallbackColor = 0x4b5320) {
  if (!model) {
    return [
      {
        geometry: new THREE.BoxGeometry(fallbackSize[0], fallbackSize[1], fallbackSize[2]),
        material: new THREE.MeshLambertMaterial({ color: fallbackColor }),
        castShadow: true,
        receiveShadow: true,
      },
    ];
  }

  const parts = [];
  model.updateMatrixWorld(true);
  model.traverse((child) => {
    if (child.isMesh) {
      const geom = child.geometry.clone();
      geom.applyMatrix4(child.matrixWorld);
      parts.push({
        geometry: geom,
        material: child.material,
        castShadow: Boolean(child.castShadow),
        receiveShadow: Boolean(child.receiveShadow),
      });
    }
  });
  return parts;
}

function buildInstancedProp(parts, transforms) {
  const count = Math.max(1, transforms.length);
  const dummy = new THREE.Object3D();
  const meshes = [];

  parts.forEach((part) => {
    const inst = new THREE.InstancedMesh(part.geometry, part.material, count);
    inst.castShadow = part.castShadow;
    inst.receiveShadow = part.receiveShadow;

    transforms.forEach((t, i) => {
      dummy.position.set(t.x, t.y, t.z);
      dummy.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0);
      dummy.scale.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    meshes.push(inst);
  });

  return meshes;
}

export class WoodenStage {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Warm indoor lantern-lit depth haze
    this.scene.fog = new THREE.FogExp2(0x1a130d, 0.015);

    this.sceneryMeshes = [];
    this.popupSpots = [];

    this._buildHallShell();
    this._buildTrussesAndLanterns();
    this._buildIronTracks();
    this._buildWoodenSceneryCutouts();
  }

  _buildHallShell() {
    const { minX, maxX, frontZ, backZ, height } = STAGE_BOUNDS;
    const hallW = maxX - minX;
    const hallD = frontZ - backZ;

    // 1. Back Painted Wooden Forest Mural Wall (at z = -19.5)
    const backTex = getTexture('wood_backdrop_forest');
    const backMat = new THREE.MeshLambertMaterial({
      color: 0xe6ddd0,
      map: backTex || null,
    });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(hallW, height), backMat);
    backWall.position.set(0, height * 0.5, backZ);
    backWall.receiveShadow = true;
    this.group.add(backWall);
    this.sceneryMeshes.push(backWall);

    // 2. Left & Right Painted Wooden Side Walls (x = +-8.0)
    const sideTex = getTexture('wood_side_wall');
    const sideMat = new THREE.MeshLambertMaterial({
      color: 0xd9cfc1,
      map: sideTex || null,
    });
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(hallD, height), sideMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(minX, height * 0.5, (frontZ + backZ) * 0.5);
    leftWall.receiveShadow = true;
    this.group.add(leftWall);
    this.sceneryMeshes.push(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(hallD, height), sideMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(maxX, height * 0.5, (frontZ + backZ) * 0.5);
    rightWall.receiveShadow = true;
    this.group.add(rightWall);
    this.sceneryMeshes.push(rightWall);

    // 3. Raked Wooden Plank Stage Floor (0.05m front -> 0.42m back)
    const floorGeom = new THREE.PlaneGeometry(hallW, hallD, 16, 18);
    floorGeom.rotateX(-Math.PI / 2);
    const pos = floorGeom.attributes.position;
    const centerZ = (frontZ + backZ) * 0.5;
    for (let i = 0; i < pos.count; i++) {
      const worldZ = pos.getZ(i) + centerZ;
      pos.setY(i, getStageFloorY(worldZ));
    }
    floorGeom.computeVertexNormals();

    const floorTex = getTexture('wood_stage_floor');
    const floorMat = new THREE.MeshLambertMaterial({
      color: 0xdfcfb9,
      map: floorTex || null,
    });
    const floorMesh = new THREE.Mesh(floorGeom, floorMat);
    floorMesh.position.set(0, 0, centerZ);
    floorMesh.receiveShadow = true;
    this.group.add(floorMesh);
    this.sceneryMeshes.push(floorMesh);

    // 4. Dark Timber Plank Ceiling
    const ceilMat = new THREE.MeshLambertMaterial({ color: 0x1e1610 });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallD), ceilMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, height, centerZ);
    this.group.add(ceiling);
  }

  _buildTrussesAndLanterns() {
    const timberMat = new THREE.MeshLambertMaterial({ color: 0x3b2618 });
    const trussZs = [-3.6, -7.2, -10.8, -14.4, -18.0];
    const topY = STAGE_BOUNDS.height - 0.16;

    // 5 overhead timber crossbeams (batched via InstancedMesh = 1 draw call)
    const beamGeom = new THREE.BoxGeometry(16.0, 0.28, 0.24);
    const beams = new THREE.InstancedMesh(beamGeom, timberMat, trussZs.length);
    const dummy = new THREE.Object3D();
    trussZs.forEach((z, idx) => {
      dummy.position.set(0, topY, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      beams.setMatrixAt(idx, dummy.matrix);
    });
    beams.instanceMatrix.needsUpdate = true;
    this.group.add(beams);

    // Vertical wall timber pilasters along both side walls (10 posts, 1 draw call)
    const postGeom = new THREE.BoxGeometry(0.24, STAGE_BOUNDS.height, 0.28);
    const posts = new THREE.InstancedMesh(postGeom, timberMat, trussZs.length * 2);
    let pIdx = 0;
    trussZs.forEach((z) => {
      for (const sx of [-7.88, 7.88]) {
        dummy.position.set(sx, STAGE_BOUNDS.height * 0.5, z);
        dummy.updateMatrix();
        posts.setMatrixAt(pIdx++, dummy.matrix);
      }
    });
    posts.instanceMatrix.needsUpdate = true;
    this.group.add(posts);

    // 10 Hanging Wrought-Iron & Brass Gallery Lanterns along trusses
    const lanternParts = extractParts(getModel('gallery_lantern'), [0.28, 0.5, 0.28], 0xffd08a);
    const lanternTransforms = [];
    trussZs.forEach((z) => {
      for (const lx of [-3.4, 3.4]) {
        lanternTransforms.push({ x: lx, y: topY - 0.58, z, sy: 1, sx: 1, sz: 1 });
      }
    });
    buildInstancedProp(lanternParts, lanternTransforms).forEach((inst) => this.group.add(inst));
  }

  _buildIronTracks() {
    const railMat = new THREE.MeshPhongMaterial({
      color: 0x26262a,
      shininess: 50,
      specular: 0x555555,
    });
    const troughMat = new THREE.MeshLambertMaterial({ color: 0x120e0b });

    // 4 Cross-hall track lanes (1 InstancedMesh for troughs, 1 for twin rails)
    const troughGeom = new THREE.BoxGeometry(15.6, 0.03, 0.20);
    const railGeom = new THREE.BoxGeometry(15.6, 0.045, 0.03);
    const troughs = new THREE.InstancedMesh(troughGeom, troughMat, TRACK_LANES.length);
    const crossRails = new THREE.InstancedMesh(railGeom, railMat, TRACK_LANES.length * 2);

    const dummy = new THREE.Object3D();
    TRACK_LANES.forEach((z, idx) => {
      const y = getStageFloorY(z);
      dummy.position.set(0, y + 0.01, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      troughs.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(0, y + 0.025, z - 0.065);
      dummy.updateMatrix();
      crossRails.setMatrixAt(idx * 2, dummy.matrix);

      dummy.position.set(0, y + 0.025, z + 0.065);
      dummy.updateMatrix();
      crossRails.setMatrixAt(idx * 2 + 1, dummy.matrix);
    });
    troughs.instanceMatrix.needsUpdate = true;
    crossRails.instanceMatrix.needsUpdate = true;
    this.group.add(troughs, crossRails);

    // 3 Long Forward Bear Charge Rail Pairs along x = -3.8, 0, +3.8 sloping along raked floor
    const lenZ = 16.8;
    const midZ = (-2.0 + -18.8) * 0.5;
    const slope = Math.atan2(getStageFloorY(-18.8) - getStageFloorY(-2.0), lenZ);
    const fwdRailGeom = new THREE.BoxGeometry(0.032, 0.04, lenZ);
    const fwdRails = new THREE.InstancedMesh(fwdRailGeom, railMat, BEAR_LANES_X.length * 2);
    let fIdx = 0;
    BEAR_LANES_X.forEach((bx) => {
      for (const offset of [-0.14, 0.14]) {
        dummy.position.set(bx + offset, getStageFloorY(midZ) + 0.02, midZ);
        dummy.rotation.set(slope, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        fwdRails.setMatrixAt(fIdx++, dummy.matrix);
      }
    });
    fwdRails.instanceMatrix.needsUpdate = true;
    this.group.add(fwdRails);
  }

  _buildWoodenSceneryCutouts() {
    // 1. Tall Wooden Pine Cutouts framing both left & right sides at all 4 track entrances + deep corners
    const pineParts = extractParts(getModel('scenery_pine'), [2.4, 4.2, 0.04], 0x264428);
    const pinePlacements = [
      { x: -6.4, z: -3.9, s: 0.96, ry: 0.18 },
      { x: 6.4, z: -3.9, s: 0.96, ry: -0.18 },
      { x: -6.2, z: -7.3, s: 1.04, ry: 0.15 },
      { x: 6.2, z: -7.3, s: 1.04, ry: -0.15 },
      { x: -6.1, z: -11.1, s: 1.08, ry: 0.12 },
      { x: 6.1, z: -11.1, s: 1.08, ry: -0.12 },
      { x: -6.0, z: -15.1, s: 1.12, ry: 0.10 },
      { x: 6.0, z: -15.1, s: 1.12, ry: -0.10 },
      { x: -4.2, z: -18.5, s: 1.15, ry: 0.05 },
      { x: 4.2, z: -18.5, s: 1.15, ry: -0.05 },
    ].map((p) => ({
      x: p.x,
      y: getStageFloorY(p.z),
      z: p.z,
      ry: p.ry,
      sx: p.s,
      sy: p.s,
      sz: 1,
    }));

    buildInstancedProp(pineParts, pinePlacements).forEach((inst) => {
      this.group.add(inst);
      this.sceneryMeshes.push(inst);
    });

    // 2. Wooden Stump + Bush Cutouts providing pop-up cover across near & mid lanes
    const stumpParts = extractParts(getModel('scenery_stump_bush'), [1.7, 1.0, 0.03], 0x4b3824);
    const stumpConfigs = [
      { x: -2.9, z: -4.4, s: 0.95 },
      { x: 2.8, z: -4.4, s: 0.92 },
      { x: -3.2, z: -7.8, s: 1.0 },
      { x: 0.2, z: -11.5, s: 1.08 },
      { x: -4.8, z: -15.5, s: 1.05 },
    ];
    const stumpPlacements = stumpConfigs.map((c) => {
      this.popupSpots.push({ x: c.x, z: c.z - 0.35, coverHeight: 0.95 * c.s, size: 'any' });
      return {
        x: c.x,
        y: getStageFloorY(c.z),
        z: c.z,
        ry: 0,
        sx: c.s,
        sy: c.s,
        sz: 1,
      };
    });
    buildInstancedProp(stumpParts, stumpPlacements).forEach((inst) => {
      this.group.add(inst);
      this.sceneryMeshes.push(inst);
    });

    // 3. Wooden Fallen Log + Boulder Cutouts providing additional pop-up cover
    const logParts = extractParts(getModel('scenery_log_rock'), [1.85, 0.85, 0.03], 0x5c4632);
    const logConfigs = [
      { x: 0.0, z: -4.4, s: 0.95 },
      { x: 3.1, z: -7.8, s: 1.0 },
      { x: -3.0, z: -11.5, s: 1.06 },
      { x: 3.3, z: -11.5, s: 1.06 },
      { x: 4.5, z: -15.5, s: 1.08 },
    ];
    const logPlacements = logConfigs.map((c) => {
      this.popupSpots.push({ x: c.x, z: c.z - 0.35, coverHeight: 0.82 * c.s, size: 'any' });
      return {
        x: c.x,
        y: getStageFloorY(c.z),
        z: c.z,
        ry: 0,
        sx: c.s,
        sy: c.s,
        sz: 1,
      };
    });
    buildInstancedProp(logParts, logPlacements).forEach((inst) => {
      this.group.add(inst);
      this.sceneryMeshes.push(inst);
    });
  }

  getSceneryMeshes() {
    return this.sceneryMeshes;
  }

  getTrackLanes() {
    return TRACK_LANES;
  }

  getPopupSpots() {
    return this.popupSpots;
  }

  setARMode() {
    // Stage walls always opaque strictly behind z <= -1.6
  }

  update() {
    // Static stage geometry; animated hanging targets live in woodenTargets.js
  }
}
