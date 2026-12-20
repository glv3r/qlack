import { Component, DestroyRef, ElementRef, inject } from '@angular/core';
import { gsap } from 'gsap';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';
import { PlayerColor } from '../player-color';

gsap.registerPlugin(Physics2DPlugin);

// Keycap confetti, from the design's "06c Results — winner's view" (its makeC script).
// Tiny keycaps in the player palette (or only the tied winners' colours), some printed with their names, burst from a point
// (the winner's card), shot up from both bottom corners and rained from the top. Gone in about 4s.
// They're solid little blocks, so they fall like it: GSAP's Physics2D keeps them speeding up all the way down.
// Only the winner's screen fires it. With reduced motion it never fires: the card's stamp says it instead.

// The pieces: ink outline, a hard drop shadow, mono letters. Size, radius and font size are per piece.
const PIECE =
  'absolute left-0 top-0 box-border flex items-center justify-center will-change-transform ' +
  'border-[2.5px] border-q-ink shadow-[0_3px_0_var(--color-q-ink)] font-mono font-medium leading-none text-q-ink';
// Every player colour, each written out in full so Tailwind can find it.
const FILLS: Record<PlayerColor, string> = {
  lime: 'bg-q-lime',
  pink: 'bg-q-pink',
  sky: 'bg-q-sky',
  lilac: 'bg-q-lilac',
  orange: 'bg-q-orange',
  mint: 'bg-q-mint',
  sun: 'bg-q-sun',
  magenta: 'bg-q-magenta',
};
const ALL = Object.keys(FILLS) as PlayerColor[];

// The design's 160 (a quarter burst, half cannons, a quarter rain), then extra rain on top.
const MIXED = 160;
const COUNT = 500;

// The same "random" every time, as in the design: a hash of the piece number i and a slot n.
const rnd = (i: number, n: number) => {
  const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

@Component({
  selector: 'app-confetti',
  template: '',
  // Over everything, but clicks go straight through it.
  host: { class: 'fixed inset-0 z-50 pointer-events-none overflow-hidden', 'aria-hidden': 'true' },
})
export class Confetti {
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  // Stops the current burst and clears its pieces.
  private stop?: () => void;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop?.());
  }

  // Burst from (x, y), in viewport px, with the winner's name printed on every third piece.
  // colors: which player colours to mix, in equal parts. All eight unless told otherwise.
  fire(x: number, y: number, name: string, colors: PlayerColor[] = ALL) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.stop?.();

    const W = innerWidth;
    const H = innerHeight;
    const letters = name.replace(/\s/g, '').toUpperCase() || 'Q';
    const all = gsap.timeline({ onComplete: () => this.stop?.() });

    // Make every key, put them all on the page, then have GSAP measure them all (it remembers the answers).
    // Measuring and moving them one by one would make the browser redo its layout 500 times.
    const keys = Array.from({ length: COUNT }, (_, i) => {
      const size = 16 + Math.round(rnd(i, 1) * 14);
      const el = document.createElement('div');
      el.className = `${PIECE} ${FILLS[colors[Math.floor(rnd(i, 9) * colors.length)]]}`;
      el.style.width = el.style.height = `${size}px`;
      el.style.borderRadius = `${Math.round(size * 0.22)}px`;
      el.style.fontSize = `${Math.round(size * 0.5)}px`;
      if (i % 3 === 0) el.textContent = letters[Math.floor(i / 3) % letters.length];
      return { el, size };
    });
    this.host.append(...keys.map((key) => key.el));
    keys.forEach((key) => gsap.getProperty(key.el, 'x'));

    keys.forEach(({ el, size }, i) => {
      // Bigger keys look closer, so they fall faster: 750 to 1150 px/s².
      const gravity = 750 + ((size - 16) / 14) * 400;

      // Where it starts, how fast it's launched (px/s; up is negative), and when (seconds).
      let from: { x: number; y: number };
      let vx: number;
      let vy: number;
      let delay = 0;
      const kind = i < MIXED ? i % 4 : 3; // past the design's mix, every piece is rain
      if (kind === 0) {
        // Burst: up and out from the card.
        const angle = -Math.PI / 2 + (rnd(i, 2) - 0.5) * 2.3;
        const speed = 450 + rnd(i, 3) * 520;
        from = { x, y };
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
      } else if (kind === 3) {
        // Rain: dropped from above the top edge, over a couple of seconds.
        from = { x: rnd(i, 2) * W, y: -30 - rnd(i, 3) * 160 };
        vx = (rnd(i, 4) - 0.5) * 120;
        vy = 0;
        delay = 0.1 + rnd(i, 8) * 2;
      } else {
        // Cannons: fired up and inwards from the bottom corners. Choose how high each key goes
        // (55% to 105% of the screen), then the speed that gets it there.
        const left = kind === 1;
        from = { x: left ? -10 : W + 10, y: H + 10 };
        vy = -Math.sqrt(2 * gravity * H * (0.55 + rnd(i, 3) * 0.5));
        // Up and back down takes 2·vy/gravity. In that time it crosses 5% to 65% of the screen.
        const across = W * (0.05 + rnd(i, 2) * 0.6);
        vx = ((left ? 1 : -1) * across * gravity) / (2 * -vy);
        delay = rnd(i, 4) * 0.15;
      }

      // How long until it's off the bottom of the screen. It leaves by falling out, so nothing has to fade.
      const drop = H + 50 - from.y;
      const duration = (-vy + Math.sqrt(vy * vy + 2 * gravity * drop)) / gravity;

      const turned = rnd(i, 5) * 360; // start angle
      const spin = (rnd(i, 6) - 0.5) * 720; // degrees a second

      gsap.set(el, { ...from, rotation: turned });
      all.to(
        el,
        {
          duration,
          ease: 'none', // for the spin; Physics2D ignores eases
          rotation: turned + spin * duration,
          // Give it a speed, a direction and gravity, and it works out the path.
          physics2D: { velocity: Math.hypot(vx, vy), angle: (Math.atan2(vy, vx) * 180) / Math.PI, gravity },
        },
        delay,
      );
      // The burst starts in plain sight, so its keys grow out of the card.
      if (kind === 0) all.from(el, { scale: 0, duration: 0.15 }, 0);
    });

    this.stop = () => {
      all.kill();
      this.host.replaceChildren();
      this.stop = undefined;
    };
  }
}
