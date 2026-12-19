import type { RaceMode } from '@qlack/engine';

// The setup screen's names for each passage length.
const PASSAGE_LABELS = { 25: 'short', 50: 'medium', 100: 'long' } as const;

// A race mode as the header pill shows it: "Timer · 30s", "Passage · medium".
export function modeLabel(m: RaceMode): string {
  return m.kind === 'timer' ? `Timer · ${m.duration}s` : `Passage · ${PASSAGE_LABELS[m.words]}`;
}
