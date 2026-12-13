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
    this.jukeTimer = 0.8 + Math.random() * 0.5;
    this.jukeTargetX = (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random() * 1.4);
    this.dodgeVelX = 0;
    this.dodgeDir = 1;
    this.isEnraged = false;

    // Materials: Fast glossy MeshPhongMaterial
    this.darkBearMat = new THREE.MeshPhongMaterial({
      color: 0x221711, // glossy dark brown/black latex
      shininess: 105,
      specular: 0x666666,
    });

    this.snoutMat = new THREE.MeshPhongMaterial({
      color: 0x4a3425, // warm tan/cedar muzzle
      shininess: 105,
      specular: 0x666666,
    });

    this.teethMat = new THREE.MeshPhongMaterial({
      color: 0xfffff0, // ivory white teeth cones
      shininess: 105,
      specular: 0x666666,
    });

    this.mouthMat = new THREE.MeshPhongMaterial({
      color: 0x881337, // dark roaring crimson mouth
      shininess: 105,
      specular: 0x666666,
    });

    this.clawMat = new THREE.MeshPhongMaterial({
      color: 0x0f0b08, // glossy black claws
      shininess: 105,
      specular: 0x666666,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);

    // Lightweight flat transparent dark blob shadow at y = 0.02
    const shadowGeom = new THREE.CircleGeometry(0.45, 10);
    shadowGeom.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    this.blobShadow = new THREE.Mesh(shadowGeom, shadowMat);
    this.blobShadow.position.set(0, 0.02, 0);
    this.group.add(this.blobShadow);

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
    ctx.fillText(this.isEnraged ? '🔥 ENRAGED GRIZZLY' : 'GRIZZLY BEAR', 24, 20);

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

    // Subtle flinch recoil + sharp hit-triggered lateral dodge juke
    this.torsoGroup.position.z -= 0.08;
    this.dodgeDir = Math.random() < 0.5 ? -1 : 1;
    this.dodgeVelX = this.dodgeDir * 3.8;
    this.jukeTargetX = THREE.MathUtils.clamp(
      this.group.position.x + this.dodgeDir * (1.8 + Math.random() * 1.4),
      -3.2,
      3.2
    );
    this.headGroup.rotation.x = 0.32;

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

    // 2. Flinch handling: brief stagger + sharp dodge while still advancing
    if (this.flinchTimer > 0) {
      this.flinchTimer -= dt;
      this.torsoGroup.rotation.z = Math.sin(this.flinchTimer * 40.0) * 0.14;
      this.torsoGroup.position.y = this.standHeight + Math.sin(this.flinchTimer * 30.0) * 0.08;
      this.group.position.x = THREE.MathUtils.clamp(
        this.group.position.x + this.dodgeVelX * dt,
        -3.4,
        3.4
      );
      this.dodgeVelX *= Math.pow(0.08, dt);
      this.group.position.z += this.speed * 0.75 * dt;
      return;
    }

    // 3. Dynamic Serpentine Jukes + Speed Surges + Heavy Bounding Leaps
    this.weaveTime += dt;
    this.jukeTimer -= dt;
    if (this.jukeTimer <= 0) {
      this.jukeTimer = this.isEnraged ? 0.65 + Math.random() * 0.45 : 0.95 + Math.random() * 0.55;
      const side = this.group.position.x >= 0 ? -1 : 1;
      this.jukeTargetX = side * (1.6 + Math.random() * 1.6);
    }

    const prevX = this.group.position.x;
    const jukeLerp = this.isEnraged ? 4.2 : 3.0;
    const desiredX = THREE.MathUtils.clamp(
      this.jukeTargetX + Math.sin(this.weaveTime * 3.1) * 0.65,
      -3.4,
      3.4
    );
    this.group.position.x = THREE.MathUtils.lerp(prevX, desiredX, Math.min(1, dt * jukeLerp));
    if (Math.abs(this.dodgeVelX) > 0.05) {
      this.group.position.x = THREE.MathUtils.clamp(
        this.group.position.x + this.dodgeVelX * dt,
        -3.4,
        3.4
      );
      this.dodgeVelX *= Math.pow(0.08, dt);
    }
    const latVel = (this.group.position.x - prevX) / Math.max(dt, 0.001);
    this.torsoGroup.rotation.z = THREE.MathUtils.clamp(-latVel * 0.06, -0.25, 0.25);
    this.group.rotation.y = THREE.MathUtils.clamp(latVel * 0.08, -0.42, 0.42);

    const surgeSpeed = (this.isEnraged ? 1.25 : 1.0) * (2.65 + Math.sin(this.weaveTime * 3.4) * 0.55);
    this.group.position.z += surgeSpeed * dt;

    const gallopFreq = this.isEnraged ? 2.9 : 2.3;
    this.gallopCycle = (this.gallopCycle + dt * gallopFreq) % 1.0;

    // Bounding leap arc (+0.42m vertical leap)
    const leap = Math.sin(this.gallopCycle * Math.PI) * 0.42;
    this.torsoGroup.position.y = this.standHeight + leap;
    this.torsoGroup.rotation.x = Math.sin(this.gallopCycle * Math.PI * 2.0) * 0.16;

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

/**
 * BalloonGorilla: Boss Silverback Gorilla Attack at end of Round 2 (Tropical Rainforest)
 * Massive broad charcoal-black torso with iconic SILVER-GREY latex saddle on back/shoulders
 * Pronounced brow ridge, wide roaring snout with ivory fangs, thick long muscular arms & shorter hind legs.
 * Vital hitboxes ('head', 'heart') and body hitboxes.
 * 0.8s chest-pounding intro + aggressive knuckle-running zig-zag charge toward z = -2.1
 * Enrages below 50% HP (red eyes, +25% speed, chest-beat + gorilla roar)
 */
export class BalloonGorilla {
  constructor({ position = new THREE.Vector3(0, 0, -14.5), playerCount = 1 } = {}) {
    this.kind = 'gorilla';
    this.isBuck = false;
    this.isAlive = true;
    this.hasReachedCounter = false;

    // Health: scales with player count (1: 12, 2: 18, 3: 24)
    this.playerCount = Math.max(1, Math.min(3, playerCount));
    this.maxHp = this.playerCount === 1 ? 12.0 : this.playerCount === 2 ? 18.0 : 24.0;
    this.hp = this.maxHp;
    this.health = this.hp;
    this.maxHealth = this.maxHp;

    // Movement & Knuckle Run
    this.baseSpeed = 2.45;
    this.speed = this.baseSpeed;
    this.gallopCycle = 0;
    this.flinchTimer = 0;
    this.introTimer = 0.8; // Fierce 0.8s chest-pounding intro
    this.rearingProgress = 0;
    this.baseX = position.x || 0;
    this.weaveTime = Math.random() * Math.PI * 2;
    this.jukeTimer = 0.7 + Math.random() * 0.45;
    this.jukeTargetX = (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random() * 1.4);
    this.dodgeVelX = 0;
    this.dodgeDir = 1;
    this.isEnraged = false;

    // Materials: Fast glossy MeshPhongMaterial
    this.charcoalMat = new THREE.MeshPhongMaterial({
      color: 0x18181b, // glossy broad charcoal-black latex
      shininess: 105,
      specular: 0x666666,
    });

    this.silverSaddleMat = new THREE.MeshPhongMaterial({
      color: 0x9ca3af, // iconic SILVER-GREY latex saddle
      shininess: 105,
      specular: 0x666666,
    });

    this.snoutMat = new THREE.MeshPhongMaterial({
      color: 0x27272a, // dark slate muzzle
      shininess: 105,
      specular: 0x666666,
    });

    this.browMat = new THREE.MeshPhongMaterial({
      color: 0x09090b, // deep black brow ridge & sagittal crest
      shininess: 105,
      specular: 0x666666,
    });

    this.mouthMat = new THREE.MeshPhongMaterial({
      color: 0x881337, // dark roaring crimson mouth
      shininess: 105,
      specular: 0x666666,
    });

    this.teethMat = new THREE.MeshPhongMaterial({
      color: 0xfffff0, // ivory white fangs
      shininess: 105,
      specular: 0x666666,
    });

    this.clawMat = new THREE.MeshPhongMaterial({
      color: 0x09090b, // glossy black knuckles
      shininess: 105,
      specular: 0x666666,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);

    // Lightweight flat dark blob shadow at y = 0.02
    const shadowGeom = new THREE.CircleGeometry(0.5, 10);
    shadowGeom.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    this.blobShadow = new THREE.Mesh(shadowGeom, shadowMat);
    this.blobShadow.position.set(0, 0.02, 0);
    this.group.add(this.blobShadow);

    this.standHeight = 0.90;
    this.torsoGroup = new THREE.Group();
    this.torsoGroup.position.y = this.standHeight;
    this.group.add(this.torsoGroup);

    this.hitboxes = [];

    this._buildModel();
    this._buildHealthBar();
  }

  _buildModel() {
    // 1. Massive Broad Charcoal-Black Torso
    const torsoGeom = new THREE.CapsuleGeometry(0.42, 0.78, 10, 14);
    torsoGeom.rotateX(Math.PI * 0.45);
    this.torsoMesh = new THREE.Mesh(torsoGeom, this.charcoalMat);
    this.torsoGroup.add(this.torsoMesh);

    // Iconic SILVER-GREY Latex Back & Shoulder Saddle
    const saddleGeom = new THREE.SphereGeometry(0.43, 12, 12);
    saddleGeom.scale(1.12, 0.78, 1.35);
    const saddle = new THREE.Mesh(saddleGeom, this.silverSaddleMat);
    saddle.position.set(0, 0.16, -0.06);
    this.torsoGroup.add(saddle);

    // Broad Muscular Chest Pectorals
    [-0.18, 0.18].forEach((xOff) => {
      const pec = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), this.charcoalMat);
      pec.scale.set(1.1, 0.85, 0.9);
      pec.position.set(xOff, 0.06, 0.32);
      this.torsoGroup.add(pec);
    });

    // VITAL HITBOX: HEART (Broad Center Chest)
    this._addHitbox(this.torsoGroup, 0.35, 'heart', new THREE.Vector3(0, -0.02, 0.32));

    // BODY HITBOXES: Silver Saddle Back, Upper Shoulders, and Lower Pelvis
    this._addHitbox(this.torsoGroup, 0.42, 'body', new THREE.Vector3(0, 0.18, 0.12));
    this._addHitbox(this.torsoGroup, 0.40, 'body', new THREE.Vector3(0, 0.14, -0.22));
    this._addHitbox(this.torsoGroup, 0.38, 'body', new THREE.Vector3(0, -0.04, -0.48));

    // 2. Neck & Powerful Roaring Primate Head (+Z)
    this.neckGroup = new THREE.Group();
    this.neckGroup.position.set(0, 0.22, 0.42);
    this.torsoGroup.add(this.neckGroup);

    const neckGeom = new THREE.CapsuleGeometry(0.26, 0.22, 8, 10);
    neckGeom.rotateX(Math.PI * 0.15);
    const neck = new THREE.Mesh(neckGeom, this.charcoalMat);
    this.neckGroup.add(neck);

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.16, 0.18);
    this.neckGroup.add(this.headGroup);

    // Large Gorilla Skull with Pronounced Sagittal Crest
    const skullGeom = new THREE.SphereGeometry(0.28, 12, 12);
    skullGeom.scale(1.05, 1.25, 1.15);
    const skull = new THREE.Mesh(skullGeom, this.charcoalMat);
    skull.position.set(0, 0.08, 0.04);
    this.headGroup.add(skull);

    // Sagittal Crest Ridge on Crown
    const crestGeom = new THREE.BoxGeometry(0.08, 0.18, 0.32);
    const crest = new THREE.Mesh(crestGeom, this.browMat);
    crest.position.set(0, 0.30, 0.02);
    crest.rotation.x = -0.2;
    this.headGroup.add(crest);

    // Pronounced Heavy Brow Ridge
    const browGeom = new THREE.CapsuleGeometry(0.08, 0.34, 8, 8);
    browGeom.rotateZ(Math.PI / 2);
    const brow = new THREE.Mesh(browGeom, this.browMat);
    brow.position.set(0, 0.18, 0.24);
    this.headGroup.add(brow);

    // Wide Snout / Muzzle
    const snoutGeom = new THREE.CapsuleGeometry(0.16, 0.26, 8, 10);
    snoutGeom.rotateX(Math.PI / 2);
    const snout = new THREE.Mesh(snoutGeom, this.snoutMat);
    snout.position.set(0, 0.02, 0.28);
    this.headGroup.add(snout);

    // Gorilla Flared Nostrils
    [-0.05, 0.05].forEach((xOff) => {
      const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), this.clawMat);
      nostril.position.set(xOff, 0.08, 0.42);
      this.headGroup.add(nostril);
    });

    // Roaring Wide Mouth with Ivory Fangs
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), this.mouthMat);
    mouth.position.set(0, -0.06, 0.28);
    this.headGroup.add(mouth);

    // Ivory Fangs (Large upper and lower canine cones)
    [-0.08, 0.08].forEach((xOff) => {
      const upperFang = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.10, 6), this.teethMat);
      upperFang.position.set(xOff, -0.02, 0.36);
      upperFang.rotation.x = Math.PI;
      this.headGroup.add(upperFang);

      const lowerFang = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.10, 6), this.teethMat);
      lowerFang.position.set(xOff, -0.12, 0.34);
      this.headGroup.add(lowerFang);
    });

    // Primate Ears
    [-0.22, 0.22].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), this.charcoalMat);
      ear.scale.set(0.5, 1.0, 0.8);
      ear.position.set(side, 0.12, 0.04);
      this.headGroup.add(ear);
    });

    // Eyes: initial dark latex, fiercely glow red when enraged
    this.eyeMat = new THREE.MeshBasicMaterial({ color: 0x18110c });
    [-0.10, 0.10].forEach((xOff) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), this.eyeMat);
      eye.position.set(xOff, 0.12, 0.25);
      this.headGroup.add(eye);
    });

    // VITAL HITBOX: HEAD
    this._addHitbox(this.headGroup, 0.34, 'head', new THREE.Vector3(0, 0.08, 0.22));

    // 3. Quadrupedal Knuckle-Running Limbs: Thick Long Muscular Arms & Shorter Hind Legs
    this.limbs = {
      LF: this._createGorillaArm(-0.36, 0.34, true),
      RF: this._createGorillaArm(0.36, 0.34, false),
      LH: this._createGorillaLeg(-0.28, -0.34, true),
      RH: this._createGorillaLeg(0.28, -0.34, false),
    };
  }

  _buildHealthBar() {
    this.healthBarGroup = new THREE.Group();
    this.healthBarGroup.position.set(0, this.standHeight + 1.25, 0.25);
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

    // Header label: SILVERBACK GORILLA
    ctx.font = '900 28px "Impact", -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = this.isEnraged ? '#ef4444' : '#fef08a';
    ctx.fillText(this.isEnraged ? '🔥 ENRAGED GORILLA' : 'SILVERBACK GORILLA', 24, 20);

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

  _createGorillaArm(xOffset, zOffset, isLeft) {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(xOffset, 0.08, zOffset);
    this.torsoGroup.add(shoulderPivot);

    const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), this.charcoalMat);
    shoulderPivot.add(shoulderJoint);

    // Thick long muscular upper arm
    const upperLength = 0.46;
    const upperGeom = new THREE.CapsuleGeometry(0.14, upperLength, 8, 8);
    const upper = new THREE.Mesh(upperGeom, this.charcoalMat);
    upper.position.y = -upperLength * 0.5;
    shoulderPivot.add(upper);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.y = -upperLength;
    shoulderPivot.add(elbowPivot);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), this.charcoalMat);
    elbowPivot.add(elbowJoint);

    // Thick powerful forearm
    const lowerLength = 0.42;
    const lowerGeom = new THREE.CapsuleGeometry(0.12, lowerLength, 8, 8);
    const lower = new THREE.Mesh(lowerGeom, this.charcoalMat);
    lower.position.y = -lowerLength * 0.5;
    elbowPivot.add(lower);

    // Heavy clenched knuckle fist with knuckles resting on the ground
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), this.charcoalMat);
    fist.scale.set(1.15, 0.85, 1.3);
    fist.position.set(0, -lowerLength, 0.04);
    elbowPivot.add(fist);

    // 4 Glossy Black Knuckles
    [-0.07, -0.02, 0.03, 0.08].forEach((kOff) => {
      const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), this.clawMat);
      knuckle.position.set(kOff, -lowerLength - 0.06, 0.08);
      elbowPivot.add(knuckle);
    });

    return { hipPivot: shoulderPivot, kneePivot: elbowPivot, isFront: true, isLeft };
  }

  _createGorillaLeg(xOffset, zOffset, isLeft) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(xOffset, -0.10, zOffset);
    this.torsoGroup.add(hipPivot);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), this.charcoalMat);
    hipPivot.add(hipJoint);

    // Shorter squat hind thigh
    const upperLength = 0.32;
    const upperGeom = new THREE.CapsuleGeometry(0.13, upperLength, 6, 8);
    const upper = new THREE.Mesh(upperGeom, this.charcoalMat);
    upper.position.y = -upperLength * 0.5;
    hipPivot.add(upper);

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -upperLength;
    hipPivot.add(kneePivot);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), this.charcoalMat);
    kneePivot.add(kneeJoint);

    // Lower shin
    const lowerLength = 0.28;
    const lowerGeom = new THREE.CapsuleGeometry(0.11, lowerLength, 6, 8);
    const lower = new THREE.Mesh(lowerGeom, this.charcoalMat);
    lower.position.y = -lowerLength * 0.5;
    kneePivot.add(lower);

    // Wide gripping primate foot
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), this.charcoalMat);
    foot.scale.set(1.1, 0.65, 1.4);
    foot.position.set(0, -lowerLength, 0.06);
    kneePivot.add(foot);

    return { hipPivot, kneePivot, isFront: false, isLeft };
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
      gorilla: this,
      boss: this,
    });
  }

  onShotFired() {}

  /**
   * Hit resolution on Gorilla:
   * - Solo: 12 HP (12 body hits or 5 vital head/heart hits)
   * - 2P: 18 HP | 3P: 24 HP
   * - Vital hit (head or heart) = 2.5 damage
   * - Body hit = 1.0 damage
   * - Points: 25 per non-fatal hit, 500 on killing blow
   * - Returns: { kind: 'gorilla', isFatal, isVital, damage, hp, maxHp, points, bonusText, color, position, isKilled, isWounded, sound }
   */
  pop(part = 'body') {
    if (!this.isAlive) return null;

    const isVital = part === 'head' || part === 'heart';
    const damage = isVital ? 2.5 : 1.0;
    this.hp = Math.max(0, this.hp - damage);
    this.health = this.hp;

    this.flinchTimer = 0.14;

    // Check enrage mode below 50% HP
    if (this.hp <= this.maxHp * 0.5 && !this.isEnraged) {
      this.isEnraged = true;
      this.speed = this.baseSpeed * 1.25;
      if (this.eyeMat) this.eyeMat.color.setHex(0xff1111);
      sound.playGorillaChestBeat();
      sound.playGorillaRoar();
    } else {
      sound.playGorillaRoar();
    }

    this.torsoGroup.position.z -= 0.08;
    this.dodgeDir = Math.random() < 0.5 ? -1 : 1;
    this.dodgeVelX = this.dodgeDir * 4.2;
    this.jukeTargetX = THREE.MathUtils.clamp(
      this.group.position.x + this.dodgeDir * (2.0 + Math.random() * 1.2),
      -3.3,
      3.3
    );
    this.headGroup.rotation.x = 0.32;
    this._updateHealthBar();

    const isFatal = this.hp <= 0.01;
    if (isFatal) {
      this.isAlive = false;
      if (this.healthBarGroup) this.healthBarGroup.visible = false;
      return {
        kind: 'gorilla',
        isFatal: true,
        isKilled: true,
        isWounded: false,
        isVital,
        damage,
        hp: 0,
        maxHp: this.maxHp,
        points: 500,
        isBonus: true,
        bonusText: 'GORILLA SLAIN! +500',
        position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight + 0.2, 0)),
        color: 0x18181b,
        sound: 'gorilla_slain',
      };
    }

    const hpLeft = Math.max(1, Math.ceil(this.hp));
    const bonusText = isVital
      ? `GORILLA VITAL HIT! -2.5 HP (+25)`
      : `GORILLA HIT! (${hpLeft}/${this.maxHp} HP) (+25)`;

    return {
      kind: 'gorilla',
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
      color: 0x27272a,
      sound: 'gorilla_flinch',
    };
  }

  update(dt) {
    if (!this.isAlive) return;

    // 1. Check if counter reached (z >= -2.1)
    if (this.group.position.z >= -2.1) {
      this.hasReachedCounter = true;
      this.rearingProgress = Math.min(1.0, this.rearingProgress + dt * 3.5);
      this.torsoGroup.rotation.x = THREE.MathUtils.lerp(0.2, -Math.PI * 0.35, this.rearingProgress);
      this.torsoGroup.position.y = this.standHeight + this.rearingProgress * 0.45;

      const t = Date.now() * 0.015;
      this.limbs.LF.hipPivot.rotation.x = -1.2 + Math.sin(t * 1.5) * 0.6;
      this.limbs.RF.hipPivot.rotation.x = -1.2 + Math.cos(t * 1.5) * 0.6;
      this.headGroup.rotation.x = 0.35 + Math.sin(t * 1.5) * 0.15;
      return;
    }

    // 2. Fierce 0.8s Chest-Pounding Intro (beating fists against chest)
    if (this.introTimer > 0) {
      this.introTimer -= dt;
      this.torsoGroup.rotation.x = -0.22;
      this.torsoGroup.position.y = this.standHeight + 0.22;
      const beatCycle = (0.8 - Math.max(0, this.introTimer)) * 28.0;
      this.limbs.LF.hipPivot.rotation.x = -1.4 + Math.sin(beatCycle) * 0.65;
      this.limbs.LF.hipPivot.rotation.y = 0.55 - Math.sin(beatCycle) * 0.35;
      this.limbs.RF.hipPivot.rotation.x = -1.4 + Math.sin(beatCycle + Math.PI) * 0.65;
      this.limbs.RF.hipPivot.rotation.y = -0.55 + Math.sin(beatCycle + Math.PI) * 0.35;
      this.headGroup.rotation.x = 0.25 + Math.sin(beatCycle) * 0.12;
      return;
    }

    // 3. Flinch handling: brief stagger + sharp lateral dodge while advancing
    if (this.flinchTimer > 0) {
      this.flinchTimer -= dt;
      this.torsoGroup.rotation.z = Math.sin(this.flinchTimer * 40.0) * 0.15;
      this.torsoGroup.position.y = this.standHeight + Math.sin(this.flinchTimer * 30.0) * 0.08;
      this.group.position.x = THREE.MathUtils.clamp(
        this.group.position.x + this.dodgeVelX * dt,
        -3.5,
        3.5
      );
      this.dodgeVelX *= Math.pow(0.08, dt);
      this.group.position.z += this.speed * 0.78 * dt;
      return;
    }

    // 4. Aggressive Diagonal Knuckle-Vaults & Erratic Jukes toward z = -2.1
    this.weaveTime += dt;
    this.jukeTimer -= dt;
    if (this.jukeTimer <= 0) {
      this.jukeTimer = this.isEnraged ? 0.55 + Math.random() * 0.4 : 0.8 + Math.random() * 0.5;
      const side = this.group.position.x >= 0 ? -1 : 1;
      this.jukeTargetX = side * (1.8 + Math.random() * 1.5);
    }

    const prevX = this.group.position.x;
    const jukeLerp = this.isEnraged ? 4.8 : 3.5;
    const desiredX = THREE.MathUtils.clamp(
      this.jukeTargetX + Math.sin(this.weaveTime * 3.8) * 0.75,
      -3.5,
      3.5
    );
    this.group.position.x = THREE.MathUtils.lerp(prevX, desiredX, Math.min(1, dt * jukeLerp));
    if (Math.abs(this.dodgeVelX) > 0.05) {
      this.group.position.x = THREE.MathUtils.clamp(
        this.group.position.x + this.dodgeVelX * dt,
        -3.5,
        3.5
      );
      this.dodgeVelX *= Math.pow(0.08, dt);
    }
    const latVel = (this.group.position.x - prevX) / Math.max(dt, 0.001);
    this.torsoGroup.rotation.z = THREE.MathUtils.clamp(-latVel * 0.07, -0.28, 0.28);
    this.group.rotation.y = THREE.MathUtils.clamp(latVel * 0.09, -0.45, 0.45);

    const surgeSpeed = (this.isEnraged ? 1.28 : 1.0) * (2.75 + Math.sin(this.weaveTime * 4.0) * 0.6);
    this.group.position.z += surgeSpeed * dt;

    const gallopFreq = this.isEnraged ? 3.2 : 2.6;
    this.gallopCycle = (this.gallopCycle + dt * gallopFreq) % 1.0;

    // High agile knuckle-vault leaps (+0.68m vertical arc)
    const leap = Math.sin(this.gallopCycle * Math.PI) * 0.68;
    this.torsoGroup.position.y = this.standHeight + leap;
    this.torsoGroup.rotation.x = 0.22 + Math.sin(this.gallopCycle * Math.PI * 2.0) * 0.16;

    const phaseF = this.gallopCycle;
    const phaseH = (this.gallopCycle + 0.38) % 1.0;

    this.limbs.LF.hipPivot.rotation.x = Math.sin(phaseF * Math.PI * 2.0) * 0.65;
    this.limbs.RF.hipPivot.rotation.x = Math.sin(phaseF * Math.PI * 2.0 + 0.5) * 0.65;
    this.limbs.LH.hipPivot.rotation.x = Math.sin(phaseH * Math.PI * 2.0) * 0.55;
    this.limbs.RH.hipPivot.rotation.x = Math.sin(phaseH * Math.PI * 2.0 + 0.5) * 0.55;

    this.limbs.LF.kneePivot.rotation.x = Math.max(0, -Math.sin(phaseF * Math.PI * 2.0) * 0.5);
    this.limbs.RF.kneePivot.rotation.x = Math.max(0, -Math.sin(phaseF * Math.PI * 2.0 + 0.5) * 0.5);
    this.limbs.LH.kneePivot.rotation.x = Math.max(0, Math.sin(phaseH * Math.PI * 2.0) * 0.5);
    this.limbs.RH.kneePivot.rotation.x = Math.max(0, Math.sin(phaseH * Math.PI * 2.0 + 0.5) * 0.5);

    this.neckGroup.rotation.x = -0.1 + Math.sin(this.gallopCycle * Math.PI * 2.0) * 0.15;
    this.headGroup.rotation.x = 0.1 - Math.sin(this.gallopCycle * Math.PI * 2.0) * 0.12;
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * BalloonYeti: Boss Alpine Yeti Attack at end of Round 3 (Snowy Mountains)
 * Towering bipedal snow-white & icy pale-blue silhouette (taller & wider than bear)
 * Shaggy balloon shoulder tufts, frosty-blue face with snarling white fangs, huge swinging arms.
 * Heavy stomping bipedal charge toward z = -2.1
 * Enrages below 50% HP (glowing red eyes, +25% speed, echoing alpine howl)
 */
export class BalloonYeti {
  constructor({ position = new THREE.Vector3(0, 0, -14.5), playerCount = 1 } = {}) {
    this.kind = 'yeti';
    this.isBuck = false;
    this.isAlive = true;
    this.hasReachedCounter = false;

    // Health: scales with player count (1: 12, 2: 18, 3: 24)
    this.playerCount = Math.max(1, Math.min(3, playerCount));
    this.maxHp = this.playerCount === 1 ? 12.0 : this.playerCount === 2 ? 18.0 : 24.0;
    this.hp = this.maxHp;
    this.health = this.hp;
    this.maxHealth = this.maxHp;

    // Movement & Heavy Stride
    this.baseSpeed = 2.45;
    this.speed = this.baseSpeed;
    this.gallopCycle = 0;
    this.flinchTimer = 0;
    this.rearingProgress = 0;
    this.baseX = position.x || 0;
    this.weaveTime = Math.random() * Math.PI * 2;
    this.jukeTimer = 0.85 + Math.random() * 0.5;
    this.jukeTargetX = (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random() * 1.4);
    this.dodgeVelX = 0;
    this.dodgeDir = 1;
    this.isEnraged = false;

    // Materials: Fast glossy MeshPhongMaterial
    this.snowMat = new THREE.MeshPhongMaterial({
      color: 0xf8fafc, // snow-white glossy latex
      shininess: 105,
      specular: 0x666666,
    });

    this.iceTuftMat = new THREE.MeshPhongMaterial({
      color: 0xe0f2fe, // icy pale-blue shaggy tufts
      shininess: 105,
      specular: 0x666666,
    });

    this.frostFaceMat = new THREE.MeshPhongMaterial({
      color: 0x7dd3fc, // frosty-blue face
      shininess: 105,
      specular: 0x666666,
    });

    this.mouthMat = new THREE.MeshPhongMaterial({
      color: 0x0f172a, // cavernous dark blue mouth
      shininess: 105,
      specular: 0x666666,
    });

    this.teethMat = new THREE.MeshPhongMaterial({
      color: 0xffffff, // snarling white ivory fangs
      shininess: 105,
      specular: 0x666666,
    });

    this.clawMat = new THREE.MeshPhongMaterial({
      color: 0x38bdf8, // icy blue claws
      shininess: 105,
      specular: 0x666666,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);

    // Lightweight flat dark blob shadow at y = 0.02
    const shadowGeom = new THREE.CircleGeometry(0.55, 10);
    shadowGeom.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.40,
      depthWrite: false,
    });
    this.blobShadow = new THREE.Mesh(shadowGeom, shadowMat);
    this.blobShadow.position.set(0, 0.02, 0);
    this.group.add(this.blobShadow);

    // Towering Bipedal Stance Height (1.25m, significantly taller than bear)
    this.standHeight = 1.25;
    this.torsoGroup = new THREE.Group();
    this.torsoGroup.position.y = this.standHeight;
    this.group.add(this.torsoGroup);

    this.hitboxes = [];

    this._buildModel();
    this._buildHealthBar();
  }

  _buildModel() {
    // 1. Towering Upright Bipedal Torso (Taller & wider than bear)
    const torsoGeom = new THREE.CapsuleGeometry(0.46, 0.88, 10, 14);
    this.torsoMesh = new THREE.Mesh(torsoGeom, this.snowMat);
    this.torsoGroup.add(this.torsoMesh);

    // Shaggy Balloon Shoulder Tufts (Clusters of icy pale-blue & snow latex spheres)
    const tuftCoords = [
      // Left shoulder tufts
      [-0.42, 0.36, 0.12, 0.22],
      [-0.46, 0.24, -0.08, 0.19],
      [-0.38, 0.42, -0.04, 0.18],
      // Right shoulder tufts
      [0.42, 0.36, 0.12, 0.22],
      [0.46, 0.24, -0.08, 0.19],
      [0.38, 0.42, -0.04, 0.18],
      // Upper back shaggy tufts
      [0.0, 0.38, -0.28, 0.24],
      [-0.18, 0.28, -0.26, 0.20],
      [0.18, 0.28, -0.26, 0.20],
    ];

    tuftCoords.forEach(([x, y, z, r], i) => {
      const mat = i % 2 === 0 ? this.iceTuftMat : this.snowMat;
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), mat);
      tuft.position.set(x, y, z);
      this.torsoGroup.add(tuft);
    });

    // Broad Snow Chest
    [-0.20, 0.20].forEach((xOff) => {
      const chestPec = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 10), this.snowMat);
      chestPec.scale.set(1.1, 0.9, 0.95);
      chestPec.position.set(xOff, 0.18, 0.26);
      this.torsoGroup.add(chestPec);
    });

    // VITAL HITBOX: HEART (Broad Upper Torso / Chest)
    this._addHitbox(this.torsoGroup, 0.38, 'heart', new THREE.Vector3(0, 0.15, 0.28));

    // BODY HITBOXES: Upper Shoulders, Mid-Belly, and Pelvis
    this._addHitbox(this.torsoGroup, 0.46, 'body', new THREE.Vector3(0, 0.32, 0.04));
    this._addHitbox(this.torsoGroup, 0.44, 'body', new THREE.Vector3(0, -0.05, 0.0));
    this._addHitbox(this.torsoGroup, 0.40, 'body', new THREE.Vector3(0, -0.38, 0.0));

    // 2. Neck & Frosty Roaring Yeti Head
    this.neckGroup = new THREE.Group();
    this.neckGroup.position.set(0, 0.46, 0.12);
    this.torsoGroup.add(this.neckGroup);

    const neckGeom = new THREE.CapsuleGeometry(0.28, 0.24, 8, 10);
    const neck = new THREE.Mesh(neckGeom, this.snowMat);
    this.neckGroup.add(neck);

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.22, 0.14);
    this.neckGroup.add(this.headGroup);

    // Large Snow-Covered Yeti Skull
    const skullGeom = new THREE.SphereGeometry(0.32, 12, 12);
    skullGeom.scale(1.1, 1.15, 1.2);
    const skull = new THREE.Mesh(skullGeom, this.snowMat);
    this.headGroup.add(skull);

    // Frosty-Blue Face Mask
    const faceGeom = new THREE.CapsuleGeometry(0.18, 0.26, 8, 10);
    faceGeom.rotateX(Math.PI / 2);
    const face = new THREE.Mesh(faceGeom, this.frostFaceMat);
    face.position.set(0, -0.02, 0.24);
    this.headGroup.add(face);

    // Snarling Mouth & Ivory Fangs
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), this.mouthMat);
    mouth.position.set(0, -0.08, 0.28);
    this.headGroup.add(mouth);

    // Prominent Upper and Lower White Ivory Fangs
    [-0.09, 0.09].forEach((xOff) => {
      const upperFang = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.12, 6), this.teethMat);
      upperFang.position.set(xOff, -0.02, 0.38);
      upperFang.rotation.x = Math.PI;
      this.headGroup.add(upperFang);

      const lowerFang = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.12, 6), this.teethMat);
      lowerFang.position.set(xOff, -0.15, 0.35);
      this.headGroup.add(lowerFang);
    });

    // Frosty Pointed Ears
    [-0.26, 0.26].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), this.frostFaceMat);
      ear.position.set(side, 0.22, -0.04);
      ear.rotation.z = side * -0.55;
      this.headGroup.add(ear);
    });

    // Eyes: Frost-blue, fiercely glow red when enraged
    this.eyeMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
    [-0.12, 0.12].forEach((xOff) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), this.eyeMat);
      eye.position.set(xOff, 0.12, 0.28);
      this.headGroup.add(eye);
    });

    // VITAL HITBOX: HEAD
    this._addHitbox(this.headGroup, 0.36, 'head', new THREE.Vector3(0, 0.06, 0.22));

    // 3. Huge Swinging Arms and Heavy Bipedal Legs
    this.limbs = {
      LA: this._createYetiArm(-0.46, 0.32, true),
      RA: this._createYetiArm(0.46, 0.32, false),
      LL: this._createYetiLeg(-0.28, -0.44, true),
      RL: this._createYetiLeg(0.28, -0.44, false),
    };
  }

  _buildHealthBar() {
    this.healthBarGroup = new THREE.Group();
    this.healthBarGroup.position.set(0, this.standHeight + 1.45, 0.25);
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

    // Header label: ALPINE YETI
    ctx.font = '900 28px "Impact", -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = this.isEnraged ? '#ef4444' : '#fef08a';
    ctx.fillText(this.isEnraged ? '🔥 ENRAGED YETI' : 'ALPINE YETI', 24, 20);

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

  _createYetiArm(xOffset, zOffset, isLeft) {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(xOffset, 0.28, zOffset);
    this.torsoGroup.add(shoulderPivot);

    const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), this.snowMat);
    shoulderPivot.add(shoulderJoint);

    // Huge long muscular upper arm
    const upperLength = 0.52;
    const upperGeom = new THREE.CapsuleGeometry(0.15, upperLength, 8, 8);
    const upper = new THREE.Mesh(upperGeom, this.snowMat);
    upper.position.y = -upperLength * 0.5;
    shoulderPivot.add(upper);

    // Elbow shaggy tuft
    const elbowTuft = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), this.iceTuftMat);
    elbowTuft.position.set(0, -upperLength * 0.7, -0.06);
    shoulderPivot.add(elbowTuft);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.y = -upperLength;
    shoulderPivot.add(elbowPivot);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), this.snowMat);
    elbowPivot.add(elbowJoint);

    // Forearm
    const lowerLength = 0.48;
    const lowerGeom = new THREE.CapsuleGeometry(0.13, lowerLength, 8, 8);
    const lower = new THREE.Mesh(lowerGeom, this.snowMat);
    lower.position.y = -lowerLength * 0.5;
    elbowPivot.add(lower);

    // Massive yeti hand with sharp icy claws
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), this.frostFaceMat);
    hand.scale.set(1.2, 0.75, 1.35);
    hand.position.set(0, -lowerLength, 0.05);
    elbowPivot.add(hand);

    // 4 Sharp Icy Claws
    [-0.08, -0.03, 0.03, 0.08].forEach((cOff) => {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.11, 5), this.clawMat);
      claw.position.set(cOff, -lowerLength - 0.06, 0.14);
      claw.rotation.x = Math.PI * 0.65;
      elbowPivot.add(claw);
    });

    return { hipPivot: shoulderPivot, kneePivot: elbowPivot, isFront: true, isLeft };
  }

  _createYetiLeg(xOffset, zOffset, isLeft) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(xOffset, -0.40, zOffset);
    this.torsoGroup.add(hipPivot);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), this.snowMat);
    hipPivot.add(hipJoint);

    // Heavy thick bipedal thigh
    const upperLength = 0.48;
    const upperGeom = new THREE.CapsuleGeometry(0.16, upperLength, 8, 8);
    const upper = new THREE.Mesh(upperGeom, this.snowMat);
    upper.position.y = -upperLength * 0.5;
    hipPivot.add(upper);

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -upperLength;
    hipPivot.add(kneePivot);

    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), this.snowMat);
    kneePivot.add(kneeJoint);

    // Lower stomping shin
    const lowerLength = 0.44;
    const lowerGeom = new THREE.CapsuleGeometry(0.14, lowerLength, 8, 8);
    const lower = new THREE.Mesh(lowerGeom, this.snowMat);
    lower.position.y = -lowerLength * 0.5;
    kneePivot.add(lower);

    // Heavy stomping snowfoot with icy claws
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), this.frostFaceMat);
    foot.scale.set(1.2, 0.7, 1.6);
    foot.position.set(0, -lowerLength, 0.10);
    kneePivot.add(foot);

    [-0.07, 0, 0.07].forEach((tOff) => {
      const toeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 5), this.clawMat);
      toeClaw.position.set(tOff, -lowerLength - 0.04, 0.22);
      toeClaw.rotation.x = Math.PI * 0.5;
      kneePivot.add(toeClaw);
    });

    return { hipPivot, kneePivot, isFront: false, isLeft };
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
      yeti: this,
      boss: this,
    });
  }

  onShotFired() {}

  /**
   * Hit resolution on Yeti:
   * - Solo: 12 HP (12 body hits or 5 vital head/heart hits)
   * - 2P: 18 HP | 3P: 24 HP
   * - Vital hit (head or heart) = 2.5 damage
   * - Body hit = 1.0 damage
   * - Points: 25 per non-fatal hit, 500 on killing blow
   * - Returns: { kind: 'yeti', isFatal, isVital, damage, hp, maxHp, points, bonusText, color, position, isKilled, isWounded, sound }
   */
  pop(part = 'body') {
    if (!this.isAlive) return null;

    const isVital = part === 'head' || part === 'heart';
    const damage = isVital ? 2.5 : 1.0;
    this.hp = Math.max(0, this.hp - damage);
    this.health = this.hp;

    this.flinchTimer = 0.14;

    // Check enrage mode below 50% HP
    if (this.hp <= this.maxHp * 0.5 && !this.isEnraged) {
      this.isEnraged = true;
      this.speed = this.baseSpeed * 1.25;
      if (this.eyeMat) this.eyeMat.color.setHex(0xff1111);
      sound.playYetiRoar();
    } else {
      sound.playYetiRoar();
    }

    this.torsoGroup.position.z -= 0.08;
    this.dodgeDir = Math.random() < 0.5 ? -1 : 1;
    this.dodgeVelX = this.dodgeDir * 4.0;
    this.jukeTargetX = THREE.MathUtils.clamp(
      this.group.position.x + this.dodgeDir * (1.9 + Math.random() * 1.3),
      -3.3,
      3.3
    );
    this.headGroup.rotation.x = 0.3;
    this._updateHealthBar();

    const isFatal = this.hp <= 0.01;
    if (isFatal) {
      this.isAlive = false;
      if (this.healthBarGroup) this.healthBarGroup.visible = false;
      return {
        kind: 'yeti',
        isFatal: true,
        isKilled: true,
        isWounded: false,
        isVital,
        damage,
        hp: 0,
        maxHp: this.maxHp,
        points: 500,
        isBonus: true,
        bonusText: 'YETI SLAIN! +500',
        position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight + 0.2, 0)),
        color: 0xf8fafc,
        sound: 'yeti_slain',
      };
    }

    const hpLeft = Math.max(1, Math.ceil(this.hp));
    const bonusText = isVital
      ? `YETI VITAL HIT! -2.5 HP (+25)`
      : `YETI HIT! (${hpLeft}/${this.maxHp} HP) (+25)`;

    return {
      kind: 'yeti',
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
      color: 0xe0f2fe,
      sound: 'yeti_flinch',
    };
  }

  update(dt) {
    if (!this.isAlive) return;

    // 1. Check if counter reached (z >= -2.1)
    if (this.group.position.z >= -2.1) {
      this.hasReachedCounter = true;
      this.rearingProgress = Math.min(1.0, this.rearingProgress + dt * 3.5);
      this.torsoGroup.rotation.x = THREE.MathUtils.lerp(0.0, -Math.PI * 0.35, this.rearingProgress);
      this.torsoGroup.position.y = this.standHeight + this.rearingProgress * 0.45;

      // Slam both huge arms downward
      const t = Date.now() * 0.015;
      this.limbs.LA.hipPivot.rotation.x = -1.5 + Math.sin(t * 1.8) * 0.8;
      this.limbs.RA.hipPivot.rotation.x = -1.5 + Math.sin(t * 1.8) * 0.8;
      this.headGroup.rotation.x = 0.35 + Math.sin(t * 1.5) * 0.15;
      return;
    }

    // 2. Flinch handling: brief stagger + sharp lateral dodge while advancing
    if (this.flinchTimer > 0) {
      this.flinchTimer -= dt;
      this.torsoGroup.rotation.z = Math.sin(this.flinchTimer * 40.0) * 0.15;
      this.torsoGroup.position.y = this.standHeight + Math.sin(this.flinchTimer * 30.0) * 0.08;
      this.group.position.x = THREE.MathUtils.clamp(
        this.group.position.x + this.dodgeVelX * dt,
        -3.5,
        3.5
      );
      this.dodgeVelX *= Math.pow(0.08, dt);
      this.group.position.z += this.speed * 0.78 * dt;
      return;
    }

    // 3. Towering Bipedal Leaping Bounds & Unpredictable Alpine Zig-Zags
    this.weaveTime += dt;
    this.jukeTimer -= dt;
    if (this.jukeTimer <= 0) {
      this.jukeTimer = this.isEnraged ? 0.65 + Math.random() * 0.4 : 0.95 + Math.random() * 0.5;
      const side = this.group.position.x >= 0 ? -1 : 1;
      this.jukeTargetX = side * (1.7 + Math.random() * 1.6);
    }

    const prevX = this.group.position.x;
    const jukeLerp = this.isEnraged ? 4.2 : 3.2;
    const desiredX = THREE.MathUtils.clamp(
      this.jukeTargetX + Math.sin(this.weaveTime * 3.0) * 0.7,
      -3.5,
      3.5
    );
    this.group.position.x = THREE.MathUtils.lerp(prevX, desiredX, Math.min(1, dt * jukeLerp));
    if (Math.abs(this.dodgeVelX) > 0.05) {
      this.group.position.x = THREE.MathUtils.clamp(
        this.group.position.x + this.dodgeVelX * dt,
        -3.5,
        3.5
      );
      this.dodgeVelX *= Math.pow(0.08, dt);
    }
    const latVel = (this.group.position.x - prevX) / Math.max(dt, 0.001);
    this.torsoGroup.rotation.z = THREE.MathUtils.clamp(-latVel * 0.06, -0.25, 0.25);
    this.group.rotation.y = THREE.MathUtils.clamp(latVel * 0.08, -0.4, 0.4);

    const surgeSpeed = (this.isEnraged ? 1.25 : 1.0) * (2.65 + Math.sin(this.weaveTime * 3.2) * 0.55);
    this.group.position.z += surgeSpeed * dt;

    const stompFreq = this.isEnraged ? 2.7 : 2.2;
    this.gallopCycle = (this.gallopCycle + dt * stompFreq) % 1.0;

    // Huge leaping alpine bounds (+0.82m vertical leap)
    const stompBob = Math.abs(Math.sin(this.gallopCycle * Math.PI)) * 0.82;
    this.torsoGroup.position.y = this.standHeight + stompBob;
    this.torsoGroup.rotation.x = -0.05 + Math.sin(this.gallopCycle * Math.PI * 2.0) * 0.14;

    // Stomping legs (bipedal alternating)
    const legPhase = this.gallopCycle * Math.PI * 2.0;
    this.limbs.LL.hipPivot.rotation.x = Math.sin(legPhase) * 0.65;
    this.limbs.RL.hipPivot.rotation.x = -Math.sin(legPhase) * 0.65;

    this.limbs.LL.kneePivot.rotation.x = Math.max(0, -Math.sin(legPhase) * 0.55);
    this.limbs.RL.kneePivot.rotation.x = Math.max(0, Math.sin(legPhase) * 0.55);

    // Huge swinging arms: swinging wide and menacingly in counter-phase with stomping legs
    this.limbs.LA.hipPivot.rotation.x = -Math.sin(legPhase) * 0.85;
    this.limbs.RA.hipPivot.rotation.x = Math.sin(legPhase) * 0.85;
    this.limbs.LA.hipPivot.rotation.z = 0.2 + Math.abs(Math.sin(legPhase)) * 0.15;
    this.limbs.RA.hipPivot.rotation.z = -0.2 - Math.abs(Math.sin(legPhase)) * 0.15;

    this.neckGroup.rotation.x = Math.sin(legPhase) * 0.12;
    this.headGroup.rotation.x = -Math.sin(legPhase) * 0.10;
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}
