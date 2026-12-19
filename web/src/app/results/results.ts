import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Room } from '../net/room';
import { Socket } from '../net/socket';
import { Button } from '../ui/button/button';
import { Confetti } from '../ui/confetti/confetti';
import { Header } from '../ui/header/header';
import { modeLabel } from '../ui/mode-label';
import { Pill } from '../ui/pill/pill';
import { ResultRow } from '../ui/result-row/result-row';
import { WinnerCard } from '../ui/winner-card/winner-card';
import { ResultView, Reveal } from './reveal';

// /results, from the design's "06 Results" (ui_kits/qlack-web/Results.jsx), in two phases:
// the dark reveal first (reveal.ts), then the settled page: the headline, the winner's big card
// on the left, everyone else's rows on the right, then Rematch and Leave room. Loud register.
@Component({
  selector: 'app-results',
  imports: [Button, Confetti, Header, Pill, ResultRow, Reveal, WinnerCard],
  template: `
    @if (winner(); as w) {
      @if (!settled()) {
        <app-reveal [rows]="rows()" (done)="settled.set(true)" />
      } @else {
        <!-- One screen, no page scroll, like the lobby: a big room's rows scroll inside their column. -->
        <div class="h-dvh min-h-[720px] flex flex-col">
          <app-header>
            <app-pill color="lime">{{ room.code() }}</app-pill>
            <app-pill>{{ mode() }}</app-pill>
          </app-header>

          <!-- 64px under the buttons, so a full room's list and buttons don't crowd the bottom edge. -->
          <main class="flex-1 min-h-0 flex flex-col px-page-gutter pt-[8px] pb-[64px]">
            <!-- Changes by viewer (README): the winner reads "You take it." -->
            <h1 class="flex-none mb-[44px] text-[104px] font-bold leading-[0.95] tracking-[-0.045em]">
              {{ w.you ? 'You take it.' : w.name + ' takes it.' }}
            </h1>

            <!-- One row filling the rest of the screen. -->
            <div class="flex-1 min-h-0 grid grid-cols-[600px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] gap-[64px] items-start">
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
              <div class="max-h-full flex flex-col">
                <!-- Shrinks and scrolls when the rows don't fit, so the buttons stay on screen.
                     The rows themselves never shrink (*:shrink-0): a flex column squashes its
                     children by default, and the list should scroll instead.
                     The padding keeps the row shadows from being clipped by the scroll edge.
                     The scrollbar is hidden (wheel, trackpad and touch still scroll).
                     At most 390px tall: about 3½ rows show, ending around y=650 on a 900px screen. -->
                <div class="max-h-[390px] min-h-0 overflow-y-auto [scrollbar-width:none] flex flex-col gap-[18px] pr-[8px] pb-[8px] *:shrink-0">
                  @for (r of rest(); track r.id) {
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
                <!-- Only the host can rematch: it sends everyone to the lobby to ready up again.
                     Guests wait for it, or leave. -->
                <div class="flex-none mt-[14px] flex gap-[20px]">
                  @if (isHost()) {
                    <button appButton variant="primary" size="xl" class="flex-1 h-[88px]! text-[32px]!" (click)="rematch()">
                      Rematch <span aria-hidden="true">↻</span>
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

  protected readonly winner = computed(() => this.rows()[0]);
  protected readonly rest = computed(() => this.rows().slice(1));

  // "Passage · medium", from the race that just ended (the results message carries it).
  protected readonly mode = computed(() => modeLabel(this.room.mode()));

  private readonly confetti = viewChild.required(Confetti);
  // The settled page's big card, once it's on screen.
  private readonly winnerCard = viewChild('winnerCard', { read: ElementRef });
  private celebrated = false;

  // Keycap confetti, on the winner's screen only, once: when the settled page comes in
  // ("You take it."), bursting from the winner's card. Never during the reveal.
  private celebrate(from: HTMLElement) {
    const w = this.winner();
    if (!w?.you || this.celebrated) return;
    this.celebrated = true;
    const r = from.getBoundingClientRect();
    this.confetti().fire(r.left + r.width / 2, r.top + r.height / 2, w.name);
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
