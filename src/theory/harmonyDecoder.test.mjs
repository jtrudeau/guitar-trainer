import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CIRCLE_OF_FIFTHS,
  decodeCircleKey,
  analyzeProgression,
  renderCircleOfFifthsSvg
} from './harmonyDecoder.js';
import { parseChordProgressionText } from '../songs/chordParser.js';

test('decodeCircleKey returns accurate Noisy Clan diatonic families + bVII across keys', () => {
  assert.equal(CIRCLE_OF_FIFTHS.length, 12);

  // Key of G (index 1): I=G, ii=Am, iii=Bm, IV=C, V=D, vi=Em, vii°=F#°, bVII=F
  const keyG = decodeCircleKey(1);
  assert.equal(keyG.majorLabel, 'G');
  assert.equal(keyG.minorLabel, 'Em');
  assert.equal(keyG.byDegree.I.symbol, 'G');
  assert.equal(keyG.byDegree.IV.symbol, 'C');
  assert.equal(keyG.byDegree.V.symbol, 'D');
  assert.equal(keyG.byDegree.ii.symbol, 'Am');
  assert.equal(keyG.byDegree.iii.symbol, 'Bm');
  assert.equal(keyG.byDegree.vi.symbol, 'Em');
  assert.equal(keyG.byDegree.bVII.symbol, 'F');
  assert.equal(keyG.progressions.length, 5);

  // Key of A (index 3): bVII = G (Franklin's Tower!)
  const keyA = decodeCircleKey(3);
  assert.equal(keyA.byDegree.I.symbol, 'A');
  assert.equal(keyA.byDegree.bVII.symbol, 'G');
  assert.equal(keyA.byDegree.IV.symbol, 'D');

  const svg = renderCircleOfFifthsSvg(3);
  assert.match(svg, /cof-keyhole-mask/);
  assert.match(svg, /rotate\(90deg\)/);
  assert.match(svg, /A \/ F#m/);
});

test('analyzeProgression accurately detects Major, Natural/Harmonic Minor, and Mixolydian keys', () => {
  const axis = analyzeProgression(parseChordProgressionText('G | D | Em | C'));
  assert.equal(axis.keyLabel, 'G Major');
  assert.deepEqual(axis.romanNumerals.map(x => x.numeral), ['I', 'V', 'vi', 'IV']);

  const franklins = analyzeProgression(parseChordProgressionText('A | G | D | G'));
  assert.equal(franklins.keyLabel, 'A Mixolydian');
  assert.deepEqual(franklins.romanNumerals.map(x => x.numeral), ['I', 'bVII', 'IV', 'bVII']);

  const minorBlues = analyzeProgression(parseChordProgressionText('Bm7 | Em7 | Gmaj7 | F#7'));
  assert.equal(minorBlues.keyLabel, 'B Minor');
  assert.equal(minorBlues.romanNumerals[3].functionTag, 'Harmonic V7');
});
