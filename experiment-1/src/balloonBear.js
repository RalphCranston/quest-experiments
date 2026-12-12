import * as THREE from 'three';
import { sound } from './audio.js';

/**
 * BalloonBear: Boss Grizzly Bear Attack at end of Round 3
 * Large, intimidating glossy dark-brown/black twisted-balloon grizzly bear
 * Heavy barrel torso, hunched shoulders, roaring snout with teeth/ears, thick articulated charging limbs.
 * Vital hitboxes ('head', 'heart') and body hitboxes.
 *
 * Health Pool scales with player count:
 * - 1 Player (Solo): maxHp = 12 (12 body hits or 5 vital head/heart hits)
 * - 2 Players: maxHp = 18
 * - 3 Players: maxHp = 24
 *
 * Vital hit = 2.5 damage, Body hit = 1.0 damage
 * Floating 3D canvas health bar directly above bear's head
 * Relentless lateral zig-zag weave galloping charge
 * Enrage mode (< 50% HP): glowing red eyes, +25% speed increase, second roar
 */
export class BalloonBear {
  constructor({ position = new THREE.Vector3(0, 0, -14.5), playerCount = 1 } = {}) {
    this.kind = 'bear';
    this.isBuck = false;
    this.isAlive = true;
    this.hasReachedCounter = false;

    // Health: scales with player count (1: 12, 2: 18, 3: 24)
    this.playerCount = Math.max(1, Math.min(3, playerCount));
    this.maxHp = this.playerCount === 1 ? 12.0 : this.playerCount === 2 ? 18.0 : 24.0;
    this.hp = this.maxHp;
    this.health = this.hp;
    this.maxHealth = this.maxHp;

    // Movement & Gallop
    this.baseSpeed = 2.45; // Relentless, fast charging speed
    this.speed = this.baseSpeed;
    this.gallopCycle = 0;
    this.flinchTimer = 0;
    this.rearingProgress = 0;
    this.baseX = position.x || 0;
    this.weaveTime = Math.random() * Math.PI * 2;
    this.isEnraged = false;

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
    this._buildHealthBar();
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

    // Eyes: initial dark latex, fiercely glow red when enraged
    this.eyeMat = new THREE.MeshBasicMaterial({ color: 0x18110c });
    this.eyeGlowLight = null;
    [-0.12, 0.12].forEach((xOff) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), this.eyeMat);
      eye.position.set(xOff, 0.12, 0.22);
      this.headGroup.add(eye);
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

  _buildHealthBar() {
    this.healthBarGroup = new THREE.Group();
    // Position floating above bear head
    this.healthBarGroup.position.set(0, this.standHeight + 1.15, 0.25);
    this.group.add(this.healthBarGroup);

    if (typeof document === 'undefined') return;

    this.hpCanvas = document.createElement('canvas');
    this.hpCanvas.width = 512;
    this.hpCanvas.height = 128;
    this.hpCtx = this.hpCanvas.getContext('2d');

    this.hpTexture = new THREE.CanvasTexture(this.hpCanvas);
    this.hpTexture.minFilter = THREE.LinearFilter;
    this.hpTexture.magFilter = THREE.LinearFilter;

    const barPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.24),
      new THREE.MeshBasicMaterial({
        map: this.hpTexture,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.healthBarGroup.add(barPlane);

    this._updateHealthBar();
  }

  _updateHealthBar() {
    if (!this.hpCtx) return;
    const ctx = this.hpCtx;
    const w = 512;
    const h = 128;

    ctx.clearRect(0, 0, w, h);

    // Background plate
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    if (ctx.roundRect) {
      ctx.roundRect(8, 8, w - 16, h - 16, 18);
    } else {
      ctx.rect(8, 8, w - 16, h - 16);
    }
    ctx.fill();

    // Border: gold normally, pulsing scarlet if enraged
    ctx.strokeStyle = this.isEnraged ? '#ef4444' : '#f59e0b';
    ctx.lineWidth = this.isEnraged ? 6 : 4;
    ctx.stroke();

    // Header label
    ctx.font = '900 28px "Impact", -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = this.isEnraged ? '#ef4444' : '#fef08a';
    ctx.fillText(this.isEnraged ? '🔥 ENRAGED GRIZZLY' : '🎪 BOSS GRIZZLY', 24, 20);

    // HP numbers
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    const hpCur = Math.max(0, Math.ceil(this.hp));
    ctx.fillText(`${hpCur} / ${this.maxHp} HP`, w - 24, 20);

    // HP Bar background slot
    const barX = 24;
    const barY = 64;
    const barW = w - 48;
    const barH = 38;

    ctx.fillStyle = '#1e293b';
    if (ctx.roundRect) {
      ctx.roundRect(barX, barY, barW, barH, 10);
    } else {
      ctx.rect(barX, barY, barW, barH);
    }
    ctx.fill();

    // HP Bar Fill
    const pct = Math.max(0, Math.min(1, this.hp / this.maxHp));
    const fillW = Math.max(0, (barW - 6) * pct);

    if (fillW > 0) {
      const grad = ctx.createLinearGradient(barX, 0, barX + fillW, 0);
      if (this.isEnraged || pct <= 0.35) {
        grad.addColorStop(0, '#ef4444');
        grad.addColorStop(1, '#f97316');
      } else if (pct <= 0.6) {
        grad.addColorStop(0, '#f59e0b');
        grad.addColorStop(1, '#fde047');
      } else {
        grad.addColorStop(0, '#10b981');
        grad.addColorStop(1, '#34d399');
      }

      ctx.fillStyle = grad;
      if (ctx.roundRect) {
        ctx.roundRect(barX + 3, barY + 3, fillW, barH - 6, 8);
      } else {
        ctx.rect(barX + 3, barY + 3, fillW, barH - 6);
      }
      ctx.fill();
    }

    this.hpTexture.needsUpdate = true;
  }

  setPlayerCount(count) {
    this.playerCount = Math.max(1, Math.min(3, count));
    this.maxHp = this.playerCount === 1 ? 12.0 : this.playerCount === 2 ? 18.0 : 24.0;
    this.hp = this.maxHp;
    this.health = this.hp;
    this.maxHealth = this.maxHp;
    this._updateHealthBar();
  }

  setHp(hp, maxHp) {
    if (maxHp !== undefined) {
      this.maxHp = maxHp;
      this.maxHealth = maxHp;
    }
    this.hp = Math.max(0, hp);
    this.health = this.hp;
    if (this.hp <= this.maxHp * 0.5 && !this.isEnraged) {
      this.isEnraged = true;
      this.speed = this.baseSpeed * 1.25;
      if (this.eyeMat) this.eyeMat.color.setHex(0xff1111);
    }
    this._updateHealthBar();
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
   * - Solo: 12 HP (12 body hits or 5 vital head/heart hits)
   * - 2P: 18 HP | 3P: 24 HP
   * - Vital hit (head or heart) = 2.5 damage
   * - Body hit = 1.0 damage
   * - Points: 25 per non-fatal hit, 500 on killing blow
   * - Returns: { kind: 'bear', isFatal, isVital, damage, hp, maxHp, points, bonusText, color, position, isKilled, isWounded, sound }
   */
  pop(part = 'body') {
    if (!this.isAlive) return null;

    const isVital = part === 'head' || part === 'heart';
    const damage = isVital ? 2.5 : 1.0;
    this.hp = Math.max(0, this.hp - damage);
    this.health = this.hp;

    // Trigger brief, punchy flinch without stalling too long
    this.flinchTimer = 0.14;

    // Check enrage mode below 50% HP
    if (this.hp <= this.maxHp * 0.5 && !this.isEnraged) {
      this.isEnraged = true;
      this.speed = this.baseSpeed * 1.25;
      if (this.eyeMat) this.eyeMat.color.setHex(0xff1111);
      sound.playBearRoar();
    } else {
      sound.playBearRoar();
    }

    // Subtle flinch recoil
    this.torsoGroup.position.z -= 0.08;

    this._updateHealthBar();

    const isFatal = this.hp <= 0.01;
    if (isFatal) {
      // BEAR SLAIN!
      this.isAlive = false;
      if (this.healthBarGroup) this.healthBarGroup.visible = false;
      return {
        kind: 'bear',
        isFatal: true,
        isKilled: true,
        isWounded: false,
        isVital,
        damage,
        hp: 0,
        maxHp: this.maxHp,
        points: 500,
        isBonus: true,
        bonusText: 'BEAR SLAIN! +500',
        position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight + 0.2, 0)),
        color: 0x221711,
        sound: 'bear_slain',
      };
    }

    // Wounded hit (flinch)
    const hpLeft = Math.max(1, Math.ceil(this.hp));
    const bonusText = isVital
      ? `BEAR VITAL HIT! -2.5 HP (+25)`
      : `BEAR HIT! (${hpLeft}/${this.maxHp} HP) (+25)`;

    return {
      kind: 'bear',
      isFatal: false,
      isKilled: false,
      isWounded: true,
      isVital,
      damage,
      hp: this.hp,
      maxHp: this.maxHp,
      points: 25,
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

    // 2. Flinch handling: brief stagger without stalling it
    if (this.flinchTimer > 0) {
      this.flinchTimer -= dt;
      // Stagger wobble
      this.torsoGroup.rotation.z = Math.sin(this.flinchTimer * 40.0) * 0.08;
      this.torsoGroup.position.y = this.standHeight + Math.sin(this.flinchTimer * 30.0) * 0.06;
      // Slower forward speed while flinching, but still advancing!
      this.group.position.z += this.speed * 0.7 * dt;
      return;
    }

    // 3. Heavy Galloping Stride toward Player Counter (along +Z) with lateral weave
    this.weaveTime += dt;
    const weaveOffset = Math.sin(this.weaveTime * 2.2) * 0.85;
    this.group.position.x = this.baseX + weaveOffset;
    this.torsoGroup.rotation.z = Math.sin(this.weaveTime * 2.2) * 0.12;

    this.group.position.z += this.speed * dt;

    const gallopFreq = this.isEnraged ? 2.75 : 2.2;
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
