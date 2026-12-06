import { Component, input } from '@angular/core';
import { Avatar } from '../avatar/avatar';
import { PlayerColor, playerFill } from '../player-color';
import { Tag } from '../tag/tag';

// One racer in the lobby list, from design/system/components/src/game/RacerRow.jsx.
// The row is the racer's colour; their key sits on it in card white.
// Loud only. (The design's empty-seat row comes later.)
@Component({
  selector: 'app-racer-row',
  imports: [Avatar, Tag],
  template: `
    <!-- No key yet (still picking): the "?" face. -->
    <app-avatar [key]="avatar() ?? '?'" color="card" [size]="54" />
    <span class="flex-1 min-w-0 truncate text-[30px] font-bold tracking-[-0.02em]">{{ name() }}</span>
    @if (you()) {
      <app-tag>you</app-tag>
    }
    @if (host()) {
      <app-tag variant="solid">host</app-tag>
    }
  `,
  host: {
    '[attr.data-color]': 'color()',
    class:
      'h-[80px] pl-[14px] pr-[18px] flex items-center gap-4 ' +
      'border-3 border-q-ink rounded-row shadow-md ' +
      playerFill,
  },
})
export class RacerRow {
  readonly name = input.required<string>();
  readonly avatar = input<string | null>();
  readonly color = input<PlayerColor>('lime');
  readonly you = input(false);
  readonly host = input(false);
}
