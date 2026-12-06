import { Component, computed, input } from '@angular/core';

// The three beats as small keys, from design/system/components/src/race/CountdownSteps.jsx.
// Spent: ink, with the digit in the page's current colour. Current: card with shadow-xs. Upcoming: outline.
// The parent sets --bg-beat to the current background, so spent digits read through.
@Component({
  selector: 'app-countdown-steps',
  template: `
    @for (s of steps(); track s) {
      <span
        class="size-[52px] grid place-items-center border-3 border-q-ink rounded-input font-mono text-[22px] font-medium
               text-q-ink data-[state=spent]:bg-q-ink data-[state=spent]:text-(--bg-beat)
               data-[state=now]:bg-q-card data-[state=now]:shadow-xs"
        [attr.data-state]="s > current() ? 'spent' : s === current() ? 'now' : 'next'"
      >
        {{ s }}
      </span>
    }
  `,
  host: { class: 'flex gap-[12px]', 'aria-hidden': 'true' },
})
export class CountdownSteps {
  readonly current = input.required<number>();
  readonly from = input(3);

  // [3, 2, 1] for from = 3.
  protected readonly steps = computed(() => Array.from({ length: this.from() }, (_, i) => this.from() - i));
}
