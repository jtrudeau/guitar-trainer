import test from 'node:test';
import assert from 'node:assert/strict';
import { PersonalStudioController } from './personalStudio.js';
import { SongWorkbenchController } from '../songs/songWorkbench.js';
import { createDefaultMasteryState, getSongUnlockSkills, loadMasteryState } from '../state/masteryStore.js';

// Exercise the delegated panel actions, actual clock callbacks and saved results.
function panel() {
  const handlers = new Map();
  const fields = new Map();
  return {
    addEventListener(type, handler) { handlers.set(type, handler); },
    querySelector(selector) {
      if (!fields.has(selector)) fields.set(selector, {});
      return fields.get(selector);
    },
    querySelectorAll() { return []; },
    input(id, value) {
      handlers.get('input')({ target: { id, value: String(value), matches: selector => selector === '#' + id } });
    },
    click(selector, dataset = {}) {
      handlers.get('click')({ target: { closest: s => s === selector ? { dataset } : null } });
    }
  };
}

function setup(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const storage = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { setItem: (k, v) => storage.set(k, v), getItem: k => storage.get(k) }
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  const clock = t.mock.timers;
  clock.enable({ apis: ['setTimeout', 'setInterval'] });
  const practice = panel(), play = panel();
  const state = { lickIndexByStyle: {}, litNotes: [] };
  const store = createDefaultMasteryState();
  const beats = [];
  let count;
  function startCountIn(opts) {
    count = opts;
    return () => { count = undefined; };
  }
  const workbench = new SongWorkbenchController({ getState: () => state, startCountIn });
  const studio = new PersonalStudioController({
    songWorkbench: workbench, masteryStore: store, practiceContainer: practice, playContainer: play,
    getAppState: () => state, getFretboardModel: () => ({}), startCountIn,
    playBandBackingBeat: ({ bpm }) => beats.push(bpm), playNote() {}
  });
  studio.practiceCountInOn = false;
  const skill = studio.ensurePracticeItem();
  return {
    clock, studio, practice, play, workbench, state, store, beats,
    count: () => count, result: () => store.items[skill.id],
    check: checkinOutcome => practice.click('[data-checkin-outcome]', { checkinOutcome }),
    label: () => practice.querySelector('.practice-bpm-stepper strong').textContent,
    tick: (n, ms = 952) => { for (let i = 0; i < n; i++) clock.tick(ms); }
  };
}

test('Practice keeps one 63 BPM pass while +5 queues 88, then runs at 88 and credits only completed beats', t => {
  const { practice, studio, beats, check, label, result, state, tick, clock } = setup(t);
  practice.click('#practiceStartBtn');
  for (let i = 0; i < 5; i++) practice.click('#practiceBpmUp');
  assert.match(label(), /63 BPM.*next.*88 BPM/);
  assert.equal(state.bpm, 63);
  tick(15);
  assert.deepEqual(beats, Array(16).fill(63));
  assert.equal(practice.querySelector('[data-checkin-outcome="clean"]').disabled, true);
  check('clean');
  check('mastered');
  assert.equal(result(), undefined);
  tick(1);
  assert.equal(label(), '88 BPM');
  assert.equal(state.bpm, 88);
  assert.equal(beats.at(-1), 88);
  clock.tick(681);
  assert.equal(beats.length, 17);
  clock.tick(1);
  assert.equal(beats.length, 18);
  check('mastered');
  assert.equal(result(), undefined);
  check('clean');
  assert.equal(result().bestCleanBpm, 63);
  assert.equal(result().status, 'in_time');
  assert.equal(loadMasteryState().items[studio.practiceItem.id].bestCleanBpm, 63);
  check('clean');
  assert.equal(result().sessionsCount, 1);
  tick(15, 682);
  studio.stopPractice();
  check('clean');
  assert.equal(result().bestCleanBpm, 88);
  assert.equal(result().status, 'mastered');
  assert.equal(label(), '93 BPM');
});

test('Editing the stopped tempo preserves the completed check-in and the selected next speed', t => {
  const { studio, practice, tick, check, result, label } = setup(t);
  studio.startPractice();
  tick(16);
  studio.stopPractice();
  practice.input('practiceBpmSlider', 88);
  assert.match(practice.querySelector('[data-checkin-outcome="clean"]').textContent, /63 BPM/);
  check('clean');
  assert.equal(result().bestCleanBpm, 63);
  assert.equal(label(), '88 BPM');
});

test('Count-in, freeze and resume never run two clocks or credit the next slider setting', t => {
  const { studio, practice, count, label, beats, tick, check, result } = setup(t);
  studio.practiceCountInOn = true;
  studio.startPractice();
  assert.equal(count().bpm, 63);
  practice.input('practiceBpmSlider', 93);
  tick(5);
  assert.equal(beats.length, 0);
  count().onDone();
  tick(3);
  studio.togglePracticePause();
  practice.click('#practiceBpmDown');
  tick(6);
  assert.equal(beats.length, 4);
  assert.match(label(), /63 BPM.*next.*88 BPM/);
  studio.togglePracticePause();
  tick(12);
  assert.deepEqual(beats, [...Array(16).fill(63), 88]);
  studio.stopPractice();
  check('clean');
  assert.equal(result().bestCleanBpm, 63);
});

test('A lick credits its scheduled tempo and switching drills drops any unlogged pass', t => {
  const { studio, workbench, store, practice, check, clock } = setup(t);
  const [changes, phrase] = getSongUnlockSkills(workbench.getActiveSong(), store);
  studio.loadPracticeItem(phrase);
  studio.startPractice();
  practice.input('practiceBpmSlider', 110);
  clock.tick(30000);
  check('clean');
  assert.equal(store.items[phrase.id].bestCleanBpm, phrase.startBpm);
  clock.tick(30000);
  clock.tick(30000);
  studio.loadPracticeItem(changes);
  check('clean');
  assert.equal(store.items[changes.id], undefined);
});

test('Play speed and log agree immediately and a neck-free count-in shows every beat', t => {
  const { studio, play, workbench, count } = setup(t);
  studio.playShowNeck = false;
  studio.renderPlay();
  assert.match(play.innerHTML, /id="playCountInBadge"/);
  play.input('playStageSpeedSlider', 95);
  assert.match(play.querySelector('.song-speed-field strong').textContent, /95%.*84 BPM/);
  assert.match(play.querySelector('#playLogCleanPassBtn').textContent, /84 BPM/);
  workbench.play();
  assert.equal(count().bpm, 84);
  const badge = play.querySelector('#playCountInBadge');
  for (let beat = 1; beat <= 4; beat++) {
    count().onBeat(beat, 4);
    assert.equal(badge.hidden, false);
    assert.match(badge.textContent, new RegExp(beat + ' / 4'));
  }
  count().onDone();
  assert.equal(badge.hidden, true);
});

test('Play keeps the pulse with the backing band muted', t => {
  const { workbench, clock } = setup(t);
  const pulses = [];
  workbench.countInEnabled = false;
  workbench.bandBackingOn = false;
  workbench.leadGuitarOn = false;
  workbench.onBeat = beat => pulses.push(beat);
  workbench.play();
  for (let i=0; i<4; i++) clock.tick(670);
  assert.deepEqual(pulses,[0,1,2,3]);
  workbench.stop();
  clock.tick(1000);
  assert.equal(pulses.length,4);
});

test('Practice follows a changed song instead of relabeling the old drill', t => {
  const { studio, workbench, store } = setup(t);
  const second = workbench.songs[1];
  store.profile.activeSongId = second.id;
  assert.equal(studio.ensurePracticeItem().id, 'skill:changes:' + second.id);
});
