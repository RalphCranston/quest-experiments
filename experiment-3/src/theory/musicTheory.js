// Core guitar music theory engine: notes, intervals, 4-slot chord naming decoder,
// 8 essential scales, diatonic keys, progressions, and fretboard geometry helpers.

export const CHROMATIC_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const CHROMATIC_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export const NOTE_DISPLAY = ['C', 'C#/Db', 'D', 'D#/Eb', 'E', 'F', 'F#/Gb', 'G', 'G#/Ab', 'A', 'A#/Bb', 'B'];
export const NATURAL_PCS = new Set([0, 2, 4, 5, 7, 9, 11]);

// Standard tuning MIDI numbers: string 0 = Low E2 (40) ... string 5 = High E4 (64)
export const GUITAR_TUNING = [40, 45, 50, 55, 59, 64];
export const STRING_NAMES = ['Low E', 'A', 'D', 'G', 'B', 'High e'];
export const STRING_SHORT = ['E', 'A', 'D', 'G', 'B', 'e'];

export const ROLE_COLORS = {
  root: '#f59e0b',      // Gold
  third: '#38bdf8',     // Cyan
  fifth: '#10b981',     // Emerald
  seventh: '#a78bfa',   // Violet
  extension: '#fb7185', // Coral
  character: '#e879f9', // Magenta
  bass: '#f97316',      // Deep Amber
  neutral: '#cbd5e1',   // Soft Slate
};

export function mod12(n) {
  return ((n % 12) + 12) % 12;
}

export function noteName(pc, preferFlat = false) {
  const idx = mod12(pc);
  return preferFlat ? CHROMATIC_FLAT[idx] : CHROMATIC_SHARP[idx];
}

export function noteDisplay(pc) {
  return NOTE_DISPLAY[mod12(pc)];
}

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function getFretMidi(stringIdx, fret) {
  return GUITAR_TUNING[stringIdx] + fret;
}

export function getFretPc(stringIdx, fret) {
  return mod12(GUITAR_TUNING[stringIdx] + fret);
}

export function findNotePositions(pc, maxFret = 12) {
  const target = mod12(pc);
  const out = [];
  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= maxFret; f++) {
      if (getFretPc(s, f) === target) {
        out.push({ stringIdx: s, fret: f, midi: getFretMidi(s, f) });
      }
    }
  }
  return out;
}

export const INTERVALS = [
  {
    semitones: 0,
    symbol: 'R',
    name: 'Root (Unison)',
    role: 'root',
    songHook: 'Home base — zero tension',
    guitarShape: 'Same string, same fret (or +12 frets for octave).',
  },
  {
    semitones: 1,
    symbol: 'b2',
    name: 'Minor 2nd',
    role: 'character',
    songHook: 'Jaws shark theme',
    guitarShape: '1 fret right on the same string (half step).',
  },
  {
    semitones: 2,
    symbol: '2',
    name: 'Major 2nd',
    role: 'extension',
    songHook: 'Happy Birthday (first two notes)',
    guitarShape: '2 frets right on the same string (whole step).',
  },
  {
    semitones: 3,
    symbol: 'b3',
    name: 'Minor 3rd',
    role: 'third',
    songHook: 'Smoke on the Water / Greensleeves',
    guitarShape: '1 string higher, 2 frets LEFT (or 3 frets right on same string).',
  },
  {
    semitones: 4,
    symbol: '3',
    name: 'Major 3rd',
    role: 'third',
    songHook: 'Oh When the Saints Go Marching In',
    guitarShape: '1 string higher, 1 fret LEFT (diagonal back — 0 frets on G->B!).',
  },
  {
    semitones: 5,
    symbol: '4',
    name: 'Perfect 4th',
    role: 'extension',
    songHook: 'Here Comes the Bride',
    guitarShape: 'Directly 1 string higher on the SAME fret (except G->B: +1 fret!).',
  },
  {
    semitones: 6,
    symbol: 'b5',
    name: 'Tritone (b5 / #4)',
    role: 'character',
    songHook: 'The Simpsons theme',
    guitarShape: '1 string higher, 1 fret RIGHT (classic devil-interval diagonal).',
  },
  {
    semitones: 7,
    symbol: '5',
    name: 'Perfect 5th',
    role: 'fifth',
    songHook: 'Star Wars theme / Power Chord',
    guitarShape: '1 string higher, 2 frets RIGHT (the classic power-chord shape).',
  },
  {
    semitones: 8,
    symbol: 'b6',
    name: 'Minor 6th',
    role: 'extension',
    songHook: 'The Entertainer (bittersweet leap)',
    guitarShape: '1 string higher, 3 frets RIGHT (or 2 strings up, 2 frets left).',
  },
  {
    semitones: 9,
    symbol: '6',
    name: 'Major 6th',
    role: 'extension',
    songHook: 'NBC Chime / My Bonnie Lies Over the Ocean',
    guitarShape: '2 strings higher, 1 fret LEFT (same on G->e? Check +1 shift!).',
  },
  {
    semitones: 10,
    symbol: 'b7',
    name: 'Minor 7th',
    role: 'seventh',
    songHook: 'Star Trek original theme',
    guitarShape: '2 strings higher on the SAME fret (on E/A/D roots).',
  },
  {
    semitones: 11,
    symbol: '7',
    name: 'Major 7th',
    role: 'seventh',
    songHook: 'Take On Me (chorus) / dreamy lift',
    guitarShape: '2 strings higher, 1 fret RIGHT (or 1 fret below the octave).',
  },
  {
    semitones: 12,
    symbol: '8',
    name: 'Octave',
    role: 'root',
    songHook: 'Somewhere Over the Rainbow',
    guitarShape: '2 strings higher, 2 frets RIGHT (3 frets right when crossing B string!).',
  },
];

export function getIntervalInfo(semitones) {
  const s = ((semitones % 13) + 13) % 13;
  return INTERVALS[s] || INTERVALS[0];
}

// ============================================================================
// 4-Slot Chord Naming Engine
// ============================================================================

export function buildChordFromSlots({
  rootPc = 0,
  third = 'M3',     // 'M3' | 'm3' | 'sus2' | 'sus4' | 'none'
  fifth = 'P5',     // 'P5' | 'b5' | '#5' | 'omit5'
  seventh = 'none', // 'none' | '6' | 'b7' | 'M7' | 'bb7'
  extension = 'none', // 'none' | '9' | '#9' | '11' | '13'
  bassMode = 'root', // 'root' | '3rd' | '5th'
} = {}) {
  const r = mod12(rootPc);
  const preferFlat = [1, 3, 5, 8, 10].includes(r);
  const rootLabel = noteName(r, preferFlat);

  const tones = [{ semitone: 0, deg: '1', role: 'root' }];

  // Slot 2: 3rd / Suspension
  if (third === 'M3') tones.push({ semitone: 4, deg: '3', role: 'third' });
  else if (third === 'm3') tones.push({ semitone: 3, deg: 'b3', role: 'third' });
  else if (third === 'sus2') tones.push({ semitone: 2, deg: '2', role: 'third' });
  else if (third === 'sus4') tones.push({ semitone: 5, deg: '4', role: 'third' });

  // Slot 3: 5th
  if (fifth === 'P5') tones.push({ semitone: 7, deg: '5', role: 'fifth' });
  else if (fifth === 'b5') tones.push({ semitone: 6, deg: 'b5', role: 'fifth' });
  else if (fifth === '#5') tones.push({ semitone: 8, deg: '#5', role: 'fifth' });

  // Slot 4a: 6th / 7th
  if (seventh === '6') tones.push({ semitone: 9, deg: '6', role: 'seventh' });
  else if (seventh === 'b7') tones.push({ semitone: 10, deg: 'b7', role: 'seventh' });
  else if (seventh === 'M7') tones.push({ semitone: 11, deg: '7', role: 'seventh' });
  else if (seventh === 'bb7') tones.push({ semitone: 9, deg: 'bb7', role: 'seventh' });

  // Slot 4b: Extensions (9, #9, 11, 13)
  if (extension === '9') tones.push({ semitone: 14, deg: '9', role: 'extension' });
  else if (extension === '#9') tones.push({ semitone: 15, deg: '#9', role: 'extension' });
  else if (extension === '11') tones.push({ semitone: 17, deg: '11', role: 'extension' });
  else if (extension === '13') tones.push({ semitone: 21, deg: '13', role: 'extension' });

  // Compute chord symbol & plain-English explanation
  let qualitySuffix = '';
  let extSuffix = '';
  let whyParts = [];
  let mood = 'Balanced & stable';

  const isSus = third === 'sus2' || third === 'sus4';
  const has7 = seventh === 'b7' || seventh === 'M7' || seventh === 'bb7';

  // Special case: Power chord
  if (third === 'none' && fifth === 'P5' && seventh === 'none' && extension === 'none') {
    qualitySuffix = '5';
    whyParts.push('"5" = Root + 5th only (no 3rd, so neither major nor minor!)');
    mood = 'Punchy rock power chord';
  } else if (third === 'm3' && fifth === 'b5' && seventh === 'bb7' && extension === 'none') {
    qualitySuffix = 'dim7';
    whyParts.push('"dim7" = stacked minor 3rds (1 - b3 - b5 - bb7)');
    mood = 'Dramatic, cinematic tension';
  } else if (third === 'm3' && fifth === 'b5' && seventh === 'b7') {
    qualitySuffix = 'm7b5';
    whyParts.push('"m7b5" (half-diminished) = minor 7th chord with a lowered b5');
    mood = 'Bittersweet jazz bridge';
  } else if (third === 'm3' && fifth === 'b5' && seventh === 'none') {
    qualitySuffix = 'dim';
    whyParts.push('"dim" = minor 3rd + flat 5th (symmetrical crunch)');
    mood = 'Tense & unstable';
  } else if (third === 'M3' && fifth === '#5' && seventh === 'none' && extension === 'none') {
    qualitySuffix = 'aug';
    whyParts.push('"aug" (+) = Major 3rd with a raised #5');
    mood = 'Dreamy, floating suspense';
  } else {
    // Standard quality prefix
    if (third === 'm3') {
      qualitySuffix = 'm';
      whyParts.push('"m" comes from the lowered minor 3rd (b3)');
      mood = 'Moody, warm, or reflective';
    } else if (third === 'M3') {
      qualitySuffix = '';
      whyParts.push('No "m" means it keeps the bright Major 3rd (3)');
      mood = 'Bright & grounded';
    } else if (isSus) {
      whyParts.push(`"${third}" means the 3rd is suspended & replaced by the ${third === 'sus2' ? '2nd' : '4th'}`);
      mood = 'Open, airy, wants to resolve';
    } else if (third === 'none') {
      whyParts.push('No 3rd gives a neutral open sound');
    }

    // 7th / 6th / Extension interaction (the #1 source of chord confusion!)
    if (extension !== 'none') {
      if (!has7 && seventh === 'none') {
        // add9 / add11 / add13
        extSuffix = `add${extension}`;
        whyParts.push(`"add${extension}" adds the ${extension} WITHOUT a 7th (no 7th = "add")`);
        mood = 'Shimmering & modern pop/acoustic';
      } else if (seventh === 'M7') {
        extSuffix = `maj${extension}`;
        whyParts.push(`"maj${extension}" keeps the natural Major 7th underneath the ${extension}`);
        mood = 'Lush, cinematic neo-soul';
      } else if (seventh === 'b7') {
        if (extension === '#9') {
          extSuffix = '7#9';
          whyParts.push('"7#9" (Hendrix chord!) = dominant b7 + sharp 9th clash');
          mood = 'Gritty blues-rock swagger';
        } else {
          extSuffix = `${extension}`;
          whyParts.push(`Writing "${extension}" by itself automatically stacks the b7 + ${extension}`);
          mood = 'Rich funk / blues / jazz color';
        }
      } else if (seventh === '6') {
        extSuffix = `6/${extension}`;
        whyParts.push(`Combines the 6th and ${extension}`);
      }
    } else {
      if (seventh === 'M7') {
        extSuffix = 'maj7';
        whyParts.push('"maj7" refers ONLY to the natural 7th (11 semitones) — even in m(maj7)!');
        if (third === 'm3') extSuffix = '(maj7)';
        mood = third === 'm3' ? 'Spy-movie noir mystery' : 'Warm, dreamy, sunlit jazz';
      } else if (seventh === 'b7') {
        extSuffix = '7';
        whyParts.push('A plain "7" ALWAYS means flat 7 (b7) — the bluesy dominant pull');
        mood = third === 'm3' ? 'Smooth soulful minor 7th' : 'Bluesy tension wanting to resolve home';
      } else if (seventh === '6') {
        extSuffix = '6';
        whyParts.push('"6" adds the Major 6th (same note as 13, but no 7th below it)');
        mood = 'Vintage sweet swing';
      }
    }

    if (isSus) {
      extSuffix = `${extSuffix}${third}`;
    }
    if (fifth === 'b5') extSuffix += 'b5';
    else if (fifth === '#5') extSuffix += '#5';
  }

  let symbol = `${rootLabel}${qualitySuffix}${extSuffix}`;

  // Slash bass slot
  let bassPc = r;
  let bassDeg = '1';
  if (bassMode === '3rd') {
    const tTone = tones.find((t) => t.role === 'third');
    if (tTone) {
      bassPc = mod12(r + tTone.semitone);
      bassDeg = tTone.deg;
    }
  } else if (bassMode === '5th') {
    const fTone = tones.find((t) => t.role === 'fifth');
    if (fTone) {
      bassPc = mod12(r + fTone.semitone);
      bassDeg = fTone.deg;
    }
  }

  if (bassMode !== 'root' && bassPc !== r) {
    const bassName = noteName(bassPc, preferFlat);
    symbol = `${symbol}/${bassName}`;
    whyParts.push(`"/${bassName}" = same chord on top, ${bassName} (${bassDeg}) is the lowest bass note`);
  }

  // Build role map by pitch class
  const roleByPc = new Map();
  for (const t of tones) {
    const pc = mod12(r + t.semitone);
    if (!roleByPc.has(pc)) roleByPc.set(pc, t.role);
  }
  if (bassPc !== r) roleByPc.set(bassPc, 'bass');

  // Build pleasant guitar-range voicing MIDIs (around E2-E4)
  const rootMidiBase = 48 + (r >= 8 ? r - 12 : r); // G#2 (44) .. G3 (55)
  const voicingMidis = [];
  if (bassPc !== r) {
    let bMidi = 36 + bassPc;
    if (bMidi < 40) bMidi += 12;
    voicingMidis.push(bMidi);
  }
  for (const t of tones) {
    let m = rootMidiBase + t.semitone;
    if (bassPc !== r && t.semitone === 0) m += 12;
    voicingMidis.push(m);
  }
  voicingMidis.sort((a, b) => a - b);

  return {
    symbol,
    rootPc: r,
    rootLabel,
    bassPc,
    tones,
    pcs: tones.map((t) => mod12(r + t.semitone)),
    formulaDegrees: tones.map((t) => t.deg).join(' - '),
    roleByPc,
    plainEnglish: whyParts.join(' • '),
    mood,
    voicingMidis,
  };
}

export const CHORD_PRESETS = [
  {
    id: 'maj',
    label: 'C Major',
    slots: { rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'none', extension: 'none', bassMode: 'root' },
    tip: 'Baseline 1 - 3 - 5. Everything else modifies one of these slots.',
  },
  {
    id: 'min',
    label: 'Cm (Minor)',
    slots: { rootPc: 0, third: 'm3', fifth: 'P5', seventh: 'none', extension: 'none', bassMode: 'root' },
    tip: 'Only ONE note changed: the 3rd dropped 1 fret to b3.',
  },
  {
    id: 'sus4',
    label: 'Csus4',
    slots: { rootPc: 0, third: 'sus4', fifth: 'P5', seventh: 'none', extension: 'none', bassMode: 'root' },
    tip: '"sus4" kicks out the 3rd and puts the 4th in its place—creating suspension.',
  },
  {
    id: 'sus2',
    label: 'Csus2',
    slots: { rootPc: 0, third: 'sus2', fifth: 'P5', seventh: 'none', extension: 'none', bassMode: 'root' },
    tip: '"sus2" replaces the 3rd with the 2nd for an open, shimmering chord.',
  },
  {
    id: 'maj7',
    label: 'Cmaj7',
    slots: { rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'M7', extension: 'none', bassMode: 'root' },
    tip: '"maj7" means natural 7 (11 semitones). Dreamy & bright.',
  },
  {
    id: 'dom7',
    label: 'C7 (Dom 7)',
    slots: { rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'b7', extension: 'none', bassMode: 'root' },
    tip: 'Plain "7" = Major 3rd + FLAT 7 (b7). The blues/rock engine!',
  },
  {
    id: 'm7',
    label: 'Cm7',
    slots: { rootPc: 0, third: 'm3', fifth: 'P5', seventh: 'b7', extension: 'none', bassMode: 'root' },
    tip: 'Minor 3rd (b3) + Flat 7 (b7). Smooth and soulful.',
  },
  {
    id: 'add9',
    label: 'Cadd9',
    slots: { rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'none', extension: '9', bassMode: 'root' },
    tip: '"add9" = triad + 9th with NO 7th! (Notice how C9 includes the b7).',
  },
  {
    id: 'dom9',
    label: 'C9',
    slots: { rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'b7', extension: '9', bassMode: 'root' },
    tip: '"C9" stacks b7 AND 9 together—a richer, funkier extension of C7.',
  },
  {
    id: 'm7b5',
    label: 'Cm7b5',
    slots: { rootPc: 0, third: 'm3', fifth: 'b5', seventh: 'b7', extension: 'none', bassMode: 'root' },
    tip: 'Take Cm7 and flat the 5th -> Half-diminished! Standard minor ii-V chord.',
  },
  {
    id: 'dim7',
    label: 'Cdim7',
    slots: { rootPc: 0, third: 'm3', fifth: 'b5', seventh: 'bb7', extension: 'none', bassMode: 'root' },
    tip: 'Every interval is 3 frets apart (1 - b3 - b5 - bb7). Repeats every 3 frets!',
  },
  {
    id: 'slash',
    label: 'C/G (Slash)',
    slots: { rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'none', extension: 'none', bassMode: '5th' },
    tip: 'Read "Chord / Bass": play C major on top, put G in the lowest bass.',
  },
];

// ============================================================================
// 8 Essential Guitar Scales
// ============================================================================

export const SCALES = [
  {
    id: 'major',
    name: 'Major (Ionian)',
    family: 'Foundation',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    degrees: ['1', '2', '3', '4', '5', '6', '7'],
    stepsStr: 'W - W - H - W - W - W - H',
    characterSemitone: 4,
    characterLabel: 'Natural 3 & 7',
    mood: 'Bright, happy, resolved (Do-Re-Mi)',
    oneNoteTrick: 'The master ruler! All other scales are measured against 1-2-3-4-5-6-7.',
    boxRelative: [
      [0, 2, 4],
      [0, 2, 4],
      [1, 2, 4],
      [1, 2, 4],
      [2, 4],
      [0, 2, 4],
    ],
  },
  {
    id: 'minor',
    name: 'Natural Minor',
    family: 'Foundation',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    degrees: ['1', '2', 'b3', '4', '5', 'b6', 'b7'],
    stepsStr: 'W - H - W - W - H - W - W',
    characterSemitone: 8,
    characterLabel: 'b3, b6 & b7',
    mood: 'Sad, serious, cinematic rock/pop',
    oneNoteTrick: 'Major with three flatted notes: b3, b6, and b7.',
    boxRelative: [
      [0, 2, 3],
      [0, 2, 3],
      [0, 2],
      [-1, 0, 2],
      [0, 1, 3],
      [0, 2, 3],
    ],
  },
  {
    id: 'major_pent',
    name: 'Major Pentatonic',
    family: 'Guitar Staple',
    intervals: [0, 2, 4, 7, 9],
    degrees: ['1', '2', '3', '5', '6'],
    stepsStr: 'W - W - m3 - W - m3',
    characterSemitone: 4,
    characterLabel: 'Major 3 + 6 (no 4 or 7)',
    mood: 'Uplifting country, gospel, soulful rock (Allman Bros)',
    oneNoteTrick: 'Major scale minus the tense 4 and 7—almost impossible to hit a "bad" note!',
    boxRelative: [
      [0, 2],
      [-1, 2],
      [-1, 2],
      [-1, 1],
      [0, 2],
      [0, 2],
    ],
  },
  {
    id: 'minor_pent',
    name: 'Minor Pentatonic',
    family: 'Guitar Staple',
    intervals: [0, 3, 5, 7, 10],
    degrees: ['1', 'b3', '4', '5', 'b7'],
    stepsStr: 'm3 - W - W - m3 - W',
    characterSemitone: 3,
    characterLabel: 'b3 + 4 + 5 + b7 (Box 1)',
    mood: 'Classic rock & blues soloing home base',
    oneNoteTrick: 'Natural Minor minus the 2 and b6—creates the famous 2-notes-per-string guitar Box 1.',
    boxRelative: [
      [0, 3],
      [0, 2],
      [0, 2],
      [0, 2],
      [0, 3],
      [0, 3],
    ],
  },
  {
    id: 'blues',
    name: 'Blues Scale',
    family: 'Guitar Staple',
    intervals: [0, 3, 5, 6, 7, 10],
    degrees: ['1', 'b3', '4', 'b5', '5', 'b7'],
    stepsStr: 'm3 - W - H - H - m3 - W',
    characterSemitone: 6,
    characterLabel: 'The b5 "Blue Note"',
    mood: 'Gritty, vocal, swaggering blues & rock',
    oneNoteTrick: 'Minor Pentatonic + ONE sneaky chromatic passing note: the b5 between 4 and 5!',
    boxRelative: [
      [0, 3],
      [0, 1, 2],
      [0, 2],
      [0, 2, 3],
      [0, 3],
      [0, 3],
    ],
  },
  {
    id: 'dorian',
    name: 'Dorian Mode',
    family: 'Modal Color',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    degrees: ['1', '2', 'b3', '4', '5', '6', 'b7'],
    stepsStr: 'W - H - W - W - W - H - W',
    characterSemitone: 9,
    characterLabel: 'Natural 6 (bright minor)',
    mood: 'Funky, Santana-style, cool minor (Oye Como Va, Thriller)',
    oneNoteTrick: 'Natural Minor with ONE raised note: a bright Natural 6 instead of b6!',
    boxRelative: [
      [0, 2, 3],
      [0, 2, 4],
      [0, 2],
      [-1, 0, 2],
      [0, 2, 3],
      [0, 2, 3],
    ],
  },
  {
    id: 'mixolydian',
    name: 'Mixolydian Mode',
    family: 'Modal Color',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    degrees: ['1', '2', '3', '4', '5', '6', 'b7'],
    stepsStr: 'W - W - H - W - W - H - W',
    characterSemitone: 10,
    characterLabel: 'Flat 7 (b7) over Major',
    mood: 'Bluesy, sunny classic rock (Sweet Child, AC/DC, Grateful Dead)',
    oneNoteTrick: 'Major scale with ONE lowered note: b7 instead of 7 (matches a dominant 7 chord!).',
    boxRelative: [
      [0, 2, 4],
      [0, 2, 4],
      [0, 2, 4],
      [1, 2, 4],
      [2, 3],
      [0, 2, 4],
    ],
  },
  {
    id: 'harmonic_minor',
    name: 'Harmonic Minor',
    family: 'Modal Color',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    degrees: ['1', '2', 'b3', '4', '5', 'b6', '7'],
    stepsStr: 'W - H - W - W - H - m3 - H',
    characterSemitone: 11,
    characterLabel: 'Raised 7 (exotic 3-fret leap)',
    mood: 'Spanish flamenco, neoclassical metal, mysterious',
    oneNoteTrick: 'Natural Minor with ONE raised note: a dramatic Natural 7 pulling hard into the Root!',
    boxRelative: [
      [0, 2, 3],
      [0, 2, 3],
      [0, 2],
      [-1, 1, 2],
      [0, 1, 4],
      [0, 2, 3],
    ],
  },
];

export function getScaleById(id) {
  return SCALES.find((s) => s.id === id) || SCALES[0];
}

export function getScaleNoteMap(scale, rootPc) {
  const r = mod12(rootPc);
  const map = new Map();
  scale.intervals.forEach((semi, idx) => {
    const pc = mod12(r + semi);
    let role = 'neutral';
    if (semi === 0) role = 'root';
    else if (semi === scale.characterSemitone) role = 'character';
    else if (semi === 3 || semi === 4) role = 'third';
    else if (semi === 7) role = 'fifth';
    else if (semi === 10 || semi === 11) role = 'seventh';
    else role = 'extension';
    map.set(pc, { deg: scale.degrees[idx], semitone: semi, role });
  });
  return map;
}

// ============================================================================
// Diatonic Keys & Chord Progressions
// ============================================================================

export const PRACTICE_KEYS = [
  { rootPc: 0, label: 'C Major', preferFlat: false },
  { rootPc: 7, label: 'G Major', preferFlat: false },
  { rootPc: 2, label: 'D Major', preferFlat: false },
  { rootPc: 9, label: 'A Major', preferFlat: false },
  { rootPc: 4, label: 'E Major', preferFlat: false },
  { rootPc: 5, label: 'F Major', preferFlat: true },
];

const DIATONIC_TRIAD_QUALITIES = [
  { roman: 'I', third: 'M3', fifth: 'P5', seventh: 'M7', qualityLabel: 'Major (maj7)', role: 'Home (Tonic)' },
  { roman: 'ii', third: 'm3', fifth: 'P5', seventh: 'b7', qualityLabel: 'Minor (m7)', role: 'Warm Departure' },
  { roman: 'iii', third: 'm3', fifth: 'P5', seventh: 'b7', qualityLabel: 'Minor (m7)', role: 'Dreamy Bridge' },
  { roman: 'IV', third: 'M3', fifth: 'P5', seventh: 'M7', qualityLabel: 'Major (maj7)', role: 'Open Lift' },
  { roman: 'V', third: 'M3', fifth: 'P5', seventh: 'b7', qualityLabel: 'Major / Dom7', role: 'Strong Pull Home!' },
  { roman: 'vi', third: 'm3', fifth: 'P5', seventh: 'b7', qualityLabel: 'Minor (m7)', role: 'Relative Minor' },
  { roman: 'vii°', third: 'm3', fifth: 'b5', seventh: 'b7', qualityLabel: 'Dim (m7b5)', role: 'Leading Tension' },
];

const MAJOR_SEMITONES = [0, 2, 4, 5, 7, 9, 11];

export function getDiatonicChordsForKey(rootPc, useSevenths = false) {
  const r = mod12(rootPc);
  const preferFlat = [1, 3, 5, 8, 10].includes(r);
  return MAJOR_SEMITONES.map((semi, idx) => {
    const q = DIATONIC_TRIAD_QUALITIES[idx];
    const chordRoot = mod12(r + semi);
    const built = buildChordFromSlots({
      rootPc: chordRoot,
      third: q.third,
      fifth: q.fifth,
      seventh: useSevenths ? q.seventh : 'none',
    });
    return {
      degreeIdx: idx,
      roman: useSevenths && idx === 4 ? 'V7' : useSevenths && (idx === 0 || idx === 3) ? `${q.roman}maj7` : useSevenths ? `${q.roman}7` : q.roman,
      baseRoman: q.roman,
      rootPc: chordRoot,
      rootName: noteName(chordRoot, preferFlat),
      qualityLabel: q.qualityLabel,
      role: q.role,
      ...built,
    };
  });
}

export const PROGRESSIONS = [
  { id: 'pop', name: 'I - V - vi - IV', degrees: [0, 4, 5, 3], vibe: 'Pop / Rock Anthem (Let It Be, With or Without You)' },
  { id: 'jazz', name: 'ii - V - I', degrees: [1, 4, 0], vibe: 'Essential Jazz Turnaround (Tension -> Release)' },
  { id: 'rock', name: 'I - IV - V', degrees: [0, 3, 4], vibe: 'Classic 3-Chord Rock & Blues Foundation' },
  { id: 'sad', name: 'vi - IV - I - V', degrees: [5, 3, 0, 4], vibe: 'Minor-Start Cinematic Ballad' },
];
