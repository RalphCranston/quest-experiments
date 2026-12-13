import * as THREE from 'three';

// Lightweight pooled 3D particle manager attached to trackRoot (Quest 3 friendly: 1 geometry, small pool)
export class ParticleSystem {
  constructor(parent, maxCount = 180) {
    this.parent = parent;
    this.particles = [];
    this.geo = new THREE.BoxGeometry(0.008, 0.008, 0.008);

    for (let i = 0; i < maxCount; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(this.geo, mat);
      mesh.visible = false;
      parent.add(mesh);
      this.particles.push({
        mesh,
        mat,
        active: false,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.5,
        gravity: 0.45,
        startScale: 1,
      });
    }
    this.cursor = 0;
  }

  spawn(pos, vel, color = 0xffffff, { life = 0.4, scale = 1.0, gravity = 0.45 } = {}) {
    const p = this.particles[this.cursor];
    this.cursor = (this.cursor + 1) % this.particles.length;

    p.active = true;
    p.life = life;
    p.maxLife = life;
    p.vx = vel.x;
    p.vy = vel.y;
    p.vz = vel.z;
    p.gravity = gravity;
    p.startScale = scale;

    p.mat.color.setHex(color);
    p.mat.opacity = 1;
    p.mesh.position.copy(pos);
    p.mesh.scale.setScalar(scale);
    p.mesh.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    p.mesh.visible = true;
  }

  burst(pos, count, color, { speed = 0.25, upward = 0.18, life = 0.42, scale = 1.0, gravity = 0.55 } = {}) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      this.spawn(
        pos,
        {
          x: Math.cos(ang) * spd,
          y: upward * (0.4 + Math.random() * 0.8),
          z: Math.sin(ang) * spd,
        },
        color,
        { life: life * (0.75 + Math.random() * 0.5), scale, gravity }
      );
    }
  }

  update(dt) {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += 6 * dt;
      p.mesh.rotation.y += 5 * dt;

      const t = p.life / p.maxLife;
      p.mat.opacity = Math.min(1, t * 1.4);
      p.mesh.scale.setScalar(p.startScale * (0.35 + 0.65 * t));
    }
  }
}
