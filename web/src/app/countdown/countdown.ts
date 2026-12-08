import { Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Room } from '../net/room';
import { Avatar } from '../ui/avatar/avatar';
import { CountdownNumeral } from '../ui/countdown-numeral/countdown-numeral';
import { CountdownSteps } from '../ui/countdown-steps/countdown-steps';
import { Header } from '../ui/header/header';
import { modeLabel } from '../ui/mode-label';
import { Pill } from '../ui/pill/pill';

// The 3-2-1 before the race at /countdown. From the design's "04 Countdown" (ui_kits/qlack-web/Countdown.jsx).
// The beats come from startAt, not from a 1-second timer, so every racer's 1 ends at the same moment.
@Component({
  selector: 'app-countdown',
  imports: [Avatar, CountdownNumeral, CountdownSteps, Header, Pill],
  templateUrl: './countdown.html',
})
export class Countdown {
  protected readonly room = inject(Room);

  // The current time, refreshed every 50ms: often enough that a beat changes within 50ms of its second.
  private readonly now = signal(Date.now());

  // 3, 2, 1, then 0 at startAt. Capped at 3 in case startAt arrives more than 3s out.
  protected readonly beat = computed(() => {
    const race = this.room.race();
    if (!race) return 3;
    const left = Math.ceil((race.startAt - this.now()) / 1000);
    return Math.min(3, Math.max(0, left));
  });

  // Everyone now knows the mode (it came with countdown), so everyone sees the pill.
  protected readonly modeLabel = computed(() => modeLabel(this.room.mode()));

  // The page colour for each beat; paper once it reaches 0.
  protected readonly background = computed(
    () => ({ 3: 'var(--color-q-lilac)', 2: 'var(--color-q-pink)', 1: 'var(--color-q-sky)' })[this.beat()] ?? 'var(--color-q-paper)',
  );

  constructor() {
    const id = setInterval(() => this.now.set(Date.now()), 50);
    inject(DestroyRef).onDestroy(() => clearInterval(id));

    // No race to count down to (a refresh, or typing the URL): back to the lobby, which sends you on.
    const router = inject(Router);
    effect(() => {
      if (!this.room.race() && !this.room.rejoining()) router.navigate(['/lobby']);
      // startAt reached: cut straight to the race.
      else if (this.beat() === 0) router.navigate(['/race']);
    });
  }
}
