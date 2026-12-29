---
id: 5
type: "story"
title: "Play from lap distance without scrolling"
covers: ["REQ-20", "REQ-21", "REQ-22", "REQ-23", "REQ-24", "REQ-25", "REQ-26"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-2"]
context: ["_bmad-output/ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md"]
after: [4]
hitl: false
risk: "medium"
priority: "P1"
parent: "epic-phase-1-5"
refined: true
---

# P1 · Play from lap distance without scrolling

## Description

Use the verified time, passage and progress cues in a compact music stand. Keep song choice and deeper setup in Library & Lab.

## Requirements

- **REQ-20 (OKR-1) — Lap controls** WHILE a session is ready, running or paused, the studio shall display tempo, count, chord cues and primary transport together.
- **REQ-21 (OKR-1) — Focused grip** WHEN practicing Easy Triads, the fretboard shall emphasize D–G–B across both shapes without distorting the markers.
- **REQ-22 (OKR-1) — Mode hierarchy** WHEN Play starts, Play shall prioritize the current and next chords over setup and assessment.
- **REQ-23 (OKR-1) — Simpler path** WHEN My Path opens, it shall prioritize the chosen song and linked change over profile controls and duplicate lists.
- **REQ-24 (OKR-1) — Library recovery** IF a song search returns nothing, THEN Library shall offer Clear and Add a song.
- **REQ-25 (OKR-1) — Keyboard path** WHILE Library is open, the dialog shall retain keyboard focus until dismissal.
- **REQ-26 (OKR-1) — Small screens** WHEN the viewport narrows to 390 pixels, the studio shall keep every mode reachable.

## Invariants & Boundaries

INV-1 preserves existing history. INV-2 keeps assessment optional. The [epic](../epic-phase-1-5.md) defines the Phase 2 exclusions.

## Verification

| Case | Action | Expected result |
| --- | --- | --- |
| REQ-20 | 1366 × 768 and 1024 × 768 at 100%, 112% and 125% | Start Rep or Play Song, BPM, count, current cue, next cue and pause fit without scrolling. Paused mode has one primary Resume action. |
| REQ-21 | Change between adjacent shapes | Stable window, one movement cue, Full Neck still available |
| REQ-22 | Open Play, change guide choice and reopen | Guide starts folded, choice persists, only Stop offers feedback, device options live under Sound |
| REQ-23 | Open with no check-ins | Play and Practice are reachable without setup |
| REQ-24 | Search for a missing song | Clear restores the list. Changes opens Songs. Import lives in Library, outside the playing surface. |
| REQ-25 | Tab through the dialog then press Escape | Focus stays inside until Escape restores the launcher |
| REQ-26 | Use 390 × 844 | No clipped navigation or unusable fixed-height work area |

**OKR-1 check** — Check both laptop and tablet through 125% lap zoom, then verify phone navigation and keyboard dismissal.

**Regression check** — Repeat on the smallest tested viewport with a keyboard.

## References

- [Epic requirements](../epic-phase-1-5.md#requirements)
- [UX audit, Responsive and consistency](../../ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md#responsive-and-consistency), remediation item 5
