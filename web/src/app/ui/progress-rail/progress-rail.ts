import { Component, computed, input } from '@angular/core';
import { Avatar } from '../avatar/avatar';
import { PlayerColor } from '../player-color';

export interface RailRacer {
  id: string;
  name: string;
  avatar: string;
  color: PlayerColor;
  progress: number; // 0 = start, 1 = finish
  you: boolean;
}

// Ticks every 10% and the checkered finish, from the design. Patterns are functional here
// (README: "10% ticks and a checkered finish"), built from colour variables only.
const TICKS =
  'repeating-linear-gradient(90deg, transparent 0, transparent calc(10% - 2px), ' +
  'var(--color-q-night-line) calc(10% - 2px), var(--color-q-night-line) 10%)';
const CHECKS =
  'repeating-conic-gradient(var(--color-q-night-fg) 0 25%, var(--color-q-night-card) 0 50%) 0 0 / 12px 12px';

// The track along the bottom of the race: every racer's avatar rides it, with their name.
// From design/system/components/src/race/ProgressRail.jsx. Offline (disconnected): the track at 50%, everyone grey and faded.
@Component({
  selector: 'app-progress-rail',
  imports: [Avatar],
  // Everything sits in one positioned box, so the page is free to position the host itself.
  template: `
    <div class="relative h-full">
      <div
        class="absolute inset-x-0 top-[34px] h-[30px] overflow-hidden bg-q-night-card border-3 border-q-night-fg rounded-rail shadow-[5px_5px_0_var(--color-q-night-shadow)]"
        [class.opacity-50]="disconnected()"
      >
        <div class="absolute inset-0" [style.background]="ticks"></div>
        <div
          class="absolute inset-y-0 right-0 w-[40px] border-l-3 border-q-night-fg"
          [style.background]="checks"
        ></div>
      </div>
      <span
        class="absolute left-0 top-[76px] text-[11px] tracking-[0.12em] uppercase text-q-night-fg-3"
        >start</span
      >
      <span
        class="absolute right-0 top-[76px] text-[11px] tracking-[0.12em] uppercase text-q-night-fg-3"
        >finish</span
      >

      @for (r of order(); track r.id) {
        <!-- Centred on its spot: left is the progress, pulled back by half the avatar. -->
        <div
          class="absolute flex flex-col items-center gap-[8px] transition-[left] duration-300 ease-linear"
          [style.left]="'calc(' + r.progress * 100 + '% - ' + (r.you ? 31 : 26) + 'px)'"
          [style.top.px]="r.you ? 18 : 23"
          [style.opacity]="disconnected() ? (r.you ? 0.6 : 0.4) : 1"
        >
          <app-avatar [key]="r.avatar" [color]="disconnected() ? 'night' : r.color" [size]="r.you ? 62 : 52" />
          <span
            class="text-[11px] font-medium"
            [style.color]="disconnected() ? 'var(--color-q-night-fg-3)' : 'var(--color-q-' + r.color + ')'"
          >
            {{ r.you ? 'you' : r.name }}
          </span>
        </div>
      }
    </div>
  `,
  host: { class: 'block h-[110px] font-mono' },
})
export class ProgressRail {
  readonly racers = input.required<RailRacer[]>();
  readonly disconnected = input(false);

  protected readonly ticks = TICKS;
  protected readonly checks = CHECKS;

  // You're drawn last so you sit on top when avatars overlap. Progress is clamped to the track.
  protected readonly order = computed(() =>
    this.racers()
      .map((r) => ({ ...r, progress: Math.max(0, Math.min(1, r.progress)) }))
      .sort((a, b) => Number(a.you) - Number(b.you)),
  );
}
