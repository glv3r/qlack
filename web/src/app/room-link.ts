import { Signal, computed, signal } from '@angular/core';

// The room code in this page's address, if it was opened from a room link: /r/q7kx → "Q7KX".
export function codeFromLink(): string | null {
  return /^\/r\/([a-z0-9]{4})\/?$/i.exec(location.pathname)?.[1].toUpperCase() ?? null;
}

// A room's share link, for anything with a Copy link button: the text to show, and copying it.
export class RoomLink {
  // Without https://, to keep it short: "playqlack.com/r/Q7KX".
  readonly text = computed(() => `${location.host}/r/${this.code()}`);
  // True for a moment after copying, so the button or a line near it can say so.
  readonly copied = signal(false);

  constructor(
    private readonly code: Signal<string | null>,
    private readonly copiedMs = 1400,
  ) {}

  // Copies the full address, so chat apps turn it into a link you can tap.
  async copy() {
    // The browser can refuse (no permission, not a secure page): then say nothing.
    try {
      await navigator.clipboard.writeText(`${location.origin}/r/${this.code()}`);
    } catch {
      return;
    }
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), this.copiedMs);
  }
}
