import {
  buildChordFromSlots,
  getFretMidi,
  getFretPc,
  getIntervalInfo,
  getScaleById,
  getScaleNoteMap,
  mod12,
  noteName,
} from '../theory/musicTheory.js';
import { buildOctaveBeams } from '../theory/mnemonics.js';
import { guitarSynth } from '../audio/guitarSynth.js';
import { askGeminiTutor, createVoiceRecognizer, findCompactVoicing } from '../ai/geminiTutor.js';

const SAMPLE_QUESTIONS = [
  { label: 'Gdim chord', q: 'Can you show me a Gdim guitar chord?' },
  { label: 'F#m7b5 chord', q: 'Show me an F#m7b5 guitar chord' },
  { label: 'D Dorian', q: 'Show me the D Dorian scale' },
  { label: 'Cadd9 vs C9', q: 'Why is Cadd9 different from C9?' },
  { label: 'D/F# slash', q: 'Show me a D/F# slash chord' },
  { label: 'E Blues', q: 'Show me the E Blues scale' },
];

export function createGeminiModule({ hud, fretboard, harmonicRig, onSetPosters }) {
  let active = false;
  let lastResult = null;
  let lastQuestion = '';
  let lastPlayFn = null;
  let isAsking = false;

  const voice = createVoiceRecognizer({
    onStart() {
      renderStatus('🎙 Listening… speak your guitar question now!', 'hint');
    },
    onInterim(text) {
      renderStatus(`🎙 Hearing: "${text}"`, 'hint');
    },
    onFinal(text) {
      submitQuestion(text);
    },
    onError(err) {
      renderStatus(`Mic note: ${err}`, 'bad');
    },
    onEnd() {
      refreshButtons();
    },
  });

  function renderStatus(statusLine, statusTone = 'neutral') {
    if (lastResult) {
      renderResultBoard(lastResult, lastQuestion, statusLine, statusTone);
    } else {
      hud.setBoardContent({
        kicker: '✨ ASK GEMINI • AI GUITAR THEORY TUTOR',
        headline: 'Ask Anything About Chords, Scales, or Notes',
        body: 'Ask a question like "Can you show me a Gdim guitar chord?" using your voice, the top-left Ask box, or a quick prompt below.',
        highlightNote: 'Every answer lights up the 3D Fretboard, Chord Tower / Clock, and plays the real guitar sound!',
        statusLine,
        statusTone,
      });
    }
  }

  function applyVisualAction(res) {
    const act = res.action || { type: 'info' };
    fretboard.clearOverlays();
    fretboard.setBStringShiftHighlight(false);

    if (act.type === 'chord') {
      const slots = {
        rootPc: mod12(act.chordSlots?.rootPc ?? act.rootPc ?? 0),
        third: act.chordSlots?.third || 'M3',
        fifth: act.chordSlots?.fifth || 'P5',
        seventh: act.chordSlots?.seventh || 'none',
        extension: act.chordSlots?.extension || 'none',
        bassMode: act.chordSlots?.bassMode || 'root',
      };
      const built = buildChordFromSlots(slots);
      harmonicRig.setMode('tower');
      harmonicRig.syncTowerSlots(slots, built);

      let voicing = Array.isArray(act.voicing)
        ? act.voicing.filter((v) => v && v.stringIdx >= 0 && v.stringIdx <= 5 && v.fret >= 0 && v.fret <= 12)
        : [];
      if (voicing.length < 3) {
        voicing = findCompactVoicing(built);
      }
      const voicingSet = new Set(voicing.map((v) => `${v.stringIdx}:${v.fret}`));

      const highlights = [];
      for (let s = 0; s < 6; s++) {
        for (let f = 0; f <= 12; f++) {
          const pc = getFretPc(s, f);
          if (!built.roleByPc.has(pc)) continue;
          const isGrip = voicingSet.has(`${s}:${f}`);
          highlights.push({
            stringIdx: s,
            fret: f,
            label: noteName(pc),
            role: built.roleByPc.get(pc),
            dim: !isGrip,
            pulse: isGrip,
          });
        }
      }
      fretboard.setHighlights(highlights, { showUnlit: true });

      const midis = voicing.length
        ? voicing.map((v) => getFretMidi(v.stringIdx, v.fret))
        : built.voicingMidis;
      lastPlayFn = () => guitarSynth.strumChord(midis);
      lastPlayFn();
    } else if (act.type === 'scale') {
      const rootPc = mod12(act.rootPc ?? 9);
      const scale = getScaleById(act.scaleId || 'minor_pent');
      const noteMap = getScaleNoteMap(scale, rootPc);

      harmonicRig.setMode('clock');
      const highlights = [];
      for (let s = 0; s < 6; s++) {
        for (let f = 0; f <= 12; f++) {
          const pc = getFretPc(s, f);
          const info = noteMap.get(pc);
          if (!info) continue;
          const isChar = info.semitone === scale.characterSemitone;
          highlights.push({
            stringIdx: s,
            fret: f,
            label: info.deg,
            role: isChar ? 'character' : info.role,
            pulse: isChar,
          });
        }
      }
      fretboard.setHighlights(highlights, { showUnlit: true });

      const clockMap = new Map();
      for (const [pc, info] of noteMap.entries()) {
        clockMap.set(pc, info.semitone === scale.characterSemitone ? 'character' : info.role);
      }
      harmonicRig.setClockHighlights(clockMap, {
        polygonPcs: scale.intervals.map((s) => mod12(rootPc + s)),
        centerTitle: `${noteName(rootPc)} ${scale.name.split(' ')[0]}`,
        centerSub: scale.characterLabel,
      });

      const baseRoot = 48 + (rootPc >= 8 ? rootPc - 12 : rootPc);
      const midis = [...scale.intervals.map((s) => baseRoot + s), baseRoot + 12];
      lastPlayFn = () => guitarSynth.playScale(midis, { droneMidi: baseRoot - 12, tempoMs: 280 });
      lastPlayFn();
    } else if (act.type === 'note') {
      const pc = mod12(act.rootPc ?? 0);
      harmonicRig.setMode('clock');
      const highlights = [];
      for (let s = 0; s < 6; s++) {
        for (let f = 0; f <= 12; f++) {
          if (getFretPc(s, f) === pc) {
            highlights.push({ stringIdx: s, fret: f, label: noteName(pc), role: 'root', pulse: s <= 1 });
          }
        }
      }
      fretboard.setHighlights(highlights, { showUnlit: true });
      fretboard.showOctaveBeams(buildOctaveBeams(pc));
      fretboard.setBStringShiftHighlight(true);
      harmonicRig.setClockHighlights(new Map([[pc, 'root']]), {
        centerTitle: `All ${noteName(pc)}s`,
        centerSub: 'Octave beams lit',
      });
      lastPlayFn = () => guitarSynth.pluckNote(48 + pc);
      lastPlayFn();
    } else if (act.type === 'interval') {
      const rootPc = mod12(act.rootPc ?? 0);
      const semi = Math.max(0, Math.min(12, act.semitones ?? 7));
      const iv = getIntervalInfo(semi);
      const rootFret = mod12(rootPc - 4);
      const rootMidi = getFretMidi(0, rootFret);
      harmonicRig.setMode('clock');
      harmonicRig.setClockHighlights(
        new Map([[rootPc, 'root'], [mod12(rootPc + semi), iv.role]]),
        { polygonPcs: [rootPc, mod12(rootPc + semi)], centerTitle: iv.symbol, centerSub: iv.name }
      );
      lastPlayFn = () => guitarSynth.playInterval(rootMidi, rootMidi + semi);
      lastPlayFn();
    } else {
      lastPlayFn = null;
    }
  }

  function renderResultBoard(res, question, overrideStatus = '', overrideTone = 'good') {
    const sourceBadge =
      res.source === 'gemini'
        ? '✨ Answered live by Gemini'
        : '⚡ Instant Offline Guitar Engine (run local dev or Cloud Run for live Gemini)';
    hud.setBoardContent({
      kicker: `✨ ASK GEMINI • "${(question || '').slice(0, 44)}"`,
      headline: res.headline,
      body: res.explanation,
      highlightNote: res.memoryTrick ? `💡 Trick: ${res.memoryTrick}` : '',
      statusLine: overrideStatus || sourceBadge,
      statusTone: overrideTone,
    });
  }

  function refreshButtons() {
    const btns = [
      {
        label: voice.isListening() ? '⏹ Stop Mic' : '🎙 Speak Question',
        active: voice.isListening(),
        accent: '#3b1d5e',
        onClick: () => toggleVoice(),
      },
      ...SAMPLE_QUESTIONS.map((sq) => ({
        label: sq.label,
        active: lastQuestion === sq.q,
        onClick: () => submitQuestion(sq.q),
      })),
      {
        label: '🔊 Play Demo',
        accent: '#0f3a4a',
        onClick: () => lastPlayFn?.(),
      },
    ];
    hud.setActionButtons(btns);
  }

  async function submitQuestion(text) {
    const q = String(text || '').trim();
    if (!q || isAsking) return;
    isAsking = true;
    lastQuestion = q;
    hud.setBoardContent({
      kicker: '✨ ASK GEMINI • THINKING…',
      headline: `"${q.slice(0, 44)}"`,
      body: 'Mapping notes, chord formula, and playable fretboard voicing…',
      statusLine: 'Querying Gemini Guitar Tutor…',
      statusTone: 'hint',
    });
    refreshButtons();

    const res = await askGeminiTutor(q);
    isAsking = false;
    if (!active) return;

    lastResult = res;
    applyVisualAction(res);
    renderResultBoard(res, q);
    refreshButtons();
    guitarSynth.playUiChime('correct');
  }

  function toggleVoice() {
    if (voice.isListening()) voice.stop();
    else voice.start();
    refreshButtons();
  }

  return {
    id: 'gemini',
    start() {
      active = true;
      hud.setLearnQuizMode('learn');
      onSetPosters?.(true);
      if (lastResult) {
        applyVisualAction(lastResult);
        renderResultBoard(lastResult, lastQuestion);
      } else {
        harmonicRig.setMode('clock');
        fretboard.setHighlights([], { showAllNoteNames: true });
        renderStatus('Tap 🎙 Speak Question, pick a prompt below, or type in the top-left Ask box.', 'neutral');
      }
      refreshButtons();
    },
    stop() {
      active = false;
      voice.stop();
      fretboard.clearOverlays();
      fretboard.setBStringShiftHighlight(false);
      guitarSynth.stopPlayback();
    },
    setMode() {
      // Gemini Tutor stays in interactive Ask mode
      hud.setLearnQuizMode('learn');
    },
    repeat() {
      lastPlayFn?.();
    },
    hint() {
      guitarSynth.playUiChime('hint');
      if (lastResult?.memoryTrick) {
        renderStatus(`💡 ${lastResult.memoryTrick}`, 'hint');
      } else {
        submitQuestion('Can you show me a Gdim guitar chord?');
      }
    },
    submitQuestion,
    toggleVoice,
    onFretClick(node) {
      guitarSynth.pluckNote(node.midi);
    },
    onClockNoteClick(pc) {
      submitQuestion(`Where are all the ${noteName(pc)} notes on the fretboard?`);
    },
    onTowerSlotClick(slot, val) {
      // Allow tweaking the chord shown by Gemini right on the 3D tower!
      if (lastResult?.action?.type === 'chord') {
        const nextSlots = {
          rootPc: mod12(lastResult.action.chordSlots?.rootPc ?? lastResult.action.rootPc ?? 0),
          third: lastResult.action.chordSlots?.third || 'M3',
          fifth: lastResult.action.chordSlots?.fifth || 'P5',
          seventh: lastResult.action.chordSlots?.seventh || 'none',
          extension: lastResult.action.chordSlots?.extension || 'none',
          bassMode: lastResult.action.chordSlots?.bassMode || 'root',
          [slot]: val,
        };
        const built = buildChordFromSlots(nextSlots);
        lastResult = {
          headline: `${built.symbol} (${built.formulaDegrees})`,
          explanation: built.plainEnglish || built.mood,
          memoryTrick: 'Edited live on the 3D Chord Tower!',
          action: { type: 'chord', rootPc: nextSlots.rootPc, chordSlots: nextSlots, voicing: findCompactVoicing(built) },
          source: 'offline',
        };
        applyVisualAction(lastResult);
        renderResultBoard(lastResult, built.symbol);
      }
    },
  };
}
