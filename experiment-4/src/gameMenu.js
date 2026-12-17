import * as THREE from 'three';
import { getTexture } from './assets.js';

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
    this.rect(x, y, w, h);
  };
}

const BIOME_LABELS = {
  temperate: 'FOREST',
  mountain: 'MOUNTAINS',
  jungle: 'JUNGLE',
  underwater: 'UNDERWATER',
};

/**
 * GameMenu:
 * - Overhead shootable wooden "MENU" Paddle at (-0.94, 2.80, -1.66)
 * - Floating 3D oak & brass Options Panel with shootable wooden buttons & Top 8 High Scores view
 */
export class GameMenu {
  constructor(scene) {
    this.scene = scene;
    this.openState = false;
    this.view = 'options'; // 'options' | 'leaderboard'
    this.toggleFlipAngle = 0;

    this.state = {
      isPaused: false,
      isHost: true,
      biome: 'temperate',
      ambienceLabel: 'NORMAL',
      leaderboard: [],
      playerNames: { 1: 'Player 1', 2: 'Player 2', 3: 'Player 3' },
    };

    this._buildTogglePaddle();
    this._buildPanel();
    this._redrawAll();
  }

  _buildTogglePaddle() {
    this.toggleGroup = new THREE.Group();
    this.toggleGroup.position.set(-0.94, 2.80, -1.66);
    this.scene.add(this.toggleGroup);

    const rawWood = getTexture('wood_plywood_raw');
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4628, map: rawWood || null });
    const brassMat = new THREE.MeshPhongMaterial({ color: 0xc59234, shininess: 85 });

    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.026, 20), woodMat);
    disc.rotation.x = Math.PI / 2;
    this.toggleGroup.add(disc);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.014, 8, 24), brassMat);
    this.toggleGroup.add(rim);

    let faceTex = new THREE.Texture();
    if (typeof document !== 'undefined') {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#24160e';
      ctx.fillRect(0, 0, 256, 256);

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(128, 128, 112, 0, Math.PI * 2);
      ctx.stroke();

      // Clean 3-bar menu icon + MENU text
      ctx.fillStyle = '#fde68a';
      [-28, 0, 28].forEach((dy) => {
        ctx.fillRect(74, 96 + dy - 6, 108, 12);
      });
      ctx.font = '900 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('MENU', 128, 174);
      faceTex = new THREE.CanvasTexture(c);
    }

    const face = new THREE.Mesh(
      new THREE.CircleGeometry(0.20, 20),
      new THREE.MeshBasicMaterial({ map: faceTex })
    );
    face.position.z = 0.016;
    this.toggleGroup.add(face);

    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 8, 8),
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        colorWrite: false,
      })
    );
    hitSphere.name = 'Menu_Toggle_Hit';
    this.toggleGroup.add(hitSphere);

    this.menuToggleHitbox = {
      mesh: hitSphere,
      part: 'menu_toggle',
      action: 'toggle',
      menu: this,
    };
  }

  _createButtonTexture() {
    if (typeof document === 'undefined') {
      return { canvas: null, ctx: null, tex: new THREE.Texture() };
    }
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return { canvas, ctx, tex };
  }

  _renderButton(btn, title, sub = '', disabled = false, accent = '#fbbf24') {
    if (!btn.ctx) return;
    const ctx = btn.ctx;
    const w = 512;
    const h = 112;

    ctx.fillStyle = disabled ? '#1f1b18' : '#2d1c10';
    ctx.roundRect(4, 4, w - 8, h - 8, 14);
    ctx.fill();

    ctx.strokeStyle = disabled ? '#57534e' : accent;
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 32px Georgia, serif';
    ctx.fillStyle = disabled ? '#78716c' : '#fef3c7';
    ctx.fillText(title, w / 2, sub ? 44 : h / 2);

    if (sub) {
      ctx.font = '700 20px -apple-system, sans-serif';
      ctx.fillStyle = disabled ? '#78716c' : accent;
      ctx.fillText(sub, w / 2, 82);
    }
    btn.tex.needsUpdate = true;
  }

  _buildPanel() {
    this.panelGroup = new THREE.Group();
    this.panelGroup.position.set(0, 1.56, -2.55);
    this.panelGroup.visible = false;
    this.scene.add(this.panelGroup);

    const panelW = 1.66;
    const panelH = 1.08;
    const rawWood = getTexture('wood_plywood_raw');
    const frameMat = new THREE.MeshLambertMaterial({ color: 0x3b2618, map: rawWood || null });
    const brassMat = new THREE.MeshPhongMaterial({ color: 0xc59234, shininess: 90 });

    const backBoard = new THREE.Mesh(new THREE.BoxGeometry(panelW, panelH, 0.04), frameMat);
    backBoard.position.z = -0.025;
    this.panelGroup.add(backBoard);

    const hBar = new THREE.BoxGeometry(panelW + 0.06, 0.045, 0.06);
    const vBar = new THREE.BoxGeometry(0.045, panelH + 0.06, 0.06);
    const topB = new THREE.Mesh(hBar, brassMat);
    topB.position.set(0, panelH * 0.5, 0);
    const btmB = new THREE.Mesh(hBar, brassMat);
    btmB.position.set(0, -panelH * 0.5, 0);
    const leftB = new THREE.Mesh(vBar, brassMat);
    leftB.position.set(-panelW * 0.5, 0, 0);
    const rightB = new THREE.Mesh(vBar, brassMat);
    rightB.position.set(panelW * 0.5, 0, 0);
    this.panelGroup.add(topB, btmB, leftB, rightB);

    // Header banner & backdrop
    if (typeof document !== 'undefined') {
      this.boardCanvas = document.createElement('canvas');
      this.boardCanvas.width = 1024;
      this.boardCanvas.height = 668;
      this.boardCtx = this.boardCanvas.getContext('2d');
      this.boardTex = new THREE.CanvasTexture(this.boardCanvas);
      this.boardTex.minFilter = THREE.LinearFilter;
      this.boardTex.magFilter = THREE.LinearFilter;
    } else {
      this.boardCanvas = null;
      this.boardCtx = null;
      this.boardTex = new THREE.Texture();
    }

    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(panelW - 0.04, panelH - 0.04),
      new THREE.MeshBasicMaterial({ map: this.boardTex })
    );
    boardFace.position.z = 0.002;
    this.panelGroup.add(boardFace);

    // 6 Options View Buttons (2 cols x 3 rows)
    this.optionsGroup = new THREE.Group();
    this.panelGroup.add(this.optionsGroup);
    this.optionButtons = [];

    const specs = [
      { action: 'resume', col: 0, row: 0 },
      { action: 'toggle_pause', col: 1, row: 0 },
      { action: 'restart', col: 0, row: 1 },
      { action: 'cycle_biome', col: 1, row: 1 },
      { action: 'show_leaderboard', col: 0, row: 2 },
      { action: 'cycle_ambience', col: 1, row: 2 },
    ];

    const colX = [-0.39, 0.39];
    const rowY = [0.21, -0.02, -0.25];
    specs.forEach((sp) => {
      const btn = this._makeButtonMesh(0.70, 0.16, sp.action);
      btn.group.position.set(colX[sp.col], rowY[sp.row], 0.024);
      this.optionsGroup.add(btn.group);
      this.optionButtons.push(btn);
    });

    // Leaderboard View Buttons
    this.leaderboardGroup = new THREE.Group();
    this.leaderboardGroup.visible = false;
    this.panelGroup.add(this.leaderboardGroup);
    this.leaderboardButtons = [];

    const backBtn = this._makeButtonMesh(0.68, 0.14, 'show_options');
    backBtn.group.position.set(-0.39, -0.40, 0.024);
    this.leaderboardGroup.add(backBtn.group);
    this.leaderboardButtons.push(backBtn);

    const closeBtn = this._makeButtonMesh(0.68, 0.14, 'resume');
    closeBtn.group.position.set(0.39, -0.40, 0.024);
    this.leaderboardGroup.add(closeBtn.group);
    this.leaderboardButtons.push(closeBtn);
  }

  _makeButtonMesh(w, h, action) {
    const texPack = this._createButtonTexture();
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: texPack.tex })
    );
    mesh.name = `MenuBtn_${action}`;
    group.add(mesh);

    const hitbox = {
      mesh,
      part: 'menu_btn',
      action,
      menu: this,
    };

    return {
      action,
      group,
      mesh,
      hitbox,
      ...texPack,
    };
  }

  _renderBoardBackground() {
    if (!this.boardCtx) return;
    const ctx = this.boardCtx;
    const w = 1024;
    const h = 668;

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#161a17');
    grad.addColorStop(1.0, '#0d100e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#3c2415';
    ctx.fillRect(16, 16, w - 32, 82);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 38px Georgia, serif';
    ctx.fillStyle = '#f5d08a';

    if (this.view === 'leaderboard') {
      ctx.fillText('RUNNING HIGH SCORES — HALL OF FAME', w / 2, 57);
      const list = Array.isArray(this.state.leaderboard) ? this.state.leaderboard.slice(0, 8) : [];
      if (list.length === 0) {
        ctx.font = '700 28px -apple-system, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('NO SCORES RECORDED YET — PLAY A MATCH!', w / 2, 310);
      } else {
        list.forEach((entry, idx) => {
          const y = 120 + idx * 52;
          ctx.fillStyle = idx === 0 ? 'rgba(251, 191, 36, 0.16)' : '#1e221e';
          ctx.roundRect(42, y, w - 84, 44, 8);
          ctx.fill();

          ctx.font = '900 24px Georgia, serif';
          ctx.textAlign = 'left';
          ctx.fillStyle = idx === 0 ? '#fbbf24' : '#94a3b8';
          ctx.fillText(`#${idx + 1}`, 66, y + 23);

          ctx.font = '800 23px -apple-system, sans-serif';
          ctx.fillStyle = '#f5efe6';
          ctx.fillText(String(entry.name || 'Player').slice(0, 14), 134, y + 23);

          ctx.font = '700 18px -apple-system, sans-serif';
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(`${entry.pops || 0} HITS • ${(BIOME_LABELS[entry.biome] || 'FOREST')}`, 470, y + 23);

          ctx.font = '900 26px Georgia, serif';
          ctx.textAlign = 'right';
          ctx.fillStyle = idx === 0 ? '#fbbf24' : '#4ade80';
          ctx.fillText(`${entry.score} PTS`, w - 66, y + 23);
        });
      }
    } else {
      ctx.fillText('GALLERY OPTIONS MENU', w / 2, 57);
      ctx.font = '700 20px -apple-system, sans-serif';
      ctx.fillStyle = this.state.isPaused ? '#fde047' : '#a8a29e';
      ctx.fillText(
        this.state.isPaused
          ? 'GAME IS PAUSED — SHOOT A WOODEN BUTTON TO SELECT'
          : 'SHOOT A WOODEN BUTTON TO SELECT AN OPTION',
        w / 2,
        626
      );
    }

    this.boardTex.needsUpdate = true;
  }

  _redrawAll() {
    this._renderBoardBackground();
    const { isPaused, isHost, biome, ambienceLabel } = this.state;
    const biomeName = BIOME_LABELS[biome] || 'FOREST';

    this.optionButtons.forEach((btn) => {
      if (btn.action === 'resume') {
        this._renderButton(btn, 'RESUME GAME', 'CLOSE MENU', false, '#4ade80');
      } else if (btn.action === 'toggle_pause') {
        this._renderButton(
          btn,
          isPaused ? 'UNPAUSE GAME' : 'PAUSE GAME',
          isHost ? (isPaused ? 'CURRENTLY PAUSED' : 'FREEZE TIMER & TARGETS') : 'HOST ONLY',
          !isHost,
          '#fbbf24'
        );
      } else if (btn.action === 'restart') {
        this._renderButton(
          btn,
          'RESTART MATCH',
          isHost ? 'RESET SCORES & START OVER' : 'HOST ONLY',
          !isHost,
          '#f87171'
        );
      } else if (btn.action === 'cycle_biome') {
        this._renderButton(
          btn,
          `HALL: ${biomeName}`,
          isHost ? 'SHOOT TO SWITCH HALL' : 'HOST ONLY',
          !isHost,
          '#38bdf8'
        );
      } else if (btn.action === 'show_leaderboard') {
        this._renderButton(btn, 'HIGH SCORES', 'VIEW HALL OF FAME', false, '#fde68a');
      } else if (btn.action === 'cycle_ambience') {
        this._renderButton(btn, `AMBIENCE: ${ambienceLabel}`, 'SHOOT TO ADJUST VOLUME', false, '#c084fc');
      }
    });

    this.leaderboardButtons.forEach((btn) => {
      if (btn.action === 'show_options') {
        this._renderButton(btn, 'BACK TO MENU', '', false, '#fbbf24');
      } else if (btn.action === 'resume') {
        this._renderButton(btn, 'CLOSE MENU', '', false, '#4ade80');
      }
    });
  }

  setState(next = {}) {
    this.state = { ...this.state, ...next };
    this._redrawAll();
  }

  setView(view = 'options') {
    this.view = view === 'leaderboard' ? 'leaderboard' : 'options';
    this.optionsGroup.visible = this.view === 'options';
    this.leaderboardGroup.visible = this.view === 'leaderboard';
    this._redrawAll();
  }

  isMenuOpen() {
    return this.openState;
  }

  open(laneX = 0) {
    this.openState = true;
    this.toggleFlipAngle = -Math.PI * 0.45;
    this.panelGroup.position.set(laneX, 1.56, -2.55);
    this.panelGroup.visible = true;
    this.panelGroup.scale.setScalar(0.85);
    this.setView('options');
  }

  close() {
    this.openState = false;
    this.toggleFlipAngle = -Math.PI * 0.45;
    this.panelGroup.visible = false;
  }

  toggle(laneX = 0) {
    if (this.openState) this.close();
    else this.open(laneX);
    return this.openState;
  }

  getActiveHitboxes() {
    if (!this.openState) {
      return [this.menuToggleHitbox];
    }
    const btns =
      this.view === 'leaderboard'
        ? this.leaderboardButtons.map((b) => b.hitbox)
        : this.optionButtons.map((b) => b.hitbox);
    return [this.menuToggleHitbox, ...btns];
  }

  update(dt) {
    this.toggleFlipAngle = THREE.MathUtils.lerp(this.toggleFlipAngle, 0, Math.min(1, dt * 8));
    this.toggleGroup.rotation.x = this.toggleFlipAngle;
    this.toggleGroup.rotation.y = Math.sin(Date.now() * 0.0022) * 0.08;

    if (this.openState && this.panelGroup.visible) {
      const s = THREE.MathUtils.lerp(this.panelGroup.scale.x, 1.0, Math.min(1, dt * 14));
      this.panelGroup.scale.setScalar(s);
    }
  }
}
