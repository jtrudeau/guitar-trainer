// @ts-check
import { NOTES, QUALITIES } from './fretboardSolver.js';

/**
 * 12-position Circle of Fifths clockwise from C (index 0).
 * Each wedge naturally pairs a Major key (outer ring) with its Relative Minor (inner ring).
 */
export const CIRCLE_OF_FIFTHS = [
  { idx: 0,  r: 0,  majorLabel: 'C',  minorR: 9,  minorLabel: 'Am',  dimR: 11, dimLabel: 'B°',  sig: '0',  accidentals: 'No sharps or flats' },
  { idx: 1,  r: 7,  majorLabel: 'G',  minorR: 4,  minorLabel: 'Em',  dimR: 6,  dimLabel: 'F#°', sig: '1♯', accidentals: 'F♯' },
  { idx: 2,  r: 2,  majorLabel: 'D',  minorR: 11, minorLabel: 'Bm',  dimR: 1,  dimLabel: 'C#°', sig: '2♯', accidentals: 'F♯, C♯' },
  { idx: 3,  r: 9,  majorLabel: 'A',  minorR: 6,  minorLabel: 'F#m', dimR: 8,  dimLabel: 'G#°', sig: '3♯', accidentals: 'F♯, C♯, G♯' },
  { idx: 4,  r: 4,  majorLabel: 'E',  minorR: 1,  minorLabel: 'C#m', dimR: 3,  dimLabel: 'D#°', sig: '4♯', accidentals: 'F♯, C♯, G♯, D♯' },
  { idx: 5,  r: 11, majorLabel: 'B',  minorR: 8,  minorLabel: 'G#m', dimR: 10, dimLabel: 'A#°', sig: '5♯', accidentals: 'F♯, C♯, G♯, D♯, A♯' },
  { idx: 6,  r: 6,  majorLabel: 'F#', minorR: 3,  minorLabel: 'D#m', dimR: 5,  dimLabel: 'F°',  sig: '6♯', accidentals: '6♯ / 6♭ (G♭)' },
  { idx: 7,  r: 1,  majorLabel: 'Db', minorR: 10, minorLabel: 'Bbm', dimR: 0,  dimLabel: 'C°',  sig: '5♭', accidentals: 'B♭, E♭, A♭, D♭, G♭' },
  { idx: 8,  r: 8,  majorLabel: 'Ab', minorR: 5,  minorLabel: 'Fm',  dimR: 7,  dimLabel: 'G°',  sig: '4♭', accidentals: 'B♭, E♭, A♭, D♭' },
  { idx: 9,  r: 3,  majorLabel: 'Eb', minorR: 0,  minorLabel: 'Cm',  dimR: 2,  dimLabel: 'D°',  sig: '3♭', accidentals: 'B♭, E♭, A♭' },
  { idx: 10, r: 10, majorLabel: 'Bb', minorR: 7,  minorLabel: 'Gm',  dimR: 9,  dimLabel: 'A°',  sig: '2♭', accidentals: 'B♭, E♭' },
  { idx: 11, r: 5,  majorLabel: 'F',  minorR: 2,  minorLabel: 'Dm',  dimR: 4,  dimLabel: 'E°',  sig: '1♭', accidentals: 'B♭' }
];

const PC_TO_CIRCLE_IDX = Object.fromEntries(CIRCLE_OF_FIFTHS.map(w => [w.r, w.idx]));

export function circleIndexForRoot(r) {
  return PC_TO_CIRCLE_IDX[((Number(r) % 12) + 12) % 12] ?? 0;
}

function wrapIdx(i) {
  return ((i % 12) + 12) % 12;
}

export const PROGRESSION_RECIPES = [
  {
    id: 'axis',
    name: 'I – V – vi – IV',
    vibe: 'Pop, Soul & Anthems',
    degrees: ['I', 'V', 'vi', 'IV'],
    tip: 'The ultimate modern hit progression — notice I, IV, V sit side-by-side on the outer ring with vi right beneath I.'
  },
  {
    id: 'dead-mixo',
    name: 'I – bVII – IV – I',
    vibe: 'Grateful Dead / Mixolydian Rock',
    degrees: ['I', 'bVII', 'IV', 'I'],
    tip: 'Borrowing bVII (two clicks left on the wheel) creates that joyful Franklin’s Tower / Sweet Home Mixolydian bounce.'
  },
  {
    id: 'classic-145',
    name: 'I – IV – V – I',
    vibe: 'Blues, Bluegrass & Classic Rock',
    degrees: ['I', 'IV', 'V', 'I'],
    tip: 'The three outer-ring neighbors in the Decoder window. Master these three 4D–3G–2B triads in one fret zone!'
  },
  {
    id: 'soul-1645',
    name: 'I – vi – IV – V',
    vibe: 'Soul, Doo-Wop & Curtis Mayfield',
    degrees: ['I', 'vi', 'IV', 'V'],
    tip: 'I and vi share two of their three notes — switch cleanly by moving just one finger.'
  },
  {
    id: 'jazz-251',
    name: 'ii – V – I – vi',
    vibe: 'Jazz, R&B & Neo-Soul',
    degrees: ['ii', 'V', 'I', 'vi'],
    tip: 'Walk counter-clockwise down the Circle of Fifths (ii → V → I) for gravity-powered resolution.'
  }
];

/**
 * Decodes a single key position on the Circle of Fifths (Noisy Clan keyhole window),
 * returning its 7 diatonic chords + Mixolydian bVII neighbor + ready-to-play progressions.
 * @param {number} keyIdx - 0..11 index in CIRCLE_OF_FIFTHS
 */
export function decodeCircleKey(keyIdx = 0) {
  const k = wrapIdx(keyIdx);
  const wCenter = CIRCLE_OF_FIFTHS[k];
  const wLeft = CIRCLE_OF_FIFTHS[wrapIdx(k - 1)];
  const wRight = CIRCLE_OF_FIFTHS[wrapIdx(k + 1)];
  const wB7 = CIRCLE_OF_FIFTHS[wrapIdx(k - 2)];

  const family = [
    {
      degree: 'I',
      r: wCenter.r,
      q: 'maj',
      symbol: wCenter.majorLabel,
      ring: 'outer',
      circleIdx: k,
      fn: 'Tonic',
      roleNote: 'Home base — full rest and resolution.'
    },
    {
      degree: 'ii',
      r: wLeft.minorR,
      q: 'min',
      symbol: wLeft.minorLabel,
      ring: 'inner',
      circleIdx: wrapIdx(k - 1),
      fn: 'Predominant',
      roleNote: 'Smooth jazz/soul bridge that pulls naturally toward V.'
    },
    {
      degree: 'iii',
      r: wRight.minorR,
      q: 'min',
      symbol: wRight.minorLabel,
      ring: 'inner',
      circleIdx: wrapIdx(k + 1),
      fn: 'Tonic Color',
      roleNote: 'Bittersweet color chord sharing two notes with I and V.'
    },
    {
      degree: 'IV',
      r: wLeft.r,
      q: 'maj',
      symbol: wLeft.majorLabel,
      ring: 'outer',
      circleIdx: wrapIdx(k - 1),
      fn: 'Subdominant',
      roleNote: 'Warm lift away from home — loves moving to V or resolving back to I.'
    },
    {
      degree: 'V',
      r: wRight.r,
      q: 'maj',
      symbol: wRight.majorLabel,
      ring: 'outer',
      circleIdx: wrapIdx(k + 1),
      fn: 'Dominant',
      roleNote: 'Maximum forward pull back to I (try V7 for extra blues/soul gravity).'
    },
    {
      degree: 'vi',
      r: wCenter.minorR,
      q: 'min',
      symbol: wCenter.minorLabel,
      ring: 'inner',
      circleIdx: k,
      fn: 'Relative Minor',
      roleNote: 'Shares the exact same scale notes as I — instant emotional depth.'
    },
    {
      degree: 'vii°',
      r: wCenter.dimR,
      q: 'dim7',
      symbol: wCenter.dimLabel,
      ring: 'dim',
      circleIdx: wrapIdx(k + 2),
      fn: 'Leading Tone',
      roleNote: 'Tense passing chord that snaps half-step up into I.'
    },
    {
      degree: 'bVII',
      r: wB7.r,
      q: 'maj',
      symbol: wB7.majorLabel,
      ring: 'modal',
      circleIdx: wrapIdx(k - 2),
      fn: 'Mixolydian Lift',
      roleNote: 'Signature Dead / Hendrix / Allman rock chord — bright modal groove.'
    }
  ];

  const byDegree = Object.fromEntries(family.map(f => [f.degree, f]));
  const progressions = PROGRESSION_RECIPES.map(rec => ({
    ...rec,
    chords: rec.degrees.map(deg => byDegree[deg])
  }));

  const SHARP_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT_NOTES  = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const noteSpellings = k >= 7 ? FLAT_NOTES : SHARP_NOTES;
  const scaleIntervals = [0, 2, 4, 5, 7, 9, 11];
  const scaleNotes = scaleIntervals.map(iv => noteSpellings[(wCenter.r + iv) % 12]);

  return {
    keyIdx: k,
    majorLabel: wCenter.majorLabel,
    minorLabel: wCenter.minorLabel,
    root: wCenter.r,
    relativeMinorRoot: wCenter.minorR,
    sig: wCenter.sig,
    accidentals: wCenter.accidentals,
    scaleNotes,
    family,
    byDegree,
    progressions
  };
}

/**
 * Scores any chord list against all 12 Major keys, 12 Natural Minor keys, and 12 Mixolydian modes
 * so real songs and pasted chord sheets automatically decode into Key, Mode & Roman Numerals!
 * @param {Array<{ r: number, q: string, symbol?: string }>} chords
 */
export function analyzeProgression(chords = []) {
  const valid = (chords || []).filter(c => c && typeof c.r === 'number');
  if (!valid.length) {
    return {
      tonic: 0,
      mode: 'major',
      keyLabel: 'C Major',
      circleIdx: 0,
      romanNumerals: [],
      insight: 'Select or paste chords to decode their key and Roman numerals.'
    };
  }

  const isMinorQ = q => q === 'min' || q === 'min7';
  const isMajorLikeQ = q => q === 'maj' || q === 'maj7' || q === 'dom7';

  // Diatonic maps by semitone offset from tonic
  const MAJOR_MAP = {
    0: { deg: 'I', want: 'maj', fn: 'Tonic' },
    2: { deg: 'ii', want: 'min', fn: 'Predominant' },
    4: { deg: 'iii', want: 'min', fn: 'Tonic Color' },
    5: { deg: 'IV', want: 'maj', fn: 'Subdominant' },
    7: { deg: 'V', want: 'maj', fn: 'Dominant' },
    9: { deg: 'vi', want: 'min', fn: 'Relative Minor' },
    11: { deg: 'vii°', want: 'dim', fn: 'Leading Tone' }
  };

  const MINOR_MAP = {
    0: { deg: 'i', want: 'min', fn: 'Tonic Minor' },
    2: { deg: 'ii°', want: 'dim', fn: 'Predominant' },
    3: { deg: 'bIII', want: 'maj', fn: 'Relative Major' },
    5: { deg: 'iv', want: 'min', fn: 'Subdominant' },
    7: { deg: 'v', want: 'min', fn: 'Minor Dominant' },
    8: { deg: 'bVI', want: 'maj', fn: 'Dramatic Lift' },
    10: { deg: 'bVII', want: 'maj', fn: 'Subtonic' }
  };

  const MIXO_MAP = {
    0: { deg: 'I', want: 'maj', fn: 'Mixolydian Home' },
    2: { deg: 'ii', want: 'min', fn: 'Dorian/Mixo Bridge' },
    5: { deg: 'IV', want: 'maj', fn: 'Subdominant' },
    7: { deg: 'v', want: 'min', fn: 'Modal v' },
    9: { deg: 'vi', want: 'min', fn: 'Relative Minor' },
    10: { deg: 'bVII', want: 'maj', fn: 'Mixolydian Signature' }
  };

  const first = valid[0];
  const last = valid[valid.length - 1];
  let best = { score: -999, tonic: first.r, mode: 'major' };

  for (let tonic = 0; tonic < 12; tonic++) {
    // 1. Score Major
    let majScore = 0;
    let hasB7 = false;
    for (const c of valid) {
      const iv = (c.r - tonic + 12) % 12;
      const spec = MAJOR_MAP[iv];
      if (spec) {
        if ((spec.want === 'maj' && isMajorLikeQ(c.q)) || (spec.want === 'min' && isMinorQ(c.q)) || (spec.want === 'dim' && c.q === 'dim7')) {
          majScore += 3;
        } else {
          majScore += 1;
        }
      } else if (iv === 10 && isMajorLikeQ(c.q)) {
        hasB7 = true;
        majScore += 0.5;
      } else {
        majScore -= 1;
      }
    }
    if (first.r === tonic && isMajorLikeQ(first.q)) majScore += 2.2;
    if (last.r === tonic && isMajorLikeQ(last.q)) majScore += 2.0;
    if (majScore > best.score) best = { score: majScore, tonic, mode: 'major' };

    // 2. Score Natural Minor (also accepts harmonic V7!)
    let minScore = 0;
    for (const c of valid) {
      const iv = (c.r - tonic + 12) % 12;
      const spec = MINOR_MAP[iv];
      if (spec) {
        if ((spec.want === 'maj' && isMajorLikeQ(c.q)) || (spec.want === 'min' && isMinorQ(c.q)) || (spec.want === 'dim' && c.q === 'dim7')) {
          minScore += 3;
        } else if (iv === 7 && isMajorLikeQ(c.q)) {
          // Harmonic minor V or V7 (e.g. F#7 in Bm, B7 in Em)!
          minScore += 2.8;
        } else {
          minScore += 1;
        }
      } else {
        minScore -= 1;
      }
    }
    if (first.r === tonic && isMinorQ(first.q)) minScore += 2.6;
    if (last.r === tonic && isMinorQ(last.q)) minScore += 2.2;
    if (minScore > best.score) best = { score: minScore, tonic, mode: 'minor' };

    // 3. Score Mixolydian (wins cleanly when tonic is Major AND bVII Major is actually present!)
    if (hasB7) {
      let mixoScore = 0;
      for (const c of valid) {
        const iv = (c.r - tonic + 12) % 12;
        const spec = MIXO_MAP[iv];
        if (spec) {
          if ((spec.want === 'maj' && isMajorLikeQ(c.q)) || (spec.want === 'min' && isMinorQ(c.q))) {
            mixoScore += 3.1;
          } else if (iv === 7 && isMajorLikeQ(c.q)) {
            mixoScore += 2.5;
          } else {
            mixoScore += 1;
          }
        } else {
          mixoScore -= 1;
        }
      }
      if (first.r === tonic && isMajorLikeQ(first.q)) mixoScore += 2.4;
      if (last.r === tonic && isMajorLikeQ(last.q)) mixoScore += 2.2;
      if (mixoScore > best.score) best = { score: mixoScore, tonic, mode: 'mixolydian' };
    }
  }

  const DEGREE_NAMES_MAJ = ['I', 'bII', 'II', 'bIII', 'III', 'IV', '#IV', 'V', 'bVI', 'VI', 'bVII', 'VII'];
  const DEGREE_NAMES_MIN = ['i', 'bii', 'ii', 'biii', 'iii', 'iv', '#iv', 'v', 'bvi', 'vi', 'bvii', 'vii'];

  const activeMap = best.mode === 'minor' ? MINOR_MAP : best.mode === 'mixolydian' ? MIXO_MAP : MAJOR_MAP;
  const romanNumerals = valid.map(c => {
    const iv = (c.r - best.tonic + 12) % 12;
    const spec = activeMap[iv];
    const minor = isMinorQ(c.q);
    let numeral = minor ? DEGREE_NAMES_MIN[iv] : DEGREE_NAMES_MAJ[iv];
    if (c.q === 'dim7') numeral = `${DEGREE_NAMES_MIN[iv]}°`;
    else if (c.q === 'dom7') numeral = `${DEGREE_NAMES_MAJ[iv]}7`;
    else if (c.q === 'maj7') numeral = `${DEGREE_NAMES_MAJ[iv]}maj7`;
    else if (c.q === 'min7') numeral = `${DEGREE_NAMES_MIN[iv]}7`;

    const isHarmonicV = best.mode === 'minor' && iv === 7 && isMajorLikeQ(c.q);
    const diatonic = Boolean(
      spec &&
        ((spec.want === 'maj' && isMajorLikeQ(c.q)) ||
          (spec.want === 'min' && isMinorQ(c.q)) ||
          (spec.want === 'dim' && c.q === 'dim7'))
    ) || isHarmonicV;

    const functionTag = isHarmonicV
      ? 'Harmonic V7'
      : spec?.fn || (iv === 10 && isMajorLikeQ(c.q) ? 'Borrowed bVII' : 'Chromatic Color');

    return {
      chord: c,
      symbol: c.symbol || `${NOTES[c.r]}${QUALITIES[c.q]?.label || ''}`,
      numeral,
      functionTag,
      diatonic
    };
  });

  // For minor keys, align Circle of Fifths to the relative Major key (tonic + 3 semitones) so the keyhole frames the exact key signature!
  const circleRoot = best.mode === 'minor' ? (best.tonic + 3) % 12 : best.tonic;
  const circleIdx = circleIndexForRoot(circleRoot);
  const tonicName = NOTES[best.tonic];
  const modeLabel = best.mode === 'minor' ? 'Minor' : best.mode === 'mixolydian' ? 'Mixolydian' : 'Major';
  const keyLabel = `${tonicName} ${modeLabel}`;

  const insight =
    best.mode === 'mixolydian'
      ? `${keyLabel} groove — notice the bVII chord (${NOTES[(best.tonic + 10) % 12]}). Target ${tonicName}’s major 3rd (${NOTES[(best.tonic + 4) % 12]}) over home chords and lean on the sweet b7 (${NOTES[(best.tonic + 10) % 12]}) when it lifts!`
      : best.mode === 'minor'
      ? `${keyLabel} harmony (relative major: ${NOTES[circleRoot]}). Anchor ${tonicName} minor triads on 4D–3G–2B and watch for any V7 dominant turnaround pulling half-step back to ${tonicName}!`
      : `${keyLabel} diatonic family (relative minor: ${NOTES[(best.tonic + 9) % 12]}m). All core chords sit right inside the Decoder keyhole — connect them in one 4-fret hand zone!`;

  return {
    tonic: best.tonic,
    mode: best.mode,
    keyLabel,
    circleIdx,
    romanNumerals,
    insight
  };
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function wedgePath(cx, cy, rInner, rOuter, startDeg, endDeg) {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z'
  ].join(' ');
}

/**
 * Renders the interactive Noisy Clan-inspired Circle of Fifths Decoder SVG wheel.
 * Features a smooth rotating translucent keyhole mask framing IV-I-V (outer) & ii-vi-iii (inner),
 * plus vii° and Mixolydian bVII highlights, and clickable chords.
 */
export function renderCircleOfFifthsSvg(keyIdx = 0, opts = {}) {
  const decoded = decodeCircleKey(keyIdx);
  const activeChord = opts.activeChord || { r: decoded.root, q: 'maj' };
  const highlightSet = new Set((opts.songChords || []).map(c => `${c.r}:${c.q === 'min' || c.q === 'min7' ? 'min' : 'maj'}`));

  const cx = 210;
  const cy = 210;
  const rOuter = 192;
  const rMid = 132;
  const rInner = 78;

  const k = decoded.keyIdx;
  const inWindow = new Set([wrapIdx(k - 1), k, wrapIdx(k + 1)]);
  const b7Idx = wrapIdx(k - 2);
  const dimIdx = wrapIdx(k + 2);

  const majorDegreeMap = {
    [wrapIdx(k - 1)]: 'IV',
    [k]: 'I',
    [wrapIdx(k + 1)]: 'V',
    [b7Idx]: 'bVII'
  };
  const minorDegreeMap = {
    [wrapIdx(k - 1)]: 'ii',
    [k]: 'vi',
    [wrapIdx(k + 1)]: 'iii'
  };

  const wedgesSvg = CIRCLE_OF_FIFTHS.map(w => {
    const startDeg = w.idx * 30 - 15;
    const endDeg = w.idx * 30 + 15;
    const midDeg = w.idx * 30;
    const isWin = inWindow.has(w.idx);
    const isB7 = w.idx === b7Idx;
    const isDim = w.idx === dimIdx;
    const isActiveMaj = activeChord.r === w.r && (activeChord.q === 'maj' || activeChord.q === 'dom7' || activeChord.q === 'maj7');
    const isActiveMin = activeChord.r === w.minorR && (activeChord.q === 'min' || activeChord.q === 'min7');
    const isSongMaj = highlightSet.has(`${w.r}:maj`);
    const isSongMin = highlightSet.has(`${w.minorR}:min`);

    const outerFill = isActiveMaj
      ? '#e59a28'
      : w.idx === k
      ? '#0f766e'
      : isWin
      ? '#dff2ee'
      : isB7
      ? '#fdf3df'
      : '#f4f7f6';

    const outerTextFill = isActiveMaj ? '#1b1409' : w.idx === k ? '#ffffff' : isWin ? '#0b4d47' : isB7 ? '#8c5308' : '#586964';

    const innerFill = isActiveMin
      ? '#e59a28'
      : w.idx === k
      ? '#165a54'
      : isWin
      ? '#eaf5f3'
      : isDim
      ? '#f7eef4'
      : '#edf2f0';

    const innerTextFill = isActiveMin ? '#1b1409' : w.idx === k ? '#ffffff' : isWin ? '#134a45' : '#647570';

    const majPos = polarToCartesian(cx, cy, (rOuter + rMid) / 2 - 3, midDeg);
    const majDegPos = polarToCartesian(cx, cy, rOuter - 13, midDeg);
    const minPos = polarToCartesian(cx, cy, rMid - 18, midDeg);
    const minDegPos = polarToCartesian(cx, cy, rInner + 11, midDeg);

    const majDeg = majorDegreeMap[w.idx] || '';
    const minDeg = minorDegreeMap[w.idx] || '';

    return `
      <g class="cof-wedge-pair" data-cof-idx="${w.idx}">
        <g class="cof-wedge cof-outer ${isWin ? 'in-key' : ''} ${isActiveMaj ? 'is-selected' : ''}"
          data-decoder-chord="${w.r}:maj" data-decoder-key="${w.idx}" role="button" tabindex="0"
          aria-label="${w.majorLabel} Major${majDeg ? ` (${majDeg})` : ''}">
          <path d="${wedgePath(cx, cy, rMid, rOuter, startDeg, endDeg)}" fill="${outerFill}" stroke="#ffffff" stroke-width="2"/>
          ${majDeg ? `<text x="${majDegPos.x.toFixed(1)}" y="${(majDegPos.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="${isActiveMaj ? '#3b2404' : w.idx === k ? '#c7f2eb' : isB7 ? '#a36108' : '#0f766e'}">${majDeg}</text>` : ''}
          <text x="${majPos.x.toFixed(1)}" y="${(majPos.y + 5.5).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="700" font-family="var(--font-sans)" fill="${outerTextFill}">${w.majorLabel}</text>
          ${isSongMaj ? `<circle cx="${majPos.x.toFixed(1)}" cy="${(majPos.y + 15).toFixed(1)}" r="3.2" fill="#e59a28"/>` : ''}
        </g>
        <g class="cof-wedge cof-inner ${isWin ? 'in-key' : ''} ${isActiveMin ? 'is-selected' : ''}"
          data-decoder-chord="${w.minorR}:min" data-decoder-minor-key="${w.idx}" role="button" tabindex="0"
          aria-label="${w.minorLabel} Minor${minDeg ? ` (${minDeg})` : ''}">
          <path d="${wedgePath(cx, cy, rInner, rMid, startDeg, endDeg)}" fill="${innerFill}" stroke="#ffffff" stroke-width="1.8"/>
          <text x="${minPos.x.toFixed(1)}" y="${(minPos.y + 3.8).toFixed(1)}" text-anchor="middle" font-size="11.2" font-weight="700" font-family="var(--font-sans)" fill="${innerTextFill}">${w.minorLabel}</text>
          ${minDeg ? `<text x="${minDegPos.x.toFixed(1)}" y="${(minDegPos.y + 3).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" font-family="var(--font-mono)" fill="${isActiveMin ? '#3b2404' : w.idx === k ? '#c7f2eb' : '#0f766e'}">${minDeg}</text>` : ''}
          ${isSongMin ? `<circle cx="${minPos.x.toFixed(1)}" cy="${(minPos.y + 11).toFixed(1)}" r="2.6" fill="#e59a28"/>` : ''}
        </g>
      </g>
    `;
  }).join('');

  // Rotating Noisy Clan Keyhole Window overlay framing [k-1 .. k+1] (90° arc from -45° to +45° rotated by k*30°)
  const keyholeArc = wedgePath(cx, cy, rInner - 2, rOuter + 4, -45, 45);
  const rotDeg = k * 30;

  return `
    <svg class="cof-svg" id="cofWheelSvg" viewBox="0 0 420 420" role="img" aria-label="Interactive Circle of Fifths Decoder centered on ${decoded.majorLabel} Major">
      <circle cx="${cx}" cy="${cy}" r="${rOuter + 8}" fill="#ffffff" stroke="#d5e1dc" stroke-width="1.5"/>
      ${wedgesSvg}
      <g class="cof-keyhole-mask" style="transform-origin: ${cx}px ${cy}px; transform: rotate(${rotDeg}deg);">
        <path d="${keyholeArc}" fill="none" stroke="#0f766e" stroke-width="3.6" stroke-linejoin="round" pointer-events="none"/>
      </g>
      <circle cx="${cx}" cy="${cy}" r="${rInner - 4}" fill="#14211e" stroke="#ffffff" stroke-width="3"/>
      <text x="${cx}" y="${cy - 18}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--font-mono)" fill="#78c4b8" letter-spacing="1.2">KEY WINDOW</text>
      <text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="22" font-weight="700" font-family="var(--font-sans)" fill="#ffffff">${decoded.majorLabel} / ${decoded.minorLabel}</text>
      <text x="${cx}" y="${cy + 27}" text-anchor="middle" font-size="11.5" font-weight="600" font-family="var(--font-mono)" fill="#f0c874">${decoded.sig === '0' ? 'No ♯/♭' : decoded.sig} · ${decoded.family[6].symbol}</text>
    </svg>
  `;
}
