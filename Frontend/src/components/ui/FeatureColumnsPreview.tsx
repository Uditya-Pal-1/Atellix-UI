import { useState } from 'react'

const items = [
  { icon: '⚡', title: 'Instant setup', body: 'Copy a component, paste it, ship.' },
  { icon: '🎨', title: 'Token-driven', body: 'One accent color restyles everything.' },
  { icon: '♿', title: 'Accessible', body: 'Keyboard, focus, and ARIA by default.' },
  { icon: '🌓', title: 'Two themes', body: 'Light and Obsidian, hand-tuned.' },
]

export default function FeatureColumnsPreview() {
  const [active, setActive] = useState<number | null>(null)

  return (
    <div className="demo-stack" style={{ padding: 0 }}>
      <section
        aria-label="Feature columns preview"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}
        onMouseLeave={() => setActive(null)}
      >
        {items.map((item, i) => (
          <button
            key={item.title}
            type="button"
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i === active ? null : i)}
            aria-pressed={active === i}
            style={{
              padding: '18px 16px', borderRadius: 14, cursor: 'pointer', textAlign: 'center',
              border: active === i ? '1px solid var(--accent,#ea580c)' : '1px solid var(--line,#e7e5e4)',
              background: active === i ? 'color-mix(in srgb, var(--accent,#ea580c) 6%, var(--panel,#fff))' : 'var(--panel,#fff)',
              transform: active === i ? 'translateY(-3px)' : 'none',
              boxShadow: active === i ? '0 14px 30px -14px color-mix(in srgb, var(--accent,#ea580c) 40%, transparent)' : 'none',
              transition: 'all 0.2s ease', font: 'inherit', color: 'inherit',
            }}
          >
            <span style={{ fontSize: '1.4rem' }} aria-hidden="true">{item.icon}</span>
            <strong style={{ display: 'block', marginTop: 8, fontSize: '0.85rem' }}>{item.title}</strong>
            <small style={{ display: 'block', marginTop: 4, color: 'var(--muted,#78716c)', fontSize: '0.75rem', lineHeight: 1.5 }}>{item.body}</small>
          </button>
        ))}
      </section>
      <span className="demo-hint">Hover or click a card — accent border + lift on active</span>
    </div>
  )
}
