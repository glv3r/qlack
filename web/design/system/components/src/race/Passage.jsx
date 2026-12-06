import React from 'react';
import { Avatar } from '../game/Avatar.jsx';

const C = { lime: 'var(--q-lime)', pink: 'var(--q-pink)', sky: 'var(--q-sky)', lilac: 'var(--q-lilac)', orange: 'var(--q-orange)' };

// Monkeytype-style word field (race v2, 05-B). Roboto Mono 32px; each word is its own
// wrapping box with a one-character gap; 52px line pitch; `lines` rows visible, the rest clipped.
function Marker({ children }) {
  return <span style={{ position: 'relative', display: 'inline-block', width: 0, height: 38, verticalAlign: 'top' }}>{children}</span>;
}

export function Passage({ words = [], position = 0, errors = [], opponents = [], caret = 'bar', showTags = true, blurred = false, lines = 3, width = 1152, style }) {
  const list = typeof words === 'string' ? words.split(/\s+/).filter(Boolean) : words;
  const err = new Set(errors);
  const byIdx = {};
  opponents.forEach((o) => { (byIdx[o.at] = byIdx[o.at] || []).push(o); });
  const markersAt = (i, out) => {
    (byIdx[i] || []).forEach((o, j) => out.push(
      <Marker key={'o' + i + '-' + j}>
        <span style={{ position: 'absolute', left: -1, top: 5, width: 2, height: 32, background: blurred ? 'var(--q-night-fg-3)' : (C[o.color] || o.color), opacity: blurred ? 1 : 0.7, borderRadius: 1 }} />
        {showTags && !blurred ? <span style={{ position: 'absolute', left: -8, top: -13, display: 'flex', opacity: 0.8 }}><Avatar kind={o.kind} fill={o.color} size={16} /></span> : null}
      </Marker>
    ));
    if (i === position) out.push(
      <Marker key={'me' + i}>
        {caret === 'bar' ? <span style={{ position: 'absolute', left: -1.5, top: 3, width: 3, height: 36, background: blurred ? 'var(--q-night-fg-3)' : 'var(--q-lime)', borderRadius: 2 }} /> : null}
        {caret === 'block' ? <span style={{ position: 'absolute', left: 0, top: 5, width: 19, height: 32, background: 'var(--q-lime)', opacity: 0.85, borderRadius: 3 }} /> : null}
        {caret === 'underline' ? <span style={{ position: 'absolute', left: 0, top: 35, width: 19, height: 4, background: 'var(--q-lime)', borderRadius: 2 }} /> : null}
      </Marker>
    );
  };
  let s = 0;
  const out = list.map((w, wi) => {
    const start = s;
    s += w.length + 1;
    const kids = [];
    let wrong = false;
    for (let k = 0; k < w.length; k++) {
      const i = start + k;
      markersAt(i, kids);
      const typed = i < position;
      if (typed && err.has(i)) wrong = true;
      kids.push(<span key={'c' + i} style={{ color: typed ? (err.has(i) ? 'var(--q-error)' : 'var(--q-night-fg)') : 'var(--q-night-fg-4)' }}>{w[k]}</span>);
    }
    markersAt(start + w.length, kids);
    return (
      <span key={'w' + wi} style={{ margin: '6px 0.3em', height: 40, lineHeight: '38px', boxSizing: 'border-box', borderBottom: '2px solid ' + (wrong ? 'var(--q-error)' : 'transparent'), whiteSpace: 'pre' }}>{kids}</span>
    );
  });
  return (
    <div style={Object.assign({
      width, maxWidth: '100%', height: lines * 52, paddingTop: 14, overflow: 'hidden',
      display: 'flex', flexWrap: 'wrap', alignContent: 'flex-start',
      fontFamily: 'var(--font-race)', fontSize: 32, fontWeight: 400, letterSpacing: 0,
      opacity: blurred ? 0.22 : 1, filter: blurred ? 'blur(1.5px)' : 'none'
    }, style)}>{out}</div>
  );
}
