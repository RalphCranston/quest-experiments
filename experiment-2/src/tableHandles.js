import * as THREE from 'three';

/**
 * Four ergonomic 3D grab handles mounted along the South, East, North, and West
 * perimeter sides of the tabletop map (outside the glowing orientation bars).
 * Players can grab opposing sides with two hands (or controller grips / desktop drag)
 * to move, rotate, and resize the tabletop map naturally.
 */
export class TableHandles {
  constructor(trackRoot, tableW, tableD) {
    this.trackRoot = trackRoot;
    this.tableW = tableW;
    this.tableD = tableD;

    this.group = new THREE.Group();
    this.trackRoot.add(this.group);

    this.handles = [];
    this._hitBoxes = [];
    this._localPos = new THREE.Vector3();
    this._segTmp = new THREE.Vector3();

    this._buildHandles();
  }

  _buildHandles() {
    const halfW = this.tableW * 0.5 + 0.048;
    const halfD = this.tableD * 0.5 + 0.048;
    const yHandle = 0.016;
    const lenNS = 0.36;
    const lenEW = 0.30;

    const placements = [
      { side: 0, x: 0, z: halfD, rotY: 0, len: lenNS },             // South (+Z)
      { side: 1, x: halfW, z: 0, rotY: Math.PI / 2, len: lenEW },   // East (+X)
      { side: 2, x: 0, z: -halfD, rotY: Math.PI, len: lenNS },      // North (-Z)
      { side: 3, x: -halfW, z: 0, rotY: -Math.PI / 2, len: lenEW }, // West (-X)
    ];

    const bodyMatBase = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.45,
    });
    const bracketMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.45,
      metalness: 0.4,
    });
    const collarMatBase = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.28,
      metalness: 0.55,
    });
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    for (const p of placements) {
      const sideGroup = new THREE.Group();
      sideGroup.position.set(p.x, yHandle, p.z);
      sideGroup.rotation.y = p.rotY;
      this.group.add(sideGroup);

      // Sculpted horizontal cylindrical grip bar
      const barGeo = new THREE.CylinderGeometry(0.009, 0.009, p.len, 14);
      barGeo.rotateZ(Math.PI / 2);
      const barMesh = new THREE.Mesh(barGeo, bodyMatBase);
      sideGroup.add(barMesh);

      // Rounded end caps
      const capGeo = new THREE.SphereGeometry(0.009, 10, 10);
      const capL = new THREE.Mesh(capGeo, collarMatBase);
      capL.position.x = -p.len * 0.5;
      const capR = new THREE.Mesh(capGeo, collarMatBase);
      capR.position.x = p.len * 0.5;
      sideGroup.add(capL, capR);

      // Two inward mounting brackets connecting handle to the map perimeter
      const bracketGeo = new THREE.BoxGeometry(0.016, 0.012, 0.030);
      const bSpan = p.len * 0.34;
      for (const bx of [-bSpan, bSpan]) {
        const bracket = new THREE.Mesh(bracketGeo, bracketMat);
        bracket.position.set(bx, -0.003, -0.014);
        sideGroup.add(bracket);
      }

      // Tactile grip collar rings framing the center grip zone
      const collarGeo = new THREE.CylinderGeometry(0.0112, 0.0112, 0.012, 14);
      collarGeo.rotateZ(Math.PI / 2);
      for (const cx of [-p.len * 0.22, p.len * 0.22]) {
        const collar = new THREE.Mesh(collarGeo, collarMatBase);
        collar.position.x = cx;
        sideGroup.add(collar);
      }

      // Subtle glowing cyan LED accent strip along top/outer face
      const accentMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.22,
        roughness: 0.25,
        metalness: 0.15,
      });
      const accentGeo = new THREE.BoxGeometry(p.len * 0.86, 0.004, 0.004);
      const accentStrip = new THREE.Mesh(accentGeo, accentMat);
      accentStrip.position.set(0, 0.0085, 0.004);
      sideGroup.add(accentStrip);

      // Generous invisible hit box for mouse & XR controller raycasting
      const hitBox = new THREE.Mesh(new THREE.BoxGeometry(p.len + 0.10, 0.08, 0.09), hitMat);
      hitBox.userData.handleSide = p.side;
      sideGroup.add(hitBox);
      this._hitBoxes.push(hitBox);

      // Compute handle segment endpoints in trackRoot local space
      const rightX = Math.cos(p.rotY);
      const rightZ = -Math.sin(p.rotY);
      const halfSpan = p.len * 0.5;
      const segA = new THREE.Vector3(p.x - rightX * halfSpan, yHandle, p.z - rightZ * halfSpan);
      const segB = new THREE.Vector3(p.x + rightX * halfSpan, yHandle, p.z + rightZ * halfSpan);

      this.handles.push({
        side: p.side,
        sideGroup,
        accentMat,
        hitBox,
        segA,
        segB,
      });
    }
  }

  /**
   * Returns { side, dist } (in real-world meters) if worldPos is within maxDist
   * of any side handle bar, or null otherwise.
   */
  findNearestHandle(worldPos, maxDist = 0.26) {
    this._localPos.copy(worldPos);
    this.trackRoot.worldToLocal(this._localPos);
    const scale = this.trackRoot.scale.x || 1;

    let best = null;
    let bestDist = Infinity;

    for (const h of this.handles) {
      const abX = h.segB.x - h.segA.x;
      const abY = h.segB.y - h.segA.y;
      const abZ = h.segB.z - h.segA.z;
      const apX = this._localPos.x - h.segA.x;
      const apY = this._localPos.y - h.segA.y;
      const apZ = this._localPos.z - h.segA.z;
      const abLenSq = abX * abX + abY * abY + abZ * abZ || 1;
      const t = Math.max(0, Math.min(1, (apX * abX + apY * abY + apZ * abZ) / abLenSq));

      this._segTmp.set(h.segA.x + abX * t, h.segA.y + abY * t, h.segA.z + abZ * t);
      const distMeters = this._localPos.distanceTo(this._segTmp) * scale;

      if (distMeters <= maxDist && distMeters < bestDist) {
        bestDist = distMeters;
        best = { side: h.side, dist: distMeters };
      }
    }

    return best;
  }

  /**
   * Raycasts the 4 handle hit boxes and returns { side, point } or null.
   */
  hitTestRay(raycaster) {
    const hits = raycaster.intersectObjects(this._hitBoxes, false);
    if (!hits.length) return null;
    const hit = hits[0];
    return {
      side: hit.object.userData.handleSide,
      point: hit.point.clone(),
    };
  }

  /**
   * Updates handle glow colors for idle / hover / two-hand grab states.
   */
  setVisualState(hoveredSides, isGrabbing = false) {
    for (const h of this.handles) {
      const isHovered = hoveredSides && (hoveredSides instanceof Set ? hoveredSides.has(h.side) : hoveredSides.includes(h.side));
      if (isGrabbing) {
        h.accentMat.color.setHex(0xfde047);
        h.accentMat.emissive.setHex(0xf59e0b);
        h.accentMat.emissiveIntensity = 1.25;
      } else if (isHovered) {
        h.accentMat.color.setHex(0x7dd3fc);
        h.accentMat.emissive.setHex(0x38bdf8);
        h.accentMat.emissiveIntensity = 1.0;
      } else {
        h.accentMat.color.setHex(0x38bdf8);
        h.accentMat.emissive.setHex(0x0284c7);
        h.accentMat.emissiveIntensity = 0.22;
      }
    }
  }
}
