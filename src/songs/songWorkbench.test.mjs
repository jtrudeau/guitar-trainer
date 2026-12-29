import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPitchYIN, classifyAudioInputDevice } from '../hardware/sparkAudio.js';
import {
  parseChordSymbol,
  parseChordProgressionText,
  inferChordFromMidiNotes,
  analyzeNoteAgainstChord
} from './chordParser.js';
import {
  STARTER_SONGS,
  parseGuitarProBytes,
  createAudioTrackSong,
  renderBarsToAsciiTab
} from './songLibrary.js';

function synthGuitarTone(freq, sampleRate = 48000, length = 4096) {
  const buf = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    // Fundamental + realistic 2nd/3rd guitar harmonics
    buf[i] =
      0.55 * Math.sin(2 * Math.PI * freq * t) +
      0.28 * Math.sin(2 * Math.PI * freq * 2 * t) +
      0.12 * Math.sin(2 * Math.PI * freq * 3 * t);
  }
  return buf;
}

test('detectPitchYIN tracks standard guitar open strings within ±3 cents and rejects silence', () => {
  const targets = [
    { name: 'E', octave: 2, midi: 40, freq: 82.4069 },
    { name: 'A', octave: 2, midi: 45, freq: 110.0 },
    { name: 'G', octave: 3, midi: 55, freq: 195.9977 },
    { name: 'E', octave: 4, midi: 64, freq: 329.6276 }
  ];

  for (const t of targets) {
    const buf = synthGuitarTone(t.freq, 48000, 4096);
    const res = detectPitchYIN(buf, 48000, { minRms: 0.01 });
    assert.equal(res.detected, true, `Should detect ${t.name}${t.octave}`);
    assert.equal(res.midi, t.midi);
    assert.equal(res.noteName, t.name);
    assert.equal(res.octave, t.octave);
    assert.ok(Math.abs(res.cents) <= 3, `Expected ±3 cents for ${t.name}${t.octave}, got ${res.cents}`);
    assert.equal(res.isInTune, true);
  }

  const silence = new Float32Array(4096);
  const silentRes = detectPitchYIN(silence, 48000, { minRms: 0.01 });
  assert.equal(silentRes.detected, false);
});

test('classifyAudioInputDevice identifies Positive Grid Spark 2 USB audio interfaces', () => {
  const spark = classifyAudioInputDevice({ deviceId: 'abc', label: 'Positive Grid Spark 2 USB Audio' });
  assert.equal(spark.isSpark, true);
  assert.equal(spark.isUsbInterface, true);
  assert.match(spark.badge, /Spark/);

  const mic = classifyAudioInputDevice({ deviceId: 'def', label: 'MacBook Pro Microphone' });
  assert.equal(mic.isSpark, false);
  assert.equal(mic.isUsbInterface, false);
});

test('parseChordSymbol and parseChordProgressionText parse real-world chord charts cleanly', () => {
  assert.deepEqual(
    parseChordProgressionText('Bm | A | E7 | C#dim7 | G/B').map(c => ({ r: c.r, q: c.q })),
    [
      { r: 11, q: 'min' },
      { r: 9, q: 'maj' },
      { r: 4, q: 'dom7' },
      { r: 1, q: 'dim7' },
      { r: 7, q: 'maj' }
    ]
  );

  const cmaj7 = parseChordSymbol('Cmaj7');
  assert.equal(cmaj7.r, 0);
  assert.equal(cmaj7.q, 'maj7');

  const d9 = parseChordSymbol('D9');
  assert.equal(d9.r, 2);
  assert.equal(d9.q, 'dom7');
});

test('inferChordFromMidiNotes infers chords from raw MIDI sets and analyzes harmonic roles', () => {
  // A major triad (A2=45, E3=52, A3=57, C#4=61)
  const inferred = inferChordFromMidiNotes([45, 52, 57, 61]);
  assert.equal(inferred.r, 9);
  assert.equal(inferred.q, 'maj');

  // C# (61) over A major is the major 3rd -> guide tone
  const role = analyzeNoteAgainstChord(61, inferred);
  assert.equal(role.role, '3');
  assert.equal(role.category, 'guide');
});

test('STARTER_SONGS are valid and parseGuitarProBytes parses alphaTex/Guitar Pro scores cleanly', async () => {
  assert.equal(STARTER_SONGS.length, 16);
  for (const s of STARTER_SONGS) {
    assert.ok(s.bars.length >= 4);
    assert.ok(s.sections.length >= 2);
    const tab = renderBarsToAsciiTab(s.bars, 0, 3);
    assert.ok(tab.includes('6E'));
    assert.ok(tab.includes('1e'));
  }

  const tex = '\\title "Smoke Test Riff" \\artist "Joel" \\tempo 104 . (0.6 2.5 2.4).4 {ch "Em"} 3.6.4 0.5.4 2.5.4 | (3.6 2.5 0.4).2 {ch "G"} 0.3.2';
  const parsed = await parseGuitarProBytes(new TextEncoder().encode(tex), 'smoke.alphatex');
  assert.equal(parsed.title, 'Smoke Test Riff');
  assert.equal(parsed.bpm, 104);
  assert.equal(parsed.bars.length, 2);
  assert.equal(parsed.bars[0].chord.symbol, 'Em');
  assert.equal(parsed.bars[1].chord.symbol, 'G');
  // Verify alphaTab string 1 (low E) maps to Guitar Trainer string 5 (6E)
  const firstChordLowE = parsed.bars[0].events[0].notes.find(n => n.f === 0);
  assert.equal(firstChordLowE.s, 5);

  const audioSong = createAudioTrackSong({
    title: 'My Jam',
    filename: 'jam.mp3',
    audioUrl: 'blob:test',
    bpm: 90,
    chordText: 'G | D | Em | C'
  });
  assert.equal(audioSong.bars.length, 4);
  assert.equal(audioSong.bars[2].chord.symbol, 'Em');
});

import { getStageFretboardModel, extractPlayableVoicing } from '../theory/fretboardSolver.js';

test('playable grips across all 12 roots and 6 qualities never exceed a 4-fret human hand span', () => {
  const qualities = ['maj', 'min', 'dom7', 'maj7', 'min7', 'dim7'];
  const anchors = [2, 5, 8];
  const stringSets = ['all', '0,1,2,3', '1,2,3'];

  for (let root = 0; root < 12; root++) {
    for (const quality of qualities) {
      for (const anchor of anchors) {
        for (const stringSet of stringSets) {
          const model = getStageFretboardModel({
            stage: 'songs',
            root,
            quality,
            stringSet,
            voiceAnchorFret: anchor
          });
          assert.ok(model.playableVoicing.length >= 3, `Expected playable voicing for root ${root} ${quality} ${stringSet}`);
          const fretted = model.playableVoicing.map(n => n.f).filter(f => f > 0);
          const span = fretted.length > 1 ? Math.max(...fretted) - Math.min(...fretted) : 0;
          assert.ok(
            span <= 3,
            `Pretzel grip detected for root=${root} ${quality} anchor=${anchor} set=${stringSet}: frets=${fretted.join(',')} (span=${span}, must be <=3 for a 4-fret human hand box)`
          );
        }
      }
    }
  }
});

import {
  createDefaultMasteryState,
  recordPracticeCheckIn,
  getSongUnlockSkills,
  getMasterySummary,
  GRIP_STYLES
} from '../state/masteryStore.js';

test('masteryStore defaults to Easy 3-String Triads and tracks BPM mastery progression cleanly', () => {
  const store = createDefaultMasteryState();
  assert.equal(store.profile.gripStyle, 'triads');
  assert.equal(GRIP_STYLES[store.profile.gripStyle].stringSet, '1,2,3');

  const unlocks = getSongUnlockSkills(STARTER_SONGS[0], store);
  assert.equal(unlocks.length, 2);
  assert.equal(unlocks[0].kind, 'changes');
  assert.equal(unlocks[1].kind, 'lick');

  const itemId = unlocks[0].id;
  recordPracticeCheckIn(store, itemId, { bpm: 64, outcome: 'clumsy', targetBpm: 88 });
  assert.equal(store.items[itemId].status, 'learning');
  assert.equal(store.items[itemId].bestCleanBpm, null);

  recordPracticeCheckIn(store, itemId, { bpm: 72, outcome: 'clean', targetBpm: 88 });
  assert.equal(store.items[itemId].status, 'in_time');
  assert.equal(store.items[itemId].bestCleanBpm, 72);

  recordPracticeCheckIn(store, itemId, { bpm: 88, outcome: 'clean', targetBpm: 88 });
  assert.equal(store.items[itemId].status, 'mastered');
  assert.equal(store.items[itemId].bestCleanBpm, 88);

  const summary = getMasterySummary(store);
  assert.equal(summary.mastered, 1);
  assert.equal(summary.totalReps, 3);
});
