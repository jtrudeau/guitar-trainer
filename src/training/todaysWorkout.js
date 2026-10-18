import { NOTES, STRING_MIDI, STRING_NAMES } from '../theory/fretboardSolver.js';

export const WORKOUT_BLOCKS = [
  { id: 'fretboard', minutes: 4, title: 'Fretboard recall', subtitle: 'Five quick note-location questions.' },
  { id: 'progression', minutes: 7, title: 'Chord changes', subtitle: 'Keep the groove steady and move as little as you can.' },
  { id: 'lick', minutes: 7, title: 'Lick in context', subtitle: 'Listen, slow it down, then play it from memory.' },
  { id: 'reflection', minutes: 2, title: 'Make it yours', subtitle: 'Notice what improved and choose one thing to revisit.' },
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
  for (const char of text) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function shuffle(values, random) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function makeQuestion(random) {
  const stringIndex = Math.floor(random() * STRING_MIDI.length);
  const correctFret = Math.floor(random() * 13);
  const targetNote = NOTES[(STRING_MIDI[stringIndex] + correctFret) % 12];
  const distractors = shuffle(
    Array.from({ length: 13 }, (_, fret) => fret).filter(fret => fret % 12 !== correctFret % 12),
    random
  ).slice(0, 3);
  const choices = shuffle([correctFret, ...distractors], random);
  return {
    stringIndex,
    stringName: STRING_NAMES[stringIndex],
    targetNote,
    correctFret,
    choices,
  };
}

export function createFretboardQuiz(dayKey, reviewQuestion = null) {
  const random = seededRandom(hashText(dayKey));
  const questions = [];
  if (reviewQuestion && Number.isInteger(reviewQuestion.correctFret)) {
    questions.push({ ...reviewQuestion, choices: [...reviewQuestion.choices], isReview: true });
  }
  while (questions.length < 5) {
    const next = makeQuestion(random);
    if (!questions.some(q => q.stringIndex === next.stringIndex && q.correctFret === next.correctFret)) {
      questions.push(next);
    }
  }
  return questions;
}

export function getLocalDayKey(date = new Date()) {
  if (typeof date === 'string') return date.slice(0, 10);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function nextLocalDayKey(dayKey) {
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
  const reviewQuestion = reviewing.fretboard?.question || null;
  return {
    dayKey,
    status: 'planned',
    stepIndex: 0,
    elapsedSeconds: 0,
    startedAt: null,
    answers: [],
    questionIndex: 0,
    ratings: {},
    notes: '',
    reviewing,
    questions: createFretboardQuiz(dayKey, reviewQuestion),
    progressionSnapshot: reviewing.progression?.snapshot || null,
    lickSnapshot: reviewing.lick?.snapshot || null,
  };
}
