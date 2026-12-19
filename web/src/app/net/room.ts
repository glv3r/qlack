import { Injectable, computed, inject, signal } from '@angular/core';
import type { Keystroke, PlayerInfo, RaceMode, RaceTheme, ServerMessage } from '@qlack/engine';
import { Socket } from './socket';


// What we need to rejoin after a refresh: join_room takes code, token and name.
export type Session = { code: string; token: string; name: string };
// sessionStorage, not localStorage: it survives a refresh but is per tab, so two tabs don't share a token.
const SESSION_KEY = 'qlack.session';

// Placeholders until joined brings the room's real settings. The server has the same defaults.
const DEFAULT_MODE: RaceMode = { kind: 'timer', duration: 30 };
const DEFAULT_THEME: RaceTheme = 'night';

// Every lobby_update brings a new mode object. Comparing by value means an unchanged mode
// doesn't count as a change, so it can't reset the host's unsent pick on /setup.
const sameMode = (a: RaceMode, b: RaceMode) => JSON.stringify(a) === JSON.stringify(b);

// The race the server started: its seed (for the words), mode and start time.
// startAt is already on this device's clock (the server added our offset), so compare it with Date.now().
export type Race = { seed: number; mode: RaceMode; startAt: number };

// One row of the server's results: already ranked, finishers first, then DNFs.
export type ResultRow = Extract<ServerMessage, { type: 'results' }>['results'][number];

// The room you're in, shared by every page. Filled in from the server's messages.
@Injectable({ providedIn: 'root' })
export class Room {
  private readonly socket = inject(Socket);

  readonly code = signal<string | null>(null);
  readonly you = signal<string | null>(null);
  readonly hostId = signal<string | null>(null);
  readonly players = signal<PlayerInfo[]>([]);
  // True from sending a rejoin until the server has put you back: joined in the lobby, or
  // resume / results mid-race (they come ~1.5s later, after a fresh clock sync).
  // Pages don't redirect meanwhile, and the race stays paused behind "Reconnecting…".
  readonly rejoining = signal(false);
  // The room's settings, as the server has them: the host sends settings from /setup, and everyone
  // gets them back in joined and lobby_update.
  readonly mode = signal<RaceMode>(DEFAULT_MODE, { equal: sameMode });
  readonly theme = signal<RaceTheme>(DEFAULT_THEME);
  // Set when the server sends countdown; null in the lobby.
  readonly race = signal<Race | null>(null);
  // Your keys the server already accepted, from resume (after a refresh or a dropped connection).
  // The race page replays them to rebuild your progress. Empty in a fresh race.
  readonly resumeKeys = signal<Keystroke[]>([]);
  // Set when the server ends the race; null until then.
  readonly results = signal<ResultRow[] | null>(null);

  // Player id → colour. The server picks each player's colour when they join (a free one,
  // at random) and it stays theirs, so colours no longer shift when someone leaves.
  readonly colors = computed(() => new Map(this.players().map((p) => [p.id, p.color] as const)));

  constructor() {
    // A root service lives as long as the app, so these never need unsubscribing.
    this.socket.on('joined').subscribe((m) => {
      // In the lobby, joined is everything. Mid-race, wait for resume or results.
      if (m.phase === 'lobby') this.rejoining.set(false);
      this.code.set(m.code);
      this.you.set(m.you);
      this.hostId.set(m.hostId);
      this.players.set(m.players);
      this.mode.set(m.mode);
      this.theme.set(m.theme);

      const name = m.players.find((p) => p.id === m.you)?.name ?? '';
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ code: m.code, token: m.token, name }));
    });

    this.socket.on('lobby_update').subscribe((m) => {
      this.hostId.set(m.hostId);
      this.players.set(m.players);
      this.mode.set(m.mode);
      this.theme.set(m.theme);
    });

    // Sent to everyone, host included, once the server accepts start.
    this.socket.on('countdown').subscribe((m) => {
      this.race.set({ seed: m.seed, mode: m.mode, startAt: m.startAt });
      this.results.set(null); // a new race: last one's results no longer apply
      this.resumeKeys.set([]); // a rejoin sends resume right after this, with your keys
    });

    // Back in a race you were already in: the server sends every key it accepted from you.
    this.socket.on('resume').subscribe((m) => {
      this.resumeKeys.set(m.keys);
      this.rejoining.set(false);
    });

    // Sent to everyone when the race ends (timer up, or everyone finished or out).
    // Also ends a resume: if the race finished while you were away, results come instead.
    this.socket.on('results').subscribe((m) => {
      this.results.set(m.results);
      this.rejoining.set(false);
    });

    // The host pressed Rematch: the room is back in the lobby. Forget the last race and its
    // results (the results page sees no results and goes to /lobby). The settings stay.
    // lobby_update follows, with everyone's ready reset.
    this.socket.on('rematch').subscribe(() => {
      this.race.set(null);
      this.results.set(null);
      this.resumeKeys.set([]);
    });

    this.socket.on('room_closed').subscribe(() => this.leave());

    // The connection dropped and came back: the server sees a new socket, so reclaim the seat.
    // Same as after a refresh, but the race is still in memory, so the race page carries on.
    this.socket.reconnected.subscribe(() => this.rejoin());

    // A rejoin the server refused ("Invalid session", "room not found"): the seat is gone, so forget it.
    this.socket.on('error').subscribe(() => {
      if (this.rejoining()) {
        this.rejoining.set(false);
        this.leave();
      }
    });
  }

  // After a refresh or a dropped connection: reclaim your seat with the saved token. The server answers with joined.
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
    this.mode.set(DEFAULT_MODE);
    this.theme.set(DEFAULT_THEME);
    this.race.set(null);
    this.results.set(null);
    this.resumeKeys.set([]);
    sessionStorage.removeItem(SESSION_KEY);
  }
}
