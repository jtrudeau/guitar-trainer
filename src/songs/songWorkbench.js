// @ts-check
import { NOTES, QUALITIES, STRING_MIDI, STRING_NAMES } from '../theory/fretboardSolver.js';
import {
  STARTER_SONGS,
  parseGuitarProBytes,
  createAudioTrackSong,
  renderBarsToAsciiTab
} from './songLibrary.js';
import { analyzeNoteAgainstChord, parseChordProgressionText } from './chordParser.js';
import { getMasterVolume, isAudioMuted } from '../audio/cleanGuitarAudio.js';

function elapsed(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export function escapeText(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

/**
 * Self-contained controller for Stage 06: Songs & Harmonic X-Ray Workbench.
 * Keeps Song Workbench logic modular and cleanly separated from index.html.
 */
export class SongWorkbenchController {
  constructor({
    container,
    getState,
    ensureAudioReady,
    startCountIn,
    startReturnCountIn,
    playNote,
    playBandBackingBeat,
    clearAudioTimers,
    onSongChordChange,
    onSendToVoiceLeading,
    onLiveReadout,
    onRenderFretboard,
    onSidebarUpdate,
    getStyleMirrorSummary,
    getStyleMirrorMarkdown,
    onResetStyleMirror
  }) {
    this.container = container;
    this.getState = getState;
    this.ensureAudioReady = ensureAudioReady;
    this.startCountIn = startCountIn;
    this.startReturnCountIn = startReturnCountIn || startCountIn;
    this.returnReady = false;
    this.playNote = playNote;
    this.playBandBackingBeat = playBandBackingBeat;
    this.clearAudioTimers = clearAudioTimers;
    this.onSongChordChange = onSongChordChange;
    this.onSendToVoiceLeading = onSendToVoiceLeading;
    this.onLiveReadout = onLiveReadout;
    this.onRenderFretboard = onRenderFretboard;
    this.onSidebarUpdate = onSidebarUpdate;
    this.getStyleMirrorSummary = getStyleMirrorSummary;
    this.getStyleMirrorMarkdown = getStyleMirrorMarkdown;
    this.onResetStyleMirror = onResetStyleMirror;

    this.songs = [...STARTER_SONGS];
    this.activeSongId = this.songs[0].id;
    this.activeBarIdx = 0;
    this.activeEventIdx = -1;
    this.loopStartBar = 0;
    this.loopEndBar = Math.min(3, this.songs[0].bars.length - 1);
    this.loopEnabled = true;
    this.speedPercent = 100;
    this.bandBackingOn = true;
    this.leadGuitarOn = true;
    this.countInEnabled = true;
    this.countInBeat = 0; // 0 = idle, 1..4 = counting in
    this.onCountInBeat = null;
    this.cancelCountInFn = null;
    this.xrayMode = 'full'; // 'full' | 'targets' | 'ear'

    this.isPlaying = false;
    this.isPaused = false;
    this.currentBeatInBar = 0;
    this.beatTimer = null;
    this.scheduledEventTimers = [];
    this.audioEl = null;
    this.playRequest = 0;
    this.playbackError = '';
    this.importing = false;
    this.onAudioStateChange = null;
    this.audioSyncRaf = null;
    this.importError = '';

    this.bindContainerEvents();
  }

  getActiveSong() {
    return this.songs.find(s => s.id === this.activeSongId) || this.songs[0];
  }

  getActiveChord() {
    const song = this.getActiveSong();
    const b = song?.bars?.[this.activeBarIdx] || song?.bars?.[0];
    return b?.chord || { r: 0, q: 'maj', symbol: 'C', displayName: 'C' };
  }

  isEarChallengeActive() {
    return this.xrayMode === 'ear';
  }

  selectSong(songId) {
    this.stop();
    const song = this.songs.find(s => s.id === songId);
    if (!song) return;
    this.activeSongId = song.id;
    this.playbackError = '';
    if (song.kind === 'audio') this.loadRecording(song);
    this.activeBarIdx = 0;
    const firstSec = song.sections?.[0];
    this.loopStartBar = firstSec ? firstSec.startBar : 0;
    this.loopEndBar = firstSec ? firstSec.endBar : Math.min(3, song.bars.length - 1);
    this.importError = '';
    this.syncFretboardToActiveBar();
    this.render();
    if (this.onSidebarUpdate) this.onSidebarUpdate();
  }

  selectSection(secId) {
    const song = this.getActiveSong();
    const sec = song?.sections?.find(s => s.id === secId);
    if (!sec) return;
    this.loopStartBar = sec.startBar;
    this.loopEndBar = sec.endBar;
    this.selectBar(sec.startBar);
  }

  selectBar(barIdx) {
    const song = this.getActiveSong();
    if (!song || barIdx < 0 || barIdx >= song.bars.length) return;
    if (this.returnReady) this.stop();
    if (this.loopEnabled && (barIdx < this.loopStartBar || barIdx > this.loopEndBar)) {
      const section = song.sections?.find(s => barIdx >= s.startBar && barIdx <= s.endBar);
      this.loopStartBar = section?.startBar ?? barIdx;
      this.loopEndBar = section?.endBar ?? song.bars.length - 1;
    }
    this.activeBarIdx = barIdx;
    this.currentBeatInBar = 0;
    if (song.kind === 'audio' && this.audioEl) {
      const barSec = (60 / Math.max(40, song.bpm)) * (song.beatsPerBar || 4);
      this.seekRecording(barIdx * barSec);
    }
    this.syncFretboardToActiveBar();
    this.render();
  }

  syncFretboardToActiveBar() {
    const song = this.getActiveSong();
    const activeBar = song?.bars?.[this.activeBarIdx];
    if (!song || !activeBar) return;
    if (this.onSongChordChange) {
      this.onSongChordChange({
        chord: activeBar.chord,
        anchorFret: song.anchorFret || 5,
        bpm: song.bpm || 88,
        groovePattern: song.groovePattern || 'neosoul',
        xrayMode: this.xrayMode
      });
    }
  }

  clearPlaybackTimers() {
    this.playRequest++;
    if (this.cancelCountInFn) {
      this.cancelCountInFn();
      this.cancelCountInFn = null;
    }
    this.countInBeat = 0;
    this.onCountInBeat?.(0, 0);
    if (this.beatTimer) {
      clearTimeout(this.beatTimer);
      this.beatTimer = null;
    }
    this.scheduledEventTimers.forEach(id => clearTimeout(id));
    this.scheduledEventTimers = [];
    if (this.audioSyncRaf) {
      cancelAnimationFrame(this.audioSyncRaf);
      this.audioSyncRaf = null;
    }
    if (this.clearAudioTimers) this.clearAudioTimers();
  }

  restorePosition(position) {
    const song = this.songs.find(s => s.id === position.songId);
    if (!song || (song.kind === 'audio' && !song.audioUrl)) return false;
    const { bar, start, end, speed } = position;
    if (![bar, start, end, speed].every(Number.isInteger) || start < 0 || start > end ||
        !song.bars[bar] || !song.bars[end] || speed < 50 || speed > 110) return false;

    // Avoid reloading a live media element. Return to beat one of the saved bar.
    if (this.activeSongId !== song.id) this.selectSong(song.id);
    else this.stop();
    this.loopStartBar = start;
    this.loopEndBar = end;
    this.loopEnabled = position.loop;
    this.speedPercent = speed;
    this.bandBackingOn = position.band;
    this.leadGuitarOn = position.lead;
    this.countInEnabled = position.count;
    this.selectBar(bar);
    this.isPaused = true;
    this.returnReady = true;
    return true;
  }

  play() {
    if (this.ensureAudioReady) this.ensureAudioReady();
    const song = this.getActiveSong();
    if (!song || !song.bars.length) return;

    const returning = this.returnReady;
    this.returnReady = false;
    this.clearPlaybackTimers();
    this.isPlaying = true;
    this.isPaused = false;
    this.activeEventIdx = -1;
    if (this.loopEnabled && (this.activeBarIdx < this.loopStartBar || this.activeBarIdx > this.loopEndBar)) {
      this.activeBarIdx = this.loopStartBar;
    }
    this.currentBeatInBar = 0;

    const request = this.playRequest;
    const startNow = () => {
      if (request !== this.playRequest) return;
      this.countInBeat = 0;
      this.onCountInBeat?.(0, 0);
      this.cancelCountInFn = null;
      if (!this.isPlaying || this.isPaused) return;
      if (song.kind === 'audio') {
        this.playAudioSong();
      } else {
        this.scheduleCurrentBar();
        this.render();
      }
    };

    const countIn = returning ? this.startReturnCountIn : this.countInEnabled && this.startCountIn;
    if (countIn) {
      const tempo = (song.bpm || 88) * this.speedPercent / 100;
      const effectiveBpm = song.kind === 'audio' ? tempo : Math.max(30, Math.round(tempo));
      const beats = song.beatsPerBar || 4;
      this.countInBeat = 1;
      this.render();
      this.cancelCountInFn = countIn({
        beats,
        bpm: effectiveBpm,
        onBeat: (beatNum, total) => {
          if (request !== this.playRequest) return;
          this.countInBeat = beatNum;
          this.onCountInBeat?.(beatNum, total);
          if (this.onLiveReadout) {
            this.onLiveReadout(`🔔 Count-in: ${beatNum} / ${total} — Hands on the neck!`);
          }
          const badge = this.container?.querySelector('#songCountInBadge');
          if (badge) {
            badge.hidden = false;
            badge.textContent = `Count-In: ${beatNum} / ${total}`;
          }
        },
        onDone: startNow
      });
    } else {
      startNow();
    }
  }

  // Both panels redraw their controls. Keep the media clock outside both DOM trees.
  loadRecording(song) {
    if (!this.audioEl) {
      const audio = document.createElement('audio');
      audio.id = 'playLocalAudioEl';
      audio.hidden = true;
      document.body.append(audio);
      this.audioEl = audio;
      audio.addEventListener('loadedmetadata', () => this.updateAudioPosition());
      audio.addEventListener('timeupdate', () => this.updateAudioPosition());
      audio.addEventListener('error', () => {
        if (audio.error && this.getActiveSong()?.kind === 'audio') this.failPlayback();
      });
      audio.addEventListener('ended', () => {
        if (!audio.ended || this.getActiveSong()?.kind !== 'audio') return;
        this.stop();
        this.seekRecording(0);
        this.onAudioStateChange?.();
      });
    }
    this.audioEl.src = song.audioUrl;
    this.syncAudioVolume();
  }

  syncAudioVolume() {
    if (!this.audioEl) return;
    this.audioEl.volume = getMasterVolume();
    this.audioEl.muted = isAudioMuted();
  }

  failPlayback() {
    this.playbackError = 'Could not play this recording. Retry Play or import a readable audio file.';
    this.stop();
    this.onAudioStateChange?.();
  }

  async playAudioSong() {
    const request = this.playRequest;
    this.playbackError = '';
    const audio = this.audioEl;
    if (!audio) return this.failPlayback();
    if (audio.error) audio.load();
    audio.preservesPitch = true;
    audio.playbackRate = this.speedPercent / 100;
    try {
      await audio.play();
    } catch {
      if (request === this.playRequest) this.failPlayback();
      return;
    }
    if (request !== this.playRequest) return;
    this.syncAudioLoop();
    this.render();
    this.onAudioStateChange?.();
  }

  recordingControls() {
    const song = this.getActiveSong();
    const duration = this.audioEl?.duration;
    const time = this.audioEl?.currentTime || 0;
    return `
      ${this.playbackError ? `<div class="song-error-banner" role="alert">${this.playbackError}</div>` : ''}
      <div style="display:flex;align-items:center;gap:12px">
        <input type="range" aria-label="Recording position" data-audio-seek min="0" step="0.1" style="flex:1;min-width:60px"
          max="${duration || 0}" value="${time}" ${duration ? '' : 'disabled'} />
        <span data-audio-time>${elapsed(time)} / ${elapsed(duration || 0)}</span>
      </div>
      <p style="margin:8px 0;font-size:.85rem">${song.chartConfirmed ? 'Chart confirmed.' : 'Example chords and tempo. Confirm the chart to match your recording.'} Session only. Reopen the file after reload.</p>`;
  }

  updateAudioPosition() {
    const audio = this.audioEl;
    if (!audio || this.getActiveSong().kind !== 'audio' || !Number.isFinite(audio.duration)) return;
    document.querySelectorAll('input[data-audio-seek]').forEach(slider => {
      slider.removeAttribute('disabled');
      slider.setAttribute('max', String(audio.duration));
      if (slider instanceof HTMLInputElement) slider.value = String(audio.currentTime);
    });
    document.querySelectorAll('[data-audio-time]').forEach(span => {
      span.textContent = `${elapsed(audio.currentTime)} / ${elapsed(audio.duration)}`;
    });
  }

  seekRecording(seconds) {
    const song = this.getActiveSong();
    if (song.kind !== 'audio' || !this.audioEl || !Number.isFinite(seconds)) return;
    this.audioEl.currentTime = Math.max(0, Math.min(seconds, this.audioEl.duration || seconds));
    const barSec = (60 / song.bpm) * song.beatsPerBar;
    const bar = Math.min(song.bars.length - 1, Math.floor((this.audioEl.currentTime + 1e-6) / barSec));
    if (bar < this.loopStartBar || bar > this.loopEndBar) {
      const section = song.sections.find(sec => bar >= sec.startBar && bar <= sec.endBar);
      this.loopStartBar = section.startBar;
      this.loopEndBar = section.endBar;
    }
    this.syncAudioBar();
    this.updateAudioPosition();
  }

  applyRecordingChart(bpmInput, chordsInput) {
    const song = this.getActiveSong();
    const bpm = Number(bpmInput.value);
    const chordText = chordsInput.value.trim();
    const tokens = chordText.split(/[|,;\s]+/).filter(Boolean);
    if (!bpmInput.reportValidity() || !bpm || song.kind !== 'audio') return;
    const valid = tokens.length > 0 && parseChordProgressionText(chordText).length === tokens.length &&
      tokens.every(token => /^[A-Ga-g][a-zA-Z0-9#♯♭+()°øΔ△/-]*$/.test(token));
    chordsInput.setCustomValidity(valid ? '' : 'Enter a chord for each bar, such as A | D | E7 | A.');
    if (!chordsInput.reportValidity()) return;
    return this.setRecordingChart(song, bpm, chordText);
  }

  setRecordingChart(song, bpm, chordText) {
    const chart = createAudioTrackSong({ ...song, bpm, chordText });
    Object.assign(song, {
      bpm, chordText, chartConfirmed: true, bars: chart.bars, sections: chart.sections,
      keyLabel: `${chart.bars[0].chord.symbol} · ${bpm} BPM`,
      xrayOverview: 'Your chart follows the recording. Reopen the file after reload.'
    });
    this.loopStartBar = 0;
    this.loopEndBar = song.sections[0].endBar;
    this.selectBar(0);
    return true;
  }

  syncAudioLoop() {
    if (!this.isPlaying || this.isPaused || !this.audioEl) return;
    this.syncAudioBar();
    this.audioSyncRaf = requestAnimationFrame(() => this.syncAudioLoop());
  }

  syncAudioBar() {
    const song = this.getActiveSong();
    if (!song || song.kind !== 'audio') return;

    const barSec = (60 / Math.max(40, song.bpm)) * (song.beatsPerBar || 4);
    const loopStart = this.loopStartBar * barSec;
    const loopEnd = (this.loopEndBar + 1) * barSec;

    if (song.chartConfirmed && this.loopEnabled && loopEnd > loopStart && this.audioEl.currentTime >= loopEnd) {
      this.audioEl.currentTime = loopStart;
    }

    if (song.chartConfirmed && this.isPlaying && !this.isPaused) {
      const beat = Math.floor(this.audioEl.currentTime * song.bpm / 60) % (song.beatsPerBar || 4);
      if (beat !== this.currentBeatInBar) {
        this.currentBeatInBar = beat;
        this.onBeat?.(beat);
      }
    }
    const nextBarIdx = Math.max(
      0,
      Math.min(song.bars.length - 1, Math.floor((this.audioEl.currentTime + 1e-6) / barSec) % song.bars.length)
    );
    if (nextBarIdx !== this.activeBarIdx) {
      this.activeBarIdx = nextBarIdx;
      this.syncFretboardToActiveBar();
      this.updateActiveBarHighlights();
    }

  }

  scheduleCurrentBar(startMs = performance.now()) {
    if (!this.isPlaying || this.isPaused) return;
    const song = this.getActiveSong();
    const activeBar = song?.bars?.[this.activeBarIdx];
    if (!song || !activeBar) {
      this.stop();
      return;
    }

    const beatsPerBar = song.beatsPerBar || 4;
    const effectiveBpm = Math.max(30, Math.round((song.bpm || 88) * (this.speedPercent / 100)));
    const beatSec = 60 / effectiveBpm;
    // Schedule against an absolute bar grid. DOM work must not make every
    // bar longer. After a background-tab stall, resume without a burst.
    const now = performance.now();
    if (Math.abs(now - startMs) > 100) startMs = now;
    const barMs = beatSec * beatsPerBar * 1000;
    const delayUntil = ms => Math.max(0, Math.round(startMs + ms - performance.now()));

    this.syncFretboardToActiveBar();
    this.activeEventIdx = -1;
    this.render();

    // Keep the visible beat on the backing clock, including when the band is muted.
    if (this.onBeat || (this.bandBackingOn && this.playBandBackingBeat)) {
      const state = this.getState();
      for (let b = 0; b < beatsPerBar; b++) {
        const tid = setTimeout(() => {
          if (!this.isPlaying || this.isPaused) return;
          this.currentBeatInBar = b;
          this.onBeat?.(b);
          if (!this.bandBackingOn || !this.playBandBackingBeat) return;
          this.playBandBackingBeat({
            barIndex: this.activeBarIdx,
            beatIdx: b,
            beatsPerChord: beatsPerBar,
            groovePattern: song.groovePattern || 'comp',
            chord: activeBar.chord,
            playableVoicing: state.activeSongVoicing || [],
            bpm: effectiveBpm,
            drumsEnabled: state.drumsEnabled
          });
        }, delayUntil(b * beatSec * 1000));
        this.scheduledEventTimers.push(tid);
      }
    }

    // Schedule exact TAB beats: move live cursor + light up fretboard (and sound guitar when Lead Guitar is On!)
    const events = activeBar.events || [];
    events.forEach((ev, evIdx) => {
      const delayMs = Math.max(0, Math.round((ev.beat || 0) * beatSec * 1000));
      const durSec = Math.max(0.28, (ev.dur || 0.5) * beatSec * 1.15);
      const tid = setTimeout(() => {
        if (!this.isPlaying || this.isPaused) return;
        this.activeEventIdx = evIdx;
        this.updateActiveEventHighlight();
        const nextEv = events[evIdx + 1];
        const glideMs = nextEv
          ? Math.max(80, Math.round(((nextEv.beat || 0) - (ev.beat || 0)) * beatSec * 1000))
          : Math.max(120, Math.round((beatsPerBar - (ev.beat || 0)) * beatSec * 1000));
        this.onEvent?.({ barIdx: this.activeBarIdx, evIdx, durMs: glideMs, beatSec });

        const lockedNotes = [];
        for (const n of ev.notes || []) {
          lockedNotes.push({ s: n.s, f: n.f, midi: n.midi });
          if (this.leadGuitarOn) {
            this.playNote(n.midi, 0, durSec, 0.24, { s: n.s, f: n.f });
          } else {
            // Even when Lead Guitar is muted ("You Play!"), light up the target fret silently on the neck!
            const st = this.getState();
            st.litNotes = st.litNotes.filter(ln => !(ln.s === n.s && ln.f === n.f));
            st.litNotes.push({
              s: n.s,
              f: n.f,
              midi: n.midi,
              duration: Math.max(0.45, durSec),
              startedAt: performance.now()
            });
            if (this.onRenderFretboard) this.onRenderFretboard();
          }
        }
        const st = this.getState();
        st.pausedLitNotes = lockedNotes;
      }, delayUntil(delayMs));
      this.scheduledEventTimers.push(tid);
    });

    // Advance to next bar
    this.beatTimer = setTimeout(() => {
      if (!this.isPlaying || this.isPaused) return;
      let nextBar = this.activeBarIdx + 1;
      if (this.loopEnabled && nextBar > this.loopEndBar) {
        nextBar = this.loopStartBar;
      } else if (nextBar >= song.bars.length) {
        if (this.loopEnabled) nextBar = this.loopStartBar;
        else {
          this.stop();
          return;
        }
      }
      this.activeBarIdx = nextBar;
      this.scheduledEventTimers = [];
      this.scheduleCurrentBar(startMs + barMs);
    }, delayUntil(barMs));
  }

  togglePause() {
    if (this.returnReady) {
      this.play();
      return true;
    }
    const song = this.getActiveSong();
    if (!song) return false;

    if (song.kind === 'audio' && this.audioEl) {
      if (this.isPlaying && !this.isPaused) {
        this.audioEl.pause();
        this.isPaused = true;
        this.clearPlaybackTimers();
        if (this.onLiveReadout) {
          this.onLiveReadout(`⏸ Paused ${song.title} on Bar ${this.activeBarIdx + 1} (${this.getActiveChord().symbol})`);
        }
        this.render();
        return true;
      } else if (this.isPaused) {
        this.isPaused = false;
        this.playAudioSong();
        this.render();
        return true;
      }
      return false;
    }

    if (this.isPlaying && !this.isPaused) {
      this.isPaused = true;
      this.clearPlaybackTimers();
      const ch = this.getActiveChord();
      if (this.onLiveReadout) {
        this.onLiveReadout(
          `⏸ Paused ${song.title} · Bar ${this.activeBarIdx + 1} (${ch.symbol}) — Notes frozen on neck`
        );
      }
      if (this.onRenderFretboard) this.onRenderFretboard();
      this.render();
      return true;
    }

    if (this.isPaused) {
      this.isPaused = false;
      this.isPlaying = true;
      this.scheduleCurrentBar();
      this.render();
      return true;
    }

    return false;
  }

  stop() {
    this.returnReady = false;
    this.isPlaying = false;
    this.isPaused = false;
    this.activeEventIdx = -1;
    this.clearPlaybackTimers();
    if (this.audioEl) {
      this.audioEl.pause();
    }
    const st = this.getState();
    st.pausedLitNotes = [];
    if (this.onRenderFretboard) this.onRenderFretboard();
    this.render();
  }

  updateActiveEventHighlight() {
    if (!this.container) return;
    this.container.querySelectorAll('[data-song-step-idx]').forEach(el => {
      const idx = Number(el.dataset.songStepIdx);
      el.classList.toggle('playing', idx === this.activeEventIdx);
    });
  }

  async handleFileImport(file, reconnect = null) {
    if (!file || this.importing) return false;
    this.importError = '';
    this.importing = true;
    this.render();
    this.onAudioStateChange?.();
    const lower = file.name.toLowerCase();
    const localFile = { name: file.name, size: file.size };

    try {
      if (reconnect && (file.name !== reconnect.file.name || file.size !== reconnect.file.size)) {
        this.importError = 'This file does not match the saved source. Choose the original file.';
        return false;
      }
      if (/\.(gp|gp3|gp4|gp5|gpx|gp7|gp8|xml|musicxml|alphatex|tex)$/.test(lower)) {
        const buf = await file.arrayBuffer();
        const song = await parseGuitarProBytes(new Uint8Array(buf), file.name);
        song.localFile = localFile;
        if (reconnect) song.id = reconnect.id;
        this.songs.unshift(song);
        this.selectSong(song.id);
        if (this.onLiveReadout) {
          this.onLiveReadout(`Imported Guitar Pro: ${song.title} (${song.bars.length} bars, ${song.bpm} BPM)`);
        }
      } else if (/\.(mp3|wav|m4a|ogg|flac|aac)$/.test(lower) || file.type.startsWith('audio/')) {
        const audioUrl = URL.createObjectURL(file);
        const song = createAudioTrackSong({
          title: file.name.replace(/\.[^.]+$/, ''),
          filename: file.name,
          audioUrl
        });
        song.localFile = localFile;
        if (reconnect) song.id = reconnect.id;
        this.songs.unshift(song);
        this.selectSong(song.id);
        const chart = reconnect?.chart;
        if (chart && Number.isInteger(chart.bpm) && chart.bpm >= 40 && chart.bpm <= 220 &&
            typeof chart.chordText === 'string' && /^[A-Za-z0-9#♯♭+()°øΔ△/|,;\s-]+$/.test(chart.chordText)) {
          this.setRecordingChart(song, chart.bpm, chart.chordText);
        }
        if (this.onLiveReadout) {
          this.onLiveReadout(`Loaded Audio Track: ${song.title} — edit chords & BPM to sync X-Ray!`);
        }
      } else {
        this.importError = 'Unsupported file. Drop a Guitar Pro (.gp, .gp5, .gpx, .gp7) or Audio (.mp3, .wav, .m4a) file.';
        return false;
      }
      return true;
    } catch (err) {
      this.importError = `Could not parse "${file.name}": ${err?.message || 'Unrecognized format'}`;
      return false;
    } finally {
      this.importing = false;
      this.render();
      this.onAudioStateChange?.();
    }
  }

  drillActiveSectionInVoiceLeading() {
    const song = this.getActiveSong();
    if (!song || !song.bars.length) return;
    const slice = song.bars.slice(this.loopStartBar, this.loopEndBar + 1);
    const chords = [];
    for (const b of slice) {
      chords.push({ r: b.chord.r, q: b.chord.q });
      if (chords.length === 4) break;
    }
    while (chords.length < 4 && chords.length > 0) {
      chords.push({ ...chords[chords.length - 1] });
    }
    this.stop();
    if (this.onSendToVoiceLeading) {
      this.onSendToVoiceLeading({
        songId: song.id,
        songTitle: song.title,
        sectionLabel: `Bars ${this.loopStartBar + 1}–${this.loopEndBar + 1}`,
        chords,
        anchorFret: song.anchorFret || 5,
        bpm: Math.max(40, Math.round((song.bpm || 80) * (this.speedPercent / 100))),
        groovePattern: song.groovePattern || 'neosoul'
      });
    }
  }

  updateActiveBarHighlights() {
    if (!this.container) return;
    this.container.querySelectorAll('[data-song-bar]').forEach(el => {
      const idx = Number(el.dataset.songBar);
      el.classList.toggle('active-bar', idx === this.activeBarIdx);
    });
    const activeBarInfo = this.container.querySelector('#songActiveBarBadge');
    const song = this.getActiveSong();
    const b = song?.bars?.[this.activeBarIdx];
    if (activeBarInfo && b) {
      activeBarInfo.textContent = `Bar ${b.barNum} · ${b.chord.symbol}`;
    }
  }

  refreshStyleMirrorCard() {
    const card = this.container?.querySelector('#songStyleMirrorBody');
    if (!card || !this.getStyleMirrorSummary) return;
    card.innerHTML = this.renderStyleMirrorInnerHtml();
  }

  renderStyleMirrorInnerHtml() {
    const summary = this.getStyleMirrorSummary ? this.getStyleMirrorSummary() : null;
    if (!summary) return '';
    return `
      <div class="mirror-metrics-grid">
        <div class="mirror-stat">
          <span class="mirror-stat-label">Guide Tones (3rd/7th)</span>
          <strong>${summary.harmonicPct.guide}%</strong>
          <small>Root+5th: ${summary.harmonicPct.root + summary.harmonicPct.fifth}%</small>
        </div>
        <div class="mirror-stat">
          <span class="mirror-stat-label">Hand Shift Economy</span>
          <strong>${summary.avgFretShift} frets</strong>
          <small>${summary.totalNotes} notes captured</small>
        </div>
        <div class="mirror-stat">
          <span class="mirror-stat-label">Timing Pocket</span>
          <strong>${summary.avgTimingMs >= 0 ? '+' : ''}${summary.avgTimingMs} ms</strong>
          <small>${summary.avgTransitionBeats ? `Change lag: ${summary.avgTransitionBeats} beats` : 'Play with groove/song'}</small>
        </div>
      </div>
      <ul class="mirror-insights">
        ${summary.insights.map(line => `<li>${line}</li>`).join('')}
      </ul>
    `;
  }

  render() {
    if (!this.container) return;
    const song = this.getActiveSong();
    if (!song) return;

    const activeSection =
      song.sections?.find(s => this.activeBarIdx >= s.startBar && this.activeBarIdx <= s.endBar) ||
      song.sections?.[0];
    const activeBar = song.bars[this.activeBarIdx] || song.bars[0];
    const effectiveBpm = Math.max(30, Math.round((song.bpm || 88) * (this.speedPercent / 100)));

    // Analyze notes in the active bar for Harmonic X-Ray pills
    const barEvents = activeBar?.events || [];
    const xrayNotePills = [];
    for (const ev of barEvents.slice(0, 12)) {
      for (const n of ev.notes || []) {
        const info = analyzeNoteAgainstChord(n.midi, activeBar.chord);
        xrayNotePills.push({ ...n, ...info, beat: ev.beat });
      }
    }

    const tabText =
      song.kind === 'audio'
        ? ''
        : renderBarsToAsciiTab(song.bars, this.loopStartBar, Math.min(this.loopEndBar, this.loopStartBar + 3));

    this.container.innerHTML = `
      <div class="workspace-header-row">
        <div class="lesson-header-block">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="pane-kicker">SONG WORKBENCH · ${escapeText(song.artistStyle)}</span>
            <span class="song-badge" id="songActiveBarBadge">Bar ${activeBar.barNum} · ${activeBar.chord.symbol}</span>
            <span class="song-badge subtle">${song.keyLabel}</span>
          </div>
          <h2>${escapeText(song.title)}</h2>
          <p>${song.xrayOverview}</p>
        </div>
        <div class="song-import-actions">
          <label class="song-upload-btn" title="Import a Guitar Pro (.gp, .gp5, .gpx, .gp7) or Audio (.mp3, .wav, .m4a) file">
            📂 Import .gp / Audio
            <input type="file" id="songFileInput" accept=".gp,.gp3,.gp4,.gp5,.gpx,.gp7,.gp8,.xml,.musicxml,.alphatex,.mp3,.wav,.m4a,.ogg,.flac,audio/*" hidden />
          </label>
          <button type="button" class="primary" id="songDrillVoiceLeadingBtn" title="Send the looped section's chords directly into Voice Leading Studio">
            🎯 Drill This Change
          </button>
        </div>
      </div>

      ${this.importing ? '<div role="status">Reading file…</div>' : ''}
      ${this.importError ? `<div class="song-error-banner" role="alert">${escapeText(this.importError)} Choose a file to retry.</div>` : ''}

      <!-- Spark 2 Tone & Practice Control Bar -->
      <div class="song-control-deck">
        <div class="song-transport-row">
          <button type="button" id="songPlayBtn" class="primary">${this.isPlaying && !this.isPaused ? '⏹ Stop Song' : '▶ Play Song'}</button>
          <button type="button" id="songPauseBtn" class="pause-btn ${this.isPaused ? 'paused-active' : ''}">${this.isPaused ? '▶ Resume' : '⏸ Pause & Freeze'}</button>
          <span id="songCountInBadge" class="song-countin-badge" ${this.countInBeat > 0 ? '' : 'hidden'}>Count-In: ${this.countInBeat} / ${song.beatsPerBar || 4}</span>
          <button type="button" id="songCountInBtn" class="${this.countInEnabled ? 'active-toggle' : ''}" title="Play a 4-beat stick count-in before starting so your hands reach the neck">🔔 Count-In: ${this.countInEnabled ? 'On' : 'Off'}</button>
          <button type="button" id="songLoopBtn" class="${this.loopEnabled ? 'active-toggle' : ''}">🔁 Loop Bars ${this.loopStartBar + 1}–${this.loopEndBar + 1}</button>
          ${
            song.kind !== 'audio'
              ? `<button type="button" id="songBandToggleBtn" class="${this.bandBackingOn ? 'active-toggle' : ''}" title="Drums + Warm Bass backing track (no competing guitar)">🥁 Band: ${this.bandBackingOn ? 'On' : 'Off'}</button>
                 <button type="button" id="songLeadToggleBtn" class="${this.leadGuitarOn ? 'active-toggle' : ''}" title="Hear the song's guitar part, or mute it to play yourself over the band!">🎸 Guitar: ${this.leadGuitarOn ? 'On' : 'Muted (You Play)'}</button>`
              : ''
          }
          <label class="song-speed-field">
            <span>Speed</span>
            <input type="range" id="songSpeedSlider" min="50" max="110" step="5" value="${this.speedPercent}" />
            <strong>${this.speedPercent}% (${effectiveBpm} BPM)</strong>
          </label>
        </div>

        <div class="song-xray-row">
          ${
            song.tracks && song.tracks.length > 1
              ? `<label class="song-inline-select">
                  <span>Track</span>
                  <select id="songTrackSelect">
                    ${song.tracks.map((t, i) => `<option value="${i}" ${i === song.activeTrackIdx ? 'selected' : ''}>${t.name}</option>`).join('')}
                  </select>
                </label>`
              : ''
          }
          <div class="song-wheels-group" role="group" aria-label="Practice scaffolding mode">
            <span class="pane-kicker" style="margin-right:4px;">SCAFFOLDING</span>
            <button type="button" data-xray-mode="full" class="${this.xrayMode === 'full' ? 'active-preset' : ''}">1 · Full X-Ray</button>
            <button type="button" data-xray-mode="targets" class="${this.xrayMode === 'targets' ? 'active-preset' : ''}">2 · Chords &amp; Targets</button>
            <button type="button" data-xray-mode="ear" class="${this.xrayMode === 'ear' ? 'active-preset' : ''}">3 · Ear Mode</button>
          </div>
          <span class="song-spark-tip">⚡ ${song.sparkToneTip}</span>
        </div>
      </div>

      ${
        song.kind === 'audio'
          ? `<div class="tab-sheet-card song-audio-card">
              <div class="tab-sheet-header">
                <span class="pane-kicker">LOCAL AUDIO PLAYER (PITCH-PRESERVED SLOWDOWN)</span>
                <span>Edit chords &amp; BPM to sync the Pinned Fretboard X-Ray</span>
              </div>
              ${this.recordingControls()}
              <div class="song-audio-editor">
                <label>
                  <span>BPM</span>
                  <input type="number" id="audioSongBpmInput" required min="40" max="220" value="${song.bpm}" style="width:74px;" />
                </label>
                <label style="flex:1;">
                  <span>Bar-by-Bar Chord Chart (separate with | or spaces)</span>
                  <input type="text" id="audioSongChordsInput" value="${song.chordText || ''}" placeholder="Em | G | Am | Em | Bm | Am | C | D" />
                </label>
                <button type="button" id="applyAudioChartBtn">Confirm chart</button>
              </div>
            </div>`
          : ''
      }

      <!-- Sections & Interactive Bar Chord Strip -->
      <div class="tab-sheet-card">
        <div class="tab-sheet-header">
          <span class="pane-kicker">SECTIONS &amp; INTERACTIVE CHORD MAP</span>
          <span>Click any bar to jump · Use A / B to tighten your practice loop</span>
        </div>

        <div class="song-sections-row">
          ${(song.sections || [])
            .map(
              sec => `
              <button type="button" class="song-section-pill ${
                this.loopStartBar === sec.startBar && this.loopEndBar === sec.endBar ? 'active-preset' : ''
              }" data-song-section="${sec.id}">
                ${sec.name} <small>(Bars ${sec.startBar + 1}–${sec.endBar + 1})</small>
              </button>`
            )
            .join('')}
        </div>

        <div class="song-bars-grid">
          ${song.bars
            .map((b, idx) => {
              const inLoop = idx >= this.loopStartBar && idx <= this.loopEndBar;
              const isActive = idx === this.activeBarIdx;
              return `
                <div class="song-bar-card ${isActive ? 'active-bar' : ''} ${inLoop ? 'in-loop' : ''}" data-song-bar="${idx}">
                  <div class="song-bar-top">
                    <span class="song-bar-num">Bar ${b.barNum}</span>
                    <span class="song-bar-ab">
                      <button type="button" data-set-loop-a="${idx}" title="Set Loop Start (A) to Bar ${b.barNum}">A</button>
                      <button type="button" data-set-loop-b="${idx}" title="Set Loop End (B) to Bar ${b.barNum}">B</button>
                    </span>
                  </div>
                  <div class="song-bar-chord">${b.chord.symbol}${b.chord.inferred ? ' <em>*</em>' : ''}</div>
                  <div class="song-bar-meta">${b.events.length ? `${b.events.length} hits` : 'Chord guide'}</div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <!-- TAB + Harmonic X-Ray Breakdown -->
      <div class="song-two-col">
        <div class="tab-sheet-card">
          <div class="tab-sheet-header">
            <span class="pane-kicker">${
              this.xrayMode === 'full'
                ? `SYNCED 6-STRING TAB · BARS ${this.loopStartBar + 1}–${Math.min(this.loopEndBar, this.loopStartBar + 3) + 1}`
                : this.xrayMode === 'targets'
                ? 'TRAINING WHEELS REDUCED · TARGET CHORD TONES ONLY'
                : 'EAR MODE ACTIVE · PLAY BY EAR OVER THE GROOVE'
            }</span>
            <span>${song.cagedHint}</span>
          </div>

          ${
            this.xrayMode === 'full' && tabText
              ? `<pre class="tab-ascii">${tabText}</pre>`
              : this.xrayMode === 'targets'
              ? `<div class="coach-box"><strong>Chords &amp; Guide-Tone Mode:</strong> TAB is hidden so your fingers navigate by chord shapes. Aim for the <strong>3rd (amber)</strong> or <strong>7th (plum)</strong> on Beat 1 of <code>${activeBar.chord.symbol}</code> in the Fret ${song.anchorFret} zone.</div>`
              : this.xrayMode === 'ear'
              ? `<div class="coach-box"><strong>Ear Challenge Mode:</strong> Fretboard dots &amp; TAB are masked. Listen to the harmony, find <code>${activeBar.chord.symbol}</code> by ear on your guitar, and let Style Mirror below score your chord-tone accuracy afterward!</div>`
              : `<div class="coach-box">Play along with the audio track above while tracking <code>${activeBar.chord.symbol}</code> on the Pinned Fretboard.</div>`
          }

          ${
            barEvents.length && this.xrayMode !== 'ear'
              ? `<div class="song-xray-pills-wrap">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span class="pane-kicker">LIVE BEAT STEPPER · BAR ${activeBar.barNum} (${activeBar.chord.symbol})</span>
                    <span style="font-size:.7rem; color:var(--ink-soft);">Click any beat to hear &amp; freeze its exact frets on the neck</span>
                  </div>
                  <div class="song-step-strip">
                    ${barEvents
                      .map((ev, evIdx) => {
                        const first = ev.notes?.[0];
                        const info = first ? analyzeNoteAgainstChord(first.midi, activeBar.chord) : { role: '·', noteName: '', category: 'fifth' };
                        const isChordHit = (ev.notes?.length || 0) > 1;
                        const fretsLabel = (ev.notes || [])
                          .map(n => `${STRING_NAMES[n.s]} f${n.f}`)
                          .join(' + ');
                        const beatLabel = `Beat ${(ev.beat + 1).toFixed(ev.beat % 1 === 0 ? 0 : 1)}`;
                        const tech = (ev.notes || []).map(n => n.tech).filter(Boolean)[0] || '';
                        return `<button type="button" class="song-step-card cat-${info.category} ${evIdx === this.activeEventIdx ? 'playing' : ''}" data-song-step-idx="${evIdx}" title="Click to hear and freeze ${fretsLabel} on the fretboard">
                          <div class="song-step-top">
                            <span>${beatLabel}</span>
                            <span class="song-step-role">${isChordHit ? 'Chord' : info.role}</span>
                          </div>
                          <div class="song-step-main">${isChordHit ? `${activeBar.chord.symbol} Grip` : `${info.noteName} (${fretsLabel})`}</div>
                          <div class="song-step-sub">${isChordHit ? fretsLabel : (tech || 'Single note')}</div>
                        </button>`;
                      })
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </div>

        <div class="lesson-card-pane">
          <div class="pane-kicker">WHY THIS WORKS · SECTION COACH</div>
          <p class="lesson-prose" style="margin-top:6px;">${activeSection?.xrayNote || song.xrayOverview}</p>

          <div class="song-mirror-panel">
            <div class="song-mirror-header">
              <span class="pane-kicker">LIVE STYLE MIRROR (SPARK 2 / MIC FEEDBACK)</span>
              <div style="display:flex; gap:6px;">
                <button type="button" id="songMirrorCopyBtn" title="Copy Markdown session snapshot for your KB">📋 Copy Log</button>
                <button type="button" id="songMirrorResetBtn" title="Reset captured notes">↺ Reset</button>
              </div>
            </div>
            <div id="songStyleMirrorBody">${this.renderStyleMirrorInnerHtml()}</div>
          </div>
        </div>
      </div>
    `;

  }

  bindContainerEvents() {
    if (!this.container) return;

    this.container.addEventListener('change', e => {
      if (e.target.id === 'songFileInput' && e.target.files?.[0]) {
        this.handleFileImport(e.target.files[0]);
        e.target.value = '';
        return;
      }
      if (e.target.id === 'songTrackSelect') {
        const song = this.getActiveSong();
        const idx = Number(e.target.value);
        if (song?.tracks?.[idx]) {
          this.stop();
          song.activeTrackIdx = idx;
          song.bars = song.tracks[idx].bars;
          song.sections = song.tracks[idx].sections;
          song.anchorFret = song.tracks[idx].anchorFret;
          this.activeBarIdx = 0;
          this.loopStartBar = 0;
          this.loopEndBar = Math.min(3, song.bars.length - 1);
          this.syncFretboardToActiveBar();
          this.render();
        }
      }
    });

    this.container.addEventListener('input', e => {
      if (e.target.dataset?.audioSeek !== undefined) this.seekRecording(Number(e.target.value));
      if (e.target.id === 'songSpeedSlider') {
        this.speedPercent = Number(e.target.value) || 100;
        if (this.audioEl) {
          this.audioEl.preservesPitch = true;
          this.audioEl.playbackRate = Math.max(0.5, Math.min(1.25, this.speedPercent / 100));
        }
        const song = this.getActiveSong();
        const effectiveBpm = Math.max(30, Math.round((song?.bpm || 88) * (this.speedPercent / 100)));
        const strong = this.container.querySelector('.song-speed-field strong');
        if (strong) strong.textContent = `${this.speedPercent}% (${effectiveBpm} BPM)`;
      }
    });

    this.container.addEventListener('click', e => {
      const target = e.target;

      if (target.closest('#songPlayBtn')) {
        if (this.isPlaying && !this.isPaused) this.stop();
        else this.play();
        return;
      }
      if (target.closest('#songPauseBtn')) {
        if (this.isPlaying || this.isPaused) this.togglePause();
        return;
      }
      if (target.closest('#songCountInBtn')) {
        this.countInEnabled = !this.countInEnabled;
        this.render();
        return;
      }
      if (target.closest('#songLoopBtn')) {
        this.loopEnabled = !this.loopEnabled;
        this.render();
        return;
      }
      if (target.closest('#songBandToggleBtn')) {
        this.bandBackingOn = !this.bandBackingOn;
        this.render();
        return;
      }
      if (target.closest('#songLeadToggleBtn')) {
        this.leadGuitarOn = !this.leadGuitarOn;
        this.render();
        return;
      }
      if (target.closest('#songDrillVoiceLeadingBtn')) {
        this.drillActiveSectionInVoiceLeading();
        return;
      }
      if (target.closest('#applyAudioChartBtn')) {
        this.applyRecordingChart(this.container.querySelector('#audioSongBpmInput'), this.container.querySelector('#audioSongChordsInput'));
        return;
      }
      if (target.closest('#songMirrorCopyBtn')) {
        const md = this.getStyleMirrorMarkdown ? this.getStyleMirrorMarkdown() : '';
        if (md && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(md).catch(() => {});
          if (this.onLiveReadout) this.onLiveReadout('Copied Style Mirror Markdown snapshot to clipboard!');
        }
        return;
      }
      if (target.closest('#songMirrorResetBtn')) {
        if (this.onResetStyleMirror) this.onResetStyleMirror();
        this.refreshStyleMirrorCard();
        return;
      }

      const xrayBtn = target.closest('[data-xray-mode]');
      if (xrayBtn) {
        this.xrayMode = xrayBtn.dataset.xrayMode;
        this.syncFretboardToActiveBar();
        this.render();
        return;
      }

      const secBtn = target.closest('[data-song-section]');
      if (secBtn) {
        this.selectSection(secBtn.dataset.songSection);
        return;
      }

      const setA = target.closest('[data-set-loop-a]');
      if (setA) {
        e.stopPropagation();
        const idx = Number(setA.dataset.setLoopA);
        this.loopStartBar = idx;
        if (this.loopEndBar < this.loopStartBar) this.loopEndBar = this.loopStartBar;
        this.selectBar(idx);
        return;
      }

      const setB = target.closest('[data-set-loop-b]');
      if (setB) {
        e.stopPropagation();
        const idx = Number(setB.dataset.setLoopB);
        this.loopEndBar = idx;
        if (this.loopStartBar > this.loopEndBar) this.loopStartBar = this.loopEndBar;
        this.render();
        return;
      }

      const barCard = target.closest('[data-song-bar]');
      if (barCard) {
        this.selectBar(Number(barCard.dataset.songBar));
        return;
      }

      const stepCard = target.closest('[data-song-step-idx]');
      if (stepCard) {
        if (this.ensureAudioReady) this.ensureAudioReady();
        const evIdx = Number(stepCard.dataset.songStepIdx);
        const song = this.getActiveSong();
        const activeBar = song?.bars?.[this.activeBarIdx];
        const ev = activeBar?.events?.[evIdx];
        if (ev && ev.notes?.length) {
          this.stop();
          this.activeEventIdx = evIdx;
          const st = this.getState();
          st.isPaused = true;
          st.pausedLitNotes = ev.notes.map(n => ({ s: n.s, f: n.f, midi: n.midi }));
          ev.notes.forEach((n, i) => {
            this.playNote(n.midi, i * 0.035, 1.9, 0.25, { s: n.s, f: n.f, fromClick: true });
          });
          if (this.onLiveReadout) {
            const label = ev.notes.map(n => `${STRING_NAMES[n.s]} Fr ${n.f}`).join(' + ');
            this.onLiveReadout(`⏸ Frozen Beat ${(ev.beat + 1).toFixed(ev.beat % 1 === 0 ? 0 : 1)} (${label}) — Find it on your neck!`);
          }
          if (this.onRenderFretboard) this.onRenderFretboard();
          this.render();
        }
        return;
      }

      const previewChip = target.closest('[data-preview-midi]');
      if (previewChip) {
        if (this.ensureAudioReady) this.ensureAudioReady();
        const s = Number(previewChip.dataset.previewS);
        const f = Number(previewChip.dataset.previewF);
        const midi = Number(previewChip.dataset.previewMidi);
        this.playNote(midi, 0, 1.8, 0.24, { s, f, fromClick: true });
      }
    });
  }
}
