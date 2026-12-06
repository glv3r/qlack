import { Component, input } from '@angular/core';

// The 3-2-1 numeral, from design/system/components/src/race/CountdownNumeral.jsx.
// Card fill, ink outline and a hard ink drop, tilted -4°.
// Full size is 560px; a parent can set --numeral-size to fit it in less room. The outline and
// drop are in em, so they scale with it (10px and 24px at 560, as in the design).
// It slams in once, when it's created: to replay it each beat, create a new one per beat.
@Component({
  selector: 'app-countdown-numeral',
  template: '{{ n() }}',
  styles: `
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
      transform: rotate(var(--tilt-countdown));
      animation: slam 260ms cubic-bezier(0.2, 1.4, 0.4, 1);
    }
    /* From the design's UI kit: in from 1.6x and transparent. */
    @keyframes slam {
      from { transform: scale(1.6) rotate(var(--tilt-countdown)); opacity: 0; }
      to { transform: scale(1) rotate(var(--tilt-countdown)); opacity: 1; }
    }
    /* Reduced motion: no slam, just the digit change. */
    @media (prefers-reduced-motion: reduce) {
      :host { animation: none; }
    }
  `,
  host: { 'aria-hidden': 'true' }, // the page announces the beat in text instead
})
export class CountdownNumeral {
  readonly n = input.required<number>();
}
