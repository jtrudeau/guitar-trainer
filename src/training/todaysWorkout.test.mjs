import test from 'node:test';
import assert from 'node:assert/strict';
import { NOTES, STRING_MIDI } from '../theory/fretboardSolver.js';
import {
  WORKOUT_BLOCKS,
  createDailyWorkout,
  createFretboardQuiz,
  getDueReviews,
  getLocalDayKey,
  nextLocalDayKey,
} from './todaysWorkout.js';

test('daily session is a focused 20-minute workout', () => {
  assert.equal(WORKOUT_BLOCKS.reduce((sum, block) => sum + block.minutes, 0), 20);
  assert.equal(WORKOUT_BLOCKS.length, 4);
});

test('daily fretboard prompts are deterministic and their choices have one correct answer', () => {
  const quiz = createFretboardQuiz('2026-10-18');
  assert.deepEqual(quiz, createFretboardQuiz('2026-10-18'));
  assert.equal(quiz.length, 5);
  for (const question of quiz) {
    assert.equal(question.choices.length, 4);
    assert.equal(new Set(question.choices).size, 4);
    assert.ok(question.choices.includes(question.correctFret));
    assert.equal(
      NOTES[(STRING_MIDI[question.stringIndex] + question.correctFret) % 12],
      question.targetNote,
    );
  }
});

test('a missed fretboard question is repeated first in the next workout', () => {
  const missed = createFretboardQuiz('2026-10-18')[2];
  const next = createDailyWorkout('2026-10-19', {
    fretboard: { dueOn: '2026-10-19', question: missed },
    lick: { dueOn: '2026-10-19', snapshot: { title: 'A lick' } },
  });
  assert.deepEqual(next.questions[0].choices, missed.choices);
  assert.equal(next.questions[0].isReview, true);
  assert.equal(next.lickSnapshot.title, 'A lick');
  assert.deepEqual(Object.keys(next.reviewing).sort(), ['fretboard', 'lick']);
});

test('open string and twelfth fret never appear as competing correct answers', () => {
  for (let day = 1; day <= 365; day++) {
    for (const question of createFretboardQuiz(`practice-day-${day}`)) {
      const correctChoices = question.choices.filter(fret =>
        NOTES[(STRING_MIDI[question.stringIndex] + fret) % 12] === question.targetNote
      );
      assert.deepEqual(correctChoices, [question.correctFret]);
    }
  }
});

test('review scheduling respects the local calendar day', () => {
  assert.equal(nextLocalDayKey('2026-10-31'), '2026-11-01');
  assert.equal(getLocalDayKey('2026-10-18T23:00:00Z'), '2026-10-18');
  const queue = { fretboard: { dueOn: '2026-10-19' }, lick: { dueOn: '2026-10-18' } };
  assert.deepEqual(Object.keys(getDueReviews(queue, '2026-10-18')), ['lick']);
  assert.deepEqual(Object.keys(getDueReviews(queue, '2026-10-19')).sort(), ['fretboard', 'lick']);
});
