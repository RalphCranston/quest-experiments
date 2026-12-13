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

/**
 * BalloonForest: 3 High-Performance Instanced Biomes + Panoramic Backdrops
 * - 'temperate': Pacific Northwest conifer forest (#526158 fog, ./backdrops/temperate.jpg)
 * - 'tropical': Lush misty rainforest (#355245 fog, ./backdrops/tropical.jpg)
 * - 'mountain': High alpine snowy wilderness (#94a3b8 fog, ./backdrops/mountain.jpg)
 *
 * Opaque curved AR cyclorama backdrop strictly behind z <= -1.6 (keeping player's half z > -1.6 passthrough).
 * Fast glossy MeshPhongMaterial({ shininess: 105, specular: 0x666666 }) throughout.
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

    // 1. Shared Materials (Fast glossy MeshPhongMaterial)
    this.materials = {
      // Wood / Bark
      cedarTrunk: new THREE.MeshPhongMaterial({ color: 0x3b2a1e, shininess: 105, specular: 0x666666 }),
      palmTrunk: new THREE.MeshPhongMaterial({ color: 0x5c4033, shininess: 105, specular: 0x666666 }),
      darkBark: new THREE.MeshPhongMaterial({ color: 0x2b1d14, shininess: 105, specular: 0x666666 }),
      fallenLog: new THREE.MeshPhongMaterial({ color: 0x3d2b1f, shininess: 90, specular: 0x555555 }),

      // Foliage / Needles
      deepPine: new THREE.MeshPhongMaterial({ color: 0x1e3324, shininess: 105, specular: 0x666666 }),
      sprucePine: new THREE.MeshPhongMaterial({ color: 0x2a402f, shininess: 105, specular: 0x666666 }),
      frostPine: new THREE.MeshPhongMaterial({ color: 0x607d8b, shininess: 105, specular: 0x777777 }),
      jungleFrond: new THREE.MeshPhongMaterial({ color: 0x15803d, shininess: 105, specular: 0x666666 }),
      jungleCanopy: new THREE.MeshPhongMaterial({ color: 0x0f5132, shininess: 105, specular: 0x666666 }),
      mossFern: new THREE.MeshPhongMaterial({ color: 0x3d5a2b, shininess: 95, specular: 0x555555 }),
      jungleVine: new THREE.MeshPhongMaterial({ color: 0x14532d, shininess: 105, specular: 0x666666 }),

      // Rocks / Boulders / Snow
      slateRock: new THREE.MeshPhongMaterial({ color: 0x4a5256, shininess: 95, specular: 0x666666 }),
      mossyRock: new THREE.MeshPhongMaterial({ color: 0x3d4b38, shininess: 95, specular: 0x666666 }),
      graniteBoulder: new THREE.MeshPhongMaterial({ color: 0x64748b, shininess: 90, specular: 0x666666 }),
      snowCap: new THREE.MeshPhongMaterial({ color: 0xf1f5f9, shininess: 110, specular: 0x888888 }),
      creekWater: new THREE.MeshPhongMaterial({
        color: 0x115e59,
        shininess: 120,
        specular: 0x99f6e4,
        transparent: true,
        opacity: 0.85,
      }),

      // Ground Floors
      temperateFloor: new THREE.MeshStandardMaterial({ color: 0x24301d, roughness: 0.8, metalness: 0.05 }),
      tropicalFloor: new THREE.MeshStandardMaterial({ color: 0x1b2d21, roughness: 0.8, metalness: 0.05 }),
      mountainFloor: new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.7, metalness: 0.08 }),

      // Wisps
      sporeGlow: new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.4 }),
    };

    // 2. Safe Texture Loading (guarded cleanly for headless environments)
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

    // 3. Portal Enclosure & Curved Cyclorama (z <= -1.6)
    this.portalGroup = new THREE.Group();
    this.group.add(this.portalGroup);

    this.skyGroup = new THREE.Group();
    this.group.add(this.skyGroup);

    this._buildPortalBackdrop();
    this._buildOuterSky();

    // 4. Biome Groups & Instanced Meshes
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

    // Subtle starfield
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

  // --- 1. TEMPERATE BIOME (Muted Pacific Northwest Conifer Forest) ---
  _buildTemperateBiome() {
    const group = this.biomeGroups.temperate;
    const data = this.biomeData.temperate;

    // Floor (z = -1.6 to -28)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(32, 26.4, 16, 16), this.materials.temperateFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -14.8);
    group.add(floor);

    // Playable clearing trees (~6 trees for deer to emerge from cover)
    const playableTrees = [
      { x: -3.8, z: -5.4, h: 4.8, r: 0.28 },
      { x: -1.4, z: -8.0, h: 5.4, r: 0.32 },
      { x: 2.2, z: -6.4, h: 5.0, r: 0.3 },
      { x: 4.2, z: -9.2, h: 5.6, r: 0.34 },
      { x: -3.2, z: -11.4, h: 5.2, r: 0.32 },
      { x: 1.6, z: -11.6, h: 5.5, r: 0.34 },
    ];

    playableTrees.forEach((t) => {
      data.obstacles.push({ x: t.x, z: t.z, radius: 0.7 });
      data.treeSpawnSpots.push({ x: t.x, z: t.z - 0.75 });
    });

    // Background & flank trees
    const bgTrees = [
      { x: -7.2, z: -4.5, h: 5.5 }, { x: 7.2, z: -4.5, h: 5.5 },
      { x: -8.5, z: -7.5, h: 6.2 }, { x: 8.5, z: -7.5, h: 6.2 },
      { x: -6.5, z: -14.0, h: 6.8 }, { x: 6.5, z: -14.0, h: 6.8 },
      { x: -10.0, z: -11.0, h: 7.0 }, { x: 10.0, z: -11.0, h: 7.0 },
      { x: -4.0, z: -18.0, h: 7.5 }, { x: 0.0, z: -19.0, h: 7.5 }, { x: 4.0, z: -18.0, h: 7.5 },
      { x: -8.0, z: -22.0, h: 8.0 }, { x: 0.0, z: -23.0, h: 8.0 }, { x: 8.0, z: -22.0, h: 8.0 },
    ];

    const allTrees = [...playableTrees, ...bgTrees];

    // Collect Instanced Transforms
    const trunkTransforms = [];
    const pineConesA = [];
    const pineConesB = [];

    allTrees.forEach((t) => {
      const h = t.h;
      // Trunk (CapsuleGeometry)
      trunkTransforms.push({
        x: t.x,
        y: h * 0.35,
        z: t.z,
        sx: 0.28,
        sy: h * 0.35,
        sz: 0.28,
      });

      // 3-tiered conifer pine cone foliage
      pineConesA.push({
        x: t.x,
        y: h * 0.52,
        z: t.z,
        sx: 1.4,
        sy: 1.6,
        sz: 1.4,
      });
      pineConesB.push({
        x: t.x,
        y: h * 0.72,
        z: t.z,
        sx: 1.1,
        sy: 1.4,
        sz: 1.1,
      });
      pineConesA.push({
        x: t.x,
        y: h * 0.88,
        z: t.z,
        sx: 0.8,
        sy: 1.2,
        sz: 0.8,
      });
    });

    // Boulders & Fallen Logs for Pop-Up spots
    const boulderTransforms = [];
    const logTransforms = [];

    const boulderSpots = [
      { x: -2.8, z: -4.6, sx: 0.75, sy: 0.5, sz: 0.75 },
      { x: 3.2, z: -4.8, sx: 0.85, sy: 0.55, sz: 0.8 },
      { x: -0.2, z: -9.5, sx: 0.9, sy: 0.6, sz: 0.9 },
      { x: -4.8, z: -8.5, sx: 0.7, sy: 0.45, sz: 0.7 },
      { x: 3.8, z: -12.5, sx: 1.0, sy: 0.65, sz: 1.0 },
    ];

    boulderSpots.forEach((b) => {
      boulderTransforms.push({ x: b.x, y: b.sy * 0.45, z: b.z, sx: b.sx, sy: b.sy, sz: b.sz });
      data.obstacles.push({ x: b.x, z: b.z, radius: (b.sx + b.sz) * 0.55 });
      data.popUpSpots.push({ x: b.x, z: b.z - 0.5 });
    });

    // Fallen logs
    const fallenLogs = [
      { x: -2.0, z: -6.2, rz: Math.PI / 2, ry: 0.4, sx: 0.22, sy: 1.1, sz: 0.22 },
      { x: 2.8, z: -7.8, rz: Math.PI / 2, ry: -0.3, sx: 0.24, sy: 1.2, sz: 0.24 },
    ];
    fallenLogs.forEach((l) => {
      logTransforms.push({ x: l.x, y: 0.16, z: l.z, rx: 0, ry: l.ry, rz: l.rz, sx: l.sx, sy: l.sy, sz: l.sz });
      data.obstacles.push({ x: l.x, z: l.z, radius: 0.55 });
      data.popUpSpots.push({ x: l.x, z: l.z - 0.45 });
    });

    // Fern clusters
    const fernTransforms = [];
    for (let i = 0; i < 24; i++) {
      const fx = (Math.random() - 0.5) * 11.0;
      const fz = -3.5 - Math.random() * 9.5;
      for (let fr = 0; fr < 3; fr++) {
        fernTransforms.push({
          x: fx + (fr - 1) * 0.12,
          y: 0.18,
          z: fz + (fr % 2) * 0.1,
          rx: 0.35,
          ry: (fr / 3) * Math.PI * 2,
          rz: 0.4,
          sx: 0.08,
          sy: 0.35,
          sz: 0.08,
        });
      }
    }

    // Add InstancedMeshes
    group.add(createInstancedMesh(unitCapsule, this.materials.cedarTrunk, trunkTransforms));
    group.add(createInstancedMesh(unitCone, this.materials.deepPine, pineConesA));
    group.add(createInstancedMesh(unitCone, this.materials.sprucePine, pineConesB));
    group.add(createInstancedMesh(unitSphere, this.materials.slateRock, boulderTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.fallenLog, logTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.mossFern, fernTransforms));
  }

  // --- 2. TROPICAL BIOME (Lush Misty Tropical Rainforest) ---
  _buildTropicalBiome() {
    const group = this.biomeGroups.tropical;
    const data = this.biomeData.tropical;

    // Floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(32, 26.4, 16, 16), this.materials.tropicalFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -14.8);
    group.add(floor);

    // Winding Jungle Creek (Teal Water Plane)
    const creekGeom = new THREE.PlaneGeometry(28, 1.4, 20, 2);
    creekGeom.rotateX(-Math.PI / 2);
    const creek = new THREE.Mesh(creekGeom, this.materials.creekWater);
    creek.position.set(0, 0.02, -8.2);
    group.add(creek);

    // Playable curved palm trunks for cover (~6 trunks)
    const playablePalms = [
      { x: -3.6, z: -5.6, h: 5.2, curve: 0.15 },
      { x: -1.2, z: -8.4, h: 5.5, curve: -0.12 },
      { x: 2.2, z: -6.0, h: 5.0, curve: -0.16 },
      { x: 4.0, z: -8.8, h: 5.6, curve: 0.14 },
      { x: -2.8, z: -11.2, h: 5.4, curve: 0.12 },
      { x: 1.8, z: -11.4, h: 5.6, curve: -0.15 },
    ];

    playablePalms.forEach((p) => {
      data.obstacles.push({ x: p.x, z: p.z, radius: 0.65 });
      data.treeSpawnSpots.push({ x: p.x, z: p.z - 0.75 });
    });

    const bgPalms = [
      { x: -7.5, z: -4.8, h: 5.8, curve: 0.2 }, { x: 7.5, z: -4.8, h: 5.8, curve: -0.2 },
      { x: -9.0, z: -8.0, h: 6.2, curve: -0.18 }, { x: 9.0, z: -8.0, h: 6.2, curve: 0.18 },
      { x: -6.0, z: -14.5, h: 6.5, curve: 0.15 }, { x: 6.0, z: -14.5, h: 6.5, curve: -0.15 },
      { x: -10.5, z: -12.0, h: 6.8, curve: -0.2 }, { x: 10.5, z: -12.0, h: 6.8, curve: 0.2 },
      { x: -4.5, z: -18.5, h: 7.2, curve: 0.1 }, { x: 4.5, z: -18.5, h: 7.2, curve: -0.1 },
      { x: 0.0, z: -20.0, h: 7.5, curve: 0.05 },
    ];

    const allPalms = [...playablePalms, ...bgPalms];

    const trunkTransforms = [];
    const frondTransforms = [];
    const vineTransforms = [];

    allPalms.forEach((p) => {
      const h = p.h;
      // Curved trunk segments
      trunkTransforms.push({
        x: p.x,
        y: h * 0.45,
        z: p.z,
        rx: p.curve,
        ry: 0,
        rz: p.curve * 0.5,
        sx: 0.24,
        sy: h * 0.45,
        sz: 0.24,
      });

      // Fanning emerald palm fronds (6 radiating capsules per palm crown)
      for (let f = 0; f < 6; f++) {
        const ang = (f / 6) * Math.PI * 2;
        frondTransforms.push({
          x: p.x + Math.sin(ang) * 0.6,
          y: h * 0.88 - 0.1,
          z: p.z + Math.cos(ang) * 0.6,
          rx: 0.55 * Math.cos(ang),
          ry: ang,
          rz: 0.55 * Math.sin(ang),
          sx: 0.12,
          sy: 0.85,
          sz: 0.28,
        });
      }

      // Hanging balloon vines
      vineTransforms.push({
        x: p.x + 0.35,
        y: h * 0.55,
        z: p.z + 0.2,
        rx: 0.1,
        ry: 0,
        rz: -0.05,
        sx: 0.06,
        sy: 1.2,
        sz: 0.06,
      });
    });

    // Mossy boulders
    const boulderTransforms = [];
    const tropicalBoulders = [
      { x: -3.2, z: -4.5, sx: 0.8, sy: 0.5, sz: 0.8 },
      { x: 3.5, z: -5.0, sx: 0.85, sy: 0.55, sz: 0.85 },
      { x: -0.4, z: -8.0, sx: 0.95, sy: 0.6, sz: 0.95 },
      { x: 3.4, z: -11.8, sx: 0.9, sy: 0.55, sz: 0.9 },
    ];
    tropicalBoulders.forEach((b) => {
      boulderTransforms.push({ x: b.x, y: b.sy * 0.45, z: b.z, sx: b.sx, sy: b.sy, sz: b.sz });
      data.obstacles.push({ x: b.x, z: b.z, radius: (b.sx + b.sz) * 0.55 });
      data.popUpSpots.push({ x: b.x, z: b.z - 0.5 });
    });

    // Broad jungle ferns
    const fernTransforms = [];
    for (let i = 0; i < 28; i++) {
      const fx = (Math.random() - 0.5) * 11.5;
      const fz = -3.5 - Math.random() * 9.5;
      for (let fr = 0; fr < 4; fr++) {
        fernTransforms.push({
          x: fx + (fr - 1.5) * 0.14,
          y: 0.22,
          z: fz,
          rx: 0.4,
          ry: (fr / 4) * Math.PI * 2,
          rz: 0.35,
          sx: 0.1,
          sy: 0.42,
          sz: 0.1,
        });
      }
    }

    group.add(createInstancedMesh(unitCapsule, this.materials.palmTrunk, trunkTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.jungleFrond, frondTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.jungleVine, vineTransforms));
    group.add(createInstancedMesh(unitSphere, this.materials.mossyRock, boulderTransforms));
    group.add(createInstancedMesh(unitCapsule, this.materials.jungleCanopy, fernTransforms));
  }

  // --- 3. MOUNTAIN BIOME (High Alpine Snowy Wilderness) ---
  _buildMountainBiome() {
    const group = this.biomeGroups.mountain;
    const data = this.biomeData.mountain;

    // Floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(32, 26.4, 16, 16), this.materials.mountainFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -14.8);
    group.add(floor);

    // Large craggy snow-dusted granite boulders as primary cover (~6 cover clusters)
    const coverBoulders = [
      { x: -3.5, z: -5.4, sx: 1.35, sy: 0.95, sz: 1.35 },
      { x: -1.4, z: -7.8, sx: 1.45, sy: 1.05, sz: 1.4 },
      { x: 2.2, z: -6.2, sx: 1.3, sy: 0.9, sz: 1.3 },
      { x: 3.8, z: -8.8, sx: 1.4, sy: 1.0, sz: 1.4 },
      { x: -3.0, z: -11.0, sx: 1.5, sy: 1.1, sz: 1.45 },
      { x: 1.5, z: -11.5, sx: 1.4, sy: 1.05, sz: 1.4 },
    ];

    coverBoulders.forEach((b) => {
      data.obstacles.push({ x: b.x, z: b.z, radius: b.sx * 0.75 });
      data.treeSpawnSpots.push({ x: b.x, z: b.z - 0.85 });
      data.popUpSpots.push({ x: b.x, z: b.z - 0.6 });
    });

    const bgBoulders = [
      { x: -7.5, z: -4.5, sx: 1.6, sy: 1.2, sz: 1.6 }, { x: 7.5, z: -4.5, sx: 1.6, sy: 1.2, sz: 1.6 },
      { x: -8.8, z: -8.0, sx: 1.8, sy: 1.3, sz: 1.8 }, { x: 8.8, z: -8.0, sx: 1.8, sy: 1.3, sz: 1.8 },
      { x: -6.5, z: -14.0, sx: 2.0, sy: 1.5, sz: 2.0 }, { x: 6.5, z: -14.0, sx: 2.0, sy: 1.5, sz: 2.0 },
      { x: -4.0, z: -18.5, sx: 2.4, sy: 1.8, sz: 2.4 }, { x: 4.0, z: -18.5, sx: 2.4, sy: 1.8, sz: 2.4 },
      { x: 0.0, z: -21.0, sx: 2.8, sy: 2.0, sz: 2.8 },
    ];

    const allBoulders = [...coverBoulders, ...bgBoulders];

    const boulderTransforms = [];
    const snowCapTransforms = [];

    allBoulders.forEach((b) => {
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

      // Snow cap layer resting directly atop boulder
      snowCapTransforms.push({
        x: b.x,
        y: b.sy * 0.85,
        z: b.z,
        sx: b.sx * 0.88,
        sy: b.sy * 0.3,
        sz: b.sz * 0.88,
      });
    });

    // SPARSE Frost-dusted Pine Trees
    const sparsePines = [
      { x: -5.4, z: -6.5, h: 5.2 },
      { x: 5.2, z: -7.0, h: 5.5 },
      { x: -7.5, z: -11.0, h: 6.2 },
      { x: 7.5, z: -11.0, h: 6.2 },
      { x: -2.0, z: -16.0, h: 6.8 },
      { x: 2.5, z: -16.5, h: 6.8 },
    ];

    sparsePines.forEach((p) => {
      data.obstacles.push({ x: p.x, z: p.z, radius: 0.65 });
      data.treeSpawnSpots.push({ x: p.x, z: p.z - 0.75 });
    });

    const trunkTransforms = [];
    const frostConeTransforms = [];

    sparsePines.forEach((t) => {
      const h = t.h;
      trunkTransforms.push({
        x: t.x,
        y: h * 0.35,
        z: t.z,
        sx: 0.24,
        sy: h * 0.35,
        sz: 0.24,
      });

      frostConeTransforms.push({
        x: t.x,
        y: h * 0.55,
        z: t.z,
        sx: 1.3,
        sy: 1.5,
        sz: 1.3,
      });
      frostConeTransforms.push({
        x: t.x,
        y: h * 0.78,
        z: t.z,
        sx: 0.95,
        sy: 1.3,
        sz: 0.95,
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
    // In AR passthrough mode, hide ONLY the outer 360 sky dome.
    // The opaque curved AR portal cyclorama and canopy cap (portalGroup) stay ALWAYS VISIBLE,
    // ensuring the backdrop is displayed while keeping z > -1.6 completely clear passthrough!
    this.skyGroup.visible = !isAR;
  }
}
