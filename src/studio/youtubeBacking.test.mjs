import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseYouTubeUrl,
  parseTimecode,
  formatTimecode,
  buildSmartYouTubeSearchUrl,
  describeYouTubeError,
  YouTubeBackingController,
  renderYouTubeBackingPanel
} from './youtubeBacking.js';
import { STARTER_SONGS } from '../songs/songLibrary.js';

test('parseYouTubeUrl extracts video IDs and optional start timestamps from all YouTube URL formats', () => {
  assert.deepEqual(parseYouTubeUrl('https://www.youtube.com/watch?v=v9yhHz_vTDE'), {
    videoId: 'v9yhHz_vTDE',
    startSec: 0
  });
  assert.deepEqual(parseYouTubeUrl('https://youtu.be/v9yhHz_vTDE?t=1m25s'), {
    videoId: 'v9yhHz_vTDE',
    startSec: 85
  });
  assert.deepEqual(parseYouTubeUrl('https://www.youtube.com/embed/v9yhHz_vTDE?start=42'), {
    videoId: 'v9yhHz_vTDE',
    startSec: 42
  });
  assert.deepEqual(parseYouTubeUrl('https://youtube.com/shorts/v9yhHz_vTDE'), {
    videoId: 'v9yhHz_vTDE',
    startSec: 0
  });
  assert.deepEqual(parseYouTubeUrl('v9yhHz_vTDE'), {
    videoId: 'v9yhHz_vTDE',
    startSec: 0
  });
  assert.equal(parseYouTubeUrl('https://example.com/not-youtube'), null);
  assert.equal(parseYouTubeUrl('short'), null);
});

test('parseTimecode and formatTimecode round-trip cleanly', () => {
  assert.equal(parseTimecode('1:25'), 85);
  assert.equal(parseTimecode('0:09'), 9);
  assert.equal(parseTimecode('120s'), 120);
  assert.equal(parseTimecode('2m05s'), 125);
  assert.equal(parseTimecode('bad'), null);
  assert.equal(formatTimecode(85), '1:25');
  assert.equal(formatTimecode(9), '0:09');
  assert.equal(formatTimecode(null), '');
});

test('buildSmartYouTubeSearchUrl tailors queries for songs and 3-lane chords', () => {
  const altheaUrl = buildSmartYouTubeSearchUrl(STARTER_SONGS[0]);
  assert.match(altheaUrl, /youtube\.com\/results\?search_query=/);
  assert.match(decodeURIComponent(altheaUrl), /A Mixolydian/i);
  assert.match(decodeURIComponent(altheaUrl), /88 bpm/i);

  const lanesUrl = buildSmartYouTubeSearchUrl(STARTER_SONGS[0], { kind: 'lanes', title: 'Bm · Three 2-String Lanes' });
  assert.match(decodeURIComponent(lanesUrl), /Bm guitar backing track/i);
});

test('YouTubeBackingController persists per-song tracks, speeds, A-B loops, and renders clean markup', t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const map = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: k => map.get(k) ?? null,
      setItem: (k, v) => map.set(k, v)
    }
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });

  const yt = new YouTubeBackingController();
  yt.syncContext('song-althea-mixolydian');
  assert.equal(yt.loadFromInput('not a url'), false);
  assert.ok(yt.error.length > 0);

  assert.equal(yt.loadFromInput('https://youtu.be/v9yhHz_vTDE?t=30'), true);
  assert.equal(yt.videoId, 'v9yhHz_vTDE');
  assert.equal(yt.loopA, 30);

  yt.setSpeed(0.75);
  yt.setLoopPoints(30, 52, true);

  // Switch to another song -> empty, switch back -> restored!
  yt.syncContext('song-franklins-roll');
  assert.equal(yt.videoId, null);

  yt.syncContext('song-althea-mixolydian');
  assert.equal(yt.videoId, 'v9yhHz_vTDE');
  assert.equal(yt.speed, 0.75);
  assert.equal(yt.loopA, 30);
  assert.equal(yt.loopB, 52);
  assert.equal(yt.loopEnabled, true);

  const html = renderYouTubeBackingPanel({ yt, song: STARTER_SONGS[0] });
  assert.match(html, /ytPlayerSlot/);
  assert.match(html, /Looping A–B/);
  assert.match(html, /0:30/);
  assert.match(html, /0:52/);
  assert.match(describeYouTubeError(150), /disabled embedding/i);
});
