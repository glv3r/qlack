import React from 'react';

export function Input({ label, value, defaultValue, placeholder, variant = 'text', onChange, autoFocus, maxLength, style }) {
  const [focus, setFocus] = React.useState(false);
  const code = variant === 'code';
  return (
    <label style={Object.assign({ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }, style)}>
      {label ? <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{label}</span> : null}
      <span style={{ height: 68, border: '3px solid var(--q-ink)', borderRadius: 10, padding: '0 20px', display: 'flex', alignItems: 'center', boxSizing: 'border-box', background: 'var(--q-card)', boxShadow: focus ? 'var(--shadow-xs)' : 'none', transition: 'box-shadow var(--motion-press)' }}>
        <input value={value} defaultValue={defaultValue} placeholder={placeholder} autoFocus={autoFocus} maxLength={maxLength}
          onChange={onChange ? (e) => onChange(code ? e.target.value.toUpperCase() : e.target.value) : undefined}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={{ width: '100%', minWidth: 0, border: 0, outline: 'none', background: 'transparent', padding: 0, color: 'var(--q-ink)', caretColor: 'var(--q-ink)',
            fontFamily: code ? 'var(--font-mono)' : 'var(--font-sans)', fontSize: code ? 22 : 28, fontWeight: code ? 400 : 600,
            letterSpacing: code ? '0.22em' : 0, textTransform: code ? 'uppercase' : 'none' }} />
      </span>
    </label>
  );
}
