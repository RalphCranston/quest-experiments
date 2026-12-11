import * as THREE from 'three';
import { sound } from './audio.js';

/**
 * BalloonBear: Boss Grizzly Bear Attack at end of Round 3
 * Large, intimidating glossy dark-brown/black twisted-balloon grizzly bear
 * Heavy barrel torso, hunched shoulders, roaring snout with teeth/ears, thick articulated charging limbs.
 * Vital hitboxes ('head', 'heart') and body hitboxes.
 * Takes 5 body hits OR 2 head/heart hits to kill.
 */
export class BalloonBear {
  constructor({ position = new THREE.Vector3(0, 0, -14.5) } = {}) {
    this.kind = 'bear';
    this.isBuck = false;
    this.isAlive = true;
    this.hasReachedCounter = false;

    // Health: 5.0 total health points
    // Body hit = 1.0 damage (5 hits to kill)
    // Head or Heart vital hit = 2.5 damage (2 hits to kill)
    this.health = 5.0;
    this.maxHealth = 5.0;

    // Movement & Gallop
    this.speed = 2.15; // m/s -> reaches counter in ~5.8s
    this.gallopCycle = 0;
    this.flinchTimer = 0;
    this.rearingProgress = 0;

    // Materials
    this.darkBearMat = new THREE.MeshPhysicalMaterial({
      color: 0x221711, // glossy dark brown/black latex
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      reflectivity: 0.85,
    });

    this.snoutMat = new THREE.MeshPhysicalMaterial({
      color: 0x4a3425, // warm tan/cedar muzzle
      roughness: 0.2,
      clearcoat: 0.85,
    });

    this.teethMat = new THREE.MeshPhysicalMaterial({
      color: 0xfffff0, // ivory white teeth cones
      roughness: 0.15,
      clearcoat: 0.9,
    });

    this.mouthMat = new THREE.MeshPhysicalMaterial({
      color: 0x881337, // dark roaring crimson mouth
      roughness: 0.25,
      clearcoat: 0.8,
    });

    this.clawMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f0b08, // glossy black claws
      roughness: 0.15,
      clearcoat: 0.9,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);

    this.standHeight = 0.95;
    this.torsoGroup = new THREE.Group();
    this.torsoGroup.position.y = this.standHeight;
    this.group.add(this.torsoGroup);

    this.hitboxes = [];

    this._buildModel();
  }

  _buildModel() {
    // 1. Heavy Barrel Torso (Capsule rotated along Z)
    const torsoGeom = new THREE.CapsuleGeometry(0.38, 0.82, 10, 14);
    torsoGeom.rotateX(Math.PI / 2);
    this.torsoMesh = new THREE.Mesh(torsoGeom, this.darkBearMat);
    this.torsoMesh.castShadow = true;
    this.torsoMesh.receiveShadow = true;
    this.torsoGroup.add(this.torsoMesh);

    // Muscular hunched shoulders (large balloon sphere on upper torso)
    const humpGeom = new THREE.SphereGeometry(0.36, 12, 12);
    humpGeom.scale(1.15, 0.95, 1.25);
    const hump = new THREE.Mesh(humpGeom, this.darkBearMat);
    hump.position.set(0, 0.22, 0.2);
    this.torsoGroup.add(hump);

    // VITAL HITBOX: HEART (Front chest / brisket zone behind front legs)
    this._addHitbox(this.torsoGroup, 0.34, 'heart', new THREE.Vector3(0, -0.06, 0.32));

    // BODY HITBOXES: Shoulders, belly, and hindquarters
    this._addHitbox(this.torsoGroup, 0.4, 'body', new THREE.Vector3(0, 0.16, 0.12));
    this._addHitbox(this.torsoGroup, 0.4, 'body', new THREE.Vector3(0, 0.04, -0.22));
    this._addHitbox(this.torsoGroup, 0.36, 'body', new THREE.Vector3(0, 0.02, -0.52));

    // Little stump tail (-Z)
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), this.darkBearMat);
    tail.position.set(0, 0.14, -0.58);
    this.torsoGroup.add(tail);

    // 2. Neck & Massive Roaring Head (+Z)
    this.neckGroup = new THREE.Group();
    this.neckGroup.position.set(0, 0.16, 0.42);
    this.torsoGroup.add(this.neckGroup);

    const neckGeom = new THREE.CapsuleGeometry(0.24, 0.28, 8, 10);
    neckGeom.rotateX(Math.PI * 0.2);
    const neck = new THREE.Mesh(neckGeom, this.darkBearMat);
    neck.position.set(0, 0.08, 0.08);
    this.neckGroup.add(neck);

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.18, 0.2);
    this.neckGroup.add(this.headGroup);

    // Stout grizzly skull
    const skullGeom = new THREE.SphereGeometry(0.26, 12, 12);
    skullGeom.scale(1.1, 0.95, 1.2);
    const skull = new THREE.Mesh(skullGeom, this.darkBearMat);
    skull.position.set(0, 0.04, 0.06);
    this.headGroup.add(skull);

    // Snout / Muzzle
    const snoutGeom = new THREE.CapsuleGeometry(0.14, 0.24, 8, 10);
    snoutGeom.rotateX(Math.PI / 2);
    const snout = new THREE.Mesh(snoutGeom, this.snoutMat);
    snout.position.set(0, -0.02, 0.28);
    this.headGroup.add(snout);

    // Nose pinch
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), this.clawMat);
    nose.position.set(0, 0.05, 0.42);
    this.headGroup.add(nose);

    // Roaring open jaw & teeth
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), this.mouthMat);
    mouth.position.set(0, -0.09, 0.26);
    this.headGroup.add(mouth);

    // White teeth cones in roaring mouth
    [-0.06, 0.06].forEach((xOff) => {
      const upperTooth = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 6), this.teethMat);
      upperTooth.position.set(xOff, -0.04, 0.35);
      upperTooth.rotation.x = Math.PI;
      this.headGroup.add(upperTooth);

      const lowerTooth = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 6), this.teethMat);
      lowerTooth.position.set(xOff, -0.13, 0.33);
      this.headGroup.add(lowerTooth);
    });

    // Rounded balloon ears
    [-0.18, 0.18].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), this.darkBearMat);
      ear.scale.set(0.6, 1.0, 0.8);
      ear.position.set(side, 0.22, -0.02);
      ear.rotation.z = side * -0.25;
      this.headGroup.add(ear);
    });

    // VITAL HITBOX: HEAD (Generous and crisp to aim for in VR)
    this._addHitbox(this.headGroup, 0.32, 'head', new THREE.Vector3(0, 0.05, 0.22));

    // 3. Thick Articulated Charging Limbs
    this.limbs = {
      LF: this._createBearLimb(-0.28, 0.32, true),
      RF: this._createBearLimb(0.28, 0.32, true),
      LH: this._createBearLimb(-0.28, -0.36, false),
      RH: this._createBearLimb(0.28, -0.36, false),
    };
  }

  _createBearLimb(xOffset, zOffset, isFront) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(xOffset, -0.05, zOffset);
    this.torsoGroup.add(hipPivot);

    const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), this.darkBearMat);
    hipPivot.add(shoulderJoint);

    const upperLength = isFront ? 0.38 : 0.42;
    const upperRadius = isFront ? 0.12 : 0.14;
    const upperGeom = new THREE.CapsuleGeometry(upperRadius, upperLength, 6, 8);
    const upper = new THREE.Mesh(upperGeom, this.darkBearMat);
    upper.position.y = -upperLength * 0.5;
    hipPivot.add(upper);

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -upperLength;
    hipPivot.add(kneePivot);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), this.darkBearMat);
    kneePivot.add(kneeJoint);

    const lowerLength = 0.34;
    const lowerGeom = new THREE.CapsuleGeometry(0.1, lowerLength, 6, 8);
    const lower = new THREE.Mesh(lowerGeom, this.darkBearMat);
    lower.position.y = -lowerLength * 0.5;
    kneePivot.add(lower);

    // Heavy paw with claws
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), this.darkBearMat);
    paw.scale.set(1.2, 0.7, 1.4);
    paw.position.set(0, -lowerLength, 0.06);
    kneePivot.add(paw);

    // 3 Claws on paw
    [-0.06, 0, 0.06].forEach((cOff) => {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 5), this.clawMat);
      claw.position.set(cOff, -lowerLength - 0.02, 0.18);
      claw.rotation.x = Math.PI / 2 + 0.3;
      kneePivot.add(claw);
    });

    return { hipPivot, kneePivot, isFront };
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
      bear: this,
    });
  }

  onShotFired() {}

  /**
   * Hit resolution on Bear:
   * - Takes 5 body hits (1 pt damage each) OR 2 head/heart hits (2.5 pts damage each).
   * - Lethal hit pops bear for +500 points!
   * - Non-lethal hits flinch the bear, spawn rubber puff, and display hit status.
   */
  pop(part = 'body') {
    if (!this.isAlive) return null;

    const isVital = part === 'head' || part === 'heart';
    const damage = isVital ? 2.5 : 1.0;
    this.health -= damage;

    // Trigger flinch animation
    this.flinchTimer = 0.32;
    sound.playBearRoar();

    // Subtle flinch recoil & scale wobble
    this.torsoGroup.position.z -= 0.12;

    if (this.health <= 0.01) {
      // BEAR SLAIN!
      this.isAlive = false;
      return {
        isKilled: true,
        isWounded: false,
        kind: 'bear',
        isBuck: false,
        points: 500,
        isBonus: true,
        bonusText: 'BEAR SLAIN! +500',
        position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight + 0.2, 0)),
        color: 0x221711,
        sound: 'bear_slain',
      };
    }

    // Wounded hit (flinch)
    const hpLeft = Math.max(1, Math.ceil(this.health));
    const bonusText = isVital ? 'BEAR VITAL HIT!' : `BEAR HIT! (${hpLeft}/5 HP)`;

    return {
      isKilled: false,
      isWounded: true,
      kind: 'bear',
      isBuck: false,
      points: 0,
      isBonus: false,
      bonusText,
      position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight + 0.2, 0)),
      color: 0x3b2a1e,
      sound: 'bear_flinch',
    };
  }

  update(dt) {
    if (!this.isAlive) return;

    // 1. Check if counter reached (z >= -2.1)
    if (this.group.position.z >= -2.1) {
      this.hasReachedCounter = true;
      // Rear up and swipe aggressively
      this.rearingProgress = Math.min(1.0, this.rearingProgress + dt * 3.5);
      this.torsoGroup.rotation.x = THREE.MathUtils.lerp(0.0, -Math.PI * 0.35, this.rearingProgress);
      this.torsoGroup.position.y = this.standHeight + this.rearingProgress * 0.45;

      // Swipe front limbs
      const t = Date.now() * 0.01;
      this.limbs.LF.hipPivot.rotation.x = -1.2 + Math.sin(t) * 0.6;
      this.limbs.RF.hipPivot.rotation.x = -1.2 + Math.cos(t) * 0.6;
      this.headGroup.rotation.x = 0.35 + Math.sin(t * 1.5) * 0.15;
      return;
    }

    // 2. Flinch handling
    if (this.flinchTimer > 0) {
      this.flinchTimer -= dt;
      // Stagger wobble
      this.torsoGroup.rotation.z = Math.sin(this.flinchTimer * 40.0) * 0.08;
      this.torsoGroup.position.y = this.standHeight + Math.sin(this.flinchTimer * 30.0) * 0.06;
      // Slower forward speed while flinching
      this.group.position.z += this.speed * 0.25 * dt;
      return;
    }

    // 3. Heavy Galloping Stride toward Player Counter (along +Z)
    this.torsoGroup.rotation.z = 0;
    this.group.position.z += this.speed * dt;

    const gallopFreq = 2.2;
    this.gallopCycle = (this.gallopCycle + dt * gallopFreq) % 1.0;

    // Bounding leap bob
    const leap = Math.sin(this.gallopCycle * Math.PI) * 0.16;
    this.torsoGroup.position.y = this.standHeight + leap;
    this.torsoGroup.rotation.x = Math.sin(this.gallopCycle * Math.PI * 2.0) * 0.12;

    // Pumping limb cycle
    const phaseF = this.gallopCycle;
    const phaseH = (this.gallopCycle + 0.35) % 1.0;

    this.limbs.LF.hipPivot.rotation.x = Math.sin(phaseF * Math.PI * 2.0) * 0.55;
    this.limbs.RF.hipPivot.rotation.x = Math.sin(phaseF * Math.PI * 2.0 + 0.4) * 0.55;
    this.limbs.LH.hipPivot.rotation.x = Math.sin(phaseH * Math.PI * 2.0) * 0.6;
    this.limbs.RH.hipPivot.rotation.x = Math.sin(phaseH * Math.PI * 2.0 + 0.4) * 0.6;

    this.limbs.LF.kneePivot.rotation.x = Math.max(0, -Math.sin(phaseF * Math.PI * 2.0) * 0.5);
    this.limbs.RF.kneePivot.rotation.x = Math.max(0, -Math.sin(phaseF * Math.PI * 2.0 + 0.4) * 0.5);
    this.limbs.LH.kneePivot.rotation.x = Math.max(0, Math.sin(phaseH * Math.PI * 2.0) * 0.6);
    this.limbs.RH.kneePivot.rotation.x = Math.max(0, Math.sin(phaseH * Math.PI * 2.0 + 0.4) * 0.6);

    // Roaring head lunges forward on bounds
    this.neckGroup.rotation.x = Math.sin(this.gallopCycle * Math.PI * 2.0) * 0.15;
    this.headGroup.rotation.x = -Math.sin(this.gallopCycle * Math.PI * 2.0) * 0.12;
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}
