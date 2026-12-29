---
id: 1
type: "story"
title: "Trust the tempo of a practice pass"
covers: ["REQ-01", "REQ-02", "REQ-03", "REQ-04", "REQ-05"]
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

# P0 · Trust the tempo of a practice pass

## Description

Practice captures the tempo actually completed. Play shows the applied speed and a visible count-in with the neck hidden.

## Requirements

- **REQ-01 (OKR-1) — Applied pulse** WHEN tempo changes, Practice shall keep backing, pulse and displayed running tempo together.
- **REQ-02 (OKR-1) — Pass credit** WHEN a player checks in, Practice shall credit the completed tempo independently of the next attempt.
- **REQ-03 (OKR-1) — Incomplete attempt** IF the faster tempo has no completed pass, THEN Practice shall prevent a speed edit from earning faster credit.
- **REQ-04 (OKR-1) — Song speed** WHEN Play speed changes, Play shall show the same effective BPM on speed and clean-run controls.
- **REQ-05 (OKR-1) — Visible count** WHEN count-in runs, Play shall show each count even with the neck guide hidden.

## Invariants & Boundaries

INV-1 preserves existing history. INV-2 keeps assessment optional. The [epic](../epic-phase-1-5.md) defines the Phase 2 exclusions.

## Verification

| Case | Action | Expected result |
| --- | --- | --- |
| REQ-01 | Start at 63 BPM and press +5 five times | Spacing moves from about 952 to 682 ms or 88 is explicitly queued until applied |
| REQ-02 | Stop a completed 63 BPM pass and adjust the next setting | The original pass still earns 63 BPM |
| REQ-03 | Raise tempo before completing a pass | No automatic mastery at the new tempo |
| REQ-04 | Set 95% of 88 BPM | Both read 84 BPM before another action |
| REQ-05 | Hide the neck guide and start in 4/4 | The visible count reaches 1, 2, 3 and 4 |

**OKR-1 check** — Observe the change from 63 to 88 BPM, check the saved pass, then watch the count-in at 95% of 88.

**Regression check** — Repeat with slider, keyboard pause and resumed playback.

## References

- [Epic requirements](../epic-phase-1-5.md#requirements)
- [UX audit, State and edge coverage](../../ux-audit-guitar-mastery-studio/ux-audit-guitar-mastery-studio.md#state-and-edge-coverage), remediation item 1
