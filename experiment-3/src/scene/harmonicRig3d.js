import * as THREE from 'three';
import { cloneModel } from '../assets.js';
import { CHROMATIC_SHARP, NATURAL_PCS, ROLE_COLORS, mod12, noteName } from '../theory/musicTheory.js';
import { createCanvasTexture } from '../ui/canvasTexture.js';

export function createHarmonicRig3D({ onNoteClick, onTowerSlotClick } = {}) {
  const root = new THREE.Group();
  root.position.set(1.78, 0, -0.76);
  root.rotation.y = -0.64;

  const pedestal = cloneModel('chord_pedestal');
  if (pedestal) {
    root.add(pedestal);
  }

  // ============================================================================
  // Mode 1: 12-Note Chromatic Clock
  // ============================================================================
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0, 1.24, 0.04);
  clockGroup.rotation.x = -0.18;
  root.add(clockGroup);

  const backingDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.41, 0.42, 0.028, 36),
    new THREE.MeshStandardMaterial({ color: 0x261a12, roughness: 0.42, metalness: 0.08 })
  );
  backingDisc.rotation.x = Math.PI / 2;
  clockGroup.add(backingDisc);

  const brassRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.415, 0.014, 12, 40),
    new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.88 })
  );
  brassRim.position.z = 0.012;
  clockGroup.add(brassRim);

  // Center readout plaque on clock
  let clockCenterTex = null;
  const clockCenterMat = new THREE.MeshBasicMaterial({ transparent: true });
  const clockCenterMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), clockCenterMat);
  clockCenterMesh.position.z = 0.022;
  clockGroup.add(clockCenterMesh);

  function setClockCenterText(title, sub = '') {
    if (clockCenterTex) clockCenterTex.dispose();
    clockCenterTex = createCanvasTexture(
      { width: 320, height: 160, background: 'rgba(28, 22, 18, 0.88)', borderColor: '#d97706', borderWidth: 4, radius: 22 },
      (ctx, cw, ch) => {
        ctx.fillStyle = '#fbbf24';
        ctx.font = '800 34px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(title, cw / 2, sub ? ch * 0.38 : ch * 0.5);
        if (sub) {
          ctx.fillStyle = '#e7e5e4';
          ctx.font = '600 22px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.fillText(sub, cw / 2, ch * 0.72);
        }
      }
    );
    clockCenterMat.map = clockCenterTex;
    clockCenterMat.needsUpdate = true;
  }
  setClockCenterText('12 Notes', 'B-C & E-F = 1 fret');

  // Highlight B-C (11->0) and E-F (4->5) natural half-step arcs
  const addHalfStepArc = (pcA, pcB) => {
    const a0 = Math.PI / 2 - (pcA / 12) * Math.PI * 2;
    const a1 = Math.PI / 2 - (pcB / 12) * Math.PI * 2;
    const mid = (a0 + a1) * 0.5 + (pcA === 11 ? Math.PI : 0);
    const r = 0.365;
    const x = Math.cos(mid) * r;
    const y = Math.sin(mid) * r;
    const badgeTex = createCanvasTexture(
      { width: 96, height: 48, background: '#0e7490', borderColor: '#67e8f9', borderWidth: 3, radius: 12 },
      (ctx, cw, ch) => {
        ctx.fillStyle = '#ecfeff';
        ctx.font = '800 22px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('1/2', cw / 2, ch / 2);
      }
    );
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.068, 0.036),
      new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true })
    );
    m.position.set(x, y, 0.025);
    clockGroup.add(m);
  };
  addHalfStepArc(4, 5);   // E-F
  addHalfStepArc(11, 0);  // B-C

  const clockNodes = [];
  const clockClickTargets = [];
  const clockNodeGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.016, 20);
  const clockTexCache = new Map();

  function getClockTex(label, bgHex, textHex, borderHex) {
    const key = `${label}|${bgHex}|${textHex}|${borderHex}`;
    if (clockTexCache.has(key)) return clockTexCache.get(key);
    const tex = createCanvasTexture(
      { width: 128, height: 128, background: bgHex, borderColor: borderHex, borderWidth: 8, radius: 60 },
      (ctx, cw, ch) => {
        ctx.fillStyle = textHex;
        ctx.font = `900 ${label.length > 2 ? 38 : 48}px -apple-system, BlinkMacSystemFont, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cw / 2, ch / 2 + 2);
      }
    );
    clockTexCache.set(key, tex);
    return tex;
  }

  for (let pc = 0; pc < 12; pc++) {
    const angle = Math.PI / 2 - (pc / 12) * Math.PI * 2;
    const r = 0.285;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;

    const grp = new THREE.Group();
    grp.position.set(x, y, 0.02);

    const puckMat = new THREE.MeshStandardMaterial({ color: 0x3b2f28, roughness: 0.35 });
    const puck = new THREE.Mesh(clockNodeGeo, puckMat);
    puck.rotation.x = Math.PI / 2;
    grp.add(puck);

    const isNat = NATURAL_PCS.has(pc);
    const lblMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.042, 20),
      new THREE.MeshBasicMaterial({
        map: getClockTex(CHROMATIC_SHARP[pc], isNat ? '#453528' : '#26201c', '#f5efe6', '#d97706'),
        transparent: true,
      })
    );
    lblMesh.position.z = 0.01;
    grp.add(lblMesh);

    puck.userData.onTrigger = () => onNoteClick?.(pc);
    clockGroup.add(grp);
    clockClickTargets.push(puck);
    clockNodes.push({ pc, grp, puck, puckMat, lblMesh, x, y });
  }

  // Inner Interval Polygon Lines
  const polyLineMat = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 });
  const polyLineGeo = new THREE.BufferGeometry();
  const polyLine = new THREE.LineLoop(polyLineGeo, polyLineMat);
  polyLine.visible = false;
  clockGroup.add(polyLine);

  function setClockHighlights(roleByPc = new Map(), { polygonPcs = null, centerTitle = null, centerSub = '' } = {}) {
    for (const cn of clockNodes) {
      const role = roleByPc.get(cn.pc);
      const isNat = NATURAL_PCS.has(cn.pc);
      if (role) {
        const bg = ROLE_COLORS[role] || ROLE_COLORS.neutral;
        cn.puckMat.color.set(bg);
        cn.lblMesh.material.map = getClockTex(noteName(cn.pc), bg, '#111827', '#fffbeb');
        cn.grp.scale.setScalar(role === 'root' ? 1.18 : 1.08);
        cn.grp.position.z = 0.028;
      } else {
        cn.puckMat.color.setHex(isNat ? 0x453528 : 0x26201c);
        cn.lblMesh.material.map = getClockTex(
          CHROMATIC_SHARP[cn.pc],
          isNat ? '#453528' : '#26201c',
          isNat ? '#fef3c7' : '#a8a29e',
          isNat ? '#b45309' : '#57534e'
        );
        cn.grp.scale.setScalar(0.92);
        cn.grp.position.z = 0.02;
      }
    }

    if (polygonPcs && polygonPcs.length >= 2) {
      const pts = polygonPcs.map((pc) => {
        const cn = clockNodes[mod12(pc)];
        return new THREE.Vector3(cn.x * 0.72, cn.y * 0.72, 0.018);
      });
      polyLine.geometry.dispose();
      polyLine.geometry = new THREE.BufferGeometry().setFromPoints(pts);
      polyLine.visible = true;
    } else {
      polyLine.visible = false;
    }

    if (centerTitle !== null) {
      setClockCenterText(centerTitle, centerSub);
    }
  }

  // ============================================================================
  // Mode 2: 3D Chord Stacking Tower (4-Slot Chord Decoder)
  // ============================================================================
  const towerGroup = new THREE.Group();
  towerGroup.position.set(0, 0.96, 0.02);
  towerGroup.visible = false;
  root.add(towerGroup);

  const towerBackplate = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.84, 0.024),
    new THREE.MeshStandardMaterial({ color: 0x281b12, roughness: 0.45 })
  );
  towerBackplate.position.set(0, 0.40, -0.02);
  towerGroup.add(towerBackplate);

  // Live Chord Nameplate at Top of Tower
  let chordPlateTex = null;
  const chordPlateMat = new THREE.MeshBasicMaterial({ transparent: true });
  const chordPlateMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.90, 0.22), chordPlateMat);
  chordPlateMesh.position.set(0, 0.94, 0.01);
  towerGroup.add(chordPlateMesh);

  function setTowerReadout(symbol, degrees, mood) {
    if (chordPlateTex) chordPlateTex.dispose();
    chordPlateTex = createCanvasTexture(
      { width: 720, height: 176, background: '#1c1612', borderColor: '#f59e0b', borderWidth: 6, radius: 18 },
      (ctx, cw, ch) => {
        ctx.fillStyle = '#fbbf24';
        ctx.font = '900 54px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(symbol || 'C', cw * 0.30, ch * 0.46);

        ctx.fillStyle = '#38bdf8';
        ctx.font = '800 30px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(degrees || '1 - 3 - 5', cw * 0.70, ch * 0.34);

        ctx.fillStyle = '#d6ccc2';
        ctx.font = '600 22px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText((mood || '').slice(0, 36), cw * 0.70, ch * 0.70);
      }
    );
    chordPlateMat.map = chordPlateTex;
    chordPlateMat.needsUpdate = true;
  }

  const TIER_DEFS = [
    {
      slot: 'extension',
      y: 0.73,
      title: 'EXT',
      accent: ROLE_COLORS.extension,
      options: [
        { val: 'none', label: 'No Ext' },
        { val: '9', label: '9th' },
        { val: '#9', label: '#9' },
        { val: '11', label: '11th' },
        { val: '13', label: '13th' },
      ],
    },
    {
      slot: 'seventh',
      y: 0.59,
      title: '7TH',
      accent: ROLE_COLORS.seventh,
      options: [
        { val: 'none', label: 'No 7' },
        { val: '6', label: '6th' },
        { val: 'b7', label: 'b7 ("7")' },
        { val: 'M7', label: 'maj7' },
        { val: 'bb7', label: 'bb7' },
      ],
    },
    {
      slot: 'fifth',
      y: 0.45,
      title: '5TH',
      accent: ROLE_COLORS.fifth,
      options: [
        { val: 'P5', label: '5th' },
        { val: 'b5', label: 'b5' },
        { val: '#5', label: '#5' },
        { val: 'omit5', label: 'Omit' },
      ],
    },
    {
      slot: 'third',
      y: 0.31,
      title: '3RD',
      accent: ROLE_COLORS.third,
      options: [
        { val: 'M3', label: 'Maj 3' },
        { val: 'm3', label: 'min b3' },
        { val: 'sus2', label: 'sus2' },
        { val: 'sus4', label: 'sus4' },
        { val: 'none', label: 'No 3' },
      ],
    },
    {
      slot: 'bassMode',
      y: 0.17,
      title: 'BASS',
      accent: ROLE_COLORS.bass,
      options: [
        { val: 'root', label: 'Root' },
        { val: '3rd', label: '/3rd' },
        { val: '5th', label: '/5th' },
      ],
    },
    {
      slot: 'rootPc',
      y: 0.03,
      title: 'ROOT',
      accent: ROLE_COLORS.root,
      options: [
        { val: 0, label: 'C' },
        { val: 2, label: 'D' },
        { val: 4, label: 'E' },
        { val: 5, label: 'F' },
        { val: 7, label: 'G' },
        { val: 9, label: 'A' },
        { val: 10, label: 'Bb' },
      ],
    },
  ];

  const towerClickTargets = [];
  const towerBlocks = [];

  for (const tier of TIER_DEFS) {
    const rowLblTex = createCanvasTexture(
      { width: 120, height: 64, background: '#1c1612', borderColor: tier.accent, borderWidth: 3, radius: 10 },
      (ctx, cw, ch) => {
        ctx.fillStyle = tier.accent;
        ctx.font = '800 26px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tier.title, cw / 2, ch / 2);
      }
    );
    const rowLbl = new THREE.Mesh(
      new THREE.PlaneGeometry(0.12, 0.068),
      new THREE.MeshBasicMaterial({ map: rowLblTex, transparent: true })
    );
    rowLbl.position.set(-0.38, tier.y, 0.008);
    towerGroup.add(rowLbl);

    const n = tier.options.length;
    const availW = 0.72;
    const gap = 0.014;
    const btnW = Math.min(0.15, (availW - (n - 1) * gap) / n);
    const startX = -0.28 + btnW / 2;

    tier.options.forEach((opt, i) => {
      const x = startX + i * (btnW + gap);
      const boxMat = new THREE.MeshStandardMaterial({ color: 0x3b2d23, roughness: 0.4 });
      const box = new THREE.Mesh(new THREE.BoxGeometry(btnW, 0.095, 0.03), boxMat);
      box.position.set(x, tier.y, 0.01);

      const texIdle = createCanvasTexture(
        { width: 160, height: 96, background: '#2a2019', borderColor: '#57534e', borderWidth: 4, radius: 14 },
        (ctx, cw, ch) => {
          ctx.fillStyle = '#e7e5e4';
          ctx.font = '700 32px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(opt.label, cw / 2, ch / 2);
        }
      );
      const texActive = createCanvasTexture(
        { width: 160, height: 96, background: tier.accent, borderColor: '#fffbeb', borderWidth: 6, radius: 14 },
        (ctx, cw, ch) => {
          ctx.fillStyle = '#111827';
          ctx.font = '900 33px -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(opt.label, cw / 2, ch / 2);
        }
      );

      const faceMat = new THREE.MeshBasicMaterial({ map: texIdle, transparent: true });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(btnW - 0.008, 0.086), faceMat);
      face.position.z = 0.017;
      box.add(face);

      box.userData.onTrigger = () => onTowerSlotClick?.(tier.slot, opt.val);
      towerGroup.add(box);
      towerClickTargets.push(box);
      towerBlocks.push({
        slot: tier.slot,
        val: opt.val,
        accent: tier.accent,
        box,
        boxMat,
        faceMat,
        texIdle,
        texActive,
      });
    });
  }

  function syncTowerSlots(slots, builtChord) {
    for (const blk of towerBlocks) {
      const active = slots[blk.slot] === blk.val;
      blk.faceMat.map = active ? blk.texActive : blk.texIdle;
      blk.faceMat.needsUpdate = true;
      blk.boxMat.color.set(active ? blk.accent : 0x3b2d23);
      blk.box.position.z = active ? 0.028 : 0.01;
    }
    if (builtChord) {
      setTowerReadout(builtChord.symbol, builtChord.formulaDegrees, builtChord.mood);
    }
  }

  let mode = 'clock'; // 'clock' | 'tower'

  return {
    root,
    setMode(nextMode) {
      mode = nextMode === 'tower' ? 'tower' : 'clock';
      clockGroup.visible = mode === 'clock';
      towerGroup.visible = mode === 'tower';
    },
    getMode: () => mode,
    setARLayout(isAR) {
      if (pedestal) pedestal.visible = !isAR;
      if (isAR) {
        root.position.set(1.36, 0.08, -0.78);
        root.rotation.y = -0.56;
        root.scale.setScalar(0.86);
      } else {
        root.position.set(1.78, 0, -0.76);
        root.rotation.y = -0.64;
        root.scale.setScalar(1.0);
      }
    },
    setClockHighlights,
    syncTowerSlots,
    getClickTargets() {
      return mode === 'tower' ? towerClickTargets : clockClickTargets;
    },
    setHoveredObject(obj) {
      for (const cn of clockNodes) {
        cn.puckMat.emissive.setHex(obj === cn.puck ? 0x38bdf8 : 0x000000);
        cn.puckMat.emissiveIntensity = obj === cn.puck ? 0.45 : 0;
      }
      for (const blk of towerBlocks) {
        blk.boxMat.emissive.setHex(obj === blk.box ? 0xfbbf24 : 0x000000);
        blk.boxMat.emissiveIntensity = obj === blk.box ? 0.35 : 0;
      }
    },
  };
}
