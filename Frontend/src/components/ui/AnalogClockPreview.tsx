import { useEffect, useState } from 'react'

export default function AnalogClockPreview() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const seconds = now.getSeconds() + now.getMilliseconds() / 1000
  const minutes = now.getMinutes() + seconds / 60
  const hours = (now.getHours() % 12) + minutes / 60

  const hand = (deg: number, len: number, w: number, color: string) => (
    <line
      x1="60" y1="60"
      x2={60 + len * Math.sin((deg * Math.PI) / 180)}
      y2={60 - len * Math.cos((deg * Math.PI) / 180)}
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
    />
  )

  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30 * Math.PI) / 180
    const inner = i % 3 === 0 ? 46 : 50
    return (
      <line
        key={i}
        x1={60 + inner * Math.sin(a)} y1={60 - inner * Math.cos(a)}
        x2={60 + 54 * Math.sin(a)} y2={60 - 54 * Math.cos(a)}
        stroke="var(--muted, #78716c)"
        strokeWidth={i % 3 === 0 ? 2 : 1}
        strokeLinecap="round"
        opacity={i % 3 === 0 ? 0.9 : 0.5}
      />
    )
  })

  return (
    <div className="demo-stack" style={{ alignItems: 'center', gap: 14 }}>
      <svg viewBox="0 0 120 120" width="180" height="180" role="img" aria-label={`Analog clock showing ${now.toLocaleTimeString()}`}>
        <circle cx="60" cy="60" r="56" fill="var(--panel, #fff)" stroke="var(--line, #e7e5e4)" strokeWidth="2" />
        {ticks}
        {hand(hours * 30, 30, 4, 'var(--text, #1c1917)')}
        {hand(minutes * 6, 44, 3, 'var(--text, #1c1917)')}
        {hand(seconds * 6, 48, 1.5, 'var(--accent, #ea580c)')}
        <circle cx="60" cy="60" r="4" fill="var(--accent, #ea580c)" />
      </svg>
      <strong style={{ fontVariantNumeric: 'tabular-nums', fontSize: '1.1rem' }}>{now.toLocaleTimeString()}</strong>
      <span className="demo-hint">Live analog clock · smooth second hand</span>
    </div>
  )
}
