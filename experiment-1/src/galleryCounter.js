import * as THREE from 'three';

// Safe roundRect polyfill for canvas context
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
    this.rect(x, y, w, h);
  };
}

// Carnival Shooting Gallery Counter & Arched Frame at z = -1.6
// Separates the player's real room (z > -1.5) from the virtual balloon forest (z < -1.6).

export class GalleryCounter {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.set(0, 0, -1.6);
    this.scene.add(this.group);

    this.lights = []; // animated marquee bulbs

    // Materials
    this.woodDark = new THREE.MeshStandardMaterial({
      color: 0x3d2314, // dark walnut
      roughness: 0.45,
      metalness: 0.1,
    });

    this.woodPolished = new THREE.MeshStandardMaterial({
      color: 0x5c3317, // rich mahogany
      roughness: 0.25,
      metalness: 0.15,
    });

    this.brassGold = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.25,
      metalness: 0.85,
    });

    this.panelRed = new THREE.MeshStandardMaterial({
      color: 0x991b1b, // carnival ruby
      roughness: 0.4,
    });

    this.panelCream = new THREE.MeshStandardMaterial({
      color: 0xfef3c7, // warm carnival cream
      roughness: 0.4,
    });

    this._buildCounter();
    this._buildPillarsAndArch();
    this._buildMarqueeSign();
    this._buildTableProps();
    this._buildBuntingGarland();
  }

  // --- Waist-High Counter Shelf ---
  _buildCounter() {
    const counterWidth = 7.2;
    const counterHeight = 1.05;
    const counterDepth = 0.45;

    // 1. Polished Countertop Surface
    const topGeom = new THREE.BoxGeometry(counterWidth, 0.08, counterDepth);
    const topMesh = new THREE.Mesh(topGeom, this.woodPolished);
    topMesh.position.set(0, counterHeight, 0);
    topMesh.receiveShadow = true;
    this.group.add(topMesh);

    // Brass front and side bevel trims
    const trimGeom = new THREE.BoxGeometry(counterWidth + 0.04, 0.025, 0.03);
    const trimFront = new THREE.Mesh(trimGeom, this.brassGold);
    trimFront.position.set(0, counterHeight + 0.03, counterDepth * 0.5 + 0.01);
    this.group.add(trimFront);

    // 2. Front Apron / Striped Carnival Skirt (facing player)
    const skirtGeom = new THREE.BoxGeometry(counterWidth, counterHeight, 0.08);
    const skirtBase = new THREE.Mesh(skirtGeom, this.woodDark);
    skirtBase.position.set(0, counterHeight * 0.5, counterDepth * 0.5 - 0.04);
    this.group.add(skirtBase);

    // Vertical striped slats (alternating carnival red and cream)
    const slatCount = 24;
    const slatWidth = (counterWidth - 0.2) / slatCount;
    for (let i = 0; i < slatCount; i++) {
      const isRed = i % 2 === 0;
      const slatGeom = new THREE.BoxGeometry(slatWidth * 0.88, counterHeight - 0.16, 0.02);
      const slat = new THREE.Mesh(slatGeom, isRed ? this.panelRed : this.panelCream);
      const x = -counterWidth * 0.5 + 0.1 + (i + 0.5) * slatWidth;
      slat.position.set(x, counterHeight * 0.5, counterDepth * 0.5 + 0.005);
      this.group.add(slat);
    }

    // Brass kickplate along bottom
    const kickGeom = new THREE.BoxGeometry(counterWidth, 0.08, 0.04);
    const kickMesh = new THREE.Mesh(kickGeom, this.brassGold);
    kickMesh.position.set(0, 0.04, counterDepth * 0.5);
    this.group.add(kickMesh);
  }

  // --- Side Pillars & Overhead Arch ---
  _buildPillarsAndArch() {
    const pillarX = 3.4;
    const pillarHeight = 2.85;

    // Left and Right Fluted Pillars
    [-1, 1].forEach((side) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(side * pillarX, 0, 0);
      this.group.add(pGroup);

      // Base Pedestal
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.38), this.woodDark);
      base.position.y = 0.11;
      pGroup.add(base);

      const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), this.brassGold);
      baseTrim.position.y = 0.22;
      pGroup.add(baseTrim);

      // Column Shaft
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, pillarHeight - 0.5, 16), this.woodPolished);
      shaft.position.y = (pillarHeight - 0.5) * 0.5 + 0.22;
      pGroup.add(shaft);

      // Brass Rings around column
      [0.8, 1.6, 2.3].forEach((yRing) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.02, 8, 24), this.brassGold);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = yRing;
        pGroup.add(ring);
      });

      // Capital / Finial
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.36), this.woodDark);
      cap.position.y = pillarHeight - 0.15;
      pGroup.add(cap);

      const goldBall = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), this.brassGold);
      goldBall.position.y = pillarHeight + 0.06;
      pGroup.add(goldBall);
    });

    // Overhead Curved Arch Header
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-pillarX, pillarHeight - 0.2, 0),
      new THREE.Vector3(-pillarX * 0.5, pillarHeight + 0.35, 0),
      new THREE.Vector3(0, pillarHeight + 0.55, 0),
      new THREE.Vector3(pillarX * 0.5, pillarHeight + 0.35, 0),
      new THREE.Vector3(pillarX, pillarHeight - 0.2, 0),
    ]);

    const archGeom = new THREE.TubeGeometry(archCurve, 32, 0.14, 12, false);
    const archMesh = new THREE.Mesh(archGeom, this.woodDark);
    this.group.add(archMesh);

    // Decorative inner brass trim curve
    const innerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-pillarX + 0.15, pillarHeight - 0.32, 0.06),
      new THREE.Vector3(-pillarX * 0.5, pillarHeight + 0.22, 0.06),
      new THREE.Vector3(0, pillarHeight + 0.42, 0.06),
      new THREE.Vector3(pillarX * 0.5, pillarHeight + 0.22, 0.06),
      new THREE.Vector3(pillarX - 0.15, pillarHeight - 0.32, 0.06),
    ]);
    const innerTrim = new THREE.Mesh(new THREE.TubeGeometry(innerCurve, 32, 0.035, 8, false), this.brassGold);
    this.group.add(innerTrim);

    // Cabochon Carnival Lights along the arch
    const lightColors = [0xf59e0b, 0xef4444, 0x06b6d4, 0x10b981];
    const bulbCount = 21;
    for (let i = 0; i < bulbCount; i++) {
      const t = i / (bulbCount - 1);
      const pt = archCurve.getPoint(t);

      const col = lightColors[i % lightColors.length];
      const bulbMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      });

      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), bulbMat);
      bulb.position.set(pt.x, pt.y, pt.z + 0.12);
      this.group.add(bulb);

      this.lights.push({
        mesh: bulb,
        baseColor: new THREE.Color(col),
        phase: i * 0.35,
      });
    }

    // Scoreboard hanging brass chains at center
    [-0.9, 0.9].forEach((chainX) => {
      const chainGeom = new THREE.CylinderGeometry(0.012, 0.012, 0.85, 8);
      const chain = new THREE.Mesh(chainGeom, this.brassGold);
      chain.position.set(chainX, pillarHeight + 0.1, 0);
      this.group.add(chain);
    });
  }

  // --- Illuminated Carnival Marquee Title Sign ---
  _buildMarqueeSign() {
    // Sign canvas with high-contrast carnival typography
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Outer carnival marquee border
    ctx.fillStyle = '#2a1208';
    ctx.roundRect(10, 10, 1004, 236, 28);
    ctx.fill();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 12;
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.roundRect(24, 24, 976, 208, 18);
    ctx.stroke();

    // Stylized Title
    ctx.font = '900 68px "Impact", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Drop shadow
    ctx.fillStyle = '#000000';
    ctx.fillText('BALLOON BUCK GALLERY', 512 + 4, 128 + 4);

    // Gold neon gradient text
    const grad = ctx.createLinearGradient(0, 50, 0, 190);
    grad.addColorStop(0.0, '#fffbeb');
    grad.addColorStop(0.4, '#fbbf24');
    grad.addColorStop(1.0, '#d97706');

    ctx.fillStyle = grad;
    ctx.fillText('BALLOON BUCK GALLERY', 512, 128);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;

    const signMat = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.3,
      metalness: 0.1,
    });

    const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.72), signMat);
    signMesh.position.set(0, 3.52, 0.05);
    this.group.add(signMesh);
  }

  // --- Carnival Bunting Garland ---
  _buildBuntingGarland() {
    // Scalloped festive carnival bunting swags under the counter arch
    const flagColors = [
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 }), // Red
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.5 }), // Yellow
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 }), // Blue
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 }), // Green
    ];

    const flagCount = 18;
    const span = 4.8;
    for (let i = 0; i < flagCount; i++) {
      const t = i / (flagCount - 1);
      const x = -span * 0.5 + t * span;
      // Catenary sag curve
      const sag = Math.sin(t * Math.PI) * 0.28;
      const y = 2.85 - sag;

      // Triangular pennant
      const flagGeom = new THREE.BufferGeometry();
      const hw = 0.11;
      const vertices = new Float32Array([
        -hw, 0, 0,
        hw, 0, 0,
        0, -0.22, 0,
      ]);
      flagGeom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
      flagGeom.computeVertexNormals();

      const mat = flagColors[i % flagColors.length];
      const flag = new THREE.Mesh(flagGeom, mat);
      flag.position.set(x, y, 0.02);
      this.group.add(flag);
    }
  }

  // --- Tabletop Props on Counter ---
  _buildTableProps() {
    // 1. Vintage Wooden Ammo Crate ("ACME CORK DARTS")
    const crateGroup = new THREE.Group();
    crateGroup.position.set(-1.8, 1.14, 0.04);
    this.group.add(crateGroup);

    const boxMesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.22), this.woodDark);
    crateGroup.add(boxMesh);

    // Brass corner braces
    const braceMat = this.brassGold;
    [-1, 1].forEach((bx) => {
      [-1, 1].forEach((bz) => {
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.125, 0.04), braceMat);
        brace.position.set(bx * 0.16, 0, bz * 0.1);
        crateGroup.add(brace);
      });
    });

    // Cork bullets inside crate
    const corkMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.8 });
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.05, 8), corkMat);
        cork.position.set(-0.09 + c * 0.06, 0.06, -0.04 + r * 0.08);
        crateGroup.add(cork);
      }
    }

    // 2. Carnival Brass Reception Bell with striker
    const bellGroup = new THREE.Group();
    bellGroup.position.set(1.9, 1.12, 0.04);
    this.group.add(bellGroup);

    const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.025, 16), this.woodDark);
    bellGroup.add(bellBase);

    const bellDome = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), this.brassGold);
    bellDome.position.y = 0.02;
    bellGroup.add(bellDome);

    const bellStriker = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.04, 8), this.brassGold);
    bellStriker.position.y = 0.085;
    bellGroup.add(bellStriker);

    const bellButton = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), this.brassGold);
    bellButton.position.y = 0.105;
    bellGroup.add(bellButton);
  }

  update(time) {
    // Animate carnival cabochon marquee lights with pulsing shimmer chase
    this.lights.forEach((bulb) => {
      const pulse = Math.sin(time * 4.0 + bulb.phase) * 0.5 + 0.5;
      bulb.mesh.material.emissiveIntensity = 0.4 + pulse * 1.1;
    });
  }
}
