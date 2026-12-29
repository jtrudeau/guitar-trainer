import { NOTES, QUALITIES } from '../theory/fretboardSolver.js';

export const WORKOUT_BLOCKS = [
  { id: 'fretboard', minutes: 4, title: 'Fretboard & interval warmup', subtitle: 'Three hands-on neck passes to lock in today’s root, guide tones, and shapes.' },
  { id: 'progression', minutes: 7, title: 'Chord changes', subtitle: 'Keep the groove steady and move as little as you can.' },
  { id: 'lick', minutes: 7, title: 'Lick in context', subtitle: 'Listen, slow it down, then play it from memory.' },
  { id: 'reflection', minutes: 2, title: 'Make it yours', subtitle: 'Notice what improved and choose one thing to revisit.' },
];

const WARMUP_QUALITIES = ['dom7', 'maj7', 'min7', 'maj', 'min'];
const WARMUP_ANCHORS = [3, 5, 7, 9];
const WARMUP_STRING_SETS = [
  { value: '1,2,3', label: '4D–3G–2B (Mid 3-String)' },
  { value: '0,1,2', label: '3G–2B–1e (Top 3-String)' },
  { value: '0,1,2,3', label: '4D–3G–2B–1e (Drop-2 4-String)' },
];

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashText(text) {
  let hash = 2166136261;
  for (const char of String(text)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createFretboardWarmup(dayKey, reviewWarmup = null) {
  if (
    reviewWarmup &&
    Number.isInteger(reviewWarmup.root) &&
    typeof reviewWarmup.quality === 'string' &&
    Array.isArray(reviewWarmup.drills) &&
    reviewWarmup.drills.length === 3
  ) {
    return {
      ...JSON.parse(JSON.stringify(reviewWarmup)),
      isReview: true,
    };
  }

  const random = seededRandom(hashText(dayKey));
  const root = Math.floor(random() * NOTES.length);
  const quality = WARMUP_QUALITIES[Math.floor(random() * WARMUP_QUALITIES.length)];
  const anchorFret = WARMUP_ANCHORS[Math.floor(random() * WARMUP_ANCHORS.length)];
  const nextZoneFret = anchorFret <= 5 ? anchorFret + 4 : anchorFret - 4;
  const stringSetChoice = WARMUP_STRING_SETS[Math.floor(random() * WARMUP_STRING_SETS.length)];

  const rootName = NOTES[root];
  const qualityInfo = QUALITIES[quality] || QUALITIES.dom7;
  const chordName = `${rootName}${qualityInfo.label}`;

  return {
    root,
    rootName,
    quality,
    chordName,
    anchorFret,
    nextZoneFret,
    stringSet: stringSetChoice.value,
    stringSetLabel: stringSetChoice.label,
    isReview: false,
    drills: [
      {
        id: 'roots-fifths',
        title: `Pass 1 · Root & 5th Anchor Scan (${chordName})`,
        instruction: `Find every ${rootName} (Root) and 5th inside the Fret ${anchorFret} Play Zone across all 6 strings. Fret each note on your guitar first, then strum or click the neck above to verify by ear.`,
        selfCheck: `You can play the low and high ${rootName} roots around Fret ${anchorFret} without hesitation.`,
        setup: {
          stage: 'foundation',
          root,
          quality,
          stringSet: 'all',
          voiceAnchorFret: anchorFret,
          activeIntervalMask: { '1': true, '3': false, '5': true, '7': false },
        },
      },
      {
        id: 'guide-tones',
        title: `Pass 2 · Guide-Tone Shell (1–3–7 on ${stringSetChoice.label})`,
        instruction: `Focus on ${stringSetChoice.label} at Fret ${anchorFret}. Locate the 3rd and 7th (or 5th for triads) that give ${chordName} its harmonic color, and arpeggiate the grip cleanly.`,
        selfCheck: `You can name which string holds the 3rd and hear its quality clearly.`,
        setup: {
          stage: 'foundation',
          root,
          quality,
          stringSet: stringSetChoice.value,
          voiceAnchorFret: anchorFret,
          activeIntervalMask: { '1': true, '3': true, '5': false, '7': true },
        },
      },
      {
        id: 'zone-shift',
        title: `Pass 3 · Two-Zone Connection (Fret ${anchorFret} ↔ Fret ${nextZoneFret})`,
        instruction: `Shift ${chordName} on ${stringSetChoice.label} from Fret ${anchorFret} to Fret ${nextZoneFret}. Alternate slowly between the two Play Zones, keeping your fretting hand relaxed.`,
        selfCheck: `Both positions ring cleanly and you can switch between Fret ${anchorFret} and Fret ${nextZoneFret} in time.`,
        setup: {
          stage: 'triads',
          root,
          quality,
          stringSet: stringSetChoice.value,
          voiceAnchorFret: nextZoneFret,
          activeIntervalMask: { '1': true, '3': true, '5': true, '7': true },
        },
      },
    ],
  };
}

export function getLocalDayKey(date = new Date()) {
  if (typeof date === 'string') return date.slice(0, 10);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function nextLocalDayKey(dayKey) {
  if (typeof dayKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) {
    return getLocalDayKey();
  }
  const [year, month, day] = dayKey.split('-').map(Number);
  const next = new Date(year, month - 1, day, 12);
  next.setDate(next.getDate() + 1);
  return getLocalDayKey(next);
}

export function getDueReviews(reviewQueue, dayKey) {
  return Object.fromEntries(
    Object.entries(reviewQueue || {}).filter(([, item]) => item && item.dueOn <= dayKey)
  );
}

export function createDailyWorkout(dayKey = getLocalDayKey(), reviewQueue = {}) {
  const reviewing = getDueReviews(reviewQueue, dayKey);
  const reviewWarmup = reviewing.fretboard?.warmup || null;
  return {
    dayKey,
    status: 'planned',
    stepIndex: 0,
    elapsedSeconds: 0,
    startedAt: null,
    drillIndex: 0,
    ratings: {},
    notes: '',
    reviewing,
    warmup: createFretboardWarmup(dayKey, reviewWarmup),
    progressionSnapshot: reviewing.progression?.snapshot || null,
    lickSnapshot: reviewing.lick?.snapshot || null,
  };
}

export function applyWorkoutRating(session, reviewQueue, blockId, rating, snapshot = null) {
  const block = WORKOUT_BLOCKS[session.stepIndex];
  if (!block || block.id !== blockId) return false;
  session.ratings[blockId] = rating;
  if (rating === 'review') {
    const review = { dueOn: nextLocalDayKey(session.dayKey) };
    if (blockId === 'fretboard') {
      review.warmup = JSON.parse(JSON.stringify(session.warmup));
    } else if (snapshot) {
      review.snapshot = JSON.parse(JSON.stringify(snapshot));
    }
    reviewQueue[blockId] = review;
  } else {
    delete reviewQueue[blockId];
  }
  session.stepIndex += 1;
  return true;
}
