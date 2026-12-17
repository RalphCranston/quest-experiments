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
    this._buildBarScoreDisplays();
    this._buildTimberFrame();
    this._buildWoodenSign();
    this._buildSideProps();
  }

  _buildBarScoreDisplays() {
    this.scoreState = {
      isMultiplayer: false,
      activePlayers: [1],
      playerNames: { 1: 'Player 1', 2: 'Player 2', 3: 'Player 3' },
      playerScores: { 1: 0, 2: 0, 3: 0 },
      playerPops: { 1: 0, 2: 0, 3: 0 },
      localPlayerId: 1,
      isPaused: false,
    };
    this._scoreSig = '';

    if (typeof document !== 'undefined') {
      this.barScoreCanvas = document.createElement('canvas');
      this.barScoreCanvas.width = 1024;
      this.barScoreCanvas.height = 224;
      this.barScoreCtx = this.barScoreCanvas.getContext('2d');
      this.barScoreTex = new THREE.CanvasTexture(this.barScoreCanvas);
      this.barScoreTex.minFilter = THREE.LinearFilter;
      this.barScoreTex.magFilter = THREE.LinearFilter;
    } else {
      this.barScoreCanvas = null;
      this.barScoreCtx = null;
      this.barScoreTex = new THREE.Texture();
    }

    const faceMat = new THREE.MeshBasicMaterial({ map: this.barScoreTex });
    this.stationPlaques = {};
    const stations = [
      { id: 1, x: 0.0 },
      { id: 2, x: -1.35 },
      { id: 3, x: 1.35 },
    ];

    stations.forEach((st) => {
      const plaque = new THREE.Group();
      plaque.position.set(st.x, 0.835, 0.045);
      plaque.rotation.x = -0.75;
      plaque.visible = st.id === 1;

      const backing = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.24, 0.024), this.oakDark);
      const trimTop = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.016, 0.03), this.brassMat);
      trimTop.position.y = 0.12;
      const trimBtm = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.016, 0.03), this.brassMat);
      trimBtm.position.y = -0.12;

      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.21), faceMat);
      face.position.z = 0.014;

      plaque.add(backing, trimTop, trimBtm, face);
      this.group.add(plaque);
      this.stationPlaques[st.id] = plaque;
    });

    this._renderBarScore();
  }

  setScoreData({
    isMultiplayer = false,
    activePlayers = [1],
    playerNames = {},
    playerScores = {},
    playerPops = {},
    localPlayerId = 1,
    isPaused = false,
  } = {}) {
    const cleanPlayers =
      Array.isArray(activePlayers) && activePlayers.length > 0 ? [...activePlayers] : [1];
    const sig = [
      isMultiplayer ? 1 : 0,
      cleanPlayers.join(','),
      localPlayerId,
      isPaused ? 1 : 0,
      ...[1, 2, 3].map(
        (pid) =>
          `${playerNames[pid] || `Player ${pid}`}:${playerScores[pid] || 0}:${playerPops[pid] || 0}`
      ),
    ].join('|');

    if (sig === this._scoreSig) return;
    this._scoreSig = sig;

    this.scoreState = {
      isMultiplayer: Boolean(isMultiplayer),
      activePlayers: cleanPlayers,
      playerNames: {
        1: playerNames[1] || 'Player 1',
        2: playerNames[2] || 'Player 2',
        3: playerNames[3] || 'Player 3',
      },
      playerScores: {
        1: playerScores[1] || 0,
        2: playerScores[2] || 0,
        3: playerScores[3] || 0,
      },
      playerPops: {
        1: playerPops[1] || 0,
        2: playerPops[2] || 0,
        3: playerPops[3] || 0,
      },
      localPlayerId: localPlayerId || 1,
      isPaused: Boolean(isPaused),
    };

    [1, 2, 3].forEach((pid) => {
      const plaque = this.stationPlaques?.[pid];
      if (!plaque) return;
      plaque.visible = this.scoreState.isMultiplayer
        ? this.scoreState.activePlayers.includes(pid)
        : pid === 1;
    });

    this._renderBarScore();
  }

  _renderBarScore() {
    const ctx = this.barScoreCtx;
    if (!ctx) return;

    const w = 1024;
    const h = 224;
    ctx.fillStyle = '#111613';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#c59234';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    const { isMultiplayer, activePlayers, playerNames, playerScores, playerPops, localPlayerId, isPaused } =
      this.scoreState;

    const visibleIds = isMultiplayer ? activePlayers : [1];
    const palette = {
      1: { color: '#fbbf24', border: '#d97706' },
      2: { color: '#38bdf8', border: '#0284c7' },
      3: { color: '#f472b6', border: '#db2777' },
    };

    let maxScore = -Infinity;
    visibleIds.forEach((pid) => {
      const s = playerScores[pid] || 0;
      if (s > maxScore) maxScore = s;
    });

    const padX = 18;
    const gap = 14;
    const cardW = (w - padX * 2 - gap * (visibleIds.length - 1)) / visibleIds.length;
    const cardY = 16;
    const cardH = h - 32;

    visibleIds.forEach((pid, idx) => {
      const x = padX + idx * (cardW + gap);
      const st = palette[pid] || palette[1];
      const sc = playerScores[pid] || 0;
      const pops = playerPops[pid] || 0;
      const rawName = (playerNames[pid] || `Player ${pid}`).slice(0, 14);
      const nameLabel = isMultiplayer && pid === localPlayerId ? `${rawName} (YOU)` : rawName;
      const isLeader = isMultiplayer && sc === maxScore && sc > 0;

      ctx.fillStyle = '#1c221e';
      ctx.fillRect(x, cardY, cardW, cardH);

      ctx.strokeStyle = isLeader ? '#fde047' : st.border;
      ctx.lineWidth = isLeader ? 5 : 3;
      ctx.strokeRect(x, cardY, cardW, cardH);

      ctx.font = `800 ${visibleIds.length === 1 ? 30 : visibleIds.length === 2 ? 25 : 21}px -apple-system, BlinkMacSystemFont, sans-serif`;
      ctx.fillStyle = st.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(nameLabel.toUpperCase(), x + cardW * 0.5, cardY + 34);

      const scStr = sc < 0 ? `-${Math.abs(sc)}` : `${sc}`;
      ctx.font = `900 ${visibleIds.length === 1 ? 82 : 68}px Georgia, serif`;
      ctx.fillStyle = sc < 0 ? '#ef4444' : '#fef3c7';
      ctx.fillText(scStr, x + cardW * 0.5, cardY + 106);

      ctx.font = '700 20px -apple-system, sans-serif';
      ctx.fillStyle = '#a8a29e';
      ctx.fillText(`${pops} HITS`, x + cardW * 0.5, cardY + 162);
    });

    if (isPaused) {
      ctx.fillStyle = 'rgba(180, 83, 9, 0.92)';
      ctx.fillRect(w * 0.5 - 120, 4, 240, 34);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.5 - 120, 4, 240, 34);
      ctx.font = '900 20px -apple-system, sans-serif';
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GAME PAUSED', w * 0.5, 21);
    }

    if (this.barScoreTex) {
      this.barScoreTex.needsUpdate = true;
    }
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
