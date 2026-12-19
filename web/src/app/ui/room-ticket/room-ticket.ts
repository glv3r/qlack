import { Component, computed, input, signal } from '@angular/core';
import { Button } from '../button/button';

// The room code folded into a ticket, from the design's lobby direction D (03c–03f).
// Once a second racer joins, the big RoomCode card gives its space to the warm-up and becomes this:
// a 118px lime strip with a notch in each side, the code, the link and how many seats are left.
// Loud only: lime and ink.
@Component({
  selector: 'app-room-ticket',
  imports: [Button],
  template: `
    <!-- The two notches: half-circles in the page colour, tucked over the ticket's side edges. -->
    <span
      aria-hidden="true"
      class="absolute -left-[16px] top-[39px] w-[28px] h-[32px] bg-page border-4 border-l-0 border-q-ink
             rounded-r-[16px]"
    ></span>
    <span
      aria-hidden="true"
      class="absolute -right-[16px] top-[39px] w-[28px] h-[32px] bg-page border-4 border-r-0 border-q-ink
             rounded-l-[16px]"
    ></span>

    <div class="flex flex-col gap-[4px]">
      <span class="font-mono text-[13px] tracking-widest uppercase">Room</span>
      <span class="font-mono font-medium text-[58px] leading-[0.9] tracking-[0.04em]">{{ code() }}</span>
    </div>

    <!-- The tear line between the stub and the rest. -->
    <span aria-hidden="true" class="self-stretch my-[18px] border-l-3 border-dashed border-q-ink"></span>

    <div class="flex-1 min-w-0 flex flex-col gap-[6px] font-mono">
      <span class="text-[16px] whitespace-nowrap overflow-hidden text-ellipsis">{{ link() }}</span>
      <!-- "link copied" takes the seats line's place for a moment after Copy link. -->
      <span class="text-[14px]" [class]="copied() ? 'font-medium' : 'text-q-ink-2'" aria-live="polite">
        {{ copied() ? 'link copied' : seatsLine() }}
      </span>
    </div>

    <button appButton size="sm" class="px-[22px]! text-[20px]!" (click)="copy()">Copy link</button>
  `,
  host: {
    class:
      'relative h-[118px] flex items-center gap-[28px] pl-[34px] pr-[30px] bg-q-lime text-q-ink ' +
      'border-4 border-q-ink rounded-[18px] shadow-[8px_8px_0_var(--color-q-ink)]',
  },
})
export class RoomTicket {
  readonly code = input.required<string>();
  // Seats left in the room.
  readonly open = input.required<number>();

  // Same link as RoomCode's. There's no /r/:code route yet; the link is for show.
  protected readonly link = computed(() => `${location.host}/r/${this.code()}`);
  protected readonly seatsLine = computed(() => {
    const n = this.open();
    if (n === 0) return 'room full';
    return `${n} open ${n === 1 ? 'seat' : 'seats'} left`;
  });

  protected readonly copied = signal(false);

  protected async copy() {
    // The browser can refuse (no permission, not a secure page): then say nothing.
    try {
      await navigator.clipboard.writeText(this.link());
    } catch {
      return;
    }
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1600); // 1.6s, per the design
  }
}
