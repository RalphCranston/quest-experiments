import * as THREE from 'three';
import { cloneModel } from './assets.js';
import { getStageFloorY } from './woodenStage.js';
import { sound } from './audio.js';

export const BULB_SPECS = [
  { bit: 1, name: 'Bulb_Head', pos: [0.0, 1.24, 0.055] },
  { bit: 2, name: 'Bulb_ArmL', pos: [-0.46, 0.88, 0.055] },
  { bit: 4, name: 'Bulb_ArmR', pos: [0.46, 0.88, 0.055] },
  { bit: 8, name: 'Bulb_TorsoL', pos: [-0.18, 0.64, 0.055] },
  { bit: 16, name: 'Bulb_TorsoR', pos: [0.18, 0.64, 0.055] },
];

const PLAYER_BADGE_COLORS = {
  1: { bg: '#fbbf24', fg: '#1c1208' },
  2: { bg: '#38bdf8', fg: '#081b29' },
  3: { bg: '#f472b6', fg: '#2b0b1d' },
};

/**
 * WoodenBear: Brushed-Steel Mechanical Carnival Boss (Grizzly / Yeti / Gorilla / Kraken)
 * - 1 boss per active player, weaving tightly inside that player's assigned lane (+-0.85m)
 * - Equipped with 5 lit glass light bulbs (head, 2 arms, 2 torso); armor plating takes 0 HP damage
 * - Destroying all 5 bulbs drops the boss flat onto the floorboards (+500 to assignedPlayerId)
 * - Reaching counter triggers dramatic maul scare & -400 penalty ONLY to that lane's owner
 */
export class WoodenBear {
  constructor({
    kind = 'bear',
    position = null,
    playerCount = 1,
    assignedPlayerId = 1,
    laneCenterX = null,
  } = {}) {
    this.kind =
      kind === 'yeti' || kind === 'gorilla' || kind === 'kraken' ? kind : 'bear';
    this.modelName =
      this.kind === 'kraken'
        ? 'cutout_kraken_charge'
        : this.kind === 'yeti'
          ? 'cutout_yeti_charge'
          : this.kind === 'gorilla'
            ? 'cutout_gorilla_charge'
            : 'cutout_bear_charge';
    this.isBuck = false;
    this.isBoss = true;
    this.isAlive = true;
    this.isFalling = false;
    this.readyToRemove = false;
    this.fallTimer = 0;
    this.fallAngle = 0;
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

    this.maxHp = 5;
    this.hp = 5;
    this.bulbMask = 31;

    this.baseSpeed =
      this.kind === 'kraken'
        ? 3.10
        : this.kind === 'gorilla'
          ? 3.05
          : this.kind === 'yeti'
            ? 2.90
            : 2.75;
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

    this.hingePivot = new THREE.Group();
    this.hingePivot.position.set(0, 0, 0);
    this.hingeAngle = 0;
    this.hingeVel = 0;
    this.group.add(this.hingePivot);

    this.pieces = [];
    this.bulbs = [];
    this.hitboxes = [];
    this._metalMaterials = [];
    this._bulbResources = [];
    this.bulbLight = null;
    this._buildCutout();
    this._buildBulbs();
    this._rebuildActiveHitboxes();
    this._buildHealthBar();

    sound.playTrackRumble();
  }

  _applyMetalFinish(root) {
    const steelTint =
      this.kind === 'kraken'
        ? 0x8ea8b8
        : this.kind === 'yeti'
          ? 0xcbd5e1
          : this.kind === 'gorilla'
            ? 0x7c8594
            : 0x9ca3af;
    const matCache = new Map();

    root.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const origList = Array.isArray(child.material) ? child.material : [child.material];
      const metalList = origList.map((orig) => {
        if (matCache.has(orig)) return matCache.get(orig);
        const metalMat = new THREE.MeshPhongMaterial({
          name: `${orig.name || 'Boss'}_Steel`,
          color: steelTint,
          map: orig.map || null,
          alphaTest: orig.alphaTest || 0,
          shininess: 92,
          specular: 0xdce6f2,
          side: orig.side !== undefined ? orig.side : THREE.DoubleSide,
        });
        matCache.set(orig, metalMat);
        this._metalMaterials.push(metalMat);
        return metalMat;
      });
      child.material = Array.isArray(child.material) ? metalList : metalList[0];
    });
  }

  _buildCutout() {
    let model = cloneModel(this.modelName);
    if (!model) {
      model = new THREE.Group();
      const mat = new THREE.MeshPhongMaterial({
        color: 0x64748b,
        shininess: 85,
        specular: 0xcbd5e1,
      });
      this._metalMaterials.push(mat);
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
    } else {
      this._applyMetalFinish(model);
    }

    this.cutoutRoot = model;
    this.hingePivot.add(model);

    model.children.forEach((child) => {
      if (child.name && child.name.startsWith('Piece_')) {
        const pieceEntry = { name: child.name, part: 'metal', root: child, intact: true };
        this.pieces.push(pieceEntry);
      }
    });
  }

  _buildBulbs() {
    // Pear-shaped Edison incandescent glass envelope oriented forward (+Z)
    const pearPts = [
      new THREE.Vector2(0.028, 0.0),
      new THREE.Vector2(0.034, 0.021),
      new THREE.Vector2(0.053, 0.048),
      new THREE.Vector2(0.076, 0.078),
      new THREE.Vector2(0.078, 0.106),
      new THREE.Vector2(0.060, 0.131),
      new THREE.Vector2(0.028, 0.143),
      new THREE.Vector2(0.0, 0.145),
    ];
    this._bulbSphereGeom = new THREE.LatheGeometry(pearPts, 12);
    this._bulbSphereGeom.rotateX(Math.PI / 2);

    this._bulbHitGeom = new THREE.SphereGeometry(0.19, 10, 8);
    this._bulbHitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      colorWrite: false,
    });
    this._bulbResources.push(this._bulbHitGeom, this._bulbHitMat);

    this._socketGeom = new THREE.CylinderGeometry(0.038, 0.044, 0.018, 10);
    this._socketGeom.rotateX(Math.PI / 2);
    this._screwBaseGeom = new THREE.CylinderGeometry(0.026, 0.030, 0.034, 10);
    this._screwBaseGeom.rotateX(Math.PI / 2);
    this._filamentGeom = new THREE.TorusGeometry(0.020, 0.0055, 6, 12);

    this._socketMat = new THREE.MeshPhongMaterial({
      color: 0x1e293b,
      shininess: 65,
      specular: 0x64748b,
    });
    this._brassSocketMat = new THREE.MeshPhongMaterial({
      color: 0xd9a441,
      shininess: 120,
      specular: 0xfef08a,
    });
    this._filamentMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // Soft additive incandescent corona texture shared by all 5 bulbs
    let coronaTex = null;
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0.0, 'rgba(255, 250, 220, 0.92)');
      grad.addColorStop(0.35, 'rgba(253, 224, 71, 0.50)');
      grad.addColorStop(0.75, 'rgba(245, 158, 11, 0.14)');
      grad.addColorStop(1.0, 'rgba(245, 158, 11, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      coronaTex = new THREE.CanvasTexture(c);
      this._bulbResources.push(coronaTex);
    }

    const haloMat = new THREE.SpriteMaterial({
      map: coronaTex,
      color: 0xffdf7a,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this._bulbResources.push(
      this._screwBaseGeom,
      this._filamentGeom,
      this._brassSocketMat,
      this._filamentMat,
      haloMat
    );

    BULB_SPECS.forEach((spec) => {
      const bulbRoot = new THREE.Group();
      bulbRoot.name = spec.name;
      bulbRoot.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);

      const collarMesh = new THREE.Mesh(this._socketGeom, this._socketMat);
      collarMesh.position.z = -0.024;
      bulbRoot.add(collarMesh);

      const brassMesh = new THREE.Mesh(this._screwBaseGeom, this._brassSocketMat);
      brassMesh.position.z = -0.008;
      bulbRoot.add(brassMesh);

      const glassMat = new THREE.MeshPhongMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.45,
        transparent: true,
        opacity: 0.86,
        shininess: 180,
        specular: 0xffffff,
      });
      this._bulbResources.push(glassMat);

      const glassMesh = new THREE.Mesh(this._bulbSphereGeom, glassMat);
      glassMesh.name = `${spec.name}_glass`;
      glassMesh.position.z = 0.008;
      bulbRoot.add(glassMesh);

      const filamentMesh = new THREE.Mesh(this._filamentGeom, this._filamentMat);
      filamentMesh.name = `${spec.name}_filament`;
      filamentMesh.position.z = 0.068;
      bulbRoot.add(filamentMesh);

      const haloSprite = new THREE.Sprite(haloMat);
      haloSprite.name = `${spec.name}_halo`;
      haloSprite.position.z = 0.078;
      haloSprite.scale.set(0.42, 0.42, 1);
      bulbRoot.add(haloSprite);

      const hitMesh = new THREE.Mesh(this._bulbHitGeom, this._bulbHitMat);
      hitMesh.name = `${spec.name}_hit`;
      hitMesh.position.z = 0.075;
      bulbRoot.add(hitMesh);

      this.cutoutRoot.add(bulbRoot);
      this.bulbs.push({
        bit: spec.bit,
        name: spec.name,
        root: bulbRoot,
        glassMesh,
        hitMesh,
        filamentMesh,
        haloSprite,
        intact: true,
      });
    });

    this.bulbLight = new THREE.PointLight(0xffd26a, 4.15, 5.5, 1.5);
    this.cutoutRoot.add(this.bulbLight);
    this._updateBulbLight();
  }

  _updateBulbLight() {
    if (!this.bulbLight) return;
    let sumX = 0;
    let sumY = 0;
    let count = 0;
    for (let i = 0; i < this.bulbs.length; i++) {
      const b = this.bulbs[i];
      if (!b.intact) continue;
      sumX += b.root.position.x;
      sumY += b.root.position.y;
      count++;
    }
    if (count > 0) {
      this.bulbLight.position.set(sumX / count, sumY / count, 0.42);
      this.bulbLight.intensity = 0.9 + count * 0.65;
    } else {
      this.bulbLight.intensity = 0;
    }
  }

  _buildHealthBar() {
    this.hpBarGroup = new THREE.Group();
    this.hpBarGroup.position.set(0, 1.72, 0.06);
    this.group.add(this.hpBarGroup);

    this.bgGeom = new THREE.PlaneGeometry(0.94, 0.11);
    this.bgMat = new THREE.MeshBasicMaterial({ color: 0x1c140e });
    this.hpBarGroup.add(new THREE.Mesh(this.bgGeom, this.bgMat));

    this.fillGeom = new THREE.PlaneGeometry(0.88, 0.075);
    this.fillMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    this.fillMesh = new THREE.Mesh(this.fillGeom, this.fillMat);
    this.fillMesh.position.z = 0.005;
    this.hpBarGroup.add(this.fillMesh);

    if (typeof document !== 'undefined') {
      const badgePalette = PLAYER_BADGE_COLORS[this.assignedPlayerId] || PLAYER_BADGE_COLORS[1];
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = badgePalette.bg;
      ctx.fillRect(4, 4, 120, 56);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, 120, 56);
      ctx.fillStyle = badgePalette.fg;
      ctx.font = '900 34px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`P${this.assignedPlayerId}`, 64, 33);

      this.badgeTex = new THREE.CanvasTexture(canvas);
      this.badgeGeom = new THREE.PlaneGeometry(0.28, 0.14);
      this.badgeMat = new THREE.MeshBasicMaterial({ map: this.badgeTex });
      const badgeMesh = new THREE.Mesh(this.badgeGeom, this.badgeMat);
      badgeMesh.position.set(0, 0.15, 0.006);
      this.hpBarGroup.add(badgeMesh);
    }
  }

  setHp(hp, maxHp) {
    this.hp = Math.max(0, hp);
    if (maxHp) this.maxHp = maxHp;
    const pct = Math.max(0, Math.min(1.0, this.hp / this.maxHp));
    this.fillMesh.scale.x = pct;
    this.fillMesh.position.x = -(0.88 * (1.0 - pct)) * 0.5;
  }

  getBulbMask() {
    return this.bulbMask;
  }

  applyBulbMask(mask) {
    const cleanMask = typeof mask === 'number' ? mask : 31;
    if (cleanMask === this.bulbMask) return;
    this.bulbMask = cleanMask;
    let remaining = 0;
    this.bulbs.forEach((b) => {
      const lit = (cleanMask & b.bit) !== 0;
      b.intact = lit;
      b.glassMesh.visible = lit;
      if (b.hitMesh) b.hitMesh.visible = lit;
      if (b.filamentMesh) b.filamentMesh.visible = lit;
      if (b.haloSprite) b.haloSprite.visible = lit;
      if (lit) remaining++;
    });
    this.setHp(remaining, this.maxHp);
    this._updateBulbLight();
    this._rebuildActiveHitboxes();
    if (remaining === 0 && !this.isFalling && !this.readyToRemove) {
      this.isAlive = false;
      this.isFalling = true;
      this.fallTimer = 0;
      this.hitboxes = [];
      if (this.hpBarGroup) this.hpBarGroup.visible = false;
    }
  }

  _rebuildActiveHitboxes() {
    this.hitboxes = [];
    // Register lit light bulbs FIRST so raycasts prefer glowing targets over backing plate
    this.bulbs.forEach((b) => {
      if (!b.intact) return;
      this.hitboxes.push({
        mesh: b.hitMesh || b.glassMesh,
        part: 'bulb',
        pieceName: b.name,
        pieceEntry: b,
        animal: this,
      });
    });

    this.pieces.forEach((p) => {
      if (!p.intact) return;
      p.root.traverse((sub) => {
        if (sub.isMesh) {
          this.hitboxes.push({
            mesh: sub,
            part: 'metal',
            pieceName: p.name,
            pieceEntry: p,
            animal: this,
          });
        }
      });
    });
  }

  pop(hitPart = 'metal', hitPoint = null, bulletDir = null, particles = null, pieceName = null) {
    if (!this.isAlive || this.isFalling) return null;

    const worldHit = hitPoint
      ? hitPoint.clone()
      : this.group.position.clone().add(new THREE.Vector3(0, 0.9, 0));

    const isBulbHit = hitPart === 'bulb' || (pieceName && pieceName.startsWith('Bulb_'));
    const struckBulb = isBulbHit
      ? (pieceName && this.bulbs.find((b) => b.intact && b.name === pieceName)) ||
        this.bulbs.find((b) => b.intact)
      : null;

    if (struckBulb) {
      struckBulb.intact = false;
      struckBulb.glassMesh.visible = false;
      if (struckBulb.hitMesh) struckBulb.hitMesh.visible = false;
      if (struckBulb.filamentMesh) struckBulb.filamentMesh.visible = false;
      if (struckBulb.haloSprite) struckBulb.haloSprite.visible = false;
      this.bulbMask &= ~struckBulb.bit;

      const remaining = this.bulbs.filter((b) => b.intact).length;
      this.setHp(remaining, this.maxHp);
      this._updateBulbLight();
      this._rebuildActiveHitboxes();

      this.dodgeOffsetX = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.25);
      this.hingeVel = -6.5;

      if (remaining <= 2 && !this.isEnraged) {
        this.isEnraged = true;
        this.speed =
          this.kind === 'kraken'
            ? 3.95
            : this.kind === 'gorilla'
              ? 3.95
              : this.kind === 'yeti'
                ? 3.75
                : 3.55;
        sound.playBossRoar(this.kind);
      }

      if (remaining <= 0) {
        this.isAlive = false;
        this.isFalling = true;
        this.fallTimer = 0;
        this.fallAngle = 0;
        this.hitboxes = [];
        this.hpBarGroup.visible = false;

        const killLabel =
          this.kind === 'kraken'
            ? 'KRAKEN DOWNED! +500'
            : this.kind === 'yeti'
              ? 'YETI DOWNED! +500'
              : this.kind === 'gorilla'
                ? 'GORILLA DOWNED! +500'
                : 'GRIZZLY DOWNED! +500';
        return {
          points: 500,
          bonusText: killLabel,
          position: worldHit,
          textColor: '#4ade80',
          isKilled: true,
          isFatal: true,
          isBulbShot: true,
          isMetalClang: false,
          sound: 'bulb_explode',
          kind: this.kind,
          assignedPlayerId: this.assignedPlayerId,
        };
      }

      this.group.position.z = Math.max(-18.5, this.group.position.z - 0.16);
      return {
        points: 0,
        bonusText: `BULB SHATTERED! (${remaining}/5 LEFT)`,
        position: worldHit,
        textColor: '#38bdf8',
        isKilled: false,
        isFatal: false,
        isBulbShot: true,
        isMetalClang: false,
        sound: 'bulb_explode',
        kind: this.kind,
      };
    }

    // Metal armor plating clang — 0 damage!
    this.dodgeOffsetX = (Math.random() < 0.5 ? -1 : 1) * (0.14 + Math.random() * 0.12);
    this.hingeVel = -2.2;
    return {
      points: 0,
      bonusText: 'METAL CLANG! SHOOT LIT BULBS!',
      position: worldHit,
      textColor: '#cbd5e1',
      isKilled: false,
      isFatal: false,
      isBulbShot: false,
      isMetalClang: true,
      sound: 'metal_hit',
      kind: this.kind,
    };
  }

  getCoarseHitRadius() {
    return 2.35;
  }

  applyNetworkSnapshot(e, isInitial = false) {
    if (!this._net) {
      this._net = {
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        hx: 0,
        rz: 0,
        lastSnapTime: 0,
        initialized: false,
      };
    }

    const isFalling = Boolean(e.f ?? e.isFalling);
    const fallAngle = e.fa ?? e.fallAngle;
    const targetHx = isFalling && fallAngle !== undefined ? fallAngle : e.hx ?? 0;
    const targetRz = e.rz ?? 0;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dx = e.x - this.group.position.x;
    const dy = e.y - this.group.position.y;
    const dz = e.z - this.group.position.z;
    const distSq = dx * dx + dy * dy + dz * dz;

    if (isInitial || !this._net.initialized || distSq > 9.0) {
      this.group.position.set(e.x, e.y, e.z);
      this.hingePivot.rotation.set(targetHx, 0, targetRz);
      this._net.vel.set(0, 0, 0);
    } else {
      const snapDt = Math.max(0.016, Math.min(0.25, (now - this._net.lastSnapTime) * 0.001));
      this._net.vel.set(
        THREE.MathUtils.clamp((e.x - this._net.pos.x) / snapDt, -14, 14),
        THREE.MathUtils.clamp((e.y - this._net.pos.y) / snapDt, -14, 14),
        THREE.MathUtils.clamp((e.z - this._net.pos.z) / snapDt, -14, 14)
      );
    }

    this._net.pos.set(e.x, e.y, e.z);
    this._net.hx = targetHx;
    this._net.rz = targetRz;
    this._net.lastSnapTime = now;
    this._net.initialized = true;

    const mask = e.bm ?? e.bulbMask;
    if (mask !== undefined) this.applyBulbMask(mask);
    const hp = e.hp;
    const maxHp = e.mhp ?? e.maxHp;
    if (hp !== undefined) this.setHp(hp, maxHp);

    if (isFalling) {
      this.isAlive = false;
      this.isFalling = true;
      if (this.hpBarGroup) this.hpBarGroup.visible = false;
      if (fallAngle !== undefined) {
        this.fallAngle = fallAngle;
        this.hingePivot.rotation.x = fallAngle;
      }
    }
  }

  updateGuest(dt) {
    this.rockPhase += dt * (this.speed * 3.2);
    if (this._net?.initialized) {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const sinceSnap = Math.max(0, (now - this._net.lastSnapTime) * 0.001);
      const lead = Math.min(sinceSnap, 0.09);
      const velDamp = sinceSnap > 0.12 ? Math.max(0, 1.0 - (sinceSnap - 0.12) * 4.0) : 1.0;

      const tx = this._net.pos.x + this._net.vel.x * lead * velDamp;
      const ty = this._net.pos.y + this._net.vel.y * lead * velDamp;
      const tz = this._net.pos.z + this._net.vel.z * lead * velDamp;

      const alpha = 1.0 - Math.exp(-18.0 * dt);
      this.group.position.x = THREE.MathUtils.lerp(this.group.position.x, tx, alpha);
      this.group.position.y = THREE.MathUtils.lerp(this.group.position.y, ty, alpha);
      this.group.position.z = THREE.MathUtils.lerp(this.group.position.z, tz, alpha);

      const rotAlpha = 1.0 - Math.exp(-20.0 * dt);
      this.hingePivot.rotation.x = THREE.MathUtils.lerp(this.hingePivot.rotation.x, this._net.hx, rotAlpha);
      this.hingePivot.rotation.z = THREE.MathUtils.lerp(this.hingePivot.rotation.z, this._net.rz, rotAlpha);
    }

    if (this.isAlive && !this.isFalling && this.bulbLight && this.hp > 0) {
      const baseI = 0.9 + this.hp * 0.65;
      this.bulbLight.intensity = baseI + Math.sin(this.rockPhase * 3.1) * 0.14;
    }
  }

  update(dt) {
    if (this.isFalling) {
      this.fallTimer += dt;
      const p = Math.min(1.0, this.fallTimer / 0.52);
      this.fallAngle = -Math.PI * 0.5 * (p * p);
      this.hingePivot.rotation.x = this.fallAngle;
      this.hingePivot.rotation.z *= 0.85;
      if (this.hpBarGroup) this.hpBarGroup.visible = false;
      if (this.fallTimer >= 1.25) {
        this.isFalling = false;
        this.readyToRemove = true;
      }
      return;
    }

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

    this.hingePivot.rotation.z = Math.sin(this.rockPhase) * 0.095;
    this.cutoutRoot.position.y = Math.abs(Math.sin(this.rockPhase)) * 0.08;
    if (this.bulbLight && this.hp > 0) {
      const baseI = 0.9 + this.hp * 0.65;
      this.bulbLight.intensity = baseI + Math.sin(this.rockPhase * 3.1) * 0.14;
    }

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
    if (this.badgeGeom) this.badgeGeom.dispose();
    if (this.badgeMat) this.badgeMat.dispose();
    if (this.badgeTex) this.badgeTex.dispose();
    if (this._bulbSphereGeom) this._bulbSphereGeom.dispose();
    if (this._socketGeom) this._socketGeom.dispose();
    if (this._socketMat) this._socketMat.dispose();
    this._bulbResources.forEach((m) => m.dispose());
    this._metalMaterials.forEach((m) => m.dispose());
  }
}

/**
 * BearMaulScare: Terrifying full-eyesight jumpscare cutout lunge when any Boss breaches counter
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

    this.krakenModel =
      cloneModel('cutout_kraken_maul') ||
      new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.7, 0.04),
        new THREE.MeshLambertMaterial({ color: 0x7f1d1d })
      );
    this.krakenModel.position.set(0, -0.92, 0);
    this.krakenModel.visible = false;
    this.group.add(this.krakenModel);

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
    this.bossKind =
      bossKind === 'yeti' || bossKind === 'gorilla' || bossKind === 'kraken' ? bossKind : 'bear';
    this.group.visible = true;

    this.bearModel.visible = this.bossKind === 'bear';
    this.yetiModel.visible = this.bossKind === 'yeti';
    this.gorillaModel.visible = this.bossKind === 'gorilla';
    this.krakenModel.visible = this.bossKind === 'kraken';
    this.scareLight.color.setHex(
      this.bossKind === 'kraken'
        ? 0x06b6d4
        : this.bossKind === 'yeti'
          ? 0xff4d6d
          : this.bossKind === 'gorilla'
            ? 0xef4444
            : 0xff3b1f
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

export class WoodenKraken extends WoodenBear {
  constructor(opts = {}) {
    super({ ...opts, kind: 'kraken' });
  }
}
