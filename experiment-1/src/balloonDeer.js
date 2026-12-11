import * as THREE from 'three';
import { sound } from './audio.js';

// Realistic procedural balloon animal deer (Bucks & Does)
// Articulated segments: torso, neck, head, snout, ears, tail, 4 two-segment legs with pinch twists.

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

const ANTLER_COLOR = 0xfef08a; // glossy ivory/golden horn

export class BalloonDeer {
  constructor({ isBuck = true, position = new THREE.Vector3(), heading = 0, color = null } = {}) {
    this.isBuck = isBuck;
    this.isAlive = true;
    this.heading = heading; // Yaw in radians (0 = facing -Z)

    // Palette selection
    if (!color) {
      const palette = isBuck ? BUCK_PALETTES : DOE_PALETTES;
      this.color = palette[Math.floor(Math.random() * palette.length)];
    } else {
      this.color = color;
    }

    // Material: Glossy latex with clearcoat sheen
    this.latexMaterial = new THREE.MeshPhysicalMaterial({
      color: this.color,
      roughness: 0.12,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.85,
    });

    this.accentMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x221c18, // nose charcoal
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

    // Root groups
    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = this.heading;

    this.torsoGroup = new THREE.Group();
    this.group.add(this.torsoGroup);

    // Ground clearance (legs standing height)
    this.standHeight = 0.58;
    this.torsoGroup.position.y = this.standHeight;

    // Hitboxes collection for raycasting
    this.hitboxes = [];

    // State Machine
    // 'GRAZING' | 'CAUTIOUS_WALK' | 'ALERT_FREEZE' | 'BOUNDING' | 'FLEEING'
    this.state = 'GRAZING';
    this.stateTimer = 2.0 + Math.random() * 3.0;

    // Locomotion & Gait parameters
    this.walkCycle = Math.random(); // 0 to 1
    this.walkSpeed = 0.85;
    this.boundPhase = 0; // 0 to 1 during bounding leap
    this.boundSpeed = 4.2;
    this.groundY = position.y;

    // Rubbery Spring Wobble for Antlers & Ears
    this.antlerSpringPos = new THREE.Vector2(0, 0); // pitch, roll
    this.antlerSpringVel = new THREE.Vector2(0, 0);
    this.earSpringPos = new THREE.Vector2(0, 0);
    this.earSpringVel = new THREE.Vector2(0, 0);

    // Build the balloon animal model
    this._buildModel();

    // Squeak throttle
    this.lastSqueakTime = 0;
  }

  _buildModel() {
    // 1. Torso: main sausage balloon
    const torsoGeom = new THREE.CapsuleGeometry(0.14, 0.44, 12, 16);
    torsoGeom.rotateX(Math.PI / 2); // align along Z axis
    this.torsoMesh = new THREE.Mesh(torsoGeom, this.latexMaterial);
    this.torsoMesh.castShadow = true;
    this.torsoMesh.receiveShadow = true;
    this.torsoGroup.add(this.torsoMesh);

    // Torso Hitbox
    this._addHitbox(this.torsoGroup, 0.24, 'torso', new THREE.Vector3(0, 0, 0));

    // Tail: pinch twist sphere + cute jaunty balloon nub
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.08, -0.28);
    this.torsoGroup.add(tailPivot);
    this.tailPivot = tailPivot;

    const tailPinch = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), this.latexMaterial);
    tailPivot.add(tailPinch);

    const tailNub = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 12), this.latexMaterial);
    tailNub.rotation.x = -Math.PI * 0.75;
    tailNub.position.set(0, 0.06, -0.06);
    tailPivot.add(tailNub);

    // 2. Neck Pivot (at front chest)
    this.neckPivot = new THREE.Group();
    this.neckPivot.position.set(0, 0.08, 0.22);
    this.torsoGroup.add(this.neckPivot);

    // Neck pinch twist joint
    const neckPinch = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), this.latexMaterial);
    this.neckPivot.add(neckPinch);

    // Neck segment: angled cylinder/capsule extending forward/up
    this.neckSegment = new THREE.Group();
    this.neckPivot.add(this.neckSegment);

    const neckGeom = new THREE.CapsuleGeometry(0.07, 0.22, 10, 12);
    const neckMesh = new THREE.Mesh(neckGeom, this.latexMaterial);
    neckMesh.position.set(0, 0.14, 0.05);
    neckMesh.rotation.x = Math.PI * 0.12;
    this.neckSegment.add(neckMesh);

    this._addHitbox(this.neckSegment, 0.14, 'neck', new THREE.Vector3(0, 0.14, 0.05));

    // 3. Head Pivot (at top of neck)
    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.26, 0.1);
    this.neckSegment.add(this.headPivot);

    // Head base balloon
    const headGeom = new THREE.SphereGeometry(0.09, 14, 14);
    headGeom.scale(1.0, 1.15, 1.35);
    const headMesh = new THREE.Mesh(headGeom, this.latexMaterial);
    headMesh.position.set(0, 0.02, 0.05);
    this.headPivot.add(headMesh);

    // Snout: tapered sausage bubble
    const snoutGeom = new THREE.CapsuleGeometry(0.055, 0.12, 10, 12);
    snoutGeom.rotateX(Math.PI / 2);
    const snoutMesh = new THREE.Mesh(snoutGeom, this.latexMaterial);
    snoutMesh.position.set(0, -0.01, 0.18);
    this.headPivot.add(snoutMesh);

    // Nose: small pinch sphere button
    const noseMesh = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), this.accentMaterial);
    noseMesh.position.set(0, -0.01, 0.28);
    this.headPivot.add(noseMesh);

    this._addHitbox(this.headPivot, 0.18, 'head', new THREE.Vector3(0, 0.02, 0.12));

    // Ears: two glossy loop-twisted balloon ears
    this.earsPivot = new THREE.Group();
    this.earsPivot.position.set(0, 0.08, -0.02);
    this.headPivot.add(this.earsPivot);

    const earGeom = new THREE.CapsuleGeometry(0.032, 0.14, 8, 10);

    // Left Ear
    const leftEar = new THREE.Mesh(earGeom, this.latexMaterial);
    leftEar.position.set(-0.07, 0.06, -0.04);
    leftEar.rotation.set(0.3, -0.4, -0.6);
    this.earsPivot.add(leftEar);

    // Right Ear
    const rightEar = new THREE.Mesh(earGeom, this.latexMaterial);
    rightEar.position.set(0.07, 0.06, -0.04);
    rightEar.rotation.set(0.3, 0.4, 0.6);
    this.earsPivot.add(rightEar);

    // 4. Antlers (BUCKS ONLY): distinctly readable twisted balloon antlers
    if (this.isBuck) {
      this.antlerPivot = new THREE.Group();
      this.antlerPivot.position.set(0, 0.11, 0.02);
      this.headPivot.add(this.antlerPivot);

      this._buildAntlers(this.antlerPivot);
      this._addHitbox(this.antlerPivot, 0.26, 'antler', new THREE.Vector3(0, 0.2, 0.05));
    }

    // 5. Four 2-segment legs with pinched twist-joint spheres
    this.legs = {
      LF: this._createLeg(-0.12, 0.16, true), // Left Front
      RF: this._createLeg(0.12, 0.16, true),  // Right Front
      LH: this._createLeg(-0.12, -0.16, false), // Left Hind
      RH: this._createLeg(0.12, -0.16, false),  // Right Hind
    };
  }

  _buildAntlers(parent) {
    // Antler crown base twist
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), this.antlerMaterial);
    parent.add(crown);

    // Left and Right main antler beams (twisted curved tubes)
    [-1, 1].forEach((side) => {
      const beamGroup = new THREE.Group();
      parent.add(beamGroup);

      // Main beam lower segment (arching up & outward)
      const lowerGeom = new THREE.CapsuleGeometry(0.026, 0.2, 8, 10);
      const lower = new THREE.Mesh(lowerGeom, this.antlerMaterial);
      lower.position.set(side * 0.08, 0.11, -0.02);
      lower.rotation.set(-0.2, side * 0.2, -side * 0.45);
      beamGroup.add(lower);

      // Brow tine (short forward-pointing point)
      const browGeom = new THREE.CapsuleGeometry(0.02, 0.09, 8, 8);
      const brow = new THREE.Mesh(browGeom, this.antlerMaterial);
      brow.position.set(side * 0.07, 0.14, 0.06);
      brow.rotation.set(0.7, side * 0.3, -side * 0.2);
      beamGroup.add(brow);

      // Upper beam (curving back inward & up)
      const upperGeom = new THREE.CapsuleGeometry(0.024, 0.18, 8, 10);
      const upper = new THREE.Mesh(upperGeom, this.antlerMaterial);
      upper.position.set(side * 0.14, 0.24, -0.04);
      upper.rotation.set(-0.4, -side * 0.3, side * 0.25);
      beamGroup.add(upper);

      // Rear top fork tine
      const forkGeom = new THREE.CapsuleGeometry(0.018, 0.08, 8, 8);
      const fork = new THREE.Mesh(forkGeom, this.antlerMaterial);
      fork.position.set(side * 0.18, 0.3, -0.08);
      fork.rotation.set(-0.8, side * 0.2, -side * 0.4);
      beamGroup.add(fork);
    });
  }

  _createLeg(xOffset, zOffset, isFront) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(xOffset, -0.02, zOffset);
    this.torsoGroup.add(hipPivot);

    // Shoulder/Hip pinch sphere
    const hipPinch = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), this.latexMaterial);
    hipPivot.add(hipPinch);

    // Upper Leg segment
    const upperLength = isFront ? 0.22 : 0.24;
    const upperRadius = isFront ? 0.042 : 0.048;
    const upperGeom = new THREE.CapsuleGeometry(upperRadius, upperLength, 8, 10);
    const upperMesh = new THREE.Mesh(upperGeom, this.latexMaterial);
    upperMesh.position.y = -upperLength * 0.5;
    hipPivot.add(upperMesh);

    // Knee/Hock Joint Pivot
    const kneePivot = new THREE.Group();
    kneePivot.position.y = -upperLength;
    hipPivot.add(kneePivot);

    // Knee pinch twist sphere
    const kneePinch = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), this.latexMaterial);
    kneePivot.add(kneePinch);

    // Lower Leg segment
    const lowerLength = 0.22;
    const lowerGeom = new THREE.CapsuleGeometry(0.036, lowerLength, 8, 10);
    const lowerMesh = new THREE.Mesh(lowerGeom, this.latexMaterial);
    lowerMesh.position.y = -lowerLength * 0.5;
    kneePivot.add(lowerMesh);

    // Foot/Hoof pinch bubble
    const footMesh = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), this.latexMaterial);
    footMesh.position.y = -lowerLength;
    kneePivot.add(footMesh);

    return {
      hipPivot,
      kneePivot,
      upperMesh,
      lowerMesh,
      footMesh,
      isFront,
      baseX: xOffset,
      baseZ: zOffset,
    };
  }

  _addHitbox(parentGroup, radius, part, localOffset) {
    // An invisible bounding sphere used for fast, accurate raycast intersection
    const sphereGeom = new THREE.SphereGeometry(radius, 8, 8);
    const sphereMat = new THREE.MeshBasicMaterial({ visible: false, wireframe: true });
    const hitboxMesh = new THREE.Mesh(sphereGeom, sphereMat);
    hitboxMesh.position.copy(localOffset);
    parentGroup.add(hitboxMesh);

    this.hitboxes.push({
      mesh: hitboxMesh,
      radius,
      part,
      deer: this,
    });
  }

  // --- External Event: Shot fired near deer ---
  onShotFired(shotOrigin, loudPop = false) {
    if (!this.isAlive) return;

    const dist = this.group.position.distanceTo(shotOrigin);

    // Close shots startle immediately into bounding gallop
    if (dist < 4.5 || loudPop) {
      if (this.state !== 'BOUNDING' && this.state !== 'FLEEING') {
        this.state = 'BOUNDING';
        this.boundPhase = 0;
        this.stateTimer = 3.5 + Math.random() * 2.0;

        // Flee away from shot origin
        const awayDir = this.group.position.clone().sub(shotOrigin);
        awayDir.y = 0;
        if (awayDir.lengthSq() > 0.01) {
          awayDir.normalize();
          this.targetHeading = Math.atan2(-awayDir.x, -awayDir.z);
        }
      }
    } else if (dist < 10.0) {
      // Medium distance: snap head up in alert freeze!
      if (this.state === 'GRAZING' || this.state === 'CAUTIOUS_WALK') {
        this.state = 'ALERT_FREEZE';
        this.stateTimer = 1.6 + Math.random() * 1.2;
      }
    }
  }

  // --- Pop this deer! ---
  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;

    // Determine points
    let points = this.isBuck ? 100 : 0;
    let isBonus = false;
    let bonusText = '';

    if (this.isBuck) {
      // Bonus conditions: bounding gallop or far distance (z < -8)
      const isFar = this.group.position.z < -8.0;
      const isBounding = this.state === 'BOUNDING';

      if (isFar && isBounding) {
        points += 50;
        isBonus = true;
        bonusText = '+150 FAR BOUNDING!';
      } else if (isBounding) {
        points += 50;
        isBonus = true;
        bonusText = '+150 BOUNDING BUCK!';
      } else if (isFar) {
        points += 50;
        isBonus = true;
        bonusText = '+150 LONG SHOT!';
      } else {
        bonusText = '+100 BUCK POPPED!';
      }
    }

    return {
      isBuck: this.isBuck,
      points,
      isBonus,
      bonusText,
      position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight, 0)),
      color: this.color,
    };
  }

  update(dt, allDeer = []) {
    if (!this.isAlive) return;

    this.stateTimer -= dt;

    // --- State Machine Transitions ---
    switch (this.state) {
      case 'GRAZING':
        if (this.stateTimer <= 0) {
          // 65% chance to walk, 35% stay grazing
          if (Math.random() < 0.65) {
            this.state = 'CAUTIOUS_WALK';
            this.stateTimer = 3.5 + Math.random() * 4.0;
            // Pick a gentle new heading
            this.targetHeading = this.heading + (Math.random() - 0.5) * 1.2;
          } else {
            this.stateTimer = 2.5 + Math.random() * 3.0;
          }
        }
        break;

      case 'CAUTIOUS_WALK':
        if (this.stateTimer <= 0) {
          // Switch to grazing
          this.state = 'GRAZING';
          this.stateTimer = 3.0 + Math.random() * 3.5;
        }
        break;

      case 'ALERT_FREEZE':
        if (this.stateTimer <= 0) {
          // 40% chance to relax back to walk, 60% chance to start bounding
          if (Math.random() < 0.6) {
            this.state = 'BOUNDING';
            this.stateTimer = 3.0 + Math.random() * 3.0;
            this.boundPhase = 0;
            this.targetHeading = this.heading + (Math.random() - 0.5) * 1.5;
          } else {
            this.state = 'CAUTIOUS_WALK';
            this.stateTimer = 3.0 + Math.random() * 3.0;
          }
        }
        break;

      case 'BOUNDING':
        if (this.stateTimer <= 0) {
          // Slow down to cautious walk
          this.state = 'CAUTIOUS_WALK';
          this.stateTimer = 3.0 + Math.random() * 3.0;
        }
        break;
    }

    // Keep deer within forest boundaries (x: -6.5 to +6.5, z: -3.0 to -12.5)
    this._enforceBoundaries();

    // Smooth heading rotation
    if (this.targetHeading !== undefined) {
      let diff = this.targetHeading - this.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.heading += diff * Math.min(dt * 3.5, 1.0);
      this.group.rotation.y = this.heading;
    }

    // --- State-Specific Locomotion & Animation ---
    if (this.state === 'GRAZING') {
      this._animateGrazing(dt);
    } else if (this.state === 'CAUTIOUS_WALK') {
      this._animateWalk(dt);
    } else if (this.state === 'ALERT_FREEZE') {
      this._animateAlertFreeze(dt);
    } else if (this.state === 'BOUNDING') {
      this._animateBounding(dt);
    }

    // Update secondary spring physics for ears & antlers
    this._updateSpringPhysics(dt);
  }

  _enforceBoundaries() {
    const p = this.group.position;
    let turnNeeded = false;
    let desiredHeading = this.heading;

    // Clearing boundaries: x: [-6.2, 6.2], z: [-12.2, -3.2]
    if (p.x < -6.0) {
      desiredHeading = Math.PI * 0.5 + (Math.random() - 0.5) * 0.6; // head +X
      turnNeeded = true;
    } else if (p.x > 6.0) {
      desiredHeading = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.6; // head -X
      turnNeeded = true;
    }

    if (p.z < -12.0) {
      desiredHeading = 0.0 + (Math.random() - 0.5) * 0.8; // head toward player (+Z)
      turnNeeded = true;
    } else if (p.z > -3.4) {
      desiredHeading = Math.PI + (Math.random() - 0.5) * 0.8; // head away from counter (-Z)
      turnNeeded = true;
    }

    if (turnNeeded) {
      this.targetHeading = desiredHeading;
    }
  }

  // --- Animation: Grazing ---
  _animateGrazing(dt) {
    const time = Date.now() * 0.002;

    // Torso gentle breathing
    const breath = Math.sin(time * 2.0) * 0.015;
    this.torsoMesh.scale.set(1.0 + breath, 1.0 + breath, 1.0);
    this.torsoGroup.position.y = this.standHeight - 0.04;
    this.torsoGroup.rotation.x = THREE.MathUtils.lerp(this.torsoGroup.rotation.x, 0.06, dt * 4.0);

    // Neck dipped down toward balloon grass
    const targetNeckPitch = 0.72 + Math.sin(time * 1.5) * 0.06;
    this.neckPivot.rotation.x = THREE.MathUtils.lerp(this.neckPivot.rotation.x, targetNeckPitch, dt * 3.5);

    // Head tilted down nibbling
    const targetHeadPitch = 0.35 + Math.sin(time * 4.0) * 0.08;
    this.headPivot.rotation.x = THREE.MathUtils.lerp(this.headPivot.rotation.x, targetHeadPitch, dt * 4.0);

    // Tail wagging
    this.tailPivot.rotation.z = Math.sin(time * 5.0) * 0.25;

    // Legs standing calmly with subtle weight shift
    this.legs.LF.hipPivot.rotation.x = THREE.MathUtils.lerp(this.legs.LF.hipPivot.rotation.x, 0.05, dt * 3.0);
    this.legs.RF.hipPivot.rotation.x = THREE.MathUtils.lerp(this.legs.RF.hipPivot.rotation.x, -0.05, dt * 3.0);
    this.legs.LH.hipPivot.rotation.x = THREE.MathUtils.lerp(this.legs.LH.hipPivot.rotation.x, -0.04, dt * 3.0);
    this.legs.RH.hipPivot.rotation.x = THREE.MathUtils.lerp(this.legs.RH.hipPivot.rotation.x, 0.04, dt * 3.0);

    this.legs.LF.kneePivot.rotation.x = 0;
    this.legs.RF.kneePivot.rotation.x = 0;
    this.legs.LH.kneePivot.rotation.x = 0;
    this.legs.RH.kneePivot.rotation.x = 0;
  }

  // --- Animation: Cautious Walk ---
  _animateWalk(dt) {
    // Advance walk cycle
    const cycleSpeed = 1.35; // cycles per second
    this.walkCycle = (this.walkCycle + dt * cycleSpeed) % 1.0;

    // Move forward along heading
    const forwardX = -Math.sin(this.heading) * this.walkSpeed * dt;
    const forwardZ = -Math.cos(this.heading) * this.walkSpeed * dt;
    this.group.position.x += forwardX;
    this.group.position.z += forwardZ;

    // Quadruped walk gait phase offsets (diagonal quadruped: LF=0, RH=0.25, RF=0.5, LH=0.75)
    const phases = {
      LF: this.walkCycle,
      RH: (this.walkCycle + 0.25) % 1.0,
      RF: (this.walkCycle + 0.5) % 1.0,
      LH: (this.walkCycle + 0.75) % 1.0,
    };

    // Animate each leg through stance and swing
    for (const [legKey, phase] of Object.entries(phases)) {
      const leg = this.legs[legKey];
      // Swing phase: leg lifts and swings forward; Stance phase: pushes back
      if (phase < 0.5) {
        // Swing forward
        const p = phase / 0.5; // 0 to 1
        const swingAngle = Math.sin(p * Math.PI) * 0.42;
        leg.hipPivot.rotation.x = -0.28 + swingAngle * 1.2;
        // Knee bends up during swing
        leg.kneePivot.rotation.x = Math.sin(p * Math.PI) * (leg.isFront ? 0.45 : -0.45);
      } else {
        // Stance backward push
        const p = (phase - 0.5) / 0.5; // 0 to 1
        leg.hipPivot.rotation.x = 0.28 - p * 0.56;
        leg.kneePivot.rotation.x = 0.05;
      }
    }

    // Torso pitch/bob
    const bob = Math.sin(this.walkCycle * Math.PI * 4.0) * 0.022;
    this.torsoGroup.position.y = this.standHeight + bob;
    this.torsoGroup.rotation.x = Math.sin(this.walkCycle * Math.PI * 2.0) * 0.04;
    this.torsoGroup.rotation.z = Math.sin(this.walkCycle * Math.PI * 2.0) * 0.03;

    // Neck alert & rhythmic bob
    const neckBob = -0.05 + Math.sin(this.walkCycle * Math.PI * 2.0 + 1.0) * 0.06;
    this.neckPivot.rotation.x = THREE.MathUtils.lerp(this.neckPivot.rotation.x, neckBob, dt * 5.0);

    // Head horizontal and attentive
    this.headPivot.rotation.x = THREE.MathUtils.lerp(this.headPivot.rotation.x, -0.12, dt * 5.0);

    // Tail slight jaunty bob
    this.tailPivot.rotation.x = 0.2 + Math.sin(this.walkCycle * Math.PI * 4.0) * 0.15;
  }

  // --- Animation: Alert Freeze ---
  _animateAlertFreeze(dt) {
    const time = Date.now() * 0.01;

    // Head snaps high upright
    this.neckPivot.rotation.x = THREE.MathUtils.lerp(this.neckPivot.rotation.x, -0.42, dt * 8.0);
    this.headPivot.rotation.x = THREE.MathUtils.lerp(this.headPivot.rotation.x, 0.12, dt * 8.0);

    // Subtle micro-tremble of tense awareness
    const tremble = Math.sin(time) * 0.012;
    this.headPivot.rotation.y = tremble;
    this.torsoGroup.rotation.x = THREE.MathUtils.lerp(this.torsoGroup.rotation.x, 0.08, dt * 6.0);

    // Ears perk forward
    this.earsPivot.rotation.x = THREE.MathUtils.lerp(this.earsPivot.rotation.x, -0.3, dt * 8.0);

    // Legs firmly locked in place
    Object.values(this.legs).forEach((leg) => {
      leg.hipPivot.rotation.x = THREE.MathUtils.lerp(leg.hipPivot.rotation.x, 0.0, dt * 6.0);
      leg.kneePivot.rotation.x = THREE.MathUtils.lerp(leg.kneePivot.rotation.x, 0.0, dt * 6.0);
    });

    this.torsoGroup.position.y = THREE.MathUtils.lerp(this.torsoGroup.position.y, this.standHeight + 0.04, dt * 6.0);
  }

  // --- Animation: Bounding / Pronking Gallop ---
  _animateBounding(dt) {
    // Pronking frequency ~ 1.4 bounds per second
    const boundFreq = 1.35;
    this.boundPhase = (this.boundPhase + dt * boundFreq) % 1.0;

    // High vertical parabolic leap arc
    const leapHeight = 0.58;
    const yOffset = Math.sin(this.boundPhase * Math.PI) * leapHeight;
    this.torsoGroup.position.y = this.standHeight + yOffset;

    // High forward speed burst
    const forwardX = -Math.sin(this.heading) * this.boundSpeed * dt;
    const forwardZ = -Math.cos(this.heading) * this.boundSpeed * dt;
    this.group.position.x += forwardX;
    this.group.position.z += forwardZ;

    // Mid-air phase vs landing phase
    const isAirborne = this.boundPhase < 0.75;

    if (isAirborne) {
      // Launch & Apex: Legs tuck up towards belly
      const tuck = Math.sin((this.boundPhase / 0.75) * Math.PI);

      this.legs.LF.hipPivot.rotation.x = -0.55 * tuck;
      this.legs.RF.hipPivot.rotation.x = -0.55 * tuck;
      this.legs.LH.hipPivot.rotation.x = 0.65 * tuck;
      this.legs.RH.hipPivot.rotation.x = 0.65 * tuck;

      this.legs.LF.kneePivot.rotation.x = 0.7 * tuck;
      this.legs.RF.kneePivot.rotation.x = 0.7 * tuck;
      this.legs.LH.kneePivot.rotation.x = -0.8 * tuck;
      this.legs.RH.kneePivot.rotation.x = -0.8 * tuck;

      // Spine arches up at launch, levels at apex
      this.torsoGroup.rotation.x = (0.5 - this.boundPhase / 0.75) * 0.45;
    } else {
      // Landing phase: legs extend downward to absorb impact
      const landP = (this.boundPhase - 0.75) / 0.25; // 0 to 1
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

    // Neck & Head recoil with inertia
    this.neckPivot.rotation.x = Math.sin(this.boundPhase * Math.PI * 2.0) * 0.25 - 0.15;
    this.headPivot.rotation.x = -Math.sin(this.boundPhase * Math.PI * 2.0) * 0.22;

    // Tail stands proud and high during gallop
    this.tailPivot.rotation.x = 0.6;
  }

  // --- Rubbery Spring Wobble (Hooke's Law with Damping) ---
  _updateSpringPhysics(dt) {
    const k = 48.0;  // Spring stiffness
    const d = 5.5;   // Damping coefficient

    // Target deflection driven by head movement/rotation
    const targetPitch = -this.headPivot.rotation.x * 0.35;
    const targetRoll = this.torsoGroup.rotation.z * 0.4;

    // Antler spring
    if (this.isBuck && this.antlerPivot) {
      const accX = -k * (this.antlerSpringPos.x - targetPitch) - d * this.antlerSpringVel.x;
      const accY = -k * (this.antlerSpringPos.y - targetRoll) - d * this.antlerSpringVel.y;

      this.antlerSpringVel.x += accX * dt;
      this.antlerSpringVel.y += accY * dt;

      this.antlerSpringPos.x += this.antlerSpringVel.x * dt;
      this.antlerSpringPos.y += this.antlerSpringVel.y * dt;

      this.antlerPivot.rotation.x = this.antlerSpringPos.x;
      this.antlerPivot.rotation.z = this.antlerSpringPos.y;

      // Trigger subtle rubber squeak when spring flex is intense
      const flexMag = Math.abs(this.antlerSpringVel.x) + Math.abs(this.antlerSpringVel.y);
      if (flexMag > 8.5 && Date.now() - this.lastSqueakTime > 1800) {
        sound.playRubberSqueak();
        this.lastSqueakTime = Date.now();
      }
    }

    // Ear spring
    const earAccX = -k * 1.2 * (this.earSpringPos.x - targetPitch * 0.8) - d * this.earSpringVel.x;
    this.earSpringVel.x += earAccX * dt;
    this.earSpringPos.x += this.earSpringVel.x * dt;
    this.earsPivot.rotation.x = this.earSpringPos.x;
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}
