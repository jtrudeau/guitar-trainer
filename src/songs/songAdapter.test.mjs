import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADAPT_STARTER_EXAMPLES,
  parseChordSheetSections,
  parseAsciiTabBlock,
  adaptSongToLesson
} from './songAdapter.js';
import { buildSongSectionSequence } from '../studio/followAlong.js';

test('adaptSongToLesson converts Ultimate Guitar lyrics+chords sheets into decoded triad lessons', () => {
  const ex = ADAPT_STARTER_EXAMPLES[0];
  const sections = parseChordSheetSections(ex.rawText);
  assert.equal(sections.length, 2);
  assert.equal(sections[0].name, 'Verse');
  assert.equal(sections[1].name, 'Chorus');
  // Lyric lines must NOT pollute chords
  assert.deepEqual(sections[1].chords.map(c => c.symbol), ['C', 'D', 'Am', 'G']);

  const { song, analysis, error } = adaptSongToLesson({
    title: ex.title,
    artist: ex.artist,
    rawText: ex.rawText,
    bpm: ex.bpm,
    youtubeUrl: 'https://youtu.be/V_Z2ppB6C1E'
  });

  assert.equal(error, undefined);
  assert.equal(song.adapted, true);
  assert.equal(song.bars.length, 10);
  assert.ok(analysis.keyLabel.includes('G') || analysis.keyLabel.includes('E'));
  assert.equal(song.curatedYouTube.videoId, 'V_Z2ppB6C1E');
  assert.ok(song.sections.length >= 2);

  // Follow-Along builds cleanly from adapted song
  const seq = buildSongSectionSequence(song, 0, 3);
  assert.ok(seq.steps.length >= 20);
});

test('adaptSongToLesson parses 6-string ASCII TAB directly into playable bars', () => {
  const tabEx = ADAPT_STARTER_EXAMPLES[2];
  const bars = parseAsciiTabBlock(tabEx.rawText);
  assert.ok(bars && bars.length >= 1);
  assert.ok(bars[0].events.length >= 4);

  const { song, error } = adaptSongToLesson({
    title: tabEx.title,
    rawText: tabEx.rawText,
    bpm: 82
  });
  assert.equal(error, undefined);
  assert.ok(song.bars.length >= 1);
  assert.match(song.title, /Blues Turnaround/);
});

test('adaptSongToLesson rejects empty or pure-lyric input cleanly', () => {
  const empty = adaptSongToLesson({ rawText: '   ' });
  assert.ok(empty.error);
  const lyricsOnly = adaptSongToLesson({ rawText: 'Walking down the highway in the morning sun' });
  assert.ok(lyricsOnly.error);
});
