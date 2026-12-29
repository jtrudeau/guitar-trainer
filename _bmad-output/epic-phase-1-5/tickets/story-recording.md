---
id: 2
type: "story"
title: "Play a local recording through one transport"
covers: ["REQ-06", "REQ-07", "REQ-08", "REQ-09", "REQ-10", "REQ-11"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-2"]
context: ["_bmad-output/ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md"]
after: []
hitl: false
risk: "high"
priority: "P0"
parent: "epic-phase-1-5"
refined: true
---

# P0 · Play a local recording through one transport

## Description

Local tracks follow one playback position from import through practice. Errors leave a visible recovery path.

## Requirements

- **REQ-06 (OKR-1) — One clock** WHEN a local track starts with either count-in setting, Play shall advance one media timeline.
- **REQ-07 (OKR-1) — Transport actions** WHEN the player pauses, resumes, seeks or changes speed, Play shall synchronize its controls to the media position.
- **REQ-08 (OKR-1) — Chart origin** WHILE the local chart is unconfirmed, Play shall label any placeholder tempo and chords as examples.
- **REQ-09 (OKR-1) — Local file lifetime** WHEN a local file loads, Play shall explain whether that file survives reload.
- **REQ-10 (OKR-1) — Import recovery** IF reading a file fails, THEN Play shall keep a visible retry beside the failure message.
- **REQ-11 (OKR-1) — Playback recovery** IF media playback fails, THEN Play shall show an actionable error instead of a running transport.

## Invariants & Boundaries

INV-1 preserves existing history. INV-2 keeps assessment optional. The [epic](../epic-phase-1-5.md) defines the Phase 2 exclusions.

## Verification

| Case | Action | Expected result |
| --- | --- | --- |
| REQ-06 | Import WAV and start with count-in off, then on | The position advances in both runs with a single player |
| REQ-07 | Pause, seek across a bar, resume at 75% | No reset or overlapping playback, confirmed cues follow position |
| REQ-08 | Open an unfamiliar local track | Example harmony is distinct from a confirmed chart |
| REQ-09 | Inspect the loaded track | Session-only disclosure is visible before reload |
| REQ-10 | Try an invalid GP5 after loading a working track | Original song remains available and retry needs no drawer reopening |
| REQ-11 | Reject the play request | Stopped state with a recovery action |

**OKR-1 check** — Import a local WAV, run with count-in off and on, pause, seek, change speed and recover from a bad file.

**Regression check** — Change songs during a pending count-in and confirm no old track starts.

## References

- [Epic requirements](../epic-phase-1-5.md#requirements)
- [UX audit, State and edge coverage](../../ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md#state-and-edge-coverage), remediation item 2
