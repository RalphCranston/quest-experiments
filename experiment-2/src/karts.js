import * as THREE from 'three';
import { cloneModel } from './assets.js';

function createContactShadow() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(0,0,0,0.48)');
  g.addColorStop(0.65, 'rgba(0,0,0,0.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.025, 0.034),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.0009;
  return mesh;
}

function createDriverBadge(label, colorCss) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = colorCss;
  if (ctx.roundRect) ctx.roundRect(18, 6, 92, 40, 12);
  else ctx.rect(18, 6, 92, 40);
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(56, 46);
  ctx.lineTo(72, 46);
  ctx.lineTo(64, 58);
  ctx.closePath();
  ctx.fill();

  ctx.font = '900 26px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 64, 26);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.032, 0.016), mat);
  mesh.position.set(0, 0.036, 0);
  return mesh;
}

function createHeldItemDisplay(scale = 0.72) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const greenShell = cloneModel('shell');
  const redShell = cloneModel('shell');
  redShell.traverse((o) => {
    if (o.isMesh) {
      o.material = o.material.clone();
      o.material.color?.setHex(0xffffff);
      // Tint vertex colors for red shell without mutating shared green shell geometry
      if (o.geometry?.attributes?.color) {
        o.geometry = o.geometry.clone();
        const col = o.geometry.attributes.color;
        for (let i = 0; i < col.count; i++) {
          if (col.getY(i) > 0.5 && col.getX(i) < 0.35) {
            col.setXYZ(i, 0.92, 0.16, 0.16);
          }
        }
        col.needsUpdate = true;
      }
    }
  });
  const blueShell = cloneModel('blue_shell');
  const banana = cloneModel('banana');
  const mushroom = cloneModel('power_mushroom');
  const star = cloneModel('star');

  const bolt = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.0085, 0),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 })
  );
  bolt.scale.set(0.55, 1.5, 0.45);
  bolt.rotation.z = 0.35;

  const map = {
    green_shell: greenShell,
    red_shell: redShell,
    blue_shell: blueShell,
    banana,
    mushroom,
    star,
    lightning: bolt,
  };
  for (const m of Object.values(map)) {
    m.visible = false;
    group.add(m);
  }
  return { group, map };
}

export function createKartVisual(racerCfg) {
  const root = new THREE.Group();
  root.add(createContactShadow());

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const glbKart = cloneModel('kart');
  bodyGroup.add(glbKart);

  const paintMat = new THREE.MeshStandardMaterial({
    color: racerCfg.colorHex,
    roughness: 0.24,
    metalness: 0.25,
  });
  const suitMat = new THREE.MeshStandardMaterial({
    color: racerCfg.suitHex || 0x1e293b,
    roughness: 0.58,
    metalness: 0.05,
  });

  glbKart.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const mName = o.material.name || '';
    if (mName.startsWith('TeamPaint')) o.material = paintMat;
    else if (mName.startsWith('TeamSuit')) o.material = suitMat;
  });

  const driverGroup = glbKart.getObjectByName('Driver') || new THREE.Group();
  const frontSteerPivots = [
    glbKart.getObjectByName('WheelFL'),
    glbKart.getObjectByName('WheelFR'),
  ].filter(Boolean);
  const wheels = [
    ...frontSteerPivots,
    glbKart.getObjectByName('WheelRL'),
    glbKart.getObjectByName('WheelRR'),
  ].filter(Boolean);

  // Boost flames at dual exhaust tips (0.72x kart scale)
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 });
  const flameGeo = new THREE.ConeGeometry(0.0024, 0.011, 8);
  flameGeo.rotateX(Math.PI / 2);
  flameGeo.translate(0, 0, 0.0055);
  const flameL = new THREE.Mesh(flameGeo, flameMat);
  flameL.position.set(-0.0032, 0.0082, 0.0138);
  flameL.visible = false;
  const flameR = new THREE.Mesh(flameGeo, flameMat);
  flameR.position.set(0.0032, 0.0082, 0.0138);
  flameR.visible = false;
  bodyGroup.add(flameL, flameR);

  // Drift spark glow spheres behind rear tires
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.95 });
  const sparkGeo = new THREE.OctahedronGeometry(0.0033, 0);
  const sparkL = new THREE.Mesh(sparkGeo, sparkMat);
  sparkL.position.set(-0.0088, 0.0034, 0.0115);
  sparkL.visible = false;
  const sparkR = new THREE.Mesh(sparkGeo, sparkMat);
  sparkR.position.set(0.0088, 0.0034, 0.0115);
  sparkR.visible = false;
  bodyGroup.add(sparkL, sparkR);

  // P1-P4 floating badge
  const badge = createDriverBadge(racerCfg.label, racerCfg.colorCss);
  badge.visible = racerCfg.isHuman;
  root.add(badge);

  // Trailing & Overhead Blender-modeled item visuals
  const trailVisual = createHeldItemDisplay(0.52);
  trailVisual.group.position.set(0, 0.003, 0.021);
  bodyGroup.add(trailVisual.group);

  const overheadItem = createHeldItemDisplay(0.50);
  overheadItem.group.position.set(0, 0.027, 0);
  root.add(overheadItem.group);

  // 3 Floating Blender Balloons behind the seat (for Balloon Battle mode)
  const balloonGroup = new THREE.Group();
  balloonGroup.position.set(0, 0.014, 0.011);
  bodyGroup.add(balloonGroup);
  const balloons = [];
  const bConfigs = [
    { rx: -0.0045, rz: 0.002, tiltZ: 0.24, tiltX: 0.14, color: racerCfg.colorHex },
    { rx: 0.000, rz: 0.004, tiltZ: 0.0, tiltX: 0.20, color: 0xfef08a },
    { rx: 0.0045, rz: 0.002, tiltZ: -0.24, tiltX: 0.14, color: 0x38bdf8 },
  ];
  for (const bc of bConfigs) {
    const bModel = cloneModel('balloon');
    bModel.scale.setScalar(0.85);
    const bColor = new THREE.Color(bc.color);
    bModel.traverse((o) => {
      if (o.isMesh) {
        o.material = new THREE.MeshStandardMaterial({
          color: bColor,
          roughness: 0.18,
          metalness: 0.08,
        });
      }
    });
    bModel.position.set(bc.rx, 0, bc.rz);
    bModel.rotation.set(bc.tiltX, 0, bc.tiltZ);
    balloonGroup.add(bModel);
    balloons.push({ mesh: bModel, baseRotX: bc.tiltX, baseRotZ: bc.tiltZ });
  }
  balloonGroup.visible = false;

  // Blue shell warning ring
  const warningRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.016, 0.0016, 6, 20),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
  );
  warningRing.rotation.x = Math.PI / 2;
  warningRing.position.y = 0.0075;
  warningRing.visible = false;
  root.add(warningRing);

  return {
    root,
    bodyGroup,
    driverGroup,
    wheels,
    frontSteerPivots,
    flameL,
    flameR,
    flameMat,
    sparkL,
    sparkR,
    sparkMat,
    paintMat,
    badge,
    trailVisual,
    overheadItem,
    balloonGroup,
    balloons,
    warningRing,
  };
}

function updateItemDisplay(display, itemType) {
  let any = false;
  for (const [k, m] of Object.entries(display.map)) {
    const show = k === itemType;
    m.visible = show;
    if (show) any = true;
  }
  display.group.visible = any;
}

export function syncKartVisual(vis, state, camera, elapsed, dt, gameMode = 'race') {
  vis.root.position.set(state.x, state.y, state.z);
  vis.root.rotation.y = state.heading;

  // Hide inactive slots (2P/3P humans-only) and eliminated battle karts
  vis.root.visible = Boolean(state.active) && !(gameMode === 'battle' && state.eliminated);

  const targetScale = state.shrunkTimer > 0 ? 0.64 : 1.0;
  const curS = vis.root.scale.x;
  vis.root.scale.setScalar(curS + (targetScale - curS) * Math.min(1, dt * 10));

  const slipYaw = state.drifting ? state.driftDir * 0.36 : 0;
  const spinYaw = state.spinTimer > 0 ? (1 - state.spinTimer / 1.15) * Math.PI * 4 : 0;
  vis.bodyGroup.rotation.y = slipYaw + spinYaw;
  vis.bodyGroup.position.y = state.hopY || 0;
  vis.bodyGroup.rotation.x = state.pitch || 0;
  vis.bodyGroup.rotation.z = -(state.steerVisual || 0) * 0.11;

  vis.driverGroup.rotation.z = -(state.steerVisual || 0) * 0.25;

  for (const p of vis.frontSteerPivots) {
    p.rotation.y = (state.steerVisual || 0) * 0.45;
  }
  const wheelDelta = (state.speed || 0) * dt * 145;
  for (const w of vis.wheels) {
    w.children.forEach((child) => {
      child.rotation.x -= wheelDelta;
    });
  }

  const boosting = state.boostTimer > 0 || state.starTimer > 0;
  vis.flameL.visible = boosting;
  vis.flameR.visible = boosting;
  if (boosting) {
    const fScale = 0.8 + 0.45 * Math.sin(elapsed * 45);
    vis.flameL.scale.set(1, 1, fScale);
    vis.flameR.scale.set(1, 1, fScale);
    vis.flameMat.color.setHex(state.starTimer > 0 ? 0xfde047 : 0x38bdf8);
  }

  const showSparks = state.drifting && state.driftTier > 0;
  vis.sparkL.visible = showSparks;
  vis.sparkR.visible = showSparks;
  if (showSparks) {
    const tierColors = [0xffffff, 0x38bdf8, 0xfb923c, 0xc084fc];
    vis.sparkMat.color.setHex(tierColors[state.driftTier] || 0x38bdf8);
    const pulse = 0.8 + 0.45 * Math.sin(elapsed * 38);
    vis.sparkL.scale.setScalar(pulse);
    vis.sparkR.scale.setScalar(pulse);
  }

  if (state.starTimer > 0) {
    vis.paintMat.emissive.setHSL((elapsed * 2.5) % 1, 0.9, 0.45);
    vis.paintMat.emissiveIntensity = 0.85;
  } else {
    vis.paintMat.emissive.setHex(0x000000);
    vis.paintMat.emissiveIntensity = 0;
  }

  updateItemDisplay(vis.trailVisual, state.trailingItem || null);
  updateItemDisplay(vis.overheadItem, !state.trailingItem && state.item ? state.item : null);
  if (vis.overheadItem.group.visible) {
    vis.overheadItem.group.rotation.y = elapsed * 2.5;
  }

  vis.warningRing.visible = !!state.blueTargeted;
  if (vis.warningRing.visible) {
    vis.warningRing.scale.setScalar(1.0 + 0.2 * Math.sin(elapsed * 18));
  }

  // Balloons sway with turning & speed in Balloon Battle mode
  vis.balloonGroup.visible = gameMode === 'battle' && !state.eliminated;
  if (vis.balloonGroup.visible) {
    const spdNorm = Math.min(1, Math.abs(state.speed || 0) / 0.28);
    for (let i = 0; i < vis.balloons.length; i++) {
      const b = vis.balloons[i];
      b.mesh.visible = i < (state.balloons ?? 3);
      if (b.mesh.visible) {
        b.mesh.rotation.x = b.baseRotX + spdNorm * 0.28 + Math.sin(elapsed * 5.0 + i * 1.4) * 0.08;
        b.mesh.rotation.z = b.baseRotZ - (state.steerVisual || 0) * 0.25 + Math.cos(elapsed * 4.2 + i) * 0.06;
      }
    }
  }

  vis.badge.visible = !!state.isHuman;
  if (vis.badge.visible && camera) {
    const c = camera.cameras?.[0] || camera;
    const wp = new THREE.Vector3();
    c.getWorldPosition(wp);
    vis.badge.lookAt(wp);
  }
}
