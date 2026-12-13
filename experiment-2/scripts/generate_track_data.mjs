import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_PATH = path.resolve(__dirname, '../src/trackData.json');

export const TABLE_W = 1.62;
export const TABLE_D = 1.02;
export const ROAD_HALF_WIDTH = 0.052;
export const SAMPLES = 480;

// Complex sinuous Grand Prix circuit sitting directly on the table:
// - Ground road sits flush at y = 0.004m on top of a slim beveled track mat
// - Raised stone-arch overpass bridge clears underpass cleanly (y = 0.064m)
const CONTROL_POINTS = [
  [0.08, 0.004, 0.38],   // 0: Start straight west end (heading +X)
  [0.42, 0.004, 0.38],   // 1: Start straight east end
  [0.69, 0.004, 0.27],   // 2: South-east corner
  [0.72, 0.004, 0.04],   // 3: East outer sweeper
  [0.56, 0.004, -0.01],  // 4: East S-chicane entry
  [0.37, 0.004, 0.04],   // 5: East inner bay apex
  [0.21, 0.004, -0.10],  // 6: East chicane exit north
  [0.32, 0.004, -0.25],  // 7: North-east sweeping S
  [0.27, 0.004, -0.38],  // 8: North-east corner
  [0.09, 0.004, -0.39],  // 9: North grandstand straight east
  [-0.01, 0.008, -0.36], // 10: North straight west
  [-0.11, 0.038, -0.18], // 11: Bridge climb
  [-0.21, 0.064, 0.01],  // 12: Bridge peak (OVERPASS)
  [-0.31, 0.036, 0.20],  // 13: Bridge descent
  [-0.49, 0.004, 0.36],  // 14: South-west bay
  [-0.70, 0.004, 0.22],  // 15: West hairpin south
  [-0.72, 0.004, -0.06], // 16: West carousel apex
  [-0.64, 0.004, -0.32], // 17: North-west corner
  [-0.43, 0.004, -0.37], // 18: North-west straight
  [-0.32, 0.004, -0.18], // 19: Underpass approach
  [-0.21, 0.004, 0.01],  // 20: Underpass center (UNDERPASS)
  [-0.08, 0.004, 0.23],  // 21: Underpass exit -> start straight
];

const pts = CONTROL_POINTS.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
const curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
const length = curve.getLength();

const up = new THREE.Vector3(0, 1, 0);
const samples = [];
for (let i = 0; i < SAMPLES; i++) {
  const t = i / SAMPLES;
  const pos = curve.getPointAt(t);
  const tan = curve.getTangentAt(t).normalize();
  const right = new THREE.Vector3().crossVectors(tan, up).normalize();
  samples.push({
    idx: i,
    t: +t.toFixed(6),
    pos: [+pos.x.toFixed(5), +pos.y.toFixed(5), +pos.z.toFixed(5)],
    tan: [+tan.x.toFixed(5), +tan.y.toFixed(5), +tan.z.toFixed(5)],
    right: [+right.x.toFixed(5), +right.y.toFixed(5), +right.z.toFixed(5)],
    isBridge: pos.y > 0.016,
  });
}

// Validate geometry constraints
let minCloseNonBridge = Infinity;
let minPair = null;
let bridgeSepY = 0;
let maxCurv = 0;

for (let i = 0; i < SAMPLES; i++) {
  const a = samples[i].pos;
  const prev = samples[(i - 1 + SAMPLES) % SAMPLES].pos;
  const next = samples[(i + 1) % SAMPLES].pos;
  const v1 = new THREE.Vector3(a[0] - prev[0], a[1] - prev[1], a[2] - prev[2]);
  const segLen = v1.length();
  v1.normalize();
  const v2 = new THREE.Vector3(next[0] - a[0], next[1] - a[1], next[2] - a[2]).normalize();
  const ang = v1.angleTo(v2) / (segLen || 1e-5);
  if (ang > maxCurv) maxCurv = ang;

  for (let j = i + 32; j < SAMPLES; j++) {
    if (SAMPLES - (j - i) < 32) continue;
    const b = samples[j].pos;
    const dXZ = Math.hypot(a[0] - b[0], a[2] - b[2]);
    const dY = Math.abs(a[1] - b[1]);
    const nearCross = Math.hypot(a[0] + 0.21, a[2] - 0.01) < 0.22 && Math.hypot(b[0] + 0.21, b[2] - 0.01) < 0.22;
    if (nearCross && dY > 0.025) {
      if (dXZ < 0.04) bridgeSepY = Math.max(bridgeSepY, dY);
    } else if (dXZ < minCloseNonBridge) {
      minCloseNonBridge = dXZ;
      minPair = [i, j, a, b];
    }
  }
}

const minTurnRadius = 1 / (maxCurv || 1e-5);
const metrics = {
  lengthMeters: +length.toFixed(3),
  minNonBridgeSeparationXZ: +minCloseNonBridge.toFixed(3),
  bridgeVerticalClearance: +bridgeSepY.toFixed(3),
  minTurnRadius: +minTurnRadius.toFixed(3),
  bridgeSamples: samples.filter((s) => s.isBridge).length,
};
console.log('Track metrics:', metrics);
if (minPair && minCloseNonBridge < 0.145) {
  console.error('Separation violation!', minPair);
  process.exit(1);
}
if (bridgeSepY < 0.056) {
  console.error('Bridge clearance violation!', bridgeSepY);
  process.exit(1);
}

function sampleAt(t) {
  const idx = Math.round((((t % 1) + 1) % 1) * SAMPLES) % SAMPLES;
  return samples[idx];
}

function isNearRoad(x, z, minClear = 0.088) {
  for (let i = 0; i < SAMPLES; i += 2) {
    const p = samples[i].pos;
    if (Math.hypot(x - p[0], z - p[2]) < minClear) return true;
  }
  return false;
}

// Curated Boost Pads, Item Box Rows, and Coin Arcs
const boostPads = [
  { t: 0.10, lateral: 0.0, width: 0.038, length: 0.052 },
  { t: 0.29, lateral: -0.012, width: 0.038, length: 0.052 },
  { t: 0.50, lateral: 0.0, width: 0.038, length: 0.052 },
  { t: 0.72, lateral: 0.014, width: 0.038, length: 0.052 },
  { t: 0.89, lateral: -0.01, width: 0.038, length: 0.052 },
];

const itemBoxRows = [
  { t: 0.18, count: 4 },
  { t: 0.41, count: 4 },
  { t: 0.63, count: 4 },
  { t: 0.84, count: 4 },
];

const coinLines = [
  { tStart: 0.045, tEnd: 0.082, lateral: -0.020, count: 4 },
  { tStart: 0.33, tEnd: 0.37, lateral: 0.020, count: 4 },
  { tStart: 0.57, tEnd: 0.61, lateral: -0.020, count: 4 },
  { tStart: 0.77, tEnd: 0.81, lateral: 0.020, count: 4 },
];

// Curated Non-Overlapping Diorama Props (matching the user's mockup!)
const grandstands = [
  { x: 0.14, y: 0.0, z: -0.47, rotY: 0 },
  { x: -0.44, y: 0.0, z: 0.13, rotY: Math.PI * 0.85 },
];

const castleTowers = [
  { x: 0.28, y: 0.0, z: -0.46 },
  { x: 0.00, y: 0.0, z: -0.46 },
];

const mushrooms = [
  { x: 0.45, y: 0.0, z: 0.14, scale: 1.0 },
  { x: 0.12, y: 0.0, z: -0.15, scale: 0.9 },
  { x: -0.52, y: 0.0, z: -0.14, scale: 0.88 },
  { x: -0.40, y: 0.0, z: -0.02, scale: 0.76 },
  { x: 0.18, y: 0.0, z: 0.15, scale: 0.82 },
];

const pipes = [
  { x: 0.44, y: 0.0, z: 0.22, scale: 1.0 },
  { x: 0.38, y: 0.0, z: 0.19, scale: 0.85 },
  { x: -0.53, y: 0.0, z: -0.06, scale: 1.0 },
  { x: 0.20, y: 0.0, z: -0.04, scale: 0.9 },
];

function minDistToRoad(x, z) {
  let best = Infinity;
  for (let i = 0; i < SAMPLES; i += 2) {
    const p = samples[i].pos;
    const d = Math.hypot(x - p[0], z - p[2]);
    if (d < best) best = d;
  }
  return best;
}

const treeCandidates = [
  [-0.72, -0.34], [-0.72, 0.31], [0.72, -0.26], [0.72, 0.32],
  [0.50, -0.35], [0.46, 0.43], [-0.26, 0.42],
  [-0.58, 0.34], [0.36, -0.22], [0.06, 0.02], [-0.52, 0.21],
  [0.54, 0.14], [-0.24, -0.25], [-0.46, -0.18], [0.16, 0.19],
];
const trees = treeCandidates
  .filter(([x, z]) => {
    const d = minDistToRoad(x, z);
    const inInfield = Math.abs(x) < 0.58 && Math.abs(z) < 0.30;
    return d >= 0.076 && (d <= 0.120 || inInfield);
  })
  .map(([x, z], idx) => ({
    x,
    y: 0.0,
    z,
    scale: 0.82 + ((idx * 37) % 10) * 0.032,
  }));

// Split-rail wooden fences placed along select outer edges clear of road & props
const fenceTPoints = [0.02, 0.05, 0.14, 0.17, 0.36, 0.39, 0.67, 0.70, 0.73, 0.94];
const fences = [];
for (const ft of fenceTPoints) {
  const s = sampleAt(ft);
  if (s.isBridge) continue;
  const side = ft > 0.3 && ft < 0.75 ? -1 : 1;
  const fx = s.pos[0] + s.right[0] * 0.072 * side;
  const fz = s.pos[2] + s.right[2] * 0.072 * side;
  const yaw = Math.atan2(s.tan[0], s.tan[2]);
  fences.push({ x: +fx.toFixed(4), y: 0.0, z: +fz.toFixed(4), rotY: +yaw.toFixed(4) });
}

const data = {
  tableW: TABLE_W,
  tableD: TABLE_D,
  roadHalfWidth: ROAD_HALF_WIDTH,
  length,
  metrics,
  controlPoints: CONTROL_POINTS,
  samples,
  boostPads,
  itemBoxRows,
  coinLines,
  props: {
    grandstands,
    castleTowers,
    mushrooms: mushrooms.filter((m) => !isNearRoad(m.x, m.z, 0.072)),
    pipes: pipes.filter((p) => !isNearRoad(p.x, p.z, 0.070)),
    trees,
    fences,
  },
};

fs.writeFileSync(OUT_PATH, JSON.stringify(data, null, 2));
console.log(`Wrote ${OUT_PATH} (${SAMPLES} samples, ${trees.length} trees, ${fences.length} fences)`);
