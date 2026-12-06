// Keycap faces, ported from design/system/components/src/game/Avatar.jsx.
// Every measurement is in em, and the avatar's font-size equals its size,
// so the same numbers draw a 16px rail chip and a 100px picker key.

type Eye = 'dot' | 'wide' | 'side' | 'line' | 'happy' | 'smug';
type Mouth = 'smile' | 'grin' | 'frown' | 'flat' | 'o' | 'open' | 'smirk';
type Brows = 'flat' | 'angry' | 'up';
type Face = { label: string; mood: string; eyes: [Eye, Eye]; mouth: Mouth; brows?: Brows; bags?: boolean; chunky?: boolean };

// Keyed by the server's avatar names (engine AVATARS).
// Moods label the picker tiles. The design names enter, bksp, tab, caps and fn; the rest are placeholders.
export const FACES: Record<string, Face> = {
  esc: { label: 'esc', mood: 'chunky esc', eyes: ['wide', 'wide'], mouth: 'flat', brows: 'flat', chunky: true },
  enter: { label: 'enter', mood: 'smug enter', eyes: ['smug', 'smug'], mouth: 'smirk' },
  bksp: { label: 'bksp', mood: 'tired bksp', eyes: ['line', 'line'], mouth: 'frown', bags: true },
  tab: { label: 'tab', mood: 'chill tab', eyes: ['happy', 'happy'], mouth: 'smile' },
  shift: { label: 'shift', mood: 'shifty shift', eyes: ['side', 'side'], mouth: 'flat' },
  caps: { label: 'CAPS', mood: 'LOUD caps', eyes: ['wide', 'wide'], mouth: 'open', brows: 'up' },
  space: { label: 'space', mood: 'sleepy space', eyes: ['line', 'line'], mouth: 'o' },
  ctrl: { label: 'ctrl', mood: 'evil ctrl', eyes: ['dot', 'dot'], mouth: 'grin', brows: 'angry' },
  alt: { label: 'alt', mood: 'cheeky alt', eyes: ['happy', 'dot'], mouth: 'smirk' },
  del: { label: 'del', mood: 'grumpy del', eyes: ['dot', 'dot'], mouth: 'frown', brows: 'angry' },
  fn: { label: 'fn', mood: 'happy fn', eyes: ['dot', 'dot'], mouth: 'grin' },
  '?': { label: '?', mood: 'puzzled ?', eyes: ['dot', 'wide'], mouth: 'o' },
};

// Faces are always ink on a light eye, whatever the register or fill.
const INK = 'var(--color-q-ink)';
const WHITE = 'var(--color-q-card)';

export type Part = Record<string, string>;

// One absolutely positioned div per shape: the key, its highlight, then brows, eyes, bags, mouth.
export function buildFace(face: Face, fill: string): Part[] {
  const bw = 'max(1.5px, 0.06em)';
  const parts: Part[] = [];
  const add = (l: number, t: number, w: number, h: number, x: Part = {}) =>
    parts.push({ position: 'absolute', left: `${l}em`, top: `${t}em`, width: `${w}em`, height: `${h}em`, 'box-sizing': 'border-box', ...x });

  const eye = (type: Eye, cx: number, cy: number) => {
    if (type === 'dot') add(cx - 0.05, cy - 0.05, 0.1, 0.1, { background: INK, 'border-radius': '50%' });
    else if (type === 'wide' || type === 'side') {
      add(cx - 0.08, cy - 0.08, 0.16, 0.16, { background: WHITE, border: `${bw} solid ${INK}`, 'border-radius': '50%' });
      const o = type === 'side' ? 0.035 : 0;
      add(cx - 0.032 + o, cy - 0.032, 0.064, 0.064, { background: INK, 'border-radius': '50%' });
    } else if (type === 'line') add(cx - 0.06, cy - 0.018, 0.12, 0.036, { background: INK, 'border-radius': '.02em' });
    else if (type === 'happy')
      add(cx - 0.065, cy - 0.035, 0.13, 0.09, { 'border-top': `.038em solid ${INK}`, 'border-radius': '50% 50% 0 0 / 100% 100% 0 0' });
    else if (type === 'smug') {
      add(cx - 0.06, cy - 0.012, 0.12, 0.062, { background: INK, 'border-radius': '0 0 .06em .06em' });
      add(cx - 0.075, cy - 0.03, 0.15, 0.034, { background: INK, 'border-radius': '.02em' });
    }
  };

  const brow = (type: Brows | undefined, cx: number, cy: number, side: number) => {
    if (!type) return;
    const rot = type === 'angry' ? 20 * -side : type === 'up' ? 14 * side : 0;
    add(cx - 0.07, cy - (type === 'up' ? 0.16 : 0.13), 0.14, 0.034, {
      background: INK, 'border-radius': '.02em', transform: `rotate(${rot}deg)`,
    });
  };

  const mouth = (type: Mouth, my: number) => {
    const cx = 0.5;
    const curve = '0 0 50% 50% / 0 0 100% 100%';
    if (type === 'smile') add(cx - 0.1, my - 0.07, 0.2, 0.1, { 'border-bottom': `.038em solid ${INK}`, 'border-radius': curve });
    else if (type === 'grin') add(cx - 0.12, my - 0.04, 0.24, 0.12, { background: INK, 'border-radius': '.02em .02em .12em .12em' });
    else if (type === 'frown')
      add(cx - 0.09, my - 0.01, 0.18, 0.08, { 'border-top': `.038em solid ${INK}`, 'border-radius': '50% 50% 0 0 / 100% 100% 0 0' });
    else if (type === 'flat') add(cx - 0.08, my - 0.018, 0.16, 0.036, { background: INK, 'border-radius': '.02em' });
    else if (type === 'o') add(cx - 0.05, my - 0.05, 0.1, 0.1, { border: `.036em solid ${INK}`, 'border-radius': '50%' });
    else if (type === 'open') add(cx - 0.065, my - 0.06, 0.13, 0.14, { background: INK, 'border-radius': '50%' });
    else if (type === 'smirk')
      add(cx - 0.04, my - 0.07, 0.16, 0.09, { 'border-bottom': `.038em solid ${INK}`, 'border-radius': curve, transform: 'rotate(-16deg)' });
  };

  // The key: fill, ink edge, and a straight-down drop for depth. Then a soft highlight on its face.
  add(0.04, 0.03, 0.92, 0.86, {
    background: fill, border: `${face.chunky ? 'max(2px, .095em)' : bw} solid ${INK}`,
    'border-radius': '.16em', 'box-shadow': `0 .07em 0 ${INK}`,
  });
  add(0.15, 0.1, 0.7, 0.62, { background: `color-mix(in srgb, ${WHITE} 30%, transparent)`, 'border-radius': '.1em' });

  const dx = 0.14;
  const cy = 0.47;
  brow(face.brows, 0.5 - dx, cy, -1);
  brow(face.brows, 0.5 + dx, cy, 1);
  eye(face.eyes[0], 0.5 - dx, cy);
  eye(face.eyes[1], 0.5 + dx, cy);
  if (face.bags) {
    for (const x of [0.5 - dx, 0.5 + dx]) {
      add(x - 0.05, cy + 0.05, 0.1, 0.05, { 'border-bottom': `.026em solid ${INK}`, 'border-radius': '0 0 50% 50% / 0 0 100% 100%', opacity: '.55' });
    }
  }
  mouth(face.mouth, 0.67);
  return parts;
}
