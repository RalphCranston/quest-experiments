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

    this.canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    if (this.canvas) {
      this.canvas.width = 1024;
      this.canvas.height = 352;
      this.ctx = this.canvas.getContext('2d');
      this.texture = new THREE.CanvasTexture(this.canvas);
      this.texture.minFilter = THREE.LinearFilter;
      this.texture.magFilter = THREE.LinearFilter;
    } else {
      this.ctx = null;
      this.texture = new THREE.Texture();
    }

    this.boardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 0.44),
      new THREE.MeshBasicMaterial({ map: this.texture, side: THREE.DoubleSide })
    );
    this.group.add(this.boardMesh);

    this._buildFrame();
    this._buildFinalResultsBoard();

    this.targetCooldown = 0;
    this.targetFlipAngle = 0;
    this.targetLabel = 'START';
    this._buildTarget();

    this.round = 'TIMBERLINE GALLERY';
    this.score = 0;
    this.pops = 0;
    this.highScore =
      typeof localStorage !== 'undefined'
        ? parseInt(localStorage.getItem('timberline_gallery_high') || '0', 10)
        : 0;
    this.timeLeft = 60;
    this.statusText = 'SHOOT WOODEN BULLSEYE TO START!';
    this.statusColor = '#f5d08a';

    this.isMultiplayer = false;
    this.localPlayerId = 1;
    this.activePlayers = [1];
    this.roomCode = null;
    this.playerNames = { 1: 'Player 1', 2: 'Player 2', 3: 'Player 3' };
    this.playerScores = { 1: 0, 2: 0, 3: 0 };
    this.playerPops = { 1: 0, 2: 0, 3: 0 };
    this.isPaused = false;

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

  _buildFinalResultsBoard() {
    this.resultsGroup = new THREE.Group();
    this.resultsGroup.position.set(0, 1.66, -3.15);
    this.resultsGroup.visible = false;
    this.scene.add(this.resultsGroup);

    this.resultsCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    if (this.resultsCanvas) {
      this.resultsCanvas.width = 1024;
      this.resultsCanvas.height = 624;
      this.resultsCtx = this.resultsCanvas.getContext('2d');
      this.resultsTex = new THREE.CanvasTexture(this.resultsCanvas);
      this.resultsTex.minFilter = THREE.LinearFilter;
      this.resultsTex.magFilter = THREE.LinearFilter;
    } else {
      this.resultsCtx = null;
      this.resultsTex = new THREE.Texture();
    }

    const boardMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.16, 1.32),
      new THREE.MeshBasicMaterial({ map: this.resultsTex, side: THREE.DoubleSide })
    );
    this.resultsGroup.add(boardMesh);

    const rawWoodTex = getTexture('wood_plywood_raw');
    const woodMat = new THREE.MeshLambertMaterial({
      color: 0x4b3220,
      map: rawWoodTex || null,
    });
    const fw = 2.24;
    const fh = 1.40;
    const ft = 0.055;
    const hBar = new THREE.BoxGeometry(fw, ft, 0.05);
    const vBar = new THREE.BoxGeometry(ft, fh, 0.05);
    const topBar = new THREE.Mesh(hBar, woodMat);
    topBar.position.set(0, fh * 0.5, 0.015);
    const btmBar = new THREE.Mesh(hBar, woodMat);
    btmBar.position.set(0, -fh * 0.5, 0.015);
    const lBar = new THREE.Mesh(vBar, woodMat);
    lBar.position.set(-fw * 0.5, 0, 0.015);
    const rBar = new THREE.Mesh(vBar, woodMat);
    rBar.position.set(fw * 0.5, 0, 0.015);
    this.resultsGroup.add(topBar, btmBar, lBar, rBar);
  }

  hideFinalResults() {
    if (this.resultsGroup) {
      this.resultsGroup.visible = false;
    }
  }

  showFinalResults({
    isMultiplayer = false,
    activePlayers = [1],
    scores = {},
    pops = {},
    localPlayerId = 1,
    highScore = this.highScore,
    playerNames = {},
    leaderboard = [],
  } = {}) {
    if (!this.resultsGroup) return;
    this.resultsGroup.visible = true;
    const ctx = this.resultsCtx;
    if (!ctx) return;

    const w = 1024;
    const h = 624;
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0.0, '#161a18');
    bgGrad.addColorStop(1.0, '#0a0d0b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#c59234';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    ctx.fillStyle = '#3c2415';
    ctx.fillRect(22, 22, w - 44, 68);

    const resolveName = (pid) =>
      (playerNames && playerNames[pid]) ||
      this.playerNames?.[pid] ||
      (pid === 1 ? 'Player 1' : pid === 2 ? 'Player 2' : 'Player 3');

    const playerMeta = {
      1: { name: resolveName(1), short: resolveName(1), color: '#fbbf24', border: '#d97706' },
      2: { name: resolveName(2), short: resolveName(2), color: '#38bdf8', border: '#0284c7' },
      3: { name: resolveName(3), short: resolveName(3), color: '#f472b6', border: '#db2777' },
    };

    if (isMultiplayer) {
      const list = (activePlayers && activePlayers.length > 0 ? activePlayers : [1]).map((pid) => ({
        id: pid,
        score: scores[pid] ?? 0,
        pops: pops[pid] ?? 0,
        meta: playerMeta[pid] || playerMeta[1],
      }));
      list.sort((a, b) => b.score - a.score || b.pops - a.pops || a.id - b.id);

      const topScore = list[0].score;
      const topPlayers = list.filter((p) => p.score === topScore);
      const isTie = topPlayers.length > 1;

      ctx.font = '900 34px Georgia, serif';
      ctx.fillStyle = isTie ? '#38bdf8' : '#fbbf24';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const bannerTitle = isTie
        ? `TIE GAME: ${topPlayers.map((p) => p.meta.short).join(' & ')} (${topScore} PTS)`
        : `WINNER: ${list[0].meta.name.toUpperCase()} (${topScore} PTS)!`;
      ctx.fillText(bannerTitle, w / 2, 56);

      ctx.font = '800 20px -apple-system, sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('MATCH STANDINGS', 286, 114);

      const rowH = 110;
      const startY = 140;
      const gap = 16;
      const ranks = ['1ST', '2ND', '3RD'];

      list.forEach((entry, idx) => {
        const ry = startY + idx * (rowH + gap);
        const isWinnerRow = entry.score === topScore;
        const isYou = entry.id === localPlayerId;

        ctx.fillStyle = isWinnerRow ? 'rgba(180, 83, 9, 0.25)' : '#1e201d';
        ctx.roundRect(32, ry, 508, rowH, 12);
        ctx.fill();

        ctx.strokeStyle = isWinnerRow ? '#fbbf24' : entry.meta.border;
        ctx.lineWidth = isWinnerRow ? 4 : 3;
        ctx.stroke();

        ctx.font = '900 28px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = isWinnerRow ? '#fbbf24' : '#94a3b8';
        ctx.fillText(ranks[idx] || `#${idx + 1}`, 50, ry + rowH / 2);

        ctx.font = '800 24px -apple-system, sans-serif';
        ctx.fillStyle = entry.meta.color;
        const baseName = entry.meta.name.slice(0, 14);
        const label = isYou ? `${baseName} (YOU)` : baseName;
        ctx.fillText(label, 124, ry + 38);

        ctx.font = '700 18px -apple-system, sans-serif';
        ctx.fillStyle = '#a8a29e';
        ctx.fillText(`${entry.pops} HITS`, 124, ry + 76);

        const sStr = entry.score < 0 ? `-${Math.abs(entry.score)}` : `${entry.score}`;
        ctx.font = '900 38px Georgia, serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = entry.score < 0 ? '#ef4444' : entry.meta.color;
        ctx.fillText(`${sStr}`, 522, ry + rowH / 2);
      });
    } else {
      const soloName = resolveName(localPlayerId || 1);
      const soloScore = scores[1] ?? scores[localPlayerId] ?? this.score ?? 0;
      const soloPops = pops[1] ?? pops[localPlayerId] ?? this.pops ?? 0;
      const best = Math.max(highScore || 0, this.highScore || 0, soloScore);
      const isNewBest = soloScore > 0 && soloScore >= best;

      ctx.font = '900 34px Georgia, serif';
      ctx.fillStyle = '#fbbf24';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        isNewBest ? `${soloName.toUpperCase()} — NEW HIGH SCORE!` : `MATCH COMPLETE — ${soloName.toUpperCase()}`,
        w / 2,
        56
      );

      ctx.font = '800 20px -apple-system, sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('MATCH SUMMARY', 286, 114);

      const cards = [
        { title: 'FINAL SCORE', value: `${soloScore}`, color: soloScore < 0 ? '#ef4444' : '#fbbf24', y: 140 },
        { title: 'TARGETS HIT', value: `${soloPops}`, color: '#38bdf8', y: 266 },
        { title: 'PERSONAL BEST', value: `${best}`, color: '#4ade80', y: 392 },
      ];
      cards.forEach((c) => {
        ctx.fillStyle = '#1f2320';
        ctx.roundRect(32, c.y, 508, 110, 12);
        ctx.fill();
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.font = '800 22px -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText(c.title, 60, c.y + 55);

        ctx.font = '900 48px Georgia, serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = c.color;
        ctx.fillText(c.value, 514, c.y + 55);
      });
    }

    // Right column: HALL OF FAME — TOP 5 RUNNING HIGH SCORES
    ctx.textAlign = 'center';
    ctx.font = '800 20px -apple-system, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('HALL OF FAME — TOP 5 HIGH SCORES', 776, 114);

    ctx.fillStyle = '#161a18';
    ctx.roundRect(560, 140, 432, 362, 12);
    ctx.fill();
    ctx.strokeStyle = '#92622e';
    ctx.lineWidth = 3;
    ctx.stroke();

    const top5 = Array.isArray(leaderboard) ? leaderboard.slice(0, 5) : [];
    if (top5.length === 0) {
      ctx.font = '700 20px -apple-system, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('NO HIGH SCORES YET', 776, 315);
    } else {
      top5.forEach((entry, idx) => {
        const ey = 158 + idx * 66;
        ctx.fillStyle = idx === 0 ? 'rgba(251, 191, 36, 0.14)' : '#1e221e';
        ctx.roundRect(574, ey, 404, 54, 8);
        ctx.fill();

        ctx.font = '900 22px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = idx === 0 ? '#fbbf24' : '#94a3b8';
        ctx.fillText(`#${idx + 1}`, 590, ey + 28);

        ctx.font = '800 21px -apple-system, sans-serif';
        ctx.fillStyle = '#f5efe6';
        ctx.fillText(String(entry.name || 'Player').slice(0, 14), 642, ey + 28);

        ctx.font = '900 24px Georgia, serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = idx === 0 ? '#fbbf24' : '#4ade80';
        ctx.fillText(`${entry.score}`, 962, ey + 28);
      });
    }

    ctx.fillStyle = '#1c1917';
    ctx.roundRect(32, 536, w - 64, 58, 12);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '800 24px -apple-system, sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.fillText('SHOOT THE "PLAY AGAIN" PADDLE ABOVE FOR A NEW MATCH!', w / 2, 565);

    this.resultsTex.needsUpdate = true;
  }

  _buildTarget() {
    this.targetGroup = new THREE.Group();
    this.targetGroup.position.set(0.94, 0, 0.04);
    this.group.add(this.targetGroup);

    // Painted wooden bullseye canvas texture on the front face of the wooden paddle
    let pTex = new THREE.Texture();
    if (typeof document !== 'undefined') {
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
      pTex = new THREE.CanvasTexture(pCanvas);
    }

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
    if (typeof document !== 'undefined') {
      this.targetLabelCanvas = document.createElement('canvas');
      this.targetLabelCanvas.width = 512;
      this.targetLabelCanvas.height = 128;
      this.targetLabelCtx = this.targetLabelCanvas.getContext('2d');
      this.targetLabelTex = new THREE.CanvasTexture(this.targetLabelCanvas);
    } else {
      this.targetLabelCanvas = null;
      this.targetLabelCtx = null;
      this.targetLabelTex = new THREE.Texture();
    }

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
    if (!ctx) return;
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
    playerNames,
    isPaused,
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
    if (isPaused !== undefined && Boolean(isPaused) !== this.isPaused) {
      this.isPaused = Boolean(isPaused);
      changed = true;
    }
    if (playerNames !== undefined) {
      let differs = false;
      for (const pid of [1, 2, 3]) {
        const nextName = playerNames[pid] || `Player ${pid}`;
        if (nextName !== this.playerNames[pid]) {
          differs = true;
          break;
        }
      }
      if (differs) {
        this.playerNames = {
          1: playerNames[1] || this.playerNames[1] || 'Player 1',
          2: playerNames[2] || this.playerNames[2] || 'Player 2',
          3: playerNames[3] || this.playerNames[3] || 'Player 3',
        };
        changed = true;
      }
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
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('timberline_gallery_high', this.highScore.toString());
        }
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
    if (!ctx) return;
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
    ctx.strokeStyle = this.isPaused ? '#fbbf24' : this.statusColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = '800 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = this.isPaused ? '#fde047' : this.statusColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.isPaused ? 'GAME PAUSED — SHOOT MENU TO RESUME' : this.statusText, w / 2, 299);

    this.texture.needsUpdate = true;
    this.needsRedraw = false;
  }

  _renderSolo(ctx) {
    ctx.fillStyle = '#24201c';
    ctx.roundRect(36, 116, 452, 136, 10);
    ctx.fill();

    const soloName = (this.playerNames?.[this.localPlayerId] || this.playerNames?.[1] || 'Player 1')
      .slice(0, 14)
      .toUpperCase();
    ctx.font = '700 18px -apple-system, sans-serif';
    ctx.fillStyle = '#a8a29e';
    ctx.textAlign = 'center';
    ctx.fillText(`${soloName} SCORE`, 262, 142);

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
      { id: 1, name: this.playerNames?.[1] || 'Player 1', color: '#fbbf24', border: '#d97706' },
      { id: 2, name: this.playerNames?.[2] || 'Player 2', color: '#38bdf8', border: '#0284c7' },
      { id: 3, name: this.playerNames?.[3] || 'Player 3', color: '#f472b6', border: '#db2777' },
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
      const cleanName = String(p.name).slice(0, 12);
      ctx.fillText(p.id === this.localPlayerId ? `${cleanName} (YOU)` : cleanName, x + colW / 2, boxY + 24);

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
