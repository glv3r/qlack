import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, input, output, signal, viewChildren } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ResultRow as Row, Room } from '../net/room';
import { ResultRow } from '../ui/result-row/result-row';
import { Wordmark } from '../ui/wordmark/wordmark';

// A server row plus what the cards need: accuracy as a percentage, and whether it's you.
export type ResultView = Row & { acc: number; you: boolean };

// The reveal's beats, in ms, from Results.jsx.
const FLIP_GAP = 800; // before each row
const FIRST_GAP = 1600; // before 1st: a beat of silence
const SETTLE_GAP = 1200; // after 1st, before the settled page

// Reduced motion: no turn, the row just changes.
// Space is ignored this long after the reveal opens: racers are often still typing when the race
// ends, and a last space shouldn't skip the whole thing.
const SKIP_AFTER = 1000;
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

gsap.registerPlugin(ScrollToPlugin);

// The dark half of /results: every row starts face down, then they turn over from last place
// up to 1st. Emits done when it's time for the settled page.
// The order is the server's ranking, so every screen reveals the same way.
@Component({
  selector: 'app-reveal',
  imports: [ResultRow, Wordmark],
  template: `
    <!-- Not app-header: that's the loud bar. This one is dimmed, so the rows have the stage. -->
    <header class="h-[110px] px-page-gutter pt-[40px] flex items-start justify-between">
      <app-wordmark tone="night" />
      <span class="font-mono text-[14px] text-q-night-fg-5">{{ room.code() }} · race over</span>
    </header>

    <main class="flex-1 flex flex-col items-center pb-[44px]">
      <h1 class="text-[120px] font-bold leading-none tracking-[-0.045em] text-q-paper">Who’s who?</h1>
      <p class="mt-[12px] font-mono text-[17px] text-fg-muted">flipping from last place up</p>

      <div class="mt-[64px] w-[1000px] flex flex-col gap-[22px]">
        @for (r of rows(); track r.id; let i = $index) {
          <app-result-row
            size="lg"
            [hidden]="i < count() - flipped()"
            [rank]="r.rank"
            [name]="r.name"
            [avatar]="r.avatar"
            [color]="r.color"
            [wpm]="r.wpm"
            [acc]="r.acc"
            [dnf]="r.dnf"
            [you]="r.you"
          />
        }
      </div>
    </main>

    <footer class="pb-[44px] text-center font-mono text-[14px] text-q-night-fg-4">space · skip the drama</footer>
  `,
  // Quiet register: remaps the roles to night and paints the page. A column, so the footer sits
  // at the bottom of the screen, or below the rows when they're taller than it.
  host: {
    'data-register': 'quiet',
    class: 'flex flex-col min-h-dvh',
    '(document:keydown)': 'onKey($event)',
  },
})
export class Reveal {
  protected readonly room = inject(Room);

  // Ranked, 1st first.
  readonly rows = input.required<ResultView[]>();
  readonly done = output<void>();

  protected readonly count = computed(() => this.rows().length);
  // How many rows are face up, counted from the bottom.
  protected readonly flipped = signal(0);

  // The rows on the page, top (1st) to bottom, for GSAP to turn.
  private readonly rowEls = viewChildren(ResultRow, { read: ElementRef });
  // Holds every tween this page starts, so leaving the page stops them all at once.
  private readonly anims = gsap.context(() => {});

  constructor() {
    // One timer per beat. Each flip changes flipped, which runs this again for the next beat.
    // It reads count, not rows, so the server resending results doesn't restart a beat.
    effect((onCleanup) => {
      const left = this.count() - this.flipped();
      const gap = left <= 0 ? SETTLE_GAP : left === 1 ? FIRST_GAP : FLIP_GAP;
      const id = setTimeout(() => {
        if (left <= 0) this.finish();
        else {
          this.flipped.update((n) => n + 1);
          this.flip(this.count() - this.flipped()); // the row that just turned face up
        }
      }, gap);
      onCleanup(() => clearTimeout(id));
    });

    // A full room is taller than the screen, and the flips start from last place: open at the
    // bottom, so the first rows to turn are on screen.
    afterNextRender(() => window.scrollTo(0, document.documentElement.scrollHeight));

    inject(DestroyRef).onDestroy(() => {
      this.anims.revert();
      gsap.killTweensOf(window);
    });
  }

  private readonly openedAt = performance.now();

  // Space: straight to the settled results.
  protected onKey(e: KeyboardEvent) {
    if (e.key !== ' ' || e.repeat) return;
    e.preventDefault(); // or the page scrolls
    if (performance.now() - this.openedAt < SKIP_AFTER) return;
    this.finish();
  }

  // Hand over to the settled page, which starts at the top. Stop any glide first, or it would
  // carry on scrolling the next page.
  private finish() {
    gsap.killTweensOf(window);
    window.scrollTo(0, 0);
    this.done.emit();
  }

  // Glide so the row that's turning sits in the middle of the screen. The browser stops short at
  // the top and bottom, so 1st ends with the page at the top. Not in anims: reverting a scroll
  // tween would scroll back to where it began. autoKill: a racer scrolling by hand takes over.
  private follow(el: HTMLElement) {
    gsap.to(window, {
      scrollTo: { y: el, offsetY: (innerHeight - el.offsetHeight) / 2, autoKill: true },
      duration: reducedMotion() ? 0 : 0.5,
      ease: 'power2.inOut',
    });
  }

  // The flip, named but not defined in Results.jsx (flip 420ms ease-out, perspective 900).
  // The row turns on its middle, like a sign flipping: from edge-on (90°) to flat.
  // fromTo sets the start at once, so the row never shows flat for a frame before turning.
  private flip(i: number) {
    const el = this.rowEls()[i]?.nativeElement;
    if (!el) return;
    this.follow(el);
    if (reducedMotion()) return;
    this.anims.add(() =>
      gsap.fromTo(
        el,
        { rotationX: 90, transformPerspective: 900 },
        { rotationX: 0, duration: 0.42, ease: 'power1.out' }, // power1.out ≈ CSS ease-out
      ),
    );
  }
}
