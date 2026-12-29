import test from 'node:test';
import assert from 'node:assert/strict';
import { SongWorkbenchController } from '../songs/songWorkbench.js';
import { createDefaultMasteryState } from '../state/masteryStore.js';
import { PersonalStudioController } from './personalStudio.js';

function panel() {
  const events = {};
  return {
    addEventListener(name, handler) { events[name] = handler; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    click(selector, dataset = {}) {
      events.click({target: {closest: s => selector === s ? { dataset } : null}});
    }
  };
}

function session(t) {
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: {getItem: () => null, setItem() {}}
  });
  t.after(() => {
    if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
    else delete globalThis.localStorage;
  });
  t.mock.timers.enable({apis:['setTimeout']});
  const counts = [], starts = [], beats = [];
  const state = { appMode: 'play', litNotes: [], lickIndexByStyle: {} };
  const store = createDefaultMasteryState();
  const play = panel(), practice = panel(), path = panel(), library = panel();
  const band = opts => beats.push(opts);
  const bench = new SongWorkbenchController({
    getState: () => state, playNote() {}, playBandBackingBeat: band,
    startCountIn(o) { starts.push(o); return () => {}; },
    startReturnCountIn(o) { counts.push(o); return () => {}; }
  });
  const studio = new PersonalStudioController({
    masteryStore: store, songWorkbench: bench, pathContainer: path, libraryModal: library,
    practiceContainer: practice, playContainer: play, getAppState: () => state,
    getFretboardModel: () => ({transitions: []}), playBandBackingBeat: band,
    onModeChange(mode) {
      state.appMode = mode;
      if (mode === 'practice') studio.renderPractice();
      else studio.renderPlay();
    }
  });
  studio.practiceCountInOn = false;
  t.after(() => { studio.stopPractice(true); bench.stop(); });
  return { play, practice, path, library, studio, state, store, bench, counts, starts, beats };
}

test('Play → Practice isolates bars 7–8 and restores the paused passage with its original mix', t => {
  const { play, practice, studio, state, store, bench, counts, starts, beats } = session(t);
  const song = bench.getActiveSong();
  bench.selectSection(song.sections[1].id);
  bench.selectBar(6);
  bench.speedPercent = 95;
  bench.leadGuitarOn = false;
  bench.countInEnabled = false;
  bench.play();
  play.click('#playSendToPracticeBtn');
  assert.equal(state.appMode, 'practice');
  assert.equal(bench.isPlaying, false);
  assert.equal(state.stringSet, '1,2,3');
  assert.deepEqual(studio.practiceItem.barNumbers, [7,8]);
  assert.deepEqual(state.progression, [{r:4,q:'dom7'}, {r:9,q:'maj'}]);
  assert.match(practice.innerHTML, /Bar 7[\s\S]*E7[\s\S]*Bar 8/);
  assert.notEqual(studio.practiceItem.id, 'skill:changes:' + song.id);
  practice.click('#practiceStartBtn');
  assert.equal(beats[0].barIndex, 6);
  practice.click('#practiceBpmDown');
  Object.assign(bench, {speedPercent: 70, loopEnabled: false, leadGuitarOn: true, bandBackingOn: false});
  bench.selectBar(0);
  studio.playShowNeck = true;
  practice.click('#returnToPlayBtn');
  assert.equal(state.appMode,'play');
  assert.equal(studio.practicePlaying, false);
  assert.deepEqual([bench.activeBarIdx,bench.loopStartBar,bench.loopEndBar,bench.loopEnabled],[6,4,7,true]);
  assert.deepEqual([bench.speedPercent,bench.leadGuitarOn,bench.bandBackingOn,studio.playShowNeck],[95,false,true,false]);
  assert.equal(bench.isPaused, true);
  assert.equal(bench.isPlaying, false);
  assert.match(play.innerHTML, /PAUSED · BAR 7/);
  assert.equal(counts.length,0);
  play.click('#playStagePlayBtn');
  assert.match(play.innerHTML, /GET READY · BAR 7/);
  assert.match(play.innerHTML, /id="playStageCountInBtn" hidden/);
  assert.equal(counts.length,1);
  assert.deepEqual([counts[0].beats, counts[0].bpm],[4,84]);
  assert.equal(starts.length,0);
  counts[0].onDone();
  t.mock.timers.tick(1);
  assert.deepEqual([beats.at(-1).barIndex,beats.at(-1).bpm],[6,84]);
  assert.equal(bench.countInEnabled,false);
  assert.deepEqual(store.items, {});
});

test('A loop boundary rehearses the turnaround, and stopping during the return cancels the restart', t => {
  const { bench, studio, play, practice, counts, beats } = session(t);
  bench.selectBar(7);
  play.click('#playSendToPracticeBtn');
  assert.deepEqual(studio.practiceItem.barNumbers, [8,5]);
  practice.click('[data-start-practice-unlock]',{startPracticeUnlock:'1'});
  practice.click('[data-start-practice-unlock]',{startPracticeUnlock:'0'});
  assert.deepEqual(studio.practiceItem.barNumbers, [8,5]);
  practice.click('#returnCountInBtn');
  assert.equal(bench.countInBeat,1);
  assert.equal(bench.activeBarIdx,7);
  play.click('#playStagePlayBtn');
  counts[0].onDone();
  t.mock.timers.tick(4000);
  assert.equal(bench.isPlaying,false);
  assert.equal(beats.length,0);
});

test('My Path and Library link the first passage to its song, with a single count-in', t => {
  const { path, practice, library, bench, counts } = session(t);
  bench.selectBar(6);
  path.click('[data-start-practice-unlock]', { startPracticeUnlock:'0' });
  practice.click('#returnCountInBtn');
  assert.equal(bench.activeBarIdx,0);
  assert.equal(bench.loopStartBar,0);
  assert.equal(counts.length,1);
  const other = bench.songs[1];
  library.click('[data-lib-practice-song]', {libPracticeSong: other.id});
  practice.click('#returnCountInBtn');
  assert.equal(bench.getActiveSong().id,other.id);
  assert.equal(bench.activeBarIdx,0);
  assert.equal(counts.length,2);
  assert.equal(counts[1].bpm,64);
});

test('A missing local song never falls through to an unrelated starter tune', t => {
  const { bench, studio, play, practice } = session(t);
  bench.songs.unshift({...bench.songs[0],id:'gp-42'});
  bench.selectSong('gp-42');
  play.click('#playSendToPracticeBtn');
  bench.songs.shift();
  practice.click('#returnCountInBtn');
  assert.equal(bench.isPlaying,false);
  assert.equal(studio.missingSource(),true);
  assert.match(play.innerHTML,/reconnectSongInput/);
  assert.doesNotMatch(play.innerHTML,/playStagePlayBtn/);
  assert.equal(studio.ensurePracticeItem(),null);
});
