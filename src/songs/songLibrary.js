// @ts-check
import { NOTES, STRING_MIDI, STRING_NAMES } from '../theory/fretboardSolver.js';
import {
  parseChordSymbol,
  parseChordProgressionText,
  inferChordFromMidiNotes
} from './chordParser.js';
import { NEXT_LEVEL_SONGS, SONG_LANES } from './nextLevelSongs.js';

export { SONG_LANES };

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

/**
 * Four starter Song Studies crafted for intermediate players who want to learn
 * fretboard harmony, voice leading, and phrasing through real musical grooves.
 */
export const STARTER_SONGS = [
  {
    id: 'song-althea-mixolydian',
    kind: 'tab',
    lane: 'jam',
    level: 'Intermediate',
    unlocks: 'Triad-driven Mixolydian lines & chromatic 2→b3→3 walk-ups',
    pairedLick: { style: 'garcia', idx: 0 },
    curatedYouTube: { videoId: 'V_Z2ppB6C1E', title: 'Althea Backing Track (Grateful Dead)', channel: 'Jeff Williams Guitar' },
    title: 'Althea-Style Mixolydian Groove',
    artistStyle: 'Jerry Garcia / Grateful Dead',
    keyLabel: 'A Mixolydian (Bm → A → E → A)',
    bpm: 88,
    beatsPerBar: 4,
    groovePattern: 'neosoul',
    anchorFret: 5,
    cagedHint: 'Frets 4–7 · A-Shape Bm & E-Shape A Triads',
    sparkToneTip: 'Spark 2 Tip: Clean Twin / Blackface preset, middle pickup, light spring reverb, zero drive for crystal pitch tracking.',
    xrayOverview:
      'Every iconic Jerry line in this groove outlines the chord triads directly on strings 4D–3G–2B instead of wandering through a static scale box. Notice how the A → E → A turnaround uses the chromatic 2 → b3 → 3 walk-up into the major 3rd (amber) on Beat 1.',
    sections: [
      {
        id: 'sec-main',
        name: 'Main Riff & Triad Bounce',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Watch how Bm (Fret 7/4) resolves into A major (Fret 5/6/7) by shifting just 1–2 frets, then climbs the E triad before landing right back on A’s 3rd (C#).'
      },
      {
        id: 'sec-turn',
        name: 'Chromatic Garcia Run',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'The signature Garcia move: approach the 3rd of A (C#, 3G fret 6) from a half-step below (C natural, fret 5), then outline the E7 guide tones (G# & D) cleanly.'
      }
    ],
    bars: [
      bar(1, 'Bm', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 9 }, { s: 2, f: 7 }, { s: 1, f: 7 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 7 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 7 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 7, tech: 'accent' }] }
      ]),
      bar(2, 'A', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 6, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 7, tech: 'h' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 6 }] }
      ]),
      bar(3, 'E', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 6 }, { s: 2, f: 4 }, { s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 6, tech: '3rd' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 4 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 5 }] }
      ]),
      bar(4, 'A', [
        { beat: 0, dur: 0.75, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 5, tech: 'b3→' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 6, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 7, tech: 'Root' }] }
      ]),
      bar(5, 'Bm', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 2 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 4 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 3, tech: 'b3' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 4 }] }
      ]),
      bar(6, 'A', [
        { beat: 0, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 2, f: 5, tech: 'chr' }] },
        { beat: 1, dur: 0.75, notes: [{ s: 2, f: 6, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 5 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 5 }] }
      ]),
      bar(7, 'E7', [
        { beat: 0, dur: 0.5, notes: [{ s: 0, f: 4, tech: '3rd' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 3, tech: 'b7' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 6, tech: '3rd' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 3, tech: 'b7→3' }] }
      ]),
      bar(8, 'A', [
        { beat: 0, dur: 1.0, notes: [{ s: 2, f: 6, tech: 'resolve' }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 3, f: 7 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 6 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 2, f: 6 }, { s: 1, f: 5 }] }
      ])
    ]
  },
  {
    id: 'song-stormy-slow-blues',
    kind: 'tab',
    lane: 'blues',
    level: 'Intermediate',
    unlocks: '1-fret guide-tone shifts (G7 → C9 → C#dim7) in 12/8',
    pairedLick: { style: 'blues', idx: 1 },
    curatedYouTube: { videoId: 'KASgnQXLZrw', title: 'Slow Blues Backing Track in G', channel: 'Quist' },
    title: 'Stormy Slow Blues in G (12/8)',
    artistStyle: 'T-Bone Walker / B.B. King / Allman',
    keyLabel: 'G Blues (I7 → IV9 → #IVdim7 → I–vi–ii–V)',
    bpm: 64,
    beatsPerBar: 4,
    groovePattern: 'blues',
    anchorFret: 3,
    cagedHint: 'Frets 3–6 · 3-String Guide-Tone Shells (4D–3G–2B)',
    sparkToneTip: 'Spark 2 Tip: Edge-of-breakup Tweed/Blues Jr preset (gain ~3.5), neck pickup rolled to 8 for singing sustain.',
    xrayOverview:
      'Instead of barre chords jumping across the neck, watch how the 3rd and b7 (amber + plum) on strings 4D & 3G glide down by just ONE fret from G7 (F/B) to C9 (E/Bb) — then step chromatically through C#dim7 right back home.',
    sections: [
      {
        id: 'sec-head',
        name: 'Opening I7 → IV9 → #IVdim7',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Lock your hand around Fret 3. On G7 → C9, notice F (4D fret 3) drops 1 fret to E (4D fret 2) while B (3G fret 4) drops 1 fret to Bb (3G fret 3). That half-step slide IS the sound of blues harmony.'
      },
      {
        id: 'sec-turnaround',
        name: 'Classic I → vi → ii → V Turnaround',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'G7 → Em7 → Am7 → D9 walks straight through guide tones. Try playing only the 2-note 3rd+7th shells while humming the bass line.'
      }
    ],
    bars: [
      bar(1, 'G7', [
        { beat: 0, dur: 1.0, notes: [{ s: 5, f: 3 }, { s: 3, f: 3 }, { s: 2, f: 4 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 3, tech: 'b3→' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 4, tech: '3rd' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 5 }] }
      ]),
      bar(2, 'C7', [
        { beat: 0, dur: 1.0, notes: [{ s: 4, f: 3 }, { s: 3, f: 2 }, { s: 2, f: 3 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 3 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 3, tech: 'b7' }] }
      ]),
      bar(3, 'C#dim7', [
        { beat: 0, dur: 1.0, notes: [{ s: 4, f: 4 }, { s: 3, f: 2 }, { s: 2, f: 3 }, { s: 1, f: 2 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 2 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 3 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 0, f: 3 }] }
      ]),
      bar(4, 'G7', [
        { beat: 0, dur: 1.0, notes: [{ s: 5, f: 3 }, { s: 3, f: 3 }, { s: 2, f: 4 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 6, tech: 'b7' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 4, tech: '3rd' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 5 }] }
      ]),
      bar(5, 'Em7', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 2 }, { s: 2, f: 4 }, { s: 1, f: 3 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 3, tech: 'b3' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 4 }] }
      ]),
      bar(6, 'Am7', [
        { beat: 0, dur: 1.0, notes: [{ s: 5, f: 5 }, { s: 3, f: 5 }, { s: 2, f: 5 }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 3 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 5, tech: 'b3' }] }
      ]),
      bar(7, 'D7', [
        { beat: 0, dur: 1.0, notes: [{ s: 4, f: 5 }, { s: 3, f: 4 }, { s: 2, f: 5 }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 5, tech: 'b7' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 4, tech: '3rd' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 5 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 1, f: 3 }] }
      ]),
      bar(8, 'G7', [
        { beat: 0, dur: 1.0, notes: [{ s: 5, f: 3 }, { s: 3, f: 3 }, { s: 2, f: 4 }, { s: 1, f: 3 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 3, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 4 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 3 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 4, f: 5 }, { s: 3, f: 4 }, { s: 2, f: 5 }] }
      ])
    ]
  },
  {
    id: 'song-little-wing-soul',
    kind: 'tab',
    lane: 'soul',
    level: 'Next-Level',
    unlocks: 'Hendrix/Mayer triad hammer-ons (6th & 9th embellishments)',
    pairedLick: { style: 'farran', idx: 0 },
    curatedYouTube: { videoId: 'VrxmqdFxKpI', title: 'Hendrix-Style Psychedelic Jam in E Minor', channel: 'Now YOU Shred' },
    title: 'Slow-Burn Soul Ballad in Em',
    artistStyle: 'Hendrix / John Mayer / Alex Farran',
    keyLabel: 'E Minor / G Major (Em → G → Am → Em → Bm → Am → C → D)',
    bpm: 72,
    beatsPerBar: 4,
    groovePattern: 'ambient',
    anchorFret: 5,
    cagedHint: 'Frets 3–9 · Double-Stop Triad Embellishments (6th & 9th)',
    sparkToneTip: 'Spark 2 Tip: Glassy Strat neck pickup into clean Silverface/Two-Rock style amp + subtle plate reverb.',
    xrayOverview:
      'The secret to Hendrix/Mayer/Farran rhythm-lead playing is building every fill directly on top of a small 3-string triad — hammering your ring/pinky onto the 6th or 9th and pulling back to the chord tone.',
    sections: [
      {
        id: 'sec-verse-a',
        name: 'Em → G → Am → Em (Triad Fills)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Play the 3-string triad first, then ornament the top two strings with hammer-ons from the major pentatonic. Your fretting index finger stays anchored like a mini-capo.'
      },
      {
        id: 'sec-verse-b',
        name: 'Bm → Am → C → D (Climb & Resolve)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'Sliding the exact same minor shape down two frets (Bm → Am), then opening into C and D triads with suspended 4th/9th pinky bells.'
      }
    ],
    bars: [
      bar(1, 'Em', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 9 }, { s: 2, f: 9 }, { s: 1, f: 8 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 8 }, { s: 0, f: 7 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 10, tech: 'h' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 8, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 9 }, { s: 1, f: 8 }] }
      ]),
      bar(2, 'G', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 5 }, { s: 2, f: 4 }, { s: 1, f: 3 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 4 }, { s: 1, f: 3 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 5, tech: 'h (6th)' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 3, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 4 }, { s: 3, f: 5 }] }
      ]),
      bar(3, 'Am', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 2, f: 5 }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 5 }, { s: 1, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 2, f: 7, tech: 'h (9th)' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 0, f: 5 }, { s: 1, f: 5 }] }
      ]),
      bar(4, 'Em', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 5 }, { s: 2, f: 4 }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 4 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 5 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 3, f: 2 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 5, f: 0 }, { s: 3, f: 2 }, { s: 2, f: 0 }] }
      ]),
      bar(5, 'Bm', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 9 }, { s: 2, f: 7 }, { s: 1, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 7 }, { s: 1, f: 7 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 9, tech: 'h' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 7, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 7 }] }
      ]),
      bar(6, 'Am', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 2, f: 5 }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 5 }, { s: 1, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 8, tech: 'b3' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 5 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 5 }] }
      ]),
      bar(7, 'C', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 5 }, { s: 2, f: 5 }, { s: 1, f: 5 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 5 }, { s: 0, f: 3 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 5, tech: 'h (6th)' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 3, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 5 }, { s: 1, f: 5 }] }
      ]),
      bar(8, 'D', [
        { beat: 0, dur: 1.0, notes: [{ s: 3, f: 7 }, { s: 2, f: 7 }, { s: 1, f: 7 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 7 }, { s: 0, f: 5 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 7, tech: 'h (6th)' }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 5, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 7 }, { s: 1, f: 7 }, { s: 0, f: 5 }] }
      ])
    ]
  },
  {
    id: 'song-blackberry-bluegrass',
    kind: 'tab',
    lane: 'acoustic',
    level: 'Intermediate',
    unlocks: 'Open-position flatpicking chord tones & the classic G-run',
    pairedLick: { style: 'bluegrass', idx: 0 },
    curatedYouTube: { videoId: 'SknFtfea7rA', title: '3-Chord Bluegrass Progression in G (75 BPM)', channel: 'BBT Bluegrass Backing Tracks' },
    title: 'Bluegrass Flatpicking Breakdown in G',
    artistStyle: 'Doc Watson / Tony Rice',
    keyLabel: 'G Major (G → D → C → G | C → G → A7 → D)',
    bpm: 96,
    beatsPerBar: 4,
    groovePattern: 'travis',
    anchorFret: 2,
    cagedHint: 'Open Position (Frets 0–4) · G–C–D–A7 Chord-Tone Walkdowns',
    sparkToneTip: 'Spark 2 Tip: Acoustic / Flat clean preset with crisp top-end, or play unplugged next to your mic.',
    xrayOverview:
      'Great bluegrass solos are just chord arpeggios stitched together with open-string passing tones. Watch every downbeat (Beat 1) land squarely on a Root, 3rd, or 5th of the bar’s chord.',
    sections: [
      {
        id: 'sec-a-part',
        name: 'A-Part Melody (G → D → C → G)',
        startBar: 0,
        endBar: 3,
        xrayNote:
          'Every single downbeat outlines the underlying open G, D, or C shape. Notice the signature G-run closing Bar 4!'
      },
      {
        id: 'sec-b-part',
        name: 'Tag & Turnaround (C → G → A7 → D)',
        startBar: 4,
        endBar: 7,
        xrayNote:
          'A7 introduces C# (2B fret 2) — the bright major 3rd that pulls directly into D major on Bar 8.'
      }
    ],
    bars: [
      bar(1, 'G', [
        { beat: 0, dur: 0.5, notes: [{ s: 5, f: 3, tech: 'Root' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 2, f: 0 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 3 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 2 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 0, f: 0 }] },
        { beat: 3, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 1, f: 0 }] }
      ]),
      bar(2, 'D', [
        { beat: 0, dur: 0.5, notes: [{ s: 3, f: 0, tech: 'Root' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 2, f: 2 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 2, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 3, dur: 0.5, notes: [{ s: 2, f: 2 }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 0 }] }
      ]),
      bar(3, 'C', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 3, tech: 'Root' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 2, tech: '3rd' }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 0 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 1 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 1 }] },
        { beat: 3, dur: 0.5, notes: [{ s: 2, f: 0 }] },
        { beat: 3.5, dur: 0.5, notes: [{ s: 3, f: 2 }] }
      ]),
      bar(4, 'G', [
        { beat: 0, dur: 0.5, notes: [{ s: 5, f: 3 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 4, f: 0 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 4, f: 1, tech: 'h' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 4, f: 2, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 3, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 2, tech: 'p' }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 0, tech: 'G-Run!' }] }
      ]),
      bar(5, 'C', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 3 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 2 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 0 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 1 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 1 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 0 }] }
      ]),
      bar(6, 'G', [
        { beat: 0, dur: 0.5, notes: [{ s: 5, f: 3 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 4, f: 2 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 3, f: 0 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 2, f: 0 }] },
        { beat: 2, dur: 0.5, notes: [{ s: 1, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 2, f: 0 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 0 }] }
      ]),
      bar(7, 'A7', [
        { beat: 0, dur: 0.5, notes: [{ s: 4, f: 0, tech: 'Root' }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 3, f: 2 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 2, f: 0, tech: 'b7' }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 1, f: 2, tech: '3rd' }] },
        { beat: 2, dur: 0.5, notes: [{ s: 0, f: 0 }] },
        { beat: 2.5, dur: 0.5, notes: [{ s: 1, f: 2 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 2, f: 0 }] }
      ]),
      bar(8, 'D', [
        { beat: 0, dur: 0.5, notes: [{ s: 3, f: 0 }] },
        { beat: 0.5, dur: 0.5, notes: [{ s: 2, f: 2 }] },
        { beat: 1, dur: 0.5, notes: [{ s: 1, f: 3 }] },
        { beat: 1.5, dur: 0.5, notes: [{ s: 0, f: 2 }] },
        { beat: 2, dur: 1.0, notes: [{ s: 3, f: 0 }, { s: 2, f: 2 }, { s: 1, f: 3 }, { s: 0, f: 2 }] },
        { beat: 3, dur: 1.0, notes: [{ s: 3, f: 0 }] }
      ])
    ]
  },
  ...NEXT_LEVEL_SONGS
];

/**
 * Parses a Guitar Pro (.gp, .gp3, .gp4, .gp5, .gpx, .gp7, .gp8), MusicXML, or alphaTex buffer
 * using @coderline/alphatab's pure-JS ScoreLoader into a Song Workbench song object.
 *
 * @param {Uint8Array} bytes
 * @param {string} [filename]
 */
export async function parseGuitarProBytes(bytes, filename = 'Imported Song.gp') {
  const alphaTab = await import('@coderline/alphatab');
  const settings = new alphaTab.Settings();
  const score = alphaTab.importer.ScoreLoader.loadScoreFromBytes(bytes, settings);
  if (!score || !score.tracks || score.tracks.length === 0) {
    throw new Error('No playable tracks found in this Guitar Pro file.');
  }

  const playableTracks = score.tracks
    .map((track, idx) => ({ track, idx }))
    .filter(({ track }) => {
      const staff = track.staves?.[0];
      return staff && !staff.isPercussion && staff.bars && staff.bars.length > 0;
    });

  const targetTracks = playableTracks.length ? playableTracks : [{ track: score.tracks[0], idx: 0 }];

  const parsedTracks = targetTracks.map(({ track, idx }) => {
    const staff = track.staves[0];
    const tuning = Array.isArray(staff.tuning) && staff.tuning.length ? staff.tuning : STRING_MIDI;
    const stringCount = tuning.length || 6;

    let lastChord = { r: 0, q: 'maj', symbol: 'C', displayName: 'C' };
    const bars = [];
    const sections = [];
    const fretSamples = [];

    for (let bIdx = 0; bIdx < staff.bars.length; bIdx++) {
      const gpBar = staff.bars[bIdx];
      const masterBar = gpBar.masterBar;
      const sectionText = masterBar?.section?.text?.trim();
      if (sectionText) {
        sections.push({
          id: `gp-sec-${bIdx}`,
          name: sectionText,
          startBar: bIdx,
          endBar: bIdx, // finalized after loop
          xrayNote: `Imported section "${sectionText}" from ${track.name || 'Track ' + (idx + 1)}.`
        });
      }

      const events = [];
      const barMidis = [];
      let explicitChord = null;

      const voice = gpBar.voices?.[0];
      if (voice && voice.beats) {
        let runningBeat = 0;
        for (const gpBeat of voice.beats) {
          const beatStart =
            typeof gpBeat.playbackStart === 'number' && gpBeat.playbackStart >= 0
              ? gpBeat.playbackStart / 960
              : runningBeat;
          const beatDur =
            typeof gpBeat.playbackDuration === 'number' && gpBeat.playbackDuration > 0
              ? gpBeat.playbackDuration / 960
              : 1;
          runningBeat = beatStart + beatDur;

          if (!explicitChord && gpBeat.chord?.name) {
            const parsed = parseChordSymbol(gpBeat.chord.name);
            if (parsed) explicitChord = parsed;
          }

          if (!gpBeat.isRest && gpBeat.notes && gpBeat.notes.length > 0) {
            const notes = [];
            for (const n of gpBeat.notes) {
              if (n.isTieDestination || n.isDead) continue;
              // alphaTab numbers string 1 = lowest pitch string .. stringCount = highest pitch string (1e)
              const mappedString = Math.max(0, Math.min(5, stringCount - n.string));
              const fret = Math.max(0, Math.min(24, Number(n.fret) || 0));
              const midi = typeof n.realValue === 'number' && n.realValue > 0
                ? n.realValue
                : STRING_MIDI[mappedString] + fret;
              if (fret > 0 && fret <= 15) fretSamples.push(fret);
              barMidis.push(midi);
              const techParts = [];
              if (n.isHammerPullOrigin) techParts.push('h/p');
              if (n.hasBend) techParts.push('bend');
              if (n.slideOutType || n.slideInType) techParts.push('slide');
              notes.push({
                s: mappedString,
                f: fret,
                midi,
                tech: techParts.join(' ')
              });
            }
            if (notes.length > 0) {
              events.push({ beat: Number(beatStart.toFixed(3)), dur: Number(beatDur.toFixed(3)), notes });
            }
          }
        }
      }

      const chord =
        explicitChord ||
        inferChordFromMidiNotes(barMidis) ||
        lastChord;
      lastChord = chord;

      bars.push({
        barNum: bIdx + 1,
        chord: {
          r: chord.r,
          q: chord.q,
          symbol: chord.symbol || chord.displayName,
          displayName: chord.displayName || chord.symbol,
          inferred: Boolean(chord.inferred)
        },
        events
      });
    }

    // Finalize section endBars, or group into clean 4-bar study sections if none present
    if (sections.length > 0) {
      for (let i = 0; i < sections.length; i++) {
        sections[i].endBar = i + 1 < sections.length ? sections[i + 1].startBar - 1 : bars.length - 1;
      }
    } else {
      for (let start = 0; start < bars.length; start += 4) {
        const end = Math.min(bars.length - 1, start + 3);
        sections.push({
          id: `gp-chunk-${start}`,
          name: `Bars ${start + 1}–${end + 1}`,
          startBar: start,
          endBar: end,
          xrayNote: `Loop Bars ${start + 1}–${end + 1} at 65% speed, watch the chord tones light up on the pinned neck, then click "Drill This Change" to lock the harmony.`
        });
      }
    }

    const medianFret = fretSamples.length
      ? fretSamples.sort((a, b) => a - b)[Math.floor(fretSamples.length / 2)]
      : 5;

    return {
      index: idx,
      name: track.name?.trim() || `Track ${idx + 1}`,
      bars,
      sections,
      anchorFret: Math.max(1, Math.min(13, medianFret))
    };
  });

  const primary = parsedTracks[0];
  const baseName = filename.replace(/\.[^.]+$/, '');
  const bpm = Math.max(40, Math.min(220, Math.round(score.tempo || 96)));
  const firstMaster = score.masterBars?.[0];
  const beatsPerBar = firstMaster?.timeSignatureNumerator || 4;

  return {
    id: `gp-${Date.now()}`,
    kind: 'gp',
    title: score.title?.trim() || baseName,
    artistStyle: score.artist?.trim() || `Imported Guitar Pro (${filename})`,
    keyLabel: `${primary.bars[0]?.chord?.symbol || 'Auto'} · ${primary.bars.length} bars`,
    bpm,
    beatsPerBar,
    groovePattern: 'comp',
    anchorFret: primary.anchorFret,
    cagedHint: `Play Zone around Fret ${primary.anchorFret} · ${parsedTracks.length} track(s)`,
    sparkToneTip: 'Spark 2 Tip: Match clean or light crunch to the track; use USB Audio In so Style Mirror tracks your phrasing cleanly.',
    xrayOverview:
      'Imported straight from Guitar Pro via alphaTab. Explicit chord symbols (or auto-inferred chords from sounding notes) drive the live Pinned Fretboard X-Ray and let you send any 4-bar section straight into Voice Leading Studio.',
    tracks: parsedTracks,
    activeTrackIdx: 0,
    bars: primary.bars,
    sections: primary.sections
  };
}

/**
 * Builds a Song Workbench entry from a local audio file (MP3/WAV/M4A/OGG) + chord chart.
 */
export function createAudioTrackSong({
  title,
  filename,
  audioUrl,
  durationSec = 120,
  bpm = 92,
  beatsPerBar = 4,
  chordText = 'Em | G | Am | Em | Bm | Am | C | D',
  anchorFret = 5
}) {
  const parsedChords = parseChordProgressionText(chordText);
  const chords = parsedChords.length
    ? parsedChords
    : [
        { r: 4, q: 'min', symbol: 'Em', displayName: 'Em' },
        { r: 7, q: 'maj', symbol: 'G', displayName: 'G' },
        { r: 9, q: 'min', symbol: 'Am', displayName: 'Am' },
        { r: 4, q: 'min', symbol: 'Em', displayName: 'Em' }
      ];

  const bars = chords.map((ch, idx) => ({
    barNum: idx + 1,
    chord: { r: ch.r, q: ch.q, symbol: ch.symbol, displayName: ch.displayName },
    events: []
  }));

  const sections = [];
  for (let start = 0; start < bars.length; start += 4) {
    const end = Math.min(bars.length - 1, start + 3);
    sections.push({
      id: `aud-sec-${start}`,
      name: `Bars ${start + 1}–${end + 1}`,
      startBar: start,
      endBar: end,
      xrayNote: `Play along with the real recording while watching the ${bars
        .slice(start, end + 1)
        .map(b => b.chord.symbol)
        .join(' → ')} triads light up on the pinned neck.`
    });
  }

  return {
    id: `audio-${Date.now()}`,
    kind: 'audio',
    chartConfirmed: false,
    title: title || filename.replace(/\.[^.]+$/, ''),
    artistStyle: `Local Audio (${filename})`,
    audioUrl,
    durationSec,
    chordText,
    keyLabel: 'Example chart · unconfirmed',
    bpm,
    beatsPerBar,
    groovePattern: 'neosoul',
    anchorFret,
    cagedHint: `Audio Play-Along · Fret ${anchorFret} Zone`,
    sparkToneTip: 'Spark 2 Tip: Route Mac audio output to Spark 2 USB so the track plays through your amp while your dry guitar feeds Style Mirror.',
    xrayOverview: 'This file stays on your device. Reopen the file after reloading. Confirm the example chords and tempo in Play before you practice them.',
    bars,
    sections
  };
}

/**
 * Generates clean 6-string ASCII TAB for a slice of bars (max 4 bars per system for lap readability).
 */
export function renderBarsToAsciiTab(bars, startBar = 0, endBar = 3) {
  if (!bars || !bars.length) return 'No TAB notes in this track — use the Chord Chart & Pinned Fretboard X-Ray above.';
  const slice = bars.slice(Math.max(0, startBar), Math.min(bars.length, endBar + 1));
  if (!slice.length) return '';

  const headerParts = ['    '];
  const lines = STRING_NAMES.map(name => `${name.padEnd(3, ' ')}|`);

  for (const b of slice) {
    const events = b.events || [];
    const cols = Math.max(4, events.length);
    const barChord = (b.chord?.symbol || '').padEnd(cols * 4 + 1, ' ');
    headerParts.push(barChord);

    for (let c = 0; c < cols; c++) {
      const ev = events[c];
      for (let s = 0; s < 6; s++) {
        const hit = ev?.notes?.find(n => n.s === s);
        if (hit !== undefined) {
          const fretStr = String(hit.f);
          lines[s] += fretStr.length === 1 ? `-${fretStr}--` : `-${fretStr}-`;
        } else {
          lines[s] += '----';
        }
      }
    }
    for (let s = 0; s < 6; s++) lines[s] += '|';
  }

  return `${headerParts.join('')}\n${lines.join('\n')}`;
}
