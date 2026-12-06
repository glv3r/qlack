import React from 'react';

const V = {
  outline: { fontSize: 14, border: '2px solid var(--q-ink)', borderRadius: 6, padding: '3px 8px' },
  solid: { fontSize: 13, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', background: 'var(--q-ink)', color: 'var(--q-paper)', borderRadius: 6, padding: '6px 10px' },
  accent: { fontSize: 14, background: 'var(--q-lime)', border: '2px solid var(--q-ink)', borderRadius: 6, padding: '3px 8px' },
  night: { fontSize: 11, fontWeight: 500, background: 'var(--q-lime)', color: 'var(--q-ink)', borderRadius: 5, padding: '2px 7px' },
  'night-outline': { fontSize: 13, color: 'var(--q-lime)', border: '1.5px solid var(--q-lime)', borderRadius: 5, padding: '2px 7px' }
};

export function Tag({ variant = 'outline', children, style }) {
  return <span style={Object.assign({ display: 'inline-flex', alignItems: 'center', fontFamily: 'var(--font-mono)', lineHeight: 1.3, whiteSpace: 'nowrap', color: 'var(--q-ink)' }, V[variant] || V.outline, style)}>{children}</span>;
}
