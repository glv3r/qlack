import React from 'react';
const TONES = { card: 'var(--q-card)', paper: 'var(--q-paper)', sunk: 'var(--q-sunk)', ink: 'var(--q-ink)', lime: 'var(--q-lime)', pink: 'var(--q-pink)', sky: 'var(--q-sky)', lilac: 'var(--q-lilac)', orange: 'var(--q-orange)' };
const tone = (t) => TONES[t] || t;

export function Sticker({ variant = 'pill', color = 'lime', rotate, children, style }) {
  const stamp = variant === 'stamp';
  const r = rotate != null ? rotate : stamp ? -12 : 5;
  return (
    <span style={Object.assign(stamp ? {
      border: '5px solid var(--q-ink)', borderRadius: 12, padding: '6px 18px', background: tone(color === 'lime' ? 'card' : color),
      fontSize: 46, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.1, textTransform: 'uppercase', boxShadow: '6px 6px 0 var(--q-ink)'
    } : {
      border: '3px solid var(--q-ink)', borderRadius: 999, padding: '10px 22px', background: tone(color),
      fontSize: 21, fontWeight: 700, boxShadow: '4px 4px 0 var(--q-ink)'
    }, { display: 'inline-block', whiteSpace: 'nowrap', fontFamily: 'var(--font-sans)', color: 'var(--q-ink)', transform: 'rotate(' + r + 'deg)' }, style)}>{children}</span>
  );
}
