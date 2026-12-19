import { Component, input } from '@angular/core';

// A system status card, from design/system/components/src/race/StatusPanel.jsx.
// Night tone only, for the race ("Reconnecting…"). The light tone is still inline in the lobby.
// Copy says what happened and what was kept. The three fading squares are Qlack's only loader.
@Component({
  selector: 'app-status-panel',
  template: `
    <div class="flex items-center gap-4">
      <span class="flex gap-[5px]" aria-hidden="true">
        <span class="size-[9px] rounded-[2px] bg-q-lime"></span>
        <span class="size-[9px] rounded-[2px] bg-q-lime opacity-45"></span>
        <span class="size-[9px] rounded-[2px] bg-q-lime opacity-20"></span>
      </span>
      <span class="font-sans text-[36px] font-bold tracking-[-0.03em] text-q-paper">{{ title() }}</span>
    </div>
    @if (body()) {
      <span class="text-[15px] leading-[1.6] text-q-night-fg-2">{{ body() }}</span>
    }
    @if (meta()) {
      <span class="text-[13px] text-q-night-fg-3">{{ meta() }}</span>
    }
  `,
  host: {
    role: 'status',
    class:
      'flex flex-col gap-[14px] w-[480px] px-[32px] py-[28px] font-mono ' +
      'bg-q-night-card border-3 border-q-night-fg rounded-[12px] shadow-[7px_7px_0_var(--color-q-night-shadow)]',
  },
})
export class StatusPanel {
  readonly title = input.required<string>();
  readonly body = input<string>();
  readonly meta = input<string>();
}
