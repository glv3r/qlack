import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, Component, computed, ElementRef, inject, input, signal } from '@angular/core';
import { applyKey, generateWords, initialState, passageRuleset, stats } from '@qlack/engine';
import { toKeystroke } from '../../keystroke';

// A line is cut at this many characters, as in the design (its lines run 35–40 wide).
const LINE_CHARS = 40;
const LINES = 6;

// Words from the race's own list, packed into lines no wider than LINE_CHARS.
function makeLines(seed: number): string[][] {
  const words = generateWords(seed, LINES * 10);
  const lines: string[][] = [];
  let line: string[] = [];
  for (const w of words) {
    // Too wide with this word on? Then the line is done and the word starts the next one.
    if (line.length && [...line, w].join(' ').length > LINE_CHARS) {
      lines.push(line);
      if (lines.length === LINES) break;
      line = [w];
    } else {
      line.push(w);
    }
  }
  if (line.length && lines.length < LINES) lines.push(line);
  return lines;
}

const randomSeed = () => Math.floor(Math.random() * 2 ** 31);

// One letter as drawn: right, wrong, or not typed yet (like the race's Passage).
type Letter = { char: string; state: 'ok' | 'bad' | 'todo' };
type WordView = { letters: Letter[]; caretAt: number | null };

// The lobby's warm-up panel, from the design's direction D (03c–03f): a small slice of the race
// to type on while the room fills. Solo for now: your caret and WPM only. It runs on the same
// engine as the race (applyKey, stats) but never counts and sends nothing to the server.
// Quiet register in a loud page: its own night surface, with the loud ink edge and shadow
// so it sits on the paper like every other card.
//
// It only takes keys while it has focus, so Tab and Space never get in the way of the page's
// buttons. It takes focus when the lobby opens; click it to come back. Escape (or Shift+Tab) lets go.
@Component({
  selector: 'app-warm-up',
  template: `
    <div class="flex items-baseline justify-between gap-[16px]">
      <div class="flex items-baseline gap-[14px]">
        <h2 class="text-[30px] font-bold tracking-[-0.02em] leading-none">Warm-up</h2>
        <span class="font-mono text-[14px] text-fg-muted">same line for everyone · doesn't count</span>
      </div>
      <span class="font-mono text-[15px] text-q-lime whitespace-nowrap">you · {{ wpm() }} wpm</span>
    </div>

    <!-- The words: Roboto Mono like the race, 46px lines. Typed letters light, wrong ones red,
         the rest untyped grey. One space between words, so a line reads like the design's. -->
    <div class="pt-[18px] px-[24px] font-race text-[24px] text-q-night-fg-4" aria-hidden="true">
      @for (line of view(); track $index) {
        <div class="h-[46px] leading-[46px] whitespace-pre">
          @for (w of line; track $index; let last = $last) {
            <span>
              @for (l of w.letters; track $index; let k = $index) {
                @if (w.caretAt === k) {
                  <ng-container *ngTemplateOutlet="caret" />
                }
                <span [class.text-q-night-fg]="l.state === 'ok'" [class.text-q-error]="l.state === 'bad'">{{ l.char }}</span>
              }
              @if (w.caretAt === w.letters.length) {
                <ng-container *ngTemplateOutlet="caret" />
              }
            </span>
            <!-- An expression, not a literal space: Angular drops whitespace-only text. -->
            @if (!last) {
              <span>{{ ' ' }}</span>
            }
          }
        </div>
      }
    </div>

    <!-- Your caret: a zero-width box with the bar hanging off it, so it takes no space in the line.
         Lime while the panel has your keys, grey when it doesn't. -->
    <ng-template #caret>
      <span class="relative inline-block w-0 h-[46px] align-top">
        <span class="absolute -left-[1.5px] top-[8px] w-[3px] h-[30px] rounded-[2px]"
          [class]="focused() ? 'bg-q-lime' : 'bg-q-night-fg-3'"></span>
      </span>
    </ng-template>

    <p class="mt-auto font-mono text-[14px] text-fg-muted">
      @if (focused()) {
        tab · restart the line <span class="ml-[20px]">{{ note() }}</span>
      } @else {
        click here to warm up <span class="ml-[20px]">{{ note() }}</span>
      }
    </p>
  `,
  imports: [NgTemplateOutlet],
  host: {
    'data-register': 'quiet',
    tabindex: '0',
    'aria-label': 'Warm-up: type the words. Doesn’t count.',
    '(keydown)': 'onKey($event)',
    '(focus)': 'focused.set(true)',
    '(blur)': 'focused.set(false)',
    class:
      'min-h-0 overflow-hidden flex flex-col gap-[14px] px-[28px] py-[24px] cursor-text outline-none ' +
      'border-4 border-q-ink rounded-hero shadow-[10px_10px_0_var(--color-q-ink)]',
  },
})
export class WarmUp {
  // The footer's second half: what the room is waiting on, from your point of view.
  readonly note = input.required<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly focused = signal(false);

  // A fresh set of lines each time the lobby opens, and again each time you finish one.
  // Everyone sharing the same line needs a seed from the server (carried forward).
  private readonly lines = signal(makeLines(randomSeed()));
  private readonly state = signal(initialState(this.lines().flat()));
  // When your first key landed: WPM counts from there, not from when the lobby opened.
  private startedAt: number | null = null;
  protected readonly wpm = signal(0);

  // The engine's words, regrouped into the panel's lines, letter by letter.
  protected readonly view = computed(() => {
    const { words, wordIndex } = this.state();
    let i = 0;
    return this.lines().map((line) =>
      line.map(() => {
        const n = i++;
        const { target, typed } = words[n]!;
        const letters: Letter[] = [];
        // Overtyped letters run past the target, in red, like the race.
        for (let k = 0; k < Math.max(target.length, typed.length); k++) {
          const state = k >= typed.length ? 'todo' : typed[k] === target[k] ? 'ok' : 'bad';
          letters.push({ char: k < target.length ? target[k]! : typed[k]!, state });
        }
        return { letters, caretAt: n === wordIndex ? typed.length : null } satisfies WordView;
      }),
    );
  });

  constructor() {
    // Ready to type the moment the lobby opens. Read the focus back too: a page opened in a
    // background window gets focus without a focus event.
    afterNextRender(() => {
      this.host.focus();
      this.focused.set(document.activeElement === this.host);
    });
  }

  protected onKey(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; // leave shortcuts alone (⌘R, ⌘L…)
    if (e.key === 'Escape') return this.host.blur();
    if (e.key === 'Tab') {
      if (e.shiftKey) return; // Shift+Tab: let focus move back out
      e.preventDefault();
      return this.restart(this.lines());
    }

    const now = Date.now();
    this.startedAt ??= now;
    const stroke = toKeystroke(e.key, now - this.startedAt);
    if (!stroke) return;
    e.preventDefault(); // so Space doesn't scroll the page

    const next = applyKey(this.state(), stroke);
    // Finished every line: straight on to a fresh set.
    if (passageRuleset.shouldStop(next, 0)) return this.restart(makeLines(randomSeed()));
    this.state.set(next);
    // Under a second in, WPM swings wildly; wait for a real reading.
    const ms = now - this.startedAt;
    if (ms >= 1000) this.wpm.set(Math.round(stats(next, ms).netWPM));
  }

  // Back to the first letter, on these lines or new ones. The clock restarts with your next key.
  private restart(lines: string[][]) {
    this.lines.set(lines);
    this.state.set(initialState(lines.flat()));
    this.startedAt = null;
    this.wpm.set(0);
  }
}
