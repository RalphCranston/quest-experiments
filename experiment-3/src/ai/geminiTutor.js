import {
  SCALES,
  buildChordFromSlots,
  getFretPc,
  getIntervalInfo,
  mod12,
  noteName,
} from '../theory/musicTheory.js';
import { MNEMONIC_RULES } from '../theory/mnemonics.js';

const NOTE_TOKEN_TO_PC = {
  c: 0, 'b#': 0,
  'c#': 1, db: 1,
  d: 2,
  'd#': 3, eb: 3,
  e: 4, fb: 4,
  f: 5, 'e#': 5,
  'f#': 6, gb: 6,
  g: 7,
  'g#': 8, ab: 8,
  a: 9,
  'a#': 10, bb: 10,
  b: 11, cb: 11,
};

const SYSTEM_INSTRUCTION = `You are a concise, encouraging VR guitar music theory tutor inside "Fretboard Theory Studio VR".
Reply ONLY with raw JSON (no markdown fences, no extra text) using this schema:
{
  "transcript": "Optional short summary of what the user asked (required if answering audio)",
  "headline": "Short title under 44 chars, e.g. Gdim (G Diminished)",
  "explanation": "1-2 clear sentences explaining how it is built and why it is named that way.",
  "memoryTrick": "1 short practical guitar memory shortcut.",
  "action": {
    "type": "chord" | "scale" | "note" | "interval" | "info",
    "rootPc": 0-11 (C=0, C#=1, D=2, Eb=3, E=4, F=5, F#=6, G=7, Ab=8, A=9, Bb=10, B=11),
    "chordSlots": {
      "rootPc": 0-11,
      "third": "M3" | "m3" | "sus2" | "sus4" | "none",
      "fifth": "P5" | "b5" | "#5" | "omit5",
      "seventh": "none" | "6" | "b7" | "M7" | "bb7",
      "extension": "none" | "9" | "#9" | "11" | "13",
      "bassMode": "root" | "3rd" | "5th"
    },
    "voicing": [{"stringIdx": 0-5, "fret": 0-12}],
    "scaleId": "major" | "minor" | "major_pent" | "minor_pent" | "blues" | "dorian" | "mixolydian" | "harmonic_minor",
    "semitones": 0-12
  }
}
Standard guitar tuning: stringIdx 0=Low E, 1=A, 2=D, 3=G, 4=B, 5=High e.
Include "chordSlots" and a comfortable playable 3-6 note "voicing" when type is "chord".
Include "scaleId" and "rootPc" when type is "scale".`;

/**
 * Find a comfortable playable guitar voicing (3-5 notes within a 4-fret span)
 * anchored on bassPc at the lowest sounded string.
 */
export function findCompactVoicing(built) {
  const requiredPcs = [...new Set(built.pcs)];
  const bassPc = built.bassPc;
  let best = null;

  for (let startStr = 0; startStr <= 2; startStr++) {
    for (let fMin = 0; fMin <= 9; fMin++) {
      const fMax = fMin === 0 ? 4 : fMin + 3;
      const bassFret = (() => {
        for (let f = fMin; f <= fMax; f++) {
          if (getFretPc(startStr, f) === bassPc) return f;
        }
        if (getFretPc(startStr, 0) === bassPc) return 0;
        return -1;
      })();
      if (bassFret < 0) continue;

      const picks = [{ stringIdx: startStr, fret: bassFret, pc: bassPc }];
      const covered = new Set([bassPc]);

      for (let s = startStr + 1; s < 6; s++) {
        let chosen = null;
        for (let f = 0; f <= fMax; f++) {
          if (f !== 0 && f < fMin) continue;
          const pc = getFretPc(s, f);
          if (!built.roleByPc.has(pc)) continue;
          if (!covered.has(pc)) {
            chosen = { stringIdx: s, fret: f, pc };
            break;
          }
          if (!chosen) chosen = { stringIdx: s, fret: f, pc };
        }
        if (chosen) {
          picks.push(chosen);
          covered.add(chosen.pc);
        }
      }

      const missingCount = requiredPcs.filter((p) => !covered.has(p)).length;
      if (missingCount > 0 || picks.length < 3) continue;

      const fretted = picks.filter((p) => p.fret > 0).map((p) => p.fret);
      const span = fretted.length > 1 ? Math.max(...fretted) - Math.min(...fretted) : 0;
      const avgFret = fretted.length ? fretted.reduce((a, b) => a + b, 0) / fretted.length : 0;
      const score = picks.length * 10 - span * 2.5 - avgFret * 0.8 - startStr * 1.5;

      if (!best || score > best.score) {
        best = { score, voicing: picks.map(({ stringIdx, fret }) => ({ stringIdx, fret })) };
      }
    }
  }

  if (best) return best.voicing;

  // Ultimate fallback: lowest match per required pc
  const fallback = [];
  requiredPcs.forEach((pc, idx) => {
    const s = Math.min(5, idx);
    for (let f = 0; f <= 12; f++) {
      if (getFretPc(s, f) === pc) {
        fallback.push({ stringIdx: s, fret: f });
        break;
      }
    }
  });
  return fallback;
}

function parseNoteToken(tok) {
  if (!tok) return null;
  const clean = tok.toLowerCase().replace('♯', '#').replace('♭', 'b');
  return NOTE_TOKEN_TO_PC[clean] ?? null;
}

export function parseGuitarQuestionLocally(question) {
  const q = String(question || '').trim();
  const lower = q.toLowerCase();

  // 1. Check scale mentions
  for (const sc of SCALES) {
    const keywords = [
      sc.name.toLowerCase(),
      sc.name.toLowerCase().replace(' mode', '').replace(' scale', ''),
      sc.id.replace('_', ' '),
    ];
    if (keywords.some((kw) => kw.length >= 5 && lower.includes(kw))) {
      const rootMatch = q.match(/\b([A-Ga-g][#b♯♭]?)\s+(?:major|natural|minor|pentatonic|blues|dorian|mixolydian|harmonic)/i);
      const rootPc = rootMatch ? (parseNoteToken(rootMatch[1]) ?? 9) : 9;
      return {
        headline: `${noteName(rootPc)} ${sc.name}`,
        explanation: `${sc.name} (${sc.degrees.join(' - ')}): ${sc.oneNoteTrick}`,
        memoryTrick: `Mood: ${sc.mood}. Watch the pulsing magenta ${sc.characterLabel} note!`,
        action: { type: 'scale', rootPc, scaleId: sc.id },
        source: 'offline',
      };
    }
  }

  // 2. Check concept FAQs
  if (lower.includes('add9') && lower.includes('9')) {
    const built = buildChordFromSlots({ rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'none', extension: '9', bassMode: 'root' });
    return {
      headline: 'Cadd9 vs C9 (Why "add"?)',
      explanation: 'Cadd9 adds the 9th (D) to a triad with NO 7th (1-3-5-9). Plain C9 automatically includes the flat 7th (1-3-5-b7-9).',
      memoryTrick: 'No 7th inside = write "add9". 7th + 9th stacked = just write "9"!',
      action: { type: 'chord', rootPc: 0, chordSlots: { rootPc: 0, third: 'M3', fifth: 'P5', seventh: 'none', extension: '9', bassMode: 'root' }, voicing: findCompactVoicing(built) },
      source: 'offline',
    };
  }
  if (lower.includes('b string') || lower.includes('b-string') || lower.includes('+1')) {
    return {
      headline: 'Why the B String Shifts +1 Fret',
      explanation: MNEMONIC_RULES.bStringShift,
      memoryTrick: 'Whenever any octave, chord, or scale pattern crosses from G to B, slide it 1 fret toward the guitar body.',
      action: { type: 'note', rootPc: 7 },
      source: 'offline',
    };
  }

  // 3. Check chord expressions (e.g. Gdim, F#m7b5, Cadd9, D/F#, Bsus4, Am7, E7#9)
  const chordRegex = /\b([A-G](?:[#b♯♭])?)\s*(dim7|diminished|dim|half[- ]?dim(?:inished)?|m7b5|aug(?:mented)?|\+|maj9|maj7|m\(maj7\)|add9|sus2|sus4|m9|m7|m6|min(?:or)?|m|7#9|13|11|9|7|6|5|major|maj)?(?:\s*\/\s*([A-G](?:[#b♯♭])?))?\b/;
  const m = q.match(chordRegex);
  const looksLikeChord =
    m &&
    (m[2] || m[3] || /\bchord\b|\bvoicing\b|\bplay\b|\bshow\b/i.test(q));

  if (looksLikeChord && m) {
    const rootPc = parseNoteToken(m[1]) ?? 0;
    const rawQual = (m[2] || '').toLowerCase().replace(/\s+/g, '');
    const slashPc = m[3] ? parseNoteToken(m[3]) : null;

    const slots = {
      rootPc,
      third: 'M3',
      fifth: 'P5',
      seventh: 'none',
      extension: 'none',
      bassMode: 'root',
    };

    if (rawQual === 'dim7') {
      slots.third = 'm3';
      slots.fifth = 'b5';
      slots.seventh = 'bb7';
    } else if (rawQual === 'dim' || rawQual === 'diminished') {
      slots.third = 'm3';
      slots.fifth = 'b5';
    } else if (rawQual === 'm7b5' || rawQual.includes('half')) {
      slots.third = 'm3';
      slots.fifth = 'b5';
      slots.seventh = 'b7';
    } else if (rawQual === 'aug' || rawQual === 'augmented' || rawQual === '+') {
      slots.fifth = '#5';
    } else if (rawQual === 'sus2') {
      slots.third = 'sus2';
    } else if (rawQual === 'sus4') {
      slots.third = 'sus4';
    } else if (rawQual === '5') {
      slots.third = 'none';
    } else if (rawQual === 'm' || rawQual === 'min' || rawQual === 'minor') {
      slots.third = 'm3';
    } else if (rawQual === 'm6') {
      slots.third = 'm3';
      slots.seventh = '6';
    } else if (rawQual === 'm7') {
      slots.third = 'm3';
      slots.seventh = 'b7';
    } else if (rawQual === 'm(maj7)') {
      slots.third = 'm3';
      slots.seventh = 'M7';
    } else if (rawQual === 'm9') {
      slots.third = 'm3';
      slots.seventh = 'b7';
      slots.extension = '9';
    } else if (rawQual === 'maj7') {
      slots.seventh = 'M7';
    } else if (rawQual === 'maj9') {
      slots.seventh = 'M7';
      slots.extension = '9';
    } else if (rawQual === 'add9') {
      slots.extension = '9';
    } else if (rawQual === '6') {
      slots.seventh = '6';
    } else if (rawQual === '7') {
      slots.seventh = 'b7';
    } else if (rawQual === '9') {
      slots.seventh = 'b7';
      slots.extension = '9';
    } else if (rawQual === '11') {
      slots.seventh = 'b7';
      slots.extension = '11';
    } else if (rawQual === '13') {
      slots.seventh = 'b7';
      slots.extension = '13';
    } else if (rawQual === '7#9') {
      slots.seventh = 'b7';
      slots.extension = '#9';
    }

    if (slashPc !== null) {
      const diff = mod12(slashPc - rootPc);
      if (diff === 3 || diff === 4) slots.bassMode = '3rd';
      else if (diff === 7 || diff === 6 || diff === 8) slots.bassMode = '5th';
    }

    const built = buildChordFromSlots(slots);
    const voicing = findCompactVoicing(built);
    const notesStr = built.tones.map((t) => noteName(rootPc + t.semitone)).join(' - ');

    return {
      headline: `${built.symbol} (${built.formulaDegrees})`,
      explanation: `Notes: ${notesStr}. ${built.plainEnglish || built.mood}`,
      memoryTrick: `In ${built.symbol}, look at the pulsing orbs for a playable grip and dim dots for every chord tone on the neck!`,
      action: { type: 'chord', rootPc, chordSlots: slots, voicing },
      source: 'offline',
    };
  }

  // 4. Check note-finding queries
  const noteMatch = q.match(/\b([A-G](?:[#b♯♭])?)\b/);
  if (noteMatch) {
    const pc = parseNoteToken(noteMatch[1]);
    if (pc !== null) {
      return {
        headline: `All ${noteName(pc)} Notes on the Fretboard`,
        explanation: `Here is every ${noteName(pc)} from Open to Fret 12 with octave laser beams showing how they connect across the strings.`,
        memoryTrick: MNEMONIC_RULES.octaveShapes,
        action: { type: 'note', rootPc: pc },
        source: 'offline',
      };
    }
  }

  // 5. Fallback general interval/theory reply
  const iv = getIntervalInfo(7);
  return {
    headline: 'Ask About Any Chord, Scale, or Note',
    explanation: 'Try asking "Show me a Gdim guitar chord", "Show me D Dorian scale", "Why is Cadd9 different from C9?", or "Where are all the Bb notes?"',
    memoryTrick: iv.guitarShape,
    action: { type: 'info' },
    source: 'offline',
  };
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first >= 0 && last > first) {
    return JSON.parse(cleaned.slice(first, last + 1));
  }
  return JSON.parse(cleaned);
}

export async function askGeminiTutor(question) {
  const endpoint = import.meta.env.VITE_GEMINI_API_URL || '/api/gemini';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: question,
        systemInstruction: SYSTEM_INSTRUCTION,
      }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return parseGuitarQuestionLocally(question);
    }
    const data = await res.json();
    if (!res.ok || !data.text) {
      return parseGuitarQuestionLocally(question);
    }
    const parsed = extractJsonObject(data.text);
    if (!parsed || !parsed.headline || !parsed.action) {
      return parseGuitarQuestionLocally(question);
    }
    return {
      headline: String(parsed.headline),
      explanation: String(parsed.explanation || ''),
      memoryTrick: String(parsed.memoryTrick || ''),
      action: parsed.action,
      source: 'gemini',
    };
  } catch {
    return parseGuitarQuestionLocally(question);
  }
}

export async function askGeminiAudio(audioBase64, audioMimeType = 'audio/webm') {
  const endpoint = import.meta.env.VITE_GEMINI_API_URL || '/api/gemini';
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: 'Listen to this spoken guitar music theory question and answer strictly in the JSON format.',
        audioBase64,
        audioMimeType,
        systemInstruction: SYSTEM_INSTRUCTION,
      }),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        headline: 'Voice Gemini Requires Live Server',
        explanation: 'Live voice-to-Gemini needs local dev (npm run dev:3) or a Cloud Run endpoint. Use the 3D Keyboard or Quick Chord Builder below anytime!',
        memoryTrick: 'Tap "⌨️ Type / Build" on the Studio Board to build any chord or type any question in VR/AR.',
        action: { type: 'info' },
        source: 'offline',
      };
    }
    const data = await res.json();
    if (!res.ok || !data.text) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    const parsed = extractJsonObject(data.text);
    if (!parsed || !parsed.headline || !parsed.action) {
      throw new Error('Could not parse voice response');
    }
    return {
      transcript: parsed.transcript ? String(parsed.transcript) : 'Voice Question',
      headline: String(parsed.headline),
      explanation: String(parsed.explanation || ''),
      memoryTrick: String(parsed.memoryTrick || ''),
      action: parsed.action,
      source: 'gemini',
    };
  } catch (err) {
    return {
      headline: 'Could Not Process Voice Audio',
      explanation: err?.message || 'Try speaking closer to the mic or use the 3D Keyboard / Quick Chord Builder.',
      memoryTrick: 'Tap "⌨️ Type / Build" to pick any Root + Chord Quality in 3 pinches!',
      action: { type: 'info' },
      source: 'offline',
    };
  }
}

export function createAudioRecorder({ onStart, onStop, onError } = {}) {
  const supported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  if (!supported) {
    return {
      supported: false,
      isRecording: () => false,
      start: () => onError?.('Microphone recording unavailable in this browser — use the 3D Keyboard / Chord Builder!'),
      stop: () => {},
    };
  }

  let recorder = null;
  let stream = null;
  let chunks = [];
  let recording = false;

  const pickMime = () => {
    const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    for (const m of candidates) {
      if (MediaRecorder.isTypeSupported?.(m)) return m;
    }
    return '';
  };

  return {
    supported: true,
    isRecording: () => recording,
    async start() {
      if (recording) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mimeType = pickMime();
        recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        chunks = [];
        recording = true;
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = () => {
          const finalMime = recorder?.mimeType || mimeType || 'audio/webm';
          const blob = new Blob(chunks, { type: finalMime });
          if (stream) {
            stream.getTracks().forEach((t) => t.stop());
            stream = null;
          }
          recording = false;
          const reader = new FileReader();
          reader.onloadend = () => {
            const dataUrl = String(reader.result || '');
            const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
            onStop?.(base64, finalMime.split(';')[0]);
          };
          reader.readAsDataURL(blob);
        };
        recorder.start();
        onStart?.();
      } catch {
        recording = false;
        if (stream) {
          stream.getTracks().forEach((t) => t.stop());
          stream = null;
        }
        onError?.('Mic blocked — allow Mic permission in Quest Browser, or use the 3D Keyboard / Chord Builder!');
      }
    },
    stop() {
      if (recorder && recording) {
        try {
          recorder.stop();
        } catch {
          recording = false;
        }
      }
    },
  };
}

export function createVoiceRecognizer({ onStart, onInterim, onFinal, onError, onEnd } = {}) {
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!SR) {
    return {
      supported: false,
      isListening: () => false,
      start: () => onError?.('Voice input unavailable in this browser — type in the top-left Ask box or click a sample prompt!'),
      stop: () => {},
    };
  }

  let rec = null;
  let listening = false;

  return {
    supported: true,
    isListening: () => listening,
    start() {
      if (listening) return;
      rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      listening = true;
      onStart?.();

      rec.onresult = (ev) => {
        let interim = '';
        let finalText = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const t = ev.results[i][0]?.transcript || '';
          if (ev.results[i].isFinal) finalText += t;
          else interim += t;
        }
        if (interim) onInterim?.(interim.trim());
        if (finalText) onFinal?.(finalText.trim());
      };
      rec.onerror = (ev) => {
        listening = false;
        onError?.(ev.error || 'mic-error');
      };
      rec.onend = () => {
        listening = false;
        onEnd?.();
      };
      try {
        rec.start();
      } catch (err) {
        listening = false;
        onError?.(err.message);
      }
    },
    stop() {
      if (rec && listening) {
        try {
          rec.stop();
        } catch {}
      }
      listening = false;
    },
  };
}
