import React from 'react';
import { Avatar } from '../game/Avatar.jsx';
import { Tag } from '../core/Tag.jsx';
const TONES = { card: 'var(--q-card)', paper: 'var(--q-paper)', sunk: 'var(--q-sunk)', ink: 'var(--q-ink)', lime: 'var(--q-lime)', pink: 'var(--q-pink)', sky: 'var(--q-sky)', lilac: 'var(--q-lilac)', orange: 'var(--q-orange)' };
const tone = (t) => TONES[t] || t;

const ORD = (n) => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');

export function ResultRow({ place = 1, name, kind, color = 'lime', acc, wpm, you = false, hidden = false, size = 'md', style }) {
  const lg = size === 'lg' || hidden;
  const grid = lg ? '100px 56px minmax(0,1fr) 140px 170px' : '72px 50px minmax(0,1fr) 100px 120px';
  const base = { height: lg ? 100 : 92, borderRadius: 14, display: 'grid', gridTemplateColumns: grid, alignItems: 'center', gap: lg ? 20 : 16, padding: lg ? '0 32px' : '0 22px', boxSizing: 'border-box' };
  if (hidden) {
    return (
      <div style={Object.assign({}, base, { background: 'var(--q-night-card)', border: '3px solid var(--q-night-edge)', boxShadow: 'var(--shadow-night-row)' }, style)}>
        <span style={{ fontSize: 44, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--q-night-fg-4)' }}>{ORD(place)}</span>
        <span style={{ width: 56, height: 56, border: '2px dashed var(--q-night-fg-5)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: 22, color: 'var(--q-night-fg-4)', boxSizing: 'border-box' }}>?</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}><span style={{ width: 220, maxWidth: '100%', height: 26, background: 'var(--q-night-hair)', borderRadius: 4 }} />{you ? <Tag variant="night-outline">you</Tag> : null}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 18, color: 'var(--q-night-fg-5)' }}>— acc</span>
        <span style={{ fontFamily: 'var(--font-mono)', textAlign: 'right', color: you ? 'var(--q-lime)' : 'var(--q-night-fg)' }}><span style={{ fontSize: 48, fontWeight: 500 }}>{wpm}</span><span style={{ fontSize: 15, color: 'var(--q-night-fg-4)' }}> wpm</span></span>
      </div>
    );
  }
  return (
    <div style={Object.assign({}, base, { background: tone(color), border: '3px solid var(--q-ink)', boxShadow: lg ? 'var(--shadow-revealed)' : 'var(--shadow-md)' }, style)}>
      <span style={{ fontSize: lg ? 44 : 36, fontWeight: 700, letterSpacing: '-0.03em' }}>{ORD(place)}</span>
      <Avatar kind={kind} fill="card" size={lg ? 60 : 54} />
      <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}><span style={{ fontSize: lg ? 40 : 32, fontWeight: 700, letterSpacing: '-0.03em' }}>{name}</span>{you ? <Tag style={{ fontSize: 13, padding: '2px 7px' }}>you</Tag> : null}</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: lg ? 18 : 17 }}>{acc}% acc</span>
      <span style={{ fontFamily: 'var(--font-mono)', textAlign: 'right' }}><span style={{ fontSize: lg ? 48 : 40, fontWeight: 500 }}>{wpm}</span><span style={{ fontSize: lg ? 15 : 14 }}> wpm</span></span>
    </div>
  );
}
