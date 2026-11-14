import { useState } from 'react'

const badges = [
  { label: 'New', cls: 'bdg-accent' },
  { label: 'Pro', cls: 'bdg-solid' },
  { label: 'Beta', cls: 'bdg-outline' },
  { label: 'Live', cls: 'bdg-green' },
  { label: 'v2.0', cls: 'bdg-violet' },
  { label: '99+', cls: 'bdg-count' },
]

export default function BadgePreview() {
  const [copied, setCopied] = useState<string | null>(null)

  const copy = async (label: string) => {
    try {
      await navigator.clipboard.writeText(`badge "${label}"`)
      setCopied(label)
      setTimeout(() => setCopied(null), 1200)
    } catch { /* clipboard unavailable */ }
  }

  return (
    <div className="demo-stack" style={{ alignItems: 'center', gap: 22 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {badges.map((b) => (
          <button
            key={b.label}
            type="button"
            className={`bdg ${b.cls}`}
            onClick={() => copy(b.label)}
            title={`Copy "${b.label}" badge`}
            style={{ cursor: 'pointer', border: b.cls === 'bdg-outline' ? '1px solid var(--line,#d6d3d1)' : undefined, transform: copied === b.label ? 'scale(1.08)' : 'scale(1)', transition: 'transform 0.15s ease' }}
          >
            {copied === b.label ? 'Copied!' : b.label}
          </button>
        ))}
      </div>
      <span className="demo-hint">Click any badge to copy its label</span>
      <style>{`
        .bdg{display:inline-flex;align-items:center;padding:4px 12px;border-radius:999px;font-size:0.72rem;font-weight:700;letter-spacing:0.04em;border:0}
        .bdg-accent{background:color-mix(in srgb,var(--accent,#ea580c) 14%,transparent);color:var(--accent,#ea580c);border:1px solid color-mix(in srgb,var(--accent,#ea580c) 30%,transparent)}
        .bdg-solid{background:var(--accent,#ea580c);color:#fff;box-shadow:0 4px 14px -4px color-mix(in srgb,var(--accent,#ea580c) 60%,transparent)}
        .bdg-outline{border:1px solid var(--line,#d6d3d1);color:var(--muted,#78716c);background:transparent}
        .bdg-green{background:rgba(22,163,74,0.12);color:#15803d;border:1px solid rgba(22,163,74,0.3)}
        .bdg-violet{background:rgba(139,92,246,0.12);color:#7c3aed;border:1px solid rgba(139,92,246,0.3)}
        .bdg-count{background:var(--text,#1c1917);color:var(--bg,#fff);min-width:24px;justify-content:center}
      `}</style>
    </div>
  )
}
