// @ts-check

export const YT_STORAGE_KEY = 'gms.youtubeBackingTracks.v1';
export const YT_SPEED_OPTIONS = [0.5, 0.75, 0.85, 1];

/**
 * Parses a YouTube URL or raw 11-character video ID into `{ videoId, startSec }`.
 * Supports youtube.com/watch?v=..., youtu.be/..., /embed/..., /shorts/..., and /live/...
 * @param {string} rawInput
 * @returns {{ videoId: string, startSec: number } | null}
 */
export function parseYouTubeUrl(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return null;
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Bare 11-char video ID
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
    return { videoId: trimmed, startSec: 0 };
  }

  let url;
  try {
    url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./i, '').replace(/^m\./i, '').toLowerCase();
  let videoId = null;

  if (host === 'youtu.be') {
    videoId = url.pathname.split('/').filter(Boolean)[0] || null;
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    if (url.pathname === '/watch') {
      videoId = url.searchParams.get('v');
    } else {
      const match = url.pathname.match(/^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})/);
      if (match) videoId = match[1];
    }
  }

  if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;

  const rawStart = url.searchParams.get('t') || url.searchParams.get('start') || '';
  const startSec = parseTimecode(rawStart) ?? 0;
  return { videoId, startSec };
}

/**
 * Parses time strings like "1:25", "01:25", "85", "85s", "1m25s" into integer seconds.
 * @param {string | number} raw
 * @returns {number | null}
 */
export function parseTimecode(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : null;
  const str = String(raw).trim().toLowerCase();
  if (!str) return null;

  if (/^\d+(\.\d+)?s?$/.test(str)) {
    const n = Math.floor(parseFloat(str));
    return Number.isFinite(n) && n >= 0 ? n : null;
  }

  const hms = str.match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})$/);
  if (hms) {
    const h = Number(hms[1] || 0);
    const m = Number(hms[2] || 0);
    const s = Number(hms[3] || 0);
    return h * 3600 + m * 60 + s;
  }

  const ym = str.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (ym && (ym[1] || ym[2] || ym[3])) {
    return Number(ym[1] || 0) * 3600 + Number(ym[2] || 0) * 60 + Number(ym[3] || 0);
  }

  return null;
}

/**
 * Formats seconds as M:SS (e.g. 85 -> "1:25").
 * @param {number | null | undefined} sec
 */
export function formatTimecode(sec) {
  if (sec === null || sec === undefined || !Number.isFinite(sec) || sec < 0) return '';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

/**
 * Builds a tailored YouTube search URL matching the active song's key/groove or 3-lane chord.
 * @param {object | null} song
 * @param {object | null} [practiceItem]
 */
export function buildSmartYouTubeSearchUrl(song, practiceItem = null) {
  let query = 'guitar backing track groove';
  if (practiceItem?.kind === 'lanes' && practiceItem.title) {
    const chordName = practiceItem.title.split('·')[0].trim();
    query = `${chordName} guitar backing track jam groove`;
  } else if (song) {
    const keyPart = (song.keyLabel || '').split('(')[0].trim();
    const bpmPart = song.bpm ? `${song.bpm} bpm` : '';
    const styleHint = (song.artistStyle || '').split('/')[0].replace(/Style$/i, '').trim();
    query = `${keyPart} ${styleHint} guitar backing track ${bpmPart}`.replace(/\s+/g, ' ').trim();
  }
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export function loadSavedYouTubeTracks() {
  try {
    const raw = localStorage.getItem(YT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getSavedYouTubeTrack(contextKey) {
  if (!contextKey) return null;
  const all = loadSavedYouTubeTracks();
  return all[contextKey] || null;
}

export function saveYouTubeTrack(contextKey, track) {
  if (!contextKey || !track?.videoId) return;
  try {
    const all = loadSavedYouTubeTracks();
    all[contextKey] = {
      videoId: track.videoId,
      url: track.url || `https://www.youtube.com/watch?v=${track.videoId}`,
      speed: YT_SPEED_OPTIONS.includes(Number(track.speed)) ? Number(track.speed) : 1,
      loopA: typeof track.loopA === 'number' && Number.isFinite(track.loopA) ? track.loopA : null,
      loopB: typeof track.loopB === 'number' && Number.isFinite(track.loopB) ? track.loopB : null,
      loopEnabled: Boolean(track.loopEnabled)
    };
    localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(all));
  } catch {}
}

export function removeSavedYouTubeTrack(contextKey) {
  if (!contextKey) return;
  try {
    const all = loadSavedYouTubeTracks();
    delete all[contextKey];
    localStorage.setItem(YT_STORAGE_KEY, JSON.stringify(all));
  } catch {}
}

/**
 * Maps official YouTube IFrame API error codes to clear player-friendly messages.
 * @param {number} code
 */
export function describeYouTubeError(code) {
  if (code === 101 || code === 150) {
    return 'This video’s uploader disabled embedding. Click “Find Backing Track” to pick another video.';
  }
  if (code === 100) {
    return 'That YouTube video wasn’t found or is private. Try another backing track link.';
  }
  if (code === 2) {
    return 'Invalid YouTube link or video ID. Paste a standard youtube.com or youtu.be URL.';
  }
  return 'YouTube playback hit an error. Try reloading or picking another backing track.';
}

let ytApiPromise = null;

function loadYouTubeIframeApi() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null);
  }
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise(resolve => {
    const prevReady = window.onYouTubeIframeAPIReady;
    const finish = () => resolve(window.YT || null);
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      finish();
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => resolve(null);
      document.head.appendChild(tag);
    }
    // Fail-safe timeout if offline so fallback iframe still renders
    setTimeout(() => {
      if (!window.YT?.Player) resolve(null);
    }, 5500);
  });
  return ytApiPromise;
}

/**
 * Manages a single persistent YouTube IFrame Player DOM host that moves seamlessly between
 * Play and Practice without tearing down or restarting the video on UI redraws!
 */
export class YouTubeBackingController {
  constructor({ onStateChange, onPlaying } = {}) {
    this.onStateChange = onStateChange;
    this.onPlaying = onPlaying;

    this.contextKey = null;
    this.videoId = null;
    this.url = '';
    this.speed = 1;
    this.loopA = null;
    this.loopB = null;
    this.loopEnabled = false;
    this.isPlaying = false;
    this.currentTime = 0;
    this.duration = 0;
    this.error = '';

    this.hostEl = null;
    this.player = null;
    this.playerReady = false;
    this.loadedVideoId = null;
    this.pollTimer = null;
  }

  ensureHostEl() {
    if (typeof document === 'undefined') return null;
    if (!this.hostEl) {
      const host = document.createElement('div');
      host.id = 'ytBackingHost';
      host.className = 'yt-player-host';
      this.hostEl = host;
    }
    return this.hostEl;
  }

  /**
   * Loads any saved track for the active song/context without interrupting if already on that context.
   * @param {string} contextKey
   */
  syncContext(contextKey) {
    if (!contextKey || contextKey === this.contextKey) return;
    this.contextKey = contextKey;
    this.error = '';
    const saved = getSavedYouTubeTrack(contextKey);
    if (saved && saved.videoId) {
      this.videoId = saved.videoId;
      this.url = saved.url || `https://www.youtube.com/watch?v=${saved.videoId}`;
      this.speed = YT_SPEED_OPTIONS.includes(saved.speed) ? saved.speed : 1;
      this.loopA = saved.loopA ?? null;
      this.loopB = saved.loopB ?? null;
      this.loopEnabled = Boolean(saved.loopEnabled);
      if (this.player && this.playerReady && this.loadedVideoId !== this.videoId) {
        this.loadedVideoId = this.videoId;
        this.player.cueVideoById({ videoId: this.videoId, startSeconds: this.loopA || 0 });
        this.player.setPlaybackRate?.(this.speed);
      }
    } else {
      this.stopPlaybackOnly();
      this.videoId = null;
      this.url = '';
      this.speed = 1;
      this.loopA = null;
      this.loopB = null;
      this.loopEnabled = false;
    }
  }

  /**
   * Parses and loads a user-pasted YouTube URL (and saves it for the current song).
   * @param {string} rawInput
   */
  loadFromInput(rawInput) {
    const parsed = parseYouTubeUrl(rawInput);
    if (!parsed) {
      this.error = 'Paste a valid YouTube URL (e.g. https://www.youtube.com/watch?v=...) or 11-character video ID.';
      this.onStateChange?.();
      return false;
    }
    this.error = '';
    this.videoId = parsed.videoId;
    this.url = rawInput.trim();
    this.loopA = parsed.startSec > 0 ? parsed.startSec : null;
    this.loopB = null;
    this.loopEnabled = false;
    this.persist();

    if (this.player && this.playerReady) {
      this.loadedVideoId = this.videoId;
      this.player.loadVideoById({ videoId: this.videoId, startSeconds: parsed.startSec || 0 });
      this.player.setPlaybackRate?.(this.speed);
    }
    this.onStateChange?.();
    return true;
  }

  clearTrack() {
    this.stopPlaybackOnly();
    if (this.contextKey) removeSavedYouTubeTrack(this.contextKey);
    this.videoId = null;
    this.url = '';
    this.loopA = null;
    this.loopB = null;
    this.loopEnabled = false;
    this.error = '';
    this.loadedVideoId = null;
    if (this.hostEl) {
      try { this.player?.destroy?.(); } catch {}
      this.player = null;
      this.playerReady = false;
      this.hostEl.innerHTML = '';
    }
    this.onStateChange?.();
  }

  setSpeed(rate) {
    const safeRate = YT_SPEED_OPTIONS.includes(Number(rate)) ? Number(rate) : 1;
    this.speed = safeRate;
    if (this.player && this.playerReady) {
      try { this.player.setPlaybackRate(safeRate); } catch {}
    }
    this.persist();
    this.onStateChange?.();
  }

  setLoopPoints(loopA, loopB, loopEnabled = this.loopEnabled) {
    this.loopA = typeof loopA === 'number' && Number.isFinite(loopA) && loopA >= 0 ? Math.floor(loopA) : null;
    this.loopB = typeof loopB === 'number' && Number.isFinite(loopB) && loopB >= 0 ? Math.floor(loopB) : null;
    if (this.loopA !== null && this.loopB !== null && this.loopB <= this.loopA) {
      this.loopB = this.loopA + 4;
    }
    this.loopEnabled = Boolean(loopEnabled && this.loopA !== null && this.loopB !== null);
    this.persist();
    this.onStateChange?.();
  }

  capturePoint(which) {
    const nowSec = this.getLiveTime();
    if (which === 'A') {
      const nextB = this.loopB !== null && this.loopB > nowSec ? this.loopB : null;
      this.setLoopPoints(nowSec, nextB, nextB !== null);
    } else {
      const baseA = this.loopA !== null && this.loopA < nowSec ? this.loopA : Math.max(0, nowSec - 8);
      this.setLoopPoints(baseA, Math.max(baseA + 2, nowSec), true);
    }
  }

  toggleLoop() {
    if (this.loopA === null || this.loopB === null) {
      this.error = 'Set both A and B timestamps first to loop a section.';
      this.onStateChange?.();
      return;
    }
    this.error = '';
    this.loopEnabled = !this.loopEnabled;
    if (this.loopEnabled && this.player && this.playerReady) {
      const t = this.getLiveTime();
      if (t < this.loopA || t >= this.loopB) {
        try { this.player.seekTo(this.loopA, true); } catch {}
      }
    }
    this.persist();
    this.onStateChange?.();
  }

  clearLoop() {
    this.loopA = null;
    this.loopB = null;
    this.loopEnabled = false;
    this.persist();
    this.onStateChange?.();
  }

  togglePlayPause() {
    if (!this.player || !this.playerReady) return;
    try {
      if (this.isPlaying) this.player.pauseVideo();
      else this.player.playVideo();
    } catch {}
  }

  stopPlaybackOnly() {
    this.isPlaying = false;
    this.stopPolling();
    if (this.player && this.playerReady) {
      try { this.player.pauseVideo(); } catch {}
    }
  }

  getLiveTime() {
    if (this.player && this.playerReady && typeof this.player.getCurrentTime === 'function') {
      const t = Number(this.player.getCurrentTime());
      if (Number.isFinite(t)) {
        this.currentTime = t;
        return Math.floor(t);
      }
    }
    return Math.floor(this.currentTime || 0);
  }

  persist() {
    if (!this.contextKey || !this.videoId) return;
    saveYouTubeTrack(this.contextKey, {
      videoId: this.videoId,
      url: this.url,
      speed: this.speed,
      loopA: this.loopA,
      loopB: this.loopB,
      loopEnabled: this.loopEnabled
    });
  }

  startPolling() {
    if (this.pollTimer) return;
    this.pollTimer = setInterval(() => {
      if (!this.player || !this.playerReady) return;
      const t = Number(this.player.getCurrentTime?.() ?? 0);
      const d = Number(this.player.getDuration?.() ?? 0);
      if (Number.isFinite(t)) this.currentTime = t;
      if (Number.isFinite(d) && d > 0) this.duration = d;

      const clockEl = typeof document !== 'undefined' ? document.querySelector('[data-yt-clock]') : null;
      if (clockEl && this.duration > 0) {
        clockEl.textContent = `${formatTimecode(this.currentTime)} / ${formatTimecode(this.duration)}`;
      }

      if (this.loopEnabled && this.loopA !== null && this.loopB !== null && this.loopB > this.loopA) {
        if (this.currentTime >= this.loopB) {
          try { this.player.seekTo(this.loopA, true); } catch {}
        }
      }
    }, 220);
  }

  stopPolling() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  /**
   * Adopts the persistent YouTube iframe host into the active `#ytPlayerSlot` inside Play or Practice,
   * initializing `YT.Player` once and keeping playback alive across DOM redraws!
   * @param {HTMLElement | null} slotEl
   */
  mountInto(slotEl) {
    if (!slotEl || typeof slotEl.appendChild !== 'function' || !this.videoId) return;
    const host = this.ensureHostEl();
    if (!host) return;
    if (host.parentNode !== slotEl) {
      slotEl.innerHTML = '';
      slotEl.appendChild(host);
    }

    if (this.player && this.loadedVideoId === this.videoId) {
      return;
    }

    if (this.player && this.playerReady) {
      this.loadedVideoId = this.videoId;
      this.player.cueVideoById({ videoId: this.videoId, startSeconds: this.loopA || 0 });
      this.player.setPlaybackRate?.(this.speed);
      return;
    }

    const targetVideoId = this.videoId;
    this.loadedVideoId = targetVideoId;
    host.innerHTML = '<div id="ytPlayerMountTarget"></div>';

    loadYouTubeIframeApi().then(YT => {
      if (this.videoId !== targetVideoId) return;
      if (!YT || !YT.Player) {
        // Offline / blocked API fallback: plain privacy-enhanced embed iframe
        host.innerHTML = `<iframe class="yt-fallback-iframe" src="https://www.youtube-nocookie.com/embed/${targetVideoId}?rel=0&modestbranding=1${this.loopA ? `&start=${this.loopA}` : ''}" title="YouTube Backing Track" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
        return;
      }

      try {
        this.player = new YT.Player('ytPlayerMountTarget', {
          videoId: targetVideoId,
          width: '100%',
          height: '100%',
          playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            start: this.loopA || 0
          },
          events: {
            onReady: ev => {
              this.playerReady = true;
              try { ev.target.setPlaybackRate(this.speed); } catch {}
              const d = Number(ev.target.getDuration?.() ?? 0);
              if (Number.isFinite(d) && d > 0) this.duration = d;
              this.onStateChange?.();
            },
            onStateChange: ev => {
              const playing = ev.data === YT.PlayerState.PLAYING;
              this.isPlaying = playing;
              if (playing) {
                this.startPolling();
                this.onPlaying?.();
              } else {
                this.stopPolling();
              }
              this.onStateChange?.();
            },
            onError: ev => {
              this.isPlaying = false;
              this.stopPolling();
              this.error = describeYouTubeError(ev.data);
              this.onStateChange?.();
            }
          }
        });
      } catch {
        this.error = 'Could not initialize the YouTube player. Check your connection or try another link.';
        this.onStateChange?.();
      }
    });
  }
}

export function renderYouTubeHeaderHtml({ yt, song, practiceItem = null, escapeText = s => String(s ?? '') }) {
  const searchUrl = buildSmartYouTubeSearchUrl(song, practiceItem);
  const hasVideo = Boolean(yt.videoId);
  const curated = song?.curatedYouTube || null;
  const showCuratedBanner = Boolean(curated && curated.videoId && yt.videoId !== curated.videoId);

  return `
    <div class="yt-backing-header">
      <div>
        <div class="fa-card-kicker" style="margin:0;">YOUTUBE BACKING TRACK · REAL BAND JAM</div>
        <div class="yt-backing-sub">${
          hasVideo
            ? 'Ready to jam · Built-in synth mutes automatically when you press Play on YouTube.'
            : curated
            ? 'Verified backing track matched to this song — click once to load, or paste your own link.'
            : 'Paste any YouTube backing track URL to jam right alongside your TAB &amp; 3-Lane Fretboard.'
        }</div>
      </div>
      <div class="yt-header-actions">
        <a class="yt-find-link" href="${searchUrl}" target="_blank" rel="noopener noreferrer" title="Search YouTube for another backing track matching this song">🔎 Find More ↗</a>
        <button type="button" class="yt-mini-btn" id="ytCloseDockBtn" title="Hide YouTube Backing Track panel">✕ Hide</button>
      </div>
    </div>

    ${
      showCuratedBanner
        ? `<div class="yt-curated-banner">
            <div>
              <strong>🎵 Curated Backing Track Ready:</strong>
              <span>${escapeText(curated.title)} <em>(${escapeText(curated.channel)})</em></span>
            </div>
            <button type="button" class="primary" id="ytLoadCuratedBtn" data-yt-curated-id="${escapeText(curated.videoId)}">▶ Load Backing Track</button>
          </div>`
        : ''
    }

    <div class="yt-url-row">
      <input type="url" id="ytUrlInput" class="yt-url-input" value="${escapeText(yt.url || '')}"
        placeholder="Or paste any custom YouTube URL (youtube.com/watch?v=... or youtu.be/...)"
        aria-label="YouTube backing track URL" />
      <button type="button" id="ytLoadBtn" class="primary">Load URL</button>
      ${hasVideo ? '<button type="button" id="ytRemoveBtn" title="Remove saved backing track for this song">Clear</button>' : ''}
    </div>

    ${yt.error ? `<div class="song-error-banner" role="alert" style="margin-top:8px;">${escapeText(yt.error)}</div>` : ''}
  `;
}

export function renderYouTubeControlsHtml({ yt }) {
  const loopActive = Boolean(yt.loopEnabled && yt.loopA !== null && yt.loopB !== null);
  return `
    <div class="yt-control-group">
      <div class="yt-ctrl-top">
        <span class="yt-ctrl-label">SPEED</span>
        <span class="yt-clock" data-yt-clock>${
          yt.duration > 0 ? `${formatTimecode(yt.currentTime)} / ${formatTimecode(yt.duration)}` : ''
        }</span>
      </div>
      <div class="yt-speed-pills">
        ${YT_SPEED_OPTIONS.map(
          r => `<button type="button" class="yt-pill ${yt.speed === r ? 'is-active' : ''}" data-yt-speed="${r}">${r === 1 ? '1.0×' : `${r}×`}</button>`
        ).join('')}
      </div>
    </div>

    <div class="yt-control-group">
      <span class="yt-ctrl-label">A → B SECTION LOOP</span>
      <div class="yt-loop-row">
        <label class="yt-time-field">
          <span>A</span>
          <input type="text" id="ytLoopAInput" value="${formatTimecode(yt.loopA)}" placeholder="0:00" aria-label="Loop start time A" />
        </label>
        <button type="button" class="yt-mini-btn" data-yt-capture="A" title="Capture current video timestamp as Loop Start A">Set A</button>
        <label class="yt-time-field">
          <span>B</span>
          <input type="text" id="ytLoopBInput" value="${formatTimecode(yt.loopB)}" placeholder="0:16" aria-label="Loop end time B" />
        </label>
        <button type="button" class="yt-mini-btn" data-yt-capture="B" title="Capture current video timestamp as Loop End B">Set B</button>
        <button type="button" class="yt-pill ${loopActive ? 'is-active' : ''}" id="ytLoopToggleBtn">${loopActive ? '✓ Looping A–B' : 'Loop A–B'}</button>
        ${yt.loopA !== null || yt.loopB !== null ? '<button type="button" class="yt-mini-btn" id="ytLoopClearBtn">Reset</button>' : ''}
      </div>
    </div>

    <div class="yt-control-group">
      <span class="yt-ctrl-label">FREE-JAM CHORDS (OPTIONAL)</span>
      <div class="yt-jam-chords-row">
        <input type="text" id="ytCustomChordsInput" placeholder="e.g. Am | F | C | G (maps to 3-Lane & Triads)" aria-label="Custom jam chord progression" />
        <button type="button" class="yt-mini-btn" id="ytApplyChordsBtn">Map to Neck</button>
      </div>
    </div>
  `;
}

/**
 * Renders the compact, lap-readable YouTube Backing Track panel markup for Play or Practice.
 */
export function renderYouTubeBackingPanel({ yt, song, practiceItem = null, escapeText = s => String(s ?? '') }) {
  const hasVideo = Boolean(yt.videoId);
  return `
    <div class="yt-backing-card" id="ytBackingCard">
      <div id="ytHeaderSlot">${renderYouTubeHeaderHtml({ yt, song, practiceItem, escapeText })}</div>
      <div class="yt-stage-grid" id="ytStageGrid" ${hasVideo ? '' : 'hidden'}>
        <div class="yt-video-box">
          <div class="yt-player-slot" id="ytPlayerSlot"></div>
        </div>
        <div class="yt-controls-col" id="ytControlsSlot">${hasVideo ? renderYouTubeControlsHtml({ yt }) : ''}</div>
      </div>
    </div>
  `;
}
