import { Component, computed, input } from '@angular/core';
import { Avatar } from '../avatar/avatar';
import { FACES } from '../avatar/face';
import { PlayerColor, playerFill } from '../player-color';

// A picker tile, from design/system/components/src/game/AvatarTile.jsx.
// free: card, ink border; the key is card, or your colour when one is passed. selected: your colour on the key, lifted, "you" sticker.
// taken: dashed grey, key at 40%, struck through, owner's name on a sticker in their colour.
export type TileState = 'free' | 'selected' | 'taken';

const classes =
  'relative h-[184px] flex flex-col items-center justify-center gap-3 rounded-row border-3 ' +
  'bg-surface border-line cursor-pointer ' +
  'transition-[translate,box-shadow] duration-80 motion-reduce:transition-none ' +
  'focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-line ' +
  // Free tiles lift slightly on hover, like every other control.
  'data-[state=free]:hover:-translate-[2px] data-[state=free]:hover:shadow-[2px_2px_0_var(--shadow-color)] ' +
  // Selected: lifted 4px up-left with shadow-lg.
  'data-[state=selected]:-translate-[4px] data-[state=selected]:shadow-[7px_7px_0_var(--shadow-color)] ' +
  // Taken.
  'data-[state=taken]:bg-taken data-[state=taken]:border-dashed data-[state=taken]:border-line-dashed ' +
  'data-[state=taken]:cursor-not-allowed';

// The tilted name stickers: a pill in a player colour with an ink edge.
const sticker = 'absolute rounded-pill border-3 border-q-ink font-bold leading-tight ' + playerFill;

@Component({
  selector: 'button[appAvatarTile]',
  imports: [Avatar],
  template: `
    <app-avatar
      [key]="key()"
      [size]="100"
      [color]="state() === 'taken' ? 'off' : (color() ?? (state() === 'selected' ? 'lime' : 'card'))"
      [class.opacity-40]="state() === 'taken'"
    />
    <span
      class="font-mono text-[14px]"
      [style.font-weight]="state() === 'selected' ? 500 : 400"
      [class.line-through]="state() === 'taken'"
      [class.text-fg-2]="state() === 'taken'"
    >
      {{ mood() }}
    </span>

    @if (state() === 'selected') {
      <span [class]="sticker + ' -top-[16px] -right-[14px] px-[12px] py-[4px] text-[16px] rotate-6'" [attr.data-color]="color() ?? 'lime'">you</span>
    }
    @if (state() === 'taken') {
      <!-- The strike across the key. -->
      <span class="absolute left-[22px] right-[22px] top-[72px] h-[4px] rounded-[2px] bg-q-ink -rotate-[28deg]"></span>
      @if (owner()) {
        <span [class]="sticker + ' -top-[14px] -left-[12px] px-[11px] py-[3px] text-[15px] -rotate-6'" [attr.data-color]="ownerColor()">
          {{ owner() }}
        </span>
      }
    }
  `,
  host: {
    type: 'button',
    '[attr.data-state]': 'state()',
    '[disabled]': 'state() === "taken"',
    '[attr.aria-label]': 'mood() + (owner() ? ", taken by " + owner() : "")',
    class: classes,
  },
})
export class AvatarTile {
  readonly key = input.required<string>();
  readonly state = input<TileState>('free');
  // Your colour. Selected tiles always show it; free tiles show it when given
  // (the picker previews keys in your colour), otherwise they stay card.
  readonly color = input<PlayerColor>();
  readonly owner = input<string>();
  readonly ownerColor = input<PlayerColor>('lime');

  protected readonly sticker = sticker;
  protected readonly mood = computed(() => (FACES[this.key()] ?? FACES['enter']).mood);
}
