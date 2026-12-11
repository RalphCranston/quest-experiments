import * as THREE from 'three';
import { sound } from './audio.js';

// Playable gallery clearing bounds (strictly in front of back forest wall & behind counter)
export const FIELD_BOUNDS = {
  minX: -5.2,
  maxX: 5.2,
  minZ: -11.2,
  maxZ: -3.4,
};

const BUCK_PALETTES = [
  0x8b3a1a, // deep chestnut
  0xd97706, // golden amber
  0x92400e, // rich caramel
  0xa8201a, // ruby bronze
  0xb45309, // burnt honey
];

const DOE_PALETTES = [
  0xe07a5f, // warm fawn peach
  0xf4a261, // soft honey apricot
  0xee9b00, // golden butterscotch
  0xd48c70, // rose fawn
  0xf2cc8f, // pastel cream tan
];

const RABBIT_PALETTES = [
  0xf8fafc, // marshmallow white
  0xf9a8d4, // cotton-candy pink
  0xa5b4fc, // periwinkle balloon
  0xfde047, // lemon drop
  0xfdba74, // peach puff
];

const ANTLER_COLOR = 0xfef08a; // glossy ivory/golden horn

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Procedural Glossy Balloon Animal Deer (Bucks & Does)
 * Built facing local +Z (world forward = (+sin(heading), 0, +cos(heading))).
 */
export class BalloonDeer {
  constructor({ isBuck = true, position = new THREE.Vector3(), heading = 0, color = null, initialState = 'CAUTIOUS_WALK' } = {}) {
    this.isBuck = isBuck;
    this.kind = isBuck ? 'buck' : 'doe';
    this.isAlive = true;
    this.heading = heading;
    this.targetHeading = heading;

    if (!color) {
      const palette = isBuck ? BUCK_PALETTES : DOE_PALETTES;
      this.color = palette[Math.floor(Math.random() * palette.length)];
    } else {
      this.color = color;
    }

    this.latexMaterial = new THREE.MeshPhysicalMaterial({
      color: this.color,
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.85,
    });

    this.accentMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x221c18,
      roughness: 0.2,
      clearcoat: 0.8,
    });

    this.antlerMaterial = new THREE.MeshPhysicalMaterial({
      color: ANTLER_COLOR,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = this.heading;

    this.torsoGroup = new THREE.Group();
    this.group.add(this.torsoGroup);

    this.standHeight = 0.58;
    this.torsoGroup.position.y = this.standHeight;

    this.hitboxes = [];

    // State Machine: 'GRAZING' | 'CAUTIOUS_WALK' | 'ALERT_FREEZE' | 'BOUNDING' | 'RETREATING'
    this.state = initialState;
    this.stateTimer = 2.5 + Math.random() * 2.5;
    this.galleryLifetime = 15.0 + Math.random() * 9.0; // ducks back into forest after crossing clearing

    // Spawn pop-in animation
    this.spawnScale = 0.15;
    this.group.scale.setScalar(this.spawnScale);

    // Locomotion & Gait parameters
    this.walkCycle = Math.random();
    this.walkSpeed = 1.15;
    this.boundPhase = 0;
    this.boundSpeed = 3.6;

    // Interior waypoint steering
    this.waypoint = new THREE.Vector3();
    this._pickInteriorWaypoint(true);

    // Rubbery Spring Wobble
    this.antlerSpringPos = new THREE.Vector2(0, 0);
    this.antlerSpringVel = new THREE.Vector2(0, 0);
    this.earSpringPos = new THREE.Vector2(0, 0);
    this.earSpringVel = new THREE.Vector2(0, 0);
    this.lastSqueakTime = 0;

    this._buildModel();
  }

  _buildModel() {
    // 1. Torso
    const torsoGeom = new THREE.CapsuleGeometry(0.14, 0.44, 10, 14);
    torsoGeom.rotateX(Math.PI / 2);
    this.torsoMesh = new THREE.Mesh(torsoGeom, this.latexMaterial);
    this.torsoMesh.castShadow = true;
    this.torsoMesh.receiveShadow = true;
    this.torsoGroup.add(this.torsoMesh);

    this._addHitbox(this.torsoGroup, 0.25, 'torso', new THREE.Vector3(0, 0, 0));

    // Tail (-Z)
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.08, -0.28);
    this.torsoGroup.add(tailPivot);
    this.tailPivot = tailPivot;

    const tailPinch = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), this.latexMaterial);
    tailPivot.add(tailPinch);

    const tailNub = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 10), this.latexMaterial);
    tailNub.rotation.x = -Math.PI * 0.75;
    tailNub.position.set(0, 0.06, -0.06);
    tailPivot.add(tailNub);

    // 2. Neck (+Z)
    this.neckPivot = new THREE.Group();
    this.neckPivot.position.set(0, 0.08, 0.22);
    this.torsoGroup.add(this.neckPivot);

    const neckPinch = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), this.latexMaterial);
    this.neckPivot.add(neckPinch);

    this.neckSegment = new THREE.Group();
    this.neckPivot.add(this.neckSegment);

    const neckMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.07, 0.22, 8, 10),
      this.latexMaterial
    );
    neckMesh.position.set(0, 0.14, 0.05);
    neckMesh.rotation.x = Math.PI * 0.12;
    this.neckSegment.add(neckMesh);

    this._addHitbox(this.neckSegment, 0.15, 'neck', new THREE.Vector3(0, 0.14, 0.05));

    // 3. Head (+Z)
    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.26, 0.1);
    this.neckSegment.add(this.headPivot);

    const headGeom = new THREE.SphereGeometry(0.09, 12, 12);
    headGeom.scale(1.0, 1.15, 1.35);
    const headMesh = new THREE.Mesh(headGeom, this.latexMaterial);
    headMesh.position.set(0, 0.02, 0.05);
    this.headPivot.add(headMesh);

    const snoutGeom = new THREE.CapsuleGeometry(0.055, 0.12, 8, 10);
    snoutGeom.rotateX(Math.PI / 2);
    const snoutMesh = new THREE.Mesh(snoutGeom, this.latexMaterial);
    snoutMesh.position.set(0, -0.01, 0.18);
    this.headPivot.add(snoutMesh);

    const noseMesh = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), this.accentMaterial);
    noseMesh.position.set(0, -0.01, 0.28);
    this.headPivot.add(noseMesh);

    this._addHitbox(this.headPivot, 0.19, 'head', new THREE.Vector3(0, 0.02, 0.12));

    // Ears
    this.earsPivot = new THREE.Group();
    this.earsPivot.position.set(0, 0.08, -0.02);
    this.headPivot.add(this.earsPivot);

    const earGeom = new THREE.CapsuleGeometry(0.032, 0.14, 8, 10);
    const leftEar = new THREE.Mesh(earGeom, this.latexMaterial);
    leftEar.position.set(-0.07, 0.06, -0.04);
    leftEar.rotation.set(0.3, -0.4, -0.6);
    this.earsPivot.add(leftEar);

    const rightEar = new THREE.Mesh(earGeom, this.latexMaterial);
    rightEar.position.set(0.07, 0.06, -0.04);
    rightEar.rotation.set(0.3, 0.4, 0.6);
    this.earsPivot.add(rightEar);

    // 4. Antlers (Bucks only)
    if (this.isBuck) {
      this.antlerPivot = new THREE.Group();
      this.antlerPivot.position.set(0, 0.11, 0.02);
      this.headPivot.add(this.antlerPivot);

      this._buildAntlers(this.antlerPivot);
      this._addHitbox(this.antlerPivot, 0.27, 'antler', new THREE.Vector3(0, 0.2, 0.05));
    }

    // 5. Legs
    this.legs = {
      LF: this._createLeg(-0.12, 0.16, true),
      RF: this._createLeg(0.12, 0.16, true),
      LH: this._createLeg(-0.12, -0.16, false),
      RH: this._createLeg(0.12, -0.16, false),
    };
  }

  _buildAntlers(parent) {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), this.antlerMaterial);
    parent.add(crown);

    [-1, 1].forEach((side) => {
      const beamGroup = new THREE.Group();
      parent.add(beamGroup);

      const lower = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.026, 0.2, 6, 8),
        this.antlerMaterial
      );
      lower.position.set(side * 0.08, 0.11, -0.02);
      lower.rotation.set(-0.2, side * 0.2, -side * 0.45);
      beamGroup.add(lower);

      const brow = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.02, 0.09, 6, 8),
        this.antlerMaterial
      );
      brow.position.set(side * 0.07, 0.14, 0.06);
      brow.rotation.set(0.7, side * 0.3, -side * 0.2);
      beamGroup.add(brow);

      const upper = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.024, 0.18, 6, 8),
        this.antlerMaterial
      );
      upper.position.set(side * 0.14, 0.24, -0.04);
      upper.rotation.set(-0.4, -side * 0.3, side * 0.25);
      beamGroup.add(upper);

      const fork = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.018, 0.08, 6, 8),
        this.antlerMaterial
      );
      fork.position.set(side * 0.18, 0.3, -0.08);
      fork.rotation.set(-0.8, side * 0.2, -side * 0.4);
      beamGroup.add(fork);
    });
  }

  _createLeg(xOffset, zOffset, isFront) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(xOffset, -0.02, zOffset);
    this.torsoGroup.add(hipPivot);

    hipPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), this.latexMaterial));

    const upperLength = isFront ? 0.22 : 0.24;
    const upperRadius = isFront ? 0.042 : 0.048;
    const upperMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(upperRadius, upperLength, 6, 8),
      this.latexMaterial
    );
    upperMesh.position.y = -upperLength * 0.5;
    hipPivot.add(upperMesh);

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -upperLength;
    hipPivot.add(kneePivot);

    kneePivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), this.latexMaterial));

    const lowerLength = 0.22;
    const lowerMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, lowerLength, 6, 8),
      this.latexMaterial
    );
    lowerMesh.position.y = -lowerLength * 0.5;
    kneePivot.add(lowerMesh);

    const footMesh = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), this.latexMaterial);
    footMesh.position.y = -lowerLength;
    kneePivot.add(footMesh);

    return { hipPivot, kneePivot, upperMesh, lowerMesh, footMesh, isFront };
  }

  _addHitbox(parentGroup, radius, part, localOffset) {
    const hitboxMesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitboxMesh.position.copy(localOffset);
    parentGroup.add(hitboxMesh);

    this.hitboxes.push({
      mesh: hitboxMesh,
      radius,
      part,
      animal: this,
      deer: this,
    });
  }

  // Pick a safe interior waypoint biased toward lateral clearing crossings
  _pickInteriorWaypoint(preferOppositeSide = false) {
    const p = this.group.position;
    let targetX;
    if (preferOppositeSide) {
      targetX = p.x >= 0 ? -(1.2 + Math.random() * 3.2) : 1.2 + Math.random() * 3.2;
    } else {
      targetX = (Math.random() - 0.5) * 8.6; // [-4.3, 4.3]
    }
    const targetZ = -3.9 - Math.random() * 6.5; // [-10.4, -3.9]
    this.waypoint.set(targetX, 0, targetZ);
  }

  _pickEdgeHideout() {
    const p = this.group.position;
    const choice = Math.random();
    if (choice < 0.42) {
      this.waypoint.set(FIELD_BOUNDS.minX + 0.15, 0, THREE.MathUtils.clamp(p.z, -10.5, -4.0));
    } else if (choice < 0.84) {
      this.waypoint.set(FIELD_BOUNDS.maxX - 0.15, 0, THREE.MathUtils.clamp(p.z, -10.5, -4.0));
    } else {
      this.waypoint.set(THREE.MathUtils.clamp(p.x, -4.2, 4.2), 0, FIELD_BOUNDS.minZ + 0.15);
    }
  }

  // Shot fired nearby: startle laterally across the clearing (never straight off-map)
  onShotFired(shotOrigin, loudPop = false) {
    if (!this.isAlive || this.state === 'RETREATING') return;

    const dist = this.group.position.distanceTo(shotOrigin);
    if (dist < 6.0 || loudPop) {
      if (this.state !== 'BOUNDING') {
        this.state = 'BOUNDING';
        this.boundPhase = 0;
        this.stateTimer = 2.6 + Math.random() * 1.8;
        this._pickInteriorWaypoint(true);
      }
    } else if (dist < 11.5) {
      if (this.state === 'GRAZING' || this.state === 'CAUTIOUS_WALK') {
        this.state = 'ALERT_FREEZE';
        this.stateTimer = 1.0 + Math.random() * 0.9;
      }
    }
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;

    const basePoints = this.isBuck ? 150 : 100;
    const isFar = this.group.position.z < -8.0;
    const isBounding = this.state === 'BOUNDING' || this.state === 'RETREATING';
    const isBonus = isFar || isBounding;
    const points = basePoints + (isBonus ? 50 : 0);

    const label = this.isBuck ? 'BUCK' : 'DOE';
    let bonusText = `+${points} ${label}!`;
    if (isFar && isBounding) bonusText = `+${points} FAR ${label}!`;
    else if (isBounding) bonusText = `+${points} RUNNING ${label}!`;
    else if (isFar) bonusText = `+${points} LONG SHOT!`;

    return {
      kind: this.kind,
      isBuck: this.isBuck,
      points,
      isBonus,
      bonusText,
      position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight, 0)),
      color: this.color,
    };
  }

  update(dt, allAnimals = [], obstacles = []) {
    if (!this.isAlive) return;

    // Pop-in scale animation on spawn
    if (this.state !== 'RETREATING' && this.spawnScale < 1.0) {
      this.spawnScale = Math.min(1.0, this.spawnScale + dt * 3.5);
      this.group.scale.setScalar(this.spawnScale);
    }

    this.stateTimer -= dt;
    this.galleryLifetime -= dt;

    // After crossing the clearing for a while, dash cleanly into the nearest forest edge
    if (this.galleryLifetime <= 0 && this.state !== 'RETREATING') {
      this.state = 'RETREATING';
      this.stateTimer = 4.5;
      this._pickEdgeHideout();
    }

    // State Transitions
    const distToWaypoint = Math.hypot(
      this.waypoint.x - this.group.position.x,
      this.waypoint.z - this.group.position.z
    );

    switch (this.state) {
      case 'GRAZING':
        if (this.stateTimer <= 0) {
          this.state = 'CAUTIOUS_WALK';
          this.stateTimer = 3.2 + Math.random() * 3.0;
          this._pickInteriorWaypoint(true);
        }
        break;

      case 'CAUTIOUS_WALK':
        if (distToWaypoint < 0.85 || this.stateTimer <= 0) {
          if (Math.random() < 0.45) {
            this.state = 'GRAZING';
            this.stateTimer = 1.6 + Math.random() * 1.8;
          } else {
            this.stateTimer = 3.2 + Math.random() * 2.5;
            this._pickInteriorWaypoint(true);
          }
        }
        break;

      case 'ALERT_FREEZE':
        if (this.stateTimer <= 0) {
          this.state = 'BOUNDING';
          this.boundPhase = 0;
          this.stateTimer = 2.6 + Math.random() * 2.0;
          this._pickInteriorWaypoint(true);
        }
        break;

      case 'BOUNDING':
        if (distToWaypoint < 0.9) {
          this._pickInteriorWaypoint(true);
        }
        if (this.stateTimer <= 0) {
          this.state = 'CAUTIOUS_WALK';
          this.stateTimer = 2.5 + Math.random() * 2.5;
        }
        break;

      case 'RETREATING':
        if (distToWaypoint < 0.7 || this.stateTimer <= 0) {
          this.spawnScale = Math.max(0.01, this.spawnScale - dt * 4.0);
          this.group.scale.setScalar(this.spawnScale);
          if (this.spawnScale <= 0.05) {
            this.isAlive = false;
            return;
          }
        }
        break;
    }

    // Steering toward waypoint + avoiding obstacles & other animals
    const isMoving =
      this.state === 'CAUTIOUS_WALK' ||
      this.state === 'BOUNDING' ||
      this.state === 'RETREATING';

    if (isMoving) {
      let steerX = this.waypoint.x - this.group.position.x;
      let steerZ = this.waypoint.z - this.group.position.z;
      const wLen = Math.hypot(steerX, steerZ) || 1;
      steerX /= wLen;
      steerZ /= wLen;

      // Obstacle avoidance
      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        const dx = this.group.position.x - obs.x;
        const dz = this.group.position.z - obs.z;
        const dist = Math.hypot(dx, dz);
        const avoidDist = obs.radius + 0.65;
        if (dist < avoidDist && dist > 0.001) {
          const push = ((avoidDist - dist) / avoidDist) * 1.8;
          steerX += (dx / dist) * push;
          steerZ += (dz / dist) * push;
        }
      }

      // Animal-to-animal separation
      for (let i = 0; i < allAnimals.length; i++) {
        const other = allAnimals[i];
        if (other === this || !other.isAlive) continue;
        const dx = this.group.position.x - other.group.position.x;
        const dz = this.group.position.z - other.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 1.1 && dist > 0.001) {
          const push = ((1.1 - dist) / 1.1) * 1.2;
          steerX += (dx / dist) * push;
          steerZ += (dz / dist) * push;
        }
      }

      this.targetHeading = Math.atan2(steerX, steerZ);
    }

    // Smooth turn toward targetHeading
    const nearEdge =
      Math.abs(this.group.position.x) > FIELD_BOUNDS.maxX - 0.5 ||
      this.group.position.z < FIELD_BOUNDS.minZ + 0.5 ||
      this.group.position.z > FIELD_BOUNDS.maxZ - 0.4;
    const turnRate = nearEdge ? 6.0 : 3.8;

    const diff = normalizeAngle(this.targetHeading - this.heading);
    this.heading += diff * Math.min(dt * turnRate, 1.0);
    this.group.rotation.y = this.heading;

    // Locomotion & Animation
    if (this.state === 'GRAZING') {
      this._animateGrazing(dt);
    } else if (this.state === 'CAUTIOUS_WALK') {
      this._animateWalk(dt);
    } else if (this.state === 'ALERT_FREEZE') {
      this._animateAlertFreeze(dt);
    } else if (this.state === 'BOUNDING' || this.state === 'RETREATING') {
      this._animateBounding(dt);
    }

    // Hard safety containment inside playable clearing
    this._enforceBoundaries();

    this._updateSpringPhysics(dt);
  }

  _enforceBoundaries() {
    const p = this.group.position;
    let clamped = false;

    if (p.x < FIELD_BOUNDS.minX) {
      p.x = FIELD_BOUNDS.minX;
      clamped = true;
    } else if (p.x > FIELD_BOUNDS.maxX) {
      p.x = FIELD_BOUNDS.maxX;
      clamped = true;
    }

    if (p.z < FIELD_BOUNDS.minZ) {
      p.z = FIELD_BOUNDS.minZ;
      clamped = true;
    } else if (p.z > FIELD_BOUNDS.maxZ) {
      p.z = FIELD_BOUNDS.maxZ;
      clamped = true;
    }

    if (clamped && this.state !== 'RETREATING') {
      this._pickInteriorWaypoint(true);
      this.targetHeading = Math.atan2(this.waypoint.x - p.x, this.waypoint.z - p.z);
    }
  }

  _animateGrazing(dt) {
    const time = Date.now() * 0.002;
    const breath = Math.sin(time * 2.0) * 0.015;
    this.torsoMesh.scale.set(1.0 + breath, 1.0 + breath, 1.0);
    this.torsoGroup.position.y = this.standHeight - 0.04;
    this.torsoGroup.rotation.x = THREE.MathUtils.lerp(this.torsoGroup.rotation.x, 0.06, dt * 4.0);

    this.neckPivot.rotation.x = THREE.MathUtils.lerp(
      this.neckPivot.rotation.x,
      0.72 + Math.sin(time * 1.5) * 0.06,
      dt * 3.5
    );
    this.headPivot.rotation.x = THREE.MathUtils.lerp(
      this.headPivot.rotation.x,
      0.35 + Math.sin(time * 4.0) * 0.08,
      dt * 4.0
    );
    this.tailPivot.rotation.z = Math.sin(time * 5.0) * 0.25;

    this.legs.LF.hipPivot.rotation.x = THREE.MathUtils.lerp(this.legs.LF.hipPivot.rotation.x, 0.05, dt * 3.0);
    this.legs.RF.hipPivot.rotation.x = THREE.MathUtils.lerp(this.legs.RF.hipPivot.rotation.x, -0.05, dt * 3.0);
    this.legs.LH.hipPivot.rotation.x = THREE.MathUtils.lerp(this.legs.LH.hipPivot.rotation.x, -0.04, dt * 3.0);
    this.legs.RH.hipPivot.rotation.x = THREE.MathUtils.lerp(this.legs.RH.hipPivot.rotation.x, 0.04, dt * 3.0);

    this.legs.LF.kneePivot.rotation.x = 0;
    this.legs.RF.kneePivot.rotation.x = 0;
    this.legs.LH.kneePivot.rotation.x = 0;
    this.legs.RH.kneePivot.rotation.x = 0;
  }

  _animateWalk(dt) {
    const cycleSpeed = 1.5;
    this.walkCycle = (this.walkCycle + dt * cycleSpeed) % 1.0;

    // Move nose-first along +Z local axis -> (+sin(heading), +cos(heading))
    this.group.position.x += Math.sin(this.heading) * this.walkSpeed * dt;
    this.group.position.z += Math.cos(this.heading) * this.walkSpeed * dt;

    const phases = {
      LF: this.walkCycle,
      RH: (this.walkCycle + 0.25) % 1.0,
      RF: (this.walkCycle + 0.5) % 1.0,
      LH: (this.walkCycle + 0.75) % 1.0,
    };

    for (const [legKey, phase] of Object.entries(phases)) {
      const leg = this.legs[legKey];
      if (phase < 0.5) {
        const p = phase / 0.5;
        const swingAngle = Math.sin(p * Math.PI) * 0.42;
        leg.hipPivot.rotation.x = 0.28 - swingAngle * 1.2;
        leg.kneePivot.rotation.x = Math.sin(p * Math.PI) * (leg.isFront ? 0.45 : -0.45);
      } else {
        const p = (phase - 0.5) / 0.5;
        leg.hipPivot.rotation.x = -0.28 + p * 0.56;
        leg.kneePivot.rotation.x = 0.05;
      }
    }

    const bob = Math.sin(this.walkCycle * Math.PI * 4.0) * 0.022;
    this.torsoGroup.position.y = this.standHeight + bob;
    this.torsoGroup.rotation.x = Math.sin(this.walkCycle * Math.PI * 2.0) * 0.04;
    this.torsoGroup.rotation.z = Math.sin(this.walkCycle * Math.PI * 2.0) * 0.03;

    const neckBob = -0.05 + Math.sin(this.walkCycle * Math.PI * 2.0 + 1.0) * 0.06;
    this.neckPivot.rotation.x = THREE.MathUtils.lerp(this.neckPivot.rotation.x, neckBob, dt * 5.0);
    this.headPivot.rotation.x = THREE.MathUtils.lerp(this.headPivot.rotation.x, -0.12, dt * 5.0);
    this.tailPivot.rotation.x = 0.2 + Math.sin(this.walkCycle * Math.PI * 4.0) * 0.15;
  }

  _animateAlertFreeze(dt) {
    const time = Date.now() * 0.01;
    this.neckPivot.rotation.x = THREE.MathUtils.lerp(this.neckPivot.rotation.x, -0.42, dt * 8.0);
    this.headPivot.rotation.x = THREE.MathUtils.lerp(this.headPivot.rotation.x, 0.12, dt * 8.0);
    this.headPivot.rotation.y = Math.sin(time) * 0.012;
    this.torsoGroup.rotation.x = THREE.MathUtils.lerp(this.torsoGroup.rotation.x, 0.08, dt * 6.0);
    this.earsPivot.rotation.x = THREE.MathUtils.lerp(this.earsPivot.rotation.x, -0.3, dt * 8.0);

    Object.values(this.legs).forEach((leg) => {
      leg.hipPivot.rotation.x = THREE.MathUtils.lerp(leg.hipPivot.rotation.x, 0.0, dt * 6.0);
      leg.kneePivot.rotation.x = THREE.MathUtils.lerp(leg.kneePivot.rotation.x, 0.0, dt * 6.0);
    });
    this.torsoGroup.position.y = THREE.MathUtils.lerp(
      this.torsoGroup.position.y,
      this.standHeight + 0.04,
      dt * 6.0
    );
  }

  _animateBounding(dt) {
    const boundFreq = 1.45;
    this.boundPhase = (this.boundPhase + dt * boundFreq) % 1.0;

    const leapHeight = 0.52;
    this.torsoGroup.position.y = this.standHeight + Math.sin(this.boundPhase * Math.PI) * leapHeight;

    // Move nose-first along +Z local axis -> (+sin(heading), +cos(heading))
    this.group.position.x += Math.sin(this.heading) * this.boundSpeed * dt;
    this.group.position.z += Math.cos(this.heading) * this.boundSpeed * dt;

    if (this.boundPhase < 0.75) {
      const tuck = Math.sin((this.boundPhase / 0.75) * Math.PI);
      this.legs.LF.hipPivot.rotation.x = -0.55 * tuck;
      this.legs.RF.hipPivot.rotation.x = -0.55 * tuck;
      this.legs.LH.hipPivot.rotation.x = 0.65 * tuck;
      this.legs.RH.hipPivot.rotation.x = 0.65 * tuck;

      this.legs.LF.kneePivot.rotation.x = 0.7 * tuck;
      this.legs.RF.kneePivot.rotation.x = 0.7 * tuck;
      this.legs.LH.kneePivot.rotation.x = -0.8 * tuck;
      this.legs.RH.kneePivot.rotation.x = -0.8 * tuck;

      this.torsoGroup.rotation.x = (0.5 - this.boundPhase / 0.75) * 0.4;
    } else {
      const landP = (this.boundPhase - 0.75) / 0.25;
      this.legs.LF.hipPivot.rotation.x = THREE.MathUtils.lerp(-0.2, 0.2, landP);
      this.legs.RF.hipPivot.rotation.x = THREE.MathUtils.lerp(-0.2, 0.2, landP);
      this.legs.LH.hipPivot.rotation.x = THREE.MathUtils.lerp(0.3, -0.1, landP);
      this.legs.RH.hipPivot.rotation.x = THREE.MathUtils.lerp(0.3, -0.1, landP);

      this.legs.LF.kneePivot.rotation.x = 0.15;
      this.legs.RF.kneePivot.rotation.x = 0.15;
      this.legs.LH.kneePivot.rotation.x = -0.15;
      this.legs.RH.kneePivot.rotation.x = -0.15;

      this.torsoGroup.rotation.x = -0.22 * (1.0 - landP);
    }

    this.neckPivot.rotation.x = Math.sin(this.boundPhase * Math.PI * 2.0) * 0.25 - 0.15;
    this.headPivot.rotation.x = -Math.sin(this.boundPhase * Math.PI * 2.0) * 0.22;
    this.tailPivot.rotation.x = 0.6;
  }

  _updateSpringPhysics(dt) {
    const k = 48.0;
    const d = 5.5;
    const targetPitch = -this.headPivot.rotation.x * 0.35;
    const targetRoll = this.torsoGroup.rotation.z * 0.4;

    if (this.isBuck && this.antlerPivot) {
      const accX = -k * (this.antlerSpringPos.x - targetPitch) - d * this.antlerSpringVel.x;
      const accY = -k * (this.antlerSpringPos.y - targetRoll) - d * this.antlerSpringVel.y;

      this.antlerSpringVel.x += accX * dt;
      this.antlerSpringVel.y += accY * dt;
      this.antlerSpringPos.x += this.antlerSpringVel.x * dt;
      this.antlerSpringPos.y += this.antlerSpringVel.y * dt;

      this.antlerPivot.rotation.x = this.antlerSpringPos.x;
      this.antlerPivot.rotation.z = this.antlerSpringPos.y;

      const flexMag = Math.abs(this.antlerSpringVel.x) + Math.abs(this.antlerSpringVel.y);
      if (flexMag > 8.5 && Date.now() - this.lastSqueakTime > 1800) {
        sound.playRubberSqueak();
        this.lastSqueakTime = Date.now();
      }
    }

    const earAccX = -k * 1.2 * (this.earSpringPos.x - targetPitch * 0.8) - d * this.earSpringVel.x;
    this.earSpringVel.x += earAccX * dt;
    this.earSpringPos.x += this.earSpringVel.x * dt;
    this.earsPivot.rotation.x = this.earSpringPos.x;
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * Pop-Up Glossy Balloon Rabbit
 * Pops up from behind cover islands/logs/bushes, twitches its ears, hops briefly,
 * and ducks back down if not shot in time!
 */
export class BalloonRabbit {
  constructor({ position = new THREE.Vector3(), heading = 0 } = {}) {
    this.kind = 'rabbit';
    this.isBuck = false;
    this.isAlive = true;
    this.heading = heading;

    this.color = RABBIT_PALETTES[Math.floor(Math.random() * RABBIT_PALETTES.length)];
    this.latexMaterial = new THREE.MeshPhysicalMaterial({
      color: this.color,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    this.noseMat = new THREE.MeshPhysicalMaterial({
      color: 0xf43f5e,
      roughness: 0.2,
      clearcoat: 0.9,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = heading;

    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);

    this.hitboxes = [];
    this.phase = 'POP_UP'; // 'POP_UP' | 'PEEK_HOP' | 'DUCK_DOWN'
    this.timer = 0.35;
    this.peekDuration = 3.2 + Math.random() * 2.2;
    this.hopTime = Math.random() * 6.0;
    this.wasHopping = false;

    this.bodyGroup.position.y = -0.45;
    this.group.scale.setScalar(0.15);

    this._buildModel();
  }

  _buildModel() {
    // Plump oval balloon torso
    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11, 0.14, 8, 12),
      this.latexMaterial
    );
    torso.position.set(0, 0.18, 0);
    torso.rotation.x = 0.25;
    this.bodyGroup.add(torso);

    // Cotton puff tail
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), this.latexMaterial);
    tail.position.set(0, 0.13, -0.14);
    this.bodyGroup.add(tail);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), this.latexMaterial);
    head.position.set(0, 0.34, 0.06);
    this.bodyGroup.add(head);

    // Pink pinch nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), this.noseMat);
    nose.position.set(0, 0.34, 0.155);
    this.bodyGroup.add(nose);

    // Tall glossy balloon ears
    this.earsPivot = new THREE.Group();
    this.earsPivot.position.set(0, 0.42, 0.04);
    this.bodyGroup.add(this.earsPivot);

    const earGeom = new THREE.CapsuleGeometry(0.028, 0.17, 6, 8);
    const lEar = new THREE.Mesh(earGeom, this.latexMaterial);
    lEar.position.set(-0.045, 0.11, 0);
    lEar.rotation.z = 0.16;
    this.earsPivot.add(lEar);

    const rEar = new THREE.Mesh(earGeom, this.latexMaterial);
    rEar.position.set(0.045, 0.11, 0);
    rEar.rotation.z = -0.16;
    this.earsPivot.add(rEar);

    // Generous hitbox for fast Quest pistol hits
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.position.set(0, 0.3, 0.04);
    this.bodyGroup.add(hitSphere);
    this.hitboxes.push({
      mesh: hitSphere,
      radius: 0.28,
      part: 'rabbit',
      animal: this,
    });
  }

  onShotFired(shotOrigin) {
    if (!this.isAlive || this.phase === 'DUCK_DOWN') return;
    if (this.group.position.distanceTo(shotOrigin) < 7.0) {
      // Gets startled into hopping faster before ducking!
      this.peekDuration = Math.min(this.peekDuration, 0.9);
    }
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;

    const isFar = this.group.position.z < -8.0;
    const points = 75 + (isFar ? 50 : 0);
    return {
      kind: 'rabbit',
      isBuck: false,
      points,
      isBonus: isFar,
      bonusText: isFar ? `+${points} LONG BUNNY!` : '+75 BUNNY POP!',
      position: this.group.position.clone().add(new THREE.Vector3(0, 0.35, 0)),
      color: this.color,
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.hopTime += dt;

    if (this.phase === 'POP_UP') {
      this.timer -= dt;
      const p = 1.0 - Math.max(0, this.timer / 0.35);
      // Slight overshoot bounce
      const ease = Math.sin(p * Math.PI * 0.72) / Math.sin(Math.PI * 0.72);
      this.bodyGroup.position.y = THREE.MathUtils.lerp(-0.45, 0.0, ease);
      this.group.scale.setScalar(THREE.MathUtils.lerp(0.15, 1.0, Math.min(1, p * 1.2)));
      if (this.timer <= 0) {
        this.phase = 'PEEK_HOP';
        this.bodyGroup.position.y = 0;
        this.group.scale.setScalar(1.0);
      }
    } else if (this.phase === 'PEEK_HOP') {
      this.peekDuration -= dt;
      // Cute side-to-side hop & ear wiggle
      this.bodyGroup.position.y = Math.abs(Math.sin(this.hopTime * 4.5)) * 0.16;
      this.earsPivot.rotation.x = Math.sin(this.hopTime * 9.0) * 0.18;
      this.group.position.x = THREE.MathUtils.clamp(
        this.group.position.x + Math.sin(this.heading) * 0.7 * dt,
        FIELD_BOUNDS.minX + 0.3,
        FIELD_BOUNDS.maxX - 0.3
      );

      if (this.peekDuration <= 0) {
        this.phase = 'DUCK_DOWN';
        this.timer = 0.28;
      }
    } else if (this.phase === 'DUCK_DOWN') {
      this.timer -= dt;
      const p = 1.0 - Math.max(0, this.timer / 0.28);
      this.bodyGroup.position.y = THREE.MathUtils.lerp(0.0, -0.48, p);
      this.group.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.1, p));
      if (this.timer <= 0) {
        this.isAlive = false;
      }
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}
