// @ts-check
import { STRING_MIDI, computeVoiceLeadingChain } from '../theory/fretboardSolver.js';
import { parseChordSymbol, inferChordFromMidiNotes } from './chordParser.js';
import { analyzeProgression } from '../theory/harmonyDecoder.js';
import { parseYouTubeUrl } from '../studio/youtubeBacking.js';

export const ADAPTED_SONGS_KEY = 'gms.adaptedSongs.v1';

const CHORD_TOKEN_RE = /^[A-G][#b♯♭]?(?:maj|min|dim|aug|sus|add|m|M|°|ø|Δ)?(?:2|4|5|6|7|9|11|13)?(?:[#b](?:5|9|11|13))?(?:\/[A-G][#b♯♭]?)?$/;

export const ADAPT_STARTER_EXAMPLES = [
  {
    id: 'ug-sheet',
    label: 'Ultimate Guitar Sheet (Lyrics + Chords)',
    title: 'Wish-Style Acoustic Anthem',
    artist: 'Adapted Chord Sheet',
    bpm: 84,
    rawText: `[Verse]
Em7            G
So, so you think you can tell
Em7            G
Heaven from hell, blue skies from pain
Em7            A7
Can you tell a green field from a cold steel rail

[Chorus]
C              D
How I wish, how I wish you were here
Am             G
Just two lost souls swimming in a fish bowl`
  },
  {
    id: 'mixo-jam',
    label: 'Mixolydian Jam Chart',
    title: 'Scarlet-Style Jam in B',
    artist: 'Adapted Jam Chart',
    bpm: 96,
    rawText: `[Verse]
B | E | B | E
A | E | B | B

[Chorus]
E | B | A | E
B | A | E | B`
  },
  {
    id: 'ascii-tab',
    label: '6-String ASCII TAB Riff',
    title: 'Adapted Blues Turnaround Riff',
    artist: 'Adapted ASCII TAB',
    bpm: 82,
    rawText: `e|---------5-------5-------5-------7---|
B|-----5-------8-------5-------7-------|
G|-5h6---------------------6-----------|
D|---------------------------------7---|
A|-------------------------------------|
E|-------------------------------------|`
  }
];

/**
 * Checks whether a single line of pasted text is a chord line (vs English lyrics).
 * Prevents lyrics like "I am a friend" from falsely parsing as chords.
 * @param {string} line
 */
function extractChordsFromLine(line) {
  const cleaned = line.replace(/[|:,()\[\]]+/g, ' ').trim();
  if (!cleaned) return [];
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];

  let validCount = 0;
  const parsed = [];
  for (const tok of tokens) {
    if (CHORD_TOKEN_RE.test(tok)) {
      const ch = parseChordSymbol(tok);
      if (ch) {
        validCount++;
        parsed.push(ch);
      }
    }
  }

  // Must be overwhelmingly chord tokens (prevents lyric lines containing "A" or "Am" from matching)
  const ratio = validCount / tokens.length;
  if (validCount === 0) return [];
  if (tokens.length === 1) {
    // A single bare "A" could be a lyric, allow it only if line is short or has chord formatting
    return parsed;
  }
  if (ratio >= 0.72) return parsed;
  return [];
}

/**
 * Parses 6-string ASCII Guitar TAB blocks (e|...| B|...| G|...| D|...| A|...| E|...|)
 * into timed bars with inferred chords!
 * @param {string} rawText
 */
export function parseAsciiTabBlock(rawText) {
  const lines = String(rawText || '').split(/\r?\n/);
  const tabRows = [];

  for (const line of lines) {
    const m = line.match(/^\s*([eEbBgGdDaA1-6])\s*\|([0-9hHpPbBsS/\\~xX\-| ]+)\|?\s*$/);
    if (m) {
      tabRows.push(m[2]);
    }
  }

  if (tabRows.length < 6) return null;

  // Group into blocks of 6 strings (high e -> low E)
  const allColumns = [];
  for (let blk = 0; blk + 5 < tabRows.length; blk += 6) {
    const six = tabRows.slice(blk, blk + 6);
    const maxLen = Math.max(...six.map(r => r.length));
    let col = 0;
    while (col < maxLen) {
      // Check if any string has a digit starting at `col`
      const notes = [];
      let advance = 1;
      for (let s = 0; s < 6; s++) {
        const ch = six[s][col] || '-';
        if (/\d/.test(ch)) {
          const prev = col > 0 ? six[s][col - 1] : '-';
          if (/\d/.test(prev)) continue; // already consumed as second digit
          const next = six[s][col + 1] || '-';
          const fretStr = /\d/.test(next) ? ch + next : ch;
          if (fretStr.length === 2) advance = 2;
          const f = Math.min(15, parseInt(fretStr, 10));
          notes.push({
            s,
            f,
            midi: STRING_MIDI[s] + f,
            tech: ''
          });
        }
      }
      if (notes.length) {
        allColumns.push(notes);
      }
      col += advance;
    }
  }

  if (!allColumns.length) return null;

  // Chunk parsed note columns into clean 4-beat bars (4 or 6 events per bar)
  const perBar = allColumns.length <= 8 ? 4 : 6;
  const bars = [];
  for (let i = 0; i < allColumns.length; i += perBar) {
    const slice = allColumns.slice(i, i + perBar);
    const midis = slice.flatMap(ev => ev.map(n => n.midi));
    const inferred = inferChordFromMidiNotes(midis);
    const chord = inferred || { r: 9, q: 'maj', symbol: 'A', displayName: 'A' };
    const beatStep = 4 / slice.length;
    bars.push({
      barNum: bars.length + 1,
      chord: {
        r: chord.r,
        q: chord.q,
        symbol: chord.symbol || chord.displayName,
        displayName: chord.displayName || chord.symbol
      },
      events: slice.map((notes, idx) => ({
        beat: Number((idx * beatStep).toFixed(2)),
        dur: Number(Math.max(0.4, beatStep).toFixed(2)),
        notes
      }))
    });
  }

  return bars;
}

/**
 * Parses Ultimate Guitar-style chord-over-lyrics sheets OR plain chord charts into named sections.
 * @param {string} rawText
 */
export function parseChordSheetSections(rawText) {
  const lines = String(rawText || '').split(/\r?\n/);
  const sections = [];
  let current = { name: 'Main Progression', chords: [] };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Detect section headers like [Verse 1], [Chorus], Verse:, Bridge:
    const headerMatch = trimmed.match(/^\[([^\]]+)\]$/) || trimmed.match(/^(Intro|Verse|Chorus|Bridge|Pre-Chorus|Outro|Solo|Turnaround)(?:\s*\d*)?:?$/i);
    if (headerMatch) {
      if (current.chords.length) sections.push(current);
      current = { name: headerMatch[1].trim(), chords: [] };
      continue;
    }

    const lineChords = extractChordsFromLine(trimmed);
    if (lineChords.length) {
      current.chords.push(...lineChords);
    }
  }
  if (current.chords.length) sections.push(current);

  return sections;
}

/**
 * Converts ANY pasted chord sheet, Ultimate Guitar lyrics+chords, or 6-string ASCII TAB
 * into a complete interactive Song Lesson with:
 * - Auto-detected Key/Mode & Roman Numeral Decoder analysis
 * - Ergonomic 4D–3G–2B 3-string triad voice-leading TAB
 * - Playable 4-bar sections + optional attached YouTube backing track
 */
export function adaptSongToLesson({
  title = '',
  artist = '',
  rawText = '',
  bpm = 86,
  youtubeUrl = '',
  anchorFret = 5
}) {
  const trimmedText = String(rawText || '').trim();
  if (!trimmedText) {
    return { error: 'Paste a chord progression, Ultimate Guitar chord sheet, or 6-string ASCII TAB first.' };
  }

  const safeBpm = Math.max(48, Math.min(160, Math.round(Number(bpm) || 86)));
  const ytParsed = youtubeUrl ? parseYouTubeUrl(youtubeUrl) : null;

  // 1. Try 6-string ASCII TAB first
  const tabBars = parseAsciiTabBlock(trimmedText);
  if (tabBars && tabBars.length) {
    const chords = tabBars.map(b => b.chord);
    const analysis = analyzeProgression(chords);
    const sections = [];
    for (let s = 0; s < tabBars.length; s += 4) {
      const end = Math.min(tabBars.length - 1, s + 3);
      sections.push({
        id: `sec-tab-${s}`,
        name: tabBars.length <= 4 ? 'Adapted Riff TAB' : `Bars ${s + 1}–${end + 1}`,
        startBar: s,
        endBar: end,
        xrayNote: analysis.insight
      });
    }
    const song = {
      id: `adapted-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'tab',
      adapted: true,
      lane: analysis.mode === 'mixolydian' ? 'jam' : analysis.mode === 'minor' ? 'soul' : 'acoustic',
      level: 'Adapted Lesson',
      unlocks: `${analysis.keyLabel} · ${analysis.romanNumerals.slice(0, 4).map(r => r.numeral).join(' – ')}`,
      pairedLick: { style: analysis.mode === 'minor' ? 'farran' : 'garcia', idx: 0 },
      title: (title || 'My Adapted TAB Lesson').trim(),
      artistStyle: (artist || 'Adapted from ASCII TAB').trim(),
      keyLabel: `${analysis.keyLabel} (${chords.slice(0, 4).map(c => c.symbol).join(' → ')})`,
      bpm: safeBpm,
      beatsPerBar: 4,
      groovePattern: 'neosoul',
      anchorFret,
      cagedHint: `Auto-Decoded ${analysis.keyLabel} · Click Decoder to view full chord family`,
      sparkToneTip: 'Spark 2 Tip: Clean amp tone to hear every chord-tone resolution clearly.',
      xrayOverview: analysis.insight,
      curatedYouTube: ytParsed
        ? { videoId: ytParsed.videoId, title: `${title || 'Adapted Track'} (YouTube)`, channel: 'Your Attached Track' }
        : null,
      sections,
      bars: tabBars
    };
    return { song, analysis };
  }

  // 2. Parse Chord Sheet / Ultimate Guitar lyrics+chords
  const parsedSections = parseChordSheetSections(trimmedText);
  const allChords = parsedSections.flatMap(sec => sec.chords);
  if (!allChords.length) {
    return {
      error: 'No valid chord symbols or 6-string TAB found. Try chords like "G | D | Em | C" or paste an Ultimate Guitar sheet.'
    };
  }

  // Cap at 16 bars for clean lap-readable practice
  const cappedChords = allChords.slice(0, 16);
  const analysis = analyzeProgression(cappedChords);
  const voiceChain = computeVoiceLeadingChain(
    cappedChords.map(c => ({ r: c.r, q: c.q })),
    [1, 2, 3],
    anchorFret
  );

  // Build musical triad arpeggio + strum events per bar using ergonomic 4D-3G-2B voice leading!
  const bars = cappedChords.map((ch, idx) => {
    const voicing = voiceChain[idx];
    const ordered = voicing?.notes?.length
      ? [...voicing.notes].sort((a, b) => b.s - a.s)
      : [
          { s: 3, f: 5, role: '1', midi: STRING_MIDI[3] + 5 },
          { s: 2, f: 4, role: '3', midi: STRING_MIDI[2] + 4 },
          { s: 1, f: 3, role: '5', midi: STRING_MIDI[1] + 3 }
        ];

    const chordNotes = ordered.map(n => ({
      s: n.s,
      f: n.f,
      midi: n.midi ?? STRING_MIDI[n.s] + n.f,
      tech: ''
    }));
    const n0 = chordNotes[0];
    const n1 = chordNotes[1] || n0;
    const n2 = chordNotes[2] || n1;

    return {
      barNum: idx + 1,
      chord: {
        r: ch.r,
        q: ch.q,
        symbol: ch.symbol,
        displayName: ch.displayName || ch.symbol
      },
      events: [
        { beat: 0, dur: 1.0, notes: chordNotes },
        { beat: 1, dur: 0.5, notes: [{ ...n0, tech: ordered[0]?.role || '' }] },
        { beat: 1.5, dur: 0.5, notes: [{ ...n1, tech: ordered[1]?.role || '' }] },
        { beat: 2, dur: 0.5, notes: [{ ...n2, tech: ordered[2]?.role || '' }] },
        { beat: 2.5, dur: 0.5, notes: [{ ...n1 }] },
        { beat: 3, dur: 1.0, notes: chordNotes }
      ]
    };
  });

  // Preserve parsed section boundaries (clamped to 4-bar Follow-Along slices if a section is huge)
  const sections = [];
  let cursor = 0;
  for (const sec of parsedSections) {
    if (cursor >= bars.length) break;
    const len = Math.min(sec.chords.length, bars.length - cursor);
    if (len <= 0) continue;
    for (let offset = 0; offset < len; offset += 4) {
      const startBar = cursor + offset;
      const endBar = Math.min(cursor + len - 1, startBar + 3);
      const partLabel = len > 4 ? `${sec.name} (${Math.floor(offset / 4) + 1})` : sec.name;
      const secRomans = analysis.romanNumerals
        .slice(startBar, endBar + 1)
        .map(r => `${r.numeral} (${r.symbol})`)
        .join(' → ');
      sections.push({
        id: `sec-adapt-${sections.length}`,
        name: partLabel,
        startBar,
        endBar,
        xrayNote: `Harmony: ${secRomans}. ${analysis.insight}`
      });
    }
    cursor += len;
  }

  const romanSummary = analysis.romanNumerals
    .slice(0, 4)
    .map(r => r.numeral)
    .join(' – ');

  const song = {
    id: `adapted-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind: 'tab',
    adapted: true,
    lane: analysis.mode === 'mixolydian' ? 'jam' : analysis.mode === 'minor' ? 'soul' : 'acoustic',
    level: 'Adapted Lesson',
    unlocks: `${analysis.keyLabel} (${romanSummary}) · 1-zone 3-string triad voice leading`,
    pairedLick: {
      style: analysis.mode === 'mixolydian' ? 'garcia' : analysis.mode === 'minor' ? 'farran' : 'blues',
      idx: 0
    },
    title: (title || `${analysis.keyLabel} Song Study`).trim(),
    artistStyle: (artist || 'Adapted from Chord Sheet').trim(),
    keyLabel: `${analysis.keyLabel} (${cappedChords.slice(0, 4).map(c => c.symbol).join(' → ')})`,
    bpm: safeBpm,
    beatsPerBar: 4,
    groovePattern: analysis.mode === 'minor' ? 'ambient' : 'neosoul',
    anchorFret,
    cagedHint: `Auto-Decoded ${analysis.keyLabel} · ${romanSummary} on 4D–3G–2B`,
    sparkToneTip: 'Spark 2 Tip: Clean Fender/Acoustic amp so you hear each triad inversion clearly.',
    xrayOverview: analysis.insight,
    curatedYouTube: ytParsed
      ? { videoId: ytParsed.videoId, title: `${title || 'Adapted Track'} (YouTube)`, channel: 'Your Attached Track' }
      : null,
    sections,
    bars
  };

  return { song, analysis };
}

export function loadAdaptedSongs() {
  try {
    const raw = localStorage.getItem(ADAPTED_SONGS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(s => s && s.id && Array.isArray(s.bars) && s.bars.length) : [];
  } catch {
    return [];
  }
}

export function saveAdaptedSong(song) {
  if (!song?.id) return;
  try {
    const list = loadAdaptedSongs().filter(s => s.id !== song.id);
    list.unshift(song);
    localStorage.setItem(ADAPTED_SONGS_KEY, JSON.stringify(list.slice(0, 24)));
  } catch {}
}

export function deleteAdaptedSong(songId) {
  if (!songId) return;
  try {
    const list = loadAdaptedSongs().filter(s => s.id !== songId);
    localStorage.setItem(ADAPTED_SONGS_KEY, JSON.stringify(list));
  } catch {}
}
