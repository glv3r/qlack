import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { Avatar } from '../avatar/avatar';
import { PlayerColor, playerFill } from '../player-color';
import { Tag } from '../tag/tag';

// 1 → "1st", 2 → "2nd", 3 → "3rd", then "th" (rooms hold 8, so no 11th/12th to worry about).
export const ordinal = (n: number) => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');

// One racer on the results, from design/system/components/src/results/ResultRow.jsx.
// Two states, for the reveal:
// - hidden: still dark. Night card, a dashed "?" key and a blank bar where the name goes.
//   The WPM already shows (it's on the standings anyway); who it belongs to doesn't.
// - revealed: the racer's colour, their key in card white, name, accuracy (or DNF) and WPM.
// Two sizes: lg during the reveal (hidden rows are always lg), md for a settled list.
// Columns: place · key · name · accuracy · WPM.
@Component({
  selector: 'app-result-row',
  imports: [Avatar, DecimalPipe, Tag],
  template: `
    @if (hidden()) {
      <span class="text-[44px] font-bold tracking-[-0.03em] text-q-night-fg-4">{{ undecided() ? '—' : place() }}</span>
      <span
        class="size-[56px] grid place-items-center border-2 border-dashed border-q-night-fg-5 rounded-[10px] font-mono text-[22px] text-q-night-fg-4"
        >?</span
      >
      <span class="flex items-center gap-[14px] min-w-0">
        <span class="w-[220px] max-w-full h-[26px] bg-q-night-hair rounded-[4px]"></span>
        @if (you()) {
          <app-tag variant="night-outline">you</app-tag>
        }
      </span>
      <span class="font-mono text-[18px] text-q-night-fg-5">— acc</span>
      <span class="font-mono text-right" [class]="you() ? 'text-q-lime' : 'text-q-night-fg'">
        <span class="text-[48px] font-medium">{{ wpm() | number: '1.0-0' }}</span>
        <span class="text-[15px] text-q-night-fg-4"> wpm</span>
      </span>
    } @else {
      <span class="font-bold tracking-[-0.03em]" [class]="lg() ? 'text-[44px]' : 'text-[36px]'">{{ place() }}</span>
      <app-avatar [key]="avatar() ?? '?'" color="card" [size]="lg() ? 60 : 54" />
      <span class="flex items-center gap-[10px] min-w-0">
        <span class="truncate font-bold tracking-[-0.03em]" [class]="lg() ? 'text-[40px]' : 'text-[32px]'">{{ name() }}</span>
        @if (you()) {
          <!-- Ink in either register: it sits on a player colour, and the reveal is dark. -->
          <app-tag class="text-q-ink! border-q-ink!">you</app-tag>
        }
      </span>
      @if (dnf()) {
        <span><app-tag variant="dnf">dnf</app-tag></span>
      } @else {
        <span class="font-mono" [class]="lg() ? 'text-[18px]' : 'text-[17px]'">{{ acc() | number: '1.0-0' }}% acc</span>
      }
      <span class="font-mono text-right">
        <span class="font-medium" [class]="lg() ? 'text-[48px]' : 'text-[40px]'">{{ wpm() | number: '1.0-0' }}</span>
        <span [class]="lg() ? 'text-[15px]' : 'text-[14px]'"> wpm</span>
      </span>
    }
  `,
  host: {
    '[attr.data-color]': 'hidden() ? null : color()',
    '[class]': 'shell()',
  },
})
export class ResultRow {
  // Finishing place, 1 = first.
  readonly rank = input.required<number>();
  readonly name = input.required<string>();
  readonly avatar = input<string>();
  readonly color = input<PlayerColor>('lime');
  readonly wpm = input.required<number>();
  // Accuracy as a percentage, 0–100.
  readonly acc = input.required<number>();
  readonly you = input(false);
  // Didn't finish (dropped and never came back): a DNF tag in place of accuracy.
  readonly dnf = input(false);
  readonly hidden = input(false);
  // Hidden rows only: level on WPM with another, so showing the place would give the result away.
  readonly undecided = input(false);
  readonly size = input<'md' | 'lg'>('md');

  protected readonly place = computed(() => ordinal(this.rank()));
  protected readonly lg = computed(() => this.size() === 'lg' || this.hidden());

  // The row itself: grid, size and surface. Written out in full so Tailwind can find every class.
  protected readonly shell = computed(() => {
    const grid = this.lg()
      ? 'h-[100px] px-[32px] gap-[20px] grid-cols-[100px_56px_minmax(0,1fr)_140px_170px]'
      : 'h-[92px] px-[22px] gap-[16px] grid-cols-[72px_50px_minmax(0,1fr)_100px_120px]';
    const surface = this.hidden()
      ? 'bg-q-night-card border-q-night-edge shadow-night-row'
      : `border-q-ink text-q-ink ${this.lg() ? 'shadow-revealed' : 'shadow-md'} ${playerFill}`;
    return `grid items-center border-3 rounded-row ${grid} ${surface}`;
  });
}
