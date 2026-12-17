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
export const HAWK_WIRE_LANES = [-8.5, -12.5];
export const HAWK_WIRE_Y = 3.35;
export const BEAR_LANES_X = [-2.7, 0.0, 2.7];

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

function buildInstancedProp(parts, transforms, userData = null) {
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
    inst.computeBoundingSphere();
    if (userData) Object.assign(inst.userData, userData);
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

    this.currentBiome = 'temperate';
    this.temperatePropsGroup = new THREE.Group();
    this.mountainPropsGroup = new THREE.Group();
    this.junglePropsGroup = new THREE.Group();
    this.underwaterPropsGroup = new THREE.Group();
    this.underwaterShaftGroup = new THREE.Group();
    this.underwaterMistGroup = new THREE.Group();
    this.hawkWireGroup = new THREE.Group();
    this.mountainPropsGroup.visible = false;
    this.junglePropsGroup.visible = false;
    this.underwaterPropsGroup.visible = false;
    this.underwaterShaftGroup.visible = false;
    this.underwaterMistGroup.visible = false;
    this.hawkWireGroup.visible = false;
    this.group.add(
      this.temperatePropsGroup,
      this.mountainPropsGroup,
      this.junglePropsGroup,
      this.underwaterPropsGroup,
      this.underwaterShaftGroup,
      this.underwaterMistGroup,
      this.hawkWireGroup
    );

    this.shellMeshes = [];
    this.temperateScenery = [];
    this.mountainScenery = [];
    this.jungleScenery = [];
    this.underwaterScenery = [];
    this.coralMaterials = [];
    this.underwaterMistSprites = [];
    this.underwaterShaftMat = null;
    this.underwaterMistMat = null;
    this.temperatePopupSpots = [];
    this.mountainPopupSpots = [];
    this.junglePopupSpots = [];
    this.underwaterPopupSpots = [];

    this._buildHallShell();
    this._buildTrussesAndLanterns();
    this._buildIronTracks();
    this._buildOverheadHawkWires();
    this._buildUnderwaterShafts();
    this._buildUnderwaterMist();
    this._buildWoodenSceneryCutouts();
    this.setBiome('temperate');
  }

  _buildHallShell() {
    const { minX, maxX, frontZ, backZ, height } = STAGE_BOUNDS;
    const hallW = maxX - minX;
    const hallD = frontZ - backZ;

    // 1. Back Painted Wooden Forest/Mountain Mural Wall (at z = -19.5)
    const backTex = getTexture('wood_backdrop_forest');
    this.backMat = new THREE.MeshLambertMaterial({
      color: 0xe6ddd0,
      map: backTex || null,
    });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(hallW, height), this.backMat);
    backWall.position.set(0, height * 0.5, backZ);
    backWall.receiveShadow = true;
    backWall.userData.isWallShell = true;
    this.group.add(backWall);
    this.shellMeshes.push(backWall);

    // 2. Left & Right Painted Wooden Side Walls (x = +-8.0)
    const sideTex = getTexture('wood_side_wall');
    this.sideMat = new THREE.MeshLambertMaterial({
      color: 0xd9cfc1,
      map: sideTex || null,
    });
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(hallD, height), this.sideMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(minX, height * 0.5, (frontZ + backZ) * 0.5);
    leftWall.receiveShadow = true;
    leftWall.userData.isWallShell = true;
    this.group.add(leftWall);
    this.shellMeshes.push(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(hallD, height), this.sideMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(maxX, height * 0.5, (frontZ + backZ) * 0.5);
    rightWall.receiveShadow = true;
    rightWall.userData.isWallShell = true;
    this.group.add(rightWall);
    this.shellMeshes.push(rightWall);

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

    const floorTex = getTexture('wood_floor_forest') || getTexture('wood_stage_floor');
    this.floorMat = new THREE.MeshLambertMaterial({
      color: 0xebe5da,
      map: floorTex || null,
    });
    const floorMesh = new THREE.Mesh(floorGeom, this.floorMat);
    floorMesh.position.set(0, 0, centerZ);
    floorMesh.receiveShadow = true;
    floorMesh.userData.isWallShell = true;
    this.group.add(floorMesh);
    this.shellMeshes.push(floorMesh);

    // 4. Painted Wooden Sky Ceiling (swaps per biome)
    const ceilTex = getTexture('wood_ceiling_forest');
    this.ceilMat = new THREE.MeshLambertMaterial({
      color: 0xede9e0,
      map: ceilTex || null,
    });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallD), this.ceilMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, height, centerZ);
    ceiling.userData.isWallShell = true;
    this.group.add(ceiling);
    this.shellMeshes.push(ceiling);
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

  _buildOverheadHawkWires() {
    const cableMat = new THREE.MeshPhongMaterial({ color: 0x2a2d32, shininess: 65 });
    const wireGeom = new THREE.CylinderGeometry(0.008, 0.008, 15.8, 6);
    wireGeom.rotateZ(Math.PI / 2);
    HAWK_WIRE_LANES.forEach((wz) => {
      const wire = new THREE.Mesh(wireGeom, cableMat);
      wire.position.set(0, HAWK_WIRE_Y, wz);
      this.hawkWireGroup.add(wire);
    });
  }

  _buildUnderwaterShafts() {
    const shaftGeom = new THREE.ConeGeometry(1.15, 6.2, 12, 1, true);
    this.underwaterShaftMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const inst = new THREE.InstancedMesh(shaftGeom, this.underwaterShaftMat, 5);
    const dummy = new THREE.Object3D();
    [-4.8, -2.1, 0.4, 2.7, 5.0].forEach((sx, i) => {
      dummy.position.set(sx, 2.95, -5.8 - i * 2.45);
      dummy.rotation.set(0.12, 0, 0.24);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    this.underwaterShaftGroup.add(inst);
  }

  _buildUnderwaterMist() {
    let mistTex = null;
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
      grad.addColorStop(0.0, 'rgba(186, 230, 253, 0.42)');
      grad.addColorStop(0.45, 'rgba(103, 232, 249, 0.20)');
      grad.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      mistTex = new THREE.CanvasTexture(c);
    }

    this.underwaterMistMat = new THREE.SpriteMaterial({
      color: 0x38bdf8,
      map: mistTex,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });

    for (let i = 0; i < 18; i++) {
      const sp = new THREE.Sprite(this.underwaterMistMat);
      const bx = -6.2 + (i % 6) * 2.45 + (Math.random() - 0.5) * 0.8;
      const by = 0.85 + Math.floor(i / 6) * 1.45 + (Math.random() - 0.5) * 0.35;
      const bz = -4.2 - (i / 17) * 13.3;
      const sc = 4.6 + Math.random() * 2.6;
      sp.position.set(bx, by, bz);
      sp.scale.set(sc * 1.25, sc * 0.72, 1);
      this.underwaterMistGroup.add(sp);
      this.underwaterMistSprites.push({
        sprite: sp,
        baseX: bx,
        baseY: by,
        phase: Math.random() * Math.PI * 2,
        speed: 0.22 + Math.random() * 0.16,
      });
    }
  }

  _buildWoodenSceneryCutouts() {
    // --- TEMPERATE FOREST SCENERY (Alternating Lush Douglas Fir & Western Red Cedar) ---
    const pineParts = extractParts(getModel('scenery_pine'), [2.4, 4.2, 0.04], 0x264428);
    const cedarParts = extractParts(getModel('scenery_cedar'), [2.5, 4.2, 0.04], 0x2b4a2b);
    const pinePlacements = [
      { x: -6.4, z: -3.9, s: 0.96, ry: 0.18 },
      { x: 6.2, z: -7.3, s: 1.04, ry: -0.15 },
      { x: -6.1, z: -11.1, s: 1.08, ry: 0.12 },
      { x: 6.0, z: -15.1, s: 1.12, ry: -0.10 },
      { x: -4.2, z: -18.5, s: 1.15, ry: 0.05 },
    ].map((p) => ({ x: p.x, y: getStageFloorY(p.z), z: p.z, ry: p.ry, sx: p.s, sy: p.s, sz: 1 }));
    const cedarPlacements = [
      { x: 6.4, z: -3.9, s: 0.96, ry: -0.18 },
      { x: -6.2, z: -7.3, s: 1.04, ry: 0.15 },
      { x: 6.1, z: -11.1, s: 1.08, ry: -0.12 },
      { x: -6.0, z: -15.1, s: 1.12, ry: 0.10 },
      { x: 4.2, z: -18.5, s: 1.15, ry: -0.05 },
    ].map((p) => ({ x: p.x, y: getStageFloorY(p.z), z: p.z, ry: p.ry, sx: p.s, sy: p.s, sz: 1 }));

    buildInstancedProp(pineParts, pinePlacements, { isFoliageCover: true }).forEach((inst) => {
      this.temperatePropsGroup.add(inst);
      this.temperateScenery.push(inst);
    });
    buildInstancedProp(cedarParts, cedarPlacements, { isFoliageCover: true }).forEach((inst) => {
      this.temperatePropsGroup.add(inst);
      this.temperateScenery.push(inst);
    });

    const stumpParts = extractParts(getModel('scenery_stump_bush'), [1.7, 1.0, 0.03], 0x4b3824);
    const stumpConfigs = [
      { x: -2.9, z: -4.4, s: 0.95 },
      { x: 2.8, z: -4.4, s: 0.92 },
      { x: -3.2, z: -7.8, s: 1.0 },
      { x: 0.2, z: -11.5, s: 1.08 },
      { x: -4.8, z: -15.5, s: 1.05 },
    ];
    const stumpPlacements = stumpConfigs.map((c) => {
      this.temperatePopupSpots.push({ x: c.x, z: c.z - 0.35, coverHeight: 0.95 * c.s });
      return { x: c.x, y: getStageFloorY(c.z), z: c.z, ry: 0, sx: c.s, sy: c.s, sz: 1 };
    });
    buildInstancedProp(stumpParts, stumpPlacements).forEach((inst) => {
      this.temperatePropsGroup.add(inst);
      this.temperateScenery.push(inst);
    });

    const logParts = extractParts(getModel('scenery_log_rock'), [1.85, 0.85, 0.03], 0x5c4632);
    const logConfigs = [
      { x: 0.0, z: -4.4, s: 0.95 },
      { x: 3.1, z: -7.8, s: 1.0 },
      { x: -3.0, z: -11.5, s: 1.06 },
      { x: 3.3, z: -11.5, s: 1.06 },
      { x: 4.5, z: -15.5, s: 1.08 },
    ];
    const logPlacements = logConfigs.map((c) => {
      this.temperatePopupSpots.push({ x: c.x, z: c.z - 0.35, coverHeight: 0.82 * c.s });
      return { x: c.x, y: getStageFloorY(c.z), z: c.z, ry: 0, sx: c.s, sy: c.s, sz: 1 };
    });
    buildInstancedProp(logParts, logPlacements).forEach((inst) => {
      this.temperatePropsGroup.add(inst);
      this.temperateScenery.push(inst);
    });

    // --- SNOWY HIGH MOUNTAINS SCENERY (Sparse frosted pines + craggy snow boulders) ---
    const snowPineParts = extractParts(getModel('scenery_snow_pine'), [2.4, 4.2, 0.04], 0x3b4d44);
    const snowPinePlacements = [
      { x: -6.4, z: -4.0, s: 0.94, ry: 0.16 },
      { x: 6.4, z: -4.0, s: 0.94, ry: -0.16 },
      { x: -6.2, z: -9.8, s: 1.02, ry: 0.14 },
      { x: 6.2, z: -9.8, s: 1.02, ry: -0.14 },
      { x: -6.0, z: -15.4, s: 1.10, ry: 0.10 },
      { x: 6.0, z: -15.4, s: 1.10, ry: -0.10 },
      { x: -4.4, z: -18.5, s: 1.14, ry: 0.06 },
      { x: 4.4, z: -18.5, s: 1.14, ry: -0.06 },
    ].map((p) => ({ x: p.x, y: getStageFloorY(p.z), z: p.z, ry: p.ry, sx: p.s, sy: p.s, sz: 1 }));

    buildInstancedProp(snowPineParts, snowPinePlacements, { isFoliageCover: true }).forEach((inst) => {
      this.mountainPropsGroup.add(inst);
      this.mountainScenery.push(inst);
    });

    const boulderParts = extractParts(getModel('scenery_snow_boulder'), [1.9, 1.0, 0.032], 0x6b7280);
    const boulderConfigs = [
      { x: -2.9, z: -4.4, s: 0.92 },
      { x: 0.1, z: -4.4, s: 0.88 },
      { x: 3.0, z: -4.4, s: 0.95 },
      { x: -3.3, z: -7.8, s: 1.02 },
      { x: 3.2, z: -7.8, s: 1.0 },
      { x: -0.2, z: -11.5, s: 1.08 },
      { x: -3.6, z: -15.4, s: 1.06 },
      { x: 3.7, z: -15.4, s: 1.06 },
    ];
    const boulderPlacements = boulderConfigs.map((c) => {
      this.mountainPopupSpots.push({ x: c.x, z: c.z - 0.35, coverHeight: 0.92 * c.s });
      return { x: c.x, y: getStageFloorY(c.z), z: c.z, ry: 0, sx: c.s, sy: c.s, sz: 1 };
    });
    buildInstancedProp(boulderParts, boulderPlacements).forEach((inst) => {
      this.mountainPropsGroup.add(inst);
      this.mountainScenery.push(inst);
    });

    // --- TROPICAL JUNGLE SCENERY (Vine-draped Jungle Trees + Monstera Bush Clusters) ---
    const jungleTreeParts = extractParts(getModel('scenery_jungle_tree'), [2.6, 4.3, 0.04], 0x1b4332);
    const jungleTreePlacements = [
      { x: -6.4, z: -3.9, s: 0.96, ry: 0.18 },
      { x: 6.4, z: -3.9, s: 0.96, ry: -0.18 },
      { x: -6.2, z: -7.4, s: 1.04, ry: 0.14 },
      { x: 6.2, z: -7.4, s: 1.04, ry: -0.14 },
      { x: -6.1, z: -11.2, s: 1.08, ry: 0.12 },
      { x: 6.1, z: -11.2, s: 1.08, ry: -0.12 },
      { x: -6.0, z: -15.2, s: 1.12, ry: 0.10 },
      { x: 6.0, z: -15.2, s: 1.12, ry: -0.10 },
      { x: -4.2, z: -18.5, s: 1.15, ry: 0.05 },
      { x: 4.2, z: -18.5, s: 1.15, ry: -0.05 },
    ].map((p) => ({ x: p.x, y: getStageFloorY(p.z), z: p.z, ry: p.ry, sx: p.s, sy: p.s, sz: 1 }));

    buildInstancedProp(jungleTreeParts, jungleTreePlacements, { isFoliageCover: true }).forEach((inst) => {
      this.junglePropsGroup.add(inst);
      this.jungleScenery.push(inst);
    });

    const jungleBushParts = extractParts(getModel('scenery_jungle_bush'), [1.9, 1.0, 0.032], 0x2d6a4f);
    const jungleBushConfigs = [
      { x: -2.9, z: -4.4, s: 0.95 },
      { x: 0.1, z: -4.4, s: 0.90 },
      { x: 2.9, z: -4.4, s: 0.95 },
      { x: -3.2, z: -7.8, s: 1.02 },
      { x: 3.1, z: -7.8, s: 1.00 },
      { x: -0.1, z: -11.5, s: 1.08 },
      { x: -3.6, z: -15.4, s: 1.06 },
      { x: 3.6, z: -15.4, s: 1.06 },
    ];
    const jungleBushPlacements = jungleBushConfigs.map((c) => {
      this.junglePopupSpots.push({ x: c.x, z: c.z - 0.35, coverHeight: 0.92 * c.s });
      return { x: c.x, y: getStageFloorY(c.z), z: c.z, ry: 0, sx: c.s, sy: c.s, sz: 1 };
    });
    buildInstancedProp(jungleBushParts, jungleBushPlacements).forEach((inst) => {
      this.junglePropsGroup.add(inst);
      this.jungleScenery.push(inst);
    });

    // --- UNDERWATER REEF SCENERY (Swaying Giant Kelp Forests + Glowing Coral Clusters) ---
    const kelpParts = extractParts(getModel('scenery_kelp'), [2.4, 4.4, 0.04], 0x115e59);
    const kelpPlacements = [
      { x: -6.4, z: -3.9, s: 0.96, ry: 0.16 },
      { x: 6.4, z: -3.9, s: 0.96, ry: -0.16 },
      { x: -6.2, z: -7.4, s: 1.04, ry: 0.12 },
      { x: 6.2, z: -7.4, s: 1.04, ry: -0.12 },
      { x: -6.1, z: -11.2, s: 1.08, ry: 0.10 },
      { x: 6.1, z: -11.2, s: 1.08, ry: -0.10 },
      { x: -6.0, z: -15.2, s: 1.12, ry: 0.08 },
      { x: 6.0, z: -15.2, s: 1.12, ry: -0.08 },
      { x: -4.2, z: -18.5, s: 1.15, ry: 0.04 },
      { x: 4.2, z: -18.5, s: 1.15, ry: -0.04 },
    ].map((p) => ({ x: p.x, y: getStageFloorY(p.z), z: p.z, ry: p.ry, sx: p.s, sy: p.s, sz: 1 }));

    buildInstancedProp(kelpParts, kelpPlacements, { isFoliageCover: true }).forEach((inst) => {
      this.underwaterPropsGroup.add(inst);
      this.underwaterScenery.push(inst);
    });

    // Clone coral materials so bioluminescence emissive glow stays isolated from other biomes
    const coralRawParts = extractParts(getModel('scenery_coral'), [1.9, 1.05, 0.032], 0xf43f5e);
    const coralParts = coralRawParts.map((part) => {
      const clonedMat = part.material && part.material.clone ? part.material.clone() : part.material;
      if (clonedMat && clonedMat.name && clonedMat.name.includes('FrontMat')) {
        this.coralMaterials.push(clonedMat);
      } else if (clonedMat && !this.coralMaterials.length) {
        this.coralMaterials.push(clonedMat);
      }
      return { ...part, material: clonedMat };
    });
    const coralConfigs = [
      { x: -2.9, z: -4.4, s: 0.95 },
      { x: 0.1, z: -4.4, s: 0.90 },
      { x: 2.9, z: -4.4, s: 0.95 },
      { x: -5.0, z: -6.2, s: 1.05 },
      { x: 5.0, z: -6.2, s: 1.05 },
      { x: -3.2, z: -7.8, s: 1.02 },
      { x: 3.1, z: -7.8, s: 1.00 },
      { x: -0.1, z: -11.5, s: 1.08 },
      { x: -3.6, z: -15.4, s: 1.06 },
      { x: 0.0, z: -15.8, s: 1.15 },
      { x: 3.6, z: -15.4, s: 1.06 },
    ];
    const coralPlacements = coralConfigs.map((c) => {
      this.underwaterPopupSpots.push({ x: c.x, z: c.z - 0.35, coverHeight: 0.95 * c.s });
      return { x: c.x, y: getStageFloorY(c.z), z: c.z, ry: 0, sx: c.s, sy: c.s, sz: 1 };
    });
    buildInstancedProp(coralParts, coralPlacements).forEach((inst) => {
      this.underwaterPropsGroup.add(inst);
      this.underwaterScenery.push(inst);
    });
  }

  setCoralBioluminescent(enabled = false) {
    const isUnder = this.currentBiome === 'underwater';
    for (let i = 0; i < this.coralMaterials.length; i++) {
      const mat = this.coralMaterials[i];
      if (!mat || !mat.emissive) continue;
      if (enabled) {
        mat.emissiveMap = mat.map || null;
        mat.emissive.setHex(0xffffff);
        mat.emissiveIntensity = 1.25;
      } else {
        mat.emissiveMap = null;
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
      mat.needsUpdate = true;
    }

    if (isUnder) {
      if (enabled) {
        this.backMat.color.setHex(0x16293d);
        this.sideMat.color.setHex(0x122234);
        this.floorMat.color.setHex(0x16293d);
        this.ceilMat.color.setHex(0x0c1b2a);
      } else {
        this.backMat.color.setHex(0xc8f4f9);
        this.sideMat.color.setHex(0xbef0f5);
        this.floorMat.color.setHex(0xd8f3f0);
        this.ceilMat.color.setHex(0xd4f6fb);
      }
      this.backMat.needsUpdate = true;
      this.sideMat.needsUpdate = true;
      this.floorMat.needsUpdate = true;
      this.ceilMat.needsUpdate = true;

      if (this.underwaterMistMat) {
        this.underwaterMistMat.color.setHex(enabled ? 0x072642 : 0x38bdf8);
        this.underwaterMistMat.opacity = enabled ? 0.18 : 0.16;
        this.underwaterMistMat.needsUpdate = true;
      }
    }

    this.underwaterShaftGroup.visible = isUnder && !enabled;
  }

  setBiome(biome = 'temperate') {
    this.currentBiome =
      biome === 'mountain' || biome === 'jungle' || biome === 'underwater' ? biome : 'temperate';
    const isMtn = this.currentBiome === 'mountain';
    const isJungle = this.currentBiome === 'jungle';
    const isUnder = this.currentBiome === 'underwater';

    const backKey = isUnder
      ? 'wood_backdrop_underwater'
      : isJungle
        ? 'wood_backdrop_jungle'
        : isMtn
          ? 'wood_backdrop_mountain'
          : 'wood_backdrop_forest';
    const sideKey = isUnder
      ? 'wood_side_wall_underwater'
      : isJungle
        ? 'wood_side_wall_jungle'
        : isMtn
          ? 'wood_side_wall_mountain'
          : 'wood_side_wall';
    const floorKey = isUnder
      ? 'wood_floor_underwater'
      : isJungle
        ? 'wood_floor_jungle'
        : isMtn
          ? 'wood_floor_mountain'
          : 'wood_floor_forest';
    const ceilKey = isUnder
      ? 'wood_ceiling_underwater'
      : isJungle
        ? 'wood_ceiling_jungle'
        : isMtn
          ? 'wood_ceiling_mountain'
          : 'wood_ceiling_forest';

    this.backMat.map = getTexture(backKey) || null;
    this.backMat.color.setHex(isUnder ? 0xc8f4f9 : isJungle ? 0xdbe7d8 : isMtn ? 0xedf2f7 : 0xe6ddd0);
    this.backMat.needsUpdate = true;

    this.sideMat.map = getTexture(sideKey) || null;
    this.sideMat.color.setHex(isUnder ? 0xbef0f5 : isJungle ? 0xd2dfd0 : isMtn ? 0xe2e8f0 : 0xd9cfc1);
    this.sideMat.needsUpdate = true;

    this.floorMat.map = getTexture(floorKey) || null;
    this.floorMat.color.setHex(isUnder ? 0xd8f3f0 : isJungle ? 0xdce8d6 : isMtn ? 0xeef4f8 : 0xebe5da);
    this.floorMat.needsUpdate = true;

    this.ceilMat.map = getTexture(ceilKey) || null;
    this.ceilMat.color.setHex(isUnder ? 0xd4f6fb : isJungle ? 0xdce8dc : isMtn ? 0xe8f1f8 : 0xede9e0);
    this.ceilMat.needsUpdate = true;

    this.temperatePropsGroup.visible = !isMtn && !isJungle && !isUnder;
    this.mountainPropsGroup.visible = isMtn;
    this.junglePropsGroup.visible = isJungle;
    this.underwaterPropsGroup.visible = isUnder;
    this.underwaterShaftGroup.visible = isUnder;
    this.underwaterMistGroup.visible = isUnder;
    this.hawkWireGroup.visible = isMtn || isJungle;
    if (!isUnder) {
      this.setCoralBioluminescent(false);
    }

    this.scene.fog = isUnder
      ? new THREE.FogExp2(0x0b4f6c, 0.046)
      : isJungle
        ? new THREE.FogExp2(0x111d15, 0.015)
        : isMtn
          ? new THREE.FogExp2(0x1b242f, 0.014)
          : new THREE.FogExp2(0x1a130d, 0.015);
  }

  getShellMeshes() {
    return this.shellMeshes;
  }

  getSceneryMeshes() {
    if (!this._cachedTemperateScenery) {
      this._cachedTemperateScenery = [...this.shellMeshes, ...this.temperateScenery];
      this._cachedMountainScenery = [...this.shellMeshes, ...this.mountainScenery];
      this._cachedJungleScenery = [...this.shellMeshes, ...this.jungleScenery];
      this._cachedUnderwaterScenery = [...this.shellMeshes, ...this.underwaterScenery];
    }
    if (this.currentBiome === 'underwater') return this._cachedUnderwaterScenery;
    if (this.currentBiome === 'jungle') return this._cachedJungleScenery;
    return this.currentBiome === 'mountain'
      ? this._cachedMountainScenery
      : this._cachedTemperateScenery;
  }

  getTrackLanes() {
    return TRACK_LANES;
  }

  getPopupSpots() {
    if (this.currentBiome === 'underwater') return this.underwaterPopupSpots;
    if (this.currentBiome === 'jungle') return this.junglePopupSpots;
    return this.currentBiome === 'mountain' ? this.mountainPopupSpots : this.temperatePopupSpots;
  }

  setARMode() {
    // Stage walls always opaque strictly behind z <= -1.6
  }

  update(elapsedTime = 0) {
    if (this.currentBiome !== 'underwater') return;
    for (let i = 0; i < this.underwaterMistSprites.length; i++) {
      const m = this.underwaterMistSprites[i];
      const t = elapsedTime * m.speed + m.phase;
      m.sprite.position.x = m.baseX + Math.sin(t * 1.2) * 0.65;
      m.sprite.position.y = m.baseY + Math.cos(t * 0.9) * 0.18;
    }
    if (this.underwaterShaftMat && this.underwaterShaftGroup.visible) {
      this.underwaterShaftMat.opacity = 0.105 + Math.sin(elapsedTime * 1.1) * 0.02;
    }
  }
}
