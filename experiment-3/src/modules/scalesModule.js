import {
  GUITAR_TUNING,
  SCALES,
  getFretMidi,
  getFretPc,
  getScaleById,
  getScaleNoteMap,
  mod12,
  noteName,
} from '../theory/musicTheory.js';
import { guitarSynth } from '../audio/guitarSynth.js';
import { markModulePassed } from '../state/progress.js';
import { createDrillQueue } from './moduleTypes.js';

const QUIZ_POOL = SCALES.map((s, idx) => ({
  scaleId: s.id,
  rootPc: [0, 9, 7, 9, 4, 2, 7, 9][idx % 8],
}));

export function createScalesModule({ hud, fretboard, harmonicRig, onSetPosters }) {
  let active = false;
  let mode = 'learn';
  let selectedScaleId = 'minor_pent';
  let rootPc = 9; // A
  let displayMode = 'box'; // 'box' | 'full' | 'steps'
  let earOnly = false;
  let drill = null;

  function getRootLowEFret(pc) {
    const f = mod12(pc - 4); // Low E is pc 4
    return f === 0 ? 0 : f <= 8 ? f : f;
  }

  function renderScaleOnNeck(scale, rPc, showLabels = true, highlightChar = true) {
    fretboard.clearOverlays();
    fretboard.setBStringShiftHighlight(false);
    const noteMap = getScaleNoteMap(scale, rPc);
    const highlights = [];

    if (displayMode === 'steps') {
      // Single-string display on Low E (if root near open) or A string
      const sIdx = 0;
      const baseFret = 0;
      const startMidi = GUITAR_TUNING[sIdx];
      // Show 1 octave starting at root on Low E? Wait: if rootFret > 0, frets up to 12 might wrap;
      // use A string or shift root to fret 0..2, OR show from open-to-12 highlighting steps starting at first root!
      let startFret = mod12(rPc - mod12(startMidi));
      if (startFret > 3) startFret = 0; // fallback: show scale starting from open string pc? No, keep accurate root!
      // Find lowest string where root is at fret 0..3 so full 12-fret octave fits!
      let chosenString = 0;
      let chosenStartFret = mod12(rPc - mod12(GUITAR_TUNING[0]));
      for (let s = 0; s <= 2; s++) {
        const rf = mod12(rPc - mod12(GUITAR_TUNING[s]));
        if (rf <= 3) {
          chosenString = s;
          chosenStartFret = rf;
          break;
        }
      }
      // If root fret > 0, e.g. G (fret 3 -> octave at 15), if > 0 then 12-fret neck stops at 12.
      // Best solution: if chosenStartFret > 0, shift up 1 string!Wait: E(4):0..12, A(9):0..12, D(2):0..12, G(7):0..12, B(11):0..12.
      // If we want EVERY key to fit 0..12, find string where root is fret 0..0? No, for C (pc=0), A string fret 3 -> fret 15. Wait: on G string C is fret 5, on B string C is fret 1!
      for (let s = 0; s < 5; s++) {
        const rf = mod12(rPc - mod12(GUITAR_TUNING[s]));
        if (rf === 0) {
          chosenString = s;
          chosenStartFret = 0;
          break;
        }
      }
      const scaleFrets = [...scale.intervals, 12]
        .map((semi) => chosenStartFret + semi)
        .filter((f) => f <= 12);

      const stepArches = [];
      for (let i = 0; i < scaleFrets.length; i++) {
        const f = scaleFrets[i];
        const semi = scale.intervals[i] ?? 12;
        const pc = mod12(rPc + semi);
        const info = noteMap.get(pc) || { deg: '1', role: 'root' };
        const isChar = highlightChar && semi === scale.characterSemitone;
        highlights.push({
          stringIdx: chosenString,
          fret: f,
          label: showLabels ? info.deg : (semi === 0 ? 'R' : '•'),
          role: isChar ? 'character' : info.role,
          pulse: isChar,
        });
        if (i < scaleFrets.length - 1) {
          const diff = scaleFrets[i + 1] - f;
          stepArches.push({
            fromFret: f,
            toFret: scaleFrets[i + 1],
            label: diff === 1 ? 'H' : diff === 2 ? 'W' : 'm3',
          });
        }
      }
      fretboard.showStepArches(chosenString, stepArches);
      fretboard.setHighlights(highlights, { showUnlit: true });
    } else if (displayMode === 'box') {
      let anchorFret = mod12(rPc - 4); // Low E fret
      if (anchorFret <= 1 && scale.boxRelative.some((row) => row.some((x) => x < 0))) {
        anchorFret += 12;
      }
      if (anchorFret > 9) anchorFret = Math.max(2, anchorFret - 12);

      // Compute playable box frets around anchorFret (or fallback to full if out of 0..12)
      let anyOut = false;
      const boxHits = [];
      for (let s = 0; s < 6; s++) {
        for (const rel of scale.boxRelative[s]) {
          const f = anchorFret + rel;
          if (f < 0 || f > 12) {
            anyOut = true;
          } else {
            const pc = getFretPc(s, f);
            const info = noteMap.get(pc) || { deg: '•', semitone: mod12(pc - rPc), role: 'neutral' };
            const isChar = highlightChar && info.semitone === scale.characterSemitone;
            boxHits.push({
              stringIdx: s,
              fret: f,
              label: showLabels ? info.deg : (info.semitone === 0 ? 'R' : '•'),
              role: isChar ? 'character' : info.role,
              pulse: isChar,
            });
          }
        }
      }
      if (anyOut && boxHits.length < 8) {
        // Fallback to full neck if box clipped
        for (let s = 0; s < 6; s++) {
          for (let f = 0; f <= 12; f++) {
            const pc = getFretPc(s, f);
            const info = noteMap.get(pc);
            if (!info) continue;
            const isChar = highlightChar && info.semitone === scale.characterSemitone;
            highlights.push({
              stringIdx: s,
              fret: f,
              label: showLabels ? info.deg : (info.semitone === 0 ? 'R' : '•'),
              role: isChar ? 'character' : info.role,
              pulse: isChar,
            });
          }
        }
      } else {
        highlights.push(...boxHits);
      }
      fretboard.setHighlights(highlights, { showUnlit: true });
    } else {
      for (let s = 0; s < 6; s++) {
        for (let f = 0; f <= 12; f++) {
          const pc = getFretPc(s, f);
          const info = noteMap.get(pc);
          if (!info) continue;
          const isChar = highlightChar && info.semitone === scale.characterSemitone;
          highlights.push({
            stringIdx: s,
            fret: f,
            label: showLabels ? info.deg : (info.semitone === 0 ? 'R' : '•'),
            role: isChar ? 'character' : info.role,
            pulse: isChar,
          });
        }
      }
      fretboard.setHighlights(highlights, { showUnlit: true });
    }

    const clockMap = new Map();
    for (const [pc, info] of noteMap.entries()) {
      clockMap.set(pc, highlightChar && info.semitone === scale.characterSemitone ? 'character' : info.role);
    }
    const poly = scale.intervals.map((semi) => mod12(rPc + semi));
    harmonicRig.setClockHighlights(clockMap, {
      polygonPcs: poly,
      centerTitle: showLabels ? `${noteName(rPc)} ${scale.name.split(' ')[0]}` : 'Scale Quiz',
      centerSub: showLabels ? scale.characterLabel : 'Listen + Inspect',
    });
  }

  function playCurrentScaleAudio(scale, rPc) {
    const baseRoot = 48 + (rPc >= 8 ? rPc - 12 : rPc); // G#2 .. G3
    const midis = [...scale.intervals.map((s) => baseRoot + s), baseRoot + 12];
    guitarSynth.playScale(midis, { droneMidi: baseRoot - 12, tempoMs: 280 });
  }

  function renderLearn(shouldPlay = false) {
    harmonicRig.setMode('clock');
    const scale = getScaleById(selectedScaleId);
    renderScaleOnNeck(scale, rootPc, true, true);
    if (shouldPlay) playCurrentScaleAudio(scale, rootPc);

    hud.setBoardContent({
      kicker: `MODULE 4 • SCALE EXPLORER (${noteName(rootPc)} ${scale.name})`,
      headline: `${scale.name}  •  ${scale.degrees.join(' - ')}`,
      body: `1-Note Trick: ${scale.oneNoteTrick}`,
      highlightNote: `Mood: ${scale.mood}  |  Steps: ${scale.stepsStr}`,
      statusLine: `Pulsing Magenta = Signature Note (${scale.characterLabel}) | Tap Clock to change Root`,
      statusTone: 'neutral',
    });

    const buttons = SCALES.map((s) => ({
      label: s.name.replace(' Mode', '').replace(' Scale', ''),
      active: s.id === selectedScaleId,
      onClick: () => {
        selectedScaleId = s.id;
        renderLearn(true);
      },
    }));
    buttons.push({
      label: displayMode === 'box' ? 'View: Box' : displayMode === 'full' ? 'View: Full' : 'View: W/H Steps',
      accent: '#0f3a4a',
      onClick: () => {
        displayMode = displayMode === 'box' ? 'full' : displayMode === 'full' ? 'steps' : 'box';
        renderLearn(false);
      },
    });
    hud.setActionButtons(buttons);
  }

  function renderQuizQuestion(statusLine = '', statusTone = 'neutral', playAudio = true, revealChar = false) {
    harmonicRig.setMode('clock');
    const q = drill.current();
    if (!q) {
      markModulePassed('scales');
      guitarSynth.playUiChime('victory');
      hud.setBoardContent({
        kicker: 'MODULE 4 COMPLETE!',
        headline: '✓ All 8 Scale Types Mastered',
        body: 'You can now identify Major, Natural Minor, Major & Minor Pentatonic, Blues, Dorian, Mixolydian, and Harmonic Minor by sound & pattern!',
        statusLine: 'Studio Tally updated: Scale Explorer PASSED',
        statusTone: 'good',
      });
      hud.setActionButtons([
        { label: '↻ Quiz Again', onClick: () => start('quiz') },
        { label: '📖 Learn Mode', onClick: () => setMode('learn') },
      ]);
      return;
    }

    const scale = getScaleById(q.scaleId);
    if (playAudio) playCurrentScaleAudio(scale, q.rootPc);

    if (earOnly) {
      fretboard.clearOverlays();
      fretboard.setHighlights([], { showUnlit: true });
      harmonicRig.setClockHighlights(new Map([[q.rootPc, 'root']]), {
        centerTitle: 'Ear Mode',
        centerSub: `Root: ${noteName(q.rootPc)}`,
      });
    } else {
      renderScaleOnNeck(scale, q.rootPc, false, revealChar);
    }

    hud.setBoardContent({
      kicker: `MODULE 4 QUIZ • Cleared ${drill.clearedCount}/${drill.totalUnique}`,
      headline: `Identify This Scale (Root = ${noteName(q.rootPc)})`,
      body: 'Listen to the scale over its Root drone and examine the pattern on the fretboard. Which scale type is it?',
      highlightNote: 'Focus on the 3rd (happy vs sad) and the signature color note (b5, nat 6, b7, or nat 7)!',
      statusLine: statusLine || 'Pick the matching scale below',
      statusTone,
    });

    const buttons = SCALES.map((s) => ({
      label: s.name.replace(' Mode', '').replace(' Scale', ''),
      onClick: () => handleAnswer(s.id),
    }));
    buttons.push({
      label: earOnly ? '👁 Show Neck' : '👂 Ear-Only',
      active: earOnly,
      onClick: () => {
        earOnly = !earOnly;
        renderQuizQuestion(statusLine, statusTone, false, revealChar);
      },
    });
    hud.setActionButtons(buttons);
  }

  function handleAnswer(scaleId) {
    const q = drill?.current();
    if (!q) return;
    const guessed = getScaleById(scaleId);
    const target = getScaleById(q.scaleId);
    if (scaleId === q.scaleId) {
      const res = drill.submitAnswer(true);
      guitarSynth.playUiChime('correct');
      const msg = res.wasHinted
        ? `✓ ${target.name}! (Hint used — we'll revisit this unaided later)`
        : `✓ Correct! ${target.name} (${target.characterLabel}).`;
      renderQuizQuestion(msg, 'good', true, false);
    } else {
      guitarSynth.playUiChime('wrong');
      renderQuizQuestion(`✗ Not ${guessed.name} — listen for its signature note or press 💡 Trick!`, 'bad', false, false);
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
      drill = createDrillQueue(QUIZ_POOL);
      renderQuizQuestion('', 'neutral', true, false);
    }
  }

  function stop() {
    active = false;
    fretboard.clearOverlays();
    guitarSynth.stopPlayback();
  }

  function repeat() {
    if (!active) return;
    if (mode === 'learn') playCurrentScaleAudio(getScaleById(selectedScaleId), rootPc);
    else if (drill?.current()) {
      const q = drill.current();
      playCurrentScaleAudio(getScaleById(q.scaleId), q.rootPc);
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
    const scale = getScaleById(q.scaleId);
    renderQuizQuestion(`💡 Hint (${scale.family}): Look/listen for "${scale.characterLabel}"!`, 'hint', false, true);
  }

  function onFretClick(node) {
    if (!active) return;
    guitarSynth.pluckNote(node.midi);
  }

  function onClockNoteClick(pc) {
    if (!active) return;
    if (mode === 'learn') {
      rootPc = mod12(pc);
      renderLearn(true);
    } else {
      guitarSynth.pluckNote(48 + mod12(pc));
    }
  }

  return {
    id: 'scales',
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
