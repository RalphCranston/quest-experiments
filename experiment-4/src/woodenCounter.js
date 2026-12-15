import * as THREE from 'three';
import { getTexture } from './assets.js';

/**
 * WoodenCounter: Low Weathered-Oak Shooting Gallery Bar at z = -1.6
 * - Countertop height: 0.78m (~30.5 in), slim 0.30m depth
 * - Unobstructed center top surface so ground critters at z = -4.8 are clearly visible
 * - Heavy timber framing posts at x = +-3.8 supporting rustic beam & "TIMBERLINE GALLERY" sign
 */
export class WoodenCounter {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.set(0, 0, -1.6);
    this.scene.add(this.group);

    this.lights = [];

    const floorTex = getTexture('wood_stage_floor');
    const rawWoodTex = getTexture('wood_plywood_raw');

    this.oakDark = new THREE.MeshLambertMaterial({
      color: 0x4b3320,
      map: floorTex || null,
    });
    this.oakTop = new THREE.MeshLambertMaterial({
      color: 0x6b4628,
      map: rawWoodTex || null,
    });
    this.ironMat = new THREE.MeshPhongMaterial({
      color: 0x222327,
      shininess: 48,
      specular: 0x555555,
    });
    this.brassMat = new THREE.MeshPhongMaterial({
      color: 0xc59234,
      shininess: 85,
      specular: 0xfef08a,
    });

    this._buildLowCounter();
    this._buildTimberFrame();
    this._buildWoodenSign();
    this._buildSideProps();
  }

  _buildLowCounter() {
    const counterWidth = 7.6;
    const counterHeight = 0.78;
    const counterDepth = 0.30;

    // Slim oak countertop at y = 0.78m
    const topMesh = new THREE.Mesh(
      new THREE.BoxGeometry(counterWidth, 0.06, counterDepth),
      this.oakTop
    );
    topMesh.position.set(0, counterHeight - 0.03, 0);
    topMesh.receiveShadow = true;
    this.group.add(topMesh);

    // Forged iron edge trim along top edge facing player
    const ironTrim = new THREE.Mesh(
      new THREE.BoxGeometry(counterWidth + 0.04, 0.02, 0.025),
      this.ironMat
    );
    ironTrim.position.set(0, counterHeight - 0.01, counterDepth * 0.5 + 0.008);
    this.group.add(ironTrim);

    // Weathered plank front apron (from y = 0 to 0.75)
    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(counterWidth, counterHeight - 0.04, 0.08),
      this.oakDark
    );
    apron.position.set(0, (counterHeight - 0.04) * 0.5, counterDepth * 0.5 - 0.04);
    this.group.add(apron);

    // Vertical timber ribs across apron (batched InstancedMesh)
    const ribCount = 15;
    const ribGeom = new THREE.BoxGeometry(0.055, counterHeight - 0.10, 0.025);
    const ribs = new THREE.InstancedMesh(ribGeom, this.oakTop, ribCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < ribCount; i++) {
      const rx = -3.5 + (i / (ribCount - 1)) * 7.0;
      dummy.position.set(rx, (counterHeight - 0.04) * 0.5, counterDepth * 0.5 + 0.005);
      dummy.updateMatrix();
      ribs.setMatrixAt(i, dummy.matrix);
    }
    ribs.instanceMatrix.needsUpdate = true;
    this.group.add(ribs);

    // Iron base kickplate
    const kick = new THREE.Mesh(
      new THREE.BoxGeometry(counterWidth, 0.07, 0.04),
      this.ironMat
    );
    kick.position.set(0, 0.035, counterDepth * 0.5);
    this.group.add(kick);
  }

  _buildTimberFrame() {
    const postX = 3.85;
    const beamY = 3.25;

    [-1, 1].forEach((side) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(side * postX, 0, 0);
      this.group.add(pGroup);

      // Heavy timber vertical beam
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, beamY + 0.35, 0.24),
        this.oakDark
      );
      post.position.y = (beamY + 0.35) * 0.5;
      post.castShadow = true;
      pGroup.add(post);

      // Iron strap bands
      [0.4, 1.4, 2.5].forEach((by) => {
        const band = new THREE.Mesh(
          new THREE.BoxGeometry(0.265, 0.04, 0.265),
          this.ironMat
        );
        band.position.y = by;
        pGroup.add(band);
      });

      // Warm lantern sconce mounted mid-post
      const sconceArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), this.ironMat);
      sconceArm.position.set(-side * 0.16, 2.15, 0.14);
      pGroup.add(sconceArm);

      const globeMat = new THREE.MeshBasicMaterial({ color: 0xffcc77 });
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), globeMat);
      globe.position.set(-side * 0.20, 2.08, 0.16);
      pGroup.add(globe);
      this.lights.push({ mesh: globe, phase: side > 0 ? 0.0 : 1.7 });
    });

    // Overhead solid timber lintel beam at y = 3.25
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.24, 0.26), this.oakDark);
    lintel.position.set(0, beamY, 0);
    this.group.add(lintel);

    // Scoreboard hanging iron chains
    [-0.95, 0.95].forEach((cx) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.45, 6), this.ironMat);
      rod.position.set(cx, 3.06, -0.08);
      this.group.add(rod);
    });
  }

  _buildWoodenSign() {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');

    // Dark stained cedar backing
    ctx.fillStyle = '#24160e';
    ctx.fillRect(0, 0, 1024, 192);
    ctx.strokeStyle = '#92622e';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 1008, 176);

    ctx.font = '900 66px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#090604';
    ctx.fillText('TIMBERLINE GALLERY', 515, 99);
    ctx.fillStyle = '#f5d08a';
    ctx.fillText('TIMBERLINE GALLERY', 512, 96);

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 0.52),
      new THREE.MeshLambertMaterial({ map: tex })
    );
    signMesh.position.set(0, 3.66, 0.08);
    this.group.add(signMesh);
  }

  _buildSideProps() {
    // Tucked far to x = +-3.15 so the entire center rail stays wide open!
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.11, 0.20), this.oakDark);
    crate.position.set(-3.15, 0.835, 0.0);
    this.group.add(crate);

    const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.025, 12), this.oakDark);
    bellBase.position.set(3.15, 0.79, 0.02);
    this.group.add(bellBase);

    const bellDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      this.brassMat
    );
    bellDome.position.set(3.15, 0.805, 0.02);
    this.group.add(bellDome);
  }

  update(elapsedTime) {
    this.lights.forEach((l) => {
      const flicker = 0.86 + Math.sin(elapsedTime * 5.2 + l.phase) * 0.08 + Math.sin(elapsedTime * 11.7) * 0.04;
      l.mesh.scale.setScalar(flicker);
    });
  }
}
