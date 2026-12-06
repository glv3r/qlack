import React from 'react';

export function WordCounter({ value = 0, total, meta, style }) {
  const digits = String(value).split('');
  return (
    <div style={Object.assign({ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: 'var(--font-mono)' }, style)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {digits.map((d, i) => (
          <span key={i} style={{ width: 60, height: 60, background: 'var(--q-card)', color: 'var(--q-ink)', borderRadius: 10, boxShadow: 'var(--shadow-counter)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 500 }}>{d}</span>
        ))}
        {total != null ? <span style={{ fontSize: 24, color: 'var(--q-night-fg-3)', marginLeft: 8 }}>/{total}</span> : null}
      </div>
      {meta ? <span style={{ fontSize: 12, color: 'var(--q-night-fg-3)', letterSpacing: '0.04em' }}>{meta}</span> : null}
    </div>
  );
}
