import * as THREE from 'three';

// Procedural Dense Pacific Northwest Balloon Forest:
// Opaque curved woodland portal enclosure + overhead canopy cap (z <= -1.6) preventing AR passthrough bleed,
// muted realistic woodland latex colors (deep pine, spruce, olive moss, sage, dark cedar, slate boulders, dark brook),
// layered balloon pine & deciduous trees extending far into the distance (z = -4 to -25, x = -14 to +14),
// 7 sturdy playable clearing trees for deer cover, and exported tree spawn spots.

export class BalloonForest {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.obstacles = []; // { x, z, radius } for deer steering
    this.treeSpawnSpots = []; // { x, z } behind sturdy trees for deer to emerge from cover
    this.popUpSpots = []; // { x, z } behind cover islands / logs for pop-up critters
    this.swayingItems = [];
    this.wisps = [];

    // Muted, Realistic Pacific Northwest & Autumn Woodland Latex Materials
    this.materials = {
      // Bark & Wood
      trunk: new THREE.MeshPhysicalMaterial({
        color: 0x3b2a1e, // dark cedar bark
        roughness: 0.22,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      }),
      darkCedar: new THREE.MeshPhysicalMaterial({
        color: 0x4c3728,
        roughness: 0.24,
        clearcoat: 0.8,
      }),
      logBrown: new THREE.MeshPhysicalMaterial({
        color: 0x3b2a1e,
        roughness: 0.26,
        clearcoat: 0.75,
      }),

      // Needles & Foliage
      deepPine: new THREE.MeshPhysicalMaterial({
        color: 0x1e3324, // deep pine
        roughness: 0.16,
        clearcoat: 0.95,
        clearcoatRoughness: 0.1,
      }),
      spruce: new THREE.MeshPhysicalMaterial({
        color: 0x2a402f, // spruce
        roughness: 0.16,
        clearcoat: 0.95,
        clearcoatRoughness: 0.1,
      }),
      oliveMoss: new THREE.MeshPhysicalMaterial({
        color: 0x3d4f34, // olive moss
        roughness: 0.16,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
      }),
      mutedSage: new THREE.MeshPhysicalMaterial({
        color: 0x4f5f47, // muted sage
        roughness: 0.18,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
      }),
      russetFern: new THREE.MeshPhysicalMaterial({
        color: 0x6d5336, // muted russet
        roughness: 0.18,
        clearcoat: 0.85,
      }),
      ochreFoliage: new THREE.MeshPhysicalMaterial({
        color: 0x754a2b, // muted ochre fallen foliage
        roughness: 0.18,
        clearcoat: 0.85,
      }),

      // Ground, Water & Stone
      slateBoulder: new THREE.MeshPhysicalMaterial({
        color: 0x4a5256, // weathered slate boulder
        roughness: 0.25,
        clearcoat: 0.8,
      }),
      darkBrook: new THREE.MeshPhysicalMaterial({
        color: 0x2c444a, // muted dark brook water
        roughness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transparent: true,
        opacity: 0.85,
      }),
      cattailBrown: new THREE.MeshPhysicalMaterial({
        color: 0x4a3425,
        roughness: 0.28,
        clearcoat: 0.65,
      }),
      grassFloor: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.78,
        metalness: 0.03,
      }),

      // Subtle Pale Woodland Wildflowers (no neon!)
      wildflowerCream: new THREE.MeshPhysicalMaterial({
        color: 0xf1f2eb,
        roughness: 0.15,
        clearcoat: 0.95,
      }),
      wildflowerPaleBlue: new THREE.MeshPhysicalMaterial({
        color: 0xb0bec5,
        roughness: 0.15,
        clearcoat: 0.95,
      }),
      wildflowerMutedGold: new THREE.MeshPhysicalMaterial({
        color: 0xc5a880,
        roughness: 0.15,
        clearcoat: 0.95,
      }),

      // Faint Woodland Spore Wisps
      sporeGlow: new THREE.MeshBasicMaterial({
        color: 0xdfe6e9,
        transparent: true,
        opacity: 0.45,
      }),
    };

    // Shared Geometries for Quest 3 performance
    this.geometries = {
      pinchSphere: new THREE.SphereGeometry(0.12, 8, 8),
      trunkSeg: new THREE.CapsuleGeometry(0.1, 0.32, 6, 8),
      bushSphere: new THREE.SphereGeometry(1.0, 8, 8),
      petalSphere: new THREE.SphereGeometry(0.028, 6, 6),
      bladeCone: new THREE.ConeGeometry(0.025, 0.22, 5),
    };

    // Sky group: Full 360 sky dome (hidden in AR mode)
    this.skyGroup = new THREE.Group();
    this.group.add(this.skyGroup);

    // Portal group: Opaque woodland cyclorama + canopy cap (ALWAYS visible in AR, VR, and Desktop)
    this.portalGroup = new THREE.Group();
    this.group.add(this.portalGroup);

    this._buildPortalBackdrop();
    this._buildFloor();
    this._buildBrook();
    this._buildTrees();
    this._buildCoverIslands();
    this._buildLogs();
    this._buildGrassTuftsAndFlowers();
    this._buildWoodlandWisps();
    this._buildDuskSky();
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

  // --- Opaque Woodland Portal Enclosure (CRITICAL AR FIX: strictly z <= -1.6) ---
  _buildPortalBackdrop() {
    // 1. Procedural misty woodland canvas texture:
    // Layered misty distant pine silhouettes fading into pale overcast/dawn woodland fog (#7b8a82 -> #4a5a51 -> #27342b)
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Vertical misty fog gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#7b8a82'); // pale overcast/dawn woodland fog
    grad.addColorStop(0.45, '#4a5a51'); // misty spruce mid-tone
    grad.addColorStop(0.85, '#27342b'); // deep shadow pine
    grad.addColorStop(1.0, '#1a241c'); // ground shadow
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Far Layer: Distant ghostly pine tree silhouettes (soft mist haze)
    ctx.fillStyle = 'rgba(78, 98, 87, 0.45)';
    this._drawMistyPineLayer(ctx, 1024, 260, 90, 48);

    // Mid Layer: Intermediate pine & spruce silhouettes
    ctx.fillStyle = 'rgba(50, 68, 56, 0.65)';
    this._drawMistyPineLayer(ctx, 1024, 320, 110, 36);

    // Near Layer: Darker pine forest silhouettes
    ctx.fillStyle = 'rgba(32, 46, 36, 0.88)';
    this._drawMistyPineLayer(ctx, 1024, 380, 130, 24);

    // Bottom mist bleed
    const mistGrad = ctx.createLinearGradient(0, 360, 0, 512);
    mistGrad.addColorStop(0.0, 'rgba(74, 90, 81, 0.0)');
    mistGrad.addColorStop(0.65, 'rgba(50, 64, 55, 0.55)');
    mistGrad.addColorStop(1.0, 'rgba(27, 36, 28, 0.95)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, 360, 1024, 152);

    const backdropTex = new THREE.CanvasTexture(canvas);
    backdropTex.wrapS = THREE.ClampToEdgeWrapping;
    backdropTex.wrapT = THREE.ClampToEdgeWrapping;

    const backdropMat = new THREE.MeshBasicMaterial({
      map: backdropTex,
      side: THREE.DoubleSide,
      depthWrite: true,
      fog: true,
    });

    // 2. Curved Cyclorama Backdrop Wall:
    // Wraps from left x = -15 around back z = -26 to right x = +15, rising from y = -0.5 to y = 14
    const uSegments = 40;
    const vSegments = 16;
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
        const angle = u * Math.PI; // 0 to PI

        // x from -15 (u=0) to +15 (u=1)
        const x = -15.0 * Math.cos(angle);
        // z from -1.6 (u=0, angle=0) to -26 (u=0.5, angle=PI/2) to -1.6 (u=1, angle=PI)
        const z = -1.6 - 24.4 * Math.sin(angle);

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

    const cycloramaMesh = new THREE.Mesh(geom, backdropMat);
    this.portalGroup.add(cycloramaMesh);

    // 3. Overhead Misty Sky/Canopy Cap at y = 14.0 (strictly z <= -1.6)
    // Completely caps the top so looking upward inside the forest is opaque mist
    const capGeom = new THREE.BufferGeometry();
    const capPos = [];
    const capIndices = [];

    // Center point of cap
    capPos.push(0, maxY, -13.8);

    for (let i = 0; i <= uSegments; i++) {
      const u = i / uSegments;
      const angle = u * Math.PI;
      const x = -15.0 * Math.cos(angle);
      const z = -1.6 - 24.4 * Math.sin(angle);
      capPos.push(x, maxY, z);

      if (i > 0) {
        capIndices.push(0, i, i + 1);
      }
    }

    // Straight front edge at z = -1.6 connecting left (x=-15) and right (x=+15)
    capPos.push(0, maxY, -1.6);
    const frontCenterIdx = uSegments + 2;
    for (let i = 1; i <= uSegments; i++) {
      capIndices.push(frontCenterIdx, i + 1, i);
    }

    capGeom.setAttribute('position', new THREE.Float32BufferAttribute(capPos, 3));
    capGeom.setIndex(capIndices);
    capGeom.computeVertexNormals();

    const capMat = new THREE.MeshBasicMaterial({
      color: 0x7b8a82, // matches top fog color
      side: THREE.DoubleSide,
      depthWrite: true,
      fog: true,
    });
    const capMesh = new THREE.Mesh(capGeom, capMat);
    this.portalGroup.add(capMesh);
  }

  _drawMistyPineLayer(ctx, width, baselineY, treeHeight, count) {
    const step = width / count;
    for (let i = 0; i < count; i++) {
      const cx = i * step + (Math.random() - 0.5) * (step * 0.7);
      const h = treeHeight * (0.8 + Math.random() * 0.45);
      const halfW = (h * 0.35);

      ctx.beginPath();
      ctx.moveTo(cx, baselineY - h);
      ctx.lineTo(cx + halfW * 0.6, baselineY - h * 0.55);
      ctx.lineTo(cx + halfW * 0.45, baselineY - h * 0.52);
      ctx.lineTo(cx + halfW * 0.85, baselineY - h * 0.22);
      ctx.lineTo(cx + halfW * 0.6, baselineY - h * 0.2);
      ctx.lineTo(cx + halfW, baselineY);
      ctx.lineTo(cx - halfW, baselineY);
      ctx.lineTo(cx - halfW * 0.6, baselineY - h * 0.2);
      ctx.lineTo(cx - halfW * 0.85, baselineY - h * 0.22);
      ctx.lineTo(cx - halfW * 0.45, baselineY - h * 0.52);
      ctx.lineTo(cx - halfW * 0.6, baselineY - h * 0.55);
      ctx.closePath();
      ctx.fill();
    }
  }

  // --- Extended Clearing Floor: x = [-16, 16], z = [-1.6, -28] ---
  _buildFloor() {
    // Spans 32m wide, 26.4m deep strictly behind z = -1.6
    const floorWidth = 32.0;
    const floorDepth = 26.4;
    const floorGeom = new THREE.PlaneGeometry(floorWidth, floorDepth, 48, 40);
    floorGeom.rotateX(-Math.PI / 2);

    const pos = floorGeom.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const centerColor = new THREE.Color(0x2a3625); // earthy mossy forest floor
    const midColor = new THREE.Color(0x212b1d);
    const edgeColor = new THREE.Color(0x1b2418); // deep border loam
    const tempColor = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const localZ = pos.getZ(i);
      const worldZ = localZ - 14.8; // center is at z = -14.8, ranges z = -1.6 to -28.0

      const edgeDistX = Math.abs(x) / 16.0;
      const edgeDistZ = Math.max(0, (worldZ + 1.6) / -26.4);

      let y = Math.sin(x * 0.6) * Math.cos(worldZ * 0.4) * 0.045;
      if (edgeDistX > 0.65) {
        y += Math.pow((edgeDistX - 0.65) / 0.35, 2) * 0.65;
      }
      if (edgeDistZ > 0.72) {
        y += Math.pow((edgeDistZ - 0.72) / 0.28, 2) * 0.85;
      }
      pos.setY(i, y);

      // Blend subtle moss variations
      const radialFactor = Math.min(1.0, Math.hypot(x / 12.0, (worldZ + 12.0) / 12.0));
      if (radialFactor < 0.5) {
        tempColor.lerpColors(centerColor, midColor, radialFactor / 0.5);
      } else {
        tempColor.lerpColors(midColor, edgeColor, (radialFactor - 0.5) / 0.5);
      }
      colors[i * 3 + 0] = tempColor.r;
      colors[i * 3 + 1] = tempColor.g;
      colors[i * 3 + 2] = tempColor.b;
    }

    floorGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    floorGeom.computeVertexNormals();

    const floorMesh = new THREE.Mesh(floorGeom, this.materials.grassFloor);
    floorMesh.position.set(0, 0, -14.8);
    floorMesh.receiveShadow = true;
    this.group.add(floorMesh);
  }

  // --- Winding Muted Brook (z ≈ -7.4 to -8.6) ---
  _buildBrook() {
    const brookGroup = new THREE.Group();
    this.group.add(brookGroup);

    const points = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = -13.5 + t * 27.0;
      const z = -8.0 + Math.sin(t * Math.PI * 2.4) * 0.75;
      points.push(new THREE.Vector3(x, 0.03, z));
    }

    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeom = new THREE.TubeGeometry(curve, 44, 0.44, 10, false);
    tubeGeom.scale(1, 0.14, 1.35);
    const brookMesh = new THREE.Mesh(tubeGeom, this.materials.darkBrook);
    brookMesh.position.y = 0.015;
    brookGroup.add(brookMesh);

    // Weathered slate pebbles & bank reeds
    const pebbleGeom = new THREE.SphereGeometry(0.15, 8, 6);
    pebbleGeom.scale(1.2, 0.45, 1.0);

    for (let i = 1; i < 23; i += 2) {
      const pt = curve.getPoint(i / 24);
      const side = i % 4 === 1 ? 1 : -1;

      const pebble = new THREE.Mesh(pebbleGeom, this.materials.slateBoulder);
      pebble.position.set(pt.x + (Math.random() - 0.5) * 0.2, 0.04, pt.z + side * 0.48);
      brookGroup.add(pebble);

      // Reeds
      if (i % 4 === 3) {
        const reedGroup = new THREE.Group();
        reedGroup.position.set(pt.x + 0.15, 0, pt.z + side * 0.58);
        for (let r = 0; r < 2; r++) {
          const stalk = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.012, 0.45, 4, 6),
            this.materials.oliveMoss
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

  // --- Dense Multi-Layered Balloon Trees Extending to z = -25 and x = [-14, 14] ---
  _buildTrees() {
    // 1. Sturdy Playable Foreground & Midground Clearing Trees (6-8 trees inside clearing)
    // Allows deer to spawn hidden behind trunks and weave through them
    const clearingTrees = [
      { x: -3.8, z: -5.2, scale: 1.15, type: 'pine', isPlayable: true },
      { x: -1.4, z: -7.8, scale: 1.25, type: 'deciduous', isPlayable: true },
      { x: 1.8, z: -6.4, scale: 1.2, type: 'pine', isPlayable: true },
      { x: 3.9, z: -5.5, scale: 1.15, type: 'deciduous', isPlayable: true },
      { x: -2.6, z: -10.5, scale: 1.3, type: 'pine', isPlayable: true },
      { x: 2.5, z: -10.2, scale: 1.3, type: 'deciduous', isPlayable: true },
      { x: 0.3, z: -11.5, scale: 1.35, type: 'pine', isPlayable: true },
    ];

    // 2. Dense Deep Background Forest Layers (z = -14 to -25, x = -13 to +13)
    const backgroundTrees = [
      // Deep layer 1 (z = -23 to -25)
      { x: -12.5, z: -24.5, scale: 2.0, type: 'pine' },
      { x: -9.8, z: -25.0, scale: 2.2, type: 'pine' },
      { x: -7.2, z: -24.2, scale: 2.1, type: 'deciduous' },
      { x: -4.5, z: -25.2, scale: 2.3, type: 'pine' },
      { x: -1.8, z: -24.6, scale: 2.2, type: 'pine' },
      { x: 1.2, z: -25.0, scale: 2.3, type: 'deciduous' },
      { x: 4.0, z: -24.4, scale: 2.1, type: 'pine' },
      { x: 6.8, z: -25.1, scale: 2.2, type: 'pine' },
      { x: 9.5, z: -24.3, scale: 2.1, type: 'deciduous' },
      { x: 12.2, z: -24.8, scale: 2.0, type: 'pine' },

      // Deep layer 2 (z = -19 to -22)
      { x: -11.2, z: -21.0, scale: 1.8, type: 'pine' },
      { x: -8.5, z: -20.5, scale: 1.9, type: 'deciduous' },
      { x: -5.8, z: -21.5, scale: 1.85, type: 'pine' },
      { x: -3.0, z: -20.2, scale: 1.95, type: 'pine' },
      { x: -0.2, z: -21.2, scale: 1.8, type: 'deciduous' },
      { x: 2.8, z: -20.8, scale: 1.9, type: 'pine' },
      { x: 5.5, z: -21.4, scale: 1.85, type: 'deciduous' },
      { x: 8.2, z: -20.6, scale: 1.9, type: 'pine' },
      { x: 11.0, z: -21.2, scale: 1.8, type: 'pine' },

      // Deep layer 3 (z = -15 to -18)
      { x: -9.5, z: -17.2, scale: 1.65, type: 'pine' },
      { x: -7.0, z: -16.5, scale: 1.7, type: 'deciduous' },
      { x: -4.8, z: -17.5, scale: 1.75, type: 'pine' },
      { x: -2.2, z: -16.8, scale: 1.6, type: 'deciduous' },
      { x: 0.5, z: -17.4, scale: 1.7, type: 'pine' },
      { x: 3.2, z: -16.6, scale: 1.65, type: 'deciduous' },
      { x: 6.0, z: -17.2, scale: 1.7, type: 'pine' },
      { x: 8.5, z: -16.8, scale: 1.65, type: 'pine' },

      // Row at z = -13.5 to -15.0
      { x: -8.0, z: -14.2, scale: 1.5, type: 'pine' },
      { x: -5.6, z: -13.8, scale: 1.45, type: 'deciduous' },
      { x: -3.8, z: -14.4, scale: 1.5, type: 'pine' },
      { x: 3.8, z: -14.2, scale: 1.5, type: 'pine' },
      { x: 5.8, z: -13.9, scale: 1.45, type: 'deciduous' },
      { x: 8.2, z: -14.3, scale: 1.5, type: 'pine' },
    ];

    // 3. Dense Left Flank Forest Wall (x = -6.5 to -13.5, z = -3.0 to -14.0)
    const leftFlankTrees = [
      { x: -12.5, z: -11.5, scale: 1.6, type: 'pine' },
      { x: -10.5, z: -10.0, scale: 1.5, type: 'deciduous' },
      { x: -12.2, z: -8.2, scale: 1.55, type: 'pine' },
      { x: -10.2, z: -6.5, scale: 1.45, type: 'deciduous' },
      { x: -11.8, z: -4.8, scale: 1.5, type: 'pine' },
      { x: -9.8, z: -3.2, scale: 1.4, type: 'deciduous' },

      // Inner flank row
      { x: -8.2, z: -12.0, scale: 1.4, type: 'deciduous' },
      { x: -7.0, z: -10.2, scale: 1.35, type: 'pine' },
      { x: -8.0, z: -8.5, scale: 1.4, type: 'pine' },
      { x: -6.8, z: -6.8, scale: 1.3, type: 'deciduous' },
      { x: -7.8, z: -5.2, scale: 1.35, type: 'pine' },
      { x: -6.7, z: -3.6, scale: 1.25, type: 'deciduous' },
    ];

    // 4. Dense Right Flank Forest Wall (x = +6.5 to +13.5, z = -3.0 to -14.0)
    const rightFlankTrees = [
      { x: 12.5, z: -11.5, scale: 1.6, type: 'pine' },
      { x: 10.5, z: -10.0, scale: 1.5, type: 'deciduous' },
      { x: 12.2, z: -8.2, scale: 1.55, type: 'pine' },
      { x: 10.2, z: -6.5, scale: 1.45, type: 'deciduous' },
      { x: 11.8, z: -4.8, scale: 1.5, type: 'pine' },
      { x: 9.8, z: -3.2, scale: 1.4, type: 'deciduous' },

      // Inner flank row
      { x: 8.2, z: -12.0, scale: 1.4, type: 'deciduous' },
      { x: 7.0, z: -10.2, scale: 1.35, type: 'pine' },
      { x: 8.0, z: -8.5, scale: 1.4, type: 'pine' },
      { x: 6.8, z: -6.8, scale: 1.3, type: 'deciduous' },
      { x: 7.8, z: -5.2, scale: 1.35, type: 'pine' },
      { x: 6.7, z: -3.6, scale: 1.25, type: 'deciduous' },
    ];

    const allTrees = [
      ...clearingTrees,
      ...backgroundTrees,
      ...leftFlankTrees,
      ...rightFlankTrees,
    ];

    allTrees.forEach((tp) => {
      const tree =
        tp.type === 'deciduous'
          ? this._createBalloonDeciduousTree(tp.scale)
          : this._createBalloonPineTree(tp.scale);
      tree.position.set(tp.x, 0, tp.z);
      this.group.add(tree);

      // Register collision obstacle
      const collRadius = 0.55 * tp.scale;
      this.obstacles.push({ x: tp.x, z: tp.z, radius: collRadius });

      // If clearing or flank tree, register a spawn spot behind it
      if (tp.isPlayable || Math.abs(tp.x) <= 7.2) {
        this.treeSpawnSpots.push({
          x: tp.x,
          z: tp.z - collRadius - 0.4,
        });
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
      { y: 1.1, radius: 0.9, balloons: 8, mat: this.materials.deepPine, bRadius: 0.16 },
      { y: 1.6, radius: 0.72, balloons: 7, mat: this.materials.spruce, bRadius: 0.14 },
      { y: 2.1, radius: 0.55, balloons: 6, mat: this.materials.oliveMoss, bRadius: 0.13 },
      { y: 2.55, radius: 0.38, balloons: 5, mat: this.materials.mutedSage, bRadius: 0.11 },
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
        branch.position.set(Math.cos(angle) * 0.18, -0.05, Math.sin(angle) * 0.18);
        tierGroup.add(branch);
      }
    });

    // Top crown balloon
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.45, 8), this.materials.mutedSage);
    crown.position.y = 2.9;
    treeGroup.add(crown);

    return treeGroup;
  }

  _createBalloonDeciduousTree(scale = 1.0) {
    const treeGroup = new THREE.Group();
    treeGroup.scale.setScalar(scale);

    // Trunk
    const segHeight = 0.55;
    for (let i = 0; i < 3; i++) {
      const pinch = new THREE.Mesh(this.geometries.pinchSphere, this.materials.darkCedar);
      pinch.position.y = i * segHeight;
      treeGroup.add(pinch);

      const segment = new THREE.Mesh(this.geometries.trunkSeg, this.materials.darkCedar);
      segment.position.y = i * segHeight + segHeight * 0.5;
      treeGroup.add(segment);
    }

    // Branch boughs
    const boughGeom = new THREE.CapsuleGeometry(0.08, 0.4, 6, 8);
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2;
      const bough = new THREE.Mesh(boughGeom, this.materials.darkCedar);
      bough.position.set(Math.cos(ang) * 0.18, 1.6, Math.sin(ang) * 0.18);
      bough.rotation.z = Math.PI / 3;
      bough.rotation.y = ang;
      treeGroup.add(bough);
    }

    // Muted woodland canopy puffs (deep pine, spruce, olive moss, russet)
    const mats = [
      this.materials.spruce,
      this.materials.oliveMoss,
      this.materials.mutedSage,
      this.materials.russetFern,
      this.materials.ochreFoliage,
    ];

    const puffs = [
      { x: 0, y: 2.15, z: 0, r: 0.65 },
      { x: 0.38, y: 2.05, z: 0.22, r: 0.52 },
      { x: -0.38, y: 2.05, z: -0.22, r: 0.52 },
      { x: 0.25, y: 2.25, z: -0.32, r: 0.48 },
      { x: -0.28, y: 2.25, z: 0.32, r: 0.48 },
      { x: 0, y: 2.55, z: 0, r: 0.42 },
    ];

    puffs.forEach((p, idx) => {
      const puff = new THREE.Mesh(this.geometries.bushSphere, mats[idx % mats.length]);
      puff.scale.setScalar(p.r);
      puff.position.set(p.x, p.y, p.z);
      treeGroup.add(puff);
    });

    return treeGroup;
  }

  // --- Mid-Ground Cover Islands (Slate Boulders, Ferns & Bushes) ---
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

      // Weathered slate boulder
      const rock = new THREE.Mesh(this.geometries.bushSphere, this.materials.slateBoulder);
      rock.scale.set(0.42, 0.28, 0.36);
      rock.position.set(-0.1, 0.16, 0);
      islandGroup.add(rock);

      // Low muted bush cluster beside boulder
      const bush = this._createBalloonBush(0.48);
      bush.position.set(0.24, 0.14, 0.08);
      islandGroup.add(bush);

      // Muted russet & sage ferns
      const fern = this._createBalloonFern(0.85);
      fern.position.set(-0.22, 0, 0.22);
      islandGroup.add(fern);
      this.swayingItems.push({ mesh: fern, phase: idx * 1.1, amp: 0.04 });

      this.group.add(islandGroup);

      this.obstacles.push({ x: isl.x, z: isl.z, radius: isl.radius });
      this.popUpSpots.push({ x: isl.x, z: isl.z - 0.55 });
    });
  }

  _createBalloonBush(radius = 0.8) {
    const bushGroup = new THREE.Group();
    const colors = [
      this.materials.deepPine,
      this.materials.spruce,
      this.materials.oliveMoss,
      this.materials.mutedSage,
    ];

    const count = 7;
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
        i % 2 === 0 ? this.materials.oliveMoss : this.materials.russetFern
      );
      frond.position.set(Math.cos(angle) * 0.16, 0.16, Math.sin(angle) * 0.16);
      frond.rotation.y = -angle;
      frond.rotation.z = -0.85;
      fernGroup.add(frond);
    }
    return fernGroup;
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

      // Muted bracket fungus
      const fungusGeom = new THREE.SphereGeometry(0.08, 8, 6);
      fungusGeom.scale(1.2, 0.3, 1.0);
      const fungus1 = new THREE.Mesh(fungusGeom, this.materials.ochreFoliage);
      fungus1.position.set(0.3, 0.08, 0.15);
      logGroup.add(fungus1);

      this.group.add(logGroup);

      this.obstacles.push({ x: lp.x, z: lp.z, radius: 0.7 });
      this.popUpSpots.push({ x: lp.x, z: lp.z - 0.35 });
    });
  }

  // --- Subtle Pale Woodland Wildflowers & Grass Tufts ---
  _buildGrassTuftsAndFlowers() {
    const flowerMats = [
      this.materials.wildflowerCream,
      this.materials.wildflowerPaleBlue,
      this.materials.wildflowerMutedGold,
    ];

    for (let i = 0; i < 70; i++) {
      const x = (Math.random() - 0.5) * 12.0;
      const z = -2.4 - Math.random() * 10.5;

      const tuftGroup = new THREE.Group();
      tuftGroup.position.set(x, 0, z);

      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(this.geometries.bladeCone, this.materials.oliveMoss);
        blade.scale.y = 0.8 + Math.random() * 0.5;
        blade.rotation.z = (b - 1) * 0.35 + (Math.random() - 0.5) * 0.1;
        blade.rotation.y = Math.random() * Math.PI;
        blade.position.y = 0.09;
        tuftGroup.add(blade);
      }

      // 30% chance for subtle pale woodland wildflower
      if (Math.random() < 0.3) {
        const fMat = flowerMats[Math.floor(Math.random() * flowerMats.length)];
        const flowerGroup = new THREE.Group();
        flowerGroup.position.y = 0.22;

        const center = new THREE.Mesh(this.geometries.petalSphere, this.materials.wildflowerMutedGold);
        center.scale.setScalar(0.7);
        flowerGroup.add(center);

        for (let p = 0; p < 4; p++) {
          const ang = (p / 4) * Math.PI * 2;
          const petal = new THREE.Mesh(this.geometries.petalSphere, fMat);
          petal.position.set(Math.cos(ang) * 0.034, 0, Math.sin(ang) * 0.034);
          flowerGroup.add(petal);
        }

        tuftGroup.add(flowerGroup);
        this.swayingItems.push({ mesh: tuftGroup, phase: i * 0.4, amp: 0.04 });
      }

      this.group.add(tuftGroup);
    }
  }

  // --- Subtle Woodland Spore Wisps (Muted gentle drifting) ---
  _buildWoodlandWisps() {
    const wispGeom = new THREE.SphereGeometry(0.02, 6, 6);
    for (let i = 0; i < 18; i++) {
      const mesh = new THREE.Mesh(wispGeom, this.materials.sporeGlow);
      const basePos = new THREE.Vector3(
        (Math.random() - 0.5) * 12.0,
        0.3 + Math.random() * 2.2,
        -2.8 - Math.random() * 11.0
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

  // --- Dusk Sky Dome (VR & Desktop modes only, hidden in AR) ---
  _buildDuskSky() {
    const skyGeom = new THREE.SphereGeometry(45, 28, 20);
    skyGeom.scale(-1, 1, 1);

    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#101620');
    grad.addColorStop(0.4, '#1b2a28');
    grad.addColorStop(0.7, '#35483f');
    grad.addColorStop(0.9, '#526158');
    grad.addColorStop(1.0, '#7b8a82');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 256);

    const skyTex = new THREE.CanvasTexture(canvas);
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, depthWrite: false });
    this.skyMesh = new THREE.Mesh(skyGeom, skyMat);
    this.skyGroup.add(this.skyMesh);

    const starCount = 120;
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
    const starMat = new THREE.PointsMaterial({
      color: 0xf1f2eb,
      size: 0.15,
      transparent: true,
      opacity: 0.75,
    });
    this.starPoints = new THREE.Points(starGeom, starMat);
    this.skyGroup.add(this.starPoints);
  }

  update(elapsedTime) {
    for (let i = 0; i < this.swayingItems.length; i++) {
      const item = this.swayingItems[i];
      item.mesh.rotation.z = Math.sin(elapsedTime * 1.3 + item.phase) * item.amp;
    }

    for (let i = 0; i < this.wisps.length; i++) {
      const w = this.wisps[i];
      const t = elapsedTime * w.speed + w.phase;
      w.mesh.position.x = w.basePos.x + Math.sin(t) * w.ampX;
      w.mesh.position.y = w.basePos.y + Math.sin(t * 1.2) * w.ampY;
      w.mesh.position.z = w.basePos.z + Math.cos(t * 0.7) * w.ampX;
    }
  }

  setARMode(isAR) {
    // In AR passthrough mode, hide ONLY the full outer sky dome.
    // The opaque curved woodland portal cyclorama and canopy cap (portalGroup) remain 100% visible
    // so user's real walls never bleed through between trees, while z > -1.6 stays passthrough!
    this.skyGroup.visible = !isAR;
  }
}
