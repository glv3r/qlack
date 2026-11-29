import React from 'react';

const SIZES = {
  sm: { h: 58, px: 20, fs: 19, r: 10, sh: 4 },
  md: { h: 68, px: 34, fs: 24, r: 10, sh: 5 },
  lg: { h: 80, px: 44, fs: 28, r: 12, sh: 6 },
  xl: { h: 92, px: 44, fs: 34, r: 14, sh: 7 }
};
const FILLS = { primary: 'var(--q-ink)', secondary: 'var(--q-card)', accent: 'var(--q-sky)' };

export function Button({ variant = 'primary', size = 'lg', trailing, block = false, disabled = false, onClick, children, style }) {
  const [hover, setHover] = React.useState(false);
  const [down, setDown] = React.useState(false);
  const ev = { onMouseEnter: () => setHover(true), onMouseLeave: () => { setHover(false); setDown(false); }, onMouseDown: () => setDown(true), onMouseUp: () => setDown(false) };
  if (variant === 'link') {
    return (
      <button type="button" onClick={onClick} disabled={disabled} {...ev}
        style={Object.assign({ background: 'none', border: 0, padding: 0, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 19, fontWeight: 600, color: hover ? 'var(--q-ink-3)' : 'var(--q-ink)', textDecoration: 'underline', textUnderlineOffset: 4 }, style)}>
        {children}
      </button>
    );
  }
  const s = SIZES[size] || SIZES.lg;
  const live = !disabled;
  const o = !live ? 0 : down ? 0 : hover ? s.sh + 2 : s.sh;
  const lift = !live ? 0 : down ? s.sh : hover ? -2 : 0;
  const shadow = o === 0 ? 'none' : variant === 'primary'
    ? o + 'px ' + o + 'px 0 var(--q-lime), ' + o + 'px ' + o + 'px 0 3px var(--q-ink)'
    : o + 'px ' + o + 'px 0 var(--q-ink)';
  return (
    <button type="button" onClick={live ? onClick : undefined} disabled={disabled} {...ev}
      style={Object.assign({
        height: s.h, padding: '0 ' + s.px + 'px', width: block ? '100%' : undefined,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 14, boxSizing: 'border-box',
        fontFamily: 'var(--font-sans)', fontSize: s.fs, fontWeight: 700, letterSpacing: size === 'xl' ? '-0.02em' : 0,
        background: FILLS[variant] || FILLS.primary, color: variant === 'primary' ? 'var(--q-paper)' : 'var(--q-ink)',
        border: '3px solid var(--q-ink)', borderRadius: s.r, boxShadow: shadow,
        transform: 'translate(' + lift + 'px,' + lift + 'px)', transition: 'transform var(--motion-press), box-shadow var(--motion-press)',
        cursor: live ? 'pointer' : 'not-allowed', opacity: live ? 1 : 0.45
      }, style)}>
      {children}{trailing ? <span>{trailing}</span> : null}
    </button>
  );
}
