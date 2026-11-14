import { useState } from 'react'

export default function CustomizableCardPreview() {
  const [title, setTitle] = useState('Ship faster')
  const [body, setBody] = useState('Token-driven components that adapt to your brand.')
  const [accent, setAccent] = useState('#ea580c')
  const [radius, setRadius] = useState(16)
  const [glow, setGlow] = useState(true)

  return (
    <div className="demo-stack" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'start' }}>
      {/* live preview */}
      <article style={{
        padding: 22, borderRadius: radius, background: 'var(--panel,#fff)',
        border: '1px solid var(--line,#e7e5e4)', color: 'var(--text,#1c1917)',
        boxShadow: glow ? `0 20px 50px -18px ${accent}55` : '0 8px 24px -12px rgba(0,0,0,0.15)',
        transition: 'all 0.2s ease',
      }}>
        <span style={{ display: 'inline-block', width: 34, height: 6, borderRadius: 3, background: accent, marginBottom: 14 }} />
        <h4 style={{ margin: '0 0 8px', fontSize: '1.15rem', fontWeight: 700 }}>{title}</h4>
        <p style={{ margin: '0 0 18px', fontSize: '0.85rem', color: 'var(--muted,#78716c)', lineHeight: 1.6 }}>{body}</p>
        <button type="button" className="demo-button demo-button-primary" style={{ background: accent, borderColor: accent }}>
          Get started
        </button>
      </article>

      {/* controls */}
      <div style={{ display: 'grid', gap: 12 }}>
        <label className="demo-field"><span className="demo-field-label">Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={30} /></label>
        <label className="demo-field"><span className="demo-field-label">Body</span>
          <input value={body} onChange={(e) => setBody(e.target.value)} maxLength={60} /></label>
        <label className="demo-field"><span className="demo-field-label">Accent color</span>
          <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} style={{ width: 48, height: 32, padding: 2, border: '1px solid var(--line,#e7e5e4)', borderRadius: 8, background: 'none' }} /></label>
        <label className="demo-field"><span className="demo-field-label">Radius · {radius}px</span>
          <input type="range" min={0} max={28} value={radius} onChange={(e) => setRadius(Number(e.target.value))} /></label>
        <label className="demo-toggle-row" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <input type="checkbox" checked={glow} onChange={(e) => setGlow(e.target.checked)} />
          <span style={{ fontSize: '0.85rem' }}>Accent glow</span>
        </label>
        <pre style={{ fontSize: '0.68rem', padding: 12, borderRadius: 10, background: '#1c1917', color: '#e7e5e4', overflow: 'auto', margin: 0 }}>
{`title="${title}"\naccent="${accent}"\nradius={${radius}}\nglow={${glow}}`}
        </pre>
      </div>
      <span className="demo-hint" style={{ gridColumn: '1 / -1' }}>Live customizer — edit props, watch the card + generated props update</span>
    </div>
  )
}
