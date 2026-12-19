import { Component, DestroyRef, ElementRef, inject } from '@angular/core';
import { gsap } from 'gsap';

// Keycap confetti, from the design's "06c Results — winner's view" (its makeC script).
// Tiny keycaps in the player palette, some printed with the winner's name, burst from a point
// (the winner's card), shot up from both bottom corners and rained from the top. Gone in about 5s.
// Only the winner's screen fires it. With reduced motion it never fires: the card's stamp says it instead.

// The pieces: ink outline, a hard drop shadow, mono letters. Size, radius and font size are per piece.
const PIECE =
  'absolute left-0 top-0 box-border flex items-center justify-center opacity-0 will-change-transform ' +
  'border-[2.5px] border-q-ink shadow-[0_3px_0_var(--color-q-ink)] font-mono font-medium leading-none text-q-ink';
// Every player colour, each written out in full so Tailwind can find it.
const FILLS = ['bg-q-lime', 'bg-q-pink', 'bg-q-sky', 'bg-q-lilac', 'bg-q-orange', 'bg-q-mint', 'bg-q-sun', 'bg-q-magenta'];

// The design's 160 (a quarter burst, half cannons, a quarter rain), then extra rain on top.
const MIXED = 160;
const COUNT = 500;
const GRAVITY = 900; // px/s²
const LIFE = 5; // seconds each piece is on screen; it fades over the last one

// The same "random" every time, as in the design: a hash of the piece number i and a slot n.
const rnd = (i: number, n: number) => {
  const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

type Piece = {
  el: HTMLElement;
  x0: number; y0: number; // start
  vx: number; vy: number; // launch speed, px/s
  ox: number; // extra sideways spread in the first quarter second (burst pieces only)
  k: number; // air drag: higher slows the launch sooner
  delay: number; // seconds before it appears
  r0: number; vr: number; // start angle, spin in deg/s
  wob: number; // phase of the side-to-side wobble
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
  fire(x: number, y: number, name: string) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.stop?.();

    const W = innerWidth;
    const H = innerHeight;
    const letters = name.replace(/\s/g, '').toUpperCase() || 'Q';
    const pieces: Piece[] = [];

    for (let i = 0; i < COUNT; i++) {
      const el = document.createElement('div');
      const s = 16 + Math.round(rnd(i, 1) * 14);
      el.className = `${PIECE} ${FILLS[i % FILLS.length]}`;
      el.style.width = el.style.height = `${s}px`;
      el.style.borderRadius = `${Math.round(s * 0.22)}px`;
      el.style.fontSize = `${Math.round(s * 0.5)}px`;
      if (i % 3 === 0) el.textContent = letters[Math.floor(i / 3) % letters.length];

      const p: Piece = { el, x0: 0, y0: 0, vx: 0, vy: 0, ox: 0, k: 2.2, delay: 0, r0: rnd(i, 5) * 360, vr: (rnd(i, 6) - 0.5) * 720, wob: rnd(i, 7) * 6.28 };
      const kind = i < MIXED ? i % 4 : 3; // past the design's mix, every piece is rain
      if (kind === 0) {
        // Burst: up and out from the card.
        const ang = -Math.PI / 2 + (rnd(i, 2) - 0.5) * 2.3;
        const sp = 450 + rnd(i, 3) * 520;
        Object.assign(p, { x0: x, y0: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, ox: (rnd(i, 4) - 0.5) * 320 });
      } else if (kind === 1 || kind === 2) {
        // Cannons: fired up and inwards from the bottom corners.
        const left = kind === 1;
        const ang = -Math.PI / 2 + (left ? 1 : -1) * (0.35 + rnd(i, 2) * 0.55);
        const sp = 1250 + rnd(i, 3) * 700;
        Object.assign(p, { x0: left ? -10 : W + 10, y0: H + 10, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, k: 1.4, delay: rnd(i, 4) * 0.15 });
      } else {
        // Rain: dropped from above the top edge, a little later.
        Object.assign(p, { x0: rnd(i, 2) * W, y0: -30 - rnd(i, 3) * 160, vx: (rnd(i, 4) - 0.5) * 120, delay: 0.1 + rnd(i, 8) * 0.9 });
      }
      pieces.push(p);
    }
    this.host.append(...pieces.map((p) => p.el));

    // GSAP's ticker runs once per frame. Each frame puts every piece where the physics says it is
    // at time t; nothing is stored between frames.
    const start = gsap.ticker.time;
    const tick = () => {
      const t = gsap.ticker.time - start;
      for (const p of pieces) {
        const ct = t - p.delay;
        if (ct < 0 || ct > LIFE) {
          p.el.style.opacity = '0';
          continue;
        }
        // Launch speed with drag: it fades as e^(-k·t), so f is how far that speed has carried it.
        const f = (1 - Math.exp(-p.k * ct)) / p.k;
        const px = p.x0 + p.ox * Math.min(1, ct * 4) + p.vx * f + Math.sin(ct * 3 + p.wob) * 18;
        // Gravity with the same drag: it falls, settling toward a steady speed of GRAVITY / k.
        const py = p.y0 + p.vy * f + (GRAVITY / p.k) * (ct - f);
        p.el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) rotate(${(p.r0 + p.vr * ct).toFixed(1)}deg)`;
        // Pops in over the first ~0.1s, fades over the last second.
        p.el.style.opacity = (Math.min(1, ct * 12) * (ct > LIFE - 1 ? LIFE - ct : 1)).toFixed(2);
      }
      if (t > LIFE + 1) this.stop?.(); // the last raindrop starts at 1s
    };
    gsap.ticker.add(tick);
    this.stop = () => {
      gsap.ticker.remove(tick);
      this.host.replaceChildren();
      this.stop = undefined;
    };
  }
}
