import React from 'react';

export function ModeCard({ title, description, selected = false, onSelect, children, style }) {
  return (
    <div onClick={onSelect} style={Object.assign({
      background: selected ? 'var(--q-lime)' : 'var(--q-card)', border: '3px solid var(--q-ink)', borderRadius: 16,
      boxShadow: selected ? 'var(--shadow-selected)' : 'none', transform: selected ? 'translate(-4px,-4px)' : 'none',
      padding: 28, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 340, boxSizing: 'border-box', cursor: 'pointer',
      transition: 'transform var(--motion-press), box-shadow var(--motion-press)'
    }, style)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ width: 26, height: 26, border: '3px solid var(--q-ink)', borderRadius: 999, background: selected ? 'var(--q-card)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', flex: 'none' }}>
          {selected ? <span style={{ width: 10, height: 10, borderRadius: 999, background: 'var(--q-ink)' }} /> : null}
        </span>
        <span style={{ fontSize: 40, fontWeight: 700, letterSpacing: '-0.03em' }}>{title}</span>
      </div>
      <p style={{ margin: 0, fontSize: 19, lineHeight: 1.35, color: selected ? 'var(--q-ink)' : 'var(--q-ink-2)', textWrap: 'pretty' }}>{description}</p>
      <div style={{ marginTop: 'auto' }}>{children}</div>
    </div>
  );
}
