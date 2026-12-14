import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../src/battleData.json');

// Large Tabletop Balloon Battle Arena (1.62m x 1.12m) inspired by classic Block Fort / Star Plaza
// Driveable floor spans x in [-0.75, 0.75], z in [-0.50, 0.50], y = 0.004
const ARENA_W = 1.62;
const ARENA_D = 1.12;
const FLOOR_HW = 0.75;
const FLOOR_HD = 0.50;
const FLOOR_Y = 0.004;

// 4 Colored Corner Forts (y = 0.044) with crenellated outer castle towers & 2 driveable ramps each
const FORT_Y = 0.044;
const FORT_W = 0.24;
const FORT_D = 0.18;
const FORT_X = 0.62; // Fort center X (±0.62 -> spans ±0.50..±0.74)
const FORT_Z = 0.40; // Fort center Z (±0.40 -> spans ±0.31..±0.49)

const forts = [
  { id: 'nw', colorName: 'red',    color: [0.88, 0.20, 0.20], cx: -FORT_X, cz: -FORT_Z },
  { id: 'ne', colorName: 'blue',   color: [0.18, 0.46, 0.90], cx:  FORT_X, cz: -FORT_Z },
  { id: 'sw', colorName: 'yellow', color: [0.94, 0.74, 0.14], cx: -FORT_X, cz:  FORT_Z },
  { id: 'se', colorName: 'green',  color: [0.16, 0.72, 0.30], cx:  FORT_X, cz:  FORT_Z },
];

// Elevated decks (4 corner forts + Central Star Plaza + 2 East/West Stone Bridges)
const PLAZA_Y = 0.038;
const PLAZA_HW = 0.18;
const PLAZA_HD = 0.14;

const decks = [
  { id: 'plaza', kind: 'plaza', minX: -PLAZA_HW, maxX: PLAZA_HW, minZ: -PLAZA_HD, maxZ: PLAZA_HD, y: PLAZA_Y },
  // Two sleek elevated bridges extending from Plaza toward West/East upper overlooks
  { id: 'bridge_w', kind: 'bridge', minX: -0.34, maxX: -PLAZA_HW, minZ: -0.055, maxZ: 0.055, y: PLAZA_Y },
  { id: 'bridge_e', kind: 'bridge', minX: PLAZA_HW, maxX: 0.34, minZ: -0.055, maxZ: 0.055, y: PLAZA_Y },
];

for (const f of forts) {
  decks.push({
    id: `fort_${f.id}`,
    kind: 'fort',
    color: f.color,
    colorName: f.colorName,
    cx: f.cx,
    cz: f.cz,
    minX: f.cx - FORT_W * 0.5,
    maxX: f.cx + FORT_W * 0.5,
    minZ: f.cz - FORT_D * 0.5,
    maxZ: f.cz + FORT_D * 0.5,
    y: FORT_Y,
  });
}

// Smooth driveable ramps connecting floor (y=0.004) to Plaza, Bridges & Forts
const ramps = [
  // Central Plaza North & South wide stairs/ramps
  { id: 'plaza_n', kind: 'plaza', minX: -0.075, maxX: 0.075, minZ: -0.26, maxZ: -PLAZA_HD, axis: 'z', dir:  1, yLow: FLOOR_Y, yHigh: PLAZA_Y },
  { id: 'plaza_s', kind: 'plaza', minX: -0.075, maxX: 0.075, minZ:  PLAZA_HD, maxZ: 0.26,  axis: 'z', dir: -1, yLow: FLOOR_Y, yHigh: PLAZA_Y },
  // West & East bridge ramps down to arena floor
  { id: 'bridge_w_ramp', kind: 'bridge', minX: -0.46, maxX: -0.34, minZ: -0.055, maxZ: 0.055, axis: 'x', dir:  1, yLow: FLOOR_Y, yHigh: PLAZA_Y },
  { id: 'bridge_e_ramp', kind: 'bridge', minX:  0.34, maxX:  0.46, minZ: -0.055, maxZ: 0.055, axis: 'x', dir: -1, yLow: FLOOR_Y, yHigh: PLAZA_Y },
];

for (const f of forts) {
  const sx = Math.sign(f.cx); // -1 west, +1 east
  const sz = Math.sign(f.cz); // -1 north, +1 south
  // Inward X ramp (along inner side toward X=0)
  const rx0 = f.cx - sx * (FORT_W * 0.5 + 0.14);
  const rx1 = f.cx - sx * (FORT_W * 0.5);
  ramps.push({
    id: `fort_${f.id}_rx`,
    kind: 'fort',
    color: f.color,
    minX: Math.min(rx0, rx1),
    maxX: Math.max(rx0, rx1),
    minZ: f.cz - 0.048,
    maxZ: f.cz + 0.048,
    axis: 'x',
    dir: sx,
    yLow: FLOOR_Y,
    yHigh: FORT_Y,
  });
  // Inward Z ramp (along inner side toward Z=0)
  const rz0 = f.cz - sz * (FORT_D * 0.5 + 0.13);
  const rz1 = f.cz - sz * (FORT_D * 0.5);
  ramps.push({
    id: `fort_${f.id}_rz`,
    kind: 'fort',
    color: f.color,
    minX: f.cx - 0.052,
    maxX: f.cx + 0.052,
    minZ: Math.min(rz0, rz1),
    maxZ: Math.max(rz0, rz1),
    axis: 'z',
    dir: sz,
    yLow: FLOOR_Y,
    yHigh: FORT_Y,
  });
}

// Tactical cover barriers on the lower battle floor (bounce shells & block shots)
const barriers = [
  { id: 'bar_n',  minX: -0.08, maxX:  0.08, minZ: -0.37, maxZ: -0.34, yTop: 0.028 },
  { id: 'bar_s',  minX: -0.08, maxX:  0.08, minZ:  0.34, maxZ:  0.37, yTop: 0.028 },
  { id: 'bar_nw', minX: -0.36, maxX: -0.26, minZ: -0.24, maxZ: -0.21, yTop: 0.028 },
  { id: 'bar_ne', minX:  0.26, maxX:  0.36, minZ: -0.24, maxZ: -0.21, yTop: 0.028 },
  { id: 'bar_sw', minX: -0.36, maxX: -0.26, minZ:  0.21, maxZ:  0.24, yTop: 0.028 },
  { id: 'bar_se', minX:  0.26, maxX:  0.36, minZ:  0.21, maxZ:  0.24, yTop: 0.028 },
];

// 6 Balanced Start Spawns around the lower battle ring facing inward
const spawns = [
  { x:  0.00, y: FLOOR_Y, z:  0.43, heading: 0 },                  // P1 South facing North (-Z)
  { x:  0.00, y: FLOOR_Y, z: -0.43, heading: Math.PI },            // P2 North facing South (+Z)
  { x: -0.58, y: FLOOR_Y, z:  0.00, heading: -Math.PI / 2 },       // P3 West facing East (+X)
  { x:  0.58, y: FLOOR_Y, z:  0.00, heading:  Math.PI / 2 },       // P4 East facing West (-X)
  { x: -0.34, y: FLOOR_Y, z:  0.38, heading: -0.65 },              // P5 SW facing NE
  { x:  0.34, y: FLOOR_Y, z: -0.38, heading:  Math.PI - 0.65 },    // P6 NE facing SW
];

// 4 Boost Pads on main lanes
const boostPads = [
  { x: -0.22, y: FLOOR_Y, z:  0.40, rotY:  Math.PI / 2 },
  { x:  0.22, y: FLOOR_Y, z: -0.40, rotY: -Math.PI / 2 },
  { x: -0.58, y: FLOOR_Y, z: -0.15, rotY:  0 },
  { x:  0.58, y: FLOOR_Y, z:  0.15, rotY:  Math.PI },
];

// 16 ? Item Boxes (4 on corner forts, 4 on Central Star Plaza, 8 around the battle ring)
const itemBoxes = [
  // Corner Fort roofs (reward climbing the ramps!)
  { x: -FORT_X, y: FORT_Y + 0.013, z: -FORT_Z },
  { x:  FORT_X, y: FORT_Y + 0.013, z: -FORT_Z },
  { x: -FORT_X, y: FORT_Y + 0.013, z:  FORT_Z },
  { x:  FORT_X, y: FORT_Y + 0.013, z:  FORT_Z },
  // Central Star Plaza corners
  { x: -0.11, y: PLAZA_Y + 0.013, z: -0.08 },
  { x:  0.11, y: PLAZA_Y + 0.013, z: -0.08 },
  { x: -0.11, y: PLAZA_Y + 0.013, z:  0.08 },
  { x:  0.11, y: PLAZA_Y + 0.013, z:  0.08 },
  // Lower Arena ring
  { x: -0.22, y: FLOOR_Y + 0.013, z: -0.28 },
  { x:  0.22, y: FLOOR_Y + 0.013, z: -0.28 },
  { x: -0.22, y: FLOOR_Y + 0.013, z:  0.28 },
  { x:  0.22, y: FLOOR_Y + 0.013, z:  0.28 },
  { x: -0.56, y: FLOOR_Y + 0.013, z: -0.16 },
  { x:  0.56, y: FLOOR_Y + 0.013, z: -0.16 },
  { x: -0.56, y: FLOOR_Y + 0.013, z:  0.16 },
  { x:  0.56, y: FLOOR_Y + 0.013, z:  0.16 },
];

// 12 Coins scattered around bridges & lanes
const coins = [
  { x: -0.26, y: PLAZA_Y + 0.0095, z: 0.0 },
  { x:  0.26, y: PLAZA_Y + 0.0095, z: 0.0 },
  { x:  0.00, y: PLAZA_Y + 0.0095, z: 0.0 },
  { x: -0.45, y: FLOOR_Y + 0.0095, z: -0.34 },
  { x:  0.45, y: FLOOR_Y + 0.0095, z: -0.34 },
  { x: -0.45, y: FLOOR_Y + 0.0095, z:  0.34 },
  { x:  0.45, y: FLOOR_Y + 0.0095, z:  0.34 },
  { x: -0.66, y: FLOOR_Y + 0.0095, z:  0.0 },
  { x:  0.66, y: FLOOR_Y + 0.0095, z:  0.0 },
  { x:  0.00, y: FLOOR_Y + 0.0095, z: -0.30 },
  { x:  0.00, y: FLOOR_Y + 0.0095, z:  0.30 },
  { x:  0.00, y: PLAZA_Y + 0.0095, z: -0.07 },
];

const battleData = {
  arenaW: ARENA_W,
  arenaD: ARENA_D,
  floorHalfW: FLOOR_HW,
  floorHalfD: FLOOR_HD,
  floorY: FLOOR_Y,
  fortY: FORT_Y,
  plazaY: PLAZA_Y,
  forts,
  decks,
  ramps,
  barriers,
  spawns,
  boostPads,
  itemBoxes,
  coins,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(battleData, null, 2));
console.log(`Wrote ${OUT_PATH} (${decks.length} decks, ${ramps.length} ramps, ${barriers.length} barriers, ${itemBoxes.length} boxes)`);
