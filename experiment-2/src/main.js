import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { TABLE_W, TABLE_D, RACERS, TOTAL_LAPS, BATTLE_DURATION } from './config.js';
import { preloadAllAssets } from './assets.js';
import { TrackModel } from './track.js';
import { SceneryManager } from './scenery.js';
import { BattleArena } from './battleArena.js';
import { TableOrientation } from './tableOrientation.js';
import { ParticleSystem } from './particles.js';
import { createKartVisual, syncKartVisual } from './karts.js';
import {
  createKartState,
  resetKartState,
  stepKart,
  stepKartBattle,
  resolveKartCollisions,
  updateDrafting,
} from './kartPhysics.js';
import { ItemManager } from './items.js';
import { computeAiControl, computeBattleAiControl } from './ai.js';
import { TabletopHud3D } from './hud3d.js';
import { InputManager } from './input.js';
import { NetworkManager } from './network.js';
import { sound } from './audio.js';

// ============================================================================
// DOM Elements
// ============================================================================
const lobbyOverlay = document.getElementById('lobby-overlay');
const btnMenuToggle = document.getElementById('btn-menu-toggle');
const btnAR = document.getElementById('btn-ar');
const btnVR = document.getElementById('btn-vr');
const btnDesktop = document.getElementById('btn-desktop');
const statusEl = document.getElementById('status');

const btnSolo = document.getElementById('btn-solo');
const btn2P = document.getElementById('btn-2p');
const btn3P = document.getElementById('btn-3p');
const btnHost = document.getElementById('btn-host');
const btnJoin = document.getElementById('btn-join');
const btnStartGame = document.getElementById('btn-start-game');
const joinRow = document.getElementById('join-row');
const roomInput = document.getElementById('room-input');
const btnConnect = document.getElementById('btn-connect');
const roomBanner = document.getElementById('room-banner');
const roomCodeVal = document.getElementById('room-code-val');
const roomRole = document.getElementById('room-role');
const slotEls = [1, 2, 3, 4].map((id) => document.getElementById(`slot-${id}`));

const btnSteerTable = document.getElementById('btn-steer-table');
const btnSteerKart = document.getElementById('btn-steer-kart');
const btnModeRace = document.getElementById('btn-mode-race');
const btnModeBattle = document.getElementById('btn-mode-battle');
const btnScaleDown = document.getElementById('btn-scale-down');
const btnScaleUp = document.getElementById('btn-scale-up');
const scaleSlider = document.getElementById('scale-slider');
const scaleValEl = document.getElementById('scale-val');

// ============================================================================
// Renderer, Scene, Camera & Desktop OrbitControls
// ============================================================================
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.98;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.65;
const vrSkyColor = new THREE.Color(0x131d31);
scene.background = vrSkyColor;

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.02, 40);
camera.position.set(0, 1.54, 1.24);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.78, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.14;
controls.minDistance = 0.45;
controls.maxDistance = 3.6;
controls.maxPolarAngle = Math.PI * 0.48;
controls.mouseButtons = {
  LEFT: null, // Reserved for 3D HUD buttons
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.ROTATE,
};
controls.update();

// Lighting (warm sunlit living-room diorama lighting)
const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x3b4252, 0.72);
scene.add(hemiLight);
const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.05);
sunLight.position.set(1.6, 3.2, 1.4);
scene.add(sunLight);
const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.32);
fillLight.position.set(-1.8, 2.0, -1.2);
scene.add(fillLight);

// Rich Oak Coffee Table for Desktop & VR preview (hidden automatically in AR Passthrough)
function createOakWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 3) {
    const shade = Math.sin(y * 0.08) * 14 + (Math.random() - 0.5) * 10;
    ctx.fillStyle = `rgb(${139 + shade}, ${94 + shade * 0.7}, ${60 + shade * 0.5})`;
    ctx.fillRect(0, y, 512, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const desktopTable = new THREE.Mesh(
  new THREE.BoxGeometry(1.96, 0.045, 1.32),
  new THREE.MeshStandardMaterial({ map: createOakWoodTexture(), roughness: 0.58, metalness: 0.04 })
);
desktopTable.position.set(0, 0.725, 0);
scene.add(desktopTable);

// Subtle room floor grid for Desktop/VR
const floorGrid = new THREE.GridHelper(7, 20, 0x334155, 0x1e293b);
scene.add(floorGrid);

// ============================================================================
// Tabletop Root & Game Subsystems
// ============================================================================
const trackRoot = new THREE.Group();
trackRoot.position.set(0, 0.748, 0);
scene.add(trackRoot);

await preloadAllAssets();

const raceGroup = new THREE.Group();
trackRoot.add(raceGroup);
const battleGroup = new THREE.Group();
battleGroup.visible = false;
trackRoot.add(battleGroup);

const track = new TrackModel(raceGroup);
const scenery = new SceneryManager(raceGroup, track);
const battleArena = new BattleArena(battleGroup);
const particles = new ParticleSystem(trackRoot, 180);
const hud3d = new TabletopHud3D(trackRoot);
const input = new InputManager();
const network = new NetworkManager();

let gameMode = 'race'; // 'race' | 'battle'
let mapScale = 1.0;
let steerMode = 'table'; // 'table' (walk-around glowing bar) | 'kart' (classic RC)
let fillWithAi = true;
let maxHumanPlayers = 1;
let placementMode = false;
let currentSession = null;
let placementCountdown = 0;

// Subtle placement outline when moving table in AR
const placementOutline = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(TABLE_W + 0.03, 0.14, TABLE_D + 0.03)),
  new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 })
);
placementOutline.position.y = 0.05;
placementOutline.visible = false;
trackRoot.add(placementOutline);

const tableOrientation = new TableOrientation(trackRoot, TABLE_W, TABLE_D, {
  onSideChange: () => {
    sound.sideAdapt();
  },
});

// ============================================================================
// Game Events & FX Dispatcher
// ============================================================================
function emitFx(kind, payload = {}) {
  if (network.isHost && network.isMultiplayer) {
    network.broadcast({ type: 'fx', kind, payload });
  }
  handleFx(kind, payload);
}

function handleFx(kind, payload = {}) {
  switch (kind) {
    case 'hop':
      if (payload.kartId === network.playerId) sound.hop();
      break;
    case 'driftTier':
      if (payload.kartId === network.playerId) sound.driftTier(payload.tier);
      break;
    case 'boost':
      if (payload.kartId === network.playerId) sound.boost(payload.strength || 1);
      break;
    case 'coin':
      if (payload.kartId === network.playerId) sound.coin();
      break;
    case 'itemBox':
      if (payload.kartId === network.playerId) sound.itemTick();
      break;
    case 'itemTick':
      if (payload.kartId === network.playerId) sound.itemTick();
      break;
    case 'itemAward':
      if (payload.kartId === network.playerId) sound.itemAward();
      break;
    case 'fireShell':
      sound.fireShell();
      break;
    case 'shellBounce':
      sound.shellBounce();
      break;
    case 'bananaDrop':
      sound.bananaDrop();
      break;
    case 'hit':
      sound.hit();
      break;
    case 'balloonPop':
      sound.balloonPop();
      break;
    case 'star':
      if (payload.kartId === network.playerId) sound.starPower();
      break;
    case 'lightning':
      sound.lightning();
      break;
    case 'lap':
      if (payload.kartId === network.playerId) sound.lap(payload.isFinal);
      break;
    case 'finish':
      if (payload.kartId === network.playerId) sound.finish(payload.place);
      break;
  }
}

const items = new ItemManager(trackRoot, track, particles, (eventName, data = {}) => {
  emitFx(eventName, {
    kartId: data.kart?.id,
    tier: data.tier,
    strength: data.strength,
    isFinal: data.isFinal,
    place: data.kart?.finishPlace || data.kart?.place,
  });
});

// ============================================================================
// 6 Karts (State + Visuals)
// ============================================================================
const karts = RACERS.map((cfg, idx) => createKartState(cfg, idx, track, idx === 0));
const kartVisuals = RACERS.map((cfg) => {
  const vis = createKartVisual({ ...cfg, isHuman: cfg.id === 1 });
  trackRoot.add(vis.root);
  return vis;
});

function refreshHumanFlags() {
  const active = network.activePlayers;
  for (let i = 0; i < karts.length; i++) {
    const isH = active.includes(karts[i].id);
    karts[i].isHuman = isH;
    karts[i].active = fillWithAi ? true : isH;
    karts[i].displayName = isH ? karts[i].label : `AI ${RACERS[i].name}`;
    kartVisuals[i].badge.visible = isH;
  }
}

// ============================================================================
// Race State Machine
// ============================================================================
let racePhase = 'lobby'; // 'lobby' | 'countdown' | 'racing' | 'finished'
let countdownVal = 3.2;
let lastCountdownInt = 4;
let raceTime = 0;
let battleTimer = BATTLE_DURATION;
let finishCounter = 0;
const guestInputs = new Map(); // playerId -> latest normalized input packet

function setMapScale(nextScale) {
  mapScale = THREE.MathUtils.clamp(nextScale, 0.45, 2.0);
  trackRoot.scale.setScalar(mapScale);
  const pct = Math.round(mapScale * 100);
  if (scaleSlider) scaleSlider.value = String(pct);
  if (scaleValEl) scaleValEl.textContent = `${pct}%`;
}

function resetEntitiesForPhase(phaseName) {
  racePhase = phaseName;
  countdownVal = 3.2;
  lastCountdownInt = 4;
  raceTime = 0;
  battleTimer = BATTLE_DURATION;
  finishCounter = 0;

  scenery.resetPickups();
  battleArena.resetPickups();
  items.clearAll();
  refreshHumanFlags();
  const provider = gameMode === 'battle' ? battleArena : track;
  for (const k of karts) {
    resetKartState(k, provider, gameMode);
  }
  refreshHumanFlags();
  scenery.setCountdownLights(phaseName === 'countdown' ? 'countdown' : 'racing', countdownVal);
}

function prepareLobby(broadcastIfHost = false) {
  resetEntitiesForPhase('lobby');
  if (broadcastIfHost && network.isHost && network.isMultiplayer) {
    network.broadcast({ type: 'race_event', action: 'lobby', mode: gameMode, fillWithAi, maxHumanPlayers });
  }
}

function setGameMode(nextMode, restartIfActive = true) {
  gameMode = nextMode === 'battle' ? 'battle' : 'race';
  raceGroup.visible = gameMode === 'race';
  battleGroup.visible = gameMode === 'battle';
  btnModeRace.classList.toggle('active', gameMode === 'race');
  btnModeBattle.classList.toggle('active', gameMode === 'battle');
  if (network.isHost) {
    if (racePhase === 'lobby' || !restartIfActive) prepareLobby(true);
    else startRace(true);
  }
}

function startRace(broadcastIfHost = true) {
  resetEntitiesForPhase('countdown');

  if (broadcastIfHost && network.isHost && network.isMultiplayer) {
    network.broadcast({ type: 'race_event', action: 'start', mode: gameMode, fillWithAi, maxHumanPlayers });
  }
}

function setSteerMode(nextMode) {
  steerMode = nextMode;
  btnSteerTable.classList.toggle('active', steerMode === 'table');
  btnSteerKart.classList.toggle('active', steerMode === 'kart');
  sound.uiClick();
}

function setPlacementMode(active) {
  placementMode = active;
  placementOutline.visible = placementMode;
  sound.uiClick();
}

function handleHudAction(actionId) {
  sound.unlock();
  if (actionId === 'race_action') {
    if (network.isHost) {
      startRace(true);
    } else {
      network.sendToHost({ type: 'rematch' });
    }
  } else if (actionId === 'toggle_mode') {
    if (network.isHost) {
      sound.uiClick();
      setGameMode(gameMode === 'race' ? 'battle' : 'race', true);
    }
  } else if (actionId === 'toggle_steer') {
    setSteerMode(steerMode === 'table' ? 'kart' : 'table');
  } else if (actionId === 'toggle_place') {
    setPlacementMode(!placementMode);
  } else if (actionId === 'scale_down') {
    sound.uiClick();
    setMapScale(mapScale - 0.12);
  } else if (actionId === 'scale_up') {
    sound.uiClick();
    setMapScale(mapScale + 0.12);
  }
}

// ============================================================================
// PeerJS Multiplayer Callbacks
// ============================================================================
function updateLobbySlots(activePlayers, localId) {
  const visibleSlots = !fillWithAi ? maxHumanPlayers : 4;
  slotEls.forEach((el, idx) => {
    const pid = idx + 1;
    el.classList.toggle('hidden', pid > visibleSlots);
    const isConnected = activePlayers.includes(pid);
    el.classList.toggle('connected', isConnected);
    el.textContent = '';
    const dot = document.createElement('span');
    dot.className = 'dot';
    el.appendChild(dot);
    el.appendChild(document.createTextNode(pid === localId ? `P${pid} (You)` : `P${pid}`));
  });
  refreshHumanFlags();
}

network.onStatusChange = (msg, isErr = false) => {
  statusEl.textContent = msg;
  statusEl.style.color = isErr ? '#f87171' : '#94a3b8';
};

network.onPlayersChanged = (activePlayers, localId) => {
  updateLobbySlots(activePlayers, localId);
  if (network.isMultiplayer) {
    roomBanner.classList.add('visible');
    roomCodeVal.textContent = network.roomCode || '----';
    roomRole.textContent = network.isHost ? `Host (P1)` : `Guest (P${localId})`;
  } else {
    roomBanner.classList.remove('visible');
  }
};

network.onGuestInput = (playerId, pkt) => {
  const prev = guestInputs.get(playerId) || {};
  guestInputs.set(playerId, {
    ...pkt,
    // Preserve edge-triggered events until consumed by sim step
    hopJustPressed: Boolean(prev.hopJustPressed || pkt.hopJustPressed),
    fireJustPressed: Boolean(prev.fireJustPressed || pkt.fireJustPressed),
    fireJustReleased: Boolean(prev.fireJustReleased || pkt.fireJustReleased),
  });
};

network.onFx = (msg) => {
  handleFx(msg.kind, msg.payload || {});
};

network.onRaceEvent = (msg) => {
  if (msg.fillWithAi !== undefined) fillWithAi = Boolean(msg.fillWithAi);
  if (msg.maxHumanPlayers !== undefined) maxHumanPlayers = msg.maxHumanPlayers;
  if (msg.action === 'lobby') {
    if (msg.mode) setGameMode(msg.mode, false);
    prepareLobby(false);
  } else if (msg.action === 'start') {
    if (msg.mode) setGameMode(msg.mode, false);
    showLobby(false);
    startRace(false);
  } else if (msg.type === 'rematch' && network.isHost) {
    startRace(true);
  }
};

// Guest snapshot reception
const guestKartTargets = karts.map((k) => ({ x: k.x, y: k.y, z: k.z, heading: k.heading }));
network.onStateSnapshot = (snap) => {
  if (network.isHost) return;
  if (snap.fillWithAi !== undefined) fillWithAi = Boolean(snap.fillWithAi);
  if (snap.maxHumanPlayers !== undefined) maxHumanPlayers = snap.maxHumanPlayers;
  if (snap.mode && snap.mode !== gameMode) setGameMode(snap.mode, false);
  racePhase = snap.phase;
  countdownVal = snap.cd;
  raceTime = snap.rt;
  if (snap.bt !== undefined) battleTimer = snap.bt;
  scenery.setCountdownLights(racePhase === 'countdown' ? 'countdown' : 'racing', countdownVal);

  if (Array.isArray(snap.karts)) {
    for (let i = 0; i < snap.karts.length && i < karts.length; i++) {
      const row = snap.karts[i];
      const k = karts[i];
      guestKartTargets[i].x = row[0];
      guestKartTargets[i].y = row[1];
      guestKartTargets[i].z = row[2];
      guestKartTargets[i].heading = row[3];
      k.speed = row[4];
      k.lap = row[5];
      k.place = row[6];
      k.coins = row[7];
      k.item = row[8] || null;
      k.trailingItem = row[9] || null;
      k.rouletteTimer = row[10] || 0;
      k.drifting = Boolean(row[11] & 1);
      k.driftTier = (row[11] >> 1) & 3;
      k.driftDir = row[12] || 0;
      k.boostTimer = (row[11] & 8) ? 0.5 : 0;
      k.starTimer = (row[11] & 16) ? 1.0 : 0;
      k.shrunkTimer = (row[11] & 32) ? 1.0 : 0;
      k.spinTimer = (row[11] & 64) ? 0.5 : 0;
      k.finished = Boolean(row[11] & 128);
      k.blueTargeted = Boolean(row[11] & 256);
      k.eliminated = Boolean(row[11] & 512);
      k.active = Boolean(row[11] & 1024);
      if (row[13] !== undefined) k.balloons = row[13];
      if (row[14] !== undefined) k.hits = row[14];
    }
  }

  items.applySnapshot(snap.items || []);

  const boxList = gameMode === 'battle' ? battleArena.itemBoxes : scenery.itemBoxes;
  const coinList = gameMode === 'battle' ? battleArena.coins : scenery.coins;
  if (Array.isArray(snap.boxes)) {
    for (let i = 0; i < snap.boxes.length && i < boxList.length; i++) {
      const act = Boolean(snap.boxes[i]);
      boxList[i].active = act;
      boxList[i].mesh.visible = act;
    }
  }
  if (Array.isArray(snap.coins)) {
    for (let i = 0; i < snap.coins.length && i < coinList.length; i++) {
      const act = Boolean(snap.coins[i]);
      coinList[i].active = act;
      coinList[i].mesh.visible = act;
    }
  }
};

// ============================================================================
// Lobby UI Wiring & WebXR Session Handling
// ============================================================================
function showLobby(visible) {
  lobbyOverlay.classList.toggle('hidden', !visible);
  btnMenuToggle.classList.toggle('visible', !visible && !renderer.xr.isPresenting);
}

btnMenuToggle.addEventListener('click', () => {
  sound.unlock();
  showLobby(true);
});

function setPlayerModeUi(activeBtn) {
  [btnSolo, btn2P, btn3P, btnHost, btnJoin].forEach((b) => b?.classList.remove('active'));
  activeBtn?.classList.add('active');
}

btnDesktop.addEventListener('click', () => {
  sound.unlock();
  showLobby(false);
});

btnStartGame.addEventListener('click', () => {
  sound.unlock();
  showLobby(false);
  if (network.isHost) startRace(true);
});

btnSolo.addEventListener('click', () => {
  sound.unlock();
  setPlayerModeUi(btnSolo);
  joinRow.classList.add('hidden');
  fillWithAi = true;
  maxHumanPlayers = 1;
  network.initSolo();
  prepareLobby(false);
});

btn2P.addEventListener('click', async () => {
  sound.unlock();
  setPlayerModeUi(btn2P);
  joinRow.classList.add('hidden');
  fillWithAi = false;
  maxHumanPlayers = 2;
  try {
    await network.hostRoom(null, 2);
  } catch {}
  prepareLobby(false);
});

btn3P.addEventListener('click', async () => {
  sound.unlock();
  setPlayerModeUi(btn3P);
  joinRow.classList.add('hidden');
  fillWithAi = false;
  maxHumanPlayers = 3;
  try {
    await network.hostRoom(null, 3);
  } catch {}
  prepareLobby(false);
});

btnHost.addEventListener('click', async () => {
  sound.unlock();
  setPlayerModeUi(btnHost);
  joinRow.classList.add('hidden');
  fillWithAi = true;
  maxHumanPlayers = 4;
  try {
    await network.hostRoom(null, 4);
  } catch {}
  prepareLobby(false);
});

btnJoin.addEventListener('click', () => {
  sound.unlock();
  setPlayerModeUi(btnJoin);
  joinRow.classList.remove('hidden');
  roomInput.focus();
});

btnConnect.addEventListener('click', async () => {
  sound.unlock();
  try {
    await network.joinRoom(roomInput.value);
  } catch {}
});

btnSteerTable.addEventListener('click', () => setSteerMode('table'));
btnSteerKart.addEventListener('click', () => setSteerMode('kart'));
btnModeRace.addEventListener('click', () => { sound.unlock(); setGameMode('race', true); });
btnModeBattle.addEventListener('click', () => { sound.unlock(); setGameMode('battle', true); });
btnScaleDown.addEventListener('click', () => { sound.unlock(); setMapScale(mapScale - 0.12); });
btnScaleUp.addEventListener('click', () => { sound.unlock(); setMapScale(mapScale + 0.12); });
scaleSlider.addEventListener('input', () => setMapScale(Number(scaleSlider.value) / 100));

function placeTrackInFrontOfUser(xrCam) {
  const c = xrCam.cameras?.[0] || xrCam;
  const headPos = new THREE.Vector3();
  const forward = new THREE.Vector3(0, 0, -1);
  c.getWorldPosition(headPos);
  forward.applyQuaternion(c.getWorldQuaternion(new THREE.Quaternion()));
  forward.y = 0;
  if (forward.lengthSq() < 1e-4) forward.set(0, 0, -1);
  forward.normalize();

  const tableY = Math.max(0.55, headPos.y - 0.56);
  trackRoot.position.set(
    headPos.x + forward.x * 0.78,
    tableY,
    headPos.z + forward.z * 0.78
  );
  trackRoot.rotation.set(0, Math.atan2(forward.x, forward.z), 0);
}

async function checkXRSupport() {
  if (!navigator.xr) {
    statusEl.textContent = 'Desktop preview active (WebXR available on Quest 3 HTTPS).';
    return;
  }
  try {
    const [arOk, vrOk] = await Promise.all([
      navigator.xr.isSessionSupported('immersive-ar'),
      navigator.xr.isSessionSupported('immersive-vr'),
    ]);
    btnAR.disabled = !arOk;
    btnVR.disabled = !vrOk;
    statusEl.textContent = arOk || vrOk
      ? `Quest WebXR Ready — AR: ${arOk ? 'yes' : 'no'} · VR: ${vrOk ? 'yes' : 'no'}`
      : 'Desktop preview active (right-drag to walk around table).';
  } catch {
    statusEl.textContent = 'Desktop preview active.';
  }
}
checkXRSupport();

async function startXR(mode) {
  sound.unlock();
  if (currentSession) {
    await currentSession.end();
    return;
  }
  try {
    const session = await navigator.xr.requestSession(mode, {
      requiredFeatures: ['local-floor'],
      optionalFeatures: ['hand-tracking', 'hit-test'],
    });
    currentSession = session;
    const isAR = mode === 'immersive-ar';

    scene.background = isAR ? null : vrSkyColor;
    desktopTable.visible = !isAR;
    floorGrid.visible = !isAR;
    if (isAR) renderer.setClearColor(0x000000, 0);
    else renderer.setClearColor(vrSkyColor, 1);

    session.addEventListener('end', () => {
      currentSession = null;
      scene.background = vrSkyColor;
      renderer.setClearColor(vrSkyColor, 1);
      desktopTable.visible = true;
      floorGrid.visible = true;
      showLobby(true);
    });

    try { renderer.xr.setFramebufferScaleFactor(0.85); } catch {}
    await renderer.xr.setSession(session);
    try { renderer.xr.setFoveation(1.0); } catch {}

    showLobby(false);
    placementCountdown = 8;
    prepareLobby(true);
  } catch (err) {
    statusEl.textContent = `XR error: ${err.message || err}`;
    statusEl.style.color = '#f87171';
  }
}

btnAR.addEventListener('click', () => startXR('immersive-ar'));
btnVR.addEventListener('click', () => startXR('immersive-vr'));

// ============================================================================
// WebXR Controller Ray & Desktop Mouse Click for 3D HUD Buttons
// ============================================================================
const raycaster = new THREE.Raycaster();
const tempMat = new THREE.Matrix4();
const mouseNdc = new THREE.Vector2();

const ctrl0 = renderer.xr.getController(0);
const ctrl1 = renderer.xr.getController(1);
scene.add(ctrl0, ctrl1);

function makeRayLaser() {
  const geo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, -0.8),
  ]);
  const mat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 });
  const line = new THREE.Line(geo, mat);
  line.visible = false;
  return line;
}
const laser0 = makeRayLaser();
const laser1 = makeRayLaser();
ctrl0.add(laser0);
ctrl1.add(laser1);

function onControllerSelect(ctrl) {
  if (!renderer.xr.isPresenting) return;
  tempMat.identity().extractRotation(ctrl.matrixWorld);
  raycaster.ray.origin.setFromMatrixPosition(ctrl.matrixWorld);
  raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMat);
  const hitBtn = hud3d.hitTestRay(raycaster);
  if (hitBtn) handleHudAction(hitBtn);
}
ctrl0.addEventListener('selectstart', () => onControllerSelect(ctrl0));
ctrl1.addEventListener('selectstart', () => onControllerSelect(ctrl1));

renderer.domElement.addEventListener('pointerdown', (e) => {
  sound.unlock();
  if (e.button !== 0 || renderer.xr.isPresenting) return;
  mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouseNdc, camera);
  const hitBtn = hud3d.hitTestRay(raycaster);
  if (hitBtn) handleHudAction(hitBtn);
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (renderer.xr.isPresenting) return;
  mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouseNdc, camera);
  hud3d.setHoverId(hud3d.hitTestRay(raycaster));
});

// ============================================================================
// Fixed-Timestep Simulation & Main Render Loop
// ============================================================================
const clock = new THREE.Clock();
const FIXED_DT = 1 / 60;
let simAcc = 0;
let netSendAcc = 0;
let snapshotAcc = 0;

function updateRankings() {
  const sorted = karts.filter((k) => k.active).sort((a, b) => {
    if (gameMode === 'battle') {
      if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
      if (b.balloons !== a.balloons) return b.balloons - a.balloons;
      if (b.hits !== a.hits) return b.hits - a.hits;
      return b.coins - a.coins;
    }
    if (a.finished && b.finished) return a.finishPlace - b.finishPlace;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.totalProgress - a.totalProgress;
  });
  for (let i = 0; i < sorted.length; i++) {
    sorted[i].place = i + 1;
  }
  return sorted;
}

function buildInputForLocal(rawIn) {
  if (steerMode === 'table') {
    const dir = tableOrientation.mapStickToTable(rawIn.sx, rawIn.sy);
    return {
      ...rawIn,
      steerMode: 'table',
      tableDirX: dir.x,
      tableDirZ: dir.z,
    };
  }
  return {
    ...rawIn,
    steerMode: 'kart',
  };
}

function handleTablePlacement(rawIn, dt) {
  // Move X/Y/Z, rotate Y, and cleanly scale BOTH up and down (0.45x .. 2.00x)
  const moveSpd = 0.45 * dt;
  const dir = tableOrientation.mapStickToTable(rawIn.sx, rawIn.sy);
  trackRoot.position.x += dir.x * moveSpd;
  trackRoot.position.z += dir.z * moveSpd;
  if (rawIn.gas > 0.2) trackRoot.position.y += 0.25 * dt;
  if (rawIn.brake > 0.2) trackRoot.position.y = Math.max(0.35, trackRoot.position.y - 0.25 * dt);

  const yawInput = (rawIn.drift ? 1 : 0) + (rawIn.yawDelta || 0) - (rawIn.rx || 0);
  if (Math.abs(yawInput) > 0.1) trackRoot.rotation.y += yawInput * 1.1 * dt;

  // Bidirectional scaling via Right Stick Y (Quest/Gamepad) or +/-/Q/E keys
  const scaleInput = (rawIn.ry || 0) + (rawIn.scaleDelta || 0) + (rawIn.fireHeld ? 0.65 : 0);
  if (Math.abs(scaleInput) > 0.12) {
    setMapScale(mapScale + scaleInput * 0.55 * dt);
  }
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

prepareLobby(false);

renderer.setAnimationLoop(() => {
  const rawDt = clock.getDelta();
  const dt = Math.min(rawDt, 0.05);
  const elapsed = clock.elapsedTime;

  const activeCam = renderer.xr.isPresenting ? renderer.xr.getCamera() : camera;

  if (renderer.xr.isPresenting) {
    if (placementCountdown > 0) {
      placementCountdown--;
      if (placementCountdown === 0) placeTrackInFrontOfUser(activeCam);
    }
    // Show controller lasers when pointing toward HUD
    let xrHover = null;
    for (const [ctrl, laser] of [[ctrl0, laser0], [ctrl1, laser1]]) {
      laser.visible = true;
      tempMat.identity().extractRotation(ctrl.matrixWorld);
      raycaster.ray.origin.setFromMatrixPosition(ctrl.matrixWorld);
      raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMat);
      const hit = hud3d.hitTestRay(raycaster);
      if (hit) xrHover = hit;
    }
    if (xrHover) hud3d.setHoverId(xrHover);
  } else {
    laser0.visible = false;
    laser1.visible = false;
    controls.update();
  }

  // Update Walk-Around Glowing Edge Bar & opposite HUD anchor
  tableOrientation.update(activeCam, dt, elapsed);
  hud3d.syncTransform(tableOrientation.getHudAnchor());

  // Sample unified input
  const rawIn = input.sample(currentSession, steerMode);
  if (rawIn.steerModeToggled) setSteerMode(steerMode === 'table' ? 'kart' : 'table');
  if (rawIn.placeModeToggled) setPlacementMode(!placementMode);
  if (rawIn.restartPressed) handleHudAction('race_action');

  if (placementMode) {
    handleTablePlacement(rawIn, dt);
  } else if (rawIn.scaleDelta !== 0) {
    // Allow quick bidirectional scaling anytime with - / + keys
    setMapScale(mapScale + rawIn.scaleDelta * 0.55 * dt);
  }

  const localCtrl = placementMode
    ? { steerMode, sx: 0, sy: 0, gas: 0, brake: 0, drift: false }
    : buildInputForLocal(rawIn);

  if (network.isHost) {
    // Authoritative Simulation (Solo or Host)
    simAcc += dt;
    while (simAcc >= FIXED_DT) {
      simAcc -= FIXED_DT;

      if (racePhase === 'countdown') {
        countdownVal -= FIXED_DT;
        const ceilNow = Math.ceil(countdownVal);
        if (ceilNow < lastCountdownInt && ceilNow >= 0) {
          lastCountdownInt = ceilNow;
          sound.countdown(ceilNow === 0);
        }
        scenery.setCountdownLights('countdown', countdownVal);
        if (countdownVal <= 0) {
          racePhase = 'racing';
          scenery.setCountdownLights('racing', 0);
        }
      } else if (racePhase === 'racing') {
        raceTime += FIXED_DT;
        if (gameMode === 'battle') {
          battleTimer = Math.max(0, battleTimer - FIXED_DT);
        }
      }

      for (let i = 0; i < karts.length; i++) {
        const k = karts[i];
        if (!k.active) continue;
        let ctrl;
        if (k.id === network.playerId) {
          ctrl = localCtrl;
        } else if (k.isHuman) {
          const gp = guestInputs.get(k.id);
          if (gp) {
            ctrl = { ...gp };
            gp.hopJustPressed = false;
            gp.fireJustPressed = false;
            gp.fireJustReleased = false;
          } else {
            ctrl = { steerMode: 'kart', sx: 0, gas: 0, brake: 0, drift: false };
          }
        } else {
          ctrl = gameMode === 'battle'
            ? computeBattleAiControl(k, karts, battleArena, items, racePhase, countdownVal)
            : computeAiControl(k, karts, track, scenery, items, racePhase, countdownVal);
        }

        const prevFinished = k.finished;
        const onKartEvent = (ev, data) => {
          emitFx(ev, {
            kartId: data.kart?.id,
            tier: data.tier,
            strength: data.strength,
            isFinal: data.isFinal,
            place: data.kart?.finishPlace || data.kart?.place,
          });
        };

        if (gameMode === 'battle') {
          stepKartBattle(k, ctrl, battleArena, particles, FIXED_DT, racePhase, onKartEvent);
        } else {
          stepKart(k, ctrl, track, scenery, particles, FIXED_DT, racePhase, countdownVal, onKartEvent);
          if (!prevFinished && k.finished) {
            finishCounter += 1;
            k.finishPlace = finishCounter;
            k.finishTime = raceTime;
          }
        }
        if (racePhase === 'racing') {
          items.handleKartItemInput(k, ctrl, karts, FIXED_DT, gameMode, battleArena);
        }
      }

      if (racePhase === 'racing') {
        resolveKartCollisions(karts, particles, (ev, data) => emitFx(ev, { kartId: data.kart?.id }), gameMode, track, battleArena);
        if (gameMode === 'race') {
          updateDrafting(karts, FIXED_DT, particles, (ev, data) => emitFx(ev, { kartId: data.kart?.id, strength: data.strength }));
        }
        items.step(karts, FIXED_DT, gameMode, battleArena);
      }

      const ranked = updateRankings();
      if (racePhase === 'racing') {
        if (gameMode === 'battle') {
          const activeList = karts.filter((k) => k.active);
          const alive = activeList.filter((k) => !k.eliminated);
          const humansAlive = alive.filter((k) => k.isHuman);
          const enoughPopped = activeList.length >= 2 ? (alive.length <= 1 || humansAlive.length === 0) : false;
          if (battleTimer <= 0 || enoughPopped) {
            racePhase = 'finished';
            sound.finish(ranked[0]?.id === network.playerId ? 1 : 2);
          }
        } else if (karts.filter((k) => k.active && k.isHuman).every((k) => k.finished)) {
          racePhase = 'finished';
        }
      }
      void ranked;
    }

    // Broadcast 20 Hz state snapshots to connected guests
    if (network.isMultiplayer) {
      snapshotAcc += dt;
      if (snapshotAcc >= 0.05) {
        snapshotAcc = 0;
        const boxList = gameMode === 'battle' ? battleArena.itemBoxes : scenery.itemBoxes;
        const coinList = gameMode === 'battle' ? battleArena.coins : scenery.coins;
        network.broadcast({
          type: 'state',
          mode: gameMode,
          fillWithAi,
          maxHumanPlayers,
          phase: racePhase,
          cd: +countdownVal.toFixed(2),
          rt: +raceTime.toFixed(2),
          bt: +battleTimer.toFixed(1),
          karts: karts.map((k) => [
            +k.x.toFixed(4),
            +k.y.toFixed(4),
            +k.z.toFixed(4),
            +k.heading.toFixed(3),
            +k.speed.toFixed(3),
            k.lap,
            k.place,
            k.coins,
            k.item,
            k.trailingItem,
            +k.rouletteTimer.toFixed(2),
            (k.drifting ? 1 : 0) |
              ((k.driftTier & 3) << 1) |
              (k.boostTimer > 0 ? 8 : 0) |
              (k.starTimer > 0 ? 16 : 0) |
              (k.shrunkTimer > 0 ? 32 : 0) |
              (k.spinTimer > 0 ? 64 : 0) |
              (k.finished ? 128 : 0) |
              (k.blueTargeted ? 256 : 0) |
              (k.eliminated ? 512 : 0) |
              (k.active ? 1024 : 0),
            k.driftDir,
            k.balloons,
            k.hits,
          ]),
          items: items.getSnapshot(),
          boxes: boxList.map((b) => (b.active ? 1 : 0)),
          coins: coinList.map((c) => (c.active ? 1 : 0)),
        });
      }
    }
  } else {
    // Guest: send transformed input at ~30 Hz and interpolate kart transforms
    netSendAcc += dt;
    if (netSendAcc >= 0.033 || localCtrl.hopJustPressed || localCtrl.fireJustPressed || localCtrl.fireJustReleased) {
      netSendAcc = 0;
      network.sendToHost({
        type: 'input',
        steerMode: localCtrl.steerMode,
        sx: +(localCtrl.sx || 0).toFixed(3),
        tableDirX: +(localCtrl.tableDirX || 0).toFixed(3),
        tableDirZ: +(localCtrl.tableDirZ || 0).toFixed(3),
        gas: +localCtrl.gas.toFixed(2),
        brake: +localCtrl.brake.toFixed(2),
        drift: localCtrl.drift,
        hopJustPressed: localCtrl.hopJustPressed,
        fireHeld: localCtrl.fireHeld,
        fireJustPressed: localCtrl.fireJustPressed,
        fireJustReleased: localCtrl.fireJustReleased,
      });
    }

    for (let i = 0; i < karts.length; i++) {
      const k = karts[i];
      const tgt = guestKartTargets[i];
      k.x += (tgt.x - k.x) * Math.min(1, dt * 16);
      k.y += (tgt.y - k.y) * Math.min(1, dt * 16);
      k.z += (tgt.z - k.z) * Math.min(1, dt * 16);
      // Shortest angle lerp
      let diff = tgt.heading - k.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      k.heading += diff * Math.min(1, dt * 16);
    }
  }

  // Sync 3D visuals, scenery, particles, HUD, and audio
  if (gameMode === 'battle') battleArena.update(dt, elapsed);
  else scenery.update(dt, elapsed);
  particles.update(dt);
  for (let i = 0; i < karts.length; i++) {
    syncKartVisual(kartVisuals[i], karts[i], activeCam, elapsed, dt, gameMode);
  }

  const localKart = karts.find((k) => k.id === network.playerId) || karts[0];
  const rankedKarts = updateRankings();
  hud3d.update({
    gameMode,
    battleTimer,
    mapScale,
    racePhase,
    countdownVal,
    localKart,
    rankedKarts,
    steerMode,
    sideLabel: tableOrientation.getActiveBasis().label,
    placementMode,
    roomCode: network.roomCode,
    isMultiplayer: network.isMultiplayer,
    fillWithAi,
    maxHumanPlayers,
    totalLaps: TOTAL_LAPS,
  });

  sound.updateContinuous({
    speedNorm: Math.min(1, Math.abs(localKart.speed) / 0.28),
    drifting: localKart.drifting,
    driftTier: localKart.driftTier,
    boosting: localKart.boostTimer > 0 || localKart.starTimer > 0,
    active: racePhase === 'racing',
  });

  renderer.render(scene, camera);
});

// Expose tiny debug handle for automated verification
window.__TABLEKART__ = {
  get state() {
    return {
      gameMode,
      fillWithAi,
      maxHumanPlayers,
      mapScale: +mapScale.toFixed(2),
      battleTimer: +battleTimer.toFixed(1),
      racePhase,
      countdownVal,
      steerMode,
      activeSide: tableOrientation.activeSide,
      sideLabel: tableOrientation.getActiveBasis().label,
      entityCount: items.entities.length,
      activeKartCount: karts.filter((k) => k.active).length,
      karts: karts.filter((k) => k.active).map((k) => ({
        id: k.id,
        x: +k.x.toFixed(3),
        y: +k.y.toFixed(3),
        z: +k.z.toFixed(3),
        heading: +k.heading.toFixed(3),
        speed: +k.speed.toFixed(3),
        trackT: +k.trackT.toFixed(3),
        lap: k.lap,
        place: k.place,
        coins: k.coins,
        balloons: k.balloons,
        hits: k.hits,
        item: k.item,
        drifting: k.drifting,
        driftTier: k.driftTier,
      })),
    };
  },
  startRace: () => startRace(true),
  setMode: (m) => setGameMode(m, true),
  setScale: setMapScale,
  setSteerMode,
  orbitToAngle: (angleRad, dist = 0.94, height = 1.38) => {
    camera.position.set(Math.sin(angleRad) * dist, height, Math.cos(angleRad) * dist);
    controls.target.set(0, 0.78, 0);
    controls.update();
  },
  giveItem: (itemType) => {
    const k = karts.find((r) => r.id === network.playerId) || karts[0];
    k.rouletteTimer = 0;
    k.item = itemType;
  },
};
