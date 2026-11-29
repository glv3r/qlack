import React from 'react';
import { Button } from '../core/Button.jsx';
import { Tag } from '../core/Tag.jsx';

export function RoomCode({ code = 'Q7KX', url, variant = 'hero', onCopy, sticker, style }) {
  const [copied, setCopied] = React.useState(false);
  const link = url || 'playqlack.com/r/' + code;
  const copy = () => { setCopied(true); setTimeout(() => setCopied(false), 1400); if (onCopy) onCopy(link); };
  const hero = variant === 'hero';
  const row = (
    <div style={{ display: 'flex', gap: hero ? 14 : 12 }}>
      <div style={{ flex: 1, minWidth: 0, height: hero ? 68 : 58, border: (hero ? 3 : 2.5) + 'px solid var(--q-ink)', borderRadius: hero ? 12 : 10, background: hero ? 'var(--q-card)' : 'var(--q-paper)', padding: hero ? '0 20px' : '0 16px', display: 'flex', alignItems: 'center', fontFamily: 'var(--font-mono)', fontSize: hero ? 20 : 17, boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap' }}>{link}</div>
      <Button variant="secondary" size={hero ? 'md' : 'sm'} onClick={copy} style={hero ? { padding: '0 28px', fontSize: 22, borderRadius: 12 } : undefined}>{copied ? 'Copied' : 'Copy link'}</Button>
    </div>
  );
  if (!hero) {
    return (
      <div style={Object.assign({ display: 'flex', flexDirection: 'column', gap: 24 }, style)}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Your room</span>
          <Tag variant="accent" style={{ fontSize: 13 }}>just made</Tag>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: 132, lineHeight: 0.9, letterSpacing: '0.04em' }}>{code}</div>
        {row}
      </div>
    );
  }
  return (
    <div style={Object.assign({ position: 'relative', height: 620, background: 'var(--q-lime)', border: '4px solid var(--q-ink)', borderRadius: 20, boxShadow: 'var(--shadow-hero)', padding: 44, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxSizing: 'border-box' }, style)}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 16, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Room code</span>
      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: 260, lineHeight: 0.85, letterSpacing: '0.02em', marginLeft: -10 }}>{code}</div>
      {row}
      {sticker}
    </div>
  );
}
