// A shared window keeps the nut and the same frets aligned across one phrase.
import { NOTES, QUALITIES, STRING_NAMES } from '../theory/fretboardSolver.js';

export function chordLabel(chord) {
  return NOTES[chord.r] + (chord.q === 'maj' ? '' : QUALITIES[chord.q].label);
}

export function gripDiagrams(chain) {
  const frets = chain.flatMap(v => v?.notes?.map(n => n.f) || []).filter(f => f > 0);
  const first = Math.max(1, Math.min(...frets, Math.max(1, Math.max(...frets) - 3)));
  const span = Math.max(4, Math.max(...frets) - first + 1);
  const step = 232 / span;
  return chain.map(v => {
    if (!v?.notes?.length) return '';
    const notes = [...v.notes].sort((a, b) => a.s - b.s);
    const height = 69 + (notes.length - 1) * 43;
    const label = notes.map(n => STRING_NAMES[n.s] + ' fret ' + n.f).join(', ');
    const wires = Array.from({ length: span + 1 }, (_, i) =>
      `<path d="M${74 + i * step} 13V${height - 13}" stroke="currentColor" opacity="${i === 0 && first === 1 ? 1 : .45}" stroke-width="${i === 0 && first === 1 ? 5 : 1.4}"/>`
    );
    return `<svg class="score-grip" role="img" aria-label="${label}" viewBox="0 0 312 ${height}">
      ${wires.join('')}
      ${notes.map(({ s, f }, j) => {
        const x = f ? 74 + (f - first + .5) * step : 53;
        const y = 34 + 43 * j;
        return `<path d="M74 ${y}H306" stroke="currentColor" stroke-width="${1.25 + s * .3}"/>
          <text x="4" y="${y + 7}" font-size="20" fill="currentColor">${STRING_NAMES[s]}</text>
          <circle cx="${x}" cy="${y}" r="18" fill="${f ? 'currentColor' : 'white'}" stroke="currentColor" stroke-width="2"/>
          <text x="${x}" y="${y + 7}" fill="${f ? 'white' : 'currentColor'}" text-anchor="middle" font-weight="600" font-size="22">${f}</text>`;
      }).join('')}
    </svg>`;
  });
}

export function motionCue(transitions, nextChord) {
  if (!transitions.length) return 'Listen for the next chord.';
  const keep = transitions.find(t => t.isCommonTone && t.fromFret);
  const moving = transitions.filter(t => !t.isCommonTone);
  if (!moving.length) return 'Keep the same shape.';
  if (keep) return `Keep ${keep.stringName} at fret ${keep.fromFret} for ${chordLabel(nextChord)}.`;
  if (moving.length === transitions.length && moving[0].toFret && moving.every(t => t.toFret === moving[0].toFret)) {
    return `For ${chordLabel(nextChord)}, land all ${moving.length} strings on fret ${moving[0].toFret}.`;
  }
  const move = moving.find(t => t.toRole?.includes('3')) || moving[0];
  return `For ${chordLabel(nextChord)}, move ${move.stringName} from ${move.fromFret || 'open'} to ${move.toFret || 'open'}.`;
}
