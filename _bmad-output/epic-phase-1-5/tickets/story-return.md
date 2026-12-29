---
id: 3
type: "story"
title: "Return to the exact change"
covers: ["REQ-12", "REQ-13", "REQ-14", "REQ-15"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-2"]
context: ["_bmad-output/ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md"]
after: [1, 2]
hitl: false
risk: "medium"
priority: "P1"
parent: "epic-phase-1-5"
refined: true
---

# P1 · Return to the exact change

## Description

Carry the playing position and mix through a focused D–G–B practice detour. Use the working transport for re-entry.

## Requirements

- **REQ-12 (OKR-1) — Isolate a change** WHEN the player requests bars 7–8 from bar 7, Practice shall show those source bars with their original numbering.
- **REQ-13 (OKR-1) — Restore position** WHEN the player returns, Play shall restore the paused source bar, section, loop, speed, guide and mix.
- **REQ-14 (OKR-1) — Re-entry** WHEN the player chooses the return count-in, Play shall restart the passage with one action.
- **REQ-15 (OKR-1) — Unavailable source** IF a recording is unavailable, THEN Play shall request reconnection before resuming that song.

## Invariants & Boundaries

INV-1 preserves existing history. INV-2 keeps assessment optional. The [epic](../epic-phase-1-5.md) defines the Phase 2 exclusions.

## Verification

| Case | Action | Expected result |
| --- | --- | --- |
| REQ-12 | Select the second section and bar 7 | Practice offers bars 7–8 with the selected grip |
| REQ-13 | Use 95%, guide off and muted lead | Paused at bar 7 of the second section with its original loop, speed, guide and mix |
| REQ-14 | Return from a song-linked My Path exercise or a Play detour | Count in at the linked passage |
| REQ-15 | Reopen without the source file | No silent substitution of bar 1 from a different song |

**OKR-1 check** — Leave bar 7 at 95% with the guide off and return to the same place after practicing bars 7–8.

**Regression check** — Return from both the song picker and My Path.

## References

- [Epic requirements](../epic-phase-1-5.md#requirements)
- [UX audit, Usability and task clarity](../../ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md#usability-and-task-clarity), remediation item 3
