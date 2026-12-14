import * as THREE from 'three';
import battleData from './battleData.json';
import { cloneModel } from './assets.js';

function createArenaFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#383e48';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt tiles & arena court markings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const p = (i / 8) * 512;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }

  for (let i = 0; i < 3600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }

  // Subtle center battle circle lines
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 256, 128, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createBoostPadTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 128, 128);
  const colors = ['#facc15', '#fb923c', '#38bdf8'];
  for (let i = 0; i < 3; i++) {
    const y = 26 + i * 36;
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(22, y + 18);
    ctx.lineTo(64, y - 10);
    ctx.lineTo(106, y + 18);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createItemBoxTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#ec4899');
  grad.addColorStop(0.5, '#6366f1');
  grad.addColorStop(1, '#22d3ee');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 118, 118);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 78px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 64, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class BattleArena {
  constructor(parentGroup) {
    this.group = new THREE.Group();
    parentGroup.add(this.group);

    this.floorHalfW = battleData.floorHalfW;
    this.floorHalfD = battleData.floorHalfD;
    this.floorY = battleData.floorY;
    this.decks = battleData.decks;
    this.ramps = battleData.ramps;
    this.barriers = battleData.barriers;
    this.spawns = battleData.spawns;

    this.boostPadTex = createBoostPadTexture();
    this.boostPads = [];
    this.itemBoxes = [];
    this.coins = [];

    this._buildWallColliders();
    this._loadArenaModel();
    this._buildPickups();
  }

  _buildWallColliders() {
    this.elevatedWalls = [];
    // Corner Fort outer crenellated battlements (exact match to build_battle_arena.py)
    for (const f of battleData.forts) {
      const minX = f.cx - 0.12;
      const maxX = f.cx + 0.12;
      const minZ = f.cz - 0.09;
      const maxZ = f.cz + 0.09;
      const sx = f.cx > 0 ? 1 : -1;
      const sz = f.cz > 0 ? 1 : -1;
      const outerX0 = sx > 0 ? maxX - 0.020 : minX;
      const outerX1 = sx > 0 ? maxX : minX + 0.020;
      const outerZ0 = sz > 0 ? maxZ - 0.020 : minZ;
      const outerZ1 = sz > 0 ? maxZ : minZ + 0.020;
      const minY = battleData.fortY - 0.008;
      const maxY = battleData.fortY + 0.045;
      this.elevatedWalls.push({ minX: outerX0, maxX: outerX1, minZ, maxZ, minY, maxY });
      this.elevatedWalls.push({ minX, maxX, minZ: outerZ0, maxZ: outerZ1, minY, maxY });
    }
    // Bridge side parapet railings (solid only when on the bridge elevation)
    for (const d of this.decks) {
      if (d.kind !== 'bridge') continue;
      const minY = d.y - 0.012;
      const maxY = d.y + 0.020;
      this.elevatedWalls.push({ minX: d.minX, maxX: d.maxX, minZ: d.minZ, maxZ: d.minZ + 0.008, minY, maxY });
      this.elevatedWalls.push({ minX: d.minX, maxX: d.maxX, minZ: d.maxZ - 0.008, maxZ: d.maxZ, minY, maxY });
    }
  }

  _loadArenaModel() {
    const glb = cloneModel('battle_arena');
    const floorTex = createArenaFloorTexture();
    glb.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material && o.material.name === 'BattleFloor') {
        o.material = new THREE.MeshStandardMaterial({
          map: floorTex,
          roughness: 0.74,
          metalness: 0.04,
        });
      }
    });
    this.group.add(glb);
  }

  _buildPickups() {
    const stripGeo = new THREE.PlaneGeometry(0.036, 0.050);
    const stripMat = new THREE.MeshBasicMaterial({
      map: this.boostPadTex,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    for (const bp of battleData.boostPads) {
      const g = new THREE.Group();
      g.position.set(bp.x, bp.y + 0.0005, bp.z);
      g.rotation.y = bp.rotY;
      g.add(cloneModel('boost_pad'));
      const chev = new THREE.Mesh(stripGeo, stripMat);
      chev.rotation.x = -Math.PI / 2;
      chev.position.y = 0.0028;
      g.add(chev);
      this.group.add(g);
      this.boostPads.push({ pos: g.position.clone() });
    }

    const boxTex = createItemBoxTexture();
    const boxMat = new THREE.MeshStandardMaterial({
      map: boxTex,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.14,
      roughness: 0.2,
      transparent: true,
      opacity: 0.94,
    });
    for (const ib of battleData.itemBoxes) {
      const mesh = cloneModel('item_box');
      mesh.scale.setScalar(0.82);
      mesh.traverse((o) => {
        if (o.isMesh) o.material = boxMat;
      });
      mesh.position.set(ib.x, ib.y, ib.z);
      this.group.add(mesh);
      this.itemBoxes.push({
        mesh,
        baseY: ib.y,
        pos: new THREE.Vector3(ib.x, ib.y, ib.z),
        active: true,
        respawnTimer: 0,
      });
    }

    for (const c of battleData.coins) {
      const mesh = cloneModel('coin');
      mesh.scale.setScalar(0.82);
      mesh.position.set(c.x, c.y, c.z);
      this.group.add(mesh);
      this.coins.push({
        mesh,
        baseY: c.y,
        pos: new THREE.Vector3(c.x, c.y, c.z),
        active: true,
        respawnTimer: 0,
      });
    }
  }

  getStartPose(slotIndex) {
    const sp = this.spawns[slotIndex % this.spawns.length];
    return { x: sp.x, y: sp.y, z: sp.z, heading: sp.heading };
  }

  /**
   * Returns highest driveable surface under (x, z) reachable from curY.
   */
  getSurfaceHeight(x, z, curY = 0.004) {
    let bestY = this.floorY;

    for (const r of this.ramps) {
      if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
        let t = 0;
        if (r.axis === 'x') {
          t = (x - r.minX) / (r.maxX - r.minX);
          if (r.dir === -1) t = 1 - t;
        } else {
          t = (z - r.minZ) / (r.maxZ - r.minZ);
          if (r.dir === -1) t = 1 - t;
        }
        const ry = r.yLow + (r.yHigh - r.yLow) * Math.max(0, Math.min(1, t));
        if (ry <= curY + 0.018 && ry > bestY) {
          bestY = ry;
        }
      }
    }

    for (const d of this.decks) {
      if (x >= d.minX && x <= d.maxX && z >= d.minZ && z <= d.maxZ) {
        if (d.y <= curY + 0.018 && d.y > bestY) {
          bestY = d.y;
        }
      }
    }

    return bestY;
  }

  /**
   * Resolves perimeter walls, fort/plaza vertical side faces, ramp side walls,
   * fort battlements, bridge railings, and cover barriers across 2 clean passes.
   */
  resolveWalls(x, z, y, radius = 0.0105) {
    let nx = x;
    let nz = z;
    let hitWall = false;
    let normalX = 0;
    let normalZ = 0;

    const maxX = this.floorHalfW - radius;
    const maxZ = this.floorHalfD - radius;

    const pushOutBox = (box) => {
      const ex0 = box.minX - radius;
      const ex1 = box.maxX + radius;
      const ez0 = box.minZ - radius;
      const ez1 = box.maxZ + radius;
      if (nx > ex0 && nx < ex1 && nz > ez0 && nz < ez1) {
        const dl = nx - ex0;
        const dr = ex1 - nx;
        const dt = nz - ez0;
        const db = ez1 - nz;
        const m = Math.min(dl, dr, dt, db);
        hitWall = true;
        if (m === dl) { nx = ex0; normalX = -1; normalZ = 0; }
        else if (m === dr) { nx = ex1; normalX = 1; normalZ = 0; }
        else if (m === dt) { nz = ez0; normalX = 0; normalZ = -1; }
        else { nz = ez1; normalX = 0; normalZ = 1; }
      }
    };

    for (let pass = 0; pass < 2; pass++) {
      if (nx < -maxX) { nx = -maxX; hitWall = true; normalX = 1; }
      else if (nx > maxX) { nx = maxX; hitWall = true; normalX = -1; }
      if (nz < -maxZ) { nz = -maxZ; hitWall = true; normalZ = 1; }
      else if (nz > maxZ) { nz = maxZ; hitWall = true; normalZ = -1; }

      // Cover barriers
      for (const b of this.barriers) {
        if (y < b.yTop - 0.004) pushOutBox(b);
      }

      // Elevated deck solid side walls (karts on ramps climb above d.y - 0.012 before touching deck edge)
      for (const d of this.decks) {
        if (d.kind === 'bridge') continue; // Pass cleanly underneath bridges
        if (y < d.y - 0.012) pushOutBox(d);
      }

      // Ramp wedge side walls (blocks driving sideways through tall sides of ramps)
      for (const r of this.ramps) {
        if (nx > r.minX - radius && nx < r.maxX + radius && nz > r.minZ - radius && nz < r.maxZ + radius) {
          let t = 0;
          if (r.axis === 'x') {
            const cx = Math.max(r.minX, Math.min(r.maxX, nx));
            t = (cx - r.minX) / (r.maxX - r.minX);
            if (r.dir === -1) t = 1 - t;
          } else {
            const cz = Math.max(r.minZ, Math.min(r.maxZ, nz));
            t = (cz - r.minZ) / (r.maxZ - r.minZ);
            if (r.dir === -1) t = 1 - t;
          }
          const ry = r.yLow + (r.yHigh - r.yLow) * t;
          if (y < ry - 0.014) {
            pushOutBox(r);
          }
        }
      }

      // Corner fort battlements & bridge side railings
      for (const w of this.elevatedWalls) {
        if (y >= w.minY && y < w.maxY) pushOutBox(w);
      }
    }

    return { x: nx, z: nz, hitWall, normalX, normalZ };
  }

  update(dt, elapsed, authoritative = true) {
    this.boostPadTex.offset.y -= dt * 2.4;

    for (let i = 0; i < this.itemBoxes.length; i++) {
      const box = this.itemBoxes[i];
      if (!box.active) {
        if (authoritative) {
          box.respawnTimer -= dt;
          if (box.respawnTimer <= 0) {
            box.active = true;
            box.mesh.visible = true;
          }
        } else {
          box.mesh.visible = false;
        }
        continue;
      }
      box.mesh.rotation.y = elapsed * 2.1 + i * 0.5;
      box.mesh.rotation.x = Math.sin(elapsed * 1.8 + i) * 0.25;
      box.mesh.position.y = box.baseY + Math.sin(elapsed * 3.2 + i) * 0.0028;
    }

    for (let i = 0; i < this.coins.length; i++) {
      const c = this.coins[i];
      if (!c.active) {
        if (authoritative) {
          c.respawnTimer -= dt;
          if (c.respawnTimer <= 0) {
            c.active = true;
            c.mesh.visible = true;
          }
        } else {
          c.mesh.visible = false;
        }
        continue;
      }
      c.mesh.rotation.y = elapsed * 3.4 + i * 0.6;
      c.mesh.position.y = c.baseY + Math.sin(elapsed * 3.0 + i) * 0.0018;
    }
  }

  resetPickups() {
    for (const box of this.itemBoxes) {
      box.active = true;
      box.respawnTimer = 0;
      box.mesh.visible = true;
    }
    for (const c of this.coins) {
      c.active = true;
      c.respawnTimer = 0;
      c.mesh.visible = true;
    }
  }
}
