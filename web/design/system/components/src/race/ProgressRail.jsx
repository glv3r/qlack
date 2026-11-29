import React from 'react';
import { Avatar } from '../game/Avatar.jsx';

const C = { lime: 'var(--q-lime)', pink: 'var(--q-pink)', sky: 'var(--q-sky)', lilac: 'var(--q-lilac)', orange: 'var(--q-orange)' };

export function ProgressRail({ racers = [], disconnected = false, style }) {
  const order = racers.slice().sort((a, b) => (a.you ? 1 : 0) - (b.you ? 1 : 0));
  return (
    <div style={Object.assign({ position: 'relative', height: 110, fontFamily: 'var(--font-mono)' }, style)}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 34, height: 30, background: 'var(--q-night-card)', border: '3px solid var(--q-night-fg)', borderRadius: 8, boxShadow: '5px 5px 0 var(--q-night-shadow)', overflow: 'hidden', boxSizing: 'border-box', opacity: disconnected ? 0.5 : 1 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg,transparent 0,transparent calc(10% - 2px),var(--q-night-line) calc(10% - 2px),var(--q-night-line) 10%)' }} />
        <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 40, borderLeft: '3px solid var(--q-night-fg)', background: 'repeating-conic-gradient(var(--q-night-fg) 0 25%,var(--q-night-card) 0 50%) 0 0/12px 12px' }} />
      </div>
      <span style={{ position: 'absolute', left: 0, top: 76, fontSize: 11, color: 'var(--q-night-fg-3)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>start</span>
      <span style={{ position: 'absolute', right: 0, top: 76, fontSize: 11, color: 'var(--q-night-fg-3)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>finish</span>
      {order.map((r) => {
        const s = r.you ? 62 : 52;
        const col = disconnected ? 'var(--q-night-fg-3)' : (C[r.color] || r.color);
        const pct = Math.max(0, Math.min(1, r.progress || 0)) * 100;
        return (
          <div key={r.name} style={{ position: 'absolute', left: 'calc(' + pct + '% - ' + s / 2 + 'px)', top: r.you ? 18 : 23, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, opacity: disconnected ? (r.you ? 0.6 : 0.4) : 1, transition: 'left 300ms linear' }}>
            <Avatar kind={r.kind} fill={disconnected ? 'night' : r.color} size={s} />
            <span style={{ fontSize: 11, fontWeight: 500, color: col }}>{r.you ? 'you' : r.name}</span>
          </div>
        );
      })}
    </div>
  );
}
