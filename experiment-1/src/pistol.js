import * as THREE from 'three';
import { sound } from './audio.js';
import { cloneModel } from './assets.js';

/**
 * CorkPistol: Realistic 9mm Gallery Pistol
 * - Uses Blender-sculpted pistol.glb with fallback for headless Node
 * - Barrel points along -Z, muzzleOffset at (0, 0.024, -0.125)
 * - Ergonomic Quest 3 wrist grip alignment + desktop mouse aiming
 * - Crisp slide blowback & muzzle recoil kick
 * - Subtle trimmed ruby laser sight
 * - CorkPistol.fire() returns { type: 'animal', point, part, animal } WITHOUT calling .pop()
 */

export class CorkPistol {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    // Root Group (parented to XR controller or desktop camera)
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Inner Model Group (for recoil & slide animations)
    this.modelGroup = new THREE.Group();
    this.group.add(this.modelGroup);

    // Recoil state
    this.recoilTime = 0;
    this.recoilDuration = 0.11;
    this.isRecoiling = false;

    // Tracers pool
    this.tracers = [];

    // Raycaster
    this.raycaster = new THREE.Raycaster();

    // Muzzle tip origin in local space
    this.muzzleOffset = new THREE.Vector3(0, 0.024, -0.125);

    this.slideMesh = null;
    this.slideInitialZ = 0.022;

    this._buildPistolModel();
    this._buildLaserSight();

    this.mode = 'desktop';
    this.controller = null;
    this.desktopAimPoint = new THREE.Vector3(0, 1.4, -6.0);
  }

  _buildPistolModel() {
    const pistolModel = cloneModel('pistol');

    if (pistolModel) {
      this.modelMesh = pistolModel;
      this.modelGroup.add(pistolModel);

      // Locate animated slide for blowback recoil
      this.slideMesh = pistolModel.getObjectByName('Slide');
      if (this.slideMesh) {
        this.slideInitialZ = this.slideMesh.position.z;
      }
    } else {
      this._buildFallbackModel();
    }

    // Brief muzzle flash spark sprite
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

      const flashTex = new THREE.CanvasTexture(flashCanvas);
      this.muzzleFlash = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: flashTex,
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

  _buildFallbackModel() {
    const walnutMat = new THREE.MeshPhongMaterial({
      color: 0x3d2314,
      shininess: 20,
      specular: 0x222222,
    });
    const slideMat = new THREE.MeshPhongMaterial({
      color: 0x22252a,
      shininess: 80,
      specular: 0x888888,
    });

    // Angled Grip
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.027, 0.108, 0.044), walnutMat);
    grip.position.set(0, -0.058, -0.042);
    grip.rotation.x = -0.3;
    this.modelGroup.add(grip);

    // Frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.165), slideMat);
    frame.position.set(0, 0.0, -0.03);
    this.modelGroup.add(frame);

    // Slide
    this.slideMesh = new THREE.Mesh(new THREE.BoxGeometry(0.027, 0.028, 0.185), slideMat);
    this.slideMesh.position.set(0, 0.024, -0.022);
    this.slideInitialZ = -0.022;
    this.modelGroup.add(this.slideMesh);
  }

  _buildLaserSight() {
    // Unit-length beam along -Z
    const beamGeom = new THREE.CylinderGeometry(0.0009, 0.0009, 1.0, 6);
    beamGeom.rotateX(-Math.PI / 2);
    beamGeom.translate(0, 0, -0.5);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.laserBeam = new THREE.Mesh(beamGeom, beamMat);
    this.laserBeam.position.copy(this.muzzleOffset);
    this.laserBeam.scale.set(1, 1, 10.0);
    this.modelGroup.add(this.laserBeam);

    // Ruby laser dot projected onto surface/target
    const dotGeom = new THREE.SphereGeometry(0.012, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({
      color: 0xff2222,
      transparent: true,
      opacity: 0.9,
    });
    this.laserDot = new THREE.Mesh(dotGeom, dotMat);
    this.scene.add(this.laserDot);
  }

  setPlayerColor(colorHex) {
    if (this.laserBeam && this.laserBeam.material) {
      this.laserBeam.material.color.setHex(colorHex);
    }
    if (this.laserDot && this.laserDot.material) {
      this.laserDot.material.color.setHex(colorHex);
    }
  }

  attachToController(controller) {
    this.mode = 'xr';
    this.controller = controller;
    controller.add(this.group);

    // Ergonomic Quest 3 wrist alignment
    this.group.position.set(0, -0.015, -0.03);
    this.group.rotation.set(-0.35, 0, 0);
  }

  attachToDesktop() {
    this.mode = 'desktop';
    this.controller = null;
    this.camera.add(this.group);

    // Clean desktop bottom-right pistol stance
    this.group.position.set(0.18, -0.16, -0.38);
    this.group.rotation.set(0.04, -0.04, 0);
  }

  setDesktopAim(aimWorldPoint) {
    this.desktopAimPoint.copy(aimWorldPoint);

    if (this.mode === 'desktop') {
      this.camera.updateMatrixWorld(true);
      this.group.updateMatrixWorld(true);

      const localAim = this.desktopAimPoint.clone();
      this.camera.worldToLocal(localAim);

      const dx = localAim.x - this.group.position.x;
      const dy = localAim.y - this.group.position.y;
      const dz = localAim.z - this.group.position.z;

      const targetYaw = -Math.atan2(dx, -dz);
      const targetPitch = Math.atan2(dy, -dz);

      this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, targetYaw, 0.32);
      this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, targetPitch, 0.32);
    }
  }

  getMuzzleRay() {
    this.modelGroup.updateWorldMatrix(true, false);
    const muzzleWorld = new THREE.Vector3();
    this.modelGroup.localToWorld(muzzleWorld.copy(this.muzzleOffset));

    const forwardLocal = new THREE.Vector3(0, 0, -1);
    const forwardWorld = forwardLocal
      .applyQuaternion(this.modelGroup.getWorldQuaternion(new THREE.Quaternion()))
      .normalize();

    return { origin: muzzleWorld, direction: forwardWorld };
  }

  fire(animals = [], startTargetHitbox = null) {
    sound.playCorkPop();

    // Trigger snappy pistol recoil & slide blowback
    this.isRecoiling = true;
    this.recoilTime = 0;
    if (this.muzzleFlash && this.muzzleFlash.material) {
      this.muzzleFlash.material.opacity = 1.0;
    }

    const { origin, direction } = this.getMuzzleRay();
    this.raycaster.set(origin, direction);
    this.raycaster.near = 0.1;
    this.raycaster.far = 28.0;

    const candidateMeshes = [];
    const meshToData = new Map();

    if (startTargetHitbox && startTargetHitbox.target.isTargetActive()) {
      candidateMeshes.push(startTargetHitbox.mesh);
      meshToData.set(startTargetHitbox.mesh, startTargetHitbox);
    }

    animals.forEach((animal) => {
      if (!animal.isAlive) return;
      animal.hitboxes.forEach((hb) => {
        candidateMeshes.push(hb.mesh);
        meshToData.set(hb.mesh, hb);
      });
    });

    const intersects = this.raycaster.intersectObjects(candidateMeshes, false);

    let hitResult = null;
    let hitPoint = origin.clone().addScaledVector(direction, 18.0);

    if (intersects.length > 0) {
      const firstHit = intersects[0];
      hitPoint = firstHit.point;
      const data = meshToData.get(firstHit.object);

      if (data) {
        if (data.part === 'start_target') {
          hitResult = {
            type: 'start_target',
            point: hitPoint,
            target: data.target,
          };
        } else if (data.animal && data.animal.isAlive) {
          hitResult = {
            type: 'animal',
            point: hitPoint,
            part: data.part,
            animal: data.animal,
          };
        }
      }
    }

    this._spawnTracer(origin, hitPoint);

    // Notify nearby living animals of the gunshot
    animals.forEach((a) => {
      if (a.isAlive && a.onShotFired) {
        a.onShotFired(origin, Boolean(hitResult && hitResult.type === 'animal'));
      }
    });

    return hitResult;
  }

  spawnRemoteTracer(start, end, colorHex = 0xfef08a) {
    this._spawnTracer(start, end, colorHex);
  }

  _spawnTracer(start, end, colorHex = 0xfef08a) {
    const tracerMat = new THREE.MeshBasicMaterial({ color: colorHex });
    const tracerGeom = new THREE.CapsuleGeometry(0.012, 0.08, 6, 8);
    tracerGeom.rotateX(Math.PI / 2);

    const mesh = new THREE.Mesh(tracerGeom, tracerMat);
    mesh.position.copy(start);
    mesh.lookAt(end);
    this.scene.add(mesh);

    const dist = start.distanceTo(end);
    const speed = 82.0;
    const travelTime = Math.min(dist / speed, 0.11);

    this.tracers.push({
      mesh,
      start: start.clone(),
      end: end.clone(),
      time: 0,
      totalTime: Math.max(travelTime, 0.02),
    });
  }

  update(dt, animals = [], startTargetHitbox = null) {
    // 1. Recoil & Slide Blowback Kick
    if (this.isRecoiling) {
      this.recoilTime += dt;
      const p = this.recoilTime / this.recoilDuration;

      if (p >= 1.0) {
        this.isRecoiling = false;
        this.modelGroup.position.set(0, 0, 0);
        this.modelGroup.rotation.set(0, 0, 0);
        if (this.slideMesh) {
          this.slideMesh.position.z = this.slideInitialZ;
        }
        if (this.muzzleFlash && this.muzzleFlash.material) {
          this.muzzleFlash.material.opacity = 0;
        }
      } else {
        const kick = Math.sin(p * Math.PI);
        this.modelGroup.position.z = kick * 0.018;
        this.modelGroup.rotation.x = kick * 0.16; // snappy muzzle flip

        if (this.slideMesh) {
          // Slide moves rearward (+Z relative to barrel -Z)
          this.slideMesh.position.z = this.slideInitialZ + kick * 0.026;
        }

        if (this.muzzleFlash && this.muzzleFlash.material) {
          this.muzzleFlash.material.opacity = (1.0 - p) * 0.9;
        }
      }
    }

    // 2. Update Tracers
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const tr = this.tracers[i];
      tr.time += dt;
      const p = tr.time / tr.totalTime;

      if (p >= 1.0) {
        this.scene.remove(tr.mesh);
        tr.mesh.geometry.dispose();
        tr.mesh.material.dispose();
        this.tracers.splice(i, 1);
      } else {
        tr.mesh.position.lerpVectors(tr.start, tr.end, p);
      }
    }

    // 3. Update Laser Dot & Trim Beam Length
    const { origin, direction } = this.getMuzzleRay();
    this.raycaster.set(origin, direction);
    this.raycaster.near = 0.12;
    this.raycaster.far = 18.0;

    const candidateMeshes = [];
    if (startTargetHitbox && startTargetHitbox.target.isTargetActive()) {
      candidateMeshes.push(startTargetHitbox.mesh);
    }
    animals.forEach((a) => {
      if (a.isAlive) {
        a.hitboxes.forEach((hb) => candidateMeshes.push(hb.mesh));
      }
    });

    const hits = this.raycaster.intersectObjects(candidateMeshes, false);
    if (hits.length > 0) {
      this.laserDot.position.copy(hits[0].point);
      this.laserBeam.scale.z = Math.max(0.2, hits[0].distance);
    } else {
      this.laserDot.position.copy(origin).addScaledVector(direction, 12.0);
      this.laserBeam.scale.z = 12.0;
    }
    this.laserDot.visible = true;
  }
}
