---
title: "Trust the tempo of a practice pass"
ticket: 1
status: done
assignee: "Amelia"
---

## Verified on 2026-12-27

For OKR-1, the checks used a separate browser profile. They preserved existing history (INV-1) and kept self-assessment optional (INV-2).

Practice queues a tempo edit for the next pass and credits the last complete pass. Play shows the effective BPM and counts in with the neck hidden.

- **REQ-01, REQ-02, REQ-03** — A 63 BPM loop with five +5 presses kept intervals around 953 ms until the next pass, then around 682 ms. Stopping and editing the next tempo still saved 63 BPM. Mastering at 88 stayed unavailable.
- **REQ-04, REQ-05** — At 95% of 88, both Play labels showed 84 BPM. All four count-in beats appeared. The beat kept moving with Band off.
- [Automated coverage](../../../src/studio/tempo.test.mjs) includes an interrupted count-in, pause and resume, a phrase and a song change. Browser timing measured visual beats. Speaker latency remains unmeasured.
