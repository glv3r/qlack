import { Component, computed, inject, input } from '@angular/core';
import { RoomLink } from '../../room-link';
import { MIN_HEIGHT, MIN_WIDTH, Viewport } from '../../viewport';
import { Avatar } from '../avatar/avatar';
import { Button } from '../button/button';
import { SizeMeter } from '../size-meter/size-meter';
import { Wordmark } from '../wordmark/wordmark';

// Covers the app when the window is too small to race in, from the design's "00 Screen too small".
// It says what's wrong, how far off the window is (live, as you drag) and what to do.
// Too narrow: a tired key above the label. Wide enough but too short: the key sits beside the
// label to save height, and the bar measures height instead. Both at once counts as narrow.
// Mid-race the race page shows RacePaused instead.
@Component({
  selector: 'app-too-small',
  imports: [Avatar, Button, SizeMeter, Wordmark],
  template: `
    <div class="min-h-full flex flex-col py-[clamp(20px,4dvh,40px)] px-[clamp(20px,6vw,72px)]">
      <!-- The wordmark at 26px, a size below the pages' 30. -->
      <app-wordmark class="self-start [zoom:0.8667]" />

      <!-- my-auto, not justify-center: when the window is shorter than this, it scrolls from the top. -->
      <div
        class="w-full m-auto py-[18px] flex flex-col gap-[clamp(18px,3dvh,28px)]"
        [class]="narrow() ? 'max-w-[560px]' : 'max-w-[760px]'"
      >
        <div class="flex" [class]="narrow() ? 'flex-col gap-[clamp(18px,3dvh,28px)]' : 'items-center gap-[16px]'">
          @if (narrow()) {
            <app-avatar aria-hidden="true" key="bksp" color="lilac" [size]="72" />
          } @else {
            <app-avatar aria-hidden="true" key="space" color="sky" [size]="56" />
          }
          <span class="font-mono text-[13px] tracking-widest uppercase">
            {{ narrow() ? 'Screen too small' : 'Window too short' }}
          </span>
        </div>

        <h1 class="text-[length:clamp(36px,8vw,64px)] leading-[0.95] font-bold tracking-[-0.04em] text-balance">
          {{ narrow() ? 'Qlack needs a bigger screen.' : 'Qlack needs a taller window.' }}
        </h1>
        <p class="text-[length:clamp(17px,4.2vw,21px)] leading-[1.4] text-fg-2 text-pretty">
          @if (narrow()) {
            Races are typed on a real keyboard, so Qlack runs on screens at least 1024 pixels wide. Open it on a
            laptop or desktop, or widen this window.
          } @else {
            Squeezed any shorter, the race stops feeling like a race. Make the window at least 768 pixels tall, or
            zoom the page out.
          }
        </p>

        <app-size-meter
          [percent]="meter().percent"
          [now]="meter().now"
          [needs]="meter().needs"
          [label]="meter().label"
        />

        <!-- Opened from a room link, most likely on a phone: keep the invite in reach. -->
        @if (narrow() && roomCode()) {
          <div
            class="p-[clamp(16px,4vw,24px)] flex flex-col gap-[12px] bg-surface border-3 border-line rounded-row
                   shadow-hard"
          >
            <span class="font-mono text-[13px] tracking-widest uppercase">Joining {{ roomCode() }}?</span>
            <span class="text-[17px] leading-[1.4]">Send yourself the room link and open it on your laptop.</span>
            <!-- On a phone the button wraps under the link. -->
            <div class="flex flex-wrap gap-[10px]">
              <div
                class="flex-[1_1_200px] min-w-0 h-[54px] px-[14px] flex items-center overflow-hidden whitespace-nowrap
                       bg-page border-[2.5px] border-line rounded-input font-mono text-[16px]"
              >
                {{ link.text() }}
              </div>
              <button appButton size="sm" class="h-[54px]!" (click)="link.copy()">
                <!-- Both labels share a grid cell, so the button keeps its width when they swap. -->
                <span class="grid place-items-center">
                  <span class="col-start-1 row-start-1" [class.invisible]="link.copied()">Copy link</span>
                  <span class="col-start-1 row-start-1" [class.invisible]="!link.copied()" aria-live="polite">Copied</span>
                </span>
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  host: { class: 'fixed inset-0 z-50 overflow-y-auto bg-page text-fg' },
})
export class TooSmall {
  // The room they were invited to, if a room link brought them here.
  readonly roomCode = input<string | null>(null);
  protected readonly link = new RoomLink(this.roomCode);

  private readonly viewport = inject(Viewport);
  protected readonly narrow = this.viewport.tooNarrow;

  protected readonly meter = computed(() => {
    const w = this.viewport.width();
    const h = this.viewport.height();
    return this.narrow()
      ? {
          percent: (w / MIN_WIDTH) * 100,
          now: `this window · ${w}px`,
          needs: `needs ${MIN_WIDTH}px`,
          label: `This window is ${w} pixels wide; Qlack needs ${MIN_WIDTH}`,
        }
      : {
          percent: (h / MIN_HEIGHT) * 100,
          now: `this window · ${h}px tall`,
          needs: `needs ${MIN_HEIGHT}px`,
          label: `This window is ${h} pixels tall; Qlack needs ${MIN_HEIGHT}`,
        };
  });
}
