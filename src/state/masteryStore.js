// @ts-check
import { STARTER_SONGS } from '../songs/songLibrary.js';
import { LICKS_BY_STYLE } from '../lessons/licksLibrary.js';

export const MASTERY_STORAGE_KEY = 'guitar_mastery_personal_path_v1';

export const GRIP_STYLES = {
  triads: {
    id: 'triads',
    label: 'Easy 3-String Triads',
    shortLabel: '3-String Triads (4D–3G–2B)',
    stringSet: '1,2,3',
    description: 'Compact 3-finger chord shapes on the middle strings — no painful barres, clean transitions everywhere.'
  },
  'open-barre': {
    id: 'open-barre',
    label: 'Full 6-String Chords',
    shortLabel: 'All 6 Strings (6E–1e)',
    stringSet: 'all',
    description: 'Full open chords and classic E/A-shape barre grips across all 6 strings.'
  },
  shells: {
    id: 'shells',
    label: '4-String 7th Shells',
    shortLabel: '4-String Drop-2 (4D–1e)',
    stringSet: '0,1,2,3',
    description: 'Warm 4-string chord voicings with rich 3rds and 7ths for blues, jazz, and soul.'
  }
};

export const LEARNING_GOALS = [
  { id: 'play-songs', label: 'Play real songs cleanly' },
  { id: 'smooth-changes', label: 'Smooth chord changes in time' },
  { id: 'chord-tone-lead', label: 'Solo that follows the chords' }
];

/**
 * Default player profile calibrated for a late-beginner approaching intermediate
 * who chose Easy 3-String Triads as their home grip style.
 */
export function createDefaultMasteryState() {
  return {
    version: 1,
    profile: {
      gripStyle: 'triads',
      goal: 'play-songs',
      activeSongId: STARTER_SONGS[0].id
    },
    items: {
      // Seed clean starter metadata for the 4 starter songs (status starts at not_started)
    }
  };
}

export function loadMasteryState() {
  const fallback = createDefaultMasteryState();
  try {
    const raw = localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;
    const gripStyle = GRIP_STYLES[parsed.profile?.gripStyle] ? parsed.profile.gripStyle : 'triads';
    return {
      version: 1,
      profile: {
        gripStyle,
        goal: parsed.profile?.goal || 'play-songs',
        activeSongId: parsed.profile?.activeSongId || STARTER_SONGS[0].id
      },
      items: parsed.items && typeof parsed.items === 'object' ? parsed.items : {}
    };
  } catch (_) {
    return fallback;
  }
}

export function saveMasteryState(store) {
  try {
    localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(store));
  } catch (_) {}
}

export function getItemMastery(store, itemId, targetBpm = 84) {
  const existing = store?.items?.[itemId];
  return {
    status: existing?.status || 'not_started', // 'not_started' | 'learning' | 'in_time' | 'mastered'
    bestCleanBpm: existing?.bestCleanBpm ?? null,
    targetBpm: existing?.targetBpm || targetBpm,
    sessionsCount: existing?.sessionsCount || 0,
    lastPracticed: existing?.lastPracticed || null
  };
}

export function getMasteryBadgeMeta(status, bestCleanBpm = null) {
  if (status === 'mastered') {
    return {
      label: bestCleanBpm ? `Mastered · ${bestCleanBpm} BPM ✓` : 'Mastered ✓',
      tone: 'mastered'
    };
  }
  if (status === 'in_time') {
    return {
      label: bestCleanBpm ? `Clean at ${bestCleanBpm} BPM` : 'In Time',
      tone: 'in-time'
    };
  }
  if (status === 'learning') {
    return {
      label: bestCleanBpm ? `Learning · ${bestCleanBpm} BPM` : 'Learning',
      tone: 'learning'
    };
  }
  return { label: 'New', tone: 'new' };
}

/**
 * Records a completed practice check-in and advances mastery honestly based on BPM & self-check.
 * @param {object} store
 * @param {string} itemId
 * @param {{ bpm: number, outcome: 'clumsy' | 'clean' | 'mastered', targetBpm?: number, title?: string, kind?: string }} opts
 */
export function recordPracticeCheckIn(store, itemId, opts) {
  const bpm = Math.max(30, Math.round(Number(opts.bpm) || 60));
  const targetBpm = Math.max(40, Math.round(Number(opts.targetBpm) || 84));
  const prev = getItemMastery(store, itemId, targetBpm);
  const today = new Date().toISOString().slice(0, 10);

  let nextStatus = prev.status;
  let nextBest = prev.bestCleanBpm;

  if (opts.outcome === 'clumsy') {
    if (nextStatus === 'not_started') nextStatus = 'learning';
  } else if (opts.outcome === 'clean') {
    nextBest = nextBest === null ? bpm : Math.max(nextBest, bpm);
    if (nextStatus !== 'mastered') {
      nextStatus = bpm >= targetBpm ? 'mastered' : 'in_time';
    }
  } else if (opts.outcome === 'mastered') {
    nextBest = nextBest === null ? Math.max(bpm, targetBpm) : Math.max(nextBest, bpm);
    nextStatus = 'mastered';
  }

  store.items[itemId] = {
    status: nextStatus,
    bestCleanBpm: nextBest,
    targetBpm,
    sessionsCount: prev.sessionsCount + 1,
    lastPracticed: today,
    title: opts.title || store.items[itemId]?.title || itemId,
    kind: opts.kind || store.items[itemId]?.kind || 'skill'
  };

  return store.items[itemId];
}

/**
 * Builds 2 concrete, bite-sized practice unlocks directly tied to the active song
 * so the player always knows WHAT to practice and WHY it unlocks the song they love.
 */
export function getSongUnlockSkills(song, store) {
  if (!song) return [];
  const grip = GRIP_STYLES[store?.profile?.gripStyle] || GRIP_STYLES.triads;
  const firstFour = (song.bars || []).slice(0, 4);
  const chordNames = firstFour.map(b => b.chord?.symbol || 'C');
  const chordSeq = chordNames.join(' → ');

  // Pair each song with a matching Style Book lick that unlocks its phrasing
  const lickMatchMap = {
    'song-althea-mixolydian': { style: 'garcia', idx: 0 },
    'song-stormy-slow-blues': { style: 'blues', idx: 1 },
    'song-little-wing-soul': { style: 'farran', idx: 0 },
    'song-blackberry-bluegrass': { style: 'bluegrass', idx: 0 }
  };
  const lickRef = song.pairedLick || lickMatchMap[song.id] || { style: 'blues', idx: 0 };
  const matchedLick = (LICKS_BY_STYLE[lickRef.style] || [])[lickRef.idx] || LICKS_BY_STYLE.blues[0];

  const changeSkillId = `skill:changes:${song.id}`;
  const changeTarget = song.bpm || 84;
  const changeMastery = getItemMastery(store, changeSkillId, changeTarget);

  const lickSkillId = `lick:${matchedLick.id}`;
  const lickTarget = matchedLick.setup?.bpm || 72;
  const lickMastery = getItemMastery(store, lickSkillId, lickTarget);

  return [
    {
      id: changeSkillId,
      kind: 'changes',
      title: `Smooth Changes: ${chordSeq}`,
      subtitle: `Drill these 4 chords in one hand zone using ${grip.label}`,
      why: song.unlocks
        ? `Unlocks: ${song.unlocks}`
        : `Locks in the exact chord transitions of "${song.title}" so you never hesitate on Beat 1.`,
      chords: firstFour.map(b => ({ r: b.chord.r, q: b.chord.q })),
      anchorFret: song.anchorFret || 5,
      startBpm: changeMastery.bestCleanBpm
        ? Math.min(changeTarget, changeMastery.bestCleanBpm)
        : Math.max(50, Math.round(changeTarget * 0.72)),
      targetBpm: changeTarget,
      groovePattern: song.groovePattern || 'neosoul',
      mastery: changeMastery
    },
    {
      id: lickSkillId,
      kind: 'lick',
      title: matchedLick.title.replace(/^[^—]+—\s*/, ''),
      subtitle: `Signature phrase in ${song.artistStyle} style`,
      why: `Teaches the exact fretboard phrasing & finger motion behind "${song.title}".`,
      styleCategory: lickRef.style,
      lickIndex: lickRef.idx,
      lick: matchedLick,
      startBpm: lickMastery.bestCleanBpm
        ? Math.min(lickTarget, lickMastery.bestCleanBpm)
        : Math.max(46, Math.round(lickTarget * 0.7)),
      targetBpm: lickTarget,
      mastery: lickMastery
    }
  ];
}

export function getMasterySummary(store) {
  const values = Object.values(store?.items || {});
  let mastered = 0;
  let inTime = 0;
  let learning = 0;
  let totalReps = 0;
  for (const item of values) {
    if (!item) continue;
    totalReps += item.sessionsCount || 0;
    if (item.status === 'mastered') mastered++;
    else if (item.status === 'in_time') inTime++;
    else if (item.status === 'learning') learning++;
  }
  return { mastered, inTime, learning, totalReps };
}
