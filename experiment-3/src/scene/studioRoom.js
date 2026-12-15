import * as THREE from 'three';
import { cloneModel, getTexture } from '../assets.js';
import { createCanvasTexture, drawRoundedRect, drawWrappedText } from '../ui/canvasTexture.js';

export const STUDIO_BOUNDS = {
  minX: -2.75,
  maxX: 2.75,
  minZ: -1.65,
  maxZ: 2.55,
};

function makeShadowDiscTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(20, 14, 10, 0.42)');
  g.addColorStop(0.55, 'rgba(20, 14, 10, 0.16)');
  g.addColorStop(1, 'rgba(20, 14, 10, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addContactShadow(parent, x, z, radiusX, radiusZ = radiusX) {
  const tex = makeShadowDiscTex();
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.0025, z);
  parent.add(mesh);
}

function buildPosterMesh(title, accentHex, lines) {
  const group = new THREE.Group();

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.86, 0.032),
    new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.45 })
  );
  group.add(frame);

  const tex = createCanvasTexture(
    {
      width: 640,
      height: 460,
      background: '#fbf7ef',
      borderColor: accentHex,
      borderWidth: 8,
      radius: 14,
    },
    (ctx, w, h) => {
      ctx.fillStyle = accentHex;
      drawRoundedRect(ctx, 22, 20, w - 44, 58, 10);
      ctx.fill();

      ctx.fillStyle = '#fffbeb';
      ctx.font = '800 28px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, w / 2, 49);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      let y = 98;
      for (const item of lines) {
        ctx.fillStyle = accentHex;
        ctx.font = '800 22px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(item.head, 32, y);
        y += 28;
        ctx.fillStyle = '#332922';
        ctx.font = '500 20px -apple-system, BlinkMacSystemFont, sans-serif';
        const used = drawWrappedText(ctx, item.body, 32, y, w - 64, 25, 3);
        y += used * 25 + 14;
      }
    }
  );

  const art = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 0.76),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  art.position.z = 0.018;
  group.add(art);
  return group;
}

export function buildStudioRoom({ onTeleport } = {}) {
  const root = new THREE.Group();
  const W = 7.6;
  const D = 6.6;
  const H = 3.6;

  // --- Lighting (Sunlit Golden-Hour Acoustic Loft) ---
  const hemi = new THREE.HemisphereLight(0xfff7e6, 0x4c3f34, 0.95);
  root.add(hemi);

  const sunWindow = new THREE.DirectionalLight(0xffdfb0, 1.35);
  sunWindow.position.set(3.6, 3.2, 0.8);
  root.add(sunWindow);

  const skyFill = new THREE.DirectionalLight(0xdbeafe, 0.36);
  skyFill.position.set(-3.0, 2.2, 1.5);
  root.add(skyFill);

  const lampGlow = new THREE.PointLight(0xffc978, 1.45, 5.5, 1.4);
  lampGlow.position.set(2.82, 1.42, -1.92);
  root.add(lampGlow);

  // Room Geometry Group (hidden cleanly in AR Passthrough while lights remain active)
  const roomVisualsGroup = new THREE.Group();
  root.add(roomVisualsGroup);

  // --- Floor, Rug & Ceiling ---
  const floorTex = getTexture('floor_oak_planks');
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({
      map: floorTex || null,
      color: floorTex ? 0xffffff : 0xb38252,
      roughness: 0.56,
      metalness: 0.03,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  roomVisualsGroup.add(floor);

  const rugTex = getTexture('rug_woven');
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 2.9),
    new THREE.MeshStandardMaterial({
      map: rugTex || null,
      color: rugTex ? 0xffffff : 0xe4d5c3,
      roughness: 0.92,
      metalness: 0.0,
    })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.15, 0.004, 0.65);
  roomVisualsGroup.add(rug);

  const ceilTex = getTexture('ceiling_warm_plaster');
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({
      map: ceilTex || null,
      color: ceilTex ? 0xffffff : 0xf4ede2,
      roughness: 0.88,
    })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  roomVisualsGroup.add(ceiling);

  const beamMat = new THREE.MeshStandardMaterial({ color: 0x7c5032, roughness: 0.55 });
  for (const bz of [-2.2, -0.7, 0.8, 2.3]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 0.14, 0.16), beamMat);
    beam.position.set(0, H - 0.07, bz);
    roomVisualsGroup.add(beam);
  }

  // --- Walls ---
  const slatsTex = getTexture('wall_acoustic_slats');
  const frontWall = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.MeshStandardMaterial({
      map: slatsTex || null,
      color: slatsTex ? 0xffffff : 0x523523,
      roughness: 0.62,
    })
  );
  frontWall.position.set(0, H / 2, -D / 2);
  roomVisualsGroup.add(frontWall);

  const plasterTex = getTexture('wall_plaster_warm');
  const plasterMat = new THREE.MeshStandardMaterial({
    map: plasterTex || null,
    color: plasterTex ? 0xffffff : 0xf0e7d8,
    roughness: 0.85,
  });

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(D, H), plasterMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-W / 2, H / 2, 0);
  roomVisualsGroup.add(leftWall);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(W, H), plasterMat);
  backWall.rotation.y = Math.PI;
  backWall.position.set(0, H / 2, D / 2);
  roomVisualsGroup.add(backWall);

  // Right Wall: Tall Sunlit Window Vista + 3D Oak Mullions
  const windowTex = getTexture('wall_window_vista');
  const rightWall = new THREE.Mesh(
    new THREE.PlaneGeometry(D, H),
    new THREE.MeshStandardMaterial({
      map: windowTex || null,
      emissive: 0xffe8c2,
      emissiveMap: windowTex || null,
      emissiveIntensity: 0.28,
      roughness: 0.45,
    })
  );
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(W / 2, H / 2, 0);
  roomVisualsGroup.add(rightWall);

  const oakTrimMat = new THREE.MeshStandardMaterial({ color: 0xa47449, roughness: 0.5 });
  const sill = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, D - 0.6), oakTrimMat);
  sill.position.set(W / 2 - 0.05, 0.72, 0);
  roomVisualsGroup.add(sill);
  for (const mz of [-2.8, -0.95, 0.95, 2.8]) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, H - 0.8, 0.08), oakTrimMat);
    mullion.position.set(W / 2 - 0.03, H / 2 + 0.1, mz);
    roomVisualsGroup.add(mullion);
  }

  // Walnut Baseboards around perimeter
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x432918, roughness: 0.48 });
  const baseboards = [
    { size: [W, 0.12, 0.04], pos: [0, 0.06, -D / 2 + 0.02] },
    { size: [W, 0.12, 0.04], pos: [0, 0.06, D / 2 - 0.02] },
    { size: [0.04, 0.12, D], pos: [-W / 2 + 0.02, 0.06, 0] },
    { size: [0.04, 0.12, D], pos: [W / 2 - 0.02, 0.06, 0] },
  ];
  for (const b of baseboards) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...b.size), trimMat);
    m.position.set(...b.pos);
    roomVisualsGroup.add(m);
  }

  // --- Decorative GLB Models ---
  const placeModel = (name, pos, rotY = 0, scale = 1, shadowR = 0) => {
    const m = cloneModel(name);
    if (!m) return null;
    m.position.set(...pos);
    m.rotation.y = rotY;
    m.scale.setScalar(scale);
    roomVisualsGroup.add(m);
    if (shadowR > 0) addContactShadow(roomVisualsGroup, pos[0], pos[2], shadowR);
    return m;
  };

  placeModel('acoustic_guitar_wall', [-2.58, 1.15, -3.28], 0, 1.0);
  placeModel('electric_guitar_wall', [2.58, 1.22, -3.28], 0, 1.0);
  placeModel('credenza_vinyl', [-3.46, 0, -1.6], Math.PI / 2, 1.0, 0.65);
  placeModel('tube_amp', [2.52, 0, -2.55], -0.45, 1.0, 0.34);
  placeModel('floor_lamp', [2.85, 0, -1.92], -0.4, 1.05, 0.28);
  placeModel('studio_stool', [-2.15, 0, 1.45], 0.4, 1.0, 0.26);
  placeModel('potted_plant', [-3.18, 0, -2.72], 0.3, 1.0, 0.32);
  placeModel('potted_plant', [3.15, 0, 2.25], -0.8, 1.08, 0.34);

  // --- Left Wall Reference Cheat-Sheet Posters (Hidden during Quiz Mode) ---
  const postersGroup = new THREE.Group();
  roomVisualsGroup.add(postersGroup);

  const posterDefs = [
    {
      z: -1.45,
      title: '1. Note Staircase Shortcut',
      accent: '#b45309',
      lines: [
        { head: 'No Sharps Between B-C & E-F', body: '"Big Cats Eat Fish" — only 1 fret apart! All other natural letters are 2 frets apart.' },
        { head: 'Fret 12 & Octave Lasers', body: 'High e = Low E. Find notes on E & A, then jump 2 strings & 2 frets right (+1 on B string).' },
      ],
    },
    {
      z: 0.0,
      title: '2. 4-Slot Chord Naming Formula',
      accent: '#0369a1',
      lines: [
        { head: 'Slot 1-3: Root + 3rd/sus + 5th', body: 'No "m" = Major 3rd. "m" = b3. "sus2/sus4" replaces the 3rd. "5" = no 3rd.' },
        { head: 'Slot 4: The 7th & add9 Rule', body: 'Plain "7" = flat 7 (b7). "maj7" = natural 7. "add9" = 9 with NO 7th; "9" = b7 + 9!' },
      ],
    },
    {
      z: 1.45,
      title: '3. Scale Mood & 1-Note Clue',
      accent: '#6d28d9',
      lines: [
        { head: 'Minor Family', body: 'Minor Pent (5 notes) -> Blues (+b5) -> Dorian (+natural 6) -> Harmonic Minor (+natural 7).' },
        { head: 'Major Family', body: 'Major Pent (sunny 5 notes) -> Major (happy) -> Mixolydian (Major + b7 rock flavor).' },
      ],
    },
  ];

  for (const def of posterDefs) {
    const p = buildPosterMesh(def.title, def.accent, def.lines);
    p.rotation.y = Math.PI / 2;
    p.position.set(-W / 2 + 0.03, 1.68, def.z);
    postersGroup.add(p);
  }

  // --- Bare-Hand Rug Comfort Navigation Pads ---
  const teleportTargets = [];
  const padDefs = [
    { id: 'center', label: 'Center Studio', x: 0, z: 1.45, yaw: 0 },
    { id: 'fretboard', label: 'Fretboard View', x: 0, z: 0.55, yaw: 0 },
    { id: 'chord', label: 'Chord Lab', x: 0.85, z: 0.25, yaw: -0.52 },
  ];

  for (const pd of padDefs) {
    const tex = createCanvasTexture(
      {
        width: 256,
        height: 96,
        background: 'rgba(28, 22, 18, 0.82)',
        borderColor: '#f59e0b',
        borderWidth: 5,
        radius: 22,
      },
      (ctx, cw, ch) => {
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 24px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`👣 ${pd.label}`, cw / 2, ch / 2);
      }
    );
    const padMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.17),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    padMesh.rotation.x = -Math.PI / 2;
    padMesh.position.set(pd.x, 0.012, pd.z);
    padMesh.userData.onTrigger = () => onTeleport?.(pd);
    roomVisualsGroup.add(padMesh);
    teleportTargets.push(padMesh);
  }

  // --- Floating Sunlit Dust Motes ---
  const moteCount = 80;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeed = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 6.0;
    motePos[i * 3 + 1] = 0.4 + Math.random() * 2.6;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 5.0;
    moteSeed[i] = Math.random() * Math.PI * 2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      color: 0xffe4b5,
      size: 0.018,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  roomVisualsGroup.add(motes);

  return {
    root,
    roomBounds: STUDIO_BOUNDS,
    setRoomVisible(visible) {
      roomVisualsGroup.visible = Boolean(visible);
    },
    setPostersVisible(visible) {
      postersGroup.visible = Boolean(visible);
    },
    getClickTargets() {
      return roomVisualsGroup.visible ? teleportTargets : [];
    },
    update(elapsed) {
      const attr = moteGeo.getAttribute('position');
      for (let i = 0; i < moteCount; i++) {
        const s = moteSeed[i];
        attr.array[i * 3 + 1] += Math.sin(elapsed * 0.45 + s) * 0.00045;
        attr.array[i * 3] += Math.cos(elapsed * 0.3 + s) * 0.00025;
      }
      attr.needsUpdate = true;
    },
  };
}
