# Guitar Mastery Studio — Architecture & Replit Agent Instructions (`replit.md`)

## 1. Project Overview
**Guitar Mastery Studio** is an interactive guitar learning and fretboard visualization workbench built for mastering the guitar from foundational intervals to closed triads/7th shells, CAGED architecture, minimal-motion voice leading, and artist style studies (Blues, Jerry Garcia, Bluegrass, and Alex Farran Soul/Blues-Rock).

- **Tech Stack:** Zero-dependency Vanilla ES Modules (`index.html` + modular JS under `src/`) served via Vite (`npm run dev` on port `5000`). Can also be refactored into modular components while preserving the core theory, audio, and curriculum data modules.
- **Primary Priority:** **Usability, visual clarity, and information architecture** so the user never has to awkwardly scroll between a lesson/TAB and the interactive fretboard visualizer—and so the UI scales cleanly as dozens of new lessons, progressions, and licks are accumulated over time.

---

## 2. Core Modules & Data Contracts (Preserve All Domain Logic)

### `src/theory/fretboardSolver.js`
Pure music-theory and fretboard geometry solver:
- `NOTES`, `STRING_MIDI` (`0 = High E4` down to `5 = Low E2`), `STRING_NAMES`, `QUALITIES` (`maj`, `min`, `dom7`, `maj7`, `min7`, `dim7`), `SCALES`, `PRESETS` (7 chord progressions).
- `getChordVoicingsOnStrings(root, qualityKey, stringIndices, useSeventhVoicings)`:
  - Supports **All 6 Strings (`[0,1,2,3,4,5]`)** full playable grips (`≤ 4` fret span, guaranteed to include `3rd` and `7th`), **4 Strings (`[0,1,2,3]` or `[1,2,3,4]`)** Drop-2 voicings (`1-5-7-3` inversions), and **3 Strings** (`1-3-7` guide-tone shells for 7th chords or `1-3-5` closed triads).
- `computeVoiceLeadingChain(progression, stringIndices, anchorFret)` & `computeVoiceTransitions(fromVoicing, toVoicing)`:
  - Computes minimal-motion voice leading across 3, 4, or all 6 strings in one hand zone.
- `buildVoiceLeadingBreakdown(currChord, nextChord, transitions)`:
  - Returns concrete, string-and-fret-specific instructions (`anchorsHtml`, `guideToneHtml`, `targetTipHtml`) for the active chord transition.
- `assignFingersToVoicing(playableVoicing)`:
  - Assigns suggested left-hand fingers (`1 Index`, `2 Middle`, `3 Ring`, `4 Pinky`, `Open`) to each string.
- `getStageFretboardModel(state)`:
  - Returns `{ activeChord, notes, playableVoicing, voicings, scaleNotes, nextVoicing, transitions, highlightWindow, voiceChain }` for the active stage.

### `src/audio/cleanGuitarAudio.js`
WebAudio physical-modeling Karplus-Strong guitar synth + rhythm section:
- `playCleanGuitarNote(midi, delaySec, duration, gainLevel, coord)`: Plays a plucked string note and triggers real-time visual glow on `{ s, f }`.
- `strumNotes(playableVoicing)` & `arpeggiateNotes(notes)`: Strums or sweeps the active chord/CAGED box from low string to high `E4` and back.
- `playGrooveStep({ beatIdx, beatsPerChord, groovePattern, chord, playableVoicing, bpm, drumsEnabled })`:
  - Uses `resolveInRangeGrooveVoices()` so **100% of bass and comping notes stay strictly inside the playable fret range of `playableVoicing`**.
  - Includes **4 Practice Feels**: `drone` (Slow Drone Root + 5th), `arpeggio` (Beat Arpeggiator), `comp` (Strum & Pick), `two-feel` (Two-Feel Bass).
  - Includes **6 Band Jam Grooves**: `neosoul`, `funk`, `blues`, `jazz`, `travis`, `ambient`.
- `LiveGuitarInput`: Real-time microphone autocorrelation pitch detector that lights up notes played on a physical guitar.

### `src/lessons/curriculum.js`
Exports `LESSONS_BY_STAGE` (`foundation`, `triads`, `caged`, `voiceleading` — 12 lessons total). Each lesson includes:
- `id`, `title`, `subtitle`
- `diagram`: Formatted 6-string ASCII fretboard/voicing reference chart
- `concept`: Concrete string, fret, and left-hand finger instructions
- `watchFor`: Specific fret-to-fret visual/aural cues
- `exercise`: `{ title, steps, canDo }`
- `presets`: One-click `{ label, apply }` objects that configure the fretboard and strum the example live.

### `src/lessons/licksLibrary.js`
Exports `STYLE_CATEGORIES` and `LICKS_BY_STYLE` across 4 style categories (14 complete interactive lessons/licks):
1. `blues`: **Simple Blues Licks** (B.B. King House Box, Box 1 `b3 → 3` Hook, Open E7 Turnaround Walkdown)
2. `garcia`: **Jerry Garcia Lines** (Mixolydian `2 → b3 → 3` Chromatic Bounce, `+1/-1` Triad Enclosure, Overlapping Triad `G ↔ C` Bridge)
3. `bluegrass`: **Basic Bluegrass Flatpicking** (Lester Flatt / Doc Watson G-Run, Boom-Chuck Carter Melody, Tony Rice / Clarence White `Down–Down–Up` Crosspicking Roll)
4. `farran`: **Alex Farran Soul & Blues-Rock** (Hendrix/Mayer Triad + 6th & 9th Pinky Embellishments, Major+Minor Pentatonic Blender, Sliding Soul 6ths, Diagonal 3-Octave Pentatonic Highway, Vocal Pre-Bends & Rakes)

---

## 3. Non-Negotiable Functional Rules (Do Not Remove!)

### Workbench presentation
- Run the main app with `npm run dev` (port 5000); `npm run build` builds it.
- `src/styles/workbench.css` supplies the docked instrument console and independently scrolling parchment study desk over the original base styles.
- The study desk's Playbook, Practice, and Notes & technique views organize existing content without removing it. Keep theory and workout panes accessible when changing these views.
- “Start workout · 20 min” opens a focused daily session: fretboard recall (4 min), the current progression (7 min), a selected lick with TAB/audio (7 min), and reflection (2 min). Targets are advisory; chord/lick success is self-rated, not microphone-scored. Workout progress and next-day review choices are stored locally in this browser, separately from studio settings.
- On phones and short windows, the pinned dock is height-bounded and scrolls internally; the library row also shrinks and can be collapsed. Verify short portrait and landscape heights, not only screen widths.
- The canvas sandbox is isolated from the main app. Keep its untouched Current extraction for comparison; a separate guided voice-leading concept is not part of the integrated workbench.
1. **Never remove existing features, feels, or stages without asking.** Specifically, preserve all 4 Practice Feels (`drone`, `arpeggio`, `comp`, `two-feel`) AND all 6 Band Jam Grooves (`neosoul`, `funk`, `blues`, `jazz`, `travis`, `ambient`).
2. **Keep `⏸ Pause / ▶ Resume` (`Spacebar`):** Pausing a groove, progression, or lick must freeze on the current beat/step AND keep the active notes lit on the fretboard (`pausedLitNotes`) until resumed or stopped.
3. **Keep All 6 Strings (`E2–E4`) working in Progressions & Voicings:** Never force `stringSet = 'all'` down to 4 strings.
4. **Keep Groove Tones in Playable Range:** All groove notes must stay inside the fret span of `playableVoicing`.
5. **Real-Time Note Light-Up:** Every note played by a strum, arpeggio, groove, lick step, fret click, or microphone input must light up on its exact `(string, fret)` coordinate on the fretboard.
6. **Aesthetic Direction:** Avoid generic purple/blue AI gradients or sterile defaults. Use a warm luthier / boutique studio aesthetic (rosewood, espresso, warm brass/amber `#d48c3b`, terracotta Root `#d65a47`, amber 3rd `#e5a93b`, sage 5th `#5c9c73`, plum 7th `#9d74b0`, editorial serif + crisp sans + monospace TAB typography).
