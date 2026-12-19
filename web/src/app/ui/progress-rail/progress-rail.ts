import { afterRenderEffect, Component, computed, DestroyRef, ElementRef, inject, input, viewChildren } from '@angular/core';
import { gsap } from 'gsap';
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
        <!-- Centred on its spot: left is the progress (--p, which GSAP moves), pulled back by
             half the avatar. -->
        <div
          #racer
          class="absolute flex flex-col items-center gap-[8px]"
          [style.left]="'calc(var(--p, 0) * 100% - ' + (r.you ? 31 : 26) + 'px)'"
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

  // Each racer's box on the track, in the same order as order().
  private readonly racerEls = viewChildren('racer', { read: ElementRef });
  // Holds the rail's tweens, so leaving the race stops them all at once.
  private readonly anims = gsap.context(() => {});

  protected readonly ticks = TICKS;
  protected readonly checks = CHECKS;

  // You're drawn last so you sit on top when avatars overlap. Progress is clamped to the track.
  protected readonly order = computed(() =>
    this.racers()
      .map((r) => ({ ...r, progress: Math.max(0, Math.min(1, r.progress)) }))
      .sort((a, b) => Number(a.you) - Number(b.you)),
  );

  constructor() {
    // Positions arrive about 10 times a second (carets from the server, your own keys).
    // After each render, slide every racer to its new spot over 300ms at a steady speed (ease
    // none), so they glide instead of jumping. overwrite drops the slide still running, so a
    // racer always heads for the newest spot. --p is a CSS variable, and GSAP tweens it like
    // any number: the calc() in the template turns it into a position on the track.
    afterRenderEffect(() => {
      const racers = this.order();
      const els = this.racerEls();
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.anims.add(() => {
        racers.forEach((r, i) => {
          const el = els[i]?.nativeElement as HTMLElement | undefined;
          if (!el) return;
          // A racer seen for the first time starts on their spot instead of sliding in from 0.
          // Reduced motion: every move is a jump.
          const first = el.style.getPropertyValue('--p') === '';
          if (first || reduce) gsap.set(el, { '--p': r.progress, overwrite: true });
          else gsap.to(el, { '--p': r.progress, duration: 0.3, ease: 'none', overwrite: true });
        });
      });
    });
    inject(DestroyRef).onDestroy(() => this.anims.revert());
  }
}
