import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { TABLE_W, TABLE_D, RACERS, TOTAL_LAPS, BATTLE_DURATION } from './config.js';
import { preloadAllAssets } from './assets.js';
import { TrackModel } from './track.js';
import { SceneryManager } from './scenery.js';
import { BattleArena } from './battleArena.js';
import { TableOrientation } from './tableOrientation.js';
import { TableHandles } from './tableHandles.js';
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
let currentSession = null;
let placementCountdown = 0;

const tableOrientation = new TableOrientation(trackRoot, TABLE_W, TABLE_D, {
  onSideChange: () => {
    sound.sideAdapt();
  },
});
const tableHandles = new TableHandles(trackRoot, TABLE_W, TABLE_D);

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
      if (boxList[i].active && !act) {
        particles.burst(boxList[i].pos, 9, 0x38bdf8, { speed: 0.18, upward: 0.16, life: 0.34, scale: 0.72 });
      }
      boxList[i].active = act;
      boxList[i].mesh.visible = act;
    }
  }
  if (Array.isArray(snap.coins)) {
    for (let i = 0; i < snap.coins.length && i < coinList.length; i++) {
      const act = Boolean(snap.coins[i]);
      if (coinList[i].active && !act) {
        particles.burst(coinList[i].pos, 6, 0xfacc15, { speed: 0.14, upward: 0.14, life: 0.28, scale: 0.68 });
      }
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
// WebXR Hands, Controller Ray & Two-Handed Side Map Handles (RoboWar AR Style)
// ============================================================================
const raycaster = new THREE.Raycaster();
const tempMat = new THREE.Matrix4();
const mouseNdc = new THREE.Vector2();
const UP_AXIS = new THREE.Vector3(0, 1, 0);

const ctrl0 = renderer.xr.getController(0);
const ctrl1 = renderer.xr.getController(1);
const controllers = [ctrl0, ctrl1];
const ctrlConnected = [false, false];
const ctrlSqueezing = [false, false];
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

const hands = [];
const handGrabDots = [];
const handFist = [false, false];
const handPinch = [false, false];
for (let i = 0; i < 2; i++) {
  const hand = renderer.xr.getHand(i);
  scene.add(hand);
  hands.push(hand);

  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.009, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
  );
  dot.visible = false;
  scene.add(dot);
  handGrabDots.push(dot);
}

let twoHandGrab = null; // { mid0, prevMid, prevAng, accumAng, dist0, initPos, initRotY, initScale }
let twoFistHoldTime = 0;
let twoGripHoldTime = 0;

function updateHandGrabState(hand, idx) {
  const wrist = hand.joints?.['wrist'];
  const palm = hand.joints?.['middle-finger-metacarpal'] || wrist;
  const thumbTip = hand.joints?.['thumb-tip'];
  const idxTip = hand.joints?.['index-finger-tip'];
  const tips = [
    idxTip,
    hand.joints?.['middle-finger-tip'],
    hand.joints?.['ring-finger-tip'],
    hand.joints?.['pinky-finger-tip'],
  ];

  // Pinch detection
  let pinchPos = null;
  if (thumbTip && idxTip && thumbTip.visible && idxTip.visible) {
    const pinchDist = thumbTip.position.distanceTo(idxTip.position);
    if (!handPinch[idx] && pinchDist < 0.036) handPinch[idx] = true;
    else if (handPinch[idx] && pinchDist > 0.048) handPinch[idx] = false;
    pinchPos = thumbTip.position.clone().add(idxTip.position).multiplyScalar(0.5);
  } else {
    handPinch[idx] = false;
  }

  // Fist detection (RoboWarMR curl thresholds)
  if (palm && palm.visible) {
    let sumD = 0;
    let maxD = 0;
    let count = 0;
    for (const t of tips) {
      if (t && t.visible) {
        const d = palm.position.distanceTo(t.position);
        sumD += d;
        if (d > maxD) maxD = d;
        count++;
      }
    }
    if (count >= 4) {
      const avgD = sumD / count;
      if (!handFist[idx] && maxD < 0.068 && avgD < 0.058) handFist[idx] = true;
      else if (handFist[idx] && avgD > 0.088) handFist[idx] = false;
    } else {
      handFist[idx] = false;
    }
  } else {
    handFist[idx] = false;
  }

  const pos = handPinch[idx] && pinchPos ? pinchPos : (palm && palm.visible ? palm.position.clone() : null);
  return {
    visible: Boolean(pos),
    grabbing: Boolean(pos && (handFist[idx] || handPinch[idx])),
    isFist: Boolean(pos && handFist[idx]),
    pos,
  };
}

function updateTwoHandMapGrab(dt, hoveredSides) {
  const h0 = updateHandGrabState(hands[0], 0);
  const h1 = updateHandGrabState(hands[1], 1);

  // Also check live controller grip button state as fallback alongside squeezestart/end events
  const gpSqueeze = [false, false];
  if (currentSession && currentSession.inputSources) {
    for (const src of currentSession.inputSources) {
      const gp = src.gamepad;
      if (!gp || !gp.buttons?.[1]) continue;
      const pressed = (gp.buttons[1].value || 0) > 0.45 || gp.buttons[1].pressed;
      if (src.handedness === 'left') gpSqueeze[0] = pressed;
      else if (src.handedness === 'right') gpSqueeze[1] = pressed;
    }
  }

  const ctrlPos0 = new THREE.Vector3();
  const ctrlPos1 = new THREE.Vector3();
  const hasCtrl0 = ctrlConnected[0] && controllers[0].visible && !h0.visible;
  const hasCtrl1 = ctrlConnected[1] && controllers[1].visible && !h1.visible;
  if (hasCtrl0) controllers[0].getWorldPosition(ctrlPos0);
  if (hasCtrl1) controllers[1].getWorldPosition(ctrlPos1);

  // Hover highlights near side handles
  if (h0.pos) {
    const near = tableHandles.findNearestHandle(h0.pos, 0.26);
    if (near) hoveredSides.add(near.side);
  } else if (hasCtrl0) {
    const near = tableHandles.findNearestHandle(ctrlPos0, 0.30);
    if (near) hoveredSides.add(near.side);
  }
  if (h1.pos) {
    const near = tableHandles.findNearestHandle(h1.pos, 0.26);
    if (near) hoveredSides.add(near.side);
  } else if (hasCtrl1) {
    const near = tableHandles.findNearestHandle(ctrlPos1, 0.30);
    if (near) hoveredSides.add(near.side);
  }

  // Hand grab activation: instant when both hands are near side handles, or 0.22s hold for two fists anywhere
  const bothHandsGrab = Boolean(h0.grabbing && h1.grabbing);
  const handsNearHandles = Boolean(
    bothHandsGrab &&
    tableHandles.findNearestHandle(h0.pos, 0.26) &&
    tableHandles.findNearestHandle(h1.pos, 0.26)
  );
  const bothFists = Boolean(h0.isFist && h1.isFist);
  if (bothFists) twoFistHoldTime += dt;
  else twoFistHoldTime = 0;

  // Controller two-grip activation: instant when both controllers near handles, or 0.18s hold
  const sq0 = ctrlSqueezing[0] || gpSqueeze[0];
  const sq1 = ctrlSqueezing[1] || gpSqueeze[1];
  const bothGrips = Boolean(sq0 && sq1 && hasCtrl0 && hasCtrl1);
  const gripsNearHandles = Boolean(
    bothGrips &&
    tableHandles.findNearestHandle(ctrlPos0, 0.30) &&
    tableHandles.findNearestHandle(ctrlPos1, 0.30)
  );
  if (bothGrips) twoGripHoldTime += dt;
  else twoGripHoldTime = 0;

  const confirmedHands = handsNearHandles || (bothFists && twoFistHoldTime >= 0.22);
  const confirmedGrips = gripsNearHandles || (bothGrips && twoGripHoldTime >= 0.18);

  if (confirmedHands || confirmedGrips) {
    const p0 = confirmedHands ? h0.pos : ctrlPos0;
    const p1 = confirmedHands ? h1.pos : ctrlPos1;
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const rawAng = Math.atan2(p1.z - p0.z, p1.x - p0.x);
    const dist = Math.hypot(p1.x - p0.x, p1.z - p0.z);

    if (!twoHandGrab && dist >= 0.14) {
      twoHandGrab = {
        mid0: mid.clone(),
        prevMid: mid.clone(),
        prevAng: rawAng,
        accumAng: 0,
        dist0: Math.max(0.14, dist),
        initPos: trackRoot.position.clone(),
        initRotY: trackRoot.rotation.y,
        initScale: mapScale,
      };
      sound.uiClick();
    } else if (twoHandGrab) {
      // Reject extreme single-frame tracking glitch spikes (>25cm jump)
      if (mid.distanceTo(twoHandGrab.prevMid) < 0.25) {
        twoHandGrab.prevMid.copy(mid);
        const rawStep = Math.atan2(
          Math.sin(rawAng - twoHandGrab.prevAng),
          Math.cos(rawAng - twoHandGrab.prevAng)
        );
        const step = THREE.MathUtils.clamp(rawStep, -0.25, 0.25);
        twoHandGrab.accumAng += step;
        twoHandGrab.prevAng = rawAng;

        // Apply 3.5cm scale deadzone so casual moving/rotating doesn't jitter scale
        const distDelta = dist - twoHandGrab.dist0;
        let targetScale = twoHandGrab.initScale;
        if (Math.abs(distDelta) > 0.035) {
          const effDist = twoHandGrab.dist0 + (distDelta - Math.sign(distDelta) * 0.035);
          targetScale = THREE.MathUtils.clamp(
            twoHandGrab.initScale * (effDist / twoHandGrab.dist0),
            0.45,
            2.0
          );
        }

        const scaleRatio = targetScale / (twoHandGrab.initScale || 1);
        const offset = twoHandGrab.initPos.clone().sub(twoHandGrab.mid0).multiplyScalar(scaleRatio);
        offset.applyAxisAngle(UP_AXIS, -twoHandGrab.accumAng);
        const targetPos = mid.clone().add(offset);
        targetPos.y = Math.max(0.25, targetPos.y);
        const targetRotY = twoHandGrab.initRotY - twoHandGrab.accumAng;

        const alpha = Math.min(1, dt * 14);
        trackRoot.position.lerp(targetPos, alpha);
        const rotDelta = Math.atan2(
          Math.sin(targetRotY - trackRoot.rotation.y),
          Math.cos(targetRotY - trackRoot.rotation.y)
        );
        trackRoot.rotation.y += rotDelta * alpha;
        setMapScale(mapScale + (targetScale - mapScale) * alpha);
      }
    }
  } else if (twoHandGrab) {
    twoHandGrab = null;
  }

  // Subtle hand grab indicator dots
  for (let i = 0; i < 2; i++) {
    const hs = i === 0 ? h0 : h1;
    const dot = handGrabDots[i];
    if (hs.pos && (twoHandGrab || hs.grabbing || hoveredSides.size > 0)) {
      dot.visible = true;
      dot.position.copy(hs.pos);
      dot.material.color.setHex(twoHandGrab ? 0xfbbf24 : 0x38bdf8);
      dot.scale.setScalar(twoHandGrab ? 1.3 : 1.0);
    } else {
      dot.visible = false;
    }
  }
}

controllers.forEach((ctrl, idx) => {
  ctrl.addEventListener('connected', () => { ctrlConnected[idx] = true; });
  ctrl.addEventListener('disconnected', () => {
    ctrlConnected[idx] = false;
    ctrlSqueezing[idx] = false;
  });
  ctrl.addEventListener('squeezestart', () => { ctrlSqueezing[idx] = true; });
  ctrl.addEventListener('squeezeend', () => { ctrlSqueezing[idx] = false; });
  ctrl.addEventListener('selectstart', () => {
    if (!renderer.xr.isPresenting || twoHandGrab) return;
    tempMat.identity().extractRotation(ctrl.matrixWorld);
    raycaster.ray.origin.setFromMatrixPosition(ctrl.matrixWorld);
    raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMat);
    const hitBtn = hud3d.hitTestRay(raycaster);
    if (hitBtn) handleHudAction(hitBtn);
  });
});

// Desktop drag-handle manipulation (Left-drag = move, Shift+drag = rotate & scale, Alt+drag = height)
let desktopHandleDrag = null;
let desktopHoverSide = null;
const _dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _dragHit = new THREE.Vector3();

function getHandlePlaneY() {
  return trackRoot.position.y + 0.016 * mapScale;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  sound.unlock();
  if (e.button !== 0 || renderer.xr.isPresenting) return;
  mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouseNdc, camera);
  const hitBtn = hud3d.hitTestRay(raycaster);
  if (hitBtn) {
    handleHudAction(hitBtn);
    return;
  }

  const hHit = tableHandles.hitTestRay(raycaster);
  if (hHit) {
    _dragPlane.constant = -getHandlePlaneY();
    const planeHit = raycaster.ray.intersectPlane(_dragPlane, _dragHit);
    desktopHandleDrag = {
      side: hHit.side,
      mode: e.altKey ? 'height' : (e.shiftKey ? 'rotateScale' : 'move'),
      startClientX: e.clientX,
      startClientY: e.clientY,
      startHitWorld: (planeHit ? planeHit : hHit.point).clone(),
      startPos: trackRoot.position.clone(),
      startRotY: trackRoot.rotation.y,
      startScale: mapScale,
    };
    desktopHoverSide = hHit.side;
    renderer.domElement.style.cursor = 'grabbing';
    sound.uiClick();
  }
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (renderer.xr.isPresenting) return;
  mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouseNdc, camera);

  if (desktopHandleDrag) {
    if (desktopHandleDrag.mode === 'move') {
      _dragPlane.constant = -(desktopHandleDrag.startPos.y + 0.016 * desktopHandleDrag.startScale);
      if (raycaster.ray.intersectPlane(_dragPlane, _dragHit)) {
        trackRoot.position.x = desktopHandleDrag.startPos.x + (_dragHit.x - desktopHandleDrag.startHitWorld.x);
        trackRoot.position.z = desktopHandleDrag.startPos.z + (_dragHit.z - desktopHandleDrag.startHitWorld.z);
      }
    } else if (desktopHandleDrag.mode === 'rotateScale') {
      const dx = e.clientX - desktopHandleDrag.startClientX;
      const dy = e.clientY - desktopHandleDrag.startClientY;
      trackRoot.rotation.y = desktopHandleDrag.startRotY + dx * 0.008;
      setMapScale(desktopHandleDrag.startScale * (1 - dy * 0.0035));
    } else if (desktopHandleDrag.mode === 'height') {
      const dy = e.clientY - desktopHandleDrag.startClientY;
      trackRoot.position.y = Math.max(0.25, desktopHandleDrag.startPos.y - dy * 0.003);
    }
    desktopHoverSide = desktopHandleDrag.side;
    renderer.domElement.style.cursor = 'grabbing';
    return;
  }

  const hitBtn = hud3d.hitTestRay(raycaster);
  hud3d.setHoverId(hitBtn);
  if (hitBtn) {
    desktopHoverSide = null;
    renderer.domElement.style.cursor = 'pointer';
    return;
  }
  const hHit = tableHandles.hitTestRay(raycaster);
  desktopHoverSide = hHit ? hHit.side : null;
  renderer.domElement.style.cursor = hHit ? 'grab' : '';
});

function endDesktopHandleDrag() {
  if (!desktopHandleDrag) return;
  desktopHandleDrag = null;
  renderer.domElement.style.cursor = desktopHoverSide != null ? 'grab' : '';
}
window.addEventListener('pointerup', endDesktopHandleDrag);
window.addEventListener('pointercancel', endDesktopHandleDrag);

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
  const xrHoveredSides = new Set();

  if (renderer.xr.isPresenting) {
    if (placementCountdown > 0) {
      placementCountdown--;
      if (placementCountdown === 0) placeTrackInFrontOfUser(activeCam);
    }
    updateTwoHandMapGrab(dt, xrHoveredSides);

    // Show controller lasers when pointing toward HUD
    let xrHover = null;
    for (const [ctrl, laser] of [[ctrl0, laser0], [ctrl1, laser1]]) {
      laser.visible = !twoHandGrab;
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
    handGrabDots[0].visible = false;
    handGrabDots[1].visible = false;
    twoHandGrab = null;
    controls.update();
  }

  if (desktopHoverSide != null) xrHoveredSides.add(desktopHoverSide);
  const isGrabbingTable = Boolean(twoHandGrab || desktopHandleDrag);
  tableHandles.setVisualState(xrHoveredSides, isGrabbingTable);

  // Update Walk-Around Glowing Edge Bar & opposite HUD anchor (locked while rotating/moving table)
  tableOrientation.update(activeCam, dt, elapsed, isGrabbingTable);
  hud3d.syncTransform(tableOrientation.getHudAnchor());

  // Sample unified input
  const rawIn = input.sample(currentSession, steerMode);
  if (rawIn.steerModeToggled) setSteerMode(steerMode === 'table' ? 'kart' : 'table');
  if (rawIn.restartPressed) handleHudAction('race_action');

  const localCtrl = isGrabbingTable
    ? { steerMode, sx: 0, sy: 0, gas: 0, brake: 0, drift: false, fireHeld: false }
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
  if (gameMode === 'battle') battleArena.update(dt, elapsed, network.isHost);
  else scenery.update(dt, elapsed, network.isHost);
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
    isGrabbingTable,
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
      handlesCount: tableHandles.handles.length,
      tablePose: {
        x: +trackRoot.position.x.toFixed(3),
        y: +trackRoot.position.y.toFixed(3),
        z: +trackRoot.position.z.toFixed(3),
        rotY: +trackRoot.rotation.y.toFixed(3),
        scale: +mapScale.toFixed(3),
      },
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
