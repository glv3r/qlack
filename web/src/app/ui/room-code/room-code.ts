import { Component, computed, input, signal } from '@angular/core';
import { Button } from '../button/button';
import { Tag } from '../tag/tag';

// The room code with its share link and a Copy button. From design/system/components/src/game/RoomCode.jsx.
// hero: the lobby's lime card, the code huge, readable across a room. Loud only: lime and ink.
// compact: for inside a card on /setup. "Your room", a "just made" tag, the code at 132px.
@Component({
  selector: 'app-room-code',
  imports: [Button, Tag],
  template: `
    @if (hero()) {
      <span class="font-mono text-[16px] tracking-[0.12em] uppercase">Room code</span>
      <!-- Sized to the card, capped at the design's 260px. Two limits, whichever is smaller:
           width: DM Mono is monospaced, so any 4-character code is 2.48em wide; 40cqi always fits.
           height: the label and link row take ~110px; the code's line is 0.85em tall. -->
      <div
        class="font-mono font-medium text-[length:min(260px,40cqi,calc((100cqb_-_110px)_/_0.85))] leading-[0.85] tracking-[0.02em] -ml-[10px] whitespace-nowrap"
      >{{ code() }}</div>
      <!-- A slot for a sticker the page pins to the card (the lobby's "drop it in the group chat"). -->
      <ng-content />
    } @else {
      <div class="flex items-center justify-between">
        <span class="font-mono text-[13px] tracking-widest uppercase">Your room</span>
        <app-tag variant="accent">just made</app-tag>
      </div>
      <div class="font-mono font-medium text-[132px] leading-[0.9] tracking-[0.04em] whitespace-nowrap">{{ code() }}</div>
    }

    <div class="flex" [class]="hero() ? 'gap-[14px]' : 'gap-3'">
      <!-- The link. Hero: card on lime. Compact: paper inside a card, a size smaller. -->
      <div
        class="flex-1 min-w-0 flex items-center font-mono whitespace-nowrap overflow-hidden"
        [class]="hero()
          ? 'h-[68px] px-[20px] text-[20px] bg-q-card border-3 border-q-ink rounded-button'
          : 'h-[58px] px-[16px] text-[17px] bg-page border-[2.5px] border-line rounded-[10px]'"
      >
        {{ link() }}
      </div>
      <!-- Both labels share one grid cell, so the button is always as wide as the
           longer one and doesn't jump when it swaps. The hidden one is invisible, not removed.
           The grid is an inner span: the button's own display is Button's inline-flex. -->
      <button appButton [size]="hero() ? 'md' : 'sm'" (click)="copy()">
        <span class="grid place-items-center">
          <span class="col-start-1 row-start-1" [class.invisible]="copied()">Copy link</span>
          <span class="col-start-1 row-start-1" [class.invisible]="!copied()" aria-live="polite">Copied</span>
        </span>
      </button>
    </div>
  `,
  host: {
    '[class]': 'hero() ? heroClasses : compactClasses',
  },
})
export class RoomCode {
  readonly code = input.required<string>();
  readonly variant = input<'hero' | 'compact'>('hero');

  protected readonly hero = computed(() => this.variant() === 'hero');
  // A size container: the code measures itself against the card's width (cqi) and height (cqb).
  // The card has no size of its own; it fills whatever space the page gives it.
  protected readonly heroClasses =
    '[container-type:size] relative size-full min-h-0 p-[44px] flex flex-col justify-between ' +
    'bg-q-lime text-q-ink border-4 border-q-ink rounded-hero shadow-hero';
  // No box of its own: it sits in whatever card holds it.
  protected readonly compactClasses = 'flex flex-col gap-6';

  // Where a friend would go to join. There's no /r/:code route yet; the link is for show.
  protected readonly link = computed(() => `${location.host}/r/${this.code()}`);
  protected readonly copied = signal(false);

  protected async copy() {
    // The browser can refuse (no permission, not a secure page): then say nothing.
    try {
      await navigator.clipboard.writeText(this.link());
    } catch {
      return;
    }
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1400); // "Copied" for 1.4s, per the design
  }
}
