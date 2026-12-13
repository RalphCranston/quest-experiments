import * as THREE from 'three';

// Low-segment shared geometries for Quest 3 mobile VR performance (< 20 draw calls, < 45k tris per biome)
const unitSphere = new THREE.SphereGeometry(1, 7, 6);
const unitCapsule = new THREE.CapsuleGeometry(1, 1, 4, 6);
const unitCone = new THREE.ConeGeometry(1, 1, 6);

// Helper to build an InstancedMesh from a list of transformation matrices
function createInstancedMesh(geometry, material, transforms) {
  const count = transforms.length;
  const inst = new THREE.InstancedMesh(geometry, material, Math.max(1, count));
  const dummy = new THREE.Object3D();

  transforms.forEach((t, i) => {
    dummy.position.set(t.x || 0, t.y || 0, t.z || 0);
    dummy.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0);
    dummy.scale.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  });

  inst.instanceMatrix.needsUpdate = true;
  return inst;
}

// ---------------------------------------------------------------------------
// Procedural 512x512 CanvasTexture Generators (Zero external asset dependencies)
// ---------------------------------------------------------------------------

function createProceduralCanvasTexture(width, height, drawFn, repeatU = 1, repeatV = 1) {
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
  tex.repeat.set(repeatU, repeatV);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

// 1. Temperate Forest Floor: Mossy forest loam, scattered pine needles, clover & soil
function createTemperateGroundTexture() {
  return createProceduralCanvasTexture(512, 512, (ctx, w, h) => {
    // Rich earthy base
    ctx.fillStyle = '#26331a';
    ctx.fillRect(0, 0, w, h);

    // Loam and dark soil dapples
    for (let i = 0; i < 400; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 8 + Math.random() * 24;
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(38, 25, 15, 0.45)' : 'rgba(48, 70, 32, 0.45)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pine needles scattered across floor
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 650; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const len = 6 + Math.random() * 12;
      const ang = Math.random() * Math.PI;
      ctx.strokeStyle = Math.random() < 0.6 ? '#6d4522' : '#8a5c30';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }

    // Clover / moss sprig dots
    for (let i = 0; i < 350; i++) {
      const cx = Math.random() * w;
      const cy = Math.random() * h;
      ctx.fillStyle = 'rgba(74, 120, 42, 0.6)';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 8, 8);
}

// 2. Tropical Jungle Floor: Damp dark soil, broad fallen decayed leaves, emerald moss
function createTropicalGroundTexture() {
  return createProceduralCanvasTexture(512, 512, (ctx, w, h) => {
    // Dark damp rainforest soil base
    ctx.fillStyle = '#142217';
    ctx.fillRect(0, 0, w, h);

    // Damp humus mud puddles
    for (let i = 0; i < 300; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 10 + Math.random() * 32;
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(12, 28, 18, 0.55)' : 'rgba(28, 22, 14, 0.6)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Broad tropical fallen leaves
    for (let i = 0; i < 180; i++) {
      const lx = Math.random() * w;
      const ly = Math.random() * h;
      const rx = 10 + Math.random() * 14;
      const ry = 4 + Math.random() * 6;
      const rot = Math.random() * Math.PI * 2;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(56, 38, 20, 0.75)' : 'rgba(32, 60, 24, 0.7)';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      // Leaf vein
      ctx.strokeStyle = 'rgba(20, 40, 16, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-rx, 0);
      ctx.lineTo(rx, 0);
      ctx.stroke();
      ctx.restore();
    }
  }, 8, 8);
}

// 3. Mountain Ground: Wind-sculpted snow drifts and exposed grey granite scree
function createMountainGroundTexture() {
  return createProceduralCanvasTexture(512, 512, (ctx, w, h) => {
    // Pale cool snow base
    ctx.fillStyle = '#e2ecf5';
    ctx.fillRect(0, 0, w, h);

    // Wind-sculpted snow ripples
    for (let i = 0; i < 28; i++) {
      const y = (i / 28) * h + Math.sin(i) * 6;
      const grad = ctx.createLinearGradient(0, y - 8, 0, y + 8);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
      grad.addColorStop(0.5, 'rgba(180, 200, 220, 0.35)');
      grad.addColorStop(1, 'rgba(240, 248, 255, 0.8)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y - 8, w, 16);
    }

    // Exposed grey granite scree and pebble specks
    for (let i = 0; i < 550; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 1 + Math.random() * 3.5;
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(80, 95, 110, 0.55)' : 'rgba(110, 125, 140, 0.45)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 8, 8);
}

// 4. Procedural Bark Texture (Trunks, logs)
function createBarkTexture() {
  return createProceduralCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#422f20';
    ctx.fillRect(0, 0, w, h);

    // Vertical bark grain furrows
    for (let i = 0; i < 260; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const len = 35 + Math.random() * 80;
      ctx.strokeStyle = Math.random() < 0.5 ? '#271a10' : '#573f2c';
      ctx.lineWidth = 1.2 + Math.random() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 3, y + len);
      ctx.stroke();
    }
  }, 2, 4);
}

// 5. Procedural Granite / Slate Rock Texture
function createRockTexture() {
  return createProceduralCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5c6770';
    ctx.fillRect(0, 0, w, h);

    // Weathered crag shading
    for (let i = 0; i < 350; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 4 + Math.random() * 16;
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(40, 48, 54, 0.35)' : 'rgba(125, 140, 150, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mineral specks
    for (let i = 0; i < 600; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      ctx.fillStyle = Math.random() < 0.5 ? '#1f262b' : '#a8b6c4';
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }, 2, 2);
}

// 6. Procedural Foliage / Needle Texture
function createFoliageTexture() {
  return createProceduralCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1e3825';
    ctx.fillRect(0, 0, w, h);

    // Dappled leaf/needle clusters
    for (let i = 0; i < 450; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = 3 + Math.random() * 8;
      ctx.fillStyle = Math.random() < 0.4 ? '#112215' : Math.random() < 0.8 ? '#2e5636' : '#457a4e';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, 3, 3);
}

/**
 * BalloonForest: 3 High-Performance Instanced Biomes + Panoramic Backdrops
 * - 'temperate': Pacific Northwest conifer forest (#526158 fog, ./backdrops/temperate.jpg)
 * - 'tropical': Lush misty rainforest (#355245 fog, ./backdrops/tropical.jpg)
 * - 'mountain': High alpine snowy wilderness (#94a3b8 fog, ./backdrops/mountain.jpg)
 *
 * CRITICAL INVARIANTS PRESERVED:
 * - ZERO MeshPhysicalMaterial anywhere in src/ (always fast glossy MeshPhongMaterial).
 * - InstancedMesh batching keeps draw calls < 15 per biome for rock-solid 72-90 FPS on Quest 3.
 * - SPATIAL FIX: Open center clearing (sightlines wide open), dense flanks (x <= -4.2, x >= +4.2)
 *   and dense back wall (z <= -10.5).
 * - Animals spawn behind cover (x <= -4.8, x >= +4.8, z <= -11.2) and advance into clearing.
 */
export class BalloonForest {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.activeBiome = 'temperate';
    this.obstacles = [];
    this.treeSpawnSpots = [];
    this.popUpSpots = [];
    this.wisps = [];

    // 1. Procedural Textures
    this.groundTextures = {
      temperate: createTemperateGroundTexture(),
      tropical: createTropicalGroundTexture(),
      mountain: createMountainGroundTexture(),
    };
    this.barkTexture = createBarkTexture();
    this.rockTexture = createRockTexture();
    this.foliageTexture = createFoliageTexture();

    // 2. Shared Materials (Strictly MeshPhongMaterial for zero MeshPhysicalMaterial invariant)
    this.materials = {
      // Ground Floors
      temperateFloor: new THREE.MeshPhongMaterial({
        map: this.groundTextures.temperate,
        color: 0x486438,
        shininess: 30,
        specular: 0x223322,
      }),
      tropicalFloor: new THREE.MeshPhongMaterial({
        map: this.groundTextures.tropical,
        color: 0x2d4533,
        shininess: 48,
        specular: 0x446655,
      }),
      mountainFloor: new THREE.MeshPhongMaterial({
        map: this.groundTextures.mountain,
        color: 0xdde8f3,
        shininess: 38,
        specular: 0x667788,
      }),

      // Wood / Bark
      cedarTrunk: new THREE.MeshPhongMaterial({
        map: this.barkTexture,
        color: 0x4a3424,
        shininess: 50,
        specular: 0x443322,
      }),
      palmTrunk: new THREE.MeshPhongMaterial({
        map: this.barkTexture,
        color: 0x5c4033,
        shininess: 50,
        specular: 0x443322,
      }),
      darkBark: new THREE.MeshPhongMaterial({
        map: this.barkTexture,
        color: 0x332419,
        shininess: 40,
        specular: 0x332211,
      }),
      fallenLog: new THREE.MeshPhongMaterial({
        map: this.barkTexture,
        color: 0x3f2d20,
        shininess: 45,
        specular: 0x332211,
      }),

      // Foliage / Needles
      deepPine: new THREE.MeshPhongMaterial({
        map: this.foliageTexture,
        color: 0x1f3825,
        shininess: 75,
        specular: 0x334433,
      }),
      sprucePine: new THREE.MeshPhongMaterial({
        map: this.foliageTexture,
        color: 0x29452f,
        shininess: 75,
        specular: 0x334433,
      }),
      frostPine: new THREE.MeshPhongMaterial({
        map: this.foliageTexture,
        color: 0x5d7988,
        shininess: 85,
        specular: 0x667788,
      }),
      jungleFrond: new THREE.MeshPhongMaterial({
        map: this.foliageTexture,
        color: 0x168340,
        shininess: 95,
        specular: 0x447744,
      }),
      jungleCanopy: new THREE.MeshPhongMaterial({
        map: this.foliageTexture,
        color: 0x0f5132,
        shininess: 95,
        specular: 0x447744,
      }),
      mossFern: new THREE.MeshPhongMaterial({
        map: this.foliageTexture,
        color: 0x3d5a2b,
        shininess: 70,
        specular: 0x445533,
      }),
      jungleVine: new THREE.MeshPhongMaterial({
        map: this.foliageTexture,
        color: 0x14532d,
        shininess: 85,
        specular: 0x335533,
      }),

      // Rocks / Boulders / Snow
      slateRock: new THREE.MeshPhongMaterial({
        map: this.rockTexture,
        color: 0x525b60,
        shininess: 65,
        specular: 0x555555,
      }),
      mossyRock: new THREE.MeshPhongMaterial({
        map: this.rockTexture,
        color: 0x445240,
        shininess: 65,
        specular: 0x445544,
      }),
      graniteBoulder: new THREE.MeshPhongMaterial({
        map: this.rockTexture,
        color: 0x6c7c91,
        shininess: 70,
        specular: 0x667788,
      }),
      snowCap: new THREE.MeshPhongMaterial({
        map: this.groundTextures.mountain,
        color: 0xf1f5f9,
        shininess: 105,
        specular: 0x8899aa,
      }),
      creekWater: new THREE.MeshPhongMaterial({
        color: 0x115e59,
        shininess: 120,
        specular: 0x99f6e4,
        transparent: true,
        opacity: 0.85,
      }),

      // Wisps
      sporeGlow: new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.4 }),
    };

    // 3. Panoramic Backdrops
    const hasDOM = typeof document !== 'undefined' && typeof Image !== 'undefined';
    const loader = hasDOM ? new THREE.TextureLoader() : null;
    const loadTex = (url) => {
      if (!loader) return new THREE.Texture();
      const tex = loader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    };

    this.backdropTextures = {
      temperate: loadTex('./backdrops/temperate.jpg'),
      tropical: loadTex('./backdrops/tropical.jpg'),
      mountain: loadTex('./backdrops/mountain.jpg'),
    };

    // 4. Portal Enclosure & Curved Cyclorama (z <= -1.6)
    this.portalGroup = new THREE.Group();
    this.group.add(this.portalGroup);

    this.skyGroup = new THREE.Group();
    this.group.add(this.skyGroup);

    this._buildPortalBackdrop();
    this._buildOuterSky();

    // 5. Biome Groups & Instanced Meshes
    this.biomeGroups = {
      temperate: new THREE.Group(),
      tropical: new THREE.Group(),
      mountain: new THREE.Group(),
    };
    this.portalGroup.add(this.biomeGroups.temperate);
    this.portalGroup.add(this.biomeGroups.tropical);
    this.portalGroup.add(this.biomeGroups.mountain);

    this.biomeData = {
      temperate: { fogColor: 0x526158, fogDensity: 0.042, obstacles: [], treeSpawnSpots: [], popUpSpots: [] },
      tropical: { fogColor: 0x355245, fogDensity: 0.045, obstacles: [], treeSpawnSpots: [], popUpSpots: [] },
      mountain: { fogColor: 0x94a3b8, fogDensity: 0.038, obstacles: [], treeSpawnSpots: [], popUpSpots: [] },
    };

    this._buildTemperateBiome();
    this._buildTropicalBiome();
    this._buildMountainBiome();

    this._buildSporeWisps();

    // Initialize to temperate
    this.setBiome('temperate');
  }

  // --- Opaque Curved AR Cyclorama Backdrop (strictly z <= -1.6) ---
  _buildPortalBackdrop() {
    const uSegments = 32;
    const vSegments = 12;
    const geom = new THREE.BufferGeometry();
    const positions = [];
    const uvs = [];
    const indices = [];

    const minY = -0.5;
    const maxY = 14.0;

    for (let j = 0; j <= vSegments; j++) {
      const v = j / vSegments;
      const y = THREE.MathUtils.lerp(minY, maxY, v);

      for (let i = 0; i <= uSegments; i++) {
        const u = i / uSegments;
        const angle = u * Math.PI;

        const x = -15.0 * Math.cos(angle);
        const z = -1.6 - 24.4 * Math.sin(angle); // strictly z <= -1.6

        positions.push(x, y, z);
        uvs.push(u, 1.0 - v);
      }
    }

    for (let j = 0; j < vSegments; j++) {
      for (let i = 0; i < uSegments; i++) {
        const a = j * (uSegments + 1) + i;
        const b = a + 1;
        const c = a + (uSegments + 1);
        const d = c + 1;

        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }

    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    this.cycloramaMat = new THREE.MeshBasicMaterial({
      map: this.backdropTextures.temperate,
      side: THREE.DoubleSide,
      depthWrite: true,
      fog: true,
    });
    this.cycloramaMesh = new THREE.Mesh(geom, this.cycloramaMat);
    this.portalGroup.add(this.cycloramaMesh);

    // Overhead Sky/Canopy Cap at y = 14.0 (strictly z <= -1.6)
    const capGeom = new THREE.BufferGeometry();
    const capPos = [];
    const capIndices = [];

    capPos.push(0, maxY, -13.8);

    for (let i = 0; i <= uSegments; i++) {
      const u = i / uSegments;
      const angle = u * Math.PI;
      const x = -15.0 * Math.cos(angle);
      const z = -1.6 - 24.4 * Math.sin(angle);
      capPos.push(x, maxY, z);

      if (i > 0) capIndices.push(0, i, i + 1);
    }

    capPos.push(0, maxY, -1.6);
    const frontCenterIdx = uSegments + 2;
    for (let i = 1; i <= uSegments; i++) {
      capIndices.push(frontCenterIdx, i + 1, i);
    }

    capGeom.setAttribute('position', new THREE.Float32BufferAttribute(capPos, 3));
    capGeom.setIndex(capIndices);
    capGeom.computeVertexNormals();

    this.capMat = new THREE.MeshBasicMaterial({
      color: 0x526158,
      side: THREE.DoubleSide,
      depthWrite: true,
      fog: true,
    });
    this.capMesh = new THREE.Mesh(capGeom, this.capMat);
    this.portalGroup.add(this.capMesh);
  }

  // --- Outer 360 Sky Dome (Hidden in AR mode) ---
  _buildOuterSky() {
    const skyGeom = new THREE.SphereGeometry(45, 20, 14);
    skyGeom.scale(-1, 1, 1);

    const skyMat = new THREE.MeshBasicMaterial({ color: 0x1b262c, depthWrite: false });
    this.skyMesh = new THREE.Mesh(skyGeom, skyMat);
    this.skyGroup.add(this.skyMesh);

    const starCount = 80;
    const starGeom = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random() * 0.4;
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 42;
      starPos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xf1f5f9, size: 0.18, transparent: true, opacity: 0.7 });
    this.skyGroup.add(new THREE.Points(starGeom, starMat));
  }

  // ---------------------------------------------------------------------------
  // 1. TEMPERATE BIOME: Pacific Northwest Conifer Forest
  // Open Center Clearing ([-3.6, +3.6], [-3.0, -9.8]), Dense Flanks & Back Wall
  // ---------------------------------------------------------------------------
  _buildTemperateBiome() {
    const group = this.biomeGroups.temperate;
    const data = this.biomeData.temperate;

    // Floor (z = -1.6 to -28)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(32, 26.4, 16, 16), this.materials.temperateFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -14.8);
    group.add(floor);

    // Dense trees on FLANKS (x <= -4.2 or x >= +4.2) and BACK WALL (z <= -10.5)
    // Middle clearing (x in [-3.6, +3.6], z in [-3.0, -9.8]) stays completely clear of tall trees!
    const denseTrees = [
      // Left Flank
      { x: -4.8, z: -4.5, h: 5.2 },
      { x: -5.8, z: -6.5, h: 5.6 },
      { x: -4.9, z: -8.8, h: 5.4 },
      { x: -7.2, z: -4.8, h: 6.0 },
      { x: -8.4, z: -7.5, h: 6.5 },
      { x: -6.8, z: -10.2, h: 6.2 },
      { x: -9.5, z: -11.5, h: 7.0 },

      // Right Flank
      { x: 4.8, z: -4.5, h: 5.2 },
      { x: 5.8, z: -6.5, h: 5.6 },
      { x: 4.9, z: -8.8, h: 5.4 },
      { x: 7.2, z: -4.8, h: 6.0 },
      { x: 8.4, z: -7.5, h: 6.5 },
      { x: 6.8, z: -10.2, h: 6.2 },
      { x: 9.5, z: -11.5, h: 7.0 },

      // Back Forest Wall (z <= -11.0)
      { x: -3.8, z: -11.8, h: 5.8 },
      { x: -1.6, z: -12.5, h: 6.2 },
      { x: 1.4, z: -12.2, h: 6.0 },
      { x: 3.8, z: -11.6, h: 5.9 },
      { x: -5.5, z: -15.5, h: 7.2 },
      { x: -1.8, z: -16.5, h: 7.5 },
      { x: 2.2, z: -16.0, h: 7.4 },
      { x: 5.5, z: -15.5, h: 7.2 },
      { x: 0.0, z: -20.0, h: 8.0 },
      { x: -4.5, z: -21.5, h: 8.0 },
      { x: 4.5, z: -21.5, h: 8.0 },
    ];

    denseTrees.forEach((t) => {
      data.obstacles.push({ x: t.x, z: t.z, radius: 0.75 });
    });

    // Valid tree spawn spots: strictly behind dense flank cover (x <= -4.8, x >= +4.8) or back wall (z <= -11.2)
    data.treeSpawnSpots.push(
      { x: -5.5, z: -4.8 },
      { x: -6.4, z: -7.2 },
      { x: -5.6, z: -9.5 },
      { x: 5.5, z: -4.8 },
      { x: 6.4, z: -7.2 },
      { x: 5.6, z: -9.5 },
      { x: -4.2, z: -12.4 },
      { x: -2.0, z: -13.0 },
      { x: 1.8, z: -12.8 },
      { x: 4.2, z: -12.2 },
      { x: 0.0, z: -17.0 }
    );

    const trunkTransforms = [];
    const pineConesA = [];
    const pineConesB = [];

    denseTrees.forEach((t) => {
      const h = t.h;
      trunkTransforms.push({
        x: t.x,
        y: h * 0.35,
        z: t.z,
        sx: 0.28,
        sy: h * 0.35,
        sz: 0.28,
      });

      // 3-tier conifer pine cone foliage
      pineConesA.push({
        x: t.x,
        y: h * 0.52,
        z: t.z,
        sx: 1.45,
        sy: 1.65,
        sz: 1.45,
      });
      pineConesB.push({
        x: t.x,
        y: h * 0.72,
        z: t.z,
        sx: 1.15,
        sy: 1.45,
        sz: 1.15,
      });
      pineConesA.push({
        x: t.x,
        y: h * 0.88,
        z: t.z,
        sx: 0.85,
        sy: 1.25,
        sz: 0.85,
      });
    });

    // Boulders: Dense on sides & back; only 2 very low boulders/logs in the middle clearing
    const boulderTransforms = [];
    const logTransforms = [];

    // Flank & Back Boulders
    const sideBoulders = [
      { x: -5.2, z: -5.5, sx: 0.95, sy: 0.65, sz: 0.95 },
      { x: -4.8, z: -8.4, sx: 1.05, sy: 0.75, sz: 1.0 },
      { x: -7.5, z: -9.5, sx: 1.2, sy: 0.85, sz: 1.2 },
      { x: 5.2, z: -5.5, sx: 0.95, sy: 0.65, sz: 0.95 },
      { x: 4.8, z: -8.4, sx: 1.05, sy: 0.75, sz: 1.0 },
      { x: 7.5, z: -9.5, sx: 1.2, sy: 0.85, sz: 1.2 },
      { x: -2.8, z: -11.5, sx: 1.15, sy: 0.8, sz: 1.15 },
      { x: 2.6, z: -11.8, sx: 1.15, sy: 0.8, sz: 1.15 },
    ];

    sideBoulders.forEach((b) => {
      boulderTransforms.push({ x: b.x, y: b.sy * 0.45, z: b.z, sx: b.sx, sy: b.sy, sz: b.sz });
      data.obstacles.push({ x: b.x, z: b.z, radius: (b.sx + b.sz) * 0.55 });
      data.popUpSpots.push({ x: b.x, z: b.z - 0.5 });
    });

    // Middle clearing low features (at most 2 low logs/stones so sightlines stay wide open!)
    const middleLowFeatures = [
      { x: -1.4, z: -6.2, rz: Math.PI / 2, ry: 0.35, sx: 0.18, sy: 0.95, sz: 0.18 }, // very low flat log
      { x: 1.8, z: -7.2, sx: 0.65, sy: 0.28, sz: 0.65 }, // very low flat mossy stone
    ];

    middleLowFeatures.forEach((f) => {
      if (f.rz !== undefined) {
        logTransforms.push({ x: f.x, y: 0.12, z: f.z, rx: 0, ry: f.ry, rz: f.rz, sx: f.sx, sy: f.sy, sz: f.sz });
        data.obstacles.push({ x: f.x, z: f.z, radius: 0.45 });
        data.popUpSpots.push({ x: f.x, z: f.z - 0.4 });
      } else {
        boulderTransforms.push({ x: f.x, y: f.sy * 0.45, z: f.z, sx: f.sx, sy: f.sy, sz: f.sz });
        data.obstacles.push({ x: f.x, z: f.z, radius: 0.45 });
        data.popUpSpots.push({ x: f.x, z: f.z - 0.4 });
      }
    });

    // Flank fern clusters
    const fernTransforms = [];
    for (let i = 0; i < 28; i++) {
      const isLeft = i % 2 === 0;
      const fx = isLeft ? -4.5 - Math.random() * 4.5 : 4.5 + Math.random() * 4.5;
      const fz = -3.5 - Math.random() * 9.5;
      for (let fr = 0; fr < 3; fr++) {
        fernTransforms.push({
          x: fx + (fr - 1) * 0.14,
          y: 0.18,
          z: fz + (fr % 2) * 0.12,
          rx: 0.35,
          ry: (fr / 3) * Math.PI * 2,
          rz: 0.4,
          sx: 0.09,
          sy: 0.38,
          sz: 0.09,
        });
      }
    }

    group.add(createInstancedMesh(unitCapsule, this.materials.cedarTrunk, trunkTransforms));
    group.add(createInstancedMesh(unitCone, this.materials.deepPine, pineConesA));
    group.add(createInstancedMesh(unitCone, this.materials.sprucePine, pineConesB));
    group.add(createInstancedMesh(unitSphere, this.materials.slateRock, boulderTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.fallenLog, logTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.mossFern, fernTransforms));
  }

  // ---------------------------------------------------------------------------
  // 2. TROPICAL BIOME: Lush Misty Rainforest
  // Open Center Clearing ([-3.6, +3.6], [-3.0, -9.8]), Dense Palms & Vines on Flanks & Back
  // ---------------------------------------------------------------------------
  _buildTropicalBiome() {
    const group = this.biomeGroups.tropical;
    const data = this.biomeData.tropical;

    // Floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(32, 26.4, 16, 16), this.materials.tropicalFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -14.8);
    group.add(floor);

    // Winding Jungle Creek (Teal Water Plane) crossing deep clearing at z = -8.2
    const creekGeom = new THREE.PlaneGeometry(28, 1.4, 20, 2);
    creekGeom.rotateX(-Math.PI / 2);
    const creek = new THREE.Mesh(creekGeom, this.materials.creekWater);
    creek.position.set(0, 0.02, -8.2);
    group.add(creek);

    // Dense Palms on FLANKS and BACK WALL (middle clearing stays wide open!)
    const densePalms = [
      // Left Flank
      { x: -4.8, z: -4.5, h: 5.4, curve: 0.16 },
      { x: -5.9, z: -6.8, h: 5.8, curve: -0.14 },
      { x: -5.0, z: -9.2, h: 5.6, curve: 0.15 },
      { x: -7.5, z: -5.2, h: 6.2, curve: 0.2 },
      { x: -8.8, z: -8.0, h: 6.5, curve: -0.18 },
      { x: -7.0, z: -10.8, h: 6.6, curve: 0.16 },
      { x: -9.8, z: -12.2, h: 7.2, curve: -0.15 },

      // Right Flank
      { x: 4.8, z: -4.5, h: 5.4, curve: -0.16 },
      { x: 5.9, z: -6.8, h: 5.8, curve: 0.14 },
      { x: 5.0, z: -9.2, h: 5.6, curve: -0.15 },
      { x: 7.5, z: -5.2, h: 6.2, curve: -0.2 },
      { x: 8.8, z: -8.0, h: 6.5, curve: 0.18 },
      { x: 7.0, z: -10.8, h: 6.6, curve: -0.16 },
      { x: 9.8, z: -12.2, h: 7.2, curve: 0.15 },

      // Back Rainforest Wall (z <= -11.0)
      { x: -3.6, z: -11.8, h: 6.0, curve: 0.12 },
      { x: -1.2, z: -12.5, h: 6.4, curve: -0.1 },
      { x: 1.5, z: -12.2, h: 6.2, curve: 0.1 },
      { x: 3.8, z: -11.8, h: 6.0, curve: -0.12 },
      { x: -5.2, z: -15.5, h: 7.4, curve: 0.15 },
      { x: 0.0, z: -16.5, h: 7.8, curve: 0.05 },
      { x: 4.8, z: -16.0, h: 7.5, curve: -0.15 },
      { x: -2.5, z: -20.5, h: 8.2, curve: 0.1 },
      { x: 2.5, z: -20.5, h: 8.2, curve: -0.1 },
    ];

    densePalms.forEach((p) => {
      data.obstacles.push({ x: p.x, z: p.z, radius: 0.7 });
    });

    // Valid tree spawn spots: strictly behind dense flank cover or back wall
    data.treeSpawnSpots.push(
      { x: -5.5, z: -4.8 },
      { x: -6.5, z: -7.2 },
      { x: -5.6, z: -9.8 },
      { x: 5.5, z: -4.8 },
      { x: 6.5, z: -7.2 },
      { x: 5.6, z: -9.8 },
      { x: -4.0, z: -12.4 },
      { x: -1.6, z: -13.0 },
      { x: 1.8, z: -12.8 },
      { x: 4.2, z: -12.2 },
      { x: 0.0, z: -17.2 }
    );

    const trunkTransforms = [];
    const frondTransforms = [];
    const vineTransforms = [];

    densePalms.forEach((p) => {
      const h = p.h;
      trunkTransforms.push({
        x: p.x,
        y: h * 0.45,
        z: p.z,
        rx: p.curve,
        ry: 0,
        rz: p.curve * 0.5,
        sx: 0.25,
        sy: h * 0.45,
        sz: 0.25,
      });

      // 6 radiating palm fronds per crown
      for (let f = 0; f < 6; f++) {
        const ang = (f / 6) * Math.PI * 2;
        frondTransforms.push({
          x: p.x + Math.sin(ang) * 0.65,
          y: h * 0.88 - 0.1,
          z: p.z + Math.cos(ang) * 0.65,
          rx: 0.55 * Math.cos(ang),
          ry: ang,
          rz: 0.55 * Math.sin(ang),
          sx: 0.13,
          sy: 0.9,
          sz: 0.3,
        });
      }

      // Hanging balloon jungle vine
      vineTransforms.push({
        x: p.x + 0.35,
        y: h * 0.55,
        z: p.z + 0.2,
        rx: 0.1,
        ry: 0,
        rz: -0.05,
        sx: 0.06,
        sy: 1.25,
        sz: 0.06,
      });
    });

    // Mossy boulders on flanks & back; only 2 low river stones in middle clearing
    const boulderTransforms = [];
    const sideBoulders = [
      { x: -5.4, z: -5.8, sx: 0.95, sy: 0.65, sz: 0.95 },
      { x: -4.8, z: -8.6, sx: 1.05, sy: 0.7, sz: 1.05 },
      { x: 5.4, z: -5.8, sx: 0.95, sy: 0.65, sz: 0.95 },
      { x: 4.8, z: -8.6, sx: 1.05, sy: 0.7, sz: 1.05 },
      { x: -2.6, z: -11.8, sx: 1.15, sy: 0.75, sz: 1.15 },
      { x: 2.5, z: -12.0, sx: 1.15, sz: 1.15, sy: 0.75 },
    ];

    sideBoulders.forEach((b) => {
      boulderTransforms.push({ x: b.x, y: b.sy * 0.45, z: b.z, sx: b.sx, sy: b.sy, sz: b.sz });
      data.obstacles.push({ x: b.x, z: b.z, radius: (b.sx + b.sz) * 0.55 });
      data.popUpSpots.push({ x: b.x, z: b.z - 0.5 });
    });

    // Middle clearing low river stones (sy: 0.25, wide open sightlines!)
    const middleRiverStones = [
      { x: -1.5, z: -6.2, sx: 0.65, sy: 0.25, sz: 0.65 },
      { x: 1.6, z: -7.8, sx: 0.7, sy: 0.26, sz: 0.7 },
    ];
    middleRiverStones.forEach((s) => {
      boulderTransforms.push({ x: s.x, y: s.sy * 0.45, z: s.z, sx: s.sx, sy: s.sy, sz: s.sz });
      data.obstacles.push({ x: s.x, z: s.z, radius: 0.45 });
      data.popUpSpots.push({ x: s.x, z: s.z - 0.4 });
    });

    // Flank jungle ferns
    const fernTransforms = [];
    for (let i = 0; i < 30; i++) {
      const isLeft = i % 2 === 0;
      const fx = isLeft ? -4.5 - Math.random() * 4.5 : 4.5 + Math.random() * 4.5;
      const fz = -3.5 - Math.random() * 9.5;
      for (let fr = 0; fr < 4; fr++) {
        fernTransforms.push({
          x: fx + (fr - 1.5) * 0.15,
          y: 0.22,
          z: fz,
          rx: 0.4,
          ry: (fr / 4) * Math.PI * 2,
          rz: 0.35,
          sx: 0.11,
          sy: 0.45,
          sz: 0.11,
        });
      }
    }

    group.add(createInstancedMesh(unitCapsule, this.materials.palmTrunk, trunkTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.jungleFrond, frondTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.jungleVine, vineTransforms));
    group.add(createInstancedMesh(unitSphere, this.materials.mossyRock, boulderTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.jungleCanopy, fernTransforms));
  }

  // ---------------------------------------------------------------------------
  // 3. MOUNTAIN BIOME: High Alpine Snowy Wilderness
  // Open Center Clearing ([-3.6, +3.6], [-3.0, -9.8]), Craggy Boulders on Flanks & Back
  // ---------------------------------------------------------------------------
  _buildMountainBiome() {
    const group = this.biomeGroups.mountain;
    const data = this.biomeData.mountain;

    // Floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(32, 26.4, 16, 16), this.materials.mountainFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -14.8);
    group.add(floor);

    // Large craggy snow-dusted granite boulders along FLANKS and BACK WALL
    const denseBoulders = [
      // Left Flank
      { x: -4.8, z: -4.5, sx: 1.5, sy: 1.1, sz: 1.5 },
      { x: -5.9, z: -6.8, sx: 1.7, sy: 1.25, sz: 1.65 },
      { x: -5.0, z: -9.2, sx: 1.6, sy: 1.2, sz: 1.6 },
      { x: -7.5, z: -4.8, sx: 1.8, sy: 1.35, sz: 1.8 },
      { x: -8.8, z: -8.0, sx: 2.0, sy: 1.45, sz: 2.0 },
      { x: -7.0, z: -10.5, sx: 1.9, sy: 1.4, sz: 1.9 },
      { x: -9.5, z: -12.0, sx: 2.2, sy: 1.6, sz: 2.2 },

      // Right Flank
      { x: 4.8, z: -4.5, sx: 1.5, sy: 1.1, sz: 1.5 },
      { x: 5.9, z: -6.8, sx: 1.7, sy: 1.25, sz: 1.65 },
      { x: 5.0, z: -9.2, sx: 1.6, sy: 1.2, sz: 1.6 },
      { x: 7.5, z: -4.8, sx: 1.8, sy: 1.35, sz: 1.8 },
      { x: 8.8, z: -8.0, sx: 2.0, sy: 1.45, sz: 2.0 },
      { x: 7.0, z: -10.5, sx: 1.9, sy: 1.4, sz: 1.9 },
      { x: 9.5, z: -12.0, sx: 2.2, sy: 1.6, sz: 2.2 },

      // Back Ridge Wall (z <= -11.0)
      { x: -3.8, z: -11.8, sx: 1.8, sy: 1.3, sz: 1.8 },
      { x: -1.2, z: -12.5, sx: 2.0, sy: 1.45, sz: 2.0 },
      { x: 1.4, z: -12.2, sx: 1.9, sy: 1.4, sz: 1.9 },
      { x: 3.8, z: -11.8, sx: 1.8, sy: 1.3, sz: 1.8 },
      { x: -5.0, z: -15.5, sx: 2.4, sy: 1.8, sz: 2.4 },
      { x: 0.0, z: -17.0, sx: 2.8, sy: 2.1, sz: 2.8 },
      { x: 5.0, z: -16.0, sx: 2.5, sy: 1.9, sz: 2.5 },
      { x: -3.0, z: -21.0, sx: 3.0, sy: 2.3, sz: 3.0 },
      { x: 3.0, z: -21.0, sx: 3.0, sy: 2.3, sz: 3.0 },
    ];

    denseBoulders.forEach((b) => {
      data.obstacles.push({ x: b.x, z: b.z, radius: b.sx * 0.75 });
    });

    // Valid tree spawn spots: strictly behind dense flank cover or back ridge
    data.treeSpawnSpots.push(
      { x: -5.6, z: -4.8 },
      { x: -6.5, z: -7.2 },
      { x: -5.6, z: -9.8 },
      { x: 5.6, z: -4.8 },
      { x: 6.5, z: -7.2 },
      { x: 5.6, z: -9.8 },
      { x: -4.2, z: -12.5 },
      { x: -1.6, z: -13.2 },
      { x: 1.8, z: -13.0 },
      { x: 4.2, z: -12.5 },
      { x: 0.0, z: -17.5 }
    );

    // Pop-up spots for marmots behind boulders
    denseBoulders.slice(0, 10).forEach((b) => {
      data.popUpSpots.push({ x: b.x, z: b.z - 0.65 });
    });

    const boulderTransforms = [];
    const snowCapTransforms = [];

    denseBoulders.forEach((b) => {
      boulderTransforms.push({
        x: b.x,
        y: b.sy * 0.45,
        z: b.z,
        rx: (Math.random() - 0.5) * 0.15,
        ry: Math.random() * Math.PI,
        rz: (Math.random() - 0.5) * 0.15,
        sx: b.sx,
        sy: b.sy,
        sz: b.sz,
      });

      // Snow cap layer resting atop boulder
      snowCapTransforms.push({
        x: b.x,
        y: b.sy * 0.85,
        z: b.z,
        sx: b.sx * 0.88,
        sy: b.sy * 0.3,
        sz: b.sx * 0.88,
      });
    });

    // Middle clearing low scree stones (sy: 0.28, unobstructed flight paths for hawks!)
    const middleLowScree = [
      { x: -1.4, z: -6.5, sx: 0.65, sy: 0.28, sz: 0.65 },
      { x: 1.5, z: -7.8, sx: 0.7, sy: 0.28, sz: 0.7 },
    ];
    middleLowScree.forEach((s) => {
      boulderTransforms.push({ x: s.x, y: s.sy * 0.45, z: s.z, sx: s.sx, sy: s.sy, sz: s.sz });
      snowCapTransforms.push({ x: s.x, y: s.sy * 0.82, z: s.z, sx: s.sx * 0.85, sy: s.sy * 0.28, sz: s.sz * 0.85 });
      data.obstacles.push({ x: s.x, z: s.z, radius: 0.45 });
      data.popUpSpots.push({ x: s.x, z: s.z - 0.4 });
    });

    // Flank frost-dusted pines
    const sparsePines = [
      { x: -5.6, z: -6.5, h: 5.4 },
      { x: 5.4, z: -7.0, h: 5.6 },
      { x: -7.8, z: -11.0, h: 6.4 },
      { x: 7.8, z: -11.0, h: 6.4 },
      { x: -2.0, z: -16.0, h: 7.0 },
      { x: 2.5, z: -16.5, h: 7.0 },
    ];

    sparsePines.forEach((p) => {
      data.obstacles.push({ x: p.x, z: p.z, radius: 0.65 });
    });

    const trunkTransforms = [];
    const frostConeTransforms = [];

    sparsePines.forEach((t) => {
      const h = t.h;
      trunkTransforms.push({
        x: t.x,
        y: h * 0.35,
        z: t.z,
        sx: 0.25,
        sy: h * 0.35,
        sz: 0.25,
      });

      frostConeTransforms.push({
        x: t.x,
        y: h * 0.55,
        z: t.z,
        sx: 1.35,
        sy: 1.55,
        sz: 1.35,
      });
      frostConeTransforms.push({
        x: t.x,
        y: h * 0.78,
        z: t.z,
        sx: 1.0,
        sy: 1.35,
        sz: 1.0,
      });
    });

    group.add(createInstancedMesh(unitSphere, this.materials.graniteBoulder, boulderTransforms));
    group.add(createInstancedMesh(unitSphere, this.materials.snowCap, snowCapTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.darkBark, trunkTransforms));
    group.add(createInstancedMesh(unitCone, this.materials.frostPine, frostConeTransforms));
  }

  // --- Subtle Airborne Spore Wisps ---
  _buildSporeWisps() {
    const wispGeom = new THREE.SphereGeometry(0.02, 5, 5);
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(wispGeom, this.materials.sporeGlow);
      const basePos = new THREE.Vector3(
        (Math.random() - 0.5) * 11.0,
        0.4 + Math.random() * 2.2,
        -3.0 - Math.random() * 10.0
      );
      mesh.position.copy(basePos);
      this.group.add(mesh);

      this.wisps.push({
        mesh,
        basePos,
        speed: 0.4 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        ampX: 0.15 + Math.random() * 0.2,
        ampY: 0.1 + Math.random() * 0.15,
      });
    }
  }

  // --- Instantaneous Biome Switching ---
  setBiome(biomeName) {
    if (!this.biomeData[biomeName]) return;
    this.activeBiome = biomeName;

    // 1. Instantaneously toggle biome group visibility
    this.biomeGroups.temperate.visible = biomeName === 'temperate';
    this.biomeGroups.tropical.visible = biomeName === 'tropical';
    this.biomeGroups.mountain.visible = biomeName === 'mountain';

    // 2. Swap cyclorama backdrop texture
    if (this.cycloramaMat && this.backdropTextures[biomeName]) {
      this.cycloramaMat.map = this.backdropTextures[biomeName];
      this.cycloramaMat.needsUpdate = true;
    }

    // 3. Update scene fog and canopy cap color
    const fogColor = this.biomeData[biomeName].fogColor;
    const fogDensity = this.biomeData[biomeName].fogDensity;
    if (this.scene && this.scene.fog) {
      this.scene.fog.color.setHex(fogColor);
      this.scene.fog.density = fogDensity;
    }
    if (this.capMat) {
      this.capMat.color.setHex(fogColor);
    }

    // 4. Swap active obstacles, tree spawn spots, pop-up spots
    this.obstacles = this.biomeData[biomeName].obstacles;
    this.treeSpawnSpots = this.biomeData[biomeName].treeSpawnSpots;
    this.popUpSpots = this.biomeData[biomeName].popUpSpots;
  }

  getObstacles() {
    return this.obstacles;
  }

  getTreeSpawnSpots() {
    return this.treeSpawnSpots;
  }

  getPopUpSpots() {
    return this.popUpSpots;
  }

  update(elapsedTime) {
    for (let i = 0; i < this.wisps.length; i++) {
      const w = this.wisps[i];
      const t = elapsedTime * w.speed + w.phase;
      w.mesh.position.x = w.basePos.x + Math.sin(t) * w.ampX;
      w.mesh.position.y = w.basePos.y + Math.sin(t * 1.2) * w.ampY;
      w.mesh.position.z = w.basePos.z + Math.cos(t * 0.7) * w.ampX;
    }
  }

  setARMode(isAR) {
    this.skyGroup.visible = !isAR;
  }
}
