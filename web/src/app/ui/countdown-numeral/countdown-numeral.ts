import { Component, DestroyRef, ElementRef, inject, input } from '@angular/core';
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

// The slam's overshoot, the same curve the CSS version used: cubic-bezier(0.2, 1.4, 0.4, 1).
// It climbs past the end (1.4) and settles back, so the digit lands a touch small, then fits.
gsap.registerPlugin(CustomEase);
const SLAM = CustomEase.create('slam', 'M0,0 C0.2,1.4 0.4,1 1,1');

// The 3-2-1 numeral, from design/system/components/src/race/CountdownNumeral.jsx.
// Card fill, ink outline and a hard ink drop, tilted -4°.
// Full size is 560px; a parent can set --numeral-size to fit it in less room. The outline and
// drop are in em, so they scale with it (10px and 24px at 560, as in the design).
// It slams in once, when it's created: to replay it each beat, create a new one per beat.
@Component({
  selector: 'app-countdown-numeral',
  template: '{{ n() }}',
  styles: `
    /* The tilt is the rotate property, not transform: GSAP writes transform for the slam,
       and the two combine, so the digit stays tilted the whole way in. */
    :host {
      display: inline-block;
      font-family: var(--font-sans);
      font-size: var(--numeral-size, 560px);
      font-weight: 700;
      line-height: 0.8;
      letter-spacing: -0.05em;
      color: var(--color-q-card);
      -webkit-text-stroke: calc(1em / 56) var(--color-q-ink);
      text-shadow: calc(1em * 24 / 560) calc(1em * 24 / 560) 0 var(--color-q-ink);
      rotate: var(--tilt-countdown);
    }
  `,
  host: { 'aria-hidden': 'true' }, // the page announces the beat in text instead
})
export class CountdownNumeral {
  readonly n = input.required<number>();

  constructor() {
    const host = inject(ElementRef<HTMLElement>).nativeElement;

    // From the design's UI kit: in from 1.6x and transparent, over 260ms.
    // matchMedia runs this only when the viewer hasn't asked for reduced motion; otherwise the
    // digit just appears. It also tracks the tween, so revert() stops it if the beat ends early.
    // In the constructor, before the first paint, so the digit never shows at full size first.
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(host, { scale: 1.6, opacity: 0, duration: 0.26, ease: SLAM });
    });
    inject(DestroyRef).onDestroy(() => mm.revert());
  }
}
