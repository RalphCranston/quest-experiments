import * as THREE from 'three';
import { MODULE_LIST, getPassedCount, getProgress, resetAllProgress } from '../state/progress.js';
import { guitarSynth } from '../audio/guitarSynth.js';
import { createCanvasTexture, drawRoundedRect, drawWrappedText } from './canvasTexture.js';

export function createStudioBoardHud({
  onSelectModule,
  onReturnMenu,
  onSetMode,
  onRepeat,
  onHint,
  onAskGemini,
  onToggleAR,
} = {}) {
  const group = new THREE.Group();
  group.position.set(0, 1.94, -3.14);

  // Walnut frame backing
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(3.72, 1.96, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.44 })
  );
  frame.position.z = -0.03;
  group.add(frame);

  // Brass corner accents
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.88 });
  for (const cx of [-1.83, 1.83]) {
    for (const cy of [-0.95, 0.95]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.06), brassMat);
      cap.position.set(cx, cy, -0.025);
      group.add(cap);
    }
  }

  // Main slate backdrop
  const boardMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.56, 1.80),
    new THREE.MeshBasicMaterial({ color: 0x161412 })
  );
  group.add(boardMesh);

  // ============================================================================
  // Menu View
  // ============================================================================
  const menuGroup = new THREE.Group();
  group.add(menuGroup);

  let menuHeaderTex = null;
  const menuHeaderMat = new THREE.MeshBasicMaterial({ transparent: true });
  const menuHeaderMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.38, 0.36), menuHeaderMat);
  menuHeaderMesh.position.set(0, 0.66, 0.01);
  menuGroup.add(menuHeaderMesh);

  const menuCards = [];
  const cardPositions = [
    [-1.10, 0.16],
    [0.0, 0.16],
    [1.10, 0.16],
    [-0.56, -0.44],
    [0.56, -0.44],
  ];

  MODULE_LIST.forEach((meta, idx) => {
    const mat = new THREE.MeshBasicMaterial({ transparent: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.48), mat);
    mesh.position.set(cardPositions[idx][0], cardPositions[idx][1], 0.015);
    mesh.userData.onTrigger = () => {
      guitarSynth.playUiChime('select');
      onSelectModule?.(meta.id);
    };
    menuGroup.add(mesh);
    menuCards.push({ meta, mesh, mat, tex: null });
  });

  const makeMenuFooterBtn = (label, x, bg, border, fg, onTrigger) => {
    const mat = new THREE.MeshBasicMaterial({ transparent: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.15), mat);
    mesh.position.set(x, -0.77, 0.015);
    mesh.userData.onTrigger = () => {
      guitarSynth.playUiChime('select');
      onTrigger?.();
    };
    menuGroup.add(mesh);

    const setLabel = (txt, activeBg = bg, activeBorder = border, activeFg = fg) => {
      if (mesh.userData._tex) mesh.userData._tex.dispose();
      const tex = createCanvasTexture(
        { width: 380, height: 76, background: activeBg, borderColor: activeBorder, borderWidth: 4, radius: 14 },
        (ctx, cw, ch) => {
          ctx.fillStyle = activeFg;
          ctx.font = '800 28px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(txt, cw / 2, ch / 2);
        }
      );
      mesh.userData._tex = tex;
      mat.map = tex;
      mat.needsUpdate = true;
    };
    setLabel(label);
    return { mesh, setLabel };
  };

  const btnMenuGemini = makeMenuFooterBtn('✨ Ask Gemini', -1.08, '#1e1b4b', '#818cf8', '#e0e7ff', () => onAskGemini?.());
  const btnMenuAR = makeMenuFooterBtn('👓 AR: OFF', -0.02, '#0f3a4a', '#38bdf8', '#e0f2fe', () => onToggleAR?.());
  const btnMenuReset = makeMenuFooterBtn('↺ Reset Tally', 1.12, '#29201b', '#78716c', '#d6d3d1', () => resetAllProgress());

  function refreshMenu() {
    const prog = getProgress();
    const count = getPassedCount();

    if (menuHeaderTex) menuHeaderTex.dispose();
    menuHeaderTex = createCanvasTexture(
      { width: 1360, height: 150, background: '#1e1814', borderColor: '#d97706', borderWidth: 4, radius: 18 },
      (ctx, cw, ch) => {
        ctx.fillStyle = '#fbbf24';
        ctx.font = '900 44px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('FRETBOARD THEORY STUDIO', 34, ch * 0.38);

        ctx.fillStyle = '#d6ccc2';
        ctx.font = '500 24px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText('Aim & Pinch (or Poke the Fretboard) to learn notes, chords, scales & keys', 34, ch * 0.74);

        // Mastery Pill
        ctx.fillStyle = count === 5 ? '#14532d' : '#2b2118';
        drawRoundedRect(ctx, cw - 300, 26, 268, 96, 18);
        ctx.fill();
        ctx.strokeStyle = count === 5 ? '#4ade80' : '#f59e0b';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = count === 5 ? '#bbf7d0' : '#fde68a';
        ctx.font = '800 34px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Mastery: ${count} / 5`, cw - 166, 74);
      }
    );
    menuHeaderMat.map = menuHeaderTex;
    menuHeaderMat.needsUpdate = true;

    for (const card of menuCards) {
      const passed = prog.passed[card.meta.id];
      if (card.tex) card.tex.dispose();
      card.tex = createCanvasTexture(
        {
          width: 480,
          height: 226,
          background: passed ? '#12291c' : '#241c17',
          borderColor: passed ? '#4ade80' : '#d97706',
          borderWidth: 6,
          radius: 20,
        },
        (ctx, cw, ch) => {
          ctx.fillStyle = passed ? '#4ade80' : '#fbbf24';
          ctx.font = '800 22px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.textAlign = 'left';
          ctx.fillText(passed ? `MODULE ${card.meta.num}  •  ✓ MASTERED` : `MODULE ${card.meta.num}`, 26, 44);

          ctx.fillStyle = '#fffbeb';
          ctx.font = '900 34px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.fillText(card.meta.title, 26, 98);

          ctx.fillStyle = '#d6ccc2';
          ctx.font = '500 22px -apple-system, BlinkMacSystemFont, sans-serif';
          drawWrappedText(ctx, card.meta.subtitle, 26, 134, cw - 52, 28, 2);
        }
      );
      card.mat.map = card.tex;
      card.mat.needsUpdate = true;
    }
  }

  // ============================================================================
  // Module View
  // ============================================================================
  const moduleGroup = new THREE.Group();
  moduleGroup.visible = false;
  group.add(moduleGroup);

  function makeTopBtn(label, x, bg, border, textCol, onTrigger) {
    const mat = new THREE.MeshBasicMaterial({ transparent: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.155), mat);
    mesh.position.set(x, 0.74, 0.015);
    mesh.userData.onTrigger = onTrigger;
    moduleGroup.add(mesh);

    const setStyle = (isActive, customLabel = label) => {
      if (mesh.userData._tex) mesh.userData._tex.dispose();
      const tex = createCanvasTexture(
        {
          width: 240,
          height: 80,
          background: isActive ? '#d97706' : bg,
          borderColor: isActive ? '#fffbeb' : border,
          borderWidth: isActive ? 6 : 4,
          radius: 16,
        },
        (ctx, cw, ch) => {
          ctx.fillStyle = isActive ? '#1c1612' : textCol;
          ctx.font = '800 25px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(customLabel, cw / 2, ch / 2);
        }
      );
      mesh.userData._tex = tex;
      mat.map = tex;
      mat.needsUpdate = true;
    };
    setStyle(false);
    return { mesh, setStyle };
  }

  const btnLearn = makeTopBtn('📖 Learn', -1.46, '#241c17', '#d97706', '#fde68a', () => {
    guitarSynth.playUiChime('select');
    onSetMode?.('learn');
  });
  const btnQuiz = makeTopBtn('🎯 Quiz', -0.97, '#241c17', '#38bdf8', '#bae6fd', () => {
    guitarSynth.playUiChime('select');
    onSetMode?.('quiz');
  });
  const btnGeminiTop = makeTopBtn('✨ Gemini', -0.48, '#1e1b4b', '#818cf8', '#e0e7ff', () => {
    guitarSynth.playUiChime('select');
    onAskGemini?.();
  });
  const btnARTop = makeTopBtn('👓 AR', 0.01, '#0f3a4a', '#38bdf8', '#e0f2fe', () => {
    guitarSynth.playUiChime('select');
    onToggleAR?.();
  });
  const btnPlay = makeTopBtn('🔊 Play', 0.50, '#0f3a4a', '#38bdf8', '#e0f2fe', () => onRepeat?.());
  const btnTrick = makeTopBtn('💡 Trick', 0.99, '#3b1d5e', '#c084fc', '#f3e8ff', () => onHint?.());
  const btnMenu = makeTopBtn('↩ Menu', 1.48, '#451a03', '#f59e0b', '#fef3c7', () => {
    guitarSynth.playUiChime('select');
    onReturnMenu?.();
  });

  // Main Center Content Panel
  let contentTex = null;
  const contentMat = new THREE.MeshBasicMaterial({ transparent: true });
  const contentMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.40, 0.94), contentMat);
  contentMesh.position.set(0, 0.14, 0.012);
  moduleGroup.add(contentMesh);

  function setBoardContent({
    kicker = '',
    headline = '',
    body = '',
    highlightNote = '',
    statusLine = '',
    statusTone = 'neutral', // 'neutral' | 'good' | 'bad' | 'hint'
  } = {}) {
    if (contentTex) contentTex.dispose();
    const borderByTone = {
      neutral: '#78716c',
      good: '#4ade80',
      bad: '#f87171',
      hint: '#c084fc',
    };
    contentTex = createCanvasTexture(
      {
        width: 1400,
        height: 400,
        background: '#1d1714',
        borderColor: borderByTone[statusTone] || '#78716c',
        borderWidth: 6,
        radius: 20,
      },
      (ctx, cw, ch) => {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#fbbf24';
        ctx.font = '800 28px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(kicker, 36, 22);

        ctx.fillStyle = '#fffbeb';
        const headLong = headline.length > 36;
        ctx.font = `900 ${headLong ? 38 : 46}px -apple-system, BlinkMacSystemFont, sans-serif`;
        const headLines = drawWrappedText(ctx, headline, 36, 60, cw - 72, headLong ? 44 : 52, 2);

        const bodyY = 66 + headLines * (headLong ? 44 : 52) + 8;
        ctx.fillStyle = '#e7e5e4';
        ctx.font = '500 28px -apple-system, BlinkMacSystemFont, sans-serif';
        drawWrappedText(ctx, body, 36, bodyY, cw - 72, 35, 2);

        if (highlightNote) {
          ctx.fillStyle = '#38bdf8';
          ctx.font = '700 22px -apple-system, BlinkMacSystemFont, sans-serif';
          drawWrappedText(ctx, highlightNote, 36, 266, cw - 72, 26, 2);
        }

        if (statusLine) {
          const pillColors = {
            neutral: ['#292524', '#d6d3d1'],
            good: ['#14532d', '#bbf7d0'],
            bad: ['#450a0a', '#fecaca'],
            hint: ['#3b0764', '#e9d5ff'],
          };
          const [bg, fg] = pillColors[statusTone] || pillColors.neutral;
          ctx.fillStyle = bg;
          drawRoundedRect(ctx, 32, ch - 72, cw - 64, 52, 12);
          ctx.fill();
          ctx.fillStyle = fg;
          ctx.font = '700 25px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.textBaseline = 'middle';
          ctx.fillText(statusLine.slice(0, 88), 52, ch - 46);
        }
      }
    );
    contentMat.map = contentTex;
    contentMat.needsUpdate = true;
  }

  // Dynamic Bottom Action Button Grid (up to 10 buttons across 1 or 2 rows)
  const actionGroup = new THREE.Group();
  moduleGroup.add(actionGroup);
  let actionClickTargets = [];

  function setActionButtons(defs = []) {
    while (actionGroup.children.length > 0) {
      const m = actionGroup.children.pop();
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (m.material.map) m.material.map.dispose();
        m.material.dispose();
      }
    }
    actionClickTargets = [];
    if (!defs || defs.length === 0) return;

    const twoRows = defs.length > 5;
    const perRow = twoRows ? Math.ceil(defs.length / 2) : defs.length;
    const totalW = 3.38;
    const gap = 0.05;
    const btnW = Math.min(0.68, (totalW - (perRow - 1) * gap) / perRow);
    const btnH = twoRows ? 0.19 : 0.26;

    defs.forEach((d, idx) => {
      const row = twoRows ? Math.floor(idx / perRow) : 0;
      const col = twoRows ? idx % perRow : idx;
      const rowCount = twoRows
        ? (row === 0 ? perRow : defs.length - perRow)
        : defs.length;
      const rowSpan = rowCount * btnW + (rowCount - 1) * gap;
      const x = -rowSpan / 2 + btnW / 2 + col * (btnW + gap);
      const y = twoRows ? (row === 0 ? -0.47 : -0.71) : -0.58;

      const bg = d.active ? '#d97706' : (d.accent || '#241c17');
      const border = d.active ? '#fffbeb' : '#b45309';
      const fg = d.active ? '#1c1612' : '#fef3c7';

      const tex = createCanvasTexture(
        { width: 320, height: 112, background: bg, borderColor: border, borderWidth: d.active ? 7 : 4, radius: 16 },
        (ctx, cw, ch) => {
          ctx.fillStyle = fg;
          const fontSize = d.label.length > 14 ? 26 : d.label.length > 9 ? 30 : 34;
          ctx.font = `800 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(d.label, cw / 2, ch / 2);
        }
      );

      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(btnW, btnH),
        new THREE.MeshBasicMaterial({ map: tex, transparent: true })
      );
      mesh.position.set(x, y, 0.018);
      mesh.userData.onTrigger = () => {
        guitarSynth.playUiChime('select');
        d.onClick?.();
      };
      actionGroup.add(mesh);
      actionClickTargets.push(mesh);
    });
  }

  let isMenuMode = true;
  refreshMenu();

  return {
    group,
    refreshMenu,
    setMenuMode(menu) {
      isMenuMode = Boolean(menu);
      menuGroup.visible = isMenuMode;
      moduleGroup.visible = !isMenuMode;
      if (isMenuMode) refreshMenu();
    },
    setLearnQuizMode(mode) {
      btnLearn.setStyle(mode === 'learn');
      btnQuiz.setStyle(mode === 'quiz');
    },
    setARState(isAR) {
      btnARTop.setStyle(Boolean(isAR), isAR ? '👓 Studio' : '👓 AR');
      if (isAR) {
        btnMenuAR.setLabel('👓 AR: ON (Studio)', '#0284c7', '#fffbeb', '#ffffff');
      } else {
        btnMenuAR.setLabel('👓 AR: OFF', '#0f3a4a', '#38bdf8', '#e0f2fe');
      }
    },
    setARLayout(isAR) {
      if (isAR) {
        group.position.set(0, 1.62, -2.25);
        group.scale.setScalar(0.78);
      } else {
        group.position.set(0, 1.94, -3.14);
        group.scale.setScalar(1.0);
      }
    },
    setBoardContent,
    setActionButtons,
    getClickTargets() {
      if (isMenuMode) {
        return [...menuCards.map((c) => c.mesh), btnMenuGemini.mesh, btnMenuAR.mesh, btnMenuReset.mesh];
      }
      return [
        btnLearn.mesh,
        btnQuiz.mesh,
        btnGeminiTop.mesh,
        btnARTop.mesh,
        btnPlay.mesh,
        btnTrick.mesh,
        btnMenu.mesh,
        ...actionClickTargets,
      ];
    },
    setHoveredObject(obj) {
      const all = [
        ...menuCards.map((c) => c.mesh),
        btnMenuGemini.mesh,
        btnMenuAR.mesh,
        btnMenuReset.mesh,
        btnLearn.mesh,
        btnQuiz.mesh,
        btnGeminiTop.mesh,
        btnARTop.mesh,
        btnPlay.mesh,
        btnTrick.mesh,
        btnMenu.mesh,
        ...actionClickTargets,
      ];
      for (const m of all) {
        m.scale.setScalar(m === obj ? 1.045 : 1.0);
      }
    },
  };
}
