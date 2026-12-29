import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { regions } from './instruments/regions.js';
import { nearestNote, setupInstrumentPicker, playSample, releaseSamples, recorded } from './instruments/sampler.js';

test('Every sample fits the local FLAC bank with silence between adjacent regions', () => {
  const bytes = readFileSync(new URL('./instruments/studio.flac', import.meta.url));
  assert.equal(bytes.toString('ascii',0,4), 'fLaC');
  // FLAC STREAMINFO includes the sample rate and 36-bit total sample count.
  const rate = bytes.readUIntBE(18,3) >> 4;
  const samples = bytes.readUIntBE(21,5) % (2 ** 36);
  assert.equal(rate,32000);
  let end = -1;
  for (const [start,length] of Object.values(regions)) {
    assert.ok(start - end > .099 && length > 0);
    end = start + length;
  }
  assert.ok(end * rate <= samples);
});

test('Triad notes stay on their own string, bass pitches and high guitar pitches stay in tune', () => {
  for (const [string,open] of [[1,59],[2,55],[3,50]]) {
    for (let fret=0;fret<=12;fret++) {
      const note = nearestNote('g',open+fret,string);
      assert.ok(note.key.startsWith('g'+string+'-'));
      const original = Number(note.key.split('-')[1]);
      assert.ok(Math.abs(original + 12*Math.log2(note.rate) - open - fret) < 1e-6);
    }
  }
  for (let n=28;n<=53;n++) assert.ok(nearestNote('b',n));
  assert.equal(nearestNote('g',84,0).rate,1);
  assert.equal(nearestNote('g',92,0),null);
});

test('Switching instruments is reversible, long notes cannot spill into adjacent samples and stop cancels delayed attacks', async t => {
  const option = {};
  const picker = { querySelector() { return option; } };
  const prev = globalThis.OfflineAudioContext;
  t.after(() => {
    if (prev) globalThis.OfflineAudioContext = prev;
    else delete globalThis.OfflineAudioContext;
  });
  globalThis.OfflineAudioContext = class { async decodeAudioData() { return {duration:122}; } };
  t.mock.method(globalThis,'fetch',async () => new Response(new ArrayBuffer(8)));
  await setupInstrumentPicker(picker);
  assert.equal(recorded(),true);
  const times = [];
  const ctx = {
    currentTime:1,
    createGain: () => ({connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}}),
    createBufferSource: () => ({context:ctx,playbackRate:{},connect(){},start(){},stop: t=>times.push(t)})
  };
  const note = nearestNote('g',53,3);
  assert.ok(playSample(ctx, {}, note, 2, 10, .2));
  assert.ok(times[0] <= 2 + regions[note.key][1]/note.rate);
  picker.value='synth';
  picker.onchange();
  assert.equal(playSample(ctx, {}, note, 2, 10, .2),false);
  releaseSamples();
  assert.equal(times[1],1);
});
