import * as THREE from 'three';
import { STAGE_BOUNDS, getStageFloorY } from './woodenStage.js';
import { sound } from './audio.js';

export function getSnowFloorY(x, z) {
  return getStageFloorY(z) + 0.30 + Math.sin(x * 0.55) * 0.05 + Math.cos(z * 0.45) * 0.04;
}

export function getWaterFloorY(z) {
  return getStageFloorY(z) + 0.14;
}

/**
 * BonusWeatherSystem: Dramatic weather transformations strictly for Bonus Rounds
 * - 'storm' (Temperate Bonus): Dark thunderstorm, lightning bolt + thunder, flooded floor, 260 rain streaks + ripples
 * - 'blizzard' (Mountain Bonus): Thick sculpted snow blanket + 260 swirling snowflakes
 * - 'sunsteam' (Jungle Bonus): Bright blazing sunbeams + rising jungle steam mist
 * - 'none': Hidden cleanly with 0 draw calls during regular rounds
 */
export class BonusWeatherSystem {
  constructor(scene, lights = {}) {
    this.scene = scene;
    this.lights = lights;
    this.mode = 'none';
    this.time = 0;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.stormGroup = new THREE.Group();
    this.blizzardGroup = new THREE.Group();
    this.sunsteamGroup = new THREE.Group();
    this.abyssGroup = new THREE.Group();
    this.stormGroup.visible = false;
    this.blizzardGroup.visible = false;
    this.sunsteamGroup.visible = false;
    this.abyssGroup.visible = false;
    this.group.add(this.stormGroup, this.blizzardGroup, this.sunsteamGroup, this.abyssGroup);

    this._dummy = new THREE.Object3D();
    this.lightningTimer = 1.4;
    this.lightningFlash = 0;
    this.lightningActive = false;

    this._buildStorm();
    this._buildBlizzard();
    this._buildSunsteam();
    this._buildAbyssPlankton();
  }

  _buildStorm() {
    const { minX, maxX, frontZ, backZ } = STAGE_BOUNDS;
    const hallW = maxX - minX;
    const hallD = frontZ - backZ;
    const centerZ = (frontZ + backZ) * 0.5;

    // 1. Flooded glistening water layer across raked stage floor
    const waterGeom = new THREE.PlaneGeometry(hallW, hallD, 16, 18);
    waterGeom.rotateX(-Math.PI / 2);
    const pos = waterGeom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const wz = pos.getZ(i) + centerZ;
      pos.setY(i, getWaterFloorY(wz));
    }
    waterGeom.computeVertexNormals();
    const waterMat = new THREE.MeshPhongMaterial({
      color: 0x16314a,
      specular: 0xaad4ff,
      shininess: 110,
      transparent: true,
      opacity: 0.78,
    });
    const waterMesh = new THREE.Mesh(waterGeom, waterMat);
    waterMesh.position.set(0, 0, centerZ);
    waterMesh.receiveShadow = true;
    this.stormGroup.add(waterMesh);

    // 2. 260 Instanced slanted rain streaks
    const rainGeom = new THREE.CylinderGeometry(0.004, 0.004, 0.52, 4);
    const rainMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    this.rainCount = 260;
    this.rainInst = new THREE.InstancedMesh(rainGeom, rainMat, this.rainCount);
    this.rainInst.frustumCulled = false;
    this.rainState = [];
    for (let i = 0; i < this.rainCount; i++) {
      this.rainState.push({
        x: (Math.random() - 0.5) * 14.5,
        y: Math.random() * 5.6,
        z: -2.0 - Math.random() * 16.5,
        speed: 15.0 + Math.random() * 4.0,
      });
    }
    this.stormGroup.add(this.rainInst);

    // 3. 36 Instanced expanding raindrop splash rings on water
    const rippleGeom = new THREE.RingGeometry(0.04, 0.068, 12);
    rippleGeom.rotateX(-Math.PI / 2);
    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.rippleCount = 36;
    this.rippleInst = new THREE.InstancedMesh(rippleGeom, rippleMat, this.rippleCount);
    this.rippleInst.frustumCulled = false;
    this.rippleState = [];
    for (let i = 0; i < this.rippleCount; i++) {
      const z = -2.2 - Math.random() * 15.5;
      this.rippleState.push({
        x: (Math.random() - 0.5) * 14.0,
        z,
        phase: Math.random(),
        speed: 1.4 + Math.random() * 0.9,
      });
    }
    this.stormGroup.add(this.rippleInst);

    // 4. Jagged 3D lightning bolt + overhead flash PointLight
    const boltPts = [
      new THREE.Vector3(0, 5.5, 0),
      new THREE.Vector3(-0.35, 4.3, 0.1),
      new THREE.Vector3(0.28, 3.3, -0.05),
      new THREE.Vector3(-0.22, 2.2, 0.08),
      new THREE.Vector3(0.18, 1.1, 0),
      new THREE.Vector3(-0.08, 0.2, 0),
    ];
    const boltGeom = new THREE.BufferGeometry();
    const boltVerts = [];
    for (let i = 0; i < boltPts.length - 1; i++) {
      const a = boltPts[i];
      const b = boltPts[i + 1];
      boltVerts.push(
        a.x - 0.05, a.y, a.z,
        a.x + 0.05, a.y, a.z,
        b.x + 0.03, b.y, b.z,
        a.x - 0.05, a.y, a.z,
        b.x + 0.03, b.y, b.z,
        b.x - 0.03, b.y, b.z
      );
    }
    boltGeom.setAttribute('position', new THREE.Float32BufferAttribute(boltVerts, 3));
    this.lightningBolt = new THREE.Mesh(
      boltGeom,
      new THREE.MeshBasicMaterial({ color: 0xf0f9ff, side: THREE.DoubleSide })
    );
    this.lightningBolt.visible = false;
    this.stormGroup.add(this.lightningBolt);

    this.lightningLight = new THREE.PointLight(0xdbeafe, 0.0, 26);
    this.lightningLight.position.set(0, 4.9, -9.5);
    this.stormGroup.add(this.lightningLight);
  }

  _buildBlizzard() {
    const { minX, maxX, frontZ, backZ } = STAGE_BOUNDS;
    const hallW = maxX - minX;
    const hallD = frontZ - backZ;
    const centerZ = (frontZ + backZ) * 0.5;

    // 1. Thick sculpted white snowdrift layer over the hall floor
    const snowFloorGeom = new THREE.PlaneGeometry(hallW, hallD, 24, 24);
    snowFloorGeom.rotateX(-Math.PI / 2);
    const pos = snowFloorGeom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i);
      const wz = pos.getZ(i) + centerZ;
      pos.setY(i, getSnowFloorY(wx, wz));
    }
    snowFloorGeom.computeVertexNormals();
    const snowFloorMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
    const snowFloor = new THREE.Mesh(snowFloorGeom, snowFloorMat);
    snowFloor.position.set(0, 0, centerZ);
    snowFloor.receiveShadow = true;
    this.blizzardGroup.add(snowFloor);

    // 2. 260 Instanced swirling snowflakes
    const flakeGeom = new THREE.OctahedronGeometry(0.032, 0);
    const flakeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.90,
      depthWrite: false,
    });
    this.snowCount = 260;
    this.snowInst = new THREE.InstancedMesh(flakeGeom, flakeMat, this.snowCount);
    this.snowInst.frustumCulled = false;
    this.snowState = [];
    for (let i = 0; i < this.snowCount; i++) {
      this.snowState.push({
        x: (Math.random() - 0.5) * 14.8,
        y: 0.3 + Math.random() * 5.2,
        z: -2.0 - Math.random() * 16.5,
        fallSpeed: 1.6 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        scale: 0.65 + Math.random() * 0.75,
      });
    }
    this.blizzardGroup.add(this.snowInst);
  }

  _buildSunsteam() {
    // 1. 5 Golden volumetric diagonal sunbeams from roof into gallery
    const beamGeom = new THREE.ConeGeometry(1.15, 6.2, 12, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.sunbeams = [];
    [-4.6, -2.2, 0.2, 2.6, 4.8].forEach((bx, i) => {
      const beam = new THREE.Mesh(beamGeom, beamMat);
      beam.position.set(bx, 2.9, -6.0 - i * 2.3);
      beam.rotation.z = 0.22;
      beam.rotation.x = 0.14;
      this.sunsteamGroup.add(beam);
      this.sunbeams.push(beam);
    });

    // 2. 24 Rising warm humid tropical steam/mist sprites
    let steamTex = null;
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
      grad.addColorStop(0.0, 'rgba(255, 252, 232, 0.36)');
      grad.addColorStop(0.55, 'rgba(254, 243, 199, 0.14)');
      grad.addColorStop(1.0, 'rgba(254, 243, 199, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      steamTex = new THREE.CanvasTexture(c);
    }

    const steamMat = new THREE.SpriteMaterial({
      map: steamTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.steamSprites = [];
    for (let i = 0; i < 24; i++) {
      const sp = new THREE.Sprite(steamMat);
      const sx = (Math.random() - 0.5) * 12.8;
      const sz = -2.8 - Math.random() * 14.5;
      const sy = 0.3 + Math.random() * 3.1;
      sp.position.set(sx, sy, sz);
      const sc = 1.4 + Math.random() * 1.4;
      sp.scale.set(sc, sc * 0.72, 1);
      this.sunsteamGroup.add(sp);
      this.steamSprites.push({
        sprite: sp,
        baseX: sx,
        speedY: 0.45 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  _buildAbyssPlankton() {
    // 280 Instanced drifting phosphorescent starry plankton flecks (1 draw call)
    const plankGeom = new THREE.OctahedronGeometry(0.018, 0);
    const plankMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.90,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.planktonCount = 280;
    this.planktonInst = new THREE.InstancedMesh(plankGeom, plankMat, this.planktonCount);
    this.planktonInst.frustumCulled = false;
    this.planktonState = [];
    for (let i = 0; i < this.planktonCount; i++) {
      this.planktonState.push({
        x: (Math.random() - 0.5) * 14.8,
        y: 0.25 + Math.random() * 4.8,
        z: -2.2 - Math.random() * 16.0,
        speedY: 0.14 + Math.random() * 0.26,
        phase: Math.random() * Math.PI * 2,
        scale: 0.55 + Math.random() * 0.95,
      });
    }
    this.abyssGroup.add(this.planktonInst);
  }

  setMode(mode = 'none') {
    const valid =
      mode === 'storm' || mode === 'blizzard' || mode === 'sunsteam' || mode === 'abyss'
        ? mode
        : 'none';
    this.mode = valid;

    this.stormGroup.visible = valid === 'storm';
    this.blizzardGroup.visible = valid === 'blizzard';
    this.sunsteamGroup.visible = valid === 'sunsteam';
    this.abyssGroup.visible = valid === 'abyss';

    if (valid !== 'storm') {
      this.lightningFlash = 0;
      this.lightningLight.intensity = 0;
      this.lightningBolt.visible = false;
    } else {
      this.lightningTimer = 1.2 + Math.random() * 1.4;
    }

    const { hemiLight, keyLight, warmFillNear, warmFillFar } = this.lights;
    if (valid === 'storm') {
      if (hemiLight) {
        hemiLight.color.setHex(0x475569);
        hemiLight.groundColor.setHex(0x09111e);
        hemiLight.intensity = 0.34;
      }
      if (keyLight) {
        keyLight.color.setHex(0x94a3b8);
        keyLight.intensity = 0.42;
      }
      if (warmFillNear) {
        warmFillNear.color.setHex(0x60a5fa);
        warmFillNear.intensity = 0.55;
      }
      if (warmFillFar) {
        warmFillFar.color.setHex(0x3b82f6);
        warmFillFar.intensity = 0.55;
      }
      this.scene.fog = new THREE.FogExp2(0x0b1220, 0.028);
      if (this.scene.background?.setHex) this.scene.background.setHex(0x070b14);
    } else if (valid === 'blizzard') {
      if (hemiLight) {
        hemiLight.color.setHex(0xe2e8f0);
        hemiLight.groundColor.setHex(0xcbd5e1);
        hemiLight.intensity = 0.92;
      }
      if (keyLight) {
        keyLight.color.setHex(0xf8fafc);
        keyLight.intensity = 0.98;
      }
      if (warmFillNear) {
        warmFillNear.color.setHex(0xbae6fd);
        warmFillNear.intensity = 0.95;
      }
      if (warmFillFar) {
        warmFillFar.color.setHex(0xe0f2fe);
        warmFillFar.intensity = 0.95;
      }
      this.scene.fog = new THREE.FogExp2(0xcbd5e1, 0.032);
      if (this.scene.background?.setHex) this.scene.background.setHex(0x94a3b8);
    } else if (valid === 'sunsteam') {
      if (hemiLight) {
        hemiLight.color.setHex(0xfef9c3);
        hemiLight.groundColor.setHex(0x3f6212);
        hemiLight.intensity = 1.15;
      }
      if (keyLight) {
        keyLight.color.setHex(0xfffbeb);
        keyLight.intensity = 2.05;
      }
      if (warmFillNear) {
        warmFillNear.color.setHex(0xfde047);
        warmFillNear.intensity = 1.65;
      }
      if (warmFillFar) {
        warmFillFar.color.setHex(0xfacc15);
        warmFillFar.intensity = 1.65;
      }
      this.scene.fog = new THREE.FogExp2(0x3a4a2a, 0.022);
      if (this.scene.background?.setHex) this.scene.background.setHex(0x28361c);
    } else if (valid === 'abyss') {
      if (hemiLight) {
        hemiLight.color.setHex(0x0c4a6e);
        hemiLight.groundColor.setHex(0x020617);
        hemiLight.intensity = 0.18;
      }
      if (keyLight) {
        keyLight.color.setHex(0x0284c7);
        keyLight.intensity = 0.10;
      }
      if (warmFillNear) {
        warmFillNear.color.setHex(0x0369a1);
        warmFillNear.intensity = 0.28;
      }
      if (warmFillFar) {
        warmFillFar.color.setHex(0x0369a1);
        warmFillFar.intensity = 0.28;
      }
      this.scene.fog = new THREE.FogExp2(0x020c1b, 0.056);
      if (this.scene.background?.setHex) this.scene.background.setHex(0x010712);
    } else {
      // Restore normal intensities; main.js applyBiomePresentation restores biome colors/fog
      if (hemiLight) hemiLight.intensity = 0.62;
      if (keyLight) keyLight.intensity = 1.35;
      if (warmFillNear) warmFillNear.intensity = 1.2;
      if (warmFillFar) warmFillFar.intensity = 1.4;
    }
  }

  update(dt) {
    if (this.mode === 'none') return;
    this.time += dt;
    const dummy = this._dummy;

    if (this.mode === 'storm') {
      for (let i = 0; i < this.rainCount; i++) {
        const r = this.rainState[i];
        r.y -= r.speed * dt;
        r.x -= 1.4 * dt;
        if (r.y < getWaterFloorY(r.z)) {
          r.y = 5.4 + Math.random() * 0.6;
          r.x = (Math.random() - 0.5) * 14.5;
        }
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(0, 0, -0.09);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        this.rainInst.setMatrixAt(i, dummy.matrix);
      }
      this.rainInst.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < this.rippleCount; i++) {
        const rp = this.rippleState[i];
        rp.phase += rp.speed * dt;
        if (rp.phase >= 1.0) {
          rp.phase = 0;
          rp.x = (Math.random() - 0.5) * 14.0;
          rp.z = -2.2 - Math.random() * 15.5;
        }
        const sc = 0.4 + rp.phase * 2.8;
        dummy.position.set(rp.x, getWaterFloorY(rp.z) + 0.015, rp.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sc, 1, sc);
        dummy.updateMatrix();
        this.rippleInst.setMatrixAt(i, dummy.matrix);
      }
      this.rippleInst.instanceMatrix.needsUpdate = true;

      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 2.2 + Math.random() * 2.0;
        this.lightningFlash = 0.28;
        this.lightningBolt.position.set((Math.random() - 0.5) * 9.5, 0, -9.0 - Math.random() * 7.5);
        this.lightningLight.position.set(this.lightningBolt.position.x, 4.9, this.lightningBolt.position.z + 1.5);
        sound.playThunderclap();
      }
      if (this.lightningFlash > 0) {
        this.lightningFlash = Math.max(0, this.lightningFlash - dt);
        const flicker =
          (this.lightningFlash > 0.20 || (this.lightningFlash > 0.07 && this.lightningFlash < 0.14)) ? 1 : 0;
        this.lightningBolt.visible = flicker === 1;
        this.lightningLight.intensity = flicker ? 9.5 : 0.0;
        if (this.lights.keyLight) {
          this.lights.keyLight.intensity = flicker ? 2.6 : 0.42;
        }
      } else {
        this.lightningBolt.visible = false;
        this.lightningLight.intensity = 0;
      }
      return;
    }

    if (this.mode === 'blizzard') {
      for (let i = 0; i < this.snowCount; i++) {
        const s = this.snowState[i];
        s.y -= s.fallSpeed * dt;
        s.x += (Math.sin(this.time * 1.4 + s.phase) * 0.9 - 0.45) * dt;
        if (s.x < -7.6) s.x = 7.4;
        if (s.y < getSnowFloorY(s.x, s.z)) {
          s.y = 5.4 + Math.random() * 0.4;
          s.x = (Math.random() - 0.5) * 14.8;
        }
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(this.time + s.phase, this.time * 0.7, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        this.snowInst.setMatrixAt(i, dummy.matrix);
      }
      this.snowInst.instanceMatrix.needsUpdate = true;
      return;
    }

    if (this.mode === 'sunsteam') {
      for (let i = 0; i < this.sunbeams.length; i++) {
        this.sunbeams[i].material.opacity = 0.09 + Math.sin(this.time * 1.6 + i) * 0.025;
      }
      for (let i = 0; i < this.steamSprites.length; i++) {
        const st = this.steamSprites[i];
        st.sprite.position.y += st.speedY * dt;
        st.sprite.position.x = st.baseX + Math.sin(this.time * 0.9 + st.phase) * 0.42;
        if (st.sprite.position.y > 3.6) {
          st.sprite.position.y = 0.25;
        }
      }
      return;
    }

    if (this.mode === 'abyss') {
      for (let i = 0; i < this.planktonCount; i++) {
        const p = this.planktonState[i];
        p.y += p.speedY * dt;
        if (p.y > 5.25) {
          p.y = 0.25;
          p.x = (Math.random() - 0.5) * 14.8;
        }
        const px = p.x + Math.sin(this.time * 1.15 + p.phase) * 0.24;
        const pulse = p.scale * (0.78 + Math.sin(this.time * 3.8 + p.phase) * 0.28);
        dummy.position.set(px, p.y, p.z);
        dummy.rotation.set(this.time * 0.7 + p.phase, this.time * 0.5, 0);
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        this.planktonInst.setMatrixAt(i, dummy.matrix);
      }
      this.planktonInst.instanceMatrix.needsUpdate = true;
    }
  }
}
