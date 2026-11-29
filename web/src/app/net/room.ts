import { Injectable, computed, inject, signal } from '@angular/core';
import type { PlayerInfo } from '@qlack/engine';
import { PlayerColor } from '../ui/player-color';
import { Socket } from './socket';

// Colours are handed out by join order, in palette order.
const PALETTE: PlayerColor[] = ['lime', 'pink', 'sky', 'lilac', 'orange', 'mint', 'sun', 'magenta'];

// What we need to rejoin after a refresh: join_room takes code, token and name.
export type Session = { code: string; token: string; name: string };
// sessionStorage, not localStorage: it survives a refresh but is per tab, so two tabs don't share a token.
const SESSION_KEY = 'qlack.session';

// The room you're in, shared by every page. Filled in from the server's messages.
@Injectable({ providedIn: 'root' })
export class Room {
  private readonly socket = inject(Socket);

  readonly code = signal<string | null>(null);
  readonly you = signal<string | null>(null);
  readonly hostId = signal<string | null>(null);
  readonly players = signal<PlayerInfo[]>([]);
  // True between sending a rejoin and the server's answer, so pages don't redirect meanwhile.
  readonly rejoining = signal(false);

  // Player id → colour. Recomputed whenever players changes.
  readonly colors = computed(
    () => new Map(this.players().map((p, i) => [p.id, PALETTE[i % PALETTE.length]] as const)),
  );

  constructor() {
    // A root service lives as long as the app, so these never need unsubscribing.
    this.socket.on('joined').subscribe((m) => {
      this.rejoining.set(false);
      this.code.set(m.code);
      this.you.set(m.you);
      this.hostId.set(m.hostId);
      this.players.set(m.players);

      const name = m.players.find((p) => p.id === m.you)?.name ?? '';
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ code: m.code, token: m.token, name }));
    });

    this.socket.on('lobby_update').subscribe((m) => {
      this.hostId.set(m.hostId);
      this.players.set(m.players);
    });

    this.socket.on('room_closed').subscribe(() => this.leave());

    // A rejoin the server refused ("Invalid session", "room not found"): the seat is gone, so forget it.
    this.socket.on('error').subscribe(() => {
      if (this.rejoining()) {
        this.rejoining.set(false);
        this.leave();
      }
    });
  }

  // After a refresh: reclaim your seat with the saved token. The server answers with joined.
  async rejoin() {
    const s = this.savedSession();
    if (!s) return;
    this.rejoining.set(true);
    try {
      await this.socket.connect();
    } catch {
      this.rejoining.set(false); // server unreachable: keep the session, pages send you to /
      return;
    }
    this.socket.send({ type: 'join_room', code: s.code, token: s.token, name: s.name });
  }

  // The saved session, if any.
  savedSession(): Session | null {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  leave() {
    this.code.set(null);
    this.you.set(null);
    this.hostId.set(null);
    this.players.set([]);
    sessionStorage.removeItem(SESSION_KEY);
  }
}
