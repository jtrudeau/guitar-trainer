import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INTERVAL_SPECS,
  computeIntervalTargets,
  computeTriadInversions,
  createIntervalQuizRound,
  evaluateIntervalAttempt,
  findSongsApplyingChord,
  renderInteractiveGymFretboard
} from './trainingGym.js';
import { STARTER_SONGS } from '../songs/songLibrary.js';

test('computeIntervalTargets accurately handles standard intervals and the 3G->2B shift', () => {
  // Major 3rd from A (5A fret 0 / 6E fret 5 -> 5A fret 4 = C#)
  const maj3FromA = computeIntervalTargets(5, 5, 4);
  assert.ok(maj3FromA.some(t => t.s === 4 && t.f === 4 && t.noteName === 'C#'));

  // Major 3rd from C on 3G fret 5 -> E sits on 2B fret 5 (SAME fret because of B-string tuning!)
  const maj3AcrossB = computeIntervalTargets(2, 5, 4);
  assert.ok(maj3AcrossB.some(t => t.s === 1 && t.f === 5 && t.noteName === 'E' && t.crossesB));
});

test('computeTriadInversions returns 3+ playable inversions across 4D-3G-2B and links to songs', () => {
  assert.equal(INTERVAL_SPECS.length, 8);
  const invs = computeTriadInversions(9, 'maj', [1, 2, 3]); // A major
  assert.ok(invs.length >= 3);
  const names = new Set(invs.map(i => i.inversion));
  assert.ok(names.has('Root') || names.has('1st Inv') || names.has('2nd Inv'));

  const matchingSongs = findSongsApplyingChord(STARTER_SONGS, 9, 'maj');
  assert.ok(matchingSongs.length >= 2);
});

test('Interval Quiz generates valid prompts and evaluates hits & misses accurately', () => {
  const round = createIntervalQuizRound();
  assert.ok(round.targets.length >= 1);
  const t0 = round.targets[0];
  const hit = evaluateIntervalAttempt(round, { s: t0.s, f: t0.f });
  assert.equal(hit.hit, true);
  assert.match(hit.message, /Nailed it/i);

  const wrong = evaluateIntervalAttempt(round, { s: t0.s, f: Math.min(15, t0.f + 1) });
  assert.equal(wrong.hit, false);
  assert.match(wrong.message, /fret/i);

  const html = renderInteractiveGymFretboard({
    minFret: 3,
    maxFret: 10,
    rootDot: { s: round.rootS, f: round.rootF, label: '1' },
    clickableCells: true
  });
  assert.match(html, /data-gym-fret=/);
  assert.match(html, /id="faBoardSvg"/);
});
