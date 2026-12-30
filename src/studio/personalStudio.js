// @ts-check
import {
  NOTES,
  QUALITIES,
  STRING_MIDI,
  STRING_NAMES,
  computeVoiceLeadingChain,
  buildVoiceLeadingBreakdown
} from '../theory/fretboardSolver.js';
import {
  GRIP_STYLES,
  LEARNING_GOALS,
  getItemMastery,
  getMasteryBadgeMeta,
  getSongUnlockSkills,
  getMasterySummary,
  recordPracticeCheckIn,
  saveMasteryState
} from '../state/masteryStore.js';
import { STYLE_CATEGORIES, LICKS_BY_STYLE } from '../lessons/licksLibrary.js';
import { LESSONS_BY_STAGE } from '../lessons/curriculum.js';
import { analyzeNoteAgainstChord, parseChordProgressionText } from '../songs/chordParser.js';
import {
  YouTubeBackingController,
  renderYouTubeBackingPanel,
  renderYouTubeHeaderHtml,
  renderYouTubeControlsHtml,
  parseTimecode
} from './youtubeBacking.js';
import { escapeText } from '../songs/songWorkbench.js';
import { chordLabel, gripDiagrams, motionCue } from './score.js';
import { playPosition, passageIndices, practicePassage, rememberLocalSong, localSongLink } from './passage.js';
import { renderBarsToAsciiTab, SONG_LANES } from '../songs/songLibrary.js';
import { analyzeProgression } from '../theory/harmonyDecoder.js';
import {
  buildThreeLaneTriadSequence,
  buildChordChangeSequence,
  buildLickSequence,
  buildSongSectionSequence,
  renderInteractiveSvgTab,
  renderZoomedLaneFretboard,
  renderNowPlayingCard,
  computeFretboardViewBox,
  animateFretboardViewBox,
  animateTabPlayhead,
  syncFollowAlongInPlace
} from './followAlong.js';

/**
 * Orchestrates the calm, uncluttered 3-mode Personal Studio:
 *  - Mode 1: My Path (Personal home, profile, active song + unlock skills, real mastery map)
 *  - Mode 2: Practice (Distraction-free single-skill rep room with BPM check-in & mastery saving)
 *  - Mode 3: Play (Clean lap-readable music stand for enjoying songs with zero exercise clutter)
 * Plus an on-demand Library & Lab modal drawer for browsing all Songs, Licks, Lessons & Workout.
 */
export class PersonalStudioController {
  constructor({
    pathContainer,
    practiceContainer,
    playContainer,
    ytDockContainer,
    libraryModal,
    masteryStore,
    songWorkbench,
    getAppState,
    getFretboardModel,
    ensureAudioReady,
    startCountIn,
    playNote,
    strumNotes,
    playBandBackingBeat,
    clearAudioTimers,
    onApplyGripStyle,
    onModeChange,
    onFullNeckChange,
    onOpenDecoder,
    onOpenLegacyLab,
    onOpenWorkout,
    onLiveReadout,
    onRenderFretboard,
    getStyleMirrorSummary,
    getStyleMirrorMarkdown,
    onResetStyleMirror
  }) {
    this.pathContainer = pathContainer;
    this.practiceContainer = practiceContainer;
    this.playContainer = playContainer;
    this.ytDockContainer = ytDockContainer || null;
    this.libraryModal = libraryModal;
    this.masteryStore = masteryStore;
    this.songWorkbench = songWorkbench;
    this.songWorkbench.onAudioStateChange = () => {
      if (this.getAppState().appMode === 'play') this.renderPlay();
    };
    this.songWorkbench.onBeat = beat => {
      this.playContainer?.querySelectorAll('[data-play-beat]').forEach((el, i) => {
        el.classList.toggle('active', i === beat);
      });
    };
    this.songWorkbench.onEvent = ({ barIdx, evIdx, durMs }) => {
      if (this.getAppState().appMode !== 'play') return;
      const seq = this.followAlongSeq;
      if (!seq || seq.kind !== 'song' || !this.playShowTab) return;
      const idx = seq.steps.findIndex(s => s.barIdx === barIdx && s.evIdx === evIdx);
      if (idx >= 0) {
        this.followAlongStepIdx = idx;
        this.updateFollowAlongLive(this.playContainer, idx, Math.round(durMs * 0.95));
      }
    };
    this.songWorkbench.onCountInBeat = (beat, total) => {
      const badge = this.playContainer?.querySelector('#playCountInBadge');
      if (!badge) return;
      badge.hidden = !beat;
      if (beat) badge.textContent = `Count in · ${beat} / ${total}`;
    };
    this.getAppState = getAppState;
    this.getFretboardModel = getFretboardModel;
    this.ensureAudioReady = ensureAudioReady;
    this.startCountIn = startCountIn;
    this.playNote = playNote;
    this.strumNotes = strumNotes;
    this.playBandBackingBeat = playBandBackingBeat;
    this.clearAudioTimers = clearAudioTimers;
    this.onApplyGripStyle = onApplyGripStyle;
    this.onModeChange = onModeChange;
    this.onFullNeckChange = onFullNeckChange;
    this.onOpenDecoder = onOpenDecoder;
    this.onOpenLegacyLab = onOpenLegacyLab;
    this.onOpenWorkout = onOpenWorkout;
    this.onLiveReadout = onLiveReadout;
    this.onRenderFretboard = onRenderFretboard;
    this.getStyleMirrorSummary = getStyleMirrorSummary;
    this.getStyleMirrorMarkdown = getStyleMirrorMarkdown;
    this.onResetStyleMirror = onResetStyleMirror;

    // Active Practice session state (focused on ONE specific skill or lick)
    this.practiceItem = null;
    this.returnPoint = null;
    this.practicePlaying = false;
    this.practicePaused = false;
    this.practiceCountInOn = true;
    this.practiceCountInBeat = 0;
    this.practiceCancelCountIn = null;
    this.practiceChordIdx = 0;
    this.practiceBeatInBar = 0;
    this.practiceDisplayBeat = -1;
    this.practicePassBeats = 0;
    this.nextPracticeBpm = null;
    this.completedPracticeBpm = null;
    this.practiceTimerId = null;
    this.practiceLickTimers = [];
    this.practiceLickStepIdx = -1;
    this.practiceLickLoop = true;
    this.practiceFeedbackMsg = '';

    // Interactive Follow-Along state (SVG TAB + Animated Zoomed/Full 3-Lane Fretboard + Playhead)
    this.followAlongSeq = null;
    this.followAlongStepIdx = -1;
    this.followAlongTimers = [];
    this.lanesChord = { r: 0, q: 'maj' }; // Default C major (synced to active song's first chord when opening 3-Lane tab)
    this.lanesUpAndDown = false;
    this.lanesClickOn = true;
    this.faFullNeck = false;
    this.lastBoardViewBox = null;
    this.cancelBoardZoom = null;
    this.cancelPlayhead = null;

    // Play Stage clean drawer toggles
    this.showYouTubeBacking = false;
    this.youtubeBacking = new YouTubeBackingController({
      onStateChange: () => this.renderYouTubeDock(),
      onPlaying: () => {
        // Automatically stop built-in synth/band so YouTube drives the real backing track cleanly!
        if (this.songWorkbench?.isPlaying) this.songWorkbench.stop();
        if (this.practicePlaying) this.stopPractice(true);
        if (this.onLiveReadout) {
          this.onLiveReadout('▶ Jamming with YouTube Backing Track — built-in band muted');
        }
      }
    });
    this.practiceShowNeck = false;
    this.playShowNeck = false;
    try {
      this.playShowNeck = localStorage.getItem('gms.playNeck') === 'show';
      this.faFullNeck = this.playShowNeck;
    } catch {}
    this.playShowTab = true;
    this.playShowImport = false;
    this.playShowMirror = false;

    // Library modal tab
    this.libraryTab = 'songs'; // 'songs' | 'licks' | 'lab' | 'workout'
    this.librarySongLane = 'all';
    this.libraryQuery = '';

    this.bindEvents();
  }

  getActiveSong() {
    const songs = this.songWorkbench.songs || [];
    const targetId = this.masteryStore.profile.activeSongId;
    return songs.find(s => s.id === targetId) || songs[0];
  }

  missingSource() {
    const id = this.masteryStore.profile.activeSongId;
    return /^(audio|gp)-/.test(id) && !this.songWorkbench.songs.some(s => s.id === id);
  }

  practiceCurrentChange() {
    const song = this.songWorkbench.getActiveSong();
    if (this.missingSource() || (song.kind === 'audio' && !song.chartConfirmed)) return false;
    const position = playPosition(this.songWorkbench, song, this.playShowNeck);
    this.songWorkbench.stop();
    this.masteryStore.profile.activeSongId = song.id;
    saveMasteryState(this.masteryStore);
    const skill = practicePassage(song, position, this.masteryStore.profile.gripStyle);
    this.loadPracticeItem(skill, { ...position, detour: true });
    this.onModeChange?.('practice');
    return true;
  }

  returnToPlay(countIn = false) {
    const saved = this.returnPoint;
    if (!saved) return false;
    this.stopPractice(true);
    this.masteryStore.profile.activeSongId = saved.songId;
    saveMasteryState(this.masteryStore);
    this.playShowNeck = saved.showNeck;
    this.faFullNeck = saved.showNeck;
    this.onFullNeckChange?.(this.faFullNeck);
    const restored = this.songWorkbench.restorePosition(saved);
    this.onModeChange?.('play');
    if (restored && countIn) this.songWorkbench.play();
    this.renderPlay();
    return true;
  }

  ensurePracticeItem() {
    if (this.missingSource()) return null;
    const song = this.getActiveSong();
    if (this.practiceItem && this.practiceItem.sourceSongId === song?.id) return this.practiceItem;
    const unlocks = getSongUnlockSkills(song, this.masteryStore);
    if (unlocks[0]) {
      this.loadPracticeItem(unlocks[0]);
    }
    return this.practiceItem;
  }

  loadPracticeItem(skill, position = undefined) {
    this.stopPractice(true);
    this.completedPracticeBpm = null;
    this.practiceFeedbackMsg = '';
    const m = getItemMastery(this.masteryStore, skill.id, skill.targetBpm || 84);
    const initialBpm =
      m.bestCleanBpm && m.bestCleanBpm < (skill.targetBpm || 84)
        ? m.bestCleanBpm
        : skill.startBpm || Math.max(50, Math.round((skill.targetBpm || 84) * 0.72));

    const song = this.getActiveSong();
    // Song-linked Path and Library drills teach the opening passage.
    this.returnPoint = position === undefined && (song.kind !== 'audio' || song.chartConfirmed)
      ? playPosition(this.songWorkbench, song, this.playShowNeck, true) : position ?? null;
    if (this.returnPoint) rememberLocalSong(song, this.returnPoint);
    this.practiceItem = {
      ...skill,
      sourceSongId: song.id,
      beatsPerBar: skill.kind === 'changes' ? song.beatsPerBar || 4 : 4,
      bpm: Math.max(40, Math.min(130, Math.round(initialBpm))),
      targetBpm: skill.targetBpm || 84
    };
    this.practiceChordIdx = 0;
    this.practiceBeatInBar = 0;
    this.practiceLickStepIdx = -1;
    this.syncFretboardToPractice();
  }

  syncFretboardToPractice() {
    const item = this.practiceItem;
    if (!item) return;
    const st = this.getAppState();
    const grip = GRIP_STYLES[this.masteryStore.profile.gripStyle] || GRIP_STYLES.triads;

    if (item.kind === 'changes' && item.chords?.length) {
      st.stage = 'voiceleading';
      st.stringSet = grip.stringSet;
      st.progression = item.chords.map(c => ({ r: c.r, q: c.q }));
      st.activeChordIdx = this.practiceChordIdx % st.progression.length;
      st.voiceAnchorFret = item.anchorFret || 5;
      st.bpm = item.bpm;
      st.groovePattern = item.groovePattern || 'neosoul';
      st.loopPairOnly = false;
      st.songEarChallenge = false;
    } else if (item.kind === 'lick' && item.lick) {
      st.stage = 'licks';
      st.styleCategory = item.styleCategory || 'blues';
      st.lickIndexByStyle[st.styleCategory] = item.lickIndex ?? 0;
      st.root = item.lick.setup.root;
      st.quality = item.lick.setup.quality;
      st.voiceAnchorFret = item.lick.setup.voiceAnchorFret;
      st.bpm = item.bpm;
      st.groovePattern = item.lick.setup.groovePattern || 'blues';
      st.songEarChallenge = false;
    }
    if (this.onRenderFretboard) this.onRenderFretboard();
  }

  // The count-in and each full pass have a single tempo. Edits change only
  // the following pass, including when a lick's notes are already scheduled.
  setPracticeTempo(value) {
    const item = this.practiceItem;
    if (!item || !Number.isFinite(value)) return;
    const bpm = Math.max(40, Math.min(130, Math.round(value)));
    if (this.practicePlaying) {
      this.nextPracticeBpm = bpm === item.bpm ? null : bpm;
    } else {
      item.bpm = bpm;
      this.getAppState().bpm = bpm;
    }
    this.updatePracticeTempoControls();
  }

  updatePracticeTempoControls() {
    const item = this.practiceItem;
    const panel = this.practiceContainer;
    if (!item || !panel) return;
    const slider = panel.querySelector('#practiceBpmSlider');
    if (slider) slider.value = String(this.nextPracticeBpm ?? item.bpm);
    const label = panel.querySelector('.practice-bpm-stepper strong');
    if (label) label.textContent = this.nextPracticeBpm
      ? `${item.bpm} BPM · next pass ${this.nextPracticeBpm} BPM`
      : `${item.bpm} BPM`;
    const completed = this.completedPracticeBpm;
    const clean = panel.querySelector('[data-checkin-outcome="clean"]');
    if (clean) {
      clean.disabled = completed === null;
      clean.textContent = completed === null ? 'Finish a pass to log' : `Clean at ${completed} BPM`;
    }
    const master = panel.querySelector('[data-checkin-outcome="mastered"]');
    if (master) master.disabled = completed === null || completed < item.targetBpm;
  }

  applyNextPracticeTempo() {
    if (this.nextPracticeBpm === null || !this.practiceItem) return;
    this.practiceItem.bpm = this.nextPracticeBpm;
    this.getAppState().bpm = this.nextPracticeBpm;
    this.nextPracticeBpm = null;
  }

  completePracticePass() {
    this.completedPracticeBpm = this.practiceItem.bpm;
    this.practicePassBeats = 0;
    this.applyNextPracticeTempo();
    this.updatePracticeTempoControls();
  }

  clearPracticeTimers() {
    if (this.practiceCancelCountIn) {
      this.practiceCancelCountIn();
      this.practiceCancelCountIn = null;
    }
    this.practiceCountInBeat = 0;
    if (this.practiceTimerId) {
      clearTimeout(this.practiceTimerId);
      this.practiceTimerId = null;
    }
    this.practiceLickTimers.forEach(id => clearTimeout(id));
    this.practiceLickTimers = [];
    this.clearFollowAlongTimers();
    if (this.clearAudioTimers) this.clearAudioTimers();
  }

  clearFollowAlongTimers() {
    this.followAlongTimers.forEach(id => clearTimeout(id));
    this.followAlongTimers = [];
    if (this.cancelPlayhead) {
      this.cancelPlayhead();
      this.cancelPlayhead = null;
    }
  }

  /**
   * Toggles the persistent YouTube Backing Track dock in Play or Practice without tearing down the iframe!
   */
  toggleYouTubeBacking(forceOpen = null) {
    this.showYouTubeBacking = typeof forceOpen === 'boolean' ? forceOpen : !this.showYouTubeBacking;
    this.renderYouTubeDock();
    const mode = this.getAppState().appMode;
    if (mode === 'practice') this.renderPractice();
    else if (mode === 'play') this.renderPlay();
  }

  /**
   * Renders or updates the persistent sibling `#ytBackingDock` while keeping `#ytPlayerSlot`'s iframe alive!
   */
  renderYouTubeDock() {
    const dock = this.ytDockContainer;
    if (!dock) return;
    const mode = this.getAppState().appMode;
    const allowed = mode === 'practice' || mode === 'play';
    const song = mode === 'play' ? this.songWorkbench.getActiveSong() : this.getActiveSong();
    const contextKey = song?.id || 'default-jam';
    this.youtubeBacking.syncContext(contextKey);

    dock.hidden = !(allowed && this.showYouTubeBacking);
    if (dock.hidden) return;

    const pItem = mode === 'practice' ? this.practiceItem : null;
    const hasCard = Boolean(dock.querySelector?.('#ytBackingCard'));
    if (!hasCard) {
      dock.innerHTML = renderYouTubeBackingPanel({
        yt: this.youtubeBacking,
        song,
        practiceItem: pItem,
        escapeText
      });
    } else {
      const headerSlot = dock.querySelector('#ytHeaderSlot');
      const stageGrid = dock.querySelector('#ytStageGrid');
      const controlsSlot = dock.querySelector('#ytControlsSlot');
      const activeId = typeof document !== 'undefined' ? document.activeElement?.id : '';
      if (headerSlot && activeId !== 'ytUrlInput') {
        headerSlot.innerHTML = renderYouTubeHeaderHtml({
          yt: this.youtubeBacking,
          song,
          practiceItem: pItem,
          escapeText
        });
      }
      if (stageGrid) stageGrid.hidden = !this.youtubeBacking.videoId;
      if (controlsSlot && this.youtubeBacking.videoId && !['ytLoopAInput', 'ytLoopBInput', 'ytCustomChordsInput'].includes(activeId)) {
        controlsSlot.innerHTML = renderYouTubeControlsHtml({ yt: this.youtubeBacking });
      }
    }

    if (this.youtubeBacking.videoId) {
      const playerSlot = dock.querySelector?.('#ytPlayerSlot');
      if (playerSlot) this.youtubeBacking.mountInto(playerSlot);
    }
  }

  /**
   * Smoothly animates the 3-Lane SVG Fretboard viewBox from its previous position to the active sequence's
   * Zoomed window (or Full 0–15 Neck).
   */
  syncBoardZoom(container, seq, durationMs = 420) {
    if (!container || !seq) return;
    if (this.cancelBoardZoom) {
      this.cancelBoardZoom();
      this.cancelBoardZoom = null;
    }
    const targetBox = computeFretboardViewBox(seq.minFret, seq.maxFret, this.faFullNeck);
    const svgEl = container.querySelector?.('#faBoardSvg');
    if (svgEl && typeof svgEl.getAttribute === 'function') {
      this.cancelBoardZoom = animateFretboardViewBox(svgEl, targetBox, durationMs);
    }
    this.lastBoardViewBox = targetBox;
  }

  /**
   * Updates Follow-Along TAB, 3-Lane Fretboard dots, NOW PLAYING card, and smooth playhead glide
   * completely in-place (zero innerHTML teardown!).
   */
  updateFollowAlongLive(container, stepIdx, glideMs = 0) {
    if (!container || !this.followAlongSeq) return false;
    const svgEl = container.querySelector?.('#faBoardSvg');
    const hasRealDom = Boolean(svgEl && typeof svgEl.getAttribute === 'function');
    const res = syncFollowAlongInPlace(container, this.followAlongSeq, stepIdx, { fullNeck: this.faFullNeck });
    if (this.cancelPlayhead) {
      this.cancelPlayhead();
      this.cancelPlayhead = null;
    }
    if (res && res.activeStepX !== null) {
      const toX = glideMs > 20 && res.nextStepX !== null ? res.nextStepX : res.activeStepX;
      this.cancelPlayhead = animateTabPlayhead(container, res.activeStepX, toX, glideMs);
    }
    return hasRealDom;
  }

  /**
   * Effortlessly toggles the 3-Lane SVG Fretboard between Zoomed (active frets) and Full Neck (0–15)
   * with a smooth 420ms viewBox zoom animation.
   */
  toggleFullNeck(forceFull = null) {
    const next = typeof forceFull === 'boolean' ? forceFull : !this.faFullNeck;
    const mode = this.getAppState().appMode;
    const activeContainer =
      mode === 'practice' ? this.practiceContainer : mode === 'play' ? this.playContainer : null;

    // Capture live viewBox mid-flight so rapid toggles reverse smoothly without snapping
    const liveSvg = activeContainer?.querySelector?.('#faBoardSvg');
    if (liveSvg && typeof liveSvg.getAttribute === 'function') {
      const cur = (liveSvg.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
      if (cur.length === 4 && cur.every(Number.isFinite)) {
        this.lastBoardViewBox = cur;
      }
    }

    this.faFullNeck = next;
    this.playShowNeck = next;
    this.practiceShowNeck = next;
    try { localStorage.setItem('gms.playNeck', next ? 'show' : 'hide'); } catch {}
    this.onFullNeckChange?.(next);

    if (mode === 'practice') {
      this.renderPractice();
    } else if (mode === 'play') {
      if (!this.playShowTab || this.songWorkbench.getActiveSong()?.kind === 'audio') {
        this.onModeChange?.('play');
      } else {
        this.renderPlay();
      }
    }
  }

  /**
   * Called when Play advances to a new bar during playback. If the bar is inside the currently
   * rendered 4-bar Follow-Along window, updates the header & bar strip in-place so the SVG TAB
   * playhead and fretboard never flicker or tear down mid-song!
   */
  syncPlayBarInPlace() {
    if (this.getAppState().appMode !== 'play') return false;
    const song = this.songWorkbench.getActiveSong();
    const seq = this.followAlongSeq;
    const activeBarIdx = this.songWorkbench.activeBarIdx;
    const svgEl = this.playContainer?.querySelector?.('#faBoardSvg');
    const inCurrentWindow =
      Boolean(svgEl && typeof svgEl.getAttribute === 'function') &&
      this.playShowTab &&
      song?.kind !== 'audio' &&
      seq?.kind === 'song' &&
      seq.groups?.some(g => g.barIdx === activeBarIdx);

    if (!this.songWorkbench.isPlaying || !inCurrentWindow) {
      this.renderPlay();
      return false;
    }

    const activeBar = song.bars[activeBarIdx] || song.bars[0];
    const position = playPosition(this.songWorkbench, song, this.playShowNeck);
    const [, nextBarIdx] = passageIndices(position, song);
    const nextBar = song.bars[nextBarIdx] || activeBar;

    const giant = this.playContainer.querySelector('#playGiantChord');
    const nextEl = this.playContainer.querySelector('#playNextChord');
    const nowLbl = this.playContainer.querySelector('.play-now-box .play-box-label');
    const nextLbl = this.playContainer.querySelector('.play-next-box .play-box-label');
    if (giant) giant.textContent = activeBar.chord.symbol;
    if (nextEl) nextEl.textContent = nextBar.chord.symbol;
    if (nowLbl) nowLbl.textContent = `NOW PLAYING · BAR ${activeBar.barNum}`;
    if (nextLbl) nextLbl.textContent = `COMING NEXT · BAR ${nextBar.barNum}`;
    this.playContainer.querySelectorAll('[data-play-bar]').forEach(el => {
      el.classList.toggle('active-bar', Number(el.dataset.playBar) === activeBarIdx);
    });
    return true;
  }

  /**
   * Plays a single Follow-Along TAB step (or chord strum) and lights up the SVG TAB + Zoomed 3-Lane Fretboard.
   */
  selectFollowAlongStep(stepIdx, fromMode = null) {
    const seq = this.followAlongSeq;
    if (!seq || !seq.steps?.length) return;
    const wrapped = ((stepIdx % seq.steps.length) + seq.steps.length) % seq.steps.length;
    const step = seq.steps[wrapped];
    if (!step) return;

    this.clearFollowAlongTimers();
    if (this.ensureAudioReady) this.ensureAudioReady();
    this.followAlongStepIdx = wrapped;

    const st = this.getAppState();
    st.pausedLitNotes = step.notes.map(n => ({ s: n.s, f: n.f, midi: n.midi }));
    step.notes.forEach((n, i) => {
      if (this.playNote) this.playNote(n.midi, i * 0.024, 1.5, 0.25, { s: n.s, f: n.f, fromClick: true });
    });

    const mode = fromMode || st.appMode;
    const targetContainer = mode === 'practice' ? this.practiceContainer : mode === 'play' ? this.playContainer : null;
    if (!this.updateFollowAlongLive(targetContainer, wrapped, 0)) {
      if (mode === 'practice') this.renderPractice();
      else if (mode === 'play') this.renderPlay();
    }
    if (this.onRenderFretboard) this.onRenderFretboard();
  }

  /**
   * Auditions one chunk (Lane 1 / Lane 2 / Fast lane, or Bar 1 / Bar 2, or Phrase 1) sequentially
   * with smooth 60fps playhead glide!
   */
  playFollowAlongGroup(groupIdx, fromMode = null) {
    const seq = this.followAlongSeq;
    const group = seq?.groups?.[groupIdx];
    if (!seq || !group || !group.stepIndices?.length) return;

    this.clearFollowAlongTimers();
    if (this.ensureAudioReady) this.ensureAudioReady();
    const bpm = this.practiceItem?.bpm || this.songWorkbench?.getActiveSong()?.bpm || 72;
    const stepMs = Math.max(190, Math.round((60 / Math.max(40, bpm)) * 500));
    const mode = fromMode || this.getAppState().appMode;
    const targetContainer = mode === 'practice' ? this.practiceContainer : mode === 'play' ? this.playContainer : null;

    group.stepIndices.forEach((sIdx, i) => {
      const tid = setTimeout(() => {
        const step = seq.steps[sIdx];
        if (!step) return;
        this.followAlongStepIdx = sIdx;
        step.notes.forEach((n, ni) => {
          if (this.playNote) this.playNote(n.midi, ni * 0.02, 1.1, 0.24, { s: n.s, f: n.f });
        });
        const glide = i < group.stepIndices.length - 1 ? Math.round(stepMs * 0.94) : 0;
        if (!this.updateFollowAlongLive(targetContainer, sIdx, glide)) {
          if (mode === 'practice') this.renderPractice();
          else if (mode === 'play') this.renderPlay();
        }
      }, i * stepMs);
      this.followAlongTimers.push(tid);
    });
  }

  /**
   * Steps forward/backward note-by-note using Left/Right Arrow keys.
   */
  stepFollowAlong(delta = 1) {
    if (!this.followAlongSeq?.steps?.length) return false;
    const nextIdx =
      this.followAlongStepIdx < 0
        ? (delta > 0 ? 0 : this.followAlongSeq.steps.length - 1)
        : this.followAlongStepIdx + delta;
    this.selectFollowAlongStep(nextIdx);
    return true;
  }

  /**
   * Schedules an interactive 3-Lane Arpeggio playback pass (with smooth playhead glide + Up & back down + Loop).
   */
  scheduleThreeLanePass() {
    if (!this.practicePlaying || this.practicePaused || !this.practiceItem || this.practiceItem.kind !== 'lanes') return;
    const seq = buildThreeLaneTriadSequence(this.lanesChord.r, this.lanesChord.q, {
      upAndDown: this.lanesUpAndDown
    });
    this.followAlongSeq = seq;
    const bpm = Math.max(40, this.practiceItem.bpm || 60);
    // Triplet / smooth eighth feel per note
    const noteMs = Math.round((60 / bpm) * 1000 / 2);

    seq.steps.forEach((step, idx) => {
      const tid = setTimeout(() => {
        if (!this.practicePlaying || this.practicePaused) return;
        this.followAlongStepIdx = idx;
        if (this.lanesClickOn && idx % 3 === 0 && this.playBandBackingBeat) {
          this.playBandBackingBeat({
            beatIdx: Math.floor(idx / 3) % 4,
            beatsPerChord: 4,
            groovePattern: 'drone',
            chord: this.lanesChord,
            playableVoicing: [],
            bpm,
            drumsEnabled: true
          });
        }
        step.notes.forEach(n => {
          if (this.playNote) this.playNote(n.midi, 0, Math.max(0.45, noteMs / 800), 0.25, { s: n.s, f: n.f });
        });
        const glide = idx < seq.steps.length - 1 ? Math.round(noteMs * 0.94) : Math.round(noteMs * 0.6);
        this.updateFollowAlongLive(this.practiceContainer, idx, glide);
      }, idx * noteMs);
      this.practiceLickTimers.push(tid);
    });

    const endTid = setTimeout(() => {
      if (!this.practicePlaying || this.practicePaused) return;
      this.completedPracticeBpm = this.practiceItem.bpm;
      if (this.practiceLickLoop) {
        this.applyNextPracticeTempo();
        const restTid = setTimeout(() => this.scheduleThreeLanePass(), Math.round(noteMs * 1.5));
        this.practiceLickTimers.push(restTid);
      } else {
        this.stopPractice();
      }
    }, seq.steps.length * noteMs + 120);
    this.practiceLickTimers.push(endTid);
  }

  stopPractice(skipRender = false) {
    this.practicePlaying = false;
    this.practicePaused = false;
    this.practiceDisplayBeat = -1;
    this.applyNextPracticeTempo();
    this.practiceLickStepIdx = -1;
    this.clearPracticeTimers();
    const st = this.getAppState();
    st.pausedLitNotes = [];
    if (!skipRender) {
      if (this.onRenderFretboard) this.onRenderFretboard();
      if (this.practiceItem) this.renderPractice();
    }
  }

  startPractice() {
    const item = this.ensurePracticeItem();
    if (!item || (this.getActiveSong()?.kind === 'audio' && !this.getActiveSong().chartConfirmed)) return;
    if (this.ensureAudioReady) this.ensureAudioReady();
    this.clearPracticeTimers();
    this.applyNextPracticeTempo();
    this.practiceDisplayBeat = -1;
    this.practicePassBeats = 0;
    this.practicePlaying = true;
    this.practicePaused = false;
    this.practiceBeatInBar = 0;
    this.syncFretboardToPractice();

    const beginLoop = () => {
      this.practiceCountInBeat = 0;
      this.practiceCancelCountIn = null;
      if (!this.practicePlaying || this.practicePaused) return;
      if (item.kind === 'changes') {
        this.renderPractice();
        this.stepPracticeChangeBeat();
      } else if (item.kind === 'lick') {
        this.schedulePracticeLickPass();
        this.renderPractice();
      } else if (item.kind === 'lanes') {
        this.scheduleThreeLanePass();
        this.renderPractice();
      }
    };

    if (this.practiceCountInOn && this.startCountIn) {
      this.practiceCountInBeat = 1;
      this.renderPractice();
      this.practiceCancelCountIn = this.startCountIn({
        beats: item.beatsPerBar,
        bpm: item.bpm,
        onBeat: (b, total) => {
          this.practiceCountInBeat = b;
          const badge = this.practiceContainer?.querySelector('#practiceCountInBadge');
          if (badge) {
            badge.hidden = false;
            badge.textContent = `Count in · ${b} / ${total}`;
          }
          if (this.onLiveReadout) this.onLiveReadout(`🔔 Count-in: ${b} / ${total} — Hands on the neck!`);
        },
        onDone: beginLoop
      });
    } else {
      beginLoop();
    }
  }

  togglePracticePause() {
    const item = this.practiceItem;
    if (!item) return false;
    if (!this.practicePlaying && !this.practicePaused) return false;

    if (!this.practicePaused) {
      this.practicePaused = true;
      this.clearPracticeTimers();
      const st = this.getAppState();
      const model = this.getFretboardModel();
      if (item.kind === 'changes') {
        st.pausedLitNotes = (model.playableVoicing || []).map(n => ({
          s: n.s,
          f: n.f,
          midi: STRING_MIDI[n.s] + n.f
        }));
      }
      if (this.onLiveReadout) this.onLiveReadout('Practice paused — notes frozen on the fretboard (Spacebar to resume)');
      if (this.onRenderFretboard) this.onRenderFretboard();
      this.renderPractice();
      return true;
    } else {
      this.practicePaused = false;
      this.practicePlaying = true;
      if (item.kind === 'changes') {
        this.stepPracticeChangeBeat();
      } else if (item.kind === 'lanes') {
        this.scheduleThreeLanePass();
      } else {
        this.schedulePracticeLickPass();
      }
      this.renderPractice();
      return true;
    }
  }

  stepPracticeChangeBeat(scheduledMs = performance.now()) {
    const now = performance.now();
    if (Math.abs(scheduledMs - now) > 100) scheduledMs = now;
    if (!this.practicePlaying || this.practicePaused || !this.practiceItem) return;
    const item = this.practiceItem;
    // Credit the full span, including the duration of its final beat.
    if (this.practicePassBeats === item.chords.length * item.beatsPerBar) this.completePracticePass();
    const due = scheduledMs + 60000 / item.bpm;
    this.practiceTimerId = setTimeout(() => this.stepPracticeChangeBeat(due),
      Math.max(0, Math.round(due - performance.now())));
    this.practiceDisplayBeat = this.practiceBeatInBar;
    this.practicePassBeats++;
    const st = this.getAppState();
    st.activeChordIdx = this.practiceChordIdx % item.chords.length;
    const model = this.getFretboardModel();

    if (this.practiceBeatInBar === 0) this.renderPracticeTransitionTip();

    // Play clean drums + bass + gentle beat-1 chord reference strum so player hears the triad clearly
    if (this.playBandBackingBeat) {
      this.playBandBackingBeat({
        beatIdx: this.practiceBeatInBar,
        barIndex: (item.barNumbers?.[this.practiceChordIdx] ?? this.practiceChordIdx + 1) - 1,
        beatsPerChord: item.beatsPerBar,
        groovePattern: item.groovePattern || 'neosoul',
        chord: model.activeChord,
        playableVoicing: model.playableVoicing,
        bpm: item.bpm,
        drumsEnabled: true
      });
    }
    if (this.practiceBeatInBar === 0 && this.strumNotes) {
      this.strumNotes(model.playableVoicing, (60 / item.bpm) * 3.2, 0.21, 0.01);
    }

    // Update live beat dots + active chord card + Follow-Along playhead & fretboard in-place!
    this.practiceContainer?.querySelectorAll('[data-practice-chord]').forEach(el => {
      el.classList.toggle('active-bar', Number(el.dataset.practiceChord) === st.activeChordIdx);
    });
    this.practiceContainer?.querySelectorAll('[data-practice-beat-dot]').forEach(el => {
      el.classList.toggle('active', Number(el.dataset.practiceBeatDot) === this.practiceBeatInBar);
    });
    if (this.followAlongSeq?.kind === 'changes') {
      const grp = this.followAlongSeq.groups?.[st.activeChordIdx];
      if (grp?.stepIndices?.length) {
        const beatStep = grp.stepIndices[Math.min(this.practiceBeatInBar, grp.stepIndices.length - 1)];
        this.followAlongStepIdx = beatStep;
        this.updateFollowAlongLive(this.practiceContainer, beatStep, Math.round((60000 / item.bpm) * 0.94));
      }
    }

    if (this.onRenderFretboard) this.onRenderFretboard();

    this.practiceBeatInBar++;
    if (this.practiceBeatInBar >= item.beatsPerBar) {
      this.practiceBeatInBar = 0;
      this.practiceChordIdx = (this.practiceChordIdx + 1) % item.chords.length;

    }
  }

  schedulePracticeLickPass() {
    if (!this.practicePlaying || this.practicePaused || !this.practiceItem?.lick) return;
    const item = this.practiceItem;
    const lick = item.lick;
    this.practiceLickTimers = [];
    const beatSec = 60 / Math.max(30, item.bpm);
    let maxEndSec = 0;

    lick.notes.forEach((n, idx) => {
      const delaySec = Math.max(0, n.beat * beatSec);
      const durSec = Math.max(0.32, n.dur * beatSec * 1.15);
      maxEndSec = Math.max(maxEndSec, delaySec + durSec);

      const tid = setTimeout(() => {
        if (!this.practicePlaying || this.practicePaused) return;
        this.practiceLickStepIdx = idx;
        const st = this.getAppState();
        const sameBeat = lick.notes.filter(sn => Math.abs(sn.beat - n.beat) < 0.03);
        st.pausedLitNotes = sameBeat.map(sn => ({ s: sn.s, f: sn.f, midi: STRING_MIDI[sn.s] + sn.f }));
        this.playNote(STRING_MIDI[n.s] + n.f, 0, durSec, 0.24, { s: n.s, f: n.f });

        this.practiceContainer?.querySelectorAll('[data-practice-lick-step]').forEach(el => {
          const sIdx = Number(el.dataset.practiceLickStep);
          const cn = lick.notes[sIdx];
          el.classList.toggle('playing', Boolean(cn && Math.abs(cn.beat - n.beat) < 0.03));
        });
        if (this.followAlongSeq?.kind === 'lick') {
          const faIdx = this.followAlongSeq.steps.findIndex(s => Math.abs((s.beat ?? -99) - n.beat) < 0.03);
          if (faIdx >= 0) {
            this.followAlongStepIdx = faIdx;
            const nextStep = this.followAlongSeq.steps[faIdx + 1];
            const glideMs = nextStep
              ? Math.max(90, Math.round(((nextStep.beat ?? n.beat) - n.beat) * beatSec * 940))
              : Math.round(durSec * 700);
            this.updateFollowAlongLive(this.practiceContainer, faIdx, glideMs);
          }
        }
      }, Math.round(delaySec * 1000));
      this.practiceLickTimers.push(tid);
    });

    const endTid = setTimeout(() => {
      if (!this.practicePlaying || this.practicePaused) return;
      this.practiceLickStepIdx = -1;
      this.completePracticePass();
      if (this.practiceLickLoop) {
        const restTid = setTimeout(() => this.schedulePracticeLickPass(), Math.round(beatSec * 1000));
        this.practiceLickTimers.push(restTid);
      } else {
        this.stopPractice();
      }
    }, Math.round(maxEndSec * 1000));
    this.practiceLickTimers.push(endTid);
  }

  renderPracticeTransitionTip() {
    const el = this.practiceContainer?.querySelector('#practiceMotionCoach');
    if (!el || this.practiceItem?.kind !== 'changes') return;
    const st = this.getAppState();
    const model = this.getFretboardModel();
    const nextIdx = (st.activeChordIdx + 1) % st.progression.length;
    const breakdown = buildVoiceLeadingBreakdown(
      st.progression[st.activeChordIdx],
      st.progression[nextIdx],
      model.transitions
    );
    el.innerHTML = `<strong>${motionCue(model.transitions || [], st.progression[nextIdx])}</strong>
      <details><summary>Finger movement</summary><div>${breakdown.anchorsHtml} ${breakdown.guideToneHtml || ''}</div></details>`;
  }

  // ============================================================================
  // My Path
  // ============================================================================
  renderMyPath() {
    if (!this.pathContainer) return;
    if (this.missingSource()) {
      this.pathContainer.innerHTML = '<div class="score-title"><h2>Reopen your local song</h2><button class="primary" data-open-reconnect>Go to Play</button></div>';
      return;
    }
    const store = this.masteryStore;
    const summary = getMasterySummary(store);
    const activeSong = this.getActiveSong();
    const songMastery = getItemMastery(store, `song:${activeSong.id}`, activeSong.bpm);
    const songBadge = getMasteryBadgeMeta(songMastery.status, songMastery.bestCleanBpm);
    const unlocks = getSongUnlockSkills(activeSong, store);
    const primarySkill = unlocks[0];
    const secondarySkill = unlocks[1];
    const secondaryBadge = getMasteryBadgeMeta(secondarySkill.mastery.status, secondarySkill.mastery.bestCleanBpm);
    const activeGrip = GRIP_STYLES[store.profile.gripStyle] || GRIP_STYLES.triads;

    const example = activeSong.kind === 'audio' && !activeSong.chartConfirmed;
    const strings = activeGrip.stringSet === 'all' ? [0,1,2,3,4,5] : activeGrip.stringSet.split(',').map(Number);
    const diagrams = example ? [] : gripDiagrams(computeVoiceLeadingChain(primarySkill.chords, strings, primarySkill.anchorFret || 5));
    const progress = primarySkill.mastery.bestCleanBpm;
    this.pathContainer.innerHTML = `
      <div class="score-title">
        <div><h2>${escapeText(activeSong.title)}</h2>
        <p>${escapeText(activeSong.artistStyle)} · ${example ? 'Confirm the chart in Play' : activeSong.bpm + ' BPM · ' + activeSong.bars.length + ' bars'}</p></div>
        <button type="button" data-open-library="songs">Change song</button>
      </div>
      ${example ? '' : `<div class="score-sheet" aria-label="First ${primarySkill.chords.length} bars">
        ${primarySkill.chords.map((c,i)=>`<div class="score-bar"><span>Bar ${i+1}</span><strong>${chordLabel(c)}</strong>${diagrams[i]}</div>`).join('')}
      </div>`}
      <div class="path-start">
        <button type="button" class="primary" data-open-play-song="${activeSong.id}">▶ &nbsp; Play song</button>
        ${example ? '' : `<button type="button" data-start-practice-unlock="0">Practice changes · ${primarySkill.startBpm} BPM</button>`}
        ${example ? '' : `<span class="path-target">${activeGrip.label} · ${progress ? 'Best clean ' + progress + ' BPM · ' : ''}Target ${primarySkill.targetBpm} BPM</span>`}
        ${songMastery.sessionsCount ? `<span>${songBadge.label}</span>` : ''}
      </div>
      <div class="dg-journey-strip" aria-label="Mastery studio tools">
        <button type="button" class="dg-journey-card" data-open-decoder="decoder">
          <span class="dg-j-icon">🎯</span>
          <div><strong>Circle Decoder</strong><span>See this song’s key &amp; chords</span></div>
        </button>
        <button type="button" class="dg-journey-card" data-open-decoder="intervals">
          <span class="dg-j-icon">👂</span>
          <div><strong>Interval Gym</strong><span>Train your ear &amp; neck shapes</span></div>
        </button>
        <button type="button" class="dg-journey-card" data-open-decoder="triads">
          <span class="dg-j-icon">🔺</span>
          <div><strong>Triad &amp; Arp Gym</strong><span>3 inversions &amp; 3-lane sweeps</span></div>
        </button>
        <button type="button" class="dg-journey-card" data-open-decoder="adapt">
          <span class="dg-j-icon">✨</span>
          <div><strong>Adapt Any Song</strong><span>Turn any chord sheet or TAB into a lesson</span></div>
        </button>
      </div>
      <div class="path-notes">
      ${example ? '' : `<div class="score-row"><div><strong>${secondarySkill.title}</strong><p>Phrase · ${secondaryBadge.label}</p></div>
        <button type="button" data-start-practice-unlock="1">Practice phrase →</button></div>`}
      <details><summary>Grip and goal${summary.totalReps ? ' · ' + summary.totalReps + ' check-ins' : ''}</summary>
      <div class="path-profile-strip">
        <div class="path-profile-group">
          <span class="path-profile-label">MY COMFORTABLE GRIPS</span>
          <div class="path-chip-row">
            ${Object.values(GRIP_STYLES)
              .map(
                g => `<button type="button" class="path-chip ${store.profile.gripStyle === g.id ? 'active' : ''}" data-set-grip="${g.id}" title="${g.description}">${g.label}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="path-profile-group">
          <span class="path-profile-label">CURRENT GOAL</span>
          <div class="path-chip-row">
            ${LEARNING_GOALS.map(
              gl => `<button type="button" class="path-chip ${store.profile.goal === gl.id ? 'active' : ''}" data-set-goal="${gl.id}">${gl.label}</button>`
            ).join('')}
          </div>
        </div>
      </div>

      </details>
      </div>
    `;
  }

  // RENDER MODE 2: PRACTICE (Focused, Distraction-Free Skill Rep Room)
  // ============================================================================
  renderPractice() {
    if (!this.practiceContainer) return;
    if (this.missingSource()) {
      this.practiceContainer.innerHTML = '<div class="practice-header"><h2>Reopen your local song</h2><button class="primary" data-open-reconnect>Go to Play</button></div>';
      return;
    }
    const item = this.ensurePracticeItem();
    if (!item) return;

    if (item.kind === 'changes' && this.getActiveSong()?.kind === 'audio' && !this.getActiveSong().chartConfirmed) {
      this.practiceContainer.innerHTML = `<div class="practice-header"><h2>Confirm your chords in Play first</h2>
        <button class="primary" data-open-play-song="${item.sourceSongId}">Open Play</button></div>`;
      return;
    }
    const m = getItemMastery(this.masteryStore, item.id, item.targetBpm);
    const badge = getMasteryBadgeMeta(m.status, m.bestCleanBpm);
    const grip = GRIP_STYLES[this.masteryStore.profile.gripStyle] || GRIP_STYLES.triads;
    const st = this.getAppState();
    const activeSong = this.getActiveSong();
    const unlocks = getSongUnlockSkills(activeSong, this.masteryStore);

    const point = this.returnPoint;
    const returnBar = point ? activeSong.bars[point.bar]?.barNum : null;
    const returnBpm = point ? Math.max(30, Math.round(activeSong.bpm * point.speed / 100)) : null;
    let visualBody = '';
    if (item.kind === 'changes') {
      const model = this.getFretboardModel();
      const nextIdx = (st.activeChordIdx + 1) % st.progression.length;
      const breakdown = buildVoiceLeadingBreakdown(
        st.progression[st.activeChordIdx],
        st.progression[nextIdx],
        model.transitions
      );
      const diagrams = gripDiagrams(model.voiceChain || []);
      const changeSeq = buildChordChangeSequence(st.progression, model.voiceChain || [], item.barNumbers || null);
      this.followAlongSeq = changeSeq;
      const activeStepForChange =
        this.followAlongStepIdx >= 0 && this.followAlongStepIdx < changeSeq.steps.length
          ? this.followAlongStepIdx
          : changeSeq.groups?.[st.activeChordIdx]?.stepIndices?.[0] ?? -1;
      const cueLine = motionCue(model.transitions || [], st.progression[nextIdx]);

      visualBody = `
        <div class="score-sheet${item.barNumbers ? ' passage-score' : ''}" aria-label="Play a chord to hear the shape">
          ${st.progression.map((ch, idx) => `
            <button type="button" class="score-bar ${idx === st.activeChordIdx ? 'active-bar' : ''}" data-practice-chord="${idx}">
              <span>Bar ${item.barNumbers?.[idx] ?? idx + 1}</span>
              <strong class="${chordLabel(ch).length > 2 ? 'long-chord' : ''}">${chordLabel(ch)}</strong>${diagrams[idx] || ''}
            </button>`).join('')}
        </div>
        <div class="practice-beat-row">
          <span class="pane-kicker">BEAT PULSE</span>
          <div class="practice-beat-dots">
            ${Array.from({length: item.beatsPerBar}, (_, b) => `<span class="p-beat-dot ${this.practiceDisplayBeat === b ? 'active' : ''}" data-practice-beat-dot="${b}">${b + 1}</span>`)
              .join('')}
          </div>
        </div>
        <div class="motion" id="practiceMotionCoach">
          <strong>${cueLine}</strong>
          <details><summary>Finger movement</summary><div>${breakdown.anchorsHtml} ${breakdown.guideToneHtml || ''}</div></details>
        </div>
        <div class="fa-shell">
          <div class="fa-top-card">
            <div class="fa-card-kicker">INTERACTIVE FOLLOW-ALONG TAB · TAP ANY NOTE OR STEP WITH ← →</div>
            ${renderInteractiveSvgTab(changeSeq, activeStepForChange)}
            <p class="fa-caption">${changeSeq.caption}</p>
          </div>
          <div class="fa-bottom-grid">
            ${renderZoomedLaneFretboard(changeSeq, activeStepForChange, { fullNeck: this.faFullNeck, startViewBox: this.lastBoardViewBox })}
            ${renderNowPlayingCard(changeSeq, activeStepForChange, `<strong>Next Move:</strong> ${escapeText(cueLine)}`)}
          </div>
        </div>
      `;
    } else if (item.kind === 'lanes') {
      const songChords = [];
      const seenChords = new Set();
      for (const b of activeSong?.bars || []) {
        const key = `${b.chord.r}:${b.chord.q}`;
        if (!seenChords.has(key)) {
          seenChords.add(key);
          songChords.push({ r: b.chord.r, q: b.chord.q, label: chordLabel(b.chord) });
        }
      }
      if (!seenChords.has('0:maj')) {
        songChords.push({ r: 0, q: 'maj', label: 'C' });
      }
      const laneSeq = buildThreeLaneTriadSequence(this.lanesChord.r, this.lanesChord.q, {
        upAndDown: this.lanesUpAndDown
      });
      this.followAlongSeq = laneSeq;
      const activeIdx = this.followAlongStepIdx >= 0 && this.followAlongStepIdx < laneSeq.steps.length ? this.followAlongStepIdx : -1;

      visualBody = `
        <div class="fa-shell">
          <div class="fa-top-card">
            <div class="fa-lanes-bar">
              <span class="fa-card-kicker" style="margin:0;">CHORD</span>
              <div class="fa-chord-chips">
                ${songChords
                  .map(
                    c => `<button type="button" class="fa-chord-chip ${
                      c.r === this.lanesChord.r && c.q === this.lanesChord.q ? 'is-active' : ''
                    }" data-lanes-chord="${c.r}:${c.q}">${escapeText(c.label)}</button>`
                  )
                  .join('')}
              </div>
              <button type="button" class="fa-pill-toggle ${this.practiceLickLoop ? 'is-on' : ''}" id="lanesLoopToggle">Loop</button>
              <button type="button" class="fa-pill-toggle ${this.lanesClickOn ? 'is-on' : ''}" id="lanesClickToggle">${this.lanesClickOn ? '✓ ' : ''}Click</button>
              <button type="button" class="fa-pill-toggle ${this.lanesUpAndDown ? 'is-on' : ''}" id="lanesUpDownToggle">Up &amp; back down</button>
            </div>
            ${renderInteractiveSvgTab(laneSeq, activeIdx)}
            <p class="fa-caption">${laneSeq.caption}</p>
          </div>
          <div class="fa-bottom-grid">
            ${renderZoomedLaneFretboard(laneSeq, activeIdx, { fullNeck: this.faFullNeck, startViewBox: this.lastBoardViewBox })}
            ${renderNowPlayingCard(
              laneSeq,
              activeIdx,
              '<strong>3-Lane Shortcut:</strong> Stop thinking of 6 strings — learn one 3-note shape and repeat it on <em>Lane 1 (E–A)</em>, <em>Lane 2 (D–G)</em>, and <em>Fast lane (B–e)</em>.'
            )}
          </div>
        </div>
      `;
    } else if (item.kind === 'lick' && item.lick) {
      const lick = item.lick;
      const lickSeq = buildLickSequence(lick);
      this.followAlongSeq = lickSeq;
      const activeIdx =
        this.practiceLickStepIdx >= 0
          ? this.practiceLickStepIdx
          : this.followAlongStepIdx >= 0 && this.followAlongStepIdx < (lickSeq?.steps?.length || 0)
          ? this.followAlongStepIdx
          : -1;
      visualBody = `
        <div class="fa-shell">
          <div class="fa-top-card">
            <div class="fa-card-kicker">INTERACTIVE PHRASE TAB · TAP ANY NOTE OR STEP WITH ← →</div>
            ${renderInteractiveSvgTab(lickSeq, activeIdx)}
            <p class="fa-caption">${lickSeq?.caption || ''}</p>
          </div>
          <div class="fa-bottom-grid">
            ${renderZoomedLaneFretboard(lickSeq, activeIdx, { fullNeck: this.faFullNeck, startViewBox: this.lastBoardViewBox })}
            ${renderNowPlayingCard(lickSeq, activeIdx, `<strong>${escapeText(lick.practice.title)}:</strong> ${escapeText(lick.practice.steps)}`)}
          </div>
        </div>
      `;
    }

    this.practiceContainer.innerHTML = `
      <div class="practice-room-card">
        <div class="practice-header">
          <div>
            <h2>${item.kind === 'changes' && !item.isCustomJam ? escapeText(activeSong.title) : escapeText(item.title)}</h2>
            <p>${item.kind === 'changes' ? grip.label : 'Phrase'} · Target ${item.targetBpm} BPM${m.sessionsCount ? ' · '+ badge.label : ''}</p>
          </div>
          ${point ? `<div class="practice-return">
            <button type="button" id="returnToPlayBtn" title="Return to Play paused">${item.barNumbers ? 'Back to' : 'Play from'} bar ${returnBar}</button>
            <button type="button" id="returnCountInBtn" aria-keyshortcuts="M" title="M · Count into Play" aria-label="Count into Play at bar ${returnBar}, ${returnBpm} BPM">Count into Play · ${returnBpm} BPM</button>
          </div>` : ''}
        </div>
          <div class="practice-switch-pills">
            ${unlocks
              .map(
                (u, i) => `<button type="button" class="${(u.id === item.id || (u.kind === 'changes' && item.barNumbers)) ? 'active-preset' : ''}" data-start-practice-unlock="${i}">${u.kind === 'changes' ? 'Chord Changes' : 'Lick Phrase'}</button>`
              )
              .join('')}
            <button type="button" class="${item.kind === 'lanes' ? 'active-preset' : ''}" id="openThreeLanesBtn">3-Lane Arpeggios</button>
            <button type="button" id="practiceYoutubeBtn" class="${this.showYouTubeBacking ? 'active-toggle' : ''}" title="Jam along with a real YouTube backing track (with 0.5×–1.0× speed & A–B loop)">▶ YouTube Backing${this.youtubeBacking.videoId || activeSong?.curatedYouTube ? ' ●' : ''}</button>
            <button type="button" data-open-library="${item.kind === 'lick' ? 'licks' : 'songs'}">Change ${item.kind === 'lick' ? 'phrase' : 'song'}</button>
            <button type="button" id="practiceNeckBtn" class="${this.faFullNeck ? 'active-toggle' : ''}" aria-pressed="${this.faFullNeck}" title="Smoothly zoom between active frets and the full 0–15 neck (Key: N)">${this.faFullNeck ? '🔍 Zoomed neck' : '🎸 Full neck'}</button>
          </div>

        <!-- ONE Single Unified Transport Strip -->
        <div class="practice-transport-strip">
          <button type="button" id="practiceStartBtn" class="primary">${this.practicePlaying ? '■ Stop' : '▶ Start rep'}</button>
          <button type="button" id="practicePauseBtn" ${this.practicePlaying ? '' : 'hidden'} class="pause-btn ${this.practicePaused ? 'paused-active' : ''}">${this.practicePaused ? '▶ Resume' : 'Pause'}</button>
          <span id="practiceCountInBadge" class="song-countin-badge" ${this.practiceCountInBeat > 0 ? '' : 'hidden'}>Count in · ${this.practiceCountInBeat} / ${item.beatsPerBar}</span>
          <button type="button" id="practiceCountInToggle" ${this.practicePlaying ? 'hidden' : ''} class="${this.practiceCountInOn ? 'active-toggle' : ''}">Count-in ${this.practiceCountInOn ? 'On' : 'Off'}</button>
          <div class="practice-bpm-stepper">
            <button type="button" id="practiceBpmDown" title="Slow down 5 BPM">−5</button>
            <input type="range" id="practiceBpmSlider" aria-label="Tempo for next practice pass" min="40" max="130" value="${item.bpm}" />
            <strong>${item.bpm} BPM</strong>
            <button type="button" id="practiceBpmUp" title="Speed up 5 BPM">+5</button>
          </div>
        </div>

        ${visualBody}

        <!-- Honest End-of-Rep Mastery Check-In -->
        <div class="practice-checkin-bar" ${this.practicePlaying || (this.completedPracticeBpm === null && !this.practiceFeedbackMsg) ? 'hidden' : ''}>
          <div class="practice-checkin-copy">
            <strong>${this.completedPracticeBpm === null ? 'Next pass' : 'How did that pass feel?'}</strong>
            <span>${this.practiceFeedbackMsg || 'Finish the loop before logging your tempo.'}</span>
          </div>
          <div class="practice-checkin-actions" ${this.completedPracticeBpm === null ? 'hidden' : ''}>
            <button type="button" data-checkin-outcome="clumsy">Slow down 5 BPM</button>
            <button type="button" class="primary" data-checkin-outcome="clean" disabled>Finish a pass to log</button>
            <button type="button" class="master-btn" data-checkin-outcome="mastered" title="Finish a pass at the target tempo to mark mastered" disabled>✓ Mark Mastered</button>
          </div>
        </div>
      </div>
    `;
    this.updatePracticeTempoControls();
    this.syncBoardZoom(this.practiceContainer, this.followAlongSeq);
    this.renderYouTubeDock();
  }

  // ============================================================================
  // RENDER MODE 3: PLAY (Calm, Lap-Readable Music Stand Stage)
  // ============================================================================
  renderPlay() {
    if (!this.playContainer) return;
    if (this.missingSource()) {
      const link = localSongLink(this.masteryStore.profile.activeSongId);
      const message = this.songWorkbench.importError;
      const name = link ? escapeText(link.file.name) : 'your local song';
      this.playContainer.innerHTML = `<div class="recording-reconnect">
        <h2>Reconnect ${name}</h2>
        <p>Local files close when you reload.${link?.position ? ' Reopen the same file to return to bar ' + (Number(link.position.bar) + 1) + '.' : ''}</p>
        <button type="button" class="primary" id="reconnectSongBtn" ${this.songWorkbench.importing ? 'disabled' : ''}>Choose original file</button>
        <input type="file" id="reconnectSongInput" hidden>
        ${this.playShowImport ? '<button type="button" id="chooseSongBtn">Import another file</button><input type="file" id="playFileInput" hidden>' : ''}
        <button type="button" id="dismissReconnectBtn" data-open-library="songs">Choose another song</button>
        ${message ? `<p role="alert">${escapeText(message)}</p>` : ''}
      </div>`;
      return;
    }
    const song = this.songWorkbench.getActiveSong();
    if (!song) return;

    const example = song.kind === 'audio' && !song.chartConfirmed;
    const activeBarIdx = this.songWorkbench.activeBarIdx;
    const activeBar = song.bars[activeBarIdx] || song.bars[0];
    const position = playPosition(this.songWorkbench, song, this.playShowNeck);
    const [, nextBarIdx] = passageIndices(position, song);
    const nextBar = song.bars[nextBarIdx] || activeBar;
    const nowLabel = this.songWorkbench.countInBeat ? 'GET READY'
      : example ? 'EXAMPLE CHORD' : this.songWorkbench.isPaused ? 'PAUSED' : 'NOW PLAYING';
    const bars = nextBarIdx === undefined ? 'bar ' + activeBar.barNum
      : 'bars ' + activeBar.barNum + (nextBarIdx > activeBarIdx ? '–' : ' → ') + nextBar.barNum;
    const effectiveBpm = Math.max(30, Math.round((song.bpm || 88) * (this.songWorkbench.speedPercent / 100)));
    const songMastery = getItemMastery(this.masteryStore, `song:${song.id}`, song.bpm);
    const badge = getMasteryBadgeMeta(songMastery.status, songMastery.bestCleanBpm);
    const harmonicAnalysis = !example && song.bars?.length ? analyzeProgression(song.bars.map(b => b.chord)) : null;

    const barEvents = activeBar?.events || [];
    const tabText =
      song.kind === 'audio'
        ? ''
        : renderBarsToAsciiTab(
            song.bars,
            this.songWorkbench.loopStartBar,
            Math.min(this.songWorkbench.loopEndBar, this.songWorkbench.loopStartBar + 3)
          );

    this.playContainer.innerHTML = `
      <!-- Clean Stage Header -->
      <div class="play-stage-header">
        <div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="pane-kicker">${escapeText(song.artistStyle)}</span>
            ${song.level ? `<span class="fa-level-badge">${escapeText(song.level)}</span>` : ''}
            ${songMastery.sessionsCount ? `<span class="mastery-pill">${badge.label}</span>` : ''}
          </div>
          <h2>${escapeText(song.title)}</h2>
          ${song.unlocks ? `<div class="fa-song-unlock-line">Unlocks: ${escapeText(song.unlocks)}</div>` : ''}
        </div>
        <div class="play-header-actions">
          <button type="button" data-open-library="songs">Switch Song</button>
          <button type="button" id="playSendToPracticeBtn" aria-keyshortcuts="M" title="Press M during playback to start practicing this change" ${example ? 'disabled' : ''}>Practice ${bars}</button>
        </div>
      </div>

      <!-- BIG Music-Stand Chord Display (Now Playing + Coming Next) -->
      <div class="play-stage-hero">
        <div class="play-now-box">
          <span class="play-box-label">${nowLabel} · BAR ${activeBar.barNum}</span>
          <div class="play-chord-giant" id="playGiantChord">${activeBar.chord.symbol}</div>
        </div>
        <div class="play-arrow-divider">→</div>
        <div class="play-next-box">
          <span class="play-box-label">${example ? 'NEXT EXAMPLE' : 'COMING NEXT'} · BAR ${nextBar.barNum}</span>
          <div class="play-chord-upcoming" id="playNextChord">${nextBar.chord.symbol}</div>
        </div>
        ${example ? '' : `<div class="practice-beat-dots play-pulse" aria-hidden="true">
          ${Array.from({length:song.beatsPerBar || 4}, (_,i) =>
            `<span data-play-beat class="p-beat-dot ${this.songWorkbench.isPlaying && !this.songWorkbench.countInBeat && this.songWorkbench.currentBeatInBar === i ? 'active' : ''}">${i+1}</span>`).join('')}
        </div>`}
        <div class="play-stage-status">
          <span id="playCountInBadge" class="song-countin-badge" ${this.songWorkbench.countInBeat > 0 ? '' : 'hidden'}>Count in · ${this.songWorkbench.countInBeat} / ${song.beatsPerBar || 4}</span>

        </div>
      </div>

      <!-- Minimal 5-Control Stage Bar (ZERO Duplicate Buttons!) -->
      <div class="play-stage-controls">
        <button type="button" id="playStagePlayBtn" class="primary">${this.songWorkbench.isPlaying ? '■ Stop' : this.songWorkbench.returnReady ? 'Count in · bar ' + activeBar.barNum : '▶ Play Song'}</button>
        <button type="button" id="playStagePauseBtn" ${this.songWorkbench.isPlaying ? '' : 'hidden'} class="pause-btn ${this.songWorkbench.isPaused ? 'paused-active' : ''}">${this.songWorkbench.isPaused ? '▶ Resume' : 'Pause'}</button>
        ${song.kind === 'audio' ? '' : `
        <button type="button" id="playStageLeadBtn" class="${this.songWorkbench.leadGuitarOn ? 'active-toggle' : ''}">${this.songWorkbench.leadGuitarOn ? 'Guitar: On' : 'Guitar: Off'}</button>
        <button type="button" id="playStageBandBtn" class="${this.songWorkbench.bandBackingOn ? 'active-toggle' : ''}">Band: ${this.songWorkbench.bandBackingOn ? 'On' : 'Off'}</button>`}
        <button type="button" id="playStageCountInBtn" ${this.songWorkbench.returnReady || this.songWorkbench.countInBeat ? 'hidden' : ''} class="${this.songWorkbench.countInEnabled ? 'active-toggle' : ''}">Count-in ${this.songWorkbench.countInEnabled ? 'On' : 'Off'}</button>
        <label class="song-speed-field">
          <span>${example ? 'Speed · example BPM' : 'Speed'}</span>
          <input type="range" id="playStageSpeedSlider" min="50" max="110" step="5" value="${this.songWorkbench.speedPercent}" />
          <strong>${this.songWorkbench.speedPercent}% (${effectiveBpm} BPM)</strong>
        </label>
      </div>

      ${
        song.kind === 'audio'
          ? `<div class="tab-sheet-card">
              ${this.songWorkbench.recordingControls()}
              ${this.songWorkbench.isPlaying && !this.songWorkbench.isPaused ? '' : `<div class="song-audio-editor">
                <label><span>BPM</span><input type="number" id="playAudioBpmInput" required min="40" max="220" value="${song.bpm}" style="width:74px;" /></label>
                <label style="flex:1;"><span>Chords (separate with |)</span><input type="text" id="playAudioChordsInput" value="${song.chordText || ''}" /></label>
                <button type="button" id="playApplyAudioChartBtn">Confirm chart</button>
              </div>`}
            </div>`
          : ''
      }

      <!-- Clean Section Pills + Spacious Bar Strip -->
      <div class="play-chart-card">
        ${
          harmonicAnalysis
            ? `<div class="play-harmony-ribbon">
                <div class="play-harmony-meta">
                  <span class="fa-card-kicker" style="margin:0;">HARMONY DECODED · ${escapeText(harmonicAnalysis.keyLabel)}</span>
                  <div class="dg-roman-ribbon">
                    ${harmonicAnalysis.romanNumerals
                      .slice(this.songWorkbench.loopStartBar, Math.min(harmonicAnalysis.romanNumerals.length, this.songWorkbench.loopStartBar + 4))
                      .map(
                        rn => `<span class="dg-roman-chip ${rn.diatonic ? '' : 'is-borrowed'}" title="${escapeText(rn.functionTag)}"><em>${rn.numeral}</em> <strong>${escapeText(rn.symbol)}</strong></span>`
                      )
                      .join('')}
                  </div>
                </div>
                <button type="button" class="yt-mini-btn" id="playOpenDecoderBtn" title="Inspect this song's key & chords on the Circle of Fifths Decoder">🎯 Decode Key</button>
              </div>`
            : ''
        }
        <div class="play-chart-top">
          <div class="song-sections-row" style="margin:0;">
            ${(song.sections || [])
              .map(
                sec => `<button type="button" class="song-section-pill ${
                  this.songWorkbench.loopStartBar === sec.startBar && this.songWorkbench.loopEndBar === sec.endBar ? 'active-preset' : ''
                }" data-play-section="${sec.id}">${sec.name}</button>`
              )
              .join('')}
          </div>
          <button type="button" id="playLogCleanPassBtn" ${example || this.songWorkbench.isPlaying || this.songWorkbench.returnReady ? 'hidden disabled' : ''} class="master-btn-subtle" title="Log that you played this song cleanly at the current tempo">✓ Log Clean Run (${effectiveBpm} BPM)</button>
        </div>

        <div class="play-bars-row">
          ${song.bars
            .map((b, idx) => {
              const inLoop = idx >= this.songWorkbench.loopStartBar && idx <= this.songWorkbench.loopEndBar;
              const isActive = idx === activeBarIdx;
              return `
                <button type="button" class="play-bar-pill ${isActive ? 'active-bar' : ''} ${inLoop ? 'in-loop' : ''}" data-play-bar="${idx}">
                  <span class="play-bar-num">${b.barNum}</span>
                  <strong>${b.chord.symbol}</strong>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- Quiet On-Demand Layer Toggles (Keep Stage Calm Until You Want More!) -->
      <div class="play-layer-toggles">
        <button type="button" data-play-toggle="tab" class="${this.playShowTab ? 'active-toggle' : ''}">${this.playShowTab ? 'Hide Follow-Along' : 'Follow-Along TAB & Neck'}</button>
        <button type="button" data-play-toggle="neck" class="${this.faFullNeck ? 'active-toggle' : ''}" title="Smoothly zoom between active frets and the full 0–15 neck (Key: N)">${this.faFullNeck ? '🔍 Zoomed neck' : '🎸 Full 15-fret neck'}</button>
        <button type="button" data-play-toggle="youtube" class="${this.showYouTubeBacking ? 'active-toggle' : ''}" title="Embed or load this song's verified YouTube backing track with speed & A–B looping">▶ YouTube Backing${this.youtubeBacking.videoId || song.curatedYouTube ? ' ●' : ''}</button>
        <button type="button" data-play-toggle="import" class="${this.playShowImport ? 'active-toggle' : ''}">Import .gp / MP3</button>
        <button type="button" data-play-toggle="mirror" class="${this.playShowMirror ? 'active-toggle' : ''}">Style Mirror</button>
        <details class="tone-note"><summary>Sound setup</summary>${escapeText(song.sparkToneTip || '')}</details>
      </div>

      ${
        this.playShowTab && song.kind !== 'audio'
          ? (() => {
              const playSeq = buildSongSectionSequence(
                song,
                this.songWorkbench.loopStartBar,
                this.songWorkbench.loopEndBar
              );
              this.followAlongSeq = playSeq;
              const liveIdx = playSeq?.steps?.findIndex(
                s => s.barIdx === activeBarIdx && s.evIdx === this.songWorkbench.activeEventIdx
              );
              const activePlayStep =
                liveIdx !== undefined && liveIdx >= 0
                  ? liveIdx
                  : this.followAlongStepIdx >= 0 && this.followAlongStepIdx < (playSeq?.steps?.length || 0)
                  ? this.followAlongStepIdx
                  : -1;
              return `
                <div class="fa-shell">
                  <div class="fa-top-card">
                    <div class="fa-card-kicker">FOLLOW-ALONG TAB · BARS ${this.songWorkbench.loopStartBar + 1}–${Math.min(this.songWorkbench.loopEndBar, this.songWorkbench.loopStartBar + 3) + 1}</div>
                    ${renderInteractiveSvgTab(playSeq, activePlayStep)}
                    <p class="fa-caption">${playSeq?.caption || ''}</p>
                  </div>
                  <div class="fa-bottom-grid">
                    ${renderZoomedLaneFretboard(playSeq, activePlayStep, { fullNeck: this.faFullNeck, startViewBox: this.lastBoardViewBox })}
                    ${renderNowPlayingCard(playSeq, activePlayStep)}
                  </div>
                </div>
              `;
            })()
          : ''
      }

      ${
        this.playShowImport
          ? `<div class="tab-sheet-card play-import-card">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
                <div>
                  <strong>Import Your Own Song</strong>
                  <p style="margin:4px 0 0; font-size:.82rem; color:var(--ink-soft);">Choose a Guitar Pro score for TAB or a local recording to slow down and play along.</p>
                </div>
                <button type="button" class="primary" id="chooseSongBtn">Choose a file</button>
                  <input type="file" id="playFileInput" accept=".gp,.gp3,.gp4,.gp5,.gpx,.gp7,.gp8,.xml,.musicxml,.alphatex,.mp3,.wav,.m4a,.ogg,.flac,audio/*" hidden />
              </div>
              ${this.songWorkbench.importing ? '<div role="status">Reading file…</div>' : ''}
              ${this.songWorkbench.importError ? `<div class="song-error-banner" role="alert" style="margin-top:10px;">${escapeText(this.songWorkbench.importError)} <button type="button" id="playRetryImportBtn">Choose another file</button></div>` : ''}
            </div>`
          : ''
      }

      ${
        this.playShowMirror && this.getStyleMirrorSummary
          ? `<div class="tab-sheet-card">
              <div class="song-mirror-header" style="margin-bottom:10px;">
                <span class="pane-kicker">LIVE STYLE MIRROR (PLUG IN SPARK 2 OR MIC TO CAPTURE YOUR PHRASING)</span>
                <div style="display:flex; gap:6px;">
                  <button type="button" id="playMirrorCopyBtn">📋 Copy Log</button>
                  <button type="button" id="playMirrorResetBtn">↺ Reset</button>
                </div>
              </div>
              ${this.songWorkbench.renderStyleMirrorInnerHtml()}
            </div>`
          : ''
      }
    `;
    if (this.playShowTab && song.kind !== 'audio') {
      this.syncBoardZoom(this.playContainer, this.followAlongSeq);
    }
    this.renderYouTubeDock();
  }

  // ============================================================================
  // ON-DEMAND 📚 LIBRARY & LAB MODAL DRAWER
  // ============================================================================
  openLibrary(tab = 'songs') {
    this.libraryTab = tab;
    if (this.libraryModal) {
      this.libraryLauncher = document.activeElement;
      this.libraryModal.hidden = false;
      this.renderLibraryModal();
      this.libraryModal.querySelector('#libModalSearch:not([hidden]), .lib-tabs .active')?.focus();
    }
  }

  closeLibrary() {
    if (this.libraryModal) {
      this.libraryModal.hidden = true;
      this.libraryLauncher?.focus?.();
    }
  }

  renderLibraryModal() {
    if (!this.libraryModal || this.libraryModal.hidden) return;
    const q = this.libraryQuery.trim().toLowerCase();
    const songs = this.songWorkbench.songs || [];

    let bodyHtml = '';
    if (this.libraryTab === 'songs') {
      const activeLane = this.librarySongLane || 'all';
      const filtered = songs.filter(s => {
        const laneOk = activeLane === 'all' || (s.lane || 'other') === activeLane;
        const textOk =
          !q ||
          `${s.title} ${s.artistStyle} ${s.keyLabel} ${s.unlocks || ''} ${s.level || ''} ${s.lane || ''}`
            .toLowerCase()
            .includes(q);
        return laneOk && textOk;
      });
      const laneCounts = Object.fromEntries(
        SONG_LANES.map(ln => [
          ln.id,
          ln.id === 'all' ? songs.length : songs.filter(s => s.lane === ln.id).length
        ])
      );
      bodyHtml = `
        <div class="lib-lane-pills" role="group" aria-label="Filter songs by musical lane">
          ${SONG_LANES.map(
            ln => `<button type="button" class="lib-lane-pill ${activeLane === ln.id ? 'is-active' : ''}" data-lib-lane="${ln.id}">${escapeText(ln.label)} <span>${laneCounts[ln.id] || 0}</span></button>`
          ).join('')}
        </div>
        <div class="lib-list">
          ${!filtered.length ? '<p>No songs found. <button type="button" data-lib-clear>Clear filter</button></p>' : ''}
          ${filtered
            .map(s => {
              const m = getItemMastery(this.masteryStore, `song:${s.id}`, s.bpm);
              const b = getMasteryBadgeMeta(m.status, m.bestCleanBpm);
              return `
                <div class="lib-row">
                  <div>
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                      <strong>${escapeText(s.title)}</strong>
                      ${s.level ? `<span class="fa-level-badge">${escapeText(s.level)}</span>` : ''}
                      ${m.sessionsCount ? `<span class="mastery-pill">${b.label}</span>` : ''}
                    </div>
                    <div class="lib-row-sub">${escapeText(s.artistStyle)} · ${escapeText(s.keyLabel)} · ${s.bpm} BPM</div>
                    ${s.unlocks ? `<div class="lib-row-unlock"><strong>Unlocks:</strong> ${escapeText(s.unlocks)}</div>` : ''}
                  </div>
                  <div class="lib-row-actions">
                    <button type="button" data-lib-practice-song="${s.id}" ${s.kind === 'audio' && !s.chartConfirmed ? 'hidden' : ''}>Practice</button>
                    <button type="button" class="primary" data-lib-play-song="${s.id}">Play</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    } else if (this.libraryTab === 'licks') {
      const groups = STYLE_CATEGORIES.map(cat => {
        const licks = (LICKS_BY_STYLE[cat.id] || [])
          .map((lk, idx) => ({ lk, idx }))
          .filter(({ lk }) => !q || `${cat.label} ${lk.title} ${lk.subtitle}`.toLowerCase().includes(q));
        if (!licks.length) return '';
        return `
          <div class="lib-group-title">${cat.label}</div>
          <div class="lib-list">
            ${licks
              .map(({ lk, idx }) => {
                const m = getItemMastery(this.masteryStore, `lick:${lk.id}`, lk.setup?.bpm || 72);
                const b = getMasteryBadgeMeta(m.status, m.bestCleanBpm);
                return `
                  <div class="lib-row">
                    <div>
                      <strong>${lk.title}</strong>
                      <span class="mastery-pill tone-${b.tone}" style="margin-left:8px;">${b.label}</span>
                      <div class="lib-row-sub">${lk.subtitle.split('•').slice(0, 2).join(' · ')}</div>
                    </div>
                    <div class="lib-row-actions">
                      <button type="button" class="primary" data-lib-practice-lick="${cat.id}:${idx}">Practice</button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        `;
      }).join('');
      bodyHtml = groups || '<p style="color:var(--ink-soft);">No matching licks.</p>';
    } else if (this.libraryTab === 'lab') {
      const labSections = [
        { id: 'foundation', label: 'Intervals & Neck' },
        { id: 'triads', label: 'Triads & 7th Voicings' },
        { id: 'caged', label: 'CAGED & Scales' },
        { id: 'voiceleading', label: 'Advanced Voice Leading Studio' }
      ];
      bodyHtml = `
        <p style="margin:0 0 12px; font-size:.84rem; color:var(--ink-soft);">Deep-dive theory lessons and custom chord-change laboratory — tucked here so your daily Practice &amp; Play screens stay calm and focused.</p>
        ${labSections
          .map(sec => {
            const lessons = LESSONS_BY_STAGE[sec.id] || [];
            return `
              <div class="lib-group-title">${sec.label}</div>
              <div class="lib-list">
                ${lessons
                  .map(
                    (l, idx) => `
                    <div class="lib-row">
                      <div>
                        <strong>${l.title}</strong>
                        <div class="lib-row-sub">${l.subtitle}</div>
                      </div>
                      <div class="lib-row-actions">
                        <button type="button" data-lib-open-lab="${sec.id}:${idx}">Open Lesson</button>
                      </div>
                    </div>
                  `
                  )
                  .join('')}
              </div>
            `;
          })
          .join('')}
      `;
    } else {
      bodyHtml = `
        <div class="lib-list">
          <div class="lib-row">
            <div>
              <strong>20-Minute Guided Daily Workout</strong>
              <div class="lib-row-sub">Structured 4-block session: Fretboard warmup (4m) → Chord changes (7m) → Lick (7m) → Reflection (2m).</div>
            </div>
            <div class="lib-row-actions">
              <button type="button" class="primary" data-lib-open-workout="true">Start 20-Min Workout</button>
            </div>
          </div>
          <div class="lib-row">
            <div>
              <strong>Classic Theory &amp; Groove Workbench (All Controls)</strong>
              <div class="lib-row-sub">Access all 4 Practice Feels, 6 Band Jam Grooves, CAGED scale overlays, and custom 4-chord editor.</div>
            </div>
            <div class="lib-row-actions">
              <button type="button" data-lib-open-lab="voiceleading:0">Open Theory Lab</button>
            </div>
          </div>
        </div>
      `;
    }

    this.libraryModal.innerHTML = `
      <div class="lib-backdrop" data-close-library="true"></div>
      <div class="lib-sheet" role="dialog" aria-modal="true" aria-label="Songs, Licks & Theory Lab Library">
        <header class="lib-header">
          <div>
            
            <h3>Library &amp; Lab</h3>
          </div>
          ${this.libraryTab === 'songs' ? '<button type="button" data-lib-adapt>✨ Adapt Song</button><button type="button" data-lib-import>Import file</button>' : ''}
          <button type="button" data-close-library="true">✕ Close</button>
        </header>
        <div class="lib-toolbar">
          <div class="lib-tabs">
            <button type="button" class="${this.libraryTab === 'songs' ? 'active' : ''}" data-lib-tab="songs">Songs (${songs.length})</button>
            <button type="button" class="${this.libraryTab === 'licks' ? 'active' : ''}" data-lib-tab="licks">Licks (14)</button>
            <button type="button" class="${this.libraryTab === 'lab' ? 'active' : ''}" data-lib-tab="lab">Fretboard Lab (12)</button>
            <button type="button" class="${this.libraryTab === 'workout' ? 'active' : ''}" data-lib-tab="workout">Workout &amp; Advanced</button>
          </div>
          <input type="search" id="libModalSearch" value="${escapeText(this.libraryQuery)}" aria-label="Filter library" placeholder="Search…" ${['songs','licks'].includes(this.libraryTab) ? '' : 'hidden'} />
        </div>
        <div class="lib-body">${bodyHtml}</div>
      </div>
    `;
  }

  // ============================================================================
  // EVENT WIRING
  // ============================================================================
  bindEvents() {
    // My Path events
    this.pathContainer?.addEventListener('click', e => {
      if (e.target.closest('[data-open-reconnect]')) {
        this.onModeChange?.('play');
        return;
      }
      const gripBtn = e.target.closest('[data-set-grip]');
      if (gripBtn) {
        const gripId = gripBtn.dataset.setGrip;
        if (GRIP_STYLES[gripId]) {
          this.masteryStore.profile.gripStyle = gripId;
          saveMasteryState(this.masteryStore);
          if (this.onApplyGripStyle) this.onApplyGripStyle(GRIP_STYLES[gripId]);
          this.renderMyPath();
        }
        return;
      }

      const goalBtn = e.target.closest('[data-set-goal]');
      if (goalBtn) {
        this.masteryStore.profile.goal = goalBtn.dataset.setGoal;
        saveMasteryState(this.masteryStore);
        this.renderMyPath();
        return;
      }

      const playSongBtn = e.target.closest('[data-open-play-song]');
      if (playSongBtn) {
        const songId = playSongBtn.dataset.openPlaySong;
        this.masteryStore.profile.activeSongId = songId;
        saveMasteryState(this.masteryStore);
        this.songWorkbench.selectSong(songId);
        if (this.onModeChange) this.onModeChange('play');
        return;
      }

      const practiceSongBtn = e.target.closest('[data-focus-practice-song]');
      if (practiceSongBtn) {
        const songId = practiceSongBtn.dataset.focusPracticeSong;
        const song = this.songWorkbench.songs.find(s => s.id === songId);
        if (song) {
          this.masteryStore.profile.activeSongId = song.id;
          saveMasteryState(this.masteryStore);
          const unlocks = getSongUnlockSkills(song, this.masteryStore);
          this.loadPracticeItem(unlocks[0]);
          if (this.onModeChange) this.onModeChange('practice');
        }
        return;
      }

      const unlockBtn = e.target.closest('[data-start-practice-unlock]');
      if (unlockBtn) {
        const idx = Number(unlockBtn.dataset.startPracticeUnlock) || 0;
        const song = this.getActiveSong();
        const unlocks = getSongUnlockSkills(song, this.masteryStore);
        if (unlocks[idx]) {
          this.loadPracticeItem(unlocks[idx]);
          if (this.onModeChange) this.onModeChange('practice');
        }
        return;
      }

      const decoderBtn = e.target.closest('[data-open-decoder]');
      if (decoderBtn) {
        this.onOpenDecoder?.(decoderBtn.dataset.openDecoder || 'decoder', { syncToActiveSong: true });
        return;
      }

      const libBtn = e.target.closest('[data-open-library]');
      if (libBtn) {
        this.openLibrary(libBtn.dataset.openLibrary || 'songs');
      }
    });

    // Practice Room events
    this.practiceContainer?.addEventListener('input', e => {
      if (e.target.id === 'practiceBpmSlider' && this.practiceItem) {
        this.setPracticeTempo(Number(e.target.value));
      }
    });

    this.practiceContainer?.addEventListener('click', e => {
      const target = e.target;

      if (target.closest('[data-open-reconnect]')) {
        this.onModeChange?.('play');
        return;
      }
      if (target.closest('#returnToPlayBtn')) {
        this.returnToPlay();
        return;
      }
      if (target.closest('#returnCountInBtn')) {
        this.returnToPlay(true);
        return;
      }
      if (target.closest('#practiceNeckBtn')) {
        this.toggleFullNeck();
        return;
      }
      if (target.closest('#practiceYoutubeBtn')) {
        this.toggleYouTubeBacking();
        return;
      }
      const faNeckMode = target.closest('[data-fa-neck-mode]');
      if (faNeckMode) {
        this.toggleFullNeck(faNeckMode.dataset.faNeckMode === 'full');
        return;
      }
      if (target.closest('#practiceStartBtn')) {
        if (this.practicePlaying) this.stopPractice();
        else this.startPractice();
        return;
      }
      if (target.closest('#practicePauseBtn')) {
        this.togglePracticePause();
        return;
      }
      if (target.closest('#practiceCountInToggle')) {
        this.practiceCountInOn = !this.practiceCountInOn;
        this.renderPractice();
        return;
      }
      if (target.closest('#practiceBpmDown') && this.practiceItem) {
        this.setPracticeTempo((this.nextPracticeBpm ?? this.practiceItem.bpm) - 5);
        return;
      }
      if (target.closest('#practiceBpmUp') && this.practiceItem) {
        this.setPracticeTempo((this.nextPracticeBpm ?? this.practiceItem.bpm) + 5);
        return;
      }

      if (target.closest('#openThreeLanesBtn')) {
        const song = this.getActiveSong();
        const firstBar = song?.bars?.[0]?.chord || { r: 0, q: 'maj' };
        this.lanesChord = { r: firstBar.r, q: firstBar.q };
        this.followAlongStepIdx = -1;
        this.practiceShowNeck = false;
        this.loadPracticeItem({
          id: `skill:lanes:${firstBar.r}:${firstBar.q}`,
          kind: 'lanes',
          title: `${chordLabel(firstBar)} · Three 2-String Lanes`,
          subtitle: 'Lane 1 (E–A) · Lane 2 (D–G) · Fast lane (B–e)',
          startBpm: 55,
          targetBpm: 90,
          beatsPerBar: 4
        });
        this.onModeChange?.('practice');
        this.renderPractice();
        return;
      }
      const laneChordBtn = target.closest('[data-lanes-chord]');
      if (laneChordBtn) {
        const [rStr, q] = laneChordBtn.dataset.lanesChord.split(':');
        this.lanesChord = { r: Number(rStr) || 0, q: q || 'maj' };
        this.followAlongStepIdx = -1;
        if (this.practiceItem?.kind === 'lanes') {
          this.practiceItem.title = `${chordLabel(this.lanesChord)} · Three 2-String Lanes`;
          this.practiceItem.id = `skill:lanes:${this.lanesChord.r}:${this.lanesChord.q}`;
        }
        this.renderPractice();
        return;
      }
      if (target.closest('#lanesLoopToggle')) {
        this.practiceLickLoop = !this.practiceLickLoop;
        this.renderPractice();
        return;
      }
      if (target.closest('#lanesClickToggle')) {
        this.lanesClickOn = !this.lanesClickOn;
        this.renderPractice();
        return;
      }
      if (target.closest('#lanesUpDownToggle')) {
        this.lanesUpAndDown = !this.lanesUpAndDown;
        this.followAlongStepIdx = -1;
        this.renderPractice();
        return;
      }
      const faStep = target.closest('[data-fa-step]');
      if (faStep) {
        this.selectFollowAlongStep(Number(faStep.dataset.faStep), 'practice');
        return;
      }
      const faGroup = target.closest('[data-fa-play-group]');
      if (faGroup) {
        this.playFollowAlongGroup(Number(faGroup.dataset.faPlayGroup), 'practice');
        return;
      }

      const chordBtn = target.closest('[data-practice-chord]');
      if (chordBtn && this.practiceItem?.kind === 'changes') {
        if (this.ensureAudioReady) this.ensureAudioReady();
        this.practiceChordIdx = Number(chordBtn.dataset.practiceChord) || 0;
        this.practicePassBeats = 0;
        this.syncFretboardToPractice();
        const model = this.getFretboardModel();
        if (this.strumNotes) this.strumNotes(model.playableVoicing);
        this.renderPractice();
        return;
      }

      const lickStepBtn = target.closest('[data-practice-lick-step]');
      if (lickStepBtn && this.practiceItem?.kind === 'lick') {
        if (this.ensureAudioReady) this.ensureAudioReady();
        const idx = Number(lickStepBtn.dataset.practiceLickStep);
        const n = this.practiceItem.lick?.notes?.[idx];
        if (n) {
          this.stopPractice();
          this.practiceLickStepIdx = idx;
          const st = this.getAppState();
          st.isPaused = true;
          st.pausedLitNotes = [{ s: n.s, f: n.f, midi: STRING_MIDI[n.s] + n.f }];
          this.playNote(STRING_MIDI[n.s] + n.f, 0, 1.8, 0.25, { s: n.s, f: n.f, fromClick: true });
          if (this.onRenderFretboard) this.onRenderFretboard();
          this.renderPractice();
        }
        return;
      }

      const checkinBtn = target.closest('[data-checkin-outcome]');
      if (checkinBtn && this.practiceItem) {
        const outcome = checkinBtn.dataset.checkinOutcome;
        const item = this.practiceItem;
        const completed = this.completedPracticeBpm;
        if (outcome !== 'clumsy' && completed === null) return;
        if (outcome === 'mastered' && completed < item.targetBpm) return;
        const passBpm = completed ?? item.bpm;
        const updated = recordPracticeCheckIn(this.masteryStore, item.id, {
          bpm: passBpm,
          outcome,
          targetBpm: item.targetBpm,
          title: item.title,
          kind: item.kind
        });
        saveMasteryState(this.masteryStore);

        this.completedPracticeBpm = null;
        if (outcome === 'clumsy') {
          this.setPracticeTempo(item.bpm - 5);
          this.practiceFeedbackMsg = 'Try again at the easier tempo on the next pass.';
        } else if (outcome === 'clean') {
          // Respect an explicit tempo selection made after this pass.
          if (item.bpm === passBpm && this.nextPracticeBpm === null) this.setPracticeTempo(passBpm + 5);
          this.practiceFeedbackMsg = `Saved ${passBpm} BPM · Best clean ${updated.bestCleanBpm} BPM.`;
        } else {
          this.practiceFeedbackMsg = `Mastered ✓ — Logged on My Path! Ready to take this back into Play.`;
        }
        this.renderPractice();
        this.renderMyPath();
        return;
      }

      const unlockBtn = target.closest('[data-start-practice-unlock]');
      if (unlockBtn) {
        const idx = Number(unlockBtn.dataset.startPracticeUnlock) || 0;
        const song = this.getActiveSong();
        const unlocks = getSongUnlockSkills(song, this.masteryStore);
        if (unlocks[idx]) {
          const source = this.returnPoint;
          const selected = idx === 0 && source?.detour
            ? practicePassage(song, source, this.masteryStore.profile.gripStyle)
            : unlocks[idx];
          this.loadPracticeItem(selected, source ?? undefined);
          this.onModeChange?.('practice');
          this.renderPractice();
        }
        return;
      }

      const playBack = target.closest('[data-open-play-song]');
      if (playBack) {
        this.stopPractice();
        this.songWorkbench.selectSong(playBack.dataset.openPlaySong);
        if (this.onModeChange) this.onModeChange('play');
        return;
      }

      const libBtn = target.closest('[data-open-library]');
      if (libBtn) {
        this.openLibrary(libBtn.dataset.openLibrary || 'licks');
      }
    });

    // Play Stage events
    this.playContainer?.addEventListener('change', e => {
      const reconnect = e.target.id === 'reconnectSongInput';
      if ((e.target.id === 'playFileInput' || reconnect) && e.target.files?.[0]) {
        const link = reconnect && localSongLink(this.masteryStore.profile.activeSongId);
        this.songWorkbench.handleFileImport(e.target.files[0], link).then(success => {
          if (!success) {
            this.playShowImport = !reconnect;
            this.renderPlay();
            this.playContainer.querySelector('#playRetryImportBtn')?.focus();
            return;
          }
          const active = this.songWorkbench.getActiveSong();
          if (active) {
            this.masteryStore.profile.activeSongId = active.id;
            saveMasteryState(this.masteryStore);
            this.practiceItem = null;
            this.returnPoint = null;
            if (link?.position && this.songWorkbench.restorePosition(link.position)) {
              this.playShowNeck = link.position.showNeck;
              this.onModeChange?.('play');
            }
            rememberLocalSong(active, playPosition(this.songWorkbench, active, this.playShowNeck));
          }
          this.playShowImport = false;
          this.renderPlay();
          this.renderMyPath();
        });
        e.target.value = '';
      }
    });

    this.playContainer?.addEventListener('input', e => {
      if (e.target.dataset?.audioSeek !== undefined) this.songWorkbench.seekRecording(Number(e.target.value));
      if (e.target.id === 'playStageSpeedSlider') {
        this.songWorkbench.speedPercent = Number(e.target.value) || 100;
        if (this.songWorkbench.audioEl) {
          this.songWorkbench.audioEl.preservesPitch = true;
          this.songWorkbench.audioEl.playbackRate = Math.max(0.5, Math.min(1.25, this.songWorkbench.speedPercent / 100));
        }
        const song = this.songWorkbench.getActiveSong();
        const eff = Math.max(30, Math.round((song?.bpm || 88) * (this.songWorkbench.speedPercent / 100)));
        const strong = this.playContainer.querySelector('.song-speed-field strong');
        if (strong) strong.textContent = `${this.songWorkbench.speedPercent}% (${eff} BPM)`;
        const log = this.playContainer.querySelector('#playLogCleanPassBtn');
        if (log) log.textContent = `✓ Log Clean Run (${eff} BPM)`;
      }
    });

    this.playContainer?.addEventListener('click', e => {
      const target = e.target;

      if (target.closest('#reconnectSongBtn')) {
        this.playContainer.querySelector('#reconnectSongInput')?.click();
        return;
      }
      if (target.closest('#playRetryImportBtn, #chooseSongBtn')) {
        this.playContainer.querySelector('#playFileInput')?.click();
        return;
      }
      if (target.closest('#playStagePlayBtn')) {
        if (this.songWorkbench.isPlaying) this.songWorkbench.stop();
        else this.songWorkbench.play();
        this.renderPlay();
        return;
      }
      if (target.closest('#playStagePauseBtn')) {
        this.songWorkbench.togglePause();
        this.renderPlay();
        return;
      }
      if (target.closest('#playStageLeadBtn')) {
        this.songWorkbench.leadGuitarOn = !this.songWorkbench.leadGuitarOn;
        this.renderPlay();
        return;
      }
      if (target.closest('#playStageBandBtn')) {
        this.songWorkbench.bandBackingOn = !this.songWorkbench.bandBackingOn;
        this.renderPlay();
        return;
      }
      if (target.closest('#playStageCountInBtn')) {
        this.songWorkbench.countInEnabled = !this.songWorkbench.countInEnabled;
        this.renderPlay();
        return;
      }
      if (target.closest('#playSendToPracticeBtn')) {
        this.practiceCurrentChange();
        return;
      }
      if (target.closest('#playOpenDecoderBtn')) {
        this.onOpenDecoder?.('decoder', { syncToActiveSong: true });
        return;
      }
      if (target.closest('#playLogCleanPassBtn')) {
        const song = this.songWorkbench.getActiveSong();
        const effBpm = Math.max(30, Math.round((song.bpm || 88) * (this.songWorkbench.speedPercent / 100)));
        recordPracticeCheckIn(this.masteryStore, `song:${song.id}`, {
          bpm: effBpm,
          outcome: 'clean',
          targetBpm: song.bpm || 88,
          title: song.title,
          kind: 'song'
        });
        saveMasteryState(this.masteryStore);
        if (this.onLiveReadout) this.onLiveReadout(`✓ Logged clean run of "${song.title}" at ${effBpm} BPM!`);
        this.renderPlay();
        this.renderMyPath();
        return;
      }
      if (target.closest('#playApplyAudioChartBtn')) {
        if (this.songWorkbench.applyRecordingChart(this.playContainer.querySelector('#playAudioBpmInput'), this.playContainer.querySelector('#playAudioChordsInput'))) {
          this.practiceItem = null;
          this.returnPoint = null;
          const song = this.songWorkbench.getActiveSong();
          rememberLocalSong(song, playPosition(this.songWorkbench, song, this.playShowNeck));
          this.renderMyPath();
        }
        return;
      }
      if (target.closest('#playMirrorCopyBtn')) {
        const md = this.getStyleMirrorMarkdown ? this.getStyleMirrorMarkdown() : '';
        if (md && navigator.clipboard?.writeText) navigator.clipboard.writeText(md).catch(() => {});
        if (this.onLiveReadout) this.onLiveReadout('Copied Style Mirror Markdown snapshot!');
        return;
      }
      if (target.closest('#playMirrorResetBtn')) {
        if (this.onResetStyleMirror) this.onResetStyleMirror();
        this.renderPlay();
        return;
      }

      const toggleBtn = target.closest('[data-play-toggle]');
      if (toggleBtn) {
        const which = toggleBtn.dataset.playToggle;
        if (which === 'neck') {
          this.toggleFullNeck();
          return;
        } else if (which === 'youtube') {
          this.toggleYouTubeBacking();
          return;
        } else if (which === 'tab') {
          this.playShowTab = !this.playShowTab;
          this.onModeChange?.('play');
        } else if (which === 'import') this.playShowImport = !this.playShowImport;
        else if (which === 'mirror') this.playShowMirror = !this.playShowMirror;
        this.renderPlay();
        return;
      }
      const playNeckMode = target.closest('[data-fa-neck-mode]');
      if (playNeckMode) {
        this.toggleFullNeck(playNeckMode.dataset.faNeckMode === 'full');
        return;
      }

      const secBtn = target.closest('[data-play-section]');
      if (secBtn) {
        this.songWorkbench.selectSection(secBtn.dataset.playSection);
        this.renderPlay();
        return;
      }
      const barBtn = target.closest('[data-play-bar]');
      if (barBtn) {
        this.songWorkbench.selectBar(Number(barBtn.dataset.playBar));
        this.renderPlay();
        return;
      }
      const stepBtn = target.closest('[data-play-step-idx]');
      if (stepBtn) {
        if (this.ensureAudioReady) this.ensureAudioReady();
        const evIdx = Number(stepBtn.dataset.playStepIdx);
        const song = this.songWorkbench.getActiveSong();
        const ev = song?.bars?.[this.songWorkbench.activeBarIdx]?.events?.[evIdx];
        if (ev?.notes?.length) {
          this.songWorkbench.stop();
          const st = this.getAppState();
          st.isPaused = true;
          st.pausedLitNotes = ev.notes.map(n => ({ s: n.s, f: n.f, midi: n.midi }));
          ev.notes.forEach((n, i) => this.playNote(n.midi, i * 0.035, 1.8, 0.25, { s: n.s, f: n.f, fromClick: true }));
          if (this.onRenderFretboard) this.onRenderFretboard();
        }
        return;
      }

      const playFaStep = target.closest('[data-fa-step]');
      if (playFaStep) {
        this.selectFollowAlongStep(Number(playFaStep.dataset.faStep), 'play');
        return;
      }
      const playFaGroup = target.closest('[data-fa-play-group]');
      if (playFaGroup) {
        this.playFollowAlongGroup(Number(playFaGroup.dataset.faPlayGroup), 'play');
        return;
      }

      const libBtn = target.closest('[data-open-library]');
      if (libBtn) {
        this.openLibrary(libBtn.dataset.openLibrary || 'songs');
      }
    });

    // Persistent YouTube Backing Track Dock events
    this.ytDockContainer?.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.id === 'ytUrlInput') {
        e.preventDefault();
        this.youtubeBacking.loadFromInput(e.target.value);
        this.renderYouTubeDock();
      } else if (e.key === 'Enter' && e.target.id === 'ytCustomChordsInput') {
        e.preventDefault();
        this.ytDockContainer.querySelector('#ytApplyChordsBtn')?.click();
      }
    });

    this.ytDockContainer?.addEventListener('change', e => {
      if (e.target.id === 'ytLoopAInput' || e.target.id === 'ytLoopBInput') {
        const aEl = this.ytDockContainer.querySelector('#ytLoopAInput');
        const bEl = this.ytDockContainer.querySelector('#ytLoopBInput');
        const aVal = parseTimecode(aEl?.value);
        const bVal = parseTimecode(bEl?.value);
        this.youtubeBacking.setLoopPoints(aVal, bVal, aVal !== null && bVal !== null);
      }
    });

    this.ytDockContainer?.addEventListener('click', e => {
      const target = e.target;
      if (target.closest('#ytCloseDockBtn')) {
        this.toggleYouTubeBacking(false);
        return;
      }
      const curatedBtn = target.closest('#ytLoadCuratedBtn');
      if (curatedBtn) {
        const vid = curatedBtn.dataset.ytCuratedId;
        if (vid) {
          this.youtubeBacking.loadFromInput(`https://www.youtube.com/watch?v=${vid}`);
          const mode = this.getAppState().appMode;
          if (mode === 'practice') this.renderPractice();
          else if (mode === 'play') this.renderPlay();
        }
        return;
      }
      if (target.closest('#ytLoadBtn')) {
        const inp = this.ytDockContainer.querySelector('#ytUrlInput');
        if (inp) {
          this.youtubeBacking.loadFromInput(inp.value);
          const mode = this.getAppState().appMode;
          if (mode === 'practice') this.renderPractice();
          else if (mode === 'play') this.renderPlay();
        }
        return;
      }
      if (target.closest('#ytRemoveBtn')) {
        this.youtubeBacking.clearTrack();
        const mode = this.getAppState().appMode;
        if (mode === 'practice') this.renderPractice();
        else if (mode === 'play') this.renderPlay();
        return;
      }
      const speedBtn = target.closest('[data-yt-speed]');
      if (speedBtn) {
        this.youtubeBacking.setSpeed(Number(speedBtn.dataset.ytSpeed));
        return;
      }
      const capBtn = target.closest('[data-yt-capture]');
      if (capBtn) {
        this.youtubeBacking.capturePoint(capBtn.dataset.ytCapture);
        return;
      }
      if (target.closest('#ytLoopToggleBtn')) {
        const aEl = this.ytDockContainer.querySelector('#ytLoopAInput');
        const bEl = this.ytDockContainer.querySelector('#ytLoopBInput');
        const aVal = parseTimecode(aEl?.value);
        const bVal = parseTimecode(bEl?.value);
        if (aVal !== null && bVal !== null && !this.youtubeBacking.loopEnabled) {
          this.youtubeBacking.setLoopPoints(aVal, bVal, true);
        } else {
          this.youtubeBacking.toggleLoop();
        }
        return;
      }
      if (target.closest('#ytLoopClearBtn')) {
        this.youtubeBacking.clearLoop();
        return;
      }
      if (target.closest('#ytApplyChordsBtn')) {
        const inp = this.ytDockContainer.querySelector('#ytCustomChordsInput');
        const parsed = parseChordProgressionText(inp?.value || '');
        if (!parsed.length) {
          this.youtubeBacking.error = 'Enter chords separated by | or spaces, e.g. Am | F | C | G.';
          this.renderYouTubeDock();
          return;
        }
        this.youtubeBacking.error = '';
        const chords = parsed.slice(0, 4).map(c => ({ r: c.r, q: c.q }));
        const label = parsed.slice(0, 4).map(c => c.symbol).join(' → ');
        this.loadPracticeItem(
          {
            id: `skill:yt-jam:${chords.map(c => `${c.r}${c.q}`).join('-')}`,
            kind: 'changes',
            isCustomJam: true,
            title: `YouTube Jam: ${label}`,
            subtitle: 'Custom chord map synced with your YouTube backing track',
            chords,
            anchorFret: 5,
            startBpm: 76,
            targetBpm: 96,
            groovePattern: 'neosoul'
          },
          null
        );
        this.onModeChange?.('practice');
        this.renderPractice();
        return;
      }
    });

    // Keep keyboard navigation inside the library while the music continues.
    this.libraryModal?.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); this.closeLibrary(); return; }
      if (e.key !== 'Tab') return;
      const items = this.libraryModal.querySelectorAll('button:not(:disabled), input:not([hidden])');
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && e.target === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && e.target === last) { e.preventDefault(); first.focus(); }
    });

    // Library Modal events
    this.libraryModal?.addEventListener('input', e => {
      if (e.target.id === 'libModalSearch') {
        this.libraryQuery = e.target.value;
        this.renderLibraryModal();
        const inp = this.libraryModal.querySelector('#libModalSearch');
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      }
    });

    this.libraryModal?.addEventListener('click', e => {
      const target = e.target;
      if (target.closest('[data-close-library]')) {
        this.closeLibrary();
        return;
      }
      if (target.closest('[data-lib-adapt]')) {
        this.closeLibrary();
        this.onOpenDecoder?.('adapt');
        return;
      }
      if (target.closest('[data-lib-import]')) {
        this.closeLibrary();
        this.playShowImport = true;
        this.onModeChange?.('play');
        this.renderPlay();
        const input = this.playContainer.querySelector('#chooseSongBtn');
        input?.scrollIntoView({block: 'center'});
        input?.focus();
        return;
      }
      if (target.closest('[data-lib-clear]')) {
        this.libraryQuery = '';
        this.librarySongLane = 'all';
        this.renderLibraryModal();
        this.libraryModal.querySelector('#libModalSearch')?.focus();
        return;
      }
      const laneBtn = target.closest('[data-lib-lane]');
      if (laneBtn) {
        this.librarySongLane = laneBtn.dataset.libLane || 'all';
        this.renderLibraryModal();
        return;
      }
      const tabBtn = target.closest('[data-lib-tab]');
      if (tabBtn) {
        this.libraryTab = tabBtn.dataset.libTab;
        this.libraryQuery = '';
        this.renderLibraryModal();
        this.libraryModal.querySelector('.lib-tabs .active')?.focus();
        return;
      }
      const playSong = target.closest('[data-lib-play-song]');
      if (playSong) {
        const songId = playSong.dataset.libPlaySong;
        this.masteryStore.profile.activeSongId = songId;
        saveMasteryState(this.masteryStore);
        this.songWorkbench.selectSong(songId);
        this.closeLibrary();
        if (this.onModeChange) this.onModeChange('play');
        return;
      }
      const pracSong = target.closest('[data-lib-practice-song]');
      if (pracSong) {
        const song = this.songWorkbench.songs.find(s => s.id === pracSong.dataset.libPracticeSong);
        if (song) {
          this.masteryStore.profile.activeSongId = song.id;
          saveMasteryState(this.masteryStore);
          const unlocks = getSongUnlockSkills(song, this.masteryStore);
          this.loadPracticeItem(unlocks[0]);
          this.closeLibrary();
          if (this.onModeChange) this.onModeChange('practice');
        }
        return;
      }
      const pracLick = target.closest('[data-lib-practice-lick]');
      if (pracLick) {
        const [styleCat, idxStr] = pracLick.dataset.libPracticeLick.split(':');
        const idx = Number(idxStr) || 0;
        const lk = (LICKS_BY_STYLE[styleCat] || [])[idx];
        if (lk) {
          this.loadPracticeItem(
            {
              id: `lick:${lk.id}`,
              kind: 'lick',
              title: lk.title,
              subtitle: lk.subtitle,
              why: lk.practice?.variation || lk.subtitle,
              styleCategory: styleCat,
              lickIndex: idx,
              lick: lk,
              startBpm: Math.max(46, Math.round((lk.setup?.bpm || 72) * 0.72)),
              targetBpm: lk.setup?.bpm || 72
            },
            null
          );
          this.closeLibrary();
          if (this.onModeChange) this.onModeChange('practice');
        }
        return;
      }
      const openLab = target.closest('[data-lib-open-lab]');
      if (openLab) {
        const [stageId, idxStr] = openLab.dataset.libOpenLab.split(':');
        this.closeLibrary();
        if (this.onOpenLegacyLab) this.onOpenLegacyLab(stageId, Number(idxStr) || 0);
        return;
      }
      if (target.closest('[data-lib-open-workout]')) {
        this.closeLibrary();
        if (this.onOpenWorkout) this.onOpenWorkout();
      }
    });
  }
}
