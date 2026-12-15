import * as THREE from 'three';
import { preloadAssets } from './assets.js';
import { setupXR } from './vr/xrSetup.js';
import { createLocomotion } from './vr/locomotion.js';
import { buildStudioRoom } from './scene/studioRoom.js';
import { createFretboard3D } from './scene/fretboard3d.js';
import { createHarmonicRig3D } from './scene/harmonicRig3d.js';
import { createStudioBoardHud } from './ui/studioBoardHud.js';
import { createVRKeyboard3D } from './ui/vrKeyboard3d.js';
import { guitarSynth } from './audio/guitarSynth.js';
import { MODULE_LIST, getPassedCount, getProgress, onProgressChange } from './state/progress.js';
import { createFretboardModule } from './modules/fretboardModule.js';
import { createIntervalsModule } from './modules/intervalsModule.js';
import { createChordsModule } from './modules/chordsModule.js';
import { createScalesModule } from './modules/scalesModule.js';
import { createKeysModule } from './modules/keysModule.js';
import { createGeminiModule } from './modules/geminiModule.js';

async function boot() {
  // Preload studio textures & Blender .glb models
  await preloadAssets();

const hudEl = document.getElementById('hud');
const xrLaunchWrap = document.getElementById('xr-launch-wrap');
const btnArToggle = document.getElementById('btn-ar-toggle');

let studioRoom = null;
let fretboard = null;
let harmonicRig = null;
let hud = null;
let vrKeyboard = null;

function applyARVisualState(isAR) {
  studioRoom?.setRoomVisible(!isAR);
  fretboard?.setARLayout(isAR);
  harmonicRig?.setARLayout(isAR);
  hud?.setARLayout(isAR);
  hud?.setARState(isAR);
  vrKeyboard?.setARLayout(isAR);
  if (btnArToggle) {
    btnArToggle.textContent = isAR ? '🏠 Studio View' : '👓 AR View';
    btnArToggle.classList.toggle('ar-on', isAR);
  }
}

const xr = setupXR({
  onSessionChange(isXR) {
    hudEl?.classList.toggle('hidden', isXR);
    if (xrLaunchWrap) xrLaunchWrap.style.display = isXR ? 'none' : 'flex';
  },
  onARModeChange(isAR) {
    applyARVisualState(isAR);
  },
});

let locomotion = null;

studioRoom = buildStudioRoom({
  onTeleport(pad) {
    guitarSynth.unlock();
    guitarSynth.playUiChime('select');
    locomotion?.glideTo(pad.x, pad.z, pad.yaw);
  },
});
xr.scene.add(studioRoom.root);

locomotion = createLocomotion(xr.rig, xr.camera, studioRoom.roomBounds, xr.renderer.domElement);

let activeModule = null;
let currentMode = 'learn';

fretboard = createFretboard3D({
  onFretTrigger(node) {
    guitarSynth.unlock();
    activeModule?.onFretClick(node);
  },
});
xr.scene.add(fretboard.root);

harmonicRig = createHarmonicRig3D({
  onNoteClick(pc) {
    guitarSynth.unlock();
    if (activeModule) {
      activeModule.onClockNoteClick(pc);
    } else {
      guitarSynth.pluckNote(48 + pc);
    }
  },
  onTowerSlotClick(slot, val) {
    guitarSynth.unlock();
    activeModule?.onTowerSlotClick(slot, val);
  },
});
xr.scene.add(harmonicRig.root);

function returnToMenu() {
  if (activeModule) {
    activeModule.stop();
    activeModule = null;
  }
  studioRoom.setPostersVisible(true);
  harmonicRig.setMode('clock');
  harmonicRig.setClockHighlights(new Map(), { centerTitle: '12 Notes', centerSub: 'B-C & E-F = 1 fret' });
  fretboard.setHighlights([], { showAllNoteNames: true });
  hud.setMenuMode(true);
  syncDesktopHud();
}

hud = createStudioBoardHud({
  onSelectModule: (id) => startModule(id, 'learn'),
  onReturnMenu: returnToMenu,
  onSetMode: (mode) => {
    currentMode = mode;
    activeModule?.setMode(mode);
    syncDesktopHud();
  },
  onRepeat: () => {
    guitarSynth.unlock();
    activeModule?.repeat();
  },
  onHint: () => {
    guitarSynth.unlock();
    activeModule?.hint();
  },
  onAskGemini: () => startModule('gemini', 'learn'),
  onToggleAR: () => {
    guitarSynth.unlock();
    xr.toggleARMode();
  },
});
xr.scene.add(hud.group);

let geminiModule = null;
vrKeyboard = createVRKeyboard3D({
  onSubmit: (q) => {
    startModule('gemini', 'submit');
    geminiModule?.submitQuestion(q);
  },
  onClose: () => {
    geminiModule?.start('keep');
  },
});
xr.scene.add(vrKeyboard.group);

const modules = new Map();
const registerModule = (mod) => modules.set(mod.id, mod);

const modCtx = {
  hud,
  fretboard,
  harmonicRig,
  vrKeyboard,
  onSetPosters: (v) => studioRoom.setPostersVisible(v),
};
registerModule(createFretboardModule(modCtx));
registerModule(createIntervalsModule(modCtx));
registerModule(createChordsModule(modCtx));
registerModule(createScalesModule(modCtx));
registerModule(createKeysModule(modCtx));
geminiModule = createGeminiModule(modCtx);
registerModule(geminiModule);

function startModule(id, mode = 'learn') {
  guitarSynth.unlock();
  if (activeModule) activeModule.stop();
  const next = modules.get(id) || null;
  activeModule = next;
  currentMode = mode;
  if (!next) {
    returnToMenu();
    return;
  }
  hud.setMenuMode(false);
  next.start(mode);
  syncDesktopHud();
}

// ============================================================================
// Desktop HUD Wiring
// ============================================================================
const hudModuleButtons = document.getElementById('hud-module-buttons');
const hudStats = document.getElementById('hud-stats');
const btnLearnHud = document.getElementById('btn-mode-learn');
const btnQuizHud = document.getElementById('btn-mode-quiz');
const btnRepeatHud = document.getElementById('btn-repeat-hud');
const btnHintHud = document.getElementById('btn-hint-hud');
const btnMenuHud = document.getElementById('btn-menu-hud');

const hudBtnById = new Map();
for (const meta of MODULE_LIST) {
  const btn = document.createElement('button');
  btn.className = 'hud-btn';
  btn.textContent = `${meta.num}. ${meta.title}`;
  btn.addEventListener('click', () => startModule(meta.id, 'learn'));
  hudModuleButtons?.appendChild(btn);
  hudBtnById.set(meta.id, btn);
}

btnLearnHud?.addEventListener('click', () => {
  if (!activeModule) startModule('fretboard', 'learn');
  else {
    currentMode = 'learn';
    activeModule.setMode('learn');
    syncDesktopHud();
  }
});
btnQuizHud?.addEventListener('click', () => {
  if (!activeModule) startModule('fretboard', 'quiz');
  else {
    currentMode = 'quiz';
    activeModule.setMode('quiz');
    syncDesktopHud();
  }
});
btnRepeatHud?.addEventListener('click', () => {
  guitarSynth.unlock();
  activeModule?.repeat();
});
btnHintHud?.addEventListener('click', () => {
  guitarSynth.unlock();
  activeModule?.hint();
});
btnMenuHud?.addEventListener('click', returnToMenu);
btnArToggle?.addEventListener('click', () => {
  guitarSynth.unlock();
  xr.toggleARMode();
});

const geminiInput = document.getElementById('gemini-input');
const btnGeminiAsk = document.getElementById('btn-gemini-ask');
const btnGeminiMic = document.getElementById('btn-gemini-mic');

function submitDesktopGemini() {
  const text = geminiInput?.value?.trim() || 'Can you show me a Gdim guitar chord?';
  startModule('gemini', 'submit');
  geminiModule.submitQuestion(text);
}

btnGeminiAsk?.addEventListener('click', submitDesktopGemini);
geminiInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitDesktopGemini();
  }
});
btnGeminiMic?.addEventListener('click', () => {
  startModule('gemini', 'learn');
  geminiModule.toggleVoice();
});

function syncDesktopHud() {
  const p = getProgress();
  const passed = getPassedCount();
  for (const meta of MODULE_LIST) {
    const btn = hudBtnById.get(meta.id);
    if (!btn) continue;
    const isPassed = p.passed[meta.id];
    const isActive = activeModule?.id === meta.id;
    btn.textContent = `${isPassed ? '✓ ' : ''}${meta.num}. ${meta.title}`;
    btn.classList.toggle('active', isActive);
    btn.classList.toggle('passed', isPassed && !isActive);
  }
  if (hudStats) hudStats.textContent = `Mastery: ${passed}/5`;
  btnLearnHud?.classList.toggle('active', Boolean(activeModule) && currentMode === 'learn');
  btnQuizHud?.classList.toggle('active', Boolean(activeModule) && currentMode === 'quiz');
}

onProgressChange(() => {
  hud.refreshMenu();
  syncDesktopHud();
});

// Initialize studio in Menu Mode (with interactive fretboard ready to pluck)
returnToMenu();

// ============================================================================
// Unified Ray & Hand / Desktop Click Handling
// ============================================================================
function getInteractables() {
  return [
    ...vrKeyboard.getClickTargets(),
    ...hud.getClickTargets(),
    ...fretboard.getClickTargets(),
    ...harmonicRig.getClickTargets(),
    ...studioRoom.getClickTargets(),
  ];
}

function dispatchTrigger(obj) {
  if (!obj) return;
  guitarSynth.unlock();
  if (typeof obj.userData?.onTrigger === 'function') {
    obj.userData.onTrigger();
  }
}

xr.setOnRayClick((hit) => {
  dispatchTrigger(hit.object);
});

const mouseNdc = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

xr.renderer.domElement.addEventListener('pointermove', (e) => {
  if (xr.renderer.xr.isPresenting) return;
  mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

xr.renderer.domElement.addEventListener('pointerdown', (e) => {
  guitarSynth.unlock();
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

xr.renderer.domElement.addEventListener('pointerup', (e) => {
  if (xr.renderer.xr.isPresenting || e.button !== 0) return;
  if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 8) return;
  mouseNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
  const hit = xr.raycastMouse(mouseNdc, getInteractables());
  if (hit) dispatchTrigger(hit.object);
});

// ============================================================================
// Main Render Loop
// ============================================================================
const clock = new THREE.Clock();

xr.renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  const activeCam = xr.renderer.xr.isPresenting ? xr.renderer.xr.getCamera() : xr.camera;
  const interactables = getInteractables();

  locomotion.update(dt, xr.getSession(), activeCam);

  const { tipPositions, pinchEvents } = xr.update(interactables, activeCam);
  if (xr.renderer.xr.isPresenting) {
    fretboard.handlePinchHandles(pinchEvents);
    fretboard.checkFingertipPoke(tipPositions);
    vrKeyboard.checkFingertipPoke(tipPositions);
    const hoverObj = xr.controllers.find((c) => c.lastHit)?.lastHit?.object || null;
    hud.setHoveredObject(hoverObj);
    fretboard.setHoveredObject(hoverObj);
    harmonicRig.setHoveredObject(hoverObj);
    vrKeyboard.setHoveredObject(hoverObj);
  } else {
    const hoverHit = xr.raycastMouse(mouseNdc, interactables);
    const hoverObj = hoverHit ? hoverHit.object : null;
    hud.setHoveredObject(hoverObj);
    fretboard.setHoveredObject(hoverObj);
    harmonicRig.setHoveredObject(hoverObj);
    vrKeyboard.setHoveredObject(hoverObj);
    xr.renderer.domElement.style.cursor = hoverObj ? 'pointer' : '';
  }

  fretboard.update(dt, elapsed);
  studioRoom.update(elapsed);

  xr.renderer.render(xr.scene, xr.camera);
  });
}

boot().catch((err) => console.error('[Fretboard Theory Studio VR]', err));
