import React from 'react';
const TONES = { card: 'var(--q-card)', paper: 'var(--q-paper)', sunk: 'var(--q-sunk)', ink: 'var(--q-ink)', lime: 'var(--q-lime)', pink: 'var(--q-pink)', sky: 'var(--q-sky)', lilac: 'var(--q-lilac)', orange: 'var(--q-orange)' };
const tone = (t) => TONES[t] || t;

const ELEV = {
  flat: { border: '3px solid var(--q-ink)', borderRadius: 16, boxShadow: 'none' },
  raised: { border: '3px solid var(--q-ink)', borderRadius: 16, boxShadow: 'var(--shadow-card)' },
  selected: { border: '3px solid var(--q-ink)', borderRadius: 16, boxShadow: 'var(--shadow-selected)', transform: 'translate(-4px,-4px)' },
  hero: { border: '4px solid var(--q-ink)', borderRadius: 20, boxShadow: 'var(--shadow-hero)' }
};

export function Card({ tone: t = 'card', elevation = 'raised', padding = 40, tilt = 0, children, style }) {
  const e = ELEV[elevation] || ELEV.raised;
  const tf = [e.transform, tilt ? 'rotate(' + tilt + 'deg)' : null].filter(Boolean).join(' ');
  return (
    <div style={Object.assign({ position: 'relative', background: tone(t), padding, boxSizing: 'border-box', color: 'var(--q-ink)' }, e, { transform: tf || undefined }, style)}>
      {children}
    </div>
  );
}
