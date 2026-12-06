import React from 'react';
import { Avatar } from './Avatar.jsx';
const TONES = { card: 'var(--q-card)', paper: 'var(--q-paper)', sunk: 'var(--q-sunk)', ink: 'var(--q-ink)', lime: 'var(--q-lime)', pink: 'var(--q-pink)', sky: 'var(--q-sky)', lilac: 'var(--q-lilac)', orange: 'var(--q-orange)' };
const tone = (t) => TONES[t] || t;

export function AvatarTile({ kind, label, state = 'free', fill = 'orange', owner, ownerColor = 'lime', onClick, style }) {
  const base = { position: 'relative', height: 184, borderRadius: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, boxSizing: 'border-box', cursor: state === 'taken' ? 'not-allowed' : 'pointer' };
  if (state === 'taken') {
    return (
      <div style={Object.assign({}, base, { background: 'var(--q-taken)', border: '3px dashed var(--q-line-dashed)' }, style)}>
        <div style={{ opacity: 0.4 }}><Avatar kind={kind} fill="off" size={100} /></div>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--q-ink-6)', textDecoration: 'line-through' }}>{label}</span>
        <span style={{ position: 'absolute', left: 22, right: 22, top: 72, height: 4, background: 'var(--q-ink)', borderRadius: 2, transform: 'rotate(-28deg)' }} />
        {owner ? <span style={{ position: 'absolute', top: -14, left: -12, background: tone(ownerColor), border: '3px solid var(--q-ink)', borderRadius: 999, padding: '3px 11px', fontSize: 15, fontWeight: 700, transform: 'rotate(-6deg)' }}>{owner}</span> : null}
      </div>
    );
  }
  const sel = state === 'selected';
  return (
    <div onClick={onClick} style={Object.assign({}, base, { background: 'var(--q-card)', border: '3px solid var(--q-ink)', boxShadow: sel ? '7px 7px 0 var(--q-ink)' : 'none', transform: sel ? 'translate(-4px,-4px)' : 'none', transition: 'transform var(--motion-press), box-shadow var(--motion-press)' }, style)}>
      <Avatar kind={kind} fill={sel ? fill : 'card'} size={100} />
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: sel ? 500 : 400 }}>{label}</span>
      {sel ? <span style={{ position: 'absolute', top: -16, right: -14, background: tone(fill), border: '3px solid var(--q-ink)', borderRadius: 999, padding: '4px 12px', fontSize: 16, fontWeight: 700, transform: 'rotate(6deg)' }}>you</span> : null}
    </div>
  );
}
