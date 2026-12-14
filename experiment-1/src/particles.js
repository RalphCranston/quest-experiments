import * as THREE from 'three';

export class ParticleManager {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.rings = [];
    this.scorePopups = [];

    // Shared geometries and materials for confetti
    this.confettiGeom = new THREE.PlaneGeometry(0.045, 0.03);
    this.ringGeom = new THREE.RingGeometry(0.04, 0.08, 16);
    this.puffGeom = new THREE.SphereGeometry(0.04, 6, 6);

    // Pooled MeshBasicMaterials by color hex
    this.materialPool = new Map();
    this.sharedRingMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.sharedLeakRingMat = new THREE.MeshBasicMaterial({
      color: 0xcccccc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });

    // Reusable canvas for score popups
    if (typeof document !== 'undefined') {
      this.popupCanvas = document.createElement('canvas');
      this.popupCanvas.width = 256;
      this.popupCanvas.height = 128;
      this.popupCtx = this.popupCanvas.getContext('2d');
    }
  }

  getConfettiMaterial(colorHex) {
    let mat = this.materialPool.get(colorHex);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });
      this.materialPool.set(colorHex, mat);
    }
    return mat;
  }

  // Spawn rubber confetti shards on balloon pop (reduced to 24 shards, 45 for bear)
  spawnPopBurst(position, primaryColor = 0xd97706, count = 24) {
    const baseCol = new THREE.Color(primaryColor);
    const paletteHexes = [
      baseCol.getHex(),
      baseCol.clone().offsetHSL(0.05, 0.1, 0.1).getHex(),
      baseCol.clone().offsetHSL(-0.05, -0.1, -0.1).getHex(),
      0xfff3b0, // cream/gold latex reflection shard
      0xffffff, // glossy highlight shard
    ];

    for (let i = 0; i < count; i++) {
      if (this.particles.length >= 180) {
        const oldest = this.particles.shift();
        this.scene.remove(oldest.mesh);
      }
      const hex = paletteHexes[i % paletteHexes.length];
      const mat = this.getConfettiMaterial(hex);

      const mesh = new THREE.Mesh(this.confettiGeom, mat);
      mesh.position.copy(position);

      // Random jitter at origin
      mesh.position.x += (Math.random() - 0.5) * 0.12;
      mesh.position.y += (Math.random() - 0.5) * 0.12;
      mesh.position.z += (Math.random() - 0.5) * 0.12;

      // Random spherical blast velocity with upward lift
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = 2.0 + Math.random() * 3.8;

      const vx = Math.sin(phi) * Math.cos(theta) * speed;
      const vy = Math.abs(Math.cos(phi)) * speed * 1.2 + 0.8; // extra pop upward
      const vz = Math.sin(phi) * Math.sin(theta) * speed;

      const particle = {
        mesh,
        vel: new THREE.Vector3(vx, vy, vz),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 18,
          (Math.random() - 0.5) * 18
        ),
        life: 0,
        maxLife: 0.75 + Math.random() * 0.5,
        scale: 0.8 + Math.random() * 0.6,
      };

      mesh.scale.setScalar(particle.scale);
      this.scene.add(mesh);
      this.particles.push(particle);
    }

    // Expanding shock ring using shared material
    const ringMesh = new THREE.Mesh(this.ringGeom, this.sharedRingMat);
    ringMesh.position.copy(position);
    ringMesh.lookAt(position.x, position.y + 1, position.z); // align ring
    this.scene.add(ringMesh);

    this.rings.push({
      mesh: ringMesh,
      scale: 0.1,
      maxScale: 1.1,
      life: 0,
      maxLife: 0.28,
    });
  }

  // Spawn air-leak puff when an animal is wounded (leaking high-pressure latex air)
  spawnAirLeakPuff(position, primaryColor = 0xffffff, count = 14) {
    const colHex = typeof primaryColor === 'number' ? primaryColor : new THREE.Color(primaryColor).getHex();
    const mat = this.getConfettiMaterial(colHex);

    for (let i = 0; i < count; i++) {
      if (this.particles.length >= 180) {
        const oldest = this.particles.shift();
        this.scene.remove(oldest.mesh);
      }
      const mesh = new THREE.Mesh(this.puffGeom, mat);
      mesh.position.copy(position);

      mesh.position.x += (Math.random() - 0.5) * 0.08;
      mesh.position.y += (Math.random() - 0.5) * 0.08;
      mesh.position.z += (Math.random() - 0.5) * 0.08;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = 1.2 + Math.random() * 2.2;

      const vx = Math.sin(phi) * Math.cos(theta) * speed;
      const vy = Math.cos(phi) * speed + 0.5;
      const vz = Math.sin(phi) * Math.sin(theta) * speed;

      const particle = {
        mesh,
        vel: new THREE.Vector3(vx, vy, vz),
        rotVel: new THREE.Vector3(0, 0, 0),
        life: 0,
        maxLife: 0.35 + Math.random() * 0.25,
        scale: 0.6 + Math.random() * 0.6,
      };

      mesh.scale.setScalar(particle.scale);
      this.scene.add(mesh);
      this.particles.push(particle);
    }

    // Expanding wispy shock ring using shared material
    const ringMesh = new THREE.Mesh(this.ringGeom, this.sharedLeakRingMat);
    ringMesh.position.copy(position);
    ringMesh.lookAt(position.x, position.y + 1, position.z);
    this.scene.add(ringMesh);

    this.rings.push({
      mesh: ringMesh,
      scale: 0.05,
      maxScale: 0.65,
      life: 0,
      maxLife: 0.2,
    });
  }

  // Floating 3D score popup (+100, +150 BONUS!, etc.)
  spawnScorePopup(position, text, colorStr = '#fbbf24') {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, 256, 128);

    // Thick stroke outline for crisp readability against any background
    ctx.font = '900 42px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 10;
    ctx.strokeText(text, 128, 64);

    ctx.fillStyle = colorStr;
    ctx.fillText(text, 128, 64);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;

    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    });

    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.copy(position);
    sprite.position.y += 0.3; // slightly above hit point
    sprite.scale.set(0.8, 0.4, 1.0);

    this.scene.add(sprite);
    this.scorePopups.push({
      sprite,
      texture,
      life: 0,
      maxLife: 1.1,
      baseY: sprite.position.y,
    });
  }

  update(dt) {
    // 1. Confetti shards
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      const progress = p.life / p.maxLife;

      if (progress >= 1.0) {
        this.scene.remove(p.mesh);
        // Do not dispose pooled shared material!
        this.particles.splice(i, 1);
        continue;
      }

      // Physics: gravity + air drag
      p.vel.y -= 7.5 * dt;
      p.vel.x *= Math.pow(0.96, dt * 60);
      p.vel.z *= Math.pow(0.96, dt * 60);

      p.mesh.position.addScaledVector(p.vel, dt);

      // Tumbling rotation
      p.mesh.rotation.x += p.rotVel.x * dt;
      p.mesh.rotation.y += p.rotVel.y * dt;
      p.mesh.rotation.z += p.rotVel.z * dt;

      // Shrink to zero as life expires
      const currentScale = Math.max(0.001, p.scale * (1.0 - Math.pow(progress, 1.8)));
      p.mesh.scale.setScalar(currentScale);
    }

    // 2. Shock rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life += dt;
      const progress = r.life / r.maxLife;

      if (progress >= 1.0) {
        this.scene.remove(r.mesh);
        this.rings.splice(i, 1);
        continue;
      }

      const currentScale = THREE.MathUtils.lerp(0.1, r.maxScale, Math.sin((progress * Math.PI) / 2));
      r.mesh.scale.setScalar(currentScale);
    }

    // 3. Score popups
    for (let i = this.scorePopups.length - 1; i >= 0; i--) {
      const sp = this.scorePopups[i];
      sp.life += dt;
      const progress = sp.life / sp.maxLife;

      if (progress >= 1.0) {
        this.scene.remove(sp.sprite);
        sp.texture.dispose();
        sp.sprite.material.dispose();
        this.scorePopups.splice(i, 1);
        continue;
      }

      // Drift upward and scale up slightly at spawn
      sp.sprite.position.y = sp.baseY + progress * 0.6;
      const popScale = 1.0 + Math.sin(Math.min(progress * 4, 1.0) * (Math.PI / 2)) * 0.25;
      sp.sprite.scale.set(0.8 * popScale, 0.4 * popScale, 1.0);

      if (progress > 0.6) {
        const fade = 1.0 - (progress - 0.6) / 0.4;
        sp.sprite.material.opacity = fade;
      }
    }
  }

  clear() {
    this.particles.forEach((p) => {
      this.scene.remove(p.mesh);
    });
    this.particles = [];

    this.rings.forEach((r) => {
      this.scene.remove(r.mesh);
    });
    this.rings = [];

    this.scorePopups.forEach((sp) => {
      this.scene.remove(sp.sprite);
      sp.texture.dispose();
      sp.sprite.material.dispose();
    });
    this.scorePopups = [];
  }
}
