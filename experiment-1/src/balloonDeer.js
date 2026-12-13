import * as THREE from 'three';
import { sound } from './audio.js';

// Playable gallery clearing bounds (strictly in front of back forest wall & behind counter)
export const FIELD_BOUNDS = {
  minX: -6.0,
  maxX: 6.0,
  minZ: -14.0,
  maxZ: -3.2,
};

// Biome-specific natural palettes (both males and females share the same coat color in their biome)
const BIOME_PALETTES = {
  temperate: [0x7a5c42, 0x86684c, 0x6d5139, 0x6e6254], // Whitetail tawny / fawn / russet
  tropical: [0x9e472a, 0xaf5333, 0x8f3e22, 0xa6502e],  // Jungle Axis warm reddish-tan
  mountain: [0x5a544f, 0x69625c, 0x4d4742, 0x736c65],  // Alpine Bighorn rugged slate grey-brown
};

const ANTLER_COLORS = {
  temperate: 0xb8a88c, // Whitetail bone tan
  tropical: 0xc4b59d,  // Axis stag swept ivory tan
  mountain: 0x8a7d6b,  // Bighorn rugged weathered horn
};

// Vibrant Party Balloon Colors for Bonus Round Small Critters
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

// Shared geometry and material for lightweight blob shadows
const blobShadowGeom = new THREE.CircleGeometry(0.45, 10);
blobShadowGeom.rotateX(-Math.PI / 2);
const blobShadowMat = new THREE.MeshBasicMaterial({
  color: 0x000000,
  transparent: true,
  opacity: 0.35,
  depthWrite: false,
});

/**
 * Procedural Glossy Balloon Deer:
 * - 'temperate': Whitetail Buck (kind: 'buck') vs. Whitetail Doe (kind: 'doe')
 * - 'tropical': Jungle Axis Stag (kind: 'stag') vs. Jungle Hind (kind: 'hind')
 * - 'mountain': Alpine Bighorn Ram (kind: 'ram') vs. Mountain Ewe (kind: 'ewe')
 *
 * Exact vital hitboxes: 'head' (head/neck), 'heart' (chest/brisket), 'body' (torso/flanks/antlers).
 * Fast glossy THREE.MeshPhongMaterial({ shininess: 105, specular: 0x666666 }) throughout.
 */
export class BalloonDeer {
  constructor({
    isBuck = true,
    position = new THREE.Vector3(),
    heading = 0,
    color = null,
    initialState = 'CAUTIOUS_WALK',
    biome = 'temperate',
  } = {}) {
    this.biome = biome;
    this.isBuck = Boolean(isBuck);

    if (biome === 'tropical') {
      this.kind = this.isBuck ? 'stag' : 'hind';
    } else if (biome === 'mountain') {
      this.kind = this.isBuck ? 'ram' : 'ewe';
    } else {
      this.kind = this.isBuck ? 'buck' : 'doe';
    }

    this.isAlive = true;
    this.heading = heading;
    this.targetHeading = heading;
    this.hitsTaken = 0;

    const palette = BIOME_PALETTES[biome] || BIOME_PALETTES.temperate;
    this.color = color || palette[Math.floor(Math.random() * palette.length)];

    // Fast glossy MeshPhongMaterial for mobile VR performance
    this.latexMaterial = new THREE.MeshPhongMaterial({
      color: this.color,
      shininess: 105,
      specular: 0x666666,
    });

    this.accentMaterial = new THREE.MeshPhongMaterial({
      color: 0x221c18,
      shininess: 105,
      specular: 0x666666,
    });

    const antlerCol = ANTLER_COLORS[biome] || ANTLER_COLORS.temperate;
    this.antlerMaterial = new THREE.MeshPhongMaterial({
      color: antlerCol,
      shininess: 105,
      specular: 0x666666,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = this.heading;

    // Lightweight flat transparent dark blob shadow at y = 0.02
    this.blobShadow = new THREE.Mesh(blobShadowGeom, blobShadowMat);
    this.blobShadow.position.set(0, 0.02, 0);
    this.group.add(this.blobShadow);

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
    // 1. Torso
    const torsoGeom = new THREE.CapsuleGeometry(0.14, 0.44, 7, 8);
    torsoGeom.rotateX(Math.PI / 2);
    this.torsoMesh = new THREE.Mesh(torsoGeom, this.latexMaterial);
    this.torsoGroup.add(this.torsoMesh);

    // Tropical Axis Deer: subtle cream spots along flanks
    if (this.biome === 'tropical') {
      const spotMat = new THREE.MeshPhongMaterial({ color: 0xfff8e7, shininess: 80, specular: 0x444444 });
      const spotGeom = new THREE.SphereGeometry(0.018, 5, 5);
      [-0.138, 0.138].forEach((side) => {
        [-0.14, -0.06, 0.02, 0.1].forEach((zOff, idx) => {
          const s1 = new THREE.Mesh(spotGeom, spotMat);
          s1.position.set(side, 0.04 + (idx % 2) * 0.03, zOff);
          this.torsoGroup.add(s1);
        });
      });
    }

    // VITAL HITBOX: HEART (Front chest / shoulder / brisket zone)
    this._addHitbox(this.torsoGroup, 0.22, 'heart', new THREE.Vector3(0, -0.04, 0.14));

    // NON-VITAL HITBOXES: BODY (Mid-torso, flanks & rear)
    this._addHitbox(this.torsoGroup, 0.24, 'body', new THREE.Vector3(0, 0.0, -0.1));
    this._addHitbox(this.torsoGroup, 0.20, 'body', new THREE.Vector3(0, 0.0, -0.26));

    // Tail (-Z)
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.08, -0.28);
    this.torsoGroup.add(tailPivot);
    this.tailPivot = tailPivot;

    const tailPinch = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), this.latexMaterial);
    tailPivot.add(tailPinch);

    const tailNub = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), this.latexMaterial);
    tailNub.rotation.x = -Math.PI * 0.75;
    tailNub.position.set(0, 0.06, -0.06);
    tailPivot.add(tailNub);

    // 2. Neck (+Z)
    this.neckPivot = new THREE.Group();
    this.neckPivot.position.set(0, 0.08, 0.22);
    this.torsoGroup.add(this.neckPivot);

    const neckPinch = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), this.latexMaterial);
    this.neckPivot.add(neckPinch);

    this.neckSegment = new THREE.Group();
    this.neckPivot.add(this.neckSegment);

    const neckMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.07, 0.22, 6, 8),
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

    const headGeom = new THREE.SphereGeometry(0.09, 8, 8);
    headGeom.scale(1.0, 1.15, 1.35);
    const headMesh = new THREE.Mesh(headGeom, this.latexMaterial);
    headMesh.position.set(0, 0.02, 0.05);
    this.headPivot.add(headMesh);

    const snoutGeom = new THREE.CapsuleGeometry(0.055, 0.12, 6, 8);
    snoutGeom.rotateX(Math.PI / 2);
    const snoutMesh = new THREE.Mesh(snoutGeom, this.latexMaterial);
    snoutMesh.position.set(0, -0.01, 0.18);
    this.headPivot.add(snoutMesh);

    const noseMesh = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), this.accentMaterial);
    noseMesh.position.set(0, -0.01, 0.28);
    this.headPivot.add(noseMesh);

    // VITAL HITBOX: HEAD
    this._addHitbox(this.headPivot, 0.22, 'head', new THREE.Vector3(0, 0.04, 0.12));

    // Ears
    this.earsPivot = new THREE.Group();
    this.earsPivot.position.set(0, 0.08, -0.02);
    this.headPivot.add(this.earsPivot);

    const earGeom = new THREE.CapsuleGeometry(0.032, 0.14, 6, 8);
    const leftEar = new THREE.Mesh(earGeom, this.latexMaterial);
    leftEar.position.set(-0.07, 0.06, -0.04);
    leftEar.rotation.set(0.3, -0.4, -0.6);
    this.earsPivot.add(leftEar);

    const rightEar = new THREE.Mesh(earGeom, this.latexMaterial);
    rightEar.position.set(0.07, 0.06, -0.04);
    rightEar.rotation.set(0.3, 0.4, 0.6);
    this.earsPivot.add(rightEar);

    // 4. Head Adornments (Antlers / Horns)
    if (this.isBuck) {
      this.antlerPivot = new THREE.Group();
      this.antlerPivot.position.set(0, 0.11, 0.02);
      this.headPivot.add(this.antlerPivot);

      if (this.biome === 'mountain') {
        this._buildBighornHorns(this.antlerPivot);
      } else if (this.biome === 'tropical') {
        this._buildAxisAntlers(this.antlerPivot);
      } else {
        this._buildWhitetailAntlers(this.antlerPivot);
      }

      this._addHitbox(this.antlerPivot, 0.26, 'body', new THREE.Vector3(0, 0.2, 0.05));
    } else if (this.biome === 'mountain') {
      // Ewes have tiny stub horns
      const eweHornGeom = new THREE.ConeGeometry(0.018, 0.06, 5);
      [-0.045, 0.045].forEach((side) => {
        const stub = new THREE.Mesh(eweHornGeom, this.antlerMaterial);
        stub.position.set(side, 0.11, 0.02);
        stub.rotation.set(-0.25, 0, side * -0.35);
        this.headPivot.add(stub);
      });
    }

    // 5. Legs
    this.legs = {
      LF: this._createLeg(-0.12, 0.16, true),
      RF: this._createLeg(0.12, 0.16, true),
      LH: this._createLeg(-0.12, -0.16, false),
      RH: this._createLeg(0.12, -0.16, false),
    };
  }

  // Temperate: Branching Whitetail Antlers
  _buildWhitetailAntlers(parent) {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), this.antlerMaterial);
    parent.add(crown);

    [-1, 1].forEach((side) => {
      const beamGroup = new THREE.Group();
      parent.add(beamGroup);

      const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.18, 5, 6), this.antlerMaterial);
      lower.position.set(side * 0.08, 0.11, -0.02);
      lower.rotation.set(-0.2, side * 0.2, -side * 0.45);
      beamGroup.add(lower);

      const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.08, 5, 6), this.antlerMaterial);
      brow.position.set(side * 0.07, 0.14, 0.06);
      brow.rotation.set(0.7, side * 0.3, -side * 0.2);
      beamGroup.add(brow);

      const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.16, 5, 6), this.antlerMaterial);
      upper.position.set(side * 0.14, 0.24, -0.04);
      upper.rotation.set(-0.4, -side * 0.3, side * 0.25);
      beamGroup.add(upper);

      const fork = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.08, 5, 6), this.antlerMaterial);
      fork.position.set(side * 0.18, 0.3, -0.08);
      fork.rotation.set(-0.8, side * 0.2, -side * 0.4);
      beamGroup.add(fork);
    });
  }

  // Tropical: Tall Swept Axis Stag Antlers
  _buildAxisAntlers(parent) {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), this.antlerMaterial);
    parent.add(crown);

    [-1, 1].forEach((side) => {
      const beamGroup = new THREE.Group();
      parent.add(beamGroup);

      // Long swept main beam
      const mainBeam = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.32, 5, 6), this.antlerMaterial);
      mainBeam.position.set(side * 0.1, 0.18, -0.04);
      mainBeam.rotation.set(-0.35, side * 0.15, -side * 0.3);
      beamGroup.add(mainBeam);

      // Long brow tine pointing forward-up
      const browTine = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.14, 5, 6), this.antlerMaterial);
      browTine.position.set(side * 0.06, 0.15, 0.08);
      browTine.rotation.set(0.85, side * 0.2, -side * 0.15);
      beamGroup.add(browTine);

      // High swept fork tine
      const topFork = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.12, 5, 6), this.antlerMaterial);
      topFork.position.set(side * 0.15, 0.34, -0.1);
      topFork.rotation.set(-0.6, -side * 0.2, side * 0.3);
      beamGroup.add(topFork);
    });
  }

  // Mountain: Massive Heavy CURLED Bighorn Ram Horns
  _buildBighornHorns(parent) {
    [-1, 1].forEach((side) => {
      const hornGroup = new THREE.Group();
      hornGroup.position.set(side * 0.07, 0.08, -0.02);
      parent.add(hornGroup);

      // Thick curled horn composed of curved capsule segments forming a heavy spiral curl
      const baseSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.16, 6, 8), this.antlerMaterial);
      baseSeg.position.set(side * 0.05, 0.08, -0.06);
      baseSeg.rotation.set(-0.65, side * 0.45, -side * 0.85);
      hornGroup.add(baseSeg);

      const midSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.16, 6, 8), this.antlerMaterial);
      midSeg.position.set(side * 0.12, 0.01, -0.14);
      midSeg.rotation.set(-1.4, side * 0.2, -side * 0.4);
      hornGroup.add(midSeg);

      const curlSeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.14, 5, 6), this.antlerMaterial);
      curlSeg.position.set(side * 0.11, -0.07, -0.06);
      curlSeg.rotation.set(-2.4, -side * 0.3, side * 0.5);
      hornGroup.add(curlSeg);

      const tipSeg = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.1, 5), this.antlerMaterial);
      tipSeg.position.set(side * 0.08, -0.05, 0.04);
      tipSeg.rotation.set(0.6, side * 0.3, -side * 0.4);
      hornGroup.add(tipSeg);
    });
  }

  _createLeg(xOffset, zOffset, isFront) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(xOffset, -0.02, zOffset);
    this.torsoGroup.add(hipPivot);

    hipPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.048, 6, 6), this.latexMaterial));

    const upperLength = isFront ? 0.22 : 0.24;
    const upperRadius = isFront ? 0.042 : 0.048;
    const upperMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(upperRadius, upperLength, 5, 6),
      this.latexMaterial
    );
    upperMesh.position.y = -upperLength * 0.5;
    hipPivot.add(upperMesh);

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -upperLength;
    hipPivot.add(kneePivot);

    kneePivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), this.latexMaterial));

    const lowerLength = 0.22;
    const lowerMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, lowerLength, 5, 6),
      this.latexMaterial
    );
    lowerMesh.position.y = -lowerLength * 0.5;
    kneePivot.add(lowerMesh);

    const footMesh = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), this.latexMaterial);
    footMesh.position.y = -lowerLength;
    kneePivot.add(footMesh);

    return { hipPivot, kneePivot, upperMesh, lowerMesh, footMesh, isFront };
  }

  _addHitbox(parentGroup, radius, part, localOffset) {
    const hitboxMesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 6, 6),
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
      targetX = (Math.random() - 0.5) * 9.5;
    }
    const targetZ = -4.0 - Math.random() * 8.0;
    this.waypoint.set(targetX, 0, targetZ);
  }

  _pickEdgeEscapeTree() {
    const p = this.group.position;
    const sideChoice = Math.random();
    if (sideChoice < 0.4) {
      this.waypoint.set(FIELD_BOUNDS.minX - 1.2, 0, THREE.MathUtils.clamp(p.z, -12.5, -4.5));
    } else if (sideChoice < 0.8) {
      this.waypoint.set(FIELD_BOUNDS.maxX + 1.2, 0, THREE.MathUtils.clamp(p.z, -12.5, -4.5));
    } else {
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
    sound.playWoundHiss();
    sound.playDeerSnort();

    this.group.scale.multiplyScalar(0.93);
    this.latexMaterial.color.offsetHSL(0, 0, -0.06);

    this.antlerSpringVel.set((Math.random() - 0.5) * 28.0, (Math.random() - 0.5) * 28.0);
    this.earSpringVel.set((Math.random() - 0.5) * 28.0, (Math.random() - 0.5) * 28.0);

    this.state = 'RETREATING';
    this.boundSpeed = 5.0;
    this.boundPhase = 0;
    this.stateTimer = 5.5;
    this._pickEdgeEscapeTree();
  }

  /**
   * Hit resolution with vital-zone & wounding rules:
   * - Male + 'head' / 'heart': INSTANT KILL (+150 pts, +50 bonus)
   * - Male + 'body': Wounded (1/3, 2/3), dies on 3rd hit (+100 pts)
   * - Female + ANY PART: INSTANT POP (-150 pts penalty, sad deflate + fail buzzer)
   */
  pop(part = 'body') {
    if (!this.isAlive) return null;

    // Female shot ANYWHERE: DIES INSTANTLY (-150 pts penalty)
    if (!this.isBuck) {
      this.isAlive = false;
      return {
        isKilled: true,
        isWounded: false,
        kind: this.kind,
        isBuck: false,
        points: -150,
        isBonus: false,
        bonusText: `${this.kind.toUpperCase()}! -150`,
        position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight, 0)),
        color: this.color,
        sound: 'doe_fail',
      };
    }

    // Male (Buck / Stag / Ram)
    const isVital = part === 'head' || part === 'heart';
    const isFar = this.group.position.z < -8.5;
    const isBounding = this.state === 'BOUNDING' || this.state === 'RETREATING';
    const isBonus = isFar || isBounding;

    if (isVital) {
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
        kind: this.kind,
        isBuck: true,
        points,
        isBonus,
        bonusText,
        position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight, 0)),
        color: this.color,
        sound: 'pop',
      };
    }

    // Male shot in non-vital area ('body', 'antler')
    this.hitsTaken += 1;

    if (this.hitsTaken >= 3) {
      this.isAlive = false;
      return {
        isKilled: true,
        isWounded: false,
        kind: this.kind,
        isBuck: true,
        points: 100,
        isBonus: false,
        bonusText: `+100 ${this.kind.toUpperCase()} DOWN!`,
        position: this.group.position.clone().add(new THREE.Vector3(0, this.standHeight, 0)),
        color: this.color,
        sound: 'pop',
      };
    }

    this._onWounded();

    return {
      isKilled: false,
      isWounded: true,
      kind: this.kind,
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

    if (this.state !== 'RETREATING' && this.spawnScale < 1.0) {
      this.spawnScale = Math.min(1.0, this.spawnScale + dt * 3.5);
      this.group.scale.setScalar(this.spawnScale);
    }

    this.stateTimer -= dt;
    this.galleryLifetime -= dt;

    if (this.galleryLifetime <= 0 && this.state !== 'RETREATING') {
      this.state = 'RETREATING';
      this.stateTimer = 6.0;
      this._pickEdgeEscapeTree();
    }

    this._updateStateMachine(dt);
    this._steerAndMove(dt, obstacles);
    this._animateLimbs(dt);
    this._updateSprings(dt);
  }

  _updateStateMachine(dt) {
    if (this.stateTimer > 0) return;

    switch (this.state) {
      case 'GRAZING':
        this.state = Math.random() < 0.65 ? 'CAUTIOUS_WALK' : 'GRAZING';
        this.stateTimer = 2.5 + Math.random() * 3.0;
        this._pickInteriorWaypoint(Math.random() < 0.5);
        break;

      case 'CAUTIOUS_WALK':
        if (Math.random() < 0.35) {
          this.state = 'GRAZING';
          this.stateTimer = 2.0 + Math.random() * 2.5;
        } else {
          this.state = 'CAUTIOUS_WALK';
          this.stateTimer = 2.5 + Math.random() * 3.0;
          this._pickInteriorWaypoint(true);
        }
        break;

      case 'ALERT_FREEZE':
        this.state = 'BOUNDING';
        this.boundPhase = 0;
        this.stateTimer = 2.8 + Math.random() * 2.2;
        this._pickInteriorWaypoint(true);
        break;

      case 'BOUNDING':
        this.state = 'CAUTIOUS_WALK';
        this.stateTimer = 2.5 + Math.random() * 2.5;
        this._pickInteriorWaypoint(false);
        break;

      case 'RETREATING':
        this.isAlive = false;
        break;
    }
  }

  _steerAndMove(dt, obstacles) {
    const p = this.group.position;

    let targetAngle = Math.atan2(this.waypoint.x - p.x, this.waypoint.z - p.z);

    // Obstacle avoidance
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      const dx = obs.x - p.x;
      const dz = obs.z - p.z;
      const dist = Math.hypot(dx, dz);
      const safeRadius = (obs.radius || 0.6) + 0.45;

      if (dist < safeRadius && dist > 0.01) {
        const obsAngle = Math.atan2(dx, dz);
        const diff = normalizeAngle(obsAngle - targetAngle);
        if (Math.abs(diff) < Math.PI * 0.5) {
          targetAngle += diff > 0 ? -0.85 : 0.85;
        }
      }
    }

    const angleDiff = normalizeAngle(targetAngle - this.heading);
    const turnRate = this.state === 'BOUNDING' || this.state === 'RETREATING' ? 5.2 : 2.8;
    this.heading += THREE.MathUtils.clamp(angleDiff, -turnRate * dt, turnRate * dt);
    this.heading = normalizeAngle(this.heading);
    this.group.rotation.y = this.heading;

    let currentSpeed = 0;
    if (this.state === 'CAUTIOUS_WALK') currentSpeed = this.walkSpeed;
    else if (this.state === 'BOUNDING') currentSpeed = this.boundSpeed;
    else if (this.state === 'RETREATING') currentSpeed = this.boundSpeed * 1.15;
    else if (this.state === 'GRAZING') currentSpeed = 0.15;

    const forwardX = Math.sin(this.heading);
    const forwardZ = Math.cos(this.heading);

    p.x += forwardX * currentSpeed * dt;
    p.z += forwardZ * currentSpeed * dt;

    if (this.state !== 'RETREATING') {
      p.x = THREE.MathUtils.clamp(p.x, FIELD_BOUNDS.minX, FIELD_BOUNDS.maxX);
      p.z = THREE.MathUtils.clamp(p.z, FIELD_BOUNDS.minZ, FIELD_BOUNDS.maxZ);
    }
  }

  _animateLimbs(dt) {
    const isBounding = this.state === 'BOUNDING' || this.state === 'RETREATING';

    if (isBounding) {
      this.boundPhase = (this.boundPhase + dt * 2.8) % 1.0;
      const p = this.boundPhase;

      const leap = Math.sin(p * Math.PI) * 0.32;
      this.torsoGroup.position.y = this.standHeight + leap;
      this.torsoGroup.rotation.x = Math.sin(p * Math.PI * 2.0) * 0.18;

      const frontKicking = Math.sin(p * Math.PI * 2.0);
      const hindKicking = Math.sin((p + 0.3) * Math.PI * 2.0);

      this.legs.LF.hipPivot.rotation.x = frontKicking * 0.7;
      this.legs.RF.hipPivot.rotation.x = frontKicking * 0.7;
      this.legs.LH.hipPivot.rotation.x = hindKicking * 0.8;
      this.legs.RH.hipPivot.rotation.x = hindKicking * 0.8;

      this.neckSegment.rotation.x = Math.PI * 0.12 + Math.sin(p * Math.PI * 2.0) * 0.12;
      this.headPivot.rotation.x = -Math.sin(p * Math.PI * 2.0) * 0.1;
      this.tailPivot.rotation.x = 0.5 + Math.sin(p * Math.PI * 4.0) * 0.3;
    } else if (this.state === 'CAUTIOUS_WALK') {
      this.walkCycle = (this.walkCycle + dt * 1.5) % 1.0;
      const w = this.walkCycle;

      this.torsoGroup.position.y = this.standHeight + Math.sin(w * Math.PI * 4.0) * 0.025;
      this.torsoGroup.rotation.z = Math.sin(w * Math.PI * 2.0) * 0.04;

      const phaseLF = w;
      const phaseRF = (w + 0.5) % 1.0;
      const phaseLH = (w + 0.75) % 1.0;
      const phaseRH = (w + 0.25) % 1.0;

      this.legs.LF.hipPivot.rotation.x = Math.sin(phaseLF * Math.PI * 2.0) * 0.45;
      this.legs.RF.hipPivot.rotation.x = Math.sin(phaseRF * Math.PI * 2.0) * 0.45;
      this.legs.LH.hipPivot.rotation.x = Math.sin(phaseLH * Math.PI * 2.0) * 0.45;
      this.legs.RH.hipPivot.rotation.x = Math.sin(phaseRH * Math.PI * 2.0) * 0.45;

      this.neckSegment.rotation.x = Math.PI * 0.12 + Math.sin(w * Math.PI * 2.0) * 0.06;
      this.tailPivot.rotation.z = Math.sin(w * Math.PI * 2.0) * 0.15;
    } else if (this.state === 'GRAZING') {
      this.torsoGroup.position.y = this.standHeight - 0.08;
      this.neckSegment.rotation.x = Math.PI * 0.55;
      this.headPivot.rotation.x = Math.PI * 0.15;
      this.tailPivot.rotation.x = 0.1;

      ['LF', 'RF', 'LH', 'RH'].forEach((k) => {
        this.legs[k].hipPivot.rotation.x = 0;
      });
    } else if (this.state === 'ALERT_FREEZE') {
      this.torsoGroup.position.y = this.standHeight;
      this.neckSegment.rotation.x = -Math.PI * 0.05;
      this.headPivot.rotation.x = -Math.PI * 0.05;
      this.tailPivot.rotation.x = 0.6;
    }
  }

  _updateSprings(dt) {
    const k = 140.0;
    const d = 10.0;

    const fAntlerX = -k * this.antlerSpringPos.x - d * this.antlerSpringVel.x;
    const fAntlerY = -k * this.antlerSpringPos.y - d * this.antlerSpringVel.y;
    this.antlerSpringVel.x += fAntlerX * dt;
    this.antlerSpringVel.y += fAntlerY * dt;
    this.antlerSpringPos.x += this.antlerSpringVel.x * dt;
    this.antlerSpringPos.y += this.antlerSpringVel.y * dt;

    if (this.antlerPivot) {
      this.antlerPivot.rotation.z = this.antlerSpringPos.x * 0.04;
      this.antlerPivot.rotation.x = this.antlerSpringPos.y * 0.04;
    }

    const fEarX = -k * this.earSpringPos.x - d * this.earSpringVel.x;
    const fEarY = -k * this.earSpringPos.y - d * this.earSpringVel.y;
    this.earSpringVel.x += fEarX * dt;
    this.earSpringVel.y += fEarY * dt;
    this.earSpringPos.x += this.earSpringVel.x * dt;
    this.earSpringPos.y += this.earSpringVel.y * dt;

    if (this.earsPivot) {
      this.earsPivot.rotation.z = this.earSpringPos.x * 0.05;
      this.earsPivot.rotation.x = this.earSpringPos.y * 0.05;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

// -------------------------------------------------------------
// ALL 6 THEMED BONUS CRITTERS (+50 pts each, 1-hit pop, fast & fun)
// -------------------------------------------------------------

/**
 * 1. BalloonSquirrel ('temperate'):
 * Bushy curled upright balloon tail, briskly hops/darts between tree trunks.
 */
export class BalloonSquirrel {
  constructor({ position = new THREE.Vector3(), heading = 0, color = null, isBonus = true } = {}) {
    this.kind = 'squirrel';
    this.isBuck = false;
    this.isAlive = true;
    this.heading = heading;
    this.isBonus = isBonus;
    this.speed = 2.6 + Math.random() * 0.7;
    this.lifetime = 14.0;
    this.hopTime = Math.random() * 5.0;

    this.color = color || CRITTER_PALETTES[Math.floor(Math.random() * CRITTER_PALETTES.length)];
    this.latexMaterial = new THREE.MeshPhongMaterial({
      color: this.color,
      shininess: 105,
      specular: 0x666666,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = heading;

    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);
    this.bodyGroup.position.y = 0.28;

    this.hitboxes = [];
    this._buildModel();
  }

  _buildModel() {
    // Plump upright body
    const bodyGeom = new THREE.SphereGeometry(0.12, 7, 7);
    bodyGeom.scale(0.85, 1.25, 0.95);
    const body = new THREE.Mesh(bodyGeom, this.latexMaterial);
    this.bodyGroup.add(body);

    // Cute squirrel head with pinch ears
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), this.latexMaterial);
    head.position.set(0, 0.16, 0.06);
    this.bodyGroup.add(head);

    [-0.04, 0.04].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 5), this.latexMaterial);
      ear.position.set(side, 0.24, 0.05);
      this.bodyGroup.add(ear);
    });

    // Bushy curled upright balloon tail
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, -0.04, -0.1);
    this.bodyGroup.add(this.tailGroup);

    const tailBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.14, 5, 6), this.latexMaterial);
    tailBase.position.set(0, 0.08, -0.06);
    tailBase.rotation.x = -0.5;
    this.tailGroup.add(tailBase);

    const tailBush = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), this.latexMaterial);
    tailBush.scale.set(0.8, 1.35, 1.1);
    tailBush.position.set(0, 0.22, -0.05);
    this.tailGroup.add(tailBush);

    // Hitbox
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 6, 6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.bodyGroup.add(hitSphere);
    this.hitboxes.push({ mesh: hitSphere, radius: 0.32, part: 'body', animal: this });
  }

  onShotFired() {
    this.speed *= 1.2;
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;
    return {
      kind: 'squirrel',
      isFatal: true,
      isKilled: true,
      isWounded: false,
      isVital: false,
      isBuck: false,
      points: 50,
      isBonus: true,
      bonusText: '+50 SQUIRREL!',
      position: this.group.position.clone().add(new THREE.Vector3(0, 0.3, 0)),
      color: this.color,
      sound: 'pop',
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.hopTime += dt * 5.5;
    const hop = Math.abs(Math.sin(this.hopTime)) * 0.16;
    this.bodyGroup.position.y = 0.28 + hop;

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    this.group.position.x += fwdX * this.speed * dt;
    this.group.position.z += fwdZ * this.speed * dt;

    if (this.group.position.x < FIELD_BOUNDS.minX - 0.5 || this.group.position.x > FIELD_BOUNDS.maxX + 0.5) {
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * 2. BalloonHare ('temperate'):
 * Tall balloon ears, fast zigzag hops across the clearing.
 */
export class BalloonHare {
  constructor({ position = new THREE.Vector3(), heading = 0, color = null, isBonus = true } = {}) {
    this.kind = 'hare';
    this.isBuck = false;
    this.isAlive = true;
    this.heading = heading;
    this.isBonus = isBonus;
    this.speed = 3.2 + Math.random() * 0.8;
    this.zigzagTimer = 0;
    this.hopCycle = Math.random() * 4.0;
    this.lifetime = 12.0;

    this.color = color || CRITTER_PALETTES[Math.floor(Math.random() * CRITTER_PALETTES.length)];
    this.latexMaterial = new THREE.MeshPhongMaterial({
      color: this.color,
      shininess: 105,
      specular: 0x666666,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = heading;

    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);
    this.bodyGroup.position.y = 0.25;

    this.hitboxes = [];
    this._buildModel();
  }

  _buildModel() {
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.16, 6, 8), this.latexMaterial);
    torso.rotation.x = 0.3;
    this.bodyGroup.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), this.latexMaterial);
    head.position.set(0, 0.16, 0.08);
    this.bodyGroup.add(head);

    // Tall balloon ears
    [-0.045, 0.045].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.22, 5, 6), this.latexMaterial);
      ear.position.set(side, 0.32, 0.06);
      ear.rotation.set(-0.15, 0, side * 0.18);
      this.bodyGroup.add(ear);
    });

    // Pompom tail
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.05, 5, 5), this.latexMaterial);
    tail.position.set(0, 0.04, -0.14);
    this.bodyGroup.add(tail);

    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 6, 6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.bodyGroup.add(hitSphere);
    this.hitboxes.push({ mesh: hitSphere, radius: 0.32, part: 'body', animal: this });
  }

  onShotFired() {
    this.heading = normalizeAngle(this.heading + (Math.random() - 0.5) * 1.5);
    this.group.rotation.y = this.heading;
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;
    return {
      kind: 'hare',
      isFatal: true,
      isKilled: true,
      isWounded: false,
      isVital: false,
      isBuck: false,
      points: 50,
      isBonus: true,
      bonusText: '+50 HARE!',
      position: this.group.position.clone().add(new THREE.Vector3(0, 0.3, 0)),
      color: this.color,
      sound: 'pop',
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.zigzagTimer += dt;
    if (this.zigzagTimer > 0.45) {
      this.zigzagTimer = 0;
      this.heading += (Math.random() - 0.5) * 0.9;
      this.group.rotation.y = this.heading;
    }

    this.hopCycle += dt * 6.5;
    const hop = Math.abs(Math.sin(this.hopCycle)) * 0.22;
    this.bodyGroup.position.y = 0.25 + hop;

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    this.group.position.x += fwdX * this.speed * dt;
    this.group.position.z += fwdZ * this.speed * dt;

    if (this.group.position.x < FIELD_BOUNDS.minX - 0.5 || this.group.position.x > FIELD_BOUNDS.maxX + 0.5) {
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * 3. BalloonMonkey ('tropical'):
 * Long curled balloon tail, energetic high hops/bounces across the jungle floor.
 */
export class BalloonMonkey {
  constructor({ position = new THREE.Vector3(), heading = 0, color = null, isBonus = true } = {}) {
    this.kind = 'monkey';
    this.isBuck = false;
    this.isAlive = true;
    this.heading = heading;
    this.isBonus = isBonus;
    this.speed = 2.8 + Math.random() * 0.8;
    this.bounceTime = Math.random() * 4.0;
    this.lifetime = 14.0;

    this.color = color || CRITTER_PALETTES[Math.floor(Math.random() * CRITTER_PALETTES.length)];
    this.latexMaterial = new THREE.MeshPhongMaterial({
      color: this.color,
      shininess: 105,
      specular: 0x666666,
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
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 6, 8), this.latexMaterial);
    torso.rotation.x = 0.2;
    this.bodyGroup.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), this.latexMaterial);
    head.position.set(0, 0.2, 0.08);
    this.bodyGroup.add(head);

    // Rounded monkey ears
    [-0.11, 0.11].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 5, 5), this.latexMaterial);
      ear.position.set(side, 0.22, 0.04);
      this.bodyGroup.add(ear);
    });

    // Limbs
    [-0.08, 0.08].forEach((side) => {
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.22, 4, 6), this.latexMaterial);
      arm.position.set(side, 0.06, 0.12);
      arm.rotation.x = -0.5;
      this.bodyGroup.add(arm);
    });

    // Long curled balloon tail
    const tailSeg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.2, 4, 6), this.latexMaterial);
    tailSeg1.position.set(0, -0.04, -0.16);
    tailSeg1.rotation.set(-0.8, 0, 0.3);
    this.bodyGroup.add(tailSeg1);

    const tailSeg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.18, 4, 6), this.latexMaterial);
    tailSeg2.position.set(0.05, 0.08, -0.26);
    tailSeg2.rotation.set(-2.0, 0, 0.5);
    this.bodyGroup.add(tailSeg2);

    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 6, 6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.bodyGroup.add(hitSphere);
    this.hitboxes.push({ mesh: hitSphere, radius: 0.35, part: 'body', animal: this });
  }

  onShotFired() {
    this.speed *= 1.25;
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;
    return {
      kind: 'monkey',
      isFatal: true,
      isKilled: true,
      isWounded: false,
      isVital: false,
      isBuck: false,
      points: 50,
      isBonus: true,
      bonusText: '+50 MONKEY!',
      position: this.group.position.clone().add(new THREE.Vector3(0, 0.4, 0)),
      color: this.color,
      sound: 'pop',
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.bounceTime += dt * 4.8;
    // High energetic hops/bounces
    const highBounce = Math.abs(Math.sin(this.bounceTime)) * 0.45;
    this.bodyGroup.position.y = 0.35 + highBounce;
    this.bodyGroup.rotation.x = Math.sin(this.bounceTime) * 0.18;

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    this.group.position.x += fwdX * this.speed * dt;
    this.group.position.z += fwdZ * this.speed * dt;

    if (this.group.position.x < FIELD_BOUNDS.minX - 0.5 || this.group.position.x > FIELD_BOUNDS.maxX + 0.5) {
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * 4. BalloonSnake ('tropical'):
 * Multi-segment glossy balloon serpent slithering in a smooth sine wave across the clearing!
 */
export class BalloonSnake {
  constructor({ position = new THREE.Vector3(), heading = 0, color = null, isBonus = true } = {}) {
    this.kind = 'snake';
    this.isBuck = false;
    this.isAlive = true;
    this.heading = heading;
    this.isBonus = isBonus;
    this.speed = 2.2 + Math.random() * 0.6;
    this.slitherTime = Math.random() * 5.0;
    this.lifetime = 14.0;

    this.color = color || CRITTER_PALETTES[Math.floor(Math.random() * CRITTER_PALETTES.length)];
    this.latexMaterial = new THREE.MeshPhongMaterial({
      color: this.color,
      shininess: 105,
      specular: 0x666666,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = heading;

    this.segments = [];
    this.hitboxes = [];
    this._buildModel();
  }

  _buildModel() {
    // 7 linked segments forming a smooth serpent
    const segCount = 7;
    const segGeom = new THREE.SphereGeometry(0.085, 6, 6);

    for (let i = 0; i < segCount; i++) {
      const segMesh = new THREE.Mesh(segGeom, this.latexMaterial);
      const scaleFactor = 1.0 - (i / segCount) * 0.45; // tapers to tail
      segMesh.scale.set(scaleFactor, scaleFactor * 0.8, scaleFactor * 1.25);
      segMesh.position.set(0, 0.08, -i * 0.16);
      this.group.add(segMesh);
      this.segments.push(segMesh);

      // Hitboxes on head and middle
      if (i === 0 || i === 3) {
        const hitSphere = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 6, 6),
          new THREE.MeshBasicMaterial({ visible: false })
        );
        segMesh.add(hitSphere);
        this.hitboxes.push({ mesh: hitSphere, radius: 0.32, part: 'body', animal: this });
      }
    }

    // Cute serpent tongue
    const tongue = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.005, 0.1),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    tongue.position.set(0, 0.06, 0.12);
    this.group.add(tongue);
  }

  onShotFired() {
    this.speed *= 1.2;
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;
    return {
      kind: 'snake',
      isFatal: true,
      isKilled: true,
      isWounded: false,
      isVital: false,
      isBuck: false,
      points: 50,
      isBonus: true,
      bonusText: '+50 JUNGLE SNAKE!',
      position: this.group.position.clone().add(new THREE.Vector3(0, 0.2, 0)),
      color: this.color,
      sound: 'pop',
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.slitherTime += dt * 5.0;

    // Multi-segment smooth sine wave ripple
    for (let i = 0; i < this.segments.length; i++) {
      const wave = Math.sin(this.slitherTime - i * 0.7) * 0.14;
      this.segments[i].position.x = wave;
      this.segments[i].rotation.y = Math.cos(this.slitherTime - i * 0.7) * 0.35;
    }

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    this.group.position.x += fwdX * this.speed * dt;
    this.group.position.z += fwdZ * this.speed * dt;

    if (this.group.position.x < FIELD_BOUNDS.minX - 0.5 || this.group.position.x > FIELD_BOUNDS.maxX + 0.5) {
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * 5. BalloonHawk ('mountain'):
 * Swooping aerial balloon hawk with flapping wings gliding across the alpine clearing at y = 2.0 to 3.8m!
 */
export class BalloonHawk {
  constructor({ position = new THREE.Vector3(), heading = 0, color = null, isBonus = true } = {}) {
    this.kind = 'hawk';
    this.isBuck = false;
    this.isAlive = true;
    this.heading = heading;
    this.isBonus = isBonus;
    this.speed = 3.6 + Math.random() * 1.0;
    this.flightTime = Math.random() * 5.0;
    this.lifetime = 12.0;

    this.color = color || CRITTER_PALETTES[Math.floor(Math.random() * CRITTER_PALETTES.length)];
    this.latexMaterial = new THREE.MeshPhongMaterial({
      color: this.color,
      shininess: 105,
      specular: 0x666666,
    });
    this.beakMat = new THREE.MeshPhongMaterial({
      color: 0xf59e0b,
      shininess: 105,
      specular: 0x666666,
    });

    this.group = new THREE.Group();
    // Start in aerial flight altitude (y = 2.0 to 3.8m)
    const initY = position.y > 1.5 ? position.y : 2.4 + Math.random() * 0.8;
    this.group.position.set(position.x, initY, position.z);
    this.group.rotation.y = heading;

    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);

    this.hitboxes = [];
    this._buildModel();
  }

  _buildModel() {
    // Sleek streamlined body
    const bodyGeom = new THREE.CapsuleGeometry(0.11, 0.35, 6, 8);
    bodyGeom.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(bodyGeom, this.latexMaterial);
    this.bodyGroup.add(body);

    // Beak
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 5), this.beakMat);
    beak.position.set(0, -0.01, 0.28);
    beak.rotation.x = Math.PI / 2;
    this.bodyGroup.add(beak);

    // Fan tail (-Z)
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 4), this.latexMaterial);
    tail.scale.set(1.4, 0.2, 1.0);
    tail.position.set(0, 0.02, -0.28);
    tail.rotation.x = -Math.PI / 2;
    this.bodyGroup.add(tail);

    // Flapping Wings
    this.leftWing = new THREE.Group();
    this.leftWing.position.set(-0.1, 0.02, 0.02);
    this.bodyGroup.add(this.leftWing);

    const lWingGeom = new THREE.BoxGeometry(0.42, 0.02, 0.18);
    const lWingMesh = new THREE.Mesh(lWingGeom, this.latexMaterial);
    lWingMesh.position.set(-0.21, 0, 0);
    this.leftWing.add(lWingMesh);

    this.rightWing = new THREE.Group();
    this.rightWing.position.set(0.1, 0.02, 0.02);
    this.bodyGroup.add(this.rightWing);

    const rWingMesh = new THREE.Mesh(lWingGeom, this.latexMaterial);
    rWingMesh.position.set(0.21, 0, 0);
    this.rightWing.add(rWingMesh);

    // Generous hitbox for VR aiming
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 6, 6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.bodyGroup.add(hitSphere);
    this.hitboxes.push({ mesh: hitSphere, radius: 0.42, part: 'body', animal: this });
  }

  onShotFired() {
    this.speed *= 1.25;
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;
    return {
      kind: 'hawk',
      isFatal: true,
      isKilled: true,
      isWounded: false,
      isVital: false,
      isBuck: false,
      points: 50,
      isBonus: true,
      bonusText: '+50 ALPINE HAWK!',
      position: this.group.position.clone(),
      color: this.color,
      sound: 'pop',
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.flightTime += dt * 6.5;

    // Wing flapping
    const flap = Math.sin(this.flightTime) * 0.48;
    this.leftWing.rotation.z = flap;
    this.rightWing.rotation.z = -flap;

    // Swoop smoothly between y = 2.0 and 3.8m
    this.group.position.y = 2.85 + Math.sin(this.flightTime * 0.45) * 0.75;
    this.bodyGroup.rotation.z = Math.sin(this.flightTime * 0.45) * 0.18;

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    this.group.position.x += fwdX * this.speed * dt;
    this.group.position.z += fwdZ * this.speed * dt;

    if (this.group.position.x < FIELD_BOUNDS.minX - 1.0 || this.group.position.x > FIELD_BOUNDS.maxX + 1.0) {
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * 6. BalloonMarmot ('mountain'):
 * Plump alpine marmot popping up and ducking down behind snowy boulders!
 */
export class BalloonMarmot {
  constructor({ position = new THREE.Vector3(), heading = 0, color = null, isBonus = true } = {}) {
    this.kind = 'marmot';
    this.isBuck = false;
    this.isAlive = true;
    this.heading = heading;
    this.isBonus = isBonus;
    this.timer = 0;
    this.state = 'POP_UP'; // 'POP_UP' | 'LOOK_AROUND' | 'DUCK_DOWN'
    this.lifetime = 14.0;

    this.color = color || CRITTER_PALETTES[Math.floor(Math.random() * CRITTER_PALETTES.length)];
    this.latexMaterial = new THREE.MeshPhongMaterial({
      color: this.color,
      shininess: 105,
      specular: 0x666666,
    });

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = heading;

    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);
    this.bodyGroup.position.y = -0.4; // starts tucked low behind boulder

    this.hitboxes = [];
    this._buildModel();
  }

  _buildModel() {
    // Plump upright pear-shaped marmot
    const bodyGeom = new THREE.SphereGeometry(0.16, 7, 7);
    bodyGeom.scale(1.0, 1.4, 1.0);
    const body = new THREE.Mesh(bodyGeom, this.latexMaterial);
    body.position.set(0, 0.22, 0);
    this.bodyGroup.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), this.latexMaterial);
    head.position.set(0, 0.44, 0.04);
    this.bodyGroup.add(head);

    // Chubby snout
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.045, 5, 5), this.latexMaterial);
    snout.position.set(0, 0.42, 0.12);
    this.bodyGroup.add(snout);

    // Small rounded ears
    [-0.08, 0.08].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 5), this.latexMaterial);
      ear.position.set(side, 0.52, 0.02);
      this.bodyGroup.add(ear);
    });

    // Paws tucked against chest
    [-0.06, 0.06].forEach((side) => {
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.035, 5, 5), this.latexMaterial);
      paw.position.set(side, 0.28, 0.14);
      this.bodyGroup.add(paw);
    });

    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 6, 6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.position.set(0, 0.32, 0);
    this.bodyGroup.add(hitSphere);
    this.hitboxes.push({ mesh: hitSphere, radius: 0.36, part: 'body', animal: this });
  }

  onShotFired() {
    // Quick duck on shot
    if (this.state === 'LOOK_AROUND') {
      this.state = 'DUCK_DOWN';
      this.timer = 0;
    }
  }

  pop() {
    if (!this.isAlive) return null;
    this.isAlive = false;
    return {
      kind: 'marmot',
      isFatal: true,
      isKilled: true,
      isWounded: false,
      isVital: false,
      isBuck: false,
      points: 50,
      isBonus: true,
      bonusText: '+50 MARMOT!',
      position: this.group.position.clone().add(new THREE.Vector3(0, 0.35, 0)),
      color: this.color,
      sound: 'pop',
    };
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.timer += dt;

    if (this.state === 'POP_UP') {
      const p = Math.min(1.0, this.timer / 0.35);
      this.bodyGroup.position.y = THREE.MathUtils.lerp(-0.4, 0.05, p);
      if (p >= 1.0) {
        this.state = 'LOOK_AROUND';
        this.timer = 0;
      }
    } else if (this.state === 'LOOK_AROUND') {
      this.bodyGroup.rotation.y = Math.sin(this.timer * 3.5) * 0.45;
      if (this.timer > 2.2) {
        this.state = 'DUCK_DOWN';
        this.timer = 0;
      }
    } else if (this.state === 'DUCK_DOWN') {
      const p = Math.min(1.0, this.timer / 0.35);
      this.bodyGroup.position.y = THREE.MathUtils.lerp(0.05, -0.4, p);
      if (p >= 1.0) {
        this.state = 'POP_UP';
        this.timer = 0;
      }
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

// Aliases for backward compatibility
export const BalloonRabbit = BalloonHare;
export const BalloonDog = BalloonSquirrel;
export const BalloonDuck = BalloonHawk;
