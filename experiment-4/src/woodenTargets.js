import * as THREE from 'three';
import { cloneModel } from './assets.js';
import { TRACK_LANES, HAWK_WIRE_LANES, HAWK_WIRE_Y, getStageFloorY } from './woodenStage.js';
import { sound } from './audio.js';

function zonePartFromName(pieceName) {
  if (pieceName === 'Piece_Antlers') return 'antlers';
  if (pieceName === 'Piece_Head') return 'head';
  if (pieceName === 'Piece_Heart') return 'heart';
  return 'body';
}

function buildFallbackCutoutGroup(specList, colorHex) {
  const root = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: colorHex });
  specList.forEach(([name, x, y, w, h]) => {
    const pieceGroup = new THREE.Group();
    pieceGroup.name = name;
    pieceGroup.position.set(x, y, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.028), mat);
    m.name = `${name}_mesh`;
    pieceGroup.add(m);
    root.add(pieceGroup);
  });
  return root;
}

/**
 * Shared base for Pre-Fractured Wooden Gallery Cutouts:
 * - Track Glider along 4 depth lanes (-4.8, -8.2, -12.0, -16.0) behind wooden pines
 * - Spring-loaded 90 deg Pop-Up behind wooden stumps, bushes, and logs
 * - Exact struck wood piece detachment + localized radial splinter shattering
 */
class WoodenCutoutTarget {
  constructor({
    kind,
    modelName,
    isBuck = false,
    isBonus = false,
    isGolden = false,
    maxHp = 1,
    speed = 2.4,
    mode = 'track', // 'track' | 'popup' | 'wire'
    position = null,
    dirX = 1,
    popupDuration = 3.6,
    yOffset = 0,
  }) {
    this.kind = kind;
    this.modelName = modelName;
    this.isBuck = isBuck;
    this.isBonus = isBonus;
    this.isGolden = Boolean(isGolden);
    this.maxHp = this.isGolden ? 2 : maxHp;
    this.hp = this.maxHp;
    this.isAlive = true;
    this.escaped = false;

    this.mode = mode; // 'track' | 'popup' | 'wire'
    this.dirX = dirX >= 0 ? 1 : -1;
    this.speed = this.isGolden ? Math.max(speed, 3.55) : speed;
    this.popupDuration = popupDuration;
    this.stateTimer = 0;
    this.pauseTimer = 0;
    this.didMidPause = false;
    this.isPoppingDown = false;
    this.goldenMats = [];
    this.goldLight = null;

    // Group Hierarchy: group -> trolley + hingePivot -> flipGroup -> cutoutRoot -> Piece_*
    this.group = new THREE.Group();
    const laneZ =
      position !== null
        ? position.z
        : this.mode === 'wire'
          ? HAWK_WIRE_LANES[Math.floor(Math.random() * HAWK_WIRE_LANES.length)]
          : TRACK_LANES[Math.floor(Math.random() * TRACK_LANES.length)];
    const startX =
      position !== null
        ? position.x
        : this.dirX > 0
          ? -7.3
          : 7.3;

    const initialY = this.mode === 'wire' ? (position?.y ?? HAWK_WIRE_Y - 0.56) : getStageFloorY(laneZ);
    this.baseWireY = initialY;
    this.group.position.set(startX, initialY, laneZ);

    if (this.mode === 'wire') {
      const hanger = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, Math.max(0.2, HAWK_WIRE_Y - initialY + 0.1), 6),
        new THREE.MeshPhongMaterial({ color: 0x26262a, shininess: 48 })
      );
      hanger.position.set(0, 0.35 + (HAWK_WIRE_Y - initialY) * 0.5, 0);
      this.group.add(hanger);
    } else {
      const trolley = cloneModel('trolley_hinge');
      if (trolley) {
        this.group.add(trolley);
      }
    }

    this.hingePivot = new THREE.Group();
    this.hingePivot.position.set(0, this.mode === 'wire' ? 0 : 0.04 + yOffset, 0);
    this.hingeAngle = this.mode === 'popup' ? -Math.PI * 0.5 : 0.0;
    this.hingeTarget = 0.0;
    this.hingeVel = this.mode === 'popup' ? 11.5 : 0.0;
    this.hingePivot.rotation.x = this.hingeAngle;
    this.group.add(this.hingePivot);

    this.flipGroup = new THREE.Group();
    this.flipGroup.scale.x =
      this.mode === 'track' || this.mode === 'wire'
        ? this.dirX
        : Math.random() < 0.5
          ? 1
          : -1;
    this.hingePivot.add(this.flipGroup);

    this.pieces = [];
    this.hitboxes = [];
    this._buildCutout();

    if (this.mode === 'popup') {
      sound.playHingePopup();
    }
  }

  _buildCutout() {
    let model = cloneModel(this.modelName);
    if (!model) {
      model = this._buildHeadlessFallback();
    }
    this.cutoutRoot = model;
    if (this.isGolden) {
      this._applyGoldenFinish(model);
    }
    this.flipGroup.add(model);

    // Register every fractured Piece_* sub-tree for hit-location raycasting & detachment
    model.children.forEach((child) => {
      if (child.name && child.name.startsWith('Piece_')) {
        const pieceObj = child;
        const part = zonePartFromName(pieceObj.name);
        const pieceEntry = {
          name: pieceObj.name,
          part,
          root: pieceObj,
          intact: true,
        };
        this.pieces.push(pieceEntry);

        pieceObj.traverse((sub) => {
          if (sub.isMesh) {
            this.hitboxes.push({
              mesh: sub,
              part,
              pieceName: pieceObj.name,
              pieceEntry,
              animal: this,
            });
          }
        });
      }
    });
  }

  _applyGoldenFinish(root) {
    root.traverse((sub) => {
      if (!sub.isMesh || !sub.material) return;
      const origList = Array.isArray(sub.material) ? sub.material : [sub.material];
      const nextList = origList.map((mat) => {
        const gMat = new THREE.MeshPhongMaterial({
          name: `${mat.name || 'Gold'}_Gold`,
          color: 0xffd700,
          emissive: 0x7c5800,
          emissiveIntensity: 0.55,
          shininess: 120,
          specular: 0xfff8c5,
          map: mat.map || null,
          alphaTest: mat.alphaTest || 0,
          side: THREE.DoubleSide,
        });
        this.goldenMats.push(gMat);
        return gMat;
      });
      sub.material = Array.isArray(sub.material) ? nextList : nextList[0];
    });

    this.goldLight = new THREE.PointLight(0xffd700, 1.4, 3.2);
    this.goldLight.position.set(0, 0.75, 0.35);
    this.hingePivot.add(this.goldLight);
  }

  _buildHeadlessFallback() {
    if (
      this.kind === 'squirrel' ||
      this.kind === 'rabbit' ||
      this.kind === 'marmot' ||
      this.kind === 'hawk' ||
      this.kind === 'monkey' ||
      this.kind === 'snake'
    ) {
      const thirdName =
        this.kind === 'squirrel' || this.kind === 'monkey' || this.kind === 'snake'
          ? 'Piece_Tail'
          : this.kind === 'hawk'
            ? 'Piece_Wing'
            : 'Piece_Hind';
      return buildFallbackCutoutGroup(
        [
          ['Piece_Head', 0.16, 0.30, 0.18, 0.18],
          ['Piece_Body', 0.0, 0.20, 0.24, 0.22],
          [thirdName, -0.16, 0.26, 0.16, 0.22],
        ],
        0x9c5a2d
      );
    }
    const base = [
      ['Piece_Head', 0.42, 0.94, 0.30, 0.28],
      ['Piece_Heart', 0.20, 0.58, 0.24, 0.24],
      ['Piece_Torso', -0.04, 0.64, 0.42, 0.34],
      ['Piece_Hind', -0.36, 0.64, 0.28, 0.34],
      ['Piece_Legs', -0.02, 0.24, 0.56, 0.44],
    ];
    if (this.kind === 'buck' || this.kind === 'ibex_male') {
      base.push(['Piece_Antlers', 0.40, 1.24, 0.36, 0.24]);
      base.push(['Piece_Neck', 0.30, 0.78, 0.20, 0.20]);
    } else if (this.kind === 'boar_male') {
      base.push(['Piece_Shoulder', 0.22, 0.78, 0.24, 0.20]);
    }
    return buildFallbackCutoutGroup(base, this.isBuck ? 0x7c4e29 : 0x8f6239);
  }

  _rebuildActiveHitboxes() {
    this.hitboxes = [];
    this.pieces.forEach((p) => {
      if (!p.intact) return;
      p.root.traverse((sub) => {
        if (sub.isMesh) {
          this.hitboxes.push({
            mesh: sub,
            part: p.part,
            pieceName: p.name,
            pieceEntry: p,
            animal: this,
          });
        }
      });
    });
  }

  _detachSinglePiece(pieceEntry, hitPoint, bulletDir, particles, power = 1.0) {
    if (!pieceEntry || !pieceEntry.intact) return;
    pieceEntry.intact = false;

    const worldPos = new THREE.Vector3();
    const worldQuat = new THREE.Quaternion();
    const worldScale = new THREE.Vector3();
    pieceEntry.root.updateMatrixWorld(true);
    pieceEntry.root.getWorldPosition(worldPos);
    pieceEntry.root.getWorldQuaternion(worldQuat);
    pieceEntry.root.getWorldScale(worldScale);

    const radial = worldPos.clone().sub(hitPoint);
    const dist = radial.length();
    if (dist > 0.001) radial.normalize();
    else radial.set((Math.random() - 0.5) * 0.6, 0.6, -0.4).normalize();

    const dir = bulletDir ? bulletDir.clone().normalize() : new THREE.Vector3(0, 0, -1);
    const proxBoost = Math.max(0.4, 1.35 - dist * 0.7);
    const vel = new THREE.Vector3(
      dir.x * 2.2 * power + radial.x * (2.6 + Math.random() * 1.8) * proxBoost,
      1.6 + Math.random() * 2.4 * power + Math.max(0, radial.y) * 1.4,
      dir.z * (2.8 + Math.random() * 1.6) * power + (Math.random() - 0.5) * 1.6
    );
    const spin = new THREE.Vector3(
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 12
    );

    if (particles && particles.spawnDetachedPiece) {
      particles.spawnDetachedPiece(pieceEntry.root, worldPos, worldQuat, worldScale, vel, spin);
    } else if (pieceEntry.root.parent) {
      pieceEntry.root.parent.remove(pieceEntry.root);
    }
  }

  _shatterAllRemaining(hitPoint, bulletDir, particles, power = 1.15) {
    this.pieces.forEach((p) => {
      if (p.intact) {
        this._detachSinglePiece(p, hitPoint, bulletDir, particles, power);
      }
    });
    this._rebuildActiveHitboxes();
  }

  /**
   * Localized hit handling — blasts struck piece or shatters entire wooden cutout
   */
  pop(hitPart = 'body', hitPoint = null, bulletDir = null, particles = null, pieceName = null) {
    if (!this.isAlive) return null;

    const worldHit = hitPoint ? hitPoint.clone() : this.group.position.clone().add(new THREE.Vector3(0, 0.65, 0));
    const dir = bulletDir ? bulletDir.clone().normalize() : new THREE.Vector3(0, 0, -1);

    // Find specific struck piece entry
    let struckEntry =
      (pieceName && this.pieces.find((p) => p.intact && p.name === pieceName)) ||
      this.pieces.find((p) => p.intact && p.part === hitPart) ||
      this.pieces.find((p) => p.intact);

    // 1. SMALL CRITTERS (Squirrel, Rabbit, Marmot, Hawk): 1st hit shatters entire cutout (+50 pts)
    if (this.isBonus) {
      this.hp = 0;
      this.isAlive = false;
      this._shatterAllRemaining(worldHit, dir, particles, 1.15);
      return {
        points: 50,
        bonusText: `${this.kind.toUpperCase()} SHATTER! +50`,
        position: worldHit,
        textColor: '#38bdf8',
        isKilled: true,
        isFatal: true,
        isBonus: true,
        sound: 'critter_shatter',
        kind: this.kind,
      };
    }

    // 2. FEMALE QUARRY (Doe / Female Ibex / Sow): 1st hit ANYWHERE shatters whole cutout (-150 pts penalty)
    if (!this.isBuck) {
      this.hp = 0;
      this.isAlive = false;
      this._shatterAllRemaining(worldHit, dir, particles, 1.25);
      const femaleLabel =
        this.kind === 'ibex_female'
          ? 'FEMALE IBEX PENALTY! -150'
          : this.kind === 'boar_female'
            ? 'SOW PENALTY! -150'
            : 'DOE PENALTY! -150';
      return {
        points: -150,
        bonusText: femaleLabel,
        position: worldHit,
        textColor: '#ef4444',
        isKilled: true,
        isFatal: true,
        sound: 'doe_shatter',
        isBuck: false,
        kind: this.kind,
      };
    }

    // 2b. ANTLERS / HORNS HIT ON MALE: Non-fatal! Blasts antlers cleanly with 0 HP damage
    if (hitPart === 'antlers' || pieceName === 'Piece_Antlers') {
      if (struckEntry) {
        this._detachSinglePiece(struckEntry, worldHit, dir, particles, 1.2);
        this._rebuildActiveHitboxes();
      }
      this.hingeVel = -4.2;
      if (this.mode === 'track') {
        this.speed = Math.max(this.speed, 3.8);
        this.pauseTimer = 0;
      }
      return {
        points: 0,
        bonusText: 'ANTLER CLIP! AIM HEAD/HEART!',
        position: worldHit,
        textColor: '#fde047',
        isKilled: false,
        isFatal: false,
        sound: 'wood_crack',
        isBuck: true,
        isGolden: this.isGolden,
        kind: this.kind,
      };
    }

    // 3. MALE VITALS (Buck / Male Ibex / Wild Boar Head or Heart): Instant full wood shatter!
    if (hitPart === 'head' || hitPart === 'heart') {
      this.hp = 0;
      this.isAlive = false;
      this._shatterAllRemaining(worldHit, dir, particles, 1.3);

      const isLongRange = this.group.position.z <= -11.5;
      const isFast = this.speed >= 4.0;
      if (this.isGolden) {
        const totalPts = isLongRange || isFast ? 600 : 500;
        return {
          points: totalPts,
          bonusText: `GOLDEN VITAL SHATTER! +${totalPts}`,
          position: worldHit,
          textColor: '#fde047',
          isKilled: true,
          isFatal: true,
          sound: 'gold_win',
          isBuck: true,
          isGolden: true,
          kind: this.kind,
        };
      }

      const bonus = isLongRange || isFast ? 50 : 0;
      const totalPts = 150 + bonus;

      let msg = hitPart === 'heart' ? 'VITAL HEART SHATTER!' : 'VITAL HEAD SHATTER!';
      msg += ` +${totalPts}`;

      return {
        points: totalPts,
        bonusText: msg,
        position: worldHit,
        textColor: '#4ade80',
        isKilled: true,
        isFatal: true,
        sound: 'buck_shatter',
        isBuck: true,
        isGolden: false,
        kind: this.kind,
      };
    }

    // 4. MALE BODY SHOT: Blast ONLY struck wood piece, recoil on hinge, decrement HP
    const noun =
      this.kind === 'ibex_male' ? 'IBEX' : this.kind === 'boar_male' ? 'BOAR' : 'BUCK';
    this.hp -= 1;
    if (this.hp <= 0) {
      this.isAlive = false;
      this._shatterAllRemaining(worldHit, dir, particles, 1.15);
      if (this.isGolden) {
        return {
          points: 400,
          bonusText: `GOLDEN ${noun} SHATTER! +400`,
          position: worldHit,
          textColor: '#fde047',
          isKilled: true,
          isFatal: true,
          sound: 'gold_win',
          isBuck: true,
          isGolden: true,
          kind: this.kind,
        };
      }
      return {
        points: 100,
        bonusText: `${noun} SPLINTERED! +100`,
        position: worldHit,
        textColor: '#38bdf8',
        isKilled: true,
        isFatal: true,
        sound: 'buck_shatter',
        isBuck: true,
        isGolden: false,
        kind: this.kind,
      };
    }

    if (struckEntry) {
      this._detachSinglePiece(struckEntry, worldHit, dir, particles, 1.15);
      this._rebuildActiveHitboxes();
    }

    // Snappy backward mechanical hinge kick + speed burst along track
    this.hingeVel = -6.8;
    if (this.mode === 'track') {
      this.speed = Math.max(this.speed, 4.4);
      this.pauseTimer = 0;
    }

    return {
      points: 0,
      bonusText: `WOOD CHIPPED! (${this.hp}/${this.maxHp})`,
      position: worldHit,
      textColor: '#fbbf24',
      isKilled: false,
      isFatal: false,
      sound: 'wood_crack',
      isBuck: true,
      isGolden: this.isGolden,
      kind: this.kind,
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.stateTimer += dt;

    if (this.isGolden && this.goldLight) {
      const pulse = Math.sin(this.stateTimer * 7.5);
      this.goldLight.intensity = 1.2 + pulse * 0.4;
      for (let i = 0; i < this.goldenMats.length; i++) {
        this.goldenMats[i].emissiveIntensity = 0.45 + pulse * 0.15;
      }
    }

    // Mechanical spring hinge dynamics (pop-up & gunshot recoil)
    const springK = 140.0;
    const damping = 13.0;
    const accel = (this.hingeTarget - this.hingeAngle) * springK - this.hingeVel * damping;
    this.hingeVel += accel * dt;
    this.hingeAngle += this.hingeVel * dt;
    this.hingePivot.rotation.x = this.hingeAngle;

    if (this.mode === 'popup') {
      if (!this.isPoppingDown && this.stateTimer >= this.popupDuration) {
        this.isPoppingDown = true;
        this.hingeTarget = -Math.PI * 0.5;
        sound.playHingePopup();
      } else if (this.isPoppingDown && this.hingeAngle <= -Math.PI * 0.46) {
        this.isAlive = false;
        this.escaped = true;
      }
      return;
    }

    if (this.mode === 'wire') {
      this.group.position.x += this.dirX * this.speed * dt;
      this.group.position.y = this.baseWireY + Math.sin(this.stateTimer * 3.8) * 0.14;
      this.hingePivot.rotation.z = Math.sin(this.stateTimer * 4.5) * 0.12;
      if (Math.abs(this.group.position.x) > 7.55) {
        this.isAlive = false;
        this.escaped = true;
      }
      return;
    }

    // Track Glider mode: roll across iron rail between side pine cutouts
    if (this.pauseTimer > 0) {
      this.pauseTimer -= dt;
      return;
    }

    if (!this.didMidPause && Math.abs(this.group.position.x) < 1.8 && Math.random() < 0.04) {
      this.didMidPause = true;
      this.pauseTimer = 0.7 + Math.random() * 1.1;
    }

    this.group.position.x += this.dirX * this.speed * dt;
    this.group.position.y = getStageFloorY(this.group.position.z);
    // Subtle trolley track rock
    this.hingePivot.rotation.z = Math.sin(this.stateTimer * 5.2) * 0.025;

    if (Math.abs(this.group.position.x) > 7.55) {
      this.isAlive = false;
      this.escaped = true;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

export class WoodenDeer extends WoodenCutoutTarget {
  constructor({ isBuck = true, isGolden = false, mode = 'track', position = null, dirX = 1, popupDuration = 4.2, yOffset = 0 } = {}) {
    super({
      kind: isBuck ? 'buck' : 'doe',
      modelName: isBuck ? 'cutout_buck' : 'cutout_doe',
      isBuck,
      isBonus: false,
      isGolden,
      maxHp: isBuck ? 3 : 1,
      speed: (isBuck ? 2.15 : 1.95) + Math.random() * 0.75,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}

export class WoodenSquirrel extends WoodenCutoutTarget {
  constructor({ mode = 'track', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'squirrel',
      modelName: 'cutout_squirrel',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 3.1 + Math.random() * 0.9,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}

export class WoodenRabbit extends WoodenCutoutTarget {
  constructor({ mode = 'track', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'rabbit',
      modelName: 'cutout_rabbit',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 2.9 + Math.random() * 0.85,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}

export class WoodenIbex extends WoodenCutoutTarget {
  constructor({ isMale = true, isGolden = false, mode = 'track', position = null, dirX = 1, popupDuration = 4.2, yOffset = 0 } = {}) {
    super({
      kind: isMale ? 'ibex_male' : 'ibex_female',
      modelName: isMale ? 'cutout_ibex_male' : 'cutout_ibex_female',
      isBuck: isMale,
      isBonus: false,
      isGolden,
      maxHp: isMale ? 3 : 1,
      speed: (isMale ? 2.35 : 2.15) + Math.random() * 0.75,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}

export class WoodenMarmot extends WoodenCutoutTarget {
  constructor({ mode = 'popup', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'marmot',
      modelName: 'cutout_marmot',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 2.8 + Math.random() * 0.8,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}

export class WoodenHawk extends WoodenCutoutTarget {
  constructor({ mode = 'wire', position = null, dirX = 1, yOffset = 0 } = {}) {
    super({
      kind: 'hawk',
      modelName: 'cutout_hawk',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 3.4 + Math.random() * 0.9,
      mode,
      position,
      dirX,
      yOffset,
    });
  }
}

export class WoodenBoar extends WoodenCutoutTarget {
  constructor({ isMale = true, isGolden = false, mode = 'track', position = null, dirX = 1, popupDuration = 4.2, yOffset = 0 } = {}) {
    super({
      kind: isMale ? 'boar_male' : 'boar_female',
      modelName: isMale ? 'cutout_boar_male' : 'cutout_boar_female',
      isBuck: isMale,
      isBonus: false,
      isGolden,
      maxHp: isMale ? 3 : 1,
      speed: (isMale ? 2.35 : 2.15) + Math.random() * 0.75,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}

export class WoodenMonkey extends WoodenCutoutTarget {
  constructor({ mode = 'wire', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'monkey',
      modelName: 'cutout_monkey',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 3.3 + Math.random() * 0.9,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}

export class WoodenSnake extends WoodenCutoutTarget {
  constructor({ mode = 'popup', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'snake',
      modelName: 'cutout_snake',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 2.7 + Math.random() * 0.8,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}
