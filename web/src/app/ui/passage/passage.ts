import { NgTemplateOutlet } from '@angular/common';
import { afterRenderEffect, Component, computed, DestroyRef, effect, ElementRef, inject, input, viewChild } from '@angular/core';
import type { Word } from '@qlack/engine';
import { gsap } from 'gsap';
import { Avatar } from '../avatar/avatar';
import { Viewport } from '../../viewport';
import { PlayerColor, playerFill } from '../player-color';

// Someone else's position: which word, how many letters into it, and who they are.
export type OtherCaret = { wordIndex: number; charIndex: number; color: PlayerColor; avatar: string };

// One letter as drawn: right, wrong, or not typed yet.
type Letter = { char: string; state: 'ok' | 'bad' | 'todo' };
// others: the carets of other racers in this word, by letter position.
type WordView = { letters: Letter[]; wrong: boolean; caretAt: number | null; others: Map<number, OtherCaret[]> };

// The race word field, from design/system/components/src/race/Passage.jsx (Monkeytype-style).
// Roboto Mono 32px. Each word is its own wrapping box with a one-character gap (0.3em each side),
// on a 52px line pitch; exactly 3 lines show (3 × 52 = 156) and the rest is clipped. The 14px above
// is margin, not padding, so a line that has scrolled away can't peek in. 1152px wide = 60 characters.
// It draws the engine's state: typed letters q-night-fg, wrong ones q-error (extra letters too),
// untyped q-night-fg-4, a q-error underline on a word with a mistake, and your lime caret.
// Other racers' carets are thin 2px bars in their colour (70%) with a 16px keycap tag above (80%).
// Like Monkeytype, your line stays on line 1 or 2: reaching line 3 moves the field up a line.

// The line pitch: 40px word box + 6px margin above and below.
const LINE = 52;
@Component({
  selector: 'app-passage',
  template: `
    <!-- The words, all of them. The host clips this to 3 lines and it moves up as you go. -->
    <div #field class="relative flex flex-wrap content-start">
    @for (w of view(); track $index) {
      <span
        [attr.data-current]="w.caretAt !== null ? '' : null"
        class="my-[6px] mx-[0.3em] h-[40px] leading-[38px] border-b-2 whitespace-pre"
        [class]="w.wrong ? 'border-q-error' : 'border-transparent'"
      >
        @for (l of w.letters; track $index; let k = $index) {
          <ng-container *ngTemplateOutlet="markers; context: { $implicit: w, k }" />
          <span [class.text-q-night-fg]="l.state === 'ok'" [class.text-q-error]="l.state === 'bad'">{{ l.char }}</span>
        }
        <!-- After the last letter: the word is fully typed (or overtyped), next key is space. -->
        <ng-container *ngTemplateOutlet="markers; context: { $implicit: w, k: w.letters.length }" />
      </span>
    }
    </div>

    <!-- Everything that sits before letter k of word w: other racers' carets, then yours.
         Each is a zero-width box with the bar hanging off it, so carets take no space in the line. -->
    <ng-template #markers let-w let-k="k">
      @for (o of w.others.get(k) ?? []; track $index) {
        <span class="relative inline-block w-0 h-[38px] align-top">
          @if (blurred()) {
            <span class="absolute -left-px top-[5px] w-[2px] h-[32px] rounded-[1px] bg-q-night-fg-3"></span>
          } @else {
            <span [class]="otherBar" [attr.data-color]="o.color"></span>
            <app-avatar class="absolute -left-[8px] -top-[13px] opacity-80" [key]="o.avatar" [color]="o.color" [size]="16" />
          }
        </span>
      }
      @if (w.caretAt === k) {
        <span class="relative inline-block w-0 h-[38px] align-top">
          <span class="absolute -left-[1.5px] top-[3px] w-[3px] h-[36px] rounded-[2px]"
            [class]="blurred() ? 'bg-q-night-fg-3' : 'bg-accent'"></span>
        </span>
      }
    </ng-template>
  `,
  imports: [Avatar, NgTemplateOutlet],
  host: {
    class:
      'block w-passage max-w-full h-[156px] mt-[14px] overflow-hidden ' +
      'font-race text-[32px] text-q-night-fg-4',
  },
})
export class Passage {
  readonly words = input.required<Word[]>();
  // The word you're on (the engine's wordIndex).
  readonly current = input(0);
  // Everyone else's carets.
  readonly others = input<OtherCaret[]>([]);
  // Offline: the field fades and blurs, and every caret goes grey with no tags.
  readonly blurred = input(false);

  protected readonly otherBar = 'absolute -left-px top-[5px] w-[2px] h-[32px] rounded-[1px] opacity-70 ' + playerFill;

  private readonly viewport = inject(Viewport);
  private readonly field = viewChild.required<ElementRef<HTMLElement>>('field');
  // Holds the passage's tweens, so leaving the race stops them all at once.
  private readonly anims = gsap.context(() => {});

  constructor() {
    // Offline (README "Disconnected"): the field fades to 22% with a 1.5px blur over 200ms, and
    // comes back the same way. A fade isn't movement, so it plays under reduced motion too.
    // The first run only sets the state: a page that opens offline starts faded, with no fade.
    // Back online, clearProps removes the inline opacity and filter once the tween ends, so a
    // leftover blur(0px) can't soften the text.
    const host = inject(ElementRef<HTMLElement>).nativeElement;
    let first = true;
    effect(() => {
      const off = this.blurred();
      this.anims.add(() => {
        if (off) {
          const faded = { opacity: 0.22, filter: 'blur(1.5px)' };
          if (first) gsap.set(host, faded);
          else gsap.to(host, { ...faded, duration: 0.2, ease: 'power1.out', overwrite: true });
        } else if (!first) {
          gsap.to(host, {
            opacity: 1,
            filter: 'blur(0px)',
            duration: 0.2,
            ease: 'power1.out',
            overwrite: true,
            clearProps: 'opacity,filter',
          });
        }
      });
      first = false;
    });
    inject(DestroyRef).onDestroy(() => this.anims.revert());

    // After each render: which line is your word on? Keep it on line 1 or 2 by moving the
    // field up whole lines. Measured, not counted, because words wrap by their width
    // (offsetTop ignores transforms, so the slide itself never throws the count off).
    // The field glides up a line over 250ms, easing out. It runs after every key, so it only
    // starts a slide when the target line changes; otherwise a slide would restart on each key.
    // The first move (a page that opens mid-race, after a refresh) and reduced motion jump.
    let lastY: number | null = null;
    afterRenderEffect(() => {
      this.view(); // re-run whenever the words or your position change
      this.viewport.width(); // and when the window's width does, as the words wrap differently
      const field = this.field().nativeElement;
      const word = field.querySelector<HTMLElement>('[data-current]');
      if (!word) return;
      const line = Math.round((word.offsetTop - 6) / LINE); // 0 = first line of the passage
      const y = -Math.max(0, line - 1) * LINE;
      if (y === lastY) return;
      const jump = lastY === null || matchMedia('(prefers-reduced-motion: reduce)').matches;
      lastY = y;
      this.anims.add(() => {
        if (jump) gsap.set(field, { y, overwrite: true });
        else gsap.to(field, { y, duration: 0.25, ease: 'power2.out', overwrite: true });
      });
    });
  }

  protected readonly view = computed<WordView[]>(() => {
    // Group the other carets by word, then by letter, so each word only looks up its own.
    const byWord = new Map<number, Map<number, OtherCaret[]>>();
    for (const o of this.others()) {
      const word = byWord.get(o.wordIndex) ?? new Map<number, OtherCaret[]>();
      // Someone who overtyped a word is further in than it has letters on your screen
      // (you only see their position, not their extra letters): show them at its end.
      const target = this.words()[o.wordIndex];
      const at = Math.min(o.charIndex, Math.max(target?.target.length ?? 0, target?.typed.length ?? 0));
      word.set(at, [...(word.get(at) ?? []), o]);
      byWord.set(o.wordIndex, word);
    }
    return this.words().map((w, i) => {
      // As many letters as the longer of target and typed: overtyped letters show what you typed.
      const length = Math.max(w.target.length, w.typed.length);
      const letters: Letter[] = Array.from({ length }, (_, k) => ({
        char: w.target[k] ?? w.typed[k]!,
        state: k >= w.typed.length ? 'todo' : w.typed[k] === w.target[k] ? 'ok' : 'bad',
      }));
      const hasBad = letters.some((l) => l.state === 'bad');
      return {
        letters,
        // Past words: wrong unless typed exactly. The current word: wrong once it has a mistake.
        wrong: i < this.current() ? w.typed !== w.target : i === this.current() && hasBad,
        caretAt: i === this.current() ? w.typed.length : null,
        others: byWord.get(i) ?? new Map(),
      };
    });
  });
}
