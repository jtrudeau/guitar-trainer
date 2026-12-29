---
title: "Play a local recording through one transport"
ticket: 2
status: done
assignee: "Amelia"
---

## Verified on 2026-12-27

For OKR-1, the checks used a separate browser profile. They preserved existing history (INV-1) and kept self-assessment optional (INV-2).

A single media element supplies session-only playback. The chart and tempo remain examples until the player confirms them.

- **REQ-06, REQ-07, REQ-08, REQ-09** — In muted Chrome, a local silent WAV advanced with count-in off and waited for the count with it on. Pause froze the timeline. Resume, speed, seeking into bar 3 and mute all used that same element.
- **REQ-10, REQ-11** — An unreadable GP5 kept the prior song available with a visible retry. A simulated playback rejection returned the transport to Play and explained how to recover.
- [Automated coverage](../../../src/songs/localAudio.test.mjs) checks lifecycle and playback state. Audibility and hardware latency still need a listening check.
