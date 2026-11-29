import React from 'react';
const TONES = { card: 'var(--q-card)', paper: 'var(--q-paper)', sunk: 'var(--q-sunk)', ink: 'var(--q-ink)', lime: 'var(--q-lime)', pink: 'var(--q-pink)', sky: 'var(--q-sky)', lilac: 'var(--q-lilac)', orange: 'var(--q-orange)' };
const tone = (t) => TONES[t] || t;

export function Pill({ size = 'md', state = 'default', tone: t = 'card', onClick, children, style }) {
  const lg = size === 'lg';
  const off = state === 'disabled';
  const sel = state === 'selected';
  return (
    <span onClick={off ? undefined : onClick}
      style={Object.assign({
        display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap',
        fontFamily: 'var(--font-mono)', fontSize: lg ? 18 : 16, fontWeight: 500,
        padding: lg ? '10px 18px' : '8px 16px', borderRadius: 999,
        border: '2.5px solid ' + (off ? 'var(--q-line-off)' : 'var(--q-ink)'),
        background: sel ? 'var(--q-ink)' : off ? 'transparent' : tone(t),
        color: sel ? 'var(--q-paper)' : off ? 'var(--q-ink-6)' : 'var(--q-ink)',
        cursor: onClick && !off ? 'pointer' : 'default'
      }, style)}>{children}</span>
  );
}
