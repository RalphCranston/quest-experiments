import * as THREE from 'three';

// Safe roundRect polyfill for canvas context
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
    this.rect(x, y, w, h);
  };
}

// 3D Canvas Scoreboard and Shootable Next-Round Balloon Target
// Supports Solo play and 3-Player side-by-side multiplayer (P1 Gold, P2 Cyan, P3 Pink)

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

    // Multiplayer State
    this.isMultiplayer = false;
    this.localPlayerId = 1;
    this.activePlayers = [1];
    this.roomCode = null;
    this.playerScores = { 1: 0, 2: 0, 3: 0 };
    this.playerPops = { 1: 0, 2: 0, 3: 0 };

    this.lastRenderTime = 0;
    this.lastFlashTime = 0;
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

    // Target balloon materials (Fast glossy MeshPhongMaterial)
    const redMat = new THREE.MeshPhongMaterial({ color: 0xef233c, shininess: 105, specular: 0x666666 });
    const yellowMat = new THREE.MeshPhongMaterial({ color: 0xffd166, shininess: 105, specular: 0x666666 });
    const blueMat = new THREE.MeshPhongMaterial({ color: 0x118ab2, shininess: 105, specular: 0x666666 });
    const whiteMat = new THREE.MeshPhongMaterial({ color: 0xfffcf2, shininess: 105, specular: 0x666666 });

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
    this.targetLabel = label;
    if (visible) {
      this.updateTargetLabel(label);
    }
  }

  isTargetActive() {
    return this.targetGroup.visible;
  }

  setData({
    round,
    score,
    pops,
    timeLeft,
    statusText,
    statusColor = '#fbbf24',
    isMultiplayer,
    localPlayerId,
    activePlayers,
    roomCode,
    scores,
    allPops,
  }) {
    let changed = false;

    if (isMultiplayer !== undefined && isMultiplayer !== this.isMultiplayer) {
      this.isMultiplayer = isMultiplayer;
      changed = true;
    }
    if (localPlayerId !== undefined && localPlayerId !== this.localPlayerId) {
      this.localPlayerId = localPlayerId;
      changed = true;
    }
    if (activePlayers !== undefined) {
      this.activePlayers = [...activePlayers];
      changed = true;
    }
    if (roomCode !== undefined && roomCode !== this.roomCode) {
      this.roomCode = roomCode;
      changed = true;
    }
    if (scores !== undefined) {
      this.playerScores = { ...this.playerScores, ...scores };
      changed = true;
    }
    if (allPops !== undefined) {
      this.playerPops = { ...this.playerPops, ...allPops };
      changed = true;
    }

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

    // Sub-header Row: ROUND / ROOM CODE / HIGH SCORE
    ctx.font = '700 26px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'left';
    const roundLabel = typeof this.round === 'string' ? this.round : `ROUND: ${this.round}/3`;
    const isBossAttack =
      roundLabel === 'GRIZZLY ATTACK!' ||
      roundLabel === 'GORILLA ATTACK!' ||
      roundLabel === 'YETI ATTACK!' ||
      roundLabel.includes('ATTACK');
    if (isBossAttack) {
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 26px "Impact", -apple-system, sans-serif';
    } else {
      ctx.fillStyle = '#94a3b8';
    }
    ctx.fillText(roundLabel, 48, 124);

    // Center Timer Badge in Sub-header (only when in multiplayer)
    if (this.isMultiplayer) {
      const seconds = Math.max(0, Math.ceil(this.timeLeft));
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      const timeStr = `⏱️ ${mins}:${secs.toString().padStart(2, '0')}`;

      ctx.textAlign = 'center';
      if (seconds <= 10 && seconds > 0) {
        const flash = Math.sin(Date.now() * 0.012) > 0;
        ctx.fillStyle = flash ? '#ef4444' : '#ffffff';
      } else if (seconds === 0) {
        ctx.fillStyle = '#ef4444';
      } else {
        ctx.fillStyle = '#4ade80';
      }
      ctx.fillText(timeStr, w / 2, 124);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`POPS: ${this.pops}`, w / 2, 124);
    }

    ctx.textAlign = 'right';
    if (this.roomCode) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`ROOM CODE: ${this.roomCode}`, w - 48, 124);
    } else {
      ctx.fillStyle = '#f59e0b';
      ctx.fillText(`HIGH SCORE: ${this.highScore}`, w - 48, 124);
    }

    // Divider
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(48, 144);
    ctx.lineTo(w - 48, 144);
    ctx.stroke();

    // Central Main Display: Solo Mode OR 3-Player Side-by-Side Mode
    if (!this.isMultiplayer) {
      this._renderSoloMainDisplay(ctx, w);
    } else {
      this._renderMultiplayerMainDisplay(ctx, w);
    }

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

  _renderSoloMainDisplay(ctx, w) {
    // 1. Left Box: SCORE
    ctx.fillStyle = '#1e293b';
    ctx.roundRect(48, 164, 430, 180, 16);
    ctx.fill();

    ctx.font = '700 24px -apple-system, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('SCORE', 263, 202);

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

    const seconds = Math.max(0, Math.ceil(this.timeLeft));
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

    ctx.font = '900 78px "Impact", -apple-system, sans-serif';
    if (seconds <= 10 && seconds > 0) {
      const flash = Math.sin(Date.now() * 0.012) > 0;
      ctx.fillStyle = flash ? '#ef4444' : '#ffffff';
    } else if (seconds === 0) {
      ctx.fillStyle = '#ef4444';
    } else {
      ctx.fillStyle = '#4ade80';
    }
    ctx.fillText(timeStr, 761, 280);
  }

  _renderMultiplayerMainDisplay(ctx, w) {
    // 3 side-by-side columns for P1 (Host Gold), P2 (Guest 1 Cyan), P3 (Guest 2 Coral/Pink)
    const players = [
      { id: 1, name: 'P1 [HOST]', color: '#fbbf24', border: '#f59e0b' },
      { id: 2, name: 'P2 [GUEST 1]', color: '#38bdf8', border: '#0284c7' },
      { id: 3, name: 'P3 [GUEST 2]', color: '#f472b6', border: '#db2777' },
    ];

    // Find highest score among active connected players
    let maxScore = -99999;
    this.activePlayers.forEach((pid) => {
      const s = this.playerScores[pid] || 0;
      if (s > maxScore) maxScore = s;
    });

    const colW = 294;
    const gap = 22;
    const startX = 48;
    const boxY = 164;
    const boxH = 180;

    players.forEach((p, idx) => {
      const x = startX + idx * (colW + gap);
      const isConnected = this.activePlayers.includes(p.id);
      const score = this.playerScores[p.id] || 0;
      const pops = this.playerPops[p.id] || 0;
      const isLeader = isConnected && score === maxScore && score > 0;

      // Card Background
      ctx.fillStyle = isConnected ? '#1e293b' : 'rgba(30, 41, 59, 0.45)';
      ctx.roundRect(x, boxY, colW, boxH, 16);
      ctx.fill();

      // Border: Highlight current leader with glowing gold border
      ctx.strokeStyle = isLeader ? '#fbbf24' : isConnected ? p.border : '#334155';
      ctx.lineWidth = isLeader ? 5 : 2;
      ctx.stroke();

      // Leader Crown Badge
      if (isLeader) {
        ctx.font = '700 24px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fbbf24';
        ctx.fillText('👑', x + colW - 14, boxY + 28);
      }

      // Player Label
      ctx.font = '800 20px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isConnected ? p.color : '#64748b';
      const label = p.id === this.localPlayerId ? `${p.name} (YOU)` : p.name;
      ctx.fillText(label, x + colW / 2, boxY + 28);

      if (!isConnected) {
        ctx.font = '700 24px -apple-system, sans-serif';
        ctx.fillStyle = '#475569';
        ctx.fillText('WAITING...', x + colW / 2, boxY + 104);
        return;
      }

      // Score Digits
      let scoreStr = score < 0 ? `-${Math.abs(score).toString().padStart(3, '0')}` : score.toString().padStart(4, '0');
      ctx.font = '900 58px "Impact", -apple-system, sans-serif';
      ctx.fillStyle = score < 0 ? '#ef4444' : p.color;
      ctx.fillText(scoreStr, x + colW / 2, boxY + 102);

      // Pops Subtitle
      ctx.font = '700 20px -apple-system, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`${pops} POPS`, x + colW / 2, boxY + 148);
    });
  }

  update(dt) {
    // Bob the shootable target gently when active
    if (this.targetGroup.visible) {
      const t = Date.now() * 0.0025;
      this.targetGroup.position.y = 1.48 + Math.sin(t) * 0.06;
      this.targetGroup.rotation.y = Math.sin(t * 0.8) * 0.15;
    }

    // Throttle under-10s flash redraws to 4 Hz (every 0.25s) instead of redrawing every frame!
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001;
    const isFlashing = this.timeLeft <= 10 && this.timeLeft > 0;

    if (isFlashing && (now - this.lastFlashTime >= 0.25)) {
      this.lastFlashTime = now;
      this.render();
    } else if (this.needsRedraw) {
      this.render();
    }
  }
}
