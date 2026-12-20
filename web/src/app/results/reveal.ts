import { afterNextRender, Component, computed, DestroyRef, effect, ElementRef, inject, input, output, signal, untracked, viewChildren } from '@angular/core';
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

// Space is ignored this long after the reveal opens: racers are often still typing when the race
// ends, and a last space shouldn't skip the whole thing.
const SKIP_AFTER = 1000;
const COUNTS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
// Reduced motion: no turn, the row just changes.
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

gsap.registerPlugin(ScrollToPlugin);

// The dark half of /results: every row starts face down, then they turn over from last place
// up to 1st. Racers who tied share a place, so they turn over together. Emits done when it's time
// for the settled page.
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

    <main class="flex-1 flex flex-col items-center pb-[12px]">
      <h1 class="text-[120px] font-bold leading-none tracking-[-0.045em] text-q-paper">Who’s who?</h1>
      <p class="mt-[12px] font-mono text-[17px] text-fg-muted">
        @if (level() > 1) {
          {{ counts[level()] }} racers on {{ topWpm() }} wpm, so accuracy decides
        } @else {
          flipping from last place up
        }
      </p>

      <div class="relative mt-[51px] w-[1000px] flex flex-col gap-[22px]">
        <!-- Level on WPM at the top: there from the start, since every WPM is, so the room sees it coming.
             From the middle of the first row (100px tall) down to the middle of the last, 122px a row. -->
        @if (level() > 1) {
          <div
            class="absolute -left-[38px] top-[50px] w-[16px] border-4 border-r-0 border-line rounded-l-[8px]"
            [style.height.px]="(level() - 1) * 122"
          >
            <span
              class="absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 px-[7px] py-[3px] rounded-[5px] bg-fg text-page font-mono text-[13px] font-medium whitespace-nowrap"
              >{{ level() === 2 ? topWpm() + ' = ' + topWpm() : topWpm() + ' × ' + level() }}</span
            >
          </div>
        }
        @for (r of rows(); track r.id; let i = $index) {
          <app-result-row
            size="lg"
            [hidden]="i < count() - flipped()"
            [undecided]="level() > 1 && i < level()"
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
    // --z is the page's zoom (FitScale, set by /results), so this is exactly one screen.
    class: 'flex flex-col min-h-[calc(100dvh/var(--z))]',
    '(document:keydown)': 'onKey($event)',
  },
})
export class Reveal {
  protected readonly room = inject(Room);

  // Ranked, 1st first.
  readonly rows = input.required<ResultView[]>();
  readonly done = output<void>();

  protected readonly count = computed(() => this.rows().length);
  // How many racers share the top WPM. They may still be split by accuracy, so this isn't always a tie.
  protected readonly level = computed(() => {
    const [first, ...others] = this.rows();
    return first ? 1 + others.filter((r) => r.wpm === first.wpm && r.dnf === first.dnf).length : 0;
  });
  protected readonly topWpm = computed(() => Math.round(this.rows()[0]?.wpm ?? 0));
  protected readonly counts = COUNTS;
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
      // The next place up, and everyone who shares it: rows first to left - 1.
      const rows = untracked(this.rows);
      const rank = rows[left - 1]?.rank;
      const first = rows.findIndex((r) => r.rank === rank);
      const gap = left <= 0 ? SETTLE_GAP : first === 0 ? FIRST_GAP : FLIP_GAP;
      const id = setTimeout(() => {
        if (left <= 0) this.finish();
        else {
          this.flipped.update((n) => n + left - first);
          this.flip(first, left); // the rows that just turned face up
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

  // Glide so the rows that are turning sit in the middle of the screen, or as near as the page goes:
  // 1st ends with the page at the top. Not in anims: reverting a scroll
  // tween would scroll back to where it began. autoKill: a racer scrolling by hand takes over.
  private follow(els: HTMLElement[]) {
    const top = els[0].getBoundingClientRect().top;
    const bottom = els[els.length - 1].getBoundingClientRect().bottom;
    const y = scrollY + (top + bottom - innerHeight) / 2;
    const end = document.documentElement.scrollHeight - innerHeight;
    gsap.to(window, {
      scrollTo: { y: Math.max(0, Math.min(y, end)), autoKill: true },
      duration: reducedMotion() ? 0 : 0.5,
      ease: 'power2.inOut',
    });
  }

  // The flip, named but not defined in Results.jsx (flip 420ms ease-out, perspective 900).
  // Rows from to to - 1: one, or everyone who tied for that place, at the same moment.
  // Each turns on its middle, like a sign flipping: from edge-on (90°) to flat.
  // fromTo sets the start at once, so the row never shows flat for a frame before turning.
  private flip(from: number, to: number) {
    const els: HTMLElement[] = this.rowEls().slice(from, to).map((row) => row.nativeElement);
    if (!els.length) return;
    this.follow(els);
    if (reducedMotion()) return;
    this.anims.add(() =>
      gsap.fromTo(
        els,
        { rotationX: 90, transformPerspective: 900 },
        { rotationX: 0, duration: 0.42, ease: 'power1.out' }, // power1.out ≈ CSS ease-out
      ),
    );
  }
}
