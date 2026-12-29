import test from 'node:test';
import assert from 'node:assert/strict';
import { chordLabel, gripDiagrams, motionCue } from './score.js';
import { computeVoiceTransitions } from '../theory/fretboardSolver.js';

const grip = (d, g, b) => ({ notes: [{s:3, f:d}, {s:2, f:g}, {s:1, f:b}] });
const a = grip(2,2,2), d = grip(0,2,3);

test('The score reads like TAB, marks open strings, and aligns the common A', () => {
  const [first, second] = gripDiagrams([a,d]);
  assert.match(second, /aria-label="2B fret 3, 3G fret 2, 4D fret 0"/);
  assert.match(second, /<circle cx="53"[^>]*fill="white"/);
  const middle = svg => [...svg.matchAll(/<circle cx="([^"]+)"/g)][1][1];
  assert.equal(middle(first),middle(second));
  assert.deepEqual(gripDiagrams([null]), ['']);
});

test('A to D highlights the anchored G string and an unchanged shape stays put', () => {
  assert.equal(chordLabel({r:9,q:'maj'}), 'A');
  assert.equal(motionCue(computeVoiceTransitions(a,d), {r:2,q:'maj'}), 'Keep 3G at fret 2 for D.');
  assert.equal(motionCue(computeVoiceTransitions(a,a), {r:9,q:'maj'}), 'Keep the same shape.');
});
