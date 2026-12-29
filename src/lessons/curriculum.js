// @ts-check

/**
 * 12 Progressive Guitar Masterclass Lessons (3 per stage).
 * Every lesson uses concrete string, fret, and left-hand finger coordinates
 * plus a formatted 6-string Fretboard Reference / TAB diagram (no generic theory fluff).
 */
export const LESSONS_BY_STAGE = {
  foundation: [
    {
      id: '1.1',
      title: '1.1 — Chord Blueprint at Fret 5: Pillars (1 & 5) vs. Color Switches (3 & 7)',
      subtitle: 'Exact fret locations for C Major, C Minor, Cmaj7, and C7 in Fret Zone 5',
      diagram: [
        'Voicing Comparison in C (Strings 4D-3G-2B-1e, Frets 3–5):',
        '       [C Maj]     [C Min]     [Cmaj7]     [C7 Dom]',
        '1e |---3 (5)-------3 (5)-------3 (5)-------3 (5)---|  <- Index Barre (G = 5th)',
        '2B |---5 (3)-------4 (b3)------5 (3)-------5 (3)---|  <- 3rd: Fret 5 (E) vs Fret 4 (Eb)',
        '3G |---5 (1)-------5 (1)-------4 (7)-------3 (b7)--|  <- Root/7th: Fr 5(C) -> Fr 4(B) -> Fr 3(Bb)',
        '4D |---5 (5)-------5 (5)-------5 (5)-------5 (5)---|  <- Ring Finger (G = 5th)',
        '5A |---3 (1)-------3 (1)-------3 (1)-------3 (1)---|  <- Index Root (C = Root)'
      ].join('\n'),
      concept: `Look at a <strong>C chord in Fret Zone 3–5</strong> (A-shape grip anchored at <code>5A Fret 3 = C</code>). Every chord tone has a specific physical job under your fingers:
      <br><br>
      • <strong>Fixed Pillars (<code>1 &amp; 5</code> — Never Move):</strong> <code>5A Fret 3 (C = 1)</code>, <code>4D Fret 5 (G = 5)</code>, and <code>1e Fret 3 (G = 5)</code> stay in the exact same spot across all four chords.
      <br>• <strong>The Major/Minor Switch on String 2B (<code>3 vs. b3</code>):</strong> On <code>2B Fret 5 (E = Major 3rd)</code>, dropping that single note 1 fret to <code>2B Fret 4 (Eb = Minor b3)</code> turns <strong>C Major</strong> (` + '`x-3-5-5-5-3`' + `) into <strong>C Minor</strong> (` + '`x-3-5-5-4-3`' + `).
      <br>• <strong>The 7th Switch on String 3G (<code>1 → 7 → b7</code>):</strong> On <code>3G Fret 5 (C = Octave Root)</code>, dropping 1 fret to <code>3G Fret 4 (B = Maj 7)</code> gives you <strong>Cmaj7</strong> (` + '`x-3-5-4-5-3`' + `); dropping 2 frets to <code>3G Fret 3 (Bb = b7)</code> gives you <strong>C7</strong> (` + '`x-3-5-3-5-3`' + `).`,
      watchFor: [
        'Click <strong>1. C Major</strong> then <strong>2. C Minor</strong> below: watch <strong>String 2B</strong> move 1 fret from <code>Fret 5 (E = 3)</code> to <code>Fret 4 (Eb = b3)</code> while <code>5A Fret 3</code> and <code>4D Fret 5</code> stay locked.',
        'Click <strong>3. Cmaj7</strong> then <strong>4. C7 Dom</strong>: watch <strong>String 3G</strong> step down from <code>Fret 5 (C = 1) → Fret 4 (B = 7) → Fret 3 (Bb = b7)</code>.'
      ],
      exercise: {
        title: 'The A-Shape 1-Finger Morph Drill (Frets 3–5)',
        steps:
          '1. Fret C Major at 5A Fret 3 (Index) and 4D-3G-2B at Fret 5 (Ring/Pinky). Strum. 2. Switch to C Minor by putting Middle finger on 2B Fret 4 (Eb) while keeping 4D+3G at Fret 5. 3. Switch to Cmaj7 by putting Middle finger on 3G Fret 4 (B) with 4D+2B at Fret 5. 4. Switch to C7 by letting your Index barre play 3G Fret 3 (Bb) with 4D+2B at Fret 5.',
        canDo: 'Can play C, Cm, Cmaj7, and C7 at Frets 3–5 by moving one finger on 2B (for 3/b3) and 3G (for 1/7/b7).'
      },
      presets: [
        {
          label: '1. C Major (x-3-5-5-5-3)',
          apply: { root: 0, quality: 'maj', stringSet: 'all', voiceAnchorFret: 4, activeIntervalMask: { '1': true, '3': true, '5': true, '7': true } }
        },
        {
          label: '2. C Minor (2B drops Fr 5→4)',
          apply: { root: 0, quality: 'min', stringSet: 'all', voiceAnchorFret: 4, activeIntervalMask: { '1': true, '3': true, '5': true, '7': true } }
        },
        {
          label: '3. Cmaj7 (3G drops Fr 5→4)',
          apply: { root: 0, quality: 'maj7', stringSet: 'all', voiceAnchorFret: 4, activeIntervalMask: { '1': true, '3': true, '5': true, '7': true } }
        },
        {
          label: '4. C7 Dom (3G drops Fr 5→3)',
          apply: { root: 0, quality: 'dom7', stringSet: 'all', voiceAnchorFret: 4, activeIntervalMask: { '1': true, '3': true, '5': true, '7': true } }
        }
      ]
    },
    {
      id: '1.2',
      title: '1.2 — The "+1 Fret B-String Warp" & Interval Shapes Across Strings',
      subtitle: 'Exact fret offsets for finding the 3rd, 5th, and Octave from any Root note',
      diagram: [
        'Root (1) -> Major 3rd (3) Shape Across Every String Pair (Key of C):',
        'Pair 6E->5A: 6E Fr 8 (C) + 5A Fr 7 (E)  [3rd is -1 fret toward nut]',
        'Pair 5A->4D: 5A Fr 3 (C) + 4D Fr 2 (E)  [3rd is -1 fret toward nut]',
        'Pair 4D->3G: 4D Fr 10(C) + 3G Fr 9 (E)  [3rd is -1 fret toward nut]',
        'Pair 3G->2B: 3G Fr 5 (C) + 2B Fr 5 (E)  [WARP! 3rd is SAME fret (0 offset)]',
        'Pair 2B->1e: 2B Fr 1 (C) + 1e Fr 0 (E)  [Back to normal: 3rd is -1 fret]'
      ].join('\n'),
      concept: `Adjacent strings <code>6E→5A</code>, <code>5A→4D</code>, <code>4D→3G</code>, and <code>2B→1e</code> are tuned 5 semitones (a Perfect 4th) apart. Only <strong><code>3G→2B</code> is tuned 4 semitones (a Major 3rd) apart</strong>.
      <br><br>
      What this means for your left hand:
      <br>• <strong>Normal String Pairs (6E–5A, 5A–4D, 4D–3G, 2B–1e):</strong> From any Root (<code>1</code>), the <strong>Major 3rd (<code>3</code>)</strong> on the next thinner string is <strong>1 fret lower</strong> (e.g., <code>6E Fret 8 = C → 5A Fret 7 = E</code>), and the <strong>5th (<code>5</code>)</strong> is <strong>2 frets higher</strong> (<code>5A Fret 10 = G</code>).
      <br>• <strong>Crossing 3G to 2B (+1 Fret Shift):</strong> Because 2B is tuned 1 fret flat, shift every shape on 2B <strong>+1 fret higher</strong>: from <code>3G Fret 5 (C = 1)</code>, the Major 3rd on 2B is on the <strong>exact same fret (<code>2B Fret 5 = E</code>)</strong>, and the 5th is <strong>3 frets higher (<code>2B Fret 8 = G</code>)</strong>!`,
      watchFor: [
        'Click <strong>Isolate Roots &amp; 3rds (1 + 3)</strong> below: compare <code>5A Fret 3 (C) → 4D Fret 2 (E)</code> (diagonal -1 fret) against <code>3G Fret 5 (C) → 2B Fret 5 (E)</code> (stacked on Fret 5!).',
        'Click <strong>Isolate Octave Shapes (1 Only)</strong>: from <code>6E Fret 8 (C)</code>, the octave on 4D is <strong>+2 frets (<code>4D Fret 10</code>)</strong>; from <code>4D Fret 10 (C)</code>, the octave on 2B is <strong>+3 frets (<code>2B Fret 13</code>)</strong> because it crosses the B-string warp.'
      ],
      exercise: {
        title: 'Play Root → Major 3rd → Minor b3 on 4 String Pairs',
        steps:
          '1. On 6E/5A: Play 6E Fret 8 (C, Middle) → 5A Fret 7 (E, Index) → 5A Fret 6 (Eb, Index). 2. On 5A/4D: Play 5A Fret 3 (C, Middle) → 4D Fret 2 (E, Index) → 4D Fret 1 (Eb, Index). 3. On 3G/2B (Warp!): Play 3G Fret 5 (C, Middle) → 2B Fret 5 (E, Ring—same fret!) → 2B Fret 4 (Eb, Index).',
        canDo: 'Can instantly grab the Major 3rd, Minor b3, and 5th from any Root on any string pair without guessing.'
      },
      presets: [
        {
          label: '1. Isolate Roots & Major 3rds (C: 1 + 3)',
          apply: { root: 0, quality: 'maj', stringSet: 'all', voiceAnchorFret: 5, activeIntervalMask: { '1': true, '3': true, '5': false, '7': false } }
        },
        {
          label: '2. Isolate Roots & Minor b3rds (Cm: 1 + b3)',
          apply: { root: 0, quality: 'min', stringSet: 'all', voiceAnchorFret: 5, activeIntervalMask: { '1': true, '3': true, '5': false, '7': false } }
        },
        {
          label: '3. Isolate Octave Compass (Roots Only)',
          apply: { root: 0, quality: 'maj', stringSet: 'all', voiceAnchorFret: 8, activeIntervalMask: { '1': true, '3': false, '5': false, '7': false } }
        }
      ]
    },
    {
      id: '1.3',
      title: '1.3 — The 4 Core 7th-Chord Grips in G (Frets 3–5 on Strings 4D-3G-2B-1e)',
      subtitle: 'Exact fret-by-fret transformation: Gmaj7 → G7 → Gm7 → Gm7b5',
      diagram: [
        '4-String Drop-2 Morph in G (Strings 4D-3G-2B-1e, Frets 2–5):',
        '       [Gmaj7]      [G7 Dom]     [Gm7]        [Gm7b5]',
        '1e |---2 (7: F#)----1 (b7: F)----1 (b7: F)----1 (b7: F)--|',
        '2B |---3 (5: D)-----3 (5: D)-----3 (5: D)-----2 (b5: Db)-|',
        '3G |---4 (3: B)-----4 (3: B)-----3 (b3: Bb)---3 (b3: Bb)-|',
        '4D |---5 (1: G)-----5 (1: G)-----5 (1: G)-----5 (1: G)---|'
      ].join('\n'),
      concept: `Anchor your Pinky (or Ring) finger on <strong><code>4D Fret 5 (G = Root)</code></strong>. From that single anchor on the top 4 strings (<code>4D–3G–2B–1e</code>), watch how lowering one note by 1 fret at a time produces all four 7th-chord qualities:
      <br><br>
      1. <strong>Gmaj7 (` + '`x-x-5-4-3-2`' + `):</strong> Diagonal staircase—<code>4D Fret 5 (G = 1)</code>, <code>3G Fret 4 (B = 3)</code>, <code>2B Fret 3 (D = 5)</code>, <code>1e Fret 2 (F# = 7)</code>.<br>
      2. <strong>G7 (` + '`x-x-5-4-3-1`' + `):</strong> Lower <code>1e</code> by 1 fret from <code>Fret 2 (F#) → Fret 1 (F = b7)</code>.<br>
      3. <strong>Gm7 (` + '`x-x-5-3-3-1`' + `):</strong> Lower <code>3G</code> by 1 fret from <code>Fret 4 (B) → Fret 3 (Bb = b3)</code>.<br>
      4. <strong>Gm7b5 (` + '`x-x-5-3-2-1`' + `):</strong> Lower <code>2B</code> by 1 fret from <code>Fret 3 (D) → Fret 2 (Db = b5)</code>.`,
      watchFor: [
        'Click buttons <strong>1 → 2 → 3 → 4</strong> below and watch the 4 lit dots on <code>4D–3G–2B–1e</code>: <code>4D Fret 5 (G)</code> never moves while <code>1e</code> drops first, then <code>3G</code>, then <code>2B</code>!'
      ],
      exercise: {
        title: 'Staircase 7th-Chord Morph (4D Fret 5 Anchor)',
        steps:
          '1. Fret Gmaj7 as a 4-finger staircase: Pinky on 4D Fr 5, Ring on 3G Fr 4, Middle on 2B Fr 3, Index on 1e Fr 2. 2. Slide Index down to 1e Fr 1 for G7. 3. Flatten Middle across 3G Fr 3 + 2B Fr 3 (with Pinky on 4D Fr 5 and Index on 1e Fr 1) for Gm7. 4. Fret 4D Fr 5 (Pinky), 3G Fr 3 (Ring), 2B Fr 2 (Middle), 1e Fr 1 (Index) for Gm7b5.',
        canDo: 'Can play Gmaj7, G7, Gm7, and Gm7b5 anchored at 4D Fret 5 and name which string holds 1, 3, 5, and 7.'
      },
      presets: [
        {
          label: '1. Gmaj7 (4D-1e: 5-4-3-2)',
          apply: { root: 7, quality: 'maj7', stringSet: '0,1,2,3', voiceAnchorFret: 3, activeIntervalMask: { '1': true, '3': true, '5': true, '7': true } }
        },
        {
          label: '2. G7 (1e drops 2→1: 5-4-3-1)',
          apply: { root: 7, quality: 'dom7', stringSet: '0,1,2,3', voiceAnchorFret: 3, activeIntervalMask: { '1': true, '3': true, '5': true, '7': true } }
        },
        {
          label: '3. Gm7 (3G drops 4→3: 5-3-3-1)',
          apply: { root: 7, quality: 'min7', stringSet: '0,1,2,3', voiceAnchorFret: 3, activeIntervalMask: { '1': true, '3': true, '5': true, '7': true } }
        },
        {
          label: '4. Gm7b5 (2B drops 3→2: 5-3-2-1)',
          apply: { root: 7, quality: 'dim7', stringSet: '0,1,2,3', voiceAnchorFret: 3, activeIntervalMask: { '1': true, '3': true, '5': true, '7': true } }
        }
      ]
    }
  ],

  triads: [
    {
      id: '2.1',
      title: '2.1 — The 3 Closed Triad Shapes of C Major & C Minor (Strings 4D-3G-2B & 3G-2B-1e)',
      subtitle: 'Exact fret numbers and fingerings for Root Position, 1st Inversion, and 2nd Inversion',
      diagram: [
        'C Major Closed Triads on Strings 4D-3G-2B vs. 3G-2B-1e:',
        'Strings 4D-3G-2B:                        Strings 3G-2B-1e:',
        '• 2nd Inv (5-1-3): 4D Fr 5, 3G Fr 5, 2B Fr 5   • 1st Inv (3-5-1): 3G Fr 0, 2B Fr 1, 1e Fr 0 (or 12-13-12)',
        '• Root Pos (1-3-5): 4D Fr 10,3G Fr 9, 2B Fr 8  • 2nd Inv (5-1-3): 3G Fr 5, 2B Fr 5, 1e Fr 3',
        '• 1st Inv (3-5-1): 4D Fr 2, 3G Fr 0, 2B Fr 1   • Root Pos (1-3-5): 3G Fr 9, 2B Fr 8, 1e Fr 8'
      ].join('\n'),
      concept: `On any 3 adjacent strings, every Major or Minor triad appears in <strong>3 exact shapes</strong> up the neck:
      <br><br>
      <strong>On Middle Strings <code>4D – 3G – 2B</code> (Key of C Major):</strong>
      <br>• <strong>1st Inversion (<code>3–5–1</code>, Frets <code>2–0–1</code> or <code>14–12–13</code>):</strong> Middle on <code>4D Fret 2 (E = 3)</code>, Open <code>3G Fret 0 (G = 5)</code>, Index on <code>2B Fret 1 (C = 1)</code>.
      <br>• <strong>2nd Inversion (<code>5–1–3</code>, Frets <code>5–5–5</code>):</strong> Flat 1-finger barre across <code>4D Fret 5 (G = 5)</code>, <code>3G Fret 5 (C = 1)</code>, <code>2B Fret 5 (E = 3)</code>. <em>(Drop 2B to Fret 4 for C Minor: <code>5–5–4</code>!)</em>
      <br>• <strong>Root Position (<code>1–3–5</code>, Frets <code>10–9–8</code>):</strong> Ring on <code>4D Fret 10 (C = 1)</code>, Middle on <code>3G Fret 9 (E = 3)</code>, Index on <code>2B Fret 8 (G = 5)</code>. <em>(Drop 3G to Fret 8 for C Minor: <code>10–8–8</code>!)</em>`,
      watchFor: [
        'Click <strong>1. C Major (D-G-B)</strong> then <strong>2. C Minor (D-G-B)</strong> below: at Fret 5, watch <code>5–5–5</code> turn into <code>5–5–4</code>; at Fret 8–10, watch <code>10–9–8</code> turn into <code>10–8–8</code>.',
        'Click <strong>3. C Major (High Strings G-B-E)</strong>: learn the 3 essential top-string shapes: <code>3G Fr 5–2B Fr 5–1e Fr 3</code> (D-shape), <code>3G Fr 9–2B Fr 8–1e Fr 8</code> (F-shape), and <code>3G Fr 12–2B Fr 13–1e Fr 12</code> (A-shape).'
      ],
      exercise: {
        title: 'Major-to-Minor 3-Shape Walk on 4D-3G-2B (Frets 1 → 5 → 10)',
        steps:
          '1. Play C Major 1st Inv (4D Fr 2, 3G Fr 0, 2B Fr 1), then lower 4D to Fret 1 for C Minor (1-0-1). 2. Slide to Fret 5: play C Major 2nd Inv (4D Fr 5, 3G Fr 5, 2B Fr 5), then lower 2B to Fret 4 for C Minor (5-5-4). 3. Slide to Fret 8–10: play C Major Root Pos (4D Fr 10, 3G Fr 9, 2B Fr 8), then lower 3G to Fret 8 for C Minor (10-8-8).',
        canDo: 'Can play all 3 inversions of C Major and C Minor at Frets 1–2, Fret 5, and Frets 8–10 on 4D-3G-2B and 3G-2B-1e.'
      },
      presets: [
        {
          label: '1. C Major Triads on 4D-3G-2B',
          apply: { root: 0, quality: 'maj', stringSet: '1,2,3', inversionFilter: 'all', selectedTriadIdx: null }
        },
        {
          label: '2. C Minor Triads on 4D-3G-2B',
          apply: { root: 0, quality: 'min', stringSet: '1,2,3', inversionFilter: 'all', selectedTriadIdx: null }
        },
        {
          label: '3. C Major Triads on High 3G-2B-1e',
          apply: { root: 0, quality: 'maj', stringSet: '0,1,2', inversionFilter: 'all', selectedTriadIdx: null }
        }
      ]
    },
    {
      id: '2.2',
      title: '2.2 — 3-String 7th Shells (1-3-7): Jazz & Blues Comping Grips on 4D-3G-2B',
      subtitle: 'How to voice Dm7, G7, and Cmaj7 on 3 strings with 1-fret transitions',
      diagram: [
        '3-String Guide-Tone Shells on 4D-3G-2B (Frets 3–7):',
        '       [Dm7 (1-b3-b7)]    [G7 (b7-3-1)]     [Cmaj7 (1-3-7)]',
        '2B |---6 (F = b3)---------8 (G = 1)---------5 (E = 3)---|',
        '3G |---5 (C = b7)---------4 (B = 3)---------4 (B = 7)---|',
        '4D |---0 or 12 (D = 1)----3 (F = b7)--------2 (E) / 5---|',
        '',
        'Compact Fret 3–5 Turnaround on 4D-3G-2B:',
        'Dm7: 4D Fr 3 (F=b3) + 3G Fr 5 (C=b7) + 2B Fr 3 (D=1)',
        'G7:  4D Fr 3 (F=b7) + 3G Fr 4 (B=3)  + 2B Fr 8 / 6E Fr 3'
      ].join('\n'),
      concept: `When playing 7th chords on 3 strings (<code>4D–3G–2B</code>), we drop the 5th so every shape contains the three essential harmonic notes: <strong>Root (<code>1</code>), Third (<code>3/b3</code>), and Seventh (<code>7/b7</code>)</strong>:
      <br><br>
      • <strong>Dm7 at Frets 3–5 (<code>b3–b7–1</code>):</strong> Index barres <code>4D Fret 3 (F = b3)</code> and <code>2B Fret 3 (D = 1)</code> while Ring plays <code>3G Fret 5 (C = b7)</code>.
      <br>• <strong>G7 at Frets 3–5 (<code>1–b7–3</code> on 5A–4D–3G or 4D–3G–2B):</strong> Keep Index on <code>4D Fret 3 (F = b7 of G7)</code> and drop 3G by 1 fret from <code>Fret 5 (C) → Fret 4 (B = 3rd of G7)</code>!
      <br>• <strong>Cmaj7 at Frets 4–5 (<code>7–3–1</code>):</strong> Keep Middle on <code>3G Fret 4 (B = Maj7 of C)</code> and place Ring on <code>2B Fret 5 (E = 3rd of C)</code>.`,
      watchFor: [
        'Click <strong>1. Dm7 Shells</strong> then <strong>2. G7 Shells</strong> below and look at <strong>Frets 3–5</strong>: notice how <code>3G Fret 5 (C = b7 of Dm7)</code> drops 1 fret to <code>3G Fret 4 (B = 3rd of G7)</code> while <code>4D Fret 3 (F)</code> stays in place!',
        'Click <strong>3. Cmaj7 Shells</strong>: notice how <code>3G Fret 4 (B)</code> stays in place to become the <code>Maj7</code> of Cmaj7!'
      ],
      exercise: {
        title: 'Step Through the 3 Shell Shapes with Next Shape ▶',
        steps:
          '1. Click "1. Dm7 Shells" below, then click "Next Shape ▶" in the toolbar 3 times to play Dm7 at Frets 3–5 (4D Fr 3, 3G Fr 5, 2B Fr 3), Frets 5–7 (4D Fr 7, 3G Fr 5, 2B Fr 6), and Frets 10–12. 2. Repeat for G7 and Cmaj7.',
        canDo: 'Can fret the 3-string 1-3-7 shell voicings for Dm7, G7, and Cmaj7 in Fret Zone 3–7.'
      },
      presets: [
        {
          label: '1. Dm7 (1-b3-b7 Shells on 4D-3G-2B)',
          apply: { root: 2, quality: 'min7', stringSet: '1,2,3', inversionFilter: 'all', selectedTriadIdx: 0 }
        },
        {
          label: '2. G7 (1-3-b7 Shells on 4D-3G-2B)',
          apply: { root: 7, quality: 'dom7', stringSet: '1,2,3', inversionFilter: 'all', selectedTriadIdx: 0 }
        },
        {
          label: '3. Cmaj7 (1-3-7 Shells on 4D-3G-2B)',
          apply: { root: 0, quality: 'maj7', stringSet: '1,2,3', inversionFilter: 'all', selectedTriadIdx: 1 }
        }
      ]
    },
    {
      id: '2.3',
      title: '2.3 — 4-String Drop-2 & Full 6-String Voicings (Complete 1-3-5-7 Chords)',
      subtitle: 'Exact grips for 4-string Drop-2 (4D-3G-2B-1e) and full 6-string voicings',
      diagram: [
        '4-String Drop-2 Inversions of Cmaj7 on 4D-3G-2B-1e:',
        '• Inv 1 (Frets 2-0-0-0): 4D Fr 2 (E=3), 3G Fr 4 (B=7), 2B Fr 1 (C=1), 1e Fr 3 (G=5)',
        '• Inv 2 (Frets 5-5-5-7): 4D Fr 5 (G=5), 3G Fr 5 (C=1), 2B Fr 5 (E=3), 1e Fr 7 (B=7)',
        '• Inv 3 (Frets 9-9-8-7): 4D Fr 9 (B=7), 3G Fr 9 (E=3), 2B Fr 8 (G=5), 1e Fr 8 (C=1)',
        '• Inv 4 (Frets 10-12-12-10): 4D Fr 10(C=1), 3G Fr 12(G=5), 2B Fr 12(B=7), 1e Fr 12(E=3)'
      ].join('\n'),
      concept: `When you want all 4 chord tones (<code>1, 3, 5, 7</code>) ringing together:
      <br><br>
      • <strong>4-String Drop-2 on <code>4D–3G–2B–1e</code>:</strong> Every string gets its own distinct chord tone (zero doubled notes). Look at the two most-used Cmaj7 Drop-2 shapes:
      <br>&nbsp;&nbsp;1. <strong>Frets 5–7 (` + '`x-x-5-5-5-7`' + `):</strong> Index barres <code>4D–3G–2B at Fret 5 (G–C–E)</code> while Ring/Pinky plays <code>1e Fret 7 (B = Maj7)</code>.
      <br>&nbsp;&nbsp;2. <strong>Frets 7–9 (` + '`x-x-9-9-8-8`' + `):</strong> Ring+Pinky on <code>4D Fret 9 (B = 7) + 3G Fret 9 (E = 3)</code>, Index barres <code>2B Fret 8 (G = 5) + 1e Fret 8 (C = 1)</code>.
      <br>• <strong>Full 6-String Grips (<code>All 6 Strings 6E–1e</code>):</strong> Adds the low 6E and 5A bass pillars right inside the same 4-fret hand span.`,
      watchFor: [
        'Click <strong>1. Cmaj7 Drop-2 (Frets 5–7)</strong> then <strong>2. Am7 Drop-2 (Frets 5–5-5-5)</strong> below: notice that dropping <code>1e Fret 7 (B)</code> to <code>1e Fret 5 (A)</code> while keeping <code>4D-3G-2B at Fret 5</code> turns Cmaj7 into Am7 (`5-5-5-5`)!',
        'Click <strong>4. Full 6-String Cmaj7 Grip</strong> to see all 6 strings (`6E–1e`) voiced in one playable hand position.'
      ],
      exercise: {
        title: 'The Fret-5 Drop-2 Family (Cmaj7 → Am7 → Dm7)',
        steps:
          '1. Barre 4D-3G-2B-1e at Fret 5 with your Index finger (that 1-finger barre is Am7: G-C-E-A!). 2. Add your Pinky to 1e Fret 7 (B) to turn it into Cmaj7 (5-5-5-7). 3. Now click preset #3 to move to Dm7 on 5A-4D-3G-2B (Frets 5-7-5-6: Index barre at 5, Ring on 4D Fr 7, Middle on 2B Fr 6).',
        canDo: 'Can play Cmaj7 (5-5-5-7), Am7 (5-5-5-5), and Dm7 (x-5-7-5-6-5) in Fret Zone 5.'
      },
      presets: [
        {
          label: '1. Cmaj7 Drop-2 (4D-1e: 5-5-5-7)',
          apply: { root: 0, quality: 'maj7', stringSet: '0,1,2,3', inversionFilter: 'all', selectedTriadIdx: 1 }
        },
        {
          label: '2. Am7 Drop-2 (4D-1e: 7-5-5-5)',
          apply: { root: 9, quality: 'min7', stringSet: '0,1,2,3', inversionFilter: 'all', selectedTriadIdx: 1 }
        },
        {
          label: '3. Dm7 Drop-2 (5A-2B: 5-7-5-6)',
          apply: { root: 2, quality: 'min7', stringSet: '1,2,3,4', inversionFilter: 'all', selectedTriadIdx: 1 }
        },
        {
          label: '4. Full 6-String Cmaj7 Grip (6E-1e)',
          apply: { root: 0, quality: 'maj7', stringSet: 'all', voiceAnchorFret: 4, inversionFilter: 'all', selectedTriadIdx: null }
        }
      ]
    }
  ],

  caged: [
    {
      id: '3.1',
      title: '3.1 — CAGED Shared-Root Pivots: How All 5 Boxes Lock Together in C Major',
      subtitle: 'Exact fret boundaries and shared Root pivots for C, A, G, E, and D boxes',
      diagram: [
        'The 5 CAGED Boxes of C Major & Their Shared Root Pivots:',
        '1. C Box (Frets 0–3)  --[Shares 5A Fret 3 (C)]-->  2. A Box (Frets 3–6)',
        '2. A Box (Frets 3–6)  --[Shares 3G Fret 5 (C)]-->  3. G Box (Frets 5–8)',
        '3. G Box (Frets 5–8)  --[Shares 6E Fret 8 (C)]-->  4. E Box (Frets 7–10)',
        '4. E Box (Frets 7–10) --[Shares 4D Fret 10(C)]-->  5. D Box (Frets 9–13)'
      ].join('\n'),
      concept: `Stop thinking of the 5 CAGED shapes as isolated islands. Every box is pinned to the next box by a <strong>Shared Root Note (<code>C</code>)</strong> where your Ring/Pinky finger gets replaced by your Index finger:
      <br><br>
      • <strong>Pivot 1 at <code>5A Fret 3 (C)</code>:</strong> Put Ring finger on <code>5A Fret 3</code>—frets <code>0–3</code> to the left form the <strong>C Shape (` + '`x-3-2-0-1-0`' + `)</strong>. Put Index finger on that same <code>5A Fret 3</code>—frets <code>3–5</code> to the right form the <strong>A Shape (` + '`x-3-5-5-5-3`' + `)</strong>!<br>
      • <strong>Pivot 2 at <code>3G Fret 5 (C)</code>:</strong> Shared between the top of the <strong>A Shape</strong> and the middle of the <strong>G Shape (` + '`8-7-5-5-5-8`' + `)</strong>.<br>
      • <strong>Pivot 3 at <code>6E Fret 8 (C)</code>:</strong> Put Pinky on <code>6E Fret 8</code>—frets <code>5–8</code> to the left form the <strong>G Shape</strong>. Put Index on that same <code>6E Fret 8</code>—frets <code>8–10</code> to the right form the <strong>E Shape (` + '`8-10-10-9-8-8`' + `)</strong>!`,
      watchFor: [
        'Click <strong>1. C Box</strong> then <strong>2. A Box</strong> below and keep your eyes on <strong>String 5A Fret 3 (red Root 1)</strong>: watch the amber highlight window flip from the left of Fret 3 to the right of Fret 3.',
        'Click <strong>3. G Box</strong> then <strong>4. E Box</strong> and watch the exact same flip happen around <strong>String 6E Fret 8 (red Root 1)</strong>!'
      ],
      exercise: {
        title: 'Finger-Swap Root Pivot Drill (Fret 3 & Fret 8)',
        steps:
          '1. Place Ring finger on 5A Fret 3 (C) and arpeggiate C Box (5A Fr 3 → 4D Fr 2 → 3G Fr 0 → 2B Fr 1 → 1e Fr 0). 2. Swap Ring finger for Index finger on 5A Fret 3 and arpeggiate A Box (5A Fr 3 → 4D Fr 5 → 3G Fr 5 → 2B Fr 5 → 1e Fr 3). 3. Now go to 6E Fret 8 (C): play G Box with Pinky on 6E Fr 8, then swap to Index on 6E Fr 8 to play E Box!',
        canDo: 'Can pivot from C-Box to A-Box on 5A Fret 3 and from G-Box to E-Box on 6E Fret 8.'
      },
      presets: [
        {
          label: '1. C Box (Frets 0–3, Ring on 5A Fr 3)',
          apply: { root: 0, quality: 'maj', cagedShape: 'C', scaleOverlay: 'none' }
        },
        {
          label: '2. A Box (Frets 3–6, Index on 5A Fr 3)',
          apply: { root: 0, quality: 'maj', cagedShape: 'A', scaleOverlay: 'none' }
        },
        {
          label: '3. G Box (Frets 5–8, Pinky on 6E Fr 8)',
          apply: { root: 0, quality: 'maj', cagedShape: 'G', scaleOverlay: 'none' }
        },
        {
          label: '4. E Box (Frets 7–10, Index on 6E Fr 8)',
          apply: { root: 0, quality: 'maj', cagedShape: 'E', scaleOverlay: 'none' }
        },
        {
          label: '5. D Box (Frets 9–13, Index on 4D Fr 10)',
          apply: { root: 0, quality: 'maj', cagedShape: 'D', scaleOverlay: 'none' }
        }
      ]
    },
    {
      id: '3.2',
      title: '3.2 — Chord Tones Inside Box 1: Why Frets 5-5-5-5-5-5 Are NOT Equal',
      subtitle: 'Separating the 3 solid Am chord tones from the 2 passing tones at Frets 5–8',
      diagram: [
        'A Minor Pentatonic Box 1 (Frets 5–8) Split Into Chord Tones vs. Passing Tones:',
        '1e |---[5: A (1)]-------8: C (b3)---|  <- Chord Tones on BOTH frets!',
        '2B |---[5: E (5)]-------8: G (b7)---|  <- Fret 5 is 5th; Fret 8 is passing b7',
        '3G |---[5: C (b3)]------7: D (4)----|  <- Fret 5 is b3;  Fret 7 is passing 4th (Bend note!)',
        '4D |----5: G (b7)------[7: A (1)]---|  <- Fret 7 is Root A!',
        '5A |----5: D (4)-------[7: E (5)]---|  <- Fret 7 is 5th E',
        '6E |---[5: A (1)]-------8: C (b3)---|  <- Fret 5 is Root A'
      ].join('\n'),
      concept: `In A Minor Pentatonic Box 1 (<code>Frets 5–8</code>), beginners treat all 12 notes equally. Look at the diagram and fretboard to see which exact frets are the <strong>A Minor Chord Tones (<code>1 – b3 – 5</code>)</strong> vs. the <strong>2 Tension Passing Tones (<code>4 and b7</code>)</strong>:
      <br><br>
      • <strong>The Top-3-String Am Triad (Fret 5 Barre):</strong> <code>3G Fret 5 (C = b3)</code>, <code>2B Fret 5 (E = 5)</code>, and <code>1e Fret 5 (A = 1)</code> are all solid chord tones!<br>
      • <strong>The 4D &amp; 5A Chord Tones Sit at Fret 7 (Not Fret 5!):</strong> On the 4D and 5A strings, Fret 5 is actually tension (<code>4D Fret 5 = G/b7</code>, <code>5A Fret 5 = D/4</code>), while the solid chord tones sit at <strong><code>4D Fret 7 (A = Root)</code></strong> and <strong><code>5A Fret 7 (E = 5th)</code></strong>!`,
      watchFor: [
        'Click <strong>1. Am Box 1 (Frets 5–8)</strong> below and look at <strong>Strings 4D and 3G</strong>: notice that on <code>4D</code>, the red Root is at <strong>Fret 7</strong> (while Fret 5 is a translucent <code>b7</code>), whereas on <code>3G</code>, the amber <code>b3</code> is at <strong>Fret 5</strong> (while Fret 7 is a translucent <code>4</code>)!',
        'That explains why ending a lick on <code>3G Fret 7 (D = 4)</code> sounds unfinished unless you bend it up 2 frets to <code>E (5)</code> or pull off to <code>3G Fret 5 (C = b3)</code>!'
      ],
      exercise: {
        title: 'Tension Fret → Chord-Tone Fret Resolution in Box 1',
        steps:
          '1. On String 3G: Play tension Fret 7 (D = 4, Ring) and resolve down to solid Fret 5 (C = b3, Index). 2. On String 4D: Play tension Fret 5 (G = b7, Index) and resolve up to solid Fret 7 (A = 1, Ring). 3. On String 2B: Play tension Fret 8 (G = b7, Pinky) and resolve to solid Fret 5 (E = 5, Index) or 1e Fret 5 (A = 1).',
        canDo: 'Knows without looking which frets in Box 1 are 1/b3/5 (4D Fr 7, 3G Fr 5, 2B Fr 5, 1e Fr 5/8) and which are passing tones (4D Fr 5, 3G Fr 7, 2B Fr 8).'
      },
      presets: [
        {
          label: '1. Am — E Box (Frets 5–8) + Minor Pentatonic',
          apply: { root: 9, quality: 'min', cagedShape: 'E', scaleOverlay: 'min_pent' }
        },
        {
          label: '2. C Major — G Box (Frets 5–8) + Major Pentatonic',
          apply: { root: 0, quality: 'maj', cagedShape: 'G', scaleOverlay: 'maj_pent' }
        },
        {
          label: '3. Dm7 — A Box (Frets 5–8) + Minor Pentatonic',
          apply: { root: 2, quality: 'min7', cagedShape: 'A', scaleOverlay: 'min_pent' }
        }
      ]
    },
    {
      id: '3.3',
      title: '3.3 — Exact Fret Locations for Dorian (6th) & Mixolydian (3rd + b7)',
      subtitle: 'Adding the exact flavor frets in Fret Zone 5–8 for Santana/Mayer/Garcia grooves',
      diagram: [
        'Where the Modal Flavor Notes Sit in Fret Zone 4–8:',
        '1. A Dorian (Am7 + Major 6th = F#):',
        '   • 3G Fret 11 or 2B Fret 7 (F# = 6) + 4D Fret 4 (F# = 6)',
        '2. D Dorian in Fret Zone 5 (Dm7 at Frets 5–8 + Major 6th = B):',
        '   • 3G Fret 4 (B = 6) and 1e Fret 7 (B = 6)',
        '3. A Mixolydian in Fret Zone 5 (A7 at Frets 5–8):',
        '   • 3G Fret 6 (C# = Maj 3rd) + 2B Fret 7 (F# = 6) + 2B Fret 8 (G = b7)'
      ].join('\n'),
      concept: `Instead of memorizing 7-note scale sheets, add <strong>one specific fret</strong> to your Fret-5 box:
      <br><br>
      • <strong>D Dorian at Frets 5–8 (Over <code>Dm7 → G7</code>):</strong> In D Minor Pentatonic (A-box at Frets 5–8), the <strong>Major 6th (<code>B</code>)</strong> sits at <strong><code>3G Fret 4</code></strong> and <strong><code>1e Fret 7</code></strong>. Notice why <code>B</code> sounds so good over <code>Dm7 → G7</code>: <code>B</code> is the <code>6th</code> of Dm7 AND the exact <strong>Major 3rd of G7</strong>!<br>
      • <strong>A Mixolydian at Frets 5–8 (Over <code>A7</code>):</strong> Take your Fret-5 A box and use <strong><code>3G Fret 6 (C# = 3)</code></strong>, <strong><code>2B Fret 7 (F# = 6)</code></strong>, and <strong><code>2B Fret 8 (G = b7)</code></strong>.`,
      watchFor: [
        'Click <strong>1. Dm7 Minor Pentatonic</strong> then <strong>2. Dm7 Full Dorian Mode</strong> below: look at <code>1e Fret 7 (B = 6)</code> and <code>3G Fret 4 (B = 6)</code> lighting up.',
        'Click <strong>3. A7 Mixolydian Mode</strong>: look at <code>3G Fret 6 (C# = 3)</code> and <code>2B Fret 7–8 (F# = 6, G = b7)</code> right under your fingers in Fret Zone 5–8.'
      ],
      exercise: {
        title: 'Target the Dorian 6th (1e Fret 7 / 3G Fret 4 in Dm7)',
        steps:
          '1. Click "2. Dm7 Full Dorian Mode" and press ▶ Play Groove (Funk / Dorian 16th). 2. Play 2B Fret 6 (F = b3) → 2B Fret 8 (G = 4) → 1e Fret 5 (A = 5) → 1e Fret 7 (B = Dorian 6th!) → 1e Fret 8 (C = b7). Hear that instant Santana / Neo-Soul lift on 1e Fret 7!',
        canDo: 'Can hit the Dorian 6th (1e Fret 7 in Dm7; 2B Fret 7 in Am7) and Mixolydian 3rd+6th+b7 (3G Fr 6, 2B Fr 7, 2B Fr 8 in A7).'
      },
      presets: [
        {
          label: '1. Dm7 — A Box (Minor Pentatonic Only)',
          apply: { root: 2, quality: 'min7', cagedShape: 'A', scaleOverlay: 'min_pent' }
        },
        {
          label: '2. Dm7 — A Box (Dorian Mode: Adds B at 3G Fr 4 & 1e Fr 7)',
          apply: { root: 2, quality: 'min7', cagedShape: 'A', scaleOverlay: 'dorian' }
        },
        {
          label: '3. A7 — E Box (Mixolydian: 3G Fr 6 + 2B Fr 7 & 8)',
          apply: { root: 9, quality: 'dom7', cagedShape: 'E', scaleOverlay: 'mixolydian' }
        }
      ]
    }
  ],

  voiceleading: [
    {
      id: '4.1',
      title: '4.1 — C – G – Am – F in Fret Zone 3–5: Exact Common-Tone Anchors',
      subtitle: 'Play the most famous 4-chord progression on 4D-3G-2B moving at most 2 frets',
      diagram: [
        'I – V – vi – IV in C on Strings 4D-3G-2B (Fret Zone 3–5):',
        'Chord 1 [C Maj]:  4D Fr 5 (G=5) | 3G Fr 5 (C=1) | 2B Fr 5 (E=3)  [2nd Inv: 5-5-5]',
        'Chord 2 [G Maj]:  4D Fr 5 (G=1) | 3G Fr 4 (B=3) | 2B Fr 3 (D=5)  [Hold 4D Fr 5!]',
        'Chord 3 [A Min]:  4D Fr 7 (A=1) | 3G Fr 5 (C=b3)| 2B Fr 5 (E=5)  [1st/Root: 7-5-5]',
        'Chord 4 [F Maj]:  4D Fr 7 (A=3) | 3G Fr 5 (C=5) | 2B Fr 6 (F=1)  [Hold 4D Fr 7 + 3G Fr 5!]'
      ].join('\n'),
      concept: `Look at the exact frets for <strong><code>C → G → Am → F</code> on strings <code>4D–3G–2B</code> in Fret Zone 3–7</strong>:
      <br><br>
      1. <strong><code>C Major (5–5–5) → G Major (5–4–3)</code>:</strong> Keep your <strong>Ring finger planted on <code>4D Fret 5 (G)</code></strong>! It is the 5th of C and becomes the Root of G while Middle drops to <code>3G Fret 4 (B)</code> and Index drops to <code>2B Fret 3 (D)</code>.<br>
      2. <strong><code>G Major (5–4–3) → A Minor (7–5–5)</code>:</strong> Slide up to Ring on <code>4D Fret 7 (A = 1)</code> and Index barre on <code>3G Fret 5 (C = b3) + 2B Fret 5 (E = 5)</code>.<br>
      3. <strong><code>A Minor (7–5–5) → F Major (7–5–6)</code>:</strong> Keep <strong>TWO fingers planted</strong> (<code>4D Fret 7 = A</code> and <code>3G Fret 5 = C</code>) and simply add Middle finger to <code>2B Fret 6 (F = Root of F)</code>!<br>
      4. <strong><code>F Major (7–5–6) → C Major (5–5–5)</code>:</strong> Keep <code>3G Fret 5 (C)</code> planted and flatten back to <code>5–5–5</code>!`,
      watchFor: [
        'Click <strong>1. Load C–G–Am–F on 4D-3G-2B (Fret 5)</strong> below, then click through Chord Cards 1, 2, 3, and 4 to see the green <code>Hold</code> rings on <code>4D Fret 5</code> (C→G) and <code>4D Fret 7 + 3G Fret 5</code> (Am→F).',
        'Click <strong>3. Load C–G–Am–F on All 6 Strings</strong> to see the full 6-string voicings in the exact same neck zone!'
      ],
      exercise: {
        title: 'Play 5-5-5 → 5-4-3 → 7-5-5 → 7-5-6 on 4D-3G-2B',
        steps:
          '1. Strum C (4D-3G-2B Frets 5-5-5). 2. Keep 4D Fret 5 down and switch to G (Frets 5-4-3). 3. Move to Am (Frets 7-5-5). 4. Keep 4D Fret 7 and 3G Fret 5 down, and put Middle finger on 2B Fret 6 for F (Frets 7-5-6).',
        canDo: 'Can loop C (5-5-5) → G (5-4-3) → Am (7-5-5) → F (7-5-6) smoothly with Travis or Neo-Soul groove.'
      },
      presets: [
        {
          label: '1. C–G–Am–F on 3 Strings 4D-3G-2B (Frets 3–7)',
          apply: { presetIdx: 4, stringSet: '1,2,3', voiceAnchorFret: 5, loopPairOnly: false, groovePattern: 'travis' }
        },
        {
          label: '2. C–G–Am–F on High Strings 3G-2B-1e (Frets 5–8)',
          apply: { presetIdx: 4, stringSet: '0,1,2', voiceAnchorFret: 6, loopPairOnly: false, groovePattern: 'travis' }
        },
        {
          label: '3. C–G–Am–F on All 6 Strings (6E–1e)',
          apply: { presetIdx: 4, stringSet: 'all', voiceAnchorFret: 5, loopPairOnly: false, groovePattern: 'neosoul' }
        }
      ]
    },
    {
      id: '4.2',
      title: '4.2 — The 1-Fret Guide-Tone Engine (Dm7 → G7 → Cmaj7 & A7 → D7)',
      subtitle: 'Exact frets where the b7 of Chord 1 drops 1 fret to become the 3rd of Chord 2',
      diagram: [
        'Guide-Tone Resolution on Strings 3G & 2B (Fret Zone 4–6):',
        '1. Jazz ii–V–I (Dm7 -> G7 -> Cmaj7 on 4D-3G-2B-1e):',
        '   • Dm7 (7-5-6-5) -> G7 (5-4-6-3): 3G Fret 5 (C = b7 of Dm7) drops -1 fret to 3G Fret 4 (B = 3rd of G7)!',
        '   • G7  (5-4-6-3) -> Cmaj7(5-4-5-3): 2B Fret 6 (F = b7 of G7) drops -1 fret to 2B Fret 5 (E = 3rd of Cmaj7)!',
        '2. Blues I7 -> IV7 in A (A7 -> D7 at Frets 5–7):',
        '   • A7: 4D Fret 5 (G = b7), 3G Fret 6 (C# = 3)',
        '   • D7: 4D Fret 4 (F# = 3), 3G Fret 5 (C = b7)  [Both strings drop 1 fret!]'
      ].join('\n'),
      concept: `In both Jazz (<code>Dm7 → G7 → Cmaj7</code>) and Blues (<code>A7 → D7</code>), the <strong>3rd and 7th swap roles by moving 1 fret down</strong>:
      <br><br>
      • <strong><code>Dm7 → G7</code> on String 3G:</strong> In <code>Dm7</code>, <code>3G Fret 5 is C (b7)</code>. When the chord changes to <code>G7</code>, drop that single finger 1 fret to <strong><code>3G Fret 4 (B = Major 3rd of G7)</code></strong>!<br>
      • <strong><code>G7 → Cmaj7</code> on String 2B:</strong> In <code>G7</code>, <code>2B Fret 6 is F (b7)</code>. When the chord changes to <code>Cmaj7</code>, drop that finger 1 fret to <strong><code>2B Fret 5 (E = Major 3rd of Cmaj7)</code></strong> while <code>3G Fret 4 (B)</code> stays planted!<br>
      • <strong><code>A7 → D7</code> in Blues:</strong> <code>4D Fret 5 (G = b7 of A7) + 3G Fret 6 (C# = 3 of A7)</code> slides down 1 fret in parallel to <strong><code>4D Fret 4 (F# = 3 of D7) + 3G Fret 5 (C = b7 of D7)</code></strong>!`,
      watchFor: [
        'Click <strong>1. ii–V–I Drop-2 (Fret 5)</strong> and look at the <em>Exact Hand Transition</em> box in the Voice Leading Studio: it highlights the exact <code>3G Fret 5 → Fret 4</code> and <code>2B Fret 6 → Fret 5</code> guide-tone moves.',
        'Click <strong>2. Slow Blues in A (A7 → D7)</strong>: watch the 3rd and b7 slide 1 fret between A7 and D7.'
      ],
      exercise: {
        title: 'Play the 2-String Guide-Tone Skeleton Before the Full Voicing',
        steps:
          '1. For A7 → D7: Pluck just 4D Fret 5 + 3G Fret 6 (A7 guide tones), then slide both fingers down 1 fret to 4D Fret 4 + 3G Fret 5 (D7 guide tones). Hear the entire blues change in 2 notes! 2. Now add the remaining chord tones from the fretboard diagram.',
        canDo: 'Can play the 1-fret guide-tone resolution for Dm7 → G7 → Cmaj7 and A7 → D7 → E7.'
      },
      presets: [
        {
          label: '1. Jazz ii–V–I–VI (4-String Drop-2 at Fret 5)',
          apply: { presetIdx: 0, stringSet: '0,1,2,3', voiceAnchorFret: 5, loopPairOnly: false, groovePattern: 'jazz' }
        },
        {
          label: '2. Slow Blues in A (A7–D7–A7–E7 at Fret 5)',
          apply: { presetIdx: 3, stringSet: '0,1,2,3', voiceAnchorFret: 5, loopPairOnly: false, groovePattern: 'blues' }
        },
        {
          label: '3. Full 6-String Jazz ii–V–I–VI (All 6 Strings)',
          apply: { presetIdx: 0, stringSet: 'all', voiceAnchorFret: 5, loopPairOnly: false, groovePattern: 'jazz' }
        }
      ]
    },
    {
      id: '4.3',
      title: '4.3 — Chord + Lead Fill Weaving (Comp on Beat 1, Target 3rd on Beat 4)',
      subtitle: 'How to combine chord stabs and single-note fills using the dashed target circles',
      diagram: [
        'Dorian Two-Chord Weave (Dm7 <-> G7 at Frets 5–7 on 4D-3G-2B-1e):',
        'Bar 1 [Dm7]: Beat 1 Strum (7-5-6-5) --> Beats 3-4 Fill: 1e Fr 5(A) -> 1e Fr 7(B) -> 2B Fr 6(F)',
        'Bar 2 [G7]:  Beat 1 Land on 3G Fr 4 (B = 3rd of G7!) + Strum G7 (5-4-6-3)'
      ].join('\n'),
      concept: `Here is the exact physical recipe for playing rhythm and lead simultaneously over a progression (like <code>Dm7 ↔ G7</code> or <code>Fm7 → Bb7 → Ebmaj7 → Cm7</code>):
      <br><br>
      • <strong>Beat 1 (Establish the Chord):</strong> Strum the lit 4-string (or 6-string) voicing on Beat 1.<br>
      • <strong>Beats 2 &amp; 3 (Top-String Double-Stop or 2-Note Fill):</strong> Use your Pinky +2 frets higher on <code>2B</code> or <code>1e</code> to play a quick 2-note embellishment.<br>
      • <strong>Beat 4 → Next Beat 1 (Land on the Dashed Target Circle):</strong> Look at the <strong>dashed amber circles</strong> on the fretboard—walk 1 fret into the next chord's <code>3rd</code> or <code>b7</code> right as Beat 1 arrives, and use the <strong>⏸ Pause button</strong> anytime you want to freeze the progression and inspect the exact transition!`,
      watchFor: [
        'Press <strong>▶ Play</strong> on the Dorian or Neo-Soul preset below, then hit <strong>⏸ Pause</strong> on Beat 3 or 4: while paused, the current chord notes and dashed next-chord targets stay locked on the neck so you can map out your fill.',
        'Read the <strong>Lead Target Prompt</strong> in the Voice Leading Studio panel—it names the exact string and fret to aim for on Beat 4.'
      ],
      exercise: {
        title: 'Beat-1 Strum + Beat-4 Target Note Resolution',
        steps:
          '1. Click "1. Dorian Groove (Dm7 ↔ G7)" below and press ▶ Play. 2. On Beat 1 of Dm7, strum 4D Fr 7 – 3G Fr 5 – 2B Fr 6 – 1e Fr 5. 3. On Beats 3–4, pluck 2B Fret 6 (F) → 3G Fret 5 (C) and slide 1 fret down into 3G Fret 4 (B = 3rd of G7) on Beat 1 of Bar 2!',
        canDo: 'Can alternate between a Beat-1 chord voicing and a Beat-3/4 melodic fill that lands on the next chord’s 3rd.'
      },
      presets: [
        {
          label: '1. Dorian Two-Chord Jam (Dm7 ↔ G7 at Fret 5)',
          apply: { presetIdx: 2, stringSet: '0,1,2,3', voiceAnchorFret: 5, loopPairOnly: true, groovePattern: 'funk' }
        },
        {
          label: '2. Neo-Soul 7ths (Fm7–Bb7–Ebmaj7–Cm7 at Fret 6)',
          apply: { presetIdx: 1, stringSet: '0,1,2,3', voiceAnchorFret: 6, loopPairOnly: false, groovePattern: 'neosoul' }
        },
        {
          label: '3. Full 6-String Neo-Soul 7ths (All 6 Strings)',
          apply: { presetIdx: 1, stringSet: 'all', voiceAnchorFret: 6, loopPairOnly: false, groovePattern: 'neosoul' }
        }
      ]
    }
  ]
};
