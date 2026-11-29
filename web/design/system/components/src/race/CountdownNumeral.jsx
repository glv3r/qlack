import React from 'react';

export function CountdownNumeral({ n = 3, size = 560, style }) {
  return (
    <span style={Object.assign({ display: 'inline-block', fontFamily: 'var(--font-sans)', fontSize: size, fontWeight: 700, lineHeight: 0.8, letterSpacing: '-0.05em', color: 'var(--q-card)', WebkitTextStroke: Math.round(size / 56) + 'px var(--q-ink)', textShadow: Math.round(size * 24 / 560) + 'px ' + Math.round(size * 24 / 560) + 'px 0 var(--q-ink)', transform: 'rotate(-4deg)' }, style)}>{n}</span>
  );
}
