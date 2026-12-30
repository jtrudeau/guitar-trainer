// @ts-check
import {
  NOTES,
  STRING_MIDI,
  STRING_NAMES,
  getChordVoicingsOnStrings
} from '../theory/fretboardSolver.js';
import { computeFretboardViewBox } from './followAlong.js';

export const INTERVAL_SPECS = [
  { id: 'b3', semi: 3,  name: 'Minor 3rd',   short: 'b3', vibe: 'Bluesy, soulful minor color',      shape: 'Same string +3 frets, OR 1 string up & 2 frets back (1 back across 3G→2B).' },
  { id: '3',  semi: 4,  name: 'Major 3rd',   short: '3',  vibe: 'Bright chord-defining guide tone', shape: '1 string up & 1 fret back — EXCEPT 3G→2B where it sits on the SAME fret!' },
  { id: '4',  semi: 5,  name: 'Perfect 4th', short: '4',  vibe: 'Suspended lift / pentatonic anchor', shape: 'Directly 1 string up on the SAME fret (1 fret higher across 3G→2B).' },
  { id: '5',  semi: 7,  name: 'Perfect 5th', short: '5',  vibe: 'Rock-solid power-chord anchor',     shape: '1 string up & 2 frets higher (3 frets higher across 3G→2B).' },
  { id: '6',  semi: 9,  name: 'Major 6th',   short: '6',  vibe: 'Sweet Hendrix / Mayer / soul bell', shape: '2 strings up & 1 fret back (same fret when crossing 3G→2B).' },
  { id: 'b7', semi: 10, name: 'Flat 7th',    short: 'b7', vibe: 'Mixolydian / blues dominant pull',  shape: '2 strings up on the SAME fret (1 fret higher when crossing 3G→2B).' },
  { id: '7',  semi: 11, name: 'Major 7th',   short: '7',  vibe: 'Dreamy jazz / ballad shimmer',      shape: '2 strings up & 1 fret higher — just 1 fret below the Octave.' },
  { id: '8',  semi: 12, name: 'Octave',      short: '8',  vibe: 'Same note higher — instant landmark', shape: '2 strings up & 2 frets higher (3 frets higher when crossing 3G→2B!).' }
];

export const INTERVAL_BY_ID = Object.fromEntries(INTERVAL_SPECS.map(s => [s.id, s]));

export const TRIAD_STRING_SETS = [
  { id: '1,2,3', label: 'Middle (4D–3G–2B)', strings: [1, 2, 3] },
  { id: '0,1,2', label: 'Top (3G–2B–1e)',    strings: [0, 1, 2] },
  { id: '2,3,4', label: 'Warm (5A–4D–3G)',   strings: [2, 3, 4] }
];

export const VOICE_LEADING_DRILLS = [
  { id: 'vl-g-c-d',     label: 'G → C → D → G',       chords: [{ r: 7, q: 'maj' }, { r: 0, q: 'maj' }, { r: 2, q: 'maj' }, { r: 7, q: 'maj' }], anchorFret: 5 },
  { id: 'vl-bm-a-e-a',  label: 'Bm → A → E → A',      chords: [{ r: 11, q: 'min' }, { r: 9, q: 'maj' }, { r: 4, q: 'maj' }, { r: 9, q: 'maj' }], anchorFret: 5 },
  { id: 'vl-am-f-c-g',  label: 'Am → F → C → G',      chords: [{ r: 9, q: 'min' }, { r: 5, q: 'maj' }, { r: 0, q: 'maj' }, { r: 7, q: 'maj' }], anchorFret: 5 },
  { id: 'vl-a-g-d-g',   label: 'A → G → D → G (Mixo)',chords: [{ r: 9, q: 'maj' }, { r: 7, q: 'maj' }, { r: 2, q: 'maj' }, { r: 7, q: 'maj' }], anchorFret: 5 }
];

/**
 * Given a root anchor `{ s, f }` and an interval semitone offset, returns all comfortable
 * target positions within a 4-fret human hand box on higher (or same) strings.
 */
export function computeIntervalTargets(rootS, rootF, semi) {
  const rootMidi = STRING_MIDI[rootS] + rootF;
  const targetMidi = rootMidi + semi;
  const targets = [];

  for (let s = 0; s <= rootS; s++) {
    const f = targetMidi - STRING_MIDI[s];
    if (f >= 0 && f <= 15 && Math.abs(f - rootF) <= 4) {
      targets.push({
        s,
        f,
        midi: targetMidi,
        noteName: NOTES[targetMidi % 12],
        crossesB: rootS >= 2 && s <= 1
      });
    }
  }
  return targets;
}

/**
 * Returns the 3 canonical triad inversions (Root, 1st, 2nd) for a given chord & 3-string set.
 */
export function computeTriadInversions(root = 0, quality = 'maj', strings = [1, 2, 3]) {
  const voicings = getChordVoicingsOnStrings(root, quality, strings, false) || [];
  const labelMap = {
    Root: { invName: 'Root Position', bassHint: 'Root in bass (lowest string)' },
    '1st Inv': { invName: '1st Inversion', bassHint: '3rd in bass — super smooth lead-in' },
    '2nd Inv': { invName: '2nd Inversion', bassHint: '5th in bass — bright stacked triad' }
  };

  // Deduplicate by inversion keeping the cleanest lower-to-mid neck grip (and keep up to 4 across 0..14)
  const sorted = [...voicings].sort((a, b) => a.centerFret - b.centerFret);
  return sorted.slice(0, 4).map((v, idx) => {
    const meta = labelMap[v.inversion] || { invName: v.inversion || 'Triad', bassHint: '' };
    const ordered = [...v.notes].sort((a, b) => b.s - a.s);
    const frets = ordered.map(n => n.f);
    const minF = Math.max(0, Math.min(...frets) - 1);
    const maxF = Math.min(15, Math.max(minF + 6, Math.max(...frets) + 2));
    return {
      idx,
      inversion: v.inversion || 'Root',
      invName: meta.invName,
      bassHint: meta.bassHint,
      centerFret: v.centerFret,
      minFret: minF,
      maxFret: maxF,
      fretSummary: ordered.map(n => `${STRING_NAMES[n.s]}:${n.f}`).join(' · '),
      roleSummary: ordered.map(n => `${NOTES[(n.midi ?? STRING_MIDI[n.s] + n.f) % 12]}(${n.role})`).join(' – '),
      notes: ordered.map(n => ({
        ...n,
        midi: n.midi ?? STRING_MIDI[n.s] + n.f,
        noteName: NOTES[(n.midi ?? STRING_MIDI[n.s] + n.f) % 12]
      }))
    };
  });
}

/**
 * Finds real songs in the studio that apply a specific chord or key root!
 */
export function findSongsApplyingChord(songs = [], root, quality = null) {
  const matches = [];
  for (const song of songs) {
    const hasExact = (song.bars || []).some(
      b => b.chord?.r === root && (!quality || b.chord.q === quality || (quality === 'maj' && b.chord.q === 'dom7'))
    );
    if (hasExact) matches.push(song);
  }
  return matches.slice(0, 4);
}

/**
 * Generates a fresh Active Recall Interval Quiz prompt around friendly mid-neck roots.
 */
export function createIntervalQuizRound(prevIntervalId = null) {
  const roots = [
    { s: 5, f: 5 }, // A on 6E
    { s: 5, f: 3 }, // G on 6E
    { s: 4, f: 5 }, // D on 5A
    { s: 4, f: 3 }, // C on 5A
    { s: 4, f: 7 }, // E on 5A
    { s: 3, f: 5 }, // G on 4D
    { s: 3, f: 7 }, // A on 4D
    { s: 2, f: 5 }  // C on 3G (tests the B-string shift!)
  ];
  const pool = INTERVAL_SPECS.filter(sp => sp.id !== prevIntervalId);
  const spec = pool[Math.floor(Math.random() * pool.length)] || INTERVAL_SPECS[1];

  // Pick a root that has at least 1 comfortable target for this interval
  const shuffled = [...roots].sort(() => Math.random() - 0.5);
  for (const rt of shuffled) {
    const targets = computeIntervalTargets(rt.s, rt.f, spec.semi);
    if (targets.length) {
      const rootMidi = STRING_MIDI[rt.s] + rt.f;
      return {
        rootS: rt.s,
        rootF: rt.f,
        rootMidi,
        rootName: NOTES[rootMidi % 12],
        interval: spec,
        targets,
        status: 'waiting', // 'waiting' | 'correct' | 'wrong'
        feedback: '',
        lastAttempt: null
      };
    }
  }
  // Fallback
  const fallbackTargets = computeIntervalTargets(4, 5, 4);
  return {
    rootS: 4,
    rootF: 5,
    rootMidi: STRING_MIDI[4] + 5,
    rootName: 'D',
    interval: INTERVAL_BY_ID['3'],
    targets: fallbackTargets,
    status: 'waiting',
    feedback: '',
    lastAttempt: null
  };
}

/**
 * Evaluates a clicked fret (or live Spark 2 / Mic MIDI pitch) against the active Interval Quiz round.
 */
export function evaluateIntervalAttempt(round, { s = null, f = null, midi = null }) {
  if (!round) return { hit: false, message: '' };
  const hitMidi = midi !== null ? midi : s !== null && f !== null ? STRING_MIDI[s] + f : null;
  if (hitMidi === null) return { hit: false, message: '' };

  const diff = ((hitMidi - round.rootMidi) % 12 + 12) % 12;
  const wantMod = round.interval.semi % 12;
  const exactOctaveMatch = round.interval.semi === 12 ? hitMidi === round.rootMidi + 12 : diff === wantMod && hitMidi >= round.rootMidi;

  if (exactOctaveMatch) {
    const matched =
      (s !== null && f !== null ? round.targets.find(t => t.s === s && t.f === f) : null) ||
      round.targets[0];
    return {
      hit: true,
      matched,
      message: `Nailed it! ${NOTES[hitMidi % 12]} is the ${round.interval.name} (${round.interval.short}) of ${round.rootName}. ${round.interval.shape}`
    };
  }

  const NAMES_12 = ['Root (1)', 'b2', 'Major 2nd (2)', 'Minor 3rd (b3)', 'Major 3rd (3)', 'Perfect 4th (4)', 'Tritone (b5)', 'Perfect 5th (5)', 'Minor 6th (b6)', 'Major 6th (6)', 'Flat 7th (b7)', 'Major 7th (7)'];
  const actualLabel = NAMES_12[diff] || `${diff} semitones`;
  const delta = wantMod - diff;
  const hint =
    Math.abs(delta) === 1
      ? delta > 0
        ? 'Try 1 fret higher!'
        : 'Try 1 fret lower!'
      : `Look for ${round.interval.name} (${round.interval.short}): ${round.interval.shape}`;
  return {
    hit: false,
    message: `That was ${NOTES[hitMidi % 12]} (${actualLabel}). ${hint}`
  };
}

/**
 * Renders an interactive, clickable 3-Lane SVG Fretboard specifically for the Interval & Triad Gyms
 * (every fret cell is clickable so you can physically find intervals or test notes right on the neck!).
 */
export function renderInteractiveGymFretboard({
  minFret = 0,
  maxFret = 12,
  fullNeck = false,
  rootDot = null,       // { s, f, label }
  highlightDots = [],   // [{ s, f, label, tone: 'root' | 'target' | 'tone' | 'wrong' | 'hit' }]
  clickableCells = false,
  startViewBox = null,
  caption = ''
}) {
  const BOARD_LEFT_PAD = 42;
  const BOARD_FRET_W = 54;
  const BOARD_MAX_FRET = 16;
  const BOARD_TOP_PAD = 14;
  const BOARD_STRING_GAP = 32;
  const BOARD_NECK_H = 5 * BOARD_STRING_GAP + 24;
  const neckW = BOARD_MAX_FRET * BOARD_FRET_W;

  const targetBox = computeFretboardViewBox(minFret, maxFret, fullNeck);
  const initialBox = startViewBox || targetBox;
  const stringY = s => BOARD_TOP_PAD + 12 + s * BOARD_STRING_GAP;
  const fretX = f => (f === 0 ? BOARD_LEFT_PAD - 20 : BOARD_LEFT_PAD + (f - 0.5) * BOARD_FRET_W);

  const laneRects = `
    <rect x="${BOARD_LEFT_PAD}" y="${BOARD_TOP_PAD}" width="${neckW}" height="${BOARD_STRING_GAP * 2 + 2}" fill="#653b34"/>
    <rect x="${BOARD_LEFT_PAD}" y="${BOARD_TOP_PAD + BOARD_STRING_GAP * 2 + 2}" width="${neckW}" height="${BOARD_STRING_GAP * 2}" fill="#3d4364"/>
    <rect x="${BOARD_LEFT_PAD}" y="${BOARD_TOP_PAD + BOARD_STRING_GAP * 4 + 2}" width="${neckW}" height="${BOARD_STRING_GAP * 1.7}" fill="#2b4b45"/>
  `;

  const fretWires = Array.from({ length: BOARD_MAX_FRET + 1 }, (_, i) => {
    const x = BOARD_LEFT_PAD + i * BOARD_FRET_W;
    const isNut = i === 0;
    return `<line x1="${x}" y1="${BOARD_TOP_PAD}" x2="${x}" y2="${BOARD_TOP_PAD + BOARD_NECK_H}" stroke="${isNut ? '#f4eee4' : 'rgba(255,255,255,0.28)'}" stroke-width="${isNut ? 5 : 1.4}"/>`;
  }).join('');

  const inlayFrets = new Set([3, 5, 7, 9, 12, 15]);
  const fretLabels = Array.from({ length: BOARD_MAX_FRET }, (_, i) => {
    const f = i + 1;
    const cx = BOARD_LEFT_PAD + (i + 0.5) * BOARD_FRET_W;
    const inlay = inlayFrets.has(f)
      ? f === 12
        ? `<circle cx="${cx}" cy="${stringY(1.5)}" r="4.5" fill="rgba(255,255,255,0.16)"/><circle cx="${cx}" cy="${stringY(3.5)}" r="4.5" fill="rgba(255,255,255,0.16)"/>`
        : `<circle cx="${cx}" cy="${stringY(2.5)}" r="4.5" fill="rgba(255,255,255,0.16)"/>`
      : '';
    return `${inlay}<text x="${cx}" y="${BOARD_TOP_PAD + BOARD_NECK_H + 18}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#5b6863" font-family="var(--font-mono)">${f}</text>`;
  }).join('');

  const stringsSvg = Array.from({ length: 6 }, (_, s) => {
    const y = stringY(s);
    return `<line x1="${BOARD_LEFT_PAD}" y1="${y}" x2="${BOARD_LEFT_PAD + neckW}" y2="${y}" stroke="rgba(255,255,255,0.42)" stroke-width="${1.1 + s * 0.28}"/>`;
  }).join('');

  // Invisible interactive hitboxes for every (string, fret) so users can click ANY fret on the neck!
  let hitboxesSvg = '';
  if (clickableCells) {
    const cells = [];
    for (let s = 0; s < 6; s++) {
      const cy = stringY(s);
      for (let f = 0; f <= 15; f++) {
        const cx = fretX(f);
        const w = f === 0 ? 34 : BOARD_FRET_W - 4;
        cells.push(
          `<rect class="gym-fret-cell" x="${cx - w / 2}" y="${cy - 15}" width="${w}" height="30" rx="5" fill="transparent" data-gym-fret="${s}:${f}" role="button" tabindex="0" aria-label="${STRING_NAMES[s]} fret ${f} (${NOTES[(STRING_MIDI[s] + f) % 12]})"/>`
        );
      }
    }
    hitboxesSvg = cells.join('');
  }

  const allDots = [...highlightDots];
  if (rootDot) allDots.push({ ...rootDot, tone: 'root' });

  const dotsSvg = allDots
    .map(d => {
      const cx = fretX(d.f);
      const cy = stringY(d.s);
      const fill =
        d.tone === 'root'
          ? '#0f766e'
          : d.tone === 'hit'
          ? '#15803d'
          : d.tone === 'wrong'
          ? '#dc2626'
          : d.tone === 'target'
          ? '#e59a28'
          : '#ffffff';
      const stroke =
        d.tone === 'root'
          ? '#d2f4ee'
          : d.tone === 'target' || d.tone === 'hit'
          ? '#fff3d6'
          : '#26332f';
      const textFill = d.tone === 'root' || d.tone === 'hit' || d.tone === 'wrong' ? '#ffffff' : '#182420';
      return `
        <g class="fa-neck-dot ${d.tone === 'target' || d.tone === 'hit' ? 'is-playing' : ''}" data-gym-fret="${d.s}:${d.f}" role="button" tabindex="0">
          ${d.tone === 'target' || d.tone === 'hit' ? `<circle class="fa-dot-ring" cx="${cx}" cy="${cy}" r="17.5" fill="none" stroke="${d.tone === 'hit' ? '#4ade80' : '#f7c86a'}" stroke-width="2.5" opacity="0.95"/>` : ''}
          <circle class="fa-dot-main" cx="${cx}" cy="${cy}" r="13" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <text x="${cx}" y="${cy + 4.2}" text-anchor="middle" font-size="11" font-weight="700" font-family="var(--font-sans)" fill="${textFill}">${d.label}</text>
        </g>
      `;
    })
    .join('');

  const rangeLabel = fullNeck ? 'FULL NECK · FRETS 0–15' : `FRETBOARD · FRETS ${minFret}–${maxFret}`;

  return `
    <div class="fa-board-card ${fullNeck ? 'is-full-neck' : 'is-zoomed'}">
      <div class="fa-board-header">
        <div class="fa-card-kicker" style="margin:0;">${rangeLabel}${caption ? ` · ${caption}` : ''}</div>
        <div class="fa-neck-switcher" role="group" aria-label="Fretboard zoom mode">
          <button type="button" class="fa-zoom-pill ${!fullNeck ? 'is-active' : ''}" data-fa-neck-mode="zoomed">🔍 Zoomed (${minFret}–${maxFret})</button>
          <button type="button" class="fa-zoom-pill ${fullNeck ? 'is-active' : ''}" data-fa-neck-mode="full">🎸 Full Neck</button>
        </div>
      </div>
      <div class="fa-board-stage">
        <div class="fa-string-rail" aria-hidden="true">
          <span>e</span><span>B</span><span>G</span><span>D</span><span>A</span><span>E</span>
        </div>
        <div class="fa-board-wrap">
          <svg class="fa-board-svg" id="faBoardSvg" viewBox="${initialBox.join(' ')}" data-target-viewbox="${targetBox.join(' ')}" role="img" aria-label="Interactive training fretboard ${rangeLabel}">
            ${laneRects}
            ${fretWires}
            ${stringsSvg}
            <text x="${BOARD_LEFT_PAD - 20}" y="${BOARD_TOP_PAD + BOARD_NECK_H + 18}" text-anchor="middle" font-size="11" font-weight="600" fill="#5b6863" font-family="var(--font-mono)">0</text>
            ${fretLabels}
            ${hitboxesSvg}
            ${dotsSvg}
          </svg>
        </div>
      </div>
    </div>
  `;
}
