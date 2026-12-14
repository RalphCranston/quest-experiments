import * as THREE from 'three';

// Safe roundRect polyfill for canvas context
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
    this.rect(x, y, w, h);
  };
}

/**
 * Scoreboard: Compact Overhead Banner (~1.28m wide x 0.44m tall) at y = 2.75, z = -1.65.
 * Mounted high and clear of aerial flight paths & shooting lanes.
 * Includes shootable bullseye target mounted on the right flank (local x = +0.86, y = 0, z = +0.04)
 * with built-in 1.5s safety cooldown when rounds complete.
 */
export class Scoreboard {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    // Compact overhead placement at y = 2.75, z = -1.65
    this.group.position.set(0, 2.75, -1.65);
    this.scene.add(this.group);

    // Canvas setup (1024x352) for crisp 1:1 aspect ratio with 1.28m x 0.44m plane
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 352;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    // Board Mesh (1.28m wide by 0.44m tall)
    const boardMat = new THREE.MeshBasicMaterial({
      map: this.texture,
      side: THREE.DoubleSide,
    });
    this.boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.44), boardMat);
    this.group.add(this.boardMesh);

    // Polished Brass Frame
    this._buildFrame();

    // Integrated Shootable Next-Round / Start Target on right flank
    this.targetCooldown = 0;
    this._buildTarget();

    // State data
    this.round = 'TEMPERATE FOREST';
    this.score = 0;
    this.pops = 0;
    this.highScore = parseInt(localStorage.getItem('balloon_buck_high') || '0', 10);
    this.timeLeft = 60;
    this.statusText = 'SHOOT TARGET TO START HUNT!';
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

    const w = 1.32;
    const h = 0.48;
    const t = 0.025;

    // Top & Bottom bars
    const hBar = new THREE.BoxGeometry(w, t, 0.025);
    const topBar = new THREE.Mesh(hBar, frameMat);
    topBar.position.set(0, h * 0.5, 0.01);
    this.group.add(topBar);

    const btmBar = new THREE.Mesh(hBar, frameMat);
    btmBar.position.set(0, -h * 0.5, 0.01);
    this.group.add(btmBar);

    // Left & Right bars
    const vBar = new THREE.BoxGeometry(t, h, 0.025);
    const lBar = new THREE.Mesh(vBar, frameMat);
    lBar.position.set(-w * 0.5, 0, 0.01);
    this.group.add(lBar);

    const rBar = new THREE.Mesh(vBar, frameMat);
    rBar.position.set(w * 0.5, 0, 0.01);
    this.group.add(rBar);
  }

  // --- Integrated Shootable 3D Balloon Bullseye Target ---
  // Positioned at local x = +0.86, y = 0, z = +0.04 on the upper scoreboard group (~0.24m radius)
  _buildTarget() {
    this.targetGroup = new THREE.Group();
    this.targetGroup.position.set(0.86, 0, 0.04);
    this.group.add(this.targetGroup);

    // Fast glossy MeshPhongMaterial (zero MeshPhysicalMaterial invariant)
    const redMat = new THREE.MeshPhongMaterial({ color: 0xef233c, shininess: 105, specular: 0x666666 });
    const yellowMat = new THREE.MeshPhongMaterial({ color: 0xffd166, shininess: 105, specular: 0x666666 });
    const blueMat = new THREE.MeshPhongMaterial({ color: 0x118ab2, shininess: 105, specular: 0x666666 });
    const whiteMat = new THREE.MeshPhongMaterial({ color: 0xfffcf2, shininess: 105, specular: 0x666666 });

    // Concentric Balloon Rings (outer radius ~0.24m)
    const rOuter = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.026, 12, 32), redMat);
    this.targetGroup.add(rOuter);

    const rMid = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.023, 12, 32), yellowMat);
    this.targetGroup.add(rMid);

    const rInner = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 12, 32), blueMat);
    this.targetGroup.add(rInner);

    const bullseye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), whiteMat);
    this.targetGroup.add(bullseye);

    // Center Gold Star
    const starGeom = new THREE.CylinderGeometry(0.03, 0.03, 0.015, 5);
    const starMesh = new THREE.Mesh(starGeom, yellowMat);
    starMesh.rotation.x = Math.PI / 2;
    starMesh.position.z = 0.025;
    this.targetGroup.add(starMesh);

    // Canvas Label banner suspended beneath target: "START", "NEXT", "RETRY"
    this.targetLabelCanvas = document.createElement('canvas');
    this.targetLabelCanvas.width = 512;
    this.targetLabelCanvas.height = 128;
    this.targetLabelCtx = this.targetLabelCanvas.getContext('2d');

    this.targetLabelTex = new THREE.CanvasTexture(this.targetLabelCanvas);
    const labelMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.13),
      new THREE.MeshBasicMaterial({ map: this.targetLabelTex, transparent: true, side: THREE.DoubleSide })
    );
    labelMesh.position.set(0, -0.25, 0.02);
    this.targetGroup.add(labelMesh);

    // Hitbox for raycasting (generous 0.38m radius for crisp Quest 3 upper-target hits)
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 8, 8),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        colorWrite: false,
      })
    );
    this.targetGroup.add(hitSphere);
    this.targetHitbox = {
      mesh: hitSphere,
      radius: 0.38,
      part: 'start_target',
      target: this,
    };

    this.targetLabel = 'START';
    this.updateTargetLabel('START');
  }

  updateTargetLabel(text) {
    const ctx = this.targetLabelCtx;
    ctx.clearRect(0, 0, 512, 128);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.roundRect(10, 10, 492, 108, 20);
    ctx.fill();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.font = '900 42px "Impact", -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 256, 64);

    this.targetLabelTex.needsUpdate = true;
  }

  setTargetVisible(visible, label = 'START', cooldown = 1.5) {
    const wasVisible = this.targetGroup.visible;
    const prevLabel = this.targetLabel;
    this.targetGroup.visible = visible;
    this.targetLabel = label;
    if (visible && (!wasVisible || prevLabel !== label)) {
      this.targetCooldown = cooldown; // 1.5s safety cooldown only on transition
      this.updateTargetLabel(label);
    }
  }

  isTargetActive() {
    return this.targetGroup.visible && this.targetCooldown <= 0;
  }

  getTargetWorldPosition() {
    const v = new THREE.Vector3();
    this.targetGroup.getWorldPosition(v);
    return v;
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
      const sameLength = activePlayers.length === this.activePlayers.length;
      const sameItems = sameLength && activePlayers.every((pid, idx) => pid === this.activePlayers[idx]);
      if (!sameItems) {
        this.activePlayers = [...activePlayers];
        changed = true;
      }
    }
    if (roomCode !== undefined && roomCode !== this.roomCode) {
      this.roomCode = roomCode;
      changed = true;
    }
    if (scores !== undefined) {
      let scoresDiffer = false;
      for (const pid of [1, 2, 3]) {
        if ((scores[pid] ?? 0) !== (this.playerScores[pid] ?? 0)) {
          scoresDiffer = true;
          break;
        }
      }
      if (scoresDiffer) {
        this.playerScores = { ...this.playerScores, ...scores };
        changed = true;
      }
    }
    if (allPops !== undefined) {
      let popsDiffer = false;
      for (const pid of [1, 2, 3]) {
        if ((allPops[pid] ?? 0) !== (this.playerPops[pid] ?? 0)) {
          popsDiffer = true;
          break;
        }
      }
      if (popsDiffer) {
        this.playerPops = { ...this.playerPops, ...allPops };
        changed = true;
      }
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
    const h = 352;

    // Dark carnival scoreboard background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0.0, '#111827');
    bgGrad.addColorStop(1.0, '#030712');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Inner gold border
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Top Header Banner
    ctx.fillStyle = '#78350f';
    ctx.fillRect(16, 16, w - 32, 44);

    ctx.font = '900 28px "Impact", -apple-system, sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎪  BALLOON BUCK GALLERY  🎪', w / 2, 38);

    // Sub-header Row: ROUND / POPS or TIMER / HIGH SCORE
    ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'left';
    const roundLabel = typeof this.round === 'string' ? this.round : 'TEMPERATE HUNT';
    const isBossAttack = roundLabel.includes('ATTACK');
    if (isBossAttack) {
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 20px "Impact", -apple-system, sans-serif';
    } else {
      ctx.fillStyle = '#94a3b8';
    }
    ctx.fillText(roundLabel, 36, 84);

    // Center Timer Badge or Pops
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
      ctx.fillText(timeStr, w / 2, 84);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`POPS: ${this.pops}`, w / 2, 84);
    }

    ctx.textAlign = 'right';
    if (this.roomCode) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`ROOM CODE: ${this.roomCode}`, w - 36, 84);
    } else {
      ctx.fillStyle = '#f59e0b';
      ctx.fillText(`HIGH SCORE: ${this.highScore}`, w - 36, 84);
    }

    // Divider
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, 102);
    ctx.lineTo(w - 36, 102);
    ctx.stroke();

    // Central Main Display: Solo Mode OR 3-Player Side-by-Side Mode
    if (!this.isMultiplayer) {
      this._renderSoloMainDisplay(ctx, w);
    } else {
      this._renderMultiplayerMainDisplay(ctx, w);
    }

    // Bottom Status Banner Box
    ctx.fillStyle = '#0f172a';
    ctx.roundRect(36, 266, w - 72, 66, 12);
    ctx.fill();
    ctx.strokeStyle = this.statusColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '900 26px "Impact", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = this.statusColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.statusText, w / 2, 299);

    this.texture.needsUpdate = true;
    this.needsRedraw = false;
  }

  _renderSoloMainDisplay(ctx, w) {
    // 1. Left Box: SCORE
    ctx.fillStyle = '#1e293b';
    ctx.roundRect(36, 116, 452, 136, 12);
    ctx.fill();

    ctx.font = '700 18px -apple-system, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('SCORE', 262, 142);

    let scoreStr = '';
    if (this.score < 0) {
      scoreStr = `-${Math.abs(this.score).toString().padStart(3, '0')}`;
    } else {
      scoreStr = this.score.toString().padStart(4, '0');
    }
    ctx.font = '900 64px "Impact", -apple-system, sans-serif';
    ctx.fillStyle = this.score < 0 ? '#ef4444' : '#38bdf8';
    ctx.fillText(scoreStr, 262, 204);

    // 2. Right Box: TIME LEFT
    ctx.fillStyle = '#1e293b';
    ctx.roundRect(536, 116, 452, 136, 12);
    ctx.fill();

    ctx.font = '700 18px -apple-system, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('TIME LEFT', 762, 142);

    const seconds = Math.max(0, Math.ceil(this.timeLeft));
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;

    ctx.font = '900 64px "Impact", -apple-system, sans-serif';
    if (seconds <= 10 && seconds > 0) {
      const flash = Math.sin(Date.now() * 0.012) > 0;
      ctx.fillStyle = flash ? '#ef4444' : '#ffffff';
    } else if (seconds === 0) {
      ctx.fillStyle = '#ef4444';
    } else {
      ctx.fillStyle = '#4ade80';
    }
    ctx.fillText(timeStr, 762, 204);
  }

  _renderMultiplayerMainDisplay(ctx, w) {
    const players = [
      { id: 1, name: 'P1 [HOST]', color: '#fbbf24', border: '#f59e0b' },
      { id: 2, name: 'P2 [GUEST 1]', color: '#38bdf8', border: '#0284c7' },
      { id: 3, name: 'P3 [GUEST 2]', color: '#f472b6', border: '#db2777' },
    ];

    let maxScore = -99999;
    this.activePlayers.forEach((pid) => {
      const s = this.playerScores[pid] || 0;
      if (s > maxScore) maxScore = s;
    });

    const colW = 302;
    const gap = 20;
    const startX = 36;
    const boxY = 116;
    const boxH = 136;

    players.forEach((p, idx) => {
      const x = startX + idx * (colW + gap);
      const isConnected = this.activePlayers.includes(p.id);
      const score = this.playerScores[p.id] || 0;
      const pops = this.playerPops[p.id] || 0;
      const isLeader = isConnected && score === maxScore && score > 0;

      ctx.fillStyle = isConnected ? '#1e293b' : 'rgba(30, 41, 59, 0.45)';
      ctx.roundRect(x, boxY, colW, boxH, 12);
      ctx.fill();

      ctx.strokeStyle = isLeader ? '#fbbf24' : isConnected ? p.border : '#334155';
      ctx.lineWidth = isLeader ? 4 : 2;
      ctx.stroke();

      if (isLeader) {
        ctx.font = '700 20px sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fbbf24';
        ctx.fillText('👑', x + colW - 10, boxY + 24);
      }

      ctx.font = '800 17px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isConnected ? p.color : '#64748b';
      const label = p.id === this.localPlayerId ? `${p.name} (YOU)` : p.name;
      ctx.fillText(label, x + colW / 2, boxY + 24);

      if (!isConnected) {
        ctx.font = '700 20px -apple-system, sans-serif';
        ctx.fillStyle = '#475569';
        ctx.fillText('WAITING...', x + colW / 2, boxY + 80);
        return;
      }

      let scoreStr = score < 0 ? `-${Math.abs(score).toString().padStart(3, '0')}` : score.toString().padStart(4, '0');
      ctx.font = '900 48px "Impact", -apple-system, sans-serif';
      ctx.fillStyle = score < 0 ? '#ef4444' : p.color;
      ctx.fillText(scoreStr, x + colW / 2, boxY + 78);

      ctx.font = '700 16px -apple-system, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`${pops} POPS`, x + colW / 2, boxY + 114);
    });
  }

  update(dt) {
    if (this.targetCooldown > 0) {
      this.targetCooldown = Math.max(0, this.targetCooldown - dt);
    }

    // Bob target gently when active; dim scale slightly during 1.5s cooldown
    if (this.targetGroup.visible) {
      const t = Date.now() * 0.003;
      this.targetGroup.position.y = Math.sin(t) * 0.02;
      this.targetGroup.rotation.y = Math.sin(t * 0.7) * 0.12;
      const targetScale = this.targetCooldown > 0 ? 0.85 : 1.0;
      this.targetGroup.scale.setScalar(
        THREE.MathUtils.lerp(this.targetGroup.scale.x, targetScale, Math.min(1, dt * 12))
      );
    }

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
