import trackData from './trackData.json';

export const TABLE_W = trackData.tableW;
export const TABLE_D = trackData.tableD;

export const ROAD_HALF_WIDTH = trackData.roadHalfWidth;
export const OFFROAD_HALF_WIDTH = ROAD_HALF_WIDTH + 0.006;
export const WALL_HALF_WIDTH = ROAD_HALF_WIDTH + 0.007;
export const BRIDGE_WALL_HALF_WIDTH = ROAD_HALF_WIDTH + 0.001;

export const TOTAL_LAPS = 3;
export const GRID_SIZE = 6;
export const TRACK_SAMPLES = trackData.samples.length;

export const RACERS = [
  { id: 1, label: 'P1', name: 'Red', colorHex: 0xef4444, colorCss: '#ef4444', suitHex: 0x1d4ed8 },
  { id: 2, label: 'P2', name: 'Cyan', colorHex: 0x38bdf8, colorCss: '#38bdf8', suitHex: 0x0f172a },
  { id: 3, label: 'P3', name: 'Gold', colorHex: 0xfacc15, colorCss: '#facc15', suitHex: 0x713f12 },
  { id: 4, label: 'P4', name: 'Emerald', colorHex: 0x22c55e, colorCss: '#22c55e', suitHex: 0xf8fafc },
  { id: 5, label: 'P5', name: 'Pink', colorHex: 0xf472b6, colorCss: '#f472b6', suitHex: 0xfef2f2 },
  { id: 6, label: 'P6', name: 'Orange', colorHex: 0xfb923c, colorCss: '#fb923c', suitHex: 0x1e293b },
];

export const KART_PHYSICS = {
  baseTopSpeed: 0.27,     // Classic controllable tabletop pace (~18s/lap on 4.96m circuit)
  coinBonusMax: 0.032,    // +12% at 10 coins
  boostTopSpeed: 0.42,
  starTopSpeed: 0.37,
  offroadFactor: 0.78,    // Curb rumble strip slowdown
  shrinkFactor: 0.72,
  accel: 0.56,
  brakeDecel: 0.95,
  coastDrag: 0.34,
  turnRate: 3.55,         // Responsive crisp turning at controllable speed
  driftTurnBase: 2.30,    // Base drift arc
  driftTurnExtra: 1.85,   // Tightening/widening inside drift
  driftMinSpeed: 0.11,
  hopDuration: 0.14,
  hopHeight: 0.010,
  spinDuration: 1.15,
  kartRadius: 0.0105,     // Smaller ~2.45cm Blender kart radius
  driftTier1Time: 0.55,
  driftTier2Time: 1.25,
  driftTier3Time: 2.15,
  driftTier1Boost: 0.60,
  driftTier2Boost: 1.10,
  driftTier3Boost: 1.70,
};

export const ITEM_TYPES = [
  'green_shell',
  'red_shell',
  'blue_shell',
  'banana',
  'mushroom',
  'star',
  'lightning',
];

export const BATTLE_DURATION = 150; // 2:30 Balloon Battle match

export const BATTLE_ITEM_WEIGHTS = {
  green_shell: 32,
  red_shell: 32,
  blue_shell: 6,
  banana: 14,
  mushroom: 10,
  star: 4,
  lightning: 2,
};

export const ITEM_WEIGHTS_BY_RANK = {
  1: { green_shell: 32, red_shell: 8,  blue_shell: 0,  banana: 48, mushroom: 12, star: 0,  lightning: 0 },
  2: { green_shell: 28, red_shell: 28, blue_shell: 0,  banana: 24, mushroom: 20, star: 0,  lightning: 0 },
  3: { green_shell: 20, red_shell: 34, blue_shell: 4,  banana: 12, mushroom: 26, star: 4,  lightning: 0 },
  4: { green_shell: 12, red_shell: 28, blue_shell: 10, banana: 6,  mushroom: 30, star: 12, lightning: 2 },
  5: { green_shell: 6,  red_shell: 20, blue_shell: 16, banana: 2,  mushroom: 30, star: 18, lightning: 8 },
  6: { green_shell: 4,  red_shell: 14, blue_shell: 18, banana: 0,  mushroom: 26, star: 24, lightning: 14 },
};
