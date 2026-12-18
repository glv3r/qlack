import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Avatar } from '../avatar/avatar';
import { PlayerColor, playerFill } from '../player-color';
import { Sticker } from '../sticker/sticker';
import { Tag } from '../tag/tag';

// The big 1st-place card on the results, from design/system/components/src/results/WinnerCard.jsx.
// The winner's colour, a 4px ink outline, the hero shadow, tilted −1.5° (tilt-winner).
// Top: "1st" and their key. Middle: their name. Bottom: net WPM, huge, and accuracy.
// A lime "fastest fingers" sticker hangs off the top-right corner (pass sticker="" to drop it),
// and the winner's own screen can add the "You won" stamp.
// 500px tall; the page sets the width.
@Component({
  selector: 'app-winner-card',
  imports: [Avatar, DecimalPipe, Sticker, Tag],
  template: `
    <div class="flex justify-between items-start">
      <span class="text-[120px] font-bold tracking-[-0.05em] leading-[0.85]">1st</span>
      <app-avatar [key]="avatar() ?? '?'" color="card" [size]="96" />
    </div>

    <span class="flex items-center gap-4 min-w-0">
      <span class="truncate text-[76px] font-bold tracking-[-0.04em] leading-none">{{ name() }}</span>
      @if (you()) {
        <app-tag class="text-[16px]! border-[2.5px]! px-[9px]! py-[3px]!">you</app-tag>
      }
    </span>

    <div class="flex justify-between items-end font-mono">
      <span class="flex items-baseline gap-[10px]">
        <span class="text-[136px] font-medium leading-[0.8] tracking-[-0.02em]">{{ wpm() | number: '1.0-0' }}</span>
        <span class="text-[18px]">net wpm</span>
      </span>
      <span class="text-[22px]">{{ acc() | number: '1.0-0' }}% acc</span>
    </div>

    @if (stamp()) {
      <app-sticker class="absolute right-[26px] top-[128px]" variant="stamp">You won</app-sticker>
    }
    @if (sticker()) {
      <app-sticker class="absolute -top-[22px] -right-[26px] text-[22px]!" [rotate]="9">{{ sticker() }}</app-sticker>
    }
  `,
  host: {
    '[attr.data-color]': 'color()',
    '[style.rotate]': '"var(--tilt-winner)"',
    class:
      'relative h-[500px] flex flex-col justify-between px-[40px] py-[36px] ' +
      'border-4 border-q-ink rounded-hero shadow-hero ' +
      playerFill,
  },
})
export class WinnerCard {
  readonly name = input.required<string>();
  readonly avatar = input<string>();
  readonly color = input<PlayerColor>('pink');
  readonly wpm = input.required<number>();
  // Accuracy as a percentage, 0–100.
  readonly acc = input.required<number>();
  readonly you = input(false);
  // The playful line on the corner sticker. Empty: no sticker.
  readonly sticker = input('fastest fingers');
  // "You won", for the winner's own screen.
  readonly stamp = input(false);
}
