import * as THREE from 'three';

export function createLocomotion(rig, camera, bounds, domElement) {
  const keys = new Set();
  let desktopYaw = 0;
  let desktopPitch = -0.06;
  let draggingLook = false;
  let lastX = 0;
  let lastY = 0;
  let snapCooldown = 0;

  let glideState = null; // { startPos, endPos, startYaw, endYaw, t, dur }

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  domElement.addEventListener('pointerdown', (e) => {
    if (e.button === 2 || e.button === 1 || e.shiftKey) {
      draggingLook = true;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });
  window.addEventListener('pointerup', () => {
    draggingLook = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (!draggingLook) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    desktopYaw -= dx * 0.0042;
    desktopPitch = THREE.MathUtils.clamp(desktopPitch - dy * 0.0042, -1.05, 1.05);
  });

  const forward = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  return {
    glideTo(x, z, yaw = null, duration = 0.42) {
      const clampedX = THREE.MathUtils.clamp(x, bounds.minX, bounds.maxX);
      const clampedZ = THREE.MathUtils.clamp(z, bounds.minZ, bounds.maxZ);
      glideState = {
        startPos: rig.position.clone(),
        endPos: new THREE.Vector3(clampedX, rig.position.y, clampedZ),
        startYaw: rig.rotation.y,
        endYaw: yaw !== null ? yaw : rig.rotation.y,
        startDesktopYaw: desktopYaw,
        t: 0,
        dur: duration,
      };
    },
    update(dt, session, activeCamera) {
      if (snapCooldown > 0) snapCooldown -= dt;

      if (glideState) {
        glideState.t += dt;
        const p = Math.min(1, glideState.t / glideState.dur);
        const smooth = p * p * (3 - 2 * p);
        rig.position.lerpVectors(glideState.startPos, glideState.endPos, smooth);
        if (session) {
          const dy = Math.atan2(
            Math.sin(glideState.endYaw - glideState.startYaw),
            Math.cos(glideState.endYaw - glideState.startYaw)
          );
          rig.rotation.y = glideState.startYaw + dy * smooth;
        } else {
          const dy = Math.atan2(
            Math.sin(glideState.endYaw - glideState.startDesktopYaw),
            Math.cos(glideState.endYaw - glideState.startDesktopYaw)
          );
          desktopYaw = glideState.startDesktopYaw + dy * smooth;
        }
        if (p >= 1) glideState = null;
      }

      let moveX = 0;
      let moveZ = 0;

      if (keys.has('KeyW') || keys.has('ArrowUp')) moveZ -= 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) moveZ += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;
      if (keys.has('KeyQ')) desktopYaw += dt * 1.6;
      if (keys.has('KeyE')) desktopYaw -= dt * 1.6;

      if (!session) {
        camera.rotation.order = 'YXZ';
        camera.rotation.y = desktopYaw;
        camera.rotation.x = desktopPitch;
      } else if (session.inputSources) {
        for (const source of session.inputSources) {
          const gp = source.gamepad;
          if (!gp || gp.axes.length < 4) continue;
          const ax = gp.axes[2] ?? 0;
          const ay = gp.axes[3] ?? 0;
          if (source.handedness === 'left') {
            if (Math.abs(ax) > 0.16) moveX += ax;
            if (Math.abs(ay) > 0.16) moveZ += ay;
          } else if (source.handedness === 'right') {
            if (Math.abs(ax) > 0.65 && snapCooldown <= 0) {
              rig.rotation.y -= Math.sign(ax) * THREE.MathUtils.degToRad(30);
              snapCooldown = 0.28;
            }
          }
        }
      }

      if (moveX !== 0 || moveZ !== 0) {
        glideState = null;
        activeCamera.getWorldDirection(forward);
        forward.y = 0;
        if (forward.lengthSq() < 1e-4) forward.set(0, 0, -1);
        forward.normalize();
        right.crossVectors(forward, up).normalize();

        const speed = 2.1 * dt;
        rig.position.addScaledVector(forward, -moveZ * speed);
        rig.position.addScaledVector(right, moveX * speed);
        rig.position.x = THREE.MathUtils.clamp(rig.position.x, bounds.minX, bounds.maxX);
        rig.position.z = THREE.MathUtils.clamp(rig.position.z, bounds.minZ, bounds.maxZ);
      }
    },
  };
}
