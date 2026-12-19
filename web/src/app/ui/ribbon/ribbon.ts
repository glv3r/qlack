import { Component, DestroyRef, ElementRef, afterRenderEffect, computed, effect, inject, input, signal } from '@angular/core';
import { gsap } from 'gsap';
import { Viewport } from '../../viewport';
import { Avatar } from '../avatar/avatar';
import type { PlayerColor } from '../player-color';

// The sentence the racers will type. Words come off the end until it fits the ribbon.
const SENTENCE =
  'the ferry leaves at nine and the gulls never wait for anyone, so pack light, grab a coffee and run for the pier';

// DM Mono at 18px. Every letter in a mono font has the same width, so the text's length is simple maths.
const LETTER = 10.8;

// Who races, and where each one is over time: [seconds, how far through the sentence, 0 to 1].
// Between two entries they move at a steady speed. Jules leads early, then Priya overtakes and wins.
interface Racer {
  name: string;
  avatar: string;
  color: PlayerColor;
  paint: string; // written out in full so Tailwind can find it
  moves: [time: number, progress: number][];
}
const RACERS: Racer[] = [
  {
    name: 'priya',
    avatar: 'caps',
    color: 'pink',
    paint: 'stroke-q-pink',
    moves: [[0.6, 0], [2, 0.2], [3.6, 0.48], [4.6, 0.7], [6.2, 1]],
  },
  {
    name: 'jules',
    avatar: 'tab',
    color: 'sky',
    paint: 'stroke-q-sky',
    moves: [[0.6, 0], [1.6, 0.2], [3, 0.45], [3.6, 0.52], [5, 0.7], [7.2, 0.9]],
  },
  {
    name: 'nadia',
    avatar: 'enter',
    color: 'lime',
    paint: 'stroke-q-lime',
    moves: [[0.6, 0], [2.6, 0.3], [5, 0.6], [7.2, 0.84]],
  },
  {
    name: 'otto',
    avatar: 'bksp',
    color: 'lilac',
    paint: 'stroke-q-lilac',
    moves: [[0.6, 0], [2.4, 0.3], [2.5, 0.31], [3.1, 0.315], [5, 0.48], [7.2, 0.7]],
  },
];

const LOOP_SECONDS = 8; // one whole round, with a short rest at the end
const RACE_SECONDS = 7.2; // the last move
const FADE = { from: 7.3, seconds: 0.5 }; // everyone leaves, so the jump back to 0 can't be seen
const WOBBLE = { from: 2.4, seconds: 0.8 }; // Otto trips over a letter
const STAMP = { from: 6.25, seconds: 0.22 }; // just after Priya finishes
const STILL_AT = 6.8; // the moment shown when motion is reduced

// How far a racer has got at a moment in the race, 0 to 1.
function progressAt(moves: Racer['moves'], time: number): number {
  const next = moves.findIndex(([t]) => t > time);
  if (next === 0) return moves[0][1]; // not started
  if (next === -1) return moves[moves.length - 1][1]; // done moving
  const [t0, p0] = moves[next - 1];
  const [t1, p1] = moves[next];
  return p0 + ((p1 - p0) * (time - t0)) / (t1 - t0);
}

// Eases 0 → 1: slow, fast, slow. Anything outside stays at 0 or 1.
function smooth(u: number): number {
  const x = gsap.utils.clamp(0, 1, u);
  return x * x * (3 - 2 * x);
}

// The racing ribbon along the bottom of the landing page, from the design's "01 Landing" frames.
// It waves in from the left edge, then climbs and tucks under the Create room card.
// A grey sentence runs along it to a checkered finish line, and four racers type their way there,
// each painting the ribbon behind them. Decoration only: nothing here is a real race.
@Component({
  selector: 'app-ribbon',
  imports: [Avatar],
  template: `
    @if (path(); as d) {
      <!-- One path drawn three times: the hard shadow, the ink edge, then the ribbon on top.
           The edge is 8px wider than the ribbon, so 4px of it shows on each side. -->
      <svg class="absolute inset-0 size-full overflow-visible" fill="none" stroke-linecap="square">
        <path [attr.d]="d" class="stroke-line" stroke-width="50" transform="translate(6 7)" />
        <path [attr.d]="d" class="stroke-line" stroke-width="50" />
        <path id="ribbon-path" [attr.d]="d" class="stroke-surface" stroke-width="42" />

        @if (track(); as t) {
          <!-- The paint: the same curve again, once per racer, with a dash covering only their stretch. -->
          @for (r of racers(); track r.name) {
            <path [attr.d]="d" [class]="r.paint" [style.opacity]="r.opacity" stroke-width="42" stroke-linecap="butt"
              [attr.stroke-dasharray]="r.dash" />
          }

          <!-- textPath lays the letters along the curve. dy drops them 6px, so their middle sits on the line.
               Letters the leader has passed are ink, the rest grey. Otto's typo is red, with a thin paper
               outline so it shows up on any paint. No spaces between the tspans: they would be drawn. -->
          <text class="font-mono text-[18px] font-medium whitespace-pre" dy="6">
            <textPath href="#ribbon-path" [attr.startOffset]="t.start"
              ><tspan class="fill-fg">{{ letters().before }}</tspan
              ><tspan class="fill-q-typo stroke-surface" stroke-width="4" paint-order="stroke">{{ letters().typo }}</tspan
              ><tspan class="fill-fg">{{ letters().after }}</tspan
              ><tspan class="fill-line-dashed">{{ letters().untyped }}</tspan></textPath
            >
          </text>

          <!-- The finish line: a strip of 4px squares, turned to cross the ribbon squarely. -->
          <defs>
            <pattern id="ribbon-checks" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" class="fill-surface" />
              <rect width="4" height="4" class="fill-line" />
              <rect x="4" y="4" width="4" height="4" class="fill-line" />
            </pattern>
          </defs>
          <rect
            x="-6"
            y="-21"
            width="12"
            height="42"
            fill="url(#ribbon-checks)"
            class="stroke-line"
            stroke-width="2"
            [attr.transform]="t.finish"
          />
        }
      </svg>

      @for (r of racers(); track r.name) {
        <div
          class="absolute left-0 top-0 will-change-transform"
          [style.transform]="r.transform"
          [style.opacity]="r.opacity"
          [style.z-index]="r.z"
        >
          <app-avatar class="block!" [key]="r.avatar" [color]="r.color" [size]="44" />
        </div>
      }

      <!-- The winner's stamp: slams down from nearly twice its size. Above every key. -->
      @if (stamp(); as st) {
        <div
          class="absolute left-0 top-0 z-10 origin-[20%_80%] px-[10px] py-[3px] bg-fg text-page border-3 border-line
                 rounded-[8px] text-[22px] font-bold tracking-[-0.02em] whitespace-nowrap
                 shadow-[3px_3px_0_var(--surface),3px_3px_0_3px_var(--line)]"
          [style.transform]="st.transform"
          [style.opacity]="st.opacity"
        >
          1st
        </div>
      }
    }
  `,
  host: {
    'aria-hidden': 'true', // decoration
    // The band: pinned to the bottom of the page, and clicks go through it.
    // isolate: the keys' z-index only counts in here, so they still pass under the card.
    class: 'isolate absolute inset-x-0 bottom-0 h-[clamp(300px,37.8dvh,420px)] pointer-events-none',
  },
})
export class Ribbon {
  // The Create room card, which the ribbon ends under.
  readonly card = input.required<HTMLElement>();

  private readonly band: HTMLElement = inject(ElementRef).nativeElement;
  private readonly viewport = inject(Viewport);

  // What the path is drawn from: the band's height, and where the card sits inside the band.
  private readonly box = signal<{ height: number; cardLeft: number; cardBottom: number } | null>(null);

  // Seconds into this round.
  private readonly time = signal(0);
  // 1 during the race, then down to 0 as everyone fades out.
  private readonly fade = computed(() => 1 - smooth((this.time() - FADE.from) / FADE.seconds));

  constructor() {
    // Measure after the page is laid out, and again when the window changes size or the card grows
    // (a long error message makes it taller).
    afterRenderEffect((onCleanup) => {
      this.viewport.width();
      this.viewport.height();
      this.measure();
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(this.card());
      onCleanup(() => observer.disconnect());
    });

    // The race itself: GSAP counts the seconds, and everything on the ribbon is worked out from them.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.time.set(STILL_AT);
      return;
    }
    const clock = { time: 0 };
    const race = gsap.to(clock, {
      time: LOOP_SECONDS,
      duration: LOOP_SECONDS,
      ease: 'none',
      repeat: -1, // forever
      onUpdate: () => this.time.set(clock.time),
    });
    inject(DestroyRef).onDestroy(() => race.kill());
    // No point racing behind the too-small screen, least of all on a phone's battery.
    effect(() => void race.paused(this.viewport.tooSmall()));
  }

  private measure() {
    const band = this.band.getBoundingClientRect();
    const card = this.card().getBoundingClientRect();
    this.box.set({
      height: band.height,
      cardLeft: card.left - band.left,
      cardBottom: card.bottom - band.top + 10, // 10: the card's shadow
    });
  }

  // The curve was drawn for 1440 × 900: the band 340px tall, the card's left edge at x 848.
  // For other sizes, x stretches to reach the card and y stretches with the band.
  protected readonly path = computed(() => {
    const box = this.box();
    if (!box) return null;

    const scaleX = box.cardLeft / 848;
    const scaleY = box.height / 340;
    // The last point always lands 122px above the bottom of the card, so the end stays hidden under it.
    // "lift" is how far it must move to get there. Points nearer the right take more of it.
    const lift = box.cardBottom - 122 - 10 * scaleY;
    const at = (x: number, y: number) => {
      const along = (x + 40) / 970; // 0 at the start of the curve (x -40), 1 at the end (x 930)
      return `${(x * scaleX).toFixed(1)} ${(y * scaleY + along * lift).toFixed(1)}`;
    };

    // M is the start. Each C bends towards two pull points, then arrives at the third.
    return [
      `M ${at(-40, 190)}`,
      `C ${at(140, 280)}, ${at(290, 110)}, ${at(460, 160)}`,
      `C ${at(630, 210)}, ${at(700, 290)}, ${at(800, 240)}`,
      `C ${at(900, 190)}, ${at(900, 90)}, ${at(930, 10)}`,
    ].join(' ');
  });

  // Where things go along the ribbon. Distances are in px along the curve, from its left end.
  protected readonly track = computed(() => {
    const box = this.box();
    const d = this.path();
    if (!box || !d) return null;

    // A path that's never shown, just to ask the browser how long the curve is and where its points are.
    const curve = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    curve.setAttribute('d', d);
    const length = curve.getTotalLength();

    // The finish: walk the second half until the ribbon is about to go under the card.
    let finish = length / 2;
    for (; finish < length; finish += 2) {
      const p = curve.getPointAtLength(finish);
      if (p.x > box.cardLeft - 120 && p.y < box.cardBottom + 26) break;
    }

    // The sentence ends 12px before the finish. Drop words from its end until the first letter
    // is on the screen, at least 16px in.
    const words = SENTENCE.split(' ');
    const startFor = (text: string) => finish - 12 - text.length * LETTER;
    while (words.length > 1 && curve.getPointAtLength(startFor(words.join(' '))).x < 16) words.pop();
    const text = words.join(' ');
    const start = startFor(text);

    // The ribbon's direction at the finish: the angle between two points 1px apart.
    const a = curve.getPointAtLength(finish);
    const b = curve.getPointAtLength(finish + 1);
    const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;

    // Otto's typo is 30% of the way in, moved along if that lands on a space or a comma.
    let typo = Math.floor(0.3 * text.length);
    while (!/[a-z]/.test(text[typo])) typo++;

    return { curve, length, text, start, typo, cardLeft: box.cardLeft, finish: `translate(${a.x} ${a.y}) rotate(${angle})` };
  });

  // Each racer right now: where their key sits, and which stretch of ribbon is theirs.
  protected readonly racers = computed(() => {
    const track = this.track();
    if (!track) return [];
    const { curve, length, text, start } = track;
    const time = this.time();
    const fade = this.fade();

    // at: their distance along the curve, in px.
    const now = RACERS.map((racer) => ({
      ...racer,
      at: start + progressAt(racer.moves, time) * text.length * LETTER,
    }));
    const ranked = [...now].sort((a, b) => b.at - a.at); // leader first

    return now.map((racer, i) => {
      const rank = ranked.indexOf(racer);
      // Their paint runs from the racer behind them up to their own key. Last place paints from the start.
      const from = ranked[rank + 1]?.at ?? 0;
      const point = curve.getPointAtLength(racer.at);

      // A small bounce while they're moving, each out of step with the others.
      const lastMove = racer.moves.find(([, p]) => p === 1)?.[0] ?? RACE_SECONDS;
      const moving = time > racer.moves[0][0] && time < lastMove;
      const bounce = moving ? Math.sin(time * 14 + i * 2) * 1.6 : 0;

      // Otto rocks side to side, up to 16°, dying down as the wobble ends.
      const w = (time - WOBBLE.from) / WOBBLE.seconds; // 0 to 1 during the wobble
      const wobbling = racer.name === 'otto' && w > 0 && w < 1;
      const tilt = wobbling ? Math.sin(w * 30) * 16 * (1 - w) : 0;

      // They pop in one after another at the start, and shrink a little as they fade at the end.
      const popIn = smooth((time - 0.05 - i * 0.1) / 0.35);
      const scale = popIn * (0.7 + 0.3 * fade);

      return {
        ...racer,
        opacity: Math.min(popIn, fade),
        // Dashes go on, off, on, off: nothing, skip to "from", paint up to the key, then skip the rest.
        dash: `0 ${from} ${racer.at - from} ${length}`,
        // The key is 44px, so this centres it on the curve (a touch high, for its bottom edge).
        transform: `translate(${point.x - 22}px, ${point.y - 24 + bounce}px) rotate(${tilt}deg) scale(${scale})`,
        // Whoever is ahead sits on top, except that Otto's wobble is never hidden: the others pass him during it.
        z: wobbling ? ranked.length + 1 : ranked.length - rank,
      };
    });
  });

  // The sentence cut where its colour changes: ink, the red typo once Otto has passed it, ink, then grey.
  protected readonly letters = computed(() => {
    const track = this.track();
    if (!track) return { before: '', typo: '', after: '', untyped: '' };
    const { text, typo } = track;
    // Halfway through the fade, the whole sentence goes back to grey.
    if (this.fade() < 0.5) return { before: '', typo: '', after: '', untyped: text };

    // How many letters each racer has passed.
    const passed = RACERS.map((r) => progressAt(r.moves, this.time()) * text.length);
    const typed = Math.round(Math.max(...passed));
    const otto = passed[RACERS.findIndex((r) => r.name === 'otto')];

    const untyped = text.slice(typed);
    if (otto < typo + 0.6) return { before: text.slice(0, typed), typo: '', after: '', untyped };
    return { before: text.slice(0, typo), typo: text[typo], after: text.slice(typo + 1, typed), untyped };
  });

  // The "1st" stamp, once Priya is in. null before that.
  protected readonly stamp = computed(() => {
    const track = this.track();
    const u = (this.time() - STAMP.from) / STAMP.seconds; // 0 to 1 as it lands
    if (!track || u <= 0) return null;

    // Left of where the sentence ends, and always clear of the card.
    const end = track.curve.getPointAtLength(track.start + track.text.length * LETTER);
    const x = Math.min(end.x - 100, track.cardLeft - 76);
    return {
      transform: `translate(${x}px, ${end.y - 64}px) rotate(-10deg) scale(${1.9 - 0.9 * smooth(u)})`,
      opacity: Math.min(1, u * 1.5, this.fade()),
    };
  });
}
