import { useState } from 'react'

export default function CoreUIKitPreview() {
  const [variant, setVariant] = useState<'primary' | 'secondary' | 'ghost'>('primary')
  const [size, setSize] = useState<'sm' | 'md' | 'lg'>('md')
  const [disabled, setDisabled] = useState(false)

  const sizeCls = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' }[size]
  const variantCls = {
    primary: 'bg-[var(--accent)] text-white hover:brightness-110',
    secondary: 'border border-[var(--line)] text-[var(--text)] hover:bg-[var(--accent-soft)]',
    ghost: 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-black/5',
  }[variant]

  return (
    <div className="demo-kit">
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 6 }} role="group" aria-label="Button variant">
          {(['primary', 'secondary', 'ghost'] as const).map((v) => (
            <button key={v} type="button" onClick={() => setVariant(v)} aria-pressed={variant === v}
              style={{ padding: '5px 12px', borderRadius: 8, fontSize: '0.75rem', cursor: 'pointer', border: '1px solid var(--line)', background: variant === v ? 'var(--accent)' : 'transparent', color: variant === v ? '#fff' : 'var(--text)' }}>
              {v}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6 }} role="group" aria-label="Button size">
          {(['sm', 'md', 'lg'] as const).map((s) => (
            <button key={s} type="button" onClick={() => setSize(s)} aria-pressed={size === s}
              style={{ padding: '5px 12px', borderRadius: 8, fontSize: '0.75rem', cursor: 'pointer', border: '1px solid var(--line)', background: size === s ? 'var(--text)' : 'transparent', color: size === s ? 'var(--bg)' : 'var(--text)' }}>
              {s}
            </button>
          ))}
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.target.checked)} /> disabled
        </label>
      </div>
      <div className="demo-actions">
        <button
          className={`demo-button rounded-lg font-semibold transition ${variantCls} ${sizeCls}`}
          type="button"
          disabled={disabled}
          style={{ opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
        >
          {variant === 'primary' ? 'Primary action' : variant === 'secondary' ? 'Secondary' : 'Ghost'} · {size}
        </button>
      </div>
      <div className="demo-kit-card">
        <span className="demo-eyebrow">SURFACE</span>
        <strong>Consistent by default</strong>
        <p>Tokens keep interaction, spacing, and tone aligned.</p>
      </div>
    </div>
  )
}
