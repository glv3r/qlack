import { Component, computed, input } from '@angular/core';
import { Tag } from '../tag/tag';

// Live net WPM by rank, top right of the race. From design/system/components/src/race/Standings.jsx.
// Colourless and nameless on purpose: who's who stays a surprise until the results.
// Only your row is marked ("you" tag, lime number), and only when the server says which
// it is: it leaves `you` out in a two-player room, where it would give the result away.
@Component({
  selector: 'app-standings',
  imports: [Tag],
  template: `
    <div class="flex justify-between items-baseline pb-[8px] border-b-2 border-q-night-line">
      <span class="font-sans text-[18px] font-bold text-q-night-fg">Standings</span>
      <span class="text-[10px] tracking-[0.12em] uppercase text-q-night-fg-3">net wpm</span>
    </div>
    @for (wpm of rounded(); track $index) {
      <div
        class="flex items-center gap-[10px] h-[38px] text-[20px] border-b-[1.5px] border-q-night-hair last:border-b-0"
      >
        <span class="w-[14px] text-q-night-fg-3">{{ $index + 1 }}</span>
        @if ($index === you()) {
          <app-tag variant="night">you</app-tag>
        }
        <span class="flex-1"></span>
        <span class="font-medium" [class]="$index === you() ? 'text-q-lime' : 'text-q-night-fg'">{{ wpm }}</span>
      </div>
    }
  `,
  host: {
    class:
      'block w-[196px] bg-q-night-card border-3 border-q-night-fg rounded-button shadow-night ' +
      'pt-[14px] px-[16px] pb-[6px] font-mono',
  },
})
export class Standings {
  // Net WPM for every racer, fastest first, as the server sends them.
  readonly wpms = input.required<number[]>();
  // Your place in wpms (0 = first), or undefined when you shouldn't be marked.
  readonly you = input<number>();

  // The server sends exact values (58.687…); the card shows whole numbers.
  protected readonly rounded = computed(() => this.wpms().map(Math.round));
}
