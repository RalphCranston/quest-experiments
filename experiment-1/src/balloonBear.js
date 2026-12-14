import * as THREE from 'three';
import { sound } from './audio.js';
import { cloneModel } from './assets.js';
import { getGroundHeight } from './balloonForest.js';

// Shared GPU geometries & materials (zero per-spawn allocation/leak)
const SHARED_BEAR_SHADOW_GEOM = new THREE.CircleGeometry(0.55, 12);
SHARED_BEAR_SHADOW_GEOM.rotateX(-Math.PI / 2);
const SHARED_BEAR_SHADOW_MAT = new THREE.MeshBasicMaterial({
  color: 0x000000,
  transparent: true,
  opacity: 0.38,
  depthWrite: false,
});
const SHARED_BEAR_HIT_MAT = new THREE.MeshBasicMaterial({
  transparent: true,
  opacity: 0,
  depthWrite: false,
  colorWrite: false,
});
const SHARED_BEAR_HEART_GEOM = new THREE.SphereGeometry(0.26, 6, 6);
const SHARED_BEAR_HEAD_GEOM = new THREE.SphereGeometry(0.32, 6, 6);
const SHARED_BEAR_BODY_GEOM = new THREE.CapsuleGeometry(0.42, 0.75, 4, 6);
SHARED_BEAR_BODY_GEOM.rotateX(Math.PI / 2);
const SHARED_BEAR_FLANK_GEOM = new THREE.SphereGeometry(0.44, 6, 6);

/**
 * BalloonBear: Boss Grizzly Bear Attack
 * - Uses Blender-sculpted bear.glb with articulated node hierarchy
 * - Articulated JawPivot roaring open/shut, glowing red EyeL/EyeR below 50% HP
 * - Heavy charging limbs with dynamic serpentine jukes + hit-triggered lateral dodge + bounding leaps
 * - Scaled HP: 12 (Solo) / 18 (2P) / 24 (3P)
 * - Vital hitboxes ('head', 'heart') and body hitboxes
 * - Floating health bar above bear's head
 * - Triggers hasReachedCounter = true at z >= -2.2
 */
export class BalloonBear {
  constructor({ position = new THREE.Vector3(0, 0, -15.5), playerCount = 1 } = {}) {
    this.kind = 'bear';
    this.isBuck = false;
    this.isAlive = true;
    this.hasReachedCounter = false;

    // HP scales with player count (1P: 12, 2P: 18, 3P: 24)
    this.playerCount = Math.max(1, Math.min(3, playerCount));
    this.maxHp = this.playerCount === 1 ? 12.0 : this.playerCount === 2 ? 18.0 : 24.0;
    this.hp = this.maxHp;
    this.health = this.hp;
    this.maxHealth = this.maxHp;

    // Speeds & motion
    this.baseSpeed = 2.45;
    this.speed = this.baseSpeed;
    this.gallopCycle = 0;
    this.weaveTime = Math.random() * Math.PI * 2;
    this.flinchTimer = 0;

    // Lateral serpentine juke & dodge
    this.targetLaneX = position.x || 0;
    this.dodgeVelX = 0;
    this.isEnraged = false;

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.position.y = getGroundHeight(position.x, position.z);

    // Flat blob shadow (shared CircleGeometry, zero MeshPhysicalMaterial invariant)
    this.blobShadow = new THREE.Mesh(SHARED_BEAR_SHADOW_GEOM, SHARED_BEAR_SHADOW_MAT);
    this.blobShadow.position.set(0, 0.02, 0);
    this.group.add(this.blobShadow);

    this.hitboxes = [];
    this._buildRiggedModel();
    this._buildHitboxes();
    this._buildHealthBar();
  }

  _buildRiggedModel() {
    const cloned = cloneModel('bear');

    if (cloned) {
      this.modelRoot = cloned;
      this.group.add(cloned);

      this.torso = cloned.getObjectByName('Torso') || cloned;
      this.neckPivot = cloned.getObjectByName('NeckPivot') || this.torso;
      this.headPivot = cloned.getObjectByName('HeadPivot') || this.neckPivot;
      this.jawPivot = cloned.getObjectByName('JawPivot');

      this.eyeL = cloned.getObjectByName('EyeL');
      this.eyeR = cloned.getObjectByName('EyeR');
      if (this.eyeL && this.eyeL.material) {
        this.eyeL.material = this.eyeL.material.clone();
      }
      if (this.eyeR && this.eyeR.material) {
        this.eyeR.material = this.eyeR.material.clone();
      }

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
    const bearMat = new THREE.MeshPhongMaterial({
      color: 0x241812,
      shininess: 105,
      specular: 0x555555,
    });

    this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 1.25), bearMat);
    this.torso.position.y = 0.95;
    this.group.add(this.torso);

    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.35, 0.65);
    this.torso.add(this.headPivot);

    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.55), bearMat);
    this.headPivot.add(headMesh);

    this.jawPivot = new THREE.Group();
    this.jawPivot.position.set(0, -0.15, 0.15);
    this.headPivot.add(this.jawPivot);
  }

  _buildHitboxes() {
    // 1. Vital Heart Hitbox (front brisket / chest)
    const heartMesh = new THREE.Mesh(SHARED_BEAR_HEART_GEOM, SHARED_BEAR_HIT_MAT);
    heartMesh.position.set(0, 0.92, 0.32);
    this.group.add(heartMesh);
    this.hitboxes.push({ mesh: heartMesh, radius: 0.26, part: 'heart', animal: this });

    // 2. Vital Head Hitbox
    const headHitMesh = new THREE.Mesh(SHARED_BEAR_HEAD_GEOM, SHARED_BEAR_HIT_MAT);
    headHitMesh.position.set(0, 1.22, 0.72);
    this.group.add(headHitMesh);
    this.hitboxes.push({ mesh: headHitMesh, radius: 0.32, part: 'head', animal: this });

    // 3. Body Hitboxes (upper shoulders & mid-belly)
    const bodyHitMesh = new THREE.Mesh(SHARED_BEAR_BODY_GEOM, SHARED_BEAR_HIT_MAT);
    bodyHitMesh.position.set(0, 0.95, 0.0);
    this.group.add(bodyHitMesh);
    this.hitboxes.push({ mesh: bodyHitMesh, radius: 0.48, part: 'body', animal: this });

    // 4. Rear flank hitbox
    const flankHitMesh = new THREE.Mesh(SHARED_BEAR_FLANK_GEOM, SHARED_BEAR_HIT_MAT);
    flankHitMesh.position.set(0, 0.92, -0.42);
    this.group.add(flankHitMesh);
    this.hitboxes.push({ mesh: flankHitMesh, radius: 0.44, part: 'body', animal: this });
  }

  _buildHealthBar() {
    this.hpBarGroup = new THREE.Group();
    this.hpBarGroup.position.set(0, 1.85, 0.25);
    this.group.add(this.hpBarGroup);

    this.bgMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    this.bgGeom = new THREE.PlaneGeometry(0.84, 0.09);
    const bgMesh = new THREE.Mesh(this.bgGeom, this.bgMat);
    this.hpBarGroup.add(bgMesh);

    this.fillMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    this.fillGeom = new THREE.PlaneGeometry(0.8, 0.065);
    this.fillMesh = new THREE.Mesh(this.fillGeom, this.fillMat);
    this.fillMesh.position.z = 0.005;
    this.hpBarGroup.add(this.fillMesh);
  }

  setHp(hp, maxHp) {
    this.hp = Math.max(0, hp);
    this.health = this.hp;
    if (maxHp) {
      this.maxHp = maxHp;
      this.maxHealth = maxHp;
    }
    this._updateHealthBar();
  }

  _updateHealthBar() {
    const pct = Math.max(0, Math.min(1.0, this.hp / this.maxHp));
    this.fillMesh.scale.x = pct;
    this.fillMesh.position.x = -(0.8 * (1.0 - pct)) * 0.5;

    if (pct > 0.5) {
      this.fillMat.color.setHex(0x4ade80); // Green
    } else if (pct > 0.25) {
      this.fillMat.color.setHex(0xfbbf24); // Yellow
    } else {
      this.fillMat.color.setHex(0xef4444); // Red
    }
  }

  pop(hitPart = 'body') {
    if (!this.isAlive) return null;

    const isVital = hitPart === 'head' || hitPart === 'heart';
    const damage = isVital ? 2.5 : 1.0;
    this.hp = Math.max(0, this.hp - damage);
    this.health = this.hp;
    this._updateHealthBar();

    // Sudden lateral juke dodge on hit!
    this.dodgeVelX = (Math.random() < 0.5 ? 1 : -1) * 3.6;
    this.flinchTimer = 0.16;

    // Check enrage state (< 50% HP): glowing red eyes & speed surge
    if (this.hp / this.maxHp <= 0.5 && !this.isEnraged) {
      this.isEnraged = true;
      this.speed = this.baseSpeed * 1.25;
      sound.playBearRoar();

      if (this.eyeL && this.eyeL.material) {
        this.eyeL.material.color.setHex(0xff0000);
      }
      if (this.eyeR && this.eyeR.material) {
        this.eyeR.material.color.setHex(0xff0000);
      }
    }

    const hitPos = this.group.position.clone();
    hitPos.y += 1.0;

    if (this.hp <= 0) {
      this.isAlive = false;
      return {
        points: 500,
        bonusText: isVital ? 'VITAL GRIZZLY HEAD/HEART KILL! +500' : 'GRIZZLY DEFEATED! +500',
        position: hitPos,
        color: 0xef4444,
        isKilled: true,
        isFatal: true,
        sound: 'bear_slain',
        kind: 'bear',
      };
    }

    return {
      points: 0,
      bonusText: isVital
        ? `VITAL BEAR SHOT! (HP ${Math.ceil(this.hp)}/${this.maxHp})`
        : `BEAR HIT! (HP ${Math.ceil(this.hp)}/${this.maxHp})`,
      position: hitPos,
      color: isVital ? 0xef4444 : 0xf97316,
      isKilled: false,
      isFatal: false,
      sound: 'bear_flinch',
      kind: 'bear',
    };
  }

  onShotFired() {}

  update(dt, animals = [], obstacles = []) {
    if (!this.isAlive) return;

    if (this.flinchTimer > 0) {
      this.flinchTimer -= dt;
    }

    this.gallopCycle += dt * (this.speed * 3.4);
    this.weaveTime += dt * 2.1;

    // Relentless forward charge toward the counter (z = -1.6)
    this.group.position.z += this.speed * dt;

    // Lateral serpentine juke
    const serpentineX = Math.sin(this.weaveTime) * 1.4;

    // Lateral dodge decay
    this.dodgeVelX = THREE.MathUtils.lerp(this.dodgeVelX, 0, dt * 5.0);

    this.group.position.x = THREE.MathUtils.lerp(
      this.group.position.x,
      this.targetLaneX + serpentineX + this.dodgeVelX,
      dt * 4.0
    );
    this.group.position.x = Math.max(-4.2, Math.min(4.2, this.group.position.x));

    // Bounding leap arc
    const groundY = getGroundHeight(this.group.position.x, this.group.position.z);
    const leap = Math.abs(Math.sin(this.gallopCycle)) * 0.22;
    this.group.position.y = groundY + leap;

    // Check counter breach: reached gallery at z >= -2.2!
    if (this.group.position.z >= -2.2) {
      this.hasReachedCounter = true;
    }

    // Heavy charging limbs animation
    const swing1 = Math.sin(this.gallopCycle) * 0.45;
    const swing2 = Math.sin(this.gallopCycle + Math.PI) * 0.45;

    if (this.legLF) this.legLF.rotation.x = swing1;
    if (this.legRH) this.legRH.rotation.x = swing1;
    if (this.legRF) this.legRF.rotation.x = swing2;
    if (this.legLH) this.legLH.rotation.x = swing2;

    if (this.kneeLF) this.kneeLF.rotation.x = Math.max(0, -swing1) * 0.6;
    if (this.kneeRH) this.kneeRH.rotation.x = Math.max(0, -swing1) * 0.6;
    if (this.kneeRF) this.kneeRF.rotation.x = Math.max(0, -swing2) * 0.6;
    if (this.kneeLH) this.kneeLH.rotation.x = Math.max(0, -swing2) * 0.6;

    // Articulated Jaw roaring open and shut during charge & flinch
    if (this.jawPivot) {
      const roarOpen = this.flinchTimer > 0 || this.isEnraged ? 0.55 : Math.max(0, Math.sin(this.gallopCycle * 2.0)) * 0.38;
      this.jawPivot.rotation.x = THREE.MathUtils.lerp(this.jawPivot.rotation.x, roarOpen, 0.25);
    }
  }

  destroy(scene) {
    scene.remove(this.group);
    if (this.eyeL && this.eyeL.material) this.eyeL.material.dispose();
    if (this.eyeR && this.eyeR.material) this.eyeR.material.dispose();
    if (this.bgGeom) this.bgGeom.dispose();
    if (this.bgMat) this.bgMat.dispose();
    if (this.fillGeom) this.fillGeom.dispose();
    if (this.fillMat) this.fillMat.dispose();
  }
}

// Subclasses for compatibility
export class BalloonGorilla extends BalloonBear {}
export class BalloonYeti extends BalloonBear {}
