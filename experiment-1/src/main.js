import * as THREE from 'three';
import { sound } from './audio.js';
import { ParticleManager } from './particles.js';
import { BalloonDeer, BalloonRabbit, FIELD_BOUNDS } from './balloonDeer.js';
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

// --- Game State & Timed Arcade Rules ---
// State: 'IDLE' | 'IN_ROUND' | 'ROUND_OVER'
let gameState = 'IDLE';
let currentRound = 1;
let currentScore = 0;
let currentPops = 0;
let roundTimer = 60.0;
let lastTickSecond = -1;

// --- Animal Spawning (Bucks, Does, & Pop-Up Rabbits) ---
const animals = [];
const TARGET_DEER_COUNT = 4;
const TARGET_RABBIT_COUNT = 2;
let deerSpawnTimer = 0;
let rabbitSpawnTimer = 0;

function spawnDeer(fromEdge = false) {
  const livingBucks = animals.filter((a) => a.isAlive && a.kind === 'buck').length;
  // Guarantee at least 2 bucks on the field at any time
  const isBuck = livingBucks < 2 ? true : Math.random() < 0.52;

  let x, z, heading;
  if (fromEdge) {
    const entry = Math.random();
    if (entry < 0.38) {
      // Pop out from left forest edge heading +X (heading = +PI/2)
      x = FIELD_BOUNDS.minX + 0.1;
      z = -4.0 - Math.random() * 6.2;
      heading = Math.PI * 0.5 + (Math.random() - 0.5) * 0.4;
    } else if (entry < 0.76) {
      // Pop out from right forest edge heading -X (heading = -PI/2)
      x = FIELD_BOUNDS.maxX - 0.1;
      z = -4.0 - Math.random() * 6.2;
      heading = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.4;
    } else {
      // Pop out from back forest edge heading +Z toward clearing (heading = 0)
      x = (Math.random() - 0.5) * 7.6;
      z = FIELD_BOUNDS.minZ + 0.1;
      heading = (Math.random() - 0.5) * 0.5;
    }
  } else {
    x = (Math.random() - 0.5) * 7.6;
    z = -4.2 - Math.random() * 6.0;
    heading = Math.random() * Math.PI * 2;
  }

  const deer = new BalloonDeer({
    isBuck,
    position: new THREE.Vector3(x, 0, z),
    heading,
    initialState: fromEdge ? 'CAUTIOUS_WALK' : 'GRAZING',
  });

  scene.add(deer.group);
  animals.push(deer);
  return deer;
}

function spawnRabbit() {
  const spots = forest.getPopUpSpots();
  let x, z;
  if (spots.length > 0 && Math.random() < 0.75) {
    const spot = spots[Math.floor(Math.random() * spots.length)];
    x = spot.x + (Math.random() - 0.5) * 0.5;
    z = spot.z + (Math.random() - 0.5) * 0.3;
  } else {
    x = (Math.random() - 0.5) * 7.5;
    z = -4.0 - Math.random() * 6.0;
  }

  x = THREE.MathUtils.clamp(x, FIELD_BOUNDS.minX + 0.5, FIELD_BOUNDS.maxX - 0.5);
  z = THREE.MathUtils.clamp(z, FIELD_BOUNDS.minZ + 0.5, FIELD_BOUNDS.maxZ - 0.4);

  const heading = x < 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  const rabbit = new BalloonRabbit({
    position: new THREE.Vector3(x, 0, z),
    heading,
  });

  scene.add(rabbit.group);
  animals.push(rabbit);
  return rabbit;
}

// Initial gallery wildlife
for (let i = 0; i < TARGET_DEER_COUNT; i++) {
  spawnDeer(false);
}
for (let i = 0; i < TARGET_RABBIT_COUNT; i++) {
  spawnRabbit();
}

// --- Start / Restart Timed Round ---
function startNewRound(isNextRound = true) {
  if (isNextRound) {
    currentRound++;
  } else {
    currentRound = 1;
  }
  currentScore = 0;
  currentPops = 0;
  roundTimer = 60.0;
  lastTickSecond = -1;
  gameState = 'IN_ROUND';

  scoreboard.setTargetVisible(false);
  scoreboard.setData({
    round: currentRound,
    score: currentScore,
    pops: currentPops,
    timeLeft: roundTimer,
    statusText: 'POP AS MANY AS YOU CAN IN 60s!',
    statusColor: '#fbbf24',
  });

  sound.playStartFanfare();
}

function handleStartTargetHit() {
  particles.spawnPopBurst(new THREE.Vector3(0, 1.48, -2.4), 0xef233c, 50);
  sound.playBalloonPop(true);

  if (gameState === 'IDLE') {
    startNewRound(false);
  } else if (gameState === 'ROUND_OVER') {
    startNewRound(true);
  }
}

// --- Firing Action & Hit Handling ---
function handleShot() {
  const hit = pistol.fire(animals, scoreboard.targetHitbox);
  if (!hit) return;

  if (hit.type === 'start_target') {
    handleStartTargetHit();
  } else if (hit.type === 'animal') {
    if (gameState !== 'IN_ROUND') return;

    currentScore += hit.points;
    currentPops += 1;

    particles.spawnPopBurst(hit.point, hit.color, 45);
    particles.spawnScorePopup(
      hit.point,
      hit.bonusText,
      hit.isBonus ? '#fde047' : hit.kind === 'buck' ? '#38bdf8' : '#4ade80'
    );

    sound.playBalloonPop(hit.isBuck);
    if (hit.isBonus) {
      sound.playBonusDing();
    }

    scoreboard.setData({
      score: currentScore,
      pops: currentPops,
      statusText: hit.bonusText,
      statusColor: hit.isBonus ? '#fde047' : '#38bdf8',
    });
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

  // 1. Update Round Timer
  if (gameState === 'IN_ROUND') {
    roundTimer -= dt;
    const currentSec = Math.ceil(roundTimer);

    if (currentSec <= 10 && currentSec > 0 && currentSec !== lastTickSecond) {
      sound.playTick();
      lastTickSecond = currentSec;
    }

    if (roundTimer <= 0) {
      roundTimer = 0;
      gameState = 'ROUND_OVER';
      sound.playRoundComplete();

      scoreboard.setData({
        timeLeft: 0,
        statusText: `TIME! ${currentPops} POPS — SCORE: ${currentScore}`,
        statusColor: '#4ade80',
      });
      scoreboard.setTargetVisible(true, 'SHOOT FOR NEXT ROUND!');
    } else {
      scoreboard.setData({ timeLeft: roundTimer });
    }
  }

  // 2. Manage Pop-In / Pop-Out Wildlife Population
  deerSpawnTimer += dt;
  const activeDeerCount = animals.filter((a) => a.isAlive && a.kind !== 'rabbit').length;
  if (deerSpawnTimer > 1.2 && activeDeerCount < TARGET_DEER_COUNT) {
    spawnDeer(true);
    deerSpawnTimer = 0;
  }

  rabbitSpawnTimer += dt;
  const activeRabbitCount = animals.filter((a) => a.isAlive && a.kind === 'rabbit').length;
  if (rabbitSpawnTimer > 1.6 && activeRabbitCount < TARGET_RABBIT_COUNT) {
    spawnRabbit();
    rabbitSpawnTimer = 0;
  }

  // Clean up popped or forest-retreated animals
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
