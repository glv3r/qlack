import { Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Room } from '../net/room';
import { Socket } from '../net/socket';
import { Button } from '../ui/button/button';
import { Header } from '../ui/header/header';
import { modeLabel } from '../ui/mode-label';
import { FitScale } from '../ui/fit-scale';
import { Pill } from '../ui/pill/pill';
import { RacerRow } from '../ui/racer-row/racer-row';
import { RoomTicket } from '../ui/room-ticket/room-ticket';
import { WarmUp } from '../ui/warm-up/warm-up';

// Room size. A copy of the server's limit: move it to @qlack/engine so both share one.
const MAX_PLAYERS = 8;

// "ama", "ama and kofi", "ama, kofi and esi".
function listOf(names: string[]): string {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

// The lobby at /lobby: the room code to share and who's in. The host set the race up on /setup.
@Component({
  selector: 'app-lobby',
  imports: [Button, Header, Pill, RacerRow, RoomTicket, WarmUp],
  templateUrl: './lobby.html',
  // Scaled to the window like the design's 1024–1920 frames.
  hostDirectives: [FitScale],
})
export class Lobby {
  protected readonly room = inject(Room);
  private readonly socket = inject(Socket);
  private readonly router = inject(Router);

  // The server's refusal of start, if any ("Waiting for everyone to sync…").
  protected readonly error = signal<string | null>(null);

  // Seats left. The server refuses joins past 8 (server/index.ts), so this mirrors it.
  protected readonly max = MAX_PLAYERS;
  protected readonly open = computed(() => MAX_PLAYERS - this.room.players().length);
  protected readonly isHost = computed(() => this.room.you() === this.room.hostId());

  // The server's rule for start (server/race.ts), mirrored so the button says no before the server does:
  // at least two racers, and every one ready. The host is always ready, so they count too.
  protected readonly canStart = computed(() => {
    const players = this.room.players();
    return players.length >= 2 && players.every((p) => p.ready);
  });

  // You, and the host's name for the guests' line above Ready up.
  protected readonly me = computed(() => this.room.players().find((p) => p.id === this.room.you()));
  protected readonly hostName = computed(
    () => this.room.players().find((p) => p.id === this.room.hostId())?.name ?? 'the host',
  );

  // For the header's "1 of 3 ready": guests only, since the host is always ready.
  protected readonly guests = computed(() => this.room.players().filter((p) => p.id !== this.room.hostId()));
  protected readonly readyGuests = computed(() => this.guests().filter((p) => p.ready).length);

  // Names of everyone not ready yet. Never the host, who is always ready.
  private readonly waiting = computed(() =>
    this.room.players().filter((p) => !p.ready).map((p) => p.name),
  );

  // The line above Start (design 03e/03f): why it's off, or that it's on.
  protected readonly startNote = computed(() => {
    if (this.room.players().length < 2) return 'Start needs one more racer';
    const waiting = this.waiting();
    return waiting.length ? `waiting on ${listOf(waiting)}` : 'everyone’s ready';
  });

  // The line above a ready guest's panel (design 03d): who the room is still waiting on, so nobody
  // has to ask in the group chat. You're ready, so you're never on it.
  protected readonly guestNote = computed(() => {
    const waiting = this.waiting();
    return waiting.length ? `waiting on ${listOf(waiting)}` : `${this.hostName()} starts the race`;
  });

  // The warm-up footer (design 03c–03f): what the room is waiting on, from where you stand.
  protected readonly warmUpNote = computed(() => {
    if (this.isHost()) {
      if (this.room.players().length < 2) return 'Start unlocks once someone joins';
      return this.canStart() ? 'everyone’s ready: Start ends the warm-up' : 'Start unlocks once everyone’s ready';
    }
    return this.me()?.ready
      ? `the race starts when ${this.hostName()} hits Start`
      : 'warm up as long as you like, then ready up';
  });

  // The host's picks from /setup, for everyone's header pill: "Passage · medium · pine".
  protected readonly settingsLabel = computed(() => `${modeLabel(this.room.mode())} · ${this.room.theme()}`);

  constructor() {
    // Not in a room and not rejoining one: nothing to show here.
    effect(() => {
      if (!this.room.code() && !this.room.rejoining()) this.router.navigate(['/']);
      // The server started the race: everyone goes to the countdown together.
      else if (this.room.race()) this.router.navigate(['/countdown']);
    });
    this.socket.on('error').pipe(takeUntilDestroyed()).subscribe((m) => this.error.set(m.message));
  }

  // Guests only: Ready up, or Not ready to undo it. The server sets the flag and sends everyone
  // a lobby_update; that new list is what flips the row and swaps the button for the panel.
  protected setReady(ready: boolean) {
    this.socket.send({ type: 'ready', ready });
  }

  // Leave first, then go home, then clear the room: navigating first keeps this page's
  // "not in a room" redirect from racing the navigation (same as /pick's back and results' Leave).
  protected leave() {
    this.socket.send({ type: 'leave_room' });
    this.router.navigate(['/']).then(() => this.room.leave());
  }

  // Host only. The server answers everyone with countdown, or the host with an error.
  protected start() {
    this.error.set(null);
    this.socket.send({ type: 'start' });
  }
}
