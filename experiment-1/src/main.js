import * as THREE from 'three';
import { loadAllAssets } from './assets.js';
import { sound } from './audio.js';
import { ParticleManager } from './particles.js';
import {
  BalloonDeer,
  BalloonSquirrel,
  BalloonRabbit,
  FIELD_BOUNDS,
} from './balloonDeer.js';
import { BalloonBear } from './balloonBear.js';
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
scene.background = new THREE.Color(0x0d1117);

const camera = new THREE.PerspectiveCamera(
  72,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.6, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.xr.enabled = true;
renderer.shadowMap.enabled = false;
document.body.appendChild(renderer.domElement);

// Player Rig
const playerRig = new THREE.Group();
playerRig.position.set(0, 0, 0);
playerRig.add(camera);
scene.add(playerRig);

// Lighting (clean, high-performance ambient + key light)
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x2e3830, 0.95);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffaed, 1.1);
dirLight.position.set(5, 12, 6);
scene.add(dirLight);

const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.45);
fillLight.position.set(-6, 6, -4);
scene.add(fillLight);

// --- Networking ---
const network = new NetworkManager();

let playerScores = { 1: 0, 2: 0, 3: 0 };
let playerPops = { 1: 0, 2: 0, 3: 0 };
let nextEntityId = 1;
const guestEntities = new Map();

// --- Remote Player Avatars ---
function createRemoteAvatar(playerId) {
  const cfg = PLAYER_CONFIGS[playerId];
  const group = new THREE.Group();
  scene.add(group);
  group.visible = false;

  // Head & Sleek VR Visor Group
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

  const trimMat = new THREE.MeshBasicMaterial({ color: cfg.colorHex });
  const visorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.016, 0.01), trimMat);
  visorTrim.position.set(0, 0.01, -0.082);
  headGroup.add(visorTrim);

  const strapMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.038, 0.18), strapMat);
  strap.position.set(0, 0, 0.02);
  headGroup.add(strap);

  // Floating Name Badge Canvas
  let badgeTex = null;
  if (typeof document !== 'undefined') {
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
    bCtx.font = '900 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
    bCtx.fillStyle = cfg.colorCss;
    bCtx.fillText(`${cfg.label} - ${cfg.role.toUpperCase()}`, 128, 32);

    badgeTex = new THREE.CanvasTexture(badgeCanvas);
    const badgeMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.09),
      new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true, side: THREE.DoubleSide })
    );
    badgeMesh.position.set(0, 0.16, 0);
    headGroup.add(badgeMesh);
  }

  // Remote Pistol Group & Laser
  const pistolGroup = new THREE.Group();
  pistolGroup.position.set(cfg.laneX + 0.18, 1.45, -0.38);
  group.add(pistolGroup);

  const pistolMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.07, 0.22),
    new THREE.MeshStandardMaterial({ color: cfg.colorHex, metalness: 0.8, roughness: 0.25 })
  );
  pistolGroup.add(pistolMesh);

  // Laser Sight
  const laserBeamGeom = new THREE.CylinderGeometry(0.001, 0.001, 1.0, 6);
  laserBeamGeom.rotateX(-Math.PI / 2);
  laserBeamGeom.translate(0, 0, -0.5);
  const laserBeam = new THREE.Mesh(
    laserBeamGeom,
    new THREE.MeshBasicMaterial({ color: cfg.colorHex, transparent: true, opacity: 0.45 })
  );
  laserBeam.position.set(0, 0.022, -0.11);
  pistolGroup.add(laserBeam);

  const laserDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.016, 8, 8),
    new THREE.MeshBasicMaterial({ color: cfg.colorHex })
  );
  scene.add(laserDot);
  laserDot.visible = false;

  const targetHeadPos = new THREE.Vector3(cfg.laneX, 1.6, 0);
  const targetHeadRot = new THREE.Quaternion();
  const targetPistolPos = new THREE.Vector3(cfg.laneX + 0.18, 1.45, -0.38);
  const targetPistolRot = new THREE.Quaternion();
  const tmpMuzzleWorld = new THREE.Vector3();
  const tmpFwd = new THREE.Vector3();
  const tmpWorldQuat = new THREE.Quaternion();

  return {
    group,
    headGroup,
    pistolGroup,
    laserDot,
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

      pistolGroup.updateMatrixWorld(true);
      tmpMuzzleWorld.set(0, 0.024, -0.125).applyMatrix4(pistolGroup.matrixWorld);
      pistolGroup.getWorldQuaternion(tmpWorldQuat);
      tmpFwd.set(0, 0, -1).applyQuaternion(tmpWorldQuat).normalize();

      laserDot.position.copy(tmpMuzzleWorld).addScaledVector(tmpFwd, 12.0);
      laserDot.visible = true;
      laserBeam.scale.z = 12.0;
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
  if (pistol) {
    pistol.setPlayerColor(cfg.colorHex);
  }

  remoteAvatars.forEach((avatar, pid) => {
    const isConnected = network.activePlayers.includes(pid);
    const isRemote = pid !== network.playerId;
    avatar.setVisible(isConnected && isRemote && network.isMultiplayer);
  });
}

// --- Game State & Match Structure ---
// States: 'IDLE' | 'ROUND_1' | 'BOSS_1' | 'BONUS_1' | 'MATCH_COMPLETE' | 'GAME_OVER'
let gameState = 'IDLE';
let roundTimer = 60.0;
let lastTickSecond = -1;

const animals = [];
let activeBoss = null;
let pendingBonusTimeout = null;

let forest = null;
let galleryCounter = null;
let scoreboard = null;
let pistol = null;
let particles = null;

// Population helper for hunting round (Whitetail Bucks vs Does)
function spawnDeer(isBuck = Math.random() < 0.65) {
  const routes = forest ? forest.getEntryRoutes() : [];
  const route = routes.length > 0 ? routes[Math.floor(Math.random() * routes.length)] : null;

  // Ensure minimum separation of 2.5m from existing living deer
  let spawnX = route ? route.entry.x : (Math.random() < 0.5 ? -8.4 : 8.4);
  let spawnZ = route ? route.entry.z : -4.8 - Math.random() * 4.2;

  for (let attempt = 0; attempt < 5; attempt++) {
    let tooClose = false;
    for (let i = 0; i < animals.length; i++) {
      const a = animals[i];
      if (!a.isAlive) continue;
      const d = Math.hypot(spawnX - a.group.position.x, spawnZ - a.group.position.z);
      if (d < 2.5) {
        tooClose = true;
        break;
      }
    }
    if (!tooClose) break;
    spawnZ -= 1.2;
  }

  const deer = new BalloonDeer({
    isBuck,
    position: new THREE.Vector3(spawnX, 0, spawnZ),
    heading: spawnX < 0 ? Math.PI * 0.5 : -Math.PI * 0.5,
    initialState: 'ENTERING',
    route,
  });

  deer.networkId = nextEntityId++;
  scene.add(deer.group);
  animals.push(deer);
  return deer;
}

function spawnBonusCritter(forceKind = null) {
  const isSquirrel = forceKind ? forceKind === 'squirrel' : Math.random() < 0.5;
  const startX = Math.random() < 0.5 ? -7.8 : 7.8;
  const heading = startX < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  const zPos = -3.4 - Math.random() * 6.8;

  const CritterClass = isSquirrel ? BalloonSquirrel : BalloonRabbit;
  const critter = new CritterClass({
    position: new THREE.Vector3(startX, 0, zPos),
    heading,
    isBonus: true,
  });

  critter.networkId = nextEntityId++;
  scene.add(critter.group);
  animals.push(critter);
  return critter;
}

function clearAllAnimals() {
  if (pendingBonusTimeout !== null) {
    clearTimeout(pendingBonusTimeout);
    pendingBonusTimeout = null;
  }
  for (let i = animals.length - 1; i >= 0; i--) {
    animals[i].destroy(scene);
  }
  animals.length = 0;
  guestEntities.clear();
  activeBoss = null;
}

// --- Match Progression ---
function startMatch() {
  if (!network.isHost) return;
  if (pendingBonusTimeout !== null) {
    clearTimeout(pendingBonusTimeout);
    pendingBonusTimeout = null;
  }
  playerScores = { 1: 0, 2: 0, 3: 0 };
  playerPops = { 1: 0, 2: 0, 3: 0 };
  startHuntingRound();
}

function startHuntingRound() {
  if (!network.isHost) return;
  gameState = 'ROUND_1';
  roundTimer = 60.0;
  lastTickSecond = -1;
  clearAllAnimals();

  sound.playRoundStart();
  scoreboard.setTargetVisible(false);
  const huntStatus = 'HUNT BUCKS (+150) & CRITTERS (+50)! AVOID DOES (-150)!';
  scoreboard.setData({
    round: 'TEMPERATE HUNT',
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: roundTimer,
    statusText: huntStatus,
    statusColor: '#fbbf24',
  });

  // Spawn initial wave of deer + scurrying critters
  spawnDeer(true);
  spawnDeer(false);
  spawnDeer(true);
  spawnBonusCritter('rabbit');
  spawnBonusCritter('squirrel');

  network.broadcast({
    type: 'state',
    gameState,
    roundTimer,
    scores: playerScores,
    pops: playerPops,
    statusText: huntStatus,
    statusColor: '#fbbf24',
    roundHeader: 'TEMPERATE HUNT',
  });
}

function startBossAttack() {
  if (!network.isHost) return;
  gameState = 'BOSS_1';
  roundTimer = 0;
  clearAllAnimals();

  sound.playBearRoar();
  sound.playBearAttack();

  activeBoss = new BalloonBear({
    position: new THREE.Vector3(0, 0, -15.5),
    playerCount: network.activePlayers.length,
  });

  activeBoss.networkId = nextEntityId++;
  scene.add(activeBoss.group);
  animals.push(activeBoss);

  scoreboard.setTargetVisible(false);
  scoreboard.setData({
    round: 'GRIZZLY ATTACK!',
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: 0,
    statusText: 'GRIZZLY ATTACK! STOP IT BEFORE THE COUNTER!',
    statusColor: '#ef4444',
  });

  network.broadcast({
    type: 'state',
    gameState,
    roundTimer: 0,
    scores: playerScores,
    pops: playerPops,
    statusText: 'GRIZZLY ATTACK! STOP IT BEFORE THE COUNTER!',
    statusColor: '#ef4444',
    roundHeader: 'GRIZZLY ATTACK!',
  });
}

function startBonusRound() {
  if (!network.isHost) return;
  gameState = 'BONUS_1';
  roundTimer = 20.0;
  lastTickSecond = -1;
  clearAllAnimals();

  sound.playRoundStart();
  scoreboard.setTargetVisible(false);
  scoreboard.setData({
    round: 'BONUS ROUND',
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: roundTimer,
    statusText: 'BONUS ROUND: POP SQUIRRELS & RABBITS! (+50)',
    statusColor: '#38bdf8',
  });

  // Spawn 6 initial bonus critters
  for (let i = 0; i < 6; i++) {
    spawnBonusCritter();
  }

  network.broadcast({
    type: 'state',
    gameState,
    roundTimer,
    scores: playerScores,
    pops: playerPops,
    statusText: 'BONUS ROUND: POP SQUIRRELS & RABBITS! (+50)',
    statusColor: '#38bdf8',
    roundHeader: 'BONUS ROUND',
  });
}

function finishMatch() {
  if (!network.isHost) return;
  gameState = 'MATCH_COMPLETE';
  clearAllAnimals();

  sound.playRoundComplete();

  let winText = '';
  if (network.isMultiplayer) {
    let topScore = -99999;
    let winnerId = 1;
    network.activePlayers.forEach((pid) => {
      const s = playerScores[pid] || 0;
      if (s > topScore) {
        topScore = s;
        winnerId = pid;
      }
    });
    winText = `👑 P${winnerId} WINS WITH ${topScore} PTS!`;
  } else {
    const s = playerScores[1] || 0;
    const h = scoreboard.highScore;
    winText = `MATCH COMPLETE! FINAL SCORE: ${s} (HIGH: ${h})`;
  }

  scoreboard.setTargetVisible(true, 'PLAY AGAIN', 2.0);
  scoreboard.setData({
    round: 'MATCH COMPLETE',
    scores: playerScores,
    allPops: playerPops,
    score: playerScores[network.playerId] || 0,
    pops: playerPops[network.playerId] || 0,
    timeLeft: 0,
    statusText: winText,
    statusColor: '#fbbf24',
  });

  network.broadcast({
    type: 'state',
    gameState,
    roundTimer: 0,
    scores: playerScores,
    pops: playerPops,
    statusText: winText,
    statusColor: '#fbbf24',
    roundHeader: 'MATCH COMPLETE',
  });

  // Spawn peaceful idle wildlife (deer + bunnies + squirrels) in the forest
  spawnDeer(true);
  spawnDeer(false);
  spawnBonusCritter('rabbit');
  spawnBonusCritter('squirrel');
}

function handleStartTargetHit(shooterPlayerId = 1) {
  if (!scoreboard || !scoreboard.isTargetActive()) return;
  const targetPos = scoreboard.getTargetWorldPosition();
  particles.spawnPopBurst(targetPos, 0xef233c, 24);
  sound.playBalloonPop(true);

  if (!network.isHost) return;

  if (gameState === 'IDLE' || gameState === 'GAME_OVER' || gameState === 'MATCH_COMPLETE') {
    startMatch();
  }
}

// --- Synchronized Visual & Audio FX Execution ---
function executeFx(fx) {
  const point = fx.point
    ? new THREE.Vector3(fx.point[0], fx.point[1], fx.point[2])
    : new THREE.Vector3();

  if (fx.fxType === 'kill') {
    const shardCount = fx.kind === 'bear' ? 48 : 24;
    particles.spawnPopBurst(point, fx.color, shardCount);
    if (fx.text) {
      particles.spawnScorePopup(point, fx.text, fx.textColor || '#fbbf24');
    }

    if (fx.kind === 'doe' || fx.sound === 'doe_fail') {
      sound.playDoeDeflate();
      sound.playPenaltyBuzzer();
    } else if (fx.kind === 'bear' || fx.sound === 'bear_slain') {
      sound.playBalloonPop(true);
      sound.playRoundComplete();
    } else if (fx.isBonus) {
      sound.playBonusDing();
    } else {
      sound.playBalloonPop(true);
    }
  } else if (fx.fxType === 'wound') {
    particles.spawnPopBurst(point, fx.color, 12);
    if (fx.text) {
      particles.spawnScorePopup(point, fx.text, fx.textColor || '#f97316');
    }
    if (fx.sound === 'bear_flinch') {
      sound.playRubberSqueak();
    } else {
      sound.playRubberSqueak();
      sound.playDeerSnort();
    }
  } else if (fx.fxType === 'target_hit') {
    particles.spawnPopBurst(point, 0xef233c, 24);
    sound.playBalloonPop(true);
  } else if (fx.fxType === 'tracer') {
    if (fx.origin && fx.hitPoint) {
      const cfg = PLAYER_CONFIGS[fx.playerId] || PLAYER_CONFIGS[1];
      pistol.spawnRemoteTracer(
        new THREE.Vector3(...fx.origin),
        new THREE.Vector3(...fx.hitPoint),
        cfg.colorHex
      );
    }
  }
}

// --- Authoritative Host Shot Resolution ---
function resolveShotAuthoritatively(shot) {
  if (!network.isHost) return;

  const cfg = PLAYER_CONFIGS[shot.playerId] || PLAYER_CONFIGS[1];

  // 1. Check if Start/Next Target was hit
  if (shot.hitStartTarget && scoreboard && scoreboard.isTargetActive()) {
    handleStartTargetHit(shot.playerId);
    network.broadcast({
      type: 'fx',
      playerId: shot.playerId,
      fxType: 'target_hit',
      point: shot.hitPoint,
    });
    return;
  }

  // 2. Check Animal Hits
  if (shot.targetId) {
    const animal = animals.find((a) => a.networkId === shot.targetId);
    if (animal && animal.isAlive) {
      const popData = animal.pop(shot.part || 'body');
      if (popData) {
        playerScores[shot.playerId] = (playerScores[shot.playerId] || 0) + popData.points;
        if (popData.isKilled) {
          playerPops[shot.playerId] = (playerPops[shot.playerId] || 0) + 1;
        }

        const isBossKind = popData.kind === 'bear';
        const isFemaleKind = popData.kind === 'doe';

        // Survival bonus if boss defeated
        if (isBossKind && popData.isFatal) {
          network.activePlayers.forEach((pid) => {
            playerScores[pid] = (playerScores[pid] || 0) + 200;
          });
        }

        const fullBonusText = `${cfg.label}: ${popData.bonusText}`;
        const fxPayload = {
          type: 'fx',
          playerId: shot.playerId,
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

        // Immediate replacement for critters during hunt & bonus round
        if (gameState === 'BONUS_1' && popData.isBonus) {
          spawnBonusCritter();
        } else if (gameState === 'ROUND_1' && popData.isBonus) {
          spawnBonusCritter();
        }

        // Boss defeated -> Transition to Bonus round
        if (isBossKind && popData.isFatal) {
          pendingBonusTimeout = setTimeout(() => {
            pendingBonusTimeout = null;
            if (gameState === 'BOSS_1') {
              startBonusRound();
            }
          }, 1000);
        }
        return;
      }
    }
  }

  // Miss: Broadcast tracer to peers
  network.broadcast({
    type: 'fx',
    playerId: shot.playerId,
    fxType: 'tracer',
    origin: shot.origin,
    hitPoint: shot.hitPoint,
  });
}

// --- Local Shot Handling ---
function handleShot() {
  sound.ensureContext();
  if (!pistol) return;

  const hit = pistol.fire(animals, scoreboard ? scoreboard.targetHitbox : null);
  const ray = pistol.getMuzzleRay();
  const origin = [ray.origin.x, ray.origin.y, ray.origin.z];
  const hitPoint = hit && hit.point
    ? [hit.point.x, hit.point.y, hit.point.z]
    : [
        ray.origin.x + ray.direction.x * 18.0,
        ray.origin.y + ray.direction.y * 18.0,
        ray.origin.z + ray.direction.z * 18.0,
      ];

  const shotPayload = {
    type: 'shot',
    playerId: network.playerId,
    targetId: hit && hit.type === 'animal' ? hit.animal.networkId : null,
    part: hit && hit.type === 'animal' ? hit.part : null,
    hitStartTarget: Boolean(hit && hit.type === 'start_target'),
    origin,
    hitPoint,
  };

  if (network.isHost) {
    resolveShotAuthoritatively(shotPayload);
  } else {
    network.sendToHost(shotPayload);
  }
}

// --- Network Message Handlers ---
network.onShot = (shot) => {
  if (network.isHost) {
    resolveShotAuthoritatively(shot);
  }
};

network.onFx = (fx) => {
  executeFx(fx);
};

network.onPose = (data) => {
  const avatar = remoteAvatars.get(data.playerId);
  if (avatar) avatar.updatePose(data);
};

network.onStateSnapshot = (snap) => {
  if (snap.type === 'state') {
    gameState = snap.gameState;
    roundTimer = snap.roundTimer;
    if (snap.scores) playerScores = { ...playerScores, ...snap.scores };
    if (snap.pops) playerPops = { ...playerPops, ...snap.pops };

    if (scoreboard) {
      scoreboard.setData({
        round: snap.roundHeader,
        scores: playerScores,
        allPops: playerPops,
        score: playerScores[network.playerId] || 0,
        pops: playerPops[network.playerId] || 0,
        timeLeft: roundTimer,
        statusText: snap.statusText,
        statusColor: snap.statusColor || '#fbbf24',
      });
    }
    return;
  }

  if (snap.type === 'sync' && snap.entities) {
    const activeIds = new Set();

    snap.entities.forEach((e) => {
      activeIds.add(e.id);
      let a = guestEntities.get(e.id);

      if (!a) {
        if (e.kind === 'buck' || e.kind === 'doe') {
          a = new BalloonDeer({
            isBuck: e.isBuck,
            position: new THREE.Vector3(e.x, e.y, e.z),
            heading: e.heading,
            initialState: e.state,
          });
        } else if (e.kind === 'bear') {
          a = new BalloonBear({
            position: new THREE.Vector3(e.x, e.y, e.z),
            playerCount: network.activePlayers.length,
          });
          activeBoss = a;
        } else if (e.kind === 'squirrel') {
          a = new BalloonSquirrel({
            position: new THREE.Vector3(e.x, e.y, e.z),
            heading: e.heading,
          });
        } else if (e.kind === 'rabbit') {
          a = new BalloonRabbit({
            position: new THREE.Vector3(e.x, e.y, e.z),
            heading: e.heading,
          });
        }

        if (a) {
          a.networkId = e.id;
          scene.add(a.group);
          animals.push(a);
          guestEntities.set(e.id, a);
        }
      }

      if (a) {
        a.group.position.set(e.x, e.y, e.z);
        a.heading = e.heading;
        a.group.rotation.y = e.heading;
        a.state = e.state;
        if (e.hp !== undefined && a.setHp) a.setHp(e.hp, e.maxHp);
      }
    });

    for (const [id, a] of guestEntities.entries()) {
      if (!activeIds.has(id)) {
        a.destroy(scene);
        const idx = animals.indexOf(a);
        if (idx !== -1) animals.splice(idx, 1);
        guestEntities.delete(id);
      }
    }
  }
};

network.onPlayersChanged = (activePlayers, localId) => {
  updatePlayerRigLane(localId);

  slotP1.className = `slot-badge p1 ${activePlayers.includes(1) ? '' : 'waiting'}`;
  slotP1.innerHTML = `<span class="dot"></span> P1 ${activePlayers.includes(1) ? 'Ready' : 'Open'}`;

  slotP2.className = `slot-badge p2 ${activePlayers.includes(2) ? '' : 'waiting'}`;
  slotP2.innerHTML = `<span class="dot"></span> P2 ${activePlayers.includes(2) ? 'Ready' : 'Open'}`;

  slotP3.className = `slot-badge p3 ${activePlayers.includes(3) ? '' : 'waiting'}`;
  slotP3.innerHTML = `<span class="dot"></span> P3 ${activePlayers.includes(3) ? 'Ready' : 'Open'}`;

  if (scoreboard) {
    scoreboard.setData({
      isMultiplayer: network.isMultiplayer,
      localPlayerId: localId,
      activePlayers,
      roomCode: network.roomCode,
    });
  }
};

network.onStatusChange = (msg) => {
  if (statusEl) statusEl.textContent = msg;
};

// --- Lobby UI Listeners ---
btnSolo.addEventListener('click', () => {
  btnSolo.classList.add('active');
  btnHost.classList.remove('active');
  btnJoin.classList.remove('active');
  joinContainer.style.display = 'none';
  roomBanner.style.display = 'none';
  network.initSolo();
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
    roomRole.textContent = 'Hosting Room (Center Lane P1 Gold)';
  } catch (err) {
    alert(`Could not host room: ${err.message}`);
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

// --- Mouse Controls ---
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
    if (pistol) pistol.setDesktopAim(aimIntersection);
  }
});

window.addEventListener('pointerdown', (e) => {
  if (renderer.xr.isPresenting) return;
  if (e.button === 0 && !e.target.closest('#hud')) {
    handleShot();
  }
});

// --- WebXR Setup (Both Left & Right Controllers Supported) ---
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
  if (pistol) {
    pistol.attachToController(ctrl, meta ? meta.handedness : 'right');
  }
}

function registerXRController(ctrl) {
  ctrl.addEventListener('connected', (event) => {
    const handedness = event.data && event.data.handedness ? event.data.handedness : 'unknown';
    controllerMeta.set(ctrl, { handedness, connected: true });

    if (
      activeSession &&
      (!activeController || (handedness === 'right' && !userPinnedHand))
    ) {
      attachPistolToController(ctrl);
    }
  });

  ctrl.addEventListener('disconnected', () => {
    const meta = controllerMeta.get(ctrl);
    if (meta) meta.connected = false;

    if (ctrl === activeController) {
      activeController = null;
      userPinnedHand = false;
      const other = [controller0, controller1].find((c) => {
        const m = controllerMeta.get(c);
        return c !== ctrl && m && m.connected;
      });
      if (other) {
        attachPistolToController(other);
      }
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
    handleShot();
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
    if (renderer.xr.setFoveation) {
      renderer.xr.setFoveation(1.0);
    }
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

      if (arSupported || vrSupported) {
        if (statusEl) statusEl.textContent = 'Meta Quest ready. Select mode or play on Desktop.';
      } else {
        if (statusEl) statusEl.textContent = 'Playing in Desktop Browser mode.';
      }
    } catch (e) {
      if (statusEl) statusEl.textContent = 'Desktop browser mode active.';
    }
  } else {
    if (statusEl) statusEl.textContent = 'WebXR unavailable. Desktop mode active.';
  }
}

async function startXRSession(mode = 'immersive-ar') {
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

// --- Main Simulation & Render Loop ---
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

  // 1. Update Game Timers (Host Authoritative)
  if (network.isHost) {
    if (gameState === 'ROUND_1' || gameState === 'BONUS_1') {
      roundTimer -= dt;
      const currentSecond = Math.ceil(roundTimer);

      if (currentSecond <= 5 && currentSecond > 0 && currentSecond !== lastTickSecond) {
        lastTickSecond = currentSecond;
        sound.playCountdownTick();
      }

      if (roundTimer <= 0) {
        roundTimer = 0;
        if (gameState === 'ROUND_1') {
          startBossAttack();
        } else if (gameState === 'BONUS_1') {
          finishMatch();
        }
      }
    }
  }

  // 2. Population Maintenance
  if (network.isHost) {
    if (gameState === 'IDLE' || gameState === 'MATCH_COMPLETE') {
      let deerCount = 0;
      let critterCount = 0;
      for (let i = 0; i < animals.length; i++) {
        const a = animals[i];
        if (!a.isAlive) continue;
        if (a.kind === 'buck' || a.kind === 'doe') deerCount++;
        else if (a.kind === 'squirrel' || a.kind === 'rabbit') critterCount++;
      }
      if (deerCount < 2) {
        spawnDeer(Math.random() < 0.5);
      }
      if (critterCount < 2) {
        spawnBonusCritter();
      }
    } else if (gameState === 'ROUND_1') {
      let deerCount = 0;
      let critterCount = 0;
      for (let i = 0; i < animals.length; i++) {
        const a = animals[i];
        if (!a.isAlive) continue;
        if (a.kind === 'buck' || a.kind === 'doe') deerCount++;
        else if (a.kind === 'squirrel' || a.kind === 'rabbit') critterCount++;
      }
      if (deerCount < 4) {
        spawnDeer(Math.random() < 0.65);
      }
      if (critterCount < 3) {
        spawnBonusCritter();
      }
    } else if (gameState === 'BONUS_1') {
      let critterCount = 0;
      for (let i = 0; i < animals.length; i++) {
        if (animals[i].isAlive) critterCount++;
      }
      if (critterCount < 7) {
        spawnBonusCritter();
      }
    }
  }

  // 3. Update Animals
  const obstacles = forest ? forest.getObstacles() : [];
  for (let i = animals.length - 1; i >= 0; i--) {
    const animal = animals[i];
    animal.update(dt, animals, obstacles);

    if (!animal.isAlive) {
      animal.destroy(scene);
      animals.splice(i, 1);
    }
  }

  // Check Bear Counter Breach
  if (network.isHost && gameState === 'BOSS_1' && activeBoss && activeBoss.isAlive) {
    if (activeBoss.hasReachedCounter) {
      gameState = 'GAME_OVER';
      sound.playPenaltyBuzzer();
      sound.playBearAttack();

      scoreboard.setTargetVisible(true, 'RETRY', 2.0);
      scoreboard.setData({
        round: 'MAULED!',
        scores: playerScores,
        allPops: playerPops,
        score: playerScores[network.playerId] || 0,
        pops: playerPops[network.playerId] || 0,
        timeLeft: 0,
        statusText: 'MAULED BY THE GRIZZLY! GAME OVER!',
        statusColor: '#ef4444',
      });

      network.broadcast({
        type: 'state',
        gameState,
        roundTimer: 0,
        scores: playerScores,
        pops: playerPops,
        statusText: 'MAULED BY THE GRIZZLY! GAME OVER!',
        statusColor: '#ef4444',
        roundHeader: 'MAULED!',
      });
    }
  }

  // 4. Update Pistol, Particles, Scoreboard, Counter, Forest
  if (pistol) {
    pistol.update(dt, animals, scoreboard ? scoreboard.targetHitbox : null);
  }
  if (particles) {
    particles.update(dt, camera);
  }
  if (scoreboard) {
    scoreboard.setData({
      scores: playerScores,
      allPops: playerPops,
      score: playerScores[network.playerId] || 0,
      pops: playerPops[network.playerId] || 0,
      timeLeft: roundTimer,
    });
    scoreboard.update(dt);
  }
  if (galleryCounter) {
    galleryCounter.update(elapsedTime);
  }
  if (forest) {
    forest.update(elapsedTime);
  }

  // 5. Remote Avatars Tick
  remoteAvatars.forEach((avatar) => avatar.tick());

  // 6. Network Sync Broadcast (Host -> Guests, 20Hz)
  if (network.isMultiplayer) {
    syncTimer += dt;
    if (network.isHost && syncTimer >= 0.05) {
      syncTimer = 0;
      const entitySnapshots = animals.map((a) => ({
        id: a.networkId,
        kind: a.kind,
        isBuck: a.isBuck,
        isBonus: a.isBonus,
        x: a.group.position.x,
        y: a.group.position.y,
        z: a.group.position.z,
        heading: a.heading,
        state: a.state,
        hp: a.hp,
        maxHp: a.maxHp,
      }));

      network.broadcast({
        type: 'sync',
        entities: entitySnapshots,
      });

      network.broadcast({
        type: 'state',
        gameState,
        roundTimer,
        scores: playerScores,
        pops: playerPops,
      });
    }

    // Send local Pose (30Hz)
    poseTimer += dt;
    if (poseTimer >= 0.033) {
      poseTimer = 0;
      camera.getWorldPosition(_tmpCamPos);
      camera.getWorldQuaternion(_tmpCamQuat);

      if (pistol) {
        pistol.group.getWorldPosition(_tmpPistolPos);
        pistol.group.getWorldQuaternion(_tmpPistolQuat);
      }

      network.broadcast({
        type: 'pose',
        playerId: network.playerId,
        cameraPos: [_tmpCamPos.x, _tmpCamPos.y, _tmpCamPos.z],
        cameraRot: [_tmpCamQuat.x, _tmpCamQuat.y, _tmpCamQuat.z, _tmpCamQuat.w],
        pistolPos: [_tmpPistolPos.x, _tmpPistolPos.y, _tmpPistolPos.z],
        pistolRot: [_tmpPistolQuat.x, _tmpPistolQuat.y, _tmpPistolQuat.z, _tmpPistolQuat.w],
      });
    }
  }

  renderer.render(scene, camera);
}

// Window Resize Handler
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Boot Application ---
async function boot() {
  if (statusEl) {
    statusEl.textContent = 'Loading Temperate Forest assets...';
  }

  try {
    await loadAllAssets();
  } catch (err) {
    console.warn('[Assets] Preload warning:', err);
  }

  // Build Scene Environment & Actors
  forest = new BalloonForest(scene);
  galleryCounter = new GalleryCounter(scene);
  scoreboard = new Scoreboard(scene);
  pistol = new CorkPistol(scene, camera);
  particles = new ParticleManager(scene);

  pistol.attachToDesktop();
  setupXRControllers();
  checkXRSupport();

  // Initialize Sound
  sound.init();
  sound.setBiomeAmbience('temperate');

  // Spawn initial gallery wildlife strolling through the trees
  spawnDeer(true);
  spawnDeer(false);
  spawnBonusCritter('rabbit');
  spawnBonusCritter('squirrel');

  // Start Animation Loop (single registration)
  lastFrameTime = performance.now();
  renderer.setAnimationLoop(animate);
}

boot().catch((err) => {
  console.error('[Boot] Initialization error:', err);
});
