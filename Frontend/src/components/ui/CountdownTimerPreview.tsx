import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'

const PRESETS = [5, 15, 25, 45]

export default function CountdownTimerPreview() {
  const [total, setTotal] = useState(25 * 60)
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setSeconds((value) => {
        if (value <= 1) {
          setRunning(false)
          setDone(true)
          return 0
        }
        return value - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  const pick = (mins: number) => {
    setTotal(mins * 60)
    setSeconds(mins * 60)
    setRunning(false)
    setDone(false)
  }

  const reset = () => {
    setRunning(false)
    setSeconds(total)
    setDone(false)
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')
  const progress = total ? seconds / total : 0
  const R = 54
  const C = 2 * Math.PI * R

  return (
    <div className="demo-stack" style={{ alignItems: 'center', gap: 18 }}>
      {/* progress ring */}
      <div style={{ position: 'relative', width: 140, height: 140 }}>
        <svg viewBox="0 0 120 120" width="140" height="140" style={{ transform: 'rotate(-90deg)' }} role="img" aria-label={`${mm}:${ss} remaining`}>
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line,#e7e5e4)" strokeWidth="8" />
          <circle
            cx="60" cy="60" r={R} fill="none"
            stroke={done ? '#16a34a' : 'var(--accent,#ea580c)'}
            strokeWidth="8" strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            style={{ transition: 'stroke-dashoffset 0.5s linear, stroke 0.3s ease' }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
          <strong style={{ fontSize: '1.6rem', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}>{mm}:{ss}</strong>
        </div>
      </div>

      {/* presets */}
      <div style={{ display: 'flex', gap: 8 }} role="group" aria-label="Timer presets">
        {PRESETS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => pick(m)}
            aria-pressed={total === m * 60}
            style={{
              padding: '6px 14px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
              border: '1px solid var(--line,#e7e5e4)',
              background: total === m * 60 ? 'var(--accent,#ea580c)' : 'var(--panel,#fff)',
              color: total === m * 60 ? '#fff' : 'var(--text,#1c1917)',
              transition: 'all 0.15s ease',
            }}
          >
            {m}m
          </button>
        ))}
      </div>

      {/* controls */}
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="demo-button demo-button-primary" type="button" onClick={() => { if (done) { pick(25); setRunning(true) } else setRunning((r) => !r) }}>
          {running ? <><Pause size={13} /> Pause</> : done ? <><Play size={13} /> Again</> : seconds === total ? <><Play size={13} /> Start</> : <><Play size={13} /> Resume</>}
        </button>
        <button className="demo-button" type="button" onClick={reset} aria-label="Reset timer">
          <RotateCcw size={13} /> Reset
        </button>
      </div>

      <span className="demo-hint" aria-live="polite">
        {done ? 'Time\u2019s up — great focus session!' : running ? 'Focusing…' : 'Pomodoro-style focus timer'}
      </span>
    </div>
  )
}
