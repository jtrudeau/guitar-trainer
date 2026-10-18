# Comprehensive Replit Design & UX Prompt

Copy and paste the prompt below into **Replit Agent** or **Replit Assistant** after importing this repository into Replit:

---

```markdown
I have imported my existing **Guitar Mastery Studio** codebase. Before making any edits, please read `replit.md`, `index.html`, `src/theory/fretboardSolver.js`, `src/audio/cleanGuitarAudio.js`, `src/lessons/curriculum.js`, and `src/lessons/licksLibrary.js`.

### Goal: Elevate the UI/UX & Information Architecture for Long-Term Scalability

This is a 5-stage interactive guitar learning workbench (`01 Fretboard & Intervals`, `02 Triads & 7th Voicings`, `03 CAGED & Scales`, `04 Voice Leading Studio`, `05 Licks & Style Book`). The music theory engine (`fretboardSolver.js`), WebAudio guitar/band engine (`cleanGuitarAudio.js`), 12 stage lessons (`curriculum.js`), and 14 interactive style licks (`licksLibrary.js`) are already working and verified.

I want you to redesign and polish the **layout, visual hierarchy, navigation, and component ergonomics** so it feels like a world-class boutique hardware/software instrument studio (warm luthier aesthetic: rosewood, walnut, brushed brass, warm parchment typography—no generic blue/purple AI themes) and solves two key usability priorities:

1. **Zero Scrolling Between the Fretboard Visualizer and the Active Lesson / TAB / Progression:**
   - The **Rosewood Fretboard Visualizer**, **Live 6-String Voicing & Finger Strip** (`E2 → E4`), **Contextual Neck Controls**, and **Master Transport Bar** (`▶ Play`, `⏸ Pause / ▶ Resume` via button or `Spacebar`, `🎸 Strum`, `🎵 Arp`, Groove/Feel selector, BPM, Drums, Mic) must remain **docked and visible at the top of the viewport at all times**.
   - Directly below the docked fretboard, use a **fixed-viewport split workbench** (no full-page vertical scrolling) where the left navigation drawer and the right active workspace scroll or tab independently inside the viewport.

2. **Scalable Navigation for Growing Content (50–100+ Lessons & Licks):**
   - Design a clean, collapsible **Curriculum & Style Library Drawer** on the left with instant search, stage/category grouping (`01–04 Masterclass Lessons` + `05 Style Book: Simple Blues, Jerry Garcia, Bluegrass, Alex Farran Soul & Blues`), and clear active states.
   - In the right-hand workspace, organize the content into clean, scannable views (or sub-tabs / side-by-side cards) so the **6-String TAB + Interactive Step Strip** (in Stage 05), the **4-Chord Progression + Live Hand-Transition Coach** (in Stage 04), and the **Voicing Reference Diagram + Practice Workout** (in Stages 01–03) sit immediately underneath the fretboard without overflowing the screen.

3. **Enhance Visual Clarity & Micro-Interactions:**
   - Make the **Live 6-String Grip Strip** (`E2` to `E4` fret/note/interval/finger badges) and **Stage 04 Voice-Leading Transition Coach** (Anchor Fingers, Guide-Tone Resolution, Beat-4 Target Note) super clear and readable at a glance with a guitar in your lap.
   - In **Stage 05 (`Licks & Style Book`)**, make the **6-String ASCII TAB** and the **Clickable Note Step Cards** (`#1, #2...` with pick direction `↓/↑/h/p/s`, interval badge, string/fret, and technique) visually synced with the fretboard so clicking any step card or pressing `⏸ Pause` highlights both the step card and the locked fret dot on the rosewood neck.

### Strict Constraints (Do NOT Break or Remove):
- **Do NOT remove or simplify any existing features, controls, lessons, or licks:**
  - Keep all 4 Practice Feels (`drone`, `arpeggio`, `comp`, `two-feel`) AND all 6 Band Jam Grooves (`neosoul`, `funk`, `blues`, `jazz`, `travis`, `ambient`).
  - Keep the `⏸ Pause / ▶ Resume` button (and `Spacebar` shortcut) that freezes playback on the current beat/lick step and keeps `pausedLitNotes` glowing on the fretboard.
  - Keep `"All 6 Strings (E2–E4)"` working in Stage 02 and Stage 04 progressions.
  - Keep `resolveInRangeGrooveVoices` in `cleanGuitarAudio.js` intact so groove tones never jump outside the playable fret zone.
  - Keep all 12 lessons in `curriculum.js` and all 14 licks in `licksLibrary.js` (Blues, Jerry Garcia, Bluegrass, Alex Farran).
```
