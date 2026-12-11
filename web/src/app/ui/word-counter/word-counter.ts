import { Component, computed, input } from '@angular/core';

// Top-left of the race, from design/system/components/src/race/WordCounter.jsx.
// One card box per digit (60px, radius-input) with the lime shadow-counter, because the number
// is yours; then "/total" and a meta line in q-night-fg-3. Words typed in a passage race,
// seconds left in a timer race (no total then).
@Component({
  selector: 'app-word-counter',
  template: `
    <div class="flex items-center gap-[10px]">
      @for (d of digits(); track $index) {
        <span
          class="size-[60px] grid place-items-center bg-q-card text-q-ink rounded-input shadow-counter
                 font-mono text-[32px] font-medium"
        >{{ d }}</span>
      }
      @if (total() !== undefined) {
        <span class="ml-[8px] font-mono text-[24px] text-q-night-fg-3">/{{ total() }}</span>
      }
    </div>
    @if (meta()) {
      <span class="font-mono text-[12px] tracking-[0.04em] text-q-night-fg-3">{{ meta() }}</span>
    }
  `,
  host: { class: 'flex flex-col gap-[16px]' },
})
export class WordCounter {
  readonly value = input.required<number>();
  readonly total = input<number>();
  readonly meta = input<string>();

  protected readonly digits = computed(() => String(this.value()).split(''));
}
