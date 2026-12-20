import { Directive, signal } from '@angular/core';

// The design's 1024, 1280 and 1920 frames for the picker, setup and the lobby are its 1440 frame scaled
// by one factor: the window width over 1440, kept between 0.75 and 1.25.
const scaleFor = (width: number) => Math.min(1.25, Math.max(0.75, width / 1440));

// Scales a whole page to the window with CSS zoom. Use it as a host directive on the page, or put
// appFitScale on an element to scale only part of one (the results, not the confetti over them).
// zoom scales the layout itself (unlike transform: scale), so sizes, gaps and scrolling all follow.
// It also sets --z to the same number: zoom scales viewport units too, so a page that is exactly one
// screen tall divides by it (height: calc(100dvh / var(--z))).
@Directive({
  selector: '[appFitScale]',
  host: {
    class: 'block',
    '[style.zoom]': 'scale()',
    '[style.--z]': 'scale()',
    '(window:resize)': 'resize()',
  },
})
export class FitScale {
  protected readonly scale = signal(scaleFor(innerWidth));

  protected resize() {
    this.scale.set(scaleFor(innerWidth));
  }
}
