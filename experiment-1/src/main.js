import * as THREE from 'three';
import { sound } from './audio.js';
import { ParticleManager } from './particles.js';
import {
  BalloonDeer,
  BalloonSquirrel,
  BalloonHare,
  BalloonMonkey,
  BalloonSnake,
  BalloonHawk,
  BalloonMarmot,
  BalloonRabbit,
  BalloonDog,
  BalloonDuck,
  FIELD_BOUNDS,
} from './balloonDeer.js';
import { BalloonBear, BalloonGorilla, BalloonYeti } from './balloonBear.js';
import { BalloonForest } from './balloonForest.js';
import { GalleryCounter } from './galleryCounter.js';
import { Scoreboard } from './scoreboard.js';
import { CorkPistol } from './pistol.js';
import { NetworkManager, PLAYER_CONFIGS } from './network.js';

// --- DOM Elements ---
const statusEl = document.getElementById('status');
const btnVR = document.getElementById('btn-vr');
const btnAR = document.getElementById('btn-ar');
const crosshairEl = document.getElementById('crosshair');
const hudEl = document.getElementById('hud');

// Multiplayer DOM Elements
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

// --- Three.js Scene, Camera, Renderer ---
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x526158, 0.042);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 100);
camera.position.set(0, 1.6, 0.0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;
renderer.xr.enabled = true;
if (renderer.xr.setFoveation) renderer.xr.setFoveation(1.0);
document.body.appendChild(renderer.domElement);

// --- WebXR Controllers Setup ---
const controller0 = renderer.xr.getController(0);
const controller1 = renderer.xr.getController(1);

// --- Side-by-side Player Rig (P1 x=0.0, P2 x=-1.35, P3 x=+1.35) ---
const playerRig = new THREE.Group();
scene.add(playerRig);
playerRig.add(camera);
playerRig.add(controller0);
playerRig.add(controller1);

// --- Lighting ---
const hemiLight = new THREE.HemisphereLight(0xffedd5, 0x1e293b, 1.15);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
sunLight.position.set(4, 9, 3);
scene.add(sunLight);

const counterLantern = new THREE.PointLight(0xf59e0b, 1.6, 7.5);
counterLantern.position.set(0, 2.3, -1.4);
scene.add(counterLantern);

// --- Build Game World Systems ---
const particles = new ParticleManager(scene);
const forest = new BalloonForest(scene);
const counter = new GalleryCounter(scene);
const scoreboard = new Scoreboard(scene);
const pistol = new CorkPistol(scene, camera);

pistol.attachToDesktop();

// Start looping woodland ambience on first user interaction
function initAmbience() {
  sound.setBiomeAmbience(currentBiome);
}
window.addEventListener('click', initAmbience, { once: true });
window.addEventListener('keydown', initAmbience, { once: true });
window.addEventListener('pointerdown', initAmbience, { once: true });

// --- Multiplayer Network Manager ---
const network = new NetworkManager();

let playerScores = { 1: 0, 2: 0, 3: 0 };
let playerPops = { 1: 0, 2: 0, 3: 0 };
let nextEntityId = 1;
const guestEntities = new Map();

// --- Stylized Remote Player Avatars (VR Visor, Floating Badge, Colored Pistol, Realtime Laser) ---
function createRemoteAvatar(playerId) {
  const cfg = PLAYER_CONFIGS[playerId];
  const group = new THREE.Group();
  scene.add(group);
  group.visible = false;

  // 1. Head & Sleek VR Visor Group
  const headGroup = new THREE.Group();
  headGroup.position.set(cfg.laneX, 1.6, 0.0);
  group.add(headGroup);

  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.18,
    metalness: 0.85,
  });
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.095, 0.12), visorMat);
  visor.position.set(0, 0, -0.02);
  headGroup.add(visor);

  // Glowing player-color visor accent stripe
  const trimMat = new THREE.MeshBasicMaterial({ color: cfg.colorHex });
  const visorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.016, 0.01), trimMat);
  visorTrim.position.set(0, 0.01, -0.082);
  headGroup.add(visorTrim);

  // Sturdy headband strap
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.038, 0.18), strapMat);
  strap.position.set(0, 0, 0.02);
  headGroup.add(strap);

  // Floating Name Badge Canvas directly above visor
  const badgeCanvas = document.createElement('canvas');
  badgeCanvas.width = 256;
  badgeCanvas.height = 64;
  const bCtx = badgeCanvas.getContext('2d');
  bCtx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  if (bCtx.roundRect) bCtx.roundRect(4, 4, 248, 56, 12);
  else bCtx.rect(4, 4, 248, 56);
  bCtx.fill();
  bCtx.strokeStyle = cfg.colorCss;
  bCtx.lineWidth = 4;
  bCtx.stroke();

  bCtx.font = '900 28px "Impact", -apple-system, sans-serif';
  bCtx.fillStyle = cfg.colorCss;
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillText(`${cfg.label} [${cfg.role}]`, 128, 32);

  const badgeTex = new THREE.CanvasTexture(badgeCanvas);
  const badgeMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.105),
    new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true, side: THREE.DoubleSide })
  );
  badgeMesh.position.set(0, 0.18, 0);
  headGroup.add(badgeMesh);

  // 2. Remote Cork Pistol & Realtime Laser Sight
  const pistolGroup = new THREE.Group();
  pistolGroup.position.set(cfg.laneX + 0.18, 1.35, -0.35);
  group.add(pistolGroup);

  const pGrip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.09, 0.045), new THREE.MeshStandardMaterial({ color: 0x4a2816 }));
  pGrip.rotation.x = -0.35;
  pGrip.position.set(0, -0.04, 0.02);
  pistolGroup.add(pGrip);

  const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.042, 0.12), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.25 }));
  pFrame.position.set(0, 0.01, -0.02);
  pistolGroup.add(pFrame);

  const pBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.18, 8),
    new THREE.MeshStandardMaterial({ color: cfg.colorHex, metalness: 0.85, roughness: 0.2 })
  );
  pBarrel.rotateX(-Math.PI / 2);
  pBarrel.position.set(0, 0.022, -0.11);
  pistolGroup.add(pBarrel);

  // Realtime Colored Laser Beam
  const beamGeom = new THREE.CylinderGeometry(0.0012, 0.0012, 1.0, 6);
  beamGeom.rotateX(-Math.PI / 2);
  beamGeom.translate(0, 0, -0.5);
  const beamMat = new THREE.MeshBasicMaterial({
    color: cfg.colorHex,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const laserBeam = new THREE.Mesh(beamGeom, beamMat);
  laserBeam.position.set(0, 0.022, -0.21);
  laserBeam.scale.set(1, 1, 12.0);
  pistolGroup.add(laserBeam);

  // Realtime Colored Laser Dot
  const dotMat = new THREE.MeshBasicMaterial({ color: cfg.colorHex, transparent: true, opacity: 0.9 });
  const laserDot = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), dotMat);
  scene.add(laserDot);
  laserDot.visible = false;

  const targetHeadPos = new THREE.Vector3(cfg.laneX, 1.6, 0);
  const targetHeadRot = new THREE.Quaternion();
  const targetPistolPos = new THREE.Vector3(cfg.laneX + 0.18, 1.35, -0.35);
  const targetPistolRot = new THREE.Quaternion();

  return {
    playerId,
    cfg,
    group,
    headGroup,
    pistolGroup,
    laserBeam,
    laserDot,
    targetHeadPos,
    targetHeadRot,
    targetPistolPos,
    targetPistolRot,
    setPose(head, pistolData) {
      if (head && head.p && head.q) {
        targetHeadPos.set(head.p[0], head.p[1], head.p[2]);
        targetHeadRot.set(head.q[0], head.q[1], head.q[2], head.q[3]);
      }
      if (pistolData && pistolData.p) {
        targetPistolPos.set(pistolData.p[0], pistolData.p[1], pistolData.p[2]);
        if (pistolData.q) {
          targetPistolRot.set(pistolData.q[0], pistolData.q[1], pistolData.q[2], pistolData.q[3]);
        } else if (pistolData.aim) {
          const aimDir = new THREE.Vector3(pistolData.aim[0], pistolData.aim[1], pistolData.aim[2]);
          targetPistolRot.setFromUnitVectors(new THREE.Vector3(0, 0, -1), aimDir);
        }
      }
    },
    update(dt) {
      if (!group.visible) {
        laserDot.visible = false;
        return;
      }
      headGroup.position.lerp(targetHeadPos, 0.45);
      headGroup.quaternion.slerp(targetHeadRot, 0.45);

      pistolGroup.position.lerp(targetPistolPos, 0.45);
      pistolGroup.quaternion.slerp(targetPistolRot, 0.45);

      // Project laser dot along pistol forward direction
      const muzzleWorld = new THREE.Vector3(0, 0.022, -0.21).applyMatrix4(pistolGroup.matrixWorld);
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(pistolGroup.getWorldQuaternion(new THREE.Quaternion())).normalize();

      laserDot.position.copy(muzzleWorld).addScaledVector(fwd, 11.0);
      laserDot.visible = true;
      laserBeam.scale.z = 11.0;
    },
    setVisible(vis) {
      group.visible = vis;
      if (!vis) laserDot.visible = false;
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
  pistol.setPlayerColor(cfg.colorHex);

  // Update remote avatars visibility: visible only if active and not local player
  remoteAvatars.forEach((avatar, pid) => {
    const isConnected = network.activePlayers.includes(pid);
    const isRemote = pid !== network.playerId;
    avatar.setVisible(isConnected && isRemote && network.isMultiplayer);
  });
}

// --- Game State & Match Structure ---
// States: 'IDLE' | 'ROUND_1' | 'BOSS_1' | 'BONUS_1' | 'INTERMISSION_1' | 'ROUND_2' | 'BOSS_2' | 'BONUS_2' | 'INTERMISSION_2' | 'ROUND_3' | 'BOSS_3' | 'BONUS_3' | 'MATCH_COMPLETE' | 'GAME_OVER'
let gameState = 'IDLE';
let currentRound = 1;
let currentBiome = 'temperate';
let roundTimer = 40.0;
let lastTickSecond = -1;

const animals = [];
let activeBoss = null;
let activeBear = null;

// Population targets for regular hunting rounds
const TARGET_DEER_COUNT = 5;
let deerSpawnTimer = 0;

// Population targets for 20s Bonus Rounds
const TARGET_BONUS_CRITTERS = 8;
let bonusSpawnTimer = 0;

// Network Broadcast Intervals
let snapshotTimer = 0;
let poseTimer = 0;

// --- Spawning Logic ---
function spawnDeer(fromCover = true) {
  const maleKind = currentBiome === 'tropical' ? 'boar' : currentBiome === 'mountain' ? 'ibex' : 'buck';
  const livingMales = animals.filter((a) => a.isAlive && a.kind === maleKind).length;
  const isBuck = livingMales < 2 ? true : Math.random() < 0.52;

  const coverSpots = forest.getTreeSpawnSpots();
  const obstacles = forest.getObstacles();
  const candidates = [];

  for (let i = 0; i < coverSpots.length; i++) {
    candidates.push({ x: coverSpots[i].x, z: coverSpots[i].z });
  }
  candidates.push(
    { x: -5.8, z: -4.2 },
    { x: -5.8, z: -6.8 },
    { x: -5.8, z: -9.5 },
    { x: 5.8, z: -4.2 },
    { x: 5.8, z: -6.8 },
    { x: 5.8, z: -9.5 },
    { x: -3.2, z: -11.4 },
    { x: 0.0, z: -11.4 },
    { x: 3.2, z: -11.4 }
  );

  // Shuffle candidates
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
  }

  let chosen = null;
  let bestScore = -1;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    let minAnimalDist = 999;
    for (let j = 0; j < animals.length; j++) {
      const a = animals[j];
      if (!a.isAlive) continue;
      const d = Math.hypot(c.x - a.group.position.x, c.z - a.group.position.z);
      if (d < minAnimalDist) minAnimalDist = d;
    }

    let minObsDist = 999;
    for (let j = 0; j < obstacles.length; j++) {
      const ob = obstacles[j];
      const d = Math.hypot(c.x - ob.x, c.z - ob.z) - (ob.radius || 0.4);
      if (d < minObsDist) minObsDist = d;
    }

    if (minAnimalDist >= 2.2 && minObsDist >= 0.45) {
      chosen = c;
      break;
    }
    const score = Math.min(minAnimalDist, 4.0) + Math.min(minObsDist, 1.0);
    if (score > bestScore) {
      bestScore = score;
      chosen = c;
    }
  }

  const x = chosen ? chosen.x : -5.8;
  const z = chosen ? chosen.z : -6.5;
  const heading = Math.atan2(0 - x, -6.5 - z) + (Math.random() - 0.5) * 0.35;

  const deer = new BalloonDeer({
    isBuck,
    position: new THREE.Vector3(x, 0, z),
    heading,
    initialState: 'CAUTIOUS_WALK',
    biome: currentBiome,
  });

  deer.networkId = nextEntityId++;
  scene.add(deer.group);
  animals.push(deer);
  return deer;
}

function spawnBonusCritter() {
  let x, z, heading;
  let critter;

  if (currentBiome === 'mountain' && Math.random() < 0.5) {
    // Marmot: pops up behind snowy boulders!
    const spots = forest.getPopUpSpots();
    if (spots.length > 0) {
      const sp = spots[Math.floor(Math.random() * spots.length)];
      x = sp.x;
      z = sp.z;
    } else {
      x = (Math.random() - 0.5) * 6.0;
      z = -6.0 - Math.random() * 4.0;
    }
    heading = (Math.random() - 0.5) * 0.8;
    critter = new BalloonMarmot({ position: new THREE.Vector3(x, 0, z), heading, isBonus: true });
  } else {
    // All other critters (Squirrel, Rabbit/Hare, Monkey, Snake, Hawk):
    // Spawn from dense edges (x = -5.8 or +5.8, or z = -11.5), heading inward!
    const sideRoll = Math.random();
    if (sideRoll < 0.45) {
      x = -5.8;
      z = -3.8 - Math.random() * 6.5;
      heading = Math.PI * 0.5 + (Math.random() - 0.5) * 0.4; // inward +X
    } else if (sideRoll < 0.9) {
      x = 5.8;
      z = -3.8 - Math.random() * 6.5;
      heading = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.4; // inward -X
    } else {
      x = (Math.random() - 0.5) * 7.0;
      z = -11.4;
      heading = (Math.random() - 0.5) * 0.6; // inward +Z
    }

    const pos = new THREE.Vector3(x, 0, z);

    if (currentBiome === 'temperate') {
      if (Math.random() < 0.5) {
        critter = new BalloonSquirrel({ position: pos, heading, isBonus: true });
      } else {
        critter = new BalloonRabbit({ position: pos, heading, isBonus: true });
      }
    } else if (currentBiome === 'tropical') {
      if (Math.random() < 0.5) {
        critter = new BalloonMonkey({ position: pos, heading, isBonus: true });
      } else {
        critter = new BalloonSnake({ position: pos, heading, isBonus: true });
      }
    } else {
      // mountain Hawk
      critter = new BalloonHawk({
        position: new THREE.Vector3(x, 2.5 + Math.random() * 0.6, z),
        heading,
        isBonus: true,
      });
    }
  }

  critter.networkId = nextEntityId++;
  scene.add(critter.group);
  animals.push(critter);
  return critter;
}

function clearAllAnimals() {
  for (let i = animals.length - 1; i >= 0; i--) {
    animals[i].destroy(scene);
  }
  animals.length = 0;
  guestEntities.clear();
  activeBoss = null;
  activeBear = null;
}

// Initial gallery wildlife
forest.setBiome('temperate');
sound.setBiomeAmbience('temperate');
for (let i = 0; i < 3; i++) {
  spawnDeer(true);
}

// --- Match Progression ---
function startMatch() {
  if (!network.isHost) return;
  playerScores = { 1: 0, 2: 0, 3: 0 };
  playerPops = { 1: 0, 2: 0, 3: 0 };
  startRound(1);
}

function startRound(roundNum) {
  if (!network.isHost) return;
  currentRound = roundNum;
  roundTimer = 40.0;
  lastTickSecond = -1;
  clearAllAnimals();

  let roundHeader = 'R1 TEMPERATE';
  let statusText = 'ROUND 1/3: HUNT WHITETAIL BUCKS! WATCH FOR DOES!';

  if (roundNum === 1) {
    currentBiome = 'temperate';
    gameState = 'ROUND_1';
    roundHeader = 'R1 TEMPERATE';
    statusText = 'ROUND 1/3: HUNT WHITETAIL BUCKS! WATCH FOR DOES!';
  } else if (roundNum === 2) {
    currentBiome = 'tropical';
    gameState = 'ROUND_2';
    roundHeader = 'R2 TROPICAL';
    statusText = 'ROUND 2/3: HUNT JUNGLE BOARS! WATCH FOR SOWS!';
  } else {
    currentBiome = 'mountain';
    gameState = 'ROUND_3';
    roundHeader = 'R3 MOUNTAINS';
    statusText = 'ROUND 3/3: HUNT ALPINE IBEXES! WATCH FOR FEMALES!';
  }

  forest.setBiome(currentBiome);
  sound.setBiomeAmbience(currentBiome);
  scoreboard.setTargetVisible(false);
  scoreboard.setData({
    round: roundHeader,
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: roundTimer,
    statusText,
    statusColor: '#fbbf24',
    isMultiplayer: network.isMultiplayer,
    localPlayerId: network.playerId,
    activePlayers: network.activePlayers,
    roomCode: network.roomCode,
  });

  sound.playStartFanfare();

  for (let i = 0; i < 3; i++) {
    spawnDeer(true);
  }
}

function startBonus(roundNum) {
  if (!network.isHost) return;
  roundTimer = 20.0;
  lastTickSecond = -1;
  bonusSpawnTimer = 0;
  clearAllAnimals();

  let roundHeader = 'BONUS: SQUIRREL/RABBIT';
  let statusText = 'BONUS ROUND: POP FAST SQUIRRELS & RABBITS! (+50)';

  if (roundNum === 1) {
    gameState = 'BONUS_1';
    roundHeader = 'BONUS: SQUIRREL/RABBIT';
    statusText = 'BEAR DEFEATED! BONUS: POP FAST SQUIRRELS & RABBITS! (+50)';
  } else if (roundNum === 2) {
    gameState = 'BONUS_2';
    roundHeader = 'BONUS: MONKEY/SNAKE';
    statusText = 'GORILLA DEFEATED! BONUS: POP MONKEYS & SLITHERING SNAKES! (+50)';
  } else {
    gameState = 'BONUS_3';
    roundHeader = 'BONUS: HAWK/MARMOT';
    statusText = 'YETI DEFEATED! BONUS: POP ALPINE HAWKS & MARMOTS! (+50)';
  }

  scoreboard.setTargetVisible(false);
  scoreboard.setData({
    round: roundHeader,
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: roundTimer,
    statusText,
    statusColor: '#38bdf8',
  });

  sound.playBonusDing();

  for (let i = 0; i < TARGET_BONUS_CRITTERS; i++) {
    spawnBonusCritter();
  }
}

function startBossAttack(roundNum) {
  if (!network.isHost) return;
  clearAllAnimals();
  roundTimer = 0;
  lastTickSecond = -1;

  let roundHeader = 'GRIZZLY ATTACK!';
  let statusText = 'GRIZZLY ATTACK! STOP IT BEFORE THE COUNTER!';
  let bossKind = 'bear';

  if (roundNum === 1) {
    gameState = 'BOSS_1';
    roundHeader = 'GRIZZLY ATTACK!';
    statusText = 'GRIZZLY ATTACK! STOP IT BEFORE THE COUNTER!';
    bossKind = 'bear';
    sound.playBearRoar();
    activeBoss = new BalloonBear({
      position: new THREE.Vector3(0, 0, -15.5),
      playerCount: network.activePlayers.length,
    });
  } else if (roundNum === 2) {
    gameState = 'BOSS_2';
    roundHeader = 'GORILLA ATTACK!';
    statusText = 'GORILLA ATTACK! STOP IT BEFORE THE COUNTER!';
    bossKind = 'gorilla';
    sound.playGorillaChestBeat();
    sound.playGorillaRoar();
    activeBoss = new BalloonGorilla({
      position: new THREE.Vector3(0, 0, -15.5),
      playerCount: network.activePlayers.length,
    });
  } else {
    gameState = 'BOSS_3';
    roundHeader = 'YETI ATTACK!';
    statusText = 'YETI ATTACK! STOP IT BEFORE THE COUNTER!';
    bossKind = 'yeti';
    sound.playYetiRoar();
    activeBoss = new BalloonYeti({
      position: new THREE.Vector3(0, 0, -15.5),
      playerCount: network.activePlayers.length,
    });
  }

  activeBear = activeBoss;
  scoreboard.setTargetVisible(false);
  scoreboard.setData({
    round: roundHeader,
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: 0,
    statusText,
    statusColor: '#ef4444',
  });

  activeBoss.networkId = nextEntityId++;
  scene.add(activeBoss.group);
  animals.push(activeBoss);
}

function startBearAttack() {
  startBossAttack(1);
}

function handleStartTargetHit(shooterPlayerId = 1) {
  if (!scoreboard.isTargetActive()) return;
  const targetPos = scoreboard.getTargetWorldPosition();
  particles.spawnPopBurst(targetPos, 0xef233c, 24);
  sound.playBalloonPop(true);

  if (!network.isHost) return;

  if (gameState === 'IDLE' || gameState === 'GAME_OVER' || gameState === 'MATCH_COMPLETE') {
    startMatch();
  } else if (gameState === 'INTERMISSION_1') {
    startRound(2);
  } else if (gameState === 'INTERMISSION_2') {
    startRound(3);
  }
}

// --- Synchronized Visual & Audio FX Execution ---
function executeFx(fx) {
  const point = fx.point ? new THREE.Vector3(...fx.point) : new THREE.Vector3();
  const origin = fx.origin ? new THREE.Vector3(...fx.origin) : null;
  const hitPoint = fx.hitPoint ? new THREE.Vector3(...fx.hitPoint) : null;
  const shooterCfg = PLAYER_CONFIGS[fx.playerId] || PLAYER_CONFIGS[1];

  // Render remote tracer if shot by teammate
  if (fx.playerId !== network.playerId && origin && hitPoint) {
    pistol.spawnRemoteTracer(origin, hitPoint, shooterCfg.colorHex);
  }

  if (fx.fxType === 'start_target') {
    const burstPos = fx.point ? new THREE.Vector3(...fx.point) : scoreboard.getTargetWorldPosition();
    particles.spawnPopBurst(burstPos, 0xef233c, 24);
    sound.playBalloonPop(true);
    return;
  }

  if (fx.fxType === 'wound') {
    particles.spawnAirLeakPuff(point, fx.color || 0xffffff, 14);
    particles.spawnScorePopup(point, fx.text, fx.textColor || '#f97316');
    scoreboard.setData({
      scores: playerScores,
      allPops: playerPops,
      score: playerScores[network.playerId] || 0,
      pops: playerPops[network.playerId] || 0,
      statusText: fx.text,
      statusColor: fx.textColor || '#f97316',
    });
    if (
      fx.sound === 'bear_flinch' ||
      fx.sound === 'gorilla_flinch' ||
      fx.sound === 'yeti_flinch' ||
      fx.sound === 'boss_flinch'
    ) {
      sound.playBossRoar(fx.kind);
    }
  } else if (fx.fxType === 'kill') {
    const isBoss = fx.kind === 'bear' || fx.kind === 'gorilla' || fx.kind === 'yeti';
    const burstCount = isBoss ? 45 : 24;
    particles.spawnPopBurst(point, fx.color || 0xd97706, burstCount);
    particles.spawnScorePopup(point, fx.text, fx.textColor || '#38bdf8');

    if (fx.sound === 'doe_fail') {
      sound.playDoeDeflate();
      sound.playEliminatedBuzzer();
    } else if (
      fx.sound === 'bear_slain' ||
      fx.sound === 'gorilla_slain' ||
      fx.sound === 'yeti_slain' ||
      fx.sound === 'boss_slain'
    ) {
      sound.playBalloonPop(true);
      sound.playBonusDing();
      sound.playRoundComplete();
    } else {
      sound.playBalloonPop(Boolean(fx.isBuck));
      if (fx.isBonus) {
        sound.playBonusDing();
      }
    }

    scoreboard.setData({
      scores: playerScores,
      allPops: playerPops,
      score: playerScores[network.playerId] || 0,
      pops: playerPops[network.playerId] || 0,
      statusText: fx.text,
      statusColor: fx.textColor || '#38bdf8',
    });
  }
}

// --- Host Authoritative Shot Validation ---
function handleAuthoritativeShot(shot) {
  if (!network.isHost) return;

  if (shot.hitStartTarget && scoreboard.isTargetActive()) {
    handleStartTargetHit(shot.playerId);
    const targetPos = scoreboard.getTargetWorldPosition();
    network.broadcast({
      type: 'fx',
      playerId: shot.playerId,
      fxType: 'start_target',
      point: [targetPos.x, targetPos.y, targetPos.z],
      origin: shot.origin,
      hitPoint: shot.hitPoint,
    });
    return;
  }

  const isActiveCombat =
    gameState === 'ROUND_1' ||
    gameState === 'ROUND_2' ||
    gameState === 'ROUND_3' ||
    gameState === 'BOSS_1' ||
    gameState === 'BOSS_2' ||
    gameState === 'BOSS_3' ||
    gameState === 'BEAR_ATTACK' ||
    gameState === 'BONUS_1' ||
    gameState === 'BONUS_2' ||
    gameState === 'BONUS_3';

  if (shot.targetId && isActiveCombat) {
    const targetAnimal = animals.find((a) => a.networkId === shot.targetId && a.isAlive);
    if (targetAnimal) {
      const popData = targetAnimal.pop(shot.part || 'body');
      if (popData) {
        const shooterId = shot.playerId;
        const curScore = playerScores[shooterId] || 0;
        playerScores[shooterId] = Math.max(-9999, curScore + popData.points);
        if (popData.isKilled && popData.points > 0) {
          playerPops[shooterId] = (playerPops[shooterId] || 0) + 1;
        }

        // BOSS SLAIN: +500 to killer, +200 SURVIVAL BONUS to all other active players!
        const isBossKind = popData.kind === 'bear' || popData.kind === 'gorilla' || popData.kind === 'yeti';
        if (isBossKind && popData.isFatal) {
          network.activePlayers.forEach((pid) => {
            if (pid !== shooterId) {
              playerScores[pid] = (playerScores[pid] || 0) + 200;
            }
          });
        }

        const cfg = PLAYER_CONFIGS[shooterId] || PLAYER_CONFIGS[1];
        const prefix = network.isMultiplayer ? `${cfg.label}: ` : '';
        const fullBonusText = `${prefix}${popData.bonusText}`;

        const isFemaleKind = (
          popData.kind === 'doe' ||
          popData.kind === 'sow' ||
          popData.kind === 'ibex_doe' ||
          popData.kind === 'hind' ||
          popData.kind === 'ewe'
        );

        const fxPayload = {
          type: 'fx',
          playerId: shooterId,
          fxType: popData.isKilled ? 'kill' : 'wound',
          point: [popData.position.x, popData.position.y, popData.position.z],
          color: popData.color,
          text: fullBonusText,
          textColor: isFemaleKind ? '#ef4444' : cfg.colorCss,
          origin: shot.origin,
          hitPoint: shot.hitPoint,
          isBuck: popData.isBuck,
          isBonus: popData.isBonus,
          sound: popData.sound,
          kind: popData.kind,
        };

        executeFx(fxPayload);
        network.broadcast(fxPayload);

        // Immediate replacement if bonus critter was popped to keep clearing lively!
        const inBonusRound =
          gameState === 'BONUS_1' || gameState === 'BONUS_2' || gameState === 'BONUS_3';
        if (inBonusRound && popData.isBonus) {
          spawnBonusCritter();
        }

        // Boss defeated -> Transition to corresponding Bonus round!
        if (isBossKind && popData.isFatal) {
          setTimeout(() => {
            if (gameState === 'BOSS_1' || gameState === 'BEAR_ATTACK') {
              startBonus(1);
            } else if (gameState === 'BOSS_2') {
              startBonus(2);
            } else if (gameState === 'BOSS_3') {
              startBonus(3);
            }
          }, 800);
        }
        return;
      }
    }
  }

  // Miss: Broadcast tracer only to other players
  network.broadcast({
    type: 'fx',
    playerId: shot.playerId,
    fxType: 'tracer',
    origin: shot.origin,
    hitPoint: shot.hitPoint,
  });
}

// --- Shooting & Hit Handling (Trigger Pull / Mouse Click) ---
function handleShot() {
  initAmbience();

  const hit = pistol.fire(animals, scoreboard.targetHitbox);
  const ray = pistol.getMuzzleRay();
  const originArr = [ray.origin.x, ray.origin.y, ray.origin.z];
  const hitPointArr = hit && hit.point
    ? [hit.point.x, hit.point.y, hit.point.z]
    : [ray.origin.x + ray.direction.x * 16, ray.origin.y + ray.direction.y * 16, ray.origin.z + ray.direction.z * 16];

  // If Guest: Send shot packet to Host for authoritative validation
  if (!network.isHost) {
    network.sendToHost({
      type: 'shot',
      playerId: network.playerId,
      targetId: (hit && hit.type === 'animal' && hit.animal) ? hit.animal.networkId : null,
      part: hit ? hit.part : null,
      hitStartTarget: Boolean(hit && hit.type === 'start_target' && scoreboard.isTargetActive()),
      origin: originArr,
      hitPoint: hitPointArr,
    });
    return;
  }

  // If Host: Authoritatively resolve hit locally
  handleAuthoritativeShot({
    playerId: 1,
    targetId: (hit && hit.type === 'animal' && hit.animal) ? hit.animal.networkId : null,
    part: hit ? hit.part : null,
    hitStartTarget: Boolean(hit && hit.type === 'start_target' && scoreboard.isTargetActive()),
    origin: originArr,
    hitPoint: hitPointArr,
  });
}

// --- Host State Broadcasting (~20 Hz) ---
function broadcastHostSnapshot() {
  if (!network.isHost || !network.isMultiplayer) return;

  const entities = animals.map((a) => ({
    id: a.networkId,
    kind: a.kind,
    isBuck: Boolean(a.isBuck),
    color: a.color,
    x: a.group.position.x,
    y: a.group.position.y,
    z: a.group.position.z,
    heading: a.heading ?? a.group.rotation.y,
    state: a.state || 'WALK',
    scale: a.group.scale.x,
    hp: a.hp ?? (a.health ?? 0),
    maxHp: a.maxHp ?? (a.maxHealth ?? 0),
  }));

  network.broadcast({
    type: 'state',
    gameState,
    currentRound,
    biome: currentBiome,
    timeLeft: roundTimer,
    targetVisible: scoreboard.isTargetActive(),
    targetLabel: scoreboard.targetLabel || 'SHOOT FOR NEXT ROUND!',
    scores: playerScores,
    allPops: playerPops,
    activePlayers: network.activePlayers,
    entities,
  });
}

// --- Guest State Snapshot Application ---
function applyHostSnapshot(data) {
  if (network.isHost) return;

  gameState = data.gameState;
  currentRound = data.currentRound;
  roundTimer = data.timeLeft;
  playerScores = { ...data.scores };
  playerPops = { ...data.allPops };

  if (data.biome && data.biome !== currentBiome) {
    currentBiome = data.biome;
    forest.setBiome(currentBiome);
  }

  let roundHeader = `ROUND ${currentRound}/3`;
  if (gameState === 'ROUND_1') roundHeader = 'R1 TEMPERATE';
  else if (gameState === 'BOSS_1' || gameState === 'BEAR_ATTACK') roundHeader = 'GRIZZLY ATTACK!';
  else if (gameState === 'BONUS_1') roundHeader = 'BONUS: SQUIRREL/HARE';
  else if (gameState === 'INTERMISSION_1') roundHeader = 'R1 COMPLETE';
  else if (gameState === 'ROUND_2') roundHeader = 'R2 TROPICAL';
  else if (gameState === 'BOSS_2') roundHeader = 'GORILLA ATTACK!';
  else if (gameState === 'BONUS_2') roundHeader = 'BONUS: MONKEY/SNAKE';
  else if (gameState === 'INTERMISSION_2') roundHeader = 'R2 COMPLETE';
  else if (gameState === 'ROUND_3') roundHeader = 'R3 MOUNTAINS';
  else if (gameState === 'BOSS_3') roundHeader = 'YETI ATTACK!';
  else if (gameState === 'BONUS_3') roundHeader = 'BONUS: HAWK/MARMOT';
  else if (gameState === 'MATCH_COMPLETE') roundHeader = 'MATCH COMPLETE';
  else if (gameState === 'GAME_OVER') roundHeader = 'GAME OVER';

  scoreboard.setData({
    round: roundHeader,
    timeLeft: data.timeLeft,
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    activePlayers: data.activePlayers,
    isMultiplayer: true,
    roomCode: network.roomCode,
    localPlayerId: network.playerId,
  });

  scoreboard.setTargetVisible(data.targetVisible, data.targetLabel);

  // Synchronize Animals on Guest
  const snapshotIds = new Set(data.entities.map((e) => e.id));

  data.entities.forEach((e) => {
    let a = guestEntities.get(e.id);
    if (!a) {
      if (e.kind === 'bear') {
        a = new BalloonBear({
          position: new THREE.Vector3(e.x, e.y, e.z),
          playerCount: network.activePlayers.length,
        });
        a.setHp(e.hp, e.maxHp);
      } else if (e.kind === 'gorilla') {
        a = new BalloonGorilla({
          position: new THREE.Vector3(e.x, e.y, e.z),
          playerCount: network.activePlayers.length,
        });
        a.setHp(e.hp, e.maxHp);
      } else if (e.kind === 'yeti') {
        a = new BalloonYeti({
          position: new THREE.Vector3(e.x, e.y, e.z),
          playerCount: network.activePlayers.length,
        });
        a.setHp(e.hp, e.maxHp);
      } else if (e.kind === 'buck' || e.kind === 'doe') {
        a = new BalloonDeer({
          isBuck: e.isBuck,
          position: new THREE.Vector3(e.x, e.y, e.z),
          heading: e.heading,
          color: e.color,
          initialState: e.state,
          biome: 'temperate',
        });
      } else if (e.kind === 'boar' || e.kind === 'sow' || e.kind === 'stag' || e.kind === 'hind') {
        a = new BalloonDeer({
          isBuck: e.isBuck,
          position: new THREE.Vector3(e.x, e.y, e.z),
          heading: e.heading,
          color: e.color,
          initialState: e.state,
          biome: 'tropical',
        });
      } else if (e.kind === 'ibex' || e.kind === 'ibex_doe' || e.kind === 'ram' || e.kind === 'ewe') {
        a = new BalloonDeer({
          isBuck: e.isBuck,
          position: new THREE.Vector3(e.x, e.y, e.z),
          heading: e.heading,
          color: e.color,
          initialState: e.state,
          biome: 'mountain',
        });
      } else if (e.kind === 'squirrel') {
        a = new BalloonSquirrel({
          position: new THREE.Vector3(e.x, e.y, e.z),
          heading: e.heading,
          color: e.color,
        });
      } else if (e.kind === 'hare' || e.kind === 'rabbit') {
        a = new BalloonHare({
          position: new THREE.Vector3(e.x, e.y, e.z),
          heading: e.heading,
          color: e.color,
        });
      } else if (e.kind === 'monkey') {
        a = new BalloonMonkey({
          position: new THREE.Vector3(e.x, e.y, e.z),
          heading: e.heading,
          color: e.color,
        });
      } else if (e.kind === 'snake') {
        a = new BalloonSnake({
          position: new THREE.Vector3(e.x, e.y, e.z),
          heading: e.heading,
          color: e.color,
        });
      } else if (e.kind === 'hawk' || e.kind === 'duck') {
        a = new BalloonHawk({
          position: new THREE.Vector3(e.x, e.y, e.z),
          heading: e.heading,
          color: e.color,
        });
      } else if (e.kind === 'marmot') {
        a = new BalloonMarmot({
          position: new THREE.Vector3(e.x, e.y, e.z),
          heading: e.heading,
          color: e.color,
        });
      } else {
        a = new BalloonSquirrel({
          position: new THREE.Vector3(e.x, e.y, e.z),
          heading: e.heading,
          color: e.color,
        });
      }

      a.networkId = e.id;
      a.targetPos = new THREE.Vector3(e.x, e.y, e.z);
      a.targetHeading = e.heading;
      scene.add(a.group);
      animals.push(a);
      guestEntities.set(e.id, a);
    } else {
      if (!a.targetPos) a.targetPos = new THREE.Vector3();
      a.targetPos.set(e.x, e.y, e.z);
      a.targetHeading = e.heading;
      a.isAlive = true;
      if (e.state) a.state = e.state;
      if (e.scale) a.group.scale.setScalar(e.scale);
      const isBossKind = e.kind === 'bear' || e.kind === 'gorilla' || e.kind === 'yeti';
      if (isBossKind && a.setHp) {
        a.setHp(e.hp, e.maxHp);
      }
    }
  });

  // Remove animals no longer in host snapshot
  guestEntities.forEach((a, id) => {
    if (!snapshotIds.has(id)) {
      a.destroy(scene);
      guestEntities.delete(id);
      const idx = animals.indexOf(a);
      if (idx !== -1) animals.splice(idx, 1);
    }
  });
}

// --- Local Pose Broadcast (~15 Hz) ---
const tmpHeadPos = new THREE.Vector3();
const tmpHeadRot = new THREE.Quaternion();

function broadcastLocalPose() {
  if (!network.isMultiplayer) return;

  camera.getWorldPosition(tmpHeadPos);
  camera.getWorldQuaternion(tmpHeadRot);

  const ray = pistol.getMuzzleRay();

  const posePayload = {
    type: 'pose',
    playerId: network.playerId,
    head: {
      p: [tmpHeadPos.x, tmpHeadPos.y, tmpHeadPos.z],
      q: [tmpHeadRot.x, tmpHeadRot.y, tmpHeadRot.z, tmpHeadRot.w],
    },
    pistol: {
      p: [ray.origin.x, ray.origin.y, ray.origin.z],
      aim: [ray.direction.x, ray.direction.y, ray.direction.z],
    },
  };

  if (network.isHost) {
    network.broadcast(posePayload);
  } else {
    network.sendToHost(posePayload);
  }
}

// --- Network Event Listeners ---
network.onStatusChange = (statusText, isError = false) => {
  statusEl.textContent = statusText;
  statusEl.style.color = isError ? '#ef4444' : '#94a3b8';
};

network.onPlayersChanged = (activePlayers, localPlayerId) => {
  updatePlayerRigLane(localPlayerId);

  // Update HUD player slot badges
  if (slotP1) {
    const hasP1 = activePlayers.includes(1);
    slotP1.className = `slot-badge p1 ${hasP1 ? '' : 'waiting'}`;
    slotP1.innerHTML = `<span class="dot"></span> P1 (Host) ${hasP1 ? 'Ready' : 'Open'}`;
  }
  if (slotP2) {
    const hasP2 = activePlayers.includes(2);
    slotP2.className = `slot-badge p2 ${hasP2 ? '' : 'waiting'}`;
    slotP2.innerHTML = `<span class="dot"></span> P2 (Left) ${hasP2 ? 'Ready' : 'Open'}`;
  }
  if (slotP3) {
    const hasP3 = activePlayers.includes(3);
    slotP3.className = `slot-badge p3 ${hasP3 ? '' : 'waiting'}`;
    slotP3.innerHTML = `<span class="dot"></span> P3 (Right) ${hasP3 ? 'Ready' : 'Open'}`;
  }

  scoreboard.setData({
    activePlayers,
    localPlayerId,
    isMultiplayer: network.isMultiplayer,
    roomCode: network.roomCode,
    scores: playerScores,
    allPops: playerPops,
  });
};

network.onStateSnapshot = (data) => applyHostSnapshot(data);
network.onShot = (shot) => handleAuthoritativeShot(shot);
network.onFx = (fx) => executeFx(fx);
network.onPose = (poseData) => {
  const avatar = remoteAvatars.get(poseData.playerId);
  if (avatar) {
    avatar.setPose(poseData.head, poseData.pistol);
  }
};

// --- WebXR Controller Handshake ---
let primaryController = null;

function onXRControllerConnected(evt) {
  const handedness = evt.data && evt.data.handedness;
  if (!primaryController || handedness === 'right') {
    primaryController = evt.target;
    pistol.attachToController(primaryController);
  }
}

function onXRSelectStart(evt) {
  initAmbience();
  if (primaryController !== evt.target) {
    primaryController = evt.target;
    pistol.attachToController(primaryController);
  }
  handleShot();
}

controller0.addEventListener('connected', onXRControllerConnected);
controller1.addEventListener('connected', onXRControllerConnected);
controller0.addEventListener('selectstart', onXRSelectStart);
controller1.addEventListener('selectstart', onXRSelectStart);

// --- WebXR Session Handling ---
let currentSession = null;

async function startXR(mode) {
  if (!navigator.xr) return;
  if (currentSession) {
    await currentSession.end();
    return;
  }

  const sessionInit = {
    optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'],
  };

  try {
    const session = await navigator.xr.requestSession(mode, sessionInit);
    currentSession = session;

    const isAR = mode === 'immersive-ar';
    if (isAR) {
      renderer.setClearColor(0x000000, 0);
      scene.background = null;
      forest.setARMode(true);
    } else {
      renderer.setClearColor(0x0d1117, 1);
      scene.background = null;
      forest.setARMode(false);
    }

    session.addEventListener('end', () => {
      currentSession = null;
      primaryController = null;
      forest.setARMode(false);
      pistol.attachToDesktop();
      if (crosshairEl) crosshairEl.style.display = 'block';
      if (hudEl) hudEl.style.display = 'flex';
      statusEl.textContent = 'WebXR session ended. Returned to desktop mode.';
    });

    if (crosshairEl) crosshairEl.style.display = 'none';
    if (hudEl) hudEl.style.display = 'none';

    await renderer.xr.setSession(session);
    if (renderer.xr.setFoveation) renderer.xr.setFoveation(1.0);
    statusEl.textContent = `Running in ${isAR ? 'AR (Passthrough Gallery)' : 'VR'} mode on Quest 3.`;
  } catch (err) {
    statusEl.textContent = `Failed to start ${mode}: ${err.message}`;
  }
}

async function checkXRSupport() {
  if (!navigator.xr) {
    statusEl.textContent = 'Desktop mode (WebXR headset not detected). Aim with mouse, Click to shoot!';
    return;
  }
  const [vrOk, arOk] = await Promise.all([
    navigator.xr.isSessionSupported('immersive-vr'),
    navigator.xr.isSessionSupported('immersive-ar'),
  ]);
  btnVR.disabled = !vrOk;
  btnAR.disabled = !arOk;
  statusEl.textContent =
    vrOk || arOk
      ? `Ready — AR (Passthrough): ${arOk ? 'yes' : 'no'}, VR: ${vrOk ? 'yes' : 'no'}`
      : 'Desktop Preview mode. Aim with mouse, Click to shoot!';
}

btnAR.addEventListener('click', () => startXR('immersive-ar'));
btnVR.addEventListener('click', () => startXR('immersive-vr'));
checkXRSupport();

// --- Multiplayer Lobby UI Listeners ---
btnSolo.addEventListener('click', () => {
  btnSolo.classList.add('active');
  btnHost.classList.remove('active');
  btnJoin.classList.remove('active');
  joinContainer.style.display = 'none';
  roomBanner.style.display = 'none';

  network.initSolo();
  updatePlayerRigLane(1);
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
    roomRole.textContent = 'You are Player 1 (Host, Center)';
  } catch (err) {
    console.error('Failed to host room:', err);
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
    alert('Please enter a 4-digit Room Code (e.g. 4821)');
    return;
  }
  try {
    const assignedPlayerId = await network.joinRoom(code);
    roomBanner.style.display = 'flex';
    roomCodeVal.textContent = code;
    roomRole.textContent = `Connected as Player ${assignedPlayerId} (${assignedPlayerId === 2 ? 'Left Lane' : 'Right Lane'})`;
    joinContainer.style.display = 'none';
  } catch (err) {
    alert(`Failed to connect: ${err.message}`);
  }
}

btnConnect.addEventListener('click', submitJoinRoom);
roomInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitJoinRoom();
});

// Check ?room=XXXX URL parameter on page load
const urlParams = new URLSearchParams(window.location.search);
const roomParam = urlParams.get('room');
if (roomParam && roomParam.length === 4) {
  roomInput.value = roomParam;
  btnJoin.click();
  submitJoinRoom().catch((e) => console.warn('Auto-join failed:', e));
}

// --- Desktop Mouse Aiming & Shooting Controls ---
const mouseRaycaster = new THREE.Raycaster();
const mouseCoords = new THREE.Vector2();
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 6.5);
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
    pistol.setDesktopAim(aimIntersection);
  }

  camera.rotation.y = -mouseCoords.x * 0.28;
  camera.rotation.x = mouseCoords.y * 0.14;
});

window.addEventListener('click', (e) => {
  if (e.target.tagName === 'BUTTON' || e.target.tagName === 'INPUT') return;
  if (renderer.xr.isPresenting) return;
  handleShot();
});

// --- Window Resize ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Main Render & Game Loop ---
const clock = new THREE.Clock();

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1);
  const elapsedTime = clock.getElapsedTime();

  // 1. Timed Round State Machine (Host Authoritative)
  const isHuntingRound =
    gameState === 'ROUND_1' || gameState === 'ROUND_2' || gameState === 'ROUND_3';
  const isBossCombat =
    gameState === 'BOSS_1' || gameState === 'BOSS_2' || gameState === 'BOSS_3' || gameState === 'BEAR_ATTACK';
  const isBonusRound =
    gameState === 'BONUS_1' || gameState === 'BONUS_2' || gameState === 'BONUS_3';

  if (network.isHost) {
    if (isHuntingRound) {
      roundTimer -= dt;
      const currentSec = Math.ceil(roundTimer);

      if (currentSec <= 10 && currentSec > 0 && currentSec !== lastTickSecond) {
        sound.playTick();
        lastTickSecond = currentSec;
      }

      if (roundTimer <= 0) {
        roundTimer = 0;
        if (gameState === 'ROUND_1') {
          startBossAttack(1);
        } else if (gameState === 'ROUND_2') {
          startBossAttack(2);
        } else if (gameState === 'ROUND_3') {
          startBossAttack(3);
        }
      } else {
        scoreboard.setData({ timeLeft: roundTimer });
      }
    } else if (isBossCombat) {
      const currentBoss = activeBoss || activeBear;
      if (currentBoss && currentBoss.hasReachedCounter) {
        sound.playBossAttack(currentBoss.kind);
        sound.playEliminatedBuzzer();
        gameState = 'GAME_OVER';

        let failText = 'MAULED BY THE BEAR!';
        if (currentBoss.kind === 'gorilla') {
          failText = 'SMASHED BY THE GORILLA!';
        } else if (currentBoss.kind === 'yeti') {
          failText = 'FROZEN BY THE YETI!';
        }

        scoreboard.setData({
          round: 'GAME OVER',
          timeLeft: 0,
          statusText: failText,
          statusColor: '#ef4444',
        });
        scoreboard.setTargetVisible(true, 'PLAY AGAIN');
      }
    } else if (isBonusRound) {
      roundTimer -= dt;
      const currentSec = Math.ceil(roundTimer);

      if (currentSec <= 10 && currentSec > 0 && currentSec !== lastTickSecond) {
        sound.playTick();
        lastTickSecond = currentSec;
      }

      if (roundTimer <= 0) {
        roundTimer = 0;
        if (gameState === 'BONUS_1') {
          gameState = 'INTERMISSION_1';
          currentBiome = 'tropical';
          forest.setBiome('tropical');
          sound.setBiomeAmbience('tropical');
          sound.playRoundComplete();
          clearAllAnimals();
          scoreboard.setData({
            round: 'R1 COMPLETE',
            timeLeft: 0,
            statusText: 'ROUND 1 COMPLETE! SHOOT TARGET FOR ROUND 2: TROPICAL',
            statusColor: '#4ade80',
          });
          scoreboard.setTargetVisible(true, 'ROUND 2: TROPICAL');
        } else if (gameState === 'BONUS_2') {
          gameState = 'INTERMISSION_2';
          currentBiome = 'mountain';
          forest.setBiome('mountain');
          sound.setBiomeAmbience('mountain');
          sound.playRoundComplete();
          clearAllAnimals();
          scoreboard.setData({
            round: 'R2 COMPLETE',
            timeLeft: 0,
            statusText: 'ROUND 2 COMPLETE! SHOOT TARGET FOR ROUND 3: MOUNTAINS',
            statusColor: '#4ade80',
          });
          scoreboard.setTargetVisible(true, 'ROUND 3: MOUNTAINS');
        } else if (gameState === 'BONUS_3') {
          gameState = 'MATCH_COMPLETE';
          sound.playRoundComplete();
          clearAllAnimals();

          // Calculate Winner for 3-Player or High Score for Solo
          let finalStatusText = '';
          let finalStatusColor = '#4ade80';

          if (network.isMultiplayer) {
            let maxS = -99999;
            let winners = [];
            network.activePlayers.forEach((pid) => {
              const s = playerScores[pid] || 0;
              if (s > maxS) {
                maxS = s;
                winners = [pid];
              } else if (s === maxS) {
                winners.push(pid);
              }
            });

            if (winners.length > 1) {
              finalStatusText = `TIE GAME! ${maxS} PTS`;
            } else {
              const winnerId = winners[0];
              const wCfg = PLAYER_CONFIGS[winnerId] || PLAYER_CONFIGS[1];
              finalStatusText = `👑 ${wCfg.label} WINS! ${maxS} PTS`;
              finalStatusColor = wCfg.colorCss;
            }
          } else {
            const high = parseInt(localStorage.getItem('balloon_buck_high') || '0', 10);
            const p1Score = playerScores[1] || 0;
            if (p1Score > high) {
              localStorage.setItem('balloon_buck_high', p1Score.toString());
            }
            finalStatusText = `MATCH COMPLETE! FINAL SCORE: ${p1Score}`;
          }

          scoreboard.setData({
            round: 'MATCH COMPLETE',
            timeLeft: 0,
            statusText: finalStatusText,
            statusColor: finalStatusColor,
            scores: playerScores,
            allPops: playerPops,
          });
          scoreboard.setTargetVisible(true, 'PLAY AGAIN');
        }
      } else {
        scoreboard.setData({ timeLeft: roundTimer });
      }
    }

    // 2. Animal Population Spawning & Management (Host Only)
    if (isHuntingRound || gameState === 'IDLE') {
      deerSpawnTimer += dt;
      const activeDeerCount = animals.filter(
        (a) => a.isAlive && a.kind !== 'bear' && a.kind !== 'gorilla' && a.kind !== 'yeti'
      ).length;
      if (deerSpawnTimer > 1.2 && activeDeerCount < TARGET_DEER_COUNT) {
        spawnDeer(true);
        deerSpawnTimer = 0;
      }
    } else if (isBonusRound) {
      bonusSpawnTimer += dt;
      const activeCritterCount = animals.filter((a) => a.isAlive).length;
      if (bonusSpawnTimer > 0.25 && activeCritterCount < TARGET_BONUS_CRITTERS) {
        spawnBonusCritter();
        bonusSpawnTimer = 0;
      }
    }

    // Clean up popped animals on host
    for (let i = animals.length - 1; i >= 0; i--) {
      const a = animals[i];
      if (!a.isAlive) {
        a.destroy(scene);
        animals.splice(i, 1);
        // If bonus round critter expired or was removed, spawn replacement immediately
        if (isBonusRound && animals.filter((x) => x.isAlive).length < TARGET_BONUS_CRITTERS) {
          spawnBonusCritter();
        }
      }
    }

    // Update living animals with forest obstacles on host
    const obstacles = forest.getObstacles();
    for (let i = 0; i < animals.length; i++) {
      animals[i].update(dt, animals, obstacles);
    }

    // Host broadcast snapshot ~20 Hz
    snapshotTimer += dt;
    if (snapshotTimer >= 0.05) {
      snapshotTimer = 0;
      broadcastHostSnapshot();
    }
  } else {
    // Guest Animation & Interpolation Loop
    guestEntities.forEach((a) => {
      if (a.targetPos) {
        a.group.position.lerp(a.targetPos, 0.4);
        a.group.rotation.y = THREE.MathUtils.lerp(a.group.rotation.y, a.targetHeading, 0.4);
      }
      a.update(dt);
    });
  }

  // Broadcast local pose ~15 Hz
  poseTimer += dt;
  if (poseTimer >= 0.066) {
    poseTimer = 0;
    broadcastLocalPose();
  }

  // 3. Update Remote Player Avatars
  remoteAvatars.forEach((avatar) => avatar.update(dt));

  // 4. Update Visual Systems
  forest.update(elapsedTime);
  counter.update(elapsedTime);
  scoreboard.update(dt);
  particles.update(dt);
  pistol.update(dt, animals, scoreboard.targetHitbox);

  // 5. Render Scene
  renderer.render(scene, camera);
});
