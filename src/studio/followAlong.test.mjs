import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildThreeLaneTriadSequence,
  buildChordChangeSequence,
  buildLickSequence,
  buildSongSectionSequence,
  renderInteractiveSvgTab,
  renderZoomedLaneFretboard,
  renderNowPlayingCard,
  computeFretboardViewBox
} from './followAlong.js';
import { STARTER_SONGS } from '../songs/songLibrary.js';
import { LICKS_BY_STYLE } from '../lessons/licksLibrary.js';
import { computeVoiceLeadingChain } from '../theory/fretboardSolver.js';

test('buildThreeLaneTriadSequence produces 3 repeating 2-string lanes and Up & back down cleanly', () => {
  const cMaj = buildThreeLaneTriadSequence(0, 'maj', { upAndDown: false });
  assert.equal(cMaj.groups.length, 3);
  assert.equal(cMaj.steps.length, 9);
  assert.deepEqual(cMaj.steps.slice(0, 3).map(s => s.primary.noteName), ['C', 'E', 'G']);
  assert.deepEqual(cMaj.steps.slice(3, 6).map(s => s.primary.noteName), ['C', 'E', 'G']);
  assert.deepEqual(cMaj.steps.slice(6, 9).map(s => s.primary.noteName), ['C', 'E', 'G']);
  assert.equal(cMaj.minFret >= 5 && cMaj.maxFret <= 17, true);

  const upDown = buildThreeLaneTriadSequence(0, 'maj', { upAndDown: true });
  assert.equal(upDown.groups.length, 4);
  assert.equal(upDown.steps.length, 17);

  const tabHtml = renderInteractiveSvgTab(cMaj, 3);
  assert.match(tabHtml, /fa-tab-svg/);
  assert.match(tabHtml, /data-fa-step="3"/);
  assert.match(tabHtml, /Lane 2/);

  const boardHtml = renderZoomedLaneFretboard(cMaj, 3);
  assert.match(boardHtml, /FRETBOARD · FRETS/);
  assert.match(boardHtml, /Lane 1 \(E A\)/);
  assert.match(boardHtml, /Fast lane \(B e\)/);

  const nowHtml = renderNowPlayingCard(cMaj, 3);
  assert.match(nowHtml, /HEAR IT LANE BY LANE/);
  assert.match(nowHtml, /step through notes/);
});

test('Follow-Along renders SVG TAB and zoomed lane fretboard for Chord Changes, Licks, and Songs', () => {
  const prog = [
    { r: 11, q: 'min' },
    { r: 9, q: 'maj' },
    { r: 4, q: 'maj' },
    { r: 9, q: 'maj' }
  ];
  const chain = computeVoiceLeadingChain(prog, [1, 2, 3], 5);
  const changeSeq = buildChordChangeSequence(prog, chain, [1, 2, 3, 4]);
  assert.equal(changeSeq.groups.length, 4);
  assert.ok(changeSeq.steps.length >= 12);
  assert.match(renderInteractiveSvgTab(changeSeq, 0), /Bar 1 · Bm/);

  const lickSeq = buildLickSequence(LICKS_BY_STYLE.blues[0]);
  assert.ok(lickSeq.steps.length >= 6);
  assert.match(renderZoomedLaneFretboard(lickSeq, 1), /FRETBOARD · FRETS/);

  const songSeq = buildSongSectionSequence(STARTER_SONGS[0], 0, 3);
  assert.equal(songSeq.groups.length, 4);
  assert.ok(songSeq.steps.length >= 16);
  assert.match(renderNowPlayingCard(songSeq, 0), /HEAR IT BAR BY BAR/);
});

test('Animated fretboard zoom viewBox and Full Neck toggle compute valid coordinates and markup', () => {
  const cMaj = buildThreeLaneTriadSequence(0, 'maj');
  const zoomedBox = computeFretboardViewBox(cMaj.minFret, cMaj.maxFret, false);
  const fullBox = computeFretboardViewBox(cMaj.minFret, cMaj.maxFret, true);

  assert.equal(zoomedBox.length, 4);
  assert.equal(fullBox.length, 4);
  assert.equal(fullBox[0], 0);
  assert.ok(fullBox[2] > zoomedBox[2], 'Full neck viewBox should be wider than zoomed window');

  const fullBoardHtml = renderZoomedLaneFretboard(cMaj, 2, { fullNeck: true, startViewBox: zoomedBox });
  assert.match(fullBoardHtml, /FULL NECK · FRETS 0–15/);
  assert.match(fullBoardHtml, /fa-zone-frame/);
  assert.match(fullBoardHtml, /data-fa-neck-mode="zoomed"/);
  assert.match(fullBoardHtml, /data-fa-neck-mode="full"/);
  assert.match(fullBoardHtml, /data-target-viewbox=/);

  const tabHtml = renderInteractiveSvgTab(cMaj, 2);
  assert.match(tabHtml, /id="faPlayheadLine"/);
  assert.match(tabHtml, /id="faPlayheadCap"/);
  assert.match(tabHtml, /data-step-x=/);
});
