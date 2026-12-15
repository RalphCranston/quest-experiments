import * as THREE from 'three';
import { getModel, getTexture } from './assets.js';

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
    this.rect(x, y, w, h);
  };
}

/**
 * Scoreboard: Rustic Chalkboard & Weathered Oak Overhead Scoreboard at y = 2.80, z = -1.70
 * - Value-diffed setData() ensures 0 redundant canvas redraws or GPU uploads per frame
 * - Includes hinged painted wooden Bullseye Paddle at right flank (local x = +0.94)
 */
export class Scoreboard {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.position.set(0, 2.80, -1.70);
    this.scene.add(this.group);

    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 352;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    this.boardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 0.44),
      new THREE.MeshBasicMaterial({ map: this.texture, side: THREE.DoubleSide })
    );
    this.group.add(this.boardMesh);

    this._buildFrame();

    this.targetCooldown = 0;
    this.targetFlipAngle = 0;
    this.targetLabel = 'START';
    this._buildTarget();

    this.round = 'TIMBERLINE GALLERY';
    this.score = 0;
    this.pops = 0;
    this.highScore = parseInt(localStorage.getItem('timberline_gallery_high') || '0', 10);
    this.timeLeft = 60;
    this.statusText = 'SHOOT WOODEN BULLSEYE TO START!';
    this.statusColor = '#f5d08a';

    this.isMultiplayer = false;
    this.localPlayerId = 1;
    this.activePlayers = [1];
    this.roomCode = null;
    this.playerScores = { 1: 0, 2: 0, 3: 0 };
    this.playerPops = { 1: 0, 2: 0, 3: 0 };

    this.lastFlashTime = 0;
    this.needsRedraw = true;
    this.render();
  }

  _buildFrame() {
    const rawWoodTex = getTexture('wood_plywood_raw');
    const woodMat = new THREE.MeshLambertMaterial({
      color: 0x4b3220,
      map: rawWoodTex || null,
    });

    const w = 1.42;
    const h = 0.49;
    const t = 0.032;

    const hBar = new THREE.BoxGeometry(w, t, 0.035);
    const topBar = new THREE.Mesh(hBar, woodMat);
    topBar.position.set(0, h * 0.5, 0.01);
    this.group.add(topBar);

    const btmBar = new THREE.Mesh(hBar, woodMat);
    btmBar.position.set(0, -h * 0.5, 0.01);
    this.group.add(btmBar);

    const vBar = new THREE.BoxGeometry(t, h, 0.035);
    const lBar = new THREE.Mesh(vBar, woodMat);
    lBar.position.set(-w * 0.5, 0, 0.01);
    this.group.add(lBar);

    const rBar = new THREE.Mesh(vBar, woodMat);
    rBar.position.set(w * 0.5, 0, 0.01);
    this.group.add(rBar);
  }

  _buildTarget() {
    this.targetGroup = new THREE.Group();
    this.targetGroup.position.set(0.94, 0, 0.04);
    this.group.add(this.targetGroup);

    // Painted wooden bullseye canvas texture on the front face of the wooden paddle
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 256;
    pCanvas.height = 256;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#e7d5b2';
    pCtx.fillRect(0, 0, 256, 256);
    [
      [120, '#991b1b'],
      [88, '#f3e5c8'],
      [56, '#991b1b'],
      [26, '#f59e0b'],
    ].forEach(([r, col]) => {
      pCtx.beginPath();
      pCtx.arc(128, 128, r, 0, Math.PI * 2);
      pCtx.fillStyle = col;
      pCtx.fill();
    });
    const pTex = new THREE.CanvasTexture(pCanvas);

    const paddleClone = getModel('bullseye_paddle') ? getModel('bullseye_paddle').clone(true) : null;
    if (paddleClone) {
      this.targetGroup.add(paddleClone);
    } else {
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.028, 24),
        new THREE.MeshLambertMaterial({ color: 0xc29b6b })
      );
      disc.rotation.x = Math.PI / 2;
      this.targetGroup.add(disc);
    }

    // Crisp painted wood target face overlay
    const faceDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.235, 24),
      new THREE.MeshLambertMaterial({ map: pTex })
    );
    faceDisc.position.z = 0.016;
    this.targetGroup.add(faceDisc);

    // Suspended wooden plank label beneath paddle
    this.targetLabelCanvas = document.createElement('canvas');
    this.targetLabelCanvas.width = 512;
    this.targetLabelCanvas.height = 128;
    this.targetLabelCtx = this.targetLabelCanvas.getContext('2d');
    this.targetLabelTex = new THREE.CanvasTexture(this.targetLabelCanvas);

    const labelMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.12),
      new THREE.MeshBasicMaterial({ map: this.targetLabelTex, transparent: true, side: THREE.DoubleSide })
    );
    labelMesh.position.set(0, -0.32, 0.02);
    this.targetGroup.add(labelMesh);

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

    this.updateTargetLabel('START');
  }

  triggerPaddleFlip() {
    this.targetFlipAngle = -Math.PI * 0.48;
  }

  updateTargetLabel(text) {
    const ctx = this.targetLabelCtx;
    ctx.clearRect(0, 0, 512, 128);

    ctx.fillStyle = '#2d1c10';
    ctx.roundRect(10, 10, 492, 108, 12);
    ctx.fill();

    ctx.strokeStyle = '#c59234';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.font = '900 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(text, 256, 64);

    this.targetLabelTex.needsUpdate = true;
  }

  setTargetVisible(visible, label = 'START', cooldown = 1.5) {
    const wasVisible = this.targetGroup.visible;
    const prevLabel = this.targetLabel;
    this.targetGroup.visible = visible;
    this.targetLabel = label;
    if (visible && (!wasVisible || prevLabel !== label)) {
      this.targetCooldown = cooldown;
      this.targetFlipAngle = 0;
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
    statusColor = '#f5d08a',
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
      const sameLen = activePlayers.length === this.activePlayers.length;
      const same = sameLen && activePlayers.every((pid, idx) => pid === this.activePlayers[idx]);
      if (!same) {
        this.activePlayers = [...activePlayers];
        changed = true;
      }
    }
    if (roomCode !== undefined && roomCode !== this.roomCode) {
      this.roomCode = roomCode;
      changed = true;
    }
    if (scores !== undefined) {
      let differs = false;
      for (const pid of [1, 2, 3]) {
        if ((scores[pid] ?? 0) !== (this.playerScores[pid] ?? 0)) {
          differs = true;
          break;
        }
      }
      if (differs) {
        this.playerScores = { ...this.playerScores, ...scores };
        changed = true;
      }
    }
    if (allPops !== undefined) {
      let differs = false;
      for (const pid of [1, 2, 3]) {
        if ((allPops[pid] ?? 0) !== (this.playerPops[pid] ?? 0)) {
          differs = true;
          break;
        }
      }
      if (differs) {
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
        localStorage.setItem('timberline_gallery_high', this.highScore.toString());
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

    // Rustic dark slate chalkboard
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0.0, '#181a17');
    bgGrad.addColorStop(1.0, '#0f110e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#92622e';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Header wood strip
    ctx.fillStyle = '#3c2415';
    ctx.fillRect(16, 16, w - 32, 44);

    ctx.font = '900 28px Georgia, serif';
    ctx.fillStyle = '#f5d08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TIMBERLINE SHOOTING GALLERY', w / 2, 38);

    ctx.font = '700 20px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'left';
    const roundLabel = typeof this.round === 'string' ? this.round : 'TIMBERLINE HUNT';
    ctx.fillStyle = roundLabel.includes('ATTACK') ? '#ef4444' : '#cbd5e1';
    ctx.fillText(roundLabel, 36, 84);

    if (this.isMultiplayer) {
      const seconds = Math.max(0, Math.ceil(this.timeLeft));
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      ctx.textAlign = 'center';
      ctx.fillStyle = seconds <= 10 ? '#ef4444' : '#86efac';
      ctx.fillText(`${mins}:${secs.toString().padStart(2, '0')}`, w / 2, 84);
    } else {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`TARGETS: ${this.pops}`, w / 2, 84);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f5d08a';
    ctx.fillText(
      this.roomCode ? `ROOM: ${this.roomCode}` : `BEST: ${this.highScore}`,
      w - 36,
      84
    );

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, 102);
    ctx.lineTo(w - 36, 102);
    ctx.stroke();

    if (!this.isMultiplayer) {
      this._renderSolo(ctx);
    } else {
      this._renderMultiplayer(ctx);
    }

    ctx.fillStyle = '#1c1917';
    ctx.roundRect(36, 266, w - 72, 66, 10);
    ctx.fill();
    ctx.strokeStyle = this.statusColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '800 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = this.statusColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.statusText, w / 2, 299);

    this.texture.needsUpdate = true;
    this.needsRedraw = false;
  }

  _renderSolo(ctx) {
    ctx.fillStyle = '#24201c';
    ctx.roundRect(36, 116, 452, 136, 10);
    ctx.fill();

    ctx.font = '700 18px -apple-system, sans-serif';
    ctx.fillStyle = '#a8a29e';
    ctx.textAlign = 'center';
    ctx.fillText('SCORE', 262, 142);

    const scoreStr =
      this.score < 0
        ? `-${Math.abs(this.score).toString().padStart(3, '0')}`
        : this.score.toString().padStart(4, '0');
    ctx.font = '900 62px Georgia, serif';
    ctx.fillStyle = this.score < 0 ? '#ef4444' : '#fbbf24';
    ctx.fillText(scoreStr, 262, 204);

    ctx.fillStyle = '#24201c';
    ctx.roundRect(536, 116, 452, 136, 10);
    ctx.fill();

    ctx.font = '700 18px -apple-system, sans-serif';
    ctx.fillStyle = '#a8a29e';
    ctx.fillText('TIME LEFT', 762, 142);

    const seconds = Math.max(0, Math.ceil(this.timeLeft));
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    ctx.font = '900 62px Georgia, serif';
    if (seconds <= 10 && seconds > 0) {
      ctx.fillStyle = Math.sin(Date.now() * 0.012) > 0 ? '#ef4444' : '#fef3c7';
    } else if (seconds === 0) {
      ctx.fillStyle = '#ef4444';
    } else {
      ctx.fillStyle = '#86efac';
    }
    ctx.fillText(`${mins}:${secs.toString().padStart(2, '0')}`, 762, 204);
  }

  _renderMultiplayer(ctx) {
    const players = [
      { id: 1, name: 'P1 [HOST]', color: '#fbbf24', border: '#d97706' },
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

      ctx.fillStyle = isConnected ? '#24201c' : 'rgba(36, 32, 28, 0.45)';
      ctx.roundRect(x, boxY, colW, boxH, 10);
      ctx.fill();

      ctx.strokeStyle = isLeader ? '#fbbf24' : isConnected ? p.border : '#44403c';
      ctx.lineWidth = isLeader ? 4 : 2;
      ctx.stroke();

      ctx.font = '800 17px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isConnected ? p.color : '#78716c';
      ctx.fillText(p.id === this.localPlayerId ? `${p.name} (YOU)` : p.name, x + colW / 2, boxY + 24);

      if (!isConnected) {
        ctx.font = '700 20px -apple-system, sans-serif';
        ctx.fillStyle = '#57534e';
        ctx.fillText('OPEN SLOT', x + colW / 2, boxY + 80);
        return;
      }

      const scoreStr =
        score < 0 ? `-${Math.abs(score).toString().padStart(3, '0')}` : score.toString().padStart(4, '0');
      ctx.font = '900 48px Georgia, serif';
      ctx.fillStyle = score < 0 ? '#ef4444' : p.color;
      ctx.fillText(scoreStr, x + colW / 2, boxY + 78);

      ctx.font = '700 16px -apple-system, sans-serif';
      ctx.fillStyle = '#a8a29e';
      ctx.fillText(`${pops} HITS`, x + colW / 2, boxY + 114);
    });
  }

  update(dt) {
    if (this.targetCooldown > 0) {
      this.targetCooldown = Math.max(0, this.targetCooldown - dt);
    }

    if (this.targetGroup.visible) {
      this.targetFlipAngle = THREE.MathUtils.lerp(this.targetFlipAngle, 0, Math.min(1, dt * 8));
      const t = Date.now() * 0.0025;
      this.targetGroup.rotation.x = this.targetFlipAngle;
      this.targetGroup.rotation.y = Math.sin(t) * 0.08;
      const targetScale = this.targetCooldown > 0 ? 0.85 : 1.0;
      this.targetGroup.scale.setScalar(
        THREE.MathUtils.lerp(this.targetGroup.scale.x, targetScale, Math.min(1, dt * 12))
      );
    }

    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001;
    const isFlashing = this.timeLeft <= 10 && this.timeLeft > 0;
    if (isFlashing && now - this.lastFlashTime >= 0.25) {
      this.lastFlashTime = now;
      this.render();
    } else if (this.needsRedraw) {
      this.render();
    }
  }
}
