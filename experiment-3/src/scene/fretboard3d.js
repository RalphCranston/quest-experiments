import * as THREE from 'three';
import { cloneModel, getTexture } from '../assets.js';
import { STRING_SHORT, ROLE_COLORS, getFretMidi, getFretPc, noteName } from '../theory/musicTheory.js';
import { createCanvasTexture } from '../ui/canvasTexture.js';

const BOARD_W = 2.24;
const BOARD_H = 0.56;
const STRING_SPACING = 0.078;

function fretWireX(f) {
  // Gently tapered fret spacing from nut (-0.96) to fret 12 (+0.98)
  const t = f / 12;
  const curved = t * 0.88 + (t * (2 - t)) * 0.12;
  return -0.96 + curved * 1.94;
}

function fretNodeX(f) {
  if (f === 0) return fretWireX(0) - 0.085;
  return (fretWireX(f - 1) + fretWireX(f)) * 0.5;
}

export function createFretboard3D({ onFretTrigger } = {}) {
  const root = new THREE.Group();
  root.position.set(0, 0, -0.40);

  // Pedestal base sitting on studio floor
  const pedestal = cloneModel('fretboard_pedestal');
  if (pedestal) {
    pedestal.scale.set(1.15, 1.0, 1.0);
    root.add(pedestal);
  }

  // Adjustable tilt/height pivot for the fretboard deck
  const boardPivot = new THREE.Group();
  boardPivot.position.set(0, 0.96, 0);
  boardPivot.rotation.x = -0.94; // ~36 deg above horizontal (ergonomic drafting-table angle)
  root.add(boardPivot);

  // Walnut frame & Rosewood fingerboard
  const walnutFrame = new THREE.Mesh(
    new THREE.BoxGeometry(BOARD_W + 0.08, BOARD_H + 0.08, 0.036),
    new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.44 })
  );
  walnutFrame.position.z = -0.022;
  boardPivot.add(walnutFrame);

  const roseTex = getTexture('fretboard_rosewood');
  const fingerboard = new THREE.Mesh(
    new THREE.BoxGeometry(BOARD_W, BOARD_H, 0.022),
    new THREE.MeshStandardMaterial({
      map: roseTex || null,
      color: roseTex ? 0xffffff : 0x3a2016,
      roughness: 0.36,
      metalness: 0.05,
    })
  );
  fingerboard.position.z = -0.005;
  boardPivot.add(fingerboard);

  // Ivory Nut (at fret 0 wire)
  const nut = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, BOARD_H - 0.03, 0.016),
    new THREE.MeshStandardMaterial({ color: 0xf6eedc, roughness: 0.35 })
  );
  nut.position.set(fretWireX(0), 0, 0.009);
  boardPivot.add(nut);

  // 12 Brushed-Brass Frets
  const fretMat = new THREE.MeshStandardMaterial({ color: 0xd9b86c, roughness: 0.25, metalness: 0.88 });
  for (let f = 1; f <= 12; f++) {
    const fw = new THREE.Mesh(new THREE.BoxGeometry(0.007, BOARD_H - 0.03, 0.011), fretMat);
    fw.position.set(fretWireX(f), 0, 0.007);
    boardPivot.add(fw);
  }

  // Pearl Inlay Dots at frets 3, 5, 7, 9, and double-dot 12
  const inlayMat = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.22, metalness: 0.15 });
  const inlayGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.004, 16);
  const addInlay = (f, yOff = 0) => {
    const dot = new THREE.Mesh(inlayGeo, inlayMat);
    dot.rotation.x = Math.PI / 2;
    dot.position.set(fretNodeX(f), yOff, 0.007);
    boardPivot.add(dot);
  };
  [3, 5, 7, 9].forEach((f) => addInlay(f, 0));
  addInlay(12, 0.12);
  addInlay(12, -0.12);

  // Fret Number Bar (0..12 across top edge)
  const fretNumTex = createCanvasTexture(
    { width: 2048, height: 128, background: 'rgba(28, 22, 18, 0.92)', borderColor: '#b45309', borderWidth: 4, radius: 14 },
    (ctx, cw, ch) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let f = 0; f <= 12; f++) {
        const nx = ((fretNodeX(f) + BOARD_W / 2) / BOARD_W) * cw;
        const isAnchor = f === 0 || f === 3 || f === 5 || f === 7 || f === 9 || f === 12;
        ctx.fillStyle = isAnchor ? '#fbbf24' : '#cbd5e1';
        ctx.font = `${isAnchor ? '800 44px' : '600 34px'} -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.fillText(f === 0 ? 'OPEN' : String(f), nx, ch / 2);
      }
    }
  );
  const fretNumStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(BOARD_W, 0.11),
    new THREE.MeshBasicMaterial({ map: fretNumTex, transparent: true })
  );
  fretNumStrip.position.set(0, BOARD_H / 2 + 0.085, 0.005);
  boardPivot.add(fretNumStrip);

  // 6 Strings + Dynamic String Labels
  let stringOrder = 'tab'; // 'tab' (Low E bottom) | 'player' (Low E top)
  const getStringY = (s) => (stringOrder === 'tab' ? (s - 2.5) * STRING_SPACING : (2.5 - s) * STRING_SPACING);

  const stringMeshes = [];
  const stringBaseRadius = [0.0046, 0.0039, 0.0033, 0.0028, 0.0023, 0.0019];
  const stringLabelMeshes = [];

  for (let s = 0; s < 6; s++) {
    const r = stringBaseRadius[s];
    const mat = new THREE.MeshStandardMaterial({
      color: s < 4 ? 0xd4a96a : 0xe5e7eb,
      roughness: 0.25,
      metalness: 0.88,
      emissive: 0x000000,
    });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, BOARD_W - 0.06, 8), mat);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(0, getStringY(s), 0.015);
    boardPivot.add(mesh);
    stringMeshes.push({ mesh, mat, pulse: 0 });

    const lblTex = createCanvasTexture(
      { width: 96, height: 96, background: '#261b14', borderColor: '#d97706', borderWidth: 4, radius: 22 },
      (ctx, cw, ch) => {
        ctx.fillStyle = '#fde68a';
        ctx.font = '800 50px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(STRING_SHORT[s], cw / 2, ch / 2);
      }
    );
    const lblMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.062, 0.062),
      new THREE.MeshBasicMaterial({ map: lblTex, transparent: true })
    );
    lblMesh.position.set(-BOARD_W / 2 - 0.075, getStringY(s), 0.012);
    boardPivot.add(lblMesh);
    stringLabelMeshes.push(lblMesh);
  }

  // Texture Cache for Fret Node Labels (zero runtime GC)
  const texCache = new Map();
  function getNodeTexture(label, role, dim = false) {
    const bg = dim ? '#241e1a' : (ROLE_COLORS[role] || ROLE_COLORS.neutral);
    const textCol = dim ? '#94a3b8' : '#111827';
    const borderCol = dim ? '#475569' : '#fffbeb';
    const key = `${label}|${bg}|${textCol}`;
    if (texCache.has(key)) return texCache.get(key);

    const tex = createCanvasTexture(
      { width: 128, height: 128, background: bg, borderColor: borderCol, borderWidth: 8, radius: 60 },
      (ctx, cw, ch) => {
        ctx.fillStyle = textCol;
        const fontSize = label.length >= 5 ? 30 : label.length >= 3 ? 38 : 48;
        ctx.font = `900 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cw / 2, ch / 2 + 2);
      }
    );
    texCache.set(key, tex);
    return tex;
  }

  // 78 Interactive Fret Nodes (6 x 13) + full-cell invisible hit planes for easy VR laser-pinch
  const nodes = [];
  const clickTargets = [];
  const nodeGeo = new THREE.CylinderGeometry(0.027, 0.027, 0.012, 18);
  const ringGeo = new THREE.RingGeometry(0.029, 0.035, 20);
  const hitPadGeo = new THREE.PlaneGeometry(0.132, 0.072);
  const hitPadMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= 12; f++) {
      const group = new THREE.Group();
      group.position.set(fretNodeX(f), getStringY(s), 0.022);

      const puckMat = new THREE.MeshStandardMaterial({
        color: 0x3b2f28,
        roughness: 0.35,
        metalness: 0.1,
        transparent: true,
        opacity: 0.92,
      });
      const puck = new THREE.Mesh(nodeGeo, puckMat);
      puck.rotation.x = Math.PI / 2;
      group.add(puck);

      const labelMesh = new THREE.Mesh(
        new THREE.CircleGeometry(0.026, 18),
        new THREE.MeshBasicMaterial({ map: getNodeTexture('', 'neutral', true), transparent: true })
      );
      labelMesh.position.z = 0.007;
      labelMesh.visible = false;
      group.add(labelMesh);

      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const halo = new THREE.Mesh(ringGeo, haloMat);
      halo.position.z = 0.008;
      group.add(halo);

      const hitPad = new THREE.Mesh(hitPadGeo, hitPadMat);
      hitPad.position.set(fretNodeX(f), getStringY(s), 0.028);
      boardPivot.add(hitPad);

      const nodeObj = {
        stringIdx: s,
        fret: f,
        midi: getFretMidi(s, f),
        pc: getFretPc(s, f),
        group,
        puck,
        hitPad,
        puckMat,
        labelMesh,
        halo,
        haloMat,
        active: false,
        pulse: false,
        hovered: false,
        flashTimer: 0,
      };

      const triggerFn = () => {
        triggerNodePluck(nodeObj);
        onFretTrigger?.(nodeObj);
      };
      puck.userData.fretNode = nodeObj;
      puck.userData.onTrigger = triggerFn;
      hitPad.userData.fretNode = nodeObj;
      hitPad.userData.onTrigger = triggerFn;

      boardPivot.add(group);
      nodes.push(nodeObj);
      clickTargets.push(hitPad, puck);
    }
  }

  function triggerNodePluck(nodeObj) {
    nodeObj.flashTimer = 0.45;
    const st = stringMeshes[nodeObj.stringIdx];
    if (st) st.pulse = 0.45;
  }

  // --- B-String "+1 Fret Shift" Ribbon Overlay ---
  const bShiftGroup = new THREE.Group();
  bShiftGroup.visible = false;
  boardPivot.add(bShiftGroup);

  const bShiftRibbonMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
  });
  const bShiftRibbon = new THREE.Mesh(new THREE.PlaneGeometry(BOARD_W - 0.14, STRING_SPACING * 0.76), bShiftRibbonMat);
  bShiftRibbon.position.set(0.02, 0, 0.011);
  bShiftGroup.add(bShiftRibbon);

  const bShiftBadgeTex = createCanvasTexture(
    { width: 640, height: 84, background: 'rgba(120, 53, 15, 0.94)', borderColor: '#fbbf24', borderWidth: 4, radius: 16 },
    (ctx, cw, ch) => {
      ctx.fillStyle = '#fef3c7';
      ctx.font = '800 28px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('G -> B String Shift: +1 Fret Right!', cw / 2, ch / 2);
    }
  );
  const bShiftBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.12),
    new THREE.MeshBasicMaterial({ map: bShiftBadgeTex, transparent: true })
  );
  bShiftBadge.position.set(0, -BOARD_H / 2 - 0.095, 0.018);
  bShiftGroup.add(bShiftBadge);

  function syncBStringRibbonY() {
    bShiftRibbon.position.y = (getStringY(3) + getStringY(4)) * 0.5;
  }
  syncBStringRibbonY();

  // --- Octave Laser Beams & Step Arches Group ---
  const overlaysGroup = new THREE.Group();
  boardPivot.add(overlaysGroup);

  function clearOverlays() {
    while (overlaysGroup.children.length > 0) {
      const child = overlaysGroup.children.pop();
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (child.material.map) child.material.map.dispose();
        child.material.dispose();
      }
    }
  }

  function showOctaveBeams(beams) {
    clearOverlays();
    if (!beams || beams.length === 0) return;
    for (const b of beams) {
      const p0 = new THREE.Vector3(fretNodeX(b.from.fret), getStringY(b.from.stringIdx), 0.032);
      const p1 = new THREE.Vector3(fretNodeX(b.to.fret), getStringY(b.to.stringIdx), 0.032);
      const mid = p0.clone().add(p1).multiplyScalar(0.5);
      mid.z += 0.075 + p0.distanceTo(p1) * 0.08;
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      const geo = new THREE.TubeGeometry(curve, 18, 0.0055, 6, false);
      const mat = new THREE.MeshBasicMaterial({
        color: b.crossesB ? 0xe879f9 : 0xfbbf24,
        transparent: true,
        opacity: 0.88,
      });
      overlaysGroup.add(new THREE.Mesh(geo, mat));
    }
  }

  function showStepArches(stringIdx, steps) {
    clearOverlays();
    if (!steps || steps.length === 0) return;
    const y = getStringY(stringIdx);
    for (const st of steps) {
      const p0 = new THREE.Vector3(fretNodeX(st.fromFret), y, 0.03);
      const p1 = new THREE.Vector3(fretNodeX(st.toFret), y, 0.03);
      const mid = p0.clone().add(p1).multiplyScalar(0.5);
      mid.z += 0.065;
      const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      const geo = new THREE.TubeGeometry(curve, 12, 0.0045, 6, false);
      const col = st.label === 'H' ? 0x38bdf8 : st.label === 'm3' ? 0xe879f9 : 0xfbbf24;
      overlaysGroup.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col })));

      const badgeTex = createCanvasTexture(
        { width: 96, height: 64, background: '#1c1612', borderColor: st.label === 'H' ? '#38bdf8' : '#fbbf24', borderWidth: 4, radius: 14 },
        (ctx, cw, ch) => {
          ctx.fillStyle = '#fffbeb';
          ctx.font = '900 34px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(st.label, cw / 2, ch / 2);
        }
      );
      const badge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.085, 0.056),
        new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true })
      );
      badge.position.set(mid.x, mid.y, mid.z + 0.015);
      overlaysGroup.add(badge);
    }
  }

  // --- Side Pinch-Drag Handles (Height & Tilt Ergonomics) ---
  const handles = [];
  const handleMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.85 });
  for (const side of [-1, 1]) {
    const hMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 14), handleMat);
    hMesh.position.set(side * (BOARD_W / 2 + 0.135), 0, 0);
    hMesh.userData.isFretboardHandle = true;
    boardPivot.add(hMesh);
    handles.push(hMesh);
  }

  let activePinchHandle = null; // { handIdx, startY, startBoardY, startRotX }

  // --- Celebratory Burst Particles ---
  const burstParticles = [];
  const burstGeo = new THREE.SphereGeometry(0.012, 8, 6);
  function spawnBurst(worldPos, hexColor = 0xfbbf24) {
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 1 });
      const m = new THREE.Mesh(burstGeo, mat);
      m.position.copy(worldPos);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 1.4,
        0.5 + Math.random() * 1.1,
        (Math.random() - 0.5) * 1.4
      );
      root.parent?.add(m);
      burstParticles.push({ mesh: m, mat, vel, life: 0.65 });
    }
  }

  // Direct fingertip poke cooldowns
  const pokeCooldowns = new Map();
  const _nodeWorld = new THREE.Vector3();

  function setStringOrder(order) {
    stringOrder = order === 'player' ? 'player' : 'tab';
    for (let s = 0; s < 6; s++) {
      const y = getStringY(s);
      stringMeshes[s].mesh.position.y = y;
      stringLabelMeshes[s].position.y = y;
    }
    for (const n of nodes) {
      const ny = getStringY(n.stringIdx);
      n.group.position.y = ny;
      n.hitPad.position.y = ny;
    }
    syncBStringRibbonY();
  }

  /**
   * highlights: Map or Array of { stringIdx, fret, label, role, pulse, dim }
   * Or pass options: { defaultShowDimDots: true }
   */
  function setHighlights(entries, { showUnlit = false, showAllNoteNames = false, preferFlat = false } = {}) {
    const byKey = new Map();
    if (entries) {
      for (const e of entries) {
        byKey.set(`${e.stringIdx}:${e.fret}`, e);
      }
    }

    for (const n of nodes) {
      const h = byKey.get(`${n.stringIdx}:${n.fret}`);
      if (h) {
        n.active = true;
        n.pulse = Boolean(h.pulse);
        const lbl = h.label !== undefined ? h.label : noteName(n.pc, preferFlat);
        n.labelMesh.material.map = getNodeTexture(lbl, h.role || 'neutral', Boolean(h.dim));
        n.labelMesh.visible = true;
        n.puckMat.color.set(ROLE_COLORS[h.role] || ROLE_COLORS.neutral);
        n.puckMat.opacity = h.dim ? 0.55 : 0.98;
        n.group.scale.setScalar(h.dim ? 0.85 : 1.08);
      } else if (showAllNoteNames) {
        n.active = false;
        n.pulse = false;
        n.labelMesh.material.map = getNodeTexture(noteName(n.pc, preferFlat), 'neutral', true);
        n.labelMesh.visible = true;
        n.puckMat.color.setHex(0x2a231e);
        n.puckMat.opacity = 0.62;
        n.group.scale.setScalar(0.84);
      } else if (showUnlit) {
        n.active = false;
        n.pulse = false;
        n.labelMesh.visible = false;
        n.puckMat.color.setHex(0x302620);
        n.puckMat.opacity = 0.35;
        n.group.scale.setScalar(0.75);
      } else {
        n.active = false;
        n.pulse = false;
        n.labelMesh.visible = false;
        n.puckMat.color.setHex(0x261e19);
        n.puckMat.opacity = 0.14;
        n.group.scale.setScalar(0.66);
      }
    }
  }

  return {
    root,
    boardPivot,
    nodes,
    getStringOrder: () => stringOrder,
    setStringOrder,
    setHighlights,
    showOctaveBeams,
    showStepArches,
    clearOverlays,
    setBStringShiftHighlight(visible) {
      bShiftGroup.visible = Boolean(visible);
    },
    setARLayout(isAR) {
      if (pedestal) pedestal.visible = !isAR;
      if (isAR) {
        root.position.set(0, 0, -0.58);
        root.scale.setScalar(0.86);
        boardPivot.position.y = 1.04;
        boardPivot.rotation.x = -0.62;
      } else {
        root.position.set(0, 0, -0.40);
        root.scale.setScalar(1.0);
        boardPivot.position.y = 0.96;
        boardPivot.rotation.x = -0.94;
      }
    },
    getNodeWorldPosition(stringIdx, fret, outVec = new THREE.Vector3()) {
      const n = nodes.find((x) => x.stringIdx === stringIdx && x.fret === fret);
      if (n) n.group.getWorldPosition(outVec);
      return outVec;
    },
    pluckVisual(stringIdx, fret) {
      const n = nodes.find((x) => x.stringIdx === stringIdx && x.fret === fret);
      if (n) triggerNodePluck(n);
    },
    spawnBurst,
    getClickTargets() {
      return clickTargets;
    },
    setHoveredObject(obj) {
      for (const n of nodes) {
        n.hovered = obj === n.puck || obj === n.hitPad;
      }
    },
    handlePinchHandles(pinchEvents) {
      if (activePinchHandle) {
        const pe = pinchEvents.find((p) => p.idx === activePinchHandle.handIdx);
        if (!pe || !pe.pinching) {
          activePinchHandle = null;
        } else {
          const dy = pe.pinchPos.y - activePinchHandle.startY;
          boardPivot.position.y = THREE.MathUtils.clamp(activePinchHandle.startBoardY + dy, 0.78, 1.18);
          boardPivot.rotation.x = THREE.MathUtils.clamp(activePinchHandle.startRotX + dy * 0.7, -1.2, -0.5);
        }
        return;
      }
      for (const pe of pinchEvents) {
        if (!pe.pinchJustStarted) continue;
        for (const h of handles) {
          h.getWorldPosition(_nodeWorld);
          if (pe.pinchPos.distanceTo(_nodeWorld) < 0.14) {
            activePinchHandle = {
              handIdx: pe.idx,
              startY: pe.pinchPos.y,
              startBoardY: boardPivot.position.y,
              startRotX: boardPivot.rotation.x,
            };
            return;
          }
        }
      }
    },
    checkFingertipPoke(tipPositions) {
      if (!tipPositions || tipPositions.length === 0) return;
      const now = performance.now();
      for (const tip of tipPositions) {
        for (const n of nodes) {
          n.group.getWorldPosition(_nodeWorld);
          if (tip.pos.distanceTo(_nodeWorld) < 0.044) {
            const key = `${tip.idx}:${n.stringIdx}:${n.fret}`;
            const last = pokeCooldowns.get(key) || 0;
            if (now - last > 380) {
              pokeCooldowns.set(key, now);
              triggerNodePluck(n);
              onFretTrigger?.(n);
              return;
            }
          }
        }
      }
    },
    update(dt, elapsed) {
      for (let s = 0; s < 6; s++) {
        const st = stringMeshes[s];
        if (st.pulse > 0) {
          st.pulse = Math.max(0, st.pulse - dt);
          const v = st.pulse / 0.45;
          st.mat.emissive.setHex(0xfbbf24);
          st.mat.emissiveIntensity = v * 0.85;
          st.mesh.position.z = 0.015 + Math.sin(elapsed * 55) * 0.0025 * v;
        } else {
          st.mat.emissiveIntensity = 0;
          st.mesh.position.z = 0.015;
        }
      }

      for (const n of nodes) {
        if (n.flashTimer > 0) n.flashTimer = Math.max(0, n.flashTimer - dt);
        if (n.hovered) {
          n.haloMat.color.setHex(0x38bdf8);
          n.haloMat.opacity = 0.9;
          n.halo.scale.setScalar(1.12);
        } else if (n.pulse) {
          const p = 0.5 + 0.5 * Math.sin(elapsed * 5.2);
          n.haloMat.color.setHex(0xe879f9);
          n.haloMat.opacity = 0.45 + p * 0.5;
          n.halo.scale.setScalar(1.04 + p * 0.18);
        } else if (n.flashTimer > 0) {
          n.haloMat.color.setHex(0xfbbf24);
          n.haloMat.opacity = n.flashTimer / 0.45;
          n.halo.scale.setScalar(1.22);
        } else {
          n.haloMat.opacity = 0;
        }
      }

      if (bShiftGroup.visible) {
        bShiftRibbonMat.opacity = 0.16 + 0.1 * Math.sin(elapsed * 3.0);
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const bp = burstParticles[i];
        bp.life -= dt;
        if (bp.life <= 0) {
          bp.mesh.parent?.remove(bp.mesh);
          bp.mat.dispose();
          burstParticles.splice(i, 1);
        } else {
          bp.vel.y -= 2.4 * dt;
          bp.mesh.position.addScaledVector(bp.vel, dt);
          bp.mat.opacity = bp.life / 0.65;
        }
      }
    },
  };
}
