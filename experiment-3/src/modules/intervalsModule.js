import {
  INTERVALS,
  STRING_NAMES,
  getFretMidi,
  getFretPc,
  getIntervalInfo,
  mod12,
  noteName,
} from '../theory/musicTheory.js';
import { guitarSynth } from '../audio/guitarSynth.js';
import { markModulePassed } from '../state/progress.js';
import { createDrillQueue } from './moduleTypes.js';

const COMMON_INTERVALS = [3, 4, 5, 6, 7, 10, 11, 12];

const QUIZ_POOL = [
  { rootString: 0, rootFret: 3, semitones: 7 },  // G -> D (P5 power chord)
  { rootString: 0, rootFret: 5, semitones: 4 },  // A -> C# (M3)
  { rootString: 1, rootFret: 3, semitones: 3 },  // C -> Eb (m3)
  { rootString: 0, rootFret: 3, semitones: 5 },  // G -> C (P4)
  { rootString: 1, rootFret: 5, semitones: 10 }, // D -> C (b7)
  { rootString: 1, rootFret: 3, semitones: 11 }, // C -> B (M7)
  { rootString: 2, rootFret: 5, semitones: 6 },  // G -> Db (b5 Tritone)
  { rootString: 0, rootFret: 5, semitones: 12 }, // A -> A (Octave)
];

function findClosestTargetShape(rootString, rootFret, semitones) {
  const rootMidi = getFretMidi(rootString, rootFret);
  const targetMidi = rootMidi + semitones;
  let best = null;
  for (let s = rootString; s < 6; s++) {
    for (let f = 0; f <= 12; f++) {
      if (getFretMidi(s, f) === targetMidi) {
        const dist = Math.abs(f - rootFret) + (s - rootString) * 0.6;
        if (!best || dist < best.dist) {
          best = { stringIdx: s, fret: f, midi: targetMidi, dist };
        }
      }
    }
  }
  return best || { stringIdx: rootString, fret: Math.min(12, rootFret + semitones), midi: targetMidi };
}

export function createIntervalsModule({ hud, fretboard, harmonicRig, onSetPosters }) {
  let active = false;
  let mode = 'learn';
  let rootAnchor = { stringIdx: 0, fret: 5 }; // A on Low E
  let selectedSemitone = 7; // P5
  let earOnly = false;
  let drill = null;

  function renderLearn() {
    harmonicRig.setMode('clock');
    fretboard.clearOverlays();

    const rootMidi = getFretMidi(rootAnchor.stringIdx, rootAnchor.fret);
    const rootPc = mod12(rootMidi);
    const info = getIntervalInfo(selectedSemitone);

    // Show 1-octave interval footprint around rootAnchor
    const highlights = [
      { stringIdx: rootAnchor.stringIdx, fret: rootAnchor.fret, label: 'R', role: 'root' },
    ];
    for (const semi of COMMON_INTERVALS) {
      const pos = findClosestTargetShape(rootAnchor.stringIdx, rootAnchor.fret, semi);
      const iv = getIntervalInfo(semi);
      highlights.push({
        stringIdx: pos.stringIdx,
        fret: pos.fret,
        label: iv.symbol,
        role: iv.role,
        pulse: semi === selectedSemitone,
      });
    }

    const selPos = findClosestTargetShape(rootAnchor.stringIdx, rootAnchor.fret, selectedSemitone);
    const crossesB = rootAnchor.stringIdx <= 3 && selPos.stringIdx >= 4;
    fretboard.setBStringShiftHighlight(crossesB);
    fretboard.setHighlights(highlights, { showUnlit: true });

    const roleMap = new Map([
      [rootPc, 'root'],
      [mod12(rootPc + selectedSemitone), info.role],
    ]);
    harmonicRig.setClockHighlights(roleMap, {
      polygonPcs: [rootPc, mod12(rootPc + selectedSemitone)],
      centerTitle: `${info.symbol} (${selectedSemitone} st)`,
      centerSub: noteName(rootPc + selectedSemitone),
    });

    hud.setBoardContent({
      kicker: `MODULE 2 • INTERVALS & GUITAR SHAPES (${noteName(rootPc)} Root)`,
      headline: `${info.name} (${info.symbol}) — ${selectedSemitone} frets`,
      body: `${info.guitarShape} Song Hook: "${info.songHook}".`,
      highlightNote: 'Click any Root on the neck to move the shape, or tap an interval below to hear it!',
      statusLine: crossesB ? 'Notice the G->B +1 fret shift on this shape!' : 'Click a fret or interval button below',
      statusTone: 'neutral',
    });

    hud.setActionButtons(
      COMMON_INTERVALS.map((s) => {
        const iv = getIntervalInfo(s);
        return {
          label: `${iv.symbol} (${iv.name.split(' ')[0]})`,
          active: s === selectedSemitone,
          onClick: () => {
            selectedSemitone = s;
            const pos = findClosestTargetShape(rootAnchor.stringIdx, rootAnchor.fret, s);
            guitarSynth.playInterval(rootMidi, pos.midi);
            renderLearn();
          },
        };
      })
    );
  }

  function renderQuizQuestion(statusLine = '', statusTone = 'neutral', playAudio = true) {
    harmonicRig.setMode('clock');
    fretboard.clearOverlays();

    const q = drill.current();
    if (!q) {
      markModulePassed('intervals');
      guitarSynth.playUiChime('victory');
      hud.setBoardContent({
        kicker: 'MODULE 2 COMPLETE!',
        headline: '✓ Intervals & Guitar Shapes Mastered',
        body: 'You can now spot & hear every key guitar interval! Chords and scales are built directly out of these intervals.',
        statusLine: 'Studio Tally updated: Intervals & Shapes PASSED',
        statusTone: 'good',
      });
      hud.setActionButtons([
        { label: '↻ Quiz Again', onClick: () => start('quiz') },
        { label: '📖 Learn Mode', onClick: () => setMode('learn') },
      ]);
      return;
    }

    const rootMidi = getFretMidi(q.rootString, q.rootFret);
    const targetPos = findClosestTargetShape(q.rootString, q.rootFret, q.semitones);
    if (playAudio) guitarSynth.playInterval(rootMidi, targetPos.midi);

    if (earOnly) {
      fretboard.setHighlights(
        [{ stringIdx: q.rootString, fret: q.rootFret, label: 'R', role: 'root' }],
        { showUnlit: true }
      );
      harmonicRig.setClockHighlights(new Map([[mod12(rootMidi), 'root']]), {
        centerTitle: 'Ear Mode',
        centerSub: 'Listen & Match!',
      });
    } else {
      fretboard.setHighlights(
        [
          { stringIdx: q.rootString, fret: q.rootFret, label: 'R', role: 'root' },
          { stringIdx: targetPos.stringIdx, fret: targetPos.fret, label: '?', role: 'character', pulse: true },
        ],
        { showUnlit: true }
      );
      harmonicRig.setClockHighlights(
        new Map([
          [mod12(rootMidi), 'root'],
          [mod12(targetPos.midi), 'character'],
        ]),
        {
          polygonPcs: [mod12(rootMidi), mod12(targetPos.midi)],
          centerTitle: 'Identify',
          centerSub: `${STRING_NAMES[q.rootString]} Root`,
        }
      );
    }

    hud.setBoardContent({
      kicker: `MODULE 2 QUIZ • Cleared ${drill.clearedCount}/${drill.totalUnique}`,
      headline: earOnly ? 'Hear the Interval (Ear-Only Mode)' : 'Identify This Interval Shape & Sound',
      body: 'Listen to Root -> Target -> Harmony. Which interval is the glowing note from the Gold Root?',
      highlightNote: earOnly ? 'Tip: Press 🔊 Play to hear again, or toggle Visual+Ear.' : 'Notice the string/fret distance from the Gold Root!',
      statusLine: statusLine || 'Pick the matching interval below',
      statusTone,
    });

    const buttons = COMMON_INTERVALS.map((s) => {
      const iv = getIntervalInfo(s);
      return {
        label: `${iv.symbol} (${iv.name.split(' ')[0]})`,
        onClick: () => handleAnswer(s),
      };
    });
    buttons.push({
      label: earOnly ? '👁 Show Neck' : '👂 Ear-Only',
      active: earOnly,
      onClick: () => {
        earOnly = !earOnly;
        renderQuizQuestion(statusLine, statusTone, false);
      },
    });
    hud.setActionButtons(buttons);
  }

  function handleAnswer(semitones) {
    const q = drill?.current();
    if (!q) return;
    const iv = getIntervalInfo(semitones);
    if (semitones === q.semitones) {
      const res = drill.submitAnswer(true);
      guitarSynth.playUiChime('correct');
      const pos = findClosestTargetShape(q.rootString, q.rootFret, q.semitones);
      fretboard.spawnBurst(fretboard.getNodeWorldPosition(pos.stringIdx, pos.fret));
      const msg = res.wasHinted
        ? `✓ ${iv.name}! (Hint used — we'll revisit this unaided later)`
        : `✓ Correct! ${iv.name} (${iv.symbol}) — "${iv.songHook}".`;
      renderQuizQuestion(msg, 'good', true);
    } else {
      guitarSynth.playUiChime('wrong');
      renderQuizQuestion(`✗ Not ${iv.name} (${iv.symbol}). Press 🔊 Play or 💡 Trick if needed!`, 'bad', false);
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
    if (mode === 'learn') renderLearn();
    else {
      drill = createDrillQueue(QUIZ_POOL);
      renderQuizQuestion('', 'neutral', true);
    }
  }

  function stop() {
    active = false;
    fretboard.clearOverlays();
    fretboard.setBStringShiftHighlight(false);
    guitarSynth.stopPlayback();
  }

  function repeat() {
    if (!active) return;
    if (mode === 'learn') {
      const rootMidi = getFretMidi(rootAnchor.stringIdx, rootAnchor.fret);
      const pos = findClosestTargetShape(rootAnchor.stringIdx, rootAnchor.fret, selectedSemitone);
      guitarSynth.playInterval(rootMidi, pos.midi);
    } else if (drill?.current()) {
      const q = drill.current();
      const rootMidi = getFretMidi(q.rootString, q.rootFret);
      const pos = findClosestTargetShape(q.rootString, q.rootFret, q.semitones);
      guitarSynth.playInterval(rootMidi, pos.midi);
    }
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
    const iv = getIntervalInfo(q.semitones);
    renderQuizQuestion(`💡 Hint: ${q.semitones} frets apart — sounds like "${iv.songHook}"!`, 'hint', false);
  }

  function onFretClick(node) {
    if (!active) return;
    if (mode === 'learn') {
      const rootMidi = getFretMidi(rootAnchor.stringIdx, rootAnchor.fret);
      const diff = node.midi - rootMidi;
      if (diff >= 1 && diff <= 12) {
        selectedSemitone = diff;
        guitarSynth.playInterval(rootMidi, node.midi);
      } else {
        // Move Root anchor to clicked fret (if on lower 4 strings)
        rootAnchor = { stringIdx: Math.min(3, node.stringIdx), fret: Math.min(7, node.fret) };
        guitarSynth.pluckNote(getFretMidi(rootAnchor.stringIdx, rootAnchor.fret));
      }
      renderLearn();
    } else {
      guitarSynth.pluckNote(node.midi);
    }
  }

  function onClockNoteClick(pc) {
    if (!active) return;
    guitarSynth.pluckNote(48 + mod12(pc));
  }

  return {
    id: 'intervals',
    start,
    stop,
    setMode,
    repeat,
    hint,
    onFretClick,
    onClockNoteClick,
    onTowerSlotClick: () => {},
  };
}
