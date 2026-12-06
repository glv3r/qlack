import React from 'react';

export function Wordmark({ size = 30, tone = 'light', style }) {
  const night = tone === 'night';
  const s = night ? 22 : size;
  return (
    <span style={Object.assign({ display: 'inline-flex', alignItems: 'center', gap: night ? 8 : 10 }, style)}>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: s, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1, color: night ? 'var(--q-night-fg-5)' : 'var(--q-ink)' }}>Qlack</span>
      <span style={night
        ? { width: 5, height: s, background: 'var(--q-lime)', opacity: 0.5 }
        : { width: Math.round(s * 8 / 30), height: s, background: 'var(--q-lime)', border: '2px solid var(--q-ink)', boxSizing: 'border-box' }} />
    </span>
  );
}
