// The caller owns audio unlock, master volume, and playback after this single bar.
// Keep fractional BPM intact, including the player's speed adjustment.
export function startReentry({ ctx, destination, beats = 4, bpm = 80, pickup = true, onBeat, onDone }) {
  if (!Number.isInteger(beats) || beats < 1 || !Number.isFinite(bpm) || bpm <= 0) {
    throw new RangeError('Expected a positive beat count and tempo');
  }
  const step = 60 / bpm;
  const first = ctx.currentTime + 0.025;
  const bus = ctx.createGain();
  bus.connect(destination);
  const sources = new Set();
  let closed = false;

  function cancel() {
    if (closed) return;
    closed = true;
    bus.disconnect();
    for (const source of sources) {
      source.onended = null;
      source.stop();
    }
    sources.clear();
  }

  // Silent markers end on the same audio timeline as the clicks. Suspending
  // the context also suspends the visual count and the transport handoff.
  function mark(time, callback) {
    const marker = ctx.createConstantSource();
    marker.offset.value = 0;
    marker.connect(bus);
    sources.add(marker);
    marker.onended = () => {
      sources.delete(marker);
      if (!closed) callback();
    };
    marker.start(first - 0.01);
    marker.stop(time);
  }

  function tap(time, frequency, level) {
    const osc = ctx.createOscillator();
    const envelope = ctx.createGain();
    osc.frequency.value = frequency;
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(level, time + 0.002);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);
    osc.connect(envelope);
    envelope.connect(bus);
    sources.add(osc);
    osc.onended = () => sources.delete(osc);
    osc.start(time);
    osc.stop(time + 0.06);
  }

  for (let i = 0; i < beats; i++) {
    const time = first + i * step;
    tap(time, i === 0 ? 980 : 640, i === 0 ? 0.14 : 0.09);
    if (onBeat) mark(time, () => onBeat(i + 1, beats));
  }
  // A lighter "and" on the final beat leaves the incoming one to the song.
  if (pickup) tap(first + (beats - 0.5) * step, 640, 0.05);
  mark(first + beats * step, () => {
    cancel();
    onDone?.();
  });
  return cancel;
}
