import { Component, input } from '@angular/core';

// A small mono label, from design/system/components/src/core/Tag.jsx.
// outline: "you". solid: "HOST", ink fill. accent: lime, e.g. "just made".
// (The design's two night variants are left out until the race needs them.)
export type TagVariant = 'outline' | 'solid' | 'accent';

const classes =
  'inline-flex items-center font-mono leading-[1.3] whitespace-nowrap text-fg rounded-tag ' +
  'text-[14px] px-[8px] py-[3px] border-2 border-line ' +
  'data-[variant=solid]:text-[13px] data-[variant=solid]:font-medium data-[variant=solid]:tracking-[0.1em] ' +
  'data-[variant=solid]:uppercase data-[variant=solid]:bg-fg data-[variant=solid]:text-page ' +
  // The solid tag has no border in the design, and more padding instead.
  'data-[variant=solid]:border-0 data-[variant=solid]:px-[10px] data-[variant=solid]:py-[6px] ' +
  // Text on lime is always ink, in either register (like playerFill).
  'data-[variant=accent]:bg-accent data-[variant=accent]:text-q-ink data-[variant=accent]:border-q-ink';

@Component({
  selector: 'app-tag',
  template: '<ng-content />',
  host: {
    '[attr.data-variant]': 'variant()',
    class: classes,
  },
})
export class Tag {
  readonly variant = input<TagVariant>('outline');
}
