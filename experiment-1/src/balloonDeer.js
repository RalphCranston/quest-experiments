import * as THREE from 'three';
import { sound } from './audio.js';
import { cloneModel } from './assets.js';
import { getGroundHeight } from './balloonForest.js';

// Playable gallery clearing bounds
// Strictly enforced: NEVER cross z > -3.2 toward the gallery counter or player space!
export const FIELD_BOUNDS = {
  minX: -6.5,
  maxX: 6.5,
  minZ: -12.5,
  maxZ: -3.2,
};

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

let lastGlobalSnortTime = 0;

// Shared GPU geometries & materials (zero per-spawn allocation/leak)
const SHARED_HITBOX_MAT = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false,
  colorWrite: false,
});
const SHARED_DEER_SHADOW_GEOM = new THREE.CircleGeometry(0.38, 10);
SHARED_DEER_SHADOW_GEOM.rotateX(-Math.PI / 2);
const SHARED_DEER_SHADOW_MAT = new THREE.MeshBasicMaterial({
  color: 0x000000,
  transparent: true,
  opacity: 0.32,
  depthWrite: false,
});
const SHARED_CRITTER_SHADOW_GEOM = new THREE.CircleGeometry(0.2, 8);
SHARED_CRITTER_SHADOW_GEOM.rotateX(-Math.PI / 2);
const SHARED_CRITTER_SHADOW_MAT = new THREE.MeshBasicMaterial({
  color: 0x000000,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
});

const SHARED_DEER_HEART_GEOM = new THREE.SphereGeometry(0.22, 6, 6);
const SHARED_DEER_HEAD_GEOM = new THREE.SphereGeometry(0.25, 6, 6);
const SHARED_DEER_NECK_GEOM = new THREE.SphereGeometry(0.18, 6, 6);
const SHARED_DEER_BODY_GEOM = new THREE.CapsuleGeometry(0.28, 0.72, 4, 6);
SHARED_DEER_BODY_GEOM.rotateX(Math.PI / 2);
const SHARED_CRITTER_HIT_GEOM = new THREE.SphereGeometry(0.32, 6, 6);

/**
 * BalloonDeer: Articulated Whitetail Buck & Doe
 * - Uses Blender-sculpted buck.glb & doe.glb with articulated node hierarchy
 * - Quadruped diagonal walk, bounding/pronking gallop, calm grazing, alert head-snap
 * - Logical Entry -> Clearing -> Pause to Graze -> Opposite Tree-line Exit
 * - Wounded buck bolts toward the nearest side/back tree line to escape
 * - Clamped strictly to z <= -3.2 (never crosses counter)
 * - Exact scoring: Buck vital head/heart = +150 (+50 running/far); Buck body = 3 hits (+100); Doe = -150 penalty
 */
export class BalloonDeer {
  constructor({
    isBuck = true,
    position = null,
    heading = 0,
    initialState = 'ENTERING',
    route = null,
  } = {}) {
    this.isBuck = Boolean(isBuck);
    this.kind = this.isBuck ? 'buck' : 'doe';
    this.isAlive = true;
    this.escaped = false;

    this.maxHp = this.isBuck ? 3 : 1;
    this.hp = this.maxHp;
    this.color = this.isBuck ? 0x855938 : 0x966946;

    // Movement speeds
    this.walkSpeed = 1.6 + Math.random() * 0.4;
    this.boundSpeed = 4.6 + Math.random() * 0.6;
    this.speed = this.walkSpeed;
    this.heading = heading;
    this.targetHeading = heading;

    // Articulated animation phase counters
    this.walkPhase = Math.random() * Math.PI * 2;
    this.gallopPhase = 0;
    this.stateTimer = 0;
    this.grazeDuration = 3.2 + Math.random() * 2.4;
    this.state = initialState;

    // Anti-stuck watchdog
    this.stuckTimer = 0;
    this.lastX = 0;
    this.lastZ = 0;

    // Setup Entry -> Interior -> Exit Route
    this.route = route || this._pickRoute();
    const spawnPos = position || new THREE.Vector3(this.route.entry.x, 0, this.route.entry.z);

    this.group = new THREE.Group();
    this.group.position.copy(spawnPos);
    this.group.position.y = getGroundHeight(spawnPos.x, spawnPos.z);
    this.group.rotation.y = this.heading;

    // Blob shadow (shared CircleGeometry/Material, zero MeshPhysicalMaterial invariant)
    this.blobShadow = new THREE.Mesh(SHARED_DEER_SHADOW_GEOM, SHARED_DEER_SHADOW_MAT);
    this.blobShadow.position.set(0, 0.02, 0);
    this.group.add(this.blobShadow);

    this.hitboxes = [];
    this._buildRiggedModel();
    this._buildHitboxes();
  }

  _pickRoute() {
    const sideRoll = Math.random();
    if (sideRoll < 0.4) {
      // From Left behind dense tree curtain across to Right
      return {
        entry: { x: -8.4, z: -4.8 - Math.random() * 4.2 },
        interior: { x: -1.0 + Math.random() * 2.5, z: -5.4 - Math.random() * 3.5 },
        exit: { x: 8.8, z: -5.4 - Math.random() * 4.0 },
      };
    } else if (sideRoll < 0.8) {
      // From Right behind dense tree curtain across to Left
      return {
        entry: { x: 8.4, z: -4.8 - Math.random() * 4.2 },
        interior: { x: -1.5 + Math.random() * 2.5, z: -5.4 - Math.random() * 3.5 },
        exit: { x: -8.8, z: -5.4 - Math.random() * 4.0 },
      };
    } else {
      // From Deep Back forest behind tree curtain into clearing and out through side
      const exitSide = Math.random() < 0.5 ? -1 : 1;
      return {
        entry: { x: (Math.random() - 0.5) * 6.0, z: -14.4 },
        interior: { x: (Math.random() - 0.5) * 3.0, z: -6.4 - Math.random() * 2.5 },
        exit: { x: exitSide * 8.8, z: -4.8 - Math.random() * 3.5 },
      };
    }
  }

  _buildRiggedModel() {
    const modelName = this.isBuck ? 'buck' : 'doe';
    const cloned = cloneModel(modelName);

    if (cloned) {
      this.modelRoot = cloned;
      this.group.add(cloned);

      // Locate articulated node hierarchy
      this.torso = cloned.getObjectByName('Torso') || cloned;
      this.neckPivot = cloned.getObjectByName('NeckPivot') || this.torso;
      this.headPivot = cloned.getObjectByName('HeadPivot') || this.neckPivot;
      this.earL = cloned.getObjectByName('EarL');
      this.earR = cloned.getObjectByName('EarR');
      this.tailPivot = cloned.getObjectByName('TailPivot');

      this.legLF = cloned.getObjectByName('LegLF');
      this.kneeLF = cloned.getObjectByName('KneeLF');
      this.legRF = cloned.getObjectByName('LegRF');
      this.kneeRF = cloned.getObjectByName('KneeRF');
      this.legLH = cloned.getObjectByName('LegLH');
      this.kneeLH = cloned.getObjectByName('KneeLH');
      this.legRH = cloned.getObjectByName('LegRH');
      this.kneeRH = cloned.getObjectByName('KneeRH');
    } else {
      this._buildFallbackModel();
    }
  }

  _buildFallbackModel() {
    const coatMat = new THREE.MeshPhongMaterial({
      color: this.color,
      shininess: 105,
      specular: 0x555555,
    });

    this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.4, 0.75), coatMat);
    this.torso.position.y = 0.82;
    this.group.add(this.torso);

    this.neckPivot = new THREE.Group();
    this.neckPivot.position.set(0, 0.15, 0.35);
    this.torso.add(this.neckPivot);

    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.3, 0.15);
    this.neckPivot.add(this.headPivot);

    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.28), coatMat);
    this.headPivot.add(headMesh);
  }

  _buildHitboxes() {
    const torsoHost = this.torso || this.group;
    const neckHost = this.neckPivot || torsoHost;
    const headHost = this.headPivot || neckHost;

    // 1. Vital Heart Hitbox (lower brisket / chest zone attached to torso)
    const heartMesh = new THREE.Mesh(SHARED_DEER_HEART_GEOM, SHARED_HITBOX_MAT);
    heartMesh.position.set(0, -0.02, 0.16);
    torsoHost.add(heartMesh);
    this.hitboxes.push({ mesh: heartMesh, radius: 0.22, part: 'heart', animal: this });

    // 2. Vital Head Hitbox (attached to HeadPivot so it tracks grazing & alert)
    const headHitMesh = new THREE.Mesh(SHARED_DEER_HEAD_GEOM, SHARED_HITBOX_MAT);
    headHitMesh.position.set(0, 0.02, 0.12);
    headHost.add(headHitMesh);
    this.hitboxes.push({ mesh: headHitMesh, radius: 0.25, part: 'head', animal: this });

    // 3. Neck Hitbox (attached to NeckPivot -> body hit)
    const neckHitMesh = new THREE.Mesh(SHARED_DEER_NECK_GEOM, SHARED_HITBOX_MAT);
    neckHitMesh.position.set(0, 0.16, 0.08);
    neckHost.add(neckHitMesh);
    this.hitboxes.push({ mesh: neckHitMesh, radius: 0.18, part: 'body', animal: this });

    // 4. Body Hitbox (torso & flanks attached to Torso)
    const bodyHitMesh = new THREE.Mesh(SHARED_DEER_BODY_GEOM, SHARED_HITBOX_MAT);
    bodyHitMesh.position.set(0, 0, 0);
    torsoHost.add(bodyHitMesh);
    this.hitboxes.push({ mesh: bodyHitMesh, radius: 0.44, part: 'body', animal: this });
  }

  pop(hitPart = 'body') {
    if (!this.isAlive) return null;

    const hitPos = this.group.position.clone();
    hitPos.y += 0.9;

    // 1. DOE PENALTY RULE: Any hit on female = instant 1-shot kill & -150 penalty!
    if (!this.isBuck) {
      this.hp = 0;
      this.isAlive = false;
      return {
        points: -150,
        bonusText: 'DOE PENALTY! -150',
        position: hitPos,
        color: 0xef4444,
        isKilled: true,
        isFatal: true,
        sound: 'doe_fail',
        isBuck: false,
        kind: 'doe',
      };
    }

    // 2. BUCK VITAL HIT (Head or Heart): Instant Kill (+150, +50 running/far)
    if (hitPart === 'head' || hitPart === 'heart') {
      this.hp = 0;
      this.isAlive = false;
      const isRunning = this.state === 'BOUNDING';
      const isFar = this.group.position.z < -8.0;
      const bonusPts = isRunning || isFar ? 50 : 0;
      const totalPts = 150 + bonusPts;

      let bonusMsg = hitPart === 'heart' ? 'VITAL HEART SHOT!' : 'VITAL HEAD SHOT!';
      if (isRunning && isFar) bonusMsg += ' RUNNING + LONG-RANGE! +200';
      else if (isRunning) bonusMsg += ' RUNNING BONUS! +200';
      else if (isFar) bonusMsg += ' LONG-RANGE BONUS! +200';
      else bonusMsg += ' +150';

      return {
        points: totalPts,
        bonusText: bonusMsg,
        position: hitPos,
        color: 0x4ade80,
        isKilled: true,
        isFatal: true,
        sound: 'balloon_pop',
        isBuck: true,
        kind: 'buck',
      };
    }

    // 3. BUCK BODY HIT: Requires 3 hits (+100 pts)
    this.hp -= 1;
    if (this.hp <= 0) {
      this.isAlive = false;
      return {
        points: 100,
        bonusText: 'BUCK DOWN! +100',
        position: hitPos,
        color: 0x38bdf8,
        isKilled: true,
        isFatal: true,
        sound: 'balloon_pop',
        isBuck: true,
        kind: 'buck',
      };
    }

    // Wounded: Immediately switch to BOUNDING and bolt toward exit!
    this.state = 'BOUNDING';
    this.speed = this.boundSpeed;
    this.stateTimer = 0;

    // Pick closest exit tree line behind curtain
    const exitSide = this.group.position.x < 0 ? -1 : 1;
    this.route.exit = { x: exitSide * 9.0, z: Math.min(-3.6, this.group.position.z - (1.5 + Math.random() * 2.0)) };

    const dx = this.route.exit.x - this.group.position.x;
    const dz = this.route.exit.z - this.group.position.z;
    this.heading = Math.atan2(dx, dz);
    this.targetHeading = this.heading;

    return {
      points: 0,
      bonusText: `BUCK WOUNDED! (${this.hp}/3 HP)`,
      position: hitPos,
      color: 0xf97316,
      isKilled: false,
      isFatal: false,
      sound: 'rubber_squeak',
      isBuck: true,
      kind: 'buck',
    };
  }

  onShotFired(origin, wasHit) {
    if (!this.isAlive) return;

    const dist = this.group.position.distanceTo(origin);
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();

    // Alert snort sound with throttling
    if (now - lastGlobalSnortTime > 2500 && Math.random() < 0.45) {
      lastGlobalSnortTime = now;
      sound.playDeerSnort();
    }

    // Snappy alert head pop
    if (this.neckPivot && this.headPivot) {
      this.neckPivot.rotation.x = -0.3;
      this.headPivot.rotation.x = -0.2;
    }

    // If close to shot or was hit, bound away
    if (dist < 8.5 && (this.state === 'GRAZING' || this.state === 'ENTERING')) {
      this.state = 'BOUNDING';
      this.speed = this.boundSpeed;
      this.stateTimer = 4.5 + Math.random() * 2.0;

      const fleeAngle = Math.atan2(this.group.position.x - origin.x, this.group.position.z - origin.z);
      this.targetHeading = normalizeAngle(fleeAngle + (Math.random() - 0.5) * 0.4);
    }
  }

  update(dt, animals = [], obstacles = []) {
    if (!this.isAlive) return;

    this.stateTimer += dt;

    // --- State Machine ---
    let currentTarget = null;

    if (this.state === 'ENTERING') {
      currentTarget = this.route.interior;
      this.speed = this.walkSpeed;

      const d = Math.hypot(
        currentTarget.x - this.group.position.x,
        currentTarget.z - this.group.position.z
      );
      if (d < 0.7 || this.stateTimer > 10.0) {
        this.state = 'GRAZING';
        this.stateTimer = 0;
        this.grazeDuration = 3.2 + Math.random() * 2.4;
      }
    } else if (this.state === 'GRAZING') {
      this.speed = 0;
      if (this.stateTimer > this.grazeDuration) {
        this.state = 'EXITING';
        this.stateTimer = 0;
      }
    } else if (this.state === 'EXITING') {
      currentTarget = this.route.exit;
      this.speed = this.walkSpeed;

      // Despawn once deep behind opposite tree curtain
      if (Math.abs(this.group.position.x) > 8.7 || this.group.position.z < -14.6) {
        this.isAlive = false;
        this.escaped = true;
        return;
      }
    } else if (this.state === 'BOUNDING') {
      currentTarget = this.route.exit;
      this.speed = this.boundSpeed;

      if (Math.abs(this.group.position.x) > 8.7 || this.group.position.z < -14.6) {
        this.isAlive = false;
        this.escaped = true;
        return;
      }
    }

    // --- Steering & Obstacle Avoidance ---
    if (currentTarget && this.speed > 0) {
      const dx = currentTarget.x - this.group.position.x;
      const dz = currentTarget.z - this.group.position.z;
      let desiredAngle = Math.atan2(dx, dz);

      // Avoid gallery obstacles only while inside the active clearing
      if (Math.abs(this.group.position.x) < 5.5 && this.group.position.z > -11.5) {
        for (let i = 0; i < obstacles.length; i++) {
          const ob = obstacles[i];
          const dist = Math.hypot(this.group.position.x - ob.x, this.group.position.z - ob.z);
          const minDist = (ob.radius || 0.6) + 0.6;
          if (dist < minDist) {
            const pushAngle = Math.atan2(this.group.position.x - ob.x, this.group.position.z - ob.z);
            desiredAngle = pushAngle;
            break;
          }
        }
      }

      // Avoid crowding other living deer (minSep = 1.4m)
      for (let i = 0; i < animals.length; i++) {
        const a = animals[i];
        if (a === this || !a.isAlive) continue;
        const dist = Math.hypot(
          this.group.position.x - a.group.position.x,
          this.group.position.z - a.group.position.z
        );
        if (dist < 1.4) {
          const pushAngle = Math.atan2(
            this.group.position.x - a.group.position.x,
            this.group.position.z - a.group.position.z
          );
          desiredAngle = normalizeAngle(
            desiredAngle + normalizeAngle(pushAngle - desiredAngle) * 0.4
          );
          break;
        }
      }

      this.targetHeading = desiredAngle;
    }

    // Smooth angle-wrapped heading rotation
    const angleDiff = normalizeAngle(this.targetHeading - this.heading);
    this.heading = normalizeAngle(this.heading + angleDiff * Math.min(1.0, dt * 5.0));
    this.group.rotation.y = this.heading;

    // Position integration
    if (this.speed > 0) {
      const fwdX = Math.sin(this.heading) * this.speed * dt;
      const fwdZ = Math.cos(this.heading) * this.speed * dt;
      this.group.position.x += fwdX;
      this.group.position.z += fwdZ;
    }

    // Strict boundary enforcement: NEVER cross z > -3.2 toward counter!
    if (this.group.position.z > FIELD_BOUNDS.maxZ) {
      this.group.position.z = FIELD_BOUNDS.maxZ;
      this.targetHeading = Math.PI; // turn back toward deeper forest
    }

    // Clamped undulation height
    const groundY = getGroundHeight(this.group.position.x, this.group.position.z);
    this.group.position.y = groundY;

    // Anti-stuck watchdog
    const moved = Math.hypot(this.group.position.x - this.lastX, this.group.position.z - this.lastZ);
    if (this.speed > 0 && moved < 0.08 * (dt * 60)) {
      this.stuckTimer += dt;
      if (this.stuckTimer > 2.2) {
        // Force new exit vector behind tree curtain
        this.route.exit = {
          x: (this.group.position.x < 0 ? -1 : 1) * 9.0,
          z: Math.min(-3.6, this.group.position.z - 2.0),
        };
        this.heading = normalizeAngle(this.heading + Math.PI * 0.5);
        this.stuckTimer = 0;
      }
    } else {
      this.stuckTimer = 0;
    }
    this.lastX = this.group.position.x;
    this.lastZ = this.group.position.z;

    // --- Articulated GLB Animations ---
    if (this.state === 'BOUNDING') {
      this.gallopPhase += dt * (this.speed * 2.8);
      const leap = Math.sin(this.gallopPhase);

      // Spine pitch & tuck during leap
      if (this.torso) {
        this.torso.rotation.x = leap * 0.22;
        this.group.position.y = groundY + Math.max(0, leap) * 0.35;
      }

      // Tuck limbs on apex, extend on landing
      if (this.legLF) this.legLF.rotation.x = -0.35 + leap * 0.45;
      if (this.legRF) this.legRF.rotation.x = -0.35 + leap * 0.45;
      if (this.legLH) this.legLH.rotation.x = 0.35 - leap * 0.45;
      if (this.legRH) this.legRH.rotation.x = 0.35 - leap * 0.45;

      if (this.kneeLF) this.kneeLF.rotation.x = Math.max(0, leap) * 0.55;
      if (this.kneeRF) this.kneeRF.rotation.x = Math.max(0, leap) * 0.55;
      if (this.kneeLH) this.kneeLH.rotation.x = Math.max(0, -leap) * 0.55;
      if (this.kneeRH) this.kneeRH.rotation.x = Math.max(0, -leap) * 0.55;

      if (this.neckPivot) this.neckPivot.rotation.x = -0.25;
      if (this.headPivot) this.headPivot.rotation.x = -0.15;
    } else if (this.state === 'GRAZING') {
      // Calm grazing: dipping smoothly toward moss, ear flicks & subtle tail wag
      const t = this.stateTimer;
      if (this.neckPivot) {
        this.neckPivot.rotation.x = THREE.MathUtils.lerp(this.neckPivot.rotation.x, 0.48, 0.08);
      }
      if (this.headPivot) {
        this.headPivot.rotation.x = THREE.MathUtils.lerp(this.headPivot.rotation.x, 0.38, 0.08);
      }
      if (this.earL) this.earL.rotation.z = Math.sin(t * 3.5) * 0.18;
      if (this.earR) this.earR.rotation.z = Math.cos(t * 2.8) * 0.18;
      if (this.tailPivot) this.tailPivot.rotation.y = Math.sin(t * 5.0) * 0.28;

      if (this.legLF) this.legLF.rotation.x = 0;
      if (this.legRF) this.legRF.rotation.x = 0;
      if (this.legLH) this.legLH.rotation.x = 0;
      if (this.legRH) this.legRH.rotation.x = 0;
    } else {
      // Quadruped diagonal walk (LF+RH / RF+LH opposite leg swings + knee bend)
      this.walkPhase += dt * (this.speed * 3.8);
      const swing1 = Math.sin(this.walkPhase) * 0.42;
      const swing2 = Math.sin(this.walkPhase + Math.PI) * 0.42;

      if (this.legLF) this.legLF.rotation.x = swing1;
      if (this.legRH) this.legRH.rotation.x = swing1;
      if (this.legRF) this.legRF.rotation.x = swing2;
      if (this.legLH) this.legLH.rotation.x = swing2;

      if (this.kneeLF) this.kneeLF.rotation.x = Math.max(0, -swing1) * 0.55;
      if (this.kneeRH) this.kneeRH.rotation.x = Math.max(0, -swing1) * 0.55;
      if (this.kneeRF) this.kneeRF.rotation.x = Math.max(0, -swing2) * 0.55;
      if (this.kneeLH) this.kneeLH.rotation.x = Math.max(0, -swing2) * 0.55;

      if (this.neckPivot) {
        this.neckPivot.rotation.x = THREE.MathUtils.lerp(this.neckPivot.rotation.x, 0.05, 0.1);
      }
      if (this.headPivot) {
        this.headPivot.rotation.x = THREE.MathUtils.lerp(this.headPivot.rotation.x, 0.05, 0.1);
      }
      if (this.tailPivot) this.tailPivot.rotation.y = Math.sin(this.walkPhase) * 0.15;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * BalloonSquirrel: Scurrying bonus critter (+50 pts)
 */
export class BalloonSquirrel {
  constructor({ position = null, heading = 0, isBonus = true } = {}) {
    this.kind = 'squirrel';
    this.isBuck = false;
    this.isBonus = Boolean(isBonus);
    this.isAlive = true;
    this.escaped = false;

    this.speed = 3.5 + Math.random() * 0.7;
    this.baseHeading = heading;
    this.heading = heading;
    this.cycle = Math.random() * Math.PI * 2;
    this.swervePhase = Math.random() * Math.PI * 2;
    this.pauseCooldown = 1.4 + Math.random() * 1.8;
    this.pauseTimer = 0;

    const startPos =
      position ||
      new THREE.Vector3(
        Math.random() < 0.5 ? -7.8 : 7.8,
        0,
        -3.4 - Math.random() * 6.8
      );

    this.group = new THREE.Group();
    this.group.position.copy(startPos);
    this.group.position.y = getGroundHeight(startPos.x, startPos.z);
    this.group.rotation.y = this.heading;

    this.blobShadow = new THREE.Mesh(SHARED_CRITTER_SHADOW_GEOM, SHARED_CRITTER_SHADOW_MAT);
    this.blobShadow.position.set(0, 0.02, 0);
    this.group.add(this.blobShadow);

    this.hitboxes = [];
    this._buildModel();
  }

  _buildModel() {
    const cloned = cloneModel('squirrel');
    if (cloned) {
      cloned.scale.setScalar(1.22);
      this.model = cloned;
      this.group.add(cloned);
      this.body = cloned.getObjectByName('Body') || cloned;
      this.tailPivot = cloned.getObjectByName('TailPivot');
      this.headPivot = cloned.getObjectByName('HeadPivot');
      this.legLF = cloned.getObjectByName('LegLF');
      this.legRF = cloned.getObjectByName('LegRF');
      this.legLH = cloned.getObjectByName('LegLH');
      this.legRH = cloned.getObjectByName('LegRH');
    } else {
      const mat = new THREE.MeshPhongMaterial({ color: 0xba5a23, shininess: 105 });
      this.body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.28), mat);
      this.body.position.y = 0.22;
      this.group.add(this.body);
    }

    const hitMesh = new THREE.Mesh(SHARED_CRITTER_HIT_GEOM, SHARED_HITBOX_MAT);
    hitMesh.position.set(0, 0.28, 0);
    this.group.add(hitMesh);
    this.hitboxes.push({ mesh: hitMesh, radius: 0.32, part: 'body', animal: this });
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;
    const hitPos = this.group.position.clone();
    hitPos.y += 0.35;
    return {
      points: 50,
      bonusText: 'SQUIRREL POP! +50',
      position: hitPos,
      color: 0xf97316,
      isKilled: true,
      isFatal: true,
      isBonus: true,
      sound: 'balloon_pop',
      kind: 'squirrel',
    };
  }

  onShotFired() {}

  update(dt) {
    if (!this.isAlive) return;

    this.cycle += dt * (this.speed * 4.5);
    this.swervePhase += dt * 4.2;

    if (this.pauseTimer > 0) {
      this.pauseTimer -= dt;
      // Alert look-around pause
      if (this.headPivot) {
        this.headPivot.rotation.y = Math.sin(this.cycle * 2.5) * 0.45;
        this.headPivot.rotation.x = -0.18;
      }
      if (this.tailPivot) {
        this.tailPivot.rotation.x = 0.3 + Math.sin(this.cycle * 3.0) * 0.25;
      }
      return;
    }

    this.pauseCooldown -= dt;
    if (this.pauseCooldown <= 0 && Math.abs(this.group.position.x) < 3.6) {
      this.pauseTimer = 0.4;
      this.pauseCooldown = 2.0 + Math.random() * 1.5;
    }

    if (this.headPivot) {
      this.headPivot.rotation.y = 0;
      this.headPivot.rotation.x = 0;
    }

    // Zig-zag Z-swerve while scurrying across clearing
    const swerveZ = Math.sin(this.swervePhase) * 1.15;
    const vx = Math.sin(this.baseHeading) * this.speed;
    const vz = Math.cos(this.baseHeading) * this.speed + swerveZ;

    this.group.position.x += vx * dt;
    this.group.position.z += vz * dt;
    this.heading = Math.atan2(vx, vz);
    this.group.rotation.y = this.heading;

    // Strict boundary enforcement: NEVER cross counter at z > -2.8
    if (this.group.position.z > -2.8) this.group.position.z = -2.8;
    if (this.group.position.z < -11.2) this.group.position.z = -11.2;

    this.group.position.y = getGroundHeight(this.group.position.x, this.group.position.z);

    // Clean exit behind dense side trees & bushes
    if (Math.abs(this.group.position.x) > 8.2) {
      this.isAlive = false;
      this.escaped = true;
      return;
    }

    // Bushy tail waving + rapid leg scurry
    if (this.tailPivot) {
      this.tailPivot.rotation.x = 0.25 + Math.sin(this.cycle * 2.0) * 0.2;
    }
    const legSwing = Math.sin(this.cycle * 3.0) * 0.55;
    if (this.legLF) this.legLF.rotation.x = legSwing;
    if (this.legRH) this.legRH.rotation.x = legSwing;
    if (this.legRF) this.legRF.rotation.x = -legSwing;
    if (this.legLH) this.legLH.rotation.x = -legSwing;
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * BalloonRabbit: Hopping bonus critter (+50 pts)
 */
export class BalloonRabbit {
  constructor({ position = null, heading = 0, isBonus = true } = {}) {
    this.kind = 'rabbit';
    this.isBuck = false;
    this.isBonus = Boolean(isBonus);
    this.isAlive = true;
    this.escaped = false;

    this.speed = 3.2 + Math.random() * 0.55;
    this.baseHeading = heading;
    this.heading = heading;
    this.cycle = Math.random() * Math.PI * 2;
    this.weavePhase = Math.random() * Math.PI * 2;
    this.pauseCooldown = 1.6 + Math.random() * 2.0;
    this.pauseTimer = 0;

    const startPos =
      position ||
      new THREE.Vector3(
        Math.random() < 0.5 ? -7.8 : 7.8,
        0,
        -3.4 - Math.random() * 6.8
      );

    this.group = new THREE.Group();
    this.group.position.copy(startPos);
    this.group.position.y = getGroundHeight(startPos.x, startPos.z);
    this.group.rotation.y = this.heading;

    this.blobShadow = new THREE.Mesh(SHARED_CRITTER_SHADOW_GEOM, SHARED_CRITTER_SHADOW_MAT);
    this.blobShadow.position.set(0, 0.02, 0);
    this.group.add(this.blobShadow);

    this.hitboxes = [];
    this._buildModel();
  }

  _buildModel() {
    const cloned = cloneModel('rabbit');
    if (cloned) {
      cloned.scale.setScalar(1.22);
      this.model = cloned;
      this.group.add(cloned);
      this.body = cloned.getObjectByName('Body') || cloned;
      this.headPivot = cloned.getObjectByName('HeadPivot');
      this.earL = cloned.getObjectByName('EarL');
      this.earR = cloned.getObjectByName('EarR');
      this.legLF = cloned.getObjectByName('LegLF');
      this.legRF = cloned.getObjectByName('LegRF');
      this.legLH = cloned.getObjectByName('LegLH');
      this.legRH = cloned.getObjectByName('LegRH');
    } else {
      const mat = new THREE.MeshPhongMaterial({ color: 0xcccccc, shininess: 105 });
      this.body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.3), mat);
      this.body.position.y = 0.22;
      this.group.add(this.body);
    }

    const hitMesh = new THREE.Mesh(SHARED_CRITTER_HIT_GEOM, SHARED_HITBOX_MAT);
    hitMesh.position.set(0, 0.28, 0);
    this.group.add(hitMesh);
    this.hitboxes.push({ mesh: hitMesh, radius: 0.32, part: 'body', animal: this });
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;
    const hitPos = this.group.position.clone();
    hitPos.y += 0.35;
    return {
      points: 50,
      bonusText: 'RABBIT POP! +50',
      position: hitPos,
      color: 0x38bdf8,
      isKilled: true,
      isFatal: true,
      isBonus: true,
      sound: 'balloon_pop',
      kind: 'rabbit',
    };
  }

  onShotFired() {}

  update(dt) {
    if (!this.isAlive) return;

    this.cycle += dt * (this.speed * 3.8);
    this.weavePhase += dt * 2.5;

    if (this.pauseTimer > 0) {
      this.pauseTimer -= dt;
      // Alert ear-perk pause on ground
      const groundY = getGroundHeight(this.group.position.x, this.group.position.z);
      this.group.position.y = groundY;
      if (this.earL) this.earL.rotation.x = Math.sin(this.cycle * 3.0) * 0.28;
      if (this.earR) this.earR.rotation.x = -Math.sin(this.cycle * 3.0) * 0.28;
      return;
    }

    this.pauseCooldown -= dt;
    if (this.pauseCooldown <= 0 && Math.abs(this.group.position.x) < 3.6) {
      this.pauseTimer = 0.5;
      this.pauseCooldown = 2.2 + Math.random() * 1.6;
    }

    const weaveZ = Math.sin(this.weavePhase) * 0.75;
    const vx = Math.sin(this.baseHeading) * this.speed;
    const vz = Math.cos(this.baseHeading) * this.speed + weaveZ;

    this.group.position.x += vx * dt;
    this.group.position.z += vz * dt;
    this.heading = Math.atan2(vx, vz);
    this.group.rotation.y = this.heading;

    if (this.group.position.z > -2.8) this.group.position.z = -2.8;
    if (this.group.position.z < -11.2) this.group.position.z = -11.2;

    // Bouncy bounding hop arc
    const groundY = getGroundHeight(this.group.position.x, this.group.position.z);
    const hop = Math.abs(Math.sin(this.cycle)) * 0.24;
    this.group.position.y = groundY + hop;

    // Clean exit behind dense side trees & bushes
    if (Math.abs(this.group.position.x) > 8.2) {
      this.isAlive = false;
      this.escaped = true;
      return;
    }

    // Ear bobbing
    if (this.earL) this.earL.rotation.x = Math.sin(this.cycle * 2.0) * 0.2;
    if (this.earR) this.earR.rotation.x = Math.sin(this.cycle * 2.0 + 0.3) * 0.2;

    const legHop = Math.sin(this.cycle) * 0.4;
    if (this.legLF) this.legLF.rotation.x = -legHop;
    if (this.legRF) this.legRF.rotation.x = -legHop;
    if (this.legLH) this.legLH.rotation.x = legHop;
    if (this.legRH) this.legRH.rotation.x = legHop;
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

// Export alias for compatibility
export const BalloonHare = BalloonRabbit;
