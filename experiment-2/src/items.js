import * as THREE from 'three';
import {
  ITEM_WEIGHTS_BY_RANK,
  BATTLE_ITEM_WEIGHTS,
  WALL_HALF_WIDTH,
  BRIDGE_WALL_HALF_WIDTH,
  KART_PHYSICS,
} from './config.js';
import { cloneModel } from './assets.js';
import { hitKart } from './kartPhysics.js';

function pickWeightedItem(place, gameMode = 'race') {
  const rankKey = String(THREE.MathUtils.clamp(place || 1, 1, 6));
  const weights = gameMode === 'battle'
    ? BATTLE_ITEM_WEIGHTS
    : (ITEM_WEIGHTS_BY_RANK[rankKey] || ITEM_WEIGHTS_BY_RANK['3']);
  let total = 0;
  for (const k in weights) total += weights[k];
  let r = Math.random() * total;
  for (const k in weights) {
    r -= weights[k];
    if (r <= 0) return k;
  }
  return 'green_shell';
}

function createEntityMesh(kind) {
  if (kind === 'banana') {
    const m = cloneModel('banana');
    m.scale.setScalar(0.62);
    return m;
  }
  if (kind === 'blue_shell') {
    const m = cloneModel('blue_shell');
    m.scale.setScalar(0.62);
    return m;
  }
  const m = cloneModel('shell');
  m.scale.setScalar(0.62);
  if (kind === 'red_shell') {
    m.traverse((o) => {
      if (o.isMesh && o.geometry?.attributes?.color) {
        o.geometry = o.geometry.clone();
        const col = o.geometry.attributes.color;
        for (let i = 0; i < col.count; i++) {
          if (col.getY(i) > 0.5 && col.getX(i) < 0.35) {
            col.setXYZ(i, 0.92, 0.16, 0.16);
          }
        }
        col.needsUpdate = true;
      }
    });
  }
  return m;
}

export class ItemManager {
  constructor(trackRoot, track, particles, onEvent) {
    this.trackRoot = trackRoot;
    this.track = track;
    this.particles = particles;
    this.onEvent = onEvent;

    this.group = new THREE.Group();
    trackRoot.add(this.group);

    this.entities = [];
    this.nextId = 1;
    this.guestMeshes = new Map();
    this.lightningFlash = 0;
  }

  clearAll() {
    for (const e of this.entities) {
      if (e.mesh) this.group.remove(e.mesh);
    }
    this.entities = [];
    this.guestMeshes.forEach((m) => this.group.remove(m));
    this.guestMeshes.clear();
    this.lightningFlash = 0;
  }

  handleKartItemInput(kart, ctrl, karts, dt, gameMode = 'race', battleArena = null) {
    if (!kart.active || kart.eliminated) {
      kart._prevFireHeld = Boolean(ctrl.fireHeld);
      return;
    }

    const fireHeld = Boolean(ctrl.fireHeld);
    const firePressed = Boolean(ctrl.fireJustPressed || (fireHeld && !kart._prevFireHeld));
    const fireReleased = Boolean(ctrl.fireJustReleased || (!fireHeld && kart._prevFireHeld));

    // 1. Roulette countdown
    if (kart.rouletteTimer > 0) {
      const prevTick = Math.floor(kart.rouletteTimer * 10);
      kart.rouletteTimer = Math.max(0, kart.rouletteTimer - dt);
      const curTick = Math.floor(kart.rouletteTimer * 10);
      if (curTick !== prevTick && kart.rouletteTimer > 0) {
        this.onEvent?.('itemTick', { kart });
      }
      if (kart.rouletteTimer <= 0 && !kart.item) {
        kart.item = pickWeightedItem(kart.place, gameMode);
        this.onEvent?.('itemAward', { kart, item: kart.item });
      }
      kart._prevFireHeld = fireHeld;
      return;
    }

    // 2. Instant items on Fire press
    if (firePressed && kart.item && !kart.trailingItem) {
      const it = kart.item;
      if (it === 'mushroom') {
        kart.item = null;
        kart.boostTimer = Math.max(kart.boostTimer, 1.45);
        kart.speed = Math.max(kart.speed, KART_PHYSICS.boostTopSpeed);
        this.particles.burst(new THREE.Vector3(kart.x, kart.y + 0.015, kart.z), 12, 0xef4444, {
          speed: 0.25,
          upward: 0.2,
        });
        this.onEvent?.('boost', { kart, strength: 1.15 });
        kart._prevFireHeld = fireHeld;
        return;
      }
      if (it === 'star') {
        kart.item = null;
        kart.starTimer = 6.0;
        kart.shrunkTimer = 0;
        kart.speed = Math.max(kart.speed, KART_PHYSICS.starTopSpeed);
        this.onEvent?.('star', { kart });
        kart._prevFireHeld = fireHeld;
        return;
      }
      if (it === 'lightning') {
        kart.item = null;
        this.lightningFlash = 0.45;
        for (const other of karts) {
          if (!other.active || other.id === kart.id || other.starTimer > 0) continue;
          other.shrunkTimer = 4.5;
          other.item = null;
          other.trailingItem = null;
          hitKart(other, this.particles, this.onEvent, kart, gameMode);
        }
        this.onEvent?.('lightning', { kart });
        kart._prevFireHeld = fireHeld;
        return;
      }
      if (it === 'blue_shell') {
        kart.item = null;
        this._spawnProjectileOrHazard(kart, 'blue_shell', karts, gameMode, battleArena);
        kart._prevFireHeld = fireHeld;
        return;
      }

      // Projectile / Banana: begin trailing defensively while button held!
      if (it === 'green_shell' || it === 'red_shell' || it === 'banana') {
        kart.trailingItem = it;
        kart.item = null;
      } else {
        // Defensive fallback so no item type can ever become stuck
        kart.item = null;
        this._spawnProjectileOrHazard(kart, it, karts, gameMode, battleArena);
        kart._prevFireHeld = fireHeld;
        return;
      }
    }

    // 3. Release trailing item -> Fire projectile or Drop banana
    if (kart.trailingItem && (fireReleased || !fireHeld)) {
      const kind = kart.trailingItem;
      kart.trailingItem = null;
      this._spawnProjectileOrHazard(kart, kind, karts, gameMode, battleArena);
    }

    kart._prevFireHeld = fireHeld;
  }

  _spawnProjectileOrHazard(kart, kind, karts, gameMode = 'race', battleArena = null) {
    const fwdX = -Math.sin(kart.heading);
    const fwdZ = -Math.cos(kart.heading);

    if (kind === 'banana') {
      const bx = kart.x - fwdX * 0.021;
      const bz = kart.z - fwdZ * 0.021;
      const proj = gameMode === 'battle' && battleArena
        ? { sample: { y: battleArena.getSurfaceHeight(bx, bz, kart.y) }, t: 0 }
        : this.track.projectToTrack(bx, bz, kart.trackT);
      const mesh = createEntityMesh('banana');
      mesh.position.set(bx, proj.sample.y, bz);
      this.group.add(mesh);

      this.entities.push({
        id: this.nextId++,
        kind: 'banana',
        ownerId: kart.id,
        x: bx,
        y: proj.sample.y,
        z: bz,
        vx: 0,
        vz: 0,
        trackT: proj.t,
        life: 35.0,
        grace: 0.45,
        bounces: 0,
        targetId: null,
        hoverTimer: 0,
        mesh,
      });
      this.onEvent?.('bananaDrop', { kart });
      return;
    }

    const sx = kart.x + fwdX * 0.021;
    const sz = kart.z + fwdZ * 0.021;
    const proj = gameMode === 'battle' && battleArena
      ? { sample: { y: battleArena.getSurfaceHeight(sx, sz, kart.y) }, t: 0 }
      : this.track.projectToTrack(sx, sz, kart.trackT);
    const speed = kind === 'blue_shell' ? 0.68 : (kind === 'red_shell' ? 0.58 : 0.62);
    const spawnY = kind === 'blue_shell' ? proj.sample.y + 0.018 : proj.sample.y;
    const mesh = createEntityMesh(kind);
    mesh.position.set(sx, spawnY, sz);
    this.group.add(mesh);

    let targetId = null;
    if (kind === 'blue_shell') {
      const rivals = karts
        .filter((k) => k.active && !k.eliminated && k.id !== kart.id)
        .sort((a, b) => a.place - b.place);
      const leader = rivals[0] || null;
      targetId = leader ? leader.id : null;
    } else if (kind === 'red_shell') {
      targetId = gameMode === 'battle'
        ? this._findNearestBattleTarget(kart, karts)
        : this._findRedShellTarget(kart, karts);
    }

    this.entities.push({
      id: this.nextId++,
      kind,
      ownerId: kart.id,
      x: sx,
      y: spawnY,
      z: sz,
      vx: fwdX * speed,
      vz: fwdZ * speed,
      speed,
      trackT: proj.t,
      life: kind === 'blue_shell' ? 14.0 : 8.5,
      grace: 0.22,
      bounces: 0,
      targetId,
      hoverTimer: 0,
      mesh,
    });
    this.onEvent?.('fireShell', { kart, kind });
  }

  _findNearestBattleTarget(shooter, karts) {
    let best = null;
    let bestDist = Infinity;
    for (const k of karts) {
      if (!k.active || k.id === shooter.id || k.eliminated) continue;
      const d = Math.hypot(k.x - shooter.x, k.z - shooter.z);
      if (d < bestDist) {
        bestDist = d;
        best = k;
      }
    }
    return best ? best.id : null;
  }

  _findRedShellTarget(shooter, karts) {
    let best = null;
    let bestAhead = Infinity;
    for (const k of karts) {
      if (!k.active || k.id === shooter.id) continue;
      let dt = (k.trackT - shooter.trackT + 1) % 1;
      if (dt < 0.02) dt += 1;
      if (dt < bestAhead) {
        bestAhead = dt;
        best = k;
      }
    }
    return best ? best.id : null;
  }

  step(karts, dt, gameMode = 'race', battleArena = null) {
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt);
    }

    for (const k of karts) k.blueTargeted = false;

    const toRemove = new Set();

    for (const e of this.entities) {
      e.life -= dt;
      if (e.grace > 0) e.grace = Math.max(0, e.grace - dt);
      if (e.life <= 0) {
        toRemove.add(e.id);
        continue;
      }

      if (e.kind === 'banana') {
        // Check collision with karts
        for (const k of karts) {
          if (!k.active || k.eliminated) continue;
          if (e.grace > 0 && k.id === e.ownerId) continue;
          if (Math.abs(k.y - e.y) > 0.026) continue;
          const dx = k.x - e.x;
          const dz = k.z - e.z;
          if (dx * dx + dz * dz < 0.00038) {
            const attacker = karts.find((r) => r.id === e.ownerId) || null;
            if (k.trailingItem) {
              k.trailingItem = null;
              this.particles.burst(new THREE.Vector3(e.x, e.y + 0.015, e.z), 8, 0xfacc15);
              this.onEvent?.('shellBounce', { x: e.x, z: e.z });
            } else {
              hitKart(k, this.particles, this.onEvent, attacker, gameMode);
            }
            toRemove.add(e.id);
            break;
          }
        }
        continue;
      }

      // Blue shell hover & detonation
      if (e.kind === 'blue_shell' && e.hoverTimer > 0) {
        const target = karts.find((k) => k.id === e.targetId);
        if (target) {
          target.blueTargeted = true;
          e.x = target.x;
          e.z = target.z;
          e.y = target.y + 0.048;
        }
        e.hoverTimer -= dt;
        e.mesh.position.set(e.x, e.y, e.z);
        e.mesh.rotation.y += 14 * dt;
        if (e.hoverTimer <= 0) {
          const attacker = karts.find((r) => r.id === e.ownerId) || null;
          this.particles.burst(new THREE.Vector3(e.x, e.y, e.z), 28, 0x38bdf8, {
            speed: 0.45,
            upward: 0.35,
            life: 0.55,
            scale: 1.35,
          });
          for (const k of karts) {
            if (k.active && !k.eliminated && Math.hypot(k.x - e.x, k.z - e.z) < 0.095 && Math.abs(k.y - (target ? target.y : e.y)) < 0.045) {
              hitKart(k, this.particles, this.onEvent, attacker, gameMode);
            }
          }
          toRemove.add(e.id);
        }
        continue;
      }

      // Guidance for Red & Blue shells
      if (e.kind === 'red_shell' || e.kind === 'blue_shell') {
        const target = karts.find((k) => k.id === e.targetId && k.active && !k.eliminated);
        if (e.kind === 'blue_shell' && target) target.blueTargeted = true;

        let desiredX = e.vx;
        let desiredZ = e.vz;

        if (gameMode === 'battle') {
          if (target) {
            desiredX = target.x - e.x;
            desiredZ = target.z - e.z;
          }
        } else if (target && Math.hypot(target.x - e.x, target.z - e.z) < (e.kind === 'blue_shell' ? 0.14 : 0.28) && Math.abs(target.y - e.y) < 0.03) {
          desiredX = target.x - e.x;
          desiredZ = target.z - e.z;
        } else {
          const ahead = this.track.sampleAt(e.trackT + 0.035);
          desiredX = ahead.pos.x - e.x;
          desiredZ = ahead.pos.z - e.z;
        }

        const len = Math.hypot(desiredX, desiredZ) || 1;
        desiredX = (desiredX / len) * e.speed;
        desiredZ = (desiredZ / len) * e.speed;
        const turnAlpha = Math.min(1, dt * (e.kind === 'blue_shell' ? 12 : 9));
        e.vx += (desiredX - e.vx) * turnAlpha;
        e.vz += (desiredZ - e.vz) * turnAlpha;
        const curLen = Math.hypot(e.vx, e.vz) || 1;
        e.vx = (e.vx / curLen) * e.speed;
        e.vz = (e.vz / curLen) * e.speed;
      }

      // Move shell
      e.x += e.vx * dt;
      e.z += e.vz * dt;
      if (gameMode === 'battle' && battleArena) {
        if (e.kind === 'blue_shell') {
          const target = karts.find((k) => k.id === e.targetId && k.active && !k.eliminated);
          const baseY = target ? target.y : battleArena.getSurfaceHeight(e.x, e.z, e.y);
          e.y += (baseY + 0.025 - e.y) * Math.min(1, dt * 8);
          e.x = Math.max(-battleArena.floorHalfW + 0.015, Math.min(battleArena.floorHalfW - 0.015, e.x));
          e.z = Math.max(-battleArena.floorHalfD + 0.015, Math.min(battleArena.floorHalfD - 0.015, e.z));
        } else {
          e.y = battleArena.getSurfaceHeight(e.x, e.z, e.y);
          const res = battleArena.resolveWalls(e.x, e.z, e.y, 0.008);
          e.x = res.x;
          e.z = res.z;
          if (res.hitWall) {
            if (e.kind === 'green_shell') {
              e.bounces += 1;
              if (e.bounces > 6) {
                this.particles.burst(new THREE.Vector3(e.x, e.y + 0.015, e.z), 10, 0x22c55e);
                toRemove.add(e.id);
                continue;
              }
            }
            const dot = e.vx * res.normalX + e.vz * res.normalZ;
            if (dot < 0) {
              e.vx -= 2 * dot * res.normalX;
              e.vz -= 2 * dot * res.normalZ;
            }
            this.onEvent?.('shellBounce', { x: e.x, z: e.z });
          }
        }
      } else {
        const proj = this.track.projectToTrack(e.x, e.z, e.trackT);
        e.trackT = proj.t;
        e.y = proj.sample.y;

        const wallLimit = proj.sample.isBridge ? BRIDGE_WALL_HALF_WIDTH : WALL_HALF_WIDTH;
        if (Math.abs(proj.lateral) > wallLimit) {
          if (e.kind === 'green_shell') {
            e.bounces += 1;
            if (e.bounces > 5) {
              this.particles.burst(new THREE.Vector3(e.x, e.y + 0.015, e.z), 10, 0x22c55e);
              toRemove.add(e.id);
              continue;
            }
            const nx = proj.sample.right.x * Math.sign(proj.lateral);
            const nz = proj.sample.right.z * Math.sign(proj.lateral);
            const dot = e.vx * nx + e.vz * nz;
            if (dot > 0) {
              e.vx -= 2 * dot * nx;
              e.vz -= 2 * dot * nz;
            }
            const clamped = Math.sign(proj.lateral) * (wallLimit - 0.004);
            e.x = proj.sample.pos.x + proj.sample.right.x * clamped;
            e.z = proj.sample.pos.z + proj.sample.right.z * clamped;
            this.onEvent?.('shellBounce', { x: e.x, z: e.z });
          } else {
            const clamped = Math.sign(proj.lateral) * (wallLimit - 0.004);
            e.x = proj.sample.pos.x + proj.sample.right.x * clamped;
            e.z = proj.sample.pos.z + proj.sample.right.z * clamped;
          }
        }
      }

      e.mesh.position.set(e.x, e.y, e.z);
      e.mesh.rotation.y += 12 * dt;

      // Shell vs Shell collision
      for (const other of this.entities) {
        if (other.id <= e.id || toRemove.has(other.id)) continue;
        if (Math.abs(other.y - e.y) > 0.025) continue;
        const d2 = (other.x - e.x) ** 2 + (other.z - e.z) ** 2;
        if (d2 < 0.00055) {
          this.particles.burst(new THREE.Vector3(e.x, e.y + 0.015, e.z), 10, 0xf8fafc);
          toRemove.add(e.id);
          toRemove.add(other.id);
          this.onEvent?.('shellBounce', { x: e.x, z: e.z });
          break;
        }
      }
      if (toRemove.has(e.id)) continue;

      // Shell vs Kart collision
      for (const k of karts) {
        if (!k.active || k.eliminated) continue;
        if (e.grace > 0 && k.id === e.ownerId) continue;
        const maxDy = e.kind === 'blue_shell' ? 0.055 : 0.028;
        if (Math.abs(k.y - e.y) > maxDy) continue;
        const d2 = (k.x - e.x) ** 2 + (k.z - e.z) ** 2;
        if (d2 < 0.00044) {
          const attacker = karts.find((r) => r.id === e.ownerId) || null;
          if (e.kind === 'blue_shell') {
            if (k.id === e.targetId) {
              e.hoverTimer = 0.45;
              break;
            }
            hitKart(k, this.particles, this.onEvent, attacker, gameMode);
            continue;
          }

          if (k.trailingItem) {
            k.trailingItem = null;
            this.particles.burst(new THREE.Vector3(e.x, e.y + 0.015, e.z), 12, 0xfacc15);
            this.onEvent?.('shellBounce', { x: e.x, z: e.z });
          } else {
            hitKart(k, this.particles, this.onEvent, attacker, gameMode);
          }
          toRemove.add(e.id);
          break;
        }
      }
    }

    if (toRemove.size > 0) {
      this.entities = this.entities.filter((e) => {
        if (toRemove.has(e.id)) {
          if (e.mesh) this.group.remove(e.mesh);
          return false;
        }
        return true;
      });
    }
  }

  getSnapshot() {
    return this.entities.map((e) => [
      e.id,
      e.kind,
      +e.x.toFixed(4),
      +e.y.toFixed(4),
      +e.z.toFixed(4),
    ]);
  }

  applySnapshot(list, dt = 0.016) {
    const seen = new Set();
    for (const row of list || []) {
      const [id, kind, x, y, z] = row;
      seen.add(id);
      let m = this.guestMeshes.get(id);
      if (!m) {
        m = createEntityMesh(kind);
        m.position.set(x, y, z);
        this.group.add(m);
        this.guestMeshes.set(id, m);
      } else {
        m.position.lerp(new THREE.Vector3(x, y, z), 0.55);
      }
      if (kind !== 'banana') m.rotation.y += 10 * dt;
    }
    for (const [id, m] of this.guestMeshes.entries()) {
      if (!seen.has(id)) {
        this.group.remove(m);
        this.guestMeshes.delete(id);
      }
    }
  }
}
