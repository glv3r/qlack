import { Component, computed, input } from '@angular/core';
import { PlayerColor } from '../player-color';
import { FACES, buildFace } from './face';

// Key fills. A racer's key takes their colour on neutral or dark surfaces;
// 'card' on a row already in their colour; 'off' when taken; 'night' when disconnected.
export type AvatarFill = PlayerColor | 'card' | 'off' | 'night';
const FILLS: Record<AvatarFill, string> = {
  lime: 'var(--color-q-lime)',
  pink: 'var(--color-q-pink)',
  sky: 'var(--color-q-sky)',
  lilac: 'var(--color-q-lilac)',
  orange: 'var(--color-q-orange)',
  mint: 'var(--color-q-mint)',
  sun: 'var(--color-q-sun)',
  magenta: 'var(--color-q-magenta)',
  card: 'var(--color-q-card)',
  off: 'var(--color-q-avatar-off)',
  night: 'var(--color-q-night-fg-3)',
};

@Component({
  selector: 'app-avatar',
  template: `
    @for (part of parts(); track $index) {
      <div [style]="part"></div>
    }
    <!-- The key legend only prints from 44px up. -->
    @if (size() >= 44) {
      <span class="absolute left-[17%] top-[12%] font-mono text-[.13em] font-[500] leading-none whitespace-nowrap text-q-ink">
        {{ face().label }}
      </span>
    }
  `,
  host: {
    role: 'img',
    '[attr.aria-label]': 'face().label + " avatar"',
    // font-size = size, so every em inside the face scales with it.
    '[style.width.px]': 'size()',
    '[style.height.px]': 'size()',
    '[style.font-size.px]': 'size()',
    class: 'relative inline-block flex-none',
  },
})
export class Avatar {
  readonly key = input.required<string>();
  readonly color = input<AvatarFill>('card');
  readonly size = input(54);

  protected readonly face = computed(() => FACES[this.key()] ?? FACES['enter']);
  protected readonly parts = computed(() => buildFace(this.face(), FILLS[this.color()]));
}
