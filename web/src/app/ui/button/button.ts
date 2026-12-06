import { Component, input } from '@angular/core';

// From design/system/components/src/core/Button.jsx.
// Variants: primary (ink, the CTA: once per screen), secondary (card), accent (sky, e.g. Join).
// Sizes set height, padding, text, radius and the shadow offset (--o), per the design:
//   sm 58px · md 68px · lg 80px · xl 92px.
const classes =
  'inline-flex items-center justify-center gap-[14px] font-bold leading-none cursor-pointer ' +
  'bg-surface text-fg border-3 border-line ' +
  'data-[size=sm]:h-[58px] data-[size=sm]:px-[20px] data-[size=sm]:text-[19px] data-[size=sm]:rounded-[10px] data-[size=sm]:[--o:4px] ' +
  'data-[size=md]:h-[68px] data-[size=md]:px-[34px] data-[size=md]:text-[24px] data-[size=md]:rounded-[10px] data-[size=md]:[--o:5px] ' +
  'data-[size=lg]:h-[80px] data-[size=lg]:px-[44px] data-[size=lg]:text-[28px] data-[size=lg]:rounded-button data-[size=lg]:[--o:6px] ' +
  'data-[size=xl]:h-[92px] data-[size=xl]:px-[44px] data-[size=xl]:text-[34px] data-[size=xl]:rounded-[14px] data-[size=xl]:[--o:7px] ' +
  'data-[size=xl]:tracking-[-0.02em] ' +
  // Shadow colours come from variables so the variant only swaps colours.
  // Secondary/accent: a hard shadow (the ring has no spread, so it hides under it).
  '[--btn-shadow:var(--shadow-color)] [--btn-ring:0px] ' +
  // Primary, the CTA: ink fill, lime offset ringed in ink.
  // Its edge is --line-on-fg, so the light face still has an outline on quiet.
  'data-[variant=primary]:bg-fg data-[variant=primary]:text-page data-[variant=primary]:border-line-on-fg ' +
  'data-[variant=primary]:[--btn-shadow:var(--accent)] data-[variant=primary]:[--btn-ring:var(--border-base)] ' +
  // Accent: sky with ink text in either register (a player colour is identity, not register).
  'data-[variant=accent]:bg-q-sky data-[variant=accent]:text-q-ink ' +
  'shadow-[var(--offset)_var(--offset)_0_var(--btn-shadow),var(--offset)_var(--offset)_0_var(--btn-ring)_var(--line)] ' +
  // Resting offset is the size's --o; hover lifts 2px and grows the offset 2px so the shadow stays put.
  // "enabled:" means a disabled button neither lifts nor presses.
  '[--offset:var(--o)] enabled:hover:[--offset:calc(var(--o)+2px)] enabled:hover:-translate-[2px] ' +
  // Press into the shadow.
  'enabled:active:translate-[var(--o)] enabled:active:shadow-none ' +
  // Disabled: faded and flat, as in the design.
  'disabled:opacity-45 disabled:shadow-none disabled:cursor-not-allowed ' +
  'transition-[translate,box-shadow] duration-80 motion-reduce:transition-none ' +
  'focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-line';

@Component({
  selector: 'button[appButton]',
  template: '<ng-content />',
  host: {
    '[attr.data-variant]': 'variant()',
    '[attr.data-size]': 'size()',
    class: classes,
  },
})
export class Button {
  readonly variant = input<'primary' | 'secondary' | 'accent'>('secondary');
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
}
