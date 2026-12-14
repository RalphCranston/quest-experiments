import * as THREE from 'three';

const ITEM_COLORS = {
  green_shell: '#22c55e',
  red_shell: '#ef4444',
  blue_shell: '#3b82f6',
  banana: '#facc15',
  mushroom: '#f87171',
  star: '#fde047',
  lightning: '#38bdf8',
};

const ITEM_NAMES = {
  green_shell: 'GREEN SHELL',
  red_shell: 'RED SHELL',
  blue_shell: 'BLUE SHELL',
  banana: 'BANANA',
  mushroom: 'MUSHROOM',
  star: 'SUPER STAR',
  lightning: 'LIGHTNING',
};

function drawItemIcon(ctx, itemType, cx, cy, size) {
  if (!itemType) return;
  ctx.save();
  ctx.translate(cx, cy);

  if (itemType === 'green_shell' || itemType === 'red_shell' || itemType === 'blue_shell') {
    const col = ITEM_COLORS[itemType];
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, -2, size * 0.42, Math.PI, 0);
    ctx.lineTo(size * 0.42, size * 0.22);
    ctx.lineTo(-size * 0.42, size * 0.22);
    ctx.closePath();
    ctx.fill();

    // Rim
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-size * 0.45, size * 0.14, size * 0.9, size * 0.14);

    // Highlight hex lines
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -2, size * 0.24, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    if (itemType === 'blue_shell') {
      // Tiny white wings
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-size * 0.4, -2);
      ctx.lineTo(-size * 0.62, -size * 0.24);
      ctx.lineTo(-size * 0.34, -size * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(size * 0.4, -2);
      ctx.lineTo(size * 0.62, -size * 0.24);
      ctx.lineTo(size * 0.34, -size * 0.2);
      ctx.closePath();
      ctx.fill();
    }
  } else if (itemType === 'banana') {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-size * 0.35, size * 0.28);
    ctx.quadraticCurveTo(0, -size * 0.45, size * 0.36, size * 0.25);
    ctx.quadraticCurveTo(0, size * 0.08, -size * 0.35, size * 0.28);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-3, -size * 0.22, 6, 7);
  } else if (itemType === 'mushroom') {
    // Stem
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-size * 0.16, size * 0.04, size * 0.32, size * 0.28);
    // Cap
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, size * 0.05, size * 0.38, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // Spots
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-size * 0.14, -size * 0.1, size * 0.08, 0, Math.PI * 2);
    ctx.arc(size * 0.14, -size * 0.08, size * 0.075, 0, Math.PI * 2);
    ctx.arc(0, -size * 0.2, size * 0.065, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemType === 'star') {
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? size * 0.42 : size * 0.18;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-5, -4, 3, 8);
    ctx.fillRect(2, -4, 3, 8);
  } else if (itemType === 'lightning') {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(size * 0.08, -size * 0.42);
    ctx.lineTo(-size * 0.22, size * 0.02);
    ctx.lineTo(0, size * 0.02);
    ctx.lineTo(-size * 0.1, size * 0.42);
    ctx.lineTo(size * 0.24, -size * 0.05);
    ctx.lineTo(0, -size * 0.05);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function ordinal(n) {
  if (n === 1) return '1ST';
  if (n === 2) return '2ND';
  if (n === 3) return '3RD';
  return `${n}TH`;
}

/**
 * Floating Holographic Tabletop HUD that smoothly orbits to the side opposite
 * the player's active glowing bar so it is always upright and readable.
 */
export class TabletopHud3D {
  constructor(trackRoot) {
    this.root = new THREE.Group();
    trackRoot.add(this.root);

    // Main holographic canvas (width 0.66m, height 0.17m)
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 264;
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;

    this.panelMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.14),
      new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, side: THREE.DoubleSide, depthWrite: false })
    );
    this.panelMesh.position.set(0, 0.02, 0);
    this.root.add(this.panelMesh);

    // 3 Clickable 3D Pill Buttons directly below the HUD
    this.buttons = [];
    this.buttonGroup = new THREE.Group();
    this.buttonGroup.position.set(0, -0.072, 0.005);
    this.root.add(this.buttonGroup);

    const btnDefs = [
      { id: 'race_action', label: 'RESTART', x: -0.225, w: 0.086, color: '#22c55e' },
      { id: 'toggle_mode', label: 'MODE: RACE', x: -0.132, w: 0.094, color: '#a855f7' },
      { id: 'toggle_steer', label: 'STEER: TABLE', x: -0.032, w: 0.100, color: '#38bdf8' },
      { id: 'toggle_place', label: 'MOVE TABLE', x: 0.072, w: 0.100, color: '#f59e0b' },
      { id: 'scale_down', label: '- SIZE', x: 0.162, w: 0.072, color: '#f43f5e' },
      { id: 'scale_up', label: '+ SIZE', x: 0.238, w: 0.072, color: '#10b981' },
    ];
    for (const def of btnDefs) {
      const btn = this._makeButton(def);
      this.buttonGroup.add(btn.mesh);
      this.buttons.push(btn);
    }

    this._lastSig = '';
    this._hoveredId = null;
  }

  _makeButton(def) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 72;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;

    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(def.w || 0.092, 0.036),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
    );
    mesh.position.set(def.x, 0, 0);
    const btn = { id: def.id, label: def.label, color: def.color, canvas: c, ctx, tex, mesh };
    this._paintButton(btn, false);
    return btn;
  }

  _paintButton(btn, hovered) {
    const { ctx, canvas, color, label } = btn;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = hovered ? 'rgba(30, 41, 59, 0.96)' : 'rgba(15, 23, 42, 0.86)';
    if (ctx.roundRect) ctx.roundRect(4, 4, canvas.width - 8, canvas.height - 8, 16);
    else ctx.rect(4, 4, canvas.width - 8, canvas.height - 8);
    ctx.fill();

    ctx.strokeStyle = hovered ? '#ffffff' : color;
    ctx.lineWidth = hovered ? 5 : 3.5;
    ctx.stroke();

    ctx.font = '800 28px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 1);
    btn.tex.needsUpdate = true;
  }

  setButtonLabel(id, newLabel) {
    const b = this.buttons.find((btn) => btn.id === id);
    if (b && b.label !== newLabel) {
      b.label = newLabel;
      this._paintButton(b, this._hoveredId === id);
    }
  }

  hitTestRay(raycaster) {
    const meshes = this.buttons.map((b) => b.mesh);
    const hits = raycaster.intersectObjects(meshes, false);
    if (!hits.length) return null;
    const hitMesh = hits[0].object;
    const btn = this.buttons.find((b) => b.mesh === hitMesh);
    return btn ? btn.id : null;
  }

  setHoverId(id) {
    if (this._hoveredId === id) return;
    this._hoveredId = id;
    for (const b of this.buttons) {
      this._paintButton(b, b.id === id);
    }
  }

  syncTransform(anchor) {
    this.root.position.copy(anchor.position);
    this.root.quaternion.copy(anchor.quaternion);
  }

  update(state) {
    const {
      gameMode = 'race',
      battleTimer = 150,
      mapScale = 1,
      racePhase,
      countdownVal,
      localKart,
      rankedKarts,
      steerMode,
      sideLabel,
      placementMode,
      roomCode,
      isMultiplayer,
      fillWithAi = true,
      maxHumanPlayers = 1,
      totalLaps,
    } = state;

    this.setButtonLabel('toggle_mode', gameMode === 'battle' ? 'MODE: BATTLE' : 'MODE: RACE');
    this.setButtonLabel('toggle_steer', steerMode === 'table' ? 'STEER: TABLE' : 'STEER: KART');
    this.setButtonLabel('toggle_place', placementMode ? 'LOCK TABLE' : 'MOVE TABLE');
    this.setButtonLabel('race_action', racePhase === 'lobby' ? 'START GAME' : (racePhase === 'finished' ? 'PLAY AGAIN' : 'RESTART'));

    const rouletteIdx = localKart?.rouletteTimer > 0 ? Math.floor(localKart.rouletteTimer * 12) % 7 : -1;
    const itemShown = localKart?.trailingItem || localKart?.item || (rouletteIdx >= 0
      ? ['green_shell', 'red_shell', 'banana', 'mushroom', 'star', 'blue_shell', 'lightning'][rouletteIdx]
      : null);

    const bSec = Math.max(0, Math.ceil(battleTimer || 0));
    const sig = JSON.stringify({
      gameMode,
      bSec,
      scalePct: Math.round(mapScale * 100),
      racePhase,
      cd: Math.ceil(countdownVal || 0),
      lap: localKart?.lap,
      place: localKart?.place,
      coins: localKart?.coins,
      balloons: localKart?.balloons,
      hits: localKart?.hits,
      itemShown,
      trailing: !!localKart?.trailingItem,
      rouletteIdx,
      steerMode,
      sideLabel,
      placementMode,
      roomCode,
      fillWithAi,
      maxHumanPlayers,
      ranks: rankedKarts.map((k) => `${k.id}:${k.lap}:${k.balloons}:${k.hits}:${k.finished ? 1 : 0}`),
    });
    if (sig === this._lastSig) return;
    this._lastSig = sig;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, 1024, 264);

    // --- Left Card: Mode / Lap / Timer / Balloons ---
    ctx.fillStyle = 'rgba(10, 16, 30, 0.84)';
    ctx.strokeStyle = gameMode === 'battle' ? 'rgba(244, 114, 182, 0.72)' : 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(14, 18, 290, 228, 22);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText(
      gameMode === 'battle'
        ? 'BALLOON BATTLE'
        : `LAP ${Math.min(totalLaps, (localKart?.lap || 1))}/${totalLaps}`,
      34,
      58
    );

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(isMultiplayer ? `RM ${roomCode}` : `${Math.round(mapScale * 100)}%`, 288, 58);
    ctx.textAlign = 'left';

    if (racePhase === 'lobby') {
      ctx.fillStyle = '#4ade80';
      ctx.font = '900 48px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('READY', 159, 134);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '800 18px system-ui, sans-serif';
      const pText = !fillWithAi
        ? `${maxHumanPlayers}P HUMANS ONLY`
        : (isMultiplayer ? 'MP + AI BOTS' : 'SOLO + AI BOTS');
      ctx.fillText(pText, 159, 174);
      ctx.fillStyle = '#fde047';
      ctx.font = '700 16px system-ui, sans-serif';
      ctx.fillText('CLICK START GAME', 159, 214);
      ctx.textAlign = 'left';
    } else if (racePhase === 'countdown') {
      const cdNum = Math.ceil(countdownVal);
      const cdText = cdNum > 0 ? String(cdNum) : 'GO!';
      ctx.fillStyle = cdNum > 0 ? '#fbbf24' : '#4ade80';
      ctx.font = '900 92px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cdText, 159, 166);
    } else if (gameMode === 'battle') {
      if (racePhase === 'finished') {
        const winner = rankedKarts[0];
        const won = winner && localKart && winner.id === localKart.id;
        ctx.fillStyle = won ? '#fde047' : '#f8fafc';
        ctx.font = '900 44px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(won ? 'VICTORY!' : `${ordinal(localKart?.place || 1)}!`, 159, 134);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '700 20px system-ui, sans-serif';
        ctx.fillText(`${winner?.displayName || ''} WINS`, 159, 178);
      } else {
        const mins = Math.floor(bSec / 60);
        const secs = String(bSec % 60).padStart(2, '0');
        ctx.fillStyle = bSec <= 15 ? '#f87171' : '#f8fafc';
        ctx.font = '900 66px system-ui, sans-serif';
        ctx.fillText(`${mins}:${secs}`, 34, 148);

        // Draw 3 Balloon pips + KO count
        const bCount = localKart?.balloons ?? 3;
        for (let b = 0; b < 3; b++) {
          ctx.fillStyle = b < bCount ? (localKart?.colorCss || '#ef4444') : 'rgba(148,163,184,0.22)';
          ctx.beginPath();
          ctx.arc(48 + b * 28, 180, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fde047';
        ctx.font = '800 20px system-ui, sans-serif';
        ctx.fillText(`KO ${localKart?.hits || 0}`, 142, 187);

        ctx.fillStyle = '#7dd3fc';
        ctx.font = '700 17px system-ui, sans-serif';
        ctx.fillText(`BAR: ${sideLabel}`, 34, 222);
      }
    } else if (localKart?.finished) {
      ctx.fillStyle = '#fde047';
      ctx.font = '900 58px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${ordinal(localKart.finishPlace || localKart.place)}!`, 159, 152);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.fillText('FINISH!', 159, 198);
    } else {
      ctx.fillStyle = localKart?.place === 1 ? '#fde047' : '#f8fafc';
      ctx.font = '900 76px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(ordinal(localKart?.place || 1), 38, 158);

      ctx.fillStyle = '#facc15';
      ctx.font = '800 24px system-ui, sans-serif';
      ctx.fillText(`● ${localKart?.coins || 0}`, 38, 214);

      ctx.fillStyle = '#7dd3fc';
      ctx.font = '700 18px system-ui, sans-serif';
      ctx.fillText(`BAR: ${sideLabel}`, 142, 214);
    }

    // --- Center Card: Framed Held Item Slot ---
    ctx.fillStyle = 'rgba(10, 16, 30, 0.88)';
    ctx.strokeStyle = localKart?.trailingItem ? '#fbbf24' : 'rgba(56, 189, 248, 0.78)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(334, 14, 246, 236, 24);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = localKart?.trailingItem ? '#fbbf24' : '#94a3b8';
    ctx.font = '800 19px system-ui, sans-serif';
    ctx.fillText(
      localKart?.trailingItem ? 'TRAILING SHIELD' : (rouletteIdx >= 0 ? 'ROLLING…' : 'ITEM SLOT'),
      457,
      46
    );

    if (itemShown) {
      drawItemIcon(ctx, itemShown, 457, 130, 118);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 20px system-ui, sans-serif';
      ctx.fillText(ITEM_NAMES[itemShown] || '', 457, 224);
    } else {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.font = '900 68px system-ui, sans-serif';
      ctx.fillText('?', 457, 152);
      ctx.fillStyle = '#64748b';
      ctx.font = '700 17px system-ui, sans-serif';
      ctx.fillText(placementMode ? 'GRAB TABLE TO MOVE' : 'HIT ? BOXES', 457, 224);
    }

    // --- Right Card: 1-6 Position Standings ---
    ctx.fillStyle = 'rgba(10, 16, 30, 0.84)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(610, 18, 400, 228, 22);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    for (let i = 0; i < rankedKarts.length && i < 6; i++) {
      const k = rankedKarts[i];
      const y = 52 + i * 33;
      const isMe = localKart && k.id === localKart.id;
      if (isMe) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.beginPath();
        ctx.roundRect(624, y - 22, 372, 28, 8);
        ctx.fill();
      }
      ctx.fillStyle = i === 0 ? '#fde047' : '#cbd5e1';
      ctx.font = '900 21px system-ui, sans-serif';
      ctx.fillText(`${i + 1}`, 636, y);

      ctx.fillStyle = k.colorCss;
      ctx.beginPath();
      ctx.arc(674, y - 7, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isMe ? '#ffffff' : '#e2e8f0';
      ctx.font = isMe ? '900 21px system-ui, sans-serif' : '700 20px system-ui, sans-serif';
      ctx.fillText(k.displayName, 694, y);

      if (gameMode === 'battle') {
        if (k.eliminated) {
          ctx.textAlign = 'right';
          ctx.fillStyle = '#f87171';
          ctx.font = '800 18px system-ui, sans-serif';
          ctx.fillText('OUT', 984, y);
        } else {
          for (let b = 0; b < 3; b++) {
            ctx.fillStyle = b < k.balloons ? k.colorCss : 'rgba(148,163,184,0.22)';
            ctx.beginPath();
            ctx.arc(926 + b * 22, y - 6, 7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        ctx.textAlign = 'right';
        ctx.fillStyle = k.finished ? '#4ade80' : '#94a3b8';
        ctx.font = '700 18px system-ui, sans-serif';
        ctx.fillText(k.finished ? 'FIN' : `L${Math.min(totalLaps, k.lap)}`, 984, y);
      }
      ctx.textAlign = 'left';
    }

    this.tex.needsUpdate = true;
  }
}
