// @ts-check
import { NOTES, QUALITIES, ALL_INTERVAL_NAMES } from '../theory/fretboardSolver.js';

const NOTE_TO_PC = {
  C: 0, 'B#': 0,
  'C#': 1, Db: 1,
  D: 2,
  'D#': 3, Eb: 3,
  E: 4, Fb: 4,
  F: 5, 'E#': 5,
  'F#': 6, Gb: 6,
  G: 7,
  'G#': 8, Ab: 8,
  A: 9,
  'A#': 10, Bb: 10,
  B: 11, Cb: 11
};

/**
 * Parses a chord symbol like "Am7", "G/B", "D9", "F#m7", "Cmaj7", "C#dim7", "E7#9", "A5"
 * into Guitar Trainer's chord representation `{ r, q, symbol, bass }`.
 *
 * @param {string} rawSymbol
 */
export function parseChordSymbol(rawSymbol) {
  if (!rawSymbol || typeof rawSymbol !== 'string') return null;
  const cleaned = rawSymbol.trim().replace(/\s+/g, '');
  const match = cleaned.match(/^([A-Ga-g])([#b♯♭]?)(.*?)(?:\/([A-Ga-g][#b♯♭]?))?$/);
  if (!match) return null;

  const rootLetter = match[1].toUpperCase();
  const accidental = (match[2] || '').replace('♯', '#').replace('♭', 'b');
  const suffix = (match[3] || '').trim();
  const bassRaw = (match[4] || '').replace('♯', '#').replace('♭', 'b');

  const rootName = `${rootLetter}${accidental}`;
  const r = NOTE_TO_PC[rootName];
  if (r === undefined) return null;

  const bass = bassRaw ? NOTE_TO_PC[bassRaw[0].toUpperCase() + bassRaw.slice(1)] ?? null : null;

  const lower = suffix.toLowerCase();
  let q = 'maj';
  if (/^(dim|o|°|m7b5|ø)/.test(lower)) {
    q = 'dim7';
  } else if (/^(maj7|ma7|m7\+|Δ|△|maj9|maj13)/.test(suffix) || /^maj(7|9|13)/.test(lower)) {
    q = 'maj7';
  } else if (/^(m|min|-)/.test(lower) && !lower.startsWith('maj')) {
    q = /(7|9|11|13)/.test(lower) ? 'min7' : 'min';
  } else if (/^(7|9|11|13|dom)/.test(lower) || /7/.test(lower)) {
    q = 'dom7';
  } else {
    q = 'maj';
  }

  return {
    r,
    q,
    symbol: cleaned,
    displayName: `${NOTES[r]}${QUALITIES[q]?.label ?? ''}`,
    bass
  };
}

/**
 * Parses a bar-delimited or space-delimited chord chart string into an array of chords.
 * Examples: "Bm | A | E | A" or "G7 C9 G7 D9"
 */
export function parseChordProgressionText(text) {
  if (!text || typeof text !== 'string') return [];
  const tokens = text
    .split(/[\|\n,;\t]+/)
    .flatMap(chunk => chunk.trim().split(/\s+/))
    .map(t => t.trim())
    .filter(Boolean);

  const chords = [];
  for (const token of tokens) {
    const parsed = parseChordSymbol(token);
    if (parsed) chords.push(parsed);
  }
  return chords;
}

/**
 * Infers the most likely Guitar Trainer chord `{ r, q, symbol }` from a set of MIDI notes
 * (used when importing Guitar Pro bars that don't carry explicit chord symbols).
 *
 * @param {number[]} midiNotes
 */
export function inferChordFromMidiNotes(midiNotes) {
  if (!Array.isArray(midiNotes) || midiNotes.length === 0) return null;
  const uniquePcs = [...new Set(midiNotes.map(m => ((m % 12) + 12) % 12))];
  if (uniquePcs.length === 0) return null;

  const lowestMidi = Math.min(...midiNotes);
  const bassPc = ((lowestMidi % 12) + 12) % 12;

  const candidateQualities = ['maj', 'min', 'dom7', 'min7', 'maj7', 'dim7'];
  let best = null;

  for (let r = 0; r < 12; r++) {
    for (const qKey of candidateQualities) {
      const q = QUALITIES[qKey];
      const template = q.intervals;
      let hits = 0;
      let nonChord = 0;

      for (const pc of uniquePcs) {
        const intv = (pc - r + 12) % 12;
        if (template.includes(intv)) hits++;
        else nonChord++;
      }

      const hasRoot = uniquePcs.includes(r);
      const hasThird = uniquePcs.includes((r + 3) % 12) || uniquePcs.includes((r + 4) % 12);
      const hasSeventh = uniquePcs.includes((r + 10) % 12) || uniquePcs.includes((r + 11) % 12);

      // Weighted score: favor matching chord tones, bass-as-root, and triads unless 7th is actually present
      let score = hits * 3 - nonChord * 2.2;
      if (hasRoot) score += 2.0;
      if (r === bassPc) score += 1.8;
      if (hasThird) score += 1.4;
      if (q.hasSeventh && !hasSeventh) score -= 2.2;
      if (q.hasSeventh && hasSeventh) score += 1.5;

      if (!best || score > best.score) {
        best = {
          r,
          q: qKey,
          symbol: `${NOTES[r]}${q.label}`,
          displayName: `${NOTES[r]}${q.label}`,
          bass: bassPc,
          inferred: true,
          score
        };
      }
    }
  }

  return best;
}

/**
 * Classifies a single MIDI note against the active chord for Harmonic X-Ray coloring.
 */
export function analyzeNoteAgainstChord(midi, chord) {
  const pc = ((midi % 12) + 12) % 12;
  const noteName = NOTES[pc];
  if (!chord || typeof chord.r !== 'number') {
    return { noteName, role: noteName, category: 'fifth', intv: 0 };
  }
  const intv = (pc - chord.r + 12) % 12;
  const q = QUALITIES[chord.q] || QUALITIES.maj;
  const role = q.names?.[intv] || ALL_INTERVAL_NAMES[intv] || String(intv);

  let category = 'outside';
  if (intv === 0) category = 'root';
  else if (intv === 3 || intv === 4 || intv === 10 || intv === 11) category = 'guide';
  else if (intv === 7 || (chord.q === 'dim7' && intv === 6)) category = 'fifth';
  else if (intv === 2 || intv === 5 || intv === 9) category = 'tension';

  return { noteName, role, category, intv };
}
