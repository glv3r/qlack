import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Avatar } from '../avatar/avatar';
import { PlayerColor, playerFill } from '../player-color';
import { Sticker } from '../sticker/sticker';
import { Tag } from '../tag/tag';

export type TiedRacer = { id: string; name: string; avatar?: string; color: PlayerColor; you: boolean };

// The big card when 1st place is shared, from the design's "06b Results — tie for 1st".
// Same box as WinnerCard (500px tall, tilted, hero shadow), split in two: each racer's key and name on
// their own colour on top, and the result they share on one white strip below.
// The design only draws two racers. Three get narrower columns; four or more go on two rows.
@Component({
  selector: 'app-tie-card',
  imports: [Avatar, DecimalPipe, Sticker, Tag],
  template: `
    <!-- The 4px ink lines between racers are the grid's own background, showing through its gaps. -->
    <div
      class="min-h-0 grid auto-rows-[minmax(0,1fr)] gap-[4px] bg-q-ink rounded-t-[16px] overflow-hidden"
      [style.grid-template-columns]="'repeat(' + columns() + ', minmax(0, 1fr))'"
    >
      @for (r of racers(); track r.id; let last = $last) {
        <div
          [attr.data-color]="r.color"
          [class]="half"
          [class.p-[30px]]="size() === 'lg'"
          [class.p-[18px]]="size() !== 'lg'"
          [style.grid-column]="last && spare() ? 'span 2' : null"
        >
          <app-avatar [key]="r.avatar ?? '?'" color="card" [size]="size() === 'lg' ? 80 : size() === 'md' ? 64 : 44" />
          <span class="flex items-center flex-wrap gap-x-[12px] gap-y-[6px] min-w-0">
            <span
              class="truncate font-bold tracking-[-0.04em] leading-[1.1]"
              [class]="nameSize(r.name)"
              >{{ r.name }}</span
            >
            @if (r.you) {
              <app-tag class="text-[15px]! border-[2.5px]!">you</app-tag>
            }
          </span>
        </div>
      }
    </div>

    <div class="px-[36px] flex justify-between items-center border-t-4 border-q-ink font-mono">
      <span class="font-sans text-[112px] font-bold tracking-[-0.05em] leading-[0.85]">1st</span>
      <span class="flex flex-col items-end gap-[12px]">
        <span class="flex items-baseline gap-[10px]">
          <span class="text-[104px] font-medium leading-[0.8] tracking-[-0.02em]">{{ wpm() | number: '1.0-0' }}</span>
          <span class="text-[18px]">net wpm</span>
        </span>
        <span class="text-[20px]">{{ acc() | number: '1.0-0' }}% acc · {{ racers().length === 2 ? 'both' : 'all' }}</span>
      </span>
    </div>

    <!-- Reduced motion only: it says what the confetti would have. -->
    @if (stamp()) {
      <app-sticker
        class="motion-safe:hidden absolute z-10 left-1/2 -translate-x-1/2 top-[150px] text-[44px]!"
        variant="stamp"
        [rotate]="-10"
        >Dead heat</app-sticker
      >
    }
    <!-- Top right, as designed for two. With more, that corner is the last racer's face, so it hangs off the bottom. -->
    <app-sticker
      class="absolute -right-[26px] text-[22px]!"
      [class]="size() === 'lg' ? '-top-[22px]' : '-bottom-[34px]'"
      color="card"
      [rotate]="size() === 'lg' ? 9 : -5"
      >same wpm, same acc</app-sticker
    >
  `,
  host: {
    '[style.rotate]': '"var(--tilt-winner)"',
    class:
      'relative h-[500px] grid grid-rows-[minmax(0,1fr)_196px] ' +
      'bg-q-card text-q-ink border-4 border-q-ink rounded-hero shadow-hero',
  },
})
export class TieCard {
  // Everyone who shares 1st, two or more.
  readonly racers = input.required<TiedRacer[]>();
  readonly wpm = input.required<number>();
  // Accuracy as a percentage, 0–100.
  readonly acc = input.required<number>();
  // "Dead heat", for a tied winner's own screen.
  readonly stamp = input(false);

  protected readonly half = 'min-w-0 min-h-0 flex flex-col justify-between ' + playerFill;

  protected readonly size = computed(() => {
    const n = this.racers().length;
    return n === 2 ? 'lg' : n === 3 ? 'md' : 'sm';
  });
  // 60px in the design, for names like "nadia". Over 8 letters doesn't fit half a card at that size.
  protected nameSize(name: string) {
    if (this.size() === 'sm') return 'text-[26px]';
    return this.size() === 'md' || name.length > 8 ? 'text-[38px]' : 'text-[60px]';
  }
  protected readonly columns = computed(() => {
    const n = this.racers().length;
    return n <= 3 ? n : Math.ceil(n / 2);
  });
  // Five or seven racers leave a hole on the second row: the last one takes both places.
  protected readonly spare = computed(() => this.racers().length > 3 && this.racers().length % 2 === 1);
}
