// @ts-check
import {
  NOTES,
  QUALITIES,
  STRING_MIDI,
  STRING_NAMES
} from '../theory/fretboardSolver.js';

const LANE_FOR_STRING = [2, 2, 1, 1, 0, 0]; // 0=1e,1=2B -> Fast lane(2); 2=3G,3=4D -> Lane 2(1); 4=5A,5=6E -> Lane 1(0)

// Full-neck SVG world coordinates (frets 0..16) so Zoomed <-> Full Neck animates smoothly via viewBox!
const BOARD_LEFT_PAD = 42;
const BOARD_FRET_W = 54;
const BOARD_MAX_FRET = 16;
const BOARD_TOP_PAD = 14;
const BOARD_STRING_GAP = 32;
const BOARD_NECK_H = 5 * BOARD_STRING_GAP + 24;
const BOARD_WORLD_W = BOARD_LEFT_PAD + BOARD_MAX_FRET * BOARD_FRET_W + 18;
const BOARD_WORLD_H = BOARD_TOP_PAD + BOARD_NECK_H + 28;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function formatChordName(chord) {
  if (!chord) return 'C';
  return NOTES[chord.r] + (chord.q === 'maj' ? '' : QUALITIES[chord.q]?.label || '');
}

/**
 * Computes the exact SVG viewBox [x, y, w, h] for either a zoomed fret window [minF, maxF]
 * or the full neck (0..15), enabling buttery 60fps zoom/pan animation!
 */
export function computeFretboardViewBox(minFret, maxFret, fullNeck = false) {
  if (fullNeck) {
    return [0, 0, BOARD_WORLD_W, BOARD_WORLD_H];
  }
  const safeMin = Math.max(0, Math.min(10, Number(minFret) || 0));
  const safeMax = Math.max(safeMin + 6, Math.min(BOARD_MAX_FRET, Number(maxFret) || 10));
  const x = safeMin === 0 ? 0 : Math.max(0, BOARD_LEFT_PAD + (safeMin - 1) * BOARD_FRET_W - 10);
  const rightEdge = BOARD_LEFT_PAD + safeMax * BOARD_FRET_W + 12;
  const w = Math.max(BOARD_FRET_W * 7, Math.min(BOARD_WORLD_W - x, rightEdge - x));
  return [Math.round(x), 0, Math.round(w), BOARD_WORLD_H];
}

/**
 * Smoothly animates an SVG element's viewBox between two [x, y, w, h] boxes using cubic ease-out.
 * Returns a cancel function.
 */
export function animateFretboardViewBox(svgEl, targetBox, durationMs = 420) {
  if (
    !svgEl ||
    typeof svgEl.getAttribute !== 'function' ||
    typeof svgEl.setAttribute !== 'function' ||
    !Array.isArray(targetBox) ||
    targetBox.length !== 4
  ) {
    return () => {};
  }
  const raw = (svgEl.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
  const startBox = raw.length === 4 && raw.every(Number.isFinite) ? raw : targetBox;

  const unchanged = startBox.every((v, i) => Math.abs(v - targetBox[i]) < 0.5);
  if (unchanged || typeof requestAnimationFrame !== 'function') {
    svgEl.setAttribute('viewBox', targetBox.join(' '));
    return () => {};
  }

  let rafId = null;
  let cancelled = false;
  const startTime = performance.now();

  const tick = now => {
    if (cancelled) return;
    const t = Math.min(1, (now - startTime) / Math.max(60, durationMs));
    const ease = 1 - Math.pow(1 - t, 3);
    const curr = startBox.map((s, i) => (s + (targetBox[i] - s) * ease).toFixed(2));
    svgEl.setAttribute('viewBox', curr.join(' '));
    if (t < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      svgEl.setAttribute('viewBox', targetBox.join(' '));
    }
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelled = true;
    if (rafId !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
  };
}

/**
 * Glides the vertical SVG TAB playhead smoothly from fromX to toX over durationMs.
 * Returns a cancel function.
 */
export function animateTabPlayhead(container, fromX, toX, durationMs = 400) {
  if (!container || typeof container.querySelector !== 'function') return () => {};
  const line = container.querySelector('#faPlayheadLine');
  const cap = container.querySelector('#faPlayheadCap');
  if (!line || typeof line.setAttribute !== 'function') return () => {};

  if (typeof line.removeAttribute === 'function') line.removeAttribute('hidden');
  if (cap && typeof cap.removeAttribute === 'function') cap.removeAttribute('hidden');

  const setX = x => {
    const val = x.toFixed(2);
    line.setAttribute('x1', val);
    line.setAttribute('x2', val);
    if (cap && typeof cap.setAttribute === 'function') cap.setAttribute('cx', val);
  };

  if (durationMs <= 16 || Math.abs(toX - fromX) < 0.5 || typeof requestAnimationFrame !== 'function') {
    setX(toX);
    return () => {};
  }

  let rafId = null;
  let cancelled = false;
  const start = performance.now();

  const tick = now => {
    if (cancelled) return;
    const t = Math.min(1, (now - start) / durationMs);
    setX(fromX + (toX - fromX) * t);
    if (t < 1) rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelled = true;
    if (rafId !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
  };
}

/**
 * Updates the Follow-Along SVG TAB, Zoomed/Full 3-Lane Fretboard, and NOW PLAYING card
 * completely in-place (zero innerHTML teardown!) so CSS transitions & 60fps playhead stay silky smooth.
 */
export function syncFollowAlongInPlace(container, seq, activeStepIdx, opts = {}) {
  if (!container || !seq || typeof container.querySelectorAll !== 'function') {
    return { activeStepX: null, nextStepX: null };
  }
  const steps = seq.steps || [];
  const step = activeStepIdx >= 0 ? steps[activeStepIdx] : null;
  const activeGroupIdx = step ? step.groupIdx : -1;
  const activeCoords = new Set((step?.notes || []).map(n => `${n.s}:${n.f}`));
  const isFullNeck = Boolean(opts.fullNeck);

  // 1. Update TAB steps + group bands
  container.querySelectorAll('.fa-tab-group').forEach(gEl => {
    const gIdx = Number(gEl.dataset.faGroup);
    const active = gIdx === activeGroupIdx;
    gEl.classList.toggle('is-active', active);
    const rect = gEl.querySelector?.('rect');
    if (rect && typeof rect.setAttribute === 'function') {
      rect.setAttribute(
        'fill',
        active ? 'rgba(15, 118, 110, 0.16)' : gIdx % 2 === 1 ? 'rgba(15, 118, 110, 0.08)' : 'transparent'
      );
    }
  });

  let activeStepX = null;
  let nextStepX = null;
  container.querySelectorAll('.fa-tab-step').forEach(sEl => {
    const idx = Number(sEl.dataset.faStep);
    const isPlaying = idx === activeStepIdx;
    sEl.classList.toggle('is-playing', isPlaying);
    if (isPlaying) {
      activeStepX = Number(sEl.dataset.stepX);
      const nextEl = container.querySelector?.(`.fa-tab-step[data-fa-step="${idx + 1}"]`);
      const nextXVal = nextEl?.dataset?.stepX !== undefined ? Number(nextEl.dataset.stepX) : NaN;
      nextStepX = Number.isFinite(nextXVal) ? nextXVal : activeStepX + 36;
    }
    const st = steps[idx];
    if (!st) return;
    const rects = sEl.querySelectorAll?.('rect.fa-note-pill') || [];
    const texts = sEl.querySelectorAll?.('text.fa-note-text') || [];
    st.notes.forEach((n, ni) => {
      const r = rects[ni];
      const t = texts[ni];
      if (r && typeof r.setAttribute === 'function') {
        r.setAttribute('fill', isPlaying ? '#e59a28' : n.isRoot ? '#e6f4f1' : '#ffffff');
        r.setAttribute('stroke', isPlaying ? '#b4690e' : n.isRoot ? '#0f766e' : 'none');
        r.setAttribute('stroke-width', isPlaying ? '2' : n.isRoot ? '1.2' : '0');
      }
      if (t && typeof t.setAttribute === 'function') {
        t.setAttribute('fill', isPlaying ? '#1b1409' : n.isRoot ? '#0b5c55' : '#18221f');
      }
    });
  });

  // Auto-scroll horizontal TAB gently if active step is near edge
  const tabScroll = container.querySelector?.('.fa-tab-scroll');
  if (
    tabScroll &&
    typeof tabScroll.scrollTo === 'function' &&
    activeStepX !== null &&
    tabScroll.scrollWidth > tabScroll.clientWidth + 8
  ) {
    const targetScroll = Math.max(0, activeStepX - tabScroll.clientWidth * 0.42);
    tabScroll.scrollTo({ left: targetScroll, behavior: 'smooth' });
  }

  // 2. Update Zoomed / Full 3-Lane Fretboard dots + pulsing amber halo!
  container.querySelectorAll('.fa-neck-dot').forEach(dEl => {
    const coord = dEl.dataset.coord;
    const isRoot = dEl.dataset.isRoot === '1';
    const groupsList = (dEl.dataset.groups || '').split(',').map(Number);
    const inActiveGroup =
      seq.kind === 'lanes' ||
      seq.kind === 'lick' ||
      isFullNeck ||
      activeGroupIdx < 0 ||
      groupsList.includes(activeGroupIdx);
    const isPlaying = activeCoords.has(coord);
    dEl.classList.toggle('is-playing', isPlaying);
    dEl.classList.toggle('is-other-group', !inActiveGroup && !isPlaying);
    const circle = dEl.querySelector?.('circle.fa-dot-main');
    const ring = dEl.querySelector?.('circle.fa-dot-ring');
    const txt = dEl.querySelector?.('text');
    if (circle && typeof circle.setAttribute === 'function') {
      circle.setAttribute('fill', isPlaying ? '#e59a28' : isRoot ? '#0f766e' : '#ffffff');
      circle.setAttribute('stroke', isPlaying ? '#fff3d6' : isRoot ? '#d2f4ee' : '#26332f');
      circle.setAttribute('stroke-width', isPlaying ? '2.2' : '1.5');
    }
    if (ring && typeof ring.setAttribute === 'function') {
      ring.setAttribute('opacity', isPlaying ? '0.95' : '0');
    }
    if (txt && typeof txt.setAttribute === 'function') {
      txt.setAttribute('fill', isPlaying ? '#1b1409' : isRoot ? '#ffffff' : '#182420');
    }
  });

  // 3. Update NOW PLAYING headline & chunk pill highlight
  const headEl = container.querySelector?.('#faNowHeadline');
  const subEl = container.querySelector?.('#faNowSub');
  if (headEl) {
    headEl.textContent = step
      ? step.isChordStrum
        ? `${step.chordSymbol} Grip`
        : `${step.primary.noteName} · ${STRING_NAMES[step.primary.s]} fret ${step.primary.f}`
      : 'Press play';
  }
  if (subEl) {
    subEl.textContent = step
      ? `${step.beatLabel} · Role: ${step.primary.role}${step.tech ? ` · ${step.tech}` : ''}`
      : 'or tap a note on the tab';
  }
  container.querySelectorAll('.fa-chunk-btn').forEach(btn => {
    btn.classList.toggle('is-active', Number(btn.dataset.faPlayGroup) === activeGroupIdx);
  });

  // Return coordinates so caller can launch smooth playhead glide
  return { activeStepX, nextStepX };
}

/**
 * Computes a repeating 3-lane diagonal triad / arpeggio ("Stop Thinking of the Guitar as Six Strings"):
 *  - Lane 1 (6E-5A): Root -> 3rd -> 5th
 *  - Lane 2 (4D-3G): Root -> 3rd -> 5th (one octave higher)
 *  - Fast lane (2B-1e): Root -> 3rd -> 5th (two octaves higher, +1 fret B-string shift)
 */
export function buildThreeLaneTriadSequence(root = 0, quality = 'maj', opts = {}) {
  const upAndDown = Boolean(opts.upAndDown);
  const includeSeventh = Boolean(opts.includeSeventh) && (quality === 'dom7' || quality === 'min7' || quality === 'maj7');
  const isMinor = quality === 'min' || quality === 'min7' || quality === 'dim7';
  const thirdSemi = isMinor ? 3 : 4;
  const fifthSemi = quality === 'dim7' ? 6 : 7;
  const seventhSemi = quality === 'maj7' ? 11 : 10;

  let baseFret6E = (root - (STRING_MIDI[5] % 12) + 12) % 12;
  if (root === 4) baseFret6E = 0;
  else if (baseFret6E > 10) baseFret6E -= 12;

  const buildLaneNotes = (lowS, highS, rootFretLow, laneIdx) => {
    const lowBase = STRING_MIDI[lowS];
    const highBase = STRING_MIDI[highS];
    const rootMidi = lowBase + rootFretLow;
    const thirdMidi = rootMidi + thirdSemi;
    const fifthMidi = rootMidi + fifthSemi;
    const seventhMidi = rootMidi + seventhSemi;

    const place = (midi, preferredS) => {
      const fPref = midi - STRING_MIDI[preferredS];
      if (fPref >= 0 && fPref <= 16) return { s: preferredS, f: fPref, midi };
      const altS = preferredS === lowS ? highS : lowS;
      const fAlt = midi - STRING_MIDI[altS];
      return { s: altS, f: Math.max(0, fAlt), midi };
    };

    const n1 = { ...place(rootMidi, lowS), role: '1', isRoot: true };
    const f3High = thirdMidi - highBase;
    const n2 = f3High >= 0 && Math.abs(f3High - rootFretLow) <= 3
      ? { s: highS, f: f3High, midi: thirdMidi, role: isMinor ? 'b3' : '3', isRoot: false }
      : { ...place(thirdMidi, lowS), role: isMinor ? 'b3' : '3', isRoot: false };
    const n3 = { ...place(fifthMidi, highS), role: quality === 'dim7' ? 'b5' : '5', isRoot: false };

    const list = [n1, n2, n3];
    if (includeSeventh) {
      const n4 = { ...place(seventhMidi, highS), role: quality === 'maj7' ? '7' : 'b7', isRoot: false };
      if (n4.f <= 16) list.push(n4);
    }

    return list.map(n => ({
      ...n,
      lane: laneIdx,
      noteName: NOTES[n.midi % 12]
    }));
  };

  let f6E = baseFret6E;
  if (f6E > 8) f6E = Math.max(1, f6E - 12);
  if (isMinor && f6E < 2) f6E = Math.min(9, f6E + 12);
  if (!isMinor && f6E < 1 && root !== 4) f6E = Math.min(9, f6E + 12);
  if (f6E > 8 && f6E - 12 >= 0) f6E -= 12;

  const lane1 = buildLaneNotes(5, 4, f6E, 0);
  const lane2 = buildLaneNotes(3, 2, f6E + 2, 1);
  const lane3 = buildLaneNotes(1, 0, f6E + 5, 2);

  const chordObj = { r: root, q: quality };
  const chordName = formatChordName(chordObj);
  const toneNames = [
    NOTES[root],
    NOTES[(root + thirdSemi) % 12],
    NOTES[(root + fifthSemi) % 12],
    ...(includeSeventh ? [NOTES[(root + seventhSemi) % 12]] : [])
  ].join(' ');

  const rawGroups = [
    { id: 'lane-1', lane: 0, label: `${chordName} · Lane 1`, shortLabel: `Lane 1 · ${toneNames}`, chord: chordObj, notes: lane1 },
    { id: 'lane-2', lane: 1, label: `${chordName} · Lane 2`, shortLabel: `Lane 2 · ${toneNames}`, chord: chordObj, notes: lane2 },
    { id: 'lane-3', lane: 2, label: `${chordName} · Fast lane`, shortLabel: `Fast lane · ${toneNames}`, chord: chordObj, notes: lane3 }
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
    groups
  });
}

export function buildChordChangeSequence(progression, voiceChain, barNumbers = null) {
  const steps = [];
  const groups = [];
  const chords = Array.isArray(progression) ? progression : [];

  chords.forEach((ch, bIdx) => {
    const barNum = barNumbers?.[bIdx] ?? bIdx + 1;
    const chordName = formatChordName(ch);
    const voicing = voiceChain?.[bIdx];
    const orderedNotes = voicing?.notes?.length
      ? [...voicing.notes].sort((a, b) => b.s - a.s)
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
    groups
  });
}

export function buildLickSequence(lick) {
  if (!lick || !lick.notes?.length) return null;
  const chord = { r: lick.setup?.root ?? 9, q: lick.setup?.quality ?? 'dom7' };
  const chordName = formatChordName(chord);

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
    slice.forEach(ev => {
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
    groups
  });
}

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
    groups
  });
}

function finalizeSequence(seq) {
  const allFrets = seq.steps.flatMap(st => st.notes.map(n => n.f));
  const nonZero = allFrets.filter(f => f > 0);
  const rawMax = allFrets.length ? Math.max(...allFrets) : 8;
  const hasOpen = allFrets.includes(0);

  let minFret = hasOpen ? 0 : Math.max(1, (nonZero.length ? Math.min(...nonZero) : 1) - 1);
  let maxFret = Math.max(minFret + 8, rawMax + 1);
  if (maxFret > BOARD_MAX_FRET) {
    maxFret = BOARD_MAX_FRET;
    minFret = Math.max(0, Math.min(minFret, maxFret - 8));
  }
  if (maxFret - minFret > 10) {
    maxFret = Math.min(BOARD_MAX_FRET, minFret + 10);
  }

  return {
    ...seq,
    minFret,
    maxFret
  };
}

/**
 * Renders crisp, publication-grade Interactive SVG 6-String TAB with shaded group bands,
 * rhythm stems/brackets, tappable fret numbers, AND an animated smooth playhead line!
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
        ? 'rgba(15, 118, 110, 0.16)'
        : isShaded
        ? 'rgba(15, 118, 110, 0.08)'
        : 'transparent';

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

  // Smooth animated playhead line + top indicator cap
  const playheadX = activeStepIdx >= 0 ? stepX(activeStepIdx) : stepX(0);
  const playheadHidden = activeStepIdx < 0 ? 'hidden' : '';
  const playheadSvg = `
    <line id="faPlayheadLine" class="fa-playhead-line" x1="${playheadX}" y1="${topPad - 10}" x2="${playheadX}" y2="${bottomY + 10}" stroke="#e59a28" stroke-width="2.6" stroke-linecap="round" opacity="0.88" ${playheadHidden}/>
    <circle id="faPlayheadCap" class="fa-playhead-cap" cx="${playheadX}" cy="${topPad - 10}" r="4" fill="#e59a28" ${playheadHidden}/>
  `;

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
            <rect class="fa-note-pill" x="${cx - pillW / 2}" y="${cy - 9}" width="${pillW}" height="18" rx="9"
              fill="${isPlaying ? '#e59a28' : n.isRoot ? '#e6f4f1' : '#ffffff'}"
              stroke="${isPlaying ? '#b4690e' : n.isRoot ? '#0f766e' : 'none'}"
              stroke-width="${isPlaying ? 2 : n.isRoot ? 1.2 : 0}"/>
            <text class="fa-note-text" x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-size="13" font-weight="700"
              font-family="var(--font-mono)" fill="${isPlaying ? '#1b1409' : n.isRoot ? '#0b5c55' : '#18221f'}">${fText}</text>
          `;
        })
        .join('');

      return `
        <g class="fa-tab-step ${isPlaying ? 'is-playing' : ''}" data-fa-step="${st.idx}" data-step-x="${cx}" role="button" tabindex="0"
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
        ${playheadSvg}
        ${notesSvg}
      </svg>
    </div>
  `;
}

/**
 * Renders the Animated Zoomed ↔ Full-Neck 3-Lane SVG Fretboard with ONE effortless
 * header toggle (`Zoomed (Frets X–Y)` | `Full Neck (0–15)` | `Hide Neck`) and sticky left string letters!
 */
export function renderZoomedLaneFretboard(seq, activeStepIdx = -1, opts = {}) {
  if (!seq) return '';
  const fullNeck = Boolean(opts.fullNeck);
  const minF = seq.minFret ?? 0;
  const maxF = seq.maxFret ?? 10;
  const initialBox = opts.startViewBox || computeFretboardViewBox(minF, maxF, fullNeck);
  const targetBox = computeFretboardViewBox(minF, maxF, fullNeck);

  const stringY = s => BOARD_TOP_PAD + 12 + s * BOARD_STRING_GAP;
  const fretX = f => (f === 0 ? BOARD_LEFT_PAD - 20 : BOARD_LEFT_PAD + (f - 0.5) * BOARD_FRET_W);
  const neckW = BOARD_MAX_FRET * BOARD_FRET_W;

  // 3 colored horizontal string-pair lanes across the entire 0..16 neck
  const laneRects = `
    <rect x="${BOARD_LEFT_PAD}" y="${BOARD_TOP_PAD}" width="${neckW}" height="${BOARD_STRING_GAP * 2 + 2}" fill="#653b34"/>
    <rect x="${BOARD_LEFT_PAD}" y="${BOARD_TOP_PAD + BOARD_STRING_GAP * 2 + 2}" width="${neckW}" height="${BOARD_STRING_GAP * 2}" fill="#3d4364"/>
    <rect x="${BOARD_LEFT_PAD}" y="${BOARD_TOP_PAD + BOARD_STRING_GAP * 4 + 2}" width="${neckW}" height="${BOARD_STRING_GAP * 1.7}" fill="#2b4b45"/>
  `;

  // Subtle golden zone frame when viewing Full Neck so you always see where your active phrase sits!
  const zoneX1 = minF === 0 ? BOARD_LEFT_PAD - 34 : BOARD_LEFT_PAD + (minF - 1) * BOARD_FRET_W;
  const zoneX2 = BOARD_LEFT_PAD + maxF * BOARD_FRET_W;
  const zoneFrame = fullNeck
    ? `<rect class="fa-zone-frame" x="${zoneX1}" y="${BOARD_TOP_PAD + 1}" width="${Math.max(BOARD_FRET_W, zoneX2 - zoneX1)}" height="${BOARD_NECK_H - 2}" rx="4" fill="rgba(255,255,255,0.06)" stroke="#f0c874" stroke-width="2" stroke-dasharray="6 4"/>`
    : '';

  // Fret wires (0 = nut .. 16)
  const fretWires = Array.from({ length: BOARD_MAX_FRET + 1 }, (_, i) => {
    const x = BOARD_LEFT_PAD + i * BOARD_FRET_W;
    const isNut = i === 0;
    return `<line x1="${x}" y1="${BOARD_TOP_PAD}" x2="${x}" y2="${BOARD_TOP_PAD + BOARD_NECK_H}" stroke="${isNut ? '#f4eee4' : 'rgba(255,255,255,0.28)'}" stroke-width="${isNut ? 5 : 1.4}"/>`;
  }).join('');

  const inlayFrets = new Set([3, 5, 7, 9, 12, 15]);
  const fretLabelsAndInlays = Array.from({ length: BOARD_MAX_FRET }, (_, i) => {
    const f = i + 1;
    const cx = BOARD_LEFT_PAD + (i + 0.5) * BOARD_FRET_W;
    const inlay = inlayFrets.has(f)
      ? f === 12
        ? `<circle cx="${cx}" cy="${stringY(1.5)}" r="4.5" fill="rgba(255,255,255,0.16)"/><circle cx="${cx}" cy="${stringY(3.5)}" r="4.5" fill="rgba(255,255,255,0.16)"/>`
        : `<circle cx="${cx}" cy="${stringY(2.5)}" r="4.5" fill="rgba(255,255,255,0.16)"/>`
      : '';
    return `
      ${inlay}
      <text x="${cx}" y="${BOARD_TOP_PAD + BOARD_NECK_H + 18}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#5b6863" font-family="var(--font-mono)">${f}</text>
    `;
  }).join('');

  const openLabel = `<text x="${BOARD_LEFT_PAD - 20}" y="${BOARD_TOP_PAD + BOARD_NECK_H + 18}" text-anchor="middle" font-size="11" font-weight="600" fill="#5b6863" font-family="var(--font-mono)">0</text>`;

  // 6 strings
  const stringsSvg = Array.from({ length: 6 }, (_, s) => {
    const y = stringY(s);
    return `<line x1="${BOARD_LEFT_PAD}" y1="${y}" x2="${BOARD_LEFT_PAD + neckW}" y2="${y}" stroke="rgba(255,255,255,0.42)" stroke-width="${1.1 + s * 0.28}"/>`;
  }).join('');

  // Collect sequence dots + when Full Neck is active, also show subtle background chord tones across 0..15!
  const activeStep = activeStepIdx >= 0 ? seq.steps[activeStepIdx] : null;
  const activeCoordKeys = new Set((activeStep?.notes || []).map(n => `${n.s}:${n.f}`));
  const activeGroupIdx = activeStep ? activeStep.groupIdx : 0;

  const dotMap = new Map();
  for (const st of seq.steps) {
    const inActiveGroup = seq.kind === 'lanes' || seq.kind === 'lick' || st.groupIdx === activeGroupIdx;
    for (const n of st.notes) {
      const key = `${n.s}:${n.f}`;
      const existing = dotMap.get(key);
      if (!existing) {
        dotMap.set(key, { ...n, inActiveGroup, stepIdx: st.idx, groupSet: new Set([st.groupIdx]) });
      } else {
        existing.groupSet.add(st.groupIdx);
        if (inActiveGroup && !existing.inActiveGroup) {
          existing.inActiveGroup = true;
          existing.stepIdx = st.idx;
          existing.isRoot = existing.isRoot || n.isRoot;
        }
      }
    }
  }

  // Subtle background chord tones across the full neck (0..15) so zooming out reveals the whole neck map!
  let bgChordDotsSvg = '';
  if (fullNeck && seq.chord) {
    const q = QUALITIES[seq.chord.q] || QUALITIES.maj;
    const parts = [];
    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 15; f++) {
        const key = `${s}:${f}`;
        if (dotMap.has(key)) continue;
        const midi = STRING_MIDI[s] + f;
        const intv = ((midi % 12) - seq.chord.r + 12) % 12;
        if (q.intervals.includes(intv)) {
          const isRoot = intv === 0;
          parts.push(
            `<circle cx="${fretX(f)}" cy="${stringY(s)}" r="${isRoot ? 7.5 : 5.5}" fill="${isRoot ? 'rgba(15, 118, 110, 0.58)' : 'rgba(255,255,255,0.24)'}" stroke="${isRoot ? 'rgba(210,244,238,0.6)' : 'none'}" stroke-width="1"/>`
          );
        }
      }
    }
    bgChordDotsSvg = parts.join('');
  }

  const dotsSvg = [...dotMap.values()]
    .map(d => {
      if (d.f < 0 || d.f > BOARD_MAX_FRET) return '';
      const cx = fretX(d.f);
      const cy = stringY(d.s);
      const coord = `${d.s}:${d.f}`;
      const isPlaying = activeCoordKeys.has(coord);
      const isOtherGroup = !d.inActiveGroup && !isPlaying && !fullNeck;
      const groupsAttr = [...(d.groupSet || [])].join(',');

      const fill = isPlaying ? '#e59a28' : d.isRoot ? '#0f766e' : '#ffffff';
      const stroke = isPlaying ? '#fff3d6' : d.isRoot ? '#d2f4ee' : '#26332f';
      const textFill = isPlaying ? '#1b1409' : d.isRoot ? '#ffffff' : '#182420';

      return `
        <g class="fa-neck-dot ${isPlaying ? 'is-playing' : ''} ${isOtherGroup ? 'is-other-group' : ''}" data-fa-step="${d.stepIdx}" data-coord="${coord}" data-groups="${groupsAttr}" data-is-root="${d.isRoot ? '1' : '0'}" role="button" tabindex="0"
          aria-label="${escapeHtml(`${STRING_NAMES[d.s]} fret ${d.f}, ${d.noteName} (${d.role})`)}">
          <circle class="fa-dot-ring" cx="${cx}" cy="${cy}" r="17.5" fill="none" stroke="#f7c86a" stroke-width="2.5" opacity="${isPlaying ? '0.95' : '0'}"/>
          <circle class="fa-dot-main" cx="${cx}" cy="${cy}" r="12.5" fill="${fill}" stroke="${stroke}" stroke-width="${isPlaying ? 2.2 : 1.5}"/>
          <text x="${cx}" y="${cy + 4.2}" text-anchor="middle" font-size="11.5" font-weight="700" font-family="var(--font-sans)" fill="${textFill}">${escapeHtml(d.noteName)}</text>
        </g>
      `;
    })
    .join('');

  const rootName = NOTES[seq.root ?? 0];
  const rangeLabel = fullNeck ? 'FULL NECK · FRETS 0–15' : `FRETBOARD · FRETS ${minF}–${maxF}`;

  return `
    <div class="fa-board-card ${fullNeck ? 'is-full-neck' : 'is-zoomed'}">
      <div class="fa-board-header">
        <div class="fa-card-kicker" style="margin:0;">${rangeLabel}</div>
        <div class="fa-neck-switcher" role="group" aria-label="Fretboard zoom mode">
          <button type="button" class="fa-zoom-pill ${!fullNeck ? 'is-active' : ''}" data-fa-neck-mode="zoomed" title="Zoom smoothly into active frets ${minF}–${maxF}">🔍 Zoomed (${minF}–${maxF})</button>
          <button type="button" class="fa-zoom-pill ${fullNeck ? 'is-active' : ''}" data-fa-neck-mode="full" title="Smoothly zoom out to see the full 0–15 guitar neck">🎸 Full Neck</button>
        </div>
      </div>
      <div class="fa-board-stage">
        <div class="fa-string-rail" aria-hidden="true">
          <span>e</span><span>B</span><span>G</span><span>D</span><span>A</span><span>E</span>
        </div>
        <div class="fa-board-wrap">
          <svg class="fa-board-svg" id="faBoardSvg" viewBox="${initialBox.join(' ')}" data-target-viewbox="${targetBox.join(' ')}" role="img" aria-label="Interactive 3-lane fretboard ${rangeLabel}">
            ${laneRects}
            ${zoneFrame}
            ${fretWires}
            ${stringsSvg}
            ${openLabel}
            ${fretLabelsAndInlays}
            ${bgChordDotsSvg}
            ${dotsSvg}
          </svg>
        </div>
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
        <span><kbd>N</kbd> toggle full neck</span>
      </div>
    </div>
  `;
}
