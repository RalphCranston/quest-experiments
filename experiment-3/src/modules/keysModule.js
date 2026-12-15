import {
  PRACTICE_KEYS,
  PROGRESSIONS,
  getDiatonicChordsForKey,
  getFretPc,
  getScaleById,
  getScaleNoteMap,
  noteName,
} from '../theory/musicTheory.js';
import { MNEMONIC_RULES } from '../theory/mnemonics.js';
import { guitarSynth } from '../audio/guitarSynth.js';
import { markModulePassed } from '../state/progress.js';
import { createDrillQueue } from './moduleTypes.js';

const QUIZ_POOL = [
  { keyRoot: 7, degreeIdx: 1, prompt: 'In the Key of G Major, what quality is the ii chord (A)?', answer: 'Minor' },
  { keyRoot: 0, degreeIdx: 4, prompt: 'In the Key of C Major, which chord is the ONLY Dominant 7th (V7)?', answer: 'G7' },
  { keyRoot: 2, degreeIdx: 3, prompt: 'In the Key of D Major, what quality is the IV chord (G)?', answer: 'Major' },
  { keyRoot: 0, degreeIdx: 5, prompt: 'In the Key of C Major, what is the vi (relative minor) chord?', answer: 'Am' },
  { keyRoot: 9, degreeIdx: 6, prompt: 'In any Major key, what quality is the vii° chord?', answer: 'Diminished' },
  { keyRoot: 7, degreeIdx: 4, prompt: 'In the Key of G Major, which chord pulls strongly back home (V)?', answer: 'D / D7' },
];

export function createKeysModule({ hud, fretboard, harmonicRig, onSetPosters }) {
  let active = false;
  let mode = 'learn';
  let keyIdx = 0; // C Major
  let useSevenths = false;
  let selectedDegreeIdx = 0;
  let activeProgId = null;
  let progTimers = [];
  let drill = null;

  function clearProgTimers() {
    for (const id of progTimers) clearTimeout(id);
    progTimers = [];
  }

  function showChordInsideKey(keyObj, chord, maskChord = false) {
    const majorScale = getScaleById('major');
    const scaleMap = getScaleNoteMap(majorScale, keyObj.rootPc);
    const highlights = [];

    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 12; f++) {
        const pc = getFretPc(s, f);
        if (chord.roleByPc.has(pc)) {
          const role = chord.roleByPc.get(pc);
          highlights.push({
            stringIdx: s,
            fret: f,
            label: maskChord ? (role === 'root' ? '?' : '•') : noteName(pc, keyObj.preferFlat),
            role,
            pulse: role === 'root',
          });
        } else if (scaleMap.has(pc)) {
          highlights.push({
            stringIdx: s,
            fret: f,
            label: maskChord ? '•' : noteName(pc, keyObj.preferFlat),
            role: 'neutral',
            dim: true,
          });
        }
      }
    }
    fretboard.clearOverlays();
    fretboard.setBStringShiftHighlight(false);
    fretboard.setHighlights(highlights, { showUnlit: true });

    harmonicRig.setClockHighlights(chord.roleByPc, {
      polygonPcs: chord.pcs,
      centerTitle: maskChord ? 'Key Quiz' : `${chord.roman}: ${chord.symbol}`,
      centerSub: maskChord ? keyObj.label : chord.role,
    });
  }

  function renderLearn(shouldStrum = false) {
    harmonicRig.setMode('clock');
    const keyObj = PRACTICE_KEYS[keyIdx];
    const chords = getDiatonicChordsForKey(keyObj.rootPc, useSevenths);
    const currentChord = chords[selectedDegreeIdx] || chords[0];

    showChordInsideKey(keyObj, currentChord);
    if (shouldStrum) guitarSynth.strumChord(currentChord.voicingMidis);

    const chordStrip = chords.map((c) => `${c.roman}:${c.symbol}`).join('  |  ');

    hud.setBoardContent({
      kicker: `MODULE 5 • KEYS & CHORDS (${keyObj.label})`,
      headline: `${currentChord.roman} = ${currentChord.symbol}  (${currentChord.qualityLabel})`,
      body: MNEMONIC_RULES.diatonicKeys,
      highlightNote: `Chords in ${keyObj.label}: ${chordStrip}`,
      statusLine: `Dim notes = ${keyObj.label} scale | Lit notes = ${currentChord.symbol} (${currentChord.formulaDegrees})`,
      statusTone: 'neutral',
    });

    const buttons = chords.map((c, idx) => ({
      label: `${c.roman} (${c.symbol})`,
      active: idx === selectedDegreeIdx && !activeProgId,
      onClick: () => {
        clearProgTimers();
        activeProgId = null;
        selectedDegreeIdx = idx;
        renderLearn(true);
      },
    }));

    buttons.push({
      label: useSevenths ? 'Mode: 7ths' : 'Mode: Triads',
      accent: '#3b1d5e',
      onClick: () => {
        useSevenths = !useSevenths;
        renderLearn(true);
      },
    });
    buttons.push({
      label: `Key: ${keyObj.label.split(' ')[0]} ↻`,
      accent: '#0f3a4a',
      onClick: () => {
        clearProgTimers();
        keyIdx = (keyIdx + 1) % PRACTICE_KEYS.length;
        renderLearn(true);
      },
    });
    buttons.push({
      label: '▶ I-V-vi-IV',
      active: activeProgId === 'pop',
      accent: '#14532d',
      onClick: () => playProgression(PROGRESSIONS[0]),
    });
    hud.setActionButtons(buttons);
  }

  function playProgression(prog) {
    clearProgTimers();
    activeProgId = prog.id;
    const keyObj = PRACTICE_KEYS[keyIdx];
    const chords = getDiatonicChordsForKey(keyObj.rootPc, useSevenths);

    prog.degrees.forEach((degIdx, step) => {
      const tid = setTimeout(() => {
        if (!active || mode !== 'learn') return;
        selectedDegreeIdx = degIdx;
        const ch = chords[degIdx];
        showChordInsideKey(keyObj, ch);
        guitarSynth.strumChord(ch.voicingMidis, { duration: 1.4 });
        hud.setBoardContent({
          kicker: `PROGRESSION IN ${keyObj.label}: ${prog.name}`,
          headline: `Now Playing: ${ch.roman}  ->  ${ch.symbol}`,
          body: prog.vibe,
          highlightNote: 'Watch every chord stay 100% inside the parent scale notes on the neck!',
          statusLine: `Step ${step + 1}/${prog.degrees.length}: ${ch.symbol} (${ch.formulaDegrees})`,
          statusTone: 'good',
        });
      }, step * 1150);
      progTimers.push(tid);
    });
  }

  function renderQuizQuestion(statusLine = '', statusTone = 'neutral') {
    harmonicRig.setMode('clock');
    const q = drill.current();
    if (!q) {
      markModulePassed('keys');
      guitarSynth.playUiChime('victory');
      hud.setBoardContent({
        kicker: 'MODULE 5 COMPLETE!',
        headline: '✓ Keys & Diatonic Chords Mastered',
        body: 'You now understand how notes, intervals, chords, and scales lock together into a musical key!',
        statusLine: 'Studio Tally updated: Keys & Chords PASSED',
        statusTone: 'good',
      });
      hud.setActionButtons([
        { label: '↻ Quiz Again', onClick: () => start('quiz') },
        { label: '📖 Learn Mode', onClick: () => setMode('learn') },
      ]);
      return;
    }

    const keyObj = PRACTICE_KEYS.find((k) => k.rootPc === q.keyRoot) || PRACTICE_KEYS[0];
    const chords = getDiatonicChordsForKey(q.keyRoot, true);
    const targetChord = chords[q.degreeIdx];
    showChordInsideKey(keyObj, targetChord, true);
    guitarSynth.strumChord(targetChord.voicingMidis);

    const choices =
      q.answer === 'Minor' || q.answer === 'Major' || q.answer === 'Diminished'
        ? ['Major', 'Minor', 'Diminished', 'Augmented']
        : q.answer === 'G7'
          ? ['Cmaj7', 'Dm7', 'G7', 'Am7']
          : q.answer === 'Am'
            ? ['C', 'F', 'G', 'Am']
            : ['Am', 'C', 'D / D7', 'F#m'];

    hud.setBoardContent({
      kicker: `MODULE 5 QUIZ • Cleared ${drill.clearedCount}/${drill.totalUnique}`,
      headline: q.prompt,
      body: 'Use the I - ii - iii - IV - V - vi - vii° Major-key pattern and inspect the glowing chord tones on the neck.',
      highlightNote: 'Pattern: I (Maj), ii (min), iii (min), IV (Maj), V (Maj/7), vi (min), vii° (dim).',
      statusLine: statusLine || 'Pick the matching answer below',
      statusTone,
    });

    hud.setActionButtons(
      choices.map((c) => ({
        label: c,
        onClick: () => handleAnswer(c),
      }))
    );
  }

  function handleAnswer(choice) {
    const q = drill?.current();
    if (!q) return;
    if (choice === q.answer) {
      const res = drill.submitAnswer(true);
      guitarSynth.playUiChime('correct');
      const msg = res.wasHinted
        ? `✓ ${q.answer}! (Hint used — we'll revisit this unaided later)`
        : `✓ Correct! ${q.answer} fits the I-ii-iii-IV-V-vi-vii° key pattern.`;
      renderQuizQuestion(msg, 'good');
    } else {
      guitarSynth.playUiChime('wrong');
      renderQuizQuestion(`✗ Not ${choice} — check Major-key chord order: I-ii-iii-IV-V-vi-vii°!`, 'bad');
    }
  }

  function start(nextMode = 'learn') {
    active = true;
    setMode(nextMode);
  }

  function setMode(nextMode) {
    clearProgTimers();
    activeProgId = null;
    mode = nextMode === 'quiz' ? 'quiz' : 'learn';
    hud.setLearnQuizMode(mode);
    onSetPosters?.(mode === 'learn');
    if (mode === 'learn') renderLearn(true);
    else {
      drill = createDrillQueue(QUIZ_POOL);
      renderQuizQuestion();
    }
  }

  function stop() {
    active = false;
    clearProgTimers();
    fretboard.clearOverlays();
    guitarSynth.stopPlayback();
  }

  function repeat() {
    if (!active) return;
    if (mode === 'learn') {
      const keyObj = PRACTICE_KEYS[keyIdx];
      const chords = getDiatonicChordsForKey(keyObj.rootPc, useSevenths);
      guitarSynth.strumChord(chords[selectedDegreeIdx].voicingMidis);
    } else if (drill?.current()) {
      const q = drill.current();
      const chords = getDiatonicChordsForKey(q.keyRoot, true);
      guitarSynth.strumChord(chords[q.degreeIdx].voicingMidis);
    }
  }

  function hint() {
    if (!active) return;
    guitarSynth.playUiChime('hint');
    if (mode === 'learn') {
      playProgression(PROGRESSIONS[1]);
      return;
    }
    const q = drill?.current();
    if (!q) return;
    drill.markHintUsed();
    renderQuizQuestion(
      '💡 Hint: Major key order is ALWAYS I (Maj7) - ii (m7) - iii (m7) - IV (Maj7) - V (7) - vi (m7) - vii° (m7b5)!',
      'hint'
    );
  }

  function onFretClick(node) {
    if (!active) return;
    guitarSynth.pluckNote(node.midi);
  }

  function onClockNoteClick(pc) {
    if (!active) return;
    const matchIdx = PRACTICE_KEYS.findIndex((k) => k.rootPc === pc);
    if (mode === 'learn' && matchIdx >= 0) {
      keyIdx = matchIdx;
      renderLearn(true);
    } else {
      guitarSynth.pluckNote(48 + pc);
    }
  }

  return {
    id: 'keys',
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
