import * as THREE from 'three';
import { guitarSynth } from '../audio/guitarSynth.js';
import { createCanvasTexture } from './canvasTexture.js';

const ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const CHORD_QUALS = [
  { id: 'Maj', suffix: '', label: 'Maj' },
  { id: 'm', suffix: 'm', label: 'm' },
  { id: 'dim', suffix: 'dim', label: 'dim' },
  { id: 'dim7', suffix: 'dim7', label: 'dim7' },
  { id: 'aug', suffix: 'aug', label: 'aug' },
  { id: 'sus2', suffix: 'sus2', label: 'sus2' },
  { id: 'sus4', suffix: 'sus4', label: 'sus4' },
  { id: '7', suffix: '7', label: '7' },
  { id: 'maj7', suffix: 'maj7', label: 'maj7' },
  { id: 'm7', suffix: 'm7', label: 'm7' },
  { id: 'm7b5', suffix: 'm7b5', label: 'm7b5' },
  { id: 'add9', suffix: 'add9', label: 'add9' },
  { id: '9', suffix: '9', label: '9' },
  { id: '13', suffix: '13', label: '13' },
];
const SCALE_TYPES = [
  { label: 'Major Scale', query: 'Major scale' },
  { label: 'Natural Minor', query: 'Natural Minor scale' },
  { label: 'Blues', query: 'Blues scale' },
  { label: 'Dorian', query: 'Dorian scale' },
  { label: 'Mixolydian', query: 'Mixolydian scale' },
  { label: 'Harm Minor', query: 'Harmonic Minor scale' },
  { label: 'Minor Pent', query: 'Minor Pentatonic scale' },
];

export function createVRKeyboard3D({ onSubmit, onClose } = {}) {
  const group = new THREE.Group();
  group.position.set(0, 1.54, -0.85);
  group.rotation.x = -0.18;
  group.visible = false;

  const PANEL_W = 1.66;
  const PANEL_H = 0.78;

  // Walnut frame & slate face
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(PANEL_W + 0.05, PANEL_H + 0.05, 0.028),
    new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.44 })
  );
  frame.position.z = -0.016;
  group.add(frame);

  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(PANEL_W, PANEL_H),
    new THREE.MeshBasicMaterial({ color: 0x151218 })
  );
  group.add(back);

  let activeTab = 'builder'; // 'builder' | 'qwerty'
  let textBuffer = '';
  let selectedRoot = 'G';
  let selectedQual = 'dim';
  let selectedScale = null;

  // --- Preview Bar at Top ---
  let previewTex = null;
  const previewMat = new THREE.MeshBasicMaterial({ transparent: true });
  const previewMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.115), previewMat);
  previewMesh.position.set(-0.31, 0.315, 0.012);
  group.add(previewMesh);

  function renderPreview() {
    if (previewTex) previewTex.dispose();
    const displayStr = textBuffer || 'Tap Root + Chord/Scale or type question…';
    previewTex = createCanvasTexture(
      {
        width: 780,
        height: 96,
        background: '#1e1b26',
        borderColor: textBuffer ? '#818cf8' : '#57534e',
        borderWidth: 4,
        radius: 14,
      },
      (ctx, cw, ch) => {
        ctx.fillStyle = textBuffer ? '#f8fafc' : '#94a3b8';
        ctx.font = `${textBuffer ? '700' : '500'} 28px -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const clipped = displayStr.length > 42 ? `…${displayStr.slice(-41)}` : displayStr;
        ctx.fillText(textBuffer ? `${clipped}|` : clipped, 22, ch / 2);
      }
    );
    previewMat.map = previewTex;
    previewMat.needsUpdate = true;
  }

  function makeBtn({ label, x, y, w, h, bg = '#27211d', border = '#b45309', fg = '#fef3c7', fontSize = 30, onClick }) {
    const tex = createCanvasTexture(
      { width: Math.max(128, Math.round(w * 320)), height: Math.max(64, Math.round(h * 320)), background: bg, borderColor: border, borderWidth: 4, radius: 14 },
      (ctx, cw, ch) => {
        ctx.fillStyle = fg;
        ctx.font = `800 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cw / 2, ch / 2);
      }
    );
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, 0.014);
    mesh.userData.onTrigger = () => {
      guitarSynth.playUiChime('select');
      onClick?.();
    };
    return mesh;
  }

  // Top Header Tab & Close Buttons
  const headerTargets = [];
  let tabBuilderBtn = null;
  let tabQwertyBtn = null;
  let closeBtn = null;

  function rebuildHeaderBtns() {
    for (const m of headerTargets) {
      group.remove(m);
      m.geometry.dispose();
      m.material.map?.dispose();
      m.material.dispose();
    }
    headerTargets.length = 0;

    tabBuilderBtn = makeBtn({
      label: '🎸 Quick Builder',
      x: 0.31,
      y: 0.315,
      w: 0.24,
      h: 0.11,
      bg: activeTab === 'builder' ? '#d97706' : '#241c17',
      border: activeTab === 'builder' ? '#fffbeb' : '#b45309',
      fg: activeTab === 'builder' ? '#1c1612' : '#fde68a',
      fontSize: 22,
      onClick: () => {
        activeTab = 'builder';
        syncTabs();
      },
    });
    tabQwertyBtn = makeBtn({
      label: '⌨️ Keyboard',
      x: 0.56,
      y: 0.315,
      w: 0.22,
      h: 0.11,
      bg: activeTab === 'qwerty' ? '#d97706' : '#241c17',
      border: activeTab === 'qwerty' ? '#fffbeb' : '#b45309',
      fg: activeTab === 'qwerty' ? '#1c1612' : '#fde68a',
      fontSize: 22,
      onClick: () => {
        activeTab = 'qwerty';
        syncTabs();
      },
    });
    closeBtn = makeBtn({
      label: '✕',
      x: 0.74,
      y: 0.315,
      w: 0.10,
      h: 0.11,
      bg: '#450a0a',
      border: '#f87171',
      fg: '#fecaca',
      fontSize: 28,
      onClick: () => {
        group.visible = false;
        onClose?.();
      },
    });

    headerTargets.push(tabBuilderBtn, tabQwertyBtn, closeBtn);
    group.add(...headerTargets);
  }

  // --- Tab 1: Quick Chord / Scale Builder ---
  const builderGroup = new THREE.Group();
  group.add(builderGroup);
  const builderTargets = [];

  function syncBuilderText() {
    if (selectedScale) {
      textBuffer = `Show me the ${selectedRoot} ${selectedScale.query}`;
    } else {
      const qualObj = CHORD_QUALS.find((q) => q.id === selectedQual) || CHORD_QUALS[0];
      textBuffer = `Can you show me a ${selectedRoot}${qualObj.suffix} guitar chord?`;
    }
    renderPreview();
  }

  function buildBuilderTab() {
    while (builderGroup.children.length > 0) {
      const m = builderGroup.children.pop();
      m.geometry?.dispose();
      m.material?.map?.dispose();
      m.material?.dispose();
    }
    builderTargets.length = 0;

    // Row 1: 12 Roots
    const rootW = 0.122;
    const rootGap = 0.012;
    const rootStart = -((ROOTS.length * rootW + (ROOTS.length - 1) * rootGap) / 2) + rootW / 2;
    ROOTS.forEach((r, i) => {
      const isSel = selectedRoot === r;
      const m = makeBtn({
        label: r,
        x: rootStart + i * (rootW + rootGap),
        y: 0.16,
        w: rootW,
        h: 0.11,
        bg: isSel ? '#f59e0b' : '#26201b',
        border: isSel ? '#fffbeb' : '#78716c',
        fg: isSel ? '#1c1612' : '#fef3c7',
        fontSize: 28,
        onClick: () => {
          selectedRoot = r;
          syncBuilderText();
          buildBuilderTab();
        },
      });
      builderGroup.add(m);
      builderTargets.push(m);
    });

    // Row 2: 14 Chord Qualities
    const qualW = 0.104;
    const qualGap = 0.01;
    const qualStart = -((CHORD_QUALS.length * qualW + (CHORD_QUALS.length - 1) * qualGap) / 2) + qualW / 2;
    CHORD_QUALS.forEach((q, i) => {
      const isSel = !selectedScale && selectedQual === q.id;
      const m = makeBtn({
        label: q.label,
        x: qualStart + i * (qualW + qualGap),
        y: 0.01,
        w: qualW,
        h: 0.11,
        bg: isSel ? '#38bdf8' : '#1e293b',
        border: isSel ? '#fffbeb' : '#475569',
        fg: isSel ? '#082f49' : '#e0f2fe',
        fontSize: q.label.length >= 4 ? 22 : 26,
        onClick: () => {
          selectedScale = null;
          selectedQual = q.id;
          syncBuilderText();
          buildBuilderTab();
        },
      });
      builderGroup.add(m);
      builderTargets.push(m);
    });

    // Row 3: 7 Scale Types
    const scW = 0.21;
    const scGap = 0.016;
    const scStart = -((SCALE_TYPES.length * scW + (SCALE_TYPES.length - 1) * scGap) / 2) + scW / 2;
    SCALE_TYPES.forEach((sc, i) => {
      const isSel = selectedScale?.label === sc.label;
      const m = makeBtn({
        label: sc.label,
        x: scStart + i * (scW + scGap),
        y: -0.14,
        w: scW,
        h: 0.11,
        bg: isSel ? '#c084fc' : '#2e1065',
        border: isSel ? '#fffbeb' : '#7e22ce',
        fg: isSel ? '#1e1b4b' : '#f3e8ff',
        fontSize: 21,
        onClick: () => {
          selectedScale = sc;
          syncBuilderText();
          buildBuilderTab();
        },
      });
      builderGroup.add(m);
      builderTargets.push(m);
    });

    // Row 4: Ask Gemini Action Bar
    const askBtn = makeBtn({
      label: `✨ Ask Gemini: "${textBuffer.slice(0, 36)}"`,
      x: 0,
      y: -0.295,
      w: 1.44,
      h: 0.12,
      bg: '#312e81',
      border: '#818cf8',
      fg: '#ffffff',
      fontSize: 25,
      onClick: () => {
        if (!textBuffer) syncBuilderText();
        group.visible = false;
        onSubmit?.(textBuffer);
      },
    });
    builderGroup.add(askBtn);
    builderTargets.push(askBtn);
  }

  // --- Tab 2: Full QWERTY Keyboard ---
  const qwertyGroup = new THREE.Group();
  qwertyGroup.visible = false;
  group.add(qwertyGroup);
  const qwertyTargets = [];

  const KEY_ROWS = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '#', 'b', '/', '?'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', '⌫'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M', 'Space', 'Clear', '✨ Ask'],
  ];

  function buildQwertyTab() {
    KEY_ROWS.forEach((row, rIdx) => {
      const y = 0.175 - rIdx * 0.142;
      const totalSpan = 1.56;
      const gap = 0.012;
      const widths = row.map((k) => {
        if (k === 'Space') return 0.24;
        if (k === '✨ Ask') return 0.24;
        if (k === 'Clear' || k === '⌫') return 0.15;
        return (totalSpan - (row.length - 1) * gap) / Math.max(10, row.length);
      });
      const usedW = widths.reduce((a, b) => a + b, 0) + (row.length - 1) * gap;
      let cursorX = -usedW / 2;

      row.forEach((k, cIdx) => {
        const w = widths[cIdx];
        const x = cursorX + w / 2;
        cursorX += w + gap;

        const isAsk = k === '✨ Ask';
        const isDel = k === '⌫' || k === 'Clear';
        const m = makeBtn({
          label: k,
          x,
          y,
          w,
          h: 0.118,
          bg: isAsk ? '#312e81' : isDel ? '#451a03' : '#241e1a',
          border: isAsk ? '#818cf8' : isDel ? '#f59e0b' : '#57534e',
          fg: isAsk ? '#ffffff' : '#fef3c7',
          fontSize: k.length > 2 ? 24 : 30,
          onClick: () => {
            if (k === 'Space') textBuffer += ' ';
            else if (k === '⌫') textBuffer = textBuffer.slice(0, -1);
            else if (k === 'Clear') textBuffer = '';
            else if (k === '✨ Ask') {
              const q = textBuffer.trim() || 'Can you show me a Gdim guitar chord?';
              group.visible = false;
              onSubmit?.(q);
              return;
            } else {
              // Smart casing: keep uppercase for first char or standalone note letters, lowercase after letters
              const prev = textBuffer.slice(-1);
              const isLetter = /^[A-Z]$/.test(k);
              const ch =
                isLetter && /[A-Za-z]/.test(prev)
                  ? k.toLowerCase()
                  : k;
              textBuffer += ch;
            }
            renderPreview();
          },
        });
        qwertyGroup.add(m);
        qwertyTargets.push(m);
      });
    });
  }

  function syncTabs() {
    builderGroup.visible = activeTab === 'builder';
    qwertyGroup.visible = activeTab === 'qwerty';
    rebuildHeaderBtns();
  }

  syncBuilderText();
  buildBuilderTab();
  buildQwertyTab();
  syncTabs();

  const pokeCooldowns = new Map();
  const _keyWorld = new THREE.Vector3();

  function getActiveTabTargets() {
    return activeTab === 'builder' ? builderTargets : qwertyTargets;
  }

  return {
    group,
    isVisible: () => group.visible,
    setVisible(vis) {
      group.visible = Boolean(vis);
      if (group.visible) {
        if (!textBuffer) syncBuilderText();
        renderPreview();
      }
    },
    setText(str) {
      textBuffer = String(str || '');
      renderPreview();
    },
    setARLayout(isAR) {
      if (isAR) {
        group.position.set(0, 1.44, -0.82);
      } else {
        group.position.set(0, 1.54, -0.85);
      }
    },
    getClickTargets() {
      if (!group.visible) return [];
      return [...headerTargets, ...getActiveTabTargets()];
    },
    setHoveredObject(obj) {
      if (!group.visible) return;
      for (const m of [...headerTargets, ...getActiveTabTargets()]) {
        m.scale.setScalar(m === obj ? 1.07 : 1.0);
      }
    },
    checkFingertipPoke(tipPositions) {
      if (!group.visible || !tipPositions || tipPositions.length === 0) return;
      const now = performance.now();
      for (const tip of tipPositions) {
        for (const m of [...headerTargets, ...getActiveTabTargets()]) {
          m.getWorldPosition(_keyWorld);
          if (tip.pos.distanceTo(_keyWorld) < 0.042) {
            const keyId = `${tip.idx}:${m.uuid}`;
            const last = pokeCooldowns.get(keyId) || 0;
            if (now - last > 300) {
              pokeCooldowns.set(keyId, now);
              m.userData.onTrigger?.();
              return;
            }
          }
        }
      }
    },
  };
}
