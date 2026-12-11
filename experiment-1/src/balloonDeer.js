import * as THREE from 'three';
import { sound } from './audio.js';

// Playable gallery clearing bounds (strictly in front of back forest wall & behind counter)
export const FIELD_BOUNDS = {
  minX: -6.0,
  maxX: 6.0,
  minZ: -14.0,
  maxZ: -3.2,
};

// Subtle Whitetail Deer Woodland Latex Colors (VERY SIMILAR for both Bucks and Does!)
// Requires players to look closely for antlers!
const DEER_PALETTES = [
  0x7a5c42, // natural tawny brown
  0x86684c, // muted fawn
  0x6d5139, // earthy russet
  0x6e6254, // warm grey-brown
];

// Realistic muted bone/tan antlers (readable silhouette, not neon)
const ANTLER_COLOR = 0xb8a88c;

// Vibrant Party Balloon Colors for Bonus Round Small Animals (Rabbit, Dog, Duck)
const CRITTER_PALETTES = [
  0xf43f5e, // hot pink
  0x10b981, // emerald lime
  0x06b6d4, // bright cyan
  0xf59e0b, // amber gold
  0x8b5cf6, // electric purple
  0xf97316, // vibrant orange
  0xfacc15, // rubber duck yellow
];

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Procedural Glossy Balloon Animal Deer (Bucks & Does)
 * Built facing local +Z (world forward = (+sin(heading), 0, +cos(heading))).
 * Features exact vital hitboxes: 'head' (head/neck), 'heart' (chest/brisket), 'body' (torso/flanks/antlers).
 */
export class BalloonDeer {
  constructor({
    isBuck = true,
    position = new THREE.Vector3(),
    heading = 0,
    color = null,
    initialState = 'CAUTIOUS_WALK',
  } = {}) {
    this.isBuck = isBuck;
    this.kind = isBuck ? 'buck' : 'doe';
    this.isAlive = true;
    this.heading = heading;
    this.targetHeading = heading;
    this.hitsTaken = 0;

    // Both Bucks and Does draw from the exact same subtle natural palette
    if (!color) {
      this.color = DEER_PALETTES[Math.floor(Math.random() * DEER_PALETTES.length)];
    } else {
      this.color = color;
    }

    this.latexMaterial = new THREE.MeshPhysicalMaterial({
      color: this.color,
      roughness: 0.16,
      metalness: 0.0,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      reflectivity: 0.85,
    });

    this.accentMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x221c18,
      roughness: 0.22,
      clearcoat: 0.8,
    });

    this.antlerMaterial = new THREE.MeshPhysicalMaterial({
      color: ANTLER_COLOR,
      roughness: 0.2,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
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
    this.galleryLifetime = 16.0 + Math.random() * 8.0;

    // Spawn pop-in scale
    this.spawnScale = 0.15;
    this.group.scale.setScalar(this.spawnScale);

    // Locomotion & Gait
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
    // 1. Torso (barrel-shaped sausage balloon)
    const torsoGeom = new THREE.CapsuleGeometry(0.14, 0.44, 10, 14);
    torsoGeom.rotateX(Math.PI / 2);
    this.torsoMesh = new THREE.Mesh(torsoGeom, this.latexMaterial);
    this.torsoMesh.castShadow = true;
    this.torsoMesh.receiveShadow = true;
    this.torsoGroup.add(this.torsoMesh);

    // VITAL HITBOX: HEART (Front chest / shoulder / brisket zone behind front legs)
    // Generous enough to aim for cleanly in VR
    this._addHitbox(this.torsoGroup, 0.22, 'heart', new THREE.Vector3(0, -0.04, 0.14));

    // NON-VITAL HITBOXES: BODY (Mid-torso, flanks & rear)
    this._addHitbox(this.torsoGroup, 0.24, 'body', new THREE.Vector3(0, 0.0, -0.1));
    this._addHitbox(this.torsoGroup, 0.20, 'body', new THREE.Vector3(0, 0.0, -0.26));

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

    // Neck hitbox counts toward head vital zone
    this._addHitbox(this.neckSegment, 0.17, 'head', new THREE.Vector3(0, 0.14, 0.05));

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

    // VITAL HITBOX: HEAD
    this._addHitbox(this.headPivot, 0.22, 'head', new THREE.Vector3(0, 0.04, 0.12));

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

    // 4. Antlers (Bucks only - realistic muted bone/tan)
    if (this.isBuck) {
      this.antlerPivot = new THREE.Group();
      this.antlerPivot.position.set(0, 0.11, 0.02);
      this.headPivot.add(this.antlerPivot);

      this._buildAntlers(this.antlerPivot);
      // Antlers count as non-vital body hit
      this._addHitbox(this.antlerPivot, 0.26, 'body', new THREE.Vector3(0, 0.2, 0.05));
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
      part, // 'head' | 'heart' | 'body'
      animal: this,
      deer: this,
    });
  }

  _pickInteriorWaypoint(preferOppositeSide = false) {
    const p = this.group.position;
    let targetX;
    if (preferOppositeSide) {
      targetX = p.x >= 0 ? -(1.5 + Math.random() * 3.8) : 1.5 + Math.random() * 3.8;
    } else {
      targetX = (Math.random() - 0.5) * 9.5; // [-4.75, 4.75]
    }
    const targetZ = -4.0 - Math.random() * 8.0; // [-12.0, -4.0]
    this.waypoint.set(targetX, 0, targetZ);
  }

  _pickEdgeEscapeTree() {
    // Choose an escape direction toward the deep or side tree lines
    const p = this.group.position;
    const sideChoice = Math.random();
    if (sideChoice < 0.4) {
      // Escape through left forest flank
      this.waypoint.set(FIELD_BOUNDS.minX - 1.2, 0, THREE.MathUtils.clamp(p.z, -12.5, -4.5));
    } else if (sideChoice < 0.8) {
      // Escape through right forest flank
      this.waypoint.set(FIELD_BOUNDS.maxX + 1.2, 0, THREE.MathUtils.clamp(p.z, -12.5, -4.5));
    } else {
      // Escape deep into back trees
      this.waypoint.set(THREE.MathUtils.clamp(p.x, -5.0, 5.0), 0, FIELD_BOUNDS.minZ - 1.5);
    }
    this.targetHeading = Math.atan2(this.waypoint.x - p.x, this.waypoint.z - p.z);
  }

  onShotFired(shotOrigin, loudPop = false) {
    if (!this.isAlive || this.state === 'RETREATING') return;

    const dist = this.group.position.distanceTo(shotOrigin);
    if (dist < 6.5 || loudPop) {
      if (this.state !== 'BOUNDING') {
        this.state = 'BOUNDING';
        this.boundPhase = 0;
        this.stateTimer = 2.8 + Math.random() * 2.0;
        this._pickInteriorWaypoint(true);
        sound.playDeerSnort();
      }
    } else if (dist < 12.0) {
      if (this.state === 'GRAZING' || this.state === 'CAUTIOUS_WALK') {
        this.state = 'ALERT_FREEZE';
        this.stateTimer = 1.0 + Math.random() * 0.9;
      }
    }
  }

  _onWounded() {
    // 1. Play air hiss and squeak
    sound.playWoundHiss();
    sound.playDeerSnort();

    // 2. Slightly shrink and darken wounded balloon
    this.group.scale.multiplyScalar(0.93);
    this.latexMaterial.color.offsetHSL(0, 0, -0.06);

    // 3. Rubbery wobble shock
    this.antlerSpringVel.set((Math.random() - 0.5) * 28.0, (Math.random() - 0.5) * 28.0);
    this.earSpringVel.set((Math.random() - 0.5) * 28.0, (Math.random() - 0.5) * 28.0);

    // 4. BOLT rapidly toward a forest-edge escape tree!
    this.state = 'RETREATING';
    this.boundSpeed = 5.0; // High speed bolt
    this.boundPhase = 0;
    this.stateTimer = 5.5;
    this._pickEdgeEscapeTree();
  }

  /**
   * Hit resolution with vital-zone & wounding rules:
   * - Buck + 'head' / 'heart': INSTANT KILL (+150 pts, +50 bonus)
   * - Buck + 'body': Wounded (1/3, 2/3), dies on 3rd hit (+100 pts 'BUCK DOWN!')
   * - Doe + ANY PART: INSTANT POP (-150 pts penalty, sad deflate + fail buzzer)
   */
  pop(part = 'body') {
    if (!this.isAlive) return null;

    // DOE shot ANYWHERE: DIES INSTANTLY (-150 pts penalty)
    if (!this.isBuck) {
      this.isAlive = false;
      return {
        isKilled: true,
        isWounded: false,
        kind: 'doe',
        isBuck: false,
        points: -150,
        isBonus: false,
        bonusText: 'DOE! -150',
        position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight, 0)),
        color: this.color,
        sound: 'doe_fail',
      };
    }

    // BUCK
    const isVital = part === 'head' || part === 'heart';
    const isFar = this.group.position.z < -8.5;
    const isBounding = this.state === 'BOUNDING' || this.state === 'RETREATING';
    const isBonus = isFar || isBounding;

    if (isVital) {
      // INSTANT KILL!
      this.isAlive = false;
      const basePoints = 150;
      const points = basePoints + (isBonus ? 50 : 0);
      const vitalName = part === 'head' ? 'HEADSHOT' : 'HEART SHOT';
      let bonusText = `+${points} ${vitalName}!`;
      if (isFar && isBounding) bonusText = `+${points} RUNNING FAR ${vitalName}!`;
      else if (isBounding) bonusText = `+${points} RUNNING ${vitalName}!`;
      else if (isFar) bonusText = `+${points} LONG ${vitalName}!`;

      return {
        isKilled: true,
        isWounded: false,
        kind: 'buck',
        isBuck: true,
        points,
        isBonus,
        bonusText,
        position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight, 0)),
        color: this.color,
        sound: 'pop',
      };
    }

    // BUCK shot in non-vital area ('body', 'antler')
    this.hitsTaken += 1;

    if (this.hitsTaken >= 3) {
      // 3rd hit downs the wounded buck!
      this.isAlive = false;
      return {
        isKilled: true,
        isWounded: false,
        kind: 'buck',
        isBuck: true,
        points: 100,
        isBonus: false,
        bonusText: '+100 BUCK DOWN!',
        position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight, 0)),
        color: this.color,
        sound: 'pop',
      };
    }

    // Hits 1 or 2: Buck is wounded and bolts!
    this._onWounded();

    return {
      isKilled: false,
      isWounded: true,
      kind: 'buck',
      isBuck: true,
      hitsTaken: this.hitsTaken,
      points: 0,
      isBonus: false,
      bonusText: `WOUNDED! (${this.hitsTaken}/3)`,
      position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight, 0)),
      color: 0xffffff,
      sound: 'wound_hiss',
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

    // After crossing the clearing for a while, dash cleanly into nearest forest edge
    if (this.galleryLifetime <= 0 && this.state !== 'RETREATING') {
      this.state = 'RETREATING';
      this.stateTimer = 4.5;
      this._pickEdgeEscapeTree();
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
        // Escaped deep into tree cover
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

      // Obstacle avoidance (sturdy trees, rocks, logs)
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
    const turnRate = nearEdge ? 6.5 : 4.0;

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

    // Hard safety containment inside playable clearing (unless retreating into escape trees)
    if (this.state !== 'RETREATING') {
      this._enforceBoundaries();
    }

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
 */
export class BalloonRabbit {
  constructor({ position = new THREE.Vector3(), heading = 0, isBonus = false } = {}) {
    this.kind = 'rabbit';
    this.isBuck = false;
    this.isAlive = true;
    this.heading = heading;
    this.isBonusRound = isBonus;

    this.color = CRITTER_PALETTES[Math.floor(Math.random() * CRITTER_PALETTES.length)];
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
    this.timer = 0.28;
    this.peekDuration = this.isBonusRound ? 1.6 : 3.0 + Math.random() * 2.0;
    this.hopTime = Math.random() * 6.0;

    this.bodyGroup.position.y = -0.45;
    this.group.scale.setScalar(0.15);

    this._buildModel();
  }

  _buildModel() {
    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11, 0.14, 8, 12),
      this.latexMaterial
    );
    torso.position.set(0, 0.18, 0);
    torso.rotation.x = 0.25;
    this.bodyGroup.add(torso);

    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), this.latexMaterial);
    tail.position.set(0, 0.13, -0.14);
    this.bodyGroup.add(tail);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), this.latexMaterial);
    head.position.set(0, 0.34, 0.06);
    this.bodyGroup.add(head);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), this.noseMat);
    nose.position.set(0, 0.34, 0.155);
    this.bodyGroup.add(nose);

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

    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.position.set(0, 0.3, 0.04);
    this.bodyGroup.add(hitSphere);
    this.hitboxes.push({
      mesh: hitSphere,
      radius: 0.3,
      part: 'body',
      animal: this,
    });
  }

  onShotFired(shotOrigin) {
    if (!this.isAlive || this.phase === 'DUCK_DOWN') return;
    if (this.group.position.distanceTo(shotOrigin) < 7.0) {
      this.peekDuration = Math.min(this.peekDuration, 0.8);
    }
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;

    const points = this.isBonusRound ? 50 : 75;
    return {
      isKilled: true,
      kind: 'rabbit',
      isBuck: false,
      points,
      isBonus: false,
      bonusText: this.isBonusRound ? '+50 BUNNY POP!' : '+75 BUNNY POP!',
      position: this.group.position.clone().add(new THREE.Vector3(0, 0.35, 0)),
      color: this.color,
      sound: 'pop',
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.hopTime += dt;

    if (this.phase === 'POP_UP') {
      this.timer -= dt;
      const p = 1.0 - Math.max(0, this.timer / 0.28);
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
      this.bodyGroup.position.y = Math.abs(Math.sin(this.hopTime * 5.0)) * 0.18;
      this.earsPivot.rotation.x = Math.sin(this.hopTime * 10.0) * 0.2;
      this.group.position.x = THREE.MathUtils.clamp(
        this.group.position.x + Math.sin(this.heading) * 0.9 * dt,
        FIELD_BOUNDS.minX + 0.3,
        FIELD_BOUNDS.maxX - 0.3
      );

      if (this.peekDuration <= 0) {
        this.phase = 'DUCK_DOWN';
        this.timer = 0.25;
      }
    } else if (this.phase === 'DUCK_DOWN') {
      this.timer -= dt;
      const p = 1.0 - Math.max(0, this.timer / 0.25);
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

/**
 * Twisted Balloon Animal Dog (Party Balloon Classic)
 * Fast hopping and trotting across clearing during Bonus Round. Dies in 1 hit for +50 pts!
 */
export class BalloonDog {
  constructor({ position = new THREE.Vector3(), heading = 0 } = {}) {
    this.kind = 'dog';
    this.isBuck = false;
    this.isAlive = true;
    this.heading = heading;
    this.speed = 2.4 + Math.random() * 0.8;
    this.runTime = Math.random() * 5.0;
    this.lifetime = 6.5 + Math.random() * 3.0;

    this.color = CRITTER_PALETTES[Math.floor(Math.random() * CRITTER_PALETTES.length)];
    this.latexMaterial = new THREE.MeshPhysicalMaterial({
      color: this.color,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = heading;

    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);
    this.bodyGroup.position.y = 0.35;

    this.hitboxes = [];
    this._buildModel();
  }

  _buildModel() {
    // Torso balloon sausage
    const torsoGeom = new THREE.CapsuleGeometry(0.08, 0.28, 8, 10);
    torsoGeom.rotateX(Math.PI / 2);
    const torso = new THREE.Mesh(torsoGeom, this.latexMaterial);
    this.bodyGroup.add(torso);

    // Front & Hind Leg loops
    [-0.14, 0.14].forEach((zOff) => {
      [-0.07, 0.07].forEach((xOff) => {
        const legGeom = new THREE.CapsuleGeometry(0.032, 0.18, 6, 8);
        const leg = new THREE.Mesh(legGeom, this.latexMaterial);
        leg.position.set(xOff, -0.12, zOff);
        this.bodyGroup.add(leg);
      });
    });

    // Neck & Head (+Z)
    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.14, 6, 8), this.latexMaterial);
    neck.position.set(0, 0.12, 0.14);
    neck.rotation.x = 0.45;
    this.bodyGroup.add(neck);

    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.12, 6, 8), this.latexMaterial);
    head.position.set(0, 0.22, 0.22);
    head.rotation.x = Math.PI / 2;
    this.bodyGroup.add(head);

    // Cute balloon flop ears
    [-0.06, 0.06].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.12, 6, 8), this.latexMaterial);
      ear.position.set(side, 0.24, 0.18);
      ear.rotation.set(-0.3, 0, side * 0.4);
      this.bodyGroup.add(ear);
    });

    // Tail with pinch pompom (-Z)
    const tailStalk = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.12, 6, 8), this.latexMaterial);
    tailStalk.position.set(0, 0.1, -0.16);
    tailStalk.rotation.x = -0.6;
    this.bodyGroup.add(tailStalk);

    const tailPompom = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), this.latexMaterial);
    tailPompom.position.set(0, 0.18, -0.22);
    this.bodyGroup.add(tailPompom);

    // Generous hitbox for VR shooting
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.position.set(0, 0.1, 0.05);
    this.bodyGroup.add(hitSphere);

    this.hitboxes.push({
      mesh: hitSphere,
      radius: 0.32,
      part: 'body',
      animal: this,
    });
  }

  onShotFired() {}

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;

    return {
      isKilled: true,
      kind: 'critter',
      isBuck: false,
      points: 50,
      isBonus: false,
      bonusText: '+50 BALLOON DOG!',
      position: this.group.position.clone().add(new THREE.Vector3(0, 0.35, 0)),
      color: this.color,
      sound: 'pop',
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.runTime += dt;
    this.lifetime -= dt;

    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    // Gallop forward nose-first (+sin(heading), +cos(heading))
    this.group.position.x += Math.sin(this.heading) * this.speed * dt;
    this.group.position.z += Math.cos(this.heading) * this.speed * dt;

    // Bouncy trot bob
    this.bodyGroup.position.y = 0.35 + Math.abs(Math.sin(this.runTime * 8.0)) * 0.14;
    this.bodyGroup.rotation.z = Math.sin(this.runTime * 8.0) * 0.12;

    // Bounce off clearing walls
    if (
      this.group.position.x < FIELD_BOUNDS.minX ||
      this.group.position.x > FIELD_BOUNDS.maxX ||
      this.group.position.z < FIELD_BOUNDS.minZ ||
      this.group.position.z > FIELD_BOUNDS.maxZ
    ) {
      this.heading += Math.PI * 0.65 + (Math.random() - 0.5) * 0.5;
      this.group.rotation.y = this.heading;
      this.group.position.x = THREE.MathUtils.clamp(this.group.position.x, FIELD_BOUNDS.minX, FIELD_BOUNDS.maxX);
      this.group.position.z = THREE.MathUtils.clamp(this.group.position.z, FIELD_BOUNDS.minZ, FIELD_BOUNDS.maxZ);
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * Twisted Balloon Duck (Bright Party Critter)
 * Waddle-bounces across clearing during Bonus Round. Dies in 1 hit for +50 pts!
 */
export class BalloonDuck {
  constructor({ position = new THREE.Vector3(), heading = 0 } = {}) {
    this.kind = 'duck';
    this.isBuck = false;
    this.isAlive = true;
    this.heading = heading;
    this.speed = 2.1 + Math.random() * 0.6;
    this.waddleTime = Math.random() * 5.0;
    this.lifetime = 6.5 + Math.random() * 3.0;

    this.color = Math.random() < 0.6 ? 0xfacc15 : CRITTER_PALETTES[Math.floor(Math.random() * CRITTER_PALETTES.length)];
    this.latexMaterial = new THREE.MeshPhysicalMaterial({
      color: this.color,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    this.beakMat = new THREE.MeshPhysicalMaterial({
      color: 0xf97316,
      roughness: 0.15,
      clearcoat: 0.9,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = heading;

    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);
    this.bodyGroup.position.y = 0.32;

    this.hitboxes = [];
    this._buildModel();
  }

  _buildModel() {
    // Plump duck body balloon
    const bodyGeom = new THREE.SphereGeometry(0.14, 10, 10);
    bodyGeom.scale(1.0, 0.9, 1.3);
    const body = new THREE.Mesh(bodyGeom, this.latexMaterial);
    this.bodyGroup.add(body);

    // Upturned tail feather pinch (-Z)
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 8), this.latexMaterial);
    tail.position.set(0, 0.08, -0.16);
    tail.rotation.x = -Math.PI * 0.75;
    this.bodyGroup.add(tail);

    // Arched neck & round head (+Z)
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), this.latexMaterial);
    head.position.set(0, 0.18, 0.14);
    this.bodyGroup.add(head);

    // Orange bill
    const billGeom = new THREE.ConeGeometry(0.05, 0.12, 8);
    billGeom.scale(1.2, 0.45, 1.0);
    const bill = new THREE.Mesh(billGeom, this.beakMat);
    bill.position.set(0, 0.16, 0.26);
    bill.rotation.x = Math.PI / 2;
    this.bodyGroup.add(bill);

    // Side wings
    [-0.13, 0.13].forEach((side) => {
      const wingGeom = new THREE.SphereGeometry(0.07, 8, 8);
      wingGeom.scale(0.3, 0.8, 1.2);
      const wing = new THREE.Mesh(wingGeom, this.latexMaterial);
      wing.position.set(side, 0.02, 0);
      wing.rotation.z = side * 0.2;
      this.bodyGroup.add(wing);
    });

    // Generous hitbox
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.position.set(0, 0.1, 0.05);
    this.bodyGroup.add(hitSphere);

    this.hitboxes.push({
      mesh: hitSphere,
      radius: 0.3,
      part: 'body',
      animal: this,
    });
  }

  onShotFired() {}

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;

    return {
      isKilled: true,
      kind: 'critter',
      isBuck: false,
      points: 50,
      isBonus: false,
      bonusText: '+50 BALLOON DUCK!',
      position: this.group.position.clone().add(new THREE.Vector3(0, 0.35, 0)),
      color: this.color,
      sound: 'pop',
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.waddleTime += dt;
    this.lifetime -= dt;

    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    // Waddle forward nose-first
    this.group.position.x += Math.sin(this.heading) * this.speed * dt;
    this.group.position.z += Math.cos(this.heading) * this.speed * dt;

    // Waddling roll and hop
    this.bodyGroup.position.y = 0.32 + Math.abs(Math.sin(this.waddleTime * 7.0)) * 0.12;
    this.bodyGroup.rotation.z = Math.sin(this.waddleTime * 7.0) * 0.25;

    // Turn at boundaries
    if (
      this.group.position.x < FIELD_BOUNDS.minX ||
      this.group.position.x > FIELD_BOUNDS.maxX ||
      this.group.position.z < FIELD_BOUNDS.minZ ||
      this.group.position.z > FIELD_BOUNDS.maxZ
    ) {
      this.heading += Math.PI * 0.7 + (Math.random() - 0.5) * 0.4;
      this.group.rotation.y = this.heading;
      this.group.position.x = THREE.MathUtils.clamp(this.group.position.x, FIELD_BOUNDS.minX, FIELD_BOUNDS.maxX);
      this.group.position.z = THREE.MathUtils.clamp(this.group.position.z, FIELD_BOUNDS.minZ, FIELD_BOUNDS.maxZ);
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}
