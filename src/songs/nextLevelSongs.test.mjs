import test from 'node:test';
import assert from 'node:assert/strict';
import { STARTER_SONGS, SONG_LANES } from './songLibrary.js';
import { computeVoiceLeadingChain, QUALITIES } from '../theory/fretboardSolver.js';
import { buildSongSectionSequence, renderInteractiveSvgTab, renderZoomedLaneFretboard } from '../studio/followAlong.js';
import { createDefaultMasteryState, getSongUnlockSkills } from '../state/masteryStore.js';

test('All 16 curated songs (4 originals + 12 Next-Level studies) are musically valid and Follow-Along ready', () => {
  assert.equal(STARTER_SONGS.length, 16);
  const ids = new Set();
  const validLanes = new Set(SONG_LANES.map(l => l.id).filter(id => id !== 'all'));
  const store = createDefaultMasteryState();

  for (const song of STARTER_SONGS) {
    assert.ok(!ids.has(song.id), `Duplicate song id: ${song.id}`);
    ids.add(song.id);
    assert.ok(validLanes.has(song.lane), `Invalid lane "${song.lane}" on ${song.id}`);
    assert.ok(song.unlocks && song.unlocks.length > 8, `Missing unlocks text on ${song.id}`);
    assert.match(song.curatedYouTube?.videoId || '', /^[A-Za-z0-9_-]{11}$/, `Missing curated YouTube ID on ${song.id}`);
    assert.ok(song.bpm >= 50 && song.bpm <= 140, `BPM out of range on ${song.id}`);
    assert.equal(song.bars.length, 8, `Expected 8 bars on ${song.id}`);
    assert.ok(song.sections.length >= 2, `Expected >=2 sections on ${song.id}`);

    for (const bar of song.bars) {
      assert.ok(bar.chord.r >= 0 && bar.chord.r <= 11, `Bad chord root in ${song.id} bar ${bar.barNum}`);
      assert.ok(QUALITIES[bar.chord.q], `Bad chord quality "${bar.chord.q}" in ${song.id} bar ${bar.barNum}`);
      assert.ok(bar.events.length >= 4, `Too few TAB events in ${song.id} bar ${bar.barNum}`);
      for (const ev of bar.events) {
        assert.ok(ev.beat >= 0 && ev.beat < 4, `Beat out of 4/4 bar in ${song.id} bar ${bar.barNum}`);
        assert.ok(ev.notes.length >= 1, `Empty event notes in ${song.id} bar ${bar.barNum}`);
        for (const n of ev.notes) {
          assert.ok(n.s >= 0 && n.s <= 5, `Invalid string ${n.s} in ${song.id}`);
          assert.ok(n.f >= 0 && n.f <= 15, `Invalid fret ${n.f} in ${song.id}`);
        }
      }
    }

    // Verify 4D-3G-2B triad chain solves cleanly for first 4 bars
    const first4 = song.bars.slice(0, 4).map(b => ({ r: b.chord.r, q: b.chord.q }));
    const chain = computeVoiceLeadingChain(first4, [1, 2, 3], song.anchorFret || 5);
    assert.equal(chain.length, 4);
    chain.forEach((v, i) => {
      assert.ok(v?.notes?.length === 3, `Expected 3-note triad for ${song.id} bar ${i + 1}`);
      const fretted = v.notes.map(n => n.f).filter(f => f > 0);
      if (fretted.length >= 2) {
        assert.ok(Math.max(...fretted) - Math.min(...fretted) <= 3, `Unplayable triad span in ${song.id} bar ${i + 1}`);
      }
    });

    // Verify Follow-Along renders both sections cleanly
    for (const sec of song.sections) {
      assert.ok(sec.startBar >= 0 && sec.endBar < song.bars.length && sec.startBar <= sec.endBar);
      const seq = buildSongSectionSequence(song, sec.startBar, sec.endBar);
      assert.ok(seq.steps.length >= 16, `Too few follow-along steps in ${song.id} ${sec.id}`);
      assert.match(renderInteractiveSvgTab(seq, 0), /fa-tab-svg/);
      assert.match(renderZoomedLaneFretboard(seq, 0, { fullNeck: false }), /FRETBOARD · FRETS/);
      assert.match(renderZoomedLaneFretboard(seq, 0, { fullNeck: true }), /FULL NECK · FRETS 0–15/);
    }

    // Verify paired practice unlocks resolve cleanly
    const unlocks = getSongUnlockSkills(song, store);
    assert.equal(unlocks.length, 2);
    assert.equal(unlocks[0].kind, 'changes');
    assert.equal(unlocks[1].kind, 'lick');
  }
});
