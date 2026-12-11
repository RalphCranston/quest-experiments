import * as THREE from 'three';
import { sound } from './audio.js';
import { ParticleManager } from './particles.js';
import { BalloonDeer } from './balloonDeer.js';
import { BalloonForest } from './balloonForest.js';
import { GalleryCounter } from './galleryCounter.js';
import { Scoreboard } from './scoreboard.js';
import { CorkRifle } from './rifle.js';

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
// Warm twilight hemisphere light
const hemiLight = new THREE.HemisphereLight(0xffedd5, 0x1e293b, 1.1);
scene.add(hemiLight);

// Directional golden sunlight from upper-right
const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.3);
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

// Cozy warm lantern light illuminating the counter
const counterLantern = new THREE.PointLight(0xf59e0b, 1.6, 7.5);
counterLantern.position.set(0, 2.3, -1.4);
scene.add(counterLantern);

// --- Build Game Worlds ---
const particles = new ParticleManager(scene);
const forest = new BalloonForest(scene);
const counter = new GalleryCounter(scene);
const scoreboard = new Scoreboard(scene);
const rifle = new CorkRifle(scene, camera);

// Start with desktop first-person mount
rifle.attachToDesktop();

// --- Game State & Rules ---
// State: 'IDLE' | 'IN_ROUND' | 'ROUND_OVER' | 'ELIMINATED'
let gameState = 'IDLE';
let currentRound = 1;
let currentScore = 0;
let roundTimer = 60.0;
let lastTickSecond = -1;

// --- Deer Herd Management ---
const herd = [];
const TARGET_HERD_COUNT = 4;
let spawnTimer = 0;

function spawnDeer(atEdge = false) {
  const isBuck = Math.random() < 0.48; // ~48% Bucks, 52% Does

  let x, z, heading;
  if (atEdge) {
    // Spawn from left or right forest flank
    const fromLeft = Math.random() < 0.5;
    x = fromLeft ? -6.2 : 6.2;
    z = -3.5 - Math.random() * 8.0;
    heading = fromLeft ? Math.PI * 0.5 + (Math.random() - 0.5) * 0.5 : -Math.PI * 0.5 + (Math.random() - 0.5) * 0.5;
  } else {
    // Initial scenic distribution
    x = (Math.random() - 0.5) * 8.0;
    z = -4.0 - Math.random() * 7.5;
    heading = Math.random() * Math.PI * 2;
  }

  const deer = new BalloonDeer({
    isBuck,
    position: new THREE.Vector3(x, 0, z),
    heading,
  });

  scene.add(deer.group);
  herd.push(deer);
  return deer;
}

// Initial herd
for (let i = 0; i < TARGET_HERD_COUNT; i++) {
  spawnDeer(false);
}

// --- Start / Restart Game Round ---
function startNewRound(isNextRound = true) {
  if (isNextRound) {
    currentRound++;
  } else {
    currentRound = 1;
    currentScore = 0;
  }

  roundTimer = 60.0;
  lastTickSecond = -1;
  gameState = 'IN_ROUND';

  scoreboard.setTargetVisible(false);
  scoreboard.setData({
    round: currentRound,
    score: currentScore,
    timeLeft: roundTimer,
    statusText: 'HUNT IN PROGRESS — BUCKS ONLY!',
    statusColor: '#fbbf24',
  });

  // Sound fanfare
  sound.playStartFanfare();
}

function handleStartTargetHit() {
  // Pop the bullseye balloon target
  particles.spawnPopBurst(new THREE.Vector3(0, 1.48, -2.4), 0xef233c, 50);
  sound.playBalloonPop(true);

  if (gameState === 'IDLE') {
    startNewRound(false);
  } else if (gameState === 'ROUND_OVER') {
    startNewRound(true);
  } else if (gameState === 'ELIMINATED') {
    startNewRound(false);
  }
}

// --- Firing Action & Hit Handling ---
function handleShot() {
  const hit = rifle.fire(herd, scoreboard.targetHitbox);

  if (!hit) return;

  if (hit.type === 'start_target') {
    handleStartTargetHit();
  } else if (hit.type === 'deer') {
    if (gameState !== 'IN_ROUND') return;

    if (hit.isBuck) {
      // BUCK POPPED!
      currentScore += hit.points;
      particles.spawnPopBurst(hit.point, hit.color, 45);
      particles.spawnScorePopup(hit.point, hit.bonusText, hit.isBonus ? '#fde047' : '#38bdf8');

      sound.playBalloonPop(true);
      if (hit.isBonus) {
        sound.playBonusDing();
      }

      scoreboard.setData({
        score: currentScore,
        statusText: hit.isBonus ? hit.bonusText : 'BUCK POPPED! +100',
        statusColor: hit.isBonus ? '#fde047' : '#38bdf8',
      });
    } else {
      // DOE SHOT! ELIMINATION!
      particles.spawnPopBurst(hit.point, hit.color, 45);
      particles.spawnScorePopup(hit.point, 'DOE! ELIMINATED', '#ef4444');

      // Sad deflate whistle + fail buzzer
      sound.playDoeDeflate();
      sound.playEliminatedBuzzer();

      gameState = 'ELIMINATED';
      scoreboard.setData({
        statusText: 'ELIMINATED! You shot a Doe!',
        statusColor: '#ef4444',
      });
      scoreboard.setTargetVisible(true, 'SHOOT TO TRY AGAIN!');
    }
  }
}

// --- WebXR Controllers Setup ---
const controller0 = renderer.xr.getController(0);
const controller1 = renderer.xr.getController(1);
scene.add(controller0, controller1);

let primaryController = null;

function onXRSelectStart(evt) {
  // Mount rifle to whichever controller pulled the trigger first
  if (primaryController !== evt.target) {
    primaryController = evt.target;
    rifle.attachToController(primaryController);
  }
  handleShot();
}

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

  const sessionInit =
    mode === 'immersive-ar'
      ? { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] }
      : { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] };

  try {
    const session = await navigator.xr.requestSession(mode, sessionInit);
    currentSession = session;

    const isAR = mode === 'immersive-ar';

    // In AR: keep player's half of the room (z > -1.5) transparent real passthrough!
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
      forest.setARMode(false);
      rifle.attachToDesktop();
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
const aimPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 6.5); // imaginary aiming plane at z = -6.5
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
    rifle.setDesktopAim(aimIntersection);
  }

  // Smooth camera pan to survey the entire clearing
  camera.rotation.y = -mouseCoords.x * 0.28;
  camera.rotation.x = mouseCoords.y * 0.14;
});

window.addEventListener('click', (e) => {
  // Ignore clicks on HUD buttons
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

renderer.setAnimationLoop((_, frame) => {
  const dt = Math.min(clock.getDelta(), 0.1);
  const elapsedTime = clock.getElapsedTime();

  // 1. Update Game Timer in Round
  if (gameState === 'IN_ROUND') {
    roundTimer -= dt;
    const currentSec = Math.ceil(roundTimer);

    // Audio tick countdown for final 10 seconds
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
        statusText: `ROUND COMPLETE! Final Score: ${currentScore}`,
        statusColor: '#4ade80',
      });
      scoreboard.setTargetVisible(true, 'SHOOT FOR NEXT ROUND!');
    } else {
      scoreboard.setData({
        timeLeft: roundTimer,
      });
    }
  }

  // 2. Manage Herd Population
  spawnTimer += dt;
  if (spawnTimer > 1.8 && herd.filter((d) => d.isAlive).length < TARGET_HERD_COUNT) {
    spawnDeer(true);
    spawnTimer = 0;
  }

  // Clean up dead or despawned deer
  for (let i = herd.length - 1; i >= 0; i--) {
    const d = herd[i];
    if (!d.isAlive) {
      d.destroy(scene);
      herd.splice(i, 1);
    }
  }

  // Update living deer
  herd.forEach((d) => d.update(dt, herd));

  // 3. Update Visual Systems
  counter.update(elapsedTime);
  scoreboard.update(dt);
  particles.update(dt);
  rifle.update(dt, herd, scoreboard.targetHitbox);

  // 4. Render Scene
  renderer.render(scene, camera);
});
