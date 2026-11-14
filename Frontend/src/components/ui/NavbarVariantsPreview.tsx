import { useState } from 'react'

const LINKS = ['Components', 'Themes', 'Playground', 'Docs']

const NavLinks = ({ active, onPick, style, activeStyle }: { active: string; onPick: (l: string) => void; style?: React.CSSProperties; activeStyle?: React.CSSProperties }) => (
  <div style={{ display: 'flex', gap: 16, fontSize: '0.8rem', ...style }}>
    {LINKS.map((l) => (
      <button
        key={l}
        type="button"
        onClick={() => onPick(l)}
        style={{
          background: 'none', border: 0, padding: 0, cursor: 'pointer', font: 'inherit',
          color: active === l ? 'var(--accent,#ea580c)' : 'inherit',
          fontWeight: active === l ? 700 : 400,
          textDecoration: 'none', opacity: active === l ? 1 : 0.75,
          ...activeStyle,
        }}
      >
        {l}
      </button>
    ))}
  </div>
)

const navs = [
  { name: 'Glass', desc: 'Frosted blur bar' },
  { name: 'Solid', desc: 'Filled dark bar' },
  { name: 'Underline', desc: 'Minimal text links' },
  { name: 'Pill', desc: 'Floating capsule' },
]

export default function NavbarVariantsPreview() {
  const [actives, setActives] = useState<Record<string, string>>({})
  const pick = (nav: string, link: string) =>
    setActives((prev) => ({ ...prev, [nav]: link }))

  return (
    <div className="demo-stack" style={{ gap: 18, padding: 0 }}>
      {navs.map((n) => (
        <div key={n.name} style={{ display: 'grid', gap: 6 }}>
          <small style={{ color: 'var(--muted,#78716c)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.65rem' }}>
            {n.name} — {n.desc}
          </small>
          {n.name === 'Glass' && (
            <nav aria-label="Glass navbar preview" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', borderRadius: 14, background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(14px)', border: '1px solid rgba(255,255,255,0.6)', boxShadow: '0 8px 30px -12px rgba(0,0,0,0.15)' }}>
              <strong style={{ fontSize: '0.9rem' }}>◆ Atellix</strong>
              <NavLinks active={actives[n.name] ?? 'Components'} onPick={(l) => pick(n.name, l)} />
              <a href="#" onClick={(e) => e.preventDefault()} className="demo-button demo-button-primary" style={{ padding: '6px 14px', fontSize: '0.75rem', borderRadius: 10 }}>Get started</a>
            </nav>
          )}
          {n.name === 'Solid' && (
            <nav aria-label="Solid navbar preview" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderRadius: 14, background: '#1c1917', color: '#fafaf9' }}>
              <strong style={{ fontSize: '0.9rem' }}>◆ Atellix</strong>
              <NavLinks active={actives[n.name] ?? 'Components'} onPick={(l) => pick(n.name, l)} />
              <a href="#" onClick={(e) => e.preventDefault()} style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fdba74', textDecoration: 'none' }}>Get started</a>
            </nav>
          )}
          {n.name === 'Underline' && (
            <nav aria-label="Underline navbar preview" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 4px', borderBottom: '1px solid var(--line,#e7e5e4)' }}>
              <strong style={{ fontSize: '0.9rem' }}>Atellix</strong>
              <NavLinks
                active={actives[n.name] ?? 'Components'}
                onPick={(l) => pick(n.name, l)}
                style={{ gap: 18 }}
                activeStyle={{ borderBottom: '2px solid var(--accent,#ea580c)', paddingBottom: 4, color: 'inherit', fontWeight: 700 }}
              />
            </nav>
          )}
          {n.name === 'Pill' && (
            <nav aria-label="Pill navbar preview" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px 8px 20px', borderRadius: 999, background: 'var(--panel,#fff)', border: '1px solid var(--line,#e7e5e4)', boxShadow: '0 10px 30px -14px rgba(0,0,0,0.2)', maxWidth: 420, marginInline: 'auto', width: '100%' }}>
              <strong style={{ fontSize: '0.85rem' }}>Atellix</strong>
              <NavLinks active={actives[n.name] ?? 'Docs'} onPick={(l) => pick(n.name, l)} style={{ gap: 14, fontSize: '0.78rem' }} />
              <a href="#" onClick={(e) => e.preventDefault()} className="demo-button demo-button-primary" style={{ padding: '7px 16px', fontSize: '0.75rem', borderRadius: 999 }}>Start</a>
            </nav>
          )}
        </div>
      ))}
      <span className="demo-hint">4 production navbar patterns · glass / solid / underline / pill</span>
    </div>
  )
}
