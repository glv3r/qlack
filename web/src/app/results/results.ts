import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Room } from '../net/room';
import { Header } from '../ui/header/header';
import { modeLabel } from '../ui/mode-label';
import { Pill } from '../ui/pill/pill';
import { ResultRow } from '../ui/result-row/result-row';
import { WinnerCard } from '../ui/winner-card/winner-card';
import { ResultView, Reveal } from './reveal';

// /results, from the design's "06 Results" (ui_kits/qlack-web/Results.jsx), in two phases:
// the dark reveal first (reveal.ts), then the settled page: the headline, the winner's big card
// on the left, everyone else's rows on the right. Loud register. (Rematch and Leave come later.)
@Component({
  selector: 'app-results',
  imports: [Header, Pill, ResultRow, Reveal, WinnerCard],
  template: `
    @if (winner(); as w) {
      @if (!settled()) {
        <app-reveal [rows]="rows()" (done)="settled.set(true)" />
      } @else {
        <app-header>
          <app-pill color="lime">{{ room.code() }}</app-pill>
          <app-pill>{{ mode() }}</app-pill>
        </app-header>

        <main class="px-page-gutter pt-[8px] pb-[40px]">
          <!-- Changes by viewer (README): the winner reads "You take it." -->
          <h1 class="mb-[44px] text-[104px] font-bold leading-[0.95] tracking-[-0.045em]">
            {{ w.you ? 'You take it.' : w.name + ' takes it.' }}
          </h1>

          <div class="grid grid-cols-[600px_minmax(0,1fr)] gap-[64px] items-start">
            <app-winner-card
              [name]="w.name"
              [avatar]="w.avatar"
              [color]="w.color"
              [wpm]="w.wpm"
              [acc]="w.acc"
              [you]="w.you"
              [stamp]="w.you"
            />
            <div class="flex flex-col gap-[18px]">
              @for (r of rest(); track r.id) {
                <app-result-row
                  [rank]="r.rank"
                  [name]="r.name"
                  [avatar]="r.avatar"
                  [color]="r.color"
                  [wpm]="r.wpm"
                  [acc]="r.acc"
                  [you]="r.you"
                />
              }
            </div>
          </div>
        </main>
      }
    }
  `,
})
export class Results {
  protected readonly room = inject(Room);

  // The server's rows (already ranked), shaped for the cards: accuracy as a percentage,
  // and whether each one is you.
  protected readonly rows = computed<ResultView[]>(() =>
    (this.room.results() ?? []).map((r) => ({
      ...r,
      acc: r.accuracy * 100,
      you: r.id === this.room.you(),
    })),
  );
  // False during the reveal, true once it has played out.
  protected readonly settled = signal(false);

  protected readonly winner = computed(() => this.rows()[0]);
  protected readonly rest = computed(() => this.rows().slice(1));

  // "passage · medium", from the race that just ended.
  protected readonly mode = computed(() => {
    const race = this.room.race();
    return race ? modeLabel(race.mode) : '';
  });

  constructor() {
    // No results (a refresh, or typing the URL): back to the lobby.
    const router = inject(Router);
    effect(() => {
      if (!this.room.results() && !this.room.rejoining()) router.navigate(['/lobby']);
    });
  }
}
