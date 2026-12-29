---
title: "Guitar Mastery Studio · UX audit"
template: ux-audit
status: final
created: 2026-12-27
updated: 2026-12-27
sources:
  - "http://127.0.0.1:5179/"
  - "../../KB.md"
  - "../../index.html"
  - "../../src/studio/personalStudio.js"
  - "../../src/state/masteryStore.js"
  - "../../src/songs/songWorkbench.js"
  - "../../src/songs/songLibrary.js"
  - "../../src/styles/workbench.css"
  - "../../../../knowledge-base/global-kb/think-kb/learning-lab/guitar/index.md"
---

# Guitar Mastery Studio · UX audit

## Table of Contents

[Verdict](#executive-scorecard) · [Walkthrough](#audit-scope-and-baseline) · [Four screens](#usability-and-task-clarity) · [Lap view](#visual-hierarchy-and-craft) · [Failure cases](#state-and-edge-coverage) · [Keyboard](#accessibility-and-keyboard) · [Sizes](#responsive-and-consistency) · [Five fixes](#remediation-backlog)

## Executive scorecard

**Keep the two modes. Fix what happens between them.** Play already has a lovely music stand hiding behind “Neck Guide”. Practice has a useful way to show exactly where the fingers go. Can you leave a song for one awkward change, work on it, and come back in time without searching for your place?

**Hold Spark 2 BLE and stems.** I earned an 88 BPM mastery badge over a 63 BPM pulse. An imported track stayed paused with count-in off. A detour from bar 7 returned to bar 1. Start with the Practice clock. Extra controls would make each failure harder to diagnose.

| Dimension | Rating | Decisive evidence |
|---|---|---|
| Task clarity | Friction | [Play at bar 7](evidence/bar7.png) → [Back to Play at bar 1](evidence/back.png) |
| Visual hierarchy | Adequate | [Guide hidden](evidence/noguide.png) makes the next chord easy to anticipate |
| State handling | Broken | [Practice check-in](evidence/logged.png) accepted a tempo the pulse never reached |
| Keyboard and access | Friction | [Library](evidence/library.png) let Tab move behind the dialog |
| Responsive layout | Broken | [125% lap view](evidence/lapplay.png) hides Play Song, [phone](evidence/freshmobile.png) squeezes the work area to 120 px |
| Consistency | Friction | [Play speed and log label disagree](evidence/bar7.png), [Practice status remains in Play](evidence/play.png) |

## Audit scope and baseline

Sally’s walkthrough of the [live local app](http://127.0.0.1:5179/) used a fresh Chrome profile, the working tree of [v0.4.0](../../package.json), [BMAD Method 7.3.0](../../.agents/skills/bmod-method/bmod.toml) and the configured [workbench stylesheet](../../src/styles/workbench.css). The [project bridge](../../KB.md) and [Guitar Learning Lab](../../../../knowledge-base/global-kb/think-kb/learning-lab/guitar/index.md) supplied context. No separate design contract surfaced.

I followed a late beginner’s **Easy 3-String Triads · 4D–3G–2B** path through the default Althea-style study, both sections, check-ins, all four Library tabs, and local import. Screen sizes below are test cases. I used the starter study as a test case. Your song choice stays open. Test check-ins were simulated. Timing comes from browser events and media position with Chrome muted. Tone, latency, mic tracking, BLE, physical reach and actual distance reading remain untested. This is a usability review, with spot checks for accessibility.

## Usability and task clarity

| Screen | Keep | Cut, hide or move |
|---|---|---|
| [My Path](evidence/home.png) | One song paired with a skill that matters in it | Lead with the song, **Continue playing** and **Practice this change**. Fold the six profile chips into Edit. Cut the slogan, repeated string names and empty counters. Move duplicate repertoire rows to Library. |
| [Practice](evidence/practice.png) | Fret numbers, next-shape arrows, count-in and Space to freeze | While running, show one physical instruction. Put theory and the self-rating after Stop. Rename “Practice This (5 min)” to “Practice changes” unless the five minutes have an ending. “Pick Another…” opens Licks even on Changes. Open Songs for changes. |
| [Play](evidence/noguide.png) | The large current and next chords, backing, and the escape into Practice | Start with the guide folded, remember the choice, and make “Show grip” reachable beside the chords. Move the Spark preset to Sound, the clean-run question to Stop, and Import to the song picker. Put TAB and Style Mirror behind More. |
| [Library & Lab](evidence/library.png) | Search and direct Play or Practice from a song | Give **My songs** and **Add a song** first position. Label the four built-ins as style studies. Keep Licks nearby. Group theory, custom workbench and workout under Lab. Give Songs the same empty-state help as Licks. |

**What feels motivating.** A personal best on a change is useful because it suggests tomorrow’s starting point. “1 Mastered” could mean a lick, a set of changes or a song. On My Path, changing the goal to soloing left the same changes first. “Unlocks” implies a gate even though Play is available immediately. Use “Helps with this song” and show one concrete next step. See [My Path rendering and goal selection](../../src/studio/personalStudio.js) lines 388–518 and 1042–1047, and [skill selection and totals](../../src/state/masteryStore.js) lines 159–232.

**Proposed progress copy** — “Bars 7–8 · D–G–B · best clean 63 BPM · try 68 · song tempo 88.” Let Practice own **Learning → Clean at tempo → Played in the song**. After stopping Play, offer “Kept time through that change?” as an optional self-report. Keep a separate full-song record. Offer manual entries for playing away from the screen. Label them as such. A rough day should leave the personal best intact.

## Visual hierarchy and craft

**Keep the warm palette and the large serif chords.** With the guide hidden, the current chord is 54 px and the next is 35 px. The main problem is competing information. A Spark tip occupies the right side of the count-in area before any device is in use. An amber “Stuck Here?” gets more emphasis than starting music.

[Practice at 100%](evidence/practice.png) shows six strings, frets 0–15, three muted chips, a five-part legend and a fret-5 anchor while the first grip sits at frets 3–4. “Focus Grip” still displays the whole span. The arrows are worth keeping. Let them fill a short, stable window covering **both** shapes, with muted strings faint for orientation. Keep Full Neck as the escape. Draw at the displayed aspect ratio. The [1220 × 245 canvas](../../index.html) at line 1218 renders at 1288 × 158 here, flattening dots and compressing 11.5 px labels to roughly 7.4 px vertically.

**Example cue for the study** — “E7 → A · keep D at fret 2 · B moves 3 → 2 · G moves 1 → 2.” Show D–G–B and the three digits in the same order every time. Explain once that E7 uses a three-note shell. Save the interval analysis for a pause. Replace “move down -1 fret(s)” with “move down one fret” and use A consistently instead of switching between A and AMaj.

## State and edge coverage

| Situation | What happened | Recovery to design |
|---|---|---|
| Fresh My Path | A playable study appears immediately. Three zeros and multiple New badges compete for attention. | Show the first useful action. Introduce progress after a check-in. |
| Practice running | With count-in off, I started at 63, tapped +5 five times and measured five successive pulse intervals of 953, 950, 952, 952 and 956 ms. At 88 BPM they should be about 682 ms. Clean saved 88 as Mastered and proposed 93. | Retune the running clock or mark changes as queued. Save the completed tempo. |
| Different section | The second section already said [Clean at 63](evidence/stuck.png) after a first-section check-in. The later 88 badge also appeared on the first section. | Separate passage, grip and song history. Preserve older ambiguous records as song-level history. |
| Play count-in and pause | With the neck hidden, the visible count stayed at 1/4 while the hidden readout reached 4/4. Paused Play offered both Play Song and Resume. | Use one visible counter and one stateful primary action. Clear old readouts on mode change. |
| Local audio | A [24-second silent WAV](evidence/audio2.png) received a default 92 BPM chart. Twice with count-in off, Stop appeared while the media stayed paused at 0. With count-in on, position advanced. Native Play could advance independently. Reload returned to the starter study. | Keep one player, label the chart as a sample until confirmed, and explain session-only files before reload. |
| Import failure | An invalid GP5 closed the drawer. I had to reopen it to see the parse error. | Show Reading while parsing. On error keep the message, retry and previous song visible. |
| Empty Library | A nonsense search left Songs blank. Licks gave a message. The filter remained visible on Lab even though it showed unrelated lessons. | Show “No songs found”, Clear and Add a song. Limit search to the content it filters. |
| Persistence and device errors | Code review only. [Storage](../../src/state/masteryStore.js) lines 60–79 falls back silently. [Input handling](../../index.html) lines 4326–4335 reports any caught failure as permission denied. Offline reload was untested. | Show unsaved status if persistence fails. Distinguish permission, missing device and unavailable input. Keep playing without input. |

## Accessibility and keyboard

Space froze the running rep. The [keyboard handler](../../index.html) lines 4096–4108 leaves buttons and form fields to their normal behavior. Keep that. After Freeze, make Resume primary and Restart explicit. Move focus into the [Library dialog](../../src/studio/personalStudio.js) lines 1000–1021. Opening it left focus on the launcher, Tab reached speaker mute behind it, and Escape left it open. Contain focus until close and restore the launcher.

Play and Pause measured 32 px high. Try 48 px for the controls needed with a pick in hand. The pause label has about 9.3∶1 contrast against its brown fill. The small status text and target size matter more here than recoloring. Name the Practice tempo slider, expose the current grip in text and announce pauses, errors and saves without reading every beat aloud. See [canvas and live status](../../index.html) lines 1218–1230 and [tempo controls](../../src/studio/personalStudio.js) lines 635–645.

## Responsive and consistency

| Chrome viewport | Observation | Design response |
|---|---|---|
| 1366 × 768 | At 100% the Practice pulse starts around y=781. At [112%](evidence/zoom.png) the return banner crowds the controls. At [125%](evidence/lap.png) Start Rep is below the fold. | Pin action, BPM, count and now/next together. Grow the music cues first. |
| [1024 × 768](evidence/pr1024.png) | Wrapping puts the work area at y=465. Only the tops of the chord tiles fit. | Fold setup into one row and remove repeated headings. |
| [390 × 844](evidence/pr390.png) | The navigation clips, the board squeezes dots into slivers and the work area is only 120 px tall with blank space below. | Stack content in one scroll region. Use a compact grip by default. |

The [mobile rules and clean-mode overrides](../../src/styles/workbench.css) at lines 297–332 and 1240–1257 disagree about board height. A single layout for active playing should drive both modes. Keep a larger workspace for the Lab.

## Remediation backlog

### 1 · Critical · Make the tempo trustworthy

**Target** — [Practice and Play controls](../../src/studio/personalStudio.js) lines 204–225, 1094–1133, 1177–1187 and 1235–1247. [Count-in](../../src/songs/songWorkbench.js) lines 192–212.

**Fix** — Drive pulse, backing, counter and check-in from one applied tempo. Route ±5 and the slider through the same update. Distinguish the next attempt from the last completed one.

**Verify** — Repeat 63 → 88 during a rep. The spacing changes from about 952 to 682 ms, or the interface explicitly queues 88 and logs 63. At 95% of 88, both Play labels show 84 immediately. Count-in visibly reaches four with the guide hidden.

### 2 · Critical · Give local songs one player

**Target** — [Play media and import](../../src/studio/personalStudio.js) lines 743–750, 817–856 and 1220–1231, [playback](../../src/songs/songWorkbench.js) lines 218–228 and 418–452, [chart defaults](../../src/songs/songLibrary.js) lines 603–620.

**Fix** — Keep one media element alive across renders. Bind Play, pause, seek, speed and position to it. Surface playback failures. Separate chart setup from playing and mark placeholder chords as unconfirmed.

**Verify** — Import a local WAV. With count-in both on and off, time advances, Pause freezes it, Resume continues and the chord cue follows the confirmed chart. A bad GP5 leaves a visible retry.

### 3 · High · Return to the exact change

**Target** — [Practice handoff](../../src/studio/personalStudio.js) lines 547–557, 1204–1209 and 1278–1303, [song selection](../../src/songs/songWorkbench.js) lines 92–115.

**Fix** — Offer “Practice bars 7–8” from bar 7. Retain source bar numbers, loop, speed, guide and mix. Return paused with “Count me in at bar 7”. Offer the same route into the song from My Path practice.

**Verify** — [Leave bar 7](evidence/bar7.png) at 95% with the guide off. Practice those two bars on D–G–B. Return to bar 7 in the second section with the same settings. One action restarts the music.

### 4 · High · Make mastery specific

**Target** — [Check-in rules](../../src/state/masteryStore.js) lines 122–149 and 177–199, [Practice and song log](../../src/studio/personalStudio.js) lines 650–660 and 1284–1316.

**Fix** — Track song, source bars, grip and skill separately. Show best, next and target on My Path. Move check-ins to the end of a pass and keep manual credit explicit. Replace automatic whole-song mastery for a loop with a passage result.

**Verify** — A clean first section leaves the second section and full song unassessed. A slower retry preserves the best. Reload restores the correct passage record. A full-song self-report is a distinct action.

### 5 · High · Make lap view playable

**Target** — [Layout](../../src/styles/workbench.css) lines 21, 297–332, 1254–1257 and 1689–1725, [fretboard](../../index.html) lines 3414–3453, [screen rendering](../../src/studio/personalStudio.js) lines 388–1021.

**Fix** — Apply the four-screen cuts above. Keep a compact D–G–B diagram and beat in Practice. Let Play lead with current chord, next chord and a stable transport. Put device setup in Sound. Make Library the one place to browse and import, with keyboard dismissal and clear empty results.

**Verify** — At 1366 × 768 and 1024 × 768 through 125% lap zoom, see the current shape or chord, next cue, pulse and pause without scrolling. At phone width every mode is reachable. Tab stays inside Library and Escape restores focus.

**Final guitar-in-hand test** — Choose a song you actually want to finish. Isolate one change, play it slowly, then return with the guide folded and keep the pulse through the next phrase. If you can do that without hunting for a control, the studio is ready to try new hardware.

