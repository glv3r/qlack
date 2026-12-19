import { Component, computed, inject, input } from '@angular/core';
import { MIN_HEIGHT, MIN_WIDTH, Viewport } from '../../viewport';
import { SizeMeter } from '../size-meter/size-meter';

// The too-small screen mid-race, from the design's "00 1280 × 620 mid-race, window shrunk".
// Dark, in the room's theme, so it still reads as the race, and worded like "Reconnecting…":
// what happened, and that your progress is kept. The race page shows it and stops your typing.
@Component({
  selector: 'app-race-paused',
  imports: [SizeMeter],
  template: `
    <div class="min-h-full flex flex-col py-[clamp(20px,4dvh,40px)] px-[clamp(20px,6vw,72px)]">
      <div class="flex justify-between items-center gap-[20px] text-q-night-fg-3">
        <!-- The night wordmark, a step brighter than Wordmark's: it's the only thing up here. -->
        <span role="img" aria-label="Qlack" class="flex items-center gap-[8px]">
          <span class="text-[22px] font-bold tracking-[-0.04em] leading-none">Qlack</span>
          <span class="w-[5px] h-[22px] bg-accent opacity-50"></span>
        </span>
        <span class="font-mono text-[13px]">{{ progress() }}</span>
      </div>

      <div class="w-full max-w-[760px] m-auto py-[18px] flex flex-col gap-[clamp(18px,3dvh,28px)]">
        <div class="flex items-center gap-[16px]">
          <span class="flex gap-[5px]" aria-hidden="true">
            <span class="size-[9px] rounded-[2px] bg-accent"></span>
            <span class="size-[9px] rounded-[2px] bg-accent opacity-45"></span>
            <span class="size-[9px] rounded-[2px] bg-accent opacity-20"></span>
          </span>
          <span class="font-mono text-[13px] tracking-widest uppercase text-fg-2">Race paused</span>
        </div>
        <h1 class="text-[length:clamp(36px,8vw,64px)] leading-[0.95] font-bold tracking-[-0.04em] text-balance text-q-paper">
          Your race is paused.
        </h1>
        <p class="text-[length:clamp(17px,4.2vw,21px)] leading-[1.4] text-fg-2 text-pretty">
          This window got too small to race in. Typing is paused and your progress is kept. Make it at least
          1024 × 768 to pick up where you left off.
        </p>
        <app-size-meter
          class="text-fg-2"
          [percent]="percent()"
          [now]="'this window · ' + viewport.width() + ' × ' + viewport.height()"
          needs="needs 1024 × 768"
          [label]="'This window is ' + viewport.width() + ' by ' + viewport.height() + ' pixels; the race needs 1024 by 768'"
        />
      </div>
    </div>
  `,
  // visible: the app hides the page under a too-small window, and this is part of the page.
  host: { role: 'status', class: 'visible fixed inset-0 z-50 overflow-y-auto bg-page text-fg' },
})
export class RacePaused {
  protected readonly viewport = inject(Viewport);
  // The top line: "Q7KX · Passage · medium · 41 / 96 words".
  readonly progress = input.required<string>();

  // Whichever side is further off.
  protected readonly percent = computed(
    () => Math.min(this.viewport.width() / MIN_WIDTH, this.viewport.height() / MIN_HEIGHT) * 100,
  );
}
