import * as THREE from 'three';

// Procedural Balloon Forest:
// Pine trees, bushes, mushrooms, fallen logs, grass tufts, clearing floor, and dusk sky dome.

export class BalloonForest {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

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
        color: 0x245a43,
        roughness: 0.65,
        metalness: 0.05,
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
    };

    this.skyGroup = new THREE.Group();
    this.group.add(this.skyGroup);

    this._buildFloor();
    this._buildTrees();
    this._buildBushes();
    this._buildMushrooms();
    this._buildLogs();
    this._buildGrassTuftsAndFlowers();
    this._buildDuskSky();
  }

  // --- Clearing Floor ---
  _buildFloor() {
    // Ground plane spanning x = -8 to +8, z = -1.6 to -16.0
    // Ground origin at z = -8.8, depth = 14.4
    const floorGeom = new THREE.PlaneGeometry(16, 14.4, 32, 28);
    floorGeom.rotateX(-Math.PI / 2);

    // Apply gentle undulating hills towards boundaries
    const pos = floorGeom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      // Edge elevation mounds
      const edgeDistX = Math.abs(x) / 8.0;
      const edgeDistZ = (z + 1.6) / -14.4; // 0 near counter, 1 far back

      let y = Math.sin(x * 0.8) * Math.cos(z * 0.6) * 0.06;
      if (edgeDistX > 0.65) {
        y += Math.pow((edgeDistX - 0.65) / 0.35, 2) * 0.45;
      }
      if (edgeDistZ > 0.75) {
        y += Math.pow((edgeDistZ - 0.75) / 0.25, 2) * 0.6;
      }

      pos.setY(i, y);
    }
    floorGeom.computeVertexNormals();

    const floorMesh = new THREE.Mesh(floorGeom, this.materials.grassFloor);
    floorMesh.position.set(0, 0, -8.8);
    floorMesh.receiveShadow = true;
    this.group.add(floorMesh);
  }

  // --- Balloon Pine Trees ---
  _buildTrees() {
    const treePositions = [
      // Far back tree line
      { x: -6.5, z: -14.0, scale: 1.3 },
      { x: -4.8, z: -14.2, scale: 1.45 },
      { x: -3.0, z: -13.8, scale: 1.25 },
      { x: -1.2, z: -14.5, scale: 1.5 },
      { x: 0.8, z: -14.2, scale: 1.35 },
      { x: 2.8, z: -14.0, scale: 1.4 },
      { x: 4.8, z: -14.4, scale: 1.5 },
      { x: 6.6, z: -13.9, scale: 1.3 },

      // Mid-distance back layer
      { x: -5.8, z: -12.2, scale: 1.2 },
      { x: -3.8, z: -12.5, scale: 1.35 },
      { x: 3.5, z: -12.4, scale: 1.3 },
      { x: 5.9, z: -12.1, scale: 1.25 },

      // Left Flank
      { x: -6.8, z: -10.5, scale: 1.2 },
      { x: -6.2, z: -8.8, scale: 1.15 },
      { x: -6.9, z: -6.8, scale: 1.25 },
      { x: -6.0, z: -4.8, scale: 1.1 },
      { x: -6.8, z: -3.2, scale: 1.15 },

      // Right Flank
      { x: 6.8, z: -10.5, scale: 1.2 },
      { x: 6.1, z: -8.5, scale: 1.15 },
      { x: 6.9, z: -6.6, scale: 1.25 },
      { x: 6.2, z: -4.6, scale: 1.1 },
      { x: 6.8, z: -3.2, scale: 1.15 },
    ];

    treePositions.forEach((tp) => {
      const tree = this._createBalloonPineTree(tp.scale);
      tree.position.set(tp.x, 0, tp.z);
      this.group.add(tree);
    });
  }

  _createBalloonPineTree(scale = 1.0) {
    const treeGroup = new THREE.Group();
    treeGroup.scale.setScalar(scale);

    // 1. Trunk: 3 stacked brown balloon segments with pinch twists
    const trunkSegments = 3;
    const segHeight = 0.5;
    for (let i = 0; i < trunkSegments; i++) {
      const pinch = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), this.materials.trunk);
      pinch.position.y = i * segHeight;
      treeGroup.add(pinch);

      const segment = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.32, 8, 10), this.materials.trunk);
      segment.position.y = i * segHeight + segHeight * 0.5;
      treeGroup.add(segment);
    }

    // 2. Foliage Tiers: 4 tiers of clustered green balloon branches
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

      // Center core bubble
      const core = new THREE.Mesh(new THREE.SphereGeometry(tier.bRadius * 1.2, 10, 10), tier.mat);
      tierGroup.add(core);

      // Radial sausage balloons radiating outward and sloping down
      for (let i = 0; i < tier.balloons; i++) {
        const angle = (i / tier.balloons) * Math.PI * 2;
        const branch = new THREE.Mesh(
          new THREE.CapsuleGeometry(tier.bRadius, tier.radius * 0.7, 8, 10),
          tier.mat
        );
        branch.rotation.z = Math.PI / 2 + 0.35; // slope down
        branch.rotation.y = angle;
        branch.position.x = Math.cos(angle) * (tier.radius * 0.45);
        branch.position.z = Math.sin(angle) * (tier.radius * 0.45);
        tierGroup.add(branch);
      }
    });

    // Top tip balloon
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 12), this.materials.limeGreen);
    tip.position.y = 2.95;
    treeGroup.add(tip);

    return treeGroup;
  }

  // --- Balloon Bushes ---
  _buildBushes() {
    const bushPositions = [
      { x: -4.5, z: -5.5, r: 0.75 },
      { x: -5.2, z: -8.0, r: 0.9 },
      { x: -3.8, z: -10.8, r: 0.8 },
      { x: 4.2, z: -5.8, r: 0.8 },
      { x: 5.4, z: -8.2, r: 0.95 },
      { x: 3.8, z: -10.5, r: 0.85 },
      { x: -1.8, z: -12.0, r: 0.9 },
      { x: 1.5, z: -12.2, r: 0.85 },
    ];

    bushPositions.forEach((bp) => {
      const bush = this._createBalloonBush(bp.r);
      bush.position.set(bp.x, 0.25, bp.z);
      this.group.add(bush);
    });
  }

  _createBalloonBush(radius = 0.8) {
    const bushGroup = new THREE.Group();
    const colors = [this.materials.darkGreen, this.materials.midGreen, this.materials.lightGreen, this.materials.limeGreen];

    const count = 7 + Math.floor(Math.random() * 4);
    for (let i = 0; i < count; i++) {
      const col = colors[Math.floor(Math.random() * colors.length)];
      const sphereR = (radius * 0.35) + Math.random() * (radius * 0.25);
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(sphereR, 10, 10), col);

      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const dist = Math.random() * (radius * 0.5);
      mesh.position.set(
        Math.cos(angle) * dist,
        Math.random() * (radius * 0.4),
        Math.sin(angle) * dist
      );
      bushGroup.add(mesh);
    }

    return bushGroup;
  }

  // --- Balloon Mushrooms ---
  _buildMushrooms() {
    const mushroomPositions = [
      { x: -2.8, z: -4.2, count: 3, isRed: true },
      { x: -3.5, z: -7.5, count: 2, isRed: false },
      { x: 2.6, z: -4.5, count: 3, isRed: true },
      { x: 3.2, z: -8.0, count: 2, isRed: false },
      { x: -0.8, z: -9.5, count: 3, isRed: true },
      { x: 1.2, z: -10.2, count: 2, isRed: true },
    ];

    mushroomPositions.forEach((mp) => {
      const patch = new THREE.Group();
      patch.position.set(mp.x, 0, mp.z);

      for (let i = 0; i < mp.count; i++) {
        const scale = 0.6 + Math.random() * 0.5;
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

    // Stalk
    const stalkGeom = new THREE.CapsuleGeometry(0.06, 0.24, 8, 10);
    const stalk = new THREE.Mesh(stalkGeom, this.materials.mushroomStem);
    stalk.position.y = 0.16;
    group.add(stalk);

    // Cap
    const capMat = isRed ? this.materials.mushroomRed : this.materials.mushroomYellow;
    const capGeom = new THREE.SphereGeometry(0.18, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const cap = new THREE.Mesh(capGeom, capMat);
    cap.position.y = 0.28;
    group.add(cap);

    // White polka-dot pinch twists on cap
    const dotGeom = new THREE.SphereGeometry(0.026, 8, 8);
    const dotCoords = [
      { x: 0, y: 0.16, z: 0 },
      { x: 0.1, y: 0.1, z: 0.08 },
      { x: -0.11, y: 0.1, z: -0.06 },
      { x: 0.07, y: 0.11, z: -0.1 },
      { x: -0.08, y: 0.1, z: 0.1 },
    ];

    dotCoords.forEach((dc) => {
      const dot = new THREE.Mesh(dotGeom, this.materials.mushroomStem);
      dot.position.set(dc.x, 0.28 + dc.y, dc.z);
      group.add(dot);
    });

    return group;
  }

  // --- Balloon Fallen Logs ---
  _buildLogs() {
    const logs = [
      { x: -3.0, z: -6.5, rotY: 0.4, length: 1.8 },
      { x: 2.8, z: -7.2, rotY: -0.35, length: 2.1 },
      { x: -0.5, z: -11.0, rotY: 0.8, length: 2.4 },
    ];

    logs.forEach((lp) => {
      const logGroup = new THREE.Group();
      logGroup.position.set(lp.x, 0.14, lp.z);
      logGroup.rotation.y = lp.rotY;

      // Curved balloon cylinder
      const geom = new THREE.CapsuleGeometry(0.16, lp.length, 10, 16);
      geom.rotateZ(Math.PI / 2);
      const logMesh = new THREE.Mesh(geom, this.materials.logBrown);
      logGroup.add(logMesh);

      // Bracket fungus growing on log
      const fungusGeom = new THREE.SphereGeometry(0.08, 8, 8);
      fungusGeom.scale(1.2, 0.3, 1.0);
      const fungus1 = new THREE.Mesh(fungusGeom, this.materials.mushroomYellow);
      fungus1.position.set(0.3, 0.08, 0.15);
      logGroup.add(fungus1);

      const fungus2 = new THREE.Mesh(fungusGeom, this.materials.mushroomYellow);
      fungus2.position.set(-0.4, 0.06, -0.14);
      logGroup.add(fungus2);

      this.group.add(logGroup);
    });
  }

  // --- Balloon Grass Tufts & Wildflowers ---
  _buildGrassTuftsAndFlowers() {
    const flowerMats = [this.materials.flowerPink, this.materials.flowerYellow, this.materials.flowerPurple];

    for (let i = 0; i < 40; i++) {
      const x = (Math.random() - 0.5) * 12.0;
      const z = -2.5 - Math.random() * 9.5;

      const tuftGroup = new THREE.Group();
      tuftGroup.position.set(x, 0, z);

      // 3 balloon grass blades fanning out
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(
          new THREE.ConeGeometry(0.025, 0.18 + Math.random() * 0.12, 6),
          this.materials.lightGreen
        );
        blade.rotation.z = (b - 1) * 0.35 + (Math.random() - 0.5) * 0.1;
        blade.rotation.y = Math.random() * Math.PI;
        blade.position.y = 0.09;
        tuftGroup.add(blade);
      }

      // 35% chance to have a cute mini balloon flower blossom
      if (Math.random() < 0.35) {
        const fMat = flowerMats[Math.floor(Math.random() * flowerMats.length)];
        const blossom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), fMat);
        blossom.position.y = 0.22;
        tuftGroup.add(blossom);
      }

      this.group.add(tuftGroup);
    }
  }

  // --- Cozy Dusk Sky (for VR & Desktop modes) ---
  _buildDuskSky() {
    // Sky Dome with twilight colors
    const skyGeom = new THREE.SphereGeometry(45, 32, 24);
    // Invert geometry so it renders on inside
    skyGeom.scale(-1, 1, 1);

    // Procedural gradient canvas
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#0c102b'); // deep twilight zenith
    grad.addColorStop(0.35, '#1e1b4b'); // dusk indigo
    grad.addColorStop(0.65, '#581c87'); // purple twilight
    grad.addColorStop(0.82, '#b45309'); // sunset amber
    grad.addColorStop(0.92, '#ea580c'); // sunset orange
    grad.addColorStop(1.0, '#f97316'); // horizon glow

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 256);

    const skyTex = new THREE.CanvasTexture(canvas);
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, depthWrite: false });
    this.skyMesh = new THREE.Mesh(skyGeom, skyMat);
    this.skyGroup.add(this.skyMesh);

    // Subtle twinkling dusk stars in the upper dome
    const starCount = 180;
    const starGeom = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random() * 0.45; // top hemisphere
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 42;

      starPos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }

    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.8 });
    this.starPoints = new THREE.Points(starGeom, starMat);
    this.skyGroup.add(this.starPoints);
  }

  setARMode(isAR) {
    // In AR passthrough mode, hide the sky dome so the user's real room surrounds the gallery!
    this.skyGroup.visible = !isAR;
  }
}
