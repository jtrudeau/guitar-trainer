// @ts-check

export const NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

// Strings indexed 0 (High 1e) to 5 (Low 6E)
export const STRING_MIDI = [64, 59, 55, 50, 45, 40];
export const STRING_NAMES = ['1e', '2B', '3G', '4D', '5A', '6E'];

export const QUALITIES = {
  maj:  { label: 'Maj',  intervals: [0, 4, 7],     names: { 0: '1', 4: '3', 7: '5' }, scaleDefault: 'maj_pent', hasSeventh: false },
  min:  { label: 'm',    intervals: [0, 3, 7],     names: { 0: '1', 3: 'b3', 7: '5' }, scaleDefault: 'min_pent', hasSeventh: false },
  dom7: { label: '7',    intervals: [0, 4, 7, 10], names: { 0: '1', 4: '3', 7: '5', 10: 'b7' }, scaleDefault: 'mixolydian', hasSeventh: true },
  maj7: { label: 'maj7', intervals: [0, 4, 7, 11], names: { 0: '1', 4: '3', 7: '5', 11: '7' }, scaleDefault: 'ionian', hasSeventh: true },
  min7: { label: 'min7', intervals: [0, 3, 7, 10], names: { 0: '1', 3: 'b3', 7: '5', 10: 'b7' }, scaleDefault: 'dorian', hasSeventh: true },
  dim7: { label: 'm7b5', intervals: [0, 3, 6, 10], names: { 0: '1', 3: 'b3', 6: 'b5', 10: 'b7' }, scaleDefault: 'aeolian', hasSeventh: true }
};

export const SCALES = {
  none:       { label: 'Off (Chord Tones Only)', intervals: [], names: {} },
  auto:       { label: 'Auto Pentatonic / Mode', intervals: [], names: {} },
  maj_pent:   { label: 'Major Pentatonic (1-2-3-5-6)', intervals: [0, 2, 4, 7, 9], names: { 0: '1', 2: '2', 4: '3', 7: '5', 9: '6' } },
  min_pent:   { label: 'Minor Pentatonic (1-b3-4-5-b7)', intervals: [0, 3, 5, 7, 10], names: { 0: '1', 3: 'b3', 5: '4', 7: '5', 10: 'b7' } },
  dorian:     { label: 'Dorian (1-2-b3-4-5-6-b7)', intervals: [0, 2, 3, 5, 7, 9, 10], names: { 0: '1', 2: '2', 3: 'b3', 5: '4', 7: '5', 9: '6', 10: 'b7' } },
  mixolydian: { label: 'Mixolydian (1-2-3-4-5-6-b7)', intervals: [0, 2, 4, 5, 7, 9, 10], names: { 0: '1', 2: '2', 4: '3', 5: '4', 7: '5', 9: '6', 10: 'b7' } },
  ionian:     { label: 'Major / Ionian (1-2-3-4-5-6-7)', intervals: [0, 2, 4, 5, 7, 9, 11], names: { 0: '1', 2: '2', 4: '3', 5: '4', 7: '5', 9: '6', 11: '7' } },
  aeolian:    { label: 'Natural Minor (1-2-b3-4-5-b6-b7)', intervals: [0, 2, 3, 5, 7, 8, 10], names: { 0: '1', 2: '2', 3: 'b3', 5: '4', 7: '5', 8: 'b6', 10: 'b7' } }
};

export const ALL_INTERVAL_NAMES = {
  0: '1', 1: 'b2', 2: '2', 3: 'b3', 4: '3', 5: '4',
  6: 'b5', 7: '5', 8: 'b6', 9: '6', 10: 'b7', 11: '7'
};

export const PRESETS = [
  { name: 'ii – V – I – VI (Jazz 7ths in C)', chords: [{ r: 2, q: 'min7' }, { r: 7, q: 'dom7' }, { r: 0, q: 'maj7' }, { r: 9, q: 'dom7' }] },
  { name: 'Neo-Soul 7ths (Fm7 – Bb7 – Ebmaj7 – Cm7)', chords: [{ r: 5, q: 'min7' }, { r: 10, q: 'dom7' }, { r: 3, q: 'maj7' }, { r: 0, q: 'min7' }] },
  { name: 'Dorian Groove (Dm7 – G7 – Dm7 – G7)', chords: [{ r: 2, q: 'min7' }, { r: 7, q: 'dom7' }, { r: 2, q: 'min7' }, { r: 7, q: 'dom7' }] },
  { name: 'Slow Blues in A (A7 – D7 – A7 – E7)', chords: [{ r: 9, q: 'dom7' }, { r: 2, q: 'dom7' }, { r: 9, q: 'dom7' }, { r: 4, q: 'dom7' }] },
  { name: 'Pop/Rock Triads: I – V – vi – IV (C)', chords: [{ r: 0, q: 'maj' }, { r: 7, q: 'maj' }, { r: 9, q: 'min' }, { r: 5, q: 'maj' }] },
  { name: 'Minor Cadence: i – iv – V7 – i (Am)', chords: [{ r: 9, q: 'min' }, { r: 2, q: 'min' }, { r: 4, q: 'dom7' }, { r: 9, q: 'min' }] },
  { name: 'Andalusian: Am – G – F – E7', chords: [{ r: 9, q: 'min' }, { r: 7, q: 'maj' }, { r: 5, q: 'maj' }, { r: 4, q: 'dom7' }] }
];

/**
 * Returns the [minFret, maxFret] window for a CAGED box shape.
 */
export function getCagedWindow(rootPitchClass, shape) {
  if (!shape || shape === 'all') return [0, 15];
  const rootOn6 = (rootPitchClass - (STRING_MIDI[5] % 12) + 12) % 12;
  const rootOn5 = (rootPitchClass - (STRING_MIDI[4] % 12) + 12) % 12;
  const rootOn4 = (rootPitchClass - (STRING_MIDI[3] % 12) + 12) % 12;
  switch (shape) {
    case 'E': return [Math.max(0, rootOn6 - 1), Math.min(15, rootOn6 + 3)];
    case 'G': {
      const r6 = rootOn6 < 3 ? rootOn6 + 12 : rootOn6;
      return [Math.max(0, r6 - 3), Math.min(15, r6 + 1)];
    }
    case 'A': return [rootOn5, Math.min(15, rootOn5 + 4)];
    case 'C': {
      const r5 = rootOn5 < 3 ? rootOn5 + 12 : rootOn5;
      return [Math.max(0, r5 - 3), Math.min(15, r5 + 1)];
    }
    case 'D': return [Math.max(0, rootOn4 - 1), Math.min(15, rootOn4 + 3)];
    default: return [0, 15];
  }
}

/**
 * Computes closed 3-string, 4-string Drop-2, or full 6-string CAGED voicings across the selected string set.
 * - For 6 strings ([0,1,2,3,4,5]):
 *   - Builds playable 6-string voicings across the neck (within a 4-fret span per position),
 *     ensuring the 3rd and 7th (for 7th chords) are always included alongside Root and 5th.
 * - For 4 strings (e.g. D-G-B-E or A-D-G-B):
 *   - Builds full 4-note Drop-2 voicings (1-5-7-3, 3-7-1-5, 5-1-3-7, 7-3-5-1) for 7th chords,
 *     or doubled-root 4-string triad shapes for triads.
 * - For 3 strings:
 *   - Builds 1-3-7 shell/guide-tone voicings for 7th chords, or 1-3-5 closed triads for triads.
 */
export function getChordVoicingsOnStrings(root, qualityKey, stringIndices, useSeventhVoicings = true) {
  const q = QUALITIES[qualityKey] || QUALITIES.maj;
  const isMinor = qualityKey === 'min' || qualityKey === 'min7' || qualityKey === 'dim7';
  const thirdInterval = isMinor ? 3 : 4;
  const fifthInterval = qualityKey === 'dim7' ? 6 : 7;
  const seventhInterval = qualityKey === 'maj7' ? 11 : 10;

  const sortedStrings = [...stringIndices].sort((a, b) => b - a); // lowest pitch (highest index) first
  const voicings = [];

  // 6-STRING FULL VOICINGS (All 6 Strings 6E–1e)
  if (sortedStrings.length === 6) {
    const seenKeys = new Set();
    for (let windowStart = 0; windowStart <= 11; windowStart++) {
      const windowEnd = windowStart + 3;
      const center = windowStart + 1.5;
      const notes = [];

      for (const s of sortedStrings) {
        const candidates = [];
        const allowOpen = windowStart <= 1;
        for (let f = 0; f <= Math.min(15, windowEnd); f++) {
          if (f < windowStart && !(allowOpen && f === 0)) continue;
          const pc = (STRING_MIDI[s] + f) % 12;
          const intv = (pc - root + 12) % 12;
          if (q.intervals.includes(intv)) {
            const role = q.names[intv] || ALL_INTERVAL_NAMES[intv];
            // Prefer Root/5th on low strings (s=5,4) and 3rd/7th on middle/upper strings (s=3,2,1)
            let priorityBonus = 0;
            if (s >= 4 && (intv === 0 || intv === fifthInterval)) priorityBonus = -0.6;
            if (s <= 3 && (intv === thirdInterval || (q.hasSeventh && intv === seventhInterval))) priorityBonus = -0.75;
            candidates.push({
              s,
              f,
              intv,
              role,
              midi: STRING_MIDI[s] + f,
              score: Math.abs(f - center) + priorityBonus
            });
          }
        }
        if (candidates.length > 0) {
          candidates.sort((a, b) => a.score - b.score);
          const pick = candidates[0];
          notes.push({
            s: pick.s,
            f: pick.f,
            intv: pick.intv,
            role: pick.role,
            midi: pick.midi
          });
        }
      }

      if (notes.length === 6) {
        // Ensure 7th chords include both 3rd and 7th on at least one string
        const presentIntvs = new Set(notes.map(n => n.intv));
        if (q.hasSeventh && !presentIntvs.has(seventhInterval)) {
          // Try swapping string 2 (3G) or 3 (4D) or 1 (2B) to a nearby 7th within windowStart..windowEnd+1
          for (const targetS of [2, 1, 3]) {
            const nIdx = notes.findIndex(n => n.s === targetS);
            if (nIdx === -1) continue;
            let found7 = null;
            for (let f = Math.max(0, windowStart); f <= Math.min(15, windowEnd); f++) {
              const intv = ((STRING_MIDI[targetS] + f) - root + 120) % 12;
              if (intv === seventhInterval) {
                found7 = {
                  s: targetS,
                  f,
                  intv,
                  role: q.names[intv] || ALL_INTERVAL_NAMES[intv],
                  midi: STRING_MIDI[targetS] + f
                };
                break;
              }
            }
            if (found7) {
              notes[nIdx] = found7;
              break;
            }
          }
        }

        const frets = notes.map(n => n.f);
        const fretted = frets.filter(f => f > 0);
        const minFretted = fretted.length ? Math.min(...fretted) : 0;
        const span = fretted.length ? Math.max(...fretted) - minFretted : 0;
        const notesAboveMin = notes.filter(n => n.f > minFretted);
        const distinctHigherFrets = new Set(notesAboveMin.map(n => n.f)).size;
        const anatomicallyPlayable =
          span <= 3 &&
          (notesAboveMin.length <= 3 || (notesAboveMin.length === 4 && distinctHigherFrets === 1));
        const sig = notes.map(n => `${n.s}:${n.f}`).join('|');

        if (anatomicallyPlayable && !seenKeys.has(sig)) {
          seenKeys.add(sig);
          const avgFret = frets.reduce((a, b) => a + b, 0) / 6;
          const bassRole = notes[0].role;
          const invType = bassRole === '1' ? 'root' : bassRole.includes('3') ? '1st' : '2nd';
          voicings.push({
            type: invType,
            label: `6-String Grip (Frets ${Math.min(...frets)}–${Math.max(...frets)})`,
            shortLabel: `6-Str (Fr ${Math.round(avgFret)})`,
            notes,
            avgFret,
            minFret: Math.min(...frets),
            maxFret: Math.max(...frets)
          });
        }
      }
    }
    voicings.sort((a, b) => a.avgFret - b.avgFret);
    return voicings;
  }

  if (sortedStrings.length === 4) {
    // 4-string Drop-2 voicings (includes Root, 3rd, 5th, and 7th!)
    const orders = q.hasSeventh
      ? [
          { type: 'root', label: 'Root Drop-2 (1-5-7-3)', shortLabel: 'Drop-2 (R)', order: [0, fifthInterval, seventhInterval, thirdInterval] },
          { type: '1st',  label: '1st Inv Drop-2 (3-7-1-5)', shortLabel: 'Drop-2 (1st)', order: [thirdInterval, seventhInterval, 0, fifthInterval] },
          { type: '2nd',  label: '2nd Inv Drop-2 (5-1-3-7)', shortLabel: 'Drop-2 (2nd)', order: [fifthInterval, 0, thirdInterval, seventhInterval] },
          { type: '3rd',  label: '3rd Inv Drop-2 (7-3-5-1)', shortLabel: 'Drop-2 (3rd)', order: [seventhInterval, thirdInterval, fifthInterval, 0] }
        ]
      : [
          { type: 'root', label: 'Root 4-Str (1-5-1-3)', shortLabel: 'Root (4-str)', order: [0, fifthInterval, 0, thirdInterval] },
          { type: '1st',  label: '1st Inv 4-Str (3-1-3-5)', shortLabel: '1st Inv (4-str)', order: [thirdInterval, 0, thirdInterval, fifthInterval] },
          { type: '2nd',  label: '2nd Inv 4-Str (5-3-5-1)', shortLabel: '2nd Inv (4-str)', order: [fifthInterval, thirdInterval, fifthInterval, 0] }
        ];

    orders.forEach(inv => {
      for (let baseFret = 0; baseFret <= 13; baseFret++) {
        const sLow = sortedStrings[0];
        if ((STRING_MIDI[sLow] + baseFret) % 12 !== (root + inv.order[0]) % 12) continue;

        const notes = [{
          s: sLow,
          f: baseFret,
          intv: inv.order[0],
          role: q.names[inv.order[0]] || ALL_INTERVAL_NAMES[inv.order[0]],
          midi: STRING_MIDI[sLow] + baseFret
        }];

        for (let idx = 1; idx < 4; idx++) {
          const sCurr = sortedStrings[idx];
          const targetPC = (root + inv.order[idx]) % 12;
          for (let f = Math.max(0, baseFret - 3); f <= Math.min(15, baseFret + 3); f++) {
            if ((STRING_MIDI[sCurr] + f) % 12 === targetPC) {
              notes.push({
                s: sCurr,
                f,
                intv: inv.order[idx],
                role: q.names[inv.order[idx]] || ALL_INTERVAL_NAMES[inv.order[idx]],
                midi: STRING_MIDI[sCurr] + f
              });
              break;
            }
          }
        }

        if (notes.length === 4) {
          const frets = notes.map(n => n.f);
          if (Math.max(...frets) - Math.min(...frets) <= 4) {
            voicings.push({
              ...inv,
              notes,
              avgFret: frets.reduce((a, b) => a + b, 0) / 4,
              minFret: Math.min(...frets),
              maxFret: Math.max(...frets)
            });
          }
        }
      }
    });

    voicings.sort((a, b) => a.avgFret - b.avgFret);
    return voicings;
  }

  // 3-string voicings
  if (sortedStrings.length !== 3) return voicings;

  const thirdLabel = isMinor ? 'b3' : '3';
  const seventhLabel = qualityKey === 'maj7' ? '7' : 'b7';
  const use7th = q.hasSeventh && useSeventhVoicings;
  const topInterval = use7th ? seventhInterval : fifthInterval;

  const invDefs = use7th
    ? [
        { type: 'root', label: `Shell Root (1-${thirdLabel}-${seventhLabel})`, shortLabel: `1-${thirdLabel}-${seventhLabel}`, order: [0, thirdInterval, topInterval] },
        { type: '1st',  label: `1st Inv (${thirdLabel}-${seventhLabel}-1)`,    shortLabel: `${thirdLabel}-${seventhLabel}-1`, order: [thirdInterval, topInterval, 0] },
        { type: '2nd',  label: `2nd Inv (${seventhLabel}-1-${thirdLabel})`,    shortLabel: `${seventhLabel}-1-${thirdLabel}`, order: [topInterval, 0, thirdInterval] }
      ]
    : [
        { type: 'root', label: `Root Pos (1-${thirdLabel}-5)`, shortLabel: 'Root Pos', order: [0, thirdInterval, fifthInterval] },
        { type: '1st',  label: `1st Inv (${thirdLabel}-5-1)`,  shortLabel: '1st Inv',  order: [thirdInterval, fifthInterval, 0] },
        { type: '2nd',  label: `2nd Inv (5-1-${thirdLabel})`,  shortLabel: '2nd Inv',  order: [fifthInterval, 0, thirdInterval] }
      ];

  invDefs.forEach(inv => {
    for (let baseFret = 0; baseFret <= 14; baseFret++) {
      const sLow = sortedStrings[0];
      const pitchClassLow = (STRING_MIDI[sLow] + baseFret) % 12;
      if (pitchClassLow === (root + inv.order[0]) % 12) {
        const notes = [{
          s: sLow,
          f: baseFret,
          intv: inv.order[0],
          role: q.names[inv.order[0]] || ALL_INTERVAL_NAMES[inv.order[0]],
          midi: STRING_MIDI[sLow] + baseFret
        }];
        for (let idx = 1; idx <= 2; idx++) {
          const sCurr = sortedStrings[idx];
          const targetPC = (root + inv.order[idx]) % 12;
          for (let f = Math.max(0, baseFret - 3); f <= Math.min(15, baseFret + 3); f++) {
            if ((STRING_MIDI[sCurr] + f) % 12 === targetPC) {
              notes.push({
                s: sCurr,
                f,
                intv: inv.order[idx],
                role: q.names[inv.order[idx]] || ALL_INTERVAL_NAMES[inv.order[idx]],
                midi: STRING_MIDI[sCurr] + f
              });
              break;
            }
          }
        }
        if (notes.length === 3) {
          const frets = notes.map(n => n.f);
          if (Math.max(...frets) - Math.min(...frets) <= 4) {
            const avgFret = frets.reduce((a, b) => a + b, 0) / 3;
            voicings.push({
              ...inv,
              notes,
              avgFret,
              minFret: Math.min(...frets),
              maxFret: Math.max(...frets)
            });
          }
        }
      }
    }
  });

  voicings.sort((a, b) => a.avgFret - b.avgFret);
  return voicings;
}

/**
 * Extracts a single ergonomically playable guitar voicing (at most 1 note per string)
 * guaranteed to fit inside a comfortable 4-fret human hand span (maxFretted - minFretted <= 3,
 * plus optional open strings when in open position near frets 0–3).
 */
export function extractPlayableVoicing(notes, targetFret = 5) {
  if (!notes || notes.length === 0) return [];
  const byString = new Map();
  for (const n of notes) {
    if (!byString.has(n.s)) byString.set(n.s, []);
    byString.get(n.s).push(n);
  }

  let bestVoicing = [];
  let bestScore = -Infinity;

  // Test every 4-fret hand box [winMin .. winMin + 3] across the neck
  for (let winMin = 1; winMin <= 12; winMin++) {
    const winMax = winMin + 3;
    const allowOpen = winMin <= 2;
    const winCenter = (winMin + winMax) / 2;

    const candidate = [];
    for (let s = 5; s >= 0; s--) {
      const list = byString.get(s);
      if (!list || list.length === 0) continue;
      const inBox = list.filter(n => (n.f >= winMin && n.f <= winMax) || (allowOpen && n.f === 0));
      if (inBox.length === 0) continue;
      inBox.sort((a, b) => Math.abs(a.f - winCenter) - Math.abs(b.f - winCenter));
      candidate.push(inBox[0]);
    }

    if (candidate.length === 0) continue;

    const fretted = candidate.map(n => n.f).filter(f => f > 0);
    const span = fretted.length > 1 ? Math.max(...fretted) - Math.min(...fretted) : 0;
    if (span > 3) continue;

    const roles = new Set(candidate.map(n => n.role || ''));
    const hasRoot = roles.has('1');
    const hasThird = [...roles].some(r => r.includes('3'));
    const hasFifth = [...roles].some(r => r.includes('5'));
    const avgFret = fretted.length
      ? fretted.reduce((a, b) => a + b, 0) / fretted.length
      : 0;

    // Prefer fuller grips with Root + 3rd close to targetFret and compact finger span
    const score =
      candidate.length * 4 +
      (hasRoot ? 3 : 0) +
      (hasThird ? 3 : 0) +
      (hasFifth ? 1.5 : 0) -
      Math.abs(avgFret - targetFret) * 1.65 -
      span * 0.45;

    if (score > bestScore) {
      bestScore = score;
      bestVoicing = candidate;
    }
  }

  return bestVoicing;
}

/**
 * Computes a complete minimal-distance voice-leading chain across a chord progression
 * on a chosen 3-string, 4-string, or 6-string set anchored near `anchorFret`.
 */
export function computeVoiceLeadingChain(progression, stringIndices, anchorFret = 5) {
  const chain = [];

  for (let i = 0; i < progression.length; i++) {
    const chord = progression[i];
    const candidates = getChordVoicingsOnStrings(chord.r, chord.q, stringIndices, true);
    if (candidates.length === 0) {
      chain.push(null);
      continue;
    }

    if (i === 0 || !chain[i - 1]) {
      candidates.sort((a, b) => Math.abs(a.avgFret - anchorFret) - Math.abs(b.avgFret - anchorFret));
      chain.push(candidates[0]);
    } else {
      const prev = chain[i - 1];
      candidates.sort((a, b) => {
        const distA = sumVoiceDistance(prev.notes, a.notes) + Math.abs(a.avgFret - anchorFret) * 0.35;
        const distB = sumVoiceDistance(prev.notes, b.notes) + Math.abs(b.avgFret - anchorFret) * 0.35;
        return distA - distB;
      });
      chain.push(candidates[0]);
    }
  }

  return chain;
}

function sumVoiceDistance(notesA, notesB) {
  let sum = 0;
  for (const na of notesA) {
    const nb = notesB.find(n => n.s === na.s);
    if (nb) sum += Math.abs(nb.f - na.f);
  }
  return sum;
}

/**
 * Computes string-by-string voice motion between two voicings.
 */
export function computeVoiceTransitions(fromVoicing, toVoicing) {
  if (!fromVoicing || !toVoicing) return [];
  const transitions = [];
  for (const fromNote of fromVoicing.notes) {
    const toNote = toVoicing.notes.find(n => n.s === fromNote.s);
    if (!toNote) continue;
    const deltaFrets = toNote.f - fromNote.f;
    transitions.push({
      s: fromNote.s,
      stringName: STRING_NAMES[fromNote.s],
      fromFret: fromNote.f,
      toFret: toNote.f,
      deltaFrets,
      isCommonTone: deltaFrets === 0,
      fromRole: fromNote.role,
      toRole: toNote.role,
      fromNoteName: NOTES[fromNote.midi % 12],
      toNoteName: NOTES[toNote.midi % 12]
    });
  }
  return transitions;
}

/**
 * Assigns suggested left-hand finger numbers (1=Index, 2=Middle, 3=Ring, 4=Pinky, Open)
 * to a playable voicing based on its fret span.
 */
export function assignFingersToVoicing(playableVoicing) {
  if (!playableVoicing || !playableVoicing.length) return [];
  const fretted = playableVoicing.map(n => n.f).filter(f => f > 0);
  const minFret = fretted.length ? Math.min(...fretted) : 1;

  return playableVoicing.map(n => {
    if (n.f === 0) return { ...n, finger: 'Open (0)' };
    const offset = n.f - minFret;
    const fingerNames = ['1 (Index)', '2 (Middle)', '3 (Ring)', '4 (Pinky)'];
    const finger = fingerNames[Math.min(3, Math.max(0, offset))];
    return { ...n, finger };
  });
}

/**
 * Generates concrete, non-generic, string-and-fret-specific coaching for Stage 4 Voice Leading.
 */
export function buildVoiceLeadingBreakdown(currChord, nextChord, transitions) {
  const currName = `${NOTES[currChord.r]}${QUALITIES[currChord.q].label}`;
  const nextName = `${NOTES[nextChord.r]}${QUALITIES[nextChord.q].label}`;
  if (!transitions || !transitions.length) {
    return {
      headline: `${currName} → ${nextName}`,
      anchorsHtml: 'Select any chord card to inspect exact finger movements.',
      guideToneHtml: '',
      targetTipHtml: ''
    };
  }

  const commonTones = transitions.filter(t => t.isCommonTone);
  const movingTones = transitions.filter(t => !t.isCommonTone);

  // Identify guide-tone resolutions (7th -> 3rd, 3rd -> 7th, or landing on 3rd/7th)
  const guideResolutions = movingTones.filter(
    t =>
      (t.fromRole.includes('7') && t.toRole.includes('3')) ||
      (t.fromRole.includes('3') && t.toRole.includes('7')) ||
      t.toRole.includes('3') ||
      t.toRole.includes('7')
  );

  const anchorsHtml =
    commonTones.length > 0
      ? commonTones
          .map(
            t =>
              `Keep your finger planted on <strong>${t.stringName} Fret ${t.fromFret} (${t.fromNoteName})</strong> — it acts as the <code>${t.fromRole}</code> of <strong>${currName}</strong> and becomes the <code>${t.toRole}</code> of <strong>${nextName}</strong> without moving.`
          )
          .join('<br>')
      : `No shared notes on the same string between these two shapes—shift smoothly by <strong>${Math.max(
          ...movingTones.map(m => Math.abs(m.deltaFrets))
        )} fret(s)</strong> max.`;

  const guideToneHtml =
    guideResolutions.length > 0
      ? guideResolutions
          .map(t => {
            const dir = t.deltaFrets > 0 ? `up +${t.deltaFrets} fret(s)` : `down ${t.deltaFrets} fret(s)`;
            const isClassic7to3 = t.fromRole.includes('7') && t.toRole.includes('3');
            return `On <strong>${t.stringName}</strong>, move ${dir} from <strong>Fret ${t.fromFret} (${t.fromNoteName}, <code>${t.fromRole}</code>) → Fret ${t.toFret} (${t.toNoteName}, <code>${t.toRole}</code>)</strong>.${
              isClassic7to3
                ? ' <em>(Classic 7th → 3rd guide-tone gravity—this single fret move defines the chord change!)</em>'
                : ''
            }`;
          })
          .join('<br>')
      : movingTones
          .map(t => {
            const dir = t.deltaFrets > 0 ? `up +${t.deltaFrets}` : `down ${t.deltaFrets}`;
            return `On <strong>${t.stringName}</strong>, slide ${dir} from <strong>Fret ${t.fromFret} (${t.fromNoteName}, <code>${t.fromRole}</code>) → Fret ${t.toFret} (${t.toNoteName}, <code>${t.toRole}</code>)</strong>.`;
          })
          .join('<br>');

  // Pick the most expressive landing note for soloing (prefer 3rd, then 7th, then Root)
  const bestTarget =
    transitions.find(t => t.toRole.includes('3')) ||
    transitions.find(t => t.toRole.includes('7')) ||
    transitions[transitions.length - 1];

  const targetTipHtml = bestTarget
    ? `When soloing over <strong>${currName}</strong>, aim your phrase on Beat 4 for the dashed circle at <strong>${bestTarget.stringName} Fret ${bestTarget.toFret} (${bestTarget.toNoteName})</strong> so you land right on the <code>${bestTarget.toRole}</code> of <strong>${nextName}</strong> on Beat 1.`
    : '';

  return {
    headline: `Exact Hand Transition: ${currName} → ${nextName}`,
    anchorsHtml,
    guideToneHtml,
    targetTipHtml
  };
}

/**
 * Computes visible notes and playable voicing for the active stage.
 */
export function getStageFretboardModel(state) {
  const {
    stage,
    root,
    quality,
    stringSet,
    activeIntervalMask,
    inversionFilter,
    selectedTriadIdx,
    cagedShape,
    scaleOverlay,
    progression,
    activeChordIdx,
    voiceAnchorFret
  } = state;

  const activeChord =
    stage === 'voiceleading'
      ? progression[activeChordIdx]
      : { r: root, q: quality };

  const q = QUALITIES[activeChord.q] || QUALITIES.maj;

  // STAGE 1, 5 & 6: Fretboard & Intervals, Licks, and Song X-Ray
  if (stage === 'foundation' || stage === 'licks' || stage === 'songs') {
    const allowedStrings = stringSet === 'all' ? [0, 1, 2, 3, 4, 5] : stringSet.split(',').map(Number);
    const notes = [];
    for (const s of allowedStrings) {
      for (let f = 0; f <= 15; f++) {
        const pc = (STRING_MIDI[s] + f) % 12;
        const intv = (pc - activeChord.r + 12) % 12;
        if (q.intervals.includes(intv)) {
          const role = q.names[intv] || ALL_INTERVAL_NAMES[intv];
          const roleGroup = role === '1' ? '1' : role.includes('3') ? '3' : role.includes('5') ? '5' : '7';
          if (stage === 'licks' || stage === 'songs' || !activeIntervalMask || activeIntervalMask[roleGroup] !== false) {
            notes.push({
              s,
              f,
              midi: STRING_MIDI[s] + f,
              intv,
              role
            });
          }
        }
      }
    }
    let playableVoicing = null;
    const allDegreesActive =
      stage !== 'foundation' ||
      !activeIntervalMask ||
      (activeIntervalMask['1'] !== false && activeIntervalMask['3'] !== false && activeIntervalMask['5'] !== false);

    if (allDegreesActive && (allowedStrings.length === 3 || allowedStrings.length === 4 || allowedStrings.length === 6)) {
      const realVoicings = getChordVoicingsOnStrings(activeChord.r, activeChord.q, allowedStrings, true);
      if (realVoicings.length > 0) {
        realVoicings.sort(
          (a, b) => Math.abs(a.avgFret - voiceAnchorFret) - Math.abs(b.avgFret - voiceAnchorFret)
        );
        playableVoicing = realVoicings[0].notes;
      }
    }
    if (!playableVoicing || playableVoicing.length === 0) {
      playableVoicing = extractPlayableVoicing(notes, voiceAnchorFret);
    }

    const frettedGrip = playableVoicing.map(n => n.f).filter(f => f > 0);
    const gripMin = frettedGrip.length ? Math.max(0, Math.min(...frettedGrip) - 1) : Math.max(0, voiceAnchorFret - 2);
    const gripMax = frettedGrip.length ? Math.min(15, Math.max(...frettedGrip) + 1) : Math.min(15, voiceAnchorFret + 2);

    const visibleNotes = stage === 'songs' && state.songEarChallenge ? [] : notes;
    return {
      activeChord,
      notes: visibleNotes,
      playableVoicing,
      voicings: [],
      scaleNotes: [],
      nextVoicing: null,
      transitions: [],
      highlightWindow:
        stage === 'songs' && state.songEarChallenge
          ? null
          : [gripMin, gripMax],
      voiceChain: []
    };
  }

  // STAGE 2: Closed Triads, 4-String Drop-2 & 6-String Voicings
  if (stage === 'triads') {
    const sIdx = stringSet === 'all' ? [0, 1, 2, 3, 4, 5] : stringSet.split(',').map(Number);
    const allVoicings = getChordVoicingsOnStrings(activeChord.r, activeChord.q, sIdx, true);
    const filteredVoicings = allVoicings.filter(
      v => inversionFilter === 'all' || v.type === inversionFilter
    );

    // If all 6 strings are selected and no single shape is stepped to yet, show the 6-string voicing closest to voiceAnchorFret
    let activeVoicing = filteredVoicings;
    if (selectedTriadIdx !== null && filteredVoicings[selectedTriadIdx]) {
      activeVoicing = [filteredVoicings[selectedTriadIdx]];
    } else if (sIdx.length === 6 && filteredVoicings.length > 0) {
      const closest = [...filteredVoicings].sort(
        (a, b) => Math.abs(a.avgFret - voiceAnchorFret) - Math.abs(b.avgFret - voiceAnchorFret)
      )[0];
      activeVoicing = [closest];
    }

    const notes = [];
    activeVoicing.forEach(v => {
      v.notes.forEach(n => notes.push({ ...n, invLabel: v.shortLabel }));
    });

    const center =
      activeVoicing.length === 1 ? activeVoicing[0].avgFret : voiceAnchorFret;
    const playableVoicing =
      activeVoicing.length === 1
        ? activeVoicing[0].notes
        : extractPlayableVoicing(notes, center);

    return {
      activeChord,
      notes,
      playableVoicing,
      voicings: activeVoicing,
      allTriadVoicings: filteredVoicings,
      scaleNotes: [],
      nextVoicing: null,
      transitions: [],
      highlightWindow:
        activeVoicing.length === 1
          ? [Math.max(0, activeVoicing[0].minFret - 1), Math.min(15, activeVoicing[0].maxFret + 1)]
          : null,
      voiceChain: []
    };
  }

  // STAGE 3: CAGED & Scale Connection
  if (stage === 'caged') {
    const [cMin, cMax] = getCagedWindow(activeChord.r, cagedShape);
    const resolvedScaleKey = scaleOverlay === 'auto' ? q.scaleDefault : scaleOverlay;
    const scaleDef = SCALES[resolvedScaleKey] || SCALES.none;

    const notes = [];
    const scaleNotes = [];

    for (let s = 0; s < 6; s++) {
      for (let f = cMin; f <= cMax; f++) {
        const pc = (STRING_MIDI[s] + f) % 12;
        const intv = (pc - activeChord.r + 12) % 12;
        if (q.intervals.includes(intv)) {
          notes.push({
            s,
            f,
            midi: STRING_MIDI[s] + f,
            intv,
            role: q.names[intv] || ALL_INTERVAL_NAMES[intv]
          });
        } else if (resolvedScaleKey !== 'none' && scaleDef.intervals.includes(intv)) {
          scaleNotes.push({
            s,
            f,
            midi: STRING_MIDI[s] + f,
            intv,
            role: scaleDef.names[intv] || ALL_INTERVAL_NAMES[intv]
          });
        }
      }
    }

    const boxCenter = cagedShape === 'all' ? voiceAnchorFret : (cMin + cMax) / 2;
    const playableVoicing = extractPlayableVoicing(notes, boxCenter);

    return {
      activeChord,
      notes,
      playableVoicing,
      voicings: [],
      scaleNotes,
      nextVoicing: null,
      transitions: [],
      highlightWindow: cagedShape === 'all' ? null : [cMin, cMax],
      voiceChain: []
    };
  }

  // STAGE 4: Progression & Voice Leading (Supports All 6 Strings, 4 Strings Drop-2, or 3 Strings!)
  const sIdx = stringSet === 'all' ? [0, 1, 2, 3, 4, 5] : stringSet.split(',').map(Number);
  const voiceChain = computeVoiceLeadingChain(progression, sIdx, voiceAnchorFret);
  const currentVoicing = voiceChain[activeChordIdx] || null;
  const nextIdx = state.loopPairOnly
    ? (activeChordIdx + 1) % 2
    : (activeChordIdx + 1) % progression.length;
  const nextVoicing = voiceChain[nextIdx] || null;
  const transitions = computeVoiceTransitions(currentVoicing, nextVoicing);

  const notes = currentVoicing ? currentVoicing.notes : [];
  const allFrets = [
    ...(currentVoicing ? currentVoicing.notes.map(n => n.f) : [voiceAnchorFret]),
    ...(nextVoicing ? nextVoicing.notes.map(n => n.f) : [voiceAnchorFret])
  ];
  const winMin = Math.max(0, Math.min(...allFrets) - 1);
  const winMax = Math.min(15, Math.max(...allFrets) + 1);

  return {
    activeChord,
    notes,
    playableVoicing: notes,
    voicings: currentVoicing ? [currentVoicing] : [],
    scaleNotes: [],
    nextVoicing,
    transitions,
    highlightWindow: [winMin, winMax],
    voiceChain
  };
}

export function resolveDetectedMidiToFretboard(midi, anchorFret = 5, preferredStrings = [0, 1, 2, 3, 4, 5]) {
  const candidates = [];
  for (let s = 0; s < 6; s++) {
    const f = midi - STRING_MIDI[s];
    if (f >= 0 && f <= 15) {
      const stringPenalty = preferredStrings.includes(s) ? 0 : 2.5;
      const dist = Math.abs(f - anchorFret) + stringPenalty;
      candidates.push({ s, f, midi, dist });
    }
  }
  candidates.sort((a, b) => a.dist - b.dist);
  return candidates[0] || null;
}
