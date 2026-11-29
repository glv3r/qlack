import React from 'react';
import { Avatar } from './Avatar.jsx';
import { Tag } from '../core/Tag.jsx';
const TONES = { card: 'var(--q-card)', paper: 'var(--q-paper)', sunk: 'var(--q-sunk)', ink: 'var(--q-ink)', lime: 'var(--q-lime)', pink: 'var(--q-pink)', sky: 'var(--q-sky)', lilac: 'var(--q-lilac)', orange: 'var(--q-orange)' };
const tone = (t) => TONES[t] || t;

export function RacerRow({ name, kind, color = 'lime', you = false, host = false, empty = false, emptyLabel, style }) {
  if (empty) {
    return <div style={Object.assign({ height: 64, border: '3px dashed var(--q-line-dashed)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 16, color: 'var(--q-ink-5)', boxSizing: 'border-box' }, style)}>{emptyLabel}</div>;
  }
  return (
    <div style={Object.assign({ height: 80, background: tone(color), border: '3px solid var(--q-ink)', borderRadius: 14, boxShadow: 'var(--shadow-md)', padding: '0 18px 0 14px', display: 'flex', alignItems: 'center', gap: 16, boxSizing: 'border-box' }, style)}>
      <Avatar kind={kind} fill="card" size={54} />
      <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
      {you ? <Tag>you</Tag> : null}
      {host ? <Tag variant="solid">host</Tag> : null}
    </div>
  );
}
