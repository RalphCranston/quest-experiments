import * as THREE from 'three';

export class ParticleManager {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.rings = [];
    this.scorePopups = [];

    // Shared geometries and materials for confetti
    this.confettiGeom = new THREE.PlaneGeometry(0.045, 0.03);
    this.ringGeom = new THREE.RingGeometry(0.04, 0.08, 24);

    // Reusable canvas for score popups
    this.popupCanvas = document.createElement('canvas');
    this.popupCanvas.width = 256;
    this.popupCanvas.height = 128;
    this.popupCtx = this.popupCanvas.getContext('2d');
  }

  // Spawn rubber confetti shards on balloon pop
  spawnPopBurst(position, primaryColor = 0xd97706, count = 40) {
    const palette = [
      new THREE.Color(primaryColor),
      new THREE.Color(primaryColor).offsetHSL(0.05, 0.1, 0.1),
      new THREE.Color(primaryColor).offsetHSL(-0.05, -0.1, -0.1),
      new THREE.Color(0xfff3b0), // cream/gold latex reflection shard
      new THREE.Color(0xffffff), // glossy highlight shard
    ];

    for (let i = 0; i < count; i++) {
      const col = palette[Math.floor(Math.random() * palette.length)];
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });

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

    // Expanding shock ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(this.ringGeom, ringMat);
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
  spawnAirLeakPuff(position, primaryColor = 0xffffff, count = 18) {
    const puffGeom = new THREE.SphereGeometry(0.04, 6, 6);
    const col = new THREE.Color(primaryColor);

    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      });

      const mesh = new THREE.Mesh(puffGeom, mat);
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

    // Expanding wispy shock ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xcccccc,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(this.ringGeom, ringMat);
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
        p.mesh.material.dispose();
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

      // Fade out
      const alpha = 1.0 - Math.pow(progress, 2.5);
      p.mesh.material.opacity = alpha * 0.95;
      const currentScale = p.scale * (1.0 - progress * 0.35);
      p.mesh.scale.setScalar(currentScale);
    }

    // 2. Shock rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life += dt;
      const progress = r.life / r.maxLife;

      if (progress >= 1.0) {
        this.scene.remove(r.mesh);
        r.mesh.material.dispose();
        this.rings.splice(i, 1);
        continue;
      }

      const currentScale = THREE.MathUtils.lerp(0.1, r.maxScale, Math.sin((progress * Math.PI) / 2));
      r.mesh.scale.setScalar(currentScale);
      r.mesh.material.opacity = (1.0 - progress) * 0.85;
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
      p.mesh.material.dispose();
    });
    this.particles = [];

    this.rings.forEach((r) => {
      this.scene.remove(r.mesh);
      r.mesh.material.dispose();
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
