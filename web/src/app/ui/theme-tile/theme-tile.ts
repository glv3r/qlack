import { Component, input } from '@angular/core';
import type { RaceTheme } from '@qlack/engine';

// A race theme to pick, from the design's "02b Create room (race theme)".
// The top is a small slice of a race in that theme's real colours (data-theme, as on the race
// itself); the label under it has the radio. Selected like ModeCard: lime label, lifted 4px
// with shadow-selected.
//
// A real button (unlike ModeCard, nothing inside it is clickable), so focus and keys come free.
const classes =
  'flex flex-col min-w-0 p-0 text-left overflow-hidden cursor-pointer ' +
  'bg-surface text-fg border-3 border-line rounded-row ' +
  'transition-[translate,box-shadow] duration-80 motion-reduce:transition-none ' +
  'focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-line ' +
  'aria-checked:-translate-[4px] aria-checked:shadow-selected';

@Component({
  selector: 'button[appThemeTile]',
  template: `
    <!-- Decoration: the label says the theme's name. -->
    <span
      aria-hidden="true"
      [attr.data-theme]="theme()"
      class="block w-full h-[78px] pt-[15px] px-[14px] overflow-hidden bg-q-night border-b-3 border-line
             font-race text-[15px] leading-[24px] whitespace-nowrap text-q-night-fg-4"
    >
      <span class="text-q-night-fg">group oth</span><span class="inline-block w-[2px] h-[19px] align-[-4px] bg-accent"></span>er real<br />while system these
    </span>
    <span
      class="@container w-full h-[42px] px-[12px] flex items-center gap-[9px] font-mono text-[16px] font-medium"
      [class.bg-accent]="selected()"
    >
      <span
        class="size-[20px] flex-none flex items-center justify-center border-3 border-line rounded-pill"
        [class.bg-surface]="selected()"
      >
        @if (selected()) {
          <span class="size-[8px] rounded-pill bg-fg"></span>
        }
      </span>
      {{ theme() }}
      <!-- Hidden when the row is too narrow for it (a 1024 window), rather than cut off. -->
      @if (theme() === 'night') {
        <span class="hidden @min-[135px]:block ml-auto px-[6px] py-px border-2 border-line rounded-[5px] text-[11px]">default</span>
      }
    </span>
  `,
  host: {
    type: 'button',
    role: 'radio',
    '[attr.aria-checked]': 'selected()',
    class: classes,
  },
})
export class ThemeTile {
  readonly theme = input.required<RaceTheme>();
  readonly selected = input(false);
}
