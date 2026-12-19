import { Component, input } from '@angular/core';

// How close the window is to the size Qlack needs: a full bar means it fits.
// From the design's "00 Screen too small". Colours are roles, so it works loud and quiet.
@Component({
  selector: 'app-size-meter',
  template: `
    <div class="relative h-[26px] overflow-hidden bg-surface border-3 border-line rounded-rail">
      <div class="absolute inset-y-0 left-0 bg-q-pink border-r-3 border-line" [style.width.%]="percent()"></div>
    </div>
    <div class="flex justify-between font-mono text-[14px]">
      <span>{{ now() }}</span>
      <span>{{ needs() }}</span>
    </div>
  `,
  host: { role: 'img', '[attr.aria-label]': 'label()', class: 'flex flex-col gap-[8px]' },
})
export class SizeMeter {
  readonly percent = input.required<number>();
  // The line under the bar: "this window · 900px" and "needs 1024px".
  readonly now = input.required<string>();
  readonly needs = input.required<string>();
  // The same in words, for screen readers.
  readonly label = input.required<string>();
}
