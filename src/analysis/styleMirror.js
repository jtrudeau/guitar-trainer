// @ts-check
import { NOTES, QUALITIES, ALL_INTERVAL_NAMES } from '../theory/fretboardSolver.js';

const STORAGE_KEY = 'irv_guitar_trainer_state_v1';

/**
 * Playing Style Mirror: profiles all 4 dimensions of Joel's playing:
 * 1. Harmonic Gravity (Chord-tone targeting: Root/5th vs 3rd/7th guide tones vs extensions/outside)
 * 2. Neck Navigation (Fret zones, average hand shift distance, string preference)
 * 3. Melodic & Voicing Motion (Stepwise vs triadic vs wide interval leaps)
 * 4. Rhythm & Timing Feel (Pocket offset in ms: ahead/in-pocket/laid-back + chord-change hesitation)
 */
export class StyleMirrorEngine {
  constructor() {
    this.reset();
  }

  reset() {
    this.events = [];
    this.lastEvent = null;
    this.lastChordChangeTime = null;
    this.awaitingFirstNoteOnChord = false;
    this.chordTransitionLatenciesBeats = [];

    this.harmonicCounts = {
      root: 0,       // 1
      guide: 0,      // 3, b3, 7, b7
      fifth: 0,      // 5
      tension: 0,    // 9, 11, 13 (2, 5, 9 semitones)
      outside: 0     // chromatic passing / altered
    };

    this.neckZones = {
      openLow: 0,    // Frets 0-4
      mid: 0,        // Frets 5-8
      upperMid: 0,   // Frets 9-12
      high: 0        // Frets 13-15
    };

    this.stringCounts = [0, 0, 0, 0, 0, 0]; // 0=E4 .. 5=E2
    this.fretShifts = [];

    this.melodicSteps = {
      repeat: 0,     // 0 semitones
      stepwise: 0,   // 1-2 semitones
      triadic: 0,    // 3-4 semitones
      fourthFifth: 0,// 5-7 semitones
      wideLeap: 0    // 8+ semitones
    };

    this.timingOffsetsMs = [];
  }

  notifyChordChange(timestampMs = performance.now()) {
    this.lastChordChangeTime = timestampMs;
    this.awaitingFirstNoteOnChord = true;
  }

  recordNote({ s, f, midi, chord, bpm, isPlaying, lastBeatTimeMs, timestamp = performance.now(), source = 'click' }) {
    const pc = midi % 12;
    const intv = (pc - chord.r + 12) % 12;
    const role = ALL_INTERVAL_NAMES[intv] || '1';

    // 1. Harmonic classification
    let harmonicCategory = 'outside';
    if (intv === 0) {
      harmonicCategory = 'root';
      this.harmonicCounts.root++;
    } else if (intv === 3 || intv === 4 || intv === 10 || intv === 11) {
      harmonicCategory = 'guide';
      this.harmonicCounts.guide++;
    } else if (intv === 7) {
      harmonicCategory = 'fifth';
      this.harmonicCounts.fifth++;
    } else if (intv === 2 || intv === 5 || intv === 9) {
      harmonicCategory = 'tension';
      this.harmonicCounts.tension++;
    } else {
      this.harmonicCounts.outside++;
    }

    // 2. Neck navigation
    if (f <= 4) this.neckZones.openLow++;
    else if (f <= 8) this.neckZones.mid++;
    else if (f <= 12) this.neckZones.upperMid++;
    else this.neckZones.high++;

    if (s >= 0 && s <= 5) {
      this.stringCounts[s]++;
    }

    if (this.lastEvent) {
      const fretDelta = Math.abs(f - this.lastEvent.f);
      this.fretShifts.push(fretDelta);

      // 3. Melodic interval motion
      const semiDelta = Math.abs(midi - this.lastEvent.midi);
      if (semiDelta === 0) this.melodicSteps.repeat++;
      else if (semiDelta <= 2) this.melodicSteps.stepwise++;
      else if (semiDelta <= 4) this.melodicSteps.triadic++;
      else if (semiDelta <= 7) this.melodicSteps.fourthFifth++;
      else this.melodicSteps.wideLeap++;
    }

    // 4. Timing feel & chord-change hesitation
    let timingOffsetMs = null;
    if (isPlaying && lastBeatTimeMs && bpm > 0) {
      const beatMs = (60 / bpm) * 1000;
      const subMs = beatMs / 2; // 8th-note grid reference
      const elapsed = timestamp - lastBeatTimeMs;
      const nearestSub = Math.round(elapsed / subMs) * subMs;
      timingOffsetMs = Math.max(-180, Math.min(180, Math.round(elapsed - nearestSub)));
      this.timingOffsetsMs.push(timingOffsetMs);

      if (this.awaitingFirstNoteOnChord && this.lastChordChangeTime) {
        const latencyBeats = (timestamp - this.lastChordChangeTime) / beatMs;
        if (latencyBeats >= 0 && latencyBeats <= 4) {
          this.chordTransitionLatenciesBeats.push(Number(latencyBeats.toFixed(2)));
        }
        this.awaitingFirstNoteOnChord = false;
      }
    }

    const evt = {
      s,
      f,
      midi,
      noteName: NOTES[pc],
      intv,
      role,
      harmonicCategory,
      chordName: `${NOTES[chord.r]}${QUALITIES[chord.q].label}`,
      timingOffsetMs,
      source,
      timestamp
    };

    this.events.push(evt);
    if (this.events.length > 200) this.events.shift();
    this.lastEvent = evt;
    return evt;
  }

  getSummary() {
    const total = Math.max(1, this.events.length);
    const pct = count => Math.round((count / total) * 100);

    const harmonicPct = {
      root: pct(this.harmonicCounts.root),
      guide: pct(this.harmonicCounts.guide),
      fifth: pct(this.harmonicCounts.fifth),
      tension: pct(this.harmonicCounts.tension),
      outside: pct(this.harmonicCounts.outside)
    };

    const neckPct = {
      openLow: pct(this.neckZones.openLow),
      mid: pct(this.neckZones.mid),
      upperMid: pct(this.neckZones.upperMid),
      high: pct(this.neckZones.high)
    };

    const avgFretShift = this.fretShifts.length
      ? (this.fretShifts.reduce((a, b) => a + b, 0) / this.fretShifts.length).toFixed(1)
      : '0.0';

    const avgTimingMs = this.timingOffsetsMs.length
      ? Math.round(this.timingOffsetsMs.reduce((a, b) => a + b, 0) / this.timingOffsetsMs.length)
      : 0;

    const avgTransitionBeats = this.chordTransitionLatenciesBeats.length
      ? (
          this.chordTransitionLatenciesBeats.reduce((a, b) => a + b, 0) /
          this.chordTransitionLatenciesBeats.length
        ).toFixed(2)
      : null;

    // Generate candid IRV observations
    const insights = [];
    if (this.events.length < 6) {
      insights.push(
        'Play or click at least 6–12 notes over a chord or backing groove to surface your harmonic, neck, and timing signature.'
      );
    } else {
      // Harmonic gravity insight
      const anchorBias = harmonicPct.root + harmonicPct.fifth;
      if (harmonicPct.guide >= 38) {
        insights.push(
          `Strong harmonic voice-leading: ${harmonicPct.guide}% of your notes hit 3rds and 7ths, outlining chord quality directly.`
        );
      } else if (anchorBias >= 55) {
        insights.push(
          `Root/5th anchor bias (${anchorBias}% on 1 & 5 vs. ${harmonicPct.guide}% on 3rds/7ths). Try targeting the 3rd (amber) on beat 1 of the next chord change.`
        );
      } else if (harmonicPct.tension >= 30) {
        insights.push(
          `Color-forward phrasing: ${harmonicPct.tension}% of your choices sit on 9ths/11ths/13ths. Anchor into a 3rd or 7th after a tension to resolve the line.`
        );
      }

      // Neck navigation insight
      const numShift = parseFloat(avgFretShift);
      if (numShift > 2.4) {
        insights.push(
          `Horizontal neck jumper (avg shift ${avgFretShift} frets/note). Lock a 4-fret window above to practice vertical voice-leading in one position.`
        );
      } else {
        insights.push(
          `Compact position player (avg shift ${avgFretShift} frets/note). Your hand stays economical across changes.`
        );
      }

      // Timing & transition insight
      if (this.timingOffsetsMs.length >= 4) {
        const feelLabel =
          avgTimingMs < -15
            ? `pushing ahead of the grid (${avgTimingMs} ms)`
            : avgTimingMs > 15
            ? `laid back behind the beat (+${avgTimingMs} ms)`
            : `centered in the pocket (${avgTimingMs >= 0 ? '+' : ''}${avgTimingMs} ms)`;
        const transText = avgTransitionBeats
          ? `, landing ${avgTransitionBeats} beats after chord changes`
          : '';
        insights.push(`Rhythmic feel: ${feelLabel}${transText}.`);
      }
    }

    return {
      totalNotes: this.events.length,
      recentNotes: this.events.slice(-10),
      harmonicPct,
      neckPct,
      melodicSteps: this.melodicSteps,
      avgFretShift,
      avgTimingMs,
      avgTransitionBeats,
      insights
    };
  }

  toMarkdownSnapshot() {
    const s = this.getSummary();
    const date = new Date().toISOString().slice(0, 10);
    return [
      `### Guitar Style Mirror Snapshot (${date})`,
      `- **Notes Captured:** ${s.totalNotes}`,
      `- **Harmonic Gravity:** Root ${s.harmonicPct.root}% | Guide Tones (3/7) ${s.harmonicPct.guide}% | Fifth ${s.harmonicPct.fifth}% | Tensions (9/11/13) ${s.harmonicPct.tension}% | Outside ${s.harmonicPct.outside}%`,
      `- **Neck Distribution:** Frets 0–4 (${s.neckPct.openLow}%) | Frets 5–8 (${s.neckPct.mid}%) | Frets 9–12 (${s.neckPct.upperMid}%) | Frets 13–15 (${s.neckPct.high}%)`,
      `- **Hand Economy:** Avg ${s.avgFretShift} frets per note shift`,
      `- **Timing & Transitions:** Pocket offset ${s.avgTimingMs >= 0 ? '+' : ''}${s.avgTimingMs} ms | First-note chord latency: ${s.avgTransitionBeats ?? 'n/a'} beats`,
      `- **IRV Noticing:**`,
      ...s.insights.map(line => `  - ${line}`)
    ].join('\n');
  }
}

export function loadSavedState(defaultState) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed };
  } catch (_) {
    return defaultState;
  }
}

export function savePracticeState(state) {
  try {
    const persistable = {
      progression: state.progression,
      bpm: state.bpm,
      beatsPerChord: state.beatsPerChord,
      groovePattern: state.groovePattern,
      showIntervals: state.showIntervals,
      showGhost: state.showGhost,
      scaleOverlay: state.scaleOverlay,
      fretLockEnabled: state.fretLockEnabled,
      fretMin: state.fretMin,
      fretMax: state.fretMax,
      quizStreak: state.quizStreak,
      bestQuizStreak: state.bestQuizStreak
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
  } catch (_) {}
}
