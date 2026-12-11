import * as THREE from 'three';
import { sound } from './audio.js';

// Stylized Carnival Cork Gallery Air Rifle
// Supports both WebXR controller tracking and Desktop mouse aiming/shooting.

export class CorkRifle {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    // Root Group (can be parented to controller or camera)
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // Inner Model Group (for recoil animations)
    this.modelGroup = new THREE.Group();
    this.group.add(this.modelGroup);

    // Recoil state
    this.recoilTime = 0;
    this.recoilDuration = 0.16;
    this.isRecoiling = false;

    // Tracers pool
    this.tracers = [];

    // Raycaster
    this.raycaster = new THREE.Raycaster();

    this._buildRifleModel();
    this._buildLaserSight();

    // Mode: 'desktop' | 'xr'
    this.mode = 'desktop';

    // Desktop aiming target point in 3D
    this.desktopAimPoint = new THREE.Vector3(0, 1.4, -6.0);
  }

  _buildRifleModel() {
    // Materials
    const walnutMat = new THREE.MeshStandardMaterial({
      color: 0x3e2415,
      roughness: 0.45,
      metalness: 0.1,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.25,
      metalness: 0.85,
    });

    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x262626,
      roughness: 0.35,
      metalness: 0.7,
    });

    const corkMat = new THREE.MeshStandardMaterial({
      color: 0xd4a373,
      roughness: 0.85,
    });

    // 1. Carved Wooden Stock
    const stockGeom = new THREE.BoxGeometry(0.045, 0.11, 0.26);
    const stockMesh = new THREE.Mesh(stockGeom, walnutMat);
    stockMesh.position.set(0, -0.04, 0.18);
    stockMesh.rotation.x = 0.12;
    this.modelGroup.add(stockMesh);

    // Contoured Grip
    const gripGeom = new THREE.CylinderGeometry(0.022, 0.026, 0.12, 10);
    const gripMesh = new THREE.Mesh(gripGeom, walnutMat);
    gripMesh.position.set(0, -0.09, 0.08);
    gripMesh.rotation.x = -0.35;
    this.modelGroup.add(gripMesh);

    // Brass Buttplate
    const buttGeom = new THREE.BoxGeometry(0.048, 0.12, 0.015);
    const buttMesh = new THREE.Mesh(buttGeom, brassMat);
    buttMesh.position.set(0, -0.045, 0.31);
    buttMesh.rotation.x = 0.12;
    this.modelGroup.add(buttMesh);

    // 2. Brass Receiver / Action
    const receiverGeom = new THREE.BoxGeometry(0.048, 0.065, 0.18);
    const receiverMesh = new THREE.Mesh(receiverGeom, brassMat);
    receiverMesh.position.set(0, 0.01, 0.01);
    this.modelGroup.add(receiverMesh);

    // Trigger Guard & Brass Trigger
    const guardGeom = new THREE.TorusGeometry(0.028, 0.005, 8, 16, Math.PI);
    const guardMesh = new THREE.Mesh(guardGeom, brassMat);
    guardMesh.rotation.z = Math.PI;
    guardMesh.position.set(0, -0.025, 0.04);
    this.modelGroup.add(guardMesh);

    // 3. Octagonal Brass / Gunmetal Barrel
    const barrelLength = 0.58;
    const barrelGeom = new THREE.CylinderGeometry(0.016, 0.018, barrelLength, 8);
    barrelGeom.rotateX(-Math.PI / 2); // point along -Z
    const barrelMesh = new THREE.Mesh(barrelGeom, brassMat);
    barrelMesh.position.set(0, 0.022, -barrelLength * 0.5 - 0.08);
    this.modelGroup.add(barrelMesh);

    // Gunmetal Under-barrel Cocking Tube
    const tubeGeom = new THREE.CylinderGeometry(0.012, 0.012, barrelLength * 0.7, 8);
    tubeGeom.rotateX(-Math.PI / 2);
    const tubeMesh = new THREE.Mesh(tubeGeom, gunmetalMat);
    tubeMesh.position.set(0, -0.01, -barrelLength * 0.35 - 0.08);
    this.modelGroup.add(tubeMesh);

    // Front Sight Post & Brass Bead
    const sightGeom = new THREE.BoxGeometry(0.006, 0.02, 0.01);
    const sightMesh = new THREE.Mesh(sightGeom, gunmetalMat);
    sightMesh.position.set(0, 0.042, -barrelLength - 0.06);
    this.modelGroup.add(sightMesh);

    const beadMesh = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 8), brassMat);
    beadMesh.position.set(0, 0.052, -barrelLength - 0.06);
    this.modelGroup.add(beadMesh);

    // Muzzle Crown Ring
    const crownGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.025, 12);
    crownGeom.rotateX(-Math.PI / 2);
    const crownMesh = new THREE.Mesh(crownGeom, brassMat);
    crownMesh.position.set(0, 0.022, -barrelLength - 0.08);
    this.modelGroup.add(crownMesh);

    // Cork Stopper tip at muzzle
    const corkGeom = new THREE.CylinderGeometry(0.012, 0.015, 0.035, 10);
    corkGeom.rotateX(-Math.PI / 2);
    this.corkMesh = new THREE.Mesh(corkGeom, corkMat);
    this.corkMesh.position.set(0, 0.022, -barrelLength - 0.095);
    this.modelGroup.add(this.corkMesh);

    // Muzzle tip point in local space (where tracers and rays fire from)
    this.muzzleOffset = new THREE.Vector3(0, 0.022, -barrelLength - 0.1);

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
    this.muzzleFlash.scale.set(0.24, 0.24, 1.0);
    this.muzzleFlash.position.copy(this.muzzleOffset);
    this.modelGroup.add(this.muzzleFlash);
  }

  _buildLaserSight() {
    // Subtle Laser Sight Beam: thin cylinder extending forward
    const beamGeom = new THREE.CylinderGeometry(0.0012, 0.0012, 14.0, 6);
    beamGeom.rotateX(-Math.PI / 2);
    beamGeom.translate(0, 0, -7.0);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xef4444, // subtle ruby laser
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    this.laserBeam = new THREE.Mesh(beamGeom, beamMat);
    this.laserBeam.position.copy(this.muzzleOffset);
    this.modelGroup.add(this.laserBeam);

    // Laser Dot projected forward
    const dotGeom = new THREE.SphereGeometry(0.014, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({
      color: 0xff2222,
      transparent: true,
      opacity: 0.85,
    });
    this.laserDot = new THREE.Mesh(dotGeom, dotMat);
    this.scene.add(this.laserDot);
  }

  // --- Attach to WebXR Controller ---
  attachToController(controller) {
    this.mode = 'xr';
    this.controller = controller;

    // Reparent group to controller
    controller.add(this.group);

    // Natural ergonomic wrist offset: pointing slightly forward & down (-12 deg)
    this.group.position.set(0, -0.04, -0.06);
    this.group.rotation.set(-0.21, 0, 0);
  }

  // --- Attach to Desktop First-Person View ---
  attachToDesktop() {
    this.mode = 'desktop';
    this.controller = null;

    // Reparent to camera so it moves with view
    this.camera.add(this.group);

    // Carnival first-person stance: bottom-right
    this.group.position.set(0.22, -0.22, -0.45);
    this.group.rotation.set(0.05, -0.04, 0);
  }

  // --- Update Desktop Aiming (mouse projection) ---
  setDesktopAim(aimWorldPoint) {
    this.desktopAimPoint.copy(aimWorldPoint);

    if (this.mode === 'desktop') {
      this.camera.updateMatrixWorld(true);
      this.group.updateMatrixWorld(true);

      // Aim the rifle directly towards the world point
      const localAim = this.desktopAimPoint.clone();
      this.camera.worldToLocal(localAim);

      // Pitch and yaw towards crosshair
      const dx = localAim.x - this.group.position.x;
      const dy = localAim.y - this.group.position.y;
      const dz = localAim.z - this.group.position.z;

      const targetYaw = -Math.atan2(dx, -dz);
      const targetPitch = Math.atan2(dy, -dz);

      this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, targetYaw, 0.28);
      this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, targetPitch, 0.28);
    }
  }

  // --- Get World Ray for Firing & Laser Dot ---
  getMuzzleRay() {
    this.modelGroup.updateWorldMatrix(true, false);
    const muzzleWorld = new THREE.Vector3();
    this.modelGroup.localToWorld(muzzleWorld.copy(this.muzzleOffset));

    const forwardLocal = new THREE.Vector3(0, 0, -1);
    const forwardWorld = forwardLocal.applyQuaternion(this.modelGroup.getWorldQuaternion(new THREE.Quaternion())).normalize();

    return { origin: muzzleWorld, direction: forwardWorld };
  }

  // --- Shoot Cork! ---
  fire(deerHerd = [], startTargetHitbox = null) {
    // Sound: punchy cork pop!
    sound.playCorkPop();

    // Trigger recoil animation
    this.isRecoiling = true;
    this.recoilTime = 0;
    this.muzzleFlash.material.opacity = 1.0;

    // World raycast
    const { origin, direction } = this.getMuzzleRay();
    this.raycaster.set(origin, direction);
    this.raycaster.near = 0.1;
    this.raycaster.far = 25.0;

    // Gather candidate meshes for raycasting
    const candidateMeshes = [];
    const meshToData = new Map();

    // 1. Shootable Start Target (if active)
    if (startTargetHitbox && startTargetHitbox.target.isTargetActive()) {
      candidateMeshes.push(startTargetHitbox.mesh);
      meshToData.set(startTargetHitbox.mesh, startTargetHitbox);
    }

    // 2. Active Deer Hitboxes
    deerHerd.forEach((deer) => {
      if (!deer.isAlive) return;
      deer.hitboxes.forEach((hb) => {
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
        } else if (data.deer && data.deer.isAlive) {
          const popData = data.deer.pop();
          if (popData) {
            hitResult = {
              type: 'deer',
              point: hitPoint,
              part: data.part,
              ...popData,
            };
          }
        }
      }
    }

    // Spawn Cork Tracer & Cork Smoke Puff
    this._spawnTracer(origin, hitPoint);

    // Notify all living deer that a gunshot went off!
    deerHerd.forEach((d) => {
      if (d.isAlive) {
        d.onShotFired(origin, hitResult && hitResult.type === 'deer');
      }
    });

    return hitResult;
  }

  _spawnTracer(start, end) {
    const corkMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const tracerGeom = new THREE.CapsuleGeometry(0.015, 0.08, 6, 8);
    tracerGeom.rotateX(Math.PI / 2);

    const mesh = new THREE.Mesh(tracerGeom, corkMat);
    mesh.position.copy(start);
    mesh.lookAt(end);
    this.scene.add(mesh);

    const dist = start.distanceTo(end);
    const speed = 75.0; // m/s
    const travelTime = Math.min(dist / speed, 0.12);

    this.tracers.push({
      mesh,
      start: start.clone(),
      end: end.clone(),
      time: 0,
      totalTime: travelTime,
    });
  }

  update(dt, deerHerd = [], startTargetHitbox = null) {
    // 1. Recoil Animation
    if (this.isRecoiling) {
      this.recoilTime += dt;
      const p = this.recoilTime / this.recoilDuration;

      if (p >= 1.0) {
        this.isRecoiling = false;
        this.modelGroup.position.set(0, 0, 0);
        this.modelGroup.rotation.set(0, 0, 0);
        this.muzzleFlash.material.opacity = 0;
      } else {
        // Kick back and tilt up, then recover smoothly
        const kick = Math.sin(p * Math.PI);
        this.modelGroup.position.z = kick * 0.045; // kick back 4.5cm
        this.modelGroup.rotation.x = kick * 0.12;  // muzzle climb 7 deg
        this.muzzleFlash.material.opacity = (1.0 - p) * 0.9;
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

    // 3. Update Laser Dot Position
    const { origin, direction } = this.getMuzzleRay();
    this.raycaster.set(origin, direction);
    this.raycaster.near = 0.2;
    this.raycaster.far = 18.0;

    // Test for surface intersection
    const candidateMeshes = [];
    if (startTargetHitbox && startTargetHitbox.target.isTargetActive()) {
      candidateMeshes.push(startTargetHitbox.mesh);
    }
    deerHerd.forEach((d) => {
      if (d.isAlive) {
        d.hitboxes.forEach((hb) => candidateMeshes.push(hb.mesh));
      }
    });

    const hits = this.raycaster.intersectObjects(candidateMeshes, false);
    if (hits.length > 0) {
      this.laserDot.position.copy(hits[0].point);
      this.laserDot.visible = true;
    } else {
      // Project dot onto ground or distant clearing background (z = -12)
      this.laserDot.position.copy(origin).addScaledVector(direction, 10.0);
      this.laserDot.visible = true;
    }
  }
}
