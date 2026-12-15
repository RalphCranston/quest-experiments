// Plain-English memory shortcuts, anchor frets, octave-laser pairs, and hint builders.
import { GUITAR_TUNING, STRING_SHORT, mod12, noteName } from './musicTheory.js';

export const ANCHOR_FRETS = [0, 3, 5, 7, 12];

export const MNEMONIC_RULES = {
  twelveNotes: '12-Note Rule: Only B-C and E-F have NO sharp/flat between them ("Big Cats Eat Fish"). Every other letter has 1 fret gap.',
  stringNames: 'Open Strings (low to high): E - A - D - G - B - e ("Eddie Ate Dynamite, Good Bye Eddie"). High e = Low E!',
  anchorFrets: 'Inlay Landmarks: Fret 12 = Open Strings again. Fret 5 = next higher string (except G->B is Fret 4!).',
  octaveShapes: 'Octave Shortcut: From E or A string, go 2 strings higher & 2 frets RIGHT. Crossing G->B adds +1 extra fret right!',
  bStringShift: 'Why the B String Shifts +1: Every string pair is tuned a Perfect 4th (5 frets) apart EXCEPT G->B, which is a Major 3rd (4 frets). So any shape crossing G->B shifts +1 fret toward the body!',
  fourSlotChords: '4-Slot Chord Decoder: (1) Root + (2) 3rd/sus + (3) 5th + (4) 6th/7th/9-11-13. "maj7" = natural 7; plain "7" = flat 7; "add9" = 9 with NO 7th.',
  scaleOneNote: '1-Note Difference Trick: Learn Major & Minor first—Dorian is Minor + natural 6; Mixolydian is Major + b7; Blues is Minor Pent + b5; Harmonic Minor is Minor + natural 7.',
  diatonicKeys: 'Why Keys Work: Stacking every other note in Major gives I-ii-iii-IV-V-vi-vii°. Only ONE chord in a key is a dominant V7—pointing straight back home to I!',
};

/**
 * Compute octave beam pairs starting from a clicked (stringIdx, fret) or all
 * instances of a pitch class anchored to Low E / A strings.
 */
export function buildOctaveBeams(targetPc, anchorStringIdx = null, anchorFret = null) {
  const pc = mod12(targetPc);
  const beams = [];

  // Find every position of this pitch class on frets 0..12
  const positions = [];
  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= 12; f++) {
      if (mod12(GUITAR_TUNING[s] + f) === pc) {
        positions.push({ stringIdx: s, fret: f, midi: GUITAR_TUNING[s] + f });
      }
    }
  }

  // Pick anchor (clicked node, or lowest E/A string occurrence)
  let rootPos = null;
  if (anchorStringIdx !== null && anchorFret !== null) {
    rootPos = { stringIdx: anchorStringIdx, fret: anchorFret, midi: GUITAR_TUNING[anchorStringIdx] + anchorFret };
  } else {
    rootPos = positions.find((p) => p.stringIdx <= 1 && p.fret <= 11) || positions[0];
  }
  if (!rootPos) return beams;

  for (const p of positions) {
    if (p.stringIdx === rootPos.stringIdx && p.fret === rootPos.fret) continue;
    // Connect direct octave / unison twins within practical visual reach
    const stringDiff = Math.abs(p.stringIdx - rootPos.stringIdx);
    if (stringDiff === 2 || stringDiff === 3 || stringDiff === 5 || (stringDiff === 0 && Math.abs(p.fret - rootPos.fret) === 12)) {
      const crossesB =
        (Math.min(rootPos.stringIdx, p.stringIdx) <= 3 && Math.max(rootPos.stringIdx, p.stringIdx) >= 4);
      beams.push({
        from: rootPos,
        to: p,
        crossesB,
      });
    }
  }
  return beams;
}

export function getFretMnemonicHint(stringIdx, fret) {
  const pc = mod12(GUITAR_TUNING[stringIdx] + fret);
  const name = noteName(pc);
  if (fret === 0 || fret === 12) {
    return `Fret ${fret} is an open-string octave (${STRING_SHORT[stringIdx]} = ${name}).`;
  }
  if (fret === 5) {
    const nextOpen = stringIdx < 5 && stringIdx !== 3 ? 'matches the next open string!' : 'is one above the B open string.';
    return `Anchor Fret 5 on ${STRING_SHORT[stringIdx]} string = ${name} (${nextOpen})`;
  }
  if (stringIdx >= 2) {
    const lowS = stringIdx - 2;
    const shift = stringIdx >= 4 ? 3 : 2;
    const targetFret = fret - shift;
    if (targetFret >= 0) {
      return `Octave trick: Look ${stringIdx >= 4 ? '3' : '2'} frets LEFT and 2 strings DOWN -> ${STRING_SHORT[lowS]} string fret ${targetFret} is also ${name}!`;
    }
  }
  const nearestAnchor = ANCHOR_FRETS.reduce((best, a) =>
    Math.abs(a - fret) < Math.abs(best - fret) ? a : best
  , 0);
  const anchorName = noteName(mod12(GUITAR_TUNING[stringIdx] + nearestAnchor));
  const diff = fret - nearestAnchor;
  const dir = diff >= 0 ? `${diff} fret${diff === 1 ? '' : 's'} UP` : `${Math.abs(diff)} fret${diff === -1 ? '' : 's'} DOWN`;
  return `Count from Anchor Fret ${nearestAnchor} (${anchorName}): go ${dir} (remember B-C & E-F have no gap!).`;
}
