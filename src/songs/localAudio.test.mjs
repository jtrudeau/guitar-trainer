import test from 'node:test';
import assert from 'node:assert/strict';
import { SongWorkbenchController } from './songWorkbench.js';
import { createAudioTrackSong } from './songLibrary.js';

function setup(t) {
  const media = new EventTarget();
  Object.assign(media, {
    duration: 24, currentTime: 0, paused: true,
    play() { this.paused = false; return Promise.resolve(); },
    pause() { this.paused = true; }
  });
  const mounted = [];
  const frames = new Set();
  globalThis.document = {
    body: { append: node => mounted.push(node) },
    createElement(name) { assert.equal(name, 'audio'); return media; },
    querySelectorAll: () => []
  };
  globalThis.requestAnimationFrame = cb => { frames.add(cb); return cb; };
  globalThis.cancelAnimationFrame = cb => frames.delete(cb);
  t.after(() => {
    delete globalThis.document;
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
  });
  let countIn;
  const workbench = new SongWorkbenchController({
    container: { addEventListener() {}, querySelectorAll: () => [], querySelector: () => null },
    getState: () => ({}),
    startCountIn: ({ onDone }) => { countIn = onDone; return () => {}; }
  });
  const song = createAudioTrackSong({ filename: 'silence.wav', audioUrl: 'blob:local' });
  workbench.songs.push(song);
  workbench.selectSong(song.id);
  return { workbench, media, song, frames, mounted, finishCount: () => countIn() };
}

test('one local timeline survives redraws, count-in, pause, seek and resume at 75%', async t => {
  const { workbench, media, mounted, frames, finishCount } = setup(t);
  assert.deepEqual(mounted, [media]);
  workbench.countInEnabled = false;
  workbench.play();
  await Promise.resolve();
  assert.equal(media.paused, false);
  media.currentTime = 1.5;
  workbench.render();
  workbench.togglePause();
  assert.equal(media.paused, true);
  assert.equal(frames.size, 0);
  workbench.seekRecording(3);
  assert.equal(workbench.getActiveChord().symbol, 'G');
  workbench.speedPercent = 75;
  workbench.togglePause();
  await Promise.resolve();
  assert.equal(media.currentTime, 3);
  assert.equal(media.playbackRate, 0.75);
  assert.equal(frames.size, 1);
  workbench.stop();
  workbench.countInEnabled = true;
  workbench.play();
  assert.equal(media.paused, true);
  finishCount();
  await Promise.resolve();
  assert.equal(media.paused, false);
  assert.equal(frames.size, 1);
  assert.equal(workbench.audioEl, media);
  assert.equal(mounted.length, 1);
  workbench.stop();
});

test('unconfirmed examples do not loop the file and a confirmed chart rebuilds section boundaries', t => {
  const { workbench, media, song } = setup(t);
  assert.equal(song.chartConfirmed, false);
  media.currentTime = 12;
  workbench.syncAudioBar();
  assert.equal(media.currentTime, 12);
  const bpm = { value: '120', reportValidity: () => true };
  const chords = {
    value: 'A | X | D',
    setCustomValidity(error) { this.error = error; },
    reportValidity() { return !this.error; }
  };
  workbench.applyRecordingChart(bpm, chords);
  assert.equal(song.chartConfirmed, false);
  chords.value = 'A | D | G | D | E';
  workbench.applyRecordingChart(bpm, chords);
  assert.equal(song.chartConfirmed, true);
  assert.equal(song.sections[1].endBar, 4);
  assert.equal(media.currentTime, 0);
  workbench.seekRecording(2.1);
  assert.equal(workbench.getActiveChord().symbol, 'D');
  workbench.selectSection(song.sections[1].id);
  assert.equal(workbench.getActiveChord().symbol, 'E');
  assert.equal(media.currentTime, 8);
});

test('a cancelled count-in cannot restart a replaced song', async t => {
  const { workbench, media, finishCount } = setup(t);
  workbench.play();
  workbench.selectSong(workbench.songs[0].id);
  finishCount();
  await Promise.resolve();
  assert.equal(media.paused, true);
  assert.equal(workbench.isPlaying, false);
});

test('a rejected play request returns to stopped with a visible error, then retries', async t => {
  const { workbench, media, frames } = setup(t);
  workbench.countInEnabled = false;
  const play = media.play;
  media.play = () => Promise.reject(new Error('blocked'));
  workbench.play();
  await Promise.resolve();
  assert.equal(workbench.isPlaying, false);
  assert.equal(frames.size, 0);
  assert.match(workbench.container.innerHTML, /role="alert"/);
  media.play = play;
  workbench.play();
  await Promise.resolve();
  assert.equal(workbench.playbackError, '');
  assert.equal(media.paused, false);
  workbench.stop();
});

test('a malformed Guitar Pro import leaves the existing song and error available', async t => {
  const { workbench, song } = setup(t);
  const result = workbench.handleFileImport(new File(['bad file'], 'bad.gp5'));
  assert.equal(workbench.importing, true);
  assert.equal(await result, false);
  assert.equal(workbench.importing, false);
  assert.equal(workbench.getActiveSong(), song);
  assert.match(workbench.container.innerHTML, /role="alert"/);
});

test('Return counts one bar at the recording speed from beat one and keeps the same media element', async t => {
  const {workbench, media, mounted, song} = setup(t);
  workbench.setRecordingChart(song, 89, 'A | D | G | D | A | D | G | D');
  workbench.selectSection(song.sections[1].id);
  workbench.seekRecording(17.2);
  let cue;
  workbench.startReturnCountIn = opts => { cue = opts; return () => {}; };
  const position = { songId: song.id, bar: 6, start:4, end:7, loop:true, speed:95, lead:false, band:true, count:false };
  assert.equal(workbench.restorePosition(position), true);
  assert.equal(workbench.activeBarIdx, 6);
  assert.ok(Math.abs(media.currentTime - 16.179775) < 0.00001);
  workbench.play();
  assert.equal(media.paused,true);
  assert.equal(cue.beats,4);
  assert.equal(cue.bpm,84.55);
  cue.onDone();
  await Promise.resolve();
  assert.equal(media.paused,false);
  assert.equal(media.playbackRate,.95);
  assert.deepEqual(mounted,[media]);
  workbench.stop();
});

test('Reconnection rejects the wrong name or size and restores the confirmed chart only for the selected source', async t => {
  const {workbench, song} = setup(t);
  const link = {id:'audio-123', file:{name:'test.wav',size:3}, chart:{bpm:90, chordText:'A | D'}};
  assert.equal(await workbench.handleFileImport(new File(['abc'],'wrong.wav'), link),false);
  assert.equal(await workbench.handleFileImport(new File(['abcd'],'test.wav'), link),false);
  assert.equal(workbench.getActiveSong(),song);
  assert.equal(await workbench.handleFileImport(new File(['abc'],'test.wav'), link),true);
  const reopened = workbench.getActiveSong();
  assert.equal(reopened.id,link.id);
  assert.equal(reopened.chartConfirmed,true);
  assert.equal(reopened.bpm,90);
  assert.equal(reopened.bars.length,2);
  URL.revokeObjectURL(reopened.audioUrl);
});
