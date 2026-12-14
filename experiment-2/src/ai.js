import * as THREE from 'three';
import { wrapAngle } from './kartPhysics.js';

export function computeAiControl(kart, allKarts, track, scenery, items, racePhase, countdownVal) {
  if (racePhase === 'countdown') {
    // Some AIs time a good rocket start, others just launch cleanly
    const wantsRocket = kart.slotIndex % 2 === 0 && countdownVal < 0.85;
    return {
      steerMode: 'kart',
      sx: 0,
      gas: wantsRocket ? 1 : 0,
      brake: 0,
      drift: false,
      hopJustPressed: false,
      fireHeld: false,
      fireJustPressed: false,
      fireJustReleased: false,
    };
  }

  if (racePhase !== 'racing') {
    return { steerMode: 'kart', sx: 0, gas: 0, brake: 0, drift: false };
  }

  // Subtle rubber-banding relative to best human racer
  const humans = allKarts.filter((k) => k.isHuman);
  if (humans.length > 0) {
    const leadHumanProg = Math.max(...humans.map((h) => h.totalProgress));
    const gap = leadHumanProg - kart.totalProgress;
    const baseSkill = 0.90 + (kart.slotIndex % 3) * 0.025;
    kart.aiSpeedMult = THREE.MathUtils.clamp(baseSkill + gap * 0.22, 0.86, 1.03);
  }

  // Base lane offset so karts spread nicely across road
  let targetLateral = ((kart.slotIndex % 4) - 1.5) * 0.010;

  // Seek nearby active boost pad or item box
  for (const bp of scenery.boostPads) {
    const dtTrack = (bp.t - kart.trackT + 1) % 1;
    if (dtTrack > 0.01 && dtTrack < 0.09) {
      targetLateral = bp.lateral;
      break;
    }
  }
  if (!kart.item && !kart.trailingItem) {
    for (const box of scenery.itemBoxes) {
      if (!box.active) continue;
      const dx = box.pos.x - kart.x;
      const dz = box.pos.z - kart.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.22 && Math.abs(box.pos.y - kart.y) < 0.03) {
        const proj = track.projectToTrack(box.pos.x, box.pos.z, kart.trackT);
        const dtAhead = (proj.t - kart.trackT + 1) % 1;
        if (dtAhead > 0.005 && dtAhead < 0.08) {
          targetLateral = proj.lateral;
          break;
        }
      }
    }
  }

  // Dodge nearby banana hazards
  for (const ent of items.entities) {
    if (ent.kind !== 'banana') continue;
    const dist = Math.hypot(ent.x - kart.x, ent.z - kart.z);
    if (dist < 0.14 && Math.abs(ent.y - kart.y) < 0.025) {
      const proj = track.projectToTrack(ent.x, ent.z, kart.trackT);
      targetLateral = proj.lateral > 0 ? -0.032 : 0.032;
    }
  }

  // Lookahead point along track
  const lookAheadT = (kart.trackT + 0.030) % 1;
  const s = track.sampleAt(lookAheadT);
  const tx = s.pos.x + s.right.x * targetLateral;
  const tz = s.pos.z + s.right.z * targetLateral;

  const targetHeading = Math.atan2(-(tx - kart.x), -(tz - kart.z));
  const headingErr = wrapAngle(targetHeading - kart.heading);

  // In kart-relative mode: sx = -1 turns left (+heading), sx = +1 turns right (-heading)
  const sx = THREE.MathUtils.clamp(-headingErr / 0.55, -1, 1);

  // Drift on sharp corners!
  const wantsDrift = Math.abs(headingErr) > 0.36 && kart.speed > 0.14;

  // Smart item usage
  let fireJustPressed = false;
  let fireJustReleased = false;
  let fireHeld = false;

  if (kart.trailingItem) {
    // Already holding -> release right away to fire/drop
    fireJustReleased = true;
  } else if (kart.item) {
    if (kart.item === 'star' || kart.item === 'lightning') {
      fireJustPressed = true;
    } else if (kart.item === 'mushroom') {
      if (Math.abs(headingErr) < 0.28) fireJustPressed = true;
    } else if (kart.item === 'blue_shell') {
      if (kart.place > 1) fireJustPressed = true;
    } else if (kart.item === 'red_shell') {
      if (kart.place > 1) fireJustPressed = true;
    } else if (kart.item === 'green_shell') {
      // Fire if any rival is roughly ahead in front cone
      const fwdX = -Math.sin(kart.heading);
      const fwdZ = -Math.cos(kart.heading);
      for (const other of allKarts) {
        if (!other.active || other.id === kart.id) continue;
        const dx = other.x - kart.x;
        const dz = other.z - kart.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.42 && (dx * fwdX + dz * fwdZ) / (d || 1) > 0.86) {
          fireJustPressed = true;
          break;
        }
      }
    } else if (kart.item === 'banana') {
      // Drop banana if a rival is close behind
      for (const other of allKarts) {
        if (!other.active || other.id === kart.id) continue;
        if (Math.hypot(other.x - kart.x, other.z - kart.z) < 0.16) {
          fireJustPressed = true;
          break;
        }
      }
    }
  }

  return {
    steerMode: 'kart',
    sx,
    gas: 1,
    brake: 0,
    drift: wantsDrift,
    hopJustPressed: false,
    fireHeld,
    fireJustPressed,
    fireJustReleased,
  };
}

export function computeBattleAiControl(kart, allKarts, arena, items, racePhase, countdownVal) {
  if (kart.eliminated || racePhase !== 'racing') {
    const wantsRocket = racePhase === 'countdown' && kart.slotIndex % 2 === 0 && countdownVal < 0.85;
    return { steerMode: 'kart', sx: 0, gas: wantsRocket ? 1 : 0, brake: 0, drift: false };
  }

  kart.aiSpeedMult = 0.94 + (kart.slotIndex % 3) * 0.03;

  // Choose target: nearest active ? box when empty, else nearest living rival
  let tx = 0;
  let tz = 0;
  let foundTarget = false;

  if (!kart.item && !kart.trailingItem) {
    let bestScore = Infinity;
    for (const box of arena.itemBoxes) {
      if (!box.active) continue;
      const dy = Math.abs(box.pos.y - kart.y);
      const d = Math.hypot(box.pos.x - kart.x, box.pos.z - kart.z) + dy * 3.5;
      if (d < bestScore) {
        bestScore = d;
        tx = box.pos.x;
        tz = box.pos.z;
        foundTarget = true;
      }
    }
  }

  if (!foundTarget) {
    let bestDist = Infinity;
    for (const other of allKarts) {
      if (!other.active || other.id === kart.id || other.eliminated) continue;
      const d = Math.hypot(other.x - kart.x, other.z - kart.z);
      if (d < bestDist) {
        bestDist = d;
        tx = other.x;
        tz = other.z;
        foundTarget = true;
      }
    }
  }

  // Forward whisker obstacle avoidance against arena walls, forts & barriers
  const fwdX = -Math.sin(kart.heading);
  const fwdZ = -Math.cos(kart.heading);
  const probeDist = 0.085;
  const hitCenter = arena.resolveWalls(kart.x + fwdX * probeDist, kart.z + fwdZ * probeDist, kart.y, 0.015).hitWall;

  let desiredHeading = Math.atan2(-(tx - kart.x), -(tz - kart.z));
  if (hitCenter) {
    const leftH = kart.heading + 0.75;
    const rightH = kart.heading - 0.75;
    const lHit = arena.resolveWalls(kart.x - Math.sin(leftH) * probeDist, kart.z - Math.cos(leftH) * probeDist, kart.y, 0.015).hitWall;
    const rHit = arena.resolveWalls(kart.x - Math.sin(rightH) * probeDist, kart.z - Math.cos(rightH) * probeDist, kart.y, 0.015).hitWall;
    if (!lHit && rHit) desiredHeading = leftH;
    else if (!rHit && lHit) desiredHeading = rightH;
    else desiredHeading = kart.heading + (kart.slotIndex % 2 === 0 ? 1.15 : -1.15);
  }

  const headingErr = wrapAngle(desiredHeading - kart.heading);
  const sx = THREE.MathUtils.clamp(-headingErr / 0.55, -1, 1);
  const wantsDrift = !hitCenter && Math.abs(headingErr) > 0.48 && kart.speed > 0.14;

  // Smart battle item usage
  let fireJustPressed = false;
  let fireJustReleased = false;
  if (kart.trailingItem) {
    fireJustReleased = true;
  } else if (kart.item) {
    if (kart.item === 'star' || kart.item === 'lightning' || kart.item === 'red_shell' || kart.item === 'blue_shell') {
      fireJustPressed = true;
    } else if (kart.item === 'mushroom') {
      if (!hitCenter && Math.abs(headingErr) < 0.35) fireJustPressed = true;
    } else if (kart.item === 'green_shell') {
      for (const other of allKarts) {
        if (!other.active || other.id === kart.id || other.eliminated) continue;
        const dx = other.x - kart.x;
        const dz = other.z - kart.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.52 && (dx * fwdX + dz * fwdZ) / (d || 1) > 0.88) {
          fireJustPressed = true;
          break;
        }
      }
    } else if (kart.item === 'banana') {
      for (const other of allKarts) {
        if (!other.active || other.id === kart.id || other.eliminated) continue;
        if (Math.hypot(other.x - kart.x, other.z - kart.z) < 0.18) {
          fireJustPressed = true;
          break;
        }
      }
    }
  }

  return {
    steerMode: 'kart',
    sx,
    gas: 1,
    brake: 0,
    drift: wantsDrift,
    hopJustPressed: false,
    fireHeld: false,
    fireJustPressed,
    fireJustReleased,
  };
}
