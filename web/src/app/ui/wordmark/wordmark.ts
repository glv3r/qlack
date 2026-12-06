import { Component } from '@angular/core';

// "Qlack" plus the lime cursor bar, from design/.../core/Wordmark.jsx (light tone, 30px).
// The bar is a text cursor: the brand is typing.
@Component({
  selector: 'app-wordmark',
  template: `
    <span class="text-[30px] font-bold tracking-[-0.04em] leading-none">Qlack</span>
    <span class="w-[8px] h-[30px] bg-accent border-2 border-line" aria-hidden="true"></span>
  `,
  host: {
    class: 'inline-flex items-center gap-[10px] text-fg',
    role: 'img',
    'aria-label': 'Qlack',
  },
})
export class Wordmark {}
