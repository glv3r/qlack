import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Room } from '../net/room';
import { Socket } from '../net/socket';
import { Button } from '../ui/button/button';
import { Confetti } from '../ui/confetti/confetti';
import { FitScale } from '../ui/fit-scale';
import { Header } from '../ui/header/header';
import { modeLabel } from '../ui/mode-label';
import { Pill } from '../ui/pill/pill';
import { ordinal, ResultRow } from '../ui/result-row/result-row';
import { TieCard } from '../ui/tie-card/tie-card';
import { WinnerCard } from '../ui/winner-card/winner-card';
import { ResultView, Reveal } from './reveal';

// /results, from the design's "06 Results" (ui_kits/qlack-web/Results.jsx), in two phases:
// the dark reveal first (reveal.ts), then the settled page: the headline, the winner's big card
// on the left, everyone else's rows on the right, then Rematch and Leave room. Loud register.
@Component({
  selector: 'app-results',
  imports: [Button, Confetti, FitScale, Header, Pill, ResultRow, Reveal, TieCard, WinnerCard],
  template: `
    @if (winner(); as w) {
      <!-- Both phases scale with the window, like the lobby. Not the confetti below: it's placed in
           real screen pixels. -->
      <div appFitScale>
      @if (!settled()) {
        <app-reveal [rows]="rows()" (done)="settled.set(true)" />
      } @else {
        <!-- One screen, no page scroll: a big room's rows scroll inside their column. -->
        <div class="h-[calc(100dvh/var(--z))] min-h-[720px] flex flex-col">
          <app-header>
            <app-pill color="lime">{{ room.code() }}</app-pill>
            <app-pill>{{ mode() }}</app-pill>
          </app-header>

          <!-- 64px under the buttons, so a full room's list and buttons don't crowd the bottom edge. -->
          <main class="flex-1 min-h-0 flex flex-col px-page-gutter pt-[8px] pb-[64px]">
            <!-- Changes by viewer: the winner reads "You take it.", a tied winner "You tied for 1st." -->
            <h1 class="flex-none mb-[44px] text-[104px] font-bold leading-[0.95] tracking-[-0.045em]">
              {{ headline() }}
            </h1>

            <!-- One row filling the rest of the screen. The list keeps the 632px it has at 1440, so names
                 have room; on the narrowest windows the card gives way instead. -->
            <div class="flex-1 min-h-0 grid grid-cols-[minmax(0,600px)_minmax(632px,1fr)] grid-rows-[minmax(0,1fr)] gap-[64px] items-start">
              @if (tie()) {
                <app-tie-card #winnerCard [racers]="winners()" [wpm]="w.wpm" [acc]="w.acc" [stamp]="youWon()" />
              } @else {
                <app-winner-card
                  #winnerCard
                  [name]="w.name"
                  [avatar]="w.avatar"
                  [color]="w.color"
                  [wpm]="w.wpm"
                  [acc]="w.acc"
                  [you]="w.you"
                  [stamp]="w.you"
                />
              }
              <div class="max-h-full flex flex-col">
                <!-- Shrinks and scrolls when the rows don't fit, so the buttons stay on screen.
                     The rows themselves never shrink (*:shrink-0): a flex column squashes its
                     children by default, and the list should scroll instead.
                     The padding keeps the row shadows from being clipped by the scroll edge.
                     The list reaches 38px out to the left (and pads it back), so the tie brackets aren't clipped.
                     The scrollbar is hidden (wheel, trackpad and touch still scroll).
                     At most 390px tall: about 3½ rows show, ending around y=650 on a 900px screen. -->
                <div class="max-h-[390px] min-h-0 overflow-y-auto [scrollbar-width:none] flex flex-col gap-[18px] -ml-[38px] pl-[38px] pr-[8px] pb-[8px] *:shrink-0">
                  @for (place of places(); track place[0].rank) {
                    <div class="relative flex flex-col gap-[18px]">
                      <!-- A shared place: a bracket from the middle of its first row to the middle of its last (rows are 92px). -->
                      @if (place.length > 1) {
                        <span
                          aria-hidden="true"
                          class="absolute -left-[34px] inset-y-[46px] w-[16px] border-4 border-r-0 border-line rounded-l-[8px]"
                        ></span>
                      }
                      @for (r of place; track r.id) {
                        <app-result-row
                          [rank]="r.rank"
                          [name]="r.name"
                          [avatar]="r.avatar"
                          [color]="r.color"
                          [wpm]="r.wpm"
                          [acc]="r.acc"
                          [dnf]="r.dnf"
                          [you]="r.you"
                        />
                      }
                    </div>
                  }
                </div>
                @if (tie()) {
                  <p class="flex-none mt-[14px] mb-[26px] pl-[14px] py-[2px] border-l-3 border-line font-mono text-[15px] leading-[1.55] text-fg-muted">
                    Ties go to wpm, then accuracy. Both matched, so 1st is shared{{ nextPlace() }}.
                  </p>
                }
                <!-- Only the host can rematch: it sends everyone to the lobby to ready up again.
                     Guests wait for it, or leave. -->
                <div class="flex-none mt-[14px] flex gap-[20px]">
                  @if (isHost()) {
                    <button appButton variant="primary" size="xl" class="flex-1 h-[88px]! text-[32px]!" (click)="rematch()">
                      {{ tie() ? 'Settle it' : 'Rematch' }} <span aria-hidden="true">↻</span>
                    </button>
                  } @else {
                    <button appButton variant="primary" size="xl" class="flex-1 h-[88px]! text-[32px]!" disabled>
                      Waiting for host
                    </button>
                  }
                  <button appButton size="md" class="h-[88px]! text-[22px]! rounded-[14px]!" (click)="leave()">Leave room</button>
                </div>
              </div>
            </div>
          </main>
        </div>
      }
      </div>
    }
    <!-- Over the whole page, above the cards. -->
    <app-confetti />
  `,
})
export class Results {
  protected readonly room = inject(Room);
  private readonly socket = inject(Socket);

  protected readonly isHost = computed(() => this.room.you() === this.room.hostId());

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

  // Everyone ranked 1st: usually one racer, more when the server calls it a tie.
  protected readonly winners = computed(() => this.rows().filter((r) => r.rank === 1));
  protected readonly winner = computed(() => this.winners()[0]);
  protected readonly tie = computed(() => this.winners().length > 1);
  protected readonly rest = computed(() => this.rows().filter((r) => r.rank > 1));
  // The rest, grouped by place: one racer each, or more where they tied.
  protected readonly places = computed(() => {
    const places: ResultView[][] = [];
    for (const r of this.rest()) {
      const last = places.at(-1);
      if (last?.[0].rank === r.rank) last.push(r);
      else places.push([r]);
    }
    return places;
  });
  protected readonly youWon = computed(() => this.winners().some((r) => r.you));

  protected readonly headline = computed(() => {
    if (this.tie()) return this.youWon() ? 'You tied for 1st.' : 'Dead heat.';
    return this.youWon() ? 'You take it.' : this.winner()?.name + ' takes it.';
  });
  // " and the next place is 3rd", when anyone came after the tie.
  protected readonly nextPlace = computed(() => {
    const next = this.rest()[0];
    return next ? ' and the next place is ' + ordinal(next.rank) : '';
  });

  // "Passage · medium", from the race that just ended (the results message carries it).
  protected readonly mode = computed(() => modeLabel(this.room.mode()));

  private readonly confetti = viewChild.required(Confetti);
  // The settled page's big card, once it's on screen.
  private readonly winnerCard = viewChild('winnerCard', { read: ElementRef });
  private celebrated = false;

  // Keycap confetti, on the winner's screen only, once: when the settled page comes in
  // ("You take it."), bursting from the winner's card. Never during the reveal.
  private celebrate(from: HTMLElement) {
    if (!this.youWon() || this.celebrated) return;
    this.celebrated = true;
    const r = from.getBoundingClientRect();
    const winners = this.winners();
    this.confetti().fire(
      r.left + r.width / 2,
      r.top + r.height / 2,
      winners.map((w) => w.name).join(''),
      // A tie mixes only the tied racers' colours. A solo winner gets the whole palette.
      this.tie() ? winners.map((w) => w.color) : undefined,
    );
  }

  protected rematch() {
    this.socket.send({ type: 'rematch' });
  }

  // Out of the room for good: the server gives up your seat (no grace period), and this tab
  // forgets the room and its saved session, so a refresh won't rejoin it.
  protected leave() {
    // Navigate first: clearing the room while still here would set off the redirect to /lobby below.
    this.socket.send({ type: 'leave_room' });
    this.router.navigate(['/']).then(() => this.room.leave());
  }

  private readonly router = inject(Router);

  constructor() {
    effect(() => {
      const card = this.winnerCard();
      if (card) this.celebrate(card.nativeElement);
    });

    // No results (a refresh, or typing the URL): back to the lobby.
    effect(() => {
      if (!this.room.results() && !this.room.rejoining()) this.router.navigate(['/lobby']);
    });
  }
}
