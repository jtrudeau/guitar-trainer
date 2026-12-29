// A detour carries transport settings and chart coordinates, never a File or blob URL.
export function playPosition(workbench, song, showNeck, fromStart = false) {
  const first = song.sections?.[0];
  return {
    songId: song.id,
    bar: fromStart ? 0 : workbench.activeBarIdx,
    start: fromStart ? first?.startBar ?? 0 : workbench.loopStartBar,
    end: fromStart ? first?.endBar ?? song.bars.length - 1 : workbench.loopEndBar,
    loop: workbench.loopEnabled,
    speed: workbench.speedPercent,
    lead: workbench.leadGuitarOn,
    band: workbench.bandBackingOn,
    count: workbench.countInEnabled,
    showNeck
  };
}

export function passageIndices(position, song) {
  const { bar, start, end, loop } = position;
  const next = loop && bar === end ? start : bar + 1;
  return next !== bar && next < song.bars.length ? [bar, next] : [bar];
}

export function practicePassage(song, position, grip) {
  const indices = passageIndices(position, song);
  const bars = indices.map(i => song.bars[i]);
  const numbers = bars.map(b => b.barNum);
  return {
    id: `skill:changes:${song.id}:bars:${numbers.join('-')}:${grip}`,
    title: bars.map(b => b.chord.symbol).join(' → '),
    kind: 'changes',
    barNumbers: numbers,
    chords: bars.map(b => ({r: b.chord.r, q: b.chord.q})),
    anchorFret: song.anchorFret || 5,
    startBpm: Math.max(40, Math.round(song.bpm * position.speed / 100 * .75)),
    targetBpm: song.bpm,
    groovePattern: song.groovePattern
  };
}

// Keep the last file link within the current tab only, so Reload can request
// the original recording before playing anything. Never persist media.
const LINK_KEY = 'gms.localPassage';
export function rememberLocalSong(song, position) {
  if (!song.localFile) return;
  const bookmark = { id: song.id, file: song.localFile, position };
  if (song.chartConfirmed) bookmark.chart = { bpm: song.bpm, chordText: song.chordText };
  try { sessionStorage.setItem(LINK_KEY, JSON.stringify(bookmark)); } catch {}
}

export function localSongLink(songId) {
  try {
    const link = JSON.parse(sessionStorage.getItem(LINK_KEY) || 'null');
    if (link?.id === songId && typeof link.file?.name === 'string') return link;
  } catch {}
  return null;
}
