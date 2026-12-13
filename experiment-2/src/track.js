import * as THREE from 'three';
import trackData from './trackData.json';
import { cloneModel } from './assets.js';
import { ROAD_HALF_WIDTH, TRACK_SAMPLES } from './config.js';

export const BOOST_PADS = trackData.boostPads;
export const ITEM_BOX_ROWS = trackData.itemBoxRows;
export const COIN_LINES = trackData.coinLines;
export const PROP_SPOTS = trackData.props;

function createRoadTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Rich dark asphalt base
  ctx.fillStyle = '#363b44';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle darker racing-line tire tracks
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0.0, 'rgba(30, 34, 40, 0.0)');
  grad.addColorStop(0.28, 'rgba(20, 23, 28, 0.25)');
  grad.addColorStop(0.5, 'rgba(30, 34, 40, 0.05)');
  grad.addColorStop(0.72, 'rgba(20, 23, 28, 0.25)');
  grad.addColorStop(1.0, 'rgba(30, 34, 40, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Fine asphalt aggregate speckles
  for (let i = 0; i < 4800; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Crisp edge lines
  ctx.fillStyle = 'rgba(248, 250, 252, 0.84)';
  ctx.fillRect(16, 0, 12, 512);
  ctx.fillRect(484, 0, 12, 512);

  // Dashed center line
  ctx.fillStyle = 'rgba(250, 204, 21, 0.78)';
  ctx.fillRect(251, 32, 10, 180);
  ctx.fillRect(251, 288, 10, 180);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCheckeredTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  const cols = 16;
  const rows = 4;
  const cw = 256 / cols;
  const ch = 64 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#f8fafc' : '#0f172a';
      ctx.fillRect(col * cw, r * ch, cw, ch);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class TrackModel {
  constructor(trackRoot) {
    this.trackRoot = trackRoot;
    this.group = new THREE.Group();
    trackRoot.add(this.group);

    this.length = trackData.length;
    this.samples = trackData.samples.map((s) => ({
      idx: s.idx,
      t: s.t,
      pos: new THREE.Vector3(s.pos[0], s.pos[1], s.pos[2]),
      tangent: new THREE.Vector3(s.tan[0], s.tan[1], s.tan[2]),
      right: new THREE.Vector3(s.right[0], s.right[1], s.right[2]),
      y: s.pos[1],
      isBridge: s.isBridge,
    }));

    this._loadBlenderTrack();
    this._buildStartGridDecals();
  }

  _loadBlenderTrack() {
    const glb = cloneModel('meadow_track');
    const roadTex = createRoadTexture();
    glb.traverse((obj) => {
      if (!obj.isMesh) return;
      if (obj.material && obj.material.name === 'RoadSurface') {
        obj.material = new THREE.MeshStandardMaterial({
          map: roadTex,
          roughness: 0.72,
          metalness: 0.05,
        });
      }
    });
    this.group.add(glb);
  }

  sampleAt(t) {
    const wrapped = ((t % 1) + 1) % 1;
    const f = wrapped * TRACK_SAMPLES;
    const i0 = Math.floor(f) % TRACK_SAMPLES;
    const i1 = (i0 + 1) % TRACK_SAMPLES;
    const alpha = f - Math.floor(f);
    const a = this.samples[i0];
    const b = this.samples[i1];

    const pos = new THREE.Vector3().lerpVectors(a.pos, b.pos, alpha);
    const tangent = new THREE.Vector3().lerpVectors(a.tangent, b.tangent, alpha).normalize();
    const right = new THREE.Vector3().lerpVectors(a.right, b.right, alpha).normalize();
    return {
      t: wrapped,
      pos,
      tangent,
      right,
      y: pos.y,
      isBridge: pos.y > 0.016,
    };
  }

  /**
   * Local-window projection around hintT so overpass & underpass layers never snap onto each other.
   */
  projectToTrack(x, z, hintT = null) {
    if (hintT === null || hintT === undefined) {
      return this.projectGlobal(x, z, 0.01);
    }

    const N = TRACK_SAMPLES;
    const centerIdx = Math.round((((hintT % 1) + 1) % 1) * N) % N;
    const windowRadius = 32;

    let bestIdx = centerIdx;
    let bestDistSq = Infinity;

    for (let offset = -windowRadius; offset <= windowRadius; offset++) {
      const idx = (centerIdx + offset + N) % N;
      const s = this.samples[idx];
      const dx = x - s.pos.x;
      const dz = z - s.pos.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = idx;
      }
    }

    const s = this.samples[bestIdx];
    const dx = x - s.pos.x;
    const dz = z - s.pos.z;
    const along = dx * s.tangent.x + dz * s.tangent.z;
    const dt = along / this.length;
    const refined = this.sampleAt(s.t + dt);

    const rx = x - refined.pos.x;
    const rz = z - refined.pos.z;
    const lateral = rx * refined.right.x + rz * refined.right.z;

    return {
      t: refined.t,
      lateral,
      dist: Math.abs(lateral),
      sample: refined,
    };
  }

  projectGlobal(x, z, y = 0.01) {
    let bestIdx = 0;
    let bestScore = Infinity;
    for (let i = 0; i < TRACK_SAMPLES; i++) {
      const s = this.samples[i];
      const dx = x - s.pos.x;
      const dz = z - s.pos.z;
      const dy = (y - s.pos.y) * 2.2;
      const score = dx * dx + dz * dz + dy * dy;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    const s = this.samples[bestIdx];
    const dx = x - s.pos.x;
    const dz = z - s.pos.z;
    const lateral = dx * s.right.x + dz * s.right.z;
    return { t: s.t, lateral, dist: Math.abs(lateral), sample: s };
  }

  getStartPose(slotIndex) {
    // Staggered 2-wide grid sized for smaller miniature karts
    const row = Math.floor(slotIndex / 2);
    const col = slotIndex % 2;
    const t = (1 - (0.010 + row * 0.013)) % 1;
    const lateral = col === 0 ? -0.015 : 0.015;
    const s = this.sampleAt(t);
    const x = s.pos.x + s.right.x * lateral;
    const z = s.pos.z + s.right.z * lateral;
    const heading = Math.atan2(-s.tangent.x, -s.tangent.z);
    return { t, x, y: s.y, z, lateral, heading };
  }

  _buildStartGridDecals() {
    const s0 = this.sampleAt(0);
    const finishStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(ROAD_HALF_WIDTH * 1.9, 0.022),
      new THREE.MeshBasicMaterial({ map: createCheckeredTexture(), polygonOffset: true, polygonOffsetFactor: -1 })
    );
    finishStrip.rotation.x = -Math.PI / 2;
    finishStrip.rotation.z = -Math.atan2(s0.tangent.x, s0.tangent.z);
    finishStrip.position.set(s0.pos.x, s0.pos.y + 0.0014, s0.pos.z);
    this.group.add(finishStrip);

    const bracketMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.78 });
    for (let i = 0; i < 6; i++) {
      const p = this.getStartPose(i);
      const box = new THREE.Mesh(new THREE.PlaneGeometry(0.014, 0.0024), bracketMat);
      box.rotation.x = -Math.PI / 2;
      box.rotation.z = p.heading;
      box.position.set(p.x, p.y + 0.0014, p.z);
      this.group.add(box);
    }
  }
}
