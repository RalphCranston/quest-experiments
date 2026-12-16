import * as THREE from 'three';
import { cloneModel } from './assets.js';
import { BEAR_LANES_X, getStageFloorY } from './woodenStage.js';
import { sound } from './audio.js';

/**
 * WoodenBear: Fast, Unpredictable Heavy Timber Boss (Grizzly / Yeti / Silverback Gorilla)
 * - 1 boss per active player, weaving tightly inside that player's assigned lane (+-0.85m)
 * - Hard precision boss: 6 vital Head/Heart shots shatter; outer armor planks take 0 HP damage
 * - Reaching counter triggers dramatic maul scare & -400 penalty (not Game Over)
 */
export class WoodenBear {
  constructor({
    kind = 'bear',
    position = null,
    playerCount = 1,
    assignedPlayerId = 1,
    laneCenterX = null,
  } = {}) {
    this.kind = kind === 'yeti' || kind === 'gorilla' ? kind : 'bear';
    this.modelName =
      this.kind === 'yeti'
        ? 'cutout_yeti_charge'
        : this.kind === 'gorilla'
          ? 'cutout_gorilla_charge'
          : 'cutout_bear_charge';
    this.isBuck = false;
    this.isBoss = true;
    this.isAlive = true;
    this.hasReachedCounter = false;

    this.playerCount = Math.max(1, Math.min(3, playerCount));
    this.assignedPlayerId = assignedPlayerId || 1;
    this.laneCenterX =
      typeof laneCenterX === 'number'
        ? laneCenterX
        : this.assignedPlayerId === 2
          ? -2.7
          : this.assignedPlayerId === 3
            ? 2.7
            : 0.0;

    this.maxHp = 9.0;
    this.hp = this.maxHp;

    this.baseSpeed = this.kind === 'gorilla' ? 3.05 : this.kind === 'yeti' ? 2.90 : 2.75;
    this.speed = this.baseSpeed;
    this.rockPhase = 0;
    this.laneSwitchTimer = 0.55 + Math.random() * 0.45;
    this.lastRumbleTime = 0;

    const startX = position !== null ? position.x : this.laneCenterX;
    const startZ = position !== null ? position.z : -18.2;

    this.targetX = startX;
    this.dodgeOffsetX = 0;
    this.isEnraged = false;

    this.group = new THREE.Group();
    this.group.position.set(startX, getStageFloorY(startZ), startZ);

    const trolley = cloneModel('trolley_hinge');
    if (trolley) {
      trolley.scale.set(1.5, 1.2, 1.5);
      this.group.add(trolley);
    }

    this.hingePivot = new THREE.Group();
    this.hingePivot.position.set(0, 0.05, 0);
    this.hingeAngle = 0;
    this.hingeVel = 0;
    this.group.add(this.hingePivot);

    this.pieces = [];
    this.hitboxes = [];
    this._buildCutout();
    this._buildHealthBar();

    sound.playTrackRumble();
  }

  _buildCutout() {
    let model = cloneModel(this.modelName);
    if (!model) {
      model = new THREE.Group();
      const color =
        this.kind === 'yeti' ? 0xdbeafe : this.kind === 'gorilla' ? 0x26262a : 0x3b2314;
      const mat = new THREE.MeshLambertMaterial({ color });
      [
        ['Piece_Head', 0, 1.15, 0.34, 0.28],
        ['Piece_Heart', 0, 0.72, 0.28, 0.24],
        ['Piece_ShoulderL', -0.45, 0.92, 0.36, 0.42],
        ['Piece_ShoulderR', 0.45, 0.92, 0.36, 0.42],
        ['Piece_UpperBack', 0, 1.38, 0.50, 0.28],
        ['Piece_ChestGuard', 0, 0.94, 0.32, 0.16],
        ['Piece_Belly', 0, 0.42, 0.48, 0.36],
        ['Piece_PawL', -0.40, 0.24, 0.30, 0.38],
        ['Piece_PawR', 0.40, 0.24, 0.30, 0.38],
      ].forEach(([name, x, y, w, h]) => {
        const g = new THREE.Group();
        g.name = name;
        g.position.set(x, y, 0);
        g.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.036), mat));
        model.add(g);
      });
    }

    this.cutoutRoot = model;
    this.hingePivot.add(model);

    model.children.forEach((child) => {
      if (child.name && child.name.startsWith('Piece_')) {
        const part =
          child.name === 'Piece_Head'
            ? 'head'
            : child.name === 'Piece_Heart'
              ? 'heart'
              : 'body';
        const pieceEntry = { name: child.name, part, root: child, intact: true };
        this.pieces.push(pieceEntry);
        child.traverse((sub) => {
          if (sub.isMesh) {
            this.hitboxes.push({
              mesh: sub,
              part,
              pieceName: child.name,
              pieceEntry,
              animal: this,
            });
          }
        });
      }
    });
  }

  _buildHealthBar() {
    this.hpBarGroup = new THREE.Group();
    this.hpBarGroup.position.set(0, 1.72, 0.06);
    this.group.add(this.hpBarGroup);

    this.bgGeom = new THREE.PlaneGeometry(0.94, 0.11);
    this.bgMat = new THREE.MeshBasicMaterial({ color: 0x1c140e });
    this.hpBarGroup.add(new THREE.Mesh(this.bgGeom, this.bgMat));

    this.fillGeom = new THREE.PlaneGeometry(0.88, 0.075);
    this.fillMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.fillMesh = new THREE.Mesh(this.fillGeom, this.fillMat);
    this.fillMesh.position.z = 0.005;
    this.hpBarGroup.add(this.fillMesh);
  }

  setHp(hp, maxHp) {
    this.hp = Math.max(0, hp);
    if (maxHp) this.maxHp = maxHp;
    const pct = Math.max(0, Math.min(1.0, this.hp / this.maxHp));
    this.fillMesh.scale.x = pct;
    this.fillMesh.position.x = -(0.88 * (1.0 - pct)) * 0.5;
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

  _detachPiece(pieceEntry, hitPoint, bulletDir, particles, power = 1.2) {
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
    if (radial.lengthSq() > 0.0001) radial.normalize();
    else radial.set((Math.random() - 0.5) * 0.8, 0.7, -0.3).normalize();

    const dir = bulletDir ? bulletDir.clone().normalize() : new THREE.Vector3(0, 0, -1);
    const vel = new THREE.Vector3(
      dir.x * 2.5 * power + radial.x * (3.2 + Math.random() * 2.0),
      1.8 + Math.random() * 2.5 * power,
      dir.z * (3.0 + Math.random() * 1.5) * power + (Math.random() - 0.5) * 1.5
    );
    const spin = new THREE.Vector3(
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 14
    );

    if (particles && particles.spawnDetachedPiece) {
      particles.spawnDetachedPiece(pieceEntry.root, worldPos, worldQuat, worldScale, vel, spin);
    } else if (pieceEntry.root.parent) {
      pieceEntry.root.parent.remove(pieceEntry.root);
    }
  }

  pop(hitPart = 'body', hitPoint = null, bulletDir = null, particles = null, pieceName = null) {
    if (!this.isAlive) return null;

    const worldHit = hitPoint ? hitPoint.clone() : this.group.position.clone().add(new THREE.Vector3(0, 0.9, 0));
    const dir = bulletDir ? bulletDir.clone().normalize() : new THREE.Vector3(0, 0, -1);
    const isVital = hitPart === 'head' || hitPart === 'heart';

    // Only tight Head or Heart shots damage boss HP (6 vital shots required); armor planks absorb 0 dmg!
    const damage = isVital ? 1.0 : 0.0;
    if (damage > 0) {
      this.setHp(this.hp - damage, this.maxHp);
    }

    // Tighter unpredictable juke inside assigned lane
    this.dodgeOffsetX = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.30);
    this.hingeVel = isVital ? -7.5 : -3.5;

    if (this.hp / this.maxHp <= 0.55 && !this.isEnraged) {
      this.isEnraged = true;
      this.speed = this.kind === 'gorilla' ? 3.95 : this.kind === 'yeti' ? 3.75 : 3.55;
      sound.playBossRoar(this.kind);
    }

    if (this.hp <= 0) {
      this.isAlive = false;
      this.pieces.forEach((p) => {
        if (p.intact) this._detachPiece(p, worldHit, dir, particles, 1.35);
      });
      this._rebuildActiveHitboxes();

      const killLabel =
        this.kind === 'yeti'
          ? 'YETI SHATTERED! +500'
          : this.kind === 'gorilla'
            ? 'GORILLA SHATTERED! +500'
            : 'GRIZZLY SHATTERED! +500';
      return {
        points: 500,
        bonusText: killLabel,
        position: worldHit,
        textColor: '#ef4444',
        isKilled: true,
        isFatal: true,
        sound: 'bear_shatter',
        kind: this.kind,
      };
    }

    if (isVital) {
      // Minimal vital stagger (-0.18m) keeps intense boss pressure
      this.group.position.z = Math.max(-18.5, this.group.position.z - 0.18);
      sound.playBossRoar(this.kind);
      return {
        points: 0,
        bonusText: `VITAL ${hitPart.toUpperCase()} HIT! (${Math.ceil(this.hp)}/${this.maxHp})`,
        position: worldHit,
        textColor: '#f59e0b',
        isKilled: false,
        isFatal: false,
        sound: 'wood_shatter',
        kind: this.kind,
      };
    }

    // Glancing body/shoulder/paw hit blasts off that outer armor plank for 0 damage!
    const struck =
      (pieceName && this.pieces.find((p) => p.intact && p.name === pieceName)) ||
      this.pieces.find((p) => p.intact && p.part === 'body');
    if (struck) {
      this._detachPiece(struck, worldHit, dir, particles, 1.1);
      this._rebuildActiveHitboxes();
    }

    return {
      points: 0,
      bonusText: 'ARMOR PLANK! AIM HEAD OR HEART!',
      position: worldHit,
      textColor: '#fcd34d',
      isKilled: false,
      isFatal: false,
      sound: 'wood_crack',
      kind: this.kind,
    };
  }

  update(dt) {
    if (!this.isAlive) return;

    // Mechanical spring hinge recovery
    const accel = (0 - this.hingeAngle) * 120.0 - this.hingeVel * 12.0;
    this.hingeVel += accel * dt;
    this.hingeAngle += this.hingeVel * dt;
    this.hingePivot.rotation.x = this.hingeAngle;

    this.rockPhase += dt * (this.speed * 3.2);
    this.laneSwitchTimer -= dt;
    if (this.laneSwitchTimer <= 0) {
      this.laneSwitchTimer = 0.55 + Math.random() * 0.45;
      // Weave tightly inside player's assigned lane (+-0.68m target, +-0.85m max)
      const offsets = [-0.68, -0.32, 0.0, 0.32, 0.68];
      this.targetX = this.laneCenterX + offsets[Math.floor(Math.random() * offsets.length)];
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - this.lastRumbleTime > 1600) {
        this.lastRumbleTime = now;
        sound.playTrackRumble();
      }
    }

    this.dodgeOffsetX = THREE.MathUtils.lerp(this.dodgeOffsetX, 0, Math.min(1, dt * 4.5));
    const minLaneX = this.laneCenterX - 0.85;
    const maxLaneX = this.laneCenterX + 0.85;
    const desiredX = Math.max(minLaneX, Math.min(maxLaneX, this.targetX + this.dodgeOffsetX));
    this.group.position.x = THREE.MathUtils.lerp(this.group.position.x, desiredX, Math.min(1, dt * 5.5));
    this.group.position.z += this.speed * dt;
    this.group.position.y = getStageFloorY(this.group.position.z);

    // Aggressive lumbering rock
    this.hingePivot.rotation.z = Math.sin(this.rockPhase) * 0.095;
    this.cutoutRoot.position.y = Math.abs(Math.sin(this.rockPhase)) * 0.08;

    if (this.group.position.z >= -2.1) {
      this.hasReachedCounter = true;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
    if (this.bgGeom) this.bgGeom.dispose();
    if (this.bgMat) this.bgMat.dispose();
    if (this.fillGeom) this.fillGeom.dispose();
    if (this.fillMat) this.fillMat.dispose();
  }
}

/**
 * BearMaulScare: Terrifying full-eyesight jumpscare cutout lunge when Bear or Yeti breaches counter
 */
export class BearMaulScare {
  constructor(scene) {
    this.scene = scene;
    this.active = false;
    this.isDone = false;
    this.timer = 0;
    this.duration = 1.55;
    this.bossKind = 'bear';

    this.group = new THREE.Group();
    this.group.visible = false;
    this.scene.add(this.group);

    this.bearModel =
      cloneModel('cutout_bear_maul') ||
      new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.6, 0.04),
        new THREE.MeshLambertMaterial({ color: 0x2b1710 })
      );
    this.bearModel.position.set(0, -0.92, 0);
    this.group.add(this.bearModel);

    this.yetiModel =
      cloneModel('cutout_yeti_maul') ||
      new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.6, 0.04),
        new THREE.MeshLambertMaterial({ color: 0xdbeafe })
      );
    this.yetiModel.position.set(0, -0.92, 0);
    this.yetiModel.visible = false;
    this.group.add(this.yetiModel);

    this.gorillaModel =
      cloneModel('cutout_gorilla_maul') ||
      new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 1.65, 0.04),
        new THREE.MeshLambertMaterial({ color: 0x26262a })
      );
    this.gorillaModel.position.set(0, -0.92, 0);
    this.gorillaModel.visible = false;
    this.group.add(this.gorillaModel);

    this.scareLight = new THREE.PointLight(0xff3b1f, 0.0, 4.5);
    this.scareLight.position.set(0, 0.2, 0.55);
    this.group.add(this.scareLight);

    this._camPos = new THREE.Vector3();
    this._camQuat = new THREE.Quaternion();
    this._camFwd = new THREE.Vector3();
    this._startPos = new THREE.Vector3();
    this._endPos = new THREE.Vector3();
  }

  trigger(camera, bossKind = 'bear') {
    this.active = true;
    this.isDone = false;
    this.timer = 0;
    this.bossKind = bossKind === 'yeti' || bossKind === 'gorilla' ? bossKind : 'bear';
    this.group.visible = true;

    this.bearModel.visible = this.bossKind === 'bear';
    this.yetiModel.visible = this.bossKind === 'yeti';
    this.gorillaModel.visible = this.bossKind === 'gorilla';
    this.scareLight.color.setHex(
      this.bossKind === 'yeti' ? 0xff4d6d : this.bossKind === 'gorilla' ? 0xef4444 : 0xff3b1f
    );

    camera.getWorldPosition(this._camPos);
    camera.getWorldQuaternion(this._camQuat);
    this._camFwd.set(0, 0, -1).applyQuaternion(this._camQuat).normalize();

    this._startPos.copy(this._camPos).addScaledVector(this._camFwd, 3.0);
    this._endPos.copy(this._camPos).addScaledVector(this._camFwd, 0.68);
    this.group.position.copy(this._startPos);
    this.group.lookAt(this._camPos);

    sound.playBossAttack(this.bossKind);
    sound.playBossRoar(this.bossKind);
  }

  update(dt, camera) {
    if (!this.active) return;
    this.timer += dt;

    if (camera) {
      camera.getWorldPosition(this._camPos);
      camera.getWorldQuaternion(this._camQuat);
      this._camFwd.set(0, 0, -1).applyQuaternion(this._camQuat).normalize();
      this._endPos.copy(this._camPos).addScaledVector(this._camFwd, 0.68);
    }

    const lungeT = Math.min(1.0, this.timer / 0.18);
    const easeOut = 1.0 - Math.pow(1.0 - lungeT, 3);
    this.group.position.lerpVectors(this._startPos, this._endPos, easeOut);

    const shake = Math.sin(this.timer * 58.0) * 0.035;
    this.group.position.x += shake;
    this.group.position.y += Math.cos(this.timer * 46.0) * 0.025;
    this.group.lookAt(this._camPos);

    this.scareLight.intensity = 4.5 + Math.sin(this.timer * 32.0) * 1.5;

    if (this.timer >= this.duration) {
      this.active = false;
      this.isDone = true;
      this.group.visible = false;
      this.scareLight.intensity = 0;
    }
  }

  reset() {
    this.active = false;
    this.isDone = false;
    this.timer = 0;
    this.group.visible = false;
    this.scareLight.intensity = 0;
  }
}

export class WoodenYeti extends WoodenBear {
  constructor(opts = {}) {
    super({ ...opts, kind: 'yeti' });
  }
}

export class WoodenGorilla extends WoodenBear {
  constructor(opts = {}) {
    super({ ...opts, kind: 'gorilla' });
  }
}
