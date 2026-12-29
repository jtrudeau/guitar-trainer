// @ts-check
import {
  NOTES,
  QUALITIES,
  STRING_MIDI,
  STRING_NAMES
} from '../theory/fretboardSolver.js';

const LANE_FOR_STRING = [2, 2, 1, 1, 0, 0]; // 0=1e,1=2B -> Fast lane(2); 2=3G,3=4D -> Lane 2(1); 4=5A,5=6E -> Lane 1(0)
const LANE_META = [
  { id: 'lane-1', index: 0, name: 'Lane 1 (E A)', short: 'Lane 1', strings: [5, 4] },
  { id: 'lane-2', index: 1, name: 'Lane 2 (D G)', short: 'Lane 2', strings: [3, 2] },
  { id: 'lane-3', index: 2, name: 'Fast lane (B e)', short: 'Fast lane', strings: [1, 0] }
];

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function formatChordName(chord) {
  if (!chord) return 'C';
  return NOTES[chord.r] + (chord.q === 'maj' ? '' : QUALITIES[chord.q]?.label || '');
}

/**
 * Computes a repeating 3-lane diagonal triad / arpeggio ("Stop Thinking of the Guitar as Six Strings"):
 *  - Lane 1 (6E-5A): Root -> 3rd -> 5th
 *  - Lane 2 (4D-3G): Root -> 3rd -> 5th (one octave higher)
 *  - Fast lane (2B-1e): Root -> 3rd -> 5th (two octaves higher, +1 fret B-string shift)
 */
export function buildThreeLaneTriadSequence(root = 0, quality = 'maj', opts = {}) {
  const upAndDown = Boolean(opts.upAndDown);
  const q = QUALITIES[quality] || QUALITIES.maj;
  const isMinor = quality === 'min' || quality === 'min7' || quality === 'dim7';
  const thirdSemi = isMinor ? 3 : 4;
  const fifthSemi = quality === 'dim7' ? 6 : 7;

  // Pick a comfortable starting fret for Root on 6E (between fret 1 and fret 10, preferring frets 2–8)
  let baseFret6E = (root - (STRING_MIDI[5] % 12) + 12) % 12;
  if (baseFret6E === 0) baseFret6E = 12; // Use fret 12 or open? For E, fret 0..3 is great; keep 0 if E, else 1..10
  if (root === 4) baseFret6E = 0; // E starts cleanly at open 6E
  else if (baseFret6E > 10) baseFret6E -= 12;

  // Helper to place a 3-note triad on a 2-string lane [lowString, highString]
  // Pattern: Root on lowString (or high), 3rd on highString (1 fret down for major, 2 down for minor), 5th on highString (+2 frets from Root)
  const buildLaneNotes = (lowS, highS, rootFretLow, laneIdx) => {
    const lowBase = STRING_MIDI[lowS];
    const highBase = STRING_MIDI[highS];
    const rootMidi = lowBase + rootFretLow;
    const thirdMidi = rootMidi + thirdSemi;
    const fifthMidi = rootMidi + fifthSemi;

    const place = (midi, preferredS) => {
      const fPref = midi - STRING_MIDI[preferredS];
      if (fPref >= 0 && fPref <= 17) return { s: preferredS, f: fPref, midi };
      const altS = preferredS === lowS ? highS : lowS;
      const fAlt = midi - STRING_MIDI[altS];
      return { s: altS, f: Math.max(0, fAlt), midi };
    };

    const n1 = { ...place(rootMidi, lowS), role: '1', isRoot: true };
    // Put 3rd on highS if fret >= 0 and close, otherwise on lowS
    const f3High = thirdMidi - highBase;
    const n2 = f3High >= 0 && Math.abs(f3High - rootFretLow) <= 3
      ? { s: highS, f: f3High, midi: thirdMidi, role: isMinor ? 'b3' : '3', isRoot: false }
      : { ...place(thirdMidi, lowS), role: isMinor ? 'b3' : '3', isRoot: false };
    const n3 = { ...place(fifthMidi, highS), role: quality === 'dim7' ? 'b5' : '5', isRoot: false };

    return [n1, n2, n3].map(n => ({
      ...n,
      lane: laneIdx,
      noteName: NOTES[n.midi % 12]
    }));
  };

  // Octave root frets across the 3 lanes (respecting standard guitar tuning + B-string warp):
  // 6E root = f -> 4D octave = f + 2 -> 2B octave = f + 5 (capped cleanly to fretboard)
  let f6E = baseFret6E;
  if (f6E > 8) f6E = Math.max(1, f6E - 12);
  // Ensure 3rd on 5A fits (f6E - 1 >= 0 for major, f6E - 2 >= 0 for minor)
  if (isMinor && f6E < 2) f6E = Math.min(9, f6E + 12);
  if (!isMinor && f6E < 1 && root !== 4) f6E = Math.min(9, f6E + 12);
  // Keep upper lane <= fret 17 (if f6E > 8, shift down an octave when possible)
  if (f6E > 8 && f6E - 12 >= 0) f6E -= 12;

  const lane1 = buildLaneNotes(5, 4, f6E, 0);
  const lane2 = buildLaneNotes(3, 2, f6E + 2, 1);
  const lane3 = buildLaneNotes(1, 0, f6E + 5, 2);

  const chordObj = { r: root, q: quality };
  const chordName = formatChordName(chordObj);
  const triadNames = [NOTES[root], NOTES[(root + thirdSemi) % 12], NOTES[(root + fifthSemi) % 12]].join(' ');

  const rawGroups = [
    { id: 'lane-1', lane: 0, label: `${chordName} · Lane 1`, shortLabel: `Lane 1 · ${triadNames}`, chord: chordObj, notes: lane1 },
    { id: 'lane-2', lane: 1, label: `${chordName} · Lane 2`, shortLabel: `Lane 2 · ${triadNames}`, chord: chordObj, notes: lane2 },
    { id: 'lane-3', lane: 2, label: `${chordName} · Fast lane`, shortLabel: `Fast lane · ${triadNames}`, chord: chordObj, notes: lane3 }
  ];

  const steps = [];
  const groups = [];
  rawGroups.forEach((g, gIdx) => {
    const stepIndices = [];
    g.notes.forEach(n => {
      const idx = steps.length;
      stepIndices.push(idx);
      steps.push({
        idx,
        groupIdx: gIdx,
        lane: g.lane,
        chord: chordObj,
        chordSymbol: chordName,
        notes: [n],
        primary: n,
        beatLabel: `Note ${idx + 1}`
      });
    });
    groups.push({
      id: g.id,
      index: gIdx,
      lane: g.lane,
      label: g.label,
      shortLabel: g.shortLabel,
      chord: chordObj,
      bracketText: '3',
      stepIndices
    });
  });

  if (upAndDown) {
    const descNotes = [...lane3].reverse().slice(1).concat([...lane2].reverse(), [...lane1].reverse());
    const descGroupIdx = groups.length;
    const descIndices = [];
    descNotes.forEach(n => {
      const idx = steps.length;
      descIndices.push(idx);
      steps.push({
        idx,
        groupIdx: descGroupIdx,
        lane: n.lane,
        chord: chordObj,
        chordSymbol: chordName,
        notes: [n],
        primary: n,
        beatLabel: `Back ${descIndices.length}`
      });
    });
    groups.push({
      id: 'lane-down',
      index: descGroupIdx,
      lane: 1,
      label: `${chordName} · Back down`,
      shortLabel: 'Back down',
      chord: chordObj,
      bracketText: '↓',
      stepIndices: descIndices
    });
  }

  return finalizeSequence({
    kind: 'lanes',
    title: `${chordName} · Three 2-String Lanes`,
    caption: `Same 3-note shape repeated across Lane 1 (E–A), Lane 2 (D–G), and Fast lane (B–e). Shaded bands mark each lane.`,
    root,
    quality,
    chord: chordObj,
    steps,
    groups,
    extraDots: []
  });
}

/**
 * Turns a Practice Chord Changes passage (2 or 4 bars) into an interactive Follow-Along TAB + Lane Fretboard sequence.
 * Each bar shows its arpeggiated notes (low-to-high) in a shaded band so you can hear, tap, and step note-by-note.
 */
export function buildChordChangeSequence(progression, voiceChain, barNumbers = null) {
  const steps = [];
  const groups = [];
  const chords = Array.isArray(progression) ? progression : [];

  chords.forEach((ch, bIdx) => {
    const barNum = barNumbers?.[bIdx] ?? bIdx + 1;
    const chordName = formatChordName(ch);
    const voicing = voiceChain?.[bIdx];
    const orderedNotes = voicing?.notes?.length
      ? [...voicing.notes].sort((a, b) => b.s - a.s) // low string -> high string
      : [];

    const stepIndices = [];
    orderedNotes.forEach(n => {
      const idx = steps.length;
      const midi = n.midi ?? (STRING_MIDI[n.s] + n.f);
      const noteObj = {
        s: n.s,
        f: n.f,
        midi,
        noteName: NOTES[midi % 12],
        role: n.role || '1',
        isRoot: n.role === '1',
        lane: LANE_FOR_STRING[n.s] ?? 1
      };
      stepIndices.push(idx);
      steps.push({
        idx,
        groupIdx: bIdx,
        barIdx: bIdx,
        barNum,
        lane: noteObj.lane,
        chord: ch,
        chordSymbol: chordName,
        notes: [noteObj],
        primary: noteObj,
        beatLabel: `Bar ${barNum}`
      });
    });

    // Also add a full chord strum step at the end of the arpeggio if 3+ notes
    if (orderedNotes.length >= 2) {
      const idx = steps.length;
      const chordNotes = orderedNotes.map(n => {
        const midi = n.midi ?? (STRING_MIDI[n.s] + n.f);
        return {
          s: n.s,
          f: n.f,
          midi,
          noteName: NOTES[midi % 12],
          role: n.role || '1',
          isRoot: n.role === '1',
          lane: LANE_FOR_STRING[n.s] ?? 1
        };
      });
      stepIndices.push(idx);
      steps.push({
        idx,
        groupIdx: bIdx,
        barIdx: bIdx,
        barNum,
        lane: chordNotes[0].lane,
        chord: ch,
        chordSymbol: chordName,
        notes: chordNotes,
        primary: chordNotes.find(n => n.isRoot) || chordNotes[0],
        isChordStrum: true,
        beatLabel: `Bar ${barNum} Strum`
      });
    }

    const noteNames = orderedNotes.map(n => NOTES[(n.midi ?? (STRING_MIDI[n.s] + n.f)) % 12]).join(' ');
    groups.push({
      id: `bar-${barNum}-${bIdx}`,
      index: bIdx,
      barIdx: bIdx,
      barNum,
      lane: orderedNotes[0] ? LANE_FOR_STRING[orderedNotes[0].s] : 1,
      label: `Bar ${barNum} · ${chordName}`,
      shortLabel: `Bar ${barNum} · ${chordName} (${noteNames})`,
      chord: ch,
      bracketText: chordName,
      stepIndices
    });
  });

  const firstChord = chords[0] || { r: 0, q: 'maj' };
  return finalizeSequence({
    kind: 'changes',
    title: chords.map(formatChordName).join(' → '),
    caption: 'Shaded bands mark each bar. Tap any fret number on the TAB or press ← / → to step through each shape.',
    root: firstChord.r,
    quality: firstChord.q,
    chord: firstChord,
    steps,
    groups,
    extraDots: []
  });
}

/**
 * Turns any Lick from the Style Book into an interactive Follow-Along SVG TAB + Zoomed Lane Fretboard sequence.
 */
export function buildLickSequence(lick) {
  if (!lick || !lick.notes?.length) return null;
  const chord = { r: lick.setup?.root ?? 9, q: lick.setup?.quality ?? 'dom7' };
  const chordName = formatChordName(chord);

  // Group simultaneous notes (double stops) and chunk into 3-4 note phrase groups
  const merged = [];
  for (const n of lick.notes) {
    const midi = STRING_MIDI[n.s] + n.f;
    const noteObj = {
      s: n.s,
      f: n.f,
      midi,
      noteName: NOTES[midi % 12],
      role: n.role || '1',
      isRoot: n.role === '1',
      tech: n.tech || '',
      pick: n.pick || '',
      lane: LANE_FOR_STRING[n.s] ?? 1
    };
    const prev = merged[merged.length - 1];
    if (prev && Math.abs(prev.beat - n.beat) < 0.03) {
      prev.notes.push(noteObj);
    } else {
      merged.push({ beat: n.beat, dur: n.dur, notes: [noteObj] });
    }
  }

  const chunkSize = merged.length <= 6 ? 3 : 4;
  const steps = [];
  const groups = [];
  for (let i = 0; i < merged.length; i += chunkSize) {
    const gIdx = groups.length;
    const slice = merged.slice(i, i + chunkSize);
    const stepIndices = [];
    slice.forEach((ev, localIdx) => {
      const idx = steps.length;
      stepIndices.push(idx);
      steps.push({
        idx,
        groupIdx: gIdx,
        beat: ev.beat,
        dur: ev.dur,
        lane: ev.notes[0].lane,
        chord,
        chordSymbol: chordName,
        notes: ev.notes,
        primary: ev.notes.find(n => n.isRoot) || ev.notes[0],
        beatLabel: `Beat ${(ev.beat + 1).toFixed(ev.beat % 1 === 0 ? 0 : 1)}`,
        tech: ev.notes.map(n => n.tech).filter(Boolean).join(' · ')
      });
    });
    groups.push({
      id: `phrase-${gIdx + 1}`,
      index: gIdx,
      lane: slice[0].notes[0].lane,
      label: `Phrase ${gIdx + 1}`,
      shortLabel: `Part ${gIdx + 1} (Notes ${i + 1}–${i + slice.length})`,
      chord,
      bracketText: `Part ${gIdx + 1}`,
      stepIndices
    });
  }

  return finalizeSequence({
    kind: 'lick',
    title: lick.title,
    caption: 'Tap any note on the TAB or use ← / → arrow keys to walk the phrase note by note.',
    root: chord.r,
    quality: chord.q,
    chord,
    steps,
    groups,
    extraDots: []
  });
}

/**
 * Turns a Song section (up to 4 bars at a time) into an interactive Follow-Along SVG TAB + Zoomed Lane Fretboard sequence.
 */
export function buildSongSectionSequence(song, startBar = 0, endBar = 3) {
  if (!song || !song.bars?.length) return null;
  const clampedStart = Math.max(0, startBar);
  const clampedEnd = Math.min(song.bars.length - 1, Math.min(endBar, clampedStart + 3));
  const slice = song.bars.slice(clampedStart, clampedEnd + 1);

  const steps = [];
  const groups = [];

  slice.forEach((bar, localBarIdx) => {
    const absBarIdx = clampedStart + localBarIdx;
    const chord = bar.chord || { r: 0, q: 'maj', symbol: 'C' };
    const chordName = chord.symbol || formatChordName(chord);
    const events = bar.events || [];
    const stepIndices = [];

    events.forEach((ev, evIdx) => {
      const idx = steps.length;
      const evNotes = (ev.notes || []).map(n => {
        const midi = n.midi ?? (STRING_MIDI[n.s] + n.f);
        const pc = ((midi % 12) + 12) % 12;
        const intv = (pc - chord.r + 12) % 12;
        const q = QUALITIES[chord.q] || QUALITIES.maj;
        const role = q.names?.[intv] || '·';
        return {
          s: n.s,
          f: n.f,
          midi,
          noteName: NOTES[pc],
          role,
          isRoot: intv === 0,
          tech: n.tech || '',
          lane: LANE_FOR_STRING[n.s] ?? 1
        };
      });
      if (!evNotes.length) return;
      stepIndices.push(idx);
      steps.push({
        idx,
        groupIdx: localBarIdx,
        barIdx: absBarIdx,
        barNum: bar.barNum,
        evIdx,
        beat: ev.beat,
        lane: evNotes[0].lane,
        chord,
        chordSymbol: chordName,
        notes: evNotes,
        primary: evNotes.find(n => n.isRoot) || evNotes[0],
        beatLabel: `Bar ${bar.barNum} · Beat ${(ev.beat + 1).toFixed(ev.beat % 1 === 0 ? 0 : 1)}`,
        tech: evNotes.map(n => n.tech).filter(Boolean).join(' · ')
      });
    });

    groups.push({
      id: `song-bar-${bar.barNum}`,
      index: localBarIdx,
      barIdx: absBarIdx,
      barNum: bar.barNum,
      lane: stepIndices.length ? steps[stepIndices[0]].lane : 1,
      label: `Bar ${bar.barNum} · ${chordName}`,
      shortLabel: `Bar ${bar.barNum} · ${chordName}`,
      chord,
      bracketText: `Bar ${bar.barNum} · ${chordName}`,
      stepIndices
    });
  });

  const firstChord = slice[0]?.chord || { r: 0, q: 'maj' };
  return finalizeSequence({
    kind: 'song',
    title: song.title,
    caption: `Bars ${clampedStart + 1}–${clampedEnd + 1}. Shaded bands mark each bar — tap any note on the TAB to hear & spotlight it.`,
    root: firstChord.r,
    quality: firstChord.q,
    chord: firstChord,
    steps,
    groups,
    extraDots: []
  });
}

function finalizeSequence(seq) {
  const allFrets = seq.steps.flatMap(st => st.notes.map(n => n.f));
  const nonZero = allFrets.filter(f => f > 0);
  const rawMin = allFrets.length ? Math.min(...allFrets) : 1;
  const rawMax = allFrets.length ? Math.max(...allFrets) : 8;
  const hasOpen = allFrets.includes(0);

  let minFret = hasOpen ? 0 : Math.max(1, (nonZero.length ? Math.min(...nonZero) : 1) - 1);
  let maxFret = Math.max(minFret + 9, rawMax + 1);
  if (maxFret > 17) {
    maxFret = 17;
    minFret = Math.max(0, Math.min(minFret, maxFret - 9));
  }
  if (maxFret - minFret > 11) {
    maxFret = Math.min(17, minFret + 11);
  }

  return {
    ...seq,
    minFret,
    maxFret
  };
}

/**
 * Renders crisp, publication-grade Interactive SVG 6-String TAB with shaded group bands,
 * rhythm stems/brackets, and tappable fret numbers.
 */
export function renderInteractiveSvgTab(seq, activeStepIdx = -1) {
  if (!seq || !seq.steps?.length) {
    return '<div class="fa-empty-tab">No TAB notes for this track — use the chord chart and fretboard below.</div>';
  }

  const steps = seq.steps;
  const leftPad = 56;
  const rightPad = 24;
  const colW = Math.max(40, Math.min(62, Math.floor(820 / Math.max(8, steps.length))));
  const width = Math.max(640, leftPad + steps.length * colW + rightPad);
  const topPad = 28;
  const lineGap = 18;
  const bottomY = topPad + 5 * lineGap;
  const height = bottomY + 42;

  const stringY = s => topPad + s * lineGap;
  const stepX = idx => leftPad + idx * colW + colW / 2;

  // 1. Shaded group bands (alternating subtle mint-teal bands + active group accent)
  const activeGroupIdx = activeStepIdx >= 0 && steps[activeStepIdx] ? steps[activeStepIdx].groupIdx : -1;
  const bandsSvg = (seq.groups || [])
    .map((g, gIdx) => {
      if (!g.stepIndices.length) return '';
      const x1 = leftPad + g.stepIndices[0] * colW + 2;
      const x2 = leftPad + (g.stepIndices[g.stepIndices.length - 1] + 1) * colW - 2;
      const bandW = Math.max(24, x2 - x1);
      const isActiveGroup = gIdx === activeGroupIdx;
      const isShaded = gIdx % 2 === 1;
      const fill = isActiveGroup
        ? 'rgba(15, 118, 110, 0.14)'
        : isShaded
        ? 'rgba(15, 118, 110, 0.08)'
        : 'transparent';

      // Rhythm bracket under the group
      const bx1 = stepX(g.stepIndices[0]);
      const bx2 = stepX(g.stepIndices[g.stepIndices.length - 1]);
      const bracketY = bottomY + 24;
      const stems = g.stepIndices
        .map(si => `<line x1="${stepX(si)}" y1="${bottomY + 8}" x2="${stepX(si)}" y2="${bracketY}" stroke="${isActiveGroup ? '#0f766e' : '#33413c'}" stroke-width="1.6"/>`)
        .join('');

      return `
        <g class="fa-tab-group ${isActiveGroup ? 'is-active' : ''}" data-fa-group="${gIdx}">
          <rect x="${x1}" y="${topPad - 10}" width="${bandW}" height="${5 * lineGap + 20}" rx="4" fill="${fill}"/>
          <text x="${(x1 + x2) / 2}" y="${topPad - 14}" text-anchor="middle" font-size="11" font-weight="700" fill="${isActiveGroup ? '#0f766e' : '#556560'}">${escapeHtml(g.label)}</text>
          ${stems}
          ${g.stepIndices.length > 1 ? `<line x1="${bx1}" y1="${bracketY}" x2="${bx2}" y2="${bracketY}" stroke="${isActiveGroup ? '#0f766e' : '#33413c'}" stroke-width="2.4"/>` : ''}
          <text x="${(bx1 + bx2) / 2}" y="${bracketY + 14}" text-anchor="middle" font-size="11" font-weight="600" fill="${isActiveGroup ? '#0f766e' : '#556560'}">${escapeHtml(g.bracketText || '')}</text>
        </g>
      `;
    })
    .join('');

  // 2. Six crisp horizontal TAB staff lines + T-A-B header
  const staffLines = Array.from({ length: 6 }, (_, s) =>
    `<line x1="16" y1="${stringY(s)}" x2="${width - 12}" y2="${stringY(s)}" stroke="#cbd5d1" stroke-width="1.25"/>`
  ).join('');
  const endBars = `
    <line x1="16" y1="${topPad}" x2="16" y2="${bottomY}" stroke="#94a39e" stroke-width="1.8"/>
    <line x1="${width - 12}" y1="${topPad}" x2="${width - 12}" y2="${bottomY}" stroke="#94a39e" stroke-width="1.8"/>
  `;
  const tabHeader = `
    <text x="32" y="${topPad + 24}" text-anchor="middle" font-size="13" font-weight="700" fill="#475852" font-family="var(--font-mono)">T</text>
    <text x="32" y="${topPad + 49}" text-anchor="middle" font-size="13" font-weight="700" fill="#475852" font-family="var(--font-mono)">A</text>
    <text x="32" y="${topPad + 74}" text-anchor="middle" font-size="13" font-weight="700" fill="#475852" font-family="var(--font-mono)">B</text>
  `;

  // 3. Tappable fret numbers
  const notesSvg = steps
    .map(st => {
      const cx = stepX(st.idx);
      const isPlaying = st.idx === activeStepIdx;
      const pills = st.notes
        .map(n => {
          const cy = stringY(n.s);
          const fText = String(n.f);
          const pillW = fText.length > 1 ? 24 : 18;
          return `
            <rect x="${cx - pillW / 2}" y="${cy - 9}" width="${pillW}" height="18" rx="9"
              fill="${isPlaying ? '#e59a28' : n.isRoot ? '#e6f4f1' : '#ffffff'}"
              stroke="${isPlaying ? '#b4690e' : n.isRoot ? '#0f766e' : 'none'}"
              stroke-width="${isPlaying ? 1.8 : n.isRoot ? 1.2 : 0}"/>
            <text x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-size="13" font-weight="700"
              font-family="var(--font-mono)" fill="${isPlaying ? '#1b1409' : n.isRoot ? '#0b5c55' : '#18221f'}">${fText}</text>
          `;
        })
        .join('');

      return `
        <g class="fa-tab-step ${isPlaying ? 'is-playing' : ''}" data-fa-step="${st.idx}" role="button" tabindex="0"
          aria-label="${escapeHtml(`${st.beatLabel}: ${st.notes.map(n => `${STRING_NAMES[n.s]} fret ${n.f} (${n.noteName})`).join(', ')}`)}">
          <rect x="${cx - colW / 2 + 2}" y="${topPad - 8}" width="${colW - 4}" height="${5 * lineGap + 16}" fill="transparent"/>
          ${pills}
        </g>
      `;
    })
    .join('');

  return `
    <div class="fa-tab-scroll">
      <svg class="fa-tab-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="group" aria-label="Interactive guitar tablature">
        ${bandsSvg}
        ${staffLines}
        ${endBars}
        ${tabHeader}
        ${notesSvg}
      </svg>
    </div>
  `;
}

/**
 * Renders the Zoomed 3-Lane Interactive SVG Fretboard ("FRETBOARD · FRETS X–Y")
 * with color-coded horizontal string lanes (Lane 1 E-A, Lane 2 D-G, Fast lane B-e)
 * and clean 3-state circular dots (Root = teal, Playing now = amber, Rest = white).
 */
export function renderZoomedLaneFretboard(seq, activeStepIdx = -1) {
  if (!seq) return '';
  const minF = seq.minFret ?? 0;
  const maxF = seq.maxFret ?? 10;
  const hasOpenCol = minF === 0;
  const firstFretted = hasOpenCol ? 1 : minF;
  const fretCount = Math.max(6, maxF - firstFretted + 1);

  const leftPad = hasOpenCol ? 60 : 38;
  const rightPad = 20;
  const topPad = 14;
  const stringGap = 32;
  const neckH = 5 * stringGap + 24;
  const fretW = 54;
  const width = leftPad + fretCount * fretW + rightPad;
  const height = topPad + neckH + 28;

  const stringY = s => topPad + 12 + s * stringGap;
  const fretX = f => (f === 0 ? leftPad - 20 : leftPad + (f - firstFretted + 0.5) * fretW);

  // 3 colored horizontal string-pair lanes matching Everglades Rhythm layout:
  // Fast lane (strings 0=1e, 1=2B), Lane 2 (strings 2=3G, 3=4D), Lane 1 (strings 4=5A, 5=6E)
  const laneRects = `
    <rect x="${leftPad}" y="${topPad}" width="${fretCount * fretW}" height="${stringGap * 2 + 2}" fill="#653b34"/>
    <rect x="${leftPad}" y="${topPad + stringGap * 2 + 2}" width="${fretCount * fretW}" height="${stringGap * 2}" fill="#3d4364"/>
    <rect x="${leftPad}" y="${topPad + stringGap * 4 + 2}" width="${fretCount * fretW}" height="${stringGap * 1.7}" fill="#2b4b45"/>
  `;

  // Fret wires & fret numbers
  const fretWires = Array.from({ length: fretCount + 1 }, (_, i) => {
    const x = leftPad + i * fretW;
    const isNut = hasOpenCol && i === 0;
    return `<line x1="${x}" y1="${topPad}" x2="${x}" y2="${topPad + neckH}" stroke="${isNut ? '#f4eee4' : 'rgba(255,255,255,0.28)'}" stroke-width="${isNut ? 5 : 1.4}"/>`;
  }).join('');

  const inlayFrets = new Set([3, 5, 7, 9, 12, 15, 17]);
  const fretLabelsAndInlays = Array.from({ length: fretCount }, (_, i) => {
    const f = firstFretted + i;
    const cx = leftPad + (i + 0.5) * fretW;
    const inlay = inlayFrets.has(f)
      ? f === 12
        ? `<circle cx="${cx}" cy="${stringY(1.5)}" r="4.5" fill="rgba(255,255,255,0.16)"/><circle cx="${cx}" cy="${stringY(3.5)}" r="4.5" fill="rgba(255,255,255,0.16)"/>`
        : `<circle cx="${cx}" cy="${stringY(2.5)}" r="4.5" fill="rgba(255,255,255,0.16)"/>`
      : '';
    return `
      ${inlay}
      <text x="${cx}" y="${topPad + neckH + 18}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#5b6863" font-family="var(--font-mono)">${f}</text>
    `;
  }).join('');

  const openLabel = hasOpenCol
    ? `<text x="${leftPad - 20}" y="${topPad + neckH + 18}" text-anchor="middle" font-size="11" font-weight="600" fill="#5b6863" font-family="var(--font-mono)">0</text>`
    : '';

  // 6 strings + left string letters (e, B, G, D, A, E)
  const stringShort = ['e', 'B', 'G', 'D', 'A', 'E'];
  const stringsSvg = Array.from({ length: 6 }, (_, s) => {
    const y = stringY(s);
    return `
      <line x1="${leftPad}" y1="${y}" x2="${leftPad + fretCount * fretW}" y2="${y}" stroke="rgba(255,255,255,0.42)" stroke-width="${1.1 + s * 0.28}"/>
      <text x="16" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#4f5d58" font-family="var(--font-mono)">${stringShort[s]}</text>
    `;
  }).join('');

  // Collect all unique notes in the active group (or whole sequence) + active playing notes
  const activeStep = activeStepIdx >= 0 ? seq.steps[activeStepIdx] : null;
  const activeCoordKeys = new Set((activeStep?.notes || []).map(n => `${n.s}:${n.f}`));
  const activeGroupIdx = activeStep ? activeStep.groupIdx : 0;

  // Map every note in sequence by (s:f), preferring active group membership
  const dotMap = new Map();
  for (const st of seq.steps) {
    const inActiveGroup = seq.kind === 'lanes' || seq.kind === 'lick' || st.groupIdx === activeGroupIdx;
    for (const n of st.notes) {
      const key = `${n.s}:${n.f}`;
      const existing = dotMap.get(key);
      if (!existing || (inActiveGroup && !existing.inActiveGroup)) {
        dotMap.set(key, { ...n, inActiveGroup, stepIdx: st.idx });
      }
    }
  }

  const dotsSvg = [...dotMap.values()]
    .map(d => {
      if (d.f < minF || d.f > maxF) return '';
      const cx = fretX(d.f);
      const cy = stringY(d.s);
      const isPlaying = activeCoordKeys.has(`${d.s}:${d.f}`);

      if (!d.inActiveGroup && !isPlaying) {
        // Subtle ghost dot for neighboring bar shapes
        return `<circle cx="${cx}" cy="${cy}" r="6" fill="rgba(255,255,255,0.32)" class="fa-ghost-dot" data-fa-step="${d.stepIdx}"/>`;
      }

      const fill = isPlaying ? '#e59a28' : d.isRoot ? '#0f766e' : '#ffffff';
      const stroke = isPlaying ? '#fff3d6' : d.isRoot ? '#d2f4ee' : '#26332f';
      const textFill = isPlaying ? '#1b1409' : d.isRoot ? '#ffffff' : '#182420';

      return `
        <g class="fa-neck-dot ${isPlaying ? 'is-playing' : ''}" data-fa-step="${d.stepIdx}" role="button" tabindex="0"
          aria-label="${escapeHtml(`${STRING_NAMES[d.s]} fret ${d.f}, ${d.noteName} (${d.role})`)}">
          ${isPlaying ? `<circle cx="${cx}" cy="${cy}" r="16.5" fill="none" stroke="#f7c86a" stroke-width="2.4" opacity="0.9"/>` : ''}
          <circle cx="${cx}" cy="${cy}" r="12.5" fill="${fill}" stroke="${stroke}" stroke-width="${isPlaying ? 2 : 1.5}"/>
          <text x="${cx}" y="${cy + 4.2}" text-anchor="middle" font-size="11.5" font-weight="700" font-family="var(--font-sans)" fill="${textFill}">${escapeHtml(d.noteName)}</text>
        </g>
      `;
    })
    .join('');

  const rootName = NOTES[seq.root ?? 0];
  return `
    <div class="fa-board-card">
      <div class="fa-card-kicker">FRETBOARD · FRETS ${minF}–${maxF}</div>
      <div class="fa-board-wrap">
        <svg class="fa-board-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Zoomed 3-lane fretboard frets ${minF} to ${maxF}">
          ${laneRects}
          ${fretWires}
          ${stringsSvg}
          ${openLabel}
          ${fretLabelsAndInlays}
          ${dotsSvg}
        </svg>
      </div>
      <div class="fa-board-legend">
        <span><i class="fa-dot root"></i>Root (${rootName})</span>
        <span><i class="fa-dot playing"></i>Playing now</span>
        <span><i class="fa-dot tone"></i>Chord / arpeggio</span>
        <span><i class="fa-dot lane1"></i>Lane 1 (E A)</span>
        <span><i class="fa-dot lane2"></i>Lane 2 (D G)</span>
        <span><i class="fa-dot lane3"></i>Fast lane (B e)</span>
      </div>
    </div>
  `;
}

/**
 * Renders the right-hand "NOW PLAYING" + "HEAR IT LANE BY LANE / BAR BY BAR" + Keyboard Stepper card.
 */
export function renderNowPlayingCard(seq, activeStepIdx = -1, extraCueHtml = '') {
  if (!seq) return '';
  const step = activeStepIdx >= 0 ? seq.steps[activeStepIdx] : null;
  const heading = step
    ? step.isChordStrum
      ? `${step.chordSymbol} Grip`
      : `${step.primary.noteName} · ${STRING_NAMES[step.primary.s]} fret ${step.primary.f}`
    : 'Press play';
  const sub = step
    ? `${step.beatLabel} · Role: ${step.primary.role}${step.tech ? ` · ${step.tech}` : ''}`
    : 'or tap a note on the tab';

  const groupHeading =
    seq.kind === 'lanes'
      ? 'HEAR IT LANE BY LANE'
      : seq.kind === 'lick'
      ? 'HEAR IT PHRASE BY PHRASE'
      : 'HEAR IT BAR BY BAR';

  const activeGroupIdx = step ? step.groupIdx : -1;

  return `
    <div class="fa-now-card">
      <div class="fa-card-kicker">NOW PLAYING</div>
      <div class="fa-now-headline" id="faNowHeadline">${escapeHtml(heading)}</div>
      <div class="fa-now-sub" id="faNowSub">${escapeHtml(sub)}</div>

      ${extraCueHtml ? `<div class="fa-now-cue">${extraCueHtml}</div>` : ''}

      <div class="fa-card-kicker" style="margin-top:14px;">${groupHeading}</div>
      <div class="fa-chunk-grid">
        ${(seq.groups || [])
          .map(
            g => `<button type="button" class="fa-chunk-btn ${g.index === activeGroupIdx ? 'is-active' : ''}" data-fa-play-group="${g.index}">
              ${escapeHtml(g.shortLabel)}
            </button>`
          )
          .join('')}
      </div>

      <div class="fa-key-hints">
        <span><kbd>Space</kbd> play/stop</span>
        <span><kbd>←</kbd> <kbd>→</kbd> step through notes</span>
      </div>
    </div>
  `;
}
