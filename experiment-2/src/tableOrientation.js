import * as THREE from 'three';

const SIDE_CENTERS = [0, Math.PI / 2, Math.PI, -Math.PI / 2];

const SIDE_BASES = [
  // 0: +Z (Front / South) — viewer at +Z looking -Z
  { side: 0, label: 'SOUTH', right: { x: 1, z: 0 }, forward: { x: 0, z: -1 }, hudRotY: 0 },
  // 1: +X (Right / East) — viewer at +X looking -X
  { side: 1, label: 'EAST', right: { x: 0, z: -1 }, forward: { x: -1, z: 0 }, hudRotY: Math.PI / 2 },
  // 2: -Z (Back / North) — viewer at -Z looking +Z
  { side: 2, label: 'NORTH', right: { x: -1, z: 0 }, forward: { x: 0, z: 1 }, hudRotY: Math.PI },
  // 3: -X (Left / West) — viewer at -X looking +X
  { side: 3, label: 'WEST', right: { x: 0, z: 1 }, forward: { x: 1, z: 0 }, hudRotY: -Math.PI / 2 },
];

function wrapAngleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Walk-around Adaptive Table Orientation & Subtle Glowing Edge Bar.
 * Tracks viewer position around trackRoot (independent of head gaze),
 * highlights the edge bar facing the player with a subtle glow + transition pulse,
 * and remaps controller X/Z axes so Left/Right always match the viewer's side.
 */
export class TableOrientation {
  constructor(trackRoot, tableW, tableD, { onSideChange = null } = {}) {
    this.trackRoot = trackRoot;
    this.tableW = tableW;
    this.tableD = tableD;
    this.onSideChange = onSideChange;

    this.activeSide = 0; // Start on South (+Z)
    this.pulseTimer = 0;
    this.hysteresisRad = THREE.MathUtils.degToRad(57); // 45 deg + 12 deg deadband

    this._camWorld = new THREE.Vector3();
    this._camLocal = new THREE.Vector3();
    this._barLevels = [1, 0, 0, 0];
    this._bars = [];

    this._hudCurrentPos = new THREE.Vector3(0, 0.24, -(tableD / 2 + 0.035));
    this._hudCurrentQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0));
    this._hudTargetPos = new THREE.Vector3().copy(this._hudCurrentPos);
    this._hudTargetQuat = new THREE.Quaternion().copy(this._hudCurrentQuat);

    this.group = new THREE.Group();
    this.trackRoot.add(this.group);
    this._buildBars();
  }

  _buildBars() {
    const halfW = this.tableW * 0.5 + 0.02;
    const halfD = this.tableD * 0.5 + 0.02;
    const yBar = 0.003; // Flush along the table surface around the track perimeter
    const lenX = this.tableW * 0.78;
    const lenZ = this.tableD * 0.76;

    const placements = [
      // Side 0: +Z edge
      { x: 0, z: halfD, rotY: 0, len: lenX },
      // Side 1: +X edge
      { x: halfW, z: 0, rotY: Math.PI / 2, len: lenZ },
      // Side 2: -Z edge
      { x: 0, z: -halfD, rotY: Math.PI, len: lenX },
      // Side 3: -X edge
      { x: -halfW, z: 0, rotY: -Math.PI / 2, len: lenZ },
    ];

    for (let i = 0; i < 4; i++) {
      const p = placements[i];
      const sideGroup = new THREE.Group();
      sideGroup.position.set(p.x, yBar, p.z);
      sideGroup.rotation.y = p.rotY;
      this.group.add(sideGroup);

      // Slim core LED strip
      const coreGeo = new THREE.BoxGeometry(p.len, 0.0055, 0.006);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: i === 0 ? 0.78 : 0.1,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      sideGroup.add(coreMesh);

      // Soft outer halo glow
      const haloGeo = new THREE.BoxGeometry(p.len + 0.024, 0.013, 0.014);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: i === 0 ? 0.22 : 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      sideGroup.add(haloMesh);

      // Subtle center indicator pip so player sees exact center of their edge
      const pipGeo = new THREE.BoxGeometry(0.036, 0.0085, 0.0085);
      const pipMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: i === 0 ? 0.85 : 0.08,
      });
      const pipMesh = new THREE.Mesh(pipGeo, pipMat);
      sideGroup.add(pipMesh);

      this._bars.push({ coreMat, haloMat, pipMat, sideGroup });
    }
  }

  getActiveBasis() {
    return SIDE_BASES[this.activeSide];
  }

  /**
   * Maps viewer-relative stick (sx = right, sy = away/up) to table-local X/Z vector.
   */
  mapStickToTable(sx, sy) {
    const b = SIDE_BASES[this.activeSide];
    return {
      x: sx * b.right.x + sy * b.forward.x,
      z: sx * b.right.z + sy * b.forward.z,
    };
  }

  /**
   * Returns smoothly interpolated HUD anchor (opposite the glowing bar, facing the viewer).
   */
  getHudAnchor() {
    return {
      position: this._hudCurrentPos,
      quaternion: this._hudCurrentQuat,
    };
  }

  update(camera, dt, elapsed = 0, lockSide = false) {
    // Get viewer camera world position (works for both XR ArrayCamera and Desktop camera)
    if (camera && !lockSide) {
      camera.getWorldPosition(this._camWorld);
      this._camLocal.copy(this._camWorld);
      this.trackRoot.worldToLocal(this._camLocal);

      // Horizontal polar angle around table center (0 = +Z, +PI/2 = +X, PI = -Z, -PI/2 = -X)
      const distSq = this._camLocal.x * this._camLocal.x + this._camLocal.z * this._camLocal.z;
      if (distSq > 0.04) {
        const theta = Math.atan2(this._camLocal.x, this._camLocal.z);
        const diffFromCurrent = Math.abs(wrapAngleDiff(theta, SIDE_CENTERS[this.activeSide]));

        if (diffFromCurrent > this.hysteresisRad) {
          let bestSide = this.activeSide;
          let bestDiff = Infinity;
          for (let i = 0; i < 4; i++) {
            const d = Math.abs(wrapAngleDiff(theta, SIDE_CENTERS[i]));
            if (d < bestDiff) {
              bestDiff = d;
              bestSide = i;
            }
          }
          if (bestSide !== this.activeSide) {
            this.activeSide = bestSide;
            this.pulseTimer = 0.55;
            this.onSideChange?.(bestSide, SIDE_BASES[bestSide]);
          }
        }
      }
    }

    if (this.pulseTimer > 0) {
      this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    }

    // Smoothly animate bar glow levels
    const pulse = this.pulseTimer > 0 ? Math.sin((this.pulseTimer / 0.55) * Math.PI) * 0.35 : 0;
    const breathe = 0.05 * Math.sin(elapsed * 2.4);

    for (let i = 0; i < 4; i++) {
      const target = i === this.activeSide ? 1 : 0;
      this._barLevels[i] += (target - this._barLevels[i]) * Math.min(1, dt * 10);
      const lvl = this._barLevels[i];
      const bar = this._bars[i];

      const pExtra = i === this.activeSide ? pulse : 0;
      bar.coreMat.opacity = 0.08 + lvl * (0.64 + breathe + pExtra * 0.5);
      bar.haloMat.opacity = lvl * (0.18 + breathe * 0.6 + pExtra * 0.65);
      bar.pipMat.opacity = 0.06 + lvl * (0.78 + pExtra * 0.2);

      // Subtle color shift on pulse (bright ice cyan -> calm sky blue)
      if (i === this.activeSide && pExtra > 0.05) {
        bar.coreMat.color.setHex(0x7dd3fc);
      } else {
        bar.coreMat.color.setHex(0x38bdf8);
      }
    }

    // Smoothly move HUD anchor to the far side opposite the active glowing bar
    const halfW = this.tableW * 0.5 + 0.015;
    const halfD = this.tableD * 0.5 + 0.015;
    const hudY = 0.23;

    switch (this.activeSide) {
      case 0: // Viewer at +Z -> HUD at -Z facing +Z
        this._hudTargetPos.set(0, hudY, -halfD);
        break;
      case 1: // Viewer at +X -> HUD at -X facing +X
        this._hudTargetPos.set(-halfW, hudY, 0);
        break;
      case 2: // Viewer at -Z -> HUD at +Z facing -Z
        this._hudTargetPos.set(0, hudY, halfD);
        break;
      case 3: // Viewer at -X -> HUD at +X facing -X
        this._hudTargetPos.set(halfW, hudY, 0);
        break;
    }
    this._hudTargetQuat.setFromEuler(new THREE.Euler(0, SIDE_BASES[this.activeSide].hudRotY, 0));

    const lerpAlpha = Math.min(1, dt * 6.5);
    this._hudCurrentPos.lerp(this._hudTargetPos, lerpAlpha);
    this._hudCurrentQuat.slerp(this._hudTargetQuat, lerpAlpha);
  }
}
