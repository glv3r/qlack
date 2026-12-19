import { Component, input } from '@angular/core';

// "Qlack" plus the lime cursor bar, from design/.../core/Wordmark.jsx.
// The bar is a text cursor: the brand is typing.
// light (30px, ink) tops the loud screens; night (22px, dimmed, no outline) sits back on quiet ones.
@Component({
  selector: 'app-wordmark',
  template: `
    @if (tone() === 'night') {
      <span class="text-[22px] font-bold tracking-[-0.04em] leading-none text-q-night-fg-5">Qlack</span>
      <span class="w-[5px] h-[22px] bg-accent opacity-50" aria-hidden="true"></span>
    } @else {
      <span class="text-[30px] font-bold tracking-[-0.04em] leading-none">Qlack</span>
      <span class="w-[8px] h-[30px] bg-accent border-2 border-line" aria-hidden="true"></span>
    }
  `,
  host: {
    class: 'inline-flex items-center text-fg',
    '[class]': "tone() === 'night' ? 'gap-[8px]' : 'gap-[10px]'",
    role: 'img',
    'aria-label': 'Qlack',
  },
})
export class Wordmark {
  readonly tone = input<'light' | 'night'>('light');
}
