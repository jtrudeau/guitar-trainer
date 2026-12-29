---
title: "Return to the exact change"
ticket: 3
status: done
assignee: "Amelia"
---

## Verified on 2026-12-27

Amelia implemented the passage handoff, Astra built the return count and Sally integrated the [backing comparison](../backing-and-output.md) and keyboard interaction. [View the two-bar drill](../passage.png).

- **REQ-12** — Select bar 7 in the second section or press M while it plays. Practice shows the original bars 7 and 8 with the selected grip. At the section boundary the second bar follows the active loop.
- **REQ-13** — Back to bar 7 restores beat one, paused. At 95% the 88 BPM example returns at 84 BPM, with bars 5–8 looping, lead muted, band on, guide hidden. The metrical return point is the start of the bar even if the detour began mid-beat.
- **REQ-14** — Count into Play or press M from the linked exercise. A single bar with a quiet final pickup leads to the source bar at Play speed. Returning from My Path or Library starts at the linked opening. Cancelling prevents a stale restart.
- **REQ-15** — A local recording prompts for the original file after a reload. Same-tab recovery checks file name and size, restores the confirmed chart and seeks to the source bar. A different file was rejected. Bar 7 at 89 BPM restored to 16.179775 seconds. File identity beyond name and size is unverified.

**OKR-1** passed in a production Chrome build for this journey. **INV-1** retains previous history and isolates new passage check-ins. **INV-2** permits an immediate return without grading. Automated coverage includes [transport and passage](../../../src/studio/passage.test.mjs), [media](../../../src/songs/localAudio.test.mjs) and [cue timing](../../../src/audio/reentry.test.mjs). A physical listening check remains open.
