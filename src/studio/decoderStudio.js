// @ts-check
import {
  NOTES,
  QUALITIES,
  STRING_MIDI,
  STRING_NAMES,
  computeVoiceLeadingChain
} from '../theory/fretboardSolver.js';
import {
  CIRCLE_OF_FIFTHS,
  circleIndexForRoot,
  decodeCircleKey,
  analyzeProgression,
  renderCircleOfFifthsSvg
} from '../theory/harmonyDecoder.js';
import {
  INTERVAL_SPECS,
  INTERVAL_BY_ID,
  TRIAD_STRING_SETS,
  VOICE_LEADING_DRILLS,
  computeIntervalTargets,
  computeTriadInversions,
  createIntervalQuizRound,
  evaluateIntervalAttempt,
  findSongsApplyingChord,
  renderInteractiveGymFretboard
} from './trainingGym.js';
import {
  buildThreeLaneTriadSequence,
  renderInteractiveSvgTab,
  renderZoomedLaneFretboard,
  renderNowPlayingCard,
  computeFretboardViewBox,
  animateFretboardViewBox,
  animateTabPlayhead,
  syncFollowAlongInPlace
} from './followAlong.js';
import {
  ADAPT_STARTER_EXAMPLES,
  adaptSongToLesson,
  loadAdaptedSongs,
  saveAdaptedSong,
  deleteAdaptedSong
} from '../songs/songAdapter.js';
import { escapeText } from '../songs/songWorkbench.js';

const ROOT_CHOICES = [
  { r: 0, label: 'C' }, { r: 7, label: 'G' }, { r: 2, label: 'D' }, { r: 9, label: 'A' },
  { r: 4, label: 'E' }, { r: 11, label: 'B' }, { r: 5, label: 'F' }, { r: 10, label: 'Bb' },
  { r: 3, label: 'Eb' }, { r: 8, label: 'Ab' }, { r: 1, label: 'Db' }, { r: 6, label: 'F#' }
];

const ARP_QUALITIES = [
  { q: 'maj',  label: 'Major Triad' },
  { q: 'min',  label: 'Minor Triad' },
  { q: 'dom7', label: 'Dom 7th' },
  { q: 'min7', label: 'Minor 7th' },
  { q: 'maj7', label: 'Major 7th' }
];

/**
 * Orchestrates the dedicated "Decoder & Gym" mode:
 *  1. Circle of Fifths Harmony Decoder (Noisy Clan keyhole wheel + instant transposer + song links)
 *  2. Interval Gym (Explore Shapes + Active Ear/Neck Quiz with live Spark 2 / Mic support)
 *  3. Triad Gym (3-Inversion neck navigator + Voice-Leading drills + real-song links)
 *  4. 3-Lane Arpeggio Studio (Major, Minor, Dom7, Min7, Maj7 with animated follow-along)
 *  5. Adapt Any Song / TAB → Complete Interactive Lesson
 */
export class DecoderStudioController {
  constructor({
    container,
    getSongs,
    getActiveSong,
    ensureAudioReady,
    playNote,
    strumNotes,
    onPracticeProgression,
    onOpenSongInPlay,
    onOpenSongInPractice,
    onSongAdapted,
    onSongDeleted,
    getFullNeck,
    onToggleFullNeck,
    onLiveReadout
  }) {
    this.container = container;
    this.getSongs = getSongs;
    this.getActiveSong = getActiveSong;
    this.ensureAudioReady = ensureAudioReady;
    this.playNote = playNote;
    this.strumNotes = strumNotes;
    this.onPracticeProgression = onPracticeProgression;
    this.onOpenSongInPlay = onOpenSongInPlay;
    this.onOpenSongInPractice = onOpenSongInPractice;
    this.onSongAdapted = onSongAdapted;
    this.onSongDeleted = onSongDeleted;
    this.getFullNeck = getFullNeck || (() => false);
    this.onToggleFullNeck = onToggleFullNeck;
    this.onLiveReadout = onLiveReadout;

    // Active sub-tab: 'decoder' | 'intervals' | 'triads' | 'arpeggios' | 'adapt'
    this.activeTab = 'decoder';

    // Circle Decoder state
    this.keyIdx = 3; // Default A (matches Althea / Franklin's!)
    this.selectedChord = { r: 9, q: 'maj', degree: 'I' };
    this.activeRecipeId = 'dead-mixo';
    this.loopTimers = [];
    this.isPlayingLoop = false;

    // Interval Gym state
    this.intervalMode = 'explore'; // 'explore' | 'quiz'
    this.intervalRoot = { s: 4, f: 5 }; // D on 5A
    this.selectedIntervalId = '3';
    this.quizRound = createIntervalQuizRound();
    this.quizStreak = 0;
    this.quizBest = 0;

    // Triad Gym state
    this.triadRoot = 9; // A
    this.triadQuality = 'maj';
    this.triadStringSetId = '1,2,3';
    this.selectedInversionIdx = 0;

    // Arpeggio Studio state
    this.arpRoot = 0; // C
    this.arpQuality = 'maj';
    this.arpUpAndDown = false;
    this.arpLoop = true;
    this.arpBpm = 64;
    this.arpPlaying = false;
    this.arpSeq = null;
    this.arpStepIdx = -1;
    this.arpTimers = [];

    // Adapt Song form state
    this.adaptDraft = {
      title: '',
      artist: '',
      bpm: 86,
      youtubeUrl: '',
      rawText: '',
      error: '',
      preview: null
    };

    this.lastBoardViewBox = null;
    this.cancelBoardZoom = null;
    this.cancelPlayhead = null;

    this.bindEvents();
  }

  stopAllAudio() {
    this.loopTimers.forEach(id => clearTimeout(id));
    this.loopTimers = [];
    this.isPlayingLoop = false;
    this.arpTimers.forEach(id => clearTimeout(id));
    this.arpTimers = [];
    this.arpPlaying = false;
    if (this.cancelPlayhead) {
      this.cancelPlayhead();
      this.cancelPlayhead = null;
    }
  }

  openTab(tab, opts = {}) {
    this.stopAllAudio();
    this.activeTab = tab || 'decoder';
    if (opts.syncToActiveSong) {
      this.syncDecoderToActiveSong(false);
    }
    if (typeof opts.keyIdx === 'number') {
      this.keyIdx = ((opts.keyIdx % 12) + 12) % 12;
      const dec = decodeCircleKey(this.keyIdx);
      this.selectedChord = { r: dec.root, q: 'maj', degree: 'I' };
    }
    this.render();
  }

  syncDecoderToActiveSong(shouldRender = true) {
    const song = this.getActiveSong?.();
    if (!song?.bars?.length) return;
    const analysis = analyzeProgression(song.bars.map(b => b.chord));
    this.keyIdx = analysis.circleIdx;
    const first = song.bars[0].chord;
    this.selectedChord = {
      r: first.r,
      q: first.q === 'min' || first.q === 'min7' ? 'min' : 'maj',
      degree: analysis.romanNumerals[0]?.numeral || 'I'
    };
    this.activeRecipeId = analysis.mode === 'mixolydian' ? 'dead-mixo' : 'axis';
    if (shouldRender) this.render();
  }

  /**
   * Called from live Spark 2 / Mic pitch detection in index.html so playing the target interval
   * on your real guitar scores hits in Interval Quiz mode!
   */
  handleLiveGuitarPitch(midi) {
    if (this.activeTab !== 'intervals' || this.intervalMode !== 'quiz') return false;
    if (!this.quizRound || this.quizRound.status === 'correct') return false;
    const res = evaluateIntervalAttempt(this.quizRound, { midi });
    if (res.hit) {
      this.quizRound.status = 'correct';
      this.quizRound.feedback = `🎸 Heard on your guitar! ${res.message}`;
      this.quizRound.lastAttempt = res.matched;
      this.quizStreak++;
      this.quizBest = Math.max(this.quizBest, this.quizStreak);
      this.render();
      return true;
    }
    return false;
  }

  strumChordSpec(r, q = 'maj') {
    if (this.ensureAudioReady) this.ensureAudioReady();
    const chain = computeVoiceLeadingChain([{ r, q }], [1, 2, 3], 5);
    const notes = chain[0]?.notes || [];
    if (notes.length && this.strumNotes) {
      this.strumNotes(notes, 1.8, 0.24, 0.028);
    } else if (this.playNote) {
      const base = 52 + r;
      const ints = QUALITIES[q]?.intervals || [0, 4, 7];
      ints.slice(0, 3).forEach((iv, i) => this.playNote(base + iv, i * 0.03, 1.6, 0.22));
    }
  }

  playDecoderRecipe(recipeId) {
    this.stopAllAudio();
    const dec = decodeCircleKey(this.keyIdx);
    const recipe = dec.progressions.find(p => p.id === recipeId) || dec.progressions[0];
    if (!recipe) return;
    this.activeRecipeId = recipe.id;
    this.isPlayingLoop = true;
    if (this.ensureAudioReady) this.ensureAudioReady();

    const stepMs = 1100;
    recipe.chords.forEach((ch, idx) => {
      const tid = setTimeout(() => {
        if (!this.isPlayingLoop) return;
        this.selectedChord = { r: ch.r, q: ch.q, degree: ch.degree };
        this.strumChordSpec(ch.r, ch.q);
        this.render();
      }, idx * stepMs);
      this.loopTimers.push(tid);
    });

    const endTid = setTimeout(() => {
      this.isPlayingLoop = false;
      this.render();
    }, recipe.chords.length * stepMs + 200);
    this.loopTimers.push(endTid);
    this.render();
  }

  playIntervalSound(rootS, rootF, semi) {
    if (this.ensureAudioReady) this.ensureAudioReady();
    const rootMidi = STRING_MIDI[rootS] + rootF;
    const targets = computeIntervalTargets(rootS, rootF, semi);
    const t0 = targets[0];
    if (this.playNote) {
      this.playNote(rootMidi, 0, 1.1, 0.25, { s: rootS, f: rootF });
      this.playNote(rootMidi + semi, 0.42, 1.4, 0.26, t0 ? { s: t0.s, f: t0.f } : undefined);
    }
  }

  startArpeggioPlayback() {
    this.stopAllAudio();
    if (this.ensureAudioReady) this.ensureAudioReady();
    this.arpPlaying = true;
    this.scheduleArpPass();
    this.render();
  }

  scheduleArpPass() {
    if (!this.arpPlaying) return;
    const seq = buildThreeLaneTriadSequence(this.arpRoot, this.arpQuality, {
      upAndDown: this.arpUpAndDown,
      includeSeventh: true
    });
    this.arpSeq = seq;
    const noteMs = Math.round((60 / Math.max(40, this.arpBpm)) * 1000 / 2);

    seq.steps.forEach((step, idx) => {
      const tid = setTimeout(() => {
        if (!this.arpPlaying) return;
        this.arpStepIdx = idx;
        step.notes.forEach(n => {
          if (this.playNote) this.playNote(n.midi, 0, Math.max(0.45, noteMs / 750), 0.25, { s: n.s, f: n.f });
        });
        const res = syncFollowAlongInPlace(this.container, this.arpSeq, idx, { fullNeck: this.getFullNeck() });
        if (this.cancelPlayhead) { this.cancelPlayhead(); this.cancelPlayhead = null; }
        if (res && res.activeStepX !== null) {
          const toX = idx < seq.steps.length - 1 && res.nextStepX !== null ? res.nextStepX : res.activeStepX;
          this.cancelPlayhead = animateTabPlayhead(this.container, res.activeStepX, toX, Math.round(noteMs * 0.94));
        }
      }, idx * noteMs);
      this.arpTimers.push(tid);
    });

    const endTid = setTimeout(() => {
      if (!this.arpPlaying) return;
      if (this.arpLoop) {
        const restTid = setTimeout(() => this.scheduleArpPass(), Math.round(noteMs * 1.4));
        this.arpTimers.push(restTid);
      } else {
        this.arpPlaying = false;
        this.render();
      }
    }, seq.steps.length * noteMs + 100);
    this.arpTimers.push(endTid);
  }

  syncBoardZoom(minFret, maxFret) {
    if (!this.container) return;
    if (this.cancelBoardZoom) { this.cancelBoardZoom(); this.cancelBoardZoom = null; }
    const targetBox = computeFretboardViewBox(minFret, maxFret, this.getFullNeck());
    const svgEl = this.container.querySelector?.('#faBoardSvg');
    if (svgEl && typeof svgEl.getAttribute === 'function') {
      this.cancelBoardZoom = animateFretboardViewBox(svgEl, targetBox, 420);
    }
    this.lastBoardViewBox = targetBox;
  }

  // ============================================================================
  // RENDERERS
  // ============================================================================
  render() {
    if (!this.container) return;
    // Capture current viewBox before redraw so zoom transitions stay silky
    const prevSvg = this.container.querySelector?.('#faBoardSvg');
    if (prevSvg && typeof prevSvg.getAttribute === 'function') {
      const cur = (prevSvg.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
      if (cur.length === 4 && cur.every(Number.isFinite)) this.lastBoardViewBox = cur;
    }

    let bodyHtml = '';
    let zoomRange = null;

    if (this.activeTab === 'decoder') {
      const res = this.renderDecoderTab();
      bodyHtml = res.html;
      zoomRange = res.zoomRange;
    } else if (this.activeTab === 'intervals') {
      const res = this.renderIntervalsTab();
      bodyHtml = res.html;
      zoomRange = res.zoomRange;
    } else if (this.activeTab === 'triads') {
      const res = this.renderTriadsTab();
      bodyHtml = res.html;
      zoomRange = res.zoomRange;
    } else if (this.activeTab === 'arpeggios') {
      const res = this.renderArpeggiosTab();
      bodyHtml = res.html;
      zoomRange = res.zoomRange;
    } else {
      bodyHtml = this.renderAdaptSongTab();
    }

    const tabs = [
      { id: 'decoder',   label: '🎯 Circle Decoder' },
      { id: 'intervals', label: '👂 Interval Gym' },
      { id: 'triads',    label: '🔺 Triad Gym' },
      { id: 'arpeggios', label: '⚡ 3-Lane Arpeggios' },
      { id: 'adapt',     label: '✨ Adapt Any Song' }
    ];

    this.container.innerHTML = `
      <div class="dg-shell">
        <div class="dg-header">
          <div>
            <div class="fa-card-kicker" style="margin:0;">HARMONY DECODER · CORE TRAINING GYM · SONG ADAPTER</div>
            <h2>Tools &amp; Mastery Studio</h2>
          </div>
          <nav class="dg-subtabs" role="tablist" aria-label="Decoder and Gym tools">
            ${tabs
              .map(
                t => `<button type="button" role="tab" aria-selected="${this.activeTab === t.id}" class="dg-tab-btn ${this.activeTab === t.id ? 'is-active' : ''}" data-dg-tab="${t.id}">${t.label}</button>`
              )
              .join('')}
          </nav>
        </div>
        ${bodyHtml}
      </div>
    `;

    if (zoomRange) {
      this.syncBoardZoom(zoomRange[0], zoomRange[1]);
    }
  }

  renderDecoderTab() {
    const dec = decodeCircleKey(this.keyIdx);
    const activeSong = this.getActiveSong?.();
    const songChords = (activeSong?.bars || []).map(b => b.chord);
    const selInfo =
      dec.family.find(f => f.r === this.selectedChord.r && f.q === this.selectedChord.q) || dec.family[0];
    const activeRecipe = dec.progressions.find(p => p.id === this.activeRecipeId) || dec.progressions[0];

    // Build 3-string 4D-3G-2B triad for the selected chord + highlight on interactive 3-lane fretboard
    const chain = computeVoiceLeadingChain([{ r: selInfo.r, q: selInfo.q }], [1, 2, 3], 5);
    const voicing = chain[0];
    const notes = (voicing?.notes || []).map(n => ({
      s: n.s,
      f: n.f,
      label: `${NOTES[(n.midi ?? STRING_MIDI[n.s] + n.f) % 12]}`,
      tone: n.role === '1' ? 'root' : 'target'
    }));
    const frets = notes.map(n => n.f);
    const minF = frets.length ? Math.max(0, Math.min(...frets) - 2) : 2;
    const maxF = frets.length ? Math.min(15, Math.max(minF + 7, Math.max(...frets) + 2)) : 10;

    // Real-song applications matching this decoded key!
    const allSongs = this.getSongs?.() || [];
    const matchingSongs = findSongsApplyingChord(allSongs, dec.root, 'maj');

    const html = `
      <div class="dg-decoder-grid">
        <div class="dg-card dg-wheel-card">
          <div class="dg-wheel-toolbar">
            <button type="button" class="yt-mini-btn" id="cofRotateLeftBtn" title="Rotate counter-clockwise (down a 5th)">◀ 5th Down</button>
            <button type="button" class="yt-mini-btn" id="cofSyncSongBtn" title="Rotate wheel to your active song's key">🎵 Sync to Active Song</button>
            <button type="button" class="yt-mini-btn" id="cofRotateRightBtn" title="Rotate clockwise (up a 5th)">5th Up ▶</button>
          </div>
          <div class="dg-wheel-wrap">
            ${renderCircleOfFifthsSvg(this.keyIdx, { activeChord: selInfo, songChords })}
          </div>
          <div class="dg-wheel-legend">
            <span><i class="fa-dot root"></i>Key Window (IV–I–V / ii–vi–iii)</span>
            <span><i class="fa-dot playing"></i>Selected / Song Chord</span>
          </div>
        </div>

        <div class="dg-card dg-family-card">
          <div class="fa-card-kicker" style="margin:0;">KEY OF ${dec.majorLabel} MAJOR · RELATIVE ${dec.minorLabel} (${dec.accidentals})</div>
          <div class="dg-scale-strip">
            <span>Scale notes:</span>
            ${dec.scaleNotes.map((n, i) => `<span class="dg-scale-pill ${i === 0 ? 'is-root' : ''}">${n}</span>`).join('')}
          </div>

          <div class="fa-card-kicker" style="margin-top:14px;">TAP ANY CHORD IN THE WINDOW TO HEAR &amp; MAP ITS TRIAD</div>
          <div class="dg-chord-family-grid">
            ${dec.family
              .map(f => {
                const isSel = f.r === selInfo.r && f.q === selInfo.q;
                return `
                  <button type="button" class="dg-family-btn ${isSel ? 'is-selected' : ''} ${f.ring === 'modal' ? 'is-modal' : ''}" data-decoder-chord="${f.r}:${f.q}">
                    <span class="dg-deg">${f.degree}</span>
                    <strong>${f.symbol}</strong>
                    <em>${f.fn}</em>
                  </button>
                `;
              })
              .join('')}
          </div>

          <div class="dg-selected-callout">
            <strong>${selInfo.symbol} (${selInfo.degree} · ${selInfo.fn}):</strong> ${selInfo.roleNote}
            <div class="dg-callout-actions">
              <button type="button" class="yt-mini-btn" id="cofSendToTriadsBtn">🔺 Explore ${selInfo.symbol} Inversions</button>
              <button type="button" class="yt-mini-btn" id="cofSendToArpBtn">⚡ ${selInfo.symbol} 3-Lane Arpeggio</button>
            </div>
          </div>

          <div class="fa-card-kicker" style="margin-top:14px;">INSTANT PROGRESSIONS &amp; TRANSPOSER (ROTATE WHEEL TO TRANSPOSE!)</div>
          <div class="dg-recipe-pills">
            ${dec.progressions
              .map(
                p => `<button type="button" class="yt-pill ${p.id === activeRecipe.id ? 'is-active' : ''}" data-cof-recipe="${p.id}">${p.name}</button>`
              )
              .join('')}
          </div>
          <div class="dg-recipe-box">
            <div>
              <strong>${activeRecipe.chords.map(c => c.symbol).join(' → ')}</strong>
              <span> · ${activeRecipe.vibe}</span>
              <p>${activeRecipe.tip}</p>
            </div>
            <div class="dg-recipe-actions">
              <button type="button" class="yt-mini-btn" id="cofPlayRecipeBtn">${this.isPlayingLoop ? '■ Stop' : '▶ Hear Loop'}</button>
              <button type="button" class="primary" id="cofPracticeRecipeBtn">Practice Triads →</button>
            </div>
          </div>
        </div>
      </div>

      ${renderInteractiveGymFretboard({
        minFret: minF,
        maxFret: maxF,
        fullNeck: this.getFullNeck(),
        highlightDots: notes,
        clickableCells: true,
        startViewBox: this.lastBoardViewBox,
        caption: `${selInfo.symbol} 3-String Triad (Click any fret to hear)`
      })}

      ${
        matchingSongs.length
          ? `<div class="dg-app-strip">
              <span class="fa-card-kicker" style="margin:0;">APPLY KEY OF ${dec.majorLabel} IN REAL SONGS</span>
              <div class="dg-app-links">
                ${matchingSongs
                  .map(
                    s => `<button type="button" class="dg-app-song-btn" data-dg-open-song="${s.id}">🎵 ${escapeText(s.title)} <span>Play →</span></button>`
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
    `;

    return { html, zoomRange: [minF, maxF] };
  }

  renderIntervalsTab() {
    const isQuiz = this.intervalMode === 'quiz';
    const fullNeck = this.getFullNeck();

    if (!isQuiz) {
      const spec = INTERVAL_BY_ID[this.selectedIntervalId] || INTERVAL_SPECS[1];
      const { s: rootS, f: rootF } = this.intervalRoot;
      const rootMidi = STRING_MIDI[rootS] + rootF;
      const rootName = NOTES[rootMidi % 12];
      const targets = computeIntervalTargets(rootS, rootF, spec.semi);
      const highlightDots = targets.map(t => ({ s: t.s, f: t.f, label: spec.short, tone: 'target' }));
      const allFrets = [rootF, ...targets.map(t => t.f)];
      const minF = Math.max(0, Math.min(...allFrets) - 2);
      const maxF = Math.min(15, Math.max(minF + 7, Math.max(...allFrets) + 2));

      const html = `
        <div class="dg-card">
          <div class="dg-gym-topbar">
            <div class="dg-mode-switch">
              <button type="button" class="yt-pill is-active" data-intv-mode="explore">🧭 Explore Shapes</button>
              <button type="button" class="yt-pill" data-intv-mode="quiz">🎯 Ear &amp; Neck Quiz (Interactive)</button>
            </div>
            <div class="dg-root-anchors">
              <span class="yt-ctrl-label">ROOT ANCHOR:</span>
              ${[
                { s: 5, f: 5, label: 'A (6E:5)' },
                { s: 4, f: 5, label: 'D (5A:5)' },
                { s: 3, f: 5, label: 'G (4D:5)' },
                { s: 2, f: 5, label: 'C (3G:5 · B-shift!)' }
              ]
                .map(
                  a => `<button type="button" class="yt-mini-btn ${a.s === rootS && a.f === rootF ? 'is-selected' : ''}" data-intv-anchor="${a.s}:${a.f}">${a.label}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="dg-interval-grid">
            ${INTERVAL_SPECS.map(
              sp => `<button type="button" class="dg-intv-card ${sp.id === spec.id ? 'is-selected' : ''}" data-intv-pick="${sp.id}">
                <strong>${sp.short}</strong>
                <span>${sp.name}</span>
              </button>`
            ).join('')}
          </div>

          <div class="dg-selected-callout">
            <strong>${spec.name} (${spec.short}) from ${rootName} (${STRING_NAMES[rootS]} fret ${rootF}):</strong> ${spec.shape}
            <div class="dg-callout-sub">${spec.vibe} · Click any fret on the board below to test its sound &amp; interval!</div>
            <div class="dg-callout-actions">
              <button type="button" class="primary" id="intvHearBtn">🔊 Hear Root → ${spec.short}</button>
            </div>
          </div>
        </div>

        ${renderInteractiveGymFretboard({
          minFret: minF,
          maxFret: maxF,
          fullNeck,
          rootDot: { s: rootS, f: rootF, label: rootName },
          highlightDots,
          clickableCells: true,
          startViewBox: this.lastBoardViewBox,
          caption: `Tap any fret to hear it relative to ${rootName}`
        })}
      `;
      return { html, zoomRange: [minF, maxF] };
    }

    // Active Recall Quiz Mode (Solo / FretGenius style!)
    const r = this.quizRound || createIntervalQuizRound();
    const highlightDots = [];
    if (r.status === 'correct') {
      r.targets.forEach(t => highlightDots.push({ s: t.s, f: t.f, label: r.interval.short, tone: 'hit' }));
    } else if (r.status === 'wrong' && r.lastAttempt) {
      highlightDots.push({ s: r.lastAttempt.s, f: r.lastAttempt.f, label: '✕', tone: 'wrong' });
    }
    const minF = Math.max(0, r.rootF - 3);
    const maxF = Math.min(15, Math.max(minF + 7, r.rootF + 4));

    const html = `
      <div class="dg-card dg-quiz-card">
        <div class="dg-gym-topbar">
          <div class="dg-mode-switch">
            <button type="button" class="yt-pill" data-intv-mode="explore">🧭 Explore Shapes</button>
            <button type="button" class="yt-pill is-active" data-intv-mode="quiz">🎯 Ear &amp; Neck Quiz</button>
          </div>
          <div class="dg-streak-pill">🔥 Streak: <strong>${this.quizStreak}</strong> · Best: <strong>${this.quizBest}</strong></div>
        </div>

        <div class="dg-quiz-prompt">
          <div>
            <div class="fa-card-kicker" style="margin:0;">FIND THIS INTERVAL ON THE NECK (CLICK FRET OR PLAY ON GUITAR)</div>
            <h3>Find the <span class="dg-quiz-target">${r.interval.name} (${r.interval.short})</span> from <span>${r.rootName}</span> (${STRING_NAMES[r.rootS]} fret ${r.rootF})</h3>
          </div>
          <div class="dg-quiz-actions">
            <button type="button" class="yt-mini-btn" id="quizReplayBtn">🔊 Replay Sound</button>
            <button type="button" class="primary" id="quizNextBtn">${r.status === 'correct' ? 'Next Challenge →' : 'Skip →'}</button>
          </div>
        </div>

        ${
          r.feedback
            ? `<div class="dg-quiz-feedback ${r.status === 'correct' ? 'is-hit' : 'is-miss'}">${escapeText(r.feedback)}</div>`
            : `<div class="dg-quiz-feedback">Listen to the two notes, spot the glowing teal Root (${r.rootName}), and click the matching fret on the fretboard below!</div>`
        }
      </div>

      ${renderInteractiveGymFretboard({
        minFret: minF,
        maxFret: maxF,
        fullNeck,
        rootDot: { s: r.rootS, f: r.rootF, label: r.rootName },
        highlightDots,
        clickableCells: true,
        startViewBox: this.lastBoardViewBox,
        caption: `Click the fret for ${r.interval.name} (${r.interval.short})`
      })}
    `;
    return { html, zoomRange: [minF, maxF] };
  }

  renderTriadsTab() {
    const strSet = TRIAD_STRING_SETS.find(s => s.id === this.triadStringSetId) || TRIAD_STRING_SETS[0];
    const inversions = computeTriadInversions(this.triadRoot, this.triadQuality, strSet.strings);
    const activeInv = inversions[this.selectedInversionIdx] || inversions[0];
    const chordTitle = `${NOTES[this.triadRoot]}${this.triadQuality === 'min' ? 'm' : ''}`;
    const fullNeck = this.getFullNeck();

    // When Full Neck is on, show ALL inversions simultaneously; when Zoomed, spotlight the selected inversion!
    const highlightDots = [];
    if (fullNeck) {
      inversions.forEach((inv, idx) => {
        const isSel = idx === this.selectedInversionIdx;
        inv.notes.forEach(n => {
          highlightDots.push({
            s: n.s,
            f: n.f,
            label: n.role === '1' ? n.noteName : n.role,
            tone: n.role === '1' ? 'root' : isSel ? 'target' : 'tone'
          });
        });
      });
    } else if (activeInv) {
      activeInv.notes.forEach(n => {
        highlightDots.push({
          s: n.s,
          f: n.f,
          label: `${n.noteName}`,
          tone: n.role === '1' ? 'root' : 'target'
        });
      });
    }

    const minF = activeInv ? activeInv.minFret : 0;
    const maxF = activeInv ? activeInv.maxFret : 10;
    const matchingSongs = findSongsApplyingChord(this.getSongs?.() || [], this.triadRoot, this.triadQuality);

    const html = `
      <div class="dg-card">
        <div class="dg-triad-controls">
          <div class="dg-ctrl-block">
            <span class="yt-ctrl-label">ROOT</span>
            <div class="fa-chord-chips">
              ${ROOT_CHOICES.slice(0, 8)
                .map(
                  rc => `<button type="button" class="fa-chord-chip ${rc.r === this.triadRoot ? 'is-active' : ''}" data-triad-root="${rc.r}">${rc.label}</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="dg-ctrl-block">
            <span class="yt-ctrl-label">QUALITY</span>
            <div class="dg-mode-switch">
              <button type="button" class="yt-pill ${this.triadQuality === 'maj' ? 'is-active' : ''}" data-triad-q="maj">Major</button>
              <button type="button" class="yt-pill ${this.triadQuality === 'min' ? 'is-active' : ''}" data-triad-q="min">Minor</button>
            </div>
          </div>
          <div class="dg-ctrl-block">
            <span class="yt-ctrl-label">STRING SET</span>
            <div class="dg-mode-switch">
              ${TRIAD_STRING_SETS.map(
                ss => `<button type="button" class="yt-pill ${ss.id === this.triadStringSetId ? 'is-active' : ''}" data-triad-set="${ss.id}">${ss.label}</button>`
              ).join('')}
            </div>
          </div>
        </div>

        <div class="fa-card-kicker" style="margin-top:14px;">CLICK ANY INVERSION TO STRUM &amp; SMOOTHLY ZOOM THE NECK</div>
        <div class="dg-inv-grid">
          ${inversions
            .map(
              (inv, idx) => `
              <button type="button" class="dg-inv-card ${idx === this.selectedInversionIdx ? 'is-selected' : ''}" data-triad-inv="${idx}">
                <span class="dg-deg">${inv.invName}</span>
                <strong>${chordTitle} · Frets ${inv.fretSummary}</strong>
                <em>${inv.roleSummary}</em>
                <small>${inv.bassHint}</small>
              </button>`
            )
            .join('')}
        </div>

        <div class="dg-vl-strip">
          <span class="yt-ctrl-label">VOICE-LEADING DRILLS (1-ZONE CHANGES):</span>
          ${VOICE_LEADING_DRILLS.map(
            d => `<button type="button" class="yt-mini-btn" data-vl-drill="${d.id}">🎯 ${d.label}</button>`
          ).join('')}
        </div>
      </div>

      ${renderInteractiveGymFretboard({
        minFret: minF,
        maxFret: maxF,
        fullNeck,
        highlightDots,
        clickableCells: true,
        startViewBox: this.lastBoardViewBox,
        caption: `${chordTitle} · ${activeInv?.invName || 'Triad'} on ${strSet.label}`
      })}

      ${
        matchingSongs.length
          ? `<div class="dg-app-strip">
              <span class="fa-card-kicker" style="margin:0;">APPLY ${chordTitle} TRIADS IN REAL SONGS</span>
              <div class="dg-app-links">
                ${matchingSongs
                  .map(
                    s => `<button type="button" class="dg-app-song-btn" data-dg-open-song="${s.id}">🎵 ${escapeText(s.title)} <span>Play →</span></button>`
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
    `;

    return { html, zoomRange: [minF, maxF] };
  }

  renderArpeggiosTab() {
    const seq = buildThreeLaneTriadSequence(this.arpRoot, this.arpQuality, {
      upAndDown: this.arpUpAndDown,
      includeSeventh: true
    });
    this.arpSeq = seq;
    const activeIdx = this.arpStepIdx >= 0 && this.arpStepIdx < seq.steps.length ? this.arpStepIdx : -1;
    const fullNeck = this.getFullNeck();
    const matchingSongs = findSongsApplyingChord(this.getSongs?.() || [], this.arpRoot, this.arpQuality);

    const html = `
      <div class="fa-shell">
        <div class="fa-top-card">
          <div class="fa-lanes-bar">
            <button type="button" class="primary" id="dgArpPlayBtn">${this.arpPlaying ? '■ Stop' : '▶ Play Arpeggio'}</button>
            <div class="fa-chord-chips">
              ${ROOT_CHOICES.slice(0, 8)
                .map(
                  rc => `<button type="button" class="fa-chord-chip ${rc.r === this.arpRoot ? 'is-active' : ''}" data-arp-root="${rc.r}">${rc.label}</button>`
                )
                .join('')}
            </div>
            <div class="dg-mode-switch">
              ${ARP_QUALITIES.map(
                aq => `<button type="button" class="yt-pill ${aq.q === this.arpQuality ? 'is-active' : ''}" data-arp-q="${aq.q}">${aq.label}</button>`
              ).join('')}
            </div>
            <button type="button" class="fa-pill-toggle ${this.arpLoop ? 'is-on' : ''}" id="dgArpLoopBtn">Loop</button>
            <button type="button" class="fa-pill-toggle ${this.arpUpAndDown ? 'is-on' : ''}" id="dgArpUpDownBtn">Up &amp; back down</button>
            <label class="dg-arp-bpm">
              <span>${this.arpBpm} BPM</span>
              <input type="range" id="dgArpBpmSlider" min="40" max="120" value="${this.arpBpm}" />
            </label>
          </div>
          ${renderInteractiveSvgTab(seq, activeIdx)}
          <p class="fa-caption">${seq.caption}</p>
        </div>

        <div class="fa-bottom-grid">
          ${renderZoomedLaneFretboard(seq, activeIdx, { fullNeck, startViewBox: this.lastBoardViewBox })}
          ${renderNowPlayingCard(
            seq,
            activeIdx,
            '<strong>3-Lane Mastery:</strong> Hear and see how Major, Minor, and 7th arpeggios repeat cleanly across <em>Lane 1 (E–A)</em>, <em>Lane 2 (D–G)</em>, and <em>Fast lane (B–e)</em>.'
          )}
        </div>
      </div>

      ${
        matchingSongs.length
          ? `<div class="dg-app-strip">
              <span class="fa-card-kicker" style="margin:0;">APPLY THIS ARPEGGIO IN REAL SONGS</span>
              <div class="dg-app-links">
                ${matchingSongs
                  .map(
                    s => `<button type="button" class="dg-app-song-btn" data-dg-open-song="${s.id}">🎵 ${escapeText(s.title)} <span>Play →</span></button>`
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }
    `;
    return { html, zoomRange: [seq.minFret, seq.maxFret] };
  }

  renderAdaptSongTab() {
    const saved = loadAdaptedSongs();
    const d = this.adaptDraft;
    const prev = d.preview;

    return `
      <div class="dg-adapt-grid">
        <div class="dg-card">
          <div class="fa-card-kicker" style="margin:0;">ADAPT ANY REAL SONG, CHORD SHEET OR ASCII TAB INTO AN INTERACTIVE LESSON</div>
          <p class="dg-adapt-intro">Paste chords &amp; lyrics from Ultimate Guitar, a plain chord chart (<code>G | D | Em | C</code>), or a 6-string ASCII TAB. We auto-decode the Key &amp; Roman numerals, map playable <code>4D–3G–2B</code> triads, and generate animated Follow-Along lessons.</p>

          <div class="dg-starter-row">
            <span class="yt-ctrl-label">TRY A 1-CLICK EXAMPLE:</span>
            ${ADAPT_STARTER_EXAMPLES.map(
              ex => `<button type="button" class="yt-mini-btn" data-adapt-example="${ex.id}">✨ ${escapeText(ex.label)}</button>`
            ).join('')}
          </div>

          <div class="dg-adapt-fields">
            <label>
              <span>Song Title</span>
              <input type="text" id="adaptTitleInput" value="${escapeText(d.title)}" placeholder="e.g. Wish You Were Here, Brown Eyed Girl..." />
            </label>
            <label>
              <span>Artist / Vibe</span>
              <input type="text" id="adaptArtistInput" value="${escapeText(d.artist)}" placeholder="e.g. Pink Floyd / Acoustic" />
            </label>
            <label style="max-width:110px;">
              <span>BPM</span>
              <input type="number" id="adaptBpmInput" min="48" max="160" value="${d.bpm}" />
            </label>
          </div>

          <label class="dg-adapt-block">
            <span>YouTube Backing Track URL (Optional — attached automatically to your lesson!)</span>
            <input type="url" id="adaptYtInput" value="${escapeText(d.youtubeUrl)}" placeholder="https://www.youtube.com/watch?v=..." />
          </label>

          <label class="dg-adapt-block">
            <span>Paste Chord Sheet (Lyrics + Chords), Chord Chart, or 6-String ASCII TAB</span>
            <textarea id="adaptRawInput" rows="9" placeholder="[Verse]&#10;G       D       Em      C&#10;Paste lyrics &amp; chords directly, or type G | D | Em | C, or paste 6-string e|---| TAB...">${escapeText(d.rawText)}</textarea>
          </label>

          ${d.error ? `<div class="song-error-banner" role="alert" style="margin-top:8px;">${escapeText(d.error)}</div>` : ''}

          <div class="dg-adapt-actions">
            <button type="button" class="yt-mini-btn" id="adaptAnalyzeBtn">🎯 Decode &amp; Preview</button>
            <button type="button" class="primary" id="adaptCreateBtn">✨ Create Lesson &amp; Open in Play →</button>
          </div>

          ${
            prev
              ? `<div class="dg-preview-card">
                  <div class="fa-card-kicker" style="margin:0;">AUTO-DECODED LESSON PREVIEW</div>
                  <div class="dg-preview-key"><strong>Detected Key:</strong> ${escapeText(prev.analysis.keyLabel)} · <strong>${prev.song.bars.length} bars</strong> across ${prev.song.sections.length} section(s)</div>
                  <div class="dg-roman-ribbon">
                    ${prev.analysis.romanNumerals
                      .slice(0, 8)
                      .map(
                        rn => `<span class="dg-roman-chip ${rn.diatonic ? '' : 'is-borrowed'}"><em>${rn.numeral}</em> <strong>${escapeText(rn.symbol)}</strong></span>`
                      )
                      .join('')}
                  </div>
                  <p>${escapeText(prev.analysis.insight)}</p>
                </div>`
              : ''
          }
        </div>

        <div class="dg-card">
          <div class="fa-card-kicker" style="margin:0;">MY ADAPTED SONG LESSONS (${saved.length})</div>
          ${
            !saved.length
              ? '<p class="dg-adapt-intro" style="margin-top:10px;">Your adapted songs appear here and inside <strong>Library &amp; Lab → Songs</strong> — saved right in your browser so you build your own custom guitar textbook.</p>'
              : `<div class="dg-saved-list">
                  ${saved
                    .map(
                      s => `<div class="dg-saved-row">
                        <div>
                          <strong>${escapeText(s.title)}</strong>
                          <div class="lib-row-sub">${escapeText(s.keyLabel)} · ${s.bpm} BPM</div>
                        </div>
                        <div class="dg-saved-actions">
                          <button type="button" class="yt-mini-btn" data-dg-practice-song="${s.id}">Practice</button>
                          <button type="button" class="primary" data-dg-open-song="${s.id}">Play</button>
                          <button type="button" class="yt-mini-btn" data-delete-adapted="${s.id}" title="Delete adapted song">✕</button>
                        </div>
                      </div>`
                    )
                    .join('')}
                </div>`
          }
        </div>
      </div>
    `;
  }

  // ============================================================================
  // EVENT WIRING
  // ============================================================================
  bindEvents() {
    this.container?.addEventListener('input', e => {
      if (e.target.id === 'dgArpBpmSlider') {
        this.arpBpm = Number(e.target.value) || 64;
        const lbl = this.container.querySelector('.dg-arp-bpm span');
        if (lbl) lbl.textContent = `${this.arpBpm} BPM`;
      } else if (e.target.id === 'adaptTitleInput') {
        this.adaptDraft.title = e.target.value;
      } else if (e.target.id === 'adaptArtistInput') {
        this.adaptDraft.artist = e.target.value;
      } else if (e.target.id === 'adaptBpmInput') {
        this.adaptDraft.bpm = Number(e.target.value) || 86;
      } else if (e.target.id === 'adaptYtInput') {
        this.adaptDraft.youtubeUrl = e.target.value;
      } else if (e.target.id === 'adaptRawInput') {
        this.adaptDraft.rawText = e.target.value;
      }
    });

    this.container?.addEventListener('click', e => {
      const target = e.target;

      // Sub-tab switching
      const tabBtn = target.closest('[data-dg-tab]');
      if (tabBtn) {
        this.openTab(tabBtn.dataset.dgTab);
        return;
      }

      // Full-neck toggle right on the fretboard header
      const neckMode = target.closest('[data-fa-neck-mode]');
      if (neckMode) {
        this.onToggleFullNeck?.(neckMode.dataset.faNeckMode === 'full');
        this.render();
        return;
      }

      // Open song in Play / Practice (Applications!)
      const openSong = target.closest('[data-dg-open-song]');
      if (openSong) {
        this.stopAllAudio();
        this.onOpenSongInPlay?.(openSong.dataset.dgOpenSong);
        return;
      }
      const pracSong = target.closest('[data-dg-practice-song]');
      if (pracSong) {
        this.stopAllAudio();
        this.onOpenSongInPractice?.(pracSong.dataset.dgPracticeSong);
        return;
      }

      // --- CIRCLE DECODER EVENTS ---
      if (target.closest('#cofRotateLeftBtn')) {
        this.keyIdx = (this.keyIdx + 11) % 12;
        const dec = decodeCircleKey(this.keyIdx);
        this.selectedChord = { r: dec.root, q: 'maj', degree: 'I' };
        this.strumChordSpec(dec.root, 'maj');
        this.render();
        return;
      }
      if (target.closest('#cofRotateRightBtn')) {
        this.keyIdx = (this.keyIdx + 1) % 12;
        const dec = decodeCircleKey(this.keyIdx);
        this.selectedChord = { r: dec.root, q: 'maj', degree: 'I' };
        this.strumChordSpec(dec.root, 'maj');
        this.render();
        return;
      }
      if (target.closest('#cofSyncSongBtn')) {
        this.syncDecoderToActiveSong(true);
        return;
      }
      const decoderChord = target.closest('[data-decoder-chord]');
      if (decoderChord) {
        const [rStr, q] = decoderChord.dataset.decoderChord.split(':');
        const r = Number(rStr) || 0;
        // Clicking an outer-ring wedge outside the current window rotates the wheel to that key!
        if (decoderChord.dataset.decoderKey !== undefined) {
          const clickedKey = Number(decoderChord.dataset.decoderKey);
          const dist = Math.min(Math.abs(clickedKey - this.keyIdx), 12 - Math.abs(clickedKey - this.keyIdx));
          if (dist > 1) {
            this.keyIdx = clickedKey;
          }
        }
        this.selectedChord = { r, q };
        this.strumChordSpec(r, q);
        this.render();
        return;
      }
      const recipeBtn = target.closest('[data-cof-recipe]');
      if (recipeBtn) {
        this.activeRecipeId = recipeBtn.dataset.cofRecipe;
        this.render();
        return;
      }
      if (target.closest('#cofPlayRecipeBtn')) {
        if (this.isPlayingLoop) {
          this.stopAllAudio();
          this.render();
        } else {
          this.playDecoderRecipe(this.activeRecipeId);
        }
        return;
      }
      if (target.closest('#cofPracticeRecipeBtn')) {
        this.stopAllAudio();
        const dec = decodeCircleKey(this.keyIdx);
        const rec = dec.progressions.find(p => p.id === this.activeRecipeId) || dec.progressions[0];
        this.onPracticeProgression?.({
          title: `${dec.majorLabel} Decoder: ${rec.chords.map(c => c.symbol).join(' → ')}`,
          chords: rec.chords.map(c => ({ r: c.r, q: c.q })),
          anchorFret: 5
        });
        return;
      }
      if (target.closest('#cofSendToTriadsBtn')) {
        this.triadRoot = this.selectedChord.r;
        this.triadQuality = this.selectedChord.q === 'min' ? 'min' : 'maj';
        this.selectedInversionIdx = 0;
        this.openTab('triads');
        return;
      }
      if (target.closest('#cofSendToArpBtn')) {
        this.arpRoot = this.selectedChord.r;
        this.arpQuality = this.selectedChord.q === 'min' ? 'min' : 'maj';
        this.arpStepIdx = -1;
        this.openTab('arpeggios');
        return;
      }

      // --- INTERVAL GYM EVENTS ---
      const intvModeBtn = target.closest('[data-intv-mode]');
      if (intvModeBtn) {
        this.intervalMode = intvModeBtn.dataset.intvMode;
        if (this.intervalMode === 'quiz') {
          this.quizRound = createIntervalQuizRound();
          this.playIntervalSound(this.quizRound.rootS, this.quizRound.rootF, this.quizRound.interval.semi);
        }
        this.render();
        return;
      }
      const intvAnchor = target.closest('[data-intv-anchor]');
      if (intvAnchor) {
        const [s, f] = intvAnchor.dataset.intvAnchor.split(':').map(Number);
        this.intervalRoot = { s, f };
        const spec = INTERVAL_BY_ID[this.selectedIntervalId] || INTERVAL_SPECS[1];
        this.playIntervalSound(s, f, spec.semi);
        this.render();
        return;
      }
      const intvPick = target.closest('[data-intv-pick]');
      if (intvPick) {
        this.selectedIntervalId = intvPick.dataset.intvPick;
        const spec = INTERVAL_BY_ID[this.selectedIntervalId];
        if (spec) this.playIntervalSound(this.intervalRoot.s, this.intervalRoot.f, spec.semi);
        this.render();
        return;
      }
      if (target.closest('#intvHearBtn')) {
        const spec = INTERVAL_BY_ID[this.selectedIntervalId] || INTERVAL_SPECS[1];
        this.playIntervalSound(this.intervalRoot.s, this.intervalRoot.f, spec.semi);
        return;
      }
      if (target.closest('#quizReplayBtn') && this.quizRound) {
        this.playIntervalSound(this.quizRound.rootS, this.quizRound.rootF, this.quizRound.interval.semi);
        return;
      }
      if (target.closest('#quizNextBtn')) {
        this.quizRound = createIntervalQuizRound(this.quizRound?.interval?.id);
        this.playIntervalSound(this.quizRound.rootS, this.quizRound.rootF, this.quizRound.interval.semi);
        this.render();
        return;
      }

      // Clickable fretboard cell in Decoder / Interval Gym / Triad Gym!
      const gymFret = target.closest('[data-gym-fret]');
      if (gymFret) {
        const [s, f] = gymFret.dataset.gymFret.split(':').map(Number);
        const midi = STRING_MIDI[s] + f;
        if (this.ensureAudioReady) this.ensureAudioReady();
        if (this.playNote) this.playNote(midi, 0, 1.5, 0.25, { s, f, fromClick: true });

        if (this.activeTab === 'intervals' && this.intervalMode === 'quiz' && this.quizRound) {
          const res = evaluateIntervalAttempt(this.quizRound, { s, f });
          if (res.hit) {
            this.quizRound.status = 'correct';
            this.quizRound.feedback = res.message;
            this.quizRound.lastAttempt = { s, f };
            this.quizStreak++;
            this.quizBest = Math.max(this.quizBest, this.quizStreak);
          } else {
            this.quizRound.status = 'wrong';
            this.quizRound.feedback = res.message;
            this.quizRound.lastAttempt = { s, f };
            this.quizStreak = 0;
          }
          this.render();
        } else if (this.onLiveReadout) {
          this.onLiveReadout(`${STRING_NAMES[s]} fret ${f} — ${NOTES[midi % 12]}`);
        }
        return;
      }

      // --- TRIAD GYM EVENTS ---
      const trRoot = target.closest('[data-triad-root]');
      if (trRoot) {
        this.triadRoot = Number(trRoot.dataset.triadRoot) || 0;
        this.selectedInversionIdx = 0;
        this.strumChordSpec(this.triadRoot, this.triadQuality);
        this.render();
        return;
      }
      const trQ = target.closest('[data-triad-q]');
      if (trQ) {
        this.triadQuality = trQ.dataset.triadQ;
        this.selectedInversionIdx = 0;
        this.strumChordSpec(this.triadRoot, this.triadQuality);
        this.render();
        return;
      }
      const trSet = target.closest('[data-triad-set]');
      if (trSet) {
        this.triadStringSetId = trSet.dataset.triadSet;
        this.selectedInversionIdx = 0;
        this.render();
        return;
      }
      const trInv = target.closest('[data-triad-inv]');
      if (trInv) {
        this.selectedInversionIdx = Number(trInv.dataset.triadInv) || 0;
        const ss = TRIAD_STRING_SETS.find(s => s.id === this.triadStringSetId) || TRIAD_STRING_SETS[0];
        const invs = computeTriadInversions(this.triadRoot, this.triadQuality, ss.strings);
        const chosen = invs[this.selectedInversionIdx];
        if (chosen && this.strumNotes) {
          if (this.ensureAudioReady) this.ensureAudioReady();
          this.strumNotes(chosen.notes, 1.9, 0.25, 0.03);
        }
        this.render();
        return;
      }
      const vlDrill = target.closest('[data-vl-drill]');
      if (vlDrill) {
        const drill = VOICE_LEADING_DRILLS.find(d => d.id === vlDrill.dataset.vlDrill);
        if (drill) {
          this.onPracticeProgression?.({
            title: `Triad Voice Leading: ${drill.label}`,
            chords: drill.chords,
            anchorFret: drill.anchorFret
          });
        }
        return;
      }

      // --- ARPEGGIO STUDIO EVENTS ---
      if (target.closest('#dgArpPlayBtn')) {
        if (this.arpPlaying) {
          this.stopAllAudio();
          this.render();
        } else {
          this.startArpeggioPlayback();
        }
        return;
      }
      const arpRoot = target.closest('[data-arp-root]');
      if (arpRoot) {
        this.stopAllAudio();
        this.arpRoot = Number(arpRoot.dataset.arpRoot) || 0;
        this.arpStepIdx = -1;
        this.render();
        return;
      }
      const arpQ = target.closest('[data-arp-q]');
      if (arpQ) {
        this.stopAllAudio();
        this.arpQuality = arpQ.dataset.arpQ;
        this.arpStepIdx = -1;
        this.render();
        return;
      }
      if (target.closest('#dgArpLoopBtn')) {
        this.arpLoop = !this.arpLoop;
        this.render();
        return;
      }
      if (target.closest('#dgArpUpDownBtn')) {
        this.stopAllAudio();
        this.arpUpAndDown = !this.arpUpAndDown;
        this.arpStepIdx = -1;
        this.render();
        return;
      }
      const faStep = target.closest('[data-fa-step]');
      if (faStep && this.arpSeq) {
        const idx = Number(faStep.dataset.faStep);
        const step = this.arpSeq.steps[idx];
        if (step) {
          this.stopAllAudio();
          this.arpStepIdx = idx;
          if (this.ensureAudioReady) this.ensureAudioReady();
          step.notes.forEach((n, i) => this.playNote?.(n.midi, i * 0.02, 1.4, 0.25, { s: n.s, f: n.f }));
          syncFollowAlongInPlace(this.container, this.arpSeq, idx, { fullNeck: this.getFullNeck() });
        }
        return;
      }
      const faGroup = target.closest('[data-fa-play-group]');
      if (faGroup && this.arpSeq) {
        const grp = this.arpSeq.groups[Number(faGroup.dataset.faPlayGroup)];
        if (grp?.stepIndices?.length) {
          this.stopAllAudio();
          if (this.ensureAudioReady) this.ensureAudioReady();
          const stepMs = 280;
          grp.stepIndices.forEach((sIdx, i) => {
            const tid = setTimeout(() => {
              const st = this.arpSeq.steps[sIdx];
              if (!st) return;
              this.arpStepIdx = sIdx;
              st.notes.forEach(n => this.playNote?.(n.midi, 0, 1.0, 0.24, { s: n.s, f: n.f }));
              syncFollowAlongInPlace(this.container, this.arpSeq, sIdx, { fullNeck: this.getFullNeck() });
            }, i * stepMs);
            this.arpTimers.push(tid);
          });
        }
        return;
      }

      // --- ADAPT ANY SONG EVENTS ---
      const adaptEx = target.closest('[data-adapt-example]');
      if (adaptEx) {
        const ex = ADAPT_STARTER_EXAMPLES.find(x => x.id === adaptEx.dataset.adaptExample);
        if (ex) {
          this.adaptDraft.title = ex.title;
          this.adaptDraft.artist = ex.artist;
          this.adaptDraft.bpm = ex.bpm;
          this.adaptDraft.rawText = ex.rawText;
          this.adaptDraft.error = '';
          const res = adaptSongToLesson(this.adaptDraft);
          this.adaptDraft.preview = res.error ? null : res;
          this.render();
        }
        return;
      }
      if (target.closest('#adaptAnalyzeBtn')) {
        const res = adaptSongToLesson(this.adaptDraft);
        if (res.error) {
          this.adaptDraft.error = res.error;
          this.adaptDraft.preview = null;
        } else {
          this.adaptDraft.error = '';
          this.adaptDraft.preview = res;
        }
        this.render();
        return;
      }
      if (target.closest('#adaptCreateBtn')) {
        const res = adaptSongToLesson(this.adaptDraft);
        if (res.error) {
          this.adaptDraft.error = res.error;
          this.adaptDraft.preview = null;
          this.render();
          return;
        }
        saveAdaptedSong(res.song);
        this.adaptDraft.error = '';
        this.adaptDraft.preview = res;
        this.onSongAdapted?.(res.song);
        return;
      }
      const delAdapted = target.closest('[data-delete-adapted]');
      if (delAdapted) {
        const id = delAdapted.dataset.deleteAdapted;
        deleteAdaptedSong(id);
        this.onSongDeleted?.(id);
        this.render();
      }
    });
  }
}
