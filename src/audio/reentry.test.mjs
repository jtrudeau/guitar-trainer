import test from 'node:test';
import assert from 'node:assert/strict';
import { startReentry } from './reentry.js';

function setup(options = {}) {
  const clicks = [], markers = [], events = [];
  const destination = {};
  let disconnected = false;
  function source(list) {
    const node = {
      frequency: {}, offset: {}, connect() {},
      start(time) { this.startAt = time; },
      stop(time = 0) { this.stopAt = time; }
    };
    list.push(node);
    return node;
  }
  const ctx = {
    currentTime: 12,
    createConstantSource: () => source(markers),
    createOscillator: () => source(clicks),
    createGain: () => ({
      gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect(target) { this.output = target; },
      disconnect() { disconnected = this.output === destination; }
    })
  };
  const cancel = startReentry({
    ctx, destination, ...options,
    onBeat: (n, total) => events.push([n, total]), onDone: () => events.push('play')
  });
  return { clicks, markers, events, cancel, disconnected: () => disconnected };
}

test('95% tempo in triple meter, quiet subdivision adds no visual beat or time', () => {
  const bpm = 88 * 0.95;
  const { clicks, markers, events, disconnected } = setup({ beats: 3, bpm });
  const at = i => 12.025 + i * (60 / bpm);
  assert.deepEqual(clicks.map(c => c.startAt), [0, 1, 2, 2.5].map(at));
  assert.deepEqual(markers.map(m => m.stopAt), [0, 1, 2, 3].map(at));
  assert.deepEqual(events, []);
  for (const m of markers) m.onended();
  assert.deepEqual(events, [[1,3], [2,3], [3,3], 'play']);
  assert.ok(disconnected());
});

test('straight count leaves the full last beat clear', () => {
  const { clicks, markers } = setup({ pickup: false });
  assert.equal(clicks.length, 4);
  assert.equal(markers.at(-1).stopAt - clicks.at(-1).startAt, 0.75);
});

test('cancel silences pending taps and invalidates already queued callbacks', () => {
  const { clicks, markers, events, cancel, disconnected } = setup();
  const queued = markers.map(m => m.onended);
  queued.shift()();
  cancel();
  cancel();
  queued.forEach(fn => fn());
  assert.deepEqual(events, [[1,4]]);
  assert.ok(disconnected());
  assert.ok([...clicks, ...markers.slice(1)].every(s => s.stopAt === 0 && s.onended === null));
});
