// LocalStorage mastery state (0/5 -> 5/5 studio completion)

const STORAGE_KEY = 'fretboard-theory-vr-v1';

export const MODULE_LIST = [
  {
    id: 'fretboard',
    num: '1',
    title: 'Fretboard Map',
    subtitle: 'Anchor frets, B-C/E-F & octaves',
  },
  {
    id: 'intervals',
    num: '2',
    title: 'Intervals & Shapes',
    subtitle: 'Guitar geometry & song hooks',
  },
  {
    id: 'chords',
    num: '3',
    title: 'Chord Decoder',
    subtitle: 'Why sus, maj7, add9 & slash work',
  },
  {
    id: 'scales',
    num: '4',
    title: 'Scale Explorer',
    subtitle: 'Identify 8 scales by 1-note clue',
  },
  {
    id: 'keys',
    num: '5',
    title: 'Keys & Chords',
    subtitle: 'How progressions fit a key',
  },
];

export const ALL_MODULE_IDS = MODULE_LIST.map((m) => m.id);

function emptyPassed() {
  return {
    fretboard: false,
    intervals: false,
    chords: false,
    scales: false,
    keys: false,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { passed: emptyPassed() };
    const parsed = JSON.parse(raw);
    const passed = emptyPassed();
    if (parsed && parsed.passed) {
      for (const id of ALL_MODULE_IDS) {
        if (parsed.passed[id] === true) passed[id] = true;
      }
    }
    return { passed };
  } catch {
    return { passed: emptyPassed() };
  }
}

let state = loadState();
const listeners = new Set();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore private-mode storage errors
  }
  for (const fn of listeners) fn();
}

export function getProgress() {
  return state;
}

export function getPassedCount() {
  return ALL_MODULE_IDS.filter((id) => state.passed[id]).length;
}

export function markModulePassed(id) {
  if (!state.passed[id]) {
    state = {
      passed: {
        ...state.passed,
        [id]: true,
      },
    };
    saveState();
  }
}

export function resetAllProgress() {
  state = { passed: emptyPassed() };
  saveState();
}

export function onProgressChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
