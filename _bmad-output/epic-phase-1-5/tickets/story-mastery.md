---
id: 4
type: "story"
title: "Show progress for the passage actually played"
covers: ["REQ-16", "REQ-17", "REQ-18", "REQ-19"]
okrs: ["OKR-1"]
invariants: ["INV-1", "INV-2"]
context: ["_bmad-output/ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md"]
after: [3]
hitl: false
risk: "high"
priority: "P1"
parent: "epic-phase-1-5"
refined: true
---

# P1 · Show progress for the passage actually played

## Description

Use the returned passage identity and completed tempo to report progress. Keep whole-song credit separate from an isolated loop.

## Requirements

- **REQ-16 (OKR-1) — Separate histories** WHEN saving progress, Practice shall distinguish song, bars, grip and skill.
- **REQ-17 (OKR-1) — Useful next step** WHEN My Path reopens, it shall show the passage best, next attempt and song target.
- **REQ-18 (OKR-1) — Self-report** WHEN the player stops, the studio shall offer distinct check-ins for the passage, a whole song or labelled manual credit.
- **REQ-19 (OKR-1) — Legacy results** IF older results lack a passage identity, THEN My Path shall preserve them separately from passage records.

## Invariants & Boundaries

INV-1 preserves existing history. INV-2 keeps assessment optional. The [epic](../epic-phase-1-5.md) defines the Phase 2 exclusions.

## Verification

| Case | Action | Expected result |
| --- | --- | --- |
| REQ-16 | Log the first section on D–G–B | Other sections, grips and whole song remain unassessed |
| REQ-17 | After 63 clean, retry slower and reload | Best stays 63, with next suggestion and target shown separately |
| REQ-18 | Inspect mid-pass, stop a loop, then log a manual pass and a separate full-song run | No mid-pass rating, manual entry labelled, only the full-song report credits the song |
| REQ-19 | Load an existing song-level changes record | History remains available without crediting every section |

**OKR-1 check** — Log the first section, retry slower, reload, then compare the other section and full song.

**Regression check** — Keep a backup fixture for ambiguous pre-upgrade history.

## References

- [Epic requirements](../epic-phase-1-5.md#requirements)
- [UX audit, Usability and task clarity](../../ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md#usability-and-task-clarity), remediation item 4
