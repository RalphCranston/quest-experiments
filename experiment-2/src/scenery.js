import * as THREE from 'three';
import { BOOST_PADS, ITEM_BOX_ROWS, COIN_LINES, PROP_SPOTS } from './track.js';
import { cloneModel } from './assets.js';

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

function createPropShadowTex() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(0,0,0,0.42)');
  g.addColorStop(0.65, 'rgba(0,0,0,0.16)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export class SceneryManager {
  constructor(trackRoot, track) {
    this.trackRoot = trackRoot;
    this.track = track;
    this.group = new THREE.Group();
    trackRoot.add(this.group);

    this.propShadowMat = new THREE.MeshBasicMaterial({
      map: createPropShadowTex(),
      transparent: true,
      depthWrite: false,
    });
    this.shadowGeo = new THREE.PlaneGeometry(1, 1);

    this.countdownBulbs = [];
    this.boostPadTex = createBoostPadTexture();
    this.boostPads = [];
    this.itemBoxes = [];
    this.coins = [];

    this._buildStartGantry();
    this._placeBlenderProps();
    this._buildBoostPads();
    this._buildItemBoxes();
    this._buildCoins();
  }

  _buildStartGantry() {
    const s0 = this.track.sampleAt(0);
    const gantry = cloneModel('start_gantry');
    gantry.position.copy(s0.pos);
    gantry.rotation.y = Math.atan2(s0.tangent.x, s0.tangent.z);
    this.group.add(gantry);

    // 3 live countdown bulbs nestled inside the Blender gantry signal hoods
    for (let i = -1; i <= 1; i++) {
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.0048, 10, 10), bulbMat);
      bulb.position.set(i * 0.017, 0.052, 0);
      gantry.add(bulb);
      this.countdownBulbs.push(bulbMat);
    }
  }

  setCountdownLights(phase, countdownVal) {
    if (phase !== 'countdown') {
      for (const m of this.countdownBulbs) m.color.setHex(0x22c55e);
      return;
    }
    const sec = Math.ceil(countdownVal);
    if (sec >= 3) {
      this.countdownBulbs[0].color.setHex(0xef4444);
      this.countdownBulbs[1].color.setHex(0x334155);
      this.countdownBulbs[2].color.setHex(0x334155);
    } else if (sec === 2) {
      this.countdownBulbs[0].color.setHex(0xef4444);
      this.countdownBulbs[1].color.setHex(0xef4444);
      this.countdownBulbs[2].color.setHex(0x334155);
    } else if (sec === 1) {
      this.countdownBulbs[0].color.setHex(0xef4444);
      this.countdownBulbs[1].color.setHex(0xef4444);
      this.countdownBulbs[2].color.setHex(0xef4444);
    } else {
      for (const m of this.countdownBulbs) m.color.setHex(0x4ade80);
    }
  }

  _addGroundShadow(x, z, w, d = w, rotY = 0) {
    const s = new THREE.Mesh(this.shadowGeo, this.propShadowMat);
    s.rotation.x = -Math.PI / 2;
    s.rotation.z = rotY;
    s.scale.set(w, d, 1);
    s.position.set(x, 0.0008, z);
    this.group.add(s);
  }

  _placeBlenderProps() {
    for (const sp of PROP_SPOTS.grandstands) {
      const g = cloneModel('grandstand');
      g.position.set(sp.x, sp.y, sp.z);
      g.rotation.y = sp.rotY;
      this.group.add(g);
      this._addGroundShadow(sp.x, sp.z, 0.175, 0.085, sp.rotY);
    }

    for (const ct of PROP_SPOTS.castleTowers) {
      const m = cloneModel('castle_tower');
      m.position.set(ct.x, ct.y, ct.z);
      this.group.add(m);
      this._addGroundShadow(ct.x, ct.z, 0.062);
    }

    for (const ms of PROP_SPOTS.mushrooms) {
      const m = cloneModel('mushroom');
      m.position.set(ms.x, ms.y, ms.z);
      const sc = ms.scale || 1.0;
      m.scale.setScalar(sc);
      this.group.add(m);
      this._addGroundShadow(ms.x, ms.z, 0.044 * sc);
    }

    for (const p of PROP_SPOTS.pipes) {
      const m = cloneModel('pipe');
      m.position.set(p.x, p.y, p.z);
      const sc = p.scale || 1.0;
      m.scale.setScalar(sc);
      this.group.add(m);
      this._addGroundShadow(p.x, p.z, 0.038 * sc);
    }

    for (const t of PROP_SPOTS.trees) {
      const m = cloneModel('tree');
      m.position.set(t.x, t.y, t.z);
      const sc = t.scale || 1.0;
      m.scale.setScalar(sc);
      this.group.add(m);
      this._addGroundShadow(t.x, t.z, 0.048 * sc);
    }

    for (const f of PROP_SPOTS.fences) {
      const m = cloneModel('fence');
      m.position.set(f.x, f.y, f.z);
      m.rotation.y = f.rotY + Math.PI / 2;
      this.group.add(m);
    }
  }

  _buildBoostPads() {
    const stripGeo = new THREE.PlaneGeometry(0.036, 0.050);
    const stripMat = new THREE.MeshBasicMaterial({
      map: this.boostPadTex,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });

    for (const bp of BOOST_PADS) {
      const s = this.track.sampleAt(bp.t);
      const padGroup = new THREE.Group();
      padGroup.position.set(
        s.pos.x + s.right.x * bp.lateral,
        s.pos.y + 0.0005,
        s.pos.z + s.right.z * bp.lateral
      );
      padGroup.rotation.y = Math.atan2(s.tangent.x, s.tangent.z);

      const frame = cloneModel('boost_pad');
      padGroup.add(frame);

      const chev = new THREE.Mesh(stripGeo, stripMat);
      chev.rotation.x = -Math.PI / 2;
      chev.position.y = 0.0028;
      padGroup.add(chev);

      this.group.add(padGroup);
      this.boostPads.push({
        t: bp.t,
        lateral: bp.lateral,
        width: bp.width,
        length: bp.length,
        pos: padGroup.position.clone(),
      });
    }
  }

  _buildItemBoxes() {
    const tex = createItemBoxTexture();
    const boxMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.14,
      roughness: 0.2,
      transparent: true,
      opacity: 0.94,
    });

    for (const row of ITEM_BOX_ROWS) {
      const s = this.track.sampleAt(row.t);
      const span = 0.064;
      for (let i = 0; i < row.count; i++) {
        const frac = row.count === 1 ? 0 : (i / (row.count - 1)) * 2 - 1;
        const lateral = frac * (span * 0.5);
        const mesh = cloneModel('item_box');
        mesh.scale.setScalar(0.78);
        mesh.traverse((o) => {
          if (o.isMesh) o.material = boxMat;
        });

        const x = s.pos.x + s.right.x * lateral;
        const y = s.pos.y + 0.013;
        const z = s.pos.z + s.right.z * lateral;
        mesh.position.set(x, y, z);
        this.group.add(mesh);

        this.itemBoxes.push({
          mesh,
          baseY: y,
          pos: new THREE.Vector3(x, y, z),
          active: true,
          respawnTimer: 0,
        });
      }
    }
  }

  _buildCoins() {
    for (const line of COIN_LINES) {
      for (let i = 0; i < line.count; i++) {
        const frac = line.count === 1 ? 0 : i / (line.count - 1);
        const t = line.tStart + (line.tEnd - line.tStart) * frac;
        const s = this.track.sampleAt(t);
        const x = s.pos.x + s.right.x * line.lateral;
        const y = s.pos.y + 0.0095;
        const z = s.pos.z + s.right.z * line.lateral;

        const mesh = cloneModel('coin');
        mesh.scale.setScalar(0.78);
        mesh.position.set(x, y, z);
        this.group.add(mesh);

        this.coins.push({
          mesh,
          baseY: y,
          pos: new THREE.Vector3(x, y, z),
          active: true,
          respawnTimer: 0,
        });
      }
    }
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
