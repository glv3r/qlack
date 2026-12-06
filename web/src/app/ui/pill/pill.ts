import { Component, input } from '@angular/core';
import { PlayerColor, playerFill } from '../player-color';

// A mono pill: a status label (<app-pill>) or a clickable option chip
// (<button appPill>, used by ModeCard). From design/system/components/src/core/Pill.jsx.
// selected: ink fill, paper text. disabled: grey outline, for the mode that isn't chosen.
export type PillState = 'default' | 'selected' | 'disabled';

const classes =
  // Design md: 8px 16px padding, mono 16px medium.
  'inline-flex items-center px-[16px] py-[8px] font-mono font-medium text-[16px] leading-none ' +
  'bg-surface text-fg border-[2.5px] border-line rounded-pill ' +
  // Design lg: 10px 18px, 18px text.
  'data-[size=lg]:px-[18px] data-[size=lg]:py-[10px] data-[size=lg]:text-[18px] ' +
  playerFill +
  ' data-[state=selected]:bg-fg data-[state=selected]:text-page ' +
  'data-[state=disabled]:bg-transparent data-[state=disabled]:text-fg-off data-[state=disabled]:border-line-off ' +
  // Only the button form is clickable.
  '[button&]:cursor-pointer [button&]:data-[state=disabled]:cursor-default ' +
  '[button&]:focus-visible:outline-3 [button&]:focus-visible:outline-offset-2 [button&]:focus-visible:outline-line';

@Component({
  selector: 'app-pill, button[appPill]',
  template: '<ng-content />',
  host: {
    '[attr.data-color]': 'color()',
    '[attr.data-state]': 'state()',
    '[attr.data-size]': 'size()',
    // An attribute, not the property, so it also works on the span form.
    '[attr.disabled]': 'state() === "disabled" ? "" : null',
    class: classes,
  },
})
export class Pill {
  readonly color = input<PlayerColor>();
  readonly state = input<PillState>('default');
  readonly size = input<'md' | 'lg'>('md');
}
