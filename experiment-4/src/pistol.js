import * as THREE from 'three';
import { sound } from './audio.js';
import { cloneModel } from './assets.js';

/**
 * VintagePistol: Blued-Steel & Walnut Target Gallery Pistol
 * - Loads vintage_pistol.glb (barrel points along -Z)
 * - Crisp Slide blowback, warm muzzle flash, subtle ruby laser, pooled tracers
 * - Raycasts intact Piece_* cutout meshes, start bullseye paddle, AND wooden scenery
 * - Skew-free YXZ desktop aim + symmetric left/right Quest 3 controller mount
 */
export class VintagePistol {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.modelGroup = new THREE.Group();
    this.group.add(this.modelGroup);

    this.recoilTime = 0;
    this.recoilDuration = 0.11;
    this.isRecoiling = false;

    this.tracers = [];
    this.sharedTracerGeom = new THREE.CapsuleGeometry(0.010, 0.08, 6, 8);
    this.sharedTracerGeom.rotateX(Math.PI / 2);
    this.tracerMaterialPool = new Map();

    this.raycaster = new THREE.Raycaster();
    this._tmpMuzzle = new THREE.Vector3();
    this._tmpForward = new THREE.Vector3(0, 0, -1);
    this._tmpQuat = new THREE.Quaternion();
    this._tmpHitFallback = new THREE.Vector3();
    this._tmpRayOut = { origin: this._tmpMuzzle, direction: this._tmpForward };
    this._tmpSphere = new THREE.Sphere();
    this._candidateMeshes = [];
    this._meshToData = new Map();

    this.weaponMode = 'pistol';
    this.pistolMuzzleOffset = new THREE.Vector3(0, 0.024, -0.175);
    this.uziMuzzleOffset = new THREE.Vector3(0, 0.028, -0.22);
    this.muzzleOffset = this.pistolMuzzleOffset.clone();
    this.slideMesh = null;
    this.slideInitialZ = -0.018;
    this.pistolModel = null;
    this.uziModel = null;

    this._buildPistolModel();
    this._buildLaserSight();

    this.mode = 'desktop';
    this.controller = null;
    this.handedness = 'right';
    this.desktopAimPoint = new THREE.Vector3(0, 1.4, -8.0);
  }

  _buildPistolModel() {
    const model = cloneModel('vintage_pistol');
    if (model) {
      this.pistolModel = model;
      this.modelMesh = model;
      this.modelGroup.add(model);
      this.slideMesh = model.getObjectByName('Slide');
      if (this.slideMesh) {
        this.slideInitialZ = this.slideMesh.position.z;
      }
    } else {
      const fallbackGroup = new THREE.Group();
      const walnutMat = new THREE.MeshPhongMaterial({ color: 0x5c341d, shininess: 28 });
      const steelMat = new THREE.MeshPhongMaterial({ color: 0x1e2530, shininess: 95 });
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.112, 0.044), walnutMat);
      grip.position.set(0, -0.06, -0.046);
      grip.rotation.x = -0.3;
      fallbackGroup.add(grip);

      this.slideMesh = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.027, 0.165), steelMat);
      this.slideMesh.position.set(0, 0.024, -0.018);
      this.slideInitialZ = -0.018;
      fallbackGroup.add(this.slideMesh);
      this.pistolModel = fallbackGroup;
      this.modelGroup.add(fallbackGroup);
    }

    const uziClone = cloneModel('vintage_uzi');
    if (uziClone) {
      this.uziModel = uziClone;
    } else {
      const uziFallback = new THREE.Group();
      const steelMat = new THREE.MeshPhongMaterial({ color: 0x1e2530, shininess: 90 });
      const recv = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.044, 0.20), steelMat);
      recv.position.set(0, 0.028, -0.005);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.021, 0.14, 0.032), steelMat);
      mag.position.set(0, -0.10, 0.02);
      uziFallback.add(recv, mag);
      this.uziModel = uziFallback;
    }
    this.uziModel.visible = false;
    this.modelGroup.add(this.uziModel);

    if (typeof document !== 'undefined') {
      const flashCanvas = document.createElement('canvas');
      flashCanvas.width = 128;
      flashCanvas.height = 128;
      const fCtx = flashCanvas.getContext('2d');
      const grad = fCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#fde047');
      grad.addColorStop(0.7, '#ea580c');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      fCtx.fillStyle = grad;
      fCtx.fillRect(0, 0, 128, 128);

      this.muzzleFlash = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: new THREE.CanvasTexture(flashCanvas),
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      this.muzzleFlash.scale.set(0.18, 0.18, 1.0);
      this.muzzleFlash.position.copy(this.muzzleOffset);
      this.modelGroup.add(this.muzzleFlash);
    } else {
      this.muzzleFlash = { material: { opacity: 0 } };
    }
  }

  _buildLaserSight() {
    const beamGeom = new THREE.CylinderGeometry(0.0009, 0.0009, 1.0, 6);
    beamGeom.rotateX(-Math.PI / 2);
    beamGeom.translate(0, 0, -0.5);

    this.laserBeam = new THREE.Mesh(
      beamGeom,
      new THREE.MeshBasicMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    this.laserBeam.position.copy(this.muzzleOffset);
    this.laserBeam.scale.set(1, 1, 14.0);
    this.modelGroup.add(this.laserBeam);

    this.laserDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff2222, transparent: true, opacity: 0.9 })
    );
    this.scene.add(this.laserDot);
  }

  setPlayerColor(colorHex) {
    if (this.laserBeam?.material) this.laserBeam.material.color.setHex(colorHex);
    if (this.laserDot?.material) this.laserDot.material.color.setHex(colorHex);
  }

  setWeaponMode(mode = 'pistol') {
    const isUzi = mode === 'uzi';
    this.weaponMode = isUzi ? 'uzi' : 'pistol';
    if (this.pistolModel) this.pistolModel.visible = !isUzi;
    if (this.uziModel) this.uziModel.visible = isUzi;
    this.muzzleOffset.copy(isUzi ? this.uziMuzzleOffset : this.pistolMuzzleOffset);
    this.recoilDuration = isUzi ? 0.055 : 0.11;
    if (this.laserBeam) this.laserBeam.position.copy(this.muzzleOffset);
    if (this.muzzleFlash?.position) this.muzzleFlash.position.copy(this.muzzleOffset);
  }

  attachToController(controller, handedness = 'right') {
    this.mode = 'xr';
    this.controller = controller;
    this.handedness = handedness;
    controller.add(this.group);

    this.group.rotation.order = 'XYZ';
    this.group.position.set(0, -0.015, -0.03);
    this.group.rotation.set(-0.35, 0, 0);
    controller.updateMatrixWorld(true);
    this.group.updateMatrixWorld(true);
  }

  attachToDesktop() {
    this.mode = 'desktop';
    this.controller = null;
    this.camera.add(this.group);

    this.group.rotation.order = 'YXZ';
    this.group.position.set(0.18, -0.16, -0.38);
    this.group.rotation.set(0.04, -0.04, 0);
  }

  setDesktopAim(aimWorldPoint) {
    this.desktopAimPoint.copy(aimWorldPoint);
    if (this.mode !== 'desktop') return;

    this.camera.updateMatrixWorld(true);
    this.group.updateMatrixWorld(true);

    const localAim = this.desktopAimPoint.clone();
    this.camera.worldToLocal(localAim);

    const dx = localAim.x - this.group.position.x;
    const dy = localAim.y - (this.group.position.y + this.muzzleOffset.y);
    const dz = localAim.z - this.group.position.z;
    const fwdDist = Math.max(0.05, -dz);
    const horizDist = Math.max(0.05, Math.hypot(dx, fwdDist));

    const targetYaw = -Math.atan2(dx, fwdDist);
    const targetPitch = Math.atan2(dy, horizDist);

    this.group.rotation.order = 'YXZ';
    this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, targetYaw, 0.35);
    this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, targetPitch, 0.35);
  }

  getMuzzleRay() {
    this.modelGroup.updateWorldMatrix(true, false);
    this._tmpMuzzle.copy(this.muzzleOffset);
    this.modelGroup.localToWorld(this._tmpMuzzle);

    this.modelGroup.getWorldQuaternion(this._tmpQuat);
    this._tmpForward.set(0, 0, -1).applyQuaternion(this._tmpQuat).normalize();
    return this._tmpRayOut;
  }

  _collectTargetHitboxesForRay(targets, ray, outMeshes, outMap = null) {
    for (let i = 0; i < targets.length; i++) {
      const animal = targets[i];
      if (!animal || !animal.isAlive) continue;
      const p = animal.group.position;
      const r = animal.getCoarseHitRadius ? animal.getCoarseHitRadius() : 2.1;
      this._tmpSphere.set(p, r);
      this._tmpSphere.center.y += 0.85;
      if (!ray.intersectsSphere(this._tmpSphere)) continue;

      animal.group.updateMatrixWorld(true);
      for (let j = 0; j < animal.hitboxes.length; j++) {
        const hb = animal.hitboxes[j];
        if (hb.pieceEntry && !hb.pieceEntry.intact) continue;
        outMeshes.push(hb.mesh);
        if (outMap) outMap.set(hb.mesh, hb);
      }
    }
  }

  fire(targets = [], startTargetHitbox = null, sceneryMeshes = [], menuHitboxes = [], menuOpen = false) {
    const isUzi = this.weaponMode === 'uzi';
    if (isUzi) sound.playUziShot();
    else sound.playPistolShot();

    this.isRecoiling = true;
    this.recoilTime = 0;
    if (this.muzzleFlash?.material) {
      this.muzzleFlash.material.opacity = 1.0;
    }

    const { origin, direction } = this.getMuzzleRay();
    const rayOrigin = origin.clone();
    const rayDir = direction.clone();
    if (isUzi) {
      rayDir.x += (Math.random() - 0.5) * 0.044;
      rayDir.y += (Math.random() - 0.5) * 0.044;
      rayDir.normalize();
    }

    this.raycaster.set(rayOrigin, rayDir);
    this.raycaster.near = 0.1;
    this.raycaster.far = 32.0;

    const candidateMeshes = this._candidateMeshes;
    const meshToData = this._meshToData;
    candidateMeshes.length = 0;
    meshToData.clear();

    if (menuHitboxes && menuHitboxes.length > 0) {
      for (let i = 0; i < menuHitboxes.length; i++) {
        const mh = menuHitboxes[i];
        if (mh && mh.mesh) {
          mh.mesh.updateMatrixWorld(true);
          candidateMeshes.push(mh.mesh);
          meshToData.set(mh.mesh, mh);
        }
      }
    }

    if (!menuOpen) {
      if (startTargetHitbox && startTargetHitbox.target.isTargetActive()) {
        startTargetHitbox.mesh.updateMatrixWorld(true);
        candidateMeshes.push(startTargetHitbox.mesh);
        meshToData.set(startTargetHitbox.mesh, startTargetHitbox);
      }

      this._collectTargetHitboxesForRay(targets, this.raycaster.ray, candidateMeshes, meshToData);

      if (sceneryMeshes && sceneryMeshes.length > 0) {
        for (let i = 0; i < sceneryMeshes.length; i++) {
          const m = sceneryMeshes[i];
          if (m) {
            candidateMeshes.push(m);
            meshToData.set(m, { part: 'scenery', mesh: m });
          }
        }
      }
    }

    const intersects = this.raycaster.intersectObjects(candidateMeshes, false);

    let hitResult = null;
    let hitPoint = this._tmpHitFallback.copy(rayOrigin).addScaledVector(rayDir, 20.0).clone();

    if (intersects.length > 0) {
      let chosenHit = intersects[0];
      let chosenData = meshToData.get(chosenHit.object);
      hitPoint = chosenHit.point;

      if (chosenData && chosenData.part === 'scenery' && chosenHit.object.userData?.isFoliageCover) {
        for (let i = 1; i < intersects.length; i++) {
          const nextHit = intersects[i];
          const nextData = meshToData.get(nextHit.object);
          if (!nextData) continue;
          if (nextData.part === 'scenery') {
            if (!nextHit.object.userData?.isFoliageCover) break;
            continue;
          }
          if (nextData.part === 'start_target' || nextData.part === 'menu_toggle' || nextData.part === 'menu_btn') break;
          if (
            nextData.animal &&
            nextData.animal.isAlive &&
            Math.abs(nextData.animal.group.position.x) <= 6.45
          ) {
            chosenHit = nextHit;
            chosenData = nextData;
            hitPoint = nextHit.point;
            break;
          }
        }
      }

      if (chosenData) {
        if (chosenData.part === 'menu_toggle' || chosenData.part === 'menu_btn') {
          hitResult = {
            type: chosenData.part,
            point: hitPoint,
            direction: rayDir,
            action: chosenData.action || null,
            menu: chosenData.menu || null,
          };
        } else if (chosenData.part === 'start_target') {
          hitResult = {
            type: 'start_target',
            point: hitPoint,
            direction: rayDir,
            target: chosenData.target,
          };
        } else if (chosenData.part === 'scenery') {
          hitResult = {
            type: 'scenery',
            point: hitPoint,
            direction: rayDir,
          };
        } else if (chosenData.animal && chosenData.animal.isAlive) {
          hitResult = {
            type: 'animal',
            point: hitPoint,
            direction: rayDir,
            part: chosenData.part,
            pieceName: chosenData.pieceName || null,
            animal: chosenData.animal,
          };
        }
      }
    }

    this._spawnTracer(rayOrigin, hitPoint, isUzi ? 0xfde047 : 0xfef08a);
    return hitResult;
  }

  spawnRemoteTracer(start, end, colorHex = 0xfef08a) {
    this._spawnTracer(start, end, colorHex);
  }

  _getTracerMaterial(colorHex) {
    let mat = this.tracerMaterialPool.get(colorHex);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color: colorHex });
      this.tracerMaterialPool.set(colorHex, mat);
    }
    return mat;
  }

  _spawnTracer(start, end, colorHex = 0xfef08a) {
    const mesh = new THREE.Mesh(this.sharedTracerGeom, this._getTracerMaterial(colorHex));
    mesh.position.copy(start);
    mesh.lookAt(end);
    this.scene.add(mesh);

    const dist = start.distanceTo(end);
    const travelTime = Math.min(dist / 86.0, 0.11);
    this.tracers.push({
      mesh,
      start: start.clone(),
      end: end.clone(),
      time: 0,
      totalTime: Math.max(travelTime, 0.02),
    });
  }

  update(dt, targets = [], startTargetHitbox = null, shellMeshes = [], menuHitboxes = [], menuOpen = false) {
    if (this.isRecoiling) {
      this.recoilTime += dt;
      const p = this.recoilTime / this.recoilDuration;
      if (p >= 1.0) {
        this.isRecoiling = false;
        this.modelGroup.position.set(0, 0, 0);
        this.modelGroup.rotation.set(0, 0, 0);
        if (this.slideMesh) this.slideMesh.position.z = this.slideInitialZ;
        if (this.muzzleFlash?.material) this.muzzleFlash.material.opacity = 0;
      } else {
        const kick = Math.sin(p * Math.PI);
        this.modelGroup.position.z = kick * 0.018;
        this.modelGroup.rotation.x = kick * 0.16;
        if (this.slideMesh) this.slideMesh.position.z = this.slideInitialZ + kick * 0.026;
        if (this.muzzleFlash?.material) this.muzzleFlash.material.opacity = (1.0 - p) * 0.9;
      }
    }

    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const tr = this.tracers[i];
      tr.time += dt;
      const p = tr.time / tr.totalTime;
      if (p >= 1.0) {
        this.scene.remove(tr.mesh);
        this.tracers.splice(i, 1);
      } else {
        tr.mesh.position.lerpVectors(tr.start, tr.end, p);
      }
    }

    const { origin, direction } = this.getMuzzleRay();
    this.raycaster.set(origin, direction);
    this.raycaster.near = 0.12;
    this.raycaster.far = 22.0;

    const candidateMeshes = this._candidateMeshes;
    candidateMeshes.length = 0;
    if (menuHitboxes && menuHitboxes.length > 0) {
      for (let i = 0; i < menuHitboxes.length; i++) {
        const mh = menuHitboxes[i];
        if (mh && mh.mesh) {
          mh.mesh.updateMatrixWorld(true);
          candidateMeshes.push(mh.mesh);
        }
      }
    }
    if (!menuOpen) {
      if (startTargetHitbox && startTargetHitbox.target.isTargetActive()) {
        startTargetHitbox.mesh.updateMatrixWorld(true);
        candidateMeshes.push(startTargetHitbox.mesh);
      }
      this._collectTargetHitboxesForRay(targets, this.raycaster.ray, candidateMeshes, null);
      if (shellMeshes && shellMeshes.length > 0) {
        for (let i = 0; i < shellMeshes.length; i++) {
          const m = shellMeshes[i];
          if (m) candidateMeshes.push(m);
        }
      }
    }

    const hits = this.raycaster.intersectObjects(candidateMeshes, false);
    if (hits.length > 0) {
      this.laserDot.position.copy(hits[0].point);
      this.laserBeam.scale.z = Math.max(0.2, hits[0].distance);
    } else {
      this.laserDot.position.copy(origin).addScaledVector(direction, 14.0);
      this.laserBeam.scale.z = 14.0;
    }
    this.laserDot.visible = true;
  }
}

export const CorkPistol = VintagePistol;
