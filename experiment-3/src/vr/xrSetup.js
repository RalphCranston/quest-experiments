import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const FINGER_CHAINS = [
  ['wrist', 'thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
  ['wrist', 'index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip'],
  ['wrist', 'middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip'],
  ['wrist', 'ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip'],
  ['wrist', 'pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip'],
];

const ALL_JOINT_NAMES = [...new Set(FINGER_CHAINS.flat())];

function createOfflineHandRig(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  const jointMat = new THREE.MeshStandardMaterial({
    color: 0xf7e3cf,
    roughness: 0.35,
    metalness: 0.05,
    transparent: true,
    opacity: 0.88,
  });
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xeed4bc,
    roughness: 0.42,
    metalness: 0.04,
    transparent: true,
    opacity: 0.78,
  });

  const jointGeo = new THREE.SphereGeometry(1, 10, 8);
  const boneGeo = new THREE.CylinderGeometry(1, 1, 1, 8);

  const jointMeshes = new Map();
  for (const name of ALL_JOINT_NAMES) {
    const isTip = name.endsWith('-tip');
    const isIndexOrThumb = name === 'index-finger-tip' || name === 'thumb-tip';
    const r = name === 'wrist' ? 0.016 : isTip ? 0.0085 : 0.009;
    const mesh = new THREE.Mesh(jointGeo, isIndexOrThumb ? tipMat.clone() : jointMat);
    mesh.scale.setScalar(r);
    mesh.visible = false;
    group.add(mesh);
    jointMeshes.set(name, mesh);
  }

  const boneSegments = [];
  for (const chain of FINGER_CHAINS) {
    for (let i = 0; i < chain.length - 1; i++) {
      const mesh = new THREE.Mesh(boneGeo, boneMat);
      mesh.visible = false;
      group.add(mesh);
      boneSegments.push({ a: chain[i], b: chain[i + 1], mesh });
    }
  }

  const pinchRingMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const pinchRing = new THREE.Mesh(new THREE.RingGeometry(0.011, 0.017, 20), pinchRingMat);
  pinchRing.visible = false;
  group.add(pinchRing);

  return { group, jointMeshes, boneSegments, pinchRing };
}

export function setupXR({ onSessionChange, onARModeChange } = {}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType('local-floor');
  renderer.shadowMap.enabled = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  document.body.appendChild(renderer.domElement);

  const vrBgColor = new THREE.Color(0xd9c7b0);
  const scene = new THREE.Scene();
  scene.background = vrBgColor;
  renderer.setClearColor(vrBgColor, 1);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.04, 50);
  camera.position.set(0, 1.58, 0);

  const rig = new THREE.Group();
  rig.position.set(0, 0, 1.75);
  rig.add(camera);
  scene.add(rig);

  // Dual Quest Touch Controllers + Hand TargetRaySpaces
  const controllers = [0, 1].map((idx) => {
    const controller = renderer.xr.getController(idx);
    const geom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -5),
    ]);
    const line = new THREE.Line(
      geom,
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 })
    );
    controller.add(line);

    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    dot.visible = false;
    scene.add(dot);

    const hand = renderer.xr.getHand(idx);
    rig.add(controller);
    rig.add(hand);

    const handVisual = createOfflineHandRig(scene);

    return {
      idx,
      controller,
      hand,
      handVisual,
      line,
      dot,
      connected: false,
      pinching: false,
      pinchPos: new THREE.Vector3(),
      indexTipPos: new THREE.Vector3(),
      hasHandPose: false,
      lastClickMs: 0,
      lastHit: null,
    };
  });

  // WebXR Enter VR & Enter AR Buttons (explicitly enables hand-tracking)
  const btnEnterVR = document.getElementById('btn-enter-vr');
  const btnEnterAR = document.getElementById('btn-enter-ar');
  const xrStatus = document.getElementById('xr-status');
  let activeSession = null;
  let sessionMode = null; // null | 'immersive-vr' | 'immersive-ar'
  let passthroughVisual = false;

  function setVisualAR(enabled) {
    passthroughVisual = Boolean(enabled);
    if (passthroughVisual) {
      scene.background = null;
      renderer.setClearColor(0x000000, 0);
    } else {
      scene.background = vrBgColor;
      renderer.setClearColor(vrBgColor, 1);
    }
    onARModeChange?.(passthroughVisual);
  }

  async function startXR(mode = 'immersive-vr') {
    if (!navigator.xr) return;
    if (activeSession) {
      if (sessionMode === mode) {
        await activeSession.end();
        return;
      }
      await activeSession.end();
    }
    try {
      const session = await navigator.xr.requestSession(mode, {
        optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'],
      });
      activeSession = session;
      sessionMode = mode;
      const isAR = mode === 'immersive-ar';
      setVisualAR(isAR);

      session.addEventListener('end', () => {
        activeSession = null;
        sessionMode = null;
        setVisualAR(false);
        if (btnEnterVR) btnEnterVR.textContent = 'Enter VR';
        if (btnEnterAR) btnEnterAR.textContent = 'Enter AR (Play Guitar)';
        if (xrStatus) xrStatus.textContent = 'XR session ended — desktop preview active';
        onSessionChange?.(false, null, null);
      });

      await renderer.xr.setSession(session);
      if (btnEnterVR) btnEnterVR.textContent = isAR ? 'Enter VR' : 'Exit VR';
      if (btnEnterAR) btnEnterAR.textContent = isAR ? 'Exit AR' : 'Enter AR (Play Guitar)';
      if (xrStatus) {
        xrStatus.textContent = isAR
          ? 'Running in Quest 3 AR Passthrough (Real Guitar Mode)'
          : 'Running in Meta Quest VR Studio';
      }
      onSessionChange?.(true, session, mode);
    } catch (err) {
      if (xrStatus) xrStatus.textContent = `Tap Enter ${mode === 'immersive-ar' ? 'AR' : 'VR'} below (${err.message})`;
    }
  }

  async function toggleARMode() {
    if (!activeSession) {
      setVisualAR(!passthroughVisual);
      return;
    }
    if (sessionMode === 'immersive-ar') {
      // Instant zero-disconnect toggle between real-world passthrough and full studio room!
      setVisualAR(!passthroughVisual);
      return;
    }
    // Currently in immersive-vr: attempt switch to immersive-ar
    await startXR('immersive-ar');
  }

  if (btnEnterVR || btnEnterAR) {
    btnEnterVR?.addEventListener('click', () => startXR('immersive-vr'));
    btnEnterAR?.addEventListener('click', () => startXR('immersive-ar'));
    if (!navigator.xr) {
      if (btnEnterVR) {
        btnEnterVR.textContent = 'VR Unavailable';
        btnEnterVR.disabled = true;
      }
      if (btnEnterAR) {
        btnEnterAR.textContent = 'AR Unavailable';
        btnEnterAR.disabled = true;
      }
    } else {
      Promise.all([
        navigator.xr.isSessionSupported('immersive-vr').catch(() => false),
        navigator.xr.isSessionSupported('immersive-ar').catch(() => false),
      ]).then(([vrOk, arOk]) => {
        if (btnEnterVR) {
          btnEnterVR.disabled = !vrOk;
          btnEnterVR.textContent = vrOk ? 'Enter VR' : 'No VR Headset';
        }
        if (btnEnterAR) {
          btnEnterAR.disabled = !arOk;
          btnEnterAR.textContent = arOk ? 'Enter AR (Play Guitar)' : 'AR Unavailable';
        }
        if (xrStatus) {
          xrStatus.textContent = vrOk || arOk
            ? `Quest WebXR Ready — VR: ${vrOk ? 'yes' : 'no'} • AR: ${arOk ? 'yes' : 'no'}`
            : 'Desktop mode (open over HTTPS on Quest 3 for VR/AR)';
        }
      });
    }
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const raycaster = new THREE.Raycaster();
  const tempMatrix = new THREE.Matrix4();
  const _pA = new THREE.Vector3();
  const _pB = new THREE.Vector3();
  const _dir = new THREE.Vector3();
  const _up = new THREE.Vector3(0, 1, 0);
  const _quat = new THREE.Quaternion();

  const handlers = {
    onRayClick: null,
  };
  let latestInteractables = [];

  controllers.forEach((ch) => {
    ch.controller.addEventListener('connected', () => {
      ch.connected = true;
    });
    ch.controller.addEventListener('disconnected', () => {
      ch.connected = false;
      ch.dot.visible = false;
    });
    ch.controller.addEventListener('selectstart', () => {
      const now = performance.now();
      if (now - ch.lastClickMs < 180) return;
      const freshHit = latestInteractables.length
        ? raycastFromController(ch.controller, latestInteractables)
        : null;
      const hit = freshHit || ch.lastHit;
      if (hit) {
        ch.lastClickMs = now;
        handlers.onRayClick?.(hit, ch.idx);
      }
    });
  });

  function raycastFromController(ctrl, targets) {
    tempMatrix.identity().extractRotation(ctrl.matrixWorld);
    raycaster.ray.origin.setFromMatrixPosition(ctrl.matrixWorld);
    raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix);
    const hits = raycaster.intersectObjects(targets, false);
    return hits[0] || null;
  }

  function raycastMouse(ndc, targets) {
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(targets, false);
    return hits[0] || null;
  }

  function updateHandVisualAndPinch(ch, activeCam) {
    const joints = ch.hand?.joints;
    if (!joints || !joints['wrist'] || !joints['wrist'].visible) {
      ch.hasHandPose = false;
      ch.pinching = false;
      ch.handVisual.group.visible = false;
      return { pinchJustStarted: false, pinchJustEnded: false };
    }

    ch.hasHandPose = true;
    ch.handVisual.group.visible = true;

    for (const [name, mesh] of ch.handVisual.jointMeshes.entries()) {
      const j = joints[name];
      if (j && j.visible) {
        j.getWorldPosition(_pA);
        mesh.position.copy(_pA);
        mesh.visible = true;
      } else {
        mesh.visible = false;
      }
    }

    for (const seg of ch.handVisual.boneSegments) {
      const ja = joints[seg.a];
      const jb = joints[seg.b];
      if (ja && jb && ja.visible && jb.visible) {
        ja.getWorldPosition(_pA);
        jb.getWorldPosition(_pB);
        _dir.subVectors(_pB, _pA);
        const len = _dir.length();
        if (len > 0.002) {
          seg.mesh.position.copy(_pA).add(_pB).multiplyScalar(0.5);
          seg.mesh.scale.set(0.0055, len, 0.0055);
          _quat.setFromUnitVectors(_up, _dir.normalize());
          seg.mesh.quaternion.copy(_quat);
          seg.mesh.visible = true;
        } else {
          seg.mesh.visible = false;
        }
      } else {
        seg.mesh.visible = false;
      }
    }

    const thumbTip = joints['thumb-tip'];
    const idxTip = joints['index-finger-tip'];
    let pinchJustStarted = false;
    let pinchJustEnded = false;

    if (thumbTip && idxTip && thumbTip.visible && idxTip.visible) {
      thumbTip.getWorldPosition(_pA);
      idxTip.getWorldPosition(_pB);
      ch.indexTipPos.copy(_pB);
      ch.pinchPos.copy(_pA).add(_pB).multiplyScalar(0.5);
      const dist = _pA.distanceTo(_pB);

      const wasPinching = ch.pinching;
      if (!wasPinching && dist < 0.036) {
        ch.pinching = true;
        pinchJustStarted = true;
      } else if (wasPinching && dist > 0.048) {
        ch.pinching = false;
        pinchJustEnded = true;
      }

      // Visual pinch ring feedback
      const ring = ch.handVisual.pinchRing;
      if (dist < 0.085) {
        ring.visible = true;
        ring.position.copy(ch.pinchPos);
        ring.lookAt(activeCam.position);
        const proximity = THREE.MathUtils.clamp(1 - (dist - 0.02) / 0.065, 0, 1);
        ring.scale.setScalar(ch.pinching ? 0.85 : 1.25 - proximity * 0.35);
        ring.material.color.setHex(ch.pinching ? 0x4ade80 : 0xfbbf24);
        ring.material.opacity = ch.pinching ? 0.95 : 0.4 + proximity * 0.45;
      } else {
        ring.visible = false;
      }
    } else {
      if (ch.pinching) pinchJustEnded = true;
      ch.pinching = false;
      ch.handVisual.pinchRing.visible = false;
    }

    return { pinchJustStarted, pinchJustEnded };
  }

  return {
    renderer,
    scene,
    camera,
    rig,
    controllers,
    getSession: () => activeSession,
    getSessionMode: () => sessionMode,
    isVisualAR: () => passthroughVisual,
    startXR,
    toggleARMode,
    setVisualAR,
    setOnRayClick(fn) {
      handlers.onRayClick = fn;
    },
    raycastMouse,
    update(interactables, activeCam) {
      latestInteractables = interactables || [];
      const isXR = renderer.xr.isPresenting;
      const tipPositions = [];
      const pinchEvents = [];

      for (const ch of controllers) {
        if (!isXR) {
          ch.line.visible = false;
          ch.dot.visible = false;
          ch.handVisual.group.visible = false;
          ch.lastHit = null;
          continue;
        }

        const { pinchJustStarted, pinchJustEnded } = updateHandVisualAndPinch(ch, activeCam);
        if (ch.hasHandPose) tipPositions.push({ idx: ch.idx, pos: ch.indexTipPos.clone() });

        const showRay = ch.connected || ch.hasHandPose;
        ch.line.visible = showRay;

        if (showRay) {
          const hit = raycastFromController(ch.controller, interactables);
          ch.lastHit = hit;
          if (hit) {
            ch.dot.visible = true;
            ch.dot.position.copy(hit.point);
            ch.line.material.color.setHex(ch.pinching ? 0x4ade80 : 0xfbbf24);
            ch.line.material.opacity = 0.92;
          } else {
            ch.dot.visible = false;
            ch.line.material.color.setHex(0x38bdf8);
            ch.line.material.opacity = 0.52;
          }
        } else {
          ch.dot.visible = false;
          ch.lastHit = null;
        }

        if (pinchJustStarted) {
          const now = performance.now();
          if (now - ch.lastClickMs >= 180 && ch.lastHit) {
            ch.lastClickMs = now;
            handlers.onRayClick?.(ch.lastHit, ch.idx);
          }
        }
        pinchEvents.push({
          idx: ch.idx,
          pinching: ch.pinching,
          pinchJustStarted,
          pinchJustEnded,
          pinchPos: ch.pinchPos.clone(),
          hasHandPose: ch.hasHandPose,
        });
      }

      return { tipPositions, pinchEvents };
    },
  };
}
