import { Component, input, output } from '@angular/core';

// A race mode to pick, from design/system/components/src/game/ModeCard.jsx.
// Selected: lime, lifted 4px with shadow-selected, radio filled. Unselected: card, flat.
// The mode's option chips go in the slot at the bottom.
//
// The host is a div, not a button: the chips inside are buttons, and buttons
// can't nest. So it acts as a radio by hand: role, aria-checked, focus, Enter/Space.
const classes =
  'flex flex-col gap-4 p-[28px] cursor-pointer ' +
  'bg-surface text-fg border-3 border-line rounded-card ' +
  'transition-[translate,box-shadow] duration-80 motion-reduce:transition-none ' +
  'focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-line ' +
  'aria-checked:bg-accent aria-checked:-translate-[4px] aria-checked:shadow-selected';

@Component({
  selector: 'app-mode-card',
  template: `
    <div class="flex items-center gap-3">
      <!-- The radio: an empty ring, or a white ring with an ink dot. -->
      <span
        class="size-[26px] flex-none flex items-center justify-center border-3 border-line rounded-pill"
        [class.bg-surface]="selected()"
      >
        @if (selected()) {
          <span class="size-[10px] rounded-pill bg-fg"></span>
        }
      </span>
      <span class="text-[40px] font-bold tracking-[-0.03em] leading-none">{{ title() }}</span>
    </div>
    <p class="text-[19px] leading-[1.35]" [class.text-fg-2]="!selected()">{{ description() }}</p>
    <!-- The chips. They wrap to a new line rather than spill out of a narrow card. -->
    <div class="mt-auto flex flex-wrap gap-2"><ng-content /></div>
  `,
  host: {
    role: 'radio',
    tabindex: '0',
    '[attr.aria-checked]': 'selected()',
    '(click)': 'choose.emit()',
    '(keydown.enter)': 'choose.emit()',
    '(keydown.space)': '$event.preventDefault(); choose.emit()',
    class: classes,
  },
})
export class ModeCard {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly selected = input(false);
  // "choose", not "select": a native select event already exists on some elements.
  readonly choose = output<void>();
}
