import { Component, input } from '@angular/core';

// A small mono label, from design/system/components/src/core/Tag.jsx.
// outline: "you". solid: "HOST", ink fill. accent: lime, e.g. "just made".
// night: lime, smaller, no border, for "you" on the race's Standings.
// ready / waiting: a lobby row's state (design 03c). ready is filled card white; waiting is dashed.
// night-outline: lime outline on night, for "you" on a hidden result row.
// dnf: like solid, but always ink on paper, since it sits on a player colour (text there is ink in
// either register, as on lime). For a result row whose racer didn't finish.
export type TagVariant = 'outline' | 'solid' | 'accent' | 'night' | 'night-outline' | 'ready' | 'waiting' | 'dnf';

const classes =
  'inline-flex items-center font-mono leading-[1.3] whitespace-nowrap text-fg rounded-tag ' +
  'text-[14px] px-[8px] py-[3px] border-2 border-line ' +
  'data-[variant=solid]:text-[13px] data-[variant=solid]:font-medium data-[variant=solid]:tracking-[0.1em] ' +
  'data-[variant=solid]:uppercase data-[variant=solid]:bg-fg data-[variant=solid]:text-page ' +
  // The solid tag has no border in the design, and more padding instead.
  'data-[variant=solid]:border-0 data-[variant=solid]:px-[10px] data-[variant=solid]:py-[6px] ' +
  // Text on lime is always ink, in either register (like playerFill).
  'data-[variant=accent]:bg-accent data-[variant=accent]:text-q-ink data-[variant=accent]:border-q-ink ' +
  'data-[variant=night]:text-[11px] data-[variant=night]:font-medium data-[variant=night]:bg-accent ' +
  'data-[variant=night]:text-q-ink data-[variant=night]:border-0 data-[variant=night]:rounded-[5px] ' +
  'data-[variant=night]:px-[7px] data-[variant=night]:py-[2px] ' +
  'data-[variant=night-outline]:text-[13px] data-[variant=night-outline]:text-q-lime ' +
  'data-[variant=night-outline]:border-[1.5px] data-[variant=night-outline]:border-q-lime ' +
  'data-[variant=night-outline]:rounded-[5px] data-[variant=night-outline]:px-[7px] data-[variant=night-outline]:py-[2px] ' +
  'data-[variant=ready]:font-medium data-[variant=ready]:bg-q-card data-[variant=ready]:px-[9px] ' +
  'data-[variant=waiting]:border-dashed data-[variant=waiting]:px-[9px] ' +
  'data-[variant=dnf]:text-[13px] data-[variant=dnf]:font-medium data-[variant=dnf]:tracking-[0.1em] ' +
  'data-[variant=dnf]:uppercase data-[variant=dnf]:bg-q-ink data-[variant=dnf]:text-q-paper ' +
  'data-[variant=dnf]:border-0 data-[variant=dnf]:px-[10px] data-[variant=dnf]:py-[6px]';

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
