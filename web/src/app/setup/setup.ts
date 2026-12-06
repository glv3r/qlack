import { Component, computed, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import type { RaceMode } from '@qlack/engine';
import { Room } from '../net/room';
import { Avatar } from '../ui/avatar/avatar';
import { Button } from '../ui/button/button';
import { Card } from '../ui/card/card';
import { Header } from '../ui/header/header';
import { ModeCard } from '../ui/mode-card/mode-card';
import { Pill } from '../ui/pill/pill';
import { RoomCode } from '../ui/room-code/room-code';

type PassageWords = Extract<RaceMode, { kind: 'passage' }>['words'];
type TimerDuration = Extract<RaceMode, { kind: 'timer' }>['duration'];

// The host's race setup at /setup, between the picker and the lobby.
// From the design's "02 Create room" (ui_kits/qlack-web/Setup.jsx).
@Component({
  selector: 'app-setup',
  imports: [Avatar, Button, Card, Header, ModeCard, Pill, RoomCode],
  templateUrl: './setup.html',
})
export class Setup {
  protected readonly room = inject(Room);
  private readonly router = inject(Router);

  protected readonly timerOptions: TimerDuration[] = [15, 30, 60];
  protected readonly passageOptions: { words: PassageWords; label: string }[] = [
    { words: 25, label: 'short' },
    { words: 50, label: 'medium' },
    { words: 100, label: 'long' },
  ];

  // Lives in Room, not here, so the lobby's Start button can send it.
  protected readonly mode = this.room.mode;

  protected readonly me = computed(() => this.room.players().find((p) => p.id === this.room.you()));
  protected readonly myColor = computed(() => this.room.colors().get(this.room.you() ?? '') ?? 'lime');

  constructor() {
    effect(() => {
      if (!this.room.code() && !this.room.rejoining()) this.router.navigate(['/']); // not in a room
      // Only the host sets up the race. you and hostId are set together, so both are known here.
      else if (this.room.you() && this.room.you() !== this.room.hostId()) this.router.navigate(['/lobby']);
    });
  }

  // Picking a card switches to that mode on its middle option, as in the design.
  // Clicking the card you're already on does nothing, so its chip choice survives.
  protected chooseKind(kind: RaceMode['kind']) {
    if (this.mode().kind === kind) return;
    this.mode.set(kind === 'timer' ? { kind, duration: 30 } : { kind, words: 50 });
  }

  protected openLobby() {
    this.router.navigate(['/lobby']);
  }
}
