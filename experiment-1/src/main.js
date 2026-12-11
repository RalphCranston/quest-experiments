import * as THREE from 'three';
import { sound } from './audio.js';
import { ParticleManager } from './particles.js';
import { BalloonDeer, BalloonRabbit, BalloonDog, BalloonDuck, FIELD_BOUNDS } from './balloonDeer.js';
import { BalloonBear } from './balloonBear.js';
import { BalloonForest } from './balloonForest.js';
import { GalleryCounter } from './galleryCounter.js';
import { Scoreboard } from './scoreboard.js';
import { CorkPistol } from './pistol.js';

// DOM elements
const statusEl = document.getElementById('status');
const btnVR = document.getElementById('btn-vr');
const btnAR = document.getElementById('btn-ar');
const crosshairEl = document.getElementById('crosshair');
const hudEl = document.getElementById('hud');

// --- Three.js Scene, Camera, Renderer ---
const scene = new THREE.Scene();

// Subtle matching woodland mist fog fading distant trees into pale fog
scene.fog = new THREE.FogExp2(0x526158, 0.042);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 100);
// Player stands in front of gallery counter at eye level (y = 1.6m, z = 0m)
camera.position.set(0, 1.6, 0.0);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.xr.enabled = true;
document.body.appendChild(renderer.domElement);

// --- Lighting ---
const hemiLight = new THREE.HemisphereLight(0xffedd5, 0x1e293b, 1.15);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
sunLight.position.set(4, 9, 3);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 1024;
sunLight.shadow.mapSize.height = 1024;
sunLight.shadow.camera.near = 0.5;
sunLight.shadow.camera.far = 25;
sunLight.shadow.camera.left = -9;
sunLight.shadow.camera.right = 9;
sunLight.shadow.camera.top = 9;
sunLight.shadow.camera.bottom = -2;
scene.add(sunLight);

const counterLantern = new THREE.PointLight(0xf59e0b, 1.6, 7.5);
counterLantern.position.set(0, 2.3, -1.4);
scene.add(counterLantern);

// --- Build Game Worlds ---
const particles = new ParticleManager(scene);
const forest = new BalloonForest(scene);
const counter = new GalleryCounter(scene);
const scoreboard = new Scoreboard(scene);
const pistol = new CorkPistol(scene, camera);

pistol.attachToDesktop();

// Start looping woodland ambience on first user interaction
function initAmbience() {
  sound.startWoodlandAmbience();
}
window.addEventListener('click', initAmbience, { once: true });
window.addEventListener('keydown', initAmbience, { once: true });
window.addEventListener('pointerdown', initAmbience, { once: true });

// --- Game State & Match Structure ---
// States: 'IDLE' | 'ROUND_1' | 'INTERMISSION_1' | 'ROUND_2' | 'INTERMISSION_2' | 'ROUND_3' | 'BEAR_ATTACK' | 'BONUS_ROUND' | 'MATCH_COMPLETE' | 'GAME_OVER'
let gameState = 'IDLE';
let currentRound = 1;
let currentScore = 0;
let currentPops = 0;
let roundTimer = 45.0;
let lastTickSecond = -1;

const animals = [];
let activeBear = null;

// Population targets for regular hunting rounds
const TARGET_DEER_COUNT = 4;
const TARGET_RABBIT_COUNT = 2;
let deerSpawnTimer = 0;
let rabbitSpawnTimer = 0;

// Population targets for 20s Bonus Round
const TARGET_BONUS_CRITTERS = 8;
let bonusSpawnTimer = 0;

// --- Spawning Logic ---
function spawnDeer(fromCover = false) {
  const livingBucks = animals.filter((a) => a.isAlive && a.kind === 'buck').length;
  // Guarantee at least 2 bucks on the field at any time
  const isBuck = livingBucks < 2 ? true : Math.random() < 0.52;

  let x, z, heading;
  const coverSpots = forest.getTreeSpawnSpots();

  if (fromCover && coverSpots.length > 0 && Math.random() < 0.65) {
    // Emerge stepping out from behind a sturdy foreground/midground tree!
    const spot = coverSpots[Math.floor(Math.random() * coverSpots.length)];
    x = spot.x;
    z = spot.z;
    // Aim toward center of playable clearing
    heading = Math.atan2(0 - x, -7.0 - z) + (Math.random() - 0.5) * 0.4;
  } else if (fromCover) {
    // Enter from side/back clearing edges
    const entry = Math.random();
    if (entry < 0.45) {
      x = FIELD_BOUNDS.minX + 0.15;
      z = -4.0 - Math.random() * 7.5;
      heading = Math.PI * 0.5 + (Math.random() - 0.5) * 0.4;
    } else if (entry < 0.9) {
      x = FIELD_BOUNDS.maxX - 0.15;
      z = -4.0 - Math.random() * 7.5;
      heading = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.4;
    } else {
      x = (Math.random() - 0.5) * 8.5;
      z = FIELD_BOUNDS.minZ + 0.15;
      heading = (Math.random() - 0.5) * 0.5;
    }
  } else {
    // Initial clearing distribution
    x = (Math.random() - 0.5) * 8.5;
    z = -4.2 - Math.random() * 7.0;
    heading = Math.random() * Math.PI * 2;
  }

  const deer = new BalloonDeer({
    isBuck,
    position: new THREE.Vector3(x, 0, z),
    heading,
    initialState: fromCover ? 'CAUTIOUS_WALK' : 'GRAZING',
  });

  scene.add(deer.group);
  animals.push(deer);
  return deer;
}

function spawnRabbit(isBonus = false) {
  const spots = forest.getPopUpSpots();
  let x, z;
  if (spots.length > 0 && Math.random() < 0.75) {
    const spot = spots[Math.floor(Math.random() * spots.length)];
    x = spot.x + (Math.random() - 0.5) * 0.4;
    z = spot.z + (Math.random() - 0.5) * 0.3;
  } else {
    x = (Math.random() - 0.5) * 8.0;
    z = -4.0 - Math.random() * 7.0;
  }

  x = THREE.MathUtils.clamp(x, FIELD_BOUNDS.minX + 0.5, FIELD_BOUNDS.maxX - 0.5);
  z = THREE.MathUtils.clamp(z, FIELD_BOUNDS.minZ + 0.5, FIELD_BOUNDS.maxZ - 0.4);

  const heading = x < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  const rabbit = new BalloonRabbit({
    position: new THREE.Vector3(x, 0, z),
    heading,
    isBonus,
  });

  scene.add(rabbit.group);
  animals.push(rabbit);
  return rabbit;
}

function spawnBonusCritter() {
  const choice = Math.random();
  let critter;

  if (choice < 0.35) {
    critter = spawnRabbit(true);
  } else if (choice < 0.7) {
    // Twisted balloon dog galloping across clearing
    const startLeft = Math.random() < 0.5;
    const x = startLeft ? FIELD_BOUNDS.minX + 0.2 : FIELD_BOUNDS.maxX - 0.2;
    const z = -4.0 - Math.random() * 7.5;
    const heading = startLeft
      ? Math.PI * 0.5 + (Math.random() - 0.5) * 0.4
      : -Math.PI * 0.5 + (Math.random() - 0.5) * 0.4;

    critter = new BalloonDog({
      position: new THREE.Vector3(x, 0, z),
      heading,
    });
    scene.add(critter.group);
    animals.push(critter);
  } else {
    // Balloon duck waddling across clearing
    const startLeft = Math.random() < 0.5;
    const x = startLeft ? FIELD_BOUNDS.minX + 0.2 : FIELD_BOUNDS.maxX - 0.2;
    const z = -4.0 - Math.random() * 7.5;
    const heading = startLeft
      ? Math.PI * 0.5 + (Math.random() - 0.5) * 0.4
      : -Math.PI * 0.5 + (Math.random() - 0.5) * 0.4;

    critter = new BalloonDuck({
      position: new THREE.Vector3(x, 0, z),
      heading,
    });
    scene.add(critter.group);
    animals.push(critter);
  }

  return critter;
}

function clearAllAnimals() {
  for (let i = animals.length - 1; i >= 0; i--) {
    animals[i].destroy(scene);
  }
  animals.length = 0;
  activeBear = null;
}

// Initial gallery wildlife
for (let i = 0; i < TARGET_DEER_COUNT; i++) {
  spawnDeer(false);
}
for (let i = 0; i < TARGET_RABBIT_COUNT; i++) {
  spawnRabbit(false);
}

// --- Match Progression ---
function startMatch() {
  currentScore = 0;
  currentPops = 0;
  startRound(1);
}

function startRound(roundNum) {
  currentRound = roundNum;
  roundTimer = 45.0;
  lastTickSecond = -1;
  gameState = roundNum === 1 ? 'ROUND_1' : roundNum === 2 ? 'ROUND_2' : 'ROUND_3';

  scoreboard.setTargetVisible(false);
  scoreboard.setData({
    round: `ROUND ${currentRound}/3`,
    score: currentScore,
    pops: currentPops,
    timeLeft: roundTimer,
    statusText: `ROUND ${currentRound}/3: HUNT BUCKS! WATCH FOR DOES!`,
    statusColor: '#fbbf24',
  });

  sound.playStartFanfare();
}

function startBearAttack() {
  gameState = 'BEAR_ATTACK';
  roundTimer = 0;
  lastTickSecond = -1;

  clearAllAnimals();

  // Announce Bear Attack!
  scoreboard.setTargetVisible(false);
  scoreboard.setData({
    round: 'BEAR ATTACK!',
    score: currentScore,
    pops: currentPops,
    timeLeft: 0,
    statusText: 'BEAR ATTACK! STOP IT!',
    statusColor: '#ef4444',
  });

  sound.playBearRoar();

  // Spawn Boss Bear emerging from behind deep trees (z = -14.5)
  activeBear = new BalloonBear({ position: new THREE.Vector3(0, 0, -14.5) });
  scene.add(activeBear.group);
  animals.push(activeBear);
}

function startBonusRound() {
  gameState = 'BONUS_ROUND';
  roundTimer = 20.0;
  lastTickSecond = -1;
  bonusSpawnTimer = 0;

  clearAllAnimals();

  scoreboard.setTargetVisible(false);
  scoreboard.setData({
    round: 'BONUS (20s)',
    score: currentScore,
    pops: currentPops,
    timeLeft: roundTimer,
    statusText: '20s BONUS FRENZY! POP CRITTERS!',
    statusColor: '#38bdf8',
  });

  sound.playStartFanfare();

  // Rapid initial spawn of bonus critters
  for (let i = 0; i < TARGET_BONUS_CRITTERS; i++) {
    spawnBonusCritter();
  }
}

function handleStartTargetHit() {
  particles.spawnPopBurst(new THREE.Vector3(0, 1.48, -2.4), 0xef233c, 50);
  sound.playBalloonPop(true);

  if (gameState === 'IDLE' || gameState === 'GAME_OVER' || gameState === 'MATCH_COMPLETE') {
    startMatch();
  } else if (gameState === 'INTERMISSION_1') {
    startRound(2);
  } else if (gameState === 'INTERMISSION_2') {
    startRound(3);
  }
}

// --- Shooting & Hit Handling ---
function handleShot() {
  initAmbience();

  const hit = pistol.fire(animals, scoreboard.targetHitbox);
  if (!hit) return;

  if (hit.type === 'start_target') {
    handleStartTargetHit();
  } else if (hit.type === 'animal') {
    const isHuntingRound =
      gameState === 'ROUND_1' || gameState === 'ROUND_2' || gameState === 'ROUND_3';
    const isBearFight = gameState === 'BEAR_ATTACK';
    const isBonus = gameState === 'BONUS_ROUND';

    if (!isHuntingRound && !isBearFight && !isBonus) return;

    // 1. Wounded Animal (Buck hit 1/2 or Bear flinch)
    if (hit.isWounded) {
      particles.spawnAirLeakPuff(hit.point, hit.color || 0xffffff);
      particles.spawnScorePopup(hit.point, hit.bonusText, '#f97316');

      scoreboard.setData({
        statusText: hit.bonusText,
        statusColor: '#f97316',
      });
      return;
    }

    // 2. Killed Animal (Instant kill, downed buck, doe penalty, bear slain, or bonus critter)
    if (hit.isKilled) {
      currentScore = Math.max(-9999, currentScore + hit.points);
      if (hit.points > 0) {
        currentPops += 1;
      }

      const burstCount = hit.kind === 'bear' ? 75 : 45;
      particles.spawnPopBurst(hit.point, hit.color, burstCount);

      const popupColor =
        hit.kind === 'doe'
          ? '#ef4444'
          : hit.isBonus
          ? '#fde047'
          : hit.kind === 'buck'
          ? '#38bdf8'
          : '#4ade80';

      particles.spawnScorePopup(hit.point, hit.bonusText, popupColor);

      if (hit.sound === 'doe_fail') {
        sound.playDoeDeflate();
        sound.playEliminatedBuzzer();
      } else if (hit.sound === 'bear_slain') {
        sound.playBalloonPop(true);
        sound.playBonusDing();
        sound.playRoundComplete();
      } else {
        sound.playBalloonPop(hit.isBuck);
        if (hit.isBonus) {
          sound.playBonusDing();
        }
      }

      scoreboard.setData({
        score: currentScore,
        pops: currentPops,
        statusText: hit.bonusText,
        statusColor: popupColor,
      });

      // Bear defeated -> Transition to Bonus Round!
      if (hit.kind === 'bear' && gameState === 'BEAR_ATTACK') {
        setTimeout(() => {
          if (gameState === 'BEAR_ATTACK') {
            startBonusRound();
          }
        }, 800);
      }
    }
  }
}

// --- WebXR Controllers Setup ---
const controller0 = renderer.xr.getController(0);
const controller1 = renderer.xr.getController(1);
scene.add(controller0, controller1);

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

// --- WebXR Session Handling (Supports both immersive-ar and immersive-vr) ---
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
  if (e.target.tagName === 'BUTTON') return;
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

  // 1. Timed Round State Machine
  const isHuntingRound =
    gameState === 'ROUND_1' || gameState === 'ROUND_2' || gameState === 'ROUND_3';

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
        gameState = 'INTERMISSION_1';
        sound.playRoundComplete();
        scoreboard.setData({
          timeLeft: 0,
          statusText: 'ROUND 1 COMPLETE! SHOOT TARGET FOR ROUND 2',
          statusColor: '#4ade80',
        });
        scoreboard.setTargetVisible(true, 'ROUND 2');
      } else if (gameState === 'ROUND_2') {
        gameState = 'INTERMISSION_2';
        sound.playRoundComplete();
        scoreboard.setData({
          timeLeft: 0,
          statusText: 'ROUND 2 COMPLETE! SHOOT TARGET FOR ROUND 3',
          statusColor: '#4ade80',
        });
        scoreboard.setTargetVisible(true, 'ROUND 3');
      } else if (gameState === 'ROUND_3') {
        // End of Round 3 -> TRIGGER BEAR ATTACK!
        startBearAttack();
      }
    } else {
      scoreboard.setData({ timeLeft: roundTimer });
    }
  } else if (gameState === 'BEAR_ATTACK') {
    // Check if Bear reached the counter (z >= -2.1)
    if (activeBear && activeBear.hasReachedCounter) {
      sound.playBearAttack();
      sound.playEliminatedBuzzer();
      gameState = 'GAME_OVER';
      scoreboard.setData({
        round: 'GAME OVER',
        timeLeft: 0,
        statusText: 'MAULED BY THE BEAR! GAME OVER',
        statusColor: '#ef4444',
      });
      scoreboard.setTargetVisible(true, 'PLAY AGAIN');
    }
  } else if (gameState === 'BONUS_ROUND') {
    roundTimer -= dt;
    const currentSec = Math.ceil(roundTimer);

    if (currentSec <= 10 && currentSec > 0 && currentSec !== lastTickSecond) {
      sound.playTick();
      lastTickSecond = currentSec;
    }

    if (roundTimer <= 0) {
      roundTimer = 0;
      gameState = 'MATCH_COMPLETE';
      sound.playRoundComplete();
      clearAllAnimals();

      // Persist High Score
      const high = parseInt(localStorage.getItem('balloon_buck_high') || '0', 10);
      if (currentScore > high) {
        localStorage.setItem('balloon_buck_high', currentScore.toString());
      }

      scoreboard.setData({
        round: 'MATCH COMPLETE',
        timeLeft: 0,
        statusText: `MATCH COMPLETE! FINAL SCORE: ${currentScore}`,
        statusColor: '#4ade80',
      });
      scoreboard.setTargetVisible(true, 'PLAY AGAIN');
    } else {
      scoreboard.setData({ timeLeft: roundTimer });
    }
  }

  // 2. Animal Population Spawning & Management
  if (isHuntingRound || gameState === 'IDLE' || gameState.startsWith('INTERMISSION')) {
    deerSpawnTimer += dt;
    const activeDeerCount = animals.filter((a) => a.isAlive && a.kind !== 'rabbit').length;
    if (deerSpawnTimer > 1.2 && activeDeerCount < TARGET_DEER_COUNT) {
      spawnDeer(true);
      deerSpawnTimer = 0;
    }

    rabbitSpawnTimer += dt;
    const activeRabbitCount = animals.filter((a) => a.isAlive && a.kind === 'rabbit').length;
    if (rabbitSpawnTimer > 1.6 && activeRabbitCount < TARGET_RABBIT_COUNT) {
      spawnRabbit(false);
      rabbitSpawnTimer = 0;
    }
  } else if (gameState === 'BONUS_ROUND') {
    bonusSpawnTimer += dt;
    const activeCritterCount = animals.filter((a) => a.isAlive).length;
    if (bonusSpawnTimer > 0.35 && activeCritterCount < TARGET_BONUS_CRITTERS) {
      spawnBonusCritter();
      bonusSpawnTimer = 0;
    }
  }

  // Clean up popped or escaped animals
  for (let i = animals.length - 1; i >= 0; i--) {
    const a = animals[i];
    if (!a.isAlive) {
      a.destroy(scene);
      animals.splice(i, 1);
    }
  }

  // Update living animals with forest obstacles
  const obstacles = forest.getObstacles();
  for (let i = 0; i < animals.length; i++) {
    animals[i].update(dt, animals, obstacles);
  }

  // 3. Update Visual Systems
  forest.update(elapsedTime);
  counter.update(elapsedTime);
  scoreboard.update(dt);
  particles.update(dt);
  pistol.update(dt, animals, scoreboard.targetHitbox);

  // 4. Render Scene
  renderer.render(scene, camera);
});
