---
type: epic
title: "Phase 1.5 · Trust the pulse and keep your place"
sources: ["_bmad-output/ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md"]
companions: []
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-2"]
after: []
refined: true
status: in-progress
risk: high
---

# Phase 1.5 · Trust the pulse and keep your place

## Description

A late beginner using Easy 3-String Triads on **4D–3G–2B** can play a favorite song, rehearse one awkward change and return without losing the beat or the bar. The [five audit findings](../ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md#remediation-backlog) set the work order.

## Outcome

Practice builds a skill and shows what improved. Play keeps the music moving. A player can trust the tempo saved for each passage.

## OKRs

| ID | Measure | Baseline | Passable | Good | Excellent | How measured | Owning stories |
| --- | --- | --- | --- | --- | --- | --- | --- |
| OKR-1 | Audit journeys passing | 0 of 5 in the audit | Both P0s | All five | All five with a guitar in hand | Repeat the checks below after integration | 1–5 |

## Invariants

- **INV-1 — History** The studio shall preserve existing local progress during upgrades.
- **INV-2 — Musical flow** The studio shall keep playback free of mandatory assessment prompts.

## Requirements

- **REQ-01 (OKR-1) — Applied pulse** WHEN tempo changes, Practice shall keep backing, pulse and displayed running tempo together.
- **REQ-02 (OKR-1) — Pass credit** WHEN a player checks in, Practice shall credit the completed tempo independently of the next attempt.
- **REQ-03 (OKR-1) — Incomplete attempt** IF the faster tempo has no completed pass, THEN Practice shall prevent a speed edit from earning faster credit.
- **REQ-04 (OKR-1) — Song speed** WHEN Play speed changes, Play shall show the same effective BPM on speed and clean-run controls.
- **REQ-05 (OKR-1) — Visible count** WHEN count-in runs, Play shall show each count even with the neck guide hidden.
- **REQ-06 (OKR-1) — One clock** WHEN a local track starts with either count-in setting, Play shall advance one media timeline.
- **REQ-07 (OKR-1) — Transport actions** WHEN the player pauses, resumes, seeks or changes speed, Play shall synchronize its controls to the media position.
- **REQ-08 (OKR-1) — Chart origin** WHILE the local chart is unconfirmed, Play shall label any placeholder tempo and chords as examples.
- **REQ-09 (OKR-1) — Local file lifetime** WHEN a local file loads, Play shall explain whether that file survives reload.
- **REQ-10 (OKR-1) — Import recovery** IF reading a file fails, THEN Play shall keep a visible retry beside the failure message.
- **REQ-11 (OKR-1) — Playback recovery** IF media playback fails, THEN Play shall show an actionable error instead of a running transport.
- **REQ-12 (OKR-1) — Isolate a change** WHEN the player requests bars 7–8 from bar 7, Practice shall show those source bars with their original numbering.
- **REQ-13 (OKR-1) — Restore position** WHEN the player returns, Play shall restore the paused source bar, section, loop, speed, guide and mix.
- **REQ-14 (OKR-1) — Re-entry** WHEN the player chooses the return count-in, Play shall restart the passage with one action.
- **REQ-15 (OKR-1) — Unavailable source** IF a recording is unavailable, THEN Play shall request reconnection before resuming that song.
- **REQ-16 (OKR-1) — Separate histories** WHEN saving progress, Practice shall distinguish song, bars, grip and skill.
- **REQ-17 (OKR-1) — Useful next step** WHEN My Path reopens, it shall show the passage best, next attempt and song target.
- **REQ-18 (OKR-1) — Self-report** WHEN the player stops, the studio shall offer distinct check-ins for the passage, a whole song or labelled manual credit.
- **REQ-19 (OKR-1) — Legacy results** IF older results lack a passage identity, THEN My Path shall preserve them separately from passage records.
- **REQ-20 (OKR-1) — Lap controls** WHILE a session is ready, running or paused, the studio shall display tempo, count, chord cues and primary transport together.
- **REQ-21 (OKR-1) — Focused grip** WHEN practicing Easy Triads, the fretboard shall emphasize D–G–B across both shapes without distorting the markers.
- **REQ-22 (OKR-1) — Mode hierarchy** WHEN Play starts, Play shall prioritize the current and next chords over setup and assessment.
- **REQ-23 (OKR-1) — Simpler path** WHEN My Path opens, it shall prioritize the chosen song and linked change over profile controls and duplicate lists.
- **REQ-24 (OKR-1) — Library recovery** IF a song search returns nothing, THEN Library shall offer Clear and Add a song.
- **REQ-25 (OKR-1) — Keyboard path** WHILE Library is open, the dialog shall retain keyboard focus until dismissal.
- **REQ-26 (OKR-1) — Small screens** WHEN the viewport narrows to 390 pixels, the studio shall keep every mode reachable.

## Story Coverage Matrix

| Story | Outcome | Requirements | Invariants | Measure |
| --- | --- | --- | --- | --- |
| P0 · 1 | [Trust the tempo of a practice pass](tickets/story-tempo.md) | REQ-01, REQ-02, REQ-03, REQ-04, REQ-05 | INV-1, INV-2 | OKR-1 |
| P0 · 2 | [Play a local recording through one transport](tickets/story-recording.md) | REQ-06, REQ-07, REQ-08, REQ-09, REQ-10, REQ-11 | INV-1, INV-2 | OKR-1 |
| P1 · 3 | [Return to the exact change](tickets/story-return.md) | REQ-12, REQ-13, REQ-14, REQ-15 | INV-1, INV-2 | OKR-1 |
| P1 · 4 | [Show progress for the passage actually played](tickets/story-mastery.md) | REQ-16, REQ-17, REQ-18, REQ-19 | INV-1, INV-2 | OKR-1 |
| P1 · 5 | [Play from lap distance without scrolling](tickets/story-lap.md) | REQ-20, REQ-21, REQ-22, REQ-23, REQ-24, REQ-25, REQ-26 | INV-1, INV-2 | OKR-1 |

## Done when

- Observe the change from 63 to 88 BPM, check the saved pass, then watch the count-in at 95% of 88.
- Import a local WAV, run with count-in off and on, pause, seek, change speed and recover from a bad file.
- Leave bar 7 at 95% with the guide off and return to the same place after practicing bars 7–8.
- Log the first section, retry slower, reload, then compare the other section and full song.
- Check both laptop and tablet through 125% lap zoom, then verify phone navigation and keyboard dismissal.

Close only when all five journeys pass together. A guitar-in-hand check should confirm that the player can carry the practiced change through the next phrase without watching the neck guide.

## Boundaries

Keep existing saved histories and local-only playback. Spark 2 BLE, stem mixing, automated performance grading and a production voice or microphone assistant stay outside Phase 1.5.

## References

- [Sally’s UX audit and reproduction evidence](../ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md)
- [BMAD story order](tickets/tickets.toml)

## Real-time experiment

[Hold the A](real-time-triads.html) is a standalone rehearsal of the handoff. Try the extra pickup click, click alone and visual-only cues at the same speed. During an echo, press M and play through the next A without fret numbers. Choose the least guidance that lets you land the next D on beat one without looking down at the screen.

## Notes

- Decision: 2026-12-27 — Joel requested these five fixes with Amelia on both P0s first. The timing and local-media fixes can be developed separately. Verify their shared Play controls together.
- Decision: 2026-12-27 — Returning to a passage uses both transports. Progress then uses that passage identity. Lap layout consumes the settled controls and progress cues.
- Decision: 2026-12-27 — Keep Astra’s musical interaction trial separate from the five production stories. The lab explores what helps a player keep time, without adding a dependency.

## Implementation check · 2026-12-27

[My Path](deskpath.png) · [Practice](deskpractice.png) · [Play](deskplay.png) · [Library & Lab](desklib.png)

Amelia completed [pass timing](tickets/story-tempo-result.md) and [local playback](tickets/story-recording-result.md). Amelia and Astra completed [Return to the exact change](tickets/story-return-result.md). [Passage mastery](tickets/story-mastery.md) is next, followed by the full lap-view check.

The revised visual direction uses a shared fret window and one highlighted bar. Practice shows the next finger movement. Play shows the current and next chords and a beat that continues with the band muted. Library holds the song list and import action. The layout has been checked in Chrome at desktop, 125% lap zoom and phone width. Passage-level progress and the full lap acceptance matrix still need their own checks.

In [Astra’s exercise](real-time-triads.html), keep the G string at fret 2. Listen for two bars, then echo the shapes. Press **M** during your turn to continue into Play at the next A. Press **H** for eight beats of help or **P** to pause and rejoin. The exercise uses a scheduled reference and optional pickup. It does not listen to the guitar or save a score.

![Practice layout for the two-bar exercise](hold-the-a.png)

## Rehearse a change in the studio

During Play, press **M** to enter a slower loop of the current and following bars. Press **M** again to count back into beat one of the original bar at Play tempo. The on-screen Practice action opens the same bars stopped. Choose **Back to bar** for a paused return or **Count into Play** to start immediately with one count-in. No check-in is required.

[Hear Synth then Recorded](sound-comparison.wav) · [Backing and output findings](backing-and-output.md) · [View the passage](passage.png)
