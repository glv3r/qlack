import { Injectable, computed, signal } from '@angular/core';

// The smallest window Qlack fits in (design "00 Screen too small").
export const MIN_WIDTH = 1024;
export const MIN_HEIGHT = 768;

// The window's size, live. One place listens for resize, and anything can read it.
@Injectable({ providedIn: 'root' })
export class Viewport {
  readonly width = signal(innerWidth);
  readonly height = signal(innerHeight);

  readonly tooNarrow = computed(() => this.width() < MIN_WIDTH);
  readonly tooShort = computed(() => this.height() < MIN_HEIGHT);
  readonly tooSmall = computed(() => this.tooNarrow() || this.tooShort());

  constructor() {
    // A root service lives as long as the app, so this never needs removing.
    addEventListener('resize', () => {
      this.width.set(innerWidth);
      this.height.set(innerHeight);
    });
  }
}
