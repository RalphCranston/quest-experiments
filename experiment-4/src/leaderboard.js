const NAME_STORAGE_KEY = 'timberline_player_name';
const LEADERBOARD_STORAGE_KEY = 'timberline_leaderboard_v1';
const MAX_LEADERBOARD_ENTRIES = 10;

export function sanitizePlayerName(raw, fallback = 'Player 1') {
  const cleaned = String(raw ?? '')
    .replace(/[\x00-\x1F\x7F]/g, '')
    .trim()
    .slice(0, 14);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function loadSavedPlayerName(fallback = 'Player 1') {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(NAME_STORAGE_KEY);
    return sanitizePlayerName(raw, fallback);
  } catch (_) {
    return fallback;
  }
}

export function savePlayerName(name) {
  const clean = sanitizePlayerName(name);
  if (typeof localStorage === 'undefined') return clean;
  try {
    localStorage.setItem(NAME_STORAGE_KEY, clean);
  } catch (_) {}
  return clean;
}

function normalizeEntry(e) {
  if (!e || typeof e !== 'object') return null;
  const score = Number(e.score);
  if (!Number.isFinite(score)) return null;
  const pops = Number.isFinite(Number(e.pops)) ? Number(e.pops) : 0;
  const ts = Number.isFinite(Number(e.ts)) ? Number(e.ts) : Date.now();
  return {
    name: sanitizePlayerName(e.name, 'Player'),
    score: Math.round(score),
    pops: Math.max(0, Math.round(pops)),
    biome: typeof e.biome === 'string' ? e.biome : 'temperate',
    ts,
  };
}

function sortAndTrimLeaderboard(list) {
  return list
    .sort((a, b) => b.score - a.score || b.pops - a.pops || a.ts - b.ts)
    .slice(0, MAX_LEADERBOARD_ENTRIES);
}

export function loadLeaderboard() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const normalized = parsed.map(normalizeEntry).filter(Boolean);
    return sortAndTrimLeaderboard(normalized);
  } catch (_) {
    return [];
  }
}

export function saveLeaderboard(entries) {
  const clean = sortAndTrimLeaderboard((entries || []).map(normalizeEntry).filter(Boolean));
  if (typeof localStorage === 'undefined') return clean;
  try {
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(clean));
  } catch (_) {}
  return clean;
}

export function recordMatchScores(entries = []) {
  const existing = loadLeaderboard();
  const baseTs = Date.now();
  const additions = [];
  entries.forEach((raw, idx) => {
    const norm = normalizeEntry({ ...raw, ts: raw?.ts ?? baseTs + idx });
    if (norm) additions.push(norm);
  });
  const combined = sortAndTrimLeaderboard([...existing, ...additions]);
  return saveLeaderboard(combined);
}

export function mergeLeaderboard(remoteEntries = []) {
  const local = loadLeaderboard();
  const seen = new Set();
  const merged = [];

  for (const raw of [...local, ...(Array.isArray(remoteEntries) ? remoteEntries : [])]) {
    const norm = normalizeEntry(raw);
    if (!norm) continue;
    const key = `${norm.name}|${norm.score}|${norm.pops}|${norm.ts}`;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(norm);
  }

  return saveLeaderboard(merged);
}
