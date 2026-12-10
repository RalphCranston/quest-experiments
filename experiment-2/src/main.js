import * as THREE from 'three';

const statusEl = document.getElementById('status');
const btnVR = document.getElementById('btn-vr');
const btnAR = document.getElementById('btn-ar');
const btnGemini = document.getElementById('btn-gemini');

// --- Scene, Camera, Renderer ---
const scene = new THREE.Scene();
const vrBgColor = new THREE.Color(0x0d1117);
scene.background = vrBgColor;

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 100);
camera.position.set(0, 1.6, 2);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
document.body.appendChild(renderer.domElement);

// --- Lighting ---
scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 1.2));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
dirLight.position.set(2, 4, 2);
scene.add(dirLight);

// --- Starter Reference Object (floating 1.5m in front of user) ---
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(0.3, 0.3, 0.3),
  new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.35, metalness: 0.2 })
);
cube.position.set(0, 1.4, -1.5);
scene.add(cube);

// Subtle floor grid (hidden automatically in AR passthrough)
const grid = new THREE.GridHelper(10, 20, 0x30363d, 0x21262d);
scene.add(grid);

// --- WebXR Controllers ---
const controller0 = renderer.xr.getController(0);
const controller1 = renderer.xr.getController(1);
scene.add(controller0, controller1);

function onSelect() {
  cube.material.color.setHex(Math.random() * 0xffffff);
}
controller0.addEventListener('selectstart', onSelect);
controller1.addEventListener('selectstart', onSelect);

// --- WebXR Session Handling (supports both VR and AR/Passthrough) ---
let currentSession = null;

async function startXR(mode) {
  if (!navigator.xr) return;
  if (currentSession) {
    await currentSession.end();
    return;
  }

  const sessionInit =
    mode === 'immersive-ar'
      ? { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking', 'hit-test'] }
      : { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] };

  try {
    const session = await navigator.xr.requestSession(mode, sessionInit);
    currentSession = session;

    const isAR = mode === 'immersive-ar';
    scene.background = isAR ? null : vrBgColor;
    grid.visible = !isAR;

    session.addEventListener('end', () => {
      currentSession = null;
      scene.background = vrBgColor;
      grid.visible = true;
      statusEl.textContent = 'XR session ended.';
    });

    await renderer.xr.setSession(session);
    statusEl.textContent = `Running in ${isAR ? 'AR (Passthrough)' : 'VR'} mode.`;
  } catch (err) {
    statusEl.textContent = `Failed to start ${mode}: ${err.message}`;
  }
}

async function checkXRSupport() {
  if (!navigator.xr) {
    statusEl.textContent = 'WebXR not available in this browser (open on Quest 3 over HTTPS).';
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
      ? `Ready — VR: ${vrOk ? 'yes' : 'no'}, AR: ${arOk ? 'yes' : 'no'}`
      : 'No VR/AR headset detected (previewing in desktop mode).';
}

btnVR.addEventListener('click', () => startXR('immersive-vr'));
btnAR.addEventListener('click', () => startXR('immersive-ar'));
checkXRSupport();

// --- Gemini Helper (calls local Vite /api/gemini -> Vertex AI) ---
export async function askGemini(prompt, { model, systemInstruction } = {}) {
  const endpoint = import.meta.env.VITE_GEMINI_API_URL || '/api/gemini';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, model, systemInstruction }),
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('No Gemini backend connected (set VITE_GEMINI_API_URL to a Cloud Run endpoint for GitHub Pages, or run npm run dev locally).');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data.text;
}

btnGemini.addEventListener('click', async () => {
  btnGemini.disabled = true;
  statusEl.textContent = 'Calling Gemini…';
  try {
    const reply = await askGemini('Give a fun 1-sentence idea for a Meta Quest 3 mini-game.');
    statusEl.textContent = reply;
  } catch (err) {
    statusEl.textContent = `Gemini error: ${err.message}`;
  } finally {
    btnGemini.disabled = false;
  }
});

// --- Resize & Render Loop ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

renderer.setAnimationLoop((_, frame) => {
  cube.rotation.x += 0.008;
  cube.rotation.y += 0.012;
  renderer.render(scene, camera);
});
