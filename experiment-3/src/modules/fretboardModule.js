import {
  NATURAL_PCS,
  STRING_NAMES,
  findNotePositions,
  getFretMidi,
  getFretPc,
  mod12,
  noteName,
} from '../theory/musicTheory.js';
import { ANCHOR_FRETS, MNEMONIC_RULES, buildOctaveBeams, getFretMnemonicHint } from '../theory/mnemonics.js';
import { guitarSynth } from '../audio/guitarSynth.js';
import { markModulePassed } from '../state/progress.js';
import { createDrillQueue } from './moduleTypes.js';

const QUIZ_POOL = [
  { type: 'find', stringIdx: 0, fret: 3, targetPc: getFretPc(0, 3) },   // G on Low E
  { type: 'find', stringIdx: 1, fret: 5, targetPc: getFretPc(1, 5) },   // D on A
  { type: 'name', stringIdx: 0, fret: 8, targetPc: getFretPc(0, 8) },   // C on Low E
  { type: 'find', stringIdx: 2, fret: 7, targetPc: getFretPc(2, 7) },   // A on D
  { type: 'name', stringIdx: 3, fret: 5, targetPc: getFretPc(3, 5) },   // C on G
  { type: 'find', stringIdx: 4, fret: 3, targetPc: getFretPc(4, 3) },   // D on B
  { type: 'name', stringIdx: 1, fret: 7, targetPc: getFretPc(1, 7) },   // E on A
  { type: 'find', stringIdx: 5, fret: 5, targetPc: getFretPc(5, 5) },   // A on High e
];

export function createFretboardModule({ hud, fretboard, harmonicRig, onSetPosters }) {
  let active = false;
  let mode = 'learn';
  let learnLayer = '12note'; // '12note' | 'anchors' | 'octaves' | 'full'
  let selectedPc = 0; // C
  let selectedAnchor = { stringIdx: 1, fret: 3 };
  let drill = null;
  let lastClickFret = null;

  function renderLearn() {
    harmonicRig.setMode('clock');
    fretboard.clearOverlays();

    const highlights = [];
    let body = MNEMONIC_RULES.twelveNotes;
    let highlightNote = MNEMONIC_RULES.stringNames;

    if (learnLayer === '12note') {
      // Show natural notes along Low E & A strings so B-C and E-F (1 fret) stand out
      for (let s = 0; s <= 1; s++) {
        for (let f = 0; f <= 12; f++) {
          const pc = getFretPc(s, f);
          const isNatural = NATURAL_PCS.has(pc);
          const isBC_EF = pc === 4 || pc === 5 || pc === 11 || pc === 0;
          highlights.push({
            stringIdx: s,
            fret: f,
            label: noteName(pc),
            role: isBC_EF ? 'character' : isNatural ? 'root' : 'neutral',
            dim: !isNatural,
          });
        }
      }
      fretboard.setBStringShiftHighlight(false);
      fretboard.setHighlights(highlights, { showUnlit: true });
      const roleMap = new Map([[4, 'character'], [5, 'character'], [11, 'character'], [0, 'character']]);
      harmonicRig.setClockHighlights(roleMap, {
        centerTitle: 'B-C & E-F',
        centerSub: 'Only 1 fret apart!',
      });
    } else if (learnLayer === 'anchors') {
      for (let s = 0; s < 6; s++) {
        for (const f of ANCHOR_FRETS) {
          const pc = getFretPc(s, f);
          highlights.push({
            stringIdx: s,
            fret: f,
            label: noteName(pc),
            role: f === 0 || f === 12 ? 'root' : f === 5 ? 'third' : 'fifth',
          });
        }
      }
      fretboard.setBStringShiftHighlight(true);
      fretboard.setHighlights(highlights, { showUnlit: true });
      harmonicRig.setClockHighlights(new Map(), {
        centerTitle: 'Anchors',
        centerSub: 'Frets 0, 3, 5, 7, 12',
      });
      body = MNEMONIC_RULES.anchorFrets;
      highlightNote = 'Click or poke any anchor fret to hear it. Notice High e = Low E!';
    } else if (learnLayer === 'octaves') {
      const positions = findNotePositions(selectedPc, 12);
      for (const p of positions) {
        const isAnchor = p.stringIdx === selectedAnchor.stringIdx && p.fret === selectedAnchor.fret;
        highlights.push({
          stringIdx: p.stringIdx,
          fret: p.fret,
          label: noteName(selectedPc),
          role: isAnchor ? 'root' : 'third',
          pulse: isAnchor,
        });
      }
      const beams = buildOctaveBeams(selectedPc, selectedAnchor.stringIdx, selectedAnchor.fret);
      fretboard.showOctaveBeams(beams);
      fretboard.setBStringShiftHighlight(true);
      fretboard.setHighlights(highlights, { showUnlit: true });
      harmonicRig.setClockHighlights(new Map([[selectedPc, 'root']]), {
        centerTitle: `${noteName(selectedPc)} Octaves`,
        centerSub: `${positions.length} spots across neck`,
      });
      body = MNEMONIC_RULES.octaveShapes;
      highlightNote = MNEMONIC_RULES.bStringShift;
    } else {
      // Full neck note map
      for (let s = 0; s < 6; s++) {
        for (let f = 0; f <= 12; f++) {
          const pc = getFretPc(s, f);
          highlights.push({
            stringIdx: s,
            fret: f,
            label: noteName(pc),
            role: pc === selectedPc ? 'root' : NATURAL_PCS.has(pc) ? 'third' : 'neutral',
            dim: !NATURAL_PCS.has(pc) && pc !== selectedPc,
          });
        }
      }
      fretboard.setBStringShiftHighlight(false);
      fretboard.setHighlights(highlights, { showUnlit: true });
      harmonicRig.setClockHighlights(new Map([[selectedPc, 'root']]), {
        centerTitle: `All ${noteName(selectedPc)}s`,
        centerSub: 'Click any note or clock wedge',
      });
      body = 'Full Fretboard Map (Frets 0-12): Natural notes are lit in Cyan; your selected note is Gold.';
      highlightNote = lastClickFret
        ? `Selected: ${STRING_NAMES[lastClickFret.stringIdx]} Fret ${lastClickFret.fret} = ${noteName(lastClickFret.pc)}`
        : 'Click or poke any fret, or tap a note on the Chromatic Clock!';
    }

    hud.setBoardContent({
      kicker: 'MODULE 1 • FRETBOARD NOTE MAP (LEARN)',
      headline:
        learnLayer === '12note'
          ? 'The 12-Note Rule ("Big Cats Eat Fish")'
          : learnLayer === 'anchors'
            ? 'Anchor Frets: 0, 3, 5, 7, 12'
            : learnLayer === 'octaves'
              ? `Octave Lasers for ${noteName(selectedPc)}`
              : 'Complete Fretboard Map',
      body,
      highlightNote,
      statusLine: `String View: ${fretboard.getStringOrder() === 'tab' ? 'TAB (Low E at bottom)' : 'Player View (Low E at top)'}`,
      statusTone: 'neutral',
    });

    hud.setActionButtons([
      {
        label: '1. 12-Note Rule',
        active: learnLayer === '12note',
        onClick: () => {
          learnLayer = '12note';
          renderLearn();
        },
      },
      {
        label: '2. Anchor Frets',
        active: learnLayer === 'anchors',
        onClick: () => {
          learnLayer = 'anchors';
          renderLearn();
        },
      },
      {
        label: '3. Octave Lasers',
        active: learnLayer === 'octaves',
        onClick: () => {
          learnLayer = 'octaves';
          renderLearn();
        },
      },
      {
        label: '4. Full Neck',
        active: learnLayer === 'full',
        onClick: () => {
          learnLayer = 'full';
          renderLearn();
        },
      },
      {
        label: '⇅ Flip Strings',
        active: fretboard.getStringOrder() === 'player',
        onClick: () => {
          fretboard.setStringOrder(fretboard.getStringOrder() === 'tab' ? 'player' : 'tab');
          renderLearn();
        },
      },
    ]);
  }

  function renderQuizQuestion(statusLine = '', statusTone = 'neutral', { keepHintVisuals = false } = {}) {
    harmonicRig.setMode('clock');
    if (!keepHintVisuals) {
      fretboard.clearOverlays();
      fretboard.setBStringShiftHighlight(false);
    }

    const q = drill.current();
    if (!q) {
      markModulePassed('fretboard');
      guitarSynth.playUiChime('victory');
      fretboard.setHighlights(
        findNotePositions(0, 12).map((p) => ({ stringIdx: p.stringIdx, fret: p.fret, label: 'C', role: 'root', pulse: true })),
        { showUnlit: true }
      );
      hud.setBoardContent({
        kicker: 'MODULE 1 COMPLETE!',
        headline: '✓ Fretboard Note Map Mastered',
        body: 'You cleared all 8 fretboard drills without hints! Switch back to Learn Mode or return to the Studio Menu.',
        statusLine: 'Studio Tally updated: Fretboard Map PASSED',
        statusTone: 'good',
      });
      hud.setActionButtons([
        { label: '↻ Practice Again', onClick: () => start('quiz') },
        { label: '📖 Learn Mode', onClick: () => setMode('learn') },
      ]);
      return;
    }

    const progressStr = `Cleared ${drill.clearedCount}/${drill.totalUnique}`;
    const actionBtns = [];

    if (q.type === 'find') {
      if (!keepHintVisuals) {
        const strRow = [];
        for (let f = 0; f <= 12; f++) {
          strRow.push({ stringIdx: q.stringIdx, fret: f, label: '?', role: 'third', dim: false });
        }
        fretboard.setHighlights(strRow, { showUnlit: true });
      }
      harmonicRig.setClockHighlights(new Map([[q.targetPc, 'root']]), {
        centerTitle: `Find ${noteName(q.targetPc)}`,
        centerSub: `On ${STRING_NAMES[q.stringIdx]}`,
      });
      hud.setBoardContent({
        kicker: `MODULE 1 QUIZ • ${progressStr}`,
        headline: `Find ${noteName(q.targetPc)} on the ${STRING_NAMES[q.stringIdx]} string`,
        body: 'Aim & pinch (or directly poke) the matching fret cell on the highlighted string.',
        highlightNote: 'Remember: Fret 0 = Open, Fret 12 = Octave, and only B-C & E-F have no gap!',
        statusLine: statusLine || 'Click/Poke a fret on the highlighted string',
        statusTone,
      });
    } else {
      if (!keepHintVisuals) {
        fretboard.setHighlights(
          [{ stringIdx: q.stringIdx, fret: q.fret, label: '?', role: 'root', pulse: true }],
          { showUnlit: true }
        );
      }
      harmonicRig.setClockHighlights(new Map(), {
        centerTitle: 'Name Note',
        centerSub: 'Board or Clock',
      });
      hud.setBoardContent({
        kicker: `MODULE 1 QUIZ • ${progressStr}`,
        headline: `Name the glowing note: ${STRING_NAMES[q.stringIdx]} Fret ${q.fret}`,
        body: 'Pick the note name below (or tap the matching wedge on the 12-Note Chromatic Clock).',
        highlightNote: 'Use the nearest anchor fret (0, 5, 7, 12) or trace its octave down to Low E / A.',
        statusLine: statusLine || 'Pick a note button below or tap the Chromatic Clock ->',
        statusTone,
      });

      const rawChoices = [q.targetPc, mod12(q.targetPc + 2), mod12(q.targetPc + 5), mod12(q.targetPc + 7)];
      const rot = (q.fret + q.stringIdx) % 4;
      const choices = [...rawChoices.slice(rot), ...rawChoices.slice(0, rot)];
      for (const pc of choices) {
        actionBtns.push({
          label: noteName(pc),
          onClick: () => onClockNoteClick(pc),
        });
      }
    }

    actionBtns.push({
      label: '⇅ Flip Strings',
      active: fretboard.getStringOrder() === 'player',
      onClick: () => {
        fretboard.setStringOrder(fretboard.getStringOrder() === 'tab' ? 'player' : 'tab');
        renderQuizQuestion(statusLine, statusTone);
      },
    });
    hud.setActionButtons(actionBtns);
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
      renderLearn();
    } else {
      drill = createDrillQueue(QUIZ_POOL);
      renderQuizQuestion();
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
      const m = getFretMidi(selectedAnchor.stringIdx, selectedAnchor.fret);
      guitarSynth.pluckNote(m);
    } else if (drill?.current()) {
      const q = drill.current();
      guitarSynth.pluckNote(getFretMidi(q.stringIdx, q.fret));
    }
  }

  function hint() {
    if (!active) return;
    guitarSynth.playUiChime('hint');
    if (mode === 'learn') {
      learnLayer = 'octaves';
      renderLearn();
      return;
    }
    const q = drill?.current();
    if (!q) return;
    drill.markHintUsed();
    const trick = getFretMnemonicHint(q.stringIdx, q.fret);

    if (q.type === 'find') {
      // Reveal anchor frets on target string
      const hints = ANCHOR_FRETS.map((f) => ({
        stringIdx: q.stringIdx,
        fret: f,
        label: noteName(getFretPc(q.stringIdx, f)),
        role: 'fifth',
      }));
      fretboard.setHighlights(hints, { showUnlit: true });
    } else {
      const beams = buildOctaveBeams(q.targetPc, q.stringIdx, q.fret).slice(0, 2);
      fretboard.showOctaveBeams(beams);
      fretboard.setBStringShiftHighlight(true);
    }
    renderQuizQuestion(`💡 Hint: ${trick}`, 'hint', { keepHintVisuals: true });
  }

  function onFretClick(node) {
    if (!active) return;
    guitarSynth.pluckNote(node.midi);
    lastClickFret = node;

    if (mode === 'learn') {
      selectedPc = node.pc;
      selectedAnchor = { stringIdx: node.stringIdx, fret: node.fret };
      renderLearn();
      return;
    }

    const q = drill?.current();
    if (!q) return;
    if (q.type !== 'find') {
      renderQuizQuestion('Pick the note name on the Studio Board buttons or Chromatic Clock!', 'hint', { keepHintVisuals: true });
      return;
    }
    const isCorrect = node.stringIdx === q.stringIdx && node.pc === q.targetPc;
    if (isCorrect) {
      const res = drill.submitAnswer(true);
      guitarSynth.playUiChime('correct');
      fretboard.spawnBurst(fretboard.getNodeWorldPosition(node.stringIdx, node.fret));
      const msg = res.wasHinted
        ? `✓ ${noteName(node.pc)}! (Hint used — we'll revisit this unaided later)`
        : `✓ Correct! ${STRING_NAMES[node.stringIdx]} Fret ${node.fret} is ${noteName(node.pc)}.`;
      renderQuizQuestion(msg, 'good');
    } else {
      guitarSynth.playUiChime('wrong');
      const clickedName = noteName(node.pc);
      renderQuizQuestion(
        `✗ That's ${clickedName} on ${STRING_NAMES[node.stringIdx]}. Try ${noteName(q.targetPc)} on ${STRING_NAMES[q.stringIdx]}!`,
        'bad'
      );
    }
  }

  function onClockNoteClick(pc) {
    if (!active) return;
    guitarSynth.pluckNote(48 + mod12(pc));

    if (mode === 'learn') {
      selectedPc = mod12(pc);
      const pos = findNotePositions(selectedPc, 12).find((p) => p.stringIdx <= 1) || { stringIdx: 0, fret: 0 };
      selectedAnchor = { stringIdx: pos.stringIdx, fret: pos.fret };
      if (learnLayer !== 'octaves' && learnLayer !== 'full') learnLayer = 'octaves';
      renderLearn();
      return;
    }

    const q = drill?.current();
    if (!q) return;
    if (q.type !== 'name') {
      renderQuizQuestion(`Click or poke ${noteName(q.targetPc)} on the ${STRING_NAMES[q.stringIdx]} string below!`, 'hint', { keepHintVisuals: true });
      return;
    }
    const isCorrect = mod12(pc) === q.targetPc;
    if (isCorrect) {
      const res = drill.submitAnswer(true);
      guitarSynth.playUiChime('correct');
      fretboard.spawnBurst(fretboard.getNodeWorldPosition(q.stringIdx, q.fret));
      const msg = res.wasHinted
        ? `✓ ${noteName(pc)}! (Hint used — we'll revisit this unaided later)`
        : `✓ Correct! ${STRING_NAMES[q.stringIdx]} Fret ${q.fret} = ${noteName(pc)}.`;
      renderQuizQuestion(msg, 'good');
    } else {
      guitarSynth.playUiChime('wrong');
      renderQuizQuestion(`✗ Not ${noteName(pc)} — count from Fret 0, 5, 7, or 12!`, 'bad');
    }
  }

  return {
    id: 'fretboard',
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
