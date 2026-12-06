import React from 'react';

function Dots({ color, size }) {
  return (
    <span style={{ display: 'flex', gap: size === 10 ? 6 : 5 }}>
      {[1, 0.45, 0.2].map((o, i) => <span key={i} style={{ width: size, height: size, background: color, borderRadius: 2, opacity: o }} />)}
    </span>
  );
}

export function StatusPanel({ title, body, meta, tone = 'night', children, style }) {
  if (tone === 'light') {
    return (
      <div style={Object.assign({ background: 'var(--q-sunk)', border: '3px solid var(--q-ink)', borderRadius: 14, boxSizing: 'border-box', overflow: 'hidden' }, style)}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><Dots color="var(--q-ink)" size={10} /><span style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>{title}</span></div>
          {meta ? <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--q-ink-3)' }}>{meta}</span> : null}
        </div>
        {children}
      </div>
    );
  }
  return (
    <div style={Object.assign({ width: 480, background: 'var(--q-night-card)', border: '3px solid var(--q-night-fg)', borderRadius: 12, boxShadow: '7px 7px 0 var(--q-night-shadow)', padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 14, boxSizing: 'border-box', fontFamily: 'var(--font-mono)' }, style)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Dots color="var(--q-lime)" size={9} /><span style={{ fontFamily: 'var(--font-sans)', fontSize: 36, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--q-paper)' }}>{title}</span></div>
      {body ? <span style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--q-night-fg-2)' }}>{body}</span> : null}
      {meta ? <span style={{ fontSize: 13, color: 'var(--q-night-fg-3)' }}>{meta}</span> : null}
    </div>
  );
}
