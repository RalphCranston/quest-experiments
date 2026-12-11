import * as THREE from 'three';

// Procedural Lush Balloon Forest:
// Dense side & back forest walls, winding glossy balloon brook, deciduous + pine balloon trees,
// cover islands (boulders, ferns, bushes, mushrooms, fallen logs), multi-petal flowers, and firefly wisps.

export class BalloonForest {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.obstacles = []; // { x, z, radius } for deer steering
    this.popUpSpots = []; // { x, z } behind bushes/logs/rocks for pop-up critters
    this.swayingItems = [];
    this.fireflies = [];

    // Shared Glossy Balloon Materials
    this.materials = {
      trunk: new THREE.MeshPhysicalMaterial({
        color: 0x78350f,
        roughness: 0.18,
        clearcoat: 0.85,
        clearcoatRoughness: 0.1,
      }),
      darkGreen: new THREE.MeshPhysicalMaterial({
        color: 0x1b4332,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      midGreen: new THREE.MeshPhysicalMaterial({
        color: 0x2d6a4f,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      lightGreen: new THREE.MeshPhysicalMaterial({
        color: 0x52b788,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      limeGreen: new THREE.MeshPhysicalMaterial({
        color: 0x74c69d,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      tealGreen: new THREE.MeshPhysicalMaterial({
        color: 0x118ab2,
        roughness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      autumnGold: new THREE.MeshPhysicalMaterial({
        color: 0xea580c,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      autumnAmber: new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      mossRock: new THREE.MeshPhysicalMaterial({
        color: 0x475569,
        roughness: 0.2,
        clearcoat: 0.85,
      }),
      mossPad: new THREE.MeshPhysicalMaterial({
        color: 0x40916c,
        roughness: 0.18,
        clearcoat: 0.9,
      }),
      brookWater: new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        transparent: true,
        opacity: 0.82,
      }),
      cattailBrown: new THREE.MeshPhysicalMaterial({
        color: 0x5c3d2e,
        roughness: 0.25,
        clearcoat: 0.7,
      }),
      mushroomRed: new THREE.MeshPhysicalMaterial({
        color: 0xef233c,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      mushroomYellow: new THREE.MeshPhysicalMaterial({
        color: 0xffd166,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
      mushroomStem: new THREE.MeshPhysicalMaterial({
        color: 0xfffcf2,
        roughness: 0.18,
        clearcoat: 0.8,
      }),
      logBrown: new THREE.MeshPhysicalMaterial({
        color: 0x5c3d2e,
        roughness: 0.2,
        clearcoat: 0.8,
      }),
      grassFloor: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.72,
        metalness: 0.04,
      }),
      flowerPink: new THREE.MeshPhysicalMaterial({
        color: 0xf72585,
        roughness: 0.12,
        clearcoat: 1.0,
      }),
      flowerYellow: new THREE.MeshPhysicalMaterial({
        color: 0xffbe0b,
        roughness: 0.12,
        clearcoat: 1.0,
      }),
      flowerPurple: new THREE.MeshPhysicalMaterial({
        color: 0x7209b7,
        roughness: 0.12,
        clearcoat: 1.0,
      }),
      flowerCoral: new THREE.MeshPhysicalMaterial({
        color: 0xfb7185,
        roughness: 0.12,
        clearcoat: 1.0,
      }),
      fireflyGlow: new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.9,
      }),
    };

    // Shared Geometries for Quest 3 performance
    this.geometries = {
      pinchSphere: new THREE.SphereGeometry(0.12, 8, 8),
      trunkSeg: new THREE.CapsuleGeometry(0.1, 0.32, 6, 8),
      bushSphere: new THREE.SphereGeometry(1.0, 8, 8),
      petalSphere: new THREE.SphereGeometry(0.028, 6, 6),
      bladeCone: new THREE.ConeGeometry(0.025, 0.22, 5),
      mushroomDot: new THREE.SphereGeometry(0.026, 6, 6),
    };

    this.skyGroup = new THREE.Group();
    this.group.add(this.skyGroup);

    this._buildFloor();
    this._buildBrook();
    this._buildTrees();
    this._buildPerimeterHedges();
    this._buildCoverIslands();
    this._buildMushrooms();
    this._buildLogs();
    this._buildGrassTuftsAndFlowers();
    this._buildFireflies();
    this._buildDuskSky();
  }

  getObstacles() {
    return this.obstacles;
  }

  getPopUpSpots() {
    return this.popUpSpots;
  }

  // --- Clearing Floor with Vertex Color Meadow Blending ---
  _buildFloor() {
    // Spans x = -9 to +9, z = -1.6 to -16.8 (stays strictly behind counter at z = -1.6)
    const floorGeom = new THREE.PlaneGeometry(18, 15.2, 36, 30);
    floorGeom.rotateX(-Math.PI / 2);

    const pos = floorGeom.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const centerColor = new THREE.Color(0x3a7d56); // sunlit meadow
    const midColor = new THREE.Color(0x245a43); // rich forest grass
    const edgeColor = new THREE.Color(0x163829); // deep mossy border
    const tempColor = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const localZ = pos.getZ(i);
      const worldZ = localZ - 9.2;

      const edgeDistX = Math.abs(x) / 9.0;
      const edgeDistZ = Math.max(0, (worldZ + 1.6) / -15.2);

      let y = Math.sin(x * 0.75) * Math.cos(worldZ * 0.6) * 0.055;
      if (edgeDistX > 0.62) {
        y += Math.pow((edgeDistX - 0.62) / 0.38, 2) * 0.55;
      }
      if (edgeDistZ > 0.72) {
        y += Math.pow((edgeDistZ - 0.72) / 0.28, 2) * 0.65;
      }
      pos.setY(i, y);

      // Blend meadow center -> deeper mossy borders
      const radialFactor = Math.min(1.0, Math.hypot(x / 6.2, (worldZ + 6.5) / 6.0));
      if (radialFactor < 0.55) {
        tempColor.lerpColors(centerColor, midColor, radialFactor / 0.55);
      } else {
        tempColor.lerpColors(midColor, edgeColor, (radialFactor - 0.55) / 0.45);
      }
      colors[i * 3 + 0] = tempColor.r;
      colors[i * 3 + 1] = tempColor.g;
      colors[i * 3 + 2] = tempColor.b;
    }

    floorGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    floorGeom.computeVertexNormals();

    const floorMesh = new THREE.Mesh(floorGeom, this.materials.grassFloor);
    floorMesh.position.set(0, 0, -9.2);
    floorMesh.receiveShadow = true;
    this.group.add(floorMesh);
  }

  // --- Winding Glossy Balloon Brook (z ≈ -7.4 to -8.6) ---
  _buildBrook() {
    const brookGroup = new THREE.Group();
    this.group.add(brookGroup);

    const points = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const x = -7.2 + t * 14.4;
      const z = -8.0 + Math.sin(t * Math.PI * 2.2) * 0.65;
      points.push(new THREE.Vector3(x, 0.03, z));
    }

    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeom = new THREE.TubeGeometry(curve, 36, 0.42, 10, false);
    tubeGeom.scale(1, 0.14, 1.35);
    const brookMesh = new THREE.Mesh(tubeGeom, this.materials.brookWater);
    brookMesh.position.y = 0.015;
    brookGroup.add(brookMesh);

    // Glossy stepping stones, lily pads & reeds along banks
    const pebbleGeom = new THREE.SphereGeometry(0.14, 8, 6);
    pebbleGeom.scale(1.2, 0.45, 1.0);

    for (let i = 1; i < 19; i += 2) {
      const pt = curve.getPoint(i / 20);
      const side = i % 4 === 1 ? 1 : -1;

      const pebble = new THREE.Mesh(pebbleGeom, this.materials.mossRock);
      pebble.position.set(pt.x + (Math.random() - 0.5) * 0.2, 0.04, pt.z + side * 0.48);
      brookGroup.add(pebble);

      // Balloon lily pad floating on brook
      if (i % 3 === 1) {
        const pad = new THREE.Mesh(
          new THREE.CylinderGeometry(0.17, 0.17, 0.03, 12),
          this.materials.lightGreen
        );
        pad.position.set(pt.x, 0.055, pt.z + (Math.random() - 0.5) * 0.25);
        brookGroup.add(pad);

        const blossom = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 8, 8),
          this.materials.flowerPink
        );
        blossom.position.set(pad.position.x, 0.085, pad.position.z);
        brookGroup.add(blossom);
      }

      // Cattail / reed cluster on bank
      if (i % 4 === 3) {
        const reedGroup = new THREE.Group();
        reedGroup.position.set(pt.x + 0.15, 0, pt.z + side * 0.58);
        for (let r = 0; r < 2; r++) {
          const stalk = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.012, 0.45, 4, 6),
            this.materials.midGreen
          );
          stalk.position.set(r * 0.07, 0.24, r * 0.04);
          stalk.rotation.z = (r - 0.5) * 0.12;
          reedGroup.add(stalk);

          const head = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.024, 0.09, 6, 8),
            this.materials.cattailBrown
          );
          head.position.set(r * 0.07, 0.42, r * 0.04);
          reedGroup.add(head);
        }
        brookGroup.add(reedGroup);
        this.swayingItems.push({ mesh: reedGroup, phase: i * 0.7, amp: 0.045 });
      }
    }
  }

  // --- Dense Side & Back Forest Walls (Pine + Deciduous Balloon Trees) ---
  _buildTrees() {
    const treeSpecs = [
      // Deep back forest wall (2 staggered rows)
      { x: -7.2, z: -14.6, scale: 1.5, type: 'pine' },
      { x: -5.4, z: -14.2, scale: 1.4, type: 'deciduous', palette: 'green' },
      { x: -3.5, z: -14.5, scale: 1.55, type: 'pine' },
      { x: -1.6, z: -14.3, scale: 1.35, type: 'deciduous', palette: 'autumn' },
      { x: 0.3, z: -14.6, scale: 1.55, type: 'pine' },
      { x: 2.2, z: -14.2, scale: 1.4, type: 'deciduous', palette: 'green' },
      { x: 4.1, z: -14.5, scale: 1.5, type: 'pine' },
      { x: 6.0, z: -14.3, scale: 1.45, type: 'deciduous', palette: 'autumn' },
      { x: 7.4, z: -14.5, scale: 1.45, type: 'pine' },

      // Inner back row
      { x: -6.2, z: -12.4, scale: 1.35, type: 'pine' },
      { x: -4.4, z: -12.3, scale: 1.25, type: 'deciduous', palette: 'autumn' },
      { x: -2.4, z: -12.6, scale: 1.3, type: 'pine' },
      { x: -0.6, z: -12.4, scale: 1.2, type: 'deciduous', palette: 'green' },
      { x: 1.4, z: -12.6, scale: 1.35, type: 'pine' },
      { x: 3.3, z: -12.3, scale: 1.3, type: 'deciduous', palette: 'green' },
      { x: 5.1, z: -12.5, scale: 1.35, type: 'pine' },
      { x: 6.5, z: -12.2, scale: 1.25, type: 'deciduous', palette: 'autumn' },

      // Dense Left Flank Forest Wall (x = -5.8 to -7.4)
      { x: -7.1, z: -11.2, scale: 1.3, type: 'deciduous', palette: 'green' },
      { x: -6.0, z: -10.0, scale: 1.25, type: 'pine' },
      { x: -7.2, z: -8.8, scale: 1.35, type: 'pine' },
      { x: -6.1, z: -7.4, scale: 1.2, type: 'deciduous', palette: 'autumn' },
      { x: -7.0, z: -6.1, scale: 1.3, type: 'pine' },
      { x: -5.9, z: -4.9, scale: 1.2, type: 'deciduous', palette: 'green' },
      { x: -6.9, z: -3.7, scale: 1.25, type: 'pine' },
      { x: -6.0, z: -2.7, scale: 1.15, type: 'deciduous', palette: 'autumn' },

      // Dense Right Flank Forest Wall (x = +5.8 to +7.4)
      { x: 7.1, z: -11.2, scale: 1.3, type: 'deciduous', palette: 'autumn' },
      { x: 6.0, z: -10.0, scale: 1.25, type: 'pine' },
      { x: 7.2, z: -8.8, scale: 1.35, type: 'pine' },
      { x: 6.1, z: -7.4, scale: 1.2, type: 'deciduous', palette: 'green' },
      { x: 7.0, z: -6.1, scale: 1.3, type: 'pine' },
      { x: 5.9, z: -4.9, scale: 1.2, type: 'deciduous', palette: 'autumn' },
      { x: 6.9, z: -3.7, scale: 1.25, type: 'pine' },
      { x: 6.0, z: -2.7, scale: 1.15, type: 'deciduous', palette: 'green' },
    ];

    treeSpecs.forEach((tp) => {
      const tree =
        tp.type === 'deciduous'
          ? this._createBalloonDeciduousTree(tp.scale, tp.palette)
          : this._createBalloonPineTree(tp.scale);
      tree.position.set(tp.x, 0, tp.z);
      this.group.add(tree);

      // Register trunks near playable boundary as obstacles
      if (Math.abs(tp.x) <= 6.4 && tp.z >= -12.6) {
        this.obstacles.push({ x: tp.x, z: tp.z, radius: 0.55 * tp.scale });
      }
    });
  }

  _createBalloonPineTree(scale = 1.0) {
    const treeGroup = new THREE.Group();
    treeGroup.scale.setScalar(scale);

    const segHeight = 0.5;
    for (let i = 0; i < 3; i++) {
      const pinch = new THREE.Mesh(this.geometries.pinchSphere, this.materials.trunk);
      pinch.position.y = i * segHeight;
      treeGroup.add(pinch);

      const segment = new THREE.Mesh(this.geometries.trunkSeg, this.materials.trunk);
      segment.position.y = i * segHeight + segHeight * 0.5;
      treeGroup.add(segment);
    }

    const tiers = [
      { y: 1.1, radius: 0.9, balloons: 8, mat: this.materials.darkGreen, bRadius: 0.16 },
      { y: 1.6, radius: 0.72, balloons: 7, mat: this.materials.midGreen, bRadius: 0.14 },
      { y: 2.1, radius: 0.55, balloons: 6, mat: this.materials.lightGreen, bRadius: 0.13 },
      { y: 2.55, radius: 0.38, balloons: 5, mat: this.materials.limeGreen, bRadius: 0.11 },
    ];

    tiers.forEach((tier) => {
      const tierGroup = new THREE.Group();
      tierGroup.position.y = tier.y;
      treeGroup.add(tierGroup);

      const core = new THREE.Mesh(this.geometries.bushSphere, tier.mat);
      core.scale.setScalar(tier.bRadius * 1.2);
      tierGroup.add(core);

      const branchGeom = new THREE.CapsuleGeometry(tier.bRadius, tier.radius * 0.7, 6, 8);
      for (let i = 0; i < tier.balloons; i++) {
        const angle = (i / tier.balloons) * Math.PI * 2;
        const branch = new THREE.Mesh(branchGeom, tier.mat);
        branch.rotation.z = Math.PI / 2 + 0.35;
        branch.rotation.y = angle;
        branch.position.x = Math.cos(angle) * (tier.radius * 0.45);
        branch.position.z = Math.sin(angle) * (tier.radius * 0.45);
        tierGroup.add(branch);
      }
    });

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 10), this.materials.limeGreen);
    tip.position.y = 2.95;
    treeGroup.add(tip);

    return treeGroup;
  }

  _createBalloonDeciduousTree(scale = 1.0, paletteName = 'green') {
    const treeGroup = new THREE.Group();
    treeGroup.scale.setScalar(scale);

    // Curved 2-segment trunk + fork
    const lowerTrunk = new THREE.Mesh(this.geometries.trunkSeg, this.materials.trunk);
    lowerTrunk.position.y = 0.25;
    treeGroup.add(lowerTrunk);

    const pinch = new THREE.Mesh(this.geometries.pinchSphere, this.materials.trunk);
    pinch.position.y = 0.52;
    treeGroup.add(pinch);

    const upperTrunk = new THREE.Mesh(this.geometries.trunkSeg, this.materials.trunk);
    upperTrunk.position.set(0.06, 0.85, 0);
    upperTrunk.rotation.z = -0.15;
    treeGroup.add(upperTrunk);

    const branchLeft = new THREE.Mesh(this.geometries.trunkSeg, this.materials.trunk);
    branchLeft.scale.setScalar(0.7);
    branchLeft.position.set(-0.18, 1.15, 0.05);
    branchLeft.rotation.z = 0.55;
    treeGroup.add(branchLeft);

    const mats =
      paletteName === 'autumn'
        ? [this.materials.autumnGold, this.materials.autumnAmber, this.materials.lightGreen]
        : [this.materials.midGreen, this.materials.lightGreen, this.materials.tealGreen, this.materials.limeGreen];

    const puffs = [
      { x: 0.0, y: 1.65, z: 0.0, r: 0.56 },
      { x: -0.45, y: 1.48, z: 0.18, r: 0.44 },
      { x: 0.48, y: 1.52, z: -0.15, r: 0.46 },
      { x: 0.08, y: 1.55, z: 0.45, r: 0.42 },
      { x: -0.12, y: 1.55, z: -0.44, r: 0.42 },
      { x: 0.05, y: 2.08, z: 0.05, r: 0.45 },
    ];

    puffs.forEach((p, idx) => {
      const puff = new THREE.Mesh(this.geometries.bushSphere, mats[idx % mats.length]);
      puff.scale.setScalar(p.r);
      puff.position.set(p.x, p.y, p.z);
      treeGroup.add(puff);
    });

    return treeGroup;
  }

  // --- Perimeter Shrub Thickets Lining Sides & Back ---
  _buildPerimeterHedges() {
    const hedgeSpots = [
      // Left edge bushes (also serve as animal entry/exit hideouts)
      { x: -5.3, z: -4.2, r: 0.85 },
      { x: -5.4, z: -6.4, r: 0.9 },
      { x: -5.3, z: -9.0, r: 0.95 },
      { x: -5.2, z: -11.1, r: 0.9 },
      // Right edge bushes
      { x: 5.3, z: -4.2, r: 0.85 },
      { x: 5.4, z: -6.4, r: 0.9 },
      { x: 5.3, z: -9.0, r: 0.95 },
      { x: 5.2, z: -11.1, r: 0.9 },
      // Back wall bushes
      { x: -3.2, z: -11.6, r: 0.95 },
      { x: -1.1, z: -11.8, r: 1.0 },
      { x: 1.2, z: -11.7, r: 0.95 },
      { x: 3.4, z: -11.6, r: 0.95 },
    ];

    hedgeSpots.forEach((hs) => {
      const bush = this._createBalloonBush(hs.r);
      bush.position.set(hs.x, 0.22, hs.z);
      this.group.add(bush);
    });
  }

  _createBalloonBush(radius = 0.8) {
    const bushGroup = new THREE.Group();
    const colors = [
      this.materials.darkGreen,
      this.materials.midGreen,
      this.materials.lightGreen,
      this.materials.limeGreen,
    ];

    const count = 8;
    for (let i = 0; i < count; i++) {
      const col = colors[Math.floor(Math.random() * colors.length)];
      const sphereR = radius * 0.34 + Math.random() * (radius * 0.24);
      const mesh = new THREE.Mesh(this.geometries.bushSphere, col);
      mesh.scale.setScalar(sphereR);

      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const dist = Math.random() * (radius * 0.5);
      mesh.position.set(
        Math.cos(angle) * dist,
        Math.random() * (radius * 0.36),
        Math.sin(angle) * dist
      );
      bushGroup.add(mesh);
    }

    return bushGroup;
  }

  _createBalloonFern(scale = 1.0) {
    const fernGroup = new THREE.Group();
    fernGroup.scale.setScalar(scale);

    const frondGeom = new THREE.CapsuleGeometry(0.035, 0.32, 6, 8);
    const frondCount = 6;
    for (let i = 0; i < frondCount; i++) {
      const angle = (i / frondCount) * Math.PI * 2;
      const frond = new THREE.Mesh(
        frondGeom,
        i % 2 === 0 ? this.materials.lightGreen : this.materials.limeGreen
      );
      frond.position.set(Math.cos(angle) * 0.16, 0.16, Math.sin(angle) * 0.16);
      frond.rotation.y = -angle;
      frond.rotation.z = -0.85;
      fernGroup.add(frond);
    }
    return fernGroup;
  }

  // --- Mid-Ground Cover Islands (low enough to keep antlers & heads readable) ---
  _buildCoverIslands() {
    const islands = [
      { x: -2.8, z: -5.4, radius: 0.72 },
      { x: 2.8, z: -5.8, radius: 0.72 },
      { x: -2.4, z: -9.6, radius: 0.78 },
      { x: 2.3, z: -9.8, radius: 0.78 },
      { x: 0.0, z: -6.5, radius: 0.65 },
    ];

    islands.forEach((isl, idx) => {
      const islandGroup = new THREE.Group();
      islandGroup.position.set(isl.x, 0, isl.z);

      // Glossy mossy balloon boulder
      const rock = new THREE.Mesh(this.geometries.bushSphere, this.materials.mossRock);
      rock.scale.set(0.42, 0.28, 0.36);
      rock.position.set(-0.1, 0.16, 0);
      islandGroup.add(rock);

      // Low bush cluster beside boulder
      const bush = this._createBalloonBush(0.48);
      bush.position.set(0.24, 0.14, 0.08);
      islandGroup.add(bush);

      // Fanning balloon ferns
      const fern = this._createBalloonFern(0.85);
      fern.position.set(-0.22, 0, 0.22);
      islandGroup.add(fern);
      this.swayingItems.push({ mesh: fern, phase: idx * 1.1, amp: 0.04 });

      this.group.add(islandGroup);

      // Register obstacle + pop-up spot behind the cover island (from player's view)
      this.obstacles.push({ x: isl.x, z: isl.z, radius: isl.radius });
      this.popUpSpots.push({ x: isl.x, z: isl.z - 0.55 });
    });
  }

  // --- Balloon Mushrooms ---
  _buildMushrooms() {
    const mushroomPositions = [
      { x: -3.2, z: -4.2, count: 3, isRed: true },
      { x: -3.7, z: -7.2, count: 2, isRed: false },
      { x: 3.1, z: -4.4, count: 3, isRed: true },
      { x: 3.6, z: -7.5, count: 2, isRed: false },
      { x: -1.1, z: -10.5, count: 3, isRed: true },
      { x: 1.3, z: -10.6, count: 2, isRed: false },
    ];

    mushroomPositions.forEach((mp) => {
      const patch = new THREE.Group();
      patch.position.set(mp.x, 0, mp.z);

      for (let i = 0; i < mp.count; i++) {
        const scale = 0.65 + Math.random() * 0.45;
        const shroom = this._createMushroom(mp.isRed, scale);
        shroom.position.set((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4);
        patch.add(shroom);
      }

      this.group.add(patch);
    });
  }

  _createMushroom(isRed = true, scale = 1.0) {
    const group = new THREE.Group();
    group.scale.setScalar(scale);

    const stalk = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.06, 0.24, 6, 8),
      this.materials.mushroomStem
    );
    stalk.position.y = 0.16;
    group.add(stalk);

    const capMat = isRed ? this.materials.mushroomRed : this.materials.mushroomYellow;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
      capMat
    );
    cap.position.y = 0.28;
    group.add(cap);

    const dotCoords = [
      { x: 0, y: 0.16, z: 0 },
      { x: 0.1, y: 0.1, z: 0.08 },
      { x: -0.11, y: 0.1, z: -0.06 },
      { x: 0.07, y: 0.11, z: -0.1 },
      { x: -0.08, y: 0.1, z: 0.1 },
    ];

    dotCoords.forEach((dc) => {
      const dot = new THREE.Mesh(this.geometries.mushroomDot, this.materials.mushroomStem);
      dot.position.set(dc.x, 0.28 + dc.y, dc.z);
      group.add(dot);
    });

    return group;
  }

  // --- Balloon Fallen Logs (also act as pop-up spots) ---
  _buildLogs() {
    const logs = [
      { x: -3.6, z: -6.7, rotY: 0.35, length: 1.5 },
      { x: 3.5, z: -7.1, rotY: -0.35, length: 1.6 },
      { x: -0.3, z: -10.8, rotY: 0.15, length: 1.9 },
    ];

    logs.forEach((lp) => {
      const logGroup = new THREE.Group();
      logGroup.position.set(lp.x, 0.14, lp.z);
      logGroup.rotation.y = lp.rotY;

      const geom = new THREE.CapsuleGeometry(0.16, lp.length, 8, 12);
      geom.rotateZ(Math.PI / 2);
      const logMesh = new THREE.Mesh(geom, this.materials.logBrown);
      logGroup.add(logMesh);

      const fungusGeom = new THREE.SphereGeometry(0.08, 8, 6);
      fungusGeom.scale(1.2, 0.3, 1.0);
      const fungus1 = new THREE.Mesh(fungusGeom, this.materials.mushroomYellow);
      fungus1.position.set(0.3, 0.08, 0.15);
      logGroup.add(fungus1);

      const fungus2 = new THREE.Mesh(fungusGeom, this.materials.mushroomYellow);
      fungus2.position.set(-0.4, 0.06, -0.14);
      logGroup.add(fungus2);

      this.group.add(logGroup);

      this.obstacles.push({ x: lp.x, z: lp.z, radius: 0.7 });
      this.popUpSpots.push({ x: lp.x, z: lp.z - 0.35 });
    });
  }

  // --- Lush Balloon Grass Tufts & Multi-Petal Wildflowers ---
  _buildGrassTuftsAndFlowers() {
    const flowerMats = [
      this.materials.flowerPink,
      this.materials.flowerYellow,
      this.materials.flowerPurple,
      this.materials.flowerCoral,
    ];

    for (let i = 0; i < 80; i++) {
      const x = (Math.random() - 0.5) * 11.6;
      const z = -2.4 - Math.random() * 9.8;

      const tuftGroup = new THREE.Group();
      tuftGroup.position.set(x, 0, z);

      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(this.geometries.bladeCone, this.materials.lightGreen);
        blade.scale.y = 0.8 + Math.random() * 0.5;
        blade.rotation.z = (b - 1) * 0.35 + (Math.random() - 0.5) * 0.1;
        blade.rotation.y = Math.random() * Math.PI;
        blade.position.y = 0.09;
        tuftGroup.add(blade);
      }

      // 40% chance for a 4-petal glossy balloon flower
      if (Math.random() < 0.4) {
        const fMat = flowerMats[Math.floor(Math.random() * flowerMats.length)];
        const flowerGroup = new THREE.Group();
        flowerGroup.position.y = 0.22;

        const center = new THREE.Mesh(this.geometries.petalSphere, this.materials.flowerYellow);
        center.scale.setScalar(0.8);
        flowerGroup.add(center);

        for (let p = 0; p < 4; p++) {
          const ang = (p / 4) * Math.PI * 2;
          const petal = new THREE.Mesh(this.geometries.petalSphere, fMat);
          petal.position.set(Math.cos(ang) * 0.036, 0, Math.sin(ang) * 0.036);
          flowerGroup.add(petal);
        }

        tuftGroup.add(flowerGroup);
        this.swayingItems.push({ mesh: tuftGroup, phase: i * 0.4, amp: 0.05 });
      }

      this.group.add(tuftGroup);
    }
  }

  // --- Glowing Drifting Firefly Wisps ---
  _buildFireflies() {
    const ffGeom = new THREE.SphereGeometry(0.025, 6, 6);
    for (let i = 0; i < 28; i++) {
      const mesh = new THREE.Mesh(ffGeom, this.materials.fireflyGlow);
      const basePos = new THREE.Vector3(
        (Math.random() - 0.5) * 11.0,
        0.4 + Math.random() * 1.9,
        -2.8 - Math.random() * 9.5
      );
      mesh.position.copy(basePos);
      this.group.add(mesh);

      this.fireflies.push({
        mesh,
        basePos,
        speed: 0.7 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        ampX: 0.18 + Math.random() * 0.25,
        ampY: 0.12 + Math.random() * 0.2,
      });
    }
  }

  // --- Cozy Dusk Sky (VR & Desktop modes only) ---
  _buildDuskSky() {
    const skyGeom = new THREE.SphereGeometry(45, 28, 20);
    skyGeom.scale(-1, 1, 1);

    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#0c102b');
    grad.addColorStop(0.35, '#1e1b4b');
    grad.addColorStop(0.65, '#581c87');
    grad.addColorStop(0.82, '#b45309');
    grad.addColorStop(0.92, '#ea580c');
    grad.addColorStop(1.0, '#f97316');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 256);

    const skyTex = new THREE.CanvasTexture(canvas);
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, depthWrite: false });
    this.skyMesh = new THREE.Mesh(skyGeom, skyMat);
    this.skyGroup.add(this.skyMesh);

    const starCount = 160;
    const starGeom = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random() * 0.45;
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 42;

      starPos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }

    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.18,
      transparent: true,
      opacity: 0.8,
    });
    this.starPoints = new THREE.Points(starGeom, starMat);
    this.skyGroup.add(this.starPoints);
  }

  update(elapsedTime) {
    for (let i = 0; i < this.swayingItems.length; i++) {
      const item = this.swayingItems[i];
      item.mesh.rotation.z = Math.sin(elapsedTime * 1.4 + item.phase) * item.amp;
    }

    for (let i = 0; i < this.fireflies.length; i++) {
      const ff = this.fireflies[i];
      const t = elapsedTime * ff.speed + ff.phase;
      ff.mesh.position.x = ff.basePos.x + Math.sin(t) * ff.ampX;
      ff.mesh.position.y = ff.basePos.y + Math.sin(t * 1.3) * ff.ampY;
      ff.mesh.position.z = ff.basePos.z + Math.cos(t * 0.8) * ff.ampX;
    }
  }

  setARMode(isAR) {
    // In AR passthrough mode, hide the sky dome so the player's real room surrounds the gallery
    this.skyGroup.visible = !isAR;
  }
}
