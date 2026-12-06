import React from 'react';
import { Avatar } from '../game/Avatar.jsx';
import { Tag } from '../core/Tag.jsx';
import { Sticker } from '../core/Sticker.jsx';
const TONES = { card: 'var(--q-card)', paper: 'var(--q-paper)', sunk: 'var(--q-sunk)', ink: 'var(--q-ink)', lime: 'var(--q-lime)', pink: 'var(--q-pink)', sky: 'var(--q-sky)', lilac: 'var(--q-lilac)', orange: 'var(--q-orange)' };
const tone = (t) => TONES[t] || t;

export function WinnerCard({ name, kind, color = 'pink', wpm, acc, you = false, sticker = 'fastest fingers', stamp = false, style }) {
  return (
    <div style={Object.assign({ position: 'relative', height: 500, background: tone(color), border: '4px solid var(--q-ink)', borderRadius: 20, boxShadow: 'var(--shadow-hero)', padding: '36px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', transform: 'rotate(-1.5deg)', boxSizing: 'border-box', color: 'var(--q-ink)' }, style)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ fontSize: 120, fontWeight: 700, letterSpacing: '-0.05em', lineHeight: 0.85 }}>1st</span>
        <Avatar kind={kind} fill="card" size={96} />
      </div>
      <span style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 76, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1 }}>{name}</span>
        {you ? <Tag style={{ fontSize: 16, border: '2.5px solid var(--q-ink)', padding: '3px 9px' }}>you</Tag> : null}
      </span>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontFamily: 'var(--font-mono)' }}>
        <span style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}><span style={{ fontSize: 136, fontWeight: 500, lineHeight: 0.8, letterSpacing: '-0.02em' }}>{wpm}</span><span style={{ fontSize: 18 }}>net wpm</span></span>
        <span style={{ fontSize: 22 }}>{acc}% acc</span>
      </div>
      {stamp ? <Sticker variant="stamp" style={{ position: 'absolute', right: 26, top: 128 }}>You won</Sticker> : null}
      {sticker ? <Sticker color="lime" rotate={9} style={{ position: 'absolute', top: -22, right: -26, fontSize: 22 }}>{sticker}</Sticker> : null}
    </div>
  );
}
