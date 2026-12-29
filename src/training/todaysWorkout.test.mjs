import test from 'node:test';
import assert from 'node:assert/strict';
import { NOTES } from '../theory/fretboardSolver.js';
import {
  WORKOUT_BLOCKS,
  applyWorkoutRating,
  createDailyWorkout,
  createFretboardWarmup,
  getDueReviews,
  getLocalDayKey,
  nextLocalDayKey,
} from './todaysWorkout.js';

test('daily session is a focused 20-minute workout', () => {
  assert.equal(WORKOUT_BLOCKS.reduce((sum, block) => sum + block.minutes, 0), 20);
  assert.equal(WORKOUT_BLOCKS.length, 4);
});

test('daily fretboard warmup is deterministic and provides three progressive neck passes', () => {
  const warmup = createFretboardWarmup('2026-10-18');
  assert.deepEqual(warmup, createFretboardWarmup('2026-10-18'));
  assert.equal(warmup.drills.length, 3);
  assert.equal(NOTES[warmup.root], warmup.rootName);
  assert.notEqual(warmup.anchorFret, warmup.nextZoneFret);
  for (const drill of warmup.drills) {
    assert.ok(drill.title.length > 0);
    assert.ok(drill.instruction.length > 0);
    assert.equal(drill.setup.root, warmup.root);
    assert.equal(drill.setup.quality, warmup.quality);
  }
});

test('a flagged fretboard warmup is preserved in the next workout when due', () => {
  const warmup = createFretboardWarmup('2026-10-18');
  const next = createDailyWorkout('2026-10-19', {
    fretboard: { dueOn: '2026-10-19', warmup },
    lick: { dueOn: '2026-10-19', snapshot: { title: 'A lick' } },
  });
  assert.equal(next.warmup.root, warmup.root);
  assert.equal(next.warmup.quality, warmup.quality);
  assert.equal(next.warmup.isReview, true);
  assert.equal(next.lickSnapshot.title, 'A lick');
  assert.deepEqual(Object.keys(next.reviewing).sort(), ['fretboard', 'lick']);
});

test('applyWorkoutRating advances steps and populates or clears reviewQueue', () => {
  const reviewQueue = {};
  const session = createDailyWorkout('2026-10-18', reviewQueue);

  assert.equal(applyWorkoutRating(session, reviewQueue, 'fretboard', 'review'), true);
  assert.equal(session.stepIndex, 1);
  assert.equal(reviewQueue.fretboard.dueOn, '2026-10-19');
  assert.equal(reviewQueue.fretboard.warmup.root, session.warmup.root);

  assert.equal(
    applyWorkoutRating(session, reviewQueue, 'progression', 'solid', { bpm: 72 }),
    true
  );
  assert.equal(session.stepIndex, 2);
  assert.equal(reviewQueue.progression, undefined);
});

test('review scheduling respects the local calendar day and guards malformed dayKeys', () => {
  assert.equal(nextLocalDayKey('2026-10-31'), '2026-11-01');
  assert.match(nextLocalDayKey('invalid'), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(getLocalDayKey('2026-10-18T23:00:00Z'), '2026-10-18');
  const queue = { fretboard: { dueOn: '2026-10-19' }, lick: { dueOn: '2026-10-18' } };
  assert.deepEqual(Object.keys(getDueReviews(queue, '2026-10-18')), ['lick']);
  assert.deepEqual(Object.keys(getDueReviews(queue, '2026-10-19')).sort(), ['fretboard', 'lick']);
});
