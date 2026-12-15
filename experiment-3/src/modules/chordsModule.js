import {
  CHORD_PRESETS,
  buildChordFromSlots,
  getFretPc,
  noteName,
} from '../theory/musicTheory.js';
import { guitarSynth } from '../audio/guitarSynth.js';
import { markModulePassed } from '../state/progress.js';
import { createDrillQueue } from './moduleTypes.js';

const QUIZ_TARGETS = [
  {
    targetSymbol: 'Dsus4',
    slots: { rootPc: 2, third: 'sus4', fifth: 'P5', seventh: 'none', extension: 'none', bassMode: 'root' },
    hint: '"sus4" replaces the 3rd with the 4th (keep Root=D, 5th=P5, No 7, No Ext).',
  },
  {
    targetSymbol: 'Cmaj7',
    slots: { rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'M7', extension: 'none', bassMode: 'root' },
    hint: '"maj7" = Major 3rd + natural 7th (maj7 block on 7TH tier!).',
  },
  {
    targetSymbol: 'G7',
    slots: { rootPc: 7, third: 'M3', fifth: 'P5', seventh: 'b7', extension: 'none', bassMode: 'root' },
    hint: 'Plain "7" = Major 3rd + flat 7th (b7 block on 7TH tier!).',
  },
  {
    targetSymbol: 'Am7',
    slots: { rootPc: 9, third: 'm3', fifth: 'P5', seventh: 'b7', extension: 'none', bassMode: 'root' },
    hint: '"m7" = Minor 3rd (b3) + flat 7th (b7).',
  },
  {
    targetSymbol: 'Cadd9',
    slots: { rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'none', extension: '9', bassMode: 'root' },
    hint: '"add9" = Major triad + 9th extension with NO 7th!',
  },
  {
    targetSymbol: 'G9',
    slots: { rootPc: 7, third: 'M3', fifth: 'P5', seventh: 'b7', extension: '9', bassMode: 'root' },
    hint: 'Plain "9" (not add9) stacks BOTH the b7 AND the 9th!',
  },
  {
    targetSymbol: 'Em7b5',
    slots: { rootPc: 4, third: 'm3', fifth: 'b5', seventh: 'b7', extension: 'none', bassMode: 'root' },
    hint: '"Em7b5" = Minor 3rd + flat 5th (b5) + flat 7th (b7).',
  },
  {
    targetSymbol: 'C/G',
    slots: { rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'none', extension: 'none', bassMode: '5th' },
    hint: 'Slash "C/G" = C Major triad on top, with its 5th (G) in the Bass slot!',
  },
];

const GUIDED_COMPARISONS = [
  { id: 'maj', label: 'C Major' },
  { id: 'min', label: 'Cm (b3)' },
  { id: 'sus4', label: 'Csus4' },
  { id: 'maj7', label: 'Cmaj7' },
  { id: 'dom7', label: 'C7 (b7)' },
  { id: 'add9', label: 'Cadd9' },
  { id: 'dom9', label: 'C9 (7+9)' },
  { id: 'm7b5', label: 'Cm7b5' },
  { id: 'dim7', label: 'Cdim7' },
  { id: 'slash', label: 'C/G Slash' },
];

export function createChordsModule({ hud, fretboard, harmonicRig, onSetPosters }) {
  let active = false;
  let mode = 'learn';
  let slots = {
    rootPc: 0,
    third: 'M3',
    fifth: 'P5',
    seventh: 'none',
    extension: 'none',
    bassMode: 'root',
  };
  let activePresetId = 'maj';
  let customTip = '';
  let drill = null;

  function highlightChordOnNeck(built) {
    const highlights = [];
    const degByPc = new Map();
    for (const t of built.tones) {
      const pc = (built.rootPc + t.semitone) % 12;
      if (!degByPc.has(pc)) degByPc.set(pc, t.deg);
    }

    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 12; f++) {
        const pc = getFretPc(s, f);
        if (built.roleByPc.has(pc)) {
          const role = built.roleByPc.get(pc);
          highlights.push({
            stringIdx: s,
            fret: f,
            label: `${noteName(pc)}`,
            role,
            pulse: role === 'extension' || role === 'seventh' || role === 'bass',
          });
        }
      }
    }
    fretboard.clearOverlays();
    fretboard.setBStringShiftHighlight(false);
    fretboard.setHighlights(highlights, { showUnlit: true });
  }

  function renderLearn(shouldStrum = false) {
    harmonicRig.setMode('tower');
    const built = buildChordFromSlots(slots);
    harmonicRig.syncTowerSlots(slots, built);
    highlightChordOnNeck(built);
    if (shouldStrum) guitarSynth.strumChord(built.voicingMidis);

    const presetObj = CHORD_PRESETS.find((p) => p.id === activePresetId);
    const bodyText = built.plainEnglish || 'Toggle any block on the 3D Chord Tower to see why chords are named the way they are.';

    hud.setBoardContent({
      kicker: `MODULE 3 • CHORD DECODER (${built.formulaDegrees})`,
      headline: `${built.symbol}  —  ${built.mood}`,
      body: bodyText,
      highlightNote: customTip || presetObj?.tip || 'Pinch any tier on the 3D Chord Tower to remix 3rd, 5th, 7th, Extensions, & Bass!',
      statusLine: 'Gold=Root | Cyan=3rd/Sus | Green=5th | Violet=7th | Coral=Ext | Orange=Slash Bass',
      statusTone: 'neutral',
    });

    hud.setActionButtons(
      GUIDED_COMPARISONS.map((g) => ({
        label: g.label,
        active: activePresetId === g.id,
        onClick: () => {
          const preset = CHORD_PRESETS.find((p) => p.id === g.id);
          if (preset) {
            slots = { ...preset.slots };
            activePresetId = g.id;
            customTip = preset.tip;
            renderLearn(true);
          }
        },
      }))
    );
  }

  function renderQuizQuestion(statusLine = '', statusTone = 'neutral') {
    harmonicRig.setMode('tower');
    const q = drill.current();
    if (!q) {
      markModulePassed('chords');
      guitarSynth.playUiChime('victory');
      hud.setBoardContent({
        kicker: 'MODULE 3 COMPLETE!',
        headline: '✓ Chord Naming Decoder Mastered',
        body: 'You can now decode and build Major, Minor, Sus, 7th, add9 vs 9, Half-Dim, and Slash chords!',
        statusLine: 'Studio Tally updated: Chord Decoder PASSED',
        statusTone: 'good',
      });
      hud.setActionButtons([
        { label: '↻ Quiz Again', onClick: () => start('quiz') },
        { label: '📖 Learn Mode', onClick: () => setMode('learn') },
      ]);
      return;
    }

    const built = buildChordFromSlots(slots);
    harmonicRig.syncTowerSlots(slots, built);
    highlightChordOnNeck(built);

    hud.setBoardContent({
      kicker: `MODULE 3 QUIZ • Cleared ${drill.clearedCount}/${drill.totalUnique}`,
      headline: `Build This Chord:  ${q.targetSymbol}`,
      body: `Flip the tiers on the 3D Chord Stacking Tower to build ${q.targetSymbol} (Currently: ${built.symbol} = ${built.formulaDegrees}), then press Check Chord!`,
      highlightNote: 'Notice how every change updates the live Chord Nameplate on the tower.',
      statusLine: statusLine || `Target: ${q.targetSymbol} | Current Tower: ${built.symbol}`,
      statusTone,
    });

    hud.setActionButtons([
      {
        label: '✓ Check Chord',
        accent: '#14532d',
        onClick: () => checkQuizAnswer(),
      },
      {
        label: '🔊 Hear Current',
        onClick: () => guitarSynth.strumChord(built.voicingMidis),
      },
      {
        label: '↺ Reset Tower',
        onClick: () => {
          slots = { rootPc: q.slots.rootPc, third: 'M3', fifth: 'P5', seventh: 'none', extension: 'none', bassMode: 'root' };
          renderQuizQuestion('Tower reset to Major triad.', 'neutral');
        },
      },
    ]);
  }

  function checkQuizAnswer() {
    const q = drill?.current();
    if (!q) return;
    const built = buildChordFromSlots(slots);
    const isMatch = built.symbol === q.targetSymbol;
    if (isMatch) {
      guitarSynth.strumChord(built.voicingMidis);
      const res = drill.submitAnswer(true);
      guitarSynth.playUiChime('correct');
      const msg = res.wasHinted
        ? `✓ Built ${q.targetSymbol}! (Hint used — we'll revisit this unaided later)`
        : `✓ Nailed it! ${q.targetSymbol} = ${built.formulaDegrees}.`;
      // Reset slots gently for next question
      const nextQ = drill.current();
      if (nextQ) {
        slots = { rootPc: nextQ.slots.rootPc, third: 'M3', fifth: 'P5', seventh: 'none', extension: 'none', bassMode: 'root' };
      }
      renderQuizQuestion(msg, 'good');
    } else {
      guitarSynth.playUiChime('wrong');
      renderQuizQuestion(`✗ Your tower currently makes ${built.symbol} (${built.formulaDegrees}), not ${q.targetSymbol}.`, 'bad');
    }
  }

  function start(nextMode = 'learn') {
    active = true;
    setMode(nextMode);
  }

  function setMode(nextMode) {
    mode = nextMode === 'quiz' ? 'quiz' : 'learn';
    hud.setLearnQuizMode(mode);
    onSetPosters?.(mode === 'learn');
    if (mode === 'learn') {
      renderLearn(true);
    } else {
      drill = createDrillQueue(QUIZ_TARGETS);
      const first = drill.current();
      if (first) {
        slots = { rootPc: first.slots.rootPc, third: 'M3', fifth: 'P5', seventh: 'none', extension: 'none', bassMode: 'root' };
      }
      renderQuizQuestion();
    }
  }

  function stop() {
    active = false;
    fretboard.clearOverlays();
    guitarSynth.stopPlayback();
  }

  function repeat() {
    if (!active) return;
    const built = buildChordFromSlots(slots);
    guitarSynth.strumChord(built.voicingMidis);
  }

  function hint() {
    if (!active) return;
    guitarSynth.playUiChime('hint');
    if (mode === 'learn') {
      repeat();
      return;
    }
    const q = drill?.current();
    if (!q) return;
    drill.markHintUsed();
    renderQuizQuestion(`💡 Hint: ${q.hint}`, 'hint');
  }

  function onTowerSlotClick(slot, val) {
    if (!active) return;
    slots = { ...slots, [slot]: val };
    activePresetId = null;
    customTip = '';
    const built = buildChordFromSlots(slots);
    guitarSynth.strumChord(built.voicingMidis);
    if (mode === 'learn') {
      renderLearn(false);
    } else {
      const q = drill?.current();
      if (q && built.symbol === q.targetSymbol) {
        renderQuizQuestion(`✓ Looks like ${q.targetSymbol}! Tap "✓ Check Chord" to submit!`, 'good');
      } else {
        renderQuizQuestion('', 'neutral');
      }
    }
  }

  function onFretClick(node) {
    if (!active) return;
    guitarSynth.pluckNote(node.midi);
  }

  return {
    id: 'chords',
    start,
    stop,
    setMode,
    repeat,
    hint,
    onFretClick,
    onClockNoteClick: () => {},
    onTowerSlotClick,
  };
}
