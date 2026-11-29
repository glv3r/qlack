import React from 'react';

export function CountdownSteps({ current = 3, from = 3, style }) {
  const steps = [];
  for (let i = from; i >= 1; i--) steps.push(i);
  return (
    <div style={Object.assign({ display: 'flex', gap: 12 }, style)}>
      {steps.map((n) => {
        const done = n > current, now = n === current;
        return <span key={n} style={{ width: 52, height: 52, border: '3px solid var(--q-ink)', borderRadius: 10, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 500,
          background: done ? 'var(--q-ink)' : now ? 'var(--q-card)' : 'transparent', color: done ? 'var(--bg-beat, var(--q-pink))' : 'var(--q-ink)', boxShadow: now ? 'var(--shadow-xs)' : 'none' }}>{n}</span>;
      })}
    </div>
  );
}
