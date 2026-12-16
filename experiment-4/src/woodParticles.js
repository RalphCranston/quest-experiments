import * as THREE from 'three';
import { getTexture } from './assets.js';
import { STAGE_BOUNDS, getStageFloorY } from './woodenStage.js';

const MAX_CHUNKS = 60;
const MAX_SPLINTERS = 200;
const MAX_CHIPS = 80;
const MAX_SAWDUST = 40;
const MAX_SPARKS = 140;
const MAX_GLASS = 140;

/**
 * WoodParticleManager:
 * 1. Detached pre-fractured painted wood cutout pieces bouncing off raked stage floorboards
 * 2. Instanced jagged 3D wood splinters (200) & wood chips (80)
 * 3. Soft warm lantern-lit sawdust puff clouds (40)
 * 4. Floating crisp score popups
 */
export class WoodParticleManager {
  constructor(scene) {
    this.scene = scene;
    this.chunks = [];
    this.splinters = [];
    this.chips = [];
    this.sparks = [];
    this.glassShards = [];
    this.sawdustPuffs = [];
    this.scorePopups = [];

    this._dummy = new THREE.Object3D();

    const rawWoodTex = getTexture('wood_plywood_raw');

    // 1. Instanced 3D jagged tapered wood splinters
    const splinterGeom = new THREE.ConeGeometry(0.012, 0.14, 4);
    splinterGeom.rotateX(Math.PI / 2);
    const splinterMat = new THREE.MeshLambertMaterial({
      color: 0xe6cda6,
      map: rawWoodTex || null,
    });
    this.splinterInst = new THREE.InstancedMesh(splinterGeom, splinterMat, MAX_SPLINTERS);
    this.splinterInst.frustumCulled = false;
    this.splinterInst.count = 0;
    this.scene.add(this.splinterInst);

    // 2. Instanced chunky raw wood blocks/chips
    const chipGeom = new THREE.BoxGeometry(0.045, 0.022, 0.055);
    const chipMat = new THREE.MeshLambertMaterial({
      color: 0xc9a372,
      map: rawWoodTex || null,
    });
    this.chipInst = new THREE.InstancedMesh(chipGeom, chipMat, MAX_CHIPS);
    this.chipInst.frustumCulled = false;
    this.chipInst.count = 0;
    this.scene.add(this.chipInst);

    // 2b. Instanced bright metal ricochet sparks (additive golden-amber streaks)
    const sparkGeom = new THREE.BoxGeometry(0.012, 0.012, 0.085);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    this.sparkInst = new THREE.InstancedMesh(sparkGeom, sparkMat, MAX_SPARKS);
    this.sparkInst.frustumCulled = false;
    this.sparkInst.count = 0;
    this.scene.add(this.sparkInst);

    // 2c. Instanced shattering glass bulb shards
    const glassGeom = new THREE.OctahedronGeometry(0.022, 0);
    const glassMat = new THREE.MeshPhongMaterial({
      color: 0xe0f2fe,
      emissive: 0xbae6fd,
      emissiveIntensity: 0.55,
      shininess: 140,
      specular: 0xffffff,
      transparent: true,
      opacity: 0.9,
    });
    this.glassInst = new THREE.InstancedMesh(glassGeom, glassMat, MAX_GLASS);
    this.glassInst.frustumCulled = false;
    this.glassInst.count = 0;
    this.scene.add(this.glassInst);

    // 3. Sawdust radial puff texture
    this.sawdustTex = null;
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0.0, 'rgba(235, 206, 160, 0.78)');
      grad.addColorStop(0.5, 'rgba(205, 170, 120, 0.38)');
      grad.addColorStop(1.0, 'rgba(180, 140, 90, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      this.sawdustTex = new THREE.CanvasTexture(c);
    }
  }

  /**
   * Detach a pre-fractured painted wooden piece into world space physics
   */
  spawnDetachedPiece(pieceRoot, worldPos, worldQuat, worldScale, vel, spin) {
    if (!pieceRoot) return;
    if (this.chunks.length >= MAX_CHUNKS) {
      const oldest = this.chunks.shift();
      this.scene.remove(oldest.mesh);
    }

    // Reparent intact pieceRoot directly to scene cleanly at exact world transform
    pieceRoot.position.copy(worldPos);
    pieceRoot.quaternion.copy(worldQuat);
    pieceRoot.scale.copy(worldScale);
    this.scene.add(pieceRoot);

    this.chunks.push({
      mesh: pieceRoot,
      vel: vel.clone(),
      spin: spin.clone(),
      baseScale: worldScale.clone(),
      life: 0,
      maxLife: 1.85,
      bounced: false,
    });
  }

  /**
   * Spray 3D tapered wood splinters + chunky wood chips from exact hitPoint
   */
  spawnWoodSplinters(hitPoint, bulletDir = null, splinterCount = 26, chipCount = 10, power = 1.0) {
    const dir = bulletDir ? bulletDir.clone().normalize() : new THREE.Vector3(0, 0, -1);

    for (let i = 0; i < splinterCount; i++) {
      if (this.splinters.length >= MAX_SPLINTERS) {
        this.splinters.shift();
      }
      const speed = (2.8 + Math.random() * 4.5) * power;
      const vx = dir.x * speed * 0.65 + (Math.random() - 0.5) * 4.2 * power;
      const vy = Math.random() * 3.4 * power + 0.9;
      const vz = dir.z * speed * 0.65 + (Math.random() - 0.5) * 4.0 * power;

      this.splinters.push({
        pos: hitPoint.clone().add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 0.08,
            (Math.random() - 0.5) * 0.08,
            (Math.random() - 0.5) * 0.04
          )
        ),
        vel: new THREE.Vector3(vx, vy, vz),
        rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        spin: new THREE.Vector3(
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 18
        ),
        sx: 0.7 + Math.random() * 0.9,
        sy: 0.7 + Math.random() * 0.8,
        sz: 0.8 + Math.random() * 1.1,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.55,
      });
    }

    for (let i = 0; i < chipCount; i++) {
      if (this.chips.length >= MAX_CHIPS) {
        this.chips.shift();
      }
      const speed = (2.2 + Math.random() * 3.2) * power;
      this.chips.push({
        pos: hitPoint.clone(),
        vel: new THREE.Vector3(
          dir.x * speed * 0.5 + (Math.random() - 0.5) * 3.2 * power,
          Math.random() * 2.8 * power + 0.7,
          dir.z * speed * 0.5 + (Math.random() - 0.5) * 3.0 * power
        ),
        rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        spin: new THREE.Vector3(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14
        ),
        scale: 0.7 + Math.random() * 0.9,
        life: 0,
        maxLife: 1.15 + Math.random() * 0.5,
      });
    }
  }

  /**
   * Warm sawdust haze puffs at exact impact point
   */
  spawnSawdustPuff(hitPoint, count = 6) {
    if (!this.sawdustTex) return;
    for (let i = 0; i < count; i++) {
      if (this.sawdustPuffs.length >= MAX_SAWDUST) {
        const oldest = this.sawdustPuffs.shift();
        this.scene.remove(oldest.sprite);
        oldest.sprite.material.dispose();
      }
      const mat = new THREE.SpriteMaterial({
        map: this.sawdustTex,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(hitPoint).add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.14,
          (Math.random() - 0.5) * 0.14,
          (Math.random() - 0.5) * 0.08
        )
      );
      sprite.scale.setScalar(0.18 + Math.random() * 0.12);
      this.scene.add(sprite);

    this.sawdustPuffs.push({
      sprite,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 0.7,
        0.25 + Math.random() * 0.45,
        (Math.random() - 0.5) * 0.6
      ),
      baseScale: sprite.scale.x,
      life: 0,
      maxLife: 0.55 + Math.random() * 0.3,
    });
  }
}

  /**
   * Bright ricochet sparks when bullets clang off metal boss plating
   */
  spawnMetalSparks(hitPoint, bulletDir = null, count = 20) {
    const dir = bulletDir ? bulletDir.clone().normalize().negate() : new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < count; i++) {
      if (this.sparks.length >= MAX_SPARKS) this.sparks.shift();
      const speed = 4.2 + Math.random() * 5.2;
      this.sparks.push({
        pos: hitPoint.clone(),
        vel: new THREE.Vector3(
          dir.x * speed * 0.55 + (Math.random() - 0.5) * 5.0,
          Math.random() * 3.8 + 0.8,
          dir.z * speed * 0.55 + (Math.random() - 0.5) * 4.5
        ),
        rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        spin: new THREE.Vector3(
          (Math.random() - 0.5) * 24,
          (Math.random() - 0.5) * 24,
          (Math.random() - 0.5) * 24
        ),
        scale: 0.7 + Math.random() * 0.9,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.22,
      });
    }
  }

  /**
   * Sparkling glass shard burst when a boss light bulb shatters
   */
  spawnGlassShatter(hitPoint, bulletDir = null, count = 26) {
    const dir = bulletDir ? bulletDir.clone().normalize() : new THREE.Vector3(0, 0, -1);
    for (let i = 0; i < count; i++) {
      if (this.glassShards.length >= MAX_GLASS) this.glassShards.shift();
      const speed = 2.6 + Math.random() * 3.8;
      this.glassShards.push({
        pos: hitPoint.clone().add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 0.06,
            (Math.random() - 0.5) * 0.06,
            (Math.random() - 0.5) * 0.04
          )
        ),
        vel: new THREE.Vector3(
          dir.x * speed * 0.4 + (Math.random() - 0.5) * 4.2,
          Math.random() * 3.4 + 0.8,
          dir.z * speed * 0.4 + (Math.random() - 0.5) * 3.8
        ),
        rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        spin: new THREE.Vector3(
          (Math.random() - 0.5) * 22,
          (Math.random() - 0.5) * 22,
          (Math.random() - 0.5) * 22
        ),
        scale: 0.65 + Math.random() * 0.85,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.4,
      });
    }
  }

  /**
   * Back-compat burst helper used on bullseye target hits or generic wood impacts
   */
  spawnPopBurst(position, _colorHex = 0xd9a441, count = 20) {
    this.spawnWoodSplinters(position, new THREE.Vector3(0, 0, -1), count, Math.floor(count * 0.4), 1.0);
    this.spawnSawdustPuff(position, 6);
  }

  spawnScorePopup(position, text, colorStr = '#f5d08a') {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 512, 128);
    ctx.font = '900 38px Georgia, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.strokeStyle = '#120d08';
    ctx.lineWidth = 10;
    ctx.strokeText(text, 256, 64);

    ctx.fillStyle = colorStr;
    ctx.fillText(text, 256, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;

    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.copy(position);
    sprite.position.y += 0.35;
    sprite.scale.set(1.25, 0.32, 1.0);
    this.scene.add(sprite);

    this.scorePopups.push({
      sprite,
      texture,
      life: 0,
      maxLife: 1.15,
      baseY: sprite.position.y,
    });
  }

  _stepDebrisList(list, dt, floorOffset = 0.02, restitution = 0.38) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        list.splice(i, 1);
        continue;
      }

      p.vel.y -= 9.8 * dt;
      p.pos.addScaledVector(p.vel, dt);
      p.rot.x += p.spin.x * dt;
      p.rot.y += p.spin.y * dt;
      p.rot.z += p.spin.z * dt;

      const floorY = getStageFloorY(p.pos.z) + floorOffset;
      if (p.pos.y <= floorY) {
        p.pos.y = floorY;
        p.vel.y = Math.abs(p.vel.y) * restitution;
        p.vel.x *= 0.72;
        p.vel.z *= 0.72;
        p.spin.multiplyScalar(0.65);
      }

      if (p.pos.z <= STAGE_BOUNDS.backZ + 0.08) {
        p.pos.z = STAGE_BOUNDS.backZ + 0.08;
        p.vel.z = Math.abs(p.vel.z) * 0.45;
      }
      if (p.pos.x <= STAGE_BOUNDS.minX + 0.08) {
        p.pos.x = STAGE_BOUNDS.minX + 0.08;
        p.vel.x = Math.abs(p.vel.x) * 0.5;
      } else if (p.pos.x >= STAGE_BOUNDS.maxX - 0.08) {
        p.pos.x = STAGE_BOUNDS.maxX - 0.08;
        p.vel.x = -Math.abs(p.vel.x) * 0.5;
      }
    }
  }

  update(dt) {
    // 1. Detached fractured wooden pieces (physics + raked floor & wall bounces)
    for (let i = this.chunks.length - 1; i >= 0; i--) {
      const c = this.chunks[i];
      c.life += dt;
      const progress = c.life / c.maxLife;
      if (progress >= 1.0) {
        this.scene.remove(c.mesh);
        this.chunks.splice(i, 1);
        continue;
      }

      c.vel.y -= 9.8 * dt;
      c.mesh.position.addScaledVector(c.vel, dt);
      c.mesh.rotation.x += c.spin.x * dt;
      c.mesh.rotation.y += c.spin.y * dt;
      c.mesh.rotation.z += c.spin.z * dt;

      const floorY = getStageFloorY(c.mesh.position.z) + 0.05;
      if (c.mesh.position.y <= floorY) {
        c.mesh.position.y = floorY;
        c.vel.y = Math.abs(c.vel.y) * 0.34;
        c.vel.x *= 0.74;
        c.vel.z *= 0.74;
        c.spin.multiplyScalar(0.6);
      }
      if (c.mesh.position.z <= STAGE_BOUNDS.backZ + 0.12) {
        c.mesh.position.z = STAGE_BOUNDS.backZ + 0.12;
        c.vel.z = Math.abs(c.vel.z) * 0.45;
      }

      if (progress > 0.72) {
        const shrink = Math.max(0.001, 1.0 - (progress - 0.72) / 0.28);
        c.mesh.scale.copy(c.baseScale).multiplyScalar(shrink);
      }
    }

    // 2. Instanced Splinters
    this._stepDebrisList(this.splinters, dt, 0.015, 0.40);
    const dummy = this._dummy;
    this.splinterInst.count = this.splinters.length;
    for (let i = 0; i < this.splinters.length; i++) {
      const s = this.splinters[i];
      const fade = s.life > s.maxLife * 0.75 ? Math.max(0.01, 1.0 - (s.life - s.maxLife * 0.75) / (s.maxLife * 0.25)) : 1.0;
      dummy.position.copy(s.pos);
      dummy.rotation.copy(s.rot);
      dummy.scale.set(s.sx * fade, s.sy * fade, s.sz * fade);
      dummy.updateMatrix();
      this.splinterInst.setMatrixAt(i, dummy.matrix);
    }
    this.splinterInst.instanceMatrix.needsUpdate = true;

    // 3. Instanced Wood Chips
    this._stepDebrisList(this.chips, dt, 0.02, 0.36);
    this.chipInst.count = this.chips.length;
    for (let i = 0; i < this.chips.length; i++) {
      const ch = this.chips[i];
      const fade = ch.life > ch.maxLife * 0.75 ? Math.max(0.01, 1.0 - (ch.life - ch.maxLife * 0.75) / (ch.maxLife * 0.25)) : 1.0;
      dummy.position.copy(ch.pos);
      dummy.rotation.copy(ch.rot);
      dummy.scale.setScalar(ch.scale * fade);
      dummy.updateMatrix();
      this.chipInst.setMatrixAt(i, dummy.matrix);
    }
    this.chipInst.instanceMatrix.needsUpdate = true;

    // 3b. Instanced Metal Sparks
    this._stepDebrisList(this.sparks, dt, 0.012, 0.52);
    this.sparkInst.count = this.sparks.length;
    for (let i = 0; i < this.sparks.length; i++) {
      const spk = this.sparks[i];
      const fade = Math.max(0.01, 1.0 - spk.life / spk.maxLife);
      dummy.position.copy(spk.pos);
      dummy.rotation.copy(spk.rot);
      dummy.scale.set(spk.scale * fade, spk.scale * fade, spk.scale * (0.6 + fade * 0.8));
      dummy.updateMatrix();
      this.sparkInst.setMatrixAt(i, dummy.matrix);
    }
    this.sparkInst.instanceMatrix.needsUpdate = true;

    // 3c. Instanced Glass Bulb Shards
    this._stepDebrisList(this.glassShards, dt, 0.016, 0.38);
    this.glassInst.count = this.glassShards.length;
    for (let i = 0; i < this.glassShards.length; i++) {
      const g = this.glassShards[i];
      const fade = g.life > g.maxLife * 0.7 ? Math.max(0.01, 1.0 - (g.life - g.maxLife * 0.7) / (g.maxLife * 0.3)) : 1.0;
      dummy.position.copy(g.pos);
      dummy.rotation.copy(g.rot);
      dummy.scale.setScalar(g.scale * fade);
      dummy.updateMatrix();
      this.glassInst.setMatrixAt(i, dummy.matrix);
    }
    this.glassInst.instanceMatrix.needsUpdate = true;

    // 4. Sawdust Puffs
    for (let i = this.sawdustPuffs.length - 1; i >= 0; i--) {
      const sd = this.sawdustPuffs[i];
      sd.life += dt;
      const p = sd.life / sd.maxLife;
      if (p >= 1.0) {
        this.scene.remove(sd.sprite);
        sd.sprite.material.dispose();
        this.sawdustPuffs.splice(i, 1);
        continue;
      }
      sd.vel.y -= 0.65 * dt;
      sd.sprite.position.addScaledVector(sd.vel, dt);
      sd.sprite.scale.setScalar(sd.baseScale * (1.0 + p * 2.2));
      sd.sprite.material.opacity = 0.72 * (1.0 - p);
    }

    // 5. Score Popups
    for (let i = this.scorePopups.length - 1; i >= 0; i--) {
      const sp = this.scorePopups[i];
      sp.life += dt;
      const p = sp.life / sp.maxLife;
      if (p >= 1.0) {
        this.scene.remove(sp.sprite);
        sp.texture.dispose();
        sp.sprite.material.dispose();
        this.scorePopups.splice(i, 1);
        continue;
      }
      sp.sprite.position.y = sp.baseY + p * 0.65;
      if (p > 0.6) {
        sp.sprite.material.opacity = 1.0 - (p - 0.6) / 0.4;
      }
    }
  }

  clear() {
    this.chunks.forEach((c) => this.scene.remove(c.mesh));
    this.chunks = [];
    this.splinters = [];
    this.chips = [];
    this.sparks = [];
    this.glassShards = [];
    this.splinterInst.count = 0;
    this.chipInst.count = 0;
    this.sparkInst.count = 0;
    this.glassInst.count = 0;

    this.sawdustPuffs.forEach((sd) => {
      this.scene.remove(sd.sprite);
      sd.sprite.material.dispose();
    });
    this.sawdustPuffs = [];

    this.scorePopups.forEach((sp) => {
      this.scene.remove(sp.sprite);
      sp.texture.dispose();
      sp.sprite.material.dispose();
    });
    this.scorePopups = [];
  }
}
