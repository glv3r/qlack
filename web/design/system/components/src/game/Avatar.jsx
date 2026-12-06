import React from 'react';

const INK = '#141310';
const KEYS = {
  esc: { label: 'esc', eyes: ['wide', 'wide'], mouth: 'flat', brows: 'flat', chunky: true },
  enter: { label: 'enter', eyes: ['smug', 'smug'], mouth: 'smirk' },
  bksp: { label: 'bksp', eyes: ['line', 'line'], mouth: 'frown', bags: true },
  tab: { label: 'tab', eyes: ['happy', 'happy'], mouth: 'smile' },
  shift: { label: 'shift', eyes: ['side', 'side'], mouth: 'flat' },
  caps: { label: 'CAPS', eyes: ['wide', 'wide'], mouth: 'open', brows: 'up' },
  space: { label: 'space', eyes: ['line', 'line'], mouth: 'o' },
  ctrl: { label: 'ctrl', eyes: ['dot', 'dot'], mouth: 'grin', brows: 'angry' },
  alt: { label: 'alt', eyes: ['happy', 'dot'], mouth: 'smirk' },
  del: { label: 'del', eyes: ['dot', 'dot'], mouth: 'frown', brows: 'angry' },
  fn: { label: 'fn', eyes: ['dot', 'dot'], mouth: 'grin' },
  q: { label: '?', eyes: ['dot', 'wide'], mouth: 'o' }
};
const FILL = { lime: '#C6F432', pink: '#FF8FB8', sky: '#6CC6FF', lilac: '#B9A2FF', orange: '#FFB25B', card: '#FFFDF8', off: '#CFCAC0', night: '#8C877C' };

function build(k, fill, size) {
  const bw = 'max(1.5px, 0.06em)';
  const parts = [];
  const add = (l, t, w, h, x) => parts.push(Object.assign({ position: 'absolute', left: l + 'em', top: t + 'em', width: w + 'em', height: h + 'em', boxSizing: 'border-box' }, x || {}));
  const eye = (type, cx, cy) => {
    if (type === 'dot') add(cx - .05, cy - .05, .1, .1, { background: INK, borderRadius: '50%' });
    else if (type === 'wide' || type === 'side') {
      add(cx - .08, cy - .08, .16, .16, { background: '#FFFDF8', border: bw + ' solid ' + INK, borderRadius: '50%' });
      const o = type === 'side' ? .035 : 0;
      add(cx - .032 + o, cy - .032, .064, .064, { background: INK, borderRadius: '50%' });
    } else if (type === 'line') add(cx - .06, cy - .018, .12, .036, { background: INK, borderRadius: '.02em' });
    else if (type === 'happy') add(cx - .065, cy - .035, .13, .09, { borderTop: '.038em solid ' + INK, borderRadius: '50% 50% 0 0 / 100% 100% 0 0' });
    else if (type === 'smug') {
      add(cx - .06, cy - .012, .12, .062, { background: INK, borderRadius: '0 0 .06em .06em' });
      add(cx - .075, cy - .03, .15, .034, { background: INK, borderRadius: '.02em' });
    }
  };
  const brow = (type, cx, cy, s) => {
    if (!type) return;
    const rot = type === 'angry' ? 20 * -s : type === 'up' ? 14 * s : 0;
    add(cx - .07, cy - (type === 'up' ? .16 : .13), .14, .034, { background: INK, borderRadius: '.02em', transform: 'rotate(' + rot + 'deg)' });
  };
  const mouth = (type, my) => {
    const cx = .5;
    if (type === 'smile') add(cx - .1, my - .07, .2, .1, { borderBottom: '.038em solid ' + INK, borderRadius: '0 0 50% 50% / 0 0 100% 100%' });
    else if (type === 'grin') add(cx - .12, my - .04, .24, .12, { background: INK, borderRadius: '.02em .02em .12em .12em' });
    else if (type === 'frown') add(cx - .09, my - .01, .18, .08, { borderTop: '.038em solid ' + INK, borderRadius: '50% 50% 0 0 / 100% 100% 0 0' });
    else if (type === 'flat') add(cx - .08, my - .018, .16, .036, { background: INK, borderRadius: '.02em' });
    else if (type === 'o') add(cx - .05, my - .05, .1, .1, { border: '.036em solid ' + INK, borderRadius: '50%' });
    else if (type === 'open') add(cx - .065, my - .06, .13, .14, { background: INK, borderRadius: '50%' });
    else if (type === 'smirk') add(cx - .04, my - .07, .16, .09, { borderBottom: '.038em solid ' + INK, borderRadius: '0 0 50% 50% / 0 0 100% 100%', transform: 'rotate(-16deg)' });
  };
  add(.04, .03, .92, .86, { background: fill, border: (k.chunky ? 'max(2px, .095em)' : bw) + ' solid ' + INK, borderRadius: '.16em', boxShadow: '0 .07em 0 ' + INK });
  add(.15, .1, .7, .62, { background: 'rgba(255,255,255,.3)', borderRadius: '.1em' });
  const dx = .14, cy = .47;
  brow(k.brows, .5 - dx, cy, -1); brow(k.brows, .5 + dx, cy, 1);
  eye(k.eyes[0], .5 - dx, cy); eye(k.eyes[1], .5 + dx, cy);
  if (k.bags) [.5 - dx, .5 + dx].forEach((x) => add(x - .05, cy + .05, .1, .05, { borderBottom: '.026em solid ' + INK, borderRadius: '0 0 50% 50% / 0 0 100% 100%', opacity: .55 }));
  mouth(k.mouth, .67);
  return parts;
}

export const AVATAR_KINDS = Object.keys(KEYS);

export function Avatar({ kind = 'enter', fill = 'card', size = 54, style }) {
  const k = KEYS[kind] || KEYS.enter;
  const f = FILL[fill] || fill;
  const parts = build(k, f, size);
  return (
    <div aria-label={k.label + ' avatar'} style={Object.assign({ position: 'relative', width: size, height: size, fontSize: size, flex: 'none' }, style)}>
      {parts.map((p, i) => <div key={i} style={p} />)}
      {size >= 44 ? <div style={{ position: 'absolute', left: '17%', top: '12%', fontFamily: "'DM Mono', monospace", fontSize: '.13em', fontWeight: 500, lineHeight: 1, color: INK, whiteSpace: 'nowrap' }}>{k.label}</div> : null}
    </div>
  );
}
