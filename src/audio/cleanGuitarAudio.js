// @ts-check
import { nearestNote, playSample, recorded, releaseSamples } from './instruments/sampler.js';
import { startReentry } from './reentry.js';
import { STRING_MIDI, QUALITIES, ALL_INTERVAL_NAMES } from '../theory/fretboardSolver.js';

let audioCtx = null;
let cabinetConvolver = null;
let dryBus = null;
let synthBus = null;
const synthVoices = new Set();
function startSynth(source, time) {
  synthVoices.add(source);
  source.onended = () => synthVoices.delete(source);
  source.start(time);
}
let wetBus = null;
let masterGain = null;
let masterCompressor = null;
let outputAnalyser = null;
let outputMeterBuf = null;
let masterVolume = 0.85; // 0..1 UI scale
let audioMuted = false;
let visualNoteListener = null;
let scheduledVisualTimers = [];

function applyMasterGain() {
  if (!masterGain || !audioCtx) return;
  // Scale 0..1 UI slider into a warm, speaker-friendly gain curve (up to 1.45x before soft limiter)
  const target = audioMuted ? 0.0001 : Math.max(0.0001, masterVolume * 1.45);
  try {
    masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
    masterGain.gain.setValueAtTime(target, audioCtx.currentTime);
  } catch (_) {
    masterGain.gain.value = target;
  }
}

export function setMasterVolume(vol01) {
  masterVolume = Math.max(0, Math.min(1, Number(vol01)));
  if (masterVolume > 0 && audioMuted) audioMuted = false;
  applyMasterGain();
  return masterVolume;
}

export function getMasterVolume() {
  return masterVolume;
}

export function setAudioMuted(muted) {
  audioMuted = Boolean(muted);
  applyMasterGain();
  return audioMuted;
}

export function isAudioMuted() {
  return audioMuted;
}

/**
 * Measures real-time PCM output peak right before audioCtx.destination (0..1).
 * Proves mathematically whether WebAudio is generating sound samples to the OS.
 */
export function getOutputLevel() {
  if (!outputAnalyser || !outputMeterBuf || !audioCtx || audioCtx.state !== 'running') return 0;
  outputAnalyser.getFloatTimeDomainData(outputMeterBuf);
  let peak = 0;
  for (let i = 0; i < outputMeterBuf.length; i++) {
    const abs = Math.abs(outputMeterBuf[i]);
    if (abs > peak) peak = abs;
  }
  return Math.min(1, peak);
}

export function getAudioStatus() {
  if (!audioCtx) {
    return {
      initialized: false,
      state: 'uninitialized',
      sampleRate: 0,
      volume: masterVolume,
      muted: audioMuted,
      outputLevel: 0
    };
  }
  return {
    initialized: true,
    state: audioCtx.state,
    sampleRate: audioCtx.sampleRate,
    volume: masterVolume,
    muted: audioMuted,
    outputLevel: getOutputLevel()
  };
}

/**
 * Unlocks/resumes WebAudio inside a direct user click gesture and returns a Promise
 * that resolves once AudioContext is running (or fails cleanly if blocked).
 */
export async function ensureAudioReady() {
  const ctx = initAudio();
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch (_) {}
  }
  applyMasterGain();
  return ctx;
}

export function setVisualNoteListener(fn) {
  visualNoteListener = fn;
}

export function clearScheduledAudioTimers() {
  releaseSamples();
  for (const voice of synthVoices) voice.stop();
  synthVoices.clear();
  scheduledVisualTimers.forEach(id => clearTimeout(id));
  scheduledVisualTimers = [];
}

export function triggerVisualNote({ s, f, midi, duration = 1.6, fromClick = false }) {
  if (visualNoteListener) {
    visualNoteListener({
      s,
      f,
      midi,
      duration,
      fromClick: Boolean(fromClick),
      startedAt: performance.now()
    });
  }
}

function createCabinetImpulse(ctx) {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * 0.65);
  const impulse = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const early = i < sampleRate * 0.015 ? Math.sin(i * 0.35) * 0.4 : 0;
      const decay = Math.exp(-t * 6.5);
      data[i] = ((Math.random() * 2 - 1) * 0.35 + early) * decay;
    }
  }
  return impulse;
}

export function initAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window['webkitAudioContext'];
    audioCtx = new AudioContextClass();

    masterCompressor = audioCtx.createDynamicsCompressor();
    masterCompressor.threshold.value = -14;
    masterCompressor.knee.value = 18;
    masterCompressor.ratio.value = 4;
    masterCompressor.attack.value = 0.004;
    masterCompressor.release.value = 0.14;

    masterGain = audioCtx.createGain();
    masterGain.gain.value = audioMuted ? 0.0001 : Math.max(0.0001, masterVolume * 1.45);

    dryBus = audioCtx.createGain();
    dryBus.gain.value = 0.92;
    // Match the oscillator bank to the quieter recorded instruments.
    // Count-in and imported recordings have their own volume path.
    synthBus = audioCtx.createGain();
    synthBus.gain.value = .53;
    synthBus.connect(dryBus);

    wetBus = audioCtx.createGain();
    wetBus.gain.value = 0.22;

    cabinetConvolver = audioCtx.createConvolver();
    cabinetConvolver.buffer = createCabinetImpulse(audioCtx);

    outputAnalyser = audioCtx.createAnalyser();
    outputAnalyser.fftSize = 512;
    outputMeterBuf = new Float32Array(outputAnalyser.fftSize);

    dryBus.connect(masterGain);
    cabinetConvolver.connect(wetBus);
    wetBus.connect(masterGain);
    masterGain.connect(masterCompressor);
    masterCompressor.connect(outputAnalyser);
    outputAnalyser.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Builds a tiny PCM WAV data URI for a warm guitar-like test chime so even if
 * a browser/webview behaves oddly with WebAudio, we can also test standard HTML5 <audio>.
 */
function playHtmlAudioFallbackPing() {
  try {
    const sampleRate = 22050;
    const dur = 0.55;
    const count = Math.floor(sampleRate * dur);
    const buffer = new ArrayBuffer(44 + count * 2);
    const view = new DataView(buffer);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + count * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, count * 2, true);
    for (let i = 0; i < count; i++) {
      const t = i / sampleRate;
      const env = Math.min(1, t / 0.01) * Math.exp(-t * 5.5);
      // Warm G4 + B4 + D5 triad chime
      const s =
        0.35 * Math.sin(2 * Math.PI * 392.0 * t) +
        0.25 * Math.sin(2 * Math.PI * 493.88 * t) +
        0.25 * Math.sin(2 * Math.PI * 587.33 * t);
      const val = Math.max(-1, Math.min(1, s * env * masterVolume));
      view.setInt16(44 + i * 2, Math.round(val * 32767), true);
    }
    const blob = new Blob([buffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);
    const el = new Audio(url);
    el.volume = audioMuted ? 0 : Math.max(0.1, masterVolume);
    el.onended = () => URL.revokeObjectURL(url);
    el.play().catch(() => URL.revokeObjectURL(url));
  } catch (_) {}
}

/**
 * Plays a warm, unmistakable 6-string test chord through the speakers
 * after awaiting AudioContext unlock, and returns live output diagnostics.
 */
export async function playSpeakerTestChord() {
  const ctx = await ensureAudioReady();
  const testVoicing = [
    { s: 5, f: 3 }, // G2
    { s: 4, f: 2 }, // B2
    { s: 3, f: 0 }, // D3
    { s: 2, f: 2 }, // A3 (9th)
    { s: 1, f: 3 }, // D4
    { s: 0, f: 3 }  // G4
  ];
  strumNotes(testVoicing, 2.2, 0.30, 0.02);
  if (ctx.state !== 'running') {
    playHtmlAudioFallbackPing();
  }
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(getAudioStatus());
    }, 180);
  });
}

/**
 * Plays a single guitar note (Karplus-Strong plucked string + warm electric pickup)
 * and lights up its (s, f) position on the fretboard at the exact moment it sounds.
 */
export function playCleanGuitarNote(midi, delaySec = 0, duration = 2.4, gainLevel = 0.22, coord = null) {
  const ctx = initAudio();
  const now = ctx.currentTime + delaySec;
  const freq = 440 * Math.pow(2, (midi - 69) / 12);

  if (coord && typeof coord.s === 'number' && typeof coord.f === 'number') {
    const fromClick = Boolean(coord.fromClick);
    if (delaySec <= 0.005) {
      triggerVisualNote({ s: coord.s, f: coord.f, midi, duration, fromClick });
    } else {
      const tid = setTimeout(() => {
        triggerVisualNote({ s: coord.s, f: coord.f, midi, duration, fromClick });
      }, Math.round(delaySec * 1000));
      scheduledVisualTimers.push(tid);
    }
  }

  if (recorded() && playSample(ctx, dryBus, nearestNote('g', midi, coord?.s), now,
    duration, gainLevel * 1.55)) return;
  const sampleRate = ctx.sampleRate;
  const totalSamples = Math.floor(sampleRate * duration);
  const ksBuffer = ctx.createBuffer(1, totalSamples, sampleRate);
  const out = ksBuffer.getChannelData(0);
  const period = Math.max(2, Math.round(sampleRate / freq));
  const ring = new Float32Array(period);

  let prev = 0;
  for (let i = 0; i < period; i++) {
    const raw = Math.random() * 2 - 1;
    ring[i] = 0.65 * raw + 0.35 * prev;
    prev = ring[i];
  }

  // Higher strings get a clearer sustain so thin strings ring out brightly
  const stretch = Math.min(0.9972, 0.9935 + Math.max(0, (midi - 50) * 0.0001));
  let idx = 0;
  for (let i = 0; i < totalSamples; i++) {
    const nextIdx = (idx + 1) % period;
    const sample = ring[idx];
    out[i] = sample;
    ring[idx] = ((sample + ring[nextIdx]) * 0.5) * stretch;
    idx = nextIdx;
  }

  const ksSource = ctx.createBufferSource();
  ksSource.buffer = ksBuffer;

  const bodyOsc = ctx.createOscillator();
  bodyOsc.type = 'triangle';
  bodyOsc.frequency.setValueAtTime(freq, now);

  const harmonicOsc = ctx.createOscillator();
  harmonicOsc.type = 'sine';
  harmonicOsc.frequency.setValueAtTime(freq * 2, now);
  harmonicOsc.detune.value = 3.5;

  const ksGain = ctx.createGain();
  ksGain.gain.value = 0.58;

  const bodyGain = ctx.createGain();
  bodyGain.gain.value = 0.52;

  const harmGain = ctx.createGain();
  harmGain.gain.value = 0.16;

  const safeDur = Math.max(0.18, Number(duration) || 1.2);
  const decayMid = Math.min(0.55, safeDur * 0.55);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(3800, now);
  filter.frequency.exponentialRampToValueAtTime(1150, now + decayMid);
  filter.Q.value = 1.05;

  const boostedGain = Math.min(0.65, gainLevel * 1.35);
  const noteGain = ctx.createGain();
  noteGain.gain.setValueAtTime(0.0001, now);
  noteGain.gain.linearRampToValueAtTime(boostedGain, now + 0.005);
  noteGain.gain.exponentialRampToValueAtTime(Math.max(0.001, boostedGain * 0.48), now + decayMid);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, now + safeDur);

  ksSource.connect(ksGain);
  ksGain.connect(filter);
  bodyOsc.connect(bodyGain);
  bodyGain.connect(filter);
  harmonicOsc.connect(harmGain);
  harmGain.connect(filter);

  filter.connect(noteGain);
  noteGain.connect(synthBus);
  noteGain.connect(cabinetConvolver);

  startSynth(ksSource, now);
  startSynth(bodyOsc, now);
  startSynth(harmonicOsc, now);

  ksSource.stop(now + safeDur + 0.02);
  bodyOsc.stop(now + safeDur + 0.02);
  harmonicOsc.stop(now + safeDur + 0.02);
}

/**
 * Synthesized Analog Drum & Bass Voices for Jamming
 */
function playKick(delaySec = 0, gainVal = 0.34) {
  const ctx = initAudio();
  const now = ctx.currentTime + delaySec;
  if (playSample(ctx, dryBus, { key: gainVal >= .30 ? 'kick-medium' : 'kick-soft' },
    now, .72, gainVal * 1.12)) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(125, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
  g.gain.setValueAtTime(gainVal, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
  osc.connect(g);
  g.connect(synthBus);
  startSynth(osc, now);
  osc.stop(now + 0.25);
}

function playRimSnare(delaySec = 0, isRim = true, gainVal = 0.18) {
  const ctx = initAudio();
  const now = ctx.currentTime + delaySec;

  const hit = isRim ? 'rim' : 'snare';
  const strength = gainVal >= .19 ? 'medium' : 'soft';
  if (playSample(ctx, dryBus, { key: hit + '-' + strength }, now + .009, .82,
    gainVal * (isRim ? 1.45 : 1.12))) return;
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(isRim ? 420 : 210, now);
  osc.frequency.exponentialRampToValueAtTime(130, now + 0.045);
  oscGain.gain.setValueAtTime(gainVal, now);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
  osc.connect(oscGain);
  oscGain.connect(synthBus);
  startSynth(osc, now);
  osc.stop(now + 0.08);

  const len = Math.floor(ctx.sampleRate * (isRim ? 0.045 : 0.12));
  const noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = isRim ? 1800 : 1200;
  const nGain = ctx.createGain();
  nGain.gain.value = gainVal * 0.7;
  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(synthBus);
  startSynth(noise, now);
}

function playHiHat(delaySec = 0, duration = 0.045, gainVal = 0.065) {
  const ctx = initAudio();
  const now = ctx.currentTime + delaySec;
  const pedal = duration <= .035;
  const key = (pedal ? 'pedal' : 'hat') + (gainVal >= .058 ? '-medium' : '-soft');
  if (playSample(ctx, dryBus, { key }, now, duration * 7, gainVal * (pedal ? 1 : 2.15))) return;
  const len = Math.floor(ctx.sampleRate * duration);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.3));
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 6500;

  const g = ctx.createGain();
  g.gain.setValueAtTime(gainVal, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(hp);
  hp.connect(g);
  g.connect(synthBus);
  startSynth(src, now);
}

function playBassNote(midi, delaySec = 0, duration = 0.8, gainVal = 0.24, coord = null) {
  const ctx = initAudio();
  const now = ctx.currentTime + delaySec;
  const freq = 440 * Math.pow(2, (midi - 69) / 12);

  if (coord && typeof coord.s === 'number' && typeof coord.f === 'number') {
    const tid = setTimeout(() => {
      triggerVisualNote({ s: coord.s, f: coord.f, midi, duration: Math.min(duration, 1.1) });
    }, Math.round(delaySec * 1000));
    scheduledVisualTimers.push(tid);
  }

  // Generated backing sits one octave below the original oscillator voicing.
  // Fretboard exercises with a string coordinate retain the exact written pitch.
  const bassMidi = coord ? midi : midi - 12;
  if (recorded() && playSample(ctx, dryBus, nearestNote('b', bassMidi), now,
    duration, gainVal * 1.25)) return;
  const osc = ctx.createOscillator();
  const sub = ctx.createOscillator();
  osc.type = 'triangle';
  sub.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  sub.frequency.setValueAtTime(freq, now);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(520, now);
  lp.frequency.exponentialRampToValueAtTime(190, now + duration * 0.7);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(gainVal, now + 0.012);
  g.gain.exponentialRampToValueAtTime(gainVal * 0.45, now + duration * 0.5);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(lp);
  sub.connect(lp);
  lp.connect(g);
  g.connect(synthBus);

  startSynth(osc, now);
  startSynth(sub, now);
  osc.stop(now + duration);
  sub.stop(now + duration);
}

/**
 * Strums the playable voicing (1 note per string from lowest string to highest 1e),
 * lighting up each string sequentially.
 */
export function strumNotes(playableVoicing, duration = 2.4, gain = 0.19, delayOffset = 0) {
  if (!playableVoicing || !playableVoicing.length) return;
  const ordered = [...playableVoicing].sort((a, b) => b.s - a.s); // Low E (5) -> High E (0)
  ordered.forEach((n, idx) => {
    playCleanGuitarNote(
      STRING_MIDI[n.s] + n.f,
      delayOffset + idx * (recorded() ? .016 : .042),
      duration,
      recorded() && idx === 0 ? gain * .90 : gain,
      { s: n.s, f: n.f }
    );
  });
}

/**
 * Arpeggiates notes from lowest pitch string up to thin 1e and back down,
 * supporting both 1-note-per-string voicings and full CAGED box arpeggios.
 */
export function arpeggiateNotes(notes, stepDelay = 0.20) {
  if (!notes || !notes.length) return;
  const ascending = [...notes].sort(
    (a, b) => (STRING_MIDI[a.s] + a.f) - (STRING_MIDI[b.s] + b.f)
  );
  const descending = ascending.length > 2 ? [...ascending].slice(1, -1).reverse() : [];
  const sequence = [...ascending, ...descending];

  sequence.forEach((n, idx) => {
    playCleanGuitarNote(
      STRING_MIDI[n.s] + n.f,
      idx * stepDelay,
      1.8,
      0.22,
      { s: n.s, f: n.f }
    );
  });
}

export function playMetronomeClick(isDownbeat, delaySec = 0) {
  const ctx = initAudio();
  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(isDownbeat ? 980 : 640, now);
  g.gain.setValueAtTime(isDownbeat ? 0.14 : 0.09, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
  osc.connect(g);
  g.connect(dryBus);
  osc.start(now);
  osc.stop(now + 0.06);
}

/**
 * Plays a crisp 4-beat (or N-beat) wooden stick count-in before a song/lick/groove starts
 * so the player has time to move their hands from trackpad to guitar neck.
 * Returns a cancel() function to abort cleanly if Stop is pressed mid-count-in.
 */
export function startReturnCountIn(options) {
  const ctx = initAudio();
  return startReentry({ ...options, ctx, destination: dryBus });
}

export function startCountIn({ beats = 4, bpm = 80, onBeat, onDone }) {
  ensureAudioReady();
  const beatMs = Math.round((60 / Math.max(30, bpm)) * 1000);
  const timers = [];
  let cancelled = false;

  for (let b = 0; b < beats; b++) {
    const tid = setTimeout(() => {
      if (cancelled) return;
      playMetronomeClick(b === 0, 0);
      if (onBeat) onBeat(b + 1, beats);
    }, b * beatMs);
    timers.push(tid);
  }

  const endTid = setTimeout(() => {
    if (cancelled) return;
    if (onDone) onDone();
  }, beats * beatMs);
  timers.push(endTid);

  return function cancelCountIn() {
    cancelled = true;
    timers.forEach(id => clearTimeout(id));
  };
}

/**
 * Clean Band-Only Backing Beat (Drums + Warm Bass ONLY — no competing synth guitar!)
 * Used in Song Workbench so the song's TAB/lead guitar stands out clearly and can be muted independently.
 */
export function playBandBackingBeat({
  beatIdx,
  barIndex = 0,
  beatsPerChord = 4,
  groovePattern = 'neosoul',
  chord,
  playableVoicing,
  bpm = 88,
  drumsEnabled = true
}) {
  const beatSec = 60 / Math.max(25, bpm);
  const swingEighth = beatSec * 0.58;
  const sixteenth = beatSec * 0.25;
  const trip = beatSec / 3;
  const b = beatIdx % 4;

  // Alternate emphasis by source bar. Returning from a drill always lands
  // on the same accent, even when the phrase wraps to the start of a loop.
  const response = recorded() && barIndex % 2 === 1;
  const accent = recorded() ? [1.08, .82, .96, .85][b] : 1;

  // Keep the generated root in E2..D#3, transposed down for the sampled bass.
  const rootPc = chord?.r ?? 0;
  const isMinor = chord?.q === 'min' || chord?.q === 'min7' || chord?.q === 'dim7';
  const fifthPc = (rootPc + (chord?.q === 'dim7' ? 6 : 7)) % 12;
  const thirdPc = (rootPc + (isMinor ? 3 : 4)) % 12;

  const toBassMidi = pc => {
    let m = 36 + pc;
    if (m < 40) m += 12;
    if (m > 53) m -= 12;
    return m;
  };
  const rootMidi = toBassMidi(rootPc);
  const fifthMidi = toBassMidi(fifthPc);
  const thirdMidi = toBassMidi(thirdPc);

  if (groovePattern === 'blues') {
    if (drumsEnabled) {
      playHiHat(0, 0.05, 0.065 * accent);
      playHiHat(trip * 2, 0.04, response && b === 3 ? .034 : 0.05);
      if (b === 0 || b === 2) playKick(0, 0.34);
      if (b === 1 || b === 3) playRimSnare(0, false, 0.19);
    }
    const bassNote = b === 0 ? rootMidi : b === 1 ? thirdMidi : b === 2 ? fifthMidi : rootMidi;
    playBassNote(bassNote, 0, beatSec * (response && b === 3 ? .62 : .9), .28 * accent, null);
    return;
  }

  if (groovePattern === 'travis') {
    if (drumsEnabled) {
      if (b === 0 || b === 2) playKick(0, 0.24);
      if (b === 1 || b === 3) playRimSnare(0, true, 0.14);
      playHiHat(0, 0.035, 0.045 * accent);
    }
    playBassNote(b % 2 === 0 ? rootMidi : fifthMidi, 0, beatSec * 0.85, 0.27 * accent, null);
    return;
  }

  if (groovePattern === 'ambient') {
    if (drumsEnabled && b === 0) playKick(0, 0.26);
    if (drumsEnabled && b === 2) playRimSnare(0, true, 0.12);
    if (b === 0) playBassNote(rootMidi, 0, beatSec * beatsPerChord * 0.9, 0.28, null);
    else if (b === 2) playBassNote(fifthMidi, 0, beatSec * 1.5, 0.22, null);
    return;
  }

  if (groovePattern === 'funk') {
    if (drumsEnabled) {
      for (let sub = 0; sub < 4; sub++) {
        playHiHat(sub * sixteenth, sub === 2 ? 0.05 : 0.03, sub % 2 === 0 ? 0.06 : 0.03);
      }
      if (b === 0) playKick(0, 0.36);
      if (b === 1 || b === 3) playRimSnare(0, false, 0.2);
      if (b === 2) playKick(sixteenth, 0.26);
    }
    if (b === 0) playBassNote(rootMidi, 0, beatSec * 0.75, 0.28, null);
    else if (b === 2) playBassNote(fifthMidi, 0, beatSec * 0.65, 0.24, null);
    return;
  }

  // Default warm pocket groove (neosoul / comp / jazz / etc.)
  if (drumsEnabled) {
    playHiHat(0, .04, .06 * accent);
    if (!(response && b === 3)) playHiHat(swingEighth, .045, .045 * accent);
    if (b === 0) playKick(0, 0.35);
    else if (b === 1) {
      playRimSnare(0, true, recorded() ? .17 : .2);
      if (!response) playKick(swingEighth, .24);
    } else if (b === 2) playKick(swingEighth * 0.45, 0.24);
    else if (b === 3) playRimSnare(0, true, 0.21);
  }
  if (b === 0) playBassNote(rootMidi, 0, beatSec * 1.6, 0.28, null);
  else if (b === 2) playBassNote(fifthMidi, recorded() ? swingEighth * .45 : swingEighth * .6,
    beatSec * (response ? .72 : 1), .23, null);
}

/**
 * Resolves Root, 3rd, 5th, and 7th/Color notes STRICTLY within the playable fret span
 * of `playableVoicing` so grooves never jump to far-off frets or play out-of-chord notes.
 */
function resolveInRangeGrooveVoices(chord, orderedLowToHigh) {
  if (!orderedLowToHigh || orderedLowToHigh.length === 0) {
    return {
      rootNote: { s: 5, f: 0 },
      thirdNote: { s: 3, f: 2 },
      fifthNote: { s: 4, f: 2 },
      colorNote: { s: 2, f: 1 }
    };
  }

  const frets = orderedLowToHigh.map(n => n.f);
  const minFret = Math.max(0, Math.min(...frets) - 1);
  const maxFret = Math.min(15, Math.max(...frets) + 1);
  const centerFret = frets.reduce((a, b) => a + b, 0) / frets.length;

  // 1. Prefer notes that already exist inside the active playableVoicing!
  const findInVoicing = pred => orderedLowToHigh.find(pred) || null;

  // 2. If a chord tone isn't in a 3-string voicing, find it on strings 5, 4, 3 ONLY if within [minFret, maxFret]
  const q = QUALITIES[chord.q] || QUALITIES.maj;
  const findInPlayableWindow = targetIntv => {
    const candidates = [];
    for (let s = 5; s >= 0; s--) {
      for (let f = minFret; f <= maxFret; f++) {
        const intv = ((STRING_MIDI[s] + f) - chord.r + 120) % 12;
        if (intv === targetIntv && q.intervals.includes(intv)) {
          candidates.push({
            s,
            f,
            role: q.names[intv] || ALL_INTERVAL_NAMES[intv],
            dist: Math.abs(f - centerFret) + (s >= 3 ? -0.3 : 0.2)
          });
        }
      }
    }
    candidates.sort((a, b) => a.dist - b.dist);
    return candidates[0] || null;
  };

  const isMinor = chord.q === 'min' || chord.q === 'min7' || chord.q === 'dim7';
  const thirdIntv = isMinor ? 3 : 4;
  const fifthIntv = chord.q === 'dim7' ? 6 : 7;
  const seventhIntv = chord.q === 'maj7' ? 11 : 10;

  const rootNote =
    findInVoicing(n => n.role === '1') ||
    findInPlayableWindow(0) ||
    orderedLowToHigh[0];

  const fifthNote =
    findInVoicing(n => n.role && n.role.includes('5')) ||
    findInPlayableWindow(fifthIntv) ||
    orderedLowToHigh[Math.min(1, orderedLowToHigh.length - 1)];

  const thirdNote =
    findInVoicing(n => n.role && n.role.includes('3')) ||
    findInPlayableWindow(thirdIntv) ||
    orderedLowToHigh[Math.min(1, orderedLowToHigh.length - 1)];

  const colorNote =
    findInVoicing(n => n.role && n.role.includes('7')) ||
    (q.hasSeventh ? findInPlayableWindow(seventhIntv) : null) ||
    orderedLowToHigh[orderedLowToHigh.length - 1];

  return { rootNote, thirdNote, fifthNote, colorNote };
}

/**
 * Schedules a complete beat of the selected Practice Feel or Band Jam Groove.
 * All tones are guaranteed to stay inside the active playable hand span.
 */
export function playGrooveStep({
  beatIdx,
  beatsPerChord,
  groovePattern,
  chord,
  playableVoicing,
  bpm,
  drumsEnabled = true
}) {
  const beatSec = 60 / Math.max(20, bpm);
  const halfBeat = beatSec * 0.5;
  const swingEighth = beatSec * 0.58;
  const sixteenth = beatSec * 0.25;
  const isDownbeat = beatIdx === 0;

  const voicing = playableVoicing && playableVoicing.length ? playableVoicing : [];
  const orderedLowToHigh = [...voicing].sort((a, b) => b.s - a.s);
  const upperStrings = orderedLowToHigh.filter(n => n.s <= 2); // 3G, 2B, 1e thin strings
  const midStrings = orderedLowToHigh.filter(n => n.s >= 1 && n.s <= 3); // 4D, 3G, 2B
  const targetTreble = upperStrings.length ? upperStrings : orderedLowToHigh.slice(-3);

  const { rootNote, thirdNote, fifthNote, colorNote } = resolveInRangeGrooveVoices(
    chord,
    orderedLowToHigh
  );

  const b = beatIdx % 4;

  // --- PRACTICE FEELS (DRONE, ARPEGGIATOR, STRUM & PICK, TWO-FEEL) ---

  // A. SLOW DRONE (Root + 5th + Sustained Voicing in Playable Zone)
  if (groovePattern === 'drone') {
    if (drumsEnabled) playMetronomeClick(isDownbeat);
    if (isDownbeat) {
      const holdDur = beatSec * beatsPerChord * 1.05;
      playBassNote(STRING_MIDI[rootNote.s] + rootNote.f, 0, holdDur, 0.25, rootNote);
      if (fifthNote && (fifthNote.s !== rootNote.s || fifthNote.f !== rootNote.f)) {
        playCleanGuitarNote(STRING_MIDI[fifthNote.s] + fifthNote.f, 0.03, holdDur, 0.18, fifthNote);
      }
      strumNotes(orderedLowToHigh, holdDur * 0.95, 0.16, 0.06);
    }
    return;
  }

  // B. BEAT ARPEGGIATOR (Sweeps low-to-high 1e and back across the voicing)
  if (groovePattern === 'arpeggio') {
    if (drumsEnabled) playMetronomeClick(isDownbeat);
    if (orderedLowToHigh.length > 0) {
      const asc = orderedLowToHigh;
      const desc = asc.length > 2 ? [...asc].slice(1, -1).reverse() : [];
      const cycle = [...asc, ...desc];
      const n1 = cycle[(beatIdx * 2) % cycle.length];
      const n2 = cycle[(beatIdx * 2 + 1) % cycle.length];
      if (n1) {
        playCleanGuitarNote(STRING_MIDI[n1.s] + n1.f, 0, beatSec * 1.3, 0.22, { s: n1.s, f: n1.f });
      }
      if (n2 && cycle.length > 1) {
        playCleanGuitarNote(STRING_MIDI[n2.s] + n2.f, halfBeat, beatSec * 1.2, 0.20, { s: n2.s, f: n2.f });
      }
    }
    return;
  }

  // C. STRUM & PICK ('comp')
  if (groovePattern === 'comp') {
    if (drumsEnabled) playMetronomeClick(isDownbeat);
    if (isDownbeat) {
      strumNotes(orderedLowToHigh, beatSec * 2.2, 0.20, 0);
    } else if (orderedLowToHigh.length > 0) {
      const idx = (orderedLowToHigh.length - 1 - ((beatIdx - 1) % orderedLowToHigh.length));
      const pick = orderedLowToHigh[Math.max(0, idx)];
      playCleanGuitarNote(STRING_MIDI[pick.s] + pick.f, 0, beatSec * 1.4, 0.19, { s: pick.s, f: pick.f });
    }
    return;
  }

  // D. TWO-FEEL BASS & CHORD ('two-feel')
  if (groovePattern === 'two-feel') {
    if (drumsEnabled) playMetronomeClick(isDownbeat);
    if (b === 0) {
      playBassNote(STRING_MIDI[rootNote.s] + rootNote.f, 0, beatSec * 1.8, 0.25, rootNote);
    } else if (b === 2) {
      playBassNote(STRING_MIDI[fifthNote.s] + fifthNote.f, 0, beatSec * 1.8, 0.22, fifthNote);
    } else {
      strumNotes(targetTreble, beatSec * 1.2, 0.18, 0);
    }
    return;
  }

  // --- BAND JAM GROOVES (100% In-Range Playable Tones) ---

  // 1. NEO-SOUL / LAID-BACK POCKET
  if (groovePattern === 'neosoul') {
    if (drumsEnabled) {
      playHiHat(0, 0.04, 0.06);
      playHiHat(swingEighth, 0.05, 0.045);
      if (b === 0) {
        playKick(0, 0.36);
      } else if (b === 1) {
        playRimSnare(0, true, 0.2);
        playKick(swingEighth, 0.28);
      } else if (b === 2) {
        playKick(swingEighth * 0.5, 0.26);
      } else if (b === 3) {
        playRimSnare(0, true, 0.22);
      }
    }

    if (b === 0) {
      playBassNote(STRING_MIDI[rootNote.s] + rootNote.f, 0, beatSec * 1.6, 0.25, rootNote);
      strumNotes(orderedLowToHigh, beatSec * 1.8, 0.19, 0.02);
    } else if (b === 1) {
      strumNotes(targetTreble, beatSec * 1.1, 0.17, swingEighth);
    } else if (b === 2) {
      playBassNote(STRING_MIDI[fifthNote.s] + fifthNote.f, swingEighth, beatSec * 0.9, 0.22, fifthNote);
    } else if (b === 3) {
      const topTwo = orderedLowToHigh.slice(-2);
      topTwo.forEach((n, idx) => {
        playCleanGuitarNote(STRING_MIDI[n.s] + n.f, idx * 0.18, beatSec * 1.1, 0.19, { s: n.s, f: n.f });
      });
    }
    return;
  }

  // 2. FUNK / DORIAN 16TH GROOVE
  if (groovePattern === 'funk') {
    if (drumsEnabled) {
      for (let sub = 0; sub < 4; sub++) {
        playHiHat(sub * sixteenth, sub === 2 ? 0.06 : 0.03, sub % 2 === 0 ? 0.065 : 0.035);
      }
      if (b === 0) playKick(0, 0.36);
      if (b === 1 || b === 3) playRimSnare(0, false, 0.2);
      if (b === 2) {
        playKick(sixteenth, 0.28);
        playKick(sixteenth * 3, 0.25);
      }
    }

    if (b === 0) {
      playBassNote(STRING_MIDI[rootNote.s] + rootNote.f, 0, beatSec * 0.8, 0.26, rootNote);
      strumNotes(orderedLowToHigh, beatSec * 0.65, 0.19, 0);
    } else if (b === 1) {
      strumNotes(targetTreble, sixteenth * 1.4, 0.16, sixteenth);
      strumNotes(targetTreble, sixteenth * 1.6, 0.18, sixteenth * 3);
    } else if (b === 2) {
      playBassNote(STRING_MIDI[fifthNote.s] + fifthNote.f, 0, halfBeat, 0.22, fifthNote);
      playBassNote(STRING_MIDI[colorNote.s] + colorNote.f, halfBeat, halfBeat, 0.21, colorNote);
    } else if (b === 3) {
      strumNotes(midStrings.length ? midStrings : targetTreble, halfBeat, 0.18, halfBeat);
    }
    return;
  }

  // 3. 12/8 SLOW BLUES SHUFFLE
  if (groovePattern === 'blues') {
    const trip = beatSec / 3;
    if (drumsEnabled) {
      playHiHat(0, 0.05, 0.065);
      playHiHat(trip * 2, 0.04, 0.05);
      if (b === 0 || b === 2) playKick(0, 0.34);
      if (b === 1 || b === 3) playRimSnare(0, false, 0.2);
    }

    if (b === 0) {
      playBassNote(STRING_MIDI[rootNote.s] + rootNote.f, 0, beatSec * 0.9, 0.25, rootNote);
      strumNotes(orderedLowToHigh, beatSec * 1.2, 0.19, 0);
    } else if (b === 1) {
      playBassNote(STRING_MIDI[thirdNote.s] + thirdNote.f, 0, beatSec * 0.9, 0.22, thirdNote);
      strumNotes(targetTreble, trip * 2, 0.16, trip * 2);
    } else if (b === 2) {
      playBassNote(STRING_MIDI[fifthNote.s] + fifthNote.f, 0, beatSec * 0.9, 0.23, fifthNote);
      strumNotes(midStrings.length ? midStrings : orderedLowToHigh, beatSec * 0.9, 0.17, 0);
    } else if (b === 3) {
      playBassNote(STRING_MIDI[colorNote.s] + colorNote.f, 0, beatSec * 0.9, 0.22, colorNote);
      strumNotes(targetTreble, trip * 1.8, 0.16, trip * 2);
    }
    return;
  }

  // 4. WALKING JAZZ / SWING COMPING
  if (groovePattern === 'jazz') {
    const swingOff = beatSec * 0.64;
    if (drumsEnabled) {
      playHiHat(0, 0.09, 0.06);
      if (b === 1 || b === 3) {
        playHiHat(swingOff, 0.05, 0.05);
        playRimSnare(0, true, 0.12);
      }
    }

    if (b === 0) {
      playBassNote(STRING_MIDI[rootNote.s] + rootNote.f, 0, beatSec * 0.95, 0.24, rootNote);
      strumNotes(orderedLowToHigh, beatSec * 1.1, 0.18, 0);
    } else if (b === 1) {
      playBassNote(STRING_MIDI[thirdNote.s] + thirdNote.f, 0, beatSec * 0.95, 0.22, thirdNote);
      strumNotes(orderedLowToHigh, beatSec * 1.3, 0.19, swingOff);
    } else if (b === 2) {
      playBassNote(STRING_MIDI[fifthNote.s] + fifthNote.f, 0, beatSec * 0.95, 0.23, fifthNote);
    } else if (b === 3) {
      playBassNote(STRING_MIDI[colorNote.s] + colorNote.f, 0, beatSec * 0.95, 0.22, colorNote);
      strumNotes(targetTreble, beatSec * 0.8, 0.15, swingOff);
    }
    return;
  }

  // 5. TRAVIS FINGERPICKING
  if (groovePattern === 'travis') {
    if (drumsEnabled && (b === 0 || b === 2)) {
      playKick(0, 0.2);
    }
    if (drumsEnabled && (b === 1 || b === 3)) {
      playHiHat(0, 0.035, 0.045);
    }

    const lowNote = orderedLowToHigh[0];
    const altLowNote = orderedLowToHigh[Math.min(1, orderedLowToHigh.length - 1)];
    const high1 = orderedLowToHigh[orderedLowToHigh.length - 1];
    const high2 = orderedLowToHigh[Math.max(0, orderedLowToHigh.length - 2)];

    const bassPick = b % 2 === 0 ? lowNote : altLowNote;
    const treblePick = b % 2 === 0 ? high2 : high1;

    if (bassPick) {
      playCleanGuitarNote(
        STRING_MIDI[bassPick.s] + bassPick.f,
        0,
        beatSec * 1.4,
        0.22,
        { s: bassPick.s, f: bassPick.f }
      );
    }
    if (treblePick) {
      playCleanGuitarNote(
        STRING_MIDI[treblePick.s] + treblePick.f,
        halfBeat,
        beatSec * 1.3,
        0.21,
        { s: treblePick.s, f: treblePick.f }
      );
    }
    return;
  }

  // 6. AMBIENT CHORD PAD & PULSE
  if (b === 0) {
    if (drumsEnabled) playKick(0, 0.26);
    playBassNote(STRING_MIDI[rootNote.s] + rootNote.f, 0, beatSec * beatsPerChord * 0.95, 0.22, rootNote);
    strumNotes(orderedLowToHigh, beatSec * beatsPerChord * 0.9, 0.17, 0.03);
  } else if (b === 2 && targetTreble.length > 0) {
    const top = targetTreble[targetTreble.length - 1];
    playCleanGuitarNote(STRING_MIDI[top.s] + top.f, 0, beatSec * 2.0, 0.18, { s: top.s, f: top.f });
  }
}

/**
 * Live Guitar Microphone (Autocorrelation) & WebMIDI listener.
 */
export class LiveGuitarInput {
  constructor({ onNoteOn, onPitchFrame }) {
    this.onNoteOn = onNoteOn;
    this.onPitchFrame = onPitchFrame;
    this.micActive = false;
    this.stream = null;
    this.sourceNode = null;
    this.analyser = null;
    this.rafId = null;
    this.lastDetectedMidi = null;
    this.lastNoteTime = 0;
    this.stableCount = 0;
    this.candidateMidi = null;
  }

  async toggleMic() {
    if (this.micActive) {
      this.stopMic();
      return false;
    }
    return await this.startMic();
  }

  async startMic() {
    const ctx = initAudio();
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    });
    this.sourceNode = ctx.createMediaStreamSource(this.stream);
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.sourceNode.connect(this.analyser);
    this.micActive = true;
    this.loopMic();
    return true;
  }

  stopMic() {
    this.micActive = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.sourceNode) {
      try { this.sourceNode.disconnect(); } catch (_) {}
    }
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
    }
    this.stream = null;
    this.sourceNode = null;
  }

  loopMic() {
    if (!this.micActive || !this.analyser || !audioCtx) return;
    const buf = new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(buf);

    const result = detectPitchAutocorrelation(buf, audioCtx.sampleRate);
    if (this.onPitchFrame) {
      this.onPitchFrame(result);
    }

    if (result && result.midi >= 38 && result.midi <= 84) {
      if (this.candidateMidi === result.midi) {
        this.stableCount++;
      } else {
        this.candidateMidi = result.midi;
        this.stableCount = 1;
      }

      const now = performance.now();
      const isNewAttack =
        this.stableCount >= 2 &&
        (result.midi !== this.lastDetectedMidi || now - this.lastNoteTime > 320);

      if (isNewAttack) {
        this.lastDetectedMidi = result.midi;
        this.lastNoteTime = now;
        if (this.onNoteOn) {
          this.onNoteOn({
            midi: result.midi,
            freq: result.freq,
            cents: result.cents,
            rms: result.rms,
            source: 'mic',
            timestamp: now
          });
        }
      }
    } else if (!result || result.rms < 0.012) {
      this.stableCount = 0;
      if (performance.now() - this.lastNoteTime > 240) {
        this.lastDetectedMidi = null;
      }
    }

    this.rafId = requestAnimationFrame(() => this.loopMic());
  }
}

function detectPitchAutocorrelation(buf, sampleRate) {
  let sumSq = 0;
  for (let i = 0; i < buf.length; i++) sumSq += buf[i] * buf[i];
  const rms = Math.sqrt(sumSq / buf.length);
  if (rms < 0.015) return null;

  const minLag = Math.floor(sampleRate / 1050);
  const maxLag = Math.min(buf.length - 2, Math.ceil(sampleRate / 72));

  let bestLag = -1;
  let bestCorr = 0;
  const halfLen = Math.floor(buf.length / 2);

  for (let lag = minLag; lag <= maxLag; lag++) {
    let num = 0, den1 = 0, den2 = 0;
    for (let i = 0; i < halfLen; i++) {
      const a = buf[i];
      const b = buf[i + lag];
      num += a * b;
      den1 += a * a;
      den2 += b * b;
    }
    const denom = Math.sqrt(den1 * den2);
    const corr = denom > 0 ? num / denom : 0;
    if (corr > 0.86 && corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
      if (corr > 0.93) break;
    }
  }

  if (bestLag <= 0) return null;
  const freq = sampleRate / bestLag;
  const exactMidi = 69 + 12 * Math.log2(freq / 440);
  const midi = Math.round(exactMidi);
  const cents = Math.round((exactMidi - midi) * 100);
  return { freq, midi, cents, clarity: bestCorr, rms };
}
