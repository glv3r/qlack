import { Component, computed, DestroyRef, effect, inject, linkedSignal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  applyKey,
  generateWords,
  passageRuleset,
  replay,
  timerRuleset,
} from '@qlack/engine';
import { toKeystroke } from '../keystroke';
import { Room } from '../net/room';
import { Socket } from '../net/socket';
import { modeLabel } from '../ui/mode-label';
import { Viewport } from '../viewport';
import { OtherCaret, Passage } from '../ui/passage/passage';
import { Pill } from '../ui/pill/pill';
import { ProgressRail, RailRacer } from '../ui/progress-rail/progress-rail';
import { RacePaused } from '../ui/race-paused/race-paused';
import { Standings } from '../ui/standings/standings';
import { StatusPanel } from '../ui/status-panel/status-panel';
import { WordCounter } from '../ui/word-counter/word-counter';

// Keys are sent in batches: one message every 50ms at most, and never more than
// the server's limit of 50 keys per message.
const FLUSH_MS = 50;
const MAX_BATCH = 50;

// The race at /race, from the design's "05 Race" (ui_kits/qlack-web/Race.jsx). Quiet register.
@Component({
  selector: 'app-race',
  imports: [Passage, Pill, ProgressRail, RacePaused, Standings, StatusPanel, WordCounter],
  templateUrl: './race.html',
  // Typing goes to the whole page: there's no input box to focus.
  // Caps Lock is read on keyup too: a Mac only sends a keyup when you turn it off.
  host: {
    '(document:keydown)': 'readCapsLock($event); onKey($event)',
    '(document:keyup)': 'readCapsLock($event)',
  },
})
export class Race {
  protected readonly room = inject(Room);
  private readonly socket = inject(Socket);
  // Too small to race in: the paused screen covers the race and keys don't count.
  protected readonly paused = inject(Viewport).tooSmall;

  // The connection dropped mid-race (the server holds the seat for 8s, server/index.ts),
  // or it's back (or the page was refreshed) but the server hasn't sent resume yet.
  protected readonly offline = computed(() => !this.socket.connected() || this.room.rejoining());

  // Keys waiting to be sent, as the server reads them: key " ", "backspace" or one character,
  // t on this device's clock (Date.now()). The server converts t with our clock offset.
  private pending: { key: string; t: number }[] = [];
  private flushTimer?: ReturnType<typeof setTimeout>;

  // The same words as the server: same seed, same count, same generator.
  // The count copies the server's rule (server/race.ts): the passage length, or 200 for a timer race.
  protected readonly words = computed(() => {
    const race = this.room.race();
    if (!race) return [];
    return generateWords(race.seed, race.mode.kind === 'passage' ? race.mode.words : 200);
  });

  // Your race as the engine sees it, run here too so every key shows instantly.
  // The server runs the same engine on the same keys and has the final say.
  // linkedSignal: starts from the words plus any keys the server already has (none in a
  // fresh race, your progress after a rejoin), and starts over if either changes.
  protected readonly state = linkedSignal(() =>
    replay(this.words(), this.room.resumeKeys(), this.ruleset()),
  );

  // When your race ends: the passage is done, or the timer ran out.
  private readonly ruleset = computed(() => {
    const mode = this.room.race()?.mode;
    return mode?.kind === 'timer' ? timerRuleset(mode.duration * 1000) : passageRuleset;
  });
  private done = false;

  // The current time, refreshed 10 times a second, for the timer.
  private readonly now = signal(Date.now());

  // Timer races: whole seconds left, counting down from the duration to 0.
  protected readonly secondsLeft = computed(() => {
    const race = this.room.race();
    if (race?.mode.kind !== 'timer') return null;
    const left = race.mode.duration * 1000 - (this.now() - race.startAt);
    return Math.max(0, Math.ceil(left / 1000));
  });

  // Top left: seconds left in a timer race; words done out of the total in a passage race.
  // A word is done once you've moved past it, plus the last one when you finish.
  protected readonly counter = computed(() => {
    const seconds = this.secondsLeft();
    if (seconds !== null) return { value: seconds, total: undefined };
    const s = this.state();
    const finished = passageRuleset.shouldStop(s, 0); // the engine's "last word typed right"
    // Capped: a space after the last word moves wordIndex past the end.
    return { value: Math.min(s.wordIndex + (finished ? 1 : 0), s.words.length), total: s.words.length };
  });

  // Where everyone is, from the server's carets message (every 100ms). Yours is left out:
  // you see your own caret instantly from the engine, not 100ms late from the server.
  private readonly carets = signal<{ id: string; wordIndex: number; charIndex: number }[]>([]);
  protected readonly others = computed<OtherCaret[]>(() =>
    this.carets()
      .filter((c) => c.id !== this.room.you())
      .map((c) => {
        const player = this.room.players().find((p) => p.id === c.id);
        return {
          wordIndex: c.wordIndex,
          charIndex: c.charIndex,
          color: this.room.colors().get(c.id) ?? 'lime',
          avatar: player?.avatar ?? '?',
        };
      }),
  );

  // Live net WPM, fastest first, from the server's standings message (every second).
  protected readonly standings = signal<{ wpms: number[]; you?: number }>({ wpms: [] });

  // Everyone on the rail. Distance = words done plus how far into the current word,
  // so avatars glide letter by letter instead of jumping a word at a time.
  // Yours comes from your own engine state (instant); the others from the carets message.
  protected readonly rail = computed<RailRacer[]>(() => {
    const race = this.room.race();
    const words = this.words();
    if (!race || words.length === 0) return [];
    const me = this.state();
    const you = this.room.you();
    const distance = (wordIndex: number, charIndex: number) => {
      const target = words[wordIndex];
      return target ? wordIndex + Math.min(charIndex / target.length, 1) : words.length;
    };

    const racers = this.room.players().map((p) => {
      const caret = this.carets().find((c) => c.id === p.id);
      const d =
        p.id === you
          ? distance(me.wordIndex, me.words[me.wordIndex]?.typed.length ?? 0)
          : caret
            ? distance(caret.wordIndex, caret.charIndex)
            : 0;
      return { id: p.id, name: p.name, avatar: p.avatar ?? '?', color: this.room.colors().get(p.id) ?? 'lime', d, you: p.id === you };
    });

    // Passage: the finish line is the last word.
    // Timer: no finish line, so the leader sits at "time gone" (halfway at 15s of 30s)
    // and everyone else is placed by their distance compared with the leader's.
    let scale: (d: number) => number;
    if (race.mode.kind === 'passage') {
      scale = (d) => d / words.length;
    } else {
      const gone = Math.min((this.now() - race.startAt) / (race.mode.duration * 1000), 1);
      const lead = Math.max(...racers.map((r) => r.d));
      scale = (d) => (lead > 0 ? (d / lead) * gone : 0);
    }
    return racers.map(({ d, ...r }) => ({ ...r, progress: scale(d) }));
  });

  // "BR6X · Passage · medium"
  protected readonly meta = computed(() => {
    const race = this.room.race();
    return race ? `${this.room.code()} · ${modeLabel(race.mode)}` : '';
  });
  // The paused screen's top line, with how far you are: "… · 41 / 96 words", or "… · 12s left".
  protected readonly pausedLine = computed(() => {
    if (!this.room.race()) return '';
    const { value, total } = this.counter();
    return `${this.meta()} · ${total === undefined ? `${value}s left` : `${value} / ${total} words`}`;
  });

  constructor() {
    // No race (a refresh, or typing the URL): back to the lobby.
    const router = inject(Router);
    effect(() => {
      if (!this.room.race() && !this.room.rejoining()) router.navigate(['/lobby']);
      // The server ended the race: everyone goes to the results together.
      else if (this.room.results()) router.navigate(['/results']);
    });
    this.socket.on('carets').pipe(takeUntilDestroyed()).subscribe((m) => this.carets.set(m.carets));
    this.socket
      .on('standings')
      .pipe(takeUntilDestroyed())
      .subscribe((m) => this.standings.set({ wpms: m.wpms, you: m.you }));

    const tick = setInterval(() => this.now.set(Date.now()), 100);
    // Leaving mid-race: stop the clock, and send what's left rather than drop it.
    inject(DestroyRef).onDestroy(() => {
      clearInterval(tick);
      this.flush();
    });
    // Time's up in a timer race: send the last keys now, without waiting for another key press.
    effect(() => {
      if (this.secondsLeft() === 0 && !this.done) {
        this.done = true;
        this.flush();
      }
    });
  }

  // Capitals are wrong letters (every word is lowercase), so say why everything is going red.
  // Browsers only tell us about Caps Lock as part of a key event, so this is as of the last key.
  protected readonly capsLock = signal(false);

  protected readCapsLock(e: KeyboardEvent) {
    this.capsLock.set(e.getModifierState('CapsLock'));
  }

  protected onKey(e: KeyboardEvent) {
    const race = this.room.race();
    if (!race || this.done) return;
    // Offline: the server can't get these keys, so don't move the caret for them either.
    if (this.offline()) return;
    if (this.paused()) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return; // leave shortcuts alone (⌘R, ⌘L…)

    // One clock reading for both: the engine wants time since the start, the server the raw time.
    const now = Date.now();
    const t = now - race.startAt;
    // Already over at this moment (the timer ran out since the last tick)? Then this key doesn't count.
    if (this.ruleset().shouldStop(this.state(), t)) {
      this.done = true;
      this.flush();
      return;
    }
    const stroke = toKeystroke(e.key, t);
    if (!stroke) return; // Shift, arrows, F-keys…
    e.preventDefault(); // so space doesn't scroll and ' doesn't open quick find

    const next = applyKey(this.state(), stroke);
    this.state.set(next);
    this.queue(stroke.kind === 'space' ? ' ' : stroke.kind === 'backspace' ? 'backspace' : stroke.char, now);
    if (this.ruleset().shouldStop(next, t)) {
      this.done = true;
      this.flush(); // the last key matters: it's the one that finishes you
    }
  }

  // Shows on screen at once; goes to the server with the next batch.
  private queue(key: string, t: number) {
    this.pending.push({ key, t });
    if (this.pending.length >= MAX_BATCH) this.flush();
    else this.flushTimer ??= setTimeout(() => this.flush(), FLUSH_MS);
  }

  private flush() {
    clearTimeout(this.flushTimer);
    this.flushTimer = undefined;
    if (this.pending.length === 0) return;
    this.socket.send({ type: 'keys', keys: this.pending });
    this.pending = [];
  }
}
