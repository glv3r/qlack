import { Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Room } from '../net/room';
import { Socket } from '../net/socket';
import { Button } from '../ui/button/button';
import { Header } from '../ui/header/header';
import { modeLabel } from '../ui/mode-label';
import { Pill } from '../ui/pill/pill';
import { RacerRow } from '../ui/racer-row/racer-row';
import { RoomCode } from '../ui/room-code/room-code';

// Room size. A copy of the server's limit: move it to @qlack/engine so both share one.
const MAX_PLAYERS = 8;

// The lobby at /lobby: the room code to share and who's in. The host set the race up on /setup.
@Component({
  selector: 'app-lobby',
  imports: [Button, Header, Pill, RacerRow, RoomCode],
  templateUrl: './lobby.html',
})
export class Lobby {
  protected readonly room = inject(Room);
  private readonly socket = inject(Socket);

  // The server's refusal of start, if any ("Waiting for everyone to sync…").
  protected readonly error = signal<string | null>(null);

  // Seats left. The server refuses joins past 8 (server/index.ts), so this mirrors it.
  protected readonly max = MAX_PLAYERS;
  protected readonly open = computed(() => MAX_PLAYERS - this.room.players().length);
  protected readonly isHost = computed(() => this.room.you() === this.room.hostId());

  // The host's pick from /setup, for the header pill: "timer · 30s", "passage · medium".
  protected readonly modeLabel = computed(() => modeLabel(this.room.mode()));

  constructor() {
    // Not in a room and not rejoining one: nothing to show here.
    const router = inject(Router);
    effect(() => {
      if (!this.room.code() && !this.room.rejoining()) router.navigate(['/']);
      // The server started the race: everyone goes to the countdown together.
      else if (this.room.race()) router.navigate(['/countdown']);
    });
    this.socket.on('error').pipe(takeUntilDestroyed()).subscribe((m) => this.error.set(m.message));
  }

  // Host only. The server answers everyone with countdown, or the host with an error.
  protected start() {
    this.error.set(null);
    this.socket.send({ type: 'start', mode: this.room.mode() });
  }
}
