import { Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AVATARS, type AvatarKey } from '@qlack/engine';
import { Room } from '../net/room';
import { Socket } from '../net/socket';
import { AvatarTile } from '../ui/avatar-tile/avatar-tile';
import { PlayerColor } from '../ui/player-color';

// Your last confirmed pick. localStorage, not sessionStorage: a preference
// should carry across tabs and browser restarts.
const LAST_AVATAR_KEY = 'qlack.lastAvatar';

// The avatar picker at /pick, between joining a room and the lobby.
@Component({
  selector: 'app-pick',
  imports: [AvatarTile],
  templateUrl: './pick.html',
})
export class Pick {
  private readonly socket = inject(Socket);
  private readonly router = inject(Router);
  protected readonly room = inject(Room);

  protected readonly avatars = AVATARS;
  protected readonly error = signal<string | null>(null);
  // Shown as selected so it's one click away; read once when the page opens.
  protected readonly last = localStorage.getItem(LAST_AVATAR_KEY);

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

  // Your colour, so every free key previews how it would look as yours.
  protected readonly myColor = computed(() => this.room.colors().get(this.room.you() ?? ''));

  // Your avatar as the server sees it. The server sends no "accepted" reply,
  // so this turning non-empty (via lobby_update) is the confirmation.
  private readonly mine = computed(
    () => this.room.players().find((p) => p.id === this.room.you())?.avatar,
  );

  constructor() {
    // Re-runs whenever a signal it reads changes.
    effect(() => {
      if (!this.room.code()) this.router.navigate(['/']); // not in a room (e.g. after a refresh, until rejoin exists)
      else if (this.mine()) {
        localStorage.setItem(LAST_AVATAR_KEY, this.mine()!);
        this.router.navigate(['/lobby']);
      }
    });
    this.socket.on('error').pipe(takeUntilDestroyed()).subscribe((m) => this.error.set(m.message));
  }

  protected pick(avatar: AvatarKey) {
    this.error.set(null);
    this.socket.send({ type: 'pick_avatar', avatar });
  }
}
