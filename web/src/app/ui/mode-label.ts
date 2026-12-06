import type { RaceMode } from '@qlack/engine';

// The setup screen's names for each passage length.
const PASSAGE_LABELS = { 25: 'short', 50: 'medium', 100: 'long' } as const;

// A race mode as the header pill shows it: "timer · 30s", "passage · medium".
export function modeLabel(m: RaceMode): string {
  return m.kind === 'timer' ? `timer · ${m.duration}s` : `passage · ${PASSAGE_LABELS[m.words]}`;
}
