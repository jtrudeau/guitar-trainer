// @ts-check
import { STRING_MIDI } from '../theory/fretboardSolver.js';
import { parseChordSymbol } from './chordParser.js';

function bar(barNum, chordSym, events) {
  const parsed = parseChordSymbol(chordSym) || { r: 0, q: 'maj', symbol: chordSym, displayName: chordSym };
  return {
    barNum,
    chord: { r: parsed.r, q: parsed.q, symbol: parsed.symbol, displayName: parsed.displayName },
    events: events.map(ev => ({
      beat: ev.beat,
      dur: ev.dur ?? 0.5,
      notes: ev.notes.map(n => ({
        s: n.s,
        f: n.f,
        midi: STRING_MIDI[n.s] + n.f,
        tech: n.tech || ''
      }))
    }))
  };
}

export const SONG_LANES = [
  { id: 'all', label: 'All Songs' },
  { id: 'jam', label: 'Jam / Dead' },
  { id: 'soul', label: 'Soul / Hendrix' },
  { id: 'blues', label: 'Blues / Allman' },
  { id: 'acoustic', label: 'Acoustic / Folk' }
];

/**
 * 12 curated Next-Level Song Studies across 4 musical lanes.
 * Every tune unlocks a specific late-beginner -> solid-intermediate breakthrough
 * using playable 3-string triads, 3-lane neck vision, double-stops, 6ths, and right-hand groove.
 */
export const NEXT_LEVEL_SONGS = [
  // ============================================================================
  // LANE 1: GRATEFUL DEAD & JAM-BAND HARMONY
  // ============================================================================
  {
    id: 'song-franklins-roll',
    kind: 'tab',
    lane: 'jam',
    level: 'Accessible',
    unlocks: '3-zone triad fluency (A–G–D) without cowboy chords',
    pairedLick: { style: 'garcia', idx: 0 },
    curatedYouTube: { videoId: 'Fp88MElIiQ4', title: 'Franklin’s Tower Backing Track in A Mixolydian', channel: 'Petti Music Studios' },
    title: 'Franklin’s Mixolydian Roll',
    artistStyle: 'Jerry Garcia / Grateful Dead Style',
    keyLabel: 'A Mixolydian (A → G → D → G)',
    bpm: 108,
    beatsPerBar: 4,
    groovePattern: 'neosoul',
    anchorFret: 5,
    cagedHint: 'Frets 2–7 (Mid) & Frets 7–11 (High) · 3-String Triads',
    sparkToneTip: 'Spark 2 Tip: Bright Twin clean, middle+bridge pickup split, subtle spring reverb, zero overdrive.',
    xrayOverview:
      'Play one joyful 3-chord Mixolydian progression across TWO completely different neck zones using compact 4D–3G–2B triads. Watch the chromatic 3G walk-up (B → C → C#) at the end of Bar 4 launch you right back onto A’s major 3rd.',
    sections: [
      {
        id: 'sec-mid',
        name: 'Mid-Neck Triads (Frets 2–7)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'A (7-6-5), G (5-4-3), and D (4-2-3) sit right next to each other. Feel how little your fretting hand moves compared to open chords!'
      },
      {
        id: 'sec-high',
        name: 'High-Neck Climb (Frets 7–11)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Same three chords one zone higher: A (11-9-10), G (9-7-8), and D (7-7-7). Toggle Full Neck (N) to see both zones side by side.'
      }
    ],
    bars: [
      bar(1, 'A', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 6, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 7, tech: 'h (6th)' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 6 }] }
      ]),
      bar(2, 'G', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 5 }, { s: 2, f: 4 }, { s: 1, f: 3 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 4, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 5, tech: 'h' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 3, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 4 }] }
      ]),
      bar(3, 'D', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 4 }, { s: 2, f: 2 }, { s: 1, f: 3 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 4, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 2 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5, tech: '9th' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 3 }] }
      ]),
      bar(4, 'G', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 5 }, { s: 2, f: 4 }, { s: 1, f: 3 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 4, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 5, tech: 'chr→' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 6, tech: '→3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 7, tech: 'A Root' }] }
      ]),
      bar(5, 'A', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 11 }, { s: 2, f: 9 }, { s: 1, f: 10 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 0, f: 9, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 10, tech: 'h' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 9, tech: 'p' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 10 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 9 }] }
      ]),
      bar(6, 'G', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 9 }, { s: 2, f: 7 }, { s: 1, f: 8 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 0, f: 7, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 8, tech: 'h' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 7, tech: 'p' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 8 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 7 }] }
      ]),
      bar(7, 'D', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 7 }, { s: 2, f: 7 }, { s: 1, f: 7 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 0, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 7, tech: '6th' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 5 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 7, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 7 }] }
      ]),
      bar(8, 'G', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 9 }, { s: 2, f: 7 }, { s: 1, f: 8 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 8 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 9, tech: 'chr→' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 10, tech: 'A Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 0, f: 9, tech: '3rd' }] }
      ])
    ]
  },

  {
    id: 'song-fire-vamp',
    kind: 'tab',
    lane: 'jam',
    level: 'Intermediate',
    unlocks: 'Making a 2-chord vamp sing via diagonal 3-lane climbs',
    pairedLick: { style: 'garcia', idx: 1 },
    curatedYouTube: { videoId: 'MBZ8Msw80ow', title: 'Fire on the Mountain Backing Track in B Mixolydian', channel: 'Petti Music Studios' },
    title: 'Fire on the Mountain Two-Chord Vamp',
    artistStyle: 'Jerry Garcia / Mixolydian Groove Style',
    keyLabel: 'B Mixolydian (B → A Vamp)',
    bpm: 94,
    beatsPerBar: 4,
    groovePattern: 'funk',
    anchorFret: 7,
    cagedHint: 'Frets 5–12 · B & A Major Triads + 3-Lane Diagonal Sweep',
    sparkToneTip: 'Spark 2 Tip: Envelope-filter / Auto-Wah (subtle sensitivity) into clean Twin amp for instant Scarlet→Fire pocket.',
    xrayOverview:
      'When a song only has two chords (B and A), your superpower is sliding the exact same major triad down two frets and connecting the octaves diagonally across all 3 lanes instead of looping one box.',
    sections: [
      {
        id: 'sec-pocket',
        name: 'Triad Bounce & 3rd Slides (Bars 1–4)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'B (9-8-7) drops cleanly by 2 frets to A (7-6-5). Notice the half-step slide into the 3rd on 3G (fret 7→8 on B, fret 5→6 on A).'
      },
      {
        id: 'sec-diagonal',
        name: '3-Lane Diagonal Climb (Bars 5–8)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Climb straight up the B triad across Lane 1 → Lane 2 → Fast lane, then glide back down through A major!'
      }
    ],
    bars: [
      bar(1, 'B', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 9 }, { s: 2, f: 8 }, { s: 1, f: 7 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 7, tech: 'b3→' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 8, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 7 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 7 }] }
      ]),
      bar(2, 'A', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 5, tech: 'b3→' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 6, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 5 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 5 }] }
      ]),
      bar(3, 'B', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 9 }, { s: 2, f: 8 }, { s: 1, f: 7 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 9, tech: '6th' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 8, tech: '3rd' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 9 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 8 }] }
      ]),
      bar(4, 'A', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 7, tech: '6th' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 6, tech: '3rd' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 7, tech: 'chr→' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 8, tech: '→B 3rd' }] }
      ]),
      bar(5, 'B', [
        { beat: 0, dur: 0.5, notes: [{ s: 5, f: 7, tech: 'Lane 1' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 4, f: 6, tech: '3rd' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 4, f: 9 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 3, f: 9, tech: 'Lane 2' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 8, tech: '3rd' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 7, tech: 'Fast lane' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 0, f: 7, tech: 'Root' }] }
      ]),
      bar(6, 'A', [
        { beat: 0, dur: 0.5, notes: [{ s: 0, f: 9, tech: '3rd' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 0, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 6, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 7 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 5, tech: 'b7' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 7 }] }
      ]),
      bar(7, 'B', [
        { beat: 0, dur: 0.5, notes: [{ s: 2, f: 8, tech: '3rd' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 0, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 9, tech: '9th' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 11, tech: '3rd' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 12, tech: 'Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 0, f: 11 }] }
      ]),
      bar(8, 'A', [
        { beat: 0, dur: 0.5, notes: [{ s: 0, f: 9, tech: '3rd' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 1, f: 10 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 9 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 3, f: 11, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 7 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 6 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] }
      ])
    ]
  },

  {
    id: 'song-sugaree-sway',
    kind: 'tab',
    lane: 'jam',
    level: 'Next-Level',
    unlocks: 'Singing guide-tone changes (B→E and C#m→A→E→B)',
    pairedLick: { style: 'garcia', idx: 2 },
    curatedYouTube: { videoId: 'xRB9FThH79w', title: 'Sugaree Backing Track (Grateful Dead)', channel: 'Jeff Williams Guitar' },
    title: 'Sugaree Guide-Tone Sway',
    artistStyle: 'Jerry Garcia / Soulful Ballad Groove',
    keyLabel: 'B Major / E Major (B → E | C#m → A → E → B)',
    bpm: 78,
    beatsPerBar: 4,
    groovePattern: 'neosoul',
    anchorFret: 4,
    cagedHint: 'Frets 4–7 · Minimal-Motion Voice Leading (1-Fret Shifts!)',
    sparkToneTip: 'Spark 2 Tip: Warm clean Fender combo, slight compression, neck pickup for vocal sustain.',
    xrayOverview:
      'Watch how the entire song lives inside a 4-fret hand box (Frets 4–7). In Bars 5–6, C#m (6-6-5) turns into A major (7-6-5) by moving just ONE finger by ONE fret on the 4D string!',
    sections: [
      {
        id: 'sec-sway',
        name: 'B ↔ E Sway (Bars 1–4)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Anchor 3G fret 4 (B) — it is a shared common tone between B major and E major! Only 4D (4→6) and 2B (4→5) shift.'
      },
      {
        id: 'sec-turn',
        name: 'C#m → A → E → B Turnaround (Bars 5–8)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'The signature Garcia heartbreak move: C#m → A changes a single note (G#→A on 4D), then resolves smoothly through E back to B with a chromatic enclosure.'
      }
    ],
    bars: [
      bar(1, 'B', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 4 }, { s: 2, f: 4 }, { s: 1, f: 4 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 4, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 5, tech: 'h' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 4, tech: 'p' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 4 }] }
      ]),
      bar(2, 'E', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 6 }, { s: 2, f: 4 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 7, tech: 'h (9th)' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 5, tech: 'p' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 6, tech: '3rd' }] }
      ]),
      bar(3, 'B', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 4 }, { s: 2, f: 4 }, { s: 1, f: 4 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 0, f: 2 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 4, tech: '6th' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 2 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 4, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 4 }] }
      ]),
      bar(4, 'E', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 6 }, { s: 2, f: 4 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 0, f: 4, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 6 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 4 }] }
      ]),
      bar(5, 'C#m', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 6 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 0, f: 4 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 7, tech: 'b7' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 4 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5, tech: 'b3' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 6 }] }
      ]),
      bar(6, 'A', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 7, tech: '6th' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 6, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 7 }] }
      ]),
      bar(7, 'E', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 6 }, { s: 2, f: 4 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 3, f: 6, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 4 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 2, tech: 'Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 4 }] }
      ]),
      bar(8, 'B', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 4 }, { s: 2, f: 4 }, { s: 1, f: 4 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 3, tech: 'encl -1' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 5, tech: 'encl +1' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 4, tech: 'B Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 4 }, { s: 2, f: 4 }, { s: 1, f: 4 }] }
      ])
    ]
  },

  // ============================================================================
  // LANE 2: HENDRIX, JOHN MAYER & R&B SOUL
  // ============================================================================
  {
    id: 'song-mary-double-stops',
    kind: 'tab',
    lane: 'soul',
    level: 'Intermediate',
    unlocks: 'Double-stop hammer-ons inside triads (rhythm + lead)',
    pairedLick: { style: 'farran', idx: 0 },
    curatedYouTube: { videoId: 'Z_ADyRLeGAk', title: 'The Wind Cries Mary Guitar Backing Track', channel: 'Craig Griffiths' },
    title: 'Wind Cries Mary Double-Stops',
    artistStyle: 'Jimi Hendrix / Rhythm-Lead Soul Style',
    keyLabel: 'F Major (Eb → E → F | C → Bb → F)',
    bpm: 76,
    beatsPerBar: 4,
    groovePattern: 'ambient',
    anchorFret: 8,
    cagedHint: 'Frets 6–12 · A-Shape & E-Shape Triad Hammer-Ons',
    sparkToneTip: 'Spark 2 Tip: Strat neck pickup into warm edge-of-breakup Marshall/Fender clean + light plate reverb.',
    xrayOverview:
      'The single biggest unlock in Hendrix/Mayer rhythm playing: lay your index finger across a 3-string A-shape triad (e.g., F at fret 10) and hammer your ring finger 2 frets higher on 4D or 3G for instant rhythm-and-melody.',
    sections: [
      {
        id: 'sec-intro',
        name: 'Chromatic Walk-Up (Eb → E → F)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Slide the exact flat 3-string triad up fret by fret: Fret 8 (Eb) → Fret 9 (E) → Fret 10 (F), hammering +2 frets on the middle strings!'
      },
      {
        id: 'sec-verse',
        name: 'Verse Triad Fills (C → Bb → F)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Now use the E-shape 3-string triad (C at 10-9-8, Bb at 8-7-6) and ornament the top two strings with your pinky.'
      }
    ],
    bars: [
      bar(1, 'Eb', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 8 }, { s: 2, f: 8 }, { s: 1, f: 8 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 8 }, { s: 1, f: 8 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 10, tech: 'h (9th)' }, { s: 1, f: 8 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 8, tech: 'p' }, { s: 1, f: 8 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 8 }, { s: 2, f: 8 }] }
      ]),
      bar(2, 'E', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 9 }, { s: 2, f: 9 }, { s: 1, f: 9 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 9 }, { s: 1, f: 9 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 11, tech: 'h (9th)' }, { s: 1, f: 9 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 9, tech: 'p' }, { s: 1, f: 9 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 9 }, { s: 2, f: 9 }] }
      ]),
      bar(3, 'F', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 10 }, { s: 2, f: 10 }, { s: 1, f: 10 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 3, f: 10 }, { s: 2, f: 10 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 12, tech: 'h (6th)' }, { s: 2, f: 10 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 10, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 0, f: 10, tech: '6th' }] }
      ]),
      bar(4, 'F', [
        { beat: 0, dur: 0.75, notes: [{ s: 2, f: 10 }, { s: 1, f: 10 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 11, tech: 'h (sus4)' }, { s: 2, f: 10 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 10, tech: 'p' }, { s: 2, f: 10 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 12, tech: 'h' }, { s: 2, f: 10 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 10 }, { s: 2, f: 10 }] }
      ]),
      bar(5, 'C', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 10 }, { s: 2, f: 9 }, { s: 1, f: 8 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 8 }, { s: 0, f: 8 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 10, tech: 'h (6th)' }, { s: 0, f: 8 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 8, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 9, tech: '3rd' }] }
      ]),
      bar(6, 'Bb', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 8 }, { s: 2, f: 7 }, { s: 1, f: 6 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 6 }, { s: 0, f: 6 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 8, tech: 'h (6th)' }, { s: 0, f: 6 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 6, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 7, tech: '3rd' }] }
      ]),
      bar(7, 'F', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 2, f: 5 }, { s: 1, f: 6 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 5 }, { s: 1, f: 6 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 7, tech: 'h (6th)' }, { s: 1, f: 6 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 5, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 7, tech: '3rd' }] }
      ]),
      bar(8, 'F', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 10 }, { s: 2, f: 10 }, { s: 1, f: 10 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 10 }, { s: 1, f: 10 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 12, tech: 'h' }, { s: 2, f: 10 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 10 }, { s: 2, f: 10 }, { s: 1, f: 10 }] }
      ])
    ]
  },

  {
    id: 'song-burning-room-triads',
    kind: 'tab',
    lane: 'soul',
    level: 'Intermediate',
    unlocks: 'Vocal triad hooks, slides & musical space',
    pairedLick: { style: 'farran', idx: 4 },
    curatedYouTube: { videoId: 'zzBp22ZiOdg', title: 'Slow Dancing in a Burning Room Backing Track', channel: 'Elias W' },
    title: 'Slow-Dancing Triad Hook',
    artistStyle: 'John Mayer / Modern Soul-Blues Style',
    keyLabel: 'C# Minor / E Major (C#m → A → E)',
    bpm: 68,
    beatsPerBar: 4,
    groovePattern: 'ambient',
    anchorFret: 6,
    cagedHint: 'Frets 4–12 · Singing Triad Hooks & Double-Stop Slides',
    sparkToneTip: 'Spark 2 Tip: Neck+middle Strat position 4, clean Two-Rock/Dumble style amp, touch of spring reverb.',
    xrayOverview:
      'Less is more: notice how every bar leaves deliberate breathing room after a 3-note triad motif. Let each slide ring smoothly before shifting to the next chord shape.',
    sections: [
      {
        id: 'sec-hook',
        name: 'Main Triad Hook (Frets 4–11)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Play C#m (11-9-9) → A (7-6-5) → E (6-4-5) with gentle slides and space. Notice how every melody note sits right on top of the triad.'
      },
      {
        id: 'sec-high-answer',
        name: 'High-Neck Vocal Answer (Frets 9–12)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Answer the hook up at Fret 9: C#m (9-9-9 on 3G–1e) → A (11-9-10) → E (9-9-9).'
      }
    ],
    bars: [
      bar(1, 'C#m', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 11 }, { s: 2, f: 9 }, { s: 1, f: 9 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 9, tech: 'b3' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 11, tech: 'slide /11' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 9 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 9, tech: 'b7→' }, { s: 3, f: 11, tech: 'Root' }] }
      ]),
      bar(2, 'A', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 7, tech: 'h (6th)' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 6, tech: '3rd' }] }
      ]),
      bar(3, 'E', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 6 }, { s: 2, f: 4 }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 6, tech: 'h (6th)' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 4, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 6, tech: '3rd' }] }
      ]),
      bar(4, 'E', [
        { beat: 0, dur: 1.0, notes: [{ s: 2, f: 4 }, { s: 0, f: 4 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 6, tech: '6th' }, { s: 0, f: 5 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 4 }, { s: 0, f: 4 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 6 }, { s: 2, f: 4 }, { s: 1, f: 5 }] }
      ]),
      bar(5, 'C#m', [
        { beat: 0, dur: 1.0, notes: [{ s: 2, f: 9 }, { s: 1, f: 9 }, { s: 0, f: 9 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 12, tech: 'b3' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 11, tech: '9th' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 9, tech: 'Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 9 }] }
      ]),
      bar(6, 'A', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 11 }, { s: 2, f: 9 }, { s: 1, f: 10 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 9, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 10, tech: 'h' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 9, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 10, tech: 'Root' }] }
      ]),
      bar(7, 'E', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 9 }, { s: 2, f: 9 }, { s: 1, f: 9 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 12 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 10 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 9, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 9, tech: 'Root' }] }
      ]),
      bar(8, 'E', [
        { beat: 0, dur: 1.0, notes: [{ s: 2, f: 9 }, { s: 1, f: 9 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 9 }, { s: 0, f: 7 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 9 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 9 }, { s: 2, f: 9 }, { s: 1, f: 9 }] }
      ])
    ]
  },

  {
    id: 'song-soul-sixths',
    kind: 'tab',
    lane: 'soul',
    level: 'Accessible',
    unlocks: 'Sliding 6th intervals (3G+1e & 4D+2B) across I–vi–IV–I',
    pairedLick: { style: 'farran', idx: 2 },
    curatedYouTube: { videoId: 'Ked5XW8TGRY', title: 'Soulful Blues Guitar Backing Track in G', channel: 'Play - Jam Tracks' },
    title: 'Sliding Soul 6ths Groove',
    artistStyle: 'Curtis Mayfield / Steve Cropper Soul Style',
    keyLabel: 'G Major (G → Em → C → G | Em → C → D → G)',
    bpm: 82,
    beatsPerBar: 4,
    groovePattern: 'neosoul',
    anchorFret: 4,
    cagedHint: 'Frets 3–12 · Two-Finger 6th Shapes (Same-Fret vs Offset)',
    sparkToneTip: 'Spark 2 Tip: Warm Tele/Strat clean, middle pickup, touch of tremolo or spring reverb.',
    xrayOverview:
      'There are only TWO 6th shapes to memorize on 3G + 1e: "Offset" (minor 6th = fret 4+3, 9+8) and "Same Fret" (major 6th = fret 5+5, 7+7, 12+12). Slide those two shapes and simple chords sound like Memphis soul!',
    sections: [
      {
        id: 'sec-top-sixths',
        name: 'Bright 3G + 1e Soul 6ths (Bars 1–4)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Pluck 3G with your pick/thumb and 1e with your middle finger (hybrid picking) so the two voices ring cleanly without hitting 2B.'
      },
      {
        id: 'sec-warm-sixths',
        name: 'Warm 4D + 2B Soul 6ths (Bars 5–8)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Drop down one string set to 4D + 2B for a warmer horn-like accompaniment, then climb back up for the G resolution.'
      }
    ],
    bars: [
      bar(1, 'G', [
        { beat: 0, dur: 1.0, notes: [{ s: 2, f: 4, tech: '3rd' }, { s: 0, f: 3, tech: 'Root' }] },
        { beat: 1, dur: 1.0, notes: [{ s: 2, f: 5, tech: 'slide' }, { s: 0, f: 5 }] },
        { beat: 2, dur: 1.0, notes: [{ s: 2, f: 7 }, { s: 0, f: 7, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 4 }, { s: 0, f: 3 }] }
      ]),
      bar(2, 'Em', [
        { beat: 0, dur: 1.0, notes: [{ s: 2, f: 7 }, { s: 0, f: 7 }] },
        { beat: 1, dur: 0.75, notes: [{ s: 2, f: 9 }, { s: 0, f: 8 }] },
        { beat: 2, dur: 1.0, notes: [{ s: 2, f: 12, tech: 'b3' }, { s: 0, f: 12, tech: 'Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 7 }, { s: 0, f: 7 }] }
      ]),
      bar(3, 'C', [
        { beat: 0, dur: 1.0, notes: [{ s: 2, f: 9, tech: '3rd' }, { s: 0, f: 8, tech: 'Root' }] },
        { beat: 1, dur: 1.0, notes: [{ s: 2, f: 7 }, { s: 0, f: 7 }] },
        { beat: 2, dur: 1.0, notes: [{ s: 2, f: 5 }, { s: 0, f: 5 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 9 }, { s: 0, f: 8 }] }
      ]),
      bar(4, 'G', [
        { beat: 0, dur: 1.0, notes: [{ s: 2, f: 7 }, { s: 0, f: 7 }] },
        { beat: 1, dur: 1.0, notes: [{ s: 2, f: 5 }, { s: 0, f: 5 }] },
        { beat: 2, dur: 1.0, notes: [{ s: 2, f: 4 }, { s: 0, f: 3 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 5 }, { s: 2, f: 4 }, { s: 1, f: 3 }] }
      ]),
      bar(5, 'Em', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 5, tech: 'b3' }, { s: 1, f: 5, tech: 'Root' }] },
        { beat: 1, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 1, f: 7 }] },
        { beat: 2, dur: 1.0, notes: [{ s: 3, f: 9 }, { s: 1, f: 8 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 5 }, { s: 1, f: 5 }] }
      ]),
      bar(6, 'C', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 5 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 1.0, notes: [{ s: 3, f: 4 }, { s: 1, f: 3 }] },
        { beat: 2, dur: 1.0, notes: [{ s: 3, f: 2, tech: '3rd' }, { s: 1, f: 1, tech: 'Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 5 }, { s: 1, f: 5 }] }
      ]),
      bar(7, 'D', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 4, tech: '3rd' }, { s: 1, f: 3, tech: 'Root' }] },
        { beat: 1, dur: 1.0, notes: [{ s: 3, f: 5 }, { s: 1, f: 5 }] },
        { beat: 2, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 1, f: 7, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 7 }, { s: 1, f: 7 }] }
      ]),
      bar(8, 'G', [
        { beat: 0, dur: 1.0, notes: [{ s: 2, f: 7 }, { s: 0, f: 7 }] },
        { beat: 1, dur: 1.0, notes: [{ s: 2, f: 5 }, { s: 0, f: 5 }] },
        { beat: 2, dur: 1.0, notes: [{ s: 2, f: 4 }, { s: 0, f: 3 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 5 }, { s: 2, f: 4 }, { s: 1, f: 3 }] }
      ])
    ]
  },

  // ============================================================================
  // LANE 3: CLASSIC BLUES & ALLMAN BROTHERS
  // ============================================================================
  {
    id: 'song-blue-sky-diagonal',
    kind: 'tab',
    lane: 'blues',
    level: 'Intermediate',
    unlocks: 'Joyful Major Pentatonic & diagonal 3-lane slides',
    pairedLick: { style: 'farran', idx: 3 },
    curatedYouTube: { videoId: '1BcRB4QNbmA', title: 'Blue Sky Jam in E Major (Allman Brothers Style)', channel: 'Now YOU Shred' },
    title: 'Blue Sky Major Pentatonic Soar',
    artistStyle: 'Dickey Betts / Allman Brothers Style',
    keyLabel: 'E Major (E → A → E → B)',
    bpm: 102,
    beatsPerBar: 4,
    groovePattern: 'neosoul',
    anchorFret: 7,
    cagedHint: 'Frets 4–12 · E Major Pentatonic Diagonal Highway + E–A–B Triads',
    sparkToneTip: 'Spark 2 Tip: Humbucker bridge/neck pickup into warm Plexi crunch (gain ~4) for singing Southern-rock sustain.',
    xrayOverview:
      'Break out of the "sad minor pentatonic box"! Bar 1 climbs straight up E Major Pentatonic diagonally across all 3 lanes (E–F#–G#–B–C#–E), then lands squarely on A and B chord triads.',
    sections: [
      {
        id: 'sec-highway',
        name: 'Diagonal Highway Climb (E → A → E → B)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Watch the 3-Lane Fretboard as Bar 1 slides diagonally from Lane 1 (5A) → Lane 2 (4D–3G) → Fast lane (2B–1e)!'
      },
      {
        id: 'sec-triad-sing',
        name: 'Singing E → B → A → E Triads',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Play the sweet 6th & 9th melodies directly over E (9-9-9), B (9-8-7), A (7-6-5), and E (6-4-5).'
      }
    ],
    bars: [
      bar(1, 'E', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 7, tech: 'Root' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 4, f: 9, tech: 'slide' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 6, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 3, f: 9 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 6, tech: '6th' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 9, tech: 'Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 9, tech: '3rd' }] }
      ]),
      bar(2, 'A', [
        { beat: 0, dur: 0.5, notes: [{ s: 2, f: 6, tech: '3rd' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 7, tech: '6th' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 10, tech: 'Root' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 9, tech: '3rd' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 10, tech: 'h' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 10, tech: 'Root' }] }
      ]),
      bar(3, 'E', [
        { beat: 0, dur: 0.5, notes: [{ s: 0, f: 12, tech: 'Root' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 0, f: 9, tech: '6th' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 12 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 9, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 11 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 9, tech: 'Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 9 }] }
      ]),
      bar(4, 'B', [
        { beat: 0, dur: 0.5, notes: [{ s: 3, f: 9, tech: 'Root' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 2, f: 8, tech: '3rd!' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 7 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 8, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 9 }] }
      ]),
      bar(5, 'E', [
        { beat: 0, dur: 0.75, notes: [{ s: 2, f: 9 }, { s: 1, f: 9 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 10, tech: 'h' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 9, tech: 'p' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 9 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 9 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 9 }, { s: 1, f: 9 }] }
      ]),
      bar(6, 'B', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 9 }, { s: 2, f: 8 }, { s: 1, f: 7 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 0, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 9, tech: 'h' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 7, tech: 'p' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 8, tech: '3rd' }] }
      ]),
      bar(7, 'A', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 0, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 7, tech: 'h' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 5, tech: 'p' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 6, tech: '3rd' }] }
      ]),
      bar(8, 'E', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 6 }, { s: 2, f: 4 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 6, tech: '6th' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 6, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 2, tech: 'Root' }] }
      ])
    ]
  },

  {
    id: 'song-thrill-minor-blues',
    kind: 'tab',
    lane: 'blues',
    level: 'Next-Level',
    unlocks: 'Nailing the Minor Blues bVI → V7 turnaround (Gmaj7 → F#7)',
    pairedLick: { style: 'blues', idx: 0 },
    curatedYouTube: { videoId: 'KuqexVjE0UE', title: 'Sad Slow Blues Backing Track in B Minor', channel: 'Sebastien Zunino' },
    title: 'Minor Blues Turnaround in Bm',
    artistStyle: 'B.B. King / Minor Blues Style',
    keyLabel: 'B Minor Blues (Bm7 → Em7 | Gmaj7 → F#7 → Bm7)',
    bpm: 72,
    beatsPerBar: 4,
    groovePattern: 'blues',
    anchorFret: 7,
    cagedHint: 'Frets 5–10 · Targeting F#7’s A# (4D Fret 8) Back to B!',
    sparkToneTip: 'Spark 2 Tip: Clean-to-warm ES-335 / Blues Deluxe preset, neck pickup with tone rolled to 7.',
    xrayOverview:
      'Every minor blues player eventually hits the Gmaj7 → F#7 turnaround. The secret is ONE note: on Bar 6 (F#7), target A# on 4D fret 8 (the major 3rd of F#7) — then resolve it up ONE fret to B (4D fret 9) on Bar 7!',
    sections: [
      {
        id: 'sec-minor-head',
        name: 'Bm7 → Em7 Call & Response (Bars 1–4)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Stay right around Fret 7. Notice how Em7 (9-7-8) shares 3G fret 7 (D) with Bm7 (7-7-7)!'
      },
      {
        id: 'sec-bvi-v7',
        name: 'Iconic Gmaj7 → F#7 → Bm7 Turnaround (Bars 5–8)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Watch 4D fret 8 (A#) light up on Bar 6 (F#7), then resolve half-step up to 4D fret 9 (B) on Bar 7!'
      }
    ],
    bars: [
      bar(1, 'Bm7', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 2, f: 7 }, { s: 1, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 10, tech: 'b7' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 7, tech: 'Root' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 10 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 7 }] }
      ]),
      bar(2, 'Em7', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 9 }, { s: 2, f: 7 }, { s: 1, f: 8 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 8, tech: 'b3' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 7 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 10, tech: 'b7' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 8, tech: 'b3' }] }
      ]),
      bar(3, 'Bm7', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 2, f: 7 }, { s: 1, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 9 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 7, tech: 'b3' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 9, tech: 'Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 7, tech: 'b7' }] }
      ]),
      bar(4, 'Bm7', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 9 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 10 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 0, f: 7, tech: 'Root' }] }
      ]),
      bar(5, 'Gmaj7', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 9 }, { s: 2, f: 7 }, { s: 1, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 3, f: 5, tech: 'Root' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 7 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 7, tech: 'maj7' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 0, f: 7, tech: '3rd' }] }
      ]),
      bar(6, 'F#7', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 8, tech: '3rd (A#)!' }, { s: 2, f: 6 }, { s: 1, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 6 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 8, tech: 'A#→B' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 9, tech: 'b7' }] }
      ]),
      bar(7, 'Bm7', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 9, tech: 'Resolve B!' }, { s: 2, f: 7 }, { s: 1, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 7 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 7 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 9 }] }
      ]),
      bar(8, 'F#7', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 8 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 6 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 8, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 9, tech: 'b7' }] }
      ])
    ]
  },

  {
    id: 'song-melissa-drones',
    kind: 'tab',
    lane: 'blues',
    level: 'Accessible',
    unlocks: 'Open-string drone chords moving effortlessly up the neck',
    pairedLick: { style: 'farran', idx: 1 },
    curatedYouTube: { videoId: '0lR3jPf7u2Q', title: 'Melissa Backing Track (Allman Brothers Style)', channel: 'Jeff Williams Guitar' },
    title: 'Open-String Drone Arpeggio in E',
    artistStyle: 'Allman Brothers / Acoustic-Electric Style',
    keyLabel: 'E Major (E → F#m → G#m → A)',
    bpm: 84,
    beatsPerBar: 4,
    groovePattern: 'travis',
    anchorFret: 4,
    cagedHint: 'Frets 0–7 · Sliding E-Family Shapes + Ringing Open B & e',
    sparkToneTip: 'Spark 2 Tip: Shimmering acoustic or clean Fender Deluxe with light chorus/reverb.',
    xrayOverview:
      'Huge musical payoff for friendly left-hand shapes: keep the top two strings (2B and 1e) open and ringing while one compact 3-finger shape glides smoothly from Fret 2 (E) → Fret 4 (F#m) → Fret 6 (G#m) → Fret 7 (A).',
    sections: [
      {
        id: 'sec-climb',
        name: 'Ascending Drones (E → F#m → G#m → A)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Arch your fingers cleanly so open 2B and 1e ring out like chimes against every moving chord.'
      },
      {
        id: 'sec-descend',
        name: 'Descending Resolve (A → G#m → F#m → E)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Walk the exact shapes smoothly back down the neck to open E major — steady right-hand arpeggio pulse throughout.'
      }
    ],
    bars: [
      bar(1, 'E', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 2 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 2 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 1, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 0, tech: 'open' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 0, tech: 'open' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 3, dur: 0.5, notes: [{ s: 2, f: 1 }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 2 }] }
      ]),
      bar(2, 'F#m', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 4 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 4 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 2, tech: 'b3' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 0, tech: 'open' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 0, tech: 'open' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 3, dur: 0.5, notes: [{ s: 2, f: 2 }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 4 }] }
      ]),
      bar(3, 'G#m', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 6 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 6 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 4, tech: 'b3' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 0, tech: 'open' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 0, tech: 'open' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 3, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 6 }] }
      ]),
      bar(4, 'A', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 7 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 7 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 6, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 0, tech: 'open' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 0, tech: 'open' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 3, dur: 0.5, notes: [{ s: 2, f: 6 }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 7 }] }
      ]),
      bar(5, 'A', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 0 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 6 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 7 }] }
      ]),
      bar(6, 'G#m', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 6 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 6 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 3, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 6 }] }
      ]),
      bar(7, 'F#m', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 4 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 4 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 2 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 3, dur: 0.5, notes: [{ s: 2, f: 2 }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 4 }] }
      ]),
      bar(8, 'E', [
        { beat: 0, dur: 0.5, notes: [{ s: 5, f: 0 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 4, f: 2 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 2 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 1 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 0 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 5, f: 0 }, { s: 3, f: 2 }, { s: 2, f: 1 }, { s: 1, f: 0 }] }
      ])
    ]
  },

  // ============================================================================
  // LANE 4: ACOUSTIC AMERICANA, FOLK & FLATPICKING
  // ============================================================================
  {
    id: 'song-deep-river-blues',
    kind: 'tab',
    lane: 'acoustic',
    level: 'Next-Level',
    unlocks: 'Alternating thumb bass + blues melody independence',
    pairedLick: { style: 'blues', idx: 2 },
    curatedYouTube: { videoId: 'TpuFEOr-4jg', title: 'Easy Acoustic Blues Backing Track in E', channel: 'Quist' },
    title: 'Deep River Blues (Traditional)',
    artistStyle: 'Traditional / Doc Watson Fingerstyle in E',
    keyLabel: 'E Blues (E → E7 → A7 | E → C#7 → B7 → E)',
    bpm: 88,
    beatsPerBar: 4,
    groovePattern: 'travis',
    anchorFret: 2,
    cagedHint: 'Open Position (Frets 0–4) · Steady Thumb on 6E–5A–4D',
    sparkToneTip: 'Spark 2 Tip: Acoustic flat clean preset (or play acoustic unplugged!). Keep thumb steady like a train.',
    xrayOverview:
      'The gold standard of acoustic blues: your thumb keeps an unshakable quarter-note pulse alternating between 6E/5A and 4D while your index & middle fingers pinch melody notes on the treble strings.',
    sections: [
      {
        id: 'sec-verse',
        name: 'Alternating Bass Groove (E → E7 → A7)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Practice ONLY the low thumb notes (6E–4D on E, 5A–4D on A7) first at 65 BPM, then add the top melody pinches!'
      },
      {
        id: 'sec-turn',
        name: 'Ragtime Turnaround (E → C#7 → B7 → E)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Classic ragtime-blues harmony (I → VI7 → V7 → I) finishing with the iconic descending chromatic blues walkdown in Bar 8.'
      }
    ],
    bars: [
      bar(1, 'E', [
        { beat: 0, dur: 0.75, notes: [{ s: 5, f: 0, tech: 'thumb' }, { s: 0, f: 0 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 2, tech: 'thumb' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 3, tech: 'b7' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 5, f: 0 }, { s: 0, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 2 }, { s: 2, f: 1, tech: '3rd' }] }
      ]),
      bar(2, 'E7', [
        { beat: 0, dur: 0.75, notes: [{ s: 5, f: 0 }, { s: 0, f: 0 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 2 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 3, tech: 'b7' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 5, f: 0 }, { s: 1, f: 0 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 0, tech: 'b7' }, { s: 2, f: 1 }] }
      ]),
      bar(3, 'A7', [
        { beat: 0, dur: 0.75, notes: [{ s: 4, f: 0 }, { s: 0, f: 3, tech: 'b7' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 2 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 2, tech: '6th' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 4, f: 0 }, { s: 0, f: 0 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 2 }, { s: 1, f: 2, tech: '3rd' }] }
      ]),
      bar(4, 'A7', [
        { beat: 0, dur: 0.75, notes: [{ s: 4, f: 0 }, { s: 1, f: 2 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 2 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 0, tech: 'b7' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 4, f: 0 }, { s: 1, f: 2 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 2 }, { s: 0, f: 0 }] }
      ]),
      bar(5, 'E', [
        { beat: 0, dur: 0.75, notes: [{ s: 5, f: 0 }, { s: 2, f: 1 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 2 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 5, f: 0 }, { s: 0, f: 0 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 2 }, { s: 1, f: 0 }] }
      ]),
      bar(6, 'C#7', [
        { beat: 0, dur: 0.75, notes: [{ s: 4, f: 4 }, { s: 1, f: 2 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 3, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 4, tech: 'b7' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 4, f: 4 }, { s: 1, f: 2 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 3 }] }
      ]),
      bar(7, 'B7', [
        { beat: 0, dur: 0.75, notes: [{ s: 4, f: 2 }, { s: 0, f: 2 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 1, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 4, f: 2 }, { s: 2, f: 2, tech: 'b7' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 1 }] }
      ]),
      bar(8, 'E', [
        { beat: 0, dur: 0.5, notes: [{ s: 5, f: 0 }, { s: 0, f: 0 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 2, f: 4 }, { s: 0, f: 4 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 3, tech: 'chr' }, { s: 0, f: 3 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 2 }, { s: 0, f: 2 }] },
        { beat: 2, dur: 0.75, notes: [{ s: 2, f: 1, tech: '3rd' }, { s: 0, f: 0 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 4, f: 2, tech: 'V→I' }] }
      ])
    ]
  },

  {
    id: 'song-whiskey-before-breakfast',
    kind: 'tab',
    lane: 'acoustic',
    level: 'Intermediate',
    unlocks: 'Clean alternate picking (↓ ↑) & cross-string accuracy',
    pairedLick: { style: 'bluegrass', idx: 2 },
    curatedYouTube: { videoId: 'Oyc2XOabo38', title: 'Whiskey Before Breakfast Bluegrass Backing Track (80 BPM)', channel: 'BBT Bluegrass Backing Tracks' },
    title: 'Whiskey Before Breakfast (Traditional)',
    artistStyle: 'Traditional Fiddle Tune / Flatpicking in D',
    keyLabel: 'D Major (D → G → D → A7 → D)',
    bpm: 100,
    beatsPerBar: 4,
    groovePattern: 'travis',
    anchorFret: 2,
    cagedHint: 'Open Position (Frets 0–5) · Strictly Alternate Pick ↓ ↑ ↓ ↑',
    sparkToneTip: 'Spark 2 Tip: Crisp Acoustic clean (no heavy reverb) so every picked eighth note pops clearly.',
    xrayOverview:
      'One of the most joyful flatpicking tunes ever written — and secretly the best alternate-picking workout in existence. Play downstrokes on every beat (1, 2, 3, 4) and upstrokes on every "&"!',
    sections: [
      {
        id: 'sec-a-part',
        name: 'A-Part Melody (D → D → G → D)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Notice how Bars 1–2 climb straight up the open D major triad (D–F#–A–D), then Bar 3 arpeggiates G major cleanly!'
      },
      {
        id: 'sec-b-part',
        name: 'B-Part Climb & Cadence (G → D → A7 → D)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Keep your pick relaxed and alternate ↓ ↑ across 1e–2B–3G. Hit C# (2B fret 2) brightly on Bar 7 (A7) to pull home to D!'
      }
    ],
    bars: [
      bar(1, 'D', [
        { beat: 0, dur: 0.5, notes: [{ s: 3, f: 0, tech: '↓ Root' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 2, tech: '↑' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 4, tech: '↓ 3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↑' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↓' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 4, tech: '↑' }] },
        { beat: 3, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↓' }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 4, tech: '↑' }] }
      ]),
      bar(2, 'D', [
        { beat: 0, dur: 0.5, notes: [{ s: 3, f: 0, tech: '↓' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 2, tech: '↑' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 4, tech: '↓' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↑' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 3, tech: '↓ Root' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↑' }] },
        { beat: 3, dur: 0.5, notes: [{ s: 3, f: 4, tech: '↓' }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 0, tech: '↑' }] }
      ]),
      bar(3, 'G', [
        { beat: 0, dur: 0.5, notes: [{ s: 3, f: 5, tech: '↓ Root' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 2, f: 4, tech: '↑ 3rd' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 3, tech: '↓' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 3, tech: '↑ Root' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 2, tech: '↓' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 0, tech: '↑' }] },
        { beat: 3, dur: 0.5, notes: [{ s: 1, f: 3, tech: '↓' }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 1, f: 0, tech: '↑' }] }
      ]),
      bar(4, 'D', [
        { beat: 0, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↓' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 1, f: 3, tech: '↑' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 0, f: 2, tech: '↓ 3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 0, tech: '↑' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 3, tech: '↓' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↑' }] },
        { beat: 3, dur: 0.5, notes: [{ s: 3, f: 4, tech: '↓' }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 0, tech: '↑' }] }
      ]),
      bar(5, 'G', [
        { beat: 0, dur: 0.5, notes: [{ s: 2, f: 0, tech: '↓ Root' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 2, f: 4, tech: '↑' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 3, tech: '↓' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 3, tech: '↑' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 2, tech: '↓' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 3, tech: '↑' }] },
        { beat: 3, dur: 0.5, notes: [{ s: 0, f: 5, tech: '↓' }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 0, f: 3, tech: '↑' }] }
      ]),
      bar(6, 'D', [
        { beat: 0, dur: 0.5, notes: [{ s: 0, f: 2, tech: '↓ 3rd' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 0, f: 0, tech: '↑' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 3, tech: '↓' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↑' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 4, tech: '↓' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↑' }] },
        { beat: 3, dur: 0.5, notes: [{ s: 1, f: 3, tech: '↓' }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 0, f: 2, tech: '↑' }] }
      ]),
      bar(7, 'A7', [
        { beat: 0, dur: 0.5, notes: [{ s: 0, f: 0, tech: '↓' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 1, f: 2, tech: '↑ 3rd' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 0, tech: '↓ b7' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↑' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 2, tech: '↓' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 0, tech: '↑' }] },
        { beat: 3, dur: 0.5, notes: [{ s: 1, f: 3, tech: '↓' }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 1, f: 2, tech: '↑' }] }
      ]),
      bar(8, 'D', [
        { beat: 0, dur: 0.5, notes: [{ s: 1, f: 3, tech: '↓' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 2, f: 2, tech: '↑' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 4, tech: '↓' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 3, f: 2, tech: '↑' }] },
        { beat: 2, dur: 1.0, notes: [{ s: 3, f: 0, tech: 'Root' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 0 }, { s: 2, f: 2 }, { s: 1, f: 3 }, { s: 0, f: 2 }] }
      ])
    ]
  },

  {
    id: 'song-ripple-walk',
    kind: 'tab',
    lane: 'acoustic',
    level: 'Accessible',
    unlocks: 'Walking basslines connecting chords (campfire → full band)',
    pairedLick: { style: 'bluegrass', idx: 1 },
    curatedYouTube: { videoId: 'fcyuO0snIgM', title: 'Ripple Play-Along Track in G', channel: 'Joanne Cooper' },
    title: 'Campfire Walking-Bass Americana',
    artistStyle: 'Grateful Dead (Ripple / Friend of the Devil) Style',
    keyLabel: 'G Major (G → C → D → G | G → Em → C → D)',
    bpm: 92,
    beatsPerBar: 4,
    groovePattern: 'travis',
    anchorFret: 2,
    cagedHint: 'Open Position (Frets 0–4) · Connecting Chords with Bass Runs',
    sparkToneTip: 'Spark 2 Tip: Warm acoustic dreadnought preset or clean chimey electric — emphasize the low bass walk!',
    xrayOverview:
      'Turn choppy campfire strumming into a rolling acoustic band! On Beats 3–4 of each bar, walk the bass note straight into the next chord’s root (G→A→B→C, G→F#→Em, C→C#→D).',
    sections: [
      {
        id: 'sec-walk-up',
        name: 'G → C → D → G Walk-Ups (Bars 1–4)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Play Bass → Strum on Beats 1–2, then walk the low strings smoothly on Beats 3–4 right into the next chord.'
      },
      {
        id: 'sec-walk-down',
        name: 'Descending Bass Walk (G → Em → C → D)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Feel that iconic G (6E:3) → F# (6E:2) → Em (6E:0) walkdown in Bar 5, and the C → C# → D chromatic lift in Bar 7!'
      }
    ],
    bars: [
      bar(1, 'G', [
        { beat: 0, dur: 0.75, notes: [{ s: 5, f: 3, tech: 'Bass' }] },
        { beat: 1, dur: 1.0, notes: [{ s: 2, f: 0 }, { s: 1, f: 0 }, { s: 0, f: 3 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 5, f: 3, tech: 'walk G' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 4, f: 0, tech: '→A' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 4, f: 2, tech: '→B' }] }
      ]),
      bar(2, 'C', [
        { beat: 0, dur: 0.75, notes: [{ s: 4, f: 3, tech: 'C Root!' }] },
        { beat: 1, dur: 0.75, notes: [{ s: 3, f: 2 }, { s: 2, f: 0 }, { s: 1, f: 1 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 3, tech: 'h (9th)' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 1, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 4, f: 3, tech: '→D' }] }
      ]),
      bar(3, 'D', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 0, tech: 'D Root!' }] },
        { beat: 1, dur: 0.75, notes: [{ s: 2, f: 2 }, { s: 1, f: 3 }, { s: 0, f: 2 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 0, tech: 'walk D' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 4, f: 2, tech: '→B' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 4, f: 0, tech: '→A' }] }
      ]),
      bar(4, 'G', [
        { beat: 0, dur: 0.75, notes: [{ s: 5, f: 3, tech: 'G Root!' }] },
        { beat: 1, dur: 0.75, notes: [{ s: 3, f: 0 }, { s: 2, f: 0 }, { s: 1, f: 0 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 2, tech: 'h' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 0, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 0 }] }
      ]),
      bar(5, 'G', [
        { beat: 0, dur: 0.75, notes: [{ s: 5, f: 3, tech: 'G' }] },
        { beat: 1, dur: 1.0, notes: [{ s: 2, f: 0 }, { s: 1, f: 0 }] },
        { beat: 2, dur: 0.75, notes: [{ s: 5, f: 2, tech: 'F# walk!' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 0 }, { s: 1, f: 0 }] }
      ]),
      bar(6, 'Em', [
        { beat: 0, dur: 0.75, notes: [{ s: 5, f: 0, tech: 'Em!' }] },
        { beat: 1, dur: 1.0, notes: [{ s: 3, f: 2 }, { s: 2, f: 0 }, { s: 1, f: 0 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 5, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 5, f: 3, tech: 'walk G' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 4, f: 2, tech: '→B' }] }
      ]),
      bar(7, 'C', [
        { beat: 0, dur: 0.75, notes: [{ s: 4, f: 3, tech: 'C!' }] },
        { beat: 1, dur: 0.75, notes: [{ s: 3, f: 2 }, { s: 2, f: 0 }, { s: 1, f: 1 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 4, f: 3, tech: 'C' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 4, f: 4, tech: 'C#→D!' }] }
      ]),
      bar(8, 'D', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 0, tech: 'D!' }] },
        { beat: 1, dur: 0.75, notes: [{ s: 2, f: 2 }, { s: 1, f: 3 }, { s: 0, f: 2 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 2 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 0 }, { s: 2, f: 2 }, { s: 1, f: 3 }, { s: 0, f: 2 }] }
      ])
    ]
  }
];
