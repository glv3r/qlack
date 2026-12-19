import type { Keystroke } from '@qlack/engine';

// A browser key as an engine keystroke, or null for keys typing ignores (Shift, arrows, F-keys…).
// Shared by the race and the lobby's warm-up.
export function toKeystroke(key: string, t: number): Keystroke | null {
  if (key === ' ') return { kind: 'space', t };
  if (key === 'Backspace') return { kind: 'backspace', t };
  if (key.length === 1) return { kind: 'char', char: key, t };
  return null;
}
