import * as THREE from 'three';
import {
  KART_PHYSICS,
  ROAD_HALF_WIDTH,
  WALL_HALF_WIDTH,
  BRIDGE_WALL_HALF_WIDTH,
  TOTAL_LAPS,
} from './config.js';

export function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function createKartState(racerCfg, slotIndex, track, isHuman) {
  const start = track.getStartPose(slotIndex);
  return {
    id: racerCfg.id,
    slotIndex,
    label: racerCfg.label,
    displayName: isHuman ? racerCfg.label : `AI ${racerCfg.name}`,
    colorHex: racerCfg.colorHex,
    colorCss: racerCfg.colorCss,
    isHuman,

    x: start.x,
    y: start.y,
    z: start.z,
    vx: 0,
    vz: 0,
    heading: start.heading,
    speed: 0,
    pitch: 0,
    trackT: start.t,
    lateral: start.lateral,

    lap: 1,
    maxCheckpoint: 0,
    totalProgress: start.t - 1.0,
    place: slotIndex + 1,
    finished: false,
    finishPlace: 0,
    finishTime: 0,

    coins: 0,
    item: null,
    trailingItem: null,
    rouletteTimer: 0,

    drifting: false,
    driftDir: 0,
    driftTime: 0,
    driftTier: 0,
    hopTimer: 0,
    hopDriftGrace: 0,
    hopY: 0,

    boostTimer: 0,
    boostCooldown: 0,
    starTimer: 0,
    shrunkTimer: 0,
    spinTimer: 0,
    invulnTimer: 0,
    draftTimer: 0,

    steerSmooth: 0,
    steerVisual: 0,
    blueTargeted: false,
    countdownGasTime: 0,
    rocketChecked: false,
    aiSpeedMult: 1.0,
    vy: 0,
    balloons: 3,
    hits: 0,
    eliminated: false,
    active: true,
    _prevFireHeld: false,
    _prevT: start.t,
  };
}

export function resetKartState(kart, surfaceProvider, gameMode = 'race') {
  const start = surfaceProvider.getStartPose(kart.slotIndex);
  kart.x = start.x;
  kart.y = start.y;
  kart.z = start.z;
  kart.vx = 0;
  kart.vz = 0;
  kart.vy = 0;
  kart.heading = start.heading;
  kart.speed = 0;
  kart.pitch = 0;
  kart.trackT = start.t ?? 0;
  kart.lateral = start.lateral ?? 0;

  kart.lap = 1;
  kart.maxCheckpoint = 0;
  kart.totalProgress = gameMode === 'battle' ? 3 : ((start.t ?? 0) - 1.0);
  kart.place = kart.slotIndex + 1;
  kart.finished = false;
  kart.finishPlace = 0;
  kart.finishTime = 0;

  kart.coins = 0;
  kart.item = null;
  kart.trailingItem = null;
  kart.rouletteTimer = 0;

  kart.drifting = false;
  kart.driftDir = 0;
  kart.driftTime = 0;
  kart.driftTier = 0;
  kart.hopTimer = 0;
  kart.hopDriftGrace = 0;
  kart.hopY = 0;

  kart.boostTimer = 0;
  kart.boostCooldown = 0;
  kart.starTimer = 0;
  kart.shrunkTimer = 0;
  kart.spinTimer = 0;
  kart.invulnTimer = 0;
  kart.draftTimer = 0;

  kart.steerSmooth = 0;
  kart.steerVisual = 0;
  kart.blueTargeted = false;
  kart.countdownGasTime = 0;
  kart.rocketChecked = false;
  kart.balloons = 3;
  kart.hits = 0;
  kart.eliminated = false;
  kart._prevFireHeld = false;
  kart._prevT = start.t ?? 0;
}

export function hitKart(kart, particles, onEvent, attackerKart = null, gameMode = 'race') {
  if (!kart.active || kart.eliminated || kart.starTimer > 0 || kart.invulnTimer > 0 || kart.spinTimer > 0) return false;
  kart.spinTimer = KART_PHYSICS.spinDuration;
  kart.invulnTimer = 1.6;
  kart.drifting = false;
  kart.driftTier = 0;
  kart.driftTime = 0;
  kart.boostTimer = 0;
  kart.draftTimer = 0;
  kart.speed *= 0.25;
  kart.vx *= 0.25;
  kart.vz *= 0.25;
  kart.coins = Math.max(0, kart.coins - 2);
  particles.burst(new THREE.Vector3(kart.x, kart.y + 0.014, kart.z), 12, 0xfacc15, {
    speed: 0.28,
    upward: 0.20,
    life: 0.42,
    scale: 0.78,
  });
  if (gameMode === 'battle') {
    kart.balloons = Math.max(0, kart.balloons - 1);
    particles.burst(new THREE.Vector3(kart.x, kart.y + 0.022, kart.z), 14, kart.colorHex, {
      speed: 0.30,
      upward: 0.24,
      life: 0.45,
      scale: 0.85,
    });
    if (attackerKart && attackerKart.id !== kart.id) {
      attackerKart.hits += 1;
    }
    if (kart.balloons <= 0) {
      kart.eliminated = true;
      kart.item = null;
      kart.trailingItem = null;
    }
    onEvent?.('balloonPop', { kart });
  } else {
    onEvent?.('hit', { kart });
  }
  return true;
}

export function stepKart(kart, ctrl, track, scenery, particles, dt, racePhase, countdownVal, onEvent) {
  if (!kart.active) return;
  // Timers
  if (kart.boostTimer > 0) kart.boostTimer = Math.max(0, kart.boostTimer - dt);
  if (kart.boostCooldown > 0) kart.boostCooldown = Math.max(0, kart.boostCooldown - dt);
  if (kart.starTimer > 0) kart.starTimer = Math.max(0, kart.starTimer - dt);
  if (kart.shrunkTimer > 0) kart.shrunkTimer = Math.max(0, kart.shrunkTimer - dt);
  if (kart.invulnTimer > 0) kart.invulnTimer = Math.max(0, kart.invulnTimer - dt);
  if (kart.spinTimer > 0) kart.spinTimer = Math.max(0, kart.spinTimer - dt);
  if (kart.hopDriftGrace > 0) kart.hopDriftGrace = Math.max(0, kart.hopDriftGrace - dt);

  // Hop animation
  if (kart.hopTimer > 0) {
    kart.hopTimer = Math.max(0, kart.hopTimer - dt);
    const p = 1 - kart.hopTimer / KART_PHYSICS.hopDuration;
    kart.hopY = Math.sin(p * Math.PI) * KART_PHYSICS.hopHeight;
  } else {
    kart.hopY = 0;
  }

  // Countdown & Rocket Start
  if (racePhase === 'countdown') {
    if (ctrl.gas > 0.3) {
      kart.countdownGasTime += dt;
    } else {
      kart.countdownGasTime = Math.max(0, kart.countdownGasTime - dt * 1.5);
    }
    return;
  }

  if (racePhase === 'racing' && !kart.rocketChecked) {
    kart.rocketChecked = true;
    if (ctrl.gas > 0.3) {
      if (kart.countdownGasTime > 2.25) {
        kart.spinTimer = 0.45;
        onEvent?.('hit', { kart });
      } else if (kart.countdownGasTime >= 0.25) {
        kart.boostTimer = 0.90;
        kart.speed = KART_PHYSICS.boostTopSpeed * 0.9;
        kart.vx = -Math.sin(kart.heading) * kart.speed;
        kart.vz = -Math.cos(kart.heading) * kart.speed;
        onEvent?.('boost', { kart, strength: 1.0 });
      }
    }
  }

  if (racePhase !== 'racing') return;

  // Smooth Classic Steering Input (+1 = turn LEFT / +heading, -1 = turn RIGHT / -heading)
  let rawSteer = 0;
  const steerMode = ctrl.steerMode || 'table';
  if (steerMode === 'table' && ctrl.tableDirX !== undefined && ctrl.tableDirZ !== undefined) {
    const mag = Math.hypot(ctrl.tableDirX, ctrl.tableDirZ);
    if (mag > 0.16) {
      const targetHeading = Math.atan2(-ctrl.tableDirX, -ctrl.tableDirZ);
      const delta = wrapAngle(targetHeading - kart.heading);
      if (Math.abs(delta) > 0.06) {
        rawSteer = Math.sign(delta) * Math.min(1, (Math.abs(delta) - 0.06) / 0.85);
      }
    }
  } else {
    const s = THREE.MathUtils.clamp(-(ctrl.sx || 0), -1, 1);
    rawSteer = Math.sign(s) * (0.45 * Math.abs(s) + 0.55 * s * s);
  }

  kart.steerSmooth += (rawSteer - kart.steerSmooth) * Math.min(1, dt * 12);
  const steerCmd = kart.steerSmooth;
  kart.steerVisual += (steerCmd - kart.steerVisual) * Math.min(1, dt * 14);

  const spinning = kart.spinTimer > 0;

  // Hop & Drift state machine (with 0.20s hop-into-drift grace window)
  if (!spinning && ctrl.hopJustPressed && kart.hopTimer <= 0) {
    kart.hopTimer = KART_PHYSICS.hopDuration;
    kart.hopDriftGrace = 0.20;
    onEvent?.('hop', { kart });
  }

  const canEnterDrift = ctrl.drift && kart.speed >= KART_PHYSICS.driftMinSpeed;
  if (!spinning && !kart.drifting && canEnterDrift && Math.abs(steerCmd) > 0.14 && (kart.hopDriftGrace > 0 || Math.abs(steerCmd) > 0.20)) {
    kart.drifting = true;
    kart.driftDir = Math.sign(steerCmd); // +1 left, -1 right
    kart.driftTime = 0;
    kart.driftTier = 0;
    kart.hopDriftGrace = 0;
  }

  if (kart.drifting) {
    if (!ctrl.drift || spinning || kart.speed < KART_PHYSICS.driftMinSpeed * 0.65) {
      // Release mini-turbo!
      if (!spinning && kart.driftTier > 0) {
        const boosts = [0, KART_PHYSICS.driftTier1Boost, KART_PHYSICS.driftTier2Boost, KART_PHYSICS.driftTier3Boost];
        kart.boostTimer = Math.max(kart.boostTimer, boosts[kart.driftTier]);
        kart.speed = Math.max(kart.speed, KART_PHYSICS.boostTopSpeed * 0.94);
        // Snap velocity cleanly forward out of the drift
        kart.vx = -Math.sin(kart.heading) * kart.speed;
        kart.vz = -Math.cos(kart.heading) * kart.speed;
        const colors = [0xffffff, 0x38bdf8, 0xfb923c, 0xc084fc];
        particles.burst(new THREE.Vector3(kart.x, kart.y + 0.008, kart.z), 9, colors[kart.driftTier], {
          speed: 0.20,
          upward: 0.11,
          life: 0.32,
          scale: 0.72,
        });
        onEvent?.('boost', { kart, strength: 0.65 + kart.driftTier * 0.25 });
      }
      kart.drifting = false;
      kart.driftDir = 0;
      kart.driftTime = 0;
      kart.driftTier = 0;
    } else {
      const intoTurnBonus = steerCmd * kart.driftDir > 0 ? 1.35 : 0.85;
      kart.driftTime += dt * intoTurnBonus;

      let nextTier = 0;
      if (kart.driftTime >= KART_PHYSICS.driftTier3Time) nextTier = 3;
      else if (kart.driftTime >= KART_PHYSICS.driftTier2Time) nextTier = 2;
      else if (kart.driftTime >= KART_PHYSICS.driftTier1Time) nextTier = 1;

      if (nextTier > kart.driftTier) {
        kart.driftTier = nextTier;
        onEvent?.('driftTier', { kart, tier: nextTier });
      }
    }
  }

  // Projection to track for curb/off-road check before integration
  const projPre = track.projectToTrack(kart.x, kart.z, kart.trackT);
  const offRoad = Math.abs(projPre.lateral) > ROAD_HALF_WIDTH && kart.boostTimer <= 0 && kart.starTimer <= 0;

  // Target Top Speed
  let topSpeed = KART_PHYSICS.baseTopSpeed + (kart.coins / 10) * KART_PHYSICS.coinBonusMax;
  if (!kart.isHuman) topSpeed *= kart.aiSpeedMult;
  if (kart.starTimer > 0) topSpeed = Math.max(topSpeed, KART_PHYSICS.starTopSpeed);
  if (kart.boostTimer > 0) topSpeed = Math.max(topSpeed, KART_PHYSICS.boostTopSpeed);
  if (kart.shrunkTimer > 0) topSpeed *= KART_PHYSICS.shrinkFactor;
  if (offRoad) topSpeed *= KART_PHYSICS.offroadFactor;

  // Longitudinal Acceleration / Braking
  if (spinning) {
    kart.speed = Math.max(0, kart.speed - KART_PHYSICS.brakeDecel * dt);
  } else if (kart.boostTimer > 0 || kart.starTimer > 0) {
    kart.speed += (topSpeed - kart.speed) * Math.min(1, dt * 8.0);
  } else if (ctrl.gas > 0.05) {
    const accelRate = KART_PHYSICS.accel * ctrl.gas;
    if (kart.speed < topSpeed) {
      kart.speed = Math.min(topSpeed, kart.speed + accelRate * dt);
    } else {
      kart.speed = Math.max(topSpeed, kart.speed - KART_PHYSICS.coastDrag * 1.5 * dt);
    }
  } else if (ctrl.brake > 0.05) {
    kart.speed = Math.max(-0.10, kart.speed - KART_PHYSICS.brakeDecel * ctrl.brake * dt);
  } else {
    if (kart.speed > 0) kart.speed = Math.max(0, kart.speed - KART_PHYSICS.coastDrag * dt);
    else if (kart.speed < 0) kart.speed = Math.min(0, kart.speed + KART_PHYSICS.coastDrag * dt);
  }

  // Yaw Integration
  if (!spinning) {
    const speedTurnScale = THREE.MathUtils.clamp(Math.abs(kart.speed) / 0.09, 0.30, 1.0);
    const revSign = kart.speed < -0.02 ? -1 : 1;
    if (kart.drifting) {
      const yawRate = kart.driftDir * KART_PHYSICS.driftTurnBase + steerCmd * KART_PHYSICS.driftTurnExtra;
      kart.heading = wrapAngle(kart.heading + yawRate * dt);
    } else {
      kart.heading = wrapAngle(kart.heading + steerCmd * KART_PHYSICS.turnRate * speedTurnScale * revSign * dt);
    }
  }

  // Classic Kart Velocity Blending (high grip normally, smooth powerslide lateral slip when drifting)
  const fwdX = -Math.sin(kart.heading);
  const fwdZ = -Math.cos(kart.heading);
  const desVx = fwdX * kart.speed;
  const desVz = fwdZ * kart.speed;
  const grip = kart.drifting ? 4.2 : 14.0;
  const gripAlpha = Math.min(1, dt * grip);
  kart.vx += (desVx - kart.vx) * gripAlpha;
  kart.vz += (desVz - kart.vz) * gripAlpha;

  kart.x += kart.vx * dt;
  kart.z += kart.vz * dt;

  // Project onto track using local window around previous trackT
  const proj = track.projectToTrack(kart.x, kart.z, kart.trackT);
  const wallLimit = proj.sample.isBridge ? BRIDGE_WALL_HALF_WIDTH : WALL_HALF_WIDTH;

  if (Math.abs(proj.lateral) > wallLimit) {
    const clampedLat = Math.sign(proj.lateral) * wallLimit;
    kart.x = proj.sample.pos.x + proj.sample.right.x * clampedLat;
    kart.z = proj.sample.pos.z + proj.sample.right.z * clampedLat;
    kart.lateral = clampedLat;
    kart.speed *= 0.94;
    // Smoothly guide kart parallel to curb without snagging
    const tangentHeading = Math.atan2(-proj.sample.tangent.x, -proj.sample.tangent.z);
    const diff = wrapAngle(tangentHeading - kart.heading);
    kart.heading = wrapAngle(kart.heading + diff * 0.18);
    kart.vx = -Math.sin(kart.heading) * kart.speed;
    kart.vz = -Math.cos(kart.heading) * kart.speed;
  } else {
    kart.lateral = proj.lateral;
  }

  // Smooth ground height & slope pitch
  kart.y += (proj.sample.y - kart.y) * Math.min(1, dt * 22);
  const tangentPitch = Math.asin(THREE.MathUtils.clamp(proj.sample.tangent.y, -0.4, 0.4));
  kart.pitch += (tangentPitch - kart.pitch) * Math.min(1, dt * 12);

  // Lap & Checkpoint Tracking
  const prevT = kart._prevT;
  const curT = proj.t;
  kart.trackT = curT;
  kart._prevT = curT;

  if (curT >= 0.22 && curT <= 0.35 && kart.maxCheckpoint === 0) kart.maxCheckpoint = 1;
  else if (curT >= 0.48 && curT <= 0.62 && kart.maxCheckpoint === 1) kart.maxCheckpoint = 2;
  else if (curT >= 0.72 && curT <= 0.88 && kart.maxCheckpoint === 2) kart.maxCheckpoint = 3;

  if (prevT > 0.82 && curT < 0.18) {
    if (kart.maxCheckpoint >= 2) {
      kart.lap += 1;
      kart.maxCheckpoint = 0;
      if (kart.lap > TOTAL_LAPS && !kart.finished) {
        kart.finished = true;
        onEvent?.('finish', { kart });
      } else if (!kart.finished) {
        onEvent?.('lap', { kart, isFinal: kart.lap === TOTAL_LAPS });
      }
    }
  }

  if (kart.finished) {
    kart.totalProgress = TOTAL_LAPS + 1 + curT;
  } else if (kart.lap === 1 && curT > 0.82 && kart.maxCheckpoint === 0) {
    kart.totalProgress = curT - 1.0;
  } else {
    kart.totalProgress = (kart.lap - 1) + curT;
  }

  collectPickups(kart, scenery, particles, onEvent);
}

function collectPickups(kart, surfaceObj, particles, onEvent) {
  // Boost Pads
  if (kart.boostCooldown <= 0) {
    for (const bp of surfaceObj.boostPads) {
      const dx = kart.x - bp.pos.x;
      const dy = Math.abs(kart.y - bp.pos.y);
      const dz = kart.z - bp.pos.z;
      if (dy < 0.022 && dx * dx + dz * dz < 0.00075) {
        kart.boostTimer = Math.max(kart.boostTimer, 0.90);
        kart.boostCooldown = 0.65;
        kart.speed = Math.max(kart.speed, KART_PHYSICS.boostTopSpeed);
        onEvent?.('boost', { kart, strength: 1.0 });
        break;
      }
    }
  }

  // Coins
  for (const c of surfaceObj.coins) {
    if (!c.active) continue;
    const dx = kart.x - c.pos.x;
    const dy = Math.abs(kart.y - c.pos.y);
    const dz = kart.z - c.pos.z;
    if (dy < 0.022 && dx * dx + dz * dz < 0.00042) {
      c.active = false;
      c.respawnTimer = 11.0;
      c.mesh.visible = false;
      kart.coins = Math.min(10, kart.coins + 1);
      particles.burst(c.pos, 6, 0xfacc15, { speed: 0.14, upward: 0.14, life: 0.28, scale: 0.68 });
      onEvent?.('coin', { kart });
    }
  }

  // Item Boxes
  for (const box of surfaceObj.itemBoxes) {
    if (!box.active) continue;
    const dx = kart.x - box.pos.x;
    const dy = Math.abs(kart.y - box.pos.y);
    const dz = kart.z - box.pos.z;
    if (dy < 0.024 && dx * dx + dz * dz < 0.00058) {
      box.active = false;
      box.respawnTimer = 4.0;
      box.mesh.visible = false;
      particles.burst(box.pos, 9, 0x38bdf8, { speed: 0.18, upward: 0.16, life: 0.34, scale: 0.72 });
      if (!kart.item && !kart.trailingItem && kart.rouletteTimer <= 0) {
        kart.rouletteTimer = 1.2;
        onEvent?.('itemBox', { kart });
      }
    }
  }
}

export function stepKartBattle(kart, ctrl, arena, particles, dt, racePhase, onEvent) {
  if (!kart.active || kart.eliminated) return;

  // Timers & Hop
  if (kart.boostTimer > 0) kart.boostTimer = Math.max(0, kart.boostTimer - dt);
  if (kart.boostCooldown > 0) kart.boostCooldown = Math.max(0, kart.boostCooldown - dt);
  if (kart.starTimer > 0) kart.starTimer = Math.max(0, kart.starTimer - dt);
  if (kart.shrunkTimer > 0) kart.shrunkTimer = Math.max(0, kart.shrunkTimer - dt);
  if (kart.invulnTimer > 0) kart.invulnTimer = Math.max(0, kart.invulnTimer - dt);
  if (kart.spinTimer > 0) kart.spinTimer = Math.max(0, kart.spinTimer - dt);
  if (kart.hopDriftGrace > 0) kart.hopDriftGrace = Math.max(0, kart.hopDriftGrace - dt);

  if (kart.hopTimer > 0) {
    kart.hopTimer = Math.max(0, kart.hopTimer - dt);
    const p = 1 - kart.hopTimer / KART_PHYSICS.hopDuration;
    kart.hopY = Math.sin(p * Math.PI) * KART_PHYSICS.hopHeight;
  } else {
    kart.hopY = 0;
  }

  if (racePhase === 'countdown') {
    if (ctrl.gas > 0.3) kart.countdownGasTime += dt;
    else kart.countdownGasTime = Math.max(0, kart.countdownGasTime - dt * 1.5);
    return;
  }

  if (racePhase === 'racing' && !kart.rocketChecked) {
    kart.rocketChecked = true;
    if (ctrl.gas > 0.3 && kart.countdownGasTime >= 0.25 && kart.countdownGasTime <= 2.25) {
      kart.boostTimer = 0.85;
      kart.speed = KART_PHYSICS.boostTopSpeed * 0.9;
      kart.vx = -Math.sin(kart.heading) * kart.speed;
      kart.vz = -Math.cos(kart.heading) * kart.speed;
      onEvent?.('boost', { kart, strength: 1.0 });
    }
  }

  if (racePhase !== 'racing') return;

  let rawSteer = 0;
  const steerMode = ctrl.steerMode || 'table';
  if (steerMode === 'table' && ctrl.tableDirX !== undefined && ctrl.tableDirZ !== undefined) {
    const mag = Math.hypot(ctrl.tableDirX, ctrl.tableDirZ);
    if (mag > 0.16) {
      const targetHeading = Math.atan2(-ctrl.tableDirX, -ctrl.tableDirZ);
      const delta = wrapAngle(targetHeading - kart.heading);
      if (Math.abs(delta) > 0.06) {
        rawSteer = Math.sign(delta) * Math.min(1, (Math.abs(delta) - 0.06) / 0.85);
      }
    }
  } else {
    const s = THREE.MathUtils.clamp(-(ctrl.sx || 0), -1, 1);
    rawSteer = Math.sign(s) * (0.45 * Math.abs(s) + 0.55 * s * s);
  }

  kart.steerSmooth += (rawSteer - kart.steerSmooth) * Math.min(1, dt * 12);
  const steerCmd = kart.steerSmooth;
  kart.steerVisual += (steerCmd - kart.steerVisual) * Math.min(1, dt * 14);

  const spinning = kart.spinTimer > 0;
  if (!spinning && ctrl.hopJustPressed && kart.hopTimer <= 0) {
    kart.hopTimer = KART_PHYSICS.hopDuration;
    kart.hopDriftGrace = 0.20;
    onEvent?.('hop', { kart });
  }

  const canEnterDrift = ctrl.drift && kart.speed >= KART_PHYSICS.driftMinSpeed;
  if (!spinning && !kart.drifting && canEnterDrift && Math.abs(steerCmd) > 0.14 && (kart.hopDriftGrace > 0 || Math.abs(steerCmd) > 0.20)) {
    kart.drifting = true;
    kart.driftDir = Math.sign(steerCmd);
    kart.driftTime = 0;
    kart.driftTier = 0;
    kart.hopDriftGrace = 0;
  }

  if (kart.drifting) {
    if (!ctrl.drift || spinning || kart.speed < KART_PHYSICS.driftMinSpeed * 0.65) {
      if (!spinning && kart.driftTier > 0) {
        const boosts = [0, KART_PHYSICS.driftTier1Boost, KART_PHYSICS.driftTier2Boost, KART_PHYSICS.driftTier3Boost];
        kart.boostTimer = Math.max(kart.boostTimer, boosts[kart.driftTier]);
        kart.speed = Math.max(kart.speed, KART_PHYSICS.boostTopSpeed * 0.94);
        kart.vx = -Math.sin(kart.heading) * kart.speed;
        kart.vz = -Math.cos(kart.heading) * kart.speed;
        onEvent?.('boost', { kart, strength: 0.65 + kart.driftTier * 0.25 });
      }
      kart.drifting = false;
      kart.driftDir = 0;
      kart.driftTime = 0;
      kart.driftTier = 0;
    } else {
      const intoTurnBonus = steerCmd * kart.driftDir > 0 ? 1.35 : 0.85;
      kart.driftTime += dt * intoTurnBonus;
      let nextTier = 0;
      if (kart.driftTime >= KART_PHYSICS.driftTier3Time) nextTier = 3;
      else if (kart.driftTime >= KART_PHYSICS.driftTier2Time) nextTier = 2;
      else if (kart.driftTime >= KART_PHYSICS.driftTier1Time) nextTier = 1;
      if (nextTier > kart.driftTier) {
        kart.driftTier = nextTier;
        onEvent?.('driftTier', { kart, tier: nextTier });
      }
    }
  }

  let topSpeed = KART_PHYSICS.baseTopSpeed + (kart.coins / 10) * KART_PHYSICS.coinBonusMax;
  if (!kart.isHuman) topSpeed *= kart.aiSpeedMult;
  if (kart.starTimer > 0) topSpeed = Math.max(topSpeed, KART_PHYSICS.starTopSpeed);
  if (kart.boostTimer > 0) topSpeed = Math.max(topSpeed, KART_PHYSICS.boostTopSpeed);
  if (kart.shrunkTimer > 0) topSpeed *= KART_PHYSICS.shrinkFactor;

  if (spinning) {
    kart.speed = Math.max(0, kart.speed - KART_PHYSICS.brakeDecel * dt);
  } else if (kart.boostTimer > 0 || kart.starTimer > 0) {
    kart.speed += (topSpeed - kart.speed) * Math.min(1, dt * 8.0);
  } else if (ctrl.gas > 0.05) {
    const accelRate = KART_PHYSICS.accel * ctrl.gas;
    if (kart.speed < topSpeed) kart.speed = Math.min(topSpeed, kart.speed + accelRate * dt);
    else kart.speed = Math.max(topSpeed, kart.speed - KART_PHYSICS.coastDrag * 1.5 * dt);
  } else if (ctrl.brake > 0.05) {
    kart.speed = Math.max(-0.10, kart.speed - KART_PHYSICS.brakeDecel * ctrl.brake * dt);
  } else {
    if (kart.speed > 0) kart.speed = Math.max(0, kart.speed - KART_PHYSICS.coastDrag * dt);
    else if (kart.speed < 0) kart.speed = Math.min(0, kart.speed + KART_PHYSICS.coastDrag * dt);
  }

  if (!spinning) {
    const speedTurnScale = THREE.MathUtils.clamp(Math.abs(kart.speed) / 0.09, 0.30, 1.0);
    const revSign = kart.speed < -0.02 ? -1 : 1;
    if (kart.drifting) {
      const yawRate = kart.driftDir * KART_PHYSICS.driftTurnBase + steerCmd * KART_PHYSICS.driftTurnExtra;
      kart.heading = wrapAngle(kart.heading + yawRate * dt);
    } else {
      kart.heading = wrapAngle(kart.heading + steerCmd * KART_PHYSICS.turnRate * speedTurnScale * revSign * dt);
    }
  }

  const fwdX = -Math.sin(kart.heading);
  const fwdZ = -Math.cos(kart.heading);
  const desVx = fwdX * kart.speed;
  const desVz = fwdZ * kart.speed;
  const grip = kart.drifting ? 4.2 : 14.0;
  const gripAlpha = Math.min(1, dt * grip);
  kart.vx += (desVx - kart.vx) * gripAlpha;
  kart.vz += (desVz - kart.vz) * gripAlpha;

  kart.x += kart.vx * dt;
  kart.z += kart.vz * dt;

  // Arena walls & barriers
  const res = arena.resolveWalls(kart.x, kart.z, kart.y, KART_PHYSICS.kartRadius);
  kart.x = res.x;
  kart.z = res.z;
  if (res.hitWall) {
    // Smooth wall slide along wall normal
    const vn = kart.vx * res.normalX + kart.vz * res.normalZ;
    if (vn < 0) {
      kart.vx -= vn * res.normalX * 1.1;
      kart.vz -= vn * res.normalZ * 1.1;
    }
    kart.speed *= 0.88;
  }

  // Elevation & Gravity drop off ramps/decks
  const groundY = arena.getSurfaceHeight(kart.x, kart.z, kart.y);
  if (kart.y > groundY + 0.002) {
    kart.vy -= 1.4 * dt;
    kart.y += kart.vy * dt;
    if (kart.y <= groundY) {
      kart.y = groundY;
      kart.vy = 0;
    }
  } else {
    kart.y += (groundY - kart.y) * Math.min(1, dt * 24);
    kart.vy = 0;
  }

  const aheadY = arena.getSurfaceHeight(kart.x + fwdX * 0.02, kart.z + fwdZ * 0.02, kart.y);
  const slopePitch = Math.atan2(aheadY - kart.y, 0.02);
  kart.pitch += (THREE.MathUtils.clamp(slopePitch, -0.45, 0.45) - kart.pitch) * Math.min(1, dt * 12);

  collectPickups(kart, arena, particles, onEvent);
}

export function updateDrafting(karts, dt, particles, onEvent) {
  for (const k of karts) {
    if (!k.active || k.spinTimer > 0 || k.boostTimer > 0 || k.speed < KART_PHYSICS.baseTopSpeed * 0.7) {
      k.draftTimer = 0;
      continue;
    }
    const fwdX = -Math.sin(k.heading);
    const fwdZ = -Math.cos(k.heading);
    let draftingNow = false;
    for (const leader of karts) {
      if (!leader.active || leader.id === k.id || Math.abs(leader.y - k.y) > 0.022) continue;
      const dx = leader.x - k.x;
      const dz = leader.z - k.z;
      const dist = Math.hypot(dx, dz);
      if (dist >= 0.035 && dist <= 0.13) {
        const dot = (dx * fwdX + dz * fwdZ) / dist;
        if (dot > 0.93) {
          draftingNow = true;
          break;
        }
      }
    }
    if (draftingNow) {
      k.draftTimer += dt;
      if (Math.random() < 0.25) {
        particles.spawn(
          new THREE.Vector3(k.x, k.y + 0.01, k.z),
          { x: -fwdX * 0.08, y: 0.04, z: -fwdZ * 0.08 },
          0xe0f2fe,
          { life: 0.18, scale: 0.55, gravity: 0.1 }
        );
      }
      if (k.draftTimer >= 0.95) {
        k.draftTimer = 0;
        k.boostTimer = 0.75;
        k.speed = Math.max(k.speed, KART_PHYSICS.boostTopSpeed * 0.95);
        onEvent?.('boost', { kart: k, strength: 0.8 });
      }
    } else {
      k.draftTimer = Math.max(0, k.draftTimer - dt * 1.5);
    }
  }
}

export function resolveKartCollisions(karts, particles, onEvent, gameMode = 'race', track = null, battleArena = null) {
  const minDist = KART_PHYSICS.kartRadius * 2;
  const minDistSq = minDist * minDist;

  for (let i = 0; i < karts.length; i++) {
    const a = karts[i];
    if (!a.active || a.eliminated) continue;
    for (let j = i + 1; j < karts.length; j++) {
      const b = karts[j];
      if (!b.active || b.eliminated || Math.abs(a.y - b.y) > 0.022) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < minDistSq && d2 > 1e-8) {
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const nz = dz / d;
        const push = (minDist - d) * 0.5;
        a.x -= nx * push;
        a.z -= nz * push;
        b.x += nx * push;
        b.z += nz * push;

        // Re-clamp both karts against walls so kart-vs-kart bumps never shove a kart through a wall
        if (gameMode === 'battle' && battleArena) {
          const ra = battleArena.resolveWalls(a.x, a.z, a.y, KART_PHYSICS.kartRadius);
          a.x = ra.x; a.z = ra.z;
          const rb = battleArena.resolveWalls(b.x, b.z, b.y, KART_PHYSICS.kartRadius);
          b.x = rb.x; b.z = rb.z;
        } else if (track) {
          for (const k of [a, b]) {
            const p = track.projectToTrack(k.x, k.z, k.trackT);
            const wLim = p.sample.isBridge ? BRIDGE_WALL_HALF_WIDTH : WALL_HALF_WIDTH;
            if (Math.abs(p.lateral) > wLim) {
              const cl = Math.sign(p.lateral) * wLim;
              k.x = p.sample.pos.x + p.sample.right.x * cl;
              k.z = p.sample.pos.z + p.sample.right.z * cl;
            }
          }
        }

        if (a.starTimer > 0 && b.starTimer <= 0) {
          hitKart(b, particles, onEvent, a, gameMode);
        } else if (b.starTimer > 0 && a.starTimer <= 0) {
          hitKart(a, particles, onEvent, b, gameMode);
        } else {
          const avg = (a.speed + b.speed) * 0.5;
          a.speed = a.speed * 0.72 + avg * 0.28;
          b.speed = b.speed * 0.72 + avg * 0.28;
        }
      }
    }
  }
}
