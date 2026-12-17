import * as THREE from 'three';
import { cloneModel } from './assets.js';
import { TRACK_LANES, HAWK_WIRE_LANES, HAWK_WIRE_Y, getStageFloorY } from './woodenStage.js';
import { getSnowFloorY, getWaterFloorY } from './bonusWeather.js';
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
    this.maxHp = this.isBonus ? 1 : this.isGolden ? 2 : maxHp;
    this.hp = this.maxHp;
    this.isAlive = true;
    this.escaped = false;

    this.mode = mode; // 'track' | 'popup' | 'wire'
    this.dirX = dirX >= 0 ? 1 : -1;
    const minGoldSpeed = this.isBonus ? 5.2 : 4.6;
    this.speed = this.isGolden ? Math.max(speed * 1.65, minGoldSpeed) : speed;
    this.popupDuration = popupDuration;
    this.stateTimer = 0;
    this.pauseTimer = 0;
    this.didMidPause = Boolean(this.isGolden);
    this.isPoppingDown = false;
    this.goldenMats = [];
    this.goldLight = null;

    // Group Hierarchy: group -> trolley + hingePivot -> flipGroup -> cutoutRoot -> Piece_*
    this.group = new THREE.Group();
    const isHop = this.mode === 'hop';
    const isSnowPeek = this.mode === 'snow_peek';
    const isFlutter = this.mode === 'flutter';
    const isSwimSurface = this.mode === 'swim_surface';
    const isJellyDance = this.mode === 'jelly_dance';
    const isAnglerSwim = this.mode === 'angler_swim';
    const isSwarm = isHop || isSnowPeek || isFlutter || isJellyDance || isAnglerSwim;

    const laneZ =
      position !== null
        ? position.z
        : isSwarm
          ? -4.0 - Math.random() * 11.0
          : isSwimSurface
            ? -6.5 - Math.random() * 7.5
            : this.mode === 'wire'
              ? HAWK_WIRE_LANES[Math.floor(Math.random() * HAWK_WIRE_LANES.length)]
              : TRACK_LANES[Math.floor(Math.random() * TRACK_LANES.length)];
    const startX =
      position !== null
        ? position.x
        : isJellyDance || isHop || isSnowPeek || isFlutter
          ? (Math.random() - 0.5) * 12.6
          : isAnglerSwim
            ? (Math.random() - 0.5) * 11.6
            : this.dirX > 0
              ? -7.3
              : 7.3;

    const initialY =
      this.mode === 'wire'
        ? position?.y ?? HAWK_WIRE_Y - 0.56
        : isSwimSurface
          ? position?.y ?? 2.75 + Math.random() * 1.3
          : isJellyDance
            ? position?.y ?? 2.35 + Math.random() * 1.65
            : isAnglerSwim
              ? position?.y ?? getStageFloorY(laneZ) + 0.35 + Math.random() * 0.72
              : isHop
                ? getWaterFloorY(laneZ)
                : isSnowPeek
                  ? getSnowFloorY(startX, laneZ) - 0.44
                  : isFlutter
                    ? position?.y ?? 1.15 + Math.random() * 2.5
                    : getStageFloorY(laneZ);
    this.baseWireY = initialY;
    this.baseSwimY = initialY;
    this.group.position.set(startX, initialY, laneZ);

    if (this.mode === 'wire') {
      const hanger = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, Math.max(0.2, HAWK_WIRE_Y - initialY + 0.1), 6),
        new THREE.MeshPhongMaterial({ color: 0x26262a, shininess: 48 })
      );
      hanger.position.set(0, 0.35 + (HAWK_WIRE_Y - initialY) * 0.5, 0);
      this.group.add(hanger);
    }

    this.hingePivot = new THREE.Group();
    this.hingePivot.position.set(0, yOffset, 0);
    this.hingeAngle = this.mode === 'popup' ? -Math.PI * 0.5 : 0.0;
    this.hingeTarget = 0.0;
    this.hingeVel = this.mode === 'popup' ? 11.5 : 0.0;
    this.hingePivot.rotation.x = this.hingeAngle;
    this.group.add(this.hingePivot);

    this.flipGroup = new THREE.Group();
    this.flipGroup.scale.x =
      this.mode === 'track' || this.mode === 'wire' || isSwimSurface || isAnglerSwim
        ? this.dirX
        : Math.random() < 0.5
          ? 1
          : -1;
    this.hingePivot.add(this.flipGroup);

    if (isHop) {
      this.hopStartX = startX;
      this.hopStartZ = laneZ;
      this.hopTargetX = startX;
      this.hopTargetZ = laneZ;
      this.hopProgress = 1.0;
      this.hopDuration = 0.48;
      this.hopHeight = 0.65;
      this.hopPause = Math.random() * 0.15;
    } else if (isSnowPeek) {
      const sy = getSnowFloorY(startX, laneZ);
      this.snowHiddenY = sy - 0.44;
      this.snowPeekY = sy - 0.04;
      this.peekPhase = 'rising';
      this.holdTimer = 1.2 + Math.random() * 1.0;
      this.bobPhase = Math.random() * Math.PI * 2;
      if (Math.random() < 0.4) sound.playHareHop();
    } else if (isFlutter) {
      this.flutterTarget = new THREE.Vector3(
        (Math.random() - 0.5) * 12.6,
        0.95 + Math.random() * 2.9,
        -4.0 - Math.random() * 11.0
      );
      this.flutterTimer = 0.35 + Math.random() * 0.55;
      this.flutterPhase = Math.random() * Math.PI * 2;
      this.flapFreq = 18.0 + Math.random() * 6.0;
    } else if (isJellyDance) {
      this.jellyPhase = Math.random() * Math.PI * 2;
      this.jellyBaseX = startX;
      this.jellyBaseY = initialY;
      this.jellyDriftDir = Math.random() < 0.5 ? 1 : -1;
    } else if (isAnglerSwim) {
      this.anglerPhase = Math.random() * Math.PI * 2;
      this.anglerDepthZ = laneZ;
    }

    this.pieces = [];
    this.hitboxes = [];
    this._biolumResources = [];
    this.anglerLurePivot = null;
    this._buildCutout();
    if (this.kind === 'jellyfish' || this.kind === 'anglerfish') {
      this._addAbyssBioluminescence();
    }
    this.wingL = this.cutoutRoot ? this.cutoutRoot.getObjectByName('Piece_WingL') : null;
    this.wingR = this.cutoutRoot ? this.cutoutRoot.getObjectByName('Piece_WingR') : null;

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

  _addAbyssBioluminescence() {
    if (!this.cutoutRoot) return;
    const isJelly = this.kind === 'jellyfish';
    const isAngler = this.kind === 'anglerfish';

    this.cutoutRoot.traverse((sub) => {
      if (!sub.isMesh || !sub.material) return;
      const list = Array.isArray(sub.material) ? sub.material : [sub.material];
      const glowList = list.map((mat) => {
        const m = mat.clone();
        const isFront = !m.name || m.name.includes('FrontMat');
        if (isFront) {
          if (m.emissive) {
            m.emissiveMap = m.map || null;
            m.emissive.setHex(isJelly ? 0xe0f7ff : 0xcfe8ff);
            m.emissiveIntensity = isJelly ? 1.35 : 0.95;
          }
          if (isJelly) {
            m.transparent = true;
            m.opacity = 0.90;
          }
        } else {
          // Dark abyssal blue silhouette for WoodBackMat / WoodEdgeMat (no brown edge distraction)
          m.color.setHex(isJelly ? 0x072642 : 0x051428);
          if (m.emissive) {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = 0;
          }
        }
        m.needsUpdate = true;
        this._biolumResources.push(m);
        return m;
      });
      sub.material = Array.isArray(sub.material) ? glowList : glowList[0];
    });

    if (!isAngler) return;

    // Subtle crisp eye glint aligned to cutout_anglerfish.png eye center (0.60w x 0.48h)
    const eyeGeom = new THREE.SphereGeometry(0.012, 8, 6);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe0f7ff });
    this._biolumResources.push(eyeGeom, eyeMat);
    const eyeMesh = new THREE.Mesh(eyeGeom, eyeMat);
    eyeMesh.position.set(0.135, 0.293, 0.018);
    this.flipGroup.add(eyeMesh);

    // Glowing lure orb + soft radial halo sprite aligned to cutout_anglerfish.png stalk tip
    this.anglerLurePivot = new THREE.Group();
    this.anglerLurePivot.position.set(0.201, 0.446, 0.018);

    const lureGeom = new THREE.SphereGeometry(0.022, 8, 6);
    const lureMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff });
    this._biolumResources.push(lureGeom, lureMat);
    const lureBulb = new THREE.Mesh(lureGeom, lureMat);
    lureBulb.name = 'Angler_Lure_Bulb';
    this.anglerLurePivot.add(lureBulb);

    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0.0, 'rgba(224, 247, 255, 0.95)');
      grad.addColorStop(0.4, 'rgba(56, 189, 248, 0.45)');
      grad.addColorStop(1.0, 'rgba(14, 165, 233, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      const glowTex = new THREE.CanvasTexture(c);
      const glowMat = new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this._biolumResources.push(glowTex, glowMat);
      const halo = new THREE.Sprite(glowMat);
      halo.scale.set(0.11, 0.11, 1);
      this.anglerLurePivot.add(halo);
    }

    this.flipGroup.add(this.anglerLurePivot);
  }

  _buildHeadlessFallback() {
    if (this.kind === 'butterfly') {
      return buildFallbackCutoutGroup(
        [
          ['Piece_WingL', -0.11, 0.14, 0.14, 0.24],
          ['Piece_WingR', 0.11, 0.14, 0.14, 0.24],
          ['Piece_Body', 0.0, 0.14, 0.06, 0.20],
        ],
        0x0284c7
      );
    }
    if (
      this.kind === 'squirrel' ||
      this.kind === 'rabbit' ||
      this.kind === 'marmot' ||
      this.kind === 'hawk' ||
      this.kind === 'monkey' ||
      this.kind === 'snake' ||
      this.kind === 'frog' ||
      this.kind === 'snow_hare' ||
      this.kind === 'crab' ||
      this.kind === 'eel' ||
      this.kind === 'barracuda' ||
      this.kind === 'jellyfish' ||
      this.kind === 'anglerfish'
    ) {
      const thirdName =
        this.kind === 'squirrel' ||
        this.kind === 'monkey' ||
        this.kind === 'snake' ||
        this.kind === 'eel' ||
        this.kind === 'barracuda' ||
        this.kind === 'anglerfish'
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
    } else if (this.kind === 'shark') {
      base.push(['Piece_Dorsal', -0.04, 1.05, 0.24, 0.26]);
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

    // 1. SMALL CRITTERS (Squirrel, Rabbit, Marmot, Hawk, Monkey, Snake): 1st hit shatters entire cutout
    if (this.isBonus) {
      this.hp = 0;
      this.isAlive = false;
      this._shatterAllRemaining(worldHit, dir, particles, 1.15);
      if (this.isGolden) {
        const isLongRange = this.group.position.z <= -11.5;
        const isFast = this.speed >= 4.5;
        const totalPts = isLongRange || isFast ? 600 : 500;
        return {
          points: totalPts,
          bonusText: `GOLDEN ${this.kind.toUpperCase()}! +${totalPts}`,
          position: worldHit,
          textColor: '#fde047',
          isKilled: true,
          isFatal: true,
          isBonus: true,
          isGolden: true,
          sound: 'gold_win',
          kind: this.kind,
        };
      }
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
        this.kind === 'dolphin'
          ? 'DOLPHIN PENALTY! -150'
          : this.kind === 'ibex_female'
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

    // 3. MALE VITAL HEADSHOT (Head/Eye region only): Instant full wood shatter!
    if (hitPart === 'head') {
      this.hp = 0;
      this.isAlive = false;
      this._shatterAllRemaining(worldHit, dir, particles, 1.3);

      const isLongRange = this.group.position.z <= -11.5;
      const isFast = this.speed >= 4.0;
      if (this.isGolden) {
        const totalPts = isLongRange || isFast ? 600 : 500;
        return {
          points: totalPts,
          bonusText: `GOLDEN HEADSHOT! +${totalPts}`,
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

      return {
        points: totalPts,
        bonusText: `VITAL HEADSHOT! +${totalPts}`,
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
      this.kind === 'shark'
        ? 'SHARK'
        : this.kind === 'ibex_male'
          ? 'IBEX'
          : this.kind === 'boar_male'
            ? 'BOAR'
            : 'BUCK';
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

  getCoarseHitRadius() {
    return this.isBonus ? 1.15 : 2.15;
  }

  applyNetworkSnapshot(e, isInitial = false) {
    if (!this._net) {
      this._net = {
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        hx: 0,
        rz: 0,
        ry: 0,
        flipX: this.flipGroup.scale.x,
        yOffset: this.hingePivot.position.y,
        lastSnapTime: 0,
        initialized: false,
      };
    }

    const flipX = e.fx !== undefined ? (e.fx < 0 ? -1 : 1) : this.flipGroup.scale.x;
    const hx = e.hx ?? 0;
    const rz = e.rz ?? 0;
    const ry = e.ry ?? 0;
    const yOffset = e.yo !== undefined ? e.yo : this.hingePivot.position.y;

    this.dirX = flipX;
    this.flipGroup.scale.x = flipX;
    this.hingePivot.position.y = yOffset;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dx = e.x - this.group.position.x;
    const dy = e.y - this.group.position.y;
    const dz = e.z - this.group.position.z;
    const distSq = dx * dx + dy * dy + dz * dz;

    if (isInitial || !this._net.initialized || distSq > 9.0) {
      this.group.position.set(e.x, e.y, e.z);
      this.hingePivot.rotation.set(hx, ry, rz);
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
    this._net.hx = hx;
    this._net.rz = rz;
    this._net.ry = ry;
    this._net.flipX = flipX;
    this._net.yOffset = yOffset;
    this._net.lastSnapTime = now;
    this._net.initialized = true;
  }

  updateGuest(dt) {
    if (!this.isAlive) return;
    this.stateTimer += dt;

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
      this.hingePivot.rotation.y = THREE.MathUtils.lerp(this.hingePivot.rotation.y, this._net.ry, rotAlpha);
      this.hingePivot.rotation.z = THREE.MathUtils.lerp(this.hingePivot.rotation.z, this._net.rz, rotAlpha);
    }

    if (this.isGolden && this.goldLight) {
      const pulse = Math.sin(this.stateTimer * 7.5);
      this.goldLight.intensity = 1.2 + pulse * 0.4;
      for (let i = 0; i < this.goldenMats.length; i++) {
        this.goldenMats[i].emissiveIntensity = 0.45 + pulse * 0.15;
      }
    }

    if (this.mode === 'flutter') {
      const flap = Math.sin(this.stateTimer * (this.flapFreq || 20.0)) * 0.68;
      if (this.wingL) this.wingL.rotation.y = flap;
      if (this.wingR) this.wingR.rotation.y = -flap;
    } else if (this.mode === 'jelly_dance') {
      const t = this.stateTimer + (this.jellyPhase || 0);
      this.flipGroup.scale.y = 1.0 + Math.sin(t * 3.8) * 0.08;
    } else if (this.mode === 'angler_swim' && this.anglerLurePivot) {
      const t = this.stateTimer + (this.anglerPhase || 0);
      this.anglerLurePivot.rotation.z = Math.sin(t * 5.8) * 0.24;
    }
  }

  detachPieceByName(pieceName, hitPoint = null, bulletDir = null, particles = null) {
    if (!pieceName) return;
    const entry = this.pieces.find((p) => p.intact && p.name === pieceName);
    if (!entry) return;
    const worldHit = hitPoint
      ? hitPoint.clone()
      : this.group.position.clone().add(new THREE.Vector3(0, 0.65, 0));
    const dir = bulletDir ? bulletDir.clone().normalize() : new THREE.Vector3(0, 0, -1);
    this._detachSinglePiece(entry, worldHit, dir, particles, 1.15);
    this._rebuildActiveHitboxes();
  }

  shatterForGuest(hitPoint = null, bulletDir = null, particles = null) {
    if (!this.isAlive) return;
    this.hp = 0;
    this.isAlive = false;
    const worldHit = hitPoint
      ? hitPoint.clone()
      : this.group.position.clone().add(new THREE.Vector3(0, 0.65, 0));
    const dir = bulletDir ? bulletDir.clone().normalize() : new THREE.Vector3(0, 0, -1);
    this._shatterAllRemaining(worldHit, dir, particles, 1.2);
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

    if (this.mode === 'hop') {
      if (this.hopPause > 0) {
        this.hopPause -= dt;
        this.group.position.y = getWaterFloorY(this.group.position.z);
        this.hingePivot.rotation.z = 0;
        if (this.hopPause <= 0) {
          this.hopStartX = this.group.position.x;
          this.hopStartZ = this.group.position.z;
          const dx = (Math.random() - 0.5) * 3.4;
          const dz = (Math.random() - 0.5) * 3.0;
          this.hopTargetX = Math.max(-6.6, Math.min(6.6, this.hopStartX + dx));
          this.hopTargetZ = Math.max(-15.0, Math.min(-3.8, this.hopStartZ + dz));
          this.flipGroup.scale.x = this.hopTargetX >= this.hopStartX ? 1 : -1;
          this.hopDuration = 0.42 + Math.random() * 0.24;
          this.hopHeight = 0.46 + Math.random() * 0.44;
          this.hopProgress = 0;
          if (Math.random() < 0.28) sound.playFrogCroak();
        }
        return;
      }

      this.hopProgress = Math.min(1.0, this.hopProgress + dt / this.hopDuration);
      const nx = THREE.MathUtils.lerp(this.hopStartX, this.hopTargetX, this.hopProgress);
      const nz = THREE.MathUtils.lerp(this.hopStartZ, this.hopTargetZ, this.hopProgress);
      const arcY = Math.sin(this.hopProgress * Math.PI) * this.hopHeight;
      this.group.position.set(nx, getWaterFloorY(nz) + arcY, nz);
      this.hingePivot.rotation.z = Math.cos(this.hopProgress * Math.PI) * 0.28;
      if (this.hopProgress >= 1.0) {
        this.hopPause = 0.08 + Math.random() * 0.16;
      }
      return;
    }

    if (this.mode === 'snow_peek') {
      this.bobPhase += dt * 7.0;
      if (this.peekPhase === 'rising') {
        this.group.position.y += 2.6 * dt;
        if (this.group.position.y >= this.snowPeekY) {
          this.group.position.y = this.snowPeekY;
          this.peekPhase = 'hold';
        }
      } else if (this.peekPhase === 'hold') {
        this.group.position.y = this.snowPeekY + Math.sin(this.bobPhase) * 0.015;
        this.holdTimer -= dt;
        if (this.holdTimer <= 0) {
          this.peekPhase = 'ducking';
        }
      } else {
        this.group.position.y -= 2.4 * dt;
        if (this.group.position.y <= this.snowHiddenY) {
          this.isAlive = false;
          this.escaped = true;
        }
      }
      return;
    }

    if (this.mode === 'flutter') {
      this.flutterTimer -= dt;
      if (this.flutterTimer <= 0) {
        this.flutterTimer = 0.45 + Math.random() * 0.50;
        this.flutterTarget.set(
          Math.max(-6.5, Math.min(6.5, this.group.position.x + (Math.random() - 0.5) * 4.4)),
          Math.max(0.95, Math.min(3.95, this.group.position.y + (Math.random() - 0.5) * 2.0)),
          Math.max(-15.2, Math.min(-4.0, this.group.position.z + (Math.random() - 0.5) * 4.0))
        );
      }

      const t = this.stateTimer + this.flutterPhase;
      this.group.position.x = THREE.MathUtils.lerp(this.group.position.x, this.flutterTarget.x, Math.min(1, dt * 2.8)) + Math.sin(t * 7.3) * dt * 1.45;
      this.group.position.y = THREE.MathUtils.lerp(this.group.position.y, this.flutterTarget.y, Math.min(1, dt * 2.8)) + Math.cos(t * 9.1) * dt * 1.25;
      this.group.position.z = THREE.MathUtils.lerp(this.group.position.z, this.flutterTarget.z, Math.min(1, dt * 2.8)) + Math.sin(t * 6.4) * dt * 1.2;

      this.group.position.x = Math.max(-6.7, Math.min(6.7, this.group.position.x));
      this.group.position.y = Math.max(0.75, Math.min(4.2, this.group.position.y));
      this.group.position.z = Math.max(-15.5, Math.min(-3.8, this.group.position.z));

      this.hingePivot.rotation.z = Math.sin(t * 5.2) * 0.22;
      this.hingePivot.rotation.y = Math.sin(t * 2.4) * 0.35;
      const flap = Math.sin(this.stateTimer * this.flapFreq) * 0.68;
      if (this.wingL) this.wingL.rotation.y = flap;
      if (this.wingR) this.wingR.rotation.y = -flap;
      return;
    }

    if (this.mode === 'swim_surface') {
      this.group.position.x += this.dirX * this.speed * dt;
      this.group.position.y = this.baseSwimY + Math.sin(this.stateTimer * 3.4) * 0.16;
      this.hingePivot.rotation.z = Math.sin(this.stateTimer * 4.2) * 0.08;
      if (Math.abs(this.group.position.x) > 7.55) {
        this.isAlive = false;
        this.escaped = true;
      }
      return;
    }

    if (this.mode === 'jelly_dance') {
      const t = this.stateTimer + this.jellyPhase;
      this.group.position.x = this.jellyBaseX + Math.sin(t * 0.85) * 0.95;
      this.group.position.y = this.jellyBaseY + Math.sin(t * 2.1) * 0.42;
      const pulse = Math.sin(t * 3.8);
      this.flipGroup.scale.y = 1.0 + pulse * 0.08;
      this.hingePivot.rotation.z = Math.sin(t * 1.4) * 0.16;
      return;
    }

    if (this.mode === 'angler_swim') {
      const t = this.stateTimer + this.anglerPhase;
      this.group.position.x += this.dirX * this.speed * dt;
      if (this.group.position.x > 6.7) {
        this.group.position.x = 6.7;
        this.dirX = -1;
      } else if (this.group.position.x < -6.7) {
        this.group.position.x = -6.7;
        this.dirX = 1;
      }
      this.flipGroup.scale.x = this.dirX;
      this.group.position.y =
        getStageFloorY(this.group.position.z) + 0.55 + Math.sin(t * 2.2) * 0.25;
      this.hingePivot.rotation.z = Math.sin(t * 3.2) * 0.07;
      if (this.anglerLurePivot) {
        this.anglerLurePivot.rotation.z = Math.sin(t * 5.8) * 0.24;
      }
      return;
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
    this._biolumResources.forEach((res) => {
      if (res && res.dispose) res.dispose();
    });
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
  constructor({ isGolden = false, mode = 'track', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'squirrel',
      modelName: 'cutout_squirrel',
      isBuck: false,
      isBonus: true,
      isGolden,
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
  constructor({ isGolden = false, mode = 'track', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'rabbit',
      modelName: 'cutout_rabbit',
      isBuck: false,
      isBonus: true,
      isGolden,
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
  constructor({ isGolden = false, mode = 'popup', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'marmot',
      modelName: 'cutout_marmot',
      isBuck: false,
      isBonus: true,
      isGolden,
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
  constructor({ isGolden = false, mode = 'wire', position = null, dirX = 1, yOffset = 0 } = {}) {
    super({
      kind: 'hawk',
      modelName: 'cutout_hawk',
      isBuck: false,
      isBonus: true,
      isGolden,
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
  constructor({ isGolden = false, mode = 'wire', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'monkey',
      modelName: 'cutout_monkey',
      isBuck: false,
      isBonus: true,
      isGolden,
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
  constructor({ isGolden = false, mode = 'popup', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'snake',
      modelName: 'cutout_snake',
      isBuck: false,
      isBonus: true,
      isGolden,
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

export class WoodenFrog extends WoodenCutoutTarget {
  constructor({ mode = 'hop', position = null, dirX = 1, yOffset = 0 } = {}) {
    super({
      kind: 'frog',
      modelName: 'cutout_frog',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 3.2,
      mode,
      position,
      dirX,
      yOffset,
    });
  }
}

export class WoodenSnowHare extends WoodenCutoutTarget {
  constructor({ mode = 'snow_peek', position = null, dirX = 1, yOffset = 0 } = {}) {
    super({
      kind: 'snow_hare',
      modelName: 'cutout_snow_hare',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 2.6,
      mode,
      position,
      dirX,
      yOffset,
    });
  }
}

export class WoodenButterfly extends WoodenCutoutTarget {
  constructor({ mode = 'flutter', position = null, dirX = 1, yOffset = 0 } = {}) {
    super({
      kind: 'butterfly',
      modelName: 'cutout_morpho',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 3.4,
      mode,
      position,
      dirX,
      yOffset,
    });
  }
}

export class WoodenShark extends WoodenCutoutTarget {
  constructor({ isGolden = false, mode = 'track', position = null, dirX = 1, popupDuration = 4.2, yOffset = 0.14 } = {}) {
    super({
      kind: 'shark',
      modelName: 'cutout_shark',
      isBuck: true,
      isBonus: false,
      isGolden,
      maxHp: 3,
      speed: 2.55 + Math.random() * 0.85,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}

export class WoodenDolphin extends WoodenCutoutTarget {
  constructor({ mode = 'track', position = null, dirX = 1, popupDuration = 4.2, yOffset = 0.14 } = {}) {
    super({
      kind: 'dolphin',
      modelName: 'cutout_dolphin',
      isBuck: false,
      isBonus: false,
      isGolden: false,
      maxHp: 1,
      speed: 2.35 + Math.random() * 0.75,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}

export class WoodenCrab extends WoodenCutoutTarget {
  constructor({ isGolden = false, mode = 'track', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'crab',
      modelName: 'cutout_crab',
      isBuck: false,
      isBonus: true,
      isGolden,
      maxHp: 1,
      speed: 2.8 + Math.random() * 0.85,
      mode,
      position,
      dirX,
      popupDuration,
      yOffset,
    });
  }
}

export class WoodenEel extends WoodenCutoutTarget {
  constructor({ isGolden = false, mode = 'popup', position = null, dirX = 1, popupDuration = 2.8, yOffset = 0 } = {}) {
    super({
      kind: 'eel',
      modelName: 'cutout_eel',
      isBuck: false,
      isBonus: true,
      isGolden,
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

export class WoodenBarracuda extends WoodenCutoutTarget {
  constructor({ isGolden = false, mode = 'swim_surface', position = null, dirX = 1, yOffset = 0 } = {}) {
    super({
      kind: 'barracuda',
      modelName: 'cutout_barracuda',
      isBuck: false,
      isBonus: true,
      isGolden,
      maxHp: 1,
      speed: 3.6 + Math.random() * 0.95,
      mode,
      position,
      dirX,
      yOffset,
    });
  }
}

export class WoodenJellyfish extends WoodenCutoutTarget {
  constructor({ mode = 'jelly_dance', position = null, dirX = 1, yOffset = 0 } = {}) {
    super({
      kind: 'jellyfish',
      modelName: 'cutout_jellyfish',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 2.2,
      mode,
      position,
      dirX,
      yOffset,
    });
  }
}

export class WoodenAnglerfish extends WoodenCutoutTarget {
  constructor({ mode = 'angler_swim', position = null, dirX = 1, yOffset = 0 } = {}) {
    super({
      kind: 'anglerfish',
      modelName: 'cutout_anglerfish',
      isBuck: false,
      isBonus: true,
      maxHp: 1,
      speed: 2.6 + Math.random() * 1.1,
      mode,
      position,
      dirX,
      yOffset,
    });
  }
}
