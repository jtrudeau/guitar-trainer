# Backing and output · 27 December 2026

## Listening test

[Hear the same two bars twice](sound-comparison.wav). The first seven seconds use Synth. At 0:07 the same D–G–B exercise repeats with Recorded. Both use A to D at 80 BPM. The app's Web Audio functions rendered both passes in Chrome. Each half measures −20 LUFS integrated after level matching. The one-second gap at the end of each pass makes the switch easy to hear. Neither pass is a recorded performance by Joel.

In the [studio](http://127.0.0.1:5179/), switch **Recorded** and **Synth** beside the volume slider while repeating a change. For the clearest test, turn Guitar off in Play, leave Band on and supply the triads yourself. Listen for whether you can feel beat one without watching the counter. Turn Guitar back on to compare the reference tone. The switch affects generated parts. An imported audio track keeps its original sound.

## What sounded mechanical in the implementation

- A pitch sweep made the kick. Filtered noise made the hats. The bass layered two oscillators at the same pitch, high enough to compete with the lower guitar. The reference guitar mixed a synthesized string with sustained oscillators. Its fixed 42 ms gap between strings spread a six-string chord across 210 ms.
- Several styles repeated the same single-bar dynamics. In the default groove the second bass attack and its kick even used different fractions of a beat.
- Play scheduled the next bar after rendering the current one. That let redraw time accumulate. Some scheduled offbeats survived a stop. Local recordings already have a separate media clock and should keep it.

## Recommendation and implementation

Keep Web Audio and use a compact bank of recorded instruments. **Recorded** is the new default, with the user's choice saved locally. It uses 45 public-domain individual sounds in a 2.64 MB local FLAC bank. [Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound) provides the fingered electric bass and steel-string guitar. [Virtuosity Jazz](https://audizer.com/free-drum-kits/virtuosity-jazz/) provides soft and medium drum hits. The [source register](../../src/audio/instruments/SOURCES.md) lists every file and transformation.

The bass moves down an octave in the generated band, the default groove alternates accents and leaves space at the end of every second bar, and strums cross each string in 16 ms. Source bar numbers determine the accents so the practiced change keeps its place on return. The timing grid compensates for redraw time and scheduled instruments stop on interruption. A failed decode leaves Synth available. Local files use their existing player with preserved pitch.

[smplr](https://github.com/danigb/smplr) is worth revisiting for a larger collection with multiple velocities or round-robin articulations. [Tone.js Transport](https://tonejs.github.io/guides/tutorials/scheduling/) is worth considering if the arrangement grows to several synchronized parts. The current scope needs one song clock and a small set of individual sounds. No additional runtime library, network sample service or stems were required.

## Remaining limits

These are still programmed parts. The sampled guitar is acoustic, and its simplified mapping can reuse a neighboring pitch. There is one guitar velocity layer, two drum strengths, and a limited range of phrasing. The generated backing still relies on browser callbacks between beats. Astra's return count uses the audio clock, with the first song attack handed to the transport on the main thread. Browser tests cannot establish physical speaker latency or whether the balance works with a guitar and amp in the room.
