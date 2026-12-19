import { Component, computed, input } from '@angular/core';
import { PlayerColor, playerFill } from '../player-color';

// The tilted label that carries the playful micro-copy, from design/system/components/src/core/Sticker.jsx.
// README: one per screen ("drop it in the group chat", "fastest fingers", "You won").
// - pill: rounded, 21px bold, 3px ink outline, small hard shadow. Lime unless told otherwise.
// - stamp: big uppercase box, 5px outline, card white. For "You won".
// Tilt: tilt-sticker (5°) for a pill, tilt-stamp (−12°) for a stamp, or pass your own.
// Loud only: text is always ink, on a player colour or card white.
@Component({
  selector: 'app-sticker',
  template: '<ng-content />',
  host: {
    '[attr.data-variant]': 'variant()',
    '[attr.data-color]': 'fill() === "card" ? null : fill()',
    '[style.rotate]': 'tilt()',
    class:
      'inline-block whitespace-nowrap font-sans font-bold text-q-ink border-q-ink bg-q-card ' +
      // pill
      'data-[variant=pill]:border-3 data-[variant=pill]:rounded-pill data-[variant=pill]:px-[22px] ' +
      'data-[variant=pill]:py-[10px] data-[variant=pill]:text-[21px] data-[variant=pill]:shadow-xs ' +
      // stamp
      'data-[variant=stamp]:border-[5px] data-[variant=stamp]:rounded-[12px] data-[variant=stamp]:px-[18px] ' +
      'data-[variant=stamp]:py-[6px] data-[variant=stamp]:text-[46px] data-[variant=stamp]:leading-[1.1] ' +
      'data-[variant=stamp]:tracking-[-0.02em] data-[variant=stamp]:uppercase ' +
      'data-[variant=stamp]:shadow-[6px_6px_0_var(--color-q-ink)] ' +
      playerFill,
  },
})
export class Sticker {
  readonly variant = input<'pill' | 'stamp'>('pill');
  // A player colour, or card white. Default: lime for a pill, card white for a stamp.
  readonly color = input<PlayerColor | 'card'>();
  // Degrees. Default: the design's tilt for the variant.
  readonly rotate = input<number>();

  protected readonly fill = computed(() => this.color() ?? (this.variant() === 'stamp' ? 'card' : 'lime'));
  protected readonly tilt = computed(() =>
    this.rotate() !== undefined
      ? `${this.rotate()}deg`
      : this.variant() === 'stamp'
        ? 'var(--tilt-stamp)'
        : 'var(--tilt-sticker)',
  );
}
