import { regions } from './regions.js';

const pitches = Object.keys(regions)
  .filter(key => /^[gb].*-\d+$/.test(key))
  .map(key => ({ key, midi: Number(key.split('-')[1]) }));

// Prefer the played string within two semitones, then choose a closer string
// for upper positions. Do not detune a sample by more than a major third.
export function nearestNote(instrument, midi, string) {
  let match = null, best = Infinity;
  for (const note of pitches) {
    if (note.key[0] !== instrument) continue;
    const distance = Math.abs(midi - note.midi);
    const same = instrument === 'g' && note.key.startsWith('g' + string + '-');
    const cost = distance - (same ? 2.5 : 0);
    if (distance <= 4 && cost < best) {
      match = { key: note.key, rate: 2 ** ((midi - note.midi) / 12) };
      best = cost;
    }
  }
  return match;
}

let buffer;
let enabled = false;
const voices = new Map();
export const recorded = () => enabled && !!buffer;

export async function setupInstrumentPicker(select) {
  const preference = 'gms.instruments';
  const option = select.querySelector('[value="recorded"]');
  let requested = 'recorded';
  try { requested = localStorage.getItem(preference) || requested; } catch {}
  select.onchange = () => {
    requested = select.value;
    enabled = requested === 'recorded';
    try { localStorage.setItem(preference, requested); } catch {}
  };
  try {
    const response = await fetch(new URL('./studio.flac', import.meta.url));
    if (!response.ok) throw new Error('Instrument bank unavailable');
    const decoder = new OfflineAudioContext(1, 1, 32000);
    const decoded = await decoder.decodeAudioData(await response.arrayBuffer());
    if (Object.values(regions).some(([start, len]) => start + len > decoded.duration)) {
      throw new Error('Incomplete instrument bank');
    }
    buffer = decoded;
    enabled = requested !== 'synth';
    option.textContent = 'Recorded';
    option.disabled = false;
    select.value = enabled ? 'recorded' : 'synth';
  } catch (error) {
    option.textContent = 'Recorded unavailable';
    select.title = 'Recorded sounds unavailable. Using synth. Reload to retry.';
    select.value = 'synth';
    console.warn(select.title, error);
  }
}

// Duration is in wall-clock seconds. Bound it by the pitch-adjusted slot so
// even the slowest possible practice pass cannot play an adjacent sample.
export function playSample(ctx, output, note, start, duration, level) {
  if (!recorded() || !note || !regions[note.key]) return false;
  const [offset, length] = regions[note.key];
  const rate = note.rate || 1;
  const seconds = Math.min(length / rate, Math.max(0.045, duration));
  const release = Math.min(0.075, seconds * 0.35);
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  gain.gain.setValueAtTime(level, start);
  gain.gain.setValueAtTime(level, start + seconds - release);
  gain.gain.linearRampToValueAtTime(0, start + seconds);
  source.connect(gain);
  gain.connect(output);
  voices.set(source, { gain, start });
  source.onended = () => voices.delete(source);
  source.start(start, offset);
  source.stop(start + seconds);
  return true;
}

export function releaseSamples() {
  for (const [source, { gain, start }] of voices) {
    const t = source.context.currentTime;
    if (start >= t) {
      source.stop(t);
      continue;
    }
    gain.gain.cancelScheduledValues(t);
    gain.gain.setTargetAtTime(0, t, 0.002);
    source.stop(t + 0.012);
  }
  voices.clear();
}
