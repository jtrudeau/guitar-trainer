// @ts-check

/**
 * Interactive Licks & Style Book:
 * 1. Simple Blues Licks (B.B. Box, Sweet & Sour b3->3, Open E Walkdown)
 * 2. Jerry Garcia Lines (Mixolydian Chromatic Bounce, Chromatic Enclosure, Singing the 3rds)
 * 3. Basic Bluegrass Flatpicking (Lester Flatt / Doc Watson G-Run, Boom-Chuck Carter Melody, Crosspicking Roll)
 * 4. Alex Farran Soul & Blues-Rock (Hendrix/Mayer Triad 6th/9th Fills, Major+Minor Blender, Sliding Soul 6ths, Diagonal Highway, Vocal Pre-Bends)
 *
 * Strings: 0 = High 1e, 1 = 2B, 2 = 3G, 3 = 4D, 4 = 5A, 5 = 6E
 */
export const STYLE_CATEGORIES = [
  {
    id: 'blues',
    label: '🎸 Simple Blues Licks',
    badge: 'Blues Vocabulary',
    tagline: 'B.B. King House Box (Frets 8–11), Box 1 b3→3 Hammer-Ons, and Open E7 Turnaround'
  },
  {
    id: 'garcia',
    label: '⚡ Jerry Garcia Lines',
    badge: 'Mixolydian & Enclosures',
    tagline: 'Chromatic 2→b3→3 runways, +1/-1 target enclosures, and overlapping triad bridges'
  },
  {
    id: 'bluegrass',
    label: '🪕 Basic Bluegrass',
    badge: 'Flatpicking & Open Ring',
    tagline: 'Lester Flatt G-Run, Boom-Chuck Carter melody, and Down–Down–Up crosspicking rolls'
  },
  {
    id: 'farran',
    label: '✨ Alex Farran Soul & Blues',
    badge: 'Triad Fills, 6ths & Blender',
    tagline: 'Hendrix/Mayer 6th & 9th double-stops, Major/Minor Pentatonic blender, and sliding 6ths'
  }
];

export const LICKS_BY_STYLE = {
  blues: [
    {
      id: 'blues-1',
      title: 'Blues 1 — The B.B. King "House Box" Call & Response',
      subtitle: 'Key of A7 • Frets 8–11 (Strings 3G, 2B, 1e) • Groove: 12/8 Slow Blues',
      setup: {
        root: 9, // A
        quality: 'dom7',
        voiceAnchorFret: 9,
        groovePattern: 'blues',
        bpm: 58
      },
      tab: [
        'Beat:    1     &       2     &       3     &       4',
        '1e |-----------------8-----9-----------------------|',
        '2B |---------10--------------------10------------10~|',
        '3G |---/9--------------------------------11---------|',
        '4D |------------------------------------------------|',
        '5A |------------------------------------------------|',
        '6E |------------------------------------------------|',
        'Role:   5     1       b3    3       1     6       1'
      ].join('\n'),
      notes: [
        { s: 2, f: 9,  beat: 0.0, dur: 0.5, role: '5',  tech: 'Slide /9 (Middle)', pick: '↓' },
        { s: 1, f: 10, beat: 0.5, dur: 0.5, role: '1',  tech: 'Anchor Root (Ring)', pick: '↓' },
        { s: 0, f: 8,  beat: 1.0, dur: 0.5, role: 'b3', tech: 'Minor 3rd (Index)', pick: '↓' },
        { s: 0, f: 9,  beat: 1.5, dur: 0.6, role: '3',  tech: 'Hammer/Curl to Maj 3rd', pick: '↑' },
        { s: 1, f: 10, beat: 2.0, dur: 0.5, role: '1',  tech: 'Return to Root (Ring)', pick: '↓' },
        { s: 2, f: 11, beat: 2.5, dur: 0.5, role: '6',  tech: 'Sweet 6th (F#, Pinky)', pick: '↑' },
        { s: 1, f: 10, beat: 3.0, dur: 1.2, role: '1',  tech: 'Root Vibrato ~ (Ring)', pick: '↓' }
      ],
      secret: `<strong>Exact Fretboard Geometry (A7 at Frets 8–11):</strong>
      <br>• <strong>Home Base Anchor:</strong> Ring finger on <code>2B Fret 10 (A = Root)</code> and Middle finger on <code>3G Fret 9 (E = 5th)</code>. Those two notes are the upper part of the D-shape A triad.
      <br>• <strong>The Vocal Call (Beat 2):</strong> Index finger plays <code>1e Fret 8 (C = b3)</code> and hammers/curls 1 fret up to <code>1e Fret 9 (C# = Major 3rd)</code>.
      <br>• <strong>The Sweet Answer (Beat 3&amp;):</strong> Pinky grabs <code>3G Fret 11 (F# = Major 6th)</code> before resolving to <code>2B Fret 10 (A)</code>.`,
      watchFor: [
        'Keep your <strong>Middle finger near 3G Fret 9</strong> and <strong>Ring finger on 2B Fret 10</strong>—you never have to shift your hand position.',
        'Contrast <code>1e Fret 8 (C, b3)</code> vs. <code>3G Fret 11 (F#, 6)</code>: adding that F# (6th) is why B.B. King sounds upscale and horn-like rather than heavy rock.'
      ],
      practice: {
        title: 'Left-Hand Finger Assignment (Frets 8–11)',
        steps:
          '1. Slide Middle finger into 3G Fret 9 (E), then put Ring finger on 2B Fret 10 (A). 2. Pluck 1e Fret 8 (C) with Index and hammer Middle onto 1e Fret 9 (C#). 3. Return to 2B Fret 10 (Ring), reach Pinky to 3G Fret 11 (F#), and finish on 2B Fret 10 with wrist vibrato.',
        variation: 'Stop on 3G Fret 11 (F#, Beat 3&) and let it hang as a question; on the next bar, play 1e Fret 8→9 and land on 2B Fret 10 (A) to answer it.'
      }
    },

    {
      id: 'blues-2',
      title: 'Blues 2 — The "Sweet & Sour" b3 → 3 Box 1 Hook',
      subtitle: 'Key of A7 • Frets 5–8 (E-Shape Box 1) • Groove: 12/8 Slow Blues',
      setup: {
        root: 9, // A
        quality: 'dom7',
        voiceAnchorFret: 6,
        groovePattern: 'blues',
        bpm: 62
      },
      tab: [
        'Beat:    1     &       2     &       3     &       4',
        '1e |-----------------------5-----------------------|',
        '2B |-----------------5-----------8-----------------|',
        '3G |---5----h6-------------------------5----h6-----|',
        '4D |---------------------------------------------7~|',
        '5A |-----------------------------------------------|',
        '6E |-----------------------------------------------|',
        'Role:  b3    3       5     1     b7    b3    3   1'
      ].join('\n'),
      notes: [
        { s: 2, f: 5, beat: 0.0, dur: 0.45, role: 'b3', tech: 'Minor 3rd (Index)', pick: '↓' },
        { s: 2, f: 6, beat: 0.45, dur: 0.55, role: '3', tech: 'Hammer to Maj 3rd (Middle)', pick: 'h' },
        { s: 1, f: 5, beat: 1.0, dur: 0.5,  role: '5',  tech: 'Index Mini-Barre (E)', pick: '↓' },
        { s: 0, f: 5, beat: 1.5, dur: 0.5,  role: '1',  tech: 'Index Mini-Barre (A)', pick: '↑' },
        { s: 1, f: 8, beat: 2.0, dur: 0.5,  role: 'b7', tech: 'Flat 7th (Pinky on G)', pick: '↓' },
        { s: 2, f: 5, beat: 2.5, dur: 0.35, role: 'b3', tech: 'Minor 3rd (Index)', pick: '↓' },
        { s: 2, f: 6, beat: 2.85, dur: 0.35, role: '3', tech: 'Hammer to Maj 3rd (Middle)', pick: 'h' },
        { s: 3, f: 7, beat: 3.2, dur: 1.1,  role: '1',  tech: 'Resolve to Root (Ring on 4D)', pick: '↓' }
      ],
      secret: `<strong>Exact Fretboard Geometry (A7 at Frets 5–8):</strong>
      <br>• Look at strings <code>3G–2B–1e</code> at Frets <code>6 – 5 – 5</code>: that is the exact <strong>F-shape / E-barre A Major triad</strong> (<code>C# – E – A = 3 – 5 – 1</code>).
      <br>• In A Minor Pentatonic (Frets 5–8), your index finger sits at <code>3G Fret 5 (C = b3)</code>. Every time you hammer your <strong>Middle finger onto 3G Fret 6 (C# = 3)</strong>, you snap the scale directly into the A7 chord.`,
      watchFor: [
        'Look at the first 4 notes: <code>3G Fret 5→6 (C→C#)</code>, <code>2B Fret 5 (E)</code>, <code>1e Fret 5 (A)</code>—you are literally arpeggiating an A Major triad with a bluesy grace note.',
        'When the chord changes from <strong>A7 to D7</strong>, do NOT hammer to 3G Fret 6—stay on <strong>3G Fret 5 (C)</strong> because C is the exact <code>b7</code> of D7!'
      ],
      practice: {
        title: 'Index Barre at Fret 5 + Middle Finger Hammer on 3G Fret 6',
        steps:
          '1. Flatten your Index finger across Fret 5 on 3G, 2B, and 1e. 2. Pick 3G Fret 5 and immediately hammer Middle finger onto 3G Fret 6 (C#). 3. Pick 2B Fret 5 (↓) and 1e Fret 5 (↑), grab 2B Fret 8 (G) with Pinky, repeat the 3G 5h6 hammer, and land Ring finger on 4D Fret 7 (A).',
        variation: 'Play notes #1, #2, and #3 together as a 2-string double-stop: pluck 3G Fret 5 + 2B Fret 5 together and hammer your middle finger onto 3G Fret 6 while 2B Fret 5 keeps ringing!'
      }
    },

    {
      id: 'blues-3',
      title: 'Blues 3 — Open E7 Chromatic Turnaround Walkdown',
      subtitle: 'Key of E7 • Frets 0–4 (Open Position) • Groove: 12/8 Slow Blues',
      setup: {
        root: 4, // E
        quality: 'dom7',
        voiceAnchorFret: 2,
        groovePattern: 'blues',
        bpm: 56
      },
      tab: [
        'Beat:    1     &       2     &       3     &       4     &',
        '1e |---------0-------------0-------------0----------------|',
        '2B |------------------------------------------------------|',
        '3G |---4-------------3-------------2-------------1--------|',
        '4D |------------------------------------------------------|',
        '5A |---------------------------------------------0---1---2|',
        '6E |------------------------------------------------------|',
        'Role:  5     1       b5    1       4     1       3      5'
      ].join('\n'),
      notes: [
        { s: 2, f: 4, beat: 0.0, dur: 0.48, role: '5',  tech: 'Start at 5th (B, Ring)', pick: '↓' },
        { s: 0, f: 0, beat: 0.5, dur: 0.48, role: '1',  tech: 'Open High 1e Pedal', pick: '↑' },
        { s: 2, f: 3, beat: 1.0, dur: 0.48, role: 'b5', tech: 'Chromatic (Bb, Middle)', pick: '↓' },
        { s: 0, f: 0, beat: 1.5, dur: 0.48, role: '1',  tech: 'Open High 1e Pedal', pick: '↑' },
        { s: 2, f: 2, beat: 2.0, dur: 0.48, role: '4',  tech: 'Walk Down (A, Middle)', pick: '↓' },
        { s: 0, f: 0, beat: 2.5, dur: 0.48, role: '1',  tech: 'Open High 1e Pedal', pick: '↑' },
        { s: 2, f: 1, beat: 3.0, dur: 0.5,  role: '3',  tech: 'Land on G# (3rd, Index!)', pick: '↓' },
        { s: 4, f: 0, beat: 3.45, dur: 0.25, role: '4', tech: 'Open 5A String', pick: '↓' },
        { s: 4, f: 1, beat: 3.70, dur: 0.25, role: 'b5', tech: '5A Fret 1 (Bb, Index)', pick: '↓' },
        { s: 4, f: 2, beat: 3.95, dur: 0.9,  role: '5', tech: '5A Fret 2 (B7 Root, Middle)', pick: '↓' }
      ],
      secret: `<strong>Exact Fretboard Geometry (Open E7 Turnaround):</strong>
      <br>• <strong>Moving Inner Voice (3G String):</strong> Walks chromatically down 1 fret per beat from the 5th to the Major 3rd of E7: <code>Fret 4 (B = 5) → Fret 3 (Bb = b5) → Fret 2 (A = 4) → Fret 1 (G# = 3)</code>.
      <br>• <strong>Top Pedal Voice (1e String):</strong> Open <code>1e Fret 0 (E = Root)</code> rings on every "&amp;" off-beat.
      <br>• <strong>Bass Cadence (5A String):</strong> Walks chromatically up <code>Fret 0 (A) → Fret 1 (A#) → Fret 2 (B)</code> to land on the V7 chord (<code>B7</code>).`,
      watchFor: [
        'Keep your left hand arched so your finger on the <code>3G</code> string never accidentally touches the ringing open <code>1e</code> string.',
        'Notice that Beat 4 lands on <code>3G Fret 1 (G#)</code>—the exact index-finger note of an open E Major / E7 chord!'
      ],
      practice: {
        title: 'Hybrid Picking (Pick on 3G + Middle Finger on Open 1e)',
        steps:
          '1. Place Ring finger on 3G Fret 4 (B). 2. Pick 3G with your plectrum (↓) and pluck open 1e with your right-hand middle finger. 3. Slide down 3G Fret 3 → Fret 2 → Fret 1 (Index on G#). 4. Walk 5A Fret 0 → Fret 1 (Index) → Fret 2 (Middle) to outline B7.',
        variation: 'Move this entire shape to the Key of A7 by playing the walkdown on 4D Frets 5 → 4 → 3 → 2 against the open 5A string (or 2B Fret 5 pedal)!'
      }
    }
  ],

  garcia: [
    {
      id: 'garcia-1',
      title: 'Jerry 1 — The "Scarlet / Franklin’s" Mixolydian Chromatic Bounce',
      subtitle: 'Key of A7 Mixolydian • Frets 4–8 (4D, 3G, 2B) • Groove: Funk / Dorian 16th',
      setup: {
        root: 9, // A
        quality: 'dom7',
        voiceAnchorFret: 6,
        groovePattern: 'funk',
        bpm: 66
      },
      tab: [
        'Beat:    1     &     e     a     2     &     3     &     4',
        '1e |-------------------------------------------------------|',
        '2B |-----------------------------5-----7-----8-----7-----5-|',
        '3G |---------4-----5-----6--------------------------------6|',
        '4D |---7---------------------------------------------------|',
        '5A |-------------------------------------------------------|',
        '6E |-------------------------------------------------------|',
        'Role:  1     2    b3     3       5     6    b7     6   5  3'
      ].join('\n'),
      notes: [
        { s: 3, f: 7, beat: 0.0,  dur: 0.4, role: '1',  tech: 'Root A (Ring on 4D)', pick: '↓' },
        { s: 2, f: 4, beat: 0.4,  dur: 0.3, role: '2',  tech: 'Runway Start (B, Index)', pick: '↓' },
        { s: 2, f: 5, beat: 0.7,  dur: 0.3, role: 'b3', tech: 'Chromatic (C, Middle)', pick: '↑' },
        { s: 2, f: 6, beat: 1.0,  dur: 0.5, role: '3',  tech: 'Target 3rd (C#, Ring!)', pick: '↓' },
        { s: 1, f: 5, beat: 1.5,  dur: 0.5, role: '5',  tech: 'Triad 5th (E, Index)', pick: '↑' },
        { s: 1, f: 7, beat: 2.0,  dur: 0.5, role: '6',  tech: 'Major 6th (F#, Ring)', pick: '↓' },
        { s: 1, f: 8, beat: 2.5,  dur: 0.5, role: 'b7', tech: 'Mixolydian b7 (G, Pinky!)', pick: '↑' },
        { s: 1, f: 7, beat: 3.0,  dur: 0.4, role: '6',  tech: 'Step Down (F#, Ring)', pick: '↓' },
        { s: 1, f: 5, beat: 3.4,  dur: 0.4, role: '5',  tech: 'Triad 5th (E, Index)', pick: '↑' },
        { s: 2, f: 6, beat: 3.8,  dur: 1.0, role: '3',  tech: 'Resolve on 3rd (C#, Middle)', pick: '↓' }
      ],
      secret: `<strong>Exact Fretboard Geometry (A7 Mixolydian at Frets 4–8):</strong>
      <br>• <strong>Chord Spine:</strong> D-G-B triad of A Major sits at <code>4D Fret 7 (A = 1)</code>, <code>3G Fret 6 (C# = 3)</code>, <code>2B Fret 5 (E = 5)</code>.
      <br>• <strong>Move 1 — Chromatic Runway (<code>3G Frets 4 → 5 → 6</code>):</strong> Instead of jumping straight to <code>3G Fret 6 (C#)</code>, walk Index–Middle–Ring across Frets <code>4 (B = 2) → 5 (C = b3) → 6 (C# = 3)</code> so the 3rd lands squarely on Beat 2.
      <br>• <strong>Move 2 — Mixolydian Bounce (<code>2B Frets 5 → 7 → 8 → 7 → 5</code>):</strong> Walk Index–Ring–Pinky on the B string from <code>E (5) → F# (6) → G (b7)</code> and back into <code>3G Fret 6 (C#)</code>.`,
      watchFor: [
        'Look at the diagonal chord skeleton first: <code>4D Fret 7 → 3G Fret 6 → 2B Fret 5</code>. Every note in this lick ornaments that 3-string staircase.',
        'Notice the 1-fret half-step between <code>2B Fret 7 (F# = 6)</code> and <code>2B Fret 8 (G = b7)</code>: that bright 6-to-b7 rub is the signature Jerry Mixolydian sound.'
      ],
      practice: {
        title: 'All-Picked Staccato Articulation (No Hammer-Ons)',
        steps:
          '1. Pick 4D Fret 7 (Ring). 2. Shift Index to 3G Fret 4 and pick every single chromatic note (Fret 4 ↓, Fret 5 ↑, Fret 6 ↓). 3. Shift Index to 2B Fret 5 and pick Fret 5 (↑), Fret 7 (↓, Ring), Fret 8 (↑, Pinky), Fret 7 (↓), Fret 5 (↑), and finish on 3G Fret 6 (↓, Middle).',
        variation: 'Try starting the runway on beat "4-e-and" as a pickup into Bar 1 so 3G Fret 6 (C#) lands right on Beat 1!'
      }
    },

    {
      id: 'garcia-2',
      title: 'Jerry 2 — Chromatic Enclosure into the Triad ("Eyes / Deal" Style)',
      subtitle: 'Key of G Major / Gmaj7 • Frets 2–5 (Strings 3G, 2B, 1e) • Groove: Neo-Soul',
      setup: {
        root: 7, // G
        quality: 'maj7',
        voiceAnchorFret: 4,
        groovePattern: 'neosoul',
        bpm: 64
      },
      tab: [
        'Beat:    1     &       2     &       3     &       4     &',
        '1e |-------------------------3-------2-----3-----------------|',
        '2B |-------------------3---------------------------5-----3---|',
        '3G |---5-----3-------4-------------------------------------4~|',
        '4D |---------------------------------------------------------|',
        '5A |---------------------------------------------------------|',
        '6E |---------------------------------------------------------|',
        'Role:  4    b3      [3]      5       1     7       1     6  5  3'
      ].join('\n'),
      notes: [
        { s: 2, f: 5, beat: 0.0, dur: 0.45, role: '4',  tech: 'Above Target (C, Ring)', pick: '↓' },
        { s: 2, f: 3, beat: 0.45, dur: 0.45, role: 'b3', tech: 'Below Target (Bb, Index)', pick: '↑' },
        { s: 2, f: 4, beat: 0.9, dur: 0.55, role: '3',  tech: 'Target 3rd (B, Middle!)', pick: '↓' },
        { s: 1, f: 3, beat: 1.5, dur: 0.45, role: '5',  tech: 'Triad 5th (D, Index)', pick: '↓' },
        { s: 0, f: 3, beat: 2.0, dur: 0.45, role: '1',  tech: 'Triad Root (G, Index)', pick: '↑' },
        { s: 0, f: 2, beat: 2.5, dur: 0.45, role: '7',  tech: 'Maj7 Neighbor (F#, Index)', pick: '↓' },
        { s: 0, f: 3, beat: 3.0, dur: 0.4,  role: '1',  tech: 'Return Root (G, Middle)', pick: '↑' },
        { s: 1, f: 5, beat: 3.4, dur: 0.3,  role: '6',  tech: 'Sweet 6th (E, Pinky)', pick: '↓' },
        { s: 1, f: 3, beat: 3.7, dur: 0.3,  role: '5',  tech: 'Triad 5th (D, Index)', pick: '↑' },
        { s: 2, f: 4, beat: 4.0, dur: 1.0,  role: '3',  tech: 'Resolve on 3rd (B, Middle)', pick: '↓' }
      ],
      secret: `<strong>Exact Fretboard Geometry (G Major Triad at Frets 3–4):</strong>
      <br>• <strong>The Underlying Triad:</strong> On strings <code>3G–2B–1e</code>, a G Major triad is <code>3G Fret 4 (B = 3)</code>, <code>2B Fret 3 (D = 5)</code>, <code>1e Fret 3 (G = 1)</code>.
      <br>• <strong>The Enclosure Formula (<code>Target + 1 Fret → Target - 1 Fret → Target</code>):</strong> To target <code>3G Fret 4 (B)</code>, play <code>3G Fret 5 (C) → 3G Fret 3 (Bb) → 3G Fret 4 (B)</code>.
      <br>• <strong>The Upper Neighbor (Beat 3&amp;):</strong> At the top of the triad (<code>1e Fret 3 = G</code>), dip 1 fret down to <code>1e Fret 2 (F# = Maj7)</code> and back up to <code>Fret 3</code>.`,
      watchFor: [
        'Watch the pincer move on the 3G string: <strong>Fret 5 (Ring) → Fret 3 (Index) → Fret 4 (Middle)</strong>.',
        'Once your Middle finger lands on <code>3G Fret 4</code>, your Index finger is already hovering over <code>2B Fret 3</code> and <code>1e Fret 3</code> to roll straight up the G triad!'
      ],
      practice: {
        title: 'Enclose All 3 Notes of the G Triad (Frets 4–3–3)',
        steps:
          '1. Enclose the 3rd on 3G: play Fret 5 → Fret 3 → Fret 4. 2. Roll Index finger across 2B Fret 3 (D) and 1e Fret 3 (G). 3. Dip to 1e Fret 2 (F#) and back to Fret 3, then descend 2B Fret 5 (E) → 2B Fret 3 (D) → 3G Fret 4 (B).',
        variation: 'Apply the exact same +1 / -1 enclosure to the other two triad notes: enclose 2B Fret 3 by playing 2B Fret 5 → Fret 2 → Fret 3, and enclose 1e Fret 3 by playing 1e Fret 5 → Fret 2 → Fret 3!'
      }
    },

    {
      id: 'garcia-3',
      title: 'Jerry 3 — Connecting Chords by Singing the 3rds (G → C → G)',
      subtitle: 'Key of G Major (I → IV → I) • Frets 3–5 (4D, 3G, 2B, 1e) • Groove: Travis',
      setup: {
        root: 7, // G
        quality: 'maj',
        voiceAnchorFret: 4,
        groovePattern: 'travis',
        bpm: 62
      },
      tab: [
        'Chord:   [G Major: Frets 5-4-3]        [C Major: Frets 5-5-3]  [Back to G]',
        '1e |---------------------------------------------------3--------------------|',
        '2B |-------------------3-----------------------4---5-------5---4---3--------|',
        '3G |---------3-----4-------------------5-----------------------------------4|',
        '4D |---5--------------------------------------------------------------------|',
        '5A |------------------------------------------------------------------------|',
        '6E |------------------------------------------------------------------------|',
        'Role:  1    b3     3   5              (C)     b3  (E) (G) (E) b3  (D)     (B)'
      ].join('\n'),
      notes: [
        { s: 3, f: 5, beat: 0.0, dur: 0.45, role: '1',  tech: 'G Root (4D Fret 5, Ring)', pick: '↓' },
        { s: 2, f: 3, beat: 0.45, dur: 0.35, role: 'b3', tech: 'Approach (Bb, Index)', pick: '↓' },
        { s: 2, f: 4, beat: 0.8, dur: 0.5,  role: '3',  tech: '3rd of G (B, Middle)', pick: '↑' },
        { s: 1, f: 3, beat: 1.3, dur: 0.6,  role: '5',  tech: '5th of G (D, Index)', pick: '↓' },
        { s: 2, f: 5, beat: 2.0, dur: 0.45, role: '4',  tech: 'C Chord Root (3G Fret 5, Ring)', pick: '↓' },
        { s: 1, f: 4, beat: 2.45, dur: 0.35, role: 'b5', tech: 'Chromatic Bridge (Eb, Middle)', pick: '↑' },
        { s: 1, f: 5, beat: 2.8, dur: 0.45, role: '6',  tech: '3rd of C (E, Ring!)', pick: '↓' },
        { s: 0, f: 3, beat: 3.25, dur: 0.45, role: '1', tech: '5th of C / Root G (1e Fret 3)', pick: '↑' },
        { s: 1, f: 5, beat: 3.7, dur: 0.3,  role: '6',  tech: 'Walk Back: E (Ring)', pick: '↓' },
        { s: 1, f: 4, beat: 4.0, dur: 0.3,  role: 'b5', tech: 'Chromatic Eb (Middle)', pick: '↑' },
        { s: 1, f: 3, beat: 4.3, dur: 0.45, role: '5',  tech: 'Land on 5th of G (D, Index!)', pick: '↓' },
        { s: 2, f: 4, beat: 4.75, dur: 0.9, role: '3',  tech: 'Resolve on 3rd of G (B, Middle)', pick: '↓' }
      ],
      secret: `<strong>Exact Fretboard Geometry (Overlapping G &amp; C Triads at Frets 3–5):</strong>
      <br>• <strong>G Major Triad (Beats 1–2):</strong> <code>4D Fret 5 (G) – 3G Fret 4 (B) – 2B Fret 3 (D)</code>.
      <br>• <strong>C Major Triad (Beats 3–4):</strong> <code>3G Fret 5 (C) – 2B Fret 5 (E) – 1e Fret 3 (G)</code>.
      <br>• <strong>The Chromatic Bridge on 2B:</strong> Notice that on the B string, G Major has <code>Fret 3 (D = 5th of G)</code> and C Major has <code>Fret 5 (E = 3rd of C)</code>. Walking <code>2B Fret 3 → 4 → 5</code> going to C, and <code>2B Fret 5 → 4 → 3</code> returning to G, connects both chords seamlessly without shifting your hand!`,
      watchFor: [
        'Find the shared note: <code>1e Fret 3 (G)</code> is the Root of G Major AND the 5th of C Major.',
        'Watch <code>2B Fret 4 (Eb)</code>: it isn’t in the G scale or C scale, yet it is the glue that connects <code>D (Fret 3)</code> to <code>E (Fret 5)</code>.'
      ],
      practice: {
        title: 'Strum Both Triads First, Then Walk the 2B Chromatic Bridge',
        steps:
          '1. Fret and strum G Major (4D fr 5, 3G fr 4, 2B fr 3), then C Major (3G fr 5, 2B fr 5, 1e fr 3) so your hand feels how close they are. 2. Now play the single-note line, using Index–Middle–Ring on 2B Frets 3–4–5 (into C) and 5–4–3 (back to G).',
        variation: 'Add D Major right in the same zone (3G fr 7, 2B fr 7, 1e fr 5—or 4D fr 4, 3G fr 2, 2B fr 3) to outline a full G – C – D – G turnaround!'
      }
    }
  ],

  bluegrass: [
    {
      id: 'bg-1',
      title: 'Bluegrass 1 — The Classic Lester Flatt / Doc Watson "G Run"',
      subtitle: 'Key of G Major • Open Position (Frets 0–3) • Groove: Travis Fingerpicking',
      setup: {
        root: 7, // G
        quality: 'maj',
        voiceAnchorFret: 2,
        groovePattern: 'travis',
        bpm: 64
      },
      tab: [
        'Beat:    1     &     e     a     2     &     e     a     3     &     4',
        '1e |-------------------------------------------------------------------|',
        '2B |-------------------------------------------------------------------|',
        '3G |-----------------------------------2----/3----p0-----------------0~|',
        '4D |-----------------------------0-----------------------2-----0-------|',
        '5A |-----------0-----1-----2-------------------------------------------|',
        '6E |---3---------------------------------------------------------------|',
        'Role:  1       2    b3     3     5     2    b3     1     6     5     1'
      ].join('\n'),
      notes: [
        { s: 5, f: 3, beat: 0.0,  dur: 0.45, role: '1',  tech: 'Low G Bass (Ring on 6E fr 3)', pick: '↓' },
        { s: 4, f: 0, beat: 0.45, dur: 0.28, role: '2',  tech: 'Open 5A String', pick: '↓' },
        { s: 4, f: 1, beat: 0.73, dur: 0.28, role: 'b3', tech: 'Chromatic (Bb, Index)', pick: '↑' },
        { s: 4, f: 2, beat: 1.0,  dur: 0.35, role: '3',  tech: 'Maj 3rd (B, Middle)', pick: '↓' },
        { s: 3, f: 0, beat: 1.35, dur: 0.35, role: '5',  tech: 'Open 4D String', pick: '↓' },
        { s: 2, f: 2, beat: 1.7,  dur: 0.25, role: '2',  tech: 'Pick 3G Fret 2 (A, Middle)', pick: '↓' },
        { s: 2, f: 3, beat: 1.95, dur: 0.25, role: 'b3', tech: 'Slide to Fret 3 (Bb)', pick: 's' },
        { s: 2, f: 0, beat: 2.2,  dur: 0.4,  role: '1',  tech: 'Pull-Off to Open 3G!', pick: 'p' },
        { s: 3, f: 2, beat: 2.6,  dur: 0.4,  role: '6',  tech: '4D Fret 2 (E, Middle)', pick: '↓' },
        { s: 3, f: 0, beat: 3.0,  dur: 0.4,  role: '5',  tech: 'Pull-Off to Open 4D', pick: 'p' },
        { s: 2, f: 0, beat: 3.4,  dur: 1.1,  role: '1',  tech: 'Open 3G Resolution!', pick: '↓' }
      ],
      secret: `<strong>Exact Fretboard Mechanics (Open G Run):</strong>
      <br>• <strong>Beat 1 Bass Walk:</strong> Pluck <code>6E Fret 3 (G)</code> with Ring finger, then walk chromatically up the 5th string: <code>5A Fret 0 (A) → Fret 1 (Bb, Index) → Fret 2 (B, Middle)</code> into <code>4D Fret 0 (D)</code>.
      <br>• <strong>Beat 2 Bluegrass Snap:</strong> Put Middle finger on <code>3G Fret 2 (A)</code>, pick once, slide 1 fret up to <code>3G Fret 3 (Bb = b3)</code>, and snap downward to pull off to <code>Open 3G (0)</code>.
      <br>• <strong>Beat 3 Resolution:</strong> Pick <code>4D Fret 2 (E)</code>, pull off to <code>Open 4D (0)</code>, and hit <code>Open 3G (0)</code>.`,
      watchFor: [
        'Only pick ONCE for the 3-note group on the 3G string (<code>Fret 2 → Slide 3 → Pull-Off 0</code>)—the slide and pull-off create the fluid vocal snap.',
        'Transpose instantly to <strong>C Major</strong> by shifting every note 1 string thinner: start on <code>5A Fret 3 (C)</code> and walk <code>4D Frets 0 → 1 → 2</code>!'
      ],
      practice: {
        title: 'Isolating the 3G Slide-and-Pull-Off (2 / 3 p 0)',
        steps:
          '1. First loop just the 3G string move five times: pick 3G Fret 2 with Middle finger, slide to Fret 3, and flick the string toward the floor to sound Open 3G loudly. 2. Add the 4D Fret 2p0 pull-off after it. 3. Prepend the 6E Fret 3 + 5A 0–1–2 bass walk.',
        variation: 'End on the low 6E Fret 3 (G) instead of Open 3G when you want a heavy bass punctuation at the end of a song.'
      }
    },

    {
      id: 'bg-2',
      title: 'Bluegrass 2 — Boom-Chuck & Carter-Style Melody in G',
      subtitle: 'Key of G Major • Open Position (Frets 0–4) • Groove: Two-Feel Bass',
      setup: {
        root: 7, // G
        quality: 'maj',
        voiceAnchorFret: 2,
        groovePattern: 'two-feel',
        bpm: 64
      },
      tab: [
        'Beat:    1     &       2     &       3     &       4     &',
        '1e |--------------------------------------------------------|',
        '2B |---------------------------------------0-----1-----0----|',
        '3G |-------------------------0-----2-----------------------2|',
        '4D |---------0-----2-----4----------------------------------|',
        '5A |--------------------------------------------------------|',
        '6E |---3----------------------------------------------------|',
        'Role:  1     5     6     7   1     2       3     4     3   2'
      ].join('\n'),
      notes: [
        { s: 5, f: 3, beat: 0.0, dur: 0.5,  role: '1', tech: 'Boom: Low G (Ring, 6E fr 3)', pick: '↓' },
        { s: 3, f: 0, beat: 0.5, dur: 0.38, role: '5', tech: 'Open 4D (5th)', pick: '↓' },
        { s: 3, f: 2, beat: 0.9, dur: 0.38, role: '6', tech: '4D Fret 2 (E, Index)', pick: '↑' },
        { s: 3, f: 4, beat: 1.3, dur: 0.38, role: '7', tech: '4D Fret 4 (F#, Ring)', pick: '↓' },
        { s: 2, f: 0, beat: 1.7, dur: 0.4,  role: '1', tech: 'Open 3G (Root!)', pick: '↑' },
        { s: 2, f: 2, beat: 2.1, dur: 0.4,  role: '2', tech: '3G Fret 2 (A, Middle)', pick: '↓' },
        { s: 1, f: 0, beat: 2.5, dur: 0.4,  role: '3', tech: 'Open 2B (3rd!)', pick: '↑' },
        { s: 1, f: 1, beat: 2.9, dur: 0.4,  role: '4', tech: '2B Fret 1 (C, Index)', pick: '↓' },
        { s: 1, f: 0, beat: 3.3, dur: 0.4,  role: '3', tech: 'Open 2B (3rd)', pick: '↑' },
        { s: 2, f: 2, beat: 3.7, dur: 0.35, role: '2', tech: '3G Fret 2 (A, Middle)', pick: '↓' },
        { s: 2, f: 0, beat: 4.05, dur: 0.9, role: '1', tech: 'Resolve Open 3G!', pick: '↑' }
      ],
      secret: `<strong>Exact Fretboard Mechanics (Open-String Scale Climb in G):</strong>
      <br>• Look at the three middle open strings: <code>4D Fret 0 (D = 5)</code>, <code>3G Fret 0 (G = 1)</code>, and <code>2B Fret 0 (B = 3)</code> form an <strong>open G Major triad</strong>.
      <br>• By playing <code>4D: 0 → 2 → 4</code>, then <code>3G: 0 → 2</code>, then <code>2B: 0 → 1 → 0</code>, you climb a full G Major fiddle melody where every string crossing uses an open chord tone that keeps ringing while your fingers move!`,
      watchFor: [
        'Use <strong>Index finger for Fret 2 on 4D</strong> so your <strong>Ring finger naturally reaches Fret 4 (F#) on 4D</strong> without stretching.',
        'Keep strict down-up alternate picking: every beat number is a Downstroke (↓) and every "&" is an Upstroke (↑).'
      ],
      practice: {
        title: 'Left-Hand Finger Assignment + Alternate Picking',
        steps:
          '1. Hit 6E Fret 3 (Ring, ↓). 2. On 4D, play Open (↓), Fret 2 (Index, ↑), Fret 4 (Ring, ↓). 3. Cross to Open 3G (↑), then 3G Fret 2 (Middle, ↓). 4. Cross to Open 2B (↑), 2B Fret 1 (Index, ↓), Open 2B (↑), 3G Fret 2 (Middle, ↓), Open 3G (↑).',
        variation: 'Strum a quick G–B–E brush ("chuck") right after the Beat 1 low G bass note before starting the scale run on Beat 2!'
      }
    },

    {
      id: 'bg-3',
      title: 'Bluegrass 3 — Tony Rice / Clarence White Crosspicking & Floating Roll',
      subtitle: 'Key of G Major • Frets 0–5 (Strings 4D, 3G, 2B) • Groove: Slow Drone',
      setup: {
        root: 7, // G
        quality: 'maj',
        voiceAnchorFret: 3,
        groovePattern: 'drone',
        bpm: 60
      },
      tab: [
        'Beat:    1     &     a       2     &     a       3     &     a       4',
        '1e |---------------------------------------------------------------------|',
        '2B |---------------3-------------------3-------------------0-------------|',
        '3G |---------0-------------------0-------------------0-----------------0~|',
        '4D |---5-------------------4-------------------2-------------------0-----|',
        '5A |---------------------------------------------------------------------|',
        '6E |---------------------------------------------------------------------|',
        'Role: (G)   (G)   (D)     (F#)  (G)   (D)     (E)   (G)   (B)     (D) (G)'
      ].join('\n'),
      notes: [
        { s: 3, f: 5, beat: 0.0,  dur: 0.4, role: '1', tech: '4D Fret 5 (G, Ring)', pick: '↓' },
        { s: 2, f: 0, beat: 0.38, dur: 0.4, role: '1', tech: 'Open 3G Unison Drone!', pick: '↓' },
        { s: 1, f: 3, beat: 0.76, dur: 0.4, role: '5', tech: '2B Fret 3 (D, Index)', pick: '↑' },
        { s: 3, f: 4, beat: 1.15, dur: 0.4, role: '7', tech: '4D Fret 4 (F#, Middle)', pick: '↓' },
        { s: 2, f: 0, beat: 1.53, dur: 0.4, role: '1', tech: 'Open 3G (Half-Step Shimmer!)', pick: '↓' },
        { s: 1, f: 3, beat: 1.91, dur: 0.4, role: '5', tech: '2B Fret 3 (D, Index)', pick: '↑' },
        { s: 3, f: 2, beat: 2.3,  dur: 0.4, role: '6', tech: '4D Fret 2 (E, Index)', pick: '↓' },
        { s: 2, f: 0, beat: 2.68, dur: 0.4, role: '1', tech: 'Open 3G Drone', pick: '↓' },
        { s: 1, f: 0, beat: 3.06, dur: 0.4, role: '3', tech: 'Open 2B (B, 3rd)', pick: '↑' },
        { s: 3, f: 0, beat: 3.45, dur: 0.4, role: '5', tech: 'Open 4D (D, 5th)', pick: '↓' },
        { s: 2, f: 0, beat: 3.85, dur: 1.1, role: '1', tech: 'Open 3G Resolution', pick: '↑' }
      ],
      secret: `<strong>Exact Fretboard Mechanics (Floating Melodic Crosspicking):</strong>
      <br>• <strong>Right-Hand Engine:</strong> Repeat a 3-string banjo forward roll across <code>4D → 3G → 2B</code> using <strong><code>Down – Down – Up</code></strong> (<code>↓ ↓ ↑</code>).
      <br>• <strong>Left-Hand Descending Line on 4D:</strong> Walk down the D string while leaving <code>Open 3G (0)</code> ringing in the middle of every roll:
      <br>&nbsp;&nbsp;1. <code>4D Fret 5 (G) + 3G Open (G) + 2B Fret 3 (D)</code> = Unison 12-string chime.
      <br>&nbsp;&nbsp;2. <code>4D Fret 4 (F#) + 3G Open (G) + 2B Fret 3 (D)</code> = Lush Gmaj7 half-step bell rub.
      <br>&nbsp;&nbsp;3. <code>4D Fret 2 (E) + 3G Open (G) + 2B Open (B)</code> = Open Em7 / G6 arpeggio.`,
      watchFor: [
        'Keep your <strong>Index finger planted on 2B Fret 3 (D)</strong> during Rolls 1 and 2 while your Ring finger (Fret 5) switches to Middle finger (Fret 4) on the 4D string.',
        'Let all 3 strings ring simultaneously—never lift your D-string finger until the 3-note roll finishes!'
      ],
      practice: {
        title: 'Right-Hand Down–Down–Up Sweep + D-String Walkdown',
        steps:
          '1. Hold 4D Fret 5 (Ring) and 2B Fret 3 (Index), keeping 3G open. Pick 4D (↓), 3G (↓), 2B (↑). 2. Switch 4D to Fret 4 (Middle) while keeping 2B Fret 3 down; pick 4D (↓), 3G (↓), 2B (↑). 3. Move Index to 4D Fret 2 with Open 3G and Open 2B; pick 4D (↓), 3G (↓), 2B (↑), then finish on Open 4D → Open 3G.',
        variation: 'Walk back UP the 4D string (Fret 0 → Fret 2 → Fret 4 → Fret 5) with the exact same Down–Down–Up roll to create an endless waterfall loop.'
      }
    }
  ],

  farran: [
    {
      id: 'farran-1',
      title: 'Farran 1 — Hendrix / Mayer Triad + 6th & 9th Pinky Embellishments',
      subtitle: 'Key of A Major • Frets 5–7 (Strings 4D, 3G, 2B, 1e) • Groove: Neo-Soul Pocket',
      setup: {
        root: 9, // A
        quality: 'maj',
        voiceAnchorFret: 6,
        groovePattern: 'neosoul',
        bpm: 60
      },
      tab: [
        'Beat:    1       &         2       &         3       &         4',
        '1e |-----5-----------------5------h7p5-------------------------5~----|',
        '2B |-----5-------5h7p5-----5-----------------5-------5h7-------5~----|',
        '3G |-----6-------6---------6-----------------6-------6---------6~----|',
        '4D |-----7-----------------------------------7-----------------------|',
        '5A |-----------------------------------------------------------------|',
        '6E |-----------------------------------------------------------------|',
        'Role: [1-3-5-1]  (6th)     (1)    (9th)     [1-3-5]  (6th)   [Triad]'
      ].join('\n'),
      notes: [
        { s: 3, f: 7, beat: 0.0,  dur: 0.6, role: '1', tech: 'Ring on 4D Fret 7 (A)', pick: '↓' },
        { s: 2, f: 6, beat: 0.04, dur: 0.6, role: '3', tech: 'Middle on 3G Fret 6 (C#)', pick: '↓' },
        { s: 1, f: 5, beat: 0.08, dur: 0.6, role: '5', tech: 'Index Barre 2B Fret 5 (E)', pick: '↓' },
        { s: 0, f: 5, beat: 0.12, dur: 0.6, role: '1', tech: 'Index Barre 1e Fret 5 (A)', pick: '↓' },
        { s: 2, f: 6, beat: 0.65, dur: 0.4, role: '3', tech: 'Keep Middle on 3G Fret 6', pick: '↓' },
        { s: 1, f: 7, beat: 0.65, dur: 0.4, role: '6', tech: 'Hammer Pinky 2B Fret 7 (F#)!', pick: 'h' },
        { s: 1, f: 5, beat: 1.05, dur: 0.4, role: '5', tech: 'Pull-Off to 2B Fret 5 (E)', pick: 'p' },
        { s: 0, f: 5, beat: 1.5,  dur: 0.35, role: '1', tech: 'Pluck 1e Fret 5 (A)', pick: '↓' },
        { s: 0, f: 7, beat: 1.85, dur: 0.35, role: '2', tech: 'Hammer Pinky 1e Fret 7 (B = 9th!)', pick: 'h' },
        { s: 0, f: 5, beat: 2.2,  dur: 0.4, role: '1', tech: 'Pull-Off to 1e Fret 5 (A)', pick: 'p' },
        { s: 3, f: 7, beat: 2.6,  dur: 0.5, role: '1', tech: 'Re-strum 4D Fret 7 (A)', pick: '↓' },
        { s: 2, f: 6, beat: 2.64, dur: 0.5, role: '3', tech: '3G Fret 6 (C#)', pick: '↓' },
        { s: 1, f: 7, beat: 3.1,  dur: 0.45, role: '6', tech: 'Double-Stop 6th (3G fr 6 + 2B fr 7)', pick: 'h' },
        { s: 2, f: 6, beat: 3.55, dur: 0.9, role: '3', tech: 'Resolve to A Triad (3G fr 6)', pick: '↓' },
        { s: 1, f: 5, beat: 3.58, dur: 0.9, role: '5', tech: 'Resolve to A Triad (2B fr 5)', pick: '↓' }
      ],
      secret: `<strong>Exact Fretboard Geometry (The Hendrix / Mayer F-Shape Grip at Frets 5–7):</strong>
      <br>• <strong>The Core Grip:</strong> Hold the 4-string A Major F-shape at <code>4D Fret 7 (A, Ring) – 3G Fret 6 (C#, Middle) – 2B Fret 5 (E, Index) – 1e Fret 5 (A, Index)</code>.
      <br>• <strong>Why Your Pinky Is Free:</strong> Because your Ring, Middle, and Index hold the chord, your <strong>Pinky finger</strong> is completely free to hammer +2 frets higher onto <strong>Fret 7</strong> on the top three strings:
      <br>&nbsp;&nbsp;1. <strong>Pinky on <code>2B Fret 7 (F#)</code> = The Major 6th:</strong> Plucking <code>3G Fret 6 (C#) + 2B Fret 5 (E)</code> and hammering your pinky onto <code>2B Fret 7 (F#)</code> creates the classic <em>"Wind Cries Mary" / "Yellow Ledbetter"</em> double-stop.
      <br>&nbsp;&nbsp;2. <strong>Pinky on <code>1e Fret 7 (B)</code> = The 9th (2nd):</strong> Hammering <code>1e Fret 5 → 7 → 5</code> adds the lush R&amp;B/Mayer add9 shimmer.`,
      watchFor: [
        'Keep your <strong>Middle finger glued to 3G Fret 6 (C#)</strong> the entire time—when you hammer your Pinky to <code>2B Fret 7 (F#)</code>, let <code>3G Fret 6</code> ring underneath it as a 2-note double-stop!',
        'Look at Fret 7 across strings 4D–3G–2B–1e: your Pinky has 3 melodic extensions right at Fret 7: <code>3G Fret 7 (D = sus4)</code>, <code>2B Fret 7 (F# = 6th)</code>, and <code>1e Fret 7 (B = 9th)</code>.'
      ],
      practice: {
        title: 'Hold the F-Shape Triad + Cycle Your Pinky Across Fret 7',
        steps:
          '1. Fret 4D Fret 7 (Ring), 3G Fret 6 (Middle), and barre 2B+1e at Fret 5 (Index). Strum on Beat 1. 2. Pluck 3G+2B together and hammer/pull-off Pinky on 2B Fret 7 (5h7p5) while 3G Fret 6 rings. 3. Pluck 1e Fret 5 and hammer/pull-off Pinky on 1e Fret 7 (5h7p5).',
        variation: 'Slide this exact grip 2 frets higher to Fret 7–9 to play B Major, or 2 frets lower to Fret 3–5 to play G Major!'
      }
    },

    {
      id: 'farran-2',
      title: 'Farran 2 — The Major + Minor Pentatonic "Sweet & Gritty" Blender',
      subtitle: 'Key of A7 • Frets 4–8 (One Hand Position) • Groove: 12/8 Slow Blues',
      setup: {
        root: 9, // A
        quality: 'dom7',
        voiceAnchorFret: 6,
        groovePattern: 'blues',
        bpm: 60
      },
      tab: [
        'Mood:    [--- SWEET: A Major Pentatonic ---]   [--- GRITTY: A Minor Pentatonic ---]',
        '1e |-------------------------------------------------------------------------------|',
        '2B |---------------------5-------7-----5---------------8---------------------------|',
        '3G |-----4------/6-------------------------------7-----------7\\5-----5----h6--------|',
        '4D |-----------------------------------------------------------------------------7~|',
        '5A |-------------------------------------------------------------------------------|',
        '6E |-------------------------------------------------------------------------------|',
        'Role:    2       3       5       6     5         4    b7     4     b3     3      1'
      ].join('\n'),
      notes: [
        { s: 2, f: 4, beat: 0.0,  dur: 0.35, role: '2',  tech: 'Maj Pent Start (B, Middle)', pick: '↓' },
        { s: 2, f: 6, beat: 0.35, dur: 0.5,  role: '3',  tech: 'Slide into Maj 3rd (C#, Middle)', pick: 's' },
        { s: 1, f: 5, beat: 0.85, dur: 0.45, role: '5',  tech: '5th (E, Index)', pick: '↓' },
        { s: 1, f: 7, beat: 1.3,  dur: 0.45, role: '6',  tech: 'Sweet 6th (F#, Ring)', pick: '↑' },
        { s: 1, f: 5, beat: 1.75, dur: 0.4,  role: '5',  tech: 'Back to 5th (E, Index)', pick: '↓' },
        { s: 2, f: 7, beat: 2.15, dur: 0.35, role: '4',  tech: 'Pivot to Minor Pent (D, Ring)', pick: '↓' },
        { s: 1, f: 8, beat: 2.5,  dur: 0.45, role: 'b7', tech: 'Bluesy b7 (G, Pinky!)', pick: '↑' },
        { s: 2, f: 7, beat: 2.95, dur: 0.3,  role: '4',  tech: 'Slide Down 3G (D, Ring)', pick: '↓' },
        { s: 2, f: 5, beat: 3.25, dur: 0.3,  role: 'b3', tech: 'Minor 3rd (C, Index)', pick: '↓' },
        { s: 2, f: 6, beat: 3.55, dur: 0.35, role: '3',  tech: 'Hammer Maj 3rd (C#, Middle)', pick: 'h' },
        { s: 3, f: 7, beat: 3.9,  dur: 1.0,  role: '1',  tech: 'Resolve on Root A (Ring, 4D)', pick: '↓' }
      ],
      secret: `<strong>How Alex Farran / Mayer / Clapton Blend Major &amp; Minor Pentatonic in One Zone (Frets 4–8):</strong>
      <br>• <strong>First Half = Sweet Major Pentatonic (Beats 1–2):</strong> Slide Middle finger on <code>3G Fret 4 → 6 (2 → 3, B → C#)</code>, then play <code>2B Fret 5 (E = 5) → 2B Fret 7 (F# = 6)</code>. That <code>2–3–5–6</code> cluster is pure Allman Brothers / B.B. King sweetness.
      <br>• <strong>Second Half = Gritty Minor Pentatonic (Beats 3–4):</strong> Without moving your hand, grab <code>3G Fret 7 (D = 4)</code> and <code>2B Fret 8 (G = b7, Pinky)</code>—switching the mood from bright <code>6th (Fret 7)</code> to gritty <code>b7 (Fret 8)</code>—then finish with the <code>3G Fret 5→6 (b3→3)</code> hammer into <code>4D Fret 7 (A)</code>!`,
      watchFor: [
        'Compare <strong>2B Fret 7 (F# = 6th, Major Pentatonic)</strong> on Beat 2 with <strong>2B Fret 8 (G = b7, Minor Pentatonic)</strong> on Beat 3: those two adjacent frets on the B string are the emotional dimmer switch between "sunny soul" and "gritty blues."',
        'Notice how your Middle finger sliding <code>3G Fret 4 → 6</code> puts your Index finger automatically on Fret 5 (Box 1)!'
      ],
      practice: {
        title: 'The "Sweet Call (Fret 7 = 6th) → Gritty Answer (Fret 8 = b7)" Drill',
        steps:
          '1. Slide Middle finger on 3G from Fret 4 to Fret 6, then pick 2B Fret 5 (Index) and 2B Fret 7 (Ring). 2. Immediately pivot to 3G Fret 7 (Ring) and 2B Fret 8 (Pinky). 3. Slide down 3G Fret 7 → Fret 5 (Index), hammer Middle onto 3G Fret 6 (C#), and resolve on 4D Fret 7 (A).',
        variation: 'When the backing track stays on the I chord (A7), play both halves; when it moves to the IV chord (D7), lean on 2B Fret 8 (G) and 3G Fret 5 (C = b7 of D7)!'
      }
    },

    {
      id: 'farran-3',
      title: 'Farran 3 — Sliding Soul 6ths (Steve Cropper / Mayer / Curtis Mayfield)',
      subtitle: 'Key of G Major • Frets 2–9 (Strings 3G + 1e Harmonized) • Groove: Neo-Soul Pocket',
      setup: {
        root: 7, // G
        quality: 'maj',
        voiceAnchorFret: 5,
        groovePattern: 'neosoul',
        bpm: 60
      },
      tab: [
        'Beat:    1       &         2       &         3       &         4',
        '1e |-----3------/5---------7-------8\\7-------5-------3---------3~----|',
        '2B |-----x-------x---------x-------x---------x-------x---------x-----|',
        '3G |-----4------/5---------7-------9\\7-------5-------4---------4~----|',
        '4D |-----------------------------------------------------------------|',
        '5A |-----------------------------------------------------------------|',
        '6E |---3-------------------------------------------------------------|',
        'Shape: [Maj 6th] [Min 6th] [Min 6th] [Maj 6th] [Min 6th] [Maj 6th]'
      ].join('\n'),
      notes: [
        { s: 5, f: 3, beat: 0.0,  dur: 0.5, role: '1', tech: 'Low G Root Thumb (6E fr 3)', pick: '↓' },
        { s: 2, f: 4, beat: 0.35, dur: 0.5, role: '3', tech: 'Middle on 3G Fret 4 (B)', pick: '↓' },
        { s: 0, f: 3, beat: 0.35, dur: 0.5, role: '1', tech: 'Index on 1e Fret 3 (G)', pick: '↑' },
        { s: 2, f: 5, beat: 0.9,  dur: 0.55, role: '4', tech: 'Slide Middle to 3G Fret 5 (C)', pick: 's' },
        { s: 0, f: 5, beat: 0.9,  dur: 0.55, role: '2', tech: 'Ring on 1e Fret 5 (A)', pick: 's' },
        { s: 2, f: 7, beat: 1.5,  dur: 0.55, role: '5', tech: 'Slide Middle to 3G Fret 7 (D)', pick: 's' },
        { s: 0, f: 7, beat: 1.5,  dur: 0.55, role: '3', tech: 'Ring on 1e Fret 7 (B)', pick: 's' },
        { s: 2, f: 9, beat: 2.1,  dur: 0.45, role: '6', tech: 'Slide Middle to 3G Fret 9 (E)', pick: 's' },
        { s: 0, f: 8, beat: 2.1,  dur: 0.45, role: '4', tech: 'Index on 1e Fret 8 (C)', pick: 's' },
        { s: 2, f: 7, beat: 2.6,  dur: 0.45, role: '5', tech: 'Slide Back to 3G Fret 7 (D)', pick: 's' },
        { s: 0, f: 7, beat: 2.6,  dur: 0.45, role: '3', tech: 'Ring on 1e Fret 7 (B)', pick: 's' },
        { s: 2, f: 5, beat: 3.1,  dur: 0.4,  role: '4', tech: 'Slide to 3G Fret 5 (C)', pick: 's' },
        { s: 0, f: 5, beat: 3.1,  dur: 0.4,  role: '2', tech: 'Ring on 1e Fret 5 (A)', pick: 's' },
        { s: 2, f: 4, beat: 3.55, dur: 1.0,  role: '3', tech: 'Resolve 3G Fret 4 (B)', pick: '↓' },
        { s: 0, f: 3, beat: 3.55, dur: 1.0,  role: '1', tech: 'Resolve 1e Fret 3 (G)', pick: '↑' }
      ],
      secret: `<strong>Exact Fretboard Geometry (Harmonized 6ths on Strings 3G + 1e in G Major):</strong>
      <br>• There are only <strong>2 finger shapes</strong> needed to harmonize any scale in 6ths on strings <code>3G + 1e</code> (muting <code>2B</code> in between):
      <br>&nbsp;&nbsp;1. <strong>Diagonal Shape (1-Fret Apart):</strong> Middle finger on <code>3G</code>, Index finger 1 fret lower on <code>1e</code> (e.g., <code>3G Fret 4 + 1e Fret 3</code> and <code>3G Fret 9 + 1e Fret 8</code>).
      <br>&nbsp;&nbsp;2. <strong>Flat Shape (Same Fret):</strong> Middle finger on <code>3G</code>, Ring finger on the <em>exact same fret</em> on <code>1e</code> (e.g., <code>Frets 5+5</code> and <code>Frets 7+7</code>).
      <br>• Notice your <strong>Middle finger never leaves the 3G string</strong> (walking <code>Frets 4 → 5 → 7 → 9 → 7 → 5 → 4</code>) as the guide rail!`,
      watchFor: [
        'Keep your <strong>Middle finger on the 3G string</strong> for the entire lick—it slides along the 3G string like a train on a track while Index (diagonal) and Ring (same-fret) trade off on the 1e string!',
        'Look at the two G Major chord shapes connected by this run: <code>Frets 4 &amp; 3</code> is the G-box triad, and <code>Frets 7 &amp; 7</code> is the D-shape G triad!'
      ],
      practice: {
        title: 'Middle-Finger Guide Rail on 3G + Hybrid Pinch (Pick + Middle)',
        steps:
          '1. Pluck 3G with your pick and 1e simultaneously with your right-hand middle finger (or let the underside of your left-hand Middle finger mute the 2B string so you can strum across 3G–2B–1e). 2. Walk up: Frets 4+3 (Middle+Index) → 5+5 (Middle+Ring) → 7+7 (Middle+Ring) → 9+8 (Middle+Index) and back down.',
        variation: 'Add a 1-fret chromatic approach into Frets 7+7 by sliding from Frets 6+6 → 7+7 for an instant Steve Cropper "Soul Man" / John Mayer "Gravity" intro!'
      }
    },

    {
      id: 'farran-4',
      title: 'Farran 4 — The Diagonal 3-Octave Pentatonic Highway',
      subtitle: 'Key of A Minor / A7 Blues • Frets 3–10 (All 6 Strings) • Groove: Funk / Dorian 16th',
      setup: {
        root: 9, // A
        quality: 'min7',
        voiceAnchorFret: 6,
        groovePattern: 'funk',
        bpm: 64
      },
      tab: [
        'Octave:  [--- Low Octave (Frets 3-7) ---]   [--- Mid Octave ---]   [--- High Octave ---]',
        '1e |-------------------------------------------------------------------------8----/10~-|',
        '2B |-------------------------------------------------------------8----/10--------------|',
        '3G |---------------------------------------------5----/7---9---------------------------|',
        '4D |-----------------------------5-----7-----------------------------------------------|',
        '5A |-----------------3----/5-----------------------------------------------------------|',
        '6E |-----3----/5-----------------------------------------------------------------------|',
        'Role:   b7     1     b3    4     5    b7         b3    4   5    b7     1    b3     4'
      ].join('\n'),
      notes: [
        { s: 5, f: 3,  beat: 0.0,  dur: 0.3, role: 'b7', tech: 'Low G (Index, 6E fr 3)', pick: '↓' },
        { s: 5, f: 5,  beat: 0.3,  dur: 0.3, role: '1',  tech: 'Slide to Root A (Ring, 6E fr 5)', pick: 's' },
        { s: 4, f: 3,  beat: 0.6,  dur: 0.3, role: 'b3', tech: 'Index on 5A Fret 3 (C)', pick: '↓' },
        { s: 4, f: 5,  beat: 0.9,  dur: 0.35, role: '4', tech: 'Slide Ring to 5A Fret 5 (D)', pick: 's' },
        { s: 3, f: 5,  beat: 1.25, dur: 0.3, role: '5',  tech: 'Index on 4D Fret 5 (E)', pick: '↓' },
        { s: 3, f: 7,  beat: 1.55, dur: 0.35, role: 'b7', tech: 'Ring on 4D Fret 7 (G)', pick: '↑' },
        { s: 2, f: 5,  beat: 1.9,  dur: 0.3, role: 'b3', tech: 'Index on 3G Fret 5 (C)', pick: '↓' },
        { s: 2, f: 7,  beat: 2.2,  dur: 0.3, role: '4',  tech: 'Ring on 3G Fret 7 (D)', pick: '↑' },
        { s: 2, f: 9,  beat: 2.5,  dur: 0.35, role: '5', tech: 'Slide Ring to 3G Fret 9 (E)!', pick: 's' },
        { s: 1, f: 8,  beat: 2.85, dur: 0.3, role: 'b7', tech: 'Index on 2B Fret 8 (G, +1 Warp)', pick: '↓' },
        { s: 1, f: 10, beat: 3.15, dur: 0.35, role: '1', tech: 'Ring on 2B Fret 10 (Root A!)', pick: '↑' },
        { s: 0, f: 8,  beat: 3.5,  dur: 0.3, role: 'b3', tech: 'Index on 1e Fret 8 (C)', pick: '↓' },
        { s: 0, f: 10, beat: 3.8,  dur: 1.0, role: '4',  tech: 'Slide Ring to 1e Fret 10 (D)~', pick: 's' }
      ],
      secret: `<strong>Exact Fretboard Geometry (Linking Box 5 → Box 1 → Box 2 Diagonally):</strong>
      <br>• Why get stuck moving vertically across Fret 5 when you can travel from <strong>Fret 3 to Fret 10</strong> using the <strong>exact same 2-finger whole-step pattern (Index + Ring, 2 frets apart)</strong> in all 3 octaves?
      <br>&nbsp;&nbsp;1. <strong>Low Octave (Strings 6E &amp; 5A):</strong> Frets <code>3 → 5</code> on 6E, Frets <code>3 → 5</code> on 5A (shifts into Fret 5 on 5A).
      <br>&nbsp;&nbsp;2. <strong>Mid Octave (Strings 4D &amp; 3G):</strong> Frets <code>5 → 7</code> on 4D, Frets <code>5 → 7 → slide to 9</code> on 3G.
      <br>&nbsp;&nbsp;3. <strong>High Octave (Strings 2B &amp; 1e):</strong> Because of the B-string warp, drop Index on <code>2B Fret 8 → 10</code> and <code>1e Fret 8 → 10</code>!`,
      watchFor: [
        'Notice you ONLY ever use <strong>two fingers (Index and Ring, 2 frets apart)</strong> across the entire 6-string neck!',
        'Watch the two position-shift slides with your Ring finger: <strong>5A Fret 3→5</strong> (entering Box 1) and <strong>3G Fret 7→9</strong> (entering the B.B. House Box at Frets 8–10).'
      ],
      practice: {
        title: 'The "Index + Ring" 2-Fret Diagonal Ladder',
        steps:
          '1. Play 6E Frets 3→5 and 5A Frets 3→5 (sliding Ring finger from 3 to 5). 2. Now your Index is at Fret 5: play 4D Frets 5→7 and 3G Frets 5→7, then slide Ring finger up to 3G Fret 9. 3. Drop Index on 2B Fret 8: play 2B Frets 8→10 and 1e Frets 8→10!',
        variation: 'For A Major Pentatonic, play the exact same diagonal highway 3 frets lower (starting at Open/Fret 2 → Fret 4 → Fret 7)!'
      }
    },

    {
      id: 'farran-5',
      title: 'Farran 5 — Vocal Micro-Phrasing: Rakes, Crying Pre-Bend & Space',
      subtitle: 'Key of A7 • Frets 5–8 (Making 4 Notes Sound Like a Singer) • Groove: 12/8 Slow Blues',
      setup: {
        root: 9, // A
        quality: 'dom7',
        voiceAnchorFret: 6,
        groovePattern: 'blues',
        bpm: 54
      },
      tab: [
        'Beat:    1       &         2       &         3       &         4',
        '1e |-----------------------------------------------------------------|',
        '2B |-----8~----------------------------------------------------------|',
        '3G |----x-----------------(9)r7---p5---------6~----------------------|',
        '4D |---x-------------------------------------------------------7~----|',
        '5A |-----------------------------------------------------------------|',
        '6E |-----------------------------------------------------------------|',
        'Tech:  [Rake into b7]   [Pre-Bend 5->4->b3] [Maj 3rd]        [Root A]'
      ].join('\n'),
      notes: [
        { s: 3, f: 7, beat: 0.0,  dur: 0.06, role: '1',  tech: 'Muted Rake 4D (Palm Mute)', pick: '↓' },
        { s: 2, f: 6, beat: 0.04, dur: 0.06, role: '3',  tech: 'Muted Rake 3G (Palm Mute)', pick: '↓' },
        { s: 1, f: 8, beat: 0.09, dur: 1.1,  role: 'b7', tech: 'Target b7 (G, Pinky) + Vibrato ~', pick: '↓' },
        { s: 2, f: 9, beat: 1.5,  dur: 0.35, role: '5',  tech: 'Pre-Bent Pitch (E, Bent from fr 7)', pick: '↓' },
        { s: 2, f: 7, beat: 1.85, dur: 0.35, role: '4',  tech: 'Release Bend Down to Fret 7 (D)', pick: 'r' },
        { s: 2, f: 5, beat: 2.2,  dur: 0.35, role: 'b3', tech: 'Pull-Off to Index 3G Fret 5 (C)', pick: 'p' },
        { s: 2, f: 6, beat: 2.6,  dur: 0.85, role: '3',  tech: 'Hammer Middle 3G Fret 6 (C#)!', pick: 'h' },
        { s: 3, f: 7, beat: 3.5,  dur: 1.2,  role: '1',  tech: 'Resolve Ring on 4D Fret 7 (A)~', pick: '↓' }
      ],
      secret: `<strong>How to Make 4 Notes Sound Like a Vocalist (Frets 5–8 in A7):</strong>
      <br>• <strong>1. The 3-String Muted Rake (Beat 1):</strong> Rest the side of your right palm (and left index finger) lightly across <code>4D</code> and <code>3G</code> and sweep down into <code>2B Fret 8 (G = b7)</code> so the target note explodes out of a percussive <em>"chk-chk-PING!"</em>
      <br>• <strong>2. The "Crying" Pre-Bend Release (Beat 2&amp;):</strong> Before picking the 3G string, push <code>3G Fret 7 (D = 4)</code> up a full whole-step with Ring+Middle fingers so it is already at the pitch of <code>Fret 9 (E = 5)</code>. Pick it at the peak, let it sigh down to <code>Fret 7 (D)</code>, pull off to <code>Fret 5 (C = b3)</code>, and hammer into <code>Fret 6 (C# = Major 3rd)</code>!`,
      watchFor: [
        'Notice how Beat 1&amp; and Beat 3 have <strong>breathing room (space)</strong>—letting <code>2B Fret 8 (b7)</code> and <code>3G Fret 6 (3)</code> ring for a full beat is what makes the line sound confident.',
        'On the pre-bend at <code>3G Fret 7</code>, use both your <strong>Middle (Fret 6) and Ring (Fret 7)</strong> fingers together on the 3G string so you have effortless control releasing the pitch down.'
      ],
      practice: {
        title: 'Rake → Pre-Bend Release → b3-to-3 Resolution',
        steps:
          '1. Rake muted 4D+3G into 2B Fret 8 (Pinky) and hold for 1 full beat with delayed wrist vibrato. 2. Silently bend 3G Fret 7 up a whole step (matching 3G Fret 9 pitch), pick once at the top, release down to Fret 7, pull off to Index on 3G Fret 5, hammer Middle onto 3G Fret 6 (C#), and land Ring on 4D Fret 7 (A).',
        variation: 'Whisper-pick the final two notes (3G Fret 6 and 4D Fret 7) with half the pick force of the initial rake—dynamic contrast is 50% of Alex Farran’s tone!'
      }
    }
  ]
};
