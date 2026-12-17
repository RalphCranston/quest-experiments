import * as THREE from 'three';
import { loadAllAssets } from './assets.js';
import { sound } from './audio.js';
import { WoodParticleManager } from './woodParticles.js';
import { WoodenStage, TRACK_LANES } from './woodenStage.js';
import { WoodenCounter } from './woodenCounter.js';
import { Scoreboard } from './scoreboard.js';
import { VintagePistol } from './pistol.js';
import {
  WoodenDeer,
  WoodenSquirrel,
  WoodenRabbit,
  WoodenIbex,
  WoodenMarmot,
  WoodenHawk,
  WoodenBoar,
  WoodenMonkey,
  WoodenSnake,
  WoodenFrog,
  WoodenSnowHare,
  WoodenButterfly,
  WoodenShark,
  WoodenDolphin,
  WoodenCrab,
  WoodenEel,
  WoodenBarracuda,
  WoodenJellyfish,
  WoodenAnglerfish,
} from './woodenTargets.js';
import { BonusWeatherSystem } from './bonusWeather.js';
import {
  WoodenBear,
  WoodenYeti,
  WoodenGorilla,
  WoodenKraken,
  BearMaulScare,
} from './woodenBear.js';
import { NetworkManager, PLAYER_CONFIGS } from './network.js';
import { GameMenu } from './gameMenu.js';
import {
  sanitizePlayerName,
  loadSavedPlayerName,
  savePlayerName,
  loadLeaderboard,
  recordMatchScores,
  mergeLeaderboard,
} from './leaderboard.js';

const statusEl = document.getElementById('status');
const btnVR = document.getElementById('btn-vr');
const btnAR = document.getElementById('btn-ar');
const crosshairEl = document.getElementById('crosshair');

const playerNameInput = document.getElementById('player-name-input');
const hudLeaderboardEl = document.getElementById('hud-leaderboard');
const btnOpenMenu = document.getElementById('btn-open-menu');
const menuModal = document.getElementById('menu-modal');
const btnMenuClose = document.getElementById('btn-menu-close');
const menuNameInput = document.getElementById('menu-name-input');
const btnMenuSaveName = document.getElementById('btn-menu-save-name');
const btnMenuResume = document.getElementById('btn-menu-resume');
const btnMenuPause = document.getElementById('btn-menu-pause');
const btnMenuRestart = document.getElementById('btn-menu-restart');
const menuBiomeBtns = Array.from(document.querySelectorAll('.menu-biome-btn'));
const btnMenuAmbience = document.getElementById('btn-menu-ambience');
const menuLeaderboardEl = document.getElementById('menu-leaderboard');

const btnBiomeForest = document.getElementById('btn-biome-forest');
const btnBiomeMountain = document.getElementById('btn-biome-mountain');
const btnBiomeJungle = document.getElementById('btn-biome-jungle');
const btnBiomeUnderwater = document.getElementById('btn-biome-underwater');

const btnSolo = document.getElementById('btn-solo');
const btnHost = document.getElementById('btn-host');
const btnJoin = document.getElementById('btn-join');
const joinContainer = document.getElementById('join-container');
const roomInput = document.getElementById('room-input');
const btnConnect = document.getElementById('btn-connect');
const roomBanner = document.getElementById('room-banner');
const roomCodeVal = document.getElementById('room-code-val');
const roomRole = document.getElementById('room-role');
const slotP1 = document.getElementById('slot-p1');
const slotP2 = document.getElementById('slot-p2');
const slotP3 = document.getElementById('slot-p3');

// --- Scene, Camera, Renderer (PCFSoftShadowMap + lantern mood) ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x140e09);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.55, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.xr.enabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const playerRig = new THREE.Group();
playerRig.position.set(0, 0, 0);
playerRig.add(camera);
scene.add(playerRig);

// --- Lantern-Lit Indoor Hall Lighting (1 shadow-casting key + 2 warm fill lights) ---
const hemiLight = new THREE.HemisphereLight(0xffe6bd, 0x2a1d14, 0.62);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffcf87, 1.35);
keyLight.position.set(3.5, 5.5, -3.0);
keyLight.target.position.set(0, 0.2, -10.5);
scene.add(keyLight);
scene.add(keyLight.target);

keyLight.castShadow = true;
keyLight.shadow.mapSize.width = 1024;
keyLight.shadow.mapSize.height = 1024;
keyLight.shadow.camera.near = 1.0;
keyLight.shadow.camera.far = 26.0;
keyLight.shadow.camera.left = -8.5;
keyLight.shadow.camera.right = 8.5;
keyLight.shadow.camera.top = 12.0;
keyLight.shadow.camera.bottom = -12.0;
keyLight.shadow.bias = -0.0008;

const warmFillNear = new THREE.PointLight(0xffb454, 1.2, 16, 1.4);
warmFillNear.position.set(-3.4, 4.8, -6.5);
scene.add(warmFillNear);

const warmFillFar = new THREE.PointLight(0xffb454, 1.4, 18, 1.3);
warmFillFar.position.set(3.4, 4.8, -14.5);
scene.add(warmFillFar);

// --- Networking ---
const network = new NetworkManager();
let playerScores = { 1: 0, 2: 0, 3: 0 };
let playerPops = { 1: 0, 2: 0, 3: 0 };
let playerNames = {
  1: loadSavedPlayerName('Player 1'),
  2: 'Player 2',
  3: 'Player 3',
};
let leaderboard = loadLeaderboard();
let isPaused = false;
let gameMenu = null;
let prevMenuBtnPressed = false;
let nextEntityId = 1;
const guestEntities = new Map();
const r2 = (v) => Math.round(v * 100) * 0.01;
const r3 = (v) => Math.round(v * 1000) * 0.001;
let syncSeq = 0;
let lastGuestSyncSeq = 0;
let lastStateSig = '';
const recentlyKilledGuestIds = new Map();
const recentlyEscaped = new Map();

function broadcastStateIfNeeded(force = false) {
  if (!network.isHost || !network.isMultiplayer) return;
  const tSec = Math.ceil(roundTimer);
  const apKey = network.activePlayers.join(',');
  const nameKey = `${playerNames[1]}|${playerNames[2]}|${playerNames[3]}`;
  const sig = `${gameState}|${currentBiome}|${tSec}|${isPaused ? 1 : 0}|${apKey}|${nameKey}|${playerScores[1] || 0},${playerScores[2] || 0},${playerScores[3] || 0}|${playerPops[1] || 0},${playerPops[2] || 0},${playerPops[3] || 0}`;
  if (!force && sig === lastStateSig) return;
  lastStateSig = sig;
  network.broadcast({
    type: 'state',
    gameState,
    biome: currentBiome,
    roundTimer,
    isPaused,
    playerNames,
    scores: playerScores,
    pops: playerPops,
    activePlayers: network.activePlayers,
    roundHeader: scoreboard?.round,
    statusText: scoreboard?.statusText,
    statusColor: scoreboard?.statusColor,
  });
}

function createRemoteAvatar(playerId) {
  const cfg = PLAYER_CONFIGS[playerId];
  const group = new THREE.Group();
  scene.add(group);
  group.visible = false;

  const headGroup = new THREE.Group();
  headGroup.position.set(cfg.laneX, 1.55, 0);
  group.add(headGroup);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.095, 0.12),
    new THREE.MeshPhongMaterial({ color: 0x1c1917, shininess: 40 })
  );
  headGroup.add(visor);

  const pistolGroup = new THREE.Group();
  pistolGroup.position.set(cfg.laneX + 0.18, 1.4, -0.38);
  group.add(pistolGroup);

  const pistolMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.065, 0.22),
    new THREE.MeshPhongMaterial({ color: cfg.colorHex, shininess: 60 })
  );
  pistolGroup.add(pistolMesh);

  const targetHeadPos = new THREE.Vector3(cfg.laneX, 1.55, 0);
  const targetHeadRot = new THREE.Quaternion();
  const targetPistolPos = new THREE.Vector3(cfg.laneX + 0.18, 1.4, -0.38);
  const targetPistolRot = new THREE.Quaternion();

  return {
    group,
    updatePose(pose) {
      if (pose.cameraPos) targetHeadPos.fromArray(pose.cameraPos);
      if (pose.cameraRot) targetHeadRot.fromArray(pose.cameraRot);
      if (pose.pistolPos) targetPistolPos.fromArray(pose.pistolPos);
      if (pose.pistolRot) targetPistolRot.fromArray(pose.pistolRot);
    },
    tick() {
      if (!group.visible) return;
      headGroup.position.lerp(targetHeadPos, 0.45);
      headGroup.quaternion.slerp(targetHeadRot, 0.45);
      pistolGroup.position.lerp(targetPistolPos, 0.45);
      pistolGroup.quaternion.slerp(targetPistolRot, 0.45);
    },
    setVisible(vis) {
      group.visible = vis;
    },
  };
}

const remoteAvatars = new Map([
  [1, createRemoteAvatar(1)],
  [2, createRemoteAvatar(2)],
  [3, createRemoteAvatar(3)],
]);

function updatePlayerRigLane(playerId) {
  const cfg = PLAYER_CONFIGS[playerId] || PLAYER_CONFIGS[1];
  playerRig.position.set(cfg.laneX, 0, 0);
  if (pistol) pistol.setPlayerColor(cfg.colorHex);

  remoteAvatars.forEach((avatar, pid) => {
    const isConnected = network.activePlayers.includes(pid);
    avatar.setVisible(isConnected && pid !== network.playerId && network.isMultiplayer);
  });
}

// --- Game State & Multi-Biome Progression ---
// States: 'IDLE' | 'ROUND_1' | 'BOSS_1' | 'BONUS_1' | 'BETWEEN_ROUNDS_1' |
//         'ROUND_2' | 'BOSS_2' | 'BONUS_2' | 'BETWEEN_ROUNDS_2' |
//         'ROUND_3' | 'BOSS_3' | 'BONUS_3' | 'MATCH_COMPLETE'
let gameState = 'IDLE';
let selectedStartBiome = 'temperate';
let currentBiome = 'temperate';
let activeBossKind = 'bear';
let roundTimer = 60.0;
let lastTickSecond = -1;
let pendingTransitionTimeout = null;
let goldenSpawnedThisRound = false;
let goldenSpawnThreshold = 30.0;

const targets = [];
let activeBosses = [];

let stage = null;
let counter = null;
let scoreboard = null;
let pistol = null;
let particles = null;
let bearMaulScare = null;
let bonusWeather = null;

let isTriggerHeld = false;
let autoFireTimer = 0;
const UZI_FIRE_INTERVAL = 0.085;

function syncBonusModePresentation(state) {
  const isBonus =
    state === 'BONUS_1' || state === 'BONUS_2' || state === 'BONUS_3' || state === 'BONUS_4';
  if (!isBonus) {
    isTriggerHeld = false;
    if (pistol) pistol.setWeaponMode('pistol');
    if (bonusWeather) bonusWeather.setMode('none');
    if (stage) stage.setCoralBioluminescent(false);
    sound.stopWeatherAudio();
    applyBiomePresentation(currentBiome);
    return;
  }

  const weatherMode =
    state === 'BONUS_1'
      ? 'storm'
      : state === 'BONUS_2'
        ? 'blizzard'
        : state === 'BONUS_4'
          ? 'abyss'
          : 'sunsteam';
  if (bonusWeather) bonusWeather.setMode(weatherMode);
  if (stage) stage.setCoralBioluminescent(state === 'BONUS_4');
  sound.startWeatherAudio(weatherMode);
  if (pistol) pistol.setWeaponMode('uzi');
}

function getBossLaneX(playerId) {
  if (playerId === 2) return -2.7;
  if (playerId === 3) return 2.7;
  return 0.0;
}

function applyBiomePresentation(biome) {
  currentBiome =
    biome === 'mountain' || biome === 'jungle' || biome === 'underwater' ? biome : 'temperate';
  const isMtn = currentBiome === 'mountain';
  const isJungle = currentBiome === 'jungle';
  const isUnder = currentBiome === 'underwater';

  if (stage) stage.setBiome(currentBiome);
  sound.setBiomeAmbience(currentBiome);

  if (isUnder) {
    hemiLight.color.setHex(0x67e8f9);
    hemiLight.groundColor.setHex(0x083344);
    keyLight.color.setHex(0xa5f3fc);
    warmFillNear.color.setHex(0x2dd4bf);
    warmFillFar.color.setHex(0x38bdf8);
    scene.background.setHex(0x041d2c);
  } else if (isJungle) {
    hemiLight.color.setHex(0xd9f99d);
    hemiLight.groundColor.setHex(0x1a2e1a);
    keyLight.color.setHex(0xfde68a);
    warmFillNear.color.setHex(0xf59e0b);
    warmFillFar.color.setHex(0x6ee7b7);
    scene.background.setHex(0x0e1812);
  } else {
    hemiLight.color.setHex(isMtn ? 0xe0f2fe : 0xffe6bd);
    hemiLight.groundColor.setHex(isMtn ? 0x1e293b : 0x2a1d14);
    keyLight.color.setHex(isMtn ? 0xf8fafc : 0xffcf87);
    warmFillNear.color.setHex(isMtn ? 0xfdba74 : 0xffb454);
    warmFillFar.color.setHex(isMtn ? 0x93c5fd : 0xffb454);
    scene.background.setHex(isMtn ? 0x141b24 : 0x140e09);
  }
}

function pickPopupPosition(forCritter = false) {
  const spots = stage ? stage.getPopupSpots() : [];
  if (spots.length === 0) return { x: (Math.random() - 0.5) * 6.0, z: -8.2, yOffset: 0 };
  const spot = spots[Math.floor(Math.random() * spots.length)];
  const sideJitter = forCritter ? (Math.random() < 0.5 ? -0.68 : 0.68) : (Math.random() - 0.5) * 0.4;
  return {
    x: spot.x + sideJitter,
    z: spot.z,
    yOffset: forCritter ? 0.36 : 0.0,
  };
}

function spawnPrimaryAnimal(isMale = Math.random() < 0.65, isGolden = false) {
  const isMtn = currentBiome === 'mountain';
  const isJungle = currentBiome === 'jungle';
  const isUnder = currentBiome === 'underwater';
  const isPopup = !isGolden && Math.random() < (isUnder ? 0.25 : 0.35);

  let target;
  if (isUnder) {
    const UnderClass = isMale ? WoodenShark : WoodenDolphin;
    if (isPopup) {
      const spot = pickPopupPosition(false);
      target = new UnderClass({
        isGolden,
        mode: 'popup',
        position: new THREE.Vector3(spot.x, 0, spot.z),
        popupDuration: 3.6 + Math.random() * 1.4,
      });
    } else {
      const dirX = Math.random() < 0.5 ? 1 : -1;
      const laneZ = TRACK_LANES[Math.floor(Math.random() * TRACK_LANES.length)];
      target = new UnderClass({
        isGolden,
        mode: 'track',
        position: new THREE.Vector3(dirX > 0 ? -7.25 : 7.25, 0, laneZ),
        dirX,
      });
    }
  } else {
    const AnimalClass = isJungle ? WoodenBoar : isMtn ? WoodenIbex : WoodenDeer;
    const opts = isJungle || isMtn ? { isMale, isGolden } : { isBuck: isMale, isGolden };

    if (isPopup) {
      const spot = pickPopupPosition(false);
      target = new AnimalClass({
        ...opts,
        mode: 'popup',
        position: new THREE.Vector3(spot.x, 0, spot.z),
        popupDuration: 3.6 + Math.random() * 1.4,
      });
    } else {
      const dirX = Math.random() < 0.5 ? 1 : -1;
      const laneZ = TRACK_LANES[Math.floor(Math.random() * TRACK_LANES.length)];
      target = new AnimalClass({
        ...opts,
        mode: 'track',
        position: new THREE.Vector3(dirX > 0 ? -7.25 : 7.25, 0, laneZ),
        dirX,
      });
    }
  }

  target.networkId = nextEntityId++;
  scene.add(target.group);
  targets.push(target);
  return target;
}

function spawnGoldenAnimal(forceSpecies = null) {
  const pool =
    currentBiome === 'underwater'
      ? ['shark', 'crab', 'eel', 'barracuda']
      : currentBiome === 'jungle'
        ? ['boar_male', 'monkey', 'snake']
        : currentBiome === 'mountain'
          ? ['ibex_male', 'hawk', 'marmot']
          : ['buck', 'squirrel', 'rabbit'];
  const species =
    forceSpecies && pool.includes(forceSpecies)
      ? forceSpecies
      : pool[Math.floor(Math.random() * pool.length)];

  const dirX = Math.random() < 0.5 ? 1 : -1;
  const laneZ = TRACK_LANES[Math.floor(Math.random() * TRACK_LANES.length)];
  const trackPos = new THREE.Vector3(dirX > 0 ? -7.25 : 7.25, 0, laneZ);

  let target;
  let label = species.toUpperCase();
  if (species === 'buck') {
    target = new WoodenDeer({ isBuck: true, isGolden: true, mode: 'track', position: trackPos, dirX });
    label = 'BUCK';
  } else if (species === 'squirrel') {
    target = new WoodenSquirrel({ isGolden: true, mode: 'track', position: trackPos, dirX });
    label = 'SQUIRREL';
  } else if (species === 'rabbit') {
    target = new WoodenRabbit({ isGolden: true, mode: 'track', position: trackPos, dirX });
    label = 'RABBIT';
  } else if (species === 'ibex_male') {
    target = new WoodenIbex({ isMale: true, isGolden: true, mode: 'track', position: trackPos, dirX });
    label = 'IBEX';
  } else if (species === 'hawk') {
    target = new WoodenHawk({ isGolden: true, mode: 'wire', dirX });
    label = 'HAWK';
  } else if (species === 'marmot') {
    target = new WoodenMarmot({ isGolden: true, mode: 'track', position: trackPos, dirX });
    label = 'MARMOT';
  } else if (species === 'boar_male') {
    target = new WoodenBoar({ isMale: true, isGolden: true, mode: 'track', position: trackPos, dirX });
    label = 'BOAR';
  } else if (species === 'monkey') {
    target = new WoodenMonkey({ isGolden: true, mode: 'wire', dirX });
    label = 'MONKEY';
  } else if (species === 'shark') {
    target = new WoodenShark({ isGolden: true, mode: 'track', position: trackPos, dirX });
    label = 'SHARK';
  } else if (species === 'crab') {
    target = new WoodenCrab({ isGolden: true, mode: 'track', position: trackPos, dirX });
    label = 'CRAB';
  } else if (species === 'eel') {
    target = new WoodenEel({ isGolden: true, mode: 'track', position: trackPos, dirX });
    label = 'EEL';
  } else if (species === 'barracuda') {
    target = new WoodenBarracuda({ isGolden: true, mode: 'swim_surface', dirX });
    label = 'BARRACUDA';
  } else {
    target = new WoodenSnake({ isGolden: true, mode: 'track', position: trackPos, dirX });
    label = 'SNAKE';
  }

  target.networkId = nextEntityId++;
  scene.add(target.group);
  targets.push(target);
  return { target, label };
}

function spawnCritter(forceKind = null, preferPopup = false) {
  const isMtn = currentBiome === 'mountain';
  const isJungle = currentBiome === 'jungle';
  const isUnder = currentBiome === 'underwater';
  let chosenKind = forceKind;
  if (!chosenKind) {
    if (isUnder) {
      const r = Math.random();
      chosenKind = r < 0.34 ? 'crab' : r < 0.67 ? 'eel' : 'barracuda';
    } else if (isJungle) {
      chosenKind = Math.random() < 0.5 ? 'monkey' : 'snake';
    } else if (isMtn) {
      chosenKind = Math.random() < 0.5 ? 'hawk' : 'marmot';
    } else {
      chosenKind = Math.random() < 0.5 ? 'squirrel' : 'rabbit';
    }
  }

  let critter;
  if (chosenKind === 'hawk') {
    const dirX = Math.random() < 0.5 ? 1 : -1;
    critter = new WoodenHawk({ mode: 'wire', dirX });
  } else if (chosenKind === 'monkey') {
    const dirX = Math.random() < 0.5 ? 1 : -1;
    critter = new WoodenMonkey({ mode: 'wire', dirX });
  } else if (chosenKind === 'barracuda') {
    const dirX = Math.random() < 0.5 ? 1 : -1;
    critter = new WoodenBarracuda({ mode: 'swim_surface', dirX });
  } else if (chosenKind === 'crab' || chosenKind === 'eel') {
    const CritterClass = chosenKind === 'crab' ? WoodenCrab : WoodenEel;
    const isPopup = preferPopup || Math.random() < 0.55;
    if (isPopup) {
      const spot = pickPopupPosition(true);
      critter = new CritterClass({
        mode: 'popup',
        position: new THREE.Vector3(spot.x, 0, spot.z),
        popupDuration: 2.5 + Math.random() * 1.2,
        yOffset: 0.0,
      });
    } else {
      const dirX = Math.random() < 0.5 ? 1 : -1;
      const laneZ = TRACK_LANES[Math.floor(Math.random() * 3)];
      critter = new CritterClass({
        mode: 'track',
        position: new THREE.Vector3(dirX > 0 ? -7.25 : 7.25, 0, laneZ),
        dirX,
      });
    }
  } else if (chosenKind === 'snake') {
    const isPopup = preferPopup || Math.random() < 0.65;
    if (isPopup) {
      const spot = pickPopupPosition(true);
      critter = new WoodenSnake({
        mode: 'popup',
        position: new THREE.Vector3(spot.x, 0, spot.z),
        popupDuration: 2.5 + Math.random() * 1.2,
        yOffset: spot.yOffset,
      });
    } else {
      const dirX = Math.random() < 0.5 ? 1 : -1;
      const laneZ = TRACK_LANES[Math.floor(Math.random() * 3)];
      critter = new WoodenSnake({
        mode: 'track',
        position: new THREE.Vector3(dirX > 0 ? -7.25 : 7.25, 0, laneZ),
        dirX,
      });
    }
  } else if (chosenKind === 'marmot') {
    const isPopup = preferPopup || Math.random() < 0.65;
    if (isPopup) {
      const spot = pickPopupPosition(true);
      critter = new WoodenMarmot({
        mode: 'popup',
        position: new THREE.Vector3(spot.x, 0, spot.z),
        popupDuration: 2.5 + Math.random() * 1.2,
        yOffset: spot.yOffset,
      });
    } else {
      const dirX = Math.random() < 0.5 ? 1 : -1;
      const laneZ = TRACK_LANES[Math.floor(Math.random() * 3)];
      critter = new WoodenMarmot({
        mode: 'track',
        position: new THREE.Vector3(dirX > 0 ? -7.25 : 7.25, 0, laneZ),
        dirX,
      });
    }
  } else {
    const CritterClass = chosenKind === 'squirrel' ? WoodenSquirrel : WoodenRabbit;
    const isPopup = preferPopup || Math.random() < 0.45;
    if (isPopup) {
      const spot = pickPopupPosition(true);
      critter = new CritterClass({
        mode: 'popup',
        position: new THREE.Vector3(spot.x, 0, spot.z),
        popupDuration: 2.4 + Math.random() * 1.2,
        yOffset: spot.yOffset,
      });
    } else {
      const dirX = Math.random() < 0.5 ? 1 : -1;
      const laneZ = TRACK_LANES[Math.floor(Math.random() * 3)];
      critter = new CritterClass({
        mode: 'track',
        position: new THREE.Vector3(dirX > 0 ? -7.25 : 7.25, 0, laneZ),
        dirX,
      });
    }
  }

  critter.networkId = nextEntityId++;
  scene.add(critter.group);
  targets.push(critter);
  return critter;
}

function spawnBonusSwarmTarget(bonusNumber = 1, forceKind = null) {
  let target;
  if (bonusNumber === 1) target = new WoodenFrog();
  else if (bonusNumber === 2) target = new WoodenSnowHare();
  else if (bonusNumber === 4) {
    const useJelly = forceKind ? forceKind === 'jellyfish' : Math.random() < 0.56;
    target = useJelly ? new WoodenJellyfish() : new WoodenAnglerfish();
  } else target = new WoodenButterfly();

  target.networkId = nextEntityId++;
  scene.add(target.group);
  targets.push(target);
  return target;
}

function broadcastSyncSnapshot() {
  if (!network.isHost || !network.isMultiplayer) return;
  const entitySnapshots = targets.map((a) => ({
    id: a.networkId,
    k: a.kind,
    b: a.isBuck ? 1 : 0,
    g: a.isGolden ? 1 : 0,
    ap: a.assignedPlayerId,
    lx: a.laneCenterX !== undefined ? r2(a.laneCenterX) : undefined,
    m: a.mode,
    x: r3(a.group.position.x),
    y: r3(a.group.position.y),
    z: r3(a.group.position.z),
    fx: a.flipGroup ? (a.flipGroup.scale.x < 0 ? -1 : 1) : a.dirX < 0 ? -1 : 1,
    hx: a.hingePivot ? r3(a.hingePivot.rotation.x) : 0,
    rz: a.hingePivot ? r3(a.hingePivot.rotation.z) : 0,
    ry: a.hingePivot ? r3(a.hingePivot.rotation.y) : 0,
    yo: a.hingePivot ? r2(a.hingePivot.position.y) : 0,
    hp: a.hp,
    mhp: a.maxHp,
    bm: a.getBulbMask ? a.getBulbMask() : undefined,
    f: a.isFalling ? 1 : 0,
    fa: a.fallAngle ? r3(a.fallAngle) : 0,
  }));
  network.broadcast({ type: 'sync', seq: ++syncSeq, entities: entitySnapshots }, { dropIfCongested: true });
}

function clearAllTargets() {
  if (pendingTransitionTimeout !== null) {
    clearTimeout(pendingTransitionTimeout);
    pendingTransitionTimeout = null;
  }
  for (let i = targets.length - 1; i >= 0; i--) {
    targets[i].destroy(scene);
  }
  targets.length = 0;
  guestEntities.clear();
  recentlyEscaped.clear();
  activeBosses = [];
}

function populateIdlePreview() {
  clearAllTargets();
  spawnPrimaryAnimal(true);
  spawnPrimaryAnimal(false);
  if (currentBiome === 'underwater') {
    spawnCritter('barracuda');
    spawnCritter('crab', false);
    spawnCritter('eel', true);
  } else if (currentBiome === 'jungle') {
    spawnCritter('monkey');
    spawnCritter('snake', true);
  } else if (currentBiome === 'mountain') {
    spawnCritter('hawk');
    spawnCritter('marmot', true);
  } else {
    spawnCritter('rabbit', true);
    spawnCritter('squirrel', false);
  }
}

function selectStartBiome(biome) {
  selectedStartBiome =
    biome === 'mountain' || biome === 'jungle' || biome === 'underwater' ? biome : 'temperate';
  if (btnBiomeForest) btnBiomeForest.classList.toggle('active', selectedStartBiome === 'temperate');
  if (btnBiomeMountain) btnBiomeMountain.classList.toggle('active', selectedStartBiome === 'mountain');
  if (btnBiomeJungle) btnBiomeJungle.classList.toggle('active', selectedStartBiome === 'jungle');
  if (btnBiomeUnderwater)
    btnBiomeUnderwater.classList.toggle('active', selectedStartBiome === 'underwater');

  if (gameState === 'IDLE' || gameState === 'MATCH_COMPLETE') {
    if (scoreboard) scoreboard.hideFinalResults();
    applyBiomePresentation(selectedStartBiome);
    if (network.isHost) {
      populateIdlePreview();
      if (scoreboard) {
        const hdr =
          selectedStartBiome === 'underwater'
            ? 'UNDERWATER REEF HALL'
            : selectedStartBiome === 'jungle'
              ? 'TROPICAL JUNGLE HALL'
              : selectedStartBiome === 'mountain'
                ? 'SNOWY MOUNTAINS HALL'
                : 'TEMPERATE FOREST HALL';
        scoreboard.setData({
          round: hdr,
          statusText: 'SHOOT WOODEN BULLSEYE TO START!',
          statusColor: '#f5d08a',
        });
      }
    }
  }
}

// --- Match Progression ---
function isDesktopMenuOpen() {
  return Boolean(menuModal && menuModal.classList.contains('open'));
}

function openDesktopMenuModal() {
  if (!menuModal) return;
  menuModal.classList.add('open');
  isTriggerHeld = false;
  syncMenuAndHudState();
}

function closeDesktopMenuModal() {
  if (!menuModal) return;
  menuModal.classList.remove('open');
}

function renderLeaderboardLists() {
  const fillList = (el, maxRows) => {
    if (!el) return;
    el.innerHTML = '';
    const slice = Array.isArray(leaderboard) ? leaderboard.slice(0, maxRows) : [];
    if (slice.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'lb-empty';
      empty.textContent = 'No scores yet — finish a match to set the record!';
      el.appendChild(empty);
      return;
    }
    slice.forEach((entry, idx) => {
      const row = document.createElement('div');
      row.className = 'lb-row';
      const rank = document.createElement('span');
      rank.className = 'lb-rank';
      rank.textContent = `#${idx + 1}`;
      const name = document.createElement('span');
      name.className = 'lb-name';
      name.textContent = entry.name || 'Player';
      const sc = document.createElement('span');
      sc.className = 'lb-score';
      sc.textContent = `${entry.score} pts`;
      row.append(rank, name, sc);
      el.appendChild(row);
    });
  };
  fillList(hudLeaderboardEl, 5);
  fillList(menuLeaderboardEl, 8);
}

function syncMenuAndHudState() {
  if (gameMenu) {
    gameMenu.setState({
      isPaused,
      isHost: network.isHost,
      biome: currentBiome,
      ambienceLabel: sound.getAmbienceLevelLabel(),
      leaderboard,
      playerNames,
    });
  }
  if (btnMenuPause) {
    btnMenuPause.textContent = isPaused ? 'Unpause Game' : 'Pause Game';
    btnMenuPause.disabled = !network.isHost;
  }
  if (btnMenuRestart) {
    btnMenuRestart.disabled = !network.isHost;
  }
  menuBiomeBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.biome === currentBiome);
    btn.disabled = !network.isHost;
  });
  if (btnMenuAmbience) {
    btnMenuAmbience.textContent = `Ambience: ${sound.getAmbienceLevelLabel()}`;
  }
  const activePlayers = network.activePlayers || [1];
  if (slotP1) {
    const p1On = activePlayers.includes(1);
    slotP1.className = `slot-badge p1 ${p1On ? '' : 'waiting'}`;
    slotP1.innerHTML = `<span class="dot"></span> ${p1On ? sanitizePlayerName(playerNames[1], 'P1') : 'P1 Open'}`;
  }
  if (slotP2) {
    const p2On = activePlayers.includes(2);
    slotP2.className = `slot-badge p2 ${p2On ? '' : 'waiting'}`;
    slotP2.innerHTML = `<span class="dot"></span> ${p2On ? sanitizePlayerName(playerNames[2], 'P2') : 'P2 Open'}`;
  }
  if (slotP3) {
    const p3On = activePlayers.includes(3);
    slotP3.className = `slot-badge p3 ${p3On ? '' : 'waiting'}`;
    slotP3.innerHTML = `<span class="dot"></span> ${p3On ? sanitizePlayerName(playerNames[3], 'P3') : 'P3 Open'}`;
  }
  renderLeaderboardLists();
}

function updateLocalPlayerName(raw) {
  const pid = network.playerId || 1;
  const fallback = `Player ${pid}`;
  const clean = savePlayerName(sanitizePlayerName(raw, fallback));
  playerNames[pid] = clean;
  if (playerNameInput && playerNameInput.value !== clean) playerNameInput.value = clean;
  if (menuNameInput && menuNameInput.value !== clean) menuNameInput.value = clean;
  if (network.isMultiplayer) {
    if (!network.isHost) {
      network.sendPlayerName(clean);
    } else {
      broadcastStateIfNeeded(true);
    }
  }
  syncMenuAndHudState();
}

function togglePause() {
  if (!network.isHost) return;
  isPaused = !isPaused;
  if (isPaused) isTriggerHeld = false;
  broadcastStateIfNeeded(true);
  syncMenuAndHudState();
}

function restartMatch() {
  if (!network.isHost) return;
  isPaused = false;
  if (gameMenu) gameMenu.close();
  closeDesktopMenuModal();
  startMatch();
  syncMenuAndHudState();
}

function executeMenuAction(action) {
  if (action === 'resume') {
    if (gameMenu) gameMenu.close();
    closeDesktopMenuModal();
  } else if (action === 'toggle_pause') {
    togglePause();
  } else if (action === 'restart') {
    restartMatch();
  } else if (action === 'cycle_biome') {
    if (!network.isHost) return;
    const order = ['temperate', 'mountain', 'jungle', 'underwater'];
    const nextBiome = order[(order.indexOf(currentBiome) + 1) % order.length];
    selectedStartBiome = nextBiome;
    isPaused = false;
    if (gameState === 'IDLE' || gameState === 'MATCH_COMPLETE') {
      selectStartBiome(nextBiome);
    } else {
      startMatch();
    }
    broadcastStateIfNeeded(true);
    syncMenuAndHudState();
  } else if (action === 'show_leaderboard') {
    if (gameMenu) gameMenu.setView('leaderboard');
  } else if (action === 'show_options') {
    if (gameMenu) gameMenu.setView('options');
  } else if (action === 'cycle_ambience') {
    sound.cycleAmbienceLevel();
    syncMenuAndHudState();
  }
}

function startMatch() {
  if (!network.isHost) return;
  isPaused = false;
  if (bearMaulScare) bearMaulScare.reset();
  if (scoreboard) scoreboard.hideFinalResults();
  playerScores = { 1: 0, 2: 0, 3: 0 };
  playerPops = { 1: 0, 2: 0, 3: 0 };

  if (selectedStartBiome === 'underwater') {
    startUnderwaterRound();
  } else if (selectedStartBiome === 'jungle') {
    startJungleRound();
  } else if (selectedStartBiome === 'mountain') {
    startMountainRound();
  } else {
    startForestRound();
  }
}

function startForestRound() {
  if (!network.isHost) return;
  applyBiomePresentation('temperate');
  gameState = 'ROUND_1';
  syncBonusModePresentation(gameState);
  roundTimer = 60.0;
  lastTickSecond = -1;
  goldenSpawnedThisRound = false;
  goldenSpawnThreshold = 18 + Math.random() * 26;
  clearAllTargets();

  sound.playRoundStart();
  scoreboard.setTargetVisible(false);
  const statusText = 'BUCKS +150 (+50 FAR) • CRITTERS +50 • DOES -150!';
  scoreboard.setData({
    round: 'WOODLAND HUNT',
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: roundTimer,
    statusText,
    statusColor: '#f5d08a',
  });

  spawnPrimaryAnimal(true);
  spawnPrimaryAnimal(false);
  spawnPrimaryAnimal(true);
  spawnCritter('rabbit', true);
  spawnCritter('squirrel', false);

  network.broadcast({
    type: 'state',
    gameState,
    biome: currentBiome,
    roundTimer,
    scores: playerScores,
    pops: playerPops,
    statusText,
    statusColor: '#f5d08a',
    roundHeader: 'WOODLAND HUNT',
  });
}

function startMountainRound() {
  if (!network.isHost) return;
  applyBiomePresentation('mountain');
  gameState = 'ROUND_2';
  syncBonusModePresentation(gameState);
  roundTimer = 60.0;
  lastTickSecond = -1;
  goldenSpawnedThisRound = false;
  goldenSpawnThreshold = 18 + Math.random() * 26;
  clearAllTargets();

  sound.playRoundStart();
  scoreboard.setTargetVisible(false);
  const statusText = 'MALE IBEX +150 (+50 FAR) • HAWKS/MARMOTS +50 • FEMALES -150!';
  scoreboard.setData({
    round: 'SNOWY MOUNTAINS',
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: roundTimer,
    statusText,
    statusColor: '#7dd3fc',
  });

  spawnPrimaryAnimal(true);
  spawnPrimaryAnimal(false);
  spawnPrimaryAnimal(true);
  spawnCritter('hawk');
  spawnCritter('marmot', true);

  network.broadcast({
    type: 'state',
    gameState,
    biome: currentBiome,
    roundTimer,
    scores: playerScores,
    pops: playerPops,
    statusText,
    statusColor: '#7dd3fc',
    roundHeader: 'SNOWY MOUNTAINS',
  });
}

function startJungleRound() {
  if (!network.isHost) return;
  applyBiomePresentation('jungle');
  gameState = 'ROUND_3';
  syncBonusModePresentation(gameState);
  roundTimer = 60.0;
  lastTickSecond = -1;
  goldenSpawnedThisRound = false;
  goldenSpawnThreshold = 18 + Math.random() * 26;
  clearAllTargets();

  sound.playRoundStart();
  scoreboard.setTargetVisible(false);
  const statusText = 'WILD BOARS +150 (+50 FAR) • MONKEYS/SNAKES +50 • SOWS -150!';
  scoreboard.setData({
    round: 'TROPICAL JUNGLE',
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: roundTimer,
    statusText,
    statusColor: '#4ade80',
  });

  spawnPrimaryAnimal(true);
  spawnPrimaryAnimal(false);
  spawnPrimaryAnimal(true);
  spawnCritter('monkey');
  spawnCritter('snake', true);

  network.broadcast({
    type: 'state',
    gameState,
    biome: currentBiome,
    roundTimer,
    scores: playerScores,
    pops: playerPops,
    statusText,
    statusColor: '#4ade80',
    roundHeader: 'TROPICAL JUNGLE',
  });
}

function startUnderwaterRound() {
  if (!network.isHost) return;
  applyBiomePresentation('underwater');
  gameState = 'ROUND_4';
  syncBonusModePresentation(gameState);
  roundTimer = 60.0;
  lastTickSecond = -1;
  goldenSpawnedThisRound = false;
  goldenSpawnThreshold = 18 + Math.random() * 26;
  clearAllTargets();

  sound.playRoundStart();
  scoreboard.setTargetVisible(false);
  const statusText = 'SHARKS +150 (+50 FAR) • REEF CRITTERS +50 • DOLPHINS -150!';
  scoreboard.setData({
    round: 'UNDERWATER REEF',
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: roundTimer,
    statusText,
    statusColor: '#22d3ee',
  });

  spawnPrimaryAnimal(true);
  spawnPrimaryAnimal(false);
  spawnPrimaryAnimal(true);
  spawnCritter('crab', false);
  spawnCritter('eel', true);
  spawnCritter('barracuda');

  network.broadcast({
    type: 'state',
    gameState,
    biome: currentBiome,
    roundTimer,
    scores: playerScores,
    pops: playerPops,
    statusText,
    statusColor: '#22d3ee',
    roundHeader: 'UNDERWATER REEF',
  });
}

function startBossAttack(bossKind = 'bear') {
  if (!network.isHost) return;
  activeBossKind =
    bossKind === 'yeti' || bossKind === 'gorilla' || bossKind === 'kraken' ? bossKind : 'bear';
  gameState =
    activeBossKind === 'kraken'
      ? 'BOSS_4'
      : activeBossKind === 'gorilla'
        ? 'BOSS_3'
        : activeBossKind === 'yeti'
          ? 'BOSS_2'
          : 'BOSS_1';
  roundTimer = 0;
  clearAllTargets();
  syncBonusModePresentation(gameState);

  sound.playBossRoar(activeBossKind);
  sound.playTrackRumble();

  const BossClass =
    activeBossKind === 'kraken'
      ? WoodenKraken
      : activeBossKind === 'gorilla'
        ? WoodenGorilla
        : activeBossKind === 'yeti'
          ? WoodenYeti
          : WoodenBear;

  network.activePlayers.forEach((pid) => {
    const boss = new BossClass({
      playerCount: network.activePlayers.length,
      assignedPlayerId: pid,
      laneCenterX: getBossLaneX(pid),
    });
    boss.networkId = nextEntityId++;
    scene.add(boss.group);
    targets.push(boss);
    activeBosses.push(boss);
  });

  scoreboard.setTargetVisible(false);
  const hdr =
    activeBossKind === 'kraken'
      ? 'KRAKEN ATTACK!'
      : activeBossKind === 'gorilla'
        ? 'GORILLA ATTACK!'
        : activeBossKind === 'yeti'
          ? 'YETI ATTACK!'
          : 'GRIZZLY ATTACK!';
  const statusText = 'SHOOT ALL 5 LIT BULBS ON YOUR BOSS! BREACH = -400 PTS!';
  scoreboard.setData({
    round: hdr,
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: 0,
    statusText,
    statusColor: '#ef4444',
  });

  network.broadcast({
    type: 'state',
    gameState,
    biome: currentBiome,
    roundTimer: 0,
    scores: playerScores,
    pops: playerPops,
    statusText,
    statusColor: '#ef4444',
    roundHeader: hdr,
  });
  broadcastSyncSnapshot();
}

function startBonusRound(bonusNumber = 1) {
  if (!network.isHost) return;
  gameState =
    bonusNumber === 4
      ? 'BONUS_4'
      : bonusNumber === 3
        ? 'BONUS_3'
        : bonusNumber === 2
          ? 'BONUS_2'
          : 'BONUS_1';
  roundTimer = 20.0;
  lastTickSecond = -1;
  clearAllTargets();
  syncBonusModePresentation(gameState);

  sound.playRoundStart();
  scoreboard.setTargetVisible(false);
  const isMtn = bonusNumber === 2;
  const isJungle = bonusNumber === 3;
  const isAbyss = bonusNumber === 4;
  const statusText = isAbyss
    ? 'BIOLUMINESCENT ABYSS: SPRAY JELLYFISH & ANGLERFISH (+50)!'
    : isJungle
      ? 'SUNNY STEAM UZI BONUS: SPRAY BLUE MORPHO BUTTERFLIES (+50)!'
      : isMtn
        ? 'SNOWSTORM UZI BONUS: SPRAY PEEKING WHITE HARES (+50)!'
        : 'THUNDERSTORM UZI BONUS: SPRAY HOPPING FROGS (+50)!';
  const hdr = isAbyss
    ? 'ABYSSAL UZI SWARM!'
    : isJungle
      ? 'SUNNY UZI SWARM!'
      : isMtn
        ? 'BLIZZARD UZI SWARM!'
        : 'STORMY UZI SWARM!';
  scoreboard.setData({
    round: hdr,
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: roundTimer,
    statusText,
    statusColor: '#38bdf8',
  });

  if (isAbyss) {
    for (let i = 0; i < 10; i++) spawnBonusSwarmTarget(4, 'jellyfish');
    for (let i = 0; i < 8; i++) spawnBonusSwarmTarget(4, 'anglerfish');
  } else {
    const initialCount = isJungle ? 18 : 14;
    for (let i = 0; i < initialCount; i++) {
      spawnBonusSwarmTarget(bonusNumber);
    }
  }

  network.broadcast({
    type: 'state',
    gameState,
    biome: currentBiome,
    roundTimer,
    scores: playerScores,
    pops: playerPops,
    statusText,
    statusColor: '#38bdf8',
    roundHeader: hdr,
  });
}

function enterBetweenRounds(nextStage = 'mountain') {
  if (!network.isHost) return;
  const isUnderNext = nextStage === 'underwater';
  const isJungleNext = nextStage === 'jungle';
  gameState = isUnderNext
    ? 'BETWEEN_ROUNDS_3'
    : isJungleNext
      ? 'BETWEEN_ROUNDS_2'
      : 'BETWEEN_ROUNDS_1';
  roundTimer = 0;
  clearAllTargets();
  syncBonusModePresentation(gameState);

  sound.playRoundComplete();
  const label = isUnderNext ? 'REEF' : isJungleNext ? 'JUNGLE' : 'MOUNTAINS';
  scoreboard.setTargetVisible(true, label, 1.5);
  const hdr = isUnderNext ? 'STAGE 3 CLEAR' : isJungleNext ? 'STAGE 2 CLEAR' : 'STAGE 1 CLEAR';
  const statusText = isUnderNext
    ? 'JUNGLE CLEARED! SHOOT WOODEN PADDLE FOR UNDERWATER REEF!'
    : isJungleNext
      ? 'MOUNTAINS CLEARED! SHOOT WOODEN PADDLE FOR TROPICAL JUNGLE!'
      : 'FOREST CLEARED! SHOOT WOODEN PADDLE FOR SNOWY MOUNTAINS!';
  const col = isUnderNext ? '#22d3ee' : isJungleNext ? '#4ade80' : '#7dd3fc';
  scoreboard.setData({
    round: hdr,
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: 0,
    statusText,
    statusColor: col,
  });

  network.broadcast({
    type: 'state',
    gameState,
    biome: currentBiome,
    roundTimer: 0,
    scores: playerScores,
    pops: playerPops,
    statusText,
    statusColor: col,
    roundHeader: hdr,
  });
}

function finishMatch() {
  if (!network.isHost) return;
  gameState = 'MATCH_COMPLETE';
  syncBonusModePresentation(gameState);
  clearAllTargets();

  sound.playRoundComplete();

  const matchIds = network.isMultiplayer ? network.activePlayers : [1];
  leaderboard = recordMatchScores(
    matchIds.map((pid) => ({
      name: playerNames[pid] || `Player ${pid}`,
      score: playerScores[pid] || 0,
      pops: playerPops[pid] || 0,
      biome: currentBiome,
    }))
  );

  let winText;
  if (network.isMultiplayer) {
    const standings = network.activePlayers
      .map((pid) => ({ pid, name: playerNames[pid] || `P${pid}`, score: playerScores[pid] || 0 }))
      .sort((a, b) => b.score - a.score || a.pid - b.pid);
    const topScore = standings[0]?.score ?? 0;
    const tied = standings.filter((p) => p.score === topScore);
    const allSummary = network.activePlayers
      .map((pid) => `${playerNames[pid] || `P${pid}`}: ${playerScores[pid] || 0}`)
      .join(' | ');
    winText =
      tied.length > 1
        ? `TIE (${tied.map((p) => p.name).join(' & ')})! • ${allSummary}`
        : `${standings[0].name} WINS! • ${allSummary}`;
  } else {
    const s = playerScores[1] || 0;
    const hits = playerPops[1] || 0;
    const best = Math.max(scoreboard.highScore, s);
    winText = `${playerNames[1] || 'Player 1'}: ${s} (${hits} HITS) • BEST: ${best}`;
  }

  scoreboard.setTargetVisible(true, 'PLAY AGAIN', 2.0);
  scoreboard.setData({
    round: 'MATCH COMPLETE',
    playerNames,
    isPaused: false,
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: 0,
    statusText: winText,
    statusColor: '#fbbf24',
  });
  scoreboard.showFinalResults({
    isMultiplayer: network.isMultiplayer,
    activePlayers: network.activePlayers,
    scores: playerScores,
    pops: playerPops,
    localPlayerId: network.playerId,
    highScore: scoreboard.highScore,
    playerNames,
    leaderboard,
  });

  network.broadcast({
    type: 'state',
    gameState,
    biome: currentBiome,
    roundTimer: 0,
    isPaused: false,
    playerNames,
    leaderboard,
    scores: playerScores,
    pops: playerPops,
    activePlayers: network.activePlayers,
    statusText: winText,
    statusColor: '#fbbf24',
    roundHeader: 'MATCH COMPLETE',
  });

  syncMenuAndHudState();
  populateIdlePreview();
}

function scheduleNextBonusFromBossStage() {
  const bossStage = gameState;
  const bonusNum =
    bossStage === 'BOSS_4' ? 4 : bossStage === 'BOSS_3' ? 3 : bossStage === 'BOSS_2' ? 2 : 1;
  if (pendingTransitionTimeout !== null) clearTimeout(pendingTransitionTimeout);
  pendingTransitionTimeout = setTimeout(() => {
    pendingTransitionTimeout = null;
    if (gameState === bossStage) {
      startBonusRound(bonusNum);
    }
  }, 1650);
}

function triggerBossBreach(boss) {
  if (!network.isHost || !boss) return;
  const pid = boss.assignedPlayerId || 1;
  playerScores[pid] = (playerScores[pid] || 0) - 400;

  const maulPoint = [boss.group.position.x, boss.group.position.y + 1.0, boss.group.position.z];
  const fxPayload = {
    type: 'fx',
    fxType: 'boss_maul',
    bossKind: activeBossKind,
    targetPlayerId: pid,
    point: maulPoint,
    text: `P${pid} MAULED! -400`,
    textColor: '#ef4444',
  };
  executeFx(fxPayload);
  network.broadcast(fxPayload);

  boss.isAlive = false;
  boss.destroy(scene);
  const tIdx = targets.indexOf(boss);
  if (tIdx !== -1) targets.splice(tIdx, 1);
  const bIdx = activeBosses.indexOf(boss);
  if (bIdx !== -1) activeBosses.splice(bIdx, 1);

  if (activeBosses.length === 0) {
    scheduleNextBonusFromBossStage();
  }
}

function handleStartTargetHit() {
  if (!scoreboard || !scoreboard.isTargetActive()) return;
  const targetPos = scoreboard.getTargetWorldPosition();
  scoreboard.triggerPaddleFlip();
  particles.spawnWoodSplinters(targetPos, new THREE.Vector3(0, 0, -1), 18, 8, 0.9);
  particles.spawnSawdustPuff(targetPos, 5);
  sound.playWoodShatter();

  if (!network.isHost) return;
  if (gameState === 'BETWEEN_ROUNDS_1') {
    startMountainRound();
  } else if (gameState === 'BETWEEN_ROUNDS_2') {
    startJungleRound();
  } else if (gameState === 'BETWEEN_ROUNDS_3') {
    startUnderwaterRound();
  } else if (gameState === 'IDLE' || gameState === 'MATCH_COMPLETE') {
    startMatch();
  }
}

// --- Synchronized FX ---
function executeFx(fx) {
  const point = fx.point ? new THREE.Vector3(...fx.point) : new THREE.Vector3();
  const dir = fx.direction ? new THREE.Vector3(...fx.direction) : new THREE.Vector3(0, 0, -1);

  if (fx.fxType === 'boss_maul' || fx.fxType === 'bear_maul') {
    if (!fx.targetPlayerId || fx.targetPlayerId === network.playerId) {
      if (bearMaulScare) bearMaulScare.trigger(camera, fx.bossKind || activeBossKind);
    }
    sound.playPenaltyBuzzer();
    if (particles && fx.text) {
      particles.spawnScorePopup(point, fx.text, fx.textColor || '#ef4444');
    }
    return;
  }

  if (fx.fxType === 'gold_spawn') {
    sound.playGoldAnimal();
    if (scoreboard && fx.text) {
      scoreboard.setData({ statusText: fx.text, statusColor: '#fde047' });
    }
    return;
  }

  if (fx.fxType === 'scenery_hit') {
    particles.spawnWoodSplinters(point, dir.clone().negate(), 12, 5, 0.75);
    particles.spawnSawdustPuff(point, 4);
    sound.playWoodCrack();
    return;
  }

  if (fx.fxType === 'target_hit') {
    if (scoreboard) scoreboard.triggerPaddleFlip();
    particles.spawnWoodSplinters(point, dir, 18, 8, 0.9);
    particles.spawnSawdustPuff(point, 5);
    sound.playWoodShatter();
    return;
  }

  if (fx.fxType === 'metal_hit') {
    particles.spawnMetalSparks(point, dir, 18);
    if (fx.text) particles.spawnScorePopup(point, fx.text, fx.textColor || '#cbd5e1');
    sound.playMetalHit();
    return;
  }

  if (fx.fxType === 'bulb_explode') {
    if (!network.isHost && fx.targetId && fx.bulbMask !== undefined) {
      const g = guestEntities.get(fx.targetId);
      if (g && g.applyBulbMask) g.applyBulbMask(fx.bulbMask);
    }
    particles.spawnGlassShatter(point, dir, 26);
    if (fx.text) particles.spawnScorePopup(point, fx.text, fx.textColor || '#38bdf8');
    sound.playBulbExplode();
    return;
  }

  if (fx.fxType === 'kill') {
    if (!network.isHost && fx.targetId) {
      recentlyKilledGuestIds.set(fx.targetId, performance.now());
      const g = guestEntities.get(fx.targetId);
      if (g) {
        if (g.isBoss) {
          g.applyBulbMask(0);
        } else {
          g.shatterForGuest(point, dir, particles);
          g.destroy(scene);
          const idx = targets.indexOf(g);
          if (idx !== -1) targets.splice(idx, 1);
          guestEntities.delete(fx.targetId);
        }
      }
    }
    const isBoss =
      fx.kind === 'bear' ||
      fx.kind === 'yeti' ||
      fx.kind === 'gorilla' ||
      fx.kind === 'kraken';
    const isUnderwaterCreature =
      fx.kind === 'shark' ||
      fx.kind === 'dolphin' ||
      fx.kind === 'crab' ||
      fx.kind === 'eel' ||
      fx.kind === 'barracuda' ||
      fx.kind === 'jellyfish' ||
      fx.kind === 'anglerfish';
    const isSwarm =
      fx.kind === 'frog' ||
      fx.kind === 'snow_hare' ||
      fx.kind === 'butterfly' ||
      fx.kind === 'jellyfish' ||
      fx.kind === 'anglerfish' ||
      fx.kind === 'crab' ||
      fx.kind === 'eel' ||
      fx.kind === 'barracuda';
    const splinters = isBoss ? 14 : isSwarm ? 12 : 30;
    const chips = isBoss ? 4 : isSwarm ? 4 : 12;
    if (isBoss) {
      particles.spawnGlassShatter(point, dir, 36);
      particles.spawnMetalSparks(point, dir, 24);
    } else {
      particles.spawnWoodSplinters(point, dir, splinters, chips, isSwarm ? 0.95 : 1.1);
      particles.spawnSawdustPuff(point, isSwarm ? 3 : 7);
    }
    if (fx.text) particles.spawnScorePopup(point, fx.text, fx.textColor || '#fbbf24');

    if (isBoss) {
      sound.playBulbExplode();
      if (fx.kind === 'kraken') sound.playUnderwaterExplosion();
    } else if (fx.kind === 'shark') {
      sound.playUnderwaterExplosion();
      sound.playUnderwaterWoodCrack(1.0);
    } else if (isUnderwaterCreature) {
      sound.playUnderwaterWoodCrack(1.0);
    } else if (isSwarm) {
      sound.playWoodCrack();
    } else {
      sound.playWoodShatter();
    }
    if (!isUnderwaterCreature && currentBiome !== 'underwater') {
      sound.playWoodClatter();
    }
    sound.playAnimalDeath(fx.kind);
    if (
      fx.kind === 'doe' ||
      fx.kind === 'ibex_female' ||
      fx.kind === 'boar_female' ||
      fx.kind === 'dolphin'
    ) {
      sound.playPenaltyBuzzer();
    } else if (fx.isGolden || fx.sound === 'gold_win') {
      sound.playGoldWin();
    } else if (isBoss) {
      sound.playRoundComplete();
    } else if (fx.isBonus) {
      sound.playBonusDing();
    }
  } else if (fx.fxType === 'wound') {
    if (!network.isHost && fx.targetId && fx.pieceName) {
      const g = guestEntities.get(fx.targetId);
      if (g && g.detachPieceByName) g.detachPieceByName(fx.pieceName, point, dir, particles);
    }
    const isUnderwaterCreature =
      fx.kind === 'shark' ||
      fx.kind === 'dolphin' ||
      fx.kind === 'crab' ||
      fx.kind === 'eel' ||
      fx.kind === 'barracuda' ||
      fx.kind === 'jellyfish' ||
      fx.kind === 'anglerfish';
    particles.spawnWoodSplinters(point, dir, 18, 7, 0.95);
    particles.spawnSawdustPuff(point, 5);
    if (fx.text) particles.spawnScorePopup(point, fx.text, fx.textColor || '#f59e0b');
    if (isUnderwaterCreature) sound.playUnderwaterWoodCrack(0.92);
    else if (fx.sound === 'wood_shatter') sound.playWoodShatter();
    else sound.playWoodCrack();
  } else if (fx.fxType === 'tracer' && fx.origin && fx.hitPoint) {
    const cfg = PLAYER_CONFIGS[fx.playerId] || PLAYER_CONFIGS[1];
    pistol.spawnRemoteTracer(
      new THREE.Vector3(...fx.origin),
      new THREE.Vector3(...fx.hitPoint),
      cfg.colorHex
    );
  }
}

function resolveShotAuthoritatively(shot) {
  if (!network.isHost) return;
  const cfg = PLAYER_CONFIGS[shot.playerId] || PLAYER_CONFIGS[1];

  if (shot.hitStartTarget && scoreboard && scoreboard.isTargetActive()) {
    handleStartTargetHit();
    network.broadcast({
      type: 'fx',
      playerId: shot.playerId,
      fxType: 'target_hit',
      point: shot.hitPoint,
      direction: shot.direction,
    });
    return;
  }

  if (shot.targetId) {
    const animal = targets.find((a) => a.networkId === shot.targetId);
    if (animal && animal.isAlive) {
      const hitPt = shot.hitPoint ? new THREE.Vector3(...shot.hitPoint) : null;
      const dir = shot.direction ? new THREE.Vector3(...shot.direction) : new THREE.Vector3(0, 0, -1);
      const popData = animal.pop(shot.part || 'body', hitPt, dir, particles, shot.pieceName || null);

      if (popData) {
        const isBoss =
          popData.kind === 'bear' ||
          popData.kind === 'yeti' ||
          popData.kind === 'gorilla' ||
          popData.kind === 'kraken';

        if (isBoss && popData.isFatal) {
          const scorerId = animal.assignedPlayerId || shot.playerId;
          playerScores[scorerId] = (playerScores[scorerId] || 0) + popData.points;
          playerPops[scorerId] = (playerPops[scorerId] || 0) + 1;
        } else {
          playerScores[shot.playerId] = (playerScores[shot.playerId] || 0) + popData.points;
          if (popData.isKilled) {
            playerPops[shot.playerId] = (playerPops[shot.playerId] || 0) + 1;
          }
        }

        const fxType = popData.isKilled
          ? 'kill'
          : popData.isMetalClang
            ? 'metal_hit'
            : popData.isBulbShot
              ? 'bulb_explode'
              : 'wound';
        const labelPrefix =
          isBoss && popData.isFatal && animal.assignedPlayerId
            ? `P${animal.assignedPlayerId} LANE`
            : cfg.label;

        const fxPayload = {
          type: 'fx',
          playerId: shot.playerId,
          targetId: shot.targetId,
          pieceName: shot.pieceName || null,
          bulbMask: animal.getBulbMask ? animal.getBulbMask() : undefined,
          fxType,
          point: [popData.position.x, popData.position.y, popData.position.z],
          direction: shot.direction,
          text: `${labelPrefix}: ${popData.bonusText}`,
          textColor: popData.textColor || cfg.colorCss,
          origin: shot.origin,
          hitPoint: shot.hitPoint,
          isBuck: popData.isBuck,
          isBonus: popData.isBonus,
          isGolden: Boolean(popData.isGolden),
          sound: popData.sound,
          kind: popData.kind,
        };

        executeFx(fxPayload);
        network.broadcast(fxPayload);

        if (
          (gameState === 'BONUS_1' ||
            gameState === 'BONUS_2' ||
            gameState === 'BONUS_3' ||
            gameState === 'BONUS_4') &&
          popData.isBonus
        ) {
          const bNum =
            gameState === 'BONUS_4'
              ? 4
              : gameState === 'BONUS_3'
                ? 3
                : gameState === 'BONUS_2'
                  ? 2
                  : 1;
          if (bNum === 4) {
            const jellies = targets.filter((t) => t.isAlive && t.kind === 'jellyfish').length;
            const anglers = targets.filter((t) => t.isAlive && t.kind === 'anglerfish').length;
            spawnBonusSwarmTarget(4, jellies < 10 ? 'jellyfish' : anglers < 8 ? 'anglerfish' : null);
          } else {
            spawnBonusSwarmTarget(bNum);
          }
        } else if (
          (gameState === 'ROUND_1' ||
            gameState === 'ROUND_2' ||
            gameState === 'ROUND_3' ||
            gameState === 'ROUND_4') &&
          popData.isBonus
        ) {
          spawnCritter(null, Math.random() < 0.45);
        }

        if (isBoss && popData.isFatal) {
          const bIdx = activeBosses.indexOf(animal);
          if (bIdx !== -1) activeBosses.splice(bIdx, 1);
          if (activeBosses.length === 0) {
            const bossStage = gameState;
            const bonusNum =
              bossStage === 'BOSS_4'
                ? 4
                : bossStage === 'BOSS_3'
                  ? 3
                  : bossStage === 'BOSS_2'
                    ? 2
                    : 1;
            if (pendingTransitionTimeout !== null) clearTimeout(pendingTransitionTimeout);
            pendingTransitionTimeout = setTimeout(() => {
              pendingTransitionTimeout = null;
              if (gameState === bossStage) startBonusRound(bonusNum);
            }, 1450);
          }
        }
        return;
      }
    }

    const esc = shot.playerId !== 1 ? recentlyEscaped.get(shot.targetId) : null;
    if (esc && performance.now() - esc.ts <= 350) {
      recentlyEscaped.delete(shot.targetId);
      const hitPt = shot.hitPoint
        ? new THREE.Vector3(...shot.hitPoint)
        : new THREE.Vector3(esc.x, esc.y + 0.65, esc.z);
      let points = 0;
      let bonusText = '';
      let textColor = cfg.colorCss;
      let snd = 'buck_shatter';
      let isKilled = false;

      if (esc.isBonus) {
        isKilled = true;
        if (esc.isGolden) {
          const isLongRange = esc.z <= -11.5;
          const isFast = esc.speed >= 4.5;
          points = isLongRange || isFast ? 600 : 500;
          bonusText = `GOLDEN ${esc.kind.toUpperCase()}! +${points}`;
          textColor = '#fde047';
          snd = 'gold_win';
        } else {
          points = 50;
          bonusText = `${esc.kind.toUpperCase()} SHATTER! +50`;
          textColor = '#38bdf8';
          snd = 'critter_shatter';
        }
      } else if (!esc.isBuck) {
        isKilled = true;
        points = -150;
        bonusText =
          esc.kind === 'dolphin'
            ? 'DOLPHIN PENALTY! -150'
            : esc.kind === 'ibex_female'
              ? 'FEMALE IBEX PENALTY! -150'
              : esc.kind === 'boar_female'
                ? 'SOW PENALTY! -150'
                : 'DOE PENALTY! -150';
        textColor = '#ef4444';
        snd = 'doe_shatter';
      } else if (shot.part !== 'antlers' && shot.pieceName !== 'Piece_Antlers') {
        const isHead = shot.part === 'head';
        if (isHead || esc.hp <= 1) {
          isKilled = true;
          const isLongRange = esc.z <= -11.5;
          const isFast = esc.speed >= 4.0;
          if (esc.isGolden) {
            points = isHead ? (isLongRange || isFast ? 600 : 500) : 400;
            bonusText = `GOLDEN ${esc.kind.toUpperCase()}! +${points}`;
            textColor = '#fde047';
            snd = 'gold_win';
          } else if (isHead) {
            points = 150 + (isLongRange || isFast ? 50 : 0);
            bonusText = `VITAL HEADSHOT! +${points}`;
            textColor = '#4ade80';
            snd = 'buck_shatter';
          } else {
            const noun =
              esc.kind === 'shark'
                ? 'SHARK'
                : esc.kind === 'ibex_male'
                  ? 'IBEX'
                  : esc.kind === 'boar_male'
                    ? 'BOAR'
                    : 'BUCK';
            points = 100;
            bonusText = `${noun} SPLINTERED! +100`;
            textColor = '#38bdf8';
            snd = 'buck_shatter';
          }
        }
      }

      if (isKilled) {
        playerScores[shot.playerId] = (playerScores[shot.playerId] || 0) + points;
        playerPops[shot.playerId] = (playerPops[shot.playerId] || 0) + 1;
        const fxPayload = {
          type: 'fx',
          playerId: shot.playerId,
          targetId: shot.targetId,
          pieceName: shot.pieceName || null,
          fxType: 'kill',
          point: [hitPt.x, hitPt.y, hitPt.z],
          direction: shot.direction,
          text: `${cfg.label}: ${bonusText}`,
          textColor,
          origin: shot.origin,
          hitPoint: shot.hitPoint,
          isBuck: esc.isBuck,
          isBonus: esc.isBonus,
          isGolden: Boolean(esc.isGolden),
          sound: snd,
          kind: esc.kind,
        };
        executeFx(fxPayload);
        network.broadcast(fxPayload);
        return;
      }
    }
  }

  if (shot.hitScenery) {
    const fxPayload = {
      type: 'fx',
      playerId: shot.playerId,
      fxType: 'scenery_hit',
      point: shot.hitPoint,
      direction: shot.direction,
    };
    executeFx(fxPayload);
    network.broadcast(fxPayload);
    return;
  }

  network.broadcast({
    type: 'fx',
    playerId: shot.playerId,
    fxType: 'tracer',
    origin: shot.origin,
    hitPoint: shot.hitPoint,
  });
}

function handleShot() {
  sound.ensureContext();
  if (!pistol) return;

  const sceneryMeshes = stage ? stage.getSceneryMeshes() : [];
  const menuHitboxes = gameMenu ? gameMenu.getActiveHitboxes() : [];
  const menuOpen = gameMenu ? gameMenu.isMenuOpen() : false;
  const hit = pistol.fire(
    targets,
    scoreboard ? scoreboard.targetHitbox : null,
    sceneryMeshes,
    menuHitboxes,
    menuOpen
  );

  if (hit && hit.type === 'menu_toggle') {
    if (gameMenu) gameMenu.toggle(playerRig.position.x);
    if (particles && hit.point) particles.spawnSawdustPuff(hit.point, 5);
    sound.playWoodCrack();
    syncMenuAndHudState();
    return;
  }

  if (hit && hit.type === 'menu_btn') {
    if (particles && hit.point) particles.spawnSawdustPuff(hit.point, 5);
    sound.playWoodCrack();
    executeMenuAction(hit.action);
    return;
  }

  if (isPaused || menuOpen) return;

  const ray = pistol.getMuzzleRay();
  const origin = [ray.origin.x, ray.origin.y, ray.origin.z];
  const dir = [ray.direction.x, ray.direction.y, ray.direction.z];
  const hitPoint =
    hit && hit.point
      ? [hit.point.x, hit.point.y, hit.point.z]
      : [
          ray.origin.x + ray.direction.x * 20.0,
          ray.origin.y + ray.direction.y * 20.0,
          ray.origin.z + ray.direction.z * 20.0,
        ];

  const shotPayload = {
    type: 'shot',
    playerId: network.playerId,
    targetId: hit && hit.type === 'animal' ? hit.animal.networkId : null,
    part: hit && hit.type === 'animal' ? hit.part : null,
    pieceName: hit && hit.type === 'animal' ? hit.pieceName : null,
    hitStartTarget: Boolean(hit && hit.type === 'start_target'),
    hitScenery: Boolean(hit && hit.type === 'scenery'),
    origin,
    direction: dir,
    hitPoint,
  };

  if (network.isHost) {
    resolveShotAuthoritatively(shotPayload);
  } else {
    network.sendToHost(shotPayload);
  }
}

network.onShot = (shot) => {
  if (network.isHost) resolveShotAuthoritatively(shot);
};
network.onFx = (fx) => executeFx(fx);
network.onPose = (data) => {
  const avatar = remoteAvatars.get(data.playerId);
  if (avatar) avatar.updatePose(data);
};
network.onPlayerName = ({ playerId, name }) => {
  const pid = playerId || 1;
  playerNames[pid] = sanitizePlayerName(name, `Player ${pid}`);
  syncMenuAndHudState();
  broadcastStateIfNeeded(true);
};
network.onStateSnapshot = (snap) => {
  if (snap.type === 'state') {
    if (snap.biome && snap.biome !== currentBiome) {
      applyBiomePresentation(snap.biome);
    }
    const prevState = gameState;
    gameState = snap.gameState;
    if (gameState !== prevState) {
      syncBonusModePresentation(gameState);
    }
    roundTimer = snap.roundTimer;
    if (snap.isPaused !== undefined) {
      isPaused = Boolean(snap.isPaused);
      if (isPaused) isTriggerHeld = false;
    }
    if (snap.playerNames) {
      [1, 2, 3].forEach((pid) => {
        const remoteN = snap.playerNames[pid];
        if (!remoteN) return;
        if (pid === network.playerId && remoteN === `Player ${pid}`) return;
        playerNames[pid] = sanitizePlayerName(remoteN, `Player ${pid}`);
      });
    }
    if (Array.isArray(snap.leaderboard)) {
      leaderboard = mergeLeaderboard(snap.leaderboard);
    }
    if (snap.scores) playerScores = { ...playerScores, ...snap.scores };
    if (snap.pops) playerPops = { ...playerPops, ...snap.pops };
    if (snap.activePlayers) {
      network.activePlayers = [...snap.activePlayers];
    }
    if (scoreboard) {
      if (gameState === 'IDLE') scoreboard.setTargetVisible(true, 'START', 0.5);
      else if (gameState === 'MATCH_COMPLETE') scoreboard.setTargetVisible(true, 'PLAY AGAIN', 1.0);
      else if (gameState === 'BETWEEN_ROUNDS_1') scoreboard.setTargetVisible(true, 'MOUNTAINS', 0.5);
      else if (gameState === 'BETWEEN_ROUNDS_2') scoreboard.setTargetVisible(true, 'JUNGLE', 0.5);
      else if (gameState === 'BETWEEN_ROUNDS_3') scoreboard.setTargetVisible(true, 'REEF', 0.5);
      else scoreboard.setTargetVisible(false);

      scoreboard.setData({
        round: snap.roundHeader,
        activePlayers: snap.activePlayers || network.activePlayers,
        playerNames,
        isPaused,
        scores: playerScores,
        allPops: playerPops,
        score: playerScores[network.playerId] || 0,
        pops: playerPops[network.playerId] || 0,
        timeLeft: roundTimer,
        statusText: snap.statusText,
        statusColor: snap.statusColor || '#f5d08a',
      });
      if (gameState === 'MATCH_COMPLETE') {
        scoreboard.showFinalResults({
          isMultiplayer: network.isMultiplayer,
          activePlayers: snap.activePlayers || network.activePlayers,
          scores: playerScores,
          pops: playerPops,
          localPlayerId: network.playerId,
          highScore: scoreboard.highScore,
          playerNames,
          leaderboard,
        });
      } else {
        scoreboard.hideFinalResults();
      }
    }
    syncMenuAndHudState();
    return;
  }

  if (snap.type === 'sync' && snap.entities) {
    if (snap.seq && snap.seq < lastGuestSyncSeq) return;
    if (snap.seq) lastGuestSyncSeq = snap.seq;

    const now = performance.now();
    for (const [kid, ts] of recentlyKilledGuestIds.entries()) {
      if (now - ts > 600) recentlyKilledGuestIds.delete(kid);
    }

    const activeIds = new Set();
    snap.entities.forEach((e) => {
      if (recentlyKilledGuestIds.has(e.id)) return;
      activeIds.add(e.id);
      let a = guestEntities.get(e.id);
      const isNew = !a;
      if (!a) {
        const kind = e.k ?? e.kind;
        const isBuck = e.b !== undefined ? Boolean(e.b) : Boolean(e.isBuck);
        const isGolden = e.g !== undefined ? Boolean(e.g) : Boolean(e.isGolden);
        const assignedPlayerId = e.ap ?? e.assignedPlayerId;
        const laneCenterX = e.lx ?? e.laneCenterX;
        const mode = e.m ?? e.mode;
        const dirX = e.fx !== undefined ? (e.fx < 0 ? -1 : 1) : 1;
        const yOffset = e.yo ?? 0;

        if (kind === 'buck' || kind === 'doe') {
          a = new WoodenDeer({ isBuck, isGolden, mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'ibex_male' || kind === 'ibex_female') {
          a = new WoodenIbex({ isMale: isBuck, isGolden, mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'boar_male' || kind === 'boar_female') {
          a = new WoodenBoar({ isMale: isBuck, isGolden, mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'bear') {
          a = new WoodenBear({ position: new THREE.Vector3(e.x, 0, e.z), playerCount: network.activePlayers.length, assignedPlayerId, laneCenterX });
        } else if (kind === 'yeti') {
          a = new WoodenYeti({ position: new THREE.Vector3(e.x, 0, e.z), playerCount: network.activePlayers.length, assignedPlayerId, laneCenterX });
        } else if (kind === 'gorilla') {
          a = new WoodenGorilla({ position: new THREE.Vector3(e.x, 0, e.z), playerCount: network.activePlayers.length, assignedPlayerId, laneCenterX });
        } else if (kind === 'kraken') {
          a = new WoodenKraken({ position: new THREE.Vector3(e.x, 0, e.z), playerCount: network.activePlayers.length, assignedPlayerId, laneCenterX });
        } else if (kind === 'squirrel') {
          a = new WoodenSquirrel({ isGolden, mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'rabbit') {
          a = new WoodenRabbit({ isGolden, mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'marmot') {
          a = new WoodenMarmot({ isGolden, mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'hawk') {
          a = new WoodenHawk({ isGolden, mode, position: new THREE.Vector3(e.x, e.y, e.z), dirX, yOffset });
        } else if (kind === 'monkey') {
          a = new WoodenMonkey({ isGolden, mode, position: new THREE.Vector3(e.x, e.y, e.z), dirX, yOffset });
        } else if (kind === 'snake') {
          a = new WoodenSnake({ isGolden, mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'frog') {
          a = new WoodenFrog({ mode, position: new THREE.Vector3(e.x, e.y, e.z), dirX, yOffset });
        } else if (kind === 'snow_hare') {
          a = new WoodenSnowHare({ mode, position: new THREE.Vector3(e.x, e.y, e.z), dirX, yOffset });
        } else if (kind === 'butterfly') {
          a = new WoodenButterfly({ mode, position: new THREE.Vector3(e.x, e.y, e.z), dirX, yOffset });
        } else if (kind === 'shark') {
          a = new WoodenShark({ isGolden, mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'dolphin') {
          a = new WoodenDolphin({ mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'crab') {
          a = new WoodenCrab({ isGolden, mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'eel') {
          a = new WoodenEel({ isGolden, mode, position: new THREE.Vector3(e.x, 0, e.z), dirX, yOffset });
        } else if (kind === 'barracuda') {
          a = new WoodenBarracuda({ isGolden, mode, position: new THREE.Vector3(e.x, e.y, e.z), dirX, yOffset });
        } else if (kind === 'jellyfish') {
          a = new WoodenJellyfish({ mode, position: new THREE.Vector3(e.x, e.y, e.z), dirX, yOffset });
        } else if (kind === 'anglerfish') {
          a = new WoodenAnglerfish({ mode, position: new THREE.Vector3(e.x, e.y, e.z), dirX, yOffset });
        }
        if (a) {
          a.networkId = e.id;
          scene.add(a.group);
          targets.push(a);
          guestEntities.set(e.id, a);
        }
      }
      if (a && a.applyNetworkSnapshot) {
        a.applyNetworkSnapshot(e, isNew);
      }
    });

    for (const [id, a] of guestEntities.entries()) {
      if (!activeIds.has(id)) {
        a.destroy(scene);
        const idx = targets.indexOf(a);
        if (idx !== -1) targets.splice(idx, 1);
        guestEntities.delete(id);
      }
    }
  }
};

network.onPlayersChanged = (activePlayers, localId) => {
  updatePlayerRigLane(localId);

  if (scoreboard) {
    scoreboard.setData({
      isMultiplayer: network.isMultiplayer,
      localPlayerId: localId,
      activePlayers,
      playerNames,
      roomCode: network.roomCode,
    });
  }
  syncMenuAndHudState();
  if (network.isHost && network.isMultiplayer) {
    broadcastStateIfNeeded(true);
  }
};
network.onStatusChange = (msg) => {
  if (statusEl) statusEl.textContent = msg;
};

// --- Biome Picker & Lobby Buttons ---
if (btnBiomeForest) {
  btnBiomeForest.addEventListener('click', () => {
    sound.ensureContext();
    selectStartBiome('temperate');
  });
}
if (btnBiomeMountain) {
  btnBiomeMountain.addEventListener('click', () => {
    sound.ensureContext();
    selectStartBiome('mountain');
  });
}
if (btnBiomeJungle) {
  btnBiomeJungle.addEventListener('click', () => {
    sound.ensureContext();
    selectStartBiome('jungle');
  });
}
if (btnBiomeUnderwater) {
  btnBiomeUnderwater.addEventListener('click', () => {
    sound.ensureContext();
    selectStartBiome('underwater');
  });
}

btnSolo.addEventListener('click', () => {
  btnSolo.classList.add('active');
  btnHost.classList.remove('active');
  btnJoin.classList.remove('active');
  joinContainer.style.display = 'none';
  roomBanner.style.display = 'none';
  network.initSolo();
  clearAllTargets();
  lastGuestSyncSeq = 0;
  recentlyKilledGuestIds.clear();
  populateIdlePreview();
});

btnHost.addEventListener('click', async () => {
  btnHost.classList.add('active');
  btnSolo.classList.remove('active');
  btnJoin.classList.remove('active');
  joinContainer.style.display = 'none';
  try {
    const code = await network.hostRoom();
    roomBanner.style.display = 'flex';
    roomCodeVal.textContent = code;
    roomRole.textContent = 'Hosting (Center P1 Gold)';
  } catch (err) {
    alert(`Could not host: ${err.message}`);
    btnSolo.click();
  }
});

btnJoin.addEventListener('click', () => {
  btnJoin.classList.add('active');
  btnSolo.classList.remove('active');
  btnHost.classList.remove('active');
  joinContainer.style.display = 'flex';
  roomBanner.style.display = 'none';
  roomInput.focus();
});

async function submitJoinRoom() {
  const code = roomInput.value.trim();
  if (code.length !== 4) {
    alert('Please enter a 4-digit Room Code.');
    return;
  }
  try {
    const assigned = await network.joinRoom(code);
    clearAllTargets();
    lastGuestSyncSeq = 0;
    recentlyKilledGuestIds.clear();
    const typedName = playerNameInput ? playerNameInput.value : '';
    const cleanName = savePlayerName(sanitizePlayerName(typedName || loadSavedPlayerName(`Player ${assigned}`), `Player ${assigned}`));
    playerNames[assigned] = cleanName;
    if (playerNameInput) playerNameInput.value = cleanName;
    if (menuNameInput) menuNameInput.value = cleanName;
    network.sendPlayerName(cleanName);
    roomBanner.style.display = 'flex';
    roomCodeVal.textContent = code;
    roomRole.textContent = `Player ${assigned} (${cleanName})`;
    joinContainer.style.display = 'none';
    syncMenuAndHudState();
  } catch (err) {
    alert(`Failed to join: ${err.message}`);
  }
}

btnConnect.addEventListener('click', submitJoinRoom);
roomInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitJoinRoom();
});

// --- Mouse Controls ---
const mouseRaycaster = new THREE.Raycaster();
const mouseCoords = new THREE.Vector2();
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 8.2);
const aimIntersection = new THREE.Vector3();

window.addEventListener('mousemove', (e) => {
  if (renderer.xr.isPresenting) return;
  if (crosshairEl) {
    crosshairEl.style.left = `${e.clientX}px`;
    crosshairEl.style.top = `${e.clientY}px`;
  }
  mouseCoords.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseCoords.y = -(e.clientY / window.innerHeight) * 2 + 1;
  mouseRaycaster.setFromCamera(mouseCoords, camera);
  if (mouseRaycaster.ray.intersectPlane(aimPlane, aimIntersection)) {
    if (pistol) pistol.setDesktopAim(aimIntersection);
  }
});

window.addEventListener('pointerdown', (e) => {
  if (renderer.xr.isPresenting) return;
  if (
    e.button === 0 &&
    !e.target.closest('#hud') &&
    !e.target.closest('#btn-open-menu') &&
    !e.target.closest('#menu-modal') &&
    !isDesktopMenuOpen()
  ) {
    isTriggerHeld = true;
    autoFireTimer = UZI_FIRE_INTERVAL;
    handleShot();
  }
});

if (playerNameInput) {
  playerNameInput.addEventListener('input', (e) => updateLocalPlayerName(e.target.value));
}
if (btnOpenMenu) {
  btnOpenMenu.addEventListener('click', () => {
    if (isDesktopMenuOpen()) closeDesktopMenuModal();
    else openDesktopMenuModal();
  });
}
if (btnMenuClose) {
  btnMenuClose.addEventListener('click', () => executeMenuAction('resume'));
}
if (btnMenuResume) {
  btnMenuResume.addEventListener('click', () => executeMenuAction('resume'));
}
if (btnMenuPause) {
  btnMenuPause.addEventListener('click', () => executeMenuAction('toggle_pause'));
}
if (btnMenuRestart) {
  btnMenuRestart.addEventListener('click', () => executeMenuAction('restart'));
}
if (btnMenuSaveName && menuNameInput) {
  btnMenuSaveName.addEventListener('click', () => updateLocalPlayerName(menuNameInput.value));
  menuNameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') updateLocalPlayerName(menuNameInput.value);
  });
}
if (btnMenuAmbience) {
  btnMenuAmbience.addEventListener('click', () => executeMenuAction('cycle_ambience'));
}
menuBiomeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!network.isHost) return;
    const b = btn.dataset.biome;
    if (!b) return;
    selectedStartBiome = b;
    isPaused = false;
    if (gameState === 'IDLE' || gameState === 'MATCH_COMPLETE') selectStartBiome(b);
    else startMatch();
    broadcastStateIfNeeded(true);
    syncMenuAndHudState();
  });
});

window.addEventListener('keydown', (e) => {
  if (renderer.xr.isPresenting) return;
  const activeTag = document.activeElement?.tagName;
  if (e.key === 'Escape') {
    if (isDesktopMenuOpen()) closeDesktopMenuModal();
    else openDesktopMenuModal();
  } else if ((e.key === 'm' || e.key === 'M') && activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
    if (isDesktopMenuOpen()) closeDesktopMenuModal();
    else openDesktopMenuModal();
  }
});

window.addEventListener('pointerup', () => {
  isTriggerHeld = false;
});
window.addEventListener('pointercancel', () => {
  isTriggerHeld = false;
});
window.addEventListener('blur', () => {
  isTriggerHeld = false;
});

// --- WebXR Both-Hand Controllers ---
let activeSession = null;
let controller0 = null;
let controller1 = null;
let activeController = null;
let userPinnedHand = false;
const controllerMeta = new Map();

function attachPistolToController(ctrl) {
  if (!ctrl) return;
  activeController = ctrl;
  const meta = controllerMeta.get(ctrl);
  if (pistol) pistol.attachToController(ctrl, meta ? meta.handedness : 'right');
}

function registerXRController(ctrl) {
  ctrl.addEventListener('connected', (event) => {
    const handedness = event.data && event.data.handedness ? event.data.handedness : 'unknown';
    controllerMeta.set(ctrl, { handedness, connected: true });
    if (activeSession && (!activeController || (handedness === 'right' && !userPinnedHand))) {
      attachPistolToController(ctrl);
    }
  });

  ctrl.addEventListener('disconnected', () => {
    if (ctrl === activeController) isTriggerHeld = false;
    const meta = controllerMeta.get(ctrl);
    if (meta) meta.connected = false;
    if (ctrl === activeController) {
      activeController = null;
      userPinnedHand = false;
      const other = [controller0, controller1].find((c) => {
        const m = controllerMeta.get(c);
        return c !== ctrl && m && m.connected;
      });
      if (other) attachPistolToController(other);
    }
  });

  ctrl.addEventListener('squeezestart', () => {
    if (ctrl !== activeController) {
      userPinnedHand = true;
      attachPistolToController(ctrl);
    }
  });

  ctrl.addEventListener('selectstart', () => {
    if (ctrl !== activeController) {
      userPinnedHand = true;
      attachPistolToController(ctrl);
    }
    isTriggerHeld = true;
    autoFireTimer = UZI_FIRE_INTERVAL;
    handleShot();
  });

  ctrl.addEventListener('selectend', () => {
    if (ctrl === activeController) {
      isTriggerHeld = false;
    }
  });

  playerRig.add(ctrl);
}

function setupXRControllers() {
  controller0 = renderer.xr.getController(0);
  controller1 = renderer.xr.getController(1);
  registerXRController(controller0);
  registerXRController(controller1);

  renderer.xr.addEventListener('sessionstart', () => {
    activeSession = renderer.xr.getSession();
    if (renderer.xr.setFoveation) renderer.xr.setFoveation(1.0);
    const rightCtrl = [controller0, controller1].find((c) => {
      const m = controllerMeta.get(c);
      return m && m.connected && m.handedness === 'right';
    });
    const anyCtrl = [controller0, controller1].find((c) => {
      const m = controllerMeta.get(c);
      return m && m.connected;
    });
    attachPistolToController(rightCtrl || anyCtrl || controller0);
    if (crosshairEl) crosshairEl.style.display = 'none';
  });

  renderer.xr.addEventListener('sessionend', () => {
    isTriggerHeld = false;
    activeSession = null;
    activeController = null;
    userPinnedHand = false;
    if (pistol) pistol.attachToDesktop();
    if (crosshairEl) crosshairEl.style.display = 'block';
  });
}

async function checkXRSupport() {
  if ('xr' in navigator) {
    try {
      const arSupported = await navigator.xr.isSessionSupported('immersive-ar');
      const vrSupported = await navigator.xr.isSessionSupported('immersive-vr');
      if (btnAR) {
        btnAR.disabled = !arSupported;
        if (arSupported) btnAR.textContent = 'Enter AR (Passthrough)';
      }
      if (btnVR) {
        btnVR.disabled = !vrSupported;
        if (vrSupported) btnVR.textContent = 'Enter VR';
      }
      if (statusEl) {
        statusEl.textContent =
          arSupported || vrSupported ? 'Meta Quest ready. Enter AR or play Desktop.' : 'Desktop browser mode active.';
      }
    } catch (_) {
      if (statusEl) statusEl.textContent = 'Desktop browser mode active.';
    }
  } else if (statusEl) {
    statusEl.textContent = 'Desktop browser mode active.';
  }
}

async function startXRSession(mode = 'immersive-ar') {
  sound.ensureContext();
  if (!navigator.xr) return;
  try {
    const session = await navigator.xr.requestSession(mode, {
      requiredFeatures: ['local-floor'],
      optionalFeatures: ['dom-overlay', 'hand-tracking'],
      domOverlay: { root: document.body },
    });
    renderer.xr.setSession(session);
  } catch (err) {
    console.warn(`Could not start ${mode}:`, err);
  }
}

if (btnAR) btnAR.addEventListener('click', () => startXRSession('immersive-ar'));
if (btnVR) btnVR.addEventListener('click', () => startXRSession('immersive-vr'));

// --- Main Loop (Single AnimationLoop Registration) ---
let lastFrameTime = performance.now();
let elapsedTime = 0;
let syncTimer = 0;
let poseTimer = 0;
const _tmpCamPos = new THREE.Vector3();
const _tmpCamQuat = new THREE.Quaternion();
const _tmpPistolPos = new THREE.Vector3();
const _tmpPistolQuat = new THREE.Quaternion();

function animate(currentTime) {
  const now = typeof currentTime === 'number' && currentTime > 0 ? currentTime : performance.now();
  const dt = Math.max(0, Math.min((now - lastFrameTime) * 0.001, 0.08));
  lastFrameTime = now;
  elapsedTime += dt;

  if (activeSession && activeSession.inputSources && gameMenu) {
    let menuBtnDown = false;
    for (const src of activeSession.inputSources) {
      if (src.gamepad && src.gamepad.buttons && src.gamepad.buttons[5]?.pressed) {
        menuBtnDown = true;
        break;
      }
    }
    if (menuBtnDown && !prevMenuBtnPressed) {
      gameMenu.toggle(playerRig.position.x);
      syncMenuAndHudState();
    }
    prevMenuBtnPressed = menuBtnDown;
  }

  const effectiveDt = isPaused ? 0 : dt;

  if (!isPaused && network.isHost) {
    if (
      gameState === 'ROUND_1' ||
      gameState === 'ROUND_2' ||
      gameState === 'ROUND_3' ||
      gameState === 'ROUND_4' ||
      gameState === 'BONUS_1' ||
      gameState === 'BONUS_2' ||
      gameState === 'BONUS_3' ||
      gameState === 'BONUS_4'
    ) {
      roundTimer -= effectiveDt;
      const sec = Math.ceil(roundTimer);
      if (sec <= 5 && sec > 0 && sec !== lastTickSecond) {
        lastTickSecond = sec;
        sound.playCountdownTick();
      }
      if (
        (gameState === 'ROUND_1' ||
          gameState === 'ROUND_2' ||
          gameState === 'ROUND_3' ||
          gameState === 'ROUND_4') &&
        !goldenSpawnedThisRound &&
        roundTimer <= goldenSpawnThreshold &&
        roundTimer > 3.0
      ) {
        goldenSpawnedThisRound = true;
        const { label: goldName } = spawnGoldenAnimal();
        const goldMsg = `★ GOLDEN ${goldName} APPEARED! CATCH IT FAST (+500/+600)! ★`;
        const goldFx = { type: 'fx', fxType: 'gold_spawn', text: goldMsg };
        executeFx(goldFx);
        network.broadcast(goldFx);
      }
      if (roundTimer <= 0) {
        roundTimer = 0;
        if (gameState === 'ROUND_1') startBossAttack('bear');
        else if (gameState === 'ROUND_2') startBossAttack('yeti');
        else if (gameState === 'ROUND_3') startBossAttack('gorilla');
        else if (gameState === 'ROUND_4') startBossAttack('kraken');
        else if (gameState === 'BONUS_1') enterBetweenRounds('mountain');
        else if (gameState === 'BONUS_2') enterBetweenRounds('jungle');
        else if (gameState === 'BONUS_3') enterBetweenRounds('underwater');
        else if (gameState === 'BONUS_4') finishMatch();
      }
    }

    if (gameState === 'IDLE' || gameState === 'MATCH_COMPLETE') {
      let primaryCount = 0;
      let critterCount = 0;
      targets.forEach((a) => {
        if (!a.isAlive) return;
        if (a.isBonus) critterCount++;
        else primaryCount++;
      });
      if (primaryCount < 2) spawnPrimaryAnimal(Math.random() < 0.55);
      if (critterCount < 2) spawnCritter(null, Math.random() < 0.5);
    } else if (
      gameState === 'ROUND_1' ||
      gameState === 'ROUND_2' ||
      gameState === 'ROUND_3' ||
      gameState === 'ROUND_4'
    ) {
      let primaryCount = 0;
      let critterCount = 0;
      targets.forEach((a) => {
        if (!a.isAlive) return;
        if (a.isBonus) critterCount++;
        else primaryCount++;
      });
      if (primaryCount < 4) spawnPrimaryAnimal(Math.random() < 0.65);
      if (critterCount < 3) spawnCritter(null, Math.random() < 0.45);
    } else if (
      gameState === 'BONUS_1' ||
      gameState === 'BONUS_2' ||
      gameState === 'BONUS_3' ||
      gameState === 'BONUS_4'
    ) {
      const bNum =
        gameState === 'BONUS_4' ? 4 : gameState === 'BONUS_3' ? 3 : gameState === 'BONUS_2' ? 2 : 1;
      const desired = bNum === 3 || bNum === 4 ? 18 : 14;
      const alive = targets.filter((a) => a.isAlive).length;
      for (let k = alive; k < desired; k++) {
        if (bNum === 4) {
          const jellies = targets.filter((a) => a.isAlive && a.kind === 'jellyfish').length;
          spawnBonusSwarmTarget(4, jellies < 10 ? 'jellyfish' : 'anglerfish');
        } else {
          spawnBonusSwarmTarget(bNum);
        }
      }
    }
  }

  if (!isPaused && !(gameMenu && gameMenu.isMenuOpen()) && isTriggerHeld && pistol && pistol.weaponMode === 'uzi') {
    autoFireTimer -= dt;
    if (autoFireTimer <= 0) {
      autoFireTimer = UZI_FIRE_INTERVAL;
      handleShot();
    }
  }

  if (!isPaused && bonusWeather) {
    bonusWeather.update(effectiveDt);
  }

  if (!isPaused) {
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      if (network.isHost || !guestEntities.has(t.networkId)) {
        t.update(effectiveDt);
      } else if (t.updateGuest) {
        t.updateGuest(effectiveDt);
      }
      const shouldRemove = t.isBoss ? t.readyToRemove : !t.isAlive;
      if (shouldRemove) {
        if (network.isHost && t.escaped && !t.isBoss) {
          recentlyEscaped.set(t.networkId, {
            ts: now,
            kind: t.kind,
            isBuck: Boolean(t.isBuck),
            isBonus: Boolean(t.isBonus),
            isGolden: Boolean(t.isGolden),
            hp: t.hp,
            speed: t.speed || 2.5,
            x: t.group.position.x,
            y: t.group.position.y,
            z: t.group.position.z,
          });
        }
        t.destroy(scene);
        targets.splice(i, 1);
      }
    }
    if (network.isHost && recentlyEscaped.size > 0) {
      for (const [eid, rec] of recentlyEscaped.entries()) {
        if (now - rec.ts > 400) recentlyEscaped.delete(eid);
      }
    }

    if (
      network.isHost &&
      (gameState === 'BOSS_1' ||
        gameState === 'BOSS_2' ||
        gameState === 'BOSS_3' ||
        gameState === 'BOSS_4')
    ) {
      for (let i = activeBosses.length - 1; i >= 0; i--) {
        const b = activeBosses[i];
        if (b && b.isAlive && !b.isFalling && b.hasReachedCounter) {
          triggerBossBreach(b);
        }
      }
    }
  }

  if (bearMaulScare && bearMaulScare.active) {
    bearMaulScare.update(dt, camera);
  }

  if (gameMenu) gameMenu.update(dt);
  const shellMeshes = stage ? stage.getShellMeshes() : [];
  const menuHitboxes = gameMenu ? gameMenu.getActiveHitboxes() : [];
  const menuOpen = gameMenu ? gameMenu.isMenuOpen() : false;
  if (pistol) {
    pistol.update(dt, targets, scoreboard ? scoreboard.targetHitbox : null, shellMeshes, menuHitboxes, menuOpen);
  }
  if (particles) particles.update(dt);
  if (scoreboard) {
    scoreboard.setData({
      scores: playerScores,
      allPops: playerPops,
      playerNames,
      isPaused,
      score: playerScores[network.playerId] || 0,
      pops: playerPops[network.playerId] || 0,
      timeLeft: roundTimer,
    });
    scoreboard.update(dt);
  }
  if (counter) {
    counter.setScoreData({
      isMultiplayer: network.isMultiplayer,
      activePlayers: network.activePlayers,
      playerNames,
      playerScores,
      playerPops,
      localPlayerId: network.playerId,
      isPaused,
    });
    counter.update(elapsedTime);
  }
  if (stage) stage.update(elapsedTime);

  remoteAvatars.forEach((avatar) => avatar.tick());

  if (network.isMultiplayer) {
    syncTimer += dt;
    if (network.isHost && syncTimer >= 0.05) {
      syncTimer = 0;
      broadcastSyncSnapshot();
      broadcastStateIfNeeded();
    }

    poseTimer += dt;
    if (poseTimer >= 0.066) {
      poseTimer = 0;
      camera.getWorldPosition(_tmpCamPos);
      camera.getWorldQuaternion(_tmpCamQuat);
      if (pistol) {
        pistol.group.getWorldPosition(_tmpPistolPos);
        pistol.group.getWorldQuaternion(_tmpPistolQuat);
      }
      network.sendPose({
        type: 'pose',
        playerId: network.playerId,
        cameraPos: [r3(_tmpCamPos.x), r3(_tmpCamPos.y), r3(_tmpCamPos.z)],
        cameraRot: [r3(_tmpCamQuat.x), r3(_tmpCamQuat.y), r3(_tmpCamQuat.z), r3(_tmpCamQuat.w)],
        pistolPos: [r3(_tmpPistolPos.x), r3(_tmpPistolPos.y), r3(_tmpPistolPos.z)],
        pistolRot: [r3(_tmpPistolQuat.x), r3(_tmpPistolQuat.y), r3(_tmpPistolQuat.z), r3(_tmpPistolQuat.w)],
      });
    }
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

async function boot() {
  if (statusEl) statusEl.textContent = 'Loading painted wood gallery cutouts…';
  try {
    await loadAllAssets();
  } catch (err) {
    console.warn('[Assets] Preload warning:', err);
  }

  stage = new WoodenStage(scene);
  bonusWeather = new BonusWeatherSystem(scene, { hemiLight, keyLight, warmFillNear, warmFillFar });
  counter = new WoodenCounter(scene);
  scoreboard = new Scoreboard(scene);
  gameMenu = new GameMenu(scene);
  pistol = new VintagePistol(scene, camera);
  particles = new WoodParticleManager(scene);
  bearMaulScare = new BearMaulScare(scene);

  pistol.attachToDesktop();
  setupXRControllers();
  checkXRSupport();

  if (playerNameInput) playerNameInput.value = playerNames[1];
  if (menuNameInput) menuNameInput.value = playerNames[1];

  sound.init();
  applyBiomePresentation(selectedStartBiome);
  populateIdlePreview();
  syncMenuAndHudState();

  lastFrameTime = performance.now();
  renderer.setAnimationLoop(animate);
}

boot().catch((err) => {
  console.error('[Boot] Initialization error:', err);
});
