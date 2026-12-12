import * as THREE from 'three';
import { sound } from './audio.js';

// Stylized Carnival Cork Gallery Pistol
// Supports both WebXR controller tracking and Desktop mouse aiming/shooting.

export class CorkPistol {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    // Root Group (parented to XR controller or desktop camera)
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Inner Model Group (for recoil animations)
    this.modelGroup = new THREE.Group();
    this.group.add(this.modelGroup);

    // Recoil state
    this.recoilTime = 0;
    this.recoilDuration = 0.13;
    this.isRecoiling = false;

    // Tracers pool
    this.tracers = [];

    // Raycaster
    this.raycaster = new THREE.Raycaster();

    this._buildPistolModel();
    this._buildLaserSight();

    this.mode = 'desktop';
    this.controller = null;
    this.desktopAimPoint = new THREE.Vector3(0, 1.4, -6.0);
  }

  _buildPistolModel() {
    const walnutMat = new THREE.MeshStandardMaterial({
      color: 0x4a2816,
      roughness: 0.45,
      metalness: 0.08,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.25,
      metalness: 0.85,
    });

    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.35,
      metalness: 0.75,
    });

    const corkMat = new THREE.MeshStandardMaterial({
      color: 0xd4a373,
      roughness: 0.85,
    });

    const sightGlowMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });

    // 1. Contoured Walnut Pistol Grip (angled ergonomically ~20 deg backward)
    const gripGroup = new THREE.Group();
    gripGroup.position.set(0, -0.055, 0.035);
    gripGroup.rotation.x = -0.35;
    this.modelGroup.add(gripGroup);

    const gripCore = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.115, 0.048), walnutMat);
    gripGroup.add(gripCore);

    // Rounded walnut grip side swells
    const swellGeom = new THREE.CapsuleGeometry(0.018, 0.085, 6, 10);
    [-1, 1].forEach((side) => {
      const swell = new THREE.Mesh(swellGeom, walnutMat);
      swell.position.set(side * 0.008, 0, 0);
      gripGroup.add(swell);
    });

    // Brass grip pommel cap
    const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.014, 0.054), brassMat);
    pommel.position.set(0, -0.06, 0);
    gripGroup.add(pommel);

    // 2. Compact Brass Frame / Receiver
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.044, 0.12), brassMat);
    frame.position.set(0, 0.01, -0.015);
    this.modelGroup.add(frame);

    // Trigger Guard & Curved Brass Trigger
    const guard = new THREE.Mesh(
      new THREE.TorusGeometry(0.021, 0.004, 8, 16, Math.PI * 1.15),
      brassMat
    );
    guard.rotation.y = Math.PI / 2;
    guard.rotation.z = Math.PI * 0.95;
    guard.position.set(0, -0.022, -0.005);
    this.modelGroup.add(guard);

    const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.022, 0.008), gunmetalMat);
    trigger.position.set(0, -0.02, -0.002);
    trigger.rotation.x = 0.25;
    this.modelGroup.add(trigger);

    // Animated Brass Hammer at rear of frame
    this.hammerPivot = new THREE.Group();
    this.hammerPivot.position.set(0, 0.026, 0.04);
    this.modelGroup.add(this.hammerPivot);

    const hammerArm = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.022, 0.014), brassMat);
    hammerArm.position.set(0, 0.01, 0.006);
    hammerArm.rotation.x = -0.35;
    this.hammerPivot.add(hammerArm);

    // 3. Short Octagonal Brass Barrel (~20 cm)
    const barrelLength = 0.20;
    const barrelGeom = new THREE.CylinderGeometry(0.015, 0.017, barrelLength, 8);
    barrelGeom.rotateX(-Math.PI / 2);
    const barrel = new THREE.Mesh(barrelGeom, brassMat);
    barrel.position.set(0, 0.024, -barrelLength * 0.5 - 0.065);
    this.modelGroup.add(barrel);

    // Gunmetal Under-barrel Spring Plunger Tube
    const plungerGeom = new THREE.CylinderGeometry(0.01, 0.01, barrelLength * 0.78, 8);
    plungerGeom.rotateX(-Math.PI / 2);
    const plunger = new THREE.Mesh(plungerGeom, gunmetalMat);
    plunger.position.set(0, 0.002, -barrelLength * 0.42 - 0.065);
    this.modelGroup.add(plunger);

    // Muzzle Crown Ring
    const crownGeom = new THREE.CylinderGeometry(0.019, 0.019, 0.018, 12);
    crownGeom.rotateX(-Math.PI / 2);
    const crown = new THREE.Mesh(crownGeom, brassMat);
    crown.position.set(0, 0.024, -barrelLength - 0.065);
    this.modelGroup.add(crown);

    // Cork Stopper Tip
    const corkGeom = new THREE.CylinderGeometry(0.011, 0.014, 0.028, 10);
    corkGeom.rotateX(-Math.PI / 2);
    this.corkMesh = new THREE.Mesh(corkGeom, corkMat);
    this.corkMesh.position.set(0, 0.024, -barrelLength - 0.078);
    this.modelGroup.add(this.corkMesh);

    // High-visibility 3-dot Iron Sights (rear notch + bright green front bead)
    [-0.01, 0.01].forEach((rx) => {
      const rearPost = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.012, 0.008), gunmetalMat);
      rearPost.position.set(rx, 0.038, 0.03);
      this.modelGroup.add(rearPost);

      const rearDot = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 6, 6), sightGlowMat);
      rearDot.position.set(rx, 0.04, 0.034);
      this.modelGroup.add(rearDot);
    });

    const frontBlade = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.014, 0.01), gunmetalMat);
    frontBlade.position.set(0, 0.041, -barrelLength - 0.055);
    this.modelGroup.add(frontBlade);

    const frontBead = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 8, 8), sightGlowMat);
    frontBead.position.set(0, 0.047, -barrelLength - 0.055);
    this.modelGroup.add(frontBead);

    // Muzzle tip origin in local space
    this.muzzleOffset = new THREE.Vector3(0, 0.024, -barrelLength - 0.088);

    // Brief muzzle flash spark sprite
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
      new THREE.SpriteMaterial({ map: flashTex, transparent: true, opacity: 0, depthWrite: false })
    );
    this.muzzleFlash.scale.set(0.2, 0.2, 1.0);
    this.muzzleFlash.position.copy(this.muzzleOffset);
    this.modelGroup.add(this.muzzleFlash);
  }

  _buildLaserSight() {
    // Unit-length beam along -Z so we can scale Z dynamically to the hit distance
    const beamGeom = new THREE.CylinderGeometry(0.0012, 0.0012, 1.0, 6);
    beamGeom.rotateX(-Math.PI / 2);
    beamGeom.translate(0, 0, -0.5);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    });
    this.laserBeam = new THREE.Mesh(beamGeom, beamMat);
    this.laserBeam.position.copy(this.muzzleOffset);
    this.laserBeam.scale.set(1, 1, 10.0);
    this.modelGroup.add(this.laserBeam);

    // Laser dot projected onto surface/target
    const dotGeom = new THREE.SphereGeometry(0.015, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({
      color: 0xff3333,
      transparent: true,
      opacity: 0.9,
    });
    this.laserDot = new THREE.Mesh(dotGeom, dotMat);
    this.scene.add(this.laserDot);
  }

  // --- Set Player's Signature Laser Sight & Dot Color ---
  setPlayerColor(colorHex) {
    if (this.laserBeam && this.laserBeam.material) {
      this.laserBeam.material.color.setHex(colorHex);
    }
    if (this.laserDot && this.laserDot.material) {
      this.laserDot.material.color.setHex(colorHex);
    }
  }

  // --- Attach to WebXR Controller ---
  attachToController(controller) {
    this.mode = 'xr';
    this.controller = controller;

    controller.add(this.group);

    // Natural one-handed pistol grip alignment in Quest 3 hand
    this.group.position.set(0, -0.01, -0.02);
    this.group.rotation.set(-0.35, 0, 0);
  }

  // --- Attach to Desktop First-Person View ---
  attachToDesktop() {
    this.mode = 'desktop';
    this.controller = null;

    this.camera.add(this.group);

    // Compact bottom-right pistol stance
    this.group.position.set(0.18, -0.17, -0.38);
    this.group.rotation.set(0.04, -0.04, 0);
  }

  // --- Update Desktop Aiming (mouse projection) ---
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

  // --- Get World Ray for Firing & Laser Dot ---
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

  // --- Shoot Cork! ---
  fire(animals = [], startTargetHitbox = null) {
    sound.playCorkPop();

    // Trigger snappy pistol recoil
    this.isRecoiling = true;
    this.recoilTime = 0;
    this.muzzleFlash.material.opacity = 1.0;

    const { origin, direction } = this.getMuzzleRay();
    this.raycaster.set(origin, direction);
    this.raycaster.near = 0.1;
    this.raycaster.far = 25.0;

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
    let hitPoint = origin.clone().addScaledVector(direction, 16.0);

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
          const popData = data.animal.pop(data.part);
          if (popData) {
            hitResult = {
              type: 'animal',
              point: hitPoint,
              part: data.part,
              ...popData,
            };
          }
        }
      }
    }

    this._spawnTracer(origin, hitPoint);

    // Notify nearby living animals of the gunshot
    animals.forEach((a) => {
      if (a.isAlive) {
        a.onShotFired(origin, Boolean(hitResult && hitResult.type === 'animal'));
      }
    });

    return hitResult;
  }

  spawnRemoteTracer(start, end, colorHex = 0xfef08a) {
    this._spawnTracer(start, end, colorHex);
  }

  _spawnTracer(start, end, colorHex = 0xfef08a) {
    const corkMat = new THREE.MeshBasicMaterial({ color: colorHex });
    const tracerGeom = new THREE.CapsuleGeometry(0.014, 0.07, 6, 8);
    tracerGeom.rotateX(Math.PI / 2);

    const mesh = new THREE.Mesh(tracerGeom, corkMat);
    mesh.position.copy(start);
    mesh.lookAt(end);
    this.scene.add(mesh);

    const dist = start.distanceTo(end);
    const speed = 78.0;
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
    // 1. Pistol Recoil + Hammer Animation
    if (this.isRecoiling) {
      this.recoilTime += dt;
      const p = this.recoilTime / this.recoilDuration;

      if (p >= 1.0) {
        this.isRecoiling = false;
        this.modelGroup.position.set(0, 0, 0);
        this.modelGroup.rotation.set(0, 0, 0);
        this.hammerPivot.rotation.x = 0;
        this.muzzleFlash.material.opacity = 0;
      } else {
        const kick = Math.sin(p * Math.PI);
        this.modelGroup.position.z = kick * 0.025;
        this.modelGroup.rotation.x = kick * 0.22; // snappy muzzle flip
        this.hammerPivot.rotation.x = kick * 0.7;
        this.muzzleFlash.material.opacity = (1.0 - p) * 0.9;
      }
    }

    // 2. Update Cork Tracers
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

    // 3. Update Laser Dot & Trim Beam Length cleanly at target
    const { origin, direction } = this.getMuzzleRay();
    this.raycaster.set(origin, direction);
    this.raycaster.near = 0.15;
    this.raycaster.far = 16.0;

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
      this.laserDot.position.copy(origin).addScaledVector(direction, 10.0);
      this.laserBeam.scale.z = 10.0;
    }
    this.laserDot.visible = true;
  }
}
