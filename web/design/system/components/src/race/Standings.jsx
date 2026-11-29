import React from 'react';
import { Tag } from '../core/Tag.jsx';

export function Standings({ rows = [], style }) {
  return (
    <div style={Object.assign({ width: 196, background: 'var(--q-night-card)', border: '3px solid var(--q-night-fg)', borderRadius: 12, boxShadow: 'var(--shadow-night)', padding: '14px 16px 6px', boxSizing: 'border-box', fontFamily: 'var(--font-mono)' }, style)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: 8, borderBottom: '2px solid var(--q-night-line)' }}>
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: 18, fontWeight: 700, color: 'var(--q-night-fg)' }}>Standings</span>
        <span style={{ fontSize: 10, color: 'var(--q-night-fg-3)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>net wpm</span>
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 38, fontSize: 20, borderBottom: i < rows.length - 1 ? '1.5px solid var(--q-night-hair)' : 'none' }}>
          <span style={{ color: 'var(--q-night-fg-3)', width: 14 }}>{i + 1}</span>
          {r.you && rows.length > 2 ? <Tag variant="night">you</Tag> : null}
          <span style={{ flex: 1 }} />
          <span style={{ color: r.you && rows.length > 2 ? 'var(--q-lime)' : 'var(--q-night-fg)', fontWeight: 500 }}>{r.wpm}</span>
        </div>
      ))}
    </div>
  );
}
