import { Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AVATARS, type AvatarKey } from '@qlack/engine';
import { Room } from '../net/room';
import { Socket } from '../net/socket';
import { Avatar } from '../ui/avatar/avatar';
import { AvatarTile } from '../ui/avatar-tile/avatar-tile';
import { Button } from '../ui/button/button';
import { Header } from '../ui/header/header';
import { Pill } from '../ui/pill/pill';
import { PlayerColor } from '../ui/player-color';

// Your last confirmed pick. localStorage, not sessionStorage: a preference
// should carry across tabs and browser restarts.
const LAST_AVATAR_KEY = 'qlack.lastAvatar';

const COUNT_WORDS = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];

// The avatar picker at /pick, between joining a room and the lobby.
// Pick, then confirm: clicking a tile only selects it here; the button sends it.
@Component({
  selector: 'app-pick',
  imports: [Avatar, AvatarTile, Button, Header, Pill],
  templateUrl: './pick.html',
})
export class Pick {
  private readonly socket = inject(Socket);
  private readonly router = inject(Router);
  protected readonly room = inject(Room);

  protected readonly avatars = AVATARS;
  protected readonly error = signal<string | null>(null);
  // Set once you press the button, so it can't be pressed twice while the server answers.
  protected readonly sending = signal(false);

  // Who holds each avatar, for everyone but you: avatar → owner's name and colour.
  protected readonly owners = computed(() => {
    const taken = new Map<AvatarKey, { name: string; color: PlayerColor }>();
    for (const p of this.room.players()) {
      if (p.avatar && p.id !== this.room.you()) {
        taken.set(p.avatar, { name: p.name, color: this.room.colors().get(p.id) ?? 'lime' });
      }
    }
    return taken;
  });

  // Your colour and name, for the bottom bar and your selected key.
  protected readonly myColor = computed(() => this.room.colors().get(this.room.you() ?? ''));
  protected readonly myName = computed(
    () => this.room.players().find((p) => p.id === this.room.you())?.name ?? '',
  );
  protected readonly isHost = computed(() => this.room.you() === this.room.hostId());

  // "Four are already taken in this room."
  protected readonly takenLine = computed(() => {
    const n = this.owners().size;
    if (n === 0) return 'First come, first served.';
    return `First come, first served. ${COUNT_WORDS[n]} ${n === 1 ? 'is' : 'are'} already taken in this room.`;
  });

  // The tile you've clicked, not yet sent. Starts on your last pick, one click from done.
  private readonly clicked = signal<AvatarKey | null>(localStorage.getItem(LAST_AVATAR_KEY) as AvatarKey | null);
  // What's actually selectable: if someone else takes it first, it stops being yours.
  protected readonly chosen = computed(() => {
    const c = this.clicked();
    return c && !this.owners().has(c) ? c : null;
  });

  // Your avatar as the server sees it. The server sends no "accepted" reply,
  // so this turning non-empty (via lobby_update) is the confirmation.
  private readonly mine = computed(
    () => this.room.players().find((p) => p.id === this.room.you())?.avatar,
  );

  constructor() {
    // Re-runs whenever a signal it reads changes.
    effect(() => {
      if (!this.room.code() && !this.room.rejoining()) this.router.navigate(['/']); // not in a room
      // You have a key (just confirmed, or already had one before a refresh): the host
      // goes on to set up the race, everyone else to the lobby.
      else if (this.mine()) {
        localStorage.setItem(LAST_AVATAR_KEY, this.mine()!);
        this.router.navigate([this.isHost() ? '/setup' : '/lobby']);
      }
    });
    this.socket.on('error').pipe(takeUntilDestroyed()).subscribe((m) => {
      this.sending.set(false);
      this.error.set(m.message);
    });
  }

  protected select(avatar: AvatarKey) {
    this.error.set(null);
    this.clicked.set(avatar);
  }

  protected confirm() {
    const avatar = this.chosen();
    if (!avatar) return;
    this.error.set(null);
    this.sending.set(true);
    this.socket.send({ type: 'pick_avatar', avatar });
  }
}
