import * as THREE from 'three';

// Safe roundRect polyfill for canvas context
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
    this.rect(x, y, w, h);
  };
}

// 3D Canvas Scoreboard and Shootable Next-Round Balloon Target

export class Scoreboard {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.set(0, 2.42, -1.6);
    this.scene.add(this.group);

    // Canvas setup (1024x512) for ultra-sharp readability in Quest 3 headset
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 512;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    // Board Mesh (1.9m wide by 0.95m tall)
    const boardMat = new THREE.MeshBasicMaterial({
      map: this.texture,
      side: THREE.DoubleSide,
    });
    this.boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.95), boardMat);
    this.group.add(this.boardMesh);

    // Polished Brass Frame with carnival rivet corners
    this._buildFrame();

    // Shootable Next-Round / Start Balloon Target
    this._buildTarget();

    // State data
    this.round = 'ROUND 1/3';
    this.score = 0;
    this.pops = 0;
    this.highScore = parseInt(localStorage.getItem('balloon_buck_high') || '0', 10);
    this.timeLeft = 45;
    this.statusText = 'SHOOT TARGET TO START (ROUND 1/3)!';
    this.statusColor = '#fbbf24';

    this.lastRenderTime = 0;
    this.needsRedraw = true;
    this.render();
  }

  _buildFrame() {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.85,
      roughness: 0.25,
    });

    const w = 1.94;
    const h = 0.99;
    const t = 0.04;

    // Top & Bottom bars
    const hBar = new THREE.BoxGeometry(w, t, 0.03);
    const topBar = new THREE.Mesh(hBar, frameMat);
    topBar.position.set(0, h * 0.5, 0.01);
    this.group.add(topBar);

    const btmBar = new THREE.Mesh(hBar, frameMat);
    btmBar.position.set(0, -h * 0.5, 0.01);
    this.group.add(btmBar);

    // Left & Right bars
    const vBar = new THREE.BoxGeometry(t, h, 0.03);
    const lBar = new THREE.Mesh(vBar, frameMat);
    lBar.position.set(-w * 0.5, 0, 0.01);
    this.group.add(lBar);

    const rBar = new THREE.Mesh(vBar, frameMat);
    rBar.position.set(w * 0.5, 0, 0.01);
    this.group.add(rBar);
  }

  // --- Shootable 3D Balloon Bullseye Target ---
  _buildTarget() {
    this.targetGroup = new THREE.Group();
    this.targetGroup.position.set(0, 1.48, -2.4);
    this.scene.add(this.targetGroup);

    // Target balloon materials
    const redMat = new THREE.MeshPhysicalMaterial({ color: 0xef233c, roughness: 0.12, clearcoat: 1.0 });
    const yellowMat = new THREE.MeshPhysicalMaterial({ color: 0xffd166, roughness: 0.12, clearcoat: 1.0 });
    const blueMat = new THREE.MeshPhysicalMaterial({ color: 0x118ab2, roughness: 0.12, clearcoat: 1.0 });
    const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xfffcf2, roughness: 0.12, clearcoat: 1.0 });

    // Concentric Balloon Rings
    const rOuter = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 12, 32), redMat);
    this.targetGroup.add(rOuter);

    const rMid = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.042, 12, 32), yellowMat);
    this.targetGroup.add(rMid);

    const rInner = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.038, 12, 32), blueMat);
    this.targetGroup.add(rInner);

    const bullseye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), whiteMat);
    this.targetGroup.add(bullseye);

    // Gold Star in center
    const starGeom = new THREE.CylinderGeometry(0.05, 0.05, 0.02, 5);
    const starMesh = new THREE.Mesh(starGeom, yellowMat);
    starMesh.rotation.x = Math.PI / 2;
    starMesh.position.z = 0.04;
    this.targetGroup.add(starMesh);

    // Canvas Label banner suspended beneath target: "SHOOT TO START"
    this.targetLabelCanvas = document.createElement('canvas');
    this.targetLabelCanvas.width = 512;
    this.targetLabelCanvas.height = 128;
    this.targetLabelCtx = this.targetLabelCanvas.getContext('2d');

    this.targetLabelTex = new THREE.CanvasTexture(this.targetLabelCanvas);
    const labelMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.8, 0.2),
      new THREE.MeshBasicMaterial({ map: this.targetLabelTex, transparent: true, side: THREE.DoubleSide })
    );
    labelMesh.position.set(0, -0.42, 0.02);
    this.targetGroup.add(labelMesh);

    // Hitbox for raycasting
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.targetGroup.add(hitSphere);
    this.targetHitbox = {
      mesh: hitSphere,
      radius: 0.42,
      part: 'start_target',
      target: this,
    };

    this.updateTargetLabel('SHOOT TO START!');
  }

  updateTargetLabel(text) {
    const ctx = this.targetLabelCtx;
    ctx.clearRect(0, 0, 512, 128);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.roundRect(10, 10, 492, 108, 20);
    ctx.fill();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.font = '900 38px "Impact", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 256, 64);

    this.targetLabelTex.needsUpdate = true;
  }

  setTargetVisible(visible, label = 'SHOOT FOR NEXT ROUND!') {
    this.targetGroup.visible = visible;
    if (visible) {
      this.updateTargetLabel(label);
    }
  }

  isTargetActive() {
    return this.targetGroup.visible;
  }

  setData({ round, score, pops, timeLeft, statusText, statusColor = '#fbbf24' }) {
    let changed = false;

    if (round !== undefined && round !== this.round) {
      this.round = round;
      changed = true;
    }
    if (pops !== undefined && pops !== this.pops) {
      this.pops = pops;
      changed = true;
    }
    if (score !== undefined && score !== this.score) {
      this.score = score;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        localStorage.setItem('balloon_buck_high', this.highScore.toString());
      }
      changed = true;
    }
    if (timeLeft !== undefined && Math.ceil(timeLeft) !== Math.ceil(this.timeLeft)) {
      this.timeLeft = timeLeft;
      changed = true;
    }
    if (statusText !== undefined && statusText !== this.statusText) {
      this.statusText = statusText;
      this.statusColor = statusColor;
      changed = true;
    }

    if (changed) {
      this.needsRedraw = true;
    }
  }

  render() {
    const ctx = this.ctx;
    const w = 1024;
    const h = 512;

    // Dark carnival scoreboard background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0.0, '#111827');
    bgGrad.addColorStop(1.0, '#030712');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Inner gold border
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Top Header Banner
    ctx.fillStyle = '#78350f';
    ctx.fillRect(18, 18, w - 36, 68);

    ctx.font = '900 36px "Impact", -apple-system, sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎪  BALLOON BUCK GALLERY  🎪', w / 2, 52);

    // Sub-header Row: ROUND, POPS & HIGH SCORE
    ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    const roundLabel =
      typeof this.round === 'string'
        ? this.round
        : `ROUND: ${this.round}/3`;
    ctx.fillText(`${roundLabel}   |   POPS: ${this.pops}`, 48, 124);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`HIGH SCORE: ${this.highScore}`, w - 48, 124);

    // Divider
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(48, 144);
    ctx.lineTo(w - 48, 144);
    ctx.stroke();

    // Central Main Display: SCORE & TIME
    // 1. Left Box: SCORE
    ctx.fillStyle = '#1e293b';
    ctx.roundRect(48, 164, 430, 180, 16);
    ctx.fill();

    ctx.font = '700 24px -apple-system, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('SCORE', 263, 202);

    // Big score digits: formats negative or positive score cleanly
    let scoreStr = '';
    if (this.score < 0) {
      scoreStr = `-${Math.abs(this.score).toString().padStart(3, '0')}`;
    } else {
      scoreStr = this.score.toString().padStart(4, '0');
    }
    ctx.font = '900 78px "Impact", -apple-system, sans-serif';
    ctx.fillStyle = this.score < 0 ? '#ef4444' : '#38bdf8';
    ctx.fillText(scoreStr, 263, 280);

    // 2. Right Box: TIME LEFT
    ctx.fillStyle = '#1e293b';
    ctx.roundRect(546, 164, 430, 180, 16);
    ctx.fill();

    ctx.font = '700 24px -apple-system, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('TIME LEFT', 761, 202);

    // Time text: 0:45 (flashing red under 10s)
    const seconds = Math.max(0, Math.ceil(this.timeLeft));
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

    ctx.font = '900 78px "Impact", -apple-system, sans-serif';
    if (seconds <= 10 && seconds > 0) {
      // Flash red/white
      const flash = Math.sin(Date.now() * 0.012) > 0;
      ctx.fillStyle = flash ? '#ef4444' : '#ffffff';
    } else if (seconds === 0) {
      ctx.fillStyle = '#ef4444';
    } else {
      ctx.fillStyle = '#4ade80';
    }
    ctx.fillText(timeStr, 761, 280);

    // Bottom Status Banner Box
    ctx.fillStyle = '#0f172a';
    ctx.roundRect(48, 368, w - 96, 108, 16);
    ctx.fill();
    ctx.strokeStyle = this.statusColor;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.font = '900 36px "Impact", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = this.statusColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.statusText, w / 2, 422);

    this.texture.needsUpdate = true;
    this.needsRedraw = false;
  }

  update(dt) {
    // Bob the shootable target gently when active
    if (this.targetGroup.visible) {
      const t = Date.now() * 0.0025;
      this.targetGroup.position.y = 1.48 + Math.sin(t) * 0.06;
      this.targetGroup.rotation.y = Math.sin(t * 0.8) * 0.15;
    }

    // Check if time is ticking down or flashing under 10s
    if (this.timeLeft <= 10 && this.timeLeft > 0) {
      this.render(); // update flash
    } else if (this.needsRedraw) {
      this.render();
    }
  }
}
