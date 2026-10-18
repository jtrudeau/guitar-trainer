# KB Bridge — Personal Guitar Trainer

- **THINK Continuity Anchor:** `/Users/joel/knowledge-base/global-kb/think-kb/learning-lab/guitar/index.md`
- **Local Repo Path:** `/Users/joel/Projects/guitar-trainer`
- **TagChain:** `learning.idea.guitar-accelerated-learning`
- **Created:** 2026-10-16

## Purpose & Intent

Build a personal guitar trainer that moves beyond static theory drills to **understand Joel's playing style** through tight practice loops, live audio/MIDI feedback, and reflection.

## Planned Architecture (Vite + TypeScript Refactor)

Refactor `index.html` into a modular TypeScript + Vite web application with the following modules:

1. **`src/theory/fretboardSolver.ts`**
   - Pitch-class math and fretboard coordinate solver
   - Closed 3-string triad inversion solver (Root, 1st, 2nd across all 4 string sets)
   - CAGED 5-box coordinate generator
   - Minimal-distance voice-leading calculator

2. **`src/audio/cleanGuitarAudio.ts`**
   - Karplus-Strong plucked-string physical modeling synthesizer
   - Warm twin-reverb cabinet filter / impulse response
   - Selectable groove patterns:
     - Slow measure drone
     - Two-feel bass + chord comping
     - Slow beat-synced arpeggiator (15–120 BPM)

3. **`src/components/FretboardCanvas.tsx`**
   - Interactive fret-range window locks (e.g., lock practice between frets 4–8)
   - Hybrid scale + triad overlays (superimpose Major/Minor Pentatonic or Dorian/Mixolydian modes softly underneath active triad/arpeggio chord tones)
   - WebMIDI and microphone pitch detection (via Web Audio `AnalyserNode` autocorrelation) to detect notes played on a physical guitar

4. **`src/state/practiceStore.ts`**
   - Persist custom progressions, tempo/measure presets, voice-leading streaks, and playing-style session logs in `localStorage`

5. **Playing Style Mirror (`src/analysis/styleMirror.ts`)**
   - Listen during free comping or improvisation over a groove (or unaccompanied) and profile what Joel actually plays:
     - Chord-tone targeting vs. tensions (roots/5ths vs. 3rds/7ths and extensions)
     - Favored pitch classes, intervals, and neck regions
     - Voice-leading transition distance and rhythmic placement / hesitation across chord changes
