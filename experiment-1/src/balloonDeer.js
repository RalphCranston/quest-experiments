import * as THREE from 'three';
import { sound } from './audio.js';

// Playable gallery clearing bounds (strictly in front of back forest wall & behind counter)
// Strictly enforced: NEVER cross z > -2.8 toward the counter (z = -1.6) or player space!
export const FIELD_BOUNDS = {
  minX: -6.0,
  maxX: 6.0,
  minZ: -11.5,
  maxZ: -2.8,
};

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

// ---------------------------------------------------------------------------
// Procedural CanvasTextures for Animal Coats (Zero external asset dependencies)
// ---------------------------------------------------------------------------
function createProceduralTexture(width, height, drawFn) {
  if (typeof document === 'undefined') {
    return new THREE.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

// 1. Whitetail Tawny Fur Grain
const whitetailFurTex = createProceduralTexture(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#855938';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.strokeStyle = Math.random() < 0.5 ? '#684225' : '#a17049';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y + 8 + Math.random() * 12);
    ctx.stroke();
  }
});

// 2. Jungle Boar Coarse Bristles & Mottled Hide
const boarBristleTex = createProceduralTexture(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#302218';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.strokeStyle = Math.random() < 0.6 ? '#1b120c' : '#4d392b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 3, y + 6 + Math.random() * 10);
    ctx.stroke();
  }
  // Dark mottled spots
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = 'rgba(15, 10, 6, 0.4)';
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 15, 0, Math.PI * 2);
    ctx.fill();
  }
});

// 3. Alpine Ibex Rugged Ash-Brown Goat Coat
const ibexCoatTex = createProceduralTexture(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#665c52';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 450; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.strokeStyle = Math.random() < 0.5 ? '#4a4138' : '#7f7469';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y + 7 + Math.random() * 12);
    ctx.stroke();
  }
});

// 4. Banded Jungle Python Scales
const snakeScaleTex = createProceduralTexture(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#1b5e20';
  ctx.fillRect(0, 0, w, h);
  // Alternating gold and dark chevron bands
  for (let y = 0; y < h; y += 32) {
    ctx.fillStyle = (y / 32) % 2 === 0 ? '#f59e0b' : '#0f2913';
    ctx.fillRect(0, y, w, 14);
  }
  // Hexagon scales overlay
  for (let i = 0; i < 600; i++) {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.strokeRect(Math.random() * w, Math.random() * h, 8, 8);
  }
});

// 5. Raptor Plumage Texture
const hawkPlumageTex = createProceduralTexture(512, 512, (ctx, w, h) => {
  ctx.fillStyle = '#5c4033';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle = Math.random() < 0.5 ? '#fef3c7' : '#2b1d16';
    ctx.beginPath();
    ctx.ellipse(x, y, 4, 8, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
  }
});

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
 * BalloonDeer: Sculpted Primary Gallery Wildlife
 * - ROUND 1 TEMPERATE: Whitetail Buck ('buck') vs. Whitetail Doe ('doe')
 * - ROUND 2 TROPICAL: Jungle Boar ('boar') vs. Jungle Sow ('sow')
 * - ROUND 3 MOUNTAINS: Alpine Ibex ('ibex') vs. Alpine Ibex Female ('ibex_doe')
 *
 * Rules:
 * - Vital hit (Head / Heart) = INSTANT KILL (+150 pts)
 * - Male body = 3 hits (+100 pts)
 * - Female hit anywhere = -150 penalty!
 */
export class BalloonDeer {
  constructor({
    isBuck = true,
    position = new THREE.Vector3(0, 0, -6),
    heading = 0,
    color = null,
    initialState = 'GRAZING',
    biome = 'temperate',
  } = {}) {
    this.biome = biome;
    this.isBuck = isBuck;

    // Animal classification
    if (this.biome === 'tropical') {
      this.kind = isBuck ? 'boar' : 'sow';
    } else if (this.biome === 'mountain') {
      this.kind = isBuck ? 'ibex' : 'ibex_doe';
    } else {
      this.kind = isBuck ? 'buck' : 'doe';
    }

    this.hp = isBuck ? 3 : 1;
    this.maxHp = this.hp;
    this.isAlive = true;
    this.hitboxes = [];

    this.state = initialState;
    this.stateTimer = 2.0 + Math.random() * 3.0;
    this.walkCycle = 0;
    this.boundPhase = 0;
    this.heading = heading;
    this.targetHeading = heading;
    this.turnSpeed = 2.8;

    this.walkSpeed = 0.95 + Math.random() * 0.3;
    this.boundSpeed = 2.8 + Math.random() * 0.5;

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = this.heading;

    this.spawnScale = 0.15;
    this.group.scale.setScalar(this.spawnScale);

    // Dynamic Blob Ground Shadow
    this.blobShadow = new THREE.Mesh(blobShadowGeom, blobShadowMat);
    this.blobShadow.position.set(0, 0.015, 0);
    this.group.add(this.blobShadow);

    // Inner Model Group (rotated 180 deg so -Z-built models face local +Z forward)
    this.torsoGroup = new THREE.Group();
    this.torsoGroup.rotation.y = Math.PI;
    this.group.add(this.torsoGroup);

    this._lastCheckPos = position.clone();
    this._stuckTimer = 0;

    // Build dedicated biome model
    if (this.biome === 'tropical') {
      this._buildBoarModel();
    } else if (this.biome === 'mountain') {
      this._buildIbexModel();
    } else {
      this._buildWhitetailModel();
    }
  }

  // ---------------------------------------------------------------------------
  // 1. ROUND 1: Whitetail Deer (Buck / Doe)
  // Sculpted chest/flanks, white throat/belly/tail accents, branching antlers on buck
  // ---------------------------------------------------------------------------
  _buildWhitetailModel() {
    this.standHeight = 0.88;
    this.torsoGroup.position.y = this.standHeight;

    const coatMat = new THREE.MeshPhongMaterial({
      map: whitetailFurTex,
      color: 0x935f3b,
      shininess: 85,
      specular: 0x443322,
    });

    const whiteMat = new THREE.MeshPhongMaterial({
      color: 0xf8fafc,
      shininess: 95,
      specular: 0x555555,
    });

    const darkMat = new THREE.MeshPhongMaterial({
      color: 0x1f1610,
      shininess: 110,
      specular: 0x777777,
    });

    const antlerMat = new THREE.MeshPhongMaterial({
      color: 0xd6c7a1,
      shininess: 70,
      specular: 0x333333,
    });

    // 1. Muscular Chest & Torso
    const chestGeom = new THREE.SphereGeometry(0.32, 10, 8);
    chestGeom.scale(0.85, 1.0, 1.2);
    const chestMesh = new THREE.Mesh(chestGeom, coatMat);
    chestMesh.position.set(0, 0, -0.16);
    this.torsoGroup.add(chestMesh);

    const flankGeom = new THREE.SphereGeometry(0.28, 9, 8);
    flankGeom.scale(0.8, 0.92, 1.15);
    const flankMesh = new THREE.Mesh(flankGeom, coatMat);
    flankMesh.position.set(0, -0.02, 0.22);
    this.torsoGroup.add(flankMesh);

    // White throat patch & white belly undercarriage
    const throatMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.18, 4, 6), whiteMat);
    throatMesh.position.set(0, 0.08, -0.34);
    throatMesh.rotation.x = 0.55;
    this.torsoGroup.add(throatMesh);

    const bellyMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.32, 4, 6), whiteMat);
    bellyMesh.rotation.x = Math.PI / 2;
    bellyMesh.position.set(0, -0.16, 0.04);
    this.torsoGroup.add(bellyMesh);

    // 2. Heart Vital Target (Lower chest behind front legs)
    const heartMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    heartMesh.position.set(0, -0.08, -0.12);
    this.torsoGroup.add(heartMesh);
    this.hitboxes.push({ mesh: heartMesh, radius: 0.18, part: 'heart', animal: this });

    // Body Hitbox
    const bodyHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    bodyHitMesh.position.set(0, 0, 0.04);
    this.torsoGroup.add(bodyHitMesh);
    this.hitboxes.push({ mesh: bodyHitMesh, radius: 0.38, part: 'body', animal: this });

    // 3. Neck & Head
    this.neckSegment = new THREE.Group();
    this.neckSegment.position.set(0, 0.14, -0.36);
    this.neckSegment.rotation.x = 0.38;
    this.torsoGroup.add(this.neckSegment);

    const neckMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.32, 6, 8), coatMat);
    neckMesh.position.set(0, 0.14, 0);
    this.neckSegment.add(neckMesh);

    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.32, 0);
    this.headPivot.rotation.x = -0.38;
    this.neckSegment.add(this.headPivot);

    const skullMesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), coatMat);
    skullMesh.scale.set(0.85, 0.95, 1.25);
    this.headPivot.add(skullMesh);

    const snoutMesh = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 7), coatMat);
    snoutMesh.rotation.x = -Math.PI / 2;
    snoutMesh.position.set(0, -0.02, -0.16);
    this.headPivot.add(snoutMesh);

    const noseMesh = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), darkMat);
    noseMesh.position.set(0, -0.02, -0.27);
    this.headPivot.add(noseMesh);

    // Eyes
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), darkMat);
      eye.position.set(side * 0.1, 0.04, -0.06);
      this.headPivot.add(eye);
    });

    // Expressive ears
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 5), coatMat);
      ear.rotation.z = side * 0.65;
      ear.rotation.x = -0.25;
      ear.position.set(side * 0.11, 0.11, 0.04);
      this.headPivot.add(ear);
    });

    // Head Vital Hitbox
    const headHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    headHitMesh.position.set(0, 0.02, -0.1);
    this.headPivot.add(headHitMesh);
    this.hitboxes.push({ mesh: headHitMesh, radius: 0.2, part: 'head', animal: this });

    // Antlers on Bucks (Males only)
    if (this.isBuck) {
      [-1, 1].forEach((side) => {
        const antlerBase = new THREE.Group();
        antlerBase.position.set(side * 0.08, 0.12, -0.02);
        antlerBase.rotation.set(-0.35, side * 0.25, side * 0.35);
        this.headPivot.add(antlerBase);

        // Main Beam
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.42, 5), antlerMat);
        beam.position.set(0, 0.2, 0);
        antlerBase.add(beam);

        // Brow tine
        const brow = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.016, 0.15, 5), antlerMat);
        brow.position.set(0, 0.1, -0.06);
        brow.rotation.x = -0.8;
        antlerBase.add(brow);

        // G2 tine
        const g2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.18, 5), antlerMat);
        g2.position.set(side * 0.02, 0.28, 0.04);
        g2.rotation.z = side * 0.45;
        antlerBase.add(g2);
      });
    }

    // Tail with white underside
    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(0, 0.08, 0.44);
    this.torsoGroup.add(this.tailPivot);

    const tailUpper = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 5), coatMat);
    tailUpper.rotation.x = 2.2;
    this.tailPivot.add(tailUpper);

    const tailUnder = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.14, 5), whiteMat);
    tailUnder.rotation.x = 2.2;
    tailUnder.position.set(0, -0.015, 0);
    this.tailPivot.add(tailUnder);

    this._buildLegs(coatMat, darkMat, 0.46, 0.42);
  }

  // ---------------------------------------------------------------------------
  // 2. ROUND 2: Big Wild Pigs / Jungle Boars (Boar / Sow)
  // Dedicated heavy barrel body, bristled shoulder ridge, disc snout, curved ivory tusks on males
  // ---------------------------------------------------------------------------
  _buildBoarModel() {
    this.standHeight = 0.62;
    this.torsoGroup.position.y = this.standHeight;

    const hideMat = new THREE.MeshPhongMaterial({
      map: boarBristleTex,
      color: 0x453123,
      shininess: 75,
      specular: 0x332211,
    });

    const darkMat = new THREE.MeshPhongMaterial({
      color: 0x1a120c,
      shininess: 90,
      specular: 0x444444,
    });

    const tuskMat = new THREE.MeshPhongMaterial({
      color: 0xfffbeb,
      shininess: 110,
      specular: 0x888888,
    });

    // 1. Heavy Thick Barrel Body
    const bodyGeom = new THREE.SphereGeometry(0.42, 10, 8);
    bodyGeom.scale(0.85, 0.95, 1.45);
    const bodyMesh = new THREE.Mesh(bodyGeom, hideMat);
    bodyMesh.position.set(0, 0, 0);
    this.torsoGroup.add(bodyMesh);

    // Bristled Shoulder Ridge
    const ridgeGeom = new THREE.CapsuleGeometry(0.08, 0.58, 4, 6);
    const ridgeMesh = new THREE.Mesh(ridgeGeom, darkMat);
    ridgeMesh.rotation.x = Math.PI / 2;
    ridgeMesh.position.set(0, 0.32, -0.1);
    this.torsoGroup.add(ridgeMesh);

    // Heart Vital Target (behind front shoulder)
    const heartMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    heartMesh.position.set(0, -0.06, -0.15);
    this.torsoGroup.add(heartMesh);
    this.hitboxes.push({ mesh: heartMesh, radius: 0.22, part: 'heart', animal: this });

    // Body Hitbox
    const bodyHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.torsoGroup.add(bodyHitMesh);
    this.hitboxes.push({ mesh: bodyHitMesh, radius: 0.46, part: 'body', animal: this });

    // 2. Heavy Wedge Head sloping into Flat Disc Snout
    this.neckSegment = new THREE.Group();
    this.neckSegment.position.set(0, 0.08, -0.42);
    this.torsoGroup.add(this.neckSegment);

    this.headPivot = new THREE.Group();
    this.headPivot.rotation.x = 0.22;
    this.neckSegment.add(this.headPivot);

    const headGeom = new THREE.ConeGeometry(0.24, 0.45, 7);
    headGeom.rotateX(-Math.PI / 2);
    const headMesh = new THREE.Mesh(headGeom, hideMat);
    headMesh.position.set(0, 0, -0.16);
    this.headPivot.add(headMesh);

    // Flat Disc Snout with Nostrils
    const snoutDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.04, 8), darkMat);
    snoutDisc.rotation.x = Math.PI / 2;
    snoutDisc.position.set(0, 0, -0.38);
    this.headPivot.add(snoutDisc);

    // Nostrils
    [-0.03, 0.03].forEach((nx) => {
      const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.016, 5, 5), darkMat);
      nostril.position.set(nx, 0, -0.41);
      this.headPivot.add(nostril);
    });

    // Dark bead eyes
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), darkMat);
      eye.position.set(side * 0.12, 0.09, -0.14);
      this.headPivot.add(eye);
    });

    // Pointed cocked ears
    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 4), hideMat);
      ear.rotation.z = side * 0.55;
      ear.rotation.x = -0.3;
      ear.position.set(side * 0.15, 0.16, -0.05);
      this.headPivot.add(ear);
    });

    // Head Vital Hitbox
    const headHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    headHitMesh.position.set(0, 0, -0.22);
    this.headPivot.add(headHitMesh);
    this.hitboxes.push({ mesh: headHitMesh, radius: 0.24, part: 'head', animal: this });

    // BIG CURVED IVORY TUSKS ON MALES (Sows have NO tusks!)
    if (this.isBuck) {
      [-1, 1].forEach((side) => {
        const tuskGroup = new THREE.Group();
        tuskGroup.position.set(side * 0.095, -0.03, -0.32);
        this.headPivot.add(tuskGroup);

        const tuskGeom = new THREE.ConeGeometry(0.026, 0.22, 6);
        tuskGeom.rotateX(0.5);
        tuskGeom.rotateZ(side * -0.4);
        const tusk = new THREE.Mesh(tuskGeom, tuskMat);
        tusk.position.set(side * 0.02, 0.08, -0.02);
        tuskGroup.add(tusk);
      });
    }

    // Curled Tail
    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(0, 0.18, 0.55);
    this.torsoGroup.add(this.tailPivot);

    const tailMesh = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 6, 12, Math.PI * 1.6), darkMat);
    tailMesh.rotation.y = Math.PI / 2;
    this.tailPivot.add(tailMesh);

    // Sturdy short boar legs
    this._buildLegs(hideMat, darkMat, 0.32, 0.28);
  }

  // ---------------------------------------------------------------------------
  // 3. ROUND 3: Alpine Ibexes (Ibex / Ibex_doe)
  // Dedicated mountain-goat build, pale ash coat, dark dorsal stripe, goatee & massive curved scimitar horns on males
  // ---------------------------------------------------------------------------
  _buildIbexModel() {
    this.standHeight = 0.82;
    this.torsoGroup.position.y = this.standHeight;

    const coatMat = new THREE.MeshPhongMaterial({
      map: ibexCoatTex,
      color: 0x7c7368,
      shininess: 80,
      specular: 0x444444,
    });

    const darkMat = new THREE.MeshPhongMaterial({
      color: 0x221a15,
      shininess: 95,
      specular: 0x555555,
    });

    const hornMat = new THREE.MeshPhongMaterial({
      color: 0x4a4036,
      shininess: 90,
      specular: 0x555555,
    });

    // 1. Rugged Mountain Torso
    const torsoGeom = new THREE.SphereGeometry(0.34, 10, 8);
    torsoGeom.scale(0.85, 0.95, 1.25);
    const torsoMesh = new THREE.Mesh(torsoGeom, coatMat);
    this.torsoGroup.add(torsoMesh);

    // Dark dorsal stripe down the spine
    const dorsal = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.72), darkMat);
    dorsal.position.set(0, 0.3, 0);
    this.torsoGroup.add(dorsal);

    // Heart Vital Target
    const heartMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    heartMesh.position.set(0, -0.06, -0.14);
    this.torsoGroup.add(heartMesh);
    this.hitboxes.push({ mesh: heartMesh, radius: 0.19, part: 'heart', animal: this });

    // Body Hitbox
    const bodyHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.torsoGroup.add(bodyHitMesh);
    this.hitboxes.push({ mesh: bodyHitMesh, radius: 0.4, part: 'body', animal: this });

    // 2. Neck and Head
    this.neckSegment = new THREE.Group();
    this.neckSegment.position.set(0, 0.12, -0.34);
    this.neckSegment.rotation.x = 0.4;
    this.torsoGroup.add(this.neckSegment);

    const neckMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.28, 6, 8), coatMat);
    neckMesh.position.set(0, 0.14, 0);
    this.neckSegment.add(neckMesh);

    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 0.3, 0);
    this.headPivot.rotation.x = -0.35;
    this.neckSegment.add(this.headPivot);

    const headMesh = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.32, 7), coatMat);
    headMesh.rotation.x = -Math.PI / 2;
    headMesh.position.set(0, 0, -0.12);
    this.headPivot.add(headMesh);

    // Eyes
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), darkMat);
      eye.position.set(side * 0.09, 0.06, -0.06);
      this.headPivot.add(eye);
    });

    // Goatee Beard under chin on Males
    if (this.isBuck) {
      const beard = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 5), darkMat);
      beard.rotation.x = -0.5;
      beard.position.set(0, -0.11, -0.18);
      this.headPivot.add(beard);
    }

    // Head Vital Hitbox
    const headHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    headHitMesh.position.set(0, 0.02, -0.1);
    this.headPivot.add(headHitMesh);
    this.hitboxes.push({ mesh: headHitMesh, radius: 0.2, part: 'head', animal: this });

    // MASSIVE CURVED SCIMITAR HORNS ON MALES (Females have tiny subtle nubs)
    if (this.isBuck) {
      [-1, 1].forEach((side) => {
        const hornGroup = new THREE.Group();
        hornGroup.position.set(side * 0.06, 0.12, -0.02);
        this.headPivot.add(hornGroup);

        // 5 interconnected ridged segments arching dramatically backward
        for (let s = 0; s < 6; s++) {
          const segRadius = 0.042 - s * 0.005;
          const segGeom = new THREE.CylinderGeometry(segRadius * 0.85, segRadius, 0.14, 7);
          const segMesh = new THREE.Mesh(segGeom, hornMat);
          segMesh.position.set(0, s * 0.1, -s * 0.08);
          segMesh.rotation.x = -0.38 - s * 0.22;
          segMesh.rotation.z = side * (0.08 + s * 0.04);
          hornGroup.add(segMesh);

          // Transverse knotty ridge
          const ridge = new THREE.Mesh(new THREE.TorusGeometry(segRadius * 1.05, 0.008, 4, 10), darkMat);
          ridge.rotation.x = Math.PI / 2;
          ridge.position.copy(segMesh.position);
          hornGroup.add(ridge);
        }
      });
    } else {
      // Tiny female horn nubs
      [-1, 1].forEach((side) => {
        const nub = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 5), hornMat);
        nub.rotation.x = -0.3;
        nub.position.set(side * 0.05, 0.09, 0);
        this.headPivot.add(nub);
      });
    }

    // Short goat tail
    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(0, 0.1, 0.42);
    this.torsoGroup.add(this.tailPivot);

    const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 5), darkMat);
    tailMesh.rotation.x = 2.4;
    this.tailPivot.add(tailMesh);

    this._buildLegs(coatMat, darkMat, 0.42, 0.38);
  }

  _buildLegs(upperMat, lowerMat, upperLen = 0.44, lowerLen = 0.4) {
    this.legs = {};
    const legConfigs = [
      { name: 'LF', x: -0.16, z: -0.24, isFront: true },
      { name: 'RF', x: 0.16, z: -0.24, isFront: true },
      { name: 'LH', x: -0.16, z: 0.26, isFront: false },
      { name: 'RH', x: 0.16, z: 0.26, isFront: false },
    ];

    legConfigs.forEach((cfg) => {
      const hip = new THREE.Group();
      hip.position.set(cfg.x, -0.06, cfg.z);
      this.torsoGroup.add(hip);

      const upperMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, upperLen, 4, 6), upperMat);
      upperMesh.position.set(0, -upperLen * 0.5, 0);
      hip.add(upperMesh);

      const knee = new THREE.Group();
      knee.position.set(0, -upperLen, 0);
      hip.add(knee);

      const lowerMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, lowerLen, 4, 6), lowerMat);
      lowerMesh.position.set(0, -lowerLen * 0.5, 0);
      knee.add(lowerMesh);

      const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.055), lowerMat);
      hoof.position.set(0, -lowerLen - 0.02, 0.01);
      knee.add(hoof);

      this.legs[cfg.name] = { hipPivot: hip, kneePivot: knee };
    });
  }

  // --- Hit Resolution & Scoring Rules ---
  pop(hitPart = 'body') {
    if (!this.isAlive) return null;

    const isFemale = (
      this.kind === 'doe' ||
      this.kind === 'sow' ||
      this.kind === 'ibex_doe' ||
      this.kind === 'hind' ||
      this.kind === 'ewe'
    );

    // FEMALE PENALTY RULE: Any hit on female = instant -150 penalty!
    if (isFemale) {
      this.isAlive = false;
      let label = 'DOE';
      if (this.kind === 'sow') label = 'SOW';
      else if (this.kind === 'ibex_doe' || this.kind === 'ewe') label = 'IBEX FEMALE';

      return {
        points: -150,
        bonusText: `${label} PENALTY! -150`,
        position: this.group.position.clone(),
        color: 0xef4444,
        isKilled: true,
        isFatal: true,
        sound: 'doe_fail',
        isBuck: false,
        kind: this.kind,
      };
    }

    // MALE HUNTING RULES:
    let animalLabel = 'BUCK';
    if (this.kind === 'boar') animalLabel = 'BOAR';
    else if (this.kind === 'ibex') animalLabel = 'IBEX';

    // Vital Hit (Head or Heart): INSTANT KILL (+150 pts)!
    if (hitPart === 'head' || hitPart === 'heart') {
      this.isAlive = false;
      return {
        points: 150,
        bonusText: hitPart === 'heart' ? `VITAL HEART SHOT! +150` : `VITAL HEAD SHOT! +150`,
        position: this.group.position.clone(),
        color: 0x4ade80,
        isKilled: true,
        isFatal: true,
        sound: 'balloon_pop',
        isBuck: true,
        kind: this.kind,
      };
    }

    // Body Hit: Requires 3 hits (+100 pts)
    this.hp -= 1;
    if (this.hp <= 0) {
      this.isAlive = false;
      return {
        points: 100,
        bonusText: `${animalLabel} DOWN! +100`,
        position: this.group.position.clone(),
        color: 0x38bdf8,
        isKilled: true,
        isFatal: true,
        sound: 'balloon_pop',
        isBuck: true,
        kind: this.kind,
      };
    }

    // Non-fatal wound: flee!
    this.state = 'BOUNDING';
    this.heading = normalizeAngle(this.heading + Math.PI * 0.8 + (Math.random() - 0.5) * 0.4);
    return {
      points: 0,
      bonusText: `BODY HIT! (HP ${this.hp}/${this.maxHp})`,
      position: this.group.position.clone(),
      color: 0xf97316,
      isKilled: false,
      isFatal: false,
      sound: 'wound_hiss',
      isBuck: true,
      kind: this.kind,
    };
  }

  onShotFired(origin, wasHit) {
    if (!this.isAlive) return;
    const dist = this.group.position.distanceTo(origin);
    if (dist < 9.0 && (this.state === 'GRAZING' || this.state === 'CAUTIOUS_WALK')) {
      this.state = 'BOUNDING';
      this.stateTimer = 3.5 + Math.random() * 2.5;
      const fleeAngle = Math.atan2(this.group.position.x - origin.x, this.group.position.z - origin.z);
      this.targetHeading = normalizeAngle(fleeAngle + (Math.random() - 0.5) * 0.6);
    }
  }

  update(dt, allAnimals = [], obstacles = []) {
    if (!this.isAlive) return;

    if (this.spawnScale < 1.0) {
      this.spawnScale = Math.min(1.0, this.spawnScale + dt * 2.8);
      this.group.scale.setScalar(this.spawnScale);
    }

    this.stateTimer -= dt;
    if (this.stateTimer <= 0) {
      if (this.state === 'GRAZING') {
        this.state = 'CAUTIOUS_WALK';
        this.stateTimer = 3.0 + Math.random() * 4.0;
        this.targetHeading = normalizeAngle(this.heading + (Math.random() - 0.5) * 1.2);
      } else if (this.state === 'CAUTIOUS_WALK') {
        this.state = Math.random() < 0.6 ? 'GRAZING' : 'CAUTIOUS_WALK';
        this.stateTimer = 2.5 + Math.random() * 3.5;
        this.targetHeading = normalizeAngle(this.heading + (Math.random() - 0.5) * 1.5);
      } else if (this.state === 'BOUNDING') {
        this.state = 'CAUTIOUS_WALK';
        this.stateTimer = 3.0 + Math.random() * 3.0;
      }
    }

    this._move(dt, obstacles, allAnimals);
    this._animateLimbs(dt);
  }

  _move(dt, obstacles, allAnimals = []) {
    const angleDiff = normalizeAngle(this.targetHeading - this.heading);
    this.heading = normalizeAngle(this.heading + THREE.MathUtils.clamp(angleDiff, -this.turnSpeed * dt, this.turnSpeed * dt));
    this.group.rotation.y = this.heading;

    let currentSpeed = 0;
    if (this.state === 'CAUTIOUS_WALK') currentSpeed = this.walkSpeed;
    else if (this.state === 'BOUNDING') currentSpeed = this.boundSpeed;
    else if (this.state === 'GRAZING') currentSpeed = 0.12;

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);

    const p = this.group.position;
    p.x += fwdX * currentSpeed * dt;
    p.z += fwdZ * currentSpeed * dt;

    // Gentle Obstacle Avoidance
    for (let i = 0; i < obstacles.length; i++) {
      const ob = obstacles[i];
      const dx = p.x - ob.x;
      const dz = p.z - ob.z;
      const dist = Math.hypot(dx, dz);
      const minDist = ob.radius + 0.45;
      if (dist < minDist && dist > 0.001) {
        const push = ((minDist - dist) / dist) * 0.6;
        p.x += dx * push;
        p.z += dz * push;
        this.targetHeading = normalizeAngle(Math.atan2(dx, dz) + (Math.random() - 0.5) * 0.4);
      }
    }

    // Animal-to-Animal Separation (prevents bunching or wedging together)
    for (let i = 0; i < allAnimals.length; i++) {
      const other = allAnimals[i];
      if (!other || other === this || !other.isAlive || !other.group) continue;
      const dx = p.x - other.group.position.x;
      const dz = p.z - other.group.position.z;
      const dist = Math.hypot(dx, dz);
      const minSep = 1.35;
      if (dist < minSep && dist > 0.001) {
        const push = ((minSep - dist) / dist) * 0.5;
        p.x += dx * push;
        p.z += dz * push;
        if (this.state === 'CAUTIOUS_WALK' || this.state === 'BOUNDING') {
          this.targetHeading = normalizeAngle(Math.atan2(dx, dz) + (Math.random() - 0.5) * 0.5);
        }
      }
    }

    // Anti-Stuck Watchdog: if moving state stalls for 0.8s, steer toward clearing center
    if (this.state === 'CAUTIOUS_WALK' || this.state === 'BOUNDING') {
      this._stuckTimer += dt;
      if (this._stuckTimer >= 0.8) {
        const moved = Math.hypot(p.x - this._lastCheckPos.x, p.z - this._lastCheckPos.z);
        this._lastCheckPos.copy(p);
        this._stuckTimer = 0;
        if (moved < 0.1) {
          this.targetHeading = normalizeAngle(Math.atan2(0 - p.x, -6.5 - p.z) + (Math.random() - 0.5) * 0.6);
        }
      }
    } else {
      this._stuckTimer = 0;
      this._lastCheckPos.copy(p);
    }

    // STRICT BOUNDS ENFORCEMENT & REFLECTION (Never cross z > -2.8 toward player!)
    if (p.x < FIELD_BOUNDS.minX) {
      p.x = FIELD_BOUNDS.minX;
      this.heading = normalizeAngle(-this.heading);
      this.targetHeading = this.heading;
    } else if (p.x > FIELD_BOUNDS.maxX) {
      p.x = FIELD_BOUNDS.maxX;
      this.heading = normalizeAngle(-this.heading);
      this.targetHeading = this.heading;
    }

    if (p.z > FIELD_BOUNDS.maxZ) {
      p.z = FIELD_BOUNDS.maxZ;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.targetHeading = this.heading;
    } else if (p.z < FIELD_BOUNDS.minZ) {
      p.z = FIELD_BOUNDS.minZ;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.targetHeading = this.heading;
    }
  }

  _animateLimbs(dt) {
    const isBounding = this.state === 'BOUNDING';

    if (isBounding) {
      this.boundPhase = (this.boundPhase + dt * 3.2) % 1.0;
      const p = this.boundPhase;

      const leap = Math.sin(p * Math.PI) * 0.28;
      this.torsoGroup.position.y = this.standHeight + leap;
      this.torsoGroup.rotation.x = Math.sin(p * Math.PI * 2.0) * 0.16;

      const frontKicking = Math.sin(p * Math.PI * 2.0);
      const hindKicking = Math.sin((p + 0.3) * Math.PI * 2.0);

      this.legs.LF.hipPivot.rotation.x = frontKicking * 0.65;
      this.legs.RF.hipPivot.rotation.x = frontKicking * 0.65;
      this.legs.LH.hipPivot.rotation.x = hindKicking * 0.75;
      this.legs.RH.hipPivot.rotation.x = hindKicking * 0.75;
    } else if (this.state === 'CAUTIOUS_WALK') {
      this.walkCycle = (this.walkCycle + dt * 1.8) % 1.0;
      const w = this.walkCycle * Math.PI * 2.0;

      this.torsoGroup.position.y = this.standHeight + Math.sin(w * 2.0) * 0.03;
      this.torsoGroup.rotation.x = 0;

      this.legs.LF.hipPivot.rotation.x = Math.sin(w) * 0.42;
      this.legs.RF.hipPivot.rotation.x = -Math.sin(w) * 0.42;
      this.legs.LH.hipPivot.rotation.x = -Math.sin(w) * 0.42;
      this.legs.RH.hipPivot.rotation.x = Math.sin(w) * 0.42;
    } else {
      // Grazing
      this.torsoGroup.position.y = this.standHeight;
      this.torsoGroup.rotation.x = 0.12;
      this.neckSegment.rotation.x = 0.65;
      this.headPivot.rotation.x = -0.55;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

// ===========================================================================
// SECONDARY / BONUS ANIMALS (+50 pts, 1-hit pop, strictly z in [-11.5, -2.8])
// ===========================================================================

/**
 * 1. BalloonSquirrel (Round 1 Temperate Bonus):
 * Bushy multi-puff curled tail, ears, paws, darting fast between cover
 */
export class BalloonSquirrel {
  constructor({ position = new THREE.Vector3(), heading = 0, color = 0xd97706, isBonus = true } = {}) {
    this.kind = 'squirrel';
    this.label = 'Squirrel';
    this.isBonus = true;
    this.isBuck = false;
    this.isAlive = true;
    this.lifetime = 7.5 + Math.random() * 1.5;
    this.speed = 1.8 + Math.random() * 0.4;
    this.heading = heading;
    this.color = color;
    this.hitboxes = [];

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = this.heading;

    const shadow = new THREE.Mesh(blobShadowGeom, blobShadowMat);
    shadow.scale.set(0.35, 0.35, 0.35);
    shadow.position.set(0, 0.015, 0);
    this.group.add(shadow);

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.y = 0.24;
    this.group.add(this.bodyGroup);

    this.hopTime = Math.random() * Math.PI * 2;
    this._buildModel();
  }

  _buildModel() {
    const mat = new THREE.MeshPhongMaterial({
      map: whitetailFurTex,
      color: this.color,
      shininess: 90,
      specular: 0x444444,
    });
    const whiteMat = new THREE.MeshPhongMaterial({ color: 0xfef3c7, shininess: 80 });
    const darkMat = new THREE.MeshPhongMaterial({ color: 0x1f1610, shininess: 100 });

    // Torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mat);
    torso.scale.set(0.85, 1.1, 0.9);
    this.bodyGroup.add(torso);

    // Cream belly
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), whiteMat);
    belly.position.set(0, -0.02, 0.06);
    this.bodyGroup.add(belly);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 7, 7), mat);
    head.position.set(0, 0.12, 0.08);
    this.bodyGroup.add(head);

    // Nose & Eyes
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 5), darkMat);
    nose.position.set(0, 0.12, 0.17);
    this.bodyGroup.add(nose);

    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 5), darkMat);
      eye.position.set(s * 0.06, 0.15, 0.12);
      this.bodyGroup.add(eye);

      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.06, 4), mat);
      ear.position.set(s * 0.065, 0.22, 0.05);
      this.bodyGroup.add(ear);
    });

    // Paws holding acorn
    const acorn = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 5), darkMat);
    acorn.position.set(0, 0.05, 0.14);
    this.bodyGroup.add(acorn);

    // Bushy Multi-Puff Curled Tail (4 overlapping spheres arching up over back)
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, -0.04, -0.1);
    this.bodyGroup.add(tailGroup);

    const tailPuffs = [
      { y: 0.06, z: -0.06, r: 0.08 },
      { y: 0.16, z: -0.12, r: 0.11 },
      { y: 0.28, z: -0.1, r: 0.13 },
      { y: 0.36, z: -0.02, r: 0.1 },
    ];
    tailPuffs.forEach((tp) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(tp.r, 7, 7), mat);
      puff.position.set(0, tp.y, tp.z);
      tailGroup.add(puff);
    });

    // Hitbox
    const hitMesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.set(0, 0.12, 0);
    this.bodyGroup.add(hitMesh);
    this.hitboxes.push({ mesh: hitMesh, radius: 0.24, part: 'body', animal: this });
  }

  pop() {
    this.isAlive = false;
    sound.playBonusDing();
    return {
      points: 50,
      bonusText: 'SQUIRREL POP! +50',
      position: this.group.position.clone(),
      color: this.color,
      isKilled: true,
      isFatal: true,
      sound: 'balloon_pop',
      isBonus: true,
      isBuck: false,
      kind: this.kind,
    };
  }

  onShotFired(origin, wasHit) {
    if (!this.isAlive) return;
    this.speed *= 1.4;
    this.heading = normalizeAngle(this.heading + Math.PI * 0.7);
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.hopTime += dt * 6.0;
    this.bodyGroup.position.y = 0.24 + Math.abs(Math.sin(this.hopTime)) * 0.14;

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    this.group.position.x += fwdX * this.speed * dt;
    this.group.position.z += fwdZ * this.speed * dt;

    // STRICT BOUNDS & ACCURATE REFLECTION MATH
    if (this.group.position.x < -6.0) {
      this.group.position.x = -6.0;
      this.heading = normalizeAngle(-this.heading);
      this.group.rotation.y = this.heading;
    } else if (this.group.position.x > 6.0) {
      this.group.position.x = 6.0;
      this.heading = normalizeAngle(-this.heading);
      this.group.rotation.y = this.heading;
    }

    if (this.group.position.z > -2.8) {
      this.group.position.z = -2.8;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    } else if (this.group.position.z < -11.5) {
      this.group.position.z = -11.5;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * 2. BalloonRabbit (alias BalloonHare, Round 1 Temperate Bonus):
 * Tall pink-lined ears, cotton tail, fast zigzag hops
 */
export class BalloonRabbit {
  constructor({ position = new THREE.Vector3(), heading = 0, color = 0xf43f5e, isBonus = true } = {}) {
    this.kind = 'rabbit';
    this.label = 'Rabbit';
    this.isBonus = true;
    this.isBuck = false;
    this.isAlive = true;
    this.lifetime = 7.5 + Math.random() * 1.5;
    this.speed = 2.2 + Math.random() * 0.5;
    this.heading = heading;
    this.color = color;
    this.hitboxes = [];

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = this.heading;

    const shadow = new THREE.Mesh(blobShadowGeom, blobShadowMat);
    shadow.scale.set(0.38, 0.38, 0.38);
    shadow.position.set(0, 0.015, 0);
    this.group.add(shadow);

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.y = 0.28;
    this.group.add(this.bodyGroup);

    this.hopTime = Math.random() * Math.PI * 2;
    this._buildModel();
  }

  _buildModel() {
    const mat = new THREE.MeshPhongMaterial({ color: this.color, shininess: 95, specular: 0x444444 });
    const pinkMat = new THREE.MeshPhongMaterial({ color: 0xfda4af, shininess: 90 });
    const whiteMat = new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 85 });
    const darkMat = new THREE.MeshPhongMaterial({ color: 0x111827, shininess: 100 });

    // Round Torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mat);
    torso.scale.set(0.85, 1.0, 1.25);
    this.bodyGroup.add(torso);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), mat);
    head.position.set(0, 0.12, 0.12);
    this.bodyGroup.add(head);

    // Pink twitching nose & dark eyes
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 5, 5), pinkMat);
    nose.position.set(0, 0.1, 0.22);
    this.bodyGroup.add(nose);

    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 5, 5), darkMat);
      eye.position.set(s * 0.07, 0.15, 0.16);
      this.bodyGroup.add(eye);

      // TALL EARS with Pink Lining
      const earGroup = new THREE.Group();
      earGroup.position.set(s * 0.06, 0.22, 0.06);
      earGroup.rotation.z = s * 0.18;
      earGroup.rotation.x = -0.15;
      this.bodyGroup.add(earGroup);

      const earBack = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.26, 4, 6), mat);
      earBack.position.set(0, 0.13, 0);
      earGroup.add(earBack);

      const earFront = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.2, 4, 6), pinkMat);
      earFront.position.set(0, 0.11, 0.015);
      earGroup.add(earFront);
    });

    // Fluffy Cotton Puff Tail
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), whiteMat);
    tail.position.set(0, 0.04, -0.18);
    this.bodyGroup.add(tail);

    // Hitbox
    const hitMesh = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.set(0, 0.12, 0);
    this.bodyGroup.add(hitMesh);
    this.hitboxes.push({ mesh: hitMesh, radius: 0.26, part: 'body', animal: this });
  }

  pop() {
    this.isAlive = false;
    sound.playBonusDing();
    return {
      points: 50,
      bonusText: 'RABBIT POP! +50',
      position: this.group.position.clone(),
      color: this.color,
      isKilled: true,
      isFatal: true,
      sound: 'balloon_pop',
      isBonus: true,
      isBuck: false,
      kind: this.kind,
    };
  }

  onShotFired(origin, wasHit) {
    if (!this.isAlive) return;
    this.speed *= 1.4;
    this.heading = normalizeAngle(this.heading + Math.PI * 0.65);
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.hopTime += dt * 7.5;
    this.bodyGroup.position.y = 0.28 + Math.abs(Math.sin(this.hopTime)) * 0.18;

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    this.group.position.x += fwdX * this.speed * dt;
    this.group.position.z += fwdZ * this.speed * dt;

    // STRICT BOUNDS & REFLECTION
    if (this.group.position.x < -6.0) {
      this.group.position.x = -6.0;
      this.heading = normalizeAngle(-this.heading);
      this.group.rotation.y = this.heading;
    } else if (this.group.position.x > 6.0) {
      this.group.position.x = 6.0;
      this.heading = normalizeAngle(-this.heading);
      this.group.rotation.y = this.heading;
    }

    if (this.group.position.z > -2.8) {
      this.group.position.z = -2.8;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    } else if (this.group.position.z < -11.5) {
      this.group.position.z = -11.5;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

export const BalloonHare = BalloonRabbit;

/**
 * 3. BalloonSnake (Round 2 Tropical Bonus):
 * Banded glossy jungle python, multi-segment tapered body, forked tongue, sine-wave slither
 */
export class BalloonSnake {
  constructor({ position = new THREE.Vector3(), heading = 0, color = 0x10b981, isBonus = true } = {}) {
    this.kind = 'snake';
    this.label = 'Snake';
    this.isBonus = true;
    this.isBuck = false;
    this.isAlive = true;
    this.lifetime = 8.0 + Math.random() * 1.5;
    this.speed = 1.5 + Math.random() * 0.4;
    this.heading = heading;
    this.color = color;
    this.hitboxes = [];

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = this.heading;

    const shadow = new THREE.Mesh(blobShadowGeom, blobShadowMat);
    shadow.scale.set(0.45, 0.45, 0.45);
    shadow.position.set(0, 0.015, 0);
    this.group.add(shadow);

    this.segments = [];
    this.slitherTime = Math.random() * Math.PI * 2;
    this._buildModel();
  }

  _buildModel() {
    const mat = new THREE.MeshPhongMaterial({
      map: snakeScaleTex,
      color: this.color,
      shininess: 105,
      specular: 0x669966,
    });
    const redMat = new THREE.MeshPhongMaterial({ color: 0xef233c, shininess: 95 });
    const eyeMat = new THREE.MeshPhongMaterial({ color: 0xfacc15, shininess: 110 });

    // 8 interconnected tapered body segments
    const count = 8;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const radius = 0.09 * (1.0 - t * 0.65);
      const segMesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 7, 7), mat);
      segMesh.position.set(0, radius + 0.02, -i * 0.12);
      this.group.add(segMesh);
      this.segments.push(segMesh);
    }

    // Sculpted Viper Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 7), mat);
    head.scale.set(0.9, 0.65, 1.3);
    head.position.set(0, 0.11, 0.1);
    this.group.add(head);

    // Yellow slit eyes
    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 5, 5), eyeMat);
      eye.position.set(s * 0.065, 0.13, 0.12);
      this.group.add(eye);
    });

    // Forked Red Tongue
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.005, 0.09), redMat);
    tongue.position.set(0, 0.09, 0.22);
    this.group.add(tongue);

    // Hitbox
    const hitMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.set(0, 0.11, 0);
    this.group.add(hitMesh);
    this.hitboxes.push({ mesh: hitMesh, radius: 0.28, part: 'body', animal: this });
  }

  pop() {
    this.isAlive = false;
    sound.playBonusDing();
    return {
      points: 50,
      bonusText: 'SNAKE POP! +50',
      position: this.group.position.clone(),
      color: this.color,
      isKilled: true,
      isFatal: true,
      sound: 'balloon_pop',
      isBonus: true,
      isBuck: false,
      kind: this.kind,
    };
  }

  onShotFired(origin, wasHit) {
    if (!this.isAlive) return;
    this.speed *= 1.4;
    this.heading = normalizeAngle(this.heading + Math.PI * 0.7);
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.slitherTime += dt * 6.5;

    // Sine-wave slither oscillation across segments
    for (let i = 0; i < this.segments.length; i++) {
      const seg = this.segments[i];
      seg.position.x = Math.sin(this.slitherTime - i * 0.6) * 0.08;
    }

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    this.group.position.x += fwdX * this.speed * dt;
    this.group.position.z += fwdZ * this.speed * dt;

    // STRICT BOUNDS & REFLECTION
    if (this.group.position.x < -6.0) {
      this.group.position.x = -6.0;
      this.heading = normalizeAngle(-this.heading);
      this.group.rotation.y = this.heading;
    } else if (this.group.position.x > 6.0) {
      this.group.position.x = 6.0;
      this.heading = normalizeAngle(-this.heading);
      this.group.rotation.y = this.heading;
    }

    if (this.group.position.z > -2.8) {
      this.group.position.z = -2.8;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    } else if (this.group.position.z < -11.5) {
      this.group.position.z = -11.5;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * 4. BalloonMonkey (Round 2 Tropical Bonus):
 * Sculpted monkey, tan face/belly mask, rounded ears, long curled tail, energetic hops
 */
export class BalloonMonkey {
  constructor({ position = new THREE.Vector3(), heading = 0, color = 0x8b5cf6, isBonus = true } = {}) {
    this.kind = 'monkey';
    this.label = 'Monkey';
    this.isBonus = true;
    this.isBuck = false;
    this.isAlive = true;
    this.lifetime = 7.5 + Math.random() * 1.5;
    this.speed = 1.9 + Math.random() * 0.5;
    this.heading = heading;
    this.color = color;
    this.hitboxes = [];

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = this.heading;

    const shadow = new THREE.Mesh(blobShadowGeom, blobShadowMat);
    shadow.scale.set(0.38, 0.38, 0.38);
    shadow.position.set(0, 0.015, 0);
    this.group.add(shadow);

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.position.y = 0.32;
    this.group.add(this.bodyGroup);

    this.hopTime = Math.random() * Math.PI * 2;
    this._buildModel();
  }

  _buildModel() {
    const mat = new THREE.MeshPhongMaterial({ color: this.color, shininess: 95, specular: 0x444444 });
    const maskMat = new THREE.MeshPhongMaterial({ color: 0xfde68a, shininess: 85 });
    const darkMat = new THREE.MeshPhongMaterial({ color: 0x1f1610, shininess: 100 });

    // Torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), mat);
    torso.scale.set(0.85, 1.1, 0.9);
    this.bodyGroup.add(torso);

    // Tan Belly
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), maskMat);
    belly.position.set(0, -0.02, 0.06);
    this.bodyGroup.add(belly);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), mat);
    head.position.set(0, 0.16, 0.04);
    this.bodyGroup.add(head);

    // Tan Face Mask
    const faceMask = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), maskMat);
    faceMask.position.set(0, 0.15, 0.11);
    faceMask.scale.set(1.0, 0.85, 0.5);
    this.bodyGroup.add(faceMask);

    // Eyes & Nose
    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 5), darkMat);
      eye.position.set(s * 0.045, 0.17, 0.14);
      this.bodyGroup.add(eye);

      // Large Rounded Ears
      const ear = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.014, 6, 10), mat);
      ear.position.set(s * 0.11, 0.17, 0.02);
      ear.rotation.y = Math.PI / 2;
      this.bodyGroup.add(ear);
    });

    // Curled Tail (arching up and backward with loop)
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, -0.06, -0.12);
    this.bodyGroup.add(tailGroup);

    const tailMesh = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 6, 16, Math.PI * 1.5), mat);
    tailMesh.rotation.y = Math.PI / 2;
    tailMesh.rotation.z = 0.5;
    tailGroup.add(tailMesh);

    // Hitbox
    const hitMesh = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.set(0, 0.14, 0);
    this.bodyGroup.add(hitMesh);
    this.hitboxes.push({ mesh: hitMesh, radius: 0.26, part: 'body', animal: this });
  }

  pop() {
    this.isAlive = false;
    sound.playBonusDing();
    return {
      points: 50,
      bonusText: 'MONKEY POP! +50',
      position: this.group.position.clone(),
      color: this.color,
      isKilled: true,
      isFatal: true,
      sound: 'balloon_pop',
      isBonus: true,
      isBuck: false,
      kind: this.kind,
    };
  }

  onShotFired(origin, wasHit) {
    if (!this.isAlive) return;
    this.speed *= 1.4;
    this.heading = normalizeAngle(this.heading + Math.PI * 0.7);
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.hopTime += dt * 6.8;
    this.bodyGroup.position.y = 0.32 + Math.abs(Math.sin(this.hopTime)) * 0.16;

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    this.group.position.x += fwdX * this.speed * dt;
    this.group.position.z += fwdZ * this.speed * dt;

    // STRICT BOUNDS & REFLECTION
    if (this.group.position.x < -6.0) {
      this.group.position.x = -6.0;
      this.heading = normalizeAngle(-this.heading);
      this.group.rotation.y = this.heading;
    } else if (this.group.position.x > 6.0) {
      this.group.position.x = 6.0;
      this.heading = normalizeAngle(-this.heading);
      this.group.rotation.y = this.heading;
    }

    if (this.group.position.z > -2.8) {
      this.group.position.z = -2.8;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    } else if (this.group.position.z < -11.5) {
      this.group.position.z = -11.5;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * 5. BalloonHawk (Round 3 Snowy Mountains Bonus):
 * Soaring raptor at altitude y = 2.4 - 3.2, multi-part feathered wings, dark wingtips, yellow beak
 */
export class BalloonHawk {
  constructor({ position = new THREE.Vector3(0, 2.6, -7), heading = 0, color = 0x06b6d4, isBonus = true } = {}) {
    this.kind = 'hawk';
    this.label = 'Hawk';
    this.isBonus = true;
    this.isBuck = false;
    this.isAlive = true;
    this.lifetime = 8.0 + Math.random() * 1.5;
    this.speed = 2.4 + Math.random() * 0.5;
    this.heading = heading;
    this.color = color;
    this.hitboxes = [];

    this.group = new THREE.Group();
    // Maintain soaring altitude y = 2.4 - 3.2
    this.group.position.copy(position);
    if (this.group.position.y < 2.3) this.group.position.y = 2.5 + Math.random() * 0.6;
    this.group.rotation.y = this.heading;

    this.wingTime = Math.random() * Math.PI * 2;
    this.wings = [];
    this._buildModel();
  }

  _buildModel() {
    const mat = new THREE.MeshPhongMaterial({
      map: hawkPlumageTex,
      color: this.color,
      shininess: 90,
      specular: 0x444444,
    });
    const darkMat = new THREE.MeshPhongMaterial({ color: 0x111827, shininess: 95 });
    const yellowMat = new THREE.MeshPhongMaterial({ color: 0xfacc15, shininess: 105 });

    // Aerodynamic Body
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.44, 7), mat);
    body.rotation.x = Math.PI / 2;
    this.group.add(body);

    // Raptor Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 7), mat);
    head.position.set(0, 0.04, 0.22);
    this.group.add(head);

    // Hooked Yellow Beak
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 4), yellowMat);
    beak.rotation.x = 2.2;
    beak.position.set(0, 0.01, 0.31);
    this.group.add(beak);

    // Multi-Part Feathered Wings
    [-1, 1].forEach((side) => {
      const wingGroup = new THREE.Group();
      wingGroup.position.set(side * 0.1, 0.02, 0.05);
      this.group.add(wingGroup);
      this.wings.push({ group: wingGroup, side });

      // Inner Wing
      const inner = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.02, 0.18), mat);
      inner.position.set(side * 0.18, 0, 0);
      wingGroup.add(inner);

      // Outer Wing with dark tip
      const outer = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.016, 0.14), darkMat);
      outer.position.set(side * 0.45, 0.01, -0.02);
      wingGroup.add(outer);
    });

    // Fanned Tail
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 0.18), darkMat);
    tail.position.set(0, 0.02, -0.28);
    this.group.add(tail);

    // Hitbox
    const hitMesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.set(0, 0.02, 0.05);
    this.group.add(hitMesh);
    this.hitboxes.push({ mesh: hitMesh, radius: 0.35, part: 'body', animal: this });
  }

  pop() {
    this.isAlive = false;
    sound.playBonusDing();
    return {
      points: 50,
      bonusText: 'HAWK POP! +50',
      position: this.group.position.clone(),
      color: this.color,
      isKilled: true,
      isFatal: true,
      sound: 'balloon_pop',
      isBonus: true,
      isBuck: false,
      kind: this.kind,
    };
  }

  onShotFired(origin, wasHit) {
    if (!this.isAlive) return;
    this.speed *= 1.3;
    this.heading = normalizeAngle(this.heading + Math.PI * 0.6);
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.wingTime += dt * 7.5;
    const flap = Math.sin(this.wingTime) * 0.35;
    this.wings.forEach((w) => {
      w.group.rotation.z = w.side * flap;
    });

    const fwdX = Math.sin(this.heading);
    const fwdZ = Math.cos(this.heading);
    this.group.position.x += fwdX * this.speed * dt;
    this.group.position.z += fwdZ * this.speed * dt;

    // Maintain flight altitude with gentle banking
    this.group.position.y = 2.6 + Math.sin(this.wingTime * 0.5) * 0.25;
    this.group.rotation.z = Math.sin(this.wingTime * 0.5) * 0.15;

    // STRICT BOUNDS & REFLECTION
    if (this.group.position.x < -6.0) {
      this.group.position.x = -6.0;
      this.heading = normalizeAngle(-this.heading);
      this.group.rotation.y = this.heading;
    } else if (this.group.position.x > 6.0) {
      this.group.position.x = 6.0;
      this.heading = normalizeAngle(-this.heading);
      this.group.rotation.y = this.heading;
    }

    if (this.group.position.z > -2.8) {
      this.group.position.z = -2.8;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    } else if (this.group.position.z < -11.5) {
      this.group.position.z = -11.5;
      this.heading = normalizeAngle(Math.PI - this.heading);
      this.group.rotation.y = this.heading;
    }
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

/**
 * 6. BalloonMarmot (Round 3 Snowy Mountains Bonus):
 * Chunky sculpted alpine marmot with buck teeth, dark facial mask, popping up behind boulders
 */
export class BalloonMarmot {
  constructor({ position = new THREE.Vector3(), heading = 0, color = 0xf59e0b, isBonus = true } = {}) {
    this.kind = 'marmot';
    this.label = 'Marmot';
    this.isBonus = true;
    this.isBuck = false;
    this.isAlive = true;
    this.lifetime = 7.5 + Math.random() * 1.5;
    this.speed = 0.8;
    this.heading = heading;
    this.color = color;
    this.hitboxes = [];

    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.rotation.y = this.heading;

    const shadow = new THREE.Mesh(blobShadowGeom, blobShadowMat);
    shadow.scale.set(0.4, 0.4, 0.4);
    shadow.position.set(0, 0.015, 0);
    this.group.add(shadow);

    this.bodyGroup = new THREE.Group();
    this.group.add(this.bodyGroup);

    this.popTime = Math.random() * Math.PI * 2;
    this._buildModel();
  }

  _buildModel() {
    const mat = new THREE.MeshPhongMaterial({
      map: ibexCoatTex,
      color: this.color,
      shininess: 85,
      specular: 0x444444,
    });
    const creamMat = new THREE.MeshPhongMaterial({ color: 0xfef3c7, shininess: 80 });
    const darkMat = new THREE.MeshPhongMaterial({ color: 0x1f1610, shininess: 95 });
    const whiteMat = new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 90 });

    // Chunky Torso
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mat);
    torso.scale.set(0.9, 1.15, 0.85);
    torso.position.set(0, 0.22, 0);
    this.bodyGroup.add(torso);

    // Cream Belly
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), creamMat);
    belly.position.set(0, 0.18, 0.08);
    this.bodyGroup.add(belly);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 7, 7), mat);
    head.position.set(0, 0.36, 0.04);
    this.bodyGroup.add(head);

    // Dark Facial Mask around eyes
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.04), darkMat);
    mask.position.set(0, 0.38, 0.13);
    this.bodyGroup.add(mask);

    // Two Prominent White Buck Teeth
    [-0.018, 0.018].forEach((tx) => {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.035, 0.01), whiteMat);
      tooth.position.set(tx, 0.31, 0.15);
      this.bodyGroup.add(tooth);
    });

    // Dark nose
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.022, 5, 5), darkMat);
    nose.position.set(0, 0.34, 0.15);
    this.bodyGroup.add(nose);

    // Rounded Ears
    [-1, 1].forEach((s) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.035, 5, 5), mat);
      ear.position.set(s * 0.1, 0.44, 0.02);
      this.bodyGroup.add(ear);
    });

    // Hitbox
    const hitMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.set(0, 0.28, 0);
    this.bodyGroup.add(hitMesh);
    this.hitboxes.push({ mesh: hitMesh, radius: 0.28, part: 'body', animal: this });
  }

  pop() {
    this.isAlive = false;
    sound.playBonusDing();
    return {
      points: 50,
      bonusText: 'MARMOT POP! +50',
      position: this.group.position.clone(),
      color: this.color,
      isKilled: true,
      isFatal: true,
      sound: 'balloon_pop',
      isBonus: true,
      isBuck: false,
      kind: this.kind,
    };
  }

  onShotFired(origin, wasHit) {
    if (!this.isAlive) return;
    this.popTime += Math.PI; // Duck down immediately!
  }

  update(dt) {
    if (!this.isAlive) return;
    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      this.isAlive = false;
      return;
    }

    this.popTime += dt * 3.2;
    // Pop up and duck down animation
    const pop = Math.max(0, Math.sin(this.popTime));
    this.bodyGroup.position.y = (pop - 1.0) * 0.25;

    // Marmot looks left and right
    this.bodyGroup.rotation.y = Math.sin(this.popTime * 0.7) * 0.4;

    // STRICT BOUNDS
    if (this.group.position.x < -6.0) this.group.position.x = -6.0;
    if (this.group.position.x > 6.0) this.group.position.x = 6.0;
    if (this.group.position.z > -2.8) this.group.position.z = -2.8;
    if (this.group.position.z < -11.5) this.group.position.z = -11.5;
  }

  destroy(scene) {
    scene.remove(this.group);
  }
}

// Aliases for complete backwards compatibility
export const BalloonDog = BalloonSquirrel;
export const BalloonDuck = BalloonHawk;
