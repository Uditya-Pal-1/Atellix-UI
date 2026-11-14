import type { Theme } from './types'

interface ThemeSwitchPreviewProps {
  theme: Theme
  onToggleTheme: () => void
}

export default function ThemeSwitchPreview({ theme, onToggleTheme }: ThemeSwitchPreviewProps) {
  const isDark = theme === 'dark'

  return (
    <div className="demo-stack" style={{ alignItems: 'center', gap: 20 }}>
      {/* live appearance card */}
      <div
        className="demo-theme-card"
        style={{
          width: '100%', maxWidth: 320, textAlign: 'center', padding: '22px 20px',
          borderRadius: 16, transition: 'all 0.35s ease',
          background: isDark ? 'linear-gradient(160deg,#1c1917,#0c0a09)' : 'linear-gradient(160deg,#fffdf8,#f1ece4)',
          border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(28,25,23,0.14)'}`,
          color: isDark ? '#fafaf9' : '#1c1917',
          boxShadow: isDark ? '0 20px 50px -18px rgba(0,0,0,0.7)' : '0 20px 50px -18px rgba(28,25,23,0.2)',
        }}
      >
        <span
          style={{
            display: 'inline-block', padding: '4px 12px', borderRadius: 999, fontSize: '0.62rem',
            fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase',
            background: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(234,88,12,0.1)',
            color: isDark ? '#fdba74' : '#c2410c', marginBottom: 12,
          }}
        >
          {isDark ? 'Obsidian' : 'Soft ivory'}
        </span>
        <strong style={{ display: 'block', fontSize: '1.15rem', marginBottom: 4 }}>
          {isDark ? 'Dark mode active' : 'Light mode active'}
        </strong>
        <span style={{ fontSize: '0.8rem', opacity: 0.65 }}>Orange accent · accessible contrast · {isDark ? 'low-glare surfaces' : 'warm paper tones'}</span>
      </div>

      {/* animated switch */}
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        onClick={onToggleTheme}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 12, cursor: 'pointer',
          padding: '8px 16px 8px 8px', borderRadius: 999, border: '1px solid var(--line)',
          background: 'var(--panel)', font: 'inherit',
        }}
      >
        <span
          style={{
            position: 'relative', width: 52, height: 28, borderRadius: 999, flexShrink: 0,
            background: isDark ? 'linear-gradient(90deg,#1c1917,#3f3f46)' : 'linear-gradient(90deg,#fdba74,#ea580c)',
            border: '1px solid var(--line)', transition: 'background 0.3s ease',
            boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.2)',
          }}
        >
          <span
            style={{
              position: 'absolute', top: 3, left: isDark ? 27 : 3, width: 20, height: 20,
              borderRadius: '50%', background: '#fff',
              boxShadow: '0 2px 6px rgba(0,0,0,0.3), inset 0 -1px 2px rgba(0,0,0,0.1)',
              display: 'grid', placeItems: 'center', fontSize: 11,
              transition: 'left 0.3s cubic-bezier(0.34,1.56,0.64,1)',
            }}
          >
            {isDark ? '☾' : '☀'}
          </span>
        </span>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text)' }}>
          {isDark ? 'Switch to light' : 'Switch to dark'}
        </span>
      </button>

      <span className="demo-hint">Toggle switches the whole site theme — card preview follows live</span>
    </div>
  )
}
