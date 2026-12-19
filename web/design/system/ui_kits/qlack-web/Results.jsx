window.Results = function Results({ standings, modeLabel, onRematch, onLeave }) {
  const { ResultRow, WinnerCard, Button, Pill, Wordmark } = window.QDS;
  const [flipped, setFlipped] = React.useState(0);
  const [final, setFinal] = React.useState(false);
  const n = standings.length;
  React.useEffect(() => {
    if (final) return;
    const delay = flipped === n - 1 ? 1600 : flipped >= n ? 1200 : 800;
    const t = setTimeout(() => (flipped >= n ? setFinal(true) : setFlipped(flipped + 1)), delay);
    return () => clearTimeout(t);
  }, [flipped, final]);
  React.useEffect(() => {
    const k = (e) => { if (e.key === ' ') { e.preventDefault(); setFinal(true); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, []);
  const win = standings[0];
  if (!final) {
    return (
      <div style={{ height: '100%', position: 'relative', background: 'var(--q-night)' }}>
        <Wordmark tone="night" style={{ position: 'absolute', left: 72, top: 40 }} />
        <div style={{ position: 'absolute', right: 72, top: 44, fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--q-night-fg-5)' }}>Q7KX · race over</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 120, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1, color: 'var(--q-paper)' }}>Who’s who?</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 17, color: 'var(--q-night-fg-3)' }}>flipping from last place up</span>
        </div>
        <div style={{ position: 'absolute', left: 220, top: 332, width: 1000, display: 'flex', flexDirection: 'column', gap: 22 }}>
          {standings.map((r, i) => {
            const shown = n - 1 - i < flipped;
            return <div key={r.name + shown} style={{ perspective: 900 }}><ResultRow place={i + 1} size="lg" hidden={!shown} name={r.name} kind={r.kind} color={r.color} acc={r.acc} wpm={r.wpm} you={r.you} style={shown ? { animation: 'flip 420ms ease-out' } : undefined} /></div>;
          })}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--q-night-fg-4)' }}>space · skip the drama</div>
      </div>
    );
  }
  return (
    <div style={{ height: '100%', background: 'var(--q-paper)' }}>
      <Header right={<div style={{ display: 'flex', gap: 12 }}><Pill tone="lime">Q7KX</Pill><Pill>{modeLabel}</Pill></div>} />
      <div style={{ padding: '8px 72px 0' }}>
        <h1 style={{ margin: '0 0 44px', fontSize: 104, lineHeight: 0.95, letterSpacing: '-0.045em', fontWeight: 700 }}>{win.you ? 'You take it.' : win.name + ' takes it.'}</h1>
        <div style={{ display: 'grid', gridTemplateColumns: '600px minmax(0,1fr)', gap: 64, alignItems: 'start' }}>
          <WinnerCard name={win.name} kind={win.kind} color={win.color} wpm={win.wpm} acc={win.acc} you={win.you} stamp={win.you} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {standings.slice(1).map((r, i) => <ResultRow key={r.name} place={i + 2} name={r.name} kind={r.kind} color={r.color} acc={r.acc} wpm={r.wpm} you={r.you} />)}
            <div style={{ display: 'flex', gap: 20, marginTop: 22 }}>
              <Button size="xl" trailing="↻" onClick={onRematch} style={{ flex: 1, height: 88, fontSize: 32 }}>Rematch</Button>
              <Button variant="secondary" size="md" onClick={onLeave} style={{ height: 88, fontSize: 22, borderRadius: 14 }}>Leave room</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
